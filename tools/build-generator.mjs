// Joins the parts in src/generator into js/generator.js, which is what the page and the tests load.
// shared/ holds the word lists and patterns every generator uses. making/ is the inside of generatorSteps: how a name gets made.
// The parts of a folder are joined by number. They are one program, so any of them can use what another one has.
// Run: node tools/build-generator.mjs   (the tests and tools/build-site.mjs do so themselves)
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url), PARTS = new URL("src/generator/", root), OUT = new URL("js/generator.js", root);
const lf = text => text.replace(/\r\n/g, "\n");

export function joined() {
  const read = dir => readdirSync(new URL(dir, PARTS)).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => lf(readFileSync(new URL(dir + f, PARTS), "utf8"))).join("");
  return "/* Name of Exile - name generator. Pure logic, no DOM. Made from src/generator by tools/build-generator.mjs: change it there */\n(function () {\n  \"use strict\";\n" +
    read("shared/") + "  function* generatorSteps(entries) {\n" + read("making/") + "  }\n\n  window.NOE = { createGenerator, createGeneratorAsync };\n})();\n";
}
export function buildGenerator() {
  const text = joined();
  if (existsSync(OUT) && readFileSync(OUT, "utf8") === text) return false;
  const part = new URL("js/generator." + process.pid + ".tmp", root);      // several tests may start at once
  writeFileSync(part, text);
  renameSync(part, OUT);
  return true;
}
if (process.argv[1] && fileURLToPath(import.meta.url).toLowerCase() === process.argv[1].replace(/\//g, process.platform === "win32" ? "\\" : "/").toLowerCase()) console.log(buildGenerator() ? "js/generator.js made" : "js/generator.js was up to date");
