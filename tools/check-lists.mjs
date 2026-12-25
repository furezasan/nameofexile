// Marks what is checked in the lists made by hand that say something about the game, so that nobody has to look it up again. A row's last column says what is behind it:
//   game   the game's own files say so: a line, an item text, a mod, or where an NPC or thing is filed
//   wiki   a wiki's page of one names the other
//   poedb  poedb's page of the league lists it
//   read   looked up by hand; say where in the commit
// data/town-folk.tsv and data/league-things.tsv have it in the row, one mark for all when they are the same, else name=mark for those that differ. Lists of words we
// chose ourselves (stand-ins, broad ideas, bodies) have nothing to check. Ties between people: tools/check-ties.mjs. Run: node tools/check-lists.mjs
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const at = f => new URL(f, import.meta.url), plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim(), db = new DatabaseSync(at("names.db"), { readOnly: true }), all = (sql, ...x) => db.prepare(sql).all(...x);
// Everything the game says of a name, and everything a wiki's page of it says
const texts = new Map(), add = (g, n, t) => { const k = g + plain(n); texts.set(k, (texts.get(k) || " ") + plain(t) + " "); };
for (const r of all("SELECT game, who, text FROM line")) for (const w of r.who.split("|")) add(r.game, w.replace(/^From /, ""), r.text);
for (const r of all("SELECT game, name, text FROM told")) add(r.game, r.name, r.text);
const facts = new Set(all("SELECT game, name, value FROM fact WHERE source = 'game' AND field = 'league'").map(r => r.game + plain(r.name) + "|" + plain(r.value)));
const pages = new Map(); for (const r of all("SELECT p.game, p.name, t.text FROM wiki_text t JOIN wiki_page p ON p.id = t.page")) { const k = r.game + plain(r.name); pages.set(k, (pages.get(k) || " ") + plain(r.text) + " "); }
for (const r of all("SELECT p.game, p.name, l.target FROM wiki_link l JOIN wiki_page p ON p.id = l.page")) { const k = r.game + plain(r.name); pages.set(k, (pages.get(k) || " ") + plain(r.target) + " "); }
const leagues = new Map(); for (const f of readdirSync(at("raw/leagues"))) leagues.set(f[0] + plain(f.slice(2, -5).replace(/_/g, " ")).replace(/ /g, ""), " " + plain(readFileSync(at("raw/leagues/" + f), "utf8").replace(/&#0?39;|&#x27;/g, "'").replace(/&amp;/g, "&").replace(/<[^>]*>/g, " ")) + " ");
const listed = (g, a, to) => { const k = plain(to).replace(/^the /, "").replace(/ /g, ""), t = leagues.get(g + k) || leagues.get(g + "the" + k) || [...leagues].filter(([x]) => x[0] === g && x.length > 5 && (k.startsWith(x.slice(1)) || k.endsWith(x.slice(1)) || x.slice(1).endsWith(k))).map(x => x[1]).join(" "); return t.includes(" " + plain(a) + " "); };
// Where the game files a thing: Metadata/Monsters/LeagueAffliction/...
const filed = new Map(), CODE = { azmeri: "affliction", ancestral: "ancestor", ancestraltrial: "ancestor", hellscape: "scourge", necropolis: "necropolis", mercenaries: "mercenariesoftrarthus", kalguur: "settlersofkalguur", kalguuran: "settlersofkalguur", settlers: "settlersofkalguur", villagers: "settlersofkalguur", ultimatum: "ultimatum", brequel: "keepersoftheflame", wildspirits: "dawnofthehunt" }, file = (g, name, path) => { const m = /(?:League|Leagues\/|Metadata\/Monsters\/)([A-Z][A-Za-z]+)/g; for (const [, c] of String(path).matchAll(m)) { const k = g + plain(name); filed.set(k, (filed.get(k) || new Set()).add(CODE[c.toLowerCase()] || c.toLowerCase())); } };
for (const g of ["1", "2"]) {
  for (const row of readFileSync(at(`raw/pob${g}-spectres.lua`), "utf8").split(/\nminions\[/).slice(1)) file(g, (/\n\s*name = "([^"]+)"/.exec(row) || [])[1] || "", row.slice(0, row.indexOf("]")));
  for (const [id, x] of Object.entries(JSON.parse(readFileSync(at(`raw/repoe${g}-items.json`), "utf8")))) file(g, x.name || "", id + " " + (x.visual_identity && x.visual_identity.dds_file || ""));
}
const isFiled = (g, a, to) => [...(filed.get(g + plain(a)) || [])].some(c => plain(to).replace(/ /g, "").includes(c) || c.length > 5 && c.includes(plain(to).replace(/ /g, "")));
const says = (m, g, a, b) => { const p = plain(b).replace(/^the /, ""); return (m.get(g + plain(a)) || "").includes(" " + p + " "); };
const markOf = (g, a, b) => (isFiled(g, a, b) || facts.has(g + plain(a) + "|" + plain(b)) || says(texts, g, a, b) || says(texts, g, b, a) ? "game" : says(pages, g, a, b) || says(pages, g, b, a) ? "wiki" : listed(g, a, b) ? "poedb" : "");
const count = {}, open = [];
for (const [file, cells, names, split] of [["town-folk.tsv", 3, r => [r[0], r[1], r[2]], ", "], ["league-things.tsv", 5, r => [r[0], r[1], r[2]], "; "]]) {
  const out = readFileSync(at("../data/" + file), "utf8").replace(/\s*$/, "").split(/\r?\n/).map(row => {
    if (!row || row[0] === "#") return row;
    const r = row.split("\t"); while (r.length < cells) r.push("");
    const [to, g, list] = names(r), had = r[cells] || "", by = new Map(had.split("; ").filter(x => x.includes("=")).map(x => x.split("="))), rest = had.split("; ").find(x => x && !x.includes("="));
    const marks = list.split(split).map(n => [n, by.get(n) || rest || markOf(g, n === "HoodedOne" ? "The Hooded One" : n.replace(/^[a-z]+:/, ""), to)]), most = ["game", "wiki", "poedb", "read"].map(m => [m, marks.filter(x => x[1] === m).length]).sort((a, b) => b[1] - a[1])[0];
    for (const [n, m] of marks) { const k = file + " " + (m || "not marked"); count[k] = (count[k] || 0) + 1; if (!m) open.push(`${file}: ${n} / ${to} (${g})`); }
    const none = marks.some(x => !x[1]), said = !most[1] ? "" : none ? marks.filter(x => x[1]).map(x => x.join("=")).join("; ") : [most[0], ...marks.filter(x => x[1] !== most[0]).map(x => x.join("="))].join("; ");
    return [...r.slice(0, cells), said].join("\t").replace(/\t+$/, "");
  });
  writeFileSync(at("../data/" + file), out.join("\n") + "\n");
}
console.log(count, open.length ? "\nNot marked yet:\n" + open.join("\n") : "\nEverything is marked");
