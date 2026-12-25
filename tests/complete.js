// Nothing lost: what the game files name can be found in the generator, all of that is on the graph too, and the ties players look for are there
const fs = require("node:fs"), { join } = require("node:path"), g = require("./load.js"), bad = [], root = join(__dirname, "..");
for (const f of ["graph/data.js", "graph/rest.js"]) require(join(root, f));
const G = window.NOE_GRAPH, R = window.NOE_REST, flat = s => s.normalize("NFD").replace(/[^A-Za-z]/g, "").toLowerCase().replace(/^the/, "");
const onGraph = new Set([...G.nodes.map(n => n[0]), ...G.also.flatMap(([, w]) => w.split(" / ")), ...R.groups.flatMap(x => x[2].split("|"))].flatMap(n => [flat(n), flat(n.split(", ")[0])])), here = new Set(g.entries.filter(e => !e.hidden).map(e => flat(e.name)));

// Every name of the game's in the generator has its place on the graph
const OURS = new Set(["quote", "concept", "meta", "build", "own"]), off = g.entries.filter(e => !e.hidden && !OURS.has(e.cat) && !onGraph.has(flat(e.name)) && !onGraph.has(flat(e.name.split(", ")[0])));
if (off.length > 3) bad.push(off.length + " not on the graph: " + off.slice(0, 8).map(e => e.name).join(", "));

