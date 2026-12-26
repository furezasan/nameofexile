// Makes graph/data.js, what the name graph shows: names, how they are joined, and the game's own line for it.
// Run: node tools/build-graph.mjs   (needs the files tools/fetch-*.mjs put in tools/raw/)
// Ties between people come from data/lore-ties.tsv, each read against its line; who is in which town from data/town-folk.tsv. The rest comes from the game's data.
import { readTree2 } from "./ggg-tree.mjs";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { giveIds, plainId, readIds, writeIds } from "./ids.mjs";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { lanes } from "./graph-lanes.mjs";
import { layOut } from "./graph-map.mjs";
import { EVENTS } from "./event-trees.mjs";
import { factPages, factTies, loneTies } from "./fact-ties.mjs";
import { flavour, plain, sentences, spoken } from "./lore-lines.mjs";
import { TIES as FISHING, QUEST_NAME } from "./fishing.mjs";
import { writings } from "./writings.mjs";
import { AREAS, FOLK, FULL as LONG } from "./league-names.mjs";
import { buildGenerator } from "./build-generator.mjs";
import { openDb, put } from "./db.mjs";
import { wikiTies } from "./wiki-ties.mjs";

buildGenerator();
const root = new URL("../", import.meta.url), require = createRequire(import.meta.url);
globalThis.window = {};
for (const f of ["people", "themes", "data", "words", "data.game", "classes.game", "generator"]) require(fileURLToPath(new URL("js/" + f + ".js", root)));
const T = window.NOE_THEMES, CATS = window.NOE_CATEGORIES;
const { entries, listMark } = window.NOE.createGenerator(window.NOE_DATA, window.NOE_GAME_CLASSES, window.NOE_GAME_DATA);

/* ---------- names ---------- */
const KEEP = ["god", "boss", "class", "place", "league", "unique", "card", "mechitem", "monster", "expansion", "mechanic", "faction"], byKey = new Map();
for (const e of entries) {
  if (!KEEP.includes(e.cat)) continue;
  const k = e.cat + "|" + e.name, had = byKey.get(k);
  if (had) { if (had.game !== e.game) had.game = "b"; } else byKey.set(k, { name: e.name, cat: e.cat, game: e.game });
}
// Mora, who asks for help, and the Coven Queen are one, but the game has a name for each: both are listed
byKey.delete("boss|Veruso"); byKey.delete("boss|Mora, The Coven Queen"); byKey.set("boss|Mora", { name: "Mora", cat: "boss", game: "1" });
// "Kitava" and "Kitava, the Insatiable" are one and the same
const isPerson = n => n.cat === "god" || n.cat === "boss";
for (const [k, n] of [...byKey]) if (isPerson(n) && !/[ ,]/.test(n.name)) {
  const full = [...byKey.values()].filter(m => isPerson(m) && m.name.startsWith(n.name + ",") && !/^(Ahuana, Arch|Nashta, The Us)/.test(m.name));
  if (full.length) { const m = full.find(m => m.name === "Kitava, the Insatiable") || full.sort((a, b) => a.name.length - b.name.length)[0]; if (m.game !== n.game) m.game = "b"; m.short = n.name; byKey.delete(k); }
}
// One person the game names twice, by a short name and a full one: one entry, found by either
for (const [keep, short] of [["Alira Darktongue", "Alira"], ["Hector Titucius", "Hector Titucius, Eternal Servant"], ["Kaom", "King Kaom"], ["Tolman, the Exhumer", "Tolman"], ["Lussi", "Lussi \"Rotmother\" Roth"], ["Diamora, Song of Death", "Diamora, the Song of Death"], ["Tangmazu, the Raven Trickster", "The Raven Trickster"], ["Stormgore", "Stormgore, the Guardian"]]) {
  const n = byKey.get("boss|" + keep) || byKey.get("god|" + keep); if (!n) throw new Error("no " + keep); n.short = short; byKey.delete("boss|" + short);
}
// Known by a second name, which finds them too
const TRICKSTER = ["Tekaru", "The Strange Voice", "The Raven"];      // to the Karui, in the first game, in the second
byKey.get("boss|Tangmazu, the Raven Trickster").also = ["The Raven Trickster", ...TRICKSTER].join(" / ");
for (const [keep, other] of [["Alva", "Alva Valai"], ["Jun", "Jun Ortoi"], ["Einhar, Exilehunter", "Einhar Frey"], ["Kirac", "Commander Kirac"], ["Risu", "Risu, Faridun Defector"], ["Zolin", "Zolin, Blood Priest"], ["Zelina", "Zelina, Blood Priestess"]]) { const n = byKey.get("boss|" + keep); if (!n) throw new Error("no " + keep); n.also = other; byKey.delete("boss|" + other); }
const PEOPLES = /^(Black Scythe Mercenaries|Twilight Order|Order of the Djinn|Order of the Chalice|Druids of the Broken Circle|Knights of the Sun|Maraketh|Azmeri|Citizen Vanguard|Immortal Syndicate|Faridun|Brotherhood of Silence|The Covenites|House (Keita|Cyaxan|Azadi|Bardiya))$/;
for (const n of byKey.values()) if (PEOPLES.test(n.name)) { n.was = n.cat; n.cat = "faction"; }
// Peoples the generator knows only by where they live: the Ardura have their caravan, the Azak their bog
for (const name of ["Ardura", "Azak", "Orok", "Abyssals", "Meridian Free Traders", "First Ones", "Afarud", "Keepers of the Pale Vision"]) byKey.set("faction|" + name, { name, cat: "faction", game: /^(Abyssals|Meridian Free Traders|First Ones)$/.test(name) ? "b" : /^(Afarud|Keepers of the Pale Vision)$/.test(name) ? "1" : "2", own: true });
const nodes = [...byKey.values()], named = new Map();
const call = (w, n) => { const k = w.toLowerCase(); if (!named.has(k)) named.set(k, []); named.get(k).push(n); };
for (const n of nodes) { call(n.name, n); if (n.short) call(n.short, n); }
const best = l => l.slice().sort((a, b) => KEEP.indexOf(a.cat) - KEEP.indexOf(b.cat))[0] || null;
const exact = (name, cats) => best((named.get(name.toLowerCase()) || []).filter(n => !cats || cats.includes(n.cat)));
const people = nodes.filter(n => isPerson(n) || n.cat === "place");
const FULL = { Geonor: "Count Geonor", Aldur: "King Aldur", Silas: "Lord Silas", "Benevolent Dreamer": "The Benevolent Dreamer", AlHezmin: "Al-Hezmin", CleansingFire: "The Cleansing Fire", Exarch: "The Searing Exarch", Eater: "The Eater of Worlds", BrineKing: "Tsoagoth, The Brine King", Chaos: "Chaos", HoodedOne: "The Hooded One", Knights: "Knights of the Sun", Circle: "Druids of the Broken Circle", Scythe: "Black Scythe Mercenaries", Chalice: "Order of the Chalice", Syndicate: "Immortal Syndicate", Vanguard: "Citizen Vanguard", Labyrinth: "The Lord's Labyrinth", Thane: "Jorgin", Sovereign: "The Sovereign", Dreamer: "The Benevolent Dreamer", Tangle: "The Tangle", Decay: "The Decay", Titucius: "Hector Titucius", Sentari: "Gaius Sentari", Veruso: "Tarcus Veruso", Covenites: "The Covenites", Brotherhood: "Brotherhood of Silence" };
const who = w0 => { const w = FULL[w0] || w0;
  return exact(w, ["faction", "god", "boss", "place", "league"]) || exact("The " + w, ["boss", "god", "place"]) || exact(w) || (w === w0 ? best(people.filter(n => n.name.replace(/^The /, "").split(/[ ,]/)[0] === w)) || best(people.filter(n => new RegExp("\\b" + w + "\\b").test(n.name))) : null); };
const missing = [];
const person = (w, game) => { const had = w === "Chaos" ? exact(w, ["god"]) : who(w); if (had) { if (game !== "b" && had.game !== game) had.game = "b"; return had; }
  const e = !FULL[w] && entries.find(e => e.name === w && ["skill", "notable", "currency"].includes(e.cat)); if (e) { const n = { name: w, cat: e.cat, game }; nodes.push(n); call(w, n); return n; }      // Archon of Chayula: a title the game has as a skill
  const n = { name: FULL[w] || w, cat: w === "Chaos" ? "god" : w === "Labyrinth" ? "place" : "boss", game, own: true }; nodes.push(n); people.push(n); call(n.name, n); missing.push(n.name); return n; };

/* ---------- lines ---------- */
// Dialogue that only a wiki has a copy of (tools/read-wiki.mjs)
const copied = g => { const f = new URL(`raw/wiki${g}-speech.json`, import.meta.url); return existsSync(f) ? JSON.parse(readFileSync(f, "utf8")).filter(x => x.npcs) : []; };
const links = [], pairs = new Map(), lines = [], lineAt = new Map();
const line = (text, by) => { const m = /^([A-Z][a-z]+): (?!.*\b[A-Z][a-z]+: )(.+)$/s.exec(text); if (m) [, by, text] = m;      // from a talk between two: the one who says it
  const k = text + "|" + by; if (!lineAt.has(k)) { lineAt.set(k, lines.length); lines.push([text, by]); } return lineAt.get(k); };
// type: 0 people, 1 flavour text, 2 voice line, 3 drop, 4 card, 5 key, 6 ascendancy, 7 our own grouping, 8 the same person by another name. ab: what a does to b; ba: the other way round
// Where a tie is from: the game is canon, the wikis are lore (what players expect), ours is this site's own grouping
let source = "game";
const link = (a, b, type, ab, ba, game, proof) => {
  if (!a || !b || a === b) return;
  const k = [nodes.indexOf(a), nodes.indexOf(b)].sort((x, y) => x - y).join(), had = pairs.get(k) || [];
  const same = had.find(l => l.type === type && (type !== 0 || l.ab === ab || l.ab === ba));
  if (same) { if (same.game !== game) same.game = "b"; return; }
  const l = { a, b, type, ab, ba, game, proof, source: type === 7 ? "ours" : source }; had.push(l); pairs.set(k, had); links.push(l);
};

// How a tie reads from each side: "Kaom slew Akoya", "Akoya was slain by Kaom"
const SAME = { is: "is", estranged: "is no longer on speaking terms with", foe: "is a foe of", friend: "is a friend of", rival: "is a rival of", lover: "is the lover of", ally: "is an ally of", cousin: "is a cousin of", "old mate": "is an old mate of", "old friend": "was once a friend of", "old bunkmate": "is an old bunkmate of" };
const READS = {
  lieutenant: ["was the right hand of", "had as a right hand"], nurturer: ["nurtured", "was nurtured by"], employer: ["employed", "worked for"], tracker: ["seeks the blood of", "is sought for its blood by"], shipmate: ["is the first mate of", "has as its first mate"], bestower: ["gave a divine spark to", "was given a divine spark by"], luller: ["put to sleep", "was put to sleep by"],
  wielder: ["sought to control", "was sought for its power by"], scholar: ["studied", "was studied by"], learner: ["learned from", "taught"], debtor: ["owes a new life to", "gave a new life to"], worrier: ["worried about", "was worried over by"],
  harbourmaster: ["is the harbourmaster of", "has as its harbourmaster"], treasurer: ["is the treasurer of", "has as its treasurer"], recruits: ["recruits for", "has as its recruiter"], runs: ["runs", "is run by"], maker: ["makes", "is made by"],
  avatar: ["is an avatar of", "has as an avatar"], keeper: ["once owned", "belonged to"], freer: ["seeks to free", "could be freed by"], outcaster: ["cast out", "was cast out by"],
  descendant: ["is a descendant of", "is an ancestor of"], ruler: ["ruled", "was ruled by"], "first king": ["was the first king of", "had as its first king"], conqueror: ["conquered", "was conquered by"], sender: ["sent out", "was sent out by"], charterer: ["gave a charter to", "was given a charter by"], charter: ["holds the charter of", "is chartered by"], native: ["is from", "is the homeland of"], on: ["is on", "is the continent of"],
  praiser: ["praises", "is praised by"], explainer: ["explains runes to", "learns of runes from"], scarrer: ["gave a scar to", "got a scar from"], headhunter: ["wants to hire", "is wanted for a job by"], drinker: ["drank", "was drunk by"],
  mother: ["is the mother of", "is the child of"], disguise: ["is a disguise of", "took the shape of"], acquaintance: ["knows", "is known by"], fooler: ["fooled", "was fooled by"], warner: ["warns you about", "is warned about by"],
  scorner: ["scorns", "is scorned by"], plotter: ["plotted to kill", "was the target of plots by"],
  slayer: ["slew", "was slain by"], sister: ["is the sister of", "is the sibling of"], brother: ["is the brother of", "is the sibling of"], daughter: ["is the daughter of", "is the parent of"], son: ["is the son of", "is the parent of"], father: ["is the father of", "is the child of"],
  granddaughter: ["is the granddaughter of", "is the grandparent of"], grandmother: ["is the grandmother of", "is the grandchild of"], "great-grandson": ["is the great-grandson of", "is the great-grandfather of"], uncle: ["is the uncle of", "is the nephew of"],
  husband: ["is the husband of", "is the wife of"], consort: ["is the consort of", "is the consort of"], beloved: ["is the beloved of", "is in love with"], suitor: ["has eyes for", "caught the eye of"], admirer: ["admires", "is admired by"], spurner: ["turned down", "was turned down by"],
  "claimed brother": ["claims as a sister", "is claimed as a sister by"], "claimed son": ["claims as a father", "is claimed as a father by"], jailer: ["imprisoned", "was imprisoned by"], prisoner: ["is trapped aboard", "is the prison of"], punisher: ["punished", "was punished by"], creation: ["was made by", "made"], creditor: ["is owed money by", "owes money to"],
  spark: ["took the divine spark of", "lost a divine spark to"], queen: ["became queen of", "is ruled by"], helper: ["helped", "was helped by"], tester: ["experimented on", "was experimented on by"], doubter: ["does not trust", "is not trusted by"], resident: ["lived among", "had living among them"],
  raiser: ["raised from the dead", "was raised from the dead by"], usurper: ["overthrew", "was overthrown by"], vessel: ["is the vessel of", "took the body of"], servant: ["serves", "is served by"], vassal: ["serves", "is served by"], hunter: ["hunts", "is hunted by"], kin: ["is of the bloodline that founded", "was founded by an ancestor of"], seeker: ["seeks the fate of", "is sought after by"],
  successor: ["succeeded", "was succeeded by"], heir: ["claims the title of", "left a title to"], exiler: ["exiled", "was exiled by"], disciple: ["is a disciple of", "is the mentor of"], apprentice: ["was an apprentice of", "taught"], assistant: ["assisted", "was assisted by"], mentor: ["is the mentor of", "is a student of"], master: ["was the master of", "served"],
  guardian: ["watched over", "was watched over by"], betrayer: ["betrayed", "was betrayed by"], defector: ["defected from", "was abandoned by"], devotee: ["worships", "is worshipped by"], follower: ["follows", "is followed by"], victim: ["was brought down by", "brought down"], founder: ["founded", "was founded by"], leader: ["leads", "is led by"], officer: ["was an officer of", "had as an officer"], member: ["is a member of", "counts among its own"],
  recruiter: ["recruited", "was recruited by"], destroyer: ["laid waste to", "was laid waste by"], champion: ["is the champion of", "is championed by"], captain: ["is the captain of", "is captained by"], steed: ["was the steed of", "rode"], foundling: ["was raised by", "raised"], thief: ["stole from", "was robbed by"], hire: ["works jobs for", "hires"], contractor: ["is contracted by", "contracted"], savior: ["saved", "was saved by"], pet: ["is the pet of", "is the owner of"], became: ["became", "was once"], heart: ["is the heart of", "has for a heart"], reader: ["has read up on", "was read up on by"], infected: ["was infected by", "infected"], benefactor: ["left a home to", "was left a home by"], claimant: ["claims", "is claimed by"], tempter: ["made an offer to", "had an offer from"], ascends: ["can become", "is a new form of"], risen: ["can become", "is a title for"], "claimed as a son": ["is claimed as a son by", "claims as a son"],
};
for (const row of readFileSync(new URL("../data/lore-ties.tsv", import.meta.url), "utf8").split(/\r?\n/)) {
  if (!row || row[0] === "#") continue;
  const [a, how, b, game, , by, text, mark] = row.split("\t"), r = how === "speaks of" ? ["speaks of", "is spoken of by"] : SAME[how] ? [SAME[how], SAME[how]] : READS[how];
  if (!r) throw new Error("No wording for: " + how);
  source = mark === "wiki" ? "wiki" : "game";
  link(person(a, game), person(b, game), how === "speaks of" ? 2 : 0, r[0], r[1], game, line(text, by.replace(/^\*/, "")));
}
source = "game";

// Flavour text: the person named in it, or who speaks it
const textOf = new Map(); for (const f of flavour) { const k = plain(f.name); if (!textOf.has(k)) textOf.set(k, []); textOf.get(k).push(f); }
let noText = 0;
for (const row of window.NOE_LORE.split(";")) {
  const [item, names] = row.split("="), u = exact(item, ["unique"]);
  for (const p of (names || "").split(",")) {
    const word = new RegExp("\\b" + (FULL[p] || p).replace(/^The /, "") + "\\b", "i"), f = (textOf.get(plain(item)) || []).find(f => word.test(f.text)), to = who(p);
    if (!u || !to || !f) { noText++; continue; }      // no line, no tie
    const sign = f.text.split("\n").pop(), first = /^\s*-/.test(sign) ? new RegExp("^\\s*-\\s*(?:\\S+ )?" + (FULL[p] || p).replace(/^The /, "") + "\\b", "i").test(sign) : false;
    link(u, to, 1, first ? "bears the words of" : "names", first ? "is quoted on" : "is named on", f.game, line(f.text, item));
  }
}

