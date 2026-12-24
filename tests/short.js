// One- and two-word names, which is what most players use: about 4 to 5 in 10
const g = require("./load.js"), mage = g.entries.find(e => e.name === "Mageblood" && e.cat === "unique").id, bad = [], out = [];
const words = s => s.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").split(" ").length;
for (const [what, o] of [["nothing", {}], ["a class", { cls: "witch" }], ["an item", { chips: [mage] }]]) for (const tone of ["epic", "mixed", "silly"]) {
  let n = 0, short = 0, mine = 0; const T = Date.now();
  while (n < 400 && Date.now() - T < 12000) { const r = g.generate({ game: n % 2 ? "1" : "2", cls: "any", chips: [], avoid: [], ...o, tone }); if (!r) continue; n++; if (words(r.name) < 3) short++; if (o.chips && r.parts.some(p => p.source && p.source.id === mage)) mine++; }
  const s = Math.round(short / n * 100); out.push(what + " " + tone + " " + s + "%");
  if (n > 150 && (s < 32 || s > 60)) bad.push(what + " " + tone + " " + s + "% short of " + n);
  if (o.chips && mine < n * 0.97) bad.push("the item is missing " + (n - mine) + " of " + n);
}
console.log((bad.length ? "FAILED " + bad.join(" | ") : "ok") + " " + out.join(", ")); process.exit(bad.length ? 1 : 0);
