// A league is told by its name about half the time; otherwise by its people, places and what is in it, then by those they are tied to, the further away the rarer
const g = require("./load.js"), bad = [], out = [], N = 700;
for (const [n, folk] of [["Delirium", /^(?:Omniphobia|Kosis|Tangmazu)/], ["Breach", /^(?:Xoph|Tul|Esh|Uul-Netol|Chayula|Ailith|Vruun|Xesht|Zilquapa)/], ["Expedition", /^(?:Rog|Tujen|Gwennen|Dannig|Medved|Vorana|Olroth|Uhtred)/], ["Ritual", /Mists|Primalist|Nameless/]]) {
  const e = g.entries.find(x => x.name === n && x.cat === "league"), far = [0, 0, 0], lost = new Set(), dist = Object.fromEntries(["1", "2"].map(v => [v, new Map(g.heaps(e.id, v).flatMap(h => h.names.map(x => [x, h.d])))])); const met = new Set(["1", "2"].flatMap(v => g.heaps(e.id, v).filter(h => h.d <= 1 && /boss|god/.test(h.cat)).flatMap(h => h.names))); let own = 0, near = 0, all = 0, close = 0, off = 0;
  for (let i = 0; i < N; i++) {
    const r = g.generate({ game: e.game === "b" ? String(1 + i % 2) : e.game, cls: "any", tone: "mixed", chips: [e.id], avoid: [] }); if (!r) continue; all++;
    if (r.parts.some(p => p.source && p.source.id === e.id)) own++;
    if (r.parts.some(p => p.source && (folk.test(p.source.name) || met.has(p.source.name)))) near++;
    if (r.via) far[r.via.length - 1]++;
    if (r.via) for (const p of r.parts) if (p.source && p.source.cat !== "quote" && r.via.includes(p.source.id) && !g.trace(p.source.id, [e.id, ...r.via.filter(id => id !== p.source.id)], ["1", "2"].includes(e.game) ? e.game : String(1 + i % 2))) lost.add(p.source.name);
    // whatever stands beside the league's own name goes by the same ranking
    if (!r.via) for (const p of r.parts) if (p.source && p.source.id !== e.id && /^(?:boss|god|place|mechanic|monster|unique|currency|mechitem)$/.test(p.source.cat)) dist[e.game === "b" ? String(1 + i % 2) : e.game].get(p.source.name) < 4 ? close++ : off++;
    if (/Farmer(?:Deli|Expo|Simu)$/.test(r.name)) bad.push(r.name);
  }
  if (own > all * 0.72) bad.push(n + " says its own name in " + own + " of " + all);
  if (own < all * 0.15) bad.push(n + " says its own name in only " + own + " of " + all);
  if (near < all * 0.15) bad.push(n + " shows its people in only " + near + " of " + all);
  if (!far[1]) bad.push(n + " never reaches those tied to its own");
  if (off > close * 0.6) bad.push(n + " stands beside something far off " + off + " times, beside its own " + close);
  if (lost.size) bad.push(n + " does not explain " + [...lost].slice(0, 5).join(", "));
  if (far[2] > far[1] + 5) bad.push(n + ": two steps off comes more often than one");
  if (far[1] > far[0]) bad.push(n + ": those further off come more often than its own");
  out.push(n + " " + own + " own, " + near + " people, " + far[0] + " near and " + far[1] + " and " + far[2] + " tied, of " + all);
}
// The league's own first, then its bosses' drops, then who they are tied to; a shared theme last of all
for (const e of g.entries.filter(x => x.cat === "league" && !x.hidden)) for (const v of e.game === "b" ? ["1", "2"] : [e.game]) {
  const h = g.heaps(e.id, v), at = d => h.filter(x => x.d >= d && x.d < d + 1).reduce((n, x) => n + x.w, 0), all = h.reduce((n, x) => n + x.w, 0); if (!at(1)) continue;
  if (at(1) < all * 0.45) bad.push(e.name + " " + v + ": its own are only " + Math.round(at(1) / all * 100) + "%");
  for (const x of h) if (x.kind === "theme" && x.w > all * 0.06 || (x.kind === "mention" && h.some(y => y.kind === "drops" && y.d === x.d - 2 && y.w < x.w))) bad.push(e.name + " " + v + ": too much " + x.kind);
}
if (!g.heaps(g.entries.find(x => x.name === "Delirium" && x.cat === "league").id, "2").some(x => x.d === 2 && x.kind === "drops" && x.names.includes("Perfidy"))) bad.push("Perfidy is not a drop of Delirium");
// Everybody listed for a league is said to be met there
const ailith = g.entries.find(x => /^Ailith,/.test(x.name)), keepers = g.entries.find(x => x.name === "Keepers of the Flame" && x.cat === "league"), t = g.trace(ailith.id, [keepers.id], "1");
if (!t) bad.push("Ailith is not explained for Keepers of the Flame");
// A league with nothing in it, or whose people have lost their lines: a name in the graph that is not matched in the names does that
for (const e of g.entries.filter(x => x.cat === "league" && !x.hidden && !/^(?:Standard|Hardcore|Ruthless)$/.test(x.name))) for (const v of e.game === "b" ? ["1", "2"] : [e.game]) if (!g.heaps(e.id, v).some(h => h.d < 3)) bad.push(e.name + " " + v + " has nothing in it");
if (!g.heaps(g.entries.find(x => x.name === "Covens of Umbra").id, "1").some(h => h.cat === "quote" && h.names.length > 50)) bad.push("Covens of Umbra has lost Mora's lines");
// Every pick goes by the connections of the graph, and the rows under a name can say how: Perfidy, dropped by Kosis, appears in Delirium
for (const [who, cat, v, to] of [["Kitava", "god", "1", "Hinekora"], ["Count Geonor", "boss", "2", "Oriana, the Fractured"], ["The Shaper", "boss", "1", "Starforge"]]) { const e = g.entries.find(x => x.name.startsWith(who) && x.cat === cat && (x.game === "b" || x.game === v)), h = g.heaps(e.id, v).find(h => h.d <= 2 && h.names.includes(to)); if (!h) bad.push(who + " is not tied to " + to); }
{ const d = g.entries.find(x => x.name === "Delirium" && x.cat === "league"), p = g.entries.find(x => x.name === "Perfidy"), way = g.wayTo(p.id, [d.id], "2"); if (!way || way.length !== 3 || way.slice(1).some((to, i) => !g.trace(way[i], [to], "2"))) bad.push("no way from Perfidy to Delirium"); }
// Nearly every pick has something to stand beside, and a boss has places. A change to the ranking once left essences and runegrafts with nothing
{
  const alone = { all: [0, 0] };
  for (const cat of ["boss", "god", "unique", "skill", "currency", "notable", "place"]) { const l = g.entries.filter(x => x.cat === cat && !x.hidden), some = l.filter((x, i) => i % Math.ceil(l.length / 60) === 0); let none = 0; for (const x of some) if (!g.company(x.id, x.game === "b" ? "1" : x.game).length) none++; alone[cat] = Math.round(none / some.length * 100); }
  delete alone.all; for (const c in alone) if (alone[c] > (c === "currency" || c === "place" ? 40 : 15)) bad.push(alone[c] + "% of " + c + " picks have nothing beside them"); out.push("alone " + JSON.stringify(alone));
}
// Nobody twice in one league: K'Tash, Hateful in Death and K'Tash, the Hate Shepherd. Different fights with one person are fine
for (const row of require("node:fs").readFileSync(require("node:path").join(__dirname, "../tools/league-things.tsv"), "utf8").split(/\r?\n/)) {
  if (!row || row[0] === "#") continue;
  const [league, v, l] = row.split("\t"), e = g.entries.find(x => x.name === league && x.cat === "league"), seen = new Map();
  for (const h of g.heaps(e.id, v)) if (h.d <= 1 && /boss|god|monster/.test(h.cat)) for (const n of h.names) { const k = n.split(",")[0]; if (l.split("; ").includes(n) && k !== n && seen.has(k) && seen.get(k) !== n) bad.push(league + " has " + k + " twice: " + n + " and " + seen.get(k)); if (l.split("; ").includes(n)) seen.set(k, n); }
}
console.log((bad.length ? "bad " + bad.slice(0, 10).join("; ") + " | " : "ok ") + out.join("; "));
if (bad.length) process.exitCode = 1;
