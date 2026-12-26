    /* ---------- What people say ----------
       Every name made out of a real line of the game: as it was said, with your word in it, or its shape with other words. How often each comes up is here beside how it is made.
       shares: how much of the group each has, in the columns of GROUPS in 18-choosing-a-style.js. tries: how many attempts it gets. tune: more or less often for some picks and tones.
       The lines themselves are read in 16-lines-heard.js, said as they are in 16-lines-as-said.js, taken apart in 16-lines-remade.js, and given a word of yours in 16-lines-with-your-word.js */
    const LINELESS = new Set(["own", "meta", "build", "quote", "class", "league", "expansion", "god", "boss"]);      // no line is about these by theme
    // Is it called by this word, or is it one of many? Engineer's Orb is not a person called Engineer: SeeksTheEngineer
    const BY_NAME = /^(?:boss|god|own|league|meta|build|expansion|class)$/, calledSo = (w, name, e) => !!name && (THEMES.NAMES.has(w) || BY_NAME.test(e.cat) || !oneOf(w));
    const TITLE_AFTER = /(?:^|[a-z])(?:Of|On|For|To|With|By|From|In|Into|Before|After|Against|Without|Upon|Like|And|Or|Is|Was|Says|Fear|Fears|Serve|Serves|Follow|Trust|Embrace|Behold)$/, SORT_OF = /(?:Sort|Kind|Lots?|Bit)OfThe(?=[A-Z])/;
    const loneThing = w => !isPlural(w) && !UNCOUNTED(w) && !MASS(w) && !MUCH.test(w) && !NO_ONE_OF.test(w);
    /* What every name of this group has to get right, whoever made it. Somebody who goes by a title keeps the The (TheElderSharpensTheCradle), so does one plain thing at the end
       (BeyondTheDiseaseOfTheSpear), and a word that only describes can't stand there as a thing (BackToTheLoose) */
    function wellSaid(make) {
      return c => {
        const r = make(c); if (!r || !/^told-(?:said|voice|open|rest|state|remade|reshaped|together|lines|picked)$/.test(r.template)) return r;
        let name = r.name, at = 0; const words = r.parts.filter(p => p.source && p.source.cat !== "quote");
        for (const p of words) {
          const i = r.name.indexOf(p.word, at), next = r.parts[r.parts.indexOf(p) + 1], thing = !BY_NAME.test(p.source.cat) && !THEMES.NAMES.has(p.word) && splitCamel(p.word).length === 1; at = i + p.word.length;
          if (i < 0) continue;
          if (thing && !(next && next.source && next.source.cat !== "quote") && (r.template !== "told-reshaped" || at === r.name.length) && (DESCRIBES(p.word) || NO_THING(p.word))) return null;
          const before = r.name.slice(0, i), title = /^(?:boss|god)$/.test(p.source.cat) && r.template !== "told-state" && goesBy(p.word) && (!i || r.template === "told-rest" || TITLE_AFTER.test(before));
          if (title && !/The$/.test(before) || thing && at === r.name.length && (r.template === "told-lines" ? /[a-z](?:Of|For|Without)$/ : /[a-z]Of$/).test(before) && loneThing(p.word)) name = name.slice(0, name.length - (r.name.length - i)) + "The" + r.name.slice(i);
        }
        if (SORT_OF.test(name)) return null;
        if (name === r.name) return r;
        return name.length > MAX_LEN || c.recent.has(name.toLowerCase()) ? null : { ...r, name, variants: variants(name, splitCamel(name), { id: "quote" }) };
      };
    }
    const LINES = {
      said:    { shares: [  22,    22,   110,     45,      22,      22,    28,    45], tries: 16, extra: true, tune: c => saidRich(c) * (curClass && c.e && ["boss", "god", "writing", "concept"].includes(c.e.cat) ? 0.4 : 1), make: wellSaid(saidTale) },      // HeSeemsSoGentle, UnforgivingPier: what somebody says, as it is or with room for the pick. With a class chosen, the class is to be seen too
      voice:   { shares: [  25,    29,    29,     24,      21,      23,    15,    24], tries: 14, make: wellSaid(voiceTale) },      // FallBeforeKaom: a real line with a word of yours in it
      reuse:   { shares: [   4,     4,    12,     12,       8,       8,    10,    12], tries: 4, tune: c => (c.picks && c.picks.length > 1 && c.picks.some(e => e.cat === "quote") ? 5 : 1) * (curClass && c.picks && c.picks.length > 1 && !PLAIN(c.picks) ? 4 : 1), make: wellSaid(c => (c.picks && c.picks.length > 1 ? togetherTale(c) : reuseTale(c))) },      // YourFogRunsOut, KingInTheFlames: the shape of any line or name, with words of the pick
      react:   { shares: [   2,     2,     3,      0,     2.9,       3,     0,     0], make: c => reactTale(c.game, c.recent, c.e) },      // what PoE2's classes say about someone
      state:   { shares: [   3,     3,     6,      0,       0,       0,     0,     0], tries: 3, make: wellSaid(c => { const w = c.e && c.e.cat !== "quote" && c.e.cat !== "own" && mixNoun(c.e); return w ? (dice() < (curClass ? 0.2 : 0.33) ? restTale : stateTale)(c, { w: w.w, name: calledSo(w.w, w.name || THEMES.NAMES.has(w.w), c.e), src: c.e }) : null; }) },      // EntertainedLycia, DominusCantHideFromMe: a word from the middle of a line or the rest of one, with the pick
      flavour: { shares: [   4,     4,     5,      0,       0,       0,     0,     0], tries: 3, tune: c => (tauntsFor(c.e, c.game) ? (voicesOf.has(c.e.name.toLowerCase()) ? (curClass ? 5.5 : 11) : tauntsFor(c.e, c.game).length < 9 ? 6 : 2.5) : loud(c)), make: wellSaid(c => tauntTale(c) || (loud(c) ? flavourTale(c.game, c.recent, c.e) : null)) },      // its own flavour text
      line:    { shares: [ 0.5,   0.5,   0.5,      2,       0,       0,     0,     2], tries: 4, tune: c => (c.e && c.e.cat === "quote" ? (curClass ? 42 : 75) : c.picks.some(e => LINELESS.has(e.cat)) ? 0 : loud(c) * (c.tone === "epic" ? 2 : 1)), make: wellSaid(c => c.e && c.e.cat === "quote" ? pickedLine(c) : (p => lineTale(c.game, c.recent, [...new Set(p.themes.flatMap(t => byTheme.get(t) || []))], wordsFor(p, c.game)))(pick(c.picks))) },      // a line that shares a theme
      lines:   { shares: [   0,     0,     0,      7,       0,       0,     0,     7], tries: 14, tune: c => (c.picks.length > 2 ? 3 : 1), make: wellSaid(twoGaps) },      // DrownInASeaOfEmbers: a real line with two of yours in it
      remix:   { shares: [   3,     3,     4,    7.2,     7.7,     8.1,  10.3,   7.2], tune: c => (c.tone === "silly" ? 0.25 : c.tone === "epic" ? 0.5 : 1), make: c => c.remix() }      // KingInTheAshes: a real name with a word changed
    };
    // What the PoE2 classes say about who they meet: Huntress on Count Geonor -> HeHowledLikeAWolf
    const reactTo = new Map(), reactBy = new Map();
    yield;
    for (const row of ((typeof window !== "undefined" && window.NOE_REACTS) || "").split("\n")) {
      const i = row.indexOf(": ");
      if (i > 0) for (const part of row.slice(i + 2).split("; ")) {
        const [cls, lines] = part.split("="), r = { who: row.slice(0, i), cls: cls.toLowerCase(), lines: lines.split(" ") };
        tieTo(reactTo, r.who, r); tieTo(reactBy, r.cls, r);
      }
    }
    function reactTale(game, recent, e) {
      if (game !== "2") return null;
      const cls = e && e.cat === "class" ? e.name.toLowerCase() : curClass;
      let rows = e && e.cat !== "class" ? reactTo.get(e.name.toLowerCase()) || [] : reactBy.get(cls) || [];
      if (e && e.cat !== "class" && cls && rows.some(r => r.cls === cls) && dice() < 0.75) rows = rows.filter(r => r.cls === cls);      // the Witch's own words, when it's a Witch
      const all = rows.flatMap(r => r.lines.map(x => ({ x, r }))).filter(o => !recent.has(o.x.toLowerCase()) && !(curTone === "epic" && SALTY.test(o.x)));
      if (!all.length || dice() * 5 > all.length + 1) return null;
      const { x: name, r } = pick(all), src = e || entryCalled(r.who);
      return { name, template: "told-react", pattern: null, parts: [{ word: name, source: src ? { id: src.id, name: src.name, cat: src.cat } : null }], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    // An item in its own words: Radiant Grief -> NoManBurnsAlone. Something broad speaks through the items that are about it: Fire, Ignite
    const flavourOf = new Map();
    yield;
    for (const e of entries) if (e.cat === "quote" && e.full.length >= 8 && e.full.length <= MAX_LEN && !/\b(?:the|an?|of|to|for|and|with|is|are|my|your|in|if|than|or)$/i.test(e.name))
      for (const m of (e.desc || "").matchAll(/(?:^|, )From (.+?)(?=, From |, [^,]+ line|$)/g)) tieTo(flavourOf, m[1], e);
    // Taunts, whole: YoureOutOfMana, TryNotDying. For the one who says them and what he is part of, and for what they are about
    const voicesOf = new Map(), voiceTies = new Map(), tauntSeen = new Map(), tauntSaid = new Map();
    let tauntTurn = 0;
    const tauntNames = [];
    for (const r of ((typeof window !== "undefined" && window.NOE_VOICES) || "").split(";").filter(Boolean)) { const [who, l] = r.split("="); for (const w of who.split(",")) voiceTies.set(w.toLowerCase(), l.split("|").map(n => n.toLowerCase())); }
    const saidBySome = (e, names) => (e.desc || "").split(", ").some(d => / line$/.test(d) && names(d.slice(0, -5).toLowerCase()));
    yield;
    for (const e of entries) if (e.cat === "quote" && e.full.length >= 8 && e.full.length <= MAX_LEN && !/^(?:and you|but)\b/i.test(e.name) && (saidBySome(e, w => voiceTies.has(w)) || /Delirium atlas passives/.test(e.desc || "")))
      for (const n of new Set([...voiceTies.values()].flat())) voicesOf.set(n, [...(voicesOf.get(n) || []), e]);
    const tauntAbout = new Map(((typeof window !== "undefined" && window.NOE_TAUNTS) || "").split(";").filter(Boolean).map(r => { const i = r.indexOf("="); return [r.slice(0, i).toLowerCase(), new RegExp("\\b(?:" + r.slice(i + 1) + ")\\b", "i")]; }));
    const tauntFrames = new Map(((typeof window !== "undefined" && window.NOE_TAUNT_FRAMES) || "").split("|").filter(Boolean).map(r => { const i = r.indexOf("="); return [r.slice(0, i).toLowerCase(), r.slice(i + 1).split(" ")]; })), TAUNT_LOSSES = ((typeof window !== "undefined" && window.NOE_TAUNT_LOSSES) || "").split(" ").filter(Boolean);
    const TAUNT_LIGHT = /^(?:oof|ooh|oh|ugh|hmm|ouch|how cute|feeling|yes)\b|\b(?:mana|flask|pockets?|trinket|fanfare|lucky|tickles|sneeze|dying|finders|scraps|cat|foal|flattered|toys|handy|ok|cute|dog)\b/i;
    function tauntsFor(e, game) {
      if (!e || !["boss", "league", "mechanic", "mechitem", "currency", "place", "support", "ailment", "concept", "base"].includes(e.cat)) return null;
      const key = game + "|" + e.id + "|" + (curClass || "");
      if (!tauntSeen.has(key)) {
        const own = voicesOf.get(e.name.toLowerCase()), re = own ? null : tauntAbout.get(e.name.toLowerCase()), him = voicesOf.get("delirium") || [];      // none yet while only the first, small list is there
        const all = own || (re ? [...him, ...(curClass ? entries.filter(q => q.cat === "quote" && q.full.length >= 8 && q.full.length <= MAX_LEN && q.name.split(" ").length < 6 && saidBySome(q, w => w === curClass)) : [])].filter(q => re.test(q.name)) : []);
        tauntSeen.set(key, [...new Set(all)].filter(q => q.game === "b" || q.game === game));
      }
      const l = tauntSeen.get(key);
      return l.length ? l : null;
    }
    function tauntTale(c) {
      const l = (tauntsFor(c.e, c.game) || []).filter(q => !c.recent.has(q.full.toLowerCase()) && !(c.tone === "epic" && (TAUNT_LIGHT.test(q.name) || SALTY.test(q.full)))), turn = ++tauntTurn, fresh = l.filter(q => !(turn - tauntSaid.get(q.id) < 40));      // each waits a good while before it is said again
      if (!fresh.length || (l.length < 6 && dice() > (l.length + 1) / 7)) return null;
      // Out of mana, an empty flask: what he says about it, taken further
      const frames = tauntFrames.get(c.e.name.toLowerCase());
      if (frames && dice() < 0.6) {
        const form = pick(frames), x = pick(TAUNT_LOSSES), q = pick(fresh), xq = voicesOf.get("delirium").find(l => (l.game === "b" || l.game === c.game) && new RegExp("\\b" + x + "\\b", "i").test(l.name)), a = c.e.tokens.find(t => t.pos === "n" && !t.derived && !t.loose);
        const name = a && form.replace("{a}", a.w).replace("{x}", x), ref = l => ({ id: l.id, name: l.name, cat: l.cat });
        if (!name || name.length > MAX_LEN || tauntNames.includes(name) || c.recent.has(name.toLowerCase()) || !valid(name, [{ w: a.w, pos: "n", src: c.e }], {})) return null;
        tauntNames.push(name); if (tauntNames.length > 45) tauntNames.shift();
        return { name, tells: c.e.id, template: "told-remade", pattern: null, parts: name.split(new RegExp("(" + a.w + "|" + x + ")")).filter(Boolean).map(w => ({ word: w, source: ref(w === a.w ? c.e : w === x && xq || q) })), variants: variants(name, splitCamel(name), { id: "quote" }) };
      }
      const r = remake(fresh, wordsFor(c.e, c.game), { ...c, splice: true }, c.e.id), used = r && r.parts.find(p => p.source && p.source.cat === "quote");
      if (used) tauntSaid.set(used.source.id, turn);
      return r;
    }
    function flavourTale(game, recent, e) {
      if (e.cat === "own") return null;
      const own = flavourOf.get(e.name.toLowerCase()), broad = e.cat === "ailment" || e.cat === "concept", x = dice();
      const list = own || (broad ? [...new Set(e.themes.flatMap(t => byTheme.get(t) || []))].filter(q => THEMES.themesOfText(q.name).some(t => e.themes.includes(t))) : []);      // a line about fire has to say so itself
      const ok = list.filter(q => (q.game === "b" || q.game === game) && !recent.has(q.full.toLowerCase()));
      if (!ok.length || x > (own ? ok.length < 2 ? 0.3 : 0.6 : Math.min(0.03 * ok.length, 0.4))) return null;       // one line wears out faster than five
      return remake(ok, wordsFor(e, game), { game, recent, tone: curTone }, e.id);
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
