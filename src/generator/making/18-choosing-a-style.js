    /* What kind of name it is gets settled first, once for each name: every group has its share of all names, and nothing in one group can take from another.
       A new style or pattern therefore only makes the others of its own group rarer. The shares of a column are 100 together: "node tests/run.mjs groups" shows what comes out and fails when one drifts */
    const GROUPS = {
      //            with one pick:             two or    no picks:                       two or more,
      //            ascendancy  class  neither  more     ascendancy  class  neither   and a class
      tied:     [  34,  34,  34,  28,   0,   0,   4,    28],     // TangmazuRush, KitavaAfterUtula: told by what the graph ties it to (byItsKin). More or less by what it is: TIED_LEAN
      ties:     [   8,   6,  11,   9,   4,   4,   0,     6],     // SirusGuardsTheCrown, TheKingsBurntBride: whom and what the game ties it to
      lines:    [   9,  12,  23,  18,  29,  26,  27,    14],     // HeSeemsSoGentle, FallBeforeKaom: what somebody said, as it was or with your word in it
      pick:     [  24,  23,   5,  12,  13,  13,   3,    10],     // TheMistsFearedFlame, CrimsonTusk: what the pick is, does and is made of
      run:      [  11,  12,  14,   7,  24,  23,  19,     7],     // Dreadfrost, Skelferno: two words run together
      ear:      [   3,   5,   3,   4,   7,   7,   7,     4],     // KaomsKeenKnife, KingOfKings: made for the ear
      talk:     [   5,   2,   5,   0,   5,   5,   6,     0],     // LabRush, DelveFarmer: how players talk
      mix:      [   1,   1,   1,  18,   0,   0,   0,    28],     // SapphireHeartOfTukohama: two picks or more in one name
      patterns: [   5,   5,   4,   4,  18,  22,  34,     3],     // AllegedlyTanky, WakeNotKitava: the TEMPLATES of 03-patterns.js, the jokes among them
    };
    // How a tone, or a meme, leans on a whole group: Epic has little to say in the way players talk, Silly is there for the jokes, and a meme has patterns of its own.
    // sillyPick is Silly with one pick. With two or more it doesn't lean: those need the names that hold them all
    const GROUP_LEAN = { epic: { talk: 0.15, run: 0.8 }, mixed: { talk: 1.3 }, silly: { talk: 3.5, patterns: 3.5, tied: 0.65 }, sillyPick: { talk: 5, patterns: 7, tied: 0.55 }, meta: { patterns: 3.5, talk: 0.3 } };
    /* The styles of each group, weighed against each other only. The columns are those of GROUPS */
    const SHARES = {
      ties: {
        ties:       [  15,    14,    26,      0,       0,       0,     0,     0],     // AnglerWithoutBait: the pick by what it is tied to, without its name
        company:    [   9,     9,    28,     10,       0,       0,     0,    10],     // SirusGuardsTheCrown: the pick and what the game ties it to
        vow:        [  16,    16,    14,      0,       0,       0,     0,     0],     // TheKingsBurntBride, KindledByTheMists: somebody, and what is between you
        tie:        [ 1.5,   1.5,   1.5,      0,       2,     2.1,     0,     0],     // who the class knows
        patron:     [   0,     0,     0,      0,     7.1,     3.1,     0,     0],     // the ascendancy's patron, and what they say
        story:      [ 1.5,   1.5,   1.5,      0,     0.5,     0.6,   0.8,     0],     // what happened to it
        classStory: [   0,     0,     0,      0,     2.6,     2.7,     0,     0],     // RenlysFoundling: the class's own story
        item:       [   2,     2,   2.5,      0,       0,       0,     0,     0],     // divination cards and lore ties
        kin:        [ 1.5,   1.5,   1.5,      0,       0,       0,     0,     0],     // its relatives
        tied:       [   0,     0,     0,     40,       0,       0,     0,    40],     // KaomLostTheFrozenHeart: two picks the game ties together
        heir:       [   0,     0,     0,      6,       0,       0,     0,     6],     // KaomsAegis: a relative owns the other
      },
      lines: {
        said:       [  22,    22,   110,     45,      22,      22,    28,    45],     // HeSeemsSoGentle, UnforgivingPier: what somebody says, as it is or with room for the pick
        voice:      [  25,    29,    29,     24,      21,      23,    15,    24],     // FallBeforeKaom: a real line with a word of yours in it
        reuse:      [   4,     4,    12,     12,       8,       8,    10,    12],     // YourFogRunsOut, KingInTheFlames: the shape of any line or name, with words of the pick
        react:      [   2,     2,     3,      0,     2.9,       3,     0,     0],     // what PoE2's classes say about someone
        state:      [   3,     3,     6,      0,       0,       0,     0,     0],     // EntertainedLycia, DominusCantHideFromMe: a word from the middle of a line or the rest of one, with the pick
        flavour:    [   4,     4,     5,      0,       0,       0,     0,     0],     // its own flavour text
        line:       [ 0.5,   0.5,   0.5,      2,       0,       0,     0,     2],     // a line that shares a theme
        lines:      [   0,     0,     0,      7,       0,       0,     0,     7],     // DrownInASeaOfEmbers: a real line with two of yours in it
        remix:      [   3,     3,     4,    7.2,     7.7,     8.1,  10.3,   7.2],     // KingInTheAshes: a real name with a word changed
      },
      pick: {
        capsule:    [  31,    25,     7,      6,      28,      25,     9,     6],     // TheMistsFearedFlame: the pick as the class, ascendancy or game sees it
        fuse:       [  33,    36,     0,     26,       0,       0,     0,    26],     // CrimsonTusk: a word of the capsule and one of the pick
        mood:       [  20,    14,    22,      0,       0,       0,     0,     0],     // DrunkenElixir: what the pick is about, without its name
        mod:        [   3,     3,     4,      0,     0.3,     0.4,   0.5,     0],     // what a unique's mods do
        active:     [   2,   2.5,   2.5,      0,       0,       0,     0,     0],     // TheFlameSeared: fire does things
        broad:      [   2,     2,     3,      0,       0,       0,     0,     0],     // foils and lines for Fire, Life, Greed
        trait:      [   2,     2,   2.5,      0,       0,       0,     0,     0],     // what its stats give
        base:       [ 2.5,   2.5,     3,      0,     5.1,     5.4,     0,     0],     // what it is made on, and the class's gear
        branch:     [ 0.5,   0.5,   0.5,      0,       0,       0,     0,     0],     // Strength, Dexterity, Intelligence
        gear:       [ 0.7,   0.7,     0,      0,       0,       0,     0,     0],     // the pick with the class's gear
      },
      run: {
        fore:       [  44,    44,    62,      0,      20,      20,    24,     0],     // Dreadfrost: a front piece and a word of the pick
        melt:       [  36,    36,    46,     24,      15,      15,    18,    24],     // Skelferno: two words run into one
        clip:       [  12,    12,    16,      0,       0,       0,     0,     0],     // RiteResto, Restorite: a pick by the short form players use
      },
      ear: {
        letter:     [   6,     6,     7,      7,       5,       5,     5,     7],     // KaomsKeenKnife: every word with the same first letter
        sound:      [   8,     8,     9,      8,       6,       6,     7,     8],     // KingOfKings, BoneThrone, BurnBreakBleed: made for the ear
      },
      talk: {
        rush:       [   7,     7,     8,      0,       4,       4,     5,     0],     // ExarchRush, LabRush, ActSixRush, MavenAnyPercent: straight there, or against the clock
        farm:       [   6,     6,     7,      0,       2,       2,     3,     0],     // DelveFarmer, FarmerKitava
        loot:       [   5,     5,     6,      0,       2,       2,     3,     0],     // DelvingForFossils, GrindingForDivs, BreachedWhale
        goal:       [   7,     7,     7,      0,     2.5,     2.5,     4,     0],     // MirrorGoals, AboutToHit, GodTierDrops
        quest:      [   4,     0,     5,      0,     2.5,     2.5,     4,     0],     // NoLoveForOldDivs, DearKitava, AnEndToMercy: the shape of a quest's name, about something else
      },
      mix: {
        image:      [   0,     0,     0,     16,       0,       0,     0,    16],     // SapphireHeartOfTukohama: a word for each of three (or two and the capsule)
        shared:     [   0,     0,     0,     15,       0,       0,     0,     15],     // BloodRageVortex: two picks with a word in common
        knit:       [   0,     0,     0,     10,       0,       0,     0,    10],     // KingsRubyTuskOfKaom, BoneBloodAndAsh: every pick has its part in the sentence
        deed:       [   0,     0,     0,     12,       0,       0,     0,    12],     // KitavaTorchedIce: one pick is the verb
        swap:       [   0,     0,     0,      6,       0,       0,     0,     6],     // BlackheartVortex: a relative for one of them
        meet:       [   0,     0,     0,      7,       0,       0,     0,     7],     // RitualTuskOfRaven: the idea they share
        maker:      [   0,     0,     0,      7,       0,       0,     0,     7],     // StarWrecker: the trade of the other
        bond:       [   0,     0,     0,     14,       0,       0,     0,    14],     // PalTheRubyOracle: somebody, what they wear and what they are
        stack:      [   3,     3,     4,      8,       0,       0,     0,     8],     // SilverFeralBismuthPal: a pick's own words, two or three deep
        combo:      [   5,     5,     0,     25,       0,       0,     0,    25],     // GiantsTraveller: two picks in one name
      }
    };
    /* Length. Mixed takes the shares as they are, which makes about half the names one or two words. Short is mostly blends, front pieces and the short forms
       players use, Long has none of those. What still comes out at the wrong length is rolled again */
    const SIZE_SHARES = { short: { fore: 2, melt: 3.5, clip: 3, patterns: 0.4 }, long: { fore: 0, melt: 0, clip: 0 } };
    const SHORT_CLIP = 12;      // RiteResto with nothing picked, from any name that has a short form. Less with a class that has few of them
    const RUN_TOGETHER = /^(?:blend|fore|clip|fused|combo-fused)$/;
    function sizeFits(r, opts) {
      const size = opts && opts.size, n = splitCamel(r.name).length, long = r.name.length;
      if (size === "long") return n > 2 && long > 13 && !RUN_TOGETHER.test(r.template);
      if (size !== "short") return true;
      const held = (opts.locks || []).map(l => l.w), kept = [...held, ...ownsOf(opts.chips).map(e => e.name).filter(w => !held.some(h => h.includes(w)))], picks = (opts.chips || []).length;
      if (kept.length) return n <= kept.reduce((k, w) => k + splitCamel(w).length, 0) + 1 && long <= kept.join("").length + 8;      // your words, and one more
      const words = picks > 2 ? 3 : 2;
      return n <= words && long <= (picks > 2 ? 19 : picks > 1 ? 16 : 13) || n === words + 1 && long < 11;      // OathOfFire is short too
    }
    const LINELESS = new Set(["own", "meta", "build", "quote", "class", "league", "expansion", "god", "boss"]);
    // How each style is made. c: { game, recent, picks (or null), e (the only pick), asc (main ascendancy), eyes, tone }. tune: more or less often for some picks and tones
    const loud = c => (c.tone === "silly" ? 0 : 1);       // too serious for Silly
    const fewer = c => (c.e && ["boss", "god", "place", "league"].includes(c.e.cat) ? 0.75 : 1);      // room for what they say and what they are
    const STYLES = {
      fuse: { tries: 12, tune: c => (c.picks && c.picks.length > 1 && c.picks.some(e => e.cat === "quote") ? 0.4 : 1) * (curClass && c.picks && c.picks.length > 1 && !PLAIN(c.picks) ? 0.4 : 1), make: c => fuseTale(c.game, c.recent, c.picks, c.eyes) },
      capsule: { tries: 4, tune: c => (c.tone === "epic" && c.picks ? (curClass ? 0.95 : 1.3) : 1) * (c.e && ({ meta: 0.45, quote: 0.45, mtx: 0.6 })[c.e.cat] || 1), make: c => { const typed = c.picks ? c.picks.filter(e => e.cat === "own") : []; return typed.length > 1 ? null : ascTale(c.game, c.recent, typed.length ? typed : c.picks, c.eyes); } },
      said: { tries: 16, extra: true, tune: c => saidRich(c) * (curClass && c.e && ["boss", "god", "writing", "concept"].includes(c.e.cat) ? 0.4 : 1), make: saidTale },      // with a class chosen, the class is to be seen too
      ties: { tries: 6, extra: true, tune: c => tieRich(c.e, c.game) * (c.e && ["boss", "god"].includes(c.e.cat) ? 2 : 1), make: tieTale },      // people are named often enough
      company: { tries: 8, make: companyTale },
      voice: { tries: 14, make: voiceTale },
      reuse: { tries: 4, tune: c => (c.picks && c.picks.length > 1 && c.picks.some(e => e.cat === "quote") ? 5 : 1) * (curClass && c.picks && c.picks.length > 1 && !PLAIN(c.picks) ? 4 : 1), make: c => (c.picks && c.picks.length > 1 ? togetherTale(c) : reuseTale(c)) },
      remix: { tune: c => (c.tone === "silly" ? 0.25 : c.tone === "epic" ? 0.5 : 1), make: c => c.remix() },
      mood: { tune: c => (c.e && MOOD_MUCH[c.e.cat]) || 1, make: c => (c.e ? dice() < 0.35 && folkTale(c.game, c.recent, c.e) || dice() < 0.3 && echoTale(c.game, c.recent, c.e) || moodTale(c.game, c.recent, c.e) : null) },
      mod: { make: c => { const e = c.e || pick(modItems()); return e && modTale(c.game, c.recent, e); } },
      state: { tries: 3, make: c => { const w = c.e && c.e.cat !== "quote" && c.e.cat !== "own" && mixNoun(c.e); return w ? (dice() < (curClass ? 0.2 : 0.33) ? restTale : stateTale)(c, { w: w.w, name: w.name || THEMES.NAMES.has(w.w), src: c.e }) : null; } },
      react: { make: c => reactTale(c.game, c.recent, c.e) },
      active: { tune: c => (activeOf(c.e) ? 2.7 : 1), make: c => activeTale(c.game, c.recent, c.e, c.asc || "game " + c.game) },
      broad: { make: c => broadTale(c.game, c.recent, c.e) },
      item: { make: c => itemTale(c.game, c.recent, c.e) },
      trait: { make: c => traitTale(c.game, c.recent, c.e) },
      base: { make: c => { const e = c.e || classEntry(curAsc || curClass, c.game); return e && baseTale(c.game, c.recent, e, c.asc || curClass); } },
      kin: { tune: c => (nextTo.has(c.game + "|" + c.e.name) ? 2.1 : 1), make: c => kinTale(c.game, c.recent, c.e) },
      branch: { make: c => branchTale(c.game, c.recent, c.e, c.asc) },
      gear: { make: c => gearTale(c.game, c.recent, c.e, c.asc || curClass) },
      letter: { tries: 2, tune: c => (c.picks && c.picks.length > 2 ? 2 : 1), make: letterTale },
      sound: { tries: 5, make: soundTale },
      fore: { tries: 10, make: foreTale },
      melt: { tries: 8, make: meltTale },
      clip: { tries: 3, make: clipTale },
      rush: { tries: 3, tune: c => (c.e && (c.e.cat === "unique" || c.e.cat === "skill") ? 0.35 : fewer(c)), make: rushTale },
      farm: { tries: 3, tune: c => (c.e && ["unique", "card", "currency"].includes(c.e.cat) ? 0.4 : fewer(c)), make: farmTale },
      loot: { tries: 3, tune: c => (c.e && ["unique", "card", "currency"].includes(c.e.cat) ? 0.5 : fewer(c)), make: lootTale },
      goal: { tries: 3, tune: c => fewer(c), make: goalTale },
      quest: { tries: 5, tune: c => (c.e && c.e.cat === "quest" ? 3 : 1), make: questTale },
      vow: { tries: 6, tune: c => (c.tone === "silly" ? 0.3 : c.tone === "epic" ? 1.3 : 1), make: vowTale },
      flavour: { tries: 3, tune: c => (tauntsFor(c.e, c.game) ? (voicesOf.has(c.e.name.toLowerCase()) ? (curClass ? 5.5 : 11) : tauntsFor(c.e, c.game).length < 9 ? 6 : 2.5) : loud(c)), make: c => tauntTale(c) || (loud(c) ? flavourTale(c.game, c.recent, c.e) : null) },
      story: { tune: loud, make: c => storyName(c.game, c.recent, c.e) },
      classStory: { tune: loud, make: c => { const e = classEntry(curClass, c.game); return e && storyName(c.game, c.recent, e); } },
      tie: { tune: c => (c.e && !["boss", "god"].includes(c.e.cat) ? 0 : loud(c) * (c.tone === "epic" && !c.e ? 1.5 : 1)), make: c => tieName(c.game, c.recent, c.e) },
      patron: { tune: c => loud(c) * (c.tone === "epic" ? 1.67 : 1), make: c => patronTale(c.game, c.recent, c.asc) },
      line: { tries: 4, tune: c => (c.e && c.e.cat === "quote" ? (curClass ? 42 : 75) : c.picks.some(e => LINELESS.has(e.cat)) ? 0 : loud(c) * (c.tone === "epic" ? 2 : 1)), make: c => c.e && c.e.cat === "quote" ? pickedLine(c) : (p => lineTale(c.game, c.recent, [...new Set(p.themes.flatMap(t => byTheme.get(t) || []))], wordsFor(p, c.game)))(pick(c.picks)) },
      image: { tries: 14, tune: c => (c.picks.length > 2 ? 5 : 1), make: mixTale("image") },
      tied: { tries: 5, tune: c => (c.picks.length > 2 ? 3 : 1), make: tiedTale },
      shared: { tries: 4, tune: c => (c.picks.length > 2 ? 3 : 1), make: sharedTale },
      lines: { tries: 14, tune: c => (c.picks.length > 2 ? 3 : 1), make: twoGaps },
      knit: { tries: 2, tune: c => (c.picks.length > 2 ? (curClass ? 14 : 9) : curClass ? 1 : 0.6), make: knitTale },
      deed: { tries: 10, tune: c => (c.picks.length > 2 ? 4 : 1), make: mixTale("deed") },
      swap: { tries: 6, make: mixTale("swap") },
      heir: { tries: 6, tune: c => (c.picks.length > 2 ? 2 : 1), make: mixTale("heir") },
      meet: { tries: 8, tune: c => (c.picks.length > 2 ? 4 : 1), make: mixTale("meet") },
      maker: { tries: 4, make: mixTale("maker") },
      bond: { tries: 8, tune: c => (c.picks.length > 2 ? 1.5 : 1), make: mixTale("bond") },
      stack: { tries: 8, tune: c => (c.picks && c.picks.length > 2 ? 0.6 : 1), make: stackTale },
      combo: { tune: c => (c.picks.length > 1 || c.tone === "silly" ? 1 : 0.2), make: c => c.combo() }
    };
    let groupTurn = null;      // settled for one name while it is made: { tied, name: the group, out: those with nothing to say }
    const toneLean = (tone, g, picks) => (tone === "silly" && picks > 1 ? 1 : (GROUP_LEAN[tone === "silly" && picks ? "sillyPick" : tone] || {})[g] || 1);
    const columnOf = picks => (!picks ? (curAsc ? 4 : curClass ? 5 : 6) : picks > 1 ? (curClass ? 7 : 3) : curAsc ? 0 : curClass ? 1 : 2);
    // Draws a group by its share, then a style of that group. A style with nothing to say leaves its share to the others of the group, a group with nothing to say to the other groups. null: use a pattern
    function styledName(c, accept, only) {
      const col = columnOf(c.picks ? c.picks.length : 0), sized = SIZE_SHARES[curSize] || {}, size = id => (id in sized ? sized[id] : 1), turn = groupTurn || { out: new Set() };
      const share = (g, id) => (id === "clip" && curSize === "short" && !c.picks ? Math.min(SHORT_CLIP, clippable(c.game).length / 4) : SHARES[g][id][col]) * size(id);
      const lean = g => toneLean(c.tone, g, c.picks ? c.picks.length : 0) * (c.e && c.e.cat === "meta" && GROUP_LEAN.meta[g] || 1);
      let rest = only ? 90 : GROUPS.patterns[col] * size("patterns") * lean("patterns");
      const groups = new Map();
      for (const g of Object.keys(SHARES)) {
        const ids = Object.keys(SHARES[g]).filter(id => share(g, id) && (!only || only.includes(id))), all = ids.reduce((n, id) => n + SHARES[g][id][col], 0), part = only || !all ? 1 : GROUPS[g][col] / all * lean(g);
        const l = ids.map(id => { const full = share(g, id) * part, w = full * (STYLES[id].tune ? STYLES[id].tune(c) : 1); if (!STYLES[id].extra) rest += Math.max(0, full - w) / 2; return { id, s: STYLES[id], w }; }).filter(x => x.w > 0);      // what a tone turns down goes to the patterns. An extra is for picks that have it: the others are as they were
        if (l.length && !turn.out.has(g)) groups.set(g, { l, w: l.reduce((n, x) => n + x.w, 0) });
      }
      for (;;) {
        let g = turn.name;
        if (g !== "patterns" && !groups.has(g)) g = pickWeighted(["patterns", ...groups.keys()], k => (k === "patterns" ? rest : groups.get(k).w));
        if (!only) turn.name = g;
        note("group", g);
        if (g === "patterns") return null;
        const { l } = groups.get(g);
        while (l.length) {
          const x = pickWeighted(l, x => x.w); l.splice(l.indexOf(x), 1);
          for (let k = 0; k < (x.s.tries || 1); k++) { const t = x.s.make(c); if (t) note("style", x.id, t.name); if (t && accept(t)) return { ...t, group: g }; }
          note("nothing", x.id);
        }
        groups.delete(g); turn.out.add(g); turn.name = null;
      }
    }
    /* Epic's sense of taste. Several names are rolled and the one with the most to it is kept: words with a mood, words that belong together,
       somebody's oath or widow. Stats, workshop words and two things merely set side by side count against it. */
    const MOODY = new Set([...OF_HOLDERS, ...OF_HELD, ...Object.values(THEMES.WORDS).flat().map(w => w.toLowerCase())]);
    const STATS = /(Strength|Dexterity|Intelligence|Armour|Evasi(?:on|ve)|EnergyShield|Accuracy|Resist|Buckler|Quarterstaff|Crossbow|Sceptre|Quiver|Attunement|Critical|Damage|Crafting|Projectile|Attack|Mechanical|Duration|Effect|Finger|Requirement)/;
    const WORKSHOP = /(?:Leather|Visor|Grip|Strap|Retort|Phylacter(?:y|ies)|Arrow|Salvo|Detonating|Brim(?![a-z])|Buckle(?!r)|Helix)/, SET_VERB = /[a-z](?:Feared|Kept|Sent|Demanded|Answered|Outlived|Knew|Forgot|Woke)(?=[A-Z])/;
    const FLAT = /^(pair-form|combo-(?:and|or|for|over|join|join-tail|poss-tail|fused)|compare|mod-cls|between-word)$/;
    const KINSHIP = new RegExp("(?:" + RELATIONS.join("|") + ")s?$"), CLUMSY = /(?:tion|sion|ment|ness|ency|ance|ility|ator|ical|ated|ised|ized|izer|ular|ative)s?$/;
    const NONE = new Set(), capsuleSets = new Map();
    function capsuleSet(opts) {
      const game = opts.game === "2" ? "2" : "1", who = opts.asc || (opts.cls && opts.cls !== "any" ? opts.cls : "game " + game), key = game + who;
      if (!capsuleSets.has(key)) {
        const p = THEMES.patronOf(who, game) || { titles: [], images: [] }, w = capsuleWords(who, game);
        capsuleSets.set(key, new Set([...p.titles, ...p.images, ...w.a, ...w.n].map(x => x.toLowerCase())));
      }
      return capsuleSets.get(key);
    }
    function taste(r, opts) {
      const mine = (opts.chips || []).map(id => byId.get(id)).filter(Boolean), wanted = w => mine.some(e => e.full.includes(w));
      let s = /^told-(?:remade|picked)$/.test(r.template) && r.tells ? 1 : 0, mood = 0;      // the pick, in its own words
      const seen = mine.length === 1 ? capsuleSet(opts) : NONE;      // a capsule's own words count as much as any moody word, or the bloody classes would win every time
      const called = mine.length && opts.cls && opts.cls !== "any" ? new Set([opts.cls, ...String(opts.asc || "").toLowerCase().split(/[\s-]+/)]) : NONE;      // the class by name is as good as any moody word
      if (mine.length === 1) for (const p of phraseOf(mine[0])) if (r.name.toLowerCase().includes(bareStem(p.w))) s += Math.min(1.6, Math.log2(owed(mine[0], p.w)));      // its words by turns
      const st = STATS.exec(r.name);
      if (st && !wanted(st[1])) s -= 4;
      if (FLAT.test(r.template)) s -= 1.6;
      const ws = splitCamel(r.name);
      ws.forEach((w, i) => {
        const l = w.toLowerCase();
        if (MOODY.has(l) || MOODY.has(l.replace(/s$/, "")) || seen.has(l) || called.has(l)) mood += wanted(w) ? 0.3 : 0.9;
        if (w.length > 8 && CLUMSY.test(w) && !wanted(w) && !called.has(l)) s -= 1.4;
        // EvasionOfGiant: a plain thing after Of wants its The
        if (ws[i - 1] === "Of" && i === ws.length - 1 && vaalKind(ws, i) === "n" && !isPlural(w) && !UNCOUNTED.test(w) && !OF_HELD.has(l) && !theSpots.has(l)) s -= 2;
      });
      s += Math.min(mood, 1.8);
      if (opts.tone === "epic") {      // one clear picture: not three things in a row, not a workshop part, not one more X Feared Y
        const whole = ws.filter(w => w.length > 2 && !/^(?:The|And|For|With|From|Under|Before|After|Beneath|Between|Beyond|Without|Against|Into|Upon)$/.test(w));
        if (mine.length < 2 && whole.length > 2 && r.template !== "mix-vow" && !/^mix-(?:letter|echo|mirror|vowel|beat|initials)$/.test(r.template) && !(r.tells && /^told-(?:remade|picked|line|said)$/.test(r.template)) && r.template !== "told-voice" && r.template !== "told-open") s -= 0.8;
        if (WORKSHOP.test(r.name) && !wanted((WORKSHOP.exec(r.name) || [])[0])) s -= 1;
        if (SET_VERB.test(r.name)) s -= 0.5;
      }
      if (KINSHIP.test(r.name) && ws.length > 1) s += mine.length ? 0 : 0.35;
      if (mine.length && /OfThe[A-Z]/.test(r.name)) s -= 0.7;      // the shape a pick falls into most easily
      if (/^(told-patron|told-image|tale|saga|book|grand|fate|without|quote$|quote-twist|remix)/.test(r.template)) s += mine.length && r.template === "remix" ? 0 : mine.length ? 0.4 : 0.8;
      if (mine.length > 1) s += 0.7 * (new Set(r.parts.map(p => p.source && p.source.id).filter(id => mine.some(e => e.id === id))).size - 1);      // the more of the picks are in it the better
      const themes = r.parts.map(p => p.source && byId.get(p.source.id)).filter(Boolean).map(e => e.themes);
      if (themes.length > 1 && themes[0].some(t => themes[1].includes(t))) s += 0.7;
      return s;
    }
