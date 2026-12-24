// Downloads item affix names and monster names from poedb.tw (PoE1) and poe2db.tw (PoE2)
// into tools/raw/. Polite: one request at a time with a pause.
// Usage: node tools/fetch-poedb.mjs [mods|monsters|mtx|atlas|areas] [1|2]     then: node tools/build-data.mjs
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "raw");
const UA = "Mozilla/5.0 (compatible; NameOfExile-datafetch/0.1)";
const SITES = { 1: "https://poedb.tw/us/", 2: "https://poe2db.tw/us/" };
const PAUSE = 900;

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function get(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: { "User-Agent": UA } });
    if (res.ok) return res.text();
    await sleep(3000);
  }
  throw new Error("failed " + url);
}

const only = process.argv[2];
const games = process.argv[3] ? [Number(process.argv[3])] : [1, 2];
await mkdir(OUT, { recursive: true });
for (const game of games) {
  const base = SITES[game];
  if (!only || only === "areas") {
    // Story areas and towns: what each leads to and the line the game shows for it, with the bosses met there
    const plain = t => t.replace(/<[^>]*>/g, "").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
    const all = Object.values(JSON.parse(await get("https://repoe-fork.github.io/" + (game === 2 ? "poe2/" : "") + "world_areas.min.json")));
    const story = all.filter(a => (game === 1 ? /^[12]_\d+_/ : /^G\d+_(?!WorldMap)|^G_Endgame_Town/).test(a.id) && !/unused|DNT/i.test(a.name)), ids = new Map(all.map(a => [a.id, a])), rows = [];
    for (const name of new Set(story.map(a => a.name))) {
      let html = ""; try { html = await get(base + name.replace(/ /g, "_").replace(/['’,]/g, "")); } catch { console.log("no page: " + name); }
      const parts = html.split(/(?=<div class="property">Id: )/).slice(1);
      for (const a of story.filter(a => a.name === name)) {
        const part = parts.find(p => plain(p.slice(0, 160)).startsWith("Id: " + a.id + " ") || new RegExp("^<div class=\"property\">Id: <span[^>]*>" + a.id + "</span>").test(p)) || "";
        rows.push({ id: a.id, name, act: a.act, town: !!a.is_town, to: [...new Set((a.connections || []).map(c => ids.get(c)?.name).filter(n => n && n !== name))],
          bosses: [...((/Boss Fights: ([\s\S]*?)<\/span><\/div>/.exec(part) || [])[1] || "").matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map(m => plain(m[1])), says: plain((/<div class="FlavourText">([\s\S]*?)<\/div>/.exec(part) || [])[1] || "") });
      }
      await sleep(PAUSE);
    }
    await writeFile(join(OUT, `poedb${game}-areas.json`), JSON.stringify(rows, null, 1));
    console.log(`poe${game} areas: ${rows.length}, with a boss ${rows.filter(r => r.bosses.length).length}, with a line ${rows.filter(r => r.says).length}`);
    if (only) continue;
  }
  if (game === 2 && (!only || only === "atlas")) {
    // The PoE2 atlas: every named passive with its mods and its sub-tree, the masters' own passives, and (from the tree file) what is next to what
    const strip = s => s.replace(/<[^>]*>/g, "").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(), rows = [];
    {
      const html = (await get(base + "Atlas_passive_skill")).replace(/<script[\s\S]*?<\/script>/g, ""), at = [...html.matchAll(/<a[^>]*>([^<]{3,60})<\/a>(?:<\/div>)?\s*(?=<div class="(?:property|separator|implicitMod|explicitMod))/g)];
      at.forEach((m, i) => {
        const b = html.slice(m.index, at[i + 1] ? at[i + 1].index : m.index + 4000), stats = [...b.matchAll(/<div class="(?:implicitMod|explicitMod)">([\s\S]*?)<\/div>/g)].map(x => strip(x[1]));
        rows.push({ name: strip(m[1]), tree: (/SubTree: <span[^>]*>([^<]*)/.exec(b) || [])[1] || "", stats, near: [] });
      });
      await sleep(PAUSE);
    }
    for (const m of (await get(base + "Atlas_Masters")).matchAll(/justify-content-between">([^<]{3,60})<span>([A-Z][a-z]+)(?:'|&#0?39;)s [A-Z][a-z]+ T\d<\/span><\/div>([\s\S]*?)(?=justify-content-between|<footer|$)/g)) rows.push({ name: strip(m[1]), tree: m[2], stats: [...m[3].matchAll(/<div class="magicitem">([\s\S]*?)<\/div>/g)].map(x => strip(x[1])), near: [] });
    await sleep(PAUSE);
    const tree = Object.values(JSON.parse(await get("https://poe2db.tw/data/atlas-skill-tree/0.5/data_us.json")).nodes), ids = new Map(tree.map(n => [String(n.skill), n])), next = new Map(), names = new Set(rows.map(r => r.name));
    for (const n of tree) for (const c of [...(n.connections || []).map(c => c.id), ...(n.out || []), ...(n.in || [])]) for (const [a, b] of [[String(n.skill), String(c)], [String(c), String(n.skill)]]) next.set(a, [...(next.get(a) || []), b]);
    for (const r of rows) {
      const from = tree.find(n => n.name === r.name && (n.isNotable || n.isKeystone)); if (!from) continue;
      const seen = new Set([String(from.skill)]); let edge = [...seen];
      for (let d = 0; d < 6 && r.near.length < 4; d++) { const out = []; for (const a of edge) for (const b of next.get(a) || []) if (!seen.has(b) && ids.has(b)) { seen.add(b); out.push(b); const x = ids.get(b); if ((x.isNotable || x.isKeystone) && x.name !== r.name && names.has(x.name) && r.near.length < 4) r.near.push(x.name); } edge = out; }
      r.big = true;
    }
    await writeFile(join(OUT, "poedb2-atlastree.json"), JSON.stringify(rows, null, 1));
    console.log("poe2 atlas:", rows.length, "passives");
    await sleep(PAUSE);
  }
  if (only === "atlas") continue;
  // What the PoE1 classes say: each class page has a "Text Audio" table (line, event, who says it)
  if (game === 1 && (!only || only === "voice")) {
    const said = [];
    for (const cls of ["Marauder", "Duelist", "Ranger", "Shadow", "Witch", "Templar", "Scion"]) {
      const html = await get(base + cls), from = html.indexOf(`id="${cls}TextAudio"`), part = from < 0 ? "" : html.slice(from, html.indexOf("</tbody>", from));
      let n = 0;
      for (const m of part.matchAll(/<tr><td>([\s\S]*?)<br\/>([A-Za-z0-9_]*) — <strong>([^<]+)<\/strong>/g)) if (m[3].trim() === cls && m[1].trim()) { said.push({ text: m[1].trim(), event: m[2], characters: [cls] }); n++; }
      console.log(`poe1 ${cls}: ${n} lines`);
      await sleep(PAUSE);
    }
    await writeFile(join(OUT, "poedb1-voice.json"), JSON.stringify(said, null, 1));
  }
  if (only === "voice") continue;
  if (!only || only === "mtx") {
    // MTX armour sets: every set has a "<Set> Body Armour" piece in the microtransaction list.
    const html = await get(base + "Microtransactions");
    const sets = [...new Set([...html.matchAll(/>([A-Z][A-Za-z' ]{2,36}) Body Armour</g)].map(m => m[1].trim()))]
      .filter(n => !/^(Alt|Alternate) /.test(n));
    await writeFile(join(OUT, `poedb${game}-mtx.json`), JSON.stringify(sets.map(name => ({ name })), null, 1));
    console.log(`poe${game} mtx sets: ${sets.length}`);
    await sleep(PAUSE);
    if (only === "mtx") continue;
  }
  if (only !== "monsters") {

  // Item affixes: every item class page embeds its mod pool as JSON with
  // {"Name":"Tyrannical","Level":"83","ModGenerationTypeID":"1"...} (1 = prefix, 2 = suffix).
  const index = await get(base + "Modifiers");
  const pages = [...new Set([...index.matchAll(/href="\/us\/([A-Za-z_]+)#ModifiersCalc"/g)].map(m => m[1]))];
  const mods = new Map();
  for (const [i, page] of pages.entries()) {
    try {
      const html = await get(base + page);
      for (const m of html.matchAll(/"Name":"([^"\\]{2,60})","Level":"(\d+)","ModGenerationTypeID":"([12])"/g)) {
        const key = m[1] + "|" + m[3];
        const prev = mods.get(key);
        if (!prev) mods.set(key, { name: m[1], type: m[3] === "1" ? "prefix" : "suffix", level: Number(m[2]), from: [page] });
        else if (!prev.from.includes(page)) prev.from.push(page);
      }
      process.stdout.write(`\rpoe${game} mods: page ${i + 1}/${pages.length}, ${mods.size} names   `);
    } catch (e) {
      console.error(`\npoe${game} ${page}: ${e.message}`);
    }
    await sleep(PAUSE);
  }
  await writeFile(join(OUT, `poedb${game}-mods.json`), JSON.stringify([...mods.values()], null, 1));
  console.log();
  }
  if (only === "mods") continue;

  // Monsters: the monster index links every variety by name.
  const mon = await get(base + "Monster");
  const names = [...new Set([...mon.matchAll(/<a[^>]*(?:class="MonsterVarieties"|MonsterVarieties_hover)[^>]*>([^<]{3,60})<\/a>/g)].map(m => m[1]))];
  await writeFile(join(OUT, `poedb${game}-monsters.json`), JSON.stringify(names.map(name => ({ name })), null, 1));
  console.log(`poe${game} monsters: ${names.length}`);
  await sleep(PAUSE);
}
