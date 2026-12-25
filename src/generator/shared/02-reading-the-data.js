  /* ---------- parsing ---------- */

  // Written as steps, so a page can fit the long list in between frames (see createGeneratorAsync)
  function* parseSteps(text, classes, extraText) {
    const entries = [];
    let id = 0;
    const readText = function* (txt, extra) {
      let cat = "misc", n = 0;
      for (const raw of txt.split(/\r?\n/)) {
        if (++n % 100 === 0) yield;
        const line = raw.trim();
        if (!line) continue;
        if (line.startsWith("#")) { cat = line.slice(1).trim(); continue; }
        const m = line.match(/^([12b])\s+([^[{|]+?)(?:\s*\[([^\]]*)\])?(?:\s*\{([^}]*)\})?(?:\s*<([^>]*)>)?(?:\s*\|\s*(.*))?$/);
        if (!m) continue;
        const list = s => (s ? s.split(",").map(x => x.trim()).filter(Boolean) : []);
        const e = makeEntry(id++, m[1], m[2], cat, list(m[3]), false, null, list(m[4]), m[6] || "", list(m[5]).map(k => k.split(":")[0]));
        for (const k of list(m[5])) if (k.includes(":")) (e.onlyIn = e.onlyIn || {})[k.split(":")[0]] = k.split(":")[1];      // flask:1, only so in PoE1
        e.extra = extra;
        entries.push(e);
      }
    };
    yield* readText(text, false);
    // Classes and ascendancies become searchable entries too.
    for (const game of ["1", "2"]) {
      for (const c of classes[game]) {
        entries.push(makeEntry(id++, game, c.name, "class", [c.key], true, null, THEMES.classThemes(c.name)));
        for (const a of c.asc) entries.push(makeEntry(id++, game, a, "class", [c.key], false, c.name, THEMES.classThemes(a)));
      }
    }
    // Generated wiki data comes after the curated list, so curated markers and classes win.
    if (extraText) yield* readText(extraText, true);
    // Merge identical names that exist in both games under the same category.
    const seen = new Map();
    const out = [];
    yield;
    for (const e of entries) {
      const k = e.cat + "|" + e.name.toLowerCase();
      const prev = seen.get(k);
      if (prev) {
        if (prev.game !== e.game) prev.game = "b";
        prev.classes = [...new Set([...prev.classes, ...e.classes])];
        prev.themes = [...new Set([...prev.themes, ...e.themes])].sort((a, b) => (b[0] === "@") - (a[0] === "@"));
        if (!prev.desc) prev.desc = e.desc;
        if (e.onlyIn) prev.onlyIn = { ...e.onlyIn, ...prev.onlyIn };
        const more = e.links.filter(k => !prev.links.includes(k));
        if (more.length) { prev.links = [...prev.links, ...more]; for (const t of prev.tokens) t.themes = [...t.themes, ...more.map(k => "#" + k)]; }
        continue;
      }
      seen.set(k, e);
      out.push(e);
    }
    return out;
  }

  function parse(text, classes, extraText) {
    const steps = parseSteps(text, classes, extraText);
    for (;;) { const s = steps.next(); if (s.done) return s.value; }
  }

  const VERSION = /^(?:Runeforged|Runemastered|Synthesised|Foulborn) /;      // of a base or a unique
  const isTerm = cat => cat === "meta" || cat === "build";
  const DULL_ITEM = new Set("scarab orb key incubator breachstone contract blueprint sentinel fragment piece map tablet stone lockpick net chart coin emblem crest implant relic oil catalyst essence logbook remnant assembly vial box reliquary splinter delirium deafening shrieking screaming muttering whispering wailing weeping astrolabe fossil core brooch".split(" "));
  const LIMB = new Set("head leg arm torso foot hand stomach egg sac hoof bust antenna tail horn eye wing wings appendage descry cube core beast".split(" "));
  // Too long to go beside another word, so they come in shorter forms
  const LONG_WORDS = { overamplification: "Overamplified Amplifier", recrystallisation: "Recrystallised Crystal", immunosuppression: "Immunity Suppressor", electromagnetism: "Electromagnet Magnetism Magnet",
    panquetzaliztli: "Panquetzal Quetzal", counterstancing: "Counterstance", desensitisation: "Desensitised Numbness", resourcefulness: "Resourceful Resources", spaghettification: "Spaghettified Spaghetti",
    acclimatisation: "Acclimatised Climate", triskaidekaphobia: "Triskaideka Thirteen Phobia", physreflectopus: "Reflectopus", earthshattering: "Earthshatter Earthshaker", experimentation: "Experiment Experimenter",
    nonflammability: "Nonflammable Fireproof", prestidigitation: "Prestidigital Conjuror", thermokryptance: "Thermokrypt" };
  // What some are, where their list says too little: "ailment:Unholy Might" -> Buff
  const KINDS = new Map(((typeof window !== "undefined" && window.NOE_KINDS) || "").split(";").filter(Boolean).flatMap(r => { const [cat, kind, names] = r.split(/[:=]/); return names.split(",").map(n => [cat + ":" + n, kind]); }));
  function makeEntry(id, game, rawName, cat, classes, isBaseClass, parentClass, themes, desc, links) {
    let forms = null;
    if (isTerm(cat)) {
      const m = /^(\w+):\s*(.+?)\s*=\s*(.+)$/.exec(rawName);
      rawName = m[2];
      forms = m[3].split(",").map(f => f.trim());
      forms.forEach(f => metaKinds.set(f.replace("~", ""), m[1]));
    }
    const name = rawName.replace(/(^|\s)[@^\-]/g, "$1").replace(/\+/g, " ");
    const entry = { id, game, name, cat, classes, isBaseClass: !!isBaseClass, parentClass: parentClass || null, tokens: [],
      desc: desc || "", links: links && links.length ? links : ["quote", "monster", "mtx", "meta", "class"].includes(cat) ? [] : THEMES.conceptsOfText(name, game) };
    // Themes: explicit {tags} plus whatever the theme rules find in the name.
    // {-chaos}: not that one, whatever its name says. The Chaos Recipe is about orbs, not chaos damage
    const said = themes || [], not = new Set(said.filter(t => t[0] === "-").map(t => t.slice(1)));
    entry.themes = [...new Set([...THEMES.circlesOf(cat === "quote" ? "" : name), ...said.filter(t => t[0] !== "-"), ...THEMES.themesOfText(name), ...entry.links.map(k => "#" + k)])].filter(t => !not.has(t));
    if (KINDS.has(cat + ":" + name)) entry.kind = KINDS.get(cat + ":" + name);
    if (entry.kind === "Bloodline") { entry.themes = entry.themes.filter(t => t !== "blood" && t !== "#bleed"); entry.links = entry.links.filter(k => k !== "bleed" && k !== "blood"); }      // the word, not what it does
    entry.full = name.split(/\s+/).map(w => cap(lettersOnly(w.replace(/'s$/i, "s")))).join("");
    // Quotes ("Scatter before me") are used whole, never split into words.
    if (cat === "quote") return entry;
    // General terms are used as written: MTX, QualityOfLife
    if (forms) {
      // PrivLig~: a joke spelling, searchable but only for Silly names
      const joke = forms.filter(f => f.endsWith("~")).map(f => f.slice(0, -1));
      for (const f of forms) entry.tokens.push({ w: f.replace("~", ""), pos: "n", meta: true, silly: f.endsWith("~"), src: entry, themes: entry.themes });
      if (joke.length) entry.alias = [...entry.desc.toLowerCase().split(", "), ...joke.map(j => j.toLowerCase())];
      return entry;
    }
    // Self-Flagellation is too long as one word, so its halves count separately
    for (let w of rawName.split(/\s+/).flatMap(w => cat !== "quote" && /[a-z]-[A-Z]/.test(w) && lettersOnly(w).length > MAX_WORD ? w.split("-") : [w])) {
      let mark = "";
      if (/^[@^\-]/.test(w)) { mark = w[0]; w = w.slice(1); }
      if (mark === "-") continue;
      const possessive = /'s$/i.test(w);
      const clean = lettersOnly(w.replace(/'s$/i, ""));
      if (clean.length < 3 || clean.length > MAX_WORD || STOP.has(clean.toLowerCase())) continue;
      if (cat === "mechitem" && DULL_ITEM.has(clean.toLowerCase()) && !/^\S+$/.test(rawName)) continue;      // Beyond Scarab of Haemophilia: Haemophilia
      if (cat === "viscera" && LIMB.has(clean.toLowerCase())) continue;      // "Sirus' Head" is about Sirus
      let pos;
      if (mark === "^") pos = "a";
      // "Kongor's" is a person; "Gemcutter's" / "Emperor's" are job titles, so plain nouns.
      else if (mark === "@" || (possessive && !JOB_WORDS.has(clean.toLowerCase()))) pos = "p";
      else pos = isAdjective(clean) && !(cat === "concept" && /^(?:Cold|Chaos)$/.test(rawName)) ? "a" : "n";      // the element, not "a cold one"
      // A word keeps its own themes ("Frost") and inherits its entry's ("Kaom's Heart" -> karui).
      const th = [...new Set([...entry.themes.filter(t => t[0] === "@"), ...THEMES.themesOfWord(clean), ...entry.themes])];
      entry.tokens.push({ w: cap(clean), pos, poss: possessive, src: entry, themes: th });
      // Word forms: "Inoculation" also gives "Inoculated" and "Inoculator".
      if (pos === "n") {
        const forms = wordForms(clean);
        for (const f of forms) {
          if (f.w.length <= MAX_WORD) entry.tokens.push({ w: cap(f.w), pos: f.pos, src: entry, themes: th, derived: true });
        }
        // Looser player-made forms of short words, used now and then: Grief -> Griefed, Griefer.
        if (!forms.length && !PROPER_CATS.has(entry.cat)) for (const f of looseForms(clean)) if (f.pos === "n" ? ER_WORDS.has(f.w) : ED_WORDS.has(f.w) || Object.values(PAST).includes(f.w)) entry.tokens.push({ w: cap(f.w), pos: f.pos, src: entry, themes: th, loose: true });
      }
    }
    // Nothing left of it (Overamplification, Delirium Orb): a shorter form, or its first word
    if (!entry.tokens.length) for (const w of (LONG_WORDS[cat === "mechitem" ? "" : lettersOnly(rawName.replace(/^of /, "")).toLowerCase()] || rawName.split(" ")[0]).split(" ")) {
      const x = lettersOnly(w);
      if (x.length >= 3 && x.length <= MAX_WORD && !STOP.has(x.toLowerCase())) entry.tokens.push({ w: cap(x), pos: /(?:ed|able|ful)$/.test(x) ? "a" : "n", poss: false, src: entry, themes: entry.themes });
    }
    return entry;
  }

  // Derived forms of a noun or verb, only for endings that reliably come from a real "-ate"/"-ify" verb.
  // Verbs that go their own way: Led, not Leaded
  const PAST = { lead: "led", hold: "held", catch: "caught", throw: "thrown", fight: "fought", blow: "blown", break: "broken", deal: "dealt", draw: "drawn", keep: "kept", sweep: "swept", tear: "torn", find: "found", feel: "felt", sleep: "slept", steal: "stolen", split: "split", burst: "burst", cast: "cast", bind: "bound", know: "known", swell: "swollen", stand: "stood", weave: "woven", bend: "bent", drive: "driven", freeze: "frozen", hide: "hidden", bear: "borne", eat: "eaten", give: "given", take: "taken", forge: "forged", speak: "spoken", swear: "sworn", slay: "slain", sing: "sung" };
  // Endings that only look like a verb: Alteration is Altered, and nothing is Multiplicated
  const FORM_FIX = { alterated: "altered", destructed: "destroyed", reducted: "reduced", divinated: "divined", recombinated: "recombined", continuated: "continued", despoliated: "despoiled", determinated: "determined", temperated: "tempered", convected: "", considerated: "", destinated: "destined", desperated: "", inclinated: "inclined", immaculated: "", intricated: "", inveterated: "", ultimated: "", reapplicated: "", applicated: "", multiplicated: "multiplied", liquefacted: "liquefied", malefacted: "", putrefacted: "putrefied", introspected: "", extincted: "", maledicted: "cursed", foliated: "", variegated: "" };
  const NO_FORMS = new Set(("benediction distinction function junction sanction fraction friction fiction action " +
    "faction auction diction jurisdiction satisfaction construction instruction conviction eviction").split(" "));
  function wordForms(word) {
    return rawForms(word).flatMap(f => { const x = FORM_FIX[f.w]; return x === undefined ? [f] : x ? [{ w: x, pos: f.pos }] : []; });
  }
  function rawForms(word) {
    const w = word.toLowerCase();
    if (NO_FORMS.has(w)) return [];
    let m;
    if ((m = /^(.{2,})ification$/.exec(w))) return [{ w: m[1] + "ified", pos: "a" }, { w: m[1] + "ifier", pos: "n" }];   // before "-icat"
    if ((m = /^(.{3,}(?:ulat|inat|ilat|iat|icat|erat|ecrat|ipat|igat|uat|imat|evat|egat|olat))ion$/.exec(w)))
      return [{ w: m[1] + "ed", pos: "a" }, { w: m[1] + "or", pos: "n" }];         // Inoculation -> Inoculated, Inoculator
    if ((m = /^(.{3,}(?:ulat|inat|ilat|iat|icat|erat|ecrat|ipat|igat|uat|imat|evat|egat|olat))e$/.exec(w)))
      return [{ w: m[1] + "ed", pos: "a" }, { w: m[1] + "or", pos: "n" }];         // Exsanguinate -> Exsanguinated, -or
    if ((m = /^(.{2,})ification$/.exec(w)) || (m = /^(.{2,})ify$/.exec(w)))
      return [{ w: m[1] + "ified", pos: "a" }, { w: m[1] + "ifier", pos: "n" }];   // Purification -> Purified, Purifier
    if ((m = /^(.{2,}ruption)$/.exec(w)))
      return [{ w: w.slice(0, -3) + "ed", pos: "a" }, { w: w.slice(0, -3) + "or", pos: "n" }];  // Corruption -> Corrupted
    if ((m = /^(.{3,}ct)ion$/.exec(w)))
      return [{ w: m[1] + "ed", pos: "a" }, { w: m[1] + "or", pos: "n" }];         // Affliction -> Afflicted, Afflictor
    return [];
  }

  // Adjectives that can stand for a group of people: "the Weary", "the Damned", "the Inoculated", "the Fallen".
  // ("the Galvanic" or "the Kinetic" do not work.)
  const NO_GROUP = new Set(("accelerated altered applicated armoured assured bleached bleed bloated blurred bottomless burnished buttressed charged clouded coagulated coated concentrated cooperated crystallised deadly destructed elevated encased " +
    "enhanced extracted fortified frigid fulminated goldmelted hatred heated heavenly heavy honed imbalanced infixed inscribed lacquered melded mercenary overcharged palestitched phased powered projected refined reflected reinforced restricted " +
    "retaliated reverberated ribbed savoured seasoned serrated spearheaded spiny spirited stitched stunforged thickened trained weighted increased added studded spiked planned placed easy dirty clumsy hexwarded ultimated flashy sandy wooden fifty twenty").split(" "));
  function asGroup(adj) {
    const w = adj.toLowerCase();
    if (NO_GROUP.has(w)) return false;
    return EPITHET_OK.has(w) || /(y|ed|en|less)$/.test(w) && !/(ic|al|ive|ent|ant|ing)$/.test(w);
  }

  // "Grief" -> Griefed / Griefer, "Rot" -> Rotted / Rotter, "Pyre" -> Pyred. Not real words, but players talk this way.
  const PROPER_CATS = new Set(["class", "place", "boss", "god"]);
  // Only an -er people would say: Griefer and Rotter, not Orber or Warrer
  const ER_WORDS = new Set(("baller blinker blower lasher snapper drainer dasher flasher bomber stormer slammer crasher blaster leaper reaper crusher sparker thrower splitter " +
    "howler harper sinner reacher scrapper hunter faller blinder chiller maimer sapper shocker stunner hexer gripper pointer boomer watcher charmer blocker leecher hitter trapper " +
    "looter tanker skinner tinker batter ratter stagger marker dropper linker swarmer binder boiler killer bolter slasher grasper stabber marcher feaster roarer sweeper mauler runner " +
    "scourer smasher burster hounder tearer breaker clasher cooler finder clipper gasper opener ripper ducker chanter belter bounder wailer vaulter rusher scorner dreamer holder " +
    "fighter griefer rotter creeper sleeper brewer retcher roller rougher whipper tempter crafter clocker feller driller doubter boxer burner brusher chipper cutter shouter heater " +
    "limiter digger tracker keeper climber patcher grubber grunter spawner camper hoarder gutter filcher curser fanger clawer masker").split(" "));
  // Only an -ed people would say: Griefed and Rotted, not Uponed or Arached
  const ED_WORDS = new Set(("abominated aimed alerted aligned altared arced armed arrowed ashed badded banded barbed beasted belled belted birthed blanked blasted blessed blinded blinked blitzed blocked blooded bloomed blunted blurred bogged boiled bolted bombed bonded boomed booned boxed braided brained branded brewed brushed burned caged called calmed capped chained chanted charmed chilled chipped clashed clasped clawed cleaned cleared clipped cloaked clocked clothed clotted clouded clubbed coated coiled cooled corded cracked crafted cranked crashed crested crowned crushed culled cursed damned dashed dawned debted decked deflected demoned dogged doomed doubted downed drained dreaded dreamed drenched dropped drowned dulled dusked dusted ended eshed fanged feared feasted filthed fired fished flagged flailed flashed flasked fleshed flipped flooded flowed fogged foiled fooled forked formed fouled frosted fueled furred garbed gasped geared gemmed ghosted gifted gilted gloomed goated griefed gripped guarded gulfed gunned gutted hailed handed harmed haunted hawked headed hearted heated helmed hexed hoarded hooded hooked horned hosted hounded howled hulked hunted husked idoled infected inked jacked killed kilned laced lashed laughed leaped leashed leeched limbed linked locked looped looted lunged lusted mailed maimed manned marched marked marred masked mauled meshed mooned mounted murked nulled oathed oiled omened orbed owned packed pacted pained paired pawed peaked pelted pinned pitted plagued planted pooled pronged punched queened quilled rained rasped reaped retched rifted righted ripped risked roared rocked rolled rotted ruined runed rushed rusted sainted sanded sapped scarred scorned scoured scouted scrapped sealed shanked sharded shelled shocked shouted shunned sighted sinned skilled skinned skulled slammed slashed sleeted slimmed slinked slowed smashed smithed snapped snowed sooted souled spanned sparked spawned speared spelled stabbed starred stashed steeled stepped stormed stunned sunned swamped swarmed tanked tempted thinned thorned tinked tombed toothed totemed touched trailed trapped tricked trolled turned tusked twinned vaulted veiled venomed vested viled vowed wailed walled wanted warded warmed warped watched webbed wheeled whipped widowed willed winded wished witched wolfed wounded wrapped wronged wyrmed zapped zealed").split(" "));
  function looseForms(word) {
    const w = word.toLowerCase();
    if (Object.prototype.hasOwnProperty.call(PAST, w)) return [{ w: PAST[w], pos: "a" }, { w: w + "er", pos: "n" }];
    if (w.length < 3 || w.length > 5 || /(s|ed|er|ing|y|ion|ness|ism|ist|or)$/.test(w) || /[aeiou]$/.test(w)) return [];
    const stem = /^[^aeiou]*[aeiou][bdgmnprt]$/.test(w) ? w + w.slice(-1) : w;   // Rot -> Rott-
    return [{ w: stem + "ed", pos: "a" }, { w: stem + "er", pos: "n" }];
  }

  // Which body parts make sense for which creatures, by the creature's word.
  const BODY = [
    [/^(boar|mastodon|mammoth|elephant|walrus|warthog)$/, "Tusk Hide Carcass Skull Hoof"],
    [/^(stag|elk|deer|moose|hart)$/, "Antler Hide Pelt Hoof Carcass"],
    [/^(goat|ram|bull|ox|yak|bison|minotaur)$/, "Horn Hide Hoof Skull Carcass"],
    [/^(bat|bats)$/, "Wing Fang Carcass"],
    [/^(wolf|bear|ursa|hyena|panther|lynx|rat|monkey|baboon|ape|gorilla|silverback|quadrilla|hellion|hound|dog|cat|tiger|lion|leopard|jackal|fox|farrul|sabertooth|beast|wolfhound|bloodhound)$/,
      "Pelt Hide Fang Claw Skull Carcass Paw Tail Heart"],
    [/^(rhoa|vulture|raven|owl|crow|bird|eagle|hawk|harpy|saqawal|parrot|magpie|condor|roc)$/, "Feather Talon Beak Wing Plume Carcass Skull"],
    [/^(scorpion|wasp|hornet)$/, "Stinger Carapace Leg Husk"],
    [/^(spider|arachnid|fenumus|tarantula)$/, "Silk Fang Carapace Leg Husk Eye"],
    [/^(beetle|fly|mantis|locust|centipede|tick|insect|scarab|cicada|moth)$/, "Carapace Leg Mandible Husk Wing"],
    [/^(snake|serpent|viper|cobra|naga|adder|asp|python)$/, "Scale Fang Skin Coil Tail"],
    [/^(wyvern|drake|dragon|wyrm)$/, "Scale Wing Fang Claw Heart Skull"],
    [/^(crocodile|lizard|basilisk|iguana|salamander|reptile)$/, "Scale Tail Skin Jaw Tooth"],
    [/^(crab|lobster|craiceann|crustacean)$/, "Claw Shell Carapace Leg"],
    [/^(kraken|squid|octopus|jellyfish|cephalopod)$/, "Tentacle Ink Beak Sucker"],
    [/^(fish|shark|eel|piranha|carp|angler)$/, "Fin Scale Jaw Tooth Gill"],
    [/^(skeleton|zombie|ghoul|lich|revenant|corpse|cadaver|mummy|ghast|drowned)$/, "Bone Skull Rib Marrow Carcass Jaw"],
    [/^(giant|troll|ogre|goliath|brute|cyclops|titan)$/, "Skull Tooth Carcass Knuckle Heart Toe"],
    [/^(demon|fiend|imp|devil|daemon)$/, "Horn Heart Tail Hide Claw"]
  ].map(([re, parts]) => [re, parts.split(" ")]);
  const NAMED_BEASTS = new Set(["farrul", "saqawal", "fenumus", "craiceann"]);
  const cap1 = w => w.charAt(0).toUpperCase() + w.slice(1);
  function bodyParts(word) {
    const w = String(word).toLowerCase();
    for (const [re, parts] of BODY) if (re.test(w)) { const b = THEMES.bodyOf && THEMES.bodyOf(cap1(w), "beast"); return b ? [...new Set(parts.concat(b.parts))] : parts; }
    return null;
  }

  const MEME_BEFORE = ["Not", "Certified", "Peak", "Ultra", "Mega", "Lil", "Big", "Average", "Daily", "Eternal", "Ancient"];
  const MEME_AFTER = ["Andy", "Again", "Enjoyer", "Main", "Moment", "Speedrun", "Era", "Arc", "Irl", "Forever", "Deluxe",
    "Prime", "Reborn", "Classic", "Supreme"];
  function memeVariant(p, x) {
    // Open-ended memes take the game word straight on: "IWouldLikeToBuyYour" + "Mageblood".
    if (/(Your|My|To|The|Of|For|A|An|Buy|At)$/.test(p)) return p + x;
    const r = Math.random();
    if (r < 0.3) return x + p;                                        // RitualistSkillIssue
    if (r < 0.5 && !/^(FirstTo|Heisted|Bend|LetMe|Took|Take|Heard|Waiting|Living|Paid|Slam|Brick|Annul|Touch|Press|Carry|Git|JustOne|OneMore|IWould|IsThis|What|Where|Who|Died|Still|Left|Vaal|Corrupt|Alch)|Again$|Me$|It$|Pls$/.test(p)) return p + pick(["Of", "OfThe"]) + x;                // SkillIssueOfKaom
    if (r < 0.75) return p + pick(MEME_AFTER);                        // SkillIssueAndy
    if (r < 0.9) return pick(MEME_BEFORE) + p;                        // NotSkillIssue
    // TwoSkillIssues: only for two-word memes that read as a thing
    if ((p.match(/[A-Z]/g) || []).length === 2 && !/(Pls|Ez|It|Me)$/.test(p)) return pick(COUNTS.filter(n => n !== "Zero")) + plural(p);
    return p + pick(MEME_AFTER);
  }

  /* ---------- random helpers ---------- */

  function pickWeighted(items, weightFn) {
    let total = 0;
    const ws = items.map(it => { const w = Math.max(0, weightFn(it)); total += w; return w; });
    if (total <= 0) return null;
    let r = Math.random() * total;
    for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
    return items[items.length - 1];
  }
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];

