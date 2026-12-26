// Makes graph/stories.js from data/stories.txt: each step as the two names and what the one did to the other, found among the ties of graph/data.js. Run by tools/build-graph.mjs, or by itself after a change to the stories
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
const root = new URL("../", import.meta.url), require = createRequire(import.meta.url);
globalThis.window ??= {}; require("../graph/data.js");
const D = window.NOE_GRAPH, short = i => D.nodes[i][0].split(", ")[0], stories = [], wrong = [];
for (const row of readFileSync(new URL("data/stories.txt", root), "utf8").split(/\r?\n/)) {
  if (!row.trim() || row.startsWith("//")) continue;
  if (row[0] === "[") { stories.push([row.slice(1, -1), []]); continue; }
  const [a, does, b] = row.split(" | "), tie = D.links.find(l => l[6] >= 0 && (short(l[0]) === a && l[3] === does && short(l[1]) === b)) , back = tie || D.links.find(l => l[6] >= 0 && short(l[1]) === a && l[4] === does && short(l[0]) === b);
  if (!back) wrong.push(row); else stories.at(-1)[1].push(tie ? [tie[0], does, tie[1]] : [back[1], does, back[0]]);
}
if (wrong.length) throw new Error("data/stories.txt has steps without a tie and its line: " + wrong.join("; "));
writeFileSync(new URL("graph/stories.js", root), "// Made by tools/build-stories.mjs from data/stories.txt\nwindow.NOE_STORIES = " + JSON.stringify(stories) + ";\n");
console.log({ stories: stories.length, steps: stories.reduce((n, s) => n + s[1].length, 0) });