// The names in the downloaded files, where there are any
const raw = f => { const p = join(root, "tools/raw", f); return fs.existsSync(p) ? fs.readFileSync(p, "utf8") : ""; }, JUNK = /DNT|UNUSED|DO NOT USE|Playtest|^Random |^Vaal Split Arrow$|[0-9:(\[]/;
const core = []; const want = (v, l) => { for (const n of new Set(l)) if (n && !JUNK.test(n)) core.push([v, n]); };
for (const v of ["1", "2"]) {
  want(v, [...raw(`pob${v}-gems.lua`).matchAll(/\n\t\tname = "([^"]+)"/g)].map(m => m[1].replace(/ Support$/, "")));
  want(v, JSON.parse(raw(`poe${v}-unique.json`) || "[]").map(x => x.name)); want(v, JSON.parse(raw(`poedb${v}-uniquebases.json`) || "[]").map(x => x[0]));
  want(v, JSON.parse(raw(`poedb${v}-quests.json`) || "[]").map(x => x.name)); want(v, JSON.parse(raw(`poedb${v}-monsters.json`) || "[]").map(x => x.name));
}
const gone = core.filter(([, n]) => !here.has(flat(n))); if (gone.length > 12) bad.push(gone.length + " of " + core.length + " missing: " + gone.slice(0, 30).map(x => x[1]).join(", "));

// Found by typing it, as the game writes it too
for (const [q, v, name] of [["Vaal Grace", "1", "Vaal Grace"], ["life mastery", "1", "Life Mastery"], ["Shavronne's Journal", "1", "Shavronne's Journal"], ["kitava's hunger", "1", "Kitava's Hunger"], ["Alpine Hideout", "1", "Alpine Hideout"], ["Letter to Dominus", "2", "Letter to Dominus"], ["Awakened Spell Echo Support", "1", "Awakened Spell Echo"], ["Dunes Map", "1", "Dunes"], ["Lesser Storm Rune", "2", "Storm Rune"], ["Gilded Breach Scarab", "1", "Breach Scarab"], ["Added Fire Damage Support", "1", "Added Fire Damage"], ["You're the crazy one!", "1", "You're the crazy one"], ["Splinter of Xoph", "1", "Splinter of Xoph"], ["Exalted Shard", "1", "Exalted Shard"], ["Breaking the Unbreakable", "1", "Breaking the Unbreakable"], ["Vasya, the Mistbound", "2", "Vasya, the Mistbound"], ["Cast on Freeze", "2", "Cast on Freeze"], ["Uncut Spirit Gem", "2", "Uncut Spirit Gem"], ["It That Fled", "1", "It That Fled"]]) { const e = g.search(q, v, 3)[0]; if (!e || flat(e.name) !== flat(name)) bad.push(q + " finds " + (e && e.name)); }
for (const [q, v, name] of [["unfolding dawn", "2", "Enfolding Dawn"], ["magebood", "1", "Mageblood"], ["headhuntr", "1", "Headhunter"], ["hinekoras luck", "1", "Hinekora's Lock"]]) if ((g.search(q, v, 1)[0] || {}).name !== name) bad.push(q + " does not find " + name);      // a letter or two off
if (g.search("zzzzqq", "1", 5).length) bad.push("nonsense finds something");
if (!/Lunaris/.test((g.search("soul of lunaris", "1", 1)[0] || {}).name)) bad.push("soul of lunaris");
const some = g.entries.filter(e => !e.hidden && !OURS.has(e.cat) && e.cat !== "mtx"), step = Math.floor(some.length / 350), lost = []; for (let i = 0; i < some.length; i += step) { const e = some[i]; if (!g.search(e.name, e.game === "b" ? "1" : e.game, 12).some(x => x.name === e.name)) lost.push(e.name); }
if (lost.length) bad.push("not found by their own name: " + lost.join(", "));

// Ties: a card and its prize, a gem and its other form, a unique and what it grants, a shard and its orb, a boss's way in
const at = new Map(); G.nodes.forEach((n, i) => { if (!at.has(n[0])) at.set(n[0], []); at.get(n[0]).push(i); }); const pairs = new Set(G.links.flatMap(l => [l[0] + "," + l[1], l[1] + "," + l[0]])), tied = (a, b) => (at.get(a) || []).some(x => (at.get(b) || []).some(y => pairs.has(x + "," + y)));
for (const [a, b] of [["The Doctor", "Headhunter"], ["Letter to Dominus", "Piety, the Abomination"], ["Malachai's Journal", "Malachai, The Nightmare"], ["Kitava's Hunger", "Hinekora"], ["Remembrance", "Sanctum"], ["Captured Soul of Thraxia", "Thraxia"], ["The Sephirot", "Divine Orb"], ["Vaal Grace", "Grace"], ["Awakened Spell Echo", "Spell Echo"], ["Exalted Shard", "Exalted Orb"], ["Mirror Shard", "Mirror of Kalandra"], ["Splinter of Xoph", "Xoph's Breachstone"], ["Splinter of Tul", "Breach"], ["Ceremonial Voidstone", "The Maven"], ["The Feared", "The Maven"], ["Naval Contract", "Heist"], ["Niko's Mine", "Delve"], ["Crown of Thorns", "Pain Attunement"], ["Heist Contract", "Heist"]]) if (!tied(a, b)) bad.push(a + " is not tied to " + b);

// Letters and journals: all there, their whole text on the page
const letters = g.entries.filter(e => e.cat === "writing"); if (letters.length < 240) bad.push("only " + letters.length + " letters");
const masteries = g.entries.filter(e => e.cat === "notable" && e.desc.startsWith("Passive mastery")); if (masteries.length < 60) bad.push("only " + masteries.length + " masteries");
const said = fs.readFileSync(join(root, "graph/talk.js"), "utf8"); for (const t of ["Dear Shavronne", "Transcribed by Irwen of Theopolis", "The sceptre is a success"]) if (!said.includes(t)) bad.push("no text: " + t);

// Stats: every one can be picked, and is on the graph as a stat, tied to something or not
const statsOn = new Set([...G.nodes.filter(n => G.cats[n[1]][3] === "stat").map(n => n[0]), ...R.groups.filter(x => x[0] === "stat").flatMap(x => x[2].split("|"))]), stats = g.entries.filter(e => e.kind === "Stat");
if (stats.length < 100) bad.push("only " + stats.length + " stats"); for (const n of [...stats.map(e => e.name), "Movement Speed", "Light Radius", "Recoup", "Stun Threshold"]) if (!statsOn.has(n)) bad.push(n + " is not a stat on the graph");

// Item bases: every one in the game files, whether or not a unique is made on it
const allNames = new Set(g.entries.map(e => flat(e.name))), dirB = join(root, "tools/raw/bases");
if (fs.existsSync(dirB)) for (const f of fs.readdirSync(dirB)) for (const b of fs.readFileSync(join(dirB, f), "utf8").split(/(?=itemBases\[")/).slice(1)) { const n = (/^\tname = "([^"]+)"/m.exec(b) || /itemBases\["([^"]+)"/.exec(b))[1].replace(/ \(.*\)$/, ""); if (!allNames.has(flat(n))) bad.push("no base " + n); }
if (g.entries.filter(e => e.cat === "base").length < 2800) bad.push("item bases are missing");

for (const [w, n] of [["Foulborn", 250], ["Synthesised", 850], ["Runeforged", 500], ["Runemastered", 200]]) { const l = g.entries.filter(e => e.name.startsWith(w + " ") && ["base", "unique"].includes(e.cat)); if (l.length < n) bad.push("only " + l.length + " " + w); }

// Krillson and the fishing
{ const at = n => G.nodes.findIndex(x => x[0] === n), ties = n => G.links.filter(l => l[0] === at(n) || l[1] === at(n)).length; for (const [n, c] of [["Krillson, Master Fisherman", 15], ["Fishing", 25], ["Fishing Rod", 9], ["Claim Fish Reward", 2]]) if (at(n) < 0 || ties(n) < c) bad.push(n + " has only " + ties(n) + " connections"); }

// Someone you never fight gets no boss words, Krillson gets his tackle, and Hellmaster says nothing about him
{ const e = g.entries.find(e => /^Krillson,/.test(e.name)), o = []; for (let i = 0; i < 300; i++) { const r = g.generate({ game: "1", cls: "any", asc: null, tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: o.slice(-40) }); if (r) o.push(r.name); }
  const n = re => o.filter(x => re.test(x)).length; if (n(/Skull|Scar(?![a-z])|Spine|Throat|Nemesis|Tyrant|Slayer/) > 6) bad.push("Krillson gets boss words"); if (n(/^[A-Z][a-z]+master$/) > 9) bad.push("too many bare masters: " + n(/^[A-Z][a-z]+master$/)); if (n(/Hook|Bait|Tackle|Net|Rod|Catch|Harpoon|Angler|Pier|Herring|Fish(?!erman)/) < 15) bad.push("Krillson has no tackle"); if (new Set(o).size < 268) bad.push("Krillson repeats"); }

// Whole lines: all there however long, and phrases of them get into names
{ const lines = ["1", "2"].map(v => String(window.NOE_LINES[v])).join("\n"); if (lines.length < 3e6) bad.push("lines are missing: " + lines.length); if (!lines.split("\n").some(l => l.length > 600)) bad.push("long lines are cut short");
  const e = g.entries.find(e => e.name === "Einhar"), o = []; for (let i = 0; i < 150; i++) o.push(g.generate({ game: "1", cls: "any", asc: null, tone: "mixed", chips: [e.id], avoid: o.slice(-30).map(r => r.name) }));
  if (!o.some(r => r.parts.some(p => p.source && p.source.id >= 100000))) bad.push("no name from a long line"); if (!g.search("Red Herrings annoy", "1", 5).length) bad.push("a long line can't be searched"); }

// Concepts: names join them by themselves, and nothing that only looks alike does
{ const at = n => G.nodes.findIndex(x => x[0] === n && G.cats[x[1]][3] === "term"), of = n => { const i = at(n); return new Set(G.links.filter(l => l[0] === i || l[1] === i).map(l => G.nodes[l[0] === i ? l[1] : l[0]][0])); };
  if (G.nodes.filter(n => G.cats[n[1]][3] === "term").length < 75) bad.push("concepts are missing");
  for (const [t, l] of [["Fishing", ["Krillson, Master Fisherman", "The Fishmonger", "Fishing Rod"]], ["Sailing", ["Captain Fairgraves"]], ["Smithing", ["The Anvil"]], ["Execution", ["The Executioner"]], ["Fish", ["Krillson, Master Fisherman", "Exotic Fish", "Fishing", "Water"]], ["Water", ["Sea", "Lakes", "Rivers"]], ["Nets", ["Simple Rope Net"]], ["Boats", ["Shipyard"]], ["Crabs", ["King Crab's Claw", "Cave Crab"]], ["Wolves", ["Fungal Wolf"]]]) for (const n of l) if (!of(t).has(n)) bad.push(n + " is not in " + t);
  for (const [t, n] of [["Priesthood", "Monkey"], ["Music", "Harpy"], ["Royalty", "Kingsmarch"], ["Witchcraft", "The Covenant"], ["Birds", "The Ravenous God"], ["Marshes", "Marshal of Divinity"], ["Worms", "Life Leech"], ["Lakes", "Oath of Spring"], ["Sea", "Blast Waves"]]) if (of(t).has(n)) bad.push(n + " is in " + t); }

// Krillson names his fish from time to time, and body parts draw no lines
{ const e = g.entries.find(e => /^Krillson,/.test(e.name)); let n = 0; const o = []; for (let i = 0; i < 300; i++) { const r = g.generate({ game: "1", cls: "any", asc: null, tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: o.slice(-6) }); o.push(r.name); if (r.parts.some(p => p.source && p.source.id !== e.id && /fish|herring|shark|minnow|angl/i.test(p.source.name))) n++; } if (n < 6 || n > 75) bad.push("Krillson's fish: " + n + " of 300");
  if (G.nodes.some(x => G.cats[x[1]][3] === "term" && /^(Claws?|Pincers?|Fangs?|Paws?)$/.test(x[0]))) bad.push("a body part is on the graph"); }

console.log(bad.length ? "FAILED " + bad.join(" | ") : "ok " + core.length + " names from the game files, " + some.length + " searched and on the graph");
