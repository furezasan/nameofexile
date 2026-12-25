// Joins the parts in src/generator into js/generator.js, which is what the page and the tests load.
// shared/ holds the word lists and patterns every generator uses. making/ is the inside of generatorSteps: how a name gets made.
// The parts of a folder are joined by number. They are one program, so any of them can use what another one has.
// Run: node tools/build-generator.mjs   (the tests and tools/build-site.mjs do so themselves)
import { existsSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = new URL("../", import.meta.url), PARTS = new URL("src/generator/", root), OUT = new URL("js/generator.js", root);
const lf = text => text.replace(/\r\n/g, "\n");

// The ties between people for the stories, from the same list the Name Graph is made from, so each has a line of the game's behind it. Only names a character name can use:
// one word or two, without title or epithet (Sister Cassia, Baran, The Crusader, The Black Star), and Mora for the Coven Queen. A word the stories have no tales for goes by the nearest that they do
function ties() {
  const rows = f => lf(readFileSync(new URL("tools/" + f, root), "utf8")).split("\n").filter(r => r && r[0] !== "#").map(r => r.split("\t")), one = /^[A-Z][a-z]+(?:[A-Z][a-z]+)?$/;
  const AS = { hire: "vassal", assistant: "vassal", apprentice: "vassal", disciple: "vassal", contractor: "vassal", ally: "friend", mate: "friend", bunkmate: "friend", kin: "member", native: "member", punisher: "jailer", successor: "heir", "great-grandson": "heir", defector: "betrayer", master: "mentor", officer: "member", thief: "foe", doubter: "foe", victim: "foe", beloved: "lover", consort: "lover", prisoner: "ghost", lieutenant: "vassal", nurturer: "guardian", employer: "leader", tracker: "hunter", shipmate: "member", bestower: "friend", luller: "foe", wielder: "seeker", scholar: "admirer", learner: "vassal", debtor: "admirer", worrier: "friend", estranged: "rival" };
  const GODS = /^(Tukohama|Ngamahu|Valako|Hinekora|Tawhoa|Arohongui|Ramako|Tasalio|Rongokurai)$/, as = (how, b) => (how === "follower" ? (GODS.test(b) ? "devotee" : "vassal") : how === "claimed brother" ? "claimant" : how === "claimed son" ? "foundling" : how === "speaks of" ? "speaks" : AS[how.split(" ").pop()] || how.split(" ").pop());
  const all = rows("lore-ties.tsv"), known = new Map(all.filter(([a, how]) => how === "is" && one.test(a)).map(([a, , b]) => [b, a]));
  const short = n => one.test(n) ? n : known.get(n) || n.split(",")[0].replace(/^(?:The|Admiral|Captain) /, "").replace(/ (?=[A-Z])/g, "");
  const told = [...new Set(all.filter(([, how]) => how !== "is").map(([a, how, b, game]) => [short(a), how, short(b), game]).filter(([a, , b]) => one.test(a) && one.test(b) && a !== b && !/^House/.test(b))
    .map(([a, how, b, game]) => a + " " + as(how, b) + " " + b + (game === "b" ? "" : " " + game)))];
  return "  // Made by tools/build-generator.mjs from tools/lore-ties.tsv\n  const TOLD_TIES = " + JSON.stringify(told.join(";")) + ";\n";
}
export function joined() {
  const read = dir => readdirSync(new URL(dir, PARTS)).filter(f => /^\d\d-.*\.js$/.test(f)).sort().map(f => lf(readFileSync(new URL(dir + f, PARTS), "utf8"))).join("");
  return "/* Name of Exile - name generator. Pure logic, no DOM. Made from src/generator by tools/build-generator.mjs: change it there */\n(function () {\n  \"use strict\";\n" +
    read("shared/") + ties() + "  function* generatorSteps(entries) {\n" + read("making/") + "  }\n\n  window.NOE = { createGenerator, createGeneratorAsync };\n})();\n";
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
