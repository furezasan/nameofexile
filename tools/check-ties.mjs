// Marks the ties in data/lore-ties.tsv that are checked, so that nobody has to look for them again. The last column says what is behind each one:
//   game     the line is in the game's text, word for word
//   wiki     only a wiki says so
//   implied  the line does not name them both, but leaves little doubt
//   read     read against its line by hand; the line is not in our copy of the game's text
// One marked read becomes game once its line turns up. A new tie has no mark: this looks its line up and marks it game, or lists it for a look by hand. A marked one is left alone, unless its line has gone from the game's text.
// It stops if a tie in data/ties-rejected.tsv has come back. Run: node tools/check-ties.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const at = f => new URL(f, import.meta.url), plain = s => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), MARKS = ["game", "wiki", "implied", "read"];
const said = new DatabaseSync(at("names.db"), { readOnly: true }).prepare("SELECT who, text FROM line").all().map(l => [plain(l.who), plain(l.text)]);
const rows = readFileSync(at("../data/lore-ties.tsv"), "utf8").replace(/\s*$/, "").split(/\r?\n/), look = [], count = {};
const no = new Map(readFileSync(at("../data/ties-rejected.tsv"), "utf8").split(/\r?\n/).filter(r => r && r[0] !== "#").map(r => r.split("\t")).map(([a, how, b, why]) => [[a, how, b].join(" "), why]));
const back = [];
const out = rows.map(row => {
  if (!row || row[0] === "#") return row;
  const [a, how, b, game, from, by, text, mark] = row.split("\t"), tie = [a, how, b].join(" "), who = plain(by.replace(/^\*/, "")), t = plain(text);
  if (no.has(tie)) back.push(tie + ": " + no.get(tie));
  const found = said.some(([w, l]) => l.includes(t) && (w.includes(who) || who.includes(w)));
  if (mark && !MARKS.includes(mark)) throw new Error("No such mark: " + mark + " on " + tie);
  if (mark === "game" && !found) look.push("its line has gone: " + tie);
  if (!mark && !found) look.push("new, line not found: " + tie);
  const now = mark === "read" && found ? "game" : mark || (found ? "game" : ""); count[now || "not marked"] = (count[now || "not marked"] || 0) + 1;
  return [a, how, b, game, from, by, text, ...(now ? [now] : [])].join("\t");
});
if (back.length) throw new Error("Rejected before:\n" + back.join("\n"));
writeFileSync(at("../data/lore-ties.tsv"), out.join("\n") + "\n");
console.log(count, look.length ? "\nLook at these by hand:\n" + look.join("\n") : "\nNothing to look at");
