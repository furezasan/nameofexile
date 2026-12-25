// Are base items filed under the right game, and does every unique have its own base in each game? Reads the raw game files in tools/raw, where there are any
const { readFile, readdir } = require("node:fs/promises"), { existsSync } = require("node:fs"), { join } = require("node:path"), { pathToFileURL } = require("node:url");
const HERE = pathToFileURL(join(__dirname, "x"));
(async () => {
if (!existsSync(new URL("../tools/raw/bases/", HERE))) { console.log("ok, skipped: the raw game files are not here"); return; }
const g = require("./load.js"), RAW = new URL("../tools/raw/", HERE), /* for winning a race in PoE1, which its file leaves out */ PRIZES = new Set(["Golden Blade", "Golden Visage"]), bad = [], lost = [];
const real = { 1: new Map(), 2: new Map() }, worn = { 1: new Map(), 2: new Map() };
for (const f of await readdir(new URL("bases/", RAW))) {
  const v = (/^pob([12])-/.exec(f) || [])[1]; if (!v) continue;
  for (const m of (await readFile(new URL("bases/" + f, RAW), "utf8")).matchAll(/itemBases\["([^"]+)"\]\s*=\s*\{([\s\S]*?)\n\}/g)) real[v].set(((/\n\tname = "([^"]+)"/.exec(m[2]) || [])[1] || m[1]).replace(/ \(.*\)$/, ""), { hidden: /hidden = true/.test(m[2]), file: f });
}
for (const f of await readdir(new URL("effects/", RAW))) {
  const v = (/^pob([12])-uniques-/.exec(f) || [])[1]; if (!v) continue;
  for (const [, block] of (await readFile(new URL("effects/" + f, RAW), "utf8")).replace(/\r/g, "").matchAll(/\[\[\n([\s\S]*?)\]\]/g)) {
    const lines = block.split("\n").map(l => l.trim()).filter(Boolean), name = lines[0], old = lines.filter(l => /^Variant:/.test(l)).map(l => /\bPre \d/.test(l)), is = new Set(), was = new Set();
    for (const l of lines.slice(1, 8)) { const n = l.replace(/\{[^}]*\}/g, "").replace(/ \(.*\)$/, ""); if (!real[v].has(n)) break; const w = /\{variant:([\d,]+)\}/.exec(l); (w && w[1].split(",").every(i => old[i - 1]) ? was : is).add(n); }
    const now = is.size ? is : was, before = worn[v].get(name); worn[v].set(name, new Set([...(before || []), ...now]));      // Grand Spectrum comes on several
  }
}
const filed = { 1: new Map(), 2: new Map() };
for (const row of window.NOE_WORN.split(";")) { const i = row.indexOf(":"), v = row[0], base = row.slice(2, i); for (const n of row.slice(i + 1).split(",").map(n => n.replace(/\u00b8/g, ","))) { if (!filed[v].has(n)) filed[v].set(n, new Set()); filed[v].get(n).add(base); } }
const byName = new Set(g.entries.filter(e => e.cat === "base").map(e => e.name));
const bases = g.entries.filter(e => e.cat === "base");
for (const e of bases) {
  const in1 = real[1].has(e.name), in2 = real[2].has(e.name), is = in1 && in2 ? "b" : in1 ? "1" : in2 ? "2" : "?";
  if (is === "?") lost.push(e.game + " " + e.name); else if (is !== e.game && !PRIZES.has(e.name)) bad.push(e.name + " filed " + e.game + ", is " + is);
}
let pairs = 0;
for (const v of ["1", "2"]) for (const [n, list] of worn[v]) {
  if (!g.entries.some(e => e.cat === "unique" && e.name === n)) continue;
  const f = filed[v].get(n) || new Set();
  for (const b of list) if (byName.has(b) && !f.has(b)) bad.push("PoE" + v + " " + n + " lacks " + b);
  for (const b of f) { pairs++; if (!list.has(b)) bad.push("PoE" + v + " " + n + ": filed " + b + ", is " + [...list].join("/")); }
  if (!f.size && [...list].some(b => byName.has(b))) bad.push("PoE" + v + " " + n + ": no base filed, is " + [...list].join("/"));
}
for (const v of ["1", "2"]) for (const n of filed[v].keys()) if (!worn[v].has(n)) bad.push("PoE" + v + " " + n + " is not a unique of this game");
console.log((bad.length ? "bad, " : "ok, ") + "bases " + bases.length + ", uniques with a base " + pairs + ", wrong " + bad.length + ", not in the raw files " + lost.length);
console.log(bad.slice(0, 40).join("\n")); if (lost.length) console.log("not found: " + lost.slice(0, 40).join("; "));
})();
