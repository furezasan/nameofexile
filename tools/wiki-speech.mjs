// What people say, and what is written on walls and letters, copied out by hand on a wiki page: { who, part, text }, each speech whole.
// It is the game's own dialogue. What the wiki's writers say about it, quotes from the forum and patch notes stay out
const HEROES = "Marauder|Ranger|Witch|Duelist|Templar|Shadow|Scion|Warrior|Sorceress|Huntress|Mercenary|Monk|Druid";
const clean = s => s.replace(/<ref[\s\S]*?(?:<\/ref>|\/>)/g, "").replace(/<br\s*\/?>/gi, "\n").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, "$1").replace(/\{\{\s*[^{}|]+\|(?:[^{}|]*\|)*([^{}|]*)\}\}/g, "$1").replace(/\{\{[^{}]*\}\}/g, "").replace(/<[^>]+>/g, "").replace(/'{2,}/g, "").replace(/&nbsp;/g, " ").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\{([^{}]*)\}/g, "$1").replace(/\*/g, "").replace(/(\S+)name=\1/g, "$1").replace(/name=\w+\/\.?(?:under)?name=\w+/g, "").replace(/\bhim\/her\b/g, "them").replace(/\s+/g, " ").trim();
const bare = s => { const t = clean(s).replace(/^[*:;\s]+/, ""); return /^"[^"]*"$/.test(t) ? t.slice(1, -1).trim() : t; };
const LORE = /lore|dialog|journal|voice|lines|letter|explorer's guide|conversation/i, SKIP = /^(?:version history|references|sources|patch notes|hotfixes|videos?|gallery|related items|notes|trivia|mechanics)$/i;

// Talk about the game, not in it: the forum, the website, a list of what an actor says when
const OUTSIDE = /Path of Exile\b|\bPassive Skill Tree\b|\bNarrative Designer\b|\bplayers?\b|\bvoiced by\b|\bvoice (?:actor|actress|lines?)\b|\bpatch \d|\bdialogues?\b|\bthis (?:quest|league|NPC)\b|https?:|\.ogg\b|^File:|^(?:Only )?available\b|^To be written|^There are additional|\bEaster egg\b|\benvironmental lore\b|\(she only|\(many variants\)|Throughout the whole|burned into purple|^The Vaal Cataclysm begins|^Quest Complete/i;
// Who a quote is from when that is nobody in the game
const NOBODY = /quest log|website|community team|art book|legacy version|\bOrigins #|^Perandus conspiracy$/i;

// people: everyone with a page of their own, short names too, to tell "Zana: Wait!" from "On the beach: ..."
export function speechOf(page, title, kind, templates, people) {
  if (/^(?:Version \d|Supporter newsletter)/.test(title) || !/^=+[^=\n]*(?:dialog|voice lines)|\{\{\s*quote|<blockquote|'''\s*:|^\*\s*(?:Marauder|Ranger|Witch|Duelist|Templar|Shadow|Scion|Warrior|Sorceress|Huntress|Mercenary|Monk|Druid)\b/im.test(page)) return [];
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
    const say = (who, text) => { for (const t of text.split(/\((?:If (?:the )?character is [^)]*|[^()]*\b(?:not )?(?:met|freed Tangmazu))\)\s*:?/i)) { let s = bare(t).replace(/^("[^"]+")\s*\(.*\)\.?$/, "$1").replace(/^"([^"]+)"$/, "$1"), w = who || (kind === "quest" ? null : nobody); const by = /^"(.+)"\s*[-\u2013\u2014]+\s*([A-Z][^,."]{2,40}?)(?:,[^"]*)?$/.exec(s); if (/flavou?r text\.?$/i.test(s) || NOBODY.test(w)) continue; if (by) [, s, w] = by;
      const all = s.match(/"[^"]{6,}"/g); if (all && all.length > 2) { for (const x of all) out.push({ who: w, part, text: bare(x) }); continue; } /* a row of short calls */ if (w && !OUTSIDE.test(s) && !/:$/.test(s) && !/^(?:Player|.* Art Book)$/.test(w) && /[a-z]{2}/i.test(s)) out.push({ who: w === "Lore" ? part : w, part, text: s }); } };
    const taken = [];
    const heroes = text => { let n = 0; text = text.replace(new RegExp(`(?:''')?\\s*\\(((?:${HEROES})(?:\\s*(?:,|/|and|&)\\s*(?:${HEROES}))*)\\)\\s*(?:'''\\s*:?|:\\s*'''|:)?\\s*`, "g"), "\n'''($1)''': "); for (const m of text.matchAll(new RegExp(`(?:'''\\s*|^\\*\\s*)\\(?((?:${HEROES})(?:\\s*(?:,|/|and|&)\\s*(?:${HEROES}))*)\\)?(?:\\s*\\([^)]*\\))?\\s*(?:'''\\s*:|:\\s*'''|:)[ \\t]*([^\\n]*?)(?=<br|\\n|$)`, "gm"))) { n++; for (const w of m[1].match(new RegExp(HEROES, "g"))) say(w, m[2]); } return n; };
    for (const q of templates(body)) if (/^quote(?:lore)?$/i.test(q.name) && told) {
      taken.push([q.from, q.to]); const a = q.args.map(x => x.replace(/^\s*(?:1|text|quote)\s*=/, "")), by = a.length > 1 ? clean(a.at(-1).replace(/^\s*(?:2|source|author|by)\s*=/, "")) : "", src = by && by.length < 70 && !/[.!?]$/.test(by);
      const all = (src ? a.slice(0, -1) : a).join("|"); if (!heroes(all)) say(named(q.from) || (src ? by : null), all);
    }
    if (told) for (const m of body.matchAll(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi)) {
      if (taken.some(([a, b]) => m.index < b && m.index + m[0].length > a)) continue;
      taken.push([m.index, m.index + m[0].length]); if (!heroes(m[1])) say(named(m.index), m[1]);
    }
    let rest = ""; for (let i = 0, at = 0; i <= taken.length; i++) { const [a, b] = taken.sort((x, y) => x[0] - y[0])[i] || [body.length, body.length]; rest += body.slice(at, Math.max(at, a)); at = Math.max(at, b); }
    if (told) heroes(rest);
    if (heads.some(x => x && /voice|lines|conversation|dialog/i.test(x))) for (const m of rest.matchAll(/^\*\s*('{2,3})(.+?)\1\s*:\s*"(.+)"\s*$/gm)) if (!new RegExp(`^\\(?(?:${HEROES})\\b`).test(m[2])) say(m[1] === "'''" && !/^(?:on|upon|after|before|having|when|entering|killing|if|at|while|during)\b/i.test(clean(m[2])) ? clean(m[2]) : null, m[3]);
    if (heads.some(x => x && /dialog|voice lines/i.test(x)) && !lorePage) spoken(rest, ["npc", "monster"].includes(kind) || people.has(self) ? self : null, part, (who, text) => { if (!OUTSIDE.test(text)) say(who, text); });
  }
  return out;

  /* Under a "Dialogue" heading the speech is often plain text: paragraphs of one speech, "Zana: Wait!", or a table with a column for what is said.
     With nobody's page and no name in front, it is the writer telling the story */
  function spoken(text, self, part, say) {
    let who = self, had = [], col = -1, cell = -1, heads = 0;
    const hero = new RegExp(`^(?:${HEROES})$`).test(self || ""), cellDone = () => { if (self && inCell.length) say(self, inCell.join(" ")); inCell = []; };      // on a class's page the name in front is who it speaks about
    let inCell = [];
    const flush = () => { if (who && had.length) say(who, had.join(" ")); had = []; who = self; };
    if (hero) return ofHero(text, self, part, say);
    for (const line of text.split("\n")) {
      const l = line.trim();
      if (/^[|!{]/.test(l)) cellDone(); else if (inCell.length) { if (l) inCell.push(l); continue; }
      if (/^\{\|/.test(l)) { flush(); col = -1; cell = -1; heads = 0; continue; }
      if (/^!/.test(l)) { for (const h of l.slice(1).split(/!!/)) { if (/transcript|dialog|text|quote|lines?\b|speech/i.test(h) ) col = heads; heads++; } continue; }
      if (/^\|[-}]/.test(l)) { cell = -1; continue; }
      if (/^\|/.test(l)) { for (const c of l.slice(1).split("||")) { if (++cell === col) inCell = [c.replace(/^\s*(?:(?:row|col)span|style|class|width)\s*=[^|]*\|/, "")]; } continue; }
      if (!l || /^(?:-{4}|<\/?(?:hr|br)\b[^>]*>$)/.test(l)) { if (/^(?:-{4}|<hr)/.test(l)) flush(); continue; }
      if (/^(?:\{\{|\}\}|\[\[(?:File|Category)|<|#)/i.test(l)) continue;
      const item = /^[*:;]/.test(l), s = l.replace(/^[*:;\s]+/, ""), m = /^('{2,3})?\s*(\[\[[^\]]+\]\]|[^:'"\u201c]{2,60}?)\s*(?:\1)?\s*:\s*('{2,3})?\s*(.*)$/.exec(s), name = m && clean(m[2]).replace(/\s*\([^()]*\)$/, "");
      if (m && (hero ? new RegExp(`^(?:${HEROES})$`).test(name) : people.has(name))) { flush(); who = name; if (m[4]) had.push(m[4]); continue; }
      if (m && m[4] && (m[1] || /^["\u201c]/.test(m[4]) || /^(?:on|upon|after|before|having|when|entering|killing|if|at|while|during)\b/i.test(name))) { flush(); if (self) say(self, m[4]); continue; }      // "Having killed Oak: ..."
      if (/^'''[^']+'''\s*$|^''\([^)]*\)''$|^\([^)]*\)$/.test(s) || /:$/.test(s)) { flush(); continue; }      // a small heading, or what is going on
      const from = /^("[^"]+")\s*\[\[([^\]|]+)(?:\|[^\]]*)?\]\]$/.exec(s); if (from) { flush(); say(clean(from[2]), from[1]); continue; }
      if (item) { flush(); if (self && (/^'*["\u201c]/.test(s) || /[.!?\u2026"\u201d]'*$/.test(s))) say(self, s); continue; }
      had.push(s);
    }
    cellDone(); flush();
  }
  /* A class's own page: a line each, with what sets it off in front ("Meeting Rog: ...", "Oak: ...") and not part of it. "Nessa's introduction: ..." is Nessa speaking,
     and so is "Aoife: ..." in a talk where the class has its name in front too */
  function ofHero(text, self, part, say) {
    const talk = new RegExp("^[*:;'\\s\\[]*" + self + "[\\]']*\\s*:", "m").test(text), whole = /intro|creation/i.test(part); let who = self, had = [];
    const flush = () => { if (who && had.length) say(who, had.join(" ")); had = []; who = self; };
    const starts = /^(?:on|in|to|upon|after|before|at|if|when|while|during|having|response|talk(?:ed|ing)|kill(?:ed|ing)|pick(?:ed|ing)|using|meeting|approaching|seeing|starting|adding|getting|sacrificing|entering|the halani gates|finding|choice|selecting|opening|reaching|freeing|receiving|returning)\b/i;
    for (const line of text.split("\n")) {
      const raw = line.trim(); if (!raw) continue;
      if (/^(?:\{\{|\}\}|\{\||[|!]|\[\[(?:File|Category)|<|#|-{4})/i.test(raw)) { flush(); continue; }
      const s = clean(raw.replace(/^[*:;\s]+/, "")), m = /^([^:]{2,140}?)\s*:\s*(.*)$/.exec(s), front = m && m[1].replace(/\s*\([^()]*\)/g, "").trim(), rest = m && m[2];
      const place = m && /^(?:-$|[\u2014"'A-Z-])/.test(rest) && front.split(" ").length < 8 && front.split(/[ -]/).every(x => /^(?:[A-Z(]|(?:of|the|a|an|and|to|in)$)/.test(x));      // The Manor Ramparts: ...
      if (m && (place || starts.test(front) || !rest || rest[0] === '"' || people.has(front))) {
        const by = /^(.+?)(?:'s? introduction|'s? intro| in | after | closing | upon | when )/i.exec(front), name = by && people.has(by[1]) && !starts.test(front) ? by[1] : talk && people.has(front) ? front : self;
        flush(); who = name; if (rest) { had.push(rest); if (!whole) flush(); } continue;
      }
      if (!whole && who === self) flush();
      had.push(s.replace(/\s*\(Trial of [^()]*\)$/, "")); if (!whole && who === self) flush();
    }
    flush();
  }
}
