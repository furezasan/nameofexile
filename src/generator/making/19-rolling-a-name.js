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
    // A league is mostly told by what is in it and what that is tied to (TangmazuRush, SimulacrumFarmer): see 09-relatives.js
    // So is a mechanic, a place, a quest or an idea with much on its page, a little less: Skill Tree by its passives, Scarab by the scarabs, Fire by what burns. Beside another pick it is there by its own word
    // Somebody or something with a name of its own: with whom or what it is tied to, and then mostly by its own name as well (Kitava and Utula). A skill less, or its supports would crowd out what is said of it.
    // Not with what it merely is, such as a Belt. An item with a turn (02-around-a-pick.js) mostly on that of its name, so its mods and its text keep theirs
    const TIED_LEAN = { league: 1.8, held: 1.4, named: 1, skill: 0.7, nameTurn: 1.6, otherTurn: 0.3, loose: 0.42 };      // against the share of the group "tied". loose: of what is only tied to ideas and the like
    const NAMED_STAYS = 0.8, KNOWN_STAYS = 0.6, NAMED = new Set(["god", "boss", "monster", "beast", "faction", "unique", "skill", "support", "base", "currency", "mechitem", "card", "socket", "viscera", "keystone", "notable", "writing"]), BLAND = new Set(["theme", "general", "ours", "tagged", "listed", "mod", "changes", "looks", "carry", "same"]);
    const TIE_SAID = 0.55;      // how many of those say what the tie is: see 17-saying-the-tie.js
    const WAY_ONLY = new Set(["class", "mtx", "meta", "build", "expansion"]), HELD = new Set(["mechanic", "concept", "place", "quest", "meta"]);
    // What a name of the group "tied" can be made of: { e, heaps, say: how often the tie is put in words, chance: the group's share, less for a pick with few ties }. null: nothing
    function tiedOf(opts) {
      const chips = (opts.chips || []).map(id => byId.get(id)), game = opts.game === "2" ? "2" : "1", share = GROUPS.tied; if ((opts.locks || []).length || opts.frame) return null;
      const e = pick(chips.filter(e => e && (e.cat === "league" || (HELD.has(e.cat) || NAMED.has(e.cat)) && chips.length < 2)));
      if (!e) {
        if (chips.length === 2) { const [a, b] = chips; return a && b && a.cat !== "own" && b.cat !== "own" && sayingsOf(a, game).groups.some(g => g.l.includes(b)) ? { e: a, b, game, chance: share[3] / 100 } : null; }
        return !chips.length ? { free: true, game, chance: share[opts.cls && opts.cls !== "any" ? (opts.asc ? 4 : 5) : 6] / 100 } : null;
      }
      const one = share[opts.cls && opts.cls !== "any" ? (opts.asc ? 0 : 1) : 2] / 100, league = e.cat === "league", idea = e.cat === "concept", all = heapsOf(e, game).filter(h => h.l[0].x.cat !== "quote" && !WAY_ONLY.has(h.l[0].x.cat));
      if (NAMED.has(e.cat)) {
        const heaps = all.filter(({ l: [b] }) => b.d <= 3 && !BLAND.has(b.kind) && !(b.kind === "isOf" && b.x.cat !== "concept")), lean = e.cat === "skill" || e.cat === "support" ? TIED_LEAN.skill : itemTurn ? (itemTurn.cell === "name" ? TIED_LEAN.nameTurn : TIED_LEAN.otherTurn) : TIED_LEAN.named;
        return { e, game, heaps, stays: true, say: TIE_SAID, chance: one * Math.min(lean, Math.max(heaps.reduce((n, h) => n + h.l.length * 0.33, 0), TIED_LEAN.loose * Math.min(1, sayingsOf(e, game).groups.length))) };
      }
      const near = league ? 3 : idea ? 3.5 : 2.5, heaps = all.filter(h => league || h.l[0].d < near || idea && h.l[0].kind !== "theme" && h.l[0].kind !== "general");
      const much = h => (h.l[0].d < 3 || idea ? h.l.length * (league ? 0.42 : idea ? 0.17 : h.l[0].kind === "about" ? (e.cat === "meta" ? 0.56 : 0.22) : 0.07) : h.l[0].kind === "cameWith" ? Math.min(0.56, h.l.length * 0.056) : 0);
      const say = e.cat !== "meta" && chips.length < 2 && !heaps.some(h => h.l[0].kind === "holds" && h.l.length > 40) ? TIE_SAID * (league ? 0.4 : 1) : 0;
      return { e, game, heaps, say, chance: one * Math.min(league ? TIED_LEAN.league : TIED_LEAN.held, heaps.reduce((n, h) => n + much(h), 0)) };
    }
    function byItsKin(t, opts) {
      const { e, b, game, heaps } = t, said = (...a) => { const r = freely(() => sayTheTie(...a)); return r && { ...r, group: "tied" }; };
      if (t.free) return said(opts, anyTied(game), game, null, true);
      if (b) return said(opts, e, game, b);
      if (dice() < t.say) { const r = said(opts, e, game); if (r) return r; }
      for (let k = 0; k < 4 && heaps.length; k++) { const r = kinRoll(opts, e, heaps, t.stays && dice() < (knownBy(e, game).length > 3 ? KNOWN_STAYS : NAMED_STAYS)); if (r) return r; }
      return null;
    }
    const freely = make => { const turn = groupTurn; groupTurn = null; try { return make(); } finally { groupTurn = turn; } };      // a name within a name draws a group of its own
    function kinRoll(opts, e, heaps, stays) {
      let at = dice() * heaps.reduce((n, h) => n + h.w, 0), i = 0; while (i < heaps.length - 1 && (at -= heaps[i].w) > 0) i++;
      const { x, kind, way } = pick(heaps[i].l), from = way.length > 1 && (kind === "story" || kind === "mention" || dice() < 0.4) ? way[way.length - 2] : null;      // somebody further off comes with the one they are tied to
      // A meme stays in the name, beside what the joke is on: nobody would guess Golden Door from Izaro alone
      const via = e.cat === "meta" || stays ? [e.id, x.id] : from ? [from.id, x.id] : [x.id], mine = { ...opts, chips: [...new Set(opts.chips.flatMap(id => id === e.id ? via : [id]))] }, r = freely(() => rollOnce(mine));
      return r && reads(r, mine) && showsOf(r, wantsOf(mine)).every(Boolean) && via.every(id => r.parts.some(p => p.source && p.source.id === id)) ? { ...r, group: "tied", tells: e.id, via: way.map(y => y.id) } : null;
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
      // No picks, but a class: every so often the class or an ascendancy has to be in the name
      if (!picked && curClass && dice() < CLASS_NAMED) {
        chips = pool.filter(t => t.cls === true && t.src.classes.includes(curClass) && (!curAsc || t.src.name === curAsc) && (t.src.game === "b" || t.src.game === game));
        // Smith, or Kitava, or once in a while Smith of Kitava
        const split = chips.length && pick([...new Set(chips.map(t => t.src))]);
        if (split && / /.test(split.name)) chips = [pickWeighted(chips.filter(t => t.src === split), t => t.weight), ...split.tokens.filter(t => !t.derived && !t.loose && (t.pos === "p" || (t.pos === "n" && dice() < 0.4)))];
      }
      // ... or something of the class's own people. Peoples with few words to their name come up less, so they don't wear out
      if (!picked && curClass && !chips.length && dice() < (curTone === "epic" ? GEAR_EPIC : GEAR_NAMED) / (1 - CLASS_NAMED)) chips = gearTokens(game, curClass);
      const home = curClass ? THEMES.homeOf(game, curClass) : null;
      const mainAsc = curAsc || (curClass && pick(ascsOf(game, curClass))) || null;     // a class alone draws on any of its ascendancies
      const lore = mainAsc ? THEMES.ascLore(game, mainAsc) : null, nodes = mainAsc ? nodesOf(game, mainAsc) : null;
      // An ascendancy's own passives come first: Corpse Pact, Oath of the Maji, Tribute to Utula
      if (!picked && nodes && nodes.own.length && !chips.length && dice() < (curAsc ? NODE_NAMED : NODE_NAMED * 0.7)) chips = chipTokens([pick(nodes.own).id], game).filter(t => !t.loose && !NODE_DULL(t.w));
      if (!picked && (home || lore && lore.names.size) && !chips.length) {
        const forAsc = lore && lore.names.size && (!home || dice() < (curAsc ? 0.7 : 0.35)), names = forAsc ? lore.names : home.names, light = forAsc ? new Set() : home.light;     // an ascendancy's patrons before the class's people
        const by = tokensByWord(pool, game), own = [...new Set([...names, ...light])].flatMap(w => by.get(w) || []);
        const words = [...new Set(own.map(t => t.w))], strong = words.filter(w => names.has(w));
        if (dice() < Math.min(HOME_NAMED, 0.06 + strong.length * (forAsc ? 0.09 : 0.04))) {
          const from = strong.length && (strong.length === words.length || dice() < 0.85) ? strong : words.filter(w => light.has(w));
          const w = pickWeighted(from.length ? from : words, x => (forAsc && THEMES.NAMES.has(x) ? 3 : 1));   // each word as likely as the next, however many items carry it, but a patron before a tool
          if (w) chips = own.filter(t => t.w === w);
        }
      }
      // The names of other classes stay out, unless one of the picks is such a name
      const others = curClass ? otherClassNames(curClass, curAsc) : null;
      const otherClass = others && !(picked && chips.some(t => namesClass(t.w, others))) ? others : null;
      // With picks, the class joins them every so often: PrivateLeagueNecromancer
      if (picked && curClass && !(opts.lockTokens || []).length && dice() < (new Set(chips.map(t => t.src.id)).size === 1 ? CLASS_WITH_ONE : curAsc ? ASC_NAMED_PICK : CLASS_NAMED_PICK)) {
        const mine = classTokens(pool).filter(t => t.cls === true && t.src.classes.includes(curClass) && (!curAsc || t.src.name === curAsc) &&
          (t.src.game === "b" || t.src.game === game) && !(opts.chips || []).includes(t.src.id));
        // or, a third of the time, one of its passives
        const how = dice(), node = nodes && nodes.own.length && how < 0.3 ? pick(nodes.own) : null, taken = new Set(chips.map(t => t.src.id));
        const nodeToks = node && !taken.has(node.id) ? chipTokens([node.id], game).filter(t => !t.loose && !NODE_DULL(t.w)) : [];
        if (!nodeToks.length && how < (curTone === "epic" ? 0.34 : 0.62)) nodeToks.push(...gearTokens(game, curClass).filter(t => !taken.has(t.src.id)));      // or its weapon, attribute or defence
        if (nodeToks.length) chips = chips.concat(nodeToks);
        const one = !nodeToks.length && mine.length ? pick(mine).src : null;
        if (one) {
          const toks = chipTokens([one.id], game).filter(t => !t.loose && !t.derived);
          if (one.nick) for (const pos of ["n", "n", "c"]) toks.push({ w: one.nick, pos, cls: pos === "c", src: one, weight: 1, themes: one.themes });
          chips = chips.concat(toks);
        }
      }
      kin = kinOf(new Map(chips.map(t => [t.src.id, t.src])).values());
      if (picked && !(opts.lockTokens || []).length) chips = standIn(chips);
      const several = new Set(chips.map(t => t.src.id)).size > 1 && picked;
      const recent = new Set((opts.avoid || []).map(s => s.toLowerCase()));
      // The whole build sets the mood: every pick's themes, plus the chosen class's lore.
      const buildSeed = new Set();
      for (const id of opts.chips || []) { const e = byId.get(id); if (e) { themesIn(e, game).forEach(t => buildSeed.add(t)); if (!MOODLESS.has(e.cat)) for (const q of traitsFor(e, game)) if (MOOD_THEME[MOOD_OF[q]]) buildSeed.add(MOOD_OF[q]); } }
      if (opts.cls && opts.cls !== "any") THEMES.classThemes(opts.cls).concat(curAsc ? THEMES.classThemes(curAsc) : []).concat(home ? home.themes : [], lore ? lore.circles : [], nodes ? nodes.themes : []).forEach(t => buildSeed.add(t));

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

      let tplW = null, tplSum = 0;
      for (let attempt = 0; attempt < 400; attempt++) {
        const tone = opts.tone || "mixed";
        // No pattern had room for two picks: join them directly rather than lose one
        if (several && attempt === 150 && !opts.frame) { const combo = comboName(chips, recent, tone); if (combo) return combo; }
        // One word in a fixed frame wears out quickly when that word is a pick: BlameTheTotem, TotemNotFound
        const framed = t => (picked && /^eight/.test(t.slots[0]) ? (tone === "silly" ? 0.6 : 0.3) : 1);
        // The odds of each pattern stay the same for the whole roll, so work them out once
        if (!tplW) { const fw = t => (opts.frame && !frameIds(opts.frame).has(t.id) ? 0 : 1) * framed(t) * ((t.game && t.game !== game) || (t.sillyOnly && tone !== "silly") ? 0 : t.needsLeague ? (chipLeagues.length ? 12 : 0)   // a picked league shows its tag often
          : t.needsPick && !chips.some(c => c.src && slotAccepts(t.slots[0], c)) || t.needsPair && !several || t.needsKin && !kin.things.length ? 0
          : phrased && !t.needsMeta && t.slots.some(s => s === "sfx") ? (t.tone !== "silly" ? t.w * 6 : tone === "epic" ? 0 : tone === "silly" ? t.w * 60 : t.w * 6)
          : t.needsMeta ? (!metaPicked || (tone === "epic" && t.tone === "silly") ? 0 : tone === "silly" ? (t.id === "meta-serious" ? 4 : t.w * 5) : t.w)
          : metaPicked && t.id === "meta-silly" ? (tone === "epic" ? 0 : tone === "silly" ? 24 : 2)
          : t.tone !== "silly" ? (tone === "epic" && picked && t.epicPick !== undefined ? t.epicPick : tone === "epic" && t.epicW !== undefined ? t.epicW : t.w) : tone === "epic" ? 0 : tone === "silly" ? (chips.length && t.pickW || t.w) * 16 : t.w * (t.broad ? 1.2 : 0.4)); tplSum = 0; tplW = TEMPLATES.map(t => (tplSum += Math.max(0, fw(t)))); }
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
        let name = ofForm(tpl.id, parts) || (tpl.make ? tpl.make(parts) || "" : tpl.join(parts.map(p => p.w)));
        if (parts.length === 1 && TITLED.has(parts[0].w) && parts[0].pos === "p" && /^(fate-of|kneel|act-of|book-of|book-how)$/.test(tpl.id)) name = name.replace(new RegExp("([a-z])" + parts[0].w), (m, c, at, all) => (all.slice(0, at + 1).endsWith("The") ? m : c + "The" + parts[0].w));
        if (tone !== "epic" && dice() < REWORD_CHANCE) name = rewordings(name)[0] || name;
        if (!parts.some(p => p.src && p.src.cat === "own")) name = name.replace(OF_GROUP, (_, of, who) => of + "The" + PEOPLES[who]);   // SpawnOfKarui -> SpawnOfTheKarui
        if (held.some(p => p.src && p.src.cat === "own" && !name.includes(p.w))) continue;     // your own word stays as you wrote it
        if (!held.every(p => holds(name, p.meta ? metaStem(p.w) : p.w) || (/^(wear|slash-own|secret-|mule-|fits-)/.test(tpl.id) && !(opts.lockTokens || []).includes(p)))) continue;   // some patterns can drop a word: a pick never gets dropped
        if (namesClass(name, otherClass)) continue;
        if (sized) { const ok = sizeFits({ name, template: tpl.id }, opts); if (!picked) sized[ok ? "yes" : "no"]++; if (!ok) continue; }
        if (!passes(valid(name, parts, tpl), "does not suit " + tpl.id, name) || !passes(!recent.has(name.toLowerCase()), "was made before", name)) continue;
        if (opts.frame && (pieceAt(name, opts.frame) < 0 || parts.some(p => p.w.includes(opts.frame)))) continue;
        if (!passes(fresh(name, tpl.id, attempt < 300 && !picked && !opts.frame), "is too like the last ones", name)) continue;   // relaxed late, and when picks narrow things
        const srcOf = p => p.src || entryCalled(p.w) || null;
        // The pattern, for names partly built from word lists: "No {who} {verb} Alone"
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
        return {
          name,
          template: tpl.id,
          pattern,
          parts: parts.flatMap(p => {
            const s = srcOf(p), ref = e => (e ? { id: (e.real || e).id, name: e.name, cat: e.cat } : null);
            return p.rel && p.rel.src ? [{ word: p.w, source: ref(s) }, { word: p.rel.w, source: ref(p.rel.src) }] : [{ word: p.w, source: ref(s) }];
          }),
          variants: variants(name, parts.map(p => p.w), tpl)
        };
      }
      return null;
    }

    // Names can't hold digits, so players number in words: MirrorOne, TotemsOfPorkTwo, BobTheThird, PrimalOnceAgain
    const SEQUELS = ["Again", "OnceAgain", "TheSecond", "TheThird", "Reborn", "Returns", "Redux"];
    function variants(name, words, tpl) {
      const out = [];
      const add = v => { if (v && v !== name && v.length <= MAX_LEN && v.length >= MIN_LEN && !out.includes(v)) out.push(v); };
      add(splitCamel(name).join("_"));
      const tw = twistLine(name);
      if (tw && dice() < 0.8) add(tw);                // NoManBurnsAlone -> NoWomanBurnsAlone, NoManBurnsWithKaom
      rewordings(name).slice(0, 2).forEach(add);             // MaceIsStillBroken -> YepMacesAreBroken
      const seqs = SEQUELS.filter(s => name.length + s.length <= MAX_LEN && !name.endsWith(s));
      if (seqs.length) add(name + pick(seqs));
      // stretch the last letter: RFFFF, DivineSSS, Snailll
      const last = name.slice(-1), n = Math.min(3 + Math.floor(dice() * 3), MAX_LEN - name.length);
      const rest = [];
      if (n >= 2) rest.push(name + (/[A-Z]/.test(name.slice(-2, -1)) ? last.toUpperCase() : last.toLowerCase()).repeat(n));
      if (name.length < MAX_LEN) rest.push(name + last.toLowerCase());
      if (!/The/.test(name)) rest.push("The" + name);
      if (/^The[A-Z]/.test(name)) rest.push(name.slice(3));
      if (name.length < MAX_LEN) rest.push(name.replace(/([aeiou])(?!.*[aeiou])/i, "$1$1"));
      rest.sort(() => dice() - 0.5).forEach(add);
      return out.slice(0, 4);
    }

    function splitCamel(s) {
      // keep shorthand together: RFChieftain -> RF_Chieftain, CWDTSpark -> CWDT_Spark, CoCAssassin -> CoC_Assassin
      if (ownWords.size) {                                            // McFly stays McFly
        for (const o of ownWords) {
          const i = s.indexOf(o);
          if (i < 0) continue;
          const w = o + /^[a-z]*/.exec(s.slice(i + o.length))[0], rest = s.slice(i + w.length);      // JJ, JJlord, McFlys
          return [...(i ? splitCamel(s.slice(0, i)) : []), w, ...(rest ? splitCamel(rest) : [])];
        }
      }
      return s.match(/(?:CoCIceNova|CoC|HoWA|CwC|CoS|QoL|PoB|MoM|AoF|HoA|HoT|HoI|DoT|PConc|PBoD|HotG|CoMD)(?![a-z])|[A-Z]{2,}(?=[A-Z][a-z]|$)|[A-Z][a-z]*/g) || [s];
    }

    // Nothing by that name: what is a letter or two off. "unfolding dawn" finds Enfolding Dawn. Every word typed has to be close to a word of the name
    function offBy(a, b, most) {      // letters to change, add or leave out, no more than most
      if (Math.abs(a.length - b.length) > most) return 9;
      let row = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
      return row[b.length] <= most ? row[b.length] : 9;
    }
    function nearMiss(name, q) {      // how far off, or 9 and more
      const words = name.toLowerCase().split(/[^a-z]+/).filter(Boolean); let n = 0;
      for (const x of q.split(/[^a-z]+/).filter(Boolean)) {
        const most = x.length > 6 ? 2 : x.length > 3 ? 1 : 0; let off = 9;
        for (const y of words) if (y.startsWith(x)) { off = 0; break; } else if (most && Math.abs(x.length - y.length) <= most) off = Math.min(off, offBy(x, y, most));
        n += off; if (n > 8) return 9;
      }
      return n;
    }
    function search(query, game, limit) {
      const q = query.trim().toLowerCase();
      if (!q) return [];
      const meant = window.NOE_SLANG.filter(x => x[1].toLowerCase() === q).map(x => x[0].toLowerCase());        // "pally": Paladin
      const bare = s => s.replace(/[^a-z]/g, ""), said = bare(q);        // "You're the crazy one!"
      const [, short, sort] = /^(.+) (support|map)$/.exec(q) || [], SORT = { support: "support", map: "place" };        // "Dunes Map", as the game writes it
      const scored = [];
      for (const e of [...entries, ...versions]) {
        const n = e.name.toLowerCase();
        let score = -1;
        const alias = e.alias || (isTerm(e.cat) ? e.desc.toLowerCase().split(", ") : []);
        if (n === q) score = e.cat === "quote" ? 118 : 200;             // the thing itself before a line someone says
        else if (short && n === short && e.cat === SORT[sort]) score = 195;
        else if (n[0] === q[0] && said.length > 3 && bare(n) === said) score = 117;
        else if (n === "the " + q) score = 120;                                  // "void": The Void too
        else if ((e.cat === "boss" || e.cat === "god") && n.replace(/^the |^[^,]+, the /, "") === q) score = 108;       // "maven", "originator": who, before what they drop
        else if ((q.length >= 2 || /^[wl]$/.test(q)) && alias.includes(q)) score = 110;                                              // "pl", "mtx"
        else if (e.cat === "league" && q.length >= 4 && n.split(" ").some(w => w.startsWith(q))) score = 105;   // "umbra": the league comes first
        else if (n.startsWith(q)) score = 100 - n.length / 100;
        else if (n.split(/[\s'-]+/).some(w => w.startsWith(q))) score = 80 - n.length / 100;
        else if (meant.length && n.split(/[\s'-]+/).some(w => meant.includes(w))) score = 78 - n.length / 100;
        else if (n.includes(q)) score = 60;
        else if (q.length >= 2 && alias.some(d => d.startsWith(q))) score = 79;
        else if (q.length >= 3 && e.desc && e.desc.toLowerCase().includes(q)) score = 45;   // stat text: "light radius"
        else if (fuzzy(n, q)) score = 20;
        if (score < 0) continue;
        if (e.cat === "base" && n !== q) score -= 6;      // plain gear after the things with a story
        if (!(game === "any" || e.game === "b" || e.game === game)) score -= 30;   // other game: still listed, lower down
        scored.push([score, e]);
      }
      const plain = !scored.length && /^(?:lesser|greater|perfect|rusted|polished|gilded|winged|runeforged|runemastered|shaped|contract:|blueprint:) (.{3,})$/.exec(q);        // "Lesser Storm Rune": listed once, as Storm Rune
      if (plain) return search(plain[1], game, limit);
      scored.sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name));
      const most = limit || 12;
      let l = scored.slice(0, most).map(s => s[1]);
      if (q.length > 3 && !(scored.length && scored[0][0] > 20)) {      // nothing has it as typed: names a letter or two off come before the loose ones
        const lines = findLines(q, game, most); if (lines.length) return lines;
        const near = entries.filter(e => !e.hidden && e.cat !== "quote").map(e => [nearMiss(e.name, q) + (game === "any" || e.game === "b" || e.game === game ? 0 : 0.5), e]).filter(x => x[0] < 5).sort((a, b) => a[0] - b[0] || a[1].name.length - b[1].name.length).map(x => x[1]);
        l = [...new Set([...near, ...l])].slice(0, most);
      }
      return l.length < most ? [...l, ...findLines(q, game, most).filter(e => !l.includes(e))].slice(0, most) : l;      // then the long lines
    }

    function fuzzy(text, q) {
      let i = 0;
      for (const ch of text) if (ch === q[i]) i++;
      return i === q.length && q.length >= 3;
    }

