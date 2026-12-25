// What kind of name comes up how often: every group of styles keeps its share, so a new pattern can only take from its own group
const g = require("./load.js"), bad = [], out = [], { GROUPS, SHARES, styles } = g.groups(), any = l => l[Math.floor(Math.random() * l.length)];
GROUPS.tied.forEach((_, c) => { const n = Object.values(GROUPS).reduce((a, l) => a + l[c], 0); if (n !== 100) bad.push("column " + c + " adds up to " + n); });
const homes = Object.values(SHARES).flatMap(Object.keys);
for (const s of styles) if (homes.filter(x => x === s).length !== 1) bad.push(s + " is not in one group");
for (const k of Object.keys(SHARES)) if (!GROUPS[k]) bad.push(k + " has no share");
// What comes out with everything counted, in percent. With one pick it is the average over many kinds of picks. After a change that is meant to move them: set what the last line says
const ORDER = ["tied", "ties", "lines", "pick", "run", "ear", "talk", "mix", "patterns"], WANT = {
  nothing: [4, 0, 26, 3, 19, 7, 5, 0, 36],
  "a class": [0, 3, 28, 9, 24, 7, 4, 0, 24],
  "one pick": [25, 13, 21, 7, 17, 4, 2, 0, 11],
  "two picks": [11, 4, 23, 14, 9, 5, 0, 24, 10]
};
const KINDS = "unique skill god boss league mechanic concept place currency notable monster base".split(" ").filter(k => ["1", "2"].every(v => g.entries.some(e => e.cat === k && !e.hidden && !e.extra && (e.game === "b" || e.game === v)))), by = Object.fromEntries(KINDS.map(k => [k, g.entries.filter(e => e.cat === k && !e.hidden && !e.extra)]));
const part = +process.argv[2] || 0, parts = process.argv[2] ? 4 : 1;
Object.entries(WANT).forEach(([what, want], at) => {
  if (at % parts !== part % parts) return;
  const n = {}; let all = 0; const T = Date.now(), picks = { "one pick": 1, "two picks": 2 }[what] || 0;
  for (let i = 0; i < 1400 && Date.now() - T < 100000; i++) {
    const game = any(["1", "2"]), chips = Array.from({ length: picks }, (_, k) => any(by[k ? any(KINDS) : KINDS[i % KINDS.length]].filter(e => e.game === "b" || e.game === game)).id);
    const r = g.generate({ game, cls: what === "a class" ? any(["witch", "ranger"]) : "any", tone: ["epic", "mixed", "silly"][i % 3], chips, avoid: [] }); if (!r) continue;
    all++; n[r.group] = (n[r.group] || 0) + 1;
  }
  if (all < 500) bad.push(what + ": only " + all + " names");
  const got = ORDER.map(k => Math.round((n[k] || 0) / all * 100));
  ORDER.forEach((k, i) => { const p = Math.max(want[i], 1) / 100, off = 2 + 350 * Math.sqrt(p * (1 - p) / all); if (Math.abs((n[k] || 0) / all * 100 - want[i]) > off) bad.push(what + ": " + k + " is " + got[i] + "%, not " + want[i] + "%"); });
  const none = all - ORDER.reduce((a, k) => a + (n[k] || 0), 0); if (none) bad.push(what + ": " + none + " names without a group");
  out.push(what + " [" + got.join(", ") + "] of " + all);
});
console.log((bad.length ? "bad " + bad.slice(0, 8).join("; ") + " | " : "ok ") + out.join(" | "));
process.exitCode = bad.length ? 1 : 0;
