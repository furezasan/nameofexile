// Names that join two picks or more: small words where they belong, nobody's title said like a name, and picks that share a word joined so that it still reads. Part 0-9
// One JSON line: { rolls, joined, bad, wrong: [[what, name, picks]] }
const g = require("./load.js"), part = +process.argv[2] || 0, ROLLS = +process.argv[3] || 420;
let seed = 977 + part * 1319; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pick = l => l[Math.floor(rnd() * l.length)];
const kinds = Object.fromEntries(window.NOE_WORD_KINDS.split("|").map(x => { const i = x.indexOf(":"); return [x.slice(0, i), new Set(x.slice(i + 1).split(" "))]; })), is = (kind, w) => kinds[kind].has(w.toLowerCase());
const NO = /^(?:own|quote|meta|build|class|league|expansion|mtx)$/, games = ["1", "2"], pool = { 1: [], 2: [] }, sharing = { 1: {}, 2: {} };
for (const e of g.entries) if (!e.hidden && !NO.test(e.cat)) for (const v of games) if (e.game === "b" || e.game === v) {
  pool[v].push(e);
  for (const w of new Set(e.name.split(/[^A-Za-z']+/))) if (w.length > 2 && !/^(?:The|And|For|With|From)$/i.test(w)) (sharing[v][w] ||= []).push(e);
}
const keys = Object.fromEntries(games.map(v => [v, Object.keys(sharing[v]).filter(w => sharing[v][w].length > 1)]));
const wrong = [], esc = s => s.replace(/[^A-Za-z]/g, "");
let joined = 0;
for (let i = 0; i < ROLLS; i++) {
  const game = pick(games), share = i % 3 === 0, l = share ? (k => [pick(sharing[game][k]), pick(sharing[game][k])])(pick(keys[game])) : Array.from({ length: i % 2 + 2 }, () => pick(pool[game]));
  if (new Set(l).size < l.length) continue;
  const c = rnd() < 0.4 ? pick(window.NOE_GAME_CLASSES[game]) : null, r = g.generate({ game, cls: c ? c.key : "any", asc: null, tone: pick(["epic", "mixed", "silly"]), size: "mixed", chips: l.map(e => e.id), avoid: [], never: [] });
  if (!r || !/^(?:mix-(?:image|shared|knit|deed|swap|meet|maker|bond|stack)$|combo)/.test(r.template)) continue;
  joined++;
  const say = what => wrong.push([what, r.name, l.map(e => e.name).join(" & ")]), parts = r.parts.filter(p => p.word), at = p => r.name.indexOf(p.word), before = p => r.name.slice(0, at(p));
  for (const p of parts) if (/^[A-Z][a-z]+$/.test(p.word) && at(p) >= 0) {
    if (/[a-z]Of$/.test(before(p)) && /^(?:$|s[A-Z])/.test(r.name.slice(at(p) + p.word.length)) && (is("called by a title", p.word) || is("jobs", p.word)) && p.source.cat !== "class" && !r.parts.some(q => q.source && q.source.name.includes("of " + p.word))) say("a title said like a name");
    if (/(?:Has|Wants|Needs|OwesMe)$/.test(before(p)) && (is("not a thing", p.word) || /^(?:Idol|Trap|Eye|Axe|Amulet|Wolf|Portal|Hunter)$/.test(p.word))) say(is("not a thing", p.word) ? "no thing" : "no article");
    if (p.word === "Bled" && r.parts.indexOf(p) < r.parts.length - 1 && /(?:s|^)$/.test(before(p))) say("Bled for bleeding");
  }
  if (r.template === "mix-deed" && parts[0].source.cat === "class" && is("does no deeds", parts[0].word)) say("a body part that does deeds");
  // Height of Horror is no HeightHorror
  if (r.template === "mix-shared") for (const e of l) for (const m of e.name.matchAll(/([A-Z][A-Za-z']+) of (?:the )?([A-Z][A-Za-z']+)/g)) if (r.name.includes(esc(m[1]) + esc(m[2])) && !l.some(o => o.name.includes(m[1] + " " + m[2]))) say("the Of is gone");
}
console.log(JSON.stringify({ rolls: ROLLS, joined, bad: wrong.length, wrong }));
