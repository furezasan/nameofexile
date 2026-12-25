// Every word of a phrase gets its turn, a pick meets what the game ties it to, and stock lore words stay a last resort
const g = require("./load.js"), bad = [], T0 = Date.now(), P = l => l[Math.floor(Math.random() * l.length)];
const small = /^(?:the|of|and|for|with|from|his|her|your|iii)$/i, STOCK = /Oriath|Labyrinth|Highgate|Sarn|Lioneye|Syndicate|Grelwood|Ziggurat|Clearfell|Ogham|Utzaal|Aggorat|Asala|Atlas|Exarch|Trialmaster|Faridun/;
const kinds = ["unique", "card", "boss", "place", "skill", "support", "notable", "keystone", "currency", "mechanic", "monster", "base"], by = Object.fromEntries(kinds.map(k => [k, g.entries.filter(e => e.cat === k)]));
const words = e => [...new Set(e.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]s?(?![a-z])/g, "").split(/[^A-Za-z]+/).filter(w => w.length > 2 && !small.test(w)).map(w => w.toLowerCase()))];
let phrases = 0, top = 0, never = 0, all = 0, names = 0, stock = 0, voice = 0, spoken = 0, company = 0;
for (let i = 0; Date.now() - T0 < 26000 || names < 10000 && Date.now() - T0 < 110000; i++) {      // on a busy computer it takes longer to have enough to judge by
  const e = P(by[kinds[i % kinds.length]]), ws = words(e), n = ws.map(() => 0); let h = 0;
  if (ws.length < 2) continue;
  for (let k = 0; k < 50; k++) {
    const tone = P(["epic", "mixed", "silly"]), r = g.generate({ game: e.game === "b" ? P(["1", "2"]) : e.game, cls: "any", tone, chips: [e.id], avoid: [] });
    if (!r) continue;
    if (tone !== "silly") spoken++;      // Silly has jokes where the others have lines
    names++; const m = r.name.toLowerCase(); if (STOCK.test(r.name) && !STOCK.test(e.full)) stock++;
    if (r.template === "told-voice") { if (tone !== "silly") voice++; if (!r.parts.some(p => p.source.cat === "quote") || !r.tells && !r.parts.some(p => p.source.id === e.id)) bad.push("uncredited " + r.name); }
    if (r.template === "told-tie") company++;
    if (r.template === "mix-company") { company++; if (r.tells !== e.id && !r.parts.some(p => p.source && p.source.id === e.id)) bad.push("no pick in " + r.name); }      // or told by what it is tied to
    ws.forEach((w, j) => { if (m.includes(w.replace(/(?:ies|ing|ed|es|s|y|e)$/, x => (w.length - x.length > 3 ? "" : x)))) { n[j]++; h++; } });
  }
  if (h < 10) continue;
  phrases++; top += Math.max(...n) / h; never += n.filter(x => !x).length; all += ws.length;
}
// "Give me all that you are" is no place for a noun; it opens names of its own instead: GiveMeAllTheFire, TheKingNeedsMoreFire
const fire = g.entries.find(e => e.name === "Fire").id; let open = 0;
for (let i = 0; i < 700; i++) { const r = g.generate({ game: "2", cls: "huntress", asc: "ritualist", tone: ["epic", "mixed", "silly"][i % 3], chips: [fire], avoid: [] }); if (!r) continue; if (/AllThat[A-Z]|Are$/.test(r.name)) bad.push("broken line " + r.name); if (r.template === "told-open") open++; }
// The same person doesn't come back within a few names (Tavakai twice in a row of Huntresses)
let back = 0; { const last = [], NAMES = window.NOE_THEMES.NAMES; for (let i = 0; i < 400; i++) { const r = g.generate({ game: "2", cls: "huntress", asc: "ritualist", tone: "mixed", chips: [fire], avoid: [] }), who = [...new Set((r.name.match(/[A-Z][a-z]+/g) || []).map(w => (NAMES.has(w) ? w : w.replace(/s$/, ""))).filter(w => NAMES.has(w)))]; if (who.some(w => last.some(l => l.includes(w)))) back++; if (who.includes("Tavakai")) bad.push("Tavakai is no Huntress"); last.push(who); if (last.length > 10) last.shift(); } }
if (back > 12) bad.push("the same people again " + back);
if (open < 10) bad.push("no openings " + open);
// An item's own flavour text counts as the item, remade with its words, and a pick meets the people the class knows: NoGriefBurnsAlone, RadiantGriever, TheKingsBurntBride
const grief = g.entries.find(e => e.name === "Radiant Grief").id; let alone = 0, griever = 0, vows = 0, set = 0, rolled = 0; const T1 = Date.now();
for (let i = 0; Date.now() - T1 < 9000 || rolled < 3000 && Date.now() - T1 < 45000; i++) {
  const mine = i % 2, r = g.generate({ game: "2", cls: mine ? "huntress" : "any", asc: mine ? "ritualist" : undefined, tone: "epic", chips: [grief], avoid: [] }); if (!r || r.via) continue;      // a name told by a tie is drawn before the styles are: not theirs to share
  rolled++; if (/^No[A-Z][A-Za-z]*BurnsAlone$/.test(r.name)) alone++; if (/Griever/.test(r.name)) griever++; if (/[a-z](?:Feared|Kept|Sent)[A-Z]/.test(r.name)) set++;
  if (r.template === "mix-vow") { vows++; if (r.tells !== grief && !r.parts.some(p => p.source && p.source.id === grief)) bad.push("no pick in " + r.name); if (mine && r.parts.length < 2) bad.push("no class in " + r.name); }
}
if (!alone) bad.push("no flavour line"); if (!griever) bad.push("no griever"); if (vows / rolled < 0.055) bad.push("few vows " + vows + " of " + rolled);      // about 7 in 100
 if (set / rolled > 0.07) bad.push("feared and kept " + set);
const pc = (a, b) => Math.round(a / b * 100), line = `busiest word ${pc(top, phrases)}% never used ${pc(never, all)}% stock ${pc(stock, names)}% lines ${pc(voice, spoken)}% ties ${pc(company, names)}% of ${names}`;
if (top / phrases > 0.69) bad.push("one word hogs"); if (never / all > 0.06) bad.push("words left out"); if (stock / names > 0.24) bad.push("stock lore"); if (voice / spoken < 0.05) bad.push("few lines"); if (company / names < 0.06) bad.push("few ties");
console.log((bad.length ? "bad " : "ok ") + line + " " + [...new Set(bad)].slice(0, 8).join("; "));
