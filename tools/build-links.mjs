// Writes how things are related into the end of js/data.game.js, from tools/raw/ (run by build-data.mjs, or alone):
//   NOE_BASES   item bases by attribute: "game attributes kind:names", kind a for armour or w for a weapon
//   NOE_TRAITS  what things give, one letter each (see TRAITS): "category game traits:names"
//   NOE_WORN    the base each unique is made on: "game base:uniques"
//   NOE_SIGNS   what a unique is famous for: "game sign+sign:names"
//   NOE_SAYS    a unique's flavour text and mods: "game name:telling words of its text|skills its mods name"
//   NOE_TREE    passives, their side of the tree and the passives next to them: "game:name/attributes/neighbours by number|…"
//   NOE_SPOKEN  whom a class speaks of in its own lines: "game class:names"
import { readFile, readdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readTree2 } from "./ggg-tree.mjs";
import { parseLuaTable } from "./lua-table.mjs";
import { createRequire } from "node:module";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), RAW = join(ROOT, "tools", "raw"), OUT = join(ROOT, "js", "data.game.js");
const read = async f => (await readFile(join(RAW, f), "utf8")).replace(/\r/g, "");
const values = x => (Array.isArray(x) ? x : Object.values(x || {}));
const START = "\n/* Links between things";

const text = await readFile(OUT, "utf8"), known = new Map();      // "unique|1" -> names; only what the site knows gets a link
let cat = "";
for (const line of text.split("\n")) {
  const h = /^# (\w+)$/.exec(line), m = /^([12b]) ([^|[{<]+)/.exec(line);
  if (h) cat = h[1];
  else if (m && cat) for (const g of m[1] === "b" ? "12" : m[1]) { const k = cat + "|" + g; if (!known.has(k)) known.set(k, new Set()); known.get(k).add(m[2].trim().replace(/(^|\s)[@^-]/g, "$1")); }
}
const has = (c, g, n) => !!(known.get(c + "|" + g) || new Set()).has(n);

const TRAITS = {      // capital: deals or has it; small: resists it
  F: /fire damage|ignit|burning/i, f: /to (?:maximum )?fire (?:and \w+ )?resist|fire resistance|and fire resist/i, C: /cold damage|freez|chill/i, c: /cold (?:and \w+ )?resist/i,
  L: /lightning damage|shock/i, l: /lightning (?:and \w+ )?resist/i, X: /chaos damage|poison|wither/i, x: /chaos (?:and \w+ )?resist/i, r: /all elemental resist/i, P: /physical damage|bleed/i,
  H: /maximum life|life regen|regenerate[^.]*life|recover[^.]*life|flask life/i, M: /maximum mana|mana regen|regenerate[^.]*mana|recover[^.]*mana/i, E: /energy shield/i, A: /armour/i, V: /evasion/i,
  S: /to strength|strength and|and strength|increased strength/i, D: /to dexterity|dexterity and|and dexterity|increased dexterity/i, I: /to intelligence|and intelligence|increased intelligence/i,
  K: /critical/i, T: /(?:attack|cast) speed/i, W: /movement speed/i, R: /rarity|quantity of items/i, N: /minion/i, U: /\bcurse|\bhex|\bmark/i, G: /(?:power|frenzy|endurance) charge/i, B: /\bblock/i, h: /leech/i
};
// A stat taken away is not a stat it has: "-20% to all Elemental Resistances", "10% reduced maximum Life"
const traitsOf = lines => { const ok = lines.filter(l => !/^\s*-|^\(?[\d.(-]+\)?% (?:reduced|less)|cannot|never|^no /i.test(l)); return Object.keys(TRAITS).filter(k => ok.some(l => TRAITS[k].test(l))).join(""); };
const plain = s => String(s).replace(/\{[^}]*\}/g, "").replace(/\s+/g, " ").trim();
const signs = new Map();
// The league a unique came with, by its full name: Kalguur alone is the place
const LEAGUE_NAMES = { Settlers: "Settlers of Kalguur", Kalandra: "Lake of Kalandra", Covens: "Covens of Umbra", Allflame: "Curse of the Allflame" }, leagues = new Map();
const traits = new Map(), worn = new Map(), into = (m, k, v) => { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(v); };
const seen = new Map();
const give = (c, g, name, lines) => { if (!has(c, g, name)) return; const k = c + "|" + g + "|" + name; seen.set(k, [...new Set((seen.get(k) || "") + traitsOf(lines.map(plain)))].join("")); };

/* What makes a unique famous, most telling first. The words for each are NOE_SIGN_WORDS in js/data.js */
const SIGNS = {
  steal: /gain its modifiers/i, flaskup: /flask effects? cannot be removed|constantly apply their flask effects|flasks? (?:applied|do not|gain|you use)|during (?:any )?flask effect/i, legacies: /\blegacy of (?:sapphire|ruby|topaz)/i, charmup: /charms? (?:have|gain|use no)|random charm|per charm/i, mirror: /mirrored|reflected as|copy of|reflects opposite/i, sockets: /has no sockets|(?:abyssal|additional|white) sockets?/i,
  onelife: /(?:maximum )?life is 1\b|you have no life regen|lose \S+% of (?:maximum )?life|removes? (?:all|\S+%) of/i, lowlife: /on low life/i, cull: /culling strike|decapitat/i, sacrifice: /sacrifice/i, rare: /(?:kill|killed|against|near) an? rare|rare (?:or unique )?(?:enem|monster)/i, trigger: /\btrigger/i,
  onslaught: /onslaught/i, immune: /(?:cannot be|immune to|unaffected by) (?:frozen|chill|ignit|shock|poison|stun|bleed|curse|light stun|inflicted)/i, phasing: /phasing/i, consecrate: /consecrated ground/i, blind: /\bblind/i, taunt: /\btaunt/i, corrupt: /corrupted (?:item|gem|blood)/i, volley: /additional (?:projectile|arrow)s?/i, knock: /knock/i,
  luck: /\b(?:un)?lucky/i, gemlevel: /to level of (?:all|socketed)/i, double: /(?:twice|double damage|repeat)/i, cooldown: /cooldown/i, always: /\balways\b|permanent/i, kills: /on kill|killed recently|when you kill|for each enemy killed/i
};
/* uniques: their mods and their base */
// The PoE2 Mageblood only names its mods. What each does: poe2db.tw/us/Mageblood
const LEGACIES = { Amethyst: "Chaos Resistance", Basalt: "increased Armour", Bismuth: "all Elemental Resistances", Diamond: "Critical Hit Chance", Gold: "Rarity of Items found", Granite: "to Armour", Jade: "to Evasion Rating", Quicksilver: "Movement Speed",
  Ruby: "to Fire Resistance", Sapphire: "to Cold Resistance", Silver: "Attack Speed and Cast Speed", Stibnite: "increased Evasion Rating", Sulphur: "increased Damage", Topaz: "to Lightning Resistance" };
