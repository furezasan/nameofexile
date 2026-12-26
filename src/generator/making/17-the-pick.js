    /* ---------- What the pick is, does and is made of ----------
       The group "pick": your pick by itself, or as the class you chose sees it. How often each comes up is here beside how it is made.
       shares: how much of the group each has, in the columns of GROUPS in 18-choosing-a-style.js. tries: how many attempts it gets. tune: more or less often for some picks and tones.
       Below are the pick seen by the class, what it does and what it is known for. What it is about is in 17-the-pick-in-other-words.js, what it gives and is made on in 17-the-pick-in-parts.js */
    const PUT_THE = /(?:[a-z](?:Of|By|Feared|Sent|Demanded|Kept|Answered|Knew|Needs|Hates|Made|Outlived|Nerfed|Vendored|Defied|Lost|Broke|Wants|CostMe|LentMe)|^Asked[A-Za-z]+For)$/;
    const THING_TOO = wordsThatAre("a thing as well");
    // An everyday word, not a name of the game's own: it means something here, somebody says it with a small letter, or it is a kind of gear
    let commonSeen = null;
    function commonWord(w) {
      if (!commonSeen) { commonSeen = new Set(); for (const q of entries) if (q.cat === "quote") for (const x of q.name.split(/[^A-Za-z]+/)) if (/^[a-z]{3,}$/.test(x)) commonSeen.add(x.replace(/s$/, "")); for (const b of entries) if (b.cat === "base" && / /.test(b.name)) commonSeen.add(b.name.split(" ").pop().toLowerCase().replace(/s$/, "")); }
      return known(w) || commonSeen.has(w.toLowerCase().replace(/s$/, ""));
    }
    // The bosses who go by one word with a The, wherever that word was read: the Trialmaster on the key he drops
    let lordsSeen = null;
    const lordOf = w => (lordsSeen = lordsSeen || new Set(entries.filter(e => /^(?:boss|god)$/.test(e.cat)).map(e => /^The ([A-Z][a-z]+)(?:,|$)/.exec(e.name)).filter(Boolean).map(m => m[1]))).has(w);
    /* What the names of this group have to get right, whoever made them. One plain thing has its The or A (SpiritOfTheBoar, AtziriFearedTheBear, HoundInAGreathelm), somebody who goes by
       a title keeps theirs (TheTrialmasterBeforeRuin), and a word that only describes doesn't stand there as a thing (FibsLocked). Your own words stay as you typed them */
    function wellPut(make) {
      return c => {
        const r = make(c); if (!r || !/^(?:told-(?:fuse|asc|bridge|mood|active|trait|base|echo|folk|gear)|mix-lore)$/.test(r.template)) return r;
        let name = r.name, at = 0;
        for (const p of r.parts) {
          const i = r.name.indexOf(p.word, at), end = i + p.word.length, x = p.source; if (i < 0) continue;
          at = end; if (!x || x.cat === "own") continue;
          const before = r.name.slice(0, i), after = r.name.slice(end), k = r.parts.indexOf(p), next = r.parts[k + 1], beside = !!next && after.startsWith(next.word), person = /^(?:boss|god)$/.test(x.cat), whole = x.name.toLowerCase() === p.word.toLowerCase();
          const last = splitCamel(p.word).pop(), plain = !whole && !person && !/^(?:meta|build|league|quote|class)$/.test(x.cat) && !THEMES.NAMES.has(p.word);
          const looks = !THING_TOO(last) && (isAdjective(last) || DESCRIBES(last) || NO_THING(last)), people = plain && looks && last === p.word && new RegExp("\\b[Tt]he " + p.word + "$").test(x.name);      // Hour of the Nameless: the game says it as a thing, with its The
          if (plain && !people && !beside && !/^told-(?:active|base|gear)$/.test(r.template) && last === p.word && looks) return null;
          const lone = !THEMES.NAMES.has(p.word) && !/^(?:meta|build|league|quote)$/.test(x.cat) && !(person && !known(p.word)) && (commonWord(last) || r.template === "told-echo" && !x.name.includes(p.word) || x.cat === "class" || /^(?:base|monster|beast)$/.test(x.cat)) && loneThing(last) && (THING_TOO(last) || !isAdjective(last));
          let put = "";
          if (people && !beside && !/(?:The|My|A|An|No)$/.test(before) && !(k && before.endsWith(r.parts[k - 1].word))) put = "The";
          else if (((person || r.template === "told-folk") && goesBy(p.word) || lordOf(p.word) || /^(?:King|Queen|Emperor|Empress)$/.test(p.word)) && !beside && r.template !== "told-fuse" && r.template !== "told-echo" && (!before || TITLE_AFTER.test(before) || PUT_THE.test(before))) put = "The";
          else if (lone && (!after || /Wants$/.test(before) && after === "Back") && PUT_THE.test(before)) put = "The";
          else if (lone && !after && /^told-(?:base|gear)$/.test(r.template) && /[a-z](?:In|With)$/.test(before)) put = vowelSound(p.word) ? "An" : "A";
          else if (lone && !before && r.template === "told-active" && /^(?:Was|Keeps)[A-Z]/.test(after)) put = "The";
          if (put) name = name.slice(0, name.length - (r.name.length - i)) + put + r.name.slice(i);
        }
        if (name === r.name) return r;
        return name.length > MAX_LEN || c.recent.has(name.toLowerCase()) ? null : { ...r, name, variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
      };
    }
    const ITSELF = {
      capsule: { shares: [  31,    25,     7,      6,      28,      25,     9,     6], tries: 4, tune: c => (c.tone === "epic" && c.picks ? (curClass ? 0.95 : 1.3) : 1) * (c.e && ({ meta: 0.45, quote: 0.45, mtx: 0.6 })[c.e.cat] || 1), make: wellPut(c => { const typed = c.picks ? c.picks.filter(e => e.cat === "own") : []; return typed.length > 1 ? null : ascTale(c.game, c.recent, typed.length ? typed : c.picks, c.eyes); }) },      // TheMistsFearedFlame: the pick as the class, ascendancy or game sees it
      fuse:    { shares: [  33,    36,     0,     26,       0,       0,     0,    26], tries: 12, tune: c => (c.picks && c.picks.length > 1 && c.picks.some(e => e.cat === "quote") ? 0.4 : 1) * (curClass && c.picks && c.picks.length > 1 && !PLAIN(c.picks) ? 0.4 : 1), make: wellPut(c => fuseTale(c.game, c.recent, c.picks, c.eyes)) },      // CrimsonTusk: a word of the capsule and one of the pick
      mood:    { shares: [  20,    14,    22,      0,       0,       0,     0,     0], tries: 2, tune: c => (c.e && MOOD_MUCH[c.e.cat]) || 1, make: wellPut(c => (c.e ? dice() < 0.35 && folkTale(c.game, c.recent, c.e) || dice() < 0.3 && echoTale(c.game, c.recent, c.e) || moodTale(c.game, c.recent, c.e) : null)) },      // DrunkenElixir: what the pick is about, without its name
      mod:     { shares: [   3,     3,     4,      0,     0.3,     0.4,   0.5,     0], make: c => { const e = c.e || pick(modItems()); return e && modTale(c.game, c.recent, e); } },      // what a unique's mods do
      active:  { shares: [   2,   2.5,   2.5,      0,       0,       0,     0,     0], tune: c => (activeOf(c.e) ? 2.7 : 1), make: wellPut(c => activeTale(c.game, c.recent, c.e, c.asc || "game " + c.game)) },      // TheFlameSeared: fire does things
      broad:   { shares: [   2,     2,     3,      0,       0,       0,     0,     0], make: c => broadTale(c.game, c.recent, c.e) },      // foils and lines for Fire, Life, Greed
      trait:   { shares: [   2,     2,   2.5,      0,       0,       0,     0,     0], make: wellPut(c => traitTale(c.game, c.recent, c.e)) },      // what its stats give
      base:    { shares: [ 2.5,   2.5,     3,      0,     5.1,     5.4,     0,     0], make: wellPut(c => { const e = c.e || classEntry(curAsc || curClass, c.game); return e && baseTale(c.game, c.recent, e, c.asc || curClass); }) },      // what it is made on, and the class's gear
      branch:  { shares: [ 0.5,   0.5,   0.5,      0,       0,       0,     0,     0], make: c => branchTale(c.game, c.recent, c.e, c.asc) },      // Strength, Dexterity, Intelligence
      gear:    { shares: [ 0.7,   0.7,     0,      0,       0,       0,     0,     0], make: wellPut(c => gearTale(c.game, c.recent, c.e, c.asc || curClass)) }      // the pick with the class's gear
    };
    function fuseTale(game, recent, picks, asc) {
      const order = picks.slice().sort(() => dice() - 0.5), e = order.find(x => x.cat === "own") || order[0], f = order.find(x => x !== e);
      if (e.cat === "class" || e.cat === "meta") return null;
      const own = e.tokens.filter(t => (t.pos === "n" || t.pos === "p") && !t.silly && !t.derived && !t.loose && !t.poss && !NOT_THING(t.w) && /^[A-Z][a-z]+$/.test(t.w) && t.w.length <= 12).map(t => t.w), ps = groupsOf(e, game).filter(g => g.n.length), named = e.cat === "own" ? e.name : e.cat === "league" ? camel(e.name.replace(/^The /, "")) : null;
      const told = picks.length < 2 && byWords(e, game), keep = named || !told && (NAMED_ONLY.has(e.cat) || ["god", "boss"].includes(e.cat)) || !ps.length && !told || !told && dice() < 0.5, piece = turnOf(e) ? [] : ps.filter(g => g.kind === "piece"), b = named || (turnOf(e) || {}).word || told && pick(told) || (keep && own.length ? own[own.length - 1] : ps.length ? pick(piece.length && dice() < 0.7 ? pick(piece).n : pickWeighted(ps, g => g.weight).n) : null);
      if (!b || (isAdjective(b) && !named) || /^(?:Sanguine|Crimson|Scarlet|Red)$/.test(b)) return null;
      const g = f && dice() < 0.6 ? pickGroup(f, game) : null, w = g || /^game /.test(asc) ? null : classSide(asc, game);
      if (!g && !w) return null;
      const from = g || w, looks = from.a.length ? from.a : from.hues || [], adj = looks.length && (dice() < 0.65 || !from.n.length || ["god", "boss"].includes(e.cat)), x = adj ? pick(looks) : from.n.length ? pick(from.n) : null;
      if (!x || sameSaid(b, x) || sameSaid(x, b) || x.length + b.length > 18) return null;
      const src = g ? twinOf(f) : w.src(x).cat !== "class" ? w.src(x) : (adj ? null : entryCalled(x)) || capsuleSrc(asc);
      return src && src.id !== e.id ? joinTwo(dice() < 0.15 ? "The{x}{n}" : "{x}{n}", "x", x, src, "n", b, e, recent, "told-fuse") : null;
    }
    // The pick as the chosen ascendancy sees it: Fire and Ritualist -> TheMistsFearedFlame, OfferingAndAsh
    const ASC_TITLE = ["{a}ForThe{t}", "{a}ForThe{t}", "The{t}Feared{a}", "The{t}Sent{a}", "The{t}Demanded{a}", "The{t}Kept{a}", "Where{a}MeetsThe{t}", "{a}BeforeThe{t}", "BetweenThe{t}And{a}", "{a}UnderThe{t}", "{a}FromThe{t}", "The{t}Answered{a}"];
    const ASC_IMAGE = ["{a}And{t}", "{t}And{a}", "{t}Of{a}", "{a}After{t}", "{t}Without{a}", "Neither{a}Nor{t}", "{a}Beneath{t}", "By{a}And{t}", "{t}Before{a}", "Only{a}And{t}"];
    const ASC_SILLY = ["The{t}AteMy{a}", "The{t}StoleMy{a}", "AskedThe{t}For{a}", "The{t}Nerfed{a}", "BlameThe{t}For{a}", "The{t}Vendored{a}", "No{a}InThe{t}", "The{t}HasNo{a}", "The{t}IsMostly{a}", "My{a}VsThe{t}", "The{t}Wants{a}Back", "{a}ButThe{t}Knows", "SorryThe{t}Ate{a}", "The{t}LentMe{a}", "The{t}Fears{a}Too"];
    const LORE_NAMES = ["{t}s{a}", "{t}s{a}", "{a}Of{t}", "{a}For{t}", "{a}Against{t}", "{t}Kept{a}", "{t}Feared{a}", "{a}Before{t}", "{a}Outlived{t}"];
    function loreTale(game, recent, a, asc, e) {      // the pick and somebody the class serves, loves or hates
      const side = classSide(asc, game), t = side.who.length ? pick(side.who) : null, form = pick(LORE_NAMES);
      if (!t || sameSaid(a, t) || sameSaid(t, a) || e.cat !== "own" && (THEMES.NAMES.has(a) || /^(?:boss|god)$/.test(e.cat) && !known(a)) && /^\{t\}s|^\{a\}Of/.test(form)) return null;      // nobody owns somebody: DravensGarukhan
      const l = [[t, side.src(t)], [a, e]];
      return mixName("lore", form.startsWith("{t}s") ? ownerForm(t) + a : form.replace("{t}", t).replace("{a}", a), form.startsWith("{t}") ? l : l.reverse(), recent);
    }
    function ascTale(game, recent, picks, asc) {
      const p = THEMES.patronOf(asc, game), e = picks ? pick(picks) : null;
      if (p && !e) return blend(game, recent, p.titles, pick(p.images), asc, null, false);      // nothing picked: OfferingForTheKing
      if (p && e.cat === "own") {      // your own word goes in as you typed it, with whatever still fits beside it
        if (dice() < 0.2) { const t = activeTale(game, recent, e, asc); if (t && t.name.includes(e.name)) return t; }
        if (curClass && dice() < 0.16) {      // a whole passive: PalsAncestralBond, PainAttunementPal
          const side = classSide(asc, game), w = side.whole.length ? pick(side.whole) : null, way = dice(), t = w && mixName("bond", way < 0.5 ? ownerForm(e.name) + w : way < 0.8 ? w + e.name : w + "Of" + e.name, way < 0.5 ? [[e.name, e], [w, side.src(w)]] : [[w, side.src(w)], [e.name, e]], recent);
          if (t && t.name.includes(e.name)) return t;
        }
        if (curClass && dice() < 0.2) { const t = loreTale(game, recent, e.name, asc, e); if (t && t.name.includes(e.name)) return t; }
        const image = dice() < 0.5, room = (image ? p.images : p.titles).filter(t => t.toLowerCase() !== e.name.toLowerCase());
        const side = curClass && dice() < 0.75 ? classSide(asc, game) : null, list = side ? side.n : [];
        for (let k = 0; k < 12 && room.length; k++) { const t = list.length && k < 6 ? blend(game, recent, list, e.name, asc, e, image, side.src) : blend(game, recent, room, e.name, asc, e, image); if (t && t.name.includes(e.name)) return t; }
        return null;
      }
      if (!p || e.cat === "class") return null;
      const byName = ["meta", "build", "quote", "mtx"].includes(e.cat);      // known by its name and little else: RNGForTheGrave
      if (byName && picks.length > 1) return null;      // with two picks, leave the room to the other one
      const b = broadOf(e), own = e.tokens.filter(t => (t.pos === "n" || t.pos === "p") && !t.derived && !t.loose && !t.poss && !t.silly && t.w.length <= 11 && !NOT_THING(t.w) && !/^The[A-Z]/.test(t.w)).map(t => t.w).slice(e.cat === "meta" || e.cat === "quote" ? 0 : -1);      // Radiant Grief is about grief
      const mood = !b && (e.cat === "unique" || TABLES[e.cat] || dice() < 0.8) ? pickGroup(e, game) : null, around = b ? b.things : mood && mood.n.length ? mood.n : kinOf([e]).things, words = dice() < (byName || !around.length ? 1 : ["god", "boss"].includes(e.cat) ? 0.6 : 0.4) ? own : around;
      const a = words.length ? pick(words) : around.length && !byName ? pick(around) : null;
      if (!a) return null;
      if (/^game/.test(asc)) {      // no class: somebody the pick has to do with, and seldom just anybody: TheMillerFearedRaven
        const tied = new Map(bondsOf(e, game).filter(b => b.name).map(b => [companyWord(b.x), b.x]).filter(([w, x]) => w && THEMES.NAMES.has(w.w) && x !== e).map(([w, x]) => [w.w, x]));
        if (tied.size && dice() < 0.8) return blend(game, recent, [...tied.keys()], a, asc, e, true, t => tied.get(t));
        if (dice() < 0.8) return null;
      }
      if (dice() < (activeOf(e) ? 0.3 : 0.2)) { const t = activeTale(game, recent, e, asc); if (t) return t; }
      if (curClass && dice() < 0.2) { const t = loreTale(game, recent, a, asc, e); if (t) return t; }
      if (dice() < 0.25) { const t = bridgeTale(game, recent, e, a, asc, new Set(around.map(w => w.toLowerCase()))); if (t) return t; }
      const image = dice() < 0.4, near = new Set(around.concat(own).map(w => w.toLowerCase()));
      const lore = image && dice() < 0.5 ? [...THEMES.ascLore(game, asc).names].filter(w => !isAdjective(w) && !NOT_THING(w) && !CLASS_ATTR[w.toLowerCase()]) : [];      // a Witchhunter hunts for the Templars, but the name of another class never gets through
      const list = (lore.length ? lore : image ? p.images : p.titles).filter(t => !near.has(t.toLowerCase()) && !near.has(t.toLowerCase().replace(/s$/, "")));
      if (!list.length) return null;
      if (curClass && dice() < 0.6) { const side = classSide(asc, game), n = side.n.filter(t => !near.has(t.toLowerCase())); if (n.length) return blend(game, recent, n, a, asc, e, image, side.src); }
      return blend(game, recent, list, a, asc, e, image);
    }
    function blend(game, recent, list, a, asc, e, image, from) {
      const t = pick(list), name = pick(curTone === "silly" ? ASC_SILLY : image ? ASC_IMAGE : ASC_TITLE).replace("The{t}", image && (THEMES.NAMES.has(t) || /^game/.test(asc)) ? "{t}" : "The{t}").replace("HasNo", t === "Dead" || (/s$/.test(t) && t !== "Atlas" && !THEMES.NAMES.has(t)) ? "HaveNo" : "HasNo").replace("Meets", /[^s]s$/.test(a) && !THEMES.NAMES.has(a) ? "Meet" : "Meets").replace(/The\{t\}(Fears|IsMostly|Wants|Knows)/, (m, v) => (t === "Dead" || (isPlural(t) && !THEMES.NAMES.has(t)) ? "The{t}" + { Fears: "Fear", IsMostly: "AreMostly", Wants: "Want", Knows: "Know" }[v] : m)).replace("{t}", t).replace("{a}", a);
      const whose = capsuleSrc(asc), known = entryCalled(t), src = from ? from(t) : known || whose;      // Stone is also a PoE1 item, but a Titan's stone is a Titan's
      if (!e) e = entryCalled(a) || whose;
      if (a.replace(/s$/, "") === t.replace(/s$/, "") || name.length > MAX_LEN || recent.has(name.toLowerCase()) || !valid(name, [{ w: a, pos: "n", src: e }, { w: t, pos: "n", src }], {})) return null;
      const link = x => (x ? { id: x.id, name: x.name, cat: x.cat } : null), parts = [{ word: a, source: link(e) }, { word: t, source: link(src) }];
      return { name, template: "told-asc", pattern: null, parts: name.indexOf(a) < name.indexOf(t) ? parts : parts.reverse(), variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const BRIDGE_PICK = ["{w}Of{a}", "{w}Of{a}", "{a}And{w}", "{a}Made{w}", "{w}And{a}", "The{w}Of{a}", "{a}Needs{w}", "{w}Before{a}", "The{w}And{a}", "{w}Knew{a}", "{a}BecameThe{w}", "{a}InThe{w}"];
    const BRIDGE_CLASS = ["{w}ForThe{t}", "{w}ForThe{t}", "The{t}Sent{w}", "{w}OfThe{t}", "The{t}Kept{w}", "{w}UnderThe{t}", "The{t}Feared{w}"];
    const BRIDGE_JOKES = ["My{w}Dropped{a}", "The{w}AteMy{a}", "{w}StoleMy{a}", "No{a}InMy{w}", "{a}ButWith{w}", "WhoPut{a}InMy{w}", "{w}CostMe{a}", "Bad{w}Good{a}", "{a}VersusMy{w}", "{w}Hates{a}"];
    // The idea where the class and the pick meet: Ritualist and Fire -> PyreForTheKing, OfferingOfFire. By itself, a pick meets the idea next to its own
    function bridgeTale(game, recent, e, a, asc, near) {
      const whose = asc && entries.find(x => x.cat === "class" && x.name.toLowerCase() === asc.toLowerCase() && (x.game === "b" || x.game === game));
      if (!whose) return null;
      let words = THEMES.bridge(whose.themes, e.themes).map(w => [w, entryCalled(w) || whose]);
      if (dice() < (words.length ? 0.2 : 1)) { const met = siblings(e, game, whose).map(x => [shortWord(x), x]).filter(x => x[0]); if (met.length) words = met; }
      const broad = !!broadOf(e);
      words = words.filter(([w]) => !(broad && (curTone === "silly" || THEMES.NAMES.has(w)) && near.has(w.toLowerCase())) && w.toLowerCase() !== a.toLowerCase() && !a.toLowerCase().startsWith(w.toLowerCase()));
      if (!words.length) return null;
      const p = THEMES.patronOf(asc, game), [w, src] = pick(words), named = THEMES.NAMES.has(w), same = broad && near.has(w.toLowerCase());      // a pyre is fire already, so it goes with the class: PyreForTheKing
      const toClass = curTone !== "silly" && !named && (same || (broad && dice() < 0.35));
      const t = toClass ? pick(p.titles) : null;
      const forms = (toClass ? BRIDGE_CLASS : curTone === "silly" ? BRIDGE_JOKES : BRIDGE_PICK).filter(f => !named || !/(?:The|My)\{w/.test(f));
      return joinTwo(pick(forms), "w", w, src, toClass ? "t" : "a", toClass ? t : a, toClass ? whose : e, recent, "told-bridge");
    }
    // What a class's ideas do: a Chieftain's Headhunter is a BurningHeadhunter
    const IDEA_ACTIVE = { fire: "fire", cold: "cold", lightning: "lightning", chaos: "chaos", physical: "physical", undead: "undead", beast: "beast", blood: "blood", nature: "nature", void: "darkness", minion: "minion", holy: "holy", war: "war",
      madness: "madness", fate: "fate", night: "night", sun: "sun", sea: "water", spirit: "ghost", wealth: "wealth", poison: "poison", hunt: "beast", sacrifice: "martyrdom", templar: "holy", oath: "treachery", azmeri: "nature", karui: "fury" };
    const ACT_OWN = { ing: ["Still{v}", "Forever{v}", "{v}SinceBirth", "Keep{v}", "The{v}Exile", "The{v}Hour", "{v}AtDawn", "NeverStopped{v}", "AlreadyDead{v}"], ed: ["Twice{v}", "{v}AndForgotten", "Born{v}", "{v}ButUnbroken", "The{v}One", "{v}AtDawn", "Long{v}", "{v}Before"],
      hurt: ["WhatWas{v}", "ToBe{v}", "{v}ByMyOwn"], did: ["WhoeverILast{v}", "WeWho{v}", "All{v}", "What{v}Us", "I{v}TheCrown"], base: ["BornTo{v}", "{v}WithMe", "LetThem{v}", "IStill{v}", "WeAll{v}", "SworeTo{v}", "ToLiveIsTo{v}", "LearnTo{v}"] };
    const ACT_CLASS = { ing: ["The{v}{t}", "The{v}{t}", "The{t}Keeps{v}", "{v}ForThe{t}", "{v}UnderThe{t}", "The{t}Is{v}"], ed: ["The{v}{t}", "The{v}{t}"], hurt: ["{v}ByThe{t}", "{v}ByThe{t}", "{v}ForThe{t}", "The{t}Was{v}"], did: ["WhatThe{t}{v}", "The{t}{v}Us", "I{v}The{t}"], base: ["{v}ForThe{t}", "LetThe{t}{v}", "The{t}Will{v}", "{v}WithThe{t}"] };
    const ACT_JOKES = { ing: ["Still{v}Somehow", "{v}IsMyJob", "Sorry{v}Again", "{v}Simulator", "{v}InHideout", "PaidFor{v}", "{v}AndAfk"], hurt: ["Accidentally{v}", "Got{v}Again", "{v}InTown", "{v}ByTheTooltip", "WhyAmI{v}", "{v}WithFullRes", "{v}OnStream"], did: ["{v}MyPortal", "{v}TheLoot", "Who{v}MyStash", "I{v}MyMirror", "{v}MyLastDivine"], base: ["CantStopWont{v}", "ILogInTo{v}", "BadBuildsStill{v}", "{v}InSoftcore", "TooBrokeTo{v}"] };
    const ACT_JOKES_CLASS = { ing: ["The{t}Is{v}Again", "MyBuildIs{v}"], hurt: ["{v}ByThe{t}Again", "TheyGot{v}"], did: ["The{t}{v}MyLoot", "I{v}The{t}Oops"], base: ["The{t}Cant{v}"] };
    const ACT_THING = { ing: ["The{v}{a}", "{v}{a}", "{a}Keeps{v}"], ed: ["The{v}{a}", "{v}{a}", "{a}{v}"], hurt: ["{a}Was{v}", "{v}By{a}"] };
    function activeTale(game, recent, e, asc) {
      const kind = pool => pick(Object.keys(pool)), own = activeOf(e), p = asc && THEMES.patronOf(asc, game);
      const whose = asc && entries.find(x => x.cat === "class" && x.name.toLowerCase() === asc.toLowerCase() && (x.game === "b" || x.game === game));
      if (own) {
        const t = p && dice() < 0.65 ? pick(p.titles) : null, pool = curTone === "silly" ? (t ? ACT_JOKES_CLASS : ACT_JOKES) : t ? ACT_CLASS : ACT_OWN;
        const k = kind(pool), v = pick(own[k]), many = t && /[^s]s$|^Dead$/.test(t) && t !== "Atlas";
        const form = pick(pool[k]);
        if ((form.startsWith("I{v") && v[0] === "I") || (t === "Dead" && form === "The{v}{t}")) return null;      // IIgnited, TheKilledDead
        return t && t.toLowerCase().slice(0, 4) === v.toLowerCase().slice(0, 4) ? null : joinTwo(form.replace("}Keeps", many ? "}Keep" : "}Keeps").replace("}Is{", many ? "}Are{" : "}Is{").replace("}Was", many ? "}Were" : "}Was"), "v", v, e, "t", t || "", whose || null, recent, "told-active");
      }
      const thing = e.cat === "own" ? e.name : shortWord(e, true);
      if (!whose || !thing) return null;
      const rows = THEMES.ideasOf(whose.themes).map(x => activeRows.get(IDEA_ACTIVE[x])).filter(Boolean);
      if (!rows.length) return null;
      const k = kind(ACT_THING);
      return joinTwo(pick(ACT_THING[k]), "v", pick(pick(rows)[k]), whose, "a", thing, e, recent, "told-active");
    }
    const FOILS = ["{a}Against{o}", "{a}Before{o}", "No{o}Only{a}", "Neither{a}Nor{o}", "{a}Outlived{o}", "{a}Defied{o}", "{o}Feared{a}", "Between{a}And{o}", "{a}Without{o}", "From{o}To{a}", "Where{o}Meets{a}", "{a}Broke{o}", "{o}Lost{a}Won", "{a}After{o}"];
    function broadTale(game, recent, e) {
      const b = broadOf(e);
      if (!b) return null;
      let name = "";
      if (curTone !== "silly" && dice() < 0.45) {
        const a = pick(b.things.concat(e.name.split(" ").join(""), b.things.slice(0, 5))), o = pick(b.foes);
        if (a.toLowerCase() !== o.toLowerCase()) name = pick(FOILS).replace("{a}", a).replace("{o}", o);
      } else name = pick(curTone === "epic" ? b.lines : curTone === "silly" ? b.jokeLines : b.lines.concat(b.jokeLines));
      if (!name || name.length > MAX_LEN || recent.has(name.toLowerCase())) return null;
      return { name, template: "told-broad", pattern: null, parts: [{ word: name, source: { id: e.id, name: e.name, cat: e.cat } }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    // What a unique is known for: Kaom's Heart -> NoSocketsJustLife
    function modTale(game, recent, e) {
      const rows = e.cat === "unique" ? (modLines.get(e.name.toLowerCase()) || []).filter(r => r.game === "b" || r.game === game) : [];
      const all = rows.flatMap(r => (curTone === "epic" ? r.grand : curTone === "silly" ? r.jokes : r.jokes.concat(r.grand))), ok = all.filter(x => !recent.has(x.toLowerCase()));
      if (!ok.length || dice() * 8 > all.length) return null;       // two lines wear out faster than eight
      const name = pick(ok);
      return { name, template: "told-mod", pattern: null, parts: [{ word: name, source: { id: e.id, name: e.name, cat: e.cat } }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const modItems = () => entries.filter(e => e.cat === "unique" && modLines.has(e.name.toLowerCase()) && (e.game === "b" || e.game === gameNow) && modLines.get(e.name.toLowerCase()).some(r => r.game === "b" || r.game === gameNow));
