// What is known of every name, one fact a row, in the database's fact table: what sort of thing it is, its level, whose make, which creature, what a mod goes on, when it came.
// The game's own files go first (source game); a wiki only fills what they leave open (source wiki). Run after tools/build-data.mjs, which does so itself: node tools/build-facts.mjs
import { EVENTS } from "./event-trees.mjs";
import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { openDb, put } from "./db.mjs";
import "./build-people.mjs";

const RAW = new URL("raw/", import.meta.url), has = f => existsSync(new URL(f, RAW)), text = f => (has(f) ? readFileSync(new URL(f, RAW), "utf8") : ""), json = f => (has(f) ? JSON.parse(text(f)) : []);
const low = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^the /, "").replace(/[^a-z0-9]/g, "");
const ITEMS = new Set(["unique", "base", "currency", "mechitem", "socket", "viscera", "card", "skill", "support"]), CREATURES = new Set(["monster", "beast", "boss", "god"]);
/* The game's classes of item as a player says them. What isn't here goes by its own words, parted: TowerShield is a Tower Shield */
const CLASS = { StackableCurrency: "Currency", Warstaff: { 1: "Warstaff", 2: "Quarterstaff" }, "Thrusting One Hand Sword": "Thrusting Sword", TowerShield: "Shield", AbyssJewel: "Abyss Jewel", DelveSocketableCurrency: "Resonator", DelveStackableSocketableCurrency: "Resonator", MiscMapItem: "Map Item", VaultKey: "Reliquary Key", InstanceLocalItem: "League Item", PantheonSoul: "Captured Soul", UniqueFragment: "Unique Fragment", IncubatorStackable: "Incubator", HeistEquipmentWeapon: "Heist Gear", HeistEquipmentTool: "Heist Tool", HeistEquipmentUtility: "Heist Cloak", HeistEquipmentReward: "Heist Brooch", HeistContract: "Contract", HeistBlueprint: "Blueprint", HeistObjective: "Heist Target", SentinelDrone: "Sentinel", Relic: "Relic", SanctumSpecialRelic: "Sanctum Relic", MemoryLine: "Memory", AnimalCharm: "Charm", ItemisedCorpse: "Corpse", BrequelFruit: "Wombgift", BrequelGraft: "Graft", PinnacleKeyStackable: "Boss Key", TrapTool: "Trap", UtilityFlask: { 1: "Utility Flask", 2: "Charm" }, LifeFlask: "Life Flask", ManaFlask: "Mana Flask", HybridFlask: "Hybrid Flask", "Active Skill Gem": "Skill Gem", "Meta Skill Gem": "Meta Gem", "Support Skill Gem": "Support Gem", DivinationCard: "Divination Card", TowerAugmentation: "Tablet", IncursionArm: "Vaal Limb", IncursionLeg: "Vaal Limb", UltimatumKey: "Inscribed Ultimatum", Expedition2Logbooks: "Logbook", ExpeditionLogbook: "Logbook", AtlasUpgradeItem: "Watchstone", MapKey: "Map", SoulCore: "Rune", QuestItem: "Quest Item", MapFragment: "Map Fragment", NecropolisPack: "Corpse Pack", LabyrinthTrinket: "Labyrinth Enchant", CursedDucat: "Ducat", DeepwaterChart: "Chart", FishingRod: "Fishing Rod", UncutSkillGemStackable: "Uncut Gem", UncutSupportGemStackable: "Uncut Gem", UncutReservationGemStackable: "Uncut Gem", MetamorphosisDNA: "Metamorph Sample", ItemisedSanctum: "Sanctum Floor" };
// A tag says more than the class where it has a word for it
const TAGGED = [["essence", "Essence"], ["scarab", "Scarab"], ["catalyst", "Catalyst"], ["mushrune", "Oil"], ["affliction_orb", "Delirium Orb"], ["bestiary_net", "Net"], ["breachstone_splinter", "Splinter"], ["legion_splinter", "Splinter"], ["breach_blessing", "Blessing"], ["currency_shard", "Shard"], ["idol", "Idol"], ["abyssal_eye", "Abyssal Eye"], ["soul_core", "Soul Core"], ["rune", "Rune"], ["str_runegraft", "Runegraft"], ["dex_runegraft", "Runegraft"], ["int_runegraft", "Runegraft"], ["str_tattoo", "Tattoo"], ["dex_tattoo", "Tattoo"], ["int_tattoo", "Tattoo"], ["breachstone", "Breachstone"], ["watchstone", "Watchstone"], ["eldritch_ember", "Ember"], ["eldritch_ichor", "Ichor"], ["fossil", "Fossil"]];
const MAKERS = { ezomyte_basetype: "Ezomyte", maraketh_basetype: "Maraketh", karui_basetype: "Karui", vaal_basetype: "Vaal", oriath_basetype: "Oriath", maraketh: "Maraketh" }, TERRAIN = ["urban", "dungeon", "temple", "cave", "swamp", "forest", "mountain", "beach"];
const STATS = [["strength", "Strength", "str"], ["dexterity", "Dexterity", "dex"], ["intelligence", "Intelligence", "int"]], camel = s => s.replace(/([a-z])([A-Z])/g, "$1 $2");
const CATEGORY = ["Beast", "Undead", "Demon", "Construct", "Humanoid", "Eldritch"];
// Which body a monster has (data/bodies.txt), by the tags the game gives it, or by its family among the game's files. Only sorts that a pair of eyes would tell apart
const BODY_TAGS = [["crab", "crustacean_beast"], ["spider", "spider"], ["squid", /Squid/], ["scorpion", /Scorpion/], ["bat", /MineBat/], ["rhoa", /Rhoas?$/], ["snake", /^Snake/], ["worm", /Worm$/], ["ape", "primate_beast"], ["bear", "ursine_beast"], ["cat", "feline_beast"], ["wolf", "canine_beast"], ["rat", "rodent_beast"], ["bird", "avian_beast"], ["frog", "amphibian_beast"], ["goat", "goatman"], ["reptile", "reptile_beast"],
  ["insect", "insect"], ["insect", "insect_blood"], ["ghost", "ghost"], ["ghost", "ghost_armour"], ["skeleton", "skeleton"], ["skeleton", "bones"], ["corpse", "zombie"], ["demon", "beyond_demon"], ["demon", "demon"], ["stone", "stone_construct"], ["stone", "golem"], ["stone", "stone_armour"], ["machine", "construct"], ["eldritch", "eldritch"], ["corpse", "undead"], ["human", "human"]];
