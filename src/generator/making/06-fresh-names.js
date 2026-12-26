    /* ---------- Variety: recent patterns and words cool down ---------- */
    // Remembers the last few names this generator made, so the next ones avoid the same pattern,
    // the same opening ("DiedAt", "WillDie", "Martyr") and the same key words for a while.
    const recentMade = [], madeAt = new Map(), MADE_MAX = 200, MADE_PICKED = 25;      // and the last 200 names stay away as they are, 25 with picks: two of them have only so many good ones
    let made = 0;
    const madeLately = (r, opts) => made - (madeAt.get(r.name.toLowerCase()) ?? -MADE_MAX) < ((opts.chips || []).length ? MADE_PICKED : MADE_MAX);
    const COOL_TEMPLATES = 8, COOL_LEADS = 10, COOL_WORDS = 6;
    function lead(name) {
      const w = splitCamel(name);
      const i = w[0] === "The" || w[0] === "My" || w[0] === "I" ? 1 : 0;
      return w.slice(i, i + (w[i] && w[i].length <= 4 ? 2 : 1)).join("").toLowerCase();   // "DiedAt", "WillDie", "Martyr"
    }
    function keyWords(name) {
      return splitCamel(name).map(w => w.toLowerCase()).filter(w => w.length >= 4 && !SMALL(w));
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
    const literal = tpl => tpl.tone === "silly" || tpl.literal;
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

