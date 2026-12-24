// Strongboxes: every kind in its own game, tied to the atlas passives about strongboxes and to whoever it is named after
const g = require("./load.js"), bad = [], id = (n, v, c) => (g.entries.find(e => e.name === n && (e.game === "b" || e.game === v) && (!c || e.cat === c)) || {}).id;
const TIES = [["1", "Augured Cache", "Diviner's Strongbox", "the atlas"], ["1", "Tamper-Proof", "Arcanist's Strongbox", "the atlas"], ["1", "Secrets of the Vaal", "Vaal Vessel", "the atlas"], ["2", "Craftsman's Creed", "Blacksmith's Strongbox", "the atlas"], ["2", "Adversary's Hoard", "Secured Strongbox", "the atlas"],
  ["1", "Kaom", "Kaom's Cache", "lore"], ["1", "Deshret", "Deshret's Storm", "lore"], ["2", "Ixchel", "Ixchel's Torment", "lore"], ["2", "Ventor's Gamble", "Ventor's Contraption", "Ventor"]];
for (const [v, a, b, by] of TIES) for (const [x, y] of [[a, b], [b, a]]) {
  const from = id(x, v, x.endsWith("Torment") ? "mechanic" : undefined), to = id(y, v, y.endsWith("Torment") ? "mechanic" : undefined), t = from !== undefined && to !== undefined && g.trace(from, [to], v);
  if (!t || t.by !== by) bad.push("PoE" + v + " " + x + " to " + y + ": " + (t ? t.by : from === undefined || to === undefined ? "missing" : "none"));
}
const boxes = g.entries.filter(e => e.cat === "mechanic" && /^(?:Strongbox|Unique strongbox)\b/.test(e.desc || "")), seen = {}, show = [];
if (boxes.some(e => e.game === "2" && e.name === "Diviner's Strongbox") || boxes.some(e => e.game === "1" && e.name === "Researcher's Strongbox")) bad.push("a type in the wrong game");
let n = 0, atlas = 0;
for (const e of boxes) for (const v of e.game === "b" ? ["1", "2"] : [e.game]) {
  const names = [];
  for (let i = 0; i < 24; i++) { const r = g.generate({ game: v, cls: "any", tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: [] }); if (!r) { bad.push("no name for " + e.name); continue; } n++; names.push(r.name); if (r.parts.some(p => p.source && /Atlas passive/.test((g.entries.find(x => x.id === p.source.id) || {}).desc || ""))) atlas++; }
  if (new Set(names).size < 20) bad.push(e.name + " only " + new Set(names).size + " different of 24");
  show.push(e.name + " " + v + ": " + names.slice(0, 5).join(" "));
}
if (process.argv[2]) console.log(show.join("\n"));
console.log((bad.length ? "bad " + bad.slice(0, 10).join("; ") : "ok") + " | " + boxes.length + " strongboxes, " + n + " names, " + atlas + " with an atlas passive");
if (bad.length) process.exitCode = 1;
