
  const THEMES = window.NOE_THEMES || { themesOfText: () => [], themesOfWord: () => [] };
  // What a word is, from the one list of that (data/word-kinds.txt): wordsThatAre("women")("Atziri"). Capitals don't matter
  const KINDS_OF_WORDS = new Map((window.NOE_WORD_KINDS || "").split("|").map(l => { const i = l.indexOf(":"); return [l.slice(0, i), l.slice(i + 1).split(" ")]; }));
  function wordsThatAre(...kinds) {      // or a list of ours
    const words = new Set(kinds.flatMap(k => { const l = Array.isArray(k) ? k.map(w => w.toLowerCase()) : KINDS_OF_WORDS.get(k); if (!l) throw new Error("No [" + k + "] in data/word-kinds.txt"); return l; })), is = w => words.has(String(w).toLowerCase());
    is.words = words; return is;
  }
  // Longest single word used from a game name (the finished name is still capped at 23 letters).
  const MAX_WORD = 14;
  // Possessive words that are roles, not people: "Gemcutter's Prism", "Emperor's Vigilance".
  const JOB_WORDS = wordsThatAre("jobs");
  const SMALL = wordsThatAre("small");

  const ADJ_WORDS = wordsThatAre("describing");
  const NOT_ADJ = wordsThatAre("not describing");
  const ADJ_SUFFIX = /(ous|ic|ed|al|ful|less|ive|ing)$/i;

  // Generic glue words (not from the game data) used by some templates.
  const SUFFIXES = ["bane", "born", "blood", "heart", "fang", "song", "ward", "walker", "caller", "bringer",
    "weaver", "mancer", "lord", "maw", "fall", "forge", "shade", "thorn", "brand", "wrath", "tongue", "fist", "spawn", "skin"];
  const TITLES = ["Heir", "Child", "Herald", "Echo", "Hand", "Voice", "Blade", "Scourge", "Shade", "Spawn", "Will",
    "Fist", "Eye", "Bane", "Wrath", "Vessel", "Warden", "Chosen", "Ember", "Ash", "Thorn", "Oath", "Fury"];

  const EPITHETS = ["Unbroken", "Forsaken", "Undying", "Exiled", "Fallen", "Risen", "Hollow", "Accursed", "Unchained",
    "Ascended", "Forgotten", "Damned", "Defiant", "Relentless", "Merciless", "Wretched", "Unyielding", "Deathless"];

  // Data adjectives that work as "Kaom the ___" / "The ___".
  const EPITHET_OK = wordsThatAre("for a person");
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
  const BASE_DULL = wordsThatAre("dull of bases");     // words of bases that say nothing alone
  const NODE_DULL = wordsThatAre("dull of passives");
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
    if (NOT_ADJ(w)) return false;
    if (ADJ_WORDS(w)) return true;
    return ADJ_SUFFIX.test(w) && w.length > 4;
  }

