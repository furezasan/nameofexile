    // Several words of your own rarely fit together. One is always there; the rest come along when there is room, and take turns otherwise
    function takeTurns(opts, owns, locked) {
      const lockedOwn = locked && owns.some(e => opts.locks.some(l => l.w.includes(e.name)));
      const without = keep => ({ ...opts, chips: opts.chips.filter(id => !owns.some(e => e.id === id) || keep.some(e => e.id === id)) });
      const seen = new Set((opts.avoid || []).map(x => x.toLowerCase())), size = l => l.reduce((n, e) => n + e.name.length, 0);
      const held = locked ? opts.locks.map(l => l.w) : [], isHeld = e => held.some(w => w.includes(e.name)), room = MAX_LEN - held.join("").length;
      let spare = null;
      return mostOf(() => {
        const order = owns.filter(e => !isHeld(e)), x = dice(), least = lockedOwn ? 0 : 1;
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
      for (let k = 0; k < goes && (k < 4 || !tooLong(t0, 60)); k++) {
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
        const r = mostOf(() => { let r = null; for (let k = 0; k < 6; k++) { r = lockedName(opts) || r; if (!r || holdsUp(r, opts, k, WHILE_ROLLED) && sizeFits(r, opts)) break; } return r; }, opts, 14);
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
          if (r && (!bare || dice() < 0.25)) break;      // nothing found: try again
          if (!r && k && (opts.chips || []).length) break;
        }
        // Nothing picked, so something always fits: forget which patterns came up lately and try again
        if (!r && !(opts.chips || []).length) { recentMade.length = 0; for (let k = 0; k < 6 && !r; k++) r = rollBest(opts); }
        return remember(r || rescue(opts));
      }
      // Your own words always make it into the name, all of them. Other picks may miss out.
      const size = owns.reduce((n, e) => n + e.name.length, 0);
      // Your word is written into some patterns already: good -> WasIAGoodHierophant
      if (owns.length === 1 && frameIds(owns[0].name).size && dice() < 0.3) {
        const e = owns[0], chips = (opts.chips || []).filter(id => id !== e.id);
        for (let k = 0; k < 6; k++) { const r = generateOnce({ ...opts, chips, frame: e.name }); if (r && pieceAt(r.name, e.name) >= 0) return remember({ ...r, parts: [...r.parts, { word: e.name, source: { id: e.id, name: e.name, cat: e.cat } }].sort((a, b) => r.name.indexOf(a.word) - r.name.indexOf(b.word)) }); }
      }
      if (owns.length < 3 && size <= 16) {      // little room left: building around them is quicker
        const r = rollBest(opts, r => owns.every(e => r.name.includes(e.name)));
        if (r) return remember(r);
      }
      if (size > MAX_LEN) return null;
      for (let k = 0; k < 8 && size + 3 <= MAX_LEN; k++) {        // build around them: words before, between or after
        const order = owns.slice().sort(() => dice() - 0.5), spot = Math.floor(dice() * (order.length + 1));
        const names = order.map(e => e.name);
        names.splice(spot, 0, "Zzz");
        const r = lockedName({ ...opts, from: { name: names.join(""), parts: [] }, locks: order.map(e => ({ w: e.name, id: e.id })) });
        if (r) return remember(r);
      }
      const names = owns.map(e => e.name).sort(() => dice() - 0.5), name = names.join("");      // no room for more: your word is the name
      return remember({ name, template: "own", pattern: null, parts: owns.map(e => ({ word: e.name, source: { id: e.id, name: e.name, cat: e.cat } })), variants: variants(name, names, { id: "own" }) });
    }
    // No pattern took any of the picks: build around one of their words, or give the voice line as it is
    function rescue(opts) {
      const picks = (opts.chips || []).map(id => byId.get(id)).filter(Boolean).sort(() => dice() - 0.5);
      for (const e of picks) {
        if (e.cat === "quote" && e.full.length >= MIN_LEN && e.full.length <= MAX_LEN)
          return { name: e.full, template: "quote", pattern: null, parts: [{ word: e.full, source: { id: e.id, name: e.name, cat: e.cat } }], variants: variants(e.full, splitCamel(e.full), { id: "quote" }) };
        const words = [...new Set(chipTokens([e.id], opts.game || "1").filter(t => !t.loose && !t.derived && !t.quote && !t.sfx && /^[A-Z][A-Za-z]{2,18}$/.test(t.w)).map(t => t.w))].sort((a, b) => b.length - a.length);
        for (const w of words) for (const name of dice() < 0.5 ? [w + "Zzz", "Zzz" + w] : ["Zzz" + w, w + "Zzz"]) {
          const r = lockedName({ ...opts, chips: [e.id], from: { name, parts: [] }, locks: [{ w, id: e.id }] });
          if (r) return r;
        }
      }
      return null;
    }
    const ownsOf = ids => (ids || []).map(id => byId.get(id)).filter(e => e && e.cat === "own");

