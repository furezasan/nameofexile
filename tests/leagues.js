// A league's name is not a loose word for something else: Void, Darkness or a star never bring in the Abyss or a Breach by themselves
const g = require("./load.js"), bad = [], out = [], LOOSE = /^(?:Abyss|Breach|Rift)(?:es)?$/;
const picks = [["Void", "concept"], ["The Void", "card"], ["Darkness", "concept"], ["Star", "concept"], ["The Shaper", "boss"], ["Chaos", "concept"], ["Death", "concept"]];
for (const v of ["1", "2"]) for (const [n, cat] of picks) {
  const e = g.entries.find(x => x.name === n && x.cat === cat && (x.game === "b" || x.game === v)); if (!e) continue;
  let all = 0, hit = 0;
  for (let i = 0; i < 160; i++) { const r = g.generate({ game: v, cls: "any", tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: [] }); if (!r) continue; all++; for (const p of r.parts) if (LOOSE.test(p.word) && p.source && p.source.id === e.id) { hit++; bad.push(r.name + ": " + p.word + " from " + n); } }
  out.push(n + " " + v + " " + hit + "/" + all);
}
// The league itself still shows, by name, and does not turn into the other one
for (const [n, other] of [["Abyss", "Breach"], ["Breach", "Abyss"]]) {
  const e = g.entries.find(x => x.name === n && x.cat === "league"); let own = 0, wrong = 0;
  for (let i = 0; i < 160; i++) { const r = g.generate({ game: i % 2 ? "1" : "2", cls: "any", tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: [] }); if (!r) continue; if (r.tells === e.id || r.parts.some(p => p.source && p.source.id === e.id)) own++; if (r.parts.some(p => p.word === other && p.source && p.source.id === e.id)) wrong++; }
  if (own < 140) bad.push(n + " shows in only " + own + " of 160"); if (wrong) bad.push(n + " became " + other + " " + wrong + " times"); out.push(n + " shows " + own + "/160");
}
console.log((bad.length ? "bad " + bad.slice(0, 10).join("; ") + " | " : "ok ") + out.join(", "));
if (bad.length) process.exitCode = 1;
