    /* The mood a thing's mods give a name: Blistering Bond has fire, fire resistance and life, so flames, burning, a salamander, a newt, crimson.
       The elements count most, then life and the other pools; what half of all items have (physical, attack speed) counts least. */
    const MOOD_OF = { F: "fire", f: "fire", C: "cold", c: "cold", L: "lightning", l: "lightning", X: "chaos", x: "chaos", P: "physical", H: "life", M: "mana", E: "energy shield", A: "armour", V: "evasion", N: "minion", U: "curse", h: "blood", R: "wealth", W: "speed", T: "speed" };
    const MOOD_WEIGHT = { F: 6, f: 5, C: 6, c: 5, L: 6, l: 5, X: 6, x: 4, H: 4, M: 3, E: 3, N: 3, U: 2, h: 2, R: 2 }, MOOD_THEME = { fire: 1, cold: 1, lightning: 1, chaos: 1 };
    const MOOD_HUES = { red: "Crimson Scarlet Ruby Vermilion Cardinal", green: "Emerald Viridian Verdant Mossy Jade", blue: "Azure Sapphire Cobalt Cerulean", orange: "Copper Rusted Tangerine Saffron", yellow: "Topaz Lemon Sulphur Amber", pink: "Rosy Coral Blushing Magenta", purple: "Violet Amethyst Indigo Lilac", black: "Obsidian Onyx Ebon Inky", white: "Ivory Pale Alabaster Pearly", grey: "Ashen Slate Smoky Leaden", brown: "Umber Chestnut Russet Tawny", teal: "Turquoise Cyan Aquamarine", silver: "Silvered Argent Moonlit", golden: "Gilded Amber Honeyed", jade: "Emerald Viridian Verdant", fire: "Crimson Scarlet Ruby Vermilion Red Bloodred", life: "Crimson Red Ruby Scarlet", blood: "Crimson Red Scarlet", cold: "Azure Cerulean Sapphire Blue Pale White", mana: "Azure Cobalt Sapphire Blue", lightning: "Golden Amber Topaz Yellow", chaos: "Violet Amethyst Purple", evasion: "Emerald Viridian Green", "energy shield": "Sapphire Silver", wealth: "Golden Gilded" };
    const MOOD_MORE = { life: "Vitality Vigour Heartbeat Pulse Lifeblood Breath", fire: "Salamander Drake Phoenix Kiln Magma Volcano", cold: "Yeti Mammoth Glacier Penguin Walrus", lightning: "Thunderhead Squall Maelstrom Tempest" };
    const MOODLESS = new Set(["concept", "mechanic", "own", "meta", "build", "quote", "class", "league", "expansion", "god", "boss", "mtx", "skill", "support"]);
    // Too far from the mod to be told where they come from: evasion is not a flicker, nor lightning a current
    const MOOD_FAR = new Set("Flicker Flickering Dancing Dance Shadow Ghost Smoke Current Surge Flash Disorder Mayhem Pandemonium Anarchy Havoc Turmoil Unravelling Malice Counting Fleeing Courier Dash Momentum Bloom Birth Thinking Mind Font Channelling Bubble Fading Dented Clanking Rusting Shell Counted Struck Striking".split(" "));
    const moods = new Map();
    function moodOf(idea) {
      if (moods.has(idea)) return moods.get(idea);
      const e = entries.find(x => (x.cat === "concept" || x.cat === "mechanic") && x.name.toLowerCase() === idea), b = e && broadOf(e), act = e && activeOf(e), ok = w => /^[A-Z][a-z]{2,11}$/.test(w);
      const m = { src: e, n: [...new Set([...(e && MOOD_THEME[idea] ? [cap(lettersOnly(e.name))] : []), ...(b ? b.things : []), ...(MOOD_MORE[idea] || "").split(" ")])].filter(ok).filter(w => !MOOD_FAR.has(w)), who: (b ? b.who : []).filter(ok).filter(w => !MOOD_FAR.has(w)), jokes: b ? b.jokes : [], a: act ? act.ing.concat(act.ed).filter(ok).filter(w => !MOOD_FAR.has(w)) : [], hues: (MOOD_HUES[idea] || "").split(" ").filter(Boolean) };
      moods.set(idea, m);
      return m;
    }
    /* Everything around a pick, in groups: what it is famous for, the pieces of its name (Mageblood: a mage, blood), what its mods do, its ideas.
       A name takes from one group or joins two, so WizardOfGore and AlchemistAndVein are both Mageblood. */
    const synOf = new Map(), synAdj = new Map();
    yield;
    for (const row of ((typeof window !== "undefined" && window.NOE_PIECES) || "").split("|").filter(Boolean)) { const l = row.split(" "); if (!synOf.has(l[0])) synOf.set(l[0], l.slice(1)); }
    yield;
    for (const row of ((typeof window !== "undefined" && window.NOE_PIECES_A) || "").split("|").filter(Boolean)) { const l = row.split(" "); synAdj.set(l[0], l.slice(1)); }
    const signWords = new Map(((typeof window !== "undefined" && window.NOE_SIGN_WORDS) || "").split("|").filter(Boolean).map(r => { const i = r.indexOf(":"), [n, a, j] = r.slice(i + 1).split("/").map(x => x.trim().split(" ").filter(Boolean)); return [r.slice(0, i), { n, a: a || [], jokes: j || [], who: [], hues: [] }]; }));
    const rowsOf = k => ((typeof window !== "undefined" && window[k]) || "").split(";").filter(Boolean).map(r => [r.slice(0, r.indexOf(":")), r.slice(r.indexOf(":") + 1)]);
    const signsOf = new Map();
    yield;
    for (const [k, l] of rowsOf("NOE_SIGNS")) for (const n of l.split(",")) signsOf.set(k[0] + "|" + n, k.slice(2) === "0" ? [] : k.slice(2).split("+"));
    // Atlas passives by their mods: Yield Upon Yield is about ore, so it belongs with Settlers of Kalguur and Kingsmarch
    // Each game has its own atlas, so what is kept is by game and thing
    const atlasOf = new Map(), atlasIds = new Set(), readTies = k => new Map(((typeof window !== "undefined" && window[k]) || "").split("|").filter(Boolean).map(r => { const [k, leagues, names] = r.split(":"); return [k, { leagues: leagues.split(",").filter(Boolean), names: names.split(" ").filter(Boolean).map(n => n.replace(/_/g, " ")) }]; })), atlasTies = { 1: readTies("NOE_ATLAS_TIES"), 2: readTies("NOE_ATLAS_TIES2") };
    for (const [v, k] of [["1", "NOE_ATLAS"], ["2", "NOE_ATLAS2"]]) {
      const rows = ((typeof window !== "undefined" && window[k]) || "").split("|").filter(Boolean).map(r => r.split("/")), mechs = new Map(entries.filter(e => e.cat === "mechanic" && (e.game === "b" || e.game === v)).map(e => [e.name, e]));
      for (const [name, signs, near] of rows) {
        const e = mechs.get(name); if (!e) continue;
        const l = signs.split("+").filter(Boolean), lead = l.map(k => atlasTies[v].get(k)).find(t => t && t.leagues.length), first = !atlasIds.has(e.id);
        atlasIds.add(e.id);
        atlasOf.set(v + "|" + e.id, { e, signs: l, near: near.split(".").filter(Boolean).map(i => mechs.get(rows[parseInt(i, 36)][0])).filter(Boolean) });
        if (!/Atlas passive/.test(e.desc || "")) e.desc = e.desc ? "Atlas passive, " + e.desc : "Atlas passive";
        if (first && lead && !e.desc.includes(lead.leagues[0])) e.desc += ", " + lead.leagues[0];
      }
    }
    const signsFor = (e, v) => (atlasIds.has(e.id) ? (atlasOf.get(v + "|" + e.id) || { signs: [] }).signs : e.cat === "unique" ? signsOf.get(v + "|" + e.name) || signsOf.get((v === "1" ? "2" : "1") + "|" + e.name) || [] : []);
    const PIECE_DULL = /^(?:The|Of|And|For|From|With|Replica|Greater|Lesser|Perfect|Deafening|Shrieking|Screaming|Wailing|Weeping|Muttering|Whispering|Support|Beyond|Under|Over|Into|One|Two|Three|His|Her|All|Core|Shot|General|Self)$/;
    const SET_PHRASE = /^(?:Close Your Eyes|Orb of Refusing|Path of Nerfs|Spork Totems)$/;      // jokes only as they are said: not YourPupil, SphereOfRefusing, RoadOfNerfs or IdolBeneathEffigy
    const single = w => w.replace(/([^su])s$/, "$1");
    // Mage and Blood for Mageblood, Head and Hunter for Headhunter: both halves have to be words of their own
    const known = w => synOf.has(w) || synAdj.has(w) || THEMES.themesOfWord(w).length > 0;
    function piecesOf(name) {
      const out = [];
      for (const w of name.replace(/['’]s?\b/g, "").split(/[^A-Za-z]+/).filter(x => /^[A-Z][a-z]{2,}$/.test(x) && !PIECE_DULL.test(x))) {
        if (synOf.has(w) || synAdj.has(w) || w.length < 7) { out.push(w); continue; }
        let cut = null;
        for (let i = 3; i <= w.length - 3 && !cut; i++) for (const mid of [0, 1]) { const a = w.slice(0, i), b = cap(w.slice(i + mid)); if ((!mid || w[i] === "s") && b.length > 2 && known(a) && (synOf.has(b) || synAdj.has(b))) { cut = [a, b]; break; } }
        out.push(...(cut || [w]));
      }
      return out;
    }
    const okWord = w => /^[A-Z][a-z]{2,11}$/.test(w);
    // What a piece can become, itself included when it was only half a word
    function pieceWords(p) {
      const adj = synAdj.get(p), l = synOf.get(p) || synOf.get(single(p));
      if (adj) return { n: [], a: adj };
      if (l) return { n: l.filter(okWord), a: [] };
      const th = THEMES.themesOfWord(p).filter(t => THEMES.WORDS[t]), c = THEMES.conceptsOfText(p).flatMap(k => (THEMES.conceptWords(k) || [[]])[0]);
      const made = (b => (b && !/^(?:human|noble)$/.test(b.kind) ? b : null))(THEMES.bodyOf(p, "beast")), has = made && new Set(made.parts);      // an ape has fists and no antlers. A fisherman has knees, but they say nothing about him
      return { n: [...new Set(th.flatMap(t => THEMES.WORDS[t].slice(0, 8)).filter(w => !has || has.has(w) || !THEMES.BEASTLY.has(w)).concat(c, has ? made.parts : []))].filter(w => okWord(w) && w !== p), a: [] };
    }
    const GROUPLESS = new Set(["own", "quote", "class", "expansion", "mtx"]), NAMED_ONLY = new Set(["league", "build", "meta"]), NAMELESS = new Set(["concept", "ailment"]);
    // For names that say nothing by themselves, what sort of thing it is: Saresh is a boss, Qimah somewhere to go
    const MET = new Set(PEOPLE.neverFought.split(";"));
    const KIND_WORDS = {
      met: "Story Rumour Gossip Favour Errand Bargain Greeting Stranger Traveller / Friendly Familiar Talkative / SkippedTheDialogue", boss: "Tyrant Nemesis Throne Slayer Conqueror Arena Reckoning Downfall / Dreaded Feared Unbeaten / WipeSimulator OneShotAgain SixPortalsLater", god: "Shrine Altar Pantheon Worship Prayer Devotee Temple Pilgrim / Worshipped Praised Exalted / PantheonSwap",
      place: "Cartographer Waystone Wayfarer Explorer Outpost Trail Frontier Portal / Uncharted Explored Distant / LostAgain WrongPortal BadLayout", card: "Dealer Gambler Ace Joker Shuffle Tarot Deck Oracle / Dealt Shuffled Stacked / FullSetWhen OneCardShort", quest: "Errand Journal Courier Wanderer Objective Bounty Favour Pilgrim / Unfinished Abandoned Fulfilled / SkippedTheDialogue OptionalAnyway ForgotTheReward",
      writing: "Scribe Ink Quill Parchment Page Chronicler Reader Script Scroll / Written Inscribed Unread Torn Faded Sealed / NobodyReadsTheLore DearDiary SkimmedTheLetter",
      base: "Armourer Armoury Forge Whetstone Workbench Blacksmith / Forged Tempered Polished / WhiteItem VendorTrash", mechitem: "Collector Barter Bargain Pouch Trinket Peddler / Traded Bartered Hoarded / StashTabFull", currency: "Merchant Barter Bargain Purse Broker Hoard / Traded Spent Hoarded / StillBroke",
      support: "Socket Linkage Gemcutter Facet Jeweller / Linked Socketed Faceted / FiveLinkForever", notable: "Doctrine Talent Discipline Mastery Lesson / Learned Trained Practiced / OneMorePoint", keystone: "Doctrine Dogma Principle Mastery Creed / Sworn Unbending Absolute / ReadTheKeystone",
      mechanic: "Theory Method Secret Lesson Tactic Rule / Studied Mastered Learned / ReadTheWiki", wish: "Djinn Lamp Star Fountain Mirage Desire Granting / Granted Wished Promised / CarefulWhatYouWish", unique: "Heirloom Relic Treasure Legend Collector / Fabled Storied Priceless / OnePoeNinjaTab", league: "Season Voyage Expedition Challenge Reset / Fresh Seasonal Untested / LeagueStart", build: "Recipe Blueprint Theory Method Gameplan / Tested Theorised Optimised / BuildGuide"
    };
    const kindGroup = new Map(Object.entries(KIND_WORDS).map(([k, v]) => { const [n, a, jokes] = v.split("/").map(x => x.trim().split(" ")); return [k, { n, a, jokes }]; }));
    const spareWords = new Map(((typeof window !== "undefined" && window.NOE_ODD) || "").split(";").filter(Boolean).map(r => { const [w, th, pos] = r.split("="), x = entries.find(e => e.name === w && e.cat === "mechanic"); return [w, { themes: th.split(","), pos, game: x ? x.game : "b" }]; }));
    const tintWords = name => { const ws = name.split(/[\s-]+/); return ws.concat(piecesOf(name).filter(p => ws.some(w => w.startsWith(p)))); };      // Bluetongue is blue; Charred is not red
    const dropsIn = game => ((typeof window !== "undefined" && window.NOE_DROPS_IN) || {})[game] || {};      // Svalinn: Olroth in PoE2, The Black Knight in PoE1
    const dropsElsewhere = (who, item, game) => { const has = v => (dropsIn(v)[who] || []).includes(item); return !has(game) && has(game === "1" ? "2" : "1"); };
    const groupSeen = new Map();
    /* One item picked: its name, its mods and its flavour text take turns, a third of the names each. The turn holds while one name is made,
       and all that asks for a word of the item (mixNoun, thingWord, standIn, the word groups) gets one from there */
    let itemTurn = null;
    const ITEM_TURNS = { name: 0.8, mods: 0.95, flavour: 1.5 }, TURN_NAMED = 0.3, turnUsed = new Map();      // TURN_NAMED: how often the name may come along on the turn of the others
    function takeTurn(opts, game) {
      itemTurn = null;
      const e = (opts.chips || []).length === 1 && !(opts.locks || []).length && byId.get(opts.chips[0]);
      if (!e || e.cat !== "unique") return;
      const l = groupsOf(e, game), much = Object.fromEntries(["mods", "flavour"].map(c => [c, new Set(l.filter(g => g.cell === c).flatMap(g => [...g.n, ...g.a])).size])), cells = ["mods", "flavour"].filter(c => much[c]);
      if (!cells.length) return;
      const cell = pickWeighted(["name", ...cells], c => ITEM_TURNS[c] * (c === "name" ? 1 : Math.min(1, (much[c] + 0.5) / 4)));      // Rivers and Veins are all there is to say of Mageblood's text: two words wear out faster than ten
      const gs = l.filter(g => g.cell === cell), ns = cell === "name" ? [] : gs.filter(g => g.n.some(turnFine)), words = new Set(gs.flatMap(g => [...g.n, ...g.a, ...g.who, ...g.jokes]));
      itemTurn = { id: e.id, cell, ns, words, word: null, named: cell === "name" || Math.random() < TURN_NAMED, own: e.tokens.map(t => t.w).concat(e.full) };
      nextTurnWord();
    }
    const turnFine = w => okWord(w) && w.length <= 11 && !mixBad(w) && !THEMES.NAMES.has(w);
    function nextTurnWord() {      // the words of one item by turns: not the ones just used
      if (!itemTurn || !itemTurn.ns.length) return;
      const ws = pickWeighted(itemTurn.ns, g => g.weight).n.filter(turnFine), used = turnUsed.get(itemTurn.id) || [], fresh = ws.filter(w => !used.slice(-Math.floor(ws.length / 2)).includes(w));
      itemTurn.word = pick(fresh.length ? fresh : ws);
    }
    function turnDone(r) {
      if (!itemTurn || !r) return;
      if (turnUsed.size > 200) turnUsed.clear();
      turnUsed.set(itemTurn.id, (turnUsed.get(itemTurn.id) || []).filter(w => !r.name.includes(w)).concat(r.parts.filter(p => p.source && p.source.id === itemTurn.id).map(p => p.word)).slice(-12));
    }
    const turnOf = e => (itemTurn && itemTurn.cell !== "name" && e && itemTurn.id === e.id ? itemTurn : null);
    // Did the name do what its turn was for?
    const turnKept = r => !itemTurn || (itemTurn.named || !itemTurn.own.some(w => w.length > 1 && !itemTurn.words.has(w) && r.name.includes(w))) && turnShows(r);
    const turnShows = r => r.parts.some(p => p.source && p.source.id === itemTurn.id && (itemTurn.cell === "name" ? itemTurn.own.some(w => (p.whole || p.word).includes(w)) : itemTurn.words.has(p.whole || p.word) || itemTurn.words.has((p.whole || p.word).replace(/s$/, "")))) ||
      itemTurn.cell === "mods" && /^told-(?:mod|trait)$/.test(r.template) || itemTurn.cell === "flavour" && r.tells === itemTurn.id;
    const turnSeenGroups = new Map();
    function groupsOf(e, game) {
      const l = allGroupsOf(e, game), t = turnOf(e);
      if (!t) return l;
      const key = game + "|" + e.id + "|" + t.cell;
      if (!turnSeenGroups.has(key)) { if (turnSeenGroups.size > 400) turnSeenGroups.clear(); turnSeenGroups.set(key, l.map(g => (g.cell === t.cell ? g : { ...g, loud: false, weight: Math.min(g.weight, 10) * 0.08 }))); }
      return turnSeenGroups.get(key);
    }
    const turnKey = e => (turnOf(e) ? "|" + itemTurn.cell : "");
    // The concepts it has to do with (data/concepts.txt, by way of the graph), the narrowest first: { name, words, all: who else, by cat|name, far: how far they are, kind: the creature it is, of: what it is part of }
    let generalAt = null;
    const conceptAt = new Map(), CREATURE = new Set(["monster", "beast", "boss", "god"]);
    function generalOf(e) {
      if (!generalAt) { const T = typeof window !== "undefined" && window.NOE_TIES; if (!T || !T.general) return []; generalAt = new Map(); conceptAt.clear(); const keys = T.names.map(n => n.split("|").slice(0, 2).join("|")); for (const [name, words, l, far, kind, of] of T.general.slice().sort((a, b) => a[3] - b[3])) { const row = { name, words: words.split(" ").filter(okWord), all: l.split(",").filter(Boolean).map(i => keys[i]), far, kind, of }; conceptAt.set(name, row); for (const k of row.all) keepIn(generalAt, k, row); if (!generalAt.has("mechanic|" + name)) generalAt.set("mechanic|" + name, [row]); } }
      return (generalAt.get(e.cat + "|" + e.name) || []).slice(0, 4);
    }
    // Whose make it is, what the land is like, what kind of item it is where its name doesn't say (data/fact-words.txt): { field, value, n, who }
    let factAt = null;
    function factsOf(e, game) {
      if (!factAt) {
        factAt = new Map(); const W = window, words = new Map((W.NOE_FACT_WORDS || "").split("|").filter(Boolean).map(r => { const i = r.indexOf("="), [things, who] = r.slice(i + 1).split("/"), idea = things[0] === "#" && THEMES.conceptWords(things.slice(1)); return [r.slice(0, i), { n: (idea ? idea[0] : things[0] === "@" ? THEMES.WORDS[things.slice(1)].slice(0, 14) : things.split(" ")).filter(okWord), who: (idea ? idea[1] : who ? who.split(" ") : []).filter(okWord) }]; }));
        for (const r of (W.NOE_FACTS || "").split("|").filter(Boolean)) { const i = r.indexOf(":"), [field, cat, g, ...v] = r.slice(0, i).split(" "), value = v.join(" "), m = { field, value, ...words.get(field + " " + value) }; for (const n of r.slice(i + 1).split(";")) keepIn(factAt, g + "|" + cat + "|" + n, m); }
      }
      return factAt.get(game + "|" + e.cat + "|" + e.name.replace(VERSION, "")) || [];
    }
    function allGroupsOf(e, game) {
      if (GROUPLESS.has(e.cat)) return [];
      const key = game + "|" + e.id;
      if (groupSeen.has(key)) return groupSeen.get(key);
      const out = [], put = (kind, weight, m) => { if (m && (m.n.length || (m.a || []).length)) out.push({ kind, weight, n: [], a: [], who: [], hues: [], jokes: [], ...m }); };
      for (const s of signsFor(e, game)) put("sign", s === "legacies" ? 16 : 5, signWords.get(s) && { ...signWords.get(s), sign: s });      // eight things at once: its legacies say it best
      if (e.name === "Low Life") put("sign", 8, signWords.get("lowlife"));
      else if (!NAMELESS.has(e.cat) && !(isTerm(e.cat) && SET_PHRASE.test(e.name))) {
        const ps = piecesOf(e.name).filter(p => e.kind !== "Bloodline" || !/^(?:Blood|Line|Bloodline)$/i.test(p)), halves = ps.filter(p => !new RegExp("\\b" + p + "\\b").test(e.name));
        ps.forEach((p, i) => { const w = pieceWords(p); put("piece", i === ps.length - 1 || halves.length ? 4 : 3, { ...w, n: halves.includes(p) && !synAdj.has(p) ? w.n.concat(p, p) : w.n, at: i }); });
      }
      // A bloodline is what its passives and its motto say, not blood: the Chaos one has priests, a servant and a jest
      if (e.kind === "Bloodline") {
        const its = entries.filter(x => x.cat === "notable" && (x.desc || "").split(", ").includes(e.name)), ws = its.flatMap(x => x.tokens.filter(t => !t.loose && !t.derived && !t.silly && !t.line).map(t => t.w)), said = entries.filter(x => x.cat === "quote" && x.desc === "From " + e.name).flatMap(x => x.name.replace(/ to bear$/, "").split(" ").map(cap)).filter(w => THEMES.themesOfWord(w).length || THEMES.conceptsOfText(w).length);
        const two = l => ({ n: [...new Set(l.filter(w => okWord(w) && !isAdjective(w) && !mixBad(w)))], a: [...new Set(l.filter(w => okWord(w) && isAdjective(w)))] });
        put("passives", 12, two(ws)); put("motto", 6, two(said));
      }
      if (!MOODLESS.has(e.cat)) for (const idea of new Set([...traitsFor(e, game)].map(q => MOOD_OF[q]).filter(Boolean))) put("mood", Math.max(...[...traitsFor(e, game)].filter(q => MOOD_OF[q] === idea).map(q => MOOD_WEIGHT[q] || 1)), moodOf(idea) && { ...moodOf(idea), idea });
      // A thing with many mods is not about each of them: together they count for so much and no more
      const felt = out.filter(g => g.kind === "mood"), top = out.some(g => g.weight > 10) ? 7 : 14, sum = felt.reduce((s, g) => s + g.weight, 0);
      for (const g of felt) { g.main = g.weight > 4; if (sum > top) g.weight *= top / sum; }
      const b = broadOf(e), act = activeOf(e);
      if (b) put("broad", b === broadRows.get("strongbox") && e.name !== "Strongbox" ? 2.5 : 8, {      // a Diviner's Strongbox is a seer's first, a box second
        n: b.things.filter(okWord), who: b.who.filter(okWord), jokes: b.jokes, a: act ? act.ing.concat(act.ed).filter(okWord) : [], hues: (MOOD_HUES[e.name.toLowerCase()] || "").split(" ").filter(Boolean) });
      // What is made of it: the Jade Hatchet, and The Gryphon and Hyrri's Truth on jade
      if (e.name === "Jade") {
        const here = x => x.game === "b" || x.game === game, bases = entries.filter(x => x.cat === "base" && here(x) && x.name.startsWith("Jade ")).map(x => x.name), worn = new Set(((typeof window !== "undefined" && window.NOE_WORN) || "").split(";").filter(r => r[0] === game && bases.includes(r.slice(2).split(":")[0])).flatMap(r => r.split(":")[1].split(",")));
        put("made", 4, { n: bases.map(n => n.slice(5)).filter(okWord) });
        put("made", 4, { n: [...new Set(entries.filter(x => x.cat === "unique" && here(x) && worn.has(x.name)).flatMap(x => x.tokens.filter(t => t.pos === "n" && !t.loose && !t.derived && okWord(t.w)).map(t => t.w)))] });
      }
      const about = generalOf(e).filter(c => c.words.length && !(c.kind && CREATURE.has(e.cat))); const near = about.map((c, i) => 1 / (i + 1)), all1 = near.reduce((s, x) => s + x, 0); about.forEach((c, i) => put("general", 5 * near[i] / all1, { why: c.name.toLowerCase(), n: c.words }));      // the nearest idea first: a fisherman is about fishing before the open road. A creature has its lair already
      const facts = factsOf(e, game); for (const f of facts) put(f.field, 4 / facts.length, { why: f.value, n: f.n, who: f.who });
      const idea = linksIn(e, game).slice(0, 3).map(k => THEMES.conceptWords(k)).filter(Boolean), th = e.themes.filter(t => /^[a-z]/.test(t) && THEMES.WORDS[t]).slice(0, 3);
      if (NAMED_ONLY.has(e.cat)) { if (e.cat !== "meta") put("kind", 4, kindGroup.get(e.cat)); const all = TABLES[e.cat] ? tableGroups(e, game, out) : out; groupSeen.set(key, all); return all; }
      if (!b && idea.length) put("idea", 4, { n: [...new Set(idea.flatMap(x => x[0]))].filter(okWord), who: [...new Set(idea.flatMap(x => x[1]))].filter(okWord), jokes: idea.flatMap(x => x[2] || []) });
      if (!b) for (const t of th) put("theme", 3, { ...(MOOD_THEME[t] ? moodOf(t) : { n: THEMES.WORDS[t].slice(0, 14).filter(okWord) }) });
      if (/^Wish for /.test(e.name)) put("kind", 2, kindGroup.get("wish"));
      else if ((!b && !/^Keyword\b/.test(e.desc || "") && out.reduce((s, g) => s + g.n.length + g.a.length, 0) < 6) || e.cat === "god" || e.cat === "boss") put("kind", MET.has(e.name) ? 1.5 : 3, kindGroup.get(MET.has(e.name) ? "met" : e.cat));
      // An odd word of the rules text now and then, where the theme is the same: Corpserot beside the dead, Bloodwell beside blood
      if (!NAMED_ONLY.has(e.cat) && e.desc !== "Colour") { const near = [...spareWords].filter(([w, o]) => !broadRows.has(w.toLowerCase()) && e.name !== w && (o.game === "b" || o.game === game) && o.themes.some(t => e.themes.includes(t))); if (near.length) put("odd", 2.2, { n: near.filter(([, o]) => o.pos === "n").map(x => x[0]), a: near.filter(([, o]) => o.pos === "a").map(x => x[0]) }); }
      if (groupSeen.size > 400) groupSeen.clear();
      // What it is made of: a crab's pincers, a skeleton's ribs. A crab has no pelt, whatever other beasts have
      const body = ["monster", "beast", "boss", "god"].includes(e.cat) && !MET.has(e.name) && THEMES.bodyOf(e.name, e.cat);
      if (body) { const has = new Set(body.parts); for (const g of out) g.n = g.n.filter(w => has.has(w) || !THEMES.BEASTLY.has(w) || e.name.includes(w)); put("body", 5, { why: "body", n: body.parts.filter(okWord) }); if (!TABLES[e.cat] && THEMES.LAIRS[body.kind]) put("lair", 5, { why: "lair", n: THEMES.LAIRS[body.kind].filter(okWord) }); }
      const all = (e.cat === "unique" ? uniqueGroups(e, game, out) : TABLES[e.cat] ? tableGroups(e, game, out) : out).filter(g => g.n.length || g.a.length || g.who.length || g.hues.length || g.jokes.length);
      if (body && /^(?:human|noble)$/.test(body.kind)) for (const g of all) if (g.cell === "body") g.weight *= 0.4;      // everyone has a heart and a hand: it says less about them
      groupSeen.set(key, all);
      return all;
    }
    /* A unique's words, most telling first. With only this item picked, its name, mods and flavour text show equally often: see ITEM_TURNS
         its name | what it is about and who it belongs with
         what its mods do | its flavour text | the skills it grants or changes
         its base | what kind of item | attributes | colours
         who drops it */
    const UNIQUE_CELLS = { name: 24, about: 17, mods: 13, flavour: 11, skill: 9, base: 8, kind: 4.5, attribute: 2.5, colour: 2.5, other: 5 };
    const SLOT_WORDS = "belt ring amulet gloves boots helmet shield quiver jewel sword axe mace bow staff quarterstaff wand dagger claw sceptre spear crossbow flail talisman focus".split(" "), SLOTS = /^(?:belt|ring|amulet|gloves|boots|helmet|shield|quiver|jewel|sword|axe|mace|bow|staff|quarterstaff|wand|dagger|claw|sceptre|spear|crossbow|flail|talisman|focus)$/, saysOf = new Map();
    function uniqueGroups(e, game, felt) {
      if (!saysOf.size) { saysOf.set("", null); for (const row of ((typeof window !== "undefined" && window.NOE_SAYS) || "").split(";")) { const [k, words, skills] = row.split("|"); if (skills !== undefined) saysOf.set(k[0] + "|" + k.slice(2), { words: words.split(",").filter(Boolean), skills: skills.split(",").filter(Boolean) }); } }
      const out = [], here = x => x.game === "b" || x.game === game, fine = w => okWord(w) && w.length <= 10 && !mixBad(w) && !NODE_DULL.test(w) && !PASSIVE_DULL.test(w) && !BASE_DULL.test(w), put = (cell, m, weight, kind) => { const g = { n: [], a: [], who: [], hues: [], jokes: [], ...m }; if (g.n.length || g.a.length || g.who.length) out.push({ ...g, kind: kind || cell, cell, weight: weight || 1 }); };
      const words = l => ({ n: [...new Set(l.filter(w => !isAdjective(w) && fine(w)))], a: [...new Set(l.filter(w => isAdjective(w) && okWord(w) && !PASSIVE_DULL.test(w) && !BASE_DULL.test(w) && !NODE_DULL.test(w) && !STATS.test(w)))] }), hues = [];
      for (const g of felt) {
        if (g.kind === "mood" && g.hues.length) hues.push(...g.hues.map(w => [w, g.weight]));
        const cell = g.kind === "piece" ? "name" : /^(?:theme|general)$/.test(g.kind) ? "about" : g.kind === "kind" ? "kind" : "mods";
        if (g.kind !== "idea") put(cell, { ...g, hues: [] }, g.weight, g.kind);
      }
      // what its own words and mods touch on: the kind of item apart from what it does
      for (const k of linksIn(e, game).slice(0, 5)) { const x = THEMES.conceptWords(k); if (x) put(SLOTS.test(k) ? "kind" : "mods", { why: k, n: x[0].filter(okWord), who: x[1].filter(okWord), jokes: x[2] || [] }, SLOTS.test(k) ? 1 : 3, "idea"); }
      const said = saysOf.get(game + "|" + e.name) || saysOf.get((game === "1" ? "2" : "1") + "|" + e.name) || { words: [], skills: [] }, own = new Set(piecesOf(e.name).map(p => p.toLowerCase()));
      put("flavour", { why: "flavour text", ...words(said.words.filter(w => !own.has(w.toLowerCase()))) });
      for (const x of entries) if (x.cat === "skill" && here(x) && said.skills.includes(x.name)) put("skill", { why: x.name, ...words(x.tokens.filter(t => !t.loose && !t.derived && !t.silly && t.pos !== "p").map(t => t.w)) });
      const bases = wornOn.get(game + "|" + e.name) || [], base = bases[bases.length - 1], attr = base && baseAttr.get(game + "|" + base) || "";
      if (base) put("base", { why: base, ...words(base.split(/[\s-]+/).filter(w => !SLOTS.test(w.toLowerCase()) && !COLOUR_WORD.test(w))) });
      for (const a of attr) if (BRANCHES[a]) put("attribute", { why: cap(BRANCHES[a].name), n: BRANCHES[a].words.split(" ").filter(w => w !== "Arrow") });
      const named = ownShades(tintWords(e.name)), tint = named.length ? named : ownShades((base || "").split(/[\s-]+/));
      if (tint.length) put(named.length ? "name" : "base", { why: "colours", a: tint }, named.length ? 3.5 : 1, "tint");
      const shade = [...new Set(hues.sort((p, q) => q[1] - p[1]).slice(0, 6).map(h => h[0]).concat(coloursOf(attr)))];
      put("colour", { why: "colours", a: shade.filter(w => !tint.includes(w)) });
      for (const [who, list] of Object.entries(dropsIn(game))) if (list.includes(e.name)) put("other", { why: who, ...words(who.replace(/^The /, "").split(/[\s,-]+/).filter(w => !THEMES.NAMES.has(w))) });
      const sum = {};
      for (const g of out) sum[g.cell] = (sum[g.cell] || 0) + g.weight;
      const loud = felt.some(g => g.weight > 10);      // eight legacies at once: the mods are what it is
      for (const g of out) { g.loud = loud && g.kind === "sign"; g.weight = UNIQUE_CELLS[g.cell] * (loud && g.cell === "mods" ? 1.5 : tint.length && g.cell === "colour" ? 0.35 : 1) * g.weight / sum[g.cell] / 5; }
      return out;
    }
    /* The other kinds, each with its own rows, most telling first. The first two cells of each are what it is; the last ones are seasoning */
    const GEAR_CELLS = { name: 23, does: 18, maker: 28, related: 18, other: 8 }, PASSIVE_CELLS = { name: 23, about: 17, does: 18, ascendancy: 13, near: 18, attribute: 4, colour: 3 }, FOE_CELLS = { name: 21, about: 18, body: 14, lines: 15, allies: 12, area: 9, drops: 8, other: 3 };
    const TABLES = {
      skill: { name: 22, does: 18, damage: 17, users: 13, weapon: 10, support: 9, attribute: 4, colour: 3 }, support: { name: 21, does: 19, fits: 30, attribute: 9, colour: 7, other: 7 },
      boss: FOE_CELLS, god: FOE_CELLS, notable: PASSIVE_CELLS, keystone: PASSIVE_CELLS,
      base: { name: 22, material: 13, maker: 9, kind: 14, uniques: 24, attribute: 7, defence: 10, colour: 5 }, currency: GEAR_CELLS, socket: GEAR_CELLS, mechitem: GEAR_CELLS,
      league: { name: 22, about: 18, people: 30, mechanics: 10, rewards: 9, area: 8 }
    };
    // where the word groups every thing already has belong
    const CELL_FOR = { skill: { piece: "name", theme: "does", general: "does" }, support: { piece: "name", theme: "does", general: "does", kind: "other" }, boss: { piece: "name", theme: "about", general: "about", people: "about", kind: "other", body: "body" }, notable: { piece: "name", theme: "about", general: "about", mood: "does" },
      base: { piece: "name", theme: "material", general: "material", people: "maker", sort: "kind" }, currency: { piece: "name", theme: "does", general: "does", mood: "does", kind: "other" }, league: { piece: "name", kind: "about", general: "about" } };
    Object.assign(CELL_FOR, { god: CELL_FOR.boss, keystone: CELL_FOR.notable, socket: CELL_FOR.currency, mechitem: CELL_FOR.currency });
    const DAMAGE = new Set(["fire", "cold", "lightning", "chaos", "physical", "poison", "blood"]), MATERIALS = [[/leather|hide|pelt|skin|fur|buckskin|suede/i, "Hide Sinew Pelt Tannery Rawhide Stitch Fur Hoof"], [/silk|cloth|linen|satin|wool|cotton|velvet|robe|garb|woven|sash/i, "Silk Thread Velvet Loom Weave Needle Tapestry Hem"], [/bone|skull|ivory|horn|tusk|fang|antler/i, "Bone Ivory Horn Marrow Skull Tusk Rib Antler"],
      [/gold|brass|bronze|copper|silver|gilt/i, "Bronze Copper Silver Ore Ingot Smelter Vein Nugget"], [/wood|oak|driftwood|bark|branch|ash|yew|bow$|staff$|wand$|quarterstaff$/i, "Timber Bark Splinter Grain Root Sapling Oak Heartwood"], [/amber|amethyst|sapphire|ruby|topaz|opal|diamond|moonstone|jade|coral|crystal|prismatic|jewel/i, "Crystal Gemstone Facet Prism Lustre Geode Quartz Shard"], [/iron|steel|chain|mail|plate|ring|sword|axe|mace|blade|maul|claw|dagger/i, "Steel Iron Rivet Alloy Ingot Temper Rust Slag"]];
    let tagged = null, madeOn = null, ascOf = null;
    const TIED = new Set(["boss", "god", "place", "league", "mechanic", "mechitem", "currency", "socket", "beast", "monster"]);
    function tableGroups(e, game, felt) {
      if (!tagged) {      // looked up once, the first time something is picked
        tagged = new Map(); madeOn = new Map(); ascOf = new Map();
        for (const x of entries) if (TIED.has(x.cat)) for (const t of x.themes) if (t[0] === "@" || t[0] === "#") { if (!tagged.has(t)) tagged.set(t, []); tagged.get(t).push(x); }
        for (const [k, l] of wornOn) for (const b of l) { const key = k[0] + "|" + b; if (!madeOn.has(key)) madeOn.set(key, []); madeOn.get(key).push(k.slice(2)); }
        for (const src of ["NOE_ASC_NODES", "NOE_ASC_HIDDEN"]) for (const [k, l] of Object.entries((typeof window !== "undefined" && window[src]) || {})) for (const n of l) ascOf.set(k[0] + "|" + n, k.slice(2));
      }
      const T = TABLES[e.cat], at = CELL_FOR[e.cat], out = [], here = x => x.game === "b" || x.game === game, own = new Set(piecesOf(e.name).map(p => p.toLowerCase()));
      const fine = w => okWord(w) && w.length > 2 && w.length <= 10 && !own.has(w.toLowerCase()) && !mixBad(w) && !NODE_DULL.test(w) && !PASSIVE_DULL.test(w) && !BASE_DULL.test(w) && !INSET_DULL.test(w);
      const words = l => ({ n: [...new Set(l.filter(w => !isAdjective(w) && fine(w)))], a: [...new Set(l.filter(w => isAdjective(w) && okWord(w) && !own.has(w.toLowerCase()) && !COLOUR_WORD.test(w) && !PASSIVE_DULL.test(w) && !BASE_DULL.test(w) && !NODE_DULL.test(w) && !STATS.test(w)))] });
      const said = x => words(x.tokens.filter(t => !t.loose && !t.derived && !t.silly && !t.line && t.pos !== "p").map(t => t.w));
      const put = (cell, m, weight, kind) => { if (!T[cell] || !m) return; const g = { n: [], a: [], who: [], hues: [], jokes: [], ...m }; if (g.n.length || g.a.length || g.who.length) out.push({ ...g, kind: kind || cell, cell, weight: weight || 1 }); };
      const from = (cell, l, most) => { let k = 0; const had = new Set(), once = w => !had.has(w) && had.add(w); for (const x of l) { if (k >= most) break; const m = said(x); m.n = m.n.filter(once); m.a = m.a.filter(once); if (m.n.length || m.a.length) { put(cell, { why: x.name, ...m }); k++; } } };
      const hues = [], tint = T === FOE_CELLS ? [] : ownShades(tintWords(e.name));
      if (tint.length) put("name", { why: "colours", a: tint }, 3.5, "tint");
      for (const g of felt) {
        if (g.hues.length) hues.push(...g.hues.slice(0, 4));
        if (g.kind !== "idea") put(at[g.kind], { ...g, hues: [] }, g.weight, g.kind);
      }
      for (const k of linksIn(e, game).slice(0, 5)) {
        const x = THEMES.conceptWords(k), m = x && { why: k, n: x[0].filter(okWord), who: x[1].filter(okWord), jokes: x[2] || [] }, slot = SLOTS.test(k);
        if (m) put(e.cat === "skill" ? (slot ? "weapon" : "does") : slot && T.kind ? "kind" : T.does ? "does" : "about", m, 1.5, "idea");
      }
      const attr = e.cat === "base" ? baseAttr.get(game + "|" + e.name.replace(VERSION, "")) || "" : branchOf(e), circles = e.themes.filter(t => t[0] === "@"), tags = circles.length ? circles : e.themes.filter(t => t[0] === "#");
      // Those that share its people or its league: the ones with the most in common first
      const near = cats => [...new Set([...nearRow(e, game, 24, cats).filter(([x, d]) => d < 4 && !x.name.toLowerCase().includes(e.name.toLowerCase())).map(([x]) => x), ...sharing(cats)])], sharing = cats => { const c = new Map(); for (const t of tags) { const l = tagged.get(t) || []; if (l.length < 260) for (const x of l) if (x !== e && cats.includes(x.cat) && here(x) && !x.name.toLowerCase().includes(e.name.toLowerCase())) c.set(x, (c.get(x) || 0) + 10 / (l.length + 5)); } return [...c].sort((p, q) => q[1] - p[1] || !!p[0].extra - !!q[0].extra).map(x => x[0]); };
      const people = (l, most) => [...new Set(l.map(x => (x.tokens.find(t => t.pos === "p" && THEMES.NAMES.has(t.w)) || {}).w).filter(w => w && okWord(w) && !own.has(w.toLowerCase())))].slice(0, most);
      if (e.cat === "skill") {
        for (const t of e.themes.filter(t => DAMAGE.has(t))) { const m = MOOD_THEME[t] ? moodOf(t) : { n: (THEMES.WORDS[t] || []).slice(0, 10).filter(okWord), a: [], who: [] }; put("damage", { ...m, why: t + " damage", idea: "", hues: [] }, 1, "mood"); }
        for (const c of e.classes) { const w = capsuleWords(c, game), n = (THEMES.classThemes(c).flatMap(t => (THEMES.WORDS[t] || []).slice(0, 5))); put("users", { why: cap(c), n: [...new Set(n)].filter(fine).slice(0, 8), a: w.a.filter(x => okWord(x) && !COLOUR_WORD.test(x)).slice(0, 6) }); }
        const tagsOf = new Set(gemTags(e)), score = x => gemTags(x).filter(t => t !== "Support" && tagsOf.has(t)).length + x.links.filter(k => e.links.includes(k)).length * 2;
        from("support", gems.support.filter(x => here(x) && gemFits(e, x)).map(x => [score(x), x]).filter(x => x[0]).sort((p, q) => q[0] - p[0]).map(x => x[1]), 8);
      }
      if (e.cat === "support") {
        const mine = new Set(gemTags(e).filter(t => t !== "Support")), score = x => gemTags(x).filter(t => mine.has(t)).length + x.links.filter(k => e.links.includes(k)).length * 2;
        from("fits", entries.filter(x => x.cat === "skill" && here(x) && !x.extra && gemFits(x, e)).map(x => [score(x), x]).filter(x => x[0]).sort((p, q) => q[0] - p[0]).map(x => x[1]), 10);
      }
      if (T === FOE_CELLS) {
        const lines = (bySpeaker.get(e.name) || bySpeaker.get(e.name.split(",")[0]) || []).filter(here), count = new Map();
        for (const q of lines) for (const w of new Set(q.name.split(/[^A-Za-z]+/).slice(1).map(cap))) if (w.length > 3 && known(w) && fine(w)) count.set(w, (count.get(w) || 0) + 1);
        put("lines", { why: "voice lines", ...words([...count].sort((p, q) => q[1] - p[1]).slice(0, 14).map(x => x[0])) });
        put("allies", { why: "allies and enemies", who: people(near(["boss", "god"]), 8), people: true });
        from("area", near(["place"]), 6);
        for (const [who, l] of Object.entries(dropsIn(game))) if (who === e.name || who.split(",")[0] === e.name) from("drops", entries.filter(x => x.cat === "unique" && l.includes(x.name)), 8);
      }
      if (T === PASSIVE_CELLS) {
        const whose = ascOf.get(game + "|" + e.name);
        if (whose) { const w = capsuleWords(whose, game); put("ascendancy", { why: whose.split(" ").map(x => (x === "of" ? x : cap(x))).join(" "), n: w.n.filter(x => fine(x) && !THEMES.NAMES.has(x)), a: w.a.filter(x => okWord(x) && !COLOUR_WORD.test(x)) }); }
        const next = new Set((nextTo.get(game + "|" + e.name) || []));
        from("near", entries.filter(x => (x.cat === "notable" || x.cat === "keystone") && here(x) && next.has(x.name)), 4);
      }
      if (e.cat === "base") {
        const last = e.name.split(" ").pop().toLowerCase(), slot = [...SLOT_WORDS].find(k => last === k || last === k.replace(/s$/, "")), x = slot && THEMES.conceptWords(slot), stuff = MATERIALS.find(m => m[0].test(e.name)) || (baseKind.get(game + "|" + e.name.replace(VERSION, "")) === "a" ? MATERIALS[{ s: 6, d: 0, i: 1 }[attr[0]] ?? 6] : MATERIALS[6]);
        put("material", { why: "material", n: stuff[1].split(" ").filter(fine) });
        if (x) put("kind", { why: slot, n: x[0].filter(okWord), who: x[1].filter(okWord) });
        const made = new Set(madeOn.get(game + "|" + e.name) || []);
        from("uniques", entries.filter(x => x.cat === "unique" && here(x) && made.has(x.name)), 8);
        for (const a of attr) if (DEFENCES[a]) put("defence", { why: DEFENCES[a][0], n: DEFENCES[a][2].split(" ") });
      }
      if (T === GEAR_CELLS) {
        for (const x of near(["league"]).slice(0, 2)) put("maker", { why: x.name, ...words(piecesOf(x.name).flatMap(p => { const w = pieceWords(p); return [p, ...w.n, ...w.a]; })) });
        put("maker", { why: "maker", who: people(near(["boss", "god"]), 5), people: true }, 0.6);
        const kin = e.name.split(/[^A-Za-z]+/).filter(w => w.length > 3 && !INSET_DULL.test(w) && !/^(?:Orb|Rune|Core|Soul|Essence|Tattoo|Legacy|Scarab|Splinter|Catalyst|Fossil|Lesser|Deafening)$/.test(w));
        const same = entries.filter(x => x !== e && x.cat === e.cat && here(x) && kin.some(w => x.name.includes(w)));
        from("related", same.concat(near([e.cat, "currency", "mechitem"])), 8);
      }
      if (e.cat === "league") {
        const its = cats => nearTo(e, game, 24, cats).filter(x => x !== e), folk = its(["boss", "god"]);
        put("people", { why: "its people", who: people(folk, 8), people: true }, 1.5);
        from("people", folk, 8);
        from("mechanics", its(["mechanic", "monster", "beast"]), 8);
        from("rewards", its(["unique", "viscera", "mechitem", "currency", "socket"]), 8);
        from("area", its(["place"]), 6);
        for (const t of e.themes.filter(t => /^[a-z]/.test(t) && THEMES.WORDS[t]).slice(0, 2)) put("about", { n: THEMES.WORDS[t].slice(0, 12).filter(fine) }, 2, "theme");
      }
      for (const a of attr) if (BRANCHES[a]) put("attribute", { why: cap(BRANCHES[a].name), n: BRANCHES[a].words.split(" ").filter(w => w !== "Arrow") });
      if (PAIRS[attr]) put("attribute", { why: [...attr].map(a => cap(BRANCHES[a].name)).join(" and "), n: PAIRS[attr].split(" ") }, 4);
      put("colour", { why: "colours", a: [...new Set(hues.slice(0, 5).concat(coloursOf(attr)))].filter(w => !tint.includes(w)) });
      const sum = {};
      for (const g of out) sum[g.cell] = (sum[g.cell] || 0) + g.weight;
      for (const g of out) { g.main = false; g.weight = T[g.cell] * (tint.length && g.cell === "colour" ? 0.35 : 1) * g.weight / sum[g.cell] / 5; }
      return out;
    }
