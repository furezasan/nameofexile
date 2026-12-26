    // A relative has to be known by its word: Keelhaul and Kaom are, the Queen of Queen of the Forest is not
    const kinWord = s => { const w = shortWord(s); return w && (!/^(?:unique|notable|keystone)$/.test(s.cat) || THEMES.NAMES.has(w) || s.name.replace(/^The /, "") === w) ? w : null; };
    /* ---------- What the game itself ties to a pick: who drops it, whose body it was, where they live, what it supports, what it is made on. Closest first ---------- */
    yield;
    const keepIn = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
    const bondsSeen = new Map(), byName = new Map(), bossAt = new Map(), dropFrom = new Map(), dropsOf = new Map();
    for (const e of entries) if (e.cat !== "quote" && e.cat !== "mtx") keepIn(byName, e.name, e);
    yield;
    {
      const places = new Map(entries.filter(e => e.cat === "place").map(p => [p.name.toLowerCase().replace(/^the /, ""), p]));
      for (const e of entries) if (e.cat === "boss" && e.desc) {
        const m = /^Boss of (?:the )?(.+)$/i.exec(e.desc) || /^(.+?) map boss$/i.exec(e.desc), p = m && places.get(m[1].toLowerCase().replace(/^the /, ""));
        if (p) { keepIn(bossAt, p.id, e); keepIn(bossAt, e.id, p); }
      }
      const tie = (who, item) => { keepIn(dropFrom, item, who); keepIn(dropsOf, who, item); };
      for (const [who, l] of Object.entries((typeof window !== "undefined" && window.NOE_DROPS) || {})) for (const n of l) tie(who, n);
      for (const row of PEOPLE.viscera.split(";")) { const [who, l] = row.split("="); if (l) for (const n of l.split("|")) tie(who, n); }
    }
    // The word a thing goes by beside another: Sirus, Ogham, Cyclone
    const COMPANY_DULL = wordsThatAre("dull of company");
    function companyWord(x) {
      const o = mixNoun(x), w = o && o.w;
      return w && okWord(w) && w.length <= 11 && !COMPANY_DULL(w) && (o.name || known(w)) ? { w, name: o.name } : null;
    }
    // What has several words can be told by any good one of them: Blood Feud by Blood or Feud, Settlers of Kalguur by Settlers or Kalguur
    const goodSeen = new Map();
    function goodWords(x) {
      let l = goodSeen.get(x.id);
      if (!l) {
        const end = atlasIds.has(x.id) || x.cat === "league" ? x.name.split(/[ -]/).pop() : "", proper = t => t.pos === "p" && x.cat !== "beast";
        l = NO_PHRASE.has(x.cat) ? [] : x.tokens.filter(t => (t.pos === "n" || t.pos === "p") && !t.derived && !t.loose && !t.silly && t.w.length > 2 && t.w.length <= 11 && okWord(t.w) && !mixBad(t.w) && !NOT_THING(t.w) && !HEAD_BAD(t.w.toLowerCase()) && !COMPANY_DULL(t.w) && (t.w === end || x.cat === "league" || proper(t) || known(t.w))).map(t => ({ w: t.w, name: THEMES.NAMES.has(t.w) || proper(t) }));
        if (x.cat === "league") for (const w of LEAGUE_TAGS[x.name] || []) if (/^[A-Z][a-z]{3,}$/.test(w) && w !== "Forbidden" && x.name.split(" ").includes(w) && !l.some(y => y.w === w)) l.push({ w, name: true });      // what players call it: Abyssal, Rise
        goodSeen.set(x.id, l);
      }
      return l;
    }
    let contentSeen = null; const homeSeen = {};
    function homeOf(game) {      // which monsters live where, both ways round
      if (homeSeen[game]) return homeSeen[game];
      const homes = homeSeen[game] = new Map(), other = game === "1" ? "2" : "1";
      const foes = new Map(entries.filter(x => ["boss", "monster", "beast"].includes(x.cat) && x.game !== other).map(x => [x.name, x])), spots = new Map(entries.filter(x => x.cat === "place" && x.game !== other).map(x => [x.name, x]));
      for (const row of ((typeof window !== "undefined" && window.NOE_HOMES) || "").split(";").filter(Boolean)) { const i = row.indexOf(":"), p = row[0] === game && spots.get(row.slice(1, i)); if (p) for (const n of row.slice(i + 1).split(",")) { const m = foes.get(n); if (m) { keepIn(homes, p.id, m); keepIn(homes, m.id, p); } } }
      return homes;
    }
    function atlasTied(e, v, all) {
      if (!contentSeen) contentSeen = new Map();
      if (!contentSeen.has(v)) {
        const ties = new Map(), CATS = ["league", "boss", "god", "place", "mechanic", "currency", "mechitem"], names = new Map(), add = (a, b, w) => { if (a && b && a !== b) keepIn(ties, a.id, [b, w]); };
        for (const x of entries) if (CATS.includes(x.cat) && (x.game === "b" || x.game === v)) { const y = names.get(x.name); if (!y || CATS.indexOf(x.cat) < CATS.indexOf(y.cat)) names.set(x.name, x); if (x.cat === "league") names.set("league " + x.name, x); }
        for (const [key, at] of atlasOf) if (key[0] === v) {
          at.signs.forEach((k, i) => { const t = atlasTies[v].get(k); if (!t) return; for (const n of t.leagues) { const l = names.get("league " + n); add(at.e, l, i ? 4 : 10); add(l, at.e, 2); } for (const n of t.names) { const x = names.get(n); add(at.e, x, i ? 2 : 5); add(x, at.e, 1); } });
          for (const x of at.near) add(at.e, x, 2);
        }
        // Every kind of strongbox with the passives about strongboxes, closest to the ones that name it
        const passives = [...atlasOf].filter(([key, at]) => key[0] === v && at.signs.includes("strongbox")).map(([, at]) => at.e), boxes = entries.filter(x => x.cat === "mechanic" && (x.game === "b" || x.game === v) && /^(?:Strongbox|Unique strongbox)\b/.test(x.desc || "")), exact = new Map(((typeof window !== "undefined" && window.NOE_ATLAS_BOXES) || "").split("|").filter(r => r[0] === v).map(r => { const [n, l] = r.slice(2).split(":"); return [n, l.split(",")]; }));
        for (const x of boxes) for (const at of passives) { const l = exact.get(at.name), own = l && (l.includes(x.name) || l[0] === "unique" && /^Unique/.test(x.desc)); add(x, at, own ? 9 : 1.5); add(at, x, own ? (l[0] === "unique" ? 1.5 : 5) : l ? 0.1 : 0.4); }
        contentSeen.set(v, ties);
      }
      const l = contentSeen.get(v).get(e.id) || [], many = e.cat === "league" ? l.filter(([x]) => atlasIds.has(x.id)).length : 0;      // a league with three passives shows them as often as one with twelve
      return (all ? l : shuffled(l).slice(0, 24)).map(([x, w]) => [x, many && atlasIds.has(x.id) ? Math.max(w, 24 / many) : w]);
    }
    const BOND_USES = 12;      // these are a dozen of each group. A tree has two thousand passives, so others get their turn
    function bondsOf(e, game) {
      const key = game + "|" + e.id;
      const kept = bondsSeen.get(key); if (kept && (kept.uses = (kept.uses || 0) + 1) < BOND_USES) return kept;
      const out = [];
      for (const [x, , rel, weight] of nearRow(e, game, 60)) if (!["quote", "class", "mtx"].includes(x.cat)) { const ws = goodWords(x).filter(v => !e.full.toLowerCase().includes(v.w.toLowerCase())), o = ws[0] || companyWord(x); if (o && !e.full.toLowerCase().includes(o.w.toLowerCase())) out.push({ rel, x, w: o.w, name: o.name, weight, ws }); }
      // Little is tied to an essence or a runegraft: those most like it
      const like = out.length >= 5 ? [] : siblings(e, game).slice(0, 12), rel = out.length >= 5 || !TABLES[e.cat] ? [] : groupsOf(e, game).filter(g => /^(?:related|mechanics|rewards|maker)$/.test(g.cell) && g.why && !g.people).map(g => (byName.get(g.why) || []).find(x => x !== e && !x.hidden && (x.game === "b" || x.game === game))).filter(Boolean);
      for (const x of new Set([...rel, ...like])) if (!out.some(b => b.x === x)) { const o = goodWords(x).find(v => !e.full.toLowerCase().includes(v.w.toLowerCase())) || companyWord(x); if (o && !e.full.toLowerCase().includes(o.w.toLowerCase())) out.push({ rel: "kin", x, w: o.w, name: o.name, weight: 0.05, ws: [o] }); }
      if (bondsSeen.size > 300) bondsSeen.clear();
      bondsSeen.set(key, out);
      return out;
    }
