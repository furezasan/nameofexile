    /* What was selected has to show, in the order of the list: the first pick matters most. The class comes after the second. */
    const showSets = new Map();
    const classIds = (game, cls, asc) => (asc ? classCells(game, cls, asc).ids : new Set(ascsOf(game, cls).flatMap(a => [...classCells(game, cls, a).ids])));
    function mineWords(opts) {      // all that says the chosen class: its own words, people and gear
      const game = opts.game === "2" ? "2" : "1", who = opts.asc || opts.cls, key = game + who;
      if (!showSets.has(key)) showSets.set(key, new Set([...capsuleSet(opts), ...who.split(/[\s-]+/).map(w => w.toLowerCase()), ...(opts.asc ? THEMES.ascLore(game, opts.asc).names : (THEMES.homeOf(game, opts.cls) || { names: [] }).names), ...((THEMES.gearOf(game, opts.cls) || [])[0] || [])].map(w => w.toLowerCase())));
      return showSets.get(key);
    }
    function wantsOf(opts) {
      const picks = [...new Set(opts.chips || [])].map(id => byId.get(id)).filter(Boolean), own = picks.find(e => e.cat === "own");
      const l = own ? [own, ...picks.filter(e => e !== own)] : picks;      // your own word always makes it
      if (own && picks[0] !== own && picks.filter(e => e.cat === "own").length > 1) l.splice(0, l.length, ...picks);
      const wants = l.map(e => ({ id: e.id }));
      if (opts.cls && opts.cls !== "any" && !picks.some(e => e.cat === "class")) wants.splice(2, 0, { cls: mineWords(opts), nodes: classIds(opts.game === "2" ? "2" : "1", opts.cls, opts.asc) });
      return wants;
    }
    function showsOf(r, wants) {      // which of them are in it
      const mine = new Set(wants.map(w => w.id)), ofPick = r.parts.filter(p => p.source && mine.has(p.source.id)).map(p => p.word), left = ofPick.reduce((n, w) => n.replace(w, "|"), r.name);
      return wants.map(w => (r.tells && (w.cls || w.id === r.tells)) || (w.cls ? !!r.voice || r.parts.some(p => p.source && (p.source.cat === "class" || (!p.kin && w.nodes.has(p.source.id))) && !mine.has(p.source.id)) || left.split("|").some(x => splitCamel(x).some(y => w.cls.has(y.toLowerCase()) || w.cls.has(y.toLowerCase().replace(/s$/, "")))) : r.parts.some(p => p.source && p.source.id === w.id)));
    }
    const classSeen = (r, w) => r.parts.some(p => p.source && !p.kin && p.source.id !== itemTurn.id && (p.source.cat === "class" || w.nodes.has(p.source.id))) || splitCamel(r.name).some(y => w.cls.has(y.toLowerCase()) && !itemTurn.own.some(o => o.includes(y)));
    function rollBest(opts, ok) {
      listen(opts, opts.game === "2" ? "2" : "1");
      takeTurn(opts, opts.game === "2" ? "2" : "1");
      try { const r = rollTheBest(opts, ok); turnDone(r); return r; } finally { itemTurn = groupTurn = null; }
    }
    function rollTheBest(opts, ok) {      // ok: has to hold for any name that is kept
      const tone = opts.tone || "mixed", wants = wantsOf(opts), full = itemTurn ? 2 ** (wants.length + 1) - 1 : 2 ** wants.length - 1;
      const mineToo = itemTurn && wants.find(w => w.cls);      // the item by its mods or its text: the class has to be seen in the name, not only be the one who says it
      const n = opts.locks && opts.locks.length ? 1 : tone === "epic" ? 4 : mineToo || tone === "mixed" && (opts.chips || []).length ? 2 : 1;      // how many good ones to choose from
      const most = wants.length ? 70 : n, t0 = performance.now(), owns = (opts.chips || []).filter(id => (byId.get(id) || {}).cat === "own");
      const tied = tiedOf(opts);
      groupTurn = { tied: tied && dice() < tied.chance * toneLean(opts.tone, "tied", (opts.chips || []).length) ? tied : null, name: null, out: new Set() };
      let best = null, top = -99, reach = -1, good = 0;
      for (let k = 0; k < most; k++) {
        // More picks than a name can hold: most goes are with the first few only
        const some = (opts.chips || []).length > 3 && k % 4 ? { ...opts, chips: [...new Set([...opts.chips.slice(0, k % 4 === 3 ? 2 : 3), ...owns.slice(0, 1)])] } : opts;
        const r = generateOnce(some);
        if (!r) { if (k) break; return null; }
        if (ok && !ok(r)) { note("no", r.name, "leaves out your word"); if (tooLong(t0, 60)) break; continue; }
        const got = wants.length ? showsOf(r, wants).concat(itemTurn ? turnKept(r) : []).reduce((s, x) => s * 2 + (x ? 1 : 0), 0) : full, s = n > 1 ? taste(r, opts) + dice() * 1.5 + (mineToo && classSeen(r, mineToo) ? 1.2 : 0) : 0;
        if (got > reach || (got === reach && s > top)) { best = r; top = s; }
        if (got > reach) { reach = got; good = 0; }
        if (got === reach) good++;
        if (reach < full && (wants.length > 2 || k % 8 === 7)) { groupTurn.name = null; groupTurn.out.clear(); }      // this group has no room for all that was picked
        note("found", r.name, r.template, got === full ? "all that was picked shows" : "not all that was picked shows", n > 1 ? "taste " + s.toFixed(1) : "");
        if ((reach === full && (good >= n || top > 2.4 || tooLong(t0, 30))) || (k > 14 && tooLong(t0, 60)) || tooLong(t0, 150)) break;      // good enough, or a slow phone
      }
      if (best) note("best", best.name);
      return best && { ...best, group: best.group || "patterns" };
    }
    // Most players keep to a word or two, and jokes run long: in Silly a long one is often rolled again
    const SHORTER_JOKES = 0.6, longJoke = (r, opts) => opts.tone === "silly" && (!opts.size || opts.size === "mixed") && (!r.group || r.group === "talk") && splitCamel(r.name).length > 2;
    function generateOnce(opts) {
      let r = null;
      if (groupTurn && groupTurn.tied) {
        for (let k = 0; k < 3; k++) { r = byItsKin(groupTurn.tied, opts); if (r) note("tied", r.name, r.template); if (r && passes(sizeFits(r, opts), "has not the length that was asked for", r.name) && passes(!madeLately(r, opts), "was made lately", r.name)) return r; }
        groupTurn.tied = null;
      }
      for (let k = 0; k < 8; k++) {
        r = rollOnce(opts);
        if (r && k < 5 && longJoke(r, opts) && dice() < SHORTER_JOKES) { note("no", r.name, "is a long joke"); continue; }
        if (!r || reads(r, opts) && (k > 5 || passes(sizeFits(r, opts), "has not the length that was asked for", r.name) && passes(!madeLately(r, opts), "was made lately", r.name))) return r;
      }
      return r;
    }
    // A pool is some 60,000 words long: sorted once, not searched for every name
    const wordsOfPool = new WeakMap(), classOfPool = new WeakMap();
    function tokensByWord(pool, game) {
      let m = wordsOfPool.get(pool);
      if (!m) {
        wordsOfPool.set(pool, m = new Map());
        for (const t of pool) {
          if (!t.src || t.cls || t.loose || t.quote || t.src.cat === "class" || t.src.cat === "quote" || (t.src.game !== "b" && t.src.game !== game)) continue;
          if (m.has(t.w)) m.get(t.w).push(t); else m.set(t.w, [t]);
        }
      }
      return m;
    }
    function classTokens(pool) {
      if (!classOfPool.has(pool)) classOfPool.set(pool, pool.filter(t => t.cls === true));
      return classOfPool.get(pool);
    }
    // Which patterns never come out at the chosen length
    const sizesTried = new Map();
    function sizeTried(size, id) {
      const key = size + " " + id;
      if (!sizesTried.has(key)) sizesTried.set(key, { yes: 0, no: 0 });
      return sizesTried.get(key);
    }
    // No picks, but a class: what the name is built around, or nothing
    function namedForClass(pool, game) {
      let chips = [];
      // Every so often the class or an ascendancy has to be in the name
      if (dice() < CLASS_NAMED) {
        chips = pool.filter(t => t.cls === true && t.src.classes.includes(curClass) && (!curAsc || t.src.name === curAsc) && (t.src.game === "b" || t.src.game === game));
        // Smith, or Kitava, or once in a while Smith of Kitava
        const split = chips.length && pick([...new Set(chips.map(t => t.src))]);
        if (split && / /.test(split.name)) chips = [pickWeighted(chips.filter(t => t.src === split), t => t.weight), ...split.tokens.filter(t => !t.derived && !t.loose && (t.pos === "p" || (t.pos === "n" && dice() < 0.4)))];
      }
      // ... or something of the class's own people. Peoples with few words to their name come up less, so they don't wear out
      if (!chips.length && dice() < (curTone === "epic" ? GEAR_EPIC : GEAR_NAMED) / (1 - CLASS_NAMED)) chips = gearTokens(game, curClass);
      return chips;
    }
    // Or something of the ascendancy's passives, its patrons, or the class's people
    function fromItsWorld(pool, game, { home, lore, nodes }) {
      let chips = [];
      // An ascendancy's own passives come first: Corpse Pact, Oath of the Maji, Tribute to Utula
      if (nodes && nodes.own.length && dice() < (curAsc ? NODE_NAMED : NODE_NAMED * 0.7)) chips = chipTokens([pick(nodes.own).id], game).filter(t => !t.loose && !NODE_DULL(t.w));
      if ((home || lore && lore.names.size) && !chips.length) {
        const forAsc = lore && lore.names.size && (!home || dice() < (curAsc ? 0.7 : 0.35)), names = forAsc ? lore.names : home.names, light = forAsc ? new Set() : home.light;     // an ascendancy's patrons before the class's people
        const by = tokensByWord(pool, game), own = [...new Set([...names, ...light])].flatMap(w => by.get(w) || []);
        const words = [...new Set(own.map(t => t.w))], strong = words.filter(w => names.has(w));
        if (dice() < Math.min(HOME_NAMED, 0.06 + strong.length * (forAsc ? 0.09 : 0.04))) {
          const from = strong.length && (strong.length === words.length || dice() < 0.85) ? strong : words.filter(w => light.has(w));
          const w = pickWeighted(from.length ? from : words, x => (forAsc && THEMES.NAMES.has(x) ? 3 : 1));   // each word as likely as the next, however many items carry it, but a patron before a tool
          if (w) chips = own.filter(t => t.w === w);
        }
      }
      return chips;
    }
    // What the class adds to the picks: one of its passives, its weapon, attribute or defence, or its own name
    function classBeside(pool, game, { chips, nodes, picks }) {
      const mine = classTokens(pool).filter(t => t.cls === true && t.src.classes.includes(curClass) && (!curAsc || t.src.name === curAsc) &&
        (t.src.game === "b" || t.src.game === game) && !picks.includes(t.src.id));
      // or, a third of the time, one of its passives
      const how = dice(), node = nodes && nodes.own.length && how < 0.3 ? pick(nodes.own) : null, taken = new Set(chips.map(t => t.src.id));
      const nodeToks = node && !taken.has(node.id) ? chipTokens([node.id], game).filter(t => !t.loose && !NODE_DULL(t.w)) : [];
      if (!nodeToks.length && how < (curTone === "epic" ? 0.34 : 0.62)) nodeToks.push(...gearTokens(game, curClass).filter(t => !taken.has(t.src.id)));      // or its weapon, attribute or defence
      if (nodeToks.length) return nodeToks;
      const one = mine.length ? pick(mine).src : null;
      if (one) {
        const toks = chipTokens([one.id], game).filter(t => !t.loose && !t.derived);
        if (one.nick && curTone !== "epic") for (const pos of ["n", "n", "c"]) toks.push({ w: one.nick, pos, cls: pos === "c", src: one, weight: 1, themes: one.themes });
        return toks;
      }
      return [];
    }
    // The whole build sets the mood: every pick's themes, plus the chosen class's lore
    function moodOfBuild(opts, game, { home, lore, nodes }) {
      const buildSeed = new Set();
      for (const id of opts.chips || []) { const e = byId.get(id); if (e) { themesIn(e, game).forEach(t => buildSeed.add(t)); if (!MOODLESS.has(e.cat)) for (const q of traitsFor(e, game)) if (MOOD_THEME[MOOD_OF[q]]) buildSeed.add(MOOD_OF[q]); } }
      if (opts.cls && opts.cls !== "any") THEMES.classThemes(opts.cls).concat(curAsc ? THEMES.classThemes(curAsc) : []).concat(home ? home.themes : [], lore ? lore.circles : [], nodes ? nodes.themes : []).forEach(t => buildSeed.add(t));
      return buildSeed;
    }
    // The pattern, for names partly built from word lists: "No {who} {verb} Alone"
    function patternWritten(name, parts, tpl, srcOf) {
      let pattern = null;
      if (parts.some(p => !srcOf(p))) {
        pattern = name;
        parts.forEach((p, i) => { if (!srcOf(p)) pattern = pattern.replace(p.w, "\u0001" + (SLOT_LABELS[tpl.slots[i]] || "word") + "\u0002"); });
        pattern = pattern.replace(/([a-z])([A-Z\u0001])/g, "$1 $2").replace(/\b([A-Z])([A-Z][a-z])/g, "$1 $2").replace(/\u0002(?=[A-Z])/g, "\u0002 ")
          .replace(/\bIA ?(?=[A-Z])/g, "I A ").replace(/\u0002\u0001/g, "\u0002 \u0001").replace(/\u0001/g, "{").replace(/\u0002/g, "}");
        // A name that is one list word ("SkillIssue") is simply a built-in meme / epithet...
        const one = /^\{([^}]+)\}$/.exec(pattern);
        if (one) pattern = "built-in " + one[1];
      }
      return pattern;
    }
    // A pattern by its odds, with a pick in one of its places and the rest filled in, until one of them is fine
    function fromAPattern(opts, { game, pool, picked, chips, several, phrased, metaPicked, buildSeed, recent, otherClass }) {
      let tplW = null, tplSum = 0;
      for (let attempt = 0; attempt < 400; attempt++) {
        const tone = opts.tone || "mixed";
        // No pattern had room for two picks: join them directly rather than lose one
        if (several && attempt === 150 && !opts.frame) { const combo = comboName(chips, recent, tone); if (combo) return combo; }
        // The odds of each pattern stay the same for the whole roll, so work them out once
        if (!tplW) {
          const framed = opts.frame ? frameIds(opts.frame) : null, now = { tone, game, picked, chips, several, phrased, leagues: chipLeagues.length > 0, kin: kin.things.length > 0, meta: metaPicked };
          tplSum = 0; tplW = TEMPLATES.map(t => (tplSum += framed && !framed.has(t.id) ? 0 : patternOdds(t, now)));
        }
        if (!tplSum) return null;
        const at = dice() * tplSum; let lo = 0, hi = TEMPLATES.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (tplW[m] < at) lo = m + 1; else hi = m; }
        let tpl = TEMPLATES[lo];
        const sized = curSize !== "mixed" && attempt < 300 ? sizeTried(curSize, tpl.id) : null;
        if (sized && sized.no > 15 && !sized.yes) continue;      // never that short, or that long
        let forcedSlot = -1;
        let forcedTok = null;
        if (chips.length) {
          const options = [];
          tpl.slots.forEach((s, i) => chips.forEach(c => {
            if (tpl.needsMeta && !c.meta) return;      // these are about the picked term, so it has to be the one that starts them
            if (slotAccepts(s, c)) options.push([i, c]);
          }));
          if (!options.length) continue;
          const mine = options.filter(([, c]) => c.src && c.src.cat === "own");      // with room for one pick only, it is your own word
          if (!mine.length && several && attempt >= 300 && chips.some(c => c.src.cat === "own")) continue;
          [forcedSlot, forcedTok] = pick(several && attempt >= 300 && mine.length ? mine : options);
        }
        const parts = new Array(tpl.slots.length);
        let seed = new Set(buildSeed), seedCls = null, seeded = false;
        if (forcedSlot >= 0) {
          parts[forcedSlot] = tpl.slots[forcedSlot] === "minmaxer" ? { ...forcedTok, w: minMaxLine(), meta: false }
            : tpl.slots[forcedSlot] === "twistquote" ? { ...forcedTok, w: twistLine(forcedTok.w) || forcedTok.w }
            : tpl.slots[forcedSlot] === "leaguetag" ? { ...forcedTok, w: pick(tagsOf(forcedTok.src)) }
            : tpl.slots[forcedSlot] === "area" ? areaForm(forcedTok) : forcedTok;
          if (!parts[forcedSlot]) continue;
          (forcedTok.themes || []).forEach(t => seed.add(t));
          seeded = true;
          seedCls = new Set(forcedTok.src ? forcedTok.src.classes : []);
          // Several picks: a second one takes another slot. Only when nothing fits does a name get by with one.
          if (several && attempt < 300) {
            const more = [];
            tpl.slots.forEach((s, i) => { if (i !== forcedSlot) chips.forEach(c => { if (c.src.id !== forcedTok.src.id && slotAccepts(s, c)) more.push([i, c]); }); });
            if (!more.length) continue;
            const [i, c] = pick(more);
            parts[i] = tpl.slots[i] === "area" ? areaForm(c) : c;
          }
        }
        const order = tpl.slots.map((_, i) => i).filter(i => !parts[i]).sort(() => dice() - 0.5);
        for (const i of order) {
          const by = parts.filter(Boolean);
          parts[i] = (!tpl.echo && by.length && tiedWord(tpl.slots[i], literal(tpl) ? ownPool(pool, game) : pool, game, pick(by), picked)) || fillSlot(tpl.slots[i], literal(tpl) ? ownPool(pool, game) : pool, game, seed, seedCls);
          if (!parts[i]) break;
          if (!seeded) { (parts[i].themes || []).forEach(t => seed.add(t)); seeded = true; }
          if ((!seedCls || !seedCls.size) && parts[i].src) seedCls = new Set(parts[i].src.classes);
        }
        if (parts.some(p => !p)) continue;
        const held = parts.filter(p => p && chips.length && (p === parts[forcedSlot] || chips.includes(p)));
        let name = ofForm(tpl, parts) || (tpl.make ? tpl.make(parts) || "" : tpl.join(parts.map(p => p.w)));
        if (tpl.titled) name = withThe(name, parts);
        if (tone !== "epic" && dice() < REWORD_CHANCE) name = rewordings(name)[0] || name;
        if (!parts.some(p => p.src && p.src.cat === "own")) name = name.replace(OF_GROUP, (_, of, who) => of + "The" + PEOPLES[who]);   // SpawnOfKarui -> SpawnOfTheKarui
        if (held.some(p => p.src && p.src.cat === "own" && !name.includes(p.w))) continue;     // your own word stays as you wrote it
        if (!held.every(p => holds(name, p.meta ? metaStem(p.w) : p.w) || (tpl.unsaid && !(opts.lockTokens || []).includes(p)))) continue;   // some patterns can drop a word: a pick never gets dropped
        if (namesClass(name, otherClass)) continue;
        if (sized) { const ok = sizeFits({ name, template: tpl.id }, opts); if (!picked) sized[ok ? "yes" : "no"]++; if (!ok) continue; }
        if (!passes(valid(name, parts, tpl), "does not suit " + tpl.id, name) || !passes(!recent.has(name.toLowerCase()), "was made before", name)) continue;
        if (opts.frame && (pieceAt(name, opts.frame) < 0 || parts.some(p => p.w.includes(opts.frame)))) continue;
        if (!passes(fresh(name, tpl.id, attempt < 300 && !picked && !opts.frame), "is too like the last ones", name)) continue;   // relaxed late, and when picks narrow things
        const srcOf = p => p.src || entryCalled(p.w) || null;
        return {
          name,
          template: tpl.id,
          pattern: patternWritten(name, parts, tpl, srcOf),
          parts: parts.flatMap(p => {
            const s = srcOf(p), ref = e => (e ? { id: (e.real || e).id, name: e.name, cat: e.cat } : null);
            return p.rel && p.rel.src ? [{ word: p.w, source: ref(s) }, { word: p.rel.w, source: ref(p.rel.src) }] : [{ word: p.w, source: ref(s) }];
          }),
          variants: variants(name, parts.map(p => p.w), tpl)
        };
      }
      return null;
    }
    // One go at a name: who it is for, what it is built around, then a style or a pattern
    function rollOnce(opts) {
      turnSeen.clear(); nextTurnWord();
      const game = opts.game || "1";
      curGame = gameNow = game;
      chipLeagues = (opts.chips || []).map(id => byId.get(id)).filter(e => e && e.cat === "league");
      curClass = opts.cls && opts.cls !== "any" ? opts.cls : null;
      curAsc = curClass && opts.asc ? opts.asc : null;
      curTone = opts.tone || "mixed";
      curSize = opts.size || "mixed";
      curToneNow = () => curTone;
      chipSpeakers = new Set((opts.chips || []).map(id => byId.get(id)).filter(Boolean)
        .map(e => (e.cat === "quote" ? speakerOf(e) : lettersOnly(e.name.replace(/^The\s+/i, "").split(/[\s,]+/).map(cap).join("")))));
      const pool = buildPool(opts);
      let chips = chipTokens(opts.chips || [], game).concat(opts.lockTokens || []);
      const picked = chips.length > 0;
      if (!picked && curClass) chips = namedForClass(pool, game);
      const home = curClass ? THEMES.homeOf(game, curClass) : null;
      const mainAsc = curAsc || (curClass && pick(ascsOf(game, curClass))) || null;     // a class alone draws on any of its ascendancies
      const lore = mainAsc ? THEMES.ascLore(game, mainAsc) : null, nodes = mainAsc ? nodesOf(game, mainAsc) : null;
      if (!picked && !chips.length) chips = fromItsWorld(pool, game, { home, lore, nodes });
      // The names of other classes stay out, unless one of the picks is such a name
      const others = curClass ? otherClassNames(curClass, curAsc) : null;
      const otherClass = others && !(picked && chips.some(t => namesClass(t.w, others))) ? others : null;
      // With picks, the class joins them every so often: PrivateLeagueNecromancer
      if (picked && curClass && !(opts.lockTokens || []).length && dice() < (new Set(chips.map(t => t.src.id)).size === 1 ? CLASS_WITH_ONE : curAsc ? ASC_NAMED_PICK : CLASS_NAMED_PICK)) chips = chips.concat(classBeside(pool, game, { chips, nodes, picks: opts.chips || [] }));
      kin = kinOf(new Map(chips.map(t => [t.src.id, t.src])).values());
      if (picked && !(opts.lockTokens || []).length) chips = standIn(chips);
      const several = new Set(chips.map(t => t.src.id)).size > 1 && picked;
      const recent = new Set((opts.avoid || []).map(s => s.toLowerCase()));
      const buildSeed = moodOfBuild(opts, game, { home, lore, nodes });

      // Whose eyes to see it through: the ascendancy, else the class (or one of its ascendancies), else the game. Every one of them should be noticed
      seenBy = curAsc || (curClass ? (dice() < 0.9 ? curClass : mainAsc || curClass) : "game " + game);
      // Remixes sound serious, so Silly gets few. With picks, a remix is of one of them.
      const metaPicked = picked && chips.some(t => t.meta);
      const phrased = picked && chips.some(t => t.phrase || t.pos === "t");     // a pick with a phrase in it shows it often: OfSouls, WellOfSouls
      const locked = (opts.lockTokens || []).length > 0, mine = picked && !locked ? (opts.chips || []).map(id => byId.get(id)).filter(Boolean) : null;
      const styled = opts.frame ? null : styledName({
        game, recent, tone: curTone, eyes: seenBy, asc: mainAsc, picks: mine && mine.length ? mine : several ? [...new Map(chips.map(t => [t.src.id, t.src])).values()] : null, e: mine && mine.length === 1 ? mine[0] : null,
        remix: () => (!metaPicked || chips.some(t => !t.meta)) && (picked || !chips.length) ? remixName(pool, picked ? chips : [], buildSeed, game, recent) : null,
        // Two or more picks in one name: "Giant's Blood" + "Weary Traveller" -> GiantsTraveller, WearyBlood, BloodOfTheTraveller
        combo: () => comboName(chips, recent, opts.tone)
      }, t => passes(sizeFits(t, opts), "has not the length that was asked for", t.name) && passes(!madeLately(t, opts), "was made lately", t.name) && passes(!namesClass(t.name, otherClass), "has another class", t.name) && passes(fresh(t.name, t.template, !picked), "is too like the last ones", t.name), locked || (!picked && (opts.chips || []).length) ? ["remix", "combo"] : null);
      if (styled) return styled;
      return fromAPattern(opts, { game, pool, picked, chips, several, phrased, metaPicked, buildSeed, recent, otherClass });
    }

