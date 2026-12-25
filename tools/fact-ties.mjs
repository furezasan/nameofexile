// Two sorts of ties, both from the database, used by tools/build-graph.mjs.
// factTies: what a fact of a name leads to. A base asks for Dexterity and is a Dagger; a mod goes on Jewels; a gem is tagged Lightning. The page shows these with its facts, so there they aren't listed again.
// loneTies: for a name nothing else is joined to, whom or what its own words name: its text, its mods, the box of its wiki page, and last its name.
import { readFileSync } from "node:fs";
import { openDb } from "./db.mjs";

// What a fact leads to when no page is called just that (data/fact-pages.txt): "sort|One Hand Sword" -> "Sword"
export const factPages = () => new Map(readFileSync(new URL("../data/fact-pages.txt", import.meta.url), "utf8").split(/\r?\n/).filter(l => l && l[0] !== "#").flatMap(l => { const [f, says, page] = l.split(" | "); return says.split(", ").map(v => [f + "|" + v, page]); }));

// Which kinds of page a fact may lead to, and how it reads from either side
const LEADS = {
  attribute: [["stat"], "asks for", "is asked for by"], people: [["faction", "place"], "is one of the", "has among them"], creature: [["term"], "is one of the", "includes"],
  tree: [["class", "event", "place", "mechanic"], "is a passive of", "has the passive"], league: [["league"], "is part of", "is where you find"], tag: [["term", "mechanic", "stat"], "is tagged with", "is a tag of"],
  sort: [["mechanic", "base", "stat", "place", "league", "term"], "is a kind of", "includes"], "goes on": [["mechanic", "base", "league"], "is a mod found on", "can have the mod"], piece: [["mechanic", "base", "skill"], "changes the look of", "can look like"]
};
const KINDS = ["base", "unique", "skill", "support", "socket", "currency", "mechitem", "card", "place", "mechanic", "monster", "boss", "beast", "god", "notable", "keystone", "prefix", "suffix", "mtx", "ailment"], VERSION = /^(?:Runeforged|Runemastered|Synthesised|Foulborn) /;

export function factTies({ get, tie, tied, again }) {
  const db = openDb(), pages = factPages(), made = {};
  for (const r of db.prepare("SELECT * FROM fact ORDER BY rowid").all()) {
    const lead = LEADS[r.field]; if (!lead || !KINDS.includes(r.kind) || VERSION.test(r.name)) continue;
    const g = String(r.game), of = pages.get(r.field + "|" + r.value), w = of || r.value, cats = r.kind === "base" && !of ? lead[0].filter(c => c !== "league") : lead[0], to = get(w, cats, g) || r.field === "goes on" && get(w.replace(/s$/, ""), lead[0], g) || r.field === "sort" && get(w, ["mechanic"], g === "1" ? "2" : "1"); if (!to) continue;
    const n = get(r.name, [r.kind], g); if (!n || n === to || tied(n, to)) continue; if (to.game !== "b" && to.game !== g) to.game = "b";      // a Quest Item is one in either game
    const [ab, ba] = r.field === "tree" && to.cat === "mechanic" ? ["is a passive on the", "has the passive"] : of && ["place", "league"].includes(to.cat) ? ["belongs to", "is where you find"] : r.field === "people" && r.kind === "base" ? ["is made by the", "made"] : lead.slice(1);
    tie(n, to, ab, ba, g); made[r.field] = (made[r.field] || 0) + 1;
  }
  // What each class starts with most of, by the game's own passive tree
  if (!again) for (const g of ["1", "2"]) for (const c of JSON.parse(readFileSync(new URL(`raw/ggg${g}-tree.json`, import.meta.url), "utf8")).classes) {
    const has = { Strength: c.base_str, Dexterity: c.base_dex, Intelligence: c.base_int }, l = Object.values(has), low = Math.min(...l), n = (c.ascendancies || []).some(a => a.name) && get(c.name, ["class"], g); if (!n) continue;
    for (const [w, v] of Object.entries(has)) if (v > low || l.every(x => x === low)) { tie(n, get(w, ["stat"], g), "is a class of", "is the main attribute of", g, true); made.classes = (made.classes || 0) + 1; }
  }
  db.close(); return made;
}

