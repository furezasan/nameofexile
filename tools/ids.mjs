// Gives every name on the graph an id for good, kept in data/ids.tsv. The id is also the address of its page: graph/#kaom
import { existsSync, readFileSync, writeFileSync } from "node:fs";
const FILE = new URL("../data/ids.tsv", import.meta.url);
const HEAD = `# The id of every name on the graph, which is also the address of its page. tools/build-graph.mjs adds new names at the end and never changes an id or gives it to another name.
# Those that are gone keep their line, so their id stays taken. For a name that was changed, change it here too before the build, or it counts as a new one.
# id, kind, game (0 both), name
`;
const letters = s => s.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// What an id is unless it's written down otherwise: the name up to its first comma. graph/graph.js does the same
export const plainId = name => letters(name.split(", ")[0]);

export function readIds(file = FILE) {
  if (!existsSync(file)) return [];
  const rows = readFileSync(file, "utf8").split(/\r?\n/).filter(l => l && l[0] !== "#").map(l => { const [id, kind, game, name] = l.split("\t"); return { id, kind, game: +game, name }; });
  const seen = new Set();
  for (const r of rows) { if (!r.name || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id)) throw new Error("data/ids.tsv: not a whole line: " + r.id); if (seen.has(r.id)) throw new Error("data/ids.tsv: two names with the id " + r.id); seen.add(r.id); }
  return rows;
}
// names: { kind, game, name, ties }. Gives back their ids in the same order, and what is new, changed or gone
export function giveIds(names, rows) {
  const ids = names.map(() => null), used = new Set(), changed = [], fresh = [];
  // The same in everything first, then one that changed its game, then one that changed its kind too
  for (const key of [r => [r.kind, r.game, r.name], r => [r.kind, r.name], r => [r.name]]) {
    const by = new Map();
    for (const r of rows) if (!used.has(r)) { const k = key(r).join("\t"); by.set(k, [...(by.get(k) || []), r]); }
    const open = names.map((n, i) => i).filter(i => !ids[i]), many = new Map();
    for (const i of open) { const k = key(names[i]).join("\t"); many.set(k, (many.get(k) || 0) + 1); }
    for (const i of open) {
      const n = names[i], k = key(n).join("\t"), l = by.get(k);
      if (!l || l.length > 1 || many.get(k) > 1) continue;      // not sure which of them it is
      const [r] = l; ids[i] = r.id; used.add(r);
      if (r.kind !== n.kind || r.game !== n.game) { changed.push(n.name); r.kind = n.kind; r.game = n.game; }
    }
  }
  const gone = rows.filter(r => !used.has(r)).map(r => r.name), taken = new Set(rows.map(r => r.id));
  // A new name gets its short name if that is free, the one with the most ties first; else all of its name, then its kind, then a number
  for (const i of names.map((n, i) => i).filter(i => !ids[i]).sort((a, b) => (names[b].ties || 0) - (names[a].ties || 0) || a - b)) {
    const n = names[i], full = letters(n.name), kinded = full + "-" + letters(n.kind);
    let id = [plainId(n.name), full, kinded].find(x => x && !taken.has(x));
    for (let at = 2; !id; at++) if (!taken.has(kinded + "-" + at)) id = kinded + "-" + at;
    taken.add(id); ids[i] = id; fresh.push(n.name); rows.push({ id, kind: n.kind, game: n.game, name: n.name });
  }
  return { ids, changed, fresh, gone };
}
export function writeIds(rows, file = FILE) { writeFileSync(file, HEAD + rows.map(r => [r.id, r.kind, r.game, r.name].join("\t")).join("\n") + "\n"); }
