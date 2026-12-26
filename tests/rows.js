// The other kinds follow their tables too: what a thing is comes first, what goes with it next, attributes and colours last
const g = require("./load.js"), bad = [], out = [];
const LAST = { skill: ["attribute", "colour"], support: ["attribute", "colour", "other"], boss: ["area", "drops", "other"], god: ["area", "drops", "other"], notable: ["attribute", "colour"], keystone: ["attribute", "colour"], base: ["attribute", "defence", "colour"], currency: ["other"], socket: ["other"], mechitem: ["other"], league: ["mechanics", "rewards", "area"] };
const MID = { skill: ["damage", "users", "weapon", "support"], support: ["fits"], boss: ["lines", "allies"], god: ["lines", "allies"], notable: ["ascendancy", "near"], keystone: ["ascendancy", "near"], base: ["kind", "uniques"], currency: ["maker", "related"], socket: ["maker", "related"], mechitem: ["maker", "related"], league: ["people"] };
for (let i = 0; i < 20; i++) g.generate({ game: "12"[i % 2], cls: "any", tone: "mixed", chips: [g.entries.find(e => e.cat === "skill" && e.game === "b").id], avoid: [] });      // the first names build the tables: not part of what is counted
const part = process.argv[2];      // 0 and 1 the kinds, 2 the rest
for (const cat of Object.keys(LAST)) {
  if (part && Object.keys(LAST).indexOf(cat) % 2 !== +part) continue;
  const l = g.entries.filter(e => e.cat === cat && !e.hidden), c = [0, 0, 0], t0 = g.clock(); let n = 0;
  for (let i = 0; n < (cat === "god" ? 1500 : 500) && g.clock() - t0 < 30000; i++) {      // so many words, not so many seconds: a busy computer changes nothing
    const e = l[Math.floor(Math.random() * l.length)], game = e.game === "b" ? "12"[i % 2] : e.game, r = g.generate({ game, cls: "any", tone: ["mixed", "epic"][i % 2], chips: [e.id], avoid: [] });
    for (const p of r ? r.parts : []) {
      if (p.kin || !p.source || p.source.id !== e.id) continue;
      const own = e.tokens.some(t => p.word.includes(t.w)) || e.full.includes(p.word), m = own ? null : g.around(e.id, game).filter(x => [x.n, x.a, x.who].some(q => q.includes(p.word))).sort((a, b) => b.weight - a.weight)[0];
      if (!own && !m) continue;
      n++; c[own ? 0 : LAST[cat].includes(m.cell) ? 2 : MID[cat].includes(m.cell) ? 1 : 0]++;
    }
  }
  const pc = c.map(x => Math.round(x / n * 100)); out.push(cat + " " + pc.join("/"));
  if (pc[0] < 45 || !pc[1] || pc[2] > 25) bad.push(cat + " rows " + pc.join("/"));
}
if (part < 2) report();
// Red and blue never make purple: an attribute gives its own colours only
const BLEND = /^(?:Teal|Turquoise|Aquamarine|Mauve|Bronze)$/;      // words only a blend would give; an item can be violet from chaos of its own
const ASC = { templar: "inquisitor", druid: "oracle", shadow: "trickster", duelist: "gladiator" };
const colour = (w, cls, game) => ["strength", "dexterity", "intelligence"].some(b => g.cell({ word: w, source: { id: g.entries.find(e => e.name.toLowerCase() === b).id } }, cls, game, ASC[cls]) === "colour");
for (const [cls, game, own, blend] of [["templar", "1", "Crimson Cobalt", "Violet Purple Mauve"], ["druid", "2", "Crimson Cobalt", "Violet Purple Mauve"], ["shadow", "1", "Emerald Cobalt", "Teal Turquoise Aquamarine"], ["duelist", "1", "Crimson Emerald", "Bronze Gilded"]]) {
  if (!own.split(" ").some(w => colour(w, cls, game))) bad.push(cls + " has no colours of its own");
  for (const w of blend.split(" ")) if (colour(w, cls, game)) bad.push(cls + " " + w);
}
let plain = 0;
for (const e of g.entries.filter(e => e.cat === "base")) { const l = g.around(e.id, e.game === "2" ? "2" : "1"); for (const m of l) if (m.cell === "colour") { plain++; for (const w of m.a) if (BLEND.test(w)) bad.push(e.name + " " + w); } }
if (plain < 200) bad.push("only " + plain + " items with colours");
// A class fights with its own weapon first: more unique talismans for a Druid than staves
const mb = g.entries.find(e => e.name === "Mageblood").id, talismans = /Flesh Poppet|Hysseg|Fury of the King|Spiteful Floret|Surge of the Tide|Amor Mandragora|Ligurium|Talisman/, t1 = g.clock(); let gear = 0, own = 0, flock = 0;
while (gear < 300 && g.clock() - t1 < 40000) for (const p of (g.generate({ game: "2", cls: "druid", asc: "oracle", tone: "epic", chips: [mb], avoid: [] }) || { parts: [] }).parts) if (g.cell(p, "druid", "2", "oracle") === "gear") { gear++; own += talismans.test(p.source.name); flock += /Raven/.test(p.source.name); }
if (gear < 10 || own / gear < 0.5 || flock > own / 4) bad.push("druid gear " + own + " talismans, " + flock + " flock of " + gear);
// Another class's name never joins the one picked (BloodPalShadow for an Oracle), unless it was asked for
const others = /^(?:Shadow|Guardian|Titan|Warden|Witch|Ranger|Slayer|Champion|Templar)s?$/, t3 = g.clock(), shade = g.entries.find(e => e.name === "Shadow" && e.cat === "class").id; let asked = 0;
while (g.clock() - t3 < 6000) for (const [game, cls, asc] of [["2", "druid", "oracle"], ["2", "sorceress", "stormweaver"], ["1", "marauder", "chieftain"]]) { const r = g.generate({ game, cls, asc, tone: "epic", chips: [mb], avoid: [] }); for (const p of r ? r.parts : []) if (others.test(p.word) && p.source && (!/s$/.test(p.word) || (p.source.cat === "class" && ![asc, cls].includes(p.source.name.toLowerCase())))) bad.push(cls + " got " + r.name); }
for (let i = 0; i < 60; i++) { const r = g.generate({ game: "2", cls: "druid", asc: "oracle", tone: "epic", chips: [shade], avoid: [] }); if (r && r.name.includes("Shadow")) asked++; }
if (asked < 20) bad.push("Shadow asked for, seen " + asked + " of 60");
// Words of today stay out of Epic, and no list of ours runs dry
const today = /^(?:Sunscreen|Barbecue|Beachwear|Bulldozer|Racetrack|Gamer|Highway|Pistol|Blazer|Lobby|Waistcoat|Quarantine|Bossfight|Referee|Freezer|Judas|December|Mittens)$/, t4 = g.clock(), things = g.entries.filter(e => !["quote", "mtx"].includes(e.cat));
while (g.clock() - t4 < 5000) { const e = things[Math.floor(Math.random() * things.length)], r = g.generate({ game: e.game === "b" ? "1" : e.game, cls: "any", tone: "epic", chips: [e.id], avoid: [] }); for (const p of r ? r.parts : []) if (today.test(p.word) && !(p.source && p.source.name.includes(p.word))) bad.push("Epic " + r.name); }
for (const [k, l] of Object.entries(window.NOE_THEMES.WORDS)) if (l.length < 7) bad.push(k + " has only " + l.length + " words");
// The same word never comes twice in a roll (TopazDoomedTopazPal): only Vaal repeats, and the echoes and mirrors made for it (GoldForDuskForGold)
const pal = g.ownWord("Pal").id, t2 = g.clock(), STACKED = /(Ruby|Topaz|Gold|Basalt|Bismuth|Jade|Granite|Silver|Sapphire|Amethyst|Diamond)[A-Za-z]*\1/;
while (g.clock() - t2 < 6000) for (const chips of [[mb, pal], [mb]]) { const r = g.generate({ game: "2", cls: "druid", asc: "oracle", tone: "epic", chips, avoid: [] }); if (r && !/^mix-(?:echo|mirror)$/.test(r.template) && STACKED.test(r.name)) bad.push(r.name); }
report();
function report() {
console.log((bad.length ? "FAILED" : "ok    ") + " rows\n       what it is/what goes with it/the rest %: " + out.join(", ") + (bad.length ? "\n       " + [...new Set(bad)].slice(0, 12).join(", ") : ""));
process.exit(bad.length ? 1 : 0);
}
