// The writings of the game with their texts: [{ game, name, by, league, texts }]. data/writings.txt says which they are.
// Needs the files tools/fetch-repoe.mjs puts in tools/raw/.
import { readFileSync } from "node:fs";
const file = f => readFileSync(new URL(f, import.meta.url), "utf8");
const bare = n => n.replace(/[!.?]+$/, "").replace(/ (?:[IVX]+|\d)$/, "");
const PART = { I: 1, II: 2, III: 3, IV: 4, V: 5, VI: 6, VII: 7 }, part = n => { const p = / ([IVX]+|\d)$/.exec(n); return p ? PART[p[1]] || +p[1] : 0; };
// <b>{A title} stands on a line of its own; a gap in the stone is "[...]"
const text = s => String(s).replace(/<(?:b|bold)>\{([^}]*)\}\s*/g, "$1\n").replace(/<continue>|<br\s*\/?>/g, "\n").replace(/\[?\.{3,}\s*(?:<[a-z]+>)?\{illegible\}?[.\s]*\]?|\[\.{4,}\]/g, "[...]").replace(/<[^>]*>/g, "").replace(/[{}]/g, "").replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").trim();
export const writings = file("../data/writings.txt").split(/\r?\n/).filter(l => l && !l.startsWith("//")).map(l => { const [n, by = "", league = ""] = l.split("|").map(s => s.trim()); if (!/^[12] ./.test(n)) throw new Error("writings.txt: " + l); return { game: n[0], name: n.slice(2), by, league, texts: [] }; });
for (const g of ["1", "2"]) {
  const at = new Map(writings.filter(w => w.game === g).map(w => [w.name, w])), found = [];
  for (const x of JSON.parse(file(`raw/repoe${g}-npc.json`))) for (const n of x.npcs || []) if (at.has(bare(n)) && x.text && !/\b(?:DNT|UNUSED|NOAUDIO)\b/.test(x.text)) found.push([at.get(bare(n)), part(n), text(x.text)]);
  for (const [w, , t] of found.sort((a, b) => a[1] - b[1])) if (t && !w.texts.includes(t)) w.texts.push(t);
}
for (const w of writings) if (!w.texts.length) throw new Error("nothing written: " + w.name);
