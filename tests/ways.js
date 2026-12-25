// The way from one name to another, walked with the page's own code
const { readFileSync } = require("node:fs"), { join } = require("node:path"), vm = require("node:vm"), root = join(__dirname, ".."), bad = [];
const w = { document: { getElementById: () => null, querySelector: () => null, addEventListener() {} }, addEventListener() {}, matchMedia: () => ({ matches: false }), location: { hash: "" } }; w.window = w; vm.createContext(w);
vm.runInContext(readFileSync(join(root, "graph/data.js"), "utf8"), w);
const lines = readFileSync(join(root, "graph/graph.js"), "utf8").split("\n"), end = lines.findIndex(l => /^  const showWay|^  function showWay/.test(l));
if (end < 0) { console.log("showWay is no longer in graph/graph.js"); process.exit(1); }
const { ways, slugs } = vm.runInContext("(() => {" + lines.slice(0, end).join("\n").replace("(() => {", "") + "\nreturn { ways, slugs }; })()", w);
for (const [a, b] of [["kaom", "izaro"], ["kitava", "izaro"], ["mageblood", "kaom"], ["zana", "sirus"], ["it-that-was-esh", "esh"], ["abyssus", "atziri"]]) {
  const l = slugs.has(a) && slugs.has(b) ? ways(slugs.get(a), slugs.get(b)) : [];
  if (!l.length || !l[0].length) { bad.push(`no way from ${a} to ${b}`); continue; }
  for (const steps of l) if (steps[steps.length - 1].to !== slugs.get(b)) bad.push(`the way from ${a} ends somewhere other than ${b}`);
}
console.log(bad.length ? bad.length + " wrong\n" + bad.join("\n") : "every way leads there"); process.exit(bad.length ? 1 : 0);