// A mod only older versions of the item had ({version:1} of 3, or a variant called "Pre 3.11.0") says nothing about it today
const nowOnly = lines => {
  const versions = lines.filter(l => /^Version:/.test(l)).length, variants = lines.filter(l => /^Variant:/.test(l)).map(l => l.slice(8).trim());
  return lines.filter(l => { const v = /\{version:([\d,]+)\}/.exec(l), w = /\{variant:([\d,]+)\}/.exec(l); return !(v && versions && !v[1].split(",").includes(String(versions))) && !(w && w[1].split(",").every(i => /^Pre /.test(variants[i - 1] || ""))); });
};
const says = new Map(), sayOf = (g, n) => { const k = g + " " + n; if (!says.has(k)) says.set(k, { words: new Set(), skills: new Set() }); return says.get(k); };
const skillIn = g => [...(known.get("skill|" + g) || [])].map(n => [n, / /.test(n) ? { test: s => s.includes(n) } : new RegExp("(?:Level (?:\\S+ )?|Triggers? |Grants? |Skill |Casts? |Socketed )" + n + "\\b(?! (?:Resist|Damage|Rating))")]), skillsOf = { 1: skillIn("1"), 2: skillIn("2") };
const both = n => has("unique", "1", n) && has("unique", "2", n);
for (const f of await readdir(join(RAW, "effects"))) {
  const g = (/^pob([12])-uniques-/.exec(f) || [])[1];
  if (!g) continue;
  for (const [, block] of (await read("effects/" + f)).matchAll(/\[\[\n([\s\S]*?)\]\]/g)) {
    const [name, base, ...all] = block.split("\n").map(l => l.trim()).filter(Boolean), rest = nowOnly(all);
    give("unique", g, name, rest.map(l => l.replace(/Legacy of (\w+)$/, (m, k) => LEGACIES[k] || m)).filter(l => !/^(Variant|Version|League|Source|Requires|Implicits|LevelReq|Selected|Has Alt|Upgrade|Sockets|Item Level|Quality|Crafted|Limited|Radius)\b/i.test(l)));
    if (has("unique", g, name)) {
      const says = rest.map(plain).join(". "), own = Object.keys(SIGNS).filter(k => SIGNS[k].test(says));
      if (own.length || both(name)) into(signs, g + " " + (own.slice(0, 3).join("+") || "0"), name);      // 0: nothing here, so don't look at the other game's
    }
    if (has("unique", g, name)) { const mods = rest.map(plain).join(". "); for (const [n, re] of skillsOf[g]) if (re.test(mods)) sayOf(g, name).skills.add(n); }
    if (has("unique", g, name)) for (const l of all.filter(l => /^League:/.test(l))) for (const n of l.slice(7).split(",")) { const w = n.trim().replace(/ (?:Standard|Hardcore)$/, ""); into(leagues, g + " " + (LEAGUE_NAMES[w] || w), name.replace(/,/g, "\u00b8")); }
    // Its base today: Briskwrap was a Strapped Leather and is a Sun Leather now
    if (has("unique", g, name)) {
      const first = [base, ...all], stop = first.findIndex(l => !has("base", g, plain(l).replace(/ \(.*\)$/, ""))), lead = first.slice(0, stop < 0 ? 1 : stop), variants = all.filter(l => /^Variant:/.test(l)).map(l => l.slice(8).trim());
      const last = lead.filter(l => { const w = /\{variant:([\d,]+)\}/.exec(l); return !w || w[1].split(",").some(i => !/\bPre \d/.test(variants[i - 1] || "")); });
      for (const l of last.length ? last : lead.slice(-1)) into(worn, g + " " + plain(l).replace(/ \(.*\)$/, ""), name.replace(/,/g, "\u00b8"));      // Jack, the Axe: commas part the names in a row
    }
  }
}
/* the words of its flavour text that the game also names things with, the rarest first, and those that say how something is: shrouded, relentless */
const PLAIN_WORDS = new Set(("The And For With From Into Upon Your Yours You They Them Their This That These Those What When Where Who Whom Whose Which While Will Would Shall Should Could Can Not But Are Was Were Been Being Have Has Had His Her Hers Him She Its Our Ours One Two Three Four Many Much More Most Some Any All Every Each Other Another Only Just Than Then There Here How Why Yet Nor Let Like Make Made Makes Take Takes Taken Took " +
  "Come Comes Came Goes Going Gone Give Gives Given Gave Get Gets Got Know Knows Known Say Says Said See Sees Seen Saw Long Good Great Better Best Well Even Ever Never Always Again Still Before After Under Over Above Below Between Through Without Within Against Among Around Away Back Down First Last Next Same Such Very Too Also Now Once Often Own Must May Might Did Does Done Few Less Least Little Old New Way Ways Thing Things Time Times Day Days Man Men Woman People Place Part Kind Name Named Called Call Find Found Keep Left Right Turn Turned Use Used Work Need Needs Want Wants Tell Told Think Thought Leave Hold Held Bring Become Became Begin End Ends Seek Look Looks Feel Felt Put Set Lay Lie Stand Stood Run Ran Far Near High Low Big Small Full Alone Together Because Until Though Although However Whatever Nothing Something Everything Anything None Both Either Neither Enough Quite Rather Perhaps Mere Merely Simply Truly Upon Unto Thy Thee Thou Ye Tis Itself Himself Herself Themselves Yourself Myself " +
  "Cut Hit Casting Idle Ground Inner Form Blow Field Order Price Arm Red Black " +
  "Prototype Researcher Researchers Subject Subjects Experiments Original Item Weapon Weapons Beyond True Born Live Lives Living Others Ones Fall Fell Falls Strong Weak Wish Open Hide Cast Hard Final Quick Short Slow Shared Move Moves Twice Lead Leads Leaders Turns Stands Escaped Remain Remains Follow Forget Coming Slowly Clear Reach Catch Watch Kept Returned Return Returns Rule Rules Judges Fears Finds Waits Endures Closes Holds Paints Crawls Rises Sets Flows Changes Leaves Binds Bites Rots Withers Fuels Pass Gates Methods Windows Dangerous Greatest Greater Beautiful Different Young Warm Ahead Close Expected Bound Original Unknown Naught Hundred Thousand Side Waste Sound Matter Step Strike Strikes Struck Break Burn Burns Rise Feed Flee Embrace Perfect Shining Desperate Righteous Doubt Word Words Mark Sign Touch Touched Stolen Endured Command Tale Purpose Reality Limits Plans Pieces Lies Hate Past Early Later Really Certain Simple Speak Speaks Spoken Heard Hear Learn Learned Meet Met Walk Walks Wear Wears Worn Show Shows Shown Grow Grows Grown Fight Fights Fought Kill Kills Killed Drink Drinks Eat Eats Live Lived Love Loved Lost Lose Loses").split(" "));
