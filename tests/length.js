// Long, Mixed and Short: Short is mostly blends and short forms, Long has none and at least three words, and what was picked, typed or locked is there all the same
const g = require("./load.js"), id = (n, c) => g.entries.find(e => e.name === n && e.cat === c).id, own = g.ownWord("Grimbeard").id, mage = id("Mageblood", "unique"), bad = [], out = [];
const words = s => s.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").split(" ").length, RUN = /^(?:blend|fore|clip)$/, avg = l => l.reduce((n, x) => n + x, 0) / l.length;
const WHAT = [["nothing", {}], ["a class", { cls: "witch" }], ["an item", { chips: [mage] }], ["two picks", { chips: [mage, id("Kitava", "god")] }], ["your word", { chips: [own] }]];
for (const size of ["long", "short"]) for (const [what, o] of WHAT) {
  const len = []; let run = 0, off = 0, n = 0; const T = Date.now();
  while (n < 240 && Date.now() - T < 5000) {
    const r = g.generate({ game: n % 2 ? "1" : "2", cls: "any", chips: [], avoid: [], ...o, tone: ["epic", "mixed", "silly"][n % 3], size }); if (!r) continue; n++;
    len.push(r.name.length); if (RUN.test(r.template)) run++;
    if (size === "long" ? words(r.name) < 3 || RUN.test(r.template) : words(r.name) > 3 || r.name.length > (what === "your word" ? 17 : 16)) off++;
    if (o.chips && what !== "two picks" && !r.tells && !r.parts.some(p => p.source && p.source.id === o.chips[0])) bad.push(size + " " + r.name + " lost its pick");
    if (what === "your word" && !r.name.includes("Grimbeard")) bad.push("own word cut: " + r.name);
  }
  out.push(size + " " + what + " " + avg(len).toFixed(1) + " letters, " + Math.round(run / n * 100) + "% run together");
  if (n > 60 && off > n * 0.03) bad.push(size + " " + what + ": " + off + " of " + n + " the wrong length");
  if (n > 60 && size === "short" && /nothing|class|item/.test(what) && run < n * 0.35) bad.push("short " + what + ": only " + run + " blends of " + n);
}
// A locked word stays, and the rest fits round it
for (const size of ["long", "short"]) { let from = g.generate({ game: "1", cls: "any", tone: "mixed", chips: [mage], avoid: [] }), n = 0, kept = 0; for (let i = 0; i < 40; i++) { const r = g.generate({ game: "1", cls: "any", tone: "mixed", size, chips: [], avoid: [from.name], from: { name: "MagebloodRises", parts: [] }, locks: [{ w: "Mageblood", id: mage }] }); if (!r) continue; n++; if (r.name.includes("Mageblood")) kept++; } if (!n || kept < n) bad.push(size + " lost a locked word"); }
console.log((bad.length ? "FAILED " + bad.slice(0, 10).join(" | ") : "ok") + " " + out.join("; ")); process.exit(bad.length ? 1 : 0);
