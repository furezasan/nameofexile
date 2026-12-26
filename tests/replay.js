// The same seed and the same choices make the same names, in a generator that was started afresh too: with picks, a class, a typed word, Vaal, and where time ran out
const g = require("./load.js"), names = []; let s = 5, cur = null; const R = () => (s = s * 16807 % 2147483647) / 2147483647, P = l => l[Math.floor(R() * l.length)], shown = g.entries.filter(e => !e.hidden), T0 = Date.now();
while (Date.now() - T0 < 9000 || names.length < 120) {
  const game = P(["1", "2"]), c = R() < 0.5 ? null : P(window.NOE_GAME_CLASSES[game]), o = { game, cls: c ? c.key : "any", tone: P(["epic", "mixed", "silly"]), size: P(["mixed", "mixed", "short"]), chips: Array.from({ length: P([0, 1, 1, 2, 3]) }, () => P(shown).id), avoid: names.slice(-20) };
  if (R() < 0.1) o.chips.push(g.ownWord("Grimbeard").id);
  const r = cur && R() < 0.15 ? g.vaal(cur.name, { game, cls: o.cls, from: cur, locks: [] }) : g.generate(o); names.push(r ? r.name : ""); cur = r || cur;
}
const calls = JSON.parse(JSON.stringify(g.calls())), fresh = window.NOE.createGenerator(window.NOE_DATA, window.NOE_GAME_CLASSES, window.NOE_GAME_DATA), again = [];
let steps = 0; for (const c of calls) { if (c.how === "addLines") { const [v] = JSON.parse(c.given); fresh.addLines(v, window.NOE_LINES[v]); } else { const x = fresh.again(c, again.length % 3 === 0), r = x && x.steps ? x.made : x; if (x && x.steps && x.steps.length) steps++; again.push(r ? r.name : ""); } }
const bad = names.map((n, i) => [i, n, again[i]]).filter(([, a, b]) => a !== b);
console.log(bad.length || again.length !== names.length || !steps ? `${bad.length} of ${names.length} came out differently: ${JSON.stringify(bad.slice(0, 5))}, with steps ${steps}` : `same again: ${names.length} names, ${calls.filter(c => c.stops).length} of them where time ran out`); process.exit(bad.length ? 1 : 0);
