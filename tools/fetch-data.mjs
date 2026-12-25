// Downloads raw game data from the community wikis (Cargo API) into tools/raw/.
// Usage: node tools/fetch-data.mjs [unique|skill|currency|keystone|boss|place]
// Then:  node tools/build-data.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "raw");
const UA = "NameOfExile-datafetch/0.1 (fan name generator)";
const WIKIS = { 1: "https://www.poewiki.net/w/api.php", 2: "https://www.poe2wiki.net/w/api.php" };
const PAGE = 500;

const QUERIES = {
  unique: {
    tables: "items",
    fields: "items.name=name",
    where: { 1: "items.rarity='Unique' AND items.drop_enabled=1 AND items.is_replica=0", 2: "items.rarity='Unique' AND items.drop_enabled=1" },
    group_by: "items.name"
  },
  skill: {
    tables: "items,skill_gems",
    join_on: "items._pageID=skill_gems._pageID",
    fields: {
      1: "items.name=name,skill_gems.primary_attribute=attr,skill_gems.requires_strength=str,skill_gems.requires_dexterity=dex,skill_gems.requires_intelligence=int,skill_gems.gem_tags=tags",
      2: "items.name=name,skill_gems.primary_attribute=attr,skill_gems.strength_percent=str,skill_gems.dexterity_percent=dex,skill_gems.intelligence_percent=int,skill_gems.gem_tags=tags"
    },
    where: "items.class_id='Active Skill Gem' AND items.drop_enabled=1",
    group_by: "items.name"
  },
  currency: {
    tables: "items",
    fields: "items.name=name",
    where: "items.class_id='StackableCurrency' AND items.drop_enabled=1",
    group_by: "items.name"
  },
  keystone: {
    tables: "passive_skills",
    fields: "passive_skills.name=name",
    where: "passive_skills.is_keystone=1 AND passive_skills.is_atlas_passive=0",
    group_by: "passive_skills.name"
  },
  boss: {
    tables: "monsters",
    fields: "monsters.name=name",
    where: "monsters.is_boss=1 AND monsters.rarity_id='unique'",
    group_by: "monsters.name"
  },
  place: {
    tables: "areas",
    fields: "areas.name=name,areas.is_map_area=map",
    where: "areas.is_hideout_area=0 AND areas.is_town_area=0 AND areas.is_labyrinth_airlock_area=0",
    group_by: "areas.name"
  }
};

const per = (v, game) => (v && typeof v === "object" ? v[game] : v);
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function cargo(game, q) {
  const rows = [];
  for (let offset = 0; ; offset += PAGE) {
    const params = new URLSearchParams({
      action: "cargoquery", format: "json", limit: String(PAGE), offset: String(offset),
      tables: q.tables, fields: per(q.fields, game), where: per(q.where, game), group_by: q.group_by
    });
    if (q.join_on) params.set("join_on", q.join_on);
    const res = await fetch(`${WIKIS[game]}?${params}`, { headers: { "User-Agent": UA } });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
    const json = await res.json();
    if (json.error) throw new Error(json.error.info || JSON.stringify(json.error));
    const page = (json.cargoquery || []).map(r => r.title);
    rows.push(...page);
    if (page.length < PAGE) break;
    await sleep(400);
  }
  return rows;
}

await mkdir(OUT, { recursive: true });
const onlyKind = process.argv[2];
for (const game of [1, 2]) {
  for (const [kind, q] of Object.entries(QUERIES)) {
    if (onlyKind && kind !== onlyKind) continue;
    // The PoE2 wiki has no monster data yet; PoE2 bosses stay hand-curated in data/names.txt.
    if (game === 2 && kind === "boss") continue;
    try {
      const rows = await cargo(game, q);
      await writeFile(join(OUT, `poe${game}-${kind}.json`), JSON.stringify(rows, null, 1));
      console.log(`poe${game} ${kind}: ${rows.length}`);
    } catch (e) {
      console.error(`poe${game} ${kind}: FAILED ${e.message}`);
    }
    await sleep(400);
  }
}
