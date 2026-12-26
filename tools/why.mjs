/* How a name was made, step by step. The same seed and the same choices always make the same names, so a bad one can be looked at again after a change.
   node tools/why.mjs                                         40 names from seed 1, numbered
   node tools/why.mjs --seed 7 --count 200 --with "Kitava, Spark" --cls witch --asc Occultist --game 2 --tone silly --size short
   node tools/why.mjs 23 --seed 7 --with Kitava               how number 23 of those was made. A name works too: node tools/why.mjs SirusForgot --seed 7
   node tools/why.mjs --calls calls.json 23                   from the page: copy(NOE.calls()) in the browser's console, saved to a file */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const args = process.argv.slice(2), opt = (name, or) => { const i = args.indexOf("--" + name); return i < 0 ? or : args.splice(i, 2)[1]; };
const file = opt("calls"), seed = +opt("seed", 1), count = +opt("count", 40), given = { game: opt("game", "1"), cls: opt("cls", "any"), asc: opt("asc"), tone: opt("tone", "mixed"), size: opt("size", "mixed") }, wanted = opt("with", "").split(/,\s+(?=[A-Z])|;\s*/).filter(Boolean), [which] = args;
const g = createRequire(import.meta.url)("../tests/load.js");
let calls;
if (file) calls = JSON.parse(readFileSync(file, "utf8"));
else {
  const chips = wanted.map(n => { const l = g.entries.filter(e => e.name.toLowerCase() === n.toLowerCase() && !e.hidden), e = l.find(e => e.game === "b" || e.game === given.game) || l[0]; if (!e) throw new Error("No name like " + n + ". Near it: " + g.search(n, given.game, 5).map(x => x.name).join(", ")); return e.id; });
  g.seedFrom(seed); const from = g.calls().length, had = [];
  for (let i = 0; i < count; i++) { const r = g.generate({ ...given, chips, avoid: had.slice(-30) }); had.push(r ? r.name : ""); }
  calls = g.calls().slice(from);
}
// Everything before it as well, as what came lately counts. In a fresh start of the generator, so nothing else does
const fresh = window.NOE.createGenerator(window.NOE_DATA, window.NOE_GAME_CLASSES, window.NOE_GAME_DATA), lines = v => fresh.addLines(v, window.NOE_LINES[v]);
if (!calls.some(c => c.how === "addLines")) for (const v of ["1", "2"]) lines(v);
let n = 0, found = false;
for (const c of calls) {
  if (c.how === "addLines") { lines(JSON.parse(c.given)[0]); continue; }
  n++; const { name, made, steps } = fresh.again(c, true);
  if (!which) { console.log(String(n).padStart(4) + "  " + (name || "(none)").padEnd(25) + (made && made.template || "")); continue; }
  if (String(n) !== which && name !== which) continue;
  found = true; const o = JSON.parse(c.given).find(x => x && typeof x === "object") || {};
  console.log(`${n}. ${name}   (${c.how}, seed ${c.seed}${c.stops ? ", ran out of time " + c.stops.length + " times" : ""})\n${["game", "cls", "asc", "tone", "size"].filter(k => o[k]).map(k => k + " " + o[k]).join(", ")}${(o.chips || []).length ? ", with " + o.chips.map(id => (fresh.byId.get(id) || { name: id }).name).join(" and ") : ""}\n`);
  const SAY = { group: g => "kind of name: " + g, style: (s, x) => `  ${s} made ${x}`, nothing: s => `  ${s}: nothing that holds up`, no: (x, why) => `    turned down: ${x}, it ${why}`, tied: (x, t) => `  tied made ${x} (${t})`, found: (x, t, all, s) => `candidate: ${x} (${t}), ${all}${s ? ", " + s : ""}`, best: x => "best of these: " + x, reworded: (a, b) => `reworded: ${a} is now ${b}` };
  for (const [what, ...about] of steps) console.log(SAY[what](...about));
  if (made) console.log("\nmade by " + made.template + (made.group ? ", of the group " + made.group : "") + "\n" + (made.parts || []).map(p => `  ${p.word}${p.source ? ` from ${p.source.name} (${p.source.cat})` : ""}`).join("\n"));
  break;
}
if (which && !found) { console.log("No name " + which + " among them"); process.exit(1); }