// What each class says of a boss: the sentence the shortened line was made from
const said = spoken.filter(s => s.hero).flatMap(s => sentences(s.text).map(t => ({ t, k: plain(t), who: s.who, game: s.game })));
let noLine = 0;
for (const row of window.NOE_REACTS.split("\n")) {
  const i = row.indexOf(": "); if (i < 0) continue;
  const boss = who(row.slice(0, i)) || exact(row.slice(0, i));
  for (const part of row.slice(i + 2).split("; ")) {
    const [c, l] = part.split("=");
    let hit = null; for (const w of l.split(" ")) { const k = plain(w); hit = said.find(s => s.who.includes(c) && s.k === k) || said.find(s => s.who.includes(c) && s.k.includes(k)); if (hit) break; }
    if (!hit || !boss) { noLine++; continue; }
    link(exact(c, ["class"]), boss, 2, "speaks of", "is spoken of by", hit.game, line(hit.t, c));
  }
}

// Who the lists of drops mean, where that is not a name: never guess from the first word (Uber Incarnation of Fear is not the Uber Elder). "" is nobody to point at: the league has the tie
const DROPPED_BY = { "Altered/Augmented/Rewritten/Twisted Synthete": ["Altered Synthete", "Augmented Synthete", "Rewritten Synthete", "Twisted Synthete"], "Oshabi, Avatar of the Grove": ["Oshabi"], "K'Tash, the Hate Shepherd": ["K'Tash, Hateful in Death"], Breachlord: [], Mercenary: [], "Atziri's Vault": [] };
for (const g of ["1", "2"]) for (const [boss, items] of Object.entries(window.NOE_DROPS_IN[g] || {})) for (const i of items) {
  const bare = boss.replace(/^Uber (?=Incarnation )/, ""), names = / Leaders$/.test(boss) ? ["Immortal Syndicate"] : boss === "Abyssal Liches" ? [i.split("'s ")[0]] : DROPPED_BY[boss] || [bare];
  for (const w of names) { const b = exact(w, ["boss", "god", "monster", "faction"]) || exact(w, ["place", "league", "quest", "mechitem"]) || people.find(n => isPerson(n) && n.name.split(", ")[0].replace(/^The /, "") === w.split(", ")[0].replace(/^The /, "")); if (!b) throw new Error("who drops it: " + boss); link(b, exact(i, ["unique"]), 3, "drops", "is dropped by", g); }
}
// Places: who you meet in a town, who you fight in an area, what it leads to, and the game's line for it
const placesOf = (g, k) => JSON.parse(readFileSync(new URL(`raw/poedb${g}-${k}.json`, import.meta.url), "utf8")), everywhere = new Set(["1", "2"].flatMap(g => [...placesOf(g, "areas"), ...placesOf(g, "maps")].map(a => a.name)));
const twins = new Set([...everywhere].filter(w => /^The /.test(w) && everywhere.has(w.slice(4))));      // The Crypt in the story and Crypt, a map, are two places
// Who is fought there, by the exact name. One we have no entry for gets one
const fought = (b, game) => { const cats = ["boss", "god", "monster"], n = exact(b, cats) || exact(b.replace(/^The /, ""), cats); if (n) { if (n.game !== game) n.game = "b"; return n; } const made = { name: b, cat: "boss", game, own: true }; nodes.push(made); call(b, made); unmet.add(b); return made; };
const MEET = 9, NEXT = 10, says = new Map(), unmet = new Set(), lost = new Set(), area = (name, game) => { const w = name.replace(/ Level \d+$/, ""); let n = exact(w, ["place"]) || (twins.has(w) ? null : exact(w.replace(/^The /, ""), ["place"])); if (!n) call(w, n = { name: w, cat: "place", game, own: true }), nodes.push(n), unmet.add(w); else if (n.game !== game) n.game = "b"; return n; };
for (const g of ["1", "2"]) {
  const areas = placesOf(g, "areas");
  const maps = placesOf(g, "maps").filter(m => m.bosses.length && !areas.some(a => a.name === m.name));
  for (const a of [...areas, ...maps]) {
    const at = area(a.name, g), act = !a.act ? "Endgame" : g === "1" && a.act > 10 ? "Epilogue" : a.act > 9 && g === "2" ? "Endgame" : "Act " + a.act, had = says.get(at) || []; says.set(at, had);
    if (!had.some(x => x[0] === act && x[2] === g && (x[1] || !a.says))) had.push([act, a.says, g]);
    for (const b of a.bosses) { if (!/^\[UNUSED|^Pirate Treasure$/.test(b)) link(fought(b, g), at, MEET, "is fought in", "is where you fight", g); }
    for (const to of a.to || []) if (areas.some(x => x.name === to)) link(at, area(to, g), NEXT, "is next to", "is next to", g);
  }
}
// Acts hold the areas you go through and the quests you are given there. Both games have an Act 1, so the game is part of the name
const ACT = 11, STEP = 12, QUEST = 13, actOf = new Map(), quests = new Map(), GAME = { 1: "Path of Exile", 2: "Path of Exile 2" };
const act = (g, a) => { const name = (g === "1" && a > 10 ? "Epilogue" : "Act " + a) + ", " + GAME[g]; if (!actOf.has(name)) { const n = { name, cat: "act", game: g, own: true }; nodes.push(n); actOf.set(name, n); } return actOf.get(name); };
for (const g of ["1", "2"]) {
  for (const a of placesOf(g, "areas")) if (g === "1" || a.act < 10) {
    const n = act(g, a.act); link(area(a.name, g), n, ACT, "is in", "is where you find", g);
    for (const b of a.bosses) link(fought(b, g), n, MEET, "is fought in", "is where you fight", g);
  }
  // Who hands out a quest, where the line that says so is unfinished in the game's files
  const GIVEN = { "2Dark Mists": "Tujen" };
  // Not the ones a league or a master hands out: those have no act of their own
  for (const q of placesOf(g, "quests")) if (!/^(Master|Hideout)/.test(q.kind)) {
    const k = g + q.name; if (!quests.has(k)) { const n = { name: q.name, cat: "quest", game: g, own: true, lines: [] }; nodes.push(n); quests.set(k, n); }
    const n = quests.get(k), a = act(g, q.act), at = a.name.split(", ")[0]; link(n, a, STEP, "is a quest in", "is where you take on", g); if (GIVEN[k]) link(n, exact(GIVEN[k], ["boss"]), QUEST, "is given by", "gives you", g);
    const had = says.get(n) || []; says.set(n, had); if (q.says && !n.lines.includes(q.says)) { n.lines.push(q.says); had.push([at, q.says, g]); } else if (!had.length) had.push([at, "", g]);
  }
}
for (const row of readFileSync(new URL("../data/town-folk.tsv", import.meta.url), "utf8").split(/\r?\n/)) {
  if (!row || row[0] === "#") continue;
  const [town, g, folk] = row.split("\t"); for (const w of folk.split(", ")) link(person(w, "b"), area(town, g), MEET, "is found in", "is where you meet", g);
}
for (const [boss, keys] of Object.entries(window.NOE_KEYS)) for (const k of keys) { const it = exact(k, ["mechitem"]), b = who(boss); if (it && b) link(it, b, 5, "opens the way to", "is reached with", it.game); }
for (const g of ["1", "2"]) for (const c of window.NOE_GAME_CLASSES[g]) {
  const base = exact(c.name, ["class"]);
  for (const a0 of c.asc) link(base, exact(a0.replace(/[@+]/g, " ").trim().replace(/\s+/g, " "), ["class"]), 6, "can become", "is an ascendancy of", g);
}
// Ours, not the game's: people a class or ascendancy goes with. Only where nothing better joins the two
const ours = (a, b, g) => { if (a && b && a !== b && !pairs.has([nodes.indexOf(a), nodes.indexOf(b)].sort((x, y) => x - y).join())) link(a, b, 7, "shares a story with", "shares a story with", g); };
for (const g of ["1", "2"]) for (const c of window.NOE_GAME_CLASSES[g]) {
  const base = exact(c.name, ["class"]);
  for (const [w] of T.tiesOf(g, c.key)) ours(base, who(w), g);
  for (const a0 of c.asc) { const a = a0.replace(/[@+]/g, " ").trim().replace(/\s+/g, " "), lore = T.ascLore(g, a); if (lore) for (const w of lore.names) ours(exact(a, ["class"]), exact(w, ["god", "boss", "place"]) || people.find(p => p.name.replace(/^The /, "").split(/[ ,]/)[0] === w), g); }
}

// Atziri has three names in the game, each its own entry
const forms = new Map(); for (const n of nodes) if (isPerson(n) && n.name.includes(", ") && !/^(Ahuana|Nashta)/.test(n.name)) { const k = n.name.split(", ")[0]; forms.set(k, [...(forms.get(k) || []), n]); }
for (const l of forms.values()) for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) if ([l[i], l[j]].some(n => links.some(x => x.a === n || x.b === n))) link(l[i], l[j], 8, "is another name of", "is another name of", "b");

// The same person further on, where the names do not start alike (data/later-forms.txt)
for (const row of readFileSync(new URL("../data/later-forms.txt", import.meta.url), "utf8").split(/\r?\n/)) {
  if (!row || row[0] === "#") continue;
  const [g, first, later, ab, ba] = row.split("|").map(x => x.trim());
  for (const w of later.split("; ")) { const a = exact(first), b = exact(w); if (!a || !b) throw new Error("data/later-forms.txt: no " + (a ? w : first)); link(b, a, 8, ab || "is another name of", ba || "is another name of", g); }
}

// Leagues: when each began, the uniques that came out with it, and the people and places the game files under it
const CAME = 14, IN = 15, AFTER = 16;
for (const g of ["1", "2"]) {
  const list = placesOf(g, "leagues").reverse(), since = placesOf(g, "since"), ids = placesOf(g, "areaids"), told = new Map(), long = w => LONG[g][w] || w;
  const league = w => { let n = exact(w, ["league"]); if (!n) nodes.push(n = { name: w, cat: "league", game: g, own: true }), call(w, n), unmet.add(w); return n; };
  let before = [];
  for (const l of list) {
    const now = l.name === "Early Access" ? [] : l.name.split(" and ").map(w => league(long(w)));
    for (const w of l.name.split(" and ")) told.set(w, now);
    told.set(l.name, now); told.set(l.version, now);
    const day = new Date(l.from + "T00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
    for (const n of now) { says.set(n, [...(says.get(n) || []), ["Version " + l.version + ", from " + day + (l.with ? ", with " + l.with : ""), "", g]]); for (const b of before) link(n, b, AFTER, "came after", "came before", g); }
    if (l.with && now.length) for (const n of now) link(exact(l.with, ["expansion"]) || exact(l.with.replace(/^The /, ""), ["expansion"]), n, CAME, "came out with", "came out with", g);
    if (now.length) before = now;
  }
  const of = v => told.get(v) || told.get(v.replace(/^Version /, "")) || told.get((/^(?:Version )?(\d\.\d+)\./.exec(v) || [])[1]) || [];
  for (const [k, v] of Object.entries(since)) {
    if (!v) continue;
    const [cat, name] = k.split("|");
    if (cat === "unique") { const u = exact(name, ["unique"]); for (const n of of(v)) link(u, n, CAME, "came out with", "brought", g); if (u && !of(v).length) says.set(u, [...(says.get(u) || []), ["Came out in " + (g === "2" ? "early access, " : "") + "version " + v.replace(/^Version /, ""), "", g]]); if (!of(v).length && !/^(Version )?0\.[1-9]/.test(v)) lost.add(v); continue; }
    const main = Object.entries(v).sort((a, b) => b[1] - a[1]).find(([f, n], i, all) => FOLK[g][f] && n > 1 && n / all.reduce((s, x) => s + x[1], 0) > 0.1), who = exact(name, ["god", "boss"]);
    if (main && who) link(who, league(FOLK[g][main[0]]), IN, "appears in", "is where you meet", g);
  }
  // A name that areas outside the league have too (Cemetery, Mansion) is not the league's
  const homes = new Map(); for (const [id, name] of ids) { const l = (AREAS[g].find(([re]) => new RegExp("^(" + re + ")").test(id)) || [])[1] || (/Hideout/.test(id) ? null : ""); if (l === null) continue; if (!homes.has(name)) homes.set(name, new Set()); homes.get(name).add(l); }
  for (const [name, l] of homes) if (l.size === 1 && ![...l].includes("")) { const n = exact(name, ["place"]); if (n) link(n, league([...l][0]), IN, "is part of", "is where you find", g); }
}
for (const row of readFileSync(new URL("../data/league-things.tsv", import.meta.url), "utf8").split(/\r?\n/)) {
  if (!row || row[0] === "#") continue;
  const [name, g, listed, ab, ba] = row.split("\t"), FOLK_CATS = ["god", "boss", "faction", "monster", "beast", "class"], THING_CATS = ["unique", "mechitem", "currency", "socket", "mechanic", "place", "base", "viscera", "skill", "quest"], to = exact(name, ["league"]);
  if (!to) throw new Error("no league " + name);
  for (const w0 of listed.split("; ")) {
    // Of this league's own game first: PoE2 has a rune called Amanamu's Gaze and PoE1 a unique. "mechanic:" says which of two is meant
    const [, only, w] = /^(?:([a-z]+):)?(.*)$/.exec(w0), cats = only ? [only] : [...FOLK_CATS, ...THING_CATS], here = n => n.game === "b" || n.game === g, among = l => cats.map(c => l.find(n => n.cat === c)).find(Boolean), all = (named.get(w.toLowerCase()) || []).filter(n => cats.includes(n.cat));
    let n = all.find(n => n.cat === "faction") || among(all.filter(here)); if (n && !here(n)) n.game = "b";      // a group is the same one in both games
    const e = !n && among(entries.filter(e => e.name === w && here(e)));
    if (e) { nodes.push(n = { name: w, cat: e.cat, game: e.game }); call(w, n); }
    if (!n && (n = among(all))) n.game = "b";      // filed under the other game only, but this league has it too
    if (!n) throw new Error("no " + w);
    const folk = FOLK_CATS.includes(n.cat), thing = ["unique", "mechitem", "currency", "socket", "base", "viscera", "skill"].includes(n.cat);
    link(n, to, ab === "came out with" ? CAME : IN, ab || (folk ? "appears in" : thing ? "comes from" : "is part of"), ba || (folk ? "is where you meet" : "is where you find"), g);
  }
}

// The base type of each unique: Headhunter is a Leather Belt
const BASE = 17, baseless = [];
const plainer = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""), made = (u, on, g) => {
  const name = plainer(on).replace(/ \(Tier \d+\)$/, ""); let b = exact(name, ["base"]);
  if (!b) { const e = entries.find(e => e.cat === "base" && e.name === name); nodes.push(b = { name, cat: "base", game: e && (e.game === "b" || e.game === g) ? e.game : e ? "b" : g, own: !e }); call(name, b); if (!e) baseless.push(name); } else if (b.game !== g) b.game = "b";
  link(u, b, BASE, "has the base type", "is the base type of", g);
};
for (const row of window.NOE_WORN.split(";")) { const i = row.indexOf(":"); for (const u of row.slice(i + 1).split(",")) made(exact(u.replace(/\u00b8/g, ","), ["unique"]), row.slice(2, i), row[0]); }
// Flasks, jewels, maps and prizes: from the list of uniques. A unique the generator writes without its dots (Mjolner) is the same one
function baseThem() {
  const flat = s => s.normalize("NFD").replace(/^The /, "").replace(/[^a-z]/gi, "").toLowerCase(), has = new Set(links.filter(l => l.type === BASE).flatMap(l => (l.game === "b" ? ["1", "2"] : [l.game]).map(g => g + l.a.name))), byFlat = new Map(nodes.filter(n => n.cat === "unique").map(n => [flat(n.name), n]));
  for (const g of ["1", "2"]) for (const [name, on] of placesOf(g, "uniquebases")) { const u = byFlat.get(flat(name)); if (u && (u.game === g || u.game === "b") && !has.has(g + u.name)) made(u, on, g); }
}
baseThem();

