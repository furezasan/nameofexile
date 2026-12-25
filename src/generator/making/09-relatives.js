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
    /* ---------- What is tied to what ----------
       One ranking for every pick, and nothing in it is ordered by hand. Each kind of connection has a length, lengths add up along the way, and the longer the way
       the rarer. What a boss of a league drops (1 + 1) comes before an item whose flavour text names that boss (1 + 3). What many things share is worth less to each.
       The connections are those of the Name Graph (js/ties.js, made by tools/build-graph.mjs): what is added there is in the names as well. A new kind needs a length here */
    const FAR = { same: 0.5, inIt: 1, drops: 1, lives: 1.5, opens: 1.5, used: 1.5, named: 1.5, fits: 1.5, story: 2, base: 2, near: 2, wins: 2, says: 3, mention: 3, holds: 1, asked: 1.5, about: 2, carry: 2, isOf: 2.5, listed: 3, tagged: 3, mod: 3, changes: 4, looks: 4, cameWith: 3, works: 3, next: 3.5, ours: 4, theme: 4, general: 4 }, FARTHEST = 6, FADES = 0.45;
    // The graph's kinds of connection by number, and how the generator speaks of one from either side
    const TIE_KINDS = { 0: ["story", "kin", "kin"], 1: ["mention", "folk", "kin"], 2: ["says", "kin", "kin"], 3: ["drops", "loot", "drops"], 4: ["wins", "kin", "kin"], 5: ["opens", "content", "content"], 6: ["same", "kin", "kin"], 7: ["ours", "kin", "kin"], 8: ["same", "kin", "kin"],
      9: ["lives", "area", "boss"], 10: ["next", "kin", "kin"], 13: ["mention", "kin", "kin"], 14: ["cameWith", "kin", "kin"], 15: ["inIt", "content", "content"], 17: ["base", "worn", "made"], 18: ["named", "kin", "kin"], 19: ["used", "content", "content"], 21: ["inIt", "kin", "kin"], 23: ["inIt", "kin", "kin"], 24: ["story", "kin", "kin"], 25: ["mention", "folk", "kin"], 27: ["works", "content", "content"] };
    // The long lists of a page, one side each: Skill Tree holds its passives, and a passive is of the Skill Tree, one of two thousand
    const LISTED = ["holds", "carry", "asked", "about", "isOf", "listed", "tagged", "mod", "changes", "looks"], LIST_KINDS = { 13: ["asked", "asked"], 20: ["listed", "listed"], 22: ["listed", "listed"], 26: ["general", "about"], 28: ["about", "about"], 29: ["changes", "changes"], 30: ["general", "general"], 31: ["general", "general"], 32: ["isOf", "holds"], 34: ["about", "about"] };
    const LIST_SAYS = { "asks for": "tagged", "is tagged with": "tagged", "is a mod found on": "mod", "changes the look of": "looks" };      // of a page's facts, those that say less than what it is. The gems tagged Fire say more about fire than fire does about each of them
    let listsAt = null;
    // What else its page in the graph lists: [entry, kind, rel, how it is said from here]
    function listedWith(e, game, to1) {      // to1: is this one listed?
      if (!listsAt) {
        const T = typeof window !== "undefined" && window.NOE_TIES; if (!T || !T.more || T.list !== LIST_MARK) return [];      // made for the full list
        listsAt = new Map(); for (const row of T.more.split(";")) { const [head, l] = row.split(":"), [to, g, type, say] = head.split(",").map(Number); let at = 0; const set = { to, g, type, says: T.says[say].split("|"), all: l.split(" ").map(d => (at += parseInt(d, 36))) }; keepIn(listsAt, AS_LISTED[to].id, [set, 1]); for (const i of set.all) keepIn(listsAt, AS_LISTED[i].id, [set, 0]); }
      }
      const out = [];
      for (const [set, side] of listsAt.get(e.id) || []) if (!set.g || String(set.g) === game) { const kind = set.type === 32 && (side && set.says[0] === "is tagged with" ? "carry" : LIST_SAYS[set.says[0]]) || LIST_KINDS[set.type][side]; for (const i of side ? set.all : [set.to]) if (to1 ? AS_LISTED[i] === to1 : AS_LISTED[i].cat !== "meta") out.push([AS_LISTED[i], kind, side ? "content" : "kin", set.says[side]]); }
      return out;
    }
    const HUBS = new Set(["league", "class", "base", "expansion"]), WAY_ENDS = new Set([...LISTED, "theme", "ours", "cameWith", "base", "general", "works"]), PERSON = new Set(["boss", "god"]);      // a way ends at these: half the game came out with one league or another
    let tieAt = null;
    function tiesOf(e, game, to1) {      // to1: is it tied to this one?      // [entry, kind, how it is said from here, rel]
      if (!tieAt) {
        const T = typeof window !== "undefined" && window.NOE_TIES; if (!T) return [];
        const heads = new Map(); for (const x of entries) if (PERSON.has(x.cat) && x.name.includes(",")) keepIn(heads, x.name.split(",")[0], x);      // Mora is Mora, The Coven Queen
        const at = T.names.map(row => { const [cat, ...names] = row.split("|"), l = names.flatMap(n => byName.get(n) || (PERSON.has(cat) && heads.get(n)) || []), same = l.filter(x => x.cat === cat), who = l.filter(x => PERSON.has(x.cat) || x.cat === "monster"); return PERSON.has(cat) ? [...new Set([...same, ...who])] : same.length ? same : cat === "faction" ? who : []; });      // Kitava is the god and Kitava, the Insatiable
        tieAt = { at, says: T.says.map(x => x.split("|")), of: new Map() };
        for (const row of T.ties.split(";")) { const [a, b, type, say, v] = row.split(",").map(Number); if (TIE_KINDS[type]) for (const [from, to, side] of [[a, b, 0], [b, a, 1]]) for (const x of at[from]) keepIn(tieAt.of, x.id, [to, type, say, side, v]); }
      }
      const out = [];
      for (const [to, type, say, side, v] of tieAt.of.get(e.id) || []) if (!v || String(v) === game) { const x = to1 ? tieAt.at[to].find(x => x === to1) : tieAt.at[to].find(x => !x.hidden && (x.game === "b" || x.game === game)); if (x && x !== e) out.push([x, TIE_KINDS[type][0], tieAt.says[say][side], TIE_KINDS[type][1 + side]]); }
      return out;
    }
    // The connections of one thing: [kind, all it connects to, rel]. The one picked is looked at closely; those on the way only by what the game ties them to
    function waysFrom(o, game, close) {
      const here = x => x && !x.hidden && (x.game === "b" || x.game === game), out = [], add = (kind, l, rel, far) => { if (l.length) out.push([kind, l, rel || "kin", far]); }, groups = new Map();
      for (const [x, kind, , rel] of tiesOf(o, game)) keepIn(groups, kind + "|" + rel, x);
      for (const [k, l] of groups) add(k.split("|")[0], l, k.split("|")[1]);
      const names = [o.name, o.name.split(",")[0]], items = ["unique", "viscera", "base", "mechitem", "currency"], find = (n, cats) => (byName.get(n) || []).find(x => here(x) && cats.includes(x.cat)), WHO = ["boss", "god", "monster"];
      add("drops", [...new Set(names.flatMap(n => dropsOf.get(n) || []))].filter(n => !dropsElsewhere(o.name, n, game)).map(n => find(n, items)).filter(Boolean), "loot");
      if (!close) return out;
      const lists = new Map(), had = new Set(out.flatMap(([, l]) => l)); for (const [x, kind, rel] of listedWith(o, game)) if (here(x) && !had.has(x) && !VERSION.test(x.name)) keepIn(lists, kind + "|" + rel, x);
      for (const [k, l] of lists) add(k.split("|")[0], l, k.split("|")[1]);
      if (!tagged) groupsOf(entries.find(x => x.cat === "league"), game);      // makes the lists used here
      {      // what else has to do with fish, then with fishing and with water, further off
        const seen = new Set(), todo = generalOf(o).slice(), had = new Set([o]);
        for (const c of todo) { if (seen.has(c)) continue; seen.add(c); for (const n of c.of) if (conceptAt.has(n)) todo.push(conceptAt.get(n)); }
        for (const c of [...seen].sort((a, b) => a.far - b.far)) { const parts = [c, ...[...conceptAt.values()].filter(x => x.of.includes(c.name))]; add("general", [...new Set(parts.flatMap(x => x.all))].map(k => { const at = k.indexOf("|"); return find(k.slice(at + 1), [k.slice(0, at)]); }).filter(x => x && !had.has(x) && had.add(x)), "kin", c.far); }
      }
      add("story", bondedTo(o, game).filter(here));      // told in the stories, with no line in the graph yet
      add("drops", (dropFrom.get(o.name) || []).filter(w => !dropsElsewhere(w, o.name, game)).map(w => find(w, WHO) || find(w.split(",")[0], WHO)).filter(Boolean), "drops");
      const atlas = atlasTied(o, game, true).filter(([x]) => here(x));
      add("inIt", atlas.filter(([, w]) => w >= 2).map(([x]) => x), "content"); add("near", atlas.filter(([, w]) => w < 2).map(([x]) => x), "content");      // a passive about every strongbox is not as close as one that names it
      add("lives", (bossAt.get(o.id) || []).filter(here), o.cat === "place" ? "boss" : "area");
      add("lives", (homeOf(game).get(o.id) || []).filter(here), o.cat === "place" ? "lives" : "home");
      if (o.cat === "unique") { add("base", (wornOn.get(game + "|" + o.name) || []).map(n => find(n, ["base"])).filter(Boolean), "worn"); add("mention", loreOf(o).map(t => t.P && whoIsHere(t.P, game)).filter(Boolean), "folk"); }
      if (o.cat === "base") add("base", (madeOn.get(game + "|" + o.name) || []).map(n => find(n, ["unique"])).filter(Boolean), "made");
      if (o.cat === "notable" || o.cat === "keystone") add("near", (nextTo.get(game + "|" + o.name) || []).map(n => find(n, ["notable", "keystone"])).filter(Boolean), "near");
      if (o.cat === "skill" || o.cat === "support") {
        const mine = new Set(gemTags(o).filter(t => t !== "Support")), fit = (o.cat === "skill" ? gems.support : entries.filter(x => x.cat === "skill" && !x.extra)).filter(x => here(x) && (o.cat === "skill" ? gemFits(o, x) : gemFits(x, o)));
        add("fits", fit.map(x => [gemTags(x).filter(t => mine.has(t)).length + x.links.filter(k => o.links.includes(k)).length * 2, x]).filter(x => x[0]).sort((p, q) => q[0] - p[0]).slice(0, 10).map(x => x[1]), "fits");
      }
      if (o.cat === "league") {
        const said = o.name.toLowerCase(), marks = o.themes.filter(t => t[0] === "@" || t[0] === "#" && said.includes(t.slice(1))), inIt = [], cameWith = [], theme = [], folk = new Set(tiesOf(o, game).filter(([x, kind]) => kind === "inIt" && PERSON.has(x.cat)).map(([x]) => lettersOnly(x.name.split(",")[0])));
        for (const x of entries) if ((here(x) || !x.hidden && metIn(x, o, game)) && x !== o && !["quote", "class", "league", "mtx"].includes(x.cat)) {
          const marked = x.themes.some(t => marks.includes(t));
          if (PERSON.has(x.cat) && metIn(x, o, game)) { inIt.push(x); folk.add(lettersOnly(x.name.split(",")[0])); }
          else if (x.cat !== "unique" && leaguesOf(x, game).includes(o.name) || marked && ["boss", "god", "place", "mechanic", "mechitem", "currency", "monster"].includes(x.cat)) inIt.push(x);
          else if (leaguesOf(x, game).includes(o.name)) cameWith.push(x);
          else if (marked || o.themes.some(t => x.themes.includes(t))) theme.push(x);
        }
        for (const x of entries) if (x.cat === "quote" && here(x) && (folk.has(speakerOf(x)) || x.themes.some(t => t[0] === "@" && marks.includes(t)))) inIt.push(x);
        add("inIt", inIt, "content"); add("cameWith", cameWith); add("theme", theme);
      } else {      // much the same, or of the same people or league
        const same = new Set(o.themes.filter(t => t[0] === "@" || t[0] === "#").flatMap(t => ((tagged.get(t) || []).length < 260 ? tagged.get(t) || [] : [])).filter(x => here(x) && x !== o && x.cat !== "league")), places = PERSON.has(o.cat) ? [...same].filter(x => x.cat === "place") : [];
        add("theme", places, "area"); add("theme", [...new Set([...alike(o, game), ...same])]);
      }
      return out;
    }
    const whoIsHere = (w, game) => entries.find(x => PERSON.has(x.cat) && !x.hidden && (x.game === "b" || x.game === game) && (x.name === w || x.name.replace(/^The /, "").split(/[ ,]/)[0] === w && !NAMESAKES.test(x.name)));
    // Everything within reach of a pick by the shortest way to it, in heaps of one kind and one length
    const heapSeen = new Map();
    function heapsOf(root, game) {
      const key = root.id + "|" + game;
      if (heapSeen.has(key)) return heapSeen.get(key);
      const words = new Set(root.name.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 4)), own = x => x.name.toLowerCase().split(/[^a-z]+/).some(w => words.has(w)), best = new Map([[root.id, { x: root, d: 0, way: [] }]]), rows = [];
      const reach = (at, close) => { for (const [kind, l, rel, far] of waysFrom(at.x, game, close)) for (const x of new Set(l)) { const d = at.d + (far || FAR[kind]), b = best.get(x.id); if (d <= FARTHEST && (!b || d < b.d)) { const row = { x, d, kind, rel: at.way.length ? "kin" : rel, way: [...at.way, x] }; best.set(x.id, row); rows.push(row); } } };
      // An idea goes on through the story: War, The Father of War, the Book of Skill it is repaid with. Not through what a hundred things are about
      const idea = root.cat === "concept", onFrom = at => { const l = listedWith(at.x, game).filter(([x, kind]) => kind === "about" && !x.hidden && !HUBS.has(x.cat) && x.cat !== "mtx" && x.cat !== "concept" && (x.game === "b" || x.game === game)).map(([x]) => x); if (l.length > 24) return; for (const x of new Set(l)) { const d = at.d + FAR.about, b = best.get(x.id); if (d <= FARTHEST && (!b || d < b.d)) { const row = { x, d, kind: "about", rel: "kin", way: [...at.way, x] }; best.set(x.id, row); rows.push(row); } } };
      reach(best.get(root.id), true);
      for (let step = 0.5; step < FARTHEST; step += 0.5) for (let i = 0; i < rows.length; i++) { const b = rows[i]; if (b.d === step && best.get(b.x.id) === b && !HUBS.has(b.x.cat) && b.x.cat !== "quote") { if (!WAY_ENDS.has(b.kind)) reach(b); else if (idea && b.kind === "about" && b.way.length < 3) { reach(b); onFrom(b); } } }
      const heaps = new Map();
      for (const b of best.values()) if (b.x !== root && b.x.cat !== "class" && b.x.cat !== "expansion" && (root.cat === "league" || b.kind === "holds" || idea && b.kind === "about" || !own(b.x)) && !(b.x.cat === "league" && (b.kind !== "inIt" || b.way.length > 1))) keepIn(heaps, b.d + "|" + b.kind + "|" + (b.kind === "theme" ? "" : b.x.cat === "god" ? "boss" : b.x.cat), b);
      // An idea is told by what is on its page before the ideas next to it: Beast by the beasts, not by Birds and Turtles
      const out = [...heaps.values()].map(l => ({ l, w: FADES ** (l[0].d - 1) * Math.min(1, 0.3 + l.length * 0.12) * (root.cat === "league" && l[0].kind !== "theme" && PERSON.has(l[0].x.cat) ? 4 : 1) * (root.cat === "concept" && l[0].x.cat === "concept" ? 0.25 : 1) / (l.length > 40 ? Math.log(l.length / 40) * (l[0].kind === "holds" ? 0.3 : 1) + 1 : 1) }));
      // What is in a league itself is at least half of it, however much else it is tied to
      if (root.cat === "league") { const sum = f => out.reduce((n, h) => n + (f(h.l[0].d < 2) ? h.w : 0), 0), own = sum(x => x), far = sum(x => !x); if (own && far > own) for (const h of out) if (h.l[0].d >= 2) h.w *= own / far; }
      if (heapSeen.size > 60) heapSeen.clear();
      heapSeen.set(key, out);
      return out;
    }
    // How something got to a pick, for the rows under a name: Perfidy, Kosis, Delirium. Not by a mere likeness
    function wayTo(id, picks, game) {
      let best = null;
      for (const p of picks) { const root = byId.get(p); if (!root || ["class", "own", "quote"].includes(root.cat)) continue; for (const h of heapsOf(root, game)) if (h.l[0].kind !== "theme" && h.l[0].kind !== "ours" && (!best || h.l[0].d < best.d)) { const b = h.l.find(b => b.x.id === id); if (b) best = { d: b.d, way: [...b.way.map(x => x.id).reverse(), root.id] }; } }
      return best && best.way;
    }
    // Some of each heap, the nearest first: [entry, length, rel, weight]
    function nearRow(e, game, max, cats) {
      const heaps = heapsOf(e, game).filter(h => !cats || cats.includes(h.l[0].x.cat) || h.l[0].kind === "theme").sort((a, b) => a.l[0].d - b.l[0].d || b.w - a.w);
      return heaps.flatMap(h => { const l = shuffled(h.l.filter(b => !cats || cats.includes(b.x.cat))).slice(0, h.l[0].d < 3 || e.cat !== "league" ? 12 : 4); return l.map(b => [b.x, b.d, b.rel, h.w / l.length]); }).slice(0, max);
    }
    const nearTo = (e, game, max, cats) => nearRow(e, game, max, cats).map(([x]) => x);
    const lineSeen = new Map();      // what is said in a league
    function quotesIn(e, game) {
      const key = e.id + "|" + game;
      if (!lineSeen.has(key)) lineSeen.set(key, new Set(heapsOf(e, game).filter(h => h.l[0].d === 1 && h.l[0].x.cat === "quote").flatMap(h => h.l.map(b => b.x))));
      return lineSeen.get(key);
    }
    // A pick's relatives: what the game ties to it, and then what is merely like it
    function siblings(e, game, also) {
      if (also) return alike(e, game, also);
      const tied = nearTo(e, game, 60, TREE_CATS.has(e.cat) ? [...KIN_CATS, e.cat] : [...KIN_CATS]).filter(x => x !== e), like = e.cat === "league" ? [] : alike(e, game);
      return [...new Set([...tied.slice(0, 16), ...like.slice(0, Math.max(6, 24 - tied.length * 2))])];
    }
    function alike(e, game, also) {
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
    let bondedAt = null;
    function bondedTo(e, game) {
      if (!bondedAt) { bondSaid(e, e); bondedAt = new Map(); for (const [k, [, only]] of bondPairs) { const [a, b] = k.split("|"); keepIn(bondedAt, a, [byId.get(+b), only]); } }
      return (bondedAt.get(String(e.id)) || []).filter(([x, only]) => x && (!only || String(only) === game)).map(([x]) => x);
    }
    function bondSaid(e, p) {
      if (!bondPairs) {
        bondPairs = new Map(); const at = new Map(), put = (k, x) => { if (!at.has(k)) at.set(k, []); at.get(k).push(x.id); };
        for (const x of entries) if (["boss", "god", "place", "league", "monster"].includes(x.cat)) { const n = x.name.replace(/^The /, ""), first = n.split(/[ ,]/)[0]; put(n, x); if (["boss", "god"].includes(x.cat) && first !== n && !NAMESAKES.test(x.name)) put(first, x); }
        const ids = w => at.get((BOND_AS[w] || w.replace(/([a-z])(?=[A-Z])/g, "$1 ")).replace(/^The /, "")) || [];
        for (const [a, rel, b, only] of BONDS) if (BOND_SAID[rel]) for (const x of ids(a)) for (const y of ids(b)) if (x !== y) { const s = [BOND_SAID[rel], only]; if (!bondPairs.has(x + "|" + y)) bondPairs.set(x + "|" + y, [s[0][0], only]); if (!bondPairs.has(y + "|" + x)) bondPairs.set(y + "|" + x, [s[0][1], only]); }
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
    // Who you meet in a league
    const metIn = (e, league, game) => tiesOf(e, game).some(([x, kind]) => kind === "inIt" && x === league);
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
        put(score, p, who || w || label, { shared: true, ...(w && { text: true }) });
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
        else if ((homeOf(game).get(e.id) || []).includes(p)) put(17, p, "its home", { say: e.cat === "place" ? "home of" : "lives in" });
        if (e.cat === "support" && p.cat === "skill" && gemFits(p, e) || p.cat === "support" && e.cat === "skill" && gemFits(e, p)) put(5, p, "support gems", { say: e.cat === "support" ? "supports" : "supported by" });
        const plainly = say => say.replace(/^(?:is|are|was|were) /, "").replace(/^(?:an?|the) /, "");
        for (const [, kind, , say] of listedWith(e, game, p)) put(13.5 - FAR[kind], p, "tie", { say: plainly(say) });      // the page's lists, after a tie of its own
        for (const [x, kind, say] of tiesOf(e, game, p)) if (x === p) put(kind === "ours" ? 3 : 15.5 - FAR[kind], p, ([e, p].find(l => l.cat === "league") || { name: "tie" }).name, { say: plainly(say) });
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
          else if (t[0] === "#") put((SLOT_KIND.test(k) ? 1 : 5) + rare, p, LINK_SAID[k] || (SLOT_KIND.test(k) && !/s$/.test(k) ? (k === "quarterstaff" ? "quarterstaves" : k === "staff" ? "staves" : k + "s") : k), { shared: true });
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
