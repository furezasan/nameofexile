// Names made out of real lines: a title and one plain thing keep their The, nothing "comes" something, nobody "never forgive", and thank you becomes thank them
const g = require("./load.js"), bad = [], by = {};
for (const e of g.entries) if (!e.hidden && (e.cat === "quote" || !e.extra) && /^(boss|god|place|quest|concept|monster|beast|writing|unique|mechitem|viscera|skill|quote)$/.test(e.cat)) (by[e.cat] = by[e.cat] || []).push(e);
const cats = Object.keys(by), T0 = g.clock(), any = () => { const l = by[cats[Math.floor(Math.random() * cats.length)]]; return l[Math.floor(Math.random() * l.length)]; };
const lords = by.boss.filter(e => /^(?:The )?(Benevolent Dreamer|Shaper|Elder|Maven|Trialmaster|Prisoner)\b/.test(e.name)), lord = () => lords[Math.floor(Math.random() * lords.length)]; if (lords.length < 3) bad.push("nobody with a title");
// Lines with a you in the middle, where another word goes in
const you = by.quote.filter(e => /\b(?:thank|mourn|bring|tell|give) you\b/i.test(e.name)); if (!you.length) bad.push("no line with a you in it");
let n = 0;
for (let i = 0; g.clock() - T0 < 25000; i++) {
  const v = String(1 + i % 2), pl = window.NOE_GAME_CLASSES[v], c = i % 3 ? "any" : pl[Math.floor(Math.random() * pl.length)].key;
  const chips = (i % 5 === 4 ? [you[i % you.length]] : Array.from({ length: i % 3 === 2 ? 2 : 1 }, () => (Math.random() < 0.35 ? lord() : any()))).filter(e => e && (e.game === "b" || e.game === v)).map(e => e.id);
  const r = g.generate({ game: v, cls: c, tone: ["epic", "mixed", "silly"][i % 3], chips, avoid: [] }); if (!r || !/^told-(said|voice|open|rest|together|lines|picked)$/.test(r.template)) continue; n++;
  const name = r.name;
  for (const { word: w, source: x } of r.parts) {
    if (!x || x.cat === "quote") continue; const at = name.indexOf(w), before = name.slice(0, at), after = name.slice(at + w.length);
    if (i % 3 < 2 && /^(boss|god)$/.test(x.cat) && /^(Dreamer|Shaper|Elder|Trialmaster)$/.test(w) && (!before || /[a-z](Of|For|To|With|By|From|Before|After|Against|Says)$/.test(before))) bad.push(name + ": " + w + " is a title");
    if (!after && /[a-z]Of$/.test(before) && /^(Spear|Claw|Fist|Crab|Tomb|Mirror|Flask|Sword|Crown|Hammer|Shield|Bow|Axe|Wolf|Owl)$/.test(w)) bad.push(name + " has no The");
    if (/(Sort|Kind|Lot)OfThe$/.test(before)) bad.push(name + ": a lot of the?");
  }
  if (r.template === "told-together" && /(Comes|Falls|Waits|Sleeps|Dies)(The|Your|My|No)?(?!The|Your|My|No|To|From|In|Upon|On|For|With|Through|Into|Against|Before|Beneath|After|Over|Like)[A-Z]/.test(name)) bad.push(name + " needs a to or a for");
  if (r.template === "told-rest" && /(?<!Will|Shall|Can)Never(Forgive|Yield|Forget|Stop|Sleep|Die|Learn)$/.test(name) && !/s(Can|Will|Shall)?Never/.test(name)) bad.push(name + ": one never forgives");
  if (r.template === "told-picked" && /(Thank|Mourn|Bring|Tell|Give)(They|We)([A-Z]|$)/.test(name)) bad.push(name + ": them, not they");
}
if (n < 10) bad.push("only " + n + " of these");
console.log("bad " + bad.length + " of " + n + " names out of lines " + [...new Set(bad)].slice(0, 10).join("; "));
process.exit(bad.length ? 1 : 0);
