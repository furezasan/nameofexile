    /* ---------- Real lines with a word of yours in them: "Fall before me" -> FallBeforeSirus, "Fear the flames" -> FearTheCyclone.
       Whose line it is follows what ties them: the pick's own, its boss or people, the chosen class or whom it serves, then anyone who speaks of the same thing ---------- */
    const LINE_AFTER = /^(?:and|or|but|of|is|are|was|were|will|shall|must|can|cannot|can't|won't|isn't|in|to|for|with|from|at|on|upon|by|has|have|had|before|after|against|within|never|always|falls?|fell|rises?|rose|calls?|awaits?|hungers?|dies|died|comes|ends|burns?|fades?|remains?|returns?|knows?|sees|weeps?|sings?|grows?)$/;
    const LINE_PREP = /^(?:before|to|for|from|with|of|by|against|behind|beneath|upon|on|than|like|beyond|at|into|without|over|under)$/, LINE_DET = /^(?:the|my|your|his|her|their|our|this|no|every|a|an|that)$/, LINE_WHO = /^(?:me|you|us|him|them)$/, LINE_BAD = /^(?:way|thing|things|one|ones|time|day|lot|bit|kind|sort|matter|sake|job|rest|same|other|others|least|most|best|worst|moment|point|word|words|place|name|bloody|hell|you|me|i|he|she|we|they|it|us|him|them|who|what|all|none|nothing|something|everything|more|end|exit|left|right|chance|idea|mind|side|top|bottom)$/;
    const LINE_ON = /^(?:fear|embrace|feel|taste|face|behold|know|become|hate|love|kill|unleash|destroy|break|bring|bear|curse|follow|serve|trust|feed|seek|find|defy|crush|burn|summon|choose|demand|demands|requires?|brings|consumes?|devours?|begets|before|against|beyond|without|of|for|from|by|into)$/;
    const LINE_IDLE = /^(?:time|moment|while|thing|way|job|day|bit|lot|least|last|all|once|first|home|end)$/i;      // YoullNeedLuckForATime says nothing
    const LINE_THIN = /^(?:the|a|an|my|your|his|her|their|our|this|that|these|and|or|but|of|to|in|on|at|for|from|by|with|is|are|was|were|be|it|its|i|im|ive|ill|you|youre|we|he|she|they|what|whats|make|have|has|got|get|do|not|no|yes|ah|oh|uh|ugh|well|now|then|just|let|more|like|some|another|always|even|exile)$/i;
    let lineSlots = null;
    const linesSaid = [];
    function slotsOf(game) {      // read the lines once, the first time they are needed
      if (!lineSlots) {
        const things = new Set();
        for (const e of entries) if (e.cat !== "quote") for (const t of e.tokens) if (t.pos === "n" && !t.derived && !t.loose && !t.silly && /^[A-Z][a-z]{2,}$/.test(t.w) && !isAdjective(t.w) && !MIX_OUT(t.w)) things.add(t.w.toLowerCase());
        lineSlots = { things, by: new Map(), theme: new Map(), from: new Map(), all: [] };
        for (const q of entries) if (q.cat === "quote") slotLine(q);
      }
      return lineSlots;
    }
    function slotLine(q) {      // where a word of yours could go in this line
          if (q.full.length > MAX_LEN + 8) return null;
          const things = lineSlots.things, ws = q.name.split(/\s+/), low = ws.map(w => w.toLowerCase().replace(/[^a-z']/g, ""));
          if (ws.length < 3 || ws.length > 7 || low.some(w => !w) || /^(?:okay so|so confusing|like stepping|locked i)/i.test(q.name) || /[^A-Za-z' ]/.test(q.name) || ws.slice(1).some((w, i) => /^[A-Z]/.test(w) && w !== "I" && !/^I'/.test(w) && low[i + 1] !== "exile" && !THEMES.NAMES.has(w))) return null;       // two sentences run together
          const spots = [];
          low.forEach((w, i) => {
            if (!i || low.some((x, j) => j !== i && w.length > 3 && x.startsWith(w.slice(0, 4)))) return;      // a deal's a deal
            const end = i === low.length - 1, next = low[i + 1] || "", lots = /[^su]s$/.test(w);
            if (/^(?:are|were|have)$/.test(next) ? !lots : /^(?:is|was|has)$/.test(next) && lots) return;      // all that you are
            if (end && LINE_WHO.test(w) && LINE_PREP.test(low[i - 1])) spots.push({ i, who: true });
            else if (!LINE_BAD.test(w) && things.has(w) | things.has(w.replace(/s$/, "")) && (end || LINE_AFTER.test(low[i + 1])) && (LINE_DET.test(low[i - 1]) || (end && LINE_ON.test(low[i - 1]))))
              spots.push({ i, det: LINE_DET.test(low[i - 1]) ? low[i - 1] : "", many: /[^su]s$/.test(w), themes: THEMES.themesOfWord(cap(w)), thin: low.filter((x, j) => j !== i && !LINE_THIN.test(x.replace(/'/g, ""))).length < 1 });
          });
          for (let i = spots.length; i--;) if (spots[i].thin) spots.splice(i, 1);
          if (!spots.length || /^(?:and|or|but|nor)$/.test(low[0])) return null;
          const s = { q, ws: ws.map(w => cap(lettersOnly(w))), spots, salty: SALTY.test(q.full) || SLANG.test(q.full) };
          lineSlots.all.push(s); if (slotOf) slotOf.set(q.id, s);
          for (const m of (q.desc || "").matchAll(/([^,]+) line/g)) for (const w of [m[1].trim().toLowerCase(), ...(voiceTies.get(m[1].trim().toLowerCase()) || [])]) keepIn(lineSlots.by, w, s);
          for (const m of (q.desc || "").matchAll(/(?:^|, )From (.+?)(?=, From |, [^,]+ line|$)/g)) keepIn(lineSlots.from, m[1].toLowerCase(), s);
          for (const t of new Set(spots.flatMap(p => p.themes || []))) keepIn(lineSlots.theme, t, s);
          return s;
    }
    const saidBy = who => { const L = lineSlots, k = who.toLowerCase(); return L.by.get(k) || L.by.get(k.replace(/^the /, "")) || L.by.get(k.split(",")[0]) || (THEMES.NAMES.has(who.split(" ")[0]) && L.by.get(k.split(" ")[0])) || []; };
    /* Real lines are a pattern, not a name: each is cut into who, what they do and the rest, and put together again with a word of the pick or of another line.
       "Your luck runs out" + Fog -> YourFogRunsOut, "Toxic spite" -> ToxicMadness, "You cower in fear" -> CowerInTheFog */
    const CUT_ONE = /^(?:is|was|has|will|shall|must|can|cannot|never|[a-z]{2,}[^su\W]s|[a-z]+(?:ches|shes))$/, CUT_MANY = /^(?:are|were|have|will|shall|must|can|cannot|never|slowly|gather|pile|become|overflow|constrict|fall|rise|burn|bleed|whisper|scream|hunger|wait|watch|sing|weep|howl|march|remember|know|call|grow|feed|return|die|sleep|get|pour|surround|follow)$/, CUT_NOT = /^(?:slaves|twits|always|across|towards|afterwards|besides|perhaps|its|his|hers|ours|yours|theirs|was a|this|less|thus|eyes|skies|hands|wings|winds|bones|words|lies|tears|claws|embers|others|ones|[a-z]+ers)$/, CUT_END = /(?:The|A|An|Of|To|For|And|Or|With|By|In|My|Your|His|Her|Their|Is|Are|Was|Who|That|What|As|Than|So|Karui|Exile|Monkeys|Brother|Sister|Friend)$/;
    const lineCuts = new Map(), CUT_THIN = /^(?:That|This|These|Those|What|Who|Where|When|Why|How|There|Here|Your|My|His|Her|Their|Our|The|No|Every|Each|Some|Any|And|But|She|You|Me|It|Us|They|Them|Him|One|Thing|Way|All|Nothing|None|Lot|Bit|Kind|Sort|Rest|Same|Got|Get|Let|Not)$/i;
    const flip = (w, many) => ({ is: "are", was: "were", has: "have" }[w] && many ? { is: "are", was: "were", has: "have" }[w] : { are: "is", were: "was", have: "has" }[w] && !many ? { are: "is", were: "was", have: "has" }[w] : /^(?:will|shall|must|can|cannot|never)$/.test(w) ? w : null);
    function cutLine(q) {
      if (lineCuts.has(q.id)) return lineCuts.get(q.id);
      const out = [], text = q.name.replace(/[\u2018\u2019]/g, "'").replace(/^((?:[A-Za-z]+ )?[A-Za-z]{3,})'s (?=(?:gone|spent|up|over|empty|broken|dead)\b)/, "$1 is "), camels = l => l.map(w => cap(lettersOnly(w))).join(""), thing = w => lineSlots.things.has(w) || lineSlots.things.has(w.replace(/s$/, ""));
      let m = /[^A-Za-z' ]/.test(text) ? null : /^(?:(your|my|his|her|the|their|our|no) )?([A-Za-z]{3,}) ([a-z]+)((?: [A-Za-z']+){0,4})$/i.exec(text);
      if (m && (!m[1] || /^[a-z]/.test(m[2])) && thing(m[2].toLowerCase()) && !CUT_THIN.test(m[2]) && !CUT_NOT.test(m[3])) {
        const many = isPlural(m[2]), rest = m[4].trim() ? m[4].trim().split(" ") : [], tail = camels(rest);
        if ((many ? CUT_MANY : CUT_ONE).test(m[3]) && (rest.length || !/^(?:is|was|has|are|were|have|will|shall|must|can|cannot|never|slowly)$/.test(m[3])) && !CUT_END.test(tail) && !/^(?:Not|On|In|So|It|Here|Now)$/.test(tail) && !rest.slice(1).some(w => /^(?:i|i'm|i'll|we|you|you're)$/i.test(w))) out.push({ kind: "does", det: /^no$/i.test(m[1] || "") ? "no" : m[1] && !/^the$/i.test(m[1]) ? "own" : "", who: cap(m[2]), many, verb: m[3], tail });
      }
      m = /^(?:(?:an?|the|my|your|such|no|his|her|their) )?([A-Za-z]{4,}) ([a-z]{3,})$/i.exec(text);
      if (m && thing(m[2]) && !thing(m[1].toLowerCase()) && !CUT_THIN.test(m[2]) && (isAdjective(cap(m[1])) || /^[a-z]{3,}(?:ing|less|ous|ful)$/i.test(m[1])) && !/^(?:Impressive|Such|Some|Every|Another|Being|Nothing|Something|Everything|During|Feeling|Playing|Keep)$/i.test(m[1])) out.push({ kind: "looks", look: cap(m[1]), who: cap(m[2]), many: isPlural(m[2]) });
      m = /^You ([a-z]{4,}) in ([a-z]{3,})$/.exec(text);
      if (m) out.push({ kind: "in", verb: cap(m[1]), who: cap(m[2]), many: isPlural(m[2]) });
      m = /^You (crave|want|seek|fear|blame|resent|need|reach for|wish for|cry out for|try to hide|abandoned|asked for) /.exec(text + " ");
      if (m) out.push({ kind: "wants", verb: camels(m[1].split(" ")) });
      lineCuts.set(q.id, out);
      return out;
    }
    // Words that say little when they are put into a line: tools, parts, measures, rooms. YoullNeedLuckForAHammer, EmbraceTheReload
    const REMAKE_DULL = /^(?:Incubator|Fragment|Infusion|Construct|Form|Focus|Area|Square|Deflection|Flow|Stance|Technique|Concoction|Munition|Shot|Student|Extractor|Torso|Lab|Workshop|Laboratory|Current|Attunement|Protection|Defence|Guidance|Point|Instinct|Scrabbler|Prototype|Training|Way|Stand|Draw|Empowerment|Impact|Limit|Instrument|Sextant|Officer|Annex|Atrium|Step|Set|Reflexe?|Modifier|Efficiency|Potency|Energy|Energie|Machinarium|Motion|Lens|Artistry|Response|Within|Back|One|Planning|Meeting|Realitie|Ingenuity|Barrack|Outskirt|Encampment|Combatant|Cogwork|Implant|Specialist|Rod|Display|Explosive|Embodiment|Exposed|Recovery|Bellow|Ally|Agility|Swiftness|Perfection|Acuity|Appendage|Bust|Dome|Jack|Battery|Apparatu|Tricorne|Generator|Room|Office|Radiu|Vector|Experience|Cache|Tether|Arbalest|Mode|Tiki|Ceinture|Longevity|Cowl|Opu|Trigger|Potential|Pace|Artifice|Intent|Refractor|Molt|Theatre|Preparation|Window|Agent|Capacitor|Chemistry|Expanse|Intensity|Barb|Transfusion|Conduction|Element|Method|Cut|Flourish|Possession|Perception|Approach|Target|Casting|Cast|Attack|Fletching|Finger|Metal|Word|Swing|Salvo|Binding|Intention|Ammunition|Awarenes|Symbol|Connection|Incantation|Port|Ball|Collector|Aid|Man|Amalgam|Compas|Geode|Grotesque|Reward|Worker|Own|Experiment|Driver|Fabricator|Enclosure|Walkway|Estate|Trough|Block|Repository|Vent|Site|Canal|Court|Concourse|Design|Pattern|Bound|Odd|Answer|Rule|Study|Quarter|Research|Close|Reload|Dedication|Momentum|Campsite|Hamlet|Hammer|Grappler|Engineer|Clubber|Scuttler|Ledge|Archive|Pool|Conduit|Inoculation|Equilibrium|Resilience|Strike|Smash|Incinerate|Scrap|Hive|Belt|Plan|Device|Door|View|Place|Pile|Lot|Reflection|Bearer|Strength|Leg|Reach|Growth|Presence|Assault|Domain|Synthete|Remnant|Influence|Vessel|Resolve|Aspect|Mark|Position|Direction|Reason|Matter|Use|Part|Number|Side|Hall|Grip|Order)s?$/;
    let slotOf = null;
    const linesRemade = [], shapesUsed = [];      // each waits before it lends its shape again
    const CUT_INSIDE = /^(?:Fog|Mists?|Haze|Dark|Darkness|Dreams?|Nightmares?|Storms?|Night|Shadows?|Smoke|Madness|Delirium|Hysteria|Frenzy|Mania|Lunacy|Paranoia|Voices|Whispers?|Nexus|Mirrors?|Graves?|Tombs?|Blood|Ash|Ashes|Flames?|Fire|Ice|Snow|Frost|Rain|Water|Tides?|Sea|Sand|Silence|Fear|Pain|Despair|Agony|Rage|Fury|Chains|Depths?|Abyss|Void|Rot|Filth|Mud|Gold|Greed|Prayer|Temple|Cage|Maze|Simulacrum|Throne)$/;
    const WHOLE_LINE = 0.05;      // the line as it was said: rarely, as somebody will have that name already
    // A new name out of one of these lines. words: { w, name, src } to put in it; without any, a word of another line
    function remake(list, words, c, tells) {
      if (words && !words.length && !c.splice) return null;      // a pick with no word to give
      words = words || [];
      slotsOf(c.game);
      if (!slotOf) slotOf = new Map(lineSlots.all.map(s => [s.q.id, s]));
      const ref = x => (x ? { id: (x.real || x).id, name: x.name, cat: x.cat } : null), whole = list.map(q => ({ q, slot: slotOf.get(q.id), cuts: cutLine(q) })).filter(x => x.slot || x.cuts.length), others = whole.flatMap(x => x.cuts.filter(k => k.who && !REMAKE_DULL.test(k.who)).map(k => ({ w: k.who, name: false, src: x.q })));
      if (list.length > 1 && dice() < WHOLE_LINE) { const q = pick(list); if (q && !c.recent.has(q.full.toLowerCase())) return { name: q.full, ...(tells ? { tells } : {}), template: "told-line", pattern: null, parts: [{ word: q.full, source: ref(q) }], variants: variants(q.full, [q.full], { id: "quote" }) }; }
      if (!whole.length) return null;
      const rested = Math.min(40, Math.floor(whole.length * 0.6)), used = rested ? linesRemade.slice(-rested) : [];
      for (let i = 0; i < 10; i++) {
        const x = pick(whole), word = words.length && (!others.length || !c.splice || dice() < 0.8) ? pick(words) : others.length ? pick(others) : null;
        if (!word || word.src === x.q || !okWord(word.w) || used.includes(x.q.id) || !word.name && isAdjective(word.w)) continue;
        if (x.slot && (!x.cuts.length || dice() < 0.4)) { const r = fillLine(x.slot, word, c.recent, c.tone, new Set()); if (r) return { ...r, ...(tells ? { tells } : {}) }; continue; }
        if (!x.cuts.length) continue;
        const k = pick(x.cuts), last = splitCamel(word.w).pop(), many = isPlural(last) && !word.name, much = many || word.name || UNCOUNTED(last) || MUCH.test(last) || last === "Time", the = much ? "" : "The";
        if (k.who && sameSaid(k.who, word.w)) continue;
        let a = "", b = "";
        if (k.kind === "does") {
          const v = many === k.many ? k.verb : flip(k.verb, many);
          if (!v) continue;
          a = k.det === "no" ? "No" : k.det && !word.name ? pick(["Your", "My"]) : many ? "The" : the; b = cap(v) + k.tail;
        } else if (k.kind === "looks") { if (word.name) continue; a = k.look; }
        else if (k.kind === "in") { if (!CUT_INSIDE.test(last)) continue; a = k.verb + "In" + the; }
        else a = (dice() < 0.5 ? "You" : "") + k.verb + the;
        const name = a + word.w + b;
        if (!a && !b || name.length > MAX_LEN || c.recent.has(name.toLowerCase()) || splitCamel(a + b).some(y => y.length > 3 && y.slice(0, 4) === word.w.slice(0, 4)) || (c.tone === "epic" && SALTY.test(name)) || !valid(name, [{ w: word.w, pos: "n", src: word.src }, { w: (a || b) + "line", pos: "n", src: x.q }], {})) continue;
        linesRemade.push(x.q.id); if (linesRemade.length > 40) linesRemade.shift();
        return { name, ...(tells ? { tells } : {}), template: "told-remade", pattern: null, parts: [...(a ? [{ word: a, source: ref(x.q) }] : []), { word: word.w, source: ref(word.src) }, ...(b ? [{ word: b, source: ref(x.q) }] : [])], variants: variants(name, splitCamel(name), { id: "quote" }) };
      }
      return null;
    }
    /* The same for real names: King in the Mists, Atziri's Splendour and Shattered Peaks lend their shape, KingInTheFlames, AtzirisCyclone, ShatteredCyclone */
    const NAME_CATS = new Set(["unique", "boss", "god", "place", "card", "quest", "writing", "notable", "keystone", "mechitem", "monster", "viscera", "league", "expansion", "mechanic", "skill", "beast"]), NAME_THIN = /^(?:Orb|Scarab|Essence|Map|Fragment|Splinter|Shard|Level|Support|Tier|Lesser|Greater|Perfect|Minor|Major|Maximum|Increased|Small|Large|Medium|Item|Gem|Tablet|Idol|Catalyst|Mastery|One|Two|Three|First|Second|Third)s?$/;
    let shapes = null;
    function shapesOf() {
      if (shapes) return shapes;
      shapes = { theme: new Map(), all: [], lines: new Map() };
      for (const e of entries) {
        if (e.cat === "quote") { if (/ \S+/.test(e.name) && e.name.length < 34) for (const t of e.themes) if (/^[a-z]/.test(t)) keepIn(shapes.lines, t, e); continue; }
        if (!NAME_CATS.has(e.cat) || !/ /.test(e.name) || /[^A-Za-z' ]/.test(e.name)) continue;
        let m = /^(?:The )?([A-Z][a-z]{2,10})(?:'s|s') ([A-Z][a-z]{2,10})$/.exec(e.name), x = null;
        if (m && /'/.test(e.name)) x = { own: m[1], head: m[2] };
        else if ((m = /^(The )?([A-Z][a-z]{2,10}) (of|in|from|to|under|beyond|beneath|for|upon|without|against|before|within) (the )?([A-Z][a-z]{2,10})$/.exec(e.name))) x = { det: m[1] ? "The" : "", head: m[2], link: cap(m[3]) + (m[4] ? "The" : ""), tail: m[5] };
        else if ((m = /^(?:The )?([A-Z][a-z]{3,10}) ([A-Z][a-z]{2,10})$/.exec(e.name)) && isAdjective(m[1])) x = { look: m[1], head: m[2] };
        if (!x || [x.own, x.head, x.tail, x.look].some(w => w && NAME_THIN.test(w))) continue;
        x.e = e; shapes.all.push(x);
        for (const t of e.themes) if (/^[a-z]/.test(t)) keepIn(shapes.theme, t, x);
      }
      return shapes;
    }
    function reshape(x, word, c, tells) {
      const last = splitCamel(word.w).pop(), much = isPlural(last) || word.name || UNCOUNTED(last) || MUCH.test(last);
      let a, b = "";
      if (x.look) { if (word.name) return null; a = x.look; }
      else if (x.own) { if (!word.name || dice() < 0.6) a = ownerForm(x.own); else { a = ""; b = x.head; } }
      else if (dice() < 0.6 && !/^(?:To|For)$/.test(x.link)) a = x.det + x.head + x.link.replace(/The$/, "") + (word.name || !/The$/.test(x.link) && much ? "" : "The");
      else { a = word.name ? "" : x.det; b = x.link + x.tail; }
      const mid = x.own && !a ? ownerForm(word.w) : word.w, name = a + mid + b, ref = y => ({ id: (y.real || y).id, name: y.name, cat: y.cat });
      if (!word.name && isAdjective(word.w) || name.length > MAX_LEN || fullNames.has(name.toLowerCase()) || c.recent.has(name.toLowerCase()) || [x.own, x.head, x.tail, x.look].some(w => w && (sameSaid(w, word.w) && (a + b).includes(w) || (a + b).includes(w) && w.slice(0, 4) === word.w.slice(0, 4)))) return null;
      if (!valid(name, [{ w: word.w, pos: "n", src: word.src }, { w: (a || b) + "name", pos: "n", src: x.e }], {})) return null;
      return { name, ...(tells ? { tells } : {}), template: "told-reshaped", pattern: null, parts: [...(a ? [{ word: a, source: ref(x.e) }] : []), { word: mid, source: word.src ? ref(word.src) : null }, ...(b ? [{ word: b, source: ref(x.e) }] : [])], variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    /* Everything the game says or names can lend its shape: what shares a theme with the pick, what the game ties to it, what the class says;
       with no pick, the class's own words, or two things of one theme put together */
    function reuseTale(c) {
      const L = slotsOf(c.game), P = shapesOf(), e = c.e, here = x => x.game === "b" || x.game === c.game, some = (l, n) => { const o = []; for (let i = 0; i < n * 2 && o.length < n && l.length; i++) { const x = pick(l); if (here(x.e || x) && !o.includes(x)) o.push(x); } return o; };
      if (e && (["quote", "class", "meta", "build"].includes(e.cat))) return null;
      const side = !e && curClass ? classSide(c.eyes, c.game) : null, kin = e ? bondsOf(e, c.game).filter(b => b.name).slice(0, 5).map(b => b.x) : [];
      let words = !e ? (side ? [...side.n.map(w => ({ w, name: false, src: side.src(w) })), ...side.who.map(w => ({ w, name: true, src: side.src(w) }))].filter(w => okWord(w.w) && w.w.length < 11 && w.src && !REMAKE_DULL.test(w.w)) : []) : e.cat === "own" ? [{ w: e.name, name: true, src: e }] : wordsFor(e, c.game);
      if (e && !words.length) return null;
      const league = e && e.cat === "league", mine = e ? e.themes.filter(t => /^[a-z]/.test(t)) : words.length ? THEMES.themesOfWord(pick(words).w) : [], theme = mine.length ? pick(mine) : pick([...P.theme.keys()]);
      if (dice() < 0.5) {      // a name's shape
        const tied = kin.length && dice() < (league ? 0.85 : 0.4) ? P.all.filter(x => kin.includes(x.e)) : [], l = tied.length ? tied : P.theme.get(theme) || P.all;
        if (!words.length) words = some(l, 14).filter(x => !REMAKE_DULL.test(x.head)).map(x => ({ w: x.head, name: THEMES.NAMES.has(x.head), src: x.e }));
        for (const x of some(l, 6)) { const w = pick(words); if (!w || w.src === x.e || !okWord(w.w) || shapesUsed.includes(x.e.id)) continue; const r = reshape(x, w, c, e && e.id); if (r) { shapesUsed.push(x.e.id); if (shapesUsed.length > 40) shapesUsed.shift(); return r; } }
        return null;
      }
      const said = !e && curClass && dice() < 0.6 ? bySpeaker.get(cap(curAsc || curClass)) || bySpeaker.get(cap(curClass)) || [] : league && dice() < 0.85 ? [...quotesIn(e, c.game)] : kin.length && dice() < 0.5 ? kin.flatMap(x => bySpeaker.get(x.name) || []) : [], l = said.length > 3 ? said : P.lines.get(theme) || [];
      return l.length ? remake(some(l, 40).filter(q => !(c.tone === "epic" && SALTY.test(q.full))), e || words.length ? words : null, c, e && e.id) : null;
    }
    /* A line that was picked: "You'll need luck for that" -> IllNeedLuckForThat, YouWontNeedLuckForThat, YoullNeedLuckForKitava, YoullNeedGoldForThat, NeedLuckForTheFallen.
       Another speaker, another noun, another ending, or cut short; now and then two of them at once, and seldom as it was said */
    const LINE_FACES = [[/^you'll$/, "I'll We'll They'll You_Won't I_Won't Who'll"], [/^i'll$/, "We'll You'll They'll I_Won't You_Won't"], [/^we'll$/, "I'll You'll They'll We_Won't"], [/^(?:you're|you've)$/, "We're They're|We've I've They've"], [/^i'm$/, "You're We're They're I_Was"], [/^i've$/, "You've We've They've"], [/^you$/, "I We They"], [/^we$/, "I You They"], [/^i$/, "You We They"], [/^my$/, "Your Our Their"], [/^your$/, "My Our Their"]];
    const LINE_FLIPS = { "can't": "Can", can: "Can't", cannot: "Can", "won't": "Will", will: "Won't", "don't": "Do", never: "Always", always: "Never", nothing: "Everything", everything: "Nothing", no: "One", every: "No", first: "Last", last: "First", more: "Less", less: "More", sane: "Mad", mad: "Sane", alive: "Dead", dead: "Alive", weak: "Strong", strong: "Weak", empty: "Full", full: "Empty", slow: "Fast", worse: "Better", better: "Worse", still: "Never", again: "Never_Again", without: "With", with: "Without", alone: "Together", is: "Isn't", isn: "Is", "isn't": "Is", are: "Aren't", "aren't": "Are" };
    const LINE_PREPS = /^(?:for|in|with|of|from|before|under|beneath|against|without|into|upon|on|at|by|like|among|beyond)$/, LINE_IT = /^(?:that|this|it|me|you|us|them|him|her)$/, LINE_DETS = /^(?:the|my|your|his|her|their|our|this|that|no|every|a|an|some|any|all|more|one)$/;
    let lineEnds = null;
    const pickedSince = new Map(), pickedNames = [];
    function endsOf(p, game) {      // how other lines end after the same little word: "for" -> the fallen, glory, a price
      if (!lineEnds) {
        lineEnds = new Map();
        for (const q of entries) if (q.cat === "quote" && !/[^A-Za-z' ]/.test(q.name)) {
          const l = q.name.toLowerCase().split(" ");
          for (let i = Math.max(1, l.length - 4); i < l.length - 1; i++) if (LINE_PREPS.test(l[i])) { const tail = l.slice(i + 1), last = tail[tail.length - 1]; if (lineSlots.things.has(last.replace(/s$/, "")) | lineSlots.things.has(last) && !REMAKE_DULL.test(cap(last)) && !CUT_THIN.test(last) && (LINE_DET.test(tail[0]) ? tail.length < 4 : tail.length < 2 && (isPlural(last) || UNCOUNTED(last) || MUCH.test(cap(last))))) keepIn(lineEnds, l[i], { tail, q }); break; }
        }
      }
      return (lineEnds.get(p) || []).filter(x => x.q.game === "b" || x.q.game === game);
    }
    // One of these words with something to it: not a tool or a measure, and rather one with a mood
    const tellingOf = l => { const few = Array.from({ length: 5 }, () => pick(l)).filter(w => w && !REMAKE_DULL.test(w)); return few.find(w => MOODY.has(w.toLowerCase())) || few[0] || null; };
    function pickedLine(c, others) {
      const e = c.e, whole = () => wholeLine(e, c.recent), given = others ? others.map(x => x.words) : null; let left = [];
      const since = (pickedSince.get(e.id) || 0) + 1; pickedSince.set(e.id, since);
      if (!given && since > 90 && dice() < 0.03) { pickedSince.set(e.id, 0); return whole(); }      // as it was said: once in a long while
      const raw = e.name.replace(/[\u2018\u2019]/g, "'").replace(/[^A-Za-z' -]/g, "").split(/[\s-]+/).filter(Boolean);
      if (raw.length < 2) return null;
      slotsOf(c.game);
      const P = shapesOf(), here = x => x.game === "b" || x.game === c.game, side = curClass ? classSide(c.eyes, c.game) : null, by = speakerOf(e), speaker = by && entryCalled(by);
      const give = named => { const i = left.findIndex(l => l.some(w => !!w.name === named)); if (i < 0) return null; const w = pick(left[i].filter(w => !!w.name === named)); left.splice(i, 1); return w; };
      const nouns = near => {      // what could stand there: something of the class, or of the same theme
        if (given && (left.length || !side)) return give(false);
        if (side && side.n.length && dice() < 0.8) { const w = tellingOf(side.n), src = w && side.src(w); return src ? { w, src } : null; }
        const l = dice() < 0.3 ? P.all : P.theme.get(pick(near.length ? near : e.themes.filter(t => P.theme.has(t)).concat("war", "death", "wealth"))) || P.all, ok = x => here(x.e) && x.e.cat !== "skill" && !THEMES.NAMES.has(x.head) && !isAdjective(x.head) && !REMAKE_DULL.test(x.head) && lineSlots.things.has(x.head.toLowerCase()), few = Array.from({ length: 6 }, () => pick(l)).filter(ok), x = few.find(x => MOODY.has(x.head.toLowerCase())) || few[0];
        return x ? { w: x.head, src: x.e } : null;
      };
      const who = () => { if (given && (left.length || !side)) return give(true); if (side && side.who.length && dice() < 0.8) { const w = pick(side.who), src = side.src(w); return src ? { w, src } : null; } const b = namedNear(c), w = b && companyWord(b); return w && THEMES.NAMES.has(w.w) ? { w: w.w, src: b } : null; };
      const mine = l => l.map(t => ({ t, src: e })), low = x => x.t.toLowerCase();
      const ways = {
        face(l) { const f = LINE_FACES.find(x => x[0].test(low(l[0]))); if (!f) return null;
          if (/^(?:you'll|i'll|we'll)$/.test(low(l[0])) && dice() < 0.3) { const w = who(); return w && [{ t: w.w, src: w.src }, { t: "Will", src: e }, ...l.slice(1)]; }
          if (/^(?:i|you|we)$/.test(low(l[0])) && l[1] && /^(?:am|are|was|were)$/.test(low(l[1]))) { const to = low(l[0]) === "i" ? pick(["You", "We", "They"]) : "I", past = /^w/.test(low(l[1])); return [...mine([to, to === "I" ? (past ? "Was" : "Am") : past ? "Were" : "Are"]), ...l.slice(2)]; }
          const to = /^you've$/.test(low(l[0])) ? "We've I've They've" : f[1].split("|")[0]; return [...mine(pick(to.split(" ")).split("_")), ...l.slice(1)]; },
        flip(l) { const at = l.map((x, i) => i).filter(i => LINE_FLIPS[low(l[i])] && !(low(l[i]) === "no" && (i + 1 === l.length || isPlural(l[i + 1].t) || CUT_THIN.test(l[i + 1].t) || !lineSlots.things.has(low(l[i + 1]))))); if (!at.length) return null; const i = pick(at); return l.flatMap((x, j) => (j === i ? mine((i && LINE_PREPS.test(low(l[i - 1])) && (i === l.length - 1 || LINE_NOW.test(low(l[i + 1]))) && TO_WHOM[LINE_FLIPS[low(x)].toLowerCase()] || LINE_FLIPS[low(x)]).split("_")) : [x])); },
        verb(l) { if (l.length < 2 || !/^(?:fear|embrace|feel|taste|face|behold|know|hate|love|kill|unleash|destroy|break|bring|bear|curse|follow|serve|trust|feed|seek|find|defy|crush|burn|summon|choose)$/.test(low(l[0])) || !/^(?:the|my|your|his|her|their|our|me|him|them)$/.test(low(l[1]))) return null; const v = pick((LINE_IT.test(low(l[1])) ? "Fear Follow Serve Trust Curse Defy Bury Remember Forgive Betray Mourn" : "Fear Embrace Behold Serve Feed Curse Defy Unleash Follow Seek Trust Bury Blame Mourn Forgive Worship Drink Devour Betray Remember").split(" ")); return v.toLowerCase() === low(l[0]) ? null : [{ t: v, src: null }, ...l.slice(1)]; },
        call(l) { const x = l[l.length - 1]; if (!l.length || x.src !== e || !/^(?:exile|kalguuran|human|mortal|fool|rat|friend|child|stranger|traveller|coward|boy|girl|brother|sister|man|king)$/.test(low(x))) return null; const w = given || dice() < 0.55 ? who() : { w: pick("Miner Beggar Gambler Drunkard Heretic Butcher Prophet Wanderer Gravedigger Sinner Madman Thief".split(" ")), src: null }; return w && [...l.slice(0, -1), { t: w.w, src: w.src }]; },
        noun(l) { const at = l.map((x, i) => i).filter(i => i && x_ok(l, i)); if (!at.length) return null;
          const i = pick(at), old = l[i].t, n = nouns(THEMES.themesOfWord(cap(low(l[i]))).filter(t => P.theme.has(t))), held = LINE_DETS.test(low(l[i - 1]));
          if (!n || sameSaid(n.w, cap(old))) return null;
          const next = i + 1 < l.length ? low(l[i + 1]) : ""; if (/^(?:are|were|have)$/.test(next) !== isPlural(n.w) && /^(?:are|were|have|is|was|has)$/.test(next)) return null;      // not TheShieldAreBrave
          let w = n.w; const loose = isPlural(w) || UNCOUNTED(w) || MUCH.test(w);
          if (isPlural(old) && !isPlural(w)) { if (UNCOUNTED(w) || MUCH.test(w)) return null; w = plural(w); } else if (!isPlural(old) && isPlural(w)) return null; else if (!held && !loose) return null;
          const out = l.map((x, j) => (j === i ? { t: w, src: n.src } : x)); if (/^an?$/.test(low(l[i - 1]))) out[i - 1] = { t: vowelSound(w) ? "An" : "A", src: e }; return out; },
        it(l) { let i = l.length - 1; const now = l.findIndex((x, j) => j > 1 && LINE_IT.test(low(l[j - 1])) && LINE_PREPS.test(low(l[j - 2] || { t: "" })) && LINE_NOW.test(low(x))); if (now > 0) i = now - 1; if (!LINE_IT.test(low(l[i])) || !i) return null; const name = given ? left.some(l => l.some(w => w.name)) : dice() < 0.5, w = name ? who() : nouns([]); return w && [...l.slice(0, i), ...(name || isPlural(w.w) || UNCOUNTED(w.w) || MUCH.test(w.w) ? [] : [{ t: "The", src: w.src }]), { t: w.w, src: w.src }, ...l.slice(i + 1)]; },
        end(l) { const at = l.map((x, i) => i).filter(i => i > 0 && i < l.length - 1 && l[i].src === e && LINE_PREPS.test(low(l[i]))); if (!at.length) return null; const i = pick(at), x = pick(endsOf(low(l[i]), c.game)); return x && x.q !== e && !LINE_IDLE.test(low(l[i + 1])) && !x.tail.some(t => LINE_IDLE.test(t)) ? [...l.slice(0, i + 1), ...x.tail.map(t => ({ t, src: x.q }))] : null; },
        trim(l) { if (l.length > 3 && /^(?:you'll|i'll|we'll|you|i|we|they|let's|and|but|so|well|then|now)$/.test(low(l[0])) && !/^(?:are|am|was|were|have|will|can|cannot|can't|don't|do|did|must|should|would|could|never|always|shall)$/.test(low(l[1])) && dice() < 0.7) return l.slice(1);
          const i = l.findIndex((x, j) => j > 1 && j < l.length - 1 && LINE_PREPS.test(low(x))); return i > 1 && !/^(?:is|are|was|were|be|been|the|a|an|to|of|and|not)$/.test(low(l[i - 1])) && l.slice(0, i).some(x => lineSlots.things.has(low(x))) ? l.slice(0, i) : null; },
        says(l) { if (!given) return null; const w = who() || nouns([]); return !w ? null : w.name && dice() < 0.5 ? [...l, { t: "Says", src: null }, { t: w.w, src: w.src }] : w.name ? [{ t: w.w, src: w.src }, { t: "Says", src: null }, ...l] : lineSlots.things.has(low(l[l.length - 1])) && dice() < 0.35 ? [...l, { t: "For", src: null }, { t: w.w, src: w.src }] : [...l, { t: "Says", src: null }, { t: "The", src: w.src }, { t: w.w, src: w.src }]; },
        last(l) { const x = l[l.length - 1], w = cap(low(x)); if (l.length > 4 || l.length < 3 || x.src !== e || !l.some(y => lineSlots.things.has(low(y)))) return null; const tail = pick(c.tone === "epic" ? ["Forever", "Again", "At_Last"] : c.tone === "silly" ? ["Again", "Apparently", "Allegedly", "Mate", "Anyway"] : ["Again", "Anyway", "At_Last", "Forever"]); return l.some(y => tail.toLowerCase().includes(low(y))) || w === "No" ? null : [...l, ...tail.split("_").map(t => ({ t, src: null }))]; }
      };
      function x_ok(l, i) { const w = low(l[i]); return l[i].src === e && w.length > 2 && !/'/.test(w) && !CUT_THIN.test(w) && !LINE_BAD.test(w) && !LINE_FLIPS[w] && (lineSlots.things.has(w) || lineSlots.things.has(w.replace(/s$/, ""))) && !isAdjective(cap(w)) && (i === l.length - 1 || LINE_AFTER.test(low(l[i + 1]))) && (LINE_DETS.test(low(l[i - 1])) || LINE_ON.test(low(l[i - 1])) || LINE_PREPS.test(low(l[i - 1])) || /^(?:need|want|have|has|get|some|more|any|much|crave)$/.test(low(l[i - 1]))); }
      const odds = { face: 3, flip: 2, noun: 4, it: 4, verb: 3, call: 4, end: 4, trim: given ? 3 : 1.5, last: given ? 0 : 0.5, says: given ? 2 : 0 };
      for (let tries = 0; tries < (given ? 40 : 12); tries++) {
        let l = mine(raw), done = [];
        left = given ? shuffled(given) : [];
        for (let n = given ? given.length + 1 + (side ? 1 : 0) + (dice() < 0.4) : dice() < 0.4 ? 2 : 1; n--;) { if (given && !left.length && done.length && (!side || l.some(x => x.src && x.src !== e && !others.some(o => o.e === x.src)))) break; const k = pickWeighted(Object.keys(ways).filter(k => odds[k] && !done.includes(k)), k => odds[k]), r = ways[k](l); if (r) { l = r; done.push(k); } }
        if (given && !others.every(o => l.some(x => x.src === o.e))) continue;
        if (given && side && tries < 34 && !l.some(x => x.src && x.src !== e && !others.some(o => o.e === x.src))) continue;      // the class shows as well
        const words = l.map(x => ({ w: cap(lettersOnly(x.t)), src: x.src })), name = words.map(x => x.w).join(""), kept = words.filter(x => x.src === e).length;
        if (!done.length || l.length < 2 || name.length < 7 || raw.some(r => r.length > 2 && !LINE_THIN.test(r)) && !words.some(x => x.src === e && x.w.length > 2 && !LINE_THIN.test(x.w)) || kept < Math.min(2, raw.length - 1) || kept < raw.length / 2 - 0.5 || name.length < MIN_LEN || name.length > MAX_LEN || wholeLines.has(name.toLowerCase()) || pickedNames.includes(name) || c.recent.has(name.toLowerCase()) || (c.tone === "epic" && SALTY.test(name) && !SALTY.test(e.full))) continue;
        if (words.some((x, i) => i && x.w.length > 3 && words.slice(0, i).some(y => single(y.w) === single(x.w)) && raw.filter(r => cap(lettersOnly(r)) === x.w).length < 2) || !valid(name, [{ w: name, pos: "n", src: e }], {})) continue;
        const parts = []; for (const x of words) { const p = parts[parts.length - 1]; if (p && p.src === x.src) p.word += x.w; else parts.push({ word: x.w, src: x.src }); }
        pickedNames.push(name); if (pickedNames.length > 80) pickedNames.shift();
        return { name, template: "told-picked", tells: e.id, pattern: null, parts: parts.map(p => ({ word: p.word, source: p.src ? { id: (p.src.real || p.src).id, name: p.src.name, cat: p.src.cat } : null })), variants: variants(name, splitCamel(name), { id: "quote" }) };
      }
      if (given) return null;
      return remake([e], (x => (x ? [{ w: x.w, name: false, src: x.src }] : null))(nouns([])), c, e.id) || plainLine(c, raw, who, side && (() => { const w = pick(side.who.concat(side.n).filter(w => w.length > 2 && !/^(?:His|Her|Hers|Him|She|The|And|Our|Its|You|They|Them|Their)$/.test(w))), src = w && side.src(w); return src ? { w, src } : null; }));
    }
    // A line of small words only has no thing to change: "Where did you come from" -> WhyDidTheyComeFrom, "Think not" -> ThinkNotKitava
    const SMALL_SWAPS = { this: "That", that: "This", where: "Why When", when: "Where Why", why: "When", you: "They We", we: "They You", they: "We You", he: "She", she: "He", may: "Might Will", might: "May", must: "Should", should: "Must", well: "Badly", good: "Bad", come: "Go", came: "Went", here: "There", there: "Here", now: "Then", less: "More", up: "Down", down: "Up", even: "Hardly", all: "Half", never: "Always", always: "Never", more: "Less", five: "Seven", six: "Nine", can: "Could", could: "Can", i: "We", hmm: "Oh", oh: "Hmm", think: "Hope", ever: "Never", done: "Undone", fun: "Pain", ice: "Bone" };
    // Less of you -> less of them, not less of they. LINE_NOW: what comes behind such a word when the thought is complete
    const TO_WHOM = { they: "Them", we: "Us", i: "Me", he: "Him", she: "Her" }, LINE_NOW = /^(?:right|now|again|once|forever|today|tonight|soon|anymore|at|too|either|alone|instead)$/;
    // Thank you -> ThankThem, may it bring you comfort -> MayItBringThemComfort, but: for you are, before you die
    const isWhom = (prev, next) => (!next ? !/^(?:do|did|are|were|am|will|can|than|as|and|or|if|so|not|now|nor|but)$/.test(prev) : (LINE_PREPS.test(prev) || /^(?:brings?|thank|mourn|left|leaves?|gave|gives?|told|tells?|made|makes?|lets?|shows?|hears?|finds?|takes?|kills?|loves?|hates?|needs?|wants?|fears?|follows?|serves?|helps?|saves?|stops?|warn|teach|heal|destroy|crush|consume)$/.test(prev)) && !/^(?:are|were|will|can|cannot|have|had|do|did|must|should|would|could|may|might|never|always|shall|die|go|fall|came|come|know|see|want|need|think|say)$/.test(next));
    function plainLine(c, raw, who, ofClass) {
      const e = c.e, own = raw.map(t => ({ w: cap(lettersOnly(t)), src: e })).filter(x => x.w), at = own.map((x, i) => i).filter(i => SMALL_SWAPS[own[i].w.toLowerCase()] && !/^(?:am|is|has|was)$/i.test((own[i + 1] || { w: "" }).w) );
      for (let n = 0; n < 24; n++) {
        let l = own.slice();
        const way = dice(), seen = ofClass && n < 18 ? ofClass() : null;      // with a class, the line is said to one of its own
        if (ofClass && n < 18 && !seen) continue;
        if (at.length && way < 0.6) { const i = pick(at); const w = pick(SMALL_SWAPS[l[i].w.toLowerCase()].split(" ")); l[i] = { w: i && isWhom(l[i - 1].w.toLowerCase(), i + 1 < l.length ? l[i + 1].w.toLowerCase() : "") && TO_WHOM[w.toLowerCase()] || w, src: e }; }
        if (seen || way >= 0.6 || !at.length || dice() < 0.25) {
          const x = seen || (dice() < 0.65 ? who() : null);
          if (x) l.push({ w: x.w, src: x.src });
          else if (dice() < 0.5) l.unshift({ w: pick(c.tone === "epic" ? ["And", "Yet"] : ["But", "And", "Surely", "Apparently"]), src: e });
          else l.push({ w: pick(c.tone === "epic" ? ["Exile", "Forever"] : ["Exile", "Again", "Anyway", "Mate"]), src: e });
        }
        const name = l.map(x => x.w).join("");
        if (name.length < MIN_LEN || name.length > MAX_LEN || l.some((x, i) => i && x.w === l[i - 1].w) || wholeLines.has(name.toLowerCase()) || pickedNames.includes(name) || c.recent.has(name.toLowerCase())) continue;
        const parts = []; for (const x of l) { const p = parts[parts.length - 1]; if (p && p.src === x.src) p.word += x.w; else parts.push({ word: x.w, src: x.src }); }
        pickedNames.push(name); if (pickedNames.length > 80) pickedNames.shift();
        return { name, template: "told-picked", tells: e.id, pattern: null, parts: parts.map(p => ({ word: p.word, source: p.src ? { id: (p.src.real || p.src).id, name: p.src.name, cat: p.src.cat } : null })), variants: variants(name, splitCamel(name), { id: "quote" }) };
      }
      return null;
    }