// The Kalguur: what their old warriors, kings and orders left on items, who trades for which artefacts, and what leads to the four heroes
const recipes = [];
const USED = 19, PASSIVE = 21, RECIPE = 22, BLOOD_TIE = 23;
{
  const get = (w, cats) => { const n = exact(w, cats); if (!n) throw new Error("no " + w); return n; }, own = ["faction", "boss", "place", "league", "mechitem", "currency"];
  const sea = get("Expedition", ["league"]), add = (name, cat) => { let n = exact(name, [cat]); if (!n) { const e = entries.find(e => e.name === name && e.cat === cat); if (!e) throw new Error("no " + name); nodes.push(n = { name, cat, game: e.game }); call(name, n); } return n; };
  get("King Aldur").short = "Aldur"; call("Aldur", get("King Aldur"));
  get("Captain Hartlin").also = "Grisham Hartlin";
  for (const w of ["Kalguur", "Middengard", "Verisium", "Triskelion Flame", ...(flavour.some(f => f.game === "1" && f.name === "Aegis Aurora" && /King Aldur/.test(f.text)) ? ["King Aldur"] : [])]) get(w).game = "b";
  link(get("Settlers of Kalguur", ["league"]), get("Kalguur", ["place"]), IN, "is about the people of", "is the homeland in", "1");
  // The item, who or what its text is about, and whether it is their own words
  for (const [item, w, words] of [["Aegis Aurora", "King Aldur", 1], ["The Celestial Brace", "King Aldur"], ["The Honoured Dead", "King Cadigan the Fourth", 1], ["Cadigan's Crown", "King Cadigan the Third"], ["Cadigan's Authority", "Cadigan the First"], ["Vorana's March", "Knights of the Sun"], ["Vorana's March", "Black Scythe Mercenaries"],
    ["Vorana's Preparation", "Black Scythe Mercenaries"], ["Starlight Chalice", "Order of the Chalice"], ["Olrovasara", "Knights of the Sun", 1], ["Faithguard", "Kalguur"], ["Keeper of the Arc", "Kalguur"], ["Svalinn", "Middengard"], ["Eventide Petals", "Middengard"], ["Eventide Petals", "Verisium"], ["Uhtred's Chalice", "Verisium"]]) {
    const all = flavour.filter(f => plain(f.name) === plain(item)); if (!all.length) throw new Error("no text on " + item);
    for (const f of all) link(get(item, ["unique"]), get(w, own), 1, words ? "bears the words of" : "names", words ? "is quoted on" : "is named on", f.game, line(f.text, item));
  }
  for (const [kind, who] of [["Black Scythe", "Tujen"], ["Broken Circle", "Gwennen"], ["Order", "Rog"], ["Sun", "Dannig"]]) for (const size of ["Lesser", "Greater", "Grand", "Exceptional"]) { const n = add(size + " " + kind + " Artifact", "currency"); link(n, get(who), USED, "is traded to", "trades for", "1"); link(n, sea, IN, "comes from", "is where you find", "1"); }
  // A saga makes the next logbook lead to its hero
  for (const who of ["Medved, the Fallen Seer", "Vorana, Last to Fall", "Uhtred, the Stardrinker", "Olroth, Origin of the Fall"]) { const n = add(who.split(",")[0] + "'s Saga", "mechitem"); link(n, get(who), 5, "opens the way to", "is reached with", "2"); link(n, get("Expedition Logbook", ["mechitem"]), USED, "is used with", "can be steered by", "2"); }
  for (const who of ["Medved, Feller of Heroes", "Vorana, Last to Fall", "Uhtred, Covetous Traitor", "Olroth, Origin of the Fall"]) link(get("Expedition Logbook", ["mechitem"]), get(who), 5, "opens the way to", "is reached with", "1");
  // Settlers of Kalguur: the town's trades, what each one needs and gives, and where its ships go
  const made = (n, how, back, l, type = USED) => { for (const w of l.split("; ")) { const cat = ["mechitem", "mechanic", "place", "unique", "league", "boss", "monster", "currency", "socket"].find(c => exact(w, [c]) || entries.some(e => e.name === w && e.cat === c && e.game !== "2")); if (!cat) throw new Error("no " + w); link(add(n[0], n[1]), add(w, cat), type, how, back, "1"); } };
  const ORES = ["Crimson Iron", "Bismuth", "Orichalcum", "Petrified Amber", "Verisium"], RUNES = ["Sun", "Bound", "Life", "War", "River", "Bounty", "Journey", "Mountain", "Time", "Power"].map(w => w + " Rune");
  made(["Ore Deposit", "mechanic"], "holds", "is found in", ORES.map(w => w + " Ore").join("; "));
  made(["Smelting", "mechanic"], "uses", "is used in", ORES.map(w => w + " Ore").join("; ")); made(["Smelting", "mechanic"], "makes", "is made by", "Smelted Bars");
  for (const w of ORES) made([(w === "Petrified Amber" ? "Amber" : w === "Crimson Iron" ? "Crimson" : w) + " Infusion", "mechanic"], "makes more likely", "is more likely with", w + " Ore");
  made(["Corrupted Growth", "monster"], "guards", "is guarded by", "Crimson Iron Ore");
  for (const w of ["Metamorphic Refinement", "Mineral Influence", "Prospector's Luck", "Yield Upon Yield", "Fortune's Favour"]) made([w, "mechanic"], "is an atlas passive about", "has the atlas passive", "Ore Deposit"); made(["Metamorphic Refinement", "mechanic"], "can give", "can come from", "Smelted Bars");
  made(["Lost in Transit", "mechanic"], "is an atlas passive about", "has the atlas passive", "Lost Shipment"); for (const w of ["Gilded Armour", "Affluent Parasites"]) made([w, "mechanic"], "is an atlas passive about", "has the atlas passive", "Gold");
  made(["Runesmithing", "mechanic"], "uses", "is used in", RUNES.join("; ")); made(["Disenchanting", "mechanic"], "makes", "is made by", "Thaumaturgic Dust"); made(["Farming", "mechanic"], "grows", "is grown by", "Orgourd; Blue Zanthimum; Pumpkin");
  made(["Shipping", "mechanic"], "sails to", "is a port for", "Riben Fell; Ngakanu; Pondium; Te Onui; Moti Aro; Kalguur"); made(["Shipping", "mechanic"], "can bring back", "can come from", "Cadigan's Authority; Ynda's Stand; Tawhoa's Felling; Kaom's Command"); made(["Shipping", "mechanic"], "carries", "is shipped by", "Thaumaturgic Dust; Smelted Bars");
  for (const w of ["Weapon", "Armour", "Jewellery"]) made([w + " Recombinator", "mechitem"], "first came with", "is where you first find", "Sentinel", IN); made(["Recombinator", "mechanic"], "does the work of", "came back as", "Weapon Recombinator; Armour Recombinator; Jewellery Recombinator");
  for (const w of ["Smelting", "Runesmithing", "Disenchanting", "Farming", "Shipping", "Recombinator", "Recruitment", "Currency Exchange"]) made([w, "mechanic"], "is found in", "is where you find", "Kingsmarch", IN);
  // The mercenaries of Trarthus: whose house each one is from, and the skill only that one gives up
  for (const [house, l] of [["House Keita", "Earthshaker; Eruptor; Ripper; Smoulderstrike; Striker; Cardinal; Fallen Reverend; Flaming Charlatan; Storming Zealot; Warpriest; Winter Deacon; Chaplain of the Well"], ["House Cyaxan", "Flamequiver; Manyshot; Sniper; Thunderquiver; Toxicologist; Cruel Mistress; Flamehand; Frosthand; Reanimator; Stormhand; Withertouch"], ["House Azadi", "Bastion; Bloodletter; Combatant; Shattersword; Swiftblade; Bladebitter; Bladecaster; Blade Ambusher; Frost Ambusher; Shock Ambusher; Mysterious Diver"], ["House Bardiya", "Kineticist; Sanguimancer"]]) for (const w of l.split("; ")) link(add(w, "monster"), get(house, ["faction"]), IN, "is a mercenary of", "hires out", "1");
  for (const [w, who] of [["Chain Hook", "Ripper"], ["Heavy Strike", "Winter Deacon"], ["Sunder", "Earthshaker"], ["Bladefall", "Bladecaster"], ["Blast Rain", "Flamequiver"], ["Siege Ballista", "Sniper"], ["Spectral Helix", "Blade Ambusher"], ["Spectral Shield Throw", "Bastion"], ["Spectral Throw", "Blade Ambusher"], ["Dark Bargain", "Cruel Mistress"], ["Storm Call", "Sanguimancer"], ["Wave of Conviction", "Flaming Charlatan"]]) link(add(w + " of Trarthus", "skill"), add(who, "monster"), 3, "is won from", "gives up", "1");
  link(add("Mysterious Diver", "monster"), get("The Fathomless Depths", ["place"]), IN, "is met in", "is where you meet", "1");
  // What a passive is anointed with, as GGG's trees list it: three oils in PoE1, three emotions in PoE2
  for (const g of ["1", "2"]) {
    const t = JSON.parse(readFileSync(new URL(`raw/ggg${g}-tree.json`, import.meta.url), "utf8")), all = Object.values(g === "2" ? readTree2(t).nodes : t.nodes), here = entries.filter(e => e.game === "b" || e.game === g), of = new Map(here.filter(e => e.cat === "currency").map(e => [e.name.replace(/ /g, ""), e.name])), had = new Set(), lost = [];
    for (const n of all) if (n.recipe && (n.isNotable || n.isKeystone) && !had.has(n.name)) {
      had.add(n.name); const cat = n.isKeystone ? "keystone" : "notable", name = n.name.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), e = here.find(e => e.cat === cat && e.name.toLowerCase() === name.toLowerCase()); if (!e) { lost.push(n.name); continue; }
      let p = exact(e.name, [cat]); if (!p) { nodes.push(p = { name: e.name, cat, game: e.game }); call(e.name, p); }
      const l = n.recipe.map(r => { const x = of.get(r); if (!x) throw new Error("no " + r); return add(x, "currency"); }); recipes.push([p, l, g]); for (const o of new Set(l)) link(p, o, RECIPE, "is anointed with", "is in the recipe for", g);
    }
    console.log({ anointed: had.size, game: g, notOurs: lost.join("; ") });
  }
  // Passives named for somebody: PoE1's bloodlines, the Knight's banners and the warbands of the Master at Arms
  const BLOOD = { Catarina: "Catarina", Aul: "Aul", Lycia: "Lycia", Olroth: "Olroth", Farrul: "Farrul", Oshabi: "Oshabi", Saresh: "Saresh", Velka: "Velka", Chaos: "The Trialmaster", Nameless: "The King in the Mists", Delirious: "Delirium", Breachlord: "Breach", Abyssal: "Abyss" }, passive = name => add(name, "notable");
  for (const e of entries) if (e.cat === "notable" && e.game !== "2") {
    const m = /(?:^|, )(\w+) Bloodline\b/.exec(e.desc || ""), of = m ? BLOOD[m[1]] : (/(?:^|, )(Warden of the Maji|Warlock of the Mists|Wildwood Primalist)\b/.exec(e.desc || "") || [])[1]; if (!of) continue;
    const to = who(of) || get(of, ["league"]), line = m && add(m[1] + " Bloodline", "mechanic"); link(passive(e.name), line || to, PASSIVE, "is a passive of", "has the passive", "1");
    if (line) link(line, to, BLOOD_TIE, to.cat === "league" ? "is a bloodline from" : "is the bloodline of", "has the bloodline", "1");
  }
  // What the voice in your head says: names no character could have, so the generator has them as lines
  for (const n of Object.values(JSON.parse(readFileSync(new URL("raw/ggg1-tree.json", import.meta.url), "utf8")).nodes)) if (n.isBloodline && n.isNotable && /!$/.test(n.name)) { const p = { name: n.name, cat: "notable", game: "1", own: true }; nodes.push(p); call(p.name, p); const line = add("Delirious Bloodline", "mechanic"); link(p, line, PASSIVE, "is a passive of", "has the passive", "1"); link(line, get("Delirium", ["league"]), BLOOD_TIE, "is a bloodline from", "has the bloodline", "1"); }
  for (const [name, asc, to] of [["Bannerlord of the Kalguur", "Knight", "Kalguur"], ["Bannerlord of the Karui", "Knight"], ["Bannerlord of the Maraketh", "Knight", "Maraketh"], ["Bannerlord of the Vaal", "Knight"], ["Bannerlord of the Ezomyte", "Knight"], ["Crusade of Faith", "Knight"], ["Crusade of Justice", "Knight"], ["Blackguard Training", "Master at Arms"], ["Mutewind", "Master at Arms"], ["Redblade", "Master at Arms"], ["Brinerot", "Master at Arms"], ["Slumborn Cunning", "Master at Arms"], ["Pit Fighter", "Master at Arms"], ["Surrender to K'Tash", "Infernalist", "K'Tash"], ["Surrender to Ghorr", "Infernalist", "Ghorr"], ["Surrender to Beidat", "Infernalist", "Beidat"], ["Steward of Kulemak", "Abyssal Lich"], ["Izaro's Prototype", "Infiltrator"], ["Maligaro's Perfection", "Infiltrator"], ["Cadigan's Masterwork", "Infiltrator"]]) {
    link(passive(name), get(asc, ["class"]), PASSIVE, "is a passive of", "can take", "2"); const n = to && (exact(to, ["faction", "place"]) || who(to)); if (to && !n) throw new Error("no " + to); if (n) link(passive(name), n, 18, "is named after", "gave a name to", "2");
  }
  made(["The Living Blade", "unique"], "is dropped in", "is where you find", "Settlers of Kalguur", IN);
  link(add("Shattered Triskelion", "mechitem"), get("Triskelion Flame"), IN, "is what is left of", "ended up as", "2");
  for (const e of [...nodes]) if (isPerson(e) || e.cat === "monster") { const to = /of the Broken Circle$/.test(e.name) ? "Druids of the Broken Circle" : /^Priest of the Chalice$/.test(e.name) ? "Order of the Chalice" : e.name === "Knight of the Sun" ? "Knights of the Sun" : /^Black Scythe (Arbalest|Arbalist|Mercenary)$/.test(e.name) ? "Black Scythe Mercenaries" : /\bAfarud\b/.test(e.name) ? "Afarud" : null; if (to) link(e, get(to, ["faction"]), IN, "is one of", "counts among its own", e.game); }
}

// Things with someone's name in theirs: Kulemak's Invitation, Grip of Kulemak
const NAMED = 18, WORD = /^(The )?(Rose|Dawn|Dusk|Decay|Blacksmith|Tyrant|Goddess|Silk|Chaos|Beast|Prisoner|Weaver|Matriarch|Mastermind|Gorgon|Faun|Asphyxia|Harbinger|Tangle|Molten One)$/;      // more often the word than the one who goes by it
{
  const byName = new Map(); for (const n of nodes) if (isPerson(n)) for (const k of [n.name.split(", ")[0], n.short]) if (k && k.length > 2 && !WORD.test(k)) { byName.set(k, who(k) || n); byName.set(k.replace(/^The /, ""), who(k) || n); }
  const near = new Set(links.map(l => [nodes.indexOf(l.a), nodes.indexOf(l.b)].sort((x, y) => x - y).join()));
  for (const e of entries.filter(e => ["unique", "support", "currency", "mechitem", "skill", "notable", "keystone", "monster", "base", "place", "mechanic"].includes(e.cat))) {
    const m = /^(?:Replica )?(.+?)(?:'s|(?<=s)') .+/.exec(e.name) || / of ((?:the )?[A-Z][^ ]*(?: [A-Z][^ ]*)*)$/.exec(e.name), p = m && byName.get(m[1].replace(/^the /, "")); if (!p || !isPerson(p) || / of (Oak|Sin)$/.test(e.name)) continue;
    let n = exact(e.name, [e.cat]); if (!n && exact(e.name)) continue; if (!n) { n = { name: e.name, cat: e.cat, game: e.game }; }
    if (n === p || near.has([nodes.indexOf(n), nodes.indexOf(p)].sort((x, y) => x - y).join())) continue;
    if (!nodes.includes(n)) { nodes.push(n); call(n.name, n); }
    link(n, p, NAMED, "is named after", "gave a name to", e.game); if (process.argv.includes("--named")) console.log("named", e.cat, e.game, "|", e.name, "->", p.name);
  }
}

for (const e of entries) { const m = /^Captured Soul of (.+)$/.exec(e.name); if (!m) continue; let n = exact(e.name, ["mechitem"]); const p = exact(m[1], ["boss", "god", "monster"]) || entries.find(x => ["boss", "monster"].includes(x.cat) && x.name === m[1]); if (!p) { console.log("whose soul: " + m[1]); continue; } for (const x of [n || (n = { name: e.name, cat: e.cat, game: e.game }), p]) if (!nodes.includes(x)) { nodes.push(x); call(x.name, x); } link(n, p, NAMED, "holds the soul of", "has its soul kept in", "1"); }

// What a thing turns into, comes in two forms of, or gives: cards and their prizes, shards and their orbs, a gem and its Vaal or Awakened one, a unique and the skill or keystone on it
{
  const called = new Map(); for (const e of entries) called.set(e.name, [...(called.get(e.name) || []), e]);
  const add = (name, cats, g) => { const n = exact(name, cats); if (n) return n; const e = cats.map(c => (called.get(name) || []).find(e => e.cat === c && (e.game === "b" || e.game === g))).find(Boolean); if (!e) return null; const m = { name, cat: e.cat, game: e.game }; nodes.push(m); call(name, m); return m; };
  const plainName = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, ""), PRIZES = ["unique", "currency", "mechitem", "socket", "base", "skill", "support", "card"];
  for (const row of window.NOE_CARDS.split(";")) {
    const [card, w] = row.replace(/\*\d+$/, "").split("="), to = add(w, PRIZES, "1") || add(w, ["mechanic"], "1"), from = to && add(card, ["card"], "1");
    if (from && to) link(from, to, 4, "turns into", "can be won with", "1");
  }
  for (const e of entries) if (e.cat === "skill" || e.cat === "support") { const m = /^(Vaal|Awakened) (.+)$/.exec(e.name), a = m && add(m[2], [e.cat], e.game), b = a && add(e.name, [e.cat], e.game); if (b) link(b, a, USED, "is the " + m[1] + " form of", "has the " + m[1] + " form", e.game); }
  for (const e of entries) if (e.cat === "currency" && / Shard$/.test(e.name)) { const w = e.name.replace(/ Shard$/, ""), to = ["Orb of " + w, w + " Orb", "Orb of " + w + "s", w + " of Kalandra"].map(n => add(n, ["currency"], e.game)).find(Boolean); if (to) link(add(e.name, ["currency"], e.game), to, USED, "combines into", "is made from", e.game); }
  for (const w of ["Xoph", "Tul", "Esh", "Uul-Netol", "Chayula"]) link(add("Splinter of " + w, ["currency"], "1"), add(w + "'s Breachstone", ["mechitem"], "1"), USED, "combines into", "is made from", "1");
  // By what each voidstone says it does, and who hands out the invitations
  for (const [thing, how, back, ...l] of [["Ceremonial Voidstone", "is linked to", "is linked to", "The Maven"], ["Decayed Voidstone", "is linked to", "is linked to", "The Shaper", "The Elder"], ["Eldritch Voidstone", "is linked to", "is linked to", "The Searing Exarch", "The Eater of Worlds"], ...["Formed", "Twisted", "Forgotten", "Hidden", "Feared", "Elderslayers", "Remembered"].map(w => ["The " + w, "is an invitation from", "sends the invitation", "The Maven"])]) for (const w of l) { const who = exact(w, ["boss", "god"]), a = add(thing, ["mechitem"], "1"); if (!who || !a) throw new Error("no " + thing + " / " + w); link(a, who, USED, how, back, "1"); }
  // Path of Building's uniques: only what is on them now, not in an older version
  const { readdirSync } = await import("node:fs"), dir = new URL("raw/effects/", import.meta.url), n = { grants: 0, keystones: 0 };
  for (const f of readdirSync(dir)) { const g = (/^pob([12])-uniques-/.exec(f) || [])[1]; if (g) for (const [, block] of readFileSync(new URL(f, dir), "utf8").replace(/\r/g, "").matchAll(/\[\[\n([\s\S]*?)\]\]/g)) {
    const rows = block.split("\n").map(l => l.trim()).filter(Boolean), last = rows.filter(l => /^Variant:/.test(l)).length, u = exact(plainName(rows[0]), ["unique"]); if (!u) continue;
    for (const row of rows.slice(2)) {
      const v = (/\{variant:([\d,]+)\}/.exec(row) || [])[1]; if (v && !v.split(",").includes(String(last))) continue;
      const s = row.replace(/\{[^}]*\}/g, "").trim(), skill = (/^Grants (?:Skill: )?Level (?:\(\d+-\d+\)|\d+) (.+?)(?: Skill)?$/.exec(s) || [])[1], to = skill ? add(skill, ["skill"], g) : /^[A-Z][A-Za-z' ]+$/.test(s) ? add(s, ["keystone"], g) : null;
      if (to) { link(u, to, USED, skill ? "grants" : "has", skill ? "is granted by" : "is on", g); n[skill ? "grants" : "keystones"]++; }
    }
  } }
  console.log(n);
}

