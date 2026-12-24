// Two or three must-includes, with and without a class: does every one of them show, by name or by a related word? Part 0-5
// One JSON line: { "2 any": { n, all, named, caps, by: { template: count }, ex } }
const g = require("./load.js"), part = +process.argv[2] || 0, COMBOS = +process.argv[3] || 45, ROLLS = 6;
const CATS = ["unique", "unique", "skill", "skill", "support", "boss", "god", "place", "currency", "notable", "keystone", "mechanic", "concept", "card", "base", "beast", "league"];
let seed = 4242 + part * 991 + (+process.argv[4] || 0) * 17; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = l => l[Math.floor(rnd() * l.length)];
const plain = a => a.replace(/[@+]/g, " ").trim().replace(/\s+/g, " "), stem = w => w.toLowerCase().replace(/([^s])s$/, "$1"), words = n => n.split(/(?=[A-Z])/).map(stem).filter(w => w.length > 2 && !/^(?:the|and|for)$/.test(w));
const by = {}, seen = new Map(); CATS.forEach(c => { by[c] = g.entries.filter(e => e.cat === c); });
// What stands for a pick: words of its name, words around it
const signsOf = (e, game) => { const k = game + e.id; if (!seen.has(k)) seen.set(k, new Set([...e.name.split(/[^A-Za-z]+/), ...e.tokens.map(t => t.w), ...g.around(e.id, game).flatMap(m => [...m.n, ...m.a, ...m.who, ...m.hues, ...m.jokes])].flatMap(words))); return seen.get(k); };
const out = {};
for (let i = 0; i < COMBOS; i++) for (const n of [2, 3]) for (const withClass of [false, true]) {
  const game = pick(["1", "2"]), es = [];
  while (es.length < n) { const e = pick(by[pick(CATS)]); if ((e.game === "b" || e.game === game) && !es.includes(e)) es.push(e); }
  const c = withClass ? pick(window.NOE_GAME_CLASSES[game]) : null, asc = c ? plain(pick(c.asc)) : "", nodes = g.passives(c && c.key, game, asc), mine = c ? new Set(g.capsule(asc, game).flatMap(w => words(String(w)))) : null;
  const o = out[n + (c ? " class" : " any")] ||= { n: 0, all: 0, named: 0, caps: 0, by: {}, ex: [] }, names = [], tone = ["mixed", "epic", "silly", "mixed"][i % 4];
  for (let k = 0; k < ROLLS; k++) {
    const r = g.generate({ game, cls: c ? c.key : "any", asc: asc || undefined, tone, chips: es.map(e => e.id), avoid: names.slice(-6) });
    if (!r) continue;
    names.push(r.name); o.n++; o.by[r.template] = (o.by[r.template] || 0) + 1;
    const w = words(r.name), own = es.filter(e => r.parts.some(p => p.source && p.source.id === e.id) || w.some(x => signsOf(e, game).has(x)));
    if (own.length === n) o.all++;
    if (own.length) o.named++;
    if (mine && (w.some(x => mine.has(x)) || r.parts.some(p => p.source && (p.source.cat === "class" || !p.kin && nodes.has(p.source.id) && !es.some(e => e.id === p.source.id))))) o.caps++;
    if (k === 0) o.ex.push(r.name + " [" + r.template + ": " + es.map(e => e.name).join(" + ") + (asc ? " | " + asc : "") + "]");
  }
}
console.log(JSON.stringify(out));
