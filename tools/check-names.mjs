// Looks up the hand-written names the game files don't have: node tools/check-names.mjs   (after check-words.mjs)
// A page on poedb.tw or poe2db.tw means the game has it. No page proves nothing, so those are left for a person to look at.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
const HERE = dirname(fileURLToPath(import.meta.url)), SITES = { 1: "https://poedb.tw/us/", 2: "https://poe2db.tw/us/" }, UA = "Mozilla/5.0 (compatible; NameOfExile-datafetch/0.1)";
const LIST = join(HERE, "raw/names-to-check.tsv"), OUT = join(HERE, "raw/names-checked.json"), done = existsSync(OUT) ? JSON.parse(readFileSync(OUT, "utf8")) : {};
const todo = readFileSync(LIST, "utf8").split("\n").filter(Boolean).map(l => l.split("\t")).filter(([v, n]) => !((v + " " + n) in done));
const ask = async (v, n) => { for (const s of [encodeURIComponent(n.replace(/ /g, "_")), encodeURIComponent(n.split(",")[0].replace(/ /g, "_"))]) { const r = await fetch(SITES[v] + s, { method: "HEAD", headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20000) }); if (r.status === 429 || r.status === 403) throw new Error("asked to stop: " + r.status); if (r.ok) return true; if (!n.includes(",")) break; } return false; };
let stop = "";
await Promise.all([0, 1, 2, 3].map(async () => { while (todo.length && !stop) { const [v, n] = todo.shift(); try { done[v + " " + n] = v === "b" ? await ask("1", n) || await ask("2", n) : await ask(v, n); } catch (e) { if (/asked to stop/.test(e.message)) stop = e.message; } await new Promise(r => setTimeout(r, 150)); } }));
writeFileSync(OUT, JSON.stringify(done, null, 0));
const PROOF = join(HERE, "names-confirmed.tsv"), had = readFileSync(PROOF, "utf8").split(/\r?\n/).filter(Boolean), names = new Set(had.map(l => l.split("\t").slice(0, 2).join(" ")));
writeFileSync(PROOF, had.concat(Object.keys(done).filter(k => done[k] && !names.has(k)).map(k => k.replace(" ", "\t") + "\tits own poedb page")).sort().join("\n") + "\n");
const l = Object.values(done); console.log(l.filter(Boolean).length + " have a page, " + l.filter(x => !x).length + " don't" + (stop ? "; " + stop : "") + (todo.length ? "; " + todo.length + " left" : ""));