// The Blight: what has it in its name, and the items whose text speaks of it. Blightwell, Duskblight and the spell are older and something else
{
  const blight = exact("The Blight", ["boss"]);
  for (const e of [{ name: "Effulgent Blightworm", cat: "boss", game: "1", own: true }, ...nodes, ...entries].filter(e => ["boss", "monster", "place"].includes(e.cat) && /^Blighted |Blighted Knight|Blightmother|Blightstalker|Blightfiend|Blightworm|Core of the Blight$/.test(e.name))) { let n = exact(e.name, [e.cat]); if (!n) { nodes.push(n = { name: e.name, cat: e.cat, game: e.game, own: e.own }); call(n.name, n); } link(n, blight, IN, "belongs to", "has hold of", e.game); }
  for (const f of flavour) if (/\bthe blight\b/i.test(f.text) || f.name === "Sporeguard") link(exact(f.name, ["unique"]), blight, 1, "tells of", "is told of on", f.game, line(f.text.replace(/\n*\^8[^]*$/, ""), f.name));
}
// What a league brought besides its uniques: Blight's oils and scarabs, Breach's splinters
const EMOTION = /^(Ancient )?((Diluted |Concentrated |Potent )?Liquid (?!Verisium)[A-Z][a-z]+)$/;
for (const e of entries) if (["mechitem", "currency", "mechanic"].includes(e.cat) && e.name !== "Ritual Key") for (const g of ["1", "2"]) if (e.game === g || e.game === "b") {
  const l = / Delirium Orb$/.test(e.name) || g === "2" && EMOTION.test(e.name) || /^(Simulacrum( Splinter)?|Simulacrum of Delusion|Mirror of Delirium)$/.test(e.name) ? exact("Delirium", ["league"]) : nodes.find(n => n.cat === "league" && (n.game === g || n.game === "b") && !/^(Domination|Beyond|Torment|Anarchy|Onslaught|Invasion|Mirage|Tempest|Descent|Rampage|Standard|Hardcore|Ruthless)$/.test(n.name) && (e.name.startsWith(n.name + " ") || e.name.startsWith("Blighted ") && n.name === "Blight")) || (g === "1" && /^\w+ Oil$|^Oil Extractor$/.test(e.name) ? exact("Blight", ["league"]) : g === "1" && /\bEssence of /.test(e.name) ? exact("Essence", ["league"]) : null); if (!l) continue;
  let n = exact(e.name, [e.cat]); if (!n) { if (exact(e.name)) continue; nodes.push(n = { name: e.name, cat: e.cat, game: e.game }); call(n.name, n); }
  link(n, l, IN, /Emotions$/.test(e.name) ? "come from" : "comes from", "is where you find", g); if (process.argv.includes("--from")) console.log("from", e.cat, g, "|", e.name, "->", l.name);
}

// Anointing: with oils by Cassia in the first game, with liquid emotions at The Withered Willow in the second. The ancient ones are for Time-Lost jewels only
{
  const cassia = exact("Cassia", ["boss"]), willow = exact("The Withered Willow", ["place"]), sim = exact("Simulacrum", ["mechanic"]), all = exact("Liquid Emotions", ["mechanic"]), alva = exact("Alva", ["boss"]);
  const said = line("Bring me a few phials of those oils and I'll anoint your amulet and rings, as is tradition among the clergy.", "Cassia");
  link(all, willow, USED, "are used at", "is where you instil amulets with", "2");
  for (const n of nodes.filter(n => n.cat === "currency")) if (/^\w+ Oil$/.test(n.name)) link(n, cassia, USED, "is used by", "anoints with", "1", said); else if (EMOTION.test(n.name) && !/^Ancient/.test(n.name)) link(n, willow, USED, "is used at", "is where you instil amulets with", "2");
  for (const g of ["1", "2"]) link(exact("Simulacrum Splinter", ["currency"]), sim, USED, "combines into", "is made from", g);
  link(alva, all, 2, "speaks of", "are spoken of by", "2", line("It appeared as if they were teaching their children new knowledge by imbuing emotions in a piece of jewellery.", "Alva"));
  link(exact("Tangmazu, the Raven Trickster"), sim, 0, "lives in", "is the home of", "2", line("Now we know where we might find our unwelcome guest. Let's hit the trickster where he lives, in his so-called 'Simulacrum.'", "Alva"));
  link(sim, exact("Delirium", ["league"]), IN, "comes from", "is where you find", "1"); sim.game = "b"; const t = exact("Tangmazu, the Raven Trickster"); t.game = "b"; says.set(t, [["Also called " + TRICKSTER.slice(0, -1).join(", ").replace("The S", "the S") + " and " + TRICKSTER[2], "", "b"]]);
}

