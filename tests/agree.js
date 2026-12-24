// TheShadowRemembers, TheShadowsRemember: a verb that comes with the pattern agrees with the word in front of it, in the name and in the list
const g = require("./load.js"), bad = new Set(), P = l => l[Math.floor(Math.random() * l.length)], T = Date.now();
const VERBS = "(?:Remember|Haunt|Prowl|Rule|Hide|Fear|Kneel|Guard|Owe|Need|Blame|Know|Follow|Lead|Mourn|Seek|Await|Hate)", names = g.themes ? g.themes.NAMES : window.NOE_THEMES.NAMES;
const WHO = [["2", "druid", "Oracle"], ["2", "huntress", "Ritualist"], ["1", "witch", "Occultist"], ["1", "shadow", "Trickster"], ["1", "any"], ["2", "any"]];
let n = 0, right = 0; const seen = [];
while (n < 6000 && Date.now() - T < 45000) {
  const [game, cls, asc] = P(WHO), e = P(g.entries), r = g.generate({ game, cls, asc, tone: P(["epic", "epic", "mixed"]), chips: cls === "any" && (e.game === "b" || e.game === game) ? [e.id] : [], avoid: [] });
  if (!r) continue;
  n++;
  for (const p of r.parts) {
    if (!p.word || !/[^suio]s$/.test(p.word) || names.has(p.word) || /(?:Atlas|Cyclops|Series|Ross|Christmas)$/.test(p.word) || !r.name.includes(p.word)) continue;
    const rest = r.name.slice(r.name.indexOf(p.word) + p.word.length);
    if (new RegExp("^" + VERBS + "(?=[A-Z]|$)").test(rest)) { right++; seen.push(r.name); if (r.pattern && new RegExp("\\} " + VERBS + "s(?![a-z])").test(r.pattern)) bad.add(r.pattern); }
    else if (new RegExp("^" + VERBS + "s(?=[A-Z]|$)").test(rest) && !r.parts.some(q => q !== p && q.source && new RegExp("^" + VERBS + "s").test(q.word))) bad.add(r.name);
  }
}
console.log((bad.size ? "bad " + [...bad].slice(0, 8).join(", ") : "ok") + " of " + n + ", " + right + " with several: " + [...new Set(seen)].slice(0, 8).join(" "));
