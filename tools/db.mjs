// The database the site's files are made from: tools/names.db, one SQLite file on your own computer. It holds nothing that can't be made again:
// the downloads in tools/raw/ and the lists in data/ are what counts, and a rebuild fills it from those.
//   node tools/build-data.mjs    names, lines, and the words of tools/build-words.mjs
//   node tools/build-words.mjs   stand-ins, short forms, other names (a second's work, after a change to one of those lists)
//   node tools/build-facts.mjs   what is known of each name
//   node tools/build-people.mjs  peoples, what classes have to do with, bodies
//   node tools/build-graph.mjs   pages, ties, concepts
//   node tools/read-wiki.mjs    pages of the community wikis, once you have them on disk
//   node tools/check-db.mjs      what clashes, and what has nothing attached to it
import { DatabaseSync } from "node:sqlite";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const FILE = fileURLToPath(new URL("names.db", import.meta.url));
// What each build fills. It empties its own tables first and leaves the others alone
const TABLES = {
  data: `
    -- Every name in the lists. raw is the name with its marks (@Kaom, -The); by_hand 1 for data/names.txt, 0 for the downloads with data/data-additions.txt over them
    CREATE TABLE name (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, game TEXT NOT NULL, name TEXT NOT NULL, raw TEXT NOT NULL, classes TEXT, themes TEXT, does TEXT, note TEXT, by_hand INTEGER NOT NULL);
    -- What a name's own effect text says it is about (data/ideas.txt). source: game, or wiki where only the wiki has the text
    CREATE TABLE about (kind TEXT NOT NULL, name TEXT NOT NULL, game INTEGER NOT NULL, page TEXT NOT NULL, source TEXT NOT NULL, PRIMARY KEY (kind, name, game, page));
    -- Every mod of a unique, prefix, suffix, base or passive, a line each. family and tags are the game's own for it; stats: the pages it is about (data/stats.txt), parted by |
    CREATE TABLE mod (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, game INTEGER NOT NULL, line TEXT NOT NULL, family TEXT, tags TEXT, stats TEXT);
    CREATE INDEX mod_name ON mod (name);
    CREATE INDEX mod_family ON mod (family);
    CREATE INDEX name_name ON name (name COLLATE NOCASE);
    -- Everything said or written in the game, whole. who is parted by |; long is 1 when it can't be a name by itself. signed: the name under an item's text.
    -- source: game, or wiki for dialogue that only a wiki has a copy of
    CREATE TABLE line (id INTEGER PRIMARY KEY, game INTEGER NOT NULL, who TEXT NOT NULL, text TEXT NOT NULL, long INTEGER NOT NULL, signed TEXT, source TEXT NOT NULL);
    CREATE INDEX line_who ON line (who);
    -- What the game says a thing does: gems, items, passives, quests. sort: gem, effect, mod, passive, quest or prophecy. source: game, or wiki for what only a wiki has a copy of
    CREATE TABLE told (id INTEGER PRIMARY KEY, game INTEGER NOT NULL, name TEXT NOT NULL, sort TEXT NOT NULL, text TEXT NOT NULL, source TEXT NOT NULL);
    CREATE INDEX told_name ON told (name);`,
  words: `
    CREATE TABLE stand_in (word TEXT NOT NULL, describes INTEGER NOT NULL, other TEXT NOT NULL, place INTEGER NOT NULL, PRIMARY KEY (word, describes, other));
    -- list: names, words or slang. place 1 is what most players mean by it. used 0: for the search box only
    -- One word cut short (data/cuts.txt). alone 0: only for running two words into one
    CREATE TABLE cut (word TEXT NOT NULL, form TEXT NOT NULL, list TEXT NOT NULL, place INTEGER NOT NULL, alone INTEGER NOT NULL, PRIMARY KEY (word, form, list));
    CREATE TABLE short_form (short TEXT NOT NULL, full TEXT NOT NULL, list TEXT NOT NULL, place INTEGER NOT NULL, used INTEGER NOT NULL, PRIMARY KEY (short, full, list));
    CREATE TABLE other_name (name TEXT NOT NULL, other TEXT NOT NULL, PRIMARY KEY (name, other));
    -- The words for what a name is about. sort: idea (what it does), trait (what it is famous for, an atlas passive's topic) or broad (fire, death, luck: data/broad-ideas.txt).
    -- page: a trait's or a broad idea's own on the graph, an idea's are in about. against: what stands against it
    CREATE TABLE idea (key TEXT NOT NULL, sort TEXT NOT NULL, page TEXT, things TEXT, describing TEXT, who TEXT, jokes TEXT, against TEXT, PRIMARY KEY (key, sort));
    CREATE TABLE atlas_topic (game INTEGER NOT NULL, key TEXT NOT NULL, leagues TEXT, names TEXT, PRIMARY KEY (game, key));
    CREATE TABLE atlas_box (game INTEGER NOT NULL, passive TEXT NOT NULL, boxes TEXT NOT NULL, PRIMARY KEY (game, passive));`,
  facts: `
    -- What is known of a name (tools/build-facts.mjs), as many rows as it has facts, a name of both games with its own for each.
    -- field: sort (Body Armour, Rune, Map), attribute, level, people (whose make, whose man), creature (Beast, Undead ...), body (its sort in data/bodies.txt), rarity, tag (a gem's), goes on (a mod's),
    -- act, land (a place's), tree (whose passive), set (how many cards), piece (a cosmetic's), part (a viscera's), since (the version it came with), began (a league's day), by (a letter's writer).
    -- source: game, or wiki where the game's files don't say. Memes and slang: players, or knowyourmeme where the origin was looked up there (data/memes.txt). dev: the developers on the forum, dev, hedged where they weren't sure themselves (data/dev-lore.txt)
    CREATE TABLE fact (kind TEXT NOT NULL, name TEXT NOT NULL, game INTEGER NOT NULL, field TEXT NOT NULL, value TEXT NOT NULL, source TEXT NOT NULL, PRIMARY KEY (kind, name, game, field, value));
    CREATE INDEX fact_value ON fact (field, value);
    -- What a fact brings up in names (data/fact-words.txt)
    CREATE TABLE fact_word (field TEXT NOT NULL, value TEXT NOT NULL, things TEXT NOT NULL, who TEXT, PRIMARY KEY (field, value));`,
  people: `
    -- The words that tell a name belongs to a people, an order, a house. is_name 0: an ordinary word too (a breach, a djinn)
    CREATE TABLE people (people TEXT NOT NULL, word TEXT NOT NULL, is_name INTEGER NOT NULL, PRIMARY KEY (people, word));
    -- You talk to them and never fight them
    CREATE TABLE never_fought (name TEXT PRIMARY KEY);
    -- What a class or ascendancy has to do with. part is the list of data/class-lore.txt, what the column: people, theme, weapon, sister, kin, foe, patron, title, image, voice ...
    CREATE TABLE class_lore (class TEXT NOT NULL, game TEXT, part TEXT NOT NULL, what TEXT NOT NULL, word TEXT NOT NULL, place INTEGER NOT NULL);
    -- The words of a name that make something a sort of creature, the first sort that fits. person 1: a sort of people
    CREATE TABLE creature (creature TEXT NOT NULL, word TEXT NOT NULL, person INTEGER NOT NULL);
    -- What it is made of. sort says what who is: creature (a sort of them), name (its shape is its own), class, or word (what goes beside that very word)
    CREATE TABLE body (sort TEXT NOT NULL, who TEXT NOT NULL, part TEXT NOT NULL, place INTEGER NOT NULL, beastly INTEGER NOT NULL);
    CREATE TABLE beastly (part TEXT PRIMARY KEY);
    CREATE TABLE lair (creature TEXT NOT NULL, word TEXT NOT NULL, PRIMARY KEY (creature, word));
    CREATE TABLE viscera (boss TEXT NOT NULL, viscera TEXT NOT NULL, PRIMARY KEY (boss, viscera));`,
  graph: `
    -- A name on the graph. listed 0: no connections, so only the search box has it. called: how the generator knows it
    CREATE TABLE page (id INTEGER PRIMARY KEY, kind TEXT NOT NULL, name TEXT NOT NULL, game TEXT NOT NULL, also TEXT, listed INTEGER NOT NULL, called TEXT NOT NULL);
    CREATE INDEX page_name ON page (name COLLATE NOCASE);
    -- a does something to b, and b has it done; line and said_by are the game's own words for it, and whole is the full speech those are from.
    -- source: game is canon, wiki is lore (what players expect, never against the game), ours is this site's own grouping
    CREATE TABLE tie (id INTEGER PRIMARY KEY, a INTEGER NOT NULL REFERENCES page, b INTEGER NOT NULL REFERENCES page, type INTEGER NOT NULL, does TEXT NOT NULL, done TEXT NOT NULL, game TEXT NOT NULL, line TEXT, said_by TEXT, whole INTEGER REFERENCES line, in_names INTEGER NOT NULL, source TEXT NOT NULL);
    CREATE INDEX tie_a ON tie (a); CREATE INDEX tie_b ON tie (b);
    CREATE TABLE concept (name TEXT PRIMARY KEY, part_of TEXT, words TEXT, creature TEXT, far REAL NOT NULL);
    CREATE TABLE in_concept (concept TEXT NOT NULL REFERENCES concept, page INTEGER NOT NULL REFERENCES page, PRIMARY KEY (concept, page));`,
  wiki: `
    -- A page of a community wiki, a source of its own: nothing here is the game's own word until the game files say so too.
    -- kind is its info box (item, monster, npc, area, passive, keyword, quest, event, class) or 'other'; sort says more: the item class, the rarity.
    -- gone 1: no longer in the game, by the page's own history; removed: the patch that took it out
    CREATE TABLE wiki_page (id INTEGER PRIMARY KEY, game INTEGER NOT NULL, title TEXT NOT NULL, name TEXT NOT NULL, kind TEXT NOT NULL, sort TEXT, since TEXT, gone INTEGER NOT NULL, removed TEXT);
    CREATE INDEX wiki_page_name ON wiki_page (game, name COLLATE NOCASE);
    -- What its info box says, without the markup
    CREATE TABLE wiki_fact (page INTEGER NOT NULL REFERENCES wiki_page, field TEXT NOT NULL, value TEXT NOT NULL);
    CREATE INDEX wiki_fact_page ON wiki_fact (page, field);
    -- What the patch notes said of it, whole, newest first: a change, a fix, or only a mention
    CREATE TABLE wiki_change (page INTEGER NOT NULL REFERENCES wiki_page, patch TEXT NOT NULL, text TEXT NOT NULL);
    CREATE INDEX wiki_change_page ON wiki_change (page);
    -- Every patch and hotfix, and the day it came
    CREATE TABLE wiki_patch (game INTEGER NOT NULL, patch TEXT NOT NULL, day TEXT, PRIMARY KEY (game, patch));
    -- What it is filed under: a category, or the box of links at its foot
    CREATE TABLE wiki_group (page INTEGER NOT NULL REFERENCES wiki_page, name TEXT NOT NULL, box INTEGER NOT NULL, PRIMARY KEY (page, name, box));
    -- The pages it names, and where: a field of the box, the opening lines ('') or a heading
    CREATE TABLE wiki_link (page INTEGER NOT NULL REFERENCES wiki_page, target TEXT NOT NULL, part TEXT NOT NULL, PRIMARY KEY (page, target, part));
    CREATE INDEX wiki_link_target ON wiki_link (target);
    -- What it says, whole, under each heading. The wiki's own words: for looking things up, never for the site
    CREATE TABLE wiki_text (page INTEGER NOT NULL REFERENCES wiki_page, part TEXT NOT NULL, text TEXT NOT NULL);
    CREATE INDEX wiki_text_page ON wiki_text (page);
    -- A second way to a page: short forms, old names, other spellings. part: only that heading of the page is about it
    CREATE TABLE wiki_other_name (game INTEGER NOT NULL, other TEXT NOT NULL, title TEXT NOT NULL, part TEXT, PRIMARY KEY (game, other));`
};
export function openDb(fill) {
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
