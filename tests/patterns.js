// Names out of the patterns read as they should: titles take their "The", describing words are never made
// plural, no word comes twice, and every rule a pattern names is one the generator knows.
const fs = require("fs"), path = require("path"), g = require("./load.js"), part = +process.argv[2] || 1, N = +process.argv[3] || 1500;
const kinds = Object.fromEntries(window.NOE_WORD_KINDS.split("|").map(x => { const i = x.indexOf(":"); return [x.slice(0, i), new Set(x.slice(i + 1).toLowerCase().split(" "))]; }));
const titled = new Set([...kinds["called by a title"], ...kinds.jobs]), bad = [], seen = new Set();
const KNOWN = new Set("id w pickW epicW epicPick sillyW metaW tone broad sillyOnly game slots join make maxLen echo needsPick needsPair needsKin needsMeta needsLeague titled literal unsaid noThe ofPeople ofHeld byName anyTie".split(" "));
const src = fs.readFileSync(path.join(__dirname, "../src/generator/shared/03-patterns.js"), "utf8"), list = src.slice(src.indexOf("const TEMPLATES = ["), src.indexOf("\n  ];"));
if (part === 1) for (const line of list.split("\n")) { const m = /^\s*\{ (id: .*?)(?:join|make):/.exec(line); if (m) for (const k of m[1].replace(/"[^"]*"|\[[^\]]*\]|\{[^}]*\}/g, "").matchAll(/(\w+):/g)) if (!KNOWN.has(k[1])) bad.push("unknown rule " + k[1]); }
const of = /(?:title-of|head-of-head|fate-of|kneel|act-of|book-of|book-how|martyr-of|compare|boss-(?:did|by|thing)|first-to-(?:die-to|kill)|died-(?:to|for)|dating|will-die-for|ten-percent|went-standard|who-spot|tale-\w+-who)$/;
const cats = /^(boss|god|place|unique|skill|notable|mechanic)$/, byGame = { 1: [], 2: [] };
for (const e of g.entries) if (!e.hidden && cats.test(e.cat)) for (const v of ["1", "2"]) if (e.game === "b" || e.game === v) byGame[v].push(e);
g.seedFrom(part * 7919);
let s = part * 104729; const R = () => (s = s * 16807 % 2147483647) / 2147483647, P = l => l[Math.floor(R() * l.length)];
let made = 0, ours = 0;
for (let n = 0; n < N; n++) {
  const game = P(["1", "2"]), chips = R() < 0.4 ? [P(byGame[game]).id] : [], r = g.generate({ game, cls: "any", asc: null, tone: P(["epic", "mixed", "silly"]), size: "mixed", chips, avoid: [], never: [] });
  if (!r) continue;
  made++;
  if (of.test(r.template)) {
    ours++; seen.add(r.template);
    for (const p of r.parts) if (p.source && /^(boss|god)$/.test(p.source.cat) && titled.has(p.word.toLowerCase()) && !new RegExp("(?:The|An?|Last|First|No|My)" + p.word).test(r.name) && new RegExp(p.word + "(?!s[A-Z])").test(r.name) && r.parts.length < 3 && !/^(?:title-of|head-of-head)$/.test(r.template) | (/Of$/.test(r.name.slice(0, r.name.lastIndexOf(p.word))) && r.name.endsWith(p.word))) bad.push(r.template + ": " + r.name);
  }
  if (/MinMaxedMyAnd|MinMaxedMyThen/.test(r.name) || /^in-the$/.test(r.template) && /(?:ing|ed|ous)s$|ouses$/.test(r.name) && !/(?:King|Ring|Wing|Being|Spring|String|Offering|Building|Ceiling|Seed|Steed|Creed|Deed|Weed|Bed|Shed|Reed)s$/.test(r.name)) bad.push(r.template + ": " + r.name);
  if (/^(?:tale-|without)/.test(r.template)) { const w = (r.name.match(/[A-Z][a-z]{3,}/g) || []); if (new Set(w).size < w.length) bad.push(r.template + ": " + r.name); }
}
console.log(JSON.stringify({ made, ours, bad: bad.length, names: bad.slice(0, 20) }));
