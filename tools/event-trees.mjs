// The events that had ascendancies of their own (data/events.txt), from Path of Building's tree for each: what they are called, whose they are, their motto and their passives.
// The tree keeps the usual ids (Raider, Slayer) and puts the event's names on them
import { readFileSync } from "node:fs";
import { parseLuaTable } from "./lua-table.mjs";

const values = t => (Array.isArray(t) ? t : Object.values(t || {})), tidy = s => String(s || "").split("\n").map(l => l.trim()).filter(Boolean).join("\n");
export const EVENTS = readFileSync(new URL("../data/events.txt", import.meta.url), "utf8").split(/\r?\n/).filter(l => l && l[0] !== "#").map(l => {
  const [name, game, days, file] = l.split(" | "), t = parseLuaTable(readFileSync(new URL("raw/" + file, import.meta.url), "utf8").replace(/^[\s\S]*?return\s*/, "return ")), all = values(t.nodes), asc = new Map();
  for (const c of values(t.classes)) for (const a of values(c.ascendancies)) {
    if (asc.has(a.name)) continue;      // the Scion's one stands in for each of hers
    // Those of the Harbinger are written in his signs, a picture each: no name to give. "Exhibit 24: Goliath Knuckle" goes by the thing itself, and "not a word" gets its capital
    const own = all.filter(n => n.ascendancyName === a.id && n.isNotable && !n.isBloodline && !/<</.test(n.name)).map(n => ({ full: n.name.trim(), name: n.name.trim().replace(/^Exhibit \d+: /, "").replace(/^[a-z]/, c => c.toUpperCase()), stats: values(n.stats).filter(s => typeof s === "string") }));
    asc.set(a.name, { name: a.name, of: c.name, motto: /<</.test(a.flavourText || "") ? "" : tidy(a.flavourText), passives: own });
  }
  return { name, game, days: days.split(", "), ascendancies: [...asc.values()] };
});
