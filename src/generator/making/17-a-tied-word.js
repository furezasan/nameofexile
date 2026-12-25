    /* ---------- the other word of a pattern ----------
       Once a pattern has one word, the next may be something the game ties to it: a boss and their area, a skill and the boss that drops it.
       About half the time, or more where the pattern says who does what to whom; else it is any word that suits, or every Kitava would come with the same few */
    const TIED_CHANCE = Object.fromEntries([...["mod", "head", "short", "title", "adj", "epithet", "tiny", "thehead", "loremix", "lore", "cthing", "memex", "creature", "item", "wasright"].map(s => [s, 0.5]),
      ...["proper", "person", "spot", "spotin", "realm", "area", "bossname", "killtarget", "deathby", "memewho", "actor", "martyr"].map(s => [s, 0.75])]);
    const TIED_WORDS = new Set(["mod", "head", "short", "title", "adj", "tiny", "loremix", "lore"]), NO_ANCHOR = new Set(["class", "quote", "own", "meta", "build", "mtx", "expansion"]), NO_PARTNER = new Set(["league", "class", "expansion", "quote", "mtx"]);
    const tokensAt = new WeakMap(), partnersSeen = new Map();
    function tokensOf(pool, id) {
      let m = tokensAt.get(pool);
      if (!m) { tokensAt.set(pool, m = new Map()); for (const t of pool) if (t.src) keepIn(m, t.src.id, t); }
      return m.get(id) || [];
    }
    // [entry, weight]: the closer the tie the more often, as in heapsOf()
    function partnersOf(e, game, far) {
      const key = (far ? "far " : "") + game + "|" + e.id; let l = partnersSeen.get(key);
      if (!l) {
        const own = new Set(e.name.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3)), seen = new Set([e.id]); l = [];
        for (const [kind, xs] of waysFrom(e, game)) if (!["cameWith", "ours", "theme", "works"].includes(kind)) {
          const ok = [...new Set(xs)].filter(x => !NO_PARTNER.has(x.cat) && !seen.has(x.id) && !x.name.toLowerCase().split(/[^a-z]+/).some(w => own.has(w)));
          for (const x of ok) { seen.add(x.id); l.push([x, FADES ** (FAR[kind] - 1) / Math.sqrt(ok.length)]); }
        }
        // A pick with hardly any of its own: whoever is behind those: the boss that drops a ring, and where he is
        if (far && l.length < 8) for (const h of heapsOf(e, game)) if (h.l[0].d > 1 && h.l[0].d <= 4 && !["cameWith", "ours", "theme", "works"].includes(h.l[0].kind)) for (const b of shuffled(h.l).slice(0, 12)) if (!NO_PARTNER.has(b.x.cat) && !seen.has(b.x.id)) { seen.add(b.x.id); l.push([b.x, h.w / Math.min(12, h.l.length)]); }
        if (partnersSeen.size > 600) partnersSeen.clear();
        partnersSeen.set(key, l);
      }
      return l;
    }
    function tiedWord(slot, pool, game, by, far) {
      const e = by && by.src && (by.src.real || by.src), chance = TIED_CHANCE[slot];
      if (!chance || !e || NO_ANCHOR.has(e.cat) || Math.random() > chance) return null;
      const ask = slot === "lore" ? "loremix" : slot, said = by.w.toLowerCase(), l = [];
      for (const [x, w] of partnersOf(e, game, far)) { const ts = tokensOf(pool, x.id).filter(t => slotAccepts(ask, t) && !t.silly && t.w.toLowerCase() !== said); for (const t of ts) l.push({ t, w: w / ts.length }); }
      const own = e.name.toLowerCase(), src = { ...e, id: e.id + "~", real: e }, beast = isBeast(e), words = [];
      if (TIED_WORDS.has(slot)) for (const g of allGroupsOf(e, game)) if (!["piece", "kind", "odd", "mechanics", "rewards"].includes(g.kind)) {
        const ts = [...g.n.map(w => ({ w, pos: "n" })), ...g.a.concat(g.hues).map(w => ({ w, pos: "a" }))].map(t => ({ ...t, src, themes: e.themes, weight: 1, named: true })).filter(t => !own.includes(t.w.toLowerCase()) && t.w.toLowerCase() !== said && !THEMES.NAMES.has(t.w) && (beast || !TIE_HUMAN.has(t.w)) && slotAccepts(ask, t));
        if (ts.length) words.push({ ts, weight: g.weight * Math.min(1, ts.length / 4) });
      }
      if (words.length && Math.random() < (l.length ? 0.5 : 0.8)) {
        const n = words.reduce((k, g) => k + g.ts.length, 0);
        return Math.random() < n / 5 ? pick(pickWeighted(words, g => g.weight).ts) : null;
      }
      if (!l.length || Math.random() > l.length / 5) return null;      // the only friend somebody has isn't in every name
      const got = pickWeighted(l, x => x.w).t;
      return slot === "area" ? areaForm(got) : got;
    }
    // Somebody known in the game, the better known the more often: whoever the game ties the most to
    const folkSeen = {};
    function knownFolk(game) {
      const l = folkSeen[game] = folkSeen[game] || entries.filter(e => PERSON.has(e.cat) && !e.hidden && !e.extra && (e.game === "b" || e.game === game)).map(e => ({ e, t: e.tokens.find(t => t.pos === "p" && !t.derived && !t.loose && t.w.length <= 10 && slotAccepts("person", { ...t, src: e })), n: tiesOf(e, game).length })).filter(x => x.t && x.n > 5);
      const x = l.length ? pickWeighted(l, x => x.n) : null;
      return x && { ...x.t, src: x.e, themes: x.e.themes };
    }
