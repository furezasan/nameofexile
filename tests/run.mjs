// Runs every check, several at a time, and says what failed. Eight minutes or so on a fast computer.
// Usage: node tests/run.mjs            all of them
//        node tests/run.mjs quick      a few minutes: broken names, search, pages, picks that don't show. After a change to data, text or looks
//        node tests/run.mjs vaal pairs   only these
//        node tests/run.mjs 2/8          the second of eight shares, for several computers at once
//        --twice                         what fails runs once more: names are random, so a check can miss by chance
import { spawn, spawnSync } from "node:child_process";
import { availableParallelism } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
const nums = (text, re) => [...text.matchAll(re)].map(m => +m[1]), none = (text, re) => { const l = nums(text, re); return l.length > 0 && l.every(n => n === 0); };
// name: how many parts it runs in, and what its output has to say to pass
const TESTS = {
  terms: [6, t => none(t, /\b(?:nul|bad|miss): (\d+)/g)],
  pairs: [1, t => nums(t, /lost: (\d+)/g).length === 7 && nums(t, /lost: (\d+)/g).every(n => n < 90)],      // of 300; 20-60 is normal
  shorthand: [2, t => none(t, /\bbad: (\d+)/g)],
  vaal: [1, t => none(t, /\bbad (\d+)/g)],
  "own-words": [1, t => none(t, /"(?:miss|bad|lockMiss)":(\d+)/g), ["1"]],
  blocked: [1, t => /caught: none/.test(t) && /didn't: none \| shouldn't, did: none/.test(t) && none(t, /leaks (\d+)/g)],
  ascendancies: [4, t => none(t, /\bbad (\d+)/g) && nums(t, /sister names (\d+)/g).every(n => n < 4)],      // Champion and Lich are ordinary words too
  variants: [1, t => none(t, /\bbad (\d+)/g)],
  never: [4, t => none(t, /"(?:leak|vleak|varleak)":(\d+)/g)],
  loading: [1, t => none(t, /\bbad (\d+)/g) && nums(t, /pieces ms (\d+)/g)[0] < 150],
  related: [4, null],
  capsules: [8, null],
  kinds: [8, null],
  mixing: [6, null],
  "kin-swap": [1, t => none(t, /\bbad (\d+)/g)],
  brute: [3, null],
  priority: [4, null],
  passives: [1, t => /^ok /.test(t)],
  quests: [1, t => /^ok /.test(t)],
  "league-kin": [1, t => /^ok /.test(t)],
  uniques: [1, t => /^ok /.test(t)],
  bases: [1, t => /^ok,/.test(t)],
  phrases: [1, t => /^ok /.test(t)],
  triples: [1, t => /^ok /.test(t)],
  "picks-together": [10, t => none(t, /"bad":(\d+)/g)],
  "patterns": [10, t => none(t, /"bad":(\d+)/g)],
  "tied": [6, t => none(t, /^bad (\d+)/gm)],
  "tied-to": [6, t => none(t, /^bad (\d+)/gm)],
  "lines-said": [6, t => none(t, /^bad (\d+)/gm)],
  "the-pick": [6, t => none(t, /^bad (\d+)/gm)],
  sounds: [1, t => /^ok /.test(t)],
  bodies: [1, t => /^ok /.test(t)],
  complete: [1, t => /^ok /.test(t)],
  ties: [1, t => /^ok /.test(t)],
  held: [1, t => /^ok$/m.test(t)],
  picked: [1, t => /^ok /.test(t)],
  mechs: [1, t => /^ok /.test(t)],
  colours: [1, t => /^ok /.test(t)],
  trace: [1, t => /^ok /.test(t)],
  again: [1, t => /^ok /.test(t)],
  short: [1, t => /^ok /.test(t)],
  length: [1, t => /^ok /.test(t)],
  blends: [1, t => /^ok /.test(t)],
  groups: [4, t => /^ok /.test(t)],
  cuts: [1, t => /^ok /m.test(t)],
  boxes: [1, t => /^ok /.test(t)],
  midline: [1, t => /^ok /.test(t)],
  images: [1, t => /^ok /.test(t)],
  explained: [1, t => /^ok /.test(t)],
  kept: [1, t => / bad 0 /.test(t)],
  said: [1, t => /^ok /m.test(t)],
  rest: [1, t => / bad 0 /.test(t)],
  endings: [1, t => / bad 0 /.test(t)],
  cards: [1, t => /^ok /.test(t)],
  leagues: [1, t => /^ok /.test(t)],
  rows: [3, t => /^ok /.test(t) && !/^FAILED/m.test(t)],
  labels: [1, t => none(t, /\bbad (\d+)/g)],
  site: [1, t => /^ok /.test(t)],
  graph: [1, t => /^ok /.test(t)],
  worth: [1, t => /^ok /m.test(t)],
  "player-talk": [1, t => /^ok$/m.test(t)],
  "word-kinds": [1, t => /^ok$/m.test(t)],
  replay: [1, t => /^same again/m.test(t)],
  ids: [1, t => /each with its own id/.test(t)],
  ways: [1, t => /every way leads there/.test(t)],
  patches: [1, t => /every patch holds/.test(t)],
  agree: [1, t => /^ok /.test(t)],
  credited: [1, t => /^ok /.test(t)],
  rush: [1, t => /^ok /.test(t)],
  farm: [1, t => /^ok /.test(t)],
  loot: [1, t => /^ok /.test(t)],
  truths: [1, t => /^ok /.test(t)],
  wording: [1, t => /^ok /.test(t)],
  slang: [1, t => /^ok /.test(t) && /\nok /.test(t) && !/bad/.test(t)],
  speed: [1, null]
};
const ALONE = ["loading", "speed"];      // they measure time
// What goes wrong when names, texts or pages change. How often each kind of name comes up is for the full run: that is only for a change to the generator, and before publishing one
const QUICK = "pairs own-words blocked bases slang wording labels truths boxes colours credited agree graph replay worth word-kinds player-talk ids ways patches site bodies kin-swap trace explained again leagues vaal kept cuts rest loading".split(" ");
const asked = process.argv.slice(2), twice = asked.includes("--twice"), share = (asked.find(a => /^\d+\/\d+$/.test(a)) || "").split("/").map(Number), want = asked.includes("quick") ? [...new Set([...QUICK, ...asked.filter(a => TESTS[a])])] : asked.filter(a => TESTS[a]), jobs = [];
const unknown = asked.filter(a => !TESTS[a] && a !== "--twice" && a !== "quick" && !/^\d+\/\d+$/.test(a));
if (unknown.length) { console.log("No check called " + unknown.join(", ") + ". There are: " + Object.keys(TESTS).join(", ")); process.exit(1); }
if (share[1]) {      // the biggest first, each to the share with the least to do
  const shares = Array.from({ length: share[1] }, () => ({ size: 0, names: [] }));
  for (const [name, [parts]] of Object.entries(TESTS).sort((a, b) => b[1][0] - a[1][0])) { const s = shares.reduce((a, b) => (b.size < a.size ? b : a)); s.size += parts; s.names.push(name); }
  want.push(...(shares[share[0] - 1] || { names: [] }).names);
  if (!want.length) { console.log("No share " + share.join("/")); process.exit(1); }
}
for (const [name, [parts, , args]] of Object.entries(TESTS)) if (!want.length || want.includes(name)) for (let i = 0; i < parts; i++) if (!ALONE.includes(name)) jobs.push({ name, args: args || (parts > 1 ? [String(i)] : []) });
// All chance in a check comes from this, so SEED=123 node tests/run.mjs capsules has the same names again.
const SEED = process.env.SEED || String(Math.floor(Math.random() * 1e9));
const out = {}, failed = new Set(), took = [];
const run = job => new Promise(done => {
  const began = Date.now(), p = spawn(process.execPath, [join(HERE, job.name + ".js"), ...job.args], { env: { ...process.env, SEED } }), timer = setTimeout(() => { failed.add(job.name + " (took over 4 minutes)"); p.kill(); }, 240000);
  let text = "";
  p.stdout.on("data", d => { text += d; }); p.stderr.on("data", d => { text += d; });
  p.on("close", code => { clearTimeout(timer); took.push([[job.name, ...job.args].join(" "), Math.round((Date.now() - began) / 1000)]); out[job.name] = (out[job.name] || "") + text + "\n"; if (code) { failed.add(job.name + " (stopped with an error)"); console.log("FAILED " + job.name + " " + job.args.join(" ") + "\n   " + text.trim().split("\n").slice(-8).map(l => l.slice(0, 500)).join("\n   ")); } done(); });
});
const LONGEST = ["brute", "kinds", "rows", "terms", "ties", "held", "capsules"], turnOf = j => (LONGEST.indexOf(j.name) + 1 || LONGEST.length + 1);      // first, so none of them is left for the end
const t0 = Date.now(), queue = jobs.slice().sort((a, b) => turnOf(a) - turnOf(b));
await Promise.all(Array.from({ length: Math.max(2, Math.min(24, availableParallelism() - 2)) }, async () => { while (queue.length) await run(queue.shift()); }));
for (const name of ALONE) if (!want.length || want.includes(name)) await run({ name, args: [] });      // alone, so the others don't slow it down
for (const [name, [, ok]] of Object.entries(TESTS)) {
  if (!out[name]) continue;
  if (ok && !ok(out[name])) { failed.add(name); console.log("FAILED " + name + "\n" + out[name].split("\n").filter(l => /bad|miss|lost:|leak|caught|didn't|Error/i.test(l)).slice(0, 12).map(l => "   " + l.slice(0, 200)).join("\n")); }
  else if (ok) console.log("ok     " + name);
}
for (const k of ["passives", "uniques", "rows"]) if (out[k]) console.log(out[k].split("\n").filter(l => /^ +\S/.test(l)).join("\n"));
if (out.pairs) console.log("       one of two picks missing, of 300: " + nums(out.pairs, /lost: (\d+)/g).join(", "));
if (out.related) {
  const sum = {};
  for (const l of out.related.split("\n")) if (l[0] === "{") for (const [k, v] of Object.entries(JSON.parse(l))) { const s = sum[k] = sum[k] || { n: 0, hit: 0 }; s.n += v.n; s.hit += v.hit; }
  const pct = Object.entries(sum).map(([k, v]) => [k, Math.round(v.hit / v.n * 100)]), low = pct.filter(([, p]) => p < 28);
  console.log((low.length ? "FAILED" : "ok    ") + " related\n       names with a related word: " + pct.map(([k, p]) => k + " " + p + "%").join(", "));
  if (low.length) failed.add("related");
}
if (out.priority) {
  const sum = {};
  for (const l of out.priority.split("\n")) if (l[0] === "{") for (const [k, v] of Object.entries(JSON.parse(l))) { const s = sum[k] = sum[k] || { n: 0, by: [], other: 0, sets: 0 }; s.n += v.n; s.sets += v.sets; s.other += v.other; v.by.forEach((x, i) => { s.by[i] = (s.by[i] || 0) + x; }); }
  const rows = Object.entries(sum).map(([k, v]) => [k, v.by.map(x => Math.round(x / v.n * 100)), v.other / v.sets]), bad = rows.length < 5 || rows.some(([, by, other]) => by[0] < 99 || by[1] < (by.length > 3 ? 93 : 96) || other < 14 || (by.length === 3 && by[2] < 75));
  console.log((bad ? "FAILED" : "ok    ") + " priority\n       what was selected shows, first to last: " + rows.map(([k, by, other]) => k + " " + by.join("/") + "% (" + other.toFixed(0) + " different of 20)").join(", "));
  if (bad) failed.add("priority");
}
if (out.capsules) {
  const rows = out.capsules.split("\n").filter(l => l[0] === "[").map(l => JSON.parse(l)), by = {}, avg = (l, i) => Math.round(l.reduce((n, r) => n + r[i], 0) / l.length);
  for (const r of rows) (by[r[0] + " " + (r[2] || r[1])] ||= []).push(r);
  const low = Object.entries(by).filter(([k, l]) => avg(l, 4) < 90 || avg(l, 5) < (/ any$/.test(k) ? 0 : 70)).map(([k]) => k), bad = low.length || rows.length < 200;
  console.log((bad ? "FAILED" : "ok    ") + " capsules\n       " + rows.length + " combinations with random uniques: the unique shows in " + avg(rows, 4) + "%, the capsule in " + avg(rows, 5) + "%, both in " + avg(rows, 6) + "%" + (low.length ? "; weak: " + low.join(", ") : ""));
  if (bad) failed.add("capsules");
}
if (out.kinds) {
  const by = {}, sum = (l, i) => l.reduce((n, r) => n + r[i], 0), pc = (l, i) => Math.round(sum(l, i) / Math.max(1, sum(l, 6)) * 100);
  const rows = out.kinds.split("\n").filter(l => l[0] === "[").map(l => JSON.parse(l));
  for (const r of rows) (by[r[4]] ||= []).push(r);
  const low = Object.entries(by).filter(([, l]) => pc(l, 7) < 93 || pc(l, 8) < 75).map(([k]) => k), bad = low.length || rows.length < 5000;
  console.log((bad ? "FAILED" : "ok    ") + " kinds\n       must-include shown%/capsule shown%: " + Object.entries(by).map(([k, l]) => k + " " + pc(l, 7) + "/" + pc(l, 8)).join(", ") + (low.length ? "; weak: " + low.join(", ") : ""));
  if (bad) failed.add("kinds");
}
if (out.mixing) {
  const sum = {};
  for (const l of out.mixing.split("\n")) if (l[0] === "{") for (const [k, v] of Object.entries(JSON.parse(l))) { const s = sum[k] ||= { n: 0, all: 0, caps: 0 }; for (const f of ["n", "all", "caps"]) s[f] += v[f]; }
  // three picks and a class: the class goes before the third pick, so all three showing is the exception (see priority)
  const pc = (k, f) => (sum[k] ? Math.round(sum[k][f] / sum[k].n * 100) : 0), least = { "2 any": 88, "2 class": 85, "3 any": 70, "3 class": 12 }, bad = Object.keys(least).filter(k => pc(k, "all") < least[k]).concat(["2 class", "3 class"].filter(k => pc(k, "caps") < 65));
  console.log((bad.length ? "FAILED" : "ok    ") + " mixing\n       every must-include shows: " + Object.keys(least).map(k => k + " " + pc(k, "all") + "%").join(", ") + "; the ascendancy beside them: 2 " + pc("2 class", "caps") + "%, 3 " + pc("3 class", "caps") + "%");
  if (bad.length) failed.add("mixing");
}
if (out.speed) console.log("speed\n" + out.speed.trim().split("\n").map(l => "       " + l).join("\n"));
console.log(failed.size ? "\n" + [...failed].join(", ") + " did not pass" : "\nAll passed", "in " + Math.round((Date.now() - t0) / 1000) + " s");
console.log("longest: " + took.sort((a, b) => b[1] - a[1]).slice(0, 8).map(x => x.join(" ") + " s").join(", "));
if (failed.size) console.log("seed " + SEED);
if (failed.size && twice) {
  const names = [...new Set([...failed].map(f => f.split(" ")[0]))];
  console.log("\nOnce more: " + names.join(", "));
  process.exit(spawnSync(process.execPath, [fileURLToPath(import.meta.url), ...names], { stdio: "inherit" }).status ?? 1);
}
process.exit(failed.size ? 1 : 0);
