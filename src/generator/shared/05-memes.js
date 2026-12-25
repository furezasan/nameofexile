  /* Reading memes */
  const READ_THINGS = ["Tooltip", "Guide", "PatchNotes", "Wiki", "Mods", "Tree", "Filter", "Manifesto", "Quest", "Dialogue", "Map Mods", "Gem Text", "Stash"];
  function reading(who) {
    const t = lettersOnly(pick(READ_THINGS).split(" ").map(cap).join("")), r = Math.random();
    const pl = who === "Exile" ? "Exiles" : plural(who);
    const forms = [
      "ReadingIsOp", "ReadingIsOverrated", "ReadingIsHard", "ReadingIsForNerds", "LiteracyIsOp", "LiteracyIsBroken", "ICantRead",
      "CantRead", "CantReadWontRead", "WhoReads", "NoReading", "Tldr", "Tldr" + who, "TldrJustSlam", "TldrVaalIt", "Illiterate" + who,
      pl + "DontRead", pl + "CantRead", who + "CantRead", who + "DoesntRead", "Never" + "ReadThe" + t, "DidntReadThe" + t,
      "ReadThe" + t + "Pls", "Who" + "Reads" + plural(t), "ReadThe" + t, "ReadThe" + t + who, "SkippedThe" + t, "ImmuneToReading",
      "Reading" + plural(t) + "IsOp", "Tldr" + t];
    return pick(forms);
  }
  /* Hype words and tiers */
  const HYPE_PRE = ["Giga", "Giga", "Max", "Peak", "Huge", "Insane", "Mega", "Ultra", "Hyper", "Turbo", "Absolute", "Unhinged",
    "Cracked", "Goated", "Busted", "Elite", "Supreme", "Mythic", "Prime", "Apex", "Godly", "Omega", "Final", "Endgame", "Mirror", "Six"];
  const TIERS_ALL = ["STier", "SSTier", "STier", "ATier", "BTier", "CTier", "DTier", "FTier", "GodTier", "TopTier", "LowTier", "BottomTier", "ZTier", "MidTier"];
  const MAXXABLE = ["Dps", "Life", "Block", "Res", "Es", "Armour", "Evasion", "Speed", "Crit", "Loot", "Quant", "Rarity", "Spirit", "Mana",
    "Aura", "Charge", "Leech", "Damage", "Juice", "Sanity", "Aura", "Minion", "Totem"];
  function hype(a) {
    const r = Math.random(), isPl = /[^su]s$/.test(a);
    if (r < 0.4) return pick(HYPE_PRE) + a;                                       // GigaTotems, PeakRitualist
    if (r < 0.6) return pick(TIERS_ALL) + a;                                      // STierMinions
    if (r < 0.75) return a + (isPl ? "Are" : "Is") + pick(TIERS_ALL);             // TotemsAreFTier
    if (r < 0.88) return a + pick(["Maxxing", "Maxxer", "Maxxed", "Pilled", "Brained", "Maxxing"]);   // TotemMaxxing, MinionPilled
    return "Max" + pick(MAXXABLE) + pick(["", "", a.length <= 9 ? a : ""]);         // MaxBlock, MaxResTitan
  }
  /* Not enough of something */
  // mass nouns (TooLittle) and countables (TooFew); some fit both via Zero/No
  const LACK_MASS = ["Dps", "Life", "Mana", "Spirit", "Damage", "Armour", "Evasion", "Es", "Light", "Time", "Sleep", "Sanity", "Gold",
    "Loot", "Luck", "Brain", "Clue", "Skill", "Patience", "Juice", "Regen", "Leech", "Ward", "Block", "Speed", "Range", "Accuracy",
    "Iq", "Fun", "Chill", "Defence", "Hope", "Faith", "Mercy", "Shame", "Regret", "Rizz", "Aura"];
  const LACK_COUNT = ["Links", "Sockets", "Charges", "Totems", "Minions", "Divines", "Exalts", "Portals", "Flasks", "Resists",
    "Friends", "Brain Cells", "Points", "Passives", "Jewels", "Mirrors", "Wisps", "Charms", "Skeletons", "Frames", "Deaths",
    "Hours", "Regrets", "Waystones", "Keys", "Supports", "Gems"];
  const isCount = a => LACK_COUNT.includes(a) || /[^s]s$/.test(a);
  function zeroName(a) {
    const r = Math.random();
    if (a === "Dps" && r < 0.5) return pick(["ZDPS", "ZeroDps", "ZDPS", "NoDps"]) + pick(["", "", "Andy", "Gang", "Club", "Build", "Gaming", "Enjoyer"]);
    if (r < 0.55) return "Zero" + a + pick(["", "", "", "Andy", "Gang", "Club", "Build", "Enjoyer", "Needed", "Required", "Left", "Again"]);
    if (r < 0.75) return "Zero" + a + "Zero" + pick(LACK_MASS.concat(LACK_COUNT).filter(x => x !== a && x.length <= 8));   // ZeroLifeZeroRegrets
    return a + pick(isCount(a) ? ["AtZero", "HitZero", "AreZero", "WereZero", "StayZero"] : ["AtZero", "HitZero", "IsZero", "WasZero", "StaysZero"]);                                                // LifeAtZero
  }
  const DEVOTED = ["Martyr", "Martyr", "Pilgrim", "Widow", "Penitent", "Apostate", "Orphan", "Zealot", "Disciple", "Confessor", "Envoy", "Traitor"];
  // DiedToKitava, FlattenedByKitava, LostADuelToARhoa
  function deathName(p) {
    const a = p.w, beast = p.src && p.src.cat === "beast", x = beast && !isMany(a) ? an("A", a) + a : a, r = Math.random();
    if (r < 0.3) return "DiedTo" + a + (Math.random() < 0.3 ? "Again" : "");
    if (p.src && (beast || p.src.cat === "boss")) return pick(["FlattenedBy", "OneShotBy", "LostADuelTo", "HumbledBy", "DeletedBy", "FoldedBy", "ClappedBy", "BulliedBy", "SentToTownBy", "GotSmackedBy"]) + x;
    return pick(["BlameIt" + "On" + a, "DeletedBy" + a, "OneShotBy" + a, "Ripped" + "To" + a, "LostAgainTo" + a, "SentToTownBy" + a, a + "GotMeAgain"]);
  }
  function tooFew(a) {
    const head = isCount(a) ? pick(["TooFew", "NotEnough", "NeverEnough", "RunningLowOn", "WhoTookMy", "OutOf", "MissingMy", "SendMore", "WhereAreMy", "RationingMy"]) : pick(["TooLittle", "NotEnough", "NeverEnough", "RunningLowOn", "WhoTookMy", "OutOf", "MissingMy", "SendMore", "RunningOnNo"]);
    return head + a + (/^(Too|Not|Out|Running|Who)/.test(head) ? pick(["", "", "", "Again"]) : "");
  }
  function noName(a) {
    const r = Math.random();
    if (r < 0.35) return "No" + a + pick(["Gang", "Club", "Build", "Squad", "Andy", "Needed", "Required", "Allowed", "Problem", "Issues", "Zone", "Life"]).replace(/^Life$/, a === "Life" ? "Club" : "Life");
    if (r < 0.55) return "No" + a + "No" + pick(["Problem", "Problems", "Regrets", "Mirror", "Loot", "Fun", "Glory", "Death", "Drama", "Mercy"].filter(x => !x.startsWith(a.replace(/s$/, "")))); // NoLifeNoProblem
    if (r < 0.7) return "NoMore" + a;
    if (r < 0.85) return "Who" + pick(["Needs", "Needs", "Wants"]) + a;
    return "No" + a + pick(["Again", "Ever", "Today", "Forever", "Left", "Tonight"]);
  }
  /* Immunity: ImmuneToFun, CannotBeStunned, FunNegated */
  const IMMUNE_THINGS = ["Fun", "Fun", "Reason", "Logic", "Damage", "Freeze", "Stun", "Chaos", "Bleed", "Poison", "Ignite", "Shock",
    "Curses", "Nerfs", "Patches", "Criticism", "Loot", "Joy", "Fear", "Pain", "Death", "Feedback", "Advice", "Lag", "Rng", "Hope", "Wiki",
    "Fire", "Cold", "Lightning", "Elements", "Knockback", "Slows", "Maps", "Trade", "Guides", "Taxes", "Sleep", "Touching Grass"];
  const CANNOT_BE = ["Stunned", "Frozen", "Shocked", "Ignited", "Poisoned", "Cursed", "Chilled", "Slowed", "Killed", "Stopped",
    "Nerfed", "Saved", "Helped", "Reasoned", "Bothered", "Trusted", "Carried", "Fixed", "Healed", "Loved", "Blinded", "Leeched", "Evaded", "Blocked"];
  function immune(a) {
    const r = Math.random();
    if (r < 0.3) return "ImmuneTo" + a;                                                   // ImmuneToFun
    if (r < 0.45) return a + pick(["Immune", "Immunity", "Proof"]);                       // FreezeImmune
    if (r < 0.6) return pick(["Negated", "Negates", "Negating"]) + a;                     // NegatedDamage
    if (r < 0.72) return a + pick(["Negated", "Nullified", "Denied", "Avoided", "Dodged"]); // FunNegated
    if (r < 0.85) return pick(["CannotBe", "CanNeverBe", "WillNotBe"]) + pick(CANNOT_BE);   // CannotBeStunned
    return pick(["UnaffectedBy", "ImmuneTo", "Ignores", "Unbothered by"]).replace(/ /g, "") + a;   // UnaffectedByCurses
  }
  const STACKABLES = ["Int", "Str", "Dex", "Es", "Mirror", "Armour", "Evasion", "Mana", "Life", "Charge", "Power", "Frenzy", "Spirit", "Div"];
  const ALWAYS_VERBS = ["Mining", "Dying", "Slamming", "Trading", "Crafting", "Rerolling", "Bricking", "Mapping", "Delving",
    "Running", "Dodging", "Blinking", "Looting", "Farming", "Respeccing", "Rolling", "Gambling", "Logging", "Flasking", "Juicing", "Sprinting"];
  const BE_VERBS = ["Bursting", "Popping", "Exploding", "Slapping", "Zooming", "Pulsing", "Melting", "Shining", "Bonking", "Crashing"];
  const BE_THINGS = ["Totems", "Minions", "Mines", "Traps", "Zombies", "Spectres", "Golems", "Flasks", "Ballistas", "Brands",
    "Arrows", "Spears", "Corpses", "Charges", "Heralds", "Curses", "Bolts", "Skeletons", "Grenades"];
  const SKIP_TO = ["Wiki", "Ascendancy", "Lab", "Trials", "Bosses", "Loot", "Crafting", "Ending", "Credits", "Merveil", "Hillock", "Maps", "Endgame", "Atlas", "Kitava", "Mirage", "ActTwo", "ActFour", "Cruel", "TheGoodPart", "Pinnacles", "Ubers", "Interlude", "Waystones", "Sanctum", "Delve", "Heist"];
  const PLAYSTYLES = ["Melee", "Minions", "Totems", "Traps", "Mines", "Bows", "Casters", "Ignite", "Bleed", "Poison",
    "Crit", "Summoner", "Tank", "GlassCannon", "Zoomer", "Slams", "Brands", "Wands", "Crossbows", "Spears", "Shapeshift",
    "Lightning", "Cold", "Chaos", "Fire", "Elemental", "Dot", "Selfcast", "Cwdt", "Righteous", "Aura", "Herald",
    "Warcries", "Ballistas", "Golems", "Spectres", "Sorcery", "Unarmed", "Shields", "Dualwield", "League", "Ssf", "Hardcore"];
  const VERDICTS = ["Op", "Busted", "Broken", "Bad", "Good", "Meta", "Dead", "Trash", "Mid", "Back", "Fine", "Nerfed",
    "Overtuned", "Underrated", "Cracked", "Cooked", "Washed", "Goated"];
  function verdict(a) {
    const plural = /[^su]s$/.test(a) && !/(chaos|arms|ssf|cwdt|glass|bliss|abyss|xesht|ares|fortress)$/i.test(a);
    const is = plural ? "Are" : "Is", v = pick(VERDICTS), r = Math.random();
    if (r < 0.55) return a + is + v;                                   // MinionsAreOp
    if (r < 0.8) return a + is + v + "Actually";                       // FrostWallIsGoodActually
    if (r < 0.92) return a + is + "Actually" + v;                      // RitualistIsActuallyBusted
    return a + (plural ? "WereNever" : "WasNever") + pick(["Bad", "Good", "Op", "Dead", "Balanced"]);  // TotemsWereNeverBad
  }
  // Things that bait players into a build: "BaitedByPatchNotes"
  const BAITERS = ["PatchNotes", "TheTrailer", "TheReveal", "Streamers", "TheManifesto", "Pob", "TheTooltip",
    "Reddit", "TheWiki", "TheLivestream", "Teasers", "TheGuide", "TierLists", "Showcases", "TradeChat"];
  function bait(a) {
    const plural = /[^su]s$/.test(a) && !/(chaos|arms|ssf|cwdt|glass|bliss|abyss|xesht|ares|fortress)$/i.test(a);
    const r = Math.random();
    if (r < 0.35) return a + (plural ? "AreBait" : "IsBait");                       // TrapsAreBait
    if (r < 0.5) return a + (plural ? "WereBait" : "WasBait");                      // ToxicRainWasBait
    if (r < 0.62) return a + (plural ? "AreBaitActually" : "IsBaitActually");
    if (r < 0.85) return "BaitedBy" + a;                                            // BaitedBySlams
    return "BaitedBy" + pick(BAITERS);                                              // BaitedByPatchNotes
  }
  // Dating memes. Waifu/Hubby and BestGirl/BestBoy follow the character's gender.
  const DATE_NPCS = ["Gwennen", "Tujen", "Rog", "Dannig", "Niko", "Alva", "Einhar", "Zana", "Navali", "Jun", "Kirac",
    "Helena", "Oshabi", "Doryani", "Kalandra", "Sin", "Innocence", "Kitava", "Atziri", "Kaom", "Sirus", "Maven"];
  /* Twisting a line: swap who it is about, or who they're with */
  const PERSON_SWAP = { Man: ["Woman", "Exile", "Witch", "God", "King", "Ranger", "Templar", "Beast", "Soul"], Men: ["Women", "Exiles", "Gods", "Kings", "Witches"],
    Woman: ["Man", "Exile", "Witch", "Queen", "Huntress"], Women: ["Men", "Exiles", "Witches"], King: ["Queen", "Exile", "Fool", "God", "Beggar"],
    Queen: ["King", "Exile", "Witch"], Brother: ["Sister", "Exile", "Stranger"], Sister: ["Brother", "Exile", "Stranger"],
    Father: ["Mother"], Mother: ["Father"], Son: ["Daughter", "Heir"], Daughter: ["Son", "Heir"], Lord: ["Lady", "Exile"], Lady: ["Lord"],
    Boy: ["Girl"], Girl: ["Boy"], God: ["Goddess", "Exile", "Man", "Mortal"], Gods: ["Exiles", "Mortals"], Exile: ["Exiles", "Witch", "King", "Man"],
    Child: ["Exile", "Mortal", "Stranger"], One: ["Exile", "Man", "Witch", "Woman", "Soul"] };
  const TWIST_WITH = ["Kaom", "Kitava", "Atziri", "Kalandra", "Doryani", "Gwennen", "Tujen", "Zana", "Navali", "Einhar", "Alva",
    "Niko", "Jun", "Maven", "Sirus", "Innocence", "Piety", "Dominus", "Tasalio", "Ngamahu", "Arakaali", "Hinekora", "Una",
    "Sin", "Shavronne", "Ezomytes", "Wolves", "Strangers", "Friends", "You", "Me", "Kin", "Ghosts", "Corpses", "Totems", "Minions"];
  const ALONE_FOR = ["Together", "Again", "Twice", "Forever", "Tonight", "Daily", "Loudly", "Badly", "Slowly", "Anyway"];
  // More twists, by the line's shape
  // What each class carries and does, for lines they speak
  const CLASS_GEAR = {
    "1": { scion: "Tree Jewel Sword Flask Passives", marauder: "Mace Axe Totem Warcry Fists Slam", ranger: "Bow Quiver Arrow Flask Ballista",
      witch: "Wand Zombies Skeletons Curse Spectre Golem", duelist: "Sword Axe Banner Impale Blade Shield", templar: "Staff Sceptre Shield Totem Brand Faith",
      shadow: "Dagger Claw Trap Mine Poison Knife" },
    "2": { ranger: "Bow Quiver Arrow Flask Evasion", huntress: "Spear Buckler Rhoa Javelin Parry Bleed", warrior: "Mace Shield Totem Warcry Slam Hammer",
      duelist: "Sword Axe Blade Shield Banner", mercenary: "Crossbow Grenade Bolts Ammo Turret", druid: "Talisman Staff Bear Wolf Wyvern Antler",
      witch: "Wand Sceptre Minions Skeletons Curse Hellhound", sorceress: "Staff Wand Focus Spark Comet Orb", shadow: "Dagger Claw Trap Poison Knife",
      monk: "Quarterstaff Bell Fists Palm Combo" }
  };
  // ...and what the well-known characters are about
  const NPC_THINGS = { tujen: "Haggle Artifacts Coinage Offer Discount", rog: "Crafting Reforge Upgrade Suffix", gwennen: "Gamble Mageblood Wares Unidentified",
    dannig: "Logbook Expedition", alva: "Temple Incursion Corruption Altar", einhar: "Beasts Net Bestiary Menagerie", kirac: "Maps Scouting Atlas",
    zana: "Maps Atlas Shaper", jun: "Syndicate Betrayal Intelligence", niko: "Sulphite Darkness Delve Azurite", navali: "Prophecy SilverCoin",
    cassia: "Blight Oils Towers", trialmaster: "Ultimatum Wager Corruption Chaos", maven: "Splinters Orb Witness Collection", squire: "Sword Shield Armour",
    faustus: "Gold Currency Trade", doryani: "Precursors Corruption Machine Vaal", atziri: "Sacrifice Vaal Mirror Blood", piety: "Experiments Malachai Gem",
    raven: "Feather Mist Omen", kulemak: "Abyss Depths Lich", sirus: "Storm Meteor", hillock: "Beach Twig", izaro: "Labyrinth Goddess Trap",
    lilly: "Gems", tarkleigh: "Gate", nessa: "Fish", malachai: "Nightmare Beast", dominus: "Touch Ascension", innocence: "Light Faith", kitava: "Hunger Feast Corn" };
  // Words of a line that can give way: what follows The/My/Your..., and Me/You/It/Them as the object
  const DETERMINER = /^(The|My|Your|Our|His|Her|Their|This|No|More|Another)$/;
  const NOT_THINGS = /^(I|Ones|Ive|Im|You|He|She|We|They|It|What|Such|Need|Is|Are|Was|Be|Of|To|In|And|Or|One|Own|Way|Time|Same|Very|Only|Last|First|Next|Will|Can|Cant|Must|Not|No|My|Your|The|A|All|Longer|Matter|Doubt|Good|Old|Poor|Little|Best|Better|Than|Then|Quick|Easy|Fast|Clear|Right|Wrong|Enough|Would|Should|Could|Once|Matters|Special|Alone|Too|So|Ends|Here|There|Now)$/;
  const GOES_ON = /^(Is|Are|Was|Were|Of|To|In|On|At|And|For|With|Will|Wont|Has|Have|From|Shall|Must|Never|Now|Again|Exile|Once|Soon|Down|Up|Out|Away|Apart|Back|Into|Upon|Before|Until|Forever|Alone|Yourself|Like|Remains|Remain|Awaits|Calls|Hungers|Burns|Weeps|Lies|Comes|Falls|Dies)$/;
  const NOT_BEFORE_IT = /^(On|In|At|Of|To|For|With|By|Is|Was|And|Do|Did|Does|If|Let|That|When|As|So|But|Then|Now|Will|Can|Could|Would|Should|Are|What|How|Why|Like|From)$/;
  function relSpots(s) {
    const w = s.match(/[A-Z][a-z]*/g);
    if (!w || w.join("") !== s || w.length < 2) return null;
    const at = [];
    for (let i = 1; i < w.length; i++) {
      const x = w[i], prev = w[i - 1];
      if (i < w.length - 1 && !GOES_ON.test(w[i + 1])) continue;      // the word has to close its part of the sentence: not "This brings joy"
      if (DETERMINER.test(prev) && x.length >= 3 && !NOT_THINGS.test(x) && !/(ing|ed|ly|est)$/.test(x)) at.push(i);
      else if ((x === "Me" || x === "Em" || x === "Them" || x === "It" || x === "Him") && prev.length > 2 && !NOT_BEFORE_IT.test(prev)) at.push(i);
      else if (x === "You" && i === w.length - 1 && prev.length > 2 && !NOT_BEFORE_IT.test(prev)) at.push(i);
    }
    return at.length ? { w, at } : null;
  }

  const TARGETS = ["Kaom", "Kitava", "Atziri", "Kalandra", "Doryani", "Gwennen", "Tujen", "Zana", "Navali", "Einhar", "Alva",
    "Niko", "Jun", "Maven", "Sirus", "Innocence", "Piety", "Dominus", "Shaper", "Elder", "Ngamahu", "Arakaali", "Hinekora",
    "Brutus", "Merveil", "Izaro", "Xesht", "Zarokh", "Ultimatum", "Everyone", "Nobody", "Exile", "Exiles", "Ghosts", "Minions"];
  const FOR_MASCOTS = ["Kitava", "Gwennen", "TheMinions", "TheLoot", "TheDivs", "TheMirror", "TheTotems", "Tujen", "TheBoys",
    "TheMeta", "Science", "TheLeague", "Exiles", "Wraeclast", "TheGrind", "Atziri", "TheVaal", "Kalandra", "TheTink", "Ninja", "TheStash"];
  const LORE_NOUNS = ["Vaal", "Mirror", "Abyss", "Void", "Atlas", "Map", "Loot", "Totem", "Flame", "Pyre", "Wolf", "Storm", "Ash",
    "Blood", "Bone", "Crown", "Exile", "Maven", "Breach", "Ritual", "Delirium", "Stash", "Grave", "Tide", "Sun", "Moon", "Serpent"];
  const FLIP = { Never: "Always", Always: "Never", None: "All", Nothing: "Everything", Everything: "Nothing", Nobody: "Everybody",
    Everybody: "Nobody", Everyone: "Nobody", Cannot: "Can", Cant: "Can", Wont: "Will", Nowhere: "Everywhere" };
  const IAM_ROLES = ["Bricked", "Broke", "Lagging", "Overleveled", "Underleveled", "Juiced", "Cooked", "Washed", "TheMeta", "Rich",
    "Poor", "Corrupted", "Mirrored", "Nerfed", "Buffed", "Afk", "Lost", "Late", "Inevitable", "Built", "Different", "TheLoot"];
  const GAME_VERBS = ["Vendor", "Slam", "Brick", "Vaal", "Annul", "Divine", "Scour", "Reroll", "Respec", "Salvage", "Chance", "Juice", "Mirror", "Sell", "Craft"];
  const MY_MASS = ["Mana", "Spirit", "Luck", "Sanity", "League", "Map", "Build", "Stash", "Loot", "Patience", "Wallet", "Gold", "Juice", "Life", "Rng"];
  const LIKE_A = ["Zoomer", "Minion", "Totem", "Exile", "Rhoa", "Goat", "Ghost", "Witch", "Hillock", "Boss", "Tink", "Bot", "Wolf", "Crab"];
  const OBJECTS = ["TheLab", "TheMap", "Kitava", "TheBoss", "TheMaven", "TheLoot", "TheTrade", "ThePatch", "TheStash", "TheVendor"];
  const INSULTS = { Fool: "Exile", Fools: "Exiles", Coward: "Exile", Cowards: "Exiles", Mortal: "Exile", Mortals: "Exiles", Wretch: "Exile", Worm: "Exile", Whelp: "Exile" };
  const NUM_SWAP = { One: ["Ten", "Zero", "Two"], Two: ["Ten", "Zero", "Six", "Twelve"], Three: ["Six", "Ten", "Zero"], First: ["Second", "Last", "Tenth", "Hundredth"],
    Last: ["First", "Second", "Tenth"], Second: ["Tenth", "Last", "First"], Third: ["Tenth", "Last"], Ten: ["Zero", "Twenty", "Hundred"], Hundred: ["Zero", "Thousand"] };
  const TAILS = ["Exile", "Again", "Forever", "Today", "Twice", "Daily", "Anyway"];
  function twistOptions(s) {
    const w = s.match(/[A-Z][a-z]*/g);
    if (!w || w.join("") !== s || w.length < 2) return [];
    const opts = [], n = w.length, last = w[n - 1];
    const set = (i, v) => () => { const c = w.slice(); c[i] = v(); return c; };
    // who it's about (longer lines only: short ones change too much)
    if (n >= 3) w.forEach((x, i) => { if (PERSON_SWAP[x] && w[i + 1] !== "Tier" && !(x === "One" && w[i - 1] !== "No")) opts.push(set(i, () => pick(PERSON_SWAP[x]))); });   // NoOne -> NoWitch
    const ai = w.indexOf("Alone");
    if (ai >= 0) { opts.push(set(ai, () => "With" + pick(TWIST_WITH))); opts.push(set(ai, () => pick(ALONE_FOR))); }
    // 1. who it's aimed at: KillMe -> KillKaom; ChaosAidMe -> ChaosAidPiety
    if ((last === "Me" || last === "You") && n <= 6) opts.push(set(n - 1, () => pick(TARGETS)));
    // 2. who it's for: ForKitava -> ForTheLoot
    if (w[0] === "For" && n <= 3) opts.push(() => ["For", pick(FOR_MASCOTS)]);
    // 3. X of the Y: swap either end
    const oi = w.indexOf("Of");
    if (oi > 0 && oi < n - 1) {
      const yi = w[oi + 1] === "The" && oi + 2 < n ? oi + 2 : oi + 1;
      if (yi === n - 1 && !/^(Them|Us|You|It|Me|Him|Her|War|Course)$/.test(w[yi])) opts.push(set(yi, () => pick(LORE_NOUNS)));
      if (oi === 1 || (oi === 2 && w[0] === "The")) opts.push(set(oi - 1, () => pick(["Power", "Eye", "Heart", "Wrath", "Hand", "Ghost", "Loot", "Curse", "Song", "Last"])));
    }
    // 4. turn it around: Never <-> Always, All -> No
    w.forEach((x, i) => { if (FLIP[x]) opts.push(set(i, () => FLIP[x])); });
    if (w[0] === "All" && n >= 3 && !/^(The|My|Our|Your|These|This|Is|Are|You|I|We|That|Of)$/.test(w[1])) opts.push(set(0, () => "No"));
    // 5. I am / I'll: a new role, or game talk
    if ((w[0] === "I" && w[1] === "Am" && n <= 4) || (w[0] === "Im" && n <= 3))
      if (/^(Im|Am|Not|So|Too|Still|Already|The|A|An|No|Your|My)$/.test(w[n - 2])) opts.push(set(n - 1, () => pick(/^(The|No|Your|My|A|An)$/.test(w[n - 2]) ? ["Meta", "Loot", "Problem", "Carry", "Boss", "Tink", "Exile", "Mirror", "Lag", "Patch"] : IAM_ROLES)));
    const vi = w[0] === "Ill" ? 1 : w[0] === "I" && w[1] === "Will" ? 2 : -1;
    if (vi > 0 && vi < n && !/^(Not|Never|Be|Have|Always|Only|Show|Give|Tell|Make)$/.test(w[vi]) && (vi === n - 1 || /^(You|Them|It|The|Your|My|This|That|Everything|All|Him|Her|Us|Em)$/.test(w[vi + 1]))) opts.push(set(vi, () => pick(inThisGame(GAME_VERBS))));
    // 6. My X runs dry -> MyManaRunsDry
    if (w[0] === "My" && n >= 3) opts.push(set(1, () => pick(MY_MASS)));
    // 7. commands: a new target, a new "like a", a new insult
    w.forEach((x, i) => {
      if ((x === "Em" || x === "Them" || x === "It") && i > 0 && i < 3 && (i === n - 1 || /^(With|In|Up|Down|Out|Off|Away|From|To|For|On|Back|Over|Again|Exile|Now)$/.test(w[i + 1]) && !(w[i + 1] === "Now" && i + 2 < n)) && !/^(On|In|At|Of|To|For|With|By|Is|Its|Thats|If|Was|And|But|So|Do|Did|Make|Take|Nail|Got)$/.test(w[i - 1]))
        opts.push(set(i, () => pick(OBJECTS)));
      if (x === "A" && w[i - 1] === "Like" && i < n - 1) opts.push(set(i + 1, () => pick(LIKE_A)));
      if (INSULTS[x]) opts.push(set(i, () => INSULTS[x]));
    });
    // 8. Too/So lines get a tail
    if ((w[0] === "Too" || w[0] === "So") && n <= 4) opts.push(() => w.concat(pick(TAILS)));
    // 9. numbers move, but not in OneTwoThreeFreeze
    if (w.filter(x => NUM_SWAP[x]).length < 2)
    w.forEach((x, i) => {
      if (!NUM_SWAP[x]) return;
      if ((x === "Last" || x === "First" || x === "Second" || x === "Third") && !/^(The|My|Our|Your|His|Her|Their|A)$/.test(w[i - 1] || "")) return;
      if (x === "One" && /^(No|Every|Any|Some|The|This|That|Which)$/.test(w[i - 1] || "")) return;
      if (x === "One") {                                                              // one hit -> ten hits; "the frail one" is nobody's count
        if (i !== n - 2 || /^(Of|By|More|Day|Who|Is|Will|Last|With|To|And|Way)$/.test(last)) return;
        opts.push(() => { const c = w.slice(); c[i] = pick(NUM_SWAP.One); c[n - 1] = plural(last); return c; });
        return;
      }
      opts.push(set(i, () => pick(NUM_SWAP[x])));
    });
    // 10. echo, only for short cries with nothing else to twist: KillMeKillMe, NoNoNoExile
    if (!opts.length && n === 2 && s.length <= 8 && /^(Kill|Die|Burn|Run|Rise|Kneel|Go|Come|Fight|No|Yes|More|Again|Now|Help|Stop|Wait|Get)$/.test(w[0]))
      opts.push(() => w.concat(w));
    if (w[0] === "No" && n <= 4 && /^(Time|Place|Way|More|Mercy|Escape|Hope|Rest|Chance|Fear|Pain|Retreat|Surrender|Quarter)$/.test(w[1]))
      opts.push(() => ["No", "No"].concat(w));                                     // NoNoNoTimeToWaste
    return opts;
  }
  function twistLine(s) {
    const opts = twistOptions(s);
    for (let k = 0; k < 4 && opts.length; k++) {
      const out = pick(opts)().join("");
      if (out !== s && out.length <= MAX_LEN && out.length >= MIN_LEN) return out;
    }
    return null;
  }
  function dating(a) {
    const f = FEMALE.has(a.toLowerCase());
    return pick([
      a + "IsWaifu", a + "IsHubby", a + "IsBae", "MyWaifu" + a, "MyHubby" + a, "SimpFor" + a, a + "Simp",
      "BrokeUpWith" + a, "DumpedBy" + a, "GhostedBy" + a, "MarriedTo" + a, "Dating" + a, "CrushOn" + a,
      "InLoveWith" + a, a + "ImHome", a + "NoticeMe", a + "CallMe", "DivorcedFrom" + a, "SwipedRightOn" + a,
      "BestGirl" + a, "BestBoy" + a, "Mrs" + a, "Mr" + a
    ].filter(s => f ? !/(Hubby|BestBoy|^Mr[A-Z])/.test(s) : !/(Waifu|BestGirl|^Mrs)/.test(s)));
  }
