    // The list as js/ties.js counts it, before any lines join it, and a mark to tell that both were made from the same data
    const AS_LISTED = [...entries, ...versions], LIST_MARK = AS_LISTED.reduce((n, e) => (n * 31 + e.name.length) % 1000003, AS_LISTED.length);
    /* Every name asked for: how, with what, its seed and where time ran out. In the same order they make the same names again, as what came before counts too (tools/why.mjs).
       Only from the start, so past the first few thousand nothing is kept */
    const CALLS = 3000, calls = [];
    let stopsNext = null, seedOf = () => Math.floor(Math.random() * 4294967296);
    function rolled(how, make) {
      return (...given) => {
        const seed = seedOf(), kept = calls.length < CALLS && { how, given: JSON.stringify(given), seed }; startDice(seed, stopsNext); if (kept) calls.push(kept);
        const r = make(...given); if (kept && stops.length) kept.stops = stops;
        return r;
      };
    }
    // One of the calls once more, and all that was considered on the way if steps is asked for
    function again(call, steps) {
      for (const [, id] of call.given.matchAll(/"(own:[^"]+)"/g)) if (!byId.has(id)) ownWord(id.slice(4));      // typed by the player
      const before = seedOf; seedOf = () => call.seed; stopsNext = call.stops || []; notes = steps ? [] : null;
      try { const r = byCall[call.how](...JSON.parse(call.given)); return steps ? { name: r && r.name, made: r, steps: notes } : r; } finally { seedOf = before; stopsNext = notes = null; }
    }
    const byCall = {};
    const out = { entries: AS_LISTED, byId, search, addLines: (game, text) => { calls.push({ how: "addLines", given: JSON.stringify([game]), seed: 0 }); return addLines(game, text); }, lineNamed, phrases: () => [...phraseMade.values()], partsAgain: rolled("partsAgain", partsAgain), fromName: rolled("fromName", (name, corrupted, opts) => {
        const r = suggest(fromName(name, corrupted), opts);
        return { ...r, variants: r.variants.filter(v => !holdsAny(v.replace(/_/g, ""), opts && opts.never)) };
      }), ownWord, blocked, segments, holdsAny, listMark: () => LIST_MARK, sayings: (id, game) => { const s = sayingsOf(byId.get(id), game); return { groups: s.groups.map(g => ({ says: String(g.row.is), side: g.side, w: g.w, names: g.l.map(x => x.name) })), on: s.on.map(x => x.name), back: s.back.map(x => x.name) }; }, tiesSaid: (id, game) => [...tiesOf(byId.get(id), game).map(([x, k, s]) => [s, x.name]), ...listedWith(byId.get(id), game).map(([x, k, , s]) => [s, x.name])], heaps: (id, game) => heapsOf(byId.get(id), game).map(h => ({ d: h.l[0].d, kind: h.l[0].kind, cat: h.l[0].x.cat, w: h.w, names: h.l.map(b => b.x.name) })), shows: (r, opts) => showsOf(r, wantsOf(opts)), around: (id, game) => groupsOf(byId.get(id), game), why: whyWord, whyLink, trace: traceTo, wayTo, company: (id, game) => bondsOf(byId.get(id), game).map(b => b.x.id),
      // for the tests: the words that belong to a class, an ascendancy or a game
      passives: (cls, game, asc) => new Set(cls && cls !== "any" ? classIds(game, cls, asc) : []),      // ids of all that the class draws on
      cell: (p, cls, game, asc) => (p.source && !p.kin && classCells(game, cls, asc).at.get(p.source.id + "|" + p.word)) || null,
      capsule: (who, game) => { const p = THEMES.patronOf(who, game) || { titles: [], images: [] }, w = capsuleWords(who, game); return [...new Set([...p.titles, ...p.images, ...w.a, ...w.n, ...(/^game/.test(who) ? [] : who.split(/[\s-]+/).map(cap).concat([...THEMES.ascLore(game, who).names]))])]; },
      gearOf: (cls, game) => [...new Set(gearTokens(game, cls).map(t => t.w))],
      allWrong, wholeOk, blendWords, usedWords: (id, game) => usedWords(byId.get(id), game), usedAs: USED_AS, groups: () => ({ GROUPS, styles: Object.keys(STYLES), SHARES }),
      generate: rolled("generate", opts => explained(settled(() => { const a = generate(opts), was = a && a.name, b = agreed(suggest(slangy(a, opts), opts), opts); if (b && b.name !== was) note("reworded", was, b.name); return b; }, opts), opts)),
      vaal: rolled("vaal", (name, opts) => settled(() => suggest(vaal(name, opts), opts), opts && holdsAny(name, opts.never) ? { ...opts, never: [] } : opts, true)),      // a name that has it already may keep it
      // for looking into a name: the calls so far, one of them again, and seeds that follow from one number
      calls: () => calls.slice(), again, seedFrom: n => { let at = n | 0; seedOf = () => nextDice(at = (at + 0x6d2b79f5) | 0); } };
    Object.assign(byCall, { generate: out.generate, vaal: out.vaal, fromName: out.fromName, partsAgain: out.partsAgain });
    return out;
