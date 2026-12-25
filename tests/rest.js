// The rest of a line with somebody else in it: DominusCantHideFromMe, PietyWithFury, DefendIzaro. What it takes is really in the line it credits
const g = require("./load.js"), bad = [], t0 = Date.now(), flat = s => s.toLowerCase().replace(/[^a-z]/g, ""), kinds = { tail: 0, can: 0, is: 0, call: 0 }, seen = new Set();
const picks = ["Dominus", "Cyclone", "Mageblood"].map(n => g.entries.find(e => e.name === n).id);
let n = 0, hits = 0, picked = 0;
while (Date.now() - t0 < 24000 || (seen.size < 20 || !picked || Object.values(kinds).includes(0)) && Date.now() - t0 < 70000) {      // longer on a busy computer
  const pick = n % 2 ? picks[(n >> 1) % 3] : null, r = g.generate({ game: String(1 + (n >> 1) % 2), cls: ["any", "witch"][(n >> 2) % 2], tone: ["mixed", "epic", "silly"][n % 3], chips: pick ? [pick] : [], avoid: [] });
  n++;
  if (!r || r.template !== "told-rest") continue;
  hits++; seen.add(r.name); if (pick) picked++;
  const said = r.parts.filter(p => p.source && p.source.cat === "quote");
  if (!said.length) bad.push(r.name + " credits no line");
  for (const p of said) if (!said.some(x => flat(x.source.name).includes(flat(x.word.replace(/The$/, ""))))) bad.push(r.name + " credits " + p.source.name);
  if (pick && r.tells !== pick && !r.parts.some(p => p.source && p.source.id === pick)) bad.push("no pick in " + r.name);
  if (r.name.length > 23 || /(?:AtATime|ForAMoment|IsAll|The)$/.test(r.name)) bad.push(r.name);
  const w = said.length ? said[said.length - 1].word : "";
  kinds[/^(?:Will|Shall|Must|Can|Cant|Cannot|Wont|Never)[A-Z]/.test(w) ? "can" : /^(?:Is|Was|Has)[A-Z]/.test(w) ? "is" : r.name.startsWith(said.length ? said[0].word : " ") ? "call" : "tail"]++;
}
for (const k in kinds) if (!kinds[k]) bad.push("never " + k);
if (seen.size < 20) bad.push("only " + seen.size);
if (!picked) bad.push("none with a pick");
console.log(n, "rest", hits, "different", seen.size, "with a pick", picked, JSON.stringify(kinds), "bad", bad.length, [...new Set(bad)].slice(0, 8).join("; "), "|", [...seen].slice(0, 12).join(" "));
process.exit(bad.length ? 1 : 0);
