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
    /* A real line with two of its things swapped for yours: "Drown in a sea of vines" -> DrownInABloodOfEmbers. A third is how the second one looks, or whose it is */
    function twoGaps(c) {      // the best of a few: words that suit each other
      let best = null, top = -1;
      for (let k = 0; k < 6; k++) { const r = gapLine(c), n = r ? fitTogether(r.mine) + soundsWell(r.mine) - r.mine.filter(w => HUE(w)).length + dice() * 0.5 : -9; if (r && (n > top || !best)) { best = r; top = n; } }
      if (!best) return null;
      const { mine, said, ...r } = best;
      linesSaid.push(said); if (linesSaid.length > 60) linesSaid.shift();
      return r;
    }
    function gapLine(c) {
      const l = shuffled((c.picks || []).slice(0, 3));
      if (l.length < 2 || !PLAIN(l)) return null;
      slotsOf(c.game);
      if (!lineSlots.two) lineSlots.two = lineSlots.all.filter(s => {      // what is left has to say something: "Drown in a sea of", "Your lies are our"
        if (s.spots.length < 2 || /(?:Is Open|Of Blood)$/.test(s.ws.join(" ")) || /roses of|^ye're a /i.test(s.q.name)) return false;
        const left = s.ws.filter((w, i) => !s.spots.slice(0, 2).some(p => p.i === i)), said = left.filter(w => !LINE_THIN.test(w) && !/^(?:Is|Its|Thats|Upon|Ah|Every|All|Was|Now|Longer|Ones|Weve|Am|Against|Than|Shall|Do|Does|Has|Cant|Wont|Dont|She|Her|His|Got)$/.test(w));
        return said.length > 0 || (left.includes("Your") && /^(?:My|Our|The)$/.test(left.filter(w => /^(?:My|Our|The)$/.test(w)).pop() || ""));
      });
      const fits = lineSlots.two.filter(s => (s.q.game === "b" || s.q.game === c.game) && !(c.tone === "epic" && s.salty) && !linesSaid.includes(s.q.id));
      if (!fits.length) return null;
      let s = pick(fits); for (let k = 0; k < 4 && /^Your .*(?:Is|Was) (?:My|Our|The) /.test(s.ws.join(" ")); k++) s = pick(fits);      // Your wish is my command: many lines are made like it
      const says = !!curClass && s.q.classes && s.q.classes.includes(curClass), spots = s.spots.slice(0, 2).sort((a, b) => a.i - b.i), all = l.map(e => knitParts(e, c));
      if (curClass && !says) all.push(knitClass(c));
      if (all.length > 4) return null;
      const order = shuffled(all), ws = s.ws.slice(), words = [];
      for (let k = 1; k >= 0; k--) {      // the later one first, so that the places don't move
        const p = spots[k], from = order[k], add = order[k + 2], o = from.o.length && (!from.n.length || dice() < 0.6) ? pick(from.o) : from.n.length ? pick(from.n) : null;
        if (!o || p.who && !o.name) return null;
        const many = isPlural(o.w) && !o.name;
        if (o.name && (p.i !== ws.length - 1 || !(LINE_PREP.test(ws[p.i - (p.det ? 2 : 1)]?.toLowerCase()) || LINE_ON.test(ws[p.i - (p.det ? 2 : 1)]?.toLowerCase())))) return null;
        if (!o.name && !p.who && !!p.many !== many) return null;
        let w = o.w, own = [[o.w, from.src(o.w)]];
        if (add) {
          if (o.name) return null;
          const a = add.a.length ? pick(add.a) : null, by = add.o.length ? pick(add.o) : null;
          if (by && (!a || dice() < 0.4)) { w = ownerForm(by.w) + w; own.unshift([by.w, add.src(by.w)]); } else if (a) { w = a.w + w; own.unshift([a.w, add.src(a.w)]); } else return null;
        }
        const det = ws[p.i - 1], bare = o.name || (add && own[0][0] !== o.w && w.startsWith(ownerForm(own[0][0])) && THEMES.NAMES.has(own[0][0]));
        ws[p.i] = w;
        if (bare && /^(?:The|My|Your|His|Her|Their|Our|This|An?)$/.test(det)) ws[p.i - 1] = "";
        else if (/^An?$/.test(det)) ws[p.i - 1] = UNCOUNTED(o.w) ? "" : vowelSound(w) ? "An" : "A";
        words.unshift(...own);
      }
      const name = ws.join("");
      if (name.length > MAX_LEN || c.recent.has(name.toLowerCase()) || words.some(w => !w[1])) return null;
      for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) if (sameSaid(words[i][0], words[j][0]) || sameSaid(words[j][0], words[i][0])) return null;
      if (!valid(name, words.map(([w, src]) => ({ w, pos: "n", src })), {})) return null;
      const ref = x => ({ id: (x.real || x).id, name: x.name, cat: x.cat }), parts = [];
      let at = 0;
      for (const [w, src] of words) { const i = name.indexOf(w, at); if (i < 0) return null; if (i > at) parts.push({ word: name.slice(at, i), source: ref(s.q) }); parts.push({ word: w, source: ref(src) }); at = i + w.length; }
      if (at < name.length) parts.push({ word: name.slice(at), source: ref(s.q) });
      return { name, mine: words.map(w => w[0]), said: s.q.id, template: "told-lines", pattern: null, parts, variants: variants(name, splitCamel(name), { id: "quote" }), ...(says ? { voice: true } : {}) };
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
