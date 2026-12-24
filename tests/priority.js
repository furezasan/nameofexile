// What was selected shows in the name, the first picks above all. Part 0-3. One JSON line: { kind: { n, sets, by: [shown per place], other: different names } }
const g = require("./load.js"), part = +process.argv[2] || 0, T0 = Date.now();
let seed = 611 + part * 313; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647, P = l => l[Math.floor(R() * l.length)];
const CATS = ["unique", "unique", "skill", "skill", "support", "boss", "god", "place", "currency", "notable", "keystone", "mechanic", "concept", "card", "base", "beast", "league"], by = {}, out = {};
CATS.forEach(c => { by[c] = g.entries.filter(e => e.cat === c); });
const KINDS = [["one and a class", 1, false, true], ["own word, one and a class", 1, true, true], ["own word and two", 2, true, false], ["two and a class", 2, false, true], ["three", 3, false, false], ["own word, three and a class", 3, true, true]];
while (Date.now() - T0 < 28000) for (const [kind, n, own, cls] of KINDS) {
  const game = P(["1", "2"]), es = [];
  while (es.length < n) { const e = P(by[P(CATS)]); if ((e.game === "b" || e.game === game) && !es.includes(e)) es.push(e); }
  const c = cls ? P(window.NOE_GAME_CLASSES[game]) : null, asc = c ? P(c.asc).replace(/[@+]/g, " ").trim().replace(/\s+/g, " ") : undefined;
  const o = { game, cls: c ? c.key : "any", asc, tone: P(["mixed", "epic", "silly"]), chips: (own ? [g.ownWord("Grimbeard").id] : []).concat(es.map(e => e.id)) }, names = [], s = out[kind] ||= { n: 0, sets: 0, by: [], other: 0 };
  for (let i = 0; i < 20; i++) { const r = g.generate({ ...o, avoid: names.slice(-6) }); s.n++; if (r) { names.push(r.name); g.shows(r, o).forEach((x, j) => { s.by[j] = (s.by[j] || 0) + x; }); } }
  s.sets++; s.other += new Set(names).size;
}
console.log(JSON.stringify(out));
