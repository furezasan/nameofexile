// What things are linked to comes from their own game and their current mods. "bad 0" passes
const g = require("./load.js"), around = (n, v) => new Set(g.around(g.entries.find(e => e.name === n && e.cat === "unique").id, v).flatMap(m => [...m.n, ...m.a]));
const CHECKS = [      // [unique, game, words it has, words it must not have]
  ["Mageblood", "2", "Sapphire Ruby Quicksilver Frostbitten Thunder", "Tincture Potion Flask Elixir Drinker Flicker Current"],
  ["Mageblood", "1", "Tincture Frost Flame", "Quicksilver Thunder"],
  ["Elevore", "2", "Charm Talisman", "Flask Elixir Tincture"],
  ["Amor Mandragora", "2", "Effigy Pelt", "Pendant Locket Charm"],      // a talisman is a weapon in PoE2
  ["Eyes of the Greatwolf", "1", "Effigy Pendant", "Charm Hide"],
  ["Split Personality", "2", "Schism", "Aegis Bulwark"],
  ["Darkness Enthroned", "1", "Hollow", "Tincture Bulwark"]
];
let bad = 0;
for (const [n, v, has, not] of CHECKS) { const w = around(n, v), off = has.split(" ").filter(x => !w.has(x)).map(x => "no " + x).concat(not.split(" ").filter(x => w.has(x)).map(x => "has " + x)); bad += off.length; if (off.length) console.log("bad link", n, "PoE" + v + ":", off.join(", ")); }
const id = g.entries.find(e => e.name === "Mageblood").id, seen = [];
for (let i = 0; i < 1500; i++) { const r = g.generate({ game: "2", cls: "any", tone: ["silly", "mixed", "epic"][i % 3], chips: [id], avoid: [] }); if (r && /Leftmost|FourFlasks|OneFlask/.test(r.name)) { bad++; seen.push(r.name); } }
console.log("bad " + bad, seen.slice(0, 5).join(" "));
