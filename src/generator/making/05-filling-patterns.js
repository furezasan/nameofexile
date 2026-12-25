    // What fits a slot never changes for a pool, so work it out once
    const fitsCache = new Map(), cumOf = new Map();
    function slotWords(pool, slot) {
      if (!fitsCache.has(pool)) fitsCache.set(pool, new Map());
      const bySlot = fitsCache.get(pool);
      if (!bySlot.has(slot)) bySlot.set(slot, pool.filter(t => slotAccepts(slot, t)));
      return bySlot.get(slot);
    }
    function fillSlot(slot, pool, game, seed, seedCls) {
      if (slot === "rel" && Math.random() < 0.55) {
        const kinds = [...(seed || [])].filter(t => KIN_OF[t]);
        if (kinds.length) return word(pick(KIN_OF[pick(kinds)]));
      }
      const generic = { mister: curTone === "epic" ? NOBLES : MISTERS, honorific: HONORIFICS, sillyhon: SILLY_HONORIFICS, rebirth: REBIRTH, participle: PARTICIPLES,
        cur: CURRENCY_SLANG, count: COUNTS, mechverb: MECH_VERBS, suffix: SUFFIXES, rel: RELATIONS, job: JOBS,
        ord: ORDINALS, broadmeme: BROAD_MEMES, one: ONES, pron: PRONOUNS, verb: VERBS, level: LEVELS, craftverb: CRAFT_VERBS, gear: GEAR,
        tier: TIERS, modadj: MOD_ADJS, modcount: MOD_COUNTS };
      if (slot === "modthing" && Math.random() < 0.7) return pickWord(MOD_THINGS, seed);
      // A word from a real item mod, labelled as the prefix or suffix it is: "ShiningSuffix", "HalePrefix"
      if (slot === "modword" || slot === "modthing") {
        const t = pickWeighted(pool.filter(t => (t.src.cat === "prefix" || t.src.cat === "suffix") && !t.loose && !t.derived &&
          (t.pos === "a" || t.pos === "n") && t.w.length <= 9 && !HEAD_BAD.has(t.w.toLowerCase())), t => t.weight * fit(t.themes, seed));
        return t && { ...t, w: t.w + (t.src.cat === "prefix" ? "Prefix" : "Suffix") };
      }
      // "WillWorkFor...": currency in plural slang, or other payment
      if (slot === "workfor") return Math.random() < 0.7 ? word(plural(pick(inThisGame(CURRENCY_SLANG).filter(c => c !== "Chaos" && c !== "Vaal"))))
        : pickWord(["Divs", "Divs", "Chaos", "Food", "Loot", "Carries", "Exp", "Gold", "Mirrors", "TheTink", "Exposure", "Snacks", "Vaals"], seed);
      // "WillDieFor...": a god or boss, else something worth dying for
      if (slot === "diefor") {
        if (Math.random() < 0.4) return pickWord(["Loot", "Glory", "Divines", "Mirrors", "Mageblood", "Exalts", "Honour",
          "Ngamahu", "Fashion", "TheTink", "Divs", "Nothing", "Science", "Content", "Clout", "Gold", "Kalandra", "Gwennen", "Tujen",
          "Rog", "Kirac", "Zana", "Alva", "Einhar", "Niko", "Jun", "Navali", "Doryani", "OneMoreMap"], seed);
        return pickWeighted(pool.filter(t => slotAccepts("killtarget", t) || slotAccepts("person", t)), t => t.weight * fit(t.themes, seed));
      }
      if (slot === "memex" && Math.random() < 0.55) return pickWord(MEME_NOUNS, seed);
      // Addressed to the exile, or now and then to the chosen class or ascendancy
      if (slot === "abbrev") return word(pick(ABBREVS[curGame] || ABBREVS["1"]));
      if (slot === "shortcls") {
        const t = pickWeighted(pool.filter(t => t.cls === true && t.w.length <= 11 && (t.src.game === "b" || t.src.game === curGame)), t => t.weight * fit(t.themes, seed));
        return t;
      }
      // Only for a league the player picked: new characters are for the league they're starting
      if (slot === "leaguetag") return chipLeagues.length ? word(pick(tagsOf(pick(chipLeagues)))) : null;
      if (slot === "leaguebase") {
        const r = Math.random();
        if (r < 0.45) return pickWeighted(pool.filter(t => t.cls === true && t.w.length <= 11 && (t.src.game === "b" || t.src.game === curGame)), t => t.weight * fit(t.themes, seed));
        if (r < 0.65) return word(pick(ABBREVS[curGame] || ABBREVS["1"]));
        const t = pickWeighted(pool.filter(t => t.src && t.src.cat === "skill" && t.pos === "n" && !t.loose && !t.derived && t.w.length <= 9),
          t => t.weight * fit(t.themes, seed));
        return t;
      }
      if (slot === "rolething") {
        const r = Math.random();
        if (r < 0.25) return pickWord(STACKABLES, seed);
        if (r < 0.5) return pickWord(PLAYSTYLES.filter(p => p.length <= 9), seed);
        return pickWeighted(pool.filter(t => t.src && ["unique", "skill", "currency", "mechanic", "boss"].includes(t.src.cat) &&
          !t.loose && !t.derived && /^(n|p)$/.test(t.pos) && t.w.length <= 10 && !/s$/.test(t.w)), t => t.weight * fit(t.themes, seed));
      }
      if (slot === "hypething") {
        const r = Math.random();
        if (r < 0.3) return pickWord(PLAYSTYLES.filter(p => p.length <= 10), seed);
        if (r < 0.55) return pickWeighted(pool.filter(t => t.cls === true && t.w.length <= 11 && (t.src.game === "b" || t.src.game === curGame)), t => t.weight * fit(t.themes, seed));
        return pickWeighted(pool.filter(t => t.src && ["skill", "unique", "currency", "mechanic", "boss"].includes(t.src.cat) &&
          !t.loose && !t.derived && /^(n|p)$/.test(t.pos) && t.w.length <= 10), t => t.weight * fit(t.themes, seed));
      }
      if (slot === "twistquote") {
        for (let k = 0; k < 6; k++) {
          const t = pickWeighted(pool.filter(t => t.quote && t.w.length <= 20 && canTwist(t.w)),
            t => t.weight * fit(t.themes, seed) * (/\b(Alone|No (man|one))\b/i.test(t.src.name) ? 6 : 1));
          if (!t) return null;
          const tw = twistLine(t.w);
          if (tw) return { ...t, w: tw };
        }
        return null;
      }
      if (slot === "readwho") {
        if (Math.random() < 0.5) return word("Exile");
        const t = pickWeighted(pool.filter(t => t.cls === true && t.w.length <= 10 && (t.src.game === "b" || t.src.game === curGame)), t => t.weight * fit(t.themes, seed));
        return t || word("Exile");
      }
      if (slot === "lack") return word(lettersOnly(pick(inThisGame(Math.random() < 0.55 ? LACK_MASS : LACK_COUNT)).split(" ").map(cap).join("")));
      if (slot === "immunething") return word(lettersOnly(pick(IMMUNE_THINGS).split(" ").map(cap).join("")));
      if (slot === "alwaysverb") return pickWord(ALWAYS_VERBS, seed);
      if (slot === "bethings") return pickWord(BE_THINGS, seed);
      if (slot === "skipto") return pickWord(SKIP_TO, seed);
      if (slot === "swearthing") {
        if (Math.random() < 0.4) return pickWord(["Mageblood", "Headhunter", "Mirror", "Divines", "Exalts", "Tabula", "Bots", "Rmt", "Cheese", "Leech"], seed);
        return pickWeighted(pool.filter(t => t.whole === true && t.src.cat === "unique" && t.w.length <= 12), t => t.weight * fit(t.themes, seed));
      }
      if (slot === "bringback") {
        if (Math.random() < 0.5) return word(pickWeighted(leagueTags(true), ([, w]) => w)[0]);
        // The point is what's gone, so any game's old content will do
        return word(pick(["Harvest", "Legion", "Delve", "Bestiary", "Heist", "Sanctum", "Labyrinth", "Trials", "Ultimatum", "Valdos",
          "Fossils", "Essences", "Prophecies", "Shaper", "Elder", "Breach", "Ritual", "Blight", "Abyss", "Tujen",
          "Beastcrafting", "Awakeners", "Sextants", "Incubators", "Cadiro", "Zana", "Einhar", "Alva", "Niko", "Jun", "Betrayal",
          "Synthesis", "Metamorph", "Deli", "Simulacrum", "Lockstep", "Trialmaster", "Sekhemas", "Doryani", "Torment", "Talismans",
          "Tempests", "Nemesis", "Onslaught", "Warbands", "Bloodlines", "Strongboxes", "Leaguestart", "Ascendancy", "Fun"]));
      }
      if (slot === "addressee") {
        if (curClass && Math.random() < 0.3) {
          const t = pickWeighted(pool.filter(t => t.cls === true && t.src.classes.includes(curClass) && t.w.length <= 12), t => t.weight);
          if (t) return t;
        }
        return pickWord(ADDRESSEES, seed);
      }
      if (slot === "relquote") {
        if (!fitsCache.has(pool)) fitsCache.set(pool, new Map());
        const m = fitsCache.get(pool);
        if (!m.has(slot)) m.set(slot, pool.filter(t => slotAccepts(slot, t)));
        for (let k = 0; k < 6; k++) {
          const t = pickWeighted(m.get(slot), t => t.weight * fit(t.themes, seed));
          const got = t && relLine(t);
          if (got) return got;
        }
        return null;
      }
      // A short line with the one who says it ("Piety line" -> PietyKillMe / KillMeSaidPiety)
      if (slot === "spkquote") {
        // A picked character's own lines come first: pick Piety, get PietyKillMe
        const t = pickWeighted(pool.filter(t => t.quote && t.w.length <= 14 && /^\S.* line\b/.test(t.src.desc || "")),
          t => t.weight * fit(t.themes, seed) * (chipSpeakers.size && chipSpeakers.has(speakerOf(t.src)) ? 400 : 1));
        return t && speakerForm(t);
      }
      if (slot === "startplace") {
        const byGame = ([, gm]) => (gm === "b" || gm === game ? 1 : OTHER_GAME * 0.25);
        if (Math.random() < 0.3) return word(pickWeighted(START_FIXED, byGame)[0]);
        const s = pick(STARTS), [p] = pickWeighted(START_PLACES, byGame);
        return word((s === "NewLeagueNew" ? s : s) + p);
      }
      if (slot === "dateperson") {
        if (Math.random() < 0.45) return pickWord(DATE_NPCS, seed);
        return pickWeighted(pool.filter(t => t.w.length <= 10 && (slotAccepts("person", t) || slotAccepts("killtarget", t))),
          t => t.weight * fit(t.themes, seed));
      }
      if (slot === "verdictx") {
        const r = Math.random();
        if (r < 0.3) return pickWord(PLAYSTYLES, seed);
        const t = r < 0.65
          ? pickWeighted(pool.filter(t => t.src && t.src.cat === "skill" && !t.loose && !t.derived && t.src.full.length <= 13 &&
              t.src.name.split(/\s+/).length <= 2), t => t.weight * fit(t.themes, seed))
          : pickWeighted(pool.filter(t => t.cls === true && t.w.length <= 13), t => t.weight * fit(t.themes, seed));
        return t && (t.cls ? t : { ...t, w: t.src.full });
      }
      if (slot === "deathby" && Math.random() < 0.3) return pickWord(DEATH_CAUSES, seed);
      if (slot.startsWith("ph:")) {
        const p = PHRASES[slot.slice(3)];
        if (p.data && Math.random() < p.chance) {
          const accepts = p.data === "mechwhole" ? (t => t.whole === true && t.src.cat === "mechanic" && t.w.length <= 11)
            : p.data === "pet" ? (t => t.src.cat === "beast" && (t.whole || !/\s/.test(t.src.name)) && t.pos === "n" && !t.loose &&
              !t.derived && t.w.length <= 9 && !/s$/i.test(t.w) && !HEAD_BAD.has(t.w.toLowerCase()))
            : (t => slotAccepts(p.data, t));
          const t = pickWeighted(pool.filter(accepts), t => t.weight * fit(t.themes, seed));
          if (t) return p.plural ? { ...t, w: plural(t.w) } : t;
        }
        return pickWord(p.words, seed);
      }
      // Totems by default; any object or game thing otherwise: CleanYourFlasks, CleanYourSpiders
      if (slot === "cleanthing") {
        const r = Math.random();
        if (r < 0.25) return word("Totem");
        if (r < 0.55) return pickWord(ITEMS.filter(w => !/s$/.test(w) && w.length <= 10), seed);
        return pickWeighted(pool.filter(t => slotAccepts("cthing", t)), t => t.weight * fit(t.themes, seed));
      }
      // A whole skill name, "FrostWall" from Frost Wall
      if (slot === "skillwhole" || (slot === "toomany" && Math.random() < 0.7)) {
        const t = pickWeighted(pool.filter(t => t.src && t.src.cat === "skill" && !t.loose && !t.derived &&
          t.src.full.length <= 11 && t.src.name.split(/\s+/).length <= 2), t => t.weight * fit(t.themes, seed));
        return t && { ...t, w: t.src.full };
      }
      if (slot === "toomany") return Math.random() < 0.5 ? pickWord(MEME_NOUNS, seed)
        : pickWeighted(pool.filter(t => slotAccepts("memex", t)), t => t.weight * fit(t.themes, seed));
      if (slot === "agent" && Math.random() < 0.4) return pickWord(AGENTS, seed);
      if (slot === "memewho" && Math.random() < 0.12) return word("Exile");
      // "...WasRight": a proper name as is; a thing as "TheVoidWasRight"
      if (slot === "wasright") {
        const t = pickWeighted(pool.filter(t => slotAccepts("wasright", t)), t => t.weight * fit(t.themes, seed));
        return t && t.pos === "n" && Math.random() < 0.6 ? { ...t, w: "The" + t.w } : t;
      }
      if (slot === "ordthing") return Math.random() < 0.7 ? pickWord(ORD_THINGS, seed)
        : pickWeighted(pool.filter(t => slotAccepts("title", t) && !/s$/i.test(t.w) && t.w.length <= 7), t => t.weight * fit(t.themes, seed));
      if (slot === "lore") return loreWord(seed);
      if ((slot === "loremix" && Math.random() < 0.5)) return loreWord(seed);
      if (slot === "quotetail") return pickWord(QUOTE_PLACES, seed);
      if (slot === "broadmeme" && Math.random() < 0.3) return word(pick(GAME_MEMES[game]));
      if (slot === "spot" || slot === "spotin")      // a league only comes up when it was picked
        return pickWeighted(pool.filter(t => t.src && t.src.cat === "place" && slotAccepts(slot, t)), t => t.weight * fit(t.themes, seed));
      if (slot === "bookline") return word(bookLine());
      if (slot === "epicline") return word(epicLine());
      if (slot === "epicstuff") return pickWord(EPIC_STUFF, seed);
      if (slot === "realm") return pickWord(EPIC_REALMS, seed);
      if (slot === "mainline") return word(pick(pick(MAINS.filter(m => m.lines.length && (m.game === "b" || m.game === game))).lines));
      if (slot === "mainmech") return word(pick(MAINS.filter(m => m.game === "b" || m.game === game)).mech);
      if (slot === "sagaline") {            // the picked class's own story first
        const mine = SAGAS.filter(x => x.who && x.who === curClass);
        return word(pick(pickWeighted(mine.length && Math.random() < 0.5 ? mine : SAGAS, x => x.lines.length).lines));
      }
      // A whole skill, not half of one: TheyKilledIceNova. A class's own gear counts for more
      if (slot === "opthing" || slot === "nerfed" || slot === "chatx") {
        const x = Math.random();
        if (curClass && x < 0.4) { const own = gearTokens(game, curClass); if (own.length && slotAccepts(slot, own[0])) return own[0]; }
        if (x < 0.6) { const own = [...gearEntries.values()].filter(e => (e.game === "b" || e.game === game) && THEMES.isGear(e.name)); if (own.length) { const e = pick(own); return { w: e.full, pos: "n", src: e, themes: e.themes, weight: 1, gear: true }; } }
        if (x < 0.9 && slot !== "chatx") { const t = pickWeighted(pool.filter(t => t.src && t.src.cat === "skill" && !t.loose && !t.derived && !t.silly && t.src.full.length <= 13 && t.src.name.split(/\s+/).length === 2), t => t.weight * fit(t.themes, seed)); if (t) return { ...t, w: t.src.full }; }
      }
      if (slot === "gem") {
        const own = curClass && Math.random() < 0.6 ? e => e.classes.includes(curClass) : () => true, from = gems[Math.random() < 0.7 ? "skill" : "support"].filter(e => inGameNow(e) && own(e));
        const e = from.length ? pick(from) : null;
        return e && { w: e.full, pos: "n", src: e, themes: e.themes, weight: 1, free: true };
      }
      if (slot === "colourline") return word(colourLine(curClass));
      if (slot === "colourjoke") return word(pick(COLOUR_JOKES));
      if (slot === "betweenline") return word(betweenLine());
      if (slot === "doubtline") return word(doubtLine());
      if (slot === "errorline") return word(pick(ERROR_LINES));
      if (slot === "blameline") return word(pick(BLAME_LINES));
      if (slot === "kinthing" || slot === "kinwho" || slot === "kinjoke" || slot === "kinany") {
        const list = slot === "kinany" ? kin.things.concat(kin.who) : kin[slot === "kinthing" ? "things" : slot === "kinwho" ? "who" : "jokes"];
        return list.length ? word(pick(list)) : null;
      }
      if (slot === "minmaxline") return word(minMaxLine());
      if (slot === "chatline") return word(pick(CHAT_LINES));
      if (slot === "stackattr") return word(pick(["Str", "Strength", "Dex", "Int", "Attribute", "Str"]));
      if (slot === "factionline") return word(pick(FACTION_LINES));
      if (slot === "factionstar") return word(pick(FACTION_STARS));
      if (slot === "jobline" || slot === "jobthing") {      // the picked class's own workplace first
        const named = curAsc && curAsc.toLowerCase().split(" ").map(w => OFFICE_OF.get(w)).find(Boolean);
        const mine = OFFICES.filter(o => o === named || (!named && curClass && o.who.some(w => classGroups.get(w) === curClass)));
        const o = pick(mine.length && Math.random() < 0.85 ? mine : OFFICES);
        return word(pick(slot === "jobline" ? o.lines : o.things));
      }
      if (generic[slot]) return pickWord(generic[slot], seed);
      if (slot === "oldthing") return pickWord(OLD_THINGS[game], seed);
      if (slot === "secretline") return pickWord([boatLine()], seed);
      if (slot === "slashline") return pickWord(game === "1" ? SLASH.b.concat(SLASH[1]) : SLASH.b, seed);
      if (slot === "twinkgear") return pickWord(TWINK_GEAR[game], seed);
      if (slot === "pun") {
        const [w] = pickWeighted(PUNS, ([, g]) => (g === "b" || g === game ? 1 : 0));
        return word(w);
      }
      const chance = { group: [0.4, EPITHETS], tiny: [0.4, TINY], item: [0.6, ITEMS], folk: [0.7, FOLK], thehead: [0.35, THE_HEADS],
        epithet: [0.5, EPITHETS], title: [0.6, TITLES] }[slot];
      if (chance && Math.random() < chance[0]) return pickWord(chance[1], seed);
      // MTX armour sets ("AbyssalLich") stand in for the silly word now and then.
      if ((slot === "silly" || slot === "qol") && Math.random() < 0.3) {
        const sets = pool.filter(t => t.whole && t.src.cat === "mtx" && t.w.length <= 12);
        if (sets.length) return pickWeighted(sets, t => t.weight * fit(t.themes, seed));
      }
      if (slot === "silly") return pickWord(SILLY, seed);
      if (slot === "qol") return pickWord(QOL, seed);
      const cands = slotWords(pool, slot);
      let quick = null;
      if (cands.length > 300) {
        let c = cumOf.get(cands);
        if (!c) { let n = 0; cumOf.set(cands, c = cands.map(t => (n += Math.max(0, t.weight * (slot === "mod" && t.pos === "a" ? 2.5 : 1))))); }
        const top = Math.max(1, KIN_BOOST, THEME_BOOST, RELATED_BOOST) * Math.max(1, CLASS_BOOST);
        for (let k = 0; k < 60 && !quick; k++) { const at = Math.random() * c[c.length - 1]; let lo = 0, hi = c.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; if (c[m] < at) lo = m + 1; else hi = m; } const t = cands[lo]; if (Math.random() * top < fit(t.themes, seed) * (seedCls && seedCls.size && t.src && t.src.classes.some(c => seedCls.has(c)) ? CLASS_BOOST : 1)) quick = t; }
      }
      const got = quick || pickWeighted(cands, t => t.weight * (slot === "mod" && t.pos === "a" ? 2.5 : 1) *
        fit(t.themes, seed) * (seedCls && seedCls.size && t.src && t.src.classes.some(c => seedCls.has(c)) ? CLASS_BOOST : 1));
      return got && slot === "area" ? areaForm(got) : got;
    }

    // Which game a part belongs to: its entry's, or a game-only list word's ("Recombed" is PoE1).
    const partGame = p => (p.src && p.src.game !== "b" ? p.src.game : GAME_ONLY[String(p.w).toLowerCase()] || null);
    // Words that never stand as a thing by themselves: TheLessFearedOrigin, WithinExpedition, CruelAfterCrone
    const NO_THING = /^(?:Within|Beyond|Into|Never|Less|More|When|Where|While|Afar|Broad|Sinister|Cruel|Ruthless|Frigid|Hinder|Desperate|Acute|Bleak|Elegant|Lavish|Costly|Dense|Invisible|Iridescent|Malignant|Persistent|Abundant|Simple|Senior|Silken|Lunar|Solar|Sylvan|Tame|Smooth|Faster|Enhance|Embitter|Conquer|Empower|Excise|Invert|Cultu|Simula|Civil|Crystalline|Revelatory|Reposition|Ignore|Passthrough|Lay|Blunt|Limp|Rabid|Feeble|Hasty|Mad|Slow|Rare|Short|Darkest|Brittle|Think|Seek|That|This|What|Minor|Ones|Good|Casts|Remote|Swift|Begin|Comes)$/;
    function valid(name, parts, tpl) {
      if (parts.some(p => p.pos === "n" && NO_THING.test(p.w) && !(p.src && p.src.cat === "own"))) return false;
      // No PoE1-only and PoE2-only parts in one name ("RecombedYourFlail")
      const games = new Set(parts.map(partGame).filter(Boolean));
      if (games.size > 1) return false;
      // Gendered titles must fit the person: no "KingAtziri", no "QueenKaom"
      for (let i = 0; i + 1 < parts.length; i++) {
        const t = String(parts[i].w).toLowerCase(), who = String(parts[i + 1].w).toLowerCase();
        if (!parts[i + 1].src || parts[i + 1].pos !== "p") continue;
        if (MALE_TITLES.has(t) && FEMALE.has(who)) return false;
        if (FEMALE_TITLES.has(t) && !FEMALE.has(who)) return false;
      }
      if (!/^[A-Za-z]+$/.test(name)) return false;
      if (name.length < MIN_LEN || name.length > (tpl.maxLen || MAX_LEN)) return false;
      const words = parts.map(p => p.w.toLowerCase());
      if (new Set(words).size !== words.length) return false;
      for (let i = 0; i < words.length; i++)
        for (let j = 0; j < words.length; j++)
          if (i !== j && (words[j].includes(words[i]) ||
            (i < j && words[i].length >= 6 && words[i].slice(0, 5) === words[j].slice(0, 5)))) return false;   // NecromanticNecromancer
      if (tpl.id === "head-sfx" && NEEDS_THE.has(words[0])) return false;
      if (!tpl.echo && !(parts.length === 1 && parts[0].meta && name.length >= 17) && (fullNames.has(name.toLowerCase()) || fullNames.has(name.replace(/^The/, "").toLowerCase()))) return false; // no echoing an item name
      // Two words from the very same entry usually just rebuild the original name.
      const srcs = parts.filter(p => p.src).map(p => p.src.id);
      if (new Set(srcs).size !== srcs.length) return false;
      return true;
    }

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
        const [ia, ib] = [...ids].sort(() => Math.random() - 0.5);
        const ta = pick(byEntry.get(ia)), tb = pick(byEntry.get(ib));
        const A = ta.w, B = tb.w;
        // "Giant's Blood": Giant is a thing, not a person -> "BloodOfTheGiant", not "BloodOfGiant".
        const aThing = ta.pos === "n" || (ta.pos === "p" && NOT_PEOPLE.has(A.toLowerCase()));
        const opts = [];
        if (tb.pos === "n") {
          opts.push([A + B, "join"], [A + B, "join"]);                                             // WearyBlood, GiantTraveller
          if (ta.pos === "a") opts.push(["The" + A + B, "the"]);                 // TheWearyBlood
          if (ta.pos !== "a" && !ta.meta && !tb.meta && ta.src.cat !== "own" && tb.src.cat !== "own" && canFuse(A, B)) opts.push([A + B.toLowerCase(), "fused"]);   // Bloodtraveller
          if (ta.pos === "p") opts.push([(/s$/i.test(A) ? A : A + "s") + B, "poss"]);                  // GiantsTraveller
        }
        if (aThing && tb.pos === "n") opts.push([B + "OfThe" + A, "of-the"]);          // BloodOfTheTraveller
        if (ta.pos === "a" && asGroup(A) && tb.pos === "n") opts.push([B + "OfThe" + A, "of-the"]);  // BloodOfTheWeary
        if (!aThing && ta.pos === "p" && tb.pos === "n") opts.push([B + "Of" + A, "of"]);  // HeartOfKaom
        // Any two things or people can share a line, in either order: "KitavaStoleMyDivine", "NoMagebloodNoHeadhunter"
        const thing = t => t.pos === "n" || t.pos === "p" || (t.src.cat === "currency" && !byEntry.get(t.src.id).some(x => x.pos !== "a"));
        if (ta.pos === "p" && !aThing && tb.pos === "a") opts.push([A + "The" + B, "epithet"], [B + A, "join"], ["The" + B + A, "the"]);
        if (thing(ta) && thing(tb)) {
          const person = ta.pos === "p" && !aThing;
          opts.push([A + "And" + B, "and"]);
          if (tone !== "epic") opts.push([A + "Over" + B, "over"], [A + "Or" + B, "or"], [A + "For" + B, "for"]);
          if (tone !== "epic") opts.push(["No" + A + "No" + B, "no"], [agree(A, "Needs") + B, "needs"], [A + "Before" + B, "before"], [A + "Then" + B, "then"]);
          if (tone !== "epic" && person && tb.pos !== "p") opts.push([A + "StoleMy" + B, "stole"], [A + "OwesMe" + B, "owes"], [A + "Wants" + B, "wants"], [A + "Has" + B, "has"]);
        }
        // PrivateLeague + The Well of Souls: PrivateLeagueOfSouls, WellOfSoulsPL
        for (const t of chips) {
          if (t.src !== tb.src || !(t.pos === "t" || t.pos === "h" || t.pos === "s")) continue;
          if (t.pos !== "h" && ta.pos !== "a") for (let k = 0; k < 3; k++) opts.push([A + t.w, "tail", [ta, t]]);
          if (t.pos === "h") opts.push([ta.pos === "p" && !aThing && !/s$/i.test(A) ? A + "s" + t.w : A + t.w, "phrase", [ta, t]], [t.w + A, "phrase", [t, ta]]);
        }
        // Short pairs have room for one more word: "KitavasDivineOath", "RighteousJuggernautMoment"
        for (const [n, h] of opts.filter(([, h]) => h === "join" || h === "poss")) {
          if (Math.random() < 0.3) opts.push([n + pick(tone === "silly" || (tone !== "epic" && Math.random() < 0.4) ? MEME_AFTER : RELATIONS), h + "-tail"]);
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

    // Remix a real multi-word name: swap one word for a lore word that fits ("King in the Mists" -> KingInTheAshes).
    const SMALL = new Set(["of", "the", "a", "an", "in", "and", "to", "at", "for", "on", "by", "me", "my", "you", "i"]);
    const REMIX_CATS = new Set(["boss", "unique", "viscera", "mechitem", "card", "quest", "writing", "place", "league", "expansion", "keystone", "notable", "skill", "quote", "god"]);
    function remixName(pool, chips, buildSeed, game, recent) {
      const fromChips = chips.filter(t => t.src && REMIX_CATS.has(t.src.cat) && /\s/.test(t.src.name) && t.src.name !== "Curse of the Allflame");   // its one telling word has to stay
      const cands = fromChips.length ? fromChips.map(t => t.src) : null;
      if (chips.length && (!cands || new Set(chips.map(t => t.src.id)).size > 1)) return null;   // it could only hold one of them
      for (let attempt = 0; attempt < 30; attempt++) {
        let e;
        if (cands) e = pick(cands);
        else {
          const t = pickWeighted(pool, t => (t.src && REMIX_CATS.has(t.src.cat) && (t.pos === "n" || t.quote) ? t.weight * fit(t.src.themes, buildSeed) : 0));
          e = t && t.src;
        }
        if (!e) return null;
        const words = e.name.replace(/'s\b/gi, "s").split(/\s+/).map(lettersOnly).filter(Boolean);
        if (words.length < 2 || words.length > 5) continue;
        if (words.length === 2 && !cands && Math.random() < 0.6) continue;   // longer names keep more of their shape: SturdySand says little
        // Only nouns get swapped ("Mists", not "Radiant"); quotes have no word tags, so a themed word stands in.
        const nouns = new Set(e.tokens.filter(t => t.pos === "n" && !t.derived && !t.loose).map(t => t.w.toLowerCase()));
        const slots = words.map((w, i) => i).filter(i => !SMALL.has(words[i].toLowerCase()) && words[i].length >= 3 &&
          // in a spoken line only a last word after "the/my/of..." can change without breaking the sentence
          (e.cat === "quote" ? THEMES.themesOfWord(words[i]).length > 0 && i === words.length - 1 && /^(the|my|your|our|his|her|their|this|of|in|from|for|with|by)$/i.test(words[i - 1] || "") && !/(ed|ing|ly)$/.test(words[i]) : nouns.has(words[i].toLowerCase())));
        if (!slots.length) continue;
        // Prefer a word that has a theme (Mists, Fire, Blood): it is the one a lore word can stand in for.
        const themed = slots.filter(i => THEMES.themesOfWord(words[i]).length);
        const i = pick(themed.length ? themed : slots);
        const old = words[i];
        const seed = new Set(buildSeed && buildSeed.size ? buildSeed : THEMES.themesOfWord(old));
        const lw = loreWord(seed.size ? seed : null);
        let rep = lw.w;
        if (/[^s]s$/i.test(old) && !/s$/i.test(rep)) rep = plural(rep);
        if (rep.toLowerCase() === old.toLowerCase()) continue;
        // Not a word the name already has: no BallStaticOfStatic
        const root = w => w.toLowerCase().replace(/s$/, "");
        if (words.some((w, j) => j !== i && w.length >= 3 && root(w) === root(rep))) continue;
        if (cands && !words.some((w, j) => j !== i && w.length >= 3 && !SMALL.has(w.toLowerCase()))) continue;   // keep some of the pick
        const out = words.slice();
        out[i] = rep;
        const name = out.map(cap).join("");
        if (!/^[A-Za-z]+$/.test(name) || name.length < MIN_LEN || name.length > MAX_LEN) continue;
        if (fullNames.has(name.toLowerCase()) || recent.has(name.toLowerCase())) continue;
        return {
          name,
          template: "remix",
          parts: [{ word: e.name, source: { id: e.id, name: e.name, cat: e.cat } },
            { word: cap(rep), source: null }],
          variants: variants(name, out, { id: "remix" })
        };
      }
      return null;
    }

