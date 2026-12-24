    /* ---------- Variety: recent patterns and words cool down ---------- */
    // Remembers the last few names this generator made, so the next ones avoid the same pattern,
    // the same opening ("DiedAt", "WillDie", "Martyr") and the same key words for a while.
    const recentMade = [], madeAt = new Map(), MADE_MAX = 200, MADE_PICKED = 25;      // and the last 200 names stay away as they are, 25 with picks: two of them have only so many good ones
    let made = 0;
    const madeLately = (r, opts) => made - (madeAt.get(r.name.toLowerCase()) ?? -MADE_MAX) < ((opts.chips || []).length ? MADE_PICKED : MADE_MAX);
    const COOL_TEMPLATES = 8, COOL_LEADS = 10, COOL_WORDS = 6;
    const FUNCTION_WORDS = new Set("the of my is are a an in to and for by your im at on it its was who no one not all".split(" "));
    function lead(name) {
      const w = splitCamel(name);
      const i = w[0] === "The" || w[0] === "My" || w[0] === "I" ? 1 : 0;
      return w.slice(i, i + (w[i] && w[i].length <= 4 ? 2 : 1)).join("").toLowerCase();   // "DiedAt", "WillDie", "Martyr"
    }
    function keyWords(name) {
      return splitCamel(name).map(w => w.toLowerCase()).filter(w => w.length >= 4 && !FUNCTION_WORDS.has(w));
    }
    function fresh(name, tplId, strict) {
      if (!strict) return true;
      if (!/^(?:remix|fore|blend)$/.test(tplId) && recentMade.slice(-COOL_TEMPLATES).some(r => r.tpl === tplId)) return false;
      const l = lead(name);
      if (recentMade.slice(-COOL_LEADS).some(r => r.lead === l)) return false;
      const ws = new Set(recentMade.slice(-COOL_WORDS).flatMap(r => r.words));
      return !keyWords(name).some(w => ws.has(w));
    }
    function remember(r) {
      if (r) {
        recentMade.push({ tpl: r.template, lead: lead(r.name), words: keyWords(r.name) });
        if (recentMade.length > 20) recentMade.shift();
        const n = r.name.toLowerCase(); madeAt.delete(n); madeAt.set(n, made++);
        if (madeAt.size > MADE_MAX) madeAt.delete(madeAt.keys().next().value);
      }
      return r;
    }

    // Is the word still in the name? Allows for its ending changing: Wolf -> Wolves
    // Whether a word is in the name, its ending aside (Mace: Macy, Wolf: Wolves). Short ones need more: "Delf" is not in "Deluxe"
    const holds = (name, w) => {
      const n = name.toLowerCase(), x = w.toLowerCase();
      if (n.includes(x)) return true;
      if (x.length < 4) return false;
      return x.length > 4 || /[ey]$/.test(x) ? n.includes(x.slice(0, -1)) : /f$/.test(x) && n.includes(x.slice(0, -1) + "ve");
    };
    // Jokes and deaths name real bosses, areas and orbs, so they stick to the chosen game: no "FirstToKillHillock" in PoE2.
    const literal = tpl => tpl.tone === "silly" || tpl.id === "will-die-in" || tpl.id === "will-die-for";
    const ownPools = new Map();
    function ownPool(pool, game) {
      if (!ownPools.has(pool)) ownPools.set(pool, pool.filter(t => !t.src || t.src.game === "b" || t.src.game === game));
      return ownPools.get(pool);
    }
    // Names of classes other than the chosen one. Those that are everyday words (Shadow, Champion) don't count.
    const EVERYDAY = new Set("shadow champion guardian oracle titan warden luminary".split(" "));
    const otherCache = new Map();
    function otherClassNames(cls, asc) {
      const key = cls + "|" + (asc || "");
      if (!otherCache.has(key)) {
        const own = new Set(), all = new Set();
        for (const e of entries) if (e.cat === "class") (e.classes.includes(cls) && !sister(e, asc) ? own : all).add(e.full.toLowerCase());
        otherCache.set(key, new Set([...all].filter(w => !own.has(w) && !EVERYDAY.has(w) && ![...own].some(o => o.endsWith(w)))));
      }
      return otherCache.get(key);
    }
    function namesClass(name, names) {
      return !!names && splitCamel(name).some(w => names.has(w.toLowerCase()) || names.has(w.toLowerCase().replace(/s$/, "")));
    }

    // Several words of your own rarely fit together. One is always there; the rest come along when there is room, and take turns otherwise
    function takeTurns(opts, owns, locked) {
      const lockedOwn = locked && owns.some(e => opts.locks.some(l => l.w.includes(e.name)));
      const without = keep => ({ ...opts, chips: opts.chips.filter(id => !owns.some(e => e.id === id) || keep.some(e => e.id === id)) });
      const seen = new Set((opts.avoid || []).map(x => x.toLowerCase())), size = l => l.reduce((n, e) => n + e.name.length, 0);
      const held = locked ? opts.locks.map(l => l.w) : [], isHeld = e => held.some(w => w.includes(e.name)), room = MAX_LEN - held.join("").length;
      let spare = null;
      return mostOf(() => {
        const order = owns.filter(e => !isHeld(e)), x = Math.random(), least = lockedOwn ? 0 : 1;
        let n = Math.min(order.length, x < 0.3 ? owns.length : x < 0.5 ? 2 : lockedOwn && x > 0.75 ? 0 : 1);
        while (n > least && size(order.slice(0, n)) > room) n--;
        const r = generate(without(order.slice(0, n).concat(owns.filter(isHeld))));
        spare = spare || r;
        return r && !seen.has(r.name.toLowerCase()) ? r : null;
      }, opts, 6) || spare;
    }
    // Of a few goes, the name with the most of what was selected in it, the first picks counting most
    function mostOf(make, opts, goes) {
      const wants = wantsOf(opts), full = 2 ** wants.length - 1, t0 = performance.now();
      let best = null, reach = -1;
      for (let k = 0; k < goes && (k < 4 || performance.now() - t0 < 60); k++) {
        const r = make(), got = r ? showsOf(r, wants).reduce((s, x) => s * 2 + (x ? 1 : 0), 0) : -1;
        if (got > reach) { best = r; reach = got; }
        if (reach === full) break;
      }
      return best;
    }
    // A kept word that is (part of) a word of your own: Was is kept and WasI typed. Keep all of WasI, and say it is yours
    function ownLocks(opts, owns) {
      let name = opts.from.name;
      const locks = opts.locks.map(l => {
        const e = owns.find(e => e.name === l.w) || owns.find(e => pieceAt(e.name, l.w) >= 0);
        if (!e) return l;
        const at = pieceAt(name, l.w);
        if (pieceAt(name, e.name) < 0 && at >= 0) name = name.slice(0, at) + e.name + name.slice(at + l.w.length);
        return { ...l, w: e.name, id: e.id };
      });
      return { ...opts, from: { ...opts.from, name }, locks: locks.filter((l, i) => locks.findIndex(x => x.w === l.w) === i) };
    }
    function generate(opts) {
      const locked = !!(opts.locks && opts.locks.length && opts.from);
      const owns = ownsOf(opts.chips);
      if (locked && owns.length) opts = ownLocks(opts, owns);
      if (owns.length > 1 && !opts.together) return takeTurns({ ...opts, together: true }, owns, locked);
      if (locked) {
        const r = mostOf(() => { let r = null; for (let k = 0; k < 6; k++) { r = lockedName(opts) || r; if (!r || sizeFits(r, opts)) break; } return r; }, opts, 14);
        for (const e of owns) if (r && r.name.includes(e.name) && !r.parts.some(p => p.source && p.source.id === e.id)) r.parts = [...r.parts, { word: e.name, source: { id: e.id, name: e.name, cat: e.cat } }];
        return remember(r);      // little room left: another try often finds a fit
      }
      if (!owns.length) {
        // The pick and the class with nothing else (PrivateLeagueNecromancer) is what everyone would get: mostly try for more
        let r = null;
        for (let k = 0; k < 4; k++) {
          r = rollBest(opts) || r;
          const bare = r && opts.cls && opts.cls !== "any" && (opts.chips || []).length && r.parts.length === 2 &&
            r.parts.every(p => p.source) && r.parts.some(p => p.source.cat === "class" && !opts.chips.includes(p.source.id)) &&
            r.parts.some(p => opts.chips.includes(p.source.id));
          if (r && (!bare || Math.random() < 0.25)) break;      // nothing found: try again
          if (!r && k && (opts.chips || []).length) break;
        }
        // Nothing picked, so something always fits: forget which patterns came up lately and try again
        if (!r && !(opts.chips || []).length) { recentMade.length = 0; for (let k = 0; k < 6 && !r; k++) r = rollBest(opts); }
        return remember(r || rescue(opts));
      }
      // Your own words always make it into the name, all of them. Other picks may miss out.
      const size = owns.reduce((n, e) => n + e.name.length, 0);
      // Your word is written into some patterns already: good -> WasIAGoodHierophant
      if (owns.length === 1 && frameIds(owns[0].name).size && Math.random() < 0.3) {
        const e = owns[0], chips = (opts.chips || []).filter(id => id !== e.id);
        for (let k = 0; k < 6; k++) { const r = generateOnce({ ...opts, chips, frame: e.name }); if (r && pieceAt(r.name, e.name) >= 0) return remember({ ...r, parts: [...r.parts, { word: e.name, source: { id: e.id, name: e.name, cat: e.cat } }].sort((a, b) => r.name.indexOf(a.word) - r.name.indexOf(b.word)) }); }
      }
      if (owns.length < 3 && size <= 16) {      // little room left: building around them is quicker
        const r = rollBest(opts, r => owns.every(e => r.name.includes(e.name)));
        if (r) return remember(r);
      }
      if (size > MAX_LEN) return null;
      for (let k = 0; k < 8 && size + 3 <= MAX_LEN; k++) {        // build around them: words before, between or after
        const order = owns.slice().sort(() => Math.random() - 0.5), spot = Math.floor(Math.random() * (order.length + 1));
        const names = order.map(e => e.name);
        names.splice(spot, 0, "Zzz");
        const r = lockedName({ ...opts, from: { name: names.join(""), parts: [] }, locks: order.map(e => ({ w: e.name, id: e.id })) });
        if (r) return remember(r);
      }
      const names = owns.map(e => e.name).sort(() => Math.random() - 0.5), name = names.join("");      // no room for more: your word is the name
      return remember({ name, template: "own", pattern: null, parts: owns.map(e => ({ word: e.name, source: { id: e.id, name: e.name, cat: e.cat } })), variants: variants(name, names, { id: "own" }) });
    }
    // No pattern took any of the picks: build around one of their words, or give the voice line as it is
    function rescue(opts) {
      const picks = (opts.chips || []).map(id => byId.get(id)).filter(Boolean).sort(() => Math.random() - 0.5);
      for (const e of picks) {
        if (e.cat === "quote" && e.full.length >= MIN_LEN && e.full.length <= MAX_LEN)
          return { name: e.full, template: "quote", pattern: null, parts: [{ word: e.full, source: { id: e.id, name: e.name, cat: e.cat } }], variants: variants(e.full, splitCamel(e.full), { id: "quote" }) };
        const words = [...new Set(chipTokens([e.id], opts.game || "1").filter(t => !t.loose && !t.derived && !t.quote && !t.sfx && /^[A-Z][A-Za-z]{2,18}$/.test(t.w)).map(t => t.w))].sort((a, b) => b.length - a.length);
        for (const w of words) for (const name of Math.random() < 0.5 ? [w + "Zzz", "Zzz" + w] : ["Zzz" + w, w + "Zzz"]) {
          const r = lockedName({ ...opts, chips: [e.id], from: { name, parts: [] }, locks: [{ w, id: e.id }] });
          if (r) return r;
        }
      }
      return null;
    }
    const ownsOf = ids => (ids || []).map(id => byId.get(id)).filter(e => e && e.cat === "own");

    /* ---------- Locked words: keep part of a name, reroll the rest ---------- */
    const GLUE_WORDS = /^(Of|The|In|An|A|To|And|For|From|On|At|My|Is|With|By|I|Or|Your|Im)$/;
    const GLUED = new RegExp("^(?:(?:" + GLUE_WORDS.source.slice(2, -2) + ")(?=[A-Z][a-z])|(?:" + GLUE_WORDS.source.slice(2, -2).split("|").filter(w => w.length > 1).join("|") + ")(?=[A-Z]))+");      // no lookbehind anywhere: Safari before 16.4 can't read it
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
        if (!GLUE_WORDS.test(w) && w) take(at < 0 && /^[A-Z]{2,}$/.test(w) ? (new RegExp(w + "[a-z]{2,}(?![a-z])").exec(name) || [w])[0] : w, false);      // ESkissed is one word
      }
      cuts.sort((a, b) => a.i - b.i);
      const out = [];
      const loose = text => {
        const words = text.match(/^[a-z]+|[A-Z]{2,}(?=[A-Z][a-z]|$)|[A-Z][a-z]*/g) || [];
        const camel = splitCamel(text);
        const list = camel.join("") === text ? camel : words.join("") === text ? words : [text];
        for (const w of list) {
          const small = GLUE_WORDS.test(w) || w === "IA" || /^[A-Z]$/.test(w), before = out[out.length - 1];      // IA: Was I A Good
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
        for (const t of TEMPLATES) for (const s of String(t.join || t.make || "").match(/"[A-Za-z]+"/g) || []) for (const x of s.match(/[A-Z][a-z]{2,}/g) || []) if (!GLUE_WORDS.test(x)) { if (!frames.has(x)) frames.set(x, new Set()); frames.get(x).add(t.id); }
      }
      if (!frames.has(w) && /[a-z][A-Z]/.test(w)) frames.set(w, new Set(TEMPLATES.filter(t => (String(t.join || t.make || "").match(/"[A-Za-z]+"/g) || []).some(s => pieceAt(s.slice(1, -1), w) >= 0)).map(t => t.id)));      // WasI, WasIAGood
      return frames.get(w) || NO_FRAMES;
    }
    const NO_FRAMES = new Set();
    const frameWord = w => splitCamel(w).filter(x => !GLUE_WORDS.test(x)).sort((a, b) => b.length - a.length)[0] || "";
    const CONNECTORS = ["And", "Or", "Over", "For", "Before", "Then", "Needs", "Beats", "Loves", "Hates", "Owns", "Fears"];
    function lockedName(opts) {
      const game = opts.game || "1", from = opts.from.name;
      const cls = opts.cls && opts.cls !== "any" ? opts.cls : null;
      const recent = new Set((opts.avoid || []).map(s => s.toLowerCase()));
      recent.add(from.toLowerCase());
      const locks = opts.locks.map(l => ({ ...l, at: pieceAt(from, l.w) })).filter(l => l.at >= 0).sort((a, b) => a.at - b.at);
      if (!locks.length) return generateOnce(opts);
      // Cassia kept in MutedForCassia: half the time with its For, HushedForCassia, half the time free of it
      if (Math.random() < 0.5 && !frameIds(frameWord(locks[0].w)).size) {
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
      // Weighing the whole pool is the slow part, so each kind of word is weighed once per roll and then drawn from many times
      const LISTS = { title: [0.6, TITLES], thehead: [0.35, THE_HEADS], folk: [0.7, FOLK] }, weighed = new Map();
      const draw = (slot, room) => {
        const list = LISTS[slot];
        if (!weighed.has(slot)) {
          const all = slotWords(pool, slot), sums = new Float64Array(all.length);
          let sum = 0;
          for (let i = 0; i < all.length; i++) sums[i] = sum += all[i].weight * fit(all[i].themes, seed);
          weighed.set(slot, { all, sums, sum });
        }
        const { all, sums, sum } = weighed.get(slot);
        for (let k = 0; k < 6; k++) {
          let t;
          if (list && Math.random() < list[0]) t = word(pick(list[1]));
          else {
            const r = Math.random() * sum;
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
        if (!(before && after) && room >= 12 && Math.random() < 0.4) {
          const own = Math.random() < 0.5 && !(before && owner(before)), a = draw(own ? "person" : "adj", 8);
          const b = a && draw("head", room - a.w.length - 1);
          if (b) return [own ? { ...a, shown: /s$/i.test(a.w) ? a.w : a.w + "s" } : a, b];
        }
        const r = Math.random(), silly = opts.tone === "silly" || (opts.tone !== "epic" && Math.random() < 0.4);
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
      const ofPattern = locks.every(l => l.id == null || ((byId.get(l.id) || {}).cat === "own" && (opts.from.parts || []).length)) ? frameWord(locks[0].w) : "", way = !ofPattern ? 1 : Math.random() * (/^(?:An?|I)[A-Z]/.test(locks[0].w) ? 0.85 : 1);      // AGood only reads well in a pattern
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
        if (lockTokens.length && k < 60 && Math.random() < 0.6) {
          const r = generateOnce({ ...opts, locks: null, chips: others, lockTokens });
          if (r && placed(r.name) && hasOther(r) && !recent.has(r.name.toLowerCase())) return r;
          continue;
        }
        const seq = [];
        if (!first) seq.push(null);
        locks.forEach((l, i) => { if (i) seq.push(null); seq.push(l); });
        if (!last) seq.push(null);
        let room = MAX_LEN - locks.reduce((n, l) => n + l.w.length, 0);
        const gaps = seq.map((s, i) => i).filter(i => !seq[i]).sort(() => Math.random() - 0.5);
        const filled = seq.slice();
        let ok = gaps.length > 0, need = others.length > owns.length && k < 130;
        const mine = new Map();
        for (const e of owns) { const i = pick(gaps); mine.set(i, [...(mine.get(i) || []), { ...e.tokens[1] }]); }
        gaps.forEach((i, n) => {
          if (!ok) return;
          const space = room - 2 * (gaps.length - 1 - n), b = seq[i - 1], a = seq[i + 1];
          let t = null;
          if (mine.has(i)) {                              // your word, with company when there is room: MercyOfMcFly stays possible
            t = mine.get(i).sort(() => Math.random() - 0.5);
            const left = space - t.reduce((n, x) => n + x.w.length, 0), x = left >= 4 && Math.random() < 0.8 && (b ? draw("title", left) : draw(Math.random() < 0.5 ? "adj" : "title", left));
            if (x) t = x.pos === "a" || Math.random() < 0.5 ? [x, ...t] : [...t, x];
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
        return { name, template: "lock", pattern: null, parts: parts.map(p => ({ word: p.w, source: ref(seq.includes(p) ? byId.get(p.id) : p.src || byFull.get(p.w.toLowerCase())), ...(seq.includes(p) && (opts.from.parts || []).some(q => q.kin && q.word === p.w) ? { kin: true } : {}) })),
          variants: variants(name, parts.map(p => p.w), { id: "lock" }) };
      }
      return null;
    }
    // Game talk stays out of Epic unless it was picked, and "a"/"an" have to agree
    const SLANG = /(?:^|[a-z])(Tink|Loot|Stash|Reroll|Vendor|Nerfs?|Lag|Lagging|Patch|Patches|Meta|Wallet|Rng|Gaming|Maps|Taxes|Guides|Trade|Wiki|Fun|Advice|Feedback|Touching|Criticism|Oops|Oopsie|Respec|Zoomer|Bot|Bricked|Juice|Juiced|Afk|Science|Dps|Build|Divs|Overleveled|Underleveled|Logic|Sixlink|Ragequit|Salvage|Craft|Ninja|Boys|Grind|Cooked|Washed|Carry|Reason|OneMoreMap|Awh|Oops|Heh|Huh|Whoa|Hey|Ya|Yer|Bro|Okay|Ok|Hah|Eh|Seasick|Training|Clout|Divines|Exalts|Content|Jackass|Hahaha|Haha|Jiff|Ugh|Ahh|Ahhh|Ach|Mmm|Nope|Pls|Drop|Hideout|Campaign|Sleep(?=$)|Yay|Whoops|Uhh|Uh|Hmm|Umm)(?![a-z])/;
    const BAD_ARTICLE = /(?:^|[a-z])(?:A(?!One|Uni|Use|Once|Eu)[AEIOU][a-z]|An(?!Hour|Honest|Heir)[B-DF-HJ-NP-TV-Z][a-z])/;
    // Made-up forms (Egged, Ribbed) are for the other tones, bar the ones with some menace
    const wholeLines = new Set(entries.filter(e => e.cat === "quote" && / \S+ /.test(e.name)).map(e => e.full.toLowerCase()));      // lines are there to be remade, not copied
    const oddWords = new Set(), GOOD_ODD = new Set("Rotted Blooded Griefed Frosted Scarred Burned Fanged Bladed Thorned Crowned Flamed Reaper Slasher Howler Crusher Hunter Killer Sinner Harper Breaker Ripper Scourer Mauler Watcher Drowned Slayer Fallen Cloaked Masked Veiled Haunted Horned Gutted Branded Shocked Stunned".split(" "));
    yield;
    for (const e of entries) for (const t of e.tokens) if (t.loose && !GOOD_ODD.has(t.w)) oddWords.add(t.w);
    yield;
    for (const e of entries) for (const t of e.tokens) if (!t.loose) oddWords.delete(t.w);
    function reads(r, opts) {
      const mine = (opts.chips || []).concat((opts.lockTokens || []).map(t => t && t.src && t.src.id)).map(id => byId.get(id)).filter(Boolean);
      const held = w => mine.some(e => e.full.includes(w) || e.tokens.some(t => t.w.includes(w)));
      const a = BAD_ARTICLE.exec(r.name);
      if (a && !mine.some(e => e.cat === "own")) return false;
      if (wholeLines.has(r.name.toLowerCase()) && !/^(?:told-line|quote)$/.test(r.template) && !mine.some(e => e.cat === "own")) return false;
      if (r.template === "quote" && mine.some(e => e.full === r.name && e.cat === "quote") && Math.random() < 0.95) return false;
      // Only the chosen game's things, and no other shield's name on a unique shield: Svalinn is no Goldworked Tower Shield
      const game = opts.game || "1", slots = new Set(mine.filter(e => e.cat === "unique").flatMap(e => e.links.filter(k => SLOT_KIND.test(k)))), worn = mine.filter(e => e.cat === "unique").flatMap(e => wornOn.get(game + "|" + e.name) || []);
      for (const p of r.parts) {
        const x = p.source && !p.kin && byId.get(p.source.id);
        if (!x || mine.includes(x)) continue;
        if (x.game !== "b" && x.game !== game) return false;
        if (x.cat === "base" && slots.size && !worn.includes(x.name) && x.links.some(k => slots.has(k))) return false;
      }
      if (/Italic/.test(r.name)) return false;             // a stray formatting tag in the game's own text
      if (opts.tone !== "epic") return true;
      const first = r.parts.length && r.parts[0].word || "";
      if (!mine.length && /^(the-short-suffix|short-suffix|participle)$/.test(r.template) && first.length > 6) return false;      // Ragetongue, not Backwashskin
      if (!mine.length && r.parts.some(p => oddWords.has(p.word))) return false;
      if (r.template === "shorthand" && !mine.length) return false;
      const m = SLANG.exec(r.name);
      return !m || held(m[1]);
    }
