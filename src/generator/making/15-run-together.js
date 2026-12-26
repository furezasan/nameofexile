    /* Words run together: Dreadfrost, Skelferno, RiteResto. All of the group is in this file: how often each style comes up (RUN), the names, how one word is run into another (blendWords)
       and the other ways to say a blend (blendsAgain). The words that go in front are in data/front-words.txt, and how a word is cut is in data/cuts.txt */
    const RUN = {
      // shares: the columns are those of GROUPS. short: this much more often when short names are asked for. Long has none of them
      fore: { shares: [  44,    44,    62,      0,      20,      20,    24,     0], short: 2, tries: 10, make: foreTale },     // Dreadfrost: a front piece and a word of the pick
      melt: { shares: [  36,    36,    46,     24,      15,      15,    18,    24], short: 3.5, tries: 8, make: meltTale },     // Skelferno: two words run into one
      clip: { shares: [  12,    12,    16,      0,       0,       0,     0,     0], short: 3, tries: 3, make: clipTale }     // RiteResto, Restorite: a pick by the short form players use
    };
    const SHORT_CLIP = 12;      // RiteResto with nothing picked, from any name that has a short form. Less with a class that has few of them
    const RUN_TOGETHER = /^(?:blend|fore|clip|fused|combo-fused)$/;
    const FORES = window.NOE_FRONTS.any, FORES_TODAY = window.NOE_FRONTS.today;
    const foreJoin = (a, b) => (/^[A-Z][a-z]{3,8}$/.test(b) && a.length + b.length <= 14 && a.slice(-1) !== b[0].toLowerCase() && !(/[aeiouy]$/.test(a) && /^[aeiou]/i.test(b)) && !/(?:ed|ing)$/.test(b) && a.slice(0, 4).toLowerCase() !== b.slice(0, 4).toLowerCase() && !b.toLowerCase().startsWith(a.toLowerCase()) && !b.toLowerCase().endsWith(a.toLowerCase()) ? a + (b.length > 7 ? b : b.toLowerCase()) : "");      // DustMageblood keeps its capital. Not NightMidnight
    /* Dreadfrost and Skelferno, made straight from the words of the pick, the class or anything in the game: no searching */
    const CALLED = e => (/^(?:boss|god)$/.test(e.cat) && /^([A-Z][a-z]+)(?:,| the )/.exec(e.name) || [])[1];      // Yaota, of Yaota, the Loathsome: DustYaota
    // LostCospri, not LostFoulborn: what version it is says nothing of the thing
    const itsOwn = (e, p) => { const v = VERSION.exec(e.name), left = l => l.filter(x => x.w !== v[0].trim()); return v && left([...p.a, ...p.n, ...p.o, ...p.w]).length ? { ...p, a: left(p.a), n: left(p.n), o: left(p.o), w: left(p.w) } : p; };
    function sidesFor(c) {      // [the word before, the word after]
      const of = e => { const p = { ...knitParts(e, c), e }, t = turnOf(e), l = t ? [...t.words].filter(w => okWord(w) && w.length > 2 && !mixBad(w)) : []; 
        if (l.length) return { ...p, a: [], o: [], w: [], n: l.map(w => ({ w })) };
        const told = c.picks && c.picks.length < 2 && c.picks[0] === e && byWords(e, c.game); if (told) return { ...p, o: [], n: told.map(w => ({ w })) };
        for (const { w } of phraseOf(e)) if (!(w === "Master" && e.cat === "boss") && w.length > 3 && w.length < 10 && okWord(w) && !mixBad(w)) (isAdjective(w) ? p.a : p.n).push({ w, named: true }, { w, named: true });      // every word of its name gets its turn
        return itsOwn(e, p);
      };      // an item by its mods or its text: those words only
      if (c.picks) { const l = c.picks.map(of); if (curClass && l.length < 2) l.push(knitClass(c)); return l.length > 1 ? shuffled(l) : dice() < 0.4 ? [l[0], l[0]] : (near => (near ? shuffled([l[0], of(near)]) : [l[0], l[0]]))(pick(bondsOf(c.picks[0], c.game).filter(b => b.name && b.x && b.x.themes && b.x !== c.picks[0]).map(b => b.x))); }
      if (curClass) { const p = knitClass(c); return dice() < 0.5 ? [p, p] : shuffled([p, of(anyThing(c.game))]); }
      const p = of(anyThing(c.game)); return [p, dice() < 0.4 ? p : of(anyThing(c.game))];
    }
    const madeOf = (name, template, pattern, parts, c) => (name.length >= MIN_LEN && name.length <= MAX_LEN && !c.recent.has(name.toLowerCase()) ? { name, template, pattern, parts, variants: variants(name, splitCamel(name), { id: "fused" }) } : null);
    const sourceOf = e => { const x = e && (e.real ? e.real.real || e.real : e); return x ? { id: x.id, name: e.name, cat: e.cat } : null; };
    const inTurn = (l, p) => pickWeighted(l, x => (p.e ? owed(p.e, x.w) : 1));      // the word of a phrase that is due
    function foreTale(c) {
      if (c.picks && (c.picks.length > 1 || /^(?:own|quote|meta|build)$/.test(c.picks[0].cat))) return null;
      const [p] = curClass && !c.picks ? [knitClass(c)] : sidesFor(c), l = [...p.n, ...p.o, ...p.w], x = l.length ? inTurn(l, p) : null;
      if (!x || HUE(x.w)) return null;
      const f = pick(c.tone !== "epic" && dice() < 0.15 ? FORES_TODAY : FORES), joined = foreJoin(f, x.w), name = joined && (x.name || THEMES.NAMES.has(x.w) || p.src(x.w) && CALLED(p.src(x.w)) === x.w) ? f + x.w : joined, src = sourceOf(p.src(x.w)), m = src && dice() < 0.6 && /^[A-Z][a-z]{6,}$/.test(x.w) && !/(?:ness|ist)$/.test(x.w) ? blendWords(f, x.w, true) : null;
      if (!m && src && x.w === "Delirium" && dice() < 0.6) { const d = deliriumTale(f, null, src, c); if (d) return d; }
      if (m) return madeOf(m.w, "blend", null, [{ word: f, source: null }, { word: m.b, whole: x.w, source: src }], c);      // Protolirium
      return name && src ? madeOf(name, "fore", f + " {" + (PATTERN_SAID[src.cat] || "word") + "}", [{ word: f, source: null }, { word: x.w, source: src }], c) : null;
    }
    const clipLists = new Map();
    function clippable(game) {
      const key = game + (curAsc || curClass || "");
      if (!clipLists.has(key)) {
        const slang = new Set(window.NOE_SLANG.map(x => x[0])), mine = curClass ? classIds(game, curClass, curAsc) : null;
        clipLists.set(key, entries.filter(e => !e.hidden && (e.game === "b" || e.game === game) && /^(?:unique|skill|support|notable|keystone|currency|mechanic|boss|place)$/.test(e.cat) && (!mine || mine.has(e.id)) && / /.test(e.name) && e.name.split(/[\s-]+/).some(w => slang.has(w))));
      }
      return clipLists.get(key);
    }
    // Rite of Restoration by the short form players use for one of its words: RiteResto, RiteOfResto, or run together, Restorite
    function clipTale(c) {
      // Nothing picked, for Short: something of the class, or of the game
      const e = c.e || !c.picks && pick(clippable(c.game)), names = e ? e.name.split(/[\s-]+/) : [];
      if (names.length < 2 || c.tone === "epic" || /^(?:own|quote|meta|build|class|league)$/.test(e.cat)) return null;
      const single = names.filter(w => /^[A-Z][a-z]{2,}$/.test(w)), row = pick(window.NOE_SLANG.filter(x => single.includes(x[0])));
      const o = row && pick(single.filter(w => w !== row[0] && !sameSaid(w, row[1])));
      if (!o || !wholeOk(row[0]) || !wholeOk(o)) return null;
      const s = row[1], src = { id: e.id, name: e.name, cat: e.cat }, S = { word: s, whole: row[0], source: src }, O = { word: o, source: src }, thing = e.tokens.some(t => t.w === o && t.pos === "n") && !/^(?:Summon|Animate|Rune|Additional)/.test(o), ways = [];
      ways.push([names.indexOf(o) < names.indexOf(row[0]) || thing ? o + s : s + o, "clip", names.indexOf(o) < names.indexOf(row[0]) || thing ? [O, S] : [S, O]]);
      if (thing) ways.push([s + o, "clip", [S, O]]);
      if (thing && names.includes("of")) ways.push([names.indexOf(o) < names.indexOf(row[0]) ? o + "Of" + s : s + "Of" + o, "clip", names.indexOf(o) < names.indexOf(row[0]) ? [O, S] : [S, O]]);
      const run = s + o.toLowerCase(), i = s.length;      // Restorite, not Restoaegis
      if (thing && run.length <= 11 && VOWEL.test(s[i - 1]) && !VOWEL.test(o[0].toLowerCase()) && !BAD_JOIN.test(run.toLowerCase().slice(Math.max(0, i - 3), i + 3)) && beats(run.toLowerCase()) <= 4) ways.push([run, "blend", [S, { word: o.toLowerCase(), whole: o, source: src }]]);
      // The class in front, so it shows as well: DruidRestorite, TheMoonsRiteResto
      if (curClass && c.e) {
        const p = knitClass(c), l = [...p.a, ...p.o, ...p.w].filter(x => !sameSaid(x.w, row[0]) && !sameSaid(x.w, s) && !sameSaid(x.w, o)), x = l.length ? pick(l) : null, from = x && sourceOf(p.src(x.w));
        if (!from) return null;
        const owner = p.o.includes(x), first = owner ? (x.the || "") + ownerForm(x.w) : x.w;
        for (const w of ways) { w[0] = first + w[0]; w[1] = "clip"; w[2] = [{ word: x.w, source: from }, ...w[2]]; }
      }
      const fresh = ways.filter(w => !c.recent.has(w[0].toLowerCase()) && !RUDE.test(w[0]) && w[0].length >= MIN_LEN && w[0].length <= MAX_LEN);
      return fresh.length ? madeOf(...(([n, t, l]) => [n, t, null, l, c])(pick(fresh))) : null;
    }
    // After a hard sound Delirium needs a vowel to hold on to: Zealotrilirium, Bloodelirium
    function deliriumTale(w, from, src, c) {
      if (!/^[A-Z][a-z]{2,4}[tdkpgbmh]$/.test(w) || /(?:ed|ing)$/.test(w)) return null;
      const [link, tail] = /m$/.test(w) || dice() < 0.5 ? ["", "elirium"] : ["ri", "lirium"], name = w + link + tail;
      return RUDE.test(name) ? null : madeOf(name, "blend", null, [{ word: w, source: from }, { word: tail, whole: "Delirium", source: src }], c);
    }
    const melted = [];      // the last blends: a pick with few words would give the same ones again and again
    function meltTale(c) {
      if (c.picks && (c.picks.length > 2 || c.picks.length > 1 && curClass || c.picks.some(e => /^(?:own|quote|meta|build)$/.test(e.cat)))) return null;
      const [p, q] = sidesFor(c), single = x => /^[A-Z][a-z]+$/.test(x.w), A = [...p.a, ...p.n, ...p.w].filter(single), B = [...q.n, ...q.o, ...q.w].filter(single);
      if (!A.length || !B.length) return null;
      const d = c.picks && c.picks.find(e => e.full === "Delirium"), hard = d && dice() < 0.3 ? [[p, A], [q, B]].flatMap(([side, l]) => l.map(x => [x.w, side])).filter(([w]) => w !== "Delirium") : [];
      if (hard.length) { const [w, side] = pick(hard), from = sourceOf(side.src(w)), r = from && deliriumTale(w, from, sourceOf(d), c); if (r) return r; }
      let best = null, top = 0;
      for (let k = 0; k < 30; k++) {
        const a = inTurn(A, p), b = inTurn(B, q);
        if (sameSaid(a.w, b.w) || sameSaid(b.w, a.w)) continue;
        const m = blendWords(a.w, b.w), s = m && !melted.includes(m.w) ? m.score + dice() : 0;
        if (s > top) { top = s; best = [m, a, b]; }
      }
      if (!best) return null;
      const [m, a, b] = best, bit = (w, x, side) => ({ word: w, ...(w === x.w ? {} : { whole: x.w }), source: sourceOf(side.src(x.w)) }), parts = [bit(m.a, a, p), bit(m.b, b, q)];
      if (!parts.every(x => x.source)) return null;
      melted.push(m.w);
      if (melted.length > 80) melted.shift();
      return madeOf((dice() < 0.12 ? "The" : "") + m.w, "blend", null, parts, c);
    }
    /* Two words of a finished name run into one: SkeletalInferno -> Skelferno, StormArmageddon -> Stormageddon. The start of the first, the end of the second */
    const BLEND_LEAST = 2.3, FRONT_LEAST = 2.65;
    const VOWEL = /[aeiouy]/, ONSET = /^(?:[bcdfghjklmnprstvwz]|[bcdfgkpt]r|[bcfgps]l|s[cklmnptw]|th|sh|ch|wh|wr|kn|qu|thr|shr|str|spr|scr)(?=[aeiouy])/, CODA = /(?:st|rk|lt|nt|rn|nd|rd|ck|ng|sk|ss|ll|rs|ft)$/;
    const BAD_JOIN = /[^aeiouy]{4}|[aeiou]{3}|(.)\1\1|[^aeiouylnrs][^aeiouylrh](?=[^aeiouy])|[bcdfgkpt][bcdfgkmpt]|[jqv][^aeiouy]|uu|ii|aa|hh|wh$|n[lrm]|m[lrngkhtdfcs]|z[^aeiouyz]|w[bcdfgjkmpqtvwxz]|h[bcdfgjkmpqstvxz]|y[aeiouy]|[aeiou]y[^aeiouy]{2}/;
    const beats = w => (w.replace(/e$/, "").match(/[aeiouy]+/g) || []).length;
    // Mageblood comes apart as Mage and Blood or not at all: Curseblood, not Curgeblood
    const JOINS_FRONT = wordsThatAre("short in front"), JOINS_END = wordsThatAre("short at the end");      // Ash|walker and Corpse|rot come apart as well
    const seams = new Map(), seamOf = w => {
      if (!seams.has(w)) { let at = 0; for (let i = 4; i <= w.length - 4 && !at; i++) if (realWords.has(w.slice(0, i)) && realWords.has(w.slice(i))) at = i;
        if (!at && w.length > 6) at = JOINS_FRONT(w.slice(0, 3)) && realWords.has(w.slice(3)) ? 3 : JOINS_END(w.slice(-3)) && realWords.has(w.slice(0, -3)) ? w.length - 3 : 0;
        seams.set(w, at); }
      return seams.get(w);
    };
    // How the front of a word is cut: by the list (data/cuts.txt), so Guardian is Guard and Deadeye Dead. Only a word that has none there is cut by rule
    const CUTS = new Map((window.NOE_CUTS || []).map(([w, today, ...forms]) => [w.toLowerCase(), { l: forms.map(f => f.toLowerCase()), today }])), stems = new Map(), cutStem = x => {      // Haunted is Haunt, not Haun; Dreamer is Dream
      if (!stems.has(x)) { const m = !seamOf(x) && /^([a-z]{4,}?)(?:ed|er|or|ing|ion|al|ful|less|ness|ment|ship)$/.exec(x), s = m && (realWords.has(m[1]) || ["ed", "er", "or", "ing", "ion"].filter(end => realWords.has(m[1] + end)).length > 1 ? m[1] : m[1].at(-1) === m[1].at(-2) && realWords.has(m[1].slice(0, -1)) ? m[1].slice(0, -1) : null); stems.set(x, s && s.length > 3 ? [s] : null); }
      return stems.get(x);
    }, cutOf = x => { const c = CUTS.get(x); return c && !(c.today && curTone === "epic") ? c.l : cutStem(x); };
    const DOUBLED = /([^aeiouls])\1$/, stumble = (p, s) => /[bcdfgkpt]$/.test(p) && /^[dgkt]/.test(s) || DOUBLED.test(p) && !VOWEL.test(s[0]);      // Guardglade: Guar does it better. Barrblood: Bar does
    // Runbreath: a doubled letter that the rule cut free is one before a consonant. The list says so itself (Barr / Bar)
    const oneLetter = m => (m && DOUBLED.test(m.a) && !VOWEL.test(m.b[0]) && m.cut ? { ...m, a: m.a.slice(0, -1), w: m.a.slice(0, -1) + m.b } : m);
    // front: the first word stays whole and most of the second is kept, Proto and Delirium -> Protolirium, not Cybervest
    function blendWords(a, b, front) {
      const x = a.toLowerCase(), y = b.toLowerCase();
      if (!/^[a-z]{4,12}$/.test(x) || !/^[a-z]{4,12}$/.test(y) || x.slice(0, 4) === y.slice(0, 4)) return null;
      const sx = seamOf(x), sy = seamOf(y), cut = front ? null : cutOf(x), modern = curTone === "epic" && (CUTS.get(x) || {}).today ? CUTS.get(x).l : [], whole = p => realWords.has(p) || !CUTS.has(x);
      let best = null, beside = null;
      for (let i = 3; i <= x.length; i++) for (let j = 0; j <= y.length - 4; j++) {
        const p = x.slice(0, i), s = y.slice(j), listed = !!cut && cut.includes(p) && (p === cut[0] ? cut.length < 2 || !stumble(p, s) : stumble(cut[0], s)), wa = i === x.length, wb = j === 0, sides = listed && wb && (realWords.has(p) || !(CUTS.get(x) || {}).today), pv = VOWEL.test(p[i - 1]), sv = VOWEL.test(s[0]), o = p + s;
        if (front && (!wa || wb || s.length < 6 || s.length / y.length < 0.7)) continue;
        if (cut && !wa && !listed || !wa && modern.includes(p)) continue;      // Deli is not for Epic, by the list or by the rule
        // Guardspark: two words side by side, each as it is
        if (sides && y.length <= 7 && p.slice(-1) !== s[0] && p.length + s.length <= 12 && !realWords.has(o) && !RUDE.test(o) && beats(o) <= 4) { const score = (whole(p) ? 2.6 : 2.4) + (/[lnrs]$/.test(p) || pv !== sv ? 0.3 : 0) - Math.max(0, o.length - 9) * 0.12; if (!beside || score > beside.score) beside = { w: cap(o), a: cap(p), b: s, score, listed, cut: !wa && !CUTS.has(x) }; continue; }
        if ((wa && wb) || (wa && i > 6) || (wb && y.length > 7) || (pv && sv) || (!sv && !ONSET.test(s)) || (!pv && !sv && !/[lnrs]$/.test(p)) || !VOWEL.test(p)) continue;
        const meet = j && y[j - 1] === p[i - 1];      // a letter they share: Voi(d) and Amb(i)tion
        if (!wa && !listed && (x.length < 6 || (sx && i !== sx) || (i < 4 && !meet && i !== sx) || /s$/.test(x) || /^(?:th|sh|ch|ph|ck|qu|wh)$/.test(x.slice(i - 1, i + 1)))) continue;
        if (!wb && (y.length < 6 || (sy && j !== sy) || s.length / y.length < 0.55 || (!sv && !VOWEL.test(y.slice(0, j))) || /^(?:th|sh|ch|ph|ck|qu|wh)$/.test(y.slice(j - 1, j + 1)))) continue;
        if (!wa && !listed && !pv && ((/[^aeiouy]{2}$/.test(p) && !CODA.test(p)) || x[i] === p[i - 1])) continue;
        if (!listed && i !== sx && i / x.length < 0.45 || s.length / y.length < 0.5 || o.length < 6 || o.length > 12 || !listed && o.length > Math.max(x.length, y.length) + (front ? 3 : 2) || o.length >= x.length + y.length - 1) continue;
        if (BAD_JOIN.test(o.slice(Math.max(0, i - 3), i + 3)) || beats(o) > 4 || realWords.has(o) || RUDE.test(o)) continue;
        const score = (listed ? Math.max(0.7, i / x.length) : i / x.length) + s.length / y.length + (meet ? 0.9 : 0) + (j > 1 && y.slice(j - 2, j) === p.slice(-2) ? 0.7 : 0) + (!wa && x[i] === s[0] ? 0.3 : 0) + (wa || wb ? 0.35 : 0) +
          (beats(o) <= Math.max(beats(x), beats(y)) ? 0.3 : 0) + (!sv ? 0.5 : 0) + (beats(s) > 1 || wb ? 0.35 : 0) - Math.max(0, o.length - 9) * 0.12 - (!wa && pv && /[lrn]/.test(x[i]) && !VOWEL.test(x[i + 1] || "") ? 0.5 : 0);      // Whisperveil, not Whispeveil
        if (!best || score > best.score) best = { w: cap(o), a: cap(p), b: s, score, listed, cut: !wa && !CUTS.has(x) };
      }
      // Skelferno and Skelinferno both read well: either, when it can be both
      if (beside && beside.score >= BLEND_LEAST) { if (!best || best.score < BLEND_LEAST) return oneLetter(beside); const score = Math.max(best.score, beside.score); return { ...oneLetter(dice() < 0.5 ? best : beside), score }; }
      if (!best || best.score < (front ? FRONT_LEAST : BLEND_LEAST)) return null;
      if (front && best.a.slice(-1).toLowerCase() === best.b[0]) { best.b = best.b.slice(1); best.w = best.a + best.b; }      // Angelirium, not Angellirium
      return oneLetter(best);
    }
    /* A blend by other blends of the same two: Scamanra, Scarabmanra, Jamanscar. Front pieces get another front. With picks only their own words */
    function blendsAgain(r, opts) {
      const ps = (r.parts || []).filter(p => p.word), flatWord = p => p.word.toLowerCase(), the = /^The[A-Z]/.test(r.name) ? "The" : "";
      if (ps.length !== 2 || ps.some(p => p.source && /^(?:own|quote)$/.test(p.source.cat)) || r.name.slice(the.length).toLowerCase() !== flatWord(ps[0]) + flatWord(ps[1]) || splitCamel(r.name.slice(the.length)).length > 1) return [];
      const picks = new Set(opts.chips || []), silly = opts.tone !== "epic", taken = r.name.slice(the.length).toLowerCase();
      const words = p => {
        const full = cap(p.whole || p.word), e = p.source && byId.get(p.source.id), l = new Set([full]);
        if (e && e.cat !== "class") { for (const x of phraseOf(e)) l.add(x.w); for (const t of e.tokens) if (!t.loose && !t.meta && e.full.includes(t.w)) l.add(t.w); }
        if (!(p.source && picks.has(p.source.id))) for (const x of SYN.get(full) || []) l.add(x);
        return [...l].filter(w => /^[A-Z][a-z]{3,11}$/.test(w) && !mixBad(w) || w === full);
      };
      const out = [], put = (w, score) => { if (w && w.toLowerCase() !== taken && w.length >= MIN_LEN && the.length + w.length <= MAX_LEN && !RUDE.test(w) && !blocked(w) && !out.some(x => x[0] === the + w)) out.push([the + w, score + dice() * 0.8]); };
      const [a, b] = ps, B = words(b);
      if (!a.source) {
        for (const f of (silly ? FORES.concat(FORES_TODAY) : FORES).filter(f => f !== a.word).sort(() => dice() - 0.5).slice(0, 40)) for (const w of B) { const m = blendWords(f, w, true); if (m) put(m.w, m.score + 0.6); else { const j = foreJoin(f, w); if (j && !BAD_JOIN.test((f.slice(-3) + w.slice(0, 3)).toLowerCase())) put(j, 2); } }
      } else {
        const A = words(a), swap = [[A, B], [B, A]];
        for (const [x, y] of swap) for (const u of x) for (const v of y) if (!sameSaid(u, v) && !sameSaid(v, u)) { const m = blendWords(u, v); if (m) put(m.w, m.score); }
        const full = p => cap(p.whole || p.word), u = full(a), v = full(b);
        if (wholeOk(u) && wholeOk(v) && u !== v && dice() < 0.6) put(u + v, 2.4);      // the two as they are: ScarabJamanra
      }
      out.sort((x, y) => y[1] - x[1]);
      const got = [], ends = new Map();      // not four that begin or end the same
      for (const [w] of out) { const k = [w.slice(the.length, the.length + 4), w.slice(-4).toLowerCase()]; if (k.some(x => (ends.get(x) || 0) > 1)) continue; k.forEach(x => ends.set(x, (ends.get(x) || 0) + 1)); got.push(w); }
      return got.slice(0, 5);
    }
