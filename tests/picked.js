// Game data is remade: a picked line, item, boss, place or skill does not come back word for word. Only words you typed yourself stay as they are
const g = require("./load.js"), bad = [], rnd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(Math.floor(Math.random() * 2147483645) + 1), flat = s => s.replace(/[^A-Za-z]/g, "").toLowerCase(), out = {};
for (const cat of [...new Set(g.entries.map(e => e.cat))].filter(c => !["own", "meta", "build"].includes(c))) {
  const l = g.entries.filter(e => e.cat === cat && / /.test(e.name) && e.full.length > 7 && e.full.length < 24), quote = cat === "quote"; if (l.length < 2) continue;
  let n = 0, same = 0; const roll = times => { for (let i = 0; i < times; i++) { const e = l[Math.floor(rnd() * l.length)]; for (let j = 0; j < 12; j++) { const r = g.generate({ game: e.game === "b" ? "2" : e.game, cls: "any", tone: ["epic", "mixed", "silly"][j % 3], chips: [e.id], avoid: [] }); if (r) { n++; if (flat(r.name) === flat(e.name)) same++; } } } };
  // About one in a hundred comes back whole, as it should now and then. Two in 120 is still chance, so look at 600 more before calling it a habit
  roll(quote ? 60 : 10); if (same > n * 0.01) roll(quote ? 180 : 50);      // a few lines can only come back whole: one of them is 11 in a row
  out[cat] = same; if (same > n * 0.02) bad.push(cat + " copied " + same + " of " + n);
}
// Several picks share one line or name, and all of them show; PoE1's classes have their own lines; without a class the pick is seldom set beside just anybody
const together = {}, id = n => (g.entries.find(e => e.name === n && e.cat !== "mtx" && (e.cat !== "quote" || / /.test(n))) || {}).id;
for (const [v, ...ns] of [["1", "Kaom's Heart", "Mana"], ["2", "Kitava", "Cyclone"], ["1", "You'll need luck for that", "Kitava"], ["1", "Sirus, Awakener of Worlds", "Fire", "Mageblood"]]) {
  const ids = ns.map(id); if (ids.some(x => !x)) { bad.push("no " + ns); continue; }
  let k = 0; for (let i = 0; i < 250 || (ns.length > 2 && !k && i < 1500); i++) { const r = g.generate({ game: v, cls: "any", tone: "mixed", chips: ids, avoid: [] }); if (!r || !/^told-(?:together|picked)$/.test(r.template)) continue; k++; if (!ids.every(x => r.parts.some(p => p.source && p.source.id === x))) bad.push(r.name + " leaves out one of " + ns); }
  // three at once is about 2 in 250, so 250 rolls miss it now and then
  together[ns.join("+")] = k; if (k < (ns.length > 2 ? 1 : 3)) bad.push(ns + " together " + k);
}
for (const c of ["Marauder", "Duelist", "Ranger", "Shadow", "Witch", "Templar", "Scion"]) { const n = g.entries.filter(e => e.cat === "quote" && e.game !== "2" && (e.desc || "").split(", ").includes(c + " line")).length; if (n < 40) bad.push(c + " says " + n); }
let joined = 0; for (let i = 0; i < 300; i++) { const r = g.generate({ game: "2", cls: "any", tone: "mixed", chips: [id("You'll need luck for that")], avoid: [] }); if (r && r.template === "told-asc") joined++; } if (joined > 36) bad.push("joined " + joined + " of 300");
// Broken names found by reading a thousand of them: a word that is no thing standing as one, a line with nothing of the pick left, a joiner in every seventh name
{ const NOT = /^(?:Within|Beyond|Into|Never|Less|While|Broad|Cruel|Ruthless|Frigid|Hinder|Acute|Bleak|Costly|Think|Seek|Short|Darkest)$/; let n = 0, asc = 0, odd = [];
  const some = ["Cyclone", "Kaom\u0027s Heart", "Kitava", "Fire"].map(id).filter(Boolean);
  for (const [v, cls] of [["1", "marauder"], ["2", "witch"]]) for (const x of some) for (let i = 0; i < 90; i++) { const r = g.generate({ game: v, cls, tone: "mixed", chips: [x], avoid: [] }); if (!r) continue; n++; if (r.template === "told-asc") { asc++; for (const p of r.parts) if (NOT.test(p.word)) odd.push(r.name); } }
  if (odd.length) bad.push("not things: " + odd.slice(0, 5)); if (asc / n > 0.16) bad.push("class joiners " + asc + " of " + n);
  const walker = id("The Gravewalker"); if (walker) for (let i = 0; i < 150; i++) { const r = g.generate({ game: "1", cls: "any", tone: "mixed", chips: [walker], avoid: [] }); if (r && r.template === "told-picked" && !/Gravewalker/.test(r.name)) { bad.push(r.name + " has nothing of The Gravewalker"); break; } } }
// A class shows beside a quote and another pick too (it never did), and the names vary
for (const [v, cls, ...ns] of [["1", "witch", "You\u0027ll need luck for that", "Kitava"], ["2", "warrior", "Embrace the darkness", "Mana"]]) {
  const ids = ns.map(id), seen = new Set(); let n = 0, shows = 0;
  for (let i = 0; i < 150; i++) { const r = g.generate({ game: v, cls, tone: "mixed", chips: ids, avoid: [] }); if (!r) continue; n++; seen.add(r.name); if (r.parts.some(p => p.source && !ids.includes(p.source.id))) shows++; }
  if (shows / n < 0.8 || seen.size / n < 0.6) bad.push(cls + " beside " + ns + ": shows in " + shows + ", " + seen.size + " different of " + n);
}
const kept = {};
for (const q of ["You'll need luck for that", "Still sane exile", "Embrace the darkness", "You're out of mana"]) {
  const e = g.entries.find(e => e.cat === "quote" && e.name.toLowerCase() === q.toLowerCase()); if (!e) { bad.push("no line " + q); continue; }
  let whole = 0, made = 0; const seen = new Set();
  for (let i = 0; i < 300; i++) { const r = g.generate({ game: e.game === "b" ? "2" : e.game, cls: "any", tone: "mixed", chips: [e.id], avoid: [] }); if (!r) continue; if (flat(r.name) === flat(e.name)) whole++; if (r.template === "told-picked") { made++; seen.add(r.name); if (!r.parts.some(p => p.source && p.source.id === e.id)) bad.push("uncredited " + r.name); } }
  kept[q] = [whole, made, seen.size]; if (whole > 6) bad.push(q + " whole " + whole); if (made < 60 || seen.size < 30) bad.push(q + " remade " + made + ", different " + seen.size);
}
console.log((bad.length ? "bad " : "ok ") + "copied " + JSON.stringify(out) + " together " + JSON.stringify(together) + " joined " + joined + " whole/remade/different " + JSON.stringify(kept) + " " + bad.slice(0, 8).join("; "));
