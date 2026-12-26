// Quests: all of them can be picked, their names come remixed (word for word only now and then), and the shape of a quest's name takes other picks: DeathToKitava, NoLoveForOldDivs
const g = require("./load.js"), bad = new Set(), P = l => l[Math.floor(Math.random() * l.length)], quests = g.entries.filter(e => e.cat === "quest"), bare = s => s.replace(/^The /, "").replace(/[^A-Za-z]/g, "").toLowerCase();
g.ofNames(4);      // rare: it takes many names to meet one
if (quests.length < 130) bad.add("only " + quests.length + " quests");
for (const e of quests) if (!g.search(e.name, e.game === "2" ? "2" : "1", 12).includes(e)) bad.add("search does not find " + e.name);
for (const n of ["Dear Veronica", "The Rat Eater", "Blood in the Water"]) if (g.entries.some(e => e.name === n && e.cat !== "quest")) bad.add(n + " is a quest");
let n = 0, same = 0; const T = g.clock(), seen = new Set();
while (g.clock() - T < 14000) {
  const e = P(quests), r = g.generate({ game: e.game === "2" ? "2" : "1", cls: P(["any", "any", "witch"]), asc: null, tone: P(["epic", "mixed", "silly"]), chips: [e.id], avoid: [] }); if (!r) { bad.add("nothing for " + e.name); continue; }
  n++; if (bare(r.name) === bare(e.name)) same++; if (r.name.length > 23 || g.blocked(r.name)) bad.add(r.name);
}
if (same / n > 0.02) bad.add("word for word " + (same / n * 100).toFixed(1) + "%");
for (const [name, cat, game, re] of [["Kitava", "boss", "1", /^(?:DeathTo|InMemoryOf|InServiceTo|Dear)Kitava$/], ["Divine Orb", "currency", "1", /^(?:NoLoveForOld|DealWithThe|AMillion|WebOf|BreakingSome)Divs$/], ["No Love for Old Ghosts", "quest", "1", /^NoLoveForOld(?!Ghosts)/]]) {
  const e = g.entries.find(e => (e.name === name || e.name.startsWith(name + ",")) && (e.cat === cat || e.cat === "god")), t = g.clock(); let ok = false; if (!e) { bad.add("no " + name); continue; }
  while (!ok && g.clock() - t < 15000) { const r = g.generate({ game, cls: "any", asc: null, tone: P(["mixed", "silly"]), chips: [e.id], avoid: [] }); ok = !!r && re.test(r.name); if (ok) seen.add(r.name); }
  if (!ok) bad.add("never " + re.source);
}
for (let i = 0; i < 1500; i++) { const r = g.generate({ game: "2", cls: "any", asc: null, tone: "epic", chips: [], avoid: [] }); if (r && /^(?:Dear|DealWithThe|BreakingSome|ASwigOf)[A-Z]/.test(r.name) && r.template === "quest") bad.add("Epic " + r.name); }
console.log((bad.size ? "bad " + [...bad].slice(0, 10).join("; ") : "ok") + " | " + quests.length + " quests, word for word " + same + " of " + n + " | " + [...seen].join(" "));
if (bad.size) process.exitCode = 1;
