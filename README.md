# Name of Exile

A character name generator for Path of Exile 1 and 2: **[nameofexile.com](https://nameofexile.com)**

Pick a game, a class, a tone, a length and anything the name must include, such as a skill, unique, boss or league. It rolls names like `BreachedWhale`, `RiteResto` and `BaitedByHexBlast`, and says where each word comes from. If you don't like a name, reroll it, or Vaal it and hope.

It's a static site in plain HTML, CSS and JavaScript. There is no framework, no server code and nothing to install.

## Run it

You need [Node.js](https://nodejs.org) 22 or newer.

```sh
node tools/build-generator.mjs
npx http-server -p 5173 -c-1 .
```

Then open <http://localhost:5173>.

The first command makes `js/generator.js`, and the page doesn't work without it. Run it again after changing anything in `src/generator/`. Any other local web server will do in place of `http-server`.

## Test it

```sh
node tests/run.mjs quick          # a few minutes: broken names, search, pages. After a change to data, text or looks
node tests/run.mjs                # everything, how often each kind of name comes up too. After a change to the generator, and before publishing one
node tests/run.mjs rush blocked   # only these
SEED=123 node tests/run.mjs rush  # the same names as when it failed: it says which seed that was
node tests/compare.mjs            # about a minute and a half: the same requests to the live version and to this one, and what differs. After every commit to the generator
node tests/compare.mjs long       # four times the names, to see small shifts. When something is finished
node tools/why.mjs --seed 7 --with Kitava      # 40 names, numbered, the same every time
node tools/why.mjs 5 --seed 7 --with Kitava    # how number 5 was made, and what was turned down on the way
```

Names are random, so a check can now and then miss by chance. Add `--twice` to run whatever fails once more.

## Where things are

| Path | What it is |
|---|---|
| `data/` | **Everything written by hand, for the names and the graph alike.** Change it here and run the build scripts; the rows below say what each file is |
| `data/names.txt` | Names written by hand: people, places, leagues, player terms. The format is explained at the top |
| `data/item-people.txt`, `data/class-reactions.txt` | Who an item's text is about, and what each class says of a boss |
| `data/jokes.txt`, `data/sayings.txt`, `data/taunts.txt` | Jokes made for one name, how broad ideas talk, and what the Raven taunts you about |
| `data/name-kinds.txt`, `data/boss-keys.txt`, `data/classes.json` | What a name is where its list says too little, what opens the way to a boss, and the classes |
| `data/events.txt` | Events with ascendancies of their own (Legacy of Phrecia), when they ran, and which tree has them |
| `data/fact-pages.txt` | Which page a fact leads to when none is called just that: a One Hand Sword is a Sword |
| `data/cards.txt`, `data/data-additions.txt` | The few divination cards and names the downloads don't have or have wrong. All the rest comes by itself |
| `js/data.js` | Made from those by `tools/build-hand.mjs`, so don't edit it by hand |
| `js/themes.js` | Themes, related words and creatures |
| `data/stand-ins.txt`, `data/cuts.txt`, `data/short-forms.txt`, `data/other-names.txt` | Words that can stand in for a word of a name, how one word is cut short (Guardian: Guard), the initials players use, and other names to search by. `tools/build-words.mjs` makes `js/words.js` from them |
| `data/word-kinds.txt` | What a word is, for the names: describing, can't be counted, a woman's name, small (of, the), of one game only. One list per kind; the build refuses a word that is two things at odds |
| `data/player-talk.txt` | What players rush, farm and grind for, and what each mechanic drops: LabRush, DelveFarmer, DelvingForFossils |
| `data/deeds.txt` | What things do and what is done by them: fire burned, a Chaos Orb rerolled, Kitava devoured |
| `data/front-words.txt` | Words that go in front of nearly anything and run into it: Dreadfrost, Necroflame, Megaboss |
| `data/sounds.txt` | Short words by the vowel they are said with, for names like BoneThrone and SleepSteel |
| `data/broad-ideas.txt` | What a broad idea brings up: other words for fire, who deals in it, what stands against it. Also in `js/words.js`; its sayings are in `data/sayings.txt` |
| `data/people.txt`, `data/class-lore.txt`, `data/bodies.txt` | Who belongs together, what a class or ascendancy has to do with, and what creatures are made of. `tools/build-people.mjs` makes `js/people.js` from them |
| `data/fact-words.txt` | What a known fact of a name brings up: Karui make, a cave, a body armour. `tools/build-facts.mjs` collects the facts from the game files; `graph/facts.js` has them for the graph's pages |
| `tools/fetch-creatures.mjs` | Looks up creatures the game files leave without a type, each once, for `tools/build-facts.mjs` |
| `data/stories.txt` | The guided stories of the graph, step by step. `tools/build-stories.mjs` makes `graph/stories.js`, and stops at a step that no line from the game backs up |
| `data/memes.txt` | Which of the players' own words are memes, and where they come from |
| `data/dev-lore.txt` | Lore the developers told on the forum and not in the game, each with its post and whether they were sure |
| `data/traits.txt`, `data/atlas-topics.txt` | What a unique is famous for, what an atlas passive is about, and the words for each. Also in `js/words.js` |
| `data/ideas.txt` | What an item, skill or passive's own text has to say to be about something: low life, minions, curses. `tools/build-data.mjs` reads the texts, the graph shows them |
| `data/ids.tsv` | Every name's id, which is also the address of its page on the graph (`graph/#kaom`). The build adds new names and never changes an id. When a name changes, change it here too, before the build |
| `data/lore-ties.tsv`, `data/ties-rejected.tsv` | Who is what to whom, with the game's line and a mark for what was checked, and the ties that turned out not to be so. `tools/check-ties.mjs` marks new ones and lists only those that need a look |
| `data/found-ties.txt` | What the names lead to that no fact and no text joined to anything, each looked up by hand, with where it says so; and those with nothing to find, and why |
| `data/town-folk.tsv`, `data/league-things.tsv` | Who is in which town and what belongs to which league, with a mark for what was checked. `tools/check-lists.mjs` marks new ones and lists the rest |
| `data/stats.txt` | Which stat a modifier changes, so an item, passive or modifier is linked to the others that change the same one |
| `tools/names.db` | The database everything is gathered in on the way to the site's files, each name with where it came from. Not in the repository: the build scripts fill it. `tools/db.mjs` says what is in it, `node tools/check-db.mjs` shows clashes and names with nothing attached |
| `tools/read-wiki.mjs`, `tools/wiki-speech.mjs`, `tools/wiki-ties.mjs` | Read saved pages of the community wikis into the database, add the in-game dialogue that only they have a copy of, and join names by the facts in them |
| `tools/event-trees.mjs` | Read an event's ascendancies and their passives from its tree, for the names and the graph |
| `tools/graph-map.mjs`, `tools/graph-untangle.mjs`, `tools/graph-lanes.mjs` | Lay out the graph's map: where each name stands, so that few lines cross, and the lanes between the regions that the lines keep to |
| `tools/fact-ties.mjs` | Join names by what their facts say (a base asks for Dexterity, a class starts with Strength), and those that would stand alone by whom or what their own words name |
| `js/data.game.js`, `js/classes.game.js` | Game data. Made by `tools/build-data.mjs`, so don't edit these by hand |
| `src/generator/shared/` | Patterns and word lists. `03-patterns.js` holds the general patterns, each with its odds and its own rules, and `patternOdds` below them says how often one comes up |
| `src/generator/making/17-the-pick.js` | Names about what your pick is, does and is made of, with the odds of each at the top and what they all have to get right. What it is about is in `17-the-pick-in-other-words.js`, its stats, base and attribute in `17-the-pick-in-parts.js` |
| `src/generator/making/17-saying-the-tie.js` | Names told by what the graph ties a pick to: when it is their turn, which relative comes in, and the words for each kind of tie. How far each tie counts is in `09-relatives.js` |
| `src/generator/making/16-lines.js` | Names made out of real lines of the game, with the odds of each at the top and what they all have to get right. The other `16-lines-…` files read the lines, take them apart and put a word of yours in |
| `src/generator/making/17-tied-to-it.js` | Names about whom and what the game ties a pick to (vows, company, relatives, the class's own people), with the odds of each at the top. What is tied to what is in `15-what-ties-to-what.js` |
| `src/generator/making/` | How a name is made, step by step. It is asked for in `06-generate.js`, rolled in `19-rolling-a-name.js`, held against every rule in `23-the-last-word.js`, and `24-what-a-name-is-made-of.js` says what is in it |
| `js/app.js`, `index.html`, `css/` | The page |
| `credits.html` | Credits and data sources |
| `graph/` | The name graph. `graph/data.js`, `graph/talk.js` (what the townsfolk say, loaded when a name is opened) and `graph/rest.js` (every name with no connections, loaded when you search) are made by `tools/build-graph.mjs`, and `graph/used.js` (the words the generator makes names of, loaded when Words It Uses is opened) by `tools/build-used.mjs`, which it runs at the end; those three from `data/lore-ties.tsv`, `data/town-folk.tsv`, `data/league-things.tsv` and the game's text |
| `js/graph-names.js` | Where a name is on the graph when it goes by another name there |
| `js/lines1.game.js`, `js/lines2.game.js` | Every line people say and every item's text, whole, with where its phrases begin and end (`tools/cut-phrases.mjs`). Loaded after the first names. Made by `tools/build-data.mjs` |
| `data/concepts.txt` | Concepts such as water, fish and smithing, and what each is part of: the words that make a name one, and the related words the names use. `tools/build-graph.mjs` joins everything that fits |
| `js/ties.js` | The same connections for the names, made along with the graph, and the long lists of a page: what is on the Skill Tree, every scarab. How close each group counts is `FAR` in `src/generator/making/09-relatives.js` |
| `tests/` | The checks. `tests/run.mjs` runs them |
| `tools/` | Scripts that download game data and build the site |

The numbered files in `src/generator/` are joined in order into one program, so any of them can use what another one has.

`node tools/build-site.mjs` puts the finished site in `dist/`.

## Adding a league

The names and the graph use the same connections, so a new league is added once:

1. Add its name to `data/names.txt`, and anything new in it to `data/data-additions.txt`.
2. Run `node tools/league-gaps.mjs 2 "League Name"` (1 for PoE1). It lists what the league's page on PoEDB or PoE2DB has that is still missing here.
3. Add what belongs to it to `data/league-things.tsv`, and how its people know each other to `data/lore-ties.tsv`, with the line from the game that says so.
4. Run `node tools/read-wiki.mjs` once if you have saved wiki pages to add, then `node tools/build-data.mjs`, `node tools/build-graph.mjs` and then the tests.

How often something turns up in a name depends on how closely it is connected, so there is nothing to rank by hand.

## Contributing

Bad names, wrong game info and missing words are the most useful things to report. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

Game data comes from [PoEDB](https://poedb.tw), [PoE2DB](https://poe2db.tw), Path of Building for [PoE1](https://github.com/PathOfBuildingCommunity/PathOfBuilding) and [PoE2](https://github.com/PathOfBuildingCommunity/PathOfBuilding-PoE2), [RePoE](https://github.com/repoe-fork/repoe), Grinding Gear Games' own exports of the [PoE1 passive tree](https://github.com/grindinggear/skilltree-export), the [PoE1 atlas tree](https://github.com/grindinggear/atlastree-export) and the [PoE2 passive tree](https://github.com/grindinggear/poe2-skilltree-export) and the community wikis for [PoE1](https://www.poewiki.net) and [PoE2](https://www.poe2wiki.net). The fonts are Spectral, Archivo and JetBrains Mono, under the SIL Open Font License (see `fonts/`).

This is a fan-made project, not affiliated with or endorsed by Grinding Gear Games. Path of Exile, its names, its text and its art (the class pictures in `img/art/`) belong to Grinding Gear Games.

## Licence

The code is under the [MIT licence](LICENSE). That doesn't cover the game's names, text, art and data, which belong to Grinding Gear Games, what comes from the community wikis, which is under [CC BY-NC-SA 3.0](https://creativecommons.org/licenses/by-nc-sa/3.0/), or the fonts, which have their own licence in `fonts/`.
