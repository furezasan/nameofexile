  /* ---------- templates ---------- */
  // Slot kinds:
  //  mod    adjective or noun from data      head   noun from data
  //  proper proper name from data            short  noun/proper <= 8 letters
  //  title  generic title or data noun        suffix generic suffix
  //  cls    class / ascendancy full name

  // Joins a word and a lowercase ending; "" (rejected) when the seam repeats a letter.
  const glue = (a, b) => (a.slice(-1).toLowerCase() === b[0].toLowerCase() ? "" : a + b);

  // Two words read as one only when both are short and plain and meet on a consonant: Flameblade, Bloodstorm.
  // Anything else keeps its capital: IncreasedOrb, PreciseBlank, IronFlames.
  const canFuse = (a, b) => a.length <= 6 && b.length <= 6 && !/(ed|ing|er|or|en|ic|al|ous|s)$/i.test(a) &&
    !/^[aeiou]/i.test(b) && !/(ed|ing|[^s]s)$/i.test(b) && a.slice(-1).toLowerCase() !== b[0].toLowerCase();
  const fuse = (a, b) => a + (canFuse(a, b) ? b.toLowerCase() : b);

  const sinceWhen = () => pick(["Two", "Three", "Five", "Six", "Seven", "Nine", "Ten", "Ten", "Ten", "Twelve", "Twenty", "Thirty", "Forty", "Fifty", "Ninety", "Hundred"]) + pick(["Days", "Hours"]) + "Since";
  /* The general patterns. Each has its odds and its own rules beside it, and nothing about a single pattern stands anywhere else.
     w        how often, against the others (patternOdds, below the list, has the sum)
     pickW    in Silly when something is picked       epicW, epicPick   in Epic, without and with a pick
     metaW, sillyW   with a general term picked       tone, broad       a joke; a mild one, which Mixed has more of
     game, sillyOnly, needsPick, needsPair, needsKin, needsMeta, needsLeague   when it can come up at all
     titled   somebody known by a title gets a The: LunchWithTheThane       unsaid   a pick needn't be named in it
     ofPeople, ofHeld, byName, anyTie   may be turned round: SinHerald -> HeraldOfSin (ofForm)
     literal  only the picks' own words               noThe    not after a word that needs a The
     echo     may be the very name of something       maxLen   a shorter limit of its own */
  const TEMPLATES = [
    // Commands: WakeNotKitava, OutrunTheCyclone. Then BetweenAshAndSun, ColderThanIzaro
    { id: "command", titled: true, w: 2.2, pickW: 2.5, slots: ["eight"], make: p => commandName(p[0]) },
    { id: "between", w: 0.7, slots: ["betweenline"], join: ([a]) => a },
    { id: "between-word", w: 0.9, slots: ["eightshort"], make: p => betweenName(p[0]) },
    { id: "compare", titled: true, w: 1.2, epicW: 0.3, slots: ["eight"], make: p => compareName(p[0]) },
    // Said with a straight face: AllegedlyTanky, KitavasPizzeria, SirusExWife, CycloneNotFound, BlameTheTotem
    { id: "doubt-line", w: 0.8, tone: "silly", broad: true, slots: ["doubtline"], join: ([a]) => a },
    { id: "doubt", w: 0.8, pickW: 1.6, tone: "silly", broad: true, slots: ["eight"], make: p => doubtName(p[0]) },
    { id: "premises", w: 0.8, pickW: 1.4, tone: "silly", broad: true, slots: ["eight"], make: p => premisesName(p[0]) },
    { id: "business", w: 1, pickW: 2, tone: "silly", broad: true, slots: ["eight"], make: p => businessName(p[0]) },
    { id: "family", w: 1, pickW: 2, tone: "silly", broad: true, slots: ["eight"], make: p => familyName(p[0]) },
    { id: "error-line", w: 0.3, tone: "silly", broad: true, slots: ["errorline"], join: ([a]) => a },
    { id: "error", w: 0.7, pickW: 1.6, tone: "silly", broad: true, slots: ["eight"], make: p => errorName(p[0]) },
    { id: "blame-line", w: 0.4, tone: "silly", broad: true, slots: ["blameline"], join: ([a]) => a },
    { id: "blame", w: 0.8, pickW: 1.8, tone: "silly", broad: true, slots: ["eight"], make: p => blameName(p[0]) },
    // A pick with something it does (see CONCEPTS): CycloneGale, CycloneDervish, DizzyCyclone
    { id: "kin-joke", w: 0.6, pickW: 1.2, tone: "silly", needsKin: true, slots: ["kinhead", "kinjoke"], join: ([a, b]) => a + b },
    { id: "kin-solo", w: 0.4, pickW: 1, tone: "silly", needsKin: true, slots: ["kinsolo"], join: ([a]) => pick([a, a + "Exile", a + "Build", "Certified" + a, a + "Again", "Professional" + a]) },
    // Colours: a gem's and a class's attribute has one, and so do the elements. CrimsonMarauder, OffColourSpark, SixBlueSockets
    { id: "colour", w: 1.3, slots: ["eight"], make: p => colourName(p[0]) },
    { id: "colour-line", w: 0.9, slots: ["colourline"], join: ([a]) => a },
    { id: "colour-joke", w: 0.6, pickW: 1.2, tone: "silly", broad: true, slots: ["eight"], make: p => { const w = p[0].w, h = pick(["Red", "Green", "Blue"]); return pick(["OffColour" + w, "WrongColour" + w, "Chromed" + "My" + w, "SixOffColour" + w, "ColourBlind" + w, h + w + "Problems", w + "Needs" + h, "NotEnough" + h + w, "Rainbow" + w, w + "InThe" + h]); } },
    { id: "colour-joke-line", w: 0.5, tone: "silly", broad: true, slots: ["colourjoke"], join: ([a]) => a },
    // Skill and support gem: CycloneWithNoRuthless, ForgotMyBrutality. The make step finds a partner that fits
    { id: "support-epic", w: 0.6, pickW: 1.2, slots: ["gem"], make: p => gemPair(p, false) },
    { id: "support", w: 1.2, pickW: 3, tone: "silly", broad: true, slots: ["gem"], make: p => gemPair(p, true) },
    // Two picks in one sentence: BetweenCycloneAndKitava, BlameKitavaForCyclone
    { id: "pair-form", w: 6, epicW: 2, needsPair: true, slots: ["otherpick", "otherpick"], join: ([a, b]) => pick(["Between" + a + "And" + b, "Half" + a + "Half" + b, a + "Before" + b, a + "Against" + b, "Neither" + a + "Nor" + b, a + "Beyond" + b, "From" + a + "To" + b, a + they(a, "Meets") + b, "Not" + a + "But" + b, a + "Without" + b, a + "Or" + b]) },
    { id: "pair-silly", w: 2, tone: "silly", needsPair: true, slots: ["otherpick", "otherpick"], join: ([a, b]) => pick([a + "MadeMe" + b, "Blame" + a + "For" + b, a + "Ruined" + b, a + "And" + b + "Inc", "Sold" + a + "For" + b, "Traded" + a + "For" + b, "Dumped" + a + "For" + b, a + they(a, "Hates") + b, a + "But" + b + they(b, "Hurts"), a + "Allegedly" + b, "More" + a + "Less" + b, a + "Ate" + b, "Min" + a + "Max" + b]) },
    { id: "mod-head", ofPeople: true, ofHeld: true, w: 6, epicPick: 5, epicW: 5, slots: ["mod", "head"], join: p => p.join("") },
    { id: "proper-head", ofPeople: true, byName: true, w: 3, epicPick: 3, slots: ["proper", "head"], join: ([a, b]) => (/s$/i.test(a) ? a : a + "s") + b },
    { id: "short-suffix", w: 3, slots: ["short", "suffix"], join: ([a, b]) => glue(a, b) },
    { id: "title-of", titled: true, w: 2, slots: ["title", "proper"], join: ([a, b]) => a + "Of" + b },
    { id: "mod-cls", w: 2, slots: ["mod", "cls"], join: p => p.join("") },
    { id: "fused", ofHeld: true, w: 2, epicW: 0.6, slots: ["mod", "head"], join: ([a, b]) => fuse(a, b), maxLen: 12 },
    { id: "head-of-head", titled: true, w: 1, epicW: 0.6, slots: ["head", "proper"], join: ([a, b]) => a + "Of" + b },
    // "OfThe" and "The..." patterns
    { id: "title-of-the", w: 3, epicPick: 1.6, slots: ["title", "thehead"], join: ([a, b]) => a + "OfThe" + b },
    { id: "the-mod-head", w: 2, slots: ["adj", "head"], join: ([a, b]) => "The" + a + b },
    { id: "the-epithet", w: 1, slots: ["epithet"], join: ([a]) => "The" + a },
    { id: "head-of-the-group", w: 2, epicPick: 1.3, slots: ["head", "group"], join: ([a, b]) => a + "OfThe" + b },  // HeartOfTheForsaken
    { id: "proper-the-epithet", w: 2, slots: ["proper", "epithet"], join: ([a, b]) => (goesBy(a) ? "" : a + "The" + b) },
    { id: "the-short-suffix", w: 1, slots: ["short", "suffix"], join: ([a, b]) => "The" + glue(a, b) },
    // Honorifics, pairs, rebirths, "Last of the", participles
    // MrFrost, SirHeadhunter, ProfTotem; and like Smithson: Frostson, Skullson
    { id: "mister", w: 7, epicW: 3, epicPick: 3, slots: ["mister", "head"], join: p => p.join("") },
    { id: "mister", w: 2, tone: "silly", slots: ["mister", "head"], join: p => p.join("") },
    { id: "mister-who", w: 3, epicW: 2, epicPick: 2, slots: ["mister", "person"], join: p => p.join("") },
    { id: "surname", w: 5, epicW: 3, epicPick: 3, slots: ["head"], join: ([a]) => (/^[A-Z][a-z]{2,7}$/.test(a) && !/(?:s|n|y|ing|ed|ile|ance|ence)$/.test(a) ? a + "son" : "") },
    { id: "honorific", w: 2, slots: ["honorific", "person"], join: p => p.join("") },
    { id: "person-reborn", w: 2, slots: ["person", "rebirth"], join: ([a, b]) => (goesBy(a) ? "The" : "") + a + b },
    { id: "last-of-the", w: 0.22, epicW: 0.13, slots: ["folk"], join: ([a]) => pick(["Last", "First"]) + "OfThe" + (isMany(a) || /^(SmithOfKitava|Karui|Maraketh|Azmeri|Vaal|Hunt|Wild|Order|Elite|Faithful|Infantry|Kin|Eternal|Faridun|Kalguur)$/.test(a) || /Of/.test(a) ? a : plural(a)) },
    { id: "participle", w: 2, slots: ["short", "participle"], join: ([a, b]) => glue(a, b) },
    // Item affixes, martyrs and pelts
    { id: "head-sfx", noThe: true, w: 2, slots: ["thehead", "sfx"], join: p => p.join("") },
    { id: "person-sfx", w: 1, slots: ["person", "sfx"], join: p => p.join("") },
    { id: "martyr-of", titled: true, w: 1, slots: ["martyr"], join: ([a]) => pick(DEVOTED) + "Of" + a },
    { id: "martyr-of-the", w: 1, slots: ["thehead"], join: ([a]) => pick(DEVOTED) + "OfThe" + a },
    // Creature parts that fit the creature: "PeltOfTheQuadrilla", "TentacleOfTheKraken", "RhoasFeather"
    { id: "part-of", w: 2, slots: ["creature"], join: ([a]) => pick(bodyParts(a)) + (NAMED_BEASTS.has(a.toLowerCase()) ? "Of" : "OfThe") + a },
    { id: "creature-part", w: 2, slots: ["creature"], join: ([a]) => (/s$/i.test(a) ? a : a + "s") + pick(bodyParts(a)) },
    // Relationships: "SolerasWidow", "BlackflameBride", "CandlemakersKin"
    { id: "person-rel", ofPeople: true, anyTie: true, byName: true, w: 3, epicPick: 1.5, slots: ["person", "rel"], join: ([a, b]) => (/s$/i.test(a) ? a : a + "s") + b },
    { id: "lore-rel", ofPeople: true, anyTie: true, ofHeld: true, w: 3, epicPick: 1.3, slots: ["loremix", "rel"], join: p => p.join("") },
    { id: "job-rel", w: 1, slots: ["job", "rel"], join: ([a, b]) => a + "s" + b },
    // Ordinals: "ThirdRingOfFire"
    { id: "ordinal", w: 2, slots: ["ord", "ordthing", "lore"], join: ([o, a, b]) => o + a + pick(["Of", "Of", "OfThe"]) + b },
    // Phrases: "GriefedByTheKing", "KingInTheAshes", "NoManBurnsAlone", "SheWhoBleeds"
    { id: "by-the", w: 2, slots: ["edadj", "thehead"], join: ([a, b]) => a + "ByThe" + b },
    { id: "in-the", w: 3, epicPick: 2, slots: ["title", "lore"], join: ([a, b]) => a + pick(["In", "In", "Beyond", "Under", "Among", "Of"]) + "The" + (MASS(b.toLowerCase()) || UNMANY(b) ? b : plural(b)) },
    { id: "alone", w: 1, slots: ["one", "verb"], join: ([a, b]) => "No" + a + b + "Alone" },
    { id: "who", w: 1, slots: ["pron", "verb"], join: ([a, b]) => a + "Who" + b },
    // Class voice lines and flavour text: "ScatterBeforeMe", "NeedSpiritAtDawn"
    // Grand ones, made for Epic: BetrayedByInnocence, WhereTheGodsWeep, ButcherOfSarn, StormswornWitch
    { id: "fate-of", titled: true, w: 0.8, epicPick: 4, epicW: 3.5, slots: ["person"], join: ([a]) => pick(EPIC_FATE) + a },
    { id: "kneel", titled: true, w: 0.4, epicPick: 2.5, epicW: 1.2, slots: ["person"], join: ([a]) => pick(["KneelBefore", "BleedFor", "BurnFor", "PrayTo", "NeverKneelTo", "AllFear", "WeOutlived", "IOutlived", "IBuried", "IDefied"]) + a },
    { id: "oath-class", w: 0.8, epicW: 3, slots: ["cls"], join: ([a]) => pick(EPIC_ROOTS) + pick(EPIC_JOINS) + a },
    { id: "without", w: 0.5, epicPick: 3, epicW: 1.8, slots: ["cls"], join: ([a]) => a + "Without" + pick(EPIC_LACKS.filter(w => w !== a)) },
    { id: "last-class", w: 0.4, epicPick: 2, epicW: 1.2, slots: ["cls"], join: ([a]) => "The" + pick(["Last", "First", "Final", "Lost", "Nameless", "Faceless", "Crownless", "Silent", "Ashen"]) + a },
    { id: "of-realm", w: 0.8, epicPick: 5, epicW: 3, slots: ["realm"], join: ([a]) => pick(EPIC_ROLES) + "Of" + a },
    { id: "grand-of-the", w: 0.7, epicPick: 2.5, epicW: 2.5, slots: ["group"], join: ([a]) => pick(EPIC_GRAND) + "OfThe" + a },
    { id: "grand-of", w: 0.7, epicPick: 4, epicW: 2.5, slots: ["epicstuff"], join: ([a]) => pick(EPIC_GRAND) + "Of" + a },
    // What they did or had done to them: FlightOfTheMaraketh, KitavasSlumber, HuntOfTheOwl, PursuitOfSin
    { id: "act-of", titled: true, w: 2, epicPick: 4, epicW: 2.5, slots: ["actor"], join: ([a]) => {
      const people = Object.prototype.hasOwnProperty.call(PEOPLES, a), act = pick(people ? ACTS_PEOPLE : ACTS_ONE);
      return dice() < 0.65 ? act + "Of" + a : people ? a.replace(/s$/, "") + act : (/s$/i.test(a) ? a : a + "s") + act;
    } },
    { id: "wear", unsaid: true, w: 3, pickW: 5, epicPick: 6, slots: ["wearing"], join: ([a]) => pick(WEAR[inGame(WEAR_WORD[a] || a)]) },
    { id: "wear-joke", unsaid: true, w: 2, pickW: 5, tone: "silly", broad: true, slots: ["wearjoke"], join: ([a]) => pick(WEAR_JOKES[a === "Flask" && gameNow === "1" && dice() < 0.5 ? "Mageblood" : inGame(WEAR_WORD[a] || a)]) },
    { id: "act-of-the", w: 1, epicPick: 3, epicW: 1.5, slots: ["thehead"], join: ([a]) => pick(ACTS_ONE) + "OfThe" + a },
    // Book titles: ASongOfAshAndSin, TheWitchWhoWept, TheMonkAndTheWolf, HowTheKaruiFell, WinterInOriath, WhatTheSeaTook
    { id: "book-of", titled: true, w: 0.8, epicPick: 4, epicW: 1.8, slots: ["actor"], join: ([a]) => pick(BOOK_OF) + a },
    { id: "book-song", w: 0.8, epicPick: 5, epicW: 1.8, slots: ["heldword"], join: ([a]) => {
      const root = pick(EPIC_ROOTS.filter(x => !/^(God|Star|Wolf|Rune|Raven|Thorn|Oath|Grave|Soul)$/.test(x)));
      const b = dice() < 0.3 && KINDRED[stemOf(a)] ? pick(KINDRED[stemOf(a)]) : kindred(a, root) || pick(["Dust", "Silence"]);      // now and then a close pair on purpose: ThunderAndStorms
      return pick(BOOK_SONG.filter(x => ![a, b].some(y => stemOf(y) === stemOf(x.replace(/^An?/, ""))))) + "Of" + (dice() < 0.35 ? a : dice() < 0.5 ? a + "And" + b : b + "And" + a);
    } },
    { id: "book-who", w: 0.8, epicPick: 4, epicW: 1.8, slots: ["cls"], join: ([a]) => "The" + a + "Who" + pick(BOOK_DID) },
    { id: "book-pair", w: 0.6, epicW: 1.3, slots: ["cls", "creature"], join: ([a, b]) => dice() < 0.75 ? "The" + a + "AndThe" + b : "The" + b + "AndThe" + a },
    { id: "book-how", titled: true, w: 0.8, epicPick: 5, epicW: 1.8, slots: ["actor"], join: ([a]) => {
      const who = Object.prototype.hasOwnProperty.call(PEOPLES, a) ? "The" + PEOPLES[a] : a;
      return pick(["How", "When", "Why", "TheDay", "TheNight", "Before", "After", "Until"]) + who + pick(BOOK_DID);
    } },
    { id: "book-place", w: 0.8, epicPick: 6, epicW: 1.8, slots: ["realm"], join: ([a]) => pick(BOOK_PLACE) + (theSpots.has(a.toLowerCase()) ? "The" : "") + a },
    { id: "book-line", w: 0.8, epicW: 2.2, slots: ["bookline"], join: ([a]) => a },
    { id: "saga", w: 0.8, epicW: 5, slots: ["epicline"], join: ([a]) => a },
    // Little stories around one word: WhereKitavaFell, DoNotWakeTheWickerman, WhatTheCovenLeft, ISawOriathBurn
    { id: "tale-stand-who", w: 0.7, epicW: 0.9, epicPick: 1.7, slots: ["person"], join: ([a]) => tale("stand-who", a) },
    { id: "tale-stand-place", w: 0.7, epicW: 0.8, epicPick: 1.8, slots: ["realm"], join: ([a]) => tale("stand-place", a) },
    { id: "tale-stand-the", w: 0.6, epicW: 0.7, epicPick: 0.75, slots: ["talehead"], join: ([a]) => tale("stand-the", a) },
    { id: "tale-stand-held", w: 0.5, epicW: 0.6, epicPick: 1, slots: ["heldword"], join: ([a]) => tale("stand-held", a) },
    { id: "tale-vow-who", w: 0.7, epicW: 0.9, epicPick: 1.7, slots: ["person"], join: ([a]) => tale("vow-who", a) },
    { id: "tale-vow-place", w: 0.7, epicW: 0.8, epicPick: 1.8, slots: ["realm"], join: ([a]) => tale("vow-place", a) },
    { id: "tale-vow-the", w: 0.6, epicW: 0.7, epicPick: 0.75, slots: ["talehead"], join: ([a]) => tale("vow-the", a) },
    { id: "tale-vow-held", w: 0.5, epicW: 0.6, epicPick: 1, slots: ["heldword"], join: ([a]) => tale("vow-held", a) },
    { id: "tale-after-who", w: 0.7, epicW: 0.9, epicPick: 1.7, slots: ["person"], join: ([a]) => tale("after-who", a) },
    { id: "tale-after-place", w: 0.7, epicW: 0.8, epicPick: 1.8, slots: ["realm"], join: ([a]) => tale("after-place", a) },
    { id: "tale-after-the", w: 0.6, epicW: 0.7, epicPick: 0.75, slots: ["talehead"], join: ([a]) => tale("after-the", a) },
    { id: "tale-after-held", w: 0.5, epicW: 0.6, epicPick: 1, slots: ["heldword"], join: ([a]) => tale("after-held", a) },
    { id: "tale-saw-who", w: 0.7, epicW: 0.9, epicPick: 1.7, slots: ["person"], join: ([a]) => tale("saw-who", a) },
    { id: "tale-saw-place", w: 0.7, epicW: 0.8, epicPick: 1.8, slots: ["realm"], join: ([a]) => tale("saw-place", a) },
    { id: "tale-saw-the", w: 0.6, epicW: 0.7, epicPick: 0.75, slots: ["talehead"], join: ([a]) => tale("saw-the", a) },
    { id: "tale-saw-held", w: 0.5, epicW: 0.6, epicPick: 1, slots: ["heldword"], join: ([a]) => tale("saw-held", a) },
    { id: "quote", w: 0.2, epicW: 0.15, echo: true, slots: ["quote"], join: ([a]) => a },
    // A line, twisted: "No man burns alone" -> NoWomanBurnsAlone, NoManBurnsWithKaom, NoExileBurnsTogether
    { id: "quote-twist", w: 4, epicW: 0.8, slots: ["twistquote"], join: ([a]) => a },
    // Who said it: "PietyKillMe", "KillMeSaidPiety"; and a meme tail: "KillMePls"
    // A line said to you: "KillMeExile", "ItBeginsChild", "NowRitualist" (the chosen class)
    // A line with something of the speaker's inside it: "I'll have your head beast" (Duelist) -> IllHaveYourSwordBeast
    // Silly "FirstTo..." patterns
    { id: "first-to-reach", w: 1, pickW: 0.5, tone: "silly", slots: ["area"], join: ([a]) => "FirstToReach" + a },
    { id: "first-to-die-to", titled: true, w: 1, tone: "silly", slots: ["deathby"], join: ([a]) => "FirstToDieTo" + a },
    { id: "first-to-quit", w: 1, pickW: 0.4, tone: "silly", slots: ["quitter"], join: ([a]) => "FirstToQuit" + a },
    { id: "first-to-kill", titled: true, w: 1, pickW: 1, tone: "silly", slots: ["killtarget"], join: ([a]) => "FirstToKill" + a },
    // Crafting jokes: slams, bricks, vaals
    // Many verb forms and an optional tail, so a repeated item still reads differently:
    // BrickMageblood, BrickedMyLastMageblood, IBrickedMyMagebloodAgain, WhoBrickedMyMageblood...
    { id: "slam", w: 2, tone: "silly", slots: ["cur"], join: ([a]) => verbForm(SLAM_FORMS, a) },
    { id: "brick", w: 2, tone: "silly", slots: ["item"], join: ([a]) => verbForm(BRICK_FORMS, a) },
    { id: "vaal-your", w: 1, tone: "silly", slots: ["item"], join: ([a]) => verbForm(VAAL_FORMS, a) },
    // Crafting steps on gear and mods (uniques can't be crafted like this):
    // RecombedMyShield, AllflamedBodyArmour, ReforgedMyRes, EssencedATierOneMod, ExaltedAUselessPrefix, AnnulledTheWrongMod
    { id: "craft-gear", w: 2, tone: "silly", slots: ["craftverb", "gear"], join: ([v, a]) => v + pick(["My", "My", "", "Your", isPlural(a) ? "The" : "Another", "MyLast"]) + a },
    { id: "craft-mod", w: 2, tone: "silly", slots: ["craftverb", "modthing"], join: ([v, a]) => v + pick(["My", "My", "The", /(Suffix|Prefix|Mod|Implicit|Rune)$/.test(a) ? an("A", a) : "My"]) + a },
    { id: "vaal-or-no", w: 1, tone: "silly", slots: ["silly"], join: ([a]) => "VaalOrNo" + a },
    // Hype and tiers: GigaTotems, MaxBlock, PeakRitualist, STierMinions, TotemsAreFTier, DpsMaxxing
    { id: "hype", w: 3, tone: "silly", slots: ["hypething"], join: ([a]) => hype(a) },
    // Not enough: ZeroDps, ZDPSWitch, TooLittleSpirit, TooFewLinks, NoLifeGang, NoRegretsNoMirror
    { id: "zero", w: 2, tone: "silly", slots: ["lack"], join: ([a]) => zeroName(a) },
    { id: "too-few", w: 2, tone: "silly", slots: ["lack"], join: ([a]) => tooFew(a) },
    { id: "no-x", w: 2, tone: "silly", slots: ["lack"], join: ([a]) => noName(a) },
    // Immunity: ImmuneToFun, FreezeImmune, CannotBeStunned, FunNegated, UnaffectedByPatchNotes
    { id: "immune", w: 2, epicW: 0.4, slots: ["immunething"], join: ([a]) => immune(a) },
    // Counted: "TenRagingTotems", "TwoDivinesAnHour"
    { id: "count-adj", w: 1, tone: "silly", slots: ["count", "adj", "cthing"], join: ([n, a, t]) => (MASS(t) || UNCOUNTED(t) ? "" : n + a + plural(t)) },
    { id: "count-rate", w: 2, tone: "silly", slots: ["count", "cur"], join: ([n, c]) => n + plural(c) + pick(RATES) },
    // Gaming memes: "SkillIssue", "GearDiff", "MinionAndy", "KaomWasRight"
    { id: "meme-issue", w: 2, tone: "silly", slots: ["memex"], join: ([a]) => frame(a + (/Skill$/.test(a) || dice() < 0.5 ? "Issue" : "SkillIssue"), "issue") },  // PortalIssue / PortalSkillIssue
    { id: "meme-diff", w: 1, tone: "silly", slots: ["memex"], join: ([a]) => frame(a + "Diff", "diff") },
    { id: "meme-andy", w: 1, tone: "silly", slots: ["memex"], join: ([a]) => frame(a + "Andy", "andy") },
    { id: "meme-main", w: 1, tone: "silly", slots: ["cls"], join: ([a]) => frame(a + "Main", "main") },
    { id: "meme-moment", w: 1, tone: "silly", slots: ["memex"], join: ([a]) => frame(a + "Moment", "moment") },
    { id: "meme-speedrun", w: 1, tone: "silly", slots: ["memex"], join: ([a]) => frame(a + "Speedrun", "speedrun") },
    { id: "meme-certified", w: 1, tone: "silly", slots: ["agent"], join: ([a]) => pick(["Certified", "Professional"]) + a },
    { id: "meme-fine", w: 1, tone: "silly", slots: ["memex"], join: ([a]) => a + "IsFine" },
    { id: "meme-nerf", w: 1, tone: "silly", slots: ["cthing"], join: ([a]) => pick(["NerfedMy" + (UNCOUNTED(a) ? a : plural(a)), "Buff" + (UNCOUNTED(a) ? a : plural(a)) + "Pls"]) },
    { id: "meme-gitgud", w: 1, tone: "silly", slots: ["memewho"], join: ([a]) => pick(["GitGud", "TouchGrass"]) + a },
    { id: "meme-wasright", w: 2, pickW: 1.5, tone: "silly", slots: ["wasright"], join: ([a]) => agree(a, pick(["WasRight", "WasRight", "WasRight", "WasMisunderstood", "WasInnocent", "WasWrong", "WasHalfRight", "WasNeverWrong", "WarnedUs", "WasFramed"])) },
    // A picked league, place or boss had little else to say; pickW is the weight when something is picked
    { id: "spot-state", w: 0.8, pickW: 6, tone: "silly", slots: ["spot"], join: ([a]) => agree(a, pick(SPOT_STATE)) },
    { id: "spot-in", w: 0.8, pickW: 6, tone: "silly", slots: ["spotin"], join: ([a]) => pick(SPOT_IN) + (theSpots.has(a.toLowerCase()) ? "The" : "") + a },
    { id: "who-spot", titled: true, w: 0.5, pickW: 5, tone: "silly", slots: ["memewho", "spotin"], join: ([a, b]) => a + pick(["Hates", "Loves", "Fears", "Owns", "Haunts", "Misses", "Quit", "Ruled", "DiedIn", "Cooks", "LivesIn", "GotLostIn", "Skips"]) + (theSpots.has(b.toLowerCase()) ? "The" : "") + b },
    { id: "thing-spot", w: 0.5, pickW: 4, tone: "silly", slots: ["memex", "spotin"], join: ([a, b]) => pick([a + "LostIn", a + "FreeIn", a + "BannedIn", "My" + a + "DiedIn", "No" + a + "In", "FreeUsed" + a + "In", a + "DealerIn", a + "TaxIn"]) + (theSpots.has(b.toLowerCase()) ? "The" : "") + b },
    { id: "boss-thing", titled: true, w: 0.5, pickW: 5, tone: "silly", slots: ["bossname", "memex"], join: ([a, b]) => a + pick(["AteMy", "StoleMy", "SoldMy", "HidMy", "NerfedMy", "SniffedMy", "Needs", "WantsMy", "BrokeMy", "Collects", "FearsMy", "VaaledMy", "SatOnMy"]) + b },
    { id: "boss-did", titled: true, w: 0.8, pickW: 4, tone: "silly", slots: ["bossname"], join: ([a]) => a + pick(BOSS_DID) },
    { id: "boss-by", titled: true, w: 0.8, pickW: 4, tone: "silly", slots: ["bossname"], join: ([a]) => pick(BOSS_BY) + a },
    // Counted memes and relationships: "TwoStashAndy", "TenFrostWallKills", "OneBlinkTooMany", "SevenEmberBrides"
    { id: "count-kills", w: 2, tone: "silly", slots: ["count", "skillwhole"], join: ([n, s]) => { const a = s.replace(/^(Raise|Summon|Animate|Conjure)(?=[A-Z])/, "").replace(/([^s])s$/, "$1"); return n + a + pick(TALLIES.filter(t => !a.endsWith(t.replace(/s$/, "")))); } },
    // Advice memes and other phrases: "UseYourFlasks", "PathOfDodging", "JustVaalIt", "WhoNeedsResists"
    { id: "ph-juice", w: 1, tone: "silly", slots: ["ph:juice"], join: ([a]) => pick(["JuiceYour", "RollYour"]) + a },
    { id: "ph-do", w: 1, tone: "silly", slots: ["ph:do"], join: ([a]) => "DoYour" + a },
    // Reading memes: ReadingIsOp, CantRead, TldrExile, ExilesDontRead, NeverReadTheTooltip
    { id: "reading", w: 2, tone: "silly", slots: ["readwho"], join: ([a]) => reading(a) },
    { id: "ph-feed", w: 1, tone: "silly", slots: ["ph:feed"], join: ([a]) => pick(["FeedYour", "PetYour"]) + a },
    { id: "ph-path", w: 2, tone: "silly", slots: ["ph:path"], join: ([a]) => "PathOf" + a },
    { id: "ph-just", w: 1, tone: "silly", slots: ["ph:just"], join: ([a]) => /^(Logout|Sprint)$/.test(a) ? "Just" + a + pick(["", "Exile", "Already", "Bro"]) : "Just" + a + "It" },
    { id: "ph-onemore", w: 1, tone: "silly", slots: ["ph:onemore"], join: ([a]) => "OneMore" + a },
    // InBeforeNerf, InBeforeBan; TenDaysSinceDrop, TwelveHoursSinceDiv
    { id: "ph-inbefore", w: 1, tone: "silly", slots: ["ph:inbefore"], join: ([a]) => "InBefore" + a },
    { id: "ph-since", w: 1.4, tone: "silly", slots: ["ph:since"], join: ([a]) => sinceWhen() + a },
    { id: "ph-whereis", w: 1, tone: "silly", slots: ["ph:whereis"], join: ([a]) => (isMany(a) || a === "Pants" ? "WhereAreMy" : "WhereIsMy") + a },
    { id: "ph-ninja", w: 1, tone: "silly", slots: ["ph:ninja"], join: ([a]) => "NinjaNerfed" + a },
    { id: "ph-stand", w: 1, tone: "silly", slots: ["ph:stand"], join: ([a]) => "DontStandIn" + a },
    { id: "ph-overrated", w: 2, tone: "silly", slots: ["ph:defence"], join: ([a]) => pick([a + (/[^s]s$/.test(a) ? "AreOverrated" : "IsOverrated"), "WhoNeeds" + a]) },
    { id: "ph-feature", w: 1, tone: "silly", slots: ["ph:feature"], join: ([a]) => a + "IsAFeature" },
    // Build verdicts: "RitualistIsOp", "MinionsAreBusted", "FrostWallIsGoodActually"
    { id: "verdict", w: 3, tone: "silly", slots: ["verdictx"], join: ([a]) => verdict(a) },
    // Bait: "TrapsAreBait", "BaitedBySlams", "BaitedByPatchNotes"
    { id: "bait", w: 2, tone: "silly", slots: ["verdictx"], join: ([a]) => bait(a) },
    // Dating: "AtziriIsWaifu", "KaomIsHubby", "BrokeUpWithKitava", "KalandraImHome"
    { id: "dating", titled: true, w: 3, tone: "silly", slots: ["dateperson"], join: ([a]) => dating(a) },
    // Starting over where each game begins: PoE1 on the Twilight Strand, PoE2 on the Riverbank by Clearfell
    { id: "start-over", w: 2, tone: "silly", slots: ["startplace"], join: ([a]) => a },
    // From real character names (poe.ninja): build shorthand, league tags, roles and sentence names
    { id: "shorthand", w: 2, slots: ["abbrev", "shortcls"], join: ([a, c]) => pick([a + c, a + c, c + a, pick(SHORT_ADJS) + a + c]) },  // RFChieftain, BootlegCoCAssassin
    { id: "league-tag", w: 2, needsLeague: true, slots: ["leaguebase", "leaguetag"], join: ([a, l]) => dice() < 0.7 ? a + l : l + a },        // UmbraStrike, MirageScion
    { id: "role", w: 2, tone: "silly", slots: ["rolething"], join: ([a]) => roleName(a) },                                      // AverageCrowbarEnjoyer
    { id: "always", w: 1, tone: "silly", slots: ["alwaysverb"], join: ([v]) => pick(["ImAlways", "AlwaysBe", "StillJust", "JustKeep"]) + v },
    { id: "never-nerfed", w: 1, tone: "silly", slots: ["verdictx"], join: ([a]) => a + pick(["NeverNerfed", "NeverNerfedStill", "SurvivedTheNerf", "StillNotNerfed"]) },
    { id: "i-swear", w: 1, tone: "silly", slots: ["swearthing"], join: ([a]) => "No" + a + pick(["ISwear", "ISwear", "IPromise", "TrustMe", "Honest"]) },
    { id: "bring-back", w: 1, tone: "silly", slots: ["bringback"], join: ([a]) => "BringBack" + a },
    { id: "skip-to", w: 1, tone: "silly", slots: ["skipto"], join: ([a]) => "SkipTo" + a },
    { id: "be-bursting", w: 1, tone: "silly", slots: ["bethings"], join: ([a]) => "My" + a + "Be" + pick(BE_VERBS) },
    { id: "too-many", w: 2, tone: "silly", slots: ["toomany"], join: ([a]) => (isMany(a) || UNCOUNTED(a) || dice() < 0.4 ? "One" + a + "TooMany" : pick(["DrowningIn", "BuriedIn", "WayTooMany", "SoMany", "TooMany", "Hoarding", "AllThese", "Allergic" + "To"]) + plural(a)) },
    // Deaths: "DiedAtLevelNinetyNine", "DiedToKitavaAgain", "DiedInTheCoast", "WillDieForKaom"
    { id: "died-at-level", w: 1, tone: "silly", slots: ["level"], join: ([n]) => "DiedAtLevel" + n },
    { id: "died-to", titled: true, w: 1.5, tone: "silly", slots: ["deathby"], make: p => deathName(p[0]) },
    { id: "died-in", w: 1.5, pickW: 0.7, tone: "silly", slots: ["area"], join: ([a]) => pick(["DiedIn", "DiedIn", "RippedIn", "NappedIn", "LostMyExpIn", "GotLostIn", "AfkIn", "PanickedIn", "NakedIn"]) + a + (dice() < 0.25 ? "Again" : "") },
    { id: "will-die-in", literal: true, w: 1, slots: ["area"], join: ([a]) => pick(["WillDieIn", "WillDieIn", "BuriedIn", "LastSeenIn", "FellAt", "NeverLeft", "BledIn", "StillHaunts", "Forgotten" + "In", "CrownedIn"]) + a },
    { id: "will-die-for", titled: true, literal: true, w: 1, slots: ["diefor"], join: ([a]) => pick(["WillDieFor", "WillDieFor", "SwornTo", "BledFor", "LivesFor", "RoseFor", "KneelsOnlyTo", "FellFor", "WaitsFor"]) + a },
    { id: "will-work-for", w: 1, tone: "silly", slots: ["workfor"], join: ([a]) => "WillWorkFor" + a },  // WillWorkForDivs
    { id: "died-for", titled: true, w: 1.2, tone: "silly", slots: ["diefor"], join: ([a]) => pick(["DiedFor", "DiedFor", "RippedFor", "SoldMySoulFor", "LostItAllFor", "TradedItAllFor", "SixPortalsFor"]) + a },   // DiedForNothing, DiedForGwennen
    // Silly tone
    // Community jokes. "broad" ones are mild enough for Mixed too; none of them are Epic.
    { id: "reddit", w: 0.8, tone: "silly", broad: true, slots: ["broadmeme"], join: ([a]) => a },
    { id: "still-sane", w: 0.8, tone: "silly", broad: true, slots: ["memewho"], join: ([a]) => pick(["StillSane" + a, "StillSane" + a, "NotSane" + a, "NeverSane" + a, a + "IsStillSane", "Insane" + a + "Again"]) },
    { id: "a-buff", w: 0.8, tone: "silly", broad: true, slots: ["memex"], join: ([a]) => a + pick(["IsABuff", "WasABuff", "NerfIsABuff", "BuffWhen", "LeagueWhen", "ReworkWhen", "WorksAsIntended"]) },
    { id: "see-you-in", w: 0.7, tone: "silly", broad: true, slots: ["area"], join: ([a]) => pick(["SeeYouIn", "SeeYouIn", "RetiredTo", "GoodLuckIn", "MovedTo"]) + a },
    { id: "went-standard", titled: true, w: 0.6, tone: "silly", broad: true, slots: ["memewho"], join: ([a]) => a + pick(["WentStandard", "IsInStandard", "QuitTheLeague", "FailedTheLab", "HasNoPortals", "HasOnePortal"]) },
    { id: "fishing", w: 0.2, tone: "silly", broad: true, slots: ["memewho"], join: ([a]) => pick([(/s$/i.test(a) ? a : a + "s") + "FishingSecret", a + "WentFishing", a + "KnowsFishing", "FishingWith" + a, (/s$/i.test(a) ? a : a + "s") + "FishingRod"]) },
    // The merchant tab landmine: ten the same and one priced in Divines
    // Builds drawn in MSPaint before the patch notes are out: infinite damage, on paper
    { id: "paper-build", w: 0.8, pickW: 1.8, tone: "silly", broad: true, slots: ["skillwhole"], join: ([a]) => pick(["MSPaint" + a, a + "InMSPaint", a + "OnPaper", a + "InTheory", "BillionDps" + a, "Infinite" + a + "Dps", a + "BeforePatchNotes", a + "DiedInPatchNotes", "Crayon" + a, "Napkin" + a, a + "ProofOfConcept", a + "WillBeBroken", "HearMeOut" + a, "Untested" + a, a + "OnlyWorksInPob", "TrustMeBro" + a, a + "TooltipNotFinal", a + "ButInfinite", "Theoretical" + a, a + "DeadOnArrival", a + "WithExtraSteps", a + "SelfStuns", a + "CancelsItself", "DoesItScale" + a, a + "ButItScales", a + "NoTooltipYet", "Leaked" + a, "RuinMyLeague" + a, a + "AntiSynergy"]) },
    // Lines straight off a Path of Building calculations page
    { id: "pob", w: 0.8, pickW: 1.5, tone: "silly", broad: true, slots: ["memex"], join: ([a]) => pick(["Effective" + a + "Pool", "Max" + a + "Taken", a + "BeforeDeath", a + "Uptime", a + "Threshold", a + "Buildup", "Unreserved" + a, "Unmitigated" + a, "Total" + a + "Taken", "More" + a + "NotIncreased", "Inc" + a + "FromTree", a + "PerSecond", "Average" + a + "Roll", a + "RechargeDelay", a + "Multiplier", "NotEnough" + a + "InPob", a + "ConfigTicked", "PobSays" + a, a + "MissChance", "Custom" + a + "Modifier", "ImportedMy" + a]) },
    // Death comes for the item: "It is time to go." "Was I a good sword?" "No. You were the best."
    // New characters in their main's hand-me-downs: TabulasTwink, DaddyGotAGoldrim
    { id: "twink", w: 2.5, pickW: 3, tone: "silly", broad: true, slots: ["twinkgear"], join: ([a]) => pick([ownedBy(a) + "Twink", "TwinkOf" + a, a + "Twink", "TwinkIn" + a, ownedBy(a) + "Favourite", "DaddyGotA" + a, "DaddyBoughtMy" + a, "DaddyGaveMe" + a, "MommyGotMe" + a, "Daddys" + a, "Grandpas" + a, "InheritedMy" + a, "BornWith" + a, "BornIn" + a, "HandMeDown" + a, "TrustFund" + a, a + "AtLevelOne", "MyMainOwns" + a, "BorrowedMyMains" + a, "ThirdHand" + a, a + "Heir", "Nepo" + a, "BeachDayIn" + a, "HillockVersus" + a, "WillAndTestament" + a]) },
    { id: "twink-who", w: 0.8, pickW: 1, tone: "silly", broad: true, slots: ["twinkwho"], join: ([a]) => pick(["Twinked" + a, "TrustFund" + a, "NepoBaby" + a, "OldMoney" + a, "SilverSpoon" + a, a + "WithHeirlooms", "Pampered" + a, a + "Twink", "SecondBorn" + a]) },
    { id: "twink-in", w: 9, needsMeta: true, slots: ["twinkword", "twinkgear"], join: ([a, b]) => a === "Twink" ? pick([b + a, a + "In" + b, a + "Of" + b, ownedBy(b) + a, "Another" + b + a]) : pick([b + a, "My" + b + a, "The" + b + a, "Family" + a + b]) },
    { id: "heirloom", w: 1.5, pickW: 2, epicPick: 4, slots: ["twinkgear"], join: ([a]) => pick(["HeirTo" + a, "HeirOf" + a, "My" + "Fathers" + a, "MyMothers" + a, "Inheritor" + "Of" + a, a + "BeforeMe", "BornTo" + a, "ILeaveYou" + a, "TheLastHeirOf" + a, "KeeperOf" + a, "SonsOf" + a, "Ancestral" + a, a + "PassedToMe", "TheyLeftMe" + a, a + "OutlivesUsAll"]) },
    { id: "slash", w: 0.5, tone: "silly", broad: true, slots: ["slashline"], join: ([a]) => a },
    { id: "slash-own", unsaid: true, w: 40, needsMeta: true, slots: ["?name Slash Command"], join: () => pick(gameNow === "1" ? SLASH.b.concat(SLASH[1]) : SLASH.b) },
    { id: "slash-who", w: 0.4, pickW: 2, tone: "silly", broad: true, slots: ["memewho"], join: ([a]) => "Slash" + pick(["Ignore", "Kick", "Unfriend", "Invite", "Whois", "Friend", "Squelch", "Tradewith", "Spectate"]) + a },
    { id: "slash-thing", w: 0.4, pickW: 1.2, tone: "silly", broad: true, slots: ["memex"], join: ([a]) => pick(["SlashBug" + a, "SlashDestroy" + a, "SlashHelp" + a, "SlashExit" + a, "SlashDeathsBy" + a, "SlashKillsBy" + a, "SlashReset" + a, "SlashTrade" + a, "SlashPlayed" + a]) },
    // DidntTheyFixThisBug
    { id: "bugged", w: 0.9, pickW: 3, tone: "silly", broad: true, slots: ["memex"], join: ([a]) => pick(["Bugged" + a, "Buggy" + a, a + "IsBugged", a + "BugReturns", "The" + a + "Bug", "DidntTheyFix" + a, "WhoTested" + a, a + "BugReported", a + "BugAbuser", "StillBugged" + a, a + "Hotfix" + "When", a + "WasNeverTested", "Exploited" + a, a + "GotHotfixed", "NotABug" + a, a + "KnownIssue", "CantReproduce" + a]) },
    { id: "miss-old", w: 1.6, pickW: 0.6, tone: "silly", broad: true, slots: ["oldthing"], join: ([a]) => pick(["IMissOld" + a, "IMissOld" + a, "IMissOld" + a, "MissingOld" + a, "BringBackOld" + a, "Old" + a + "WasBetter", "Old" + a + "Enjoyer", "Pre" + "Nerf" + a, a + "WasBetterBefore", "IRememberOld" + a, "RipOld" + a, "Legacy" + a, "OldSchool" + a, "WeHad" + a + "AtHome", "NobodyMisses" + a, "GiveBackOld" + a]) },
    { id: "secret", w: 1.6, slots: ["secretline"], join: ([a]) => a },
    { id: "secret-krill-joke", unsaid: true, w: 0.3, pickW: 25, tone: "silly", broad: true, game: "1", slots: ["?name Krillson*; name Winding Pier*"], join: () => krillLine() },
    { id: "secret-krillson", unsaid: true, w: 1, pickW: 25, epicPick: 25, game: "1", slots: ["?name Krillson*; name Winding Pier*"], join: () => krillLine() },
    { id: "secret-scuba", unsaid: true, needsPick: true, w: 22, pickW: 12, epicPick: 12, game: "1", slots: ["?about Scuba League"], join: () => scubaLine() },
    { id: "secret-scuba-own", unsaid: true, w: 40, needsMeta: true, slots: ["?name Scuba League"], join: () => scubaLine() },
    { id: "secret-boots", unsaid: true, needsPick: true, w: 14, pickW: 10, epicPick: 4, epicW: 0, slots: ["?sort Boots"], join: () => bootLine() },
    { id: "secret-boots-own", unsaid: true, w: 40, needsMeta: true, slots: ["?name Boots; name Movement Speed"], join: () => bootLine() },
    { id: "secret-own", unsaid: true, w: 40, needsMeta: true, slots: ["?name Boat League; name Fishing Secrets"], join: () => boatLine() },
    { id: "mule-own", unsaid: true, needsPick: true, w: 26, pickW: 22, tone: "silly", broad: true, slots: ["?name Mule"], join: () => pick(MULE_JOKES) },
    { id: "mule-gem", unsaid: true, needsPick: true, w: 14, pickW: 12, tone: "silly", broad: true, slots: ["?name Mule", "skillwhole"], join: ([, s]) => pick([s + "Mule", s + "GemMule", "JustHereFor" + s, "DeleteAfter" + s, "LoggedInFor" + s, "MuleFor" + s, "OnlyUnlocking" + s, "Unlock" + s + "Relog", "Buy" + s + "Relog"]) },
    { id: "mule-mash", unsaid: true, needsPick: true, w: 4, pickW: 7, tone: "silly", broad: true, slots: ["?name Mule"], join: () => keyMash(mashLength()).replace(/^./, c => c.toUpperCase()) },
    { id: "mule-epic", unsaid: true, needsPick: true, w: 5, pickW: 6, epicPick: 9, slots: ["?name Mule"], join: () => pick(MULE_EPIC) },
    { id: "good-one", w: 0.9, pickW: 2, tone: "silly", broad: true, slots: ["goodone"], join: ([a]) => pick(["WasIAGood" + a, "WasIAGood" + a, "WasIAGood" + a, "WasThatAGood" + a, "YouWereAGood" + a, "IWasAGood" + a, "TheBest" + a + "Ever", "OnceAGood" + a, "Goodbye" + a, "TimeToGo" + a, "OneLast" + a, "RetiredGood" + a]) },
    { id: "landmine", w: 0.8, pickW: 1.4, tone: "silly", broad: true, slots: ["memex"], join: ([a]) => pick([a + "Landmine", a + "WasALandmine", "SteppedOn" + a, a + "IsATrap", "ItsA" + a + "Trap", "Overpriced" + a, "Mispriced" + a, a + "PricedInDivines", a + "Minesweeper", "Clicked" + a + "TooFast", "ReadThe" + a + "Price", "One" + a + "IsALie", a + "Tripwire", a + "PressurePlate", "Booby" + "Trapped" + a, a + "BulkBuyer", "HundredDiv" + a]) },
    { id: "fraud", w: 0.8, pickW: 1.6, tone: "silly", slots: ["memex"], join: ([a]) => pick([a + "InsuranceFraud", a + "Insurance", a + "InsuranceClaim", a + "InsuranceAgent", a + "ClaimDenied", "NotInsuredFor" + a, "Counterfeit" + a, a + "PonziScheme", a + "PyramidScheme", a + "RugPull", a + "ScamArtist", "Laundered" + a, "FakedMyOwn" + a, a + "TaxFraud", a + "WarrantyVoid", a + "Deductible", a + "ActOfGod", "NoRefunds" + a, a + "Forgery", "Embezzled" + a, "WantedFor" + a + "Fraud"]) },
    { id: "union", w: 0.8, tone: "silly", broad: true, slots: ["memex"], join: ([a]) => pick([a + "Union", a + "Coalition", a + "WorkersUnion", "ChildrenOf" + a, "Anti" + a + "Alliance", a + "AndGoCorps", a + "UnionRep", a + "SecretService", "BureauOf" + a, a + "AndGoIndustries"]) },
    { id: "ten-percent", titled: true, w: 0.7, tone: "silly", broad: true, slots: ["deathby"], join: ([a]) => a + pick(["TookMyExp", "AteTenPercent", "TookTenPercent", "WonToday", "SentMeToTown"]) },
    { id: "one-button", w: 0.6, tone: "silly", broad: true, slots: ["skillwhole"], join: ([a]) => pick(["OneButton" + a, "Just" + a + "Bro", a + "ButWorse", a + "ButBudget", a + "AtHome"]) },
    // PoE2's three armies: Ezomyte, Maraketh and Karui
    { id: "faction-hr", w: 0.6, tone: "silly", broad: true, game: "2", slots: ["faction"], join: ([f]) => pick([f + pick(PREMISES), f + pick(DEPARTMENTS), f + pick(DEPARTMENTS), f + "HRComplaint", f + "HR", f + "HRDepartment", "HRWarned" + f, "ReportedTo" + f + "HR", f + "HRIsWatching", "FiredBy" + f + "HR", "BannedBy" + f + "HR"]) },
    { id: "faction-war", w: 0.7, tone: "silly", broad: true, game: "2", slots: ["faction"], join: ([f]) => pick([f + "Propaganda", f + "Recruit", f + "Deserter", f + "DoubleAgent", "SiegedBy" + f, f + "PaysBetter", f + "StoleMyCastle", "DefectedFrom" + f, f + "HasSnacks", f + "Intern", f + "IsTheGoodGuys", "NobodyPicks" + f, "FakeNews" + f, f + "PatchNotes", f + "RuinedMyLife", "BribedBy" + f, f + "MadeMeDoIt"]) },
    // Each army's own reputation: Maraketh make people pull caravans, Ezomytes are furry poets, Karui leaders go mad
    { id: "faction-own", w: 1, tone: "silly", broad: true, game: "2", slots: ["faction"], join: ([f]) => f + pick(FACTION_JOKES[f.toLowerCase()] || ["Recruit"]) },
    { id: "faction-line", w: 0.8, tone: "silly", broad: true, game: "2", slots: ["factionline"], join: ([a]) => a },
    { id: "caravan", w: 0.5, tone: "silly", broad: true, game: "2", slots: ["memewho"], join: ([a]) => pick([a + "PullsTheWagon", a + "PullsTheCaravan", "Pull" + a + "Pull", a + "SkippedPullDay", a + "StoleMyCastle", a + "NeedsABrush", a + "RecitesPoetry", a + "RolledInsane", a + "SaysOopsie"]) },
    { id: "joined-for", w: 0.5, tone: "silly", sillyOnly: true, game: "2", slots: ["factionstar"], join: ([a]) => pick(["SimpingFor" + a, "JoinedFor" + a, "HereFor" + a, "OnlyHereFor" + a, a + "Simp", a + "Apologist", "IJoinedFor" + a, "DownBadFor" + a]) },
    { id: "faction-feet", w: 0.7, tone: "silly", sillyOnly: true, game: "2", slots: ["faction"], join: ([f]) => pick([f + "FeetPics", f + "FeetPics", f + "FeetInspector", "HereFor" + f + "Feet", "PaidFor" + f + "Feet", f + "FootSoldier", f + "LostTheirShoes", f + "FeetReveal", "Barefoot" + f]) },
    // The classics: Le Toucan, the Vision, "you profit 35c", "just in time", "take my energy"
    { id: "toucan", w: 0.6, tone: "silly", broad: true, slots: ["memewho"], join: ([a]) => pick(["Praise" + a, a + "PraisesToucan", "LeToucan" + a, "Le" + a + "Praise", a + "SaysPraise", "MutedFor" + a]) },
    { id: "vision", w: 0.8, tone: "silly", broad: true, slots: ["memex"], join: ([a]) => pick([a + "IsTheVision", "TheVisionHates" + a, "TheVisionWants" + a, "Visionary" + a, a + "BreaksTheVision", "ManyClicksPer" + a, agree(a, "NeedsFriction")]) },
    { id: "profit", w: 0.7, tone: "silly", broad: true, slots: ["memex"], join: ([a]) => pick(["YouProfitOne" + a, a + "ForFiveMaps", a + "AndFiveMaps", a + "OrNoBalls", "TakeMy" + a, "GGGTakeMy" + a, a + "AlwaysFifty"]) },
    { id: "classic-who", w: 0.9, tone: "silly", broad: true, slots: ["memewho"], join: ([a]) => pick([a + "Btw", a + "JustInTime", "Captured" + a, "FilteredBy" + a, "CorpseExploded" + a, a + "DidntReadIt", a + "ReflectedOnIt", "WhatInDamnation" + a, a + "GotGonged"]) },
    // PoE2: 1.0 is really 0.6 and we never left early access; and the league shortens to CoW
    { id: "still-ea", w: 0.9, tone: "silly", broad: true, game: "2", slots: ["memex"], join: ([a]) => pick([a + "IsStillInEA", a + "NeverLeftEA", a + "InZeroDotSix", "EarlyAccess" + a, "ZeroDotSix" + a, a + "IsEarlyAccess", a + "ComesInNextPatch", a + "FixedNextPatch", "Unfinished" + a]) },
    { id: "ea-who", w: 0.6, tone: "silly", broad: true, game: "2", slots: ["memewho"], join: ([a]) => pick([a + "IsStillInEA", a + "NeverLeftEA", a + "OfZeroDotSix", "EarlyAccess" + a, a + "BetaTester", a + "TestsForFree"]) },
    { id: "cow", w: 0.6, tone: "silly", broad: true, game: "2", slots: ["memewho"], join: ([a]) => pick(["MadCow" + a, "HolyCow" + a, a + "SaysMoo", a + "OfTheHerd", a + "HerdsCows", a + "TheCowlord", a + "TheCowqueror", a + "HasACow"]) },
    // The running joke that streamers get a client with better drops
    // Every archetype has a day job: minion players run HR, totems are contractors, trappers do health and safety
    { id: "job-line", w: 1.1, tone: "silly", broad: true, slots: ["jobline"], join: ([a]) => a },
    { id: "job-office", w: 1.2, tone: "silly", broad: true, slots: ["jobthing"], join: ([a]) => officeName(a) },
    { id: "job-who", w: 1.1, tone: "silly", broad: true, slots: ["jobwho"], join: ([a]) => a + pick(((OFFICE_OF.get(a.toLowerCase()) || {}).title || OFFICE_TITLES)) },
    // Every league mechanic has its caricature: Heist opens doors, Delvers are mole people, Ritual rerolls for a Mirror
    { id: "main-line", w: 2, tone: "silly", broad: true, slots: ["mainline"], join: ([a]) => a },
    { id: "main-own", w: 2.4, pickW: 6, tone: "silly", broad: true, slots: ["mainmech"], join: ([a]) => { const x = pick((MAIN_OF.get(a.toLowerCase()) || MAINS[0]).own); return x[0] === "<" ? x.slice(1) + a : a + x; } },
    { id: "main-any", w: 0.7, pickW: 4, tone: "silly", broad: true, slots: ["mainmech"], join: ([a]) => pick([a + "Main", "MyAtlasIs" + a, "Blocked" + a, a + "IsMyWholeAtlas", "OnlyHereFor" + a, a + "OrNothing", "FullTime" + a, "Allergic" + "To" + a, a + "IsNotAGame", "AllIn" + a]) },
    // PoE2's own stories, patch by patch: Geonor recites poems, one tap while sprinting floors you, the Holten Files stay sealed
    { id: "saga-line", w: 2.4, tone: "silly", broad: true, game: "2", slots: ["sagaline"], join: ([a]) => a },
    { id: "saga-own", w: 2.2, pickW: 6, tone: "silly", broad: true, game: "2", slots: ["saga"], make: ([a]) => { const x = pick(sagaOf(a)); return x[0] === "<" ? x.slice(1) + a.w : a.w + x; } },
    // A joke that is about the pick, though it needn't name it: the doors for anything from Heist, the slam for any ape
    { id: "fits-line", unsaid: true, needsPick: true, w: 1.2, pickW: 2.5, tone: "silly", broad: true, slots: ["fitting"], make: ([a]) => pick(linesFor(a.src)) },
    // One word twice over: StormyStorms, StormMcStormface
    { id: "doubled", w: 0.9, pickW: 2.5, tone: "silly", sillyOnly: true, slots: ["dbl"], join: ([a]) => doubled(a) },
    // Stream chat: LBow, WSpears, PogTotem. Then the two eternal complaints: it got nerfed, or it is still OP
    { id: "chat-lw", w: 1, pickW: 3, tone: "silly", broad: true, slots: ["chatx"], join: ([a]) => { const many = dice() < 0.6 && !UNCOUNTED(a) && !NO_Y.has(a.toLowerCase()) ? plural(a) : a; return pick(["L", "W", "L", "W", "BigL", "BigW", "MassiveL", "MassiveW", "HugeW", "FatL", "Common", "Rare"]).replace(/^Common$/, "CommonW").replace(/^Rare$/, "RareL") + many; } },
    { id: "chat-pog", w: 0.9, pickW: 2.5, tone: "silly", broad: true, slots: ["chatx"], join: ([a]) => pick(["Pog" + a, "Pog" + a, "Poggers" + a, a + "Poggers", agree(a, "IsPog"), a + "Pog", "NotPog" + a, a + "PauseChamp", a + "Sadge", "Sadge" + a, a + "Kekw", "LetHimCook" + a, a + "InTheChat", "MaldingAt" + a, "ChatIs" + a + "Good"]) },
    // Min-maxing: MinJoyMaxPain, MinBowMaxRegret, MinMaxedTheFunOut
    { id: "minmax", w: 0.8, tone: "silly", broad: true, slots: ["minmaxline"], join: ([a]) => a },
    { id: "minmax-pick", w: 6, tone: "silly", needsMeta: true, slots: ["minmaxer"], join: ([a]) => a },
    { id: "minmax-word", w: 0.9, pickW: 3, tone: "silly", broad: true, slots: ["chatx"], join: ([a]) => minMaxWith(a) },
    { id: "chat-line", w: 0.7, tone: "silly", broad: true, slots: ["chatline"], join: ([a]) => a },
    { id: "they-nerfed", w: 0.9, pickW: 3, tone: "silly", broad: true, slots: ["nerfed"], join: ([a]) => pick(["InBefore" + a + "Nerf", "TheyNerfed" + a, "TheyKilled" + a, "TheyDeleted" + a, "GGGKilled" + a, "WhoKilled" + a, "TheyGutted" + a, agree(a, "IsDead"), agree(a, "IsDeadAgain"), agree(a, "IsActuallyDead"), "RipTo" + a, a + "GotDeleted", "TheyBuriedMy" + a]) },
    { id: "nerf-stack", w: 0.8, tone: "silly", broad: true, game: "1", slots: ["stackattr"], join: ([a]) => pick(["TheyNerfed" + a + "Stacker", "TheyKilled" + a + "Stacker", "TheyDeleted" + a + "Stack", a + "StackerIsDead", a + "StackerIsDead", a + "StackingIsDead", "RipTo" + a + "Stacker", "WhoKilled" + a + "Stacker", a + "StackerSurvivor", "GGGHates" + a + "Stack"]) },
    { id: "still-op", w: 0.8, pickW: 2.5, tone: "silly", broad: true, slots: ["opthing"], join: ([a]) => agree(a, pick(["IsStillOP", "IsStillOP", "IsGoodNow", "IsFinallyGood", "IsStillBroken", "WasAlwaysOP"])) },
    { id: "client", w: 0.8, tone: "silly", broad: true, slots: ["memewho"], join: ([a]) => pick([a + "OnWrongClient", a + "OnGoodClient", a + "NeedsAGoodClient", a + "OnNormalClient", a + "OnStreamerClient", a + "GotTheClient", a + "ClientDiff"]) },
    { id: "client-drop", w: 0.5, tone: "silly", broad: true, slots: ["memex"], join: ([a]) => pick(["StreamerClient" + a, "NormalClient" + a, a + "ClientDiff", "WrongClientNo" + a]) },
    { id: "kalandra-loot", w: 0.5, tone: "silly", broad: true, game: "1", slots: ["memex"], join: ([a]) => pick([a + "DroppedNothing", "KalandraAte" + a, a + "GotKrangled", "Krangled" + a, "Before" + a + "WasNerfed", "MissOld" + a, "RememberOld" + a, "BringBack" + a]) },
    { id: "pun", w: 0.7, tone: "silly", slots: ["pun"], join: ([a]) => a },
    // The bare memes are likely taken in game, so most come extended: RitualistSkillIssue, SkillIssueOfKaom,
    // SkillIssueAndy, NotSkillIssue, IWouldLikeToBuyYourMageblood
    { id: "pun-plus", w: 4, pickW: 3, tone: "silly", slots: ["pun", "punx"], join: ([p, x]) => memeVariant(p, x) },
    // A general term from the data: MTXEnjoyer, LordOfPatchNotes. All but the first only when one is picked.
    { id: "meta-silly", w: 1, metaW: { epic: 0, mixed: 2, silly: 24 }, tone: "silly", slots: ["metaterm"], join: ([a]) => metaPhrase(a, "silly") },
    { id: "meta-serious", w: 1.5, sillyW: 4, needsMeta: true, slots: ["metaterm"], join: ([a]) => metaPhrase(a, "serious") },
    // Mixed with the rest of the game, so a crowd picking the same term still gets different names
    { id: "meta-head", w: 4, needsMeta: true, slots: ["metaterm", "head"], join: ([a, b]) => metaStem(a) + b },        // DayOneReaper, SoftcoreSerpent
    { id: "meta-rel", w: 1.5, needsMeta: true, slots: ["metaterm", "rel"], join: ([a, b]) => metaStem(a) + b },         // PLMartyr
    { id: "meta-tail", w: 5, needsMeta: true, slots: ["metaterm", "sfx"], join: ([a, b]) => metaStem(a) + b },        // PrivateLeagueOfSouls
    { id: "meta-is", w: 4, needsMeta: true, slots: ["metatrait", "person"], join: p => p.join("") },                      // SoftcoreKitava
    { id: "meta-is-lore", w: 3, needsMeta: true, slots: ["metatrait", "loremix"], join: p => p.join("") },
    // A term and another pick, with a third word so the pair doesn't always read the same: CovensPLReaper
    { id: "meta-in", w: 3, needsMeta: true, slots: ["skillwhole", "metamode"], join: ([a, b]) => a + metaIn(b) },       // FrostboltInPL
    { id: "meta-verb", titled: true, w: 2, needsMeta: true, slots: ["person", "metaown"], join: ([a, b]) => a +
      pick(["Hates", "Loves", "Fears", "Ruined", "Blessed", "Cursed", "Owns"]) + (metaKinds.get(b) === "who" ? plural(b) : b) },   // KitavaRuinedPL
    // FrostStuckInPL, KitavaDiedInSoftcore: the short phrases again, with someone in them
    { id: "meta-stuck", w: 2.5, tone: "silly", needsMeta: true, slots: ["otherwho", "metamode"], join: ([a, b]) => a + pick(["Stuck", "Lost", "Died", "Quit", "Lives", "Trapped", "Naked", "Broke", "Rips", "Farms", "Lags", "Bricked", "Still"]) + metaIn(b) },
    { id: "meta-cls", w: 1, needsMeta: true, slots: ["metaterm", "cls"], join: ([a, b]) => metaClass(a, b) },
    { id: "meta-person", w: 3, needsMeta: true, slots: ["person", "metaown"], join: ([a, b]) => (/s$/i.test(a) ? a : a + "s") + b.replace(/^The(?=[A-Z])/, "") },   // KitavasPatchNotes
    { id: "meta-lore", w: 3, needsMeta: true, slots: ["loremix", "metathing"], join: p => p.join("") },
    { id: "silly-honorific", w: 1, tone: "silly", slots: ["sillyhon", "person"], join: p => p.join("") }
  ];
  // How often a pattern comes up, against the others: 0 is never. `now` is the turn: its tone, game and picks
  function patternOdds(t, now) {
    const { tone, game, picked, chips } = now, joke = t.tone === "silly";
    // One word in a fixed frame wears out quickly when that word is a pick: BlameTheTotem, TotemNotFound
    const often = picked && /^eight/.test(t.slots[0]) ? (tone === "silly" ? 0.6 : 0.3) : 1;
    const odds = () => {
      if ((t.game && t.game !== game) || (t.sillyOnly && tone !== "silly")) return 0;
      if (t.needsLeague) return now.leagues ? 12 : 0;      // a picked league shows its tag often
      if (t.needsPick && !chips.some(c => c.src && slotAccepts(t.slots[0], c)) || t.needsPair && !now.several || t.needsKin && !now.kin) return 0;
      if (now.phrased && !t.needsMeta && t.slots.includes("sfx")) return !joke ? t.w * 6 : tone === "epic" ? 0 : tone === "silly" ? t.w * 60 : t.w * 6;
      if (t.needsMeta) return !now.meta || (tone === "epic" && joke) ? 0 : tone === "silly" ? t.sillyW || t.w * 5 : t.w;
      if (now.meta && t.metaW) return t.metaW[tone];
      if (!joke) return tone === "epic" && picked && t.epicPick !== undefined ? t.epicPick : tone === "epic" && t.epicW !== undefined ? t.epicW : t.w;
      return tone === "epic" ? 0 : tone === "silly" ? (chips.length && t.pickW || t.w) * 16 : t.w * (t.broad ? 1.2 : 0.4);
    };
    return Math.max(0, often * odds());
  }

  const RELATIONS = ["Widow", "Bride", "Kin", "Debt", "Heir", "Oath", "Vow", "Pact", "Herald", "Chosen", "Hound",
    "Thrall", "Scion", "Spawn", "Envoy", "Tithe", "Promise", "Favour", "Grudge", "Echo", "Martyr", "Keeper", "Child",
    "Daughter", "Son", "Consort", "Bane", "Ward", "Wrath", "Mercy", "Penance", "Lament", "Requiem", "Disciple", "Ghost",
    "Shadow", "Blessing", "Curse", "Secret", "Regret", "Gift", "Sin", "Kiss", "Hunger", "Dirge", "Orphan", "Twin"];
  // Half the time the ending comes from what the word is about: a fire has embers, the sea has tides
  const KIN_OF = Object.fromEntries(("fire:Embers Cinders Pyre Kindling Smoke;cold:Thaw Rime Winter Snowfall Hollow;lightning:Thunder Tempest Reckoning Skies;chaos:Ruin Unravelling Doom Whispers;physical:Edge Anvil Weight Scars;" +
    "holy:Psalm Halo Vigil Absolution;undead:Barrow Coffin Vigil Bones Shroud;beast:Den Hunt Howl Trail Pack;blood:Vein Scar Harvest Feast Chalice;poison:Fangs Venom Bloom Sickness;nature:Thorns Roots Bloom Harvest Grove;" +
    "void:Silence Hollow Rift Depths;minion:Host Parade Legion Choir;vaal:Altar Sacrifice Sun Calendar;karui:Ancestors Warsong Voyage Way;templar:Sermon Inquisition Trial;eternal:Empire Senate Legacy;maraketh:Dunes Caravan Mirage Sands;" +
    "ezomyte:Rebellion Hearth Standing;kalguur:Voyage Lantern Forge;azmeri:Wisps Mask Grove;faridun:Raiders Dunes;trial:Gauntlet Verdict Wager;pirate:Anchor Plunder Mutiny Tide;exile:Shore Road Banishment Farewell;" +
    "royal:Court Crown Decree Reign Procession;war:Banner Siege March Warhorn Retreat;madness:Dream Laughter Whispers Mask;fate:Omen Thread Reading Fortune;night:Eclipse Midnight Vigil Gloom;sun:Dawn Noon Daybreak;mist:Veil Haze Lantern;" +
    "sea:Tide Undertow Wake Shipwreck Depths;hunt:Snare Quarry Trail Trophy Tripwire Pitfall Ambush Lure;wealth:Hoard Ransom Fortune Vault;forge:Anvil Hammer Bellows;spirit:Echoes Wisps Vigil;time:Hour Epoch Hourglass").split(";").map(x => { const [k, v] = x.split(":"); return [k, v.split(" ")]; }));
