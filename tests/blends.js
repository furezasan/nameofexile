// Two words run into one, SkeletalInferno -> Skelferno: often enough, still readable, with the picks in it and both words in the list
const g = require("./load.js"), id = (n, c) => g.entries.find(e => e.name === n && e.cat === c).id, bad = [], out = [], fused = (a, b) => (g.blendWords(a, b) || { w: null }).w;
for (const [a, b, want] of [["Skeletal", "Inferno", "Skelferno"], ["Storm", "Armageddon", "Stormageddon"], ["Curse", "Mageblood", "Curseblood"], ["Necrotic", "Venom", "Necrovenom"], ["Fire", "Ice", null]]) if (fused(a, b) !== want && !(["Skelferno", "Skelinferno"].includes(want) && ["Skelferno", "Skelinferno"].includes(fused(a, b)))) bad.push(a + b + " gives " + fused(a, b));
for (const [a, b, want] of [["Proto", "Delirium", "Protolirium"], ["Cyber", "Harvest", null]]) { const w = (g.blendWords(a, b, true) || { w: null }).w; if (w !== want) bad.push(a + " before " + b + " gives " + w); }
// A doubled letter is one before a consonant, a word of two words comes apart where they meet, and nothing is said twice
for (const [a, b, want] of [["Runner", "Breath", "Runbreath"], ["Barrier", "Blood", "Barblood"], ["Raven", "Ashwalker", "Ravenwalker"], ["Bone", "Gemcutter", "Bonecutter"], ["Corpserot", "Bone", "Corpsebone"], ["Icebinder", "Grave", "Icegrave"], ["Bone", "Corpserot", null]]) if (fused(a, b) !== want) bad.push(a + b + " gives " + fused(a, b));
{ const cospri = g.entries.find(e => e.name === "Foulborn Cospri's Will"), yaota = g.entries.find(e => e.name.startsWith("Yaota,")); if (!cospri || !yaota) bad.push("no Foulborn Cospri's Will or no Yaota to try");
  for (const e of [cospri, yaota]) for (let i = 0; e && i < 150; i++) { const r = g.generate({ game: e.game === "2" ? "2" : "1", cls: "any", chips: [e.id], avoid: [], tone: "mixed", size: "short" }); if (r && /^(?:blend|fore)$/.test(r.template) && (r.parts.some(p => p.whole === "Foulborn" || p.word === "Foulborn") || /[a-z]yaota/.test(r.name) && r.template === "fore")) bad.push(r.name + " of " + e.name); } }
const any = l => l[Math.floor(Math.random() * l.length)], ITEMS = g.entries.filter(e => e.cat === "unique" && !e.hidden && e.game === "b"), WHO = g.entries.filter(e => (e.cat === "god" || e.cat === "boss") && !e.extra && e.game === "b");
const mage = id("Mageblood", "unique"), kit = id("Kitava", "god");
for (const [what, o, least] of [["nothing", {}, 5], ["a class", { cls: "witch" }, 4], ["an item", { chips: [mage] }, 7], ["two picks", { chips: [mage, kit], pairs: true }, 4]]) {
  let n = 0, b = 0; const T = Date.now();
  while (n < 900 && Date.now() - T < 20000) {
    if (o.pairs && n % 8 === 0) o.chips = [any(ITEMS).id, any(WHO).id];      // one pair has some fifteen good blends, and they don't come straight back
    const r = g.generate({ game: n % 2 ? "1" : "2", cls: "any", chips: [], avoid: [], ...o, tone: ["epic", "mixed", "silly"][n % 3] }); if (!r) continue; n++;
    if (r.template !== "blend") continue; b++;
    if (!/^[A-Za-z]{3,23}$/.test(r.name) || !r.parts.some(p => p.source)) bad.push(r.name + " explains nothing");
    for (const p of r.parts) if (p.word && (!r.name.includes(p.word) || (p.whole && !p.whole.startsWith(p.word) && !p.whole.toLowerCase().endsWith(p.word.toLowerCase())) || (p.whole && p.source && !g.wholeOk(p.whole)))) bad.push(r.name + " lists " + (p.whole || p.word));
    for (const c of o.chips || []) if (!r.parts.some(p => p.source && p.source.id === c) && !(r.via || []).length) bad.push(r.name + " lost a pick");
  }
  const s = Math.round(b / n * 100); out.push(what + " " + s + "%"); if (n > 200 && (s < least || s > 35)) bad.push(what + " " + s + "% blends of " + n);
}
// front pieces, Dreadfrost: many letters, and the list knows the word
{ const L = new Set(); let n = 0, f = 0; const T = Date.now(); while (n < 1200 && Date.now() - T < 20000) { const r = g.generate({ game: "1", cls: "any", tone: "mixed", chips: [mage], avoid: [] }); if (!r) continue; n++; if (r.template !== "fore") continue; f++; L.add(r.name[0]); if (!r.parts.some(p => p.source && p.source.id === mage) && !(r.via || []).length) bad.push(r.name + " lost its pick"); if (r.parts.some(p => p.word && !r.name.includes(p.word))) bad.push(r.name + " lists a word it hasn't got"); }
  out.push("front pieces " + (f / n * 100).toFixed(1) + "% " + L.size + " letters"); if (n > 400 && (f < n * 0.015 || L.size < 8)) bad.push("few front pieces"); }
// your own words are never cut
const own = g.ownWord("Grimbeard"); if (own) for (let i = 0; i < 150; i++) { const r = g.generate({ game: "1", cls: "any", tone: "mixed", chips: [own.id], avoid: [] }); if (r && !r.name.includes("Grimbeard")) bad.push("own word cut: " + r.name); }
console.log((bad.length ? "FAILED " + bad.slice(0, 10).join(" | ") : "ok") + " " + out.join(", ")); process.exit(bad.length ? 1 : 0);