// the words of the texts that say how something is and are worth a name, read one by one: not Resulted, Deemed, Obtaining
const LOOKS = new Set(("Seared Carved Begging Twitching Swallowed Drinking Blinking Beating Cloaked Betrayed Endless Burning Longing Silenced Coiled Veiled Hissing Mocking Maddening Swinging Promised Watching Consumed Rejected Conquered Feared Shrouded Courageous Blinded Drained Pierced Gorged Sacrificed Undulating Wreathed Gruelling Encrusted Powerless Battered Victorious Creaking Thorned Crushed " +
  "Troubled Trembling Disastrous Unscathed Bruised Stained Monstrous Bubbling Glittered Imprisoned Collapsed Merciful Worthless Motionless Glowing Oblivious Untamed Defying Faltering Masked Coughing Sputtering Dying Yearning Scattered Rapturous Insidious Disgusting Heinous Flaming Lingering Wistful Forgiving Blushing Drowning Cracked Joyful Surviving Flawless Exalted Braved Unbridled Glowering Starving Exiled " +
  "Stabbed Privileged Kindled Terrifying Exploding Snuffed Blissful Singed Honeyed Worshipped Gleeful Hemmed Rupturing Igniting Putrefying Engulfed Whistling Mirrored Contorted Despairing Infectious Perfidious Fleeing Shameful Gilded Entangled Tenacious Uncaring Ingenious Impaled Murmuring Laughing Unanswered Clamouring Obsessed Raining Thundering Pursued Hopeless Sinuous Hounded Suspicious Devoured Ungrateful Shattering Delicious Cackling Howling Whimpering Coursing Forgotten Wandering Weeping Ravenous Fearless Merciless Relentless Heartless Restless Soulless Lifeless Nameless Faithful Vengeful Wrathful Mournful Fearful Treacherous Glorious Furious Venomous Murderous Luminous").split(" "));
