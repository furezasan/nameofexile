// Short forms from games at large (Resto, Pally, Nade): now and then in Mixed and Silly, never in Epic, never in a word of your own, and the list still says the whole word
const g = require("./load.js"), S = window.NOE_THEMES ? window.NOE_THEMES.SLANG : THEMES.SLANG, bad = new Set(), P = l => l[Math.floor(Math.random() * l.length)], T = Date.now(), seen = new Set(), n = { epic: 0, mixed: 0, silly: 0 }, used = { epic: 0, mixed: 0, silly: 0 };
const picks = S.map(([w]) => [w, g.entries.filter(e => e.cat !== "quote" && !e.hidden && e.tokens.some(t => t.w === w))]);
for (const [w, l] of picks) if (!l.length) bad.add("nothing in the game goes by " + w);
for (const [w, s] of S) if (!/^[A-Z][a-z]+$/.test(w) || !/^[A-Z][a-z]+$/.test(s) || g.blocked(s)) bad.add("odd row " + w + " " + s);
while (Date.now() - T < 25000) {
  const e = P(P(picks)[1] || []), tone = P(["epic", "mixed", "silly"]); if (!e) continue;
  const own = Math.random() < 0.1 ? g.ownWord && g.ownWord("Restoration") : null, r = g.generate({ game: e.game === "1" ? "1" : "2", cls: "any", asc: null, tone, chips: [own ? own.id || own : e.id], avoid: [] });
  if (!r) continue;
  n[tone]++;
  const p = (r.parts || []).find(p => p.whole && S.some(([a, b]) => a === p.whole && b === p.word) && new RegExp(p.word + "s?(?![a-z])").test(r.name) && !/^(?:fore|fused|combo|melt)/.test(r.template));
  if (own && /Resto(?!ration)/.test(r.name)) bad.add("own word cut: " + r.name);
  if (!p) continue;
  used[tone]++; seen.add(r.name);
  if (!r.name.includes(p.word) || r.name.length > 23) bad.add(r.name);
}
if (used.epic) bad.add(used.epic + " in Epic");
if (seen.size < 20) bad.add("only " + seen.size + " to judge by");
for (const [q, w] of [["resto", "Restor"], ["pally", "Paladin"], ["nade", "Grenade"], ["xbow", "Crossbow"], ["shammy", "Shaman"]]) if (!g.search(q, "2").slice(0, 8).some(e => e.name.includes(w)) && !g.search(q, "1").slice(0, 8).some(e => e.name.includes(w))) bad.add("search " + q);
const pc = t => Math.round(used[t] / n[t] * 100) + "%";
console.log((bad.size ? "bad " + [...bad].slice(0, 12).join("; ") : "ok") + " | mixed " + pc("mixed") + " silly " + pc("silly") + " | " + [...seen].sort(() => Math.random() - 0.5).slice(0, 45).join(" "));
// Rite of Restoration by its short form: RiteResto, Restorite, and with a class in front
{
  const rite = g.entries.find(e => e.name === "Rite of Restoration"), miss = [];
  for (const cls of ["any", "druid"]) {
    const got = new Set(), t = Date.now(); let epic = 0;
    while (Date.now() - t < 14000 && !(got.has("side") && got.has("run"))) {
      const r = g.generate({ game: "2", cls, asc: null, tone: P(["mixed", "silly"]), chips: [rite.id], avoid: [] });
      if (r && /RiteResto(?!r)/.test(r.name)) got.add("side"); if (r && /Restorite/.test(r.name)) got.add("run");
    }
    for (const w of ["side", "run"]) if (!got.has(w)) miss.push(cls + " " + w);
  }
  if (miss.length) console.log("bad never made: " + miss.join(", ")); else console.log("ok RiteResto and Restorite | mixed " + pc("mixed") + " silly " + pc("silly") + (bad.size ? " bad" : ""));
}
