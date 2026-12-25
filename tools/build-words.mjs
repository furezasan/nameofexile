// Stand-ins, short forms and other names: from the text files in tools/ into the database, and from there into js/words.js
// Run: node tools/build-words.mjs   (tools/build-data.mjs does so itself)
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { buildHand } from "./build-hand.mjs";
import { openDb, put } from "./db.mjs";
import "./build-people.mjs";      // js/themes.js starts from what this makes

const read = f => readFileSync(new URL("../data/" + f, import.meta.url), "utf8").split(/\r?\n/).map(l => l.trim()).filter(l => l && l[0] !== "#");
// [part, what is left of the =, what is right of it]
function* rows(f) {
  let part = "";
  for (const l of read(f)) {
    if (/^\[.+\]$/.test(l)) { part = l.slice(1, -1); continue; }
    const i = l.indexOf(" = "); if (i < 1) throw new Error(f + ": " + l);
    yield [part, l.slice(0, i), l.slice(i + 3)];
  }
}
const twice = (seen, k, f) => { if (seen.has(k)) throw new Error(f + " has this twice: " + k); seen.add(k); };

export function buildWords() {
  globalThis.window ??= {}; buildHand(); if (!window.NOE_SAYINGS) createRequire(import.meta.url)("../js/data.js");
  const db = openDb("words"), standIns = [], shorts = [], cuts = [], others = [], seen = new Set();
  for (const [part, word, l] of rows("stand-ins.txt")) {
    twice(seen, part + ": " + word, "stand-ins.txt");
    l.split(" ").forEach((other, i) => standIns.push({ word, describes: part === "describing words" ? 1 : 0, other, place: i + 1 }));
  }
  for (const [list, short, l] of rows("short-forms.txt")) {
    twice(seen, list + ": " + short, "short-forms.txt");
    l.split(" / ").forEach((full, i) => shorts.push({ short, full: full.replace(/^~/, ""), list, place: i + 1, used: full[0] === "~" ? 0 : 1 }));
  }
  for (const [list, word, l] of rows("cuts.txt")) {
    twice(seen, "cut, " + list + ": " + word, "cuts.txt"); if (!/^[A-Z][a-z]+$/.test(word)) throw new Error("cuts.txt: one word only: " + word);
    l.split(" / ").forEach((form, i) => { if (!/^~?[A-Z][a-z]+$/.test(form)) throw new Error("cuts.txt: " + word + " = " + form); cuts.push({ word, form: form.replace("~", ""), list, place: i + 1, alone: form[0] === "~" || list === "joining" ? 0 : 1 }); });
  }
  for (const [, names, l] of rows("other-names.txt")) for (const name of names.split(" / ")) { twice(seen, "other: " + name, "other-names.txt"); for (const other of l.split(" / ")) if (other !== name.toLowerCase()) others.push({ name, other }); }
  const ideas = [], topics = [], boxes = [], none = s => (s && s !== "-" ? s : null), { conceptWords, CONCEPT_KEYS } = createRequire(import.meta.url)("../js/themes.js");
  for (const key of CONCEPT_KEYS) { const [n, who, jokes] = conceptWords(key); ideas.push({ key, sort: "idea", page: null, things: n.join(" "), describing: null, who: who.join(" "), jokes: (jokes || []).join(" ") }); }
  for (const [, key, l] of rows("traits.txt")) { const [page, things, describing, jokes] = l.split("|").map(s => s.trim()); ideas.push({ key, sort: "trait", page: none(page), things, describing, who: null, jokes }); }
  for (const [part, key, l] of rows("atlas-topics.txt")) if (part === "strongboxes") boxes.push({ game: +key[0], passive: key.slice(2), boxes: l }); else { const [leagues, names] = l.split("|").map(s => s.trim()); topics.push({ game: +part.slice(-1), key, leagues: none(leagues), names }); }
  // Every broad idea has its sayings and every saying its idea, or a name would come up empty
  const said = new Set([...window.NOE_SAYINGS.matchAll(/^(.+?): /gm)].map(m => m[1])), colours = [...window.NOE_COLOURS.matchAll(/^(.+?): /gm)].map(m => m[1]);
  for (const [, idea, l] of rows("broad-ideas.txt")) {
    const [, key, page] = /^(.+?)(?: \((.+)\))?$/.exec(idea);
    twice(seen, "broad: " + key.toLowerCase(), "broad-ideas.txt"); const [things, who, against] = l.split("|").map(s => s.trim());
    if (!things || !who || !against) throw new Error("broad-ideas.txt: " + key + " needs its three parts"); if (!said.delete(key)) throw new Error("No sayings in data/sayings.txt for " + key);
    ideas.push({ key, sort: "broad", page: page || key, things, describing: null, who, jokes: null, against });
  }
  for (const key of colours) if (!said.delete(key)) throw new Error("No sayings in data/sayings.txt for " + key); if (said.size) throw new Error("Sayings for nothing: " + [...said]);
  put(db, "idea", ideas.map(i => ({ against: null, ...i }))); put(db, "atlas_topic", topics); put(db, "atlas_box", boxes);
  put(db, "stand_in", standIns); put(db, "short_form", shorts); put(db, "cut", cuts); put(db, "other_name", others);

  const all = (sql, ...x) => db.prepare(sql).all(...x), group = (l, k, v) => { const m = new Map(); for (const r of l) m.set(r[k], [...(m.get(r[k]) || []), v ? r[v] : r]); return [...m]; };
  const standInsOf = d => group(all("SELECT word, other FROM stand_in WHERE describes = ? ORDER BY rowid", d), "word", "other").map(([w, o]) => [w, ...o].join(" ")).join("|");
  const pairs = list => all("SELECT full, short FROM short_form WHERE list = ? ORDER BY rowid", list).concat(all("SELECT word AS full, form AS short FROM cut WHERE list = ? AND alone ORDER BY rowid", list)).map(r => [r.full, r.short]);
  const topicsOf = g => all("SELECT * FROM atlas_topic WHERE game = ? ORDER BY rowid", g).map(r => r.key + ":" + (r.leagues || "").replace(/, /g, ",") + ":" + (r.names || "")).join("|");
  const out = {
    NOE_BROAD: all("SELECT * FROM idea WHERE sort = 'broad' ORDER BY rowid").map(r => `${r.key}: ${r.things} | ${r.who} | ${r.against}`).join("\n"),
    NOE_SIGN_WORDS: all("SELECT * FROM idea WHERE sort = 'trait' ORDER BY rowid").map(r => `${r.key}: ${r.things} / ${r.describing} / ${r.jokes}`).join("|"), NOE_ATLAS_TIES: topicsOf(1), NOE_ATLAS_TIES2: topicsOf(2),
    NOE_ATLAS_BOXES: all("SELECT * FROM atlas_box ORDER BY rowid").map(r => r.game + " " + r.passive + ":" + r.boxes.replace(/, /g, ",")).join("|"),
    NOE_PIECES: standInsOf(0), NOE_PIECES_A: standInsOf(1),
    NOE_SHORTHAND: all("SELECT short, full, used FROM short_form WHERE list = 'names' ORDER BY rowid").map(r => (r.used ? "" : "~") + r.short + "=" + r.full).concat(all("SELECT word, form FROM cut WHERE list = 'names' AND alone ORDER BY rowid").map(r => "~" + r.form + "=" + r.word)).join(";"),
    // What a word is cut to when it runs into another: [word, 1 when not in Epic, form, another for where that stumbles]. Those it begins with, not too short to be known by
    NOE_CUTS: group(all("SELECT word, form, list FROM cut ORDER BY list NOT IN ('names', 'joining'), rowid").filter(r => r.word.startsWith(r.form) && r.form.length >= (/^(?:names|joining)$/.test(r.list) ? 3 : 4)), "word", null).map(([w, l]) => [w, /^(?:names|joining)$/.test(l[0].list) ? 0 : 1, ...new Set(l.filter(r => r.list === l[0].list).map(r => r.form))]),
    NOE_SHORTS: pairs("words"), NOE_SLANG: pairs("slang"),
    NOE_ALIASES: group(all("SELECT name, other FROM other_name ORDER BY rowid"), "name", "other").map(([n, o]) => n + "=" + o.join("|")).join(";")
  };
  writeFileSync(new URL("../js/words.js", import.meta.url), "/* GENERATED by tools/build-words.mjs from data/stand-ins.txt, data/short-forms.txt, data/cuts.txt, data/other-names.txt, data/broad-ideas.txt, data/traits.txt and data/atlas-topics.txt */\n" + Object.entries(out).map(([k, v]) => `window.${k} = ${JSON.stringify(v)};\n`).join(""));
  db.close();
  console.log({ standIns: standIns.length, shortForms: shorts.length, cuts: cuts.length, otherNames: others.length });
}
if (/build-words\.mjs$/.test(process.argv[1] || "")) buildWords();
