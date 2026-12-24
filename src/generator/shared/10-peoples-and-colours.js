  /* One noun that holds or belongs to another reads better with "of": HeartSin -> HeartOfSin, TrialTasalio -> TrialOfTasalio,
     SinHerald -> HeraldOfSin. The first list can hold things, the second is what gets held. */
  const OF_HOLDERS = new Set(("heart soul core eye eyes hand hands voice skull bone bones blood fang fangs claw claws tongue maw face womb spine flesh skin breath tears crown throne shrine altar temple " +
    "tomb crypt grave gate gates tower halls hall palace chapel cathedral sanctum vault vaults prison pit well river sea ocean lake garden field fields valley forest mountain path road bridge island isle " +
    "blade sword spear axe bow arrow hammer shield helm mask cloak mantle banner ring amulet chalice cup key book tome scroll song hymn dirge word words name mark sign sigil seal rune brand totem idol relic " +
    "orb lantern flame flames fire ember embers spark light shadow shade storm tide wave rain winter night dawn dusk hour age era day dream dreams nightmare vision echo memory whisper scream cry " +
    "oath pact vow price cost gift curse blessing burden weight trial test siege war rite ritual feast hunger thirst wrath rage fury anger sorrow regret mercy grace " +
    "king queen lord lady prince saint priest prophet herald champion warden guardian keeper harbinger servant slave master god goddess demon ghost spirit wraith army legion court order cult house " +
    "child son daughter heir widow bride mother father brother sister scion disciple envoy martyr thrall chosen twin spawn hound apostle vessel avatar aspect " +
    "seed root thorn thorns flower chain chains wall walls mirror window door edge end depths touch kiss grasp grip embrace scent taste sea").split(" "));
  const OF_HELD = new Set(("sin sins fear blood death ruin rage hate hatred pain agony anguish misery sorrow grief despair dread terror horror madness lunacy malice spite wrath fury anger envy greed pride " +
    "lust sloth gluttony vengeance betrayal treachery deceit corruption decay rot plague blight ash ashes dust bone bones shadow shadows darkness night dawn dusk light flame flames fire frost ice winter " +
    "snow storms thunder lightning iron steel gold silver stone glass salt venom poison chaos entropy order war peace glory honour faith hope mercy grace purity wisdom power innocence penance suffering " +
    "torment sacrifice souls spirits kings gods wolves ravens thorns chains time silence oblivion eternity fate destiny hunger thirst famine delirium dreams nightmares lies secrets sands sand tides " +
    "embers cinders smoke mist stars exile conquest slaughter carnage massacre undeath ghosts wraiths serpents spiders tears regret remorse lament").split(" "));
  const BOOK_OF = ("TheBookOf TheBalladOf TheTrialOf TheSagaOf TheTaleOf TheGospelOf LastDaysOf TheLastSonOf TheLostArtOf TheLifeOf TheManyLivesOf TheSecretsOf LettersTo ALetterTo InMemoryOf " +
    "InSearchOf TheSilenceOf TheDaughtersOf TheYearOf ThePriceOf").replace("TheLostArtOf ", "").split(" ");
  const BOOK_SONG = "ASong ACrown ACourt AThrone AStorm AFeast ADance ANight ATale AWar AKingdom AnEmpire AnOath AHouse AGarden ACity AHistory AMemory AWinter ASea".split(" ");
  const BOOK_DID = "Fell Slept Burned Waited Ruled Drowned Returned Remembered Refused Forgot Wept Knelt Lied Lived Died Sang Vanished Woke Bled Prayed Stayed".split(" ");
  const BOOK_PLACE = ("WinterIn ANightIn LastNightIn DeathComesTo TheRoadTo OnceIn LettersFrom Beneath NoDawnIn AWitchIn TheFallOf LongAgoIn AllRoadsLeadTo GhostsOf TheBellsOf " +
    "LastLightIn AGraveIn OnTheRoadTo TheLastKingOf ASaintIn RainOver AshesOver FarFrom FarewellTo ReturnTo").split(" ");
  const BOOK_THINGS = "Sea Fire Winter Night Sun Storm River Forest Crown War Void Gods Dead Wolves Ravens Kings Tide Moon Exiles Mountain Desert Dark".split(" ");
  const BOOK_LINES = ("TheLongWinter TheWeightOfCrowns TheQuietAfterWar TheLastGoodKing TheColourOfAsh TheNamesWeBuried NothingGrowsHere NoOneLeavesHere EverythingWasGold WeWereKingsOnce " +
    "WeWereGodsOnce OnceWeWereExiles ThingsLeftUnburied TheHouseIsBurning SmallGodsOfTheCoast AllOurGodsAreDead TheYearWithoutSun OneHundredWinters SevenGravesDeep ThePastIsAGrave " +
    "TheKingIsAsleep NeverWakeTheGod TheUnfinishedOath DaughtersOfNoOne SonsOfNoOne TheMapmakersGhost AfterTheLastDawn TheOtherSideOfDeath APlaceWithoutGods TheHungryYears").split(" ");
  function bookLine() {
    const x = Math.random(), thing = pick(BOOK_THINGS), many = /s$/.test(thing) || thing === "Dead";
    if (x < 0.32) return "WhatThe" + thing + pick("Took Kept Knew Buried Left Saw Forgot Remembered Gave Said Wanted".split(" "));
    if (x < 0.5) return "AllThe" + pick("Dead Lost Drowned Nameless Forgotten Sleeping Broken Hollow Buried Quiet".split(" ")) + pick("Kings Saints Gods Wolves Queens Exiles Heroes Stars Witches Sons Daughters".split(" "));
    if (x < 0.66) return (Math.random() < 0.5 ? "Where" : "While") + (many ? "The" : "The") + thing + pick(many ? "Sleep Wait Sing Dream Die End Weep Remember".split(" ") : "Sleeps Waits Ends Sings Dreams Begins Burns Listens".split(" "));
    if (x < 0.78) return pick("Notes Letters Tales Whispers Voices Songs Echoes".split(" ")) + "From" + pick("TheGrave TheAbyss TheDeep TheRuins Exile TheGallows NoOne TheTomb TheAshes TheVoid".split(" "));
    return pick(BOOK_LINES);
  }
  const ACTS_ONE = ("Flight Battle Chase Pursuit Attack Slumber Hunt Fall Rise Return March Duel Escape Ambush Assault Awakening Descent Ascent Arrival Betrayal Downfall Defeat Triumph Conquest " +
    "Rampage Onslaught Banishment Exile Capture Execution Coronation Burial Vengeance Defiance Surrender Sacrifice Rebellion Wandering Reckoning Charge Dance Feast Trial Undoing Unmaking Torment " +
    "Imprisonment LastStand LastHunt LastBattle LongSleep LastBreath FinalHour").split(" ");
  const ACTS_PEOPLE = ("Flight Battle March Siege Hunt Fall Rise Return War Exodus Uprising Raid Pursuit Conquest Invasion Migration Crusade Last Stand Rebellion Retreat Massacre Slaughter Betrayal Awakening " +
    "Vengeance Voyage Reckoning Downfall Triumph Surrender Gathering Feast Onslaught Defiance Charge Exile Plunder").replace("Last Stand", "LastStand LastMarch").split(" ");
  const ACTS_HELD = "Pursuit Flight Rise Fall Return Triumph Hunt March Siege Awakening Onslaught Conquest Reckoning Descent Feast Dance Slumber Charge Undoing".split(" ");
  // Peoples take "the": HeartOfTheKarui, but HeartOfKitava
  const PEOPLES = { Karui: "Karui", Maraketh: "Maraketh", Azmeri: "Azmeri", Vaal: "Vaal", Faridun: "Faridun", Ezomyte: "Ezomytes", Ezomytes: "Ezomytes", Templars: "Templars", Eternals: "Eternals", Precursors: "Precursors" };
  const OF_GROUP = new RegExp("(Of|By|To|For|From|Before|Under|Beyond)(" + Object.keys(PEOPLES).sort((a, b) => b.length - a.length).join("|") + ")$");
  const isPeople = p => Object.prototype.hasOwnProperty.call(PEOPLES, p.w);
  function ofForm(id, parts) {
    // KaruisGhost -> GhostOfTheKarui, now and then KaruiGhost
    if ((id === "mod-head" || id === "proper-head" || id === "person-rel" || id === "lore-rel") && parts.some(isPeople) && !parts.every(isPeople)) {
      const first = isPeople(parts[0]), who = parts[first ? 0 : 1], thing = parts[first ? 1 : 0];
      const fits = first ? id === "person-rel" || id === "lore-rel" || OF_HOLDERS.has(thing.w.toLowerCase()) : OF_HOLDERS.has(thing.w.toLowerCase());
      if (fits && Math.random() < (first ? 0.75 : 0.95)) return thing.w + "OfThe" + PEOPLES[who.w];
      if (first && (id === "proper-head" || id === "person-rel")) return who.w.replace(/s$/, "") + thing.w;
    }
    if (id !== "mod-head" && id !== "fused" && id !== "lore-rel") return null;
    const [a, b] = parts, held = p => OF_HELD.has(p.w.toLowerCase()) || (p.pos === "p" && p.src && /^(boss|god|place)$/.test(p.src.cat) && !/^The/.test(p.w));
    const holds = p => OF_HOLDERS.has(p.w.toLowerCase());
    if (a.w.toLowerCase() === b.w.toLowerCase()) return null;
    if (holds(a) && held(b) && Math.random() < 0.85) return a.w + "Of" + b.w;                    // HeartSin -> HeartOfSin
    if (held(a) && holds(b) && Math.random() < 0.45) return b.w + "Of" + a.w;                    // SinHerald -> HeraldOfSin, or stays
    return null;
  }
  // What follows the faction's name
  const FACTION_JOKES = {
    maraketh: "PullHarder WagonPuller CaravanCrew CrossFit SummerBod Betrayer StoleMyKill LegDay PullDay HidesTheLizards ForAsala TrustIssues SandEverywhere HRSaysPull".split(" "),
    ezomyte: "Furry Poet FurryPoet MattedFur NeedsABrush MemeLord MemePower OopsiePoopsie HasEinhar WolfCosplay GoodGuy ShedsEverywhere FleaTreatment PoetrySlam NoBillionaires".split(" "),
    karui: "InsanityRoll LeaderWentMad RollsForSanity Oopsie ChillGuy NormalOne ZombieFamily MorningDice IsTheQuietOne DiceEnjoyer SaneSoFar LostTheRoll ExcelSheet".split(" ")
  };
  const FACTION_STARS = ["Asala", "Asala", "Asala", "Zarka", "Einhar", "Geonor", "Rigwald", "Kaom"];
  const FACTION_LINES = ("PullPullPull PullTheCaravan PullTheWagonExile JustUseTheLizards FaridunHadLizards CaravanCrossFit WagonPullerSummerBod HooksAndCardio PullDayEveryDay " +
    "CaravanPersonalTrainer VolunteerWagonPuller AsalaStoleMyKill AsalaDidNothing AsalaWatchedMeDie WeAreNotTheSame CultureOfBetrayers BackToTheWagon " +
    "StinkyFurry FurryAllegations NotAFurryJustEzomyte FurriesAndPoets MemesArePower NoBillionairesHere JustHeroesHere EinharIsOnOurSide GeonorPoetrySlam GeonorsPoetryNight " +
    "DiedDuringThePoem PoetryBeforeMurder OopsiePoopsie OopsieDroppedMyAxe WolvenKingsBarber " +
    "KaomsOopsie KaomRolledAOne KaomWentMadAgain FiveHundredOopsies HeadhunterOopsie TrickedByTangmazu MorningInsanityRoll RollForLeaderSanity LeaderWentCrazyAgain " +
    "TheNormalFaction SandInMyShorts ManyGrainsOfSand SandInYourBoots SentOurWeakestWarrior " +
    "ILearnedLoreFromMemes AllMyLoreIsMemes LoreMasterOfMemes ForMyFaction OneOfAHundredCastles HundredCastlesReached NudgedTheProgressBar IMovedTheProgressBar " +
    "ProgressBarSoldier ProgressBarHero TopFiveHundredSweat SweatlordTookTheFort MyCastleIsABar").split(" ");
  const GAME_MEMES = {
    "1": ("AndFiveNecropolisMaps FiveNecropolisMaps NecropolisMapsPls MirrorForFiveMaps ThicketIsAlwaysFifty TheDreadThicket AlwaysFiftyPercent DreadThicketEnjoyer " +
      "TouchOfGodTouchedMe TouchOfGodSurvivor WorldIsAnIllusion JustInTimeAlva JustinTime AlvaForgotATemple LostTempleAgain StupidBeastCaptured BestFriendsUntilWeKill " +
      "CorpseExplodedMyBoss DiedToReflect ReflectMapHero ReflectWasOnTheMap IzarosGongSolo OoohSaidIzaro GongShow NoMoreContracts BurnTheContracts DeleteAllContracts ContractsEverywhere ContractHater TrippedOnAContract AnotherContract ContractsAreLitter " +
      "BuyAllTheTomes DeleteAllTheTomes TomeBurner TomeHoarder SanctumRunnersUnion AntiSanctumAlliance CropHarvestingBureau FungalBureau SimulacrumSecretService " +
      "OrderOfTheMist SittingInHideout LabEnjoyersAgency RoguesAndSmugglers OneMapPerHour " +
      // Moments everyone remembers
      "KalandraAteMyLoot LakeOfNoLoot WhereDidTheLootGo LootWasBetterBefore SurvivedKalandra KalandraSurvivor ReflectingOnNoLoot SettlersNeverEnded StillInSettlers " +
      "SettlersYearTwo SettlersForever ElevenMonthLeague WaitingForNextLeague LeagueSoonTrustMe StuckInKingsmarch ShipmentStillAtSea HarvestWasTooGood BringBackHarvest " +
      "TooDeterministic HarvestNerfVictim GotArchnemesised TouchedByArchnemesis ArchnemesisSurvivor KrangledAgain KrangledMyItem KrangledAndProud ThrewMyLastNet " +
      "NetsWereAMistake BestiaryNetThrower SynthesisSurvivor MemoryCollapsed SkippedTheQueue StreamerPriority PriorityQueueDenied StillInTheQueue " +
      "WaitedInQueueForThis LootGoblinWitness CulledTheLootGoblin MissedTheGoblin ExpeditionNerfVictim SurvivedTheNerfs CrucibleTreeHugger BuriedInNecropolis " +
      "ESIsStillOP EnergyShieldIsStillOP WhyWouldYouPlayLife LifeIsDeadPlayES NerfESWhen ESSurvivedAgain TheyNerfedMyBuildAgain ClosedOneMoreDoor JuicedByWisps CadiroOvercharged").split(" "),
    "2": ("HRComplaintPending ReportedToHR HRIsWatching HRWantsAWord SiegeBeforeWork LostMyArmyAgain MyTroopsUnionised WarElephantEnjoyer " +
      "OutOfGoldAgain ArmyOfOne WrongFaction SwitchedFactions ThirdPlaceFaction CastleForSale MyCastleNow WhoTookMyCastle " +
      "SoulslikeOfExile DodgeRollSimulator ItsBasicallySouls SlowAndDeliberate WhereIsMyZoomZoom ZoomZoomNoMore FilteredInActOne FilteredByTheMiller PatchedMyZoomZoom " +
      "StillEarlyAccess WeNeverLeftEA NeverLeftEarlyAccess StillInEarlyAccess ZeroDotSix ThisIsZeroDotSix FeelsLikeZeroDotSix WelcomeToZeroDotSix OnePointOhNo " +
      "OneDotOhIsZeroDotSix ItsStillABeta PaidBetaTester FullReleaseWhen RealReleaseWhen WaitForZeroDotSeven TwoDotOhWillFixIt EarlyAccessForever EarlyAccessVeteran " +
      "ESIsStillOP EnergyShieldIsStillOP WhyWouldYouPlayLife NerfESWhen ArmourIsGoodNow ArmourIsFinallyGood ArmourWorksNow ArmourDoesSomethingNow TheyFixedArmour FullReleaseTrustMe ReleasedIntoEA " +
      "HolyCowLeague CowLeagueEnjoyer CowqueredWraeclast MadCowLeague MooqueredTheAtlas UtterlyConquered UdderlyConquered TillTheCowsComeHome CashCowLeague " +
      "SacredCow NoSecretCowLevel ThereIsACowLeague MooveSpeedBoots MilkedTheLeague HerdOfConquerors " +
      "NobodyPicksKarui KaruiUnderdog SomeonePickedKarui WeAreTheGoodGuys TheyAreTheBadGuys FakePatchNotes FactionPropaganda FactionWarCrimes " +
      "FriendshipsRuined FactionTraitor FactionDrama PickedTheWrongSide JoinedForTheHorses WoundedByWords").split(" ")
  };
  const PUNS = [
    ["OneLeftmostFlask", "1"], ["LeftmostFlaskOnly", "1"], ["OneFlaskMageblood", "1"], ["MagebloodRolledAOne", "1"], ["FourFlasksOrVendor", "1"], ["OneFlaskToRuleThem", "1"], ["ItRolledOneFlask", "1"], ["TheOtherFlasksWatch", "1"], ["DivinedItBackToOne", "1"], ["MagebloodWithOneFlask", "1"],
    ["VaalInsuranceFraud", "b"], ["FlaskInsurance", "b"], ["PortalInsurance", "b"], ["DeathInsuranceClaim", "b"], ["HardcoreLifeInsurance", "b"], ["InsuredAgainstRhoas", "b"], ["DiedForTheInsurance", "b"], ["FakedMyDeathInSarn", "b"], ["UninsuredExile", "b"], ["PreExistingCurse", "b"], ["ActOfKitava", "b"], ["HideoutFireSale", "b"], ["CommittedMapFraud", "b"], ["MirrorFraud", "b"], ["IdentityTheftScroll", "b"], ["PonziOfExile", "b"], ["MinesweeperOfExile", "b"], ["MerchantTabLandmine", "b"], ["ExaltsNotDivines", "b"], ["ThatWasInDivines", "b"], ["OneTabOneLandmine", "b"], ["BulkBuyersRemorse", "b"], ["AutopilotedMyDivs", "b"], ["ItWasInDivines", "b"], ["TabTwoIsMined", "b"], ["TrapSalesman", "b"], ["FreeSampleTripwire", "b"],
    ["LetMeBendYourRear", "1"], ["BendYourRear", "1"], ["OopsieDoopsie", "b"], ["Mirrorless", "b"], ["DivinesOrBust", "b"], ["ExaltedExile", "b"], ["OneMoreMap", "b"], ["JustOneMoreMap", "b"],
    ["StandardEnjoyer", "b"], ["RuthlessEnjoyer", "b"], ["CorruptAndPray", "b"], ["VaalAndPray", "b"],
    ["BrickedAgain", "b"], ["WhereIsMyDivine", "b"], ["LootFilterLord", "b"], ["DeliriousExile", "b"],
    ["HardcoreHeartbreak", "b"], ["RipToHardcore", "b"], ["TradeChatHero", "b"], ["SoloSelfFoundIt", "b"],
    ["BreachOfContract", "b"], ["RitualAbuse", "b"], ["ChaosAndOrder", "b"], ["AbyssWatcher", "b"],
    // "Tink": the sound of a Divine Orb dropping
    ["HeardTheTink", "b"], ["TinkTink", "b"], ["WaitingForTink", "b"], ["NoTinkToday", "b"], ["TinkOrSwim", "b"],
    ["TinkTank", "b"], ["TinkTwice", "b"], ["TinkPositive", "b"], ["TinkAboutIt", "b"], ["DivineTink", "b"],
    ["LivingForTheTink", "b"], ["OneTinkAway", "b"], ["TinkTinkHooray", "b"],
    ["FirstToDie", "b"], ["FirstToQuit", "b"], ["FirstToKill", "b"], ["FirstToRip", "b"], ["FirstToTink", "b"],
    // MTX and skins
    ["MtxWhale", "b"], ["AllMtxNoGear", "b"], ["SkinCollector", "b"], ["MtxEnjoyer", "b"], ["PaidForTheSkin", "b"],
    ["SupporterPackSoul", "b"], ["FashionOfExile", "b"], ["EndgameIsFashion", "b"], ["MtxOverDivines", "b"],
    ["OneShotWonder", "b"], ["OneShotAgain", "b"], ["GlassCannonball", "b"], ["SprintToDeath", "2"],
    ["DodgeRollDeluxe", "2"], ["RollDodgeRoll", "2"],
    ["QualityOfLife", "b"], ["Qol", "b"], ["QolEnjoyer", "b"], ["VaalOrNoBalls", "b"], ["GigaChad", "b"],
    ["BrickedMyMageblood", "1"], ["SlamMyExalt", "b"], ["TwoDivinesAnHour", "b"], ["TenRagingTotems", "1"],
    ["ChaosRecipeEnjoyer", "1"], ["AlchAndGo", "1"], ["OrbOfRegrets", "1"], ["SixLinkSomeday", "1"],
    ["HeistedAgain", "1"], ["KiracSentMe", "1"], ["ZanaKnowsBest", "1"], ["LabRunnerForever", "1"],
    ["HarvestMoon", "1"], ["LegionOfDoom", "1"], ["BlightYear", "1"], ["DelveTooDeep", "1"],
    ["WaystoneHoarder", "2"], ["TabletTycoon", "2"], ["SixPortalsLeft", "2"], ["OnePortalLeft", "2"],
    ["DodgeRollDiva", "2"], ["DodgeRollAddict", "2"], ["EarlyAccessEnjoyer", "2"], ["DruidOrDie", "2"],
    // Gaming memes
    ["SkillIssue", "b"], ["GitGud", "b"], ["TouchGrass", "b"], ["GgEz", "b"], ["PressF", "b"], ["Copium", "b"],
    ["Hopium", "b"], ["Based", "b"], ["MainCharacter", "b"], ["OneMoreRun", "b"], ["CarryMePls", "b"], ["MetaSlave", "b"],
    ["RngJesus", "b"], ["LagDiff", "b"], ["PingDiff", "b"], ["NoLifer", "b"], ["SweatyTryhard", "b"], ["ExileWasRight", "b"],
    // Trading
    ["IWouldLikeToBuyYour", "b"], ["StillInterested", "b"], ["NoReplyTrader", "b"], ["PriceFixer", "b"], ["SoldOut", "b"],
    ["WtbLife", "b"], ["IsThisStillAvailable", "b"],
    // Deaths
    ["DesyncDeath", "1"], ["LogoutMacro", "1"], ["VolatileDead", "1"], ["PorcupinePop", "1"], ["RollingMagmaVictim", "2"],
    ["VolatilePlant", "2"], ["OnTheMinimap", "b"], ["OffScreened", "b"], ["DiedToAPack", "b"], ["WhatHitMe", "b"],
    // Crafting
    ["ExaltSlam", "b"], ["AnnulTheGood", "b"], ["ChaosSpam", "1"], ["OneAltAway", "1"], ["SixLinkCope", "1"],
    // Builds
    ["PathOfBuildingDps", "b"], ["PobWarrior", "b"], ["ScreenshotDps", "b"], ["TabulaRasa", "1"], ["StarterGoldrim", "1"],
    ["WanderlustLife", "1"], ["RfEnjoyer", "1"], ["HideoutWarrior", "b"],
    // Loot
    ["MirrorDrop", "b"], ["LootGoblin", "b"], ["FilterHidMyDivine", "b"], ["StackedDecks", "1"],
    // League culture
    ["LeagueStartAgain", "b"], ["PatchNotesCope", "b"], ["ManifestoReader", "b"], ["WeekTwoQuitter", "b"], ["DeadOnDayOne", "b"],
    // NPCs
    ["EinharsGreatJob", "1"], ["JunMission", "1"], ["ZanaSaysHi", "1"], ["GwennenGamble", "b"], ["DorynsTrial", "2"]
  ];
  // Possessive words that are not people ("Death's Harp", "Giant's Blood").
  // red: Strength and fire, green: Dexterity and poison, blue: Intelligence and cold
  const COLOURS = {
    red: "Crimson Scarlet Ruby Vermilion Red", green: "Emerald Jade Verdant Viridian Green", blue: "Azure Sapphire Cobalt Blue Cerulean",
    gold: "Golden Gilded Amber", black: "Black Obsidian Ebon Onyx", white: "White Pale Ivory Alabaster", violet: "Violet Amethyst Purple Indigo",
    orange: "Orange Copper Rusted", pink: "Pink Coral Magenta", teal: "Teal Turquoise", grey: "Grey Silver Ashen", brown: "Brown Umber Russet"
  };
  // A thing named for a colour is of that colour first; what its attribute adds (red for Strength) is one step further off
  const METALS = { Gold: "gold", Topaz: "gold", Silver: "grey", Bronze: "orange" };
  const ownShades = ws => { const k = ws.map(w => METALS[w]).find(Boolean) || Object.keys(COLOURS).find(k => COLOURS[k].split(" ").some(c => ws.includes(c))); return k ? COLOURS[k].split(" ").filter(c => !ws.some(w => c === w || c === w + "en")) : []; };
  const HUE_OF = { marauder: "red", warrior: "red", ranger: "green", huntress: "green", witch: "blue", sorceress: "blue", duelist: "red green", mercenary: "red green", templar: "red blue", druid: "red blue", shadow: "green blue", monk: "green blue", scion: "white gold",
    fire: "red", blood: "red", cold: "blue", water: "blue", sea: "blue", lightning: "gold blue", poison: "green", nature: "green", chaos: "violet", void: "black violet", undead: "black white", holy: "gold white" };
  const huesOf = keys => keys.filter(k => Object.prototype.hasOwnProperty.call(HUE_OF, k)).flatMap(k => HUE_OF[k].split(" "));
  function colourName(p) {
    const w = p.w, src = p.src, own = huesOf(p.themes || []), cls = src ? huesOf(src.classes || []) : [];
    const from = cls.length && (!own.length || Math.random() < 0.6) ? cls : own;
    const hue = pick(COLOURS[from.length && Math.random() < 0.9 ? pick(from) : pick(Object.keys(COLOURS))].split(" "));
    const k = kindOf(p);
    if (k === "who") return pick([w + "The" + hue, hue + w, w + "In" + inHue(hue), hers(w) + hue + pick(["Crown", "Hand", "Oath", "Veil", "Tear"])]);
    if (k === "place") return pick([hue + w, inHue(hue) + "Over" + w, w + "In" + inHue(hue)]);
    return pick([hue + w, hue + w, hue + w, "The" + hue + w, w + "In" + inHue(hue)]);
  }
  const HUE_NOUN = { Golden: "Gold", Gilded: "Gold", Pale: "White", Verdant: "Green", Rusted: "Rust" }, inHue = h => HUE_NOUN[h] || h;      // OathInGold
  const HUED = "Crown Oath Vow Dawn Tide Throne Veil Star Shroud Court Knight Lotus Hour Banner Saint Widow Moon Feather Thorn Mantle Pilgrim Serpent Chalice Covenant".split(" ");
  function colourLine(cls) {
    const keys = cls ? huesOf([cls]) : [], a = pick(COLOURS[keys.length && Math.random() < 0.8 ? pick(keys) : pick(Object.keys(COLOURS))].split(" "));
    const b = pick(Object.values(COLOURS).join(" ").split(" ").filter(x => x !== a)), n = pick(HUED);
    return pick([a + n, a + n, "The" + a + n, inHue(a) + "And" + inHue(b), "OathIn" + inHue(a), n + "In" + inHue(a), "Painted" + inHue(a), a + "Before" + "Dawn", "AllWas" + inHue(a), "NoMore" + a + n, "SevenShadesOf" + inHue(a), "Bleeding" + inHue(a)]);
  }
  const COLOUR_JOKES = "SixBlueSockets SixRedSockets SixGreenSockets NoBlueSockets NeedMoreBlue NeedMoreGreen OutOfChromes ChromaticAddict ChromeSpam SpammedChromes WrongColours AllOffColour ThreeOffColours FiveBlueOneRed FiveRedOneBlue OneGreenPlease StillNoWhiteSocket WhiteSocketDreams RedGemsOnly BlueGemsOnly ColourBlindExile YellowItemEnjoyer AllYellowsNoOrange OrangeText PickedUpEveryBlue IdentifiesBlues WearsWhiteItems BlueItemHoarder RareIsYellow ChromedForHours RainbowGear".split(" ");
  let gemPartner = () => null;       // set by the generator: a support for this skill, or a skill for this support
  function gemPair(p, silly) {
    const mine = p[0].src, sup = mine.cat === "support", own = sup ? mine.full : p[0].w;
    const serious = [(k, g) => k + "Without" + g, (k, g) => k + "And" + g, (k, g) => g + k];
    const jokes = [(k, g) => k + "WithNo" + g, (k, g) => k + "WithNo" + g, (k, g) => k + "Needs" + g, (k, g) => k + "Minus" + g, (k, g) => "No" + g + k, (k, g) => k + "But" + "No" + g, (k, g) => k + "Lost" + g, (k, g) => k + "Hates" + g, (k, g) => k + "Plus" + g, (k, g) => k + "Wants" + g];
    const alone = [g => "ForgotMy" + g, g => "Wheres" + "My" + g, g => "Unlinked" + g, g => "StillNo" + g, g => "SoldMy" + g, g => "LevelOne" + g, g => "SwappedOut" + g, g => "CantFit" + g, g => "OneLinkFor" + g, g => "NeedMore" + g];
    // The support alone, when it is the pick or nothing is
    const other = gemPartner(mine, own.length, silly ? 6 : 7);
    if (silly && (sup || p[0].free) && (!other || Math.random() < 0.4)) return pick(alone)(own);
    if (!other) return silly ? pick(["FourLink", "OneLink", "NoLink", "Unlinked"]) + own : null;
    p.push({ w: other.full, pos: "n", src: other, themes: other.themes });
    const name = pick(silly ? jokes : serious)(sup ? other.full : own, sup ? own : other.full);
    return name;
  }
