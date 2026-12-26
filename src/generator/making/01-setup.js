    yield;
    // Runeforged, Runemastered and Synthesised bases and Foulborn uniques, some 1,900 of them: there to be picked, but no word of theirs comes up unasked
    const isVersion = e => VERSION.test(e.name) && (e.cat === "base" || e.cat === "unique"), versions = entries.filter(isVersion);
    if (versions.length) { const rest = entries.filter(e => !isVersion(e)); entries.length = 0; for (const e of rest) entries.push(e); }
    for (const e of entries) for (const t of e.tokens) if ((t.pos === "n" || t.pos === "p") && DESCRIBES(t.w.toLowerCase())) t.pos = "a";
    // Shorthand joins the entry it stands for: CI finds Chaos Inoculation, and a picked Chaos Inoculation can give CI
    const SHORT_CATS = ["keystone", "skill", "support", "unique", "mechanic", "class"];
    const named = new Map();
    yield;
    for (const e of entries) if (SHORT_CATS.includes(e.cat)) {
      const k = e.name.toLowerCase(), had = named.get(k);
      if (!had || SHORT_CATS.indexOf(e.cat) < SHORT_CATS.indexOf(had.cat)) named.set(k, e);
    }
    yield;
    for (const line of (window.NOE_SHORTHAND || "").split(/[;\r\n]+/)) {
      const [short, name] = line.split("="), e = name && named.get(name.trim().toLowerCase());
      if (!e) continue;                    // not in this list (yet)
      const w = short.trim().replace("~", "");
      if (!e.alias) e.alias = [];
      if (e.alias.includes(w.toLowerCase())) continue;
      e.alias.push(w.toLowerCase());
      e.desc = w + (e.desc ? " · " + e.desc : "");
      if (e.cat === "class") e.nick = w;    // Necro, Jugg: for names that already hold something long
      if (short.includes("~")) continue;
      metaKinds.set(w, "build");
      e.tokens.push({ w, pos: "n", meta: true, src: e, themes: e.themes });
    }
    yield;
    for (const e of entries) for (const t of e.tokens) if (t.pos === "n" && !t.loose && !t.meta && THEMES.NAMES.has(t.w)) t.pos = "p";      // "Champion of Theopolis" holds a name
    yield;
    for (const e of entries) if (e.cat !== "class") for (const t of e.tokens) if (t.pos === "p" && !t.loose) NO_Y.add(t.w.toLowerCase());
    // Nobody says "Labyrinth"
    yield;
    for (const e of entries) if (e.cat === "place" && e.name === "Labyrinth") {
      const t = { w: "Lab", src: e, themes: e.themes };
      e.tokens.push({ ...t, pos: "n" }, { ...t, pos: "n" }, { ...t, pos: "w", whole: true });
      e.alias = ["lab", "the lab", "uber lab", "merc lab", "cruel lab", "izaro lab"];
      theSpots.add("lab");
    }
    // The Raven is Tangmazu
    const aliased = new Map();
    for (const k of ["NOE_ALIASES", "NOE_OLD_NAMES"]) for (const r of ((typeof window !== "undefined" && window[k]) || "").split(";").filter(Boolean)) { const [name, l] = r.split("="); aliased.set(name, [...(aliased.get(name) || []), ...l.split("|")]); }
    if (aliased.size) for (const e of entries) { const l = aliased.get(e.name); if (l) e.alias = [...(e.alias || []), ...l]; }
    // Joke spellings (Mageflood, Worrier) join their entry too, for Silly names only
    const JOKE_CATS = new Set([...SHORT_CATS, "boss", "god", "currency", "league", "place", "monster", "beast", "ailment", "concept", "meta", "build"]);
    const jokesOf = new Map((window.NOE_JOKES || "").split(/[;\r\n]+/).filter(l => l.includes("=")).map(l => {
      const [name, list] = l.split("=");
      return [name.trim().toLowerCase(), list.split(",").map(j => j.trim())];
    }));
    yield;
    for (const e of entries) {
      const jokes = JOKE_CATS.has(e.cat) && jokesOf.get(e.name.toLowerCase());
      if (!jokes) continue;
      e.alias = [...(e.alias || (isTerm(e.cat) ? e.desc.toLowerCase().split(", ") : [])), ...jokes.map(j => j.toLowerCase())];
      const kind = isTerm(e.cat) ? metaKinds.get(e.tokens[0].w) : null, person = e.cat === "boss" || e.cat === "god";
      for (const w of jokes) {
        if (kind) metaKinds.set(w, metaKinds.get(w) || kind);
        const t = { w, silly: true, src: e, themes: e.themes };
        if (kind) e.tokens.push({ ...t, pos: "n", meta: true });
        else e.tokens.push({ ...t, pos: person ? "p" : "n", poss: person }, ...(e.cat === "class" ? [{ ...t, pos: "c", cls: true }] : []),
          ...(/[a-z][A-Z]/.test(w) && w.length <= 15 ? [{ ...t, pos: "h", phrase: true }] : []));      // ZappyArrow goes in whole
      }
    }
    yield;
    const byId = new Map([...entries, ...versions].map(e => [e.id, e]));
    // A word of the player's own (a handle, a guild tag): an entry like any other, but never drawn unasked or listed in search
    const ownWords = new Set();
    // Kept out of every name, own words included. Slurs count even by accident, where two words meet; the game is no gentler about the rest.
    // Politicians and notorious people, which the game's naming rules are against, count as whole words: not Trumpet, not Musket.
    const SLURS = /nigg|fagg|kike|trann[yi]/i, SLUR_WORD = /[Nn]iga[sz]?(?![a-z])/;     // HalaniGates is fine
    const PEOPLE_OUT = "Trump Maga Elon Musk Epstein Ghislaine Biden Obama Clinton Kamala Pelosi Desantis Netanyahu Putin Zelensky Zelenskyy Jinping Macron Merkel Meloni Farage Starmer Thatcher Trudeau Modi Erdogan Orban Bolsonaro Milei " +
      "Khamenei Assad Hitler Himmler Goebbels Mengele Fuhrer Nazi Mussolini Stalin Lenin Pinochet Gaddafi Saddam Osama Taliban Hamas Zuckerberg Bezos Weinstein Diddy Cosby Breivik Dahmer Bundy Fritzl";
    const PAIRS_OUT = "MrBeast BinLaden JongUn PolPot LePen AndrewTate CharlieKirk", OUT = (PEOPLE_OUT + " " + PAIRS_OUT).split(" ").join("|");
    const WORD_OUT = new RegExp("(?:" + OUT + ")s?(?![a-z])"), ALL_OUT = new RegExp("^(?:" + OUT + ")+s?$", "i");
    const blocked = v => { const x = String(v).replace(/[^A-Za-z]/g, ""); return SLURS.test(x) || SLUR_WORD.test(x) || WORD_OUT.test(x) || ALL_OUT.test(x); };
    function ownWord(text) {
      const w = stripDiacritics(String(text)).split(/[^A-Za-z]+/).filter(Boolean)
        .map(x => (/^[a-z]+$/.test(x) ? cap(x) : x[0].toUpperCase() + x.slice(1))).join("");
      if (w.length < 2 || w.length > OWN_MAX || blocked(w) || blocked(text)) return null;
      const id = "own:" + w;
      if (!byId.has(id)) {
        const e = { id, game: "b", name: w, full: w, cat: "own", classes: [], isBaseClass: false, parentClass: null, desc: "", themes: THEMES.themesOfWord(w) };
        const base = { w, src: e, themes: e.themes };
        if (!metaKinds.has(w)) metaKinds.set(w, "own");
        e.tokens = [{ ...base, pos: "p", poss: true }, { ...base, pos: "n" }, { ...base, pos: "n", meta: true }];
        byId.set(id, e); ownWords.add(w);
      }
      return byId.get(id);
    }
    yield;
    const fullNames = new Set(entries.map(e => e.full.toLowerCase()));
    // List words that are also real entries ("Mageblood") link back to them. Earlier entries (curated) win;
    // quotes and item affixes are too loose a match.
    const byFull = new Map(), fullIn = { 1: new Map(), 2: new Map() }, entryCalled = w => fullIn[gameNow === "2" ? "2" : "1"].get(String(w).toLowerCase());      // entryCalled: what goes by that name in the game at hand
    yield;
    for (const e of entries) {
      const k = e.full.toLowerCase();
      if (!byFull.has(k) && !["quote", "prefix", "suffix", "meta", "build"].includes(e.cat)) byFull.set(k, e);
      if (!["quote", "prefix", "suffix", "meta", "build"].includes(e.cat)) for (const v of ["1", "2"]) if ((e.game === "b" || e.game === v) && !fullIn[v].has(k)) fullIn[v].set(k, e);
    }
    yield;
    for (const e of entries) { const m = /^(?:boss|god)$/.test(e.cat) && /^The ([A-Z][a-z]+)$/.exec(e.name); if (m) TITLED.add(m[1]); }
    const SLOT_LABELS = { one: "who", pron: "who", verb: "verb", rel: "relation", job: "job", ord: "ordinal",
      ordthing: "thing", lore: "lore word", loremix: "thing", count: "number", cur: "currency", item: "item", silly: "silly",
      title: "title", thehead: "thing", epithet: "epithet", group: "group", honorific: "title", mister: "title",
      sillyhon: "title", rebirth: "rebirth", participle: "word", folk: "people", suffix: "ending", memex: "thing",
      agent: "doer", memewho: "who", faction: "faction", bookline: "title", actor: "who", heldword: "word", realm: "place", epicstuff: "word", epicline: "saying", spot: "place", spotin: "place", bossname: "who", factionline: "faction", mainline: "meme", sagaline: "meme", chatline: "chat", gem: "gem", colourline: "colour", colourjoke: "socket joke", betweenline: "saying", doubtline: "doubt", errorline: "error", blameline: "excuse", kinjoke: "related joke", minmaxline: "min-max", minmaxer: "min-max", chatx: "word", nerfed: "build", stackattr: "attribute", opthing: "thing", dbl: "word", saga: "word", mainmech: "mechanic", factionstar: "who", jobline: "job", jobthing: "job", jobwho: "class", toomany: "thing", pun: "meme", broadmeme: "meme", punx: "word", 
      head: "thing", mod: "word", short: "word", level: "level", diefor: "cause", workfor: "pay",
      craftverb: "craft", gear: "gear", modthing: "mod", deathby: "killer", verdictx: "build", dateperson: "crush", startplace: "start", abbrev: "shorthand", shortcls: "class", leaguetag: "league", leaguebase: "build", rolething: "thing", alwaysverb: "verb", bethings: "things", skipto: "place", swearthing: "item", bringback: "thing", hypething: "thing", lack: "thing", immunething: "thing", readwho: "who", twistquote: "line" };

    // Is a class or ascendancy among the speakers? ("Duelist line", "Ranger line, Squire line", "Chieftain line")
    yield;
    const classNames = new Set(entries.filter(e => e.cat === "class").map(e => e.name.toLowerCase()));
    const spokenByClass = e => / line\b/.test(e.desc || "") &&
      e.desc.split(",").some(d => classNames.has(d.replace(/ line\b.*/, "").trim().toLowerCase()));
    // With an ascendancy chosen, the class's other ascendancies are out: their names, and the lines only they speak
    const sister = (e, asc) => !!asc && e.cat === "class" && !e.isBaseClass && e.name !== asc;
    const sisterLine = (e, cls, asc) => {
      const said = e.desc.split(",").map(d => d.replace(/ line\b.*/, "").trim().toLowerCase()).filter(d => classNames.has(d));
      const own = entries.find(x => x.cat === "class" && x.isBaseClass && x.classes.includes(cls));
      return said.length > 0 && !said.includes(asc.toLowerCase()) && !(own && said.includes(own.name.toLowerCase()));
    };
    // The class as one word. Long ascendancies go by their first: Gemling Legionnaire -> Gemling
    const clsWord = e => (e.full.length <= 13 ? e.full : (e.tokens.find(t => !t.loose && !t.derived) || {}).w);
    // A longer name mostly comes apart: Smith of Kitava -> SmithOfTheHerd, KitavasCurse, and only now and then whole. Blood Mage -> Mage too
    function clsTokens(e, weight) {
      const w = clsWord(e);
      if (!w) return [];
      const tok = (w, weight) => ({ w, pos: "c", cls: true, src: e, weight, themes: e.themes });
      const words = e.name.split(/\s+/), of = /\s(of|at)\s/.test(e.name);
      if (words.length < 2) return [tok(w, weight)];
      const one = cap(lettersOnly(of ? words[0] : words[words.length - 1]));
      return one === w || one.length > 11 ? [tok(w, weight)] : [tok(one, weight * (of ? 0.8 : 0.35)), tok(w, weight * (of ? 0.12 : 0.65))];
    }
    let curTone = "mixed", curSize = "mixed";
    const poolCache = new Map();
    function buildPool(opts) {
      const game = opts.game;
      const cls = opts.cls && opts.cls !== "any" ? opts.cls : null;
      const asc = cls && opts.asc ? opts.asc : null;
      const silly = opts.tone === "silly";
      const cacheKey = game + "|" + cls + "|" + asc + "|" + silly;
      if (poolCache.has(cacheKey)) return poolCache.get(cacheKey);
      const catCount = {};
      for (const e of entries) catCount[e.cat] = (catCount[e.cat] || 0) + 1;

      const tokens = [], plainUse = new Map(), PLAIN = e => e.cat === "base" || e.cat === "socket";
      for (const e of entries) if (PLAIN(e)) for (const t of e.tokens) plainUse.set(t.w, (plainUse.get(t.w) || 0) + 1);
      for (const e of entries) {
        if (PLAIN(e)) {      // Leather Belt never comes up unasked, but the words only one or two of them have do: Voltfang, Orichalcum, Moonstone
          const w = (e.game === "b" || e.game === game ? 1 : OTHER_GAME) * 0.8 / Math.sqrt(catCount[e.cat]);
          for (const t of e.tokens) if (!t.loose && !t.derived && !t.silly && !t.line && t.w.length > 3 && plainUse.get(t.w) < 3 && !MIX_OUT(t.w) && !KIN_DULL(t.w) && !STATS.test(t.w) && !NODE_DULL(t.w) && !BASE_DULL(t.w)) tokens.push({ ...t, weight: w });
          continue;
        }
        // Ascendancy/class names of other classes are noise when a class is chosen.
        if (e.cat === "class" && cls && !e.classes.includes(cls)) continue;
        // So are the lines they speak: no "Duelist line" for a Huntress. NPC lines stay, and so do lines the classes share.
        if (cls && e.cat === "quote" && !e.classes.includes(cls) && spokenByClass(e)) continue;
        if (sister(e, asc) || (asc && e.cat === "quote" && e.classes.includes(cls) && spokenByClass(e) && sisterLine(e, cls, asc))) continue;
        // Curated entries are the iconic ones; the long wiki tail is there for variety.
        const tail = e.extra ? (["monster", "prefix", "suffix", "mtx"].includes(e.cat) ? 0.25 : 0.35) : 1;
        let w = tail / Math.sqrt(catCount[e.cat]);
        // The chosen game is a weight, not a filter: the other game's words still turn up, less often.
        if (!(e.game === "b" || e.game === game)) w *= OTHER_GAME;
        if (cls && e.classes.includes(cls)) w *= 4;
        // General terms get a part of speech of their own here, so only their own phrases draw them unasked
        // Joke spellings come up unasked in Silly, though a league's only when it is picked
        for (const t of e.tokens) if (!t.line) if (!t.silly || (silly && e.cat !== "league")) tokens.push({ ...t, pos: t.meta ? "m" : t.pos, weight: t.silly ? w * 1.5 : t.loose ? w * 0.25 : t.derived ? w * 0.6 : w });
        if (e.cat === "quote") tokens.push({ w: e.full, pos: "q", quote: true, src: e, weight: w, themes: e.themes });
        const wt = wholeToken(e, w);
        if (wt) tokens.push(wt);
        if (e.cat !== "league") tokens.push(...phraseTokens(e, e.cat === "expansion" ? w * 0.15 : w));      // a league only shows when it is picked
        if (goodSuffix(e)) {
          tokens.push({ w: e.full, pos: "s", sfx: true, src: e, weight: w, themes: e.themes });
        }
        if (e.cat === "class" && clsWord(e)) {
          const cw = (cls ? (e.isBaseClass ? 1 : asc ? 5 : 2) : 0.3) * ((e.game === "b" || e.game === game) ? 1 : OTHER_GAME);
          tokens.push(...clsTokens(e, cw));
        }
      }
      poolCache.set(cacheKey, tokens);
      return tokens;
    }

    // A support that can sit on this skill: they share a tag or a concept, and it asks for nothing the skill hasn't got
    const gems = { skill: [], support: [] };
    yield;
    for (const e of entries) if (e.cat === "skill" && !/ of /.test(e.name) && e.full.length <= 11 || e.cat === "support" && NICE_SUPPORT(e)) gems[e.cat].push(e);
    const PICKY = "Melee Projectile Minion Totem Trap Mine Warcry Brand Curse Slam Bow Aura Channelling Spell Attack Trigger Ammunition Grenade Nova Herald Companion Command Remnant Retaliation Blessing Mark Hazard Link".split(" ");
    const gemTags = e => String(e.desc || "").split(", ");
    function gemFits(skill, sup) {
      const a = gemTags(skill), b = gemTags(sup);
      if (b.some(t => PICKY.includes(t) && !a.includes(t) && !(t === "Channelling" && skill.links.includes("channel")))) return false;
      return b.some(t => t !== "Support" && a.includes(t)) || sup.links.some(k => skill.links.includes(k)) || sup.themes.some(t => t[0] !== "#" && skill.themes.includes(t)) || b.every(t => t === "Support");
    }
    const partnerHere = (e, used, extra) => {
      const sup = e.cat === "support", list = gems[sup ? "skill" : "support"].filter(x => inGameNow(x) && x.full.length + used + extra <= MAX_LEN && (sup ? gemFits(x, e) : gemFits(e, x)));
      const kindred = list.filter(x => x.classes.some(c => e.classes.includes(c)));      // the same colour of gem, more often than not
      return list.length ? pick(kindred.length && dice() < 0.6 ? kindred : list) : null;
    };
    // What a pick does, in words that aren't its name: Cyclone -> Whirl, Dervish, SpinToWin. A boss also has the things it drops
    let kin = { things: [], who: [], jokes: [] };
    const dropIndex = new Map();
    yield;
    for (const v of ["1", "2"]) for (const [who, list] of Object.entries((window.NOE_DROPS_IN || {})[v] || {})) for (const key of [who, who.split(",")[0]]) dropIndex.set(v + "|" + key.toLowerCase().replace(/^the /, ""), list);
    // Boss keys, both ways: Hydra and Phoenix for the Shaper, the Shaper for a Cosmic Fragment
    const keyWord = k => k.replace(/^(?:Fragment|Echo|Key) (?:of|to) (?:the )?|^Zorath's Eye of (?:the )?|^Crest of the |^The |'s Crest$|^Timeless | Emblem$| Fragment$/g, "").split(/[^A-Za-z]+/).map(cap).join("");
    const keysOf = new Map(), opens = new Map();
    yield;
    for (const [who, list] of Object.entries((typeof window !== "undefined" && window.NOE_KEYS) || {})) {
      keysOf.set(who.toLowerCase(), list.map(keyWord));
      for (const k of list) opens.set(k.toLowerCase(), /^Hyrri/.test(who) ? "Hyrri" : /^Incarnation/.test(who) ? who.split(" ").pop() : who.replace(/^(?:The|Uber) /, "").split(/,| (?:of|in) /)[0].split(" ").pop());
    }
    // Broad ideas: Fire is also Embers and Pyres, Arsonists, and whatever puts it out
    const broadRows = new Map();
    yield;
    const eachRow = (text, set) => { for (const row of (text || "").split("\n")) { const i = row.indexOf(": "); if (i > 0) set(row.slice(0, i).toLowerCase(), row.slice(i + 2).split("|").map(x => x.trim().split(" ").filter(Boolean))); } };
    for (const text of [window.NOE_BROAD, window.NOE_COLOURS]) eachRow(text, (k, [things, who, foes]) => broadRows.set(k, { things, who, foes, lines: [], jokes: [], jokeLines: [] }));      // data/broad-ideas.txt
    eachRow(window.NOE_SAYINGS, (k, [lines, jokes, jokeLines]) => Object.assign(broadRows.get(k), { lines, jokes, jokeLines }));
    const activeRows = new Map((window.NOE_ACTIVE || "").split("\n").filter(r => r.includes(": ")).map(r => {
      const i = r.indexOf(": "), [ing, ed, base] = r.slice(i + 2).split("|").map(x => x.trim().split(" "));
      const forms = ed.map(x => x.split("/")), describes = new Set(forms.filter(f => f[1] === "").map(f => f[0]));
      return [r.slice(0, i).toLowerCase(), { ing, ed: forms.map(f => f[0]), hurt: forms.map(f => f[0]).filter(w => !describes.has(w)), did: forms.filter(f => f[1] !== "").map(f => f[1] || f[0]), base }];
    }));
    const activeOf = e => (["concept", "ailment", "mechanic"].includes(e.cat) ? activeRows.get(e.name.toLowerCase()) : null);
    // What a class's ideas do: a Chieftain's Headhunter is a BurningHeadhunter
    const IDEA_ACTIVE = { fire: "fire", cold: "cold", lightning: "lightning", chaos: "chaos", physical: "physical", undead: "undead", beast: "beast", blood: "blood", nature: "nature", void: "darkness", minion: "minion", holy: "holy", war: "war",
      madness: "madness", fate: "fate", night: "night", sun: "sun", sea: "water", spirit: "ghost", wealth: "wealth", poison: "poison", hunt: "beast", sacrifice: "martyrdom", templar: "holy", oath: "treachery", azmeri: "nature", karui: "fury" };
    const ACT_OWN = { ing: ["Still{v}", "Forever{v}", "{v}SinceBirth", "Keep{v}", "The{v}Exile", "The{v}Hour", "{v}AtDawn", "NeverStopped{v}", "AlreadyDead{v}"], ed: ["Twice{v}", "{v}AndForgotten", "Born{v}", "{v}ButUnbroken", "The{v}One", "{v}AtDawn", "Long{v}", "{v}Before"],
      hurt: ["WhatWas{v}", "ToBe{v}", "{v}ByMyOwn"], did: ["WhoeverILast{v}", "WeWho{v}", "All{v}", "What{v}Us", "I{v}TheCrown"], base: ["BornTo{v}", "{v}WithMe", "LetThem{v}", "IStill{v}", "WeAll{v}", "SworeTo{v}", "ToLiveIsTo{v}", "LearnTo{v}"] };
    const ACT_CLASS = { ing: ["The{v}{t}", "The{v}{t}", "The{t}Keeps{v}", "{v}ForThe{t}", "{v}UnderThe{t}", "The{t}Is{v}"], ed: ["The{v}{t}", "The{v}{t}"], hurt: ["{v}ByThe{t}", "{v}ByThe{t}", "{v}ForThe{t}", "The{t}Was{v}"], did: ["WhatThe{t}{v}", "The{t}{v}Us", "I{v}The{t}"], base: ["{v}ForThe{t}", "LetThe{t}{v}", "The{t}Will{v}", "{v}WithThe{t}"] };
    const ACT_JOKES = { ing: ["Still{v}Somehow", "{v}IsMyJob", "Sorry{v}Again", "{v}Simulator", "{v}InHideout", "PaidFor{v}", "{v}AndAfk"], hurt: ["Accidentally{v}", "Got{v}Again", "{v}InTown", "{v}ByTheTooltip", "WhyAmI{v}", "{v}WithFullRes", "{v}OnStream"], did: ["{v}MyPortal", "{v}TheLoot", "Who{v}MyStash", "I{v}MyMirror", "{v}MyLastDivine"], base: ["CantStopWont{v}", "ILogInTo{v}", "BadBuildsStill{v}", "{v}InSoftcore", "TooBrokeTo{v}"] };
    const ACT_JOKES_CLASS = { ing: ["The{t}Is{v}Again", "MyBuildIs{v}"], hurt: ["{v}ByThe{t}Again", "TheyGot{v}"], did: ["The{t}{v}MyLoot", "I{v}The{t}Oops"], base: ["The{t}Cant{v}"] };
    const ACT_THING = { ing: ["The{v}{a}", "{v}{a}", "{a}Keeps{v}"], ed: ["The{v}{a}", "{v}{a}", "{a}{v}"], hurt: ["{a}Was{v}", "{v}By{a}"] };
    function activeTale(game, recent, e, asc) {
      const kind = pool => pick(Object.keys(pool)), own = activeOf(e), p = asc && THEMES.patronOf(asc, game);
      const whose = asc && entries.find(x => x.cat === "class" && x.name.toLowerCase() === asc.toLowerCase() && (x.game === "b" || x.game === game));
      if (own) {
        const t = p && dice() < 0.65 ? pick(p.titles) : null, pool = curTone === "silly" ? (t ? ACT_JOKES_CLASS : ACT_JOKES) : t ? ACT_CLASS : ACT_OWN;
        const k = kind(pool), v = pick(own[k]), many = t && /[^s]s$|^Dead$/.test(t) && t !== "Atlas";
        const form = pick(pool[k]);
        if ((form.startsWith("I{v") && v[0] === "I") || (t === "Dead" && form === "The{v}{t}")) return null;      // IIgnited, TheKilledDead
        return t && t.toLowerCase().slice(0, 4) === v.toLowerCase().slice(0, 4) ? null : joinTwo(form.replace("}Keeps", many ? "}Keep" : "}Keeps").replace("}Is{", many ? "}Are{" : "}Is{").replace("}Was", many ? "}Were" : "}Was"), "v", v, e, "t", t || "", whose || null, recent, "told-active");
      }
      const thing = e.cat === "own" ? e.name : shortWord(e, true);
      if (!whose || !thing) return null;
      const rows = THEMES.ideasOf(whose.themes).map(x => activeRows.get(IDEA_ACTIVE[x])).filter(Boolean);
      if (!rows.length) return null;
      const k = kind(ACT_THING);
      return joinTwo(pick(ACT_THING[k]), "v", pick(pick(rows)[k]), whose, "a", thing, e, recent, "told-active");
    }
    const broadOf = e => (["concept", "ailment", "mechanic", "build", "card"].includes(e.cat) ? broadRows.get(e.name.toLowerCase()) || (/^Strongbox\b/.test(e.desc || "") ? broadRows.get("strongbox") : null) : null);
    const FOILS = ["{a}Against{o}", "{a}Before{o}", "No{o}Only{a}", "Neither{a}Nor{o}", "{a}Outlived{o}", "{a}Defied{o}", "{o}Feared{a}", "Between{a}And{o}", "{a}Without{o}", "From{o}To{a}", "Where{o}Meets{a}", "{a}Broke{o}", "{o}Lost{a}Won", "{a}After{o}"];
    function broadTale(game, recent, e) {
      const b = broadOf(e);
      if (!b) return null;
      let name = "";
      if (curTone !== "silly" && dice() < 0.45) {
        const a = pick(b.things.concat(e.name.split(" ").join(""), b.things.slice(0, 5))), o = pick(b.foes);
        if (a.toLowerCase() !== o.toLowerCase()) name = pick(FOILS).replace("{a}", a).replace("{o}", o);
      } else name = pick(curTone === "epic" ? b.lines : curTone === "silly" ? b.jokeLines : b.lines.concat(b.jokeLines));
      if (!name || name.length > MAX_LEN || recent.has(name.toLowerCase())) return null;
      return { name, template: "told-broad", pattern: null, parts: [{ word: name, source: { id: e.id, name: e.name, cat: e.cat } }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const isIn = (e, k, game) => !e.onlyIn || !e.onlyIn[k] || e.onlyIn[k] === game;
    const linksIn = (e, game) => (e.onlyIn ? e.links.filter(k => isIn(e, k, game)) : e.links), themesIn = (e, game) => (e.onlyIn ? e.themes.filter(t => t[0] !== "#" || isIn(e, t.slice(1), game)) : e.themes);
    function kinOf(srcs, strong) {
      const out = { things: [], who: [], jokes: [] };
      for (const e of srcs) {
        if (["own", "meta", "quote", "mtx"].includes(e.cat)) continue;
        const said = e.name.toLowerCase(), fresh = w => !said.includes(w.toLowerCase()) && !w.toLowerCase().includes(said);
        const b = broadOf(e);
        if (b) { out.things.push(...b.things.filter(fresh)); out.who.push(...b.who.filter(fresh)); out.jokes.push(...b.jokes.filter(fresh)); }
        for (const k of strong ? linksIn(e, gameNow).slice(0, 2) : linksIn(e, gameNow)) {
          const [things, who, jokes] = THEMES.conceptWords(k) || [[], [], []];
          out.things.push(...things.filter(fresh)); out.who.push(...who.filter(fresh)); out.jokes.push(...jokes.filter(fresh));
        }
        if (e.cat === "skill") for (const x of variantsOf(e)) out.things.push(x);
        // A god, a boss, a patron: what they own (Kitava's Feast) and what they are about
        for (const t of e.tokens) if (t.pos === "p" && !t.derived && !t.loose) out.things.push(...(thingsOwnedBy.get(t.w.toLowerCase()) || []));
        if (["god", "boss", "class"].includes(e.cat)) for (const t of e.themes) out.things.push(...(THEMES.WORDS[t] || []).filter(w => w.length <= 9 && !NOT_ALONE(w.toLowerCase()) && !fullNames.has(w.toLowerCase())).slice(0, 14));
        for (const u of dropIndex.get(gameNow + "|" + said.split(",")[0].replace(/^the /, "")) || []) { const w = u.split(/[\s-]+/).map(x => cap(lettersOnly(x))).join(""); if (w.length <= 13 && fresh(w)) out.things.push(w); }
        if (["boss", "god"].includes(e.cat)) for (const t of loreOf(e)) if (t.I.length <= 13 && fresh(t.I)) out.things.push(t.I);      // Hyrri: Widowhail
        for (const w of [...(keysOf.get(said) || []), opens.get(said)]) if (w && w.length <= 13 && fresh(w)) out.things.push(w, w);
      }
      for (const k of Object.keys(out)) out[k] = [...new Set(out[k])];
      return out;
    }
    // Divination cards and flavour text: The Doctor -> Headhunter, Hyrri -> Widowhail. Both ends know about each other
    const joined = n => n.replace(/^The /, "").split(/[\s-]+/).map(x => cap(lettersOnly(x))).join("");
    const COUNT_WORDS = ["", "", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve"];
    const cardTies = new Map(), loreTies = new Map(), tieTo = (m, k, v) => { k = k.toLowerCase(); (m.get(k) || m.set(k, []).get(k)).push(v); };
    yield;
    for (const row of ((typeof window !== "undefined" && window.NOE_CARDS) || "").split(";")) {
      const m = /^(.+)=([^*]+)(?:\*(\d+))?$/.exec(row);
      if (!m) continue;
      const t = { card: m[1], C: joined(m[1]), the: /^The /.test(m[1]) ? "The" : "", one: /^The [A-Z][a-z]+[^sy]$/.test(m[1]), R: joined(m[2]), n: Number(m[3] || 1) };
      tieTo(cardTies, m[1], t);
      const e = entries.find(x => x.name === m[2] && x.cat !== "card");
      if (e && e.cat !== "currency") tieTo(cardTies, m[2], t);
    }
    yield;
    for (const row of ((typeof window !== "undefined" && window.NOE_LORE) || "").split(";")) {
      const [item, who] = row.split("=");
      if (who) for (const p of who.split(",")) { tieTo(loreTies, item, { I: joined(item), P: p }); tieTo(loreTies, p, { I: joined(item), P: p }); }
    }
    // What a unique is known for: Kaom's Heart -> NoSocketsJustLife, Headhunter -> SixtySecondsOfGlory
    const modLines = new Map();
    yield;
    for (const row of ((typeof window !== "undefined" && window.NOE_MODS) || "").split("\n")) {
      const m = /^([12b]) (.+?): (.*)$/.exec(row);
      if (!m) continue;
      const [jokes, grand = ""] = m[3].split("|").map(x => x.trim().split(" ").filter(Boolean));
      tieTo(modLines, m[2], { game: m[1], jokes, grand: grand || [] });
    }
    function modTale(game, recent, e) {
      const rows = e.cat === "unique" ? (modLines.get(e.name.toLowerCase()) || []).filter(r => r.game === "b" || r.game === game) : [];
      const all = rows.flatMap(r => (curTone === "epic" ? r.grand : curTone === "silly" ? r.jokes : r.jokes.concat(r.grand))), ok = all.filter(x => !recent.has(x.toLowerCase()));
      if (!ok.length || dice() * 8 > all.length) return null;       // two lines wear out faster than eight
      const name = pick(ok);
      return { name, template: "told-mod", pattern: null, parts: [{ word: name, source: { id: e.id, name: e.name, cat: e.cat } }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    // What the PoE2 classes say about who they meet: Huntress on Count Geonor -> HeHowledLikeAWolf
    const reactTo = new Map(), reactBy = new Map();
    yield;
    for (const row of ((typeof window !== "undefined" && window.NOE_REACTS) || "").split("\n")) {
      const i = row.indexOf(": ");
      if (i > 0) for (const part of row.slice(i + 2).split("; ")) {
        const [cls, lines] = part.split("="), r = { who: row.slice(0, i), cls: cls.toLowerCase(), lines: lines.split(" ") };
        tieTo(reactTo, r.who, r); tieTo(reactBy, r.cls, r);
      }
    }
    const SALTY = /Bloody|Shite|Bugger|Arse|Feck|Piss|Bastard|Heh$|Eh$|Ya(?=[A-Z]|$)|Aint|Gotta|Stupid|Idiots|Monkey|Yappin|Uhm?[A-Z]|Ugh|Beak|Lady$|Poor|Cute|Whoa/;      // not Epic's voice
    function reactTale(game, recent, e) {
      if (game !== "2") return null;
      const cls = e && e.cat === "class" ? e.name.toLowerCase() : curClass;
      let rows = e && e.cat !== "class" ? reactTo.get(e.name.toLowerCase()) || [] : reactBy.get(cls) || [];
      if (e && e.cat !== "class" && cls && rows.some(r => r.cls === cls) && dice() < 0.75) rows = rows.filter(r => r.cls === cls);      // the Witch's own words, when it's a Witch
      const all = rows.flatMap(r => r.lines.map(x => ({ x, r }))).filter(o => !recent.has(o.x.toLowerCase()) && !(curTone === "epic" && SALTY.test(o.x)));
      if (!all.length || dice() * 5 > all.length + 1) return null;
      const { x: name, r } = pick(all), src = e || entryCalled(r.who);
      return { name, template: "told-react", pattern: null, parts: [{ word: name, source: src ? { id: src.id, name: src.name, cat: src.cat } : null }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const modItems = () => entries.filter(e => e.cat === "unique" && modLines.has(e.name.toLowerCase()) && (e.game === "b" || e.game === gameNow) && modLines.get(e.name.toLowerCase()).some(r => r.game === "b" || r.game === gameNow));
    // Hyrri Ngamaku and "Garukhan, Queen of the Winds" go by their first names here
    // A tie to something only the other game has is no tie here: names as in the ties, joined, or a person's first word
    let gamesOf = null;
    function tieHere(t) {
      if (!gamesOf) { gamesOf = new Map(); const add = (k, v) => gamesOf.set(k, (gamesOf.get(k) || "") + v); for (const e of entries) if (e.cat !== "quote") { add(joined(e.name), e.game); if (["boss", "god"].includes(e.cat)) add(e.name.replace(/^(?:The|Lady|Lord|King|Queen|Count|General|High Templar) /, "").split(/[ ,]/)[0], e.game); } }
      return [t.I, t.P].every(n => { const v = gamesOf.get(n); return !v || v.includes("b") || v.includes(gameNow); });
    }
    const loreOf = e => loreFor(e).filter(tieHere);
    const loreFor = e => loreTies.get(e.name.toLowerCase()) || (["boss", "god"].includes(e.cat) && !NAMESAKES.test(e.name) && loreTies.get(e.name.replace(/^(?:The|Count|Queen|King|General|High Templar) /, "").split(/[ ,]/)[0].toLowerCase())) || [];
    function itemTale(game, recent, e) {
      const cards = game === "1" && e.game !== "2" ? cardTies.get(e.name.toLowerCase()) || [] : [], lore = curTone === "silly" ? [] : loreOf(e);
      if (!cards.length && !lore.length) return null;
      const t = pick(cards.length && lore.length ? (dice() < 0.6 ? cards : lore) : cards.length ? cards : lore);
      let tales;
      if (t.P) tales = [`${t.I}Remembers${t.P}`, `${t.P}SpokeOf${t.I}`, `${t.I}And${t.P}`, `${t.P}Knew${t.I}`];
      else {
        const { C, the, n } = t, plural = /[^su]s$/.test(C), v = w => (plural ? w : w + "s"), R = t.R.includes(C) ? "" : t.R, one = !plural && !/^(?:No|One|An?|The|Last)(?=[A-Z])/.test(C), many = t.one && n > 2 && n < 13;
        tales = curTone === "epic" ? (R ? [`${the}${C}Promised${R}`, `${R}From${the}${C}`, `${the}${C}${v("Bring")}${R}`, `${R}Awaits${the}${C}`] : [])
          : [...(R ? [`${C}For${R}`, `${C}Became${R}`, `${C}${v("Owe")}Me${R}`] : []), `WaitingOn${the}${C}`, ...(n > 1 && one ? [`One${C}Short`] : []), ...(many ? [`${COUNT_WORDS[n - 1]}${C}sOneToGo`, `${COUNT_WORDS[n]}${C}sLater`] : [])];
        if (curTone === "silly") tales.push(`Vendored${the}${C}`, `SoldMy${C}`, `${C}DidntDrop`, many ? `Still${COUNT_WORDS[n - 1]}${C}sShort` : `No${C}ForMe`);
      }
      const word = t.P && !tales[0].includes(joined(e.name)) ? t.P : joined(e.name), ok = tales.filter(x => x.length <= MAX_LEN && x.includes(word) && !recent.has(x.toLowerCase()));
      if (!ok.length || dice() * 10 > ok.length * (cards.length + lore.length)) return null;       // Kitava has one such item, and two names from it
      const name = pick(ok);
      return { name, template: "told-item", pattern: null, parts: [{ word, source: { id: e.id, name: e.name, cat: e.cat } }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const thingsOwnedBy = new Map();
    yield;
    for (const e of entries) if (e.cat !== "quote" && e.cat !== "mtx") {
      const m = /^(\S+?)'s? ([A-Z][a-z]{2,9})$/.exec(e.name);
      if (m && !HEAD_BAD(m[2].toLowerCase())) { const k = m[1].toLowerCase(); if (!thingsOwnedBy.has(k)) thingsOwnedBy.set(k, []); thingsOwnedBy.get(k).push(m[2]); }
    }
    // Cyclone of Tumult -> Tumult
    const variantWords = new Map();
    yield;
    for (const e of entries) if (e.cat === "skill") { const m = /^(.+) of (?:the )?([A-Z][a-z]{3,10})$/.exec(e.name); if (m) (variantWords.get(m[1]) || variantWords.set(m[1], []).get(m[1])).push(m[2]); }
    const variantsOf = e => variantWords.get(e.name) || [];
