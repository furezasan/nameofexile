
  const THEMES = window.NOE_THEMES || { themesOfText: () => [], themesOfWord: () => [] };
  // Longest single word used from a game name (the finished name is still capped at 23 letters).
  const MAX_WORD = 14;
  // Possessive words that are roles, not people: "Gemcutter's Prism", "Emperor's Vigilance".
  const JOB_WORDS = new Set(("gemcutter glassblower armourer armorer blacksmith jeweller jeweler artificer arcanist " +
    "harbinger awakener emperor empress watcher hunter butcher executioner collector explorer traveller wanderer " +
    "soldier warden master maker keeper reaver brewer scholar cartographer alchemist vagrant deceiver seeker " +
    "sentinel archmage warlord conqueror chemist engineer merchant trader gambler prospector surveyor shaper elder " +
    "creator destroyer champion warrior hermit pilgrim jester fool king queen lord lady widow prophet oracle " +
    "magistrate general captain admiral commander sailor smith tinkerer thief assassin hierophant inquisitor").split(" "));
  const STOP = new Set(["of", "the", "a", "an", "to", "and", "for", "in", "on", "with", "from", "at", "by", "all", "over", "that", "was"]);

  const ADJ_WORDS = new Set([
    "holy", "divine", "dark", "cold", "frozen", "chaos", "arctic", "glacial", "toxic", "molten", "infernal",
    "static", "volatile", "sacred", "blessed", "eternal", "ancient", "exalted", "regal", "wild", "grand",
    "greater", "perfect", "pure", "living", "dead", "undying", "hollow", "broken", "bitter", "grim", "vile",
    "black", "white", "red", "grey", "golden", "silver", "dying", "forbidden", "forsaken", "supreme", "wicked",
    "crimson", "uber", "early", "rapid", "veiled", "tainted", "stacked", "skeletal", "spectral", "ethereal",
    "primal", "searing", "bloated", "rotting", "drowned", "sanctified", "caged", "gentle", "original",
    "cyclopean", "solo", "self", "hardcore", "standard", "ruthless", "unholy", "lightless", "temporal",
    "elemental", "ancestral", "necromantic", "imbalanced", "precise", "resolute", "eldritch", "corrupted",
    "righteous", "explosive", "galvanic", "pestilent", "poisonous", "solar", "kinetic", "incendiary",
    "supercharged", "profane", "charged", "permafrost", "falling", "rolling", "killing", "whirling", "gathering",
    "electrocuting", "freezing", "shattering", "splitting", "lancing", "dominating", "enduring", "rallying",
    "purifying", "corrupting", "withering", "burning", "scorching", "volcanic", "seismic", "lethe", "agnostic",
    "third", "last", "risen", "abyssal", "void", "vaal",
    // common "-y" adjectives (a "-y" ending alone is no guide: Fury, Glory, Agony are nouns)
    "weary", "bloody", "icy", "stormy", "hungry", "angry", "mighty", "wary", "hasty", "heavy", "empty", "dusty",
    "rusty", "gloomy", "murky", "misty", "smoky", "fiery", "frosty", "thorny", "stony", "bony", "hoary", "lofty",
    "worthy", "unworthy", "unholy", "lonely", "lovely", "deadly", "ghostly", "ghastly", "sickly", "wily", "steady",
    "ready", "greedy", "needy", "filthy", "wealthy", "healthy", "crafty", "sturdy", "hardy", "ugly", "silly", "shiny"
  ]);
  const NOT_ADJ = new Set([
    "lightning", "ring", "king", "spring", "wing", "sting", "string", "offering", "serpent", "torment",
    "descent", "element", "servant", "giant", "tyrant", "seed", "creed", "steed", "speed", "breed", "greed",
    "portal", "crystal", "metal", "relic", "hive", "ascendant", "harbinger", "covenant", "warden", "talisman",
    "bloodseeker", "pendant", "conduit", "essence", "attunement", "inoculation", "magic", "pact"
  ]);
  const ADJ_SUFFIX = /(ous|ic|ed|al|ful|less|ive|ing)$/i;

  // Generic glue words (not from the game data) used by some templates.
  const SUFFIXES = ["bane", "born", "blood", "heart", "fang", "song", "ward", "walker", "caller", "bringer",
    "weaver", "mancer", "lord", "maw", "fall", "forge", "shade", "thorn", "brand", "wrath", "tongue", "fist", "spawn", "skin"];
  const TITLES = ["Heir", "Child", "Herald", "Echo", "Hand", "Voice", "Blade", "Scourge", "Shade", "Spawn", "Will",
    "Fist", "Eye", "Bane", "Wrath", "Vessel", "Warden", "Chosen", "Ember", "Ash", "Thorn", "Oath", "Fury"];

  const EPITHETS = ["Unbroken", "Forsaken", "Undying", "Exiled", "Fallen", "Risen", "Hollow", "Accursed", "Unchained",
    "Ascended", "Forgotten", "Damned", "Defiant", "Relentless", "Merciless", "Wretched", "Unyielding", "Deathless"];

  // Data adjectives that work as "Kaom the ___" / "The ___".
  const EPITHET_OK = new Set(("undying forsaken corrupted blessed eternal ancient exalted risen hollow broken wicked " +
    "sanctified divine profane unholy righteous forbidden drowned crimson abyssal bloated primal searing volatile " +
    "infernal molten frozen arctic glacial sacred ruthless lightless caged dying").split(" "));
  // "...OfThe ___": beings, factions and places read best here.
  const THEHEAD_CATS = new Set(["boss", "monster", "league", "expansion", "place", "class", "suffix", "beast"]);
  const THE_HEADS = ["Void", "Abyss", "Storm", "Pyre", "Deep", "Wilds", "Grave", "Tide", "Dusk", "Dawn", "Brood",
    "Hive", "Crypt", "Throne", "Veil", "Pack", "Hunt", "Dead", "Damned", "Forsaken", "Fallen", "Exiled", "Lost"];

  const MAX_LEN = 23;
  const OWN_MAX = 23;       // a word of your own that fills the name is the name
  const OTHER_GAME = 0.2;   // weight of the other game's words
  const THEME_BOOST = 6;    // how much likelier a part is when it shares a theme with the first part
  const CLASS_BOOST = 4;    // and likelier again when both parts belong to the same class (tree area, gem colour)
  const KIN_BOOST = 60;     // likelier still when both are named after the same people, god or order (THEMES.circlesOf)
  const RELATED_BOOST = 2.5; // and likelier when its theme is linked in the lore graph (fire <-> Karui)
  const CLASS_NAMED_PICK = 0.18, ASC_NAMED_PICK = 0.28, CLASS_WITH_ONE = 0.6;   // the same with something in Must include, for a class and for an ascendancy
  const CLASS_NAMED = 0.24, GEAR_NAMED = 0.24;     // GEAR: the same for its weapon, attribute or defence
  const GEAR_EPIC = 0.05;   // Epic is about oaths and ashes, not Evasion: gear is rare there, and stats rarer (taste)
  // CLASS_NAMED: with a class chosen, how often the name must hold the class or an ascendancy
  const NODE_NAMED = 0.42;  // with an ascendancy chosen, how often the name is built on one of its passives
  const BASE_DULL = /^(?:Simple|Full|General|Hybrid|Head|Dull|Doubled|Loaded|Hooded|Round|Prime|Bands?|Vise|Hands?|Single|Double|Triple|Left|Loyalty|Standard|Rough|Long|Short|Small|Large|Medium|Wide|Tall|Low|High|Tight|Silks|Linen|Layered|Lined|Buckled|Strapped|Visor|Shoes|Dress)$/;     // words of bases that say nothing alone
  const NODE_DULL = /^(Penetrate|Display|Weapon|Ascendancy|Technique|Specialist|Speciali[sz]ation|Projectile|Proximity|Critical|Effectiveness|Efficiency|Capability|Capacity|Internal|Support|Enhanced|Integrated|Adaptive|Target|Right|Whoever|Watch|Ready|First|Now|Path|Mastery|Training|Gear|Causes|Practices|How|Want|Like|Leave|Lead|Pays|Best|Called|One|Solid|Stay|Use|Cover|Polish|Again|Beyond|More|Than|Style|Styles|Need|Time|Far|Caster|Consideration|Delivery|Form|Way|Years|Formative|Expert|Within|Without|Entrance|Occupying|Multiplying|Shared|Answered|Persistence)$/;
  const HOME_NAMED = 0.6;   // with a class chosen, how often at most the name holds something of its people: Karui, Maraketh, Trarthan
  const THEME_CLASH = 0.25; // and how much rarer when its theme clashes (fire with cold, holy with undead...)
  const CLASHES = { fire: ["cold"], cold: ["fire"], holy: ["undead", "chaos", "void"], undead: ["holy"],
    chaos: ["holy"], void: ["holy"], lightning: [], nature: ["void"] };
  const MIN_LEN = 3;

  function stripDiacritics(s) {
    if (!/[^\x00-\x7f]/.test(s)) return s;     // nearly every name: nothing to strip
    return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function cap(s) {
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  }
  function lettersOnly(s) {
    return stripDiacritics(s).replace(/[^A-Za-z]/g, "");
  }
  function isAdjective(word) {
    const w = word.toLowerCase();
    if (NOT_ADJ.has(w)) return false;
    if (ADJ_WORDS.has(w)) return true;
    return ADJ_SUFFIX.test(w) && w.length > 4;
  }

