// The creatures our other sources leave without a type, looked up on their own pages of poedb.tw and poe2db.tw: what the game files them under, and its tags for them.
// Into tools/raw/poedb{1,2}-creatures.json. A name that was looked up once is not asked for again, found or not. One request at a time for each site, with a pause.
// Usage: node tools/fetch-creatures.mjs [database]     then: node tools/build-facts.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const SITES = { 1: "https://poedb.tw/us/", 2: "https://poe2db.tw/us/" }, UA = "Mozilla/5.0 (compatible; NameOfExile-datafetch/0.1)", sleep = ms => new Promise(r => setTimeout(r, ms));
const db = new DatabaseSync(process.argv[2] || new URL("names.db", import.meta.url), { readOnly: true });
const open = g => db.prepare("SELECT DISTINCT name FROM name n WHERE kind IN ('monster', 'beast', 'boss') AND game IN (?, 'b') AND NOT EXISTS (SELECT 1 FROM fact f WHERE f.name = n.name AND f.game = ? AND f.field = 'creature' AND (f.source != 'ours' OR n.kind = 'boss')) ORDER BY kind = 'boss', name").all(String(g), +g).map(r => r.name);
const pageOf = name => encodeURIComponent(name.replace(/ /g, "_").replace(/['’,]/g, ""));
const read = html => {
  const list = [...new Set([...html.matchAll(/^minions\["(Metadata\/Monsters\/[^"]+)"\]/gm)].map(m => m[1]))], tags = [...html.matchAll(/<th>Tags<td>(.*?)<\/table>/gs)].map(m => [...m[1].matchAll(/<i>([^<]+)<\/i>/g)].map(x => x[1]));
  return { is: [...new Set([...html.matchAll(/alt="Category(\w+)"/g)].map(m => m[1]))], ids: list, tags };
};
await Promise.all(Object.keys(SITES).map(async g => {
  const file = new URL(`raw/poedb${g}-creatures.json`, import.meta.url), rows = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [], had = new Set(rows.map(r => r.name)), todo = open(g).filter(n => !had.has(n)), save = () => writeFileSync(file, JSON.stringify(rows, null, 1));
  console.log("poe" + g, todo.length, "to look up"); let failed = 0;
  for (const name of todo) {
    let res; try { res = await fetch(SITES[g] + pageOf(name), { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) }); } catch { failed++; await sleep(2000); continue; }
    if (res.status === 429 || res.status === 403) { console.log("poe" + g, "the site says no:", res.status); break; }
    if (res.ok) rows.push({ name, ...read(await res.text()) }); else if (res.status === 404) rows.push({ name, none: true }); else failed++;
    if (rows.length % 25 === 0) save(); await sleep(700);
  }
  save(); console.log("poe" + g, "done:", rows.filter(r => r.is && (r.is.length || r.tags.length)).length, "found,", rows.filter(r => r.none || !r.is.length && !r.tags.length).length, "without,", failed, "failed");
}));