// The second game's families say it more plainly than its tags
const FAMILY2 = [["crab", /Crab/], ["wolf", /^Werewol|^Wolves|^Hyena|Mongrel|FeralDog/], ["snake", /^Serpent|^Snake(?!Flower)|Viper|^SpittingSnake/], ["bird", /^Crow$|^Bird|^Harpy|^VultureRegurgitator|^GullMen|^GullGoliath/], ["ape", /Monkey|Quadrilla|Gorilla/], ["cat", /^WereCat|Jaguar/], ["rat", /^Rat/], ["boar", /Boar$/], ["bat", /TriHeadBat|BatMonster/], ["fish", /Fishman|Stingray/], ["squid", /ManOWar|^Jellfish/], ["turtle", /Tortoise/], ["elephant", /^Elephant/], ["frog", /^Frog/], ["tree", /^Sapling|^BaneSapling|^Twig|^BrambleHulk/], ["worm", /Grub$/]];
// And by the sort a wiki files it under. Left out: those that are no body (Totem, Ribbon) or could be several
const BODY_FILED = { skeleton: "skeleton", spider: "spider", zombie: "corpse", undying: "corpse", ghost: "ghost", ape: "ape", goatman: "goat", goatmen: "goat", "rock golem": "stone", golem: "stone", statue: "stone", rhoa: "rhoa", snake: "snake", "sea witch": "siren", hellion: "cat", ursa: "bear", vulture: "bird", bandit: "thief", blackguard: "brawler", cannibal: "brawler", necromancer: "mage", miscreation: "flesh", devourer: "worm", "sand spitter": "crab", "rogue exile": "human" };
const GOES_ON = [[/Swords|Axes|Maces|Sceptres|Wands|Wand$|Staves|Bows|Daggers|Claws|Spears|Flails|Quarterstaves|Warstaves/, "Weapons"], [/^Body_Armours/, "Body Armours"], [/Helmets|Crown$/, "Helmets"], [/Gloves|Gauntlets/, "Gloves"], [/Boots|Sabatons/, "Boots"], [/Shield|Targes|Bucklers/, "Shields"], [/Foci/, "Foci"], [/Quivers/, "Quivers"], [/Ring/, "Rings"], [/Amulets/, "Amulets"], [/Belts/, "Belts"], [/Jewel|Diamond|Emerald|Sapphire|Ruby/, "Jewels"], [/Flask/, "Flasks"], [/Charms/, "Charms"], [/Tinctures/, "Tinctures"], [/Traps/, "Traps"], [/Contracts|Blueprints|Brooch|Lockpick|Arrowhead|Sharpening|Band/, "Heist Gear"]];

