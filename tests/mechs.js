// The mechanics from Path of Building and the keyword lists of poedb and poe2db: each is there for its game, found by its name, and shows in its names. Filler words stay out
const g = require("./load.js"), bad = [], ground = " Ground", spirits = "Owl Serpent Primate Boar Ox Stag Cat Fox".split(" ").map(a => "Spirit of the " + a);
const LIST = {
  1: ["Tailwind", "Soul Eater", "Overkill", "Taunt", "Unnerve", "Debilitate", "Intimidate", "Alchemist's Genius", "Sacrificial Zeal", "Chaotic Might", "Elusive", "Consecrated" + ground, "Profane" + ground, "Caustic" + ground, "Burning" + ground, "Chilled" + ground, "Shocked" + ground,
    "Thorns", "Gloom Shrine", "Covetous Shrine", "Banner", "Valour", "Mark", "Herald", "Brand", "Link", "Overcapped", "Unlucky", "Channelling", "Trigger", "Cooldown", "Reservation", "Shotgunning"],
  2: ["Tailwind", "Archon", "Jolt", "Anaemia", "Neurotoxin", "Killstreak", "Shadowcloak", "Waking Nightmare", "Hobble", "Dismember", "Petrify", "Elusive", "Desecrated" + ground, "Ignited" + ground, "Burning" + ground, "Caustic" + ground, "Blood" + ground,
    "Presence", "Surrounded", "Deflect", "Hazard", "Volatile", "Remnant", "Infusion", "Perfect Timing", "Culling Strike", "Ambush", "Thorns", "Tempest Rune", "Moon Rune", "Oath Rune", "Death Rune", "Greed Shrine", ...spirits, "Bear Form", "Werewolf Form", "Wyvern Form"]
};
// What players type, and what must be among the first five
const ASK = { 1: { "vaal fireball": "Vaal Fireball", "awakened brutality": "Awakened Brutality", "alpine hideout": "Alpine Hideout", "frenzy charge": "Frenzy", "crit multi": "Crit", "chaos res": "Chaos Resistance", "aoe": "Area of Effect", "six link": "Six Link", "5 link": "Six Link", "uber boss": "Pinnacle",
  "explode": "Explosion", "support gem": "Gem", "regen": "Regeneration", "suppression": "Spell Suppression", "chaos recipe": "Chaos Recipe", "ghost shroud": "Ghost Shroud", "level 100": "Experience", "implicit": "Implicit", "helmet": "Helmet", "vendor": "Vendor", "auto bomber": "Autobomber", "minimum modifier level": "Minimum Modifier Level", "four seconds": "Recently" },
2: { "surrounded": "Surrounded", "burning ground": "Burning Ground", "ice archon": "Archon", "uncut gem": "Uncut Gem", "lineage gem": "Lineage Support", "logbook": "Expedition Logbook", "pinnacle boss": "Pinnacle", "fire damage": "Fire", "armour break": "Armour Break", "tablet": "Tablet", "invincible": "Tank", "movement skill": "Travel Skill" } };
for (const v of ["1", "2"]) for (const [q, want] of Object.entries(ASK[v])) if (!g.search(q, v, 5).some(e => e.name === want)) bad.push('"' + q + '" does not find ' + want);
const LATER = { 1: ["Regeneration", "Accuracy", "Attack Speed", "Area of Effect", "Fire Resistance", "Penetration", "Explosion", "Gem", "Quality", "Crafting Bench", "Vendor", "Kiting", "Helmet", "Body Armour", "Jewel", "Tincture", "Implicit", "Nearby", "Recently", "Intangibility", "Golden Lanterns", "Hunger of Ghorr"], 2: ["Chaos Resistance", "Socket", "Clear Speed", "Tablet", "Unarmed", "Uncut Gem", "Lineage Support", "Immobilise", "Stealth", "Possessed", "Invocation", "Overencumbered", "Bond Rune", "Oil" + ground, "Rune", "Divinity", "Concentration", "Missions", "Congealed Mist", "Puppet Master", "Conjures Flamewalls"] };
for (const v of ["1", "2"]) LIST[v].push(...LATER[v]);
// The words of a rule that name nothing stay out of names
const FILLER = /Periodically|Conjures|Siphons/;
let n = 0, shown = 0;
for (const v of ["1", "2"]) for (const name of LIST[v]) {
  const e = g.entries.find(e => e.cat === "mechanic" && e.name === name && (e.game === "b" || e.game === v));
  if (!e) { bad.push("no " + name + " in PoE" + v); continue; }
  if (!g.search(name, v, 5).some(x => x.id === e.id)) bad.push("not found: " + name);
  let k = 0, s = 0; const names = new Set();
  for (let i = 0; i < 18; i++) { const r = g.generate({ game: v, cls: "any", tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: [] }); if (!r) continue; k++; names.add(r.name); if (FILLER.test(r.name)) bad.push(r.name); if (r.tells === e.id || r.parts.some(p => p.source && p.source.id === e.id)) s++; }
  n += k; shown += s;
  if (k < 16 || s / k < 0.7 || names.size < 10) bad.push(name + " shows in " + s + " of " + k + ", " + names.size + " different");
}
// MinimumModifierLevel comes up as it is, now and then; no term is too long for a name
for (const [name, whole] of [["Minimum Modifier Level", "MinimumModifierLevel"], ["Recruitment Opportunity", "RecruitmentOpportunity"], ["Proximal Tangibility", "ProximalTangibility"]]) {
  const e = g.entries.find(e => e.name === name); let k = 0, none = 0;
  for (let i = 0; i < 400; i++) { const r = g.generate({ game: "2", cls: "any", tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: [] }); if (!r) none++; else if (r.name === whole) k++; }
  if (none || k < 1 || k > 80) bad.push(whole + " alone " + k + " of 400, no name " + none);
}
console.log((bad.length ? "bad " : "ok ") + "mechanics shown " + Math.round(shown / n * 100) + "% of " + n + " " + bad.slice(0, 8).join("; "));
