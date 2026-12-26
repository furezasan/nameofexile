  /* ---- the eight one-word shapes. Each takes a finished part, so it knows whether it holds a person, a place or a thing ---- */
  const kindOf = p => {
    const cat = p.src ? p.src.cat : "";
    return cat === "place" ? "place" : cat === "boss" || cat === "god" || (p.pos === "p" && !p.cls) ? "who" : p.cls || p.pos === "c" || cat === "class" ? "folk" : p.pos === "p" ? "who" : cat === "beast" ? "folk" : "thing";
  };
  const ELEMENTAL = /^(fire|cold|lightning|chaos|frost|ice|blood|death|war|sin|steel|life|mana|rage|time|sand|smoke|thunder|flame|darkness|light|void|glass|stone|iron|ash)$/i;
  const bare = w => UNCOUNTED(w) || ELEMENTAL.test(w) || isMany(w);                  // takes no "a" or "the"
  const the = w => (bare(w) ? w : "The" + w), a1 = w => (bare(w) ? w : an("A", w) + w), hers = w => (/s$/i.test(w) ? w : w + "s");
  const WIELDED = /^(shield|buckler|quiver|bow|crossbow|sword|axe|dagger|claw|spear|mace|hammer|staff|quarterstaff|wand|sceptre|flask|totem|talisman|banner|javelin|arrow|arrows|knife|flail)$/;
  function commandName(p) {
    const w = p.w, k = kindOf(p);
    if (k === "who") return pick(["NeverWake", "KneelTo", "PrayTo", "RunFrom", "TrustNot", "SpeakNotOf", "Defy", "Beware", "BurnFor", "HideFrom", "DoNotWake", "BleedFor", "WakeNot", "Forgive", "BuryMeWith", "SingFor"]) + w;
    if (k === "place") return pick(["LeaveMeIn", "NeverReturnTo", "BuryMeIn", "MeetMeIn", "FleeFrom", "RememberMeIn", "BurnDown", "BewareOf", "SpeakNotOf", "WaitForMeIn"]) + (theSpots.has(w.toLowerCase()) ? "The" : "") + w;
    if (k === "folk") return pick([() => "WakeNotThe" + w, () => "FearThe" + w, () => (isMany(w) ? "TrustNo" : "TrustNo") + w, () => "BuryTheLast" + w, () => "SpareNo" + w, () => "FollowThe" + w, () => "CrownThe" + w, () => "BewareThe" + w, () => "PityThe" + w, () => "CageThe" + w, () => "HuntTheLast" + w, () => "RiseLast" + w])();
    const cat = p.src ? p.src.cat : "", lw = w.toLowerCase();
    if (p.gear === true || WIELDED.test(lw)) {
      const own = /shield|buckler|aegis/.test(lw) ? ["Raise", "Lower", "Hold", "Shatter", "HideBehind"] : /bow/.test(lw) ? ["Draw", "Restring", "Break", "Lower", "FearThe|"] : /quiver|flask|phial/.test(lw) ? ["Empty", "Refill", "Shatter", "Drain"]
        : /arrow|bolt|grenade|javelin/.test(lw) ? ["LooseThe|", "Dodge", "Outrun", "Count"] : /sword|axe|blade|dagger|claw|spear|knife|knives/.test(lw) ? ["Sharpen", "Draw", "Sheathe", "Blunt", "Bloody", "KneelToThe|", "Bury", "Reforge"]
          : /staff|wand|sceptre|mace|hammer|totem|talisman|banner/.test(lw) ? ["Raise", "Break", "Lift", "Bless", "Bury", "ObeyThe|", "Splinter"] : null;
      if (own) { const v = pick(own); return v.endsWith("|") ? v.slice(0, -1) + w : v + "The" + w; }
      return pick(["Trust", "Forsake", "Shatter", "Forge", "Test"]) + the(w);         // attributes and defences
    }
    if (cat === "ailment" || cat === "concept") return pick(["Endure", "Survive", "Resist", "Embrace", "Fear", "Outlast", "Spread"]) + w;
    if (cat === "league") return pick(["Enter", "Survive", "Escape", "Remember", "Outlast", "Defy", "Fear", "Endure"]) + (/^(delirium|bestiary|harbinger|sentinel)$/.test(lw) || !/^(abyss|breach|blight|harvest|ritual|necropolis|invasion|delve|legion|crucible|sanctum|incursion|expedition|heist)$/.test(lw) ? "" : "The") + w;
    if (cat === "mechanic") return pick(["Remember", "Forsake", "Trust", "Seek", "Fear"]) + the(w);
    return pick(["Outrun", "Weather", "Fear", "Answer", "Break", "Silence", "Drown", "Endure", "Curse", "Trust", "Seek", "Become", "Forsake", "Survive", "Remember"]) + the(w);
  }
  const PARTNERS = "Ash Ruin Dawn Silence Mercy Dust Night Salt Hunger Glory Grief Thunder Shadow Exile Iron Sorrow".split(" ");
  const OPPOSITES = "Ash Sun|Saint Sinner|Wolf God|Dusk Dawn|Oath Betrayal|King Beggar|Blood Gold|Crown Grave|Sword Prayer|Salt Sky|Silence Thunder|Mercy Ruin|Flesh Stone|Dream Dust|Beast Man|Glory Grief|Martyr Tyrant|Iron Bone|Heaven Hunger|Throne Pyre|Night Fire|Angel Exile|Sin Scripture|Hope Hinekora".split("|").map(x => x.split(" "));
  function betweenLine() {
    let [a, b] = pick(OPPOSITES);
    if (dice() < 0.5) [a, b] = [b, a];
    return pick(["Between" + a + "And" + b, "Between" + a + "And" + b, "Neither" + a + "Nor" + b, "Half" + a + "Half" + b, "More" + a + "Than" + b, "From" + a + "To" + b, a + "Without" + b, "First" + a + "Then" + b, "No" + a + "Without" + b]);
  }
  function betweenName(p) {
    const a = p.w, b = pick(PARTNERS.filter(x => x.toLowerCase() !== a.toLowerCase()));
    return pick(["Between" + a + "And" + b, "Between" + b + "And" + a, "Half" + a + "Half" + b, "Neither" + a + "Nor" + b, "More" + a + "Than" + b, "First" + a + "Then" + b, b + "Without" + a]);
  }
  // The comparison fits the thing: ColderThanShavronne only if there is cold in it
  const THAN = { cold: "Colder Icier", fire: "Hotter Brighter", lightning: "Faster Louder", undead: "Deader Paler", beast: "Wilder Hungrier Hairier", holy: "Holier Purer", sea: "Wetter Deeper Saltier", water: "Wetter Deeper", time: "Older Slower", minion: "Lazier Needier", poison: "Sicker Greener", blood: "Redder Bloodier", dream: "Stranger Weirder", vaal: "Crueler Older" };
  function compareName(p) {
    const own = (p.themes || []).filter(t => Object.prototype.hasOwnProperty.call(THAN, t)).flatMap(t => THAN[t].split(" ")), k = kindOf(p);
    const any = k === "thing" ? (p.src && ["league", "ailment", "concept", "mechanic"].includes(p.src.cat) && !p.gear && !WIELDED.test(p.w.toLowerCase()) ? ["Worse", "Older", "Crueler", "Darker", "Longer"] : ["Sharper", "Louder", "Heavier", "Harder", "Deadlier", "Quicker", "Stronger"]) : k === "place" ? ["Darker", "Older", "Lonelier", "Colder", "Emptier", "Quieter"] : ["Older", "Crueler", "Prouder", "Meaner", "Angrier", "Richer", "Uglier", "Wiser", "Hungrier", "Braver", "Taller"];
    return pick(own.length && dice() < 0.6 ? own : any) + "Than" + (k === "folk" || k === "thing" && BY_TITLE(p.w) ? a1(p.w) : k === "place" ? (theSpots.has(p.w.toLowerCase()) ? "The" : "") + p.w : k === "thing" && !(p.src && ["league", "ailment", "concept"].includes(p.src.cat)) ? a1(p.w) : p.w);
  }
  const DOUBT = "Allegedly Mildly Technically Emotionally Legally Suspiciously Basically Barely Mostly Accidentally Slightly Spiritually Financially Secretly Proudly".split(" ");
  const STATES = "Tanky Corrupted Shocked Cursed Frozen Bleeding Dead Immortal Unkillable Geared Carried Bricked Poisoned Ignited Stunned Exiled Undead Maimed Blinded Divine Resistant Capped".split(" ");
  const doubtLine = () => (dice() < 0.18 ? pick("DefinitelyNotABot DefinitelyNotRMT TotallyNotLost ProbablyFine ProbablyDead AllegedlyExiled MaybeTanky NotEvenTanky AlmostAlive AlmostResCapped TankyOnPaper TankyInTown ImmortalInTown".split(" "))
    : pick(DOUBT) + pick(STATES) + (dice() < 0.2 ? "Exile" : ""));
  function doubtName(p) {
    const w = p.w, k = kindOf(p), noA = k === "who" || k === "place";
    const all = ["Allegedly" + w, "Technically" + w, "Basically" + w, "TotallyNot" + w, "Barely" + w, w + "Allegedly", w + "ButWorse", w + "IGuess", "Mildly" + pick(STATES) + w, "Emotionally" + pick(["Shocked", "Frozen", "Dead", "Stunned"]) + w, "Legally" + pick(["Dead", "Blind", "Exiled"]) + w];
    if (!noA) all.push("DefinitelyNot" + a1(w), "Technically" + a1(w), "SlightlyUsed" + w);
    return pick(all);
  }
  // Where they meet, and who cleans up after them: EzomyteHQ, KaruiClubhouse, KitavaDamageControl
  const PREMISES = "HQ HQ HeadOffice BackOffice Office Hideout Clubhouse Warehouse Classroom BreakRoom Boardroom WaitingRoom Treehouse Basement Canteen MailRoom GroupChat".split(" ");
  const DEPARTMENTS = "PR PRTeam PRStunt PRDisaster DamageControl Payroll Legal LegalTeam Marketing Accounting Reception ITSupport HelpDesk Complaints CrisisTeam PressOffice FanClub SpinDoctor CustomerCare".split(" ");
  function premisesName(p) {
    const w = p.w, k = kindOf(p);
    if (k === "place") return w + pick(DEPARTMENTS.concat("HQ", "HeadOffice", "Clubhouse", "Warehouse"));
    if (k === "who") return dice() < 0.5 ? hers(w) + pick(PREMISES.filter(x => x !== "HQ")) : w + pick(DEPARTMENTS.concat("HQ"));
    return w + pick(dice() < 0.5 ? PREMISES : DEPARTMENTS);
  }
  function businessName(p) {
    const w = p.w, k = kindOf(p);
    if (k === "who") return dice() < 0.2 ? w + "AndSons" : hers(w) + pick("Pizzeria Bakery Carwash LawFirm DaySpa Plumbing PawnShop Daycare Diner Laundromat FoodTruck Barbershop GiftShop FlowerShop PetShop Karaoke".split(" "));
    if (k === "place") return w + pick("Airlines RealEstate Tourism CityCouncil GiftShop BusTour Hostel Airbnb ParkingLot".split(" "));
    if (k === "folk") return w + pick("ForHire Union WorkersUnion WorkersUnion Academy Rentals DaySpa Insurance LawFirm Daycare Recruitment".split(" "));
    return dice() < 0.25 ? pick(["Discount", "SecondHand", "Budget", "Artisanal", "Organic", "OffBrand"]) + w : w + pick("DryCleaning Rentals RepairShop Outlet Insurance Wholesale Depot Catering Consulting Warehouse AndSons DriveThru Megastore Delivery Subscription".split(" "));
  }
  function familyName(p) {
    const w = p.w, k = kindOf(p);
    if (k === "who") return dice() < 0.25 ? pick(["MyUncleIs", "MarriedTo", "RelatedTo", "RaisedBy", "EngagedTo", "MyDadIs", "OwesMoneyTo"]) + w : hers(w) + pick("Nephew ExWife Landlord Cousin StepDad Grandma Babysitter Dentist Godson MotherInLaw TaxiDriver Therapist Neighbour ExHusband Accountant Barber Favourite Understudy".split(" "));
    if (k === "place") return pick(["BornIn", "RaisedIn", "GroundedIn", "MarriedIn", "HomeschooledIn"]) + w;
    return pick(["MarriedTo" + a1(w), "RaisedBy" + (bare(w) ? w : plural(w)), "MyDadIs" + a1(w), "MyExIs" + a1(w), "EngagedTo" + a1(w), w + "RunsInMyFamily", w + "Dad", w + "StepMom", "Grandmas" + w, "MyUncles" + w]);
  }
  const ERROR_LINES = "LootNotFound NoManaFound LootIsUndefined ErrorNoSkillFound InstanceCrashed UnexpectedError FailedToJoin PressAnyKeyToDie UntitledExile ExileExe NameAlreadyTaken PlaceholderName InsertNameHere NoNameFound LoadingPersonality ExileNotResponding SkillIsMissing BuildFailed TaskFailedSucceeded".split(" ");
  function errorName(p) {
    const w = p.w;
    return pick([w + "NotFound", w + "NotFound", "Null" + w, "Untitled" + w, "Undefined" + w, w + "FailedToLoad", "Invalid" + w, "Error" + w + "Missing", w + "NotResponding", w + "HasCrashed", "Missing" + w, "Placeholder" + w, w + "Unavailable", "Corrupt" + w + "File", "Loading" + w]);
  }
  const BLAME_LINES = "ItWasLikeThatAlready IWasTabbedOut MyCatWasPlaying BlameTheServer BlameTheClient BlameTheFilter BlameTheGuide BlameMyDuo ItWasntMe MyMouseSlipped IWasAfk IWasTestingIt NotMyFault BlameTheHotfix MyBrotherWasPlaying SunWasInMyEyes ICanExplain ItWasLag".split(" ");
  function blameName(p) {
    const w = p.w, k = kindOf(p);
    if (k === "who") return pick(["Blame" + w, w + "MadeMeDoIt", "Because" + w + "SaidSo", w + "AteMyHomework", hers(w) + "Fault", w + "StartedIt", w + "Pushed" + "Me", "Not" + hers(w) + "Fault", w + "ToldMeTo"]);
    if (k === "place") return pick(["Blame" + w, "LostMyKeysIn" + w, "LeftMyWalletIn" + w, "ItWasLike" + w]);
    return pick(["Blame" + the(w), "ItWas" + the(w), "Sorry" + "AboutThe" + w, "My" + w + "Slipped", w + "MadeMeDoIt", "IBlame" + the(w), "My" + w + "Lagged", "My" + w + "WasOnCooldown", w + "StartedIt", "SorryMy" + w + "Died"]);
  }
  const an = (a, word) => (vowelSound(word) ? a + "n" : a);
  const isPlural = w => /[^suia]s$/i.test(w);                                      // Gloves, Boots, Resists
  const UNMANY = w => w.length > 5 && /(?:ing|ed|ous|ness|ity|ance|ence|eria)$/.test(w);      // InTheShimmering and InTheTwisted, not InTheTwisteds
  const they = (who, does) => (isMany(who) && !NO_Y.has(who.toLowerCase()) ? does.slice(0, -1) : does);      // WolfHates, WolvesHate
  const UNCOUNTED = wordsThatAre("uncounted");      // a W for armour, not for armours
  function plural(w) {
    if (/^(quarter)?staff$/i.test(w)) return w.slice(0, -2) + "ves";
    if (/child$/i.test(w)) return w + "ren";
    if (/man$/i.test(w) && !/(?:talis|sha|shay|hu|ula|got|tol|sekhe|ro|ger|otto)man$/i.test(w)) return w.slice(0, -2) + "en";      // Bowmen, not Shamen
    if (/tooth$/i.test(w)) return w.slice(0, -4) + "eeth";
    if (/(?:nemes|oas|cris|ax|bas|genes)is$/i.test(w)) return w.slice(0, -2) + "es";      // Oases
    if (/foot$/i.test(w)) return w.slice(0, -4) + (w.slice(-4, -3) === "F" ? "Feet" : "feet");
    if (/[^suia]s$/i.test(w) && !/(ss|ous)$/i.test(w)) return w;                 // already plural: Jewellers
    if (/(wol|el|lea|thie|hal|cal)f$/i.test(w)) return w.slice(0, -1) + "ves";        // Wolves, Thieves
    if (/(kni|li|wi)fe$/i.test(w)) return w.slice(0, -2) + "ves";                // Knives, Lives
    if (/(ech|her|potat|torped)o$/i.test(w)) return w + "es";                       // Echoes, Heroes
    if (/(s|x|ch|sh)$/i.test(w)) return /chaos$/i.test(w) ? w : /(epo|monar|hierar|patriar|matriar|oligar)ch$/i.test(w) ? w + "s" : w + "es";   // Epochs, Monarchs
    if (/[^aeiou]y$/i.test(w)) return w.slice(0, -1) + "ies";
    return w + "s";
  }
  const CURRENCY_SLANG = ["Exalt", "Divine", "Div", "Div", "Chaos", "Annul", "Regal", "Vaal", "Alch", "Chance", "Mirror", "Fossil",
    "Essence", "Omen", "Fracture", "Alt", "Chrome", "Jewellers", "Fusing", "Scour", "Transmute", "Aug", "Artificer"];
  const ITEMS = ["Chest", "Helm", "Gloves", "Boots", "Belt", "Amulet", "Ring", "Bow", "Staff", "Wand", "Sceptre",
    "Shield", "Quiver", "Jewel", "Map", "Waystone", "Flask", "Charm", "Tablet", "Weapon", "Gear", "Build", "Mageblood",
    "Headhunter", "Mirror", "Mtx", "Armourset", "Character", "League"];
  const SILLY = ["Guts", "Glory", "Regrets", "Dreams", "Snacks", "Socks", "Shame", "Brakes", "Brains", "Loot", "Grind",
    "Sanity", "Sleep", "Pants", "Friends", "Rent", "Tears", "Sweat", "Copium", "Hopium", "Memes", "Spine", "Savings"];
  const COUNTS = ["Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Twelve", "Zero", "Hundred"];
  const RATES = ["AnHour", "AMap", "PerMap", "ADay", "PerHour", "AWeek", "PerRun", "ALeague"];

  const NOT_PEOPLE = wordsThatAre("not a person");
  const FOLK = ["Vaal", "Karui", "Maraketh", "Ezomytes", "Eternals", "Templars", "Exiles", "Damned", "Faithful",
    "Brotherhood", "Pack", "Hunt", "Wilds", "Azmeri", "Kalguuran", "Druids", "Sekhemas", "Undying", "Order"];

  // Nouns that read badly at the end of a name / in front of another word.
  const HEAD_BAD = wordsThatAre("not at the end");
  const MOD_OK_LEN = 6;
  const MOD_BAD = wordsThatAre("not at the front");

