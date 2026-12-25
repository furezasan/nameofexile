// Data quality: which words are the game's and which are ours, whether entries written by hand really exist, and where words run thin.
//   node tools/check-words.mjs            the summary, with every word of our lists in tools/word-origins.tsv and every unproven name in tools/raw/names-to-check.tsv
// A word is "name" when the game names something with it, "text" when only its voice lines, flavour text or mods say it, and "ours" when neither does.
// Reads tools/raw (see the fetch-*.mjs files), so it checks against the downloaded game files and not against our own lists.
import { readFileSync, readdirSync, statSync, writeFileSync, existsSync } from "node:fs";
import { buildGenerator } from "./build-generator.mjs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
const ROOT = join(dirname(fileURLToPath(import.meta.url)), ".."), RAW = join(ROOT, "tools", "raw"), require = createRequire(import.meta.url);
const g = require("../tests/load.js"), T = window.NOE_THEMES;
const clean = s => s.replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))).replace(/&#0?39;|\u2019/g, "'").replace(/&amp;/g, "&").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\\[nrt"]/g, " ").replace(/'/g, "").toLowerCase();
const key = s => clean(s).match(/[a-z]+/g)?.join(" ") || "";

// 1. Entries written by hand, in data/names.txt or data/data-additions.txt: are they in the game files?
const OURS = new Set(["concept", "meta", "build", "class", "own", "expansion", "league"]);      // player talk and our own ideas, never claimed as the game's
const lines = t => { let cat = ""; const out = []; for (const l of t.split(/\r?\n/)) { const h = /^# (\w+)/.exec(l); if (h) { cat = h[1]; continue; } const m = /^([12b]) (.+?)(?= [\[{<|]|$)/.exec(l); if (m && cat && !OURS.has(cat) && !/\| Player term\s*$/.test(l)) out.push({ cat, game: m[1], name: m[2].split(" = ")[0].replace(/(^|[ ,"(])[@^-]+(?=[A-Z])/g, "$1").replace(/\+/g, " ").replace(/~$/, "").trim() }); } return out; };
const byHand = [...lines(window.NOE_DATA).map(x => ({ ...x, from: "names" })), ...lines(readFileSync(join(ROOT, "data/data-additions.txt"), "utf8")).map(x => ({ ...x, from: "data-additions" }))];
const wanted = new Map();
for (const x of byHand) wanted.set(key(x.name), false);
const files = d => readdirSync(d).flatMap(f => { const p = join(d, f); return statSync(p).isDirectory() ? files(p) : [p]; }), said = new Map();
for (const f of files(RAW)) {
  if (/\.(?:log|version|tsv)$|names-checked/.test(f)) continue;
  const w = clean(readFileSync(f, "utf8")).match(/[a-z]+/g) || [];
  const isText = /flavourtext|npc|voice|items/.test(f);
  for (let i = 0; i < w.length; i++) {
    if (isText) said.set(w[i], (said.get(w[i]) || 0) + 1);
    let s = "";
    for (let k = 0; k < 7 && i + k < w.length; k++) { s = k ? s + " " + w[i + k] : w[i]; if (wanted.has(s)) wanted.set(s, true); }
  }
}
const proof = new Set(readFileSync(join(ROOT, "tools/names-confirmed.tsv"), "utf8").split(/\r?\n/).map(l => l.split("\t").slice(0, 2).join(" ")));      // looked up by hand or on poedb
for (const x of byHand) if (proof.has(x.game + " " + x.name)) wanted.set(key(x.name), true);
const lost = byHand.filter(x => x.name && wanted.get(key(x.name)) === false);
writeFileSync(join(ROOT, "tools/raw/names-to-check.tsv"), [...new Set(lost.map(x => x.game + "\t" + x.name + "\t" + x.cat + "\t" + x.from))].join("\n") + "\n");      // for check-names.mjs, and then for a person

// 2. Every word of ours: where it stands, and whether the game has it
const inNames = new Map();
const missing = new Set(lost.map(x => x.name));
for (const e of g.entries) if (!OURS.has(e.cat) && e.cat !== "quote" && !missing.has(e.name)) for (const w of e.name.match(/[A-Za-z]+/g) || []) { const k = w.toLowerCase(); if (!inNames.has(k)) inNames.set(k, e.name); }
const forms = w => [w, w.replace(/s$/, ""), w + "s", w.replace(/ies$/, "y"), w.replace(/es$/, "")];
const origin = w => { w = w.toLowerCase(); return forms(w).some(f => inNames.has(f)) ? "name" : forms(w).some(f => said.has(f)) ? "text" : "ours"; };
const lists = [], take = (group, name, s) => { const l = [...new Set((Array.isArray(s) ? s.join(" ") : String(s || "")).match(/\b[A-Z][a-z]{2,}\b/g) || [])]; if (l.length) lists.push({ group, name, words: l }); };
for (const [k, v] of Object.entries(T.WORDS)) take("theme", k, v);
for (const e of new Set(g.entries.flatMap(e => e.links || []))) { const x = T.conceptWords(e); if (x) take("idea", e, x.slice(0, 2).flat()); }
for (const v of ["1", "2"]) for (const c of window.NOE_CLASSES[v]) for (const a of c.asc) { const n = a.replace(/@/g, ""), p = T.patronOf(n, v); if (p) take("ascendancy", v + " " + n, p.images.concat(p.titles)); }
for (const row of (window.NOE_BROAD + "\n" + window.NOE_COLOURS).split("\n")) if (row.includes(": ")) take("concept", row.split(": ")[0], row.split(": ")[1].split("|").slice(0, 2).join(" "));
for (const row of window.NOE_ACTIVE.split("\n")) if (row.includes(": ")) take("verb forms", row.split(": ")[0], row.split(": ")[1].replace(/\/\w*/g, ""));
for (const [i, row] of (window.NOE_PIECES + "|" + window.NOE_PIECES_A).split("|").entries()) take("synonym", row.split(" ")[0] || String(i), row.split(" ").slice(1));
for (const row of window.NOE_SIGN_WORDS.split("|")) if (row.includes(": ")) take("unique trait", row.split(": ")[0].trim(), row.split(": ")[1].split("/").slice(0, 2).join(" "));
buildGenerator();
const src = readFileSync(join(ROOT, "js/generator.js"), "utf8");
for (const [name, group] of [["MOOD_HUES", "colour"], ["MOOD_MORE", "trait"], ["KIND_WORDS", "kind"], ["PAIRS", "attribute"], ["BRANCHES", "attribute"], ["CAPSULE_LOOKS", "class look"], ["ASC_LOOKS", "class look"], ["TRAIT_WORDS", "trait"]]) {
  const i = src.indexOf("const " + name + " = {"), body = src.slice(i, src.indexOf("};", i));
  for (const m of body.matchAll(/([\w"' ]+):\s*(?:"([^"]+)"|\[([^\]]+)\]|\{([^}]+)\})/g)) take(group, name + "." + m[1].trim().replace(/"/g, ""), m[2] || m[3] || m[4]);
}
const rows = new Map();
for (const l of lists) for (const w of l.words) { if (!rows.has(w)) rows.set(w, { origin: origin(w), at: [] }); rows.get(w).at.push(l.group + ":" + l.name); }
writeFileSync(join(ROOT, "tools/word-origins.tsv"), "word\torigin\texample in the game\tused in\n" + [...rows].sort((a, b) => a[1].origin.localeCompare(b[1].origin) || a[0].localeCompare(b[0])).map(([w, r]) => [w, r.origin, forms(w.toLowerCase()).map(f => inNames.get(f)).find(Boolean) || "", r.at.join(", ")].join("\t")).join("\n") + "\n");

// 3. The report
const count = l => l.reduce((o, w) => (o[origin(w)]++, o), { name: 0, text: 0, ours: 0 }), pc = (a, b) => Math.round(a / b * 100) + "%";
const all = count([...rows.keys()]);
console.log("WORDS IN OUR LISTS  " + rows.size + ": " + all.name + " also name something in the game, " + all.text + " only in its text, " + all.ours + " ours alone");
for (const group of [...new Set(lists.map(l => l.group))]) { const ls = lists.filter(l => l.group === group), u = [...new Set(ls.flatMap(l => l.words))], c = count(u), sizes = ls.map(l => l.words.length).sort((a, b) => a - b); console.log("  " + group.padEnd(13) + String(ls.length).padStart(4) + " lists " + String(u.length).padStart(5) + " words  name " + pc(c.name, u.length) + ", text " + pc(c.text, u.length) + ", ours " + pc(c.ours, u.length) + "  | words a list: " + sizes[0] + " to " + sizes[sizes.length - 1] + ", middle " + sizes[sizes.length >> 1]); }
console.log("\nTHINNEST LISTS"); for (const group of ["theme", "idea", "ascendancy", "concept", "unique trait"]) console.log("  " + group + ": " + lists.filter(l => l.group === group).sort((a, b) => a.words.length - b.words.length).slice(0, 14).map(l => l.name + " " + l.words.length).join(", "));
const by = {}; for (const x of byHand) { const k = x.from + " " + x.cat; (by[k] ||= [0, []])[0]++; if (wanted.get(key(x.name)) === false) by[k][1].push(x.game + " " + x.name); }
console.log("\nWRITTEN BY HAND, NOT FOUND IN THE GAME FILES  " + lost.length + " of " + byHand.length);
for (const [k, [n, l]] of Object.entries(by).filter(x => x[1][1].length)) console.log("  " + k + " " + l.length + " of " + n + ": " + l.slice(0, process.argv.includes("--all") ? 9999 : 14).join("; "));
