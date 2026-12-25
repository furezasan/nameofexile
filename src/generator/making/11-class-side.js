    /* The plain two-word name: something of the capsule's in front of something of the pick's. Blood Mage and Abberath's Horn: CrimsonTusk, BloodHorn.
       With two or more picks the front word may come from another pick instead. */
    const CAPSULE_LOOKS = {
      blood: "Crimson Scarlet Bleeding Sanguine Bloodied Red", undead: "Undead Unburied Skeletal Rotting Deathless", chaos: "Venomous Violet Withered Corrosive", fire: "Burning Scorched Molten Blazing", cold: "Frozen Icy Pale Frigid", lightning: "Thundering Charged Crackling Golden",
      minion: "Risen Summoned", azmeri: "Wild Untamed Primal Mossy", sacrifice: "Offered Bloodied Ritual", physical: "Brutal Savage Heavy", holy: "Holy Sacred Radiant Hallowed", war: "Savage Brutal Relentless", night: "Moonlit Midnight Darkened", eternal: "Eternal Undying Timeless", royal: "Royal Regal Crowned", fate: "Fated Doomed Destined", forge: "Forged Tempered Hammered", oath: "Sworn Oathbound Loyal", trial: "Trialled Unbroken Tested", templar: "Pious Zealous Righteous", hunt: "Hunted Feral Swift", beast: "Feral Savage Horned", shadow: "Shadowed Silent Hidden",
      void: "Hollow Endless Abyssal", spirit: "Spectral Ethereal Ghostly", storm: "Thundering Howling Raging", poison: "Venomous Toxic Festering", karui: "Tattooed Ancestral Honoured", nature: "Wild Verdant Mossy", stone: "Granite Heavy Unmoved", wealth: "Gilded Golden", madness: "Mad Raving", time: "Timeless Ageless"
    };
    // More for ascendancies whose themes are shared by many: describing words
    const ASC_LOOKS = { juggernaut: "Unstoppable Armoured Ironclad", titan: "Colossal Towering Giant Stony", warbringer: "Warpainted Booming Ancestral", witchhunter: "Merciless Pious Silvered", deadeye: "Winged Unerring Keen", pathfinder: "Toxic Sylvan Brewed", "gemling legionnaire": "Jewelled Prismatic Faceted", reliquarian: "Gilded Ancient Dusty", "martial artist": "Silent Unarmed Bruised", invoker: "Chilling Echoing Stormy", necromancer: "Unburied Skeletal Undead" };
    const looksSeen = new Map();
    function capsuleWords(asc, game) {
      const key = game + asc;
      if (looksSeen.has(key)) return looksSeen.get(key);
      const p = THEMES.patronOf(asc, game) || { images: [], titles: [] }, ps = piecesOf(asc.split(/[\s-]+/).map(cap).join(" ")).map(pieceWords), all = p.images.concat(/^game/.test(asc) ? [] : [...THEMES.ascLore(game, asc).names]).filter(w => okWord(w) && !NOT_THING.test(w) && !THEMES.NAMES.has(w) && !CLASS_ATTR[w.toLowerCase()]);
      const looks = (ASC_LOOKS[asc.toLowerCase()] || "").split(" ").concat(THEMES.classThemes(asc).flatMap(t => (CAPSULE_LOOKS[t] || "").split(" "))).concat(ps.flatMap(x => x.a), all.filter(isAdjective)).filter(Boolean);
      const out = { a: [...new Set(looks)], n: [...new Set(all.filter(w => !isAdjective(w)))] };
      looksSeen.set(key, out);
      return out;
    }
    /* The class's side of a name. Mostly its passives: the ascendancy's own, the hidden ones only it can see, the notables on its part of the tree and
       the keystones near them. The rest are its images and looks. src says which passive a word is from. */
    const COLOUR_WORD = /^(?:Verdant|Mossy|Crimson|Scarlet|Red|Violet|Golden|Gilded|Azure|Blue|Amber|Yellow|Pale|White|Emerald|Green|Purple|Vermilion|Ruby|Cerulean|Cobalt|Viridian|Bloodred|Silvered)$/, sidesSeen = new Map();
    function passivesOf(game, cls, asc) {
      const key = game + "|" + cls + "|" + (asc || "");
      if (sidesSeen.has(key)) return sidesSeen.get(key);
      const list = k => ((typeof window !== "undefined" && window[k]) || {}), title = (asc || "").toLowerCase().replace(/^abyssal lich$/, "lich"), ascs = asc ? [title] : ascsOf(game, cls).map(a => a.toLowerCase());
      const own = new Set(ascs.flatMap(a => list("NOE_ASC_NODES")[game + "|" + a] || [])), hidden = new Set(ascs.flatMap(a => list("NOE_ASC_HIDDEN")[game + "|" + a] || [])), others = new Set([...Object.values(list("NOE_ASC_NODES")), ...Object.values(list("NOE_ASC_HIDDEN"))].flat().filter(n => !own.has(n) && !hidden.has(n)));
      const sides = ((THEMES.gearOf(game, cls) || [])[1] || []).map(a => a[0].toLowerCase()), corner = [...sides].sort().join(""), near = side => (corner ? [...side].sort().join("") === corner : false),      // a Druid's keystones are the ones between strength and intelligence
        groups = [{ w: 5, l: [] }, { w: 3, l: [] }, { w: 3, l: [] }, { w: 4.5, l: [] }];
      for (const e of entries) {
        if ((e.cat !== "notable" && e.cat !== "keystone") || (e.game !== "b" && e.game !== game) || /^(Target|Path of|Weapon Mastery|Warband)|Ascendancy$/.test(e.name)) continue;
        const at = own.has(e.name) ? 0 : hidden.has(e.name) ? 1 : others.has(e.name) ? -1 : e.cat === "keystone" ? (near(treeSide.get(game + "|" + e.name) || "") ? 3 : -1) : e.classes.includes(cls) ? 2 : -1;
        if (at < 0) continue;
        const looksLike = new Set(e.tokens.filter(t => t.pos === "a").map(t => t.w)), isLook = w => looksLike.has(w) || isAdjective(w);
        const ok = e.tokens.filter(t => !t.loose && !t.derived && !t.silly && !t.poss && okWord(t.w) && t.w.length <= 10 && !NODE_DULL.test(t.w) && !PASSIVE_DULL.test(t.w) && (!NOT_THING.test(t.w) || isLook(t.w)) && !STATS.test(t.w) && !NOT_ALONE.has(t.w.toLowerCase()) && !COLOUR_WORD.test(t.w)).map(t => t.w), whole = lettersOnly(e.name.split(/[\s-]+/).map(cap).join(""));
        const x = { e, a: [...new Set(ok.filter(isLook))], n: [...new Set(ok.filter(w => !isLook(w) && !mixBad(w)))], whole: /^[A-Z][a-z]+(?:-| )[A-Z][a-z]+$/.test(e.name) && whole.length <= 14 ? whole : null };
        if (x.a.length || x.n.length || x.whole) groups[at].l.push(x);
      }
      if (sidesSeen.size > 60) sidesSeen.clear();
      sidesSeen.set(key, groups);
      return groups;
    }
    const PASSIVE_DULL = /^(?:Iii|Vii|Viii|Cast|Physical|Potential|Woodful|Speed|Your|Withstands|Aim|Hefty|Above|Replica|Way|Sign|Casting|Self|Forced|Careful|Assured|Knocks|Blows|Unnamed|Lasting|Mindless|Trusted|Known|All|Many|Final|Converging|Paths|Steps|Powerful|Repeating|Calculated|Technical|General|Practiced|Quick|Easy|Simple|Basic|Heavier|Harder|Better|Greater|Lesser|Harm|Outcome|Melee|Ranged|Area|Percent|Vaal|Reaching|Acceleration|Coordination|Preparation|Management|Optimi[sz]ation|Reinforcements?|Utility|Sensitivity|Prolonged|Increased|Extended|Additional|Multitasking)$/;
    /* Where the class's words come from, most telling first. The name leads its row a little:
         class or ascendancy name | what it looks like, its images | gods, kin and enemies
         ascendancy passives | weapon bases and uniques | skills
         passives on its part of the tree | attributes | colours | defences
         supports of its colour | whatever else shares its themes */
    const CELLS = { name: 20, look: 14, lore: 17, body: 7, ascendancy: 11, gear: 8.5, skill: 10, tree: 8, attribute: 2.5, colour: 2.5, defence: 5, support: 4, other: 3 }, cellsSeen = new Map();
    // Kept: the three ascendancies of a class ask for the same names and the same words
    let namedSo = null;
    const wordsKept = new Map();
    function byLowerName(n) {
      if (!namedSo) { namedSo = new Map(); for (const e of entries) { const k = e.name.toLowerCase(); if (namedSo.has(k)) namedSo.get(k).push(e); else namedSo.set(k, [e]); } }
      return namedSo.get(n.toLowerCase()) || [];
    }
    function classCells(game, cls, asc) {
      const key = game + "|" + cls + "|" + asc;
      if (cellsSeen.has(key)) return cellsSeen.get(key);
      const here = e => e.game === "b" || e.game === game, base = capsuleWords(asc, game), src = capsuleSrc(asc), attrs = [...(CLASS_ATTR[cls] || "")], cells = Object.fromEntries(Object.keys(CELLS).map(k => [k, []]));
      const known = (n, cats) => byLowerName(n).find(e => here(e) && cats.includes(e.cat)), concept = n => known(n, ["concept", "mechanic"]) || src;
      const words = e => {
        if (wordsKept.has(e)) return wordsKept.get(e);
        const looks = new Set(e.tokens.filter(t => t.pos === "a").map(t => t.w)), isLook = w => looks.has(w) || isAdjective(w);
        const ok = e.tokens.filter(t => !t.loose && !t.derived && !t.silly && !t.poss && t.pos !== "p" && okWord(t.w) && t.w.length <= 10 && !NODE_DULL.test(t.w) && !PASSIVE_DULL.test(t.w) && !BASE_DULL.test(t.w) && (!NOT_THING.test(t.w) || isLook(t.w)) && !STATS.test(t.w) && !NOT_ALONE.has(t.w.toLowerCase()) && !COLOUR_WORD.test(t.w)).map(t => t.w);
        const out = { e, a: [...new Set(ok.filter(isLook))], n: [...new Set(ok.filter(w => !isLook(w) && !mixBad(w)))] };
        wordsKept.set(e, out);
        return out;
      };
      const put = (k, x) => { if (x && ((x.a || []).length || (x.n || []).length || (x.who || []).length || x.whole)) cells[k].push({ a: [], n: [], who: [], ...x }); };
      // The name: the ascendancy's mostly, and the class it belongs to
      const called = n => { const l = n.split(/[\s-]+/), w = cap(/ of /i.test(n) ? l[0] : l[l.length - 1]); return okWord(w) ? [w] : []; }, own = known(cls, ["class"]) || src;
      for (let k = 0; k < 3; k++) put("name", { e: src, n: called(asc), a: called(asc) });
      put("name", { e: own, n: called(cls), a: called(cls) });      // PalsOracleMageblood
      put("look", { e: src, a: base.a.filter(w => okWord(w) && !COLOUR_WORD.test(w)), n: base.n.filter(w => okWord(w) && !THEMES.NAMES.has(w)) });
      { const b = THEMES.bodyOf(asc, "class"); if (b) put("body", { e: src, n: b.parts.filter(okWord) }); }      // a Monk's knuckles, a Ritualist's fingers
      const patron = THEMES.patronOf(asc, game), people = [...new Set([...THEMES.ascLore(game, asc).names, ...(patron ? patron.speakers.flatMap(x => x.split(" ")) : []), ...THEMES.tiesOf(game, cls).map(t => t[0])])].filter(w => okWord(w) && THEMES.NAMES.has(w));
      for (const w of people) put("lore", { e: known(w, ["god", "boss"]) || entries.find(e => here(e) && ["god", "boss"].includes(e.cat) && e.name.split(/[\s,]+/).includes(w)) || src, who: [w] });
      // Its corner of the tree has some 200 notables and a handful of keystones, which everybody knows: those are a quarter of what is drawn
      const passives = passivesOf(game, cls, asc), often = Math.max(1, Math.round(passives[2].l.length / 3 / (passives[3].l.length || 1)));
      passives.forEach((g, n) => g.l.forEach(x => { for (let k = 0; k < (n === 3 ? often : 1); k++) put(n < 2 ? "ascendancy" : "tree", x); }));
      // What it fights with, the rarer words of those bases, and the uniques made on them
      const arms = [...new Set((THEMES.gearOf(game, cls) || [[]])[0])], tags = arms.map(w => "#" + (w === "Talisman" && game === "2" ? "talisman" : w.toLowerCase())), armed = n => arms.some(w => new RegExp("(?:^| )" + w + "$", "i").test(n)), bases = entries.filter(e => e.cat === "base" && here(e) && baseKind.get(game + "|" + e.name) !== "a" && (armed(e.name) || e.themes.some(t => tags.includes(t)))), named = new Set(bases.map(e => e.name)), use = new Map();
      for (const e of bases) for (const t of e.tokens) use.set(t.w, (use.get(t.w) || 0) + 1);
      const main = arms[0], isMain = e => new RegExp("(?:^| )" + main + "$", "i").test(e.name) || e.themes.includes(tags[0]), mains = new Set(bases.filter(isMain).map(e => e.name));
      for (const e of bases) { const x = words(e); put("gear", { e, a: x.a.filter(w => use.get(w) < 4), n: x.n.filter(w => use.get(w) < 4) }); }
      for (const e of entries) {
        if (!here(e)) continue;
        if (e.cat === "unique" && (wornOn.get(game + "|" + e.name) || []).some(b => named.has(b))) put("gear", words(e));
        else if (e.cat === "skill" && e.classes.includes(cls)) { const whole = camel(e.name); put("skill", { ...words(e), whole: /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(e.name) && whole.length <= 14 ? whole : null }); }
        else if (e.cat === "support") { const b = branchOf(e); if (b.length === 2 && b === attrs.join("")) for (let k = 0; k < 4; k++) put("support", words(e)); else if (b.length === 1 && attrs.includes(b)) put("support", words(e)); }
      }
      // Its own weapon first: a Druid's unique talismans, then talismans themselves, then the staves it shares with others
      const shelf = [[], [], []];
      for (const x of cells.gear) { const mine = x.e.cat === "unique" ? (wornOn.get(game + "|" + x.e.name) || []).some(b => mains.has(b)) : mains.has(x.e.name); shelf[!mine ? 2 : x.e.cat === "unique" ? 0 : 1].push(x); }
      for (let k = 0; k < 3 && main; k++) shelf[1].push({ e: src, n: [main], a: [], who: [], arm: true });
      for (const w of arms.slice(1)) shelf[2].push({ e: src, n: [w], a: [], who: [], arm: true });
      const pair = attrs.length === 2 ? attrs.join("") : "", sideOf = x => baseAttr.get(game + "|" + (x.e.cat === "base" ? x.e.name : (wornOn.get(game + "|" + x.e.name) || []).slice(-1)[0])) || "", room = [150, 75, 45, 0];
      if (pair) {      // what is truly both stands before what is only one of them: kite shields for a Templar, pure Intelligence staves rarely
        const both = shelf[2].filter(x => sideOf(x) === pair);
        shelf[2] = shelf[2].filter(x => sideOf(x) !== pair);
        for (const e of entries) if (here(e) && (e.cat === "unique" || e.cat === "base") && !cells.gear.some(x => x.e === e) && sideOf({ e }) === pair) { const x = words(e); if (x.a.length || x.n.length) both.push({ a: [], n: [], who: [], ...x }); }
        shelf.push(both); room[2] = 15; room[3] = 50;
      }
      cells.gear = shelf.flatMap((l, k) => (l.length ? shuffled(l).slice(0, room[k]).concat(Array.from({ length: Math.max(0, room[k] - l.length) }, (_, i) => l[i % l.length])) : []));
      for (const a of attrs) { const b = BRANCHES[a], x = concept(b.name); put("attribute", { e: x, n: b.words.split(" ").concat(cap(b.name)).filter(w => w !== "Arrow" && w.length < 11) }); put("defence", { e: concept(DEFENCES[a][0]), n: DEFENCES[a][2].split(" ") }); put("colour", { e: x, a: b.colours.split(" ") }); }
      if (pair) for (let k = 0; k < 4; k++) put("attribute", { e: own, n: PAIRS[pair].split(" ") });
      const like = new Set(THEMES.classThemes(asc).concat(THEMES.classThemes(cls)));
      for (const e of entries) if (here(e) && ["beast", "place", "mechanic", "ailment", "viscera"].includes(e.cat) && e.themes.some(t => like.has(t))) put("other", words(e));
      const at = new Map();
      for (const k of Object.keys(CELLS)) for (const x of cells[k]) for (const w of [...x.a, ...x.n, ...x.who, ...(x.whole ? [x.whole] : [])]) if (!at.has(x.e.id + "|" + w)) at.set(x.e.id + "|" + w, k);
      const out = { cells, at, ids: new Set(Object.values(cells).flat().map(x => x.e.id)) };
      if (cellsSeen.size > 60) cellsSeen.clear();
      cellsSeen.set(key, out);
      return out;
    }
    function classSide(eyes, game) {
      const base = capsuleWords(eyes, game), from = new Map(), out = { a: base.a, n: base.n, who: [], whole: [], src: w => from.get(w) || capsuleSrc(eyes) };
      if (!curClass || /^game /.test(eyes)) return out;
      const { cells } = classCells(game, curClass, eyes), draw = (k, most) => {
        const has = x => (k === "whole" ? x.whole : x[k].length), open = Object.keys(CELLS).map(c => ({ w: CELLS[c] * (k === "a" && c === "name" ? 0.45 : 1), l: cells[c].filter(has) })).filter(c => c.l.length), l = [];
        for (let i = 0; i < most && open.length; i++) { const x = pick(pickWeighted(open, c => c.w).l), w = k === "whole" ? x.whole : pick(x[k]); if (!from.has(w)) from.set(w, x.e); l.push(w); }
        return l;
      };
      out.who = draw("who", 2);
      const n = draw("n", 7), looks = draw("a", 7);
      if (n.length) out.n = n;
      if (looks.length) out.a = looks;
      out.whole = draw("whole", 3);
      return out;
    }
    function fuseTale(game, recent, picks, asc) {
      const order = picks.slice().sort(() => Math.random() - 0.5), e = order.find(x => x.cat === "own") || order[0], f = order.find(x => x !== e);
      if (e.cat === "class" || e.cat === "meta") return null;
      const own = e.tokens.filter(t => (t.pos === "n" || t.pos === "p") && !t.silly && !t.derived && !t.loose && !t.poss && !NOT_THING.test(t.w) && /^[A-Z][a-z]+$/.test(t.w) && t.w.length <= 12).map(t => t.w), ps = groupsOf(e, game).filter(g => g.n.length), named = e.cat === "own" ? e.name : e.cat === "league" ? camel(e.name.replace(/^The /, "")) : null;
      const keep = named || NAMED_ONLY.has(e.cat) || ["god", "boss"].includes(e.cat) || !ps.length || Math.random() < 0.5, piece = turnOf(e) ? [] : ps.filter(g => g.kind === "piece"), b = named || (turnOf(e) || {}).word || (keep && own.length ? own[own.length - 1] : ps.length ? pick(piece.length && Math.random() < 0.7 ? pick(piece).n : pickWeighted(ps, g => g.weight).n) : null);
      if (!b || (isAdjective(b) && !named) || /^(?:Sanguine|Crimson|Scarlet|Red)$/.test(b)) return null;
      const g = f && Math.random() < 0.6 ? pickGroup(f, game) : null, w = g || /^game /.test(asc) ? null : classSide(asc, game);
      if (!g && !w) return null;
      const from = g || w, looks = from.a.length ? from.a : from.hues || [], adj = looks.length && (Math.random() < 0.65 || !from.n.length || ["god", "boss"].includes(e.cat)), x = adj ? pick(looks) : from.n.length ? pick(from.n) : null;
      if (!x || sameSaid(b, x) || sameSaid(x, b) || x.length + b.length > 18) return null;
      const src = g ? twinOf(f) : w.src(x).cat !== "class" ? w.src(x) : (adj ? null : byFull.get(x.toLowerCase())) || capsuleSrc(asc);
      return src && src.id !== e.id ? joinTwo(Math.random() < 0.15 ? "The{x}{n}" : "{x}{n}", "x", x, src, "n", b, e, recent, "told-fuse") : null;
    }
    // One of these lines, remade
    function lineTale(game, recent, list, words) {
      const ok = list.filter(e => e.game === "b" || e.game === game);
      return ok.length < 4 ? null : remake(ok, words, { game, recent, tone: curTone });
    }
    // The line that was picked, as it is said
    function wholeLine(e, recent) {
      if (e.full.length < MIN_LEN || e.full.length > MAX_LEN || recent.has(e.full.toLowerCase())) return null;
      return { name: e.full, template: "told-line", pattern: null, parts: [{ word: e.full, source: { id: e.id, name: e.name, cat: e.cat } }], variants: variants(e.full, splitCamel(e.full), { id: "quote" }) };
    }
    // The ascendancy's patron: ChosenByTheKing, or something they said
    function patronTale(game, recent, asc) {
      const here = e => (e.game === "b" || e.game === game) && !recent.has(e.full.toLowerCase()), src = e => (e ? { id: e.id, name: e.name, cat: e.cat } : null);
      const p = asc && THEMES.patronOf(asc, game);
      if (!p) return null;
      const cls = entries.find(e => e.cat === "class" && !e.isBaseClass && e.name.toLowerCase() === asc.toLowerCase()), x = Math.random();
      // a patron before the class's own barks: they are many, and everyone of that class has them
      if (x < 0.3) { const s = pick(p.speakers.filter(s => (bySpeaker.get(s) || []).some(here))) ; return s ? lineTale(game, recent, bySpeaker.get(s), [...p.images, ...p.titles].filter(w => okWord(w) && w.length < 11).map(w => ({ w, name: THEMES.NAMES.has(w), src: byFull.get(w.toLowerCase()) || cls }))) : null; }
      const lore = [...THEMES.ascLore(game, asc).names].filter(w => THEMES.NAMES.has(w)), god = lore.length && Math.random() < 0.45 ? pick(lore) : null;
      const image = x > 0.62, t = image ? pick(p.images) : god || pick(p.titles), the = !image && !god ? "The" : "", s = t + (/s$/.test(t) ? "" : "s"), from = w => byFull.get(w.toLowerCase()) || cls, src2 = from(t), others = p.images.filter(w => w !== t && !sameSaid(w, t)), two = image && others.length ? pick(others) : null, tale = pick(IMAGE_TALE.filter(f => two || !f.includes("{b}")));      // a second picture of theirs, not the same word every time: BeneathPenitenceAndVerdict
      const name = image ? (Math.random() < 0.5 ? t + pick(IMAGE_KIN) : god ? pick(IMAGE_OF) + t + "Of" + god : tale.replace("{a}", t).replace("{b}", two))
        : !(the && /s$/.test(t)) && Math.random() < 0.45 ? the + s + pick(OF_PATRON) : pick(FOR_PATRON) + the + t;
      if (name.length > MAX_LEN || recent.has(name.toLowerCase()) || !valid(name, [{ w: t, pos: "n", src: src2 }], {})) return null;
      return { name, template: image ? "told-image" : "told-patron", pattern: null, parts: [{ word: t, source: src(src2) }, ...[two, god].filter(w => w && w !== t && splitCamel(name.replace(t, " ")).join("").includes(w)).map(w => ({ word: w, source: src(from(w)) }))], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    // The entry of the chosen class or ascendancy
    const classOf = new Map(), classEntry = (name, game) => {
      const k = game + "|" + String(name).toLowerCase();
      if (!classOf.has(k)) classOf.set(k, entries.find(x => x.cat === "class" && x.name.toLowerCase() === k.slice(2) && (x.game === "b" || x.game === game)) || null);
      return classOf.get(k);
    };
