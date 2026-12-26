// Straight there or against the clock: ExarchRush, Mavenrush, LabRush, ActSixRush, TwoVoidRush, LabAnyPercent. Never in Epic, never an act or a Voidstone the game does not have
const g = require("./load.js"), bad = new Set(), P = l => l[Math.floor(Math.random() * l.length)], T = g.clock(), seen = { 1: new Set(), 2: new Set() };
g.ofNames(4);      // rare: it takes many names to meet one
const find = (n, G) => g.entries.find(e => e.name === n && ["boss", "god", "place", "mechanic"].includes(e.cat) && (e.game === "b" || e.game === G));
const want = [["The Searing Exarch", "1", /ExarchRush/], ["The Maven", "1", /Mavenrush/], ["Labyrinth", "1", /LabRush/], ["Voidstone", "1", /VoidstoneRush/], ["Voidstone", "1", /(?:Two|Three|Four)VoidRush/], ["Voidstone", "1", /FirstToVoidstone/], ["Arbiter of Ash", "2", /ArbiterRush/], ["Labyrinth", "1", /Lab(?:AnyPercent|Speedrun)/]];
for (const [n, G, re] of want) {
  const e = find(n, G), t = g.clock(); let ok = false;
  if (!e) { bad.add("no entry " + n); continue; }
  while (!ok && g.clock() - t < 25000) { const r = g.generate({ game: G, cls: "any", asc: null, tone: P(["mixed", "silly"]), chips: [e.id], avoid: [] }); ok = !!r && re.test(r.name); }
  if (!ok) bad.add("never " + re.source);
}
const act = { 1: 0, 2: 0 };
while (g.clock() - T < 30000 || (!(act[1] && act[2]) && g.clock() - T < 80000)) {
  const G = P(["1", "2"]), tone = P(["epic", "mixed", "silly"]), cls = P(["any", G === "1" ? "witch" : "druid"]), r = g.generate({ game: G, cls, asc: null, tone, chips: [], avoid: [] });
  if (!r || r.template !== "rush") continue;
  if (tone === "epic") bad.add("Epic " + r.name);
  if (G === "2" && /Act(?:Seven|Eight|Nine|Ten)|Voidstone|(?:One|Two|Three|Four)Void/.test(r.name)) bad.add("PoE2 has no " + r.name);
  if (/Act(?:One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)(?![a-z])/.test(r.name)) act[G]++;
  if (r.name.length > 23 || g.blocked(r.name)) bad.add(r.name);
  seen[G].add(r.name);
}
if (!act[1] || !act[2]) bad.add("no acts");
console.log((bad.size ? "bad " + [...bad].slice(0, 10).join("; ") : "ok") + " | " + ["1", "2"].map(G => seen[G].size + ": " + [...seen[G]].slice(0, 16).join(" ")).join(" | "));
