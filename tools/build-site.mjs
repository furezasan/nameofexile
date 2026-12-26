// Copies the files the website needs into dist/, which is what gets published: the generator joined from its parts, the scripts without their comments.
// Run: node tools/build-site.mjs   (Cloudflare Pages runs it on every push)
import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { buildGenerator } from "./build-generator.mjs";
import { buildHand } from "./build-hand.mjs";
import { strip } from "./strip.mjs";

const root = new URL("../", import.meta.url);
const dist = new URL("dist/", root);
const SITE = ["index.html", "404.html", "credits.html", "robots.txt", "sitemap.xml", "graph", "css", "js", "img", "fonts"];

buildHand(); buildGenerator();
await rm(dist, { recursive: true, force: true });
await mkdir(dist);
for (const name of SITE) await cp(new URL(name, root), new URL(name, dist), { recursive: true, filter: f => !/[\\/]img[\\/]source$/.test(f) });      // the pictures img/art/ is cut from stay behind
const js = new URL("js/", dist);
for (const f of await readdir(js)) {
  if (!f.endsWith(".js")) { await rm(new URL(f, js)); continue; }      // nothing half written
  if (!/^(?:data|lines\d)\.game\.js$/.test(f) && f !== "ties.js") await writeFile(new URL(f, js), strip(await readFile(new URL(f, js), "utf8")));      // the long list is data only
}
await writeFile(new URL("graph/graph.js", dist), strip(await readFile(new URL("graph/graph.js", dist), "utf8")));
console.log("Site files copied to " + fileURLToPath(dist));
