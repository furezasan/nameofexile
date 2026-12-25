// When a name came, left and was in the patch notes: real patches, in order, and nobody said to be gone who isn't
const { join } = require("node:path"), root = join(__dirname, ".."), bad = [];
global.window = {}; for (const f of ["data", "rest", "facts"]) require(join(root, "graph", f + ".js"));
const D = window.NOE_GRAPH, R = window.NOE_REST, K = window.NOE_KNOWN, later = (a, b) => a.localeCompare(b, "en", { numeric: true });
const names = [...D.nodes.map(([name, c]) => [D.cats[c][3], name]), ...R.groups.flatMap(([c, , l]) => l.split("|").map(n => [c, n]))], at = new Map(names.map((n, i) => [n.join(":"), i])), F = Object.fromEntries(K.fields.map((f, i) => [f, i]));
const get = (i, field, game) => (K.of[i] || "").split(";").filter(Boolean).map(r => r.split(",")).filter(r => +r[1] === F[field] && (r[0] === "0" || +r[0] === game)).flatMap(r => r[2].split(" ").map(v => K.values[v]));
let gone = 0, noted = 0;
names.forEach(([, name], i) => { for (const game of [1, 2]) {
  const [since] = get(i, "since", game), [removed] = get(i, "removed", game), notes = get(i, "notes", game); if (removed) gone++; if (notes.length) noted++;
  for (const v of [removed, ...notes].filter(Boolean)) if (!/^\d\.\d+$/.test(v)) bad.push(`${name}: ${v} is no patch`);
  if (removed && since && later(since, removed) > 0) bad.push(`${name} left in ${removed}, before it came in ${since}`);
  if (notes.some((v, j) => j && later(notes[j - 1], v) <= 0)) bad.push(`${name}: its patches are out of order: ${notes.join(" ")}`);
} });
for (const n of ["unique:Headhunter", "unique:Mageblood", "skill:Spark", "skill:Temporal Chains", "support:Arrogance Support"]) if (at.has(n) && get(at.get(n), "removed", 1).length) bad.push(n + " is still in PoE1");
for (const [n, v] of [["boss:Esh, Forked Thought", "3.28"], ["skill:Vaal Breach", "3.28"]]) if (get(at.get(n), "removed", 1)[0] !== v) bad.push(`${n} left in ${v}`);
if (gone < 700 || noted < 7000) bad.push(`few patches: ${gone} removed, ${noted} in the notes`);
console.log(bad.length ? bad.length + " wrong\n" + bad.slice(0, 15).join("\n") : `every patch holds: ${gone} removed, ${noted} in patch notes`); process.exit(bad.length ? 1 : 0);
