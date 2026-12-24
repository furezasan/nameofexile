// Divination cards: every one in the game files can be picked, and typing its name without "The" finds it too. The Void is a card, Void is the emptiness
const g = require("./load.js"), bad = [], cards = g.entries.filter(e => e.cat === "card"), have = new Set(cards.map(e => e.name));
const file = require("path").join(__dirname, "../tools/raw/repoe1-items.json");
if (!require("fs").existsSync(file)) { console.log("ok | skipped: it needs the game files that tools/fetch-repoe.mjs downloads"); process.exit(0); }
const raw = Object.values(require(file)).filter(v => v.item_class === "DivinationCard" && v.release_state === "released").map(v => v.name);
for (const n of new Set(raw)) if (!have.has(n)) bad.push("no card " + n);
for (const e of cards) for (const q of [e.name, e.name.replace(/^The /, "")]) if (!g.search(q, "1", 12).includes(e)) bad.push(q + " does not find " + e.name);
const show = {}, of = (n, cat) => g.entries.find(e => e.name === n && e.cat === cat);
for (const [n, cat] of [["The Void", "card"], ["Void", "concept"], ["Loyalty", "card"], ["Death", "card"], ["The Leviathan", "card"], ["Magnum Opus", "card"]]) {
  const e = of(n, cat); if (!e) { bad.push("missing " + n); continue; }
  const s = new Set(); for (let i = 0; i < 30; i++) { const r = g.generate({ game: "1", cls: "any", tone: ["epic", "mixed", "silly"][i % 3], chips: [e.id], avoid: [] }); if (r) s.add(r.name); }
  if (s.size < 25) bad.push(n + " only " + s.size + " different of 30"); show[n + " " + cat] = [...s].join(" ");
}
if (process.argv[2]) for (const k in show) console.log(k + ": " + show[k]);
console.log((bad.length ? "bad " + bad.slice(0, 12).join("; ") : "ok") + " | " + cards.length + " cards");
if (bad.length) process.exitCode = 1;
