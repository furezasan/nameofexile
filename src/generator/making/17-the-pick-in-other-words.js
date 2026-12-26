    // ---------- What a pick is about, in other words than its name. The odds are in 17-the-pick.js ----------
    const MOOD_MUCH = { boss: 1.5, god: 1.4, league: 2.2, build: 2.4, meta: 1.4, place: 2.0, card: 1.6, quest: 1.6, writing: 1.6, mechanic: 1.5, base: 1.5, mechitem: 1.3, keystone: 1.3, notable: 1.3 };      // those that must keep their name need it more
    // Two of the same story: KaomBeforeKitava, FaustusStoleTheHeist
    const FOLK_NAMES = ["{x}Before{y}", "{x}Against{y}", "{x}And{y}", "{x}Outlived{y}", "{x}Remembers{y}", "{x}After{y}", "{x}Without{y}", "What{x}OwedTo{y}", "{x}Betrayed{y}"];
    const FOLK_THINGS = ["{x}sLast{y}", "{x}s{y}", "{x}TookThe{y}", "{x}AndThe{y}", "{x}LostThe{y}", "The{y}Of{x}", "{x}KeptThe{y}"];
    function folkTale(game, recent, e) {
      const g = TABLES[e.cat] && groupsOf(e, game).find(x => x.people);
      if (!g) return null;
      const who = pick(g.who), own = calledBy(e);
      return own ? joinTwo(pick(THEMES.NAMES.has(own) ? FOLK_NAMES : FOLK_THINGS), "x", who, twinOf(e), "y", own, e, recent, "told-folk") : null;
    }
    // The whole name said another way, piece by piece: Headhunter -> SkullStalker, String of Servitude -> CordOfBondage
    function echoTale(game, recent, e) {
      if (e && isTerm(e.cat) && SET_PAIR.test(e.full)) return null;      // World First is one thing: not RealmOriginal
      if (GROUPLESS.has(e.cat) || NAMELESS.has(e.cat) || turnOf(e)) return null;
      const ps = piecesOf(e.name), gs = groupsOf(e, game).filter(g => g.kind === "piece");
      if (!gs.length || ps.length > 3) return null;
      const said = i => { const g = gs.find(x => x.at === i); return g ? pick(g.n.length ? g.n : g.a) : ps[i]; }, first = gs.find(x => x.at === 0);
      if (ps.length === 1) return null;
      const i = ps.length - 2, keep = dice() < 0.35 ? (dice() < 0.5 ? 0 : 1) : -1, a = keep === 0 ? ps[i] : said(i), b = keep === 1 ? ps[i + 1] : said(i + 1);
      if ([a, b].some(w => w && ps.includes(w) && heldBack(e, w))) return null;
      const adj = synAdj.has(ps[i]) || isAdjective(a), of = / of /i.test(e.name);
      const forms = of ? ["{x}Of{y}", "{x}Of{y}", "The{x}Of{y}"] : adj ? ["{x}{y}", "The{x}{y}"] : ["{x}{y}", "{x}{y}", "{y}Of{x}", "The{x}{y}"];
      return joinTwo(pick(forms), "x", a, e, "y", b, twinOf(e), recent, "told-echo");
    }
    const HUE_ONE = ["{x}{a}", "The{x}{a}", "{x}{a}"], HUE_TWO = ["{x}{n}", "{x}{n}", "The{x}{n}"], HUE_PAIRS = ["{n}Of{o}", "{n}And{o}", "{n}Before{o}", "The{n}Knew{o}", "Beneath{n}And{o}"];
    const HUE_JOKES = ["Too{x}For{a}", "Slightly{x}{a}", "{x}{n}Andy", "My{n}Is{x}", "Mildly{x}{n}", "{x}{a}Moment", "{x}{n}Enjoyer"];
    // By its mods alone, or with its name: CrimsonNewt, BurningBond, SalamanderAndPulse
    function moodTale(game, recent, e) {
      if (seenBy && !NAMED_ONLY.has(e.cat) && dice() < (/^game /.test(seenBy) ? 0.25 : 0.35)) for (let k = 0; k < 3; k++) { const t = ascTale(game, recent, [e], seenBy); if (t) return t; }
      const m = pickGroup(e, game);
      if (!m) return null;
      const two = pickGroup(e, game), dull = ["god", "boss"].includes(e.cat) ? null : 0, xs = dice() < 0.45 && m.hues.length ? m.hues : m.a.length ? m.a : m.hues, a = NAMED_ONLY.has(e.cat) ? (e.cat === "league" ? camel(e.name.replace(/^The /, "")) : (pick(e.tokens.filter(t => !t.silly && t.w.length <= 13)) || {}).w) : dull === null ? shortWord(e, true) : thingWord(e), stay = NAMED_ONLY.has(e.cat) || (dull === null && dice() < 0.75);
      if (stay && !a) return null;
      const affixes = m.kind === "mood" && dice() < 0.35 ? [...traitsFor(e, game)].filter(q => moodOf(MOOD_OF[q] || "") === moodOf(m.src ? m.src.name.toLowerCase() : "") || MOOD_OF[q] === "life").flatMap(q => affixFor.get(game + q) || []).filter(n => /^of the /.test(n)).map(n => n.split(" ").pop()).filter(w => !/(?:ed|id|ent|ate|ous|ical|y)$/.test(w)) : [];
      const n = affixes.length ? pick(affixes) : m.n.length && (dice() < 0.8 || !m.who.length) ? pick(m.n) : m.who.length ? pick(m.who) : null, o = two.n.length ? pick(two.n) : null, way = dice(), src = m.src || twinOf(e);
      const oSrc = two.src && two.src !== m.src ? two.src : e;
      if (curTone === "silly" && way < 0.45) {
        if (m.jokes.length && a && dice() < 0.3) { const j = pick(m.jokes); return j.length + a.length <= MAX_LEN ? joinTwo(pick(["{a}{x}", "{x}{a}"]), "x", j, src, "a", a, e, recent, "told-mood") : null; }
        const form = xs.length && !stay ? pick(HUE_JOKES) : pick(ECHO_JOKES);
        if (xs.length && !stay) return form.includes("{n}") && !n ? null : joinTwo(form, "x", pick(xs), src, form.includes("{n}") ? "n" : "a", form.includes("{n}") ? n : a || n, e, recent, "told-mood");
        return n && a && n !== a ? joinTwo(form, "n", n, src, "a", a, e, recent, "told-mood") : null;
      }
      if (a && sameSaid(a, n)) return o && !stay && !sameSaid(o, n) ? joinTwo(pick(HUE_PAIRS), "n", n, src, "o", o, oSrc, recent, "told-mood") : null;      // not GlobeBeforeOrb
      if (way < 0.35 && a && xs.length && (!stay || dice() < 0.6)) return ((x) => sameSaid(a, x) ? null : joinTwo(pick(HUE_ONE), "x", x, src, "a", a, e, recent, "told-mood"))(pick(xs));
      if (!stay && way < 0.66 && xs.length && n) return joinTwo(pick(HUE_TWO), "x", pick(xs), src, "n", n, e, recent, "told-mood");
      if ((stay || way < 0.82) && a && n && n !== a) return joinTwo(THEMES.NAMES.has(n) ? pick(HUE_NAME) : pick(HUE_WITH), "n", n, src, "a", a, e, recent, "told-mood");
      return o && n && single(n) !== single(o) ? joinTwo(pick(HUE_PAIRS), "n", n, src, "o", o, oSrc, recent, "told-mood") : null;
    }
    const HUE_NAME = ["{a}And{n}", "{n}Before{a}", "{a}Against{n}", "{n}After{a}", "{n}Outlived{a}", "{n}Without{a}"];
    const HUE_WITH = ["{n}Of{a}", "{a}And{n}", "{n}Before{a}", "{n}Without{a}", "The{n}Of{a}", "{a}Against{n}", "{a}Became{n}", "{n}After{a}"], ECHO_JOKES = ["{a}ButMore{n}", "{n}ByeBye{a}", "{a}IsJust{n}", "No{n}No{a}", "{n}Feat{a}", "{a}StoleMy{n}", "{n}AteMy{a}"];
