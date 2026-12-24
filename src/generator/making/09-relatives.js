    /* Relatives, read from the labels things share. The rarer the label the closer the two: Cyclone -> Tornado, Kitava -> Kaom.
       Siblings share a label; "also" keeps those that share one with the class as well. */
    const KIN_CATS = new Set(["unique", "skill", "boss", "god", "place", "beast", "keystone", "league"]);
    const TREE_CATS = new Set(["skill", "support", "notable", "keystone"]);      // these find each other through the branches as well
    const branchLabels = e => [...branchOf(e)].map(k => "~" + k);
    const gameOf = (e, game) => (e.game === "b" ? game : e.game);
    const signLabels = (e, game) => signsFor(e, gameOf(e, game)).map(s => "!" + s);
    const traitLabels = (e, game) => (e.cat === "unique" ? [...traitsFor(e, gameOf(e, game))].map(q => "+" + q) : []);      // two rings that both burn are cousins
    const labelledIn = {};
    const kinSeen = new Map();
    function labelsIn(game) {
      let labelled = labelledIn[game];
      if (!labelled) {
        labelled = labelledIn[game] = new Map();
        for (const x of entries) if (KIN_CATS.has(x.cat) || TREE_CATS.has(x.cat)) for (const t of new Set([...themesIn(x, game), ...branchLabels(x), ...traitLabels(x, game), ...signLabels(x, game)])) { if (!labelled.has(t)) labelled.set(t, []); labelled.get(t).push(x); }
      }
      return labelled;
    }
    function siblings(e, game, also) {
      if (e.cat === "league" && !also) return nearLeague(e, game, 24, [...KIN_CATS]);
      const labelled = labelsIn(game);
      const key = e.id + "|" + game + "|" + (also ? also.id : "");
      if (kinSeen.has(key)) return kinSeen.get(key);
      const score = labels => {
        const s = new Map(), near = new Set();      // the same resistances don't make two things related: they share an idea as well
        for (const t of new Set(labels)) { const l = labelled.get(t) || [], w = t[0] === "~" ? 0.5 : Math.log(4000 / (l.length + 1)) * (t[0] === "+" ? 0.6 : t[0] === "!" ? 1.6 : /^#(?:belt|ring|amulet|gloves|boots|helmet|shield|quiver|jewel)$/.test(t) ? 0.4 : 1); if (w > 0) for (const x of l) { s.set(x, (s.get(x) || 0) + w); if (t[0] !== "+") near.add(x); } }
        for (const x of s.keys()) if (!near.has(x)) s.delete(x);
        return s;
      };
      const tree = TREE_CATS.has(e.cat), mine = score(themesIn(e, game).concat(branchLabels(e), traitLabels(e, game), signLabels(e, game))), theirs = also ? score(also.themes) : null, said = e.name.toLowerCase();
      const out = [...mine].filter(([x]) => x !== e && (KIN_CATS.has(x.cat) || tree) && (x.game === "b" || x.game === game) && !(x.cat === "skill" && / of /.test(x.name)) && !x.name.toLowerCase().includes(said) && !said.includes(x.name.toLowerCase()) && (!theirs || theirs.has(x)))
        .map(([x, s]) => [x, theirs ? Math.min(s, theirs.get(x)) : s]).sort((p, q) => q[1] - p[1]);
      const top = out.length ? out[0][1] : 0, list = top < (also ? 2 : 3.4) ? [] : out.filter(([, s]) => s >= top * 0.7).slice(0, 24).map(([x]) => x);
      if (kinSeen.size > 200) kinSeen.clear();
      kinSeen.set(key, list);
      return list;
    }
    /* Why something you did not pick is in the name: what it shares with a pick, the most telling first, or null. Read from the same relations that bring it in:
       Kitava's Thirst beside Svalinn -> { to: Svalinn, by: "triggered skills" } */
    const SLOT_KIND = /^(?:belt|ring|amulet|gloves|boots|helmet|shield|quiver|jewel|sword|axe|mace|bow|staff|quarterstaff|wand|dagger|claw|sceptre|spear|crossbow|flail|talisman|focus)$/, TRAIT_SAID = { ...STAT_SAID, r: "elemental resistances", S: "Strength", D: "Dexterity", I: "Intelligence", K: "critical strikes", G: "charges", B: "block" };
    // Leagues a thing came with: Svalinn with Settlers of Kalguur, a Sigil of Ruzhan with Mirage
    let leagueSeen = null; const leagueNames = new Set(entries.filter(e => e.cat === "league").map(e => e.name));
    function leaguesOf(e, game) {
      if (!leagueSeen) { leagueSeen = new Map(); for (const [k, l] of rowsOf("NOE_LEAGUES")) for (const n of l.split(",")) addTo(leagueSeen, k[0] + "|" + n.replace(/\u00b8/g, ","), k.slice(2)); }
      return e.cat === "league" ? [e.name] : e.cat === "unique" ? leagueSeen.get(game + "|" + e.name) || [] : String(e.desc || "").split(", ").filter(x => leagueNames.has(x));
    }
    const LINK_SAID = { crit: "critical strikes", explode: "explosions", totem: "totems", bleed: "bleeding", speed: "speed", minion: "minions", curse: "curses", flask: "flasks", charge: "charges", shock: "shock", trap: "traps", mine: "mines", mark: "marks", aura: "auras", arrow: "arrows", herald: "heralds", orb: "orbs", banner: "banners", golem: "golems", warcry: "warcries", projectile: "projectiles", brand: "brands", trigger: "triggered skills" };
    // A people shared only through someone's words is theirs to be named for: Doryani's Prototype is Templar by Dominus, who signs its flavour text
    const FOLKS = new Set(["karui", "vaal", "templar", "eternal", "maraketh", "ezomyte", "kalguur", "azmeri", "faridun", "pirate"]), personSeen = new Map();
    let signedBy = null, namedIn = null;
    const signOf = (e, game) => { if (!signedBy) { signedBy = new Map(); for (const [key, l] of rowsOf("NOE_SIGNED")) for (const n of l.split(",")) signedBy.set(key[0] + "|" + n.replace(/\u00b8/g, ","), key.slice(2)); } return e.cat === "unique" ? signedBy.get(game + "|" + e.name) || "" : ""; };
    const personOf = w => { if (!personSeen.has(w)) personSeen.set(w, entries.find(x => (x.cat === "boss" || x.cat === "god") && x.name.replace(/^(?:The|Count|Queen|King|General|High Templar) /, "").split(/[ ,]/)[0] === w)); return personSeen.get(w); };
    function quotedBy(e, k, game) {
      if (!FOLKS.has(k) || e.cat !== "unique" || THEMES.themesOfText(e.name).includes(k)) return null;
      const of = w => { const who = personOf(w); return !!who && who.themes.includes(k); }, sign = signOf(e, game);
      if (sign && (THEMES.themesOfText(sign).includes(k) || sign.split(/[ ,]+/).some(w => /^[A-Z]/.test(w) && of(w)))) {
        const s = sign.split(",")[0].replace(/^From .* by /, "").replace(/"[^"]*" /, "");
        return s.length > 24 && / of (?!a )/.test(s) ? s.split(" of ")[0] : s;      // Chieftainess Ahuana, without her whole tribe
      }
      const t = loreFor(e).filter(tieHere).find(t => of(t.P));
      return t ? t.P : null;
    }
    // The word of its flavour text that makes it a people's: "Oriathan" on Admiral's Arrogance
    function wordIn(e, k, game) {
      if (!namedIn) { namedIn = new Map(); for (const [key, l] of rowsOf("NOE_NAMED")) { const [v, t, w] = key.split(" "); for (const n of l.split(",")) { const at = v + "|" + t + "|" + n.replace(/\u00b8/g, ","); if (!namedIn.has(at)) namedIn.set(at, w); } } }
      return e.cat === "unique" ? namedIn.get(game + "|" + k + "|" + e.name) || null : null;
    }
    // How people stand to each other, said from either side: "Zolin serves Doryani", "Doryani served by Zolin"
    const BOND_SAID = Object.fromEntries(("foe:foe of,foe of|friend:friend of,friend of|rival:rival of,rival of|lover:lover of,lover of|cousin:cousin of,cousin of|sister:sister of,sibling of|brother:brother of,sibling of|vassal:serves,served by|servant:serves,served by|devotee:worships,worshipped by|slayer:slew,slain by|betrayer:betrayed,betrayed by|jailer:imprisoned,imprisoned by|" +
      "leader:leads,led by|vessel:vessel of,took as vessel|member:belongs to,home of|creation:made by,made|became:became,once was|raiser:raised,raised by|mentor:taught,taught by|hunter:hunts,hunted by|heir:heir of,succeeded by|exiler:exiled,exiled by|spurner:spurned,spurned by|father:father of,child of|daughter:daughter of,parent of|son:son of,parent of|granddaughter:granddaughter of,grandparent of|" +
      "grandmother:grandmother of,grandchild of|uncle:uncle of,nephew or niece of|husband:husband of,married to|wife:wife of,married to|bride:bride of,married to|widow:widow of,married to|champion:champion of,championed by|founder:founded,founded by|destroyer:destroyed,destroyed by|usurper:overthrew,overthrown by|savior:saved,saved by|herald:herald of,heralded by|pet:pet of,owner of|" +
      "admirer:admires,admired by|suitor:suitor of,courted by|captain:captain of,captained by|ghost:haunts,haunted by|guardian:guards,guarded by|steed:steed of,rode|claimant:claims kinship with,claimed as kin by|foundling:claims as father,claimed as father by").split("|").map(r => [r.split(":")[0], r.split(":")[1].split(",")]));
    let bondPairs = null;
    function bondSaid(e, p) {
      if (!bondPairs) {
        bondPairs = new Map(); const at = new Map(), put = (k, x) => { if (!at.has(k)) at.set(k, []); at.get(k).push(x.id); };
        for (const x of entries) if (["boss", "god", "place", "league", "monster"].includes(x.cat)) { const n = x.name.replace(/^The /, ""), first = n.split(/[ ,]/)[0]; put(n, x); if (["boss", "god"].includes(x.cat) && first !== n && !NAMESAKES.test(x.name)) put(first, x); }
        const ids = w => at.get((BOND_AS[w] || w.replace(/([a-z])(?=[A-Z])/g, "$1 ")).replace(/^The /, "")) || [];
        for (const [a, rel, b, only] of [...BONDS, ...TOLD]) for (const x of ids(a)) for (const y of ids(b)) if (x !== y) { const s = [BOND_SAID[rel] || (rel === "speaks" ? ["speaks of", "spoken of by"] : ["in the same story as", "in the same story as"]), only]; if (!bondPairs.has(x + "|" + y)) bondPairs.set(x + "|" + y, [s[0][0], only]); if (!bondPairs.has(y + "|" + x)) bondPairs.set(y + "|" + x, [s[0][1], only]); }
      }
      const s = bondPairs.get(e.id + "|" + p.id); return s && (!s[1] || String(s[1]) === gameNow) ? s[0] : null;
    }
    const FACTS = new Set(["fire", "cold", "lightning", "chaos", "physical", "minion", ...FOLKS]);      // the game says so itself; the other themes are our own way of sorting things
    /* What ties something to a class: what it carries, whom it speaks of in its own voice lines, who sent it into exile (Dialla tells every PoE1 class it was Dominus; in PoE2 Count Geonor has them hanged),
       where it is from, and last the pictures we go by ourselves: a cauldron for the Witch */
    let spokenOf = null, spokenTo = null, beatenBy = null;
    /* Things and who or what made them, from the characters' own words ("I created a Beast"), and what each ailment comes from: "thing|said|by whom|the other way round" */
    const MADE = ("Beast|made by|Sin|made;The Beast|made by|Sin|made;Halls of the Dead|made by|Hinekora|made;The Halls of the Dead|made by|Hinekora|made;The Chamber of Sins|made by|Chitus|made;Baleful Gem|made by|Maligaro|made;Star of Wraeclast|which changed|Merveil|changed by;" +
      "Guardian of the Hydra|guards|Shaper|guarded by;Guardian of the Chimera|guards|Shaper|guarded by;Guardian of the Minotaur|guards|Shaper|guarded by;Guardian of the Phoenix|guards|Shaper|guarded by;" +
      "Ignite|caused by|Fire|which causes;Scorch|caused by|Fire|which causes;Chill|caused by|Cold|which causes;Freeze|caused by|Cold|which causes;Brittle|caused by|Cold|which causes;Shock|caused by|Lightning|which causes;Sap|caused by|Lightning|which causes;Electrocute|caused by|Lightning|which causes;Bleed|caused by|Physical|which causes;Poison|caused by|Chaos|which causes").split(";").map(r => r.split("|"));
    function madeSaid(e, p) {
      const is = (x, w) => (["boss", "god"].includes(x.cat) ? x.name.replace(/^The /, "").split(/[ ,]/)[0] === w || x.name.split(/[ ,]/)[1] === w : ["concept", "mechanic"].includes(x.cat) && x.name === w), thing = (x, n) => x.name === n && !["quote", "card", "mtx", "class"].includes(x.cat);
      for (const [t, said, by, back] of MADE) { if (thing(e, t) && is(p, by)) return said; if (thing(p, t) && is(e, by)) return back; }
      return null;
    }
    const HOME_SAID = { karui: "Karui", ezomyte: "Ezomyte", azmeri: "Azmeri", maraketh: "Maraketh", templars: "Templars", oriath: "Oriath", trarthus: "Trarthus", perandus: "Perandus", nobles: "Eternal Empire", dream: "The Breach" };
    const classHas = (p, w, game) => { const gear = p.cat === "class" && THEMES.gearOf(game, String((p.classes || [])[0] || p.name).toLowerCase()); return !!gear && gear[1].includes(w); };
    function classSaid(e, p, game, put) {
      const cls = String((p.classes || [])[0] || p.name).toLowerCase(), base = entries.find(x => x.cat === "class" && x.name.toLowerCase() === cls) || p, gear = THEMES.gearOf(game, cls), one = e.name.replace(/\s/g, ""), words = e.name.split(/[^A-Za-z]+/);
      if (!spokenOf) spokenOf = new Map(rowsOf("NOE_SPOKEN").map(([k, l]) => [k, new Set(l.split(","))]));
      if (!spokenTo) spokenTo = new Map(rowsOf("NOE_ADDRESSED").map(([k, l]) => [k, new Set(l.split(","))]));
      if (gear && e.cat === "mechanic") { if (gear[0].includes(one) && !(one === "Staff" && gear[0].includes("Quarterstaff"))) put(15, base, "its weapon", { say: "carried by" }); else if (gear[2].includes(one)) put(15, base, "its defence", { say: "defence of" }); else if (gear[1].includes(one)) put(15, base, "its attribute", { say: "attribute of" }); }
      // Ashcaller is a wand and a Witch carries wands
      const arm = gear && ["unique", "base", "skill", "support", "notable"].includes(e.cat) && gear[0].find(w => !(w === "Staff" && gear[0].includes("Quarterstaff")) && (e.links.includes(w.toLowerCase()) || (e.cat === "base" ? [e.name] : e.cat === "unique" ? wornOn.get(game + "|" + e.name) || [] : []).some(b => b.endsWith(" " + w))));      // Sacred Flame is a Shrine Sceptre
      if (arm) put(5.5, base, arm === "Quarterstaff" ? "quarterstaves" : arm === "Staff" ? "staves" : arm.toLowerCase() + "s");
      if (!["boss", "god", "place", "league", "concept", "mechanic", "beast"].includes(e.cat)) return;
      if (["boss", "god", "place", "league"].includes(e.cat)) {
        const said = spokenOf.get(game + " " + cls), home = THEMES.homeOf(game, cls);
        if (game === "1" && e.cat === "boss" && words[0] === "Dominus") put(14.5, base, "Dominus", { say: "who exiled" });
        if (game === "2" && e.cat === "boss" && words.includes("Geonor")) put(14.5, base, "Geonor", { say: "who condemned" });
        const calls = spokenTo.get(game + " " + cls); if (calls && ["boss", "god"].includes(e.cat) && isOne(e, calls)) put(13.5, base, "their own words", { say: "who speaks to" });
        if (!beatenBy) beatenBy = new Map(rowsOf("NOE_BEATEN").map(([k, l]) => [k, new Set(l.split(","))]));
        const beat = beatenBy.get(game + " " + cls); if (beat && ["boss", "god"].includes(e.cat) && isOne(e, beat)) put(14.2, base, "a kill line", { say: "defeated by" });
        if (said && isOne(e, said)) put(14, base, "its own words", { say: "spoken of by" });
        const own = home ? home.themes.filter(t => t[0] === "@").map(t => t.slice(1)).filter(k => HOME_SAID[k]) : [], at = own.length && words.some(w => home.names.has(w)) && (own.find(k => words.some(w => THEMES.isOf(k, w))) || own[0]);
        if (at) put(6.5, base, HOME_SAID[at]);
      }
      const own = [p.name, cls].map(n => THEMES.patronOf(n, game)).find(l => l && [...l.titles, ...l.images].includes(one));
      if (own) put(1.8, p, "our own idea", { say: "suits" });
      if (["boss", "god"].includes(e.cat) && isOne(e, new Set(THEMES.tiesOf(game, cls).filter(t => t[1] !== "foe").map(t => t[0])))) put(1.7, base, "our own idea", { say: "a kindred spirit of" });      // Catarina for a Witch, Hyrri for a Ranger
    }
    // What a class has of its own, said as what it is: its line, its ascendancy's passive, a passive near where it starts, a gem of its attributes
    let ascNodes = null;
    function ofClass(e, p, game, put) {
      if (e.cat === "quote") return put(4, p, "class", { say: "spoken by" });
      if (e.cat !== "notable" && e.cat !== "keystone") return put(4, p, "class", { say: "suits" });
      if (!ascNodes) { ascNodes = new Map(); for (const src of ["NOE_ASC_NODES", "NOE_ASC_HIDDEN"]) for (const [k, l] of Object.entries((typeof window !== "undefined" && window[src]) || {})) for (const n of l) ascNodes.set(k[0] + "|" + n, k.slice(2)); }
      const whose = ascNodes.get(game + "|" + e.name), asc = whose && entries.find(x => x.cat === "class" && x.name.toLowerCase() === whose);
      if (asc) put(4, asc, "class", { say: "a passive of" });
      else put(4, p.isBaseClass ? p : entries.find(x => x.cat === "class" && x.isBaseClass && x.name.toLowerCase() === (p.classes || [])[0]) || p, "class", { say: "on the passive tree near" });
    }
    // A first word that is a title or a people, not somebody's name: Captain Hartlin, The Black Star, Vaal Oversoul, Jade Legacy
    const NO_NAME = /^(?:High|Captain|Black|King|Queen|Guardian|Vaal|Ancient|Warden|Order|Priest|First|Prime|Royal|Witch|Sword|Coven|Jade|Mutewind|Lord|Lady|Sister|Avatar|Nightmare|Champion|Herald|Commander|Precursor)$/;
    const nameOf = x => x.name.replace(/^(?:The|Count|Queen|King|General|High Templar|Captain|Commander|Lady|Archbishop) (?!in\b|of\b)/, "").split(/[ ,]/)[0];
    // "Lavianga, Advisor to Kaom" are the words of Lavianga
    const voiceOf = s => s.replace(/^From .* by /, "").split(",")[0].replace(/ (?:of|to|at|for) .*$/, "");
    let told = null; const NOBODY = new Set();
    function toldOf(e, game) {
      if (!told) { told = new Map(); for (const [k, l] of rowsOf("NOE_TOLD")) for (const n of l.split(",")) { const at = k[0] + "|" + n.replace(/\u00b8/g, ","); if (!told.has(at)) told.set(at, new Set()); told.get(at).add(k.slice(2)); } }
      return told.get(game + "|" + e.name) || NOBODY;
    }
    /* Is this the one in the list? Una is, and Lachlann of Endless Lament; Ambrosia, Daughter of Merveil is not Merveil, nor is Doedre's Cesspool Doedre. A place only by its whole name */
    const isOne = (e, l) => ["boss", "god", "monster"].includes(e.cat) ? e.name.split(",")[0].replace(/ of .*$/, "").split(" ").some(w => l.has(w)) : (w => w.length > 0 && w.every(x => l.has(x)))(e.name.split(" ").filter(x => !/^(?:The|the|of|City)$/.test(x)));
    // Who you meet in a league, where the game's files don't say so
    let folkAt = null;
    function metIn(e, league, game) {
      if (!folkAt) { folkAt = new Map(); for (const r of LEAGUE_FOLK.split("\n").map(r => r.split("|"))) { const k = r[0] + "|" + r[1]; folkAt.set(k, (folkAt.get(k) || []).concat(r[2].split("; "))); } }
      return (folkAt.get(league.name + "|" + game) || []).some(n => e.name === n || e.name.startsWith(n + ","));
    }
    function traceTo(id, picks, game) {
      const e = byId.get(id); if (!e) return null;
      gameNow = game;
      const WHO = ["boss", "god"], lore = (x, y) => loreOf(x).some(t => [t.I, t.P].some(w => w && (lettersOnly(y.name).toLowerCase() === w.toLowerCase() || y.name.split(/[ ,]/)[0].replace(/'s$/, "") === w && !(NO_NAME.test(w) && WHO.includes(y.cat)))));
      const drops = (x, y) => (dropsIn(game)[x.name] || []).includes(y.name) || y.cat === "viscera" && [x.name, x.name.split(",")[0]].some(n => (dropsOf.get(n) || []).includes(y.name)), madeOn = (x, y) => x.cat === "base" && (wornOn.get(game + "|" + y.name) || []).includes(x.name);
      let best = null; const put = (score, to, by, more) => { if (by && (!best || score > best.score)) best = { score, to: to.id, by, ...more }; };
      const firstOf = nameOf, signs = (x, who) => WHO.includes(who.cat) && firstOf(who).length > 3 && !NO_NAME.test(firstOf(who)) && new RegExp("\\b" + firstOf(who) + "\\b").test(voiceOf(signOf(x, game)));
      const loreSaid = (x, y) => signs(x, y) ? ["quotes", "quoted on"] : NO_NAME.test(firstOf(y)) || /'s$/.test(firstOf(y)) ? null : x.name.split(/[^A-Za-z]+/).includes(firstOf(y)) ? ["named after", "namesake of"] : x.cat === "unique" && toldOf(x, game).has(firstOf(y)) ? ["mentions", "mentioned on"] : null;
      const people = (score, p, k, label) => {
        const who = quotedBy(e, k, game) || quotedBy(p, k, game), w = !who && (wordIn(e, k, game) || wordIn(p, k, game));
        put(score, p, who || w || label, w ? { text: true } : null);
      };
      for (const p of picks.map(i => byId.get(i)).filter(Boolean)) {
        if (p === e || ["own", "meta", "build"].includes(p.cat)) continue;
        if (drops(e, p) || drops(p, e)) put(20, p, "drops"); if (madeOn(e, p) || madeOn(p, e)) put(20, p, "its base"); if (lore(e, p) || lore(p, e) || signs(e, p) || signs(p, e)) {
          const mine = WHO.includes(e.cat) && !WHO.includes(p.cat), his = WHO.includes(p.cat) && !WHO.includes(e.cat), s = mine ? loreSaid(p, e) : his ? loreSaid(e, p) : null, t = [...loreOf(e), ...loreOf(p)].map(t => t.P).find(w => [firstOf(e), firstOf(p)].some(n => n.replace(/'s$/, "") === w));
          put(18, p, mine || his || !t ? "lore" : t, s && { say: s[mine ? 1 : 0] });      // Izaro's Dilemma is not Izaro: the two are linked by him
        }
        if (p.cat === "class") classSaid(e, p, game, put);
        const maker = madeSaid(e, p); if (maker) put(18.5, p, maker, { say: maker });
        const bond = bondSaid(e, p); if (bond) put(19, p, bond, { say: bond });
        if ((bossAt.get(e.id) || []).includes(p)) put(17.5, p, "its boss", { say: e.cat === "place" ? "home of" : "fought in" });
        else if (game === "1" && (homeOf().get(e.id) || []).includes(p)) put(17, p, "its home", { say: e.cat === "place" ? "home of" : "lives in" });
        if (e.cat === "support" && p.cat === "skill" && gemFits(p, e) || p.cat === "support" && e.cat === "skill" && gemFits(e, p)) put(5, p, "support gems", { say: e.cat === "support" ? "supports" : "supported by" });
        if (atlasTied(e, game).some(([x]) => x === p) || atlasTied(p, game).some(([x]) => x === e)) put(13, p, "the atlas");
        if (p.cat === "league" && WHO.includes(e.cat) && metIn(e, p, game)) put(10.5, p, "league", { say: "met in" });
        for (const n of leaguesOf(e, game)) if (leaguesOf(p, game).includes(n)) put(11, p, n + (/ (?:of|the) /.test(n) ? "" : " league"));
        const of = x => new Set([...themesIn(x, game), ...branchLabels(x), ...signsFor(x, gameOf(x, game)).map(s => "!" + s), ...[...traitsFor(x, gameOf(x, game))].map(q => "+" + q), ...(x.classes || []).map(c => "%" + c)]), theirs = of(p), all = labelsIn(game);
        for (const t of of(e)) {
          if (!theirs.has(t)) continue;
          const k = t.slice(1), rare = Math.log(4000 / ((all.get(t) || []).length + 1));
          if (t[0] === "!") put(16 - signsFor(e, gameOf(e, game)).indexOf(k) - (/^(?:cooldown|always|kills|gemlevel)$/.test(k) ? 4 : 0), p, SIGN_SAID[k]);      // the famous one first: triggers, not their cooldown
          else if (t[0] === "+") put(3 + rare * 0.5, p, TRAIT_SAID[k]);
          else if (t[0] === "@") people(7 + rare, p, k, THEMES.LABELS[k] || cap(k));
          else if (t[0] === "#") put((SLOT_KIND.test(k) ? 1 : 5) + rare, p, LINK_SAID[k] || (SLOT_KIND.test(k) && !/s$/.test(k) ? (k === "quarterstaff" ? "quarterstaves" : k === "staff" ? "staves" : k + "s") : k));
          else if (t[0] === "%") { if (p.cat === "class") ofClass(e, p, game, put); else put(4, p, cap(k)); }
          else if (t[0] === "~") continue;
          else if (FOLKS.has(t)) people(5 + rare, p, t, THEMES.LABELS[t]);
          else put(5 + rare, p, t === "physical" ? "physical damage" : THEMES.LABELS[t] || null, FACTS.has(t) ? null : { theme: true });
        }
        // Every attribute the two share: Full Ringmail and the Templar are both Strength and Intelligence
        const mine = of(e), both = [["~s", "Strength"], ["~d", "Dexterity"], ["~i", "Intelligence"]].filter(([t, w]) => mine.has(t) && (theirs.has(t) || classHas(p, w, game))).map(([, w]) => w);
        // Pain Attunement is Intelligence and Dexterity: having one of the two does not make it a Duelist's
        if (p.cat === "class" && ["keystone", "notable"].includes(e.cat) && both.length < ["~s", "~d", "~i"].filter(t => mine.has(t)).length) continue;
        if (both.length) put(both.length, p, both.join(both.length > 2 ? ", " : " and ").replace(/, (?=[^,]*$)/, " and "));
      }
      return best;
    }
