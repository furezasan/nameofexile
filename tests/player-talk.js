// How players talk (src/generator/making/15-how-players-talk.js): what data/player-talk.txt speaks of is in that game, and the sayings read right: The before a class or a common place, never before a name of a place
const g = require("./load.js"), bad = new Set(), T = window.NOE_TALK, P = l => l[Math.floor(Math.random() * l.length)], T0 = Date.now(), seen = {};
const there = (n, v) => g.entries.some(e => e.name === n && !e.hidden && (!v || e.game === "b" || e.game === v));
for (const v of ["1", "2"]) for (const [n] of T.rushed[v]) if (!there(n, v)) bad.add("PoE" + v + " has no " + n);
for (const [n] of T.farmed) if (!there(n)) bad.add("no " + n + " to farm");
for (const [v, n] of T.loot) if (!there(n, v)) bad.add("PoE" + v + " has no " + n);
for (const n of [...Object.values(T.lootNames), ...Object.keys(T.wanted), ...Object.keys(T.done)]) if (!there(n)) bad.add("no " + n);
const CLASSES = ["Witch", "Ranger", "Duelist", "Shadow", "Templar", "Marauder", "Scion"], of = c => g.entries.filter(e => e.cat === c && !e.hidden && (e.game === "b" || e.game === "1")), picks = [...of("place"), ...of("place"), ...of("currency"), ...of("mechanic"), ...of("beast"), ...of("quest")];
while (Date.now() - T0 < 22000) {
  const cls = Math.random() < 0.4 ? P(CLASSES).toLowerCase() : "any", r = g.generate({ game: "1", cls, asc: null, tone: P(["mixed", "silly", "silly"]), size: "mixed", chips: [P(picks).id], avoid: [], never: [] });
  if (!r || !/^(?:rush|farm|loot|goal|quest)$/.test(r.template)) continue;
  seen[r.template] = (seen[r.template] || 0) + 1;
  if (r.template === "quest" && new RegExp("(?:Of|To|In|From)(?:" + CLASSES.join("|") + ")$").test(r.name)) bad.add("no The: " + r.name);
  if (r.template === "quest" && /(?:Of|To|In|From)(?:The(?:Oriath|Sarn|Phrecia|Highgate|Theopolis)|Citadel|Docks|Steppe|Mesa|Swamp)$/.test(r.name)) bad.add("The, or not: " + r.name);
  if (r.template === "loot" && !/ing(?:Only)?For|ing[A-Z][a-z]+For/.test(r.name) && new RegExp("^(?:" + CLASSES.join("|") + ")[A-Z]").test(r.name)) bad.add("a class beside a thing: " + r.name);
  if (/(?:Manas|Golds|Sulphites|Thieve|Wolve|Knive)(?![a-z])/.test(r.name)) bad.add("wrong number: " + r.name);
}
console.log(Object.entries(seen).map(x => x.join(" ")).join(", ")); console.log(bad.size ? "WRONG " + [...bad].slice(0, 12).join("; ") : "ok"); process.exitCode = bad.size ? 1 : 0;
