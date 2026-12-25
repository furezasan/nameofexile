// Peoples, classes and bodies: from data/people.txt, data/class-lore.txt and data/bodies.txt into the database, and from there into js/people.js, which js/themes.js starts from
// Run: node tools/build-people.mjs   (tools/build-words.mjs and tools/build-data.mjs do so themselves, before they ask js/themes.js for anything)
import { readFileSync, writeFileSync } from "node:fs";
import { openDb, put } from "./db.mjs";

// [part, what is left of the =, what is right of it]. A line without one is a name in a list
function rows(f) {
  let part = ""; const out = [], seen = new Set();
  for (const l of readFileSync(new URL("../data/" + f, import.meta.url), "utf8").split(/\r?\n/).map(l => l.trim())) {
    if (!l || l[0] === "#") continue;
    if (/^\[.+\]$/.test(l)) { part = l.slice(1, -1); continue; }
    const i = l.indexOf(" = "), left = i < 0 ? l : l.slice(0, i); if (seen.has(part + left)) throw new Error(`${f} has this twice: [${part}] ${left}`);
    seen.add(part + left); out.push([part, left, i < 0 ? null : l.slice(i + 3)]);
  }
  return out;
}
const list = s => (!s || s === "-" ? [] : s.split(" ")), cut = s => s.split("|").map(x => x.trim());
// What the columns of data/class-lore.txt are
const COLUMNS = { homes: ["people", "theme", "loose people"], gear: ["weapon", "attribute", "defence"], stories: ["sister", "kin", "foe"], ascendancies: ["patron"], patrons: ["title", "image", "voice"] };

const db = openDb("people");
{
  const words = [], lore = [], bodies = [], lairs = [], creatures = [], viscera = [], plain = new Set(), people = rows("people.txt"), body = rows("bodies.txt");
  for (const [part, , l] of people) if (part === "ordinary words") for (const w of list(l)) plain.add(w);
  for (const [part, name, l] of people) if (part === "peoples") for (const w of list(l)) words.push({ people: name, word: w, is_name: plain.has(w) ? 0 : 1 });
  for (const w of plain) if (!words.some(x => x.word === w)) throw new Error("people.txt: no people has the ordinary word " + w);
  put(db, "people", words); put(db, "never_fought", people.filter(r => r[0] === "never fought").map(([, name]) => ({ name })));
  for (const [part, who, l] of rows("class-lore.txt")) {
    const [, name, , game] = /^(.+?)( \(([12])\))?$/.exec(who), cols = cut(l); if (cols.length !== COLUMNS[part].length) throw new Error(`class-lore.txt: [${part}] ${who} needs ${COLUMNS[part].length} parts`);
    cols.forEach((c, i) => (COLUMNS[part][i] === "voice" ? c.split(" / ") : list(c)).forEach((word, at) => lore.push({ class: name, game: game || null, part, what: COLUMNS[part][i], word, place: at + 1 })));
  }
  for (const r of lore) if (/people$/.test(r.what) && !words.some(x => x.people === r.word)) throw new Error("class-lore.txt: no such people: " + r.word);
  put(db, "class_lore", lore);
  const persons = new Set(body.filter(r => r[0] === "people").flatMap(r => list(r[2]))), beastly = new Set(body.filter(r => r[0] === "beastly").flatMap(r => list(r[2])));
  const parts = (sort, who, l) => list(l).forEach((p, i) => bodies.push({ sort, who, part: p, place: i + 1, beastly: beastly.has(p) ? 1 : 0 }));
  for (const [part, who, l] of body) {
    if (part === "creatures") { const [names, made, lair] = cut(l); list(names).forEach(word => creatures.push({ creature: who, word, person: persons.has(who) ? 1 : 0 })); parts("creature", who, made); list(lair).forEach(word => lairs.push({ creature: who, word })); }
    if (part === "their own") parts("name", who, l);
    if (part === "classes") parts("class", who, l);
    if (part === "beside a word") for (const w of list(l)) parts("word", w, who);
    if (part === "viscera") for (const v of l.split(" / ")) viscera.push({ boss: who, viscera: v });
  }
  put(db, "creature", creatures); put(db, "body", bodies); put(db, "lair", lairs); put(db, "viscera", viscera); put(db, "beastly", [...beastly].map(part => ({ part })));
}
const all = (sql, ...x) => db.prepare(sql).all(...x), by = (l, k, v) => { const o = {}; for (const r of l) (o[k(r)] ||= []).push(v(r)); return o; }, join = o => Object.fromEntries(Object.entries(o).map(([k, l]) => [k, l.join(" ")]));
const key = r => (r.game ? r.game + "|" : "") + r.class, lore = part => { const o = {}; for (const r of all("SELECT * FROM class_lore WHERE part = ? ORDER BY rowid", part)) ((o[key(r)] ||= {})[r.what] ||= []).push(r.word); return o; };
const bodyOf = sort => join(by(all("SELECT * FROM body WHERE sort = ? ORDER BY rowid", sort), r => r.who, r => r.part)), each = (o, f) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, f(v)])), said = l => (l || []).join(" ");
const made = bodyOf("creature"), lairs = join(by(all("SELECT * FROM lair ORDER BY rowid"), r => r.creature, r => r.word)), beside = bodyOf("word");
const out = {
  peoples: join(by(all("SELECT * FROM people ORDER BY rowid"), r => r.people, r => r.word)),
  ordinary: [...new Set(all("SELECT word FROM people WHERE is_name = 0 ORDER BY rowid").map(r => r.word))].join(" "),
  neverFought: all("SELECT name FROM never_fought ORDER BY rowid").map(r => r.name).join(";"),
  homes: each(lore("homes"), h => ({ of: said(h.people), themes: said(h.theme), light: said(h["loose people"]) })),
  gear: each(lore("gear"), g => [said(g.weapon), said(g.attribute), said(g.defence)].join("|")),
  stories: each(lore("stories"), s => each(s, said)),
  ascendancies: each(lore("ascendancies"), a => said(a.patron)),
  patrons: each(lore("patrons"), p => [said(p.title), said(p.image), (p.voice || []).join(";")].join("|")),
  creatures: Object.entries(join(by(all("SELECT * FROM creature ORDER BY rowid"), r => r.creature, r => r.word))).map(([k, w]) => [k, w, made[k], lairs[k] || ""]),
  persons: [...new Set(all("SELECT creature FROM creature WHERE person = 1 ORDER BY rowid").map(r => r.creature))].join(" "),
  beastly: all("SELECT part FROM beastly ORDER BY rowid").map(r => r.part).join(" "),
  bodies: bodyOf("name"), classBodies: bodyOf("class"),
  // The words with the same parts together: parts = words
  beside: Object.entries(by(Object.entries(beside), r => r[1], r => r[0])),
  viscera: Object.entries(by(all("SELECT * FROM viscera ORDER BY rowid"), r => r.boss, r => r.viscera)).map(([k, l]) => k + "=" + l.join("|")).join(";")
};
db.close();
writeFileSync(new URL("../js/people.js", import.meta.url), `/* GENERATED by tools/build-people.mjs from data/people.txt, data/class-lore.txt and data/bodies.txt */
(function (P) {
  if (typeof window !== "undefined") window.NOE_PEOPLE = P;
  if (typeof module !== "undefined") module.exports = P;
})({\n${Object.entries(out).map(([k, v]) => `  ${k}: ${JSON.stringify(v)}`).join(",\n")}\n});\n`);
