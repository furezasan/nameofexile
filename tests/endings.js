// "I need less of you right now" gives INeedDominusRightNow: the ending is a real one, and its line is credited for it
const g = require("./load.js"), bad = [], seen = new Set(), t0 = Date.now(), flat = s => s.toLowerCase().replace(/[^a-z]/g, "");
const dominus = g.entries.find(e => e.name === "Dominus" && e.cat === "boss").id, line = g.entries.find(e => e.name === "I need less of you right now").id;
const END = /^(?:RightNow|Now|Again|OnceMore|OnceAgain|AtLast|First|ThisTime|Tonight|Today|Soon|NoMore|Forever|ForNow|ThisDay)$/;
let n = 0, open = 0, less = 0;
while (Date.now() - t0 < 24000 || (seen.size < 3 || !less) && Date.now() - t0 < 130000) {      // longer on a busy computer
  const own = n % 2, r = g.generate({ game: "1", cls: ["any", "duelist"][(n >> 1) % 2], tone: ["mixed", "epic", "silly"][n % 3], chips: own ? [line] : (n >> 2) % 2 ? [dominus] : [], avoid: [] });
  n++;
  if (!r) continue;
  if (r.name.length > 23) bad.push("too long " + r.name);
  if (own) {
    if (/Of(?:They|We|He|She|I)(?:RightNow)?$/.test(r.name)) bad.push(r.name);
    if (/^I?Need(?!Less|More)[A-Z][a-z]+OfYouRightNow$/.test(r.name)) bad.push("less is no thing: " + r.name);
    if (/^I?Need(?:Less|More)Of(?!You)[A-Z][a-z]+RightNow$/.test(r.name)) less++;
  } else if (r.template === "told-open") {
    open++;
    const p = r.parts[r.parts.length - 1];
    if (!END.test(p.word) || !p.source || p.source.cat !== "quote") continue;
    seen.add(r.name);
    if (!flat(p.source.name).endsWith(flat(p.word)) && !flat(p.source.name).startsWith(flat(p.word))) bad.push(r.name + " credits " + p.source.name);      // or its start: "At last, Atzoatl" gives TheLastVanityAtLast
  }
}
if (seen.size < 2) bad.push("only " + seen.size + " endings in " + open + " openings");
if (!less) bad.push("nobody in the middle of the line");
console.log(n, "openings", open, "with an ending", seen.size, "less of them", less, "bad", bad.length, [...new Set(bad)].slice(0, 8).join("; "), "|", [...seen].slice(0, 6).join(" "));
process.exit(bad.length ? 1 : 0);
