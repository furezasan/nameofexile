// DelvingForFossils, BreachedWhale, MirrorGoals, AboutToHit, GodTierDrops: each can be made, never in Epic, and a mechanic only for loot it has in that game
const g = require("./load.js"), bad = new Set(), P = l => l[Math.floor(Math.random() * l.length)], T = g.clock();
g.ofNames(4);      // rare: it takes many names to meet one
const E = (n, cat, G) => g.entries.find(e => e.name === n && e.cat === cat && (e.game === "b" || e.game === G));
for (const [n, cat, G, re] of [["Delve", "league", "1", /DelvingFor(?:My|No)?Fossils/], ["Breach", "league", "1", /BreachingFor(?:My|No)?Wombgifts/], ["Breach", "league", "1", /BreachingFor(?:My|No)?Tinks/], ["Breach", "league", "2", /BreachedWhale/], ["Whale", "meta", "1", /BreachedWhale/], ["Divine Orb", "currency", "2", /For(?:My|No)?Divs/],
  ["Mirror of Kalandra", "currency", "1", /MirrorGoals/], ["Mageblood", "unique", "1", /GodTierMageblood|MagebloodGoals/], ["RNG", "meta", "1", /RNGGoals/], ["RNG", "meta", "2", /GodTierRNG/], ["Mageblood", "unique", "1", /(?:Days|Hours)Since[A-Z]/], ["Divine Orb", "currency", "2", /(?:Days|Hours)SinceDiv/], ["Kitava", "boss", "1", /KitavaAboutToHit|KitavaIsAboutToHit|AboutToHitKitava/]]) {
  const e = E(n, cat, G), t = g.clock(); let ok = false;
  if (!e) { bad.add("no entry " + n); continue; }
  while (!ok && g.clock() - t < 25000) { const r = g.generate({ game: G, cls: "any", asc: null, tone: /Since/.test(re.source) ? "silly" : P(["mixed", "silly"]), chips: [e.id], avoid: [] }); ok = !!r && re.test(r.name); }
  if (!ok) bad.add("never " + re.source);
}
const seen = { loot: new Set(), goal: new Set() }, br = E("Breach", "league", "2").id, need = new Map([["GrindingForDivs", 0], ["GrindingGearGoals", 0], ["AboutToHit", 0], ["GodTierDrops", 0]]);
while (g.clock() - T < 30000 || ([...need.values()].includes(0) && g.clock() - T < 110000)) {
  const G = P(["1", "2"]), tone = P(["epic", "mixed", "silly"]), pick = Math.random() < 0.15, r = g.generate({ game: pick ? "2" : G, cls: pick ? "any" : P(["any", "any", "witch"]), asc: null, tone, chips: pick ? [br] : [], avoid: [] });
  if (!r || !seen[r.template]) continue;
  if (tone === "epic") bad.add("Epic " + r.name);
  if (r.name.length > 23 || g.blocked(r.name)) bad.add(r.name);
  for (const k of need.keys()) if (r.name.includes(k)) need.set(k, 1);
  seen[r.template].add(r.name);
}
for (const [k, v] of need) if (!v) bad.add("never " + k);
console.log((bad.size ? "bad " + [...bad].slice(0, 10).join("; ") : "ok") + " | " + ["loot", "goal"].map(k => seen[k].size + ": " + [...seen[k]].slice(0, 18).join(" ")).join(" | "));
