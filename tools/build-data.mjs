// Builds js/data.game.js and js/classes.game.js from everything in tools/raw/:
//   poe{1,2}-*.json        community wiki exports      (fetch-data.mjs)
//   poedb{1,2}-*.json      poedb.tw / poe2db.tw         (fetch-poedb.mjs)
//   pob{1,2}-*             Path of Building data       (fetch-pob.mjs)
//   repoe*.json            class and NPC voice lines   (fetch-repoe.mjs)
// Output lines use the format of data/names.txt:  <game> <name> [classes] {themes} | stat text
// Usage: node tools/build-data.mjs
import { cutsOf, signed, wholeSign, wordSorts } from "./cut-phrases.mjs";
import { readFile, writeFile, readdir } from "node:fs/promises";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { buildHand, sections as handRows } from "./build-hand.mjs";
import { readTree2 } from "./ggg-tree.mjs";
import { EVENTS } from "./event-trees.mjs";
import { nowOnly, parseLuaTable } from "./lua-table.mjs";
import { writings } from "./writings.mjs";
import { lineOf, openDb, put, rowOf } from "./db.mjs";
import { buildWords } from "./build-words.mjs";
import { buildFacts } from "./build-facts.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const RAW = join(ROOT, "tools", "raw");
const { themesOfText, conceptsOfText, talismanIs, FACTIONS, NAMES } = createRequire(import.meta.url)("../js/themes.js");

const ORDER = ["skill", "support", "unique", "currency", "card", "socket", "mechitem", "base", "notable", "keystone", "mechanic", "boss", "monster", "place", "writing",
  "prefix", "suffix", "mtx", "quote"];

