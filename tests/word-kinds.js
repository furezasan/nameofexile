// The list of what a word is (data/word-kinds.txt): the build refuses what can't be, the generator uses every list and asks for none that isn't there. And somebody with words of their own isn't always told by name
const { readFileSync, readdirSync } = require("node:fs"), { join } = require("node:path"), g = require("./load.js"), { wordKinds, sections } = require("../tools/build-hand.mjs"), bad = [];
for (const [what, kinds] of [["twice", { small: ["of of"] }], ["at odds", { "only in one": ["rune"], "only in two": ["rune"] }], ["capitals", { small: ["Of"] }]]) { let caught = false; try { wordKinds(kinds); } catch { caught = true; } if (!caught) bad.push("not refused: " + what); }
const DIR = join(__dirname, "../src/generator"), code = ["shared", "making"].flatMap(d => readdirSync(join(DIR, d)).map(f => readFileSync(join(DIR, d, f), "utf8"))).join("\n");
const asked = new Set([...code.matchAll(/wordsThatAre\(([^)]*)\)/g)].flatMap(m => [...m[1].matchAll(/"([^"]+)"/g)].map(x => x[1]))), there = Object.keys(sections("word-kinds.txt"));
for (const k of there) if (!asked.has(k)) bad.push("nothing asks for [" + k + "]");
for (const k of asked) if (!there.includes(k)) bad.push("there is no [" + k + "]");
const shares = [];
for (const [n, cat] of [["Cassia", "boss"], ["Alva", "boss"], ["Kitava", "god"]]) {
  const e = g.entries.find(e => e.name === n && e.cat === cat); let by = 0, all = 0;
  for (const T = Date.now(); Date.now() - T < 7000 && all < 300;) { const r = g.generate({ game: "1", cls: "ranger", asc: "Deadeye", tone: "mixed", size: "mixed", chips: [e.id], avoid: [], never: [] }); if (r) { all++; if (r.name.toLowerCase().includes(n.toLowerCase())) by++; } }
  shares.push(n + " " + Math.round(100 * by / all) + "%"); if (all >= 100 && (by / all < 0.25 || by / all > 0.66)) bad.push(n + " is told by name in " + by + " of " + all);
}
console.log(shares.join(", ") + ", " + there.length + " kinds"); console.log(bad.length ? "WRONG " + bad.join("\n") : "ok"); process.exitCode = bad.length ? 1 : 0;
