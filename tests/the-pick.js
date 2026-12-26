// Names about the pick itself: one plain thing has its The or A, a title keeps its The, and nobody owns somebody
const g = require("./load.js"), bad = [], by = {};
for (const e of g.entries) if (!e.hidden && !e.extra && /^(boss|god|place|unique|skill|support|notable|mechanic|concept|monster|beast|mechitem|base|currency|writing|viscera)$/.test(e.cat)) (by[e.cat] = by[e.cat] || []).push(e);
const cats = Object.keys(by), T0 = g.clock(), any = () => { const l = by[cats[Math.floor(Math.random() * cats.length)]]; return l[Math.floor(Math.random() * l.length)]; };
const OF = /^told-(fuse|asc|bridge|mood|active|trait|base|echo|folk|gear)$|^mix-lore$/, PLAIN = "Boar|Wolf|Bear|Owl|Bat|Spear|Claw|Fist|Crown|Shield|Bow|Axe|Sword|Hammer|Cloak|Coin|Star|Fang|Plate|Howl|Serpent|Raven|Tiger|Scorpion|Throne|Helm|Buckler|Jacket";
// Mostly picks where it goes wrong: something named after a plain thing, somebody with a title, a base that is worn
const all = Object.values(by).flat(), things = all.filter(e => e.cat !== "base" && new RegExp("\\b(" + PLAIN + ")$").test(e.name)), lords = by.boss.filter(e => /^(?:The )?(Benevolent Dreamer|Shaper|Trialmaster)\b/.test(e.name)), of = l => l[Math.floor(Math.random() * l.length)]; if (things.length < 30 || lords.length < 2) bad.push("only " + things.length + " things and " + lords.length + " lords to try it on");
const lone = new RegExp("[a-z](Of|By|Feared|Sent|Demanded|Kept|Answered|Knew|Hates|Outlived|Vendored)(" + PLAIN + ")$"), worn = new RegExp("[a-z](In|With)[A-Z][A-Za-z]*(Helm|Buckler|Jacket|Garb|Robe|Bow|Crown|Hood)$"), article = /(In|With)(An?|The|My)[A-Z]/;
const people = new Set([...by.boss, ...by.god].filter(e => /^[A-Z][a-z]+$/.test(e.name)).map(e => e.name)); let n = 0;
for (let i = 0; g.clock() - T0 < 25000; i++) {
  const v = String(1 + i % 2), pl = window.NOE_GAME_CLASSES[v], c = i % 4 ? pl[Math.floor(Math.random() * pl.length)] : null, e = [of(things), of(things), of(things), of(lords), any()][Math.floor(Math.random() * 5)];
  if (!(e.game === "b" || e.game === v)) continue;
  const r = g.generate({ game: v, cls: c ? c.key : "any", tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: [] }); if (!r || !OF.test(r.template)) continue; n++;
  const name = r.name, p = r.parts.filter(p => p.source);
  if (lone.test(name) && !p.some(x => x.source.cat !== "class" && x.source.name === x.word)) bad.push(name + " has no The");
  if (/^told-(base|gear)$/.test(r.template) && worn.test(name) && !article.test(name)) bad.push(name + " has no A");
  if (r.template === "mix-lore" && p.length === 2 && people.has(p[0].word) && people.has(p[1].word) && name === p[0].word + "s" + p[1].word) bad.push(name + ": nobody owns somebody");
  if (i % 3 < 2 && p.some(x => /^(boss|god)$/.test(x.source.cat) && /^(Dreamer|Shaper|Trialmaster)$/.test(x.word) && new RegExp("(^|(Of|For|By|From|Before|After|Against|Without|Feared|Kept))" + x.word + "(?=And|Before|After|Without|Against|$)").test(name) && !/^told-(fuse|echo|mood)$/.test(r.template))) bad.push(name + " is a title");
}
if (n < 15) bad.push("only " + n + " of these");
console.log("bad " + bad.length + " of " + n + " names about the pick itself " + [...new Set(bad)].slice(0, 10).join("; "));
process.exit(bad.length ? 1 : 0);
