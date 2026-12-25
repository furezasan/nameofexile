// Atlas passives know their league, mechanic and people by their mods; monsters know where they live; flavour text gives its own lines
const g = require("./load.js"), bad = [], find = (n, c) => g.entries.find(e => e.name === n && e.cat === c && e.game !== "2"), atlas = g.entries.filter(e => e.game !== "2" && /Atlas passive/.test(e.desc || "")), said = atlas.filter(e => g.around(e.id, "1").some(m => m.sign));
if (said.length < 190) bad.push("only " + said.length + " atlas passives with words of their mods");
for (const [n, sign, league, why] of [["Yield Upon Yield", "ore", "Settlers of Kalguur", "ore deposits"], ["Timeless Conflict", "legion", "Legion", "legions"], ["Arbitrary Tenets", "ritual", "Ritual", "rituals"], ["Fellow Hunter", "menagerie", "Bestiary", "beasts"], ["Mystical Woods", "wildwood", "Affliction", "the Wildwood"], ["Torn Veil", "demons", "Beyond", "demons"]]) {
  const e = find(n, "mechanic"), m = e && g.around(e.id, "1").find(m => m.sign === sign);
  if (!m) bad.push(n + " without " + sign); else { if (!e.desc.includes(league)) bad.push(n + ": " + e.desc); if (!m.n.some(w => g.why(e.id, w, "1") === why)) bad.push(n + " says " + m.n.map(w => g.why(e.id, w, "1"))); }
}
// The PoE2 atlas: its own passives, tagged and tied in the same way
const find2 = (n, c) => g.entries.find(e => e.name === n && e.cat === c && e.game !== "1"), atlas2 = g.entries.filter(e => e.game === "2" && /Atlas passive/.test(e.desc || "")), said2 = atlas2.filter(e => g.around(e.id, "2").some(m => m.sign));
if (atlas2.length < 190 || said2.length < 185) bad.push("PoE2 atlas " + said2.length + " of " + atlas2.length);
for (const [n, sign, league] of [["The Lost Architect", "incursion", "Fate of the Vaal"], ["Hour of the Nameless", "ritual", "Ritual"], ["Breeding Program", "breach", "Breach"], ["Lord of the Pit", "abyss", "Abyss"], ["The Quest Continues", "expedition", "Expedition"], ["Curious Spirits", "azmeri", ""], ["Trove Seekers", "jado", ""], ["Light of the Draiocht", "azmeri", ""]]) { const e = find2(n, "mechanic"); if (!e || !g.around(e.id, "2").some(m => m.sign === sign) || !e.desc.includes(league)) bad.push(n + " not " + sign); }
// Every good word of a phrase gets used, not only one of them
const usage = {};
for (const [n, c, v, ws] of [["Settlers of Kalguur", "league", "1", "Settlers Kalguur"], ["Mercenaries of Trarthus", "league", "1", "Mercenaries Trarthus"], ["Conquerors of Wraeclast", "league", "2", "Conquerors Wraeclast"], ["Rise of the Abyssal", "league", "2", "Rise Abyssal"], ["Blood Feud", "mechanic", "1", "Blood Feud"], ["Hour of the Nameless", "mechanic", "2", "Hour Nameless"]]) {
  const e = v === "1" ? find(n, c) : find2(n, c), k = {}; let looks = 0; do { looks++; for (let i = 0; i < 900; i++) { const r = g.generate({ game: v, cls: "any", tone: ["epic", "mixed"][i % 2], chips: [e.id], avoid: [] }); for (const w of ws.split(" ")) if (r && r.name.includes(w)) k[w] = (k[w] || 0) + 1; } } while (looks < 5 && ws.split(" ").some(w => (k[w] || 0) < 18 * looks));      // too few may be chance: a longer look
  for (const w in k) k[w] = Math.round(k[w] / looks);
  usage[n] = ws.split(" ").map(w => k[w] || 0).join("/"); for (const w of ws.split(" ")) if ((k[w] || 0) < 18) bad.push(n + " rarely says " + w);
}
// the ties come up in names, both ways round
const seen = {}; const tied = (what, c, ok) => { const v = c.endsWith("2") ? "2" : "1", e = v === "2" ? find2(what, c.slice(0, -1)) : find(what, c), words = new Set(); let k = 0, ex = "", n = 0; while (n < 900 && (k < 12 || words.size < 2)) { n++; const r = g.generate({ game: v, cls: "any", tone: ["epic", "mixed"][n % 2], chips: [e.id], avoid: [] }), x = r && r.parts.find(p => p.source && p.source.id !== e.id && ok(g.entries.find(y => y.id === p.source.id) || {})); if (x) { k++; ex = r.name; words.add(x.source.id); } } seen[what] = k + " of " + n + " " + ex; if (k < 4 || words.size < 2) bad.push(what + " tied " + k + " times to " + words.size); };
const isAtlas = x => /Atlas passive/.test(x.desc || "");
tied("Yield Upon Yield", "mechanic", x => ["Settlers of Kalguur", "Kingsmarch", "Verisium Infusion"].includes(x.name)); tied("Legion", "league", isAtlas); tied("Settlers of Kalguur", "league", isAtlas); tied("Strongbox", "mechanic", isAtlas); tied("Wellwing", "monster", x => x.cat === "place"); tied("Ziggurat", "place", x => x.cat === "monster");
tied("Fate of the Vaal", "league2", isAtlas); tied("Rise of the Abyssal", "league2", isAtlas); tied("Hilda", "boss2", isAtlas); tied("Breeding Program", "mechanic2", x => x.cat !== "concept");
const lines = new Set(g.entries.filter(e => e.cat === "quote").map(e => e.full.toLowerCase()));
for (const l of ["CloakedInBlood", "InABlazeOfGlory", "BeyondTheVeilOfDeath"]) if (!lines.has(l.toLowerCase())) bad.push("no line " + l);
// The Raven is Tangmazu: found by that name, and what he says goes with him, with Delirium, and with what he says it about
if (!g.search("the raven", "2", 1).some(e => /^Tangmazu/.test(e.name))) bad.push("the raven does not find Tangmazu");
const his = x => x && x.cat === "quote" && /(?:The Raven|Strange Voice) line|Delirium atlas passives/.test(x.desc || ""), taunts = {};
for (const [n, c, v, least, most] of [["Tangmazu, the Raven Trickster", "boss", "2", 32, 180], ["Delirium", "league", "2", 32, 180], ["Delirium", "league", "1", 17, 180], ["Mana", "mechanic", "2", 2, 90], ["Flask", "mechanic", "2", 1, 90]]) {
  const e = (v === "2" ? find2 : find)(n, c), rolls = 400; let k = 0, whole = 0; const same = {};
  for (let i = 0; i < rolls; i++) { const r = e && g.generate({ game: v, cls: "any", tone: "mixed", chips: [e.id], avoid: [] }); if (r && r.template !== "told-line" && lines.has(r.name.toLowerCase())) whole++; if (r && r.parts.some(p => p.source && his(g.entries.find(x => x.id === p.source.id)))) { k++; same[r.name] = (same[r.name] || 0) + 1; } }
  if (whole > 16) bad.push(n + " copies " + whole + " of " + rolls);      // remade, seldom word for word. A phrase as it was said is a kind of its own
  if (Math.max(...Object.values(same), 0) > 4) bad.push(n + " repeats " + JSON.stringify(same));
  // Fewer lines in PoE1, or fewer than expected: a longer look, so chance does not decide
  if (v === "1" || k < least) { for (let i = 0; i < rolls * 3; i++) { const r = g.generate({ game: v, cls: "any", tone: "mixed", chips: [e.id], avoid: [] }); if (r && r.parts.some(p => p.source && his(g.entries.find(x => x.id === p.source.id)))) k++; } k = Math.round(k / 4); }
  taunts[n + " " + v] = k; if (k < least || k > most) bad.push(n + " " + v + " taunts " + k + " of " + rolls);
}
// Any line or name lends its shape, with the pick's own word in it; what comes out is new
const names = new Set(g.entries.filter(e => !["own", "meta", "build", "mtx", "class", "quote"].includes(e.cat) && / /.test(e.name)).map(e => e.full.toLowerCase())), remade = {};
for (const [n, c] of [["Cyclone", "skill"], ["Headhunter", "unique"], ["Fire", null], ["", null]]) {
  const e = n && g.entries.find(x => x.name === n && (c ? x.cat === c : x.cat !== "quote" && x.cat !== "mtx") && x.game !== "1"); let k = 0, whole = 0;
  for (let i = 0; i < 1500; i++) { const r = g.generate({ game: "2", cls: "any", tone: "mixed", chips: e ? [e.id] : [], avoid: [] }); if (!r) continue; const low = r.name.toLowerCase(); if (r.template !== "told-line" && (lines.has(low) || names.has(low))) whole++; if (/^told-re(?:made|shaped)$/.test(r.template)) { k++; if (e && r.tells !== e.id && !r.parts.some(p => p.source && p.source.id === e.id)) bad.push(r.name + " without " + n); } }
  remade[n || "no pick"] = k; if (k < 18) bad.push(n + " remade " + k + " of 1500"); if (whole > 36) bad.push(n + " copies " + whole + " of 1500");
}
for (const l of ["YoureOutOfMana", "ThatFlaskIsEmpty", "TryNotDying", "StillSaneExile"]) if (!lines.has(l.toLowerCase())) bad.push("no taunt " + l);
for (const l of ["InThatMoment", "ThisBlade", "AnArmour", "SheWalkedUponThe"]) if (lines.has(l.toLowerCase())) bad.push("half a line " + l);
console.log((bad.length ? "bad " + bad.slice(0, 10).join("; ") + " | " : "ok ") + "taunts " + JSON.stringify(taunts) + ", remade " + JSON.stringify(remade) + ", " + atlas2.length + " in PoE2, words " + JSON.stringify(usage) + ", " + atlas.length + " atlas passives, " + said.length + " with their mods | " + Object.entries(seen).map(x => x.join(": ")).join(" | "));
