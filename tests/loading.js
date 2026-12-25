// The page must not freeze while the full list is built: the longest wait for anything else, and rolling meanwhile
const { join } = require("node:path");
global.window = {};
for (const f of ["people", "themes", "data", "words", "data.game", "classes.game", "ties", "generator"]) require(join(__dirname, "../js", f + ".js"));
const small = window.NOE.createGenerator(window.NOE_DATA, window.NOE_GAME_CLASSES, "");
let bad = 0, n = 0;
const pieces = [], t0 = performance.now();
// In a browser other work gets its turn between messages; Node would do them all first, so here each message is a turn of its own, with a roll now and then
global.MessageChannel = class {
  constructor() {
    this.port1 = { close() {} };
    this.port2 = { postMessage: () => setImmediate(() => {
      const t = performance.now();
      this.port1.onmessage();
      pieces.push(performance.now() - t);
      if (pieces.length % 4) return;
      n++;
      const r = small.generate({ game: n % 2 ? "1" : "2", cls: "any", tone: ["epic", "mixed", "silly"][n % 3], chips: [], avoid: [] });
      if (!r || !/^[A-Za-z]{3,23}$/.test(r.name)) bad++;
    }) };
  }
};
window.NOE.createGeneratorAsync(window.NOE_DATA, window.NOE_GAME_CLASSES, window.NOE_GAME_DATA).then(g => setImmediate(() => {
  pieces.sort((a, b) => b - a);
  console.log("rolls meanwhile", n, "bad", bad, "| entries", g.entries.length, "| ready in", Math.round(performance.now() - t0), "ms | longest pieces ms", pieces.slice(0, 5).map(x => Math.ceil(x)).join(" "));
}));
