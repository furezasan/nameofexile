// The name graph's data: every tie has its line and its wording, nothing is joined to itself, and the names people will look for are there
const { readFileSync } = require("node:fs"), { join } = require("node:path");
const root = join(__dirname, ".."), bad = [];
global.window = {}; require(join(root, "graph/data.js"));
const D = window.NOE_GRAPH, name = i => D.nodes[i][0], find = w => D.nodes.findIndex(n => n[0] === w || n[0].startsWith(w + ","));
const rows = readFileSync(join(root, "data/lore-ties.tsv"), "utf8").split(/\r?\n/).filter(l => l && l[0] !== "#").map(l => l.split("\t"));
for (const r of rows) if (r.length !== 8 || r.some(x => !x)) bad.push("a tie without its line or its mark (node tools/check-ties.mjs): " + r.join(" ").slice(0, 60));
for (const [a, b, type, ab, ba, game, l] of D.links) {
  if (a === b || !D.nodes[a] || !D.nodes[b]) bad.push("joined to nothing");
  if (!ab || !ba) bad.push("no wording: " + name(a) + ", " + name(b));
  if (type < 3 && !D.lines[l]) bad.push("no line: " + name(a) + ", " + name(b));
  if (![0, 1, 2].includes(game)) bad.push("no game: " + name(a));
}
const has = (a, how, b) => D.links.some(l => D.nodes[l[0]][0] === a && l[3] === how && D.nodes[l[1]][0] === b);
for (const [a, how, b] of [["The Shaper", "is fought in", "The Shaper's Realm"], ["Diamora, Song of Death", "is fought in", "Singing Caverns"], ["Lioneye's Watch", "is in", "Act 1, Path of Exile"], ["The Ardura Caravan", "is in", "Act 2, Path of Exile 2"], ["The Caged Brute", "is a quest in", "Act 1, Path of Exile"], ["The Caged Brute", "names", "Brutus, Lord Incarcerator"], ["Treacherous Ground", "is a quest in", "Act 1, Path of Exile 2"]]) if (!has(a, how, b)) bad.push(a + " " + how + " " + b);
// The foot of every page has the same five links, each with its icon
for (const f of ["index.html", "credits.html", "graph/index.html"]) { const n = (readFileSync(join(root, f), "utf8").match(/<li><a [^>]*><svg class="ic[^]*?<\/svg>(Name Generator|Name Graph|Credits And Data Sources|Report A Problem|Source Code)<\/a>/g) || []).length; if (n !== 5) bad.push(f + " has " + n + " links with icons"); }
// An id inside :is() outranks every class rule, such as one that hides a button
if (/:is\([^)]*#[^{]*\{[^}]*display:/.test(readFileSync(join(root, "graph/graph.css"), "utf8"))) bad.push("a rule with an id inside :is() sets display");
// Each button is there once, with one icon of its own
{ const page = readFileSync(join(root, "graph/index.html"), "utf8"); for (const w of ["Surprise Me"]) { const n = page.split(w + "</button>").length - 1, one = new RegExp("<button[^>]*><svg class=\"ic\"(?:(?!<svg|<button)[^])*</svg>" + w + "</button>").test(page); if (n !== 1 || !one) bad.push(w + " is there " + n + " times, or without its icon"); } }
// One way back to the whole map, the same beside every page
if (readFileSync(join(root, "graph/graph.js"), "utf8").split("Whole Map</button>").length !== 2) bad.push("Whole Map is not made in one place");
// Every other name in our data can be looked up: none missing, none there twice
require(join(root, "graph/rest.js")); const R = window.NOE_REST, more = R.groups.flatMap(([c, g, l]) => l.split("|").map(n => [n, c, g])), total = D.nodes.length + more.length, low = s => s.replace(/^The /, "").toLowerCase();
require(join(root, "graph/talk.js")); for (const [i, l] of Object.entries(window.NOE_TALK)) for (const [w, by, text, g] of l) if (+i >= total || w >= total || !by || !text || ![1, 2].includes(g) || /[<>{}]|\bDNT\b/.test(text)) bad.push("untidy talk of " + (D.nodes[i] || i)[0]);
// Leagues: what came out with each, who you meet there, and nobody from another league
for (const [a, how, b] of [["The Benevolent Dreamer", "is", "Chayula, Who Dreamt"], ["Acolyte of Chayula", "can become", "Archon of Chayula"], ["Monk", "is claimed as a son by", "The Benevolent Dreamer"], ["Kulemak", "claims", "Lich"], ["Lich", "can become", "Abyssal Lich"], ["Grip of Kulemak", "is named after", "Kulemak"], ["Heart of the Blight", "is the heart of", "The Blight"], ["Core of the Blight", "belongs to", "The Blight"], ["The Maven", "raised from the dead", "Baran, The Crusader"], ["Freya Hartlin", "is a disguise of", "Tangmazu, the Raven Trickster"], ["Tujen", "knows", "Freya Hartlin"], ["Tangmazu, the Raven Trickster", "fooled", "Tujen"], ["Dark Mists", "is given by", "Tujen"], ["Tangmazu, the Raven Trickster", "is the brother of", "Ralakesh"], ["Clear Oil", "is used by", "Cassia"], ["Liquid Envy", "comes from", "Delirium"], ["Liquid Envy", "is used at", "The Withered Willow"], ["Captain Hartlin", "warns you about", "Tangmazu, the Raven Trickster"], ["Blighted Delirium Orb", "comes from", "Delirium"], ["Clear Oil", "comes from", "Blight"], ["Headhunter", "has the base type", "Leather Belt"], ["Enfolding Dawn", "has the base type", "Pilgrim Vestments"], ["Mageblood", "came out with", "Scourge"], ["Mageblood", "came out with", "Runes of Aldur"], ["Headhunter", "came out with", "Nemesis"], ["Cinderswallow Urn", "came out with", "Betrayal"], ["Karst", "appears in", "Heist"], ["Catarina, Master of Undeath", "appears in", "Betrayal"], ["Zilquapa, Architect of the Breach", "appears in", "Incursion"], ["Kosis, The Revelation", "appears in", "Delirium"], ["Kingsmarch", "is part of", "Settlers of Kalguur"], ["Heist", "came after", "Harvest"], ["Fate of the Vaal", "came after", "Rise of the Abyssal"]]) if (!has(a, how, b)) bad.push(a + " " + how + " " + b);
if (has("Zilquapa, Architect of the Breach", "appears in", "Breach") || has("Kosis, The Revelation", "appears in", "Affliction")) bad.push("in the wrong league");
const baseOf = new Set(D.links.filter(l => l[2] === 17).map(l => l[0])), noBase = D.nodes.map((n, i) => i).filter(i => D.cats[D.nodes[i][1]][3] === "unique" && !baseOf.has(i) && !/^Foulborn |^Tears of Entropy$/.test(D.nodes[i][0]));      // Tears of Entropy is a name with no item behind it
if (noBase.length > 16) bad.push(noBase.length + " uniques without a base");
// What a fact says is a tie as well: bases by what they ask for and what they are, classes by what they start with
{ const says = D.says || [], all = new Set(D.about.flatMap(([to, , how, l]) => { let at = 0; return l.split(" ").map(d => D.nodes[at += parseInt(d, 36)][0] + "|" + says[how][1] + "|" + D.nodes[to][0]); })), more2 = (a, how, b) => all.has([a, how, b].join("|")) || has(a, how, b);
  for (const [a, how, b] of [["Honed Dagger", "asks for", "Dexterity"], ["Honed Dagger", "asks for", "Intelligence"], ["Honed Dagger", "is a kind of", "Dagger"], ["Marauder", "is a class of", "Strength"], ["Shadow", "is a class of", "Intelligence"], ["Greater Chaos Orb", "is a tier of", "Chaos Orb"], ["Pooled Resources", "can come from", "Elegant Hubris"]]) if (!more2(a, how, b)) bad.push("not joined: " + a + " " + how + " " + b);
  // Names looked up by hand (data/found-ties.txt): a keyword and what brings it, a quest item and who asks for it, a writing and where it hangs, a cosmetic and its class. The item called Pale Sovereign's Demand, not a second page
  for (const [a, how, b] of [["Bitterblood", "comes from", "Veil of Flesh"], ["Legacy of Topaz", "is a", "Mage's Legacy"], ["Black Venom", "is asked for by", "Silk"], ["The Paragon", "is found in", "Plaza of Patrons"], ["Dank Den", "was a mission area of", "Tora, the Culler"], ["Zodiac Dragon Witch", "is made for the", "Witch"], ["Osteomancy", "comes from", "Pale Sovereign's Demand"], ["Resolute Technique", "is a passive on the", "Skill Tree"], ["Vivid Memories", "is a passive on the", "Atlas Tree"], ["Resolute Technique", "is a kind of", "Keystone"], ["Mule", "is a", "Character"], ["Respec", "takes back points on the", "Skill Tree"], ["Map Device", "opens the", "Atlas"], ["Map Device", "came to hideouts in", "Forsaken Masters"], ["Legacy of Phrecia", "puts content in your maps with an", "Idol"], ["Kamasan Idol", "is a kind of", "Idol"], ["Abyss Scarab", "is a kind of", "Scarab"], ["Scarab", "turned into a", "Thread"]]) if (!more2(a, how, b)) bad.push("not joined: " + a + " " + how + " " + b);
  if (D.nodes.filter(n => n[0] === "Pale Sovereign's Demand").length !== 1) bad.push("Pale Sovereign's Demand has more than one page");
  if (more.length > 150) bad.push(more.length + " names with nothing joined to them"); }
// Legacy of Phrecia: nineteen ascendancies of its own, and what shares a name with one of them keeps its page. The Maji's Warden isn't the Ranger's
{ const events = D.nodes.filter(n => D.cats[n[1]][3] === "event").map(n => n[0]); if (events.length !== 19) bad.push(events.length + " ascendancies of an event");
  for (const [a, how, b] of [["Marauder", "can become", "Antiquarian"], ["Feathered Scales", "is a passive of", "Wildspeaker"], ["Harbinger", "is only in", "Legacy of Phrecia"], ["Servant of Arakaali", "is named after", "Arakaali"], ["Kamasan Idol", "comes from", "Legacy of Phrecia"]]) if (!has(a, how, b)) bad.push("not joined: " + a + " " + how + " " + b);
  if (has("Detect Evil", "is a passive of", "Warden")) bad.push("the wrong Warden"); if (has("Dissolution", "can come from", "Lethal Pride")) bad.push("Dissolution is the event's, not a jewel's"); }
const leagues = D.nodes.map((n, i) => i).filter(i => D.cats[D.nodes[i][1]][3] === "league"); if (leagues.length < 48) bad.push("only " + leagues.length + " leagues");
for (const i of leagues) if (!/^(Standard|Hardcore|Ruthless)$/.test(name(i)) && !D.places.some(p => p[0] === i)) bad.push("no date for " + name(i));
const listed = new Set([...D.nodes.map(n => low(n[0])), ...more.map(n => low(n[0])), ...D.also.map(a => low(a[1]))]), firsts = new Set([...D.nodes, ...more].map(n => low(n[0].split(", ")[0])));
for (const w of ["Enfolding Dawn", "Andvarius", "Hope", "Colossal Bonestalker", "Divine Orb", "Fireball", "Heavy Belt", "Chaos Inoculation"]) if (!listed.has(low(w))) bad.push("cannot find " + w);
for (const e of require("./load.js").entries) if (!["quote", "concept", "meta", "build", "own"].includes(e.cat) && !listed.has(low(e.name)) && !firsts.has(low(e.name)) && !D.nodes.some(n => n[0].toLowerCase().includes(e.name.toLowerCase()))) bad.push("not listed: " + e.name);
if (new Set(more.map(n => n[0] + n[1])).size !== more.length) bad.push("a name listed twice");
for (const [n, c] of more) if (!n || !R.cats[c] || /[<>{}]|\bDNT\b/.test(n)) bad.push("untidy name: " + n);
// The Kalguur: the old heroes' families, their kings, who trades for what, and what leads to whom
for (const [a, how, b] of [["Rog", "is a descendant of", "Owen"], ["Tujen", "is a descendant of", "Annest"], ["Gwennen", "is a descendant of", "Annest"], ["Owen", "is the son of", "Uhtred, the Stardrinker"], ["Olroth, Origin of the Fall", "leads", "Knights of the Sun"], ["Olroth, Origin of the Fall", "slew", "The Empty-Eyed Fiend"], ["King Aldur", "was the first king of", "Kalguur"], ["King Cadigan the Fourth", "is the son of", "King Cadigan the Third"], ["Aegis Aurora", "bears the words of", "King Aldur"], ["The Honoured Dead", "bears the words of", "King Cadigan the Fourth"],
  ["Grand Order Artifact", "is traded to", "Rog"], ["Lesser Sun Artifact", "is traded to", "Dannig"], ["Vorana's Saga", "opens the way to", "Vorana, Last to Fall"], ["Kalguur", "is on", "Middengard"], ["Shattered Triskelion", "is what is left of", "Triskelion Flame"], ["Knight of the Sun", "is one of", "Knights of the Sun"], ["Aldur's Saga", "is named after", "King Aldur"]]) if (!has(a, how, b)) bad.push([a, how, b].join(" "));
if (has("Priest of the Sun", "is one of", "Knights of the Sun") || D.links.some(l => l[2] === 19 && / Artifact$/.test(name(l[0])) && l[5] !== 0 && l[5] !== 1)) bad.push("the wrong order, or the wrong game, for the Kalguur");
for (const w of ["Alva Valai", "Jun Ortoi", "Grisham Hartlin"]) if (!D.also.some(a => a[1] === w)) bad.push("cannot find " + w);
const helena = D.lines.find(l => l[1] === "Helena"); if (!helena || name(helena[2]) !== "Helena") bad.push("Helena's lines do not lead to her");
const met = (who, where) => D.links.some(l => l[2] === 9 && name(l[0]).startsWith(who) && name(l[1]) === where);
for (const [w, p] of [["Tarkleigh", "Lioneye's Watch"], ["Hillock", "The Twilight Strand"], ["Una", "Clearfell Encampment"], ["Beira", "Clearfell"], ["Leitis", "Clearfell Encampment"], ["Kurai", "The Rogue Harbour"]]) if (!met(w, p)) bad.push(w + " is not in " + p);
const kind = w => D.nodes.filter(n => n[0] === w).map(n => D.cats[n[1]][3]).join();
for (const [w, k] of [["Ardura", "faction"], ["The Ardura Caravan", "place"], ["Azak", "faction"], ["The Azak Bog", "place"], ["Orok", "faction"]]) if (kind(w) !== k) bad.push(w + " is a " + kind(w));
const both = D.links.filter(l => l[2] === 0 && l[5] !== 1).length; if (both < 150) bad.push("only " + both + " ties between people in PoE2");
for (const [text, , , named] of D.lines) for (const [i, len, n] of named) if (!D.nodes[n] || !name(n).split(/[ ,]+/).some(w => text.substr(i, len).split(" ").includes(w))) bad.push("a wrong link: " + text.substr(i, len));
for (const [text, , , named] of D.lines) for (const [i, len, n] of named) if (/^(Third|Fourth|Fiend|Flame|Royal)$/.test(text.substr(i, len))) bad.push("a word taken for a name: " + text.substr(i, len) + ", " + name(n));
for (const [text, by] of D.lines) if (!text || !by || /[<>{}]|\bDNT\b|undefined/.test(text + by)) bad.push("untidy line: " + text.slice(0, 50));
const joined = (a, b, how) => D.links.some(l => ((name(l[0]) === name(find(a)) && name(l[1]) === name(find(b)) && l[3] === how) || (name(l[1]) === name(find(a)) && name(l[0]) === name(find(b)) && l[4] === how)));
for (const [a, how, b] of [["Kaom", "slew", "Akoya"], ["Akoya", "was slain by", "Kaom"], ["Zana", "is the daughter of", "Valdo"], ["The Coven Queen", "leads", "The Covenites"], ["Mora", "is", "The Coven Queen"], ["Sin", "is the brother of", "Innocence"], ["Hinekora", "imprisoned", "Kitava"], ["Headhunter", "names", "Kaom"]]) if (!joined(a, b, how)) bad.push([a, how, b].join(" "));
for (const g of ["Kitava", "Sin", "Innocence", "Solaris", "Lunaris", "Hinekora", "Tukohama"]) if (D.cats[D.nodes[find(g)][1]][0] !== "God") bad.push(g + " is a god");
const seen = new Set(); for (const n of D.nodes) { const k = n[0] + n[1]; if (seen.has(k)) bad.push("twice: " + n[0]); seen.add(k); }
const css = readFileSync(join(root, "graph/index.html"), "utf8"); if (/wiki/i.test(css + readFileSync(join(root, "graph/graph.js"), "utf8"))) bad.push("a wiki named outside the credits");
// Pages for the kinds of names, the regions, the stories and the search have addresses of their own, which no name was given
for (const i of [...Object.values(D.ids), ...Object.values(R.ids)]) if (/^(?:all|region|story)-|^lore$/.test(i)) bad.push(i + " is the address of a name and may be that of another page");
// The stories: as data/stories.txt has them, every step a tie of the graph with its line
require(join(root, "graph/stories.js")); const told = readFileSync(join(root, "data/stories.txt"), "utf8").split(/\r?\n/).filter(l => l && !l.startsWith("//")), steps = window.NOE_STORIES.flatMap(s => s[1]), first = i => name(i).split(", ")[0];
if (told.filter(l => l[0] === "[").map(l => l.slice(1, -1)).join() !== window.NOE_STORIES.map(s => s[0]).join() || told.filter(l => l[0] !== "[").join() !== steps.map(([a, does, b]) => [first(a), does, first(b)].join(" | ")).join()) bad.push("graph/stories.js is not data/stories.txt: node tools/build-stories.mjs");
for (const [a, does, b] of steps) if (!D.links.some(l => l[6] >= 0 && (l[0] === a && l[1] === b && l[3] === does || l[1] === a && l[0] === b && l[4] === does))) bad.push("a step of a story without its line: " + first(a) + " " + does + " " + first(b));
// Tracing, with the page's own code: no change of game at a place or an item, no name twice, and leagues only when nothing else joins them
const page = readFileSync(join(root, "graph/graph.js"), "utf8"), cut = (a, b) => { const i = page.indexOf(a), j = page.indexOf(b, i); if (i < 0 || j < 0) throw new Error("graph.js has changed: " + a); return page.slice(i, j); };
const { N, ways } = new Function("D", '"use strict";' + cut("const PEOPLE", "const GROUPS") + cut("const COST", "for (const [i, l] of D.places)") + "let game = 0;" + cut("const inGame", "const ties") + cut("const passed", "const wayTo") + "return { N, ways };")(D);
const people = N.filter(n => n.alive && n.out.length > 1), one = w => N.filter(n => n.short === w).sort((a, b) => b.out.length - a.out.length)[0]; let seed = 7; const dice = () => people[Math.floor((seed = seed * 16807 % 2147483647) / 2147483647 * people.length)];
const pairs = [["Doryani", "Faustus"], ["Acolyte of Chayula", "The Maven"], ["Mageblood", "Headhunter"]].map(p => p.map(one)); while (pairs.length < 150) { const a = dice(), b = dice(); if (a !== b) pairs.push([a, b]); }
for (const [a, b] of pairs) {
  const all = ways(a, b), is = a.short + " to " + b.short; if (all.length > 3) bad.push("too many paths, " + is);
  all.forEach((steps, i) => {
    let g = 0; const had = new Set([a]);
    for (const o of steps) { if (g && o.game && o.game !== g) bad.push("changes game on the way, " + is); if (had.has(o.to)) bad.push("the same name twice, " + is); had.add(o.to); g = o.to.alive ? 0 : o.game || g; }
    if (steps[steps.length - 1].to !== b) bad.push("does not arrive, " + is);
    if (i && steps.slice(0, -1).some(o => /^(League|Expansion|Act)$/.test(o.to.kind))) bad.push("another path by a league, " + is);
  });
}
if (ways(one("Acolyte of Chayula"), one("The Maven")).length < 2) bad.push("only one path to The Maven");
for (const l of D.links) if (l[2] === 19 && (/ Oil$/.test(name(l[0])) ? l[5] !== 1 : /^Ancient Liquid/.test(name(l[0])) || /Liquid/.test(name(l[0])) && l[5] !== 2)) bad.push("anointing in the wrong game: " + name(l[0]));
if (has("Tujen", "appears in", "Delirium") || !D.also.some(a => /Tekaru/.test(a[1]))) bad.push("Tangmazu's other names, or Tujen in the wrong league");
// Every name the generator links to has its page: by kind and name, or as js/graph-names.js says
{
  const g = require("./load.js"); require(join(root, "js/graph-names.js"));
  const slug = s => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), here = new Set(D.nodes.map(n => D.cats[n[1]][3] + ":" + slug(n[0]))), to = window.NOE_GRAPH_NAMES;
  for (const [cat, , l] of R.groups) for (const n of l.split("|")) here.add(cat + ":" + slug(n));
  let none = 0, all = 0;
  for (const e of g.entries) if (!e.hidden && !/^(?:own|quote|concept|meta|build)$/.test(e.cat)) { const key = e.cat + ":" + slug(e.name), at = to[key + ":" + e.game] ?? to[key] ?? key; all++; if (!at) none++; else if (!here.has(at)) bad.push("no page for " + e.name + " (" + e.cat + ")"); }
  if (all < 15000 || none > 60) bad.push(none + " of " + all + " names without a page");
  for (const k of ["god:kitava", "boss:kitava:1"]) if (to[k] !== "god:kitava-the-insatiable") bad.push(k + " leads to " + to[k]);
}
// Every tie between two regions has a road (tools/graph-lanes.mjs), and the roads keep out of the middle of regions they only pass
{
  const at = new Map(D.map.at.map(([i, x, y, , g]) => [i, { x, y, g }])), roads = new Map(D.map.lanes.map(([a, b, ...w]) => [a + " " + b, w])), wanted = new Map(D.links.filter(([a, b]) => at.has(a) && at.has(b) && at.get(a).g !== at.get(b).g).map(([a, b]) => [Math.min(a, b) + " " + Math.max(a, b), [a, b]])), R = D.map.regions.map(([x, y], g) => { const far = [...at.values()].filter(p => p.g === g).map(p => Math.hypot(p.x - x, p.y - y)).sort((a, b) => a - b); return { x, y, r: far[Math.floor(far.length * 0.9)] }; });
  const { tightest } = require(join(root, "tools/graph-lanes.mjs"));
  let straight = 0, long = 0, through = 0, points = 0, sharp = Infinity;
  if (roads.size !== wanted.size) bad.push(roads.size + " roads for " + wanted.size + " that are needed");
  wanted.forEach(([a, b]) => {
    if (!roads.has(a + " " + b)) [a, b] = [b, a];
    const p = at.get(a), q = at.get(b), w = roads.get(a + " " + b); if (!w) { bad.push("no road: " + name(a) + " to " + name(b)); return; }
    const line = [[p.x, p.y]]; let [x, y] = [p.x, p.y], u = 0, v = 0; straight += Math.hypot(p.x - q.x, p.y - q.y);
    for (let k = 0; k < w.length; k += 2) { u += w[k] / 4; v += w[k + 1] / 4; long += Math.hypot(u - x, v - y); x = u; y = v; line.push([u, v]); points++; if (R.some((r, g) => g !== p.g && g !== q.g && r.r > 60 && Math.hypot(r.x - x, r.y - y) < r.r * 0.5)) through++; }
    long += Math.hypot(q.x - x, q.y - y); line.push([q.x, q.y]); const r = tightest(line); sharp = Math.min(sharp, r); if (r < 12) bad.push("a sharp turn: " + name(a) + " to " + name(b));
  });
  if (long > straight * 1.45) bad.push("roads are " + Math.round(long / straight * 100 - 100) + "% longer than straight lines");
  if (through > points * 0.03) bad.push(through + " of " + points + " points of roads in the middle of another region");
  setImmediate(() => console.log("       roads", roads.size, "longer by", Math.round(long / straight * 100 - 100) + "%", "through a region", through, "of", points, "tightest turn", Math.round(sharp)));
}
console.log((bad.length ? "bad " + bad.length + " " + bad.slice(0, 8).join("; ") : "ok") + " " + D.nodes.length + " names, " + D.links.length + " ties, " + D.lines.length + " lines");
