// A unique's words: its name, its mods and its flavour text on equal footing, then the rest: what it is about, skills > base, kind of item, attributes, colours > who drops it
const g = require("./load.js"), ROWS = [["name", "about"], ["mods", "flavour", "skill"], ["base", "kind", "attribute", "colour"], ["other"]], bad = [], sum = {}, row = [0, 0, 0, 0], foot = { name: 0, mods: 0, flavour: 0 }; let both = 0;
const all = g.entries.filter(e => e.cat === "unique" && !e.hidden), t0 = g.clock(); let n = 0, tried = 0;
while (g.clock() - t0 < 20000 || n < 5000 && g.clock() - t0 < 70000) {
  const e = all[Math.floor(Math.random() * all.length)], game = e.game === "b" ? (Math.random() < 0.5 ? "1" : "2") : e.game, has = ["mods", "flavour"].every(c => g.around(e.id, game).some(x => x.cell === c)); tried++;
  for (let i = 0; i < 12; i++) {
    const r = g.generate({ game, cls: "any", tone: ["mixed", "epic"][i % 2], chips: [e.id], avoid: [] });
    if (!r) continue;
    const seen = new Set(/^told-(?:mod|trait)$/.test(r.template) ? ["mods"] : []);
    for (const p of r.parts) {
      if (p.kin || !p.source || p.source.id !== e.id) continue;
      const own = e.tokens.some(t => p.word.includes(t.w)) || e.full.includes(p.word), m = own ? null : g.around(e.id, game).filter(x => [x.n, x.a, x.who].some(l => l.includes(p.word))).sort((a, b) => b.weight - a.weight)[0], k = own ? "name" : m && m.cell;
      if (!k) continue;
      sum[k] = (sum[k] || 0) + 1; n++; row[ROWS.findIndex(l => l.includes(k))]++; seen.add(k);
    }
    if (has) { both++; for (const k in foot) if (seen.has(k)) foot[k]++; }
  }
}
const pc = row.map(x => Math.round(x / n * 100));
const share = Object.fromEntries(Object.entries(foot).map(([k, v]) => [k, Math.round(100 * v / both)])), feet = Object.values(share);
if (Math.min(...feet) < 24 || Math.max(...feet) > 1.45 * Math.min(...feet)) bad.push("not on equal footing");
if (pc[1] <= pc[2] || pc[2] < pc[3]) bad.push("rows out of order");
// Some kinds of word are one name in a thousand, or fewer. One not met by chance is looked for among the uniques that have such words
const holds = (e, k) => { const game = e.game === "b" ? "1" : String(e.game), l = g.around(e.id, game).filter(x => x.cell === k); return l.length && { e, game, l }; };
const met = k => { const l = all.map(e => holds(e, k)).filter(Boolean); for (let i = 0; i < 20000 && l.length; i++) { const { e, game, l: words } = l[i % l.length], r = g.generate({ game, cls: "any", tone: ["mixed", "epic"][i % 2], chips: [e.id], avoid: [] }); if (r && r.parts.some(p => !p.kin && p.source && p.source.id === e.id && !e.full.includes(p.word) && words.some(x => [x.n, x.a, x.who].some(w => w.includes(p.word))))) return true; } return false; };
for (const k of ROWS.flat()) if (!sum[k] && !met(k)) bad.push("never " + k);
const id = x => g.entries.find(e => e.name === x && e.cat === "unique").id, why = (u, w, v, want) => { const got = g.why(id(u), w, v); if (got !== want) bad.push(u + " " + w + ": " + got); };
why("Mageblood", "Walrus", "2", "cold resistance"); why("Mageblood", "Salamander", "2", "fire resistance"); why("Mageblood", "Bismuth", "2", "Legacy of Bismuth"); why("Mageblood", "Mageblood", "2", null); why("Mageblood", "Gilded", "2", "legacies"); why("Mageblood", "Girdle", "2", "belt");
why("Mageblood", "Veins", "2", "flavour text"); why("Headhunter", "Leather", "1", "Leather Belt"); why("Headhunter", "Trophy", "1", "stealing mods"); why("Starforge", "Shaper", "1", "The Shaper");
console.log((bad.length ? "FAILED" : "ok    ") + " uniques\n       " + tried + " uniques, of 100 names " + Object.entries(share).map(([k, v]) => k + " " + v).join(", ") + ", rows " + pc.join("/") + "%  (" + ROWS.flat().map(k => k + " " + ((sum[k] || 0) / n * 100).toFixed(1)).join(", ") + ")" + (bad.length ? "\n       " + bad.join(", ") : ""));
if (bad.length) process.exitCode = 1;
