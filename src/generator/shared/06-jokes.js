  // [start, place, game]: combined at random, so repeats differ (BackToTheBeach, StillOnTheStrand, WashedUpByLioneye)
  const STARTS = ["BackToThe", "BackOnThe", "StillOnThe", "AnotherDayOnThe", "SeeYouOnThe", "NewLeagueNew", "HomeIsThe",
    "LostOnThe", "WakingUpOnThe", "RespawnOnThe", "DayOneOnThe", "BornOnThe", "MeetMeOnThe", "WokeUpOnThe", "DownOnThe",
    "StuckOnThe", "LivingOnThe", "DyingOnThe", "KingOfThe", "LordOfThe", "CampingOnThe", "OnceMoreToThe", "WelcomeToThe"];
  const START_PLACES = [["Beach", "1"], ["Strand", "1"], ["TwilightStrand", "1"], ["Shore", "1"], ["Sand", "1"],
    ["Riverbank", "2"], ["River", "2"], ["Mud", "2"], ["Gallows", "2"], ["Shipwreck", "1"], ["Wreck", "1"], ["Tide", "1"],
    ["Riverside", "2"], ["Bog", "2"], ["Village", "2"], ["Cart", "2"]];
  const START_FIXED = [["BackToTheBeach", "1"], ["LifeIsABeach", "1"], ["BeachBum", "1"], ["WashedUpAgain", "1"],
    ["WashedAshore", "1"], ["StrandedAgain", "1"], ["HillockAgain", "1"], ["BackToLioneye", "1"], ["BeachedExile", "1"],
    ["BackToClearfell", "2"], ["ClearfellAgain", "2"], ["BackToTheRiverbank", "2"], ["RiverbankAgain", "2"],
    ["BackToActOne", "b"], ["ActOneAgain", "b"], ["ActOneEnjoyer", "b"], ["NewLeagueNewBeach", "1"], ["BackToTheMud", "2"],
    ["BeachRat", "1"], ["StrandRat", "1"], ["SandInMyBoots", "1"], ["SaltAndSand", "1"], ["TideTookMe", "1"], ["ShipwreckedAgain", "1"],
    ["RiverbankRat", "2"], ["MudInMyBoots", "2"], ["ClearfellLocal", "2"], ["ClearfellForever", "2"], ["DragFromTheRiver", "2"],
    ["DayOneExile", "b"], ["LevelOneAgain", "b"], ["FreshExile", "b"], ["NewLeagueSameMe", "b"], ["StartingOver", "b"], ["ActOneLifer", "b"]];
  // Framings for one-word memes, used half the time: FilterAndy -> ImAFilterAndy, YourFilterAndy
  const FRAMES = {
    andy: ["ImA", "YoureA", "Your", "My", "JustA", "Certified", "Average", "Another", "NotA", "Total", "SuchA", "BigTime", "Local"],
    issue: ["Your", "My", "JustA", "NotA", "Classic", "Big", "Average", "Another", "Massive", "Minor", "Huge", "Pure"],
    diff: ["Pure", "Massive", "Huge", "Just", "Classic", "Your", "Insane", "Tiny", "Mega"],
    main: ["ImA", "OneTrick", "Proud", "Former", "Lifelong", "Secret", "Reformed", "Certified", "Your"],
    moment: ["Classic", "Average", "Your", "Peak", "Another", "Just", "Such", "My", "Real", "Big"],
    speedrun: ["My", "Your", "Average", "WorldRecord", "Daily", "Casual", "Any", "Glitched"]
  };
  function frame(core, kind) {
    if (Math.random() < 0.5) return core;
    const f = pick(FRAMES[kind]);
    const art = /A$/.test(f) && vowelSound(core) ? "n" : "";     // ImAn, JustAn
    return f + art + core;
  }
  const AGENTS = ["Bricker", "Dier", "Slammer", "Gambler", "Ripper", "Looter", "Flipper", "Juicer", "Rager",
    "Overcapper", "Theorycrafter", "Respecer", "Mapper", "Farmer"];

  const HONORIFICS = ["Lord", "Lady", "Saint", "Sir", "Mother", "Father", "Brother", "Sister", "Master", "Queen",
    "King", "Warlord", "High", "Elder", "Dame"];
  const MISTERS = ["Mr", "Mr", "Mrs", "Ms", "Dr", "Dr", "Prof", "Sir", "Lord", "Lady"], NOBLES = ["Sir", "Lord", "Lady", "Dame"];
  // Front pieces that go with nearly any thing in the game: Dreadfrost, Deadripper, Necroflame, Magebone. Every letter has some
  const FORES = ("Acid Amber Angel Apex Arc Arch Arctic Ash Astral Battle Beast Bitter Black Blaze Bleak Blight Blood Bone Bramble Bright Bronze Chaos Cinder Coffin Cold Copper Corpse Crow Cruel Crypt Crystal Cult Curse " +
    "Dark Dawn Dead Death Demon Dire Doom Dragon Dread Dusk Dust Eagle Earth Ebon Echo Elder Ember Ether Ever Evil Fang Far Fate Fell Feral Fire Flame Foul Frost Fury Gale Ghost Ghoul Glass Gloom Gold God Gore Grave Grey Grim " +
    "Hate Haunt Havoc Hell Hex Holy Hollow Howl Ice Ink Iron Ivory Jackal Jade Jester Jet Jinx Karma Keen Kill King Kraken Lava Light Lone Lore Lost Low Lunar Lust Mad Mage Magma Mana Mind Mire Mist Moon Murk Myth " +
    "Necro Nether Never Night Nova Null Oak Oath Old Omen Omni Onyx Outer Pain Pale Phantom Pit Plague Primal Pyre Pyro Quake Queen Quick Quiet Quill Rage Raven Razor Red Rot Royal Ruin Rune Rust " +
    "Savage Serpent Silver Sin Skull Soul Spirit Star Steel Stone Storm Sun Swift Terror Thorn Thunder Tomb Toxic True Twin Umbral Under Vampire Vein Velvet Venom Vile Viper Void War Wild Wind Winter Woe Wolf Wraith Wrath Wyrm " +
    "Xeno Xero Yester Yew Yore Young Zeal Zealot Zenith Zephyr Zero Zombie").split(" ");
  const FORES_TODAY = "Cyber Giga Hyper Mega Meta Over Proto Psycho Quantum Super Techno Turbo Uber Uber Ultra".split(" ");      // not in Epic
  const foreJoin = (a, b) => (/^[A-Z][a-z]{3,8}$/.test(b) && a.length + b.length <= 14 && a.slice(-1) !== b[0].toLowerCase() && !(/[aeiouy]$/.test(a) && /^[aeiou]/i.test(b)) && !/(?:ed|ing)$/.test(b) && a.slice(0, 4).toLowerCase() !== b.slice(0, 4).toLowerCase() && !b.toLowerCase().startsWith(a.toLowerCase()) ? a + (b.length > 7 ? b : b.toLowerCase()) : "");      // DustMageblood keeps its capital
  const SILLY_HONORIFICS = ["Uncle", "Auntie", "Lil", "Big", "Baby", "Grandpa", "Granny", "Cousin", "Dr", "Mister"];
  const REBIRTH = ["Reborn", "Ascended", "Unbound", "Unchained", "Awakened", "Reforged", "Remembered", "Returned",
    "Undone", "Eternal", "Ascendant"];
  const PARTICIPLES = ["touched", "marked", "forged", "cursed", "bound", "blessed", "tainted", "scarred", "sworn",
    "kissed", "blighted", "hallowed", "branded"];
  const TINY = ["Ash", "Ember", "Bone", "Blood", "Dust", "Ruin", "Fang", "Thorn", "Salt", "Smoke", "Iron", "Stone",
    "Frost", "Flame", "Shadow", "Storm", "Rot", "Order", "Chaos", "Sin", "Glory", "Ruin", "Silk", "Steel"];
  // Hand-written puns and in-jokes. g: "1", "2" or "b".
  const BROAD_MEMES = ("BuggedInteraction BuggyMechanic TheBugHasReturned TheBugIsBack DidntTheyFixThisBug ThoughtTheyFixedThis TheyFixedTheWrongBug FixedOneAddedTen OldBugNewLeague BugOfExile KnownIssueSinceBeta CannotReproduce WorksOnMyMachine NotABugAFeature ItsAFeatureNow BugReportNumberNine OneBugLeftToFix HotfixedMyBuild HotfixNumberTwelve NobodyTestedThis BugAbuserInDenial ReportedTheBugThrice BugsWereTheEndgame LegacyBugCollector ReproStepsUnknown " +
    "TwinkOfExile LevelOneMillionaire TrustFundExile NepoExile NepoBabyOfExile InheritedMyBuild HandMeDownHero BiSAtLevelTwo SilverSpoonExile MyMainPaysForThis StashTabHeir OldMoneyExile TwinkedToTheTeeth TwinkedForHillock HillockNeverHadAChance MyOtherCharIsRich HeirloomStacker DaddysStashTab BeachRichExile " +
    "ItsTimeToGo ItIsTimeToGo ItsTimeToLogin ItsTimeToQueue TimeToLogout LoggedInToQueue LoggedInToTheQueue QueuedToLogin LoggedInJustToQueue LoginQueueEnjoyer QueueOfExile StillInQueue NinetyThousandthInLine QueuePositionUnknown DiedInTheQueue DisconnectedInQueue BackToTheQueue QueueWasTheEndgame NumberOneInQueue QueuedAllLaunchDay YouWereTheBest NoYouWereTheBest WasIAGoodExile WasIAGoodBuild " +
    "HitsBeforeDeath TwoHitsBeforeDeath OneHitBeforeDeath ZeroHitsBeforeDeath TimeBeforeDeath SecondsBeforeDeath EffectiveHitPool EffectiveHealthPool EnemyMissChance MaximumHitTaken MaxHitNotTaken UnmitigatedDisaster TotalMoreZero IncreasedNotMore " +
    "MultiplierOfExile RechargeDelayed ZeroPercentUptime HundredPercentUptime NegativeResists CappedOnPaper TickedEveryBox ConfigTabWarrior EnemyIsChilledTrustMe PobWarrior FullDpsOnPaper PobSaidIWouldLive PobLiedToMe NineTabsOfPob GuardSkillTicked PinnacleBossTicked " +
    "EnemyIsIntimidated LightRadiusStacker AveragingMyHits StunThresholdOfOne MovementSpeedZero "+
    "MSPaintBuild MSPaintWarrior BillionDpsOnPaper TrustMeBroDps TheoryOfExile DrawnInCrayon DeadOnPatchNotes DiedInThePatchNotes ItWorksInMSPaint HearMeOutExiles InfiniteDpsTrustMe " +
    "MathChecksOutProbably NerfedBeforeLaunch ManyRedArrows TooltipNotFinal RoundedToInfinity BrokenInteraction FixedBeforeLaunch TeaserTheorycrafter NoGemInfoYet " +
    "TheAgeOfMSPaint MSPaintIsUponUs MSPaintSeason NegativeSynergy AntiSynergy ItStunsItself CanISelfStun BuildLeaked DontLeakMyBuild DoesItScaleThough WaitingForTooltips CommentsKilledMyBuild SelfIgniteAgain RuinMyLeagueStart WorstStatInTheGame " +
    "LeToucan PraiseLeToucan PraiseTheToucan ToucanMuted MutedForPraise ToucanEnjoyer TheVision ThisIsTheVision TrustTheVision FrictionIsTheVision " +
    "VisionEnjoyer VisionVictim ClicksAreTheVision YouProfitThirtyFive ThirtyFiveChaosProfit YouProfitTrustMe TrustMeYouProfit GGGTakeMyEnergy TakeMyEnergyGGG " +
    "TakeMyEnergy TookMyEnergy SSFBtw SSFBtwExile DidIMentionSSF HardcoreBtw WhatInDamnation WhatHaveYouDone SixPercentBuff AFullSixPercentBuff " +
    "IDidntReadTheMod ReadTheMapMod WhoReadsMapMods StillSaneExile ThisIsABuff SeeYouInStandard GoPlayStandard PathOfMath PathOfTabs PathOfTrading PathOfWaiting PathOfRegret StreamerClientWhen WrongClient NotOnStreamerClient NormalClientEnjoyer ClientDiff MyClientIsBroken StreamerClientLeaked GiveMeTheGoodClient " +
    "PathOfHideouts PathOfPortals PathOfPercentages PathOfScreenshots PathOfWalking BannedForFishing FishingLeagueWhen NoFishingAllowed AskMeAboutFishing FishingSecretsLeaked " +
    "AlchAndGoCorps BigBreachCoalition ChildrenOfDelve RecentlyIsFourSeconds DefineNearby DefineRecently NearbyIsNebulous WorkingAsIntended " +
    "ItsAFeature ThatsAFeature LootWhen MeleeBuffWhen BuffMeleePls DefenceIsOptional LifeIsOptional ResistsAreOptional HpIsForCowards SixPortalDefence " +
    "OnePortalOneDream PortalsAreLives ThereGoesTenPercent GoodbyeTenPercent StuckAtNinety MirrorNextMap DivineNextMap HeadhunterNextMap " +
    "LastLeagueISwear ThisLeagueForSure OffMetaOnPurpose GuideSaidItWasFine WorksInPob WorkedInPob ItWorkedInPob TrustThePob WhiteMobsWonToday LostToAWhiteMob " +
    "EveryRuleHasExceptions LootIsBehindYou ReadTheFineprint TradeIsWorking HideoutSimulator TooManyButtons OneButtonExile " +
    "FreeGameExpensiveTabs JustOneMoreTab TenThousandHoursNoob StillInActOne TutorialEndsAtNinety FirstTenLeaguesFree").split(" ");
  // The 2025 joke unions (they began as a plan to buy and delete every Sanctum Tome) and Heist contracts; PoE2's armies
  // who: classes doing the job | things: their staff | title: what follows the class name | lines: whole names
  const OFFICE_TITLES = "FromHR FromPayroll FromFinance OnLunch OnSickLeave NeedsARaise GotPromoted GotFired QuitToday IsOverworked WorksWeekends IsMyBoss CalledInSick IsOnBreak".split(" ");
  const OFFICES = [
    ["necromancer witch infernalist", "Minion Zombie Skeleton Spectre Golem", "FromHR InHR RunsHR TheManager HiringNow FiresPeople Recruiter Staffing",
      "HRFiredMyMinions MeetingOfTheMinions TheMinionUnion MinionsWantARaise ZombieInterns SkeletonCrew SkeletonStaff UnpaidSkeletons HumanRemainsDept HumanRemainsManager DeadEndJob WeAreHiringCorpses SpectreRecruiter MiddleManagement ExitInterviewZombie MyStaffIsDead"],
    ["hierophant templar warbringer chieftain", "Totem Ballista", "Outsourcing TheForeman Contractor DelegatesAll Subcontracts BuildsThings",
      "TotemsAreContractors OutsourcedToTotems DelegatedToATotem WorkFromHomeTotem TotemTempAgency ILetTotemsDoIt TotemForeman TotemPermitDenied ScaffoldingTotem TotemPolesUnion RemoteWorkingTotem"],
    ["saboteur shadow infiltrator", "Trap Mine", "FromSafety SafetyOfficer Demolitions LeftATrap InDemolition BlewTheBudget",
      "HealthAndSafetyTraps TrapSafetyInspector DemolitionPermit MinefieldInspector TrapInTheBreakRoom WetFloorTrap HardHatRequired DaysSinceLastMine ZeroDaysSinceMine DataMineEngineer WorkplaceHazard"],
    ["guardian luminary aurabot", "Aura Herald", "MoraleOfficer TeamPlayer Motivates TeamBuilding ITSupport UnpaidIntern",
      "UnpaidAuraIntern AuraTechSupport HaveYouTriedAuras EmotionalSupportAura TeamBuildingAura MoraleOfficerAura AuraSubscription AurasAsAService CustomerSupportAura MotivationalAura"],
    ["elementalist berserker marauder", "Warcry Fire", "FireWarden OnFireDuty BurntOut SalesTeam ShoutsInSales",
      "RighteousFireDrill OfficeFireDrill ThisIsNotAFireDrill FireSafetyOfficer BurnoutAtWork IFiredMyself FiredByRF WarcrySalesPitch ShoutingInMeetings LoudInTheOffice AngryInSales SmokeBreakRF"],
    ["juggernaut titan knight champion", "Shield Block", "OnSecurity TheBouncer NightShift DoorStaff CannotBeFired TeamLead",
      "SecurityGuardJugg NightShiftTank ClubBouncerTank InsuranceAdjuster UnfireableTank TankOnNightShift BlocksYourCalendar BlockedYourEmail ShieldInsurance CannotBeLaidOff"],
    ["ranger deadeye warden", "Arrow Quiver", "InDelivery InLogistics Delivers InShipping HeadHunter InTargetSales",
      "ArrowDeliveryService SameDayArrows ArrowsOutForDelivery ArrowSignatureNeeded TornadoLogistics SorryWeMissedYou BowCourier FreeArrowShipping SalesTargetHit MissedMySalesTarget ParcelOfArrows"],
    ["pathfinder", "Flask Potion", "TheBartender Pharmacist RunsTheBar AtHappyHour OnFreeRefills",
      "FlaskBartender HappyHourFlasks LastOrdersFlasks FlaskPharmacist DrinkingOnTheJob FreeFlaskRefills FlaskTesterIntern OpenBarPathfinder FlaskSommelier"],
    ["slayer gladiator warrior duelist", "Slam Axe", "InMeatTrade TheButcher InTheKitchen SlamsMeetings InConstruction",
      "SlamInConstruction CycloneLeafBlower CycloneCleaner HeadChefCleave AxedFromPayroll IGotTheAxe LayoffAxe SlamsTheDeadline RoadworksSlam JackhammerSlam LunchBreakCleave CycloneJanitor"],
    ["assassin trickster ascendant scion", "Crit Dagger", "InAccounting TaxEvasion DoesTaxes InTheAudit CooksTheBooks StillAnIntern",
      "CriticalFeedback CritPerformanceReview TaxEvasionBuild EvasionAccountant DodgingMyTaxes ConstructiveCrit BackstabbedForPromo OfficeBackstabber JackOfAllTradesInc ScionTheIntern ChaosAccountant"],
    ["occultist lich mage", "Curse Hex Contagion", "FromLegal InLegal TheLawyer InCompliance OnBloodBank CursesAtWork",
      "CursedAtWork HexEmployee CurseComplianceTeam LegalDeptOfHexes SeeYouInCourtHex ContagionSickLeave ContagionInTheOffice WorkingFromTomb CursingInMeetings NonCompeteCurse DotSmallPrint"],
    ["inquisitor witchhunter reliquarian", "Brand Relic", "TheAuditor InAudits InMarketing TheInspector BrandManager",
      "BrandManager PersonalBrand PenanceBrandDeal BrandAwareness BrandAmbassador RebrandedAgain SponsoredBrand OffBrandBrands TaxInquisition NobodyExpectsAudits"],
    ["smith", "Anvil Hammer", "InWorkshop TheMechanic FixesThings InMaintenance", "ForgeMaintenance HammerTimeOff AnvilOverhead SmithAndSons ArmourWarranty VoidedTheWarranty ForgeOutOfOrder"],
    ["mercenary tactician gemling legionnaire master arms", "Grenade Crossbow", "Freelancer Consultant SendsInvoices OnContract BillsHourly",
      "FreelanceMercenary MercenaryInvoice PayMeInGrenades ConsultantCrossbow BillableHours UnpaidInvoice GrenadeConsultant ZeroHoursContract GemsAsExpenses InvoiceOverdue"],
    ["huntress amazon ritualist walker", "Spear Javelin", "InAcquisitions SpearSales InCatering InPestControl InRecruiting",
      "SpearHeadsTheProject PestControlHuntress SpearHeadedProject HeadHuntingAgency SpearPhishing SpearsBeforeCoffee RitualBeforeCoffee ParryTheDeadline"],
    ["druid shaman oracle", "Bear Wolf Wyvern", "TheVet TheZookeeper InLandscaping AnimalControl InForecasting GrowsPlants",
      "BearInTheOffice OfficeWerewolf WerewolfNightShift BearMarketDruid CasualFurDay AnimalControlDruid HibernationLeave PlantBasedDruid LandscapingDruid OracleForecastTeam WyvernGoesToWork"],
    ["sorceress stormweaver", "Spark Comet", "TheElectrician FixesWiring InWeather WeatherLady InUtilities",
      "SparkElectrician FaultyWiringSpark PowerCompanySpark ElectricBillSpark WeatherForecastComet AirConditioningNova OfficeACNova CometInsurance SnowDayAtWork BrainstormWeaver"],
    ["chronomancer disciple varashta", "Hour Minute", "InTimesheets OnOvertime ClocksOut IsNeverLate LogsHours",
      "ChronoTimesheet TimeAndAHalf OvertimeMancer ClockingOutEarly LateButRewoundIt RewindTheMeeting DeadlineRewinder TimeOffRequest TimeStopForLunch"],
    ["monk invoker martial acolyte", "Bell Fist", "InWellness TeachesYoga TheYogi LunchYoga InnerPeace",
      "WellnessCoachMonk OfficeYogaMonk MindfulnessMonk PunchedTheClock PunchingIn PunchingOut BellRingsAtFive SavedByTheBell LunchBellMonk PalmSundayOff"]
  ].map(([who, things, title, lines]) => ({ who: who.split(" "), things: things.split(" "), title: title.split(" "), lines: lines.split(" ") }));
  // own: what goes after the mechanic's name ("<" before it) | lines: whole names | game: "1", "2" or both
  const MAINS = [
    ["Heist", "1", "DoorSimulator DoorWatcher RatBuild DoorInspector NeverMapped LockpickFan <WaitingIn <WatchingDoors LivesInHarbour",
      "DoorOpeningSimulator WatchingADoorOpen OpenTheDoorKarst StillPickingTheLock FourHundredHoursOfDoors DoorEnthusiast ZeroHpRat RatWithNoHp NeverLeftTheHarbour HarbourResident LockpickSpectator IPayRoguesToKnock SixHundredMoveSpeed DoorsOfExile TheDoorIsOpening RogueHarbourHermit OneMoreDoor ReplicaRat"],
    ["Delve", "1", "MolePerson MoleKing Cryptid Hermit Goblin SinceDayThree Dweller <BornInThe <NeverLeft Moleman",
      "MolePeopleUnited ForgotTheSun WhatIsTheSun SunlightHurtsMe IMissTheSun MinecartResident DepthFifteenHundred UndergroundSinceDayOne EmergesOnceAWeek WeeklyResonatorSale TheDarkIsMyFriend NotScaredOfTheDark AzuriteMineCryptid WhatsAnAtlas MoleManOfWraeclast FlareSalesman HoldingHandsWithNiko ResonatorPeddler"],
    ["Sanctum", "1", "Accountant NoHitter Spreadsheet Auditor NeedsNoArmour PrintsDivines Roguelite <NoHit",
      "NoHitAccountant DivinePrinter PrintingDivines CrashedTheEconomy EconomyCrasher WeekOneInflation DefencesAreForMappers ArmourIsForMappers ThisIsARoguelite NotEvenPlayingPoE GlassCannonCPA DivinesOffScreen QuietlyPrinting InflationIsMyFault SpreadsheetRoguelite"],
    ["Betrayal", "1", "CorkBoard RedString Conspiracy CheatSheet Theorist HRDepartment SecondMonitor FlowChart", ""],
    ["Syndicate", "1", "CorkBoard RedString Conspiracy CheatSheet Theorist HRDepartment SecondMonitor FlowChart",
      "ItsAllConnected RedStringEverywhere CorkboardOfExile ConspiracyBoard SecondMonitorCheatSheet WhoIsCatarina TheBoardMakesSense AskMeAboutTheBoard SafehouseHR InterrogatedByHR SyndicateHRDepartment PromotedToMastermind BargainedWithHR JunsPaperwork WhatDoesAislingDo JanusKnowsSomething IExecutedTheIntern"],
    ["Expedition", "b", "BombSquad ReadingClub Physicist Homework BookClub DefusalKit <ReadingMy LiteracyTest <DetonatedMy",
      "RogIsPog RogIsPogAgain RogKnowsBest JustClickYesRog SaidYesToRog TrustInRog ImmuneToMyDamage ReadItThenBlewItUp BlewUpTheImmuneOne NuclearPhysicist DefusingRemnants TenMinutesOfReading RemnantReadingClub ReadEveryRemnant MonstersAreImmune WrongRemnantAgain ExplosivesDegree"],
    ["Harvest", "1", "Gardener FarmSimulator Valley Allotment Plumber Irrigation PipeLayer Pension <Quiet",
      "StardewWraeclast GardenersOfExile FactorioOfExile IrrigationEngineer WateringMyCrops HonestLifeforce QuietGardener PipesOfExile SteadyLifeforceIncome NoGamblingJustCrops TheCropsAreFine RiskAverseGardener OshabisGardener ItAintMuchLifeforce LayingPipesAgain"],
    ["Legion", "1", "FrameRate ZoomZoom WristPain Slideshow NoReading Blur <CrashedIn Popper", ""],
    ["Breach", "b", "FrameRate ZoomZoom WristPain Slideshow NoReading Blur <CrashedIn Hands",
      "BrainOffZoomOn ZoomOnBrainOff ICantReadImZooming MyWristsGaveOut WristsOfExile CarpalTunnelOfExile FourFramesPerSecond FramerateDeleter DeletedThreeScreens NeverStoodStill StandingStillHurts LootingIsForSlowpokes MyFramesDied SorryAboutMyWrists HeadhunterBrain NoThoughtsJustZoom"],
    ["Blight", "1", "TeaBreak TowerDefence Netflix Balloons AFKer Architect NapTime SecondMonitor <Napping",
      "TowerDefenceOfExile BalloonPopper WentToMakeTea TeaBreakTowers BuiltFourTowers TowersDoTheWork WatchingAShowRn AFKTowerDefence CameBackToChests MyBuildIsTowers TowersPlayForMe FifteenChestsLater EmpoweredMyTowers OilTycoon PutTheKettleOn MyTowersHaveJobs"],
    ["Delirium", "b", "TwelveFps GreyScreen Adrenaline Junkie Monochrome FogMachine CaffeineBuild Migraine <Lagging",
      "TwelveFpsEnjoyer GreyIsMyColour IOnlySeeGrey WhereDidColourGo FiftyShadesOfFog AdrenalineOfExile InvisibleOnDeath ExplodedByNothing TwelveFpsIsPlenty TheFogIsComing CantSeeStillJuicing HundredPercentGrey LagIsPartOfIt ColourblindByChoice"],
    ["Essence", "b", "BullyVictim WhiteMapper Bully OneRareOnly StillFighting Longfight <StillHitting Puncher",
      "OneRareTenMinutes EightEssenceRare BullyingOneRare StillKillingThatRare WhiteMapEnjoyer HarderThanAnUber IFoughtOneRare ThatRareIsThePinnacle ItHasEightEssences LostToAFrozenRare PunchingAScreamer UnfrozeMyDoom"],
    ["Ritual", "b", "SlotMachine Casino Reroller Addict Jackpot TwoChaosOrbs <JustOneMore GamblersAnon <DeferredMy",
      "ThisRitualHasAMirror NextRitualTrustMe RerollTheFavours OneMoreFavour DeferredTheMirror TwoChaosAndARing TerribleRareRing FiftyRitualsNoMirror FavourWindowAddict TributeAddict SlotMachineOfExile MirrorNextRitual DeferItToNextWeek HouseAlwaysWinsRitual"],
    ["Hideout", "b", "Resident Economist NeverMapped Tycoon Landlord SpreadsheetGuy DayTrader <RichIn <NeverLeft",
      "PathOfExcel ExcelOfExile VlookupOfTheVaal PivotTableOfPain HaventMappedSinceMay NeverKilledAMonster RetiredAfterKitava WhatIsAMonster LiveSearchEnjoyer LiveSearchAddict HundredDivinesAnHour ZeroMonstersKilled FlippingNotMapping MapsAreForThePoor SpreadsheetWarrior HideoutDayTrader MarginsOfWraeclast BuyLowSellVaal"]
  ].map(([mech, game, own, lines]) => ({ mech, game, own: own.split(" "), lines: lines.split(" ").filter(Boolean) }));
  const MAIN_OF = new Map(MAINS.map(m => [m.mech.toLowerCase(), m]));
  // word: what follows it ("<" goes before it)
  const SAGA_OF = new Map(Object.entries({
    geonor: "RecitesPoetry PoetryNight FilteredMe WerewolfPoet <DiedMidPoemTo <FilteredBy TheBrickWall HowlsInRhyme OpenMicNight <StillStuckOn",
    viper: "IsTheRealBoss HarderThanDoryani FilteredMe <StillStuckOn WasPersonal ActThreeTrauma <NoSleepBecauseOf",
    jamanra: "InBlueGear SawMyBlueBoots <MagicGearFor FilteredMe <WoreBluesTo <OneResistFor",
    gorilla: "SlamTrauma DelayedSlam RolledTooEarly <FlattenedBy SlamSurvivor <StillDodging",
    monkey: "SlamTrauma <FlattenedBy RolledTooEarly DelayedSlam <PointOne RiteOfPassage",
    silverfist: "SlamTrauma <FlattenedBy RolledTooEarly DelayedSlam RiteOfPassage <Survived",
    atziri: "ForgotHerPhase InTheDMVLine TakeANumber PhaseBugged <WaitingFor PleaseHold <InLineFor MissedHerCue",
    temple: "IsCircus LockedMeIn <PathOf HotfixedAgain <EmptyChest HotfixTwenty DoubleBaited <LockedIn",
    holten: "Files FilesWhen FilesRedacted Resetter WaypointCamper CrystalRefill SixtyOfSixty Truther <NeverHeardOf <IWasNeverAt Whistleblower <NotOnThe Witness",
    huntress: "OnlineAgain NinetyPercent <OopsAll ThrowsOneSpear <AnotherSpear <NinetyPercent ForgotToParry",
    parry: "AnimationUnused <NobodyUses <SkippedThe WasMeaningful IsJustDecor",
    druid: "TribalWar <BearOrWolf BearIsAWall WolfEatsCorpses <FloorSlamming PicksASide",
    werewolf: "EatsCorpsesNow OnZoomies MidfightSnack <JankyCorpse <TeamZoomy MathProblem",
    bear: "IsABrickWall SlamsTheFloor <TeamSlow CannotBeKilled TribeForever <Unkillable",
    wolf: "OnZoomies EatsMidFight TribeForever <TeamZoomy GlassCannon",
    sprint: "Concussion ThenFacePlant IntoArrow StubbedMyToe ToHeavyStun IsAMistake <NeverAgain",
    abyss: "FourteenFps Soup FogOfWar RadioactiveSoup Slideshow <GreenGoop CookedMyGPU",
    kulemak: "CookedMyGPU Slideshow <CantSee <LaggedBefore VisualClutter",
    amanamu: "VisualClutter <CantSee CookedMyGPU <GreenSoupOf",
    dodgeroll: "IntoWall IntoSoftlock IntoOblivion <Frantic IsMyBuild <OneMore",
    interlude: "WalkingSim WithEmptyChest <LostInThe DoubleBaited",
    runes: "NeedAlgebra <ShowYourWorkOn AreJustMath <SpreadsheetFor <DidTheMathOn",
    artist: "InTPose AtMachFive SlidesAway <Parkour"
  }).map(([k, v]) => [k, v.split(" ")]));
  // [the class it is about, if any, whole names]
  const SAGAS = [
    ["", "PoetryReadingWerewolf FilteredByAPoem ViperBrokeMyKeyboard ActThreeGorilla GorillaRolledMe SurvivedTheMonkey KilledByTheMonkey TheMonkeyGotMe MonkeyRiteOfPassage TornadoBirdTrauma UnavoidableBird DeathByTornadoBird RolledTooEarly DelayedSlamVictim ElderOfExile RollSimulator RolledIntoTheWall PinnedByWhiteMobs SoftlockedInTheWall BrickWallActOne"],
    ["", "MagicGearInActTwo BlueItemHeirloom HeirloomBlueBoots LifeAndOneRes MyPreciousBlueBoots FamilyHeirloomBlues FirstExaltedOrb NoLootJustVibes RarityIsTheVillain RarityWasTheVillain TrustMeBroGuide MSPaintBuildGuide BrickedMyPassives CantAffordRespec WhisperedFortyBots FortyAFKSellers WentBrokeRespeccing"],
    ["", "BossesInOneFreeze ThreeMinuteFightTrust BossDesignerInTears PrankedTheBossTeam SkippedEveryPhase FrozenInOneCycle UsedMyPaidTimeOff TookPTOForQueue PaidTimeOffForQueue WhenYouWorkWeRemain UnemployedAndReady WeWillRemain QueueWasMyVacation"],
    ["", "ActThreeJungleSim LostInTheJungle StillInTheJungle JungleHasNoExit HurtOnPurpose OneLifeOneMap NoTownPortalForMe PunishmentLayers MeaningfulCombat FullyMeaningfulCombat MeaningfullyBodyblocked VeryMeaningfulDeath TwoWisdomsAndAFlask ThreeCrabMenInAnAlley CrabMenAlleyway WhiteMobMarathon OutrunByWhiteMobs"],
    ["huntress", "LightningSpearOnline OopsAllHuntress ThrowingBlueJavelins BlueJavelinSimulator NinetyPercentHuntress OneButtonSpear ParryIsDecorative IForgotICouldParry EdgeOfScreenSpear"],
    ["", "SprintConcussion InstantConcussion StubbedMyToe TrippedOnAnArrow FaceFirstSprint FlatOnMyFace TappedWhileSprinting BrushedByAnArrow TwelveMobsOnMyBack PatchNotesLied NerfDisguisedAsAFix UnlistedBug"],
    ["", "JustOneMoreBone ICanFixThisItem ICouldNotFixIt DesecrationCasino DesecrationAddict RuinedAtTheReveal BoneGambler RadioactiveSoup FourteenFpsAbyss MyGPUIsAbyssal RaresImmuneToMe ImmunityRares SlideshowOfTheAbyss"],
    ["", "PathOfTemple PathOfDivine ReleaseTheHoltenFiles TheHoltenFiles HoltenFilesRedacted NotInTheHoltenFiles HoltenWhistleblower NeverBeenToHolten WhatIsHolten HoltenWasQuiet HoltenRuinedXmas TenThousandDivCircus DivineCircus DivineGiveaway MoneyHasNoMeaning HyperinflationExile LockedInTheTemple DoubleBaited WalkingToEmptyChests TwentyTempleHotfixes AtzirisWaitingRoom AtziriTakeANumber"],
    ["druid", "BearOrWolf TeamBear TeamWolf BearVersusWolf BearIsABrickWall UnkillableBearWall WolfAteTheCorpse WolfZoomies MidFightCorpseSnack CivilWarWerebear SlamTheFloorAgain FurryCivilWar"],
    ["", "HalfAYearWaitingRoom LongestPatchCycle SixMonthWaitingRoom WatchingMaintenance MaintenanceIsAClue CopiumCalendar TrailerFrameTheorist HalfAYearOfPurgatory BuffedFromZero BuffedIntoExisting NowItActuallyWorks PatchNoteGaslighting ThanksForTheBugfix BrokenForMonths RuneMathBrainrot ParagraphsOfRuneMath"],
    ["monk", "HollowFormParkour MachFiveMonk SlidingInTPose TPosingAtMachFive HollowFormSkates AtlasParkour MonkOnIce"]
  ].map(([who, lines]) => ({ who, lines: lines.split(" ") }));
  // Storm -> Stormy, Bone -> Boney, Fog -> Foggy; nothing for words that don't take a y
  function withY(w) {
    if (/(y|[aiou]|ee|ed|er|ing|us|is|s|ness|ion|ment|ity)$/i.test(w)) return null;
    if (/^[^aeiou]*[aeiou][bdgmnprt]$/i.test(w)) return w + w.slice(-1) + "y";
    if (/[^aeiou]le$/i.test(w)) return w.slice(0, -1) + "y";
    if (/[^aeou]e$/i.test(w)) return (/^(bone|cage|dice)$/i.test(w) ? w : w.slice(0, -1)) + "y";
    return w + "y";
  }
  const NO_Y = new Set("undead sanguine divine arcane eternal abyssal".split(" "));      // names of people and places are added once the data is in
  function doubled(w) {
    const y = NO_Y.has(w.toLowerCase()) ? null : withY(w), many = isMany(w) ? w : plural(w);
    const opts = [w + "Mc" + w + "face", w + "Mc" + w + "face", w + "Mc" + w + "face", w + "Mc" + w, "Sir" + w + "Mc" + w, w + "Von" + w, w + "Mac" + w + "son", "Lord" + w + "Of" + w, "Captain" + w + "Mc" + w];
    if (y) opts.push(y + many, y + many, y + many, y + "Mc" + w + "face", y + "Mc" + y + "face", y + w, y + "Y" + "Mc" + w, "The" + y + "est" + w);
    const fits = opts.map(x => x.replace("yYMc", "yMc").replace(/yest/, "iest")).filter(x => x.length <= MAX_LEN);
    return pick(fits.length ? fits : [w + "Mc" + w]);
  }
