    /* How players talk: ExarchRush, DelveFarmer, DelvingForFossils, MirrorGoals, DearKitava. All of the group is in this file: how often each style comes up (TALK), what it says (SAYINGS),
       when a saying fits (FITS) and how it is filled. What players rush and what a mechanic drops is in data/player-talk.txt */
    const TALK = {
      // shares: the columns are those of GROUPS. tune: more or less often for some picks
      rush:  { shares: [   7,     7,     8,      0,       4,       4,     5,     0], tries: 3, tune: c => (c.e && (c.e.cat === "unique" || c.e.cat === "skill") ? 0.35 : fewer(c)), make: rushTale },     // ExarchRush, LabRush, ActSixRush, MavenAnyPercent: straight there, or against the clock
      farm:  { shares: [   6,     6,     7,      0,       2,       2,     3,     0], tries: 3, tune: c => (c.e && ["unique", "card", "currency"].includes(c.e.cat) ? 0.4 : fewer(c)), make: farmTale },     // DelveFarmer, FarmerKitava: the same thing, all league long
      loot:  { shares: [   5,     5,     6,      0,       2,       2,     3,     0], tries: 3, tune: c => (c.e && ["unique", "card", "currency"].includes(c.e.cat) ? 0.5 : fewer(c)), make: lootTale },     // DelvingForFossils, GrindingForDivs, BreachedWhale: what it is all for
      goal:  { shares: [   7,     7,     7,      0,     2.5,     2.5,     4,     0], tries: 3, tune: c => fewer(c), make: goalTale },     // MirrorGoals, AboutToHit, GodTierDrops: something to want, and the slam that is surely the one
      quest: { shares: [   4,     0,     5,      0,     2.5,     2.5,     4,     0], tries: 5, tune: c => (c.e && c.e.cat === "quest" ? 3 : 1), make: questTale }     // NoLoveForOldDivs, DearKitava, AnEndToMercy: the shape of a quest's name, about something else
    };
    /* When a saying fits. t: { x: the word, of: what it is, e: whether you picked it, time: it is a time, short: it is cut short, doing: somebody does something } */
    const FITS = {
      opens: () => !curClass,      // nothing in front of it: a class would be
      unnamed: t => !THEMES.NAMES.has(t.x), somebody: t => THEMES.NAMES.has(t.x) || ["boss", "god", "class"].includes(t.of.cat), notPlace: t => !t.of || t.of.cat !== "place",
      notTime: t => !t.time, act: t => !t.time || /^Act/.test(t.x),      // FirstToActSix, not FirstToWeekend
      single: t => !isPlural(t.x), whole: t => !t.short,      // DeliFarmer, never FarmerDeli
      runOn: (t, s) => !t.time && !(t.of && t.of.cat === "own") && /^[A-Z][a-z]{2,8}$/.test(t.x) && !/s$/.test(t.x) && !t.x.endsWith(s.say.split("{x}")[1][0]),      // Mavenrush, not Shaperrush
      notHarvest: t => !/Harvest/.test(t.x), doing: t => t.doing,
      canHit: t => !/^(?:GrindingGear|RNG|DPS|Exile|Uber|Hideout|Stash|Crafting)$/.test(t.x), canDrop: t => !!t.of && ["unique", "currency"].includes(t.of.cat) && t.of.name.includes(t.x),
      does: () => true      // always fits, but says what somebody does: only the class itself goes in front (WitchRushedLab)
    };
    // "words:how often | what it needs of FITS". {x}: what it is about, {xs}: several of them, {t}: a time, {n}: a number, {v}: what you are doing, {l}: the loot
    const sayings = list => list.map(s => { const [, say, often, needs] = /^(\S+):([\d.]+)(?: \| (.+))?$/.exec(s); return { say, often: +often, needs: needs ? needs.split(" ") : [] }; });
    const SAYINGS = {
      rush: {
        mixed: sayings(["{x}Rush:9", "{x}rush:4 | runOn", "{x}Rusher:1.5", "Rush{x}:1.5 | does", "{t}{x}Rush:1.5 | notTime", "Rushed{x}:0.7 | notTime does", "The{x}Rush:1 | notTime opens unnamed notPlace", "FirstTo{x}:1.5 | act does"]),
        silly: sayings(["{x}Rush:5", "{x}rush:3 | runOn", "{x}Rusher:1", "Failed{x}Rush:1.5", "{x}RushAgain:1.2", "Naked{x}Rush:1.2", "{x}RushOrBust:1.2", "{x}RushGoneWrong:1.2", "Slowest{x}Rush:1.2", "{x}RushNoGear:1",
          "Accidental{x}Rush:1", "{t}{x}Rush:1.2 | notTime", "ZeroDps{x}Rush:0.8", "FirstTo{x}:1.5 | act does", "LastTo{x}:0.8 | act does"])
      },
      // Against the clock, as speedrunners and people with work tomorrow say it
      clock: {
        mixed: sayings(["{x}AnyPercent:2", "{x}Speedrun:2", "{x}WorldFirst:2", "WorldFirst{x}:1.2 | notTime", "DayOne{x}:1.2 | notTime", "{n}Minute{x}:1.2 | notTime single", "Sub{n}{x}:1 | notTime single", "{x}ByMidnight:1.2",
          "{x}BeforeDawn:1.5", "{x}TimeTrial:1.2", "{x}PB:1", "{x}WorldRecord:1", "{x}Marathon:0.7", "{x}OnTheClock:0.7"]),
        silly: sayings(["{x}AnyPercent:2", "{x}Speedrun:1", "{x}Glitchless:1", "{x}WRPace:1", "{x}PBOrBust:1", "{x}GoldSplit:0.8", "{x}RunReset:0.8", "{x}BeforeBed:1.2", "{x}BeforeWork:1.2", "{x}AfterWork:1", "{x}PastBedtime:1",
          "{x}InOneSitting:1", "ThreeAm{x}:1.3 | notTime", "LastMinute{x}:1.2 | notTime single", "LunchBreak{x}:1.2 | notTime", "LateFor{x}:1 | notTime does", "OneMore{x}:1 | notTime single",
          "{n}Minute{x}:1 | notTime single", "{n}Hour{x}:0.8 | notTime single", "{x}LoginQueue:0.5"])
      },
      farm: {
        mixed: sayings(["{x}Farmer:7", "Farmer{x}:6 | whole", "{x}farmer:2.5 | runOn", "The{x}Farmer:1.5 | opens unnamed", "{x}Farm:1 | whole", "Farming{xs}:1.2 | whole does", "Old{x}Farmer:1", "{x}Grinder:0.8 | whole",
          "{x}Harvester:1 | whole notHarvest", "FarmerOf{xs}:1.2 | whole does", "{x}TheFarmer:1.5 | whole opens somebody", "{x}Farmhand:0.7 | whole", "LastFarmerOf{xs}:0.6 | whole does"]),
        silly: sayings(["{x}Farmer:4", "Farmer{x}:4 | whole", "{x}farmer:1.5 | runOn", "Simple{x}Farmer:1.2", "Honest{x}Farmer:1.2", "Retired{x}Farmer:1.2", "Broke{x}Farmer:1.2", "Local{x}Farmer:1", "Organic{x}Farmer:1",
          "FreeRange{x}:1.2 | whole", "GrassFed{x}:1.2 | whole", "OldMac{x}:1.2 | whole does", "StillFarming{xs}:1.3 | whole does", "BornToFarm{xs}:1.2 | whole does", "{x}CropsFailed:0.8 | whole",
          "PlantedMy{x}:0.8 | whole does", "{x}FarmSim:0.8 | whole", "{x}FarmerAndy:0.8 | whole", "{x}TheFarmer:1.2 | whole opens somebody", "FarmersMarket{x}:0.7 | whole", "WillFarm{xs}ForDivs:0.8 | whole does",
          "{x}Tractor:0.7 | whole"])
      },
      farmClass: { mixed: sayings(["Farmer{x}:6", "{x}TheFarmer:1.5"]), silly: sayings(["Farmer{x}:4", "{x}TheFarmer:1.2"]) },      // the class is the farmer
      loot: {
        mixed: sayings(["{v}For{l}:8", "Still{v}For{l}:1 | doing", "{v}OnlyFor{l}:0.7 | doing"]),
        silly: sayings(["{v}For{l}:6", "Still{v}For{l}:1.5 | doing", "{v}ForNo{l}:1.3", "{v}ForMy{l}:0.7 | doing", "{v}For{l}Again:0.7", "{v}For{l}Irl:0.5"])
      },
      // TenDaysSinceMageblood
      goal: {
        mixed: sayings(["{x}Goals:6", "AboutToHit{x}:2.5 | canHit does", "AlmostHit{x}:1 | canHit does", "My{x}Goals:0.8 | does"]),
        silly: sayings(["{x}Goals:5", "AboutToHit{x}:2.5 | canHit does", "AlmostHit{x}:1 | canHit does", "{x}GoalsAgain:0.7", "Failed{x}Goals:1", "Unreal{x}Goals:0.5", "Daily{x}Goals:0.8", "Lower{x}Goals:0.6",
          "NextOneIs{x}:1.2 | canHit does", "StillAboutToHit{x}:0.8 | canHit does", "Since{x}:4 | opens canDrop"])
      }
    };
    for (const l of Object.values(SAYINGS)) for (const s of [...l.mixed, ...l.silly]) for (const n of s.needs) if (!FITS[n]) throw new Error(s.say + " needs " + n + ", which FITS doesn't have");
    const sayingFor = (style, c, t) => pickWeighted(SAYINGS[style][c.tone].filter(s => s.needs.every(n => FITS[n](t, s))), s => s.often);

    // ---- What the five have in common
    const PLAYER_TALK = window.NOE_TALK, ofThisGame = c => o => !o.hidden && (o.game === "b" || o.game === c.game), findHere = (c, name, ...cats) => entries.find(o => o.name === name && cats.includes(o.cat) && ofThisGame(c)(o));
    const credit = e => (e ? { id: e.id, name: e.name, cat: e.cat } : null), playersSay = e => (e.name === "Labyrinth" ? "Lab" : (mixNoun(e) || {}).w);
    const wantedNoun = e => (PLAYER_TALK.wanted[e.name] && e.cat !== "unique" ? { w: PLAYER_TALK.wanted[e.name], wanted: true } : mixNoun(e));      // what players call it when they want one
    const inFront = (e, w) => (w && isPlural(w) && !["own", "league", "boss", "god", "unique", "place"].includes(e.cat) ? metaSingular(w) : w);      // FlamewallFarmer, not FlamewallsFarmer
    const picked = (e, w) => ({ x: inFront(e, w), of: e, e, whole: w, all: w });
    const asSaid = (s, t) => (t.whole && !t.short && /\{xs?\}$/.test(s.say) && !s.needs.includes("single") ? t.whole : t.x);      // but FirstToGuardians
    const several = w => (isPlural(w) || UNCOUNTED(w) ? w : plural(w));      // ForDivs, but ForMana
    const canTalk = (c, cats) => !!SAYINGS.rush[c.tone] && (c.e ? !cats || cats.has(c.e.cat) : !c.picks);      // not in Epic, and about one thing
    const classItself = (c, often) => (dice() < often ? classEntry(curAsc && dice() < 0.6 ? curAsc : curClass, c.game) : null), nowAndThen = c => (!c.e && curClass ? classItself(c, 0.3) : null);      // DruidAnyPercent
    const anyRushed = c => { const [name, x] = pick(PLAYER_TALK.rushed[c.game]); return { x, of: findHere(c, name, "boss", "god", "place", "mechanic") }; };
    // The class in front of a name about something else. plain: only the class itself, for what the name goes on to do. told: only what the class is like and who it knows
    function classFirst(c, x, plain, told) {
      const p = knitClass(c), l = (plain ? p.w : told ? [...p.a, ...p.o].filter(o => !p.w.some(x => x.w === o.w)) : [...p.w, ...p.w, ...p.a, ...p.o]).filter(o => !sameSaid(o.w, x)), o = l.length ? pick(l) : null, from = o && sourceOf(p.src(o.w));
      return from ? { w: o.w, from, said: p.o.includes(o) ? (o.the || "") + ownerForm(o.w) : o.w } : null;
    }
    // The finished name. front: { said, w, from } or nothing, parts: [word, what it is from, the word it is short for]
    function talked(style, c, front, words, parts) {
      const name = (front ? front.said : "") + words;
      return RUDE.test(name) ? null : madeOf(name, style, null, [...(front && front.w ? [{ word: front.w, source: front.from }] : []), ...parts.map(([word, of, whole]) => ({ word, ...(whole ? { whole } : {}), source: credit(of) }))], c);
    }

    const RUSH_CATS = new Set(["boss", "god", "place", "league", "mechanic", "own"]), CLOCK_CATS = new Set([...RUSH_CATS, "unique", "skill"]);
    const RUSH_TIMES = "DayOne|HourOne|HourTwo|WeekOne|Midnight|Weekend|Christmas|LeagueStart|Endgame|Campaign|FirstMap|RedMap|LunchBreak|LastMinute".split("|"), ACT_NO = "One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten".split("|");
    function rushTale(c) {
      const e = c.e; if (!canTalk(c, CLOCK_CATS) || e && /\brush/i.test(e.name)) return null;
      const me = nowAndThen(c), clock = !!me || !!e && !RUSH_CATS.has(e.cat) || dice() < 0.45;
      const t = me ? { x: me.full, of: me } : e ? picked(e, playersSay(e)) : dice() < 0.5 ? { x: clock || dice() < 0.6 ? "Act" + pick(ACT_NO.slice(0, c.game === "2" ? 6 : 10)) : pick(RUSH_TIMES), time: true } : anyRushed(c);
      if (!t.x || t.x.length > 12 || !t.of && !t.time) return null;
      const s = sayingFor(clock ? "clock" : "rush", c, t); if (!s) return null;
      t.x = asSaid(s, t);
      const when = s.say.includes("{t}") ? pick(["DayOne", "HourOne", "Midnight", "Weekend"]) : "", front = curClass && !me ? classFirst(c, t.x, s.needs.includes("does")) : null;
      if (curClass && !me && !front) return null;      // whose rush it is: DruidLabRush
      // There are four Voidstones to get: TwoVoidRush, FirstToThreeVoids
      let x = t.x, many = "";
      if (t.of && t.of.name === "Voidstone" && dice() < 0.45 && !s.needs.some(n => n === "single" || n === "runOn")) { many = pick(["One", "Two", "Two", "Three", "Four", "Four"]); x = s.say.endsWith("{x}") && many !== "One" ? "Voids" : "Void"; }
      return talked("rush", c, front, s.say.replace("{t}", when).replace("{n}", pick(["Two", "Five", "Six", "Ten", "Twenty"])).replace("{x}", many + x), [[x, t.of, many && "Voidstone"]]);
    }

    // Leagues only when picked
    const FARM_CATS = new Set(["boss", "god", "place", "league", "mechanic", "own", "beast", "monster", "currency", "mechitem", "socket", "unique", "card"]);
    const FARM_SHORT = new Map(window.NOE_SHORTS.filter(([w]) => /^(?:Delirium|Expedition|Simulacrum)$/.test(w)));      // DeliFarmer, as players say it
    function farmTale(c) {
      const e = c.e; if (!canTalk(c, FARM_CATS) || e && /\bfarm|\bharvester/i.test(e.name)) return null;
      const me = nowAndThen(c); let t;
      if (me) t = { x: me.full, of: me };
      else if (e) t = picked(e, playersSay(e));
      else if (dice() < 0.6) { const [name, w] = pick(PLAYER_TALK.farmed); t = { x: w, of: findHere(c, name, "mechanic", "currency", "mechitem", "socket", "concept", "place"), all: /^(?:Gold|Chaos|Lifeforce)$/.test(w) ? w : plural(w) }; }
      else t = anyRushed(c);
      if (!t.of || !t.x || t.x.length > 12) return null;
      const long = t.x; t.short = t.of.cat !== "own" && dice() < 0.65 && FARM_SHORT.get(long); if (t.short) t.x = t.short;
      const s = sayingFor(me ? "farmClass" : "farm", c, t); if (s) t.x = asSaid(s, t);
      const front = s && curClass && !me ? classFirst(c, t.x, s.needs.includes("does")) : null;
      if (!s || curClass && !me && !front) return null;
      return talked("farm", c, front, s.say.replace("{xs}", t.all || t.x).replace("{x}", t.x), [[t.x, t.of, t.short && long]]);
    }

    const LOOT_ANY = { 1: "Divs Divs Divs Tinks Mirrors Mageblood Exalts Loot Uniques Gold".split(" "), 2: "Divs Divs Divs Tinks Mirrors Exalts Loot Uniques Gold Omens".split(" ") }, LOOT_DOING = "Grinding Grinding Farming Mapping Bossing Gambling Fishing Leveling".split(" ");
    const DONE_TO = "Whale Whale Goblin Racer Noob Crafter Flipper Walrus Goat Chicken Penguin Goldfish Hamster Crab".split(" ");      // a whale breaches anyway
    function lootNamed(l, c) {
      const name = PLAYER_TALK.lootNames[l], one = l.replace(/s$/, ""), here = o => ofThisGame(c)(o) && ["currency", "mechitem", "mechanic", "base", "unique"].includes(o.cat);
      return name ? entries.find(o => o.name === name && here(o)) : entries.find(o => (o.name === l || o.name === one) && here(o)) || entries.find(o => o.name.endsWith(" " + one) && here(o));
    }
    function lootTale(c) {
      const e = c.e, any = LOOT_ANY[c.game === "2" ? 2 : 1]; if (!canTalk(c)) return null;
      const whale = e && e.cat === "meta" && e.name === "Whale", done = e && e.cat !== "own" && PLAYER_TALK.done[e.name];
      if (whale || done && dice() < 0.4) {
        const did = whale ? pick(["Breached", "Breached", "Breached", "Beached", "Blighted", "Corrupted", "Delirious"]) : done, to = whale || e.name === "Breach" && dice() < 0.5 ? "Whale" : pick(DONE_TO);
        const front = curClass ? classFirst(c, to, false) : { said: dice() < 0.2 ? "The" : "" };
        return front && talked("loot", c, front, did + to, [[did, whale ? null : e], [to, whale ? e : null]]);
      }
      let v, l, vFrom = null, lFrom = null, doing = false;      // doing: Grinding, Killing somebody
      if (!e) { doing = true; [v, l] = c.game === "1" && dice() < 0.2 ? ["Delving", pick(["Fossils", "Fossils", "Resonators"])] : [pick(LOOT_DOING), pick(any)]; }
      else {
        const rows = ["league", "place", "expansion"].includes(e.cat) ? PLAYER_TALK.loot.filter(r => r[0] === c.game && r[1] === e.name) : [];
        if (rows.length) { const r = pick(rows); v = r[2]; doing = /ing$/.test(v); vFrom = e; l = dice() < 0.72 ? pick(r[3].split(" ")) : pick(any); }
        else if (["currency", "mechitem", "unique", "card"].includes(e.cat)) {        // the loot itself: GrindingForMageblood
          const w = wantedNoun(e), row = w && PLAYER_TALK.loot.find(r => r[0] === c.game && /ing$/.test(r[2]) && r[3].split(" ").includes(several(w.w)));
          if (!w || w.w.length > 11 || !w.wanted && isAdjective(w.w)) return null;
          v = row && row[2] !== "Breaching" && dice() < 0.6 ? row[2] : pick(LOOT_DOING); l = e.cat === "unique" || w.name || w.w === "Chaos" ? w.w : several(w.w); lFrom = e; doing = true;
        } else if (["boss", "god", "place", "mechanic", "league"].includes(e.cat)) {
          const w = mixNoun(e); if (!w || w.w.length > 11 || isAdjective(w.w) || CLASS_NAMES.has(w.w)) return null;      // the Templar Laboratory is no Templar
          doing = ["boss", "god"].includes(e.cat) && dice() < 0.4; v = (doing ? pick(["Killing", "Farming"]) : "") + w.w; vFrom = e; l = pick(any);
        } else return null;
      }
      const front = curClass ? classFirst(c, v, doing, true) : null; if (curClass && !front) return null;      // WitchDelvingForFossils, but SavageBlightForOils
      const s = sayingFor("loot", c, { x: l, doing }); if (sameSaid(v, l)) return null;
      return talked("loot", c, front, s.say.replace("{v}", v).replace("{l}", l), [[v.replace(/^(?:Killing|Farming)(?=[A-Z])/, ""), vFrom], [l, lFrom || (l === "Splinters" && v !== "Delirium" ? null : lootNamed(l, c))]]);      // Breach and Legion have splinters of their own
    }

    // "word:what it is"
    const wanted = l => l.split("|").map(s => s.split(":"));
    const GOALS = wanted("GrindingGear|GrindingGear|Mirror:Mirror of Kalandra|Mirror:Mirror of Kalandra|RNG:RNG|RNG:RNG|Div:Divine Orb|Mageblood:Mageblood|Headhunter:Headhunter|LevelHundred|SixLink|TierOne|Uber|Hideout:Hideout|Stash:Stash|Loot:Loot|DPS:DPS|Exile|Endgame|Crafting:Crafting|Lootsplosion|MaxBlock");
    const GOD_TIER = wanted("Drops|Drops|Drops|RNG:RNG|RNG:RNG|Loot:Loot|Rolls|Luck|Gear|Slams|Crafts|Juice|Links|DPS:DPS|Build|Reflexes|Map|Exile|Flips|Stash:Stash");      // GodTierDrops, GodTierKitavaDrops
    const ABOUT_TO = "AboutToHit AboutToHit AboutToHit JustAboutToHit StillAboutToHit ThisOneWillHit NextSlamWillHit AboutToHitBig ItsAboutToHit OneMoreAndItHits SwearItsAboutToHit AboutToBrick AlwaysAboutToHit NeverAboutToHit AboutToHitReset".split(" ");
    const GOAL_CATS = new Set(["unique", "currency", "card", "mechitem", "league", "mechanic", "boss", "god", "place", "own", "meta", "socket", "base"]);
    function goalTale(c) {
      const e = c.e; if (!canTalk(c, GOAL_CATS)) return null;
      const me = nowAndThen(c); let x = "", of = me || e;
      if (me) x = me.full;
      else if (e) {
        const t = e.cat === "meta" ? e.tokens.find(t => !t.silly) : null, w = t ? t.w : (wantedNoun(e) || {}).w;
        x = w && e.cat !== "own" && !["league", "boss", "god", "unique"].includes(e.cat) && isPlural(w) && metaSingular(w) !== w ? metaSingular(w) : w;
        if (!x || !PLAYER_TALK.wanted[e.name] && isAdjective(x)) return null;
      } else if (dice() >= 0.3) { const [w, name] = pick(GOALS); x = w; of = name && findHere(c, name, "unique", "currency", "meta", "mechanic"); if (c.game === "2" && w === "Mageblood" && !of) return null; }
      if (x.length > 13) return null;
      let words, plain = false;
      if (dice() < 0.3) {      // GodTierMageblood
        const drops = e && ["boss", "god", "place", "league", "mechanic"].includes(e.cat) && dice() < 0.5;
        if (!e && !me) { const [w, name] = pick(GOD_TIER); x = w; of = name && entries.find(o => o.name === name && o.cat === "meta"); }
        words = pick(/^(?:Drops|Links|Rolls|Slams|Crafts|Flips)$/.test(x) ? ["GodTier{x}", "GodTier{x}", "GodTier{x}", "NotSoGodTier{x}"] : drops ? ["GodTier{x}Drops", "{x}DropsGodTier"] : ["GodTier{x}", "GodTier{x}", "GodTier{x}", e || me ? "{x}IsGodTier" : "AlmostGodTier{x}"]);
      } else {
        const does = e && ["boss", "god", "monster"].includes(e.cat) && dice() < 0.3;      // KitavaAboutToHit
        if (!x) { words = pick(ABOUT_TO); plain = true; }
        else if (does || me && dice() < 0.5) { words = pick(["{x}AboutToHit", "{x}IsAboutToHit"]); plain = true; }
        else if (me) words = "{x}Goals";
        else { const s = sayingFor("goal", c, { x, of, e }); if (!s) return null; words = s.say.replace(/^Since/, () => sinceWhen()); plain = s.needs.includes("does"); }
      }
      const front = curClass && !me ? classFirst(c, x || words, plain) : null; if (curClass && !me && !front) return null;
      return isPlural(x) && /\{x\}Is/.test(words) && /GodTier/.test(words) ? null : talked("goal", c, front, words.replace("{x}", x), [x ? [x, of] : [words, null]]);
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
    const TAKES_THE = /(?:Of|To|In|From|Reaching|Infiltrating)\{x\}$/, placeName = w => THEMES.NAMES.has(w) || PLACE_NAMES(w);
    // SiegeOfOriath, but SiegeOfTheCitadel: never SiegeOfTheIron
    function questPlace(e, w) {
      if (placeName(w)) return { x: w, the: false };
      const x = e.name.replace(/^The /, "").split(/ (?:of|in|at|for) /)[0].split(" ").pop();
      return /^[A-Z][a-z]+$/.test(x) && !isAdjective(x) ? { x, the: !placeName(x) } : null;
    }
    function questTale(c) {
      const e = c.e; if (c.picks && !e || e && (curClass && e.cat !== "quest" || ["meta", "build", "quote", "class", "league", "expansion", "mtx", "prefix", "suffix"].includes(e.cat))) return null;
      const own = e && e.cat === "quest", me = curClass ? classEntry(curAsc && dice() < 0.6 ? curAsc : curClass, c.game) : null;
      if (own && dice() < 0.015) return madeOf(camel(e.name), "quest", null, [{ word: camel(e.name), source: { id: e.id, name: e.name, cat: e.cat } }], c);      // word for word, once in a long while
      const forms = QUEST_FORMS.filter(f => (c.tone !== "epic" || !f.silly) && (!own || f.quest === e.name) && questAt.has(f.quest)); if (!forms.length) return null;
      let x, src = null, kind, the = false;      // the: AscentToTheSwamp, but AscentToPower
      if (e && !own) {
        const w = wantedNoun(e); if (!w || isAdjective(w.w)) return null;
        x = w.w; src = { id: e.id, name: e.name, cat: e.cat };
        kind = e.cat === "place" ? "place" : ["boss", "god"].includes(e.cat) || e.cat !== "unique" && (w.name || THEMES.NAMES.has(x)) ? "who" : isPlural(x) || !UNCOUNTED(x) && ["monster", "beast", "currency", "mechitem", "socket"].includes(e.cat) ? "many" : "thing";
        if (e.cat === "own") kind = "who";      // as typed
        if (kind === "place") { const p = questPlace(e, x); if (!p) return null; ({ x, the } = p); }
        else the = kind === "thing" && !w.name && !THEMES.NAMES.has(x) && !UNCOUNTED(x) && !MASS(x) && !OF_HELD.has(x.toLowerCase()) && !/(?:tude|ty|cy|wth|ery|ry|ance|ence|ness|ion|ment|ism|hood|dom)$/.test(x);      // AscentToDifficulty
      } else {
        const fits = pick(pick(forms).fits); kind = fits;
        if (me && (fits === "who" || !own)) { const p = knitClass(c), l = fits === "who" ? null : p.n.filter(o => QUEST_LORE.thing.includes(o.w)), o = l && l.length ? pick(l) : null; kind = o ? "thing" : "who"; x = o ? o.w : me.full; the = !o; src = o ? sourceOf(p.src(o.w)) : { id: me.id, name: me.name, cat: me.cat }; if (!src) return null; }
        else if (me) return null;      // the class has to show
        else if (fits === "who" || fits === "place") {
          const l = entries.filter(o => (fits === "who" ? ["boss", "god"].includes(o.cat) : o.cat === "place") && !o.hidden && !o.extra && (o.game === "b" || o.game === c.game)), o = pick(l), w = o && mixNoun(o), p = w && (fits === "place" ? questPlace(o, w.w) : (THEMES.NAMES.has(w.w) || w.name) && { x: w.w, the: false }); if (!p) return null;
          ({ x, the } = p); src = { id: o.id, name: o.name, cat: o.cat };
        } else if (c.tone === "silly" && dice() < 0.6) x = pick(QUEST_WORDS[fits]);
        else x = pick(QUEST_LORE[fits]);
      }
      if (kind === "many" && src && !isPlural(x)) x = plural(x);
      if (kind === "thing" && isPlural(x)) kind = "many";
      const l = forms.filter(f => f.fits.includes(kind) && f.form.length - 3 + x.length + (the && TAKES_THE.test(f.form) ? 3 : 0) <= MAX_LEN && !(/^\{x\}s/.test(f.form) && /s$/i.test(x) && e && e.cat === "own")); if (!l.length) return null;
      const f = pick(l), q = questAt.get(f.quest), frame = f.form.replace("{x}", "").replace(/^s(?=[A-Z])/, "");
      if (f.quest.split(/[ ']/).some(w => w.length > 3 && sameSaid(w, x)) && dice() < 0.97) return null;      // that is the quest itself
      if (the && TAKES_THE.test(f.form)) x = "The" + x;
      const name = f.form.startsWith("{x}s") ? ownerForm(x) + frame : f.form.replace("{x}", x), parts = [{ word: frame, source: { id: q.id, name: q.name, cat: q.cat } }, { word: x.replace(/^The(?=[A-Z])/, ""), source: src }];
      return RUDE.test(name) ? null : madeOf(name, "quest", null, f.form.startsWith("{x}") ? parts.reverse() : parts, c);
    }
