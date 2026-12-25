// Something you did not pick says what ties it to your pick, and says the right thing. Never a tie that is not there
const g = require("./load.js"), bad = [], id = (n, c) => g.entries.find(e => e.name === n && (!c || e.cat === c)).id, T0 = Date.now();
for (const [a, b, game, by] of [["Kitava's Thirst", "Svalinn", "1", "triggered skills"], ["The Shaper", "Solstice Vigil", "1", "drops"], ["The Gryphon", "Jade Hatchet", "1", "its base"], ["Jade", "Tukohama", "2", "lore"]]) {
  const t = g.trace(id(a), [id(b)], game); if (!t || t.by !== by || t.to !== id(b)) bad.push(a + " to " + b + ": " + (t && t.by));
}
const olroth = game => (g.trace(id("Olroth, Origin of the Fall"), [id("Svalinn")], game) || {}).by;
if (olroth("2") !== "drops" || olroth("1") === "drops") bad.push("Olroth drops Svalinn in PoE2 only: " + olroth("1") + ", " + olroth("2"));
if (g.trace(id("Svalinn"), [id("Svalinn")], "1") || g.trace(id("Svalinn"), [], "1")) bad.push("tied to itself or to nothing");
// In one game only, by poedb, poe2db and both Paths of Building
for (const [v, l] of [["1", "Lorenzi|Scorch|Sap|Brittle|The Lake of Kalandra"], ["2", "Electrocute|Daze|Pin|Una|Varric|Smithy"], ["b", "Unholy Might|Kosis, The Revelation|Chateau|Ixchel|Lady Dialla|Xopec, Architect of Power"]]) for (const n of l.split("|")) if (!g.entries.some(e => e.name === n && e.game === v && ["ailment", "boss", "place"].includes(e.cat))) bad.push(n + " is not filed under " + v);
// The three djinn are of the Maraketh and came with Mirage; Svalinn came with Settlers of Kalguur, by its full name
for (const n of ["Kelari", "Navira", "Ruzhan"]) if (g.trace(id("Sigil of " + n), [id("Svalinn")], "1")) bad.push(n + " tied to Svalinn");
if ((g.trace(id("Settlers of Kalguur"), [id("Svalinn")], "1") || {}).by !== "Settlers of Kalguur") bad.push("Svalinn's league");
// Each game keeps to its own things, and a unique shield is not called by another shield's name
const entry = new Map(g.entries.map(e => [e.id, e])), sv = entry.get(id("Svalinn")); let strays = 0, others = 0;
for (let i = 0; i < 1600; i++) {
  const game = i % 2 ? "1" : "2", r = g.generate({ game, cls: "any", tone: ["epic", "mixed", "silly"][i % 3], chips: [sv.id], avoid: [] });
  for (const p of r ? r.parts : []) { const x = p.source && !p.kin && entry.get(p.source.id); if (!x || x === sv) continue; if (x.game !== "b" && x.game !== game) strays++; if (x.cat === "base" && x.links.includes("shield") && x.name !== (game === "1" ? "Girded Tower Shield" : "Crucible Tower Shield")) others++; }
}
if (strays > 3 || others > 3) bad.push("other game " + strays + ", other shields " + others);
// A people shared through a quote is named for who signs it, in either game
for (const [n, v, by] of [["Doryani's Prototype", "1", "Dominus"], ["Doryani's Prototype", "2", "Dominus"], ["Void Battery", "1", "Inquisitor Maligaro"]]) { const a = g.entries.find(e => e.name === n && e.cat === "unique"), c = g.entries.find(e => e.name === "Templar" && e.cat === "class"), r = g.trace(a.id, [c.id], v); if (!r || r.by !== by) bad.push(n + " to Templar by " + (r && r.by)); }
// Said only of the one it is true of: Vaal Oversoul does not speak for Atziri, Doedre's Cesspool is not Doedre, a Monk's Staff is a Quarterstaff, and a unique mentions only whom its text names
for (const [a, ac, b, bc, v, no] of [["Atziri's Step", "unique", "Vaal Oversoul", "boss", "1", "quotes"], ["Roth's Reach", "unique", "The Black Star", "boss", "1", "quotes"], ["Headhunter", "unique", "Kaom", "boss", "1", "quotes"], ["Belly of the Beast", "unique", "Malachai", "boss", "1", "mentions"], ["Doedre's Cesspool", "place", "Duelist", "class", "1", "spoken of by"], ["Ambrosia, Daughter of Merveil", "boss", "Witch", "class", "1", "defeated by"], ["Staff", "mechanic", "Monk", "class", "2", "carried by"], ["Jade Quarry", "place", "Jade Legacy", "boss", "2", "named after"]]) {
  const x = g.entries.find(e => e.name === a && e.cat === ac), y = g.entries.find(e => e.name === b && e.cat === bc), r = x && y && g.trace(x.id, [y.id], v);
  if (!x || !y) bad.push("not there: " + a + ", " + b); else if (r && r.say === no) bad.push(a + " " + no + " " + b);
}
// A class brings in its own weapons: Ashcaller is a wand, Sacred Flame a sceptre
for (const [a, c, v, want] of [["Ashcaller", "Witch", "2", "wands"], ["Sacred Flame", "Witch", "2", "sceptres"], ["Ashcaller", "Warrior", "2", null]]) { const r = g.trace(id(a, "unique"), [id(c, "class")], v); if (((r && r.by) || null) !== want) bad.push(a + " for a " + c + ": " + (r && r.by)); }
// What is known is said as it is; a theme of our own is called a theme
const find = (n, c) => g.entries.find(e => e.name === n && e.cat === c);
for (const [a, ac, b, bc, v, want] of [["Doryani", "boss", "Atziri", "boss", "1", "serves"], ["Atziri", "boss", "Doryani", "boss", "1", "served by"], ["Kaom's Cache", "mechanic", "Kaom", "boss", "1", "named after"], ["Doryani's Prototype", "unique", "Dominus, High Templar", "boss", "1", "quotes"], ["Spell Echo", "support", "Fireball", "skill", "1", "supports"], ["Poison Trap", "skill", "Hasted", "mechanic", "1", "theme"], ["Admiral's Arrogance", "unique", "Templar", "class", "1", "text"], ["Akoya", "boss", "Kaom", "boss", "1", "slain by"], ["The Halls of the Dead", "place", "Hinekora", "god", "1", "made by"], ["Ignite", "ailment", "Fire", "concept", "1", "caused by"], ["Fire", "concept", "Ignite", "ailment", "2", "which causes"], ["Guardian of the Hydra", "boss", "The Shaper", "boss", "1", "guards"]]) {
  const x = find(a, ac), y = find(b, bc), r = x && y && g.trace(x.id, [y.id], v), got = r && (r.say || (r.theme ? "theme" : r.text ? "text" : r.by));
  if (got !== want) bad.push(a + " to " + b + " says " + got + ", not " + want);
}
for (const [b, c, v, want] of [["Full Ringmail", "Templar", "1", "Strength and Intelligence"], ["Plate Vest", "Templar", "1", "Strength"], ["Scholar's Robe", "Templar", "1", "Intelligence"], ["Full Ringmail", "Marauder", "1", "Strength"], ["Full Ringmail", "Scion", "1", "Strength and Intelligence"]]) { const r = g.trace(find(b, "base").id, [find(c, "class").id], v); if (!r || r.by !== want) bad.push(b + " to " + c + ": " + (r && r.by)); }
for (const [a, ac, c, v, want] of [["Dominus", "boss", "Shadow", "1", "who exiled"], ["Count Geonor", "boss", "Huntress", "2", "who condemned"], ["Count Geonor", "boss", "Monk", "2", "who condemned"], ["Spear", "mechanic", "Huntress", "2", "carried by"], ["Brutus", "boss", "Shadow", "1", "defeated by"], ["Kaom", "boss", "Shadow", "1", "spoken of by"], ["Theopolis", "place", "Ranger", "1", "Oriath"], ["Cauldron", "concept", "Witch", "1", "suits"], ["Cauldron", "mechanic", "Witch", "1", "suits"]]) {
  const x = find(a, ac); if (!x) { if (a !== "Cauldron") bad.push(a + " is missing"); continue; }
  const r = g.trace(x.id, [find(c, "class").id], v), got = r && (r.say || r.by); if (got !== want) bad.push(a + " to " + c + " says " + got + ", not " + want);
}
if (/2 huntress:[^;]*Alva/.test(window.NOE_BEATEN)) bad.push("nobody defeats Alva");
const l = g.entries.filter(e => ["unique", "skill", "keystone", "boss", "support", "base", "notable"].includes(e.cat));
let n = 0, out = 0, tied = 0, slow = 0;
while (Date.now() - T0 < 20000 || out < 200 && Date.now() - T0 < 70000) {      // on a busy computer it takes longer to have enough to judge by
  const e = l[n * 7919 % l.length], game = e.game === "b" ? "1" : e.game, r = g.generate({ game, cls: "any", tone: ["epic", "mixed", "silly"][n++ % 3], chips: [e.id], avoid: [] });
  for (const p of r ? r.parts : []) if (p.source && p.source.id !== e.id && !["quote", "prefix"].includes(p.source.cat)) {
    const t0 = performance.now(), t = g.trace(p.source.id, [e.id], game); slow = Math.max(slow, performance.now() - t0);
    out++; if (t) { tied++; if (!t.by || t.to !== e.id || !/^[A-Za-z&,' -]+$/.test(t.by)) bad.push(r.name + " " + JSON.stringify(t)); }
  }
}
if (tied < out * 0.6) bad.push("only " + tied + " of " + out + " tied");
if (slow > 150) bad.push("slow " + slow.toFixed(0) + " ms");
console.log((bad.length ? "bad " + bad.slice(0, 8).join("; ") : "ok") + " tied " + tied + " of " + out + ", slowest " + slow.toFixed(0) + " ms");
