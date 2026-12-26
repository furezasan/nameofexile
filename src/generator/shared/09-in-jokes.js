  // Boats, fish and the people who know too much. Epic gets the hushed half
  const SECRETS = "TheyKnowAboutTheBoat AskNotAboutTheFish SpeakNotOfTheBoat TheBoatNeverArrived TheTideKeepsItsSecrets WhatTheFishermanKnew TheFishermanSaidNothing HeWhoSawTheBoat IHaveSeenTheBoat TheSeaRemembersTheBoat NoOneAsksTheFisherman TheRodAndTheSilence BeneathTheStillWater SomethingTookTheBait TheLineWentQuiet TheBoatWithoutACrew CastInSilence TheLastFisherman TheyTookTheFisherman ASecretSoldInFish TheShipNoOneCounted TheHarbourLies DoNotFollowTheBoat TheFishSpokeFirst WhatTheTideReturned AnEmptyBoatCameBack TheGhastlyFisherman TheFishermanBehindYou TasaliosIre TheFishTellTheTruth ThreeWishesFromAFish TheAncientFishSpoke TheHoursSpentFishing GiveAManAFish TheFallenAngler WhoSlithersBeneath TheGemfishKing LordOfMinnows WhoDevouredTheLand FairgravesBane TheIslandFisher CatchOfTheDeepOnes".split(" ");
  // Krillson, Master Fisherman, of Winding Pier fame (PoE1)
  const KRILLSON = "KrillsonWasHere IMetKrillsonOnce KrillsonTaughtMe KrillsonOfWindingPier ApprenticeOfKrillson KrillsonKeepsTheSecret OnlyIHaveSeenKrillson KrillsonVanished SwornToKrillson KrillsonsLastCatch TheRoadToWindingPier WindingPierAwaits LostNearWindingPier WhenKrillsonVanished MasterOfWindingPier".split(" "), KRILLSON_JOKES = "KrillsonBlockedMe KrillsonLeftOnRead KrillsonIsNotReal KrillsonIsReal KrillsonTruther KrillsonAffection GiftedKrillsonAFish KrillsonOwesMeARod FailedKrillsonsCheck PassedTheRodCheck KrillsonStoleMyFish FishBuddyKrillson KrillsonBuildOfTheWeek KrillsonSaidNoRod".split(" ");
  const BOAT_JOKES = {
    b: "BoatLeagueWhen BoatLeagueSoon StillNoBoatLeague BoatLeagueConfirmed BoatLeagueDenied BoatLeagueTruther BoatLeagueCopium WaitingForBoatLeague BoatLeagueInMyDreams TheyHidTheBoatLeague BoatLeagueIsReal BoatLeagueNextLeague ThisIsNotBoatLeague AlmostBoatLeague BringYourOwnBoat FishermansNda FishingWasPatchedOut CaughtFishingAgain FishingIsTheEndgame TheFishAreListening IKnowTooMuchFish RodOfTheConspiracy FishingExpertInDenial SilencedByFishermen BigFishIsWatching MutedForFishingSecrets MutedForFishFacts AreFishermenLiars EffishencyExpert RedHerringCollector OnlyCaughtBoots CaughtADivineFish AlreadyCookedFish FishRotEnjoyer ReelingStability AlluringMaps WishForFish AreasAreAlluring CatchTheseFish FishAreAlluring FishLineStrength IllegalFisherman LicensedFisherman EpicFishingTrip HundredMillionGoldFish FishingMinigameAwesome RodGearCheck ExoticFishDealer FishDontLieToMe PoolConsumption".split(" "),
    1: "NotQuiteBoatLeague KingsmarchWasTheBoat ShippingLeagueExile MyShipmentSank KingsmarchShipping ShippedMyBuildAway LostAtSeaInKingsmarch ShippingNotFishing AllflameNotABoat AllflameHadABoat PiratesTookMyShipment ShipmentDelayedAgain PortTaxInKingsmarch SettlersOfTheBoat CrewDemandsWages".split(" ")
  };
  // The Allflame league, "scuba" to its players: diving off Valerie's ship, breathing by lantern light. Epic gets the solemn half
  const SCUBA = "TheSovereignSails VesperKeepsTheFlame BoundToTheSovereign ValeriesFirstMate TheLanternsFlicker BreathOfTheAllflame SparkOfTheAllflame CrewOfTheSovereign TheAllflameStillBurns BeneathTheBlackCurrent WhatTheDivingBellSaw TheTideWitchCameFirst VelkaWantedTheFlame TheLastLanternFades FreeVesper HeartOfTheSovereign DeadMenKeepTheSulphur WhereNoLanternBurns TheDeepTookMyBreath".split(" ");
  const SCUBA_JOKES = "ScubaLeague ScubaLeagueWhen ScubaExile ScubaLeagueVeteran ForgotMyOxygen OutOfAirAgain DrownedInAllflame ScubaDivingForDivs LanternTooFarAway BathysphereLeftMe WaitForTheBathysphere PickAGhostlyCopy FourGhostsNoneGood WrongGhostlyCopy SpentMyLastDucat HoldYourBreathExile NineChartsOneDeath VesperTookMyDucats SulphurForVesper TaggIsTheFirstMate ScubaGearCheck SnorkelBuild WetsuitOfExile OneMoreChartValerie ItWasScubaLeague CameForBoatGotScuba LostMyLootAtSea".split(" ");
  const scubaLine = () => pick(curToneNow() === "epic" || (curToneNow() !== "silly" && dice() < 0.5) ? SCUBA : SCUBA_JOKES);
  // Boots without movement speed go straight to the vendor
  const BOOTS = "TheRoadWoreThemThin NoRoadIsShort TooSlowForTheHunt TheSlowRoadHome LeadenBoots BootsOfTheLongRoad WornByALongRoad OneStepBehindDeath TheBootsRemember".split(" ");
  const BOOTS_JOKES = "NoMSOnBoots NoMSOnBoots ZeroMSBoots ZeroMS IsMSAnImplicitYet MakeMSImplicit MSShouldBeImplicit MSIsNotAnImplicit BootsWithoutMS NoMSNoSale NoMSNoDeal NoMSNoBoots TenMSBoots MSOrVendor VendorTheBoots WhoCraftedTheseBoots PerfectBootsNoMS GoodBootsNoMS StillNoMSOnBoots TripleResNoMS ForgotMSOnBoots WhereIsTheMS SlowBootsExile BootsOfStandingStill MSTaxOnBoots BootsRolledTenMS WalkingEverywhere NoMSStraightToVendor SixAffixesNoMS NoMSJustVibes".split(" ");
  const bootLine = () => pick(curToneNow() === "epic" ? BOOTS : BOOTS_JOKES);
  const krillLine = () => pick(curToneNow() === "epic" || dice() < 0.4 ? KRILLSON : KRILLSON_JOKES);
  const boatLine = () => gameNow === "1" && dice() < 0.15 ? krillLine() : pick(curToneNow() === "epic" ? SECRETS : dice() < 0.35 ? SECRETS : gameNow === "1" && dice() < 0.4 ? BOAT_JOKES[1] : BOAT_JOKES.b);
  let curToneNow = () => "mixed";
  // What players miss. Leagues only come up when picked, so these are mechanics
  const OLD_THINGS = {
    1: "Reflect Reflect Azmeri Azmeri HarvestCrafting Sextants AltSpam DoubleDipping Snapshotting ZanaMods TradeChat Vendors Headhunter Masters FlaskPiano Nets LabRuns Strongboxes Wisps Atlas Rares ExaltedOrbs Reveals".split(" "),
    2: "Azmeri Azmeri Towers Tablets Honour Wisps Temporalis Parry Spirits Archmage HeraldChains Ruthless Atlas Rares Mapping Breaches Balance".split(" ")
  };
  // Mules: made for one gem, named by falling on the keyboard
  const MULE_JOKES = "GemMuleNumberNine DeleteMeAfterActOne DeleteMeLater DeletedInFiveMinutes MuleNumberTwelve AnotherGemMule JustAGemMule MuleOfExile BornToMule TempCharDoNotKeep TempCharIPromise TempCharSinceBeta ThisIsNotMyMain MyMainIsWaiting RelogToMain BackToMyMain NotEvenMyFinalMule OneGemThenDelete HereForOneGem HereForOneSupport NessaKnowsMeByName UnpaidStashTab WalkingStashTab CheaperThanAStashTab NoStashTabsLeft StashTabWithLegs StillOnTheBeach NeverLeavesTown LivesInLioneyeWatch LevelTwoForever RetiredAtLevelTwo NamedInThreeSeconds NameGoesHere InsertNameHere NameLaterMaybe AsdfWasTaken QwertyWasTaken AllGoodNamesTaken IgnoreThisCharacter DoNotInviteMe MuleSlotTwentyFour SlotFillerExile OutOfCharacterSlots MuleyMcMuleface HoldThisForMe BagHolderOfExile".split(" "), MULE_EPIC = "BeastOfBurden TheNamelessPorter BearerOfBurdens TheOneWhoCarries TheyWillForgetMe BornToBeForgotten ICarryWhatTheyLeave TheBurdenedOne KeeperOfAnothersGold ALifeOfOneErrand TheMuleOfWraeclast WashedAshoreForThis NeverMeantToStay TheForgottenBearer GoneBeforeTheTide".split(" ");
  const KEY_ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const LEFT_KEYS = "asdfgasdfgqwertzxcvb", RIGHT_KEYS = "hjklhjklyuiopnm";
  // Two hands taking turns, mostly on the home row: jdopfgnjhdfiugnli
  function keyMash(n) {
    let s = "", left = dice() < 0.5;
    while (s.length < n) {
      const keys = left ? LEFT_KEYS : RIGHT_KEYS;
      for (let k = 1 + Math.floor(dice() * 3); k > 0 && s.length < n; k--) { let c = pick([...keys]); if (c === s[s.length - 1]) c = pick([...keys]); s += c; }
      left = !left;
    }
    return s;
  }
  const mashLength = () => 7 + Math.floor(dice() * 13);
  const TITLED = new Set();      // The Trialmaster, The Wickerman: names that keep their "The"
  // Somebody known by a title is not said like a name: WeaponOfTheSmuggler, TheKingDroppedASock
  const BY_TITLE = wordsThatAre("called by a title", "jobs"), goesBy = w => TITLED.has(w) || BY_TITLE(w);
  function withThe(name, parts) {
    for (const p of parts) if (p.pos === "p" && !(p.src && p.src.cat === "own") && goesBy(p.w))
      name = name.replace(new RegExp("(^|[a-z])" + p.w + "(?=[A-Z]|$)"), (m, c, at, all) => (/(?:The|Last|First|My|No)$/.test(all.slice(0, at + c.length)) ? m : c + "The" + p.w));
    return name;
  }
  for (const k in TALES) TALES[k] = TALES[k].split(" ");
  for (const k in TALES_WITH) TALES_WITH[k] = TALES_WITH[k].split(" ");
  const tale = (kind, a) => {
    const who = /-who$/.test(kind) && goesBy(a) ? "The" + a : a;
    const thing = dice() < 0.4 ? pick(BOOK_THINGS.filter(t => stemOf(t) !== stemOf(a))) : "";
    const fits = (thing ? TALES_WITH[kind.split("-")[1]].map(t => t.replace("~", thing)) : TALES[kind]).filter(t => t.length - 1 + who.length <= MAX_LEN && !new RegExp(a + "(?![a-z])").test(t));
    return fits.length ? pick(fits).replace("X", who).replace(/ss(?=[A-Z])/, "s") : "";
  };
