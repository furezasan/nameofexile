// The list under a name can be worked out from the name alone, for a link or a saved name whose sources are missing or no longer fit
const g = require("./load.js"), bad = [], id = (n, c) => g.entries.find(e => e.name === n && e.cat === c).id;
const of = (name, o) => g.partsAgain(name, { game: "1", cls: "any", chips: [], ...o }).map(p => p.word + ":" + p.source.name).join(" ");
for (const [name, o, want] of [["LavaBeforeIce", {}, "Lava:Fire Ice:Ice"], ["KitavaOfMageblood", { chips: [id("Mageblood", "unique")] }, "Kitava:Kitava Mageblood:Mageblood"], ["TheWitchOfTheSea", { cls: "witch" }, "Witch:Witch Sea:Sea"]]) if (of(name, o) !== want) bad.push(name + " gives " + of(name, o));
let n = 0, none = 0; const mage = id("Mageblood", "unique");
for (let i = 0; i < 300; i++) {
  const o = { game: i % 2 ? "1" : "2", cls: i % 3 ? "witch" : "any", tone: ["epic", "mixed", "silly"][i % 3], chips: i % 4 ? [mage] : [], avoid: [] }, r = g.generate(o);
  if (!r || r.template === "blend") continue;      // Skelferno has no word left to go by
  const p = g.partsAgain(r.name, o); n++; if (!p.length) none++;
  for (const x of p) if (!r.name.includes(x.word) || !g.byId.get(x.source.id)) bad.push(r.name + " " + x.word);
}
if (none > n * 0.08) bad.push(none + " of " + n + " names without a single row");
console.log(bad.length ? "FAILED " + bad.slice(0, 8).join(" | ") : "ok " + n + " names, " + none + " without a row"); process.exit(bad.length ? 1 : 0);
