// The Vaal outcome that turns a related word into another: own, locked and named words stay, one word changes, and it can be done again. "bad 0" passes
const g = require("./load.js"), f = n => g.entries.find(e => e.name === n && !["meta", "build"].includes(e.cat)), pal = g.ownWord("Pal").id, T0 = Date.now();
const SETS = [[["Mageblood"], "2", "druid", "Oracle"], [["Headhunter"], "1", "any"], [["Kitava", "Cyclone"], "1", "marauder", "Berserker"], [["Elevore", "Fire"], "2", "any"]];
let bad = 0, n = 0, kin = 0, twice = 0, all = 0, ops = {}; const ex = [];
for (let i = 0; Date.now() - T0 < 20000 && n < 4000; i++) {
  const [ns, game, cls, asc] = SETS[i % SETS.length], chips = [pal].concat(ns.map(x => f(x).id)), o = { game, cls, asc, tone: "mixed", chips, avoid: [] }, r = g.generate(o);
  if (!r) continue;
  n++;
  const s = g.segments(r, []).filter(x => !x.plain), lock = i % 2 && s.length > 1 ? [{ w: s[0].w, id: s[0].id }] : [], v = g.vaal(r.name, { ...o, from: r, locks: lock });
  if (!v) { if (!lock.length) bad++; continue; }
  if (!lock.length) { all++; const k = v.notes[0] === "nothing happened" ? "nothing" : (v.last && v.last.ops[0]) || "?"; ops[k] = (ops[k] || 0) + 1; }
  if (!v.last || v.last.ops[0] !== "kin") continue;
  kin++;
  if (ex.length < 16) ex.push(r.name + ">" + v.name);
  const why = !v.corrupted ? "not red" : v.name === r.name || v.name.length > 23 ? "length or same" : r.name.includes("Pal") && !v.name.includes("Pal") ? "own word gone" : lock.length && !v.name.includes(lock[0].w) ? "lock gone" : null;
  if (why) { bad++; console.log("bad swap", why, r.name, v.name); }
  for (let k = 0; k < 6; k++) { const q = g.vaal(v.name, { ...o, from: v, locks: [], skip: ["reroll"] }); if (q && q.last && q.last.ops[0] === "kin" && q.notes[0] !== "nothing happened") { twice++; if (r.name.includes("Pal") && !q.name.includes("Pal")) { bad++; console.log("bad second", v.name, q.name); } } }
}
if (!kin || !twice) bad++;
console.log("bad " + bad, "swaps", kin, "again", twice, "of", n, JSON.stringify(ops)); console.log(ex.join(" "));
