    /* Dreadfrost and Skelferno, made straight from the words of the pick, the class or anything in the game: no searching */
    function sidesFor(c) {      // [the word before, the word after]
      const of = e => { const p = { ...knitParts(e, c), e }, t = turnOf(e), l = t ? [...t.words].filter(w => okWord(w) && w.length > 2 && !mixBad(w)) : []; 
        if (l.length) return { ...p, a: [], o: [], w: [], n: l.map(w => ({ w })) };
        const told = c.picks && c.picks.length < 2 && c.picks[0] === e && byWords(e, c.game); if (told) return { ...p, o: [], n: told.map(w => ({ w })) };
        for (const { w } of phraseOf(e)) if (!(w === "Master" && e.cat === "boss") && w.length > 3 && w.length < 10 && okWord(w) && !mixBad(w)) (isAdjective(w) ? p.a : p.n).push({ w, named: true }, { w, named: true });      // every word of its name gets its turn
        return p;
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
      const f = pick(c.tone !== "epic" && dice() < 0.15 ? FORES_TODAY : FORES), joined = foreJoin(f, x.w), name = joined && (x.name || THEMES.NAMES.has(x.w)) ? f + x.w : joined, src = sourceOf(p.src(x.w)), m = src && dice() < 0.6 && /^[A-Z][a-z]{6,}$/.test(x.w) && !/(?:ness|ist)$/.test(x.w) ? blendWords(f, x.w, true) : null;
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
    const VOW_KIN = ["Widow", "Bride", "Heir", "Orphan", "Kin", "Martyr"], VOW_TO = ["SwornTo", "WedTo", "HeirOf", "OathTo", "OwedTo", "BoundTo", "GivenTo", "KeeperOf"], VOW_OWE = ["Debt", "Tithe", "Oath", "Vow", "Bargain", "Penance"];
    const HURTS = Object.fromEntries("fire:Burnt Scorched Kindled|cold:Frozen Chilled|lightning:Struck Shocked|poison:Poisoned|curse:Cursed Hexed|chaos:Corrupted Cursed|bleed:Bloodied|undead:Buried Raised|corpse:Buried Raised|minion:Raised Summoned|hunt:Hunted Stalked|sea:Drowned|holy:Blessed Judged|night:Haunted|heist:Robbed|war:Conquered|madness:Haunted|trial:Judged|beast:Devoured Hunted|physical:Broken|trap:Snared|leech:Drained|betrayal:Betrayed|vaal:Sacrificed Corrupted|sacrifice:Sacrificed|spirit:Haunted|royal:Crowned|sun:Blinded|void:Devoured|forge:Forged"
      .split("|").map(x => x.split(":")).map(([k, v]) => [k, v.split(" ")]));
    const VOW_GODS = { fire: ["Ngamahu", "Solerai", "Xoph"], cold: ["Tul"], lightning: ["Valako", "Esh"], sea: ["Tasalio"], war: ["Tukohama"], nature: ["Tawhoa"], chaos: ["Chayula"] };
    // One word of the pick turned into who does it: Radiant Grief -> RadiantGriever
    const TRADES = Object.fromEntries("Grief:Griever|Sorrow:Mourner|Mourning:Mourner|Lament:Lamenter|Death:Reaper|Blood:Bleeder|Dream:Dreamer|Dreams:Dreamer|Song:Singer|Dance:Dancer|Hunt:Hunter|War:Warmonger|Oath:Oathkeeper|Vow:Vowkeeper|Ruin:Ruiner|Slaughter:Slaughterer|Murder:Murderer|Theft:Thief|Gambit:Gambler|Judgement:Judge|Doom:Doombringer|Treachery:Traitor|Betrayal:Betrayer|Harvest:Harvester|Torment:Tormentor|Conquest:Conqueror|Rebellion:Rebel|Devotion:Devotee|Defiance:Defier"
      .split("|").map(x => x.split(":")));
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
    // A relative has to be known by its word: Keelhaul and Kaom are, the Queen of Queen of the Forest is not
    const kinWord = s => { const w = shortWord(s); return w && (!/^(?:unique|notable|keystone)$/.test(s.cat) || THEMES.NAMES.has(w) || s.name.replace(/^The /, "") === w) ? w : null; };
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
      return way > 0.85 && o.name ? mixName("stack", ownerForm(o.w) + run, [[o.w, y], ...own], c.recent, true) : mixName("stack", run + (way > 0.7 && o.name ? "Of" : "") + o.w, [...own, [o.w, y]], c.recent, true);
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
      return way > 0.85 ? mixName("stack", ownerForm(o.w) + run, [[o.w, y], ...words], c.recent, true) : mixName("stack", run + (way > 0.7 ? "Of" : "") + o.w, [...words, [o.w, y]], c.recent, true);
    }
    const mixTale = kind => c => (c.picks && c.picks.length > 1 && !c.picks.some(e => ["meta", "build", "quote", "class"].includes(e.cat)) ? MIX[kind]({ ...c, picks: shuffled(c.picks).slice(0, curClass && c.picks.length > 2 && (kind === "image" || kind === "deed") && dice() < 0.22 ? 2 : 3), capsule: !!curClass }) : null);      // now and then the capsule takes the place of a third pick
    /* ---------- What the game itself ties to a pick: who drops it, whose body it was, where they live, what it supports, what it is made on. Closest first ---------- */
    yield;
    const keepIn = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
    const bondsSeen = new Map(), byName = new Map(), bossAt = new Map(), dropFrom = new Map(), dropsOf = new Map();
    for (const e of entries) if (e.cat !== "quote" && e.cat !== "mtx") keepIn(byName, e.name, e);
    yield;
    {
      const places = new Map(entries.filter(e => e.cat === "place").map(p => [p.name.toLowerCase().replace(/^the /, ""), p]));
      for (const e of entries) if (e.cat === "boss" && e.desc) {
        const m = /^Boss of (?:the )?(.+)$/i.exec(e.desc) || /^(.+?) map boss$/i.exec(e.desc), p = m && places.get(m[1].toLowerCase().replace(/^the /, ""));
        if (p) { keepIn(bossAt, p.id, e); keepIn(bossAt, e.id, p); }
      }
      const tie = (who, item) => { keepIn(dropFrom, item, who); keepIn(dropsOf, who, item); };
      for (const [who, l] of Object.entries((typeof window !== "undefined" && window.NOE_DROPS) || {})) for (const n of l) tie(who, n);
      for (const row of PEOPLE.viscera.split(";")) { const [who, l] = row.split("="); if (l) for (const n of l.split("|")) tie(who, n); }
    }
    // The word a thing goes by beside another: Sirus, Ogham, Cyclone
    const COMPANY_DULL = wordsThatAre("dull of company");
    function companyWord(x) {
      const o = mixNoun(x), w = o && o.w;
      return w && okWord(w) && w.length <= 11 && !COMPANY_DULL(w) && (o.name || known(w)) ? { w, name: o.name } : null;
    }
    // What has several words can be told by any good one of them: Blood Feud by Blood or Feud, Settlers of Kalguur by Settlers or Kalguur
    const goodSeen = new Map();
    function goodWords(x) {
      let l = goodSeen.get(x.id);
      if (!l) {
        const end = atlasIds.has(x.id) || x.cat === "league" ? x.name.split(/[ -]/).pop() : "", proper = t => t.pos === "p" && x.cat !== "beast";
        l = NO_PHRASE.has(x.cat) ? [] : x.tokens.filter(t => (t.pos === "n" || t.pos === "p") && !t.derived && !t.loose && !t.silly && t.w.length > 2 && t.w.length <= 11 && okWord(t.w) && !mixBad(t.w) && !NOT_THING(t.w) && !HEAD_BAD(t.w.toLowerCase()) && !COMPANY_DULL(t.w) && (t.w === end || x.cat === "league" || proper(t) || known(t.w))).map(t => ({ w: t.w, name: THEMES.NAMES.has(t.w) || proper(t) }));
        if (x.cat === "league") for (const w of LEAGUE_TAGS[x.name] || []) if (/^[A-Z][a-z]{3,}$/.test(w) && w !== "Forbidden" && x.name.split(" ").includes(w) && !l.some(y => y.w === w)) l.push({ w, name: true });      // what players call it: Abyssal, Rise
        goodSeen.set(x.id, l);
      }
      return l;
    }
    let contentSeen = null; const homeSeen = {};
    function homeOf(game) {      // which monsters live where, both ways round
      if (homeSeen[game]) return homeSeen[game];
      const homes = homeSeen[game] = new Map(), other = game === "1" ? "2" : "1";
      const foes = new Map(entries.filter(x => ["boss", "monster", "beast"].includes(x.cat) && x.game !== other).map(x => [x.name, x])), spots = new Map(entries.filter(x => x.cat === "place" && x.game !== other).map(x => [x.name, x]));
      for (const row of ((typeof window !== "undefined" && window.NOE_HOMES) || "").split(";").filter(Boolean)) { const i = row.indexOf(":"), p = row[0] === game && spots.get(row.slice(1, i)); if (p) for (const n of row.slice(i + 1).split(",")) { const m = foes.get(n); if (m) { keepIn(homes, p.id, m); keepIn(homes, m.id, p); } } }
      return homes;
    }
    function atlasTied(e, v, all) {
      if (!contentSeen) contentSeen = new Map();
      if (!contentSeen.has(v)) {
        const ties = new Map(), CATS = ["league", "boss", "god", "place", "mechanic", "currency", "mechitem"], names = new Map(), add = (a, b, w) => { if (a && b && a !== b) keepIn(ties, a.id, [b, w]); };
        for (const x of entries) if (CATS.includes(x.cat) && (x.game === "b" || x.game === v)) { const y = names.get(x.name); if (!y || CATS.indexOf(x.cat) < CATS.indexOf(y.cat)) names.set(x.name, x); if (x.cat === "league") names.set("league " + x.name, x); }
        for (const [key, at] of atlasOf) if (key[0] === v) {
          at.signs.forEach((k, i) => { const t = atlasTies[v].get(k); if (!t) return; for (const n of t.leagues) { const l = names.get("league " + n); add(at.e, l, i ? 4 : 10); add(l, at.e, 2); } for (const n of t.names) { const x = names.get(n); add(at.e, x, i ? 2 : 5); add(x, at.e, 1); } });
          for (const x of at.near) add(at.e, x, 2);
        }
        // Every kind of strongbox with the passives about strongboxes, closest to the ones that name it
        const passives = [...atlasOf].filter(([key, at]) => key[0] === v && at.signs.includes("strongbox")).map(([, at]) => at.e), boxes = entries.filter(x => x.cat === "mechanic" && (x.game === "b" || x.game === v) && /^(?:Strongbox|Unique strongbox)\b/.test(x.desc || "")), exact = new Map(((typeof window !== "undefined" && window.NOE_ATLAS_BOXES) || "").split("|").filter(r => r[0] === v).map(r => { const [n, l] = r.slice(2).split(":"); return [n, l.split(",")]; }));
        for (const x of boxes) for (const at of passives) { const l = exact.get(at.name), own = l && (l.includes(x.name) || l[0] === "unique" && /^Unique/.test(x.desc)); add(x, at, own ? 9 : 1.5); add(at, x, own ? (l[0] === "unique" ? 1.5 : 5) : l ? 0.1 : 0.4); }
        contentSeen.set(v, ties);
      }
      const l = contentSeen.get(v).get(e.id) || [], many = e.cat === "league" ? l.filter(([x]) => atlasIds.has(x.id)).length : 0;      // a league with three passives shows them as often as one with twelve
      return (all ? l : shuffled(l).slice(0, 24)).map(([x, w]) => [x, many && atlasIds.has(x.id) ? Math.max(w, 24 / many) : w]);
    }
    const BOND_USES = 12;      // these are a dozen of each group. A tree has two thousand passives, so others get their turn
    function bondsOf(e, game) {
      const key = game + "|" + e.id;
      const kept = bondsSeen.get(key); if (kept && (kept.uses = (kept.uses || 0) + 1) < BOND_USES) return kept;
      const out = [];
      for (const [x, , rel, weight] of nearRow(e, game, 60)) if (!["quote", "class", "mtx"].includes(x.cat)) { const ws = goodWords(x).filter(v => !e.full.toLowerCase().includes(v.w.toLowerCase())), o = ws[0] || companyWord(x); if (o && !e.full.toLowerCase().includes(o.w.toLowerCase())) out.push({ rel, x, w: o.w, name: o.name, weight, ws }); }
      // Little is tied to an essence or a runegraft: those most like it
      const like = out.length >= 5 ? [] : siblings(e, game).slice(0, 12), rel = out.length >= 5 || !TABLES[e.cat] ? [] : groupsOf(e, game).filter(g => /^(?:related|mechanics|rewards|maker)$/.test(g.cell) && g.why && !g.people).map(g => (byName.get(g.why) || []).find(x => x !== e && !x.hidden && (x.game === "b" || x.game === game))).filter(Boolean);
      for (const x of new Set([...rel, ...like])) if (!out.some(b => b.x === x)) { const o = goodWords(x).find(v => !e.full.toLowerCase().includes(v.w.toLowerCase())) || companyWord(x); if (o && !e.full.toLowerCase().includes(o.w.toLowerCase())) out.push({ rel: "kin", x, w: o.w, name: o.name, weight: 0.05, ws: [o] }); }
      if (bondsSeen.size > 300) bondsSeen.clear();
      bondsSeen.set(key, out);
      return out;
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
    function pairTale(c) {      // two picks together: by what ties them if something does, else side by side
      const l = shuffled(c.picks || []).filter(x => !["meta", "build", "quote", "class", "mtx", "expansion"].includes(x.cat)), [x, a] = c.tie ? [c.tie.x, c.tie.a] : l;
      if (!a) return null;
      const tie = c.tie || a.cat !== "own" && bondsOf(a, c.game).find(b => b.x === x), p = mixNoun(x), q = mixNoun(a), rel = tie ? tie.rel : "kin";
      if (!p || !q || !okWord(p.w) && x.cat !== "own" || !okWord(q.w) && a.cat !== "own" || sameSaid(p.w, q.w) || sameSaid(q.w, p.w)) return null;
      let form = pick((c.tone === "silly" || (c.tone === "mixed" && dice() < 0.35) ? COMPANY_JOKES : COMPANY)[rel]);
      if ((p.name || q.name) && /The|My/.test(form)) form = form.replace(/(?:The|My)(?=\{)/g, "");
      if (/^\{o/.test(form) && !p.name) form = form.replace("{o}", "{x}");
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
      const many = w => /[^su]s$/.test(w) && !THEMES.NAMES.has(w), lead = /^\{x/.test(form) ? b.w : o.w;
      if (many(lead) && /\}(?:Haunts|Prowls|Rules|Hides|Fears|Kneels|Guards|Remembers|Dreams|Owns|Rents|Owes|Needs|Carries|Blames|WasOnce|IsJust)/.test(form)) return null;
      const name = form.replace("{t}", "To").replace("{f}", "Of").replace("{o}", ownerForm(b.w)).replace("{p}", ownerForm(o.w)).replace("{x}", b.w).replace("{a}", o.w), words = [[b.w, b.x], [o.w, e]];
      return mixName("company", name, name.indexOf(b.w) < name.indexOf(o.w) ? words : words.reverse(), c.recent);
    }
