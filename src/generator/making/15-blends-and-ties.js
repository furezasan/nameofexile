    /* Dreadfrost and Skelferno, made straight from the words of the pick, the class or anything in the game: no searching */
    function sidesFor(c) {      // [the word before, the word after]
      const of = e => { const p = { ...knitParts(e, c), e }, t = turnOf(e), l = t ? [...t.words].filter(w => okWord(w) && w.length > 2 && !mixBad(w)) : []; 
        if (l.length) return { ...p, a: [], o: [], w: [], n: l.map(w => ({ w })) };
        for (const { w } of phraseOf(e)) if (w.length > 3 && w.length < 10 && okWord(w) && !mixBad(w)) (isAdjective(w) ? p.a : p.n).push({ w, named: true }, { w, named: true });      // every word of its name gets its turn
        return p;
      };      // an item by its mods or its text: those words only
      if (c.picks) { const l = c.picks.map(of); if (curClass && l.length < 2) l.push(knitClass(c)); return l.length > 1 ? shuffled(l) : Math.random() < 0.4 ? [l[0], l[0]] : (near => (near ? shuffled([l[0], of(near)]) : [l[0], l[0]]))(pick(bondsOf(c.picks[0], c.game).filter(b => b.name && b.x && b.x.themes && b.x !== c.picks[0]).map(b => b.x))); }
      if (curClass) { const p = knitClass(c); return Math.random() < 0.5 ? [p, p] : shuffled([p, of(anyThing(c.game))]); }
      const p = of(anyThing(c.game)); return [p, Math.random() < 0.4 ? p : of(anyThing(c.game))];
    }
    const madeOf = (name, template, pattern, parts, c) => (name.length >= MIN_LEN && name.length <= MAX_LEN && !c.recent.has(name.toLowerCase()) ? { name, template, pattern, parts, variants: variants(name, splitCamel(name), { id: "fused" }) } : null);
    const sourceOf = e => { const x = e && (e.real ? e.real.real || e.real : e); return x ? { id: x.id, name: e.name, cat: e.cat } : null; };
    const inTurn = (l, p) => pickWeighted(l, x => (p.e ? owed(p.e, x.w) : 1));      // the word of a phrase that is due
    function foreTale(c) {
      if (c.picks && (c.picks.length > 1 || /^(?:own|quote|meta|build)$/.test(c.picks[0].cat))) return null;
      const [p] = curClass && !c.picks ? [knitClass(c)] : sidesFor(c), l = [...p.n, ...p.o, ...p.w], x = l.length ? inTurn(l, p) : null;
      if (!x || HUE.test(x.w)) return null;
      const f = pick(c.tone !== "epic" && Math.random() < 0.15 ? FORES_TODAY : FORES), joined = foreJoin(f, x.w), name = joined && (x.name || THEMES.NAMES.has(x.w)) ? f + x.w : joined, src = sourceOf(p.src(x.w)), m = src && Math.random() < 0.6 && /^[A-Z][a-z]{6,}$/.test(x.w) && !/(?:ness|ist)$/.test(x.w) ? blendWords(f, x.w, true) : null;
      if (!m && src && x.w === "Delirium" && Math.random() < 0.6) { const d = deliriumTale(f, null, src, c); if (d) return d; }
      if (m) return madeOf(m.w, "blend", null, [{ word: f, source: null }, { word: m.b, whole: x.w, source: src }], c);      // Protolirium
      return name && src ? madeOf(name, "fore", f + " {" + (PATTERN_SAID[src.cat] || "word") + "}", [{ word: f, source: null }, { word: x.w, source: src }], c) : null;
    }
    /* Straight there, nothing else: ExarchRush, Mavenrush, LabRush, ActSixRush. With nothing picked it is one of the things players do rush */
    const RUSHED = { 1: ("Searing Exarch:Exarch|Eater of Worlds:Eater|The Maven:Maven|The Shaper:Shaper|The Elder:Elder|Sirus:Sirus|Atziri:Atziri|Kitava:Kitava|Cortex:Cortex|Catarina:Catarina|Dominus:Dominus|Merveil:Merveil|Piety:Piety|Malachai:Malachai|Brutus:Brutus|Innocence:Innocence|" +
        "Labyrinth:Lab|Labyrinth:Lab|Labyrinth:Lab|Temple of Atzoatl:Temple|Forbidden Sanctum:Sanctum|The Docks:Docks|Oriath:Oriath|Highgate:Highgate|The Sewers:Sewers|Voidstone:Voidstone|Voidstone:Voidstone|Voidstone:Voidstone").split("|"),
      2: ("Zarokh, the Temporal:Zarokh|The Trialmaster:Trialmaster|Count Geonor:Geonor|Jamanra:Jamanra|Doryani:Doryani|Olroth:Olroth|Atziri, the Fell Serpent:Atziri|Arbiter of Divinity:Arbiter|The Rust King:RustKing|" +
        "Trial of Chaos:Chaos|Trial of the Sekhemas:Sekhemas|Iron Citadel:Citadel|Simulacrum:Simulacrum|Temple of Atziri:Temple|Ogham:Ogham|Utzaal:Utzaal|Clearfell:Clearfell|Kingsmarch:Kingsmarch").split("|") };
    const RUSH_TIMES = "DayOne|HourOne|HourTwo|WeekOne|Midnight|Weekend|Christmas|LeagueStart|Endgame|Campaign|FirstMap|RedMap|LunchBreak|LastMinute".split("|"), ACT_NO = "One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten".split("|");
    const RUSH_CATS = new Set(["boss", "god", "place", "league", "mechanic", "own"]), CLOCK_CATS = new Set([...RUSH_CATS, "unique", "skill"]);
    // {x} is what is rushed, {t} a time in front of it
    const RUSH_FORMS = { mixed: ["{x}Rush:9", "{x}rush:4", "{x}Rusher:1.5", "Rush{x}:1.5", "{t}{x}Rush:1.5", "Rushed{x}:0.7", "The{x}Rush:1", "FirstTo{x}:1.5"],
      silly: ["{x}Rush:5", "{x}rush:3", "{x}Rusher:1", "Failed{x}Rush:1.5", "{x}RushAgain:1.2", "Naked{x}Rush:1.2", "{x}RushOrBust:1.2", "{x}RushGoneWrong:1.2", "Slowest{x}Rush:1.2", "{x}RushNoGear:1", "Accidental{x}Rush:1", "{t}{x}Rush:1.2", "ZeroDps{x}Rush:0.8", "FirstTo{x}:1.5", "LastTo{x}:0.8"] };
    // Against the clock, as speedrunners and people with work tomorrow say it. {n}: a number. Those that open with {x} also take an act: ActSixAnyPercent
    const CLOCK_FORMS = { mixed: ["{x}AnyPercent:2", "{x}Speedrun:2", "{x}WorldFirst:2", "WorldFirst{x}:1.2", "DayOne{x}:1.2", "{n}Minute{x}:1.2", "Sub{n}{x}:1", "{x}ByMidnight:1.2", "{x}BeforeDawn:1.5", "{x}TimeTrial:1.2", "{x}PB:1", "{x}WorldRecord:1", "{x}Marathon:0.7", "{x}OnTheClock:0.7"],
      silly: ["{x}AnyPercent:2", "{x}Speedrun:1", "{x}Glitchless:1", "{x}WRPace:1", "{x}PBOrBust:1", "{x}GoldSplit:0.8", "{x}RunReset:0.8", "{x}BeforeBed:1.2", "{x}BeforeWork:1.2", "{x}AfterWork:1", "{x}PastBedtime:1", "{x}InOneSitting:1", "ThreeAm{x}:1.3", "LastMinute{x}:1.2", "LunchBreak{x}:1.2", "LateFor{x}:1", "OneMore{x}:1", "{n}Minute{x}:1", "{n}Hour{x}:0.8", "{x}LoginQueue:0.5"] };
    // The class in front of a name about something else. plain: only the class itself, for what the name goes on to do (WitchRushedLab)
    function classFirst(c, x, plain) {
      const p = knitClass(c), l = (plain ? p.w : [...p.w, ...p.w, ...p.a, ...p.o]).filter(o => !sameSaid(o.w, x)), o = l.length ? pick(l) : null, from = o && sourceOf(p.src(o.w));
      return from ? { w: o.w, from, said: p.o.includes(o) ? (o.the || "") + ownerForm(o.w) : o.w } : null;
    }
    function rushTale(c) {
      const e = c.e; let x, src = null, time = false;
      if (!RUSH_FORMS[c.tone] || c.picks && !e || e && !CLOCK_CATS.has(e.cat)) return null;
      const me = !e && curClass && Math.random() < 0.3 && classEntry(curAsc && Math.random() < 0.6 ? curAsc : curClass, c.game), clock = me || e && !RUSH_CATS.has(e.cat) || Math.random() < 0.45, form = (clock ? CLOCK_FORMS : RUSH_FORMS)[c.tone];
      if (me) { if (me.full.length > 12) return null; x = me.full; src = { id: me.id, name: me.name, cat: me.cat }; }      // DruidAnyPercent
      else if (e) {
        if (/\brush/i.test(e.name)) return null;
        const w = e.name === "Labyrinth" ? { w: "Lab" } : mixNoun(e);
        if (!w || w.w.length > 12) return null;
        x = w.w; src = { id: e.id, name: e.name, cat: e.cat };
      } else if (Math.random() < 0.5) { time = true; x = clock || Math.random() < 0.6 ? "Act" + pick(ACT_NO.slice(0, c.game === "2" ? 6 : 10)) : pick(RUSH_TIMES); }
      else {
        const [name, w] = pick(RUSHED[c.game]).split(":"), of = entries.find(o => o.name === name && ["boss", "god", "place", "mechanic"].includes(o.cat) && (o.game === "b" || o.game === c.game));
        if (!of) return null;
        x = w; src = { id: of.id, name: of.name, cat: of.cat };
      }
      let whole = null, f = pickWeighted(form.map(s => s.split(":")), s => (time && !/^Act/.test(x) && /^(?:First|Last)To/.test(s[0]) || time && (/\{t\}|The\{|Rushed/.test(s[0]) || clock && !s[0].startsWith("{x}")) || /The\{/.test(s[0]) && (curClass || THEMES.NAMES.has(x) || src && src.cat === "place") || /OneMore|Minute\{|Hour\{|^Sub/.test(s[0]) && isPlural(x) || /\{x\}rush/.test(s[0]) && (time || e && e.cat === "own" || !/^[A-Z][a-z]{2,8}$/.test(x) || /[rs]$/.test(x)) ? 0 : +s[1]))[0];
      const t = /\{t\}/.test(f) ? pick(["DayOne", "HourOne", "Midnight", "Weekend"]) : "", parts = [], say = (word, source) => { if (word) parts.push({ word, source }); };
      let first = "";
      if (curClass && !me) {        // whose rush it is: DruidLabRush
        const front = classFirst(c, x, /^(?:LateFor|Rush(?:ed)?|(?:First|Last)To)\{/.test(f));
        if (!front) return null;
        first = front.said; say(front.w, front.from);
      }
      // There are four Voidstones to get: TwoVoidRush, FirstToThreeVoids
      if (src && src.name === "Voidstone" && Math.random() < 0.45 && !/rush|OneMore|Minute|Hour|Sub/.test(f)) { const n = pick(["One", "Two", "Two", "Three", "Four", "Four"]), last = /\{x\}$/.test(f) && n !== "One"; f = f.replace("{x}", n + "{x}"); x = last ? "Voids" : "Void"; whole = "Voidstone"; }
      const name = first + f.replace("{t}", t).replace("{n}", pick(["Two", "Five", "Six", "Ten", "Twenty"])).replace("{x}", x);
      if (RUDE.test(name)) return null;
      say(x, src);
      if (whole) parts[parts.length - 1].whole = whole;
      return madeOf(name, "rush", null, parts, c);
    }
    /* The same thing, all league long: DelveFarmer, FarmerKitava, FarmerOfTheVaal. Leagues only when picked */
    const FARM_CATS = new Set(["boss", "god", "place", "league", "mechanic", "own", "beast", "monster", "currency", "mechitem", "socket", "unique", "card"]);
    const FARMED = "Strongbox|Shrine|Beast|Catalyst|Tablet|Waystone|Omen|Rune|Lifeforce|Incubator|Relic|Gold|Divine Orb:Divine|Chaos Orb:Chaos|Stacked Deck:StackedDeck|Rogue Exile:RogueExile|Vaal Orb:VaalOrb".split("|").map(s => s.split(":"));
    const FARM_FORMS = { mixed: ["{x}Farmer:7", "Farmer{x}:6", "{x}farmer:2.5", "The{x}Farmer:1.5", "{x}Farm:1", "Farming{x}:1.2", "Old{x}Farmer:1", "{x}Grinder:0.8", "{x}Harvester:1", "FarmerOf{x}:1.2", "{x}TheFarmer:1.5", "{x}Farmhand:0.7", "LastFarmerOf{x}:0.6"],
      silly: ["{x}Farmer:4", "Farmer{x}:4", "{x}farmer:1.5", "Simple{x}Farmer:1.2", "Honest{x}Farmer:1.2", "Retired{x}Farmer:1.2", "Broke{x}Farmer:1.2", "Local{x}Farmer:1", "Organic{x}Farmer:1", "FreeRange{x}:1.2", "GrassFed{x}:1.2", "OldMac{x}:1.2", "StillFarming{x}:1.3", "BornToFarm{x}:1.2",
        "{x}CropsFailed:0.8", "PlantedMy{x}:0.8", "{x}FarmSim:0.8", "{x}FarmerAndy:0.8", "{x}TheFarmer:1.2", "FarmersMarket{x}:0.7", "WillFarm{x}ForDivs:0.8", "{x}Tractor:0.7"] };
    const FARM_SHORT = new Map(THEMES.SHORTS.filter(([w]) => /^(?:Delirium|Expedition|Simulacrum)$/.test(w)));      // DeliFarmer, as players say it: the short form goes in front, never FarmerDeli
    function farmTale(c) {
      const e = c.e, forms = FARM_FORMS[c.tone]; let of = e, x = null;
      if (!forms || c.picks && !e || e && (!FARM_CATS.has(e.cat) || /\bfarm|\bharvester/i.test(e.name))) return null;
      const me = !e && curClass && Math.random() < 0.3 ? classEntry(curAsc && Math.random() < 0.6 ? curAsc : curClass, c.game) : null, here = o => !o.hidden && (o.game === "b" || o.game === c.game);
      if (me) { of = me; x = me.full; }
      else if (!e && Math.random() < 0.6) { const [name, w] = pick(FARMED); x = w || name; of = entries.find(o => ["mechanic", "currency", "mechitem", "socket", "concept", "place"].includes(o.cat) && here(o) && o.name === name); }
      else if (!e) { const [name, w] = pick(RUSHED[c.game]).split(":"); x = w; of = entries.find(o => o.name === name && ["boss", "god", "place", "mechanic"].includes(o.cat) && here(o)); }
      else { const w = e.name === "Labyrinth" ? { w: "Lab" } : mixNoun(e); x = w && w.w; }
      if (!of || !x || x.length > 12) return null;
      const whole = x, short = of.cat !== "own" && Math.random() < 0.65 && FARM_SHORT.get(x); if (short) x = short;
      const who = THEMES.NAMES.has(x) || ["boss", "god", "class"].includes(of.cat);
      const f = pickWeighted(forms.map(s => s.split(":")), s => (short && !/^(?:[A-Z][a-z]+)?\{x\}[Ff]armer$/.test(s[0]) || /^The\{/.test(s[0]) && short && curClass || me && !/^(?:Farmer\{x\}|\{x\}TheFarmer)$/.test(s[0]) || /TheFarmer/.test(s[0]) && (!who || curClass && !me) || /^The\{/.test(s[0]) && (curClass || THEMES.NAMES.has(x)) || /Harvester/.test(s[0]) && /Harvest/.test(x) ||
        /\{x\}farmer/.test(s[0]) && (e && e.cat === "own" || !/^[A-Z][a-z]{2,8}$/.test(x) || /[fs]$/.test(x)) ? 0 : +s[1]))[0];
      const front = curClass && !me ? classFirst(c, x, /^(?:Farming|Still|BornTo|WillFarm|Planted|FarmerOf|LastFarmer|OldMac)/.test(f)) : null;
      if (curClass && !me && !front) return null;
      const name = (front ? front.said : "") + f.replace("{x}", /Of\{x\}$|Farming\{x\}$|ToFarm|WillFarm/.test(f) && !e && FARMED.some(o => (o[1] || o[0]) === x) && !/^(?:Gold|Chaos|Lifeforce)$/.test(x) ? plural(x) : x);
      if (RUDE.test(name)) return null;
      return madeOf(name, "farm", null, [...(front ? [{ word: front.w, source: front.from }] : []), { word: x, ...(short ? { whole } : {}), source: { id: of.id, name: of.name, cat: of.cat } }], c);
    }
    /* What it is all for: DelvingForFossils, BreachingForWombgifts, GrindingForDivs. Each mechanic with what it really drops.
       game | what is picked | what you are doing | the loot */
    const LOOT_OF = ("1|Delve|Delving|Fossils Resonators Azurite;1|Breach|Breaching|Wombgifts Wombgifts Splinters Breachstones Tinks;2|Breach|Breaching|Splinters Breachstones Catalysts Tinks;1|Keepers of the Flame|Breaching|Wombgifts;1|Blight|Blighting|Oils;1|Heist|Heisting|Contracts Blueprints Replicas;" +
      "1|Harvest|Harvesting|Lifeforce;1|Ritual|Ritualing|Vessels;2|Ritual|Ritualing|Omens;1|Legion|Legion|Splinters Emblems Incubators;1|Expedition|Expedition|Logbooks Artifacts;2|Expedition|Expedition|Logbooks Artifacts;1|Delirium|Delirium|Clusters Splinters;2|Delirium|Delirium|Splinters;" +
      "1|Abyss|Abyss|Stygians;2|Abyss|Abyss|Bones;2|Rise of the Abyssal|Abyss|Bones;1|Bestiary|Bestiary|Beasts;1|Betrayal|Betrayal|Scarabs;1|Ultimatum|Ultimatum|Catalysts;1|Harbinger|Harbinger|Shards;1|Metamorph|Metamorph|Catalysts Organs;1|Labyrinth|Labbing|Gems Ascendancy;" +
      "1|Settlers of Kalguur|Settlers|Gold Ore Runes;1|Ancestor|Ancestor|Tattoos Omens;1|Necropolis|Necropolis|Coffins Corpses;1|Affliction|Affliction|Wisps Charms Tinctures;1|Perandus|Perandus|Coins;1|Talisman|Talisman|Talismans;2|Runes of Aldur|Aldur|Runes Verisium;" +
      "2|Trial of Chaos|Chaos|SoulCores;2|Trial of the Sekhemas|Sekhemas|Relics").split(";").map(r => r.split("|"));
    const LOOT_ANY = "Divs Divs Divs Tinks Mirrors Mageblood Exalts Loot Uniques Gold".split(" "), LOOT_ANY_2 = "Divs Divs Divs Tinks Mirrors Exalts Loot Uniques Gold Omens".split(" "), LOOT_DOING = "Grinding Grinding Farming Mapping Bossing Gambling Fishing Leveling".split(" ");
    const LOOT_NAMED = { Divs: "Divine Orb", Tinks: "Tink", Mirrors: "Mirror of Kalandra", Mageblood: "Mageblood", Exalts: "Exalted Orb", Gold: "Gold", Lifeforce: "Lifeforce", Vessels: "Ritual Vessel", Logbooks: "Expedition Logbook", Clusters: "Cluster Jewel", Stygians: "Stygian Vise", Coins: "Exotic Coinage", Contracts: "Heist Contract", Blueprints: "Heist Blueprint", Splinters: "Simulacrum Splinter" };
    const LOOT_FORMS = { mixed: ["{v}For{l}:8", "Still{v}For{l}:1", "{v}OnlyFor{l}:0.7"], silly: ["{v}For{l}:6", "Still{v}For{l}:1.5", "{v}ForNo{l}:1.3", "{v}ForMy{l}:0.7", "{v}For{l}Again:0.7", "{v}For{l}Irl:0.5"] };
    // BreachedWhale: what the mechanic did to them. A whale breaches anyway
    const DONE_BY = { Breach: "Breached", Blight: "Blighted", Heist: "Heisted", Harvest: "Harvested", Delirium: "Delirious", Scourge: "Scourged", Torment: "Tormented", Betrayal: "Betrayed", Affliction: "Afflicted", Domination: "Dominated", Ambush: "Ambushed", Ritual: "Sacrificed", Corruption: "Corrupted" },
      DONE_TO = "Whale Whale Goblin Racer Noob Crafter Flipper Walrus Goat Chicken Penguin Goldfish Hamster Crab".split(" ");
    // What players call it when they want one
    const WANTED = { "Divine Orb": "Div", "Exalted Orb": "Exalt", "Mirror of Kalandra": "Mirror", "Chaos Orb": "Chaos", "Vaal Orb": "VaalOrb", "Orb of Annulment": "Annul", Labyrinth: "Lab" }, wantedNoun = e => (WANTED[e.name] && e.cat !== "unique" ? { w: WANTED[e.name], wanted: true } : mixNoun(e));
    const lootNamed = (l, c) => { const n = LOOT_NAMED[l], one = l.replace(/s$/, ""), here = o => !o.hidden && (o.game === "b" || o.game === c.game) && ["currency", "mechitem", "mechanic", "base", "unique"].includes(o.cat);
      return n ? entries.find(o => o.name === n && here(o)) : entries.find(o => (o.name === l || o.name === one) && here(o)) || entries.find(o => o.name.endsWith(" " + one) && here(o)); };
    function lootTale(c) {
      const e = c.e, forms = LOOT_FORMS[c.tone]; let v, l, vSrc = null, lSrc = null;
      if (!forms || c.picks && !e) return null;
      const src = o => (o ? { id: o.id, name: o.name, cat: o.cat } : null), whale = e && e.cat === "meta" && e.name === "Whale";
      if (whale || e && DONE_BY[e.name] && e.cat !== "own" && Math.random() < 0.4) {
        const a = whale ? pick(["Breached", "Breached", "Breached", "Beached", "Blighted", "Corrupted", "Delirious"]) : DONE_BY[e.name], to = whale || e.name === "Breach" && Math.random() < 0.5 ? "Whale" : pick(DONE_TO), front = curClass ? classFirst(c, to, false) : null;
        if (curClass && !front) return null;
        return madeOf((front ? front.said : Math.random() < 0.2 ? "The" : "") + a + to, "loot", null, [...(front ? [{ word: front.w, source: front.from }] : []), { word: a, source: whale ? null : src(e) }, { word: to, source: whale ? src(e) : null }], c);
      }
      const any = c.game === "2" ? LOOT_ANY_2 : LOOT_ANY;
      if (e) {
        const rows = LOOT_OF.filter(r => r[0] === c.game && r[1] === e.name), r = rows.length && ["league", "place", "expansion"].includes(e.cat) ? pick(rows) : null;
        if (r) { v = r[2]; vSrc = src(e); l = Math.random() < 0.72 ? pick(r[3].split(" ")) : pick(any); }
        else if (["currency", "mechitem", "unique", "card"].includes(e.cat)) {        // the loot itself: GrindingForMageblood
          const w = wantedNoun(e), row = LOOT_OF.find(x => x[0] === c.game && /ing$/.test(x[2]) && w && x[3].split(" ").includes(plural(w.w)));
          if (!w || w.w.length > 11 || !w.wanted && isAdjective(w.w)) return null;
          v = row && row[2] !== "Breaching" && Math.random() < 0.6 ? row[2] : pick(LOOT_DOING); l = e.cat === "unique" || w.name || w.w === "Chaos" || isPlural(w.w) ? w.w : plural(w.w); lSrc = src(e);
        } else if (["boss", "god", "place", "mechanic", "league"].includes(e.cat)) { const w = mixNoun(e); if (!w || w.w.length > 11 || isAdjective(w.w)) return null; v = (["boss", "god"].includes(e.cat) && Math.random() < 0.4 ? pick(["Killing", "Farming"]) : "") + w.w; vSrc = src(e); l = pick(any); }
        else return null;
      } else if (c.game === "1" && Math.random() < 0.2) { v = "Delving"; l = pick(["Fossils", "Fossils", "Resonators"]); }
      else { v = pick(LOOT_DOING); l = pick(any); }
      lSrc = lSrc || (l === "Splinters" && v !== "Delirium" ? null : src(lootNamed(l, c)));      // Breach and Legion have splinters of their own
      const front = curClass ? classFirst(c, v, true) : null;
      if (curClass && !front) return null;
      const name = (front ? front.said : "") + pickWeighted(forms.map(s => s.split(":")), s => (/^Still|ForMy|OnlyFor/.test(s[0]) && !/ing/.test(v) ? 0 : +s[1]))[0].replace("{v}", v).replace("{l}", l);
      return RUDE.test(name) || sameSaid(v, l) ? null : madeOf(name, "loot", null, [...(front ? [{ word: front.w, source: front.from }] : []), { word: v.replace(/^(?:Killing|Farming)(?=[A-Z])/, ""), source: vSrc }, { word: l, source: lSrc }], c);
    }
    /* Something to want, and the slam that is surely the one: MirrorGoals, RNGGoals, AboutToHit, KitavaAboutToHit */
    const GOALS = "GrindingGear|GrindingGear|Mirror:Mirror of Kalandra|Mirror:Mirror of Kalandra|RNG:RNG|RNG:RNG|Div:Divine Orb|Mageblood:Mageblood|Headhunter:Headhunter|LevelHundred|SixLink|TierOne|Uber|Hideout:Hideout|Stash:Stash|Loot:Loot|DPS:DPS|Exile|Endgame|Crafting:Crafting|Lootsplosion|MaxBlock".split("|").map(s => s.split(":"));
    const GOAL_FORMS = { mixed: ["{x}Goals:6", "AboutToHit{x}:2.5", "AlmostHit{x}:1", "My{x}Goals:0.8"],
      silly: ["{x}Goals:5", "AboutToHit{x}:2.5", "AlmostHit{x}:1", "{x}GoalsAgain:0.7", "Failed{x}Goals:1", "Unreal{x}Goals:0.5", "Daily{x}Goals:0.8", "Lower{x}Goals:0.6", "NextOneIs{x}:1.2", "StillAboutToHit{x}:0.8", "Since{x}:2.5"] };      // TenDaysSinceMageblood
    const ABOUT_TO = "AboutToHit AboutToHit AboutToHit JustAboutToHit StillAboutToHit ThisOneWillHit NextSlamWillHit AboutToHitBig ItsAboutToHit OneMoreAndItHits SwearItsAboutToHit AboutToBrick AlwaysAboutToHit NeverAboutToHit AboutToHitReset".split(" ");
    const GOAL_CATS = new Set(["unique", "currency", "card", "mechitem", "league", "mechanic", "boss", "god", "place", "own", "meta", "socket", "base"]);
    // GodTierDrops, GodTierRNG, GodTierMageblood, GodTierKitavaDrops
    const GOD_TIER = "Drops|Drops|Drops|RNG:RNG|RNG:RNG|Loot:Loot|Rolls|Luck|Gear|Slams|Crafts|Juice|Links|DPS:DPS|Build|Reflexes|Map|Exile|Flips|Stash:Stash".split("|").map(s => s.split(":"));
    function goalTale(c) {
      const e = c.e, forms = GOAL_FORMS[c.tone]; let x, of = e;
      if (!forms || c.picks && !e || e && !GOAL_CATS.has(e.cat)) return null;
      const me = !e && curClass && Math.random() < 0.3 ? classEntry(curAsc && Math.random() < 0.6 ? curAsc : curClass, c.game) : null;
      if (me) { x = me.full; of = me; }
      else if (e) {
        const t = e.cat === "meta" ? e.tokens.find(t => !t.silly) : null, w = t ? t.w : (wantedNoun(e) || {}).w;
        x = w && e.cat !== "own" && !["league", "boss", "god", "unique"].includes(e.cat) && isPlural(w) && metaSingular(w) !== w ? metaSingular(w) : w;
        if (!x || !WANTED[e.name] && isAdjective(x)) return null;
      } else if (Math.random() < 0.3) { x = ""; of = null; }
      else { const [w, name] = pick(GOALS); x = w; of = name ? entries.find(o => o.name === name && !o.hidden && ["unique", "currency", "meta", "mechanic"].includes(o.cat) && (o.game === "b" || o.game === c.game)) : null; if (c.game === "2" && w === "Mageblood" && !of) return null; }
      if (x.length > 13) return null;
      if (Math.random() < 0.3) {
        const drops = e && ["boss", "god", "place", "league", "mechanic"].includes(e.cat) && Math.random() < 0.5;
        if (!e && !me) { const [w, name] = pick(GOD_TIER); x = w; of = name ? entries.find(o => o.name === name && o.cat === "meta") : null; }
        const f = /^Drops$|^Links$|^Rolls$|^Slams$|^Crafts$|^Flips$/.test(x) ? pick(["GodTier{x}", "GodTier{x}", "GodTier{x}", "NotSoGodTier{x}"]) : drops ? pick(["GodTier{x}Drops", "{x}DropsGodTier"]) : pick(["GodTier{x}", "GodTier{x}", "GodTier{x}", e || me ? "{x}IsGodTier" : "AlmostGodTier{x}"]);
        const front = curClass && !me ? classFirst(c, x, false) : null;
        if (curClass && !me && !front) return null;
        const name = (front ? front.said : "") + f.replace("{x}", x);
        return RUDE.test(name) || isPlural(x) && /{x}Is/.test(f) ? null : madeOf(name, "goal", null, [...(front ? [{ word: front.w, source: front.from }] : []), { word: x, source: of ? { id: of.id, name: of.name, cat: of.cat } : null }], c);
      }
      const does = e && ["boss", "god", "monster"].includes(e.cat) && Math.random() < 0.3, f = !x ? pick(ABOUT_TO) : does || me && Math.random() < 0.5 ? pick(["{x}AboutToHit", "{x}IsAboutToHit"]) : me ? "{x}Goals" : pickWeighted(forms.map(s => s.split(":")), s => /^Since/.test(s[0]) && (curClass || !of || !["unique", "currency"].includes(of.cat) || !of.name.includes(x)) || /Hit|NextOne/.test(s[0]) && /^(?:GrindingGear|RNG|DPS|Exile|Uber|Hideout|Stash|Crafting)$/.test(x) ? 0 : +s[1])[0].replace(/^Since/, () => sinceWhen());
      const front = curClass && !me ? classFirst(c, x || f, !/^\{x\}|^(?:Daily|Failed|Unreal|Lower)/.test(f) || does) : null;
      if (curClass && !me && !front) return null;
      const name = (front ? front.said : "") + f.replace("{x}", x);
      return RUDE.test(name) ? null : madeOf(name, "goal", null, [...(front ? [{ word: front.w, source: front.from }] : []), ...(x ? [{ word: x, source: of ? { id: of.id, name: of.name, cat: of.cat } : null }] : [{ word: f, source: null }])], c);
    }
    /* The shape of a quest's name, about something else: Dear Veronica -> DearKitava, No Love for Old Ghosts -> NoLoveForOldDivs.
       form | the quest | what fits: who, place, thing, many (several of them) | s: not in Epic */
    const QUEST_FORMS = ("Dear{x}|Dear Veronica|who|s;{x}sTest|Tawhoa's Test|who;{x}sOffer|Prospero's Offer|who;{x}sEpic|Bestel's Epic|who|s;{x}sVengeance|Vilenta's Vengeance|who;{x}sTorments|Kitava's Torments|who;{x}sPets|Piety's Pets|who|s;{x}sSecrets|Victario's Secrets|who;InMemoryOf{x}|In Memory of Greust|who thing;" +
      "ReturnTo{x}|Return to Oriath|place;Reaching{x}|Reaching Clearfell|place;Infiltrating{x}|Infiltrating Oriath|place;SiegeOf{x}|The Siege of Oriath|place;MapTo{x}|Map to Tsoatha|place;RulerOf{x}|The Ruler of Highgate|place;TreasuresOf{x}|Treasures of Utzaal|place;MadWolfOf{x}|The Mad Wolf of Ogham|place;" +
      "AnEndTo{x}|An End to Hunger|thing place;DeathTo{x}|Death to Purity|thing who place;LostIn{x}|Lost in Love|thing place;FallenFrom{x}|Fallen from Grace|thing;ReflectionOf{x}|Reflection of Terror|thing;WayOf{x}|The Way of War|thing;ATheftOf{x}|A Theft of Ivory|thing many;ACrownOf{x}|A Crown of Stone|thing;" +
      "ASwigOf{x}|A Swig of Hope|thing|s;TrailOf{x}|The Trail of Corruption|thing;ForgedIn{x}|Forged in Blood|thing;AscentTo{x}|Ascent to Power|thing;InServiceTo{x}|In Service to Science|thing who;EdgeOf{x}|The Edge of Oblivion|thing;QueenOf{x}|Queen of Despair|thing;Recurring{x}|Recurring Nightmare|thing;{x}IsDead|Love is Dead|thing who|s;" +
      "NoLoveForOld{x}|No Love for Old Ghosts|many;BreakingSome{x}|Breaking Some Eggs|many|s;WebOf{x}|Web of Secrets|many;MotherOf{x}|The Mother of Spiders|many;AMillion{x}|The Master of a Million Faces|many;TamingThe{x}|Taming the Serpents|many;DealWithThe{x}|Deal with the Bandits|many|s;MarchOfThe{x}|March of the Kinfolk|many;BloodAmong{x}|Blood Among the Filth|many").split(";").map(r => { const [form, quest, fits, silly] = r.split("|"); return { form, quest, fits: fits.split(" "), silly: !!silly }; });
    const questAt = new Map(); for (const e of entries) if (e.cat === "quest") questAt.set(e.name, e);
    // Unasked: the words of the game in Epic and Mixed, what players go on about in Silly
    const QUEST_LORE = { thing: ("Ash Blood Bone Flame Ice Frost Thunder Lightning Venom Poison Shadow Darkness Death War Ruin Decay Rot Dust Sand Salt Iron Steel Gold Silver Glass Ivory Amber Smoke Fog Mist Rain Snow Rime Night Dawn Dusk Winter Silence Sorrow Grief Mercy Wrath Hunger Love Hope Faith Fear Terror Madness Lunacy Power " +
      "Wisdom Virtue Sin Purity Corruption Chaos Time Fate Memory Glory Honour Justice Vengeance Betrayal Envy Greed Pride Lust Sleep Moss Rust Flesh Sacrifice Oblivion Eternity Tar Bile Light Fire Stone Misery Ambition").split(" "),
      many: "Skulls Ghosts Gods Kings Crowns Thorns Wolves Crows Ravens Spiders Serpents Bones Embers Ashes Blades Chains Graves Candles Lies Secrets Oaths Sins Souls Shadows Storms Stars Tombs Relics Idols Thieves Widows Saints Heretics Beasts Rhoas Monkeys Witches Queens Tyrants Traitors Pilgrims Moths Vultures Mirrors".split(" ") };
    const QUEST_WORDS = { thing: "Sleep Loot Desync Lag Homework Gold Trade Crafting Rng Gambling Sanity Mirrors Juice Grinding".split(" "), many: "Divs Maps Flasks Chests Barrels Crabs Rhoas Goats Nerfs Portals Totems Minions Currencies Waystones Tinks".split(" ") };
    function questTale(c) {
      const e = c.e; if (c.picks && !e || e && (curClass && e.cat !== "quest" || ["meta", "build", "quote", "class", "league", "expansion", "mtx", "prefix", "suffix"].includes(e.cat))) return null;
      const own = e && e.cat === "quest", me = curClass ? classEntry(curAsc && Math.random() < 0.6 ? curAsc : curClass, c.game) : null;
      if (own && Math.random() < 0.05) return madeOf(camel(e.name), "quest", null, [{ word: camel(e.name), source: { id: e.id, name: e.name, cat: e.cat } }], c);      // word for word, once in a long while
      const forms = QUEST_FORMS.filter(f => (c.tone !== "epic" || !f.silly) && (!own || f.quest === e.name) && questAt.has(f.quest)); if (!forms.length) return null;
      let x, src = null, kind;
      if (e && !own) {
        const w = wantedNoun(e); if (!w || isAdjective(w.w)) return null;
        x = w.w; src = { id: e.id, name: e.name, cat: e.cat };
        kind = e.cat === "place" ? "place" : ["boss", "god"].includes(e.cat) || e.cat !== "unique" && (w.name || THEMES.NAMES.has(x)) ? "who" : isPlural(x) || ["monster", "beast", "currency", "mechitem", "socket"].includes(e.cat) ? "many" : "thing";
        if (e.cat === "own") kind = "who";      // as typed
        if (kind === "place" && !THEMES.NAMES.has(x) && /[ ]/.test(e.name)) x = "The" + x;      // ReturnToTheDocks
      } else {
        const fits = pick(pick(forms).fits); kind = fits;
        if (me && (fits === "who" || !own)) { const p = knitClass(c), l = fits === "who" ? null : p.n.filter(o => QUEST_LORE.thing.includes(o.w)), o = l && l.length ? pick(l) : null; kind = o ? "thing" : "who"; x = o ? o.w : me.full; src = o ? sourceOf(p.src(o.w)) : { id: me.id, name: me.name, cat: me.cat }; if (!src) return null; }
        else if (me) return null;      // the class has to show
        else if (fits === "who" || fits === "place") {
          const l = entries.filter(o => (fits === "who" ? ["boss", "god"].includes(o.cat) : o.cat === "place") && !o.hidden && !o.extra && (o.game === "b" || o.game === c.game)), o = pick(l), w = o && mixNoun(o); if (!w || !THEMES.NAMES.has(w.w) && !(fits === "who" ? w.name : !/ /.test(o.name))) return null;
          x = w.w; src = { id: o.id, name: o.name, cat: o.cat };
        } else if (c.tone === "silly" && Math.random() < 0.6) x = pick(QUEST_WORDS[fits]);
        else x = pick(QUEST_LORE[fits]);
      }
      if (kind === "many" && src && !isPlural(x)) x = plural(x);
      if (kind === "thing" && isPlural(x)) kind = "many";
      const l = forms.filter(f => f.fits.includes(kind) && f.form.length - 3 + x.length <= MAX_LEN && !(/^\{x\}s/.test(f.form) && /s$/i.test(x) && e && e.cat === "own")); if (!l.length) return null;
      const f = pick(l), q = questAt.get(f.quest), frame = f.form.replace("{x}", "").replace(/^s(?=[A-Z])/, "");
      if (f.quest.split(/[ ']/).some(w => w.length > 3 && sameSaid(w, x)) && Math.random() < 0.97) return null;      // that is the quest itself
      const name = f.form.startsWith("{x}s") ? ownerForm(x) + frame : f.form.replace("{x}", x), parts = [{ word: frame, source: { id: q.id, name: q.name, cat: q.cat } }, { word: x.replace(/^The(?=[A-Z])/, ""), source: src }];
      return RUDE.test(name) ? null : madeOf(name, "quest", null, f.form.startsWith("{x}") ? parts.reverse() : parts, c);
    }
    // Rite of Restoration by the short form players use for one of its words: RiteResto, RiteOfResto, or run together, Restorite
    function clipTale(c) {
      const e = c.e, names = e ? e.name.split(/[\s-]+/) : [];
      if (names.length < 2 || c.tone === "epic" || /^(?:own|quote|meta|build|class|league)$/.test(e.cat)) return null;
      const single = names.filter(w => /^[A-Z][a-z]{2,}$/.test(w)), row = pick(THEMES.SLANG.filter(x => single.includes(x[0])));
      const o = row && pick(single.filter(w => w !== row[0] && !sameSaid(w, row[1])));
      if (!o || !wholeOk(row[0]) || !wholeOk(o)) return null;
      const s = row[1], src = { id: e.id, name: e.name, cat: e.cat }, S = { word: s, whole: row[0], source: src }, O = { word: o, source: src }, thing = e.tokens.some(t => t.w === o && t.pos === "n") && !/^(?:Summon|Animate|Rune|Additional)/.test(o), ways = [];
      ways.push([names.indexOf(o) < names.indexOf(row[0]) || thing ? o + s : s + o, "clip", names.indexOf(o) < names.indexOf(row[0]) || thing ? [O, S] : [S, O]]);
      if (thing) ways.push([s + o, "clip", [S, O]]);
      if (thing && names.includes("of")) ways.push([names.indexOf(o) < names.indexOf(row[0]) ? o + "Of" + s : s + "Of" + o, "clip", names.indexOf(o) < names.indexOf(row[0]) ? [O, S] : [S, O]]);
      const run = s + o.toLowerCase(), i = s.length;      // Restorite, not Restoaegis
      if (thing && run.length <= 11 && VOWEL.test(s[i - 1]) && !VOWEL.test(o[0].toLowerCase()) && !BAD_JOIN.test(run.toLowerCase().slice(Math.max(0, i - 3), i + 3)) && beats(run.toLowerCase()) <= 4) ways.push([run, "blend", [S, { word: o.toLowerCase(), whole: o, source: src }]]);
      // The class in front, so it shows as well: DruidRestorite, TheMoonsRiteResto
      if (curClass) {
        const p = knitClass(c), l = [...p.a, ...p.o, ...p.w].filter(x => !sameSaid(x.w, row[0]) && !sameSaid(x.w, s) && !sameSaid(x.w, o)), x = l.length ? pick(l) : null, from = x && sourceOf(p.src(x.w));
        if (!from) return null;
        const owner = p.o.includes(x), first = owner ? (x.the || "") + ownerForm(x.w) : x.w;
        for (const w of ways) { w[0] = first + w[0]; w[1] = "clip"; w[2] = [{ word: x.w, source: from }, ...w[2]]; }
      }
      const fresh = ways.filter(w => !c.recent.has(w[0].toLowerCase()) && !RUDE.test(w[0]) && w[0].length >= MIN_LEN && w[0].length <= MAX_LEN);
      return fresh.length ? madeOf(...(([n, t, l]) => [n, t, null, l, c])(pick(fresh))) : null;
    }
    // After a hard sound Delirium needs a vowel to hold on to: Zealotrilirium, Bloodelirium
    function deliriumTale(w, from, src, c) {
      if (!/^[A-Z][a-z]{2,4}[tdkpgbmh]$/.test(w) || /(?:ed|ing)$/.test(w)) return null;
      const [link, tail] = /m$/.test(w) || Math.random() < 0.5 ? ["", "elirium"] : ["ri", "lirium"], name = w + link + tail;
      return RUDE.test(name) ? null : madeOf(name, "blend", null, [{ word: w, source: from }, { word: tail, whole: "Delirium", source: src }], c);
    }
    const melted = [];      // the last blends: a pick with few words would give the same ones again and again
    function meltTale(c) {
      if (c.picks && (c.picks.length > 2 || c.picks.length > 1 && curClass || c.picks.some(e => /^(?:own|quote|meta|build)$/.test(e.cat)))) return null;
      const [p, q] = sidesFor(c), single = x => /^[A-Z][a-z]+$/.test(x.w), A = [...p.a, ...p.n, ...p.w].filter(single), B = [...q.n, ...q.o, ...q.w].filter(single);
      if (!A.length || !B.length) return null;
      const d = c.picks && c.picks.find(e => e.full === "Delirium"), hard = d && Math.random() < 0.3 ? [[p, A], [q, B]].flatMap(([side, l]) => l.map(x => [x.w, side])).filter(([w]) => w !== "Delirium") : [];
      if (hard.length) { const [w, side] = pick(hard), from = sourceOf(side.src(w)), r = from && deliriumTale(w, from, sourceOf(d), c); if (r) return r; }
      let best = null, top = 0;
      for (let k = 0; k < 30; k++) {
        const a = inTurn(A, p), b = inTurn(B, q);
        if (sameSaid(a.w, b.w) || sameSaid(b.w, a.w)) continue;
        const m = blendWords(a.w, b.w), s = m && !melted.includes(m.w) ? m.score + Math.random() : 0;
        if (s > top) { top = s; best = [m, a, b]; }
      }
      if (!best) return null;
      const [m, a, b] = best, bit = (w, x, side) => ({ word: w, ...(w === x.w ? {} : { whole: x.w }), source: sourceOf(side.src(x.w)) }), parts = [bit(m.a, a, p), bit(m.b, b, q)];
      if (!parts.every(x => x.source)) return null;
      melted.push(m.w);
      if (melted.length > 80) melted.shift();
      return madeOf((Math.random() < 0.12 ? "The" : "") + m.w, "blend", null, parts, c);
    }
    const VOW_KIN = ["Widow", "Bride", "Heir", "Orphan", "Kin", "Martyr"], VOW_TO = ["SwornTo", "WedTo", "HeirOf", "OathTo", "OwedTo", "BoundTo", "GivenTo", "KeeperOf"], VOW_OWE = ["Debt", "Tithe", "Oath", "Vow", "Bargain", "Penance"];
    const HURTS = Object.fromEntries("fire:Burnt Scorched Kindled|cold:Frozen Chilled|lightning:Struck Shocked|poison:Poisoned|curse:Cursed Hexed|chaos:Corrupted Cursed|bleed:Bloodied|undead:Buried Raised|corpse:Buried Raised|minion:Raised Summoned|hunt:Hunted Stalked|sea:Drowned|holy:Blessed Judged|night:Haunted|heist:Robbed|war:Conquered|madness:Haunted|trial:Judged|beast:Devoured Hunted|physical:Broken|trap:Snared|leech:Drained|betrayal:Betrayed|vaal:Sacrificed Corrupted|sacrifice:Sacrificed|spirit:Haunted|royal:Crowned|sun:Blinded|void:Devoured|forge:Forged"
      .split("|").map(x => x.split(":")).map(([k, v]) => [k, v.split(" ")]));
    const VOW_GODS = { fire: ["Ngamahu", "Solerai", "Xoph"], cold: ["Tul"], lightning: ["Valako", "Esh"], sea: ["Tasalio"], war: ["Tukohama"], nature: ["Tawhoa"], chaos: ["Chayula"] };
    // One word of the pick turned into who does it: Radiant Grief -> RadiantGriever
    const TRADES = Object.fromEntries("Grief:Griever|Sorrow:Mourner|Mourning:Mourner|Lament:Lamenter|Death:Reaper|Blood:Bleeder|Dream:Dreamer|Dreams:Dreamer|Song:Singer|Dance:Dancer|Hunt:Hunter|War:Warmonger|Oath:Oathkeeper|Vow:Vowkeeper|Ruin:Ruiner|Slaughter:Slaughterer|Murder:Murderer|Theft:Thief|Gambit:Gambler|Judgement:Judge|Doom:Doombringer|Treachery:Traitor|Betrayal:Betrayer|Harvest:Harvester|Torment:Tormentor|Conquest:Conqueror|Rebellion:Rebel|Devotion:Devotee|Defiance:Defier"
      .split("|").map(x => x.split(":")));
    function vowTale(c) {
      const e = c.e;
      if (!e || ["own", "meta", "build", "quote", "class", "league", "expansion"].includes(e.cat)) return null;
      const words = mixWords(e, c.game), o = mixNoun(e), a = activeOf(e), keep = MIX_KEEP.has(e.cat);
      const things = keep ? [] : words.n.filter(w => okWord(w) && !mixBad(w) && !THEMES.NAMES.has(w)), n = o && !o.name && (!things.length || (e.cat !== "ailment" && Math.random() < 0.55)) ? o.w : things.length ? pick(things) : null;
      const hurts = a && a.hurt && a.hurt.length ? a.hurt : e.themes.flatMap(t => HURTS[t.replace("#", "")] || []); let hurt = hurts.length ? pick(hurts) : null;
      if (/Grief/.test(e.full) && Math.random() < 0.35) hurt = "Griefed";
      const said = splitCamel(e.full).filter(w => w.length > 2), last = said[said.length - 1], trade = said.length === 2 && TRADES[last], does = trade ? [trade] : keep ? [] : words.who.filter(okWord), who = does.length ? pick(does) : null;
      const ways = [], say = (name, l, weight) => { if (name.length <= MAX_LEN) ways.push([name, l, weight]); };
      if (curClass) {
        // The ascendancy's patron, or somebody of the class: [as said, whose, source, friend, enemy]
        const p = curAsc && THEMES.patronOf(curAsc, c.game), titles = p ? p.titles.filter(okWord) : [], ties = THEMES.tiesOf(c.game, curClass), byTitle = titles.length && (!ties.length || Math.random() < 0.6);
        if (!byTitle && !ties.length) return null;
        const [w, k] = byTitle ? [pick(titles), ""] : pick(ties), from = byTitle ? capsuleSrc(c.eyes) : byFull.get(w.toLowerCase()) || tieSource(w), the = byTitle ? "The" : "", mine = ownerForm(w), them = [w, from];
        if (!from || from.id === e.id) return null;
        if (k !== "foe") {
          const rel = pick(VOW_KIN);
          if (hurt) say(the + mine + hurt + rel, [them, [hurt, e]], 2.5);
          if (n && !isPlural(n) && !/s$/.test(w)) say(mine + n + rel, [them, [n, e]], 1.5);
          if (n) { say(pick(VOW_TO) + the + mine + n, [them, [n, e]], 2.5); say(n + "OwedTo" + the + w, [[n, e], them], 1); }
          if (who) { say(the + mine + who, [them, [who, e]], 2); if (byTitle) say(who + "OfThe" + w, [[who, e], them], 1); }
        }
        if (hurt && (byTitle || k === "foe")) { say(hurt + "By" + the + w, [[hurt, e], them], 4); say(hurt + "In" + the + mine + "Name", [[hurt, e], them], byTitle ? 1.2 : 0); }
      } else {
        const rel = pick(VOW_KIN), gods = e.themes.flatMap(t => VOW_GODS[t] || []).filter(g => { const x = byFull.get(g.toLowerCase()); return !x || x.game === "b" || x.game === c.game; });
        if (n && !isPlural(n)) { say(n + rel, [[n, e]], 3); say(rel + "OfThe" + n, [[n, e]], 1); }
        if (n) say(pick(["SwornTo", "WedTo", "OwedTo"]) + "The" + n, [[n, e]], 1);
        if (hurt) say(hurt + rel, [[hurt, e]], 2);
        if (o && o.name) say(ownerForm(o.w) + pick(VOW_KIN.concat(VOW_OWE)), [[o.w, e]], 3);
        if (gods.length) { const g = pick(gods); say(ownerForm(g) + pick(VOW_OWE), [[g, e, true]], 1.5); }
        if (trade && okWord(said[0])) say(said[0] + trade, [[said[0], e], [trade, e, true]], 1);
      }
      const open = ways.filter(w => w[2]);
      if (!open.length) return null;
      const [name, l] = pickWeighted(open, w => w[2]);
      return mixName("vow", name, l, c.recent);
    }
    // A relative has to be known by its word: Keelhaul and Kaom are, the Queen of Queen of the Forest is not
    const kinWord = s => { const w = shortWord(s); return w && (!/^(?:unique|notable|keystone)$/.test(s.cat) || THEMES.NAMES.has(w) || s.name.replace(/^The /, "") === w) ? w : null; };
    /* Two or three close words of one pick, a set of the same kind, around a class word (or the third pick's) and what they belong to:
       SilverBismuthPal, SilverFeralBismuthPal, RubyJadeTopazPal. Never the same word twice: only Vaal does that. */
    const STACK_LOOSE = /^(?:Legacy|Heirloom|Collector|Bounty|Trophies|Trophy|Theory|Method|Lesson|Newt|Hydra|Starfish|Salamander|Drake|Phoenix|Kiln|Volcano|Yeti|Mammoth|Penguin|Walrus)$/, stackSets = new Map();
    function stackOf(e, game) {
      const key = game + "|" + e.id + turnKey(e);
      if (stackSets.has(key)) return stackSets.get(key);
      const ok = w => okWord(w) && w.length <= 9 && !mixBad(w) && !STACK_LOOSE.test(w) && !THEMES.NAMES.has(w) && !isPlural(w), gs = groupsOf(e, game), sets = [];
      for (const g of gs) if ((g.kind === "sign" || g.kind === "broad" || (g.kind === "mood" && g.main)) && !sets.some(x => x.n.join() === g.n.join())) { const n = [...new Set(g.n)].filter(ok); if (n.length > 3) sets.push({ n, weight: g.weight, twice: (g.weight > 10 || g.loud) && g.kind === "sign" }); }
      const about = linksIn(e, game)[0], said = [...new Set((about && THEMES.conceptWords(about) || [[]])[0])].filter(ok);
      if (said.length > 2 && !gs.some(g => g.kind === "broad")) sets.push({ n: said, weight: 2 });      // what it does: Whirl, Vortex, Spiral for Cyclone
      const ps = gs.filter(g => g.kind === "piece").map(g => [...new Set(g.n)].filter(ok)).filter(n => n.length);
      if (ps.length > 1) sets.push({ halves: ps.slice(0, 2), weight: 4 });
      // A unique stacks along its table too: its name said another way, its flavour text, not only what its mods do
      if (e.cat === "unique" || TABLES[e.cat]) for (const cell of e.cat === "unique" ? ["name", "about", "flavour", "skill"] : Object.keys(TABLES[e.cat]).slice(0, 4)) { const n = [...new Set(gs.filter(g => g.cell === cell).flatMap(g => g.n))].filter(ok); if (n.length > 2 && !(cell === "name" && ps.length > 1)) sets.push({ n, weight: gs.filter(g => g.cell === cell).reduce((t, g) => t + g.weight, 0) }); }
      if (stackSets.size > 400) stackSets.clear();
      stackSets.set(key, sets);
      return sets;
    }
    // The class can be the one that stacks: two of its own words, or one and what it fights with, beside a word of the pick. RubyRavenStaffPal, WildMoonPal
    function capsuleStack(c, l) {
      const y = l.find(e => MIX_KEEP.has(e.cat) && mixNoun(e)) || l.find(e => mixNoun(e)), o = y && mixNoun(y), x = l.find(e => e !== y && !MIX_KEEP.has(e.cat) && stackOf(e, c.game).length), src = capsuleSrc(c.eyes);
      if (!o || !src || (l.length > 1 && !x)) return null;
      const cap = classSide(c.eyes, c.game), fits = w => okWord(w) && w.length <= 9 && !THEMES.NAMES.has(w) && !NOT_THING.test(w), things = cap.n.filter(w => fits(w) && !isPlural(w)), looks = cap.a.filter(fits), arms = ((THEMES.gearOf(c.game, src.classes[0]) || [])[0] || []).filter(fits);
      if (!things.length) return null;
      const set = x && pickWeighted(stackOf(x, c.game), g => g.weight), first = set ? pick(set.halves ? pick(set.halves) : set.n) : null, end = Math.random() < 0.15 && arms.length ? pick(arms) : pick(things), rest = (end !== first && Math.random() < 0.5 && looks.length ? looks : things).filter(w => w !== end);
      if (!rest.length) return null;
      const mid = pick(rest), look = looks.includes(mid), at = w => (arms.includes(w) ? src : cap.src(w)), own = look && first ? [[mid, at(mid)], [first, x], [end, at(end)]] : [...(first ? [[first, x]] : []), [mid, at(mid)], [end, at(end)]];      // WildRubyRavenPal: what it looks like goes in front
      for (let i = 0; i < own.length; i++) for (const [w] of own.slice(i + 1).concat([[o.w]])) if (sameSaid(own[i][0], w) || sameSaid(w, own[i][0])) return null;
      const run = own.map(w => w[0]).join(""), way = Math.random();
      return way > 0.85 && o.name ? mixName("stack", ownerForm(o.w) + run, [[o.w, y], ...own], c.recent, true) : mixName("stack", run + (way > 0.7 && o.name ? "Of" : "") + o.w, [...own, [o.w, y]], c.recent, true);
    }
    function stackTale(c) {
      const l = shuffled(c.picks || (c.e ? [c.e] : [])), off = e => ["meta", "build", "quote", "class"].includes(e.cat);
      if (!l.length || l.some(off)) return null;
      if (curClass && l.length < 3 && (l.every(e => MIX_KEEP.has(e.cat)) || Math.random() < 0.4)) return capsuleStack(c, l);
      const x = l.find(e => !MIX_KEEP.has(e.cat) && stackOf(e, c.game).length);
      if (!x) return null;
      const rest = l.filter(e => e !== x), y = rest.find(e => mixNoun(e)) || (rest.length ? null : x), z = rest.find(e => e !== y), set = pickWeighted(stackOf(x, c.game), g => g.weight), o = y && mixNoun(y);
      if (!o) return null;
      const side = !z && curClass ? classSide(c.eyes, c.game) : null, looks = z ? (MIX_KEEP.has(z.cat) ? [] : mixWords(z, c.game).a) : side ? side.a.filter(okWord) : [], short = looks.filter(w => w.length <= 7), n = set.halves ? set.halves.map(pick) : shuffled(set.n).slice(0, 3);
      if (z && !short.length) return null;
      const mid = short.length && (z || Math.random() < 0.45) ? pick(short) : null, three = !mid && n.length > 2 && n[0] !== n[1] && Math.random() < 0.3, own = three ? n : n.slice(0, 2), midSrc = z || (mid && side.src(mid));
      if ((mid && !midSrc) || (own[0] !== own[1] && (sameSaid(own[0], own[1]) || sameSaid(own[1], own[0]))) || own.concat(mid || []).some(w => sameSaid(w, o.w) || sameSaid(o.w, w))) return null;
      const words = own.map(w => [w, x]);
      if (mid) words.splice(1, 0, [mid, midSrc]);
      const run = words.map(w => w[0]).join(""), way = y === x || !o.name ? 0 : Math.random();
      if (y === x && mid && run.length + o.w.length > MAX_LEN) return mixName("stack", run, words, c.recent, true);      // SilverFeralBismuth
      return way > 0.85 ? mixName("stack", ownerForm(o.w) + run, [[o.w, y], ...words], c.recent, true) : mixName("stack", run + (way > 0.7 ? "Of" : "") + o.w, [...words, [o.w, y]], c.recent, true);
    }
    const mixTale = kind => c => (c.picks && c.picks.length > 1 && !c.picks.some(e => ["meta", "build", "quote", "class"].includes(e.cat)) ? MIX[kind]({ ...c, picks: shuffled(c.picks).slice(0, curClass && c.picks.length > 2 && (kind === "image" || kind === "deed") && Math.random() < 0.22 ? 2 : 3), capsule: !!curClass }) : null);      // now and then the capsule takes the place of a third pick
    /* ---------- What the game itself ties to a pick: who drops it, whose body it was, where they live, what it supports, what it is made on. Closest first ---------- */
    yield;
    const keepIn = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
    const bondsSeen = new Map(), byName = new Map(), bossAt = new Map(), dropFrom = new Map(), dropsOf = new Map();
    for (const e of entries) if (e.cat !== "quote" && e.cat !== "mtx") keepIn(byName, e.name, e);
    yield;
    {
      const places = new Map(entries.filter(e => e.cat === "place").map(p => [p.name.toLowerCase().replace(/^the /, ""), p]));
      for (const e of entries) if (e.cat === "boss" && e.desc) {
        const m = /^Boss of (?:the )?(.+)$/i.exec(e.desc) || /^(.+?) map boss$/i.exec(e.desc), p = m && places.get(m[1].toLowerCase().replace(/^the /, ""));
        if (p) { keepIn(bossAt, p.id, e); keepIn(bossAt, e.id, p); }
      }
      const tie = (who, item) => { keepIn(dropFrom, item, who); keepIn(dropsOf, who, item); };
      for (const [who, l] of Object.entries((typeof window !== "undefined" && window.NOE_DROPS) || {})) for (const n of l) tie(who, n);
      for (const row of ((typeof window !== "undefined" && window.NOE_VISCERA) || "").split(";")) { const [who, l] = row.split("="); if (l) for (const n of l.split("|")) tie(who, n); }
    }
    // The word a thing goes by beside another: Sirus, Ogham, Cyclone
    const COMPANY_DULL = /^(?:Map|Maps|Area|Boss|Nightmare|High|Lord|King|Queen|General|Captain|Saint|Brother|Sister|Mother|Father|Lady|Baron|First|Last|Old|Greater|Lesser|Unknown|Remnant|Remnants|Lineage|Exceptional|Tier|Level|City|Village|Camp|Encampment|Arena)$/;
    function companyWord(x) {
      const o = mixNoun(x), w = o && o.w;
      return w && okWord(w) && w.length <= 11 && !COMPANY_DULL.test(w) && (o.name || known(w)) ? { w, name: o.name } : null;
    }
    // What has several words can be told by any good one of them: Blood Feud by Blood or Feud, Settlers of Kalguur by Settlers or Kalguur
    const goodSeen = new Map();
    function goodWords(x) {
      let l = goodSeen.get(x.id);
      if (!l) {
        const end = atlasIds.has(x.id) || x.cat === "league" ? x.name.split(/[ -]/).pop() : "", proper = t => t.pos === "p" && x.cat !== "beast";
        l = NO_PHRASE.has(x.cat) ? [] : x.tokens.filter(t => (t.pos === "n" || t.pos === "p") && !t.derived && !t.loose && !t.silly && t.w.length > 2 && t.w.length <= 11 && okWord(t.w) && !mixBad(t.w) && !NOT_THING.test(t.w) && !HEAD_BAD.has(t.w.toLowerCase()) && !COMPANY_DULL.test(t.w) && (t.w === end || x.cat === "league" || proper(t) || known(t.w))).map(t => ({ w: t.w, name: THEMES.NAMES.has(t.w) || proper(t) }));
        if (x.cat === "league") for (const w of LEAGUE_TAGS[x.name] || []) if (/^[A-Z][a-z]{3,}$/.test(w) && w !== "Forbidden" && x.name.split(" ").includes(w) && !l.some(y => y.w === w)) l.push({ w, name: true });      // what players call it: Abyssal, Rise
        goodSeen.set(x.id, l);
      }
      return l;
    }
    let homeSeen = null, contentSeen = null;
    function homeOf() {      // which monsters live where, both ways round
      if (homeSeen) return homeSeen;
      homeSeen = new Map();
      const at = (n, cats) => entries.find(x => x.name === n && x.game !== "2" && cats.includes(x.cat)), foes = new Map(entries.filter(x => ["monster", "beast"].includes(x.cat) && x.game !== "2").map(x => [x.name, x])), spots = new Map(entries.filter(x => x.cat === "place" && x.game !== "2").map(x => [x.name, x]));
      for (const row of ((typeof window !== "undefined" && window.NOE_HOMES) || "").split(";").filter(Boolean)) { const i = row.indexOf(":"), p = spots.get(row.slice(0, i)); if (p) for (const n of row.slice(i + 1).split(",")) { const m = foes.get(n); if (m) { keepIn(homeSeen, p.id, m); keepIn(homeSeen, m.id, p); } } }
      return homeSeen;
    }
    function atlasTied(e, v) {
      if (!contentSeen) contentSeen = new Map();
      if (!contentSeen.has(v)) {
        const ties = new Map(), CATS = ["league", "boss", "god", "place", "mechanic", "currency", "mechitem"], names = new Map(), add = (a, b, w) => { if (a && b && a !== b) keepIn(ties, a.id, [b, w]); };
        for (const x of entries) if (CATS.includes(x.cat) && (x.game === "b" || x.game === v)) { const y = names.get(x.name); if (!y || CATS.indexOf(x.cat) < CATS.indexOf(y.cat)) names.set(x.name, x); if (x.cat === "league") names.set("league " + x.name, x); }
        for (const [key, at] of atlasOf) if (key[0] === v) {
          at.signs.forEach((k, i) => { const t = atlasTies[v].get(k); if (!t) return; for (const n of t.leagues) { const l = names.get("league " + n); add(at.e, l, i ? 4 : 10); add(l, at.e, 2); } for (const n of t.names) { const x = names.get(n); add(at.e, x, i ? 2 : 5); add(x, at.e, 1); } });
          for (const x of at.near) add(at.e, x, 2);
        }
        // Every kind of strongbox with the passives about strongboxes, closest to the ones that name it
        const passives = [...atlasOf].filter(([key, at]) => key[0] === v && at.signs.includes("strongbox")).map(([, at]) => at.e), boxes = entries.filter(x => x.cat === "mechanic" && (x.game === "b" || x.game === v) && /^(?:Strongbox|Unique strongbox)\b/.test(x.desc || "")), exact = new Map(((typeof window !== "undefined" && window.NOE_ATLAS_BOXES) || "").split("|").filter(r => r[0] === v).map(r => { const [n, l] = r.slice(2).split(":"); return [n, l.split(",")]; }));
        for (const x of boxes) for (const at of passives) { const l = exact.get(at.name), own = l && (l.includes(x.name) || l[0] === "unique" && /^Unique/.test(x.desc)); add(x, at, own ? 9 : 1.5); add(at, x, own ? (l[0] === "unique" ? 1.5 : 5) : l ? 0.1 : 0.4); }
        contentSeen.set(v, ties);
      }
      const l = contentSeen.get(v).get(e.id) || [], many = e.cat === "league" ? l.filter(([x]) => atlasIds.has(x.id)).length : 0;      // a league with three passives shows them as often as one with twelve
      return shuffled(l).slice(0, 24).map(([x, w]) => [x, many && atlasIds.has(x.id) ? Math.max(w, 24 / many) : w]);
    }
    function bondsOf(e, game) {
      const key = game + "|" + e.id;
      if (bondsSeen.has(key)) return bondsSeen.get(key);
      const out = [], had = new Set([e.id]), here = x => x.game === "b" || x.game === game, put = (rel, x, w) => { const free = x && here(x) && !had.has(x.id), ws = free ? goodWords(x).filter(v => !e.full.toLowerCase().includes(v.w.toLowerCase())) : [], o = free && (ws[0] || companyWord(x)); if (o && !e.full.toLowerCase().includes(o.w.toLowerCase())) { had.add(x.id); out.push({ rel, x, w: o.w, name: o.name, weight: w, ws }); } };
      const named = (n, cats) => (byName.get(n) || []).find(x => here(x) && cats.includes(x.cat)), WHO = ["boss", "god", "monster"];
      if (e.cat === "league") {      // by the length of the way, as everywhere: what is in it, what its bosses drop, who they are tied to
        for (const [x, d, kind] of leagueRow(e, game, 40)) if (x.cat !== "quote") put(kind === "drops" ? "loot" : kind === "inIt" ? "content" : "kin", x, 12 * FADES ** (d - 1));
        bondsSeen.set(key, out);
        return out;
      }
      for (const who of dropFrom.get(e.name) || []) if (!dropsElsewhere(who, e.name, game)) put("drops", named(who, WHO) || named(who.split(",")[0], WHO), 12);
      if (WHO.includes(e.cat)) for (const n of shuffled([...(dropsOf.get(e.name) || []), ...(dropsOf.get(e.name.split(",")[0]) || [])]).filter(n => !dropsElsewhere(e.name, n, game)).slice(0, 14)) put("loot", named(n, ["unique", "viscera", "base", "mechitem"]), 3);
      // An atlas passive with its league, its people and what is next to it; and the other way round
      for (const [x, w] of atlasTied(e, game)) put("content", x, w);
      if (game === "1") for (const x of shuffled(homeOf().get(e.id) || []).slice(0, 10)) put(e.cat === "place" ? "lives" : "home", x, e.cat === "place" ? 3 : 10);
      for (const x of bossAt.get(e.id) || []) put(e.cat === "place" ? "boss" : "area", x, 10);
      const FROM = { support: "fits", fits: "fits", uniques: "made", people: "folk", allies: "folk", maker: "folk", area: "area", rewards: "loot", near: "near", related: "kin", mechanics: "kin" }, CATS = { fits: ["skill", "support"], made: ["unique"], folk: ["boss", "god"], area: ["place"], loot: ["mechitem", "currency", "socket"], near: ["notable", "keystone"], kin: ["mechanic", "monster", "beast", "mechitem", "currency", "socket", "place"] };
      if (TABLES[e.cat] || e.cat === "unique") for (const g of groupsOf(e, game)) if (FROM[g.cell] && g.why && !g.people) put(FROM[g.cell], named(g.why, CATS[FROM[g.cell]]), g.cell === "maker" ? 1 : 4);
      if (e.cat === "unique") for (const b of wornOn.get(game + "|" + e.name) || []) put("worn", named(b, ["base"]), 4);
      if (e.cat === "god" || e.cat === "boss" || e.cat === "unique") for (const t of loreOf(e)) for (const n of [t.P]) put("folk", entries.find(x => here(x) && (x.cat === "boss" || x.cat === "god") && x.name.split(/[ ,]/)[0] === n), 5);
      if (out.length < 5) for (const x of siblings(e, game).slice(0, 12)) put("kin", x, 2);
      if (out.length < 3) {      // nothing recorded: those of its own people or league
        if (!tagged) groupsOf(entries.find(x => x.cat === "league"), game);
        const tags = e.themes.filter(t => t[0] === "@").concat(e.themes.filter(t => t[0] === "#"));
        for (const t of tags) { const l = ((tagged && tagged.get(t)) || []).filter(x => here(x) && x.cat !== e.cat); if (l.length < 260) for (const x of shuffled(l).slice(0, 5)) put("kin", x, 1); }
      }
      if (bondsSeen.size > 300) bondsSeen.clear();
      bondsSeen.set(key, out);
      return out;
    }
    // x: what it is tied to, a: the pick
    const COMPANY = {
      content: ["{x}And{a}", "{a}Of{x}", "{x}Woke{a}", "{x}Brought{a}", "{a}Beyond{x}", "{x}Knew{a}", "{a}Followed{x}", "{x}LedTo{a}", "{o}{a}", "{a}Before{x}"], home: ["{a}Haunts{x}", "{a}Prowls{x}", "{x}Hides{a}", "{a}From{x}", "{x}Fears{a}", "{a}NeverLeft{x}", "{x}Bred{a}"], lives: ["{x}Haunts{a}", "{x}Prowls{a}", "{a}Hides{x}", "{x}From{a}", "{a}Fears{x}", "{a}Bred{x}"],
      drops: ["{o}{a}", "{a}Of{x}", "TheLast{a}Of{x}", "{x}Guards{a}", "{x}DiedFor{a}", "{a}TornFrom{x}", "{x}LostThe{a}", "{a}Outlived{x}", "{x}Wore{a}"], loot: ["{p}{x}", "{x}Of{a}", "{a}Kept{x}", "{x}TornFrom{a}", "{a}DiedFor{x}", "{a}LostThe{x}"],
      area: ["{a}Haunts{x}", "{a}Rules{x}", "{a}Of{x}", "{x}Fears{a}", "{x}Kneels{t}{a}", "{x}BuriedBy{a}"], boss: ["{x}Haunts{a}", "{x}Rules{a}", "{x}Of{a}", "{a}Fears{x}", "{a}Remembers{x}", "{a}FellTo{x}"],
      fits: ["{a}Fed{x}", "{x}Fed{a}", "{a}Within{x}", "{a}BoundTo{x}", "{x}Through{a}", "{a}Awoke{x}"], made: ["{a}Became{x}", "{x}WasOnce{a}", "{a}Dreams{f}{x}", "{x}Beneath{a}", "{a}BeforeThe{x}"], worn: ["{x}Became{a}", "{a}WasOnce{x}", "{a}Beneath{x}", "{o}{a}"],
      folk: ["{x}And{a}", "{x}Against{a}", "{x}Remembers{a}", "{a}Outlived{x}", "{x}Betrayed{a}", "What{x}OwedTo{a}", "{a}WithoutThe{x}"], near: ["{x}Before{a}", "{x}LedTo{a}", "{a}Beyond{x}", "{x}Taught{a}"], kin: ["{x}Of{a}", "{a}Of{x}", "{x}And{a}", "{a}Beyond{x}", "{x}Knew{a}", "{a}Swallowed{x}", "{o}{a}", "{x}Before{a}", "{a}Followed{x}", "{x}Woke{a}", "{a}Within{x}", "{x}Forgot{a}", "Neither{x}Nor{a}", "{a}Answered{x}", "{x}Became{a}"]
    };
    const COMPANY_JOKES = {
      content: ["{x}ButMostly{a}", "SpeccedInto{a}", "{x}AteMy{a}", "{a}ButNo{x}", "Still{x}No{a}", "{a}Carried{x}", "{x}Owes{a}"], home: ["{a}Owns{x}", "{a}Rents{x}", "Evicted{a}From{x}", "{a}NeverLeft{x}"], lives: ["{x}Owns{a}", "{x}Rents{a}", "Evicted{x}From{a}", "LostIn{a}With{x}"],
      drops: ["{x}OwesMe{a}", "{x}DroppedNo{a}", "{x}StoleMy{a}", "{x}HidMy{a}", "Mugged{x}For{a}", "Still{x}No{a}", "{x}ButNo{a}", "{a}Or{x}Again"], loot: ["{a}OwesMe{x}", "{a}DroppedNo{x}", "{a}HidMy{x}", "Mugged{a}For{x}", "Still{a}No{x}"],
      area: ["{a}Owns{x}", "{a}Rents{x}", "Evicted{a}From{x}", "{x}Without{a}Pls", "LostIn{x}With{a}", "{a}NeverLeft{x}"], boss: ["{x}Owns{a}", "{x}Rents{a}", "Evicted{x}From{a}", "{x}NeverLeft{a}", "LostIn{a}With{x}"],
      fits: ["{x}Needs{a}", "{a}CarriesMy{x}", "{x}NoWait{a}", "{a}OrNo{x}", "{x}MinusThe{a}", "{a}FixedMy{x}"], made: ["{a}MinusThe{x}", "Chanced{a}Into{x}", "{a}NoWait{x}", "ThisIsNo{x}Just{a}"], worn: ["{a}IsJust{x}", "Chanced{x}Into{a}", "{x}NoWait{a}"],
      folk: ["{x}Blames{a}", "{x}Dumped{a}", "{a}Owes{x}Rent", "{x}Sold{a}", "{x}StoleMy{a}"], near: ["{x}ThenOops{a}", "{a}AndMaybe{x}", "SkippedThe{x}For{a}"], kin: ["{x}AteMy{a}", "{x}ButMostly{a}", "{a}OrMaybe{x}", "{a}Dumped{x}", "NotThe{x}The{a}", "{x}Taxed{a}", "{a}Ghosted{x}", "{x}SatOnMy{a}", "{a}Blames{x}", "{x}Carried{a}", "{a}TrippedOn{x}", "Mostly{x}Some{a}", "{x}AndHis{a}", "{a}Owes{x}"]
    };
    function pairTale(c) {      // two picks together: by what ties them if something does, else side by side
      const l = shuffled(c.picks || []).filter(x => !["meta", "build", "quote", "class", "mtx", "expansion"].includes(x.cat)), [x, a] = c.tie ? [c.tie.x, c.tie.a] : l;
      if (!a) return null;
      const tie = c.tie || a.cat !== "own" && bondsOf(a, c.game).find(b => b.x === x), p = mixNoun(x), q = mixNoun(a), rel = tie ? tie.rel : "kin";
      if (!p || !q || !okWord(p.w) && x.cat !== "own" || !okWord(q.w) && a.cat !== "own" || sameSaid(p.w, q.w) || sameSaid(q.w, p.w)) return null;
      let form = pick((c.tone === "silly" || (c.tone === "mixed" && Math.random() < 0.35) ? COMPANY_JOKES : COMPANY)[rel]);
      if ((p.name || q.name) && /The|My/.test(form)) form = form.replace(/(?:The|My)(?=\{)/g, "");
      if (/^\{o/.test(form) && !p.name) form = form.replace("{o}", "{x}");
      if (/[^su]s$/.test(/^\{x/.test(form) ? p.w : q.w) && /\}(?:Haunts|Prowls|Rules|Hides|Fears|Kneels|Guards|Remembers|Dreams|Owns|Rents|Owes|Needs|Carries|Blames|WasOnce|IsJust)/.test(form)) return null;
      const name = form.replace("{t}", "To").replace("{f}", "Of").replace("{o}", ownerForm(p.w)).replace("{p}", ownerForm(q.w)).replace("{x}", p.w).replace("{a}", q.w), words = [[p.w, x], [q.w, a]];
      return mixName("company", name, name.indexOf(p.w) < name.indexOf(q.w) ? words : words.reverse(), c.recent);
    }
    function companyTale(c) {
      if (c.picks && c.picks.length > 1) return pairTale(c);
      const e = c.e;
      if (!e || ["own", "meta", "build", "quote", "class", "mtx", "expansion"].includes(e.cat)) return null;
      const l = bondsOf(e, c.game);
      if (!l.length || (l.length < 3 && Math.random() < 0.6)) return null;
      let b = pickWeighted(l, x => x.weight);
      if (b.ws.length) b = { ...b, ...pick(b.ws) };
      const two = Math.random() < 0.3 ? phrasePair(e, 15) : null, look = !two && Math.random() < 0.18 ? phraseLook(e) : null, own = two ? { w: two, name: false } : mixNoun(e), n = two || MIX_KEEP.has(e.cat) ? [] : mixWords(e, c.game).n;
      if (look && !sameSaid(look, b.w)) return mixName("company", look + b.w, [[look, e], [b.w, b.x]], c.recent);      // ScreamingSirus: how the pick is, on what it is tied to
      const o = own && (!n.length || Math.random() < 0.65) ? own : n.length ? { w: pick(n), name: false } : null;
      if (!o || [...splitCamel(o.w)].some(w => sameSaid(w, b.w) || sameSaid(b.w, w))) return null;
      let form = pick((c.tone === "silly" ? COMPANY_JOKES : c.tone === "mixed" && Math.random() < 0.35 ? COMPANY_JOKES : COMPANY)[b.rel]);
      if (o.name && /(?:The|My)\{a/.test(form) || b.name && /(?:The|My)\{x/.test(form)) form = form.replace(/(?:The|My)(?=\{)/g, "");
      if (/^\{o/.test(form) && !b.name) form = form.replace("{o}", "{x}");
      const many = w => /[^su]s$/.test(w) && !THEMES.NAMES.has(w), lead = /^\{x/.test(form) ? b.w : o.w;
      if (many(lead) && /\}(?:Haunts|Prowls|Rules|Hides|Fears|Kneels|Guards|Remembers|Dreams|Owns|Rents|Owes|Needs|Carries|Blames|WasOnce|IsJust)/.test(form)) return null;
      const name = form.replace("{t}", "To").replace("{f}", "Of").replace("{o}", ownerForm(b.w)).replace("{p}", ownerForm(o.w)).replace("{x}", b.w).replace("{a}", o.w), words = [[b.w, b.x], [o.w, e]];
      return mixName("company", name, name.indexOf(b.w) < name.indexOf(o.w) ? words : words.reverse(), c.recent);
    }
