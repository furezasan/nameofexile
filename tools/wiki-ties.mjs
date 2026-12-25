// What the community wikis know that the game files don't say in so many words: where a monster lives, where an item comes from, what a gem or a rune works with.
// Only from a fact of the page's info box (tools/read-wiki.mjs), or its list of monsters: a page that just mentions a name says nothing. Used by tools/build-graph.mjs
import { openDb } from "./db.mjs";

const WHO = ["boss", "god", "monster"], ITEM = ["unique", "mechitem", "currency", "socket", "viscera", "base", "card"], GEM = ["skill", "support"], IDEA = ["ailment", "mechanic", "stat", "keystone"];
const OURS = { monster: ["monster", "boss", "god", "beast"], npc: ["boss", "god"], area: ["place", "unique"], passive: ["notable", "keystone", "mechanic"] };
// So common that it says nothing, or said of the kind and not of the thing
const DULL = /^(?:Attack|Spell|Hit|Damage|Skill|Support|Minion|Modifier|Gem|Item|Life|Mana|Buff|Debuff|Monster|Equipment|Weapon|Armour|Attribute|Quality|Level|Duration|Area of Effect|Projectile|Melee|Ascendancy|Unique|Map|Waypoint|Checkpoint|Empowered|Effect|Speed|Rarity|Magic|Rare|Normal|Shapeshift|Crafting|Socket|Rune|Corruption|Desecration|Accuracy|Physical|Elemental|Resistance|Cooldown|Defences?|Skill Speed|Magnitude|Trigger|Damage Conversion|Effect Consumption|Recently|Surpassing Chance|Elemental Damage|Damage Gained as extra X|Ailment|Martial Weapons|Energy|Jewellery)$/i;
const low = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/^the /, "").replace(/[^a-z0-9]/g, "");

// find(name, cats, game): the node for it, made if only the lists have the name; link and the types are those of build-graph.mjs
export function wikiTies({ find, link, tied, KNOWN, IN, DROP, USED, WORKS }) {
  const db = openDb(), all = (s, ...x) => db.prepare(s).all(...x), made = {}, count = k => { made[k] = (made[k] || 0) + 1; };
  if (!all("SELECT 1 FROM wiki_page WHERE game = 2 LIMIT 1").length) throw new Error("no wiki pages in the database: run node tools/read-wiki.mjs");
  const linksOf = db.prepare("SELECT target, part FROM wiki_link WHERE page = ? ORDER BY rowid"), factsOf = db.prepare("SELECT field, value FROM wiki_fact WHERE page = ?"), boxesOf = db.prepare("SELECT name FROM wiki_group WHERE page = ? AND box = 1");
  for (const game of [1, 2]) {
    const g = String(game), page = new Map(all("SELECT id, title, name, kind, sort FROM wiki_page WHERE game = ?", game).map(p => [low(p.title), p])), led = new Map(all("SELECT other, title FROM wiki_other_name WHERE game = ? AND part IS NULL", game).map(r => [low(r.other), r.title]));
    const target = t => { const to = page.has(low(t)) ? t : led.get(low(t)) || t; return to.replace(/ \([^()]*\)$/, ""); };
    const join = (a, b, type, ab, ba, what) => { if (a && b && a !== b && !tied(a, b)) { link(a, b, type, ab, ba, g); count(what); } };
    for (const p of all("SELECT * FROM wiki_page WHERE game = ? AND gone = 0 ORDER BY id", game)) {
      const facts = Object.fromEntries(factsOf.all(p.id).map(f => [f.field, f.value])), links = linksOf.all(p.id), of = (...parts) => [...new Set(links.filter(l => parts.includes(l.part)).map(l => target(l.target)))];
      if (p.kind === "monster" || p.kind === "npc") {
        const n = find(p.name, OURS[p.kind], g); if (!n) continue;
        for (const t of of("location", "area1", "area2", "area3")) {
          const at = find(t, OURS.area, g); if (at) { join(n, at, KNOWN, p.kind === "npc" ? "is found in" : "lives in", p.kind === "npc" ? "is home to" : "is where you fight", "lives"); continue; }
          const l = find(t, ["league"], g); if (l) join(n, l, IN, "appears in", "is where you meet", "in a league");
        }
      } else if (p.kind === "area") {
        const at = find(p.name, OURS.area, g); if (at) for (const t of of("Monsters", "Bosses", "Boss", "Unique monsters")) join(find(t, WHO, g), at, KNOWN, "lives in", "is where you fight", "lives");
      } else if (p.kind === "item") {
        const gem = /Skill Gem$/.test(p.sort || ""), n = find(p.name, gem ? (/^Support/.test(p.sort) ? ["support"] : ["skill"]) : p.sort === "SoulCore" ? ["socket"] : ITEM, g); if (!n) continue;
        // "Drops from Sevira", "Can be obtained by completing a Verisium Remnant". Not what a bug or a trade gives
        const from = facts.drop_text || "";
        if (from && !/\bbug\b|other players|no longer|unobtainable/i.test(from)) for (const t of of("drop_text")) {
          const lead = find(t, ["league"], g), b = lead && lead.name === t || from.includes(t + " Map") ? null : find(t, WHO, g);
          if (b && new RegExp("(?:purchased|bought|sold) (?:from|by) (?:the )?" + t.split(", ")[0].replace(/[^\w' ]/g, "."), "i").test(from)) { join(b, n, USED, "sells", "is sold by", "sells"); continue; }
          if (b && /\bdrop/i.test(from)) { join(b, n, DROP, "drops", "is dropped by", "drops"); continue; }
          const giver = find(t, ["notable", "keystone", "unique"], g); if (giver && /grant|allocat/i.test(from) && !/ while .* allocated/i.test(from)) { join(giver, n, USED, "grants", "is granted by", "grants"); continue; }
          const at = find(t, gem ? ["league", "place", "mechitem", "quest"] : ["league", "place", "mechitem", "mechanic", "quest"], g); if (at && !DULL.test(at.name)) join(n, at, IN, "comes from", "is where you find", "comes from");
        }
        if (gem || p.sort === "SoulCore" || /Currency$/.test(p.sort || "")) for (const t of of("gem_description", "stat_text", "augment_stat_text", "description")) { const i = !DULL.test(t) && find(t, IDEA, g); if (i) join(n, i, WORKS, "works with", "works with", "works with"); }
      }
      // The box of links at the foot of a page: what belongs to Breach, to Ritual
      if (["item", "monster", "npc", "area", "keyword"].includes(p.kind) && !/Gem$/.test(p.sort || "")) for (const { name } of boxesOf.all(p.id)) {
        if (name === "Bestiary" && p.kind === "monster") continue;      // that box has every monster there is
        const l = find(name, ["league"], g), n = l && find(p.name, p.kind === "item" ? ITEM : OURS[p.kind] || ["mechanic"], g); if (n) join(n, l, IN, "is part of", "is where you find", "part of a league");
      }
    }
  }
  db.close();
  return made;
}
