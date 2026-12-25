// Every name keeps its id, which is the address of its page: none is shared, lost or changed, and new names and ties move nobody
const { readFileSync } = require("node:fs"), { join } = require("node:path"), { execFileSync } = require("node:child_process"), root = join(__dirname, ".."), bad = [];
global.window = {}; for (const f of ["data", "rest"]) require(join(root, "graph", f + ".js"));
const D = window.NOE_GRAPH, R = window.NOE_REST;
(async () => {
  const { giveIds, plainId, readIds } = await import("../tools/ids.mjs"), rows = readIds();
  const names = [...D.nodes.map(([name, c, game]) => ({ kind: D.cats[c][3], game, name })), ...R.groups.flatMap(([kind, game, l]) => l.split("|").map(name => ({ kind, game, name })))];
  // As the page gives them (address in graph/graph.js) and as the list has them
  const key = r => [r.kind, r.game, r.name].join("\t"), listed = new Map(rows.map(r => [key(r), r.id])), except = { ...D.ids, ...R.ids }, seen = new Set();
  names.forEach((n, i) => { const id = except[i] || plainId(n.name); if (seen.has(id)) bad.push("two pages at " + id); seen.add(id); if (listed.get(key(n)) !== id) bad.push(`${n.name}: ${id} on the page, ${listed.get(key(n))} in the list`); });
  // What was saved before is still there. A name may change, its id may not
  let was = ""; try { was = execFileSync("git", ["show", "HEAD:data/ids.tsv"], { cwd: root, encoding: "utf8", maxBuffer: 1e8, stdio: ["ignore", "pipe", "ignore"] }); } catch {}
  const here = new Set(rows.map(r => r.id)); for (const l of was.split(/\r?\n/)) if (l && l[0] !== "#" && !here.has(l.split("\t")[0])) bad.push("an id was lost: " + l.split("\t")[0]);
  // Names come in another order with other ties, one in both games now, one of another kind, one gone and two new with short names that are taken
  const copy = rows.map(r => ({ ...r })), mixed = names.map((n, i) => ({ ...n, ties: (i * 7919) % 101 })).reverse(), [gone] = mixed.splice(5, 1), once = new Map(); for (const n of mixed) once.set(n.name, (once.get(n.name) || 0) + 1);
  const before = new Map(mixed.map(n => [n, listed.get(key(n))])), alone = mixed.filter(n => once.get(n.name) === 1 && n.name !== gone.name);
  alone[0].game = alone[0].game === 1 ? 0 : 1; alone[1].kind = "other";
  const fresh = [{ kind: "boss", game: 1, name: "Kaom, the Tested", ties: 9999 }, { kind: "boss", game: 1, name: gone.name + ", the Tested", ties: 1 }], out = giveIds([...fresh, ...mixed], copy);
  mixed.forEach((n, i) => { if (out.ids[i + 2] !== before.get(n)) bad.push(`${n.name} moved from ${before.get(n)} to ${out.ids[i + 2]}`); });
  if (out.ids[0] !== "kaom-the-tested") bad.push("a new Kaom got " + out.ids[0]);
  if (rows.some(r => r.id === out.ids[1])) bad.push("a new name got the id of one that is gone: " + out.ids[1]);
  if (out.fresh.length !== 2 || out.changed.length !== 2 || new Set(copy.map(r => r.id)).size !== copy.length) bad.push("new, changed or shared ids don't add up");
  if (bad.length) { console.log(bad.length + " wrong\n" + bad.slice(0, 12).join("\n")); process.exit(1); }
  console.log(`${names.length} pages, each with its own id`);
})();
