// DelveFarmer and FarmerKitava: a picked mechanic, league or boss, in Mixed and Silly. A league only when it is picked
const g = require("./load.js"), bad = new Set(), P = l => l[Math.floor(Math.random() * l.length)], T = g.clock(), seen = new Set();
g.ofNames(4);      // rare: it takes many names to meet one
const leagues = new Set(g.entries.filter(e => e.cat === "league").map(e => e.id));
for (const [n, cat, G, re] of [["Delve", "league", "1", /DelveFarmer/], ["Delve", "league", "1", /FarmerDelve/], ["Settlers of Kalguur", "league", "1", /SettlersFarmer|FarmerSettlers/], ["Settlers of Kalguur", "league", "1", /KalguurFarmer|FarmerKalguur/], ["The Maven", "boss", "1", /FarmerMaven/], ["Ritual", "league", "2", /RitualFarmer/], ["Strongbox", "mechanic", "2", /StrongboxFarmer|FarmerStrongbox/], ["Doryani", "boss", "2", /DoryaniFarmer|FarmerDoryani/]]) {
  const e = g.entries.find(e => e.name === n && e.cat === cat && (e.game === "b" || e.game === G)), t = g.clock(); let ok = false;
  if (!e) { bad.add("no entry " + n); continue; }
  while (!ok && g.clock() - t < 25000) { const r = g.generate({ game: G, cls: "any", asc: null, tone: P(["mixed", "silly"]), chips: [e.id], avoid: [] }); ok = !!r && re.test(r.name); }
  if (!ok) bad.add("never " + re.source);
}
while (g.clock() - T < 25000 || (seen.size < 8 && g.clock() - T < 80000)) {
  const G = P(["1", "2"]), tone = P(["epic", "mixed", "silly"]), r = g.generate({ game: G, cls: P(["any", "witch"]), asc: null, tone, chips: [], avoid: [] });
  if (!r || r.template !== "farm") continue;
  if (tone === "epic") bad.add("Epic " + r.name);
  if (r.parts.some(p => p.source && leagues.has(p.source.id))) bad.add("a league nobody picked: " + r.name);
  if (r.name.length > 23 || g.blocked(r.name)) bad.add(r.name);
  seen.add(r.name);
}
if (seen.size < 8) bad.add("only " + seen.size);
console.log((bad.size ? "bad " + [...bad].slice(0, 10).join("; ") : "ok") + " | " + seen.size + ": " + [...seen].slice(0, 26).join(" "));
