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
    const inGameNow = e => e.game === "b" || e.game === gameNow;
    function pickWord(list, seed) {
      return word(pickWeighted(list, w => (wrongGame(w) ? 0 : fit(THEMES.themesOfWord(w), seed))));
    }

