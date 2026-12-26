    /* Two picks or more in one name: SapphireHeartOfTukohama, KitavaTorchedIce, SilverFeralBismuthPal. All of the group is in this file: how often each style comes up (JOINED, at the end) and how each is made.
       What a pick has to offer comes from 12-mixing-picks.js and knitParts in 13-sentences.js, what things do from data/deeds.txt */
    /* Names with room for every pick, from what the picks are to each other. Each word is one pick's: its own name, a word around it, or a relative.
       image: SapphireHeartOfTukohama. deed: KitavaTorchedIce. swap: BurningVortexOfBlackheart. heir: KaomsAegis. meet: RitualTuskOfRaven. maker: StarWrecker */
    // "The" for a thing after a deed: BrokeTheStar, but TorchedIce, ForgedToughness and TrappedPal
    const NOT_ONE = /(?:ity|ness|[ae]nce|[ae]?ncy|cy|ism|dom|ship|hood|fluid|hide|estry)$/, theOne = (w, name) => (NOT_ONE.test(w) ? "" : mixOf(w, name).slice(2, -w.length));
    // "A" or "An" for a thing there can be one of, "" when that is not sure
    const ONE_OF_MANY = wordsThatAre("one of many"), LIKE_AN_IDEA = /(?:ion|ity|ness|[ae]nce|[ae]?ncy|cy|ism|ery|ure|dom|ship|hood|fluid|proof|hide|bane)$/, NO_ONE_OF = { test: w => LIKE_AN_IDEA.test(w) && !ONE_OF_MANY(w) }, oneOf = w => ((known(w) || ONE_OF_MANY(w)) && !isPlural(w) && !MASS(w) && !UNCOUNTED(w) && !OF_HELD.has(w.toLowerCase()) && !THEMES.NAMES.has(w) && !NO_THING(w) && !isAdjective(w) && !NO_ONE_OF.test(w) ? (vowelSound(w) ? "An" : "A") : "");
    // A silly name needn't be formal: DoedreButMostlyCurse, TooMuchMachineForGold, TrialmasterButMostlyKeys
    const loosely = () => curTone === "silly" && dice() < 0.5;
    const NO_DOER = wordsThatAre("does no deeds");
    const FOE_DEEDS = ["Defied", "Outlived", "Swallowed", "Tamed", "Doused", "Feared"];      // for two that are at odds
    const MIX = {
      // The quality of one, the thing of another, and the third it belongs to. With two picks the capsule gives the quality
      image(c) {
        let [x, y, z] = shuffled(c.picks);
        if (z && !MIX_KEEP.has(y.cat) && (MIX_KEEP.has(z.cat) || !mixWords(z, c.game).a.length)) [y, z] = [z, y];      // the one with describing words describes
        const o = mixNoun(x);
        if (!o) return null;
        if (!z && !c.capsule) return null;
        const side = z ? null : classSide(c.eyes, c.game), looks = z ? (MIX_KEEP.has(z.cat) ? [] : mixWords(z, c.game).a) : side.a.filter(okWord), t = y ? mixThing(y, c.game, 0.6) : null;
        if (!t || (t.name && y.cat !== "unique")) return null;
        if (z && (!looks.length || dice() < 0.18)) {      // two things in one: TuskTotemOfKitava
          const f = mixThing(z, c.game, 0.5);
          if (!f || f.name) return null;
          const all = [[f.w, z], [t.w, y], [o.w, x]], both = dice() < 0.65 && mixName("image", f.w + "And" + t.w + mixOf(o.w, o.name), all, c.recent);      // TuskAndTotemOfKitava when it fits
          return both || (f.w.length + t.w.length <= 12 && f.w.length <= 7 && !/s$/.test(f.w) ? mixName("image", f.w + t.w + mixOf(o.w, o.name), all, c.recent) : null);
        }
        if (!looks.length) return null;
        const a = pick(looks), src = z || side.src(a);
        if (!src) return null;
        if (o.name && dice() < 0.45) return mixName("image", ownerForm(o.w) + a + t.w, [[o.w, x], [a, src], [t.w, y]], c.recent);      // KitavasBloodredCyclone
        return mixName("image", a + t.w + mixOf(o.w, o.name), [[a, src], [t.w, y], [o.w, x]], c.recent);
      },
      // One does what the other is about to the third: fire burns. Without a third the capsule does it; two that are opposites need no other verb
      deed(c) {
        const l = shuffled(c.picks), who = l.find(e => ["god", "boss", "beast", "own"].includes(e.cat) && mixNoun(e));
        if (l.length === 2 && !c.capsule || l.length === 2 && dice() < 0.25) {
          const has = (e, t) => e.themes.includes(t), foes = FOES.map(([p, q]) => [l.find(e => has(e, p) && !has(e, q)), l.find(e => has(e, q) && !has(e, p))]).find(([p, q]) => p && q);
          if (!foes) return null;
          const [x, y] = shuffled(foes), a = mixThing(x, c.game, 0.7), b = mixThing(y, c.game, 0.7);
          return a && b ? mixName("deed", a.w + pick(FOE_DEEDS) + b.w, [[a.w, x], [b.w, y]], c.recent) : null;
        }
        const rest = l.length > 2 ? l.filter(e => e !== who) : l, v = rest.find(e => !MIX_KEEP.has(e.cat) && mixDeeds(e).length), y = rest.find(e => e !== v);
        if (!v || !y || (l.length > 2 && !who)) return null;
        const b = mixThing(y, c.game, 0.65), p = who && l.length > 2 ? null : THEMES.patronOf(c.eyes, c.game), titles = p ? p.titles.filter(w => okWord(w) && !NO_DOER(w)) : [], did = pick(mixDeeds(v));
        const side = l.length > 2 || !curClass || dice() < 0.3 ? null : classSide(c.eyes, c.game), whos = side ? side.who.filter(w => !NO_DOER(w)) : [], by = side && (whos.length && dice() < 0.4 ? pick(whos) : pick(side.n.filter(w => okWord(w) && !isPlural(w) && !NO_DOER(w)).concat("")));      // GeonorIgnitedPal, TheRitualistIgnitedPal
        const a = by ? { w: by, name: false, src: side.src(by) } : l.length > 2 ? { ...mixNoun(who), src: who } : titles.length ? { w: pick(titles), name: false, src: capsuleSrc(c.eyes) } : null;
        if (!a || !b || !a.src) return null;
        const all = [[a.w, a.src], [did, v], [b.w, y]], head = (a.name || THEMES.NAMES.has(a.w) ? "" : "The") + a.w + did;
        return mixName("deed", head + theOne(b.w, b.name) + b.w, all, c.recent);
      },
      // A relative stands in for one pick while another keeps its name: BlackheartVortex, BurningVortexOfBlackheart
      swap(c) {
        const [x, y] = shuffled(c.picks), o = mixNoun(y);
        if (!o || MIX_KEEP.has(x.cat)) return null;
        const kin = siblings(x, c.game).filter(e => known(kinWord(e) || "") || !["boss", "god"].includes(e.cat)).map(kinWord).filter(w => w && !mixBad(w) && !THEMES.NAMES.has(w));      // not somebody else's name
        if (kin.length < (x.cat === "skill" ? 1 : 3)) return null;      // with only one or two the same name keeps coming back
        const k = pick(kin), a = mixWords(x, c.game).a;
        if (!a.length && x.cat === "skill" && o.w.length + k.length < 19) return mixName("swap", o.name ? ownerForm(o.w) + k : o.w + k, [[o.w, y], [k, x, true]], c.recent);      // a skill's relatives do the same thing: Whirlwind for Cyclone
        if (!a.length) return null;      // any other relative alone says too little
        const q = pick(a); if (o.name && dice() < 0.45) return mixName("swap", ownerForm(o.w) + q + k, [[o.w, y], [q, x], [k, x, true]], c.recent); return mixName("swap", q + k + mixOf(o.w, o.name), [[q, x], [k, x, true], [o.w, y]], c.recent);
      },
      // Someone close to one pick owns the other: KaomsAegis
      heir(c) {
        const [x, y] = shuffled(c.picks), o = mixNoun(y);
        if (!o || o.name || MIX_KEEP.has(x.cat)) return null;
        const kin = siblings(x, c.game).map(kinWord).filter(w => w && THEMES.NAMES.has(w) && w.length <= 11);
        if (!kin.length) return null;
        const k = pick(kin), z = c.picks.find(e => e !== x && e !== y), from = z || x, a = MIX_KEEP.has(from.cat) ? [] : mixWords(from, c.game).a;
        if (a.length) { const q = pick(a); return mixName("heir", ownerForm(k) + q + o.w, [[k, x, true], [q, from], [o.w, y]], c.recent); }
        return null;
      },
      // Where two picks meet: sacrifice and fire make a pyre, and a third may own it
      meet(c) {
        const [x, y, z] = shuffled(c.picks), owner = z || x, o = mixNoun(owner), l = THEMES.bridge(x.themes, y.themes).filter(w => okWord(w) && !THEMES.NAMES.has(w) && !mixBad(w));
        if (!o || !l.length || MIX_KEEP.has(y.cat) || (z && MIX_KEEP.has(x.cat))) return null;
        const w = pick(l), a = mixWords(y, c.game).a;
        if (!a.length) return null;
        const q = pick(a);
        return o.name && dice() < 0.45 ? mixName("meet", ownerForm(o.w) + q + w, [[o.w, owner], [q, y], [w, x, true]], c.recent) : mixName("meet", q + w + mixOf(o.w, o.name), [[q, y], [w, x, true], [o.w, owner]], c.recent);
      },
      // Somebody, what they wear and what they are: PalTheRubyOracle, PalOfRubyAndRaven, RubyAndRavenOfPal
      bond(c) {
        const [x, y, z] = c.picks.slice().sort((p, q) => (q.cat === "own") - (p.cat === "own") || MIX_KEEP.has(q.cat) - MIX_KEEP.has(p.cat)), o = mixNoun(x);
        if (!o || (!z && !c.capsule)) return null;
        // Two names and a thing: KitavasVortexOfPal, PalTheVortexOfKitava
        const n2 = [y, z].filter(Boolean).find(e => { const m = mixNoun(e); return m && (m.name || MIX_KEEP.has(e.cat)); });
        if (n2 && (z || !o.name || y.cat !== "unique" || dice() < 0.55)) {
          const m = mixNoun(n2), r = [y, z].find(e => e && e !== n2), cw = r ? mixWords(r, c.game) : classSide(c.eyes, c.game), rs = w => r || cw.src(w), rn = r && mixNoun(r), t = pick(cw.n.filter(w => okWord(w) && !THEMES.NAMES.has(w)).concat(rn && !rn.name ? [rn.w, rn.w] : [])), a = pick(cw.a.filter(okWord)), [p, q] = shuffled([[o.w, x], [m.w, n2]]);
          const at = x => mixNoun(x[1]).name || true;
          const l = [t && [ownerForm(p[0]) + t + mixOf(q[0], at(q)), [p, [t, rs(t)], q], 3], t && MIX_KEEP.has(p[1].cat) && [p[0] + "The" + t + mixOf(q[0], at(q)), [p, [t, rs(t)], q], 1.5], t && [t + mixOf(p[0], at(p)) + "And" + q[0], [[t, rs(t)], p, q], 1], t && [p[0] + q[0] + t, [p, q, [t, rs(t)]], 1], a && [a + p[0] + mixOf(q[0], at(q)), [[a, rs(a)], p, q], 1.5], a && [p[0] + "And" + a + q[0], [p, [a, rs(a)], q], 1.5], a && [ownerForm(p[0]) + a + q[0], [p, [a, rs(a)], q], 2]].filter(w => w && w[0].length <= MAX_LEN);
          if (!r && cw.who.length) {
            const g = pick(cw.who), on = [g, rs(g)], [me, it] = MIX_KEEP.has(p[1].cat) ? [p, q] : [q, p];
            l.push(...[[ownerForm(g) + it[0] + me[0], [on, it, me], 2.4], [me[0] + ownerForm(g) + it[0], [me, on, it], 1.4], [me[0] + it[0] + mixOf(g, true), [me, it, on], 1.6]].filter(w => w[0].length <= MAX_LEN));
          }
          if (!l.length) return null;
          const [name, words] = pickWeighted(l, w => w[2]);
          return mixName("bond", name, words, c.recent);
        }
        if (!o.name) return null;
        const t = mixThing(y, c.game, 0.35), src = z || capsuleSrc(c.eyes);
        if (!t || t.name && y.cat !== "unique" || !src) return null;
        const p = z ? null : THEMES.patronOf(c.eyes, c.game), cap = z ? null : classSide(c.eyes, c.game), of = w => z || cap.src(w), third = z ? mixThing(z, c.game, 0.4) : { w: pick(cap.n.filter(w => okWord(w) && !THEMES.NAMES.has(w)).concat("")) }, q = third && third.w;
        const who = z ? mixWords(z, c.game).who : (p ? p.titles.filter(w => okWord(w) && !cap.n.includes(w)) : []).concat(c.eyes.split(/[\s-]+/).pop().replace(/^./, l => l.toUpperCase())), w = who.length ? pick(who) : null, role = (y2 => y2.length ? pick(y2) : null)(mixWords(y, c.game).who.concat(mixWords(y, c.game).n.filter(k => /^(?:Mage|Wizard|Sorcerer|Warlock|Magus|Hunter|Stalker|Tracker|Trapper|Huntsman)$/.test(k)))), looks = z ? mixWords(z, c.game).a : cap.a.filter(okWord), a = looks.length ? pick(looks) : null, mineA = mixWords(y, c.game).a, look = !z && mineA.length ? pick(mineA) : null, full = !z && cap.whole.length ? pick(cap.whole) : null;
        const ways = [
          w && [o.w + "The" + t.w + w, [[o.w, x], [t.w, y], [w, src]], 3], w && [t.w + w + o.w, [[t.w, y], [w, src], [o.w, x]], 1.5],
          a && role && [o.w + "The" + a + role, [[o.w, x], [a, of(a)], [role, y]], 2],
          q && [o.w + "Of" + t.w + "And" + q, [[o.w, x], [t.w, y], [q, of(q)]], 1.2], q && [t.w + "And" + q + mixOf(o.w, o.name), [[t.w, y], [q, of(q)], [o.w, x]], 1], q && [ownerForm(o.w) + t.w + "And" + q, [[o.w, x], [t.w, y], [q, of(q)]], 1.2],
          // FrozenApocalypseOfPal: the passive as the thing; JadePainAttunementPal: all of it
          q && look && [look + q + mixOf(o.w, o.name), [[look, y], [q, of(q)], [o.w, x]], 2], q && look && [ownerForm(o.w) + look + q, [[o.w, x], [look, y], [q, of(q)]], 2],
          !z && cap.who.length && (g => [ownerForm(g) + t.w + o.w, [[g, of(g)], [t.w, y], [o.w, x]], 2.5])(pick(cap.who)), !z && cap.who.length && (g => [ownerForm(o.w) + t.w + mixOf(g, true), [[o.w, x], [t.w, y], [g, of(g)]], 2])(pick(cap.who)),
          full && [t.w + full + o.w, [[t.w, y], [full, of(full)], [o.w, x]], 3], full && [o.w + t.w + full, [[o.w, x], [t.w, y], [full, of(full)]], 2],
          q && !third.name && [o.w + pick(["Between", "Beyond", "With"]) + t.w + "And" + q, [[o.w, x], [t.w, y], [q, of(q)]], 0.7]
        ].filter(l => l && l[0].length <= MAX_LEN);
        if (!ways.length) return null;
        const [name, words] = pickWeighted(ways, l => l[2]);
        return mixName("bond", name, words, c.recent);
      },
      // The thing of one and the trade of the other: StarWrecker
      maker(c) {
        const [x, y] = shuffled(c.picks), o = mixThing(x, c.game, 0.75), who = MIX_KEEP.has(y.cat) ? [] : mixWords(y, c.game).who;
        if (!o || !who.length) return null;
        const w = pick(who), one = /[^s]s$/.test(o.w) && !o.name ? o.w.slice(0, -1) : o.w;
        return o.w.length + w.length > 18 ? null : mixName("maker", (!o.name && dice() < 0.3 ? "The" : "") + (isPlural(o.w) ? one : o.w) + w, [[isPlural(o.w) ? one : o.w, x], [w, y]], c.recent);
      }
    };
    const mixTale = kind => c => (c.picks && c.picks.length > 1 && !c.picks.some(e => ["meta", "build", "quote", "class"].includes(e.cat)) ? MIX[kind]({ ...c, picks: shuffled(c.picks).slice(0, curClass && c.picks.length > 2 && (kind === "image" || kind === "deed") && dice() < 0.22 ? 2 : 3), capsule: !!curClass }) : null);      // now and then the capsule takes the place of a third pick
    /* Two picks with a word in common run into each other: Blood Rage and Rage Vortex -> BloodRageVortex, Molten Strike and Frost Strike -> MoltenFrostStrike */
    function sharedTale(c) {
      const l = shuffled((c.picks || []).slice(0, 3));
      if (l.length < 2 || !PLAIN(l) || l.some(e => e.cat === "own")) return null;
      const said = e => splitCamel(e.full.replace(/^The(?=[A-Z])/, "")), small = /^(?:Of|The|And|To|In|For|With|On|A|An|By|At|Over|Under|Against|Into|Is|From|Support|I|Ii|Iii|Iv)$/;
      for (const x of l) for (const y of l) {
        if (x === y) continue;
        const p = said(x), q = said(y), w = p.find(k => !small.test(k) && k.length > 2 && q.includes(k));
        if (!w || p.length < 2 || q.length < 2) continue;
        const i = p.indexOf(w), j = q.indexOf(w), first = i === 0, last = j === q.length - 1;
        // The word beside the one they share, and what stands between: Moment of Reverence and Moment of Trauma -> MomentOfReverenceAndTrauma
        const after = (l, k) => { const by = l[k + 1] !== "Of" ? [] : l[k + 2] === "The" ? ["Of", "The"] : ["Of"], n = l[k + 1 + by.length]; return n && !small.test(n) ? { by: by.join(""), w: n } : null; };
        const before = (l, k) => (l[k - 1] && !small.test(l[k - 1]) ? { by: "", w: l[k - 1] } : null);
        const a = first ? after(p, 0) : before(p, i), b = j === 0 ? after(q, 0) : last ? before(q, j) : null;
        if (!a || !b || a.w === b.w || (isAdjective(b.w) && j === 0 && q[q.length - 1] !== b.w) || (NO_THING(a.w) && !first) || (first && j === 0 && a.by !== b.by)) continue;
        const A = a.w, B = b.w, and = r => (/s$/.test(A) || a.by || dice() < r ? "And" : "");
        const name = !first && j === 0 ? A + w + b.by + B : !first && last ? A + and(0.4) + B + w : first && j === 0 ? w + a.by + A + and(0.6) + B : null;
        if (!name || name.length > MAX_LEN || c.recent.has(name.toLowerCase())) continue;
        const words = first && j === 0 ? [[w + A, x], [B, y]] : !first && j === 0 ? [[A + w, x], [B, y]] : [[A, x], [B + w, y]], rest = restOf(c, [x, y]), t = rest.length ? addRest(name, words, rest, c, true) : { name, words };
        const r = t && mixName("shared", t.name, t.words, c.recent);
        if (r) return r;
      }
      return null;
    }
    /* Three or four things in one sentence: every pick gets a part to play (who owns it, how it looks, the thing, what it does, who does it), and the class
       plays one too. KingsRubyTuskOfKaom, BurnKaomWithIce, BoneBloodAndAsh, HunterOfFrozenBlood. Several are made and the clearest is kept. */
    // [the parts, how they are said, weight]. o: owner, a: look, n: thing, d: deed (past), b: deed (order), h: done to it, w: who does it
    const KNITS = [
      ["oan", x => ownerForm(x[0].w) + x[1].w + x[2].w, 2], ["ano", x => x[0].w + x[1].w + "Of" + x[2].the + x[2].w, 1], ["hon", x => x[0].w + "By" + x[1].the + ownerForm(x[1].w) + x[2].w, 2],
      ["bon", x => x[0].w + x[1].the + x[1].w + "With" + oneOf(x[2].w) + x[2].w, 2], ["bno", x => x[0].w + x[1].w + "For" + x[2].the + x[2].w, 1.5], ["nno", x => x[0].w + "And" + x[1].w + "For" + x[2].the + x[2].w, 1.5],
      ["nnn", x => x[0].w + x[1].w + "And" + x[2].w, 2], ["wan", x => x[0].w + "Of" + x[1].w + x[2].w, 2], ["non", x => x[0].w + "For" + x[1].the + ownerForm(x[1].w) + x[2].w, 1.5],
      ["odn", x => x[0].the + x[0].w + x[1].w + theOne(x[2].w, x[2].name) + x[2].w, 1.5], ["nan", x => x[0].w + "Under" + x[1].w + x[2].w, 1], ["nwo", x => x[2].the + ownerForm(x[2].w) + x[0].w + x[1].w, 1.5], ["anw", x => x[0].w + x[1].w + x[2].w, 1],
      ["ndn", x => x[0].w + x[1].w + x[2].w, 0.4], ["own", x => x[0].the + ownerForm(x[0].w) + x[1].w + mixOf(x[2].w, x[2].name), 1.5],
      ["oann", x => ownerForm(x[0].w) + x[1].w + x[2].w + "And" + x[3].w, 2], ["oano", x => ownerForm(x[0].w) + x[1].w + x[2].w + "Of" + x[3].the + x[3].w, 2.5], ["odan", x => x[0].the + x[0].w + x[1].w + x[2].w + x[3].w, 2], ["odnn", x => x[0].the + x[0].w + x[1].w + x[2].w + "And" + x[3].w, 2],
      ["onnn", x => ownerForm(x[0].w) + x[1].w + x[2].w + "And" + x[3].w, 1.2], ["anno", x => x[0].w + x[1].w + "And" + x[2].w + "Of" + x[3].the + x[3].w, 2], ["bnno", x => x[0].w + x[1].w + "And" + x[2].w + "For" + x[3].the + x[3].w, 2], ["hoan", x => x[0].w + "By" + ownerForm(x[1].w) + x[2].w + x[3].w, 2],
      ["anwo", x => x[0].w + x[1].w + x[2].w + "Of" + x[3].the + x[3].w, 1], ["woan", x => !x[1].name ? "" : x[0].w + "Of" + x[1].the + ownerForm(x[1].w) + x[2].w + x[3].w, 1.5], ["owan", x => ownerForm(x[0].w) + x[1].w + "Of" + x[2].w + x[3].w, 1.5], ["bona", x => x[0].w + x[1].w + "With" + x[3].w + x[2].w, 1.5],
      // One thing after another: CursedThenBurnt, FrozenByKaomThenBurnt
      ["hh", x => x[0].w + "Then" + x[1].w, 3], ["hb", x => x[0].w + "SoI" + x[1].w, 2], ["hh", x => x[0].w + "Yet" + x[1].w, 0.7], ["bb", x => "First" + x[0].w + "Then" + x[1].w, 2],
      ["nhh", x => x[0].w + x[1].w + "Then" + x[2].w, 1], ["ohh", x => x[0].the + x[0].w + x[1].w + "Then" + x[2].w, 1], ["hoh", x => x[0].w + "By" + x[1].the + x[1].w + "Then" + x[2].w, 1.3], ["onhh", x => ownerForm(x[0].w) + x[1].w + x[2].w + "Then" + x[3].w, 1.2]
    ];
    // Ailments and curses whose names are no use in a sentence, said another way: looks / things / deeds
    function knitTale(c) {
      const l = (c.picks || []).slice(0, 3);
      if (l.length < 2 || c.tone !== "epic" && dice() < 0.05 || l.some(e => ["meta", "build", "quote", "class", "league", "expansion"].includes(e.cat)) || l.filter(e => e.cat === "own").length > 1) return null;
      const all = l.map(e => knitParts(e, c));
      if (curClass) all.push(knitClass(c));
      // CI, HH, RF: when there is much to say. Never in Epic
      if (c.tone !== "epic") l.forEach((e, i) => { const w = SHORT_OF.get(e.name.toLowerCase()); if (w && dice() < (all.length > 3 ? 0.3 : 0.15)) { all[i].n = [{ w, short: true, named: true }]; all[i].o = []; } });
      const open = KNITS.filter(k => k[0].length === all.length);
      let best = null, top = -99, good = 0;
      for (let i = 0; i < 130 && good < 8; i++) {
        const [slots, say, weight] = pickWeighted(open, k => k[2]), who = shuffled(all);
        if ([...slots].some((k, j) => !who[j][k].length)) continue;
        const x = [...slots].map((k, j) => ({ the: "", ...pick(who[j][k]), of: who[j] })), n = say(x);
        if (!n || n.length > MAX_LEN || x.some((p, j) => "nw".includes(slots[j]) && j < slots.length - 1 && !p.name && !p.short && isPlural(p.w))) continue;
        if (/Then|SoI|Yet/.test(n)) { const t = x.filter((p, j) => "hb".includes(slots[j])); if (t.length > 1 && t[0].w.slice(0, 2) === t[1].w.slice(0, 2)) continue; }      // BrokenSoIBreak
        if (x.some(p => p.short && !new RegExp(p.w + "(?:And|Of|With|For|By|$)").test(n))) continue;
        const words = x.map(p => [p.w, p.of.src(p.w)]).sort((p, q) => n.indexOf(p[0]) - n.indexOf(q[0]));
        if (words.some(w => !w[1])) continue;
        const r = mixName("knit", n, words, c.recent);
        if (!r) continue;
        good++;
        const score = 1.1 * x.filter(p => p.named || p.name).length + 0.5 * x.filter(p => MOODY.has(p.w.toLowerCase())).length - Math.max(0, n.length - 19) * 0.25 - x.filter(p => CLUMSY.test(p.w)).length - 0.9 * x.filter(p => HUE(p.w)).length + soundsWell(x.map(p => p.w)) + 0.9 * fitTogether(x.map(p => p.w)) + dice() * 1.6;
        if (score > top) { top = score; best = r; }
      }
      return best;
    }
    /* Two or three close words of one pick, a set of the same kind, around a class word (or the third pick's) and what they belong to:
       SilverBismuthPal, SilverFeralBismuthPal, RubyJadeTopazPal. Never the same word twice: only Vaal does that. */
    const STACK_LOOSE = /^(?:Legacy|Heirloom|Collector|Bounty|Trophies|Trophy|Theory|Method|Lesson|Newt|Hydra|Starfish|Salamander|Drake|Phoenix|Kiln|Volcano|Yeti|Mammoth|Penguin|Walrus)$/, stackSets = new Map();
    function stackOf(e, game) {
      const key = game + "|" + e.id + turnKey(e);
      if (stackSets.has(key)) return stackSets.get(key);
      const ok = w => okWord(w) && w.length <= 9 && !mixBad(w) && !STACK_LOOSE.test(w) && !THEMES.NAMES.has(w) && !isPlural(w), gs = groupsOf(e, game), sets = [];
      for (const g of gs) if ((g.kind === "sign" || g.kind === "broad" || (g.kind === "mood" && g.main)) && !sets.some(x => x.n.join() === g.n.join())) { const n = [...new Set(g.n)].filter(ok); if (n.length > 3) sets.push({ n, weight: g.weight, twice: (g.weight > 10 || g.loud) && g.kind === "sign" }); }
      const about = linksIn(e, game)[0], said = [...new Set((about && THEMES.conceptWords(about) || [[]])[0])].filter(ok);
      if (said.length > 2 && !gs.some(g => g.kind === "broad")) sets.push({ n: said, weight: 2 });      // what it does: Whirl, Vortex, Spiral for Cyclone
      const ps = gs.filter(g => g.kind === "piece").map(g => [...new Set(g.n)].filter(ok)).filter(n => n.length);
      if (ps.length > 1) sets.push({ halves: ps.slice(0, 2), weight: 4 });
      // A unique stacks along its table too: its name said another way, its flavour text, not only what its mods do
      if (e.cat === "unique" || TABLES[e.cat]) for (const cell of e.cat === "unique" ? ["name", "about", "flavour", "skill"] : Object.keys(TABLES[e.cat]).slice(0, 4)) { const n = [...new Set(gs.filter(g => g.cell === cell).flatMap(g => g.n))].filter(ok); if (n.length > 2 && !(cell === "name" && ps.length > 1)) sets.push({ n, weight: gs.filter(g => g.cell === cell).reduce((t, g) => t + g.weight, 0) }); }
      if (stackSets.size > 400) stackSets.clear();
      stackSets.set(key, sets);
      return sets;
    }
    // The class can be the one that stacks: two of its own words, or one and what it fights with, beside a word of the pick. RubyRavenStaffPal, WildMoonPal
    function capsuleStack(c, l) {
      const y = l.find(e => MIX_KEEP.has(e.cat) && mixNoun(e)) || l.find(e => mixNoun(e)), o = y && mixNoun(y), x = l.find(e => e !== y && !MIX_KEEP.has(e.cat) && stackOf(e, c.game).length), src = capsuleSrc(c.eyes);
      if (!o || !src || (l.length > 1 && !x)) return null;
      const cap = classSide(c.eyes, c.game), fits = w => okWord(w) && w.length <= 9 && !THEMES.NAMES.has(w) && !NOT_THING(w), things = cap.n.filter(w => fits(w) && !isPlural(w)), looks = cap.a.filter(fits), arms = ((THEMES.gearOf(c.game, src.classes[0]) || [])[0] || []).filter(fits);
      if (!things.length) return null;
      const set = x && pickWeighted(stackOf(x, c.game), g => g.weight), first = set ? pick(set.halves ? pick(set.halves) : set.n) : null, end = dice() < 0.15 && arms.length ? pick(arms) : pick(things), rest = (end !== first && dice() < 0.5 && looks.length ? looks : things).filter(w => w !== end);
      if (!rest.length) return null;
      const mid = pick(rest), look = looks.includes(mid), at = w => (arms.includes(w) ? src : cap.src(w)), own = look && first ? [[mid, at(mid)], [first, x], [end, at(end)]] : [...(first ? [[first, x]] : []), [mid, at(mid)], [end, at(end)]];      // WildRubyRavenPal: what it looks like goes in front
      for (let i = 0; i < own.length; i++) for (const [w] of own.slice(i + 1).concat([[o.w]])) if (sameSaid(own[i][0], w) || sameSaid(w, own[i][0])) return null;
      const run = own.map(w => w[0]).join(""), way = dice();
      return way > 0.85 && o.name ? mixName("stack", ownerForm(o.w) + run, [[o.w, y], ...own], c.recent, true) : mixName("stack", run + (way > 0.7 && o.name ? mixOf(o.w, o.name) : o.w), [...own, [o.w, y]], c.recent, true);
    }
    function stackTale(c) {
      const l = shuffled(c.picks || (c.e ? [c.e] : [])), off = e => ["meta", "build", "quote", "class"].includes(e.cat);
      if (!l.length || l.some(off)) return null;
      if (curClass && l.length < 3 && (l.every(e => MIX_KEEP.has(e.cat)) || dice() < 0.4)) return capsuleStack(c, l);
      const x = l.find(e => !MIX_KEEP.has(e.cat) && stackOf(e, c.game).length);
      if (!x) return null;
      const rest = l.filter(e => e !== x), y = rest.find(e => mixNoun(e)) || (rest.length ? null : x), z = rest.find(e => e !== y), set = pickWeighted(stackOf(x, c.game), g => g.weight), o = y && mixNoun(y);
      if (!o) return null;
      const side = !z && curClass ? classSide(c.eyes, c.game) : null, looks = z ? (MIX_KEEP.has(z.cat) ? [] : mixWords(z, c.game).a) : side ? side.a.filter(okWord) : [], short = looks.filter(w => w.length <= 7), n = set.halves ? set.halves.map(pick) : shuffled(set.n).slice(0, 3);
      if (z && !short.length) return null;
      const mid = short.length && (z || dice() < 0.45) ? pick(short) : null, three = !mid && n.length > 2 && n[0] !== n[1] && dice() < 0.3, own = three ? n : n.slice(0, 2), midSrc = z || (mid && side.src(mid));
      if ((mid && !midSrc) || (own[0] !== own[1] && (sameSaid(own[0], own[1]) || sameSaid(own[1], own[0]))) || own.concat(mid || []).some(w => sameSaid(w, o.w) || sameSaid(o.w, w))) return null;
      const words = own.map(w => [w, x]);
      if (mid) words.splice(1, 0, [mid, midSrc]);
      const run = words.map(w => w[0]).join(""), way = y === x || !o.name ? 0 : dice();
      if (y === x && mid && run.length + o.w.length > MAX_LEN) return mixName("stack", run, words, c.recent, true);      // SilverFeralBismuth
      return way > 0.85 ? mixName("stack", ownerForm(o.w) + run, [[o.w, y], ...words], c.recent, true) : mixName("stack", run + (way > 0.7 ? mixOf(o.w, o.name) : o.w), [...words, [o.w, y]], c.recent, true);
    }
    // Two picks said in one breath: GiantsTraveller, NoMagebloodNoHeadhunter
    function comboName(chips, recent, tone) {
      const byEntry = new Map();
      for (const t of chips) {
        if (!t.src || t.loose || !["a", "n", "p"].includes(t.pos)) continue;
        if (!byEntry.has(t.src.id)) byEntry.set(t.src.id, []);
        byEntry.get(t.src.id).push(t);
      }
      const ids = [...byEntry.keys()];
      if (ids.length < 2) return null;
      for (let attempt = 0; attempt < 60; attempt++) {
        const [ia, ib] = [...ids].sort(() => dice() - 0.5);
        const ta = pick(byEntry.get(ia)), tb = pick(byEntry.get(ib));
        const A = ta.w, B = tb.w;
        // "Giant's Blood": Giant is a thing, not a person -> "BloodOfTheGiant", not "BloodOfGiant".
        const aThing = ta.pos === "n" || (ta.pos === "p" && NOT_PEOPLE(A.toLowerCase()));
        const opts = [];
        if (tb.pos === "n") {
          opts.push([A + B, "join"], [A + B, "join"]);                                             // WearyBlood, GiantTraveller
          if (ta.pos === "a") opts.push(["The" + A + B, "the"]);                 // TheWearyBlood
          if (ta.pos !== "a" && !ta.meta && !tb.meta && ta.src.cat !== "own" && tb.src.cat !== "own" && canFuse(A, B)) opts.push([A + B.toLowerCase(), "fused"]);   // Bloodtraveller
          if (ta.pos === "p") opts.push([(/s$/i.test(A) ? A : A + "s") + B, "poss"]);                  // GiantsTraveller
        }
        if (aThing && tb.pos === "n") opts.push([B + "OfThe" + A, "of-the"]);          // BloodOfTheTraveller
        if (ta.pos === "a" && asGroup(A) && tb.pos === "n") opts.push([B + "OfThe" + A, "of-the"]);  // BloodOfTheWeary
        if (!aThing && ta.pos === "p" && tb.pos === "n") opts.push([B + mixOf(A, ta.src.cat === "own" ? "own" : true), "of"]);  // HeartOfKaom
        // Any two things or people can share a line, in either order: "KitavaStoleMyDivine", "NoMagebloodNoHeadhunter"
        const thing = t => (t.pos === "n" && (t.src.cat === "own" || (!NO_THING(t.w) && !isAdjective(t.w)))) || t.pos === "p" || (t.src.cat === "currency" && !byEntry.get(t.src.id).some(x => x.pos !== "a"));
        if (ta.pos === "p" && !aThing && tb.pos === "a") opts.push([A + "The" + B, "epithet"], [B + A, "join"], ["The" + B + A, "the"]);
        if (thing(ta) && thing(tb)) {
          const person = ta.pos === "p" && !aThing, a = tb.pos === "n" && tb.src.cat !== "own" ? oneOf(B) : "";
          opts.push([A + "And" + B, "and"]);
          if (tone !== "epic") opts.push([A + "Over" + B, "over"], [A + "Or" + B, "or"], [A + "For" + a + B, "for"]);
          if (tone !== "epic") opts.push(["No" + A + "No" + B, "no"], [agree(A, "Needs") + a + B, "needs"], [A + "Before" + B, "before"], [A + "Then" + B, "then"]);
          if (tone !== "epic" && person && tb.pos !== "p") opts.push([A + "StoleMy" + B, "stole"], [A + "OwesMe" + a + B, "owes"], [A + "Wants" + a + B, "wants"], [A + "Has" + a + B, "has"]);
        }
        // PrivateLeague + The Well of Souls: PrivateLeagueOfSouls, WellOfSoulsPL
        for (const t of chips) {
          if (t.src !== tb.src || !(t.pos === "t" || t.pos === "h" || t.pos === "s")) continue;
          if (t.pos !== "h" && ta.pos !== "a") for (let k = 0; k < 3; k++) opts.push([A + t.w, "tail", [ta, t]]);
          if (t.pos === "h") opts.push([ta.pos === "p" && !aThing && !/s$/i.test(A) ? A + "s" + t.w : A + t.w, "phrase", [ta, t]], [t.w + A, "phrase", [t, ta]]);
        }
        // Short pairs have room for one more word: "KitavasDivineOath", "RighteousJuggernautMoment"
        for (const [n, h] of opts.filter(([, h]) => h === "join" || h === "poss")) {
          if (dice() < 0.3) opts.push([n + pick(tone === "silly" || (tone !== "epic" && dice() < 0.4) ? MEME_AFTER : RELATIONS), h + "-tail"]);
        }
        const open = opts.filter(([n]) => n.length <= MAX_LEN && !recent.has(n.toLowerCase()));
        if (!open.length) continue;
        const [name, how, own] = pick(open);
        const parts = own || [ta, tb];
        if (!valid(name, parts, {}) || recent.has(name.toLowerCase())) continue;
        return {
          name,
          template: "combo-" + how,
          parts: parts.map(p => ({ word: p.w, source: { id: p.src.id, name: p.src.name, cat: p.src.cat } })),
          variants: variants(name, parts.map(p => p.w), { id: how === "fused" ? "fused" : "combo" })
        };
      }
      return null;
    }
    const JOINED = {
      // shares: the columns are those of GROUPS. tune: more or less often for some picks
      image:  { shares: [   0,     0,     0,     16,       0,       0,     0,    16], tries: 14, tune: c => (c.picks.length > 2 ? 5 : 1), make: mixTale("image") },     // SapphireHeartOfTukohama: a word for each of three (or two and the capsule)
      shared: { shares: [   0,     0,     0,     15,       0,       0,     0,     15], tries: 4, tune: c => (c.picks.length > 2 ? 3 : 1), make: sharedTale },     // BloodRageVortex: two picks with a word in common
      knit:   { shares: [   0,     0,     0,     10,       0,       0,     0,    10], tries: 2, tune: c => (c.picks.length > 2 ? (curClass ? 14 : 9) : curClass ? 1 : 0.6), make: knitTale },     // KingsRubyTuskOfKaom, BoneBloodAndAsh: every pick has its part in the sentence
      deed:   { shares: [   0,     0,     0,     12,       0,       0,     0,    12], tries: 10, tune: c => (c.picks.length > 2 ? 4 : 1), make: mixTale("deed") },     // KitavaTorchedIce: one pick is the verb
      swap:   { shares: [   0,     0,     0,      6,       0,       0,     0,     6], tries: 6, make: mixTale("swap") },     // BlackheartVortex: a relative for one of them
      meet:   { shares: [   0,     0,     0,      7,       0,       0,     0,     7], tries: 8, tune: c => (c.picks.length > 2 ? 4 : 1), make: mixTale("meet") },     // RitualTuskOfRaven: the idea they share
      maker:  { shares: [   0,     0,     0,      7,       0,       0,     0,     7], tries: 4, make: mixTale("maker") },     // StarWrecker: the trade of the other
      bond:   { shares: [   0,     0,     0,     14,       0,       0,     0,    14], tries: 8, tune: c => (c.picks.length > 2 ? 1.5 : 1), make: mixTale("bond") },     // PalTheRubyOracle: somebody, what they wear and what they are
      stack:  { shares: [   3,     3,     4,      8,       0,       0,     0,     8], tries: 8, tune: c => (c.picks && c.picks.length > 2 ? 0.6 : 1), make: stackTale },     // SilverFeralBismuthPal: a pick's own words, two or three deep
      combo:  { shares: [   5,     5,     0,     25,       0,       0,     0,    25], tune: c => (c.picks.length > 1 || c.tone === "silly" ? 1 : 0.2), make: c => c.combo() }     // GiantsTraveller: two picks in one name
    };
