// The picture behind the name for each class and ascendancy: cut from Grinding Gear Games' passive tree exports into img/art/<game>-<name>.webp.
// Warbringer's comes from Path of Building PoE2 (their export repeats the Warrior there), decoded to tools/raw/art/warbringer.png by hand.
// A PoE1 class by itself is the painting at its start of the tree, from Path of Building; the Scion has none, only the emblem with her face,
// which img/source/scion-edited.png has with its rings repeated around it.
// Run: node tools/build-art.mjs   (needs ffmpeg; downloads what tools/raw/art/ does not have yet)
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const run = promisify(execFile), root = new URL("../", import.meta.url), RAW = new URL("tools/raw/art/", root), OUT = new URL("img/art/", root);
const GGG = { 1: "https://raw.githubusercontent.com/grindinggear/skilltree-export/HEAD/", 2: "https://raw.githubusercontent.com/grindinggear/poe2-skilltree-export/HEAD/" };
const slug = s => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
mkdirSync(RAW, { recursive: true }); mkdirSync(OUT, { recursive: true });
const raw = async (name, url) => { const f = new URL(name, RAW); if (!existsSync(f)) { const r = await fetch(url); if (!r.ok) throw new Error(url + " " + r.status); writeFileSync(f, Buffer.from(await r.arrayBuffer())); } return fileURLToPath(f); };

