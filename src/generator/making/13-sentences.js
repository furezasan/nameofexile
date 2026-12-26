    const KNIT_SAID = window.NOE_DEEDS.said;      // ailments and curses said another way: looks, things, deeds
    const HUE = wordsThatAre("colours and stones");
    const SHORT_OF = new Map();
    for (const line of (window.NOE_SHORTHAND || "").split(/[;\r\n]+/)) { const [w, name] = line.split("="); if (name && !w.includes("~") && !SHORT_OF.has(name.trim().toLowerCase())) SHORT_OF.set(name.trim().toLowerCase(), w.trim()); }
    // Words that belong together (Ash and Pyre), or are each other's opposite (Frozen and Flame), make one picture. 0 to 2
    const wordThemes = new Map(), themesFor = w => { if (!wordThemes.has(w)) wordThemes.set(w, THEMES.themesOfWord(w)); return wordThemes.get(w); };
    function fitTogether(ws) {
      let n = 0;
      for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) {
        const a = themesFor(ws[i]), b = themesFor(ws[j]);
        if (a.some(t => b.includes(t))) n += 1; else if (FOES.some(([p, q]) => (a.includes(p) && b.includes(q)) || (a.includes(q) && b.includes(p)))) n += 0.8;
      }
      return Math.min(n, 2);
    }
    // First letters and rhymes, only to choose between names that are as good
    function soundsWell(ws) {
      let n = new Set(ws.map(w => w[0])).size < ws.length ? 0.4 : 0;
      for (let i = 0; i < ws.length; i++) for (let j = i + 1; j < ws.length; j++) if (ws[i].slice(-3) === ws[j].slice(-3) && !/(?:ing|ted|ned|red|ion)$/.test(ws[i])) n += 0.5;
      return Math.min(n, 0.9);
    }
    /* What else was picked goes on to a name that is ready: a look in front, an owner behind. rest: what knitParts gives */
    function addRest(name, words, rest, c, front) {
      for (const r of shuffled(rest)) {
        const l = [];
        if (r.o.length) { const o = pick(r.o); l.push([name + "Of" + o.the + o.w, o, 1], [name + "For" + o.the + o.w, o, 1]); if (front && !/^(?:The|An?(?=[A-Z]))/.test(name)) l.push([ownerForm(o.w) + name, o, -1]); }
        if (r.a.length && !/^(?:The|An?(?=[A-Z]))/.test(name)) { const a = pick(r.a); l.push([a.w + name, a, -1]); }
        if (r.n.length) { const n = pick(r.n); l.push([name + "And" + n.w, n, 1]); }
        const ok = l.filter(x => x[0].length <= MAX_LEN && !/(?:Of|For)[A-Z].*(?:Of|For)(?=[A-Z])/.test(x[0]));
        if (!ok.length) return null;
        const [n, w, at] = pick(ok), src = r.src(w.w);
        if (!src) return null;
        name = n; words = at < 0 ? [[w.w, src], ...words] : [...words, [w.w, src]];
      }
      return { name, words };
    }
    const restOf = (c, used) => (c.picks || []).slice(0, 3).filter(e => !used.includes(e)).map(e => knitParts(e, c)).concat(curClass ? [knitClass(c)] : []);
    const PLAIN = l => l.every(e => !["meta", "build", "quote", "class", "league", "expansion", "mtx"].includes(e.cat));
    /* Two picks the game itself ties together: a boss and what it drops, a support and a skill it fits, a place and who is found there */
    const tiedSeen = new Map(), TAG_DULL = /^(?:Support|Spell|Attack|AoE|Area|Duration|Buff|Persistent|Lineage|Exceptional|Trigger|Physical)$/;
    function tieBetween(p, q, game) {
      const key = game + "|" + p.id + "|" + q.id;
      if (tiedSeen.has(key)) return tiedSeen.get(key);
      let out = null;
      for (const [a, x] of [[p, q], [q, p]]) { const b = !out && a.cat !== "own" && bondsOf(a, game).find(b => b.x === x && b.rel !== "kin"); if (b) out = { a, x, rel: b.rel }; }
      if (!out) for (const [a, x] of [[p, q], [q, p]]) if (a.cat === "support" && x.cat === "skill") { const t = l => (l.desc || "").split(/, | · /).filter(w => !TAG_DULL.test(w)), have = t(x); if (t(a).filter(w => have.includes(w)).length > 0) out = { a, x, rel: "fits" }; }
      if (tiedSeen.size > 500) tiedSeen.clear();
      tiedSeen.set(key, out);
      return out;
    }
    function tiedTale(c) {
      const l = (c.picks || []).slice(0, 3);
      if (l.length < 2 || !PLAIN(l)) return null;
      const ties = [];
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const t = tieBetween(l[i], l[j], c.game); if (t) ties.push(t); }
      if (!ties.length) return null;
      const tie = pick(ties), r = pairTale({ ...c, tie }), rest = restOf(c, [tie.a, tie.x]);
      if (!r) return null;
      const t = rest.length ? addRest(r.name, r.parts.map(p => [p.word, byId.get(p.source.id)]), rest, c, false) : { name: r.name, words: r.parts.map(p => [p.word, byId.get(p.source.id)]) };
      return t && mixName("tied", t.name, t.words, c.recent);
    }
    function knitParts(e, c) {      // what this pick can be
      const o = mixNoun(e), keep = MIX_KEEP.has(e.cat), out = { o: [], a: [], n: [], d: [], b: [], h: [], w: [], src: () => e }, fine = l => [...new Set(l)].filter(w => okWord(w) && w.length < 10 && !mixBad(w) && !LINE_THIN.test(w) && !/^(?:Asked|Who|Whom|Whose|Mine|Ours|Yours)$/.test(w));
      if (o && (o.name || keep)) out.o.push({ w: o.w, the: mixOf(o.w, o.name || true).slice(2, -o.w.length), name: true });
      if (keep) { if (o && e.cat === "own") out.n.push({ w: o.w, name: true }); return out; }
      const m = mixWords(e, c.game), nouns = fine(m.n).filter(w => !THEMES.NAMES.has(w)), deeds = mixDeeds(e).filter(w => w !== "Burnt" && w !== "Offered" && w !== "Outlived");
      if (o && !o.name) for (let i = 0; i < Math.max(1, nouns.length); i++) out.n.push({ w: o.w, named: true });      // its own name as often as all the rest together
      out.n.push(...nouns.map(w => ({ w }))); out.a = fine(m.a).map(w => ({ w })); out.w = fine(m.who).map(w => ({ w })); out.d = deeds.map(w => ({ w }));
      out.b = [...new Set(deeds.map(w => BASE_OF[w]).filter(Boolean))].map(w => ({ w }));
      const mine = ownDeeds(e);
      if (mine.length) { out.d.push(...mine.map(d => ({ w: d.past }))); out.b.push(...mine.map(d => ({ w: d.base })), ...mine.map(d => ({ w: d.base }))); }
      const ac = activeOf(e); out.h = [...mine.map(d => d.done), ...mine.map(d => d.done), ...new Set((ac && ac.hurt && ac.hurt.length ? ac.hurt : e.themes.flatMap(t => HURTS[t.replace("#", "")] || [])))].map(w => ({ w }));
      const more = KNIT_SAID[e.name];
      if (more) { out.a.push(...more[0]); out.n.push(...more[1]); out.d.push(...more[2]); }
      else if (!["o", "a", "n", "d", "w"].some(k => out[k].length)) { const w = splitCamel(e.full).filter(okWord).pop(); if (w) out[isAdjective(w) ? "a" : "n"].push({ w, named: true }); }      // The Damned, Abomination: its own word is all there is
      return out;
    }
    function knitClass(c) {
      const s = classSide(c.eyes, c.game), p = curAsc && THEMES.patronOf(curAsc, c.game), fine = l => [...new Set(l)].filter(w => okWord(w) && w.length < 10 && !mixBad(w)), me = c.eyes.split(/[\s-]+/).pop().replace(/^./, l => l.toUpperCase());
      return { o: [...fine(p ? p.titles : []).map(w => ({ w, the: "The" })), ...fine(s.who).map(w => ({ w, the: mixOf(w, true).slice(2, -w.length), name: true }))], a: fine(s.a).map(w => ({ w })), n: fine(s.n).filter(w => !THEMES.NAMES.has(w)).map(w => ({ w })), d: [], b: [], h: [], w: okWord(me) ? [{ w: me }] : [], src: w => s.src(w) || capsuleSrc(c.eyes) };
    }
    const anyPool = {};
    function anyThing(game) {      // nobody asked for anything: any sort of thing, not only bosses
      if (!anyPool[game]) anyPool[game] = ["god", "boss", "unique", "skill", "place", "monster", "beast", "concept", "mechanic", "currency", "league", "card"].map(k => entries.filter(x => x.cat === k && !x.extra && !x.hidden && (x.game === "b" || x.game === game) && (k !== "boss" || THEMES.NAMES.has((companyWord(x) || {}).w)))).filter(k => k.length);
      return pick(pick(anyPool[game]));
    }
