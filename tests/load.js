// The generator as the website has it, with the full list. GEN=path tests another copy of js/generator.js
const { join, resolve } = require("node:path");
require("../tools/build-generator.mjs").buildGenerator();      // js/generator.js, from its parts, when one has changed
global.window = {};
for (const f of ["themes", "data", "data.game", "classes.game", "ties"]) require(join(__dirname, "../js", f + ".js"));
require(process.env.GEN ? resolve(process.env.GEN) : join(__dirname, "../js/generator.js"));
module.exports = window.NOE.createGenerator(window.NOE_DATA, window.NOE_GAME_CLASSES, window.NOE_GAME_DATA);
