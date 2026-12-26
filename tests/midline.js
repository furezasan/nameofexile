// The words in the middle of a line reach a name too: "Keep her entertained, exile" -> EntertainedLycia
const g = require("./load.js"), bad = [], by = n => g.entries.find(e => e.name === n), lycia = by("Lycia, Herald of the Scourge"), fire = by("Fire"), mage = by("Mageblood"), seen = new Set();
g.ofNames(2);      // rare: it takes many names to meet one
const lines = new Map(g.entries.filter(e => e.cat === "quote").map(e => [e.id, e])), t0 = g.clock();
let i = 0, n = 0;
const met = () => [...seen].some(x => /^Entertained/.test(x));
while ((n < 220 || !met()) && g.clock() - t0 < 110000) {
  const pick = n < 220 ? [lycia, fire, mage, lycia][i % 4] : lycia, tone = ["mixed", "epic", "silly"][i++ % 3], r = g.generate({ game: "1", cls: "any", tone, chips: [pick.id], avoid: [] });
  if (!r || r.template !== "told-state") continue;
  n++; seen.add(r.name);
  const p = r.parts.find(p => p.source && lines.has(p.source.id)), w = p && p.word.replace(/^Never|The$/g, "").toLowerCase();
  if (!p) { bad.push(r.name + " has no line"); continue; }
  const said = lines.get(p.source.id);
  if (!said.name.toLowerCase().split(/[^a-z]+/).some(x => w === x || w === x + "s" || w === x + "es")) bad.push(r.name + ": " + w + " is not in " + said.name);
  if (said.game === "2") bad.push(r.name + " from a PoE2 line in PoE1");
  if (/(?:sh|ch|ss)s$/.test(r.name) || /^(?:Flaming|Blazing|Burned)Fire$/.test(r.name)) bad.push(r.name);
  if (tone === "epic" && /^(?:Barely|Probably|Hardly|Sorry|Busy)/.test(r.name)) bad.push(r.name + " in Epic");
}
if (![...seen].some(x => /^Entertained/.test(x))) bad.push("nobody is entertained");
if (n < 200) bad.push("only " + n);
console.log(bad.length ? "bad " + bad.slice(0, 8).join("; ") : "ok", "|", n, "names,", seen.size, "different");
