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
    const FOR_PATRON = ["ClaimedBy", "ChosenBy", "MarkedBy", "GriefedBy", "SwornTo", "TributeTo", "PromisedTo", "BoundTo", "SpurnedBy", "LostTo", "WedTo", "OrphanOf", "WidowOf", "ExiledBy", "OwedTo", "GivenTo", "TakenBy"];
    const OF_PATRON = ["Debt", "Tribute", "Bargain", "Widow", "Oath", "Due", "Favour", "Last", "Own", "Orphan", "Bride", "Penance", "Heir", "Kin", "Thrall"];
    const IMAGE_KIN = ["Widow", "Kin", "Debt", "Oath", "Vow", "Bride", "Orphan", "Heir", "Tithe", "Martyr", "Keeper", "Child", "Pact", "Penance", "Lament", "Dirge", "Requiem", "Sworn", "Born", "Bound", "Crowned", "Fed", "Wed"].map(x => x);
    const IMAGE_OF = ["Last", "Final", "First", "Lost"], IMAGE_TALE = ["TheLast{a}", "NoMoreThan{a}", "Beneath{a}And{b}", "{a}And{b}", "{a}WithoutEnd", "OnlyThe{a}Knows", "The{a}Remembers", "AfterThe{a}", "{a}TakesAll", "WhatThe{a}Took", "WhatThe{a}Left", "TheThird{a}", "BeforeThe{a}"];
    // Now and then a name the game has told already: what the ascendancy answers to, its patron's own words, or a line about what was picked
    const TIE_TALES = {
      sister: ["SisterOf{n}", "{n}sSister", "Mourn{n}", "SorrySister{n}", "ForMySister{n}", "ACovenWith{n}", "{n}sCoven", "Avenge{n}"],
      kin: ["KinOf{n}", "{n}sKin", "{n}sHeir", "SwornTo{n}", "OathTo{n}", "ISpeakFor{n}", "{n}WatchesOverMe", "InTheNameOf{n}", "{n}sChampion", "BledBeside{n}"],
      foe: ["BaneOf{n}", "{n}sBane", "EndOf{n}", "NoMercyFor{n}", "{n}MustFall", "TheDay{n}Fell", "GraveFor{n}", "{n}sReckoning", "{n}sLastFoe", "VengeanceOn{n}", "{n}WillAnswer"]
    };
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
    const BONDS = "Kaom slayer Akoya 1;Solaris sister Lunaris;Lunaris sister Solaris;Arohongui daughter Lani;Ramako lover Lani;Kira sister Tasuni;Tasuni brother Kira;Zana daughter Valdo;Venarius jailer Valdo;Annest daughter Medved;Annest daughter Vorana;Brutus creation Shavronne;Dialla bride Malachai;Amarissa daughter Daresso;Amarissa daughter Merveil;Tukohama jailer Kitava;Valako jailer Kitava;Draven husband Asinia;Asinia widow Draven;Victario jailer Malachai;Geonor husband Oriana;Lumerius son Oriana;Oriana raiser Jamanra;Garukhan wife Sin;Shakari daughter Garukhan;Kaom slayer Marceus;Ondar slayer Chitus;Voll usurper Chitus;Avarius vessel Innocence;Trialmaster servant Chaos;Varashta foe Saresh;Saresh foe Varashta;Jun foe Catarina;Cassia foe Blight;Einhar hunter Farrul;Einhar hunter Fenumus;Einhar hunter Saqawal;Einhar hunter Craiceann;Tujen member Scythe;Rog member Chalice;Gwennen member Circle;Dannig member Knights;Sin brother Innocence;Sin father Shakari;Arakaali jailer Sin;Piety vassal Dominus 1;Gravicius vassal Dominus 1;Bannon vassal Dominus 1;Bannon vessel Innocence 1;Maxarius vassal Innocence 1;Dominus heir Venarius 1;Avarius heir Dominus 1;Dominus exiler Cassia 1;Clarissa lover Tolman 1;Piety slayer Tolman 1;Gravicius jailer Grigor 1;Grigor creation Piety 1;Cameria vassal Gravicius 1;Hargan guardian Clarissa 1;Vilenta vassal Piety 1;Vilenta betrayer Bannon 1;Vilenta devotee Kitava 1;Utula devotee Kitava;Shavronne vassal Malachai;Doedre vassal Malachai;Maligaro vassal Malachai;Malachai betrayer Dialla;Dialla betrayer Victario;Voll jailer Malachai;Lazhwar foe Malachai;Fidelitas creation Maligaro 1;Cadiro uncle Chitus;Ondar betrayer Chitus;Janus heir Chitus 1;Cadiro vassal Prospero 1;Veruso husband Chiara;Veruso founder Sarn;Izaro founder Labyrinth;Deshret slayer Titucius;Titucius slayer Asenath;Rigwald foe Sentari;Daresso lover Merveil;Merveil slayer Weylam 1;Lilly granddaughter Weylam 1;Weylam husband Meredith 1;Lussi sister Weylam 1;Lussi betrayer Weylam 1;Lilly betrayer Tarkleigh 1;Tarkleigh lover Nessa 1;Helena lover Greust 1;Silk suitor Arakaali 1;Silk foe Greust 1;Tetzlapokal devotee Arakaali;Oak vessel Ralakesh 1;Kraityn vessel Ralakesh 1;Alira vessel Ralakesh 1;Greust vessel Ralakesh 1;Kishara foe Atziri 1;Gruthkul foe Arakaali;Tukohama foe Ryslatha;Tangmazu foe Solaris;Tangmazu foe Lunaris;Oyun leader Maraketh 1;Tasuni vassal Oyun 1;Kira slayer Oyun 1;Huck friend Enoch 1;Azmeri exiler Oshabi 1;Navali devotee Hinekora;Zana daughter Shaper 1;Elder foe Shaper 1;Sirus jailer Elder 1;Elder champion Decay 1;Kirac brother Baran 1;Sirus foe Kirac 1;Kirac leader Vanguard 1;Baran vassal Sirus 1;Veritania vassal Sirus 1;Drox vassal Sirus 1;AlHezmin vassal Sirus 1;Sirus destroyer Oriath 1;Kitava destroyer Oriath 1;Envoy vassal Maven 1;Exarch champion CleansingFire 1;Eater champion Tangle 1;Catarina leader Syndicate 1;Braom creation Lycia 1;Uzar creation Lycia 1;Varakath vessel Lycia 1;Lycia devotee Beidat 1;Divinia foe Lycia 1;Ailith devotee Dreamer 1;Ailith foe Esh 1;Ailith foe Tul 1;Vruun vassal Xesht 1;Faustus heir Darnaw 1;Valerie captain Sovereign 1;Vesper ghost Sovereign 1;Valerie friend Vesper 1;Velka foe Valerie 1;Vesper foe Velka 1;Dannig leader Kingsmarch;Doryani vassal Atziri;Jamanra leader Faridun 2;Asala leader Ardura 2;Asala slayer Jamanra 2;Zarka mentor Risu 2;Risu betrayer Faridun 2;Nasima foe Faridun 2;Ekbab steed Orbala 2;Solerai sister Lundara 2;Geonor betrayer Ogham 2;Ignagduk leader Azak 2;Tavakai father Makoru 2;Rhodri mentor Makoru 2;Kanu betrayer Makoru 2;Servi grandmother Apus 2;Eagon claimant Zana 1;Eagon foundling Valdo 1;Valdo became Shaper 1;Zana foe Elder 1;Elder foe Valdo 1;Zana friend Sirus 1;Tane slayer Lucan 1;Lucan mentor Tane 1;Tujen cousin Gwennen;Hinekora jailer Kitava;Nenet friend Isla 1;Kaom slayer Rakiata;Kaom slayer Kiloava;Kaom foe Maata;Kaom rival Kahuturoa;Ikiaho spurner Kaom 1;Ikiaho spurner Kiloava 1;Ikiaho spurner Kahuturoa 1;Ikiaho friend Rakiata 1;Kahuturoa friend Maata 1;Maata foe Utula 1;Akoya foe Utula 1;Kiloava herald Valako 1;Rakiata devotee Tasalio 1;Ikiaho devotee Arohongui 1;Ahuana devotee Ramako 1;Kahuturoa devotee Rongokurai 1;Maata devotee Tawhoa 1;Akoya devotee Tukohama 1;Tawhanuku devotee Hinekora 1;Kaom devotee Ngamahu;Haku member Syndicate 1;Haku foe Gravicius 1;Haku foe Elreon 1;Haku foe Aisling 1;Haku rival Tora 1;Tora foe Vagan 1;Tora foe Vorici 1;Tora foe Cameria 1;Vagan rival Leo 1;Vagan foe Vorici 1;Vorici foe Gravicius 1;Vorici foe Janus 1;Vorici foe Elreon 1;Vorici member Brotherhood 1;Dominus exiler Elreon 1;Elreon foe Janus 1;Elreon friend Vagan 1;Riker rival Korell 1;Korell foe Aisling 1;Korell rival Thane 1;Rin rival Riker 1;Rin foe Thane 1;Gravicius mentor Cameria 1;Cameria rival Riker 1;Aisling foe Cameria 1;Riker foe Aisling 1;Gravicius rival Janus 1;Janus exiler Guff 1;Thane friend Guff 1;Catarina vassal Kulemak 1;Nashta sister Adiyah 1;Huck friend Karst 1;Tibbs friend Huck 1;Karst rival Nenet 1;Vinderi suitor Gianna 1;Niles friend Tullina 1;Karst vassal Kurai 1;Huck vassal Kurai 1;Tibbs vassal Kurai 1;Faustus vassal Johan 1;Faustus foe Kirac 1;Finn friend Renly 2;Geonor betrayer Renly 2;Leitis foe Geonor 2;Finn foe Geonor 2;Cedrus betrayer Oriana 2;Odyg vassal Oriana 2;Urion vassal Lumerius 2;Leona vassal Lumerius 2;Zolin vassal Doryani 2;Zolin foe Xesht 2;Zelina friend Zolin 2;Kulemak raiser Kurgal 2;Kulemak raiser Ulaman 2;Kulemak raiser Amanamu 2;Sin became HoodedOne 2;Varric friend Vandros 2;Varric friend Castrian 2;Ridan devotee Saresh;Benedictus leader Kanu 2;Hyrri devotee Tukohama 1;Abberath father Faun 1;Innocence foe Kitava 1;BrineKing suitor Nessa 1;Tarkleigh savior Bestel 1;Petarus lover Vanja 1;Baran friend Zana 1;Cressie pet Velka 1;Mora leader Covenites 1;Orbala became Garukhan;Orbala foe Saresh;Ahuana daughter Hyrri 1;Ahuana daughter Victario 1;Cavas became Venarius 1;Ixchel became Trialmaster;Dannig admirer Isla 1".split(";").map(x => x.split(" "));
    const TOLD = TOLD_TIES.split(";").map(t => t.split(" "));
    {
      const had = new Set(BONDS.flatMap(([a, , b]) => [a + b, b + a]));
      for (const [a, rel, b, only] of TOLD) if (/^(?:foe|friend|rival|slayer|betrayer|jailer|vassal|servant|devotee|leader|founder|exiler|destroyer|mentor|raiser|vessel|creation|lover|hunter|champion|admirer|suitor|brother|sister|son|daughter|father|husband|usurper)$/.test(rel) && !had.has(a + b)) { had.add(a + b); had.add(b + a); BONDS.push([a, rel, b, only]); }
    }
    const BOND_AS = { AlHezmin: "Al-Hezmin", CleansingFire: "Cleansing Fire", HoodedOne: "The Hooded One", BrineKing: "Brine King" };
    const BOND_TALES = {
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
      const R = cap(rel), tales = (BOND_TALES[rel] || [R + "Of{b}", "{b}s" + R, "{a}And{b}", "{a}" + R + "Of{b}", "{a}Mourns{b}"]).map(t => t.replace("{a}", a).replace("{b}", b).replace(/ss(?=[A-Z])/, "s")).filter(t => t.length <= MAX_LEN);
      STORIES.push({ game: only, names: [a, b], of: new RegExp("^(?:The |Count |Queen |King |Sister |Lady |Lord |Captain |Commander |Admiral |General |Emperor |High Templar |Searing )?(?:" + (BOND_AS[a] || a) + (/^(servant|member)$/.test(rel) || /^(Blight|Decay|Labyrinth)$/.test(b) ? "" : "|" + (BOND_AS[b] || b)) + ")(?![a-z'’])"), tales });
    }
    const NAMESAKES = /^(?:Ahuana, Architect|Nashta, The Usurper|Elder Madox|Elder Devourer|Eater of Souls)/;      // Someone else with the same first name
    function storyName(game, recent, pick0) {
      if (pick0 && NAMESAKES.test(pick0.name)) return null;
      const known = STORIES.filter(x => (!x.game || x.game === game) && (!pick0 || x.of.test(pick0.name))), st = pick(known);
      if (!st) return null;
      const word = pick0 && (st.names ? st.names.find(n => pick0.name.includes(n)) : pick0.name.replace(/^(?:of the|The|Ah) /, "")), ok = st.tales.filter(t => !recent.has(t.toLowerCase()) && !(curTone === "epic" && /Dad|MapNow|MappedThe|DontDrink/.test(t)) && (!word || t.includes(word)));
      if (!ok.length || (pick0 && Math.random() * 12 > ok.length + known.reduce((n, x) => n + (x === st ? 0 : x.tales.length), 0))) return null;      // a pick with four stories tells them less often than one with twelve
      const name = pick(ok), w = word || (st.names && st.names.find(n => name.includes(n))) || (name.match(/Godslayer|Exile|Innocence|Sin|Beast|Corruption/) || [name])[0], e = pick0 || byFull.get(w.toLowerCase()) || byFull.get("the " + w.toLowerCase()) || tieSource(w);
      return { name, template: "told-story", pattern: null, parts: [{ word: w, source: e ? { id: e.id, name: e.name, cat: e.cat } : null }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const tieSources = new Map();
    const tieSource = n => {
      if (!tieSources.has(n)) tieSources.set(n, entries.find(e => /^(boss|god|unique)$/.test(e.cat) && new RegExp("\\b" + n + "\\b").test(e.name)) || entries.find(e => new RegExp("\\b" + n + "\\b").test(e.name)));
      return tieSources.get(n);
    };
    function tieName(game, recent, pick0) {
      const ties = THEMES.tiesOf(game, curClass).filter(([n]) => !pick0 || pick0.name.replace(/^(?:Count|King|Captain|Viper|High Templar) /, "").split(/[ ,]/)[0] === n);
      if (!ties.length) return null;
      const [n, k] = pick(ties), name = pick(TIE_TALES[k]).replace("{n}", n).replace(/ss(?=[A-Z])/, "s"), e = pick0 || byFull.get(n.toLowerCase()) || tieSource(n);
      if (name.length > MAX_LEN || recent.has(name.toLowerCase())) return null;
      return { name, template: "told-tie", pattern: null, parts: [{ word: n, source: e ? { id: e.id, name: e.name, cat: e.cat } : null }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    // An item in its own words: Radiant Grief -> NoManBurnsAlone. Something broad speaks through the items that are about it: Fire, Ignite
    const flavourOf = new Map();
    yield;
    for (const e of entries) if (e.cat === "quote" && e.full.length >= 8 && e.full.length <= MAX_LEN && !/\b(?:the|an?|of|to|for|and|with|is|are|my|your|in|if|than|or)$/i.test(e.name))
      for (const m of (e.desc || "").matchAll(/(?:^|, )From (.+?)(?=, From |, [^,]+ line|$)/g)) tieTo(flavourOf, m[1], e);
    // Taunts, whole: YoureOutOfMana, TryNotDying. For the one who says them and what he is part of, and for what they are about
    const voicesOf = new Map(), voiceTies = new Map(), tauntSeen = new Map(), tauntSaid = new Map();
    let tauntTurn = 0;
    const tauntNames = [];
    for (const r of ((typeof window !== "undefined" && window.NOE_VOICES) || "").split(";").filter(Boolean)) { const [who, l] = r.split("="); for (const w of who.split(",")) voiceTies.set(w.toLowerCase(), l.split("|").map(n => n.toLowerCase())); }
    const saidBySome = (e, names) => (e.desc || "").split(", ").some(d => / line$/.test(d) && names(d.slice(0, -5).toLowerCase()));
    yield;
    for (const e of entries) if (e.cat === "quote" && e.full.length >= 8 && e.full.length <= MAX_LEN && !/^(?:and you|but)\b/i.test(e.name) && (saidBySome(e, w => voiceTies.has(w)) || /Delirium atlas passives/.test(e.desc || "")))
      for (const n of new Set([...voiceTies.values()].flat())) voicesOf.set(n, [...(voicesOf.get(n) || []), e]);
    const tauntAbout = new Map(((typeof window !== "undefined" && window.NOE_TAUNTS) || "").split(";").filter(Boolean).map(r => { const i = r.indexOf("="); return [r.slice(0, i).toLowerCase(), new RegExp("\\b(?:" + r.slice(i + 1) + ")\\b", "i")]; }));
    const tauntFrames = new Map(((typeof window !== "undefined" && window.NOE_TAUNT_FRAMES) || "").split("|").filter(Boolean).map(r => { const i = r.indexOf("="); return [r.slice(0, i).toLowerCase(), r.slice(i + 1).split(" ")]; })), TAUNT_LOSSES = ((typeof window !== "undefined" && window.NOE_TAUNT_LOSSES) || "").split(" ").filter(Boolean);
    const TAUNT_LIGHT = /^(?:oof|ooh|oh|ugh|hmm|ouch|how cute|feeling|yes)\b|\b(?:mana|flask|pockets?|trinket|fanfare|lucky|tickles|sneeze|dying|finders|scraps|cat|foal|flattered|toys|handy|ok|cute|dog)\b/i;
    function tauntsFor(e, game) {
      if (!e || !["boss", "league", "mechanic", "mechitem", "currency", "place", "support", "ailment", "concept", "base"].includes(e.cat)) return null;
      const key = game + "|" + e.id + "|" + (curClass || "");
      if (!tauntSeen.has(key)) {
        const own = voicesOf.get(e.name.toLowerCase()), re = own ? null : tauntAbout.get(e.name.toLowerCase()), him = voicesOf.get("delirium") || [];      // none yet while only the first, small list is there
        const all = own || (re ? [...him, ...(curClass ? entries.filter(q => q.cat === "quote" && q.full.length >= 8 && q.full.length <= MAX_LEN && q.name.split(" ").length < 6 && saidBySome(q, w => w === curClass)) : [])].filter(q => re.test(q.name)) : []);
        tauntSeen.set(key, [...new Set(all)].filter(q => q.game === "b" || q.game === game));
      }
      const l = tauntSeen.get(key);
      return l.length ? l : null;
    }
    function tauntTale(c) {
      const l = (tauntsFor(c.e, c.game) || []).filter(q => !c.recent.has(q.full.toLowerCase()) && !(c.tone === "epic" && (TAUNT_LIGHT.test(q.name) || SALTY.test(q.full)))), turn = ++tauntTurn, fresh = l.filter(q => !(turn - tauntSaid.get(q.id) < 40));      // each waits a good while before it is said again
      if (!fresh.length || (l.length < 6 && Math.random() > (l.length + 1) / 7)) return null;
      // Out of mana, an empty flask: what he says about it, taken further
      const frames = tauntFrames.get(c.e.name.toLowerCase());
      if (frames && Math.random() < 0.6) {
        const form = pick(frames), x = pick(TAUNT_LOSSES), q = pick(fresh), xq = voicesOf.get("delirium").find(l => (l.game === "b" || l.game === c.game) && new RegExp("\\b" + x + "\\b", "i").test(l.name)), a = c.e.tokens.find(t => t.pos === "n" && !t.derived && !t.loose);
        const name = a && form.replace("{a}", a.w).replace("{x}", x), ref = l => ({ id: l.id, name: l.name, cat: l.cat });
        if (!name || name.length > MAX_LEN || tauntNames.includes(name) || c.recent.has(name.toLowerCase()) || !valid(name, [{ w: a.w, pos: "n", src: c.e }], {})) return null;
        tauntNames.push(name); if (tauntNames.length > 45) tauntNames.shift();
        return { name, tells: c.e.id, template: "told-remade", pattern: null, parts: name.split(new RegExp("(" + a.w + "|" + x + ")")).filter(Boolean).map(w => ({ word: w, source: ref(w === a.w ? c.e : w === x && xq || q) })), variants: variants(name, splitCamel(name), { id: "quote" }) };
      }
      const r = remake(fresh, wordsFor(c.e, c.game), { ...c, splice: true }, c.e.id), used = r && r.parts.find(p => p.source && p.source.cat === "quote");
      if (used) tauntSaid.set(used.source.id, turn);
      return r;
    }
    function flavourTale(game, recent, e) {
      if (e.cat === "own") return null;
      const own = flavourOf.get(e.name.toLowerCase()), broad = e.cat === "ailment" || e.cat === "concept", x = Math.random();
      const list = own || (broad ? [...new Set(e.themes.flatMap(t => byTheme.get(t) || []))].filter(q => THEMES.themesOfText(q.name).some(t => e.themes.includes(t))) : []);      // a line about fire has to say so itself
      const ok = list.filter(q => (q.game === "b" || q.game === game) && !recent.has(q.full.toLowerCase()));
      if (!ok.length || x > (own ? ok.length < 2 ? 0.3 : 0.6 : Math.min(0.03 * ok.length, 0.4))) return null;       // one line wears out faster than five
      return remake(ok, wordsFor(e, game), { game, recent, tone: curTone }, e.id);
    }
    // The pick as the chosen ascendancy sees it: Fire and Ritualist -> TheMistsFearedFlame, OfferingAndAsh
    const NOT_THING = /^(?:Above|Radiant|Elemental|Toxic|Temporal|Profane|Arcane|Ancestral|Abyssal|Undead|Sanguine|Trarthan|Explosives|Judgement|Theopolis|Way|Sign|Replica)$/;
    const ASC_TITLE = ["{a}ForThe{t}", "{a}ForThe{t}", "The{t}Feared{a}", "The{t}Sent{a}", "The{t}Demanded{a}", "The{t}Kept{a}", "Where{a}MeetsThe{t}", "{a}BeforeThe{t}", "BetweenThe{t}And{a}", "{a}UnderThe{t}", "{a}FromThe{t}", "The{t}Answered{a}"];
    const ASC_IMAGE = ["{a}And{t}", "{t}And{a}", "{t}Of{a}", "{a}After{t}", "{t}Without{a}", "Neither{a}Nor{t}", "{a}Beneath{t}", "By{a}And{t}", "{t}Before{a}", "Only{a}And{t}"];
    const ASC_SILLY = ["The{t}AteMy{a}", "The{t}StoleMy{a}", "AskedThe{t}For{a}", "The{t}Nerfed{a}", "BlameThe{t}For{a}", "The{t}Vendored{a}", "No{a}InThe{t}", "The{t}HasNo{a}", "The{t}IsMostly{a}", "My{a}VsThe{t}", "The{t}Wants{a}Back", "{a}ButThe{t}Knows", "SorryThe{t}Ate{a}", "The{t}LentMe{a}", "The{t}Fears{a}Too"];
    const LORE_NAMES = ["{t}s{a}", "{t}s{a}", "{a}Of{t}", "{a}For{t}", "{a}Against{t}", "{t}Kept{a}", "{t}Feared{a}", "{a}Before{t}", "{a}Outlived{t}"];
    function loreTale(game, recent, a, asc, e) {      // the pick and somebody the class serves, loves or hates
      const side = classSide(asc, game), t = side.who.length ? pick(side.who) : null, form = pick(LORE_NAMES);
      if (!t || sameSaid(a, t) || sameSaid(t, a)) return null;
      const l = [[t, side.src(t)], [a, e]];
      return mixName("lore", form.startsWith("{t}s") ? ownerForm(t) + a : form.replace("{t}", t).replace("{a}", a), form.startsWith("{t}") ? l : l.reverse(), recent);
    }
    function ascTale(game, recent, picks, asc) {
      const p = THEMES.patronOf(asc, game), e = picks ? pick(picks) : null;
      if (p && !e) return blend(game, recent, p.titles, pick(p.images), asc, null, false);      // nothing picked: OfferingForTheKing
      if (p && e.cat === "own") {      // your own word goes in as you typed it, with whatever still fits beside it
        if (Math.random() < 0.2) { const t = activeTale(game, recent, e, asc); if (t && t.name.includes(e.name)) return t; }
        if (curClass && Math.random() < 0.16) {      // a whole passive: PalsAncestralBond, PainAttunementPal
          const side = classSide(asc, game), w = side.whole.length ? pick(side.whole) : null, way = Math.random(), t = w && mixName("bond", way < 0.5 ? ownerForm(e.name) + w : way < 0.8 ? w + e.name : w + "Of" + e.name, way < 0.5 ? [[e.name, e], [w, side.src(w)]] : [[w, side.src(w)], [e.name, e]], recent);
          if (t && t.name.includes(e.name)) return t;
        }
        if (curClass && Math.random() < 0.2) { const t = loreTale(game, recent, e.name, asc, e); if (t && t.name.includes(e.name)) return t; }
        const image = Math.random() < 0.5, room = (image ? p.images : p.titles).filter(t => t.toLowerCase() !== e.name.toLowerCase());
        const side = curClass && Math.random() < 0.75 ? classSide(asc, game) : null, list = side ? side.n : [];
        for (let k = 0; k < 12 && room.length; k++) { const t = list.length && k < 6 ? blend(game, recent, list, e.name, asc, e, image, side.src) : blend(game, recent, room, e.name, asc, e, image); if (t && t.name.includes(e.name)) return t; }
        return null;
      }
      if (!p || e.cat === "class") return null;
      const byName = ["meta", "build", "quote", "mtx"].includes(e.cat);      // known by its name and little else: RNGForTheGrave
      if (byName && picks.length > 1) return null;      // with two picks, leave the room to the other one
      const b = broadOf(e), own = e.tokens.filter(t => (t.pos === "n" || t.pos === "p") && !t.derived && !t.loose && !t.poss && !t.silly && t.w.length <= 11 && !NOT_THING.test(t.w) && !/^The[A-Z]/.test(t.w)).map(t => t.w).slice(e.cat === "meta" || e.cat === "quote" ? 0 : -1);      // Radiant Grief is about grief
      const mood = !b && (e.cat === "unique" || TABLES[e.cat] || Math.random() < 0.8) ? pickGroup(e, game) : null, around = b ? b.things : mood && mood.n.length ? mood.n : kinOf([e]).things, words = Math.random() < (byName || !around.length ? 1 : ["god", "boss"].includes(e.cat) ? 0.6 : 0.4) ? own : around;
      const a = words.length ? pick(words) : around.length && !byName ? pick(around) : null;
      if (!a) return null;
      if (/^game/.test(asc)) {      // no class: somebody the pick has to do with, and seldom just anybody: TheMillerFearedRaven
        const tied = new Map(bondsOf(e, game).filter(b => b.name).map(b => [companyWord(b.x), b.x]).filter(([w, x]) => w && THEMES.NAMES.has(w.w) && x !== e).map(([w, x]) => [w.w, x]));
        if (tied.size && Math.random() < 0.8) return blend(game, recent, [...tied.keys()], a, asc, e, true, t => tied.get(t));
        if (Math.random() < 0.8) return null;
      }
      if (Math.random() < (activeOf(e) ? 0.3 : 0.2)) { const t = activeTale(game, recent, e, asc); if (t) return t; }
      if (curClass && Math.random() < 0.2) { const t = loreTale(game, recent, a, asc, e); if (t) return t; }
      if (Math.random() < 0.25) { const t = bridgeTale(game, recent, e, a, asc, new Set(around.map(w => w.toLowerCase()))); if (t) return t; }
      const image = Math.random() < 0.4, near = new Set(around.concat(own).map(w => w.toLowerCase()));
      const lore = image && Math.random() < 0.5 ? [...THEMES.ascLore(game, asc).names].filter(w => !isAdjective(w) && !NOT_THING.test(w) && !CLASS_ATTR[w.toLowerCase()]) : [];      // a Witchhunter hunts for the Templars, but the name of another class never gets through
      const list = (lore.length ? lore : image ? p.images : p.titles).filter(t => !near.has(t.toLowerCase()) && !near.has(t.toLowerCase().replace(/s$/, "")));
      if (!list.length) return null;
      if (curClass && Math.random() < 0.6) { const side = classSide(asc, game), n = side.n.filter(t => !near.has(t.toLowerCase())); if (n.length) return blend(game, recent, n, a, asc, e, image, side.src); }
      return blend(game, recent, list, a, asc, e, image);
    }
