// Reads the pages of a community wiki, saved as .wiki files, into the database: what sort of thing each is, the facts in its info box, what it is filed
// under, the pages it names, and the other names that lead to it. Its text goes in whole, for looking things up: that is the wiki's own and never goes on the site.
// What people in the game say, copied out there and not in the game's files we have, goes to tools/raw/wiki1-speech.json and wiki2-speech.json, shaped like the game's own.
// Run: node tools/read-wiki.mjs [folder with poe1/ and poe2/ in it]   (C:/PoE-Raw when you give none). A download that isn't finished is left out
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { openDb, put } from "./db.mjs";
import { speechOf } from "./wiki-speech.mjs";

const FROM = (process.argv[2] || "C:/PoE-Raw").replace(/[\\/]$/, "");
const BOXES = { "item": "item", "monsterbox": "monster", "npc": "npc", "query area infoboxes": "area", "area infobox": "area", "passive skill box": "passive", "keyword infobox": "keyword", "quest": "quest", "event": "event", "ascendancy class": "class", "character class": "class", "infocard": "card" };
const LINKS = /^(?:il|sl|ql|psl|ml|al|main|about|for|distinguish|see also)$/i;      // {{il|Stellar Amulet}} is a link as well

// Every {{template}} of a text, inner ones too: { name, args, from, to }
function templates(t) {
  const out = [], open = [];
  for (let i = 0; i < t.length - 1; i++) {
    if (t[i] === "{" && t[i + 1] === "{") { open.push(i); i++; }
    else if (t[i] === "}" && t[i + 1] === "}" && open.length) { const from = open.pop(), body = t.slice(from + 2, i), args = split(body); out.push({ name: args[0].trim(), args: args.slice(1), from, to: i + 2 }); i++; }
  }
  return out;
}
// "a|b=[[c|d]]" at its own bars only
function split(s) {
  const out = [""]; let deep = 0;
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2);
    if (two === "{{" || two === "[[") { deep++; out[out.length - 1] += two; i++; } else if (two === "}}" || two === "]]") { deep--; out[out.length - 1] += two; i++; }
    else if (s[i] === "|" && deep <= 0) out.push(""); else out[out.length - 1] += s[i];
  }
  return out;
}
const words = s => s.replace(/<ref[\s\S]*?(?:<\/ref>|\/>)/g, "").replace(/<br\s*\/?>/gi, "\n").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\{\{\s*[^{}|]+\|(?:[^{}|]*\|)*([^{}|]*)\}\}/g, "$1").replace(/<[^>]+>/g, "").replace(/'{2,}/g, "").replace(/&nbsp;/g, " ").replace(/[ \t]+/g, " ").trim();
const titled = s => { const t = s.replace(/_/g, " ").replace(/\s+/g, " ").trim(); return t && t[0].toUpperCase() + t.slice(1); };
const NOT_A_PAGE = /^:?(?:File|Image|Category|Media|Special|User|Template|Help|Module|w|wikipedia|poewiki|poe2wiki|https?|Path of Exile(?: 2)? Wiki)\s*:/i;
function linksOf(s) {
  const out = new Set(), add = x => { const [t] = x.split("#"), k = titled(t); if (k && !NOT_A_PAGE.test(k) && !/[{}<>[\]|]/.test(k)) out.add(k); };
  for (const m of s.matchAll(/\[\[([^\]|]+)/g)) add(m[1]);
  for (const t of templates(s)) if (LINKS.test(t.name)) for (const a of /^(?:main|see also|distinguish)$/i.test(t.name) ? t.args : t.args.slice(0, 1)) if (!a.includes("=")) add(a);
  return out;
}
/* "Introduced to the game." is the last row of a page's history; the newest row that speaks of coming or going says which it is now */
// Leaving has to be said of the page itself: "Removed from the game", or its own name first. A page on a skill also has "Anomalous gems have been removed"
function history(t, name) {
  const left = new RegExp("^\\**\\s*(?:(?:Removed|Disabled) from the game|No longer (?:exists|in the game)|(?:The )?" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?: [A-Z][a-z]+){0,4} (?:(?:is|are|was|were|has been|have been) (?:now )?(?:removed|disabled)(?: from the game|\\.|$)|no longer exists?))", "im");
  const rows = templates(t).filter(x => /^version history table row$/i.test(x.name)).map(x => [x.args[0]?.trim(), words(x.args.slice(1).join("|"))]);
  const about = rows.map(([v, s]) => [v, /\b(?:re-?introduced|re-?added|returned to)\b/i.test(s) ? "in" : /(?:^|\n)\*?\s*(?:Introduced to|Added to) the game/i.test(s) ? "in" : left.test(s) ? "out" : ""]).filter(x => x[1]);
  return { since: about.filter(x => x[1] === "in").pop()?.[0] || null, gone: about[0]?.[1] === "out", last: about[0], rows };
}

// 3.10.0 is later than 3.9.2b
const later = (a, b) => a.localeCompare(b, "en", { numeric: true }) > 0;

const db = openDb("wiki"), pages = [], facts = [], groups = [], links = [], others = [], texts = [], changes = [], patches = new Map();
for (const game of [1, 2]) {
  const heard = [];
  const dir = `${FROM}/poe${game}/`; if (!existsSync(dir + ".state.json")) { console.log("no pages for game", game); continue; }
  const state = JSON.parse(readFileSync(dir + ".state.json", "utf8")); if (!state.done) { console.log(`poe${game} is still downloading: left out`); continue; }
  // The file has the title without the marks Windows doesn't allow, and a hash of the whole title
  const files = new Map(readdirSync(dir).map(f => [/__([0-9a-f]{10})\.wiki$/.exec(f)?.[1], f]).filter(x => x[0])), lost = [];
  const read = new Map(), people = new Set("Marauder Ranger Witch Duelist Templar Shadow Scion Warrior Sorceress Huntress Mercenary Monk Druid".split(" "));
  for (const title of state.completed_titles) {
    const f = ["sha1", "md5", "sha256"].map(h => files.get(createHash(h).update(title).digest("hex").slice(0, 10))).find(Boolean); if (!f) { lost.push(title); continue; }
    const t = readFileSync(dir + f, "utf8").replace(/<!--[\s\S]*?-->/g, ""), to = /^\s*#redirect\s*:?\s*\[\[([^\]|]+)/i.exec(t);
    read.set(title, [t, to]); if (/\{\{\s*(?:NPC|Monsterbox)\b/i.test(t)) { const name = title.replace(/ \([^()]*\)$/, ""); people.add(name); if (name.includes(", ")) people.add(name.split(", ")[0]); }
  }
  for (const [title, [t, to]] of read) {
    if (to) { const [page, part] = to[1].split("#"); if (!NOT_A_PAGE.test(page)) others.push({ game, other: title, title: titled(page), part: part ? part.replace(/_/g, " ") : null }); continue; }
    const id = pages.length, all = templates(t), box = all.find(x => BOXES[x.name.toLowerCase()]), kind = box ? BOXES[box.name.toLowerCase()] : "other", had = {}, group = new Set(), linked = new Set();
    if (box) for (const a of box.args) { const i = a.indexOf("="); if (i < 1) continue; const k = a.slice(0, i).trim(), v = words(a.slice(i + 1)); if (!v || /^(?:level\d|static_|quality_|t\d_\d|size_|inventory_icon|image|icon|portrait|stack_size_|help_text)/.test(k)) continue; had[k] = v; facts.push({ page: id, field: k, value: v }); for (const l of linksOf(a.slice(i + 1))) linked.add(l + "\n" + k); }
    for (const x of all) if (/^navbox /i.test(x.name)) group.add(titled(x.name.slice(7)) + "\n1");
    for (const m of t.matchAll(/\[\[Category:\s*([^\]|]+)/gi)) group.add(titled(m[1]) + "\n0");
    for (const s of speechOf(t, title, kind, templates, people)) heard.push(s);
    const body = box ? t.slice(0, box.from) + t.slice(box.to) : t; let part = "";
    for (const bit of body.split(/^(?==+[^=].*=+\s*$)/m)) {
      const h = /^=+\s*(.*?)\s*=+\s*$/m.exec(bit); if (h && bit.startsWith("=")) part = words(h[1]);
      if (/^(?:version history|references|sources|patch notes|hotfixes|videos?|gallery|legacy variants)$/i.test(part)) continue;
      { const s = words(part ? bit.slice(bit.indexOf("\n") + 1) : bit).replace(/\n{3,}/g, "\n\n"); if (/[a-z]{3}/i.test(s)) texts.push({ page: id, part, text: s }); }
      for (const l of linksOf(bit)) if (l !== title) linked.add(l + "\n" + part);
    }
    for (const g of group) { const [name, b] = g.split("\n"); groups.push({ page: id, name, box: +b }); }
    for (const l of linked) { const [target, p] = l.split("\n"); links.push({ page: id, target, part: p }); }
    const h = history(t, title.replace(/ \([^()]*\)$/, "")), out = had.removal_version || (h.gone ? h.last[0] : ""), back = h.last?.[1] === "in" && had.removal_version && later(h.last[0], had.removal_version);
    for (const [patch, text] of h.rows) if (/^\d+\.\d/.test(patch || "") && text) changes.push({ page: id, patch, text });
    const v = all.find(x => /^version$/i.test(x.name)), is = k => words(v?.args.find(a => a.split("=")[0].trim() === k)?.split("=").slice(1).join("=") || "").trim();
    if (v && /^\d/.test(is("patch"))) { const day = new Date(is("patchdate") + " UTC"); patches.set(game + " " + is("patch"), { game, patch: is("patch"), day: isNaN(day) ? null : day.toISOString().slice(0, 10) }); }
    pages.push({ id, game, title, name: title.replace(/ \([^()]*\)$/, ""), kind, sort: had.class_id || had.rarity || had.subheader || had.type || null, since: h.since, gone: h.gone || had.removal_version ? 1 : 0, removed: !back && /^\d+\.\d/.test(out) ? out : null });
  }
  /* Only what we don't have: the game's own wording wins. The wiki's copies have slips in them, so a speech is known when most runs of four words in it are; a short one when it is
     there as it stands. One that is on two pages counts once */
  const bare = s => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), runs = s => { const w = s.split(" "), l = []; for (let i = 0; i + 4 <= w.length; i++) l.push(w.slice(i, i + 4).join(" ")); return l; }, known = new Set(), short = new Set(), fresh = [];
  const learn = s => { const b = bare(s); for (const r of runs(b)) known.add(r); for (const x of [b, ...s.split(/(?<=[.!?\u2026])["\u201d]?\s+/).map(bare)]) if (x.split(" ").length < 7) short.add(x); };
  for (const f of [`repoe${game}-npc.json`, game === 1 ? "poedb1-voice.json" : "repoe2-voice.json"]) { const at = new URL("raw/" + f, import.meta.url); if (existsSync(at)) for (const x of JSON.parse(readFileSync(at, "utf8"))) learn(String(x.text).replace(/<continue>/g, " ").replace(/<[a-z]+>\{([^}]*)\}/gi, "$1").replace(/<[^>]*>|[{}]/g, "")); }
  for (const { field, value } of facts) if (field === "flavour_text") learn(value);      // an item's text is not what the page's person says
  // Another page may only have the start of what someone says: the whole one counts
  const byWho = new Map(); for (const s of heard) byWho.set(s.who, [...(byWho.get(s.who) || []), bare(s.text)]);
  for (const s of heard) { if (byWho.get(s.who).some(x => x.length > bare(s.text).length && x.startsWith(bare(s.text) + " "))) continue; const b = bare(s.text), r = runs(b); if (r.length > 2 ? r.filter(x => known.has(x)).length / r.length > 0.5 : short.has(b)) continue; learn(s.text); fresh.push(s); }
  const HERO = /^(?:Marauder|Ranger|Witch|Duelist|Templar|Shadow|Scion|Warrior|Sorceress|Huntress|Mercenary|Monk|Druid)$/;
  writeFileSync(new URL(`raw/wiki${game}-speech.json`, import.meta.url), JSON.stringify(fresh.map(s => HERO.test(s.who) ? { characters: [s.who], events: ["wiki"], topic: s.part, text: s.text } : { npcs: [s.who], topic: s.part, text: s.text }), null, 1));
  console.log("game", game, "speeches", heard.length, "new to us", fresh.length);
  console.log("game", game, "titles", state.completed_titles.length, "without a file", lost.length, lost.slice(0, 5).join(", "));
}
put(db, "wiki_page", pages); put(db, "wiki_fact", facts); put(db, "wiki_group", groups); put(db, "wiki_link", links); put(db, "wiki_other_name", others); put(db, "wiki_text", texts); put(db, "wiki_change", changes); put(db, "wiki_patch", [...patches.values()]);
console.log({ pages: pages.length, facts: facts.length, groups: groups.length, links: links.length, otherNames: others.length, changes: changes.length, patches: patches.size });
db.close();
