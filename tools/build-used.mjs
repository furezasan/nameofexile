// Makes graph/used.js, "Words It Uses" on a page of the name graph: what the generator makes names of when that name is picked, asked of the generator itself, so the two can't disagree.
// Run: node tools/build-used.mjs   (some 30 seconds; after a change to data/cuts.txt or another list of words. tools/build-graph.mjs does so itself)
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url), gen = require("../tests/load.js");      // all the website has, the ties and the lines among it
for (const f of ["../js/graph-names.js", "../graph/data.js", "../graph/rest.js"]) require(f);
const D = window.NOE_GRAPH, R = window.NOE_REST, AT = window.NOE_GRAPH_NAMES, slug = s => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Every page in the order the graph has them: the ones with a dot or a tie, then the rest
const pages = new Map(), page = (cat, name) => { const k = cat + ":" + slug(name), i = count++; pages.set(k, [...(pages.get(k) || []), i]); }; let count = 0;
for (const [name, c] of D.nodes) page(D.cats[c][3], name);
for (const [cat, , names] of R.groups) for (const n of names.split("|")) page(cat, n);

const rows = Object.keys(gen.usedAs), FIRST = ["own", "short", "cut", "rule", "joke", "jokes"], lists = [], listAt = new Map(), of = {};
const ref = l => { const s = l.join(" "); if (!listAt.has(s)) { listAt.set(s, lists.length); lists.push(s); } return listAt.get(s); };
let unplaced = 0;
for (const e of gen.entries) {
  if (/^(?:own|quote|build)$/.test(e.cat)) continue;
  const key = e.cat + ":" + slug(e.name);
  const said = (e.game === "b" ? ["1", "2"] : [e.game]).map(g => {
    const w = gen.usedWords(e.id, g), to = AT[key + ":" + g] ?? AT[key] ?? key, l = FIRST.map((k, i) => [i, w[k]]).concat(w.groups.map(([k, words]) => [FIRST.length + rows.indexOf(k), words])).filter(x => x[1].length);
    return [g, to, l.map(([i, words]) => i.toString(36) + ref(words).toString(36)).join(" ")];
  });
  const same = said.length === 2 && said[0][1] === said[1][1] && said[0][2] === said[1][2];
  for (const [g, to, s] of same ? [["", said[0][1], said[0][2]]] : said) { const at = to && pages.get(to); if (!at) { unplaced++; continue; } for (const i of at) (of[i] ||= []).push(g + ":" + s); }
}
const out = { rows: [...FIRST, ...rows.map(k => gen.usedAs[k])], lists, of: Object.fromEntries(Object.entries(of).map(([i, l]) => [i, [...new Set(l)].join("|")])) };
writeFileSync(new URL("../graph/used.js", import.meta.url), "// Made by tools/build-used.mjs: the words the generator makes names of\nwindow.NOE_USED = " + JSON.stringify(out).replace(/</g, "\\u003c").replace(/","/g, '",\n"') + ";\n");
console.log({ pagesWithWords: Object.keys(of).length, of: count, lists: lists.length, unplaced });