const usedIn = new Map();
for (const [k, names] of known) if (/^(?:unique|skill|notable|keystone|boss|monster|place|card|support|league)\|/.test(k)) for (const n of names) for (const w of new Set(n.split(/[^A-Za-z]+/))) if (/^[A-Z][a-z]{2,10}$/.test(w)) usedIn.set(w, (usedIn.get(w) || 0) + 1);
for (const g of ["1", "2"]) if (existsSync(join(RAW, `pob${g}-flavourtext.lua`))) for (const item of values(parseLuaTable(await read(`pob${g}-flavourtext.lua`)))) {
  if (!item || !item.name || !has("unique", g, String(item.name))) continue;
  const body = values(item.text).map(String).filter(l => !/^\s*[-\u2013\u2014]/.test(l)).join(" "), l = [...new Set((body.match(/[A-Za-z]+(?!['\u2019][a-z])/g) || []).map(w => w[0].toUpperCase() + w.slice(1).toLowerCase()))];
  const uses = w => Math.max(usedIn.get(w) || 0, usedIn.get(w.replace(/s$/, "")) || 0, usedIn.get(w + "s") || 0), looks = w => LOOKS.has(w);
  for (const w of l.filter(w => w.length > 2 && !PLAIN_WORDS.has(w) && (uses(w) >= (w.length > 3 ? 1 : 3) || looks(w))).sort((a, b) => (usedIn.get(a) || 1) - (usedIn.get(b) || 1)).slice(0, 10)) sayOf(g, String(item.name)).words.add(w);
}
/* prefixes and suffixes: "of the Salamander" is fire resistance */
for (const f of ["pob1-modexplicit.lua", "pob2-moditem.lua", "pob1-modjewel.lua", "pob2-modjewel.lua", "pob1-modflask.lua", "pob2-modflask.lua"]) if (existsSync(join(RAW, f))) {
  for (const [, type, affix, said] of (await read(f)).matchAll(/type = "(Prefix|Suffix)", affix = "([^"]+)",((?: "(?:[^"\\]|\\.)*",)+)/g)) give(type.toLowerCase(), f[3], affix, [...said.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(m => m[1]));
}
/* what goes into items: runes, soul cores and idols, tattoos, essences, catalysts, fossils */
const giveAny = (g, name, lines) => { for (const c of ["socket", "currency", "mechitem"]) give(c, g, name, lines); };
for (const [, name, body] of (await read("pob2-runes.lua")).matchAll(/\n\t\["([^"]+)"\] = \{\n([\s\S]*?)\n\t\}/g)) giveAny("2", name, [...body.matchAll(/^\t+"((?:[^"\\]|\\.)*)",/gm)].map(m => m[1]));
for (const block of (await read("pob1-tattoos.lua")).split(/\["dn"\] = /).slice(1)) { const name = (/^"([^"]+)"/.exec(block) || [])[1], sd = (/\["sd"\] = \{([\s\S]*?)\n\t+\}/.exec(block) || [])[1]; if (name && sd) giveAny("1", name, [...sd.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map(m => m[1])); }
const modText = new Map([...(await read("pob1-modexplicit.lua")).matchAll(/\n\t\["([^"]+)"\] = \{ type = "\w+", affix = "[^"]*",((?: "(?:[^"\\]|\\.)*",)+)/g)].map(m => [m[1], plain(m[2].replace(/"/g, " "))]));
for (const [, name, mods] of (await read("pob1-essence.lua")).matchAll(/name = "([^"]+)"[^\n]*?mods = \{([^\n]*)/g)) {      // an essence does something else on every item: keep what it does on a quarter of them
  const each = [...mods.matchAll(/= "([^"]+)"/g)].map(m => traitsOf([(modText.get(m[1]) || "").trim()])), n = {};
  for (const t of each) for (const q of t) n[q] = (n[q] || 0) + 1;
  const t = Object.keys(n).filter(q => n[q] >= each.length / 4).join("");
  if (t && has("currency", "1", name)) seen.set("currency|1|" + name, t);
}
const ESSENCE2 = { Body: "H", Mind: "M", Flames: "F", Ice: "C", Electricity: "L", Abrasion: "P", Enhancement: "AVE", Ruin: "x", Haste: "T", Alacrity: "T", Seeking: "K", Infinite: "SDI", Insulation: "f", Thawing: "c", Grounding: "l", Opulence: "R", Command: "N" };
for (const n of known.get("currency|2") || []) { const m = /Essence of (?:the )?(\w+)$/.exec(n); if (m && ESSENCE2[m[1]]) seen.set("currency|2|" + n, ESSENCE2[m[1]]); }
const KIND = { Fire: "F", Cold: "C", Lightning: "L", Chaos: "X", Physical: "P", Life: "H", Mana: "M", Critical: "K", Speed: "T", Attribute: "SDI", Defence: "AVE", Defences: "AVE", Minion: "N", Resistance: "r", Curse: "U", Bleeding: "P", Poison: "X" };
for (const g of ["1", "2"]) for (const x of Object.values(JSON.parse(await read(`repoe${g}-items.json`)))) if (/ (?:Catalyst|Fossil)$/.test(x.name || "")) {      // "enhances Fire modifiers", "More Fire modifiers"
  const say = plain((String((x.properties || {}).description || "").split(/\r?\n/).filter(l => /enhances|^More/.test(l)).join(" ")).replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, "$1"));
  const t = [...new Set(say.split(/\W+/).map(w => KIND[w] || "").join(""))].join("");
  if (t) for (const c of ["currency", "mechitem"]) if (has(c, g, x.name)) seen.set(c + "|" + g + "|" + x.name, t);
}
/* bases: what they need, and what comes on them */
const bases = new Map();
for (const g of ["1", "2"]) {
  const done = new Set();
  for (const x of Object.values(JSON.parse(await read(`repoe${g}-items.json`)))) {
    if (!x.name || done.has(x.name) || !has("base", g, x.name) || /^(?:Runeforged|Runemastered|Synthesised) /.test(x.name)) continue;
    const p = x.properties || {}, r = x.requirements || {}, arm = /Armour|Helmet|Boots|Gloves|Shield|Buckler|Focus/.test(x.item_class || "");
    let a = arm ? (p.armour ? "s" : "") + (p.evasion ? "d" : "") + (p.energy_shield ? "i" : "") : "";
    if (!a) { const q = [["s", r.strength || 0], ["d", r.dexterity || 0], ["i", r.intelligence || 0]], m = Math.max(...q.map(y => y[1])); if (m > 0) a = q.filter(y => y[1] >= m * 0.4).map(y => y[0]).join(""); }
    if (a) { done.add(x.name); into(bases, `${g} ${a} ${arm ? "a" : "w"}`, x.name); }
  }
}
for (const f of (await readdir(join(RAW, "bases"))).filter(f => /^pob[12]-/.test(f))) {
  for (const [, name, body] of (await read("bases/" + f)).matchAll(/itemBases\["([^"]+)"\] = \{\n([\s\S]*?)\n\}/g)) { const m = /\timplicit = "((?:[^"\\]|\\.)*)"/.exec(body); if (m) give("base", f[3], name, m[1].split("\\n")); }
}
/* passives: what they give, and who is next to them */
const tree = { 1: parseLuaTable((await read("pob1-tree.lua")).replace(/^[\s\S]*?return\s*/, "return ")), 2: readTree2(JSON.parse(await read("ggg2-tree.json"))) };
const SIDE = { marauder: "s", warrior: "s", ranger: "d", huntress: "d", witch: "i", sorceress: "i", duelist: "sd", mercenary: "sd", templar: "si", druid: "si", shadow: "di", monk: "di", scion: "" };
const treeRows = [];
for (const g of ["1", "2"]) {
  const t = tree[g], nodes = new Map(Object.entries(t.nodes).map(([k, n]) => [String(n.skill ?? k), n])), next = new Map();
  const tie = (a, b) => { a = String(a); b = String(b); if (!nodes.has(a) || !nodes.has(b) || a === b) return; into(next, a, b); into(next, b, a); };
  for (const [id, n] of nodes) { for (const o of values(n.out).concat(values(n.connections).map(c => c.id))) tie(id, o); }
  const at = n => { const q = t.groups[n.group]; return q ? [q.x, q.y] : null; }, cls = values(t.classes), starts = [];
  for (const n of nodes.values()) {
    const who = n.classesStart ? values(n.classesStart) : n.classStartIndex !== undefined ? [(cls[n.classStartIndex] || {}).name] : [];
    const side = who.filter(Boolean).map(w => SIDE[w.toLowerCase()]).find(x => x !== undefined);
    if (side !== undefined && at(n)) starts.push([at(n), side]);
  }
  const big = [...nodes].filter(([, n]) => (n.isNotable || n.isKeystone) && typeof n.name === "string" && has(n.isKeystone ? "keystone" : "notable", g, n.name)), num = new Map(), list = [];
  for (const [id, n] of big) {
    give(n.isKeystone ? "keystone" : "notable", g, n.name, values(n.stats).filter(s => typeof s === "string").flatMap(s => s.split("\n")));
    if (!num.has(n.name)) { num.set(n.name, list.length); list.push({ name: n.name, near: new Set(), side: "" }); }
    const p = at(n);
    if (p && !n.ascendancyName && starts.length) list[num.get(n.name)].side = starts.map(([q, s]) => [Math.hypot(q[0] - p[0], q[1] - p[1]), s]).sort((a, b) => a[0] - b[0])[0][1];
  }
  for (const [id, n] of big) {      // walk outwards, seven steps at most, and keep the first four met
    let edge = [id]; const met = new Set(edge), mine = list[num.get(n.name)];
    for (let d = 0; d < 7 && mine.near.size < 4; d++) {
      const out = [];
      for (const a of edge) for (const b of next.get(a) || []) if (!met.has(b)) {
        met.add(b); const x = nodes.get(b);
        if (x.classesStart || x.classStartIndex !== undefined || (x.ascendancyName || "") !== (n.ascendancyName || "")) continue;
        out.push(b);
        if (num.has(x.name) && x.name !== n.name && (x.isNotable || x.isKeystone) && mine.near.size < 4) mine.near.add(num.get(x.name));
      }
      edge = out;
    }
  }
  treeRows.push(g + ":" + list.map(x => [x.name, x.side, [...x.near].map(i => i.toString(36)).join(".")].join("/")).join("|"));
  console.log(`poe${g} tree: ${list.length} passives, ${list.filter(x => x.near.size).length} with neighbours`);
}
for (const [k, tr] of seen) if (!tr && k.startsWith("unique|") && both(k.split("|")[2])) into(traits, `unique ${k.split("|")[1]} 0`, k.split("|")[2]);
for (const [k, tr] of seen) if (tr) { const [c, g, n] = k.split("|"); into(traits, `${c} ${g} ${tr}`, n); }
// What sort of body a monster has, by the tags the game gives it: "crab:Coconut Crab,Spider Crab|ghost:…". Only sorts that a pair of eyes would tell apart
const BODY_TAGS = [["crab", "crustacean_beast"], ["spider", "spider"], ["squid", /Squid/], ["scorpion", /Scorpion/], ["bat", /MineBat/], ["rhoa", /Rhoas?$/], ["snake", /^Snake/], ["worm", /Worm$/], ["ape", "primate_beast"], ["bear", "ursine_beast"], ["cat", "feline_beast"], ["wolf", "canine_beast"], ["rat", "rodent_beast"], ["bird", "avian_beast"], ["frog", "amphibian_beast"], ["goat", "goatman"], ["reptile", "reptile_beast"],
  ["insect", "insect"], ["insect", "insect_blood"], ["ghost", "ghost"], ["ghost", "ghost_armour"], ["skeleton", "skeleton"], ["skeleton", "bones"], ["corpse", "zombie"], ["demon", "beyond_demon"], ["demon", "demon"], ["stone", "stone_construct"], ["stone", "golem"], ["stone", "stone_armour"], ["machine", "construct"], ["eldritch", "eldritch"], ["corpse", "undead"], ["human", "human"]];
const bodies = new Map(), bodied = new Set();
if (existsSync(join(RAW, "pob1-spectres.lua"))) for (const row of (await read("pob1-spectres.lua")).split(/\nminions\[/).slice(1)) {
  const family = (/^"Metadata\/Monsters\/([^"\/]+)/.exec(row) || [, ""])[1], name = (/\n\s*name = "([^"]+)"/.exec(row) || [])[1], tags = (/monsterTags = \{([^}]*)\}/.exec(row) || [, ""])[1];
  if (!name || bodied.has(name) || /[,:|]/.test(name) || !["monster", "beast", "boss"].some(k => known.has(k + "|1") && known.get(k + "|1").has(name))) continue;
  const hit = BODY_TAGS.find(([, t]) => (typeof t === "string" ? tags.includes('"' + t + '"') : t.test(family)));
  if (hit) { bodied.add(name); if (!bodies.has(hit[0])) bodies.set(hit[0], []); bodies.get(hit[0]).push(name); }
}
/* Atlas passives, tagged by their mods the way uniques are: what they are about, most telling first. What each ties to is NOE_ATLAS_TIES in js/data.js, its words
   are in NOE_SIGN_WORDS. One that says nothing takes what the small passives of its own wheel are about. */
const ATLAS_SIGNS = {
  abyss: /\babyss/i, syndicate: /syndicate|betrayal|interrogat|\bbargain/i, menagerie: /\beinhar|bestiary|(?:red|yellow) beast|\bbeasts?\b/i, blight: /\bblight/i, breach: /\bbreach|hiveblood|wombgift|ailith/i, delirium: /delirium|mirror of delirium|simulacrum/i, sulphite: /sulphite|\bniko|azurite/i,
  essence: /imprisoned monster|\bessence/i, expedition: /expedition|\bremnants?\b|logbook|runic monster|explosive/i, harbinger: /harbinger/i, harvest: /harvest|sacred (?:flora|fauna)|lifeforce/i, heist: /smuggler|heist|rogue's marker/i, incursion: /incursion|\balva\b|atzoatl/i, labyrinth: /labyrinth|lord's|trial of ascend/i,
  legion: /\blegion|timeless|stasis/i, mercenary: /mercenar/i, mirage: /\bmirage/i, torment: /tormented/i, ritual: /\britual|favours?\b/i, ore: /ore deposit|\bore\b|shipment|verisium/i, wildwood: /wildwood|\bwisps?\b/i, strongbox: /strongbox/i, shrine: /shrine/i, synthesis: /synthesis/i, memory: /memory (?:tear|trace|strand|influence|thread)|incarnation/i,
  ultimatum: /ultimatum|trialmaster/i, demons: /demonic|beyond (?:demon|portal)/i, rogueexile: /rogue exile/i, exarch: /exarch/i, eater: /eater of worlds/i, conqueror: /conqueror/i, maven: /\bmaven|witness/i, scarab: /scarab/i, sentinel: /sentinel/i, cards: /divination/i, thread: /\bthreads?\b/i,
  corrupt: /corrupt|vaal vessel/i, mapboss: /map boss|unique monster/i, rare: /rare monster/i, quantity: /quantity|rarity|duplicat|\bgold\b/i, packs: /pack size|packs? of|monster packs|magic monsters/i, gamble: /random|unpredict/i, experience: /experience/i
};
// GGG groups the atlas passives itself: every wheel has a mastery in the middle that says what it is about
const MASTERY = { "Rogue Exiles": "rogueexile", Blight: "blight", Abyss: "abyss", Threads: "thread", Bestiary: "menagerie", Delirium: "delirium", "Sacred Flora": "harvest", Shrines: "shrine", Strongboxes: "strongbox", Mercenaries: "mercenary", Expedition: "expedition", "The Eater of Worlds": "eater", Legion: "legion", "Atlas Memories": "memory", Labyrinth: "labyrinth", "Settlers of Kalguur": "ore", Betrayal: "syndicate",
  "Divination Cards": "cards", Torment: "torment", Incursion: "incursion", Mirage: "mirage", Breach: "breach", "Viridian Wildwood": "wildwood", Ultimatum: "ultimatum", "The Shaper and Elder": "mapboss", Beyond: "demons", Essence: "essence", Ritual: "ritual", Sentinels: "sentinel", Conquerors: "conqueror", "The Searing Exarch": "exarch", Synthesis: "synthesis" };
const GENERAL = new Set(["corrupt", "mapboss", "rare", "quantity", "packs", "gamble", "experience", "thread"]), homes = [], atlasRows = [];
{
  const all = JSON.parse(await read("ggg1-atlastree.json")).nodes, bare = l => (l || []).join(" ").replace(/\[(?:[^\]|]*\|)?([^\]]*)\]/g, "$1").replace(/\s+/g, " "), nodes = Object.entries(all).filter(([, n]) => n.name).map(([k, n]) => [k, Object.assign(n, { name: n.name.trim() })]), big = nodes.filter(([, n]) => (n.isNotable || n.isKeystone) && has("mechanic", "1", n.name));
  const heart = new Map(nodes.filter(([, n]) => n.isMastery && MASTERY[n.name]).map(([, n]) => [n.group, MASTERY[n.name]]));
  // By its wheel first, then by its mods. Its name only counts where neither the wheel nor the mods say: Fortune's Favour is about ore, not Ritual's favours
  const about = n => { const lead = heart.get(n.group), find = t => Object.keys(ATLAS_SIGNS).filter(k => ATLAS_SIGNS[k].test(t)), mods = find(bare(n.stats)), l = lead || mods.some(k => !GENERAL.has(k)) ? mods : find(n.name + ". " + bare(n.stats)); return [...new Set([...(lead ? [lead] : []), ...l.filter(k => !GENERAL.has(k)), ...l.filter(k => GENERAL.has(k))])]; }, wheel = new Map();
  for (const [, n] of nodes) if (!n.isNotable && !n.isKeystone && n.group !== undefined) { const c = wheel.get(n.group) || {}; for (const k of about(n)) c[k] = (c[k] || 0) + 1; wheel.set(n.group, c); }
  const next = new Map(); for (const [id, n] of nodes) for (const o of [...(n.out || []), ...(n.in || [])]) { into(next, id, String(o)); into(next, String(o), id); }
  const names = [...new Set(big.map(([, n]) => n.name))], num = new Map(names.map((n, i) => [n, i])), rows = names.map(() => ({ signs: [], near: new Set() }));
  for (const [id, n] of big) {
    const row = rows[num.get(n.name)], own = about(n), round = Object.entries(wheel.get(n.group) || {}).sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(k => !GENERAL.has(k));
    row.signs = [...new Set([...row.signs, ...own, ...(own.some(k => !GENERAL.has(k)) ? [] : round.slice(0, 1))])];
    let edge = [id]; const met = new Set(edge);
    for (let d = 0; d < 6 && row.near.size < 4; d++) { const out = []; for (const a of edge) for (const b of next.get(a) || []) if (!met.has(b) && all[b]) { met.add(b); out.push(b); const x = all[b]; if ((x.isNotable || x.isKeystone) && num.has(x.name) && x.name !== n.name && row.near.size < 4) row.near.add(num.get(x.name)); } edge = out; }
  }
  rows.forEach((r, i) => atlasRows.push([names[i], r.signs.slice(0, 4).join("+"), [...r.near].map(k => k.toString(36)).join(".")].join("/")));
  console.log("atlas", names.length, "passives,", rows.filter(r => r.signs.some(k => !GENERAL.has(k))).length, "with a league or mechanic,", rows.filter(r => !r.signs.length).length, "about nothing we know");
}
{
  const at = new Map();
  for (const row of (await read("pob1-spectres.lua")).split(/\nminions\[/).slice(1)) {
    const name = (/\n\s*name = "([^"]+)"/.exec(row) || [])[1]; if (!name || /[;:,]/.test(name) || !["monster", "beast"].some(c => has(c, "1", name))) continue;
    for (const [, p] of ((/spawnLocation = \{([\s\S]*?)\}/.exec(row) || [, ""])[1]).matchAll(/"([^"]+)"/g)) { const spot = p.replace(/ \(.*/, "").replace(/ Map$/, ""); if (has("place", "1", spot) && !/[;:,]/.test(spot)) into(at, spot, name); }
  }
  for (const [p, l] of at) homes.push(p + ":" + [...l].join(","));
  console.log("homes", at.size, "places", [...at.values()].reduce((a, l) => a + l.size, 0), "monsters");
}
/* The PoE2 atlas: its sub-trees say what they are about, the rest is read from the mods */
const ATLAS2_TREE = { Ritual: "ritual", Breach: "breach", Delirium: "delirium", Expedition: "expedition", Abyss: "abyss", Incursion: "incursion", Jado: "jado", Doryani: "doryani", Hilda: "hilda" };
const ATLAS2_SIGNS = { azmeri: /azmeri|\bpossess/i, circle: /summoning circle/i, essence: /essence/i, strongbox: /strongbox/i, shrine: /shrine/i, rogueexile: /rogue exile/i, abyss: /abyss/i, breach: /breach|hiveblood|wombgift/i, delirium: /delirium|simulacrum/i, expedition: /expedition|logbook/i, ritual: /\britual/i, incursion: /atziri|vaal (?:temple|beacon)|architect/i,
  city: /\bcit(?:y|ies)\b|citadel/i, cleanse: /cleansed|corruption areas?|contain corruption/i, tower: /precursor|tablet/i, biome: /(?:forest|swamp|mountain|grass|water|desert) areas/i, corrupt: /corrupt(?:ed|ing)/i, mapboss: /map boss|pinnacle boss/i, rare: /rare monster/i, quantity: /quantity|rarity/i, packs: /pack size|\bpacks?\b|magic monster/i };
const atlas2Rows = [];
{
  const l = JSON.parse(await read("poedb2-atlastree.json")).map(r => ({ ...r, name: r.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[.!?]+$/, "") })).filter(r => has("mechanic", "2", r.name)), num = new Map(l.map((r, i) => [r.name, i]));
  for (const r of l) {
    const lead = ATLAS2_TREE[r.tree], own = Object.keys(ATLAS2_SIGNS).filter(k => ATLAS2_SIGNS[k].test(r.name + ". " + r.stats.join(" ")));
    atlas2Rows.push([r.name, [...new Set([...(lead ? [lead] : []), ...own])].slice(0, 4).join("+"), r.near.map(n => num.get(n.replace(/[.!?]+$/, ""))).filter(i => i !== undefined).map(i => i.toString(36)).join(".")].join("/"));
  }
  console.log("atlas 2", l.length, "passives,", atlas2Rows.filter(r => !r.split("/")[1]).map(r => r.split("/")[0]).join(", ") || "all", "about nothing we know");
}
const pack = m => [...m].map(([k, l]) => k + ":" + [...l].join(",")).join(";");
for (const m of [bases, traits, worn, signs]) for (const l of m.values()) for (const n of l) if (/[;:,]/.test(n)) l.delete(n);
// Who a unique's flavour text is signed by: "- Dominus, High Templar"
const people = new Set(["boss|1", "boss|2", "god|1", "god|2"].flatMap(k => [...(known.get(k) || [])]).map(n => n.replace(/^(?:The|Count|Queen|King|General|High Templar|Captain|Commander|Lady|Archbishop) /, "").split(/[ ,]/)[0]));
const signed = new Map(), named = new Map(), told = new Map(), { themesOfText, themesOfWord, FACTIONS, NAMES, tiesOf } = createRequire(import.meta.url)("../js/themes.js");      // named: the word in it that makes it a people's, Oriath
for (const g of ["1", "2"]) if (existsSync(join(RAW, `pob${g}-flavourtext.lua`))) for (const item of values(parseLuaTable(await read(`pob${g}-flavourtext.lua`)))) {
  const its = String(item.name), lines = values(item.text || {}).map(String).filter(t => !/^\s*["“]?\s*- ?[A-Z]/.test(t)).join(" ");
  for (const w of new Set(lines.match(/[A-Z][a-z]{3,}/g) || [])) for (const t of themesOfWord(w)) if (FACTIONS.includes(t) && !themesOfText(its).includes(t)) { const k = g + " " + t + " " + w; if (!named.has(k)) named.set(k, new Set()); named.get(k).add(its.replace(/,/g, "\u00b8")); }
  for (const w of new Set(values(item.text || {}).map(String).join(" ").match(/[A-Z][a-z]{3,}/g) || [])) if (people.has(w)) { const k = g + " " + w; if (!told.has(k)) told.set(k, new Set()); told.get(k).add(its.replace(/,/g, "\u00b8")); }      // whom the text names, signature included
  const last = values(item.text || {}).map(String).reverse().find(t => /^\s*["“]?\s*- ?[A-Z]/.test(t)), who = last && last.replace(/^[\s"“-]+/, "").replace(/["”.\s]+$/, "").replace(/[;:|]/g, "");
  if (who && who.length < 60 && item.name) { const k = g + " " + who; if (!signed.has(k)) signed.set(k, new Set()); signed.get(k).add(item.name.replace(/,/g, "\u00b8")); }
}
/* Whom and where each class speaks of in its own voice lines: by name, or in the line for a boss's death ("KillBrutus") */
const beaten = new Map(), spoken = new Map(), SPOKE_AS = { WifeSlain: "Asinia", HusbandSlain: "Draven", IronCount: "Geonor" };
for (const [g, f] of [["1", "poedb1-voice.json"], ["2", "repoe2-voice.json"]]) {
  if (!existsSync(join(RAW, f))) continue;
  const who = { has: w => NAMES.has(w) && !/^(?:Blighted|Legion|Arena|Beast)$/.test(w) };
  for (const x of JSON.parse(await read(f))) {
    const events = [].concat(x.events || x.event || []);
    if (!events.length) continue;      // said to the class, not by it
    const text = String(x.text).replace(/<[^>]*>/g, " "), said = new Set((text.match(/(?<=[a-z,] )[A-Z][a-z]+/g) || []).filter(w => who.has(w)));
    for (const ev of events) { for (const w of ev.match(/[A-Z][a-z]+/g) || []) if (who.has(w) && /Kill|Slain|Defeat/.test(ev)) said.add(w); for (const k in SPOKE_AS) if (g === "2" && ev.startsWith(k)) said.add(SPOKE_AS[k]); }
    // At the start of a sentence only those we know to be close to the class: "Una, you live"
    for (const ev of events) if (/^Kill|Slain|Killed|KillComment|Defeat/.test(ev) && !/Dream|^ResponseTo/.test(ev)) for (const w of [...((/^Kill/.test(ev) ? ev : ev.split(/Killed|KillComment|Slain|Defeat/)[0]).match(/[A-Z][a-z]+/g) || [])      // whoever is named after it was not the one to fall: BossKilledSummonedAlva
        .filter(w => who.has(w) && w !== "Vaal"), ...(g === "2" ? Object.keys(SPOKE_AS).filter(k => ev.startsWith(k)).map(k => SPOKE_AS[k]) : [])])
      for (const c of x.characters || []) { const k = g + " " + c.toLowerCase(); if (!beaten.has(k)) beaten.set(k, new Set()); beaten.get(k).add(w); }
    for (const c of x.characters || []) for (const w of new Set([...said, ...tiesOf(g, c.toLowerCase()).map(t => t[0]).filter(n => new RegExp("\\b" + n + "\\b").test(text))])) { const k = g + " " + c.toLowerCase(); if (!spoken.has(k)) spoken.set(k, new Set()); spoken.get(k).add(w); }
  }
}
// Who calls a class by name: "Will you help me, Ranger?"
const addressed = new Map();
const oldLines = new Set(JSON.parse(await read("repoe1-npc.json")).map(x => x.text));      // PoE2 still carries lines of PoE1: Cadiro's to a Witch
for (const [g, f] of [["1", "repoe1-npc.json"], ["2", "repoe2-npc.json"]]) if (existsSync(join(RAW, f))) for (const x of JSON.parse(await read(f))) if (g === "1" || !oldLines.has(x.text)) for (const m of String(x.text).matchAll(/, (Witch|Ranger|Marauder|Duelist|Templar|Shadow|Scion|Warrior|Huntress|Sorceress|Mercenary|Monk|Druid)[.,?!]/g)) {
  const k = g + " " + m[1].toLowerCase(); if (!addressed.has(k)) addressed.set(k, new Set());
  for (const n of x.npcs || []) for (const w of n.split(/[^A-Za-z]+/)) if (NAMES.has(w)) addressed.get(k).add(w);
}
const out = { NOE_TOLD: [...told].map(([k, l]) => k + ":" + [...l].sort().join(",")).join(";"), NOE_BEATEN: [...beaten].map(([k, l]) => k + ":" + [...l].sort().join(",")).join(";"), NOE_ADDRESSED: [...addressed].map(([k, l]) => k + ":" + [...l].sort().join(",")).join(";"), NOE_SPOKEN: [...spoken].map(([k, l]) => k + ":" + [...l].sort().join(",")).join(";"), NOE_NAMED: [...named].map(([k, l]) => k + ":" + [...l].join(",")).join(";"), NOE_SIGNED: [...signed].map(([k, l]) => k + ":" + [...l].join(",")).join(";"), NOE_ATLAS2: atlas2Rows.join("|"), NOE_ATLAS: atlasRows.join("|"), NOE_HOMES: homes.join(";"), NOE_BODIES: [...bodies].map(([k, l]) => k + ":" + l.join(",")).join("|"), NOE_BASES: pack(bases), NOE_TRAITS: pack(traits), NOE_WORN: pack(worn), NOE_LEAGUES: pack(leagues), NOE_SIGNS: pack(signs), NOE_SAYS: [...says].filter(([k, x]) => !/[;|]/.test(k) && (x.words.size || x.skills.size)).map(([k, x]) => k + "|" + [...x.words].join(",") + "|" + [...x.skills].filter(n => !/[;|,]/.test(n)).slice(0, 6).join(",")).join(";"), NOE_TREE: treeRows.join(";") };
await writeFile(OUT, text.split(START)[0].replace(/\n\/\* Item bases by attribute[\s\S]*$/, "").replace(/\n*$/, "\n") + START + ": what they give, what they are made on, what is next to them. Written by tools/build-links.mjs */\n" + Object.entries(out).map(([k, v]) => `window.${k} = ${JSON.stringify(v)};\n`).join(""));
for (const [k, v] of Object.entries(out)) console.log(k, v.length);
const c = {}; for (const k of seen.keys()) c[k.split("|")[0]] = (c[k.split("|")[0]] || 0) + (seen.get(k) ? 1 : 0); console.log(c);
