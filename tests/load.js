// The generator as the website has it, with the full list. GEN=path tests another copy of js/generator.js
const { join, resolve } = require("node:path");
require("../tools/build-hand.mjs").buildHand(); require("../tools/build-generator.mjs").buildGenerator();      // js/generator.js, from its parts, when one has changed
global.window = {};
for (const f of ["people", "themes", "data", "words", "data.game", "classes.game", "ties", "lines1.game", "lines2.game"]) require(join(__dirname, "../js", f + ".js"));
require(process.env.GEN ? resolve(process.env.GEN) : join(__dirname, "../js/generator.js"));
module.exports = window.NOE.createGenerator(window.NOE_DATA, window.NOE_GAME_CLASSES, window.NOE_GAME_DATA);
for (const g of ["1", "2"]) module.exports.addLines(g, window.NOE_LINES[g]);
