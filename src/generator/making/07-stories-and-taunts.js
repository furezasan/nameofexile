    /* Lines that work as a name by themselves: short, whole, in words the game uses all the time. Item text (No man burns alone) before barks. */
    const lineWords = new Map();
    yield;
    for (const e of entries) if (e.cat === "quote") for (const w of new Set(e.name.toLowerCase().split(/[^a-z']+/))) lineWords.set(w, (lineWords.get(w) || 0) + 1);
    yield;
    const lines = entries.filter(e => e.cat === "quote" && e.full.length >= 8 && e.full.length <= MAX_LEN).filter(e => {
      const ws = e.name.toLowerCase().split(/[^a-z']+/).filter(Boolean);
      const told = /^From |(?:King in the Mists|Bodach|Mhacha|Catha|Dreamer|Xesht|It That|Varashta|Kelari|Ruzhan|Navira|Kaom|Ikiaho|Ahuana|Utula|Cualli|Kulemak|Kurgal|Amanamu|Ulaman|Rigwald|Una|Venarius|Izaro|Catarina|Coven Queen|Zarokh|Beidat)\b.* line/.test(e.desc);
      return ws.length >= (told ? 2 : 3) && ws.length <= 6 && ws.every(w => lineWords.get(w) > (told ? 2 : 5)) && !/^(h+m*|u+g+h*|a+h+|huh|oh|well|yes|so|but|thank|sorry|got|ok)$/.test(ws[0]) &&
        !/^(the|a|an|of|to|for|and|with|is|are|my|your|in|if|than|or)$/.test(ws[ws.length - 1]) && !SLANG.test(e.full);
    });
    const byTheme = new Map(), bySpeaker = new Map();
    yield;
    for (const e of lines) {
      if (/^From /.test(e.desc) && /^[A-Z]/.test(e.name)) for (const t of e.themes) if (/^[a-z]/.test(t) && t !== "physical") byTheme.set(t, [...(byTheme.get(t) || []), e]);
      for (const m of e.desc.matchAll(/([^,]+) line/g)) { const k = m[1].trim(); bySpeaker.set(k, [...(bySpeaker.get(k) || []), e]); }
    }
    // Now and then a name the game has told already: what the ascendancy answers to, its patron's own words, or a line about what was picked
    // Stories told whole. The player starts as Exile and ends as Godslayer; Sin made the Beast, and his brother Innocence can burn corruption away.
    const STORIES = [
      // What Sin says of the gods he helps you take: who they were, what they lost
      { game: "1", of: /^(?:Abberath|The Faun$)/, tales: "ScholarKing QuafferOfSouls TheClovenScholar AbberathsThirst ThirstOfAbberath AtLastYourThirstEnds FatherOfTheFaun ScholarTurnedGoat".split(" "), names: ["-"] },
      { game: "1", of: /^(?:Brine King|Tsoagoth|The Brine King)/, tales: "LordOfSaltAndScale SaltAndScale ChieftainOfTheMire CursedByLegacy BrideOfTheBrineKing TheReefRemembers EverySpawnAMonster".split(" "), names: ["-"] },
      { game: "1", of: /^Gruthkul/, tales: "MotherBereaved NoFuryLikeAMother QueenOfNoChildren GruthkulStillMourns SheOnceWasAQueen DespairIsAMother".split(" "), names: ["-"] },
      { game: "1", of: /^Yugul/, tales: "MirrorsOfYugul ScholarOfFear YugulStudiedFear TheMirrorsShattered FearLooksBack ShatterEveryMirror".split(" "), names: ["-"] },
      { game: "1", of: /^Ralakesh/, tales: "GodOfHideAndSeek AMillionFaces MillionFacedLiar RalakeshHides PalaceOfEbony WhichFaceIsYours".split(" "), names: ["-"] },
      { game: "1", of: /^Ryslatha/, tales: "RyslathasBrood TheWhiteWorm HerChildrenWereSlain BroodWithoutEnd MatriarchOfWorms RyslathaRemembers".split(" "), names: ["-"] },
      { game: "1", of: /^Shakari/, tales: "RestMyChild SinsDaughter DaughterOfTheWinds TheGoldenBlizzard ArmyInTheDesert YoungQueenOfSands".split(" "), names: ["-"] },
      { game: "1", of: /^Garukhan/, tales: "ArmsOfTheSkyQueen SinRoseIntoTheClouds IShallFindYouNext LoverOfSin TheCloudsKeepHer".split(" "), names: ["-"] },
      { game: "1", of: /^(?:Lunaris|Solaris)/, tales: "SilverSickle ThreadsOfGold TwoSistersOneSky SistersTurnedToWar BlindedByHerPride ColdAndDistantFool".split(" "), names: ["-"] },
      { of: /^Tukohama/, tales: "TheAxeCalledAnger TheSpearCalledGreed MountainOfHeads FatherOfWar TukohamasUglySon".split(" "), names: ["-"] },
      { game: "1", of: /^Kitava/, tales: "TheRavenousOne LordOfTheFeast HornsOfTheRavenous TheFeastIsOver".split(" "), names: ["-"] },
      // Renly pulled the Warrior out of a river and raised them; the Warrior calls Renly father
      { game: "2", of: /^(?:Renly|Warrior)$/, tales: "RenlysFoundling RaisedByRenly RenlyRaisedMe SonOfRenly FatherYouAreAlive FatherWouldBeProud ForMyFathersForge ByMyFathersHonour IWontLetYouDownFather FoundOnTheRiverbank RenlyIsMyDad MyDadIsTheBlacksmith MyDadForgedThis TellDadIMadeIt".split(" "), names: ["-"] },
      { of: /^(?:The Trialmaster|Ixchel)/, tales: "NeverSayIxchel DoNotSayIxchel IxchelIsDust WhoTaughtYouThatName IxchelServesChaos TheNameWasIxchel".split(" "), names: ["-"] },
      { of: /^(?:Kaom$|Marceus|General Marceus)/, tales: "HeadOnKaomsBelt LioneyeOnKaomsBelt AnotherHeadForKaom KaomsBeltTrophy".split(" "), names: ["-"] },
      // The Rogue Harbour crew, by what they call each other
      { game: "1", of: /^(?:Heist$|Rogue Harbour)/, tales: "LadyKurai LadyKuraiSaidNo KuraisCrew KuraiIsWatching KuraisContract GotItTulls BigBoyTibbs RudeKarst ShutUpNenet KarstReadsABook IslaTerrorisesNiles GuardsIncoming BleakworthAlleyJob VindyBoy KarstBeProfessional".split(" "), names: ["-"] },
      { game: "1", of: /^(?:Karst|Tibbs|Nenet|Isla|Niles|Kurai)/, tales: "LadyKurai LadyKuraiSaidNo KuraisCrew KuraiIsWatching KuraisContract GotItTulls BigBoyTibbs RudeKarst ShutUpNenet KarstReadsABook IslaTerrorisesNiles GuardsIncoming BleakworthAlleyJob VindyBoy KarstBeProfessional".split(" "), names: ["Karst", "Tibbs", "Nenet", "Isla", "Niles", "Kurai"] },
      { game: "1", of: /^Tullina/, tales: ["GotItTulls", "TullsGotIt", "TheBleakworthJob"], names: ["-"] },
      { game: "1", of: /^Vinderi/, tales: ["VindyBoy", "WereDoneVindyBoy"], names: ["-"] },
      // Doryani on the player, for what they did to his temple. The classes have answers
      { of: /^(?:Demon of Atzoatl|Doryani|Doryani, .*|(?:Apex|Temple) of Atzoatl)$/, tales: "DemonOfAtzoatl TheDemonOfAtzoatl AtzoatlsDemon BurnToAshDemon DoryaniFearsTheDemon DoryaniCallsMeDemon TheDemonHasComeForMe IEndedAtzoatl AtzoatlWasMyFault AtzoatlRemembersMe ThousandfoldForAtzoatl TheDemonOfWhat WrongManDoryani TheOnlyDemonIsYou DemonOfTheTemple ForWhatIDidToAtzoatl".split(" "), names: ["-"] },
      // The Lake: a league once, an anomaly in PoE1 now, a unique map in PoE2
      { game: "1", of: /^The Lake of Kalandra$/, tales: "KalandrasAnomaly TheLakeIsAnAnomaly AnomalyOfTheLake TheLakeWasALeague OnceALeagueNowALake FoundTheLakeAgain TheLakeRemembersMe ReflectionsOfTheLake LostInTheLake TheLakeGrowsStill".split(" "), names: ["-"] },
      { game: "2", of: /^The Lake of Kalandra$/, tales: "MappedTheLake TheLakeIsAMapNow FoundTheLake TheLakeRemembersMe BeneathStillWaters TheLakeIsWatching ReflectionsOfTheLake DrownedInTheLake TheLakeGrowsStill DontDrinkTheLake".split(" "), names: ["-"] },
      // The Druid lost Aoife; the Siren sings in her voice
      { game: "2", of: /^(?:Aoife|Druid)$/, tales: "SoLongMyLove ForAoife MyLostAoife TheDruidLovedAoife AoifesDruid StillMissingAoife NotAoifesVoice AoifeWaitsForMe TheDruidMournsAoife".split(" "), names: ["-"] },
      { game: "2", of: /^Shadow$/, tales: "TheDemonOfWhat WrongManDoryani YouHaveTheWrongMan DemonOfAtzoatlWho".split(" "), names: ["-"] },
      { game: "2", of: /^Duelist$/, tales: "TheOnlyDemonIsYou NeverFightsFair EnoughGamesDoryani".split(" "), names: ["-"] },
      { of: /^(?:Exile|Godslayer|of the Godslayer|Ah Godslayer)$/, tales: "ExileGodslayerDemon GodslayerInExile OnceAnExile ExileToGodslayer FromExileToGodslayer AhGodslayer BeReadyGodslayer TheLastGodslayer GodslayerWithoutGods StillJustAnExile TheExileWhoSlewGods NoGodsLeftToSlay BornExileDiedGodslayer GodsBleedToo GodslayerByTrade TheReluctantGodslayer ExileBeforeGodslayer ExileOfFallenGods TheyCalledMeExile TheyCallMeGodslayer GodslayerStillExiled".split(" ") },
      { of: /^(?:Sin|Innocence|Sin and Innocence|The Beast|Beast|Corruption)$/, tales: "BrotherOfSin BrotherOfInnocence SinAndHisBrother InnocenceAgainstSin CleansedByInnocence SinMadeTheBeast SinFedTheBeast TheBeastRemembersSin TwoBrothersOneBeast PurgedByInnocence NoInnocenceWithoutSin LastLightOfInnocence CorruptionFearsLight WhereSinFailed InnocenceBeforeSin SinsOnlyBrother InnocenceBurnsTheBeast CleanseTheCorruption TheBeastFearsInnocence ForgiveMeBrotherSin".split(" ") },
      { game: "1", names: ["Mora", "Coven"], of: /^(?:Mora(?![a-z])|The Coven Queen$)/, tales: "MoraLiedToMe MoraUsedMe NeverTrustMora MoraWasTheQueen CrownedByMora ITrustedMora MoraWearsTheCrown MorasFavouriteFool PawnOfMora BoundByMorasLie MoraUntethered MorasFleshRestored MoraFooledUsAll TheLieMoraTold MoraPlayedMe IFreedTheCovenQueen ILetTheCovenQueenIn CovenQueensPawn HelpedTheCovenQueen FooledByTheCovenQueen TheCovenQueenThanksMe CovenQueensErrandBoy TheCovenQueenLied".split(" ") },
    ];
    // Who is whose, from the characters' own words and the developers' lore posts: "a relation b", then the game if only one tells it. Either one picked can bring up the other.
    const BONDS = TOLD_TIES.split(";").map(t => t.split(" ")).filter(([, rel]) => /^(?:foe|friend|rival|slayer|betrayer|jailer|vassal|servant|devotee|leader|founder|exiler|destroyer|mentor|raiser|vessel|creation|lover|cousin|hunter|champion|admirer|suitor|spurner|brother|sister|son|daughter|granddaughter|grandmother|uncle|father|husband|wife|bride|widow|usurper|member|became|heir|herald|savior|pet|claimant|foundling|captain|ghost|guardian|steed|creditor|seeker|outcaster)$/.test(rel));      // data/lore-ties.tsv
    const BOND_AS = { AlHezmin: "Al-Hezmin", HoodedOne: "The Hooded One" }, said = n => BOND_AS[n] || n.replace(/([a-z])(?=[A-Z])/g, "$1 ");
    const BOND_TALES = {
      outcaster: ["{a}KickedOut{b}", "{a}Dumped{b}", "{b}WasCutBy{a}"], seeker: ["{a}Seeks{b}", "{a}LooksFor{b}", "StillSeeking{b}"], creditor: ["{b}Owes{a}", "{b}StillOwes{a}", "{a}Billed{b}", "{b}sDebtTo{a}"], father: ["{b}sFather", "FatherOf{b}", "ChildOf{a}", "{b}TakesAfter{a}"],
      rival: ["{a}Versus{b}", "{a}Outdid{b}", "{b}sRival", "{a}LaughedAt{b}", "TheAlphaOver{b}", "{b}Envies{a}"], spurner: ["{a}TurnedDown{b}", "{b}Asked{a}Again", "{a}SaidNoAgain", "{b}StillLoves{a}", "SpurnedBy{a}"],
      admirer: ["{a}Adores{b}", "OdeTo{b}", "{a}sPoemFor{b}", "{b}sSecretPoet", "AReasonToSee{b}", "{a}CrumpledThePoem"], herald: ["HeraldOf{b}", "{b}Chose{a}", "{b}sHerald", "{a}Serves{b}"], savior: ["{a}Saved{b}", "{b}Owes{a}", "SavedBy{a}"], pet: ["{b}sPet", "{b}Loosed{a}", "FedTo{a}", "{a}Chomps", "GoodGirl{a}"],
      claimant: ["{a}Seeks{b}", "{b}Denies{a}", "{b}DisownedMe", "{b}sSupposedBrother", "{a}AfterThe{b}Tears", "{b}LeftNoWordFor{a}"], foundling: ["{b}sSupposedSon", "{b}sLostSon", "{a}SeeksHisFather", "HeirOf{b}Allegedly", "{b}NeverNamed{a}"],
      became: ["{a}Became{b}", "{b}WasOnce{a}", "{a}NoMore", "{b}Forgot{a}"],
      vassal: ["{a}Serves{b}", "{b}Commands{a}", "{b}sLoyal{a}", "{a}SwornTo{b}", "InServiceOf{b}"], betrayer: ["{a}Betrayed{b}", "BetrayedBy{a}", "{b}sBetrayer", "{b}Trusted{a}"], devotee: ["{a}PraysTo{b}", "{a}Worships{b}", "{b}Heard{a}", "{b}sFaithful"], champion: ["{a}Serves{b}", "ChampionOf{b}", "{b}sChampion", "{b}Sent{a}"],
      leader: ["{a}Leads{b}", "{b}Follows{a}", "{a}Of{b}"], founder: ["{a}Built{b}", "FounderOf{b}", "{b}Remembers{a}"], exiler: ["{a}Exiled{b}", "ExiledBy{a}", "{b}InExile"], destroyer: ["{a}Ruined{b}", "RuinOf{b}", "{b}Fell"+"To{a}"], mentor: ["{a}Taught{b}", "TaughtBy{a}", "{b}sMentor"], heir: ["HeirOf{b}", "{b}sHeir", "{a}After{b}", "{a}Replaced{b}"],
      captain: ["{a}CaptainsThe{b}", "The{b}Has{a}", "AboardThe{b}", "{a}sFirstMate", "{a}sCrew"], ghost: ["{a}HauntsThe{b}", "BoundToThe{b}", "HeartOfThe{b}", "Free{a}"], friend: ["{a}And{b}", "{a}Remembers{b}", "FriendOf{b}", "{b}sFriend"], suitor: ["{a}Wed{b}", "BridegroomOf{b}", "{a}Loved{b}", "{b}sBridegroom"], steed: ["{b}Rode{a}", "SteedOf{b}", "{b}sWarSteed", "{a}Mourns{b}"],
      servant: ["{a}Serves{b}", "{b}sTrialmaster", "{b}SentThe{a}", "The{a}Of{b}"], foe: ["{a}Against{b}", "{a}Defied{b}", "{b}Fears{a}", "{a}Hunts{b}"], hunter: ["{a}Hunts{b}", "{a}Caught{b}", "{b}Fears{a}", "{b}Escaped{a}"], member: ["{a}OfThe{b}", "{a}sOathToThe{b}", "The{b}Sent{a}", "{a}LeftThe{b}"], slayer: ["{a}Slew{b}", "SlainBy{a}", "{b}sSlayer", "{b}FearsOnly{a}"], raiser: ["RaisedBy{a}", "{a}Raised{b}", "{b}ReturnsFor{a}"], usurper: ["{a}Overthrew{b}", "{a}Against{b}", "DownfallOf{b}"], vessel: ["VesselOf{b}", "{b}sVessel", "{b}Wears{a}"], jailer: ["{a}Chained{b}", "{b}sJailer", "{a}Against{b}", "ChainedBy{a}"], creation: ["{b}Made{a}", "MadeBy{b}", "{b}sCreation"], lover: ["{a}Loved{b}", "ForLoveOf{b}", "{a}And{b}"] };
    yield;
    for (const [a, rel, b, only] of BONDS) {
      const R = cap(rel), tales = (BOND_TALES[rel] || [R + "Of{b}", "{b}s" + R, "{a}And{b}", "{a}" + R + "Of{b}", "{a}Mourns{b}"]).map(t => titleSaid(t.replace("{a}", a).replace("{b}", b).replace(/ss(?=[A-Z])/, "s"), [a, b])).filter(t => t.length <= MAX_LEN);
      STORIES.push({ game: only, names: [a, b], of: new RegExp("^(?:The |Count |Queen |King |Sister |Lady |Lord |Captain |Commander |Admiral |General |Emperor |High Templar |Searing )?(?:" + said(a) + (/^(servant|member)$/.test(rel) || /^(Blight|Decay|Labyrinth)$/.test(b) ? "" : "|" + said(b)) + ")(?![a-z'’])"), tales });
    }
    const NAMESAKES = /^(?:Ahuana, Architect|Nashta, The Usurper|Elder Madox|Elder Devourer|Eater of Souls)/;      // Someone else with the same first name
    function storyName(game, recent, pick0) {
      if (pick0 && NAMESAKES.test(pick0.name)) return null;
      const known = STORIES.filter(x => (!x.game || x.game === game) && (!pick0 || x.of.test(pick0.name))), st = pick(known);
      if (!st) return null;
      const word = pick0 && (st.names ? st.names.find(n => pick0.name.includes(n)) : pick0.name.replace(/^(?:of the|The|Ah) /, "")), ok = st.tales.filter(t => !recent.has(t.toLowerCase()) && !(curTone === "epic" && /Dad|MapNow|MappedThe|DontDrink/.test(t)) && (!word || t.includes(word)));
      if (!ok.length || (pick0 && dice() * 12 > ok.length + known.reduce((n, x) => n + (x === st ? 0 : x.tales.length), 0))) return null;      // a pick with four stories tells them less often than one with twelve
      const name = pick(ok), w = word || (st.names && st.names.find(n => name.includes(n))) || (name.match(/Godslayer|Exile|Innocence|Sin|Beast|Corruption/) || [name])[0], e = pick0 || entryCalled(w) || entryCalled("the " + w) || tieSource(said(w));
      return { name, template: "told-story", pattern: null, parts: [{ word: w, source: e ? { id: e.id, name: e.name, cat: e.cat } : null }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const tieSources = new Map();
    const tieSource = n => {
      if (!tieSources.has(n)) tieSources.set(n, entries.find(e => /^(boss|god|unique)$/.test(e.cat) && new RegExp("\\b" + n + "\\b").test(e.name)) || entries.find(e => new RegExp("\\b" + n + "\\b").test(e.name)));
      return tieSources.get(n);
    };
    const NOT_THING = wordsThatAre("not a thing alone");