// What a place is, by the game's own code for it
const PLACE = [[/^(Map(?!AtlasHub)|Uber)/, "Map"], [/^Hideout/, "Hideout"], [/_town/i, "Town"], [/^Delve/, "Azurite Mine"], [/^Heist/, "Heist"], [/SideArea/, "Side Area"], [/Labyrinth/, "Labyrinth"], [/^Expedition/, "Expedition"], [/^Sanctum/, "Sanctum"], [/^Synthesis/, "Synthesis"], [/^Incursion/, "Incursion"], [/^Betrayal/, "Safehouse"], [/^Breach/, "Breach"], [/^Descent/, "Race Area"], [/^Menagerie/, "Menagerie"], [/^Abyss/, "Abyss"], [/^Affliction/, "Wildwood"], [/^Deepwater/, "Deepwater"], [/^(G|P)?\d+_\d+(_\d+)?[a-z]?_?$/, "Area"]];
// What a note of the lists says a thing is. The rest of a note is a league, or what it does
const NOTED = [[/^Heist contract$/i, "Contract"], [/^Heist job$/i, "Contract"], [/^Quest item$/i, "Quest Item"], [/^Maven's Invitation$/, "Invitation"], [/^(Unique )?strongbox$/i, "Strongbox"], [/^Rogue Exile$/i, "Rogue Exile"], [/^Hireable mercenary$/i, "Mercenary"], [/^(Map boss|.+ map boss)$/i, "Map Boss"], [/^Master$/, "Master"], [/^Minion$/, "Minion"], [/^League mission$/, "League Mission"], [/^League troops$/, "League Troop"], [/^Atlas (item|upgrade)$/, "Atlas Item"], [/^Movement skills$/, "Movement Skill"], [/^Player term$/, "Player Term"], [/^Bloodlines?$/, "Bloodline"], [/^Tempest$/, "Tempest"], [/^Lore cult$/, "Cult"]];
const LETTERS = /\b(Journal|Letter|Carving|Etching|Diary|Note|Notes|Statue|Book|Tome|Shrine|Monument|Ledger|Logbook|Notice|Decree|Codex|Monograph|Testament|Manifesto|Epitaph|Scroll|Tablet|Page|Poem|Inscription|Plaque|Grave|Tomb|Mural|Painting|Map|Chronicle|Report|Orders?|Contract|Bottle|Scrawl|Cauldron)s?\b/;
const AILMENTS = new Set(["Bleed", "Bleeding", "Poison", "Ignite", "Shock", "Chill", "Freeze", "Scorch", "Brittle", "Sap", "Electrocute"]), CHARGES = new Set(["Endurance", "Frenzy", "Power"]);
const OF_BODY = { Beast: "squid crab scorpion spider turtle insect worm rhoa bat bird wolf cat bear ape rat boar stag goat bull elephant dragon snake frog reptile fish", Undead: "skeleton corpse ghost vampire", Demon: "demon", Construct: "machine stone", Eldritch: "eldritch", Humanoid: "archer mage priest thief brawler human noble" };

export function buildFacts() {
  const T = createRequire(import.meta.url)("../js/themes.js"), db = openDb("facts"), all = (sql, ...x) => db.prepare(sql).all(...x), rows = [], had = new Set(), filled = new Set(), bodyIs = new Map(), leagues = new Set(all("SELECT name FROM name WHERE kind = 'league'").map(r => r.name));
  // Names by game, and what each is called there. A name of both games may have different facts in each
  const names = all("SELECT DISTINCT kind, name, game FROM name WHERE kind != 'quote'").flatMap(n => (n.game === "b" ? ["1", "2"] : [n.game]).map(game => ({ kind: n.kind, name: n.name, game }))), at = new Map();
  for (const n of names) { const k = n.game + low(n.name); at.set(k, [...(at.get(k) || []), n]); }
  const find = (game, name, kinds) => (at.get(game + low(name)) || []).filter(n => kinds.has(n.kind));
  const fact = (n, field, value, source = "game") => { value = String(value ?? "").trim(); const k = [n.kind, n.name, n.game, field].join("|"); if (!value || had.has(k + "|" + value)) return; had.add(k + "|" + value); filled.add(k); if (field === "body") bodyIs.set([n.kind, n.name, n.game].join("|"), value); rows.push({ kind: n.kind, name: n.name, game: +n.game, field, value, source }); };
  const open = (n, field) => !filled.has([n.kind, n.name, n.game, field].join("|")), only = (n, field, value, source) => { if (open(n, field)) fact(n, field, value, source); };

  for (const g of ["1", "2"]) {
    // Items: what they are, who can wear them, whose make
    const KINDS_OF = c => (/Skill Gem$/.test(c) ? new Set(["skill", "support"]) : c === "DivinationCard" ? new Set(["card"]) : c === "Viscera" ? new Set(["viscera"]) : /Map$|^MapKey$/.test(c) ? new Set() : new Set(["base", "currency", "mechitem", "socket"])), byBase = new Map(), order = { released: 0, legacy: 1, unique_only: 2, unreleased: 3 };
    for (const x of Object.values(json(`repoe${g}-items.json`)).sort((a, b) => order[a.release_state] - order[b.release_state])) {
      if (!x.name || /^(?:HiddenItem|GiftBox|GhostItem|RemovedItem|Microtransaction|.*_OLD)$/.test(x.item_class)) continue;
      const tags = new Set(x.tags), c = CLASS[x.item_class], tagged = !/Gem$|^DivinationCard$|Shield$/.test(x.item_class) && TAGGED.find(([t]) => tags.has(t)), sort = tagged ? tagged[1] : / Fossil$/.test(x.name) && c === "Currency" ? "Fossil" : (typeof c === "object" ? c[g] : c) || camel(x.item_class);
      if (!byBase.has(low(x.name))) byBase.set(low(x.name), { sort, x, tags });
      for (const n of find(g, x.name, KINDS_OF(x.item_class))) {
        if (n.kind === "viscera") { const part = x.tags.map(t => (/^viscera_(\w+)$/.exec(t) || [])[1]).find(Boolean); if (part) only(n, "part", part[0].toUpperCase() + part.slice(1)); continue; }
        if (!open(n, "sort") && n.kind !== "socket") continue;      // the released one of several came first
        only(n, "sort", sort); if (n.kind === "base") { wear(n, x, tags); }
        if (x.properties && x.properties.stack_size > 1 && n.kind === "card") only(n, "set", x.properties.stack_size);
        for (const t of x.tags) if (/^(str|dex|int)_(?:tattoo|runegraft)$/.test(t)) fact(n, "attribute", STATS.find(s => s[2] === t.slice(0, 3))[1]);
      }
    }
    function wear(n, x, tags) {
      const need = x.requirements || {}; for (const [k, label] of STATS) if (need[k] > 0) fact(n, "attribute", label);
      const level = Math.max(need.level || 0, x.item_class === "Jewel" ? 0 : x.drop_level || 0); if (level > 1) only(n, "level", level);
      for (const t of tags) if (MAKERS[t]) fact(n, "people", MAKERS[t]);
    }
    // A unique is what its base is and asks for the same, but its level is its own, and none of these files tell it. Tabula Rasa asks for nothing
    for (const [name, base] of json(`poedb${g}-uniquebases.json`)) { const b = byBase.get(low(base)); if (b) for (const n of find(g, name, new Set(["unique"]))) { only(n, "sort", b.sort); if (name !== "Tabula Rasa") for (const [k, label] of STATS) if ((b.x.requirements || {})[k] > 0) fact(n, "attribute", label); } }

    // Gems: the attribute they ask for, and their tags
    for (const m of text(`pob${g}-gems.lua`).split(/\n\t\["/).slice(1)) {
      const name = (/\n\t\tname = "([^"]+)"/.exec(m) || [])[1], said = (/tagString = "([^"]*)"/.exec(m) || [, ""])[1]; if (!name) continue;
      for (const n of find(g, name, new Set(["skill", "support"]))) { for (const [k, label] of STATS) if (new RegExp("\\t" + k + " = true").test(m)) fact(n, "attribute", label); for (const t of said.split(", ")) if (!/^Support$/.test(t)) fact(n, "tag", t); }
    }

    // Mods: what they go on, from the lists of the mods themselves
    const mods = new Map(); for (const m of json(`poedb${g}-mods.json`)) for (const f of m.from || []) { const w = GOES_ON.find(([re]) => re.test(f)); if (w) for (const n of find(g, m.name, new Set([m.type]))) { const k = n.kind + "|" + n.name; if (!mods.has(k)) mods.set(k, [n, new Set()]); mods.get(k)[1].add(w[1]); } }
    for (const [n, l] of mods.values()) for (const [, w] of GOES_ON) if (l.has(w)) fact(n, "goes on", w);

    // Places: the act they are in, and what the land is like. A map's land is that of its item
    for (const p of json(`poedb${g}-areas.json`)) for (const n of find(g, p.name, new Set(["place"]))) { fact(n, "sort", p.town ? "Town" : "Area"); only(n, "act", p.act > 10 ? "Epilogue" : p.act); }
    const land = new Map(); for (const [id, x] of Object.entries(json(`repoe${g}-items.json`))) { const l = TERRAIN.filter(t => x.tags.includes(t)); if (l.length && /Map/.test(x.item_class)) land.set(id.split("/").pop(), l); }
    for (const p of json(`poedb${g}-maps.json`)) for (const n of find(g, p.name, new Set(["place"]))) { fact(n, "sort", "Map"); for (const t of land.get(p.id) || []) fact(n, "land", t[0].toUpperCase() + t.slice(1)); }
    for (const q of json(`poedb${g}-quests.json`)) for (const n of find(g, q.name, new Set(["quest"]))) if (+q.act) only(n, "act", q.act);

    // Passives: whose tree they stand on
    const PASSIVE = new Set(["notable", "keystone"]), ATLAS = new Set(["mechanic", "notable", "keystone"]), trees = [[json(`ggg${g}-tree.json`), PASSIVE, "Passive Tree"], [json(g === "1" ? "ggg1-atlastree.json" : "poedb2-atlastree.json"), ATLAS, "Atlas Tree"]], asc = new Map();
    for (const c of trees[0][0].classes || []) for (const a of c.ascendancies || c.Ascendancies || []) asc.set(a.id, a.name);
    // Two go by Warden there: the Ranger's, whose id is still Raider, and the Maji's, whose id is Warden
    const elsewhere = new Map((trees[0][0].alternate_ascendancies || []).map(a => [a.id, a.name]));
    for (const ev of EVENTS) if (ev.game === g) { for (const n of find(g, ev.name, new Set(["league"]))) for (const d of ev.days) fact(n, "began", d); for (const a of ev.ascendancies) for (const x of a.passives) for (const n of find(g, x.name, PASSIVE)) fact(n, "tree", a.name); }
    for (const [t, kinds, where] of trees) for (const x of Object.values(t.nodes || t || {})) if (x && x.name && (x.isNotable || x.isKeystone || x.isMastery || x.notable || x.keystone)) for (const n of find(g, x.name, kinds)) { const id = x.ascendancyName || x.ascendancyId, a = x.isBloodline && elsewhere.get(id) || asc.get(id) || x.ascendancyName; fact(n, "tree", a && a !== "None" ? a : where); if (x.isKeystone) only(n, "sort", "Keystone"); else if (x.isMastery) only(n, "sort", "Mastery"); }

    // Leagues: the version they came with
    for (const l of json(`poedb${g}-leagues.json`)) { for (const n of find(g, l.name, new Set(["league"]))) { fact(n, "since", l.version); fact(n, "began", l.from); } for (const n of l.with ? find(g, l.with, new Set(["expansion"])) : []) { fact(n, "since", l.version); fact(n, "began", l.from); } }
  }
  // A broad tag gives way to a name that says it more closely: a Treant is wood before it is a construct, a Demon Harpy has wings, a Cultist Archer an archer's eye.
  // Not so for chimerals and rhexes: the game calls them reptiles, whatever they sound like
  const toldBy = name => { const b = T.bodyOf(name, "monster"); return b && (b.kind === "own" ? b.like : b.kind); }, closer = (name, body) => { if (/Chimeral|Rhex/.test(name)) return false; if (/^(?:spider|insect)$/.test(body) && toldBy(name) === "scorpion") return true; const t = /^(?:human|demon|corpse|reptile|machine|stone)$/.test(body) && toldBy(name); return t && t !== body && (body === "human" || !OF_BODY.Humanoid.split(" ").includes(t)); };
  // Monsters, with the tags the game gives them
  const family = new Map(), bodyBy = (tags, f) => (BODY_TAGS.find(([, t]) => (typeof t === "string" ? tags.includes('"' + t + '"') : t.test(f))) || [])[0], WHO = [["karui", "Karui"], ["templar", "Templar"], ["bandit", "Bandits"], ["cultist", "Cultists"], ["gladiator", "Gladiators"], ["vaal", "Vaal"]];
  for (const g of ["1", "2"]) for (const row of text(`pob${g}-spectres.lua`).split(/\nminions\[/).slice(1)) {
    const f = (/^"Metadata\/Monsters\/([^"\/]+)/.exec(row) || [, ""])[1], name = (/\n\s*name = "([^"]+)"/.exec(row) || [])[1], tags = (/monsterTags = \{([^}]*)\}/.exec(row) || [, ""])[1], sort = (/monsterCategory = "([^"]+)"/.exec(row) || [])[1], body = (g === "2" && (FAMILY2.find(([, re]) => re.test(f)) || [])[0]) || bodyBy(tags, f);
    if (!family.has(g + f)) family.set(g + f, []); family.get(g + f).push([sort, body]);
    if (name) for (const n of find(g, name, CREATURES)) { only(n, "creature", sort); if (body && !/[,:|]/.test(name) && !closer(name, body)) only(n, "body", body); for (const [t, w] of WHO) if (tags.includes('"' + t + '"')) fact(n, "people", w); }
  }
  // Those the files leave out, by their own page on poedb or poe2db, which has the game's tags as well (tools/fetch-creatures.mjs). One name can be several creatures: then only what they all are.
  // The type goes by the first of these among the tags: true of all 1,857 monsters that the first game's file gives a type
  const FIRST = ["Eldritch", "Demon", "Construct", "Undead", "Beast", "Humanoid"], agree = l => (l.length && l.every(x => x && x === l[0]) ? l[0] : "");
  for (const g of ["1", "2"]) { const file = new URL(`raw/poedb${g}-creatures.json`, import.meta.url); if (existsSync(file)) for (const r of JSON.parse(readFileSync(file, "utf8"))) {
    if (!r.is) continue; const l = r.tags.filter(t => t.length), sort = r.is.length === 1 ? CATEGORY.find(c => r.is[0].startsWith(c)) : agree(l.map(t => FIRST.find(c => t.includes(c.toLowerCase())))), quoted = l.map(t => t.map(x => '"' + x + '"').join(" ")), fams = r.ids.map(i => i.split("/")[2]);
    const body = agree((quoted.length ? quoted : fams.map(() => "")).map((t, i) => (g === "2" && (FAMILY2.find(([, re]) => re.test(fams[i] || fams[0] || "")) || [])[0]) || bodyBy(t, fams[i] || fams[0] || "")));
    for (const n of find(g, r.name, CREATURES)) { only(n, "creature", sort); if (body && !/[,:|]/.test(r.name) && !closer(r.name, body)) only(n, "body", body); for (const [t, w] of WHO) if (l.length && l.every(x => x.includes(t))) fact(n, "people", w); }
  } }
  const same = (f, i) => { const l = (family.get(f) || []).map(x => x[i]); return l.length && l.every(x => x && x === l[0]) ? l[0] : null; };

  /* The wikis, for what is still open. A fact of theirs is a plain one: a version, a number, a sort; never their words */
  const tables = new Set(all("SELECT name FROM sqlite_master WHERE type = 'table'").map(t => t.name));
  if (tables.has("wiki_page")) {
    const WIKI = { unique: "item", base: "item", currency: "item", mechitem: "item", socket: "item", viscera: "item", card: "item", mtx: "item", skill: "item", support: "item", monster: "monster", boss: "monster npc", god: "monster npc", beast: "monster item", place: "area", notable: "passive", keystone: "passive", mechanic: "keyword event passive", ailment: "keyword", quest: "quest", writing: "item", league: "event" };
    const factsOf = db.prepare("SELECT field, value FROM wiki_fact WHERE page = ?"), groupsOf = db.prepare("SELECT name FROM wiki_group WHERE page = ? AND box = 0"), pages = new Map(), worn = new Map();
    for (const p of all("SELECT * FROM wiki_page WHERE gone = 0")) { const k = p.game + low(p.name); pages.set(k, [...(pages.get(k) || []), p]); }
    // The patches: when it came, when it left if it did, and those whose notes speak of it. Of a page that is gone only when no other has the name
    const left = new Map(), notes = new Map(), patch = v => /^\d+\.\d+/.exec(v || "")?.[0];
    for (const p of all("SELECT * FROM wiki_page WHERE gone = 1")) { const k = p.game + low(p.name); left.set(k, [...(left.get(k) || []), p]); }
    for (const r of all("SELECT page, patch FROM wiki_change ORDER BY rowid")) (notes.get(r.page) || notes.set(r.page, []).get(r.page)).push(patch(r.patch));
    for (const n of names) {
      const its = m => (m.get(n.game + low(n.name)) || []).filter(p => WIKI[n.kind]?.split(" ").includes(p.kind)), here = its(pages), l = here.length ? here : its(left); if (!l.length) continue;
      if (!here.length) { const out = l.map(p => p.removed); if (l.every(p => patch(p.since))) only(n, "since", patch(l[0].since), "wiki"); const last = out.every(Boolean) && patch(out.sort((a, b) => b.localeCompare(a, "en", { numeric: true }))[0]);
        // A later note on it may mean it came back. A unique's are about the copies people still have
        if (last && (n.kind === "unique" || !l.some(p => (notes.get(p.id) || []).some(v => v.localeCompare(last, "en", { numeric: true }) > 0)))) fact(n, "removed", last, "wiki"); }
      const came = new Set(l.map(p => patch(p.since))); for (const v of [...new Set(l.flatMap(p => notes.get(p.id) || []))].filter(v => v && !came.has(v)).sort((a, b) => b.localeCompare(a, "en", { numeric: true }))) fact(n, "notes", v, "wiki");
    }
    for (const n of names) for (const p of pages.get(n.game + low(n.name)) || []) {
      if (!WIKI[n.kind] || !WIKI[n.kind].split(" ").includes(p.kind)) continue;
      const f = {}; for (const r of factsOf.all(p.id)) (f[r.field] ||= []).push(r.value); const one = k => (f[k] || [""])[0].trim(), num = k => (/^\d+$/.test(one(k)) ? +one(k) : 0), W = "wiki";
      if (p.since && /^\d+\.\d+/.test(p.since)) only(n, "since", /^\d+\.\d+/.exec(p.since)[0], W);
      if (ITEMS.has(n.kind) && p.sort) { const c = CLASS[p.sort]; if (n.kind !== "viscera") only(n, "sort", (typeof c === "object" ? c[n.game] : c) || camel(p.sort), W); if (n.kind === "unique" || n.kind === "base") { const level = num("required_level"); if (level > 1 && n.kind === "base") only(n, "level", level, W); if (n.name !== "Tabula Rasa" && open(n, "attribute")) for (const [k, label] of STATS) if (num("required_" + k) || num(k + "_percent")) (worn.get(n) || worn.set(n, []).get(n)).push(label); } }
      if (n.kind === "skill" || n.kind === "support") { if (open(n, "tag")) (worn.get(n) || worn.set(n, []).get(n)).push(...one("gem_tags").split(/,\s*/).filter(t => t && t !== "Support").map(t => "#" + t)); if (open(n, "attribute")) for (const [k, label] of STATS) if (num(k + "_percent") >= 40) (worn.get(n) || worn.set(n, []).get(n)).push(label); }
      if (n.kind === "socket" && f.augment_type) only(n, "sort", one("augment_type"), W);
      if (n.kind === "mtx" && f.cosmetic_type) fact(n, "piece", one("cosmetic_type"), W);
      if (n.kind === "quest") only(n, "act", /^epilogue$/i.test(one("act")) ? "Epilogue" : /^interlude$/i.test(one("act")) ? "Interlude" : one("act"), W);
      if (CREATURES.has(n.kind) && p.kind === "monster") {
        const groups = groupsOf.all(p.id).map(r => r.name.toLowerCase()), sorts = [one("type"), one("race"), one("category")].join(" ").toLowerCase(), fam = (/^Metadata\/Monsters\/([^\/]+)/.exec(one("metadata_id")) || [])[1], c = CATEGORY.filter(c => new RegExp(c, "i").test(sorts) || groups.includes(c.toLowerCase() + "s") || groups.includes(c.toLowerCase()));
        only(n, "rarity", /^(Normal|Magic|Rare|Unique|Boss)$/.test(one("rarity")) ? (one("rarity") === "Boss" ? "Unique" : one("rarity")) : "", W);
        if (c.length === 1) only(n, "creature", c[0], W); else if (fam && same(n.game + fam, 0)) only(n, "creature", same(n.game + fam, 0));
        const filed = [one("type").toLowerCase(), ...groups.flatMap(x => [x, x.replace(/s$/, ""), x.replace(/ies$/, "y")])].map(x => BODY_FILED[x]).filter(Boolean);
        // The name goes first where it says so itself: The Sanguine Siren
        const sort = toldBy(n.name);
        if (!/[,:|]/.test(n.name) && (!sort || OF_BODY.Humanoid.split(" ").includes(sort))) { if (fam && same(n.game + fam, 1)) only(n, "body", same(n.game + fam, 1)); if (filed.length) only(n, "body", filed[0], W); }
      }
    }
    // The pieces of a cosmetic set: the pages that start with its name
    const sold = {}; for (const r of all("SELECT p.game, p.name, p.since, f.value FROM wiki_page p JOIN wiki_fact f ON f.page = p.id AND f.field = 'cosmetic_type' WHERE p.kind = 'item' AND p.gone = 0")) (sold[r.game] ||= []).push(r);
    for (const n of names) if (n.kind === "mtx" && n.name.length > 3) { const l = (sold[n.game] || []).filter(r => r.name.startsWith(n.name + " ")); if (l.length) { for (const r of l) fact(n, "piece", r.value, "wiki"); } }
    for (const [n, l] of worn) for (const v of l) fact(n, v[0] === "#" ? "tag" : "attribute", v.replace("#", ""), "wiki");
  }
  // What the lists' own notes say: whose letter, which league's mechanic
  for (const r of all("SELECT kind, name, game, note FROM name WHERE kind IN ('writing', 'mechanic', 'quest') AND note IS NOT NULL")) for (const game of r.game === "b" ? ["1", "2"] : [r.game]) {
    const n = { kind: r.kind, name: r.name, game }; if (r.kind === "writing" && /^By /.test(r.note)) fact(n, "by", r.note.slice(3).split(",")[0]); if (r.kind === "mechanic" && /^(Keyword|Atlas passive)$/.test(r.note)) only(n, r.note === "Keyword" ? "sort" : "tree", r.note === "Keyword" ? "Keyword" : "Atlas Tree");
    if (r.kind === "quest") { const a = /^Act (\d+)/.exec(r.note); if (a) only(n, "act", a[1]); }
  }
  // What the code of a place says it is, where no list of areas did
  for (const g of ["1", "2"]) for (const [id, name] of json(`poedb${g}-areaids.json`)) { const h = PLACE.find(([re]) => re.test(id)); if (h) for (const n of find(g, name, new Set(["place"]))) only(n, "sort", h[1]); }
  // Who stands at the end of a map, and who on the way through the story
  for (const g of ["1", "2"]) { for (const p of json(`poedb${g}-areas.json`)) for (const b of p.bosses || []) for (const n of find(g, b, new Set(["boss"]))) { only(n, "sort", "Story Boss"); fact(n, "act", p.act > 10 ? "Epilogue" : p.act); } for (const p of json(`poedb${g}-maps.json`)) for (const b of p.bosses || []) for (const n of find(g, b, new Set(["boss"]))) only(n, "sort", open(n, "act") ? "Map Boss" : "Story Boss"); }
  for (const r of all("SELECT DISTINCT kind, name, game, note FROM name WHERE note IS NOT NULL AND kind NOT IN ('quote', 'skill', 'support', 'notable', 'keystone', 'prefix', 'suffix', 'unique', 'base', 'meta', 'build')")) for (const game of r.game === "b" ? ["1", "2"] : [r.game]) {
    const n = { kind: r.kind, name: r.name, game }; for (const bit of r.note.split(",").map(x => x.trim())) { const h = NOTED.find(([re]) => re.test(bit)); if (h) only(n, "sort", h[1]); else if (n.kind !== "league" && leagues.has(bit)) only(n, "league", bit); }
  }
  const met = new Set(all("SELECT name FROM never_fought").map(r => r.name)), tagsOf = new Map(); for (const r of rows) if (r.field === "tag") { const k = r.game + r.name; tagsOf.set(k, [...(tagsOf.get(k) || []), r.value]); }
  for (const n of names) if (n.kind === "base" && / (?:Uul|Esh|Tul|Xoph)graft$/.test(n.name)) only(n, "sort", "Graft");
  const byBody = new Map(Object.entries(OF_BODY).flatMap(([c, l]) => l.split(" ").map(b => [b, c])));
  for (const n of names) {
    if (n.kind === "boss" && met.has(n.name)) only(n, "sort", "Someone You Meet", "ours");
    if (n.kind === "writing") { const m = LETTERS.exec(n.name); if (m) only(n, "sort", m[1].replace(/^Notes$/, "Note"), "ours"); }
    if (n.kind === "ailment") only(n, "sort", (tagsOf.get(n.game + n.name) || []).includes("Curse") || (tagsOf.get(n.game + n.name) || []).includes("Hex") ? "Curse" : CHARGES.has(n.name) ? "Charge" : AILMENTS.has(n.name) ? "Ailment" : "Debuff", "ours");
    if (!CREATURES.has(n.kind)) continue;
    // A name can tell what somebody is: a wolf, a skeleton. This is read from the name, so it comes last
    const b = T.bodyOf(n.name, n.kind), k = b && (b.kind === "own" ? b.like : b.kind); if (k && T.bodyOf(n.name, "monster")) only(n, "body", k, "ours");
    const body = bodyIs.get([n.kind, n.name, n.game].join("|")); if (body && !(n.kind === "god")) only(n, "creature", byBody.get(body), "ours");
  }
  // Memes and players' own words (data/memes.txt): nobody but the players tells where they come from
  {
    const terms = new Map(); for (const n of names) if (n.kind === "meta") terms.set(n.name, [...(terms.get(n.name) || []), n]);
    let sort = "", from = ""; for (const l of readFileSync(new URL("../data/memes.txt", import.meta.url), "utf8").split(/\r?\n/)) {
      if (!l || l[0] === "#") continue; if (l[0] === "[") { [sort, from] = l.slice(1, -1).split(" | "); continue; }
      const [name, ...more] = l.split(" | "), said = k => (more.find(x => x.startsWith(k + ": ")) || "").slice(k.length + 2), seen = said("knowyourmeme"), source = from === "The Game" ? "game" : seen ? "knowyourmeme" : "players"; if (!terms.has(name)) throw new Error(`memes.txt: no player term is called ${name}`);
      for (const n of terms.get(name)) { only(n, "sort", sort, "players"); only(n, "origin", from, source); for (const w of said("about").split("; ")) fact(n, "about", w, "players"); only(n, "means", said("means"), "players"); if (said("beside")) { const w = said("beside"); if (!terms.has(w)) throw new Error(`memes.txt: no player term is called ${w}`); fact(n, "beside", w, "players"); } if (said("said")) only(n, "said", said("said"), "players"); }
    }
    for (const n of names) if (n.kind === "meta") only(n, "sort", "Player Term", "players"); else if (n.kind === "build") { only(n, "sort", "Player Build", "players"); }
  }
  // What the developers told on the forum (data/dev-lore.txt), with the post it is from. Some pages, a few gods', are only on the graph, so the kind is given and tools/build-graph.mjs checks that the page is there
  {
    let from = ""; for (const l of readFileSync(new URL("../data/dev-lore.txt", import.meta.url), "utf8").split(/\r?\n/)) {
      if (!l || l[0] === "#") continue; if (l[0] === "[") { from = l; if (!/^\[\d+ \| [A-Z][a-z]{2} \d{4}\]$/.test(l)) throw new Error("dev-lore.txt: " + l); continue; }
      const [pages, sure, text] = l.split(" | "); if (!["firm", "hedged"].includes(sure) || !text || !from) throw new Error("dev-lore.txt: " + l);
      if (sure === "hedged" && !/likely|possibly|perhaps|might|guess|believes|suggests|must be|left open/i.test(text)) throw new Error("dev-lore.txt: hedged, but the text doesn't say so: " + l);
      for (const p of pages.split("; ")) { const [, only1, kind, name] = p.match(/^(1 )?(\w+): (.+)$/), its = names.filter(n => n.kind === kind && n.name === name); for (const n of (its.length ? its : ["1", "2"].map(game => ({ kind, name, game }))).filter(n => !only1 || n.game === "1")) fact(n, "dev", text + " " + from, sure === "firm" ? "dev" : "dev, hedged"); }
    }
  }
  // A version is what the plain one is
  const VERSION = /^(Synthesised|Foulborn|Runeforged|Runemastered|Corrupted|Replica) (.+)$/, factsAt = new Map(); for (const r of rows) { const k = [r.kind, r.name, r.game].join("|"); factsAt.set(k, [...(factsAt.get(k) || []), r]); }
  for (const n of names) { const m = VERSION.exec(n.name), l = m && factsAt.get([n.kind, m[2], n.game].join("|")); if (!l) continue; const own = new Set((factsAt.get([n.kind, n.name, n.game].join("|")) || []).map(r => r.field)); fact(n, "version", m[1]); for (const r of l) if (r.field !== "since" && !own.has(r.field)) fact(n, r.field, r.value, r.source); }
  put(db, "fact", rows);
  // What a fact brings up in names
  const saying = []; { let field = ""; for (const l of readFileSync(new URL("../data/fact-words.txt", import.meta.url), "utf8").split(/\r?\n/)) { if (!l || l[0] === "#") continue; if (l[0] === "[") { field = l.slice(1, -1); continue; } const [value, r] = l.split(" = "), [things, who] = r.split(" | "); if (!rows.some(x => x.field === field && x.value === value)) throw new Error(`fact-words.txt: nothing is [${field}] ${value}`); if (/^[@#]/.test(things) && !(things[0] === "@" ? T.WORDS[things.slice(1)] : T.conceptWords(things.slice(1)))) throw new Error("fact-words.txt: no such theme or idea: " + things); saying.push({ field, value, things, who: who || null }); } }
  put(db, "fact_word", saying);
  const with1 = new Set(rows.map(r => r.kind + "|" + r.name + "|" + r.game)), per = {}; for (const n of names) { const p = per[n.kind] ||= [0, 0]; p[1]++; if (with1.has(n.kind + "|" + n.name + "|" + n.game)) p[0]++; }
  console.log({ facts: rows.length, fromWiki: rows.filter(r => r.source === "wiki").length, namesWithFacts: with1.size }); if (process.argv.includes("--gaps")) console.log(Object.entries(per).map(([k, [a, b]]) => `${k} ${a}/${b}`).join(", "));
  db.close();
}
/* NOE_ASKS: what a pattern or a joke can ask of a name: "league boss 1 Heist:Julius Farrow;…|about * 2 The Monkey:Mighty Silverfist;…" (src/generator/shared/14-asking-for-facts.js).
   For the generator: { NOE_FACT_WORDS: "people Karui=@karui|…", NOE_FACTS: "people base 2 Karui:Warlord Cuirass;…|…", NOE_BODIES: "crab:Coconut Crab;…|…" }. Only what it has words for, and no versions: those are the plain one's */
export function factsForNames() {
  const db = openDb(), all = (sql, ...x) => db.prepare(sql).all(...x), lists = new Map(), add = (m, k, v) => { if (!/[:|;]/.test(v)) (m.get(k) || m.set(k, []).get(k)).push(v); };
  const words = all("SELECT * FROM fact_word ORDER BY rowid"), plain = new Set(all("SELECT DISTINCT kind || '|' || name || '|' || game AS k FROM fact WHERE field = 'version'").map(r => r.k)), told = all("SELECT DISTINCT value FROM fact_word WHERE field = 'sort' AND things LIKE '#%'").map(r => r.value);
  // A Coral Ring says what it is; a Zodiac Leather doesn't
  const says = (name, sort) => told.includes(sort) && name.toLowerCase().split(" ").pop().replace(/s$/, "") === sort.toLowerCase().split(" ").pop().replace(/s$/, "");
  for (const r of all("SELECT f.* FROM fact f JOIN fact_word w ON w.field = f.field AND w.value = f.value WHERE f.kind IN ('base', 'monster', 'boss', 'place') ORDER BY f.rowid")) if (!plain.has(r.kind + "|" + r.name + "|" + r.game) && !(r.field === "sort" && (r.kind !== "base" || says(r.name, r.value)))) add(lists, [r.field, r.kind, r.game, r.value].join(" "), r.name);
  const asks = new Map(), ASKED = "(f.field IN ('league', 'people') AND f.kind NOT IN ('writing', 'currency')) OR (f.field = 'sort' AND f.kind IN ('base', 'boss'))"; for (const r of all(`SELECT DISTINCT kind, name, game, field, value FROM fact f WHERE ${ASKED} ORDER BY f.rowid`)) if (!plain.has(r.kind + "|" + r.name + "|" + r.game) && !/[:|;]/.test(r.name)) { const k = [r.field, r.kind, r.game, r.value].join(" "); (asks.get(k) || asks.set(k, []).get(k)).push(r.name); }
  for (const r of all("SELECT DISTINCT name, value FROM fact WHERE kind = 'meta' AND field = 'about' ORDER BY rowid")) { const k = "about * 0 " + r.name; (asks.get(k) || asks.set(k, []).get(k)).push(r.value); }
  const bodies = new Map(), had = new Set(); for (const r of all("SELECT name, value FROM fact WHERE field = 'body' AND source != 'ours' ORDER BY game, rowid")) if (!had.has(r.name)) { had.add(r.name); add(bodies, r.value, r.name); }
  db.close();
  const row = m => [...m].map(([k, l]) => k + ":" + l.join(";")).join("|");
  return { NOE_FACT_WORDS: words.map(w => `${w.field} ${w.value}=${w.things}${w.who ? "/" + w.who : ""}`).join("|"), NOE_FACTS: row(lists), NOE_BODIES: row(bodies), NOE_ASKS: [...asks].map(([k, l]) => k + ":" + l.join(";")).join("|") };
}
if (/build-facts\.mjs$/.test(process.argv[1] || "")) buildFacts();
