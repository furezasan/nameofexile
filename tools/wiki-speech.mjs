// What people say, and what is written on walls and letters, copied out by hand on a wiki page: { who, part, text }, each speech whole.
// It is the game's own dialogue. What the wiki's writers say about it, quotes from the forum and patch notes stay out
const HEROES = "Marauder|Ranger|Witch|Duelist|Templar|Shadow|Scion|Warrior|Sorceress|Huntress|Mercenary|Monk|Druid";
const clean = s => s.replace(/<ref[\s\S]*?(?:<\/ref>|\/>)/g, "").replace(/<br\s*\/?>/gi, "\n").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\{\{\s*[^{}|]+\|(?:[^{}|]*\|)*([^{}|]*)\}\}/g, "$1").replace(/\{\{[^{}]*\}\}/g, "").replace(/<[^>]+>/g, "").replace(/'{2,}/g, "").replace(/&nbsp;/g, " ").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\{([^{}]*)\}/g, "$1").replace(/\*/g, "").replace(/(\S+)name=\1/g, "$1").replace(/\bhim\/her\b/g, "them").replace(/\s+/g, " ").trim();
const bare = s => { const t = clean(s).replace(/^[*:;\s]+/, ""); return /^"[^"]*"$/.test(t) ? t.slice(1, -1).trim() : t; };
const LORE = /lore|dialog|journal|voice|lines|letter|explorer's guide|conversation/i, SKIP = /^(?:version history|references|sources|patch notes|hotfixes|videos?|gallery|related items|notes|trivia|mechanics)$/i;

export function speechOf(page, title, kind, templates) {
  if (/^Version \d/.test(title) || !/\{\{\s*quote|<blockquote|'''\s*:|^\*\s*(?:Marauder|Ranger|Witch|Duelist|Templar|Shadow|Scion|Warrior|Sorceress|Huntress|Mercenary|Monk|Druid)\b/im.test(page)) return [];
  const t = page.replace(/\r/g, ""), self = title.replace(/ \([^()]*\)$/, ""), out = [], heads = [];
  const lorePage = /\[\[Category:\s*(?:Environmental lore|Lore)/i.test(t) || /^Environmental lore/i.test(title);
  for (const bit of t.split(/^(?==+[^=].*=+\s*$)/m)) {
    const h = /^(=+)\s*(.*?)\s*=+\s*$/m.exec(bit), deep = h && bit.startsWith("=") ? h[1].length : 1, part = h && bit.startsWith("=") ? clean(h[2]) : "";
    if (part) { heads.length = Math.min(heads.length, deep); heads[deep] = part; heads.length = deep + 1; }
    if (heads.some(x => x && SKIP.test(x))) continue;
    const told = lorePage || ["npc", "monster", "quest"].includes(kind) || heads.some(x => x && LORE.test(x)), body = part ? bit.slice(bit.indexOf("\n") + 1) : bit;
    // Nobody is named: the page's own person, or the letter or stone the heading is about
    const nobody = ["npc", "monster"].includes(kind) && !heads.some(x => x && /environmental|explorer's guide/i.test(x)) ? self : (/^(?:environmental lore|text|transcript|lore|act \d|interlude.*|epilogue|dialogues?)$/i.test(part) || !part ? self : part);
    const named = from => { const l = body.slice(body.lastIndexOf("\n", from - 1) + 1, from), m = /^(.*?)\s*:$/.exec(clean(l).replace(/^\*\s*/, "")); return m ? m[1].replace(/\s*\([^()]*\)/g, "").trim() : null; };
    // "(If character is Ranger): You should have been wary": what the same person says to each class
    const say = (who, text) => { for (const t of text.split(/\((?:If (?:the )?character is [^)]*|[^()]*\b(?:not )?(?:met|freed Tangmazu))\)\s*:?/i)) { const s = bare(t), w = who || (kind === "quest" ? null : nobody); if (w && !/:$/.test(s) && !/^(?:Player|.* Art Book)$/.test(w) && /[a-z]{2}/i.test(s)) out.push({ who: w === "Lore" ? part : w, part, text: s }); } };
    const taken = [];
    const heroes = text => { let n = 0; text = text.replace(new RegExp(`(?:''')?\\s*\\(((?:${HEROES})(?:\\s*(?:,|/|and|&)\\s*(?:${HEROES}))*)\\)\\s*(?:'''\\s*:?|:\\s*'''|:)?\\s*`, "g"), "\n'''($1)''': "); for (const m of text.matchAll(new RegExp(`(?:'''\\s*|^\\*\\s*)\\(?((?:${HEROES})(?:\\s*(?:,|/|and|&)\\s*(?:${HEROES}))*)\\)?(?:\\s*\\([^)]*\\))?\\s*(?:'''\\s*:|:\\s*'''|:)[ \\t]*([^\\n]*?)(?=<br|\\n|$)`, "gm"))) { n++; for (const w of m[1].match(new RegExp(HEROES, "g"))) say(w, m[2]); } return n; };
    for (const q of templates(body)) if (/^quote$/i.test(q.name) && told) {
      taken.push([q.from, q.to]); const a = q.args.map(x => x.replace(/^\s*(?:1|text|quote)\s*=/, "")), by = a.length > 1 ? clean(a.at(-1).replace(/^\s*(?:2|source|author|by)\s*=/, "")) : "", src = by && by.length < 70 && !/[.!?]$/.test(by);
      const all = (src ? a.slice(0, -1) : a).join("|"); if (!heroes(all)) say(named(q.from) || (src ? by : null), all);
    }
    if (told) for (const m of body.matchAll(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi)) {
      if (taken.some(([a, b]) => m.index < b && m.index + m[0].length > a)) continue;
      taken.push([m.index, m.index + m[0].length]); if (!heroes(m[1])) say(named(m.index), m[1]);
    }
    let rest = ""; for (let i = 0, at = 0; i <= taken.length; i++) { const [a, b] = taken.sort((x, y) => x[0] - y[0])[i] || [body.length, body.length]; rest += body.slice(at, Math.max(at, a)); at = Math.max(at, b); }
    if (told) heroes(rest);
    if (heads.some(x => x && /voice|lines|conversation|dialog/i.test(x))) for (const m of rest.matchAll(/^\*\s*('{2,3})(.+?)\1\s*:\s*"(.+)"\s*$/gm)) if (!new RegExp(`^\\(?(?:${HEROES})\\b`).test(m[2])) say(m[1] === "'''" ? clean(m[2]) : null, m[3]);
  }
  return out;
}
