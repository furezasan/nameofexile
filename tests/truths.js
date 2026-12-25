// What the site says of a thing is true of it: what kind of thing it is, and what ties it to a class. "ok" passes
const g = require("./load.js"), bad = [], find = (n, c) => g.entries.find(e => e.name === n && e.cat === c);
const tie = (n, c, cls, v) => { const x = find(n, c), r = x && g.trace(x.id, [find(cls, "class").id], v); if (!x) bad.push(n + " is missing"); return r ? r.say || r.by : null; };
// A Deadeye is a marksman and a spectrum has colours: neither is undead. Dead and Spectre still are
for (const e of g.entries) if (/Deadeye|Spectrum/.test(e.name) && e.themes.includes("undead") && !/\b(?:Dead|Bone|Soul|Death|Ghost)\b/.test(e.name)) bad.push(e.name + " is undead");
for (const w of ["Dead", "Deadly", "Spectre", "Spectral"]) if (!window.NOE_THEMES.themesOfWord(w).includes("undead")) bad.push(w + " is not undead");
// Buffs and charges are no debuffs, Breachlords, demons and liches no gods
for (const [c, kind, names] of [["ailment", "Buff", "Unholy Might,Onslaught"], ["ailment", "Charge", "Frenzy,Endurance"], ["ailment", undefined, "Poison,Vulnerability,Shock"], ["god", "Breachlord", "Chayula,Esh,Tul,Uul-Netol,Xoph"], ["god", "Demon", "Beidat,Ghorr"], ["god", "Lich", "Kurgal"], ["god", undefined, "Kitava,Innocence,Lunaris"]])
  for (const n of names.split(",")) { const e = find(n, c); if (!e || e.kind !== kind) bad.push(n + " is a " + (e ? e.kind : "missing one")); }
// The game's own records and menus are not places, and a Conqueror is a person
for (const n of ["NULL", "Character Select", "Druid Trailer", "Kitava BloodFace", "PvP Arena", "PvP Capture the Flag", "Baran, The Crusader", "Drox, The Warlord", "Veritania, The Redeemer", "Al-Hezmin, The Hunter", "The Purifier"]) if (find(n, "place")) bad.push(n + " is a place");
for (const n of ["Baran, The Crusader", "Drox, The Warlord", "Veritania, The Redeemer", "Al-Hezmin, The Hunter", "The Purifier"]) if (!find(n, "boss")) bad.push(n + " is nobody");
// Tied by what they do share
for (const [n, c, cls, v, want] of [["Izaro", "boss", "Scion", "1", "Eternal Empire"], ["Izaro", "boss", "Ascendant", "1", "Eternal Empire"], ["Caer Tarth", "place", "Warrior", "2", "Ezomyte"], ["Theopolis", "place", "Scion", "1", "Oriath"]]) { const got = tie(n, c, cls, v); if (got !== want) bad.push(n + " to " + cls + " by " + got + ", not " + want); }
for (const [n, c, cls, v, not] of [["Chaos Recipe", "mechanic", "Trickster", "1", "Chaos"], ["Chaos Recipe", "mechanic", "Occultist", "1", "Chaos"], ["Pain Attunement", "keystone", "Duelist", "1", "Dexterity"]]) if (new RegExp("^" + not + "$", "i").test(tie(n, c, cls, v))) bad.push(n + " to " + cls + " by " + not);
// Newts and starfish are life regeneration, which neither of these has
for (const n of ["Headhunter", "Svalinn"]) for (const m of g.around(find(n, "unique").id, "1")) for (const w of m.n) if (/^(?:Newt|Hydra|Starfish)$/.test(w)) bad.push(w + " on " + n);
// Who drops what and who came with which league, on the graph. A guess by the first word once gave the Incarnation of Fear's drops to the Uber Elder, and PoE1's Mercenaries' to PoE2's Mercenary
{
  require("../graph/data.js"); const G = window.NOE_GRAPH, name = i => G.nodes[i][0], kind = i => G.cats[G.nodes[i][1]][0], tied = (a, b, type) => G.links.some(l => l[2] === type && [name(l[0]), name(l[1])].sort().join() === [a, b].sort().join());
  for (const [a, b, type] of [["Wing of the Wyvern", "Incarnation of Fear", 3], ["Nebulis", "Synthete Nightmare", 3], ["Original Sin", "The Original Scripture", 3], ["Drakhaina, Sentinel of the Sands", "Crucible", 15], ["Mysterious Diver", "Curse of the Allflame", 15], ["Luminary", "Mercenaries of Trarthus", 15], ["Raok, the Bloodthirsty", "Dawn of the Hunt", 15], ["Demon Harpy", "Scourge", 15]]) if (!tied(a, b, type)) bad.push(a + " is not tied to " + b);
  for (const [a, b] of [["Wing of the Wyvern", "Uber Elder"], ["Vivinsect", "Prosthetic Research"], ["Drillneck", "Atziri's Pride"]]) if (tied(a, b, 3)) bad.push(b + " drops " + a);
  for (const l of G.links) if (l[2] === 3 && (kind(l[0]) === "Class" || kind(l[1]) === "Class")) bad.push("a class drops something: " + name(l[0]) + ", " + name(l[1]));
}
// Every class and ascendancy has its picture behind the name, but for PoE1's classes by themselves. The Scion's share one: tools/build-art.mjs makes them
{ const has = n => require("fs").existsSync(require("path").join(__dirname, "../img/art", n + ".webp")), slug = s => s.replace(/[@+]/g, " ").trim().toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-");
  for (const v of ["1", "2"]) for (const c of (window.NOE_GAME_CLASSES || window.NOE_CLASSES)[v]) for (const n of c.name === "Scion" ? ["Scion"] : [...(v === "2" ? [c.name] : []), ...c.asc]) if (!has(v + "-" + slug(n))) bad.push("no picture of " + n + " in PoE" + v); }
// A corruption says what it did, and only what it can do in that game
const T0 = Date.now(); let n = 0, buffs = 0;
while (Date.now() - T0 < 12000) {
  const v = n++ % 2 ? "2" : "1", r = g.vaal("FlameOfTheShintalist", { game: v, cls: "any", tone: "mixed", chips: [], avoid: [], only: n % 4 < 2 ? "level" : "implicit" }), said = r ? r.notes.join() : "";
  if (r && /LevelOne(?![a-z])/.test(r.name) !== /gem level 1$/.test(said)) bad.push(r.name + ": " + said);
  if (r && /ExtraSocket/.test(r.name) && (v === "1" || /implicit/.test(said))) bad.push(r.name + " in PoE" + v + ": " + said);
  if (n % 5) continue;
  const p = g.generate({ game: v, cls: "any", tone: ["epic", "mixed", "silly"][n % 3], chips: [find("Onslaught", "ailment").id], avoid: [] });
  if (p && p.pattern && /\{buff\}/.test(p.pattern)) buffs++;
  if (p && /\{ailment\}/.test(p.pattern || "") && !p.parts.some(x => x.source && x.source.cat === "ailment" && x.source.name !== "Onslaught")) bad.push(p.name + ": " + p.pattern);
}
if (!buffs) bad.push("never a {buff}");
console.log((bad.length ? "bad " + [...new Set(bad)].slice(0, 12).join("; ") : "ok") + " " + n + " tries, " + buffs + " buffs");