// Who and what a quest's line or a letter names, in its own game. Of two entries for one person, the one you meet in that act
const WROTE = 24, TELLS = 25, sayWhat = new Map();
{
  const COMMON = /^(The|Of|And|Lady|Lord|King|Queen|High|Templar|General|Captain|Brother|Sister|Black|Great|Father|Mother|Elder|Sun|Moon|Beast|Knight|Old|Lost|First|Last|Blood|Champion|Guardian|Nightmare|Spirit|Count|Master|Hand|Heart|Order|Vaal|Eternal|Labyrinth|Temple|Oriath|Chaos|Forest|Mountain|River|Ruins|Bridge|Prison|Library|Rose|Thorn|Tyrant|Dawn|Dusk|Oak|Thane|Exile|Hideout|Goddess|God|Banner|Blade|Core|Desert|Emperor|Feast|Fields|Fury|Gardens|Gemling|Graveyard|Purity|Seal|Siren|Star|Storm|Terror|Warden|Mistress)$/i;
  const BIG = /^(Sarn|Theopolis|Oriath|Highgate|Keth|Utzaal|Ogham|Ezomyr|Kriar|Phaaryl)$/, letters = [], unknown = [];      // towns and lands of one word; a mausoleum is not the map of that name
  // In a letter a word is somebody only if the game never writes it small, or it is all of their name: "Fear not" is no Incarnation of Fear. And it is what they
  // are called first, or a name after it that nobody else goes by
  const small = new Set(spoken.concat(flavour).flatMap(s => s.text.match(/(?<![A-Za-z'-])[a-z]{3,}/g) || [])), TITLE = /^(?:(?:The|Lady|Lord|General|High|Templar|Captain|Count|King|Queen|Emperor|Archbishop|Mayor|Sekhema|Thane|Inquisitor|Grandmaster|Admiral|Elder|Sister|Brother|Commander|Provost|Praetor) )+/, SURNAME = /^(Lioneye|Darktongue|Veruso|Sentari|Titucius|Madox)$/, NOT_WHOM = /^(Marceus|Caeserius|Perandus|Umbra|Redeemer|Blood Priest|God's|Spinner|Wildwood|Bringer|First Mate|The High Templar|Jacob|Petra|Cadigan)$/;
  const isWhom = (m, p) => { const own = p.name.split(", ")[0]; if (/^(First Mate|The High Templar|Petra|Jacob)$/.test(m)) return false; if (own === m || p.short === m) return true; if (NOT_WHOM.test(m)) return false; if (/ /.test(m)) return own === "The " + m || own.replace(TITLE, "") === m; return !small.has(m.toLowerCase()) && (own.replace(TITLE, "").split(" ")[0] === m || SURNAME.test(m)); };
  const near = new Map(); for (const l of links) if (l.type === MEET || l.type === ACT) { if (!near.has(l.a)) near.set(l.a, new Set()); near.get(l.a).add(l.b); }
  const degree = new Map(); for (const l of links) for (const n of [l.a, l.b]) degree.set(n, (degree.get(n) || 0) + 1);
  for (const g of ["1", "2"]) {
    const keys = new Map(), add = (w, n) => { if (!keys.has(w)) keys.set(w, new Set()); keys.get(w).add(n); };
    for (const n of nodes) if ((n.game === g || n.game === "b") && (isPerson(n) || n.cat === "faction" || n.cat === "place")) {
      const short = n.name.split(", ")[0]; add(short, n); if (n.short) add(n.short.split(", ")[0], n); if (/^The \w{5,}/.test(short)) add(short.slice(4), n);
      if (isPerson(n)) for (const w of short.split(" ")) if (w.length > 3 && /^[A-Z]/.test(w) && !COMMON.test(w)) add(w, n);
    }
    const rx = new RegExp("\\b(" + [...keys.keys()].filter(k => !COMMON.test(k)).sort((a, b) => b.length - a.length).map(k => k.replace(/[^\w ']/g, "\\$&")).join("|") + ")\\b", "g");
    for (const [k, q] of quests) if (k[0] === g) {
      const acts = links.filter(l => l.type === STEP && l.a === q).map(l => l.b), here = n => acts.some(a => near.get(n)?.has(a) || [...(near.get(n) || [])].some(p => near.get(p)?.has(a)));
      for (const text of q.lines) for (const m of new Set([...text.matchAll(rx)].map(m => m[0]))) {
        const all = [...keys.get(m)], main = who(m), n = main && isPerson(main) && all.includes(main) && (here(main) || !all.some(here)) ? main : all.sort((a, b) => here(b) - here(a) || (degree.get(b) || 0) - (degree.get(a) || 0))[0];
        if (n.cat === "place" && !/ /.test(m) && !here(n) && m !== "Sarn") continue;      // a mausoleum, not the map of that name
        link(q, n, QUEST, "names", "is part of", g); if (process.argv.includes("--quests")) console.log(q.name + " | " + m + " -> " + n.name + (here(n) ? "" : "  ?") + " | " + text);
      }
    }
    // Letters, journals and carvings (Lachlann's Letter is a servant's, not the Count's): who wrote them, the league they came with, and everyone and everywhere they name, with the line that does
    for (const w of writings) if (w.game === g) {
      const item = exact(w.name, ["mechitem"]) || entries.find(e => e.cat === "mechitem" && e.name === w.name), n = item ? (nodes.includes(item) ? item : { name: item.name, cat: "mechitem", game: item.game }) : { name: w.name, cat: "writing", game: g };
      if (!nodes.includes(n)) { nodes.push(n); letters.push(n); } sayWhat.set(n, [...(sayWhat.get(n) || []), ...w.texts.map(t => [t, +g])]);
      const by = w.by && who(w.by); if (w.by && !by) unknown.push(w.by); if (by) link(n, by, WROTE, "was written by", "wrote", g);
      if (w.league) { const l = exact(w.league, ["league"]); if (!l) throw new Error("no league " + w.league); link(n, l, IN, "came with", "is where you find", g); }
      const nameless = m => (/'s$/.test(m) && keys.has(m.slice(0, -2)) ? m.slice(0, -2) : m), title = w.name === "Lachlann's Letter" ? [] : [...w.name.matchAll(rx)].map(m => nameless(m[0])), seen = new Set([by]);
      for (const [text, m] of [...title.map(m => ["", m]), ...w.texts.flatMap(t => sentences(t).flatMap(s => [...s.matchAll(rx)].map(m => [s, nameless(m[0])])))]) {
        const all = [...keys.get(m)].filter(p => !isPerson(p) || isWhom(m, p)), main = who(m), p = main && isPerson(main) && all.includes(main) ? main : all.sort((a, b) => (degree.get(b) || 0) - (degree.get(a) || 0))[0]; if (!p || seen.has(p) || p.cat === "place" && !/ /.test(m) && !BIG.test(m)) continue;
        const s = text || w.texts.flatMap(sentences).find(s => new RegExp("\\b" + m + "\\b").test(s)) || ""; seen.add(p); link(n, p, TELLS, "names", "is named in", g, s ? line(s, w.name) : undefined); if (process.argv.includes("--letters")) console.log(w.name + " | " + m + " -> " + p.name + " (" + p.cat + ") | " + s.slice(0, 110));
      }
    }
  }
  for (const n of letters) call(n.name, n);
  console.log({ letters: letters.length, writersWithoutAPage: [...new Set(unknown)].join(", ") });
}

// What the generator knows and nothing above says: atlas passives and the league or boss they are about, where old monsters live, whose body parts are kept
const KNOWN = 20;
{
  const { heaps } = window.NOE.createGenerator(window.NOE_DATA, window.NOE_GAME_CLASSES, window.NOE_GAME_DATA), both = new Set(links.map(l => [nodes.indexOf(l.a), nodes.indexOf(l.b)].sort((x, y) => x - y).join())), WAYS = { inIt: { league: ["is part of", "is where you find"], "": ["names", "is named in"] }, lives: ["lives in", "is where you fight"], drops: ["is a part taken from", "leaves behind"] };
  const node = (name, cat, g) => { const all = isPerson({ cat }) ? ["boss", "god"] : [cat], n = exact(name, all) || isPerson({ cat }) && who(name.split(", ")[0]); if (n) return n; if (isPerson({ cat })) return null; const m = { name, cat, game: g }; nodes.push(m); call(name, m); return m; };
  // A passive is about someone or somewhere only if its own text says the name, and a shrine is not the map called Shrine
  const says = new Map(), tree = (g, l) => { for (const x of l) { const name = x && (x.name || x[0]), k = g + name; if (name) says.set(k, (says.get(k) || "") + " " + JSON.stringify(x)); } }, bookOf = f => { const j = JSON.parse(readFileSync(new URL("raw/" + f, import.meta.url), "utf8")); return Object.values(j.nodes || j); };
  tree("1", bookOf("ggg1-atlastree.json")); tree("2", bookOf("poedb2-atlastree.json"));
  const named = (e, n, g) => { const text = (says.get(g + e.name) || "").replace(e.name, ""), w = n.split(", ")[0].replace(/^The /, ""); return new RegExp("\\b" + w.replace(/[^\w ']/g, "\\$&") + "\\b").test(text); };
  let more = 0;
  for (const e of entries) if (!e.hidden && ["mechanic", "mechitem", "monster", "viscera", "currency", "place"].includes(e.cat)) for (const g of e.game === "b" ? ["1", "2"] : [e.game]) for (const h of heaps(e.id, g)) {
    const w = WAYS[h.kind], how = !w ? null : h.kind === "inIt" ? w[h.cat] || (["boss", "god", "place"].includes(h.cat) && e.cat === "mechanic" ? w[""] : null) : h.kind === "lives" ? (e.cat === "monster" && h.cat === "place" ? w : null) : e.cat === "viscera" && isPerson({ cat: h.cat }) ? w : null; if (!how || h.d > 1.5) continue;
    for (const name of h.names.slice(0, h.kind === "lives" ? 30 : 40)) { if (how === w[""] && (!named(e, name, g) || h.cat === "place" && (!/ /.test(name) || name === "Mirror of Delirium"))) continue; const a = node(e.name, e.cat, e.game), b = node(name, h.cat, g); if (!a || !b || a === b) continue; const k = [nodes.indexOf(a), nodes.indexOf(b)].sort((x, y) => x - y).join(); if (both.has(k)) continue; both.add(k); link(a, b, KNOWN, how[0], how[1], g); more++; }
  }
  console.log({ fromTheGenerator: more });
}

// Stats: the generator has them among its mechanics, and some as terms of the players. A mastery is about the stat it is called after
const STATS = new Map([...(window.NOE_KINDS.match(/mechanic:Stat=([^;]*)/) || [, ""])[1].split(",").map(n => [n, "mechanic"]), ...window.NOE_STATS.split(";").flatMap(r => { const [cat, l] = r.split(":"); return l.split(",").map(n => [n, cat]); })]);
for (const [name, cat] of STATS) {
  const e = entries.find(e => e.name === name && e.cat === cat); if (!e) throw new Error("no stat " + name);
  let n = nodes.find(n => n.name === name && n.cat === cat); if (!n) nodes.push(n = { name, cat, game: e.game }); n.was = cat; n.cat = "stat"; n.game = e.game;
}
for (const e of entries) if (/^Passive mastery/.test(e.desc)) for (const w of e.name.replace(/ Mastery$/, "").split(" and ")) {
  const s = nodes.find(n => n.cat === "stat" && [w, w + " Damage", w + " Chance", { Leech: "Life Leech", Attributes: "All Attributes", Critical: "Critical Strike", Recovery: "Regeneration" }[w]].includes(n.name)); if (!s) continue;
  let m = nodes.find(n => n.name === e.name && n.cat === "notable"); if (!m) { nodes.push(m = { name: e.name, cat: "notable", game: "1" }); call(m.name, m); } link(m, s, KNOWN, "is the mastery for", "has the mastery", "1");
}

// Fishing: Krillson, the quest, the rods, the fish and what is said of them all (tools/fishing.mjs)
{
  const TYPE = { T: 0, V: 2, F: 1, U: USED, K: KNOWN, Q: QUEST }, find = name => { const n = nodes.find(n => n.name === name) || (/ /.test(name) ? null : who(name)); if (n) return n; const e = entries.find(e => e.name === name && !["quote", "prefix", "suffix", "mtx"].includes(e.cat)); if (!e) throw new Error("no " + name); const m = { name, cat: e.cat, game: e.game }; nodes.push(m); call(name, m); return m; };
  const k = person("Krillson", "1"), q = { name: QUEST_NAME, cat: "quest", game: "1", own: true, lines: [] }; nodes.push(q); quests.set("1" + QUEST_NAME, q); if (!/^Krillson, /.test(k.name)) throw new Error("Krillson is " + k.name);
  says.set(q, placesOf("1", "talk").filter(r => /^Krillson/.test(r.who) && r.topic === "_have_rod").map(r => ["Krillson", r.text, "1"]));
  for (const [a, how, back, b, type, text, by] of FISHING) link(find(a), find(b), TYPE[type], how, back, "1", text ? line(text, by) : undefined);
}

// The versions of a base or a unique belong to it
for (const e of entries) {
  const m = (e.cat === "base" || e.cat === "unique") && /^(Runeforged|Runemastered|Synthesised|Foulborn) (.+)$/.exec(e.name), p = m && entries.find(x => x.cat === e.cat && x.name === m[2]); if (!p) continue;
  const [a, b] = [e, p].map(x => { let n = nodes.find(n => n.cat === x.cat && n.name === x.name); if (!n) { nodes.push(n = { name: x.name, cat: x.cat, game: x.game }); call(n.name, n); } return n; }), how = m[1].replace(/^R/, "r");
  link(a, b, KNOWN, "is the " + how + " form of", "has the " + how + " form", e.game);
}

// What the wikis say in the box at the top of a page
const WORKS = 27;
{
  const low = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^the /, "").replace(/[^a-z0-9]/g, ""), at = new Map(), keep = (k, x) => { if (!at.has(k)) at.set(k, []); at.get(k).push(x); }, here = (x, g) => x.game === g || x.game === "b", pairs = new Set(links.flatMap(l => [l.a.name + "|" + l.b.name, l.b.name + "|" + l.a.name]));
  for (const n of nodes) { keep(low(n.name), n); if (n.short) keep(low(n.short), n); for (const w of (n.also || "").split(" / ").filter(Boolean)) keep(low(w), n); }
  const lists = new Map(); for (const e of entries) if (!e.hidden && e.cat !== "quote") { const k = low(e.name); lists.set(k, [...(lists.get(k) || []), e]); }
  const find = (name, cats, g) => {
    const k = low(name), fits = (at.get(k) || []).filter(n => (cats.includes(n.cat) || cats.includes(n.was)) && here(n, g)); 
    const whole = cats.includes("boss") && !fits.some(n => joined.has(n)) ? nodes.filter(n => joined.has(n) && isPerson(n) && here(n, g) && n.name.includes(", ") && low(n.name.split(", ")[0]) === k) : []; if (whole.length === 1) return whole[0];      // Thena Moga is Thena Moga, the Crimson Storm
    if (fits.length) return fits.sort((a, b) => joined.has(b) - joined.has(a) || (b.name === name) - (a.name === name) || cats.indexOf(a.cat) - cats.indexOf(b.cat))[0];
    const e = (lists.get(k) || []).filter(e => cats.includes(e.cat) && here(e, g)).sort((a, b) => cats.indexOf(a.cat) - cats.indexOf(b.cat))[0]; if (!e) return null;
    const n = { name: e.name, cat: e.cat, game: e.game }; nodes.push(n); call(n.name, n); keep(k, n); return n;
  };
  const joined = new Set(links.flatMap(l => [l.a, l.b]));      // The Eater of Worlds has a page: Eater of Worlds is no second one
  const tied = (a, b) => pairs.has(a.name + "|" + b.name), join = (a, b, ...x) => { joined.add(a).add(b); pairs.add(a.name + "|" + b.name); pairs.add(b.name + "|" + a.name); link(a, b, ...x); };
  source = "wiki"; console.log("from the wikis", wikiTies({ find, link: join, tied, KNOWN, IN, DROP: 3, USED, WORKS })); source = "game";
}

/* Concepts (data/concepts.txt): fishing, which is part of nothing, fish, which are part of it and of water. A name joins by its own words, an item by its text, somebody by what they keep talking about */
const GENERAL = 26, general = [];
{
  const NOT = new Set(["quote", "concept", "meta", "build", "own", "prefix", "suffix", "mtx", "stat", "class", "league", "expansion"]), rxOf = s => new RegExp("(?<![A-Za-z'])(?:" + s.trim().split(/\s+/).map(w => w.replace(/-/g, "[ -]").replace(/m\?n/g, "m[ae]n").replace(/\*/g, "[a-z]*")).join("|") + ")(?![a-z])", "i");
  const talkOf = new Map(); for (const v of ["1", "2"]) for (const x of [...JSON.parse(readFileSync(new URL("raw/repoe" + v + "-npc.json", import.meta.url), "utf8")), ...copied(v)]) for (const w of x.npcs) { if (!talkOf.has(w)) talkOf.set(w, new Set()); talkOf.get(w).add(x.text); }
  const speakers = [...talkOf].map(([w, l]) => [who(w), [...l]]).filter(([n, l]) => n && isPerson(n) && l.length > 3), all = entries.filter(e => !NOT.has(e.cat) && !/^(Runeforged|Runemastered|Synthesised|Foulborn) /.test(e.name) && !e.hidden), pairs = new Set(links.flatMap(l => [l.a.name + "|" + l.b.name, l.b.name + "|" + l.a.name])), nodeAt = new Map(nodes.map(n => [(n.was || n.cat) + "|" + n.name, n]));
  const nodeOf = e => { const k = e.cat + "|" + e.name; let n = exact(e.name, ["faction"]) || nodeAt.get(k); if (!n) { n = { name: e.name, cat: e.cat, game: e.game }; nodes.push(n); nodeAt.set(k, n); call(n.name, n); } return n; };
  const rows = readFileSync(new URL("../data/concepts.txt", import.meta.url), "utf8").split(/\r?\n/).filter(r => r && r[0] !== "#").map(row => { const [head, inName, inText, related] = row.split("|").map(s => s.trim()), [, name, kind, parts] = /^([^=<]+?)(?: = (\w+))?(?: < (.+))?$/.exec(head); return { name, kind, of: parts ? parts.split(", ") : [], inName, inText: inText === undefined && kind ? "" : inText || inName, related: related || kind && (window.NOE_THEMES.LAIRS[kind] || []).join(" ") || "", joined: new Map() }; });
  const CREATURE = new Set(["monster", "beast", "boss", "god"]), sortOf = new Map(all.filter(e => CREATURE.has(e.cat)).map(e => { const b = window.NOE_THEMES.bodyOf(e.name, e.cat); return [e, b && (b.kind === "own" ? b.like : b.kind)]; }));
  const start = links.length; source = "ours";
  for (const c of rows) {
    const { name, kind, joined } = c, rn = rxOf(c.inName), rt = c.inText && rxOf(c.inText);
    let t = nodes.find(n => n.name === name && n.cat === "mechanic"); if (!t) { t = { name, cat: "term", game: "b", own: true }; nodes.push(t); } else { t.was = t.cat; t.cat = "term"; }
    c.node = t; const join = (n, g) => { if (n !== t) joined.set(n, joined.has(n) && joined.get(n) !== g ? "b" : g); };
    for (const e of all) if (kind && sortOf.get(e) ? sortOf.get(e) === kind : rn.test(e.name)) join(nodeOf(e), e.game);      // a Hellion Hound is what it is, whatever else its name says
    if (rt) {
      for (const f of flavour) if (rt.test(f.text)) { const e = all.find(e => e.cat === "unique" && e.name === f.name); if (e) join(nodeOf(e), e.game); }
      for (const [n, l] of speakers) { const hits = l.filter(x => rt.test(x)).length; if (hits > 2 && hits / l.length >= 0.12) join(n, n.game); }
    }
    for (const [n, g] of joined) if (!pairs.has(n.name + "|" + t.name)) link(n, t, GENERAL, "has to do with", "has to do with", g);
  }
  // All of a concept, with what is part of it. The fewer they are, the more two of them have in common
  const byName = new Map(rows.map(c => [c.name, c])), under = c => { const s = new Set([c]); for (const x of s) for (const y of rows) if (y.of.includes(x.name)) s.add(y); return s; };
  const mark = links.length;
  for (const c of rows) for (const p of c.of) { if (!byName.has(p)) throw new Error("no concept " + p); link(c.node, byName.get(p).node, GENERAL, "is part of", "takes in", "b"); }
  links.splice(start, 0, ...links.splice(mark));      // Water: first the sea, the rivers and the lakes
  for (const c of rows) {
    const every = new Set([...under(c)].flatMap(x => [...x.joined.keys()])), far = Math.round(Math.max(1.5, Math.min(5.5, 1 + Math.log2(every.size / 18))) * 2) / 2;
    general.push([c.name, c.related, [...c.joined.keys()], far, c.kind || "", c.of]);
    if (process.argv.includes("--terms")) console.log(c.name + " " + c.joined.size + " (" + every.size + ", " + far + "): " + [...c.joined.keys()].map(n => n.name).join("; "));
  }
  source = "game"; baseThem();      // the uniques that came in just now
  console.log({ concepts: general.length, joined: general.reduce((s, x) => s + x[2].length, 0) });
}

/* What a skill, a passive, a unique or a mod says it is about (the about table), and what an atlas passive is about. Kept short on the page and out of the names,
   which have their own, looser ideas. A wiki's text only counts for a name the game files have none for */
const ABOUT = 28, STAT = 29;
{
  const db = openDb(), own = new Set(["ideas.txt", "traits.txt"].flatMap(f => [...readFileSync(new URL("../data/" + f, import.meta.url), "utf8").matchAll(/(?:^| = )\+([^=|\n]+?) [=|]/gm)].map(m => m[1])));
  const at = new Map(), keep = n => { const k = n.name.toLowerCase(); if (!at.has(k)) at.set(k, []); at.get(k).push(n); }, here = (x, g) => x.game === g || x.game === "b"; nodes.forEach(keep);
  const lists = new Map(); for (const e of entries) if (!e.hidden && e.cat !== "quote") lists.set(e.name.toLowerCase(), [...(lists.get(e.name.toLowerCase()) || []), e]);
  const get = (name, cats, g) => {
    const k = name.toLowerCase(), had = (at.get(k) || []).filter(n => (cats.includes(n.cat) || cats.includes(n.was)) && here(n, g)).sort((a, b) => cats.indexOf(a.cat) - cats.indexOf(b.cat))[0]; if (had) return had;
    const e = (lists.get(k) || []).filter(e => cats.includes(e.cat) && here(e, g)).sort((a, b) => cats.indexOf(a.cat) - cats.indexOf(b.cat))[0]; if (!e) return null;
    const n = { name: e.name, cat: e.cat, game: e.game }; nodes.push(n); call(n.name, n); keep(n); return n;
  };
  const IDEAS = ["stat", "ailment", "mechanic", "term", "league", "faction", "boss", "god", "mechitem", "place"], missed = new Set(), made = { about: 0, stats: 0, atlas: 0 };
  const idea = (name, g, cats = IDEAS) => { const had = own.has(name) ? (at.get(name.toLowerCase()) || []).find(n => n.cat === "term") : get(name, cats, g); if (had) return had; if (!own.has(name)) { missed.add(g + " " + name); return null; } const n = { name, cat: "term", game: "b", own: true }; nodes.push(n); call(name, n); keep(n); return n; };
  const pairs = new Set(links.flatMap(l => [l.a.name + "|" + l.b.name, l.b.name + "|" + l.a.name])), join = (n, t, ab, ba, g, what) => { if (n && t && n !== t && !pairs.has(n.name + "|" + t.name)) { link(n, t, ABOUT, ab, ba, g); made[what]++; } };
  const ORDER = ["keystone", "unique", "skill", "support", "notable", "base", "mechitem", "socket", "currency", "mechanic", "monster", "prefix", "suffix"], rows = db.prepare("SELECT * FROM about ORDER BY rowid").all().filter(r => ORDER.includes(r.kind) && !/^(Runeforged|Runemastered|Synthesised|Foulborn) /.test(r.name)).sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  for (const r of rows) source = r.source, join(get(r.name, [r.kind], String(r.game)), idea(r.page, String(r.game)), "has to do with", "has to do with", String(r.game), "about");
  source = "game";
  // The stats its mods are about, each once: what else changes the same one is on that stat's page
  const statPairs = new Set(), withMods = db.prepare("SELECT kind, name, game, stats FROM mod WHERE stats IS NOT NULL ORDER BY id").all().sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind));
  for (const r of withMods) { const n = get(r.name, [r.kind], String(r.game)); if (n) for (const p of r.stats.split("|")) { const t = get(p, ["stat"], String(r.game)); if (!t) { missed.add(r.game + " " + p); continue; } if (statPairs.has(n.cat + n.name + "|" + p + r.game)) continue; statPairs.add(n.cat + n.name + "|" + p + r.game); link(n, t, STAT, "changes", "is changed by", String(r.game)); made.stats++; } }
  // An atlas passive: the league it is about, or else what its topic has as a page
  const page = new Map(db.prepare("SELECT key, page FROM idea WHERE sort = 'trait' AND page IS NOT NULL").all().map(r => [r.key, r.page.replace("+", "")])), league = new Map(db.prepare("SELECT game, key, leagues FROM atlas_topic WHERE leagues IS NOT NULL").all().map(r => [r.game + r.key, r.leagues.split(", ")[0]])), first = new Map(db.prepare("SELECT game, key, names FROM atlas_topic").all().map(r => [r.game + r.key, (r.names || "").split(" ")[0].replace(/_/g, " ")]));
  for (const [g, list] of [["1", window.NOE_ATLAS], ["2", window.NOE_ATLAS2]]) for (const row of list.split("|")) {
    const [name, signs] = row.split("/"), n = get(name, ["mechanic"], g); if (!n) continue;
    for (const k of signs.split("+").filter(Boolean)) { const l = league.get(g + k), t = l ? get(l, ["league"], g) || get(l, IDEAS, g) : page.has(k) ? idea(page.get(k), g) : first.get(g + k) ? get(first.get(g + k), [...IDEAS, "mechitem", "place"], g) : null; join(n, t, "is an atlas passive about", "has the atlas passive", g, "atlas"); }
  }
  db.close(); console.log("about", made, missed.size ? "no page for " + [...missed].join(", ") : "");
}

// After the cards and bases, some of which have the same name. An event with ascendancies of its own (data/events.txt). Each is a kind of page by itself: the Harbinger, the Herald and the Behemoth are other things as well
for (const ev of EVENTS) {
  const g = ev.game, to = exact(ev.name, ["league"]) || (() => { const n = { name: ev.name, cat: "league", game: g }; nodes.push(n); call(ev.name, n); return n; })(), day = d => new Date(d + "T00:00Z").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  says.set(to, [["An event with ascendancies of its own, from " + ev.days.map(day).join(" and again from "), "", g]]);
  for (const a of ev.ascendancies) {
    const n = { name: a.name, cat: "event", game: g, own: true }; nodes.push(n); call(a.name, n);
    if (a.motto) says.set(n, [["Its motto", a.motto, g]]);
    link(exact(a.of, ["class"]), n, 6, "can become", "is an ascendancy of", g); link(n, to, IN, "is only in", "is where you find", g);
    const m = / of ([A-Z]\w+)$/.exec(a.name), by = m && who(m[1]); if (by && isPerson(by)) link(n, by, 18, "is named after", "gave a name to", g);
    for (const x of a.passives) {
      const e = entries.find(e => e.cat === "notable" && e.game !== "2" && e.name.toLowerCase() === x.name.toLowerCase()); let one = exact(e ? e.name : x.name, ["notable"]);
      if (!one) { nodes.push(one = { name: e ? e.name : x.name, cat: "notable", game: e ? e.game : g, own: !e }); call(one.name, one); }
      if (x.full !== x.name) one.also = x.full;
      link(one, n, PASSIVE, "is a passive of", "has the passive", g);
    }
  }
}

/* What its facts lead to, for every name; and for those that nothing is joined to, what their own words name (tools/fact-ties.mjs) */
const FACT = 32, newly = new Set();      // joined to something only here
let factsAgain;
{
  const low = s => s.toLowerCase(), here = (x, g) => x.game === g || x.game === "b", at = new Map(), keep = n => { const k = low(n.name); if (!at.has(k)) at.set(k, []); at.get(k).push(n); }; nodes.forEach(keep);
  const lists = new Map(); for (const e of entries) if (!e.hidden && e.cat !== "quote") lists.set(low(e.name), [...(lists.get(low(e.name)) || []), e]);
  const is = (n, cats) => cats.includes(n.cat) || cats.includes(n.was), first = (l, cats) => l.sort((a, b) => cats.indexOf(a.cat) - cats.indexOf(b.cat))[0];
  const get = (name, cats, g) => {
    const k = low(name), had = first((at.get(k) || []).filter(n => is(n, cats) && here(n, g) && (joined.has(n) || !shares(n))), cats); if (had) return had;
    const e = first((lists.get(k) || []).filter(e => cats.includes(e.cat) && here(e, g)), cats); if (!e || shares(e)) return null;
    const same = (at.get(k) || []).find(n => is(n, [e.cat])); if (same) { same.game = "b"; return same; }
    const n = { name: e.name, cat: e.cat, game: e.game }; nodes.push(n); call(n.name, n); keep(n); return n;
  };
  const id = new Map(), num = n => { if (!id.has(n)) id.set(n, id.size); return id.get(n); }, key = (a, b) => num(a) + "|" + num(b), had = new Set(links.flatMap(l => [key(l.a, l.b), key(l.b, l.a)])), joined = new Set(links.flatMap(l => [l.a, l.b])), tied = (a, b) => had.has(key(a, b));
  const tie = type => (a, b, ab, ba, g, plain) => { had.add(key(a, b)).add(key(b, a)); for (const n of [a, b]) if (!joined.has(n)) newly.add(n); link(a, b, plain ? KNOWN : type, ab, ba, g); };
  // A passive that only an event's ascendancy has is still one to look into: Boon of the First Ones names the First Ones
  const settled = new Set(links.filter(l => l.a.cat !== "event" && l.b.cat !== "event").flatMap(l => [l.a, l.b]));
  // Those that share someone's page: Alva Valai is Alva, Light Radius the mechanic is the stat, and The Twilight Order is Twilight Order
  const ownPage = [...settled], bareOf = n => (isPerson(n) || n.cat === "monster" || n.cat === "beast" ? "who" : n.cat) + low(n.name.replace(/^The /, "")), taken = new Set(ownPage.map(bareOf)), called = new Set(ownPage.filter(isPerson).flatMap(n => [n.short, n.also, n.name.split(", ")[0]]).filter(Boolean).map(w => low(w.replace(/^The /, "")))), loose = ["mechanic", "ailment", "mechitem", "socket", "viscera"], titles = new Set([...ownPage, ...entries.filter(e => !e.hidden && ![...loose, "quote", "concept", "meta", "build", "own"].includes(e.cat))].map(n => low(n.name.replace(/^The /, ""))));
  const shares = e => { const k = low(e.name.replace(/^The /, "")); return STATS.get(e.name) === e.cat || taken.has(bareOf(e)) || (isPerson(e) || e.cat === "monster") && called.has(k) || loose.includes(e.cat) && titles.has(k); };
  const LONE = ["mechanic", "base", "notable", "support", "suffix", "prefix", "mechitem", "place", "monster", "card", "boss", "currency", "skill", "socket", "keystone", "ailment", "mtx", "unique"];
  const lone = [...nodes, ...entries.filter(e => !e.hidden)].filter(e => LONE.includes(e.cat) && !settled.has(e) && !(at.get(low(e.name)) || []).some(n => settled.has(n) && is(n, [e.cat])) && !shares(e)), once = new Map(lone.map(e => [e.cat + "|" + low(e.name), { name: e.name, cat: e.cat, game: String(e.game) }]));
  // What a text can name: people, leagues, places and the like that have a page with something on it
  const NAMES = ["god", "boss", "league", "faction", "ailment", "stat", "mechanic", "unique", "currency", "skill", "keystone", "term", "place", "mechitem", "class"], named = g => nodes.filter(n => joined.has(n) && here(n, g) && NAMES.includes(n.cat)).sort((a, b) => NAMES.indexOf(b.cat) - NAMES.indexOf(a.cat)).flatMap(n => { const short = n.name.split(", ")[0], bare = short.replace(/^The /, ""); return WORD.test(short) ? [[n.name, n]].filter(([w]) => w !== short) : [[n.name, n], [short, n], ...(bare === short || / /.test(bare) || /^(?:Shaper|Elder|Maven)$/.test(bare) ? [[bare, n]] : [])]; });      // the Decay is someone, decay is not
  console.log("from a name's own words", loneTies({ lone: [...once.values()], get, tie: tie(ABOUT), tied, named }), "of", once.size);
  console.log("from facts", factTies({ get, tie: tie(FACT), tied }));
  // Fire, Spell and Beast only have a page once the broad ideas are in
  factsAgain = () => { const known = new Set([...at.values()].flat()); nodes.forEach(n => { if (!known.has(n)) keep(n); }); console.log("from facts, on the ideas", factTies({ get, tie: tie(FACT), tied, again: true })); };
}

/* The broad ideas (data/broad-ideas.txt): fire, luck, war. Those the lists have as a concept get a page as one, the others are on their ailment's, stat's or mechanic's page.
   An idea named in another's words is close to it, or stands against it; the words with no page of their own are shown as they are */
const CLOSE = 30, AGAINST = 31, ideaWords = new Map();
{
  const db = openDb(), rows = db.prepare("SELECT * FROM idea WHERE sort = 'broad' ORDER BY rowid").all(), low = s => s.toLowerCase(), byWord = new Map(), done = new Set(), made = { pages: 0, close: 0, against: 0 };
  db.close();
  for (const r of rows) {
    const concept = entries.some(e => e.cat === "concept" && low(e.name) === low(r.key)), fits = nodes.filter(n => low(n.name) === low(r.page)), l = ["term", "stat", "ailment", "mechanic", "league"].map(c => fits.find(n => n.cat === c)).filter(Boolean);
    let n = l[0], e = !n && !concept && entries.find(e => ["ailment", "mechanic", "stat"].includes(e.cat) && low(e.name) === low(r.page));
    if (!n && !concept && !e) continue;      // a card's words are only for the names
    if (!n) { n = { name: e ? e.name : r.page, cat: e ? e.cat : "term", game: e ? e.game : "b", own: !e }; nodes.push(n); call(n.name, n); made.pages++; }
    if (concept && n.cat === "term") n.as = "concept:" + slugOf(r.key);
    ideaWords.set(n, [r.things, r.who, r.against]); r.node = n; r.concept = concept; byWord.set(low(r.key), r);
  }
  // Only what is an idea in its own right: a brand burns, but the skills called Brands are something else
  const ideaOf = (word, r) => { const k = low(word), x = [k, k + "s", k.replace(/s$/, "")].map(w => byWord.get(w)).find(Boolean); return x && x !== r && x.node !== r.node && x.concept ? x.node : null; };
  source = "ours";
  for (const [list, type, how, what] of [["against", AGAINST, "stands against", "against"], ["things", CLOSE, "is close to", "close"]]) for (const r of rows) if (r.node) for (const word of r[list].split(" ")) {
    const to = ideaOf(word, r), k = to && [r.node.name, to.name].sort().join("|"); if (!to || done.has(k)) continue;
    done.add(k); link(r.node, to, type, how, how, "b"); made[what]++;
    if (process.argv.includes("--ideas")) console.log(what, r.key, "-", to.name);
  }
  source = "game"; console.log("broad ideas", made, "on", ideaWords.size, "pages");
}
factsAgain();
function slugOf(s) { return s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

/* What nothing said anything about, looked up by hand (data/found-ties.txt). After the ideas, which many of these lead to */
{
  const ANY = ["god", "boss", "faction", "league", "expansion", "class", "event", "mechanic", "stat", "ailment", "term", "place", "quest", "unique", "base", "currency", "mechitem", "skill", "support", "keystone", "notable", "monster", "beast", "card", "socket", "writing", "mtx"];
  const low = s => s.toLowerCase(), here = (x, g) => g === "b" || String(x.game) === g || x.game === "b", at = new Map(), listed = new Map(), put = (m, x) => { const k = low(x.name); if (!m.has(k)) m.set(k, []); m.get(k).push(x); };
  nodes.forEach(n => { put(at, n); if (n.short && low(n.short) !== low(n.name)) put(at, { name: n.short, node: n, cat: n.cat, game: n.game }); }); entries.forEach(e => { if (!e.hidden) put(listed, e); });
  // A god you fight is still a boss here
  const joined = new Set(links.flatMap(l => [l.a, l.b])), rank = (x, cats) => { const i = cats.indexOf(x.cat), j = x.cat === "boss" ? cats.indexOf("god") : -1; return i >= 0 ? i : j; }, pick = (l, cats, g) => (l || []).filter(x => rank(x, cats) >= 0 && here(x, g)).sort((a, b) => rank(a, cats) - rank(b, cats) || joined.has(b.node || b) - joined.has(a.node || a))[0];
  const find = (name, cats, g) => {
    const had = pick(at.get(low(name)), cats, g); if (had) return had.node || had;
    const e = pick(listed.get(low(name)), cats, g); if (!e) return null;
    const n = { name: e.name, cat: e.cat, game: String(e.game) }; nodes.push(n); call(n.name, n); put(at, n); return n;
  };
  const num = new Map(nodes.map((n, i) => [n, i])), key = (a, b) => { for (const n of [a, b]) if (!num.has(n)) num.set(n, num.size); return num.get(a) + "|" + num.get(b); }, had = new Set(links.flatMap(l => [key(l.a, l.b), key(l.b, l.a)])), missing = new Set(), alone = new Set(); let made = 0, better = 0;
  // What was looked up says more than that one is named after the other or has to do with it: Balbala drops her Barya. Anything else that ties them stays as it is
  const WEAK = /^(?:is named after|gave a name to|has to do with)$/, between = new Map(); for (const l of links) for (const k of [key(l.a, l.b), key(l.b, l.a)]) { if (!between.has(k)) between.set(k, []); between.get(k).push(l); }
  for (const row of readFileSync(new URL("../data/found-ties.txt", import.meta.url), "utf8").split(/\r?\n/)) {
    if (!row || row[0] === "#") continue;
    const p = row.split("|").map(s => s.trim()); if (p[0] === "none") continue;
    const [head, names, to, ab, ba, from] = p, [cat, game] = head.split(" "); if (!["game", "wiki", "poedb", "poe2db", "ours"].includes(from)) throw new Error("no source in data/found-ties.txt: " + row);
    source = from === "game" || from === "ours" ? from : "wiki";
    for (const name of names.split("; ")) for (const w of to.split("; ")) {
      const [, only, page] = /^(?:([a-z]+):)?(.*)$/.exec(w), cats = only ? [only] : ANY, n = find(name, [cat], game), here = find(page, cats, game), t = here || find(page, cats, "b");
      if (!n) missing.add(cat + " " + name); if (!t) missing.add(w); if (!n || !t || n === t) continue;
      if (had.has(key(n, t))) {
        const old = between.get(key(n, t)); if (!old || WEAK.test(ab || "has to do with") || !old.every(l => WEAK.test(l.ab) && WEAK.test(l.ba))) continue;
        for (const l of old) if (l.ab === "has to do with") links.splice(links.indexOf(l), 1);
        between.delete(key(n, t)); between.delete(key(t, n)); better++; if (process.argv.includes("--named")) console.log("better", n.name, "|", ab, "|", t.name);
      }
      if (!here && ["god", "boss"].includes(t.cat)) t.game = "b";      // filed under the other game only, but this one speaks of them too
      had.add(key(n, t)).add(key(t, n)); for (const x of [n, t]) if (!joined.has(x)) { newly.add(x); joined.add(x); }
      link(n, t, ABOUT, ab || "has to do with", ba || "has to do with", game); made++;
    }
  }
  if (missing.size) throw new Error("data/found-ties.txt names what is not there: " + [...missing].join("; "));
  source = "game"; console.log("looked up by hand", made, "of them in place of less", better);
}

/* Loot: what a boss drops, what a quest hands out, and the currency that falls. Not what only a vendor, a recipe or a bench gives */
{
  const db = openDb(), all = (s, ...x) => db.prepare(s).all(...x), loot = nodes.find(n => n.name === "Loot" && n.cat === "term"); if (!loot) throw new Error("no page for Loot");
  const at = new Map(), key = (cat, name) => cat + "|" + name.toLowerCase(), put = n => at.set(key(n.cat, n.name), [...(at.get(key(n.cat, n.name)) || []), n]); nodes.forEach(put);
  const had = new Set(links.flatMap(l => l.b === loot ? [l.a] : l.a === loot ? [l.b] : [])), made = { dropped: 0, given: 0, falls: 0 };
  const take = (n, how, ab, ba, g, from) => { if (!n || had.has(n) || /^(?:Runeforged|Runemastered|Synthesised|Foulborn) /.test(n.name)) return; had.add(n); source = from; link(n, loot, FACT, ab, ba, g); made[how]++; };
  for (const l of links.slice()) if (l.type === 3 && l.ab === "drops") take(l.b, "dropped", "is dropped as", "includes the drop", l.game, "game");
  const CATS = ["unique", "currency", "mechitem", "skill", "support", "socket", "base", "card"], find = (name, g, cats) => { for (const c of cats) { const n = (at.get(key(c, name)) || []).find(n => n.game === "b" || String(n.game) === g); if (n) return n; const e = entries.find(e => e.cat === c && !e.hidden && e.name.toLowerCase() === name.toLowerCase() && (e.game === "b" || String(e.game) === g)); if (e) { const n = { name: e.name, cat: e.cat, game: String(e.game) }; nodes.push(n); call(n.name, n); put(n); return n; } } return null; };
  for (const r of all("SELECT DISTINCT w.name, w.game FROM wiki_page w JOIN wiki_fact f ON f.page = w.id WHERE w.kind = 'item' AND f.field LIKE 'quest_reward%_type' AND f.value = 'quest'")) take(find(r.name, String(r.game), CATS), "given", "can be handed out as", "includes the reward", String(r.game), "wiki");
  const fact = db.prepare("SELECT value FROM wiki_fact WHERE page = ? AND field = ?"), said = (p, f) => fact.get(p, f)?.value || "";
  for (const p of all("SELECT id, name, game FROM wiki_page WHERE kind = 'item' AND sort = 'StackableCurrency' AND gone = 0 ORDER BY id")) {
    const how = said(p.id, "drop_text"); if (said(p.id, "drop_enabled") === "false" || said(p.id, "is_drop_restricted") === "true" && !/\b(?:drops?|dropped|chests?|monsters?|boss(?:es)?|encounters?)\b/i.test(how)) continue;
    take(find(p.name, String(p.game), ["currency"]), "falls", "drops as", "includes the currency", String(p.game), "wiki");
  }
  // The second game's quests have their rewards in the text of the page only: "Level 5 Uncut Skill Gem, 200 Gold". The names in it, the longest first
  const things = entries.filter(e => ["currency", "mechitem", "base", "socket", "support", "skill"].includes(e.cat) && e.game !== "1" && !e.hidden).sort((a, b) => b.name.length - a.name.length), handed = new Set();
  for (const r of all("SELECT w.name, x.text FROM wiki_page w JOIN wiki_text x ON x.page = w.id WHERE w.kind = 'quest' AND w.game = 2 AND x.part IN ('Reward', 'Rewards') ORDER BY w.name")) {
    let text = " " + r.text.replace(/\([^)]*(?:increased|Grants|applies)[^)]*\)/g, " ").replace(/(?:bringing|Recreate) the [^:]*?(?: to |:)/g, " ").replace(/\s+/g, " ") + " "; const quest = nodes.find(n => n.cat === "quest" && n.name === r.name && n.game !== "1");
    for (const e of things) { const i = text.indexOf(e.name); if (i < 0 || /[A-Za-z]/.test(text[i - 1] + text[i + e.name.length])) continue; text = text.split(e.name).join(" "); const n = find(e.name, "2", [e.cat]); take(n, "given", "can be handed out as", "includes the reward", "2", "wiki"); source = "wiki"; const k = r.name + ": " + e.name; if (quest && !handed.has(k)) link(quest, n, ABOUT, "is repaid with", "is what you get for", "2"); handed.add(k); }
  }
  db.close(); source = "game"; console.log("loot", made, handed.size + " rewards in the second game's quests");
}

/* The passives next to each other on the tree. The generator has these from the tree itself */
const BESIDE = 33;
{
  const by = new Map(); for (const n of nodes) if (n.cat === "notable" || n.cat === "keystone") by.set(n.name, [...(by.get(n.name) || []), n]);
  const find = (name, g) => (by.get(name) || []).find(n => n.game === "b" || String(n.game) === g), had = new Set(); let made = 0;
  for (const row of window.NOE_TREE.split(";")) {
    const g = row[0], l = row.slice(row.indexOf(":") + 1).split("|").map(x => x.split("/"));
    const nearOf = x => x[2].split(".").filter(Boolean).map(i => parseInt(i, 36));      // each has its nearest few; one beside twenty others keeps those it is nearest to as well
    for (const [at, x] of l.entries()) for (const [far, i] of nearOf(x).entries()) { if (far > 1 && !nearOf(l[i]).includes(at)) continue; const name = x[0], a = find(name, g), b = find(l[i][0], g), k = [name, l[i][0]].sort().join("|") + g; if (!a || !b || a === b || had.has(k)) continue; had.add(k); link(a, b, BESIDE, "is beside", "is beside", g); made++; }
  }
  console.log("beside each other on the tree", made);
}

/* ---------- write ---------- */
const css = readFileSync(new URL("css/style.css", root), "utf8"), colour = c => (new RegExp("--c-" + c + ":\\s*(#[0-9a-f]+)", "i").exec(css) || [, "#9aa3ad"])[1];
const LABEL = { event: "Event Ascendancy", faction: "Group", boss: "Character", god: "God", card: "Divination Card", mechitem: "Key", place: "Place", act: "Act", quest: "Quest", stat: "Stat", term: "Concept", meta: "Meme", habit: "Player Habit" };      // the rest as the generator says it
// The generator files the gods you fight under bosses. Here a god is a god
const GODS = /^(Kitava|Innocence|Sin|Solaris|Lunaris|Arakaali|Garukhan|Gruthkul|Ryslatha|Shakari|Tsoagoth|Tukohama)(,|$)/;
for (const n of nodes) if (n.cat === "boss" && GODS.test(n.name)) { n.was = "boss"; n.cat = "god"; }
// The memes among the players' own words have a page (data/memes.txt), joined to what the joke is on and to the memes beside it. No dot, and no way between two others leads through one
const MEME = 34, jokes = (() => { const db = openDb(), l = db.prepare("SELECT DISTINCT name, field, value FROM fact WHERE kind = 'meta' AND field IN ('about', 'beside')").all(), sort = db.prepare("SELECT DISTINCT name, value FROM fact WHERE kind = 'meta' AND field = 'sort' AND value IN ('Meme', 'Player Habit')").all(), said = db.prepare("SELECT name, value FROM fact WHERE kind = 'meta' AND field = 'said'").all(); db.close(); return { ties: l, memes: new Map(sort.map(r => [r.name, { sort: r.value, said: (said.find(x => x.name === r.name) || {}).value }])) }; })(), memes = jokes.memes;
const pageAs = n => (n.cat === "meta" && memes.get(n.name).sort === "Player Habit" ? { ...n, cat: "habit", was: "meta" } : n);      // Stalling is no joke, but what players do
{
  const LAST = ["mtx", "writing", "card", "prefix", "suffix"], joined = new Set(links.flatMap(l => [l.a, l.b])), made = new Map(), fits = (n, g) => g === "b" || n.game === "b" || String(n.game) === g;
  const meme = name => { if (made.has(name)) return made.get(name); const e = entries.find(e => e.cat === "meta" && e.name === name); if (!e) throw new Error(`memes.txt: ${name} is not in the list`); const n = pageAs({ name: e.name, cat: "meta", game: String(e.game) }); nodes.push(n); newly.add(n); made.set(name, n); return n; };
  const page = (name, g) => { const by = l => l.filter(n => n.name === name && fits(n, g) && !["meta", "habit", "quote", "concept", "own", "build"].includes(n.cat)).sort((a, b) => (b.cat === "league") - (a.cat === "league") || LAST.includes(a.cat) - LAST.includes(b.cat))[0]; const had = by([...joined]) || by(nodes); if (had) return had; const e = by(entries.filter(e => !e.hidden)); if (!e) throw new Error(`memes.txt: no page is called ${name}`); const n = { name: e.name, cat: e.cat, game: String(e.game) }; nodes.push(n); newly.add(n); return n; };
  for (const t of jokes.ties) { const a = meme(t.name), b = t.field === "beside" ? meme(t.value) : page(t.value, a.game); link(a, b, MEME, t.field === "beside" ? "goes with" : a.cat === "habit" ? "is about" : "is a joke about", t.field === "beside" ? "goes with" : a.cat === "habit" ? "comes up in" : "is joked about in", a.game === "b" ? b.game : a.game); }
  console.log("memes", made.size, "joined, of", memes.size);
}

// First the names that are joined to something: those are on the page from the start. Then every other name in our data, so that nothing from the game is missing from the search
const tied = new Set(links.flatMap(l => [l.a, l.b])), bare = n => (isPerson(n) || n.cat === "monster" || n.cat === "beast" ? "who" : n.cat) + n.name.replace(/^The /, "").toLowerCase(), there = new Set([...tied].map(bare)), known = new Set([...tied, ...nodes].filter(isPerson).flatMap(n => [n.short, n.also, n.name.includes(", ") ? n.name.split(", ")[0] : ""]).filter(Boolean).map(w => w.replace(/^The /, "").toLowerCase())), names = new Set([...tied].filter(n => !newly.has(n)).map(n => n.name.toLowerCase()));
const OURS_NOT_GAME = new Set(["quote", "concept", "meta", "build", "own"]), LOOSE = new Set(["mechanic", "ailment", "mechitem", "socket", "expansion", "viscera"]), others = new Map();
const noPage = n => OURS_NOT_GAME.has(n.cat) && !(n.cat === "meta" && memes.has(n.name));
const tiedAs = new Map([...tied].map(n => [n.cat + "|" + n.name, n]));      // Momentum is a gem of both games, though only one of them ties it to something
for (const e of entries) { const n = tiedAs.get(e.cat + "|" + e.name); if (n && n.game !== e.game) n.game = "b"; }
for (const e of [...nodes, ...entries]) {
  const n = !noPage(e) && e.cat === "meta" ? pageAs(e) : e;
  if (tied.has(n) || STATS.get(n.name) === n.cat || noPage(n) || n.cat === "faction" || there.has(bare(n)) || isPerson(n) && known.has(n.name.replace(/^The /, "").toLowerCase()) || LOOSE.has(n.cat) && names.has(n.name.toLowerCase())) continue;      // Breach the mechanic is Breach the league's page
  const k = bare(n), had = others.get(k); if (!had) others.set(k, n.links && !nodes.includes(n) ? { name: n.name, cat: n.cat, game: n.game } : n); else if (had.game !== n.game) had.game = "b";
}
const rest = [...others.values()].map((n, i) => [n, i]).sort(([a, i], [b, j]) => a.cat.localeCompare(b.cat) || String(a.game).localeCompare(String(b.game)) || i - j).map(x => x[0]), first = nodes.filter(n => tied.has(n)), shown = [...first, ...rest], at = new Map(shown.map((n, i) => [n, i])), cats = [...new Set(first.map(n => n.cat))], G = g => (g === "b" ? 0 : +g);
// What the generator calls it, where that is not simply its kind and name: "" is not in its list, "own" goes in as a word of your own
// A quest the generator has under another kind (The Storm Blade is an item) goes by that
const inNames = n => { const bare = s => s.replace(/^The /, "").toLowerCase(), l = entries.filter(e => bare(e.name) === bare(n.name) && !["quote", "prefix", "suffix"].includes(e.cat)), e = l.find(e => e.cat === "quest") || l[0]; return [e ? e.cat + ":" + slug(e.name) : ""]; };
const pick = n => (n.as ? [n.as] : n.cat === "quest" ? inNames(n) : n.own ? [/ /.test(n.name) ? "" : "own:" + n.name] : n.was ? [n.was + ":" + slug(n.name)] : n.name === "Mora" ? ["own:Mora"] : []), slug = s => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const MONSTER = "#eeabab";      // a pale rose: the generator's red for monsters is all but the characters'
const GROUP = "#82b96c";
const KEY = "#6f9ccb";      // the generator has keys in the grey of places
const GOD = "#b49be8";      // the generator's orange for gods is too near the uniques' when both are dots
const places = [...says].filter(([n, l]) => at.has(n)).map(([n, l]) => { const two = new Set(l.map(x => x[2])).size > 1; return [at.get(n), l.map(([act, text, g]) => [two ? "PoE" + g + " " + act : act, text])]; });
const words = shown.filter(n => ideaWords.has(n)).map(n => [at.get(n), ...ideaWords.get(n)]);
const data = { words: words.filter(([i]) => i < first.length), places: places.filter(([i]) => i < first.length), cats: cats.map(c => [LABEL[c] || CATS[c] || c, c === "god" ? GOD : c === "monster" ? MONSTER : c === "faction" ? GROUP : c === "mechitem" ? KEY : colour(c === "act" ? "place" : c === "quest" ? "notable" : c === "stat" ? "mechanic" : c === "event" ? "class" : c === "habit" ? "meta" : c), isPerson({ cat: c }) || c === "faction" || c === "class" || c === "event" || c === "monster" ? 1 : 0, c]), nodes: first.map(n => [n.name, cats.indexOf(n.cat), G(n.game), ...pick(n)]), links: links.map(l => [at.get(l.a), at.get(l.b), l.type, l.ab, l.ba, G(l.game), l.proof === undefined ? -1 : l.proof]), lines, also: first.filter(n => n.also || n.short && !n.name.toLowerCase().includes(n.short.toLowerCase())).map(n => [at.get(n), n.also || n.short]) };
// The same connections for the generator, so that what is added here once is in the names as well: [who, who, kind, how it reads from either side, game]
{
  const AFTERWARDS = new Set([ACT, STEP, QUEST, AFTER, KNOWN, RECIPE, GENERAL, ABOUT, STAT, FACT, CLOSE, AGAINST, BESIDE, MEME]), db = openDb("graph"), id = new Map(shown.map((n, i) => [n, i])), ids = new Map(), says = new Map(), num = (m, k) => { if (!m.has(k)) m.set(k, m.size); return m.get(k); };
  const call = n => [n.was || n.cat, n.name, ...(n.short ? [n.short] : [])].join("|");
  put(db, "page", shown.map((n, i) => ({ id: i, kind: n.cat, name: n.name, game: n.game, also: n.also || null, listed: i < first.length ? 1 : 0, called: call(n) })));
  // The whole speech each line is from: by the same speaker, or the item's text
  const speeches = new Map(); for (const r of db.prepare("SELECT id, who, text FROM line").all()) for (const w of r.who.split("|")) { const k = plain(w.replace(/^From /, "")); if (!speeches.has(k)) speeches.set(k, []); speeches.get(k).push([r.id, plain(r.text)]); }
  const wholeOf = lines.map(([text, by]) => { const k = plain(text.replace(/\n\s*[-\u2013\u2014][^\n]*$/, "")), w = plain(by || ""), look = l => (l || []).find(([, t]) => t.includes(k))?.[0]; return look(speeches.get(w)) ?? look([...speeches].filter(([n]) => w.length > 2 && n.length > 2 && (n.startsWith(w) || w.startsWith(n))).flatMap(([, l]) => l)) ?? null; });
  console.log("lines with their whole speech", wholeOf.filter(x => x !== null).length, "of", lines.length);
  put(db, "tie", links.map(l => ({ a: id.get(l.a), b: id.get(l.b), type: l.type, does: l.ab, done: l.ba, game: l.game, line: l.proof === undefined ? null : lines[l.proof][0], said_by: l.proof === undefined ? null : lines[l.proof][1] ?? null, whole: l.proof === undefined ? null : wholeOf[l.proof], in_names: AFTERWARDS.has(l.type) ? 0 : 1, source: l.source })));
  put(db, "concept", general.map(([name, words, , far, kind, up]) => ({ name, part_of: [].concat(up || []).join("|") || null, words: JSON.stringify(words), creature: kind || null, far })));
  put(db, "in_concept", general.flatMap(([concept, , l]) => l.map(n => ({ concept, page: id.get(n) }))));
  const rows = db.prepare("SELECT a.called AS a, b.called AS b, type, does, done, tie.game FROM tie JOIN page a ON a.id = tie.a JOIN page b ON b.id = tie.b WHERE in_names = 1 ORDER BY tie.id").all().map(r => [num(ids, r.a), num(ids, r.b), r.type, num(says, r.does + "|" + r.done), r.game === "b" ? 0 : r.game].join());
  const within = db.prepare("SELECT called FROM in_concept JOIN page ON page.id = page WHERE concept = ? ORDER BY in_concept.rowid");
  const concepts = db.prepare("SELECT * FROM concept ORDER BY rowid").all().map(c => [c.name, JSON.parse(c.words), within.all(c.name).map(r => num(ids, r.called)).join(), c.far, c.creature || "", c.part_of ? c.part_of.split("|") : []]);
  // All the rest of what a page lists, such as the passives of the Skill Tree: many to one, so by the one: "one,game,kind,says:the many", each as how far it is on in the generator's own list
  const OTHERS = new Set([QUEST, KNOWN, RECIPE, ABOUT, STAT, FACT, CLOSE, AGAINST, MEME]), byCall = new Map(), sets = new Map(); entries.forEach((e, i) => { if (e.hidden || e.cat === "quote") return; for (const k of [e.cat + "|" + e.name.toLowerCase(), ...(isPerson(e) ? ["who|" + e.name.split(",")[0].toLowerCase()] : [])]) byCall.set(k, [...(byCall.get(k) || []), i]); });
  const entryOf = (n, g) => { const l = n.as ? entries.map((e, i) => i).filter(i => entries[i].cat === "concept" && "concept:" + slugOf(entries[i].name) === n.as) : [(n.was || n.cat) + "|" + n.name.toLowerCase(), n.cat === "term" ? "concept|" + n.name.toLowerCase() : n.cat === "stat" ? "mechanic|" + n.name.toLowerCase() : "", ...(isPerson(n) ? ["who|" + n.name.split(",")[0].toLowerCase()] : [])].map(k => byCall.get(k)).find(Boolean) || []; return l.find(i => entries[i].game === "b" || String(entries[i].game) === g); }, seenAs = new Map(), at1 = (n, g) => { const k = (id.get(n) ?? n.name) + "|" + g; if (!seenAs.has(k)) seenAs.set(k, entryOf(n, g)); return seenAs.get(k); };
  for (const l of links) if (OTHERS.has(l.type) || l.type === GENERAL && l.b.as) {      // what has to do with ghosts is for whoever picks Ghost
    const two = (l.game === "b" ? ["1", "2"] : [String(l.game)]).map(g => [g, at1(l.a, g), at1(l.b, g)]).filter(([, a, b]) => a !== undefined && b !== undefined && a !== b), same = two.length === 2 && two[0][1] === two[1][1] && two[0][2] === two[1][2];
    for (const [g, a, b] of same ? [["0", two[0][1], two[0][2]]] : two) { const k = [b, g, l.type, num(says, l.ab + "|" + l.ba)].join(); (sets.get(k) || sets.set(k, new Set()).get(k)).add(a); }
  }
  const more = [...sets].map(([k, l]) => { let was = 0; return k + ":" + [...l].sort((a, b) => a - b).map(i => { const d = i - was; was = i; return d.toString(36); }).join(" "); });
  console.log({ moreForNames: [...sets.values()].reduce((n, l) => n + l.size, 0) });
  db.close();
  writeFileSync(new URL("js/ties.js", root), "// Made by tools/build-graph.mjs. Names (c) Grinding Gear Games\nwindow.NOE_TIES = " + JSON.stringify({ names: [...ids.keys()], says: [...says.keys()], ties: rows.join(";"), general: concepts, list: listMark(), more: more.join(";") }).replace(/</g, "\\u003c").replace(/","/g, '",\n"') + ";\n");
  console.log({ tiesForNames: rows.length });
}
// Who says a line, and who is named in it, so the page can link them. A lone first or last name counts when only one person has it
{
  const many = first.map(() => 0), byWord = new Map(), whole = new Map(); for (const l of data.links) { many[l[0]]++; many[l[1]]++; }
  const best = (map, k, i) => { const j = map.get(k); if (j === undefined || many[i] > many[j]) map.set(k, i); };
  const TITLES = /^(Third|Fourth|Fiend|Flame|Royal|The|Of|And|Lady|Lord|King|Queen|High|Templar|General|Admiral|Captain|Brother|Sister|Inquisitor|Black|Great|Uber|Doctor|Father|Mother|Daughter|Son|Book|Prime|Forest|Wildwood|Core|Many|Chimeral|Archbishop|Elder|Sun|Moon|Beast|Knight|Warlord|Old|Lost|First|Last|Blood|Champion|Guardian|Nightmare|Incarnation|Spirit|Avatar|Arbiter|Vessel|Count|Legion|Master|Hand|Heart|Immortal|Order|Citizen|Unbreakable|Titan|Druids?|Knights|Broken|Circle|Vaal|Caeserius|Purity|Scourge|Divinity|Fire|Coven|Sword|Blind|Grove|Miller|Rust|Demon|Depraved|Gemling|.*'s)$/;
  const PLACES = /^(Lioneye's Watch|The Twilight Strand|Highgate|Overseer's Tower|Kingsmarch|Oriath|Sarn|Theopolis|Ogham|Keth|Axiom Prison|The Halani Gates|Arastas|The Grelwood|Prisoner's Gate|The Rogue Harbour|Utzaal|Aggorat|The Sceptre of God)$/;
  first.forEach((n, i) => {
    if (n.cat === "place" && PLACES.test(n.name)) { best(whole, n.name, i); if (/^The /.test(n.name)) best(whole, "the" + n.name.slice(3), i); }
    if (!isPerson(n) && n.cat !== "faction") return;
    const short = n.name.split(", ")[0]; best(whole, short, i); if (/^The /.test(short)) { best(whole, "the" + short.slice(3), i); if (short.length > 9) best(whole, short.slice(4), i); }
    if (isPerson(n)) for (const w of short.split(" ")) if (w.length > 3 && /^[A-Z]/.test(w) && !TITLES.test(w)) { if (!byWord.has(w)) byWord.set(w, new Set()); byWord.get(w).add(short); }
  });
  for (const [w, l] of byWord) if (l.size === 1 && !whole.has(w)) whole.set(w, whole.get([...l][0]));
  for (const w of ["Third", "Fourth"]) whole.set("Cadigan the " + w, whole.get("King Cadigan the " + w));
  for (const w of ["Triskelion Flame", "Verisium", "Kalguur", "Middengard"]) whole.set(w, first.findIndex(n => n.name === w));
  const NOT = /^(Fidelity|Chaos|Decay|Tangle)$/, keys = [...whole.keys()].filter(k => !NOT.test(k)).sort((a, b) => b.length - a.length), rx = new RegExp("\\b(" + keys.map(k => k.replace(/[^\w ']/g, "\\$&")).join("|") + ")\\b", "g");
  const trickster = first.findIndex(n => n.name.startsWith("Tangmazu,")); whole.set("Tekaru", trickster);
  for (const l of data.lines) { const by = /^(The Raven|Strange Voice)$/.test(l[1]) ? trickster : whole.get(l[1]) ?? whole.get(l[1].split(", ")[0]) ?? first.findIndex(n => n.name === l[1]), named = [...l[0].matchAll(rx)].map(m => [m.index, m[0].length, whole.get(m[0])]); l.push(by, named); }
}
// Endgame maps stay off the map of names: hundreds of dots that each lead to one boss
const onWay = new Set([...links.filter(l => l.type === ACT).map(l => at.get(l.a)), ...links.filter(l => l.type === MEET && l.ab === "is found in").map(l => at.get(l.b))]);
// What the trickster says and whom he fools joins names from all over, so it doesn't shape the regions
// Nor does where an item of PoE1 comes from, which the wiki knows for a thousand of them: it ties half the leagues together
const sources = new Set(links.flatMap((l, i) => (l.source === "wiki" && String(l.game) === "1" ? [data.links[i]] : [])));
const offMap = i => data.cats[data.nodes[i][1]][3] === "class" || /^(act|quest|league|event)$/.test(data.cats[data.nodes[i][1]][3]);
const shapes = data.links.filter(l => !sources.has(l) && l[2] !== KNOWN && l[2] !== RECIPE && l[2] !== GENERAL && l[2] !== ABOUT && l[2] !== STAT && l[2] !== FACT && l[2] !== BESIDE && l[2] !== MEME && l[2] !== CLOSE && l[2] !== AGAINST && l[2] !== WORKS && l[2] !== WROTE && l[2] !== TELLS && (l[2] !== MEET || onWay.has(l[1])) && !(/^(fooled|is a disguise of|warns you about|wants to hire|does not trust|scorns|is from|is on)$/.test(l[3]) || l[6] >= 0 && (lines[l[6]][1] === "Strange Voice" || /\bTekaru\b/.test(lines[l[6]][0]))));
// The people ties left out above still tell that a name has a story: Tarkleigh scorns Hailrake
const drawn = new Set(shapes), stories = data.links.filter(l => l[2] === 0 && l[6] >= 0 && !drawn.has(l) && !offMap(l[0]) && !offMap(l[1]));
const leagueOf = new Map(data.links.filter(l => data.cats[data.nodes[l[1]][1]][3] === "league").map(l => [l[0], l[1]]));
data.map = await layOut(data.nodes, shapes, offMap, stories, leagueOf, data.links);
// What the people in the towns say of a quest, a person or a place: a file of its own, which the page asks for when a name is opened
{
  const key = s => s.toLowerCase().replace(/^the /, "").replace(/[^a-z0-9]/g, ""), talk = {}; let n = 0;
  // What a talk is about, where its title is only a code
  const ABOUT = [[/^AlvaOnDelirium$/, "Delirium"], [/^AlvaOnCollectingDeliSplinter$|^AlvaDreamSequence/, "Simulacrum Splinter"], [/^AlvaOnFindDistilledEmotion$/, "Liquid Emotions"], [/^AlvaOn(First)?Simulacrum/, "Simulacrum"], [/^AlvaOnUnidentifiedRuins$/, "Tangmazu, the Raven Trickster"], [/^(Tujen|Freya)_Wild_FreyaTrapped/, "Freya Hartlin"], [/^G4CaptainOnG4_2_1$/, "Kedge Bay"]];
  const about = t => { const a = ABOUT.find(([re]) => re.test(t)); return a && at.get(shown.find(n => n.name === a[1])); };
  for (const g of ["1", "2"]) {
    const by = new Map(), had = new Set(), put = (w, n) => { if (!by.has(key(w))) by.set(key(w), n); };
    for (const [k, q] of quests) if (k[0] === g) put(q.name, at.get(q));
    const story = new Set(links.filter(l => l.type === ACT && l.b.game === g).map(l => l.a));      // The Wetlands you go through, not the map
    for (const n of [...story, ...shown]) if (n.cat === "place" ? story.has(n) || n.game === "b" && !everywhere.has(n.name) || n.game === g && !everywhere.has(n.name) : (n.game === g || n.game === "b") && (isPerson(n) || n.cat === "faction")) { const short = n.name.split(", ")[0], main = isPerson(n) && who(short); put(short, at.get(main && at.has(main) ? main : n)); if (n.short) put(n.short, at.get(n)); }
    const ofKrillson = g === "1" ? JSON.parse(readFileSync(new URL("raw/repoe1-npc.json", import.meta.url), "utf8")).filter(x => /\bKrillson\b/.test(x.text) && x.npcs[0] !== "Krillson").map(x => ({ topic: "Krillson", who: x.npcs[0], text: x.text })) : [];
    const topicOf = r => (/^Krillson/.test(r.who) ? (/^(_|Introduction|Claim)/.test(r.topic) ? QUEST_NAME : r.topic.replace(/^FishChat|, Master Cartographer$/g, "")) : r.topic);
    for (const r of [...placesOf(g, "talk").map(r => ({ ...r, topic: topicOf(r) })), ...ofKrillson, ...copied(g).map(x => ({ topic: x.topic, who: x.npcs[0], text: x.text }))]) { const q = (g === "2" ? about(r.topic) : undefined) ?? by.get(key(r.topic)), text = r.text.replace(/[{}]/g, "").trim(); if (q === undefined || !text || /\bDNT\b/.test(text) || had.has(q + text)) continue; had.add(q + text); const w = who(r.who); (talk[q] ||= []).push([at.has(w) ? at.get(w) : -1, r.who, text, +g]); n++; }
  }
  // An item's own text, where no tie shows it already
  const mottos = new Set(flavour.filter(f => f.blood).map(f => f.name));
  const quoted = new Set(links.filter(l => l.type === 1).map(l => l.a)), wrote = {}; for (const n of shown) if ((n.cat === "unique" || n.cat === "card" || mottos.has(n.name)) && !quoted.has(n)) { const l = [...new Map((textOf.get(plain(n.name)) || []).map(f => [f.text, [f.text, +f.game || 0]])).values()]; if (l.length) wrote[at.get(n)] = l; }
  for (const [n, l] of sayWhat) wrote[at.get(n)] = l;
  // What a mastery lets you choose from
  const choices = new Map(Object.values(JSON.parse(readFileSync(new URL("raw/ggg1-tree.json", import.meta.url), "utf8")).nodes).filter(n => n.isMastery && (n.masteryEffects || []).length).map(n => [n.name, n.masteryEffects.map(m => [m.stats.join("\n"), 1])]));
  for (const n of shown) if (n.cat === "notable" && choices.has(n.name)) wrote[at.get(n)] = choices.get(n.name);
  console.log({ flavourTexts: Object.keys(wrote).length });
  writeFileSync(new URL("graph/talk.js", root), "// Made by tools/build-graph.mjs. Dialogue (c) Grinding Gear Games\nwindow.NOE_TALK = " + JSON.stringify(talk).replace(/</g, "\\u003c").replace(/\],\[/g, "],\n[") + ";\nwindow.NOE_FLAVOUR = " + JSON.stringify(wrote).replace(/</g, "\\u003c").replace(/\]\],/g, "]],\n") + ";\n");
  console.log({ quests: quests.size, talkedOf: Object.keys(talk).length, talkLines: n });
}
// What is known of each name, from the fact table: a file of its own as well. values once, then for each page [game, or 0 for both, which fact, its values]
{
  const db = openDb(), SHOWN = ["sort", "origin", "means", "dev", "version", "part", "creature", "rarity", "people", "attribute", "level", "tag", "goes on", "piece", "set", "tree", "land", "act", "league", "since", "removed", "notes", "began"], byName = new Map(), values = [], valueAt = new Map(), of = {};
  const num = v => { if (!valueAt.has(v)) valueAt.set(v, values.push(v) - 1); return valueAt.get(v); };
  for (const r of db.prepare("SELECT * FROM fact ORDER BY rowid").all()) if (SHOWN.includes(r.field)) { const k = r.kind + "|" + r.name; byName.set(k, [...(byName.get(k) || []), r]); if (r.field === "dev" && !shown.some(n => n.name === r.name && n.cat === r.kind)) throw new Error(`dev-lore.txt: no page is called ${r.kind}: ${r.name}`); }
  db.close();
  shown.forEach((n, i) => {
    const l = byName.get((n.cat === "habit" ? "meta" : n.cat) + "|" + n.name), rows = []; if (!l) return;
    for (const f of SHOWN) {
      const its = g => l.filter(r => r.field === f && r.game === g).map(r => r.value), a = its(1), b = its(2), same = a.length && a.slice().sort().join() === b.slice().sort().join();
      if (f === "sort" && [a, b].flat().every(v => v === LABEL[n.cat] || v === CATS[n.cat])) continue;      // the page says so already
      if (same) rows.push([0, SHOWN.indexOf(f), a.map(num)]); else { if (a.length) rows.push([1, SHOWN.indexOf(f), a.map(num)]); if (b.length) rows.push([2, SHOWN.indexOf(f), b.map(num)]); }
    }
    if (rows.length) of[i] = rows.map(([g, f, v]) => [g, f, v.join(" ")].join(",")).join(";");
  });
  const versions = Object.fromEntries(["1", "2"].map(g => [g, Object.fromEntries(placesOf(g, "leagues").map(x => [x.version, x.name]))]));
  writeFileSync(new URL("graph/facts.js", root), "// Made by tools/build-graph.mjs. Game data (c) Grinding Gear Games\nwindow.NOE_KNOWN = " + JSON.stringify({ fields: SHOWN, versions, values, pages: Object.fromEntries(factPages()), of }).replace(/</g, "\\u003c").replace(/","/g, "\",\n\"") + ";\n");
  console.log({ pagesWithFacts: Object.keys(of).length, of: shown.length });
}
// What players shorten, and what else the search box knows a name by: [where, short forms, old names]
const calledToo = [];
{
  const KINDS = ["keystone", "skill", "support", "unique", "mechanic", "class", "stat"], shorts = new Map(), old = new Map((window.NOE_OLD_NAMES || "").split(";").filter(Boolean).map(r => r.split("="))), low = s => s.replace(/^The /, "").toLowerCase(), had = new Set(data.also.map(x => x[0]));
  for (const r of window.NOE_SHORTHAND.split(";")) { const [s, full] = r.replace("~", "").split("="); shorts.set(low(full), [...(shorts.get(low(full)) || []), s]); }
  const saidFor = new Map(window.NOE_ALIASES.split(";").map(r => r.split("=")).map(([n, l]) => [low(n), l]));      // phantom for Ghosts (data/other-names.txt)
  const oldLow = new Map([...old].map(([n, l]) => [low(n), l])), first = new Map(); for (const n of shown) if (KINDS.includes(n.cat)) { const k = low(n.name), x = first.get(k); if (!x || KINDS.indexOf(n.cat) < KINDS.indexOf(x.cat)) first.set(k, n); }
  shown.forEach((n, i) => { const k = low(n.name), s = first.get(k) === n && shorts.get(k), o = [!["quest", "act", "league", "stat", "term", "writing"].includes(n.cat) && oldLow.get(k), n.cat !== "mtx" && n.cat !== "writing" && saidFor.get(k)].filter(Boolean).join("|"); if (n.cat === "meta" || n.cat === "habit") { const w = memes.get(n.name).said; if (w) calledToo.push([i, w, ""]); return; } if (s || o) calledToo.push([i, s ? [...new Set(s)].join(", ") : "", o ? o.replace(/\|/g, " / ") : ""]); });
  data.called = calledToo.filter(x => x[0] < data.nodes.length);
  console.log({ shortForms: calledToo.filter(x => x[1]).length, oldNames: calledToo.filter(x => x[2]).length, both: calledToo.filter(x => had.has(x[0])).length });
}
// Recipes go in short: [game, the oils, "passive:abc;..."]. The page spells them out
// And so does what a name is about and what its facts lead to: [the idea, game, which wording, the names, each as how far it is from the one before]
const SHORT = [ABOUT, STAT, FACT, BESIDE, MEME];
{
  const m = new Map(), says = new Map(); for (const l of data.links) if (SHORT.includes(l[2])) { const w = JSON.stringify([l[2], l[3], l[4]]); if (!says.has(w)) says.set(w, says.size); const k = [l[1], l[5], says.get(w)].join(); if (!m.has(k)) m.set(k, []); m.get(k).push(l[0]); }
  data.says = [...says.keys()].map(w => JSON.parse(w));
  data.about = [...m].map(([k, l]) => { let was = 0; return [...k.split(",").map(Number), l.map(i => { const d = i - was; was = i; return d.toString(36); }).join(" ")]; });
}
// Every name keeps its id for good. The page works out the plain ones itself, so it only gets the others
const exceptIds = {};
{
  const ties = shown.map(() => 0); for (const l of data.links) { ties[l[0]]++; ties[l[1]]++; }
  const rows = readIds(), { ids, changed, fresh, gone } = giveIds(shown.map((n, i) => ({ kind: n.cat, game: G(n.game), name: n.name, ties: ties[i] })), rows), few = l => l.length + (l.length ? ": " + l.slice(0, 12).join(", ") + (l.length > 12 ? " ..." : "") : "");
  shown.forEach((n, i) => { if (ids[i] !== plainId(n.name)) exceptIds[i] = ids[i]; });
  writeIds(rows);
  data.ids = idsFrom(0, first.length);
  console.log({ ids: rows.length, newNames: few(fresh), changedKindOrGame: few(changed), gone: few(gone) });
}
function idsFrom(a, b) { return Object.fromEntries(Object.entries(exceptIds).filter(([i]) => i >= a && i < b)); }
data.links = data.links.filter(l => l[2] !== RECIPE && !SHORT.includes(l[2]));
data.recipes = ["1", "2"].map(g => { const l = recipes.filter(r => r[2] === g), parts = [...new Set(l.flatMap(r => r[1]))]; return [+g, parts.map(o => at.get(o)), l.map(([p, o]) => at.get(p) + ":" + o.map(x => String.fromCharCode(97 + parts.indexOf(x))).join("")).join(";")]; });
// the ties of data.about too, which the page unpacks
data.map.lanes = lanes(data.map, data.links.concat(data.about.flatMap(([to, , , l]) => { let at = 0; return l.split(" ").map(d => [at += parseInt(d, 36), to]); })));
writeFileSync(new URL("graph/data.js", root), "// Made by tools/build-graph.mjs. Names, lines and flavour text (c) Grinding Gear Games\nwindow.NOE_GRAPH = " + JSON.stringify(data).replace(/</g, "\\u003c").replace(/\],\[/g, "],\n[") + ";\n");
// The rest: a list of names for each kind and game, in the same order as here
{
  const MORE = { meta: "Meme", habit: "Player Habit", boss: "Character", god: "God", place: "Place", card: "Divination Card", stat: "Stat" }, groups = [];
  for (const n of rest) { const g = groups[groups.length - 1]; if (g && g[0] === n.cat && g[1] === G(n.game)) g[2].push(n.name); else groups.push([n.cat, G(n.game), [n.name]]); }
  const more = { cats: Object.fromEntries([...new Set(rest.map(n => n.cat))].map(c => [c, [MORE[c] || CATS[c] || LABEL[c], c === "god" ? GOD : c === "monster" ? MONSTER : colour(c === "stat" ? "mechanic" : c === "habit" ? "meta" : c), isPerson({ cat: c }) || c === "monster" || c === "beast" ? 1 : 0]])), groups: groups.map(([c, g, l]) => [c, g, l.join("|")]), words: words.filter(([i]) => i >= first.length), places: places.filter(([i]) => i >= first.length), called: calledToo.filter(x => x[0] >= first.length), picks: rest.filter(n => n.was || n.own).map(n => [at.get(n), ...pick(n)]), ids: idsFrom(first.length, shown.length) };
  if (rest.some(n => n.name.includes("|"))) throw new Error("a name with a | in it");
  writeFileSync(new URL("graph/rest.js", root), "// Made by tools/build-graph.mjs. Names (c) Grinding Gear Games\nwindow.NOE_REST = " + JSON.stringify(more).replace(/</g, "\\u003c").replace(/\],\[/g, "],\n[") + ";\n");
  console.log({ otherNames: rest.length });
}
// The generator links its names to their pages as kind:name. This is for those that go by another name or kind here (Kitava is Kitava, the Insatiable), or have no page: ""
{
  const WHO = ["boss", "god", "monster", "beast"], WHAT = ["mechanic", "faction", "league", "place", "expansion", "mechitem", "base"], low = w => w.replace(/^The /, "").toLowerCase(), count = new Map();
  for (const l of links) for (const n of [l.a, l.b]) count.set(n, (count.get(n) || 0) + 1);
  const byName = new Map(), here = new Set(shown.map(n => n.cat + ":" + slug(n.name))), out = {};
  const plainly = w => low(w).split(", ")[0].replace(/["“].*?["”] /, ""), nearly = (a, b, people) => { const x = plainly(a), y = plainly(b); return x === y || people && x.split(" ")[0] === y.split(" ")[0] && x[0] !== "" && (x.split(" ").length === 1 || y.split(" ").length === 1); };
  for (const n of shown) for (const w of new Set([n.name, n.name.split(", ")[0], ...(n.also || "").split(" / ")].filter(Boolean).map(low))) byName.set(w, [...(byName.get(w) || []), n]);
  for (const e of entries) {
    const key = e.cat + ":" + slug(e.name); if (STATS.get(e.name) === e.cat) { out[key + (e.game === "b" ? "" : ":" + e.game)] = "stat:" + slug(e.name); continue; } if (noPage(e)) continue; if (e.cat === "meta") { out[key] = pageAs(e).cat + ":" + slug(e.name); continue; } if (here.has(key)) continue;
    const kinds = [WHO, WHAT].find(l => l.includes(e.cat)) || [], l = (byName.get(low(e.name)) || []).filter(n => kinds.includes(n.cat) && (isPerson(n) || /^The /.test(n.name) === /^The /.test(e.name)) && (e.game === "b" || n.game === "b" || n.game === e.game)).sort((a, b) => (count.get(b) || 0) - (count.get(a) || 0));      // the page with the most to read
    // Nothing by that very name: The Dreadnought is Dreadnought here, Alira is Alira Darktongue, Lussi "Rotmother" Roth is Lussi. Only when a single page can be meant
    const loose = l.length ? [] : shown.filter(n => kinds.includes(n.cat) && (n.cat === e.cat || kinds === WHO) && (e.game === "b" || n.game === "b" || n.game === e.game) && nearly(e.name, n.name, kinds === WHO)), to = l[0] || (loose.length === 1 ? loose[0] : null);
    out[key + (e.game === "b" ? "" : ":" + e.game)] = to ? to.cat + ":" + slug(to.name) : "";
  }
  for (const n of shown) if (n.as) out[n.as] = "term:" + slug(n.name);
  writeFileSync(new URL("js/graph-names.js", root), "// Made by tools/build-graph.mjs: where a name's page on the graph is, when it isn't under its own kind and name\nwindow.NOE_GRAPH_NAMES = " + JSON.stringify(out).replace(/","/g, '",\n"') + ";\n");
}
console.log(execFileSync(process.execPath, [fileURLToPath(new URL("tools/build-stories.mjs", root))], { encoding: "utf8" }).trim());
// What the generator makes of each name, for "Words It Uses": it needs the ties just written, so it starts afresh
console.log(execFileSync(process.execPath, [fileURLToPath(new URL("tools/build-used.mjs", root))], { encoding: "utf8" }).trim());
console.log({ names: first.length, links: links.length, notInOurPlaces: [...unmet].join(", "), types: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31].map(t => links.filter(l => l.type === t).length).join(" "), lines: lines.length, onTheMap: data.map.at.length, noText, noLine, baseless: baseless.join(", "), noBase: nodes.filter(n => n.cat === "unique" && !links.some(l => l.type === BASE && l.a === n)).map(n => n.name).join(", "), noLeagueFor: [...lost].join(", "), notInOurNames: missing.join(", ") });
