// The list under a name leaves no word out: RetiredGoodHonourhome says "Retired Good {place}", TheMavenSentAtlas names the Maven
const g = require("./load.js"), bad = [], twice = [], t0 = Date.now(); let n = 0, left = 0, i = 0, good = 0;
const small = /^(?:The|An?|Of|In|On|To|And|Or|But|My|Your|Me|I|Is|It|Its|For|With|No|Not|At|By|Be|Was|Are|Am|So|As|If|We|You|He|She|This|That|From|His|Her|Our|Us)$/;
while (Date.now() - t0 < 20000) {
  const game = String(1 + i % 2), r = g.generate({ game, cls: i % 3 ? "any" : "witch", tone: ["mixed", "silly", "epic"][i++ % 3], chips: [], avoid: [] });
  if (!r) continue;
  n++;
  if (r.template === "good-one") { good++; if (!/\{\w+/.test(r.pattern || "")) bad.push(r.name + " says " + r.pattern); }
  if (/The(?:Maven|Exarch)(?![a-z])/.test(r.name) && !r.parts.some(p => p.source && /Maven|Exarch/.test(p.word))) bad.push(r.name + " does not name them");
  // A word with a row of its own is a {kind} in the pattern, and the word without one can be read there
  if (r.pattern) { const lit = r.pattern.replace(/\{[^}]*\}/g, " "), words = lit.match(/[A-Z][a-z]{3,}/g) || []; for (const p of r.parts) if (p.source && p.word.length > 3 && words.includes(p.word)) twice.push(r.name + " says " + r.pattern); }
  if (/\{(?!place)\w+\}/.test(r.pattern || "") && /^SeeYouIn(?:Oriath|Theopolis)$/.test(r.name) || /^DiedTo(?:Daresso|Dominus|Piety)$/.test(r.name) && !/\{who\}/.test(r.pattern)) bad.push(r.name + " says " + r.pattern);
  if (r.pattern && /[\u0001\u0002\ue000-\uf8ff]/.test(r.pattern)) bad.push(r.name + " has a broken pattern");
  for (const p of r.parts) if (p.source && !g.byId.get(p.source.id)) bad.push(r.name + " has a word from nothing");
  if (r.pattern || r.template === "remix" || r.parts.some(p => p.source && p.source.cat === "quote")) continue;
  let rest = r.name; for (const p of r.parts.filter(p => p.source && p.word).sort((a, b) => b.word.length - a.word.length)) rest = rest.split(p.word).join(" ");
  if ((rest.match(/[A-Z][a-z]{2,}/g) || []).some(w => !small.test(w))) left++;
}
if (twice.length / n > 0.005) bad.push("patterns repeat a word: " + twice.slice(0, 4).join(", "));
if (left / n > 0.08) bad.push("words left out in " + Math.round(100 * left / n) + "%");
console.log(bad.length ? "bad " + bad.slice(0, 6).join("; ") : "ok", "|", n, "names,", (100 * left / n).toFixed(1) + "% leave a word out,", good, "good ones");
