    // Theme matching: once one part is picked, parts sharing one of its themes are THEME_BOOST times likelier.
    const shares = (themes, seed) => !!(seed && seed.size && themes && themes.some(t => seed.has(t)));
    const clashes = (themes, seed) => !!(seed && seed.size && themes &&
      themes.some(t => (CLASHES[t] || []).some(c => seed.has(c))) && !shares(themes, seed));
    const linked = (themes, seed) => !!(seed && seed.size && themes &&
      themes.some(t => THEMES.RELATED[t] && [...THEMES.RELATED[t]].some(r => seed.has(r))));
    const kinTo = (themes, seed) => { if (seed && themes) for (let i = 0; i < themes.length && themes[i][0] === "@"; i++) if (seed.has(themes[i])) return true; return false; };
    const fit = (themes, seed) => (kinTo(themes, seed) ? KIN_BOOST : shares(themes, seed) ? THEME_BOOST : clashes(themes, seed) ? THEME_CLASH
      : linked(themes, seed) ? RELATED_BOOST : 1);
    // A word from the lore: from one of the seed's themes (or a linked one), else any theme.
    function loreWord(seed) {
      const themes = seed && seed.size ? [...seed].filter(t => THEMES.WORDS[t]) : [];
      let theme;
      if (themes.length && Math.random() < 0.75) theme = pick(themes);
      else if (themes.length && Math.random() < 0.7) {
        const rel = [...(THEMES.RELATED[pick(themes)] || [])].filter(t => THEMES.WORDS[t]);
        theme = rel.length ? pick(rel) : pick(themes);
      } else theme = pick(Object.keys(THEMES.WORDS));
      const w = pick(THEMES.WORDS[theme]);
      return { w, pos: "x", src: null, themes: [theme, ...THEMES.themesOfWord(w)] };
    }
    const word = w => ({ w, pos: "x", src: null, themes: THEMES.themesOfWord(w) });
    let curGame = "1";
    let chipSpeakers = new Set();
    let chipLeagues = [];
    let curClass = null, curAsc = null;
    yield;
    for (const e of entries) if (e.cat === "place" && !/^the\b|['\u2019]/i.test(e.name) && !PLACE_NAMES.has(e.full.toLowerCase()) && !e.tokens.some(t => t.pos === "p"))
      { theSpots.add(e.full.toLowerCase()); for (const t of e.tokens) if (t.silly) theSpots.add(t.w.toLowerCase()); }
    const classGroups = new Map();      // necromancer -> witch
    yield;
    for (const e of entries) if (e.cat === "class") for (const t of e.tokens) if (t.cls && !t.silly && e.classes && !classGroups.has(t.w.toLowerCase())) classGroups.set(t.w.toLowerCase(), e.classes[0]);
    // "Piety line" -> "Piety"; "The Maven line" -> "Maven"
    const speakerOf = e => lettersOnly(String(e.desc || "").split(/,/)[0].replace(/ line\b.*/, "").replace(/^The\s+/i, "")
      .split(/\s+/).map(cap).join(""));
    // League tags: the first word of each league, recent ones far more often ("Covens", "Mirage", "Conquerors")
    const RECENT_LEAGUES = new Set(["Covens", "Allflame", "Mirage", "Keepers", "Settlers", "Necropolis", "Conquerors", "Runes",
      "Forbidden", "Dawn", "Abyssal"]);
    const LEAGUE_SKIP = /^(Standard|Hardcore|Ruthless|Solo|Self|Found|Of|The|Lake|Rise|Fate)$/;
    // How players actually tag recent leagues in names (Covens_X, X_Umbra, CoW_X), most used first
    const LEAGUE_SLANG = { "1": [["Covens", 10], ["Umbra", 6], ["Coven", 4], ["Mirage", 6], ["Keepers", 5], ["Allflame", 5], ["Settlers", 3], ["Necropolis", 2]],
      "2": [["CoW", 8], ["Conquerors", 5], ["Conq", 4], ["Runes", 3], ["Aldur", 2], ["Rites", 3], ["Abyssal", 2], ["Dawn", 1]] };
    // A picked league's tags: Covens of Umbra -> Covens/Umbra/Coven; Conquerors of Wraeclast -> CoW/Conq/Conquerors
    const LEAGUE_TAGS = { "Curse of the Allflame": ["Allflame"], "Covens of Umbra": ["Covens", "Covens", "Umbra", "Coven"], "Conquerors of Wraeclast": ["CoW", "CoW", "Conq", "Conquerors"],
      "Keepers of the Flame": ["Keepers", "KeepersOfFlame"], "Settlers of Kalguur": ["Settlers", "Kalguur"], "Runes of Aldur": ["Runes", "Aldur"],
      "Forbidden Rites": ["Rites", "Forbidden"], "Rise of the Abyssal": ["Abyssal", "Rise"], "Dawn of the Hunt": ["Dawn", "Hunt"],
      "Fate of the Vaal": ["Fate", "Vaal"], "Lake of Kalandra": ["Lake", "Kalandra"], "Mercenaries of Trarthus": ["Mercs", "Trarthus"] };
    function tagsOf(e) {
      if (LEAGUE_TAGS[e.name]) return LEAGUE_TAGS[e.name];
      const w = (e.full.match(/[A-Z][a-z]+/g) || []).filter(x => !LEAGUE_SKIP.test(x) && x.length <= 11);
      return w.length ? w : [lettersOnly(e.full).slice(0, 11)];
    }
    function leagueTags(old) {
      if (!old) return LEAGUE_SLANG[curGame].concat(leagueTags(true).map(([t]) => [t, 0.4]));
      const out = [];
      for (const e of entries) {
        if (e.cat !== "league" || !(e.game === "b" || e.game === curGame)) continue;
        if (LEAGUE_TAGS[e.name]) continue;             // recent ones are in LEAGUE_SLANG
        const w = e.full.match(/[A-Z][a-z]+/g) || [];
        const tag = w.find(x => !LEAGUE_SKIP.test(x));
        if (!tag || tag.length > 11) continue;
        if (!RECENT_LEAGUES.has(tag)) out.push([tag, 1]);
      }
      return out.length ? out : [["League", 1]];
    }
    // speaker -> their short lines, so a picked character ("Piety") can bring their own ("Kill me")
    const speakerLines = new Map();
    yield;
    for (const e of entries) {
      if (e.cat !== "quote" || e.full.length > 14 || !/ line\b/.test(e.desc || "")) continue;
      const s = speakerOf(e).toLowerCase();
      if (!speakerLines.has(s)) speakerLines.set(s, []);
      speakerLines.get(s).push(e);
    }
    const twistCache = new Map();
    const canTwist = s => { if (!twistCache.has(s)) twistCache.set(s, twistOptions(s).length > 0); return twistCache.get(s); };
    // Things that belong to whoever says a line: their class's skills, gear, uniques, notables and ascendancies,
    // or a character's own items ("Atziri's Acuity") and trade. Falls back to game things on the line's themes.
    const plainNoun = e => { const t = e.tokens[e.tokens.length - 1]; return !!t && t.pos !== "a" && !FRAGMENTS.has(t.w.toLowerCase()); };
    const inGameNow = e => e.game === "b" || e.game === gameNow;
    const relCache = new Map();
    function relatedTo(e) {
      const said = String(e.desc || "").split(",").map(d => d.replace(/ line\b.*/, "").trim());
      const mine = CLASS_GEAR[gameNow];
      let cls = curClass && e.classes.includes(curClass) && spokenByClass(e) ? curClass : null;
      if (!cls) for (const d of said) if (mine[d.toLowerCase()]) { cls = d.toLowerCase(); break; }
      const who = cls ? cls : said[0].replace(/^The\s+/i, "").split(/\s+/)[0].toLowerCase();
      const key = gameNow + "|" + who + (cls || NPC_THINGS[who] ? "" : "|" + e.themes.join());
      if (relCache.has(key)) return relCache.get(key);
      const groups = [];     // [weight, [{ w, src }]]
      const add = (weight, list) => { if (list.length) groups.push([weight, list]); };
      const words = str => str.split(" ").map(w => ({ w, src: null }));
      const whole = list => list.filter(x => x.full.length >= 3 && x.full.length <= 13 && plainNoun(x)).map(x => ({ w: x.full, src: x }));
      if (cls) {
        const own = entries.filter(x => inGameNow(x) && x.classes.includes(cls));
        const themes = new Set(THEMES.classThemes(cls));
        const uniques = own.filter(x => x.cat === "unique");
        if (mine[cls]) add(3, words(mine[cls]));      // a class from the other game has no gear here
        add(4, whole(own.filter(x => x.cat === "skill" && x.name.split(" ").length <= 2)));
        add(3, whole(own.filter(x => x.cat === "notable" && x.name.split(" ").length <= 2 && x.classes.length <= 2)));
        add(3, whole(uniques.length >= 5 ? uniques : uniques.concat(entries.filter(x => x.cat === "unique" && inGameNow(x) && !x.extra && x.themes.some(t => themes.has(t))))));
        add(1, whole(own.filter(x => x.cat === "class" && x.name.toLowerCase() !== cls)));
      } else {
        const owned = [];
        for (const x of entries) {
          if (x.cat === "quote" || !inGameNow(x)) continue;
          const m = /^(\S+?)['’]s? (.+)$/.exec(x.name), of = /^(.+) of (\S+)$/.exec(x.name);
          const w = m && m[1].toLowerCase() === who ? m[2] : of && of[2].toLowerCase() === who ? of[1] : null;
          const flat = w && w.split(/\s+/).map(lettersOnly).map(cap).join("");
          if (flat && flat.length >= 3 && flat.length <= 13 && !/Of|The/.test(flat)) owned.push({ w: flat, src: x });
        }
        if (NPC_THINGS[who]) add(3, words(NPC_THINGS[who]));
        add(3, owned);
        if (!groups.length && e.themes.length) {
          const themed = entries.filter(x => inGameNow(x) && !x.extra && x.name.split(" ").length <= 2 && x.themes.some(t => e.themes.includes(t)));
          for (const cat of ["skill", "unique", "notable", "keystone"]) add(1, whole(themed.filter(x => x.cat === cat)));
        }
      }
      relCache.set(key, groups);
      return groups;
    }
    function relatedWord(e, room, singular) {
      const groups = relatedTo(e).map(([wt, list]) => [wt, list.filter(x => x.w.length <= room && !(singular && isPlural(x.w)))]).filter(([, l]) => l.length);
      return groups.length ? pick(pickWeighted(groups, ([wt]) => wt)[1]) : null;
    }
    // "I'll have your head beast" -> IllHaveYourSwordBeast
    function relLine(t) {
      const spots = relSpots(t.w);
      if (!spots) return null;
      const w = spots.w.slice();
      const ends = i => i === w.length - 1 || /^(Is|Are|Was|Of|To|In|On|At|And|For|With|Will|Has|Have|From|Shall|Must|Never|Now|Again|Exile)$/.test(w[i + 1]);
      const i = pickWeighted(spots.at, i => ends(i) ? 5 : 1);
      const one = !isPlural(w[i]) && w[i] !== "Them" && w[i] !== "Em";
      const verb = one && i < w.length - 1;       // a verb may follow, so a singular stays singular: not HisMapsIsElsewhere
      const x = relatedWord(t.src, MAX_LEN - t.w.length + w[i].length, verb);
      if (!x || w.some(o => o.toLowerCase() === x.w.toLowerCase())) return null;
      const pron = /^(Me|You|It|Em|Them|Him)$/.test(w[i]);
      if (!pron && x.src && /['’]s?\b/.test(x.src.name)) return null;       // not BreakTheirKaomsHeart
      const lots = /^(More|All|These|Those|Many)$/.test(w[i - 1] || "");
      const word = (!one || lots) && x.w.length + t.w.length - w[i].length < MAX_LEN && !isPlural(x.w) && x.w.length <= 8 ? plural(x.w) : x.w;
      // "Stop me" -> StopTheShield, but StopMageblood, StopMinions
      const bareOk = !pron || isMany(word) || UNCOUNTED.test(word) || (x.src && ["unique", "class"].includes(x.src.cat));
      w[i] = bareOk ? word : "The" + word;
      if (w.join("").length > MAX_LEN) return null;
      return { ...t, w: w.join(""), rel: { ...x, w: word } };
    }
    // A short line and who said it. Mostly that's something of theirs (BringItOnSpear, HeadhunterSaysBackOff), sometimes their name.
    // named: the speaker was picked, so it has to be the name.
    function speakerForm(t, named) {
      const q = t.w, r = Math.random();
      if (q.length > 14) return null;
      const x = !named && Math.random() < 0.8 ? relatedWord(t.src, Math.min(13, MAX_LEN - q.length)) : null;
      if (x) {
        // a cry can sit right next to its owner's things (KillMeSpear); a longer line needs a "said" to make sense
        const cry = (q.match(/[A-Z][a-z]*/g) || []).length <= 2;
        const forms = [[cry ? 5 : 0.3, q + x.w], [cry ? 0.6 : 2, q + "Said" + x.w], [cry ? 0.6 : 2, x.w + (isPlural(x.w) ? "Say" : "Says") + q], [cry ? 1.5 : 0.1, x.w + q]];
        if (!HANGING.test(q)) forms.push([2, q + "With" + x.w], [2, q + "For" + x.w]);
        const open = forms.filter(([, f]) => f.length <= MAX_LEN);
        return open.length ? { ...t, w: pickWeighted(open, ([wt]) => wt)[1], rel: x } : null;
      }
      const who = speakerOf(t.src);
      if (who.length < 3 || who.length > 11) return null;
      // One name each: the speaker or an addressee, never both. Line first reads funniest: KillMePiety, ItBeginsDoryani
      const w = r < 0.5 ? q + who : r < 0.7 ? q + "Said" + who : r < 0.85 ? who + q : who + "Says" + q;
      return { ...t, w };
    }
    function pickWord(list, seed) {
      return word(pickWeighted(list, w => (wrongGame(w) ? 0 : fit(THEMES.themesOfWord(w), seed))));
    }

