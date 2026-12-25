// How a word is cut when two run into one: by data/cuts.txt first (Guardspark, Necrobone), by rule only where that has nothing. And "Words It Uses" on the graph says what the generator does
const { join } = require("node:path"), g = require("./load.js"), bad = [], cut = (a, b) => (g.blendWords(a, b) || { w: null }).w, T = Date.now();
for (const [a, b, want] of [["Guardian", "Spark", "Guardspark"], ["Guardian", "Glade", "Guarglade"], ["Deadeye", "Storm", "Deadstorm"], ["Necromancer", "Bone", "Necrobone"], ["Assassin", "Flame", "Assasflame"], ["Haunted", "Storm", "Hauntstorm"], ["Crowned", "Light", "Crownlight"], ["Skeletal", "Inferno", "Skelferno", "Skelinferno"]].map(([a, b, ...l]) => [a, b, l])) { const got = new Set(Array.from({ length: 60 }, () => cut(a, b))); if (want.some(w => !got.has(w)) || got.size > Math.max(2, want.length)) bad.push(a + " and " + b + " give " + [...got]); }
// Every front of a listed word is one the list has
const L = new Map(window.NOE_CUTS.map(([w, , ...forms]) => [w, forms])), ENDS = "Spark Blade Glade Storm Light Karst Bone Grave Wind Oath Arrow Thorn Inferno Tempest Shadow Dread".split(" ");
for (const [w, forms] of L) { if (forms.some(f => !w.startsWith(f) || f.length < 3)) bad.push(w + " is not cut to " + forms); for (const o of ENDS) { const m = g.blendWords(w, o); if (m && m.a !== w && !forms.includes(m.a)) bad.push(w + " cut to " + m.a); } }
// In names: a Guardian, in every tone, and nothing of the players' own in Epic
const today = new Map(window.NOE_CUTS.filter(r => r[1]).map(([w, , ...f]) => [w, f])), n = {}; let all = 0;
for (let i = 0; Date.now() - T < 24000; i++) {
  const r = g.generate({ game: "1", cls: "templar", asc: "Guardian", tone: ["epic", "mixed", "silly"][i % 3], chips: [], avoid: [] }); if (!r) continue; all++;
  if (r.template !== "blend") continue;
  for (const p of r.parts) { if (!p.whole) continue; if (p.whole === "Guardian" && p.whole.startsWith(p.word)) n[p.word] = (n[p.word] || 0) + 1; if (i % 3 === 0 && p.word !== p.whole && today.has(p.whole) && today.get(p.whole).includes(p.word) && p.word.length < 5 && /^(?:Merc|Sorc|Simu|Deli|Demo)$/.test(p.word)) bad.push("in Epic: " + r.name); }
}
if (!n.Guard || (n.Guar || 0) > n.Guard) bad.push("Guardian is cut to " + JSON.stringify(n)); for (const k in n) if (!/^Guard?$/.test(k)) bad.push("Guardian cut to " + k);
if (!g.search("guard", "1", 6).some(e => e.name === "Guardian")) bad.push("guard doesn't find Guardian");
// The page and the generator
global.window = window; for (const f of ["graph/data.js", "graph/rest.js", "graph/used.js"]) require(join(__dirname, "..", f));
const D = window.NOE_GRAPH, U = window.NOE_USED, page = (name, cat) => D.nodes.findIndex(x => x[0] === name && D.cats[x[1]][3] === cat), row = k => U.rows.indexOf(k);
const shown = (i, v) => { const o = {}; for (const s of (U.of[i] || "").split("|").filter(Boolean)) { const at = s.indexOf(":"); if (s.slice(0, at) && s.slice(0, at) !== v) continue; for (const x of s.slice(at + 1).split(" ")) { const k = U.rows[parseInt(x[0], 36)]; (o[k] ||= []).push(...U.lists[parseInt(x.slice(1), 36)].split(" ")); } } return o; };
let same = 0; const flat = l => [...new Set(l)].sort().join();
for (const e of g.entries.filter(e => /^(?:class|unique|skill|monster|keystone)$/.test(e.cat) && !e.hidden).sort(() => Math.random() - 0.5).slice(0, 500)) {
  const i = page(e.name, e.cat), v = e.game === "b" ? "1" : e.game; if (i < 0 || g.entries.filter(x => x.name === e.name && x.cat === e.cat).length > 1) continue;
  const w = g.usedWords(e.id, v), o = shown(i, v); same++;
  for (const k of ["own", "short", "cut", "rule", "joke", "jokes"]) if (flat(w[k]) !== flat(o[k] || [])) bad.push(e.name + " " + k + ": the page has " + (o[k] || "nothing") + ", the generator " + w[k] + " (node tools/build-used.mjs)");
  const mine = flat(w.groups.flatMap(x => x[1])), theirs = flat(Object.entries(o).filter(([k]) => row(k) > 5).flatMap(x => x[1])); if (mine !== theirs) bad.push(e.name + ": other words on the page (node tools/build-used.mjs)");
}
if (same < 200) bad.push("only " + same + " pages compared");
{ const o = shown(page("Guardian", "class"), "1"); if (!(o.cut || []).includes("Guard") || !(o.joke || []).includes("Gourdian") || !Object.values(o).flat().includes("Relic")) bad.push("Guardian's page: " + JSON.stringify(o).slice(0, 200)); }
console.log((bad.length ? "bad " + bad.length + " " + [...new Set(bad)].slice(0, 12).join("; ") + " | " : "ok ") + all + " names, Guardian " + JSON.stringify(n) + ", " + same + " pages the same, " + L.size + " words listed");
process.exit(bad.length ? 1 : 0);
