    // The word a relative goes by: Ngamahu for Ngamahu's Flame, Tornado for Tornado Shot
    /* Every word of a phrase gets its turn: Three Faces in the Dark is about faces as much as the dark. The ones used least come next */
    const phraseSeen = new Map(), wordUse = new Map(), turnSeen = new Map(), NO_PHRASE = new Set(["own", "quote", "meta", "build", "class", "mtx"]);
    const PHRASE_SMALL = /^(?:that|was|the|of|a|an|and|or|to|in|for|with|from|on|at|by|is|his|her|my|your|its|ii?i?|iv|vi?|s)$/i;
    const heldBack = (e, w) => /^Keyword\b/.test(e.desc || "") && !e.tokens.some(t => t.w.toLowerCase() === w.toLowerCase());      // words of a rule marked "never in names": Conjures
    function phraseOf(e) {      // its words in order; next: whether the following one belongs right behind it
      let l = phraseSeen.get(e.id);
      if (!l) {
        const ws = NO_PHRASE.has(e.cat) ? [] : e.name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/['’]s?(?![A-Za-z])/g, "").split(/[^A-Za-z']+/).filter(Boolean);
        l = [];
        ws.forEach((w, i) => { if (w.length > 2 && !PHRASE_SMALL.test(w) && !heldBack(e, lettersOnly(w))) l.push({ w: cap(lettersOnly(w)), i, next: !!ws[i + 1] && ws[i + 1].length > 2 && !PHRASE_SMALL.test(ws[i + 1]) && !e.name.includes(w + ",") }); });
        if (new Set(l.map(x => x.w)).size < 2) l = [];
        phraseSeen.set(e.id, l);
      }
      return l;
    }
    const bareStem = w => w.toLowerCase().replace(/(?:ing|ies|ed|es|s|y|e)$/, (x, i) => (i > 3 ? "" : x));
    // How much a word is owed a turn: 1 as things stand, up to 4 when the others had all of them
    function owed(e, w) {
      const l = phraseOf(e), u = l.length && wordUse.get(e.id);
      if (!u) return 1;
      const s = bareStem(w), x = l.find(p => bareStem(p.w) === s || s.includes(bareStem(p.w)));
      if (!x) return 1;
      const all = l.reduce((t, p) => t + (u.get(p.w) || 0), 0), mine = u.get(x.w) || 0;
      return Math.max(0.12, Math.min(4, (all / l.length + 0.6) / (mine + 0.6)));
    }
    function useWords(name, ids) {
      const low = name.toLowerCase();
      for (const id of ids || []) {
        const e = byId.get(id), l = e ? phraseOf(e) : [];
        if (!l.length) continue;
        const u = wordUse.get(id) || wordUse.set(id, new Map()).get(id);
        for (const p of l) if (low.includes(bareStem(p.w))) u.set(p.w, (u.get(p.w) || 0) + 1);
        if (wordUse.size > 200) wordUse.delete(wordUse.keys().next().value);
      }
    }
    // Two of its words as they stand, or its word that isn't a noun: ScreamingAnguish, Immortal
    function phrasePair(e, max) {
      const l = phraseOf(e), two = l.filter((p, i) => p.next && l[i + 1]).map((p, i, a) => [p, l[l.indexOf(p) + 1]]).filter(([a, b]) => a.w !== b.w && a.w.length + b.w.length <= max && !/ed$|ing$/.test(b.w));
      return two.length ? pickWeighted(two, ([a, b]) => owed(e, a.w) + owed(e, b.w)).map(p => p.w).join("") : null;
    }
    function phraseLook(e) {
      const l = phraseOf(e).filter(p => p.next && p.w.length < 12 && (isAdjective(p.w) || /(?:ing|ed|ic|al|ous|ish|less|ful)$/.test(p.w)));
      return l.length ? pickWeighted(l, p => owed(e, p.w)).w : null;
    }
    function shortWord(e, any) {      // its word stays the same for as long as one name is made
      const t = turnOf(e);
      if (t && t.word) return t.word;
      if (!any || !phraseOf(e).length) return wordFor(e, any);
      if (!turnSeen.has(e.id)) turnSeen.set(e.id, wordFor(e, any));
      return turnSeen.get(e.id);
    }
    function wordFor(e, any, ok) {      // any: the pick itself, whose word needn't mean something by itself
      const l = e.tokens.filter(t => (t.pos === "n" || t.pos === "p") && !t.derived && !t.loose && !t.silly && t.w.length > 2 && t.w.length <= 12 && /^[A-Z][a-z]+$/.test(t.w) && !NOT_THING.test(t.w) && !HEAD_BAD.has(t.w.toLowerCase()) && !NOT_ALONE.has(t.w.toLowerCase()) && (!ok || ok(t.w)));
      const who = l.find(t => t.pos === "p");
      if (who && (!any || Math.random() < 0.6 * Math.min(1.5, owed(e, who.w)))) return who.w;
      const whole = e.name.replace(/^The /, "").toLowerCase(), said = l.map(t => t.w).filter(w => !KIN_DULL.test(w) && (w.toLowerCase() === whole || THEMES.themesOfWord(w).length || THEMES.conceptsOfText(w).length));      // a word that says something by itself
      if (any && l.length > 1 && phraseOf(e).length) {
        return pickWeighted(l, t => owed(e, t.w) * (said.includes(t.w) ? 1 : KIN_DULL.test(t.w) ? 0.25 : 0.6)).w;
      }
      return said.sort((a, b) => b.length - a.length)[0] || (any && l.length ? l[l.length - 1].w : null);
    }
    const KIN_DULL = /^(?:Detonate|Assault|Throw|Skewers|Caster|Power|Elements?|Ailment|Swarms|Shot|Spike|Strike|Barrage|Attack|Projectile|Promise|Mother|Coward|Outskirts|Factory|Couture|Pursuit|Passage|Onslaught|Mark|Ward|Snap|Blades?|Greatswords|Pack|Hands?|Weapons?|Struggle|Apple)$/;
    const KIN_NAMES = ["{s}And{a}", "KinOf{s}And{a}", "{a}HeirOf{s}", "{a}Remembers{s}", "{s}Before{a}", "{a}After{s}", "Neither{s}Nor{a}", "{a}KinTo{s}", "Between{s}And{a}", "{a}Outlived{s}", "{s}Taught{a}"];
    const KIN_JOKES = ["{s}IsJust{a}", "{s}IsFake{a}", "{a}IsBetter{s}", "{s}WithExtra{a}", "{a}OrFake{s}", "{a}LostTo{s}", "{s}BeatMy{a}", "{s}EnviesMy{a}", "{a}Dumped{s}"];
    const BRIDGE_PICK = ["{w}Of{a}", "{w}Of{a}", "{a}And{w}", "{a}Made{w}", "{w}And{a}", "The{w}Of{a}", "{a}Needs{w}", "{w}Before{a}", "The{w}And{a}", "{w}Knew{a}", "{a}BecameThe{w}", "{a}InThe{w}"];
    const BRIDGE_CLASS = ["{w}ForThe{t}", "{w}ForThe{t}", "The{t}Sent{w}", "{w}OfThe{t}", "The{t}Kept{w}", "{w}UnderThe{t}", "The{t}Feared{w}"];
    const BRIDGE_JOKES = ["My{w}Dropped{a}", "The{w}AteMy{a}", "{w}StoleMy{a}", "No{a}InMy{w}", "{a}ButWith{w}", "WhoPut{a}InMy{w}", "{w}CostMe{a}", "Bad{w}Good{a}", "{a}VersusMy{w}", "{w}Hates{a}"];
    // The idea where the class and the pick meet: Ritualist and Fire -> PyreForTheKing, OfferingOfFire. By itself, a pick meets the idea next to its own
    function bridgeTale(game, recent, e, a, asc, near) {
      const whose = asc && entries.find(x => x.cat === "class" && x.name.toLowerCase() === asc.toLowerCase() && (x.game === "b" || x.game === game));
      if (!whose) return null;
      let words = THEMES.bridge(whose.themes, e.themes).map(w => [w, byFull.get(w.toLowerCase()) || whose]);
      if (Math.random() < (words.length ? 0.2 : 1)) { const met = siblings(e, game, whose).map(x => [shortWord(x), x]).filter(x => x[0]); if (met.length) words = met; }
      const broad = !!broadOf(e);
      words = words.filter(([w]) => !(broad && (curTone === "silly" || THEMES.NAMES.has(w)) && near.has(w.toLowerCase())) && w.toLowerCase() !== a.toLowerCase() && !a.toLowerCase().startsWith(w.toLowerCase()));
      if (!words.length) return null;
      const p = THEMES.patronOf(asc, game), [w, src] = pick(words), named = THEMES.NAMES.has(w), same = broad && near.has(w.toLowerCase());      // a pyre is fire already, so it goes with the class: PyreForTheKing
      const toClass = curTone !== "silly" && !named && (same || (broad && Math.random() < 0.35));
      const t = toClass ? pick(p.titles) : null;
      const forms = (toClass ? BRIDGE_CLASS : curTone === "silly" ? BRIDGE_JOKES : BRIDGE_PICK).filter(f => !named || !/(?:The|My)\{w/.test(f));
      return joinTwo(pick(forms), "w", w, src, toClass ? "t" : "a", toClass ? t : a, toClass ? whose : e, recent, "told-bridge");
    }
    function kinTale(game, recent, e) {
      if (["own", "meta", "build", "quote", "mtx", "class", "league", "expansion"].includes(e.cat)) return null;
      const near = nextTo.get(game + "|" + e.name) || [];
      if (near.length && Math.random() < 0.7) {      // the passive next to it on the tree
        const n = pick(near), x = entries.find(y => (y.cat === "notable" || y.cat === "keystone") && y.name === n && (y.game === "b" || y.game === game)), s = x && thingWord(x), a = thingWord(e);
        return s && a && !KIN_DULL.test(s) ? joinTwo(pick(curTone === "silly" ? KIN_JOKES : KIN_NAMES), "s", s, x, "a", a, e, recent, "told-kin") : null;
      }
      const a = shortWord(e, true), list = a ? siblings(e, game) : [];
      if (!list.length) return null;
      const x = pick(list), s = shortWord(x);
      if (!s || s.toLowerCase() === a.toLowerCase()) return null;
      return joinTwo(pick(curTone === "silly" ? KIN_JOKES : KIN_NAMES), "s", s, x, "a", a, e, recent, "told-kin");
    }
    function joinTwo(form, k1, w1, src1, k2, w2, src2, recent, template) {
      if (!form.includes("{" + k1 + "}")) return null;
      const lead = form.startsWith("{" + k1) ? w1 : w2;
      if (/^\{\w\}(?:Is|Hates|Envies|Needs|Remembers)/.test(form) && /[^s]s$/.test(lead) && !THEMES.NAMES.has(lead)) return null;      // EmbersHates
      const name = form.replace("{" + k1 + "}", w1).replace("{" + k2 + "}", w2), both = form.includes("{" + k2 + "}");
      if (!w1 || !w2 && both) return null;
      if (w1.replace(/s$/, "") === (w2 || "").replace(/s$/, "") || name.length > MAX_LEN || recent.has(name.toLowerCase()) || !valid(name, [{ w: w1, pos: "n", src: src1 }].concat(both ? { w: w2, pos: "n", src: src2 } : []), {})) return null;
      const link = x => (x ? { id: (x.real || x).id, name: x.name, cat: x.cat } : null);
      const parts = [{ word: w1, source: link(src1) }].concat(both ? { word: w2, source: link(src2) } : []);
      return { name, template, pattern: null, parts: both && name.indexOf(w1) > name.indexOf(w2) ? parts.reverse() : parts, variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    // The chosen capsule as the source of a word like Crimson, which is from neither game: a PoE1 item and a PoE2 class can share a name when you picked both
    yield;
    const capsuleSrcs = new Map(entries.filter(e => e.cat === "class").reverse().map(e => [e.name.toLowerCase(), { ...e, game: "b" }])), capsuleSrc = asc => capsuleSrcs.get(asc.toLowerCase());
    function blend(game, recent, list, a, asc, e, image, from) {
      const t = pick(list), name = pick(curTone === "silly" ? ASC_SILLY : image ? ASC_IMAGE : ASC_TITLE).replace("The{t}", image && (THEMES.NAMES.has(t) || /^game/.test(asc)) ? "{t}" : "The{t}").replace("HasNo", t === "Dead" || (/s$/.test(t) && t !== "Atlas" && !THEMES.NAMES.has(t)) ? "HaveNo" : "HasNo").replace("Meets", /[^s]s$/.test(a) && !THEMES.NAMES.has(a) ? "Meet" : "Meets").replace(/The\{t\}(Fears|IsMostly|Wants|Knows)/, (m, v) => (t === "Dead" || (isPlural(t) && !THEMES.NAMES.has(t)) ? "The{t}" + { Fears: "Fear", IsMostly: "AreMostly", Wants: "Want", Knows: "Know" }[v] : m)).replace("{t}", t).replace("{a}", a);
      const whose = capsuleSrc(asc), known = byFull.get(t.toLowerCase()), src = from ? from(t) : known && (known.game === "b" || known.game === game) ? known : whose || known;      // Stone is also a PoE1 item, but a Titan's stone is a Titan's
      if (!e) e = byFull.get(a.toLowerCase()) || whose;
      if (a.replace(/s$/, "") === t.replace(/s$/, "") || name.length > MAX_LEN || recent.has(name.toLowerCase()) || !valid(name, [{ w: a, pos: "n", src: e }, { w: t, pos: "n", src }], {})) return null;
      const link = x => (x ? { id: x.id, name: x.name, cat: x.cat } : null), parts = [{ word: a, source: link(e) }, { word: t, source: link(src) }];
      return { name, template: "told-asc", pattern: null, parts: name.indexOf(a) < name.indexOf(t) ? parts : parts.reverse(), variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
