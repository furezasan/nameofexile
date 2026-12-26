    /* ---------- Locked words: keep part of a name, reroll the rest ---------- */
    const NOT_KEPT = wordsThatAre("too small to keep");      // Was and Am can be kept, For can't
    const GLUED = (l => new RegExp("^(?:(?:" + l.join("|") + ")(?=[A-Z][a-z])|(?:" + l.filter(w => w.length > 1).join("|") + ")(?=[A-Z]))+"))([...NOT_KEPT.words].map(cap));      // no lookbehind anywhere: Safari before 16.4 can't read it
    // Is the piece in the name as a piece of its own? Where, or -1
    function pieceAt(name, w) {
      for (let i = name.indexOf(w); i >= 0; i = name.indexOf(w, i + 1)) if (!/^[a-z]/.test(name.slice(i + w.length)) && (i === 0 || /^[A-Z]/.test(w))) return i;
      return -1;
    }
    // The name cut into words that can be locked: Muted (For) Cassia. Small words are only text, nobody wants to keep "For".
    // "keep": pieces already locked, which stay whole.
    function segments(result, keep) {
      const name = result.name, cuts = [];
      const take = (w, locked) => {
        const i = pieceAt(name, w);
        if (i >= 0 && !cuts.some(c => i < c.i + c.w.length && c.i < i + w.length)) cuts.push({ i, w, locked });
      };
      (keep || []).forEach(w => take(w, true));
      for (const p of result.parts) if (p.source && (isTerm(p.source.cat) || p.source.cat === "own" || metaKinds.has(p.word))) {
        const w = p.source.cat === "own" && p.word === p.source.name ? p.word : p.word.replace(GLUED, "");      // OfGrimbeard, OfJJ: only Grimbeard
        const at = pieceAt(name, w);
        if (!NOT_KEPT(w) && w) take(at < 0 && /^[A-Z]{2,}$/.test(w) ? (new RegExp(w + "[a-z]{2,}(?![a-z])").exec(name) || [w])[0] : w, false);      // ESkissed is one word
      }
      cuts.sort((a, b) => a.i - b.i);
      const out = [];
      const loose = text => {
        const words = text.match(/^[a-z]+|[A-Z]{2,}(?=[A-Z][a-z]|$)|[A-Z][a-z]*/g) || [];
        const camel = splitCamel(text);
        const list = camel.join("") === text ? camel : words.join("") === text ? words : [text];
        for (const w of list) {
          const small = NOT_KEPT(w) || w === "IA" || /^[A-Z]$/.test(w), before = out[out.length - 1];      // IA: Was I A Good
          if (small && before && before.plain) before.w += w; else out.push(small ? { w, plain: true } : { w });
        }
      };
      let at = 0;
      for (const c of cuts) {
        if (c.i > at) loose(name.slice(at, c.i));
        out.push({ w: c.w, locked: c.locked });
        at = c.i + c.w.length;
      }
      if (at < name.length) loose(name.slice(at));
      // Which entry each came from
      for (const s of out) {
        const l = s.w.toLowerCase();
        const p = result.parts.find(p => p.source && (lettersOnly(p.word).toLowerCase().includes(l) || l.includes(lettersOnly(p.word).toLowerCase())));
        s.id = p ? p.source.id : null;
      }
      return out;
    }

    const possessives = new Set();
    yield;
    for (const e of entries) for (const t of e.tokens) if (t.pos === "p") possessives.add(t.w + "s");
    yield;
    for (const e of entries) for (const t of e.tokens) possessives.delete(t.w);
    /* Patterns that have a word written into them: Good is in WasIAGood{x}, OnceAGood{x} and RetiredGood{x}. Read from the patterns themselves, once */
    let frames = null;
    function frameIds(w) {
      if (!frames) {
        frames = new Map();
        for (const t of TEMPLATES) for (const s of String(t.join || t.make || "").match(/"[A-Za-z]+"/g) || []) for (const x of s.match(/[A-Z][a-z]{2,}/g) || []) if (!NOT_KEPT(x)) { if (!frames.has(x)) frames.set(x, new Set()); frames.get(x).add(t.id); }
      }
      if (!frames.has(w) && /[a-z][A-Z]/.test(w)) frames.set(w, new Set(TEMPLATES.filter(t => (String(t.join || t.make || "").match(/"[A-Za-z]+"/g) || []).some(s => pieceAt(s.slice(1, -1), w) >= 0)).map(t => t.id)));      // WasI, WasIAGood
      return frames.get(w) || NO_FRAMES;
    }
    const NO_FRAMES = new Set();
    const frameWord = w => splitCamel(w).filter(x => !NOT_KEPT(x)).sort((a, b) => b.length - a.length)[0] || "";
    const CONNECTORS = ["And", "Or", "Over", "For", "Before", "Then", "Needs", "Beats", "Loves", "Hates", "Owns", "Fears"];
    function lockedName(opts) {
      const game = opts.game || "1", from = opts.from.name;
      const cls = opts.cls && opts.cls !== "any" ? opts.cls : null;
      const recent = new Set((opts.avoid || []).map(s => s.toLowerCase()));
      recent.add(from.toLowerCase());
      const locks = opts.locks.map(l => ({ ...l, at: pieceAt(from, l.w) })).filter(l => l.at >= 0).sort((a, b) => a.at - b.at);
      if (!locks.length) return generateOnce(opts);
      // Cassia kept in MutedForCassia: half the time with its For, HushedForCassia, half the time free of it
      if (dice() < 0.5 && !frameIds(frameWord(locks[0].w)).size) {
        const lead = splitCamel(from.slice(0, locks[0].at)); let small = "";
        while (lead.length > 1 && /^(?:Of|The|In|To|And|For|From|On|At|My|With|By)$/.test(lead[lead.length - 1])) small = lead.pop() + small;
        if (small && small !== "The") locks[0] = { ...locks[0], w: small + locks[0].w, at: locks[0].at - small.length };
      }
      const lockIds = new Set(locks.map(l => l.id));
      const owns = ownsOf(opts.chips).filter(e => !locks.some(l => l.w.includes(e.name)));      // your own words that still need a place
      const others = (opts.chips || []).filter(id => !lockIds.has(id) && byId.has(id) && (byId.get(id).cat !== "own" || owns.includes(byId.get(id))));
      const text = s => s.replace(/^(The|My|An|A)(?=[A-Z]|$)/, "");
      const first = !text(from.slice(0, locks[0].at)), end = locks[locks.length - 1];
      const last = end.at + end.w.length === from.length;
      const placed = name => locks.every(l => pieceAt(name, l.w) >= 0) &&
        (!first || !text(name.slice(0, pieceAt(name, locks[0].w)))) && (!last || name.endsWith(end.w));
      const hasOther = r => !owns.every(e => r.name.includes(e.name)) ? false : !others.length || r.parts.some(p => p.source && others.includes(p.source.id));
      curTone = opts.tone || "mixed";
      const pool = buildPool({ game, cls: opts.cls, asc: opts.asc, tone: opts.tone });
      const lockTokens = locks.length === 1 && locks[0].id != null ? chipTokens([locks[0].id], game).filter(t => t.w === locks[0].w) : [];
      const chipToks = chipTokens(others, game).filter(t => !t.loose && !t.derived);
      const seed = new Set();
      for (const id of [...lockIds, ...others]) { const e = byId.get(id); if (e) e.themes.forEach(t => seed.add(t)); }
      for (const l of locks) for (const s of splitCamel(l.w)) THEMES.themesOfWord(s).forEach(t => seed.add(t));
      // Only words of this game: with one word kept there is little room, so what the last check turns down can't always be made up for.
      // Weighing the whole pool is the slow part, so each kind of word is weighed once per roll and then drawn from many times
      const LISTS = { title: [0.6, TITLES], thehead: [0.35, THE_HEADS], folk: [0.7, FOLK] }, weighed = new Map();
      const draw = (slot, room) => {
        const list = LISTS[slot];
        if (!weighed.has(slot)) {
          const all = slotWords(pool, slot).filter(t => !t.src || !t.src.game || t.src.game === "b" || t.src.game === game), sums = new Float64Array(all.length);
          let sum = 0;
          for (let i = 0; i < all.length; i++) sums[i] = sum += all[i].weight * fit(all[i].themes, seed);
          weighed.set(slot, { all, sums, sum });
        }
        const { all, sums, sum } = weighed.get(slot);
        for (let k = 0; k < 6; k++) {
          let t;
          if (list && dice() < list[0]) t = word(pick(list[1]));
          else {
            const r = dice() * sum;
            let lo = 0, hi = all.length - 1;
            while (lo < hi) { const mid = (lo + hi) >> 1; if (sums[mid] < r) lo = mid + 1; else hi = mid; }
            t = all[lo];
          }
          if (t && t.w.length <= room) return t;
        }
        return null;
      };
      const tailed = w => /^(Of|In|From|For|To|With|On|At|By|Beyond|Beneath|Under|Among)[A-Z]/.test(w);
      const owner = l => possessives.has(l.w);           // Kitavas: something of theirs has to follow
      const fitsGap = (t, before, after) => {
        if (t.sfx) return !!before && !after && !tailed(before.w) && !owner(before);
        return (["n", "p", "c", "w", "h"].includes(t.pos) || (t.pos === "a" && !!after && !tailed(after.w))) && !(before && tailed(before.w) && !after);
      };
      // What goes in a gap: before the first locked word, between two, or after the last
      function gap(before, after, room) {
        // Room for two words: TukohamasFrostAndy, HolyBloodOfSouls
        if (!(before && after) && room >= 12 && dice() < 0.4) {
          const own = dice() < 0.5 && !(before && owner(before)), a = draw(own ? "person" : "adj", 8);
          const b = a && draw("head", room - a.w.length - 1);
          if (b) return [own ? { ...a, shown: /s$/i.test(a.w) ? a.w : a.w + "s" } : a, b];
        }
        const r = dice(), silly = opts.tone === "silly" || (opts.tone !== "epic" && dice() < 0.4);
        const plain = w => ({ w, pos: "x", src: null, themes: [] });
        if (before && after) return r < 0.5 && !owner(before) ? plain(pick(CONNECTORS.filter(c => c.length <= room && !tailed(after.w)))  || "And") : draw("title", room);
        if (after) {
          if (tailed(after.w)) return draw(r < 0.55 ? "head" : r < 0.75 ? "thehead" : r < 0.9 ? "person" : "folk", room);
          if (r < 0.25) { const t = draw("person", room - 1); return t && { ...t, shown: /s$/i.test(t.w) ? t.w : t.w + "s" }; }
          return draw(r < 0.75 ? "mod" : r < 0.9 ? "adj" : "short", room);
        }
        if (tailed(before.w) || r < 0.2) return silly ? plain(pick(MEME_AFTER)) : pickWord(tailed(before.w) ? ["Reborn", "Forever", "Eternal", "Returns", "Ascendant", "Unbound"] : RELATIONS, seed);
        if (!owner(before) && !isAdjective(before.w) && r < 0.5) return draw("sfx", room);
        return draw(r < 0.85 ? "head" : "title", room);
      }
      // A word of the pattern itself is kept: another pattern that has it, or this one with other words in it
      const ofPattern = locks.every(l => l.id == null || ((byId.get(l.id) || {}).cat === "own" && (opts.from.parts || []).length)) ? frameWord(locks[0].w) : "", way = !ofPattern ? 1 : dice() * (/^(?:An?|I)[A-Z]/.test(locks[0].w) ? 0.85 : 1);      // AGood only reads well in a pattern
      if (way < 0.85) {
        const framed = () => { for (let k = 0; k < 6 && frameIds(ofPattern).size; k++) { const r = generateOnce({ ...opts, locks: null, chips: others, frame: ofPattern }); if (r && placed(r.name) && hasOther(r) && !recent.has(r.name.toLowerCase())) return r; } return null; };
        const refilled = () => { for (let k = 0; k < 12; k++) { const r = refill(); if (r && placed(r.name) && hasOther(r) && !recent.has(r.name.toLowerCase())) return r; } return null; };
        const r = way < 0.5 ? framed() || refilled() : refilled() || framed();
        if (r) return r;
      }
      function refill() {
        const old = (opts.from.parts || []).filter(p => p.source && p.source.cat !== "quote" && p.word && pieceAt(from, p.word) >= 0 && !locks.some(l => l.w.includes(p.word) || p.word.includes(l.w)));
        if (!old.length || /^(?:lock|remix|mix-overlap)$/.test(opts.from.template || "")) return null;
        let name = from; const parts = [];
        for (const p of old) {
          const many = !THEMES.NAMES.has(p.word) && isPlural(p.word), room = MAX_LEN - name.length + p.word.length, t = draw(THEMES.NAMES.has(p.word) ? "person" : isAdjective(p.word) ? "adj" : "head", room - (many ? 2 : 0));
          if (!t || !t.src || t.sfx || !/^[A-Z][A-Za-z]+$/.test(t.w)) return null;
          const w = many && !isPlural(t.w) ? plural(t.w) : t.w;
          if (!many && isPlural(w) || name.includes(w)) return null;
          const at = pieceAt(name, p.word), before = name.slice(0, at).replace(/((?:^|[a-z]))An?$/, (_, s) => s + (/^(?:[AEIO]|U(?!ni|se|su))/.test(w) ? "An" : "A"));
          name = before + w + name.slice(at + p.word.length);
          parts.push({ word: w, t });
        }
        if (name.length > MAX_LEN || !valid(name, parts.map(p => ({ ...p.t, w: p.word })), {})) return null;
        return { name, template: "refill", pattern: null, parts: parts.map(p => ({ word: p.word, source: { id: p.t.src.id, name: p.t.src.name, cat: p.t.src.cat } })), variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
      }
      for (let k = 0; k < 160; k++) {
        if (lockTokens.length && k < 60 && dice() < 0.6) {
          const r = generateOnce({ ...opts, locks: null, chips: others, lockTokens });
          if (r && placed(r.name) && hasOther(r) && !recent.has(r.name.toLowerCase())) return r;
          continue;
        }
        const seq = [];
        if (!first) seq.push(null);
        locks.forEach((l, i) => { if (i) seq.push(null); seq.push(l); });
        if (!last) seq.push(null);
        let room = MAX_LEN - locks.reduce((n, l) => n + l.w.length, 0);
        const gaps = seq.map((s, i) => i).filter(i => !seq[i]).sort(() => dice() - 0.5);
        const filled = seq.slice();
        let ok = gaps.length > 0, need = others.length > owns.length && k < 130;
        const mine = new Map();
        for (const e of owns) { const i = pick(gaps); mine.set(i, [...(mine.get(i) || []), { ...e.tokens[1] }]); }
        gaps.forEach((i, n) => {
          if (!ok) return;
          const space = room - 2 * (gaps.length - 1 - n), b = seq[i - 1], a = seq[i + 1];
          let t = null;
          if (mine.has(i)) {                              // your word, with company when there is room: MercyOfMcFly stays possible
            t = mine.get(i).sort(() => dice() - 0.5);
            const left = space - t.reduce((n, x) => n + x.w.length, 0), x = left >= 4 && dice() < 0.8 && (b ? draw("title", left) : draw(dice() < 0.5 ? "adj" : "title", left));
            if (x) t = x.pos === "a" || dice() < 0.5 ? [x, ...t] : [...t, x];
          }
          else if (need) {
            const fit = chipToks.filter(t => t.src.cat !== "own" && t.w.length <= space && fitsGap(t, b, a));
            if (fit.length) { t = pick(fit); need = false; }
          }
          t = t || gap(b, a, space);
          const size = t && [].concat(t).reduce((n, x) => n + (x.shown || x.w).length, 0);
          if (!t || size > space) { ok = false; return; }
          filled[i] = t; room -= size;
        });
        if (!ok || (need && k < 90)) continue;            // other picks may miss out when there is no room
        const parts = filled.flat();
        const name = parts.map(p => p.shown || p.w).join("");
        const check = parts.map(p => (seq.includes(p) ? { w: p.w, pos: "x", src: null } : p));
        if (!placed(name) || recent.has(name.toLowerCase()) || !valid(name, check, {})) continue;
        if (cls && !others.length && namesClass(name, otherClassNames(cls, opts.asc)) && !namesClass(from, otherClassNames(cls, opts.asc))) continue;
        const ref = e => (e ? { id: e.id, name: e.name, cat: e.cat } : null);
        return { name, template: "lock", pattern: null, parts: parts.map(p => ({ word: p.w, source: ref(seq.includes(p) ? byId.get(p.id) : p.src || entryCalled(p.w)), ...(seq.includes(p) && (opts.from.parts || []).some(q => q.kin && q.word === p.w) ? { kin: true } : {}) })),
          variants: variants(name, parts.map(p => p.w), { id: "lock" }) };
      }
      return null;
    }
