// Names that say what the tie is: OlrothHoardedTriskelion, KeeperOfTheBarya, XyclucianToTrials, VaganAndVoriciAgainstTora. All five kinds come up, and what they say is what the graph says
const g = require("./load.js"), bad = [], KIND = /^mix-(said|known|road|between|idea)$/, tally = { said: 0, known: 0, road: 0, between: 0, idea: 0 }, ex = [], T0 = Date.now();
const of = (n, c) => g.entries.find(e => (e.name === n || e.name.startsWith(n + ",")) && (!c || e.cat === c) && !e.hidden), roll = (chips, game, i, more) => g.generate({ game, cls: "any", tone: ["epic", "mixed", "silly"][i % 3], chips, avoid: [], ...more });
const cats = ["god", "boss", "monster", "unique", "skill", "place", "quest", "concept"].map(c => g.entries.filter(e => e.cat === c && !e.hidden && !e.extra));
let n = 0, all = 0;
for (let i = 0; Date.now() - T0 < 22000 || [tally.road, tally.between].includes(0) && Date.now() - T0 < 60000; i++) {
  const l = cats[i % cats.length], e = l[Math.floor(Math.random() * l.length)], v = e.game === "b" ? String(1 + i % 2) : e.game, r = roll([e.id], v, i); if (!r) continue; all++;
  const k = KIND.exec(r.template); if (!k) continue; n++; tally[k[1]]++; if (ex.length < 14 && Math.random() < 0.1) ex.push(r.name);
  if (r.name.length > 23) bad.push("too long " + r.name);
  for (const p of r.parts) if (!r.name.includes(p.word)) bad.push(r.name + " has no " + p.word);
  if (!r.via || !r.via.length) { bad.push(r.name + " says no way"); continue; }
  const s = g.sayings(e.id, v), first = g.entries.find(x => x.id === r.via[0]);
  if (k[1] !== "road" && !s.groups.some(q => q.names.includes(first.name))) bad.push(r.name + ": " + e.name + " is not tied to " + first.name);
  if (k[1] !== "known" && k[1] !== "said" && !r.parts.some(p => p.source && p.source.id === e.id)) bad.push("no pick in " + r.name);
}
if (n / all < 0.04 || n / all > 0.3) bad.push(n + " of " + all + " say it");
// Two that share an idea is the rarest: animals have the most of those
{ const l = ["Owl", "Crab", "Panther", "Vulture"].map(n => of(n, "beast")).filter(Boolean); if (!l.length) bad.push("no animals to ask"); for (let i = 0; i < 6000 && !tally.idea; i++) { const e = l[i % l.length], r = roll([e.id], e.game === "b" ? "1" : e.game, i); if (r && r.template === "mix-idea") tally.idea++; } }
for (const k in tally) if (!tally[k]) bad.push("never " + k);
// The right way round
const hear = (chips, game, count) => { const l = []; for (let i = 0; i < count; i++) { const r = roll(chips, game, i); if (r && KIND.test(r.template)) l.push(r.name); } return l; };
const kitava = of("Kitava", "god"), utula = of("Utula"), pair = hear([kitava.id, utula.id], "1", 260);
if (pair.length < 12) bad.push("Kitava and Utula said " + pair.length + " of 260");
for (const w of pair) if (/KitavaServes|KitavaSworn|KitavaKnelt|KitavaInterns|UtulaCommands|UtulaUnderpays|UtulaSent/.test(w)) bad.push("wrong way round " + w);
// A key is dropped by who has it, and a face in town has no lair
if (!g.sayings(of("Balbala, the Traitor").id, "2").groups.some(q => q.side === "a" && /drops/.test(q.says) && q.names.includes("Balbala's Barya"))) bad.push("Balbala drops no key");
for (const x of hear([of("Zelina").id], "1", 200)) if (/Lair|Terror|Haunt/.test(x)) bad.push("Zelina: " + x);
for (const x of hear([of("Atziri's Step", "unique").id], "1", 200)) if (/AtziriWasOnce|BecameAtziri/.test(x)) bad.push(x);
// A class that was picked is still in the name
{ let k = 0; for (let i = 0; i < 160; i++) { const r = roll([of("Hillock").id], "1", i, { cls: "marauder" }); if (r && KIND.test(r.template)) k++; } if (k > 60) bad.push("a class gives way " + k + " of 160"); }
console.log((bad.length ? "bad " + bad.length + " " + [...new Set(bad)].slice(0, 10).join("; ") + " | " : "ok ") + n + " of " + all + " " + JSON.stringify(tally) + " | " + ex.join(" ") + " | " + pair.slice(0, 5).join(" "));
process.exit(bad.length ? 1 : 0);
