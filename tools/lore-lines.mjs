// The game's own lines, as written: flavour text, NPC dialogue and class voice lines. tools/build-graph.mjs looks for proof in them.
// Needs the files tools/fetch-*.mjs put in tools/raw/.
import { existsSync, readFileSync } from "node:fs";
import { parseLuaTable } from "./lua-table.mjs";
const raw = f => readFileSync(new URL("raw/" + f, import.meta.url), "utf8");
export const tidy = s => String(s).replace(/<br\s*\/?>|<continue>|\r/g, "\n").replace(/^[\s\S]*<td>/, "").replace(/<[^>]*>/g, "").replace(/&#0?39;|’/g, "'").replace(/&quot;|[“”]/g, '"').replace(/&amp;/g, "&").replace(/[{}]|\[\[?|\]\]?/g, "").replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").trim();
export const plain = s => s.toLowerCase().replace(/[^a-z0-9]/g, "");
export const sentences = s => s.split(/\n+/).flatMap(p => p.match(/[^.!?…]+(?:[.!?…]+["')]*|$)/g) || []).map(x => x.trim()).filter(Boolean)
  .reduce((l, x) => { if (l.length && /^[a-z]/.test(x) && /[.…]["')]*$/.test(l[l.length - 1])) l[l.length - 1] += " " + x; else l.push(x); return l; }, []);      // "wait... what" is one sentence

export const flavour = [], spoken = [];
for (const g of ["1", "2"]) {
  for (const u of Object.values(parseLuaTable(raw(`pob${g}-flavourtext.lua`)))) if (u && u.name && u.text) { const t = Object.values(u.text).map(tidy).filter(Boolean); if (t.length) flavour.push({ game: g, name: tidy(u.name), text: t.join("\n") }); }
  for (const x of JSON.parse(raw(`repoe${g}-npc.json`))) spoken.push({ game: g, who: x.npcs || [], text: tidy(x.text) });
  for (const x of JSON.parse(raw(g === "1" ? "poedb1-voice.json" : "repoe2-voice.json"))) spoken.push({ game: g, who: x.characters || [], text: tidy(x.text), hero: true });
  if (existsSync(new URL(`raw/wiki${g}-speech.json`, import.meta.url))) for (const x of JSON.parse(raw(`wiki${g}-speech.json`))) spoken.push({ game: g, who: x.npcs || x.characters, text: tidy(x.text), ...(x.characters ? { hero: true } : {}) });      // what only a wiki has a copy of
}
// The mottos of the bloodlines and the Wildwood ascendancies
for (const a of JSON.parse(raw("ggg1-tree.json")).alternate_ascendancies) flavour.push({ game: "1", name: a.name, text: a.flavourText.split("\n").map(tidy).join("\n"), blood: true });
// PoE2's files still carry lines of PoE1
const first = new Set(); for (let i = 0; i < spoken.length; i++) { const k = spoken[i].text + "|" + spoken[i].who.join(); if (first.has(k)) spoken.splice(i--, 1); else first.add(k); }
