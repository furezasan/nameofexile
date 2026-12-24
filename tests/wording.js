// The lines under a name, as js/app.js words them: each says something, says it once and says it the right way round. "ok" passes
const { readFileSync } = require("node:fs"), { join } = require("node:path"), g = require("./load.js"), bad = new Map(), T0 = Date.now(), SHOW = process.argv[2] === "show";
const app = readFileSync(join(__dirname, "../js/app.js"), "utf8"), cut = (a, b) => { const i = app.indexOf(a), j = app.indexOf(b, i); if (i < 0 || j < 0) throw new Error("js/app.js no longer has " + (i < 0 ? a : b)); return app.slice(i, j); };
// The part of the page that words them, by itself, with the page's own helpers around it
const rowsOf = new Function("gen", "state", "window", "r", `const CATS = window.NOE_CATEGORIES, CLASSES = window.NOE_GAME_CLASSES, gameNow = () => state.game, esc = s => String(s), textColor = () => "", catColor = () => "", setupNow = () => ({ ...state, chips: [] });
  const catOf = e => e.desc === "Player term" ? CATS.meta : e.kind || CATS[e.cat] || e.cat, entryFor = id => gen.byId.get(id); let out = null; const renderRows = l => { out = l; };
  ${cut("  function lineCredit(e) {", "\n  function renderName() {")}
  ${cut("    const kw = s =>", "\n  }\n")}
  return out;`);
const say = (r, game, cls, asc, chips) => rowsOf(g, { game, cls, asc }, window, { ...r, setup: { cls, asc, chips } }).map(h => h.replace(/<[^>]*>/g, ""));
const CLS = [["1", "marauder", "Juggernaut"], ["1", "ranger", "Deadeye"], ["1", "witch", "Occultist"], ["1", "scion", "Ascendant"], ["1", "shadow", null], ["2", "warrior", "Titan"], ["2", "monk", "Invoker"], ["2", "druid", "Oracle"], ["2", "ranger", null], ["1", "any", null], ["2", "any", null]];
const picks = g.entries.filter(e => ["boss", "god", "unique", "skill", "league", "place", "monster", "currency", "mechanic"].includes(e.cat)), P2 = "Sorceress|Monk|Huntress|Mercenary|Warrior|Druid";
const RULES = [["by Class", /linked to .* by Class/], ["backwards", /, inspired by the /], ["the The", /\bthe The \w+ theme/], ["undefined", /undefined|\[object|null\b.*null/], ["built-in", /built-in/], ["glued slot", /[A-Z]\{/], ["body on", /\b(?:Body|Lair) on /], ["empty", /^\s*$|\b(?:from|by|of|on|near|to)\s*$/], ["code", /replace\(|\$[&1{]/], ["lends", /lends its wording/], ["a look for a person", /^(?:Shaper|Elder|Maven|Kitava|Alira|Dominus|Izaro) from .* MTX Set/], ["nobody", /^Pattern: .*\{who\}.*$/]];
const seen = {}, rows = []; let n = 0, none = 0;
while (Date.now() - T0 < (SHOW ? 40000 : 20000)) {
  const [game, cls, asc] = CLS[n % CLS.length], p = n % 3 ? null : picks[n * 7919 % picks.length]; n++;
  if (p && p.game !== "b" && p.game !== game) continue;
  const chips = p ? [p.id] : [], r = g.generate({ game, cls, asc, tone: ["epic", "mixed", "silly"][n % 3], chips, avoid: [] });
  if (!r) continue;
  const l = say(r, game, cls, asc, chips);
  if (!l.length) { none++; bad.set("no line", r.name); }
  for (const x of l) {
    rows.push(r.name + " :: " + x);
    for (const [k, re] of RULES) if (k !== "nobody" ? re.test(x) : re.test(x) && r.parts.some(q => q.source && /^(?:Harvest|Sanctum|Jade|Legion|Heist)$/.test(q.word)) && !r.parts.some(q => q.source && ["boss", "god", "monster", "quote"].includes(q.source.cat))) bad.set(k, r.name + " :: " + x);
    const m = /linked to (.+) by (.+)$/.exec(x); if (m && m[1] === m[2]) bad.set("goes in circles", r.name + " :: " + x);
    if (game === "1" && new RegExp("” (?:" + P2 + ") line$").test(x)) { const e = r.parts.map(q => q.source && g.byId.get(q.source.id)).find(e => e && e.cat === "quote" && x.includes(e.name)); if (e && e.classes.some(c => window.NOE_GAME_CLASSES["1"].some(y => y.key === c))) bad.set("the other game's class", r.name + " :: " + x); }
    // A line is only credited with words it has
    const q = /^(\S+) from “(.+?)” /.exec(x); if (q && !q[1].match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+/g).some(w => q[2].toLowerCase().replace(/'/g, "").includes(w.toLowerCase().slice(0, Math.max(1, w.length - 3))))) bad.set("not in the line", r.name + " :: " + x);
    const k = x.replace(/“.*”/g, "“”"), kind = (/(?:, |” |\b)(suits|spoken|on the passive tree near|a passive of|plays on|is a player joke|ready-made|from “”|lends its shape|shares the|linked to|related to|inspired by the|Pattern)/.exec(k) || [, "other"])[1]; (seen[kind] = seen[kind] || []).push(r.name + " :: " + x);
  }
}
for (const k of ["suits", "on the passive tree near", "linked to", "Pattern"]) if (!seen[k]) bad.set("never says", k);
console.log((bad.size ? "bad " + [...bad].map(([k, v]) => k + ": " + v).join("; ") : "ok") + " | " + n + " names, " + rows.length + " lines, " + Object.entries(seen).map(([k, l]) => k + " " + l.length).join(", "));
if (SHOW) for (const [k, l] of Object.entries(seen)) console.log("\n## " + k + "\n" + l.sort(() => Math.random() - 0.5).slice(0, 9).join("\n"));
