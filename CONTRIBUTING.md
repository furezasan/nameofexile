# Contributing

You don't need to write code to help. The most useful reports are:

- **A bad name:** it reads broken, or shouldn't be allowed. Include the name and what you had picked.
- **Wrong game info:** a word credited to the wrong item, class or game.
- **A missing word:** something from the game, or something players say, that you can't find in the search.

Open an issue and choose the matching form.

## What makes a good name

Odd is fine. `BloodOfTheWeary` isn't strict English, but it sounds like a character. Please keep to these:

- **3 to 23 letters**, with no spaces, numbers or symbols.
- **Right for its game.** Players know these details by heart. PoE1 and PoE2 have different loot, bases and mechanics, so check both.
- **Remix, don't copy.** Voice lines and flavour text are material to build names from. A whole line, word for word, should be rare.
- **No real people**, such as streamers, developers or politicians. Characters from the game are fine.
- **No slurs and no politics.** Crude or gory is fine if the game would say it.
- **Jokes stay out of Epic.** Memes belong in Mixed and Silly, and joke spellings only in Silly.

## Add a word

Most words go in [`data/names.txt`](data/names.txt), one per line under a category heading. The top of the file explains the format.

```
# unique
1 @Abyssus [marauder]

# boss
b @Kaom {karui,war} | Karui king, Ancestors

# meta
b thing: World First = WorldFirst, ServerFirst | first kill, race
```

The first character is the game: `1`, `2`, or `b` for both. For `meta` lines, the forms after `=` are used in names exactly as written.

Slang and short forms, such as Resto for Restoration, go under `[slang]` in [`data/short-forms.txt`](data/short-forms.txt).

**Don't edit `js/data.game.js`:** it's made by a script, and your change would be lost. To correct something in it, add a line to [`data/data-additions.txt`](data/data-additions.txt) and say so in the pull request. Rebuilding needs downloaded game files that aren't in the repo, so a maintainer will do that part.

## Add a pattern

There are two kinds:

- **Simple patterns** are entries in `TEMPLATES` in [`03-patterns.js`](src/generator/shared/03-patterns.js): slots to fill, and how to join them.
- **Patterns that know the game**, such as `ActSixRush` or `DelvingForFossils`, are functions in [`src/generator/making/`](src/generator/making/). `rushTale` in [`15-how-players-talk.js`](src/generator/making/15-how-players-talk.js) is a good one to copy: its row in `TALK` sets how often it comes up. Most others have an entry in `STYLES` and a row in `SHARES`, both in [`18-choosing-a-style.js`](src/generator/making/18-choosing-a-style.js).

Keep new patterns modest. A few that come up too often will crowd out everything else.

Add a small check in `tests/` that your pattern can appear, and list it in `TESTS` in [`tests/run.mjs`](tests/run.mjs). [`tests/loot.js`](tests/loot.js) is a good example.

## Before you open a pull request

```sh
node tools/build-generator.mjs
node tests/run.mjs --twice
```

- Look at a few dozen names on the page yourself, in all three tones. The tests can't tell you if a name is any good.
- Include some example names in the pull request.
- Keep each pull request to one thing.
- Avoid lookbehind in regular expressions (`(?<=` and `(?<!`), because older Safari versions can't load them.

GitHub runs the same tests on every pull request.

By contributing, you agree that your work is shared under the project's [MIT licence](LICENSE).
