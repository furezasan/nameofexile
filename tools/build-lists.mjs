// Ready-made names for other tools to use: lists/poe1-epic.txt and so on, a name to a line, and lists/index.json with what there is.
// The site serves them as they are, to anybody's page too (_headers). Run: node tools/build-lists.mjs   (about half a minute, before a release)
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { buildGenerator } from "./build-generator.mjs";

buildGenerator();
const MANY = 1000, gen = createRequire(import.meta.url)("../tests/load.js"), out = new URL("../lists/", import.meta.url), lists = [];
mkdirSync(out, { recursive: true });
for (const game of ["1", "2"]) for (const tone of ["epic", "mixed", "silly"]) {
  const names = new Map();
  for (let i = 0; i < MANY * 3 && names.size < MANY; i++) { const r = gen.generate({ game, cls: "any", tone, chips: [], avoid: [] }); if (r && /^[A-Za-z_]{3,23}$/.test(r.name)) names.set(r.name.toLowerCase(), r.name); }
  if (names.size < MANY) throw new Error("only " + names.size + " names for " + game + " " + tone);
  const file = `poe${game}-${tone}.txt`; writeFileSync(new URL(file, out), [...names.values()].join("\n") + "\n"); lists.push({ file, game: +game, tone, names: names.size });
}
writeFileSync(new URL("index.json", out), JSON.stringify({ site: "https://nameofexile.com", lists }, null, 1) + "\n");
console.log(lists.map(l => l.file + " " + l.names).join(", "));
