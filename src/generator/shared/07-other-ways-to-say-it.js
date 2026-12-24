  /* Epic pairs that would say the same word twice take a close relative for the second: ThunderAndStorms, EmberAndFlame */
  const KINDRED = Object.fromEntries(("storm:Thunder Tempest Lightning Gale;thunder:Storm Lightning;ash:Cinder Ember Smoke;blood:Iron Bone Gore;void:Oblivion Silence Nothing;frost:Ice Snow Winter;bone:Marrow Skull Dust;grave:Tomb Crypt Bone;" +
    "sun:Dawn Gold Light;moon:Tide Night Silver;iron:Steel Rust Blood;dusk:Twilight Shadow Night;dread:Terror Sorrow Fear;hell:Brimstone Flame Torment;star:Night Heaven Moon;thorn:Bramble Briar Rose;wolf:Fang Hound Raven;rune:Sigil Glyph Oath;" +
    "pyre:Flame Ash Smoke;soul:Spirit Shadow Bone;flame:Ember Fire Cinder;fire:Ember Flame Ash;oath:Vow Honour Blood;night:Shadow Dusk Moon;raven:Crow Wolf Feather;dawn:Sun Light Morning;winter:Frost Snow Ice;god:King Titan Saint;" +
    "shadow:Dusk Night Silence;death:Grave Silence Bone;war:Ruin Blood Iron;sin:Guilt Sorrow Shame;light:Dawn Sun;ice:Frost Snow;snow:Frost Winter;spirit:Soul Ghost;fury:Wrath Rage;wrath:Fury Ruin;rage:Fury Wrath;king:Crown Throne;crown:Throne King;ruin:Ash Dust").split(";").map(x => { const [k, v] = x.split(":"); return [k, v.split(" ")]; }));
  const stemOf = w => w.toLowerCase().replace(/([^s])s$/, "$1");
  // b, or a relative of it when a already says b
  function kindred(a, b) {
    const x = stemOf(a), y = stemOf(b);
    if (x !== y && !x.includes(y) && !y.includes(x)) return b;
    const k = KINDRED[y] || KINDRED[x];
    return k ? pick(k) : null;
  }
  // little | lots: any two from one group read as a joke, "the thing you want" against "what you get"
  const MIN_MAX = [
    ["Joy Fun Sleep Hope Grass Sanity Skill Brain Effort Friends Sunlight Shower Patience Dignity", "Pain Suffering Salt Copium Regret Tears Grind Despair Rage Cope Deaths Hours Misery Tilt"],
    ["Rarity Quant Luck Drops Divines Budget Currency Profit", "Loot Greed Copium Hope Debt Regret Scams Poverty Tears Spending"],
    ["Life Res Defence Armour Block Health Regen", "Dps Damage Deaths Rips Greed Ego Crit Risk Speed Confidence"],
    ["Thinking Reading Clicks Buttons Planning Testing", "Zoom Dps Confidence Blaming Opinions Deaths Excuses Vibes"],
    ["Fps Frames Ping", "Lag Particles Loot Juice Explosions Crashes"]
  ].map(g => g.map(x => x.split(" ")));
  const MIN_MAX_KNOWN = "MinJoyMaxPain MinRarityMaxLoot MinFunMaxDps MinEffortMaxLoot MinSkillMaxEgo MinLifeMaxDps MinSleepMaxGrind MinBrainMaxZoom".split(" ");
  const MIN_MAX_OUT = "Fun Joy Life Soul Sleep Love Hope Magic Spirit Charm Loot".split(" ");
  function minMaxLine() {
    const x = Math.random();
    if (x < 0.12) return pick(MIN_MAX_KNOWN);
    if (x < 0.65) { const [a, b] = pick(MIN_MAX), lo = pick(a), hi = pick(b); return Math.random() < 0.85 ? "Min" + lo + "Max" + hi : "Max" + hi + "Min" + lo; }
    const f = pick(MIN_MAX_OUT);
    return pick(["MinMaxedThe" + f + "Out", "MinMaxedThe" + f + "Out", "MinMaxedAll" + f + "Out", "MinMaxedMy" + f + "Away", "WeMinMaxedThe" + f, "MinMaxedTheGameOut", "MinMaxedMyFreeTime", "MinMaxedMyMarriage",
      "MinMaxedMySleep", "MinMaxedIntoATree", "MinMaxedAndStillDied", "MinMaxedThenRerolled", "MinMaxedForActOne", "MinMaxedTheWrongStat", "MostlyMinNoMax", "AllMinNoMax", "ForgotToMax", "MinMinnedMyBuild", "MaxedTheMin", "MidMaxed" + f, "MinMaxerNoRelaxer"]);
  }
  // With a word of the name's own: MinArmourMaxRegret, MinSleepMaxCyclone, MinMaxedMyBow
  function minMaxWith(a) {
    const fresh = l => pick(l.filter(w => w.toLowerCase() !== a.toLowerCase()));
    const lo = fresh(MIN_MAX[0][0]), hi = fresh(MIN_MAX[0][1]);
    return pick(["Min" + a + "Max" + hi, "Min" + a + "Max" + hi, "Min" + lo + "Max" + a, "Min" + lo + "Max" + a, "MinMaxedMy" + a, "MinMaxed" + a, "MinMaxedThe" + a + "Out", a + "MinMaxer", "MinMax" + a + "Andy"]);
  }
  const CHAT_LINES = ("PoggersInTheChat PogOrNotPog WInTheChat LInTheChat HoldThisL TakeTheL TookTheL LPlusRatio RatioedByRhoas ChatAreWeCooked ChatIsThisGood ChatIsThisReal ChatAmICooked " +
    "LetHimCook LetHerCook WhoLetHimCook SadgeExile MaldingExile MaldingInHideout PauseChampAtTheDrop OmegalulLoot KekwNoLoot ClipThatDeath ClipItChat ChatDidYouSeeThat SomeoneClipThat " +
    "StillSadge BigSadge CommonLTake RareWDrop DubOfTheDay AnotherDubExile WOrLChat TypeOneInChat TypeOneIfAlive MonkaSAtTheBoss PeepoHappyLoot ModsBanThisBoss ChatCarriedMe").split(" ");
  const OFFICE_OF = new Map(OFFICES.flatMap(o => o.who.map(w => [w, o])));
  const many = w => w === "Wolf" ? "Wolves" : /(s|x|ch|sh)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s";
  function officeName(t) {
    const p = t === "Fire" ? "Fires" : many(t), m = p === "Fires" ? "Flames" : p;
    return pick(["The" + t + "Union", t + "Union", "HRFiredMy" + m, "MeetingOfThe" + m, m + "OnStrike", m + "WantARaise", m + "OnLunchBreak", m + "Unionised",
      "My" + m + "Quit", "My" + m + "CalledInSick", "Unpaid" + t + "Overtime", t + "Department", t + "Intern", t + "ShiftManager", "HeadOf" + m, "HeadOf" + t + "Affairs",
      t + "HRComplaint", "MondayMorning" + m, m + "DemandPensions", t + "Budget", "SeniorVpOf" + m, "TooFew" + m + "OnShift", m + "FailedReview", "Hiring" + m, "FiredFor" + m]);
  }
  /* ---- the same thing said another way: MaceIsStillBroken -> MaceIsTotallyBroken, MaceIsBrokenStill, YepMacesAreBroken ---- */
  const STATE_ALSO = {      // what a thing is said to be, and other words for it
    Broken: "Broken Broken Busted Cracked", OP: "OP OP Busted Broken", Good: "Good Good Great Decent Playable", Fine: "Fine Fine Okay Alright", Dead: "Dead Dead Gone Finished Buried", Bait: "Bait", Busted: "Busted Cracked",
    Washed: "Washed Finished", Cooked: "Cooked", Overrated: "Overrated Overhyped", Underrated: "Underrated Slept" + "On", Mid: "Mid Meh", Trash: "Trash Garbage Rubbish", Cracked: "Cracked Busted Insane", Pog: "Pog", Haunted: "Haunted Cursed", Sane: "Sane"
  };
  const SAID_SO = new RegExp("^(.+?)(?:Is|Are|Was|Were)(?:Still|Finally|Actually|Always|So|Totally|Indeed|Clearly|Literally|Officially|Absolutely|Kinda|Lowkey)?(" + Object.keys(STATE_ALSO).join("|") + ")(?:Now|Again|Still|Forever|TrustMe|IGuess|Honestly|Indeed|Lol|ISwear)?$");
  const LEADS = /^(Yep|Yes|Nope|Apparently|TurnsOut|Guess|WhoSaid|ToldYou|Wait|Wow|Proof|JustAn?|Just|SuchAn?|NotAn?|Real|Another|Classic|Peak|Average|Typical|Massive|Pure|Minor|Local|Total|Tiny|Huge|Daily|Casual|Certified|Its|BigTime|ImAn?|YoureAn?|MinMax|Such|Big|Retired|Serial)(?=[A-Z])/;
  const SO_WHAT = [
    "{X}IsTotally{S}", "{X}IsIndeed{S}", "{X}IsActually{S}", "{X}IsClearly{S}", "{X}IsLiterally{S}", "{X}IsOfficially{S}", "{X}IsAbsolutely{S}", "{X}IsStill{S}", "{X}IsSo{S}", "{X}IsAlways{S}", "{X}IsKinda{S}", "{X}IsLowkey{S}",
    "{X}Is{S}Still", "{X}Is{S}Again", "{X}Is{S}Forever", "{X}Is{S}TrustMe", "{X}Is{S}IGuess", "{X}Is{S}Honestly", "{X}Is{S}Indeed", "{X}Is{S}Lol", "{X}Is{S}ISwear",
    "Yep{P}Are{S}", "Yep{P}Are{S}", "Yep{X}Is{S}", "Yes{X}Is{S}", "Apparently{X}Is{S}", "TurnsOut{X}Is{S}", "WhyIs{X}{S}", "WhyIs{X}Still{S}", "HowIs{X}Still{S}", "Guess{X}Is{S}", "WhoSaid{X}Is{S}", "Still{S}{X}", "Told" + "You{X}Is{S}", "Wait{X}Is{S}", "Wow{X}Is{S}", "Nope{X}IsStill{S}",
    "{X}Remains{S}", "{X}Stays{S}", "{X}Got{S}Again", "{X}Feels{S}", "{X}Looks{S}", "Proof{X}Is{S}"
  ];
  // Frames that mean about the same. {X}: the word, {P}: more than one of it
  const SAME_THING = [
    ["NerfedMy{P}", "WhoNerfedMy{X}", "StopNerfing{P}", "GuttedMy{X}", "RipMy{X}", "DeletedMy{X}", "TheyNerfedMy{X}", "NotMy{X}Again", "NerfedMy{X}Again", "MissMyOld{X}"],
    ["Buff{P}Pls", "PleaseBuff{P}", "{X}BuffWhen", "JustBuff{X}Already", "{X}NeedsLove", "BuffMy{X}GGG", "{X}BuffCopium", "Any{X}Buffs", "{X}BuffSoon", "WheresMy{X}Buff"],
    ["{X}Speedrun", "{X}AnyPercent", "Fastest{X}Alive", "{X}WorldRecord", "{X}Glitchless", "Speedrunning{P}", "Slowest{X}Speedrun", "{X}Marathon"],
    ["{X}SkillIssue", "SkillIssueBut{X}", "{X}IsASkillIssue", "NotA{X}SkillIssue", "Minor{X}SkillIssue", "{X}UserError", "Pure{X}SkillIssue", "Its{X}SkillIssue"],
    ["{X}Diff", "{X}Gap", "Huge{X}Gap", "MindThe{X}Gap", "{X}Canyon", "JustA{X}Diff", "{X}DiffAgain"],
    ["{X}Moment", "Peak{X}Moment", "{X}MomentAgain", "Classic{X}Behaviour", "Typical{X}Moment", "{X}Hour", "Average{X}Moment"],
    ["{X}Andy", "{X}Guy", "That{X}Guy", "{X}Merchant", "{X}Connoisseur", "Local{X}Andy", "{X}Enthusiast", "The{X}Guy", "{X}Fanatic"],
    ["GitGud{X}", "GetGood{X}", "{X}GitGud", "JustGitGud{X}", "GitGudder{X}", "TryGittingGud{X}", "{X}NeverGotGud"],
    ["TouchGrass{X}", "{X}TouchGrass", "{X}NeedsGrass", "GoOutside{X}", "LogOff{X}", "{X}FearsSunlight", "{X}NeverSawGrass", "GrassMisses{X}"],
    ["{X}WasRight", "{X}KnewIt", "{X}CalledIt", "{X}TriedToTellUs", "{X}HadAPoint", "TurnsOut{X}WasRight", "{X}WasntWrong", "Maybe{X}WasRight", "{X}WarnedUs"],
    ["{X}WasInnocent", "{X}DidNothingWrong", "{X}WasFramed", "JusticeFor{X}", "Free{X}", "{X}NeedsALawyer"],
    ["FirstToKill{X}", "LastToKill{X}", "AlmostKilled{X}", "NeverKilled{X}", "StillCantKill{X}", "Killed{X}Twice", "SomedayIllKill{X}", "Slept" + "Through{X}", "Carried" + "Past{X}", "SoloKilled{X}"],
    ["FirstToQuit{X}", "LastToQuit{X}", "AlreadyQuit{X}", "Quit{X}Twice", "CantQuit{X}", "RageQuit{X}", "Quitting{X}Tomorrow", "Unquit{X}"],
    ["StillSane{X}", "BarelySane{X}", "MostlySane{X}", "NeverSane{X}", "Sane" + "Ish{X}", "WasOnceSane{X}", "NotSane{X}", "SaneEnough{X}"],
    ["MinMaxedThe{X}Out", "MinMaxed{X}Away", "OverMinMaxed{X}", "MinMaxed{X}ToDeath", "MinMaxedMy{X}Out", "MinMaxedMy{X}", "MinMaxed{X}", "Badly" + "MinMaxed{X}"],
    ["{X}NotFound", "CantFind{X}", "{X}IsMissing", "WhereIs{X}", "No{X}Found", "{X}WentMissing", "HasAnyoneSeen{X}"],
    ["{X}DroppedNothing", "{X}DropsNothing", "NothingFrom{X}", "{X}OwesMeLoot", "{X}ForgotMyLoot", "{X}DroppedLint", "{X}DroppedWisdoms"],
    ["{X}MadeMeDoIt", "{X}TalkedMeIntoIt", "{X}PaidMeToDoIt", "{X}DaredMe", "DidItFor{X}", "{X}LetMeDoIt"],
    ["LetHimCook{X}", "Let{X}Cook", "{X}IsCooking", "WhoLet{X}Cook", "{X}CookedAgain", "Stop{X}FromCooking"],
    ["{X}InTheChat", "Type{X}InChat", "{X}InChatPls", "Chat{X}OrNo", "Spam{X}InChat"],
    ["{X}IsTheVision", "TrustThe{X}Vision", "ThatsThe{X}Vision", "{X}WasTheVision", "The{X}Vision", "{X}IsNotTheVision"],
    ["{X}Issue", "{X}Problem", "{X}Situation", "{X}IssueAgain", "Another{X}Problem", "Minor{X}Issue", "Ongoing{X}Issue"],
    ["{X}NerfedMe", "{X}GuttedMe", "{X}RuinedMe", "{X}OneShotMe", "{X}FlattenedMe", "{X}HumbledMe"],
    ["{X}MinMaxer", "Serial{X}MinMaxer", "{X}Optimiser", "Retired{X}MinMaxer", "{X}Tryhard"],
    ["TheVisionHates{X}", "TheVisionFears{X}", "TheVisionBanned{X}", "TheVisionForgot{X}", "TheVisionGutted{X}"],
    ["{X}BreaksTheVision", "{X}RuinsTheVision", "{X}DefiesTheVision", "{X}IgnoresTheVision", "{X}VersusTheVision"],
    ["{X}IsABuff", "TechnicallyA{X}Buff", "{X}IsNotANerf", "{X}CountsAsABuff", "Secret{X}Buff"],
    ["TheyKilled{X}", "TheyKilled{X}Again", "WhoKilled{X}", "RipTo{X}", "TheyMurdered{X}", "GGGHates{X}", "{X}DeservedBetter", "TheyDid{X}Dirty", "{X}IsNoMore"]
  ].map(group => group.map(f => { const [a, b] = f.split(/\{[XP]\}/); return { f, re: new RegExp("^" + a + "(.+)" + b + "$"), len: a.length + b.length }; }));
  // Other ways to say a name, best first at random; none when it holds no such frame
  function rewordings(name) {
    const fill = (f, x, state) => {
      const many = isMany(x) || UNCOUNTED.test(x) || NO_Y.has(x.toLowerCase());
      let out = f.replace("{S}", state || "");
      if (out.startsWith("{X}")) return agree(x, out.slice(3));
      if (out.includes("{P}")) return out.replace("{P}Are", many && !isMany(x) ? x + "Is" : (many ? x : plural(x)) + "Are").replace("{P}", many ? x : plural(x));
      if (isMany(x)) out = out.replace(/Is\{X\}/, "Are{X}").replace(/\{X\}(Is|Was)(?=[A-Z])/, (_, v) => "{X}" + (v === "Is" ? "Are" : "Were"));
      return out.replace("{X}", x);
    };
    const lone = x => { for (let m; (m = LEADS.exec(x)) && x.length - m[0].length >= 3;) x = x.slice(m[0].length); return x; };      // JustACyclone -> Cyclone
    const loose = x => /(Per|Of|The|In|On|And|For|With|To|Is|My|Your|Nerf)$/.test(x);
    const said = SAID_SO.exec(name);
    let out = [];
    if (said && /^[A-Z]/.test(said[1]) && !/(This|Th|Who|What|It)$/.test(said[1])) out = SO_WHAT.map(f => fill(f, lone(said[1]), pick(STATE_ALSO[said[2]].split(" "))));
    else {
      let hit = null;      // the longest frame that fits: MinMaxedThe{X}Out before MinMaxed{X}
      for (const group of SAME_THING) for (const g of group) { const m = g.re.exec(name); if (m && /^[A-Z]/.test(m[1]) && m[1].length >= 2 && !/^(My|The|A|An|Is|No)$/.test(m[1]) && (!hit || g.len > hit.len)) hit = { len: g.len, x: m[1], group, own: g.f }; }
      if (hit && !/^(My|The|Your|A)(?=[A-Z])/.test(hit.x)) {
        let x = lone(hit.x);
        if (hit.own.includes("{P}") && isMany(x)) x = /ies$/.test(x) ? x.slice(0, -3) + "y" : /staves$/i.test(x) ? x.slice(0, -3) + "ff" : x.slice(0, -1);
        if (!loose(x)) out = hit.group.filter(g => g.f !== hit.own).map(g => fill(g.f, x));
      }
    }
    return [...new Set(out)].filter(x => x !== name && x.length <= MAX_LEN && x.length >= MIN_LEN).sort(() => Math.random() - 0.5);
  }
  const REWORD_CHANCE = 0.55;      // how often a rolled name with such a frame is said another way
  const theSpots = new Set();      // "StuckInTheLabyrinth", but "StuckInOriath"
  // Is/Are, Was/Were, Has/Have: MirageIsBait, CovensAreBait
  function agree(a, tail) {
    if (!isMany(a)) return a + tail;
    return a + tail.replace(/^Is(?=[A-Z])/, "Are").replace(/^Was(?=[A-Z])/, "Were").replace(/^Has(?=[A-Z])/, "Have").replace(/^Owes/, "Owe").replace(/^Needs/, "Need").replace(/^Smells/, "Smell");
  }
  const isMany = w => !/^[A-Z]+$/.test(w) && /[^suo]s$/i.test(w) && !/(is|atlas|kaos|ross|christmas)$/i.test(w);
  const SPOT_STATE = ("IsBait IsBusted IsWashed IsCooked IsMyHome IsOverrated IsMidActually IsMyTherapy IsFullOfBugs IsTooLong IsHaunted IsUnderrated IsPayToWin IsForNerds " +
    "RuinedMyLife AteMyLoot StoleMyExp AteMyWeekend CostMeMyJob BrokeMyBuild TookMyPortals HadNoLoot HasNoLoot HasNoWifi HasBadLoot HasNoExit HasMoldyWalls WasAMistake WasMyIdea " +
    "NeedsABuff NeedsAVacuum SmellsFunny OwesMeDivines Survivor Veteran Refugee Enjoyer Addict Truther Apologist Tourist Intern Landlord Therapist Janitor Realtor SeasonPass " +
    "GiftShop TourGuide Speedrunner Dropout Graduate Regular Squatter Inspector HadATaxOffice WhenGGG OneStarReview FiveStarReview LostAndFound").split(" ");
  const SPOT_IN = ("StuckIn LostIn BrokeIn NakedIn BrickedIn DiedIn QuitIn LaggingIn RippedIn LivesIn RetiredIn MissingIn LastSeenIn CarriedIn CryingIn AfkIn JobHuntingIn HonestWorkIn " +
    "EvictedFrom BannedFrom FiredFrom EscapedFrom GetMeOutOf RefundedFrom PostcardFrom BornIn RaisedIn ISurvived IHate IMiss SkipTo SorryAbout OneStarFor TooOldFor TooPoorFor " +
    "MyLeaseIn SummerIn WelcomeTo LateFor AllergicTo NotMyFirst ParkedIn MovedTo").split(" ");
  const BOSS_DID = ("NerfedMe AteMyLoot AteMyExp AteMyLunch StoleMyPortal StoleMyBuild OneShotMe KilledMeTwice FarmsMe IsMyLandlord IsMyUber IsMyDentist IsMyExBoss OwesMeDivines OwesMeLoot " +
    "OwesMeRent DroppedNothing DroppedWisdoms DroppedASock HasAPodcast NeedsANap NeedsAHug NeedsABuff BlockedMe LeftMeOnRead GhostedMe GotPromoted SkippedLegDay HasNoLoot " +
    "FiledATicket CantDodge FearsMe FearsMyFlask SentMeToTown SentABill WantsARefund IsMyGymBro CallsMeExile ReadsMyLogs UsesAGuide").split(" ");
  const BOSS_BY = ("LostTo FarmedBy CarriedBy AdoptedBy UnpaidBy BlockedBy SuedBy EvictedBy TaxedBy RejectedBy OneShotBy MuggedBy BulliedBy FiredBy MentoredBy UnfollowedBy ScammedBy " +
    "NotScaredOf ScaredOf ILentGoldTo LunchWith YogaWith GymWith TherapyWith PodcastWith OopsIHit IOweRentTo SorryMister ThanksAlot RoommateOf TeamedUpWith OutdpsedBy NeverHeardOf").split(" ");