// Where the head is, in hundredths of the picture: from the top, from the left. The crop is set by it, so that no face is cut off
const HEAD = {
  1: "juggernaut 37 27, berserker 36 15, chieftain 27 33, warden 38 60, deadeye 30 76, pathfinder 27 71, occultist 10 33, elementalist 12 48, necromancer 12 35, slayer 52 45, gladiator 54 40, champion 53 44, inquisitor 17 30, hierophant 12 40, guardian 17 35, assassin 11 63, trickster 31 73, saboteur 16 66, scion-ascended 32 50",
  2: "witch 26 50, infernalist 25 50, blood-mage 30 50, lich 28 50, abyssal-lich 28 50, ranger 27 48, deadeye 22 50, pathfinder 30 46, duelist 21 53, master-at-arms 22 50, knight 23 50, shadow 30 45, assassin 30 37, infiltrator 24 46, warrior 19 53, titan 24 48, warbringer 21 54, smith-of-kitava 23 50, sorceress 25 50, stormweaver 28 50, chronomancer 24 48, disciple-of-varashta 43 50, huntress 25 50, amazon 31 46, spirit-walker 32 48, ritualist 23 53, mercenary 22 48, tactician 21 49, witchhunter 22 48, gemling-legionnaire 20 49, monk 29 50, martial-artist 26 48, invoker 22 50, acolyte-of-chayula 38 42, druid 19 53, oracle 34 49, shaman 25 49",
};
const jobs = [], p1 = JSON.parse(readFileSync(await raw("poe1.json", GGG[1] + "data.json"))), p2 = JSON.parse(readFileSync(await raw("poe2.json", GGG[2] + "data.json")));
const sheet = await raw("poe1.webp", GGG[1] + "assets/ascendancy-4.webp"), at1 = Object.values(p1.sprites.ascendancy).pop().coords;
// The Scion's ascendancies share one carved stone without a portrait: one file for all
for (const c of p1.classes) for (const a of c.name === "Scion" ? c.ascendancies.slice(0, 1) : c.ascendancies) { const z = at1["Classes" + a.id]; jobs.push(["1", c.name === "Scion" ? "scion-ascended" : slug(a.name), sheet, z.x, z.y, z.w]); }
for (const c of p2.classes) {
  const k = c.name.toLowerCase(), url = GGG[2] + "assets/background-" + k; if (!c.ascendancies.length) continue;      // not in the game yet
  const file = await raw(k + ".webp", url + ".webp"), at = JSON.parse(readFileSync(await raw(k + ".json", url + ".json"))), cell = i => { const f = Object.entries(at.frames || at).find(([n]) => n.endsWith(":Class" + i))[1]; return f.frame || f; };
  for (const [i, name] of [c.name, ...c.ascendancies.map(a => a.name)].entries()) if (name) { const z = cell(i); jobs.push(name === "Warbringer" ? ["2", slug(name), fileURLToPath(new URL("warbringer.png", RAW)), 0, 0, 1500] : ["2", slug(name), file, z.x, z.y, z.w]); }
}
const make = async ([game, name, file, x, y, w]) => {
  const [, top, left] = HEAD[game].split(", ").map(t => t.split(" ")).find(t => t[0] === name) || [], S = game === "1" ? 792 : 1188; if (!top) throw new Error("where is the head: " + game + " " + name);
  const shift = Math.max(-0.2, Math.min(0.2, left / 100 - 0.5)), up = Math.max(0, top / 100 - 0.05), r = game === "1" ? [0.6, 0.88] : [0.6, 0.94];      // the round edge fades out, PoE1's stone rim with it
  const fade = `geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*clip((${r[1]}-hypot(X/W-0.5,Y/H-0.5)*2)/${(r[1] - r[0]).toFixed(2)},0,1)'`;
  await run("ffmpeg", ["-v", "error", "-y", "-i", file, "-vf", `crop=${w}:${w}:${x}:${y},scale=${S}:${S},${name === "scion-ascended" ? "eq=gamma=2.1:contrast=1.35:saturation=1.2," : ""}format=rgba,${fade},pad=${S * 1.4}:${S}:${S * 0.2}:0:color=black@0,crop=${S}:${Math.round(S * 0.45)}:${Math.round(S * (0.2 + shift))}:${Math.round(S * up)}`, "-frames:v", "1", "-c:v", "libwebp", "-quality", "62", fileURLToPath(new URL(`${game}-${name}.webp`, OUT))]);
};
// Each class by itself: its painting, how large, and where in it the middle and the top of the cut are. Their edges fade out already
const ALONE = { marauder: ["BackgroundStr", 1, 566, 130], ranger: ["BackgroundDex", 1, 366, 110], witch: ["BackgroundInt", 1, 420, 185], duelist: ["BackgroundStrDex", 0.95, 760, 90], templar: ["BackgroundStrInt", 0.75, 500, 223], shadow: ["BackgroundDexInt", 0.85, 400, 360] };
for (const [name, [pic, size, middle, top]] of Object.entries(ALONE)) {
  const file = await raw(pic + ".png", "https://raw.githubusercontent.com/PathOfBuildingCommunity/PathOfBuilding/HEAD/src/TreeData/" + pic + ".png");
  await run("ffmpeg", ["-v", "error", "-y", "-i", file, "-vf", `format=rgba,scale=iw*${size}:-1:flags=lanczos,pad=iw+1584:ih+356:792:0:color=black@0,crop=792:356:${Math.round(792 + middle * size - 396)}:${Math.round(top * size)}`, "-frames:v", "1", "-c:v", "libwebp", "-quality", "62", fileURLToPath(new URL(`1-${name}.webp`, OUT))]);
}
// The Scion's, cut where the bare emblem was: the same size, her face in the same place. It is narrower than the cut, so its sides fade out
await run("ffmpeg", ["-v", "error", "-y", "-i", fileURLToPath(new URL("img/source/scion-edited.png", root)), "-vf", "scale=650:-1:flags=lanczos,crop=650:356:0:120,format=rgba,geq=r='r(X,Y)':g='g(X,Y)':b='b(X,Y)':a='255*pow(sin(PI/2*clip(min(X,W-1-X)/130,0,1)),2)',pad=792:356:73:0:color=black@0", "-map_metadata", "-1", "-frames:v", "1", "-c:v", "libwebp", "-quality", "62", fileURLToPath(new URL("1-scion.webp", OUT))]);
await Promise.all([0, 1, 2, 3].map(async () => { for (let j; (j = jobs.shift());) await make(j); }));
console.log("img/art/ made");
