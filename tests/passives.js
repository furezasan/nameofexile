// The class's words follow the table: name, looks, lore > ascendancy passives, gear, skills > tree, attributes, colours, defences > supports, the rest.
const g = require("./load.js"), short = g.ownWord("Bo").id, id = (n, c) => g.entries.find(e => e.name === n && e.cat === c).id, mb = id("Mageblood", "unique");
const ROWS = [["name", "look", "lore"], ["ascendancy", "gear", "skill"], ["tree", "attribute", "colour", "defence"], ["support", "other"]], bad = [], out = [], total = {}, seen = new Set();
const SETS = [["2", "druid", "Shaman", [short, mb], 8], ["2", "druid", "Oracle", [short, mb], 5], ["2", "huntress", "Ritualist", [short, id("Ignite", "ailment")], 4], ["1", "duelist", "Gladiator", [id("Cyclone", "skill")], 4], ["1", "witch", "Necromancer", [id("Headhunter", "unique")], 4]];
for (const [game, cls, asc, chips, secs] of SETS) {
  const c = {}; let sum = 0, n = 0, whole = 0; const t0 = Date.now();
  while (Date.now() - t0 < secs * 1000 || n < 700 && Date.now() - t0 < 45000) {      // enough names to count, however busy the computer is
    const r = g.generate({ game, cls, asc, chips, tone: "mixed", avoid: [] });
    if (!r || r.template === "mix-company" || r.via) continue;      // there the pick meets its own ties: the supports that fit it are not the class talking
    n++;
    for (const p of r.parts) {
      if (!p.source || chips.includes(p.source.id)) continue;
      const k = g.cell(p, cls, game, asc) || (p.source.cat === "class" ? "look" : null);
      if (k) { c[k] = (c[k] || 0) + 1; sum++; if (asc === "Shaman") seen.add(p.source.name); if (/[a-z][A-Z]/.test(p.word)) whole++; }
    }
  }
  const row = ROWS.map(l => Math.round(l.reduce((s, k) => s + (c[k] || 0), 0) / sum * 100));
  out.push(asc + " rows " + row.join("/") + "%  (" + ROWS.flat().map(k => k + " " + Math.round((c[k] || 0) / sum * 100)).join(", ") + ")");
  for (const k of ROWS.flat()) total[k] = (total[k] || 0) + (c[k] || 0) / sum / SETS.length * 100;
  if (row[0] < row[1] || row[1] < row[2] || row[2] < row[3]) bad.push(asc + " rows out of order");
  if ((c.colour || 0) / sum > 0.06) bad.push(asc + " too many colours");
}
for (const k of ROWS.flat()) if (total[k] < 0.4) bad.push("hardly any " + k);
// about one roll in 700 for the rarest: keep on until all three were there, 40 s at most
const WANTED = ["Ancestral Bond", "Pain Attunement", "Bringer of the Apocalypse"], t1 = Date.now();
while (Date.now() - t1 < 40000 && !WANTED.every(w => seen.has(w))) for (const p of (g.generate({ game: "2", cls: "druid", asc: "Shaman", chips: SETS[0][3], tone: "mixed", avoid: [] }) || { parts: [] }).parts) if (p.source) seen.add(p.source.name);
for (const w of WANTED) if (!seen.has(w)) bad.push("never " + w);
console.log((bad.length ? "FAILED" : "ok    ") + " passives\n       " + out.join("\n       ") + (bad.length ? "\n       " + bad.join(", ") : ""));
if (bad.length) process.exitCode = 1;
