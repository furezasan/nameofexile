// Downloads item affix names and monster names from poedb.tw (PoE1) and poe2db.tw (PoE2)
// into tools/raw/. Polite: one request at a time with a pause.
// Usage: node tools/fetch-poedb.mjs [mods|monsters|mtx|atlas|areas|maps|quests|talk|leagues|cards] [1|2]     then: node tools/build-data.mjs
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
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

const foulborn = html => [...new Set([...html.matchAll(/<a class="UniqueItems UniqueItem"[^>]*>([^<]+)<\/a>/g)].map(m => plain(m[1])))];
// An area's page: for each area of that name, the bosses fought there and the line the game shows for it
const plain = t => t.replace(/<[^>]*>/g, "").replace(/&#0?39;|&apos;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const linked = html => [...html.matchAll(/<a [^>]*>([^<]+)<\/a>/g)].map(m => plain(m[1])).filter(n => !/DNT/.test(n)), saying = html => plain((/<div class="FlavourText">([\s\S]*?)<\/div>/.exec(html) || [])[1] || "");
const areaPage = html => new Map(html.split(/(?=<div class="property">Id: )/).slice(1).map(p => [(/^<div class="property">Id: <span[^>]*>([^<]+)</.exec(p) || [])[1], { bosses: linked((/Boss Fights: ([\s\S]*?)<\/span><\/div>/.exec(p) || [])[1] || ""), says: saying(p) }]));
const pageOf = name => name === "Krillson, Master Fisherman" ? "Krillson%2C_Master_Fisherman" : name.replace(/ /g, "_").replace(/['’,]/g, "").replace("ö", "%C3%B6");
const areasOf = async game => Object.values(JSON.parse(await get("https://repoe-fork.github.io/" + (game === 2 ? "poe2/" : "") + "world_areas.min.json")));

const only = process.argv[2];
const games = process.argv[3] ? [Number(process.argv[3])] : [1, 2];
await mkdir(OUT, { recursive: true });
for (const game of games) {
  const base = SITES[game];
  if (!only || only === "areas") {
    // Story areas and towns: what each leads to and the line the game shows for it, with the bosses met there
    const all = await areasOf(game);
    const story = all.filter(a => (game === 1 ? /^[12]_\d+_/ : /^G\d+_(?!WorldMap)|^G_Endgame_Town/).test(a.id) && !/unused|DNT/i.test(a.name)), ids = new Map(all.map(a => [a.id, a])), rows = [];
    for (const name of new Set(story.map(a => a.name))) {
      let html = ""; try { html = await get(base + pageOf(name)); } catch { console.log("no page: " + name); }
      const parts = areaPage(html);
      for (const a of story.filter(a => a.name === name)) {
        const { bosses = [], says = "" } = parts.get(a.id) || {};
        rows.push({ id: a.id, name, act: a.act, town: !!a.is_town, to: [...new Set((a.connections || []).map(c => ids.get(c)?.name).filter(n => n && n !== name))], bosses, says });
      }
      await sleep(PAUSE);
    }
    await writeFile(join(OUT, `poedb${game}-areas.json`), JSON.stringify(rows, null, 1));
    console.log(`poe${game} areas: ${rows.length}, with a boss ${rows.filter(r => r.bosses.length).length}, with a line ${rows.filter(r => r.says).length}`);
    if (only) continue;
  }
  if (game === 1 && (!only || only === "cards")) {
    // What each divination card turns into, by the first line of its reward: "10x Exalted Orb". A card that no longer drops says Disabled
    const cards = new Map(), html = await get(base + "Divination_Cards");
    for (const m of html.matchAll(/<a class="divination DivinationCard"[^>]*>([^<]+)<\/a>((?:(?!DivinationCard")[\s\S])*?)<div class="explicitMod">(?:<span class="(\w+)">([^<]+)<\/span>|([^<]+))/g)) if (!cards.has(plain(m[1]))) cards.set(plain(m[1]), [m[3] || "", plain(m[4] || m[5])]);
    await writeFile(join(OUT, "poedb1-cards.json"), JSON.stringify([...cards], null, 1));
    console.log(`poe1 cards: ${cards.size}`);
    if (only) continue;
  }
  if (!only || only === "leagues") {
    // Every league with its version and first day; the league each unique came out in; and the league folders the game keeps a character's files in
    const table = [...(await get(base + "League")).replace(/<script[\s\S]*?<\/script>/g, "").matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(m => [...m[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(c => plain(c[1]).replace(/&lt;/g, "<").replace(/&gt;/g, ">")));
    const leagues = table.filter(r => /^\d\.\d+(\.\d+)?$/.test(r[0]) && /^\d{4}-\d\d-\d\d$/.test(r[3] || "")).map(r => ({ version: r[0], name: r[1].replace(/ ?<.*>/, ""), with: (/<(.*)>/.exec(r[1]) || [])[1] || "", from: r[3] }));
    await writeFile(join(OUT, `poedb${game}-leagues.json`), JSON.stringify(leagues, null, 1));
    await writeFile(join(OUT, `poedb${game}-areaids.json`), JSON.stringify((await areasOf(game)).filter(a => a.name && !/unused|DNT/i.test(a.name)).map(a => [a.id, a.name])));
    // Each unique's base: flasks, jewels and maps too
    const madeOn = new Map([...(await get(base + "Unique_item")).matchAll(/<span class="uniqueName">([^<]+)<\/span>\s*<span class="uniqueTypeLine">([^<]+)</g)].map(m => [plain(m[1]), plain(m[2])]));
    globalThis.window = {}; for (const f of ["themes", "data", "words", "data.game", "classes.game", "generator"]) createRequire(import.meta.url)("../js/" + f + ".js");
    const { entries } = window.NOE.createGenerator(window.NOE_DATA, window.NOE_GAME_CLASSES, window.NOE_GAME_DATA), file = join(OUT, `poedb${game}-since.json`), done = JSON.parse(await readFile(file, "utf8").catch(() => "{}"));
    const todo = entries.filter(e => (e.game === "b" || e.game === String(game)) && ["unique", "boss", "god"].includes(e.cat) && !(e.cat + "|" + e.name in done)); let n = 0;
    // The ones that are not in that list, such as old event prizes, say it on their own page
    const flat = s => s.normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase(), had = new Set([...madeOn.keys()].map(flat));
    for (const e of entries) if (e.cat === "unique" && (e.game === "b" || e.game === String(game)) && !had.has(flat(e.name))) {
      const res = await fetch(base + pageOf(e.name), { headers: { "User-Agent": UA } }), on = res.ok && plain((/BaseType<\/div>\s*<div class="value">([\s\S]*?)<\/div>/.exec(await res.text()) || [])[1] || ""); if (on) madeOn.set(e.name, on); await sleep(300);
    }
    await writeFile(join(OUT, `poedb${game}-uniquebases.json`), JSON.stringify([...madeOn]));
    // The uniques with a Foulborn version
    if (game === 1) await writeFile(join(OUT, "poedb1-foulborn.json"), JSON.stringify(foulborn(await get(base + "Foulborn"))));
    const work = async () => {
      for (let e; (e = todo.shift());) {
        let html = null;
        for (const url of new Set([pageOf(e.name), encodeURIComponent(e.name.replace(/ /g, "_").replace(/['’]/g, "")), encodeURIComponent(e.name.replace(/ /g, "_").replace("Mjolner", "Mjölner").replace("Doppelganger", "Doppelgänger").replace("Maelstrom", "Maelström"))])) { const res = await fetch(base + url, { headers: { "User-Agent": UA } }).catch(() => null); if (!res) continue; if (res.status === 429 || res.status === 403) { console.log("told to stop: " + res.status); todo.length = 0; return; } if (res.ok) { html = await res.text(); if (html) break; } await sleep(300); }
        const of = {}; if (html && e.cat !== "unique") for (const m of html.matchAll(/Metadata\/(?:Monsters|NPC)\/(?:League\/)?([A-Za-z]+)\//g)) of[m[1]] = (of[m[1]] || 0) + 1;
        done[e.cat + "|" + e.name] = html === null ? null : e.cat === "unique" ? plain((/Release Version<\/div>\s*<div class="value">([\s\S]*?)<\/div>/.exec(html) || [])[1] || "") : of;
        if (++n % 50 === 0) await writeFile(file, JSON.stringify(done, null, 1)); await sleep(300);
      }
    };
    await Promise.all([work(), work()]);
    await writeFile(file, JSON.stringify(done, null, 1));
    console.log(`poe${game} leagues: ${leagues.length}, looked up ${Object.keys(done).length}, no page ${Object.values(done).filter(v => v === null).length}`);
    if (only) continue;
  }
  if (!only || only === "quests") {
    // Each act's quests, with what the game's journal says of them
    const rows = [];
    for (let act = 1; act <= (game === 1 ? 11 : 9); act++) {
      let html = ""; try { html = await get(base + "Act_" + act); } catch { console.log("no page: Act " + act); continue; }
      const part = html.split(/<h5 class="card-header">/).find(p => /^\s*Act \d+ Quest \//.test(p)) || "";
      for (const c of part.split('<div class="col">').slice(1)) {
        const name = plain((/<a class="Quest"[^>]*>([^<]+)<\/a>/.exec(c) || [])[1] || ""), of = [...c.matchAll(/<div class="property">([^<]+)<\/div>/g)].map(m => plain(m[1])), says = plain((/<div class="implicitMod">([\s\S]*?)<\/div>/.exec(c) || [])[1] || "");
        if (name && !/DNT|unused/i.test(name + says)) rows.push({ name, act: +(/^Act (\d+)$/.exec(of.find(t => /^Act \d+$/.test(t)) || "") || [, act])[1], kind: of[0] || "", says });
      }
      await sleep(PAUSE);
    }
    await writeFile(join(OUT, `poedb${game}-quests.json`), JSON.stringify(rows, null, 1));
    console.log(`poe${game} quests: ${rows.length}, with a line ${rows.filter(r => r.says).length}`);
    if (only) continue;
  }
  if (!only || only === "talk") {
    // What the people in the towns say, each line under its topic. A topic is often a quest
    const folk = (await readFile(new URL("../data/town-folk.tsv", import.meta.url), "utf8")).split(/\r?\n/).map(l => l.split("\t")).filter(r => r[1] === String(game)).flatMap(r => r[2].split(", ")).map(w => w === "HoodedOne" ? "The Hooded One" : w).concat(game === 1 ? "Krillson, Master Fisherman" : []), rows = [];
    // Dialla's page is Lady Dialla's: the name as the game's dialogue has it
    const full = [...new Set(JSON.parse(await readFile(join(OUT, `repoe${game}-npc.json`), "utf8")).flatMap(x => x.npcs || []))];
    for (const who of new Set(folk)) {
      let html = "";
      for (const w of new Set([...full.filter(f => f === who), ...full.filter(f => f.split(/[ ,]+/).includes(who)).slice(0, 3), who])) { const res = await fetch(base + pageOf(w), { headers: { "User-Agent": UA } }); if (res.ok) html = await res.text(); if (/ — <strong>/.test(html)) break; await sleep(300); }
      if (!/ — <strong>/.test(html)) { console.log("nothing said by " + who); continue; }
      for (const m of html.matchAll(/<tr><td>((?:(?!<\/td>)[\s\S])*?)<br\s*\/?>([^<>]+?) — <strong>([^<]+)<\/strong>/g)) rows.push({ topic: plain(m[2]), who: plain(m[3]), text: plain(m[1].replace(/<br\s*\/?>|<continue>/g, " ")) });
      await sleep(PAUSE);
    }
    await writeFile(join(OUT, `poedb${game}-talk.json`), JSON.stringify(rows, null, 1));
    console.log(`poe${game} talk: ${rows.length} lines, ${new Set(rows.map(r => r.who)).size} people`);
    if (only) continue;
  }
  if (!only || only === "maps") {
    // Endgame maps and boss arenas. PoE2 has one page with all of them; PoE1 has a page for each
    const MAPS = game === 1 ? /^(MapWorlds|MapAtziri|BreachBoss|BestiaryLeague_|AbyssLeague|AtlasExilesBoss|DelveBoss|Synthesis_(Boss|MapBoss)|HeistBoss|MavenBoss|Incursion_Temple1$|Expedition|AzmeriLeagueBoss|SettlersBoss|EndGame_Labyrinth_boss)/ : /^(Map|Expedition|Abyss)/;
    const rows = [], done = new Map(), add = (id, name, { bosses, says }) => { const had = done.get(name); if (!had) { const r = { id, name, bosses: [...new Set(bosses)], says }; done.set(name, r); rows.push(r); } else { had.bosses = [...new Set([...had.bosses, ...bosses])]; had.says ||= says; } };
    if (game === 2) for (const c of (await get(base + "Waystones")).split('<div class="col">').slice(1)) { const name = plain((/<a class="WorldAreas"[^>]*>([^<]+)<\/a>/.exec(c) || [])[1] || ""); if (name && !/DNT|Hideout/.test(name)) add("", name, { bosses: linked((/Boss Fights: ([\s\S]*?)<\/div>/.exec(c) || [])[1] || ""), says: saying(c) }); }
    const all = (await areasOf(game)).filter(a => MAPS.test(a.id) && a.bosses.length && !/DNT/.test(a.name) && !(done.get(a.name)?.bosses.length)), few = +process.argv[4] || Infinity; let n = 0;
    for (const name of new Set(all.map(a => a.name))) {
      if (n++ >= few) break;
      const res = await fetch(base + pageOf(name), { headers: { "User-Agent": UA } }), page = res.ok ? areaPage(await res.text()) : new Map(), here = all.filter(a => a.name === name && page.has(a.id));
      if (!here.length) console.log("no page: " + name + " " + res.status); for (const a of here) add(a.id, name, page.get(a.id));
      await sleep(PAUSE);
    }
    if (few === Infinity) await writeFile(join(OUT, `poedb${game}-maps.json`), JSON.stringify(rows, null, 1)); else console.log(JSON.stringify(rows.slice(-few)));
    console.log(`poe${game} maps: ${rows.length}, with a boss ${rows.filter(r => r.bosses.length).length}, with a line ${rows.filter(r => r.says).length}`);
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
