  /* Epic word lists */
  const EPIC_FATE = ("BaneOf DoomOf EndOf SlayerOf ReaperOf UsurperOf HeirTo SwornTo RuinOf ForsakenBy ChosenBy ForgedBy MarkedBy BrokenBy CrownedBy BetrayedBy ExiledBy " +
    "HuntedBy CursedBy BlessedBy RaisedBy HauntedBy TheFallOf TheWrathOf TheLastOathOf OathbreakerOf SpurnedBy DreamtBy FearedBy").split(" ");
  const EPIC_ROOTS = "Ash Storm Blood Void Frost Bone Grave Sun Moon Iron Dusk Dread Hell Star Thorn Wolf Rune Pyre Soul Flame Oath Night Raven Dawn Winter God".split(" ");
  const EPIC_JOINS = "born forged sworn bound touched marked crowned scarred fallen kissed wrought torn hewn veiled fed".split(" ");
  const EPIC_LACKS = "Mercy Fear Gods AGod AKing AName ACrown Hope Rest Sleep Equal Sin Shadow Regret Master End Chains".split(" ");
  const EPIC_ROLES = ("King Queen Butcher Ghost Saint Widow Tyrant Wolf Scourge Shadow Warden Prophet Martyr Reaper Exile Hangman Heretic Pilgrim Champion Nightmare Conqueror Emperor " +
    "Executioner Sentinel Voice Terror Pride Ruin Lastborn Orphan Herald Defiler Avenger").split(" ");
  const EPIC_REALMS = "Oriath Wraeclast Sarn Highgate Theopolis Ezomyr Ogham Keth Utzaal Kingsmarch Lioneye Trarthus Phrecia Solaris Lunaris".split(" ");
  const EPIC_GRAND = ("Crown Throne Requiem Dirge Litany Cathedral Empire Legacy Vigil Reliquary Covenant Gospel Elegy Dominion Penance Reckoning Sepulchre Psalm Tribunal " +
    "Lament Procession Pilgrimage Uprising Hymn Exodus Twilight Vengeance Testament Citadel Wrath").split(" ");
  const EPIC_STUFF = ("Ashes Thorns Embers Ruin Frost Bone Ravens Wolves Chains Silence Sorrow Iron Storms Shadows Blades Bones Kings Saints Martyrs Serpents Cinders Dust Salt Scars " +
    "Sinners Stars Winter Exiles Gods Liars Glass Rot Ruins Wraiths Tides Venom Lightning").split(" ");
  const SAGA_WHEN = ["When", "Until", "Where", "Before", "After", "Till"];
  const SAGA_MANY = "Gods Stars Kings Wolves Ravens Bells Saints Rivers Titans Crowns Martyrs Dead Karui Vaal Exiles Mountains Shadows Embers Tides Thrones Serpents Angels Witches".split(" ");
  const SAGA_ONE = "Sun Moon Sky Sea Empire Night Beast Atlas Flame Dawn Void Storm Mirror Throne".split(" ");
  const SAGA_DO = "Fall Burn Weep Drown Bleed Wake Fade Rise Break Sleep Sing Kneel Scream Die Return Shatter Starve Remember Answer".split(" ");
  const SAGA_HE = "HeWho SheWho OneWho TheOneWho".split(" ");
  const SAGA_DID = "Devours Drowns Buries Breaks Silences Burns Crowns Outlived Betrayed Slew Hunts Judges Defied Shackled Mourns Haunts Unmade Forsook".split(" ");
  const SAGA_WHOM = "Gods Kings Stars Suns Empires Saints Wolves Exiles Crowns Oaths Titans Angels Martyrs Demons Winter Death Dawn Kitava Kaom Atziri Dominus Malachai Innocence".split(" ");
  const SAGA_VOW = ("IAmTheStorm IAmTheReckoning IAmTheLastDawn IWillNotKneel IWearTheCrown IKeepTheFlame IGuardTheDead WeAreTheAshes WeRemainUnbroken NoGodsLeftToKill " +
    "NoThroneWillStand NoCrownSurvives DeathKnowsMyName TheGodsKnowMyName TheDeadRemember TheDeadWalkWithMe ExileIsMyCrown ExileMadeMe WraeclastMadeMe OriathWillBurn " +
    "OriathWillRemember LetTheHeavensBurn LetTheGodsTremble ThroughAshAndRuin ThroughBloodToGlory EvenGodsBleed EvenGodsMustDie EvenKingsKneel AllThronesFall AllEmpiresFall " +
    "MyCrownIsAsh MyBladeRemembers MyOathIsIron SilenceBeforeTheStorm AshesToEmpire BuryMeWithKings DawnWillNotCome").split(" ");
  function epicLine() {
    const r = Math.random(), lone = /^(Return|Remember|Answer|Shatter|Starve)$/;
    if (r < 0.38) {
      if (Math.random() < 0.65) return pick(SAGA_WHEN) + "The" + pick(SAGA_MANY) + pick(SAGA_DO);
      const v = pick(SAGA_DO);
      return pick(SAGA_WHEN) + "The" + pick(SAGA_ONE) + v + (/(sh|ss|ch)$/.test(v) ? "es" : v === "Die" ? "s" : "s");
    }
    if (r < 0.66) return pick(SAGA_HE) + pick(SAGA_DID) + pick(SAGA_WHOM);
    if (r < 0.84) { const a = pick(EPIC_ROOTS), b = pick(EPIC_ROOTS.filter(x => x !== a)); return pick(["BornOf", "ForgedIn", "SwornTo", "HeirOf", "MadeOf", "Between", "RaisedBy", ""]) + a + "And" + b; }
    return pick(SAGA_VOW);
  }
  // Frames for the tale- patterns: X is the word, Xs its plural. No verb may depend on X being one or many.
  const TALES = {
    "stand-who": "WhereXFell TheHourBeforeX LastStandAgainstX TheGateXBroke OneLastDawnForX TheNightBeforeX WhenXStoodAlone HereXFell NoneStoodAgainstX TheWallXCouldNotBreak UntilXFell",
    "stand-place": "TheLastWatchInX WeHeldX TheWallsOfX LastToLeaveX TheNightBeforeX BeforeXFell LastStandAtX TheDayXFell WhoHeldX OneMoreNightInX",
    "stand-the": "LastStandOfTheX WhereTheXFell TheHourOfTheX HoldAgainstTheX TheNightOfTheX UntilTheXFell WhenTheXBroke NoneOutlivedTheX",
    "stand-held": "LastStandAgainstX TheHourOfX HoldAgainstX TheNightOfX NoRetreatFromX UntilTheLastX TheDayBeforeX",
    "vow-who": "SwearNothingToX DoNotWakeX SpeakNotOfX OweNothingToX NeverTrustX BewareOfX DoNotFollowX ISworeToX TurnBackFromX NeverBargainWithX AskNothingOfX SayNotXsName",
    "vow-place": "NeverReturnToX TurnBackFromX NeverSleepInX TrustNoOneInX BuryNothingInX SwearNothingInX DoNotDieInX LightNoFireInX AskNothingOfX",
    "vow-the": "DoNotWakeTheX FearTheX BewareTheX NeverFollowTheX SwornByTheX DoNotNameTheX TrustNotTheX NeverFeedTheX LeaveTheXBuried",
    "vow-held": "AskNothingOfX TurnBackFromX SwornByX SpeakNotOfX DrinkDeepOfX WalkWithoutX DoNotMistakeMeForX OweNothingToX",
    "after-who": "WhatXLeft TheYearsAfterX NothingAfterX StillMourningX TheSilenceAfterX WhoBuriedX WhatXBuried AllThatXBurned LongAfterX WeOutlastedX",
    "after-place": "WhatRemainsOfX SmokeOverX NothingGrowsInX StillBurningInX WhoBuriedX NoOneLeftInX TheSilenceOfX TheOrphansOfX SnowOverX BonesUnderX",
    "after-the": "WhatTheXLeft AfterTheXPassed InTheWakeOfTheX NoDawnAfterTheX WhoBuriedTheX WhatTheXBuried OnlyTheXRemained LongAfterTheX",
    "after-held": "OnlyXRemained NothingLeftButX AfterTheX WhatXSpared TheYearsOfX NothingGrowsFromX BuriedInX NoDawnAfterX",
    "saw-who": "ISawXFall ISawXWeep IHeardXPray TheyWarnedMeOfX TheySangOfX IKnewXOnce IStoodBeforeX ISawXKneel ICarriedXHome NoOneBuriedX",
    "saw-place": "ISawXBurn TheyBuriedMeInX IDiedOnceInX IRememberX IWalkedOutOfX TheyLeftMeInX IWasBornInX IStillDreamOfX ILeftMyNameInX NoOneWokeInX",
    "saw-the": "ISawTheXWake IHeardTheXSing IMetTheXOnce TheySentTheX IRememberTheX TheySangOfTheX IWalkedWithTheX ISawTheXFall IStillHearTheX",
    "saw-held": "TheyPromisedMeX IWokeToX IWalkedThroughX TheyWarnedMeOfX ICarriedXHome ISleepInX IStillDreamOfX TheySangOfX IWasBornInX"
  };
  // The same, meeting a second thing (~): KitavaBuriedTheSun, WhenTheTideCameToOriath. These keep one pick from running dry.
  const TALES_WITH = {
    who: "XBuriedThe~ XDrownedThe~ XBetrayedThe~ XStoleThe~ WhenXMetThe~ XBeforeThe~ XAndThe~ WhereXHidThe~ XOutlivedThe~ XForgaveThe~ HowXBrokeThe~ TheDayXAteThe~ XToldThe~ WhatXOwedThe~",
    place: "WhenThe~CameToX The~TookX HowThe~FoundX The~RememberedX The~OutlivedX The~LeftX WhereThe~MeetXBay The~ForgotX XAndThe~ XBeforeThe~ XWithoutThe~",
    the: "WhenTheXMetThe~ TheXAndThe~ TheXBuriedThe~ TheXBeforeThe~ TheXOutlivedThe~ TheXStoleThe~ TheXAteThe~ HowTheXBrokeThe~ TheXFedThe~",
    held: "The~PromisedX The~SpokeOfX The~DiedOfX The~FearedX The~GaveUsX The~WasMadeOfX XBeforeThe~ The~SangOfX"
  };
  TALES_WITH.place = TALES_WITH.place.replace("WhereThe~MeetXBay ", "");
  TALES_WITH.held = TALES_WITH.held.replace("The~WasMadeOfX ", "");
  // Defences, resources and ailments wear down a little at a time: AnotherChipInTheArmour, OneMoreTickOfPoison
  const WEAR = {
    Mageblood2: "TheMagesLegacy FourLegacies LegacyUponLegacy TheBloodRemembers BloodThatNeverRunsDry TheLegacyLivesOn HeirToTheMage LegacyOfTheMage",      // PoE2's gives legacies, not flasks
    Mageblood: "TheLeftmostFlask FourFlasksEternal TheFlasksNeverEmpty TheBeltThatNeverRanDry BloodThatNeverRunsDry EverFlowingMageblood TheLeftmostNeverSleeps",
    Armour: "AnotherChipInTheArmour OneMoreDentInTheArmour TheArmourWoreThin TheLastPlateStanding RustInTheArmour WhereTheArmourCracked EveryDentAStory TheArmourRemembers ACrackInTheArmour HeldByOneRivet BeneathTheBrokenPlate TheArmourGaveFirst NoArmourLastsForever",
    Evasion: "TheLastDodge OneLessDodge EvasionWoreThin AHairsbreadthFromDeath TheBladeThatMissed AnotherArrowMissed TheBlowThatNeverLanded AStepAheadOfDeath ASlowerStepEachTime TheStepThatFaltered TheDodgeThatFailed OneStepTooSlow DeathMissedAgain UntilTheEvasionFailed",
    ES: "TheShieldFlickersOut AnotherRegenOfShield TheShieldReturns TheLastOfTheShield AFlickerOfShield BeforeTheRecharge TwoSecondsToRecharge TheShieldHeldOnceMore WhenTheShieldBroke OneMoreRecharge OnlyTheShieldRemained TheShieldCameBackLate",
    Block: "OneBlowTooMany AnotherBlowTurned TheShieldArmTires TheBlowIDidNotBlock TheLastBlockHeld SplintersOfTheShield TheShieldArmFell TheBlockThatFailed EveryBlowButOne",
    Ward: "TheWardFlickersOut TheLastWardFalls WhenTheWardBroke TheWardHeldOnceMore AWardRunsThin OneMoreWardSpent TheRunesWentDark TheWardWentQuiet",
    Mana: "TheLastDropOfMana AnotherSipOfMana OneMoreRefill TheWellRanDry OneSpellShort NothingLeftToCast ADropLeftInTheWell TheManaRanOut FillTheWellAgain TheFinalSipOfMana ManaForOneMoreSpell AThimbleOfMana",
    Life: "TheFinalSliverOfLife AFinalChunkOfHealth TheFirstBloodOfTheHunt TheFirstBloodSpilled ALifeHeldByAThread OneHeartbeatLeft TheLastOfMyBlood TheLastDropOfLife StillOneBreathLeft ASliverFromDeath TwoHitsFromDeath SecondsBeforeDeath TheHitThatWasEnough TheBlowThatTookAll LivingOnTheLastDrop AnotherPintOfBlood LifeByAThread",
    Poison: "OneMoreTickOfPoison AnotherTickOfPoison TheLastTickKills AnotherDropOfVenom ThePoisonTakesItsTime SlowWorkOfThePoison TheVenomIsPatient StackUponStack OnlyThePoisonWaits ThePoisonOutlivedMe",
    Bleed: "OneMoreDropOfBlood TheWoundNeverCloses AnotherOpenWound ATrailOfRedBehindMe BledButStillWalking RedOnEveryStep DoNotMoveDoNotBleed TheSlowRedRoad TheWoundKeepsCount",
    Ignite: "TheLastEmberCatches AnotherTickOfFlame StillSmouldering TheBurningNeverStopped OneSparkWasEnough AshBeforeTheEnd TheFireTakesItsTime FourSecondsOfFire",
    Chill: "TheColdCreepsIn SlowerWithEveryBreath FrostOnTheLastBreath AnotherColdBreath TheColdTakesItsTime ColderByTheStep TheSlowingOfTheBlood",
    Freeze: "FrozenMidStep OneCrackInTheIce TheIceHeldMeStill AnotherLayerOfIce ShatteredBeforeIFell WhenTheIceClosed TheStillnessBeforeIce",
    Shock: "AnotherJoltOfPain TheLastJolt OneJoltFromDeath TheStormInMyVeins StillTwitching EveryNerveAlight TheAirBeforeTheBolt",
    Stun: "BroughtToOneKnee TheBlowThatStaggered OneMoreRingingBell StaggeredNotSlain AnotherStaggerBack TheWorldWentQuiet ISawTheStars",
    Rage: "TheRageBurnsOut OneMoreDropOfRage TheLastOfTheRage WhenTheRageFades AnotherCupOfRage TheQuietAfterRage FedByEveryWound",
    Flask: "TheLastSip OneMoreSip TheFlaskRanDry AnotherEmptyFlask OneSipFromDeath TheFinalDraught TheDregsOfTheFlask OneChargeRemaining DrainedToTheDregs",
    Charm: "TheLastCharmSpent OneCharmAgainstTheDark TheCharmThatCracked AnotherCharmBroken LuckRunsThin",
    Spirit: "TheSpiritRunsThin NoSpiritLeftToGive TheLastOfMySpirit AllMySpiritReserved ASpiritSpreadThin",
    Crit: "TheOneTrueStrike ThroughTheOneGap AnotherLuckyStrike TheStrikeThatCounted OneStrikeWasEnough FoundTheWeakSpot",
    Combo: "OneMoreBlow TheThirdBlowFalls BlowUponBlow TheChainNeverBroke AnotherLinkInTheChain"
  };
  // Mageblood's main line: "Leftmost (2-4) Magic Utility Flasks constantly apply". A bad roll is a very expensive joke
  const WEAR_JOKES = {
    Mageblood2: "FourTimesSapphire AllSapphireAgain RolledFourSulphurs DuplicateLegacy WrongFourLegacies BrickedMyLegacy MyLegacyIsDebt LegacyOfBeingBroke SapphireAgainReally",
    Mageblood: "OneLeftmostFlask LeftmostFlaskOnly OneFlaskMageblood MagebloodRolledAOne FourFlasksOrVendor OneFlaskToRuleThem ItRolledOneFlask TheOtherFlasksWatch DivinedItBackToOne MagebloodWithOneFlask MostExpensiveFlask NotThatLeftmost OneWholeFlask LeftmostAndLonely ThreeFlasksShort DivineItOneMoreTime MageLowblood",
    Armour: "ArmourLeftTheChat PaperArmour ArmourOnBackorder AnotherChipInMyArmour DentsBuffOutRight PlateMadeOfPaper",
    Evasion: "AnotherOneShotDodged DodgedEveryHitButOne EntropyCaughtUp EvasionRolledALowOne NinetyFivePercentDodge DodgedTheTutorial EntropySaysHello DodgedDodgedDead",
    ES: "RechargeInterrupted ShieldsAtTwoPercent WaitingForRecharge ESWentOnBreak",
    Mana: "NotEnoughManaAgain TopUpMyMana ManaRefillPlease OutOfManaOutOfTime ManaOnTap",
    Life: "OneHPIsPlenty LivingOnOneHP LowLifeNotByChoice ThatWasHalfMyLife OneHPAndADream",
    Poison: "TickTickDead DiedToTheLastTick PoisonedMyself",
    Flask: "FlaskPianoSolo NoChargesNoLife SippingUnderPressure",
    Block: "BlockedAndReported BlockedTheWrongHit",
    Bleed: "WalkItOffTheySaid MovedWhileBleeding",
    Freeze: "FrozenInTheLoading BrrrThenDead",
    Stun: "StunlockedAgain",
    Rage: "RageDecayedAgain"
  };
  for (const o of [WEAR, WEAR_JOKES]) for (const k in o) o[k] = o[k].split(" ");
  const inGame = w => (w === "Mageblood" && gameNow === "2" ? "Mageblood2" : w);
  const WEAR_WORD = { MB: "Mageblood", Energy: "ES", Shield: "ES", ES: "ES", EnergyShield: "ES", Runic: "Ward", RunicWard: "Ward", Critical: "Crit", Hit: "Crit", Strike: "Crit", CriticalHit: "Crit", CriticalStrike: "Crit" };
  const WEAR_FROM = new Set(["Armour", "Evasion", "Energy Shield", "Block", "Ward", "Runic Ward", "Mana", "Life", "Poison", "Bleed", "Ignite", "Chill", "Freeze", "Shock", "Stun", "Rage", "Flask", "Charm", "Spirit", "Critical Hit", "Critical Strike", "Combo"]);
  const wearKey = tok => tok.src && tok.src.name === "Mageblood" && !tok.derived && !tok.silly && !tok.loose && /^(Mageblood|MB)$/.test(tok.w) ? "Mageblood" : !tok.loose && !tok.derived && !tok.silly && tok.src && WEAR_FROM.has(tok.src.name) && /^(mechanic|ailment)$/.test(tok.src.cat) ? WEAR_WORD[tok.w] || tok.w : "";
  // Levelling uniques a rich main hands down, by the one word people call them. From levelling guides for both games
  const TWINK_GEAR = {
    1: "Goldrim Tabula Tabula Wanderlust Lochtonial Sidhebreath Foible Astramentis Meginord Prismweave Lifesprig Axiom Onigoroshi Redbeak Thrillsteel Limbsplit Praxis Silverbranch Hrimsorrow Ghostwrithe Brightbeak Reverberation Servitude",
    2: "Goldrim Tabula Ghostwrithe Ghostwrithe Wanderlust Thrillsteel Foxshade Greymake Glowswarm Keelhaul Blackheart Lochtonial Jarngreipr Cracklecreep Deathrattle Bitterbloom Facebreaker Widowhail Goregirdle Bristleboar Bushwhack Meginord Wulfsbane Astramentis"
  };
  for (const g in TWINK_GEAR) TWINK_GEAR[g] = TWINK_GEAR[g].split(" ");
  const TWINK_WORDS = new Set([...TWINK_GEAR[1], ...TWINK_GEAR[2], "Mageblood", "Headhunter"]);      // some mains are very rich
  const ownedBy = a => /s$/i.test(a) ? a : a + "s";
  // Chat commands with a punchline, by the game that has the command
  const SLASH = {
    b: ("SlashPlayedTooMuch SlashPlayedDontLook SlashPlayedAllWeek SlashPlayedByMyCat SlashDeathsStillZero SlashDeathsLied SlashDeathsOverflowed SlashDeathsDontAsk SlashDeathsPerMinute SlashRemainingOneMob SlashRemainingOneRhoa SlashKillsMostlyMe SlashKillsMostlyRhoas SlashAgeOneHour SlashAgeOfExile SlashBugIgnored SlashBugIsAFeature SlashBugNumberNine SlashBugWasMe SlashHelpNobodyCame SlashHelpMe SlashExitToSurvive SlashExitTooLate SlashExitWasTooSlow SlashAfkInTheBoss SlashAfkAndRipped SlashHideoutForever SlashHideoutToHide SlashHideoutNotToday SlashDndImLosing SlashDestroyMyBuild SlashResetXpAgain SlashResetXpAndCry SlashTradeWasAMistake SlashGlobalWasWorse SlashWhoisAsking SlashKickMeGently SlashLeaveMidBoss SlashUnfriendTheHealer SlashIgnoreTheBuild SlashLadderFromBelow SlashFlipATable SlashFriendNoneFound SlashTownPlease SlashVerifyMySanity SlashSpectateMyDeath").split(" "),
    1: ("SlashPassivesAllWrong SlashPassivesSendHelp SlashPassivesOneShort SlashPassivesWhy SlashOosNotSkill SlashOosAgain SlashOosWhileDying SlashOosFixedNothing SlashOosWasALie SlashFixMyHelmet SlashFixMyHelmetPlease SlashFixMyBuild SlashDanceOnTheCorpse SlashDanceThenDie SlashKingsmarchBroke SlashMenagerieEscaped SlashDelveTooDeep SlashMonasteryAgain SlashHeistNoThanks SlashFeedbackIgnored SlashPvpNobodyCame SlashAtlasPassivesOops SlashSanctumOneHit SlashBoatIsLate").split(" ")
  };
