// Names made for the ear: each kind comes up, does what it promises, and shows the pick. Only echoes and mirrors say a word twice
const g = require("./load.js"), bad = [], seen = {}, find = n => g.entries.find(e => e.name === n && !["quote", "mechitem", "socket"].includes(e.cat)).id;
const KINDS = ["letter", "echo", "mirror", "overlap", "vowel", "beat", "initials", "count"], SETS = [["Fire"], ["Righteous Fire"], ["Headhunter"], ["Curse", "Cyclone"], ["Fire", "Blood"], ["Chaos Orb"], ["Kitava"], []];
let n = 0; const T = Date.now();
while (Date.now() - T < 30000) {
  const picks = SETS[n % SETS.length], mine = n % 3 === 0, tone = ["epic", "mixed", "silly"][n % 7 % 3], ids = picks.map(find); n++;
  const r = g.generate({ game: "1", cls: mine ? "witch" : "any", asc: mine ? "necromancer" : undefined, tone, chips: ids, avoid: [] });
  if (!r) continue;
  const kind = r.template.replace(/^mix-/, ""), ws = r.parts.map(p => p.word);
  if (!r.template.startsWith("mix-") || !KINDS.includes(kind)) continue;
  (seen[kind] = seen[kind] || []).push(r.name);
  if (r.name.length > 23) bad.push("too long " + r.name);
  if (ids.some(id => r.tells !== id && !r.parts.some(p => p.source && p.source.id === id))) bad.push("pick missing in " + r.name);
  if (kind === "letter" && new Set(r.name.match(/[A-Z]/g)).size > 1) bad.push("letters " + r.name);
  if (kind === "mirror" && (r.name.match(/[A-Z]/g).length > 3) && !r.name.endsWith(/^[A-Z][a-z]+/.exec(r.name)[0])) bad.push("mirror " + r.name);
  if (kind === "beat" && r.name.match(/[A-Z]/g).length !== 3) bad.push("beat " + r.name);
  if (kind === "count" && tone === "epic") bad.push("countdown in Epic " + r.name);
  if (["echo", "mirror", "count"].includes(kind) && /(?:^|For|And|To|Of|Upon|OneMore|One)(?:Accurate|Close|Apt|Eerie|Sharp|Align|Impale|Rejoice|Sunny|Large)(?=For|And|To|Of|Upon|Then|$)/.test(r.name)) bad.push("no thing: " + r.name);
  if (/(?:mans|foots|tooths|sises|wolfs)(?![a-z])/.test(r.name) && !/(?:talis|sha|hu)mans/i.test(r.name)) bad.push("wrong plural: " + r.name);
  if (!["echo", "mirror"].includes(kind) && new Set(ws.map(w => w.toLowerCase())).size < ws.length) bad.push("said twice " + r.name);
}
for (const k of KINDS) if (!seen[k] && (k !== "initials" || n > 12000)) bad.push("no " + k);      // initials: one name in two thousand
const share = Object.values(seen).reduce((a, l) => a + l.length, 0) / n;
if (share < 0.05 || share > 0.25) bad.push("share " + share.toFixed(2));
console.log((bad.length ? "bad " + [...new Set(bad)].slice(0, 8).join("; ") + " | " : "ok ") + KINDS.map(k => k + " " + (seen[k] ? (100 * seen[k].length / n).toFixed(1) + "% " + [...new Set(seen[k])].slice(0, 5).join(" ") : "none")).join(" | "));
