// How often a pick shows: names with a word related to it, by kind of pick (target about 45%). Part 0-3
const g = require("./load.js"), part = +process.argv[2] || 0, N = 90;
const CATS = ["unique", "skill", "support", "boss", "god", "place", "currency", "mechitem", "notable", "keystone", "mechanic", "concept", "card", "socket", "base", "beast", "league", "build"];
const stem = w => w.toLowerCase().replace(/([^s])s$/, "$1"), words = n => n.split(/(?=[A-Z])/).map(stem);
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;      // the same picks every time
const out = {};
CATS.forEach(cat => {
  const all = g.entries.filter(e => e.cat === cat);
  for (let i = 0; i < 12; i++) {
    const e = all[Math.floor(rnd() * all.length)], game = e.game === "b" ? "1" : e.game;
    if (i % 4 !== part) continue;
    const own = new Set(e.name.split(/[^A-Za-z]+/).map(stem)), near = new Set(g.around(e.id, game).flatMap(m => [...m.n, ...m.a, ...m.who, ...m.hues, ...m.jokes]).flatMap(words).filter(w => w.length > 2 && !own.has(w)));
    const names = [], c = out[cat] = out[cat] || { n: 0, hit: 0 };
    for (let k = 0; k < N; k++) { const r = g.generate({ game, cls: "any", tone: "mixed", chips: [e.id], avoid: names.slice(-6) }); if (!r) continue; names.push(r.name); c.n++; if (words(r.name).some(w => near.has(w))) c.hit++; }
  }
});
console.log(JSON.stringify(out));
