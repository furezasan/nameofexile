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
    // Two of the same story: KaomBeforeKitava, FaustusStoleTheHeist
    const FOLK_NAMES = ["{x}Before{y}", "{x}Against{y}", "{x}And{y}", "{x}Outlived{y}", "{x}Remembers{y}", "{x}After{y}", "{x}Without{y}", "What{x}OwedTo{y}", "{x}Betrayed{y}"];
    const FOLK_THINGS = ["{x}sLast{y}", "{x}s{y}", "{x}TookThe{y}", "{x}AndThe{y}", "{x}LostThe{y}", "The{y}Of{x}", "{x}KeptThe{y}"];
    function folkTale(game, recent, e) {
      const g = TABLES[e.cat] && groupsOf(e, game).find(x => x.people);
      if (!g) return null;
      const who = pick(g.who), own = calledBy(e);
      return own ? joinTwo(pick(THEMES.NAMES.has(own) ? FOLK_NAMES : FOLK_THINGS), "x", who, twinOf(e), "y", own, e, recent, "told-folk") : null;
    }
    const pickGroup = (e, game) => { const l = groupsOf(e, game); return l.length ? pickWeighted(l, g => g.weight) : null; };
    // The whole name said another way, piece by piece: Headhunter -> SkullStalker, String of Servitude -> CordOfBondage
    const twinOf = e => ({ ...e, id: e.id + "~", real: e });      // two words of one thing count as two
    function echoTale(game, recent, e) {
      if (e && isTerm(e.cat) && SET_PAIR.test(e.full)) return null;      // World First is one thing: not RealmOriginal
      if (GROUPLESS.has(e.cat) || NAMELESS.has(e.cat) || turnOf(e)) return null;
      const ps = piecesOf(e.name), gs = groupsOf(e, game).filter(g => g.kind === "piece");
      if (!gs.length || ps.length > 3) return null;
      const said = i => { const g = gs.find(x => x.at === i); return g ? pick(g.n.length ? g.n : g.a) : ps[i]; }, first = gs.find(x => x.at === 0);
      if (ps.length === 1) return null;
      const i = ps.length - 2, keep = Math.random() < 0.35 ? (Math.random() < 0.5 ? 0 : 1) : -1, a = keep === 0 ? ps[i] : said(i), b = keep === 1 ? ps[i + 1] : said(i + 1);
      if ([a, b].some(w => w && ps.includes(w) && heldBack(e, w))) return null;
      const adj = synAdj.has(ps[i]) || isAdjective(a), of = / of /i.test(e.name);
      const forms = of ? ["{x}Of{y}", "{x}Of{y}", "The{x}Of{y}"] : adj ? ["{x}{y}", "The{x}{y}"] : ["{x}{y}", "{x}{y}", "{y}Of{x}", "The{x}{y}"];
      return joinTwo(pick(forms), "x", a, e, "y", b, twinOf(e), recent, "told-echo");
    }
    const HIDE_MORE = 0.12, MOOD_MUCH = { boss: 1.5, god: 1.4, league: 2.2, build: 2.4, meta: 1.4, place: 2.0, card: 1.6, quest: 1.6, writing: 1.6, mechanic: 1.5, base: 1.5, mechitem: 1.3, keystone: 1.3, notable: 1.3 };      // those that must keep their name need it more
    const HUE_ONE = ["{x}{a}", "The{x}{a}", "{x}{a}"], HUE_TWO = ["{x}{n}", "{x}{n}", "The{x}{n}"], HUE_PAIRS = ["{n}Of{o}", "{n}And{o}", "{n}Before{o}", "The{n}Knew{o}", "Beneath{n}And{o}"];
    const HUE_JOKES = ["Too{x}For{a}", "Slightly{x}{a}", "{x}{n}Andy", "My{n}Is{x}", "Mildly{x}{n}", "{x}{a}Moment", "{x}{n}Enjoyer"];
    // By its mods alone, or with its name: CrimsonNewt, BurningBond, SalamanderAndPulse
    const sameSaid = (a, n) => { if (!a || !n) return false; const l = piecesOf(a.replace(/([a-z])(?=[A-Z])/g, "$1 ")), t = l[l.length - 1] || a; return l.some(p => single(p) === single(n)) || (synOf.get(t) || synOf.get(single(t)) || synAdj.get(t) || []).includes(n) || (synOf.get(n) || []).includes(t); };
    let seenBy = null;      // the capsule this roll is seen through, so that it stays noticeable beside a pick
    function moodTale(game, recent, e) {
      if (seenBy && !NAMED_ONLY.has(e.cat) && Math.random() < (/^game /.test(seenBy) ? 0.25 : 0.35)) for (let k = 0; k < 3; k++) { const t = ascTale(game, recent, [e], seenBy); if (t) return t; }
      const m = pickGroup(e, game);
      if (!m) return null;
      const two = pickGroup(e, game), dull = ["god", "boss"].includes(e.cat) ? null : 0, xs = Math.random() < 0.45 && m.hues.length ? m.hues : m.a.length ? m.a : m.hues, a = NAMED_ONLY.has(e.cat) ? (e.cat === "league" ? camel(e.name.replace(/^The /, "")) : (pick(e.tokens.filter(t => !t.silly && t.w.length <= 13)) || {}).w) : dull === null ? shortWord(e, true) : thingWord(e), stay = NAMED_ONLY.has(e.cat) || (dull === null && Math.random() < 0.75);
      if (stay && !a) return null;
      const affixes = m.kind === "mood" && Math.random() < 0.35 ? [...traitsFor(e, game)].filter(q => moodOf(MOOD_OF[q] || "") === moodOf(m.src ? m.src.name.toLowerCase() : "") || MOOD_OF[q] === "life").flatMap(q => affixFor.get(game + q) || []).filter(n => /^of the /.test(n)).map(n => n.split(" ").pop()).filter(w => !/(?:ed|id|ent|ate|ous|ical|y)$/.test(w)) : [];
      const n = affixes.length ? pick(affixes) : m.n.length && (Math.random() < 0.8 || !m.who.length) ? pick(m.n) : m.who.length ? pick(m.who) : null, o = two.n.length ? pick(two.n) : null, way = Math.random(), src = m.src || twinOf(e);
      const oSrc = two.src && two.src !== m.src ? two.src : e;
      if (curTone === "silly" && way < 0.45) {
        if (m.jokes.length && a && Math.random() < 0.3) { const j = pick(m.jokes); return j.length + a.length <= MAX_LEN ? joinTwo(pick(["{a}{x}", "{x}{a}"]), "x", j, src, "a", a, e, recent, "told-mood") : null; }
        const form = xs.length && !stay ? pick(HUE_JOKES) : pick(ECHO_JOKES);
        if (xs.length && !stay) return form.includes("{n}") && !n ? null : joinTwo(form, "x", pick(xs), src, form.includes("{n}") ? "n" : "a", form.includes("{n}") ? n : a || n, e, recent, "told-mood");
        return n && a && n !== a ? joinTwo(form, "n", n, src, "a", a, e, recent, "told-mood") : null;
      }
      if (a && sameSaid(a, n)) return o && !stay && !sameSaid(o, n) ? joinTwo(pick(HUE_PAIRS), "n", n, src, "o", o, oSrc, recent, "told-mood") : null;      // not GlobeBeforeOrb
      if (way < 0.35 && a && xs.length && (!stay || Math.random() < 0.6)) return ((x) => sameSaid(a, x) ? null : joinTwo(pick(HUE_ONE), "x", x, src, "a", a, e, recent, "told-mood"))(pick(xs));
      if (!stay && way < 0.66 && xs.length && n) return joinTwo(pick(HUE_TWO), "x", pick(xs), src, "n", n, e, recent, "told-mood");
      if ((stay || way < 0.82) && a && n && n !== a) return joinTwo(THEMES.NAMES.has(n) ? pick(HUE_NAME) : pick(HUE_WITH), "n", n, src, "a", a, e, recent, "told-mood");
      return o && n && single(n) !== single(o) ? joinTwo(pick(HUE_PAIRS), "n", n, src, "o", o, oSrc, recent, "told-mood") : null;
    }
    const HUE_NAME = ["{a}And{n}", "{n}Before{a}", "{a}Against{n}", "{n}After{a}", "{n}Outlived{a}", "{n}Without{a}"];
    const HUE_WITH = ["{n}Of{a}", "{a}And{n}", "{n}Before{a}", "{n}Without{a}", "The{n}Of{a}", "{a}Against{n}", "{a}Became{n}", "{n}After{a}"], ECHO_JOKES = ["{a}ButMore{n}", "{n}ByeBye{a}", "{a}IsJust{n}", "No{n}No{a}", "{n}Feat{a}", "{a}StoleMy{n}", "{n}AteMy{a}"];
    // Now and then a built-in pick is there by what it does, not by its name. With several picks one of them always keeps its name
    function standIn(chips) {
      const srcs = [...new Map(chips.map(t => [t.src.id, t.src])).values()], can = srcs.filter(e => !["own", "meta", "build", "quote", "class", "league", "expansion", "god", "boss"].includes(e.cat));
      const mood = can.map(e => [e, pickGroup(e, gameNow)]).filter(x => x[1]);
      const turned = can.find(turnOf);
      if (!can.length || !turned && Math.random() > (mood.length ? HIDE_MORE : 0) + (curTone === "epic" ? (srcs.length > 1 ? 0.55 : 0.5) : srcs.length > 1 ? 0.45 : 0.25)) return chips;
      const by = mood.length && (turned || Math.random() < 0.8) ? pick(mood) : null, e = by ? by[0] : pick(can), k = kinOf([e], true), tok = (w, pos) => ({ w, pos, src: e, themes: by ? e.themes.concat(THEMES.themesOfWord(w)) : e.themes, weight: 1, named: true, standin: true });
      if (by) {      // what its mods do: flames, a salamander, crimson
        const m = by[1], also = pickGroup(e, gameNow), some = (l, n) => l.slice().sort(() => Math.random() - 0.5).slice(0, n);
        if (m.n.length + also.n.length > 1) return chips.filter(t => t.src.id !== e.id).concat(some(m.n, 4).concat(some(also.n, 2), some(m.who, 1)).map(w => tok(w, "n")), some(m.a, 2).concat(some(m.hues, 1)).map(w => tok(w, "a")), curTone === "silly" && m.jokes.length ? [tok(pick(m.jokes), "j")] : []);
      }
      if (!k.things.length) return chips;
      const words = [...k.things, ...k.who].sort(() => Math.random() - 0.5).slice(0, 5).map(w => tok(w, "n"));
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
      const x = Math.random() * (curTone === "epic" ? 0.5 : 1), w = pick(x < 0.5 ? g[0] : x < 0.74 ? g[1] : g[2]), e = gearEntries.get(w);
      if (!e) return [];
      const short = GEAR_SHORT[w] && Math.random() < (curTone === "epic" ? 0 : w === "EnergyShield" ? 0.6 : 0.4) ? GEAR_SHORT[w] : null;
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

