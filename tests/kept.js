// "I" and "A" are never words of their own to keep, and a kept or typed word brings up the patterns that have it written in them
const g = require("./load.js"), bad = [];
const H = g.entries.find(e => e.name === "Hierophant"), part = { word: "Hierophant", source: { id: H.id, name: H.name, cat: H.cat } };
const cut = name => g.segments({ name, parts: [part] }, []).filter(s => !s.plain).map(s => s.w).join(" ");
for (const [name, want] of [["WasIAGoodHierophant", "Was Good Hierophant"], ["OnceAGoodHierophant", "Once Good Hierophant"], ["IAmTheHierophant", "Am Hierophant"], ["MutedForHierophant", "Muted Hierophant"], ["HeirOfTheHierophant", "Heir Hierophant"]]) if (cut(name) !== want) bad.push(name + " splits as " + cut(name));
const held = g.segments({ name: "WasIAGoodHierophant", parts: [part] }, ["Good"]).map(s => s.w).join(" ");
if (held !== "Was IA Good Hierophant") bad.push("with Good kept it splits as " + held);
const PATTERN = /^(?:WasIA|WasThatA|YouWereA|IWasA|OnceA)Good[A-Z]/;
function roll(opts, ms) {
  const t0 = Date.now(), seen = { n: 0, pattern: 0, without: 0, own: 0 };
  while (Date.now() - t0 < ms) {
    const r = g.generate({ game: String(1 + seen.n % 2), cls: "any", tone: ["mixed", "silly"][(seen.n >> 1) % 2], chips: [], avoid: [], ...opts });
    seen.n++;
    if (!r) continue;
    if (PATTERN.test(r.name)) seen.pattern++;
    if (!r.name.includes(opts.chips && opts.chips[0] === "own:WasI" ? "WasI" : "Good")) seen.without++;
    if (/\bIA/.test(r.pattern || "")) bad.push(r.name + " row: " + r.pattern);
    if ((opts.chips || []).length && PATTERN.test(r.name) && !r.parts.some(p => p.source && p.source.cat === "own")) seen.own++;
  }
  return seen;
}
const from = { name: "WasIAGoodHierophant", template: "good-one", parts: [part] };
// Typed while a word is kept: still in the name, with a row, and WasI finds "Was I A Good..."
const was = g.ownWord("WasI");
for (const w of ["Was", "WasI", "AGood", "Hierophant"]) for (let i = 0; i < 25; i++) {
  const r = g.generate({ game: "1", cls: "any", tone: "mixed", chips: [was.id], avoid: [], from, locks: [{ w, id: w === "Hierophant" ? H.id : undefined }] });
  if (!r) bad.push("WasI typed, " + w + " kept: no name");
  else if (!r.name.includes("WasI") || !r.name.includes(w) || !r.parts.some(p => p.source && p.source.id === was.id)) bad.push("WasI typed, " + w + " kept: " + r.name);
}
// Beside other picks a typed word that is in a pattern still never drops out
const lines = g.entries.filter(e => e.cat === "quote" || e.cat === "unique"), any = () => lines[Math.floor(Math.random() * lines.length)].id, own = ["mageblood", "the", "good"].map(w => g.ownWord(w));
for (let i = 0, t0 = Date.now(); Date.now() - t0 < 9000; i++) { const e = own[i % 3], r = g.generate({ game: "1", cls: "any", tone: "mixed", chips: [any(), e.id, any(), any()], avoid: [] }); if (r && !r.name.includes(e.name)) bad.push(e.name + " missing in " + r.name); }
const wasI = roll({ chips: [was.id] }, 4000);
if (wasI.pattern < wasI.n * 0.02) bad.push("typed WasI: " + wasI.pattern + " of " + wasI.n + " in its pattern");
const kept = roll({ from, locks: [{ w: "Good" }] }, 6000), typed = roll({ chips: [g.ownWord("good").id] }, 6000);
if (wasI.without) bad.push(wasI.without + " names without WasI");
if (kept.without || typed.without) bad.push("a name without the word: " + kept.without + " kept, " + typed.without + " typed");
if (kept.pattern < kept.n * 0.5) bad.push("kept Good: " + kept.pattern + " of " + kept.n + " in its patterns");
if (typed.pattern < typed.n * 0.02) bad.push("typed good: " + typed.pattern + " of " + typed.n + " in its patterns");
if (typed.own) bad.push(typed.own + " names do not credit the typed word");
console.log("kept", kept.pattern + "/" + kept.n, "typed", typed.pattern + "/" + typed.n, "bad", bad.length, [...new Set(bad)].slice(0, 12).join("; "));
process.exit(bad.length ? 1 : 0);
