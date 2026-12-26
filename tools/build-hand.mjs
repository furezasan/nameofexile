// Makes js/data.js, what the page loads, from the lists written by hand in data/. Everything written by hand is in that folder: change it there.
// Run: node tools/build-hand.mjs   (the other build scripts, the tests and tools/build-site.mjs do so themselves)
import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const DATA = new URL("../data/", import.meta.url), OUT = new URL("../js/data.js", import.meta.url);
const read = f => readFileSync(new URL(f, DATA), "utf8").replace(/\r\n/g, "\n");
// { section: its lines }, "" for a file without sections. Lines that start with // are notes
export function sections(file) {
  const out = {}; let at = "";
  for (const l of read(file).split("\n")) { const m = /^\[([a-z ]+)\]$/.exec(l); if (m) at = m[1]; else if (l && !l.startsWith("//")) (out[at] ||= []).push(l); }
  return out;
}
// What a word is, checked: no word twice in a list, and none in two lists that can't both be true
const NOT_BOTH = [["describing", "not describing"], ["titles of men", "titles of women"], ["only in one", "only in two"], ["said only in one", "said only in two"], ["uncounted", "uncounted as a rule"], ["small", "small and more"], ["small", "small for vaal"]];
export function wordKinds(kinds = sections("word-kinds.txt")) {
  const lists = Object.fromEntries(Object.entries(kinds).map(([kind, l]) => [kind, l.join(" ").split(" ")])), wrong = [];
  for (const [kind, l] of Object.entries(lists)) for (const [i, w] of l.entries()) if (!/^[a-z]+$/.test(w)) wrong.push(JSON.stringify(w) + " in [" + kind + "] is no word in small letters"); else if (l.indexOf(w) < i) wrong.push(w + " is in [" + kind + "] twice");
  for (const [a, b] of NOT_BOTH) for (const w of lists[a] || []) if ((lists[b] || []).includes(w)) wrong.push(w + " is in [" + a + "] and in [" + b + "]");
  if (wrong.length) throw new Error("data/word-kinds.txt: " + wrong.join("; "));
  return Object.entries(lists).map(([kind, l]) => kind + ":" + l.join(" ")).join("|");
}
// What players rush, farm and grind for. "Labyrinth = Lab x3": three times in the list, so that it comes up as often
export function playerTalk(l = sections("player-talk.txt")) {
  const row = s => { const [, name, w, n] = /^(.+?)(?: = (.+?))?(?: x(\d+))?$/.exec(s); return Array.from({ length: +(n || 1) }, () => [name, w || name]); }, pairs = k => Object.fromEntries(l[k].flatMap(row));
  return { rushed: { 1: l["rushed in one"].flatMap(row), 2: l["rushed in two"].flatMap(row) }, farmed: l.farmed.flatMap(row), loot: l.loot.map(s => s.split(" | ")), lootNames: pairs("loot by name"), wanted: pairs("wanted"), done: pairs("done by") };
}
export function frontWords(l = sections("front-words.txt")) { const words = k => l[k].flatMap(s => s.split(" ")); return { any: words("any tone"), today: words("not in epic") }; }
export function deeds(l = sections("deeds.txt")) {
  const row = s => { const i = s.lastIndexOf(" = "), j = s.indexOf(" = "); if (j < 0) throw new Error("data/deeds.txt: " + s); return [s.slice(0, i), s.slice(i + 3)]; }, words = k => Object.fromEntries(l[k].map(row).map(([a, b]) => [a, b.split(" ")]));
  const does = s => s.split(" ").map(d => { const [p, base] = d.split("/"), [past, done] = p.split("="); if (!base) throw new Error("data/deeds.txt: " + s); return { past, done: done || past, base }; });
  return { about: words("does by what it is about"), done: words("done to it"), orders: Object.fromEntries(l.orders.map(row)), foes: l.foes.map(s => s.split(" ")),
    named: Object.keys(l).filter(k => k.startsWith("does by name for ")).map(k => [k.slice(17).split(" "), l[k].map(row).map(([a, b]) => [a, does(b)])]),
    said: Object.fromEntries(l["said another way"].map(row).map(([a, b]) => [a, b.split(" / ").map(x => x.split(", ").map(w => ({ w })))])) };
}
export function handData() {
  const block = l => "\n" + l.join("\n") + "\n", row = l => l.join(";"), { classes, categories } = JSON.parse(read("classes.json"));
  const names = read("names.txt").split("\n").filter(l => !l.startsWith("//")).join("\n").trim(), jokes = sections("jokes.txt"), says = sections("sayings.txt"), taunts = sections("taunts.txt"), kinds = sections("name-kinds.txt");
  return {
    NOE_CLASSES: classes, NOE_CATEGORIES: categories, NOE_KINDS: row(kinds.kinds), NOE_DATA: "\n" + names + "\n", NOE_JOKES: block(jokes.spellings),
    NOE_KEYS: Object.fromEntries(sections("boss-keys.txt")[""].map(l => { const [boss, keys] = l.split(" = "); return [boss, keys.split("; ")]; })),
    NOE_LORE: row(sections("item-people.txt")[""]), NOE_MODS: block(jokes.uniques), NOE_REACTS: block(sections("class-reactions.txt")[""]),
    NOE_ACTIVE: says.active.join("\n"), NOE_SAYINGS: block(says.sayings), NOE_COLOURS: block(says.colours), NOE_ODD: row(kinds.odd), NOE_VOICES: row(taunts.voices), NOE_STATS: row(kinds.stats),
    NOE_TAUNTS: row(taunts.taunts), NOE_TAUNT_FRAMES: taunts.frames.join("|"), NOE_TAUNT_LOSSES: taunts.losses.join(" "), NOE_WELL_KNOWN: row(kinds["well known"]),
    NOE_TALK: playerTalk(), NOE_FRONTS: frontWords(), NOE_DEEDS: deeds(), NOE_SOUNDS: Object.values(sections("sounds.txt")).filter(l => l.length).map(l => l.join(" ")).join("|"), NOE_WORD_KINDS: wordKinds()
  };
}
export function buildHand() {
  const inTicks = s => "`" + s.replace(/[\\`]|\$\{/g, "\\$&") + "`";
  const text = "/* GENERATED by tools/build-hand.mjs from the lists in data/. Change them there. */\n" + Object.entries(handData()).map(([k, v]) => `window.${k} = ${typeof v !== "string" ? JSON.stringify(v) : v.includes("\n") ? inTicks(v) : JSON.stringify(v)};\n`).join("");
  if (existsSync(OUT) && readFileSync(OUT, "utf8") === text) return false;
  const part = new URL("../js/data." + process.pid + ".tmp", import.meta.url);      // several tests may start at once
  writeFileSync(part, text); renameSync(part, OUT);
  return true;
}
if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].replace(/\//g, process.platform === "win32" ? "\\" : "/").toLowerCase()) console.log(buildHand() ? "js/data.js made" : "js/data.js was up to date");