const TIERS = /^(?:Lesser|Greater|Perfect|Exceptional|Grand|Simple|Prime|Awakened|Elevated|Imperfect) (?=.)| I{1,3}$| IV$| V$/;
const SKIP = /^(?:Attack|Spell|Hit|Damage|Skill|Support|Modifier|Gem|Item|Life|Mana|Buff|Debuff|Monster|Equipment|Weapon|Armour|Attribute|Quality|Level|Area of Effect|Unique|Rarity|Magic|Rare|Normal|Crafting|Effect|Speed|Range|Area|Enemy|Player|Default Attack|Passive|Charge|Chance|Dead|Power|Light|Recently|Presence|Chaos|Gold|The Feared)$/i;
// One word alone is more often the word than the name: Shadow, Core, Mirage. So of these kinds only what is always the name, and a skill only where the text says it is one
const ONE = { place: /^(?:Labyrinth|Atlas|Oriath|Ogham|Kingsmarch|Theopolis|Sarn|Highgate|Keth|Utzaal|Aggorat|Kalguur)$/, class: /^(?:Marauder|Ranger|Witch|Duelist|Templar|Scion|Shadow|Warrior|Sorceress|Huntress|Monk)$/, league: /^(?:Abyss|Affliction|Bestiary|Betrayal|Blight|Breach|Delirium|Delve|Expedition|Harvest|Heist|Incursion|Kalandra|Legion|Metamorph|Necropolis|Nemesis|Perandus|Ritual|Sanctum|Synthesis|Ultimatum|Harbinger|Sentinel)$/, unique: /^$/, term: /^(?:Companion|Curse|Shrines|Golems|Impale)$/, mechitem: /^$/ };
const isSkill = /(?:Skills?: \{?|[Ll]evel \d+ |Grants )$/, PAGE = { support: ["item"], skill: ["item"], currency: ["item"], mechitem: ["item"], socket: ["item"], card: ["item", "card"], base: ["item"], unique: ["item"], mtx: ["item"], notable: ["passive"], keystone: ["passive"], mechanic: ["keyword", "passive"], ailment: ["keyword"], monster: ["monster"], boss: ["monster", "npc"] };
const TEXT = ["description", "stat_text", "augment_stat_text", "gem_description", "drop_text", "buff_stat_text", "blight_item_stat_text"], BOX = [...TEXT, "location", "Location", "Drop Location"];

// lone: [name, kind, game] of all that nothing is joined to. get(name, kinds, game) finds the page, named(game) gives [name, page] of all that a text can name
export function loneTies({ lone, get, tie, tied, named }) {
  const db = openDb(), all = (s, ...x) => db.prepare(s).all(...x), made = {}, log = process.argv.includes("--lone");
  const told = db.prepare("SELECT text FROM told WHERE name = ? AND game = ? AND sort != 'quest'"), kinds = db.prepare("SELECT COUNT(DISTINCT kind) AS n FROM name WHERE name = ? AND kind NOT IN ('quote', 'concept', 'meta')"), mods = db.prepare("SELECT line FROM mod WHERE name = ? AND kind = ? AND game = ?"), about = db.prepare("SELECT page FROM about WHERE kind = ? AND name = ? AND game = ?");
  const wikiOf = db.prepare("SELECT id, kind, sort FROM wiki_page WHERE name = ? AND game = ?"), facts = db.prepare("SELECT field, value FROM wiki_fact WHERE page = ?"), linksOf = db.prepare("SELECT target, part FROM wiki_link WHERE page = ? ORDER BY rowid");
  const jewels = new Set(["Elegant Hubris", "Glorious Vanity", "Lethal Pride", "Brutal Restraint", "Militant Faith", "Heroic Tragedy", "Undying Hate"]);
  const pages = factPages(), rx = {}, at = {}; for (const g of ["1", "2"]) { at[g] = new Map([...named(g), ...[...pages].filter(([k]) => k.startsWith("text|")).map(([k, w]) => [k.slice(5), get(w, ["boss"], g)])].filter(([w, n]) => n && w.length > 3 && !SKIP.test(w) && (/ /.test(w) || !ONE[n.cat] || ONE[n.cat].test(w)))); rx[g] = new RegExp("(?<![\\w'’-])(" + [...at[g].keys()].sort((a, b) => b.length - a.length).map(w => w.replace(/[^\w ]/g, "\\$&")).join("|") + ")(?:s|es)?(?![\\w’-])", "g"); }
  for (const e of lone) for (const g of e.game === "b" ? ["1", "2"] : [e.game]) {
    let n = null, many = 0;
    const join = (to, ab, ba, why) => { if (!to || to === n && n) return; n ||= get(e.name, [e.cat], g); if (!n || to === n || tied(n, to)) return; many++; tie(n, to, ab, ba, g, ["named after"].includes(why)); made[why] = (made[why] || 0) + 1; if (log) console.log("lone", why, "|", e.cat, g, "|", e.name, "->", to.name + " (" + to.cat + ")"); };
    // In its name a person, a people, a league or a stat counts, of who fights only the first three
    const says = (text, why) => { for (const m of text.matchAll(rx[g])) {
      const to = at[g].get(m[1]), one = !/ /.test(m[1]); if (!to || SKIP.test(to.name)) continue;
      if (one && to.cat === "skill" && !isSkill.test(text.slice(0, m.index)) || to.cat === "class" && !["notable", "mechitem", "keystone"].includes(e.cat)) continue;
      if (why === "name" && (one && ["class", "term"].includes(to.cat) || ["monster", "boss", "mtx", "place", "base"].includes(e.cat) && !["boss", "god", "faction", ...(e.cat === "base" ? [] : ["league", "place"])].includes(to.cat))) continue;
      join(to, "has to do with", "has to do with", why);
    } };
    // A better sort of the same thing: Greater Chaos Orb, Lasting Ground II
    const plain = e.name.replace(TIERS, ""); if (plain !== e.name) join(get(plain, [e.cat], g), "is a tier of", "has the tier", "tier");
    const texts = [...(kinds.get(e.name).n < 2 ? told.all(e.name, +g).map(r => r.text) : []), ...mods.all(e.name, e.cat, +g).map(r => r.line)];
    for (const r of about.all(e.cat, e.name, +g)) join(get(r.page, ["stat", "ailment", "mechanic", "term", "league", "faction", "boss", "god", "mechitem", "place"], g), "has to do with", "has to do with", "about");
    const page = !["prefix", "suffix"].includes(e.cat) && (wikiOf.all(e.name, +g).find(p => (PAGE[e.cat] || []).includes(p.kind) && (e.cat === "skill" || e.cat === "support") === /Gem$/.test(p.sort || "")) || {}).id, links = page ? linksOf.all(page) : [], near = links.filter(l => l.part === "Location").map(l => get(l.target, ["class"], g)).filter(Boolean);
    if (page) texts.push(...facts.all(page).filter(f => TEXT.includes(f.field)).map(f => f.value));
    says(texts.join("\n"), "text");
    if (e.cat === "notable" || e.cat === "keystone") for (const l of links) { const w = l.target.replace(/ \([^()]*\)$/, ""); if (jewels.has(w)) join(get(w, ["unique"], g), "can come from", "can bring", "jewel"); }
    if (near.length < 3) near.forEach(c => join(c, "is near", "has near it", "near a class"));      // the wiki lists all seven for one in the middle
    for (const l of links) if (BOX.includes(l.part)) { const w = l.target.replace(/ \([^()]*\)$/, ""); const to = at[g].get(w); if (to && !SKIP.test(w) && to.cat !== "class") join(to, "has to do with", "has to do with", "box"); }
    // Only its name left: Haku's, Ezomyte Champion, Elder Scarab
    if (!many) says(e.name.replace(/['’]s\b/g, ""), "name");
  }
  db.close(); return made;
}
