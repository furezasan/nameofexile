// What the database shows at a glance: short forms that clash or stand for nothing, words of many names with no stand-in, names listed twice, and
// names with nothing attached to them. It changes nothing. Run: node tools/check-db.mjs [short | words | twice | loose]   (all of them when you name none)
import { openDb } from "./db.mjs";

const db = openDb(), all = (s, ...x) => db.prepare(s).all(...x), want = process.argv.slice(2), on = k => !want.length || want.includes(k), show = (l, n) => l.slice(0, n).join("; ") + (l.length > n ? "; and " + (l.length - n) + " more" : "");
const low = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^the /, "").replace(/[^a-z0-9]/g, "");
const title = s => console.log("\n" + s);

if (on("short")) {
  const games = new Map(); for (const r of all("SELECT name, game FROM name UNION SELECT name, game FROM page")) { const k = r.name.toLowerCase(), s = games.get(k) || new Set(); for (const g of r.game === "b" ? "12" : r.game) s.add(g); games.set(k, s); }
  const rows = all("SELECT short, full, place, used FROM short_form WHERE list = 'names' UNION ALL SELECT form, word, place, 0 FROM cut WHERE list = 'names' AND alone ORDER BY short COLLATE NOCASE, place"), none = rows.filter(r => !games.has(r.full.toLowerCase())), by = new Map();
  for (const r of rows) by.set(r.short.toLowerCase(), [...(by.get(r.short.toLowerCase()) || []), r]);
  // Two names in the same game by one short form: names may only use the first
  const clash = [...by.values()].map(l => [1, 2].map(g => [g, l.filter(r => games.get(r.full.toLowerCase())?.has(String(g)))]).filter(([, x]) => x.length > 1)).flat();
  title(`SHORT FORMS: ${rows.length}, for a name we don't have: ${none.map(r => r.short + " = " + r.full).join("; ") || "none"}`);
  console.log(`Stand for two names in one game: ${clash.map(([g, l]) => `PoE${g} ${l[0].short} = ${l.map(r => r.full + (r.used ? "" : " (search only)")).join(" / ")}`).join("; ") || "none"}`);
  console.log(`Of those, used in names for both: ${clash.filter(([, l]) => l.filter(r => r.used).length > 1).map(([g, l]) => "PoE" + g + " " + l[0].short).join(", ") || "none"}`);
}
if (on("words")) {
  const has = new Set(all("SELECT DISTINCT word FROM stand_in").map(r => r.word)), n = new Map(), of = new Map();
  for (const r of all("SELECT DISTINCT name FROM name WHERE kind NOT IN ('quote', 'prefix', 'suffix', 'mtx', 'meta', 'build', 'base') AND name NOT LIKE 'Foulborn %'")) for (const w of new Set(r.name.replace(/['\u2019]s?\b/g, "").match(/\b[A-Z][a-z]{3,}\b/g) || [])) { n.set(w, (n.get(w) || 0) + 1); of.set(w, r.name); }
  const l = [...n].filter(([w, c]) => c > 5 && !has.has(w) && !has.has(w.replace(/s$/, "")) && !has.has(w + "s")).sort((a, b) => b[1] - a[1]);
  title(`WORDS IN MORE THAN FIVE NAMES WITH NO STAND-IN: ${l.length}`); console.log(show(l.map(([w, c]) => w + " " + c), 160));
}
if (on("twice")) {
  const by = new Map(); for (const r of all("SELECT kind, game, name, by_hand FROM name WHERE kind NOT IN ('quote', 'prefix', 'suffix', 'mtx')")) for (const g of r.game === "b" ? "12" : r.game) { const k = g + r.kind + low(r.name); by.set(k, [...(by.get(k) || []), r]); }
  const l = [...new Set([...by.values()].filter(l => new Set(l.map(r => r.name)).size > 1).map(l => l[0].kind + ": " + [...new Set(l.map(r => r.name))].join(" / ")))];
  title(`ONE KIND, NEARLY THE SAME NAME: ${l.length}`); console.log(show(l, 60));
  const people = new Map(); for (const r of all("SELECT DISTINCT name FROM page WHERE kind IN ('boss', 'god') AND name LIKE '%, %'")) { const k = r.name.split(", ")[0]; people.set(k, [...(people.get(k) || []), r.name]); }
  const same = [...people.values()].filter(l => l.length > 1); title(`SOMEBODY WITH MORE THAN ONE TITLE: ${same.length}`); console.log(show(same.map(l => l.join(" / ")), 60));
}
if (on("loose")) {
  const rows = all("SELECT kind, name, game FROM page WHERE listed = 0 ORDER BY kind, name"), total = all("SELECT kind, count(*) n FROM page GROUP BY kind"), by = new Map(); for (const r of rows) by.set(r.kind, [...(by.get(r.kind) || []), r]);
  title(`NOTHING ATTACHED: ${rows.length} of ${total.reduce((n, r) => n + r.n, 0)}`);
  for (const [k, l] of [...by].sort((a, b) => b[1].length - a[1].length)) console.log(`${k} ${l.length} of ${total.find(r => r.kind === k).n} (PoE1 ${l.filter(r => r.game === "1").length}, PoE2 ${l.filter(r => r.game === "2").length}, both ${l.filter(r => r.game === "b").length}): ${show(l.filter((_, i) => i % Math.ceil(l.length / 8) === 0).map(r => r.name), 8)}`);
}
db.close();
