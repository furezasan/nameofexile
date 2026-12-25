    /* ---------- a pick by what it is tied to, without its name ----------
       Krillson is an angler with a hook and bait at the pier; a Karui base has its warriors and their war paint. The words are those of its ideas,
       its people, its lair, its area and what kind of thing it is: allGroupsOf() */
    const TIED_BY = /^(?:general|idea|people|lair|area|sort|land|material|sign|piece|body|theme|broad)$/;
    const TIE_WHO = new Set("Angler Whaler Pathfinder Wanderer Pioneer Traveller Pilgrim Oracle Seer Druid Rebel Teacher Mentor Expert Veteran Tutor Adept Reaper Sower Gardener Buccaneer Corsair Pirate Thief Burglar Smuggler Bandit Outcast Exile Sorcerer Brewer Drinker Heir Usurper Tyrant".split(" "));      // people among the things
    const TIE_HUMAN = new Set(["human", "noble", "thief", "witch", "priest", "soldier"].flatMap(k => THEMES.BODIES[k] || []));      // everybody has a knee
    const isBeast = e => { const b = ALIVE.has(e.cat) && THEMES.bodyOf(e.name, e.cat); return !!b && !/^(?:human|noble|thief|witch|priest|soldier)$/.test(b.kind); };
    // {w} somebody, {t} and {o} things. "A{w}" minds its vowel
    const TIE_FORMS = {
      wt: ["{t}ForThe{w}", "The{w}s{t}", "{w}Without{t}", "{w}s{t}", "No{t}ForThe{w}", "The{w}Knew{t}", "{w}Beyond{t}", "{t}MadeThe{w}", "The{w}Left{t}", "AskThe{w}For{t}", "{t}TookThe{w}", "The{w}And{t}"],
      wtSilly: ["{w}Forgot{t}", "{w}NeedsNew{t}", "{w}SoldMy{t}", "{w}Wants{t}", "Blame{w}For{t}", "{w}LostMy{t}", "{w}Hoards{t}", "{w}With{t}Issues", "{t}ScaresThe{w}", "{w}RanOutOf{t}"],
      tt: ["{t}Before{o}", "From{t}To{o}", "{t}Meets{o}", "Neither{t}Nor{o}", "{t}Beneath{o}", "{t}And{o}", "Between{t}And{o}", "{t}Broke{o}", "{t}Remembers{o}", "All{t}No{o}", "{t}Over{o}"],
      ttSilly: ["{t}StoleMy{o}", "{t}ButNo{o}", "Traded{t}For{o}", "All{t}No{o}", "{t}AteMy{o}", "Wrong{t}Same{o}", "Too{m}{t}Bad{o}", "{t}TodayNo{o}"],
      w: ["TheLast{w}", "TheQuiet{w}", "Every{w}Lies", "Once{A}{w}", "The{w}Returns", "NoOther{w}", "The{w}Remains", "NeverTrust{A}{w}"],
      wSilly: ["Not{A}{w}Anymore", "PartTime{w}", "{w}InTraining", "Worst{w}Ever", "Unlicensed{w}", "{w}OnABreak", "Trust{A}{w}TheySaid", "FakeId{w}"],
      t: ["TheLast{t}", "BeneathThe{t}", "AllForThe{t}", "ItWasThe{t}", "BeyondThe{t}", "OneMore{t}", "The{t}Remains"],
      tSilly: ["WhereIsMy{t}", "WhoTookMy{t}", "WrongEndOf{t}", "Unpaid{t}", "MyOther{t}", "NotMy{t}", "OneMore{t}Pls"]
    };
    const tieSeen = new Map();
    function tieWords(e, game) {
      const key = game + "|" + e.id; if (tieSeen.has(key)) return tieSeen.get(key);
      const own = new Set(e.tokens.map(t => single(t.w))), ok = w => okWord(w) && w.length <= 10 && !own.has(single(w)) && !mixBad(w) && !THEMES.NAMES.has(w);
      const beast = isBeast(e), gs = allGroupsOf(e, game).filter(g => TIED_BY.test(g.kind) && (!NAMED_ONLY.has(e.cat) || /^(?:general|idea|piece)$/.test(g.kind))), out = { who: [], n: [] };
      for (const g of gs) {
        const who = [...new Set(g.who.concat(g.n.filter(w => TIE_WHO.has(w))))].filter(ok), n = g.n.filter(w => ok(w) && !TIE_WHO.has(w) && !isAdjective(w) && !DESCRIBES.has(w.toLowerCase()) && (beast || !TIE_HUMAN.has(w)));
        if (who.length) out.who.push({ weight: g.weight * (g.kind === "piece" ? 0.4 : 1), l: who, src: g.src || e });
        if (n.length) out.n.push({ weight: g.weight * (g.kind === "theme" ? 0.6 : 1), l: n, src: g.src || e });
      }
      if (tieSeen.size > 400) tieSeen.clear(); tieSeen.set(key, out);
      return out;
    }
    const tieRich = (e, game) => { if (!e || GROUPLESS.has(e.cat)) return 0; const t = tieWords(e, game); return Math.min(1, (t.n.reduce((s, g) => s + g.l.length, 0) + 2 * t.who.reduce((s, g) => s + g.l.length, 0)) / 14); };
    function tieTale(c) {
      const { e, game, recent } = c; if (!e || GROUPLESS.has(e.cat)) return null;
      // A joke that players tell about it
      if (c.tone !== "epic" && Math.random() < (c.tone === "silly" ? 0.2 : 0.1)) { const l = linesFor(e); if (l.length) return joinTwo("{x}", "x", pick(l), e, "y", null, null, recent, "fits-line"); }
      const { who, n } = tieWords(e, game), silly = c.tone === "silly" ? Math.random() < 0.75 : c.tone === "mixed" && Math.random() < 0.35;
      const g = n.length ? pickWeighted(n, x => x.weight) : null, t = g && pick(g.l), h = n.length ? (Math.random() < 0.6 ? g : pickWeighted(n, x => x.weight)) : null, o = h && pick(h.l), wg = who.length ? pickWeighted(who, x => x.weight) : null, w = wg && pick(wg.l);
      const x = Math.random(), way = w && t && x < 0.5 ? "wt" : w && x < 0.68 ? "w" : t && o && x < 0.9 ? "tt" : t ? "t" : w ? "w" : null;
      if (!way) return null;
      let form = pick(TIE_FORMS[way + (silly ? "Silly" : "")]);
      if (form.includes("{m}")) form = form.replace("{m}", isPlural(t) ? "Many" : "Much");
      const said = form.endsWith("{t}Issues") ? single(t) : t;      // ShinIssues
      if (form.includes("{A}")) form = form.replace("{A}", /^[AEIOU]/.test(w) ? "An" : "A");
      return way === "wt" ? joinTwo(form, "w", w, wg.src, "t", said, twinOf(g.src), recent, "told-tie") : way === "tt" ? joinTwo(form, "t", t, g.src, "o", o, twinOf(h.src), recent, "told-tie") : joinTwo(form, way, way === "w" ? w : t, (way === "w" ? wg : g).src, "y", null, null, recent, "told-tie");
    }
