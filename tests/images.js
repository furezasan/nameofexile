// Two pictures of a class in one name both say where they come from: BeneathPenitenceAndVerdict
const g = require("./load.js"), bad = [], seen = new Set(), t0 = Date.now(); let n = 0, i = 0;
const who = [["1", "templar", "inquisitor"], ["1", "witch", "necromancer"], ["2", "huntress", "ritualist"], ["2", "monk", "invoker"]];
while (Date.now() - t0 < 60000 && (n < 40 || ![...seen].some(x => /[a-z]And[A-Z]/.test(x)))) {
  const [game, cls, asc] = who[i % 4], r = g.generate({ game, cls, asc, tone: ["mixed", "epic", "silly"][i++ % 3], chips: [], avoid: [] });
  if (!r || r.template !== "told-image") continue;
  n++; seen.add(r.name);
  const m = /^(?:Beneath)?([A-Z][a-z]+)And([A-Z][a-z]+)$/.exec(r.name);
  if (m && !(m[1] !== m[2] && [m[1], m[2]].every(w => r.parts.some(p => p.word === w && p.source)))) bad.push(r.name + " " + r.parts.map(p => p.word).join("+"));
  if (/(?:AndBone|AndSilence)$/.test(r.name) && !r.parts.some(p => /^(?:Bone|Silence)$/.test(p.word))) bad.push(r.name + " has a word from nowhere");
}
if (![...seen].some(x => /[a-z]And[A-Z]/.test(x))) bad.push("no pairs");
console.log(bad.length ? "bad " + bad.slice(0, 6).join("; ") : "ok", "|", n, "names", [...seen].filter(x => /And/.test(x)).slice(0, 12).join(" "));
