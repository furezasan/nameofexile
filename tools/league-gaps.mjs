// What a league's own page on poedb or poe2db lists that the league does not have yet. For a new league, or to see if an old one is complete.
// Usage: node tools/league-gaps.mjs            fetches the pages into tools/raw/leagues (one at a time, with a pause) and lists the gaps
//        node tools/league-gaps.mjs 2 Ritual   one league          --rows prints them as rows for tools/league-things.tsv
// "untied": the name is known, so a row in tools/league-things.tsv is enough. "unknown": it needs a line in tools/data-additions.txt first. Read them before adding: a page also lists what is only like the league
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url), RAW = new URL("raw/leagues/", import.meta.url), g = require("../tests/load.js");
const [one, ...rest] = process.argv.slice(2).filter(a => a[0] !== "-"), only = rest.join(" "), asRows = process.argv.includes("--rows");
// Where the page is not called what the league is
const PAGES = { 1: { "Covens of Umbra": "Covens", "Keepers of the Flame": "Keepers", "Mercenaries of Trarthus": "Mercenaries", "Curse of the Allflame": "Allflame", "Lake of Kalandra": "Kalandra" }, 2: {} };
const plain = s => s.replace(/<[^>]*>/g, " ").replace(/&#0?39;/g, "'").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const NOT = /MTX|Quest|Text Audio|FlavourText|Topic|Community|About Site|^News|^Sites|Minimap|Builds|Supported|mods? \/|Mod \/|Weapon|Ref \/|Stash|Topology|Doodad|Skill|Gem|Buff|Version|Level Effect|Flavours|Attr/, THINGS = /Item \/|Passive|Atlas Tree|Unique \/|Essence \/|Monster/;
const CATS = ["mechitem", "currency", "socket", "unique", "mechanic", "boss", "god", "monster", "place", "faction"], NOISE = /^(?:Edit|CC BY|Mastery|Reset|Item|Unique|Community|Version |.*\/\d+ ?$|.*Acronym$)|_|:|^(?:Boots|Gloves|Helmets|Body Armours|Shields|Bows|Wands|Claws|Daggers|Staves|Sceptres|Foci|Amulets|Rings|Belts|Quivers|Spears|Bucklers|Crossbows|Talismans|Quarterstaves|Traps|(?:One|Two) Hand .*)$/;

mkdirSync(RAW, { recursive: true });
for (const v of one ? [one] : ["1", "2"]) for (const e of g.entries.filter(e => e.cat === "league" && !e.hidden && (e.game === "b" || e.game === v) && (!only || e.name === only))) {
  const page = (PAGES[v][e.name] || e.name).replace(/ /g, "_"), file = new URL(v + "-" + page + ".html", RAW);
  if (!existsSync(file)) {
    const res = await fetch((v === "1" ? "https://poedb.tw/us/" : "https://poe2db.tw/us/") + page, { headers: { "User-Agent": "Mozilla/5.0 (compatible; NameOfExile-datafetch/0.1)" } });
    writeFileSync(file, res.ok ? await res.text() : ""); await new Promise(r => setTimeout(r, 900));
  }
  const html = readFileSync(file, "utf8"); if (!html) { console.log("== " + e.name + " " + v + ": no page"); continue; }
  const near = new Set(g.heaps(e.id, v).filter(h => h.d <= 1).flatMap(h => h.names.map(n => n.toLowerCase()))), far = new Set(g.heaps(e.id, v).filter(h => h.kind === "cameWith").flatMap(h => h.names.map(n => n.toLowerCase())));
  const untied = new Map(), unknown = new Set();
  html.split(/(?=<h[1-6][^>]*>)/).slice(1).forEach((part, i) => {
    const head = plain((/^<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/.exec(part) || [])[1] || ""), bosses = (/Boss(?:es)?\s*<\/t[dh]>\s*<td[^>]*>([\s\S]*?)<\/td>/.exec(part) || [])[1];
    const from = THINGS.test(head) && !NOT.test(head) ? part : i === 0 && bosses ? bosses : ""; if (!from) return;
    for (const m of from.matchAll(/<a [^>]*>([\s\S]*?)<\/a>/g)) {
      const said = plain(m[1]); if (said.length < 4 || said.length > 60 || NOISE.test(said) || said === e.name) continue;
      let hit = null; const w = said.split(" ");      // "Headhunter Leather Belt": a unique with its base after it
      for (let k = w.length; k > 0 && !hit; k--) { const l = g.entries.filter(x => (x.game === "b" || x.game === v) && x.name.toLowerCase() === w.slice(0, k).join(" ").toLowerCase()); hit = k === w.length ? l.find(x => CATS.includes(x.cat)) || (l.length ? "other" : null) : l.find(x => x.cat === "unique"); }
      if (hit === "other") continue;
      if (!hit) unknown.add(said); else if (!near.has(hit.name.toLowerCase()) && !(hit.cat === "unique" && /^Unique/.test(head))) untied.set(hit.name, hit.cat + (far.has(hit.name.toLowerCase()) ? ", came with" : ""));
    }
  });
  if (asRows) { if (untied.size) console.log([e.name, v, [...untied.keys()].join("; ")].join("\t")); }
  else console.log("== " + e.name + " " + v + ": " + near.size + " tied\n   untied " + untied.size + ": " + [...untied].map(([n, c]) => n + " (" + c + ")").join("; ") + "\n   unknown " + unknown.size + ": " + [...unknown].join("; "));
}
