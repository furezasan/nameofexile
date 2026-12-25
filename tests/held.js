// What a page of the graph lists can turn up in names when that page is picked: Skill Tree by its passives, Scarab by the scarabs, Fire by what is tagged with it
const g = require("./load.js"), bad = [];
if (g.listMark() !== window.NOE_TIES.list) bad.push("js/ties.js was made for another list: run tools/build-graph.mjs");
for (const [name, v, kinds, least, cat = "mechanic"] of [["Skill Tree", "1", ["keystone", "notable"], 0.25], ["Skill Tree", "2", ["keystone", "notable"], 0.25], ["Atlas Tree", "1", ["mechanic"], 0.2], ["Scarab", "1", ["mechitem"], 0.25], ["Mastery", "1", ["notable"], 0.2], ["Keystone", "1", ["keystone", "mechanic"], 0.25],
  ["Fire", "1", ["skill"], 0.1, "concept"], ["Beast", "1", ["monster", "boss", "beast"], 0.2, "concept"], ["Ghost", "1", ["monster", "boss", "skill", "unique"], 0.15, "concept"], ["Demon", "2", ["monster", "boss"], 0.2, "concept"]]) {
  const e = g.entries.find(e => e.name === name && e.cat === cat && (e.game === "b" || e.game === v)), its = new Set(g.heaps(e.id, v).filter(h => (h.kind === "holds" || cat === "concept" && h.d < 3.5) && kinds.includes(h.cat)).flatMap(h => h.names)), seen = new Set(); let n = 0;
  if (its.size < 20) { bad.push(name + " holds only " + its.size); continue; }
  for (let i = 0; i < 240; i++) { const r = g.generate({ game: v, cls: "any", tone: "mixed", chips: [e.id], avoid: [] }), l = r ? r.parts.map(p => p.source).filter(s => s && its.has(s.name)) : []; if (l.length) n++; for (const s of l) seen.add(s.name); }
  console.log(name, v, "holds", its.size, "in names", (n / 2.4).toFixed(0) + "%", "different", seen.size);
  if (n / 240 < least || seen.size < 15) bad.push(name + " in PoE" + v + ": " + n + " of 240, " + seen.size + " different");
}
// The closer group first: a keystone comes up more often than any one of the hundreds of other passives
const h = g.heaps(g.entries.find(e => e.name === "Skill Tree" && e.cat === "mechanic").id, "1"), per = c => { const x = h.find(x => x.kind === "holds" && x.cat === c); return x.w / x.names.length; };
if (per("keystone") < per("notable") * 3) bad.push("a keystone is no likelier than another passive");
console.log(bad.length ? "BAD " + bad.join("\nBAD ") : "ok"); if (bad.length) process.exit(1);
