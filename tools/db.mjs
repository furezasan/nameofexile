// The database the site's files are made from: tools/names.db, one SQLite file on your own computer. It holds nothing that can't be made again:
// the downloads in tools/raw/ and the text files in tools/ and js/data.js are what counts, and a rebuild fills it from those.
//   node tools/build-data.mjs    names, lines, and the words of tools/build-words.mjs
//   node tools/build-words.mjs   stand-ins, short forms, other names (a second's work, after a change to one of those lists)
//   node tools/build-graph.mjs   pages, ties, concepts
//   node tools/check-db.mjs      what clashes, and what has nothing attached to it
import { DatabaseSync } from "node:sqlite";
import { existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FILE = fileURLToPath(new URL("names.db", import.meta.url));
// What each build fills. It empties its own tables first and leaves the others alone
const TABLES = {
  data: `
    -- Every name in the lists. raw is the name with its marks (@Kaom, -The); by_hand 1 for js/data.js, 0 for the downloads with tools/data-additions.txt over them
    CREATE TABLE name (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, game TEXT NOT NULL, name TEXT NOT NULL, raw TEXT NOT NULL, classes TEXT, themes TEXT, does TEXT, note TEXT, by_hand INTEGER NOT NULL);
    CREATE INDEX name_name ON name (name COLLATE NOCASE);
    -- Everything said or written in the game, whole. who is parted by |; long is 1 when it can't be a name by itself
    CREATE TABLE line (id INTEGER PRIMARY KEY, game INTEGER NOT NULL, who TEXT NOT NULL, text TEXT NOT NULL, long INTEGER NOT NULL);
    CREATE INDEX line_who ON line (who);`,
  words: `
    CREATE TABLE stand_in (word TEXT NOT NULL, describes INTEGER NOT NULL, other TEXT NOT NULL, place INTEGER NOT NULL, PRIMARY KEY (word, describes, other));
    -- list: names, words or slang. place 1 is what most players mean by it. used 0: for the search box only
    CREATE TABLE short_form (short TEXT NOT NULL, full TEXT NOT NULL, list TEXT NOT NULL, place INTEGER NOT NULL, used INTEGER NOT NULL, PRIMARY KEY (short, full, list));
    CREATE TABLE other_name (name TEXT NOT NULL, other TEXT NOT NULL, PRIMARY KEY (name, other));`,
  graph: `
    -- A name on the graph. listed 0: no connections, so only the search box has it. called: how the generator knows it
    CREATE TABLE page (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, game TEXT NOT NULL, also TEXT, listed INTEGER NOT NULL, called TEXT NOT NULL);
    CREATE INDEX page_name ON page (name COLLATE NOCASE);
    -- a does something to b, and b has it done; line and said_by are the game's own words for it
    CREATE TABLE tie (id INTEGER PRIMARY KEY, a INTEGER NOT NULL REFERENCES page, b INTEGER NOT NULL REFERENCES page, type INTEGER NOT NULL, does TEXT NOT NULL, done TEXT NOT NULL, game TEXT NOT NULL, line TEXT, said_by TEXT, in_names INTEGER NOT NULL);
    CREATE INDEX tie_a ON tie (a); CREATE INDEX tie_b ON tie (b);
    CREATE TABLE concept (name TEXT PRIMARY KEY, part_of TEXT, words TEXT, creature TEXT, far REAL NOT NULL);
    CREATE TABLE in_concept (concept TEXT NOT NULL REFERENCES concept, page INTEGER NOT NULL REFERENCES page, PRIMARY KEY (concept, page));`
};
export function openDb(fill) {
  if (fill === "data" && existsSync(FILE)) rmSync(FILE);      // the first of the builds starts from nothing
  if (!fill && !existsSync(FILE)) throw new Error("tools/names.db isn't there yet: run node tools/build-data.mjs and node tools/build-graph.mjs");
  const db = new DatabaseSync(FILE);
  db.exec("PRAGMA foreign_keys = OFF");
  if (fill) { for (const [, t] of TABLES[fill].matchAll(/CREATE TABLE (\w+)/g)) db.exec("DROP TABLE IF EXISTS " + t); db.exec(TABLES[fill]); }
  return db;
}
// Puts rows in a table, all of them or none
export function put(db, table, rows) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]), add = db.prepare(`INSERT INTO ${table} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`);
  db.exec("BEGIN");
  try { for (const r of rows) add.run(...cols.map(c => r[c] ?? null)); db.exec("COMMIT"); } catch (e) { db.exec("ROLLBACK"); throw e; }
}

/* A line of the lists, "<game> <name> [classes] {themes} <what it does> | note", as a row, and back */
const LINE = /^([12b]) (.*?)(?: \[([^\]]*)\])?(?: \{([^}]*)\})?(?: <([^>]*)>)?(?: \| (.*))?$/;
export function rowOf(line, kind, byHand) {
  const m = LINE.exec(line); if (!m) throw new Error("not a line of the lists: " + line);
  const [, game, raw, classes, themes, does, note] = m, term = /^\w+:\s*(.+?)\s*=/.exec(kind === "meta" || kind === "build" ? raw : "");
  return { kind, game, name: (term ? term[1] : raw).replace(/(^|\s)[@^-]/g, "$1").replace(/\+/g, " "), raw, classes, themes, does, note, by_hand: byHand ? 1 : 0 };
}
export const lineOf = r => `${r.game} ${r.raw}${r.classes === null ? "" : ` [${r.classes}]`}${r.themes === null ? "" : ` {${r.themes}}`}${r.does === null ? "" : ` <${r.does}>`}${r.note === null ? "" : ` | ${r.note}`}`;
