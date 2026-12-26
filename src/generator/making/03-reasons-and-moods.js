    // What a word says about its item, for the list under the name: Walrus is Mageblood's cold resistance
    const STAT_SAID = { F: "fire damage", f: "fire resistance", C: "cold damage", c: "cold resistance", L: "lightning damage", l: "lightning resistance", X: "chaos damage", x: "chaos resistance", P: "physical damage", H: "life", M: "mana", E: "energy shield", A: "armour", V: "evasion", N: "minions", U: "curses", h: "leech", R: "item rarity", W: "movement speed", T: "attack and cast speed" };
    const SIGN_SAID = { steal: "stealing mods", rare: "rare monsters", flaskup: "flasks", charmup: "charms", mirror: "mirrored mods", sockets: "sockets", onelife: "life", lowlife: "low life", cull: "culling strike", sacrifice: "sacrifice", trigger: "triggered skills", onslaught: "onslaught", immune: "immunities", phasing: "phasing", consecrate: "consecrated ground", blind: "blind", taunt: "taunt", corrupt: "corruption", volley: "extra projectiles", knock: "knockback", luck: "luck", abyss: "abysses", syndicate: "the Immortal Syndicate", menagerie: "beasts", blight: "blights", breach: "breaches", delirium: "delirium", sulphite: "sulphite", essence: "essences", expedition: "expeditions", harbinger: "harbingers", harvest: "harvests", heist: "heists", incursion: "incursions", labyrinth: "the Labyrinth", legion: "legions", mercenary: "mercenaries", mirage: "mirages", torment: "tormented spirits", ritual: "rituals", ore: "ore deposits", wildwood: "the Wildwood", strongbox: "strongboxes", shrine: "shrines", synthesis: "memories", ultimatum: "ultimatums", demons: "demons", rogueexile: "rogue exiles", exarch: "the Searing Exarch", eater: "the Eater of Worlds", conqueror: "the Conquerors", maven: "the Maven", scarab: "scarabs", sentinel: "sentinels", cards: "divination cards", thread: "threads", mapboss: "map bosses", quantity: "loot", packs: "monster packs", gamble: "random modifiers", experience: "experience", gemlevel: "gem levels", double: "repeats", cooldown: "cooldowns", always: "permanent effects", kills: "kills" };
    function whyWord(id, word, game) {
      const e = byId.get(id);
      if (!e || GROUPLESS.has(e.cat) || e.full.toLowerCase().includes(word.toLowerCase().replace(/s$/, ""))) return null;
      const has = g => [g.n, g.a, g.who, g.hues, g.jokes].some(l => l.includes(word)), gs = groupsOf(e, game).filter(has).sort((p, q) => (q.kind === "piece") - (p.kind === "piece") || (p.kind === "general") - (q.kind === "general") || atlasIds.has(e.id) && !!q.sign - !!p.sign || q.weight - p.weight), g = gs[0];
      if (!g || g.kind === "piece") return null;
      if (g.sign === "legacies") return /^(?:Amethyst|Basalt|Bismuth|Diamond|Gold|Granite|Jade|Quicksilver|Ruby|Sapphire|Silver|Stibnite|Sulphur|Topaz)$/.test(word) ? "Legacy of " + word : "legacies";
      if (g.sign) return SIGN_SAID[g.sign] || "its mods";
      if (!g.idea) return g.why || null;
      const l = [...traitsFor(e, game)].filter(q => MOOD_OF[q] === g.idea), resist = l.find(q => /[fclx]/.test(q)), deals = l.find(q => !/[fclx]/.test(q));
      return STAT_SAID[(MOOD_MORE[g.idea] || "").split(" ").includes(word) ? resist || deals : deals || resist] || null;
    }
    // How the list ties a word's reason to its thing: Speed on Mageblood, voice lines of the Shaper, Frostbolt which only goes with Added Cold Damage
    const KIN_CELLS = new Set(["users", "support", "fits", "allies", "area", "drops", "near", "ascendancy", "uniques", "maker", "related", "people", "mechanics", "rewards"]);
    function whyLink(id, word, game) {
      const e = byId.get(id), g = e && TABLES[e.cat] && groupsOf(e, game).filter(x => [x.n, x.a, x.who].some(l => l.includes(word))).sort((p, q) => (q.kind === "piece") - (p.kind === "piece") || q.weight - p.weight)[0];
      return !g ? "on" : g.people ? "with" : KIN_CELLS.has(g.cell) ? "near" : g.cell === "lines" ? "of" : "on";
    }
    const pickGroup = (e, game) => { const l = groupsOf(e, game); return l.length ? pickWeighted(l, g => g.weight) : null; };
    const twinOf = e => ({ ...e, id: e.id + "~", real: e });      // two words of one thing count as two
    const HIDE_MORE = 0.12;
    const sameSaid = (a, n) => { if (!a || !n) return false; const l = piecesOf(a.replace(/([a-z])(?=[A-Z])/g, "$1 ")), t = l[l.length - 1] || a; return l.some(p => single(p) === single(n)) || (synOf.get(t) || synOf.get(single(t)) || synAdj.get(t) || []).includes(n) || (synOf.get(n) || []).includes(t); };
    let seenBy = null;      // the capsule this roll is seen through, so that it stays noticeable beside a pick
    // Now and then a built-in pick is there by what it does, not by its name. With several picks one of them always keeps its name
    function standIn(chips) {
      const srcs = [...new Map(chips.map(t => [t.src.id, t.src])).values()], can = srcs.filter(e => !["own", "meta", "build", "quote", "class", "league", "expansion", "god", "boss"].includes(e.cat));
      const mood = can.map(e => [e, pickGroup(e, gameNow)]).filter(x => x[1]);
      const turned = can.find(turnOf);
      if (!can.length || !turned && dice() > (mood.length ? HIDE_MORE : 0) + (curTone === "epic" ? (srcs.length > 1 ? 0.55 : 0.5) : srcs.length > 1 ? 0.45 : 0.25)) return chips;
      const by = mood.length && (turned || dice() < 0.8) ? pick(mood) : null, e = by ? by[0] : pick(can), k = kinOf([e], true), tok = (w, pos) => ({ w, pos, src: e, themes: by ? e.themes.concat(THEMES.themesOfWord(w)) : e.themes, weight: 1, named: true, standin: true });
      if (by) {      // what its mods do: flames, a salamander, crimson
        const m = by[1], also = pickGroup(e, gameNow), some = (l, n) => l.slice().sort(() => dice() - 0.5).slice(0, n);
        if (m.n.length + also.n.length > 1) return chips.filter(t => t.src.id !== e.id).concat(some(m.n, 4).concat(some(also.n, 2), some(m.who, 1)).map(w => tok(w, "n")), some(m.a, 2).concat(some(m.hues, 1)).map(w => tok(w, "a")), curTone === "silly" && m.jokes.length ? [tok(pick(m.jokes), "j")] : []);
      }
      if (!k.things.length) return chips;
      const words = [...k.things, ...k.who].sort(() => dice() - 0.5).slice(0, 5).map(w => tok(w, "n"));
      const act = activeOf(e);
      if (act) words.push(tok(pick(act.ing), "a"), tok(pick(act.ed), "a"));      // BurningCrown, ScorchedThrone
      if (curTone === "silly" && k.jokes.length) words.push(tok(pick(k.jokes), "j"));
      return chips.filter(t => t.src.id !== e.id).concat(words);
    }

    // Epic spells builds out: HolyFlameOfTheSentinel, not HFTOfTheSentinel. PL stays: that is what the league is called.
    yield;
    const classWords = new Set(entries.filter(e => e.cat === "class").flatMap(e => e.name.toLowerCase().split(/\s+/)));
    function spelledOut(e, toks) {
      if (curTone !== "epic" || !toks.length || e.cat === "own" || e.name === "Private League") return toks;
      const kept = toks.filter(t => !/[A-Z]{2}/.test(t.w));
      if (kept.some(t => !t.silly)) return kept;
      if (/^[A-Z]+$/.test(e.name)) return toks;
      const words = e.name.split(/\s+/).map(w => cap(lettersOnly(w))), t0 = toks[0];
      while (words.length > 2 && classWords.has(words[words.length - 1].toLowerCase())) words.pop();
      let w = /^ES$/i.test(words[0]) ? "Shield" + (words[1] || "") : words.slice(0, 2).join("");
      if (w.length > 14) w = words.slice(0, 2).sort((a, b) => b.length - a.length)[0];
      metaKinds.set(w, metaKinds.get(t0.w) || "build");
      return [{ ...t0, w }];
    }

    // A voice line picked as a must-include: its telling words and who says it, so that more than the whole line can carry it
    let knownPos = null;
    function dressLine(e) {
      if (e.dressed) return;
      if (!knownPos) {
        knownPos = new Map();
        for (const x of entries) if (x.cat !== "quote" && x.cat !== "mtx") for (const t of x.tokens) if ((t.pos === "n" || t.pos === "a") && !t.derived && !t.loose && !t.meta && !knownPos.has(t.w)) knownPos.set(t.w, t.pos);
      }
      const add = (w, pos) => { if (!e.tokens.some(t => t.w === w)) e.tokens.push({ w, pos, poss: false, src: e, themes: [...new Set([...THEMES.themesOfWord(w), ...e.themes])], line: true }); };
      const said = [...new Set(e.name.replace(/'s\b/g, "").split(/[^A-Za-z']+/).filter(w => /^[A-Za-z]{4,12}$/.test(w) && !LINE_DULL.test(w)).map(cap))];
      const known = said.filter(w => knownPos.has(w)).sort((a, b) => (lineWords.get(a.toLowerCase()) || 0) - (lineWords.get(b.toLowerCase()) || 0)).slice(0, 3);
      // Who says it, unless that is one of the classes: a Witchhunter has no use for "Duelist"
      const by = speakerOf(e), who = /^[A-Z][a-z]{2,11}$/.test(by) ? by : String(e.desc || "").split(/[\s,]+/).find(w => /^[A-Z][a-z]{2,11}$/.test(w) && !/^(?:The|Line)$/.test(w));
      if (who && !CLASS_ATTR[who.toLowerCase()] && !LINE_DULL.test(who)) add(who, "n");
      for (const w of known.reverse()) add(w, knownPos.get(w));      // the most telling word last, where it is used most
      if (!e.tokens.length) { const w = said.concat(e.name.split(/[^A-Za-z]+/).filter(w => /^[A-Za-z]{4,12}$/.test(w)).map(cap)).sort((a, b) => b.length - a.length)[0]; if (w) add(w, "n"); }
      if (!e.tokens.length && who) add(who, "n");
      e.dressed = true;
    }
    const LINE_DULL = /^(?:this|that|these|those|there|here|what|when|where|which|will|would|shall|should|could|have|been|being|were|with|your|yours|mine|them|they|their|than|then|from|into|onto|upon|only|just|more|most|much|many|some|such|very|once|ever|never|always|again|still|even|also|make|made|take|come|goes|gone|give|given|know|like|look|want|need|must|does|done|before|after|about|enough|good|well|back|down|over|under|every|other|another|nothing|something|everything|anything|quickly|perhaps|yeah|line)$/i;
    function chipTokens(chipIds, game) {
      const out = [];
      for (const id of chipIds) {
        const e = byId.get(id);
        if (!e) continue;
        if (e.cat === "quote") dressLine(e);
        // "Divine Orb" is about Divine: Orb alone could be any of them
        const telling = e.cat === "currency" ? e.tokens.filter(t => !/^orb/i.test(t.w)) : [];
        const jokes = curTone === "silly" && e.tokens.some(t => t.silly);
        // Vitality, or the Chance in "Orb of Chance": a word that is all there is to the pick is never just a scrap of a longer name
        const plain = new Set((telling.length ? telling : e.tokens).filter(t => !t.loose && !t.derived && !t.silly).map(t => t.w)), named = plain.size === 1;
        for (const t of spelledOut(e, telling.length ? telling : e.tokens)) {
          if (t.silly && !jokes) continue;
          for (let n = jokes && !t.silly ? 3 : 1; n > 0; n--) out.push({ ...t, named: named && plain.has(t.w), weight: (t.loose ? 0.25 : 1) * owed(e, t.w) });     // the real spellings still get half
        }
        if (e.cat === "quote") out.push({ w: e.full, pos: "q", quote: true, src: e, weight: 1, themes: e.themes });
        if (e.cat === "class") { const c = clsTokens(e, 1); if (c.length) out.push(pickWeighted(c, t => t.weight)); }
        const wt = wholeToken(e, 1);
        if (wt) out.push(wt);
        if ((e.cat === "skill" || e.cat === "support") && / /.test(e.name) && !/ of /.test(e.name) && e.full.length <= 12) out.push({ w: e.full, pos: "n", fullOnly: true, src: e, weight: 1, themes: e.themes });      // RaiseZombieNeedsFeedingFrenzy
        out.push(...phraseTokens(e, 1));
        if (goodSuffix(e)) out.push({ w: e.full, pos: "s", sfx: true, src: e, weight: 1, themes: e.themes });
      }
      return out;
    }

    // The passives of an ascendancy, and what they lean on between them: the circles they name, and themes that keep coming back
    const nodeCache = new Map();
    // One of the class's weapons, attributes or defences: Bow, Dexterity (or Dex), Evasion
    const gearEntries = new Map();
    yield;
    for (const e of entries) if (e.cat === "mechanic") gearEntries.set(e.name.replace(/\s/g, ""), e);
    yield;
    for (const e of gearEntries.values()) if (THEMES.isGear(e.name)) {      // "w spears", "l bow", "qstaff" find it too
      const one = e.name.toLowerCase(), many = plural(e.full).toLowerCase();
      e.alias = [...(e.alias || []), many, ...[one, many].flatMap(x => ["w " + x, "l " + x])].concat(one === "quarterstaff" ? ["qstaff"] : one === "intelligence" ? ["int"] : []);
    }
    const GEAR_SHORT = { Strength: "Str", Dexterity: "Dex", Intelligence: "Int", EnergyShield: "ES", Quarterstaff: "Qstaff" };
    function gearTokens(game, cls) {
      const g = THEMES.gearOf(game, cls);
      if (!g) return [];
      const x = dice() * (curTone === "epic" ? 0.5 : 1), w = pick(x < 0.5 ? g[0] : x < 0.74 ? g[1] : g[2]), e = gearEntries.get(w);
      if (!e) return [];
      const short = GEAR_SHORT[w] && dice() < (curTone === "epic" ? 0 : w === "EnergyShield" ? 0.6 : 0.4) ? GEAR_SHORT[w] : null;
      const base = { src: e, themes: e.themes, weight: 1, named: true, gear: true };
      return [{ ...base, w: short || w, pos: "n" }, ...(!short && /^(Bow|Mace|Axe|Sword|Staff|Wand|Dagger|Claw|Spear|Crossbow|Flail|Sceptre|Quarterstaff)$/.test(w) ? [{ ...base, w: plural(w), pos: "n", many: true }] : [])];
    }
    const ascsOf = (game, cls) => (((typeof window !== "undefined" && window.NOE_GAME_CLASSES || {})[game] || []).find(c => c.key === cls) || { asc: [] }).asc.map(a => a.replace(/[@+]/g, " ").trim().replace(/\s+/g, " "));
    function nodesOf(game, asc) {
      const key = game + "|" + asc.toLowerCase().replace(/^abyssal lich$/, "lich");     // the same tree, one node apart
      if (nodeCache.has(key)) return nodeCache.get(key);
      const names = (typeof window !== "undefined" && window.NOE_ASC_NODES && window.NOE_ASC_NODES[key]) || [], want = new Set(names);
      const own = entries.filter(e => (e.cat === "notable" || e.cat === "keystone") && (e.game === game || e.game === "b") && want.has(e.name) && !/^(Target|Path of|Weapon Mastery|Warband)|Ascendancy$/.test(e.name));
      const seen = {};
      for (const n of names) for (const t of THEMES.themesOfText(n)) seen[t] = (seen[t] || 0) + 1;
      const themes = [...new Set([...names.flatMap(n => THEMES.circlesOf(n)), ...Object.keys(seen).filter(t => seen[t] > 1)])];
      nodeCache.set(key, { own, themes });
      return nodeCache.get(key);
    }

