    /* The group "ties": whom and what the game ties a pick to, in a name of its own: SirusGuardsTheCrown, TheKingsBurntBride.
       First the odds, then how each is made. The stories are in 07-stories-and-taunts.js and "heir" with the other joined picks in 15-picks-together.js.
       What is tied to what is in 15-what-ties-to-what.js. The group's share of all names is the row "ties" of GROUPS in 18-choosing-a-style.js */
    // Somebody who goes by a title keeps the The, whoever made the name: TheDreamerAndEsh. No room for it: another name
    function titleSaid(name, who, words = []) {      // words: all of the name. Right behind one of them it is said as it is: GravesArchitectHeir
      for (const w of who) if (goesBy(w)) name = name.replace(new RegExp("(^|[a-z])" + w + "(?=s?[A-Z]|$)"), (m, c, at, all) => (/(?:The|Last|First|My|No|One|More|Every|An?)$/.test(all.slice(0, at + c.length)) || words.some(x => all.slice(0, at + c.length).endsWith(x) || all.slice(0, at + c.length).endsWith(x + "s")) ? m : c + "The" + w));
      return name;
    }
    function titled(make) {
      return c => {
        const r = make(c); if (!r || !/^(?:mix|told)-/.test(r.template) || /^told-(?:line|voice|said)$/.test(r.template)) return r;
        const name = titleSaid(r.name, r.parts.filter(p => p.source && /^(?:boss|god|class)$/.test(p.source.cat) && r.template !== "told-image").map(p => p.word), r.parts.map(p => p.word)); if (name === r.name) return r;
        return name.length > MAX_LEN || c.recent.has(name.toLowerCase()) ? null : { ...r, name, variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
      };
    }
    const TIES = {
      // shares: the columns are those of GROUPS. tune: more or less often for some picks and tones
      ties:       { shares: [  15,    14,    26,      0,       0,       0,     0,     0], tries: 6, extra: true, tune: c => tieRich(c.e, c.game) * (c.e && ["boss", "god"].includes(c.e.cat) ? 2 : 1), make: tieTale },     // AnglerWithoutBait: the pick by what it is tied to, without its name people are named often enough
      company:    { shares: [   9,     9,    28,     10,       0,       0,     0,    10], tries: 8, make: titled(companyTale) },     // SirusGuardsTheCrown: the pick and what the game ties it to
      vow:        { shares: [  16,    16,    14,      0,       0,       0,     0,     0], tries: 6, tune: c => (c.tone === "silly" ? 0.3 : c.tone === "epic" ? 1.3 : 1), make: titled(vowTale) },     // TheKingsBurntBride, KindledByTheMists: somebody, and what is between you
      tie:        { shares: [ 1.5,   1.5,   1.5,      0,       2,     2.1,     0,     0], tune: c => (c.e && !["boss", "god"].includes(c.e.cat) ? 0 : loud(c) * (c.tone === "epic" && !c.e ? 1.5 : 1)), make: titled(c => tieName(c.game, c.recent, c.e)) },     // who the class knows
      patron:     { shares: [   0,     0,     0,      0,     7.1,     3.1,     0,     0], tune: c => loud(c) * (c.tone === "epic" ? 1.67 : 1), make: titled(c => patronTale(c.game, c.recent, c.asc)) },     // the ascendancy's patron, and what they say
      story:      { shares: [ 1.5,   1.5,   1.5,      0,     0.5,     0.6,   0.8,     0], tune: c => loud(c), make: titled(c => storyName(c.game, c.recent, c.e)) },     // what happened to it
      classStory: { shares: [   0,     0,     0,      0,     2.6,     2.7,     0,     0], tune: c => loud(c), make: titled(c => { const e = classEntry(curClass, c.game); return e && storyName(c.game, c.recent, e); }) },     // RenlysFoundling: the class's own story
      item:       { shares: [   2,     2,   2.5,      0,       0,       0,     0,     0], make: titled(c => itemTale(c.game, c.recent, c.e)) },     // divination cards and lore ties
      kin:        { shares: [ 1.5,   1.5,   1.5,      0,       0,       0,     0,     0], tune: c => (nextTo.has(c.game + "|" + c.e.name) ? 2.1 : 1), make: titled(c => kinTale(c.game, c.recent, c.e)) },     // its relatives
      tied:       { shares: [   0,     0,     0,     40,       0,       0,     0,    40], tries: 5, tune: c => (c.picks.length > 2 ? 3 : 1), make: titled(tiedTale) },     // KaomLostTheFrozenHeart: two picks the game ties together
      heir:       { shares: [   0,     0,     0,      6,       0,       0,     0,     6], tries: 6, tune: c => (c.picks.length > 2 ? 2 : 1), make: mixTale("heir") }     // KaomsAegis: a relative owns the other
    };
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
        const who = [...new Set(g.who.concat(g.n.filter(w => TIE_WHO.has(w))))].filter(ok), n = g.n.filter(w => ok(w) && !TIE_WHO.has(w) && !isAdjective(w) && !DESCRIBES(w.toLowerCase()) && (beast || !TIE_HUMAN.has(w)));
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
      if (c.tone !== "epic" && dice() < (c.tone === "silly" ? 0.2 : 0.1)) { const l = linesFor(e); if (l.length) return joinTwo("{x}", "x", pick(l), e, "y", null, null, recent, "fits-line"); }
      const { who, n } = tieWords(e, game), silly = c.tone === "silly" ? dice() < 0.75 : c.tone === "mixed" && dice() < 0.35;
      const g = n.length ? pickWeighted(n, x => x.weight) : null, t = g && pick(g.l), h = n.length ? (dice() < 0.6 ? g : pickWeighted(n, x => x.weight)) : null, o = h && pick(h.l), wg = who.length ? pickWeighted(who, x => x.weight) : null, w = wg && pick(wg.l);
      const x = dice(), way = w && t && x < 0.5 ? "wt" : w && x < 0.68 ? "w" : t && o && x < 0.9 ? "tt" : t ? "t" : w ? "w" : null;
      if (!way) return null;
      let form = pick(TIE_FORMS[way + (silly ? "Silly" : "")]);
      const lots = form.includes("{m}"), all = lots && !isPlural(t) && oneOf(t) ? plural(t) : t;      // TooManyAltarsBadObelisk
      if (lots) form = form.replace("{m}", isPlural(all) ? "Many" : "Much");
      if (way === "t" && isPlural(t)) form = form.replace("OneMore", "MyLast").replace("WhereIsMy", "WhereAreMy").replace(/Remains$/, "Remain");
      const said = form.endsWith("{t}Issues") ? single(t) : all;      // ShinIssues
      if (form.includes("{A}")) form = form.replace("{A}", /^[AEIOU]/.test(w) ? "An" : "A");
      return way === "wt" ? joinTwo(form, "w", w, wg.src, "t", said, twinOf(g.src), recent, "told-tie") : way === "tt" ? joinTwo(form, "t", all, g.src, "o", o, twinOf(h.src), recent, "told-tie") : joinTwo(form, way, way === "w" ? w : t, (way === "w" ? wg : g).src, "y", null, null, recent, "told-tie");
    }
    // x: what it is tied to, a: the pick
    const COMPANY = {
      content: ["{x}And{a}", "{a}Of{x}", "{x}Woke{a}", "{x}Brought{a}", "{a}Beyond{x}", "{x}Knew{a}", "{a}Followed{x}", "{x}LedTo{a}", "{o}{a}", "{a}Before{x}"], home: ["{a}Haunts{x}", "{a}Prowls{x}", "{x}Hides{a}", "{a}From{x}", "{x}Fears{a}", "{a}NeverLeft{x}", "{x}Bred{a}"], lives: ["{x}Haunts{a}", "{x}Prowls{a}", "{a}Hides{x}", "{x}From{a}", "{a}Fears{x}", "{a}Bred{x}"],
      drops: ["{o}{a}", "{a}Of{x}", "TheLast{a}Of{x}", "{x}Guards{a}", "{x}DiedFor{a}", "{a}TornFrom{x}", "{x}LostThe{a}", "{a}Outlived{x}", "{x}Wore{a}"], loot: ["{p}{x}", "{x}Of{a}", "{a}Kept{x}", "{x}TornFrom{a}", "{a}DiedFor{x}", "{a}LostThe{x}"],
      area: ["{a}Haunts{x}", "{a}Rules{x}", "{a}Of{x}", "{x}Fears{a}", "{x}Kneels{t}{a}", "{x}BuriedBy{a}"], boss: ["{x}Haunts{a}", "{x}Rules{a}", "{x}Of{a}", "{a}Fears{x}", "{a}Remembers{x}", "{a}FellTo{x}"],
      fits: ["{a}Fed{x}", "{x}Fed{a}", "{a}Within{x}", "{a}BoundTo{x}", "{x}Through{a}", "{a}Awoke{x}"], made: ["{a}Became{x}", "{x}WasOnce{a}", "{a}Dreams{f}{x}", "{x}Beneath{a}", "{a}BeforeThe{x}"], worn: ["{x}Became{a}", "{a}WasOnce{x}", "{a}Beneath{x}", "{o}{a}"],
      folk: ["{x}And{a}", "{x}Against{a}", "{x}Remembers{a}", "{a}Outlived{x}", "{x}Betrayed{a}", "What{x}OwedTo{a}", "{a}WithoutThe{x}"], near: ["{x}Before{a}", "{x}LedTo{a}", "{a}Beyond{x}", "{x}Taught{a}"], kin: ["{x}Of{a}", "{a}Of{x}", "{x}And{a}", "{a}Beyond{x}", "{x}Knew{a}", "{a}Swallowed{x}", "{o}{a}", "{x}Before{a}", "{a}Followed{x}", "{x}Woke{a}", "{a}Within{x}", "{x}Forgot{a}", "Neither{x}Nor{a}", "{a}Answered{x}", "{x}Became{a}"]
    };
    const COMPANY_JOKES = {
      content: ["{x}ButMostly{a}", "SpeccedInto{a}", "{x}AteMy{a}", "{a}ButNo{x}", "Still{x}No{a}", "{a}Carried{x}", "{x}Owes{a}"], home: ["{a}Owns{x}", "{a}Rents{x}", "Evicted{a}From{x}", "{a}NeverLeft{x}"], lives: ["{x}Owns{a}", "{x}Rents{a}", "Evicted{x}From{a}", "LostIn{a}With{x}"],
      drops: ["{x}OwesMe{a}", "{x}DroppedNo{a}", "{x}StoleMy{a}", "{x}HidMy{a}", "Mugged{x}For{a}", "Still{x}No{a}", "{x}ButNo{a}", "{a}Or{x}Again"], loot: ["{a}OwesMe{x}", "{a}DroppedNo{x}", "{a}HidMy{x}", "Mugged{a}For{x}", "Still{a}No{x}"],
      area: ["{a}Owns{x}", "{a}Rents{x}", "Evicted{a}From{x}", "{x}Without{a}Pls", "LostIn{x}With{a}", "{a}NeverLeft{x}"], boss: ["{x}Owns{a}", "{x}Rents{a}", "Evicted{x}From{a}", "{x}NeverLeft{a}", "LostIn{a}With{x}"],
      fits: ["{x}Needs{a}", "{a}CarriesMy{x}", "{x}NoWait{a}", "{a}OrNo{x}", "{x}MinusThe{a}", "{a}FixedMy{x}"], made: ["{a}MinusThe{x}", "Chanced{a}Into{x}", "{a}NoWait{x}", "ThisIsNo{x}Just{a}"], worn: ["{a}IsJust{x}", "Chanced{x}Into{a}", "{x}NoWait{a}"],
      folk: ["{x}Blames{a}", "{x}Dumped{a}", "{a}Owes{x}Rent", "{x}Sold{a}", "{x}StoleMy{a}"], near: ["{x}ThenOops{a}", "{a}AndMaybe{x}", "SkippedThe{x}For{a}"], kin: ["{x}AteMy{a}", "{x}ButMostly{a}", "{a}OrMaybe{x}", "{a}Dumped{x}", "NotThe{x}The{a}", "{x}Taxed{a}", "{a}Ghosted{x}", "{x}SatOnMy{a}", "{a}Blames{x}", "{x}Carried{a}", "{a}TrippedOn{x}", "Mostly{x}Some{a}", "{x}AndHis{a}", "{a}Owes{x}"]
    };
    // A plain thing after Of has its The (ExpeditionOfTheChampion), what can be counted is said as many (DoedreButMostlyCurses), and what is no man has no "his"
    const asMany = (form, k, w, name) => (form.includes("ButMostly{" + k) && !name && oneOf(w) && plural(w).startsWith(w) && !loosely() ? form.replace("ButMostly{" + k + "}", () => "ButMostly" + plural(w)) : form);
    const ofWhat = (form, k, w, name) => asMany(/^[A-Z][a-z]+$/.test(w) ? form.replace("Of{" + k + "}", (THEMES.NAMES.has(w) ? "Of" : mixOf(w, name).slice(0, -w.length)) + "{" + k + "}") : form, k, w, name);
    const whoseOwn = (form, x) => (form.includes("AndHis") ? form.replace("AndHis", !/^(?:boss|god)$/.test(x.cat) ? "AndIts" : x.name.split(/[^A-Za-z]+/).some(w => FEMALE(w)) ? "AndHer" : "AndHis") : form);
    function pairTale(c) {      // two picks together: by what ties them if something does, else side by side
      const l = shuffled(c.picks || []).filter(x => !["meta", "build", "quote", "class", "mtx", "expansion"].includes(x.cat)), [x, a] = c.tie ? [c.tie.x, c.tie.a] : l;
      if (!a) return null;
      const tie = c.tie || a.cat !== "own" && bondsOf(a, c.game).find(b => b.x === x), p = mixNoun(x), q = mixNoun(a), rel = tie ? tie.rel : "kin";
      if (!p || !q || !okWord(p.w) && x.cat !== "own" || !okWord(q.w) && a.cat !== "own" || sameSaid(p.w, q.w) || sameSaid(q.w, p.w)) return null;
      let form = pick((c.tone === "silly" || (c.tone === "mixed" && dice() < 0.35) ? COMPANY_JOKES : COMPANY)[rel]);
      if ((p.name || q.name) && /The|My/.test(form)) form = form.replace(/(?:The|My)(?=\{)/g, "");
      if (/^\{o/.test(form) && !p.name) form = form.replace("{o}", "{x}");
      form = whoseOwn(ofWhat(form, "x", p.w, x.cat === "own" ? "own" : p.name), x); form = ofWhat(form, "a", q.w, a.cat === "own" ? "own" : q.name);
      if (/[^su]s$/.test(/^\{x/.test(form) ? p.w : q.w) && /\}(?:Haunts|Prowls|Rules|Hides|Fears|Kneels|Guards|Remembers|Dreams|Owns|Rents|Owes|Needs|Carries|Blames|WasOnce|IsJust)/.test(form)) return null;
      const name = form.replace("{t}", "To").replace("{f}", "Of").replace("{o}", ownerForm(p.w)).replace("{p}", ownerForm(q.w)).replace("{x}", p.w).replace("{a}", q.w), words = [[p.w, x], [q.w, a]];
      return mixName("company", name, name.indexOf(p.w) < name.indexOf(q.w) ? words : words.reverse(), c.recent);
    }
    function companyTale(c) {
      if (c.picks && c.picks.length > 1) return pairTale(c);
      const e = c.e;
      if (!e || ["own", "meta", "build", "quote", "class", "mtx", "expansion"].includes(e.cat)) return null;
      const l = bondsOf(e, c.game);
      if (!l.length || (l.length < 3 && dice() < 0.6)) return null;
      let b = pickWeighted(l, x => x.weight);
      if (b.ws.length) b = { ...b, ...pick(b.ws) };
      const two = dice() < 0.3 ? phrasePair(e, 15) : null, look = !two && dice() < 0.18 ? phraseLook(e) : null, own = two ? { w: two, name: false } : mixNoun(e), n = two || MIX_KEEP.has(e.cat) ? [] : mixWords(e, c.game).n;
      if (look && !sameSaid(look, b.w)) return mixName("company", look + b.w, [[look, e], [b.w, b.x]], c.recent);      // ScreamingSirus: how the pick is, on what it is tied to
      const o = own && (!n.length || dice() < 0.65) ? own : n.length ? { w: pick(n), name: false } : null;
      if (!o || [...splitCamel(o.w)].some(w => sameSaid(w, b.w) || sameSaid(b.w, w))) return null;
      let form = pick((c.tone === "silly" ? COMPANY_JOKES : c.tone === "mixed" && dice() < 0.35 ? COMPANY_JOKES : COMPANY)[b.rel]);
      if (o.name && /(?:The|My)\{a/.test(form) || b.name && /(?:The|My)\{x/.test(form)) form = form.replace(/(?:The|My)(?=\{)/g, "");
      if (/^\{o/.test(form) && !b.name) form = form.replace("{o}", "{x}");
      form = ofWhat(ofWhat(whoseOwn(form, b.x), "x", b.w, b.name), "a", o.w, o.name);
      const many = w => /[^su]s$/.test(w) && !THEMES.NAMES.has(w), lead = /^\{x/.test(form) ? b.w : o.w;
      if (many(lead) && /\}(?:Haunts|Prowls|Rules|Hides|Fears|Kneels|Guards|Remembers|Dreams|Owns|Rents|Owes|Needs|Carries|Blames|WasOnce|IsJust)/.test(form)) return null;
      const name = form.replace("{t}", "To").replace("{f}", "Of").replace("{o}", ownerForm(b.w)).replace("{p}", ownerForm(o.w)).replace("{x}", b.w).replace("{a}", o.w), words = [[b.w, b.x], [o.w, e]];
      return mixName("company", name, name.indexOf(b.w) < name.indexOf(o.w) ? words : words.reverse(), c.recent);
    }
    const VOW_KIN = ["Widow", "Bride", "Heir", "Orphan", "Kin", "Martyr"], VOW_TO = ["SwornTo", "WedTo", "HeirOf", "OathTo", "OwedTo", "BoundTo", "GivenTo", "KeeperOf"], VOW_OWE = ["Debt", "Tithe", "Oath", "Vow", "Bargain", "Penance"];
    const VOW_GODS = { fire: ["Ngamahu", "Solerai", "Xoph"], cold: ["Tul"], lightning: ["Valako", "Esh"], sea: ["Tasalio"], war: ["Tukohama"], nature: ["Tawhoa"], chaos: ["Chayula"] };
    // One word of the pick turned into who does it: Radiant Grief -> RadiantGriever
    const TRADES = Object.fromEntries("Grief:Griever|Sorrow:Mourner|Mourning:Mourner|Lament:Lamenter|Death:Reaper|Blood:Bleeder|Dream:Dreamer|Dreams:Dreamer|Song:Singer|Dance:Dancer|Hunt:Hunter|War:Warmonger|Oath:Oathkeeper|Vow:Vowkeeper|Ruin:Ruiner|Slaughter:Slaughterer|Murder:Murderer|Theft:Thief|Gambit:Gambler|Judgement:Judge|Doom:Doombringer|Treachery:Traitor|Betrayal:Betrayer|Harvest:Harvester|Torment:Tormentor|Conquest:Conqueror|Rebellion:Rebel|Devotion:Devotee|Defiance:Defier"
      .split("|").map(x => x.split(":")));
    /* Somebody, and what is between you: TheKingsBurntBride, SwornToMadoxsFlame, KindledByTheMists, TheKingsArsonist. The people are those the class
       really knows: friends get the oaths and the heirs, enemies do the harm. Without a class the pick stands alone, or owes its god: PyreWidow, NgamahusDebt. */
    function vowTale(c) {
      const e = c.e;
      if (!e || ["own", "meta", "build", "quote", "class", "league", "expansion"].includes(e.cat)) return null;
      const words = mixWords(e, c.game), o = mixNoun(e), a = activeOf(e), keep = MIX_KEEP.has(e.cat);
      const things = keep ? [] : words.n.filter(w => okWord(w) && !mixBad(w) && !THEMES.NAMES.has(w)), n = o && !o.name && (!things.length || (e.cat !== "ailment" && dice() < 0.55)) ? o.w : things.length ? pick(things) : null;
      const hurts = a && a.hurt && a.hurt.length ? a.hurt : e.themes.flatMap(t => HURTS[t.replace("#", "")] || []); let hurt = hurts.length ? pick(hurts) : null;
      if (/Grief/.test(e.full) && dice() < 0.35) hurt = "Griefed";
      const said = splitCamel(e.full).filter(w => w.length > 2), last = said[said.length - 1], trade = said.length === 2 && TRADES[last], does = trade ? [trade] : keep ? [] : words.who.filter(okWord), who = does.length ? pick(does) : null;
      const ways = [], say = (name, l, weight) => { if (name.length <= MAX_LEN) ways.push([name, l, weight]); };
      if (curClass) {
        // The ascendancy's patron, or somebody of the class: [as said, whose, source, friend, enemy]
        const p = curAsc && THEMES.patronOf(curAsc, c.game), titles = p ? p.titles.filter(okWord) : [], ties = THEMES.tiesOf(c.game, curClass), byTitle = titles.length && (!ties.length || dice() < 0.6);
        if (!byTitle && !ties.length) return null;
        const [w, k] = byTitle ? [pick(titles), ""] : pick(ties), from = byTitle ? capsuleSrc(c.eyes) : entryCalled(w) || tieSource(w), the = byTitle ? "The" : "", mine = ownerForm(w), them = [w, from];
        if (!from || from.id === e.id) return null;
        if (k !== "foe") {
          const rel = pick(VOW_KIN);
          if (hurt) say(the + mine + hurt + rel, [them, [hurt, e]], 2.5);
          if (n && !isPlural(n) && !/s$/.test(w)) say(mine + n + rel, [them, [n, e]], 1.5);
          if (n) { say(pick(VOW_TO) + the + mine + n, [them, [n, e]], 2.5); say(n + "OwedTo" + the + w, [[n, e], them], 1); }
          if (who) { say(the + mine + who, [them, [who, e]], 2); if (byTitle) say(who + "OfThe" + w, [[who, e], them], 1); }
        }
        if (hurt && (byTitle || k === "foe")) { say(hurt + "By" + the + w, [[hurt, e], them], 4); say(hurt + "In" + the + mine + "Name", [[hurt, e], them], byTitle ? 1.2 : 0); }
      } else {
        const rel = pick(VOW_KIN), gods = e.themes.flatMap(t => VOW_GODS[t] || []).filter(g => !byFull.has(g.toLowerCase()) || entryCalled(g));
        if (n && !isPlural(n)) { say(n + rel, [[n, e]], 3); say(rel + "OfThe" + n, [[n, e]], 1); }
        if (n) say(pick(["SwornTo", "WedTo", "OwedTo"]) + "The" + n, [[n, e]], 1);
        if (hurt) say(hurt + rel, [[hurt, e]], 2);
        if (o && o.name) say(ownerForm(o.w) + pick(VOW_KIN.concat(VOW_OWE)), [[o.w, e]], 3);
        if (gods.length) { const g = pick(gods); say(ownerForm(g) + pick(VOW_OWE), [[g, e, true]], 1.5); }
        if (trade && okWord(said[0])) say(said[0] + trade, [[said[0], e], [trade, e, true]], 1);
      }
      const open = ways.filter(w => w[2]);
      if (!open.length) return null;
      const [name, l] = pickWeighted(open, w => w[2]);
      return mixName("vow", name, l, c.recent);
    }
    /* ---------- whom the class knows, and the patron of an ascendancy ---------- */
    const TIE_TALES = {
      sister: ["SisterOf{n}", "{n}sSister", "Mourn{n}", "SorrySister{n}", "ForMySister{n}", "ACovenWith{n}", "{n}sCoven", "Avenge{n}"],
      kin: ["KinOf{n}", "{n}sKin", "{n}sHeir", "SwornTo{n}", "OathTo{n}", "ISpeakFor{n}", "{n}WatchesOverMe", "InTheNameOf{n}", "{n}sChampion", "BledBeside{n}"],
      foe: ["BaneOf{n}", "{n}sBane", "EndOf{n}", "NoMercyFor{n}", "{n}MustFall", "TheDay{n}Fell", "GraveFor{n}", "{n}sReckoning", "{n}sLastFoe", "VengeanceOn{n}", "{n}WillAnswer"]
    };
    function tieName(game, recent, pick0) {
      const ties = THEMES.tiesOf(game, curClass).filter(([n]) => !pick0 || pick0.name.replace(/^(?:Count|King|Captain|Viper|High Templar) /, "").split(/[ ,]/)[0] === n);
      if (!ties.length) return null;
      const [n, k] = pick(ties), name = pick(TIE_TALES[k]).replace("{n}", n).replace(/ss(?=[A-Z])/, "s"), e = pick0 || entryCalled(n) || tieSource(n);
      if (name.length > MAX_LEN || recent.has(name.toLowerCase())) return null;
      return { name, template: "told-tie", pattern: null, parts: [{ word: n, source: e ? { id: e.id, name: e.name, cat: e.cat } : null }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const FOR_PATRON = ["ClaimedBy", "ChosenBy", "MarkedBy", "GriefedBy", "SwornTo", "TributeTo", "PromisedTo", "BoundTo", "SpurnedBy", "LostTo", "WedTo", "OrphanOf", "WidowOf", "ExiledBy", "OwedTo", "GivenTo", "TakenBy"];
    const OF_PATRON = ["Debt", "Tribute", "Bargain", "Widow", "Oath", "Due", "Favour", "Last", "Own", "Orphan", "Bride", "Penance", "Heir", "Kin", "Thrall"];
    const IMAGE_KIN = ["Widow", "Kin", "Debt", "Oath", "Vow", "Bride", "Orphan", "Heir", "Tithe", "Martyr", "Keeper", "Child", "Pact", "Penance", "Lament", "Dirge", "Requiem", "Sworn", "Born", "Bound", "Crowned", "Fed", "Wed"].map(x => x);
    const IMAGE_OF = ["Last", "Final", "First", "Lost"], IMAGE_TALE = ["TheLast{a}", "NoMoreThan{a}", "Beneath{a}And{b}", "{a}And{b}", "{a}WithoutEnd", "OnlyThe{a}Knows", "The{a}Remembers", "AfterThe{a}", "{a}TakesAll", "WhatThe{a}Took", "WhatThe{a}Left", "TheThird{a}", "BeforeThe{a}"];
    // The ascendancy's patron: ChosenByTheKing, or something they said
    function patronTale(game, recent, asc) {
      const here = e => (e.game === "b" || e.game === game) && !recent.has(e.full.toLowerCase()), src = e => (e ? { id: e.id, name: e.name, cat: e.cat } : null);
      const p = asc && THEMES.patronOf(asc, game);
      if (!p) return null;
      const cls = entries.find(e => e.cat === "class" && !e.isBaseClass && e.name.toLowerCase() === asc.toLowerCase()), x = dice();
      // a patron before the class's own barks: they are many, and everyone of that class has them
      if (x < 0.3) { const s = pick(p.speakers.filter(s => (bySpeaker.get(s) || []).some(here))) ; return s ? lineTale(game, recent, bySpeaker.get(s), [...p.images, ...p.titles].filter(w => okWord(w) && w.length < 11).map(w => ({ w, name: THEMES.NAMES.has(w), src: entryCalled(w) || cls }))) : null; }
      const lore = [...THEMES.ascLore(game, asc).names].filter(w => THEMES.NAMES.has(w)), god = lore.length && dice() < 0.45 ? pick(lore) : null;
      const image = x > 0.62, t = image ? pick(p.images) : god || pick(p.titles), the = !image && (!god || goesBy(god)) ? "The" : "", s = t + (/s$/.test(t) ? "" : "s"), from = w => entryCalled(w) || cls, src2 = from(t), others = p.images.filter(w => w !== t && !sameSaid(w, t)), two = image && others.length ? pick(others) : null, tale = pick(IMAGE_TALE.filter(f => two || !f.includes("{b}")));      // a second picture of theirs, not the same word every time: BeneathPenitenceAndVerdict
      const name = image ? (dice() < 0.5 ? t + pick(IMAGE_KIN) : god ? pick(IMAGE_OF) + t + "Of" + god : tale.replace("{a}", t).replace("{b}", two))
        : !(the && /s$/.test(t)) && dice() < 0.45 ? the + s + pick(OF_PATRON) : pick(FOR_PATRON) + the + t;
      if (name.length > MAX_LEN || recent.has(name.toLowerCase()) || !valid(name, [{ w: t, pos: "n", src: src2 }], {})) return null;
      return { name, template: image ? "told-image" : "told-patron", pattern: null, parts: [{ word: t, source: src(src2) }, ...[two, god].filter(w => w && w !== t && splitCamel(name.replace(t, " ")).join("").includes(w)).map(w => ({ word: w, source: src(from(w)) }))], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    /* ---------- divination cards and lore, and relatives ---------- */
    function itemTale(game, recent, e) {
      const cards = game === "1" && e.game !== "2" ? cardTies.get(e.name.toLowerCase()) || [] : [], lore = curTone === "silly" ? [] : loreOf(e);
      if (!cards.length && !lore.length) return null;
      const t = pick(cards.length && lore.length ? (dice() < 0.6 ? cards : lore) : cards.length ? cards : lore);
      let tales;
      if (t.P) tales = [`${t.I}Remembers${t.P}`, `${t.P}SpokeOf${t.I}`, `${t.I}And${t.P}`, `${t.P}Knew${t.I}`];
      else {
        const { C, the, n } = t, plural = /[^su]s$/.test(C), v = w => (plural ? w : w + "s"), R = t.R.includes(C) ? "" : t.R, one = !plural && !/^(?:No|One|An?|The|Last)(?=[A-Z])/.test(C), many = t.one && n > 2 && n < 13;
        tales = curTone === "epic" ? (R ? [`${the}${C}Promised${R}`, `${R}From${the}${C}`, `${the}${C}${v("Bring")}${R}`, `${R}Awaits${the}${C}`] : [])
          : [...(R ? [`${C}For${R}`, `${C}Became${R}`, `${C}${v("Owe")}Me${R}`] : []), `WaitingOn${the}${C}`, ...(n > 1 && one ? [`One${C}Short`] : []), ...(many ? [`${COUNT_WORDS[n - 1]}${C}sOneToGo`, `${COUNT_WORDS[n]}${C}sLater`] : [])];
        if (curTone === "silly") tales.push(`Vendored${the}${C}`, `SoldMy${C}`, `${C}DidntDrop`, many ? `Still${COUNT_WORDS[n - 1]}${C}sShort` : `No${C}ForMe`);
      }
      const word = t.P && !tales[0].includes(joined(e.name)) ? t.P : joined(e.name), ok = tales.filter(x => x.length <= MAX_LEN && x.includes(word) && !recent.has(x.toLowerCase()));
      if (!ok.length || dice() * 10 > ok.length * (cards.length + lore.length)) return null;       // Kitava has one such item, and two names from it
      const name = pick(ok);
      return { name, template: "told-item", pattern: null, parts: [{ word, source: { id: e.id, name: e.name, cat: e.cat } }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const KIN_NAMES = ["{s}And{a}", "KinOf{s}And{a}", "{a}HeirOf{s}", "{a}Remembers{s}", "{s}Before{a}", "{a}After{s}", "Neither{s}Nor{a}", "{a}KinTo{s}", "Between{s}And{a}", "{a}Outlived{s}", "{s}Taught{a}"];
    const KIN_JOKES = ["{s}IsJust{a}", "{s}IsFake{a}", "{a}IsBetter{s}", "{s}WithExtra{a}", "{a}OrFake{s}", "{a}LostTo{s}", "{s}BeatMy{a}", "{s}EnviesMy{a}", "{a}Dumped{s}"];
    function kinTale(game, recent, e) {
      if (["own", "meta", "build", "quote", "mtx", "class", "league", "expansion"].includes(e.cat)) return null;
      const near = nextTo.get(game + "|" + e.name) || [];
      if (near.length && dice() < 0.7) {      // the passive next to it on the tree
        const n = pick(near), x = entries.find(y => (y.cat === "notable" || y.cat === "keystone") && y.name === n && (y.game === "b" || y.game === game)), s = x && thingWord(x), a = thingWord(e);
        return s && a && !KIN_DULL(s) ? joinTwo(ofWhat(pick(curTone === "silly" ? KIN_JOKES : KIN_NAMES), "s", s, THEMES.NAMES.has(s)), "s", s, x, "a", a, e, recent, "told-kin") : null;
      }
      const a = shortWord(e, true), list = a ? siblings(e, game) : [];
      if (!list.length) return null;
      const x = pick(list), s = shortWord(x);
      if (!s || s.toLowerCase() === a.toLowerCase()) return null;
      return joinTwo(ofWhat(pick(curTone === "silly" ? KIN_JOKES : KIN_NAMES), "s", s, THEMES.NAMES.has(s)), "s", s, x, "a", a, e, recent, "told-kin");
    }
