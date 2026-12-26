// Three must-includes: all of them show, also beside a class, in many shapes; and pairs still always show both
const g = require("./load.js"), P = l => l[Math.floor(Math.random() * l.length)], bad = [], out = [];
const K = ["unique", "skill", "support", "notable", "keystone", "concept", "ailment", "boss", "god", "base", "currency", "card", "place", "mechanic", "monster", "beast"], by = Object.fromEntries(K.map(k => [k, g.entries.filter(e => e.cat === k)]));
const CLS = { 1: [["witch", "necromancer"], ["marauder", "juggernaut"], ["shadow", "assassin"]], 2: [["huntress", "ritualist"], ["witch", "infernalist"], ["monk", "invoker"]] };
for (const [picks, cls, least] of [[3, 0, 0.84], [3, 1, 0.68], [2, 1, 0.985], [2, 0, 0.985]]) {
  let n = 0, full = 0; const shape = {}, T = g.clock();
  while (g.clock() - T < 9000 || (picks === 2 && n < 1600 && g.clock() - T < 40000)) {      // a busy computer rolls fewer: too few to tell 98 from 99%
    const v = P(["1", "2"]), es = [], c = cls ? P(CLS[v]) : ["any"];
    while (es.length < picks) { const e = P(by[P(K)]); if ((e.game === "b" || e.game === v) && !es.some(x => x.cat === e.cat)) es.push(e); }
    for (let i = 0; i < 4; i++) {
      const r = g.generate({ game: v, cls: c[0], asc: c[1], tone: ["epic", "mixed"][i % 2], chips: es.map(e => e.id), avoid: [] });
      if (!r) { bad.push("no name for " + es.map(e => e.name).join(" + ")); continue; }
      n++; if (es.every(e => r.parts.some(p => p.source && p.source.id === e.id))) full++;
      if (r.name.length > 23) bad.push("too long " + r.name);
      if (r.template === "mix-knit") for (const p of r.parts) if (!r.name.includes(p.word)) bad.push(p.word + " not in " + r.name);
      shape[r.template] = (shape[r.template] || 0) + 1;
    }
  }
  out.push(`${picks} picks${cls ? " and a class" : ""} ${Math.round(100 * full / n)}% of ${n}`);
  if (full / n < least) bad.push(`${picks} picks${cls ? " and a class" : ""}: all show in only ${(100 * full / n).toFixed(1)}%`);
}
// What each kind of mix is for: linked picks say how, shared words run together, things do what they do, one thing after another. No short forms in Epic, and no one name all the time
const find = n => g.entries.find(e => e.name === n && !["quote", "mechitem", "socket"].includes(e.cat));
const roll = (names, tone, ms, more) => { const ids = names.map(n => find(n).id), l = [], T = g.clock(); while (g.clock() - T < ms) { const r = g.generate({ game: "1", cls: "any", tone, chips: ids, avoid: [], ...more }); if (r) l.push(r); } return l; };
const some = (what, l, ok, least) => { const n = l.filter(ok).length; if (n / l.length < least) bad.push(`${what} only ${n} of ${l.length}`); };
g.ofNames(4);      // the same few picks: many names, to tell a share of 5% from chance
const mirror = roll(["Chaos Orb", "Cyclone"], "epic", 2500), rage = roll(["Blood Rage", "Rage Vortex"], "mixed", 2500), sirus = roll(["Sirus, Awakener of Worlds", "Crown of the Inward Eye"], "mixed", 2500);
some("links", sirus, r => r.template === "mix-tied", 0.05); some("shared words", rage, r => r.template === "mix-shared", 0.02);
some("own verbs", mirror, r => /Reroll|Spun|Spin/.test(r.name), 0.01); some("one after another", mirror, r => /Then|SoI/.test(r.name), 0.005); some("two-gap lines", mirror, r => r.template === "told-lines", 0.004);
if (rage.filter(r => r.name === "BloodRageVortex").length / rage.length > 0.15) bad.push("BloodRageVortex all the time");
const shorts = r => r.template === "mix-knit" && r.parts.some(p => /^(?:CI|HH)$/.test(p.word)), trio = ["Chaos Inoculation", "Headhunter", "Freeze"];
some("short forms", roll(trio, "mixed", 2500), shorts, 0.005);
for (const r of roll(trio, "epic", 2500)) if (shorts(r)) bad.push("short form in Epic " + r.name);
console.log((bad.length ? "bad " : "ok ") + out.join(", ") + " " + [...new Set(bad)].slice(0, 8).join("; "));
