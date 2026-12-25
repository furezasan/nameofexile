/*
 * Name of Exile - curated word data.
 *
 * Format, one entry per line under a "# category" header:
 *   <game> <Display Name> [classkey,classkey] {theme,theme} | stat text
 *   ([classes], {themes} and | stat text are optional; themes are listed in js/themes.js)
 *   game: 1 = Path of Exile, 2 = Path of Exile 2, b = both
 *
 * Word markers (stripped from the display name):
 *   @Word  proper name (person, god, place)  -> used in "Kaoms...", "...OfSarn"
 *   ^Word  force adjective
 *   -Word  never use this word in names
 *   A+B    shown as "A B" but used as one word "Ab" (Dodge+Roll -> Dodgeroll)
 * Possessives ("Kaom's") are detected as proper names automatically.
 * A form ending in ~ is a joke spelling: searchable, but only used in Silly names.
 * "# meta" and "# build" lines are general player terms: <game> <kind>: <Name> = <Form>, <Form> | also found by
 *   The forms go into names exactly as written; the kind (thing, bad, mode, doing, who, trait, build) picks the
 *   phrases they fit, see META_PHRASES in js/generator.js. The text after | is searched too.
 * Everything else is guessed as adjective/noun by the generator.
 */

window.NOE_CLASSES = {
  "1": [
    { key: "marauder", name: "Marauder", asc: ["Juggernaut", "Berserker", "Chieftain"] },
    { key: "duelist", name: "Duelist", asc: ["Slayer", "Gladiator", "Champion"] },
    { key: "ranger", name: "Ranger", asc: ["Deadeye", "Warden", "Pathfinder"] },
    { key: "shadow", name: "Shadow", asc: ["Assassin", "Saboteur", "Trickster"] },
    { key: "witch", name: "Witch", asc: ["Necromancer", "Elementalist", "Occultist"] },
    { key: "templar", name: "Templar", asc: ["Inquisitor", "Hierophant", "Guardian"] },
    { key: "scion", name: "Scion", asc: ["Ascendant"] }
  ],
  "2": [
    { key: "warrior", name: "Warrior", asc: ["Titan", "Warbringer", "Smith of @Kitava"] },
    { key: "ranger", name: "Ranger", asc: ["Deadeye", "Pathfinder"] },
    { key: "huntress", name: "Huntress", asc: ["Amazon", "Ritualist"] },
    { key: "mercenary", name: "Mercenary", asc: ["Witchhunter", "Gemling Legionnaire", "Tactician"] },
    { key: "sorceress", name: "Sorceress", asc: ["Stormweaver", "Chronomancer", "Disciple of @Varashta"] },
    { key: "witch", name: "Witch", asc: ["Infernalist", "Blood Mage", "Lich"] },
    { key: "monk", name: "Monk", asc: ["Invoker", "Acolyte of @Chayula"] },
    { key: "druid", name: "Druid", asc: ["Oracle", "Shaman"] }
  ]
};

window.NOE_CATEGORIES = {
  skill: "Skill",
  unique: "Unique",
  viscera: "Viscera",
  base: "Item Base",
  mechitem: "League Item",
  card: "Divination Card",
  socket: "Rune & Tattoo",
  currency: "Currency",
  league: "League",
  expansion: "Expansion",
  boss: "Boss & NPC",
  monster: "Monster",
  ailment: "Ailment & Curse",
  concept: "Concept",
  keystone: "Keystone",
  god: "God & Pantheon",
  place: "Place",
  quest: "Quest",
  class: "Class",
  mechanic: "Mechanic",
  beast: "Beast",
  meta: "Game Term",
  build: "Build",
  own: "Your word",
  prefix: "Item Prefix",
  suffix: "Item Suffix",
  mtx: "MTX Set",
  quote: "Quote",
  support: "Support Gem",
  notable: "Passive",
  writing: "Letter & Journal"
};

/* What some of them are, where the list they are in says too little: Unholy Might is no debuff and a Breachlord no god.
   The names stay in their lists, so older links still find them. */
window.NOE_KINDS = "mechanic:Stat=Fishing Line Strength,Fishing Pool Consumption,Fishing Range,Quantity of Fish Caught,Rarity of Fish Caught,Size of Fish Caught,Fish Bite Sensitivity,Reeling Stability,Reeling Speed,Fish School Size,Krillson Affection,Tasalio's Ire,Molten One Confusion,Life on Block,Block Recovery,Stun Chance,Weapon Swap Speed,Deflect Effect,Magnitude,Presence Radius,Average Hit,Damaging Ailment,Non-Damaging Ailment,Leech,Maximum Life,Maximum Mana,Life Regeneration,Mana Regeneration,Life Recoup,Energy Shield Recharge,Block Chance,Spell Block,Evade Chance,Damage Reduction,Elemental Resistance,Maximum Resistance,Damage Taken,Critical Hit Chance,Critical Damage Bonus,Critical Strike Multiplier,Critical Strike Chance,Physical Damage,Fire Damage,Cold Damage,Lightning Damage,Chaos Damage,Elemental Damage,Spell Damage,Attack Damage,Area Damage,Projectile Damage,Projectile Speed,Melee Damage,Minion Damage,Double Damage,Damage Multiplier,Skill Speed,Action Speed,Warcry Speed,Trap Throwing Speed,Totem Placement Speed,Weapon Range,Skill Duration,Cooldown Recovery Rate,Life on Hit,Life on Kill,Mana on Kill,Mana Leech,Mana Cost,Curse Limit,Curse Effect,Aura Effect,Flask Charges,Flask Effect,Utility Flask,Life Flask,Mana Flask,Frenzy Charge,Endurance Charge,Maximum Charges,Rage Effect,Ailment Threshold,Ailment Magnitude,Ignite Duration,Freeze Duration,Freeze Buildup,Shock Effect,Chill Effect,Poison Duration,Bleeding Duration,Damage over Time Multiplier,Exposure Effect,Wither Effect,Blind Effect,Stun Duration,Stun Buildup,Stun Recovery,Hit Chance,Quiver Effect,Deflection Rating,Deflect Chance,Item Rarity,Item Quantity,All Attributes,Attribute Requirements,Gem Level,Global Defences,Omniscience,Devotion,Experience Gain,Strength,Dexterity,Intelligence,Energy Shield,Evasion,Mana,Life,Armour,Block,Life Leech,Critical Strike,Critical Hit,Ward,Runic Ward,Spirit,Spell Suppression,Rage,Accuracy,Attack Speed,Cast Speed,Area of Effect,Resistance,Fire Resistance,Cold Resistance,Lightning Resistance,Chaos Resistance,Penetration,Regeneration,Reservation,Deflect,Presence,Overkill,Toughness,Power Charge,Thorns,Light Radius;ailment:Buff=Unholy Might,Onslaught;ailment:Charge=Frenzy,Endurance;god:Breachlord=Chayula,Esh,Tul,Uul-Netol,Xoph;god:Demon=Beidat,Ghorr;god:Lich=Kurgal;mechanic:Bloodline=Chaos Bloodline,Oshabi Bloodline,Nameless Bloodline,Catarina Bloodline,Aul Bloodline,Lycia Bloodline,Olroth Bloodline,Farrul Bloodline,Delirious Bloodline,Breachlord Bloodline,Saresh Bloodline,Velka Bloodline,Abyssal Bloodline";

window.NOE_DATA = `
# skill
1 Absolution [templar]
1 Ancestral Warchief [marauder]
1 Anger [marauder]
1 Animate Guardian [witch]
1 Animate Weapon [shadow]
b Arc [witch,templar,sorceress]
1 Arctic Armour [ranger,witch]
1 Armageddon Brand [templar]
2 Armour Breaker [warrior]
2 Armour Piercing Rounds [mercenary]
b Ball Lightning [witch,sorceress]
1 Bane [witch]
b Barrage [ranger]
1 Blade Flurry [duelist]
1 Blade Vortex [shadow]
1 Bladefall [shadow]
1 Bladestorm [duelist]
2 Blasphemy [witch]
1 Blight [witch,shadow]
1 Blink Arrow [ranger]
1 Blood Rage [marauder,duelist]
2 Bone Cage [witch]
b Bone Offering [witch]
b Boneshatter [marauder,warrior]
2 Bonestorm [witch]
1 Caustic Arrow [ranger]
2 Charged Staff [monk]
1 Cleave [duelist]
2 Cluster Grenade [mercenary]
1 Cobra Lash [shadow]
1 Cold Snap [witch]
2 Comet [sorceress]
b Contagion [witch,shadow]
1 Corrupting Fever [duelist]
1 Cremation [witch]
1 Cyclone [duelist,marauder]
1 Dark Pact [witch]
1 Determination [marauder]
b Detonate Dead [witch]
1 Discipline [templar]
1 Divine Ire [templar]
1 Dominating Blow [duelist]
1 Double Strike [duelist]
b Earthquake [marauder,warrior]
2 Earthshatter [warrior]
2 Electrocuting Arrow [ranger]
1 Enduring Cry [marauder]
2 Escape Shot [ranger]
b Essence Drain [witch,shadow]
1 Ethereal Knives [shadow]
1 Explosive Arrow [ranger]
2 Explosive Grenade [mercenary]
2 Explosive Spear [huntress]
b Exsanguinate [witch]
1 Eye of Winter [witch]
2 Falling Thunder [monk]
2 Fangs of Frost [huntress]
b Fireball [witch,templar,sorceress]
b Firestorm [witch,templar,sorceress]
1 Flame Dash [witch,templar]
2 Flame Wall [sorceress,witch]
1 Flameblast [witch]
2 Flash Grenade [mercenary]
1 Flesh Offering [witch]
b Flicker Strike [duelist,monk]
1 Forbidden Rite [witch]
2 Fragmentation Rounds [mercenary]
1 Freezing Pulse [witch]
2 Freezing Salvo [ranger]
1 Frost Blades [shadow,ranger]
b Frost Bomb [witch,sorceress]
1 Frostblink [witch]
b Frostbolt [witch,sorceress]
1 Galvanic Arrow [ranger]
1 Galvanic Field [witch]
2 Galvanic Shards [mercenary]
2 Gas Arrow [ranger]
2 Gas Grenade [mercenary]
2 Gathering Storm [monk]
b Glacial Cascade [witch,sorceress]
1 Glacial Hammer [marauder]
1 Grace [ranger,shadow]
1 Ground Slam [marauder]
2 Hailstorm Rounds [mercenary]
2 Hammer of the Gods [warrior]
1 Hatred [ranger]
1 Heavy Strike [marauder]
1 Herald of Agony [ranger]
b Herald of Ash [marauder,warrior]
2 Herald of Blood [witch]
b Herald of Ice [ranger,huntress]
2 Herald of Plague [ranger]
1 Herald of Purity [templar]
b Herald of Thunder [ranger,sorceress,monk]
b Hexblast [witch,shadow]
1 Holy Flame Totem [templar]
1 Hydrosphere [witch]
1 Ice Crash [marauder]
b Ice Nova [witch,sorceress]
b Ice Shot [ranger]
2 Ice Strike [monk]
2 Incendiary Shot [mercenary]
b Incinerate [witch,templar,sorceress]
1 Infernal Blow [marauder]
2 Infernal Cry [warrior]
2 Killing Palm [monk]
1 Kinetic Blast [ranger,witch]
1 Lacerate [duelist]
1 Lancing Steel [duelist]
b Leap Slam [marauder,duelist,warrior]
b Lightning Arrow [ranger,huntress]
b Lightning Conduit [witch,sorceress]
2 Lightning Rod [ranger]
2 Lightning Spear [huntress]
1 Lightning Strike [duelist,templar]
2 Living Bomb [sorceress]
1 Malevolence [witch]
2 Mana Tempest [sorceress]
1 Mirror Arrow [ranger]
2 Molten Blast [warrior]
1 Molten Strike [marauder]
2 Oil Grenade [mercenary]
b Orb of Storms [witch,templar,sorceress]
2 Pain Offering [witch]
1 Penance Brand [templar]
2 Perfect Strike [warrior]
2 Permafrost Bolts [mercenary]
1 Pestilent Strike [shadow]
1 Plague Bearer [shadow]
2 Poisonburst Arrow [ranger]
1 Poisonous Concoction [shadow]
1 Power Siphon [shadow]
1 Pride [duelist]
2 Primal Strikes [huntress]
2 Profane Ritual [witch]
1 Purifying Flame [templar]
1 Rage Vortex [duelist]
b Rain of Arrows [ranger]
1 Raise Spectre [witch]
b Raise Zombie [witch]
2 Rake [huntress]
1 Rallying Cry [marauder]
2 Rapid Shot [mercenary]
1 Reap [witch]
1 Reave [duelist]
1 Righteous Fire [templar]
2 Rolling Slam [warrior]
1 Scorching Ray [witch,templar]
b Seismic Cry [marauder,warrior]
1 Shattering Steel [duelist]
b Shield Charge [marauder,duelist,warrior]
1 Shield Crush [duelist]
1 Shrapnel Ballista [ranger]
1 Siege Ballista [ranger]
2 Siege Cascade [mercenary]
2 Skeletal Arsonist [witch]
2 Skeletal Brute [witch]
2 Skeletal Sniper [witch]
1 Smite [templar]
1 Smoke Mine [shadow]
2 Snipe [ranger]
2 Solar Orb [sorceress]
2 Soul Offering [witch]
1 Soulrend [witch]
b Spark [witch,templar,sorceress]
2 Spearfield [huntress]
1 Spectral Helix [duelist]
1 Spectral Throw [duelist]
1 Spirit Offering [witch]
1 Split Arrow [ranger]
1 Splitting Steel [duelist]
2 Stampede [warrior]
1 Static Strike [duelist]
1 Storm Brand [templar]
2 Storm Lance [huntress]
2 Storm Wave [monk]
2 Stormcaller Arrow [ranger]
1 Summon Carrion Golem [witch]
1 Summon Holy Relic [templar]
1 Summon Raging Spirit [witch]
1 Summon Skeletons [witch]
b Sunder [marauder,warrior]
2 Supercharged Slam [warrior]
1 Tectonic Slam [marauder]
2 Tempest Bell [monk]
2 Tempest Flurry [monk]
1 Temporal Rift [shadow]
b Tornado Shot [ranger]
2 Toxic Growth [ranger]
1 Toxic Rain [ranger]
2 Twister [huntress]
2 Unearth [witch]
1 Vaal Haste [duelist,ranger]
1 Venom Gyre [shadow]
1 Viper Strike [shadow]
1 Vitality [templar]
1 Volatile Dead [witch]
2 Volcanic Fissure [warrior]
1 Vortex [witch]
2 Whirling Assault [monk]
1 Whirling Blades [duelist]
2 Whirlwind Lance [huntress]
1 Wild Strike [duelist]
2 Wind Blast [monk]
1 Winter Orb [witch]
1 Wintertide Brand [templar]
1 Withering Step [shadow]
1 Wrath [templar]
1 Zealotry [templar]

# unique
1 @Abyssus [marauder]
1 Aegis Aurora [templar]
1 Alpha's Howl
1 @Andvarius
1 Asenath's Gentle Touch
1 Ashes of the Stars
2 @Astramentis
1 Atziri's Acuity
1 Atziri's Disfavour [duelist]
2 Atziri's Step
1 Badge of the Brotherhood [shadow]
1 Belly of the Beast [marauder]
1 Bino's Kitchen Knife [shadow]
1 Bisco's Collar
1 Bloodseeker [ranger]
2 Bones of @Ullr [ranger]
1 Bottled Faith [templar]
1 The Brass Dome [marauder]
1 Carcass Jack
1 Cherrubim's Maleficence
2 Choir of the Storm [sorceress]
1 Cloak of Defiance
1 Cospri's Malice [shadow]
1 Crown of Eyes [witch]
1 Cyclopean Coil
2 Darkness Enthroned
b Death's Harp [ranger]
1 Devoto's Devotion
1 Doomfletch [ranger]
1 Doryani's Catalyst
1 Dying Sun [ranger]
1 Emperor's Vigilance [templar]
1 Forbidden Flame
1 Forbidden Flesh
2 Ghostwrithe [witch]
b Goldrim
2 Hand of Wisdom and Action [monk]
b Headhunter [ranger,duelist,huntress]
1 Hrimnor's Resolve
1 @Hrimsorrow
1 Hyrri's Ire [ranger]
1 @Indigon [witch]
1 Inpulsa's Broken Heart [witch]
2 Kalandra's Touch
b Kaom's Heart [marauder,warrior]
1 @Kintsugi
1 Kitava's Thirst
1 Kongor's Undying Rage [marauder]
1 Le @Heup of All
1 Lifesprig [witch]
1 Lightning Coil
b Lioneye's Glare [ranger]
1 Mageblood
1 @Marohi @Erqi [marauder]
1 Mind of the Council
2 Ming's Heart
b Mirror of Kalandra
1 @Mjolner [templar]
2 Morior Invictus [warrior]
1 Ngamahu's Flame [marauder]
1 @Nimis
1 Original Sin
1 Pillar of the Caged God
1 Pyre
1 Queen of the Forest [ranger]
b Quill Rain [ranger]
2 Rakiata's Flow [huntress]
1 Rat's Nest [ranger]
1 Reach of the Council [ranger]
2 Sacred Flame [sorceress]
1 Shaper's Touch
1 Shavronne's Wrappings [witch,templar]
1 Shroud of the Lightless [witch]
1 Sire of Shards
1 @Skyforth
1 Soul Taker [duelist]
1 Starforge [duelist]
b Tabula Rasa
1 Taste of Hate
1 The Covenant [witch]
1 The Squire [templar]
1 Thread of Hope
1 Void Battery [witch]
1 Voidforge [duelist]
1 Voltaxic Rift [ranger]
b Wanderlust
1 Watcher's Eye
2 Widowhail [ranger]
1 Windripper [ranger]

# viscera
1 Adherent's Crown
1 @Al-Hezmin's Head
1 Ancestor's Club
1 Arachnid Egg Sac
1 Arachnid Fangs
1 Arachnid Leg
1 Aristocrat's Torso
1 Armoured Leg
1 Artificial Appendage
1 Bandit Rogue's Head
1 Bandit Warrior's Head
1 Bandit Witch's Head
1 @Baran's Head
1 Bat's Wings
1 Bear Head
1 Blackened Lungs
1 Blackguard's Leg
1 Blazing Skull
1 Bloodied Arm
1 Boar Head
1 Bonestalker's Ribcage
1 Broken Bust
1 Brute's Arm
1 Calcified Leg
1 Captain's Leg
1 Carved Haunches
1 Champion's Banner
1 Chaos Golem's Core
1 Charred Leg
1 Chimera's Head
1 Chimeral Eye
1 Chitinous Leg
1 Coagulated Essence
1 Cobra Tail
1 Conjoined Hound Head
1 Constrictor's Head
1 Construct's Head
1 Corrupted Carapace
1 Coven Queen's Crown
1 Crescent Blade
1 Crustacean's Claw
1 Cutthroat's Head
1 Defaced Bust
1 Desert Queen's Crown
1 Desert Sword
1 Despot's Fist
1 Dessicated Head
1 Devourer's Antenna
1 Diseased Wing
1 Distended Stomach
1 @Drox's Head
1 Eater of Worlds' Head
1 Elder's Head
1 Elemental Essence
1 Engorged Eye
1 Enslaver's Head
1 Eradicator's Head
1 Flaming Furnace
1 Flaming Goat Hoof
1 Flaming Ribbon
1 Flayed Arm
1 Flayed Visage
1 Flesh-fused Lantern
1 Galvanic Tentacle
1 Gargantuan Claws
1 Gelid Fangs
1 Gemling Torso
1 General's Head
1 Ghostly Claw
1 Gladiator's Heart
1 Goatman's Horn
1 Golden Ankh
1 Golemic Stone
1 Hag's Head
1 Hag's Stomach
1 Hallowed Descry
1 Heretical Tome
1 Hollowed Skull
1 Hydra's Head
1 Incarnation of Dread's Head
1 Incarnation of Fear's Head
1 Incarnation of Neglect's Cube
1 Infected Leg
1 Infested Torso
1 Inquisitor's Claw
1 Inquisitor's Head
1 Justicar's Helm
1 King Crab's Claw
1 Lion's Claws
1 Lithic Haunches
1 Lunar Bow
1 Mariner's Tricorne
1 Maven's Orrery
1 Minotaur's Head
1 Molten Core
1 Necromancer's Mask
1 Nightmarish Book of Depravity
1 Nightmarish Core of the Unbreakable
1 Nightmarish Head of @Uhtred
1 Nightmarish Wings of @Catarina
1 Nightmarish Wings of @Lycia
1 Noble's Head
1 Ornate Torso
1 Osseous Scythe
1 Osseous Talon
1 Overseer's Whip
1 Phoenix's Head
1 Pit Fighter's Helm
1 Poacher's Leg
1 Pocked Arm
1 Pocked Leg
1 Primate Foot
1 Prosthetic Leg
1 Purifier's Head
1 Ravenous Skull
1 Resplendent Sceptre
1 Scarecrow's Pitchfork
1 Scholar's Arm
1 Scholar's Leg
1 Scorched Arm
1 Scorpion Stinger
1 Scout's Bow
1 Sea Witch's Tentacle
1 Searing Exarch's Descry
1 Severed Rhoa Head
1 Severed Scythe-hand
1 Severed Stinger
1 Shaper's Head
1 Siren's Tentacle
1 @Sirus' Head
1 Skeletal Archer's Arm
1 Skeletal Beast Leg
1 Skeletal Tail
1 Skeletal Warrior's Leg
1 Skeleton Wheel
1 Smouldering Leg
1 Smuggler's Hand
1 Solar Shield
1 Soldier's Head
1 Spectral Hood
1 Spider Queen's Head
1 Spiked Carapace
1 Spined Claws
1 Stag Head
1 Statue Leg
1 Sun-bleached Breastplate
1 Swordmaster's Blade
1 Templar Banner
1 Templar Skull
1 Terrifying Maw
1 Thaumaturge's Head
1 Totemic Visage
1 Ursine Flesh
1 Vaal Appendage
1 @Venarius' Scripture
1 Vendigo Claws
1 @Veritania's Head
1 Voidbearer's Leg
1 Voltaic Apparatus
1 Voltaic Skull
1 Vulture's Gut
1 Warden's Arm
1 Witch's Head
1 Wraith Claws
# currency
1 Ancient Orb
2 Arcanist's Etcher
b Armourer's Scrap
2 Artificer's Orb
1 Awakener's Orb
b Blacksmith's Whetstone
1 Blessed Orb
b Chaos Orb
1 Chromatic Orb
b Divine Orb
1 Eternal Orb
b Exalted Orb
b Fracturing Orb
b Gemcutter's Prism
b Glassblower's Bauble
2 Greater Jeweller's Orb
1 Harbinger's Orb
b Hinekora's Lock
1 Jeweller's Orb
2 Omen of Light
b Orb of Alchemy
1 Orb of Alteration
b Orb of Annulment
b Orb of Augmentation
b Orb of Chance
1 Orb of Dominance
1 Orb of Fusing
1 Orb of Horizons
1 Orb of Regret
1 Orb of Scouring
b Orb of Transmutation
2 Perfect Exalted Orb
1 Portal Scroll
b Regal Orb
1 Sacred Orb
b Scroll of Wisdom
2 Simulacrum Splinter
1 Stacked Deck
1 Tainted Chaos Orb
b Vaal Orb
1 Veiled Chaos Orb

# league
b Abyss
1 Affliction
1 Ambush
1 Anarchy
1 Ancestor
1 Archnemesis
1 Bestiary
1 Betrayal
1 Beyond
1 Blight
1 Bloodlines
b Breach
1 Crucible
2 Dawn of the Hunt
b Delirium
1 Delve
1 Domination
1 Essence
b Expedition
2 Fate of the Vaal
1 Harbinger
b Hardcore
1 Harvest
1 Heist
1 Incursion
1 Invasion
1 Lake of @Kalandra
1 Legacy
1 Legion
1 Mercenaries of @Trarthus
1 Metamorph
1 Necropolis
1 Nemesis
1 Onslaught
1 @Perandus
1 Prophecy
1 Rampage
2 Rise of the Abyssal
b Ritual
b Ruthless
1 Sanctum
1 Scourge
1 Sentinel
1 Settlers of @Kalguur
b Standard
1 Synthesis
1 Talisman
1 Tempest
1 Torment
1 Ultimatum
1 Warbands
1 Mirage
1 Keepers of the Flame
1 -Curse of the Allflame
1 Covens of @Umbra
2 Conquerors of @Wraeclast
2 Runes of @Aldur
2 Forbidden Rites

# expansion
1 Ascendancy
1 Atlas of Worlds
1 Conquerors of the Atlas
1 Echoes of the Atlas
1 Forsaken Masters
1 Sacrifice of the ^Vaal
1 Secrets of the Atlas
1 Siege of the Atlas
1 The Awakening
1 The Fall of @Oriath
1 The Forbidden Sanctum
2 The -Last of the Druids
2 The -Third Edict
1 Trial of the Ancestors
1 War for the Atlas

# mechitem
1 Map Device {void} | Atlas
1 Sign of Purity {holy} | Act 9, Innocence
1 The Dark Ember {undead} | Act 9, the Beast's core
1 Trarthan Powder {fire} | Act 9 quest
1 Basilisk Acid {poison} | Act 9 quest
1 Storm Blade {lightning,maraketh} | Act 9 quest, Garukhan
1 Bottled Storm {lightning,maraketh} | Act 9 quest
1 Sekhema Feather {maraketh} | Act 9 quest
1 Maraketh Calendar {maraketh,time} | Act 9 quest
1 Wings of Vastiri {maraketh} | Act 8 quest
1 Ribbon Spool {lightning} | Act 3 quest
1 Baleful Gem {poison} | Act 2 quest
1 Thaumetic Sulphite {fire} | Act 3 quest
1 Infernal Talc {fire} | Act 3 quest
1 Black Flag {pirate} | Act 6 quest, Weylam Roth
1 The Black Crest {pirate,sea} | Weylam Roth's ship
1 The Merry Gull {sea} | Bestel's wrecked ship
1 The Fair Marylene {pirate,sea} | Faustus's ship
1 Astrolabe {void} | Atlas item
1 Book of Memories {void} | Atlas lore
1 Bathysphere {sea} | Diving bell, Allflame league
1 Allflame Lantern {sea,fire} | Breathing underwater, Allflame league
1 Allflame Capsule {sea,fire} | Sends loot to the surface
1 Voyage Chart {sea,pirate} | Allflame league
1 Lantern of Arimor
1 Dreamer's Flame
2 Head of the King
2 An Audience with the King
2 Sacrificial Dagger
2 Hiveblood
2 Energised Crystal
2 Forgemarks
2 Bloodmarks
2 Raven's Reflection
2 Triskelion Flame
2 @Juatalotli's Medallion
2 @Quipolatl's Medallion
2 @Uromoti's Medallion
2 @Puhuarte's Medallion
2 @Hayoxi's Medallion
2 @Estazunti's Medallion
2 @Zantipi's Medallion
2 @Xopec's Medallion
2 @Azcapa's Medallion
2 @Atziri's Medallion
2 @Kulemak's Invitation
2 Victorious Fate
2 Cowardly Fate
2 Divine Vessel
2 Blood-filled Vessel
2 Breachlord Sac
# boss
b @Kaom {karui,war} | Karui king, Ancestors
b @Rakiata {karui,sea} | Trial of the Ancestors, Tasalio tribe
1 @Kiloava {karui,lightning} | Trial of the Ancestors, Valako tribe
1 @Ikiaho {karui,night} | Trial of the Ancestors, Arohongui tribe
1 @Ahuana {karui,sun} | Trial of the Ancestors, Ramako tribe
1 @Kahuturoa {karui,night} | Trial of the Ancestors, Rongokurai tribe
1 @Maata {karui,nature} | Trial of the Ancestors, Tawhoa tribe
1 @Akoya {karui,war} | Trial of the Ancestors, Tukohama tribe
1 @Tawhanuku {karui,spirit} | Trial of the Ancestors, Hinekora tribe
1 @Thane @Jorgin {ezomyte,beast} | Immortal Syndicate
1 @Nashta {hunt} | Heist crew, scout
1 The Faun {beast} | Abberath's child
1 @Cressie {pirate,beast} | Velka's beast, Allflame league
b @Kulemak {undead} | Abyss, Lichborn
b @Ixchel {vaal,trial} | The Trialmaster's old name
2 @Zolin {vaal,blood} | Blood priest
2 @Zelina {vaal,blood} | Blood priestess
2 @Oswald {vaal} | Relic hunter in Utzaal
2 @Benedictus {templar} | Act 4
2 @Cedrus {ezomyte} | Ogham
2 @Odyg {ezomyte} | Ogham watch
1 @Valerie, the Corsair {pirate,sea} | Captain of The Sovereign, Allflame league
1 @Vesper {spirit,sea,fire} | Spirit bound to The Sovereign, Allflame league
1 @Tagg {pirate,sea} | Valerie's companion, Allflame league
1 @Velka, the Tide Witch {pirate,sea} | Brinerot boss, Allflame league
1 Captainsbane {pirate,sea} | Allflame league boss
1 Filthscrabble {sea,poison} | Allflame league boss
b @Prospero {wealth,eternal} | Household god of the Perandus, lord of the Underworld
b @Veruso {eternal,war} | Founder of the Eternal Empire
b Gaius @Sentari {eternal,war} | Commander the Ezomytes rose against
1 @Enoch {exile} | Huck's friend
b @Lazhwar {eternal} | Thaumaturgist undone by Malachai
1 @Lorenzi {eternal} | Friend of Victario
1 @Chiara {eternal} | Wife of Veruso
b @Tetzlapokal {vaal,royal} | Vaal queen, devotee of Arakaali
b @Kamasa {vaal,wealth} | Vaal god of wealth
1 @Silk {azmeri,hunt} | Azmeri hunter who meant to wed Arakaali
1 @Lussi {pirate,sea} | Weylam's sister, leader of the Brinerot
1 @Meredith {pirate,sea} | Weylam's wife
1 @Kishara {pirate,vaal} | Captain hunted by Atziri
1 @Alva @Valai
1 @Jun @Ortoi
1 @Einhar @Frey
1 @Eagon @Caeserius {void} | Atlas, Secrets of the Atlas, says he is Zana's brother
1 @Cavas {void} | Atlas, Synthesis, memories
1 Order of the Djinn {void} | Atlas lore
1 @Lucan @Octavius {corpse} | Metamorph lore, Tane's master
1 @Raulf | Kingsmarch, recruiter
1 @Sonja | Kingsmarch, farmer
1 General @Marceus @Lioneye {eternal} | Legion general
1 @Hyrri @Ngamaku {karui} | Legion general
1 Cardinal @Sanctus @Vox {templar} | Legion general
1 Guardian of the Hydra {void,sea} | Shaper Guardian
1 Guardian of the Chimera {void,beast} | Shaper Guardian
1 Guardian of the Minotaur {void,beast} | Shaper Guardian
1 Guardian of the Phoenix {void,fire} | Shaper Guardian
1 The Envoy {void} | Servant of the Maven
1 The Tangle {void} | The Eater of Worlds serves it
1 The Cleansing Fire {void,fire} | The Searing Exarch serves it
1 The Decay {void,undead} | The Elder serves it
2 @Orbala {maraketh,war} | Queen of the Wind
2 @Ekbab {maraketh,beast,war} | Orbala's mastodon war-steed
2 @Solerai {maraketh,sun} | Twin of Lundara
2 @Lundara {maraketh,night} | Twin of Solerai
2 @Khatal {maraketh,sacrifice} | Djinn who gave himself for his akhara
2 @Kanu {karui,sea} | Betrayed Makoru
2 @Rhodri {kalguur,sea} | Makoru's mentor and first mate
2 @Apus {azmeri} | Servi's grandchild
2 @Lythara {azmeri,cold} | Betrayed her own tribe
2 @Delwyn {azmeri,hunt} | Azmeri hunter
1 @Whakano
1 @Xesht-Ula, the Open Hand
1 The Crawler
1 @Burtok, Conjurer of Bones
1 Colossal Bonestalker
1 The Undertaker's Apprentice
1 Warden of the Maji
1 Warlock of the Mists
1 Wildwood Primalist
1 Primal Huntress
1 Breaker of Oaths
1 Warden of Eaves
1 Demonic Evocator
2 Queen in the Mists
2 @Medved, the Fallen Seer
2 @Uhtred, the Stardrinker
2 @Styrn, Fallen Knight of Aldur
2 @Tasgul, Swallower of Light
2 @Vandroth, Blackblooded Enslaver
2 @Igrulog, the Incubator Queen
2 Royal Colossus
2 @Rattlecage, the Earthbreaker
2 @Hadi of the Flaming River
2 @Rafiq of the Frozen Spring
2 @Althea
2 @Vandros
2 @Castrian
2 @Komaki
2 @Eldra, Warlord of Rathmire
2 @Rithva, Warlord of Lazarin
2 @Sevira, Sovereign of Silas
2 Atziri, the Fell Serpent
2 @Ailith, First of the Keepers
2 @Tangmazu, the Raven Trickster
2 @Elder Madox
2 @Jado
1 @Ahuana, Architect of Ceremonies
b @Atmohua, Architect of Iron
b @Azcapa, Architect of the Guild
b @Cholotl, Architect of the War
b @Citaqualotl, Architect of the Swarm
b @Estazunti, Architect of the Vault
b @Guatelitzi, Architect of Flesh
b @Hayoxi, Architect of Destruction
b @Jiquani, Architect of Industry
1 @Juatalotli, Architect of the Hoard
1 @Matatl, Architect of Fortifications
b @Paquate, Architect of Corruption
b @Puhuarte, Architect of the Forge
b @Quipolatl, Architect of the Nexus
b @Tacati, Architect of Toxins
b @Ticaba, Architect of the Arena
b @Topotante, Architect of Storms
b @Uromoti, Architect of Expansion
b @Xopec, Architect of Power
b @Zalatl, Architect of Thaumaturgy
1 @Zilquapa, Architect of the Breach
2 @Xipocado, Royal Architect
1 The Vaal Omnitect
b @Dannig
1 @Faustus
1 @Valdo
2 @Ailith
2 @Varric
2 The Hooded One
2 @Farrow
2 @Finn
2 @Aoife {azmeri} | The Druid's lost love
2 @Leitis
2 @Servi
1 @Helena
1 @Lani
1 @Nessa
1 @Tarkleigh
1 @Bestel
1 @Greust
1 @Yeena
1 @Eramir
1 @Clarissa
1 @Hargan
1 @Grigor
1 @Maramoa
1 @Petarus
1 @Vanja
1 @Tasuni
1 @Oyun
b Lady @Dialla
1 @Kira
1 @Irasha
1 @Lilly Roth
1 @Weylam Roth
1 @Bannon
1 @Divinia
2 @Hilda
2 @Risu
2 @Zarka
2 @Asala
2 @Shambrin
1 @Karst
1 @Tibbs
1 @Tullina
1 @Nenet
1 @Vinderi
1 @Gianna
1 @Isla
1 @Niles
1 @Huck
1 @Kurai
1 @Vorici, Silent Brother
1 @Tora, the Culler
1 @Haku, Warmaster
1 @Elreon, Light's Judge
1 @Vagan, Victory's Herald
1 @Leo, Wolf of the Pits
1 @Aisling
1 @Cameria the Coldblooded
1 @Janus @Perandus
1 @Korell @Goya
1 @Riker @Maloney
1 @Guff "Tiny" Grenn
1 @Rin @Yuushu
b @Cadiro @Perandus
1 Undertaker @Arimor
1 @Johan, the King's Hand
1 @Zana, the Originator
1 Commander @Kirac
1 @Belcer, the Pirate Lord
1 @Nassar, Lion of the Seas
1 @Thraxia
1 Enticer of Rot
1 @Armala, the Widow
1 Forest of Flames
1 The Infernal King
1 @Jorus, Sky's Edge
1 Mutewind Leader
1 Shock and Horror
1 @Sebbert, Crescent's Point
1 @Mephod, the Earth Scorcher
1 @Erebix, Light's Bane
1 @Varhesh, Shimmering Aberration
1 Terror of the Infinite Drifts
1 @Drek, Apex Hunter
1 Stalker of the Endless Dunes
1 @Gorulis, Will-Thief
1 Consort of the Depths
b @Vruun, Marshal of @Xesht
b @Vorana, Last to Fall
b @Rog
b @Tujen
b @Gwennen
b @Medved, Feller of Heroes
b @Omniphobia, Fear Manifest
b @Kosis, The Revelation
1 @Napuatzi
1 @Aukuna, the Black Sekhema
1 @Ersi, Mother of Thorns
1 @Namharim, Born of Night
1 @Janaar, the Omen
1 @Varakath, the Waxen
1 @Braom, the First Experiment
1 @Uzar, the Second Experiment
1 @Xenathar, Templar Reaper
1 @Lycia, Herald of the Scourge
1 @Mora, The Coven Queen
1 The Wickerman
b The Trialmaster
2 Arbiter of Divinity
2 The @Bodach
2 The Aberration
2 Vessel of @Kulemak
2 @Kurgal, the Blackblooded
2 @Ulaman, Sovereign of the Well
2 @Amanamu, Liege of the Lightless
1 @Al-Hezmin
b @Alva
2 Arbiter of Ash
b @Atziri
1 @Baran
1 @Brutus
1 @Cassia
1 @Catarina
2 Count @Geonor
1 @Doedre
1 @Dominus
b @Doryani
1 @Drox
1 Eater of Worlds
1 @Einhar
1 @Hillock
1 @Innocence
1 @Izaro
2 @Jamanra
1 @Jun
b @Kalandra
1 @Kirac
1 @Kitava
1 @Malachai
1 @Maligaro
1 @Merveil
1 @Navali
1 @Niko
2 @Olroth
1 @Oshabi
1 @Piety
2 @Renly
1 Searing Exarch
1 @Shavronne
2 @Sin
1 @Sirus
1 @Tane @Octavius
2 The Bloated Miller
1 The Elder
1 The Feared
1 The Maven
1 The Shaper
2 The Trialmaster
1 Uber Elder
1 @Ulaman
2 @Una
1 Vaal Oversoul
1 @Venarius
1 @Veritania
2 @Xesht
2 @Xyclucian
b @Zana
2 @Zarokh, the Temporal

1 @Krillson, -Master Fisherman {sea} | Fishing secrets, fisherman, winding pier
# monster
1 Ghastly Fisherman | Fishing
1 Illegal Fisherman | Tormented spirit, fishing
1 @Moeanu, The Undying | Fish, fishing
1 @Tikiheme, Lord of Minnows | Fish, fishing
1 @Tawatawa, Who Devours the Land | Fish, fishing
1 @Tuatini, Rhoa Hunter | Fish, fishing
1 @Ngoiro, Who Slithers Beneath | Fish, fishing
1 @Tikati, The Gemfish King | Fish, fishing
1 @Makohuarau, The Fallen Angler | Fish, fishing
1 @Koura, The Iron Claw | Fish, fishing
2 The Lightless
2 The Blackblooded
2 Legion of the Pit
2 Knights of the Sun
2 Druids of the Broken Circle
2 Order of the Chalice
2 Black Scythe Mercenaries
2 Hiveborn
2 Keepers of the Flame
1 Abomination
1 Bandit
2 Bramble
1 Carrion Queen
2 Cultist
b Devourer
2 Drowned
2 Faridun
b Ghoul
b Goatman
1 Harbinger
b Harpy
1 Monkey
1 Necromancer
1 Ravager
b Revenant
b Rhoa
2 Rotting Hulk
1 Sanctified
1 Sea Witch
b Skeleton
b Spider
1 Undying
1 Voidspawn
b Wraith
b Wretch
b Zombie

# concept
b Fire {fire}
b Cold {cold}
b ^Red {blood} | Colour
b ^Green {nature} | Colour
b ^Blue {sea} | Colour
b ^Orange {fire} | Colour
b ^Yellow {sun} | Colour
b ^Pink {nature} | Colour
b ^Purple {royal} | Colour
b ^Black {night} | Colour
b ^White {cold} | Colour
b ^Grey {mist} | Colour
b ^Brown {nature} | Colour
b ^Teal {sea} | Colour
b ^Silver {night} | Colour
b ^Golden {wealth} | Colour
b Lightning {lightning}
b Chaos {chaos}
b Physical {physical}
b Elemental {fire,cold,lightning}
b Curse {chaos}
b Spell
b Projectile
b Storm {lightning}
b Death {undead}
b Blood {blood}
b Bone {undead}
b Holy {holy}
b Heresy {blood,madness}
b Light {holy,sun}
b Darkness {night,chaos}
b Water {sea}
b Earth {nature}
b Wind {nature}
b War {war}
b Madness {madness}
b Dream {madness,night}
b Night {night}
b Sun {sun}
b Moon {night}
b Star {void}
b Void {void}
b Fate {fate}
b Luck {fate,wealth}
b Revenge {blood,war}
b Treachery {night}
b Martyrdom {sacrifice}
b Wealth {wealth}
b Greed {wealth}
b Hunger {blood}
b Pain {blood}
b Silence {night}
b Downfall {chaos}
b Hope {holy,sun}
b Love {spirit}
b Glory {war,karui}
b Fury {war,beast}
b Nature {nature}
b Beast {beast}
b Undead {undead}
b Ghost {undead,spirit}
b Ice {cold}
b Winter {cold}
b Thunder {lightning}
b Sea {sea}
b Stone {physical}
b Metal {forge}
b Ash {fire}
b Smoke {fire,mist}
b Mist {mist}
b Rain {sea}
b Forest {nature}
b Desert {maraketh,sun}
b Mountain {physical}
b Sky {sun}
b Dawn {sun}
b Dusk {night}
b Life {nature,blood}
b Soul {spirit}
b Shadows {night}
b Time {time}
b Eternity {time,eternal}
b King {royal}
b Crown {royal}
1 Fear {madness}
b Nightmare {madness,night}
b Rot {undead,poison}
b Plague {poison}
b Venom {poison}
b Serpent {beast,poison}
b Demon {chaos,fire}
b Dragon {beast,fire}
b Magic {fate}
b Crystal {cold}
b Mirror {madness}
b Faith {holy}
b Justice {holy,war}
b Honour {war,oath}
b Secret {night}
b Knowledge {fate}
b Machine {forge}
b Speed
b Damage
b Defence

# ailment
b Bleed
b Blind
1 Brittle
b Chill
b Conductivity
b Corrupted Blood
2 Daze
b Despair
2 Electrocute
b Elemental Weakness
b Endurance
b Enfeeble
b Exposure
2 Fear
b Flammability
b Freeze
b Frenzy
1 Frostbite
b Hinder
2 Hypothermia
b Ignite
b Maim
b Onslaught
2 Pin
b Poison
1 Punishment
1 Sap
1 Scorch
b Shock
b Stun
b Temporal Chains
b Unholy Might
b Vulnerability
b Withered

# keystone
b Acrobatics
b Ancestral Bond
b Avatar of Fire
b Blood Magic
2 Bulwark
1 Call to Arms
b Chaos Inoculation
2 Conduit
1 Corrupted Soul
1 Crimson Dance
1 Divine Shield
b Eldritch Battery
2 Elemental Equilibrium
1 Elemental Overload
1 Eternal Youth
1 Ghost Dance
1 Ghost Reaver
2 Giant's Blood
1 Glancing Blows
2 Heartstopper
1 Hex Master
1 Imbalanced Guard
1 Iron Grip
b Iron Reflexes
1 Iron Will
1 Lethe Shade
1 Magebane
b Mind Over Matter
1 Necromantic Aegis
2 Oasis
b Pain Attunement
1 Perfect Agony
1 Point Blank
1 Precise Technique
b Resolute Technique
1 Runebinder
1 Solipsism
1 Supreme Ego
1 The Agnostic
b Unwavering Stance
b Vaal Pact
2 Whispers of Doom
1 Wicked Ward
b Zealot's Oath

# god
1 @Abberath
1 @Arakaali
b @Arohongui
1 @Beidat
1 Brine King
b @Chayula
b @Esh
1 @Garukhan
1 @Ghorr
1 @Gruthkul
b @Hinekora
1 @Innocence
b @Kitava
1 @Kurgal
1 @Lunaris
b @Ngamahu
1 @Ralakesh
b @Ramako
b @Rongokurai
1 @Ryslatha
1 @Shakari
1 @Solaris
b @Tasalio
b @Tawhoa
b @Tukohama
b @Tul
b @Uul-Netol
b @Valako
b @Xoph
1 @Yugul

# place
1 The Forest Encampment {nature} | Act 2 town
1 The Sarn Encampment {eternal} | Act 3 town
1 The Bridge Encampment {nature} | Act 7 town
1 Oriath Docks {templar,sea} | Act 10 town
1 Karui Shores {karui,sea} | Epilogue town
2 Ziggurat Encampment {vaal} | Act 3 town
1 Bleakworth Alley {wealth} | Heist job
1 Axiom Prison {templar} | Act 1
1 Siren's Cove {sea} | Merveil's cave
1 @Tenebria {night} | Umbra, Coven Queen, Covens of Umbra league
2 @Ngakanu {karui} | Karui island
2 @Arastas {karui} | Karui island, Twilight Order
2 Mount @Kriar {cold} | Act 5
2 @Middengard {kalguur} | Kalguuran homeland
b @Skothe {ezomyte} | Ezomyte isles
1 The Black Current {sea,pirate} | Allflame league Charts
1 Pondium {pirate,sea} | Brinerot stronghold
1 Winding Pier | Krillson, fishing secrets
1 Utzaal Arena
1 Forbidden Sanctum
1 Banquet Hall
2 The Edge of Nothingness
2 Breach Stronghold
2 The Genesis Tree
2 Ziggurat Refuge
2 Well of Souls
2 River Keep
2 Desert Rampart
2 Island Stronghold
2 Enigma Chamber
2 Burning Monolith
2 Precursor Fortress
2 Patriarch Halls
2 Matriarch Halls
2 Iron Citadel
2 Stone Citadel
2 Copper Citadel
2 Chamber of Souls
2 Bronzeworks
2 Spymaster's Study
2 Crimson Hall
2 Steelflesh Quarters
2 Commander's Chamber
2 Surgeon's Ward
2 The Cradle
2 Keth Forge
2 Abyssal Trove
b Corruption Chamber
2 Thaumaturge's Laboratory
b Hall of Offerings
b Sacrificial Chamber
2 Smithy
2 Temple of Atziri
2 Apex of Oblation
2 Altar of Sacrifice
2 Alchemy Lab
2 Flesh Surgeon
2 Synthflesh Lab
2 Golem Works
2 Spymaster
2 Treasure Vault
2 Prosthetic Research
2 Tablet Research Vault
2 Ancient Reliquary Vault
2 Royal Access Chamber
2 Extraction Chamber
2 Vault of Reverence
2 Transcendent Barracks
2 Legion Barracks
2 Garrison
1 Apex of Atzoatl
1 Temple of Atzoatl
1 Throne of Atziri
1 Hall of Lords
1 Royal Meeting Room
1 Apex of Ascension
1 Wealth of the Vaal
1 Treasury
1 Storm of Corruption
1 Hurricane Engine
1 Tempest Generator
1 Sadist's Den
1 Torture Cages
1 Torment Cells
1 Toxic Grove
1 Cultivar Chamber
1 Poison Garden
1 House of the Others
1 Breach Containment Chamber
1 Splinter Research Lab
1 Court of Sealed Death
1 Hall of Locks
1 Strongbox Chamber
1 Hybridisation Chamber
1 Automaton Lab
1 Hatchery
1 Conduit of Lightning
1 Omnitect Reactor Plant
1 Lightning Workshop
1 Crucible of Flame
1 Omnitect Forge
1 Flame Workshop
1 Sanctum of Immortality
1 Sanctum of Vitality
1 Pools of Restoration
1 Shrine of Unmaking
1 Demolition Lab
1 Chamber of Iron
1 Armourer's Workshop
1 Hall of Champions
1 Arena of Valour
1 Sparring Room
1 Temple Nexus
1 Sanctum of Unity
1 Shrine of Empowerment
1 Hall of War
1 Guardhouse
1 Office of Cartography
1 Surveyor's Study
1 Glittering Halls
1 Jewellery Forge
1 Museum of Artefacts
1 Defense Research Lab
1 Temple Defense Workshop
1 Trap Workshop
1 Doryani's Institute
1 Department of Thaumaturgy
1 Gemcutter's Workshop
1 Locus of Corruption
1 Catalyst of Corruption
b Atlas
1 Burial Chambers
2 Citadel
2 @Clearfell
1 Crimson Temple
b @Ezomyr
b @Ezomyte
2 @Freythorn
1 @Highgate
b @Karui
b @Kingsmarch
1 Labyrinth
1 Lioneye's Watch
b @Maraketh
1 Mirror of Delirium
2 @Ogham
1 @Oriath
2 Precursor Tablet
1 Sanctum
b @Sarn
1 @Theopolis
2 Trial of Chaos
1 Twilight Strand
2 @Utzaal
b ^Vaal
2 Waystone
b @Wraeclast
# quest
1 Claim Fish Reward {sea} | The fishing quest, Krillson
1 Enemy at the Gate | Act 1 quest
1 Mercy Mission | Act 1 quest
1 Breaking -Some Eggs | Act 1 quest
1 A Dirty Job | Act 1 quest
1 The Caged Brute | Act 1 quest
1 The Marooned Mariner | Act 1 quest
1 The Siren's Cadence | Act 1 quest
1 The Way Forward | Act 1 and Act 2 quest
1 The Lord's Labyrinth | Act 1 to Act 10 quest
1 The Spirit Flame | Act 1 quest
1 Through Sacred Ground | Act 2 quest
1 Intruders in Black | Act 2 quest
1 Sharp and Cruel | Act 2 quest
1 The Root of the Problem | Act 2 quest
1 -Deal with the Bandits | Act 2 quest
1 The Bandit Lord @Kraityn | Act 2 quest
1 The Bandit Lord @Alira | Act 2 quest
1 The Bandit Lord @Oak | Act 2 quest
1 Lost in Love | Act 3 quest
1 Victario's Secrets | Act 3 quest
1 The Gemling Queen | Act 3 quest
1 Fiery Dust | Act 3 quest
1 Sever the Right Hand | Act 3 quest
1 A Fixture of Fate | Act 3 quest
1 A Swig of Hope | Act 3 quest
1 Piety's Pets | Act 3 quest
1 The Eternal Nightmare | Act 4 quest
1 Breaking the Seal | Act 4 quest
1 The King of Fury | Act 4 quest
1 The King of Desire | Act 4 quest
1 @Corpus @Malachus | Act 4 quest
1 An Indomitable Spirit | Act 4 quest
1 -Return to @Oriath | Act 4 and Act 5 quest
1 The Key to Freedom | Act 5 quest
1 In Service to Science | Act 5 quest
1 Death to Purity | Act 5 quest
1 The King's Feast | Act 5 quest
1 The Ravenous God | Act 5 quest
1 Kitava's Torments | Act 5 quest
1 Essence of @Umbra | Act 6 quest
1 Fallen from Grace | Act 6 quest
1 Bestel's Epic | Act 6 quest
1 The Puppet Mistress | Act 6 quest
1 The Cloven One | Act 6 quest
1 The Master of a Million Faces | Act 7 quest
1 Essence of the Artist | Act 7 quest
1 Web of Secrets | Act 7 quest
1 The Mother of Spiders | Act 7 quest
1 The Silver Locket | Act 7 quest
1 Kishara's Star | Act 7 quest
1 Lighting the Way | Act 7 quest
1 In Memory of @Greust | Act 7 quest
1 Queen of Despair | Act 7 quest
1 Essence of the Hag | Act 8 quest
1 Lunar Eclipse | Act 8 quest
1 Solar Eclipse | Act 8 quest
1 Reflection of Terror | Act 8 quest
1 Love is Dead | Act 8 quest
1 The Gemling Legion | Act 8 quest
1 Recurring Nightmare | Act 9 quest
1 The Ruler of @Highgate | Act 9 quest
1 @Fastis @Fortuna | Act 9 quest
1 Queen of the Sands | Act 9 quest
1 Safe Passage | Act 10 quest
1 Death and Rebirth | Act 10 quest
1 An End to Hunger | Act 10 and Epilogue quest
1 No Love for Old Ghosts | Act 10 quest
1 Map to @Tsoatha | Act 10 quest
1 Vilenta's Vengeance | Act 10 quest
1 -Toward the Future | Act 10 quest
2 -Reaching @Clearfell | Act 1 quest
2 Treacherous Ground | Act 1 quest
2 Secrets in the Dark | Act 1 quest
2 The Mysterious Shade | Act 1 quest
2 Finding the Forge | Act 1 quest
2 The Lost Lute | Act 1 quest
2 Sorrow -Among Stones | Act 1 quest
2 Ominous Altars | Act 1 quest
2 The Trail of Corruption | Act 1 and Act 2 quest
2 The Mad Wolf of @Ogham | Act 1 quest
2 The Hunt Begins | Act 1 quest
2 Blank Runes | Act 1 quest
2 Cracks in the Earth | Act 1 quest
2 Ancient Beacons | Act 1 to Act 3 quest
2 A Call to Arms | Act 1 to Act 5 quest
2 Forged in Blood | Act 1 quest
2 Prospero's Offer | Act 1 quest
2 Earning Passage | Act 2 quest
2 The City of Seven Waters | Act 2 quest
2 A Theft of Ivory | Act 2 quest
2 A Crown of Stone | Act 2 quest
2 The Forgotten Prisoner | Act 2 quest
2 -Back in the Bottle | Act 2 quest
2 Tradition's Toll | Act 2 quest
2 Ancient Vows | Act 2 quest
2 Ascent to Power | Act 2 quest
2 Desert Omens | Act 2 quest
2 Ash and Bone | Act 2 quest
2 Taming the Serpents | Act 2 quest
2 -What -Lies Sealed | Act 2 quest
2 Legacy of the Vaal | Act 3 quest
2 The Slithering Dead | Act 3 quest
2 Treasures of @Utzaal | Act 3 quest
2 Tribal Vengeance | Act 3 quest
2 Savage Wilds | Act 3 quest
2 Blood Offerings | Act 3 quest
2 Leading the Lost | Act 3 quest
2 Blood -Among the Filth | Act 3 quest
2 The Search | Act 4 quest
2 Land of the Kin | Act 4 quest
2 Utopia | Act 4 quest
2 Tribal Medicine | Act 4 quest
2 Dark Mists | Act 4 quest
2 -Greater Blank Runes | Act 4 quest
2 Tawhoa's Test | Act 4 quest
2 Tasalio's Test | Act 4 quest
2 Ngamahu's Test | Act 4 quest
2 Siren Pearl | Act 4 quest
2 Hostile Takeover | Act 4 quest
2 Tidal Omens | Act 4 quest
2 March of the Kinfolk | Act 4 quest
2 The Way of War | Act 4 quest
2 Blood -Behind Bars | Act 4 quest
2 The Siege of @Oriath | Act 5 quest
2 Infiltrating @Oriath | Act 5 quest
2 Pinned -Down | Act 5 quest
2 The Blighted | Act 5 quest
2 Gemling Orders | Act 5 quest
2 The Edge of Oblivion | Act 6 quest
2 The Runeseeker | Act 1 to Act 4 quest
2 -Dear @Veronica | Act 5 quest
2 The Rat Eater | Act 5 quest
2 Pleasure and Pain | Act 5 quest
2 Eternal Servants | Act 5 quest
2 Blood -Beneath the Tombs | Act 5 quest
2 Restoring the Supply | Act 5 quest
2 Saving the Sekhema | Act 6 quest
2 Saving the Thaumaturge | Act 6 quest
2 Saving the Chieftain | Act 6 quest
2 Grim Portents | Act 1 quest
2 Grave Tidings | Act 1 quest
2 Blood in the Water | Act 4 quest
1 Shattered Past | Synthesis quest
1 Into -The Nexus | Synthesis quest
1 Figments Reforged | Synthesis quest
1 Paying Tribute | Ritual quest
1 Thirst -for Blood | Scourge quest
1 Dying -for -a Fight | Ancestor quest
1 -The Trarthan Code | Mercenaries of Trarthus quest
1 Maiden Voyage | Curse of the Allflame quest
1 @Einhar's Hunt | Bestiary quest
1 @Einhar's Menagerie | Bestiary quest
1 Strange Growths | Blight quest
1 @Niko's Fuel | Delve quest
1 @Niko's Mine | Delve quest
1 @Niko's Explosives | Delve quest
1 -The Lost Expedition | Expedition quest
1 Explosive Archaeology | Expedition quest
1 -No Time -like -the Present | Incursion quest
1 -In Search -of -the Sanctum | Sanctum quest
1 Sanctum Temptations | Sanctum quest
1 Aiding -an Archivist | Sanctum quest
1 Pound -of Flesh | Metamorph quest
1 -A Choice -of Futures | Ultimatum quest
1 Exploring Kingsmarch | Settlers of Kalguur quest
1 Kingsmarch Prospecting | Settlers of Kalguur quest
1 -A Glimpse Beyond | Side quest
1 Safe -and Sound | Hideout quest
1 Unearthing -the Past | Side quest
1 Twisted Dreams | Side quest
1 Into -the Breach | Side quest
1 Altered Flesh | Side quest
2 -The Trials -of Chaos | Act 3 quest
2 -The Trial -of Time | Act 2 quest
2 -Follow Tavakai | Act 4 quest

# mechanic
b Loot Filter | Player term
b Respec | Player term
b Glass+Cannon | Player term
b Stun+Lock | Player term
b Map+Juicing | Player term
b Speed+Clear | Player term
1 Logout | Player term
b League+Start | Player term
b Mule | Player term
b Tank | Player term
b Purity Rebellion {eternal,war} | Lore event, Voll, Chitus
1 The Evacuation of Oriath {templar} | Lore event, Oriath
1 Fall of the Ezomytes {ezomyte,war} | Lore event
1 Slumber of the Gods {spirit} | Lore event, Pantheon
2 Winter of the World {cold,maraketh} | Lore event
2 Blood Fever {karui,blood} | Lore event, plague
2 Gifting of Water {maraketh} | Maraketh rite
2 Doom of the Desert {maraketh} | Maraketh belief
b Sky Burial {maraketh,spirit} | Maraketh rite
1 Dance with the Scorpion {maraketh,poison} | Maraketh rite
1 Ebony Legion {eternal,war} | Lore faction
1 Lords of Larceny {wealth} | Bandit lords, Oak, Kraityn, Alira
1 Citizen Vanguard {war} | Kirac's evacuation force
1 Brotherhood of Silence {night} | Vorici's order
1 Covenite {night,sacrifice} | Covens of Umbra cultist
2 Twilight Order {night} | Lore cult
2 Jingakh {maraketh} | Maraketh word for outsider
2 Kaivana {karui} | Karui word
2 Rathin {madness} | Huntress word for corruption
b Tala Moana {karui,sea} | Karui greeting
b Thief of Virtue | Sin's title
b Mother of Death {karui,undead} | Hinekora's title
b Father of War {karui,war} | Tukohama's title
2 Monkey God {vaal,wealth} | Kamasa's title
1 Sovereign of Slaughter {karui,war} | Kaom's title
1 Endless Tide
1 Restless Ground
1 Stalking Ruin
1 Razor Dance
1 Choking Miasma
1 Raging Dead
1 Blistering Cold
1 Totem of Costly Might
1 Cranial Thievery
1 Divined Destiny
1 Abyssal Souls
1 Bone Feeders
1 Deck of Fates
1 Fate Cards
1 Cauldron
2 Rite of the Nameless
2 Spreading Darkness
2 Mysterious Rites
2 Between Two Worlds
2 Reborn in Shadow
2 Bring Forth the Unseen
2 Magnanimous Offerings
2 Xesht's Fervour
2 Tear Open the Rift
2 Shape the Chains
2 Swelling Hives
2 Provoke the Swarm
2 Sole Purpose
2 Reality Wound
2 Moment of Risk
2 Trial of Madness
2 Recurring Nightmares
2 Fracturing Mirror
2 Verisium Remnant
2 Runic Inscription
2 Lord of the Pit
2 Stir the Swarm
2 Armaments of Evil
2 Stolen Authority
2 Power Relays
2 Transcendent Progress
2 Royal Prerogative
2 Bloodrite Vestments
2 Shadow Over Ogham
2 Sands of Ruin
2 Death in the Ranges
1 Viscera
1 Wickerman
1 Grim Fates
b Bow
b Quiver
b Mace
b Axe
b Sword
b Staff
b Wand
b Sceptre
b Dagger
b Claw
2 Spear
2 Quarterstaff
2 Crossbow
2 Flail
2 Buckler
2 Talisman
b Strength
b Dexterity
b Intelligence
2 Dodge+Roll
2 Sprint
b One+Shot
b Weapon+Swap
b Flask
2 Charm
2 Spirit
b Energy Shield
b Evasion
b Mana | Resource, blue globe, mana pool
b Life | Health, HP, hit points, red globe, life pool
b Armour
b Block
b Life Leech
1 Critical Strike
2 Critical Hit
1 Ward
1 Spell Suppression
b Totem
b Trap
1 Mine
1 Reflect | Reflected damage, old map mod
b Azmeri | Wildwood, wisps, spirits
b Minion
b Aura
b Warcry
1 Golem
1 Ballista
b Corruption
1 Six+Link
1 Influence
b Fracture
b Portal
b Waypoint
b Stash
b Hideout
b Rage
b Power Charge
1 Fortify
1 Phasing
2 Heavy Stun
2 Combo
2 Parry
b Corpse
b Crafting
b Pinnacle
2 Shapeshift
b Skin
b Supporter+Pack
b Armour+Set | Player term
b Pet
b Trade
b Bossing
b Boss+Rush
b Tink
b Regeneration {nature} | Regen, recovery over time
b Accuracy {hunt} | Accuracy rating, hit chance
b Attack Speed {war} | Faster attacks
b Cast Speed {spirit} | Faster casting
b Area -of -Effect | AoE
b Resistance | Resists, max res
b Fire Resistance {fire} | Resists
b Cold Resistance {cold} | Resists
b Lightning Resistance {lightning} | Resists
b Chaos Resistance {chaos} | Resists
b Penetration {hunt} | Goes through resistance
b Explosion {fire} | Enemies explode
b Full -Life {nature} | Nothing lost
b Ailment {poison} | Ailments
b Socket {forge} | Sockets
b Gem {forge} | Gems
b Implicit | Modifier line
b Explicit | Modifier line
b Quality | Item quality
b Crafting Bench {forge} | Bench craft
b Vendor {wealth} | Vendors, selling
1 Chaos Recipe {wealth,-chaos} | Vendor recipe
b Pack Size {beast} | More monsters
b Clear Speed {war} | Screen clear
b Crowd Control {war} | CC
b Kiting {hunt} | Keep your distance
b Travel -Skill | Movement skills
1 Guard -Skill | Guard skills
1 Vaal -Skill {vaal} | Vaal gems
b Helmet {war} | Armour slot
b Gloves {war} | Armour slot
b Body -Armour {war} | Chest slot
b Amulet {wealth} | Jewellery slot
b Belt {wealth} | Slot
b Shield {war} | Off hand
b Jewel {forge} | Passive tree jewels
1 Tincture {poison} | Worn like a flask
2 Tablet {forge} | Precursor tablets
b Unarmed {war} | No weapon
b Dual Wielding {war} | A weapon in each hand
2 Uncut Gem {forge} | Skill gems to be cut
2 Lineage Support {forge} | Named support gems
2 Immobilise {forge} | Cannot move
2 Critical Weakness {hunt} | Debuff
2 Stealth {night} | Unseen
2 Isolated {night} | Alone
2 Possessed {spirit} | Azmeri spirits
2 Sundered -Armour {war} | Armour broken past zero
2 Decimating Strike {war} | Takes a share of life
2 Final Strike {war} | Last hit of a skill
2 Invocation {spirit} | Stored energy
2 Overencumbered {physical} | Slowed by weight
2 Faerie Fire {spirit,fire} | Debuff
2 Withering -Ground {chaos} | Ground effect
2 Oil -Ground {fire} | Ground effect
2 Thorny -Ground {nature} | Ground effect
2 Momentum Rune {war,kalguur} | Rune
2 Arcane Rune {spirit,kalguur} | Rune
2 Prismatic Rune {forge,kalguur} | Rune
2 Cyclonic Rune {lightning,kalguur} | Rune
2 Opulent Rune {wealth,kalguur} | Rune
2 Bond Rune {oath,kalguur} | Rune
2 Life Rune {nature,kalguur} | Rune
1 Ghost Shroud {spirit,night} | Trickster buff
2 Ancestral Boost {spirit,war} | Stronger slams
2 Crushing Blows {physical,war} | Heavier hits
b ^Nearby | Distance, proximity, how close, tooltip wording
b ^Recently {time} | Within the last 4 seconds, four seconds, tooltip wording
b Rune {kalguur} | Runes, socketed
2 Idol {azmeri} | Idols, socketed
2 Augment {forge} | Augments, socketed
b Catalyst {void} | Catalysts
2 Relic {holy} | Relics
2 Effigy {mist} | Caer Tarth, effigy pieces
2 Medallion {vaal} | Temple medallions
b Slam {physical,war} | Slams
b Slow {cold} | Slowed
b Toughness {forge} | Monster toughness
b Enraged {war} | Enrage, more damage
1 Intangibility {spirit} | Allflame crafting
2 Heat {fire} | Crossbow heat
2 Affinity {fire,cold,lightning} | Trinity
2 Divinity {holy} | Origin Tower
2 Concentration | Witchbane
2 Unravelling {chaos} | Chaos that ignites, freezes and shocks
2 Irradiated {poison} | Higher map level
2 Cleansed {holy} | Cleansed maps
2 Biome {nature} | Grass, forest, swamp, desert
2 Supplies {war} | Army missions
2 Missions {war} | Army missions
1 Wish {fate,maraketh} | Mirage, one of three
b Jade {karui,war,sacrifice} | Greenstone, troop upgrades
2 Jade Carver {karui,forge} | Karui building, jade
1 Corpserot {undead,poison} | Keyword
1 Bitterblood {blood} | Keyword
1 Lamentation {spirit,undead} | Keyword
1 Draugurflame {fire,undead} | Keyword
1 ^Deified {holy,ascension} | Keyword
2 Bloodwell {blood,sacrifice} | Keyword
2 ^Bloodstained {blood,war} | Keyword
2 Adaptation {nature,physical} | Keyword
2 Pacification {holy,oath} | Keyword
2 ^Satiated {blood,wealth} | Keyword
2 ^Ravenous {beast,blood} | Keyword
2 ^Feral {beast,azmeri} | Keyword
2 ^Gigantic {beast,minion} | Keyword
2 Packleader {beast,hunt} | Keyword
2 ^Haunted {undead,spirit} | Keyword
2 ^Snared {hunt,nature} | Keyword
2 ^Surprised {madness,night} | Keyword
2 Reckoning {war,fate} | Keyword
2 Ordnance {war,fire} | Keyword
2 Bombardier {war,fire} | Keyword
2 Targe {war,ezomyte} | Keyword
2 ^Parried {war,physical} | Keyword
2 ^Hasted {hunt,time} | Keyword
2 ^Invigorated {nature,sun} | Keyword
2 ^Siphoned {chaos,void} | Keyword
2 Overflow {sea,poison} | Keyword
2 Whirlwind {lightning,sea} | Keyword
2 ^Bejewelled {wealth,royal} | Keyword
2 Jewellery {wealth} | Keyword
2 Checkpoint {time,exile} | Keyword
2 ^Aligned {fate,sun} | Keyword
2 ^Unaffected {void,physical} | Keyword
2 Empowerment {royal,ascension} | Keyword
2 Efficiency {forge,kalguur} | Keyword
2 Energy {lightning} | Keyword
2 Difficulty {trial} | Keyword
2 ^Adjacent {mist,madness} | Keyword
b Tailwind {lightning} | Faster actions
b Soul Eater {spirit,undead} | Stronger with every kill
b -Maximum Life {nature} | Life pool
b -Maximum Mana | Mana pool
b Life Regeneration {nature} | Life regen
b Mana Regeneration | Mana regen
b Life Recoup {blood} | Damage taken comes back as life
b Energy Shield Recharge {lightning} | Recharge rate, recharge delay
b Block Chance {war} | Attack block
1 Spell Block {war} | Blocks spells
b Evade Chance {night} | Chance to evade
b Damage Reduction {physical} | Physical mitigation
b Elemental Resistance | All res, resists
b -Maximum Resistance | Max res
b Damage Taken {blood} | What still gets through
2 Critical Hit Chance {hunt} | Crit chance
2 Critical Damage Bonus {hunt} | Crit multi, crit multiplier
1 Critical Strike Multiplier {hunt} | Crit multi
1 Critical Strike Chance {hunt} | Crit chance
b Physical Damage {physical} | Phys
b Fire Damage {fire} | Flat fire
b Cold Damage {cold} | Flat cold
b Lightning Damage {lightning} | Flat lightning
b Chaos Damage {chaos} | Flat chaos
b Elemental Damage | Ele damage
b Spell Damage | Spell power
b Attack Damage {war} | Hits with a weapon
b Area Damage | AoE damage
b Projectile Damage {hunt} | Proj damage
b Projectile Speed {hunt} | Proj speed
b Melee Damage {war} | Close range
b Minion Damage {undead} | Minions hit harder
1 Double Damage {war} | Hits twice as hard
b Damage Multiplier | More damage
b Skill Speed {war} | Attack and cast speed
1 Action Speed {war} | Everything you do
b Warcry Speed {war} | Shouts faster
1 Trap Throwing Speed | Trap speed
1 Totem Placement Speed | Totem speed
b Weapon Range {war} | Strike range
b Skill Duration {time} | Effect duration
b Cooldown Recovery Rate {time} | CDR
b Life -on Hit {blood} | Life gain on hit
b Life -on Kill {blood} | Life gain on kill
b Mana -on Kill | Mana gain on kill
b Mana Leech | Leech mana
b Mana Cost | Skill cost
b Curse Limit | Extra curses
b Curse Effect | Curse magnitude
b Aura Effect {holy} | Stronger auras
b Flask Charges | Charges gained, charges used
b Flask Effect | Stronger flasks
1 Utility Flask | Utility flasks
b Life Flask {blood} | Red flask
b Mana Flask | Blue flask
b Frenzy Charge {war} | Green charges
b Endurance Charge {war} | Red charges
b -Maximum Charges {war} | Max charges
b Rage Effect {war} | Stronger rage
b Ailment Threshold | How hard you are to ignite, freeze and shock
2 Ailment Magnitude | Stronger ailments
b Ignite Duration {fire} | Longer burns
b Freeze Duration {cold} | Longer freezes
2 Freeze Buildup {cold} | Freezes sooner
b Shock Effect {lightning} | Stronger shocks
b Chill Effect {cold} | Stronger chills
b Poison Duration {poison} | Longer poison
b Bleeding Duration {blood} | Longer bleeds
1 Damage -over Time Multiplier | DoT multi
b Exposure Effect | Stronger exposure
b Wither Effect {chaos} | Stronger wither
b Blind Effect {night} | Stronger blind
b Stun Duration {war} | Longer stuns
2 Stun Buildup {war} | Stuns sooner
b Stun Recovery {war} | Block and stun recovery
b Hit Chance {hunt} | Chance to hit
b Quiver Effect {hunt} | Bonuses from the quiver
2 Deflection Rating {night} | Deflect
2 Deflect Chance {night} | Deflect
b Item Rarity {wealth} | Rarity -of items found, IIR
b Item Quantity {wealth} | Quantity -of items found, IIQ
b All Attributes | Strength, dexterity and intelligence
b Attribute Requirements | Stat requirements
b Gem Level {forge} | Level -of skill gems
b Global Defences | Armour, evasion and energy shield
1 Omniscience {ascension} | Every attribute in one
1 Devotion {holy} | Templar attribute
b Experience Gain | Exp gained
b Life -on Block {blood} | Life gained when you block
b Block Recovery {war} | Block stun duration
b Stun Chance {war} | Chance to stun
2 Weapon Swap Speed {war} | Swaps faster
2 Deflect Effect {night} | Damage prevented by deflecting
2 Magnitude | How strong an effect is
2 Presence Radius | Presence area
b Average Hit | Average damage
b Damaging Ailment {poison} | Ignite, bleeding and poison
b Non-Damaging Ailment | Chill, freeze, shock and electrocute
1 Hallowing Flame {holy} | Buff
b Aftershock {war} | Slams again
b Leech {blood} | Life leech, mana leech
b Fishing {sea} | Fishing rod, Krillson, angling
1 Exotic Fish {sea} | Fishing, Song of the Sirens
1 Corrupted Fish {sea,vaal} | Fishing
1 Foulborn Fish {sea} | Fishing
1 Abyssal Fish {sea} | Fishing, The Wellhook
1 Scourged Fish {sea} | Fishing
1 Divine Fish {sea,holy} | Fishing
1 Ancient Fish {sea} | Fishing, wishes
1 Unique Fish {sea} | Fishing, Reefbane
1 Dead Fish {sea} | Fishing, The Wellhook
1 Red Herring {sea} | Krillson, fishing
1 Fishing Hole {sea} | Magmatic, bestiary lures
1 Ley Fishing Line {sea} | Winding Pier
b Fishing Line Strength {sea} | How strong the line is
b Fishing Pool Consumption {sea} | How fast a pool runs dry
b Fishing Range {sea} | How far you cast
b Quantity -of Fish Caught {sea} | More fish
b Rarity -of Fish Caught {sea} | Rarer fish
1 Size -of Fish Caught {sea} | Bigger fish
1 Fish Bite Sensitivity {sea} | Talisman
1 Reeling Stability {sea} | Fishing
1 Reeling Speed {sea} | Fishing
1 Fish School Size {sea} | Fishing
1 @Krillson Affection {sea} | Per fish gifted, Krillson
1 @Tasalio's Ire {sea,karui} | Per fish caught
1 Molten One Confusion {sea,fire} | Per fish gifted
b Overkill {war,physical} | Damage past death
b Taunt {war} | Makes enemies attack you
1 Unnerve {madness} | Debuff, more spell damage taken
b Debilitate {physical} | Debuff, deals less damage
1 Intimidate {war} | Debuff, more attack damage taken
1 Alchemist's Genius {wealth} | Flask buff
1 Sacrificial Zeal {sacrifice,holy} | Buff
1 Chaotic Might {chaos} | Buff
b Elusive {night} | Buff
2 Archon {holy,royal} | Buff
2 Jolt {lightning} | Debuff
2 Anaemia {blood} | Debuff, blood loss
2 Neurotoxin {poison} | Debuff
2 Killstreak {war,blood} | Buff for killing
2 Shadowcloak {night} | Buff
2 Waking Nightmare {madness,night} | Debuff
2 Hobble {physical} | Debuff
2 Dismember {blood,physical} | Debuff
2 Petrify {forge} | Turned to stone
b Consecrated -Ground {holy} | Ground effect
1 Profane -Ground {chaos} | Ground effect
2 Desecrated -Ground {undead,chaos} | Ground effect
b Caustic -Ground {poison} | Ground effect
b Burning -Ground {fire} | Ground effect
2 Ignited -Ground {fire} | Ground effect
b Chilled -Ground {cold} | Ground effect
b Shocked -Ground {lightning} | Ground effect
2 Blood -Ground {blood} | Ground effect
2 Presence {royal} | Area around you
2 Surrounded {war} | Many enemies nearby
2 Deflect {war} | Defence, deflection
2 Hazard {fire} | Skills that lie in wait
2 Volatile {chaos,fire} | Orbs that explode
2 Remnant {spirit} | Picked up for a boost
2 Infusion {lightning} | Elemental infusion
2 Perfect Timing {time} | Release at the right moment
b Culling Strike {hunt,blood} | Kills what is nearly dead
2 Ambush {night,hunt} | Stealth attack
b Thorns {nature} | Hurts whoever hits you
2 Tempest Rune {lightning,kalguur} | Rune
2 Moon Rune {night,kalguur} | Rune
2 Oath Rune {oath,kalguur} | Rune
2 Death Rune {undead,kalguur} | Rune
2 Celestial Rune {spirit,kalguur} | Rune
2 Tidal Rune {sea,kalguur} | Rune
2 Soul Rune {spirit,kalguur} | Rune
2 Time Rune {time,kalguur} | Rune
2 Earth Rune {forge,kalguur} | Rune
2 Sky Rune {lightning,kalguur} | Rune
2 Rage Rune {war,kalguur} | Rune
2 Wisdom Rune {fate,kalguur} | Rune
2 Bloodletting Rune {blood,kalguur} | Rune
2 Toxic Rune {poison,kalguur} | Rune
1 Gloom Shrine {night} | Shrine
1 Covetous Shrine {wealth} | Shrine
1 Acceleration Shrine {hunt} | Shrine
2 Greed Shrine {wealth} | Shrine
2 -Spirit of the Owl {azmeri,night} | Azmeri spirit
2 -Spirit of the Serpent {azmeri,poison} | Azmeri spirit
2 -Spirit of the Primate {azmeri,beast} | Azmeri spirit
2 -Spirit of the Boar {azmeri,beast} | Azmeri spirit
2 -Spirit of the Ox {azmeri,beast} | Azmeri spirit
2 -Spirit of the Stag {azmeri,nature} | Azmeri spirit
2 -Spirit of the Cat {azmeri,night} | Azmeri spirit
2 -Spirit of the Fox {azmeri,hunt} | Azmeri spirit
2 Bear -Form {beast,nature} | Shapeshift
2 Werewolf -Form {beast,night} | Shapeshift
2 Wyvern -Form {beast,lightning} | Shapeshift
b Banner {war,oath} | Banner skills
b Valour {war,oath} | Gained with banners
b Mark {hunt} | Mark skills
b Herald {royal} | Herald skills
1 Brand {templar,fire} | Brand skills
1 Link {oath} | Link skills
b Overcapped | Resistance above the maximum
b Unlucky {fate} | Rolled twice, worse kept
b Channelling {spirit} | Hold to keep casting
b Trigger | Triggered skills
b Cooldown {time} | Cooldown recovery
b Reservation | Reserved mana, spirit
1 Shotgunning {physical} | Many projectiles, one target

# beast
b Crocodile | Crocodile's prefix, armour and life
1 Farric Tiger Alpha
1 Farric Lynx Alpha
1 Farric Wolf Alpha
1 Farric Frost Hellion Alpha
1 Farric Flame Hellion Alpha
1 Farric Goliath
1 Farric Goatman
1 Farric Gargantuan
1 Farric Chieftain
1 Farric Pit Hound
1 Farric Taurus
1 Farric Ursa
1 Farric Ape
1 Farric Magma Hound
1 Fenumal Devourer
1 Fenumal Plagued Arachnid
1 Fenumal Queen
1 Fenumal Scorpion
1 Fenumal Scrabbler
1 Fenumal Widow
1 Saqawine Rhoa
1 Saqawine Vulture
1 Saqawine Cobra
1 Saqawine Blood Viper
1 Saqawine Retch
1 Saqawine Rhex
1 Saqawine Chimeral
1 Craicic Maw
1 Craicic Vassal
1 Craicic Savage Crab
1 Craicic Sand Spitter
1 Craicic Shield Crab
1 Craicic Squid
1 Craicic Spider Crab
1 Craicic Watcher
1 Black Morrigan
1 Vicious Hound
b Rhoa
b Vulture
b Crab
b Monkey
b Wolf
b Bear
b Hyena
b Boar
b Spider
b Scorpion
b Serpent
b Bat
b Goat
b Rat
b Stag
b Panther
b Owl
b Raven
1 Ursa
1 Hellion
1 Chimeral
1 Lynx
1 Craicic Chimeral
1 Fenumal Hybrid Arachnid
1 @Saqawal
1 @Farrul
1 @Fenumus
1 @Craiceann
2 Quadrilla
2 Mastodon
2 Silverback
2 Wyvern
2 Baboon
2 Gorilla

# meta
b who: Godslayer = Godslayer | What the exile ends up being called
b who: Demon of Atzoatl = Demon | What Doryani calls you, the player
b who: Exile = Exile, TheExile | You, the player
b thing: Microtransaction = Microtransactions, MTX | MTX, cosmetics, cash shop
b thing: Quality of Life = QualityOfLife, QoL | QoL
b thing: Patch Notes = PatchNotes | Patch, changelog
b thing: Buff = Buffs | Balance changes
b thing: Meta = Meta, MetaBuilds | Best builds
b thing: Build Guide = BuildGuides, Guides | Guide, starter build
b thing: Tier List = TierLists | Rankings
b thing: Passive Tree = PassiveTrees, SkillTrees | Skill tree, passives
b thing: Skill Points = SkillPoints | Passive points
b thing: Stash Tabs = StashTabs, QuadTabs, PremiumTabs | Quad tab, premium tab
b thing: Loot = Loot, Drops | Drops, items
b thing: RNG = RNG, GoodRolls | Luck, random
b thing: DPS = DPS, Damage | Damage per second
b thing: Economy = Economy | Market, prices
b thing: Price Check = PriceChecks | PC, how much is this worth
b thing: Bulk Trade = BulkTrades | Trading, currency exchange
b thing: Whisper = Whispers | Trade whisper, message
b thing: Path of Building = PoB, PathOfBuilding | PoB, build planner
b thing: Spreadsheet = Spreadsheets | Excel, profit tracking
b thing: Wiki = Wiki, WikiTabs | Looking it up
b thing: Hotfix = Hotfixes | Patch, fix
b thing: Teaser = Teasers | Reveal, trailer, spoilers
b thing: Experience = Exp, Experience | XP, exp, levels
b thing: Challenges = Challenges | League challenges, rewards
b thing: Achievements = Achievements | Completionist
b thing: Lore = Lore | Story
b thing: Global Chat = GlobalChat | Chat, trade chat
b thing: Mirror Service = MirrorServices | Mirror item, crafting service
b thing: Minimum Modifier Level = MinimumModifierLevel, MinimumModifier | Crafting text, greater and perfect orbs, item level
b thing: Upfront Cost = UpfrontCosts | Mana cost, price, tooltip
2 thing: Proximal Tangibility = ProximalTangibility | Monster mod, rare mod
b thing: Effective Chance = EffectiveChance, SurpassingChance | Luck, tooltip
2 thing: Expected Knockback = ExpectedKnockback, UnexpectedKnockback | Tooltip, wording
2 thing: Limb Modification = LimbModification | Transcension Device, body part
b thing: Conditional Usage = ConditionalUsage | Tooltip, wording
b thing: Revival Availability = RevivalAvailability | Portals, deaths left, revives
b thing: Item Level = ItemLevel, MaximumItemLevel | ilvl
2 thing: Recruitment Opportunity = RecruitmentOpportunity, Recruitment | Hiring, troops, Varric
b trait: Account Bound = AccountBound | Untradeable, cannot be traded
b trait: Naturally Spawning = NaturallySpawned | Monsters, tooltip
2 trait: Non-Stacking = NonStacking | Does not stack, tooltip
b thing: Movement Speed = MoveSpeed, MovementSpeed | MS, no ms, boots, fast
b thing: Gear = Gear, BetterGear | Equipment, items
b thing: Atlas Strategy = AtlasStrats | Atlas tree, farming strategy
b thing: Guild = Guilds | Clan
b thing: Carry Service = Carries, BossCarries | Boss carry
b thing: Hideout Decorations = HideoutDecor, Decorations | Hideout design
2 thing: Couch Co-op = CouchCoop | Co-op, local multiplayer
2 thing: WASD = WASD | Keyboard movement
b bad: Nerf = Nerfs | Nerfed, balance changes
b bad: Lag = Lag, LagSpikes | Ping, latency
b bad: Crash = Crashes | Client crash
b bad: Server Issues = ServerIssues, Servers | Server down, maintenance
b bad: Login Queue = LoginQueues, Queues | Queue, launch day
b bad: Desync = Desync | Out of sync
b bad: Disconnect = Disconnects | DC
b bad: Loading Screen = LoadingScreens | Load times
b bad: Bug = Bugs | Glitch, broken
b thing: Bug Report = BugReports | Slash bug, reported, glitch
b thing: Bugged Interaction = BuggedInteractions | Buggy mechanic, broken, bug
b thing: Hotfix = Hotfixes | Bug fix, patch
b thing: Slash Command = SlashCommands | Chat commands, /played, /deaths, /oos, /passives, /remaining, /bug
b bad: Scam = Scams | Trade scam
b bad: Experience Loss = ExpLoss | XP penalty, death penalty
b bad: On-Death Effects = OnDeathEffects | Exploding corpses, ground effects
b bad: Power Creep = PowerCreep | Balance
b bad: Price Fixing = PriceFixing | Market manipulation
b thing: MSPaint Build = MSPaintBuilds, MSPaint | Theorycraft, build idea, reddit, before patch notes
b doing: Theorycraft = Theorycrafting | Build idea, on paper, pob
b who: Theorycrafter = Theorycrafter | Build idea, on paper, pob
b thing: Infinite Damage = InfiniteDps | Broken build, billion dps, theorycraft
b thing: Hits Before Death = HitsBeforeDeath | PoB, ehp, theorycraft
b thing: Effective Hit Pool = EffectiveHitPool, EHP | EHP, PoB, effective health pool, effective health pool
b thing: Max Hit Taken = MaxHit, MaxHitTaken | PoB, maximum hit, ehp
b thing: Uptime = Uptime | PoB, buff duration, flasks
b thing: Stun Threshold = StunThreshold | PoB, stun
b thing: Light Radius = LightRadius | PoB, radiance
b thing: Degen = Degens | Damage over time, dot, PoB
b thing: Recoup = Recoup | Recovery, PoB
b thing: Overcapped = Overcaps, OvercappedResists | Resists, over cap, PoB
b who: Twink = Twink | Levelling gear, alt character, hand me downs, leveling uniques
b thing: Heirloom = Heirloom | Levelling gear, inherited, hand me downs, twink
1 who: Surfcaster = Surfcaster | Legacy of Phrecia ascendancy, fishing rod
1 mode: Scuba League = ScubaLeague, Scuba | Allflame, diving, underwater, Valerie, Vesper, bathysphere, lanterns, boat
1 thing: Map Fragments = Fragments, MapFragments | Boss keys, crests, emblems, uber fragments, map device
b thing: Boots = Boots | No movement speed, no ms, ms on boots
b mode: Boat League = BoatLeague | Boat league when, shipping, ships, fishing, kingsmarch, allflame, secrets
b thing: Fishing Secrets = FishingSecrets | Fishing, fish, boat, secrets, rod
b thing: Landmine = Landmines | Merchant tab trap, one overpriced item among many, trade scam
b mode: Minesweeper = Minesweeper | Merchant tab landmines, overpriced listings, bulk buying
b bad: Overpriced = Overpricing | Merchant tab trap, wrong currency
b thing: Booby Trap = BoobyTraps | Traps, mines, ambush
b thing: Tripwire = Tripwires | Traps, mines, ambush
b bad: Insurance Fraud = InsuranceFraud | Insurance, scam, claim
b bad: Fraud = Fraud | Scam, forgery, tax fraud
b who: Con Artist = ConArtist | Scammer, fraud, swindler
b bad: Visual Clutter = VisualClutter | Can't see anything
b bad: Burnout = Burnout | Tired of the league
b bad: Rollback = Rollbacks | Server rollback
b bad: Delay = Delays | League delay, postponed
b bad: Bad Luck = BadLuck, BadRolls | RNG, unlucky
b bad: Inventory Management = InventoryTetris, FullInventory | Inventory, bag space
b bad: Rare Mob = RareMobs | Rares, monster mods
b mode: Endgame = Endgame | Maps, atlas
b mode: Campaign = Campaign, ActOne | Acts, story
b mode: Trade League = TradeLeague | Softcore trade
b mode: Private League = PrivateLeague, PrivLeague, PL, PrivLig~, PreevLeeg~, Ligma~, Leaguema~, Liggy~, Privy~, PrivvyLeeg~, Leegma~, LigmaLeague~, PreevLig~, PrivyLeegue~ | PL, custom league, fresh start
b thing: Fresh Start = FreshStarts | New league, fresh economy, league start
b thing: Le Toucan = LeToucan, Toucan, PraiseToucan, TwoCan~, ToucanSamurai~ | Praise, global chat, ASCII bird
b thing: The Vision = Vision, TheVision, Vishun~, TheVizhun~ | friction, nerfs, design
b mode: Beta = Beta, ClosedBeta | Early access, testing
2 mode: Early Access = EarlyAccess, EarlyAccess, ZeroDotSix, EA, EarlyExcess~, EarlyAxes~, ZeroDotSux~, OneDotOhNo~, EarlyAxeCess~ | EA, 0.6, 1.0, zerodotsix, zero dot six, 0.7, still early access
b mode: Town = Town | Trading in town, AFK
b mode: Tutorial = TheTutorial | New player
b mode: Ladder = TheLadder | Rankings, race
b mode: Day One = DayOne | Launch day, league start
b mode: Low Maps = LowMaps, WhiteMaps | White maps, low tier maps
b doing: Grinding = Grinding | Grind, farm
b doing: Leveling = Leveling | Levelling, exp
b doing: Mapping = Mapping | Maps, endgame
b doing: Racing = Racing | Race, ladder
b doing: Farming = Farming, CurrencyFarming | Farm, currency
b doing: Speedrunning = Speedrunning | Speedrun
b mode: Any% = AnyPercent, AnyPercentRun | any percent, speedrunning term, finish as fast as possible
b mode: Glitchless = Glitchless | speedrunning term
b mode: Time Trial = TimeTrial, TimeAttack | time attack, rta, speedrunning term
b mode: Week One = WeekOne | first week, league start
b mode: Hour One = HourOne, FirstHour | first hour, league start, launch
b thing: World First = WorldFirst, ServerFirst | first kill, race, wf, server first
b thing: World Record = WorldRecord | wr, speedrunning term, fastest time
b thing: Personal Best = PersonalBest, PB | pb, pr, speedrunning term, fastest time
b thing: Gold Split = GoldSplit, SumOfBest | splits, sum of best, speedrun timer
b bad: Enrage Timer = EnrageTimer, HardEnrage | dps check, raid boss, time limit
b bad: Time Gate = TimeGate | timegating, timegated, daily limit
b bad: Login Queue = LoginQueue | launch day, server queue, position in queue
b doing: Theorycrafting = Theorycrafting | Build planning
b doing: Flipping = Flipping, CurrencyFlipping | Buy low sell high, trade
b doing: Rerolling = Rerolling | Reroll, new character
2 thing: Holten Files = HoltenFiles, Holten | holten, temple exploit, release the files
2 thing: Path of Temple = PathOfTemple, PathOfDivine | vaal temple, 0.4, divine circus
2 thing: Meaningful Combat = MeaningfulCombat | 0.2, dawn of the hunt, combat
2 thing: Magic Gear = MagicGear, BlueItems | blue items, act 2, 0.1, no loot
2 thing: Desecration = Desecration, OneMoreBone | desecrate, one more bone, abyss crafting, 0.3
2 doing: Dodge Rolling = DodgeRolling, RollSimulator | roll simulator, elder of exile, souls
2 thing: Tornado Bird = TornadoBird | trial of chaos, 0.1
2 thing: Rune Math = RuneMath | runes of aldur, 0.5, spreadsheet
2 mode: Waiting Room = WaitingRoom, CopiumCalendar | waiting for 1.0, 0.5, maintenance
2 who: Team Bear = TeamBear, Werebear | werebear, druid
2 who: Team Wolf = TeamWolf | werewolf, druid
1 who: Heist Main = HeistMain, DoorWatcher, ZeroHpRat | heist, doors, rogues, door opening simulator, ZHP, rat build
1 who: Mole People = MolePeople, MolePerson, MoleKing, DeepDelver | delve main, deep delve, mole man
1 who: No-Hit Runner = NoHitter, NoHitRunner | sanctum main, no hit, sanctum runner
1 who: Conspiracy Board = ConspiracyBoard, CorkBoard, RedString | betrayal main, syndicate main, cheat sheet
b who: Remnant Reader = RemnantReader, BombSquad, RogIsPog | expedition main, rog, rog is pog
1 who: Gardener = Gardener, CropFarmer | harvest main, crops, lifeforce, farmer
1 thing: Tower Defence = TowerDefence, BlightTowers | blight main, tower defense, AFK, towers
b who: Hideout Warrior = HideoutWarrior, Flipper | flipper, crafter, trader, hideout
b thing: Path of Excel = PathOfExcel, ExcelSheets | excel, spreadsheet, profit tracking
b thing: Slot Machine = SlotMachine, FavourReroll | ritual main, ritual reroll, favours, gambling
b doing: Zooming = Zooming | Zoom, fast, speed
b doing: Gambling = Gambling | Gamble, gwennen
b doing: Min-Maxing = MinMaxing, MinMaxed, MinMaxer | Optimise, minmax, min max, minmaxed, min maxed, min maxing
b doing: Alt-Tabbing = AltTabbing | Alt tab
b doing: No-Lifing = NoLifing | No life, all day
b thing: Pog = Pog, Poggers, PogChamp | poggers, pogger, twitch, stream chat
b thing: Big W = BigW, MassiveW, HugeW | W, dub, win, twitch, stream chat
b thing: Big L = BigL, MassiveL, HugeL | L, loss, took the L, twitch, stream chat
b thing: Sadge = Sadge | sad, emote, twitch
b thing: KEKW = Kekw, Omegalul | lul, laugh, emote, twitch
b thing: Twitch Chat = TwitchChat | chat, stream, viewers
b doing: Malding = Malding | mad, balding, raging, twitch
b thing: Let Him Cook = LetHimCook | cooking, cooked, twitch
b who: Streamer = Streamer | Twitch, content creator
b thing: Streamer Client = StreamerClient, GoodClient, StreemerClient~, SteamerClient~ | special client, better drops, normal client, rigged
b who: Crafter = Crafter, MirrorCrafter | Crafting
b who: Price Fixer = PriceFixer | Market manipulation
b who: Scammer = Scammer | Trade scam
b who: Loot Goblin = LootGoblin | Loot, greedy
b who: Whale = Whale, MTXWhale | Big spender, supporter packs
b who: Noob = Noob, Newbie | New player, beginner
b who: Veteran = Veteran | Old player, beta player
b who: Racer = Racer | Race, ladder
b who: Bot = Bot | Botting
b who: Aurabot = Aurabot, SupportMain | Support, party play
b who: Guild Leader = GuildLeader | Guild master
b who: Beta Tester = BetaTester | Playtest
b who: Backseat Gamer = BackseatGamer | Chat, advice
b who: Tryhard = Tryhard | Sweat
b who: Zoomer = Zoomer | Speed, fast mapping
b who: Slacker = Slacker | Still in campaign
b trait: Solo Self-Found = SSF, SelfFound | SSF, solo self found, no trading
b trait: Softcore = Softcore | SC
b trait: Free to Play = FreeToPlay | F2P, no money spent
b trait: Off-Meta = OffMeta | Homebrew, own build
b trait: Casual = Casual | Weekend player, dad gamer
b trait: Melee = Melee | Melee build, close range
b trait: Undergeared = Undergeared | Bad gear
b trait: Underleveled = Underleveled | Too low level
b trait: AFK = AFK | Away from keyboard
b trait: Tilted = Tilted | Angry, rage quit
b trait: Overpowered = Overpowered, OP | OP, broken build

# build
b build: Essence Drain Contagion = EDC | EDC, ED contagion, chaos dot
b build: Low Life = LL, LowLife | LL, low health
1 build: Blink Arrow Mirror Arrow = BAMA | BAMA, bow clones
1 build: CoC Ice Nova = CoCIceNova | Cast on crit, cospri
1 build: CWDT Loop = CWDTLoop, WardLoop | Ward loop, wardloop, cast when damage taken loop
b build: Magic Find = MF, MagicFind | MF, rarity, quantity
b build: Damage over Time = DoT, DamageOverTime | DoT
b build: Crit = Crit, CritBuild | Critical strikes
b build: Self-Cast = SelfCast | Caster, spells
b build: Max Block = MaxBlock | Block cap
1 build: Max Res = MaxRes | Max resistances, res stacking
b build: Chaos Damage over Time = ChaosDoT | Chaos dot
1 build: Ele Hit = EleHit | Elemental hit
b who: Stat Stacker = StatStacker, AttributeStacker | Stat stacking, attribute stacking, attribute stacker
b who: Strength Stacker = StrStacker | Strength stacking, str stacking
b who: Int Stacker = IntStacker | Intelligence stacking, int stacking, howa
b who: ES Stacker = ESStacker | Energy shield stacking
b who: Mana Stacker = ManaStacker | Mana stacking, archmage
b who: Armour Stacker = ArmourStacker | Armour stacking
b who: Charge Stacker = ChargeStacker | Charge stacking
1 who: Aura Stacker = AuraStacker | Aura stacking
b who: Rage Stacker = RageStacker | Rage stacking
b who: Boss Killer = BossKiller, Bosser | Bossing, uber killer
b who: Mapper = Mapper | Map clearer
1 who: Autobomber = Autobomber | Herald autobomb
1 who: Wander = Wander, WandUser | Wand build, power siphon, kinetic blast
b who: Slammer = Slammer | Slam build, warcry slams
b who: Bleeder = Bleeder, BleedBow | Bleed build
b who: Igniter = Igniter | Ignite build, burning
b who: Poisoner = Poisoner | Poison build
b who: Trapper = Trapper | Trap build
1 who: Miner = Miner | Mine build
b who: Totem Player = TotemPlayer | Totem build
b who: Minion Player = MinionPlayer | Minion build, summoner, necro
1 who: Zoomancer = Zoomancer | Raise zombie build
1 who: Golemancer = Golemancer | Golem build
b who: Bow Player = BowPlayer | Bow build, archer
1 build: Cyclone Shockwave = CycloneShockwave, Shockwave | CwS, shockwave cyclone, cyclone slayer
1 build: Righteous Fire Chieftain = RFChieftain, RFChief | RF Chieftain, RF Chief, RF Jugg
1 build: Lightning Arrow Deadeye = LADeadeye | LA Deadeye
2 build: Lightning Arrow Deadeye = LADeadeye | LA Deadeye
1 build: Toxic Rain Pathfinder = TRPathfinder, TRPF | TR Pathfinder, TR PF
1 build: Explosive Arrow Ballista = EABallista | EA Ballista, EA totems, EA Champion
1 build: Poison SRS = PoisonSRS | Poison summon raging spirit, SRS Necromancer
1 build: Poison Animate Weapon = PoisonAW | Ranged animate weapon, poison ranged animate weapon
1 build: Ethereal Knives Shrine Stacker = EKShrines | EK Shrine, EK Shrine Stacker
1 build: Penance Brand Ignite = PenanceIgnite | Penance brand elementalist, ignite brand
1 build: Kinetic Fusillade Ballista = KFBallista | KF Ballista, KF totems
1 build: Holy Flame Totem Hierophant = HFT, HFTHiero | HFT, holy flame totem
1 build: Storm Burst Totems = StormBurstTotem | Storm burst totem, storm burst hierophant
1 build: Spectre Necromancer = SpectreNecro | Spectres, spectre summoner
1 build: Zombie Necromancer = ZombieNecro | Zombies, carrion golems and zombies
1 build: Boneshatter Juggernaut = BoneJugg | Boneshatter Jugg
1 build: Flicker Strike Slayer = FlickerSlayer | Flicker Slayer, flicker berserker
1 build: Raise Spider = SpiderArmy, RaiseSpider | Raise spider occultist, arakaali's fang
1 build: Moonfall = Moonfall | Moonfall slayer
1 build: Forbidden Engine = ForbiddenEngine | Forbidden engine occultist
1 build: Arctic Salvo = ArcticSalvo | Arctic salvo elementalist
b build: Minion Army = MinionArmy | Minion army lich, minion army infernalist, chaos minion army
2 build: CoC Comet = CoCComet | Cast on crit comet, frostbolt comet
2 build: Lightning Minions = LightningMinion | Lightning minion lich, lightning minion shaman
2 build: ChronoNova = ChronoNova | Nova chronomancer
2 build: Snap Comet = SnapComet | Snap and comet, comet stormweaver
2 build: Oil Barrage Wyvern = OilWyvern | Oil barrage, wyvern
2 build: Flameblast Oil Grenade = OilFlameblast | Oil grenade flameblast
2 build: Shield Wall Warbringer = ShieldWall | Shield wall titan
2 build: Bear Shaman = BearShaman | Walking calamity shaman, shapeshift bear
2 build: Werewolf Oracle = WolfOracle | Wolf oracle, lunar assault werewolf
2 build: Plant Druid = PlantDruid | Plants, entangle oracle, plant oracle
2 build: Trap Infiltrator = TrapInfiltrator | Dart trap infiltrator, freezing trap infiltrator
1 who: Life Stacker = LifeStacker | Life stacking
1 who: Shrine Stacker = ShrineStacker | Shrine stacking
1 who: Aurabot = Aurabot | Aura bot, support build
2 who: Buff Stacker = BuffStacker | Buff stacking, galvanic buff stacker
2 who: Grenadier = Grenadier | Grenade build, grenades
b who: League Starter = LeagueStarter, LeagueStart, Starter | Starter build, league start
`;

// What players call things: <shorthand>[,<shorthand>]=<name in the lists>. Searchable, and used in names when the
// entry is picked. A ~ in front means searchable only.
window.NOE_SHORTHAND = `
CI=Chaos Inoculation;RT=Resolute Technique;EB=Eldritch Battery;MoM=Mind Over Matter;BM=Blood Magic;IR=Iron Reflexes
EO=Elemental Overload;EE=Elemental Equilibrium;AoF=Avatar of Fire;GR=Ghost Reaver;VP=Vaal Pact;ZO=Zealot's Oath
PB=Point Blank;PA=Perfect Agony;PT=Precise Technique;WD=Wind Dancer;CD=Crimson Dance;GB=Giant's Blood;HP=Hollow Palm Technique
~US=Unwavering Stance;~AB=Ancestral Bond;~GD=Ghost Dance;~CTA=Call to Arms
ED=Essence Drain;RF=Righteous Fire;LA=Lightning Arrow;TS=Tornado Shot;LS=Lightning Strike;LS=Lightning Spear;MS=Molten Strike
FB=Frost Blades;~FB=Fireball;~IS=Ice Shot;ST=Spectral Throw;SST=Spectral Shield Throw;TR=Toxic Rain;CA=Caustic Arrow
EA=Explosive Arrow;EQ=Earthquake;FR=Forbidden Rite;DD=Detonate Dead;VD=Volatile Dead;BL=Ball Lightning;~IN=Ice Nova
SRS=Summon Raging Spirit;AW=Animate Weapon;HoA=Herald of Agony;HoT=Herald of Thunder;HoI=Herald of Ice;~HoAsh=Herald of Ash
BV=Blade Vortex;BF=Bladefall;~BF=Blade Flurry;EK=Ethereal Knives;KB=Kinetic Blast;KF=Kinetic Fusillade;PS=Power Siphon
LC=Lightning Conduit;GC=Glacial Cascade;VF=Volcanic Fissure;~GS=Ground Slam;~SS=Static Strike;IB=Infernal Blow;FP=Freezing Pulse
DI=Divine Ire;WO=Winter Orb;PConc=Poisonous Concoction;PBoD=Penance Brand of Dissipation;~PB=Penance Brand;HotG=Hammer of the Gods
GMP=Greater Multiple Projectiles;HFT=Holy Flame Totem;HoP=Herald of Purity;WB=Whirling Blades;LW=Lightning Warp;OoS=Orb of Storms;EoW=Eye of Winter;BoR=The Bringer of Rain;RoA=Rain of Arrows;TotA=Trial of the Ancestors
~CF=Corrupting Fever;~EH=Elemental Hit;~WoC=Wave of Conviction;~IC=Immortal Call;~VB=Void Battery;~KotF=Keepers of the Flame;~HoB=Herald of Blood;~FD=Flame Dash;~SB=Storm Brand;~VS=Viper Strike;~CP=Consecrated Path;~SA=Scourge Arrow
TF=Tempest Flurry;~FS=Flicker Strike;CWDT=Cast when Damage Taken;CoC=Cast On Critical Strike;CoC=Cast on Critical
CwC=Cast while Channelling;~CoD=Cast on Death;CoMD=Cast on Minion Death;HH=Headhunter;MB=Mageblood;HoWA=Hand of Wisdom and Action
ES=Energy Shield;~Squire=The Squire;~Shavs=Shavronne's Wrappings;~Shako=Forbidden Shako
~Jugg=Juggernaut;~Chief=Chieftain;~Chrono=Chronomancer;~Zerker=Berserker;~Necro=Necromancer;~Inquis=Inquisitor;~Hiero=Hierophant;~Champ=Champion;~Glad=Gladiator
~Occy=Occultist;~Sabo=Saboteur;~PF=Pathfinder;~Ele=Elementalist;~Sin=Assassin
`;

// Joke spellings: <name in the lists>=<spelling>,<spelling>. Searchable, but only used in Silly names.
window.NOE_JOKES = `
Microtransaction=MicroTaxAction,Emteeex
Quality of Life=KwalityOfLyf,QuallyLife;Patch Notes=PatchNopes,PetchNoats,PatchNerfs;Buff=Boof,Buffalo,Buffy
Meta=Meeta,Metuh,Mehta;Build Guide=BildGide,GuideDaddy;Tier List=TearList,TierLisp;Passive Tree=PassiveTwee,BigTree,TreeWithDots
Stash Tabs=StashTubs,StonksTabs,StashDebt;Loot=Lewt,Loote,Looty,Shinies;RNG=Arrengee,RNJesus,RNGeezus;DPS=DeePeeEss,Dipps,Deeps
Economy=Eggonomy,Econoomy;Price Check=PriceChonk,PrycChek;Whisper=Whisker,Wisper,PsstPsst;Path of Building=PoBby,PathOfBob,PobAndy
Spreadsheet=Spreadshiet,SpreadSheep;Wiki=Wookie,Wikki;Hotfix=HotFricks,Hotfox,NotFix;Teaser=Tweezer,Teezer
Experience=Expy,Eggsperience;Challenges=Chonklenges,Chullenges;Lore=Loar,LoreWhomst;Global Chat=GlobalChad,GlobalChatter
Mirror Service=MirrorServus,MurrorService;Movement Speed=MoovSpeed,ZoomSpeed,LegSpeed;Gear=Geer,Gearz,Drip;Guild=Geeld,Gilded
Carry Service=CurryService,KerryService;Hideout Decorations=HideousDecor,HideyDecor
Nerf=Nurf,Nerfherder,Nerfed;Lag=Laggy,Lagerino,Lagzilla;Crash=Krash,Crashy,CrashBandito;Server Issues=SirverIssues,ServerTissues
Login Queue=LoggingQueue,LoginQueQue;Desync=Deestink,DeSink,DeSank;Disconnect=Dizconnect,Discombobulate;Loading Screen=LoadingScream,LodingScrn
Bug=Bugge,Buggy,NotABug;Scam=Scammo,Skam,Scamalot;Experience Loss=ExpLoose,ByeByeExp;Power Creep=PowerCreeper,PowerCrepe
Burnout=Burnoot,Burntoast;Rollback=Rollbeck,RollyBack;Bad Luck=BadLuke,BadLukk;Inventory Management=InventoryMess,PocketTetris;Rare Mob=RareBlob,RawMob
Endgame=Endgaem,Eggame;Campaign=Champagne,Campain,Campfire;Trade League=TradeLeeg,TraydLeague;Fresh Start=FreshFart,FleshStart,FreshTart
Beta=Bayta,Beeta;Town=Toun,TownDowntown;Tutorial=Toot,TwoTutorial;Ladder=Ladder,Latter,LadderSadder;Day One=DayWan,DayYawn,DayOneish;Low Maps=LoMaps,SlowMaps
Grinding=Grindage,Grynding;Leveling=Levelling,Leffeling;Mapping=Nappin,Mappin,Flapping;Farming=Farmin,Pharming,Farting;Gambling=Gamblin,Gambolling,Gumbling
Speedrunning=SpeedWalking,Speedrunnin;Flipping=Flippin,FlipFlopping;Zooming=Zoomies,Zoomin;Rerolling=Rerollin,Reeeerolling;Min-Maxing=MinMackin,MidMaxing;No-Lifing=NoLyfing,YesLifing
Streamer=Steamer,Screamer,Streemer;Crafter=Krafter,Crapter,Craftsy;Scammer=Skammer,Scamster;Loot Goblin=LootGobbler,LootGoober;Whale=Whayle,Wail,Whalelord;Noob=Nub,Newb,Nooblet,Boon
Veteran=Vet,Veterinarian;Racer=Eraser;Bot=Bawt,Botty;Aurabot=Orabot,AuraButt,Aurabro;Tryhard=Trihard,TryHarder,Cryhard;Zoomer=Zoomba,Zoomr;Slacker=Slackr,Snacker
Solo Self-Found=SoloShelfFound,SelfishFound,EssEssEff;Softcore=Sofcore,SoftServe,Softy;Hardcore=Hardcorn,Hardcoar,Ripcore;Free to Play=FreeToPay,FreeToCry;Casual=Cashewal,Kasual,Casuwul;Melee=Mealy,Meelay,Muhlee;AFK=Ayeffkay,BeeArrBee;Tilted=Tiltowers,Teelted;Overpowered=Overcooked,Owerpowered
Low Life=LoLife,LowLyfe;Magic Find=MagikFind,MagicFinger;Damage over Time=DottyDot,DamageOverTea;Crit=Crittle,Kritz,Crittr;Max Block=MaxBlok,Blockbuster;Minion Army=MinyunArmy,MinionBarmy;League Starter=LeegStarter,LeagueFarter
Boss Killer=BossTickler,BossKeeler;Mapper=Mappy,Napper;Autobomber=Autobumber;Slammer=Slamma,Slamwich;Totem Player=TowtemPlayer,Tootem;Stat Stacker=StatSnacker,StattyStack;Zoomancer=Zoomancy,Zumba;Bow Player=BoePlayer,Pewpewer
Witch=Wich,Weetch,Sandwitch;Marauder=Marawder,Marooder,Mahrauder;Ranger=Raynger,Danger;Duelist=Doolist,Jewelist,Dueliced;Templar=Tempura,Templur,Temploar;Shadow=Shadoo,Shaddow,Shadoodle;Scion=Skion,Cyan,Psyon
Monk=Munk,Chipmonk;Mercenary=Merkenary,Mercy;Huntress=Hauntress,Huntrix;Sorceress=Saucers,Sorcy,Sauceress;Warrior=Worrier,Warriyor;Druid=Droolid,Drood,Dru
Juggernaut=Juggernut,Juggernot,Juggie;Berserker=Berzerker,Bizurker,Bezerkr;Chieftain=Cheeftain,Chiefton,Beeftain;Deadeye=Deadguy,Deddeye,Dadeye;Pathfinder=Pathfindr,Mathfinder,Bathfinder;Warden=Wardin,Wardrobe
Necromancer=Neckromancer,Nekromancer,Neckbeard;Occultist=Occulist,Okkultist,Octopist;Elementalist=Elemenopee,Elementaryist;Slayer=Slaya,Sleigher,Sleyer;Gladiator=Gladiatoe,Gladihater,GladIAteHer;Champion=Champignon,Champeen,Chimpion
Inquisitor=Inquizitor,Inkwizitor;Hierophant=Hieroelephant,Hyrofant;Guardian=Gardenian,Gourdian;Assassin=Asasin,Sassassin;Trickster=Twixter,Trixter;Saboteur=Sabotoor,Sabotage;Ascendant=Assendant,Pendant
Titan=Tighten,Tatertot;Invoker=Invoicer,Invokr;Stormweaver=Stormbeaver,Snoreweaver;Chronomancer=Cronutmancer,Crumbomancer;Infernalist=Infurnace;Witchhunter=Wichhunter,WitchPunter;Lich=Leech,Lichen;Amazon=Amazin,AmazonPrime;Ritualist=Riddlist,Rituwualist;Shaman=Shamwow,Shayman
Cyclone=Sighclone,Cycloan,Spinny,Beyblade;Righteous Fire=RiteousFire,RighteousFryer,WalkAndBurn;Lightning Arrow=LighteningArrow,ZapArrow,ZappyArrow;Tornado Shot=TornaydoShot,TomatoShot;Essence Drain=EssenceDrayn,AbsenceDrain;Contagion=Contagiun,Contajin
Fireball=Fyrball,Furball,Fireballs;Frostbolt=Frostbutt,Frostbowl;Spark=Sperk,Sprak;Arc=Ark,Arrrc;Boneshatter=Bonesplatter,Bonechatter;Earthquake=Earthcake,Erfquake;Flicker Strike=FlickyStrike,FlickerSneeze;Leap Slam=LeapSpam,HopSlam
Toxic Rain=ToxicRayne,TaxicRain;Detonate Dead=DonateDead,DetonateDad;Ball Lightning=BawlLightning,BallsLightning;Raise Zombie=RaiseZombro,PraiseZombie;Raise Spectre=RaiseSpectacle,RaiseSpecs;Ice Nova=IceNovuh,RiceNova;Molten Strike=MoltenStroke,MeltyStrike
Rolling Slam=RollySlam,RollingSpam;Lightning Spear=LightningSpare,ZapSpear;Blade Vortex=BlaydVortex,BladeCortex;Explosive Arrow=ExplodyArrow,BoomArrow;Forbidden Rite=ForbiddenRight,ForbiddenRice;Penance Brand=PennantsBrand,PantsBrand;Lightning Strike=ZapStrike,LightningStrife
Chaos Inoculation=ChaosInocuwhat,KayossInoc,OneHpAndy;Mind Over Matter=MindOverMutter,MineOverMatter;Resolute Technique=ResoluteTechnically,NoCritsPls;Blood Magic=BludMagic,FloodMagic;Eldritch Battery=EldritchBattery,EldritchBuffet;Acrobatics=Acrobatix
Kitava=Kitty,Kittava,Kitavuh;Kitava, the Insatiable=Kitty,Kittava,Kitavuh;Sirus, Awakener of Worlds=Serious,Sirius,DieBeamGuy;The Maven=Mayven,Mavin,MavenMcMavenface;Atziri=Atzeeree,Atziwee,Catziri;Atziri, Queen of the Vaal=Atzeeree,Atziwee,Catziri
The Shaper=Shapey,Shapur,Shapoopy;The Elder=Eldur,OldGuy,Eldest;Uber Elder=UberEats,UberDriver;Hillock=Hilluck,Hillbilly;Izaro=Lizaro,Izzaro,ZaroZaro;Brutus=Brootus,Bruteus;Merveil, the Siren=Marvel,Mervin
Piety=Pie,Pietyful,Pietea;Dominus=Dominos,Dominoose;Malachai=Malachi,Mallakai,MalaChai;Innocence=Innosense,Innoscents;Zana=Zanna,Zanner,Zannah;Kirac=Kirack,Keyrack;Einhar=Einhorn,Einhair,FirstOnes;Navali=Navally;Alva=Elvah,Alvah,Alvin
Niko=Nikko,Neeko;Cassia=Cassy,Cashia;Jun=Joon,June;Una=Yoona,Uno;Doryani=Doryarny,Dorito,Doriani;Count Geonor=CountGeoguessr,CountGenoa;Jamanra=Jamanji,Jamanrah;The Bloated Miller=BloatyMiller,BloatyMcBloat
Mageblood=Magemud,Mageblud,MyMageBlud,Mageflood;Headhunter=Hedhunter,Headhonker,Headcounter;Tabula Rasa=TabulaRaisin,TabbyRasa,TabulaRizza;Kaom's Heart=KaomsFart,KaomsHart;Goldrim=Goldrum,Moldrim
Divine Orb=Diviner,Dyvine,Devine,Divvy;Chaos Orb=Kayoss,Chayos,Chowder;Exalted Orb=Egzalt,Exhalted,Exhausted;Mirror of Kalandra=MurrorKalandra,MirrorOfCalendar,Mirrah;Vaal Orb=Vawl,Vaaaal,Waffle;Orb of Alchemy=Alky,Alchy;Orb of Annulment=Anull,Annoolment;Scroll of Wisdom=ScrollOfWizdum,WisDumb;Portal Scroll=PortalStroll,PortleScroll
Covens of Umbra=Ovens,Cuvvins,CovensOfUmbrella,Umbrella;Curse of the Allflame=Allflamey,Lallflame,Scuba,ScubaLeague;Mirage=Meeraj,Marriage;Breach=Beach,Breech,Breeches;Delirium=Dilirium,Deliriyum;Ritual=Riduwul,Ritchual;Harvest=Hairvest,Horvest;Heist=Hayst,Hiest;Expedition=Eggspedition,Expedishun
Blight=Blite,Bligh;Abyss=Abiss,Abyssmal;Betrayal=Betrayl,Betraywhal;Delve=Delf,Dwelve;Sanctum=Sanctumtum,Sankdum;Legion=Leejun,Lesion;Ultimatum=Ultimayto,Ultimatom;Conquerors of Wraeclast=CoW,HolyCoW,MooOfWraeclast,Mooquerors,CowquerorsOfMoo,Conkers,Konkerers
Energy Shield=EnergySheeld,EnergyYield;Armour=Armoor,Armer,NotEnoughArmour;Evasion=Evashun,Invasion,TaxEvasion;Flask=Flassk,Flusk,Phlask;Rhoa=Rowa,Rhoarhoa,Chimken;Goatman=Gotman,Goatmang;Wraeclast=Raycast,Wraecless,Wreckless;Oriath=Oreo,Oriaff,Oryath;Waystone=Weighstone,Waystoned;Karui=Karooey,Curry
`;

// What opens the way to a boss (PoE1): map fragments, crests, invitations. A boss and its keys can bring each other up
window.NOE_KEYS = {
  "The Shaper": ["Fragment of the Hydra", "Fragment of the Chimera", "Fragment of the Minotaur", "Fragment of the Phoenix", "Key to the Crucible", "Cosmic Fragment"],
  "The Elder": ["Fragment of Purification", "Fragment of Constriction", "Fragment of Eradication", "Fragment of Enslavement", "Key to Decay"],
  "Uber Elder": ["Fragment of Knowledge", "Fragment of Shape", "Fragment of Emptiness", "Fragment of Terror", "Maddening Object", "Decaying Fragment"],
  "Sirus, Awakener of Worlds": ["Al-Hezmin's Crest", "Baran's Crest", "Drox's Crest", "Veritania's Crest", "Crest of the Elderslayers", "Awakening Fragment"],
  "Zorath, Vile Assembled": ["Zorath's Eye of Malevolence", "Zorath's Eye of Authority", "Zorath's Eye of the Inevitable", "Zorath's Eye of the Endless"],
  "The Maven": ["The Maven's Writ", "Reality Fragment"], "The Eater of Worlds": ["Devouring Fragment"], "The Searing Exarch": ["Blazing Fragment"], "Venarius": ["Synthesising Fragment"],
  "Incarnation of Neglect": ["Echo of Loneliness", "Lonely Fragment"], "Incarnation of Fear": ["Echo of Trauma", "Traumatic Fragment"], "Incarnation of Dread": ["Echo of Reverence", "Reverent Fragment"],
  "The King in the Mists": ["An Audience With The King"], "Oshabi": ["Sacred Blossom"], "Catarina, Master of Undeath": ["Syndicate Medallion"], "Saresh, of the Weeping Black": ["The Black Barya"], "The Coven Queen": ["Cursed Poppet"],
  "It That Was Esh": ["Hivebrain Gland"], "It That Was Tul": ["Hivebrain Gland"],
  "General Marceus Lioneye": ["Timeless Eternal Emblem"], "Hyrri Ngamaku": ["Timeless Karui Emblem"], "Aukuna, the Black Sekhema": ["Timeless Maraketh Emblem"], "Cardinal Sanctus Vox": ["Timeless Templar Emblem"], "Viper Napuatzi": ["Timeless Vaal Emblem"]
};

// Divination cards (PoE1): card=what it turns into*how many it takes. From poedb's card list
window.NOE_CARDS = "Hope=Prismatic Ring*5;Death=Mon'tregul's Grasp*4;Loyalty=Orb of Fusing*5;The Traitor=Corrupted Wand*4;The Stormcaller=Agnerod Staff*4;Rebirth=Charan's Sword*27;Forbidden Power=Balefire*4;The Fathomless Depths=Lightpoacher*8;Perfection=Shaper Jewellery*5;The Awakened=Influenced Jewellery*6;Winter's Embrace=Circle of Fear*2;Duality=Body Armour*2;The Leviathan=Maven Item*7;Last Stand=The Surrender*3;Apocalypse=Eyes of the Greatwolf*2;Divine Shard=Divine Vessel*2;Three Faces in the Dark=Chaos Orb*7;The Doctor=Headhunter*8;The Hermit=Lifesprig*9;The Scholar=Scroll of Wisdom*3;The Brittle Emperor=Voll's Devotion*8;The Poet=Blood of Corruption*9;The Fiend=Headhunter*11;Vinia's Token=Orb of Regret*5;The Hunger=Taste of Hate*9;The Hoarder=Exalted Orb*12;The Drunken Aristocrat=Divination Distillate*8;The Sun=Rise of the Phoenix*7;The Scarred Meadow=Wake of Destruction*9;The Gemcutter=Gemcutter's Prism*3;Chaotic Disposition=Chaos Orb;Lucky Connections=Orb of Fusing*7;The Feast=Romira's Banquet*5;Rain of Chaos=Chaos Orb*8;The Watcher=Crown of Eyes*12;The Incantation=The Whispering Ice*4;Coveted Possession=Regal Orb*9;The King's Heart=Kaom's Heart*8;Abandoned Wealth=Exalted Orb*5;The Wind=Windripper*7;The Pact=Pledge of Hands*9;The Inventor=Vaal Orb*6;The Pack Leader=Alpha's Howl*6;The Union=Gemcutter's Prism*7;The Queen=Atziri's Acuity*16;Humility=Tabula Rasa*9;The Betrayal=Maligaro's Virtuosity*9;The Siren=The Whispering Ice*7;The One With All=Le Heup of All*6;The Last One Standing=Atziri's Disfavour*10;Doedre's Madness=Doedre*9;The Wrath=Chaos Orb*8;House of Mirrors=Mirror of Kalandra*9;The Catalyst=Vaal Orb*3;The Vast=Song of the Sirens*7;The Survivalist=Orb of Alchemy*3;Pride Before the Fall=Kaom's Heart*8;Audacity=Doryani's Fist*5;Scholar of the Seas=Mao Kun*7;The Conduit=Doryani's Fist*9;Anarchy's Price=Voltaxic Rift*13;The Lich=Midnight Bargain*12;The Thaumaturgist=Shavronne's Revelation*8;The Aesthete=Shavronne*8;Hunter's Reward=The Taming*3;The Fletcher=Drillneck*5;The Demoness=Death's Hand*5;The Offering=Shavronne's Wrappings*8;A Mother's Parting Gift=Fertile Mind*6;Turn the Other Cheek=Pacifism*3;The Soul=Soul Taker*9;The Dragon=Coruscating Elixir*4;Rats=Rat's Nest*8;The Risk=Ventor's Gamble*3;Tranquillity=Voltaxic Rift*7;Treasure Hunter=Vaults of Atziri*7;The Wolf's Shadow=Hyaon's Fury*3;The Sephirot=Divine Orb*11;The Visionary=Lioneye's Vision*6;Thunderous Skies=Storm Cloud*5;The Throne=Kaom's Roots*2;The Devastator=Atziri's Disfavour*8;The Harvester=The Harvest*11;The Lunaris Priestess=Sire of Shards*5;The Cursed King=Rigwald's Curse*8;Lucky Deck=Stacked Deck*9;The Wolf=Rigwald*5;The Formless Sea=Varunastra*7;The Oath=Death's Oath*6;The Scavenger=Carcass Jack*8;Mawr Blaidd=Eyes of the Greatwolf*16;The Coming Storm=Lightning Coil*8;The Polymath=Astramentis*3;The Wolven King's Bite=Rigwald's Quills*8;The Forsaken=Umbilicus Immortalis*7;The Spark and the Flame=Berek's Respite*2;The Saint's Treasure=Exalted Orb*10;Might is Right=Trypanon*9;The Ruthless Ceinture=Meginord's Girdle*7;No Traces=Orb of Scouring*9;The Blazing Fire=Chin Sol*6;The Insatiable=The Harvest*3;The Rusted Bard=Tainted Mythic Orb*9;The Dreamer=Chayula*6;The World Eater=Starforge*8;The Deceiver=Belt of the Deceiver*4;The Witch=Kiara's Determination*8;The Darkest Dream=Severed in Sleep*6;The Admirer=Atziri*9;The Sword King's Salute=Daresso's Salute*7;The Army of Blood=Bloodbond*6;The Dreamland=Poorjoy's Asylum*8;The Samurai's Eye=Watcher's Eye*3;The Mayor=The Light of Meaning*5;The Professor=The Putrid Cloister*4;The Beast=Belly of the Beast*6;The Innocent=Orb of Regret*10;The Endless Darkness=Voidforge*9;Beauty Through Death=Atziri's Reflection*5;The Twilight Moon=The Twilight Temple*6;A Dab of Ink=The Poet's Pen*9;The Life Thief=Zerphi's Heart*6;The Seeker=Orb of Annulment*9;Boon of Justice=Offering to the Goddess*6;Seven Years Bad Luck=Mirror Shard*13;Monochrome=Valdo's Puzzle Box*3;Dark Temptation=Obliteration*5;Vanity=Tabula Rasa*9;Burning Blood=Xoph's Blood*6;Echoes of Love=Fidelitas' Spike*3;Thirst for Knowledge=Gluttony*5;Alluring Bounty=Exalted Orb*7;The Fool=Orb of Chance*4;Pride of the First Ones=Farrul's Fur*7;The Deep Ones=Tidebreaker*5;Demigod's Wager=Orb of Annulment*7;The Price of Loyalty=Skin of the Loyal*4;The Heroic Shot=Chromatic Orb;Remembrance=Precursor's Emblem*8;Vile Power=Doomfletch*5;The Eye of Terror=Mageblood*8;The Demon=Headhunter*10;The Damned=Soul Ripper*6;The Wolf's Legacy=Vaults of Atziri*4;Succor of the Sinless=Bottled Faith*6;Underground Forest=Grand Eldritch Ichor*4;The Escape=Seven-League Step*5;The Chosen=Skin of the Lords*5;Divine Justice=Grand Spectrum;The Fishmonger=Albino Rhoa Feather*4;Friendship=Aul's Uprising*3;The Craving=Unending Hunger*4;Etched in Blood=Rigwald's Quills*9;Squandered Prosperity=The Light of Meaning*5;The Strategist=Inspired Learning*6;The Progeny of Lunaris=Dying Sun*2;The Hive of Knowledge=Machina Mitts*6;Gift of Asenath=Asenath's Gentle Touch*5;A Note in the Wind=Asenath's Mark*4;The Greatest Intentions=The Saviour*10;The Gulf=Thread of Hope*5;Unrequited Love=Mirror Shard*16;The Academic=Inspired Learning*8;Brother's Stash=Exalted Orb;Unchained=Facebreaker*4;Cursed Words=Maw of Mischief*13;Acclimatisation=Orb of Alteration*2;The Whiteout=Cospri's Malice*8;Society's Remorse=Orb of Alteration;The Astromancer=The Eternity Shroud*7;Reckless Ambition=Omeyocan*6;Love Through Ice=Unnatural Instinct*4;The Long Watch=The Fourth Vow*3;Brotherhood in Exile=One With Nothing*5;Sambodhi's Wisdom=Tabula Rasa*3;The Enthusiasts=Victario's Influence*3;The Adventuring Spirit=Victario's Influence*6;A Modest Request=Megalomaniac*3;Luminous Trove=Voices*7;The Last Supper=Bino's Kitchen Knife*6;A Sea of Blue=Orb of Alteration*3;The Offspring=Ryslatha's Coil*9;The Mind's Eyes=Astral Projector*7;Dementophobia=Delirium Orb*11;Ambitious Obsession=Threaded Delirium Orb*4;Desperate Crusade=Prism Guardian*3;The Prince of Darkness=Elegant Hubris*6;Disdain=Delirium Orb*5;The Scout=Exalted Orb*8;The Fox in the Brambles=Bramblejack*7;Judging Voices=Forbidden Shako*9;Bijoux=Cluster Jewel*3;Silence and Frost=The Pandemonius*7;Misery in Darkness=Shroud of the Lightless*6;The One That Got Away=Replica Bated Breath*7;The Transformation=Tainted Mythic Orb*5;Imperfect Memories=Astrolabe*5;A Fate Worse Than Death=Cortex*4;The Destination=Watcher's Eye*9;The Apothecary=Mageblood*5;From Bone to Ashes=Ngamahu's Flame*8;Darker Half=Eldritch Chaos Orb*3;Broken Truce=Cold Iron Point*5;Endless Night=Maloney's Mechanism*7;The Shieldbearer=The Squire*8;Choking Guilt=Stranglegasp*6;Checkmate=Simulacrum Splinter*8;Lethean Temptation=Nebulis*6;Alivia's Grace=Queen of the Forest*6;Divine Beauty=Divine Orb*12;The Wedding Gift=Arakaali's Fang*2;The Insane Cat=Mageblood*9;Ever-Changing=Orb of Unmaking*3;The Return of the Rat=Tavukai*3;The Finishing Touch=Fertile Catalyst*2;Brother's Gift=Divine Orb;Poisoned Faith=Arakaali's Fang*8;The Fortunate=Divine Orb*12;Fire Of Unknown Origin=Nimis*7;Father's Love=Sublime Vision*2;Assassin's Gift=Divinarius*9;I See Brothers=Fracturing Orb*2;Lonely Warrior=Defiance of Destiny*10;Toxic Tidings=Dendrobate*5;Damnation=The Original Scripture*16;History=Hinekora's Lock*5;The Last Laugh=Replica Dragonfang's Flight*5;The Lake=Reflecting Mist*8;Outfoxed=Veiled Exalted Orb*2;Lucky Bastion=Svalinn*6;The Slumbering Beast=Hinekora's Lock*5;Reflection of the Heart=Kalandra's Touch*2;Pearls Before Swine=Progenesis*3;Energy Sword=Ephemeral Edge*3";
// Whose body each viscera comes from (Covens): boss=viscera|viscera
window.NOE_VISCERA = "Fire Fury=Scorched Arm;Megaera=Scorched Arm;Oozeback Bloom=Severed Rhoa Head;Drought Maddened Rhoa=Severed Rhoa Head;Brood Princess=Sea Witch's Tentacle;The Dweller of the Deep=Crustacean's Claw;Kuduku, the False God=Totemic Visage;Poporo, the Highest Spire=Totemic Visage;Ironpoint the Forsaken=Skeletal Archer's Arm;Steelpoint the Avenger=Skeletal Archer's Arm;Chatters=Skeletal Warrior's Leg;Champion of Frost=Skeletal Warrior's Leg;Brutus, Lord Incarcerator=Warden's Arm;Penitentiary Incarcerator=Warden's Arm;Ungulath=Goatman's Horn;Captain Fairgraves=Mariner's Tricorne;Belcer, the Pirate Lord=Mariner's Tricorne;Stranglecharm=Elemental Essence;Amarissa, Daughter of Merveil=Galvanic Tentacle;Shock and Horror=Galvanic Tentacle;Merveil, the Siren=Siren's Tentacle;Merveil, the Returned=Siren's Tentacle;Calaf, Headstaver=Cutthroat's Head;Gneiss=Golemic Stone;Titan of the Grove=Golemic Stone;The Great White Beast=Gargantuan Claws;Beast of the Pits=Gargantuan Claws;Bravalo=Hollowed Skull;The Forgotten Daughter=Severed Scythe-hand;Targoth, Undying Goliath=Bonestalker's Ribcage;Burtok, Conjurer of Bones=Bonestalker's Ribcage;Archbishop Geofri the Abashed=Templar Skull;Pagan Bishop of Agony=Templar Skull;Black Death=Arachnid Fangs;Fidelitas, the Mourning=Severed Stinger;Kraityn=Bandit Rogue's Head;Leif, the Swift-Handed=Bandit Rogue's Head;Targa, Beast Poacher=Poacher's Leg;Alira=Bandit Witch's Head;Enticer of Rot=Bandit Witch's Head;The Weaver=Arachnid Leg;Queen of the Great Tangle=Arachnid Leg;Oak=Bandit Warrior's Head;Oak the Mighty=Bandit Warrior's Head;Icali, Vaal Overseer=Vaal Appendage;Seleslatha=Cobra Tail;Aidan the Frenzied=Primate Foot;Q'uru=Ursine Flesh;It That Fell=Ursine Flesh;Vaal Oversoul=Artificial Appendage;Guard Captain=Captain's Leg;Perpetus=Spined Claws;The Reaver=Spined Claws;Hatebeat=Molten Core;Marceus the Defaced=Defaced Bust;Carius, the Unnatural=Defaced Bust;The Black Phantom=Spectral Hood;The Restless Shade=Spectral Hood;Captain Aurelianus=Soldier's Head;The Infernal Seal=Flaming Ribbon;Herald of Ashes=Flaming Ribbon;The Goddess of Purity=Statue Leg;Suncaller Asha=Statue Leg;The Shipyard Terror=Voidbearer's Leg;Lecius, the Woebegone=Voltaic Apparatus;General Gravicius=General's Head;Tyrant=General's Head;Kole=Brute's Arm;Bazur=Brute's Arm;Piety=Thaumaturge's Head;Thistlesage=Spiked Carapace;Tyrannursus Maximus=Skeletal Beast Leg;Trinian, Intellectus Prime=Scholar's Arm;The Arbiter of Knowledge=Scholar's Arm;Caliga, Imperatrix=Aristocrat's Torso;Excellis Aurafix=Aristocrat's Torso;Dominus, High Templar=Despot's Fist;God's Chosen=Despot's Fist;The Hundred Foot Shadow=Vulture's Gut;Voll, Emperor of Purity=Templar Banner;The Brittle Emperor=Templar Banner;Pikerivet=Pocked Leg;Lord of the Hollows=Pocked Leg;Hammerstorm=Pocked Arm;Breaker Toruul=Pocked Arm;The Burning Man=Flesh-fused Lantern;Messenger of the Hollows=Flesh-fused Lantern;Torchoak Grove=Carved Haunches;Forest of Flames=Carved Haunches;King Kaom=Blazing Skull;The Infernal King=Blazing Skull;Barkhul=Gladiator's Heart;Olof, Son of the Headsman=Gladiator's Heart;Daresso, King of Swords=Swordmaster's Blade;Ambrius, Legion Slayer=Swordmaster's Blade;The Bone Queen=Chitinous Leg;Thraxia=Chitinous Leg;Piety, the Abomination=Engorged Eye;Nightmare Manifest=Engorged Eye;Malachai, The Nightmare=Corrupted Carapace;Eater of Souls=Corrupted Carapace;The White Death=Vendigo Claws;Overseer Krow=Overseer's Whip;Arwyn, the Houndmaster=Overseer's Whip;Justicar Casticus=Justicar's Helm;Executioner Bloodwing=Justicar's Helm;The Matriarch=Flaming Furnace;Pileah, Corpse Burner=Flaming Furnace;Apostle of Holy Fire=Adherent's Crown;Innocence, God-Emperor of Eternity=Hallowed Descry;Konley, the Unrepentant=Hallowed Descry;Cato, Scholar of Light=Heretical Tome;Barthol, the Pure=Heretical Tome;Osseous Abomination=Skeletal Tail;Tacitus, Fallen Archivist=Scholar's Leg;Rhys of Abram=Noble's Head;Raihara, Tukohama's Loyal=Conjoined Hound Head;The Dishonoured Queen=Scout's Bow;Tukohama, Karui God of War=Ancestor's Club;Tahsin, Warmaker=Ancestor's Club;Fleetfreak=Skeleton Wheel;Murderer's Row=Osseous Talon;Reassembled Brutus=Flayed Visage;Gisale, Thought Thief=Flayed Visage;Abberath, the Cloven One=Flaming Goat Hoof;Mephod, the Earth Scorcher=Flaming Goat Hoof;The Animal Pack=Bear Head|Boar Head|Stag Head;Ryslatha, the Puppet Mistress=Arachnid Egg Sac;Gorulis, Will-Thief=Arachnid Egg Sac;Hollowskull, the Willing Host=Infested Torso;Nassar, Lion of the Seas=King Crab's Claw;Bundle of Woe=Calcified Leg;Unravelling Horror=Calcified Leg;The Wailing Lament=Wraith Claws;The Sanguine Siren=Wraith Claws;Plague Retch=Infected Leg;The Bone Sculptor=Necromancer's Mask;Xixic, High Necromancer=Necromancer's Mask;Greust, Lord of the Forest=Ornate Torso;Drek, Apex Hunter=Ornate Torso;Tunnelworm=Devourer's Antenna;Tunneltrap=Devourer's Antenna;Gruthkul, Mother of Despair=Blackened Lungs;Erebix, Light's Bane=Blackened Lungs;Spiralling Doom=Construct's Head;Arakaali, Spinner of Shadows=Spider Queen's Head;Armala, the Widow=Spider Queen's Head;Towering Aberration=Dessicated Head;The Blacksmith=Dessicated Head;Doedre the Vile=Hag's Stomach;Portentia, the Foul=Hag's Stomach;Ondar, the Betrayer=Ghostly Claw;Yugul, Reflection of Terror=Terrifying Maw;Varhesh, Shimmering Aberration=Terrifying Maw;Hector Titucius, Eternal Servant=Armoured Leg;The Forgotten Soldier=Armoured Leg;Nightbringer Lucius=Blackguard's Leg;The Blade of Lunaris=Champion's Banner;Dusk, Harbinger of Lunaris=Lunar Bow;Sebbert, Crescent's Point=Lunar Bow;Tolman=Golden Ankh;Tolman, the Exhumer=Golden Ankh;Gemling Captain=Gemling Torso;Captain Tanner Lightfoot=Gemling Torso;Effigy of Fear=Scarecrow's Pitchfork;Regulus, Sun's Herald=Charred Leg;The Sword of Solaris=Sun-bleached Breastplate;Dawn, Harbinger of Solaris=Resplendent Sceptre;Jorus, Sky's Edge=Resplendent Sceptre;Solaris, Eternal Sun=Solar Shield;Lunaris, Eternal Moon=Crescent Blade;Barnabas, Marooned Buccaneer=Smuggler's Hand;Fleshbane, Ichor of Death=Coagulated Essence;Winter's Fang=Gelid Fangs;Lamina, the Sand-scoured=Desert Sword;Shakari, Queen of the Sands=Scorpion Stinger;Terror of the Infinite Drifts=Scorpion Stinger;Boulderback=Lithic Haunches;Crusher of Gladiators=Lithic Haunches;The Basilisk=Chimeral Eye;The Gorgon=Chimeral Eye;Muruk the Awakened=Chaos Golem's Core;Avatar of Undoing=Chaos Golem's Core;Garukhan, Queen of the Winds=Desert Queen's Crown;Stalker of the Endless Dunes=Desert Queen's Crown;General Adus=Voltaic Skull;Pesquin, the Mad Baron=Voltaic Skull;Droolmaw=Flayed Arm;The Depraved Trinity=Inquisitor's Head;Plaguewing=Diseased Wing;The Grey Plague=Diseased Wing;Vilenta=Smouldering Leg;Renkarr, The Kiln Keeper=Smouldering Leg;Aspect of Undeath=Osseous Scythe;Signeus, Grim Visage=Broken Bust;Claudius, Corrupted Templar=Bloodied Arm;Avarius, Reassembled=Prosthetic Leg;Woad, Mockery of Man=Prosthetic Leg;The Unending Feast=Distended Stomach;Visceris=Inquisitor's Claw;Shrieker Eihal=Bat's Wings;Bringer of Blood=Pit Fighter's Helm;Shredder of Gladiators=Lion's Claws;Guardian of the Minotaur=Minotaur's Head;Guardian of the Hydra=Hydra's Head;Guardian of the Chimera=Chimera's Head;Guardian of the Phoenix=Phoenix's Head;The Constrictor=Constrictor's Head;The Purifier=Purifier's Head;The Enslaver=Enslaver's Head;The Eradicator=Eradicator's Head;Baran, The Crusader=Baran's Head;Veritania, The Redeemer=Veritania's Head;Drox, The Warlord=Drox's Head;Al-Hezmin, The Hunter=Al-Hezmin's Head;Nightmare of the Depraved Trinity=Nightmarish Book of Depravity;Nightmare of Uhtred=Nightmarish Head of Uhtred;Nightmare of the Unbreakable=Nightmarish Core of the Unbreakable;Nightmare of Lycia=Nightmarish Wings of Lycia;Nightmare of Catarina=Nightmarish Wings of Catarina;The Shaper=Shaper's Head;Uber Elder=Elder's Head;Venarius=Venarius' Scripture;Sirus, Awakener of Worlds=Sirus' Head;The Maven=Maven's Orrery;Eater of Worlds=Eater of Worlds' Head;Incarnation of Neglect=Incarnation of Neglect's Cube;Incarnation of Fear=Incarnation of Fear's Head;Incarnation of Dread=Incarnation of Dread's Head";

// Who a unique's flavour text speaks of, or is spoken by
window.NOE_LORE = "Kaom's Cache=Kaom;Perandus Bank=Cadiro;Oba's Prized Cache=Oba;Oba's Riches=Oba;Oba's Glittering Stash=Oba;Oba's Cursed Trove=Oba;Deshret's Storm=Deshret;Weylam's War Chest=Weylam;The Plaguemaw's Offering=Eber;Atziri's Vessel=Atziri;Ixchel's Torment=Ixchel,Trialmaster;Ixchel's Temptation=Ixchel,Trialmaster;Ogham's Legacy=Ogham;Ventor's Contraption=Ventor;Ventor's Gamble=Ventor;Mutewind Cache=Mutewind;Redblade Cache=Redblade;Brinerot Cache=Brinerot;Legacy of the Order=TwilightOrder;Wish for Foes=Kelari;Wish for Troves=Kelari;Wish for Wealth=Kelari;Wish for Treasures=Kelari;Wish for Jewels=Kelari;Wish for Rust=Kelari;Wish for Knowledge=Kelari;Wish for Elements=Kelari;Wish for Betrayal=Kelari;Wish for Skittering=Kelari;Wish for Strange Horizons=Kelari;Wish for Foreknowledge=Navira;Wish for Horizons=Navira;Wish for Hordes=Navira;Wish for Titans=Navira;Wish for Meddling=Navira;Wish for Prosperity=Navira;Wish for Hindrance=Navira;Wish for Oases=Navira;Wish for Providence=Navira;Wish for Reflection=Navira;Wish for Godhood=Navira;Wish for Wisps=Navira;Wish for Phantoms=Navira;Wish for Augury=Navira;Wish for Craftsmanship=Navira;Wish for Glittering=Ruzhan;Wish for Scarabs=Ruzhan;Wish for Gold=Ruzhan;Wish for Risk=Ruzhan;Wish for Pursuit=Ruzhan;Wish for Power=Ruzhan;Wish for Momentum=Ruzhan;Wish for Souls=Ruzhan;Wish for Glyphs=Ruzhan;Wish for Trinkets=Ruzhan;Wish for Avarice=Ruzhan;Wish for Fortune=Ruzhan;Wish for Distant Horizons=Ruzhan;Wish=Kelari,Navira,Ruzhan,Varashta;Astral Chain=Kelari,Navira,Ruzhan;Sigil of Kelari=Kelari;Sigil of Navira=Navira;Sigil of Ruzhan=Ruzhan;The Black Barya=Ridan,Saresh;Djinn's Cache=Varashta;Jade=Kaom,Tukohama,Tawhoa,Manoki;Jade Carver=Tukohama,Tawhoa;Great Beast=Hilda;Hilda's Favour=Hilda;Raven-Touched=Tangmazu;Grand Mirror=Tangmazu;Dreamer's Sight=Tangmazu;Missions=Varric;Supplies=Varric;Recruitment Opportunity=Varric;Effigy=Bodach;Medallion=Atziri;Immured Fury=Doryani;Oversoul Rounds=Atziri;Shavronne's Revelation=Brutus,Kadavrus;Star of Wraeclast=Daresso;Dusktoe=Maligaro;Duskblight=Maligaro;Doedre's Tenure=Maligaro;Marylene's Fallacy=Victario;Tear of Purity=Victario;Blood of Corruption=Doryani;Tavukai=Hyrri,Kaom;Doedre's Tongue=Maligaro;Tainted Pact=Beidat;Bloodsoaked Medallion=Atziri,Guatelitzi;Soulthirst=Zerphi;Perseverance=Daresso;Meginord's Girdle=Kaom;Ceinture of Benevolence=Maxarius;Nevalius Inheritance=Victario;Headhunter=Kaom;Carcass Jack=Maligaro;Utula's Hunger=Kitava;Lioneye's Vision=Marceus;Lightning Coil=Malachai,Tawhoa,Valako;Rigwald's Hunt=Gaius;Doryani's Prototype=Dominus;Crystal Vault=Solaris;Shavronne's Gambit=Brutus;Rainbowstride=Gaius;Lioneye's Glare=Marceus;Roth's Reach=Weylam;Silverbough=Hyrri;Widowhail=Ahuana;The Flame of Hope=Varashta;Quill Rain=Rigwald;Darkscorn=Asenath;Vaal Sentencing=Atziri;Chill of Corruption=Atziri;The Writhing Jar=Voll;Blood of the Karui=Kaom;Starlight Chalice=Uhtred;Stormblood=Tasalio,Valako;Lavianga's Spirit=Kaom;Snakebite=Deshret;Demon Stitcher=Xibaqua;Doedre's Malevolence=Maligaro;Allelopathy=Cadiro;Empire's Grasp=Chitus;Winds of Change=Izaro;Vaal Caress=Doryani;Fractal Thoughts=Tangmazu;The Gull=Kaom;The Three Dragons=Victario;The Vertex=Atziri;Maw of Conquest=Napuatzi;The Dark Monarch=Saresh,Orbala;Scold's Bridle=Shavronne;Honourhome=Malachai;Mask of the Stitched Demon=Xibaqua;The Hallowed Monarch=Saresh,Orbala,Garukhan,Voll;Kitava's Thirst=Tukohama,Tawhoa;Ring of Blades=Daresso;Inevitability=Izaro,Chitus,Voll;Violent Dead=Kadavrus;Combat Focus=Kaom,Daresso,Voll,Chitus;Divine Inferno=Solerai;Eldritch Knowledge=Shavronne;Brawn=Barkhul;Careful Planning=Deshret;Static Electricity=Maligaro;Weight of the Empire=Ondar,Chitus;Pitch Darkness=Marceus,Kaom;Growing Agony=Maligaro;The Vigil=Voll;Winter's Bounty=Rigwald;Rapid Expansion=Chitus;The Red Dream=Chayula;The Green Dream=Chayula;The Blue Dream=Chayula;Collateral Damage=Malachai;Sudden Ignition=Victario;First Snow=Cadiro,Chitus;Omen on the Winds=Malachai;Wildfire=Kaom;Might and Influence=Chitus;Advancing Fortress=Deshret;Brightbeak=Voll;The Monastery Bell=Ailith;Lavianga's Wisdom=Kaom;Fate of the Vaal=Doryani;Prismatic Eclipse=Solaris,Lunaris;Fidelitas' Spike=Maligaro;Skirmish=Kaom;Timetwist=Doryani;Valako's Sign=Kiloava,Kaom;Tasalio's Sign=Rakiata,Kaom;Ngamahu's Sign=Akoya,Kaom;Essence Worm=Malachai;The Warden's Brand=Brutus;Dream Fragments=Doryani;Original Sin=Innocence;Prospero's Protection=Chitus,Ondar;The Bandit Lord's Band=Sasan;Pearl of Tsoatha=Velka;Death's Hand=Hinekora;Spine of the First Claimant=Izaro;The Sands of Time=Zarokh;Glitterdisc=Izaro;The Draugur's Lantern=Velka;Lioneye's Remorse=Marceus;Magna Eclipsis=Lunaris,Solaris;Dawnbreaker=Maxarius;Emperor's Vigilance=Chitus;Femurs of the Saints=Kadavrus;Xirgil's Crank=Izaro;Cane of Unravelling=Doryani;Night's Hold=Solaris;Kitava's Feast=Hinekora;Ngamahu's Flame=Fairgraves;Panquetzaliztli=Doryani;Fleshrender=Kulemak;Skysunder=Lundara,Kulemak,Solerai;Corona Solaris=Lunaris;Ashcaller=Ngamahu,Hinekora,Kaom;Mystic Refractor=Trinian;Void Battery=Maligaro;The Leviathan=Valako;Ashrend=Lachlann;Sands of Silk=Varashta;Quatl's Molt=Atziri;Necromantle=Saresh;Belly of the Beast=Malachai;Daresso's Defiance=Barkhul;Icetomb=Solaris;Waveshaper=Rakiata,Tasalio;The Unleashed=Farrow;Vow of Naoma=Zarokh;Redflare Conduit=Jiquani;Blood Price=Rongokurai;Constricting Command=Napuatzi;Nightscale=Diamora;The Prisoner's Manacles=Maligaro;Torchoak Step=Tawhanuku,Hinekora;Nightwalker=Prospero;Dionadair=Draven;Eyes of the Runefather=Dannig;Dunkelhalt=Draven;Silverthorne=Daresso;Stalwart Ode=Baran;Sunsplinter=Lundara,Solerai;Spinehail=Asinia;The Everlasting Gaze=Lunaris;Nighthowl=Rigwald;Dreadroar=Farrul;Fellflight=Saqawal,Varric;Beacon of Azis=Solerai;Serpent's Egg=Kabala;Eventide Petals=Dannig;Perandus Seal=Prospero;Midnight Braid=Gaius,Rigwald;Keelhaul=Kishara;Siegebreaker=Gaius;Bijouborne=Kabala;Darkness Enthroned=Kulemak;Blood of the Warrior=Tukohama;Lavianga's Spirits=Kaom;Redbeak=Saqawal,Lachlann;Bluetongue=Varric;Greentusk=Rigwald;Elysium=Zarokh;Requiem=Zarokh;Agnar=Varric;Makoto=Aukuna;Edge of Confluence=Orbala,Garukhan;Quecholli=Doryani;Marohi Erqi=Tukohama;Tangletongue=Orbala;Spire of Ire=Voll,Maligaro;Winter's Bite=Beira;Viper's Pledge=Napuatzi;The Sentry=Draven;Ako's Answer=Atziri;Duality=Dannig;Grasp of Undeath=Saresh;Shattered Moon=Arohongui;Graveturn Bell=Arimor;The Unborn Lich=Kulemak;The Whispering Ice=Weylam;The Watcher in the Dark=Kulemak;Screamcatcher=Chitus,Maligaro;Gatecrasher=Gaius;Ancestral Arbalest=Hyrri,Kaom,Ngamahu;Hand of Weeping Black=Saresh;Fury of the King=Gruthkul;Ngamahu's Chosen=Kaom;Zerphi's Genesis=Atziri;The Gnashing Sash=Ghorr;Bursting Decay=Beidat;Transcendent Limb=Guatelitzi";

// What a unique is known for, from its current mods: jokes | lines grand enough for Epic
window.NOE_MODS = `
b Headhunter: SixtySecondsOfGlory StoleTheRaresMods SixtySecondsLeft WhatDidThatRareHave MyBuffsRanOut RaresAreMyBuffs NeedAnotherRare YourModsAreMineNow | SixtyStolenSeconds WearerOfStolenPower PowerTakenFromTheRare EveryKillABorrowing
1 Tabula Rasa: SixLinkNoStats SixLinksZeroLife WhiteSocketsOnly NakedButSixLinked ZeroStatsSixLinks StillInMyTabula TabulaInRedMaps | SixLinksAndNothing TheBlankSlate NothingButTheLinks TheEmptyVestment
1 Kaom's Heart: NoSocketsJustLife NoSocketsNoProblem SixLinkWhereExactly WhereDoTheGemsGo ZeroSocketsAllHeart LifeOverLinks | AllHeartNoSockets AHeartWithoutSockets NoRoomForGems
2 Kaom's Heart: AllHeartNoSpirit ThereGoesMySpirit SpiritNotIncluded AllLifeZeroSpirit WhoNeedsSpirit | TheHeartAteTheSpirit HeartWithoutSpirit NoSpiritRemains
1 Shavronne's Wrappings: ChaosCantBypassThis LowLifeFullShield PoisonHitsTheShield ShavsBeforeShoes WrappedInShavs | WrappedAgainstChaos TheVenomFoundNoWay WhereChaosCannotPass
1 Bottled Faith: BottledWalletPain FaithInABottle HolyGroundOnTap TripledRadiusOfFaith SpilledMyFaith | TheGroundMadeHoly FaithPouredOut ConsecratedByTheBottle
1 Loreweave: SixtyRingsOneChest RingsIntoAChest SeventyEightAllRes | WovenFromLostRings ThreadsOfOldLore
1 Skin of the Loyal: DontTouchMySockets SocketsAreFinal ColoursAreFinal WrongColoursForever | SocketsSetInBlood TheLoyalCannotChange
1 Skin of the Lords: WrongKeystoneAgain WrongColoursAgain CorruptedOnArrival DontTouchMySockets | TheLordsCannotChange CorruptedByBirth
1 Ralakesh's Impatience: ChargesByTechnicality TechnicallyMaxCharges CountsAsCharged ZeroChargesCountAsMax ChargedOnPaper | TooImpatientToCharge ChargesNeverEarned
1 Coward's Legacy: CursedMyselfAgain LowLifeByCurse VulnerableByChoice CowardWithLowLife | CursedByMyOwnBelt TheCowardsBargain
1 Atziri's Acuity: InstantLeechOrBust NoRegenJustCrits CritOrStarve ForgotHowToRegen | OnlyBloodRestoresMe NoHealingButBlood
1 Indigon: OneMoreManaFlask MySpellCostsHowMuch ManaCostWentUpAgain SpendManaToSpendMana OutOfManaAgainAgain | EveryCastCostsMore ThePriceKeepsRising
1 Kitava's Thirst: SpentAHundredMana AHundredManaPlease FiftyPercentTrigger HelmetCastsForMe | ThirstPaidInMana TheHelmThatCasts
1 Melding of the Flesh: MinusEightyAllRes OneResToCapThemAll NegativeResGoodVibes ResMathIsHard | OneFleshOneCap ThreeResistsMadeOne
1 Voidforge: RollingTheElements WhichElementIsIt RandomElementAgain SevenHundredPercent | ElementsFromTheVoid NothingButElements
1 Paradoxica: DoubleDamageDouble DoubleDamageAlways TwiceTheDamage DoubleOrDouble | EveryBlowTwice TheBladeStrikesTwice
1 Oni-Goroshi: BeachForTwelveHours FarmedTwilightStrand SheBurnsMeToo SelfIgniteSimulator BurningAtLevelTwo TwoHandsOneSword | InHerEmbraceIBurn HerEmbraceBurns
1 Death's Oath: KilledByMyOwnChest TookMyOwnDegen MyChestHatesMe FourFiftyChaosToMe | EveryKillWoundsMe TheOathTakesItsToll
1 Progenesis: DieFourSecondsLater DyingInInstalments PayTheDamageLater DamageOnFinance | DeathDelayed TheWoundThatWaits
1 Soul Taker: ManaIsOptional ZeroManaStillSwinging OutOfManaDontCare | TwoSoulsForTheAxe TheAxeEatsSouls
b Facebreaker: PunchItHarder NoWeaponNoProblem SoldMyWeapons WeaponIsMyFist PunchedTheBoss FistsAreFree | BareHandedToTheEnd TheUnarmedHand NoBladeButTheFist
2 Facebreaker: OneMoreFaceToBreak BreakEveryBossFace FacesBrokenSoFar | AnotherFaceBroken
1 Cospri's Malice: CritThenColdSpell QuarterSecondCooldown MySwordCastsSpells NoPhysOnThisSword | TheColdAnswersEachCut MaliceInEveryCut
1 Wurm's Molt: LeechGoesBrrr ThousandPercentLeech AlwaysLeeching StarterLeechBelt | TheWurmDrinksDeep
1 Abyssus: FiftyMorePhysTaken HugeDamageBothWays HurtsMeMoreThanYou BigCritsSmallHead AbyssusOneShotMe | TheHelmThatWoundsMe EveryWoundRunsDeeper
1 The Baron: AllStrengthForZombies StatStickForZombies FiveHundredStrength OneMoreZombie HalfMyStrIsZombie | HalfMyStrengthIsTheirs TheDeadBorrowMyArm
b Queen of the Forest: CannotGoAnyFaster TooFastToLoot SeventyFiveMoveSpeed EvasionMakesMeFast | SwiftAsTheForest TheForestCarriesMe
b Quill Rain: FastButTickles ManyArrowsNoDamage TickledToDeath LessDamageMoreArrows MachineGunQuills | ARainOfLittleQuills SwiftButGentle
1 Voltaxic Rift: InvertedChaosRes OneToSevenFifty OneDamageOrAllOfIt LowRollLightning | WhereLightningRots LightningTurnedChaos
2 Voltaxic Rift: OneToFiveHundred OneDamageOrAllOfIt LowRollLightning | WhereLightningRots LightningTurnedChaos
1 Windripper: ShatterForLoot FreezeForMoreLoot FrozenEnemiesDropMore ColdHardLoot | TheFrozenPayMore
1 Dying Sun: TwoMoreProjectiles GoneInSeconds SunSetsTooSoon FlaskIsAlreadyOver | TwoMoreBeforeTheDark TheSunDiesQuickly
1 Saffell's Frame: SpellBlockOnly BlocksSpellsNotClubs CannotBlockAttacks | NoGuardAgainstTheBlade
1 Aegis Aurora: BlockToRefill HitMeINeedShield HitMeMorePlease EveryBlockIsAHeal | EveryBlowRestoresMe TheShieldFeedsItself
b Rathpith Globe: CastingFromMyLife MyLifeIsMyMana SpellCostsMyBlood KilledByMyOwnSpell | EverySpellInBlood TheGlobeDrinksFirst
1 Lightning Coil: MinusSixtyLightning PhysIsLightningNow WhereDidMyResGo FixingLightningRes | TheBlowBecameLightning TheCoilTakesHalf
1 Atziri's Disfavour: BiggerAxeBiggerRange FlatPhysAndNothing BleedWithReach OneMetreMoreAxe | TheQueensHeavyAxe HerDisfavourFalls
1 Starkonja's Head: LowLifeHighEvasion | TheHeadThatWouldNotFall
1 The Taming: FreezeShockAndIgnite ThreeAilmentsOneRing TwoTamingsPlease OneOfEachAilment | FrostFireAndStorm ThreeElementsTamed
b Astramentis: AllTheAttributes NoStatProblemsNow StatStickNecklace GemRequirementsMet FixedMyStats OneNeckAllStats | ALittleOfEverything StrengthOfAllThings
1 Rat's Nest: TenPercentSmaller SmallButCrits TinyRatBigCrits IGotSmaller | SmallerSwifterDeadlier
1 Mjolner: SpamHitAutoLightning HitThingGetLightning MyHammerCastsSpells ThreeHundredInt | EachBlowCallsTheStorm TheHammerCalledThunder
2 Mjolner: TwoHundredIntHammer MyHammerNeedsInt | TheHammerCalledThunder
1 Hrimsorrow: AllPhysIsColdNow HundredPercentCold ColdHandsColdPhys | EveryBlowTurnedToIce
b Ventor's Gamble: RolledAllNegative OneMoreVentors VentorAlwaysWins AllResNegative NinetyNineVentors LostTheGamble | TheGambleWasLost VentorTookEverything
1 Soulthirst: DontPressTheFlask LostAllMySouls ForgotAndSipped SoulsGoneOneSip | OneSipAndTheyAreGone
1 Defiance of Destiny: AlmostDiedHealedUp HealsBeforeTheHit HealedThenOneShot | HealedBeforeTheBlow DestinyMissedAgain
1 Badge of the Brotherhood: FrenzyEqualsPower ThatsMyFrenzyCharge LostAChargeAgain | FrenzyMatchedByPower
1 Thread of Hope: NotConnectedToTree TreeWithoutPaths WrongRingSizeAgain RolledSmallRing | ThePathNotWalked UntetheredFromTheTree
1 Bisco's Collar: WhiteMobsDropMore WhiteMobsAreLoot NormalMobsPayMyRent | TheHumbleDropMore
1 The Squire: SixLinkInMyOffhand ShieldLinksMySword ThreeMoreLinks NineLinkEnjoyer | TheSquireLendsItsAid
1 Svalinn: BlockIsLucky BlockTwiceRollOnce LuckyBlocksOnly GotBlockedByLuck | FortuneHoldsTheShield
2 Svalinn: BlockIsLucky LuckyBlocksOnly GotBlockedByLuck | FortuneHoldsTheShield
1 Atziri's Foible: GemsNeedLessNow CheaperGemReqs StatsAreOptional | TheQueensSmallMercy
b Goldrim: AllResNothingElse ThirtyAllRes StarterHatForever GoldrimAtLevelNinety StillInMyGoldrim | TheOldGoldHelm
1 Prism Guardian: AurasOnLifeAgain AurasCostMyLife ReservedMyOwnLife | AurasPaidInBlood
1 Death's Opus: ThreeForOneArrows TwoExtraArrows | ThreeArrowsOneDeath
1 Inpulsa's Broken Heart: ShockThenExplode FivePercentBoom EverythingExplodes PoppedTheWholePack | TheShockedBurstApart BrokenHeartsExplode
1 Devoto's Devotion: GottaGoFastHelmet | SwiftIsTheDevoted
1 Seven-League Step: FiftyMSNothingElse OnlyMoveSpeedBoots FastBootsNoStats FiftyMSTrustMe | SevenLeaguesAStep NothingButSpeed
1 Perseverance: StunFortifyOnslaught FortifyGoesFast | FortifiedAndFurious
1 Lioneye's Glare: CannotMissThis CantDodgeTheseArrows ItAttacksAgain | NoArrowGoesAstray NoneEvadeTheGlare
1 Headhunter: DivinedMyHeadhunter | BeltOfAThousandHeads
2 Temporalis: WhatCooldown NoCooldownsNoRules CooldownsAreForPoors BlinkBlinkBlink MinusTwoSeconds TwoSecondsBack | SecondsStolenBack TimeOwesMeSeconds
2 Ingenuity: ThirtyPercentMoreRing MyBeltBuffsMyRings RingsButBetter | TheRingsGrowStronger
2 Morior Invictus: FourSocketsOfHope FourSocketsFilled | UnconqueredInDeath
2 Hoghunt: BonkSlowly SlowBonkBigCrit PigHuntingSeason | TheSlowHammerFalls
2 Trephina: StunFirstCritLater AlwaysCritsTheStunned | TheStunnedDieFirst
2 Sine Aequo: HalfwayIsFrozenEnough FiftyPercentIsEnough | HeldAtHalfTheCost
2 The Adorned: CorruptAllTheJewels RolledAThreePercent ThreePercentAdorned AllJewelsNoGear | AdornedInCorruption
2 Bluetongue: OutOfManaMoreDamage LowManaHighDamage | StrongestWhenDrained
2 Redbeak: TechnicallyLowLife LowLifeTwentySeconds NearlyDiedForDamage | TheWoundStillAngry
2 Black Sun Crest: WhoTurnedOffTheLight LessLightMoreStats CantSeeButStrong | DarknessGivesStrength
1 Original Sin: ZeroChaosResForYou EverythingIsChaosNow AllElementsAreChaos | AllThingsTurnToChaos EveryElementCorrupted
2 Original Sin: ZeroChaosResForYou EverythingIsChaosNow AllElementsAreChaos | AllThingsTurnToChaos EveryElementCorrupted
2 Hateforge: MaxRageThenNothing LostAllMyRage RageThenCharge AngryUntilImNot | RageSpentInOneBlow
2 Mask of the Stitched Demon: NoShieldJustRegen ShieldBecomesRegen CannotHaveES | TheShieldBecameFlesh
2 Ghostwrithe: ThirdOfMyLifeIsES LifeWentToTheShield | FleshGivenToTheShield
1 Cloak of Defiance: ManaTakesTheHit | MindBeforeFlesh
2 Cloak of Defiance: HalfTheHitIsMana ManaTakesTheHit | MindBeforeFlesh
2 Widowhail: QuiverDoesTheWork CarriedByMyQuiver BowIsAStatStick NoDamageOnTheBow QuiverTimesThree | TheQuiverIsTheWeapon
2 Bones of Ullr: DeadMenPayLess MoreMinionsPlease | TheDeadServeCheaply
2 Shankgonne: CannotSprint NoSprintingAllowed WalkingEverywhere | HeWhoCannotRun
2 Indigon: RegenOnlyMana ManaFlaskDoesNothing MySpellCostsHowMuch ManaCostWentUpAgain | EveryCastCostsMore ThePriceKeepsRising
2 Lavianga's Spirits: CannotDrinkThis PermanentlyDrunk FlaskIsAlwaysOn | TheCupNeverLowered
2 Olroth's Resolve: HalfMyWardIsGuard DrankMyOwnWard | WardTradedForGuard
2 Assailum: PerfectTimingEasier LongerPerfectWindow EvenICanTimeThis | TheMomentStretched
2 Alpha's Howl: PackleaderOnline WolvesDoItForMe SixtyMoreSpirit | TheAlphaCallsThePack
b Andvarius: RarityOverRes MinusTwentyRes GreedyLittleRing LootNowDieLater BrokeMyResForLoot | GoldAtTheCostOfLife TheGreedyRing
2 Thief's Torment: OneRingOnly NoSecondRing LonelyRingFinger | ThereIsNoOtherRing
2 Palm of the Dreamer: NoSpiritJustChaos ZeroSpiritLeft | DreamerWithoutSpirit
2 The Whispering Ice: IntelligenceIsDamage StackMoreInt BigBrainIcestorm | TheIceKnowsMyMind
2 Birth of Fury: SetTheFloorOnFire | WhereIWalkItBurns
1 Ventor's Gamble: MinusFortyRarity
`;

// What each PoE2 class says about a boss, a character or a place, word for word from the game's voice lines
window.NOE_REACTS = `
The Bloated Miller: Warrior=ImSorryBranoc StayBackBranoc YouForceMyHand; Witch=BeStillMiller TheMillerIPresume; Druid=IveGotYeNowMiller WhateversLeftOfYe; Sorceress=MadnessThrivesInOgham YesFallToMe; Monk=HoldStillMiller; Shadow=NotOneForSmallTalkAreWe; Marauder=TheWeakBelongInTheMud; Duelist=AnIngloriousEnd ButYouCanRestNow
Una: Warrior=OghamLivesOn TogetherWeWillRebuild WeWillSurviveThis; Witch=SurprisedSheLived; Shadow=SheSeemsAsLostAsIAm; Druid=RemindsMeOSomeone; Ranger=ShedBestWatchHerBack; Sorceress=HerMindTendsToWander
Renly: Warrior=FineWorkFather FathersForge YoureAlive IllMakeThemPayForThis; Witch=TheOldMansForge; Monk=AToolToBreakWhatBinds; Sorceress=HisBurdenIsHeavy; Duelist=AGoodThingHesOnOurSide
Finn: Warrior=ClanlessRat; Mercenary=ASwindlerAndAThief NoLiquorForSaleEh; Huntress=HesTroubleHeIs; Shadow=ImNoEasyMark CarefulThief; Witch=HesADeviousOne; Marauder=ItBetterBeKept
The Devourer: Witch=WhatAPrettyWorm; Shadow=WellNowArentYouLovely MustAvoidTheTail; Huntress=DevouredYourLastYouHave; Druid=YoullNotHarmAnotherSoul; Mercenary=BiggerThanIExpected ShiteLookOut; Sorceress=ThisWasNotAChallenge TheMudWorm; Monk=WhatTwistedNightmare; Warrior=AHorrificTask
The Rust King: Ranger=RustAwayIntoNothing YourWarIsLongOver; Witch=VeryLoudAndVeryDull; Warrior=GoWithHonourFallenOne; Duelist=StayDeadThisTime ForBothOurSakes; Sorceress=AcceptYourDeath; Huntress=YourFightsDoneNow; Druid=RestNowIfYeStillCan
Lachlann of Endless Lament: Warrior=FeastWithTheFirstOnes YouveEarnedYourPeace; Witch=IDontTakeOrdersFromYou ButIDoLoveCemeteries; Sorceress=RejoinYourKinLostOne IWillRememberYou; Ranger=RestNowLachlann ThisWasAMercy; Duelist=YourFamilyAwaits; Mercenary=ItWasHimOrMeKid; Huntress=YoureWithYourKinAtLast
The Brambleghast: Monk=TheForestMoves; Druid=ATwistedMockeryOLife; Sorceress=WasteAwayBackToTheSoil; Warrior=ThisMadnessCantGoOn; Duelist=CaughtMeWithMyGuardDown; Huntress=NaturesHurtin
The Crowbell: Shadow=IWinBeast AngryBuggerArentWe; Druid=FeathersAndFilth AScreamToSplitTheSky WhereDyeThinkYoureGoin; Duelist=ShutYourBeak YouPickedThisFight; Warrior=RageAllYouWantBeast; Mercenary=StillINeverDidLikeBirds; Witch=WereJustPlaying ShowMeWhatYouveGot; Sorceress=NoCreatureIsSafe; Huntress=FeistyAreWe; Ranger=YouWontEscape
The Executioner: Ranger=TheAxeEdgeIsDulled; Witch=MyWouldBeExecutioner TheyllServeMeSoonEnough; Huntress=ItsYouWhoShouldaHanged NowItsMyTurn; Shadow=SendProsperoMyRegards YourTimeHasCome; Duelist=LambsToTheSlaughter AWellDeservedDeath; Sorceress=TheMarakethDoNotForgive NorDoTheyForget; Mercenary=ThatOneWasForMe; Druid=YouveMuchToAnswerFor
Count Geonor: Huntress=HeHowledLikeAWolf ButDiedLikeADog ComeOnThenGeonor; Ranger=NowARabidDog TheOnceProudWolfOfOgham WantToDieAgainDoYou; Witch=ShowYourTrueSelf HeTookMyKill IllRememberThat; Monk=RotHereForAllTime; Druid=YeFailedOnce YoullFailAgain; Marauder=TheIronCountIsDead ThisLandIsFinallyFree; Mercenary=StayOutOfTheDark YouCanBloodyWellTry; Sorceress=IThinkNotMadWolf OnceMoreIntoTheFray; Warrior=ComeThen MustStayOutOfTheMist; Duelist=YoureGettingDesperate
Candlemass, the Living Rite: Sorceress=GoNowDefilerOfFlame; Mercenary=AllIDidWasTouchIt; Huntress=ThatsNoStatue; Warrior=WhatRipeMadnessIsThis; Druid=AchItLives; Duelist=CorruptedFiend
Draven, the Eternal Praetor: Huntress=IHaveMadeItMyWar PoorMisguidedEternal; Witch=DoYouEverStopTalking; Monk=TheEmpireIsDust YouLostHerLongAgo; Warrior=ConsiderTheDebtPaid; Druid=DontSoundDeadToMe TheEternalTalksOTheft; Shadow=DidntSeeYouUsingIt WouldntYouLikeToKnow; Sorceress=AProudMaraketh NowReapIt; Duelist=YoullSoonFindOut
Asinia, the Praetor's Consort: Witch=MayTheBestWitchWin OneOfYourOwn; Shadow=HeWasOnlyYourHusband JustPickAnotherOne; Duelist=HoldYourTongueWitch YourExecutioner; Ranger=OneWhoSeeksToSlayAWitch; Sorceress=YouDealtInTorment; Warrior=IExpectNoMercy; Huntress=YourDownfallApproaches; Druid=SameAsYeBoundYerself
The King in the Mists: Witch=TheDarknessIsMine NeverForgetThat; Monk=NothingLasts NotEvenYou YouWillNotClaimHer; Sorceress=KingsFall OnlyTalesEndure; Druid=IllHaveMyVengeanceYet NowIReturnYeToIt; Mercenary=OhWillYouBuggerOff SheAintYoursToTake WeveGotEnoughProblems; Shadow=StepAwayFromHerBody YoullNotStopMeSoEasily; Ranger=ReturnToTheVoid StupidCultists; Huntress=LongLiveTheKingEh; Duelist=YouOnlyDelayYourDeath; Warrior=ACowardlyTrick
Balbala, the Traitor: Witch=YoureMineNowBalbala; Druid=SheBetrayedHerKin ATraitorDwellsWithin; Sorceress=YouFoughtWellTraitor VarashtasGreatTrial; Mercenary=ShesInTheCoin; Ranger=CagedForAThousandYears IDontUsuallyDoRequests; Shadow=TimeToWakeUpAncientOne; Duelist=AHarshFate; Warrior=IWillAnswerTheCall
Kabala, Constrictor Queen: Witch=SlitherForMe AFellowCorpseRaiser QuietYourTongueSerpent; Shadow=ThatsOneBigSerpentLady ShesGotSnakes; Sorceress=KeepYourBonesToYourself; Monk=NightmaresAlive; Warrior=SerpentTreachery; Druid=DamnedSnakes; Huntress=MindTheSnakes
Azarian, the Forsaken Son: Monk=WardenOfSuffering YouFedTheDark NowItConsumesYou; Druid=AJailerFatOnPain IllSeeYeStarve; Mercenary=YouDontGetToWalkAway; Sorceress=YoullDieForYourCrimes; Huntress=NowItsYourTurn
Jamanra: Witch=FirstACount NowAKing ImQuiteTheSuccess DoneRunningISee; Huntress=SomeKing SeeHowHeRuns StandAndFightYaCoward; Duelist=LikeADamnCoward QuitRunning; Ranger=BraveryBefittingAKing LookAtHimRun; Shadow=TimesUpJamanra HesRisenOnceMore IllSquishTheScarabs; Mercenary=NoRunninThisTime BackForMoreEh; Sorceress=StopThisDesecrator TraitorousFaridun; Warrior=HeMustBeStopped KillTheScarabs; Druid=BlastedScarabs HeKnowsHesOutmatched; Monk=TheTrueTestBegins
Zalmarath, the Colossus: Ranger=AMythMadeReal HotToTheTouch; Monk=ALivingGem; Huntress=ALittleGemForABigBrute IveSeenItAllNow; Warrior=ItsEnormous AndItWantsToFight; Witch=OneStillLives AndNowMine; Druid=TimeIMadeTracks
The Hooded One: Witch=SweetDreamsOldGhoul IKnewAllAlong; Shadow=NoMoreSecrets WhoAreYouReally ButImInTooDeepNow; Druid=HaveIFreedASoul NoChanginWhatWas; Sorceress=ShareYourTruthWithMe TheHusbandOfGarukhan ComeNowShade; Warrior=ItIsTimeForHonesty WhatAStrangeBeing; Mercenary=GettinSomeShutEyeAye; Monk=HeSavedUs ButAtWhatCost; Ranger=HeDidAllHeCould; Huntress=HereHeSleeps
Zarokh, the Temporal: Sorceress=AndIHaveUnmadeYou; Huntress=MessinWithTime MakesNoOddsToMe; Druid=YourEternityIsUp; Shadow=DidYouNotSeeMyComing; Mercenary=ItsAboutTime; Warrior=FaceMeFoulDjinn IHaveBestedAll; Monk=AFormidableContest; Duelist=MayYourTormentNeverEnd
Asala: Mercenary=BossLady FirstRoundsOnMe IveGotASekhemaToSave; Witch=GetUpWoman AsalaDreamtOfGodhood NoSekhemaHere; Sorceress=RiseSekhema PowerCanCorruptAll ThisIsNoTrueUnity; Huntress=ImOnWaySekhema YoureNotYourselfAsala; Druid=OnYerFeetSekhema SpokenWithFireThatWas; Warrior=ItIsOurTimeAsala NothingIsRealHere; Shadow=DreamsOverAsala ProbablyATrap; Duelist=ShellMakeAFineSekhema ImOnMyWaySekhema; Monk=ItIsOnlyADream ShesGoneMadWithPower; Ranger=ReturnToYourSenses
Mighty Silverfist: Druid=BigAsADamnBoulder ASwingToSplitStone MayTheRootsTakeYa; Huntress=SorryBigFella AyeYoureABigun; Mercenary=TheyGrowEmBigAroundHere; Warrior=ItsAllMuscle WhatStrength; Sorceress=HowDoesItLiftThatThing; Monk=ManBestsBeastOnceAgain AMightyApe; Shadow=ThatApeIsMassive; Witch=BigOneIncoming BestDodgeThat; Duelist=AMightyBeastYouWere
Ignagduk, the Bog Witch: Witch=YouTaintOurTitle YouCrossedTheLineSister IDrawTheLineAtChildren; Mercenary=AFlyingBonestick RatherAwfulStick; Druid=TooMuchForEvenADruid TheStinkOThisThing; Warrior=IHaveComeToEndYouWitch; Ranger=OneLessBlightOnTheLand; Huntress=FlyinNowAreWe SpiritWatchOverUs; Shadow=ComeBackHere
Xyclucian, the Chimera: Monk=ThreeHeadsOneTail; Duelist=NotSoWorthyAfterAll; Mercenary=AlmostFeelBadForThatOne; Sorceress=AMagnificentBeast; Warrior=FenumusLendMeYourVenom
The Queen of Filth: Mercenary=IveDoneWorse; Witch=SheEatsHerYoung; Huntress=SpiritsBreath WhatTheFeckIsThat; Shadow=NoToAllOfIt; Duelist=TrulyRevolting YouTurnMyStomachWitch; Druid=KeepYerCurses RottenWitch; Warrior=IdSoonerTakeYourHead; Sorceress=VileDarkTongue; Monk=HowDisgusting
Viper Napuatzi: Shadow=NiceMovesSnakeLady LetMeDoTheTalking IdLikeToSeeYouTry; Druid=OrDidSheJustShedHerSkin DidISlayTheViper; Witch=YoureAllDeadAnyway; Monk=DamnYourPoisons YouAreWelcomeToTry; Duelist=YourSnakesDontScareMe; Mercenary=YourSnakesWontStopMe; Warrior=ThatWasNoDeath; Ranger=GuessWeCantTalkThisOut
Doryani: Shadow=TheDemonOfWhat YouveGotTheWrongMan NotEvenYouCanEscapeFate; Duelist=TheOnlyDemonHereIsYou NowWellSeeWhosStrongest; Mercenary=OhIDidAskForThisDidntI AllThatRuckusAndForWhat JustDoingMyJob; Witch=ResistAllYouLike WhatAWeasel ThisWontChangeYourFate; Sorceress=TheGeniusOfTheVaal ImNotImpressed SuchArrogance; Monk=YouBigHeadedFool; Warrior=ImNotHereForYouFool ThisIsOver; Ranger=SpinelessLittleWeasel IveHadWorseWelcomes; Huntress=FaceMeLikeAMan GetDownHere; Druid=YereEvenMoreAnimalThanI YerCowardiceIsShowing
The Trialmaster: Monk=TheUltimateTest; Mercenary=GuessImJustLucky; Sorceress=ADiscipleOfChaos; Warrior=IHavePassedYourTests; Huntress=TheManHimselfEh; Druid=AnotherTrialIsIt; Duelist=OneLastTrial; Ranger=SomehowIExpectedThis
Oswald: Monk=CynicismIncarnate; Mercenary=AFellowCynicHeh; Ranger=ICanSmellTheFearOnHim HowUnbecoming; Witch=WhatAWeakBlubberingFool; Shadow=HesNoSenseOfHumour; Druid=CautionCanKeepYeAlive; Duelist=HowsHeSurvivedOutHere
Alva: Mercenary=ShesAwfullyUpbeat; Ranger=ABitTooFriendly YouShouldHaveShared; Huntress=AyePullTheOtherOne ARareQualityTheseDays; Duelist=DamnedVaalAndTheirTraps; Shadow=AlvasInDanger
Kosis, The Revelation: Monk=NoRevelationOnlyMadness; Mercenary=IHearYouWhereverYouAre; Sorceress=WhatAmIFighting; Huntress=MoreTricksOTheMind
Omniphobia, Fear Manifest: Witch=IAmTheMasterOfFear; Mercenary=IveOnlyGotOneFear; Ranger=IFearNothing; Sorceress=IAmNotAfraid; Huntress=IveKnownFearAllMeLife; Druid=IFearNotDeath
Olroth, Origin of the Fall: Sorceress=OnceARulerNowARelic NowYouAreButAsh; Ranger=DidntCatchYourName NotThatItMattersNow DannigWantsYouDead; Huntress=ThisOnesForDannig; Witch=HowTheMightyFall YouHadYourTime; Monk=YourFallIsComplete; Mercenary=DontKnowWhoYouAre DontMuchCare
Xesht, We That Are One: Mercenary=PissOffBackToYourBreach; Sorceress=InsteadYouDie; Monk=IveSeenThisHorror; Druid=FoulHiveborn LetThatBeTheEndOYe; Ranger=YourConquestFallsShort; Warrior=DepravedLords; Witch=ISupposeFourWasntEnough; Shadow=MayThisBeTheLastOfIt
Dannig: Ranger=SoSureOfHimself; Witch=AwfullyJovialIsntHe; Sorceress=HeShapesMoreThanMetal; Monk=ASkilledCraftsman; Mercenary=ImNoHero
Tujen: Witch=WhatACuteLittleMan; Huntress=StrangeWeeFella; Sorceress=RoughTongue ButNotUnfriendly; Warrior=HesAColourfulSort; Duelist=HesABoisterousOne; Ranger=HesCertainlyUnique
Rog: Mercenary=GotMySeaLegs; Huntress=TimeToSail; Shadow=TimeToSetSail; Witch=CharterInHand; Ranger=AKindMan
Gwennen: Ranger=IMakeMyOwnLuck; Sorceress=LuckMeansNothingToMe OnlyPower; Witch=WhatAStrangeWoman
The Blind Beast: Monk=TheyWantedBlood IGaveThemBlood; Witch=YouWantAShow IllGiveYouAShow; Shadow=TheShowsNotOverYet TimeToPutOnAShow; Duelist=BeforeITurnOnYouNext RunLittleCreatures; Sorceress=TheyDemandBlood; Warrior=KinfolkCowards; Ranger=GreatwolfTakeYou; Druid=YerSufferinEndsHere; Mercenary=WalkedRightIntoThisOne
Captain Hartlin: Witch=TakeCover; Monk=IDoNotAnswerToTheDead YourCurseDoesNotBindMe; Huntress=YouWereDeadAlready IJustMadeItStick; Ranger=TimeILiftedTheCurse; Duelist=MindTheCannon ThinkYouCanStopMe; Mercenary=DuckAndCover YouSureAboutThat; Sorceress=NoPowerOverMe; Warrior=WhoWasHeTalkingAbout; Druid=IInLifeYouInDeath; Shadow=WhosGoingToStopMe
Tangmazu, the Raven Trickster: Witch=IKnewItWasAllARuse GetOutOfMyHead; Mercenary=NowThatJustAintFair OhNotThisBloodyFogAgain; Ranger=YouSchemingLittleLiar IveOvercomeWorseOdds; Monk=IveBeenDeceived MadnessDescendsOnceMore; Druid=ItsThisLotWhoAreTrapped AndYoullBeNext; Huntress=WeveBeenTricked; Warrior=ItWasAllATrick; Shadow=ItsNotMuchOfATrap; Sorceress=FoulWretch
Diamora, Song of Death: Druid=YeDaredImitateMyAoife HowDareYeUseHerVoice; Ranger=PeaceOnTheAir; Witch=SingNoMoreWretchedThief IMusntLook; Mercenary=AboutTimeYouShutUp GottaLookAway; Monk=IMustAvertMyEyes; Huntress=DontLook
Hinekora: Druid=DeathWearsAFace ItsTrueThen; Witch=TheMotherOfDeath WedMakeAGoodPair; Huntress=BestKeepOnErGoodSide; Warrior=IAmUnworthy; Monk=FewAreGivenThatGrace
Yama The White: Ranger=DidYouSeeThatComing SeeAllDoYou; Shadow=WhatAPlayfulMonkey IUnderestimatedYou; Huntress=AwfulMightyForAMonkey; Druid=YeFoughtWellYama; Witch=StrangePlaceForAPet; Warrior=NotSoLittleAnymore; Sorceress=IDoNotRunFromAChallenge; Monk=AWorthyFoe; Mercenary=NotExactlyWhatIExpected
Kaom: Monk=IHaveWalkedThroughFire; Witch=KaomsFireSnuffedOut; Warrior=ATrialByFire AndStillIStand; Shadow=IllTakePrideInThat; Druid=ShesTooKind
Rakiata: Ranger=ImDoneProvingMyself; Mercenary=GladICouldPassMuster; Sorceress=AndFoundWorthy; Duelist=HinekoraHonoursMe; Druid=IHeedHerCall
Scourge of the Skies: Witch=WhatAGloriousMess IllTreasureTheMemory; Huntress=YoullMakeAFineTrophy; Shadow=ThatIsOneUglyBird; Ranger=KnewYoudComeSquawking; Sorceress=TheBroodmotherIsNoMore; Druid=YoureNoNaturalCreature
Torvian, Hand of the Saviour: Huntress=DropDeadYaLumberinOaf; Druid=YerLeashBecameANoose TwilightDogs; Sorceress=WhereAreYourMastersNow PatheticSycophant
Tavakai, the Ngakuramakoi: Mercenary=ThenShutUpAndFight PrattleOnAllYouWant EnoughBabble; Huntress=QuitYappin YaBloodyFool; Witch=GiveMeBackMyShipCaptain ThenSpeakNoMore; Shadow=ListenToYourAncestors YouLeaveMeNoChoice YouveGoneTooFar; Warrior=NoMoreRunning IllRedeemYouChieftain; Monk=YouCannotEscape; Sorceress=StayStrongChieftain; Ranger=LetsEndThis; Duelist=ThenIllDoWhatMustBeDone
Kulemak: Monk=AnAncientHungerCalls; Druid=DrippinWithMalice; Witch=ItsPowerFrightensMe; Sorceress=IFeltItInMyVeryBones; Ranger=NotOfThisWorld; Warrior=ChillsMeToTheMarrow; Shadow=ItSentIceThroughMyVeins
Vorana, Last to Fall: Witch=IHaveWeatheredYourStorm; Monk=EvenStormsMustBreak ICalledYouForth IllSendYouBack; Ranger=AllSoundAndNoFury; Huntress=IWarnedYa; Druid=NamelessFiends
Holten: Witch=NotFallingForThatAgain; Sorceress=IvePlayedThisGameBefore; Huntress=ReckonIKnowHowThisEnds OrMaybeIDont; Mercenary=ThatsOneOnMe; Druid=FullOSurprises; Ranger=SeenThisTrickBefore
Makoru: Mercenary=AyeAyeCaptain; Witch=AsLongAsYourShipFloats; Huntress=AnAzmeriAtSea HopeICanKeepMeFoodDown; Sorceress=SheKnowsTheseWaters; Duelist=SheSeemsAWorthyCaptain
Kanu: Witch=PossiblyStupid TimeWillTell; Mercenary=ConfidentFellaAintHe; Druid=HesASpiritedWeeThing; Ranger=CharmingFellow; Monk=WhatAnIrreverentFellow; Duelist=AndOutToProveHimself; Warrior=ICanRespectThat
Atziri, the Fell Serpent: Witch=BeautifulButStupid ANewQueenIsCrowned; Mercenary=ButAtzirisGottaGo PainsMeToDestroyABeauty; Warrior=SongsOutlastStatues ButNotMe; Druid=NoQueenOMine; Duelist=ImmortalOnlyInStone; Sorceress=SurroundedByUgliness; Monk=APatheticLegacy; Huntress=MoreFalseIdols; Ranger=TheWomanBehindItAll
Blackjaw, the Remnant: Witch=BrokenOnHisOwnAltar VeryWellYoullDieFirst PityItWontSaveYou; Monk=YouStrikeFirst IStrikeTrue; Shadow=KnowYourPlace MagnificentContraption; Mercenary=SomeCommanderYouWere TakeItEasyWouldYa; Sorceress=LeapToYourDeath ReducedToDust; Duelist=NowYoureQuiet; Ranger=CuteTrick YouAskedForIt; Warrior=GoTheWayOfYourEmpire; Druid=YeBloodyLummox
Ailith, First of the Keepers: Shadow=FirstSheBlowsUp ThenSheJumpsOffACliff; Mercenary=ImBloodyWellSeeinGhosts DidSheReallyJust; Huntress=ThatBastardDreamer; Sorceress=AilithLives; Ranger=BetterKeepMyGuardUp; Druid=ByTheDraOcht
Aoife: Druid=SoLongMyLove DinnaeLeaveMeNow YeMurderousBastards HereWeAreAoife YeveReturned; Ranger=TheyllPayForThis YourDeathHasBeenAvenged; Shadow=IHopeThisIsAHappyEnding FarewellSpeakerOfTruths YoureFreeOfHim; Witch=ShesNotOneOfMine FinallySheIsFreeOfHim; Monk=BeAtPeace; Warrior=HesGoneNow; Duelist=MayThisBringYouPeace; Huntress=BackWhereYouBelong
Elder Madox: Mercenary=PoorBlokesLostIt; Witch=WhoMightThisLunaticBe; Duelist=NotAllThereIsHe; Druid=WhatAilsYe; Sorceress=WhatPlaguesHim; Ranger=WhatsWrongWithYou
Arbiter of Divinity: Monk=IAnswerOnlyToTheDreamer; Huntress=YourWatchIsOver NowMineBegins; Sorceress=IWillNotFailInMine; Shadow=NoneHaveBestedMe YoullFailAsTheyAllHave; Duelist=IveComeThisFar; Warrior=ThenYouLeaveMeNoChoice; Druid=ButIWillBe
Arbiter of Ash: Ranger=StillBreathing ThatsAllThatMatters; Mercenary=ImStillAlive WhatDoYouKnow; Druid=ToAnEndIGoMineOrTheirs; Witch=YourPurposeIsServed; Sorceress=YourDutyIsOver TheWorldIsSaved; Huntress=IveGivenItMeAll; Monk=AtLongLastThisIsIt
Cedrus: Mercenary=FriendshipsNeverLast NotBadForAnOldBloke; Ranger=OftenForTheWorse PeopleChange BladesStillSharp; Duelist=TheyGotWhatTheyDeserved; Shadow=ThatsAWinInMyBook OhDontMindMeThen; Warrior=TheyChoseTheirFate SomeCantBeSaved; Witch=HurryUpThen; Monk=ImpressiveAgility; Huntress=DontNeedToTellMeTwice
Odyg: Shadow=FamousLastWords; Witch=SuchConfidence HowQuaint; Huntress=OrJustWishfulThinkin; Druid=ComeThenFools; Duelist=AFightItIs
Ursea, Matron of the Slumborn: Mercenary=YouKeepYourHandsOffEm; Warrior=FirstOnesPlease SaveMyEyes; Shadow=ThatWasAnExperience KeepYourDistance; Witch=IveNoRegrets
Armando, the Showman: Witch=IsThereAnotherAct OneIdNeverPayFor ThatWasQuiteAShow; Mercenary=WasABloodyGoodTime AwwIsThatIt GoOnDoItAgain; Ranger=INeedABath; Duelist=NotMyLineOfWorkImAfraid; Warrior=CloseYourMouthPig WhatAmIBearingWitnessTo; Monk=YouWillNotTemptMe; Shadow=GladThatsOverWith IllAdmitImIntrigued
Thrax, Cyclops of Trarthus: Druid=OneEyeAndNoBloodyBrain HereIAmYaBigUglyBrute; Witch=NightyNight SomeonesAngry; Ranger=IllBeYourFirstFairFight NoContest DoYourWorst; Duelist=YouLostYourEdgeThrax AllBluster; Warrior=MayTheStrongestManWin; Huntress=AnotherGiantLaidLow; Monk=IMustStayNimble; Shadow=CantGetHit WhoaThere; Sorceress=ItsFuryIsSpent
Oriana: Warrior=SheKilledHimInColdBlood; Mercenary=InnocenceBrokeHerHeart SheLovedHerBoy; Duelist=WhoAmIToBlameHer AndSheChoseVengeance InnocenceWrongedHer; Druid=ShesSickInTheHead MercilesslyBroken; Witch=ISupposeIdHateHimToo; Ranger=WhatDoTheyCare; Shadow=ThatsMyMark; Monk=ButItWasHisChoiceOriana; Huntress=ShesStillSearchinForIm
Lumerius, the Saviour: Sorceress=OrianaWhatHaveYouDone; Ranger=TheOrderHaveGoneMad; Mercenary=BloodyIdiots; Duelist=DamnedFools; Warrior=ThisIsNotGood
Dominus: Huntress=ArrogantArse FoughtLikeHellItDid; Shadow=WhatAnEgo; Druid=YouWereAHandsomeBastard AllBarkAndNoBite; Warrior=SureDidAdmireHimself; Sorceress=PortraitsOfYourself WhatACruelFate; Mercenary=WonderWhatItWasFor; Witch=ByeByeHideousBeast; Ranger=ItWasMeOrYou
Delwyn: Sorceress=AStrangerInAStrangeLand; Shadow=ThatsABadOmen; Duelist=MakesTwoOfUs; Warrior=NotEasyToTrustTheseDays; Witch=OhTheFunICouldHave; Druid=HesFarFromHisMountain
Navira, the Last Mirage: Sorceress=TwoCurrentsOneTide TheTideBearsOurOath TogetherLikeStreamToSea MyHeartWasFractured AidMeNavira
Ruzhan, the Blazing Sword: Sorceress=APactForgedInFlame WeBurnAsOne WeDoNotAbideWeakness BurnThemRuzhan CutThemDown
Kelari, the Tainted Sands: Sorceress=ACovenantSignedInSand YetTheWarRagesOn YouHaveAchievedNothing ShredThemKelari ByVarashtasWill IWillNotForgetMyError
The Lake of Kalandra: Mercenary=DontLikeThisPlaceOneBit; Druid=StillWaters; Shadow=TheWaterMakesMeUneasy LikeItsWatchingMe; Witch=ThisLooksLikeFun; Warrior=IsItEvenReal; Sorceress=LetsSeeWhatItReveals; Ranger=WhereAmI; Huntress=OfAnotherWorld; Duelist=WhoOrWhat
Kalandra: Monk=WasThatKalandraHerself IAmHonoured; Witch=WhateverYouSayKalandra NowThatIsSomething; Warrior=IsKalandraSpeakingToMe; Mercenary=NotABadInvestment; Shadow=NotABadDay AGiftFromKalandra; Druid=AFineBlade; Ranger=AGiftFromKalandra; Huntress=ImInAwe
Kingsmarch: Mercenary=BacksKillinMe; Witch=WhatALovelyLittleNap PityItHadToEnd; Warrior=UghMyNeck; Duelist=IveHadBetterSleeps; Sorceress=HowLongWasISleeping; Monk=IMustveDriftedOff
Aggorat: Monk=FoulSporesCloyTheWind; Shadow=HaveMercyUponMySenses TheSmellIsUnbearable; Huntress=TheStenchOThisPlace; Warrior=IWillKillWhoeverIMust; Druid=SoonToCrumbleToDust; Ranger=SoThisIsWhatICouldSmell
The Grelwood: Witch=ASisterInTheGrelwood IThinkIPreferItThisWay; Mercenary=ImBeingHunted; Druid=AHomeToMagicksMostFoul NowItKnowsOnlyHunger; Duelist=SignsOfWitchcraft; Monk=WhatFoulnessDwellsHere
`;

// Broad ideas: other words for it | who does it | jokes | its opposites | lines | joke lines
/* The concepts as something that happens. "Name: is doing | was done to it | do". After a slash, the past tense where it differs
   (Frozen/Froze); nothing after the slash: it only describes. */
/* Words that mean about the same, for the pieces names are made of: Mageblood is a mage and blood, so wizards and gore.
   The first word of a row leads to the others. NOE_PIECES_A holds describing words. */
// People you talk to and never fight: no throne, no skull, no slayer for them
window.NOE_MET = "Krillson, Master Fisherman;Cadiro Perandus;Zana;Einhar;Einhar Frey;Alva;Alva Valai;Niko;Jun;Jun Ortoi;Navali;Kirac;Cassia;Varashta;Tujen;Gwennen;Rog;Dannig;Tarkleigh;Nessa;Bestel;Lilly Roth;Yeena;Greust;Eramir;Silk;Helena;Clarissa;Maramoa;Hargan;Grigor;Kira;Tasuni;Oyun;Petarus;Vanja;Irasha;Lani;Bannon;Kurai;Adiyah;Whakano;Faustus;Karst;Tullina;Tibbs;Isla;Gianna;Vinderi;Nenet;Niles;Huck;Raulf;Sonja;Una;Finn;Renly;Leitis;Zarka;Shambrin;Risu;Oswald;Servi;Makoru;Rhodri;Ange;Cedrus;Elwynian";
window.NOE_PIECES = "Diviner Seer Oracle Augur Tarot|Cartographer Mapmaker Surveyor Atlas Compass|Gemcutter Facet Lapidary Prism|Chemist Alchemist Flask Elixir Tonic|Operative Agent Spy Scarab|Artisan Crafter Maker Whetstone|Researcher Scholar Archive Study|Arcanist Mage Wizard Arcanum|Armourer Plate Armour Smith Helm|Blacksmith Anvil Hammer Blade Smith|Jeweller Ring Amulet Gem Gold|Contraption Device Machine Gadget Gears|Croaks Frog Toad Croaker Lilypad Tadpole|Fishes Fish Angler Hook Bait Tackle|Foes Enemy Rival Nemesis Adversary|Troves Hoard Cache Vault Chest|Foreknowledge Omen Prophecy Seer Foresight|Horizons Voyage Frontier Skyline Map|Meddling Mischief Schemer Tampering|Prosperity Riches Bounty Plenty Fountain|Uncertainty Doubt Gamble Dice Chance|Hindrance Shackle Burden Chill Mire|Oases Oasis Palm Spring Well|Providence Fate Seer Destiny Omen|Godhood God Deity Idol Divinity Throne|Glyphs Rune Sigil Scroll Script|Eminence Renown Prestige Splendour|Avarice Greed Miser Hoard Coin|Skittering Scarab Beetle Carapace Swarm|Augury Omen Portent Seer Deck|Binding Shackle Bond Knot Chain|Regency Regent Throne Crown Regal|Connections Link Socket Fusing Chain|Mosaics Tile Colour Shard Pattern|Missiles Arrow Bolt Dart Quiver|Threads Scarab Weave Loom Needle|Strands Scarab Weave Fibre Loom|Rebirth Phoenix Cradle Renewal Awakening|Scarabs Scarab Beetle Carapace|Tabula Tablet Slate Parchment Canvas|Mage Wizard Sorcerer Warlock Magus Spellcaster|Blood Sanguine Gore Ichor Vein Crimson|Head Skull Cranium Scalp Brow|Hunter Stalker Tracker Trapper Huntsman|String Strings Cord Thread Twine Puppet|Servitude Bondage Thraldom Shackles Obedience Drudgery|Eye Eyes Gaze Stare Pupil|Hand Hands Palm Fist Fingers|Heart Hearts Pulse Soul|Mind Thought Thoughts Psyche Brain|Body Flesh Torso Frame|Arm Arms Limb|Finger Fingers Thumb Claw|Tooth Teeth Fang Fangs Molar|Skin Hide Leather Pelt|Tongue Voice Speech|Belly Gut Guts Maw|Waist Girdle Belt Sash|Neck Throat Collar|Beak Bill Feather|Beard Whiskers Braid|Face Visage Mask Countenance|Horn Antler Tusk|Toe Foot Heel Step|Wing Wings Feather Plume Pinion|Spine Backbone Vertebra|Rib Collarbone Bone|Wizardry Sorcery Magic Thaumaturgy|Witch Hag Crone Coven|Priest Cleric Bishop Preacher|Monk Friar Disciple|Knight Cavalier Chevalier Paladin|Soldier Trooper Recruit Footman|Captain Commander General Admiral|Commander Captain General Warlord|Chieftain Warlord Chief|Leader Captain Chief|King Monarch Sovereign Crown|Queen Empress Monarch|Lord Baron Count Master|Emperor Caesar Monarch|Mother Matriarch Mum|Matriarch Mother Matron|Father Patriarch Dad|Daughter Child Sister|Brother Brotherhood Kin|Brotherhood Fellowship Kinship|Goddess Deity Muse|God Deity Idol|Demigod Halfgod Hero|Champion Hero Victor|Hero Champion Legend|Widow Bride Mourner|Smith Blacksmith Forger|Blacksmith Smith Forger|Jeweller Goldsmith Gemcutter|Gemcutter Jeweller Lapidary|Artist Painter Sculptor|Dancer Acrobat Performer|Dance Waltz Jig Ballet|Thief Burglar Robber Pickpocket|Rogue Scoundrel Rascal Thief|Traitor Turncoat Betrayer Judas|Alchemist Apothecary Chemist|Alchemy Elixir Tincture Transmutation|Scout Pathfinder Lookout|Warrior Fighter Soldier|Warmonger Warlord Hawk|Assassin Killer Cutthroat|Butcher Cleaver Slaughter|Judge Magistrate Arbiter|Arbiter Judge Referee|Jester Fool Clown|Archon Magistrate Ruler|Consort Spouse Companion|Consul Envoy Ambassador|Council Senate Assembly|Herald Messenger Crier|Messenger Courier Herald|Sentinel Watchman Guard|Guard Sentry Watchman|Keeper Warden Custodian|Warden Keeper Jailer|Master Teacher Mentor Expert Veteran Tutor Adept|Teachings Lessons Doctrine|Savant Genius Scholar|Pugilist Boxer Brawler|Seeker Pilgrim Searcher|Walker Wanderer Strider|Caller Summoner Shouter|Bringer Bearer Herald|Maker Crafter Creator|Breaker Smasher Wrecker|Reaver Raider Pillager|Drinker Drunkard Sipper|Eater Glutton Devourer|Catcher Collector Snatcher|Carver Whittler Sculptor|Weaver Spinner Tailor|Stealer Thief Snatcher|Bane Curse Scourge|Crown Diadem Circlet Coronet|Crest Emblem Heraldry|Mask Visage Disguise|Cloak Mantle Shroud|Shroud Veil Pall|Veil Shroud Curtain|Mantle Cloak Cape|Robe Gown Vestment|Gown Dress Robe|Cowl Hood Cassock|Boots Treads Soles|Gloves Mitts Gauntlets|Gauntlet Glove Fist|Belt Girdle Buckle|Ring Band Loop|Band Ring Hoop|Circle Ring Loop Orbit|Amulet Pendant Locket|Pendant Locket Necklace|Chain Chains Fetter Link|Chains Shackles Fetters Irons|Shackles Chains Manacles|Coil Loop Spiral|Bond Tie Knot Fetter|Knot Tangle Bow|Thread Threads Yarn Stitch|Threads Yarn Silk|Fabric Cloth Weave|Lace Ribbon Frill|Vessel Vial Jar Urn|Vial Flask Bottle|Flask Bottle Potion|Chalice Goblet Grail|Goblet Chalice Cup|Cauldron Kettle Pot|Brew Potion Stew|Elixir Tonic Potion|Lantern Lamp Beacon|Beacon Signal Lighthouse|Candle Taper Wick|Mirror Reflection Glass|Reflection Mirror Echo|Prism Crystal Rainbow|Crystal Quartz Prism|Gem Jewel Ruby Opal|Jewel Gem Trinket|Orb Sphere Globe|Sphere Orb Globe|Coin Penny Ducat|Ducat Coin Florin|Treasure Hoard Riches|Riches Treasure Fortune|Curio Trinket Oddity|Trinket Bauble Curio|Relic Heirloom Antique|Artifact Relic Antiquity|Idol Statue Effigy|Effigy Statue Scarecrow|Scroll Parchment Script|Book Tome Codex|Tome Codex Grimoire|Tablet Slab Stele|Map Chart Atlas|Compass Needle North|Astrolabe Sextant Compass|Key Lock Latch|Lock Bolt Latch|Seal Stamp Signet|Signet Seal Stamp|Sigil Glyph Rune|Rune Glyph Sigil|Runes Glyphs Letters|Sign Omen Mark|Mark Brand Stain|Emblem Badge Crest|Banner Flag Pennant|Standard Banner Flag|Sword Blade Sabre|Edge Blade Razor|Blade Edge Razor|Axe Hatchet Cleaver|Mace Cudgel Club|Scythe Sickle Harvest|Spear Lance Pike|Bow Longbow Archer|Quill Feather Pen|Quiver Arrows Fletching|Arrow Arrows Bolt|Hook Barb Snare|Chisel Hammer Mallet|Needle Pin Thorn|Rod Staff Pole|Cane Stick Crutch|Wand Rod Twig|Shield Bulwark Aegis|Aegis Shield Bulwark|Barrier Wall Ward|Ward Barrier Charm|Wall Rampart Barrier|Carapace Shell Husk|Shell Carapace Conch|Armour Plate Mail|Bomb Grenade Powderkeg|Artillery Cannon Mortar|Ballista Catapult Trebuchet|Cannon Mortar Gunpowder|Net Snare Web|Web Cobweb Snare|Cage Prison Cell|Prison Jail Dungeon Cell|Trap Snare Pitfall|Tower Spire Turret|Spire Steeple Tower|Fortress Citadel Stronghold|Citadel Fortress Keep|Bastion Bulwark Stronghold|Castle Keep Fortress|City Town Metropolis|Village Hamlet Town|Hall Halls Corridor|Halls Corridors Chambers|Chamber Chambers Room|Vault Strongroom Safe|Crypt Tomb Catacomb|Tomb Crypt Mausoleum|Burial Funeral Grave|Grave Tomb Barrow|Cathedral Chapel Abbey|Shrine Altar Sanctuary|Temple Shrine Sanctum|Library Archive Bookshelf|Laboratory Workshop Study|Arena Colosseum Pit|Garden Orchard Flowerbed|Bridge Crossing Arch|Gate Gates Door|Portal Doorway Gate|Path Road Trail|Trail Track Path|Passage Tunnel Hallway|Journey Voyage Pilgrimage|Step Stride Footfall|Mountain Peak Summit|Peak Summit Crag|Valley Vale Glen|Meadow Pasture Glade|Forest Woods Thicket|Desert Dunes Wasteland|Field Meadow Acre|Cave Cavern Grotto|Pit Chasm Hole|Depths Deep Abyss|Rift Fissure Crack|Lake Pond Mere|River Stream Creek|Sea Ocean Brine|Reef Coral Shoal|Island Isle Atoll|Shore Beach Coast|Well Spring Fountain|Fall Plunge Descent|Descent Fall Plunge|World Worlds Realm|Domain Realm Kingdom|Realm Domain Kingdom|Dominion Empire Rule|Nest Den Burrow|Den Lair Burrow|Hollow Cavity Hole|Storm Squall Thunderhead|Rain Drizzle Downpour|Cloud Fog Vapour|Wind Gale Breeze|Avalanche Landslide Rockfall|Cascade Waterfall Torrent|Maelstrom Whirlpool Vortex|Wave Tide Breaker|Ice Glacier Icicle|Icicle Ice Frost|Fire Blaze Bonfire|Flame Blaze Torch|Light Glow Radiance|Sun Dawn Daylight|Moon Crescent Moonlight|Star Stars Comet|Stars Cosmos Comets|Sky Skies Heavens|Skies Heavens Clouds|Dusk Twilight Evening|Dawn Daybreak Sunrise|Night Midnight Evening|Darkness Gloom Blackness|Gloom Murk Dusk|Shade Shadow Gloom|Shadow Shade Silhouette|Eclipse Umbra Corona|Zenith Apex Pinnacle|Apex Peak Pinnacle|Winter Frost December|Rose Petal Thorn|Flower Blossom Petal|Bloom Blossom Flower|Bramble Briar Thicket|Willow Oak Elm|Branch Bough Twig|Leaf Foliage Frond|Root Stem Tendril|Tendrils Vines Roots|Moss Lichen Fern|Mushroom Toadstool Spore|Harvest Reaping Crop|Wolf Hound Fang|Hound Mongrel Mastiff|Cat Tomcat Whiskers|Lion Pride Mane|Bear Grizzly Paw|Boar Hog Tusk|Snake Serpent Adder|Serpent Snake Adder|Spider Widow Web|Phoenix Firebird Rebirth|Dragon Wyrm Drake|Wyrm Dragon Serpent|Worm Maggot Grub|Swarm Hive Horde|Beetle Scarab Insect|Raven Crow Rook|Owl Hoot Talon|Pack Herd Litter|Titan Giant Colossus|Giant Ogre Titan|Colossus Titan Monolith|Siren Mermaid Songstress|Demon Devil Fiend|Ghost Phantom Spectre|Wraith Phantom Spectre|Spirit Phantom Essence|Goblin Imp Gremlin|Harbinger Omen Herald|Avatar Vessel Incarnation|Death Demise Mortality|Doom Calamity Ruin|Fate Destiny Kismet|Destiny Fate Fortune|Fortune Luck Riches|Life Vitality Existence|Survival Endurance Persistence|Youth Childhood Infancy|Age Era Epoch|Time Hour Clock|End Finale Ending|Beginning Origin Dawn|Creation Genesis Birth|Genesis Origin Creation|Birth Cradle Genesis|Cradle Crib Infancy|Memory Memories Recollection|Memories Echoes Keepsakes|Legacy Inheritance Heritage|Dream Slumber Reverie|Nightmare Terror Insomnia|Vision Sight Prophecy|Sight Vision Eyesight|Illusion Mirage Trick|Truth Honesty Verity|Secret Secrets Mystery|Secrets Riddles Whispers|Wisdom Insight Sagacity|Knowledge Wisdom Learning|Ingenuity Invention Cunning|Logic Reason Sense|Reason Logic Sanity|Madness Lunacy Insanity|Doubt Uncertainty Hesitation|Faith Belief Creed|Devotion Loyalty Worship|Loyalty Fealty Devotion|Conviction Belief Certainty|Oath Vow Promise|Promise Pledge Vow|Pact Treaty Bargain|Covenant Pact Accord|Grace Elegance Mercy|Mercy Pity Leniency|Hope Optimism Yearning|Love Romance Affection|Passion Ardour Desire|Joy Bliss Delight|Pride Vanity Hubris|Arrogance Hubris Pride|Ambition Aspiration Hunger|Greed Avarice Lust|Envy Jealousy Spite|Gluttony Feast Appetite|Hunger Famine Appetite|Thirst Drought Craving|Feast Banquet Supper|Wrath Fury Anger|Anger Wrath Temper|Fury Rage Tantrum|Rage Fury Frenzy|Ire Anger Spite|Hate Hatred Loathing|Hatred Loathing Malice|Loathing Disgust Hatred|Malice Spite Cruelty|Spite Malice Grudge|Contempt Scorn Disdain|Scorn Contempt Mockery|Defiance Rebellion Resistance|Rebellion Uprising Mutiny|Uprising Revolt Rebellion|Vengeance Revenge Payback|Justice Verdict Judgement|Judgement Verdict Sentence|Decree Edict Law|Order Law Discipline|Anarchy Chaos Riot|Command Order Edict|Authority Power Rule|Dominance Supremacy Control|Fear Dread Fright|Dread Fear Horror|Terror Horror Panic|Horror Terror Nightmare|Horrors Terrors Nightmares|Paranoia Suspicion Delusion|Despair Misery Hopelessness|Misery Despair Woe|Woe Sorrow Grief|Sorrow Grief Tears|Grief Sorrow Mourning|Lament Dirge Mourning|Tears Weeping Sorrow|Tear Weeping Sorrow|Anguish Agony Torment|Agony Anguish Torture|Torment Torture Agony|Pain Ache Agony|Suffering Hardship Agony|Guilt Shame Remorse|Regret Remorse Sorrow|Repentance Penance Confession|Redemption Salvation Absolution|Sin Vice Transgression|Virtue Goodness Purity|Purity Innocence Chastity|Innocence Purity Naivety|Corruption Taint Rot|Decay Rot Mould|Plague Pestilence Sickness|Fever Sickness Delirium|Venom Poison Toxin|Wound Wounds Gash|Wounds Scars Injuries|Scar Wound Welt|Ruin Wreckage Rubble|Ruins Rubble Wreckage|Destruction Havoc Demolition|Havoc Mayhem Chaos|Calamity Disaster Catastrophe|Cataclysm Apocalypse Disaster|Apocalypse Armageddon Doomsday|Armageddon Apocalypse Doomsday|War Battle Conflict|Battle Skirmish Fight|Combat Battle Duel|Duel Fencing Rivalry|Victory Triumph Conquest|Conquest Invasion Victory|Siege Assault Blockade|Assault Attack Raid|Ambush Surprise Trap|Slaughter Massacre Carnage|Sacrifice Offering Martyrdom|Tribute Offering Homage|Gift Gifts Present|Gifts Presents Offerings|Curse Hex Jinx|Blessing Boon Benediction|Boon Favour Blessing|Prayer Hymn Plea|Ritual Rite Ceremony|Rite Ritual Liturgy|Power Might Strength|Might Power Brawn|Strength Brawn Muscle|Force Impact Momentum|Impact Collision Crash|Energy Current Voltage|Speed Haste Swiftness|Haste Hurry Rush|Surge Flood Rush|Flow Stream Current|Touch Caress Contact|Grasp Grip Clutch|Grip Clutch Grasp|Embrace Hug Cuddle|Caress Touch Stroke|Kiss Embrace Smooch|Bite Nibble Fang|Sting Stinger Barb|Strike Blow Punch|Blow Punch Wallop|Slam Thud Crash|Smash Crunch Wreck|Split Cleft Schism|Call Cry Summons|Cry Wail Shout|Scream Shriek Wail|Whisper Murmur Rumour|Voice Speech Chorus|Echo Resonance Reverb|Song Ballad Tune|Harmony Melody Chorus|Hymn Psalm Chorus|Silence Hush Stillness|Breath Gasp Sigh|Growth Sprout Bloom|Flight Soaring Escape|Escape Flight Getaway|Leap Jump Vault|Purpose Meaning Goal|Resolve Willpower Grit|Will Resolve Volition|Endurance Stamina Grit|Tenacity Grit Stubbornness|Patience Calm Composure|Focus Attention Clarity|Precision Accuracy Exactness|Acuity Sharpness Keenness|Balance Poise Equilibrium|Trinity Triad Trio|Price Cost Toll|Cost Price Expense|Debt Loan Owing|Shard Sliver Splinter|Shards Slivers Splinters|Splinter Shard Sliver|Fragment Shard Piece|Remnant Leftover Vestige|Vestige Remnant Trace|Ash Cinder Soot|Dust Powder Grit|Sand Dust Dunes|Stone Boulder Pebble|Rock Boulder Stone|Iron Metal Rust|Steel Iron Alloy|Metal Steel Iron|Alloy Bronze Steel|Rust Tarnish Oxide|Gold Gilt Bullion|Silver Sterling Moonlight|Jade Emerald Malachite|Ore Mineral Nugget|Fossil Relic Petrified|Oil Grease Slick|Sail Mast Canvas|Anchor Harbour Mooring|Helm Helmet Visor Headgear|Hood Cowl Bonnet|Cap Hat Beret|Tricorne Hat Pirate|Sallet Visor Helmet|Greathelm Helmet Visor|Tiara Diadem Circlet|Plate Breastplate Cuirass Armour|Cuirass Breastplate Corselet|Garb Attire Clothing|Vest Waistcoat Jerkin|Jacket Coat Blazer|Coat Jacket Overcoat|Tunic Smock Shirt|Doublet Jerkin Waistcoat|Raiment Finery Attire|Vestment Robe Cassock|Mail Chain Hauberk|Chainmail Hauberk Links|Ringmail Hauberk Rings|Brigandine Jerkin Rivets|Leather Hide Tannery|Bracers Cuffs Armguards|Cuffs Bracers Wrists|Wraps Bandages Bindings|Mitts Mittens Gloves|Leggings Trousers Greaves|Greaves Leggings Shins|Shoes Slippers Boots|Sandals Slippers Beachwear|Sabatons Boots Heels|Targe Buckler Shield|Sceptre Scepter Rod Regent|Longsword Broadsword Claymore|Greathammer Sledge Maul|Hatchet Axe Tomahawk|Mallet Hammer Gavel|Flail Chain Threshing|Club Cudgel Bludgeon|Chopper Hatchet Cleaver|Brooch Pin Clasp|Weapon Armament Arsenal|Armament Arsenal Weaponry|Scarab Beetle Insect|Reliquary Shrine Casket|Catalyst Reagent Spark|Incubator Hatchery Egg|Liquid Fluid Puddle|Sanguar Blood Oil|Lens Glass Spyglass|Sextant Compass Navigator|Tattoo Ink Needle|Deck Cards Shuffle|Wager Bet Gamble|Risk Gamble Danger|Stakes Wager Gamble|Strongbox Chest Lockbox|Cache Stash Hoard|Stash Hoard Cache|Loot Plunder Spoils|Rope Noose Lasso|Office Paperwork Desk|Museum Gallery Exhibit|Gallery Exhibit Portrait|Repository Archive Storeroom|Archives Records Library|Archive Records Library|Study Library Desk|Research Experiment Theory|Experiment Theory Hypothesis|Estate Manor Mansion|Mansion Manor Estate|Manor Estate Mansion|House Home Household|Basilica Cathedral Nave|Sanitorium Asylum Hospital|Asylum Madhouse Ward|Penitentiary Prison Jail|Dungeon Cellar Oubliette|Oubliette Dungeon Pit|Stronghold Fort Citadel|Refuge Haven Shelter|Colony Settlement Outpost|Plaza Square Courtyard|Square Plaza Courtyard|Atrium Courtyard Lobby|Annex Wing Extension|Gateway Threshold Archway|Crossing Bridge Ford|Pier Dock Wharf|Landing Dock Harbour|Watch Vigil Lookout|Pool Pond Puddle|Pools Ponds Puddles|Reservoir Cistern Basin|Bog Swamp Marsh|Swamp Marsh Quagmire|Mud Mire Muck|Flats Plains Lowlands|Plains Prairie Grassland|Ravine Gorge Canyon|Canyon Gorge Ravine|Ridge Crest Bluff|Ledge Cliff Outcrop|Cliff Crag Precipice|Grotto Cavern Hollow|Caverns Caves Grottos|Cavern Cave Grotto|Chasm Abyss Ravine|Catacombs Crypts Ossuary|Thicket Undergrowth Brush|Jungle Rainforest Canopy|Oasis Palms Mirage|Ziggurat Pyramid Steps|Vents Fumes Chimney|Geode Crystal Hollow|Hive Swarm Honeycomb|Mine Quarry Shaft|Quarry Mine Pickaxe|Ossuary Bones Charnel|Mausoleum Crypt Tomb|Sewers Gutter Drainage|Docks Wharf Harbour|Market Bazaar Stall|Bazaar Market Merchant|Encampment Camp Tents|Camp Tents Campfire|Outpost Garrison Frontier|Barracks Garrison Bunks|Channel Canal Strait|Causeway Highway Viaduct|Ghetto Slums Alley|Racecourse Racetrack Derby|Terrace Balcony Veranda|Orchard Grove Apples|Haven Refuge Harbour|Beach Shoreline Sand|Coast Shoreline Seaside|Dunes Sands Desert|Steppe Grassland Prairie|Tunnel Passage Burrow|Scholar Academic Student|Surgeon Doctor Scalpel|Doctor Physician Nurse|Spymaster Spy Informant|Mercenary Sellsword Hireling|Bandit Outlaw Brigand|Cartographer Mapmaker Surveyor|Surveyor Cartographer Explorer|Explorer Adventurer Pioneer|Pathfinder Scout Trailblazer|Overseer Supervisor Taskmaster|Crusader Templar Zealot|Admiral Commodore Captain|Conjurer Illusionist Magician|Necromancer Gravecaller Deathspeaker|Sadist Tormentor Bully|Enslaver Oppressor Tyrant|Defiler Desecrator Vandal|Redeemer Saviour Deliverer|Prisoner Captive Convict|Survivor Castaway Remainder|Survivalist Prepper Forager|Aspirant Hopeful Candidate|Patriarch Elder Father|Player Gamer Contender|Fighter Brawler Boxer|Killer Murderer Assassin|Boss Overlord Bossfight|Gambler Dealer Dicer|Abomination Monstrosity Aberration|Aberration Anomaly Oddity|Crawler Creeper Critter|Husk Shell Carcass|Dreadnought Warship Juggernaut|Juggernaut Unstoppable Bulldozer|Wretched Miserable Pitiful|Trarthan Trarthus Powdersmith|Potency Strength Efficacy|Duration Longevity Lifespan|Affliction Ailment Disease|Pandemonium Bedlam Uproar|Thaumaturgy Alchemy Sorcery|Thaumaturge Alchemist Sorcerer|Divination Fortune Tarot|Incarnation Avatar Rebirth|Possession Haunting Ownership|Infusion Tincture Brewing|Resonance Vibration Echo|Deflection Ricochet Parry|Parry Riposte Block|Dodge Sidestep Duck|Pierce Skewer Puncture|Shot Bullet Bullseye|Shots Bullets Volley|Salvo Volley Barrage|Longshot Sniper Outsider|Melee Brawl Scuffle|Accuracy Aim Bullseye|Retreat Withdrawal Escape|Pursuit Chase Manhunt|Invasion Incursion Onslaught|Invitation Summons Welcome|Allegiance Loyalty Fealty|Struggle Strife Toil|Demolition Wreckage Rubble|Torture Torment Rack|Extraction Removal Heist|Drain Leech Siphon|Lockdown Curfew Quarantine|Influence Sway Authority|Deception Lie Trickery|Lies Deceit Fibs|Pleasure Delight Indulgence|Emotion Feelings Mood|Feeling Emotion Sentiment|Absence Emptiness Void|Nothing Naught Emptiness|Nothingness Emptiness Oblivion|Reality Truth Actuality|Realities Worlds Truths|Luck Fortune Clover|Chance Odds Gamble|Exchange Barter Swap|Salvage Scrap Junk|Release Freedom Liberation|Origin Beginning Source|Divinity Godhood Holiness|Enigma Riddle Puzzle|Stability Balance Steadiness|Aspect Facet Guise|Crescendo Finale Climax|Culmination Climax Peak|Curiosity Wonder Nosiness|Aerodynamics Airflow Gliding|Acrobatics Tumbling Backflip|Encumbrance Burden Baggage|Retaliation Payback Revenge|History Past Chronicle|Aspiration Dream Ambition|Partnership Alliance Duo|Cannibalism Appetite Leftovers|Constriction Squeeze Stranglehold|Ballistics Gunpowder Trajectory|Bounty Reward Ransom|Barya Coin Djinn|Leylines Currents Magic|Refraction Prism Rainbow|Dexterity Finesse Agility|Mirage Illusion Oasis|Amber Resin Honey|Copper Penny Bronze|Bronze Copper Brass|Ironwood Timber Oak|Quicksilver Mercury Haste|Granite Boulder Bedrock|Ruby Garnet Scarlet|Sapphire Azure Lapis|Topaz Citrine Amber|Amethyst Violet Lilac|Diamond Jewel Carat|Coral Reef Seashell|Leech Tick Lamprey|Bramblejack Thorns Bramble|Mind Brain Psyche|Haven Refuge Shelter";
window.NOE_PIECES_A = "Black Ebon Inky|White Pale Ivory|Red Crimson Ruby|Blue Azure Cobalt|Green Verdant Emerald|Golden Gilded Aureate|Broken Shattered Cracked|Shattered Broken Splintered|Hollow Empty Vacant|Forbidden Banned Taboo|Forgotten Lost Unremembered|Ancient Olden Elder|Primordial Primeval Ancient|Eternal Endless Timeless|Endless Eternal Infinite|Infinite Boundless Endless|Immortal Undying Deathless|Undying Immortal Deathless|Divine Heavenly Celestial|Sacred Holy Hallowed|Tainted Corrupted Sullied|Cursed Hexed Jinxed|Twisted Warped Gnarled|Savage Feral Brutal|Wicked Evil Vile|Cruel Heartless Merciless|Grim Bleak Dour|Dark Shadowy Murky|Bitter Sour Acrid|Restless Sleepless Fidgety|Relentless Tireless Unstoppable|Unwavering Steadfast Resolute|Resolute Steadfast Unwavering|Silent Quiet Mute|Blind Sightless Unseeing|Mad Insane Deranged|Fallen Toppled Disgraced|Rotten Putrid Decayed|Burning Blazing Smouldering|Frozen Icy Glacial|Caged Jailed Imprisoned|Buried Entombed Interred|Hidden Concealed Unseen|Lost Missing Mislaid|Last Final Ultimate|First Original Foremost|Great Grand Mighty|Heavy Weighty Ponderous|Swift Rapid Fleet|Rapid Swift Hasty|Hungry Ravenous Starving|Wild Untamed Feral|Royal Regal Kingly|Colossal Gigantic Towering|Arcane Occult Mystic|Spectral Ghostly Phantom|Vivid Bright Lurid|Distant Faraway Remote|Unbound Unchained Freed|Drowned Sunken Submerged|Sinister Ominous Menacing|Loyal Faithful Devoted|Perfect Flawless Pristine|Cold Chilly Frigid|Weeping Sobbing Tearful|Screaming Shrieking Howling|Living Breathing Alive|Dying Fading Expiring|Runic Glyphic Inscribed|Ornate Lavish Fancy|Primeval Prehistoric Ancient|Avian Feathered Winged|Potent Mighty Powerful|Elegant Graceful Refined|Horned Antlered Tusked|Rusted Corroded Tarnished|Imperial Regal Royal|Lightless Sunless Unlit|Noble Highborn Gallant|Feathered Plumed Winged|Fortified Armoured Reinforced|Lucky Fortunate Blessed|Prismatic Iridescent Kaleidoscopic|Spiked Barbed Prickly|Supreme Ultimate Paramount|Chosen Anointed Elected|Demonic Fiendish Infernal|Silken Satin Velvet|Studded Riveted Buttoned|Sealed Locked Shut|Glittering Sparkling Shimmering|Clear Transparent Limpid|Multiple Many Numerous|Enduring Lasting Hardy|False Fake Phony|Boundless Limitless Endless|Reactive Jumpy Twitchy|Frantic Panicked Frenzied|Lasting Enduring Lingering|Mystic Occult Arcane|Glorious Splendid Triumphant|Gnawed Chewed Bitten|Defiled Desecrated Sullied|Mourning Grieving Weeping|Mysterious Cryptic Enigmatic|Ceremonial Ritual Solemn|Lonely Solitary Forlorn|Reverent Pious Devout|Sandy Dusty Gritty|Simple Plain Humble|Desecrated Defiled Profaned|Oiled Greased Slippery|Padded Quilted Cushioned|Arid Parched Barren|Dried Withered Parched|Abandoned Deserted Forsaken|Overgrown Untended Mossy|Secluded Hidden Remote|Sunken Drowned Submerged|Ruthless Merciless Heartless|Unseen Invisible Hidden|Ethereal Ghostly Wispy|Rampant Unchecked Raging|Imperfect Flawed Chipped|Worthy Deserving Honourable|Renowned Famous Legendary|Abundant Plentiful Bountiful|Hollow Empty Gutted|Gilded Golden Aureate|Hallowed Blessed Sanctified|Vicious Savage Spiteful|Polished Gleaming Buffed|Crystalline Glassy Faceted|Weathered Worn Eroded|Terminus Final Last";
// What a unique is famous for (found in its mods by tools/build-links.mjs): things / describing words / Silly
window.NOE_SIGN_WORDS = "steal: Trophy Scalp Poacher Thief Collector Trophies Bounty Rogue Plunder / Stolen Borrowed Pilfered / SixtySeconds StolenMods YoinkedMods|rare: Quarry Trophy Bounty Prey Elites Beast Champion / Rare Prized Coveted / RareMobPlease NoRaresLeft|flaskup: Alchemist Elixir Tonic Apothecary Brew Potion Tincture / Drunken Brewed Bottled Overflowing / AlwaysHydrated NeverSober PianoFlasks|charmup: Charm Trinket Token Keepsake Talisman / Charmed Lucky Warded / LuckyCharm ThirdTimesTheCharm|legacies: Amethyst Basalt Bismuth Diamond Gold Granite Jade Quicksilver Ruby Sapphire Silver Stibnite Sulphur Topaz Legacy Heirloom / Jewelled Gilded Inherited / FourLegacies LegacyPlayer DuplicateLegacy|onslaught: Onslaught Haste Frenzy Charge Stampede Fervour / Frenzied Hasty Headlong / GottaGoFast|trigger: Reflex Contraption Clockwork Tripwire Mechanism Snare / Automatic Instinctive / Autocast LookNoHands|immune: Bulwark Immunity Certainty Bastion Aegis / Unbroken Unmoved Steadfast Impervious / ImmuneToFun|mirror: Reflection Twin Doppelganger Mirror Echo Phantom / Mirrored Copied Twofold / CopyPaste|lowlife: Brink Precipice Threshold Deathbed Reaper Ember / Dying Bloodless Desperate / OneHitPoint LivingOnTheEdge|sacrifice: Offering Altar Martyr Tribute Vessel Blood / Offered Forfeit / WorthIt|onelife: Fragility Glass Thread Shard Candle Eggshell / Fragile Brittle Doomed / GlassCannon|sockets: Vacancy Sockets Hollow Void Husk / Empty Socketless Vacant / NoSockets|gemlevel: Mastery Tutor Prodigy Scholar Sage Mentor / Learned Masterful / PlusOneGems|cull: Executioner Guillotine Headsman Gallows Axe Scythe / Condemned Severed / TenPercentLeft|blind: Blindfold Fog Darkness Veil Eclipse / Blind Sightless Unseeing / TurnTheLightsOn|phasing: Phantom Ghost Mist Wraith Veil / Ethereal Intangible Ghostly / WalkThroughWalls|consecrate: Sanctuary Altar Hallow Shrine Chapel Pilgrim / Hallowed Consecrated / HolyGround|volley: Volley Barrage Salvo Hail Swarm / Manifold Scattered / PewPewPew|knock: Shove Recoil Bouncer Gale Impact Ram / Hurled Flung / GetOffMyLawn|taunt: Taunt Mockery Insult Jester Challenge Scorn / Taunting Mocking / ComeAtMe|kills: Slaughter Reaper Tally Massacre Harvest Graveyard / Slain Reaped / BodyCount|luck: Gamble Dice Fortune Wager Coin Omen / Lucky Fortunate / FeelingLucky|cooldown: Hourglass Tempo Metronome Moment Sundial / Timely Hurried / CooldownWhen|corrupt: Corruption Taint Vaal Blight Rot Defilement / Corrupted Tainted / OopsVaaled|double: Encore Twin Repeat Echo Mirror / Twofold Doubled / SayItTwice|always: Constant Perpetuity Eternity Vigil Oath / Perpetual Ceaseless Unending / NeverTurnsOff|abyss: Abyss Chasm Pit Fissure Depths Darkness Horde / Abyssal Lightless Yawning / FollowTheCrack|syndicate: Syndicate Traitor Safehouse Mastermind Informant Interrogator Bribe / Veiled Betrayed Immortal / BargainWithJun|menagerie: Menagerie Net Trapper Beast Capture Cage Trophy / Captured Caged Feral / CapturedAgain|blight: Blight Tower Pump Fungus Tendril Spore Lane / Blighted Festering Creeping / MoreTowersPlease|breach: Breach Rift Hive Hand Clasp Splinter / Grasping Unstable / BreachPlease|delirium: Mirror Fog Nightmare Madness Dream Voice / Delirious Mirrored / WhosTalking|sulphite: Sulphite Azurite Mine Darkness Fossil Miner / Delving Buried / OutOfFlares|essence: Essence Crystal Prisoner Prison Remnant / Imprisoned Frozen Shrieking / LetThemOut|expedition: Logbook Explosive Remnant Excavation Artifact Ruin / Runic Unearthed Buried / BoomThenLoot|harbinger: Harbinger Beacon Messenger Shard / Heralded Portal / SpeakEnglishPls|harvest: Harvest Garden Seed Crop Lifeforce Orchard / Vivid Primal Wild / CropRotation|heist: Contract Blueprint Smuggler Vault Rogue Curio / Stolen Smuggled / AlarmAgain|incursion: Temple Architect Altar Chronicle Portal Ziggurat / Ancient Ruined / WrongDoorAlva|labyrinth: Labyrinth Trial Trap Key Gauntlet / Ascended Justicar / LabAgain|legion: Monolith Legion General Warband Stasis Banner / Timeless Frozen / TapTapTap|mercenary: Mercenary Sellsword Warrant Bounty Bodyguard / Hired Infamous / PayTheMan|mirage: Mirage Djinn Dune Oasis Wish / Shimmering Fading / WasItReal|torment: Spirit Ghost Haunting Soul Chain / Tormented Possessed Haunted / TouchedTheGhost|ritual: Ritual Altar Tribute Favour Circle Sacrifice / Sacrificed Bloodied / DeferredAgain|ore: Ore Verisium Shipment Miner Smelter Vein Ingot / Mined Smelted / NextShipment|wildwood: Wildwood Wisp Lantern Primalist Grove Mist / Wild Primal Vivid / JuicedWisps|strongbox: Strongbox Lock Ambush Coffer Cache Chest / Locked Trapped Guarded / ClickedTheBox|shrine: Shrine Idol Altar Pilgrim Blessing / Blessed Gilded Divine / ShrineBuff|memory: Memory Reverie Recollection Strand Incarnation / Remembered Fading Forgotten / WhereWasI|synthesis: Memory Nexus Fragment Echo Loom / Synthesised Fractured Forgotten / RememberNothing|ultimatum: Ultimatum Trial Wager Ruin Bargain Gamble / Ruinous Unrelenting / OneMoreRound|demons: Demon Portal Swarm Hellion Horror / Demonic Hellish / DemonsAgain|rogueexile: Exile Rogue Outcast Rival Bodyguard / Exiled Wild / NotTheExile|exarch: Exarch Ember Altar Star Crusade / Searing Cleansing / TheRedAltar|eater: Eater Maw Hunger Tentacle Altar / Devoured Gnawing / TheBlueAltar|conqueror: Conqueror Crusader Hunter Warlord Redeemer Citadel / Conquered Awakened / DieBeam|maven: Maven Witness Crucible Collection Invitation / Witnessed Watched / SheIsWatching|scarab: Scarab Beetle Idol Carapace / Gilded Winged / ScarabTax|sentinel: Sentinel Drone Recombinator Watcher / Empowered / BeepBoop|cards: Card Deck Fortune Gambler Dealer / Stacked Dealt / WrongCard|thread: Thread Loom Weaver Tapestry Spindle / Woven Tangled / LostTheThread|mapboss: Throne Tyrant Arena Guardian Bodyguard / Guarded Dreaded / BossRusher|quantity: Hoard Bounty Plunder Treasure Fortune / Bountiful Gilded / LootPlease|packs: Horde Pack Swarm Throng Host / Teeming Swarming / PackSize|gamble: Gamble Dice Fate Wager Chaos / Unstable Random / LuckyThisTime|experience: Lesson Veteran Pilgrim Journey / Seasoned / AlmostNinetyFive|azmeri: Spirit Wisp Stag Owl Bear Wolf Grove / Azmeri Possessed Sacred Wild / FollowTheWisp|circle: Circle Summoner Rune Megalith Stone / Summoned Runic Ancient / OneMoreCircle|city: City Citadel Gate Market Siege Tyrant / Invaded Fallen Walled / NoCitadelHere|cleanse: Corruption Cleansing Blight Nexus Purge / Cleansed Corrupted Tainted / CleanTheMap|tower: Tower Tablet Spire Beacon Precursor / Ancient Distant / TowerAgain|biome: Forest Swamp Mountain Desert River Hunter / Wild Untamed / TouchGrass|jado: Spy Shadow Secret Relic Whisper / Hidden Stolen / JadoKnows|doryani: Science Experiment Corruption Machine Lattice / Volatile Forbidden / TrustDoryani|hilda: Hunter Hunt Prey Trophy Beast Trail / Hunted Feral / HildaTaxed";
window.NOE_ACTIVE = `Fire: Burning Blazing Smouldering Searing Flaming Scorching Smoking | Burned Burnt Scorched Charred Seared Kindled Ignited Torched Cremated | Burn Blaze Smoulder Kindle Scorch
Cold: Freezing Shivering Chilling Thawing | Frozen/Froze Chilled Frosted Frostbitten/ Iced Numbed | Freeze Shiver Thaw
Lightning: Crackling Thundering Sparking Striking Surging | Struck Electrified Shocked Charged Jolted | Strike Thunder Crackle Surge
Chaos: Unravelling Corrupting Withering Festering Decaying | Corrupted Tainted Unravelled Withered Twisted Ruined | Unravel Wither Decay Fester
Physical: Crushing Breaking Bruising Pounding Brawling | Crushed Broken/Broke Battered Bruised Shattered Bludgeoned | Break Crush Brawl Shatter
Elemental: Burning Freezing Crackling Surging Raging | Burned Frozen/Froze Shocked Scorched Conjured | Burn Freeze Surge
Curse: Cursing Hexing Haunting Damning | Cursed Hexed Damned Jinxed Doomed Afflicted | Curse Hex Haunt
Spell: Chanting Conjuring Casting Channelling Enchanting | Conjured Enchanted Bewitched Summoned Spellbound/ | Conjure Chant Channel
Projectile: Flying Piercing Raining Whistling | Pierced Impaled Skewered Riddled | Pierce Fly Scatter
Storm: Raging Howling Thundering Brewing Gathering | Stormed Battered Drenched Stormtossed/ | Thunder Rage Howl
Death: Dying Mourning Decaying Rotting Grieving | Slain/Slew Buried Entombed Mourned Murdered Killed | Die Mourn Perish Rot
Blood: Bleeding Bloodletting Dripping Seeping | Bloodied Bled Bloodstained/ Wounded Butchered | Bleed Butcher Drip
Bone: Rattling Breaking Cracking Grinding | Broken/Broke Fractured Splintered Cracked | Rattle Break Crack
Holy: Praying Kneeling Blessing Praising | Blessed Anointed Hallowed Consecrated Redeemed | Pray Kneel Repent
Heresy: Sinning Blaspheming Tempting Doubting | Tempted Forsaken/Forsook Excommunicated Condemned Defiled | Sin Blaspheme Doubt
Light: Shining Glowing Gleaming Dawning Blinding | Illuminated Blinded Lit | Shine Glow Gleam
Darkness: Fading Lurking Darkening Creeping | Darkened Shrouded Eclipsed Shadowed Veiled | Fade Lurk
Water: Drowning Flowing Sinking Rising Drifting | Drowned Sunken/Sank Flooded Submerged Washed | Drown Sink Drift Flow
Earth: Quaking Crumbling Trembling Digging | Buried Crumbled Shattered Unearthed Quarried | Crumble Tremble Dig Quake
Wind: Howling Whispering Drifting Soaring | Windswept/ Scattered Blown/ Weathered | Howl Drift Soar
War: Marching Conquering Besieging Charging Warring | Conquered Besieged Vanquished Routed Defeated Captured | March Conquer Fight Charge
Madness: Raving Laughing Screaming Unravelling | Maddened Crazed/ Deranged Unhinged Possessed | Rave Scream Laugh Unravel
Dream: Dreaming Sleeping Slumbering Waking | Dreamt Awakened Forgotten/Forgot Imagined | Dream Sleep Slumber Awaken
Night: Prowling Stalking Waning Darkening | Moonlit/ Benighted/ Shadowed Haunted | Prowl Stalk Wane
Sun: Rising Shining Dawning Blazing | Sunburnt/ Sunlit/ Scorched Blinded | Rise Shine Dawn
Moon: Waxing Waning Howling Rising | Moonlit/ Moonstruck/ Eclipsed | Wane Howl Rise
Star: Falling Shining Wandering Fading | Starstruck/ Fallen/ Scattered Shattered | Fall Shine Wander
Fate: Foretelling Weaving Unravelling Waiting | Foretold Doomed Fated/ Destined/ Promised | Foretell Weave Wait
Luck: Gambling Wagering Betting Rolling | Gambled Wagered Jinxed Cheated | Gamble Wager
Revenge: Avenging Hunting Reckoning Stalking | Avenged Wronged Betrayed Punished Hunted | Avenge Punish Hunt
Treachery: Betraying Scheming Lying Plotting | Betrayed Deceived Backstabbed Framed Exiled | Betray Scheme Deceive
Martyrdom: Suffering Sacrificing Kneeling Offering | Sacrificed Martyred Offered Condemned | Suffer Kneel Sacrifice
Wealth: Hoarding Trading Plundering Counting | Plundered Gilded Hoarded Robbed Ransomed | Hoard Plunder Trade
Greed: Hoarding Craving Grasping Coveting | Hoarded Robbed Coveted Swindled Devoured | Hoard Crave Covet
Hunger: Starving Devouring Feasting Gnawing | Devoured Starved Consumed Famished/ | Feast Starve Devour Hunger
Pain: Suffering Aching Screaming Stinging | Tortured Tormented Lashed Wounded Punished | Suffer Ache Scream Endure
Silence: Whispering Listening Waiting Fading | Silenced Muted Hushed Unspoken/ Forgotten/Forgot | Whisper Listen Hush
Downfall: Falling Crumbling Collapsing Sinking | Fallen/ Ruined Toppled Overthrown/Overthrew Wrecked | Fall Crumble Collapse
Hope: Hoping Dreaming Praying Believing Dawning | Saved Promised Redeemed Rescued | Hope Dream Believe Endure
Love: Longing Yearning Weeping Embracing | Beloved/ Jilted Adored Loved Heartbroken/ | Love Yearn Weep
Glory: Conquering Prevailing Rising Boasting | Honoured Crowned Exalted Praised | Conquer Prevail Triumph
Fury: Raging Seething Roaring Snarling | Enraged Infuriated Provoked Unleashed | Rage Roar Seethe
Nature: Growing Blooming Creeping Withering | Overgrown/Overgrew Rooted Withered Entangled | Bloom Grow Wither
Beast: Howling Prowling Growling Stalking | Devoured Mauled Hunted Tamed Bitten/Bit | Howl Prowl Growl Hunt
Undead: Rotting Shambling Rising Decaying | Reanimated Buried Exhumed Raised | Rise Shamble Rot
Ghost: Haunting Wailing Fading Drifting | Haunted Possessed Departed/ Exorcised | Haunt Wail Fade
Speed: Running Racing Galloping Sprinting Fleeing | Outrun/Outran Outpaced Hastened Chased | Run Race Flee
Damage: Breaking Wrecking Shattering Smashing | Wrecked Shattered Smashed Destroyed Devastated | Break Wreck Smash
Ice: Freezing Thawing Glistening Creaking | Frozen/Froze Iced Frosted Shattered | Freeze Shatter Thaw
Winter: Lingering Howling Freezing Waning | Wintered Snowbound/ Frozen/Froze Withered | Endure Freeze Wither
Thunder: Rolling Roaring Rumbling Booming | Thunderstruck/ Deafened Shaken/Shook Struck | Rumble Roar Boom Strike
Sea: Drowning Rising Raging Rolling | Drowned Sunken/Sank Marooned Stranded | Drown Sail Sink
Stone: Crumbling Standing Weathering Cracking | Carved Petrified Weathered Shattered | Crumble Endure Carve
Metal: Forging Ringing Rusting Gleaming | Forged Tempered Rusted Molten/ | Forge Temper Rust
Ash: Falling Smouldering Drifting Choking | Ashen/ Burnt/Burned Charred Scattered | Smoulder Drift Settle
Smoke: Rising Choking Drifting Curling | Smoked Smothered Choked Veiled | Drift Choke Rise
Mist: Creeping Drifting Rolling Fading | Shrouded Veiled Lost/ Clouded | Drift Creep Fade
Rain: Falling Pouring Drumming Lashing | Drenched Soaked Rainswept/ Washed | Fall Pour Drench
Forest: Whispering Growing Creeping Rustling | Overgrown/ Felled Rooted Lost/ | Whisper Grow Creep
Desert: Scorching Shifting Baking Wandering | Parched Sunburnt/ Buried Scorched | Thirst Wander Burn
Mountain: Looming Crumbling Towering Quaking | Buried Climbed Snowcapped/ Crumbled | Climb Loom Quake
Sky: Falling Burning Darkening Weeping | Fallen/Fell Skyborne/ Torn/Tore Darkened | Fall Soar Darken
Dawn: Breaking Rising Burning Waking | Awakened Sunlit/ Reborn/ | Rise Break Wake
Dusk: Falling Fading Creeping Dimming | Dimmed Faded Shadowed | Fall Fade Dim
Life: Breathing Beating Clinging Growing | Reborn/ Spared Healed Alive/ | Breathe Live Cling
Soul: Wandering Weeping Burning Drifting | Bound/ Stolen/Stole Tethered Damned | Weep Wander Burn
Shadows: Creeping Lurking Whispering Stalking | Shadowed Hidden/Hid Shrouded | Lurk Creep Stalk
Time: Fading Ticking Slipping Passing | Timeless/ Forgotten/Forgot Borrowed Lost/ | Fade Pass Slip
Eternity: Waiting Lingering Enduring Fading | Endless/ Undying/ Forgotten/Forgot | Endure Linger Wait
King: Reigning Ruling Falling Conquering | Crowned Dethroned Beheaded Fallen/Fell | Reign Rule Kneel
Crown: Falling Rusting Gleaming Slipping | Crowned Stolen/Stole Broken/Broke Tarnished | Fall Rust Slip
Fear: Creeping Whispering Trembling Lurking | Terrified Frightened Haunted Feared | Tremble Cower Flee
Nightmare: Haunting Waking Screaming Creeping | Haunted Tormented Awakened | Haunt Wake Scream
Rot: Spreading Festering Creeping Oozing | Rotten/ Festered Decayed Putrid/ | Fester Spread Decay
Plague: Spreading Festering Creeping Coughing | Infected Plagued Afflicted Quarantined | Spread Fester Infect
Venom: Dripping Burning Seeping Creeping | Poisoned Bitten/Bit Envenomed | Drip Seep Bite
Serpent: Coiling Hissing Slithering Striking | Coiled Bitten/Bit Shed/ | Coil Hiss Strike
Demon: Laughing Lurking Burning Whispering | Possessed Bound/ Banished Summoned | Whisper Burn Bargain
Dragon: Burning Soaring Hoarding Sleeping | Scaled Slain/Slew Awakened | Burn Soar Hoard
Magic: Crackling Burning Humming Fading | Enchanted Bewitched Hexed Conjured | Conjure Enchant Cast
Crystal: Gleaming Shattering Humming Growing | Shattered Crystallised Faceted | Shatter Gleam Hum
Mirror: Shattering Staring Reflecting Cracking | Shattered Reflected Cracked | Reflect Shatter Stare
Faith: Kneeling Praying Wavering Burning | Blessed Forsaken/Forsook Converted | Pray Kneel Believe
Justice: Judging Weighing Hunting Falling | Judged Condemned Hanged Sentenced | Judge Condemn Punish
Honour: Standing Fighting Falling Keeping | Honoured Sworn/Swore Disgraced | Swear Stand Serve
Secret: Whispering Lurking Keeping Rotting | Hidden/Hid Forgotten/Forgot Buried Unspoken/ | Whisper Hide Keep
Knowledge: Seeking Burning Whispering Consuming | Forbidden/Forbade Forgotten/Forgot Written/Wrote | Seek Learn Consume
Machine: Grinding Humming Turning Rusting | Broken/Broke Rusted Wound/ | Grind Hum Turn
Defence: Standing Guarding Enduring Holding | Guarded Shielded Defended Fortified | Stand Endure Guard Defend
Ignite: Burning Igniting Smouldering Kindling | Ignited Kindled Burned Torched Scorched | Ignite Burn Kindle
Freeze: Freezing Shivering Shattering Thawing | Frozen/Froze Shattered Frostbitten/ Entombed | Freeze Shatter Thaw
Chill: Chilling Shivering Slowing | Chilled Slowed Frosted | Shiver Chill
Shock: Shocking Sparking Crackling Jolting | Shocked Electrified Jolted Stunned | Shock Crackle Spark
Poison: Festering Seeping Withering | Poisoned Envenomed Tainted Infected Plagued | Fester Wither Seep
Bleed: Bleeding Dripping Seeping | Bled Bloodied Lacerated Wounded Gashed | Bleed Drip
Stun: Reeling Staggering Dazing | Stunned Dazed Staggered Concussed | Stagger Reel
Fear: Fleeing Trembling Cowering Screaming | Terrified Feared Haunted Frightened | Flee Tremble Cower
Despair: Weeping Mourning Despairing Grieving | Forsaken/Forsook Abandoned Mourned Broken/Broke | Weep Despair Mourn
Life: Living Breathing Surviving Healing | Revived Reborn/ Healed | Live Breathe Survive
Mana: Channelling Draining Flowing Thinking | Drained Depleted Siphoned | Channel Drain
Energy Shield: Shimmering Fading Recharging | Shielded Warded Veiled Shattered | Shimmer Recharge
Armour: Clanking Enduring Rusting | Armoured Ironclad/ Plated Dented | Endure Rust Clank
Evasion: Dodging Flickering Vanishing Dancing | Evaded Eluded Outwitted Dodged | Dodge Vanish Dance
Minion: Serving Obeying Marching Swarming | Summoned Commanded Raised | Serve Obey March Swarm`;
window.NOE_BROAD = `
Fire: Flame Ember Ash Pyre Cinder Blaze Inferno Smoke Flames Embers Ashes Bonfire Wildfire Furnace Torch Kindling Hearth Conflagration Brimstone Scorch Heat Coal Soot Beacon Lava Magma | Arsonist Pyromancer Firebrand Kindler Flamekeeper Ashwalker Emberborn Torchbearer | FireHazard SmokeAlarm BurntToast Barbecue ThisIsFine Marshmallow HotSauce | Frost Rain Winter Water Tide Snow Ice Flood | NeverGoesOut WhenTheFireDies TheLongBurning FedToTheFlames TheHearthWentCold BornOfFlame NothingLeftToBurn WhatTheFireSpared AshesRemember TheFirstSpark | JustAddWater ItsOnlyWarm NoOpenFlames StopDropAndRoll WhoLitThis EverythingIsFuel
Cold: Frost Ice Rime Winter Glacier Blizzard Hail Snow Icicle Permafrost Hoarfrost Tundra Sleet Snowfall Avalanche Shiver Iceberg Snowdrift Frostbite | Cryomancer Icebinder Frostwalker Winterborn Snowblind Frostborn Icebreaker Coldheart | BrainFreeze Popsicle ColdFeet Snowman WearAScarf FridgeDoor IceCream | Flame Summer Ember Sun Hearth Thaw Fire Spring | WinterNeverLeft TheLongWinter NoSpringAfterThis SnowOnTheGrave TheThawNeverCame ColderThanTheGrave WhereWinterSleeps LastWarmNight FrozenMidPrayer | ForgotMyJacket CloseTheDoor SomebodyShutAWindow ColdHandsColdLoot IceToMeetYou
Lightning: Thunder Storm Spark Bolt Tempest Static Voltage Thunderbolt Stormcloud Thunderclap Current Arc Surge Flash | Stormcaller Thunderer Conductor Stormborn Sparkborn Thunderchild Stormchaser | ForkInSocket PowerBill StaticSocks BlownFuse LooseWire UnpluggedIt | Earth Calm Silence Stone Roots Stillness | CountTheSeconds BeforeTheThunder StruckTwice TheSkyKeepsScore ThunderComesAfter TheCalmNeverCame WrittenInLightning TheSkyAnswered | TurnItOffAndOn DontTouchThatWire GroundedByMum HairStandingUp FiveBarsNoSignal
Chaos: Entropy Ruin Decay Doom Shadow Malice Void Corruption Disorder Havoc Turmoil Mayhem Pandemonium Unravelling Anarchy Rot Oblivion | Occultist Defiler Corruptor Doombringer Anarchist Unmaker Heretic | ChaosResWhen NegativeSixty OopsAllChaos ForgotChaosRes NoPlanAtAll | Order Peace Harmony Law Reason Purity Silence | NothingStaysWhole OrderWasALie TheCentreFell AllThingsUnravel OutOfOrder PeaceWasBrief TheUnmaking LawOfNoLaws | ThisWasThePlan ItGotOutOfHand OrganisedMess CappedTheWrongRes
Physical: Steel Iron Blood Bone Muscle Bruise Scars Sinew Knuckle Fist Impact Brawn Blade Hammer | Bruiser Brawler Gladiator Ironclad Breaker Pugilist Wrecker | GymMembership LegDay PunchedIt Bonk ProteinShake | Spirit Magic Mind Spell Ghost | OnlySteelAnswers FleshAndIron BoneOnBone NoMagicOnlySteel WhatFistsAreFor TheWeightOfIron BruisedNotBroken | HitItHarder ViolenceSolvesIt SkippedLegDay ReadsWithFists
Elemental: Flame Frost Thunder Ember Rime Spark Prism Tempest Blaze Snow Storm Trinity | Elementalist Stormcaller Pyromancer Cryomancer Conduit Primalist | WeatherReport AllTheColours RainbowBuild FourSeasons | Steel Flesh Stone Chaos | FlameFrostAndThunder ThreeStormsOneSky AllThreeAtOnce AshIceAndThunder EverySkyAtOnce | PickAnElement AllResAreRed WeatherAppBuild SeventyFiveIsPlenty
Curse: Hex Malice Jinx Omen Bane Malison Affliction Blight Enmity Spite Torment | Hexer Cursebearer Jinxer Witch Hag Malefactor | BadLuck JinxedIt CurseWords BrokenMirror | Blessing Grace Mercy Prayer Favour | HexedAndHaunted CursedToRemember NoBlessingLeft MyMothersCurse SpokenOnce BlessedByNoOne TheCurseHoldsStill | HexesMostlyExes CursedInstall MildlyHexed BlameTheHex
Spell: Incantation Sigil Glyph Arcana Rune Grimoire Cantrip Invocation Sorcery Enchantment Ritual Verse Chant | Spellweaver Archmage Magus Conjurer Warlock Sorcerer Runecaller Scholar | WizardHat FingerWiggle AbraCadaver HocusPocus BookClub | Steel Silence Sword Fist | WordsThatBurn TheUnspokenWord LastPageMissing SpokenInAsh TheSpellRemembers WrittenInMarrow | SpellingBee WrongIncantation ReadItBackwards CastedNotCast
Projectile: Arrow Volley Bolt Barrage Salvo Shrapnel Hail Missile Shard Fletching | Marksman Deadeye Sharpshooter Archer Fletcher Sniper | PewPew MissedAgain Offscreened StormtrooperAim MoreArrows | Shield Wall Bulwark Fist | ArrowsLikeRain TheLastArrow NeverSeenComing LooseTheVolley FarBeyondReach OneArrowLeft | ShootsFirst AimIsOptional NeedsMoreProj CantHitABarn
Storm: Tempest Thunder Gale Squall Deluge Thunderhead Downpour Maelstrom Cloudburst Cyclone Monsoon | Stormcaller Stormborn Stormchaser Stormrider Thunderer | BadWeather Umbrella WeatherMan WetSocks | Calm Harbour Stillness Dawn Shelter Silence | EyeOfTheStorm TheStormBreaks NoHarbourLeft CalmBeforeMe TheStormHasAName AfterTheRain | ForgotMyUmbrella LightDrizzle RainCheck
Death: Grave Tomb Funeral Shroud Coffin Dirge Reaper Crypt Wake Burial Demise Mortality Epitaph Requiem Pallor | Undertaker Gravedigger Mortician Mourner Psychopomp Deathbringer Pallbearer | RespawnTimer SkillIssue FreeFuneral BuyOneGraveGetOne | Life Birth Breath Dawn Mercy Tomorrow | DeathCanWait NotYetSaidDeath TheGraveIsPatient NoGraveForMe DeathKnewMyName DiedStandingUp LastBreathFirst TheReaperBlinked | DiedToGround BackToTheShore DeathByLag GraveyardShift SixPortalsLater
Blood: Vein Gore Heart Wound Crimson Haemorrhage Scar Artery Bloodline Bloodshed Marrow Flesh Clot | Bloodletter Butcher Bleeder Leech Sanguinary Haemophage | BandAid PaperCut Nosebleed BloodTest TypeO | Water Ash Mercy Milk Wine | BloodRemembers PaidInBlood ThickerThanWater BloodForNoOne TheVeinRunsDry WrittenInBlood NoCleanHands | DonatedTooMuch BloodTypeRed ItsNotMyBlood
Bone: Marrow Skull Rib Ossuary Skeleton Spine Knuckle Femur Vertebra Cairn Relic | Bonesetter Bonecarver Ossifier Gravedigger Bonepicker | Calcium MilkDrinker FunnyBone SpookyScary | Flesh Skin Muscle | BoneRemembers DownToTheMarrow BonesDontLie TheThroneOfRibs WhatFleshForgot | DrinkYourMilk NoBonesDay BadToTheBone
Holy: Halo Prayer Psalm Relic Grace Censer Sermon Hymn Sanctity Light Blessing Miracle Altar Benediction Scripture | Saint Martyr Pilgrim Paladin Confessor Priest Zealot Apostle | HolyCow HolyMoly SundaySchool ChoirPractice | Sin Heresy Blasphemy Profane Hell | SaintOfNothing NoPrayerAnswered TheHaloSlipped GraceDeferred FaithOutlivedGod ThePewsAreEmpty | OnlyOnSundays HolierThanLoot PrayToRNG AmenIGuess
Heresy: Vice Sin Guilt Shame Lust Pride Wrath Envy Gluttony Sloth Blasphemy Temptation | Sinner Heretic Penitent Blasphemer Tempter | GuiltyPleasure SorryNotSorry OopsAgain | Virtue Grace Innocence Mercy Purity | SinWithoutShame NoSaintInMe ForgiveNothing TheSeventhSin VirtueWasBoring | SinBinned ItWasWorthIt ConfessedInGlobal
Light: Dawn Radiance Glow Beacon Halo Lantern Glimmer Gleam Lustre Candle Daybreak Starlight | Lightbearer Lamplighter Beacon Torchbearer Seraph | TurnTheLightsOn FlashPhotography SunglassesOn | Dark Shadow Night Gloom Dusk Void | TheLastLantern LightAtNoTunnel LeaveTheLightOn WhereLightFails TheCandleHeldOut BlindedByDawn | LightModeUser BulbNeedsChanging HundredLightRadius
Darkness: Shadow Gloom Night Dusk Murk Void Shade Eclipse Umbra Midnight Blackness Chasm | Shadowborn Nightwalker Shade Darkling Lurker | WhoTurnedItOff DarkMode StubbedMyToe | Light Dawn Lantern Sun Day Candle | TheDarkKnowsMe NoLanternLeft WhatTheDarkHides AfterTheLastLight SwallowedByNight TheDarkIsKind | DarkModeUser OutOfFlares CantSeeMyLoot
Water: Tide Wave Flood Rain River Undertow Deluge Brine Ocean Torrent Current Tears Whirlpool | Mariner Tidecaller Diver Drowner Ferryman Siren | WetSocks PoolParty SurfsUp Hydrated | Fire Sand Drought Dust Ember Desert | TheTideReturns DrownedTwice StillWatersRunRed TheRiverTookMe NoShoreInSight AllRiversEndHere | DrinkMoreWater NoLifeguard WaterIsWet
Earth: Stone Boulder Tremor Fissure Bedrock Quake Mountain Soil Clay Dust Cavern Crag | Mason Earthshaker Quaker Delver Stoneborn | RockBottom PotholeMaker RockAndRoll | Sky Wind Storm Cloud Heaven | TheMountainWaits StoneRemembers BuriedAlive TheGroundGaveWay RootsRunDeep | TouchedGrass DirtNap MudOnMyBoots FlatWraeclast
Wind: Gale Gust Squall Zephyr Breeze Whirlwind Tempest Updraft Whisper Cyclone | Windcaller Stormrider Drifter Windborn | LeafBlower HairDryer DeskFan Breezy | Stone Earth Stillness Silence Mountain | TheWindKnows GoneWithTheGale WhereTheWindDies CarriedByNothing NoWindNoMercy | BreakingWind BadHairDay SecondWind
War: Battle Siege Conquest Banner Slaughter Campaign Crusade Carnage Vanguard Skirmish Trench | Warlord Soldier General Conqueror Veteran Warmonger | PillowFight SnackBreak WarOnDrops | Peace Truce Harvest Mercy Home | NoOneWonTheWar TheWarCameHome PeaceIsForTheDead AfterTheSiege TheLastBanner WarNeverSleeps | WarCrimesPending SorryAboutTheMess PeaceWasNoLoot
Madness: Delirium Frenzy Lunacy Mania Hysteria Nightmare Folly Paranoia Whispers Delusion Raving | Madman Lunatic Raver Dreamer Fanatic Maniac | TinfoilHat LostTheRemote TalksToChests | Reason Sanity Calm Wisdom Silence | SanityWasOverrated TheVoicesAgree MadnessIsPatient ReasonLeftFirst TheWallsAnswered | OneMoreMap TouchGrassPlease FineProbably FiveThousandHours
Dream: Slumber Vision Reverie Nightmare Sleep Fantasy Mirage Trance Memory Lullaby | Dreamer Sleepwalker Oneiromancer Visionary | FiveMoreMinutes OverSlept AlarmClock Snooze | Waking Dawn Truth Morning | NeverWakeMe TheDreamerDreamsMe WokeUpWrong StillAsleep DreamsDieAtDawn TheLongSleep | SleepIsForSC HitSnooze AltF4Dream
Night: Midnight Dusk Moon Shadow Twilight Nightfall Starlight Eventide Gloom Eclipse | Nightwalker Nightborn Watchman Owl Prowler | PastMyBedtime NightShift LateSnack | Day Dawn Sun Noon Morning | NightWithoutEnd TheMoonIsWatching DawnIsALie TheNightKeepsMe NoMorningComes | OneMoreMapThenBed UpUntilPatch SleepSchedule
Sun: Dawn Daybreak Noon Radiance Zenith Corona Solstice Sunfire Sunrise Summer | Sunborn Sunpriest Dawnbringer Solarite | Sunscreen SunBurnt PraiseIt Vitamins | Moon Night Eclipse Shadow Winter | TheSunForgotUs LastSunrise SunOverRuins NoonHasNoShadow TheSunBleeds | TooMuchSun WhatIsTheSun FactorFifty
Moon: Crescent Eclipse Lunacy Tide Moonlight Midnight Silver Moonrise | Moonborn Moonchild Lunatic Moonsinger | CheeseRock HowlingAgain FullMoonAgain | Sun Dawn Noon Day | TheMoonIsHungry DaughterOfTheMoon BloodOnTheMoon TheMoonLiedToMe | MadeOfCheese OverTheMoon HalfMoonHalfOff
Void: Emptiness Nothing Oblivion Vacuum Null Silence Chasm Hollow Eternity | Voidborn Voidwalker Shaper Elder Maven | ShoutedAtNothing VoidWhereProhibited NullAndVoid | Star Light Dawn Life Creation | TheVoidLooksBack NothingAnswered WhereNoStarBurns SilenceBetweenStars TheVoidRemembers | StaredBackAwkwardly VoidedMyWarranty NothingToSeeHere
The Void: Gamble Wager Prize Mystery Unknown Chance Lottery | Gambler Dealer Collector | AnotherVaalOrb NotAMageblood FiveTurnInsLater | Certainty Promise | ReachedIntoTheVoid ClaimedByTheVoid ThePrizeWithin WhatTheVoidReturned TheVoidOwesAPrize | VoidPaidInVaalOrbs TheVoidKeptMyCard CouldBeAnything OneCardAnyPrize
Star: Comet Constellation Nova Starlight Meteor Cosmos Heaven Zenith Starfall | Stargazer Astronomer Starborn Wanderer | OneStarReview StarStruck GoldStar | Void Mud Earth Pit | TheStarsWentOut BornUnderNoStar CountingDeadStars TheStarThatStayed | FiveStarUseless WouldNotRecommend
Fate: Destiny Prophecy Omen Doom Augury Thread Lot Fortune Verdict | Prophet Oracle Seer Augur Fateweaver | FortuneCookie Horoscope BadRolls | Choice Chance Will Freedom | FateLookedAway WrittenByNoOne NoFateNoMaster TheThreadSnapped FateOwesMe | ItWasRigged RNGesusSaves BlameTheRolls
Luck: Fortune Chance Gamble Wager Dice Windfall Clover Coin | Gambler Hustler Dicer Rogue | BadLuckProtection FreeDivine ThirteenthTry | Misfortune Skill Fate Ruin | LuckRanOut FortunesOrphan TheDiceLied OneLastGamble LuckIsATyrant | SkillNotIncluded SSFLuck NeverLucky HalfMyDivs
Revenge: Vengeance Retribution Reckoning Vendetta Grudge Wrath Spite Justice Payback | Avenger Reaver Nemesis Executioner | StrongEmail OneStarReview MadAboutIt | Mercy Forgiveness Peace Pardon | NoForgiveness IRememberYourFace TheDebtComesDue ServedCold TwoGravesDug MercyWasYesterday | ReportedForLoot PettyAsHell RageWhispered
Treachery: Betrayal Treason Deceit Backstab Lie Perfidy Knife Mask Bargain | Traitor Judas Turncoat Deceiver Informant | GuildStashThief AwkwardMeeting ScammedAgain | Loyalty Trust Oath Honour Faith | EtTuDoryani TheKnifeSmiled TrustedOnce BrothersNoMore LoyalToALie MyFriendsKnife | TookTheGuildStash KickedFromParty ItWasJustBusiness
Martyrdom: Offering Sacrifice Tribute Altar Ritual Martyrdom Tithe Libation Knife Pyre | Martyr Supplicant Priest Victim Chosen | TookOneForTheTeam NotTheGoat VolunteeredYou | Greed Mercy Salvation Survival | TheAltarIsHungry NothingLeftToGive IWasTheOffering BloodForTheSun TheKnifeWasMine | SacrificedMyWeekend GoatNotIncluded TeamPlayer
Wealth: Gold Treasure Hoard Coin Fortune Riches Vault Plunder Jewel Bounty | Merchant Hoarder Magnate Banker Miser | TaxSeason ThreeHundredTabs PriceFixed | Poverty Rags Debt Dust Famine | GoldDoesntBleed ACrownOfCoins RichInGraves TheVaultWasEmpty BoughtMyOwnGrave | StillPoor OneChaosOffer NetWorthZero
Greed: Avarice Hunger Hoard Gluttony Coin Vault Gold Want | Hoarder Miser Glutton Collector | FullStash JustOneMoreTab MineMineMine | Charity Mercy Enough Generosity | NeverEnough GreedAteTheKing TheHungryPurse OneCoinTooMany | StashTabSale PickedUpWisdoms LootsEverything
Hunger: Famine Feast Appetite Starvation Thirst Maw Gluttony Craving | Devourer Glutton Cannibal Starveling | SnackTime SecondBreakfast MidnightKebab | Feast Plenty Fullness Harvest | StillHungry TheFeastNeverEnds FedOnNothing TheMawRemembers LastSupperAlone | SkippedLunch OrderedPizza HangryBuild
Pain: Agony Torment Anguish Suffering Misery Ache Torture Sting Lash | Tormentor Torturer Sufferer Masochist | Ouch StubbedToe WalkItOff | Joy Comfort Mercy Bliss Relief | PainIsATeacher WeWhoSuffer AgonyKnowsMe NoComfortHere TaughtByScars | ItOnlyHurtsALot PainPeko TakeAnAspirin
Silence: Hush Stillness Quiet Void Whisper Calm Muteness | Listener Mute Monk Watcher | MutedGlobal LibraryVoice ShhhLoot | Noise Thunder Scream Song Roar | TheSilenceAnswered AfterTheLastWord HushSaidTheGrave NoSongLeft | MicWasMuted GlobalChatOff ReadTheRoom
Downfall: Ruin Rubble Wreck Collapse Downfall Ashes Desolation Decay Remnant Wasteland | Ruiner Wrecker Scavenger Despoiler | OopsBrokeIt SomeAssembly BrickedIt | Glory Empire Creation Dawn Hope | AmongTheRuins RuinCameEarly NothingWorthSaving AllEmpiresEnd WhatRuinLeftMe | RenovationNeeded BrickedMyBuild FixerUpper
Hope: Dawn Promise Faith Light Spring Tomorrow Salvation Wish | Dreamer Pilgrim Believer Saviour | CopiumDealer NextLeagueSurely TrustTheProcess | Despair Doom Dread Grief | HopeDiesLast NoHopeNoFear TheLastGoodDawn HopeWasTheTrap StillStandingSomehow | SurelyThisTime HopiumEnjoyer PatchWillFixIt
Love: Heart Kiss Passion Devotion Longing Romance Embrace Beloved | Lover Bride Widow Sweetheart | LoveLetter FirstDate LeftOnRead | Hatred Grief Spite Solitude | LovedAndLost BuriedMyHeart LoveOutlivesUs TheLastKiss HeartlessByChoice | LoveIsAMimic SwipedLeft DivorcedByPoE
Glory: Honour Oath Valour Duty Virtue Renown Loyalty Creed | Champion Knight Warrior Chieftain | HonourSystem NoHonourNoLoot GoodSport | Shame Disgrace Betrayal Cowardice | DiedWithHonour HonourOutlivesUs NoShameInDying BoundByHonour TheLastHonestMan | FoughtFairLost HonourResZero OneMoreHonour
Fury: Rage Wrath Frenzy Anger Ferocity Tantrum Storm Outrage | Berserker Rager Ravager | AngerIssues CapsLock RageQuit | Calm Patience Peace Serenity | FuryWithoutEnd WrathNeedsNoReason PatienceIsGone TheQuietBeforeMe | BrokeMyKeyboard DeepBreaths LowOnPatience
Nature: Thorn Root Grove Briar Moss Bramble Oak Bloom Forest Wilds Vine Seed | Druid Gardener Warden Woodsman | HousePlant TouchGrass HayFever | Steel City Empire Machine Ruin | TheForestTakesBack RootsBeneathRuins TheWildsRemember ThornsForTheKing | AllergicToGrass Compostable WateredDaily
Beast: Fang Claw Pelt Howl Maw Talon Antler Hide Pack Predator Monster | Beastmaster Tamer Hunter Houndmaster | GoodBoy PetTheBeast BadDog | Hunter Cage King Prey | TheBeastWasLonely FangsBeforeMercy NoLeashHolds WhatTheHunterFeared | WhoLetItOut BeastMode NeedsWalkies
Undead: Ghoul Zombie Wraith Revenant Lich Corpse Skeleton Crypt Spectre Shambler | Necromancer Gravecaller Deathspeaker | NeedsCoffee MondayMorning SmellsFunny | Living Dawn Breath Flesh | DiedAndStayedAnyway RestlessAndRotten TheGraveSaidNo NotDeadEnough | StillClockingIn DecomposingWell MyKneesHurt
Ghost: Spirit Phantom Wraith Spectre Shade Apparition Haunting Echo | Medium Ghostcaller Seancer | Ghosted BooScary SheetOnHead | Flesh Living Body | StillHauntingYou NobodyBuriedMe TheEmptyChair IWasNeverHere | GhostedByTrade NoReplyFromTrade BooHoo
Speed: Haste Momentum Rush Swiftness Dash Velocity Sprint Gallop Quicksilver | Runner Racer Sprinter Courier Outrider | Zoomies GottaGoFast SpeedingTicket ZoomZoom | Stillness Patience Slow Weight | FasterThanDeath OutranTheGrave NoTimeToMourn GoneBeforeDawn | TooFastToLoot CantStopWontStop RanPastTheBoss BootsFirst
Damage: Ruin Harm Carnage Havoc Destruction Wound Devastation | Destroyer Wrecker Ravager | BigNumbers TooltipWarrior PoBSaysYes | Defence Mercy Shield Peace | OnlyRuinFollows ThisWillHurt HarmWithoutHate | DamageIsDefence ZeroDefences TooltipLied
Ice: Frost Glacier Icicle Rime Floe Iceberg Hoarfrost Permafrost Frostbite Blizzard Snow Winter | Icebinder Icewalker Icebreaker Frostborn Iceheart | IceCream IceCube ThinIce IceBath | Ember Flame Thaw Ash Summer Pyre | TheIceRemembers BeneathTheIce TheIceIsThin WhenTheIceCracks NothingUnderTheIce FrozenBeforeDawn | SlippedOnIce ExtraIcePlease NoSaltOnTheRoad
Winter: Frost Snow Blizzard Solstice Snowfall Hearth Ice Sleet Hoarfrost Avalanche | Winterborn Snowwalker Wintersmith Frostborn | WoolSocks SnowDay Mittens Snowman | Summer Spring Harvest Sun Bloom | WinterNeverLeft TheLastWinter AfterTheSnow NoSpringForMe WinterKeepsItsDead | SnowedInAgain ScarfSeason HotCocoaBuild
Thunder: Storm Lightning Thunderclap Tempest Thunderbolt Gale Rumble Thunderhead | Thunderer Stormcaller Thunderborn Stormrider | LoudNoises WokeTheBaby Woofer | Silence Calm Hush Whisper | ThunderAnswered BeforeTheThunder TheThunderKnows LastThunder WhenThunderSleeps | JustThunderNoLoot CountedToThree
Sea: Tide Ocean Brine Wave Reef Undertow Shipwreck Harbour Anchor Kraken Salt | Mariner Corsair Sailor Seafarer Tidecaller | SeaSick FishAndChips MessageInABottle | Desert Shore Dust Mountain Land | TheSeaRemembers NoShoreInSight TheSeaTookThem SaltAndSorrow TheTideKnowsMyName | LostMyAnchor SeagullStoleIt WrongBoat
Stone: Rock Boulder Granite Obelisk Cairn Monolith Slab Marble Basalt Flint | Mason Stonecutter Stoneborn Sculptor | RockSolid PetRock StonedAgain | Water Wind Feather Glass | StoneRemembers WrittenInStone TheStoneWept CarvedTheirNames NoStoneUnbroken | PaperBeatsMe StubbedMyToe
Metal: Iron Steel Copper Bronze Anvil Alloy Rust Blade Chain Ore | Smith Ironmonger Forgeborn Blacksmith | HeavyMetal TinFoil ScrapPile | Flesh Wood Glass Bone | ForgedInWraeclast TheIronHolds SteelNeverSleeps RustTakesAll | MetalButNotLoud RustyAgain
Ash: Cinder Ember Soot Dust Pyre Smoke Coal Urn Remnant | Ashwalker Ashborn Cinderling | BurntToast AshtrayBuild | Bloom Flame Spring Water | AshesRemember AshOnMyTongue BornOfAsh WhereTheAshSettles OnlyAshRemains | WhoBurntDinner SweepingUp
Smoke: Haze Ember Ash Cinder Incense Fume Soot Pyre | Smokewalker Firestarter | SmokeBreak SmokeAlarm HolySmokes | Flame Air Clarity Dawn | SmokeOnTheMarsh NoFireOnlySmoke FollowTheSmoke AfterTheSmoke | SetOffTheAlarm WhereTheresSmoke
Mist: Fog Haze Shroud Veil Vapour Gloom Marsh Dew | Mistwalker Fogborn Wanderer | FogMachine WhoTurnedOutTheSun | Dawn Clarity Sun Noon | TheMistRemembers LostInTheMist OutOfTheMist TheMistHasEyes | CantSeeTheLoot LowVisibility
Rain: Storm Downpour Deluge Drizzle Cloud Puddle Flood Drought | Rainmaker Rainwalker Stormcaller | WetSocks ForgotUmbrella PuddleJumper | Drought Sun Desert Dust | AfterTheRain BeforeTheRain RainOnTheGrave TheRainWontWash | RainedOffAgain SoggyBoots
Forest: Oak Thicket Grove Root Bramble Canopy Hollow Moss Glade Wildwood | Woodsman Forester Warden Druid | TreeHugger LostInTheWoods SquirrelBuild | Desert Axe Ash City | TheForestWatches NoPathHome TheTreesRemember RootsRunDeep | HuggedATree LeafMeAlone
Desert: Dune Sand Oasis Mirage Dust Drought Scorpion Caravan | Nomad Duneborn Sandwalker Wanderer | SandInMyBoots NoWaterHere BeachWithoutSea | Sea Rain River Oasis | TheSandRemembers BeneathTheDunes ThirstBeforeDawn TheDunesHaveMoved | SandEverywhere ForgotTheWater
Mountain: Peak Summit Crag Cliff Ridge Avalanche Cavern Boulder | Mountaineer Cragborn Climber | UphillBothWays MoleHill | Valley Sea Abyss Plain | TheMountainWaits BeneathTheMountain NoHigherPeak TheMountainFell | TookTheStairs ShouldHaveTurnedBack
Sky: Cloud Heaven Horizon Star Storm Dawn Zenith Wing | Skyborn Skywalker Windrider | SkyIsTheLimit CloudStorage | Earth Abyss Grave Pit | TheSkyIsBurning BeneathNoSky TheSkyFellFirst UnderDeadSkies | LookedUpAndDied PieInTheSky
Dawn: Daybreak Sunrise Morning Light Horizon Gold Dew | Dawnbringer Dawnbreaker Lightbearer | FiveMoreMinutes CoffeeFirst | Dusk Night Midnight Grave | DawnIsALie BeforeTheDawn TheLastDawn NoDawnForUs | StillUpAtDawn DawnRaidMissed
Dusk: Twilight Shadow Gloom Evening Sunset Nightfall Ember | Duskwalker Duskborn Nightwatcher | AlmostBedtime | Dawn Noon Morning Sun | DuskTakesAll AfterDusk TheLongDusk DuskWithoutDawn | HomeByDusk LateAgain
Life: Breath Heart Pulse Blood Vigour Seed Birth Heartbeat | Healer Survivor Lifebinder | GetALife TouchGrass HealthBar | Death Grave Silence Rot | StillBreathing OneLifeLeft LifeAfterWraeclast NotDeadYet | NoLifeAllMaps LifeOnHit
Soul: Spirit Ghost Essence Shade Phantom Vessel Echo Wraith | Soulbinder Reaper Soultaker Seancer | SoulFood SoldItForLoot | Flesh Body Bone Husk | WhoseSoulIsThis SoulWithoutHome NoSoulLeft TheSoulRemembers | SoulForSale OneCarefulOwner
Shadows: Gloom Shade Dusk Silhouette Veil Umbra Darkness Whisper | Lurker Prowler Stalker Shadowborn | ShadyDeal HideAndSeek | Light Dawn Flame Sun | ShadowsRemember OnlyShadowsKnow AmongTheShadows TheShadowsMoved | ShadowPuppets ScaredOfMyOwn
Time: Hourglass Moment Eternity Age Clock Sand Epoch Memory | Timekeeper Chronicler Wanderer | OutOfTime TickTock WasteOfTime | Eternity Moment Stillness | NoTimeLeft BorrowedTime TimeTakesAll TheHourIsLate BeforeOurTime | TimeForAnotherMap LostTrackOfTime
Eternity: Forever Infinity Ages Oblivion Epoch Immortal | Immortal Eternal Watcher | StillLoading QueueForever | Moment Death End Instant | EternityIsTooLong AnEternityAgo ForeverAndADay | EternityInTrade WaitingForPatch
King: Throne Crown Sceptre Regent Emperor Realm Court Tyrant | Regent Usurper Emperor Monarch | BurgerCrown KingSizeBed | Beggar Peasant Exile Slave | TheKingIsDead NoKingsHere LongLiveNobody ThroneOfNothing | KingOfMyHideout HeavyIsTheHat
Crown: Throne Diadem Circlet Tiara Coronet Halo Helm | Crownbearer Usurper Kingmaker | WrongHatSize PaperCrown | Chains Rags Dust Gallows | CrownOfNothing TheCrownIsEmpty HeavyIsTheCrown NoHeadForIt | CrownTooBig FoundItInAStash
Fear: Dread Terror Panic Horror Fright Phobia Nightmare | Dreadborn Coward Fearmonger | ScaredOfSpiders HidUnderTheBed | Courage Hope Valour | FearTheDark NothingToFear FearKnowsMe LetThemFear | ScreamedALittle NotScaredJustCold
Nightmare: Dream Terror Horror Dread Phantom Delusion Sleep | Dreamer Sleepwalker Nightborn | BadDream TooMuchCheese | Dawn Waking Peace | NeverWokeUp TheNightmareWakes DreamtOfDying StillAsleep | FiveMoreNightmares CheeseBeforeBed
Rot: Decay Mould Blight Maggot Carrion Filth Gangrene Pus | Rotborn Gravedigger Carrioneer | LeftoversBuild ExpiredMilk | Bloom Seed Spring Life | TheRotSpreads RotTakesAll SweetSmellOfRot AlreadyRotting | PastItsBestBefore SmellsLikeLoot
Plague: Pestilence Pox Blight Contagion Fever Vermin Miasma Rat | Plaguebearer Ratcatcher Carrier | CoughCough WashYourHands | Cure Purity Mercy | ThePlagueReturns BringOutYourDead NoCureForMe LastOneCoughing | CaughtItInTown StayHome
Venom: Fang Poison Toxin Sting Viper Scorpion Serpent Bile | Viperborn Poisoner Snakecharmer | LickedAToad | Antidote Cure Milk | OneDropIsEnough VenomRunsDeep TheFangRemembers | DontLickIt AntidoteSoldOut
Serpent: Viper Fang Scale Cobra Venom Snake Coil | Snakecharmer Viperborn Serpentkin | SnekBuild NopeRope DangerNoodle | Eagle Mongoose Dove | TheSerpentWaits CoiledInTheDark TheSerpentKnows | SteppedOnASnake SsssSorry
Demon: Fiend Devil Imp Hell Horn Brimstone Pact | Demonologist Exorcist Hellborn Warlock | SpeedDemon InnerDemons | Angel Saint Prayer | TheDemonKnows DealWithADemon NoDemonButMe HellIsEmpty | DemonOnWeekends BadBargain
Dragon: Wyrm Drake Scale Wing Hoard Claw Wyvern | Dragonborn Dragonslayer Drakeling | DragonMyFeet HoardingProblem | Knight Lamb Mouse | HereBeDragons TheDragonSleeps LastOfTheDragons | TrainedMyDragon ItWasALizard
Magic: Spell Sorcery Rune Hex Arcanum Enchantment Wand Thaumaturgy | Wizard Sorcerer Mage Conjurer Thaumaturge | CardTrick RabbitInAHat MagicFind | Steel Iron Reason | MagicHasAPrice NoMagicLeft TheLastSpell | PickACard BlueItemsOnly
Crystal: Shard Prism Gem Quartz Facet Diamond Geode Glass | Gemcutter Crystalborn | CrystalClear HealingCrystals | Mud Dust Coal | EveryShardRemembers CrystalAndBone BeforeItShatters | FakeDiamond DroppedTheGlass
Mirror: Reflection Glass Shard Double Image Kalandra Vanity | Twin Doppelganger | BadHairDay SevenYearsBadLuck | Truth Blindness | TheMirrorLied NotMyReflection WhoIsInTheMirror SevenYearsLeft | MirrorNeverDrops SmudgedIt
Faith: Prayer Creed Altar Gospel Relic Vow Sermon Devotion | Believer Pilgrim Zealot Disciple | HaveALittleFaith | Doubt Heresy Sin | FaithIsNotEnough LostMyFaith KneelNoMore FaithBeforeFlame | PrayingForDrops FaithInRNG
Justice: Verdict Gallows Judgement Law Scales Noose Sentence | Judge Executioner Hangman Magistrate | JuryDuty ParkingTicket | Mercy Crime Pardon | NoJusticeHere JusticeIsBlind TheVerdictIsDeath | ObjectionOverruled SueMe
Honour: Oath Valour Duty Banner Creed Vow Pride | Champion Knight Swordsworn | HonourAmongThieves | Shame Treachery Cowardice | HonourIsDead HonourBeforeGold NoHonourLeft DiedWithHonour | HonourableMention
Secret: Whisper Cipher Key Veil Riddle Lock Truth | Keeper Spy Confidant | SecretRecipe DontTellMum | Truth Light Confession | NobodyMustKnow KeepMySecret BuriedSecrets TheSecretIsOut | ToldEveryone SecretStash
Knowledge: Tome Lore Scroll Library Wisdom Ink Archive Page | Scholar Sage Scribe Archivist | ReadTheWiki OpenedGuide | Ignorance Folly | KnowledgeIsPain WhatThePagesHid IKnowTooMuch | DidNotReadIt SkippedTheDialogue
Machine: Gear Cog Engine Automaton Clockwork Contraption Spring | Tinkerer Engineer Machinist | TurnItOffAndOn OutOfWarranty | Flesh Nature Heart | TheMachineWakes GhostInTheMachine TheGearsTurn | HaveYouTriedOilingIt WarrantyVoid
Defence: Bulwark Rampart Bastion Aegis Wall Fortress Ward Citadel | Guardian Defender Sentinel Warden | Turtle PillowFort Unkillable | Ruin Breach Siege Glass | TheWallHolds NoOnePasses LastWallStanding StillStandingHere | GlassCannon WhatDefences DiedAnyway
Ignite: Cinder Ember Pyre Scorch Blaze Flame Smoke Ash Wildfire Tinder Torch Brand Smoulder Flashfire | Igniter Arsonist Kindler Firebrand Torchbearer | BurntToast FireHazard SmokeAlarm Barbecue | Rain Frost Water Snow | StillBurning LitFromWithin BurnedToTheRoot OneSparkLeft KindledInGrief | GotALight FlammableFriend BurnBabyBurn
Freeze: Frostbite Rime Icicle Hoarfrost Glacier Winter Permafrost Icebound Frost Snow Stasis | Icebinder Frostwalker Cryomancer Icebreaker | BrainFreeze Popsicle ColdFeet IceCream | Thaw Flame Spring Ember | HeldInIce NeverThawed FrozenInRegret TheIceRemembers | NobodyMove StuckInIce LetItGo
Chill: Shiver Frost Breeze Rime Draught Snow | Icebinder Shiverer | AbsoluteZero ColdFeet Relaxed | Warmth Hearth Fever Ember | SomethingWalkedOver AChillInTheBone | JustChilling TakeItEasy
Shock: Jolt Static Surge Spark Thunder Voltage Bolt Current Arc | Shocker Conductor Sparkmaker | ForkInSocket StaticSocks PowerBill | Calm Earth Stillness | StruckTwice TheSkyAnswered HeartRestarted | PikachuFace ShockedToLearn WhoTouchedIt
Poison: Venom Toxin Blight Bane Hemlock Nightshade Miasma Plague Antidote Bile Sting Spore Fang | Poisoner Venomancer Blighter Apothecary | FoodPoisoning ExpiredMilk GasStationSushi | Cure Antidote Remedy Purity Honey | ASlowGoodbye NoCureForMe OneMoreSip TheCupWasSweet VenomIsPatient | ToxicInGlobal AteTheMushroom DontDrinkThat
Bleed: Wound Scar Haemorrhage Vein Gash Laceration Crimson Gore Artery | Bleeder Bloodletter Butcher Surgeon | PaperCut Nosebleed BandAid | Bandage Mercy Suture | StillBleeding BledForNothing TheWoundRemembers OpenedOldWounds | JustAScratch NeedsStitches StopMovingThen
Stun: Concussion Daze Impact Stagger Vertigo Blackout | Stunner Concusser | SeeingStars Headache | Balance Clarity Focus | ForgotMyOwnName TheBellRang DownForTheCount | StunLocked HelmetHair WhatDayIsIt
Fear: Terror Dread Horror Panic Nightmare Phobia Fright Menace | Coward Terrorbringer | ChecksUnderTheBed NightLight | Courage Valour Hope Bravery | FearKnowsMyName NothingLeftToFear TheDreadBelow | HidingInHideout RanFromAPack LoggedOutInTime
Despair: Misery Sorrow Grief Hopelessness Gloom Anguish Woe | Mourner Penitent | UninstalledAgain SadTrombone | Hope Joy Faith Dawn | NoDawnForMe HopeLeftFirst TheLongMourning | StandardSoon BackToStandard
Life: Heart Breath Pulse Vitality Birth Bloom Health Heartbeat | Survivor Healer | GetALife WorkLifeBalance HalfLife | Death Grave Decay Tomb | StillBreathing OneHeartbeatLeft LifeWasBrief ClungToLife | NoLifeNoWife OneHitPoint LifeIsAStat
Mana: Wellspring Mind Font Reservoir Lifeforce Essence | Scholar Mindweaver Sage | OutOfMana BlueJuice | Drought Thirst Emptiness | TheWellRanDry MindOverMatter DrankTheSky | BluePotionPlease ManaIsForMages
Energy Shield: Aegis Barrier Ward Veil Halo Bubble | Warden Mindguard | BubbleWrap BubbleBoy | Chaos Flesh Ruin | TheVeilHolds SkinOfLight BehindTheVeil | PoppedMyBubble OneHPForever
Armour: Plate Mail Steel Bulwark Shell Carapace Iron Ironhide | Ironclad Knight Sentinel | TinCan HeavyMetal | Flesh Silk Rust Skin | IronBeforeFlesh BuriedInArmour RustBeforeRest | CantScratchMyBack ClankClank
Evasion: Shadow Mist Feint Sidestep Flicker Smoke Sleight | Dodger Acrobat Trickster Ghost | MissMe TooSlow NotToday | Chain Net Certainty | NeverWhereYouLook OnlyTheMistKnows TouchedByNothing | UntilOneHits CantTouchThis DodgedTheBill
Minion: Horde Legion Servant Host Thrall Army Swarm Retinue Puppet | Summoner Overlord Puppeteer Commander | DoesNothing UnpaidInterns MiddleManager | Master Solitude Mutiny | TheyDieForMe NeverTrulyAlone LordOfTheRestless TheHordeRemembers | TheyDoTheWork UnionisedMinions AFKManager
Tailwind: Gale Breeze Gust Zephyr Draught Momentum Haste | Windcaller Outrider Drifter Runner | Zoomies DeskFan AlwaysDownwind | Anchor Stillness Weight Calm | WindAtMyBack TheWindTookSides CarriedByTheGale NoWindLeftBehind | WindDidTheWork SneezedAndZoomed RanPastTheLoot
Soul Eater: Soul Feast Maw Hunger Harvest Spectre Essence | Devourer Reaper Soulbinder Glutton | SoulFood SecondHelping AteTheWholePack | Mercy Peace Fasting Rest | FedOnTheFallen EverySoulASupper TheFeastOfGhosts NoSoulLeftOver | SoulFoodCritic StillPeckish EatingForTwenty
Overkill: Carnage Slaughter Massacre Ruin Havoc Excess | Butcher Slayer Executioner Ravager | BitMuch DeadTwice WayTooDead | Restraint Mercy Enough Peace | KilledItTwice PastTheLastBreath DeadAndThenSome NothingLeftToBury | ItWasDeadAlready UsedTooMuchDamage KillingTheCorpse
Taunt: Challenge Insult Mockery Scorn Jeer Provocation | Jester Champion Challenger Heckler | ComeAtMe YoMama HitMeInstead | Silence Fear Courtesy Peace | StrikeMeInstead ScornIsMyShield LookOnlyAtMe TheInsultLanded | YourMotherWasARhoa ComeSayItInTown LoudAndUnkillable
Unnerve: Dread Unease Terror Shiver Whisper Menace | Whisperer Harrower Terrorizer | SpookedYou CreepyStare | Calm Courage Resolve | TheyFeltItFirst NoNerveLeft WhisperedToTheBone | GotTheJitters StaredTooLong BreathingOnYou
Debilitate: Weakness Frailty Exhaustion Fatigue Ruin | Crippler Tormentor Breaker | NeedsANap LegsGoneAgain | Strength Vigour Might | StrengthLeftYou TheArmForgotItself TooWeakToKneel | SkippedBreakfast FeelingFragile CarryMeHome
Intimidate: Menace Glare Terror Roar Dread Threat | Bully Tyrant Brute Warlord | BigScaryMan StareContest | Mercy Kindness Fear | TheyKneltEarly OneLookWasEnough FearDidTheRest | FlexedOnThem ActuallyVeryNice LoudVoiceSmallBuild
Alchemist's Genius: Elixir Tonic Vial Brew Mixture Mercury | Alchemist Brewer Apothecary Genius | ShakenNotStirred TrustTheChemist | Poison Thirst Folly | GeniusInAGlass TheFormulaHeld BrewedInMadness | DrankTheHomework OneMoreSipScience ChemistryDegree
Sacrificial Zeal: Zeal Offering Fervour Altar Devotion Knife | Zealot Martyr Fanatic Priest | TooKeen VolunteersFirst | Doubt Mercy Caution | ZealCutsBothWays BledForTheFaith TheKeenestKnife | OverlyDedicated BledForAttention
Chaotic Might: Entropy Might Havoc Turmoil Ruin Power | Anarchist Defiler Ravager | ChaosDidIt UnplannedPower | Order Weakness Calm | MightWithoutReason PowerFromRuin OrderBrokeFirst | StrongButConfused FlexedInChaos
Elusive: Shadow Smoke Mist Whisper Flicker Phantom | Trickster Phantom Rogue Vanisher | CantFindMe LostMyself NotHereSorry | Certainty Lantern Snare | NeverQuiteThere GoneWhenYouLooked OnlySmokeRemained TheShadowMoved | LastSeenInHideout HidingFromTrades GhostedTheBoss
Archon: Throne Radiance Crown Majesty Power Ascension | Sovereign Regent Seraph Ruler | MainCharacter FinalForm | Servant Mortal Dust | CrownedInPower NoThroneAboveMe MortalNoLonger TheHourOfArchons | FinalFormPending PoweredUpBriefly CrownKeepsSlipping
Jolt: Spark Static Surge Current Voltage Thunder | Conductor Shocker Stormcaller | MorningCoffee StaticSocks | Calm Stillness Earth | OneJoltTooMany TheHeartJumped WokenByThunder | LickedTheBattery TouchedTheSocket CoffeeButAngry
Anaemia: Pallor Blood Vein Leech Wound Weakness | Leech Bloodletter Haemophage | NeedsIron PaleAgain BloodBankClosed | Iron Vigour Heart Health | NoBloodLeftToGive PaleAsTheGrave TheVeinsRanQuiet BledToAWhisper | ForgotMySpinach IronDeficientExile NeedsMoreIron
Neurotoxin: Venom Toxin Sting Bile Miasma Nerve | Venomancer Poisoner Stinger | CantFeelMyFace LegsGoneNumb | Antidote Cure Feeling | TheNumbHour StillAsTheStung VenomHoldsMe NothingObeysMe | TongueWentNumb BrainOffline DentistSaidRelax
Killstreak: Slaughter Carnage Massacre Rampage Tally Bloodbath | Slayer Butcher Reaper Ravager | OnARoll MultiKill DontStopNow | Mercy Pause Peace Rest | NoneBetweenKills TheCountGoesOn ManyAndCounting TheTallyBleeds | LostItToATree StreakEndedInTown LagEndedMyStreak
Shadowcloak: Shadow Cloak Shroud Veil Gloom Dusk | Shade Nightwalker Lurker | BoughtItInBlack CapeEnjoyer | Lantern Dawn Light | WornByTheNight CloakedInDusk TheDarkFitsMe NightIsMyArmour | CapesAreCool TrippedOnMyCloak OnlyWearsBlack
Waking Nightmare: Nightmare Dread Terror Delirium Vision Horror | Dreamer Sleepwalker Harrower | NeedCoffee AlarmClock | Sleep Dawn Peace Rest | AwakeAndStillFalling TheDreamFollowedMe NoWakingFromThis EyesOpenStillThere | MondayAgain ForgotMyTrousers UpAllLeague
Hobble: Limp Ankle Shackle Knee Stagger Crutch | Crippler Trapper Hunter | RolledMyAnkle OldKnees | Haste Sprint Flight | NoRunningNow TheLimpingHour AnkleBeforeThrone | ArrowToTheAnkle LimpedToTown StubbedItAgain
Dismember: Limb Cleaver Gore Stump Butchery Carcass | Butcher Headsman Cleaver Surgeon | SomeAssembly PartsMissing CostAnArm | Suture Mercy Whole | LimbFromLimb OnePieceAtATime NothingLeftWhole TheButchersCount | CostAnArmAndALeg LentThemAHand DisarmedThem
Petrify: Stone Statue Granite Gaze Marble Rubble | Gorgon Sculptor Mason | StoneCold GardenStatue RockSolid | Flesh Motion Breath | HeldInStone TheStatueWept StoneBeforeSorrow TheGazeThatStays | StoodStillInTown LawnDecoration GotStonedAgain
Consecrated Ground: Altar Sanctity Halo Grace Prayer Blessing | Priest Pilgrim Paladin Templar | HolyFloor ShoesOffPlease | Heresy Sin Profane | StandWhereSaintsFell HolyUnderfoot TheBlessedEarth | HolyFloorPolish NoShoesOnTheHoly StoodInTheGoodStuff
Profane Ground: Sin Blasphemy Heresy Hex Malice Curse | Heretic Defiler Blasphemer | CursedCarpet BadFloor | Grace Blessing Prayer | NoSaintWalksHere WhereSinTookRoot UnblessedEarth | HexedTheCarpet StoodInTheBadStuff
Desecrated Ground: Grave Rot Corpse Plague Crypt Decay | Defiler Gravedigger Necromancer | GraveDirt BadFloor | Grace Rest Blessing | TheEarthWentSour NothingRestsHere GraveBeneathGrave | StoodInTheGraveJuice WhoDugThisUp
Caustic Ground: Acid Venom Bile Toxin Miasma Slime | Poisoner Alchemist Defiler | AcidPuddle MindThePuddle | Water Antidote Honey | TheEarthHisses WhereVenomPools GreenAndPatient | BootsAreMelting MopNeeded StoodInTheGreenStuff
Burning Ground: Ember Cinder Ash Coal Scorch Blaze | Firewalker Arsonist Emberborn | TheFloorIsLava HotFeet | Rain Snow Water | WalkOnEmbers AshBeneathMyHeel TheEarthStillBurns | FloorIsActuallyLava NeedNewBoots StoodInTheRedStuff
Ignited Ground: Ember Cinder Ash Coal Scorch Blaze | Firewalker Arsonist Emberborn | TheFloorIsLava HotFeet | Rain Snow Water | WalkOnEmbers AshBeneathMyHeel TheEarthStillBurns | FloorIsActuallyLava NeedNewBoots StoodInTheRedStuff
Chilled Ground: Frost Ice Rime Snow Permafrost Hail | Frostwalker Icebinder Winterborn | SlippedAgain ColdFeet | Hearth Ember Thaw | WinterUnderfoot TheEarthSleepsCold FrostKeepsMySteps | IceSkatingBuild SlippedInTown StoodInTheBlueStuff
Shocked Ground: Static Spark Voltage Current Surge Thunder | Conductor Stormcaller Sparkborn | StaticCarpet RubberBoots | Earth Calm Stillness | ThunderUnderfoot TheEarthRemembersIt StormBeneathMe | RubbedTheCarpet RubberBootsBuild
Blood Ground: Gore Blood Crimson Wound Clot Vein | Bloodletter Butcher Bleeder | RedCarpet CleanThatUp | Rain Water Mercy | TheEarthDrankDeep RedUnderfoot WhereWeBled | RolledOutTheRed SlippedInTheRed
Presence: Aura Radiance Throne Majesty Shadow Gravity | Sovereign Herald Tyrant | TooCloseMate PersonalSpace | Absence Void Distance | FeltBeforeSeen TheRoomWentQuiet StandNearMe WhereIStandTheyFall | PersonalSpacePlease TeacherSaidPresent FourMetresPlease
Surrounded: Horde Swarm Siege Circle Pack Multitude | Survivor Champion Veteran | TooManyFriends SendHelp | Solitude Escape Clearing | EverySideAnEnemy NoWayButThrough TheCircleCloses AloneAmongMany | RightWhereIWantThem PopularInMaps SurroundedByIdiots
Deflect: Parry Buckler Feint Edge Shield Glance | Duelist Fencer Defender | WasntMe NotMyProblem | Wound Impact Target | TurnedAsideAgain TheBladeSlidOff NeverStruckTrue | ItBouncedOffMe DeflectsQuestions ReturnToSender
Hazard: Trap Snare Peril Tripwire Pitfall Danger | Saboteur Trapper Bombardier | WetFloor MindYourStep WatchOut | Safety Caution Path | DangerSleepsHere EveryStepAGamble WhereYouShouldnt | WetFloorSign HealthAndSafety SteppedInItAgain
Volatile: Ember Orb Rupture Flux Spark Powder | Meddler Bombardier Arsonist | ShakeWell HandleWithCare | Calm Order Stillness | OneSparkFromRuin NothingHoldsLong ItFollowedMeHome | ShakenTooHard ItsFollowingMe HandleWithCareMate
Remnant: Relic Echo Shard Ember Trace Ruin | Scavenger Collector Wanderer | Leftovers FinderKeeper | Whole Dawn Oblivion | WhatTheFallenLeft LastOfTheLast StillGlowingAfter | LeftoversForLunch PickedUpTheGlow FinishYourPlate
Infusion: Essence Spark Ember Flame Frost Surge | Conduit Alchemist Channeler | HerbalTea SteepedTooLong | Emptiness Drought Void | FilledWithStorms TheSparkWentIn BrimmingWithFlame | CuppaBeforeBossing TeaBagBuild
Perfect Timing: Moment Hourglass Release Rhythm Heartbeat Instant | Timekeeper Marksman Fencer | WaitForIt NowOrNever | Haste Delay Regret | NotAMomentLate TheHeldBreath StrikeOnTheBeat WaitThenEndIt | MissedByAFrame TooEarlyAgain LagRuinedIt
Culling Strike: Reaper Harvest Scythe Verdict Guillotine Mercy | Executioner Reaper Headsman | KillStealer FinishedForYou | Mercy Pardon Survival | TheLastTenth MercyByTheAxe EndedBeforeTheEnd TheFinalCut | StoleYourKill LastHitHero TookTheCredit
Strongbox: Coffer Chest Vault Lockbox Safe Lock Latch Casket | Locksmith Warden Guard Burglar | ClickedTheBox FrozenOnOpen BoxGoesBoom | Key Empty | TheLockRemembers WhatTheBoxGuards OpenedInHubris GuardiansOfTheCoffer | OpenedItAtLowLife OneMoreBox BoxKilledMe
Ambush: Shadow Dagger Snare Alley Whisper Dusk | Assassin Cutthroat Stalker Lurker | SurpriseParty Boo BehindYou | Warning Daylight Guard | TheyNeverTurnedRound FromTheDarkEdge WaitedInTheGrass NoWarningGiven | SneezedInTheBush SurpriseItsMe WrongBush
Thorns: Bramble Briar Nettle Barb Spike Rose | Briarheart Warden Gardener | HugMe DontTouch PricklyMood | Silk Petal Mercy | TouchMeAndBleed TheRoseHitBack BloodOnTheBriar YourFistMyThorns | FreeHugsBuild PricklyBeforeCoffee StopHittingYourself
Bear Form: Bear Claw Hide Maul Roar Den | Shapeshifter Druid Skinwalker | HoneyFirst BearWithMe | Hunter Winter Cage | TheBearRemembers WokenFromWinter ClawBeforeCounsel | BearWithMePlease HibernatingUntilPatch RanOutOfHoney
Werewolf Form: Wolf Moon Howl Fang Pelt Pack | Skinwalker Lycan Shapeshifter | NeedsAShave GoodBoy | Silver Dawn Hunter | TheMoonCalledMe FangUnderSkin HowlBeforeSunrise | NeedsAShaveAgain WhoIsAGoodBoy ShedOnTheSofa
Wyvern Form: Wing Scale Talon Storm Sky Fang | Skinwalker Shapeshifter Skyborn | NotADragon ScalyBoy | Earth Cage Arrow | WingsBeforeWords TheSkyGrewTeeth ScalesUnderSkin | TechnicallyNotADragon BudgetDragon
Banner: Standard Pennant Flag War Oath Legion | Bannerman Herald Standard Captain | FlagPole CampingAgain | Retreat Surrender Silence | TheBannerStillStands NoFlagButMine RallyToTheTorn | PlantedAFlagAndLeft CampedOnTheFlag
Valour: Courage Honour Glory Oath Heart Renown | Champion Knight Hero | ForGlory TryHard | Fear Shame Retreat | ValourOutlivesUs StoodWhenTheyRan TheBravestGrave | BraveUntilBossing ValourResZero
Mark: Target Quarry Omen Scar Sigil Brand | Hunter Assassin Stalker Deadeye | XMarksTheSpot WrongTarget | Mercy Shelter Escape | ISawYouFirst MarkedBeforeDawn TheQuarryKnows NoneMarkedReturn | MarkedAsRead OhHiMark
Herald: Omen Trumpet Crown Dawn Banner Tidings | Messenger Prophet Bannerman | BreakingNews TownCrier | Silence Ending Dusk | IBringTheEnd TheOmenWalksAhead TidingsOfAsh | DeliveredBadNews NewsFromGlobal
Brand: Sigil Seal Scar Glyph Iron Judgement | Inquisitor Brander Sealer | OwnBrand NameBrand TempTattoo | Mercy Pardon Balm | SealedByFire TheMarkStillGlows BurnedIntoLaw | OffBrandBuild BrandNewExile
Link: Chain Bond Tether Oath Shackle Thread | Guardian Binder Warden | LinkInBio ClingyBuild | Solitude Severance Freedom | BoundToYourFall OneThreadBetweenUs TheChainHolds | LinkInBioExile WrongLinkAgain ClingySupport
Overcapped: Excess Bulwark Summit Bastion Brim Surplus | Hoarder Guardian Warden | TooMuchRes PastSeventyFive | Penetration Exposure Lack | PastTheBrim MoreThanEnoughWall NothingGetsIn | ResistsTheUrge CappedAndThenSome WastedAffixes
Unlucky: Omen Misfortune Jinx Curse Doom Raven | Gambler Beggar Fool | BlackCat BrokenMirror WorseOfTwo | Fortune Clover Blessing | TheDiceDespiseMe FortuneLookedAway BornUnderNoLuck | RolledTheOtherOne WorseOfTwoRolls NeverDroppedADiv
Channelling: Torrent Stream Trance Focus Current Vigil | Conduit Channeler Medium | HoldingRightClick FingerCramp | Interruption Silence Rest | DoNotLetGo TheRiverThroughMe HeldUntilTheEnd | FingerCrampBuild HoldThePhone StuckKeyExile
Trigger: Spark Fuse Reflex Snare Powder Catalyst | Gunner Saboteur Marksman | OopsFired HairPin | Patience Restraint Calm | ItNeededNoHand TheSparkBeforeRuin NothingWaitsLong | EasilyTriggered FiredByAccident ItCastsItself
Cooldown: Hourglass Moment Pause Patience Eon Rest | Timekeeper Waiter Chronicler | WaitingRoom NotYet AlmostReady | Haste Rush Now | TheLongPause OneMoreMoment PatienceThenRuin | AlmostReadyMate TouchGrassMeanwhile StillOnCooldown
Reservation: Aura Vessel Oath Debt Price Bond | Bannerman Ascetic Warden | TableForOne FullyBooked | Freedom Plenty Overflow | HalfMySoulIsPledged NothingLeftUnpledged | TableForSix FullyBookedMana NoManaTableForOne
Shotgunning: Shrapnel Volley Barrage Salvo Blast Scatter | Marksman Gunner Bombardier | PointBlankPlease TooClose | Distance Shield Wall | EveryArrowAtOnce CloseEnoughToSee NoRoomToMiss | CalledShotgun FrontSeatPlease
Spirit of the Owl: Owl Feather Talon Moon Hoot Nocturne Perch | Watcher Nightwalker Seer | HootHoot UpAllNight HeadSpinner | Dawn Mouse Noon | TheOwlSawEverything SilentOnTheWing WisdomHasTalons | OwlBeBack HootAndLoot
Spirit of the Serpent: Serpent Fang Scale Coil Venom Viper Snake | Snakecharmer Venomancer Stalker | DangerNoodle HissyFit | Heron Eagle Boot | TheSerpentShedMyName CoiledAndPatient FangBeforeWarning | DangerNoodleBuild HissHissExile NoLegsNoProblem
Spirit of the Primate: Ape Monkey Fist Howl Vine Troop | Climber Brawler Howler | MonkeyBusiness GoBananas | Cage Silence | TheOldApeRemembers FistsLikeFalling LordOfTheCanopy | GoneBananas MonkeySeeMonkeyLoot
Spirit of the Boar: Boar Tusk Hog Bristle Charge Mud Snout | Charger Rager Hunter | HogWild BaconBits | Spear Wolf Patience | TuskBeforeReason TheBoarNeverTurned BristleAndBlood | HogWildBuild BaconInDanger
Spirit of the Ox: Ox Horn Hoof Bull Yoke Hide | Ploughman Charger Herdsman | TooStrong BeefyBoy | Wolf Rope Haste | TheOxBowsToNoOne HornAgainstHeaven BearTheYoke | BeefyBuild StubbornInMaps
Spirit of the Stag: Stag Antler Hart Hoof Crown Forest Doe | Strider Woodsman Hunter | OhDeer HeadlightEyes | Arrow Wolf Hunter | TheAntlerCrown KingOfTheQuietWood TheStagStoodStill | OhDeerExile StagNight
Spirit of the Cat: Cat Claw Whisker Paw Prowl Purr | Prowler Stalker Mouser | NineLives KnockedItOver | Dog Rain Mouse | NineLivesNoneLeft TheCatWalksAlone PurrBeforeTheClaw | KnockedItOffTheTable FedAtFiveAm
Spirit of the Fox: Fox Trick Den Cunning Tail Snare | Trickster Thief Rogue | SlyDog WhatDoesItSay | Hound Hunter Trap | TheFoxKnowsTheWay CunningOverClaw NoHoundHasMyScent | StoleYourChicken OutfoxedAgain
Regeneration: Renewal Healing Mending Bloom Sap Heartbeat | Healer Troll Survivor | WalkItOff BetterAlready | Decay Wound Rot | TheWoundForgetsMe GrownBackStronger ItNeverStaysBroken | WalkedItOff JustNeedsAMinute GrewItBack
Accuracy: Aim Bullseye Arrow Sight Precision Target | Marksman Sniper Deadeye | MissedAgain LuckyShot | Blindness Fog Error | NeverMissedTwice TheArrowKnewTheWay OneBreathOneArrow | AimedForTheOther MissedTheBarnDoor
Attack Speed: Flurry Frenzy Haste Fury Tempo Whirlwind | Duelist Berserker Fencer | ButtonMasher TooFastTooAngry | Sloth Patience Weight | StruckBeforeTheThought NoTimeToBleed ThreeCutsOneBreath | WristHurtsAgain MashedTheButton
Cast Speed: Chant Haste Tempo Incantation Whisper Frenzy | Caster Channeler Sorcerer | SpeedReader MumblesFast | Silence Sloth Pause | SpokenBeforeThought NoBreathBetweenWords TheHurriedChant | SkippedTheIncantation MumbledTheSpell
Area of Effect: Radius Blast Splash Shockwave Circle Nova | Bombardier Devastator | HitEverything SorryNeighbours | Point Needle Focus | WhereverYouStand NoneOutsideTheRing EverywhereAtOnce | HitTheWholeStreet SorryAboutTheTable
Resistance: Bulwark Ward Bastion Shelter Wall Endurance | Warden Guardian Defender | CappedAtLast MissingTenPercent | Exposure Weakness Penetration | NothingGetsIn TheWallHeld IOutlastYourStorm | ResistanceIsFutile ForgotToCapIt CannotResistLoot
Fire Resistance: Bulwark Salamander Ward Ash Hearth | Firewalker Warden | HeatProof OvenGloves | Tinder Ember Exposure | FlamesKnowMyName NoFireOwnsMe WalkedOutOfTheFire | NeedsMoreSunscreen FireproofTrousers
Cold Resistance: Bulwark Pelt Hearth Ward Fur | Frostwalker Warden | WarmSocks ScarfWeather | Shiver Frostbite Exposure | WinterCannotKeepMe TheFrostLetGo WarmInTheWhite | ThickSocksBuild MumPackedAScarf
Lightning Resistance: Bulwark Ward Rod Earth Shelter | Stormwalker Warden | RubberBoots WellGrounded | Spark Exposure Storm | ThunderPassedMeBy TheStormBrokeOnMe LetTheSkyStrike | RubberDuckBuild WellGroundedExile
Chaos Resistance: Bulwark Ward Order Antidote Remedy | Warden Purifier | NegativeSixty IgnoredItAgain | Venom Entropy Wither | OrderInMyBones VenomFindsNoHome RuinPassedOver | StillNegativeSixty ForgotChaosResAgain
Penetration: Lance Needle Breach Pierce Point Arrow | Lancer Piercer | StraightThrough PointyEnd | Bulwark Shield Wall | NoWallThickEnough ThroughShieldAndBone YourWardMeansNothing | PokedThroughIt PointyEndFirst
Explosion: Blast Detonation Rupture Shrapnel Powder Boom | Bombardier Saboteur Arsonist | KaBoom BigBadaBoom | Silence Calm Fuse | TheFallenBurstToo NothingLeftButEcho OneBecameAThunder | WentBoomAgain PopLikePopcorn CoveredInRhoa
Full Life: Vigour Heart Bloom Zenith Health Brim | Survivor Champion Untouched | FeelingFine NotAScratch | Wound Scar Death | NotAScratchOnMe WholeBeforeTheWar NoWoundHasMyName | NotAScratchYet FreshFromTown
Ailment: Fever Plague Affliction Malady Sickness Blight | Plaguebearer Leper Physician | CalledInSick ManFlu | Remedy Cure Health | EveryPlagueAtOnce ThereIsNoCure FeverInTheBlood | CalledInSickToday ItsJustManFlu
Socket: Link Colour Hollow Setting Facet Chain | Jeweller Gemcutter | OffColour WrongColours | Seal Filling Whole | ThreeRedNoLuck TheEmptySetting HollowForAGem | AllBlueAgain NeedsMoreGreen
Gem: Facet Ruby Emerald Sapphire Prism Crystal | Gemcutter Jeweller Collector | ShinyRock PrettyStone | Dust Gravel Mud | CutFromStarlight TheStoneSpeaks FacetsOfRuin | AtItsShiniest VendoredAtTwenty ShinyRockEnjoyer
Quality: Polish Sheen Finery Masterwork Lustre Craft | Artisan Craftsman | TwentyPercent GoodEnough | Flaw Rust Scrap | WroughtWithoutFlaw NoFlawForgiven TheMastersHand | TwentyPercentBetter GoodEnoughForMaps
Crafting Bench: Anvil Hammer Workshop Bench Tool Craft | Artisan Crafter Smith | MeasuredOnce BenchWarmer | Ruin Scrap | WroughtByMyOwnHand TheAnvilRemembers ShapedNotFound | BrickedItOnTheBench MeasuredOnceCutTwice
Vendor: Trade Coin Bargain Stall Market Scrap | Merchant Peddler Haggler | BuyOneGetNone NoRefunds | Hoard Gift Theft | SoldForAWisp EveryOathHasAPrice CoinBeforeKin | VendoredMyMirror NoRefundsHere SoldItForAScrap
Chaos Recipe: Hoard Scrap Coin Bargain Trade | Hoarder Collector Merchant | OneRingShort MissingGloves | Fortune Mirror | GatheredPieceByPiece ACoinForEveryCorpse | StillMissingARing NeedsOneMoreHelmet
Pack Size: Horde Swarm Throng Herd Brood Multitude | Packleader Shepherd | MoreTheMerrier BigFamily | Solitude Few | ManyMakeOneGrave LetThemAllCome TheHordeGrew | TheMoreTheMerrier BroughtTheFamily
Clear Speed: Sweep Wake Blur Rampage Haste Torrent | Reaper Sprinter Harvester | GottaGoFast BlinkedAndDone | Crawl Sloth Remnant | GoneBeforeTheyFell NothingLeftBehindMe TheScreenFellSilent | NothingLeftOnScreen MissedTheLootAgain
Crowd Control: Shackle Snare Stagger Leash Cage Hold | Warden Jailer Shepherd | NobodyMove StayThere | Freedom Riot Escape | NoneMayMove TheHordeStoodStill KeepThemWhereTheyKneel | BouncerAtTheMaps EverybodyStayCalm
Kiting: Distance Retreat Feint Chase Circle Arrow | Runner Skirmisher Outrider | CantCatchMe LapsAroundBoss | Embrace Stand Corner | ForeverOneStepAhead ArrowsOverMyShoulder ChaseMeToTheGrave | LapsAroundTheBoss TooScaredToMelee
Helmet: Crown Visor Crest Brow Skull Helm | Warden Knight | BucketHead HatEnjoyer | Bareheaded Scar | CrownOfDentedIron NoCrownButThis | BucketOnMyHead HatsOffToYou NiceHatMate
Gloves: Gauntlet Fist Grip Finger Palm Knuckle | Boxer Brawler | GlovesOff MittensOnly | Barehand Blister | IronOverKnuckle TheGripThatStays | LostTheLeftOne MittensOfDoom
Body Armour: Plate Chestpiece Mail Breastplate Robe Ribcage | Knight Armourer Warden | StillOnFourLinks TightFit | Nakedness Wound | PlateOverHeart IronAroundMyRibs | StillOnAFourLink DoesntFitAnymore
Amulet: Pendant Locket Talisman Charm Necklace Chain | Jeweller Oracle | NeckCandy BlingBling | Bareness Curse | WornOverTheHeart ASaintAroundMyNeck | HeavyOnTheNeck BlingBeforeDefence
Belt: Buckle Strap Sash Girdle Leather Cord | Champion Beltmaker | OneNotchTighter TrousersDown | Slack | ANotchForEveryGrave IronAtTheWaist | OnlyThingHoldingOn OneNotchTooTight
Shield: Bulwark Aegis Buckler Guard Wall Bastion | Defender Guardian Shieldbearer | HidingBehindIt BigPlate | Spear Wound Arrow | BehindIronAndOath TheShieldRemembers NoArrowPassed | HidingBehindTheBigOne UsedAsADinnerPlate
Jewel: Facet Cobalt Crimson Viridian Prism Gleam | Jeweller Collector | ShinyShiny OneMoreSocket | Dust Coal | AStarInMySkull TheGleamWithin | StashFullOfThem WorthOneAlchemy
Tincture: Elixir Tonic Dose Vial Brew Salve | Apothecary Brewer Healer | SipResponsibly BurnsGoingDown | Thirst Poison | OneDropOfRuin StainedByTheDose | TakeWithFood ReadTheLabelFirst
Tablet: Relic Inscription Slab Stone Etching | Scholar Keeper Scribe | TakeTwoDaily ScreenTime | Dust Silence | WrittenBeforeUs TheStoneStillSpeaks | TakeTwoDaily ForgotToPlaceIt
Unarmed: Fist Knuckle Palm Punch Bone Brawl | Brawler Pugilist Monk | NoWeaponNoProblem HandsOnly | Blade Armoury | TheseHandsAreEnough FistsBeforeFaith NothingButKnuckle | LostMySwordAgain SoldTheWeapon
Dual Wielding: Twin Blades Pair Mirror Flurry | Duelist Gladiator | TwoForOne BothHands | Shield Single | ABladeForEachGod TwoEdgesOneGrave NeitherHandIdle | CantOpenDoors NoHandsForLoot
Uncut Gem: Facet Shard Crystal Rough Stone | Gemcutter Jeweller | StillInWrapper SomeAssembly | Polish Facet | NotYetWhatItWillBe TheStoneBeforeTheCut | StashTabFullOfThem WrongLevelAgain
Lineage Support: Heritage Ancestor Blood Legacy Bloodline | Heir Ancestor Scion | FamilyDiscount GrandpasGem | Orphan Exile | BloodRemembersBlood TheNamesBeforeMine | GrandpasOldGem CostsMoreThanMe
Immobilise: Shackle Root Snare Stillness Chain | Trapper Jailer Warden | StuckAgain CantMove | Freedom Flight Stride | RootedWhereYouStand NoStepFurther TheStillnessTakesYou | StuckOnADoor GlueOnMyBoots
Critical Weakness: Flaw Crack Fracture Vulnerability Chink | Assassin Deadeye Hunter | RightThere SoftSpot | Bulwark Resolve | IKnowWhereYouBreak TheFlawInYourArmour | HitTheSoftBit ItsRightThere
Stealth: Shadow Hush Whisper Shroud Creep Veil | Assassin Lurker Prowler | TipToes DidYouHearThat | Lantern Bell Noise | HeardByNoOne ShadowBeforeSteel UnseenUntilTheEnd | SteppedOnATwig WearsLoudBoots
Isolated: Solitude Exile Silence Island Outcast | Hermit Loner Outcast | SoloQueue NoFriends | Horde Company Kin | NoOneHeardYou AloneWithTheBlade FarFromEveryFire | SoloSelfFoundMyself NoOneInGuildChat
Possessed: Spirit Demon Whisper Ghost Vessel | Medium Exorcist Vessel | NotMyself VoicesAgain | Freedom Self Exorcism | SomethingElseLooksOut NotAloneInHere MyHandsAreNotMine | HeadTurnedAllTheWay NotMyselfToday
Decimating Strike: Ruin Reckoning Tithe Blow Havoc | Decimator Executioner | OneInTen BigOpener | Mercy Whole | TheFirstBlowTakesMost ATitheOfFlesh | TookATenthOff OpenedWithEverything
Final Strike: Finale Verdict Ending Blow Farewell | Executioner Finisher | LastOne EncorePlease | Beginning Opening | TheLastWordIsMine AfterThisSilence OneBlowLeft | OneMoreForLuck EncoreForTheCrowd
Invocation: Chant Prayer Ritual Summons Rite | Summoner Priest Invoker | SaidTheMagicWords ReadItWrong | Silence Banishment | SpokenIntoBeing TheWordsWereEnough | MispronouncedTheSpell SaidItThreeTimes
Overencumbered: Burden Weight Hoard Load Ballast | Porter Hoarder Mule | TooMuchLoot BadBack | Feather Haste Flight | CrushedByMyOwnHoard TheWeightOfEveryGrave | PickedUpEverything NeedsABiggerBag HoardedEveryScroll
Faerie Fire: Wisp Glimmer Lantern Glow Will | Fae Trickster | FollowTheLight GlowsInTheDark | Dark Shadow | LitByNoLantern FollowTheWisps TheFaeSeeYou | GlowsInTheDarkNow FollowedTheWrongLight
Travel Skill: Leap Dash Stride Journey Blink Sprint | Wayfarer Runner Leaper | ShortCut WrongWayAgain | Anchor Stillness Root | GoneBeforeTheBlow OneLeapFromRuin AlwaysSomewhereElse | BlinkedIntoAWall OvershotTheDoor WrongWayAgain
Guard Skill: Bulwark Aegis Shelter Ward Steel Wall | Guardian Sentinel Warden | PressedItLate BubbleWrap | Exposure Wound Breach | OneMoreBlowThenRuin SteelBetweenUs TheBlowBrokeInstead | PressedItTooLate BubbleWrapBuild ForgotTheButton
Implicit: Rune Whisper Essence Nature Hint | Scholar Artisan Seer | ReadBetweenLines SaysItAll | Outspoken Shout | WhatTheIronWhispers TheUnspokenPower BornWithinTheSteel | ReadBetweenTheLines ItWasImplied
Explicit: Inscription Affix Verse Word Script | Scribe Scholar Artisan | ParentalAdvisory SaysSoRightThere | Whisper Hint | WrittenInTheSteel EveryWordAWeapon SaidWithoutMercy | ParentalAdvisory ItSaysSoRightThere
Nearby: Proximity Radius Distance Reach Ring Closeness | Neighbour Bystander Lurker | VeryNearby KindOfNearby SomewhatNearby NearbyIsh OrbOfProximity HowNearby | Horizon Faraway Distance | CloserThanYouThink NearEnoughToBleed AlwaysWithinReach TheNearnessOfDeath NotFarNotNear | NeitherZeroNorInfinite HowNearbyIsNearby DefineNearbyPlease SlammedAnOrbOfProximity NearbyButNotThatNear AWholeScreenIsNearby TierOneNearby TwelveMetresIsNearby StandingNearbyish NearbyIsAFeeling
Recently: Moment Second Heartbeat Instant Memory Echo | Newcomer Latecomer Survivor | FourSecondsAgo RecentlyIsh JustNow DiedRecently TooLongAgo | Eternity Forever History | OnlyAMomentAgo TheLastFourSeconds StillWarmFromTheKill NotLongDead | HaventKilledRecently FiveSecondsIsTooLate DefineRecentlyPlease KilledFourSecondsAgo HitRecentlyCriedLonger ShoweredRecently BeenHitRecently TouchedGrassRecently DiedAgainRecently RecentlyIsFourSeconds
Rune: Sigil Glyph Inscription Mark Saga Stone | Runesmith Carver Scribe | CantReadIt RockWithWriting | Silence Blank | CarvedBeforeTheStorm TheStoneRemembersIt WrittenInOldIron | CantReadMyOwnRunes RockWithWritingOnIt
Idol: Totem Carving Effigy Offering Figurine Shrine | Idolater Carver Worshipper | GrannysOrnament FakeIdol | Heresy Dust | KneelToCarvedWood TheIdolBlinkedFirst GodsMadeByHand | WorshipsAGardenGnome ItWinkedAtMe
Augment: Graft Rune Enhancement Upgrade Socket | Augmenter Artificer | BoltedOn AfterMarket | Flaw Original | MoreThanIWasMade BetterThanFlesh | BoltedOnExtras AfterMarketExile
Catalyst: Spark Reaction Ferment Reagent Powder | Alchemist Meddler | JustAddWater ShakeWell | Inertia Calm | TheSparkBeforeTheRuin OnePinchOfChange | ShookItTooHard NeedsTwentyMore
Relic: Urn Seal Tapestry Heirloom Vessel Remains | Curator Pilgrim Keeper | OldJunk MuseumPiece | Novelty Dust | OlderThanTheSands HolierThanItsOwner WhatTheTrialLeft | BelongsInAMuseum FoundItInTheAttic
Effigy: Straw Wicker Mask Husk Scarecrow Pyre | Carver Mourner Worshipper | StrawMan FiveBitsOfWood | Flesh Life | BuiltFromFiveHorrors TheStrawKingWaits HeadOfTheKing | AssembledItWrong MissingOneArm
Medallion: Coin Seal Emblem Token Disc | Bearer Courier | ShinyCoaster FirstPrize | Rust | TheQueensOwnSeal ThePassageOfGold | ParticipationMedal UsedItAsACoaster
Slam: Quake Hammer Tremor Crater Impact Thud | Pounder Crusher Breaker | HitTheFloor BigBonk | Feather Whisper | TheGroundRememberedMe OneBlowOneCrater TheEarthAnswered | HitTheFloorAgain BonkedTheGround
Slow: Mire Molasses Crawl Drag Snail Burden | Straggler Laggard Tortoise | WaitForMe SundayDriver | Haste Rush Sprint | TheLongHourBetween DraggedThroughTheMire | OvertakenByASnail StillLoading
Toughness: Hide Grit Callus Iron Bark Resolve | Veteran Bruiser Survivor | StillStanding WontDie | Frailty Softness | HarderThanTheRoad NoBladeWentDeep | WhyWontItDie SpongyMonster
Enraged: Fury Wrath Snarl Roar Frenzy Temper | Berserker Brute Ravager | Triggered SeeingRed | Calm Patience Mercy | PastAllForgiving RedBehindTheEyes | SkippedMyLunch AngryAtTheBoss
Intangibility: Ghost Phantom Vapour Mist Wisp Echo | Phantom Spectre | SlippedThrough NotReallyThere | Substance Touch Flesh | NothingLeftToHold FadingFromTheHand AlmostStillReal | SlippedThroughMyHands LostItWhileCrafting
Heat: Ember Furnace Barrel Smoke Steam Blaze | Gunner Stoker | TooHotToHandle BlowOnIt | Chill Frost | TheBarrelGlowsRed FeedItToTheFurnace | OverheatedAgain BlowOnItFirst
Affinity: Bond Trinity Balance Prism Triad | Elementalist Adept | GoodChemistry JustClicked | Discord | ThreeStormsOneHand FlameKnowsMyName | GreatChemistry GetsAlongWithFire
Divinity: Halo Throne Radiance Grace Miracle Heaven | Godling Seraph Idol | HolierThanThou GodComplex | Mortality Sin | GraceWithoutMercy MadeInNoGodsImage TheLightDemandsMore | MildGodComplex HolierThanYourBuild
Concentration: Focus Mind Will Thought Silence | Witchhunter Mentalist Scholar | OrangeJuice LostMyTrain | Distraction Doubt | TheMindBreaksFirst NoThoughtLeftToYou | ForgotWhatIWasDoing NeedsAQuietRoom
Unravelling: Thread Seam Fray Ruin Tangle Loom | Unmaker Weaver | LooseThread PulledTheWrongOne | Weave Order | TheSeamsOfTheWorld OneThreadUndoesAll | PulledALooseThread NeedsRestitching
Irradiated: Glow Fallout Beacon Glare Decay | Mutant Wanderer | GlowsAtNight ThirdArm | Shade Purity | TheLandStillGlows ALightThatRots | GrewASecondHead GlowsInTheShower
Cleansed: Purity Flame Water Absolution Dawn | Purifier Penitent Pilgrim | FreshlyWashed SpringCleaning | Corruption Filth Sin | WashedOfTheVaal PureUntilTheNexus NoRotRemains | FinallyHadAShower ScrubbedTheNexus
Biome: Forest Swamp Desert Grass Wilds Coast | Wanderer Ranger Cartographer | TouchedGrass MostlySwamp | Void | WhereTheForestEnds SandBeyondTheSwamp | TouchedGrassTwice MostlySwampAgain
Supplies: Rations Crate Wagon Provisions Cart Barrel | Quartermaster Hauler Smuggler | OutOfBread SnackRun | Famine Hunger | BreadBeforeBanners TheWagonsNeverCame | AteAllTheRations SnacksForTheArmy
Missions: March Siege Campaign Order Patrol Outpost | Captain Scout Commander | SideQuest NotMyJob | Retreat Rest | OrdersFromNoKing TheMarchBeforeDawn | SideQuestEnjoyer VarricMadeMeDoIt
Red: Rose Ruby Poppy Cherry Garnet Cardinal Wine Robin Carnelian Ladybird | Redcap Redcoat | SeeingRed RedFlag RedMeansFaster | White Black | TheLastRedDawn RedBeforeMorning PaintedInRuby WhereThePoppiesGrow | SeeingRed RedFlagCollector
Green: Moss Fern Ivy Clover Emerald Malachite Pine Olive Frog Lichen | Greenskin Greenfinger | NotEasyBeingGreen GreenWithEnvy Broccoli | Grey Brown | TheGreenTookItBack MossOverEverything WhereNothingWasGreen | GreenWithEnvy EatYourGreens
Blue: Sapphire Cobalt Lapis Bluebell Kingfisher Cornflower Sky Azurite Jay | Bluecoat Bluebeard | FeelingBlue BlueScreen | Orange Golden | TheBlueHourCame BeneathTheBluest OutOfTheBlue | FeelingBlueToday BlueScreenOfDeath
Orange: Pumpkin Tangerine Marigold Copper Apricot Carrot Tiger Fox Saffron Rust | Foxglove Tinker | OrangeText OrangePeel VitaminC | Teal Grey | TheOrangeDusk RustAndMarigold CopperAtSunset | OrangeYouGlad AllYellowsNoOrange
Yellow: Lemon Sulphur Canary Daffodil Buttercup Mustard Topaz Sunflower Honey Wasp | Yellowbeard Beekeeper | RareIsYellow BananaPeel Custard | Purple Violet | TheYellowKing CanaryInTheDark SunflowersOnTheGrave | MellowYellow YellowItemEnjoyer
Pink: Rose Blossom Flamingo Peony Salmon Coral Blush Petal Candy Sakura | Rosebud Florist | PrettyInPink Bubblegum ItsSalmonActually | Black Grey | BlossomOnTheBlade ThePinkDawn PetalsAfterWar | PrettyInPink TickledPink RealExilesWearPink
Purple: Amethyst Lavender Plum Orchid Lilac Wisteria Grape Thistle Heather Iris | Violet Vintner | GrapeSoda PurpleRain | Yellow Orange | BornToThePurple TheLilacHour ThistleAndCrown | GrapeSodaExile PurpleDrankFlask
Black: Raven Onyx Obsidian Soot Ebony Midnight Coal Pitch Ink Crow | Blackguard Blacksmith | BlackCoffee LightsOut WearsOnlyBlack | White Ivory | BlackerThanMidnight InkAndObsidian TheBlackestHour | WearsOnlyBlack BackInBlack
White: Snow Ivory Pearl Alabaster Chalk Bone Swan Lily Milk Dove | Whitebeard Ghost | WearsWhiteItems BlankPage WhiteSocket | Black Soot | TheWhiteSilence PearlsBeforeWar AsWhiteAsBone | WearsWhiteItems StillNoWhiteSocket
Grey: Ash Slate Pewter Steel Smoke Fog Gravel Heron Flint Pigeon | Greybeard Greycloak | FiftyShadesOfGrey GreyArea | Scarlet Gold | GreyIsTheMorning SlateAndSmoke TheGreyBetween | GreyIsMyColour IOnlySeeGrey
Brown: Oak Bark Chestnut Umber Clay Leather Walnut Sparrow Mud Hazel | Tanner Potter | BrownNoser HotChocolate MuddyBoots | White Silver | OakAndUmber TheBrownRiver LeatherAndClay | HotChocolateExile MostlyMud
Teal: Turquoise Lagoon Peacock Verdigris Aquamarine Mallard Cyan Reef Shallows | Diver Islander | TealDeal NotQuiteBlue | Orange Rust | TheTealShallows TurquoiseAndTide PeacockThrone | NotQuiteBlue NeitherBlueNorGreen
Silver: Moon Mercury Platinum Mirror Moonlight Birch Chalice Mist | Silversmith Silverback | SilverSpoon SecondPlace | Gold Rust | SilverOnTheWater MoonAndMercury NoSilverForThem | AlwaysSecondPlace SilverSpoonExile
Golden: Honey Amber Sunrise Crown Idol Wheat Halo Ingot Chalice | Goldsmith Midas | GoldenRetriever GoldRush | Silver Rust | TheGoldenHourEnds AllThatGlitters HoneyAndAmber | GoodAsGold GoldenRetriever
Wish: Djinn Lamp Star Fountain Well Mirage Granting Coin Candle Dune | Djinn Dreamer Sekhema Wishmaker | OneOfThreeWishes WishedForRust | Curse Regret | TheThirdWish CarefulWhatYouWish EveryWishIsAChain TheDjinnRemembers GrantedAndRegretted | WishedForCurrency GotTheFrogs ThreeWishesNoDivs WishForBetterRng
Jade: Greenstone Carving Tiki Pendant Heirloom Club | Carver Ancestor Warmaster | GreenIsMyColour ShinyGreenRock | Rust Glass Ash | TheStoneThatDrankUs WarriorsWornInGreen CarvedForTukohama GreenAsTheDeepWater | JadedByTheLeague OutOfJadeAgain ShinyGreenRock
Jade Carver: Greenstone Chisel Carving Workshop Tiki | Carver Artisan Mason | HalfPriceArmy | Rust Rubble | EveryCutAnAncestor CarvedNotConquered | FortyPercentOffArmy SpareGreenRocks
`;
/* Odd single words of the rules text, by theme: they turn up now and then beside anything of the same theme, until a word gets a row of its own above */
window.NOE_ODD = "Corpserot=undead,poison=n;Bitterblood=blood=n;Lamentation=spirit,undead=n;Draugurflame=fire,undead=n;Deified=holy,ascension=a;Bloodwell=blood,sacrifice=n;Bloodstained=blood,war=a;Adaptation=nature,physical=n;Pacification=holy,oath=n;Satiated=blood,wealth=a;Ravenous=beast,blood=a;Feral=beast,azmeri=a;Gigantic=beast,minion=a;Packleader=beast,hunt=n;Haunted=undead,spirit=a;Snared=hunt,nature=a;Surprised=madness,night=a;Reckoning=war,fate=n;Ordnance=war,fire=n;Bombardier=war,fire=n;Targe=war,ezomyte=n;Parried=war,physical=a;Hasted=hunt,time=a;Invigorated=nature,sun=a;Siphoned=chaos,void=a;Overflow=sea,poison=n;Whirlwind=lightning,sea=n;Bejewelled=wealth,royal=a;Jewellery=wealth=n;Checkpoint=time,exile=n;Aligned=fate,sun=a;Unaffected=void,physical=a;Empowerment=royal,ascension=n;Efficiency=forge,kalguur=n;Energy=lightning=n;Difficulty=trial=n;Adjacent=mist,madness=a";
/* What the mods of an atlas passive are about: the league it came with, and who and what belongs to it. "sign:league:names" (tools/build-links.mjs has the mods) */
window.NOE_ATLAS_TIES = "abyss:Abyss:Amanamu Kulemak Kurgal|syndicate:Betrayal:Jun Catarina Aisling Immortal_Syndicate|menagerie:Bestiary:Einhar Imprinted_Bestiary_Orb Farrul Craiceann Fenumus Saqawal|blight:Blight:Cassia Blight_Scarab|breach:Breach:Xoph Tul Esh Uul-Netol Chayula|delirium:Delirium:Simulacrum_Splinter Mirror_of_Delirium|sulphite:Delve:Niko Azurite Aul|essence:Essence:Remnant_of_Corruption|expedition:Expedition:Tujen Rog Gwennen Dannig Expedition_Logbook Olroth|harbinger:Harbinger:Harbinger's_Orb|harvest:Harvest:Oshabi Lifeforce|heist:Heist:Kurai Heist_Contract Heist_Blueprint|incursion:Incursion:Alva Temple_of_Atzoatl Vaal_Omnitect Atziri|labyrinth::Izaro Labyrinth Goddess_of_Justice|legion:Legion:Timeless_Monolith Timeless_Karui_Splinter General_Kiloava|mercenary:Mercenaries of Trarthus:Mercenary_Warrant|mirage:Mirage:Varashta|torment:Torment:Tormented_Spirit|ritual:Ritual:Ritual_Altar Ritual_Vessel|ore:Settlers of Kalguur:Kingsmarch Verisium_Infusion|wildwood:Affliction:Wildwood_Primalist Wild_Wisps|strongbox:Ambush:Strongbox|shrine:Domination:Shrine|synthesis:Synthesis:Cavas Venarius|memory::Incarnation_of_Fear Incarnation_of_Dread Incarnation_of_Neglect|ultimatum:Ultimatum:The_Trialmaster Inscribed_Ultimatum|demons:Beyond:Beidat Ghorr|rogueexile:Anarchy:Rogue_Exile|exarch::The_Searing_Exarch The_Black_Star|eater::The_Eater_of_Worlds The_Infinite_Hunger|conqueror::Sirus Baran Drox Veritania Al-Hezmin|maven::The_Maven Maven's_Chisel_of_Avarice|scarab::Cartography_Scarab|sentinel:Sentinel:Ancient_Apex_Sentinel|cards::Stacked_Deck Divination_Scarab|corrupt::Vaal_Orb Corruption|mapboss::The_Shaper The_Elder";
/* The same for PoE2; more than one league is parted by a comma */
// Atlas passives that name a kind of strongbox, over those about strongboxes at large
window.NOE_ATLAS_BOXES = "1 Augured Cache:Diviner's Strongbox|1 Explorer's Reliquary:Empyrean Apparatus|1 Secrets of the Vaal:Vaal Vessel,Atziri's Vessel|1 Exotic Repositories:unique|2 Craftsman's Creed:Blacksmith's Strongbox,Armourer's Strongbox,Basic Strongbox|2 Bardiyan Craftsmanship:Arcane Strongbox,Cartographer's Strongbox,Jeweller's Strongbox,Researcher's Strongbox|2 Symbiotic Strongboxes:Basic Strongbox|2 Adversary's Hoard:Secured Strongbox|2 Ghastly Relics:Abyssal Strongbox,Abyssal Armoury,Abyssal Arsenal,Abyssal Cache,Abyssal Coffer,Abyssal Trove|2 Trove Seekers:unique|2 Stolen Relics:Legacy of the Order";
window.NOE_ATLAS_TIES2 = "abyss:Abyss,Rise of the Abyssal:Kulemak Kurgal,_the_Blackblooded Amanamu,_Liege_of_the_Lightless Ulaman,_Sovereign_of_the_Well Tecrod Abyssal_Depths|ritual:Ritual,Forbidden Rites:The_King_in_the_Mists Ritual_Altar Omen Ritual_Site The_Viridian_Wildwood|breach:Breach:Ailith Xesht The_Genesis_Tree Hiveblood Breachstone Breach_Stronghold|delirium:Delirium:Tangmazu,_the_Raven_Trickster Simulacrum Delirium_Fog Mirror_of_Delirium|expedition:Expedition:Olroth Tujen Rog Gwennen Dannig Expedition_Logbook|incursion:Fate of the Vaal:Atziri Xipocado,_Royal_Architect Alva Temple_of_Atziri Architect's_Orb|azmeri::Azmeri_Spirit Azmeri The_Viridian_Wildwood|circle::Summoning_Circle|strongbox::Strongbox|shrine::Shrine|rogueexile::Rogue_Exile|city::Citadel Iron_Citadel Stone_Citadel Copper_Citadel|tower::Precursor_Fortress Precursor_Tablet|corrupt::Vaal_Orb|mapboss::Arbiter_of_Ash Arbiter_of_Divinity|jado::Jado Jado's_Campsite|doryani::Doryani|hilda::Hilda Hilda's_Campsite";
/* Who somebody is in the game's files, and what the lines said under that name belong to */
window.NOE_VOICES = "The Raven,Strange Voice=Tangmazu, the Raven Trickster|Delirium|Delirium Fog|Simulacrum|Mirror of Delirium|Delirium Tablet|Delirium Orb|Simulacrum Splinter|Simulacrum of Delusion|Halls of Delirium|Tangmazu's Thurible";
/* Other names somebody goes by, for the search box */
// Stats the generator has as player terms: on the graph they are stats like the rest
window.NOE_STATS = "meta:Movement Speed,Light Radius,Stun Threshold,Recoup,Degen,Overcapped,Effective Hit Pool,Hits Before Death,Max Hit Taken,Item Level,Experience,DPS;build:Low Life,Damage over Time";
window.NOE_ALIASES = "Brine King=soul of the brine king;Arakaali=soul of arakaali;Solaris=soul of solaris;Lunaris=soul of lunaris;Abberath=soul of abberath;Gruthkul=soul of gruthkul;Yugul=soul of yugul;Shakari=soul of shakari;Tukohama=soul of tukohama;Ralakesh=soul of ralakesh;Garukhan=soul of garukhan;Ryslatha=soul of ryslatha;Risu=risu, faridun defector;Zolin=zolin, blood priest;Zelina=zelina, blood priestess;Lythara=lythara, the wayward spear;Rafe=rafe, the pleasant|rafe, the madman;Red=crimson|scarlet|vermilion;Green=emerald|viridian;Blue=azure|cobalt;Orange=copper|tangerine;Yellow=lemon;Pink=magenta|rose|coral;Purple=violet|indigo|lilac|lavender;Black=ebony;White=ivory|alabaster;Grey=gray|ash grey;Brown=umber;Teal=cyan|turquoise|aquamarine;Golden=gold colour;Jade=greenstone|encased in jade;Packleader=pack;Targe=targes;Checkpoint=checkpoints;Whirlwind=whirlwinds;Enraged=periodically enrages|enrage|enrages;Stun=light stun;Tank=invincible|unkillable;Experience=level 100|max level;Meta=off meta|off-meta;Reservation=mana reservation;Tangmazu, the Raven Trickster=the raven|raven|the raven trickster|raven trickster|the trickster|trickster|strange voice|the strange voice|delirium boss;Frenzy=frenzy charge|frenzy charges;Endurance=endurance charge|endurance charges;Crit=crit chance|crit multi|crit multiplier|critical strike chance|critical strike multiplier|critical damage bonus;Spell Suppression=suppression|suppress|suppressed;Block=spell block|chance to block;Life Leech=leech;Regeneration=regen|life regen;Area of Effect=aoe|area damage;Resistance=resists|max res|elemental resistance;Fire Resistance=fire res;Cold Resistance=cold res;Lightning Resistance=lightning res;Chaos Resistance=chaos res;Explosion=explode|explodes|corpse explosion;Ailment=ailments|ailment threshold;Socket=white socket|white sockets;Six Link=6 link|6l|five link|5 link;Gem=support gem|skill gem|meta gem|spirit gem|gemcutting|awakened gem;Hideout=alpine hideout|arboreal hideout|backstreet hideout|baleful hideout|brutal hideout|coastal hideout|coral hideout|desert hideout|divided hideout|enlightened hideout|excavated hideout|glacial hideout|haunted hideout|immaculate hideout|lush hideout|luxurious hideout|nocturnal hideout|overgrown hideout|primeval hideout|sanguine hideout|skeletal hideout|stately hideout|sunken hideout|syndicate hideout|undercity hideout|unearthed hideout|canal hideout|farmlands hideout|felled hideout|limestone hideout|prison hideout|shoreline hideout|shrine hideout;Pinnacle=pinnacle boss|uber boss|uber bosses|deadly map boss;Vendor=vendor recipe|sold to vendor;Clear Speed=screen clear;Helmet=helm;Gloves=gauntlets;Body Armour=chest|chestplate;Travel Skill=movement skill|movement skills;Jewel=abyss jewel|abyssal jewel;Autobomber=auto bomber;One Shot=oneshot|one-shot;Kiting=kite|kited;Corruption=double corrupt|corrupted;Orb of Chance=chance orb;Orb of Annulment=annul;Shapeshift=shapeshifting;Archon=ice archon|flame archon|lightning archon|elemental archon;Fire=fire damage;Cold=cold damage;Lightning=lightning damage;Chaos=chaos damage;Physical=physical damage;Immobilise=immobilised;Armour Break=break armour;Critical Weakness=crit weakness;Expedition Logbook=logbook;Totem=totems;Taunt=taunted|aggro;Volatile=volatiles;Channelling=channel|channeling;Overcapped=overcap;Lineage Support=lineage gem;Shotgunning=shotgun;Cooldown=cooldown recovery";
/* What he taunts you about, by the word it is said with: his lines and those of your own class */
window.NOE_TAUNTS = "Mana=mana|you're drained;Flask=flask;Fear=fear;Madness=mad|madness|insan(?:e|ity)|sanity|out of your mind|paranoia;Luck=luck|lucky|fortune;Greed=greed|pockets|crave|valuable|treasure|trinket;Illusion=illusion|not real|cannot be real;Dream=dream;Despair=despair";
/* Taunts about one thing, taken further: {a} is the pick, {x} something else he says you run out of */
window.NOE_TAUNT_FRAMES = "Mana=OutOf{a}And{x} OutOf{a}OutOf{x} {x}Spent{a}Gone NotEnough{a}For{x} No{a}No{x} {a}SpentOn{x} {x}Costs{a} Drained{a}Drained{x}|Flask=Empty{a}Empty{x} EmptyAsMy{a} {x}InAnEmpty{a} The{a}RanDry My{a}IsOutOf{x} No{a}Fixes{x} NoRefillsFor{x}";
window.NOE_TAUNT_LOSSES = "Luck Time Power Rage Fear Hope Mind Breath Fortune Despair Madness Pain";
