// The generator as the website has it, with the full list. GEN=path tests another copy of js/generator.js
const { join, resolve } = require("node:path");
require("../tools/build-hand.mjs").buildHand(); require("../tools/build-generator.mjs").buildGenerator();      // js/generator.js, from its parts, when one has changed
global.window = {};
for (const f of ["people", "themes", "data", "words", "data.game", "classes.game", "ties", "lines1.game", "lines2.game"]) require(join(__dirname, "../js", f + ".js"));
require(process.env.GEN ? resolve(process.env.GEN) : join(__dirname, "../js/generator.js"));
module.exports = window.NOE.createGenerator(window.NOE_DATA, window.NOE_GAME_CLASSES, window.NOE_GAME_DATA);
for (const g of ["1", "2"]) module.exports.addLines(g, window.NOE_LINES[g]);
// Chance follows from one number, another for each part of a check: see tests/run.mjs
if (process.env.SEED) { let at = +process.env.SEED + (parseInt(process.argv[2], 10) || 0) * 7919; module.exports.seedFrom(at); Math.random = () => { let t = (at = (at + 0x6d2b79f5) | 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
/* The clock the checks go by: it moves with every name made, not with the time of day. So a busy computer looks at as many names as a quiet one, and SEED=123 has the very same ones again.
   A name counts as 12 ms, about what it takes with that many checks at once. The same few picks over and over are quicker, and looking for something rare needs many: those say how much with ofNames(ms) */
let clock = 0, name = 12;
const costs = (o, ms) => { for (const k in ms) { const does = o[k]; if (does) o[k] = (...a) => { clock += ms[k] || name; return does(...a); }; } return o; };
costs(module.exports, { generate: 0, vaal: 0, again: 0, trace: 10, blendWords: 1 });
module.exports.ofNames = ms => { name = ms; };
module.exports.clock = () => (clock += 0.1);
