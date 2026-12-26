// Names about whom and what the game ties a pick to: a title keeps its The, a plain thing after Of as well, a thing has no "his", and what can be counted is said as many
const g = require("./load.js"), bad = [], by = {}, kinds = Object.fromEntries(window.NOE_WORD_KINDS.split("|").map(l => { const i = l.indexOf(":"); return [l.slice(0, i), new Set(l.slice(i + 1).toLowerCase().split(" "))]; }));
const title = w => ["called by a title", "jobs"].some(k => kinds[k] && kinds[k].has(w.toLowerCase())); if (!title("dreamer")) bad.push("the list of titles is gone");
for (const e of g.entries) if (!e.hidden && !e.extra && /^(boss|god|place|quest|concept|monster|beast|writing|unique|mechitem|viscera|skill)$/.test(e.cat)) (by[e.cat] = by[e.cat] || []).push(e);
const cats = Object.keys(by), T0 = g.clock(), any = () => { const l = by[cats[Math.floor(Math.random() * cats.length)]]; return l[Math.floor(Math.random() * l.length)]; }; let n = 0;
// Half the time somebody with a title, since those are where it goes wrong
const lords = by.boss.filter(e => /^(?:The )?(Benevolent Dreamer|Shaper|Elder|Maven|Trialmaster|Searing Exarch|Prisoner)\b/.test(e.name)), lord = () => lords[Math.floor(Math.random() * lords.length)]; if (lords.length < 4) bad.push("nobody with a title");
for (let i = 0; g.clock() - T0 < 25000 || n < 10 && g.clock() - T0 < 90000; i++) {
  const v = String(1 + i % 2), pl = window.NOE_GAME_CLASSES[v], c = i % 3 ? pl[Math.floor(Math.random() * pl.length)].key : "any", chips = Array.from({ length: i % 4 === 3 ? 2 : i % 4 ? 1 : 0 }, () => (Math.random() < 0.5 ? lord() : any())).filter(e => e.game === "b" || e.game === v).map(e => e.id);
  const r = g.generate({ game: v, cls: c, tone: ["epic", "mixed", "silly"][i % 3], chips, avoid: [] }); if (!r || !/^(mix-(company|vow|tied)|told-(tie|story|item|kin|patron))$/.test(r.template)) continue; n++;
  const name = r.name, own = r.parts.filter(p => p.source);
  for (const { word: w, source: x } of own) {
    const at = name.indexOf(w); if (at < 0) continue; const before = name.slice(0, at), after = name.slice(at + w.length);
    if (i % 3 < 2 && /^(told-story|told-tie|mix-company)$/.test(r.template) && x.cat === "boss" && x.name.includes(w) && title(w) && !own.some(p => p.word !== w && (before.endsWith(p.word) || before.endsWith(p.word + "s"))) && !/(The|Last|First|My|No|One|More|Every|An?)$/.test(before)) bad.push(name + ": " + w + " is a title");
    if (r.template === "mix-company" && /[a-z]Of$/.test(before) && after === "" && /^(Champion|Temple|Shrine|Arbiter|Survivor|Whisper)$/.test(w)) bad.push(name + " has no The");
  }
  if (/AndHis/.test(name) && !/^(boss|god)$/.test((own[0] || { source: {} }).source.cat)) bad.push(name + ": that is no man");
  if (/^TooMuch(Banner|Coin|Swarm|Claw|Storm|Altar|Orb|Rune|Star|Flag)Bad/.test(name)) bad.push(name + " can be counted");
}
if (n < 10) bad.push("only " + n + " of these");
console.log("bad " + bad.length + " of " + n + " names about ties " + [...new Set(bad)].slice(0, 10).join("; "));
process.exit(bad.length ? 1 : 0);
