    /* ---------- Never include: names that hold any of these are rolled again ---------- */
    const neverCache = new Map(), ENDS = new RegExp("^(s|es|ed|er|ers|y|ish|" + SUFFIXES.join("|") + ")?$");
    // The words an entry goes by: Kitava and his joke spellings, "ChaosInoculation" and CI but not every Chaos
    function wordsOf(x) {
      if (neverCache.has(x)) return neverCache.get(x);
      const e = byId.get(x), ws = new Set();
      if (!e) ws.add(lettersOnly(String(x).split(/[^A-Za-z']+/).map(cap).join("")));
      else {
        ws.add(e.full.replace(/^The(?=[A-Z])/, ""));
        const plain = new Set(e.tokens.filter(t => !t.loose && !t.derived && !t.silly && !t.meta && !t.phrase).map(t => t.w));
        for (const t of e.tokens) if (!t.loose && !t.derived && (t.silly || t.meta || plain.size === 1 || (t.pos === "p" && ["god", "boss"].includes(e.cat)))) ws.add(t.w);
        if (e.cat === "league" && LEAGUE_SHORT[e.name]) ws.add(LEAGUE_SHORT[e.name]);
      }
      const out = [...ws].filter(w => w && w.length > 1);
      neverCache.set(x, out);
      return out;
    }
    // Longer words count wherever they are (Kitavamaw); short ones only as a word: Rat is in RatKing, not in Ratio
    function holdsWord(name, w) {
      if (w.length >= 5) return name.toLowerCase().includes(w.toLowerCase());
      for (let i = name.indexOf(w); i >= 0; i = name.indexOf(w, i + 1)) {
        const caps = /^[A-Z]+$/.test(w);
        if (caps && i && /[A-Z]/.test(name[i - 1])) continue;      // PL is not in MPL, but The is in PLThe
        if (caps || ENDS.test(/^[a-z]*/.exec(name.slice(i + w.length))[0])) return true;
      }
      return false;
    }
    const holdsAny = (name, never) => (never || []).some(x => wordsOf(x).some(w => holdsWord(name, w)));
    // Made from it or named after it; an entry's own words are let through when they are ordinary ones, like the Chaos of Chaos Inoculation
    const barred = (r, never) => holdsAny(r.name, never) || (r.parts || []).some(p => p.source && never.includes(p.source.id));
    // The same word picked twice, TopazDoomedTopazPal: that is Vaal's to do, never a roll's
    const saidTwice = r => { if (r.template === "doubled" || r.template === "quote") return false; const l = (r.parts || []).filter(p => p.word).map(p => p.word.toLowerCase().replace(/(?:ies|y|e?s)$/, "")), n = r.name.toLowerCase(); return l.some((w, i) => w.length > 2 && l.indexOf(w) !== i && n.split(w).length > 2); };
    // With a class picked, no other class walks in: a Shadow beside an Oracle reads as a mistake. Unless it was asked for, by name or in what was picked
    const CLASS_NAMES = new Set(["1", "2"].flatMap(v => (window.NOE_CLASSES[v] || []).flatMap(c => [c.name, ...c.asc])).filter(n => !/\W/.test(n)));
    const otherClass = (r, opts) => {
      const cls = opts && opts.cls && opts.cls !== "any" ? opts.cls.toLowerCase() : "";
      if (!cls) return false;
      const mine = new Set([cls, ...(opts.asc || "").toLowerCase().split(/[\s-]+/)]), asked = new Set(opts.chips || []), held = (opts.locks || []).map(l => l.w);
      return (r.parts || []).some(p => p.word && !(p.source && (p.source.cat === "own" || (asked.has(p.source.id) && p.source.name.includes(p.word.replace(/s$/, ""))))) && !held.includes(p.word) && (p.word.match(/[A-Z][a-z]+/g) || []).some(w => !mine.has(w.toLowerCase()) && (CLASS_NAMES.has(w) || (p.source && p.source.cat === "class" && !p.source.name.toLowerCase().split(/[\s-]+/).some(x => mine.has(x)) && CLASS_NAMES.has(w.replace(/s$/, "")) && !mine.has(w.toLowerCase().replace(/s$/, ""))))));
    };
    // Words of today and of the real world are fun in Mixed and Silly, but an Epic name stays in Wraeclast. The item's own words are always fine
    const TODAY = wordsThatAre("of today");
    const ofToday = (r, opts) => !!opts && opts.tone === "epic" && (r.parts || []).some(p => p.word && !(p.source && (p.source.cat === "own" || p.source.name.includes(p.word))) && (p.word.match(/[A-Z][a-z]+/g) || []).some(w => TODAY(w)));
    // Somebody who just turned up stays away for a dozen names, any other word beside the pick for two. Not what was picked, typed or locked
    const met = [], MET_NAMES = 12, MET_WORDS = 2, MET_SHORT = 5;      // a short name is hardly more than that word, so there it waits longer
    const guests = (r, opts) => {
      const mine = new Set((opts && opts.chips) || []), asked = [...mine].map(id => (byId.get(id) || { full: "" }).full.toLowerCase()), held = new Set(((opts && opts.locks) || []).map(l => l.w));
      return (r.parts || []).filter(p => p.word && p.source && p.source.cat !== "quote" && !mine.has(p.source.id) && !held.has(p.word)).flatMap(p => splitCamel(p.word)).map(w => w.replace(/s$/, "")).filter(w => w.length > 2 && !asked.some(a => a.includes(w.toLowerCase())));
    };
    const metLately = (l, short) => l.some(w => { const i = met.findIndex(x => x.includes(w)); return i >= 0 && i < (THEMES.NAMES.has(w) || THEMES.NAMES.has(w + "s") ? MET_NAMES : short ? MET_SHORT : MET_WORDS); });
    const STUMBLE = /(?:[a-z]|^)(?!Tink|Bye|Knock|Tick)([A-Z][a-z]{2,})\1(?![a-z])|[a-z](?:The|An)$|(?:The|My|Your)(?:The|My|Your)(?=[A-Z])/;
    const stumbles = r => !/^(?:told-(?:line|voice|picked)|quote|lock)$/.test(r.template) && STUMBLE.test(r.name) && !(r.parts || []).some(p => p.source && p.source.cat === "own" && STUMBLE.test(p.word));
    // The last word on every name: held against all the rules once nothing in it changes any more. A corrupted name may be as odd as it likes, but not everything
    function settled(make, opts, vaaled) {
      const o = opts || {}, tries = (o.never || []).length ? 200 : LAST + 1, t0 = performance.now();
      let r = null, spare = null;      // spare: with little room beside a kept word, one that breaks a lesser rule is better than none, or half a second more
      for (let k = 0; k < tries && (k <= LAST || !tooLong(t0, 1500)); k++) {
        r = make();
        if (!r || holdsUp(r, o, k, vaaled ? ALWAYS : undefined)) break;
        if ((!spare || wrongWith(spare, o, 0, ["game"]) && !wrongWith(r, o, 0, ["game"])) && !wrongWith(r, o, 0, ALWAYS)) spare = r;
        r = null;
        if (spare && (o.locks || []).length && tooLong(t0, 120)) break;
      }
      if (!r && spare) note("best", (r = spare).name);
      if (!r) return null;
      met.unshift(guests(r, o)); if (met.length > MET_NAMES) met.pop();
      useWords(r.name + (r.template === "blend" ? r.parts.map(p => p.whole || "").join(" ") : ""), o.chips);
      return { ...r, variants: (r.variants || []).filter(v => !wrongWith({ name: v.replace(/_/g, ""), template: r.template, parts: [] }, o, 0, vaaled ? ALWAYS : IN_THE_TEXT)) };
    }
