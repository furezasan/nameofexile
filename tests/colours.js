// Every colour can be picked and shows; red, green and blue (Strength, Dexterity, Intelligence) stay apart. Jade brings its weapons and uniques
const g = require("./load.js"), bad = [], out = [];
const SHADES = { Red: "Red Crimson Scarlet Ruby Vermilion", Green: "Green Emerald Viridian Verdant Jade", Blue: "Blue Azure Sapphire Cobalt Cerulean" };
const make = (e, game, i, cls) => g.generate({ game, cls: cls || "any", tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: [] });
for (const c of "Red Green Blue Orange Yellow Pink Purple Black White Grey Brown Teal Silver Golden".split(" ")) {
  const e = g.entries.find(e => e.name === c && e.cat === "concept"), names = new Set();
  if (!e) { bad.push("no " + c); continue; }
  if (!g.search(c, "1", 3).includes(e) || !g.search(c, "2", 3).includes(e)) bad.push(c + " not found");
  let shown = 0, mixed = 0;
  for (let i = 0; i < 150; i++) {
    const r = make(e, i % 2 ? "1" : "2", i);
    if (!r) { bad.push(c + " no name"); break; }
    names.add(r.name); if (r.tells === e.id || r.parts.some(p => p.source && p.source.id === e.id)) shown++;      // or a phrase of the game about it: PrettyBlueEyes
    if (SHADES[c]) for (const o in SHADES) if (o !== c && r.parts.some(p => p.source && p.source.id === e.id && SHADES[o].split(" ").includes(p.word))) mixed++;
  }
  if (shown < 140 || names.size < 110 || mixed) bad.push(c + " shown " + shown + " different " + names.size + " mixed " + mixed);
  out.push(c + " " + shown);
}
for (const [cls, ok] of [["Strength", "Red"], ["Dexterity", "Green"], ["Intelligence", "Blue"]]) {
  const e = g.entries.find(e => e.name === cls);
  for (const game of ["1", "2"]) for (const x of g.around(e.id, game)) for (const o in SHADES) if (o !== ok) for (const w of [...x.hues, ...x.a]) if (SHADES[o].split(" ").includes(w)) bad.push(cls + " has " + w);
}
const words = (n, game) => new Set(g.around(g.entries.find(e => e.name === n).id, game).flatMap(x => [...x.n, ...x.a, ...x.hues]));
const j1 = words("Jade", "1"), j2 = words("Jade", "2");
for (const w of ["Hatchet", "Chopper", "Gryphon", "Eagle"]) if (!j1.has(w)) bad.push("Jade 1 without " + w);
for (const w of ["Club", "Talisman", "Tiara"]) if (!j2.has(w)) bad.push("Jade 2 without " + w);
// An item's own colour first, its attribute's still there but behind: a Jade Chopper is green, and red by Strength
const weigh = (n, game, o) => g.around(g.entries.find(e => e.name === n && ["base", "unique"].includes(e.cat)).id, game).filter(x => x.a.concat(x.hues).some(w => SHADES[o].split(" ").includes(w))).reduce((s, x) => s + x.weight, 0), scales = [];
for (const [n, game, own, far] of [["Jade Chopper", "1", "Green", "Red"], ["Jade Hatchet", "1", "Green", "Red"], ["Jade Club", "2", "Green", "Red"], ["The Gryphon", "1", "Green", "Red"], ["Scold's Bridle", "2", "Green", "Blue"], ["Bluetongue", game2("Bluetongue"), "Blue", null]]) {
  const a = weigh(n, game, own), b = far ? weigh(n, game, far) : 0;
  scales.push(n + " " + a.toFixed(2) + "/" + b.toFixed(2)); if (!a || (far && (!b || a < b * 1.5))) bad.push(n + " " + own + " " + a.toFixed(2) + " " + far + " " + b.toFixed(2));
}
// Strength and Intelligence: red and blue both, never purple, and a colour of its own in front
for (const [n, game, own] of [["Gilded Vestments", "2", "Golden"], ["Blacksteel Crest Shield", "2", "Obsidian"], ["Bronze Sceptre", "1", "Copper"], ["Aul's Uprising", "1", "Black"]]) {
  const l = g.around(g.entries.find(e => e.name === n && (e.game === "b" || e.game === game)).id, game), w = f => l.filter(x => x.a.some(f)).reduce((s, x) => s + x.weight, 0), all = l.flatMap(x => x.a), red = w(x => SHADES.Red.split(" ").includes(x)), blue = w(x => SHADES.Blue.split(" ").includes(x)), mine = w(x => x === own);
  scales.push(n + " " + own + " " + mine.toFixed(2) + " red " + red.toFixed(2) + " blue " + blue.toFixed(2));
  if (!red || !blue || mine < red * 1.5 || mine < blue * 1.5 || all.some(x => /^(?:Purple|Violet|Amethyst|Indigo)$/.test(x))) bad.push(scales[scales.length - 1]);
}
for (const [n, game] of [["Charred Shortsword", "2"]]) if (g.around(g.entries.find(e => e.name === n).id, game).some(x => x.kind === "tint")) bad.push(n + " taken for a colour");
function game2(n) { return g.entries.find(e => e.name === n).game === "1" ? "1" : "2"; }
console.log((bad.length ? "bad " : "ok ") + bad.join("; ") + " | " + out.join(", ") + " | " + scales.join(", ") + " | Jade: " + [...j1].slice(0, 30).join(" ") + " / " + [...j2].slice(0, 30).join(" "));
