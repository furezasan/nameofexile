// Downloads voice lines from the RePoE community data export into tools/raw/:
//   repoe2-voice.json    PoE2 class lines (with the class that speaks them)
//   repoe{1,2}-npc.json  NPC lines from both games (with the NPC that speaks them)
// PoE1's export has no class voice lines.
// Usage: node tools/fetch-repoe.mjs     then: node tools/build-data.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "raw");
const UA = "NameOfExile-datafetch/0.1";
const SOURCES = { 1: "https://repoe-fork.github.io/audio.min.json", 2: "https://repoe-fork.github.io/poe2/audio.min.json" };

await mkdir(OUT, { recursive: true });
for (const [game, url] of Object.entries(SOURCES)) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  const all = Object.values(await res.json()).filter(x => x && typeof x.text === "string");
  // Keep only what the build needs: the line and who says it.
  if (game === "2") {
    const voice = all.filter(x => Array.isArray(x.characters) && x.characters.length)
      .map(x => ({ text: x.text, characters: x.characters, events: x.events || [] }));
    await writeFile(join(OUT, "repoe2-voice.json"), JSON.stringify(voice));
    console.log(`poe2 class lines: ${voice.length}`);
  }
  const npc = all.filter(x => Array.isArray(x.npcs) && x.npcs.length)
    .map(x => ({ text: x.text, npcs: x.npcs.map(n => n.short_name || n.name).filter(Boolean) }));
  await writeFile(join(OUT, `repoe${game}-npc.json`), JSON.stringify(npc));
  console.log(`poe${game} npc lines: ${npc.length}`);
}
