// What a change does to the names: the same requests to the version that is live and to this one, and only what differs. About a minute. After every commit to the generator
// Usage: node tests/compare.mjs                 this folder against live (origin/main)
//        node tests/compare.mjs 421043e         this folder against another commit
//        node tests/compare.mjs f4853db b8c602a two commits
// With long at the end: four times the names, about five minutes, for when something is finished. It sees a share move by 2 in 100, the short one by 4
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdirSync, renameSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(import.meta.url), ROOT = join(dirname(HERE), ".."), PARTS = 12, LONG = process.argv.at(-1) === "long", NAMES = LONG ? 6000 : 1500, SETUPS = ["nothing", "a class", "an ascendancy", "one pick", "two picks"];

/* ---------- One share of the names of one version ---------- */
if (process.argv[2] === "--part") {
  const [, , , dir, part] = process.argv, require = createRequire(import.meta.url);
  let at = 1;
  const next = () => { let t = (at = (at + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const chance = Math.random, g = require(join(dir, "tests/load.js")), KINDS = "unique skill god boss league mechanic concept place currency notable monster base support card".split(" ");
  // Picks go by name, so both versions are asked for the same ones: numbers move when an entry is added
  const pool = {}; for (const v of ["1", "2"]) for (const k of KINDS) pool[v + k] = g.entries.filter(e => e.cat === k && !e.hidden && !e.extra && (e.game === "b" || e.game === v)).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(+part * 7919 + 17), any = l => l[Math.floor(rnd() * l.length)];
  const SMALL = /^(?:The|An?|Of|In|On|To|And|Or|But|My|Your|Me|I|Is|It|Its|For|With|No|Not|At|By|Be|Was|Are|Am|So|As|If|We|You|He|She|This|That|From|His|Her|Our|Us)$/;
  const camel = s => s.match(/[A-Z]{2,}(?=[A-Z][a-z]|$)|[A-Z][a-z]*|[a-z]+/g) || [], real = performance.now.bind(performance), began = real(), out = [];
  // A roll gives up after so long. Here that counts how often it looks at the clock, so a busy computer changes no name
  let looks = 0; performance.now = () => (looks += 0.05); Date.now = () => Math.floor(looks += 0.05);
  for (let i = 0; i < NAMES; i++) {
    const what = i % SETUPS.length, game = any(["1", "2"]), c = any(window.NOE_GAME_CLASSES[game]), asc = any(c.asc).replace("@", ""), chips = Array.from({ length: Math.max(0, what - 2) }, () => { const l = pool[game + any(KINDS.filter(k => pool[game + k].length))]; return l[Math.floor(rnd() * l.length)]; }), tone = ["epic", "mixed", "silly"][Math.floor(rnd() * 3)], seed = 1 + Math.floor(rnd() * 2e9);
    at = seed; Math.random = next; if (g.seedFrom) g.seedFrom(seed);
    let r = null, crash = ""; try { r = g.generate({ game, cls: what === 1 || what === 2 ? c.key : "any", asc: what === 2 ? asc : null, tone, chips: chips.map(e => e.id), avoid: [] }); } catch (e) { crash = String(e.message).slice(0, 90); }
    const asked = [SETUPS[what], tone, ...(what === 1 || what === 2 ? [what === 2 ? asc : c.key] : []), ...chips.map(e => e.name)].join(", ");
    if (!r) { out.push([what, asked, "", "", "", crash ? "crashed: " + crash : "no name"]); continue; }
    const from = r.parts.filter(p => p.source), faults = [];
    let left = r.name; for (const p of from.slice().sort((a, b) => b.word.length - a.word.length)) left = left.split(p.word).join(" ");
    if (!/^[A-Za-z]{3,23}$/.test(r.name)) faults.push("odd letters or length");
    if (!r.pattern && !/^(?:remix|quote|mix-overlap|told-(?:line|lines|voice|state|rest|remade|reshaped|together))$/.test(r.template) && !from.some(p => p.source.cat === "quote") && camel(left).some(w => w.length > 2 && !SMALL.test(w))) faults.push("a word nobody explains");
    if (/(?:^|[a-z])(The|An?|My|Your)(?!\1)(?:The|An?|My|Your)(?=[A-Z])|(?:[a-z]|^)(?:The|A|An)$/.test(r.name)) faults.push("two small words clash");
    if (/(?:Sort|Kind|Lot)OfThe[A-Z]/.test(r.name)) faults.push("a kind of the");
    if (/(?:ses|shes|ches|xes|nds)es$/.test(r.name)) faults.push("an ending twice");
    if (chips.length && !chips.some(e => r.parts.some(p => p.source && p.source.id === e.id)) && !r.via && !r.tells) faults.push("no pick in it");
    out.push([what, asked, r.name, r.group || "none", r.template, faults.join("|")]);
  }
  Math.random = chance;
  process.stdout.write(JSON.stringify({ ms: (real() - began) / NAMES, out }) + "\n", () => process.exit(0));
} else await main();

/* ---------- Both versions, side by side ---------- */
function folderOf(commit) {      // a commit as it was, unpacked beside other temporary files and kept for next time
  const dir = join(tmpdir(), "nameofexile-" + commit), part = dir + "." + process.pid;
  if (!existsSync(dir)) {
    mkdirSync(part, { recursive: true });
    execFileSync("tar", ["-xf", "-"], { cwd: part, input: execFileSync("git", ["archive", commit], { cwd: ROOT, maxBuffer: 1 << 30 }) });
    execFileSync(process.execPath, ["-e", "require('./tests/load.js')"], { cwd: part });      // makes its js/generator.js, once
    try { renameSync(part, dir); } catch { rmSync(part, { recursive: true, force: true }); }
  }
  return dir;
}
async function main() {
  const [a = "origin/main", b] = process.argv.slice(2).filter(x => x !== "long"), git = (...l) => execFileSync("git", l, { cwd: ROOT, encoding: "utf8" }).trim(), T0 = Date.now(), commit = c => git("rev-parse", "--short=10", "--verify", c + "^{commit}");
  const was = commit(a), is = b && commit(b), dirs = [folderOf(was), is ? folderOf(is) : ROOT];
  if (!is) execFileSync(process.execPath, ["-e", "require('./tests/load.js')"], { cwd: ROOT });
  const run = (dir, part) => new Promise((done, fail) => {
    const p = spawn(process.execPath, [HERE, "--part", dir, String(part), ...(LONG ? ["long"] : [])], { env: { ...process.env, GEN: "", SEED: "" } }); let text = "", err = "";
    p.stdout.on("data", d => { text += d; }); p.stderr.on("data", d => { err += d; });
    p.on("close", code => (code ? fail(new Error(dir + " stopped: " + err.slice(-600))) : done(JSON.parse(text.trim().split("\n").pop()))));
  });
  const [old, now] = await Promise.all(dirs.map(async dir => { const l = await Promise.all(Array.from({ length: PARTS }, (_, i) => run(dir, i))); return { ms: l.reduce((n, x) => n + x.ms, 0) / PARTS, all: l.flatMap(x => x.out) }; }));
  const n = old.all.length, look = [], pc = x => (x * 100).toFixed(1) + "%", words = s => s.match(/[A-Z]{2,}(?=[A-Z][a-z]|$)|[A-Z][a-z]*/g) || [];
  // How sure it is that two shares of so many differ by more than chance: over 3.5 it hardly ever is chance
  const sure = (x, y, m) => { const p = (x + y) / (2 * m); return p > 0 && p < 1 ? Math.abs(x - y) / Math.sqrt(2 * m * p * (1 - p)) : 0; };
  const count = (l, f) => { const c = new Map(); for (const r of l) for (const k of [].concat(f(r))) c.set(k, (c.get(k) || 0) + 1); return c; };
  const both = (f, m, least, say) => { const x = count(old.all, f), y = count(now.all, f); return [...new Set([...x.keys(), ...y.keys()])].map(k => [k, x.get(k) || 0, y.get(k) || 0]).filter(([, p, q]) => sure(p, q, m) > least).sort((p, q) => sure(q[1], q[2], m) - sure(p[1], p[2], m)).map(([k, p, q]) => say(k, p, q)); };
  const like = (name, test) => now.all.filter(test).slice(0, 4).map(r => r[2]).join(" ");

  const same = now.all.filter((r, i) => r[2] === old.all[i][2]).length;
  if (now.all.some((r, i) => r[1] !== old.all[i][1])) console.log("(some picks are not in both versions, so a few names were made of something else)");
  // Faults: one that live doesn't have is worth a look, however rare
  const bad = l => count(l, r => (r[5] ? r[5].split("|") : [])), x = bad(old.all), y = bad(now.all);
  for (const [k, q] of y) { const p = x.get(k) || 0; if (!p || q > p && sure(p, q, n) > 2.5) look.push(k + ": " + q + ", was " + p + "\n         " + now.all.filter(r => r[5].split("|").includes(k)).slice(0, 5).map(r => (r[2] || "-") + " (" + r[4] + "; " + r[1] + ")").join("\n         ")); }
  const per = n / SETUPS.length;
  const shares = both(r => r[0] + " " + r[3], per, 2.3, (k, p, q) => { const [w, g] = k.split(" "); return ["with " + SETUPS[w] + ", " + g + " makes " + pc(q / per) + " of the names, was " + pc(p / per), sure(p, q, per) > 3.3]; }), perhaps = shares.filter(l => !l[1]).map(l => l[0]);
  look.push(...shares.filter(l => l[1]).map(l => l[0]));
  const kinds = both(r => r[4], n, 4, (k, p, q) => k + " " + p + " -> " + q + (q ? "   " + like(k, r => r[4] === k) : "")), said = both(r => [...new Set(words(r[2]))], n, 4.5, (k, p, q) => k + " " + p + " -> " + q);

  console.log((is || "this folder") + " against " + was + (a === "origin/main" ? " (live)" : "") + ": " + n + " names each, " + (same === n ? "every one the same" : pc(same / n) + " the same"));
  if (same < n) {
    console.log(look.length ? "\nWORTH A LOOK\n" + look.map(l => "  !  " + l).join("\n") : "\nNothing stands out: no new fault, and no group clearly makes more or fewer names");
    if (perhaps.length) console.log("\nPerhaps, or only chance" + (LONG ? "" : " (add long to be surer)") + "\n" + perhaps.map(l => "     " + l).join("\n"));
    if (kinds.length) console.log("\nKinds of names that come up more or less\n" + kinds.slice(0, 15).map(l => "     " + l).join("\n"));
    if (said.length) console.log("\nWords said more or less often\n     " + said.slice(0, 15).join(", "));
    const changed = now.all.map((r, i) => [old.all[i], r]).filter(([p, q]) => p[2] !== q[2] && p[4] === q[4]), step = Math.max(1, Math.floor(changed.length / 16));
    console.log("\nThe same request, then and now\n" + changed.filter((_, i) => i % step === 0).slice(0, 16).map(([p, q]) => "     " + p[2].padEnd(24) + " " + q[2].padEnd(24) + " " + q[4]).join("\n"));
  }
  console.log("\nA name takes " + now.ms.toFixed(1) + " ms with " + PARTS * 2 + " at once, was " + old.ms.toFixed(1) + (now.ms > old.ms * 1.3 ? "   <- slower" : "") + ". Done in " + Math.round((Date.now() - T0) / 1000) + " s");
  process.exitCode = look.length ? 1 : 0;
}
