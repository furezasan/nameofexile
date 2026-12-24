// The passive trees Grinding Gear Games publishes itself, into tools/raw/: PoE1 passives and atlas, PoE2 passives.
// GGG has no export of the PoE2 atlas; that one comes from PoE2DB (tools/fetch-poedb.mjs).
// Usage: node tools/fetch-ggg.mjs     then: node tools/build-data.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "raw"), UA = "NameOfExile-datafetch/0.1";
await mkdir(OUT, { recursive: true });
for (const [repo, file] of [["skilltree-export", "ggg1-tree.json"], ["atlastree-export", "ggg1-atlastree.json"], ["poe2-skilltree-export", "ggg2-tree.json"]]) {
  const res = await fetch(`https://raw.githubusercontent.com/grindinggear/${repo}/HEAD/data.json`, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${repo}`);
  const text = await res.text(); JSON.parse(text);
  await writeFile(join(OUT, file), text);
  console.log(`${file}: ${(text.length / 1e6).toFixed(1)} MB`);
}
