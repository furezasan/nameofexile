// What the databases and the game's own files call each league, and what we call it. Used by tools/build-graph.mjs
export const FULL = { 1: { Covens: "Covens of Umbra", Allflame: "Curse of the Allflame", Keepers: "Keepers of the Flame", Mercenaries: "Mercenaries of Trarthus", Settlers: "Settlers of Kalguur", Kalandra: "Lake of Kalandra" }, 2: {} };
// The start of an area's id -> its league
export const AREAS = {
  1: [["Menagerie|BestiaryLeague", "Bestiary"], ["Incursion_Temple", "Incursion"], ["Delve", "Delve"], ["Betrayal", "Betrayal"], ["Synthesis", "Synthesis"], ["Metamorphosis", "Metamorph"], ["BreachBoss", "Breach"], ["AbyssLeague", "Abyss"], ["LegionLeague", "Legion"], ["HarvestLeague", "Harvest"], ["AfflictionTown", "Delirium"], ["Heist", "Heist"], ["Ultimatum", "Ultimatum"],
    ["Expedition", "Expedition"], ["Lake", "Lake of Kalandra"], ["Sanctum(?!Lycia)", "Sanctum"], ["CrucibleLeague", "Crucible"], ["HallsOfTheDead", "Ancestor"], ["AzmeriLeague", "Affliction"], ["NecropolisLeague", "Necropolis"], ["KalguuranSettlers|SettlersBoss", "Settlers of Kalguur"], ["ChayulaLeague", "Keepers of the Flame"], ["FaridunLeague", "Mirage"], ["Deepwater", "Curse of the Allflame"], ["AuguryLeague", "Covens of Umbra"]],
  2: [["Abyss", "Rise of the Abyssal"], ["Incursion", "Fate of the Vaal"], ["Conquerors", "Conquerors of Wraeclast"]],
};
// The folder a character's files are in -> the league. Some are under the name it had while it was being made: Affliction was Delirium
export const FOLK = {
  1: { LeagueIncursion: "Incursion", LeagueBetrayal: "Betrayal", LeagueHeist: "Heist", LeagueAncestral: "Ancestor", LeagueExpedition: "Expedition", LeagueSanctum: "Sanctum", LeagueHarvest: "Harvest", DeepwaterLeague: "Curse of the Allflame", LegionLeague: "Legion", LeagueAffliction: "Delirium", LeagueLake: "Lake of Kalandra", LeagueSynthesis: "Synthesis", LeagueUltimatum: "Ultimatum", LeagueBestiary: "Bestiary", LeagueBlight: "Blight", LeagueDelve: "Delve", LeagueAzmeri: "Affliction" },
  2: { LeagueExpeditionNew: "Runes of Aldur", LeagueAbyss: "Rise of the Abyssal", LeagueIncursionNew: "Fate of the Vaal", LeagueConquerors: "Conquerors of Wraeclast", Conquerors: "Conquerors of Wraeclast" },
};
