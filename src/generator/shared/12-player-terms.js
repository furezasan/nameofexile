  /* ---------- general player terms ("# meta" in the data) ---------- */
  // X is the term as written, S its singular. Each kind of term has its own phrases, joking and serious.
  const META_PHRASES = {
    thing: {
      silly: "SEnjoyer SAndy SAddict SGoblin SponsoredByX WillWorkForX NeedMoreX HereForTheX InItForTheX PathOfX MoreXPlease GiveMeX XBeforeSleep NoXNoParty ThanksForTheX WhoNeedsX",
      serious: "LordOfX HeraldOfX ProphetOfX KeeperOfX ServantOfX MartyrOfX SwornToX BoundByX GodOfX SLord SKing SProphet SOath XOfExile" },
    bad: {
      silly: "DiedToX KilledByX BlameX SVictim SSurvivor SEnjoyer NotXAgain NoMoreXPlease TiltedByX ItWasX ThanksToX AllBecauseOfX",
      serious: "BaneOfX ExiledByX BrokenByX CursedByX ForgedInX HeraldOfX MartyrOfX BornOfX SBane UndoneByX" },
    mode: {
      silly: "StuckInX LivesInX NeverLeftX BackToX SentToX DiedInX LostInX StillInX QuitInX TrappedInX HelpImInX NakedInX BrokeInX CarriedInX BrickedInX WokeUpInX LaggingInX RippedInX SurvivedX MovedToX BannedFromX InvitedToX XSurvivor XVeteran XRefugee XOrBust XBeforeWork XWithdrawal SRegular BlameX",
      serious: "LordOfX ForgedInX BornInX ExiledToX KingOfX GhostOfX HeraldOfX BuriedInX MartyrOfX HeirOfX ScourgeOfX TyrantOfX RisenInX SlainInX FallenInX ProphetOfX TerrorOfX WardenOfX DoomOfX LastOfX" },
    doing: {
      silly: "StillX AlwaysX JustX XEnjoyer XAddict XIsLife NoSleepJustX XInMySleep XAtWork SorryImX QuitMyJobForX CertifiedXAndy",
      serious: "SwornToX ForgedByX GodOfX BornForX MartyrOfX EternalX EndlessX LordOfX BoundToX" },
    who: {
      silly: "CertifiedX ProfessionalX LocalX RetiredX ProudX NotAX JustAX XOfTheYear WorldsWorstX TrustMeImAX RecoveringX PartTimeX UndercoverX",
      serious: "TheXKing KingOfTheP EternalX FallenX UndyingX ExiledX TheLastX GrandX XOfWraeclast BaneOfTheP TheX" },
    build: {
      silly: "XEnjoyer XAndy XAddict StillX JustX SorryImX BudgetX BootlegX JankyX ScuffedX LazyX XOrNothing BuffXPls XIsFine XWasNerfed RipX XGoesBrrr PrayForX",
      serious: "TheXKing LordOfX XLord XProphet SwornToX HeraldOfX XExile ForeverX MartyrOfX XOath BoundByX" },
    own: {
      silly: "XEnjoyer XAndy XMain XMoment CertifiedX NotX JustX SorryImX XSkillIssue BlameX PrayForX XAteMyLoot XVaaledIt XBrickedIt XForgotFlasks RipX XGoesBrrr AskX NotXAgain WhoInvitedX XNoRegrets XWantsDivs WhereIsX XWasHere XDidntReadIt",
      serious: "LordX XTheExile XReborn XTheUnbroken XProphet SwornToX HeraldOfX XTheDamned XTheForsaken ForeverX WrathOfX XOath BoundByX FearX TheLastX XAscendant XUnchained XTheRelentless" },
    trait: {
      silly: "ProudlyX StillX AlwaysX XAndy XEnjoyer XForLife XByChoice SorryImX XAndHappy AccidentallyX",
      serious: "TheXKing ForeverX EternallyX XExile XProphet XLord BornX TheLastXExile" }
  };
  const metaKinds = new Map();   // form -> kind, filled as the data is read
  function metaSingular(w) {
    if (/^[A-Z]+$/.test(w) || ["build", "own"].includes(metaKinds.get(w))) return w;       // DPS, MaxRes
    return /ies$/.test(w) ? w.slice(0, -3) + "y" : /(x|sh|ch)es$/.test(w) ? w.slice(0, -2) : /[^sui]s$/.test(w) ? w.slice(0, -1) : w;   // Hotfixes, Nerfs; not Tetris
  }
  function metaPhrase(w, mood) {
    if (w.length >= 17 && (w.length > 20 || Math.random() < (w.length === 20 ? 0.35 : 0.08))) return w;      // MinimumModifierLevel says it all by itself
    const frame = pick(META_PHRASES[metaKinds.get(w)][mood].split(" ").filter(f => f !== "PathOfX" || !w.startsWith("Path")))
      .replace(/InX$/, /^(DayOne|TheLadder)$/.test(w) ? "OnX" : "InX");   // BornOnDayOne
    const vowel = /^[AEIOU]/.test(w);
    // X, S and P are whole words of their own in the frame: "SKing", "XOfExile", "KingOfTheP"
    return frame.replace(/AX$/, vowel ? "AnX" : "AX").replace(/^S(?=[A-Z])|X|P$/, k => (k === "X" ? w : k === "S" ? metaSingular(w) : plural(w)));
  }
  // The term as one half of a name: LadderReaper, PatchNoteGolem
  const metaStem = w => metaSingular(w).replace(/^The(?=[A-Z])/, "");
  const metaIn = w => (/^(DayOne|TheLadder)$/.test(w) ? "On" : "In") + w;
  // With a class: "WitchStreamer", "SoftcoreWitch", "WitchNeedsLoot"
  function metaClass(w, cls) {
    const kind = metaKinds.get(w);
    if (kind === "who") return pick([cls + w, w + cls]);
    if (kind === "thing") return pick([metaSingular(w) + cls, cls + "Needs" + w, cls + "Wants" + w]);
    if (kind === "bad") return pick([metaSingular(w) + cls, cls + "Hates" + w, cls + "Vs" + w]);
    if (kind === "mode") return pick([w.replace(/^The/, "") + cls, cls + "Of" + w]);
    return w + cls;
  }

  const LOOSE_SLOTS = new Set(["mod", "head", "adj", "edadj", "title", "agent"]);
  // Bits of longer names that mean nothing alone: "That" from Polish That Gear
  const FRAGMENTS = new Set(("that this than them they their your into when while less more against back away upon before naught feel " +
    "down again twice dreamt where want how what whoever taken intensify penetrate iii").split(" "));
  // Tagged as nouns in the data, but they describe
  const DESCRIBES = new Set(("blind polar earthbound forgotten great rough stygian overgrown sandswept fecund " +
    "taut vivid lost sanguine double hybrid foul idle inevitable high holy vigilant compound cool full fresh faster multiple imminent inner intense long open slow slower strong swift unstable urgent abhorrent distant " +
    "cheap efficient fertile fluid fragile old hidden immaculate immutable impossible inextricable irresistible nascent putrid deepest mutable selfish sublime sudden sunken unborn unseen thousand unforeseen complex violent aberrant " +
    "liquid deft fine foulborn incurable opulent pristine raw sibilant starlit singular turbulent solid adjacent adverse clean clever defiant dependable dire direct dirty easy far favourable fearsome feline flashy hard harsh hefty " +
    "incessant indiscriminate innate intricate legendary lifelong lone loose low manifold narrow near noble patient perfectly pliable predatory reusable serpentine silent slippery stale staunch stubborn sustainable tenfold tolerant " +
    "ultimate unquenchable unspeakable unspoken vast vengeant vulgar widespread wooden circular knightly unbearable false ashen aurate callow decrepit devout emergent fetid grizzly hairy imperfect lurid mad mangy mature miserly mutant " +
    "nightmarish noisome petulant putrescent rabid sandworn sandy savvy sentient shaggy sleepy slimy small stormstruck swarthy tangible unearthly virulent wrought young craggy deathly desolate dry eastern loathsome moonlit obscure ornate " +
    "rancid remote reverent solitary stagnant southern northern western upper lower timeworn tranquil walledoff wayward aureate elven intrepid lucent simian pale headed").split(" "));
  // "The Fallen" is a group, "FallenOfBetrayal" isn't
  const NEEDS_THE = new Set("deep dead damned forsaken fallen exiled lost forgotten drowned".split(" "));
  const NOT_ALONE = new Set("ancient greater lesser grand base orb scroll gate one two first last act area level map form side end way part".split(" "));
  // Shown by its whole name, so not "Bleed II" or a name of three words
  const NICE_SUPPORT = e => !/ (I|II|III|IV|V)$|^(Greater|Lesser|Awakened) /.test(e.name) && e.full.length <= 13 && e.name.split(" ").length <= 2;
  const ONE_WORD = tok => !/[\s+]/.test(tok.src.name.trim());
  function slotAccepts(slot, tok) {
    if (tok.fullOnly) return slot === "gem" || (slot === "otherpick" && tok.w.length <= 11);
    if (tok.pos === "j" || slot === "kinsolo") return tok.pos === "j" && slot === "kinsolo";       // a joke that stands for the pick: SpinToWin
    if (tok.many && slot !== "head" && slot !== "opthing" && slot !== "nerfed") return false;      // SpearsOfMercy, never Spearsfang
    const lw = tok.w.toLowerCase();
    if (!tok.quote && !tok.whole && !tok.named && FRAGMENTS.has(lw)) return false;
    if (slot === "jobwho") return tok.cls === true && !tok.loose && !tok.derived;
    if (slot === "faction") return /^(ezomyte|maraketh|karui)$/.test(lw) && !tok.loose;
    if (tok.loose && !LOOSE_SLOTS.has(slot)) return false;
    // General terms ("Microtransactions") only go where the phrase is made for them
    if (tok.meta) {
      const kind = metaKinds.get(tok.w);
      if (slot === "secretword") return /^(Boat League|Fishing Secrets)$/.test(tok.src.name);
      if (slot === "scubaword") return tok.src.name === "Scuba League";
      if (slot === "bootsword") return /^(Boots|Movement Speed)$/.test(tok.src.name);
      if (slot === "slashword") return tok.src.name === "Slash Command";
      if (slot === "twinkword") return /^(Twink|Heirloom)$/.test(tok.w);
      if (slot === "minmaxer") return tok.src.name === "Min-Maxing" && !tok.silly;
      return slot === "metaterm" || (slot === "metathing" && ["thing", "bad", "who"].includes(kind)) ||
        (slot === "metaown" && kind !== "trait") || (slot === "metamode" && kind === "mode") ||
        (slot === "metatrait" && (kind === "trait" || kind === "build"));
    }
    if (slot === "otherwho") return !tok.loose && !tok.derived && tok.w.length <= 10 && (tok.cls === true || slotAccepts("person", tok));
    if (slot === "eight" || slot === "eightshort" || slot === "kinhead") {
      if (tok.loose || tok.derived || tok.poss && tok.pos !== "p" || tok.w.length > (slot === "eight" ? 11 : 9) || tok.w.length < 3 || !["n", "p", "c"].includes(tok.pos) || (slot === "kinhead" && tok.standin)) return false;
      return tok.pos !== "n" || tok.standin || tok.named || (!HEAD_BAD.has(lw) && !NOT_ALONE.has(lw) && ["skill", "mechanic", "beast", "ailment", "concept", "own", "class", "currency", "league", "god", "boss", "place", "unique"].includes(tok.src.cat) && (tok.gear || ONE_WORD(tok) || tok.src.cat === "own" || slot === "kinhead"));
    }
    if (slot === "gem") return !tok.silly && !tok.standin && !tok.derived && !tok.loose && ((tok.src.cat === "support" && NICE_SUPPORT(tok.src)) || (tok.src.cat === "skill" && tok.w === tok.src.full && tok.w.length <= 12));
    if (slot === "otherpick") return !tok.loose && !tok.derived && tok.w.length <= 11 && ["n", "p", "c", "w"].includes(tok.pos);
    if (slot === "minmaxer") return false;
    if (tok.quote && slot !== "quote" && slot !== "mixquote" && slot !== "relquote" && slot !== "shortquote" && slot !== "spkquote" && slot !== "twistquote") return false;
    switch (slot) {
      case "mod":
        if (tok.src.cat === "class") return false;
        if (tok.pos === "a") return true;
        return tok.pos === "n" && tok.w.length <= MOD_OK_LEN && !MOD_BAD.has(lw);
      case "opthing": return tok.w.length <= 13 && !tok.loose && !tok.derived && !tok.silly && (tok.gear === true || (tok.pos === "n" && ["mechanic", "skill"].includes(tok.src.cat) && ONE_WORD(tok) && !HEAD_BAD.has(lw)) || tok.w === "ES");
      case "nerfed": return tok.w.length <= 13 && !tok.loose && !tok.derived && (tok.gear === true || tok.cls === true || (tok.src.cat === "build" && !tok.silly) || (tok.pos === "n" && ["skill", "keystone"].includes(tok.src.cat) && ONE_WORD(tok) && !HEAD_BAD.has(lw)));
      case "chatx": return tok.w.length <= 11 && !tok.loose && !tok.derived && !/^[LW]/.test(tok.w) && (tok.gear === true || tok.cls === true || slotAccepts("memex", tok) || slotAccepts("bossname", tok) || tok.src.cat === "own");
      case "head": return tok.pos === "n" && tok.w.length <= MAX_WORD && !HEAD_BAD.has(lw);
      case "proper": return tok.pos === "p";
      case "short": return (tok.pos === "n" || tok.pos === "p") && tok.w.length <= 8 && !HEAD_BAD.has(lw) && !MOD_BAD.has(lw);
      case "title": return tok.pos === "n" && tok.w.length <= 8 && !HEAD_BAD.has(lw);
      case "cls": return tok.cls === true;
      // a picked skill or item, by its full name: MSPaintCyclone
      case "skillwhole": return !tok.loose && !tok.derived && !tok.meta && !!tok.src && ["skill", "unique", "build"].includes(tok.src.cat) && tok.w === tok.src.full && tok.w.length <= 14;
      case "wearing": return Object.hasOwn(WEAR, wearKey(tok));
      case "wearjoke": return Object.hasOwn(WEAR_JOKES, wearKey(tok));
      case "goodone": return tok.w.length <= 13 && !tok.loose && !tok.derived && !tok.quote && !isPlural(tok.w) && !MASS.has(lw) && !HEAD_BAD.has(lw) && !!tok.src && (tok.cls === true || (tok.pos === "n" && !/^My[A-Z]/.test(tok.w) && (["class", "unique", "base"].includes(tok.src.cat) || /^(Sword|Bow|Axe|Mace|Staff|Quarterstaff|Wand|Sceptre|Dagger|Claw|Spear|Flail|Crossbow|Shield|Buckler|Quiver|Focus|Helmet|Belt|Ring|Amulet|Jewel|Flask|Charm|Talisman|Trap|Mine|Totem|Minion|Spectre)$/.test(tok.w))));
      case "twinkgear": return !tok.loose && !tok.derived && !tok.silly && !!tok.src && tok.src.cat === "unique" && TWINK_WORDS.has(tok.w);
      case "twinkwho": return tok.cls === true && !tok.silly && tok.w.length <= 11;
      case "scuba": return !!tok.src && SCUBA_FROM.test(tok.src.name) && !tok.loose;
      case "bootsbase": return !!tok.src && isBoots(tok.src) && !tok.loose;
      case "krillson": return !!tok.src && /^(Krillson|Winding Pier)/.test(tok.src.name) && !tok.loose;
      case "muleword": return !!tok.src && tok.src.name === "Mule" && !tok.derived && !tok.loose;
      case "oldthing": return !tok.loose && !tok.derived && !tok.silly && !!tok.src && (tok.pos === "n" || tok.pos === "p") && ["league", "expansion", "mechanic", "keystone", "skill", "unique"].includes(tok.src.cat) && tok.w.length <= 12;
      case "talehead": return slotAccepts("thehead", tok) || (tok.pos === "n" && !tok.loose && !tok.derived && tok.w.length <= 11 && !HEAD_BAD.has(lw) && !WEAR_FROM.has(tok.src.name) && ["skill", "unique", "keystone", "mechitem", "mechanic", "build"].includes(tok.src.cat));
      case "thehead": return tok.cls === true ||
        (tok.pos === "n" && tok.w.length <= 10 && !HEAD_BAD.has(lw) && THEHEAD_CATS.has(tok.src.cat) && (tok.named || !/(ity|ness)$|^(entropy|growth|control|focus|maul)$/.test(lw)));
      case "adj": return tok.pos === "a" && tok.src.cat !== "class";
      case "epithet": return tok.pos === "a" && EPITHET_OK.has(lw);
      case "group": return tok.pos === "a" && tok.src.cat !== "class" && asGroup(tok.w);
      case "person": return tok.pos === "p" && tok.w.length <= 12 && !NOT_PEOPLE.has(lw) &&
        (tok.src.cat === "boss" || tok.src.cat === "god" || tok.poss === true);
      case "tiny": return tok.pos === "n" && tok.w.length <= 6 && !HEAD_BAD.has(lw) && !MOD_BAD.has(lw);
      case "folk": return tok.cls === true;
      case "sfx": return tok.sfx === true;
      case "phrase": return tok.phrase === true;
      case "silly": case "qol": return tok.whole === true && tok.src.cat === "mtx" && tok.w.length <= 12;
      // Only real crafting orbs from the data ("Divine" from Divine Orb), not essences or catalysts.
      case "cur": return tok.src.cat === "currency" && tok.pos !== "p" && tok.w.length <= 8 && !HEAD_BAD.has(lw) &&
        !MOD_BAD.has(lw) && /\b(Orb|Prism|Bauble|Mirror|Etcher|Lock)\b/.test(tok.src.name);
      case "item": return tok.src.cat === "unique" && !/\s/.test(tok.src.name) && tok.pos === "n" && tok.w.length <= MAX_WORD;
      case "cthing": return tok.pos === "n" && tok.w.length <= 9 && !HEAD_BAD.has(lw) && !/s$/i.test(lw) &&
        !/en$/i.test(lw) && ["monster", "beast", "skill", "mechanic"].includes(tok.src.cat);
      case "beast": return tok.src.cat === "beast" && tok.w.length <= 13;
      case "creature": return tok.w.length <= 11 && tok.pos !== "p" && !NAMED_BEASTS.has(lw) && !tok.loose && !tok.derived && !!bodyParts(tok.w) &&
        ["beast", "monster", "boss", "mechanic"].includes(tok.src.cat);
      case "area": return tok.whole === true && tok.src.cat === "place" && tok.w.length <= 11 && !NOT_PLACES.has(lw);
      // Only things that can kill you: bosses, beasts, and the deadly mechanics (no "DiedToSixLink")
      case "deathby": return tok.w.length <= 11 && !FRIENDLY.has(lw) && ((tok.pos === "p" && tok.src.cat === "boss") ||
        (tok.whole === true && (tok.src.cat === "beast" || (tok.src.cat === "mechanic" && KILLERS.has(lw)))));
      case "quitter": return tok.whole === true && (tok.src.cat === "league" || tok.src.cat === "mechanic");
      case "killtarget": return tok.w.length <= 12 && tok.pos === "p" && !FRIENDLY_NPCS.has(lw) && (tok.src.cat === "boss" || tok.src.cat === "god");
      case "martyr": return tok.w.length <= 14 && slotAccepts("person", tok);
      case "loremix": return tok.w.length <= 10 && (tok.pos === "n" || tok.pos === "a") && !tok.loose &&
        !HEAD_BAD.has(lw) && !MOD_BAD.has(lw) && tok.src.cat !== "class";
      case "edadj": return tok.pos === "a" && /ed$/i.test(tok.w) && !/^(bleed|sacred|wicked|naked|hundred|crooked|ragged|rugged|jagged|wretched|kindred|red|speed|strongwilled|undead|seed|hatred|destructed|applicated|amplificated|intricated|malefacted|abominated|divinated|cooperated|hearted|hotheaded|headed|considered|placed|ordered|answered|shred|bloodshed|surefooted|called|rationed|increased|unexpected|planned|lobstered|bearded|thickened|added|weighted)$/.test(lw) && tok.w.length <= 12;
      case "quote": return tok.quote === true;
      case "punx": return tok.w.length <= 10 && !tok.loose && !tok.derived && (tok.cls === true || slotAccepts("person", tok) ||
        (tok.pos === "n" && !HEAD_BAD.has(lw) && !MOD_BAD.has(lw)));
      // meme slots
      case "memex": return tok.w.length <= 10 && !HEAD_BAD.has(lw) &&
        ((tok.pos === "n" && !tok.loose && ["skill", "mechanic", "ailment", "concept", "keystone", "currency", "beast"].includes(tok.src.cat)) ||
         (tok.whole === true && tok.src.cat === "mechanic"));
      case "agent": return tok.pos === "n" && /(er|or)$/i.test(tok.w) && tok.w.length >= 6 && tok.w.length <= 11 &&
        !HEAD_BAD.has(lw) && !NOT_AGENTS.has(lw);
      case "spot": case "spotin": {
        if (!["place", "league"].includes(tok.src.cat) || tok.loose || tok.derived || tok.sfx || tok.phrase || tok.w.length > 12) return false;
        const one = !/\s/.test(tok.src.name.trim());
        if (!(one || tok.whole || tok.silly || (tok.src.cat === "league" && tok.pos !== "a"))) return false;
        return !(NOT_PLACES.has(lw) && (slot === "spotin" || tok.pos !== "p"));
      }
      case "actor": return !tok.loose && !tok.derived && (Object.prototype.hasOwnProperty.call(PEOPLES, tok.w) || slotAccepts("person", tok));
      case "heldword": return (tok.pos === "n" || tok.pos === "w") && !tok.loose && OF_HELD.has(lw);
      case "realm": return tok.pos === "p" && !Object.prototype.hasOwnProperty.call(PEOPLES, tok.w) && tok.src.cat === "place" && !tok.loose && tok.w.length <= 11 && !/\s/.test(tok.src.name) && !NOT_PLACES.has(lw);
      case "dbl": return !/^(within|inner|outer|beyond|under)$/.test(lw) && !tok.loose && !tok.derived && !tok.silly && tok.w.length >= 3 && tok.w.length <= 8 && !/^The|[a-z][A-Z]/.test(tok.w) && (tok.cls === true || tok.pos === "p" || tok.src.cat === "league" || (tok.pos === "n" && !HEAD_BAD.has(lw) && !MOD_BAD.has(lw))) &&
        (tok.cls === true || ["own", "skill", "mechanic", "boss", "god", "beast", "monster", "league", "place", "unique", "viscera", "currency", "ailment", "concept", "meta"].includes(tok.src.cat)) && !(tok.cls === true && tok.w.length < 4);
      case "saga": return SAGA_OF.has(lw) && !tok.loose && !tok.derived && (tok.cls === true || ["boss", "beast", "league", "mechanic", "place", "monster"].includes(tok.src.cat)) && !(lw === "viper" && tok.src.cat !== "monster");
      case "mainmech": return MAIN_OF.has(lw) && ["league", "mechanic", "place"].includes(tok.src.cat) && !tok.loose && !/\s/.test(tok.src.name.trim());
      case "bossname": return tok.w.length <= 12 && tok.cls !== true && (slotAccepts("person", tok) || slotAccepts("killtarget", tok));
      case "memewho": return tok.cls === true || (tok.w.length <= 10 && slotAccepts("person", tok));
      case "wasright": return tok.w.length <= 12 && (slotAccepts("person", tok) || slotAccepts("killtarget", tok) ||
        (tok.pos === "n" && !tok.loose && THEHEAD_CATS.has(tok.src.cat) && !HEAD_BAD.has(lw)));
      case "shortquote": return tok.quote === true && tok.w.length <= 14 && MIXABLE.test(tok.w) && !/^((?:[A-Z][a-z]*)+)\1$/.test(tok.w);
      case "leaguetag": return !!tok.src && tok.src.cat === "league";
      case "relquote": return tok.quote === true && tok.w.length <= 21 && / line\b/.test(tok.src.desc || "") && !!relSpots(tok.w);
      case "mixquote": return tok.quote === true && tok.w.length <= 14 && MIXABLE.test(tok.w) && !HANGING.test(tok.w);
      case "shortcls": case "readwho": case "verdictx": case "addressee": return tok.cls === true && tok.w.length <= 11;
      case "twistquote": return tok.quote === true && twistOptions(tok.w).length > 0;
      case "spkquote": return tok.quote === true && tok.w.length <= 14 && / line\b/.test(tok.src.desc || "");
      case "quotetail": return tok.pos === "n" && tok.w.length <= 8 && !tok.loose && !HEAD_BAD.has(lw) && !MOD_BAD.has(lw);
      default: return false;
    }
  }

  // "DiedInTheMuseum", but "DiedInOriath": real place names stand alone, common ones take "The".
  const PLACE_NAMES = new Set(("highgate oriath sarn theopolis utzaal wraeclast ezomyr freythorn kingsmarch maraketh ogham clearfell " +
    "aggorat arastas caertarth holten grimhaven deshar keth rugosa qimah qimar ngakanu maokun tenebria riverhold wolvenhold " +
    "rustbowl bloodwood bramblefall beyond").split(" "));
  // In the area data, but no place to die in: "DiedInOvergrown"
  const NOT_PLACES = new Set(("ezomyte maraketh azmeri karui vaal waystone abomination carcass core cortex decay deserted flotsam freight interlude null overgrown " +
    "siege slash slick snowfall stagnation swarm momentofzen theenslaver theharvest theascent thedescent theclimb thevoyage thepale").split(" "));
  function areaForm(t) {
    const w = t.w;
    return /^The[A-Z]/.test(w) || PLACE_NAMES.has(w.toLowerCase()) || /\w['’](s\b|\s)/.test(t.src.name) ? t : { ...t, w: "The" + w };
  }

  // Whole-name tokens ("TheCoast", "EnergyShield") for patterns that need the full thing.
  const WHOLE_CATS = new Set(["place", "mechanic", "league", "beast", "mtx"]);
  // Leagues players know by one word of the name
  const LEAGUE_SHORT = { "Covens of Umbra": "Covens", "Curse of the Allflame": "Allflame" };
  function wholeToken(e, weight) {
    const w = (e.cat === "league" && LEAGUE_SHORT[e.name]) || e.full;
    if (!WHOLE_CATS.has(e.cat) || w.length < 4 || w.length > 12) return null;
    return { w, pos: "w", whole: true, src: e, weight, themes: e.themes };
  }

  // Pieces of a longer name that work as they are: "The Well of Souls" gives OfSouls and WellOfSouls
  const PHRASE_CATS = new Set(["boss", "unique", "viscera", "mechitem", "card", "quest", "writing", "place", "monster", "notable", "keystone", "skill", "god", "league", "expansion"]);
  const PREPOSITION = /^(of|in|from|beyond|beneath|under|among)$/i;
  function phraseTokens(e, weight) {
    if (!PHRASE_CATS.has(e.cat)) return [];
    const words = e.name.split(",")[0].replace(/'s\b/gi, "s").split(/\s+/).map(w => cap(lettersOnly(w))).filter(Boolean);
    const i = words.findIndex((w, k) => k > 0 && PREPOSITION.test(w));
    if (i < 0 || i === words.length - 1 || /^the$/i.test(words[i - 1])) return [];
    const out = [], tail = words.slice(i), t = tail.join(""), whole = words.join("").replace(/^The(?=[A-Z])/, "");
    if (tail.length <= 4 && t.length <= 16 && !/ing$/i.test(t)) out.push({ w: t, pos: "t", sfx: true, src: e, weight, themes: e.themes });
    if (whole.length <= 15) out.push({ w: whole, pos: "h", phrase: true, src: e, weight, themes: e.themes });
    return out;
  }

  const goodSuffix = e => e.cat === "suffix" && /^Of[A-Z]/.test(e.full) && e.full.length <= 16 && !/ing$/i.test(e.full);

