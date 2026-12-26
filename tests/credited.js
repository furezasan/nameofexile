// "I fear no spirits" gives TheMoonFearsNoTundra: a verb that changed with its new subject still belongs to its line, and a The the line never had does not
const g = require("./load.js"), bad = new Set(), seen = new Set(), P = l => l[Math.floor(Math.random() * l.length)], T = g.clock();
g.ofNames(6);      // rare: it takes many names to meet one
const mage = g.entries.find(e => e.name === "Mageblood" && e.cat === "unique").id, stem = w => w.replace(/(?:ies|es|s|y)$/, "");
let n = 0;
while (seen.size < 12 && g.clock() - T < 60000 || g.clock() - T < 12000) {
  const r = g.generate({ game: "2", cls: P(["druid", "huntress", "any"]), tone: P(["epic", "mixed", "silly"]), chips: Math.random() < 0.6 ? [mage] : [], avoid: [] });
  if (!r || !/^told-/.test(r.template)) continue;
  const q = r.parts.find(p => p.source && p.source.cat === "quote");
  if (!q) continue;
  n++;
  const line = q.source.name.toLowerCase().split(/[^a-z']+/), ours = (r.pattern || "").replace(/\{[^}]*\}/g, " ").trim().split(/\s+/);
  for (const v of ["Fears", "Needs", "Wants", "Knows", "Serves", "Loves", "Hates", "Seeks"]) if (line.includes(stem(v.toLowerCase())) && r.name.includes(v)) { if (ours.includes(v)) bad.add(r.name + " says " + v + " is ours, not from: " + q.source.name); else seen.add(r.name); }
  for (const p of r.parts) { if (p.source && p.word && p.source.cat === "quote" && p.word === "The" && !line.includes("the")) bad.add(r.name + " credits The to: " + p.source.name); if (p.source && p.word && !p.whole && !r.name.includes(p.word)) bad.add(r.name + " lists " + p.word); }
}
if (seen.size < 2) bad.add("only " + seen.size + " to judge by");
console.log((bad.size ? "bad " + [...bad].slice(0, 6).join("; ") : "ok") + " | " + n + " lines, " + [...seen].slice(0, 6).join(" "));
