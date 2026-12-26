    /* All that a name brings into names, for its page on the graph (tools/build-graph.mjs) and for the tests: what the generator itself works from, so the page can't say otherwise.
       own: the words of the name. groups: what else it brings up, as [which row of USED_AS, the words]. short: how players say it. cut: what the list cuts it to. rule: what blendWords cuts it to by itself. joke: only for Silly */
    const TRY_WITH = "Spark Blade Storm Light Flame Bone Grave Hunt Wind Ember Raven Oath Arrow Echo Thorn Mist Inferno Tempest Shadow Serpent".split(" "), rulesFor = new Map();
    const cutsByRule = w => {      // the two fronts it mostly gets, beside twenty words of every sort
      if (!rulesFor.has(w)) { const n = new Map(); if (/^[A-Z][a-z]{5,11}$/.test(w) && !CUTS.has(w.toLowerCase())) for (const o of TRY_WITH) { const m = blendWords(w, o); if (m && m.a !== w) n.set(m.a, (n.get(m.a) || 0) + 1); } rulesFor.set(w, [...n].sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0])); }
      return rulesFor.get(w);
    };
    const USED_AS = { class: "What It Answers To", gear: "Gear", name: "What Its Name Means", about: "What It Is About", does: "What It Does", body: "Body And Lair", lines: "Its Lines", kind: "What Sort It Is", attribute: "Attribute", colour: "Colours", ties: "By Its Connections" };
    const ROW_OF = { mods: "does", damage: "does", weapon: "does", skill: "does", defence: "does", flavour: "lines", other: "kind", base: "kind", material: "kind", people: "about", maker: "about", related: "ties", support: "ties", users: "ties", near: "ties", fits: "ties", area: "ties", allies: "ties", drops: "ties", uniques: "ties", ascendancy: "ties", rewards: "ties", mechanics: "ties", tint: "colour", piece: "name", mood: "does", sign: "does", lair: "body" };
    const rowOf = g => (USED_AS[g.cell] ? g.cell : ROW_OF[g.cell] || (USED_AS[g.kind] ? g.kind : ROW_OF[g.kind] || "about"));
    function usedWords(e, game) {
      const was = [curTone, gameNow]; curTone = "mixed"; gameNow = game;
      try {
        const uniq = l => [...new Set(l)], own = uniq(e.tokens.filter(t => !t.silly && !t.meta && !t.derived && !t.loose).map(t => t.w)), joke = uniq(e.tokens.filter(t => t.silly).map(t => t.w)), all = e.full.length <= MAX_LEN ? uniq([...own, e.full]) : own;
        const short = uniq([...e.tokens.filter(t => t.meta && !t.silly).map(t => t.w), e.nick, INITIALS.get(e.full), ...own.map(w => SAID_SHORT.get(w))].filter(w => w && !own.includes(w)));
        const groups = [], jokes = [], put = (row, l) => { l = uniq(l).filter(w => !own.includes(w)); if (l.length) groups.push([row, l]); };
        if (e.cat === "class") { const patron = THEMES.patronOf(e.name, game), looks = capsuleWords(e.name, game); put("class", [...(patron ? patron.titles : []), ...looks.n, ...looks.a]); put("gear", (THEMES.gearOf(game, (e.isBaseClass ? e.name : e.parentClass || "").toLowerCase()) || []).flat()); }
        put("name", e.tokens.filter(t => (t.derived || t.loose) && !t.silly).map(t => t.w));
        for (const g of allGroupsOf(e, game)) { put(rowOf(g), [...g.n, ...g.a, ...g.who, ...g.hues]); jokes.push(...g.jokes); }
        const cut = uniq(all.map(w => CUTS.get(w.toLowerCase())).filter(Boolean).flatMap(c => c.l.map(cap))), rule = uniq(all.flatMap(cutsByRule));
        return { own, groups, short, cut, rule: rule.filter(w => !cut.includes(w)), joke, jokes: uniq(jokes) };
      } finally { [curTone, gameNow] = was; }
    }

    const wholeOk = w => /^[A-Z][a-z]{3,11}$/.test(w) && !blocked(w);      // the word a link says a piece came from
    /* What a name is made of, worked out from the name alone: its words by the picks first, then the class, then whatever in the game goes by them */
    const TELLS = ["unique", "boss", "god", "skill", "keystone", "concept", "mechanic", "beast", "ailment", "currency", "league", "place", "base", "notable", "support", "monster"];
    function partsAgain(name, opts) {
      gameNow = opts.game || gameNow;
      const ws = splitCamel(name), out = [], picks = (opts.chips || []).map(id => byId.get(id)).filter(Boolean), who = opts.asc || (opts.cls && opts.cls !== "any" ? opts.cls : null), cls = who && byCat.get("class").find(e => e.name.toLowerCase() === who.toLowerCase() && inGameNow(e)), one = w => w.toLowerCase().replace(/(?:es|s)$/, "");
      const its = new Map(picks.map(e => [e, GROUPLESS.has(e.cat) ? new Set() : new Set(groupsOf(e, gameNow).flatMap(x => [...x.n, ...x.a, ...x.who, ...x.hues, ...x.jokes]))]));
      const owned = cls ? new Set([...(THEMES.patronOf(who, gameNow) || { titles: [] }).titles, ...capsuleWords(who, gameNow).n, ...capsuleWords(who, gameNow).a]) : new Set();
      const findIt = w => {
        const called = e => e.full === w || e.tokens.some(t => !t.loose && !t.derived && one(t.w) === one(w)), src = e => ({ id: e.id, name: e.name, cat: e.cat });
        const p = picks.find(called) || picks.find(e => its.get(e).has(w)); if (p) return src(p);
        if (cls && (cls.full === w || owned.has(w))) return src(cls);
        const l = entries.filter(e => !e.hidden && inGameNow(e) && TELLS.includes(e.cat) && called(e)).sort((x, y) => (one(y.full) === one(w)) - (one(x.full) === one(w)) || TELLS.indexOf(x.cat) - TELLS.indexOf(y.cat) || x.full.length - y.full.length);
        const idea = !(l[0] && one(l[0].full) === one(w)) && entries.find(e => e.cat === "concept" && broadRows.has(e.name.toLowerCase()) && broadRows.get(e.name.toLowerCase()).things.includes(w));      // Lava is no entry of its own: Fire
        return idea ? src(idea) : l[0] ? src(l[0]) : null;
      };
      for (let i = 0; i < ws.length; i++) for (let n = Math.min(4, ws.length - i); n > 0; n--) {
        const w = ws.slice(i, i + n).join(""); if (SMALL(ws[i])) continue;
        const source = n > 1 ? (e => e && { id: e.id, name: e.name, cat: e.cat })(entries.find(e => e.full === w && !e.hidden && e.cat !== "quote" && (inGameNow(e) || picks.includes(e)))) : findIt(w);
        if (source) { out.push({ word: w, source }); i += n - 1; break; }
      }
      return out;
    }