const decode = s => s
  .replace(/&#0?39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const plain = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const SAFE = /^[A-Za-z][A-Za-z' ,\-]{1,44}$/;
const readJson = async f => JSON.parse(await readFile(join(RAW, f), "utf8"));
const readLua = async f => parseLuaTable(await readFile(join(RAW, f), "utf8"));
const has = f => existsSync(join(RAW, f));
const values = t => (Array.isArray(t) ? t : Object.values(t || {}));

// Words that carry no flavour; marked "-" so they never appear in a name.
const FILLER = new Set(["lesser", "greater", "splinter", "shard", "fragment", "test", "showcase", "map", "support"]);
const TITLES = new Set(["admiral", "general", "captain", "lord", "lady", "sister", "brother", "queen", "king", "count",
  "sir", "saint", "mother", "father", "high", "doctor", "warden", "commander", "chieftain", "prince", "princess", "baron"]);

// Attribute mix -> class keys, per game (the tree places classes by attribute).
const ATTR_CLASSES = {
  1: { str: ["marauder"], dex: ["ranger"], int: ["witch"], strdex: ["duelist"], dexint: ["shadow"], strint: ["templar"] },
  2: { str: ["warrior"], dex: ["ranger", "huntress"], int: ["sorceress", "witch"], strdex: ["duelist", "mercenary"],
       dexint: ["shadow", "monk"], strint: ["druid"] }
};
function classesByAttr(game, str, dex, int, primary) {
  const min = game === 1 ? 0 : 30;
  let attrs = [["str", str], ["dex", dex], ["int", int]].filter(([, v]) => Number(v) > min).map(([a]) => a).join("");
  if (!attrs && primary) attrs = { strength: "str", dexterity: "dex", intelligence: "int" }[primary] || "";
  return ATTR_CLASSES[game][attrs] || [];
}

// "(10-15)% increased Light Radius" -> "Light Radius"
const STAT_NOISE = /\b(increased|reduced|more|less|to|of|by|adds|added|gain|gains|an|a|the|chance|per|you|your|with|while|are|is|has|have|for|on|and|from|grants?)\b/gi;
function statSummary(lines, max = 2) {
  const out = [];
  for (const l of lines) {
    if (typeof l !== "string") continue;
    const s = l.replace(/\([^)]*\)/g, " ").replace(/[-+]?\d+(\.\d+)?%?/g, " ").replace(STAT_NOISE, " ")
      .replace(/[^A-Za-z' ]/g, " ").replace(/\s+/g, " ").trim();
    if (s.length > 2 && !out.includes(s)) out.push(s.length > 40 ? s.slice(0, 40).replace(/\s\S*$/, "") : s);
    if (out.length >= max) break;
  }
  return out.join(" · ");
}

// Not places: the game's own records and menus, and arenas under the name of whoever is fought there, who has an entry already
const NO_PLACE = /^(?:NULL|Character Select|Druid Trailer|Kitava BloodFace|PvP .*|Al-Hezmin, The Hunter|Baran, The Crusader|Drox, The Warlord|Veritania, The Redeemer|The (?:Constrictor|Enslaver|Eradicator|Purifier))$/;
function keep(kind, name) {
  // Quotes: whole lines, 3-23 letters once spaces and apostrophes go, so they fit as a name.
  if (kind === "quote") {
    const n = name.replace(/[^A-Za-z]/g, "").length;
    return /^[A-Za-z][A-Za-z' ]+$/.test(name) && n >= 3 && n <= 23;
  }
  if (!SAFE.test(name)) return false;
  if (kind === "skill" && name === "Vaal Split Arrow") return false;      // never in the game
  if (kind === "keystone" && /Womb$/.test(name) || kind === "keystone" && /^[A-Z ]+$/.test(name)) return false;
  if (kind === "place" && (/(Showcase|Test|Debug)|^Your .*Hideout$/i.test(name) || NO_PLACE.test(name))) return false;
  return true;
}

function markWords(kind, name) {
  if (kind === "quote") return name;
  let words = name.split(/\s+/);
  if (kind === "prefix") return words.map(w => "^" + w).join(" ");       // item prefixes are adjectives
  if (kind === "boss" && words.length > 1 && words[0] !== "The" && (/,$/.test(words[0]) || words[1] === "the")) {
    words[0] = "@" + words[0];                                          // "Dominus, High Templar"
  } else if (kind === "boss" && words.length === 1) {
    words[0] = "@" + words[0];                                          // "Brutus"
  } else if (kind === "boss" && TITLES.has(words[0].toLowerCase()) && words[1]) {
    words[1] = "@" + words[1];                                          // "Admiral Darnaw"
  }
  return words.map(w => (FILLER.has(w.toLowerCase().replace(/[^a-z]/g, "")) ? "-" + w : w)).join(" ");
}

const entries = new Map(); // cat|lowername -> entry
// What its text says it is about, by the page on the graph: data/ideas.txt. A plain stat on a unique says nothing, nor does a weapon in a long list of those a skill works with, nor what a support can't support, nor which slot a rune goes in
const ABOUT = readFileSync(new URL("../data/ideas.txt", import.meta.url), "utf8").split(/\r?\n/).filter(l => l && l[0] !== "#").map(l => { const [, page, says] = /^\+?([^=]+?) = [^|]*\| (.+)$/.exec(l); return [page, new RegExp("\\b(?:" + says + ")\\b", "i")]; });
const WEAPONS = new Set(["Bow", "Sword", "Axe", "Mace", "Staff", "Quarterstaff", "Wand", "Dagger", "Claw", "Spear", "Crossbow"]), PLAIN_STAT = /^[-+(\d][^.]*(?:to (?:maximum |total )?mana(?: per \w+| regeneration.*)?|mana regeneration rate|(?:maximum|reduced|increased) mana|mana (?:per|gained|on)[^.]*|critical (?:strike|hit)[^.]*|critical damage bonus[^.]*|chance to block[^.]*|block chance|stun[^.]*|(?:life|mana) (?:as )?leech[^.]*|leeched as (?:life|mana)|chance to (?:ignite|freeze|shock|poison|bleed|blind)[^.]*|with (?:bows|swords|axes|maces|staves|wands|daggers|claws))$/i;
function aboutOf(kind, text) {
  const t = kind === "unique" || kind === "socket" ? text.split(kind === "socket" ? /\. |: |<br ?\/?>|\n|(?<=[a-z]) (?=(?:[A-Z][a-z]+(?:,? | or )?)+: )/ : ". ").filter(l => !PLAIN_STAT.test(l.trim())).join(". ") : kind === "support" || kind === "skill" ? text.split(/(?<=\.)\s/).filter(t => !/\b(?:cannot|can't|won't|does not|do not)\b/i.test(t)).join(" ").replace(/\btrigger\b(?=[a-z_ ]*$)/g, "") : text, l = ABOUT.filter(([, re]) => re.test(t)).map(([p]) => p), arms = l.filter(p => WEAPONS.has(p));
  return arms.length > 2 || kind === "socket" ? l.filter(p => !WEAPONS.has(p)) : l;
}
// Every mod line by line, for the mod table: [kind, name, game, line, family, tags]. A unique's and a base's mods take the family and tags of the prefix or suffix that says the same
const modLines = [], STATS = readFileSync(new URL("../data/stats.txt", import.meta.url), "utf8").split(/\r?\n/).filter(l => l && l[0] !== "#").map(l => { const [page, says, not] = l.split(" | ").map(s => s.trim()); return [page.replace(/ \|$/, ""), new RegExp("(?:" + says.replace(/ \|$/, "") + ")", "i"), not ? new RegExp("\\b(?:" + not + ")", "i") : null]; });
const statsIn = line => STATS.filter(([, yes, no]) => yes.test(line) && !(no && no.test(line))).map(([p]) => p), sameMod = l => l.replace(/\(?[+-]?\d[\d.]*(?:-\d[\d.]*)?\)?/g, "#").replace(/[+-](?=#)/g, "").toLowerCase().trim();
// today: a unique's mods without those only its older versions had
function addEffects(e, effects, game, source = "game", today = effects) {
  if (game && today && source === "game") (e.texted ||= new Set()).add(game);
  if (game) for (const [, text] of today || []) for (const p of aboutOf(e.cat, text)) { const k = game + "|" + p; e.about ||= new Map(); if (e.about.get(k) !== "game") e.about.set(k, source); }
  for (const [weight, text] of effects || []) conceptsOfText(text).forEach(c => e.links.set(c, Math.max(e.links.get(c) || 0, weight)));
}
function add(kind, game, rawName, extra = {}) {
  if (typeof rawName !== "string") return;
  const name = plain(decode(rawName)).trim();
  if (!keep(kind, name)) return;
  const key = kind + "|" + name.toLowerCase();
  const e = entries.get(key) ||
    { cat: kind, name, raw: markWords(kind, name), games: new Set(), classes: new Set(), themes: new Set(), links: new Map(), desc: [] };
  e.games.add(game);
  (extra.classes || []).forEach(c => e.classes.add(c));
  (extra.themes || []).forEach(t => e.themes.add(t));
  // Concepts: what it does, by its name (counts most), tags and effect text
  conceptsOfText(kind === "mechanic" ? name.replace(/ Bloodline$/, "") : name).forEach(c => e.links.set(c, 3));
  addEffects(e, extra.effects, Number(game), extra.source);
  // Stat text: keep up to three distinct parts across sources and tiers.
  for (const part of String(extra.desc || "").split(/\s*[·,]\s*/)) {
    const p = part.trim();
    if (p && e.desc.length < 3 && !e.desc.some(d => d.toLowerCase() === p.toLowerCase())) e.desc.push(p);
  }
  entries.set(key, e);
}

const GEM_THEMES = { fire: "fire", cold: "cold", lightning: "lightning", chaos: "chaos", physical: "physical",
  minion: "minion", poison: "poison", bleed: "blood", holy: "holy", nature: "nature" };
const MOD_THEMES = { ...GEM_THEMES, bleed: "blood", ailment: null };

/* ---------- community wiki exports ---------- */
for (const file of (await readdir(RAW)).filter(f => /^poe[12]-\w+\.json$/.test(f)).sort()) {
  const [, g, kind] = file.match(/^poe([12])-(\w+)\.json$/);
  const game = Number(g);
  for (const row of await readJson(file)) {
    let name = typeof row.name === "string" ? row.name : "";
    if (kind === "place") name = name.replace(/ Map$/, "");
    const extra = {};
    if (kind === "skill") {
      extra.classes = classesByAttr(game, row.str, row.dex, row.int, row.attr);
      const tags = String(row.tags || "").toLowerCase().split(",").map(s => s.trim());
      extra.themes = tags.map(t => GEM_THEMES[t]).filter(Boolean);
      extra.desc = String(row.tags || "").split(",").slice(0, 4).join(", ");
    }
    add(kind, game, name, extra);
  }
}

/* ---------- poedb.tw / poe2db.tw ---------- */
for (const file of (await readdir(RAW)).filter(f => /^poedb[12]-(mods|monsters|mtx)\.json$/.test(f)).sort()) {
  const [, g, what] = file.match(/^poedb([12])-(\w+)\.json$/);
  const game = Number(g);
  for (const row of await readJson(file)) {
    const name = typeof row.name === "string" ? plain(decode(row.name)).trim() : "";
    if (what === "mtx") add("mtx", game, name);
    else if (what === "mods") {
      const kind = row.type === "suffix" ? "suffix" : "prefix";
      if ((kind === "suffix" && /^of /.test(name)) || (kind === "prefix" && /^[A-Z]/.test(name))) add(kind, game, name);
    } else {
      add(/,/.test(name) || / the [A-Z]/.test(name) ? "boss" : "monster", game, name);
    }
  }
}

/* ---------- Path of Building: what skills say and what uniques do ---------- */
const plainEffect = s => s.replace(/\{[^}]*\}/g, "").replace(/\s+/g, " ").trim();
const effectsOf = [];                     // [kind, name, { effects }], added to what is known once everything is in
const drops = {}, dropsIn = { 1: {}, 2: {} };      // "The Maven" -> the uniques it drops, in either game and in each
if (has("effects")) for (const file of (await readdir(join(RAW, "effects"))).sort()) {
  const [, g, what, part] = file.match(/^pob([12])-(uniques|skills)-(\w+)\.lua$/) || [];
  if (!g) continue;
  const game = Number(g), text = (await readFile(join(RAW, "effects", file), "utf8")).replace(/\r/g, "");
  if (what === "uniques") {
    for (const [, block] of text.matchAll(/\[\[\n([\s\S]*?)\]\]/g)) {
      const [name, base, ...rest] = block.split("\n").map(l => l.trim()).filter(Boolean);
      const src = rest.filter(l => /^Source:/.test(l)).join(" ");
      const HEAD = /^(Variant|League|Source|Requires|Implicits|LevelReq|Selected|Has Alt|Allow Duplicate|Version|Upgrade|Sockets|Item Level|Quality|Crafted|Limited|Radius)\b/i, statsOf = l => l.filter(l => !HEAD.test(l)).map(plainEffect), stats = statsOf(rest);
      for (const l of statsOf(nowOnly(rest))) modLines.push(["unique", name, game, l]);
      effectsOf.push(["unique", name, { game, today: [[1, statsOf(nowOnly(rest)).join(". ")]], effects: [[2, part + " " + plainEffect(base || "")], [1, stats.join(". ")]] }]);
      if (/Drops? (?:only )?from unique/i.test(src)) for (const [, who] of src.matchAll(/unique\{([^}]+)\}/g)) {
        for (const all of [drops, dropsIn[g]]) {
          const list = all[who.replace(/ \(.*\)$/, "")] ||= [];
          if (!list.includes(name) && list.length < 12) list.push(name);
        }
      }
    }
  } else {
    for (const block of text.split(/\nskills\["/).slice(1)) {
      const name = (/\n\tname = "([^"]+)"/.exec(block) || [])[1], says = (/\n\tdescription = "((?:[^"\\]|\\.)*)"/.exec(block) || [])[1];
      if (!name || !says || /\n\thidden = true/.test(block)) continue;
      // The opening sentences say what it does; later ones are small print
      effectsOf.push([part.startsWith("sup") ? "support" : "skill", name.replace(/ Support$/, ""), { game, effects: [[2, says.split(/(?<=\.)\s/).slice(0, 2).join(" ")]] }]);
    }
  }
}

/* ---------- Path of Building: gems ---------- */
for (const game of [1, 2]) {
  const f = `pob${game}-gems.lua`;
  if (!has(f)) continue;
  for (const gem of values(await readLua(f))) {
    if (!gem || typeof gem.name !== "string") continue;
    const tags = gem.tags || {};
    const support = !!tags.support || / Support$/.test(gem.name);
    const name = gem.name.replace(/ Support$/, "");
    add(support ? "support" : "skill", game, name, {
      classes: classesByAttr(game, gem.reqStr, gem.reqDex, gem.reqInt),
      themes: Object.keys(tags).map(t => GEM_THEMES[t]).filter(Boolean),
      effects: [[2, [...Object.keys(tags), gem.weaponRequirements || ""].join(" ").replace(/\borb\b|Any [A-Za-z -]+/g, "")]],
      desc: typeof gem.tagString === "string" ? gem.tagString.split(",").slice(0, 4).join(",").trim() : ""
    });
  }
}

/* ---------- Path of Building: item, flask, jewel, charm mods ---------- */
for (const file of (await readdir(RAW)).filter(f => /^pob[12]-mod\w+\.lua$/.test(f)).sort()) {
  const game = Number(file[3]);
  const mods = await readLua(file);
  for (const mod of values(mods)) {
    if (!mod || typeof mod.affix !== "string" || !mod.affix) continue;
    const kind = mod.type === "Suffix" ? "suffix" : mod.type === "Prefix" ? "prefix" : null;
    if (!kind) continue;
    if ((kind === "suffix" && !/^of /.test(mod.affix)) || (kind === "prefix" && !/^[A-Z]/.test(mod.affix))) continue;
    const stats = [];
    for (let i = 1; mod[i] !== undefined; i++) stats.push(mod[i]);
    for (const l of stats) for (const line of String(l).split("\n")) modLines.push([kind, mod.affix, game, plainEffect(line), mod.group, values(mod.modTags).filter(t => !/herring|influence_mod/.test(t)).join(" ")]);
    const tagThemes = values(mod.modTags).map(t => MOD_THEMES[String(t)]).filter(Boolean);
    add(kind, game, mod.affix, { themes: [...tagThemes, ...themesOfText(stats.join(" "))], effects: [[1, stats.join(" ")]], desc: statSummary(stats) });
  }
}

/* ---------- passive trees ---------- */
const gameClasses = {};
const ascNodes = {};                      // "1|chieftain" -> the names of its own passives, for its lore
const ascHidden = {};
for (const game of [1, 2]) {
  // PoE1's from Path of Building: GGG's tree plus the passives only Forbidden Flame and Flesh give. PoE2's straight from GGG
  const tree = game === 1 ? await readLua("pob1-tree.lua") : readTree2(await readJson("ggg2-tree.json"));
  const classList = values(tree.classes), bloodline = new Map(values(tree.alternate_ascendancies).map(a => [a.id, a.name]));

  // Classes and ascendancies straight from the tree.
  const ascToClass = {}, ascTitle = {};
  gameClasses[game] = classList.map(c => {
    const key = c.name.toLowerCase().replace(/[^a-z]/g, "");
    const asc = values(c.ascendancies).map(a => a.name || a.id).filter(Boolean);
    asc.forEach(a => { ascToClass[a] = key; ascToClass[a.replace(/\s/g, "")] = key; });
    values(c.ascendancies).forEach(a => { if (a.id) ascToClass[a.id] = key; });
    values(c.ascendancies).forEach(a => { for (const k of [a.id, a.name, (a.name || "").replace(/\s/g, "")]) if (k) ascTitle[k] = (a.name || a.id).toLowerCase(); });
    return { key, name: c.name, asc: asc.map(a => a.replace(/ of ([A-Z]\w+)$/, " of @$1")) };
  });
  const knownKeys = new Set(gameClasses[game].map(c => c.key));

  // Class start positions, to place every notable near its class.
  const pos = n => { const gr = tree.groups[n.group]; return gr ? [gr.x, gr.y] : null; };
  const starts = [];
  for (const n of values(tree.nodes)) {
    let names = [];
    if (n.classesStart) names = values(n.classesStart);
    else if (n.classStartIndex !== undefined) names = [classList[n.classStartIndex]?.name].filter(Boolean);
    const keys = names.map(s => s.toLowerCase()).filter(k => knownKeys.has(k));
    const p = pos(n);
    if (keys.length && p) starts.push({ p, keys });
  }

  for (const n of values(tree.nodes)) {
    if (typeof n.name !== "string" || !(n.isNotable || n.isKeystone)) continue;
    const stats = values(n.stats).filter(s => typeof s === "string");
    let classes = [], blood = "";
    if (n.ascendancyName) {
      const k = !n.isBloodline && ascToClass[n.ascendancyName];      // Warden is the Ranger's, and the Maji's
      if (!k && !n.isBloodline) continue;
      if (k) {
        const own = ascNodes[`${game}|${ascTitle[n.ascendancyName]}`] ||= [];
        if (!own.includes(n.name)) own.push(n.name);
        classes = [k];
      } else blood = bloodline.get(n.ascendancyName);      // any class can take a bloodline
    } else if (n.unlockConstraint && ascToClass[n.unlockConstraint.ascendancy]) {      // Oracle's hidden tree
      const own = ascHidden[`${game}|${ascTitle[n.unlockConstraint.ascendancy]}`] ||= [];
      if (!own.includes(n.name)) own.push(n.name);
      classes = [ascToClass[n.unlockConstraint.ascendancy]];
    } else if (n.isNotable) {
      const p = pos(n);
      if (p && starts.length) {
        let best = null, bd = Infinity;
        for (const s of starts) { const d = Math.hypot(s.p[0] - p[0], s.p[1] - p[1]); if (d < bd) { bd = d; best = s; } }
        classes = best.keys;
      }
    }
    if (n.isNotable) for (const l of stats) for (const line of l.split("\n")) modLines.push(["notable", n.name, game, plainEffect(line.replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, "$1"))]);
    add(n.isKeystone ? "keystone" : "notable", game, n.name, {
      classes,
      themes: themesOfText(n.name + " " + stats.join(" ")),
      effects: [[2, stats.join(" ")]],
      desc: [blood, statSummary(stats)].filter(Boolean).join(", ")
    });
  }
}

/* ---------- quotes: class voice lines and unique flavour text ---------- */
// "Lumberin' oaf!" -> "Lumberin' oaf"; "Moon-mad beast!" -> "Moon mad beast"
// NOAUDIO is a marker in the voice files, not part of the line
// <i>{word} is italics; DNT ("do not translate") marks a line the game never uses
const quoteText = s => /\bDNT\b/.test(s) ? "" : plain(decode(String(s).replace(/<[a-z]+>\{([^}]*)\}/gi, "$1").replace(/<\/?i>/gi, "").replace(/\bNOAUDIO\b/g, " "))).replace(/[\u2018\u2019]/g, "'").replace(/[-\u2013\u2014]/g, " ")
  .replace(/[^A-Za-z' ]/g, " ").replace(/(^|\s)'+|'+(?=\s|$)(?<![a-z]in')/g, "$1").replace(/\s+/g, " ").trim();
/* The long speeches, a sentence at a time: "You tarried too long, dear sister." Only whole sentences of three words or more that are about something:
   somebody by name, or a word with a theme. "What it did" and "or burn it to the ground" stay out. */
const TALK = /\b(?:DNT|UNUSED)\b/;
const sentencesOf = text => TALK.test(text) ? [] : String(text).replace(/<continue>/g, " ").replace(/<[a-z]+>\{([^}]*)\}/gi, "$1").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").split(/(?<=[.!?…])["”]?\s+/).map(s => s.trim())
  .filter(s => /^[A-Z][^"“”*:;\[\]()0-9]*[a-z'’][.!?]$/.test(s) && !/\.\.|…/.test(s) && s.split(" ").length > 2);
const isLong = text => text.replace(/<[^>]*>/g, "").replace(/[^A-Za-z]/g, "").length > 23;
const aboutIt = s => themesOfText(s).length > 0 || (s.match(/[A-Z][a-z]{2,}/g) || []).some(w => NAMES.has(w));
// Dialogue that only a wiki has a copy of (tools/read-wiki.mjs)
const copied = async (game, by) => has(`wiki${game}-speech.json`) ? (await readJson(`wiki${game}-speech.json`)).filter(x => x[by]) : [];
if (has("repoe2-voice.json")) {
  // Every class line is kept, even plain ones ("It's empty."): players know their class's lines.
  for (const v of [...await readJson("repoe2-voice.json"), ...await copied(2, "characters")]) {
    if (!(v.events || []).length) continue;      // somebody else talking to that class: Renly to the Warrior
    const text = quoteText(v.text);
    const classes = v.characters.map(c => c.toLowerCase());
    const said = { classes, desc: v.characters.map(c => c + " line").join(", ") };
    add("quote", 2, text, said);
    if (isLong(v.text)) for (const s of sentencesOf(v.text)) if (aboutIt(s)) add("quote", 2, quoteText(s), said);
  }
}
// PoE1's classes (node tools/fetch-poedb.mjs voice 1). Most of what they say is long, so every sentence that fits is kept as well
if (has("poedb1-voice.json")) for (const v of [...await readJson("poedb1-voice.json"), ...await copied(1, "characters")]) {
  const said = { classes: v.characters.map(c => c.toLowerCase()), desc: v.characters.map(c => c + " line").join(", ") };
  add("quote", 1, quoteText(v.text), said);
  if (isLong(v.text)) for (const s of sentencesOf(v.text)) add("quote", 1, quoteText(s), said);
}
/* Tangmazu speaks as The Raven in PoE2 and as a Strange Voice in PoE1. What he says to you while you play is short and stands alone, so every whole
   sentence is kept, whatever it is about, and some that end a longer one ("Maybe next time, try not dying") */
const TAUNTER = /^(?:The Raven|Strange Voice)$/, TAUNT_THIN = /^(?:Yet it is|Perhaps you|He's always|What a strange|If |Do you finally|Prepare to be|Neither can|Without it|Your mind$|You rise$|So easily|I meant her|For what|That will soon|That's all it took|You left$|With enough|And |But |Then |In my realm$|Such dizzying)/i, TAUNT_ENDS = /^(?:try not dying|ugly little rat|only a true coward|you will die alone|double the danger|double the fun|you will lose|thick as cloth|waiting for you|we'll see how your story ends|your mind fractures|agent of (?:chaos|anarchy))$/i;
const tauntsOf = text => {
  const t = String(text).replace(/<continue>/g, " ").replace(/<[a-z]+>\{([^}]*)\}/gi, "$1").replace(/<[^>]*>/g, "").replace(/[\u2018\u2019]/g, "'"), cut = (re, ok) => t.split(re).map(s => s.replace(/^[\s".!?-]+|[\s".!?,-]+$/g, "")).filter(s => /\s/.test(s) && !/["\u201c\u201d]/.test(s) && ok(s));
  return [...cut(/(?<=[.!?])\s+|\.\.\.|\u2026|\r?\n/, s => /^[A-Z]/.test(s) && !TAUNT_THIN.test(s) && !/[,;:]/.test(s)), ...cut(/[.!?\u2026]+|,\s+(?:my\s+)?|\s+[-\u2013\u2014]\s+/, s => TAUNT_ENDS.test(s))].filter(s => s.replace(/[^A-Za-z]/g, "").length <= 23);
};
// NPC lines from both games ("Kill me!" - Piety). Every line that fits as a name is kept.
for (const game of [1, 2]) {
  const f = `repoe${game}-npc.json`;
  if (!has(f)) continue;
  for (const v of [...await readJson(f), ...await copied(game, "npcs")]) {
    const text = quoteText(v.text);
    const who = v.npcs.map(n => plain(decode(n)).replace(/[|,]/g, "").trim()).filter(Boolean);
    if (!who.length) continue;
    const taunts = who.some(n => TAUNTER.test(n)), said = { themes: taunts ? [...new Set(["@delirium", "madness", ...(isLong(v.text) ? [] : themesOfText(text))])] : themesOfText(who.join(" ")), desc: who.slice(0, 2).map(n => n + " line").join(", ") };
    add("quote", game, text, said);
    if (taunts) for (const s of tauntsOf(v.text)) add("quote", game, quoteText(s), { ...said, themes: [...new Set(["@delirium", "madness", ...themesOfText(s)])] });
    else if (isLong(v.text)) for (const s of sentencesOf(v.text)) if (aboutIt(s)) add("quote", game, quoteText(s), said);
  }
}
/* A line or a clause of a flavour text that says something by itself: "Cloaked in blood", "In a blaze of glory". Not one that hangs on what came before
   ("and full of dread") or stops halfway ("She walked upon the") */
const HANGS = /(?:^|\s)(?:the|a|an|and|or|but|of|to|in|on|at|for|from|by|with|is|are|was|were|be|been|his|her|their|my|your|our|its|that|which|who|as|if|than|when|while|not|no|so|then|into|upon|has|have|had|will|would|could|can|may|must|shall|i|he|she|we|they|you|it|this|these|those|did|do|does|where|what|how|very|such|every|each|through|before|after|until|like|only|never|still|even|more|most|one another)$/i;
const HANGING = /^(?:of|than|that|which|who|whom|whose|as|is|are|was|were|and|or|nor|has|have|had|been|be|did|though|because|it'?s|either|rather|so|yet|then|if|when|while|but|where|until|would|could|should|will|can|to|it|he|she|they|since|although|even|for|with|this|one|no|not|from|by|at|like|seeing|in (?:that|this|it|my|truth))\b/i;
const clausesOf = lines => {
  const all = lines.join(" "), out = new Set();
  for (const p of [...lines, ...all.split(/(?<=[.!?,;:])\s+|\s*(?:\.\.\.|…|—|–| - )\s*/)]) {
    const s = p.replace(/[\u2018\u2019]/g, "'").replace(/["\u201c\u201d]/g, "").replace(/^[\s,.;:!?'-]+|[\s,.;:'!?-]+$/g, "").trim(), w = s.split(/\s+/);
    if (w.length < 2 || w.length === 2 && /^(?:an?|the|in|on|my|your|his|her|our|their|two|without|before|among)$/i.test(w[0]) && !/^into/i.test(s) || /[^A-Za-z' ,-]/.test(s) || HANGS.test(s) || HANGING.test(s) || !aboutIt(s)) continue;
    out.add(s);
  }
  return out;
};
const ORIGIN_THEMES = { ezomyte: "ezomyte", kalguuran: "kalguur", vaal: "vaal", karui: "karui", maraketh: "maraketh" };
for (const game of [1, 2]) {
  const f = `pob${game}-FlavourText.lua`;
  if (!has(f)) continue;
  for (const item of values(await readLua(f))) {
    const lines = values(item.text).map(String);
    if (!item.name || !lines.length) continue;
    // Who the text is about: "origin" in PoE2, and peoples or factions named in the text itself.
    const body = lines.filter(l => !/^\s*[-\u2013\u2014]/.test(l)).join(" ");
    const themes = themesOfText(lines.join(" ")).filter(t => FACTIONS.includes(t));
    const o = ORIGIN_THEMES[String(item.origin || "").toLowerCase()];
    if (o) themes.push(o);
    add("unique", game, item.name, { themes });
    for (const sentence of body.split(/(?<=[.!?])\s+/)) {
      const text = quoteText(sentence);
      add("quote", game, text, { themes, desc: "From " + plain(decode(item.name)) });
    }
    for (const s of clausesOf(lines.filter(l => !/^\s*[-\u2013\u2014]/.test(l)))) add("quote", game, quoteText(s), { themes, desc: "From " + plain(decode(item.name)) });
  }
}

/* The masteries of PoE1's tree, those you can choose something from. PoE2's tree only has their pictures */
for (const n of values((await readJson("ggg1-tree.json")).nodes)) if (n.isMastery && (n.masteryEffects || []).length && / Mastery$/.test(n.name)) {
  const stats = n.masteryEffects.flatMap(m => m.stats);
  add("notable", 1, n.name, { themes: themesOfText(n.name), effects: [[2, n.name], [1, stats.join(" ")]], desc: "Passive mastery" });
}

/* Letters, journals, carvings. One that is an item as well (Book of Memories) stays that */
const ITEM_TOO = /^(?:Message in a Bottle|Book of Memories|Expedition Logbook)$/;
for (const w of writings) if (!ITEM_TOO.test(w.name)) add("writing", w.game, w.name, { themes: [...new Set([...themesOfText(w.name), ...themesOfText(w.texts.join(" ")).slice(0, 3)])], desc: [w.by && "By " + w.by, w.league].filter(Boolean).join(", ") });

/* PoE1's bloodlines and the three ascendancies of the Wildwood: any class can take one on top of its own. Each by its name, with its motto and the smaller
   passives that have a name (Toad's Price, Priest of Kamasa); its notables are in with the others */
const BLOOD_OF = { Trialmaster: "The Trialmaster", KingInTheMists: "The King in the Mists", Delirious: "Delirium", Breachlord: "Breach", Abyssal: "Abyss" };
// Parts of a motto that stand by themselves and that clausesOf can't tell
const MOTTO_BITS = { Warden: ["walk the righteous path", "the righteous path"], Warlock: ["seeks mastery", "mastery over the darkness"], Primalist: ["answers to no one"], Delirious: ["Laughter echoes", "the darkest depths"], Breachlord: ["the chains of life itself", "forged with intent"], Trialmaster: ["Your entire existence", "merely a jest"], Oshabi: ["Lifeforce flows"], KingInTheMists: ["you seek the exquisite"], Aul: ["The Crystal King"], Lycia: ["was not your doing", "your burden to bear"], Olroth: ["a legacy of heroes"], Farrul: ["run wild and free", "brawling as you see fit"], Necromantic: ["the darkness within"], Brinerot: ["the drowned and damned"] };
for (const tree of [await readLua("pob1-tree.lua")]) for (const a of values(tree.alternate_ascendancies)) {
  const lines = String(a.flavourText).split("\n").map(s => s.trim()).filter(Boolean), text = lines.join(" "), own = values(tree.nodes).filter(n => n.isBloodline && n.ascendancyName === a.id), themes = themesOfText(a.name.replace(" Bloodline", "") + " " + text.replace(/ to bear\b/, "")), from = { themes, desc: "From " + a.name };
  if (/ Bloodline$/.test(a.name)) add("mechanic", "1", a.name, { themes, effects: [[2, own.flatMap(n => values(n.stats)).join(" ")]], desc: "Bloodline, " + (BLOOD_OF[a.id] || a.name.replace(/ Bloodline$/, "")) });
  for (const s of [...text.split(/(?<=[.!?])\s+/), ...clausesOf(lines), ...own.filter(n => /[.!?]$/.test(n.name)).map(n => n.name), ...(MOTTO_BITS[a.id] || [])]) { if (MOTTO_BITS[a.id]?.includes(s) && !text.replace(/\s+/g, " ").includes(s)) throw new Error("not in the motto: " + s); if (s.split(" ").length > 2 || (MOTTO_BITS[a.id] || []).includes(s)) add("quote", "1", quoteText(s), from); }
  for (const n of own) if (!n.isNotable && /(?:'s (?!Bloodline)|^Priest of | Will$|^Boon of | Gaze of |^Choir of |^Black Mass$|^Creeping Lobotomy$)/.test(n.name)) add("notable", "1", n.name.trim(), { themes: themesOfText(n.name), effects: [[2, values(n.stats).join(" ")]], desc: a.name });
}

/* The PoE2 atlas passives (node tools/fetch-poedb.mjs atlas 2). Those of Delirium are things the voice says to you, so they are lines */
const ATLAS_HOME = { Delirium: "delirium", Breach: "dream", Abyss: "abyss", Incursion: "vaal" };
for (const r of JSON.parse(await readFile(join(RAW, "poedb2-atlastree.json"), "utf8"))) {
  const themes = [...new Set([...themesOfText(r.name), ...(ATLAS_HOME[r.tree] ? ["@" + ATLAS_HOME[r.tree]] : [])])];
  if (r.tree === "Delirium" && /[.!?]/.test(r.name)) { if (quoteText(r.name).replace(/[^A-Za-z]/g, "").length <= 23) add("quote", "2", quoteText(r.name), { themes, desc: "From the Delirium atlas passives" }); }
  else add("mechanic", "2", r.name.replace(/[.!?]+$/, ""), { themes, desc: "Atlas passive" });
}

/* ---------- names only the community wikis have (node tools/read-wiki.mjs) ---------- */
{
  const db = openDb(), low = s => plain(s).toLowerCase().replace(/^the /, "").replace(/[^a-z0-9]/g, ""), all = (s, ...x) => db.prepare(s).all(...x), had = { 1: new Set(), 2: new Set() }, kinds = {}, folk = new Set();
  if (!db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'wiki_page'").get()) throw new Error("no wiki pages in the database: run node tools/read-wiki.mjs first");
  const hold = (games, name) => { for (const g of games) { had[g].add(low(name)); if (name.includes(", ")) had[g].add(low(name.split(", ")[0])); } };
  for (const e of entries.values()) if (e.cat !== "quote" && e.cat !== "prefix" && e.cat !== "suffix") hold(e.games, e.name);
  buildHand(); globalThis.window = {}; createRequire(import.meta.url)("../js/data.js");
  for (const l of (window.NOE_DATA + "\n" + await readFile(join(ROOT, "data", "data-additions.txt"), "utf8")).split(/\r?\n/)) if (/^(?:- )?[12b] /.test(l)) { const r = rowOf(l.replace(/^- /, "").trim(), /^[12b] \w+: .+ = /.test(l) ? "meta" : "", true); hold(r.game === "b" ? ["1", "2"] : [r.game], r.name); if (/^(?:- )?[12b] @/.test(l)) folk.add(low(r.name)); }      // one we left out on purpose stays out
  // An older name is the same thing; what a group also goes by isn't: a pirate is no reason to leave out the Pirate
  for (const l of (await readFile(join(ROOT, "data", "other-names.txt"), "utf8")).split("# The groups of the graph")[0].split(/\r?\n/)) if (l && l[0] !== "#") for (const n of l.split(" = ").pop().split(" / ")) hold([1, 2], n);
  const fact = db.prepare("SELECT value FROM wiki_fact WHERE page = ? AND field = ?"), said = (p, ...f) => f.map(k => fact.get(p.id, k)?.value).filter(Boolean).join(" ");
  const KIND = { DivinationCard: "card", SoulCore: "socket", StackableCurrency: "currency", Omen: "currency", Microtransaction: "mtx", "Active Skill Gem": "skill", "Meta Skill Gem": "skill", "Support Skill Gem": "support", QuestItem: "mechitem", MapFragment: "mechitem", VaultKey: "mechitem", PinnacleKeyStackable: "mechitem", TowerAugmentation: "mechitem", BrequelFruit: "mechitem" };
  // Another picture for an item we have, the pieces of an armour set, and passives that only say a number goes up
  const NOT_A_NAME = { mtx: /^Alternate Art |(?: |^)(?:Body Armour|Boots|Gloves|Helmet|Hood)$/, notable: /(?: Socket| found|Selector|Chance|Quantity|Quality|Effect|Size|Requirements|Packs|Threshold|Attributes|Minion Life)$/, mechanic: /(?:Selector|Chance|Quantity|Quality|Effect|Size|Packs)$/ };
  // Axe Damage, Mana and Mana Regeneration: the small steps between the notables
  const STAT_WORDS = new Set("a accuracy added additional avoid avoidance bleed blood burn distance efficiency enemy exerted frequency gain ignite knockback link overwhelm poison rate recharge reduce reduction sand seal slower stance status swords taunt threshold ailment ailments and area armour attack attacks attribute aura auras axe block bleeding bow brand cast chance chaos charge charges claw cold cooldown cost critical curse curses dagger damage defences dexterity dual duration effect elemental endurance energy evasion fire flask flasks frenzy from gained hand handed hit in increased intelligence kill leech leeched life lightning mace mana maximum melee mine minion minions movement multiplier of on one over passive penetration per physical placement point poison power projectile projectiles radius range rating recovery reduced regeneration reservation resistance resistances shield shields skill skills speed spell spells staff strength strike stun suppression sword taken throwing time tincture to totem totems trap traps trigger two wand warcry weapon weapons wield wielding while with".split(" ")), onlyStats = name => name.toLowerCase().split(/[^a-z]+/).every(x => !x || STAT_WORDS.has(x));
  const levels = new Set(all("SELECT name FROM wiki_page WHERE kind = 'area'").map(x => x.name));      // The Mines has Level 1 and 2, so it isn't called Mines
  const classPages = new Set(all("SELECT name FROM wiki_page WHERE kind = 'class'").map(x => low(x.name)));
  const atlas = db.prepare("SELECT 1 FROM wiki_link WHERE page = ? AND part = '' AND target LIKE 'Atlas passive%'");
  const somebody = name => folk.has(low(name)) || entries.has("boss|" + name.toLowerCase());
  const NOT_WORN = /^(?:InstanceLocalItem|HideoutDoodad|ItemisedSanctum|Map|MiscMapItem|Relic|UltimatumKey|ExpeditionLogbook|Breachstone|AtlasCurrency|Uncut\w+|\w+Stackable)$/;
  for (const p of all("SELECT * FROM wiki_page WHERE gone = 0 AND kind IN ('item', 'monster', 'npc', 'passive', 'quest', 'area') ORDER BY game, name")) {
    if (p.game === 1 && p.sort === "Microtransaction" || fact.get(p.id, "is_in_game")?.value === "false") continue;      // PoE1's shop goes in by its sets, below
    const name = (levels.has("The " + p.name + " Level 1") ? "The " : "") + plain(p.name).trim().replace(p.sort === "Support Skill Gem" ? / Support$/ : /$^/, ""), first = name.split(", ")[0]; if (had[p.game].has(low(name)) || name.includes(", ") && had[p.game].has(low(first)) || !SAFE.test(name) || /^(?:Lesser|Greater|Perfect) /.test(name) && had[p.game].has(low(name.replace(/^\w+ /, ""))) || /\b(?:DNT|UNUSED|Hideout|Test)\b/i.test(name)) continue;
    const rarity = said(p, "rarity_id"), kind = p.kind === "item" ? KIND[p.sort] || (rarity === "unique" ? "unique" : NOT_WORN.test(p.sort || "") ? null : "base") : p.kind === "monster" ? (/unique/i.test(p.sort || "") || /,/.test(name) || somebody(name) ? "boss" : "monster") : { npc: "boss", passive: atlas.get(p.id) ? "mechanic" : "notable", quest: "quest", area: "place" }[p.kind];
    if (!kind || NOT_A_NAME[kind]?.test(name) || p.kind === "passive" && (onlyStats(name) || classPages.has(low(name))) || p.kind === "npc" && had[p.game].has(low(name.replace(/^(?:Sister|Officer|Commander) /, ""))) || kind === "base" && /(?: Piece| Map|^Map)$/.test(name) || kind === "boss" && had[3 - p.game].has(low(name)) && !(p.kind === "monster" && somebody(name))) continue;      // somebody of the other game is one of ours already; whom you fight in both is one person
    const text = said(p, "stat_text", "gem_description", "description", "augment_stat_text"); add(kind, p.game, name, { themes: themesOfText(name), effects: text ? [[1, text]] : undefined, source: "wiki", desc: kind === "mechanic" ? "Atlas passive" : kind === "base" ? p.sort.replace(/([a-z])([A-Z])/g, "$1 $2") : "" });
    hold([p.game], name); (kinds[kind] ||= []).push(name);
  }
  // A set of the shop is named on each of its pieces; three pieces make one
  for (const { value } of all("SELECT f.value, count(*) n FROM wiki_fact f JOIN wiki_page p ON p.id = f.page WHERE p.game = 1 AND p.gone = 0 AND f.field = 'cosmetic_theme' GROUP BY 1 HAVING n > 2 ORDER BY 1")) {
    const name = value.replace(/ (?:Theme|Set)$/, "").trim(); if (/\n|\d|\b(?:Pack|Core|Packs|Mystery Box|Rewards?|Challenge|Consumable|Miscellaneous|Animal|Dance|Vault)\b/.test(name) || had[1].has(low(name)) || had[1].has(low(name + "s")) || !SAFE.test(name)) continue;
    add("mtx", "1", name, { themes: themesOfText(name), source: "wiki", desc: "" }); hold(["1"], name); (kinds.mtx ||= []).push(name);
  }
  db.close(); console.log("only in the wikis", Object.fromEntries(Object.entries(kinds).map(([k, l]) => [k, l.length]))); if (process.argv.includes("--wiki")) for (const [k, l] of Object.entries(kinds)) console.log(k + ": " + l.join("; "));
}

/* ---------- write ---------- */
for (const [kind, name, { effects, game, today }] of effectsOf) {
  const e = entries.get(kind + "|" + plain(decode(name)).trim().toLowerCase());
  if (e) addEffects(e, effects, game, "game", today);
  if (e && kind === "unique") for (const [, text] of effects) for (const c of conceptsOfText(text)) ((e.by ||= {})[game] ||= new Set()).add(c);
}
// A unique in both games keeps what only one of them does to that game: Mageblood is about flasks in PoE1 only
const MINOR = { "Mageblood flask": 1 };      // PoE2's has a line on flask recovery, but its legacies are what it is about
const onlyIn = (e, c) => (MINOR[e.name + " " + c] ? ":" + MINOR[e.name + " " + c] : e.games.size === 2 && e.by && e.by[1] && e.by[2] && e.by[1].has(c) !== e.by[2].has(c) && !conceptsOfText(e.name).includes(c) ? ":" + (e.by[1].has(c) ? 1 : 2) : "");
for (const e of entries.values()) if (e.links.has("talisman")) { const k = talismanIs([...e.games].map(String).includes("1") ? "1" : "2"); e.links.set(k, Math.max(e.links.get(k) || 0, e.links.get("talisman") - 0.5)); }
// The rarer a concept, the more it says about a thing: keep its four most telling
const seenIn = {};
for (const e of entries.values()) if (!["card", "socket", "mechitem", "base"].includes(e.cat)) for (const c of e.links.keys()) seenIn[c] = (seenIn[c] || 0) + 1;
const telling = e => [...e.links].sort((a, b) => b[1] - a[1] || seenIn[a[0]] - seenIn[b[0]]).slice(0, 4).map(([c]) => c);
// The passives of an event's own ascendancies: they are their class's. After the wikis, which only fill in names that no other kind has: Damnation is a card too
for (const ev of EVENTS) for (const a of ev.ascendancies) for (const n of a.passives) {
  for (const l of n.stats) for (const line of l.split("\n")) modLines.push(["notable", n.name, +ev.game, plainEffect(line)]);
  add("notable", +ev.game, n.name, { classes: [a.of.toLowerCase()], themes: themesOfText(n.name + " " + n.stats.join(" ")), effects: [[2, n.stats.join(" ")]], desc: [a.name, statSummary(n.stats)].filter(Boolean).join(", ") });
}

const clean = s => s.replace(/[|[\]{}<>`$\\]/g, "").trim();
const sections = new Map();
for (const cat of ORDER) {
  const list = [...entries.values()].filter(e => e.cat === cat && !(cat === "socket" && entries.has("socket|" + e.name.toLowerCase().replace(/^(?:lesser|greater|perfect) /, "")) && /^(?:Lesser|Greater|Perfect) /.test(e.name))).sort((a, b) => a.name.localeCompare(b.name));      // the tiers of a rune are one name
  if (!list.length) continue;
  const lines = [];
  sections.set(cat, lines);
  for (const e of list) {
    const game = e.games.size === 2 ? "b" : [...e.games][0];
    const cls = e.classes.size ? ` [${[...e.classes].sort().join(",")}]` : "";
    const th = e.themes.size ? ` {${[...e.themes].sort().join(",")}}` : "";
    const desc = e.desc.length ? ` | ${clean(e.desc.join(", "))}` : "";
    const links = ["skill", "support", "unique", "notable", "keystone", "prefix", "suffix"].includes(cat) ? telling(e) : [];
    lines.push(`${game} ${e.raw}${cls}${th}${links.length ? ` <${links.map(c => c + onlyIn(e, c)).join(",")}>` : ""}${desc}`);
  }
}

// data/data-additions.txt goes over the downloaded data: new lines, better ones and ones to leave out
const keyOf = l => l.split(/ (?=[\[{<|])/)[0];      // game and name
const ordered = new Map();
let section = null;
for (const l of (await readFile(join(ROOT, "data", "data-additions.txt"), "utf8")).split(/\r?\n/)) {
  if (!l || l.startsWith("//")) continue;
  if (l.startsWith("# ")) { const cat = l.slice(2); section = { lines: sections.get(cat) || [], extra: [] }; section.at = new Map(section.lines.map((x, i) => [keyOf(x), i])); ordered.set(cat, section); continue; }
  if (l.startsWith("- ")) { const i = section.at.get(l.slice(2)); if (i !== undefined) section.lines[i] = null; continue; }
  const i = section.at.get(keyOf(l));
  if (i === undefined) section.extra.push(l); else section.lines[i] = l;
}
// The Runeforged and Runemastered versions of the second game's bases
{
  const base = ordered.get("base"), seen = new Set();
  for (const f of (await readdir(join(RAW, "bases"))).filter(f => f.startsWith("pob2-"))) for (const [, name] of (await readFile(join(RAW, "bases", f), "utf8")).matchAll(/^\tname = "(Rune(?:forged|mastered) [^"]+)"/gm)) if (!seen.has(name)) { seen.add(name); base.extra.push(`2 ${name} {forge}`); }
}
// Foulborn uniques and Synthesised bases, in the first game: what is said of the plain one is true of them too.
// Synthesised are the things you wear, wield or socket in the tree; not flasks, tinctures or talismans, nor what cannot drop
{
  const plainer = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""), linesOf = cat => { const s = ordered.get(cat); return new Map(s.lines.filter(Boolean).concat(s.extra).filter(l => /^[1b] /.test(l)).map(l => [plainer(keyOf(l).slice(2).replace(/(^|\s)[@^-]/g, "$1").replace(/\+/g, " ")), l])); };
  const version = (cat, word, names) => { const at = linesOf(cat), none = []; for (const n of new Set(names.map(plainer))) { const l = at.get(n); if (l) ordered.get(cat).extra.push("1 " + word + " " + l.slice(2)); else none.push(n); } console.log(word, at.size, "none:", none.join(", ")); };
  version("unique", "Foulborn", JSON.parse(await readFile(join(RAW, "poedb1-foulborn.json"), "utf8")));
  const names = [];
  for (const f of (await readdir(join(RAW, "bases"))).filter(f => /^pob1-(?!fishing|flask|graft|tincture|wickerman)/.test(f))) for (const [, name, body] of (await readFile(join(RAW, "bases", f), "utf8")).matchAll(/itemBases\["([^"]+)"\] = \{\n([\s\S]*?)\n\}/g))
    if (!/hidden = true|demigods/.test(body) && !/Talisman|^(?:Keyblade|Charan's Sword|Golden Blade)\b/.test(name + body) && (f !== "pob1-jewel.lua" || /^(Crimson|Viridian|Cobalt) Jewel$/.test(name))) names.push(name.replace(/ \(.*\)$/, ""));
  version("base", "Synthesised", names);
}
for (const [cat, lines] of sections) if (!ordered.has(cat)) ordered.set(cat, { lines, extra: [] });
// Tattoos and runegrafts are currency to the game files and go with what is socketed here: one name, one entry
{
  const set = new Set(["socket", "mechitem"].flatMap(k => [...ordered.get(k).lines.filter(Boolean), ...ordered.get(k).extra]).map(keyOf)), c = ordered.get("currency"), twin = l => l && set.has(keyOf(l));
  c.lines = c.lines.filter(l => l && !twin(l)); c.extra = c.extra.filter(l => !twin(l));
}
/* Every name into the database, those of data/names.txt as well, and the site's list out of it again */
const db = openDb("data");
{
  const rows = [...ordered].flatMap(([cat, s]) => s.lines.filter(Boolean).concat(s.extra).map(l => rowOf(l, cat, false))); let cat = "";
  for (const l of window.NOE_DATA.split(/\r?\n/)) if (l.startsWith("# ")) cat = l.slice(2).trim(); else if (/^[12b] /.test(l)) rows.push(rowOf(l.trim(), cat, true));
  put(db, "name", rows);
  // What each name is about. The game's own text is canon; a wiki's counts for a name the game files gave us no text for
  const about = new Map(), texted = new Set(), low = s => plain(decode(s)).trim().toLowerCase(), tell = (kind, name, game, page, source) => { const k = [kind, name, game, page].join("|"); if (!about.has(k)) about.set(k, { kind, name, game, page, source }); };
  for (const e of entries.values()) for (const [k, source] of e.about || []) { tell(e.cat, e.name, +k[0], k.slice(2), source); texted.add(k[0] + "|" + e.cat + "|" + low(e.name)); }
  for (const e of entries.values()) if (e.texted) for (const g of e.texted) texted.add(g + "|" + e.cat + "|" + low(e.name));
  const listed = new Map(); for (const r of db.prepare("SELECT kind, name, game FROM name WHERE kind IN ('unique', 'skill', 'support', 'notable', 'keystone', 'currency', 'socket', 'mechitem', 'base')").all()) for (const g of r.game === "b" ? [1, 2] : [+r.game]) listed.set(g + "|" + r.kind + "|" + low(r.name), r);
  for (const [kind, name, { effects, game, today = effects }] of effectsOf) { const k = game + "|" + kind + "|" + low(name), r = listed.get(k); if (!r || entries.has(kind + "|" + low(name))) continue; texted.add(k); for (const [, text] of today) for (const page of aboutOf(kind, text)) tell(kind, r.name, game, page, "game"); }
  const fields = db.prepare("SELECT value FROM wiki_fact WHERE page = ? AND field IN ('stat_text', 'gem_description', 'augment_stat_text')");
  for (const p of db.prepare("SELECT id, game, name FROM wiki_page WHERE gone = 0 AND kind IN ('item', 'passive') ORDER BY id").all()) for (const kind of ["unique", "skill", "support", "notable", "keystone", "currency", "socket", "mechitem", "base"]) {
    const k = p.game + "|" + kind + "|" + low(p.name), r = listed.get(k); if (!r || texted.has(k)) continue;
    for (const { value } of fields.all(p.id)) for (const page of aboutOf(kind, value)) tell(kind, r.name, p.game, page, "wiki");
  }
  for (const f of (await readdir(join(RAW, "bases"))).sort()) for (const [, name, body] of (await readFile(join(RAW, "bases", f), "utf8")).replace(/\r/g, "").matchAll(/itemBases\["([^"]+)"\] = \{\n([\s\S]*?)\n\}/g)) { const m = /\timplicit = "((?:[^"\\]|\\.)*)"/.exec(body); if (m) for (const l of m[1].split("\\n")) modLines.push(["base", name, +f[3], plainEffect(l)]); }
  const family = new Map(), had = new Set(), mods = []; for (const [, , game, line, group, tags] of modLines) if (group) { const k = game + sameMod(line); if (!family.has(k)) family.set(k, [group, tags]); }
  for (const [kind, raw, game, line, group, tags] of modLines) { const name = plain(decode(raw)).trim(), k = [kind, name, game, sameMod(line)].join("|"); if (!line || had.has(k)) continue; had.add(k); const like = group ? [group, tags] : family.get(game + sameMod(line)) || []; mods.push({ kind, name, game, line, family: like[0], tags: like[1], stats: statsIn(line).join("|") || null }); }
  put(db, "mod", mods); console.log("mods", mods.length, "with a family", mods.filter(m => m.family).length, "about a stat", mods.filter(m => m.stats).length);
  put(db, "about", [...about.values()]); console.log("about", Object.fromEntries(["game", "wiki"].map(s => [s, [...about.values()].filter(r => r.source === s).length])));
}
// Old names and other names the wikis lead on from, for the search box: Advanced War Spear is Swift Spear now. Not a word that is only a form of another (Burning, for Ignite)
const otherNames = new Map();
{
  const low = s => plain(s).toLowerCase().replace(/^the /, "").replace(/[^a-z0-9]/g, ""), bare = s => s.replace(/ \([^()]*\)$/, ""), at = { 1: new Map(), 2: new Map() }, ours = new Set(db.prepare("SELECT name FROM name").all().map(r => low(r.name)));
  for (const r of db.prepare("SELECT name, game, kind FROM name WHERE kind NOT IN ('quote', 'prefix', 'suffix', 'mtx', 'meta', 'build', 'concept', 'mechanic', 'ailment')").all()) for (const g of r.game === "b" ? [1, 2] : [+r.game]) if (!at[g].has(low(r.name))) at[g].set(low(r.name), r);
  for (const r of db.prepare("SELECT game, other, title FROM wiki_other_name WHERE part IS NULL ORDER BY game, other").all()) {
    const other = plain(bare(r.other)), to = at[r.game].get(low(bare(r.title))); if (!to || ours.has(low(other)) || !/^[A-Z].* /.test(other) || /[|=;]|^List of | \(/.test(other) || low(other).replace(/s$/, "") === low(to.name).replace(/s$/, "")) continue;
    if (!otherNames.has(to.name)) otherNames.set(to.name, new Set()); otherNames.get(to.name).add(other.toLowerCase());
  }
  console.log("other names from the wikis", [...otherNames.values()].reduce((n, l) => n + l.size, 0));
}
const cleanPage = t => decode(decode(t)).replace(/<br\s*\/?>/gi, "\n").replace(/\{\{[^{}]*\|([^{}|]*)\}\}/g, "$1").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, "$1").replace(/'{2,}/g, "").replace(/<[^>]*>/g, "");
// What a divination card turns into and how many it takes, where that is something by name: 5x Chaos Orb and Level 21 Vaal Cold Snap are, an Item or a Six-Link Staff is not
const cards = new Map(handRows("cards.txt")[""].map(l => l.split("=")));
{
  const ours = kinds => new Map(db.prepare(`SELECT name FROM name WHERE game IN ('1', 'b') AND kind IN (${kinds.map(() => "?").join(",")})`).all(...kinds).map(r => [plain(r.name).toLowerCase(), r.name])), listed = ours(["card"]), prizes = ours(["unique", "base", "currency", "mechitem", "socket", "skill", "support", "card"]);
  prizes.set("map", "Map");      // a base that only unique maps are made of
  const facts = db.prepare("SELECT p.name, w.value AS wins, n.value AS n FROM wiki_page p JOIN wiki_fact w ON w.page = p.id AND w.field = 'description' JOIN wiki_fact n ON n.page = p.id AND n.field = 'stack_size' WHERE p.sort = 'DivinationCard' AND p.gone = 0 ORDER BY p.name").all();
  for (const { name, wins, n } of facts) {
    const first = plain(cleanPage(wins).split("\n")[0]).replace(/^[\d,]+x /, ""), card = listed.get(plain(name).toLowerCase());
    const prize = [first, first.replace(/^(?:(?:Six|Five)-Link(?:ed)?|Level \d+) /, "")].map(w => prizes.get(w.toLowerCase())).find(Boolean); if (card && prize && !cards.has(card)) cards.set(card, prize + "*" + n);
  }
  console.log("cards", facts.length, "with what they turn into", cards.size); if (cards.size < 234 && !process.argv.includes("--force")) throw new Error("fewer cards than before");
}
const lines = [], counts = {};
for (const r of db.prepare("SELECT * FROM name WHERE by_hand = 0 ORDER BY id").all()) {
  if (!counts[r.kind]) { counts[r.kind] = 0; lines.push("", `# ${r.kind}`); }
  counts[r.kind]++; lines.push(lineOf(r));
}

// A download that went wrong should not empty the site
const before = existsSync(join(ROOT, "js", "data.game.js")) ? ((await readFile(join(ROOT, "js", "data.game.js"), "utf8")).split("\nwindow.")[0].split("\n").length) : 0;
if (lines.length < before * 0.98 && !process.argv.includes("--force")) throw new Error(`This would shrink js/data.game.js from ${before} to ${lines.length} lines. Use --force if that is intended.`);
await writeFile(join(ROOT, "js", "data.game.js"), `/* GENERATED by tools/build-data.mjs from community game data.
 * Do not edit by hand: add or fix entries in data/names.txt, which wins over this file, or in data/data-additions.txt. */
window.NOE_GAME_DATA = \`${lines.join("\n")}
\`;
window.NOE_CARDS = ${JSON.stringify([...cards].map(c => c.join("=")).join(";"))};
window.NOE_DROPS = ${JSON.stringify(drops)};
window.NOE_DROPS_IN = ${JSON.stringify(dropsIn)};
window.NOE_OLD_NAMES = ${JSON.stringify([...otherNames].map(([n, l]) => n + "=" + [...l].join("|")).join(";"))};
`);
await writeFile(join(ROOT, "js", "classes.game.js"), `/* GENERATED by tools/build-data.mjs from the passive trees. */
window.NOE_GAME_CLASSES = ${JSON.stringify(gameClasses, null, 1)};
window.NOE_ASC_NODES = ${JSON.stringify(ascNodes)};
window.NOE_ASC_HIDDEN = ${JSON.stringify(ascHidden)};      // on the tree, but only one ascendancy can see them
`);
console.log(counts, "total", Object.values(counts).reduce((a, b) => a + b, 0));
console.log("classes", Object.fromEntries(Object.entries(gameClasses).map(([g, l]) => [g, l.map(c => c.name).join(" ")])));

/* Every line into the database, whole, and out of it again with where its phrases are (tools/cut-phrases.mjs): js/lines1.game.js and js/lines2.game.js. src/generator/making/16-lines-heard.js
   and 16-lines-as-said.js make names of them. Who says it on the first line, then what they say, then an empty line */
const wikiHas = !!db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'wiki_fact'").get();
const fromPages = (game, fields) => (wikiHas ? db.prepare(`SELECT p.name, f.field, f.value FROM wiki_fact f JOIN wiki_page p ON p.id = f.page WHERE p.game = ? AND f.field IN (${fields.map(() => "?").join(",")}) ORDER BY p.id`).all(game, ...fields).map(r => [r.name, r.field, cleanPage(r.value)]) : []);
const spoken = new Map();
for (const game of [1, 2]) {
  const said = new Map(), signs = new Map(), fromWiki = new Set(), say = (who, text, sign, wiki) => {
    const t = TALK.test(text) ? "" : decode(String(text).replace(/<continue>|\r?\n/g, " ").replace(/<[a-z]+>\{([^}]*)\}/gi, "$1").replace(/<[^>]*>/g, "").replace(/\{[^}]*\}/g, " ").replace(/\bNOAUDIO\b/g, " ")).replace(/\s+/g, " ").replace(/`/g, "'").trim();
    if (!who.length || !t) return;
    if (!said.has(t)) { said.set(t, new Set()); if (wiki) fromWiki.add(t); }
    if (sign) signs.set(t, sign);
    for (const w of who) said.get(t).add(w);
  };
  if (has(`repoe${game}-npc.json`)) for (const v of await readJson(`repoe${game}-npc.json`)) say(v.npcs.map(n => plain(decode(n)).replace(/[|\n]/g, " ").trim()).filter(Boolean), v.text);
  const voice = game === 1 ? "poedb1-voice.json" : "repoe2-voice.json";
  if (has(voice)) for (const v of await readJson(voice)) if (game === 1 || (v.events || []).length) say(v.characters, v.text);
  if (has(`pob${game}-FlavourText.lua`)) for (const item of values(await readLua(`pob${game}-FlavourText.lua`))) if (item.name) say(["From " + plain(decode(item.name))], values(item.text).map(String).filter(l => !/^\s*[-\u2013\u2014]/.test(l)).join(" "), values(item.text).map(String).filter(l => /^\s*[-\u2013\u2014]/.test(l)).map(l => decode(l).replace(/^[\s\u2013\u2014-]+/, "").trim()).join(", "));
  for (const v of await copied(game, "npcs")) say(v.npcs, v.text, "", true);
  for (const v of await copied(game, "characters")) say(v.characters, v.text, "", true);
  for (const [name, , t] of fromPages(game, ["flavour_text"])) { const l = t.split("\n"), by = l.filter(x => /^\s*[-\u2013\u2014~]/.test(x)); if (!said.has("From " + name)) say(["From " + plain(name)], l.filter(x => !by.includes(x)).join(" "), by.map(x => x.replace(/^[\s~\u2013\u2014-]+/, "").trim()).join(", "), true); }
  put(db, "line", [...said].map(([text, who]) => ({ game, who: [...who].sort().join("|"), text, long: isLong(text) ? 1 : 0, signed: signs.get(text) || null, source: fromWiki.has(text) ? "wiki" : "game" })));
  const rows = new Map(); for (const r of db.prepare("SELECT who, text FROM line WHERE game = ? ORDER BY id").all(game)) rows.set(r.who, [...(rows.get(r.who) || []), r.text]);
  if (rows.size < 100) throw new Error("hardly any lines for game " + game);
  spoken.set(game, rows);
  console.log("lines", game, said.size, "speakers", rows.size);
}
/* What the game says things do, for those nobody speaks of: into the database whole, and the phrases of it into the lines files as "Text <name>". One that is on
   more than 25 things ("increased damage") is about none of them */
const TOLD_SORT = { gem_description: "gem", description: "effect", stat_text: "mod", buff_stat_text: "mod", prediction_text: "prophecy", objective: "quest" }, toldBy = new Map();
for (const game of [1, 2]) {
  const rows = new Map(), mine = new Set(db.prepare("SELECT name FROM name WHERE game IN (?, 'b')").all(String(game)).map(r => r.name)), tell = (name, sort, text, source) => { const n = plain(decode(String(name))), t = cleanPage(String(text)).replace(/\r/g, "").trim(); if (t && mine.has(n) && !TALK.test(t) && !/NO LONGER USED|[<>]\{/.test(t) && !rows.has(n + "\n" + t)) rows.set(n + "\n" + t, { game, name: n, sort, text: t, source }); };
  for (const x of Object.values(await readJson(`repoe${game}-items.json`))) if (x.properties && x.properties.description && x.item_class !== "DivinationCard") tell(x.name, "effect", x.properties.description, "game");
  for (const f of game === 1 ? ["ggg1-tree.json", "ggg1-atlastree.json"] : ["ggg2-tree.json", "poedb2-atlastree.json"]) if (has(f)) (function walk(o) { if (!o || typeof o !== "object") return; if (o.name && Array.isArray(o.stats)) tell(o.name, "passive", [...o.stats, ...[].concat(o.flavourText || [])].join("\n"), "game"); for (const v of Object.values(o)) walk(v); })(await readJson(f));
  for (const ev of EVENTS) if (+ev.game === game) for (const n of ev.ascendancies.flatMap(a => a.passives)) tell(n.name, "passive", n.stats.join("\n"), "game");
  for (const q of await readJson(`poedb${game}-quests.json`)) tell(q.name, "quest", q.says || "", "game");
  for (const r of db.prepare("SELECT name, line FROM mod WHERE game = ? AND kind IN ('unique', 'base', 'prefix', 'suffix')").all(game)) tell(r.name, "mod", r.line, "game");
  for (const [name, field, t] of fromPages(game, Object.keys(TOLD_SORT))) if (!/ (?:to this character|Back Attachment|Portrait Frame)/.test(t)) tell(name, TOLD_SORT[field], t, "wiki");
  put(db, "told", [...rows.values()]); toldBy.set(game, rows);
}
const sorts = wordSorts([...new Set([...spoken.values()].flatMap(rows => [...rows.values()].flat()))]);      // from both games: a word is what it is in either
for (const [game, rows] of spoken) {
  const cut = new Map(), on = new Map();
  for (const { name, text } of toldBy.get(game).values()) for (const l of text.replace(/\([^)]*\)/g, m => (/\d/.test(m) ? "0" : " ")).split(/\n+/)) for (const [i, n, sort] of cutsOf(l.replace(/\s+/g, " ").trim(), sorts)) {
    const p = l.replace(/\s+/g, " ").trim().split(" ").slice(i, i + n).join(" ").replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, ""), k = p.toLowerCase(), of = cut.get(name) || new Map();
    if (k !== name.toLowerCase() && !of.has(k)) { of.set(k, wholeSign(n, sort) + "\t" + p); on.set(k, (on.get(k) || 0) + 1); }
    cut.set(name, of);
  }
  const texts = [...cut].map(([name, l]) => ["Text " + name, [...l].filter(([k]) => on.get(k) <= 25).map(([, s]) => s)]).filter(([, l]) => l.length);
  console.log("told", game, toldBy.get(game).size, "things", texts.length, "phrases", texts.reduce((n, [, l]) => n + l.length, 0));
  await writeFile(join(ROOT, "js", `lines${game}.game.js`), `/* GENERATED by tools/build-data.mjs. Dialogue and item text (c) Grinding Gear Games */\n(window.NOE_LINES = window.NOE_LINES || {})[${game}] = ${JSON.stringify([...rows].map(([k, l]) => k + "\n" + l.map(x => signed(x, sorts)).join("\n")).concat(texts.map(([k, l]) => k + "\n" + l.join("\n"))).join("\n\n")).replace(/</g, "\\u003c")};\n`);
}

db.close();
buildWords();
buildFacts();
await import("./build-links.mjs");      // the links between things go at the end of the same file
