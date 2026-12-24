  const JOBS = ["Candlemaker", "Gravedigger", "Lamplighter", "Bellringer", "Bonesetter", "Witchfinder", "Ferryman",
    "Gemcutter", "Glassblower", "Tanner", "Weaver", "Miner", "Fisher", "Butcher", "Smith", "Hunter", "Shepherd",
    "Beekeeper", "Tollkeeper", "Ratcatcher", "Embalmer", "Chandler", "Cartographer", "Torchbearer"];
  const ORDINALS = ["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Ninth", "Last", "Final"];
  const ORD_THINGS = ["Ring", "Circle", "Gate", "Seal", "Sign", "Son", "Daughter", "Oath", "Coming", "Night", "Bell",
    "Cut", "Rite", "Trial", "Brand", "Candle", "Crown", "Tide", "Wound", "Sun", "Moon", "Scar", "Song", "Spear", "Eye",
    "Death", "Life", "Vow", "Door", "Step", "Mark", "Verse", "Wave", "Flame", "Sin", "Heir", "Winter", "Hour"];
  // Words that stay singular after "InThe": "KingInTheBlood", not "KingInTheBloods".
  const MASS = new Set(("blood gore bile venom rot plague blight frost ice rime hail sleet chill snow gold steel iron " +
    "stone salt brine moss decay doom malice silence grace glory light purity honour flesh rum ore lunacy frenzy " +
    "smoke fire char kindling static thunder gloom haze fog verisium sand dark ruin fate godhood dust night").split(" "));
  const ONES = ["Man", "One", "Exile", "Soul", "King", "Wolf", "Witch", "Saint", "Sister", "Brother", "Ghost", "Child"];
  const PRONOUNS = ["He", "She", "One", "TheOne"];
  const VERBS = ["Burns", "Bleeds", "Falls", "Walks", "Dies", "Rots", "Freezes", "Hunts", "Prays", "Sleeps", "Drowns",
    "Wanders", "Rises", "Weeps", "Sings", "Kneels", "Howls", "Smoulders", "Waits", "Watches", "Hungers", "Remembers",
    "Endures", "Lingers", "Feasts", "Dreams", "Withers", "Shatters"];
  // How NPCs address the player and others
  const ADDRESSEES = ["Exile", "Exile", "Exile", "Exiles", "Child", "Friend", "Stranger", "Outsider", "Mortal", "Brother",
    "Sister", "Traveller", "Wanderer", "Hunter", "Champion", "Fool", "Pawn", "Heretic", "Savage", "Outcast", "Kin",
    "Survivor", "Wraeclast", "Dearie", "Lad", "Lass", "Boss", "Partner", "Darling", "Little", "Thief", "Hero"];
  const QUOTE_TAILS = ["Again", "Twice", "Daily", "Irl", "Pls", "Forever", "Andy", "Enjoyer", "Speedrun", "Moment", "Arc"];
  const QUOTE_LINKS = ["InThe", "InThe", "InThe", "BeforeThe", "BeyondThe"];
  // Where a spoken line can happen: "BeJudgedInTheDeep"
  const QUOTE_PLACES = ["Void", "Abyss", "Storm", "Pyre", "Deep", "Wilds", "Grave", "Tide", "Dusk", "Dawn", "Hive", "Crypt",
    "Veil", "Hunt", "Dark", "Mist", "Mists", "Ashes", "Flames", "Snow", "Rain", "Ruins", "Swamp", "Temple", "Atlas", "Breach", "Shadows",
    "Depths", "Eclipse", "Sands", "Night", "Fog", "Cold", "Mire", "Tomb", "Campaign", "Hideout", "Lab"];
  // Lines that take a place after them: something is done or happens (Burn, YouWill..., WeFight), and the line isn't left hanging
  const MIXABLE = /^(I|Ill|Im|Ive|You|Youll|Youre|We|Well|They|He|She|It|Its|Let|Lets|Do|Dont|Be|Die|Burn|Kneel|Fight|Fall|Rise|Run|Hide|Bow|Suffer|Drown|Bleed|Feel|Embrace|Behold|Face|Rot|Freeze|Come|Stand|Join|Obey|Sleep|Rest|Scatter|Begone|Perish|Death|Blood|All|Nothing|None|No|There|Wait|Watch|Look|Find|Follow|Walk|Feast|Cower|Beg|Weep|Return|Vanish|Shatter|Stay|Hold|Meet)(?=[A-Z]|$)/;
  const HANGING = /(In|On|At|To|Of|For|With|From|By|The|A|An|And|Or|But|If|Into|Is|Are|Was|My|Your|Our|His|Her|That|This|Here|There|Now|Me|Exile|Eh|Huh|Too|Again|Then|Well|So|Not|Who|What|Why|How|Yet|Inside|Away|Under|Over|Up|Out|Off)$/;

  // Things a build can have an issue with, a diff in, a moment of...
  const MEME_NOUNS = ["Skill", "Mana", "Dps", "Desync", "Spirit", "Gear", "Lag", "Ping", "Build", "Loot", "Filter",
    "Patience", "Brain", "Rng", "Map", "Flask", "Life", "Damage", "Sanity", "Wallet", "Trade", "Resist", "Armour",
    "Evasion", "Dodge", "Ward", "Portal", "Logout", "Respec", "Currency", "Stash", "Tab", "Mirror", "Divine", "Exalt"];
  // "-er" words that are not people: no "CertifiedOrder".
  const NOT_AGENTS = new Set(("order filter ester river power water timber silver amber ember chamber thunder winter " +
    "number hunger anger danger fever ether splinter cinder matter sulphur shelter harbour armour error mirror terror " +
    "horror pallor fervour vigour rancour valour splendor ardour humour labour honour favour flavour colour tremor " +
    "manor tower ether letter weather feather leather never other mother father brother sister border corner").split(" "));
  // What gets counted after a skill: "TenFrostWallKills"
  const TALLIES = ["Kills", "Kills", "Deaths", "Casts", "Procs", "Crits", "Bricks", "Slams", "Hits", "Uses", "Wipes", "Ragequits"];
  // Levels in words, all short enough for "DiedAtLevel...": the classic deaths are near the top.
  const LEVELS = ["One", "Two", "Three", "Five", "Seven", "Nine", "Ten", "Eleven", "Twelve", "Fifteen", "Eighteen", "Twenty",
    "TwentyFive", "Thirty", "ThirtyThree", "Forty", "FortyTwo", "Fifty", "FiftyFive", "Sixty", "SixtyEight", "SixtyNine",
    "Seventy", "SeventyFive", "Eighty", "EightyFive", "EightyNine", "Ninety", "NinetyOne", "NinetyThree", "NinetyFour",
    "NinetyFive", "NinetySix", "NinetySeven", "NinetyEight", "NinetyNine", "NinetyNine", "NinetyNine"];
  // Phrase memes: hand-picked words, and how often a fitting game word stands in instead.
  const PHRASES = {
    use: { words: "Flasks Guard Charms Dodge Brain Portal Movement Curses Auras Warcries Totems Buttons", data: "cthing", plural: true, chance: 0.25 },
    cap: { words: "Resists Block Spirit Suppression Resistances Chaos Armour Evasion Life Spirit Mana Leech Speed Dodge Charges", data: null },
    juice: { words: "Maps Waystones Tablets Atlas Strongboxes Breaches Expeditions Rituals Scarabs Delirium Waystones Breach Legion Harvest Sanctums Abysses", data: null },
    do: { words: "Lab Trials Ascendancy Dailies Bounties Sanctum Uber Homework Taxes Quests Chores Research Math Atlas Missions " +
      "Campaign Interlude Waystones Bestiary Syndicate Pob Flasks Filter Resists", data: null },
    read: { words: "Tooltip PatchNotes Mods MapMods Tree Manifesto Filter Lore Wiki Quests Notables Uniques Stash Guide Dialogue", data: null },
    feed: { words: "Minions Spectres Golems Rhoa Zombies Skeletons Wolves Pets", data: "pet", plural: true, chance: 0.5 },
    path: { words: "Dodging Loading Trading Zooming Desync Building Crafting Dying Slamming Rolling Bricking Juicing  Pathing Rerolling Bossing Delving Heisting Grinding Looting Selling Slamming Gambling Scouring Annulling Leaguestarting Speedrunning Tanking Clipping Lagging " +
      "Mapping Farming Blasting Logging Grinding Sprinting Respeccing Theorycrafting Tinking", data: "mechwhole", chance: 0.3 },
    just: { words: "Vaal Corrupt Slam Sell Craft Annul Chance Brick Respec Sprint Dodge Logout Delete Mirror Scour Reroll Juice " +
      "Alch Exalt Regal Fracture Imprint Recomb Divine Spam Roll Skip Quit Unequip Trade Flip Ship Vendor Salvage Gamble Link Stack Farm", data: null },
    onemore: { words: "Map Run Slam Trial Breach Ritual Vaal Try Waystone Div Respec League Boss Reroll Craft Delve Heist Sanctum Lab Expedition Blight Legion Harvest Tablet Strongbox Abyss Essence Wisp Atlas Slot Socket Link Chance Fossil Altar Wave Floor Round Ascendancy", data: "mechwhole", chance: 0.45 },
    inbefore: { words: "Nerf Nerf Nerf Nerf Ban Ban Ban Ban TheNerf TheBan Nerfs Hotfix Rollback PatchNotes", data: null },
    since: { words: "Drop Drop Drop Drop Div Div Div Div Divine Mirror Exalt Tink Loot Upgrade", data: "item", chance: 0.25 },
    whereis: { words: "Divine Mirror Tink Loot Exalt Div Mageblood Headhunter Sanity Drop Stash Build Exalts Chaos Gold Spirit Life Mana Dps Resists Links Sockets Wisps Map Waystone Portal Corpse Minions Totems Flask Charm Ascendancy Uniques Currency Pants Keys Sextant Scarab Tablet", data: "item", chance: 0.35 },
    ninja: { words: "MyBuild MyTotems Minions Totems Ignite Bleed Crits Loot DropRates Everything", data: "cthing", plural: true, chance: 0.5 },
    stand: { words: "TheBurning Degen Caustic TheFire Chilled Desecrated Shocked Fire Ice TheRed TheGlow TheGoo TheCircle Bubbles Smoke Lightning Puddles TheSlime TheBeam Ground Poison Chaos TheVoid", data: null },
    defence: { words: "Life Armour Evasion Resists Defence Block Dodge Movement Sleep Flasks Spirit Mana Accuracy Leech Regen Recoup Suppression Fortify Endurance Ward Es Barrier Charms Guard Parry Deflection Stun Resolve", data: null },
    feature: { words: "Desync Freeze Lag Stun Rng Death Brick Stunlock Knockback Oneshot Disconnect Rollback Crash Bug Clipping Pathing Ghosting Rubberband Desyncing Leech", data: "mechwhole", chance: 0.45 }
  };
  for (const p of Object.values(PHRASES)) p.words = p.words.trim().split(/\s+/);
  // "An" goes by sound, not spelling: A Useless, A Unique, A One-Shot, An Hour, An Exalt
  function vowelSound(w) {
    if (/^(Use|Usu|Uni|Uti|Uto|Eu|Ewe|Ure|Uri|Uro|One|Once)/i.test(w)) return false;
    if (/^(Hour|Honest|Honou?r|Heir)/i.test(w)) return true;
    return /^[AEIOU]/i.test(w);
  }
  // Verb phrases for crafting jokes. "{a}" becomes the item; a/an is fixed up for "SlamA{a}".
  const BRICK_FORMS = ["Brick{a}", "Bricked{a}", "BrickMy{a}", "BrickedMy{a}", "BrickedAnother{a}", "BrickedYour{a}",
    "IBrickedMy{a}", "BrickingMy{a}", "BrickedMyLast{a}", "BrickedMyOnly{a}", "WhoBrickedMy{a}", "{a}Bricker", "{a}Bricked"];
  const SLAM_FORMS = ["Slam{a}", "SlamMy{a}", "SlamA{a}", "Slammed{a}", "SlammedMy{a}", "SlammedMyLast{a}", "JustSlamMy{a}",
    "ISlammedMy{a}", "SlammingMy{a}", "{a}Slammer", "{a}Slam"];
  const VAAL_FORMS = ["VaalYour{a}", "VaalMy{a}", "VaaledMy{a}", "VaaledYour{a}", "IVaaledMy{a}", "JustVaalYour{a}",
    "VaaledMyLast{a}", "{a}Vaaled"];
  const CLEAN_FORMS = ["CleanYour{a}", "CleanYour{a}", "CleanMy{a}", "CleanedMy{a}", "GoCleanYour{a}", "NeverCleanMy{a}",
    "IClean{a}"];
  const FORM_TAILS = ["Again", "Twice", "Today", "Already", "Somehow", "Daily"];
  function verbForm(forms, a) {
    // One thing at a time: no "BrickedAnotherBoots", no "SlamAGloves"
    const fits = isPlural(a) ? forms.filter(f => !/(A|Another)\{a\}/.test(f)) : forms;
    let s = pick(fits).replace(/A\{a\}/, m => (vowelSound(a) ? "An" : "A") + "{a}").replace("{a}", a);
    if (Math.random() < 0.3 && !/(er|ed|Slam)$/.test(s)) s += pick(FORM_TAILS);
    return s;
  }
  // Crafting, in the past tense the way players say it.
  const CRAFT_VERBS = ["Recombed", "Allflamed", "Reforged", "Essenced", "Exalted", "Annulled", "Chaosed", "Alted",
    "Regaled", "Fractured", "Fossiled", "Harvested", "Benched", "Scoured", "Chanced", "Divined", "Fused", "Omened",
    "Corrupted", "Desecrated", "Catalysted", "Imprinted", "Transmuted", "Augmented", "Rerolled", "Metamodded", "Crafted", "Slammed"];
  // Craftable gear bases: no uniques
  const GEAR = ["Shield", "Helm", "Helmet", "Gloves", "Boots", "Belt", "Amulet", "Ring", "Bow", "Staff", "Wand", "Sceptre",
    "Quiver", "Jewel", "BodyArmour", "Chest", "Focus", "Buckler", "Crossbow", "Spear", "Flail", "Talisman", "Charm",
    "Flask", "Waystone", "Tablet", "Weapon", "Claw", "Dagger", "Mace", "Axe", "Sword", "Gear", "Offhand", "Chestpiece"];
  const MOD_THINGS = ["Res", "Spirit", "Life", "Crit", "Speed", "Es", "Armour", "Evasion", "Damage", "Mana", "Suffix",
    "Prefix", "Mod", "Implicit", "Influence", "Sockets", "Links", "Resists", "Movespeed", "Attributes", "Quality", "Rune"];
  // As many as an item can have: three prefixes, three suffixes, six mods
  const MOD_COUNTS = ["TwoPrefixes", "ThreePrefixes", "TwoSuffixes", "ThreeSuffixes", "MyTwoPrefixes", "MyTwoSuffixes",
    "AllThreePrefixes", "AllThreeSuffixes", "AllMyPrefixes", "AllMySuffixes", "TwoMods", "ThreeMods", "FourMods", "FiveMods",
    "SixMods", "AllSixMods", "AllMyMods"];
  const TIERS = ["TierOne", "TierTwo", "TierThree", "TierZero", "TierTen", "LowTier", "TopTier"];
  const MOD_ADJS = ["Useless", "Wrong", "Good", "Only", "Best", "Perfect", "Last", "Bad", "Dead", "Open", "Hybrid", "Lucky",
    "Cursed", "Blocked", "Fractured", "Godly", "Mid", "Worst"];
  // Mechanics from the data that can actually kill you
  const KILLERS = new Set(["oneshot", "glasscannon", "corruption", "trap", "mine", "minion", "totem", "ballista",
    "stunlock", "heavystun", "corpse", "mapjuicing", "pinnacle", "bossrush", "golem"]);
  // League NPCs that turn up as monsters in the data but don't kill you
  const FRIENDLY = new Set(["alva", "einhar", "kirac", "niko", "navali", "tane", "jun", "zana", "helena", "cassia", "simi", "tujen", "rog", "gwennen", "dannig"]);
  // ...and the classic deaths the data doesn't name
  const DEATH_CAUSES = ["Desync", "Degen", "Reflect", "Lag", "Volatiles", "Porcupines", "OnDeathEffects", "Explosions",
    "TheFloor", "Caustic", "Bleed", "Ignite", "Poison", "Chaos", "OffScreen", "Ping", "Rippy", "Bearers", "Beyond"];
  // Hand-written list words that belong to one game only. The other game's get rare, and never share a name.
  let gameNow = "1";   // the game being generated for; set by generate() and vaal()
  // Words that belong to one game when a hand-written list means them literally ("CheckYourSpirit", "HarvestedMyRune"),
  // though the same word is fine in either game as lore ("SpiritOfTheMist").
  const LIST_ONLY = {};
  ("Alted Alt Scoured Scour Scouring Fused Fusing Chrome Link Scarab Harvest Legion Sextant Bestiary Syndicate Blight Fossil Valdos Kirac Sirus " +
   "Labyrinth Suppression Fortify Cluster Delving Heisting").split(" ").forEach(w => { LIST_ONLY[w.toLowerCase()] = "1"; });
  ("Spirit Rune Focus Buckler Spear Artificer Deflection").split(" ").forEach(w => { LIST_ONLY[w.toLowerCase()] = "2"; });
  function wrongGame(w) {
    const k = String(w).toLowerCase(), one = k.replace(/s$/, "");
    const g = GAME_ONLY[k] || GAME_ONLY[one] || LIST_ONLY[k] || LIST_ONLY[one];
    return !!g && g !== gameNow;
  }
  const inThisGame = list => list.filter(w => !wrongGame(w));
  const GAME_ONLY = {};
  ("Recombed Harvested Fossiled Fossil Fossils Benched Metamodded Imprinted Allflamed Sixlink Sixlinks SixLink Logout " +
   "Keepers Umbra Covens Allflame Lab Influence Links Heist Delve Bounties Metamorph Catalysted Mines Brands Cwdt Righteous Ballistas Herald").split(" ").forEach(w => { GAME_ONLY[w.toLowerCase()] = "1"; });
  ("Waystone Waystones Tablet Tablets Charm Charms Flail Flails Crossbow Crossbows Buckler Spears " +
   "Interlude Waystones Conq Rites Aldur Sprint Sprints Sprinting Dodging Dodgeroll Omened Parry Shapeshift Gemling Chronomancer").split(" ").forEach(w => { GAME_ONLY[w.toLowerCase()] = "2"; });
  // Characters to whom only female titles fit (QueenAtziri, not KingAtziri).
  const FEMALE = new Set(("atziri doedre shavronne kalandra catarina solaris arakaali hinekora navali zana helena merveil " +
    "piety ixchel una maven vorana veritania tora aisling cassia alira gwennen jun").split(" "));
  const MALE_TITLES = new Set("king lord father brother sir mister uncle grandpa prince duke son".split(" "));
  const FEMALE_TITLES = new Set("queen lady mother sister dame auntie granny princess duchess daughter".split(" "));
  // League NPCs: friends, not prey
  const FRIENDLY_NPCS = new Set(["alva", "einhar", "kirac", "niko", "navali", "tane", "jun", "zana", "helena", "cassia",
    "simi", "tujen", "rog", "gwennen", "dannig", "lilly", "oshabi", "sister"]);
  // Playstyles for build verdicts ("MinionsAreOp"); class names and skills fill the slot too.
  // Build shorthand players put in names (RF_Chieftain, CoCAssassin, MyNmCWDTSpark), tagged by game
  const ABBREVS = { "1": ["RF", "CoC", "CWDT", "KB", "LS", "DD", "EK", "TR", "SRS", "BV", "EA", "TS", "CI", "LL", "HoWA", "SST", "FR", "VD", "BF", "SSF",
      "ED", "EDC", "RT", "EQ", "MoM", "LA", "EB", "HoA", "BAMA"],
    "2": ["CoC", "CI", "LL", "ES", "DD", "SSF", "HC", "EV", "CwC", "CoS", "ED", "EDC", "LA", "MoM", "EB", "HotG"] };
  const SHORT_ADJS = ["Bootleg", "Budget", "Lazy", "Secret", "Cheap", "Janky", "Broke", "Tanky", "Zoomy", "Scuffed", "Baby", "League"];
  // Role words after a thing: "MirrorStacker", "BlightAbuser", "ValdoEnjoyer"
  const ROLES = ["Enjoyer", "Enjoyer", "Abuser", "Stacker", "Guy", "King", "Haver", "Lover", "Fan", "Addict", "Hoarder", "Merchant", "Truther", "Believer"];
  const ROLE_PRE = ["YourAverage", "Average", "Secret", "Proud", "Certified", "Professional", "Former", "Local", "Casual"];
  function roleName(a) {
    const role = /(Int|Str|Dex|Es|Mirror|Armour|Evasion|Mana|Life|Charge|Power|Frenzy|Spirit|Div)$/.test(a) && Math.random() < 0.6 ? "Stacker" : pick(ROLES);
    return (Math.random() < 0.4 ? pick(ROLE_PRE) : "") + a + role;
  }
