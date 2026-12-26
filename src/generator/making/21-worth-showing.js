    /* ---------- The one check: what is wrong with a finished name ----------
       Every rule that turns a name down for what it says is here, once. A name is held against them while it is rolled (reads), and again when nothing about it changes any more (settled, in 23-the-last-word.js):
       names around a kept or a typed word, those from rescue and those a short form or a plural was put into come by here like all others.
       Each: why, when it is given up ("never", or after how many goes), and what is wrong. m: what the name was made with, see madeWith */
    const NEVER = Infinity, LAST = 29;      // LAST: only the last go may have it, rather than no name at all
    const TWICE_SAID = /^(?:mix-(?:echo|mirror)|doubled|quote)$/, LINE_WHOLE = /^(?:told-line|quote)$/;
    // King Kaom and Queen Atziri, not the other way round
    const wrongTitle = (n, game) => splitCamel(n).some((w, i, l) => { const t = w.toLowerCase(), who = l[i + 1] || "", x = MALE_TITLES(t) || FEMALE_TITLES(t) ? whoNamed(who, game) : null; return !!x && /^(?:boss|god)$/.test(x[1].cat) && FEMALE(who.toLowerCase()) === MALE_TITLES(t); });
    // Abyss, Breach and Rift are leagues, no loose words for the Void (js/themes.js): only from something that is called so or is tied to it
    const LEAGUE_CALLED = /^(?:The)?(Abyss|Breach|Rift)(?:es)?$/;
    const looseLeague = (p, m) => { const w = p.word && p.source && LEAGUE_CALLED.exec(p.word), x = w && byId.get(p.source.id); if (!x || x.cat === "own" || x.cat === "quote" || x.name.includes(w[1])) return false; const named = w[1] === "Rift" ? "Breach" : w[1]; return !(x.themes || []).some(t => t.includes(named.toLowerCase())) && !tiesOf(x, m.game).some(([y]) => y.name.includes(named)); };
    const RULES = {
      letters: ["is too long, too short or has other signs in it", NEVER, r => !/^[A-Za-z]+$/.test(r.name) || r.name.length < MIN_LEN || r.name.length > MAX_LEN],
      blocked: ["is blocked", NEVER, r => blocked(r.name)],
      never: ["has what was asked never to show", NEVER, (r, m) => !!m.never.length && barred(r, m.never)],
      article: ["has a for an, or an for a", LAST, (r, m) => !m.typed && BAD_ARTICLE.test(r.name) && !BAD_ARTICLE.test(m.was)],
      stumbles: ["is hard to read", LAST, (r, m) => stumbles(r) && !STUMBLE.test(m.was)],
      title: ["gives somebody the wrong title", LAST, (r, m) => !m.typed && wrongTitle(r.name, m.game) && !wrongTitle(m.was, m.game)],
      sorts: ["says a kind of the", LAST, (r, m) => SORT_OF.test(r.name) && !SORT_OF.test(m.was)],      // MyKindOfVerdict, not MyKindOfTheVerdict
      sign: ["has a stray sign of the game's own text", LAST, r => /Italic/.test(r.name)],
      twice: ["says a word twice", LAST, (r, m) => !TWICE_SAID.test(r.template) && saidTwice(r) && ![...counted(m.was).values()].some(n => n > 1)],
      line: ["is a whole line, not a remade one", LAST, (r, m) => !LINE_WHOLE.test(r.template) && !m.typed && wholeLines.has(r.name.toLowerCase())],
      game: ["has something of the other game", LAST, (r, m) => m.others.some(x => x.game !== "b" && x.game !== m.game)],
      shield: ["has another item of the same kind", LAST, (r, m) => !!m.slots.size && m.others.some(x => x.cat === "base" && !m.worn.includes(x.name) && x.links.some(k => m.slots.has(k)))],
      league: ["has a league for a loose word", LAST, (r, m) => r.parts.some(p => looseLeague(p, m))],
      cls: ["has another class", LAST, (r, m) => otherClass(r, m.opts)],
      today: ["is too modern for Epic", LAST, (r, m) => ofToday(r, m.opts)],
      epic: ["is not for Epic", LAST, (r, m) => {
        if (m.opts.tone !== "epic") return false;
        const first = r.parts.length && r.parts[0].word || "", s = SLANG.exec(r.name);
        if (!m.mine.length && (/^(the-short-suffix|short-suffix|participle)$/.test(r.template) && first.length > 6 || r.parts.some(p => oddWords.has(p.word)) || r.template === "shorthand")) return true;      // Ragetongue, not Backwashskin
        return !!s && !m.held(s[1]) && !m.was.includes(s[1]);
      }],
      pick: ["shows nothing of what was picked", o => ((o.locks || []).length ? 3 : 12), (r, m) => { const l = wantsOf(m.opts).filter(w => w.id); return !!l.length && r.template !== "own" && !showsOf(r, l).some(Boolean); }],
      met: ["has somebody who was just here", o => (o.size === "short" ? 8 : 5), (r, m) => metLately(guests(r, m.opts), m.opts.size === "short")]
    };
    // Which of them: for a name still being rolled, for a corrupted one, and for the other forms on offer, which are only text
    const WHILE_ROLLED = Object.keys(RULES).filter(k => !/^(?:letters|never|pick|met)$/.test(k)), ALWAYS = Object.keys(RULES).filter(k => RULES[k][1] === NEVER), IN_THE_TEXT = [...ALWAYS, "article", "stumbles", "title"];
    function madeWith(r, opts) {
      const o = opts || {}, game = o.game === "2" ? "2" : "1", held = (o.locks || []).map(l => l.w);
      const mine = [...new Set([...(o.chips || []), ...(o.lockTokens || []).map(t => t && t.src && t.src.id), ...(r.via || [])])].map(id => byId.get(id)).filter(Boolean), uniques = mine.filter(e => e.cat === "unique");
      return { opts: o, game, mine, never: o.never || [], was: held.length && o.from ? o.from.name : "", typed: mine.some(e => e.cat === "own"),
        held: w => held.some(h => h.includes(w)) || mine.some(e => e.full.includes(w) || e.tokens.some(t => t.w.includes(w))),
        others: (r.parts || []).filter(p => p.source && !p.kin && !held.includes(p.word)).map(p => byId.get(p.source.id)).filter(x => x && !mine.includes(x)),
        slots: new Set(uniques.flatMap(e => e.links.filter(k => SLOT_KIND.test(k)))), worn: uniques.flatMap(e => wornOn.get(game + "|" + e.name) || []) };
    }
    // The first thing that is wrong with it on this go, or null
    function wrongWith(r, opts, go, only) {
      if (!r.parts) r = { ...r, parts: [] };
      const m = madeWith(r, opts);
      for (const k of only || Object.keys(RULES)) { const [, until, broken] = RULES[k]; if ((go || 0) < (typeof until === "function" ? until(m.opts) : until) && broken(r, m)) return k; }
      return null;
    }
    const holdsUp = (r, opts, go, only) => { const k = wrongWith(r, opts, go, only); return passes(!k, k && RULES[k][0], r.name); };
    // For the tests
    const allWrong = (r, opts) => Object.keys(RULES).filter(k => wrongWith(r, opts, 0, [k]));
