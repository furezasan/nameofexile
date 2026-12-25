// Downloads from Path of Building (PoE1 and PoE2) into tools/raw/: PoE1's passive tree (GGG's own are in fetch-ggg.mjs) and the one of Legacy of Phrecia,
// the gem list (skills and supports), the item / flask / jewel / charm mod lists and unique flavour text.
// With "effects": only the uniques' effect text and the skills' descriptions (tools/raw/effects/).
// Usage: node tools/fetch-pob.mjs [effects]     then: node tools/build-data.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "raw");
const UA = "NameOfExile-datafetch/0.1";
const REPOS = {
  1: { repo: "PathOfBuildingCommunity/PathOfBuilding", branch: "dev", file: "tree.lua",
       data: ["Gems.lua", "ModExplicit.lua", "ModFlask.lua", "ModJewel.lua", "FlavourText.lua", "Spectres.lua"] },
  2: { repo: "PathOfBuildingCommunity/PathOfBuilding-PoE2", branch: "dev",
       data: ["Gems.lua", "ModItem.lua", "ModFlask.lua", "ModCharm.lua", "ModJewel.lua", "FlavourText.lua", "Spectres.lua"] }
};

async function get(url, json) {
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return json ? res.json() : res.text();
}

await mkdir(OUT, { recursive: true });
const EFFECTS = {
  Uniques: "amulet axe belt body boots bow claw crossbow dagger flail flask focus gloves helmet jewel mace quiver ring sceptre shield spear staff sword talisman wand".split(" "),
  Skills: "act_dex act_int act_str sup_dex sup_int sup_str".split(" ")
};
async function effects(game, { repo, branch }) {
  await mkdir(join(OUT, "effects"), { recursive: true });
  await Promise.all(Object.entries(EFFECTS).flatMap(([dir, names]) => names.map(async name => {
    const text = await get(`https://raw.githubusercontent.com/${repo}/${branch}/src/Data/${dir}/${name}.lua`).catch(e => (/^404/.test(e.message) ? null : Promise.reject(e)));      // PoE1 has no spears
    if (text) await writeFile(join(OUT, "effects", `pob${game}-${dir.toLowerCase()}-${name}.lua`), text);
  })));
  console.log(`poe${game} effects done`);
}
const onlyEffects = process.argv[2] === "effects";
for (const [game, { repo, branch, file, data }] of Object.entries(REPOS)) {
  await effects(game, { repo, branch });
  if (onlyEffects) continue;
  for (const name of data) {
    const text = await get(`https://raw.githubusercontent.com/${repo}/${branch}/src/Data/${name}`);
    await writeFile(join(OUT, `pob${game}-${name.toLowerCase()}`), text);
    console.log(`poe${game} ${name}: ${(text.length / 1e6).toFixed(1)} MB`);
  }
  if (!file) continue;
  // Newest plain version folder, e.g. 3_30 or 1_0 (skip ruthless / alternate / legion).
  const dirs = await get(`https://api.github.com/repos/${repo}/contents/src/TreeData?ref=${branch}`, true);
  const versions = dirs.filter(d => d.type === "dir" && /^\d+_\d+$/.test(d.name))
    .map(d => d.name).sort((a, b) => {
      const [a1, a2] = a.split("_").map(Number), [b1, b2] = b.split("_").map(Number);
      return a1 - b1 || a2 - b2;
    });
  const latest = versions[versions.length - 1];
  const text = await get(`https://raw.githubusercontent.com/${repo}/${branch}/src/TreeData/${latest}/${file}`);
  const ext = file.split(".").pop();
  await writeFile(join(OUT, `pob${game}-tree.${ext}`), text);
  await writeFile(join(OUT, `pob${game}-tree.version`), latest);
  // The newest tree with an event's own ascendancies (data/events.txt), e.g. 3_28_alternate
  const other = dirs.filter(d => /^\d+_\d+_alternate$/.test(d.name)).map(d => d.name).sort((a, b) => a.localeCompare(b, "en", { numeric: true })).pop();
  if (other) { await writeFile(join(OUT, `pob${game}-tree-phrecia.${ext}`), await get(`https://raw.githubusercontent.com/${repo}/${branch}/src/TreeData/${other}/${file}`)); console.log(`poe${game} tree ${other}`); }
  console.log(`poe${game} tree ${latest}: ${(text.length / 1e6).toFixed(1)} MB`);
}
