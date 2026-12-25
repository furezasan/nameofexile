// The files as published, without their comments, are the same program: same dice, same names, Vaal results and other forms
const { readFileSync } = require("node:fs"), { join } = require("node:path"), { strip } = require("../tools/strip.mjs"), { buildGenerator } = require("../tools/build-generator.mjs");
buildGenerator();
const FILES = ["people", "themes", "data", "words", "data.game", "classes.game", "ties", "generator"], bad = [], read = f => readFileSync(join(__dirname, "../js", f + ".js"), "utf8");
// The clock stands still, or the time a name may take would tell the two apart
function names(edit) {
  let seed = 20261224;
  const dice = () => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const window = {}, M = Object.create(Math, { random: { value: dice } });
  for (const k of Object.getOwnPropertyNames(Math)) if (k !== "random") Object.defineProperty(M, k, { value: Math[k] });
  for (const f of FILES) new Function("window", "Math", "performance", edit(read(f), f))(window, M, { now: () => 0 });
  const g = window.NOE.createGenerator(window.NOE_DATA, window.NOE_GAME_CLASSES, window.NOE_GAME_DATA), P = l => l[Math.floor(dice() * l.length)], out = [];
  for (let i = 0; i < 900; i++) {
    const e = P(g.entries), game = e.game === "b" ? P(["1", "2"]) : e.game, o = { game, cls: P(["any", "witch", "ranger"]), tone: P(["epic", "mixed", "silly"]), chips: i % 3 ? [e.id] : [], avoid: [] }, r = g.generate(o);
    out.push(JSON.stringify(r));
    if (r && i % 5 === 0) out.push(JSON.stringify(g.vaal(r.name, { ...o, from: r, locks: [], never: [], skip: [] })));
  }
  return out;
}
const a = names(x => x), b = names(strip), off = (x, y) => x.filter((l, i) => l !== y[i]).length;
if (off(a, b)) bad.push(off(a, b) + " differ, such as " + a.find((l, i) => l !== b[i]).slice(0, 80));
for (const f of ["app", "../graph/graph"]) { const s = strip(read(f)); new Function(s); if (strip(s) !== s) bad.push(f + " changes when done twice"); }
if (new Set(a).size < 800) bad.push("only " + new Set(a).size + " kinds");
console.log((bad.length ? "bad " + bad.join("; ") : "ok") + " " + a.length + " names and corruptions, the same with and without comments");
