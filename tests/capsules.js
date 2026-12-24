// Every game, class, ascendancy and tone, each with random uniques: does the unique show, does the capsule show, do both?
// Part 0-7. One JSON line per combination: [game, class, ascendancy, tone, unique %, capsule %, both %, capsule % by chance, different %, samples]
const g = require("./load.js"), part = +process.argv[2] || 0, UNIQUES = +process.argv[3] || 5, ROLLS = +process.argv[4] || 30;
const C = window.NOE_GAME_CLASSES, plain = a => a.replace(/[@+]/g, " ").trim().replace(/\s+/g, " "), stem = w => w.toLowerCase().replace(/([^s])s$/, "$1");
const words = n => n.split(/(?=[A-Z])/).map(stem), set = l => new Set(l.flatMap(w => String(w).split(/[^A-Za-z]+/)).flatMap(words).filter(w => w.length > 2 && !/^(?:the|and|for|of)$/.test(w)));
let seed = 11 + part * 97 + (+process.argv[5] || 0); const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const jobs = [];
for (const G of ["1", "2"]) { jobs.push([G, "any", ""]); for (const c of C[G]) { jobs.push([G, c.key, ""]); for (const a of c.asc) jobs.push([G, c.key, plain(a)]); } }
const uniques = { 1: g.entries.filter(e => e.cat === "unique" && e.game !== "2"), 2: g.entries.filter(e => e.cat === "unique" && e.game !== "1") };
jobs.forEach(([G, cls, asc], i) => {
  if (i % 8 !== part) return;
  const key = C[G].find(c => c.key === cls), mine = set(asc ? g.capsule(asc, G) : cls === "any" ? g.capsule("game " + G, G) : [...g.capsule(cls, G), ...key.asc.flatMap(a => [plain(a), ...g.capsule(plain(a), G)]), ...g.gearOf(cls, G)]);
  const nodes = g.passives(cls, G, asc);
  for (const tone of ["epic", "mixed", "silly"]) {
    let n = 0, u = 0, k = 0, both = 0, chance = 0, cn = 0; const all = [], show = [];
    for (let q = 0; q < UNIQUES; q++) {
      const e = uniques[G][Math.floor(rnd() * uniques[G].length)], own = set([e.name, ...e.tokens.map(t => t.w)]), near = set(g.around(e.id, G).flatMap(m => [...m.n, ...m.a, ...m.who, ...m.hues, ...m.jokes])), names = [];
      const isU = r => r.parts.some(p => p.source && p.source.id === e.id) || words(r.name).some(w => own.has(w) || near.has(w));
      const isK = r => words(r.name).some(w => mine.has(w) && !own.has(w)) || r.parts.some(p => p.source && !p.kin && p.source.id !== e.id && (p.source.cat === "class" || nodes.has(p.source.id)));
      for (let j = 0; j < ROLLS; j++) {
        const r = g.generate({ game: G, cls, asc: asc || undefined, tone, chips: [e.id], avoid: names.slice(-10) });
        if (!r) continue;
        names.push(r.name); n++; const a = isU(r), b = isK(r); u += a; k += b; both += a && b; if (a && b && show.length < 5 && j > 2) show.push(r.name + "(" + e.name + ")");
      }
      all.push(...names);
      // the same unique without the capsule: how often its words turn up anyway
      for (let j = 0; j < 8; j++) { const r = g.generate({ game: cls === "any" ? (G === "1" ? "2" : "1") : G, cls: "any", tone, chips: [e.id], avoid: [] }); if (r) { cn++; chance += isK(r); } }
    }
    const pc = x => Math.round(x / n * 100);
    console.log(JSON.stringify([G, cls, asc, tone, pc(u), pc(k), pc(both), Math.round(chance / Math.max(1, cn) * 100), pc(new Set(all).size), show]));
  }
});
