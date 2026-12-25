/*
 * Name of Exile - themes and the lore graph.
 *
 * Every entry and word gets themes from STEMS (by word stem), plus any explicit
 * {themes} in the data. Themes are linked to each other in LINKS (Ngamahu is the
 * Karui fire god, the Azmeri walk the Wildwood...), so the generator can prefer
 * parts that share a theme, and, a little less, parts whose themes are linked.
 * WORDS gives each theme its own vocabulary for patterns like "KingInTheAshes".
 * CLASS_THEMES ties classes and ascendancies to their lore.
 * Used by the page and by tools/build-data.mjs.
 */
(function () {
  "use strict";

  const LABELS = {
    // elements and damage
    fire: "Fire", cold: "Cold", lightning: "Lightning", chaos: "Chaos", physical: "Physical",
    holy: "Holy", undead: "Undead", beast: "Beast", blood: "Blood", poison: "Poison", nature: "Nature",
    void: "Void & Atlas", minion: "Minion",
    // peoples and factions
    vaal: "Vaal", karui: "Karui", templar: "Templar & Oriath", eternal: "Eternal Empire",
    maraketh: "Maraketh", ezomyte: "Ezomyte", kalguur: "Kalguurans", azmeri: "Azmeri & Wildwood",
    faridun: "Faridun", trial: "Trials & Ultimatum", pirate: "Pirates & Brine",
    // fantasy concepts
    exile: "Exile", oath: "Oaths & Pacts", ascension: "Ascension", sacrifice: "Sacrifice & Ritual",
    royal: "Kings & Thrones", war: "War", madness: "Madness & Dreams", fate: "Fate & Prophecy",
    night: "Night & Moon", sun: "Sun & Dawn", mist: "Mist & Fog", sea: "Sea & Tide", hunt: "The Hunt",
    wealth: "Wealth & Greed", forge: "Forge & Craft", spirit: "Spirits & Ancestors", time: "Time"
  };

  // Word stems per theme. Each stem must start the word; a stem ending in "$" must match the whole word.
  const STEMS = {
    fire: "fire flame flaming flamm burn ember ash$ ashes$ ashen pyre pyro ignit incinerat blaze blazing scorch sear smould " +
      "smold cinder heat ngamahu xoph inferno infernal molten magma lava kiln volcan combust char$ charred hearth " +
      "fiery flare flaring kindl immolat brimstone blackflame candle torch",
    cold: "frost ice$ icy cold freez frozen glacia arctic winter hail snow chill rime polar frigid brittle boreal " +
      "hoarfrost gelid shiver tul$ frostbit glacier tundra blizzard sleet permafrost",
    lightning: "lightning storm thunder shock spark arc$ arcing static volt galvan electr crackl tempest zap " +
      "humming buzzing conduct charged esh$",
    chaos: "chaos void$ wither despair corrupt malign entrop dark$ darkness shadow decay doom hex$ hexblast " +
      "unholy profane blasphem vile",
    physical: "steel iron$ stone earth quake crush shatter impal rend sunder smash hammer maul axe$ sword blade " +
      "brutal brute armour armor bulwark slam strike cleave warrior titan warbring juggernaut",
    holy: "holy divine sacred bless saint righteous purif zeal faith pious piety radian light$ shining halo celestial " +
      "seraph angel inquisit hierophant absolution penance consecrat sanctif sanct martyr smite glory exalt " +
      "aegis guardian prayer pray",
    undead: "abyss bone skelet zombie lich death dead grave crypt tomb ghost spectr wraith soul necro revenant undying " +
      "corpse mausoleum ghoul reap rot$ rotting cadaver sepulch haunt phantom banshee mortal widow",
    beast: "beast wolf bear$ rhoa ursa hellion vulture crab monkey hyena boar spider scorpion serpent snake bat$ " +
      "goat rat$ rats$ stag panther owl raven fang claw pelt howl alpha wild quadrilla mastodon silverback " +
      "wyvern baboon gorilla chimer arachn viper cobra lynx primal feral bestial predator prey talon maw antler",
    blood: "blood bleed sanguin crimson vein heart flesh vital hemo exsanguin gore carnage butcher " +
      "lacerat cruel",
    poison: "poison toxic venom plague pestil caustic contagion fung spore blight gas$ miasma noxious putrid " +
      "virulen bane$",
    nature: "thorn vine root bramble grove forest wood leaf bloom druid spring$ oak$ tree briar nature verdant " +
      "moss petal garden wilds$ shaman",
    void: "void breach eldritch shaper elder$ sirus maven atlas cosmic star astral " +
      "eater exarch xesht uul chayula tul$ esh$ xoph nameless awaken conqueror memory oblivion",
    minion: "minion summon raise golem legion army horde animate spectre zombie skelet servant thrall host",
    vaal: "vaal atziri doryani utzaal corruption temple aukuna azcapa",
    karui: "karui kaom ngamahu tukohama hinekora ramako tasalio valako arohongui tawhoa rongokurai kitava utula " +
      "kahuturoa tamaka navali",
    templar: "templar oriath dominus avarius innocence theopolis inquisit hierophant purity voll piety blackguard",
    eternal: "eternal sarn chitus izaro veruso lioneye highgate emperor empress draven",
    maraketh: "maraketh deshar sekhema sekhem varashta djinn ruzhan kelari navira keth dune desert vastiri",
    ezomyte: "ezomyr ezomyte clearfell ogham geonor freythorn una$",
    kalguur: "kalguur kingsmarch verisium tujen gwennen rog$ dannig olroth vorana uhtred medved",
    azmeri: "azmeri wildwood viridi saqawal farrul fenumus craiceann ritualist",
    faridun: "faridun afarud jamanra saresh ridan",
    trial: "trial trialmaster ultimatum",
    pirate: "pirate brine buccaneer corsair",
    exile: "exile exiled castaway outcast banish wander wanderer stranger forsaken lost$ wraeclast drift",
    oath: "oath vow pact promise covenant pledge sworn bond$ debt creed tithe bargain",
    ascension: "ascend ascension apothe godhood deif transcend",
    sacrifice: "sacrific offering altar ritual rite$ rites$ tithe cult martyr",
    royal: "king queen crown throne regal emperor empress sovereign court reign prince princess royal majest lord$ " +
      "lady$ duke baron monarch",
    war: "war$ wars$ warlord battle legion conquest siege champion soldier warrior banner march vanguard",
    madness: "mad$ madness insan lunatic frenzy rave delir dream nightmare whisper",
    fate: "fate destiny doom omen prophecy oracle fortune foretold seer portent",
    night: "night moon lunar lunaris dusk twilight eclipse midnight gloom",
    sun: "sun$ suns$ solar solaris dawn day$ noon radiant sunlight morning",
    mist: "mist mists fog haze veil$ shroud",
    sea: "sea$ seas$ tide brine wave ocean salt$ drown kraken coast reef shore harbour harbor",
    hunt: "hunt hunter huntress quarry trap snare stalk tracker",
    wealth: "gold coin wealth treasure greed tink$ merchant hoard riches fortune mirror$",
    forge: "forge smith anvil temper craft hammer$ crucible foundry bellows",
    spirit: "spirit ancestor ancestral totem wisp ghost honoured",
    time: "time$ chrono clock hour$ hourglass epoch moment age$ aeon eon$"
  };

  // How themes connect, as [a, relation, b]. The relation is for reading; the generator treats
  // every link the same way (a linked theme is likelier, less so than a shared one).
  const LINKS = [
    // from the developers' lore posts and the characters' own words
    ["karui", "Templars and Eternals enslaved the Karui", "templar"], ["vaal", "the last Vaal were taken in by the Azmeri", "azmeri"], ["azmeri", "Veruso led the Azmeri to found the Eternal Empire", "eternal"], ["ezomyte", "the Eternals ruled over the Ezomytes", "eternal"], ["wealth", "the Perandus bargained with Prospero", "eternal"], ["azmeri", "the Azmeri prayed to Solaris", "sun"], ["azmeri", "the Azmeri prayed to Lunaris", "night"], ["faridun", "Jamanra was raised from the dead", "undead"], ["karui", "Kitava was chained in Hinekora's dark", "void"], ["pirate", "the Allflame burns beneath the sea", "fire"], ["pirate", "ghosts keep sailing with their crew", "spirit"], ["void", "the Decay sent the Elder", "undead"], ["void", "the Cleansing Fire sent the Exarch", "fire"], ["madness", "the monks and the Keepers follow the Dreamer", "holy"], ["maraketh", "Garukhan rules the desert sky", "war"],
    // gods and their peoples
    ["fire", "Ngamahu, god of flame, is Karui", "karui"], ["undead", "Kitava and Hinekora rule Karui death", "karui"],
    ["sea", "Tasalio is the Karui god of the sea", "karui"], ["spirit", "the Karui honour their ancestors", "karui"],
    ["war", "the Karui are warrior clans", "karui"], ["beast", "Arohongui and Rongokurai are beast gods", "karui"],
    ["void", "the breachlords and the Atlas twist minds", "madness"],
    ["night", "Lunaris is the moon god of the Eternal Empire", "eternal"], ["sun", "Solaris is its sun god", "eternal"],
    ["sun", "the Vaal worshipped the sun", "vaal"],
    // peoples and what they stand for
    ["vaal", "the Vaal were undone by corruption", "chaos"], ["vaal", "Vaal blood sacrifice", "sacrifice"],
    ["vaal", "Atziri's blood rites", "blood"], ["vaal", "Doryani sought godhood", "ascension"],
    ["templar", "the Templars rule Oriath by faith", "holy"], ["templar", "the Templars exiled their enemies", "exile"],
    ["templar", "Dominus and Avarius sat the throne", "royal"], ["templar", "Templar vows", "oath"],
    ["eternal", "the Eternal Empire had emperors", "royal"], ["eternal", "Chitus and his legions", "war"],
    ["eternal", "the Empire fell in a night", "undead"],
    ["maraketh", "the Maraketh cross the desert sun", "sun"], ["maraketh", "Maraketh djinn and their pacts", "oath"],
    ["maraketh", "the Sekhemas trials", "trial"], ["maraketh", "the burning Vastiri", "fire"],
    ["ezomyte", "Ezomyte druids", "nature"], ["ezomyte", "Ezomyte rebels and their wars", "war"],
    ["ezomyte", "Ezomyte blood oaths", "oath"], ["ezomyte", "the Ezomyte dead linger", "undead"],
    ["kalguur", "Kalguur trade in verisium", "wealth"], ["kalguur", "Kalguuran smiths", "forge"],
    ["azmeri", "the Azmeri live in the Wildwood", "nature"], ["azmeri", "the Azmeri bond with beast spirits", "beast"],
    ["azmeri", "Azmeri spirits", "spirit"], ["azmeri", "Azmeri hunters", "hunt"], ["azmeri", "Azmeri rites", "sacrifice"],
    ["faridun", "the Faridun ride to war", "war"], ["faridun", "the Faridun in the desert", "maraketh"],
    ["pirate", "pirates sail the sea", "sea"], ["pirate", "pirates chase treasure", "wealth"],
    ["trial", "trials of chaos", "chaos"], ["trial", "trials for fortune", "wealth"],
    // concepts that go together
    ["exile", "exiles wash up on the coast", "sea"], ["exile", "exiles wander", "mist"],
    ["oath", "kings take oaths", "royal"], ["oath", "blood oaths", "blood"], ["oath", "pacts with the void", "void"],
    ["ascension", "ascension to godhood", "holy"], ["ascension", "the Ascendancy trials", "trial"],
    ["sacrifice", "blood sacrifice", "blood"], ["sacrifice", "martyrs", "holy"],
    ["royal", "kings in their tombs", "undead"], ["royal", "royal wars", "war"],
    ["war", "war is bloody", "blood"], ["war", "war is steel", "physical"],
    ["madness", "madness and chaos", "chaos"], ["madness", "dreams at night", "night"],
    ["fate", "prophecy and the stars", "void"], ["fate", "omens at night", "night"], ["fate", "time and fate", "time"],
    ["night", "cold nights", "cold"], ["night", "the dead walk at night", "undead"], ["night", "shadows", "chaos"],
    ["sun", "the sun burns", "fire"], ["sun", "holy light", "holy"],
    ["mist", "mists at night", "night"], ["mist", "sea mists", "sea"], ["mist", "ghosts in the mist", "undead"],
    ["sea", "storms at sea", "lightning"], ["sea", "cold sea", "cold"],
    ["hunt", "hunting beasts", "beast"], ["hunt", "hunting in the wilds", "nature"],
    ["wealth", "greedy kings", "royal"], ["forge", "fire forges", "fire"], ["forge", "forged steel", "physical"],
    ["spirit", "spirits of the dead", "undead"], ["spirit", "nature spirits", "nature"],
    ["minion", "raised dead", "undead"], ["poison", "rot and poison in the wilds", "nature"],
    ["beast", "beasts of the wilds", "nature"], ["blood", "bloodied beasts", "beast"], ["void", "chaos of the void", "chaos"],
    ["time", "time and the void", "void"]
  ];

  // Each theme's own words, used by patterns that need a fitting noun ("KingInTheAshes", "EmberBride").
  const WORDS = {
    fire: "Fire Ash Ember Cinder Pyre Flame Blaze Brand Smoke Char Kindling Candle Torch Furnace Inferno Spark",
    cold: "Frost Ice Rime Snow Winter Hail Glacier Shiver Sleet Chill",
    lightning: "Storm Thunder Spark Bolt Tempest Static Gale",
    chaos: "Darkness Doom Decay Hex Ruin Rot Malice Dark",
    physical: "Steel Iron Stone Blade Hammer Anvil Shield Axe",
    holy: "Halo Prayer Saint Light Glory Psalm Relic Grace Censer",
    undead: "Bone Grave Crypt Tomb Ghost Shade Wraith Coffin Skull Shroud Dirge",
    beast: "Fang Claw Pelt Howl Antler Talon Hide Maw Pack",
    blood: "Blood Vein Heart Gore Flesh Scar Wound",
    poison: "Venom Plague Spore Blight Rot Bile Toxin Miasma Blister Adder",
    nature: "Thorn Root Grove Briar Moss Bramble Oak Leaf Wildwood Bloom",
    void: "Void Star Dream Silence Oblivion Nothing Cosmos"      /* not Abyss, Breach or Rift: those are leagues of their own */,
    minion: "Thrall Legion Horde Host Servant Revenant Vassal Acolyte Swarm",
    vaal: "Pyramid Altar Sun Sacrifice Temple Idol Obsidian Tribute Jaguar Ziggurat",
    karui: "Ancestor Totem Tattoo Jade Spear Honour Tide Warrior",
    templar: "Inquisitor Sermon Purity Cathedral Penance Zealot Creed Dogma Basilica Heretic",
    eternal: "Emperor Legion Empire Palace Senate Throne Marble Chancellor Decree Regalia",
    maraketh: "Dune Sand Djinn Caravan Oasis Mirage Sekhema Scorpion Sandstorm Akhara",
    ezomyte: "Druid Rebel Oak Stone Clan Barrow Standard Wolf Moor Hearth",
    kalguur: "Verisium Ore Mine Lantern Rune Forge Longship Saga Shipment Verse",
    azmeri: "Spirit Wildwood Antler Grove Rite Totem Wisp Mask",
    faridun: "Rider Spear Banner Dune Outcast Scavenger Vulture Raider Exile",
    trial: "Trial Gauntlet Arena Champion Ordeal Verdict Sentence Labyrinth",
    pirate: "Brine Anchor Rum Cutlass Plank Sail Corsair Kraken Harbour Galleon",
    exile: "Exile Wanderer Shore Wreck Castaway Stranger Drifter Vagrant Nomad Outcast",
    oath: "Oath Vow Pact Debt Promise Bond Creed Tithe",
    ascension: "Throne Crown Godhood Apex Summit Zenith Coronation Pinnacle Altar",
    sacrifice: "Altar Offering Rite Tithe Ritual Knife Martyr Vessel Tribute Blood",
    royal: "King Queen Crown Throne Court Heir Prince Regent",
    war: "Banner Legion Siege March Warhorn Spear Shield",
    madness: "Whisper Dream Nightmare Frenzy Lunacy Delirium Hysteria Fever Mania",
    fate: "Omen Fate Prophecy Doom Fortune Thread Destiny Portent Augury Loom",
    night: "Moon Night Dusk Eclipse Midnight Gloom Starlight Twilight Nocturne Owl",
    sun: "Sun Dawn Noon Daybreak Morning Radiance Corona Solstice Zenith",
    mist: "Mist Fog Haze Veil Shroud Murk Vapour Mirage",
    sea: "Tide Brine Wave Salt Reef Shore Deep",
    hunt: "Quarry Trap Snare Arrow Trophy Tripwire Pitfall Ambush Lure Deadfall",
    wealth: "Gold Coin Hoard Treasure Mirror Tink Fortune Plunder Ingot Bounty",
    forge: "Anvil Forge Hammer Crucible Ingot Smelter Bellows Tongs Slag Ember",
    spirit: "Ancestor Spirit Wisp Totem Echo Phantom Shade Wraith Seance",
    time: "Hour Age Epoch Moment Clock Eternity Aeon Hourglass Relic"
  };

  // Classes and ascendancies (lowercase name) -> the lore they draw on.
  const CLASS_THEMES = {
    // Path of Exile
    scion: "eternal royal", ascendant: "ascension", reliquarian: "wealth holy", luminary: "holy sun",
    marauder: "karui war physical", juggernaut: "physical war", berserker: "blood war", chieftain: "karui fire spirit",
    ranger: "hunt nature", warden: "nature beast hunt", deadeye: "hunt", pathfinder: "nature poison",
    witch: "undead chaos minion", occultist: "chaos void", elementalist: "fire cold lightning", necromancer: "undead minion",
    duelist: "war blood", slayer: "blood", gladiator: "war trial", champion: "war oath",
    templar: "templar holy", inquisitor: "templar holy", hierophant: "templar spirit", guardian: "holy oath",
    shadow: "night poison chaos", assassin: "poison night", trickster: "chaos madness", saboteur: "fire forge",
    // Path of Exile 2
    huntress: "hunt beast", amazon: "hunt azmeri", ritualist: "azmeri sacrifice blood", "spirit walker": "azmeri spirit beast",
    warrior: "war physical", titan: "physical", warbringer: "war spirit karui", "smith of kitava": "forge fire karui",
    mercenary: "war wealth", witchhunter: "templar holy fire", "gemling legionnaire": "war forge", tactician: "war",
    sorceress: "fire cold lightning", stormweaver: "lightning cold", chronomancer: "time fate",
    "disciple of varashta": "maraketh oath",
    infernalist: "fire chaos", "blood mage": "blood sacrifice", lich: "undead", "abyssal lich": "undead void",
    monk: "spirit lightning", invoker: "lightning cold spirit", "acolyte of chayula": "void chaos madness",
    "martial artist": "physical", druid: "nature beast azmeri", oracle: "fate nature", shaman: "nature spirit",
    "master at arms": "war", knight: "oath royal", infiltrator: "night poison"
  };

  /* Lore circles: people, orders, gods and houses that belong together. Any entry named after one of them is close kin to the rest,
     closer than a shared theme such as fire. PEOPLE lists the telling words; HOMES says who belongs where, "game|class". "light" is a suspected or loose tie. */
  const PEOPLE = {
    karui: "Karui Kaom Jade Tukohama Ngamahu Tasalio Valako Ramako Tawhoa Arohongui Rongokurai Hinekora Kitava Utula Akoya Lavianga Ahuana Ikiaho Maata Rakiata Kahuturoa Hyrri Ngakanu Tavakai Makoru Matiki Navali Kanu",
    ezomyte: "Ezomyte Ezomytes Ezomyr Ogham Erian Geonor Una Renly Clearfell Freythorn Rigwald Greatwolf Viridian Caer Thane Megalith",
    azmeri: "Azmeri Azmerian Farrul Fenumus Saqawal Craiceann Wildwood Viridi Oshabi Azak Wisp Ignagduk Delwyn Yeena Greust Lythara",
    maraketh: "Maraketh Sekhema Sekhemas Keth Garukhan Vastiri Asala Djinn Varashta Orbala Ardura Akhara Zarokh Halani Zarka Shambrin Risu Deshar Barya Nasima Deshret Irasha Ruzhan Kelari Navira Balbala Solerai Lundara Khatal Ekbab Oyun Asenath",
    saviour: "Oriana Lumerius Torvian Benedictus Paulius Phanos",
    trarthus: "Trarthus Trarthan Azadi",
    templars: "Templar Oriath Theopolis Dominus Avarius Piety Innocence Venarius Voll Blackguard Maxarius Bannon Vilenta Gravicius Divinia Lycia",
    oriath: "Oriath Theopolis Blackguard",
    perandus: "Perandus Cadiro Prospero Janus",
    nobles: "Eternal Chitus Izaro Highgate Perandus Cadiro",
    dream: "Dreamer Chayula Breach Breachlord Breachlords Xesht Hiveborn Tul Esh Xoph Uulnetol",
    vaal: "Vaal Atziri Doryani Zerphi Xibaqua Quipolatl Xopec Topotante Incursion Atzoatl Utzaal Aggorat Jiquani",
    empire: "Eternal Chitus Izaro Lioneye Marceus Titucius Voll Victario Gemling Dialla Malachai Veruso Ondar Lazhwar",
    kalguur: "Kalguur Kalguuran Kingsmarch Verisium Dannig Rog Gwennen Tujen Olroth Vorana Uhtred Medved Settlers Runesmith",
    faridun: "Faridun Jamanra Afarud Saresh Ridan Rukh Batoor Toryal",
    abyss: "Abyss Abyssal Kurgal Amanamu Ulaman Tecrod",
    atlas: "Elder Shaper Maven Sirus Baran Veritania Drox Exarch Zana Kirac Valdo Uber",
    syndicate: "Syndicate Jun Catarina Aisling Vorici Haku Tora Elreon Cameria Janus Leo Gravicius Rin Guff Korell Riker",
    delve: "Niko Aul Ahuatotli Azurite Sulphite Delve Fossil",
    heist: "Heist Karst Tibbs Tullina Nenet Vinderi Gianna Isla Huck Niles Kurai Faustus Rogue",
    pirates: "Fairgraves Brine Weylam Allflame Lilly Lussi Valerie Vesper Velka Brinerot Sovereign",
    pantheon: "Solaris Lunaris Arakaali Abberath Ryslatha Gruthkul Yugul Shakari Garukhan Ralakesh Tsoagoth Puruna",
    nightmare: "Malachai Shavronne Maligaro Doedre Piety Nightmare Dialla",
    delirium: "Delirium Tangmazu Simulacrum Nightmare Kosis Omniphobia",
    incursion: "Alva Atzoatl Omnitect Incursion Xibaqua Atziri Atmohua Azcapa Cholotl Citaqualotl Estazunti Guatelitzi Hayoxi Jiquani Juatalotli Matatl Paquate Puhuarte Quipolatl Tacati Ticaba Topotante Uromoti Xopec Zalatl Zilquapa Xipocado",
    bestiary: "Einhar Bestiary Menagerie Farrul Fenumus Saqawal Craiceann Farric Fenumal Saqawine Craicic",
    blight: "Cassia Blight Blighted",
    harvest: "Oshabi Harvest Ersi Namharim Janaar",
    legion: "Legion Timeless Hyrri Napuatzi Marceus Aukuna Viper",
    sanctum: "Divinia Lycia Sanctum Varakath Braom Uzar Xenathar",
    ultimatum: "Trialmaster Ultimatum Cenote",
    covens: "Mora Umbra Wickerman Viscera Vendigo",
    necropolis: "Arimor Necropolis Allflame Undertaker",
    coast: "Nessa Tarkleigh Bestel Hillock Brutus Merveil Fairgraves Silenus",
    forest: "Greust Yeena Eramir Helena Alira Kraityn Fidelitas",
    sarn: "Clarissa Hargan Grigor Maramoa Piety Dominus Gravicius Sarn",
    highgate: "Petarus Vanja Tasuni Oyun Dialla Kira Daresso Malachai Voll Highgate",
    watch: "Lilly Weylam Roth Vilenta Irasha Tolman Janus",
    caravan: "Asala Zarka Shambrin Risu Jamanra Halani Sekhema",
    clearfell: "Renly Una Finn Geonor Leitis Clearfell",
    mists: "Ritual Wildwood Nameless Audience Mists"
  };
  const HOMES = {
    "1|marauder": { of: "karui", themes: "karui" }, "1|ranger": { of: "oriath", light: "ezomyte" }, "1|witch": { of: "oriath" },
    "1|duelist": { of: "oriath" }, "1|templar": { of: "templars", themes: "templar" }, "1|shadow": { of: "oriath" }, "1|scion": { of: "oriath nobles", themes: "eternal royal" },
    "2|warrior": { of: "karui ezomyte", themes: "karui ezomyte" }, "2|huntress": { of: "azmeri", themes: "azmeri" }, "2|sorceress": { of: "maraketh", themes: "maraketh" },
    "2|mercenary": { of: "trarthus" }, "2|druid": { of: "ezomyte", themes: "ezomyte", light: "azmeri" }, "2|monk": { of: "dream", themes: "void", light: "vaal" },
    "2|ranger": { of: "ezomyte azmeri", themes: "ezomyte azmeri" }, "2|duelist": { of: "oriath" }, "2|shadow": { of: "oriath perandus" },
    "2|marauder": { of: "karui", themes: "karui" }, "2|templar": { of: "templars", themes: "templar" }      // the PoE2 Witch belongs to the dark arts, not a nation
  };
  /* Ascendancies: their patrons, gods and tools. Chosen, these come before the class's people. "circle" ties one to a circle above. */
  const ASCENDANCIES = {
    ascendant: "Izaro Labyrinth Goddess Emperor Ascendancy", reliquarian: "Relic Reliquary Izaro Treasure", luminary: "Solaris Innocence Light Halo Radiance",
    juggernaut: "Tukohama Kaom Iron Steel", berserker: "Kitava Kaom Rage Fury Blood", chieftain: "Tukohama Ngamahu Valako Hinekora Tawhoa Arohongui Ramako Tasalio Totem",
    warden: "Maji Wildwood Wisp Oak Oath", deadeye: "Arrow Bow Hawk Falcon Barrage", pathfinder: "Venom Viper Flask Toxic Concoction",
    occultist: "Void Hex Malediction Profane Curse", elementalist: "Golem Elemental Storm Shaper", necromancer: "Corpse Bone Zombie Skeleton Grave Catarina",
    slayer: "Headsman Executioner Daresso Blade", gladiator: "Arena Daresso Colosseum Champion", champion: "Banner Daresso Arena Valour",
    inquisitor: "Innocence Avarius Dominus Judgement Piety", hierophant: "Innocence Totem Conviction Templar Arcane", guardian: "Innocence Relic Sentinel Radiant Purity",
    assassin: "Poison Mist Death Knife", "2|assassin": "Prospero Perandus Death Knife", trickster: "Ghost Shade Veil Mirage", saboteur: "Bomb Mine Trap Blast Explosives",
    titan: "Titan Ancestral Giant Stone Mountain Earth Colossus", warbringer: "Ancestral Ancestor Tukohama Totem Warcry Turtle", "smith of kitava": "Kitava Forge Anvil Molten Hammer",
    amazon: "Azmeri Spear Javelin Wildwood", ritualist: "Ritual Sacrifice Offering Effigy Blood Mists Wildwood Tribute", "spirit walker": "Farrul Fenumus Saqawal Craiceann Spirit Stag Owl Bear",
    witchhunter: "Trarthan Templar Zealot Judgement Inquisition Purity", "gemling legionnaire": "Virtue Dialla Gemling Legion Gem", tactician: "Blackguard Banner Siege Cannon",
    stormweaver: "Storm Tempest Lightning Thunder", chronomancer: "Time Temporal Hour Chronicle Sand", "disciple of varashta": "Varashta Djinn Barya Ruzhan Kelari Navira Sekhemas",
    infernalist: "Beidat Hellhound Demon Inferno Pyre", "blood mage": "Blood Sanguine Crimson Gore Vein", lich: "Lich Soul Undead Bone Crypt", "abyssal lich": "Abyss Abyssal Kurgal Amanamu Ulaman Tecrod",
    "martial artist": "Palm Fist Staff Strike", invoker: "Storm Thunder Frost Spirit", "acolyte of chayula": "Chayula Breach Dreamer Xesht Darkness",
    oracle: "Fate Omen Prophecy Vision Moon", shaman: "Greatwolf Bear Wolf Rune Druid", "master at arms": "Arena Theopolis Blade Sword", knight: "Oath Honour Crown Shield Vow",
    infiltrator: "Trap Smoke Perandus Veil"
  };
  /* What each ascendancy answers to, as its people would say it: titles (used with "the") | images, words with its mood | the voices it may borrow lines from.
     The King in the Mists runs the Ritual, so the Ritualist is his. */
  const PATRONS = {
    ritualist: "King Mists Whispers|Ember Pyre Wisp Offering Effigy Sigil Mist Rite Phylactery|The King in the Mists;The Bodach",
    amazon: "Hunt Panther Wildwood|Fang Trail Prey Javelin Brew Harvest Talon Dusk|Huntress;The Mhacha",
    "spirit walker": "Stag Owl Bear Wildwood|Antler Feather Stampede Wisp Hoof Howl Idol|The Mhacha;The Catha;Huntress",
    warden: "Maji Wildwood Oak|Winter Thaw Leaf Root Bloom Harvest Oath Thorn|Ranger;Cedrus;The King in the Mists",
    deadeye: "Hawk Wind Hunt|Gale Feather Arrow Bowstring Volley Horizon Quiver Sniper Talon Bow Hawk|Ranger",
    pathfinder: "Viper Wilds|Venom Elixir Nightshade Toxin Root Vial Thorn Flask Nectar Viper Moss|Ranger;Viper",
    "acolyte of chayula": "Dreamer Dream Hive|Nightmare Slumber Whisper Void Flame Darkness Trance|It That Was Esh;It That Was Tul;Xesht;The Dreamer;Ailith;It That Fled",
    invoker: "Thunder Blizzard Tempest|Squall Frost Echo Grace Bell Silence Snow|Monk",
    "martial artist": "Mountain Stone|Fist Silence Breath Palm Stillness Hollow Bell Kick Stance Staff|Monk",
    chieftain: "Ancestors Sun Flame|Ember Tide Totem Ash Magma Tattoo Roar|Kaom;Ahuana;Ikiaho;Kiloava;Rakiata;Maata;Marauder",
    warbringer: "Ancestors Turtle|Warcry Totem Jade Drum Horn Shell Bellow Warhorn Shout Tusk Ancestor|Warrior;Renly;Tawhanuku;Kahuturoa",
    titan: "Mountain Giants|Stone Boulder Quake Earth Granite Crag Colossus Landslide Monolith Bedrock Giant|Warrior;Renly",
    "smith of kitava": "Forge Anvil Furnace|Ember Coal Slag Molten Iron Cinder Hammer|Cualli Fallen Smith;Utula;Warrior;Rakiata",
    berserker: "Slaughter Feast Fury|Gore Frenzy Rage Scar Blood Hunger Carnage|Kaom;Akoya;Utula;Marauder",
    juggernaut: "Mountain Wall|Iron Stone Bulwark Anvil Steel Titan Boulder Rampart Fortress|Kaom;Marauder;Kahuturoa",
    ascendant: "Goddess Labyrinth Emperor|Throne Crown Maze Izaro Ascent Laurel|Izaro",
    reliquarian: "Relic Vault Emperor|Reliquary Treasure Tomb Gilding Trophy Dust Heirloom Artefact Shrine|Izaro;Kalandra",
    luminary: "Light Sun Crown|Halo Dawn Oath Glory Laurel Gold Blaze|Izaro",
    occultist: "Void Rite|Hex Malice Bloom Wither Curse Gloom Shroud|Witch;Ciara the Curse Weaver;Mora The Coven Queen",
    elementalist: "Storm Flame Winter|Ember Rime Thunder Golem Ruin Prism|Witch;Hesperia the Arcane Tempest",
    necromancer: "Grave Dead Bone|Crypt Marrow Shroud Cairn Corpse Dirge Coffin Zombie Skeleton|Witch;Catarina;Tek Bor Gug the Bonemancer;Mora The Coven Queen",
    slayer: "Headsman Block Arena|Axe Noose Hunger Edge Verdict Blood|Duelist;The Executioner",
    gladiator: "Arena Crowd Sands|Laurel Blood Trident Glory Scar Applause|Duelist;The Swordmaster",
    champion: "Banner Arena Crown|Valour Laurel Steel Glory Standard Duel|Duelist;The Swordmaster",
    inquisitor: "Light Pyre Tribunal|Verdict Zeal Penitence Heresy Scripture Judgement|Venarius",
    hierophant: "Light Faith Altar|Litany Totem Hymn Vigil Relic Incense Psalm|Innocence;Venarius",
    guardian: "Light Relic Crusade|Halo Bastion Vigil Hope Purity Shield Psalm|Innocence;Venarius",
    "1|assassin": "Mist Knife Night|Shade Venom Dagger Whisper Silence Dusk Shadows|Shadow", "2|assassin": "Knife Night Reaper|Shade Venom Coin Whisper Silence Dusk Shadows|Shadow",
    trickster: "Veil Mirage Shade|Ghost Mirror Smoke Soul Illusion Dusk Shadows|Shadow",
    saboteur: "Fuse Blast Void|Powder Spark Ember Trap Smoke Ruin|Shadow",
    infiltrator: "Veil Vault Lock|Smoke Shadows Darkness Mask Key Silence Lantern Cloak Dagger Disguise|Shadow;Karst;Tullina",
    witchhunter: "Pyre Stake Gallows Tribunal|Verdict Mercy Silver Zeal Confession Stake Ash Heretic Gallows Pistol|Mercenary;Bronnach the Manhunter",
    "gemling legionnaire": "Legion Gem Emperor|Virtue Facet Prism Crystal Eagle Shard Jewel Ruby Sapphire Emerald|Mercenary",
    tactician: "Banner Siege Cannon|Powder Trench Volley Smoke March Rampart Mortar Decoy Barrage Flag|Mercenary",
    stormweaver: "Storm Tempest Gale|Thunder Squall Snow Lightning Deluge Rain|Sorceress;Sondar the Stormbinder;Hesperia the Arcane Tempest",
    chronomancer: "Hour Sands Hourglass|Moment Echo Dusk Tide Encore Eternity|Sorceress;Zarokh the Temporal",
    "disciple of varashta": "Djinn Sands Oasis|Mirage Dune Barya Well Star Wind Covenant Desert Caravan Coin|Varashta;Kelari the Tainted Sands;Ruzhan the Blazing Sword;Navira the Last Mirage;Asala the Divine Sekhema",
    infernalist: "Hellhound Inferno Flame|Brimstone Cinder Pact Hell Ember Demon Ash|Witch;Ignatia the Flame-Sworn",
    "blood mage": "Vein Tides Flesh|Blood Crimson Scarlet Gore Heart Wound Sinew|Witch;Zelina Blood Priestess;Zolin Blood Priest",
    lich: "Crypt Grave Phylactery|Bone Soul Shroud Tomb Marrow Frost Eternity|Witch;Kulemak",
    "abyssal lich": "Abyss Depths Lightless|Bone Soul Chasm Tomb Gloom Eye Well Darkness|Witch;Kulemak",
    oracle: "Moon Omen Heartwood|Fate Vision Prophecy Thread Raven Dusk Star Shadows Darkness|Druid;The Raven",
    shaman: "Greatwolf Moon Seasons|Howl Rune Fang Bear Storm Root Pelt|Druid;Rigwald;Una",
    "master at arms": "Arena Crowd Storm|Blade Avalanche Ash Banner Drill Steel|Duelist;The Swordmaster",
    knight: "Crown Oath Banner|Honour Vow Lance Shield Glory Bastion|Duelist;Squire"
  };
  // The same for a class on its own, and for a game when no class is chosen: what they see, use and fight for
  Object.assign(PATRONS, {
    marauder: "Ancestors Axe Tribe|Rage Tattoo Totem Muscle Axe War Ngakanu|Marauder", warrior: "Hammer Clan Mountain Forge|Mace Shield Anvil Warcry Hammer Stone Kin|Warrior",
    duelist: "Arena Crowd Sword|Blade Duel Vanity Glory Blood Sword Applause|Duelist", templar: "Faith Altar Sermon|Prayer Sceptre Psalm Heresy Halo Staff Exile|Templar",
    witch: "Coven Cauldron Dead Raven|Hex Crone Curse Bone Malice Familiar Candle|Witch", shadow: "Knife Night Alley|Dagger Poison Trap Cloak Whisper Smoke Shadow|Shadow",
    ranger: "Forest Hunt Bow|Arrow Hawk Feather Quiver Trail Bow Wilds|Ranger", huntress: "Spear Hunt Panther Wilds|Spear Fang Trail Javelin Prey Talon Harvest|Huntress",
    scion: "Court Gala Throne|Crown Silk Rose Wine Mask Heiress Pearl|Scion", monk: "Temple Bell Dream|Staff Silence Palm Fist Breath Chant Bell|Monk",
    mercenary: "Contract Crossbow Bounty|Bolt Powder Coin Bounty Wage Gold Crossbow|Mercenary", sorceress: "Desert Storm Dunes|Sand Frost Thunder Dune Wand Oasis Star|Sorceress",
    druid: "Bear Forest Greatwolf|Wolf Oak Howl Root Antler Moss Pelt|Druid",
    "game 1": "Atlas Labyrinth Maven Shaper Elder Exarch Syndicate|Oriath Sarn Lioneye Highgate Innocence Sirus Zana Izaro Dominus Piety Atlas Delve|Exile",
    "game 2": "Count Grelwood Ziggurat Djinn Trialmaster Faridun Miller|Ogham Clearfell Keth Utzaal Aggorat Una Renly Geonor Jamanra Asala Grelwood Finn|Exile"
  });
  const patronOf = (asc, game) => {
    const k = String(asc || "").toLowerCase(), v = PATRONS[game + "|" + k] || (Object.prototype.hasOwnProperty.call(PATRONS, k) ? PATRONS[k] : null);
    if (!v) return null;
    const [titles, images, speakers] = v.split("|");
    return { titles: titles.split(" "), images: images.split(" "), speakers: speakers.split(";") };
  };
  // Names of people and places among them: never "the Theopolis". The rest (Breach, Djinn, Ritual) are ordinary nouns
  const PLAIN = new Set(("Karui Ezomyte Ezomytes Azmeri Azmerian Maraketh Vaal Trarthan Templar Kalguuran Faridun Viridian Greatwolf Caer Thane Megalith Wildwood Azak Wisp Sekhema Sekhemas Djinn Akhara Barya " +
    "Blackguard Dreamer Breach Breachlord Breachlords Hiveborn Incursion Eternal Gemling Verisium Settlers Runesmith Abyss Abyssal Elder Shaper Maven Exarch Uber Syndicate Azurite Sulphite Delve Fossil Heist Rogue " +
    "Brine Allflame Nightmare Delirium Simulacrum Ritual Nameless Audience Mists Leo").split(" "));
  const NAMES = new Set(Object.values(PEOPLE).flatMap(v => v.split(" ")).filter(w => !PLAIN.has(w)));
  const CIRCLES = new Map();           // word -> the circles it belongs to, as "@karui"
  for (const [k, v] of Object.entries(PEOPLE)) if (!/^(oriath|nobles)$/.test(k)) for (const w of v.split(" ")) CIRCLES.set(w.toLowerCase(), [...(CIRCLES.get(w.toLowerCase()) || []), "@" + k]);
  const circlesOf = text => [...new Set(String(text).split(/[^A-Za-z]+/).flatMap(w => CIRCLES.get(w.toLowerCase()) || []))];
  const ascLore = (game, asc) => {
    const k = String(asc || "").toLowerCase(), has = x => Object.prototype.hasOwnProperty.call(ASCENDANCIES, x);
    const list = has(game + "|" + k) ? ASCENDANCIES[game + "|" + k] : has(k) ? ASCENDANCIES[k] : "";
    return { names: new Set(list.split(" ").filter(Boolean)), circles: circlesOf(list) };
  };
  /* What a thing does, read from its tags, description and stats: "Channel to spin rapidly" -> spin.
     key: what the text says | things | those who do it | Silly words. Two entries with a concept in common are related. */
  const CONCEPTS = {
    spin: ["spin(?:s|ning)?|cyclones?|whirl\\w*|vortex|tornado(?:es)?", "Spiral Whirl Gyre Vortex Maelstrom Coil Eddy", "Spinner Whirler Dervish Dancer", "SpinToWin Dizzy Beyblade Helicopter Carousel Blender MotionSickness Ballerina"],
    wind: ["winds?|gusts?|tempests?|gales?", "Gale Squall Tempest Zephyr Gust Breeze Cyclone", "Windcaller Stormrider Drifter Falconer", "LeafBlower HairDryer Breezy DeskFan"],
    storm: ["storms?|thunder\\w*", "Tempest Thunder Deluge Stormfront Squall Cloudburst", "Stormcaller Thunderer Stormchaser Tempestborn", "BadWeather Umbrella WeatherMan"],
    channel: ["channel\\w*", "Focus Trance Vigil Patience Torrent Stream", "Channeler Keeper Conduit Ascetic", "FingerCramp HoldingRightClick StuckKey"],
    bow: ["bows?|arrows?|quivers?", "Arrow Bowstring Volley Fletching Quiver Nock", "Archer Fletcher Marksman Bowyer Huntress", "PewPew RobinHood Legolas NoAmmo Cupid"],
    sword: ["swords?|rapiers?|foils?", "Blade Steel Edge Scabbard Hilt Sabre", "Swordsman Fencer Bladesman Duellist", "PointyEnd ButterKnife StabStab"],
    axe: ["axes?|cleav\\w*", "Cleaver Hatchet Edge Timber Splinter Chopper", "Headsman Reaver Woodcutter Butcher", "Lumberjack ChopChop Firewood"],
    mace: ["maces?|hammers?|sledge\\w*", "Hammer Anvil Maul Cudgel Bludgeon Flail", "Smith Crusher Hammerer Breaker", "Bonk BonkStick HammerTime Whackamole"],
    staff: ["staffs?|staves|quarterstaffs?|quarterstaves", "Stave Rod Cane Pillar Crook Scythe", "Staffbearer Pilgrim Walker Shepherd", "WalkingStick BroomHandle PoleDancer"],
    wand: ["wands?", "Rod Focus Sigil Rune Spark", "Wandbearer Spellslinger Conjurer Diviner", "MagicTwig Chopstick GlowStick"],
    dagger: ["daggers?|kniv\\w*|knife|backstab\\w*", "Knife Stiletto Dirk Thorn Shiv Kris", "Cutthroat Backstabber Knifer Assassin", "LetterOpener ButterKnife StabStab"],
    claw: ["claws?|talons?", "Talon Rake Scratch Fang Gash", "Clawer Prowler Ripper Stalker", "NailClipper Manicure CatScratch"],
    spear: ["spears?|javelins?|lances?|impal\\w*", "Lance Pike Javelin Point Harpoon Barb", "Lancer Spearman Impaler Huntress", "PointyStick Shishkebab Toothpick"],
    crossbow: ["crossbows?|ammunition", "Bolt Quarrel Salvo Trigger Barrage", "Arbalist Gunner Loader Sharpshooter", "Reloading OutOfAmmo PewPew"],
    shield: ["shields?|bucklers?|block(?:s|ed|ing)?", "Bulwark Rampart Aegis Wall Buckler Ward", "Defender Shieldbearer Guardian Sentinel", "HidingBehindIt Turtle DoorHolder"],
    totem: ["totems?", "Effigy Idol Carving Fetish Monolith", "Totemist Carver Effigist Shaman", "LawnOrnament GardenGnome LetsItWork AfkFarmer"],
    trap: ["traps?|snares?", "Snare Tripwire Pitfall Noose Cage", "Trapper Snarer Trickster Saboteur", "MouseTrap HomeAlone SteppedInIt"],
    mine: ["mines?", "Fuse Charge Powder Ember Blast", "Miner Detonator Sapper Saboteur", "WatchYourStep BigRedButton KaboomGuy"],
    grenade: ["grenades?|explosives?", "Fuse Shrapnel Powderkeg Shell Canister", "Grenadier Bomber Bombardier Alchemist", "HotPotato Kaboom FireInTheHole"],
    explode: ["explod\\w*|detonat\\w*|explosions?|blasts?|bursts?", "Blast Rupture Detonation Shrapnel Eruption Cataclysm", "Exploder Blaster Demolisher Pyromaniac", "Kaboom FrameDrops ScreenShake"],
    brand: ["brands?", "Sigil Mark Scar Seal Glyph", "Brander Marker Sealer Inquisitor", "TempTattoo PermanentMarker StickyNote"],
    aura: ["auras?|presence|banners?", "Presence Halo Radiance Banner Aegis Beacon", "Bannerman Aurist Herald Standard", "AuraFarming AuraBot EmotionalSupport"],
    curse: ["curses?|cursed|hex(?:es|ed)?|marks?", "Hex Malice Jinx Omen Blight Affliction", "Hexer Cursebearer Jinxer Occultist", "BadLuck JinxedIt CurseWords"],
    warcry: ["warcr(?:y|ies)|shouts?|roars?|exert\\w*", "Roar Bellow Shout Howl Thunder Warhorn", "Bellower Howler Crier Warbringer", "InsideVoice Screaming UseYourWords Karaoke"],
    minion: ["minions?|summon\\w*|raise[sd]?|reviv\\w*", "Horde Legion Servant Host Swarm Thrall", "Summoner Overlord Puppeteer Warden", "DoesNothing UnpaidInterns MiddleManager"],
    corpse: ["corpses?|cadavers?|graves?", "Grave Cairn Carcass Remains Cadaver Husk", "Gravedigger Mortician Undertaker Embalmer", "RecyclingPlan Leftovers SmellsFunny"],
    bone: ["bones?|skeletons?|skeletal|skulls?", "Marrow Ossuary Skull Rib Spine Jaw", "Bonecarver Bonesetter Ossifier Necromancer", "SpookyScary Calcium MilkDrinker"],
    golem: ["golems?", "Clay Statue Colossus Monolith Effigy", "Golemancer Sculptor Shaper Mason", "PetRock RockCollector"],
    companion: ["companions?|beasts?|wolf|wolves|pets?", "Pack Hound Fang Stag Prowl", "Tamer Houndmaster Packleader Falconer", "GoodBoy PetOwner DogWalker"],
    shape: ["shapeshift\\w*|bear|wyvern|werewolf", "Hide Pelt Fang Claw Mane", "Shapeshifter Skinwalker Changeling Druid", "FurryPhase NeedsAShave"],
    plant: ["plants?|vines?|thorns?|roots?|thornskin|briar", "Bramble Root Briar Bloom Vine Moss Nettle", "Gardener Thornbearer Sower Druid", "HousePlant Salad VeganBuild"],
    sand: ["sands?|dunes?|dust", "Dune Dust Mirage Sandstorm Scorpion", "Sandwalker Nomad Dustbringer Pilgrim", "SandInMyBoots BeachDay ItGetsEverywhere"],
    water: ["water|tides?|flood\\w*|tidal", "Tide Surge Undertow Wave Current Depths Brine", "Tidecaller Diver Mariner Drowned", "WetSocks PoolParty SurfsUp"],
    earth: ["earth\\w*|quakes?|boulders?|rocks?|stones?|rolling|fissures?", "Fissure Boulder Tremor Bedrock Quarry Landslide", "Earthshaker Mason Quaker Titan", "RockAndRoll PotholeMaker"],
    slam: ["slams?|slammed|shockwaves?|aftershocks?", "Impact Tremor Shockwave Quake Thunder", "Slammer Crusher Pounder Breaker", "DownstairsNeighbour BigSwingEnergy"],
    leap: ["leaps?|jumps?|jumping", "Vault Descent Bound Pounce Flight", "Leaper Vaulter Jumper Raptor", "LegDay MissedTheJump Parkour"],
    blink: ["blinks?|teleport\\w*|dash(?:es)?|phas(?:e|ing)", "Blink Step Rift Flicker Veil", "Blinker Phasewalker Vanisher Phantom", "BlinkedIntoAWall WhereDidIGo"],
    speed: ["movement speed|attack speed|cast speed|haste|swift\\w*|onslaught|quicksilver", "Haste Momentum Rush Gale Flight Sprint", "Runner Racer Sprinter Courier", "Zoomies GottaGoFast SpeedingTicket"],
    rain: ["rain\\w*|sky|falls? from|meteors?|comets?", "Rain Skyfall Hail Starfall Meteor Deluge", "Rainmaker Skywatcher Stargazer Astrologer", "FallingRocks LookUp"],
    beam: ["beams?|rays?|laser", "Ray Beam Glare Lance Prism", "Beamer Lightbearer Gazer Seer", "LaserPointer SunburnBuild"],
    chain: ["chain(?:s|ing)?|fork(?:s|ing)?|ricochet\\w*", "Link Chain Ricochet Shackle Fetters", "Chainbearer Binder Linker Jailer", "PinballWizard BouncyBall"],
    orb: ["orbs?|spheres?|balls?", "Sphere Globe Orb Pearl Moon", "Orbweaver Orbiter Juggler Seer", "BowlingBall Juggling Marbles"],
    ignite: ["ignit\\w*|burn\\w*", "Cinder Ember Pyre Scorch Flame Kindling", "Igniter Arsonist Kindler Torchbearer", "BurntToast FireHazard SmokeAlarm"],
    freeze: ["freez\\w*|frozen|chill\\w*", "Frostbite Rime Icicle Hoarfrost Glacier Permafrost", "Freezer Icebinder Frostwalker Winterborn", "BrainFreeze Popsicle ColdFeet"],
    shock: ["shock(?:s|ed|ing)?|electrocut\\w*|sparks?", "Jolt Static Surge Spark Arc Voltage", "Shocker Conductor Sparkmaker Stormcaller", "ForkInSocket StaticSocks PowerBill"],
    bleed: ["bleed\\w*|blood\\w*|haemo\\w*", "Wound Scar Haemorrhage Vein Laceration Gore", "Bleeder Bloodletter Butcher Impaler", "Papercut Nosebleed BandAid"],
    poison: ["poison\\w*|venom\\w*|toxic\\w*|wither\\w*", "Venom Toxin Blight Bane Miasma Plague", "Poisoner Venomancer Blighter Alchemist", "FoodPoisoning ExpiredMilk GasStationSushi"],
    crit: ["critical\\w*", "Precision Malice Mortality Ruin Verdict", "Executioner Assassin Slayer Marksman", "NeverCrits BigNumbers"],
    leech: ["leech\\w*", "Hunger Thirst Siphon Fang Feast", "Leecher Drinker Parasite Vampire", "SucksToBeYou MosquitoBuild"],
    rage: ["rage|berserk", "Fury Wrath Frenzy Fervour Bloodlust", "Berserker Rager Fury Gladiator", "AngerIssues RageQuit CapsLock"],
    charge: ["(?:power|frenzy|endurance) charges?", "Frenzy Endurance Surge Fervour Momentum", "Charger Zealot Champion Warrior", "LowBattery PhoneCharger"],
    charm: ["charms?(?! slot)", "Charm Trinket Token Keepsake Amulet Relic Talisman", "Charmer Shaman Collector", "LuckyCharm ThirdTimesTheCharm"],
    flask: ["flasks?|tinctures?", "Flask Elixir Draught Tonic Vial", "Drinker Alchemist Apothecary Brewer", "FlaskPiano HydrationCheck OneMoreSip"],
    mana: ["mana", "Wellspring Mind Font Reservoir Clarity", "Scholar Mindweaver Sage Arcanist", "OutOfMana OOM BlueJuice"],
    stun: ["stun(?:s|ned|ning)?|daze\\w*", "Concussion Daze Impact Tremor Blow Stagger", "Stunner Concusser Brute Pugilist", "SeeingStars Headache"],
    fissile: ["volatile|unstable", "Instability Ruin Rupture Tempest Flux", "Meddler Tinkerer Saboteur Arsonist", "UnstableConnection"],
    clone: ["clones?|mirages?|duplicat\\w*|copies", "Mirage Echo Double Reflection Phantom Twin", "Doppelganger Mimic Impostor Trickster", "EvilTwin CopyPaste BodyDouble"],
    echo: ["repeats?|echo\\w*", "Echo Refrain Encore Chorus Resonance Whisper", "Repeater Echoer Chanter Bard", "SaysItTwice DejaVu"],
    time: ["cooldowns?|temporal\\w*|hourglass", "Hourglass Moment Eon Eternity Relic Epoch", "Timekeeper Chronicler Chronomancer", "LateAgain OnCooldown"],
    soul: ["souls?|spirits?|ghosts?|spectres?", "Wraith Phantom Soul Spirit Shade Essence", "Soulbinder Ghostcaller Medium Exorcist", "BooScary Ghosted HauntedHouse"],
    helmet: ["helmets?|circlets?|crowns?", "Crown Visage Brow Mask Visor Diadem", "Crownbearer Crusader Jester", "BadHairDay HatCollector"],
    boots: ["boots|greaves|slippers", "Stride Footstep Tread Journey Road March", "Wayfarer Strider Pilgrim Nomad", "SockThief ToeStubber"],
    gloves: ["gloves|gauntlets|mitts", "Grasp Fist Grip Knuckle Claw Clutch", "Grasper Pugilist Thief Brawler", "JazzHands ButterFingers"],
    belt: ["belts?|sash", "Buckle Sash Girdle Clasp Strap Chain", "Beltmaker Tanner Champion", "PantsStillOn TightBelt"],
    ring: ["rings?", "Band Circle Signet Loop Seal Vow", "Ringbearer Jeweller Betrothed", "ProposedWithIt MyPrecious"],
    amulet: ["amulets?", "Pendant Locket Choker Medallion Talisman Relic", "Warder Seer Oracle", "NeckAche"],
    talisman: ["talismans?", "Fetish Effigy Fang Antler Pelt", "Shapeshifter Skinwalker Shaman", "NeedsAShave"],      // an amulet in PoE1, the Druid's weapon in PoE2: see talismanIs
    // The mechanics, by the people who run them, so a master draws on their work and the bosses at the end of it
    incursion: ["alva|incursions?|atzoatl|omnitect|architect|medallion|corruption chamber|sacrificial chamber", "Temple Altar Tribute Corruption Sacrifice", "Architect Explorer Cultist", "TimeTourist WrongDoor"],
    delve: ["niko|delves?|azurite|sulphite|aul|ahuatotli", "Darkness Depths Fossil Azurite Cavern", "Delver Miner Wanderer", "OutOfFlares MadNiko"],
    bestiary: ["einhar|bestiary|menagerie|farrul|fenumus|saqawal|craiceann|farric|fenumal|saqawine|craicic", "Net Hunt Menagerie Trophy Capture Beast Cage", "Hunter Beastmaster Trapper Tracker", "BeastWhisperer GreatBeast ZooKeeper"],
    betrayal: ["jun|syndicate|betrayal|catarina|aisling|vorici|haku|tora|elreon|vagan|gravicius|janus|cameria|korell|riker", "Betrayal Dossier Secret Bargain Ledger Oath Conspiracy", "Mastermind Informant Traitor Assassin", "Interrogated BoardMeeting"],
    blight: ["cassia|blights?|blighted", "Ichor Spore Root Oil Bloom Fungus Tendril", "Warden Gardener Anointer Enchantress", "TowerDefence PumpWatcher"],
    harvest: ["oshabi|harvest|ersi|namharim|janaar", "Grove Seed Lifeforce Thorn Bloom Sickle Orchard", "Gardener Reaper Sower Druid", "GreenThumb Farmer"],
    legion: ["timeless|hyrri|napuatzi|marceus|aukuna", "Conquest Monolith Legion Banner War", "Conqueror General Commander", "TimeLoop StuckInTime"],
    heist: ["karst|tibbs|tullina|nenet|vinderi|gianna|isla|niles|huck|kurai|faustus|heists?", "Heist Vault Contract Coin Lockpick Lantern Blueprint", "Rogue Burglar Smuggler Thief", "Alarm NotMyFault"],
    expedition: ["dannig|tujen|gwennen|rog|olroth|vorana|uhtred|medved|expedition", "Rune Relic Voyage Saga Tide", "Runesmith Haggler Voyager", "Haggle Gambler"],
    sanctum: ["divinia|lycia|sanctum|varakath|braom|uzar|xenathar", "Sanctum Relic Affliction Resolve Scourge Honour Pact", "Heretic Saint Herald Pilgrim", "NoResolveLeft DoorTooFar"],
    ultimatum: ["trialmaster|ultimatum", "Wager Trial Ruin Bargain Chaos", "Gambler Champion Challenger", "OneMoreRound DoubleOrNothing"],
    delirium: ["delirium|tangmazu|simulacrum|kosis|omniphobia", "Fog Mirror Nightmare Madness Fear", "Dreamer Trickster Madman", "BadDream MissingFrames"],
    breach: ["ailith|breach|xesht|chayula|tul|esh|xoph", "Hive Splinter Flame Hand Rift", "Hiveborn Watcher Dreamer", "TooManyHands"],
    atlas: ["kirac|zana|valdo|maven|sirus|shaper|elder|envoy", "Atlas Watchstone Memory Star Void", "Cartographer Awakener Watcher", "MapSustain LostAtlas"],
    covens: ["mora|umbra|wickerman|covens?|viscera", "Coven Cauldron Effigy Viscera Fate", "Witch Hag Crone", "Wicker BodyParts"],
    necropolis: ["arimor|undertaker|necropolis", "Coffin Ember Grave Lantern Haunting", "Undertaker Gravedigger Mourner", "Overtime GraveShift"],
    labyrinth: ["izaro|argus|labyrinth", "Labyrinth Trap Key Throne Verdict", "Emperor Challenger Goddess", "LabRunner SpinningBlade"],
    settlers: ["kingsmarch|johan|verisium", "Harbour Ore Voyage Shipment Coin", "Settler Foreman Miner", "WagesDue TownHall"],
    jewel: ["jewels?", "Gem Facet Prism Lustre Crystal Shard", "Gemcutter Jeweller Lapidary", "ShinyRock"]
  };
  const CONCEPT_NOT = { shield: /energy shields?/gi, clone: /per duplicat\w*/gi };      // said to mean something else. No lookbehind: Safari before 16.4 can't read it, and the page would stay empty
  const CONCEPT_KEYS = Object.keys(CONCEPTS), CONCEPT_RULES = CONCEPT_KEYS.map(k => { const re = new RegExp("\\b(?:" + CONCEPTS[k][0] + ")\\b", "i"), not = CONCEPT_NOT[k]; return [k, not ? { test: s => re.test(s.replace(not, "-")) } : re]; });
  const talismanIs = game => (game === "2" ? "shape" : "amulet");
  const conceptsOfText = (text, game) => { const l = CONCEPT_RULES.filter(([, r]) => r.test(text)).map(([k]) => k); return game && l.includes("talisman") && !l.includes(talismanIs(game)) ? l.concat(talismanIs(game)) : l; };
  const conceptWords = k => (CONCEPTS[k] ? CONCEPTS[k].slice(1).map(s => s.split(" ")) : null);
  /* What each class fights with: weapons | attributes | defences. A class's own gear counts about as much as its name. */
  const GEAR = {
    "1|marauder": "Mace Axe|Strength|Armour", "1|ranger": "Bow Bow Quiver|Dexterity|Evasion", "1|witch": "Wand Staff|Intelligence|EnergyShield", "1|duelist": "Sword Axe|Strength Dexterity|Armour Evasion",
    "1|templar": "Sceptre Staff Mace|Strength Intelligence|Armour EnergyShield", "1|shadow": "Dagger Claw|Dexterity Intelligence|Evasion EnergyShield", "1|scion": "Sword Bow|Strength Dexterity Intelligence|Armour Evasion EnergyShield",
    "2|warrior": "Mace|Strength|Armour", "2|ranger": "Bow Bow Quiver|Dexterity|Evasion", "2|huntress": "Spear Spear Buckler|Dexterity|Evasion", "2|witch": "Wand Sceptre|Intelligence|EnergyShield",
    "2|sorceress": "Staff Wand|Intelligence|EnergyShield", "2|monk": "Quarterstaff Staff|Dexterity Intelligence|Evasion EnergyShield", "2|mercenary": "Crossbow|Strength Dexterity|Armour Evasion",
    "2|druid": "Talisman Staff|Strength Intelligence|Armour EnergyShield", "2|duelist": "Sword|Strength Dexterity|Armour Evasion", "2|shadow": "Dagger|Dexterity Intelligence|Evasion EnergyShield",
    "2|marauder": "Axe Mace|Strength|Armour", "2|templar": "Flail Sceptre|Strength Intelligence|Armour EnergyShield"
  };
  const GEAR_WORDS = new Set(Object.values(GEAR).flatMap(v => v.split(/[| ]/)));
  const isGear = name => GEAR_WORDS.has(name.replace(/\s/g, "")) ;
  const gearOf = (game, cls) => (Object.prototype.hasOwnProperty.call(GEAR, game + "|" + cls) ? GEAR[game + "|" + cls].split("|").map(x => x.split(" ")) : null);
  /* Who a class shares a story with. PoE2 says so out loud (the Witch calls Asinia sister, the Warrior avenges his kin on the siren Diamora);
     the rest of PoE2's are people that class alone speaks of or swears by: everybody greets Tavakai, so he is only kin to the Karui. For PoE1 it is read from zones, factions and backstories. sister and kin are its own side, foe is the other. */
  const TIES = {
    "2|witch": { sister: "Asinia Ignagduk", kin: "Beidat Ghorr", foe: "Draven Omniphobia Atziri" }, "2|sorceress": { kin: "Asala Varashta Orbala Zarka Navira Ruzhan Kelari Garukhan Solerai", foe: "Balbala Jamanra Saresh" },
    "2|warrior": { kin: "Renly Una Finn Farrul Makoru Tavakai", foe: "Draven Geonor Oswin" }, "2|huntress": { kin: "Delwyn Dannig Aoife Madox Alva Zarka Solaris Lunaris", foe: "Jamanra Draven Geonor Olroth" },
    "2|druid": { kin: "Aoife Madox Asala Farrow", foe: "Viper Draven Jamanra Olroth" }, "2|monk": { kin: "Ailith Lachlann Alva", foe: "Geonor Ignagduk Kanu Thrax" },
    "2|ranger": { kin: "Dannig Madox Farrul Lachlann", foe: "Draven Craiceann Fenumus Geonor" }, "2|mercenary": { kin: "Azadi Oswald Asala Farrow", foe: "Atziri Zarokh" },
    "2|duelist": { kin: "Ursea Tavakai Renly", foe: "Atziri Napuatzi Thrax Doryani" }, "2|shadow": { kin: "Prospero Cadiro Perandus Asala", foe: "Draven Jamanra Zarokh" },
    "2|marauder": { kin: "Kaom Hinekora Tavakai", foe: "Kitava Geonor" }, "2|templar": { kin: "Innocence", foe: "Kitava" },
    "1|witch": { sister: "Doedre Catarina Merveil", foe: "Piety Shavronne Dominus Malachai" }, "1|marauder": { kin: "Kaom Tukohama Hyrri Rakiata Navali", foe: "Kitava Kuduku Dominus Piety" },
    "1|duelist": { kin: "Daresso", foe: "Gravicius Kraityn Piety Dominus" }, "1|templar": { kin: "Voll Innocence", foe: "Dominus Avarius Piety Lycia" }, "1|ranger": { kin: "Hyrri Maramoa", foe: "Greust Gruthkul Piety" },
    "1|shadow": { foe: "Brutus Piety Dominus Malachai" }, "1|scion": { kin: "Izaro", foe: "Dominus Gravicius Piety Malachai" }
  };
  for (const side of Object.values(TIES)) for (const l of Object.values(side)) for (const n of l.split(" ")) NAMES.add(n);
  // [name, "sister"|"kin"|"foe"] pairs
  const tiesOf = (game, cls) => Object.entries((Object.prototype.hasOwnProperty.call(TIES, game + "|" + cls) && TIES[game + "|" + cls]) || {}).flatMap(([k, v]) => v.split(" ").map(n => [n, k]));

  const homeOf = (game, cls) => {
    const h = Object.prototype.hasOwnProperty.call(HOMES, game + "|" + cls) && HOMES[game + "|" + cls];
    if (!h) return null;
    const words = k => (k || "").split(" ").filter(Boolean).flatMap(p => PEOPLE[p].split(" "));
    return { names: new Set(words(h.of)), light: new Set(words(h.light)), themes: (h.themes || "").split(" ").filter(Boolean).concat(h.of.split(" ").map(p => "@" + p)) };
  };

  // Whether a name is one of these people's: Caer Tarth is Ezomyte, Izaro one of the nobles
  const isOf = (people, w) => (" " + (PEOPLE[people] || "") + " ").includes(" " + w + " ");

  const RULES = Object.entries(STEMS).map(([theme, s]) => [
    theme,
    new RegExp("^(?:" + s.trim().split(/\s+/).map(x => (x.endsWith("$") ? x : x + "\\w*")).join("|").replace(/\$\\w\*/g, "$") + ")$")
  ]);

  // Words that only look like a theme's: a Deadeye is a marksman and a spectrum has colours, neither is undead
  const NOT_THEIRS = { undead: new Set(["deadeye", "deadeyes", "spectrum"]) };
  const cache = new Map();
  function themesOfWord(word) {
    const w = word.toLowerCase().replace(/[^a-z]/g, "");
    if (cache.has(w)) return cache.get(w);
    const out = [];
    for (const [theme, re] of RULES) if (re.test(w) && !(NOT_THEIRS[theme] && NOT_THEIRS[theme].has(w))) out.push(theme);
    cache.set(w, out);
    return out;
  }
  function themesOfText(text) {
    const set = new Set();
    for (const w of String(text).split(/[^A-Za-z]+/)) if (w.length > 2) themesOfWord(w).forEach(t => set.add(t));
    return [...set];
  }

  // theme -> Set of linked themes
  const RELATED = {};
  for (const [a, , b] of LINKS) {
    (RELATED[a] = RELATED[a] || new Set()).add(b);
    (RELATED[b] = RELATED[b] || new Set()).add(a);
  }
  /* Where two ideas meet: what is about both sacrifice and fire is a pyre. A class and a pick with nothing in common are joined through these. */
  const BRIDGES = new Map((
    "azmeri spirit: Owl Wisp Dryad|azmeri hunt: Tracker Falcon Stag|templar war: Crusade Zealot Paladin|holy sun: Halo Dawn Hymn|holy templar: Cathedral Sermon Hymn|blood templar: Martyr Stigmata Inquest|azmeri blood: Offering Heartwood Antler|hunt templar: Witchhunt Stake Inquest|sacrifice spirit: Offering Ancestor Seance|fate spirit: Oracle Raven Medium|spirit time: Ancestor Echo Memory|oath spirit: Covenant Ancestor Vow|maraketh spirit: Djinn Mirage Varashta|madness spirit: Possession Haunting Trance|ascension spirit: Awakening Avatar Seraph|spirit trial: Labyrinth Vigil Ordeal|eternal spirit: Echo Monument Memory|spirit templar: Censer Hymn Vision|madness oath: Obsession Zealot Vow|madness templar: Zealot Heresy Vision|madness night: Nightmare Insomnia Lunatic|madness sacrifice: Cultist Obsession Zealot|azmeri madness: Fogbound Trance Whisper|fate madness: Delusion Gamble Vision|madness time: Obsession Insomnia Paradox|madness trial: Maze Ordeal Obsession|ascension madness: Hubris Vanity Rapture|eternal madness: Chitus Vanity Tyrant|madness maraketh: Mirage Sunstroke Delusion|madness sun: Sunstroke Mirage Fever|forge karui: Ngamahu Greenstone Hammer|fate sacrifice: Destiny Martyr Omen|azmeri fate: Raven Omen Augury|fate oath: Destiny Vow Reckoning|fate maraketh: Mirage Star Djinn|fate trial: Gambit Ordeal Verdict|ascension fate: Destiny Prophecy Star|night poison: Nightshade Dagger Assassin|eternal poison: Chalice Banquet Conspiracy|eternal royal: Chitus Emperor Throne|azmeri royal: Rigwald Stag Diadem|royal templar: Dominus Cathedral Sceptre|sun vaal: Pyramid Calendar Eclipse|" +
    "fire sacrifice: Pyre Immolation Censer Incense|azmeri fire: Wisp Beacon Bonfire|blood fire: Fever Cautery|fire spirit: Wisp Lantern Candle|fire nature: Wildfire Kindling Charcoal|beast fire: Hellhound Drake Phoenix|" +
    "fire hunt: Beacon Campfire Flare|fire war: Siege Powder|fire physical: Forge Furnace Slag Magma|fire undead: Pyre Cremation Wake|chaos fire: Hellfire Brimstone Inferno|fire minion: Hellhound Imp Torchbearer|" +
    "fire void: Eclipse Blackflame Cinder|fire holy: Censer Candle Judgement Seraph|fire templar: Stake Inquisition Censer|fire royal: Beacon Coronation Torch|eternal fire: Beacon Ruin Hearth|fire wealth: Smelter Mint Crucible|" +
    "fire oath: Brand Vigil Hearth|fire trial: Crucible Ordeal Torch|fire night: Lantern Candle Beacon|fire poison: Fume Fever Smog|fate fire: Comet Omen Candle|fate time: Hourglass Prophecy Destiny|" +
    "fire time: Candle Ash Fuse|cold fire: Thaw Steam Mist|fire lightning: Plasma Flare Wildfire|fire madness: Fever Arson Mania|ascension fire: Phoenix Beacon Star|fire maraketh: Djinn Mirage Glass|" +
    "fire forge: Furnace Ember Bellows|fire karui: Magma Volcano Ramako|fire sun: Zenith Solstice Dawn|cold sacrifice: Tribute Shiver Vigil|azmeri cold: Wintertide Frostwood Antler|blood cold: Chill Corpse Pallor|" +
    "cold spirit: Breath Whisper Wisp|cold nature: Icicle Evergreen Hibernation|beast cold: Mammoth Wolf Pelt|cold hunt: Tracks Pelt Snowfall|cold war: Siege Standoff Winter|cold physical: Glacier Avalanche Permafrost Icepick|" +
    "cold undead: Morgue Grave Pallor|chaos cold: Blight Numbness Hoarfrost Gloom|cold minion: Wight Golem Revenant Snowman|cold void: Silence Eclipse Vacuum|cold holy: Penance Vigil Chapel|cold templar: Penance Cloister Vigil|" +
    "cold royal: Exile Diadem Marble|cold eternal: Marble Tomb Monument|cold wealth: Diamond Pearl Silver|cold oath: Vigil Watch Solitude|cold trial: Endurance Ordeal Summit|cold night: Moonlight Midnight Aurora|" +
    "cold poison: Hemlock Nightshade Numbness|cold fate: Omen Stillness Reckoning|cold time: Glacier Fossil Stillness|cold lightning: Blizzard Hailstorm Aurora|cold madness: Shiver Whiteout Delirium|ascension cold: Summit Peak Aurora|" +
    "cold maraketh: Moonrise Oasis Nightfall|cold forge: Quench Steel Temper|cold karui: Tide Depths Valako|cold sun: Thaw Solstice Dawn|lightning sacrifice: Rod Altar Smite|azmeri lightning: Stormcrow Thunderbird Omen|" +
    "blood lightning: Pulse Heartbeat Surge|lightning spirit: Thunderbird Aura Awakening|lightning nature: Monsoon Oak Deluge|beast lightning: Stormcrow Eel Thunderbird|hunt lightning: Arrowstorm Strike Flash|lightning war: Charge Blitz Volley|" +
    "lightning physical: Hammer Anvil Conductor|lightning undead: Reanimation Spark Jolt Awakening|chaos lightning: Tumult Upheaval Cataclysm|lightning minion: Conduit Coil Reanimation Automaton|lightning void: Rift Nebula Static|holy lightning: Judgement Smite Halo|" +
    "lightning templar: Judgement Smite Sceptre|lightning royal: Sceptre Decree Crown|eternal lightning: Decree Obelisk Spire|lightning wealth: Copper Coil Amber|lightning oath: Judgement Vow Decree|lightning trial: Gauntlet Ordeal Gambit|" +
    "lightning night: Thunderhead Flash Nightfall|lightning poison: Sting Venom Nettle|fate lightning: Omen Portent Smite|lightning time: Instant Flash Moment|lightning madness: Frenzy Mania Fit|ascension lightning: Spire Summit Zenith|" +
    "lightning maraketh: Sandstorm Dune Glass|forge lightning: Hammer Sparks Conductor|karui lightning: Valako Tempest Drum|physical sacrifice: Knife Altar Cleaver|azmeri physical: Antler Totem Spear|blood physical: Wound Scar Bruise|" +
    "physical spirit: Totem Bone Statue|nature physical: Boulder Oak Thorn Quarry|beast physical: Horn Tusk Talon|hunt physical: Spear Snare Arrowhead|physical war: Phalanx Rampart Siege|physical undead: Bone Skeleton Ossuary|" +
    "chaos physical: Rust Fracture Ruin|minion physical: Golem Legion Statue|physical void: Obsidian Fracture Meteor|holy physical: Reliquary Aegis Cathedral|physical templar: Mace Bulwark Cathedral|physical royal: Crown Statue Champion|" +
    "eternal physical: Monument Colossus Marble|physical wealth: Gold Vault Ingot|oath physical: Shield Gauntlet Chain|physical trial: Gauntlet Arena Pit|night physical: Dagger Knife Blade Cloak Gargoyle|physical poison: Dagger Barb Needle|" +
    "fate physical: Guillotine Chain Shackle|physical time: Rust Fossil Pendulum|madness physical: Shackle Berserker Frenzy|ascension physical: Mountain Pinnacle Colossus|maraketh physical: Scimitar Monolith Quarry|forge physical: Anvil Ingot Hammer|" +
    "karui physical: Axe Tukohama Cudgel|physical sun: Bronze Gold Monolith Sandstone|sacrifice undead: Cairn Funeral Lamb|azmeri undead: Cairn Ancestor Barrow|blood undead: Vampire Haemorrhage Gore|spirit undead: Phantom Seance Haunting|" +
    "nature undead: Fungus Compost Barrow Yew|beast undead: Vulture Carrion Jackal|hunt undead: Vulture Trophy Carcass|undead war: Battlefield Gravedigger Casualty|chaos undead: Plague Rot Blight|minion undead: Skeleton Zombie Horde|" +
    "undead void: Oblivion Chasm Emptiness|holy undead: Martyr Requiem Resurrection|templar undead: Requiem Crypt Heretic|royal undead: Mausoleum Heir Sarcophagus|eternal undead: Mausoleum Catacomb Ruin|undead wealth: Graverobber Inheritance Tomb|" +
    "oath undead: Widow Pallbearer Legacy|trial undead: Gallows Executioner Judge|night undead: Wake Vigil Nightmare|poison undead: Plague Miasma Coroner|fate undead: Reaper Omen Raven|time undead: Epitaph Dust Hourglass|" +
    "madness undead: Asylum Haunting Dirge|ascension undead: Lich Afterlife Resurrection|maraketh undead: Mummy Sarcophagus Necropolis|forge undead: Coffin Urn Nail|karui undead: Ancestor Tukohama Afterlife|sun undead: Dusk Wake Sunset|" +
    "chaos sacrifice: Corruption Pact Curse|azmeri chaos: Hexwood Curse Omen|blood chaos: Corruption Plague Infection|chaos spirit: Possession Curse Poltergeist|chaos nature: Blight Toadstool Overgrowth|beast chaos: Chimera Rabies Swarm|" +
    "chaos hunt: Stampede Snare Prey|chaos war: Rout Carnage Betrayal Mutiny|chaos minion: Swarm Mutiny Imp|chaos void: Entropy Chasm Oblivion|chaos holy: Heresy Blasphemy Exorcism|chaos templar: Heresy Exorcism Apostate|" +
    "chaos royal: Coup Regicide Usurper|chaos eternal: Downfall Cataclysm Corruption|chaos wealth: Greed Gambit Ransom|chaos oath: Betrayal Perjury Treason|chaos trial: Gauntlet Riot Gambit|chaos night: Nightshade Curse Eclipse|" +
    "chaos poison: Venom Toxin Contagion|chaos fate: Gamble Doom Dice|chaos time: Paradox Decay Entropy|chaos madness: Delirium Mania Hysteria|ascension chaos: Hubris Usurper Downfall|chaos maraketh: Sandstorm Scorpion Locust|" +
    "chaos forge: Rust Slag Dross|chaos karui: Kitava Cannibal Upheaval|chaos sun: Eclipse Sunspot Locust|sacrifice void: Offering Emptiness Pact|azmeri void: Fogbound Whisper Hollow|blood void: Hunger Hollow Emptiness|" +
    "spirit void: Echo Silence Limbo|nature void: Hollow Fungus Sinkhole|beast void: Leviathan Maw Lurker|hunt void: Lurker Lure Maw|void war: Oblivion Attrition Armageddon|minion void: Husk Puppet Herald|" +
    "holy void: Silence Heresy Eclipse|templar void: Heresy Silence Doubt|royal void: Interregnum Abdication Usurper|eternal void: Oblivion Ruin Echo|void wealth: Debt Relic Bargain|oath void: Silence Perjury Bargain|" +
    "trial void: Labyrinth Descent Ordeal|night void: Eclipse Starlight Midnight|poison void: Ichor Miasma Numbness|fate void: Oblivion Cosmos Constellation|time void: Eternity Oblivion Paradox|madness void: Nightmare Whisper Delusion|" +
    "ascension void: Godhood Transcendence Star|maraketh void: Mirage Sinkhole Obsidian|forge void: Meteor Obsidian Slag|karui void: Depths Leviathan Chasm|sun void: Eclipse Corona Supernova|minion sacrifice: Acolyte Cultist Thrall|" +
    "azmeri minion: Familiar Acolyte Totem|blood minion: Thrall Leech Homunculus|minion spirit: Familiar Poltergeist Medium|minion nature: Sapling Swarm Familiar|beast minion: Pack Familiar Hound|hunt minion: Falcon Hound Packmaster|" +
    "minion war: Conscript Recruit Vanguard|holy minion: Acolyte Disciple Seraph|minion templar: Disciple Acolyte Zealot|minion royal: Servant Courtier Retinue Jester|eternal minion: Legionnaire Servant Statue|minion wealth: Hireling Servant Broker|" +
    "minion oath: Squire Vassal Disciple|minion trial: Gladiator Champion Challenger|minion night: Gargoyle Nightwatch Bat|minion poison: Scorpion Spiderling Swarm|fate minion: Puppet Oracle Pawn|minion time: Automaton Clockwork Fossil|" +
    "madness minion: Cultist Puppet Swarm|ascension minion: Herald Disciple Avatar|maraketh minion: Djinn Caravan Scarab|forge minion: Automaton Golem Apprentice|karui minion: Warband Ancestor Totem|minion sun: Herald Acolyte Scarab|" +
    "beast sacrifice: Lamb Ram Scapegoat|azmeri beast: Stag Greatwolf Owl|beast blood: Prey Leech Butcher|beast spirit: Totem Familiar Owl|beast nature: Bear Den Wilderness|beast war: Warhound Destrier Rhoa|" +
    "beast holy: Lamb Dove Shepherd|beast templar: Shepherd Lamb Lion|beast royal: Lion Eagle Falcon|beast eternal: Eagle Chimera Menagerie|beast wealth: Ivory Pelt Menagerie|beast oath: Hound Shepherd Leash|" +
    "beast trial: Arena Bullfight Cage|beast night: Bat Owl Panther|beast poison: Viper Scorpion Spider|beast fate: Raven Magpie Crow|beast time: Fossil Mammoth Tortoise|beast madness: Rabies Howl|" +
    "ascension beast: Griffin Phoenix Eagle|beast maraketh: Rhoa Camel Scorpion|beast forge: Bridle Horseshoe Muzzle|beast karui: Turtle Shark Kraken|beast sun: Scarab Rooster Lion|beast hunt: Prey Trophy Falconer|" +
    "holy sacrifice: Martyr Communion Tithe|azmeri holy: Shrine Blessing Pilgrim|blood holy: Stigmata Martyr Communion|holy spirit: Blessing Seraph Hymn|holy nature: Eden Shrine Lotus|holy hunt: Crusade Pilgrim Shrine|" +
    "holy war: Crusade Paladin Zeal|holy royal: Coronation Anointment Cathedral|eternal holy: Cathedral Reliquary Monument|holy wealth: Tithe Alms Reliquary|holy oath: Vow Covenant Creed|holy trial: Penance Pilgrimage Judgement|" +
    "holy night: Vespers Vigil Candle|holy poison: Chalice Heresy Penance|fate holy: Providence Prophecy Miracle|holy time: Vespers Sabbath Eternity|holy madness: Zeal Fervour Rapture|ascension holy: Saint Apotheosis Halo|" +
    "holy maraketh: Pilgrim Oasis Minaret|forge holy: Bell Chalice Reliquary|holy karui: Ancestor Blessing|sacrifice war: Casualty Tribute Martyr|azmeri war: Warpaint Stag Drum|blood war: Carnage Slaughter Massacre|" +
    "spirit war: Ancestor Valour Drum|nature war: Ambush Thicket Barricade|hunt war: Scout Skirmish Ambush|royal war: Conquest Champion Throne|eternal war: Legion Conquest Triumph|war wealth: Plunder Spoils Mercenary|" +
    "oath war: Allegiance Banner Truce|trial war: Duel Gauntlet Arena|night war: Raid Ambush Assassin|poison war: Sabotage Blowdart Siege|fate war: Gambit Reckoning Omen|time war: Veteran Armistice Attrition|" +
    "madness war: Berserker Frenzy Bloodlust|ascension war: Conqueror Triumph Valour|maraketh war: Akhara Scimitar Raid|forge war: Armoury Cannon Swordsmith|karui war: Warpaint Warcry Tukohama|sun war: Vanguard Dawn Bugle|" +
    "blood sacrifice: Altar Chalice Offering|blood spirit: Ancestor Heartbeat Lineage|blood nature: Harvest Thorn Sap|blood hunt: Quarry Trophy Scent|blood royal: Heir Dynasty Regicide|blood eternal: Lineage Gemling Dynasty|" +
    "blood wealth: Ransom Debt Bounty|blood oath: Pact Covenant Kinship|blood trial: Duel Arena Ordeal|blood night: Vampire Murder Bat|blood poison: Leech Venom Infection|blood fate: Birthright Curse Lineage|" +
    "blood time: Scar Heartbeat Dynasty|blood madness: Bloodlust Frenzy Butcher|ascension blood: Birthright Usurper Heir|blood maraketh: Akhara Scimitar Vendetta|blood forge: Iron Rust Quench|blood karui: Tattoo Kaom Warpaint|" +
    "blood sun: Eclipse Altar Dusk|sacrifice vaal: Altar Obsidian Atziri|azmeri vaal: Curse Exodus Stelae|blood vaal: Atziri Altar Obsidian|spirit vaal: Idol Mask Vessel|nature vaal: Jungle Vine Overgrowth|" +
    "hunt vaal: Jungle Trap Idol|vaal war: Conquest Obsidian Tribute|physical vaal: Construct Pyramid Obsidian|undead vaal: Lich Sarcophagus Vessel|chaos vaal: Corruption Cataclysm Trialmaster|minion vaal: Construct Omnitect Servant|" +
    "vaal void: Cataclysm Vessel Oblivion|holy vaal: Heresy Temple Idol|templar vaal: Heresy Idol Doryani|royal vaal: Atziri Queen Throne|eternal vaal: Downfall Doryani Ruin|vaal wealth: Gold Tribute Idol|" +
    "oath vaal: Tribute Bargain Pact|trial vaal: Trialmaster Ultimatum Temple|night vaal: Eclipse Blackout Jaguar|poison vaal: Dart Serpent Blowgun|fate vaal: Calendar Cataclysm Omen|time vaal: Calendar Incursion Relic|" +
    "fire vaal: Xopec Brazier Core|cold vaal: Obsidian Silence Vault|lightning vaal: Xipocado Soulcore Conduit|madness vaal: Vanity Atziri Hubris|ascension vaal: Pyramid Godhood Hubris|maraketh vaal: Exile Asala Vendetta|" +
    "forge vaal: Soulcore Construct Gold|karui vaal: Idol Tribute Conquest|beast vaal: Serpent Jaguar Quetzal|nature sacrifice: Harvest Lamb Mistletoe|nature spirit: Dryad Grove Wisp|hunt nature: Thicket Trail Snare|" +
    "nature royal: Garden Laurel Rose|eternal nature: Garden Laurel Ruin|nature wealth: Harvest Amber Truffle|nature oath: Druid Evergreen Mistletoe|nature trial: Maze Bramble Hedge|nature night: Nightshade Moth Mandrake Owl|" +
    "nature poison: Nightshade Toadstool Hemlock|fate nature: Clover Seed Raven|nature time: Season Autumn Acorn|madness nature: Mandrake Toadstool Overgrowth|ascension nature: Summit Canopy Sequoia|maraketh nature: Oasis Cactus Palm|" +
    "forge nature: Charcoal Timber Amber|karui nature: Tawhoa Driftwood Canoe|nature sun: Sunflower Spring Blossom|sacrifice sea: Drowning Tribute|azmeri sea: River Wellspring Rain|blood sea: Shark Undertow Leech|" +
    "sea spirit: Siren Tasalio Fog|nature sea: Mangrove Coral River|beast sea: Shark Kraken Leviathan|hunt sea: Harpoon Whaler Net|sea war: Armada Broadside Harpoon|physical sea: Anchor Reef Shipwreck|" +
    "sea undead: Shipwreck Merveil|chaos sea: Maelstrom Whirlpool Mutiny|minion sea: Crew Shoal Merfolk|sea void: Depths Trench Leviathan|holy sea: Baptism Lighthouse Pilgrim|sea templar: Exile Baptism Galleon|" +
    "royal sea: Admiral Armada Pearl|eternal sea: Aqueduct Harbour Lioneye|sea wealth: Pearl Treasure Galleon|oath sea: Anchor Captain Crew|sea trial: Plank Storm Voyage|night sea: Lighthouse Moonlight Siren|" +
    "poison sea: Jellyfish Brine Urchin|fate sea: Compass Voyage Albatross|sea time: Tide Driftwood Voyage|fire sea: Steam Lighthouse Cannon|madness sea: Siren Mutiny Scurvy|ascension sea: Crest Surge|" +
    "maraketh sea: Oasis Mirage Salt|forge sea: Anchor Salt Rivet|karui sea: Canoe Tasalio Tide|night sacrifice: Vigil Eclipse Midnight|azmeri night: Moonlight Owl Lantern|night spirit: Dream Lantern Phantom|" +
    "hunt night: Owl Poacher Prowler|night royal: Masquerade Assassin Velvet|eternal night: Lunaris Dusk Masquerade|night wealth: Thief Burglar Smuggler|night oath: Vigil Watchman Curfew|night trial: Maze Gauntlet Curfew|" +
    "fate night: Constellation Omen Star|night time: Midnight Curfew Hour|ascension night: Moonrise Star Lunaris|maraketh night: Starlight Caravan Campfire|forge night: Lantern Silver Candle|karui night: Hinekora Moonrise Tide|" +
    "sacrifice sun: Solstice Altar Dawn|azmeri sun: Solstice Midsummer Dawn|spirit sun: Dawn Radiance Awakening|hunt sun: Dawn Hawk Horizon|royal sun: Coronation Diadem Zenith|eternal sun: Solaris Zenith Gold|" +
    "sun wealth: Gold Amber Dawn|oath sun: Vigil Dawn Watch|sun trial: Desert Noon Labyrinth|poison sun: Scorpion Fever Sunstroke|fate sun: Horizon Dawn Portent|sun time: Sundial Noon Solstice|" +
    "lightning sun: Flare Corona Heatwave|ascension sun: Zenith Corona|maraketh sun: Desert Oasis Dune|forge sun: Bronze Gold Brazier|karui sun: Ramako Daybreak Horizon|royal sacrifice: Regicide Tribute Abdication|" +
    "royal spirit: Lineage Portrait Ghost|hunt royal: Falconer Trophy Stag|poison royal: Chalice Banquet Assassin|fate royal: Birthright Destiny Prophecy|royal time: Dynasty Reign Heirloom|royal trial: Tournament Joust Usurper|" +
    "ascension royal: Throne Coronation Crown|maraketh royal: Sultan Djinn Caravan|forge royal: Crown Signet Sceptre|karui royal: Chieftain Kaom Totem|madness royal: Tyrant Jester Folly|royal wealth: Treasury Tribute Dowry|" +
    "oath royal: Vassal Decree Knighthood|sacrifice wealth: Tithe Tribute Ransom|azmeri wealth: Barter Amber Trinket|spirit wealth: Heirloom Charm Relic|hunt wealth: Bounty Trophy Poacher|poison wealth: Greed Bribe Elixir|" +
    "templar wealth: Tithe Alms Indulgence|eternal wealth: Treasury Gemling Tax|oath wealth: Contract Debt Dowry|trial wealth: Wager Bounty Prize|fate wealth: Fortune Gamble Jackpot|time wealth: Heirloom Antique Interest|" +
    "madness wealth: Greed Gambler Hoarder|ascension wealth: Crown Jackpot Treasury|maraketh wealth: Bazaar Caravan Merchant|forge wealth: Mint Ingot Jeweller|karui wealth: Greenstone Tribute Pearl|poison sacrifice: Chalice Hemlock Martyr|" +
    "azmeri poison: Mushroom Brew Nettle|poison spirit: Miasma Trance Incense|hunt poison: Blowdart Bait Viper|poison templar: Chalice Inquest Heresy|poison trial: Antidote Gauntlet Dart|oath poison: Betrayal Chalice Perjury|" +
    "fate poison: Hemlock Omen Antidote|poison time: Decay Rot Rust|madness poison: Toadstool Hysteria Fever|ascension poison: Ambrosia Elixir Serpent|maraketh poison: Scorpion Viper Cactus|forge poison: Mercury Rust|" +
    "karui poison: Urchin Barb Jellyfish|forge sacrifice: Crucible Idol Casting|azmeri forge: Charm Lantern Runestone|forge spirit: Bell Urn Runestone|forge hunt: Arrowhead Trap Speartip|forge trial: Crucible Gauntlet Shackle|" +
    "forge oath: Signet Chain Shackle|fate forge: Chain Horseshoe Dice|forge time: Clockwork Heirloom Pendulum|eternal forge: Statue Bronze Monument|ascension forge: Crown Masterwork Halo|forge madness: Shackle Mask Automaton|" +
    "hunt sacrifice: Quarry Trophy Lamb|hunt spirit: Falcon Tracker Totem|hunt oath: Tracker Warden Falconer|hunt trial: Prey Gauntlet Snare|fate hunt: Quarry Raven Tracks|hunt time: Patience Ambush Tracks|" +
    "hunt madness: Obsession Prey Howl|ascension hunt: Trophy Eagle Summit|hunt maraketh: Falconer Mirage Tracker|eternal hunt: Trophy Eagle Amphitheatre|hunt karui: Harpoon Spear Fishhook|karui sacrifice: Tribute Totem Kitava|" +
    "azmeri karui: Totem Ancestor Drum|karui spirit: Ancestor Hinekora Totem|eternal karui: Rebellion Lioneye Conquest|karui templar: Rebellion|karui oath: Tattoo Ancestor|karui trial: Ngakanu Ancestor|" +
    "fate karui: Hinekora Prophecy Tattoo|karui time: Ancestor Lineage Tattoo|karui madness: Kitava Berserker Cannibal|ascension karui: Chieftain Ngakanu Kaom|karui maraketh: Akhara Warband Nomad"
  ).split("|").map(r => { const [k, w] = r.split(": "); return [k, w.split(" ")]; }));
  // What a thing does or is made of, as an idea: bone -> the dead
  const IDEA_OF = Object.fromEntries((
    "corpse:undead minion:minion aura:holy explode:fire freeze:cold brand:fire rain:nature mace:physical crossbow:war curse:chaos echo:spirit wand:spirit spear:hunt bow:hunt channel:spirit spin:lightning dagger:night blight:nature " +
    "blink:void clone:void bleed:blood rage:madness leech:blood charge:lightning bone:undead stun:physical staff:spirit slam:physical axe:physical sword:war grenade:fire claw:beast poison:poison leap:beast wind:lightning beam:holy earth:physical " +
    "warcry:war shock:lightning storm:lightning time:time ignite:fire totem:karui water:sea mana:spirit plant:nature flask:poison charm:azmeri crit:fate soul:spirit shield:war mine:forge trap:hunt golem:minion helmet:royal shape:beast companion:beast " +
    "ring:wealth amulet:wealth talisman:beast jewel:wealth belt:wealth gloves:physical boots:exile speed:hunt legion:war atlas:void covens:sacrifice expedition:kalguur betrayal:night sanctum:holy delirium:madness bestiary:beast breach:void delve:void " +
    "harvest:nature heist:wealth incursion:vaal necropolis:undead ultimatum:trial settlers:sea sand:maraketh labyrinth:trial"
  ).split(" ").map(x => x.split(":")));
  const CIRCLE_IDEA = { karui: "karui", vaal: "vaal", incursion: "vaal", pirates: "sea", maraketh: "maraketh", empire: "eternal", bestiary: "beast", dream: "madness", templars: "templar", nightmare: "madness", necropolis: "undead", azmeri: "azmeri", legion: "war", atlas: "void", abyss: "undead", perandus: "wealth" };
  const ideasOf = list => [...new Set((list || []).map(t => (t[0] === "#" ? IDEA_OF[t.slice(1)] : t[0] === "@" ? CIRCLE_IDEA[t.slice(1)] : t)).filter(Boolean))];
  // Two lists of labels -> the words between them, and whether they already share an idea
  function bridge(a, b) {
    const A = ideasOf(a), B = ideasOf(b), out = [];
    for (const x of A) for (const y of B) if (x !== y) out.push(...(BRIDGES.get([x, y].sort().join(" ")) || []));
    return [...new Set(out)];
  }
  const words = {};
  for (const [t, s] of Object.entries(WORDS)) words[t] = s.split(/\s+/);
  const classThemes = name => (CLASS_THEMES[String(name).toLowerCase().replace(/[@+]/g, "")] || "").split(" ").filter(Boolean);

  // Peoples and factions: the themes worth reading out of flavour text.
  const FACTIONS = ["vaal", "karui", "templar", "eternal", "maraketh", "ezomyte", "kalguur", "azmeri", "faridun",
    "pirate", "trial", "void"];


  /* Words that can stand in for each other in a "Taken? Try" name. Each works in the same spot as the others: all singular nouns, all
     describing words, or all the same form of a verb. After ">" are words that can replace the others but aren't replaced from here. */
  const SYNONYMS = (
    // who: the same people, order or pantheon
    "Esh Tul Xoph Uulnetol Chayula Xesht|Kitava Hinekora Tukohama Ngamahu Tasalio Valako Ramako Tawhoa Arohongui Rongokurai|Kaom Akoya Utula Lavianga Hyrri Rakiata > Tukohama|" +
    "Dominus Avarius Voll Venarius Maxarius Innocence > Piety|Piety > Dominus Malachai Shavronne Doedre|Izaro Chitus Lioneye Marceus Victario Titucius|Atziri Doryani Zerphi Xibaqua Xopec Topotante Jiquani|" +
    "Kurgal Amanamu Ulaman Tecrod|Farrul Fenumus Saqawal Craiceann|Sirus Maven Baran Veritania Drox Zana Kirac Valdo|Solaris Lunaris Arakaali Abberath Ryslatha Gruthkul Yugul Shakari Garukhan Ralakesh Tsoagoth|" +
    "Malachai Shavronne Maligaro Doedre Dialla|Catarina Aisling Vorici Haku Tora Elreon Cameria Janus Gravicius Korell Riker|Karst Tibbs Tullina Nenet Vinderi Gianna Isla Huck Niles Kurai|Dannig Rog Gwennen Tujen|" +
    "Cadiro Prospero|Varashta Ruzhan Kelari Navira Balbala Nasima Orbala|Geonor Una Renly Erian Rigwald|Beidat Ghorr|Oriath Theopolis Sarn Highgate|Clearfell Ogham Freythorn|Utzaal Aggorat Atzoatl|" +
    // things
    "Blood Gore Ichor > Crimson Vein|Blade Sword Edge > Steel Razor Sabre|Dagger Knife Stiletto Dirk > Blade|Shield Bulwark Aegis Rampart|Hammer Mace Maul Cudgel > Anvil|Staff Stave Quarterstaff > Rod|Sceptre Wand Rod > Sigil|Arrow Bolt Volley|" +
    "Bow Longbow > Arrow Quiver|Quiver > Arrow Bow Volley|Spear Lance Pike Javelin|Axe Hatchet Cleaver|Claw Talon Fang|Storm Tempest Gale Squall Maelstrom > Thunder|Lightning Thunder > Storm Spark|Spark Jolt Surge|" +
    "Fire Flame Blaze > Ember Inferno Pyre|Ember Cinder Spark|Pyre Inferno Furnace Blaze|Ash Cinder Soot Dust|Ice Frost Rime Hoarfrost > Winter|Winter Frost > Blizzard|Avalanche Blizzard Landslide|" +
    "Night Midnight Dusk Twilight > Nightfall|Dawn Daybreak Sunrise|Shadow Shade Gloom Umbra|Darkness Gloom Shadow Night|Death Demise Oblivion > Ruin|Doom Ruin Downfall Oblivion Calamity|Grave Tomb Crypt Barrow Sepulchre|" +
    "Bone Skull Marrow|Corpse Carcass Cadaver Carrion Husk|Soul Spirit Ghost Wraith Phantom|Chaos Entropy Havoc Madness > Void|Void Oblivion Chasm|Oath Vow Pact Covenant Promise|Pact Covenant Bargain Oath|" +
    "Crown Diadem Throne|Throne Crown Kingdom|King Emperor Tyrant Sovereign > Lord|Lord Baron Master > King|Queen Empress Matriarch|Knight Paladin Champion Sentinel|Guardian Keeper Sentinel Protector|Warden Keeper Watcher Sentinel|" +
    "Slayer Killer Reaper Executioner|Hunter Stalker Tracker Trapper|Keeper Warden Guardian Custodian|Watcher Sentinel Lookout|War Strife Conflict > Battle Conquest|Battle Skirmish Siege Clash|Conquest Crusade Campaign|March Procession Crusade|" +
    "Legion Army Horde Host Warband|Wolf Hound Lynx Bear Stag|Bear Boar Wolf|Serpent Viper Cobra Asp|Viper Serpent Cobra|Raven Crow Owl Vulture|Hawk Falcon Eagle|Goat Ram Stag|Beast Brute Monster Fiend|Monster Fiend Horror|" +
    "Demon Devil Fiend Hellion|God Deity|Saint Martyr Prophet Apostle|Pilgrim Wanderer Nomad Wayfarer|Zealot Fanatic Crusader|Heart Soul Spirit|Eye Gaze Stare|Hand Fist Grip Palm|Fist Palm Knuckle|Thorn Bramble Briar Nettle|" +
    "Poison Venom Toxin|Venom Poison Toxin|Plague Blight Pestilence Contagion|Blight Plague Rot|Rot Decay Blight|Curse Hex Jinx Malediction|Hunger Thirst Craving Greed|Wrath Rage Fury Ire|Rage Fury Wrath Frenzy|Sorrow Grief Misery Woe|" +
    "Lament Dirge Elegy Requiem|Requiem Dirge Elegy Lament Hymn|Song Hymn Ballad Dirge|Gospel Hymn Psalm Scripture|Penance Atonement Contrition|Pain Agony Torment Suffering|Suffering Agony Torment Misery|Torment Agony Anguish|" +
    "Fear Dread Terror Horror|Hope Faith Mercy Grace|Mercy Grace Clemency|Faith Devotion Zeal Belief|Glory Honour Triumph Renown|Power Might Dominion|Fate Destiny Fortune|Luck Fortune Fate|Dream Vision Nightmare Omen|Vision Dream Omen Prophecy|" +
    "Echo Whisper Murmur Refrain|Voice Whisper Echo|Silence Hush Stillness Quiet|Secret Mystery Riddle|Path Road Trail|Debt Tithe Ransom Toll|Tithe Toll Tribute Debt|Gift Boon Blessing|Sacrifice Offering Tribute|Traitor Betrayer Turncoat Heretic|" +
    "Exile Outcast Castaway Wanderer|Orphan Foundling Outcast|Heir Successor Descendant|Kingdom Empire Realm Dominion|Citadel Fortress Bastion Stronghold|Temple Shrine Cathedral Sanctum|Sanctum Sanctuary Shrine Temple|Sanctuary Haven Refuge|" +
    "Mountain Summit Peak Cliff|Sea Ocean Tide|Tide Wave Surge Undertow|Sun Dawn Daylight|Moon Star Comet|Star Comet Moon|Wind Gale Gust Zephyr|Rain Hail Deluge|Stone Boulder Granite|Iron Steel Bronze|Steel Iron Bronze|Mist Fog Haze Smoke|Smoke Mist Haze|" +
    "Rune Sigil Glyph|Relic Artifact Heirloom|Banner Standard Flag|Chain Shackle Fetter|Totem Effigy Idol|Trap Snare Pitfall|Golem Colossus Statue|Titan Giant Colossus Behemoth|Mirage Illusion Phantom|Kiss Embrace Caress|Dance Waltz Ballet|" +
    "Regret Remorse Guilt Shame|Wound Scar Gash|Pursuit Chase Hunt|Hunt Pursuit Chase|Flight Escape Retreat|Vengeance Revenge Retribution|Splinter Shard Fragment|Scourge Bane Plague|Envoy Herald Emissary|Herald Envoy Harbinger|" +
    "Thrall Servant > Minion|Minion Servant Skeleton|Widow Bride Orphan|Smith Forger Blacksmith|Forge Furnace Anvil|Hour Moment Day|Slumber Sleep Rest|Trial Ordeal Test|Oak Willow Yew Elm|Pelt Hide Fur|Veil Shroud Cloak Mask|" +
    // players' talk
    "Guy Dude Fella Lad|Mom Dad Grandma Uncle Cousin|Dad Mom Grandpa Uncle Cousin|Uncle Cousin Grandpa Neighbour|Cousin Uncle Neighbour|Waifu Husbando|Loot Drops Stash|Stash Wallet Hideout|Hideout Stash Wallet|Portal Waypoint|Client Server Launcher|" +
    "Patch Hotfix Update|Divine Exalt Mirror > Scour|Prefix Suffix Implicit|Suffix Prefix Implicit|Copium Hopium|Sadge Bedge Madge|Pog Poggers Pogchamp|Gem Jewel Flask|Flask Tincture Potion|Accountant Lawyer Plumber Dentist|Skill Talent Aim|" +
    "Regrets Mistakes Excuses|Problems Troubles Excuses|Meetings Taxes Chores|Frames Pixels|" +
    // describing words
    "Broken Shattered Cracked Ruined|Shattered Broken Splintered|Endless Undying Everlasting|Undying Deathless Immortal|Deathless Undying Immortal|Forgotten Forsaken Abandoned > Lost|Forsaken Forgotten Abandoned|Fallen Slain Vanquished|" +
    "Drowned Sunken Submerged|Hollow Empty Vacant|Crimson Scarlet Sanguine Vermilion|Scarlet Crimson Sanguine Vermilion|Sanguine Crimson Scarlet|Red Crimson Scarlet|Black Ebon Onyx|White Pale Ivory|Blue Azure Cobalt|Holy Sacred Hallowed Blessed|" +
    "Unholy Profane Wicked|Profane Unholy Wicked|Cursed Hexed Doomed Damned|Damned Doomed Cursed|Ancient Elder Primeval|Insane Mad Deranged Unhinged|Frozen Glacial Frostbitten|Glacial Frozen Icy|Molten Burning Smouldering Blazing|Ashen Charred Scorched|" +
    "Infernal Hellish Demonic|Silent Quiet Muted Hushed|Primal Feral Savage Wild|Merciless Ruthless Heartless Pitiless|Relentless Restless Tireless|Crownless Throneless Nameless|Unyielding Unbroken Unbowed|Unchained Unbound Unshackled|" +
    "Toxic Venomous Poisonous|Big Huge Massive Giant|Huge Massive Giant Colossal|Massive Huge Giant|Wretched Miserable Pitiful|Withered Decayed Rotten|Corrupted Tainted Defiled|Perfect Flawless Pristine|Risen Reborn Awakened|Ascended Exalted Chosen|" +
    "Chosen Anointed Ascended|Righteous Pious Devout|Final Last|Forbidden Banished Outlawed|Molded Shaped|Bloody Gory Bloodstained|Esteemed Honoured Revered|Unpaid Overworked Underpaid|Retired Former Washed|Professional Certified Licensed|Local Average Typical|" +
    // what they did
    "Died Perished|Killed Slew Ended|Ate Devoured Swallowed|Took Stole Swiped|Forgot Ignored Neglected|Blame Thank Curse|Praise Worship Honour|Trust Believe Obey|Buff Rework Unnerf|Sold Traded Vendored|Traded Sold Vendored|Slammed Annulled Exalted Chaosed|" +
    "Annulled Slammed Chaosed|Chaosed Slammed Annulled|Bricked Ruined Fumbled|Ripped Bricked Fumbled|Nerfed Gutted Reworked|Hates Fears Loathes|Fears Hates Avoids|Loves Adores Worships|Weeps Mourns Grieves|Ruled Reigned|Slept Dozed Napped|Sang Wept Whispered|" +
    "Sings Weeps Whispers|Ruined Bricked Wrecked|Betrayed Abandoned Deceived|Remembered Mourned|Wants Craves Demands|Needs Wants Demands|Stays Remains|Burns Smoulders Ignites|Married Divorced Wed|Overtuned Broken Busted|Overrated Underrated|" +
    "Beware > Fear Dread|Buried Entombed Interred|Deleted Erased Wiped|Baited Tricked Fooled Scammed|Raised Risen|Hid Buried Stashed|Sniffed Licked Tasted|Haunts Stalks Hunts|Refused Rebelled Resisted|Prayed Knelt Wept|" +
    "Waited Slept Watched|Shatter Break Crack|Slamming Smashing Bonking|Slam Smash Bonk|" +
    // attributes, and more things
    "Strength Might Brawn Vigour|Dexterity Finesse Agility Cunning|Intelligence Intellect Wisdom Genius Wit|Evasion Agility Dodging|Armour Plate Mail|Wisdom Insight Cunning|Marches Treks Paths Roads|Traveller Wanderer Nomad|Breach Rift|" +
    "Flesh Skin Meat|Bloom Blossom|Vessel Husk Shell|Child Spawn Heir|Rite Ritual|Ritual Rite Vigil|Earth Soil Clay|Grudge Vendetta Feud|Delirium Madness Delusion|Cry Wail Howl Scream|Panther Lynx Tiger Lion|Life Blood Breath|" +
    "Enjoyer Fan Lover Addict|Frigid Icy Frozen|Good Decent Great|Alright Fine Okay|Naked Shirtless Barefoot|" +
    // where
    "Among Amid|Under Beneath Below|Beneath Under Below|Beyond Past Behind|Without Lacking"
  ).split("|").map(g => { const [all, also] = g.split(" > ").map(x => x.trim().split(" ")); return [all[0], all.slice(1).concat(also || []), all]; });
  // What players shorten: used both ways, StrAmongTheMarches and back
  const SHORTS = ("Strength Str|Dexterity Dex|Intelligence Int|EnergyShield ES|Evasion Eva|Armour AR|Quarterstaff Qstaff|Critical Crit|Resistance Res|Resistances Res|Damage Dmg|Accuracy Acc|Experience Exp|Regeneration Regen|" +
    "Physical Phys|Elemental Ele|Projectile Proj|Projectiles Projs|MovementSpeed MS|AttackSpeed AS|CastSpeed CS|Divines Divs|Divine Div|Labyrinth Lab|Attributes Stats|Character Char|Characters Chars|Inventory Inv|Hideout HO|Headhunter HH|Mageblood MB|" +
    "Multiplier Multi|Reputation Rep|Corruption Corr|Ascendancy Asc|Specialist Spec|Professional Pro|PatchNotes Patch|PathOfBuilding PoB|QualityOfLife QoL|Achievement Cheevo|Achievements Cheevos|Expedition Expo|Simulacrum Simu|Delirium Deli|" +
    "Legendary Lego|Consumables Consums|Reservation Reserv|Penetration Pen|Concentration Conc|Concoction Conc|Totems Tots|Invulnerable Invuln|Invulnerability Invuln|Temporary Temp|Executioner Exec|Abomination Abom|Technically Tech|" +
    "Tabula Tab|Kalandra Kala|Wraeclast Wrae|Hinekora Hine|Doryani Dory|Grandmas Nans|Grandma Nan|Grandpa Gramps|Mercenary Merc|Sorceress Sorc|Warbringer Warb|Stormweaver Storm|Chronomancer Chrono|Trickster Trick|Deadeye Dead")
    .replace(/\|(Legendary Lego|Technically Tech|Totems Tots|Deadeye Dead|Stormweaver Storm|Trickster Trick|Corruption Corr|Consumables Consums|Wraeclast Wrae|PatchNotes Patch|Tabula Tab)(?=\||$)/g, "").split("|").map(x => x.split(" "));
  /* Short forms from games at large: healers and tanks, shooters, old MMOs. A Mixed or Silly name sometimes takes one: DruidResto, NadeOfTheWitch.
     The first word given for a short form is the one it goes back to under "Taken? Try" */
  const SLANG = ("Restoration Resto|Restoring Resto|Restorative Resto|Protection Prot|Protector Prot|Consecration Consec|Consecrated Consec|Desecration Desec|Desecrated Desec|Paladin Pally|Shaman Shammy|Destruction Destro|Destroyer Destro|" +
    "Demolition Demo|Demolisher Demo|Affliction Affli|Retribution Ret|Discipline Disc|Rejuvenation Rejuv|Rejuvenating Rejuv|Regenerating Regen|Immolation Immo|Immolate Immo|Incinerate Incin|Incineration Incin|Eviscerate Evis|Cataclysm Cata|Cataclysmic Cata|" +
    "Vengeance Veng|Invisible Invis|Ultimate Ult|Weapon Wep|Weapons Weps|Enchanted Ench|Potions Pots|Aggression Aggro|Aggressive Aggro|Grenade Nade|Grenades Nades|Vulnerable Vuln|Vulnerability Vuln|Support Supp|Defence Def|" +
    "Necromancer Necro|Necromantic Necro|Necrotic Necro|Acrobatics Acro|Annihilation Anni|Execution Exec|Champion Champ|Artillery Arty|Artifact Arti|Mechanical Mech|Vampire Vamp|Vampiric Vamp|Vampirism Vamp|Crocodile Croc|Barbarian Barb|Sorcerer Sorc|Sorcery Sorc|" +
    "Alchemy Alch|Alchemist Alch|Apocalypse Apoc|Acceleration Accel|Tournament Tourney|Strategy Strat|Skeleton Skelly|Skeletons Skellies|Skeletal Skelly|Obsidian Obby|Amulet Ammy|Mushroom Shroom|Scimitar Scim|Crossbow Xbow|Halberd Hally|Teleportation Tele|" +
    "Scavenger Scav|Berserker Zerker|Berserk Zerk|Mercenaries Mercs|Haemorrhage Hemo|Pyromancer Pyro|Pyromaniac Pyro|Cryomancer Cryo|Ammunition Ammo|Stamina Stam|Vitality Vit|Tactical Tac|Marauder Mara|" +
    "Talisman Tali|Perfect Perf|Gladiator Glad|Gladiators Glads|Champions Champs|Hierophant Hiero|Saboteur Sabo|Inquisitor Inquis|Juggernaut Jugg|Occultist Occy|Invoker Invo|Infernalist Infern|" +
    "Amazon Zon|Catalyst Cata|Fragment Frag|Fragments Frags|Astrolabe Astro|Explosive Explo|Explosion Explo|Volatile Vola|Harbinger Harb|Ultimatum Ulti|Captain Cap|Sergeant Sarge|Professor Prof|" +
    "Doctor Doc|Veteran Vet|Detonation Deto|Magnetic Mag|Automaton Auto|Automation Auto|Ethereal Eth|Crusader Sader|Javelin Jav|Gargoyle Garg|Gargantuan Garg|Tornado Nado|Armageddon Arma|" +
    "Regenerative Regen|Recovery Recov|Amplify Amp|Amplification Amp|Amplified Amp|Obliteration Oblit|Devastation Devas|Devastator Devas|Fortify Fort|Fortress Fort|Reverberation Reverb|" +
    "Scorpion Scorp|Chestplate Chest|Encampment Camp|Apothecary Apoth|Synthesis Synth|Synthesised Synth|Synthete Synth|Metamorph Morph|Metamorphosis Morph|Retaliation Retal|Malevolence Malev|" +
    "Cremation Crem|Desecrate Desec|Consecrate Consec|Reanimated Reanim|Reanimator Reanim|Zombie Zomb|Conflagration Conflag|Combustion Combust|Pyroclast Pyro|Pyroclastic Pyro|Blizzard Blizz|" +
    "Galvanic Galv|Permafrost Perma|Hypothermia Hypo|Exsanguinate Exsang|Exsanguination Exsang|Ambidexterity Ambi|Adrenaline Adren|Endurance Endu|Tranquility Tranq|Tranquillity Tranq|" +
    "Sanctuary Sanc|Sanctified Sanc|Monstrosity Monstro|Electric Elec|Electrocute Elec|Electrocution Elec|Hydrosphere Hydro|Legionnaire Legio|Necropolis Necrop|Catacombs Cata|Suppression Suppress|" +
    "Hallucination Halluc|Rampage Ramp|Sentinel Senti|Ballista Balli|Artificer Arti|Concentrated Conc|Transmutation Transmute|Augmentation Aug|Annulment Annul|Alteration Alt|Chromatic Chrome|" +
    "Contagion Contag|Demolitionist Demo|Demolishing Demo|Thaumaturge Thaum|Thaumaturgist Thaum|Thaumaturgy Thaum|Geomancer Geo|Electromancer Electro|Necromancy Necro|Incantation Incant|" +
    "Incantations Incants|Corrosive Corro|Corrosion Corro|Ricochet Rico|Doppelganger Doppel|Annihilating Anni|Annihilator Anni").split("|").map(x => x.split(" "));
  // The second half of a joined word: Cyclonekissed, Cyclonesworn
  const TAILS = "sworn bound forged kissed touched born|bane doom ruin|walker strider wanderer|caller bringer herald|mancer weaver binder|fang claw thorn|song dirge hymn|ward guard shield|heart soul blood|maw jaw gullet|lord king baron|fist grip hand|shade ghost wraith|spawn child|hewn carved wrought".split("|").map(g => g.split(" "));

  /* What each sort of creature is made of. A crab has pincers and no pelt, a skeleton ribs and no liver. */
  const BODIES = Object.fromEntries((
    "crab:Claw Pincer Shell Carapace Feeler Eyestalk Barnacle Gill Husk|spider:Fang Silk Mandible Carapace Spinneret Feeler Abdomen Husk Eyes Foreleg|insect:Mandible Carapace Antenna Stinger Thorax Feeler Husk Chitin Wing Foreleg|scorpion:Stinger Pincer Tail Carapace Husk|" +
    "bird:Talon Beak Feather Wing Plume Crest Quill Gizzard Wishbone Tailfeather Thigh Foot|rhoa:Beak Talon Feather Horn Crest Hide Skull Gizzard Wishbone Thigh Shin Foot|bat:Wing Fang Ear Claw Fur Snout|wolf:Fang Paw Muzzle Snout Jaw Pelt Tail Hackles Haunch Tongue Shank|bear:Claw Paw Muzzle Pelt Jaw Haunch Hide Fang Thigh Foot|cat:Claw Fang Whisker Paw Mane Tail Pelt Haunch|" +
    "ape:Fist Knuckle Fang Brow Palm Fur Chest Jaw Thigh Foot|rat:Tail Whisker Tooth Snout Paw Fur|boar:Tusk Snout Hoof Bristle Hide Haunch Jowl Shank|goat:Horn Hoof Beard Hide Skull Haunch Shank Knee|bull:Horn Hoof Hide Nostril Skull Haunch Shank Knee|stag:Antler Hoof Pelt Haunch Velvet Hide Shank Knee|elephant:Tusk Trunk Hide Hoof Skull Foot Knee|" +
    "snake:Fang Scale Coil Tongue Tail Skin Venom Hood|reptile:Scale Jaw Tail Tooth Hide Snout Claw|dragon:Wing Scale Fang Claw Tail Jaw Horn Throat Foot Thigh|frog:Tongue Wart Throat Belly Eye Skin Thigh Foot|turtle:Shell Beak Flipper Carapace Neck|squid:Tentacle Beak Sucker Ink Mantle Eye|fish:Fin Gill Scale Jaw Tail Tooth|siren:Scale Fin Gill Voice Tentacle Throat Hair|worm:Maw Coil Slime Gullet Belly|" +
    "skeleton:Rib Skull Jawbone Spine Marrow Femur Knuckle Vertebra Sternum Bone Shin Kneecap|corpse:Entrail Gut Rib Jaw Flesh Tendon Finger Carcass Marrow Lung Foot Shin Thigh|ghost:Veil Breath Voice Hand Eye Shroud|stone:Core Fist Shoulder Slab Heart Knee Foot Thigh|machine:Core Gear Piston Eye Arm|tree:Root Bark Branch Thorn Sap Trunk Heartwood|" +
    "demon:Horn Wing Tail Claw Hoof Tongue Maw Heart Thigh Foot|eldritch:Eye Tentacle Maw Tongue Tooth Gullet|flesh:Maw Gullet Entrail Flesh Tendon Jaw Tooth|hand:Hand Finger Palm Fingernail Knuckle Wrist|giant:Fist Knuckle Toe Heel Jaw Tooth Skull Shoulder Brow Foot Knee Thigh Ankle|vampire:Fang Vein Throat Neck Heart|" +
    "human:Hand Heart Eye Tongue Throat Finger Skull Palm Spine Rib Scar Brow Thigh Foot Knee Shin Ankle|brawler:Fist Knuckle Jaw Shoulder Scar Brow Shin Tooth Knee Thigh Calf Foot|archer:Eye Finger Elbow Heel Shoulder Calf Foot Knee|mage:Finger Tongue Eye Palm Brow Skull|priest:Palm Brow Knee Tongue Throat Lung Foot Shin|thief:Finger Heel Throat Ear Tongue Palm Ankle Foot Toe|noble:Throat Neck Brow Hand Heart Foot Knee"
  ).split("|").map(r => r.split(":")).map(([k, v]) => [k, v.split(" ")]));
  // Which sort something is, by the words of its name; the first that fits
  const BODY_NAMES = ("hand:hands? handfinger|squid:squid kraken octopus jellyfish cephalopod tentacles? kelpie|crab:crabs? lobster sand.spitter crustacean craiceann urchin|scorpion:scorpions? shakari|spider:spiders? arachnid arachnoxia arach tarantula widow fenumus arakaali spinner weaver broodmother|turtle:turtle tortoise|" +
    "insect:beetle fly mantis locust centipede tick insect scarab cicada moth wasp hornet weta roach swarm swarmer larva parasite hive ant scrabbler ryslatha|worm:worms? wyrmling maggot leech burrower tunnelfiend devourer|rhoa:rhoas? rhex|bat:bats?|bird:vulture raven owl crow bird eagle hawk harpy saqawal parrot magpie condor roc gull thunderbird shrike fowl rooster cockerel pheasant shrieker manshrike morrigan garukhan phoenix|" +
    "wolf:wolf wolfhound werewolf hound bloodhound dog hyena jackal fox pitbull mongrel wolves|cat:panther lynx cat tiger lion leopard farrul sabertooth jaguar hellion|bear:bear ursa|ape:monkey baboon ape primate gorilla silverback quadrilla vendigo silverfist|rat:rats? vermin rodent otter|boar:boar warthog pig kunekune sow|stag:stag elk deer moose hart|goat:goat goatman goatmen ram faun abberath|bull:bull ox yak bison minotaur taurus auroch|elephant:mastodon mammoth elephant walrus|" +
    "dragon:wyvern drake dragon wyrm hydra chimera chimeral thornrunner|snake:snake serpent viper cobra naga adder asp python lamia constrictor rattler ophidian slitherer|frog:frog toad croaker hextoad retch|reptile:crocodile lizard basilisk iguana salamander reptile tuatara newt croc|fish:fish spinefish manta shark eel piranha carp angler minnows|siren:siren merveil nymph seawitch|" +
    "vampire:vampire bloodsucker strigoi|skeleton:skeletons? skeletal bones? lich osseodon bonestalker skull skullslinger deadguard ossified|corpse:zombie ghoul revenant corpse cadaver mummy ghast drowned undying shambler remains putrid festering rotting|ghost:ghosts? spectre spirit wraith phantom phantasm geist banshee shade apparition spectral ethereal|" +
    "tree:treant spriggan sapling rootlet bramble wickerman tree root growth|machine:cogwork automaton auto-scout auto-enforcer clockwork synthete apparatus prototype homunculus engine|stone:golem statue construct colossus gargoyle guardian-statue sentinel monolith|demon:demon fiend imp devil daemon beidat ghorr k'tash|eldritch:watcher gazer eye exarch eater elder tul-eye abomination aberration|" +
    "flesh:meatsack miscreation horror monstrosity spawn mass retcher maw clot anatomy hybrid kitava|giant:giant troll ogre goliath brute cyclops titan hulk behemoth gargantuan mauler brutus kuduku|archer:archer bowman sniper marksman arbalist arbalest hunter sharpshooter jaeger ranger poacher deadeye harpooner spearman scout sentry lookout|mage:mage archmage witch hag sorceress necromancer thaumaturge shaman warlock conjuror infernomage lithomancer riftcaster hexer|" +
    "priest:priest priestess bishop cleric zealot acolyte cultist fanatic templar preacher vicar saint sister devotee evangelist inquisitor|thief:thief bandit thug corsair buccaneer rogue assassin smuggler outcast fence cutthroat|brawler:warrior gladiator berserker champion chieftain butcher executioner barbarian cannibal warlord axeman soldier knight guard vanguard warmaster maceman ravager impaler decapitator bladeflesh crusher officer legionnaire swordsman enforcer|human:fisherman anchorman slave villager trawler overseer undertaker excavator matron elite apostle rider worker farmer miner servant worshipper crewman mariner sailor captain labourer attendant|noble:king queen emperor empress lord count countess prince princess duke"
  ).split("|").map(r => { const at = r.indexOf(":"); return [r.slice(0, at), new RegExp("(?:^|[^a-z'])(?:" + r.slice(at + 1).split(" ").join("|") + ")(?![a-z])", "i")]; });
  // Those whose shape is their own: what the game says of them (Kitava's hunger, Doedre's tongue), or how they fight
  const BODY_OF = Object.fromEntries(("Kitava:Maw Tongue Gullet Belly Jaw Fist Heart|Chayula:Eye Finger Heart Hand|Xoph:Blood Heart Hand Finger|Tul:Hand Finger Breath|Esh:Hand Finger Tongue|Uul-Netol:Flesh Fist Hand Finger|Abberath:Horn Hoof Hide Hooves|Arakaali:Fang Silk Mandible Venom Eyes|Gruthkul:Pelt Claw Fang Muzzle|Saqawal:Talon Beak Feather Wing Hide|Craiceann:Carapace Claw Shell Pincer|" +
    "Farrul:Claw Fang Pelt Whisker Paw|Fenumus:Fang Silk Spinneret|Brine King:Claw Fin Scale Barnacle Hand|Garukhan:Wing Feather Eye Voice|Shakari:Stinger Tail Pincer Carapace|Ryslatha:Mandible Wing Thorax Larva Chitin|Doedre:Skin Tongue Finger Eye|Malachai:Heart Flesh Rib Lung Hand|Sirus:Skull Eye Hand Rib|The Shaper:Hand Eye Palm Skull|The Elder:Tentacle Maw Eye Skull|" +
    "The Eater of Worlds:Maw Tentacle Gullet Tongue Tooth|The Searing Exarch:Eye Hand Skull|Innocence:Palm Wing Brow Eye|Sin:Hand Horn Palm Eye|Hinekora:Horn Hair Eye Hand Tongue|Ralakesh:Claw Horn Tusk Brow|Tukohama:Fist Jaw Brow Shoulder|Ngamahu:Fist Tongue Palm Brow|Tasalio:Lung Palm Shoulder|Solaris:Eye Brow Hand|Lunaris:Eye Brow Hand|Lycia:Tongue Throat Hand|" +
    "Atziri:Heart Vein Throat Hand Lips|Izaro:Hand Beard Brow Heart|Piety:Finger Lips Hand|Maligaro:Finger Hand Spine|Shavronne:Finger Hand Brow|Fidelitas:Fang Fist Jaw|Merveil:Voice Hair Tentacle Scale Throat|Geonor:Fang Pelt Claw Muzzle Heart|Ghorr:Tooth Tongue Maw Gullet|Beidat:Hand Eye Tongue Horn|Oshabi:Root Branch Thorn Hand|The Maven:Eye Brain Hand Finger|Zana:Hand Eye|Doryani:Fist Hand Eye Spine|Kaom:Heart Fist Jaw Tooth").split("|").map(r => { const at = r.indexOf(":"); return [r.slice(0, at), r.slice(at + 1).split(" ")]; }));
  // The people you can play, by what they fight with: a Monk's knuckles, a Ritualist's fingers, a Druid's three beasts
  const BODY_CLASS = Object.fromEntries(("marauder:Fist Jaw Brow Shoulder Scar Tooth Thigh Knee Foot|juggernaut:Shoulder Fist Skin Chest Jaw Foot Thigh|berserker:Throat Fist Vein Tooth Jaw Knee|chieftain:Brow Palm Scar Tooth Tongue Foot Thigh|ranger:Eye Finger Heel Elbow Calf Foot Ankle|warden:Eye Palm Breath|deadeye:Eye Finger Elbow|pathfinder:Heel Lung Vein Foot Ankle Calf Sole|witch:Finger Tongue Eye Hair Ankle|occultist:Eye Spine Tongue|elementalist:Palm Finger Brow|necromancer:Rib Skull Marrow Jawbone Spine Femur|" +
    "duelist:Wrist Jaw Scar Shoulder Ear Calf Foot Knee|slayer:Neck Throat Jaw Scar Knee|gladiator:Jaw Tooth Scar Fist Shin Thigh Knee|champion:Chest Jaw Brow Shoulder Foot Knee|templar:Palm Brow Knee Beard Foot|inquisitor:Tongue Eye Knuckle Brow|hierophant:Palm Brow Beard Lips|guardian:Shoulder Chest Palm Knee|shadow:Throat Finger Rib Heel Ankle Foot|assassin:Throat Rib Spine Neck Ankle|trickster:Finger Tongue Heel Ankle Foot|saboteur:Finger Ear Thumb|" +
    "huntress:Eye Shoulder Heel Wrist Scar Thigh Calf Foot Ankle|amazon:Shoulder Eye Thigh Wrist Calf Foot Knee|spirit walker:Breath Antler Eye Hoof Pelt|ritualist:Finger Knuckle Tongue Heart Bone Entrail Rib Toe|warrior:Fist Shoulder Jaw Brow Scar Thigh Foot Knee|titan:Fist Knuckle Heel Shoulder Brow Foot Knee Thigh Ankle|warbringer:Throat Lung Fist Tooth Foot Knee|smith of kitava:Palm Knuckle Fist Brow Shoulder|mercenary:Thumb Eye Jaw Shoulder Scar Knee Foot|tactician:Eye Brow Thumb|witchhunter:Eye Jaw Thumb Throat|gemling legionnaire:Skin Palm Skull Chest Eye|" +
    "druid:Claw Paw Wing Antler Hide Muzzle Scale Beard|oracle:Eye Brow Tongue Antler Palm|shaman:Claw Hide Muzzle Fang Horn Paw Foot|infernalist:Horn Wing Tongue Claw Tail|blood mage:Vein Heart Artery Wrist Lung Throat|lich:Skull Rib Jawbone Marrow Spine Phalanx|abyssal lich:Skull Rib Jawbone Marrow Spine Socket|sorceress:Finger Palm Brow Hair Foot|stormweaver:Finger Palm Hair Wrist|chronomancer:Hand Brow Pulse|disciple of varashta:Palm Lips Breath|" +
    "infiltrator:Throat Finger Heel Rib Ankle Foot|monk:Palm Fist Knuckle Elbow Shin Heel Breath Foot Knee Thigh|martial artist:Fist Knuckle Elbow Shin Heel Foot Knee Thigh Calf|invoker:Palm Breath Brow Fist Foot|acolyte of chayula:Eye Palm Hand Finger|scion:Hand Heart Eye Wrist Foot Ankle|ascendant:Hand Brow Heart|reliquarian:Finger Bone Skull Thumb|luminary:Eye Palm Brow").split("|").map(r => { const at = r.indexOf(":"); return [r.slice(0, at), r.slice(at + 1).split(" ")]; }));
  // Where such a creature lives and what it is up to, so that it is not all limbs
  const LAIRS = Object.fromEntries(("crab:Tide Shore Reef Shoal Lagoon Driftwood Brine Undertow|spider:Web Cocoon Lair Brood Snare Weaver Nest Prey|insect:Hive Swarm Brood Nest Burrow Larva Colony|scorpion:Dune Desert Burrow Ambush Sand Prey|bird:Nest Roost Flock Sky Perch Gale Omen|rhoa:Nest Stampede Flock Marsh Charge Egg|bat:Cave Roost Dusk Colony Night Echo|" +
    "wolf:Pack Hunt Den Prey Moon Trail|bear:Den Cave Hunt Forest Winter Honey|cat:Prey Hunt Ambush Den Jungle Shadow|ape:Troop Jungle Canopy Rampage Cave|rat:Sewer Nest Plague Vermin Gutter Swarm|boar:Mud Charge Forest Wallow Herd|goat:Cliff Herd Ambush Crag Mountain|bull:Herd Charge Stampede Rampage Arena|stag:Forest Herd Glade Hunt Grove|elephant:Herd Tundra Stampede Charge|" +
    "snake:Nest Ambush Pit Venom Charmer Burrow|reptile:Swamp Marsh Ambush River Nest|dragon:Lair Hoard Sky Nest Storm Cliff|frog:Swamp Marsh Pond Bog Croak|turtle:Tide Shore Reef Lagoon|squid:Deep Tide Undertow Trench|fish:River Tide Reef Shoal Hook|siren:Tide Song Reef Shipwreck Lure|worm:Burrow Tunnel Sand Swarm Feast").split("|").map(r => { const at = r.indexOf(":"); return [r.slice(0, at), r.slice(at + 1).split(" ")]; }));
  let bodyKinds = null;
  const BODY_WHO = new Set(["archer", "mage", "priest", "thief", "brawler", "noble", "human"]);
  // The parts of one thing: its own, by its name, by what the game's monster files say it is, else a person's if it has a person's name
  function bodyOf(name, cat) {
    if (cat === "class") return { kind: "class", parts: BODY_CLASS[name.toLowerCase()] || BODIES.human };
    const first = name.split(/,| of the | the /)[0].trim(), own = BODY_OF[first] || BODY_OF[name.replace(/^The /, "")];
    if (own) return { kind: "own", parts: own };
    if (!bodyKinds) { bodyKinds = new Map(); for (const row of ((typeof window !== "undefined" && window.NOE_BODIES) || "").split("|").filter(Boolean)) { const at = row.indexOf(":"); for (const n of row.slice(at + 1).split(",")) bodyKinds.set(n, row.slice(0, at)); } }
    const said = bodyKinds.get(name), hit = BODY_NAMES.find(([, re]) => re.test(name)), sure = hit && /^(?:skeleton|ghost|stone|machine|tree)$/.test(hit[0]), k = said && !sure && !BODY_WHO.has(said) && !(hit && said === "corpse") ? said : hit ? hit[0] : said;      // a skeletal bear is bones first
    if (k) return { kind: k, parts: BODIES[k] };
    return cat === "god" || cat === "boss" && (NAMES.has(first.split(" ")[0]) || name.includes(",") && /^[A-Z][^ ]+$/.test(first)) ? { kind: "human", parts: BODIES.human } : null;
  }
  // Parts only some creatures have: anything else has to do without them
  const BEASTLY = new Set("Fang Claw Pelt Howl Antler Talon Hide Maw Tusk Paw Horn Wing Feather Beak Hound Stag Fur Tail Hoof Muzzle Carapace Stinger Web Venom Prowl".split(" "));

  const api = { bodyOf, LAIRS, BODIES, BEASTLY, bridge, ideasOf, BRIDGES, SYNONYMS, SHORTS, SLANG, TAILS, LABELS, LINKS, RELATED, WORDS: words, FACTIONS, themesOfWord, themesOfText, classThemes, homeOf, isOf, tiesOf, ascLore, patronOf, circlesOf, NAMES, gearOf, isGear, conceptsOfText, talismanIs, conceptWords };
  if (typeof window !== "undefined") window.NOE_THEMES = api;
  if (typeof module !== "undefined") module.exports = api;
})();
