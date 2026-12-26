    /* Two or three picks in the shape of a real line: "Time erodes all progress" -> KaomErodesMana, "Death waits for the king" -> ManaWaitsForKaom; or of a name with
       a look: MoltenManaOfKaom. A picked line takes the others in: YoullNeedLuckForKaom */
    function togetherTale(c) {
      const l = shuffled([...c.picks].sort((a, b) => (b.cat === "own") - (a.cat === "own")).slice(0, 3)), line = l.filter(e => e.cat === "quote");
      if (l.length < 2 || line.length > 1 || l.some(e => e.cat === "class")) return null;
      slotsOf(c.game);
      // A quote, a joke, a build or a league beside another pick, seen by the class: LuckAndHexForKitava. The other patterns leave the class out of these
      if (curClass && !PLAIN(l) && dice() < (line.length ? 0.5 : 0.7)) for (let k = 0; k < 12; k++) {
        const r = fuseTale(c.game, c.recent, c.picks, c.eyes), ws = r && r.parts.map(p => [p.word, p.source && byId.get(p.source.id)]);
        if (!r || ws.some(w => !w[1]) || ws.map(w => w[0]).join("").length < r.name.length - 5 || !l.every(e => ws.some(w => w[1] === e))) continue;
        const t = addRest(r.name, ws, [knitClass(c)], c, true), made = t && t.words.every(w => w[1]) && mixName("rest", t.name, t.words, c.recent);
        if (made) return made;
      }
      const wordsOf = e => {
        const named = ["meta", "build", "expansion", "league"].includes(e.cat), o = e.cat === "own" ? { w: e.name, name: true } : named ? (w => w && { w, name: true })(shortWord(e, true)) : mixNoun(e), out = o && okWord(o.w) ? [{ w: o.w, name: calledSo(o.w, o.name || THEMES.NAMES.has(o.w), e), src: e }] : [];
        return named || e.cat === "own" || ["boss", "god"].includes(e.cat) || out.length && dice() < 0.7 ? out : out.concat(wordsFor(e, c.game).slice(0, 12));
      };
      const all = l.filter(e => e.cat !== "quote").map(e => ({ e, words: wordsOf(e) }));
      if (all.some(x => !x.words.length)) return null;
      if (line.length) return pickedLine({ ...c, e: line[0] }, all);
      const P = shapesOf(), ref = x => ({ id: (x.real || x).id, name: x.name, cat: x.cat }), here = x => x.game === "b" || x.game === c.game;
      if (!P.acts) {
        P.acts = [];
        for (const q of entries) if (q.cat === "quote" && q.name.length < 40 && !/[^A-Za-z' ]/.test(q.name)) {
          const m = /^(?:(?:the|my|your|his|her|our|a|an) )?([A-Za-z]{3,}) ([a-z]{3,})((?: (?:to|from|upon|in|on|for|with|through|into|against|before|beneath|after|over|like))?)(?: (the|my|your|his|her|our|their|all|no|a|an))? ([a-z]{3,})$/i.exec(q.name);
          if (!m || !lineSlots.things.has(m[1].toLowerCase()) | !(lineSlots.things.has(m[5]) || lineSlots.things.has(m[5].replace(/s$/, ""))) || CUT_THIN.test(m[1]) || CUT_THIN.test(m[5]) || CUT_NOT.test(m[2])) continue;
          const many = isPlural(m[1]);
          if (/^turns?$/.test(m[2]) && m[3].trim() === "in") continue;      // the tide turns in our favour
          if (!(many ? CUT_MANY : CUT_ONE).test(m[2]) || /^(?:will|shall|must|can|cannot|never|has|have|slowly)$/.test(m[2]) || /^(?:is|was|are|were)$/.test(m[2]) && !m[3] && !/^(?:my|your|the|no)$/i.test(m[4] || "")) continue;
          if (!m[3] && /^(?:comes?|falls?|goes|go|rises?|dies?|die|waits?|sleeps?|arrives?|lingers?)$/.test(m[2])) continue;      // nothing comes something
          P.acts.push({ q, many, verb: m[2], prep: m[3].trim(), det: /^(?:my|your|no)$/i.test(m[4] || "") ? m[4] : "" });
        }
      }
      for (let i = 0; i < 24; i++) {
        const o = shuffled(all).map(x => pick(x.words)), [A, B, C] = o, much = w => w.name || isPlural(w.w) || UNCOUNTED(w.w) || MUCH.test(w.w), bits = [];
        if (o.some((x, j) => o.some((y, k) => k < j && sameSaid(x.w, y.w)))) continue;
        const add = (t, src) => t && bits.push({ t: cap(t), src });
        let from;
        if (dice() < 0.8) {
          const s = pick(P.acts); if (!s || !here(s.q) || used2.includes(s.q.id) || c.tone === "epic" && SALTY.test(s.q.full)) continue;
          const many = isPlural(A.w) && !(A.name && /^(?:boss|god|own|class)$/.test(A.src.cat)), v = many === s.many ? s.verb : flip(s.verb, many); if (!v) continue;
          from = s.q;
          if (C && dice() < 0.5) { if (!C.name) continue; add(ownerForm(C.w), C.src); } else if (!much(A) && dice() < 0.7) add("The", s.q);
          add(A.w, A.src); if (C && bits.length < 2) { add("And", null); add(C.w, C.src); if (!many) continue; }
          add(v, s.q); add(s.prep, s.q); if (s.det && !B.name) add(s.det, s.q); else if (!much(B)) add("The", s.q); add(B.w, B.src);
        } else {
          const s = pick(P.theme.get(pick(A.src.themes.filter(t => P.theme.has(t)))) || P.all); if (!s || !s.look || !here(s.e) || A.name) continue;
          from = s.e; add(s.look, s.e); add(A.w, A.src); if (C) { if (!B.name) continue; add("Of", null); add(ownerForm(B.w), B.src); add(C.w, C.src); } else { add("Of", null); if (!much(B)) add("The", null); add(B.w, B.src); }
        }
        const name = bits.map(x => lettersOnly(x.t)).join("");
        if (name.length > MAX_LEN || name.length < MIN_LEN || wholeLines.has(name.toLowerCase()) || c.recent.has(name.toLowerCase()) || !valid(name, [{ w: A.w, pos: "n", src: A.src }, { w: B.w, pos: "n", src: B.src }], {})) continue;
        used2.push(from.id); if (used2.length > 30) used2.shift();
        const parts = []; for (const x of bits) { const p = parts[parts.length - 1]; if (p && p.src === x.src) p.word += lettersOnly(x.t); else parts.push({ word: lettersOnly(x.t), src: x.src }); }
        return { name, template: "told-together", pattern: null, parts: parts.map(p => ({ word: p.word, source: p.src ? ref(p.src) : null })), variants: variants(name, splitCamel(name), { id: "quote" }) };
      }
      return null;
    }
    const used2 = [];
    // The words of a pick that can go into a line: its name now and then, else what it is about
    function wordsFor(e, game) {
      const o = mixNoun(e), n = [...new Set(mixWords(e, game).n)].filter(w => w.length < 11 && !REMAKE_DULL.test(w)).map(w => ({ w, name: false, src: e })), own = o && okWord(o.w) ? [{ w: o.w, name: calledSo(o.w, o.name, e), src: e }] : [];
      return n.concat(...Array.from({ length: Math.max(1, Math.round(n.length / 3)) }, () => own));
    }
    // One line with a word put in. w: { w, name, src }
    function fillLine(s, w, recent, tone, themes) {
      if ((tone === "epic" && s.salty) || linesSaid.includes(s.q.id)) return null;
      const head = w.head || splitCamel(w.w).pop(), many = isPlural(w.head || w.w) && !w.name, fits = s.spots.filter(p => p.who || (w.name ? !p.many || p.i === s.ws.length - 1 : !!p.many === many)), near = fits.filter(p => p.themes && p.themes.some(t => themes.has(t))), p = fits.length ? pick(near.length ? near : fits) : null;
      if (!p) return null;
      const before = s.ws.slice(0, p.i), after = s.ws.slice(p.i + 1);
      if (w.name && p.det && p.det !== "no") before.pop();
      else if (p.who && !w.name) before.push("The");
      else if (/^an?$/.test(p.det || "") && UNCOUNTED(head)) before.pop();
      else if (!p.det && !p.who && !w.name && !many && !UNCOUNTED(head)) before.push("The");
      else if (/^an?$/.test(p.det || "")) before[before.length - 1] = vowelSound(w.w) ? "An" : "A";
      const a = before.join(""), b = after.join(""), name = a + w.w + b; if (w.both && (b || (/Of/.test(a) && w.both[1][0] === "Of"))) return null;
      if (!a && !b || name.length > MAX_LEN || recent.has(name.toLowerCase()) || (a + b).toLowerCase().includes(w.w.toLowerCase()) || splitCamel(a + b).some(x => x.length > 4 && x.slice(0, 5) === w.w.slice(0, 5)) || splitCamel(a + b).filter(x => !/^(?:The|My|Your|A|An|Of|To)$/.test(x)).length < 1) return null;
      const ref = x => ({ id: (x.real || x).id, name: x.name, cat: x.cat }), parts = [...(a ? [{ word: a, source: ref(s.q) }] : []), ...(w.both ? w.both.map(([x, src]) => ({ word: x, source: src ? ref(src) : null })) : [{ word: w.w, source: ref(w.src) }]), ...(b ? [{ word: b, source: ref(s.q) }] : [])];
      if (!valid(name, [{ w: w.w, pos: "n", src: w.src }, { w: (a || b) + "line", pos: "n", src: s.q }], {})) return null;
      linesSaid.push(s.q.id);
      if (linesSaid.length > 60) linesSaid.shift();
      return { name, template: "told-voice", pattern: null, parts, variants: variants(name, splitCamel(name), { id: "quote" }) };
    }
    /* How a line opens, and what else could follow: "Give me all that you are" -> GiveMeAllTheFire. After the bar, with whom the class serves: GiveTheKingAllTheFire.
       {a} the word, {m} a word there can be more of, {p} TheKing, {s} TheKings */
    const LINE_OPENS = [["give me", "GiveMeThe{a} GiveMeAllThe{m} GiveMeMore{m}|Give{p}The{a} Give{p}AllThe{m} Give{p}{a}"], ["(?:show me|let me see|let's see)", "ShowMeThe{a} LetMeSeeThe{a}|Show{p}The{a}"], ["(?:bring|bring me|fetch)", "BringMeThe{a} BringMore{m}|Bring{p}The{a} Bring{p}{a}"],
      ["i need", "INeedMore{m} INeedThe{a} AllINeedIs{m}|{p}NeedsMore{m} {p}NeedsThe{a}"], ["(?:i want|i require|i crave)", "IWantThe{a} ICraveMore{m}|{p}WantsThe{a} {p}CravesMore{m}"], ["i am", "IAmThe{a} IAmTheLast{a} IAmYour{a}|IAm{s}{a}"], ["we are", "WeAreThe{a} WeAreAll{m}|WeAre{s}{a}"],
      ["you are", "YouAreTheLast{a} YouAreNo{a}|YouAre{s}{a}"], ["i fear", "IFearNo{a} IFearOnlyThe{a}|{p}FearsNo{a}"], ["(?:back|return) to", "BackToThe{a} ReturnToThe{a}|Return{a}To{p} BackTo{s}{a}"], ["let the", "LetThe{a}Rise LetThe{a}Decide LetThe{a}In|Let{p}HaveThe{a} LetThe{a}Serve{p}"],
      ["for the", "ForThe{a} ForTheLast{a}|AllThe{m}For{p} The{a}For{p}"], ["by the", "ByThe{a}ISwear SwornByThe{a}|ByThe{a}Of{p}"], ["at last", "AtLastThe{a} TheLast{a}AtLast|AtLast{s}{a}"], ["behold", "BeholdThe{a} BeholdMy{a}|Behold{s}{a}"], ["(?:drown|drowned|burn|rot|bathe) in", "DrownInThe{a} RotInThe{a}|DrownIn{s}{a}"],
      ["feel", "FeelThe{a} FeelMy{a}|FeelThe{a}Of{p} Feel{s}{a}"], ["(?:taste|savour)", "TasteTheirOwn{a} TasteMy{a}|Taste{s}{a}"], ["i call", "ICallThe{a} ICallUponThe{a}|ICall{s}{a}"], ["your blood", "YourBloodMy{a} YourBloodForThe{a}|YourBloodFor{s}{a}"], ["(?:keep|hold)", "KeepThe{a}Close KeepThe{a}|KeepThe{a}For{p}"],
      ["don't let", "DontLetThe{a}Out DontLetThe{a}Die|DontLet{p}Know{a}"], ["one more", "OneMore{a} JustOneMore{a}|OneMore{a}For{p}"], ["(?:fall|kneel|bow|wither|scatter|cower) before", "KneelBeforeThe{a} FallBeforeMy{a}|KneelBefore{s}{a}"], ["(?:feed|feast)", "FeedThe{a} FeedMeThe{a} FeastOnThe{a}|FeedThe{a}To{p} Feed{p}The{a}"],
      ["i will", "IWillBeThe{a} IWillKeepThe{a}|IWillServe{s}{a}"], ["i shall", "IShallBeThe{a} IShallClaimThe{a}|IShallServe{p}"], ["time to", "TimeToFeedThe{a} TimeForMore{m}|TimeToFeed{s}{a}"], ["death", "DeathIsMy{a} DeathByThe{a}|DeathBy{s}{a}"], ["where", "WhereIsMy{a} WhereDidThe{a}Go|WhereIs{s}{a}"], ["(?:fear|beware)", "FearThe{a} BewareMy{a}|Fear{s}{a}"],
      ["(?:come|come to)", "ComeToThe{a} ComeTasteThe{a}|ComeTo{s}{a}"], ["(?:no one|nothing|none|no)", "NoOneOutrunsThe{a} NothingButThe{a}|NoOneTouches{s}{a}"], ["i serve|serve", "IServeThe{a}|IServe{s}{a}"], ["embrace", "EmbraceThe{a} EmbraceMy{a}|Embrace{s}{a}"], ["(?:i have|i've)", "IHaveBecomeThe{a} IHaveSeenThe{a}|IHaveSeen{s}{a}"], ["the (?:last|final|first)", "TheFinal{a}|TheFinal{a}Of{p}"]]
      .map(([re, l]) => ({ re: new RegExp("^(?:" + re + ")\\b", "i"), mine: l.split("|")[0].split(" "), theirs: l.split("|")[1].split(" "), by: new Map(), all: [] }));
    let opened = false;
    /* The words in the middle of a line, each with somebody or something else: "Keep her entertained, exile" -> EntertainedLycia, "You are unworthy" -> UnworthyPiety,
       "I will not forgive" -> ForgiveLycia, NeverForgiveLycia, "All things wither" -> LyciaWithers, "You barely" -> BarelyTemplar */
    const LINE_WORDS = {
      // how somebody is: only people and creatures
      mood: "entertained bored unimpressed pleased amused scorned wronged betrayed doomed damned deceived enraged humbled honoured exiled hunted haunted tormented tortured unshackled invigorated emboldened deranged perplexed embarrassed humiliated banished disheartened unsatisfied satisfied unaided uncivilised unabashed unforgiven jinxed flattered tricked fooled confused troubled infected blinded " +
        "abandoned disciplined adored feared depraved renowned untamed wretched unworthy greedy angry proud foolish unyielding clever busy lovely friendly sorry evil",
      // how something is: anything
      look: "cursed forgotten forsaken unleashed unseen unbroken unwanted unfinished unbound awakened corrupted anointed silenced crowned beloved shrouded wicked sullied devoured accursed sacred twisted trapped buried crushed burned rotted endless worthless inevitable brittle deadly nasty dirty shiny perfect secret raging blazing revolting shining flaming rotting blinding unrelenting unending disappointing",
      // what a line tells somebody to do: with somebody or something behind it
      order: "forgive slay regret endure await consume remember resist seek deserve offer outlive forget trust embrace behold avenge mourn defy witness obey", never: "forgive regret trust forget resist deserve",
      does: "wither endure succumb await hunger suffer wait return fail listen linger remember rise yield perish obey tremble", jest: "barely probably hardly certainly simply absolutely really"
    };
    const CREATURES = new Set(["class", "boss", "god", "monster", "beast"]), JOKED = /^(?:clever|busy|lovely|friendly|sorry|nasty|dirty|shiny|disappointing|promising|embarrassed|jinxed|bored|fooled|tricked)$/;
    let midLines = null;
    function stateTale(c, word) {
      if (word.both || !word.src || isAdjective(word.w)) return null;
      if (!midLines) {
        midLines = {}; const kinds = new Map();
        for (const k in LINE_WORDS) { midLines[k] = new Map(); if (k !== "never") for (const w of LINE_WORDS[k].split(" ")) keepIn(kinds, w, k); }
        for (const q of entries) if (q.cat === "quote" && / /.test(q.name)) for (const w of new Set(q.name.toLowerCase().split(/[^a-z']+/))) for (const k of kinds.get(w) || []) keepIn(midLines[k], w, q);
      }
      const last = splitCamel(word.w).pop(), many = !word.name && isPlural(last), folk = word.name && (THEMES.NAMES.has(word.w) || ["boss", "god"].includes(word.src.cat)) || CREATURES.has(word.src.cat) && (word.src.cat !== "class" || word.src.name === word.w), the = word.name || many || MUCH.test(last) || UNCOUNTED(last) ? "" : "The";
      const kind = pickWeighted(["mood", "look", "order", "does", "jest"], k => ({ mood: folk && !many ? 4 : 0, look: many || !folk ? 3 : 2, order: 2, does: folk ? 1.2 : 0.8, jest: c.tone === "epic" || !folk || many ? 0 : c.tone === "silly" ? 1 : 0.4 })[k]);
      const here = q => q.game === "b" || q.game === c.game, mine = q => curClass && (q.desc || "").toLowerCase().includes(curClass + " line"), all = [...midLines[kind]].filter(([w]) => c.tone !== "epic" || !JOKED.test(w)).map(([w, l]) => [w, l.filter(here)]).filter(([, l]) => l.length), own = all.filter(([, l]) => l.some(mine));
      const s = pick(own.length > 2 && dice() < 0.35 ? own : all);
      if (!s) return null;
      const q = pick(s[1].some(mine) ? s[1].filter(mine) : s[1]), w = cap(s[0]), never = kind === "order" && LINE_WORDS.never.split(" ").includes(s[0]) && dice() < 0.5, ref = x => ({ id: (x.real || x).id, name: x.name, cat: x.cat });
      const a = kind === "does" ? the : (never ? "Never" : "") + w + (kind === "order" ? the : ""), b = kind !== "does" ? "" : many ? w : w + (/(?:s|sh|ch|x)$/.test(w) ? "es" : "s"), name = a + word.w + b;
      if (name.length > MAX_LEN || c.recent.has(name.toLowerCase()) || fullNames.has(name.toLowerCase()) || sameSaid(w, word.w) || kind === "look" && THEMES.themesOfWord(w).some(t => THEMES.themesOfText(splitCamel(word.w).join(" ")).includes(t)) || !valid(name, [{ w, pos: kind === "mood" || kind === "look" ? "a" : "n", src: q }, { w: word.w, pos: "n", src: word.src }], {})) return null;
      return { name, template: "told-state", pattern: null, parts: [...(a && a !== "The" || !b ? [{ word: a, source: ref(q) }] : a ? [{ word: a, source: null }] : []), { word: word.w, source: ref(word.src) }, ...(b ? [{ word: b, source: ref(q) }] : [])], variants: variants(name, splitCamel(name), { id: "quote" }) };
    }
    const MUCH = /^(?:Fire|Flames?|Ice|Frost|Snow|Lightning|Thunder|Venom|Poison|Chaos|Gold|Iron|Steel|Light|Darkness|Shadow|Night|Fury|Pain|Death|Power|Smoke|Ash|Sand|Water|Glory|Honour|Fear|Madness|Decay|Rot|Gore|Meat|Loot|Magma|Oil|Ink|Silk|Leather|Bone|Magic|Sorrow|Misery|Anguish|Greed|Hunger)$/;
    // The class or whom it serves, as the lines would have it: TheKing for a Ritualist, else TheHuntress
    function servedBy(c) {
      if (!curClass) return null;
      const asc = curAsc, p = asc && THEMES.patronOf(asc, c.game), t = p && dice() < 0.7 ? (p.titles || []).filter(w => okWord(w) && w.length < 9 && !/s$/.test(w)) : [];
      const w = t.length ? pick(t.slice(0, 2)) : /\W/.test(curAsc || "") || !curAsc || dice() < 0.3 ? cap(curClass) : cap(curAsc), src = classEntry(curAsc || curClass, c.game) || classEntry(curClass, c.game);
      return src && okWord(w) ? { w, src, name: THEMES.NAMES.has(w) } : null;
    }
    /* The rest of a line, without who it was about: "...against the tide" -> CycloneAgainstTheTide, "You will not stand in my way" -> KitavaWillNotStandInMyWay,
       "Doedre is close" -> DominusIsClose, "Free me" -> FreePiety */
    const REST_WHO = "i|you|we|they|it|he|she", REST_AUX = "will not|shall not|must not|cannot|can't|won't|will never|shall never|can never|will|shall|must|can|never";
    const REST_NOT = /^(?:let|tell|give|bring|show|for|to|with|not|about|got|damn|from|of|on|at|like|than|and|or|but|by|it's|is|was|what|who|how|why|me|you|that's|excuse|does|do|did|make|ask|between|all|none|both|promise|be)$/;
    const REST_DULL = / (?:time|moment|now|this|that|exile|books|surprises|all|one|ones|first|more|way|thing|things|so|yet|here|there|head|try|day|lot|bit|sworn|once|own|other|them|him|it|sire|friend)$/;      // DominusAtATime says nothing
    let restLines = null;
    // You never forgive -> GwennenNeverForgives
    const oneDoes = v => (/ed$|^(?:spoke|stood|knew|saw|had|was|were|came|went|found|lost|felt|did|gave|took|made|got|left|fell|thought|said|told|met|learnt|should|could|would|can|will|quite|really|even|truly)$/.test(v) ? v : v === "have" ? "has" : /(?:s|sh|ch|x|o)$/.test(v) ? v + "es" : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + "ies" : v + "s");
    function restTale(c, word) {
      if (word.both || !word.src || !word.name && isAdjective(word.w)) return null;
      if (!restLines) {
        restLines = { tail: [], can: [], is: [], call: [] };
        slotsOf(c.game); endsOf("in", c.game);
        for (const [p, l] of lineEnds) for (const x of l) if (!REST_DULL.test(" " + x.tail.join(" ")) && (x.tail.length > 1 || UNCOUNTED(x.tail[0]) || MUCH.test(cap(x.tail[0])) || isPlural(x.tail[0]))) restLines.tail.push({ q: x.q, w: [p, ...x.tail] });
        for (const q of entries) if (q.cat === "quote" && !/[^A-Za-z' ]/.test(q.name)) {
          const s = q.name.replace(/ (?:exile|eh|fool|then)$/i, ""), low = s.toLowerCase(), dull = REST_DULL.test(low) || THEMES.NAMES.has(s.split(" ").pop());      // RenlyCanTryMiller
          let m = dull ? null : new RegExp("^(?:" + REST_WHO + ") (" + REST_AUX + ") ((?:[a-z']+ ?){1,4})$").exec(low);
          if (m && !/(?:^| )(?:i|i'm|i'll|we|you're|he|she|they|be)(?: |$)/.test(m[2]) && !/^(?:the|a|an|my|your|our|this|that) /.test(m[2]) && !/ (?:the|a|an|of|to|my|your|and|for|with|be|so|is|than|do|as)$/.test(" " + m[2])) restLines.can.push({ q, w: [...m[1].split(" "), ...m[2].split(" ")] });
          m = dull ? null : /^([A-Za-z]+) (is|was|has) ((?:[a-z']+ ?){1,3})$/.exec(s);
          if (m && (/^(?:he|she)$/i.test(m[1]) || THEMES.NAMES.has(m[1])) && !/(?:^| )(?:i|we|you|he|she|they|been)(?: |$)/.test(m[3]) && !/ (?:the|a|an|of|to|my|your|and|for|with|be|so|than|do|as|not|it|her|his)$/.test(" " + m[3])) restLines.is.push({ q, w: [m[2], ...m[3].split(" ")] });
          m = /^([a-z]{3,}) (?:me|him|them|us|it)(?: (now|again|down|out|forever|well|alone))?$/.exec(low);
          if (m && !REST_NOT.test(m[1]) && !isAdjective(cap(m[1]))) restLines.call.push({ q, w: [m[1]], end: m[2] });
        }
      }
      const last = splitCamel(word.w).pop(), many = !word.name && isPlural(last), folk = word.name && (THEMES.NAMES.has(word.w) || ["boss", "god", "own"].includes(word.src.cat)) || CREATURES.has(word.src.cat), the = word.name || many || MUCH.test(last) || UNCOUNTED(last) ? "" : "The";
      const kind = pickWeighted(["tail", "can", "is", "call"], k => ({ tail: 4, can: folk ? 3 : 1, is: many ? 0 : folk ? 1.5 : 0.4, call: folk ? 1.2 : 0.8 })[k]);
      const l = restLines[kind].filter(x => (x.q.game === "b" || x.q.game === c.game) && !(c.tone === "epic" && SALTY.test(x.q.full))), own = curClass ? l.filter(x => (x.q.desc || "").toLowerCase().includes(curClass + " line")) : [], x = pick(own.length > 4 && dice() < 0.35 ? own : l);
      if (!x) return null;
      const ref = y => ({ id: (y.real || y).id, name: y.name, cat: y.cat }), ws = x.w[0] === "never" && !many && !/^(?:it|he|she) /i.test(x.q.name) ? ["never", oneDoes(x.w[1]), ...x.w.slice(2)] : x.w, said = ws.map(w => cap(lettersOnly(w))).join(""), a = kind === "call" ? said + the : kind === "tail" ? "" : the, b = kind === "call" ? cap(x.end || "") : said, name = a + word.w + b;
      if (name.length > MAX_LEN || c.recent.has(name.toLowerCase()) || fullNames.has(name.toLowerCase()) || splitCamel(said).some(w => w.length > 2 && sameSaid(w, word.w)) || !valid(name, [{ w: word.w, pos: "n", src: word.src }, { w: (b || a) + "line", pos: "n", src: x.q }], {})) return null;
      return { name, template: "told-rest", pattern: null, parts: [...(a === "The" ? [{ word: a, source: null }] : a ? [{ word: a, source: ref(x.q) }] : []), { word: word.w, source: ref(word.src) }, ...(b ? [{ word: b, source: ref(x.q) }] : [])], variants: variants(name, splitCamel(name), { id: "quote" }) };
    }
    // How lines end, by what they open with: "I need less of you right now" -> INeedDominusRightNow, "You are no more" -> IServeKitavaNoMore
    const LINE_CLOSES = [[/^(?:INeed|IWant|IRequire|ICrave|GiveMe|ShowMe|LetMeSee|Bring|Feel|FeedMe|Come|Embrace|Behold|Taste)/, "right now|now|again|once more|at last|first|this time|tonight|today|soon"], [/^(?:IServe|IAm|IFear|Fear|WeAre|YouAre|Keep|BackTo|ReturnTo|KneelBefore|FallBefore|IShall|IWill)/, "again|once more|at last|no more|forever|for now|this day|today|once again"]];
    let lineCloses = null;
    function closeOf(a, from, c) {
      const row = LINE_CLOSES.find(x => x[0].test(a)), here = q => (q.game === "b" || q.game === c.game) && !(c.tone === "epic" && SALTY.test(q.full));
      if (!row) return null;
      if (!lineCloses) {
        lineCloses = new Map(); const re = new RegExp(" (" + [...new Set(LINE_CLOSES.flatMap(x => x[1].split("|")))].sort((x, y) => y.length - x.length).join("|") + ")$");
        for (const q of entries) if (q.cat === "quote" && / \S+ /.test(q.name)) { const m = re.exec(q.name.toLowerCase()); if (m) keepIn(lineCloses, m[1], q); }
      }
      const fits = row[1].split("|").map(w => [w, (lineCloses.get(w) || []).filter(here)]).filter(x => x[1].length), kept = fits.find(x => x[1].includes(from)), x = kept && dice() < 0.7 ? kept : pick(fits);
      if (!x) return null;
      const mine = curClass ? x[1].filter(q => (q.desc || "").toLowerCase().includes(curClass + " line")) : [];
      return { w: x[0].split(" ").map(cap).join(""), q: x === kept ? from : pick(mine.length ? mine : x[1]) };
    }
    function openTale(c, word) {
      if (!opened) { opened = true; for (const q of entries) if (q.cat === "quote" && / /.test(q.name)) { const f = LINE_OPENS.find(x => x.re.test(q.name)); if (f) { f.all.push(q); for (const m of (q.desc || "").matchAll(/([^,]+) line/g)) keepIn(f.by, m[1].trim().toLowerCase(), q); } } }
      if (REMAKE_DULL.test(word.w) && !(c.picks || []).some(e => e.full.includes(word.w))) return null;
      const which = dice(), t = which < 0.3 ? stateTale(c, word) : which < (curClass && (c.picks || []).length ? 0.35 : 0.55) ? restTale(c, word) : null;      // with a pick and a class, the class has to show as well
      if (t) return t;
      const f = pickWeighted(LINE_OPENS.filter(x => x.all.length), x => (curClass && x.by.has(curClass) ? 5 : 1)), who = servedBy(c), here = q => (q.game === "b" || q.game === c.game) && !(c.tone === "epic" && SALTY.test(q.full)) && q.full.length < 34;
      const own = !f ? [] : curClass ? (f.by.get(curClass) || []).filter(here) : [], l = own.length || !f ? own : f.all.filter(here);
      if (!l.length) return null;
      const form = pick(who && dice() < 0.6 ? f.theirs : f.mine), last = splitCamel(word.w).pop(), much = isPlural(last) || MUCH.test(last) || UNCOUNTED(last), many = isPlural(last) && !word.name;
      if ((/\{m/.test(form) && !much) || (/OneMore|Last\{|No\{a|IAm|Final/.test(form) && much) || (word.name && /(?:Last|Your|My|OneMore|No|Final|Own)\{/.test(form)) || (many && /Isw|IsMy/.test(form)) || (/\{p|\{s/.test(form) && sameSaid(who.w, word.w)) || (/\{s/.test(form) && word.name)) return null;      // not TheArenasPiety
      const the = who && (who.name ? "" : "The") + who.w, put = s => s.replace("{p}", the).replace("{s}", the && (who.name ? ownerForm(who.w) : "The" + ownerForm(who.w)));
      const [a, b] = (word.name ? form.replace(/The(?=\{[am])/g, "") : form).split(/\{[am]\}/).map(put);
      if (b === undefined) return null;
      const first = (/^[A-Z][a-z]*/.exec(form) || [""])[0].toLowerCase(), same = q => q.name.toLowerCase().replace(/[^a-z ]/g, "").startsWith(first), needs = splitCamel(form.replace(/\{[^}]*\}/g, " ")).flatMap(w => w.split(" ")).filter(w => w && w !== "The"), said = q => " " + q.name.toLowerCase().replace(/[^a-z ]/g, "") + " ", has = (q, w) => said(q).includes(" " + w.toLowerCase() + " ") || /[a-z]{3}s$/.test(w) && said(q).includes(" " + w.toLowerCase().slice(0, -1) + " ") /* I want, TheMoonWants */, score = q => (first && same(q) ? 0.5 : 0) + needs.filter(w => has(q, w)).length, closest = list => { let top = 0; const s = list.map(q => { const n = score(q); if (n > top) top = n; return n; }); return top ? list.filter((q, i) => s[i] === top) : []; }, alike = closest(l), wide = alike.length ? alike : closest(f.all.filter(here)), q = pick(wide.length ? wide : l), ref = x => ({ id: (x.real || x).id, name: x.name, cat: x.cat });
      const end = !b && dice() < 0.4 ? closeOf(a, q, c) : null, close = end && (a + word.w + end.w).length <= MAX_LEN && !splitCamel(end.w).some(x => sameSaid(x, word.w) || splitCamel(a).includes(x)) ? end : null, name = a + word.w + b + (close ? close.w : "");
      if (name.length > MAX_LEN || c.recent.has(name.toLowerCase()) || !valid(name, [{ w: word.w, pos: "n", src: word.src }, { w: a + "line", pos: "n", src: q }], {})) return null;
      const worded = s => { const o = []; for (const w of splitCamel(s)) { const src = w === "The" ? (has(q, w) ? ref(q) : null) : has(q, w) ? ref(q) : null, last = o[o.length - 1]; if (last && !last.source === !src) last.word += w; else o.push({ word: w, source: src }); } return o; };
      const bits = s => { const i = who && /\{[ps]/.test(form) ? s.indexOf(who.w) : -1; if (!s) return []; if (i < 0) return worded(s); const e = i + who.w.length; return [...(s.slice(0, i) ? worded(s.slice(0, i)) : []), { word: s.slice(i, e), source: ref(who.src) }, ...(s.slice(e).replace(/^s/, "") ? worded(s.slice(e).replace(/^s/, "")) : [])]; };
      return { name, template: "told-open", pattern: null, parts: [...bits(a), { word: word.w, source: ref(word.src) }, ...bits(b), ...(close ? [{ word: close.w, source: ref(close.q) }] : [])], variants: variants(name, splitCamel(name), { id: "quote" }), ...(own.includes(q) || /\{[ps]/.test(form) ? { voice: curClass } : {}) };
    }
    function voiceTale(c) {
      slotsOf(c.game);
      const here = s => s.q.game === "b" || s.q.game === c.game, l = c.picks ? shuffled(c.picks) : [], e = l.find(x => x.cat === "own") || l[0], other = l.find(x => x !== e);
      if (e && ["quote", "class"].includes(e.cat)) return null;
      let word;
      if (!e) {      // nothing picked: the class's own gear, gods and skills go into what the class says
        const side = curClass ? classSide(c.eyes, c.game) : null, god = side && side.who.length && dice() < 0.45, w = side ? pick(god ? side.who : side.n) : null, boss = side ? null : namedNear(c), bw = boss && companyWord(boss);
        word = w ? { w, name: god || THEMES.NAMES.has(w), src: side.src(w) } : bw && THEMES.NAMES.has(bw.w) ? { w: bw.w, name: true, src: boss } : null;
      } else {
        const o = e.cat === "own" ? { w: e.name, name: true } : ["meta", "build", "expansion"].includes(e.cat) ? (x => x && { w: x, name: true })(shortWord(e, true)) : mixNoun(e), n = MIX_KEEP.has(e.cat) || ["meta", "build"].includes(e.cat) ? [] : mixWords(e, c.game).n, two = dice() < 0.3 ? phrasePair(e, 14) : null;
        word = two ? { w: two, name: false } : o && (!n.length || dice() < 0.7) ? o : n.length ? { w: pick(n), name: false } : null;
        if (word) word = { ...word, name: calledSo(word.w, word.name, e), src: e };
      }
      if (word && other && !["quote", "class"].includes(other.cat)) {      // two picks in one line: FearKitavaAndCyclone
        const y = other.cat === "own" ? { w: other.name } : ["meta", "build", "expansion"].includes(other.cat) ? { w: shortWord(other, true) } : mixNoun(other);
        if (y && y.w && okWord(y.w) && word.w.length + y.w.length < 16 && !sameSaid(word.w, y.w) && !sameSaid(y.w, word.w)) {
          const of = dice() >= 0.7, called = calledSo(y.w, y.name !== undefined ? y.name : true, other), by = !of ? "And" : !called && oneOf(y.w) ? "OfThe" : "Of", both = [[word.w, e], [by, null], [y.w, other]];
          word = { w: word.w + by + y.w, name: !of || word.name, head: of && !word.name ? word.w : "", src: e, both };      // of: the first is the thing, and has its The
        }
      }
      if (word && NO_THING(word.w) && !(e && e.cat === "own")) return null;
      if (!word || !word.w || !(word.both || okWord(word.w)) && !(e && e.cat === "own")) return null;
      if (!word.both && dice() < 0.4) return openTale(c, word);
      const themes = new Set((e ? e.themes : []).filter(t => /^[a-z]/.test(t)).concat(THEMES.themesOfWord(word.w))), from = [], room = MAX_LEN + 4 - word.w.length, put = (w, list, voice) => { const k = list.filter(s => here(s) && s.q.full.length <= room); if (k.length) from.push({ w: w * Math.min(1, k.length / 6), l: k, voice }); };
      if (curClass) {
        put(10, saidBy(curClass), curClass);
        const p = curAsc || c.asc ? THEMES.patronOf(curAsc || c.asc, c.game) : null;
        if (p) for (const s of p.speakers) put(4, saidBy(s), curAsc || c.asc);
      }
      if (word.both && from.length) from.splice(1);      // the class says it: all of it shows
      else {
      if (other) { put(12, saidBy(other.name)); put(8, lineSlots.from.get(other.name.toLowerCase()) || lineSlots.from.get(other.name) || []); }
      if (e && e.cat !== "own") {
        put(/^(?:boss|god)$/.test(e.cat) ? 14 : 8, saidBy(e.name)); put(5, lineSlots.by.get("about " + e.id) || []); put(8, lineSlots.from.get(e.name) || lineSlots.from.get(e.name.toLowerCase()) || []);
        for (const b of bondsOf(e, c.game).filter(b => b.name).slice(0, 4)) put(5, saidBy(b.x.name));
      }
      const about = [...themes].filter(t => lineSlots.theme.has(t));
      if (e && e.cat === "league") { const its = quotesIn(e, c.game); if (its.size) put(12, lineSlots.all.filter(s => its.has(s.q))); }
      if (about.length) put(e && e.cat === "league" ? 1.5 : 5, lineSlots.theme.get(pick(about)));
      if (!from.length || dice() < 0.04) put(3, lineSlots.all);
      }
      if (!from.length) return null;
      const f = pickWeighted(from, x => x.w), r = fillLine(pick(f.l), word, c.recent, c.tone, themes);
      return r && f.voice ? { ...r, voice: f.voice } : r;
    }
    // Somebody of the pick's own people, league or theme, when there is one
    function namedNear(c) {
      const l = named4(c.game), e = c.e || (c.picks || []).find(x => x.cat !== "own"), near = e && e.cat !== "quote" ? l.filter(x => x !== e && x.themes.some(t => e.themes.includes(t))) : [];
      return pick(near.length && dice() < 0.9 ? near : l);
    }
    const bossPool = {}, named4 = game => bossPool[game] || (bossPool[game] = entries.filter(x => (x.cat === "boss" || x.cat === "god") && !x.extra && (x.game === "b" || x.game === game) && THEMES.NAMES.has((companyWord(x) || {}).w)));
    /* A real line with two of its things swapped for yours: "Drown in a sea of vines" -> DrownInABloodOfEmbers. A third is how the second one looks, or whose it is */
    function twoGaps(c) {      // the best of a few: words that suit each other
      let best = null, top = -1;
      for (let k = 0; k < 6; k++) { const r = gapLine(c), n = r ? fitTogether(r.mine) + soundsWell(r.mine) - r.mine.filter(w => HUE(w)).length + dice() * 0.5 : -9; if (r && (n > top || !best)) { best = r; top = n; } }
      if (!best) return null;
      const { mine, said, ...r } = best;
      linesSaid.push(said); if (linesSaid.length > 60) linesSaid.shift();
      return r;
    }
    function gapLine(c) {
      const l = shuffled((c.picks || []).slice(0, 3));
      if (l.length < 2 || !PLAIN(l)) return null;
      slotsOf(c.game);
      if (!lineSlots.two) lineSlots.two = lineSlots.all.filter(s => {      // what is left has to say something: "Drown in a sea of", "Your lies are our"
        if (s.spots.length < 2 || /(?:Is Open|Of Blood)$/.test(s.ws.join(" ")) || /roses of|^ye're a /i.test(s.q.name)) return false;
        const left = s.ws.filter((w, i) => !s.spots.slice(0, 2).some(p => p.i === i)), said = left.filter(w => !LINE_THIN.test(w) && !/^(?:Is|Its|Thats|Upon|Ah|Every|All|Was|Now|Longer|Ones|Weve|Am|Against|Than|Shall|Do|Does|Has|Cant|Wont|Dont|She|Her|His|Got)$/.test(w));
        return said.length > 0 || (left.includes("Your") && /^(?:My|Our|The)$/.test(left.filter(w => /^(?:My|Our|The)$/.test(w)).pop() || ""));
      });
      const fits = lineSlots.two.filter(s => (s.q.game === "b" || s.q.game === c.game) && !(c.tone === "epic" && s.salty) && !linesSaid.includes(s.q.id));
      if (!fits.length) return null;
      let s = pick(fits); for (let k = 0; k < 4 && /^Your .*(?:Is|Was) (?:My|Our|The) /.test(s.ws.join(" ")); k++) s = pick(fits);      // Your wish is my command: many lines are made like it
      const says = !!curClass && s.q.classes && s.q.classes.includes(curClass), spots = s.spots.slice(0, 2).sort((a, b) => a.i - b.i), all = l.map(e => knitParts(e, c));
      if (curClass && !says) all.push(knitClass(c));
      if (all.length > 4) return null;
      const order = shuffled(all), ws = s.ws.slice(), words = [];
      for (let k = 1; k >= 0; k--) {      // the later one first, so that the places don't move
        const p = spots[k], from = order[k], add = order[k + 2], o = from.o.length && (!from.n.length || dice() < 0.6) ? pick(from.o) : from.n.length ? pick(from.n) : null;
        if (!o || p.who && !o.name) return null;
        const many = isPlural(o.w) && !o.name;
        if (o.name && (p.i !== ws.length - 1 || !(LINE_PREP.test(ws[p.i - (p.det ? 2 : 1)]?.toLowerCase()) || LINE_ON.test(ws[p.i - (p.det ? 2 : 1)]?.toLowerCase())))) return null;
        if (!o.name && !p.who && !!p.many !== many) return null;
        let w = o.w, own = [[o.w, from.src(o.w)]];
        if (add) {
          if (o.name) return null;
          const a = add.a.length ? pick(add.a) : null, by = add.o.length ? pick(add.o) : null;
          if (by && (!a || dice() < 0.4)) { w = ownerForm(by.w) + w; own.unshift([by.w, add.src(by.w)]); } else if (a) { w = a.w + w; own.unshift([a.w, add.src(a.w)]); } else return null;
        }
        const det = ws[p.i - 1], bare = o.name || (add && own[0][0] !== o.w && w.startsWith(ownerForm(own[0][0])) && THEMES.NAMES.has(own[0][0]));
        ws[p.i] = w;
        if (bare && /^(?:The|My|Your|His|Her|Their|Our|This|An?)$/.test(det)) ws[p.i - 1] = "";
        else if (/^An?$/.test(det)) ws[p.i - 1] = UNCOUNTED(o.w) ? "" : vowelSound(w) ? "An" : "A";
        words.unshift(...own);
      }
      const name = ws.join("");
      if (name.length > MAX_LEN || c.recent.has(name.toLowerCase()) || words.some(w => !w[1])) return null;
      for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) if (sameSaid(words[i][0], words[j][0]) || sameSaid(words[j][0], words[i][0])) return null;
      if (!valid(name, words.map(([w, src]) => ({ w, pos: "n", src })), {})) return null;
      const ref = x => ({ id: (x.real || x).id, name: x.name, cat: x.cat }), parts = [];
      let at = 0;
      for (const [w, src] of words) { const i = name.indexOf(w, at); if (i < 0) return null; if (i > at) parts.push({ word: name.slice(at, i), source: ref(s.q) }); parts.push({ word: w, source: ref(src) }); at = i + w.length; }
      if (at < name.length) parts.push({ word: name.slice(at), source: ref(s.q) });
      return { name, mine: words.map(w => w[0]), said: s.q.id, template: "told-lines", pattern: null, parts, variants: variants(name, splitCamel(name), { id: "quote" }), ...(says ? { voice: true } : {}) };
    }
