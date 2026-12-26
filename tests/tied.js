// The words that say a tie sit right: a title keeps its The, nobody goes by somebody else's name, what can be counted is said as many, and three names in a row are no name
const g = require("./load.js"), bad = [], part = +process.env.PART || 0, by = {};
const kinds = Object.fromEntries(window.NOE_WORD_KINDS.split("|").map(l => { const i = l.indexOf(":"); return [l.slice(0, i), new Set(l.slice(i + 1).toLowerCase().split(" "))]; }));
const title = w => ["called by a title", "jobs"].some(k => kinds[k] && kinds[k].has(w.toLowerCase())); if (!title("exarch")) bad.push("the list of titles is gone");
for (const e of g.entries) if (!e.hidden && !e.extra && /^(boss|god|place|quest|concept|monster|beast|writing|unique|mechitem|viscera)$/.test(e.cat)) (by[e.cat] = by[e.cat] || []).push(e);
const cats = Object.keys(by), T0 = g.clock(); let n = 0;
for (let i = 0; g.clock() - T0 < 25000; i++) {
  const l = by[cats[i % cats.length]], e = l[Math.floor(Math.random() * l.length)], r = g.generate({ game: e.game === "b" ? String(1 + i % 2) : e.game, cls: "any", tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: [] });
  const formal = i % 3 < 2;      // a silly name may drop its The and its s: TooMuchMachine
  if (r && formal && r.template === "mix-company" && /ButMostly(Beast|Demon|Minion|Curse|Spell|Projectile|Machine|Totem|Crystal)$/.test(r.name) && e.cat === "concept") bad.push(r.name + ": one of them");
  if (!r || !/^mix-(said|known|road|between|idea)$/.test(r.template)) continue; n++;
  const name = r.name, own = r.parts.filter(p => p.source);
  for (const { word: w, source: x } of own) {
    const at = name.indexOf(w), before = name.slice(0, at), after = name.slice(at + w.length);
    if (formal && x.cat === "boss" && title(w) && !/(The|No|Last|One|More)$/.test(before) && !after.startsWith("Signature") && !own.some(p => p.word !== w && p.word.includes(w)) && !g.entries.some(o => o.name === w || /^(monster|beast)$/.test(o.cat) && o.name.endsWith(w))) bad.push(name + ": " + w + " is a title");
    if (/^(boss|god|monster|beast)$/.test(x.cat) && new RegExp("\\b" + w + "(?:'s|s') | of (?:the )?" + w + "\\b").test(x.name)) bad.push(name + ": " + w + " is not " + x.name);
    if (formal && /^(Beast|Demon|Minion|Curse|Spell|Projectile|Machine|Totem|Crystal)$/.test(w) && x.cat === "concept" && /(About|ButMostly|FullOf|TooMuch)$/.test(before) && !/^s/.test(after)) bad.push(name + ": one " + w);
  }
  if (r.template === "mix-road" && own.length === 3 && own.map(p => p.word).join("") === name) bad.push(name + " is a heap of names");
}
if (n < 30) bad.push("only " + n + " say a tie");
console.log("bad " + bad.length + " of " + n + " names that say a tie " + [...new Set(bad)].slice(0, 10).join("; "));
process.exit(bad.length ? 1 : 0);
