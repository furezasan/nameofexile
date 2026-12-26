    /* ---------- What they say, as it is ----------
       The game's writers have a way with words, so a phrase of theirs is a name already: TeachThemHowToFish, HeSeemsSoGentle. More often one word of it makes room for the
       pick, UnforgivingPier, as the phrase itself may well be taken. Where every phrase begins and ends is worked out beforehand by tools/cut-phrases.mjs */
    const CUT_SIGNS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", CUT_SORTS = ["sentence", "clause", "part", "act", "look", "of", "where", "both", "take", "is"], SWAPS_LAST = new Set(["look", "of", "where", "both", "take"]);
    const saidLately = [], DET_SAID = /^(?:the|a|an|my|your|his|her|their|our|its|this|that|no|every)$/i, NOT_ITS_NAME = new Set("with from into that this them their there which other lesser greater perfect superior support".split(" "));
    const cutWord = w => w.replace(/[\u2018\u2019]/g, "'").replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "");
    function cutsIn(line, cuts) {
      if (!cuts) return [];
      const all = line.split(" "), out = [], clean = [];      // the words once, not once for every phrase
      for (let k = 0; k + 2 < cuts.length; k += 3) {
        const n = CUT_SIGNS.indexOf(cuts[k + 2]), from = CUT_SIGNS.indexOf(cuts[k]) * 62 + CUT_SIGNS.indexOf(cuts[k + 1]), ws = [];
        for (let i = from, to = Math.min(all.length, from + n % 5 + 2); i < to; i++) { const w = clean[i] === undefined ? (clean[i] = cutWord(all[i])) : clean[i]; if (w) ws.push(w); }
        out.push({ ws, text: ws.join(" "), sort: CUT_SORTS[Math.floor(n / 5)] });
      }
      return out;
    }
    const cutAt = (line, cuts, k) => cutsIn(line, cuts.slice(k * 3, k * 3 + 3))[0];
    const richIn = l => l.reduce((n, x) => n + x[2].length / 3, 0);
    // The lines with a word in them, and only those phrases that have it too
    function linesWith(words, game) {
      const re = new RegExp("(?:^|[^A-Za-z])(?:" + words.join("|") + ")(?:s|es)?(?![A-Za-z])", "i"), out = [];
      for (const [r, i] of linesHaving(words.flatMap(w => [w, w + "s", w + "es"]), game)) if (r.cuts[i] && re.test(r.said[i])) { const c = cutsIn(r.said[i], r.cuts[i]).map((x, k) => (re.test(x.text) ? r.cuts[i].slice(k * 3, k * 3 + 3) : "")).join(""); if (c) out.push([r.said[i], r, c]); }
      return out;
    }
    /* What there is to say of a pick. bags: { l: [line, row, cuts, by whom], w: how often, whole: how often as it is }. rich: how many phrases of its own, and about it.
       One that nobody speaks of has what the game says it does, the lines with a word of its name in them (BuryTheSword), and those of whoever it is tied to: the boss
       who drops it, the people who made it */
    function phrasesFor(e, game) {
      const h = heardFor(e, game); if (h.bags) return h;
      h.rich = h.all.map(richIn); const n = h.rich[0] + h.rich[1], bags = [{ l: h.all[0], w: 6, whole: 0.3 }, { l: h.all[1], w: 4, whole: 0.3 }];
      bags.push({ l: (wholeBy.get(game + "|text " + e.name.toLowerCase()) || []).flatMap(r => r.said.map((l, i) => [l, r, r.cuts[i]])).filter(x => x[2]), w: 2, whole: 0.35 });
      if (n < 40 && e.cat !== "class") {
        const words = [...new Set(e.name.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3 && !NOT_ITS_NAME.has(w)).map(w => w.replace(/s$/, "")))];
        if (words.length) bags.push({ l: linesWith(words, game), w: 4, whole: 0.5 });
      }
      if (n < 15 && e.cat !== "class") {
        const l = [];
        for (const [x] of partnersOf(e, game, true).slice().sort((a, b) => b[1] - a[1]).slice(0, 40)) {
          if (l.length > 80) break;
          const o = heardFor(x, game).all, some = shuffled(o[0].length ? o[0] : o[1]).slice(0, 12); for (const [line, row, cuts] of some) l.push([line, row, cuts, { by: x.id }]);
        }
        bags.push({ l, w: 4, whole: 0.2 });
        const folk = factsOf(e, game).filter(f => f.field === "people" && /^[A-Z][a-z]{3,}$/.test(f.value)).map(f => f.value);
        for (const p of folk) bags.push({ l: linesWith([p.toLowerCase()], game).map(x => [...x, { people: p }]), w: 2, whole: 0.4 });
      }
      for (const b of bags) { b.n = richIn(b.l); b.w *= Math.min(1, b.n / 6); }
      h.bags = bags.filter(b => b.n); h.sum = n; h.more = h.bags.reduce((s, b) => s + b.n, 0) - n;
      return h;
    }
    const NEVER_SPOKEN_OF = new Set(["own", "quote", "meta", "build", "expansion", "mtx"]);
    const saidOf = (e, game) => { if (!e || NEVER_SPOKEN_OF.has(e.cat)) return 0; const h = phrasesFor(e, game); return Math.max(Math.min(1, h.sum / 15), Math.min(0.45, h.more / 30)); };
    const saidRich = c => (!wholeAll[c.game].length ? 0 : !c.picks ? 1 : c.e ? saidOf(c.e, c.game) * (c.e.cat === "class" ? 0.06 : 1) : c.picks.length > 2 ? 0 : c.picks.reduce((n, e) => n + (e.cat === "class" ? 0 : saidOf(e, c.game)), 0) / 2);
    const camelsOf = ws => ws.map(w => cap(lettersOnly(w))).join(""), DOES_IT = /^(?:will|must|can|cannot|shall|may|might|would|could|should|had|did|saw|went|came|knew|took|gave|made|fell|died|lost|found)$/i;
    // Taken? Something else the same one says, or another of the lines the pick goes in
    function saidInstead(r, c, from, who) {
      const out = new Set();
      if (r.template === "told-line") for (let k = 0; k < 30 && out.size < 3; k++) {
        const near = who ? from.filter(x => x[1].who.join() === who) : from, [l, , cuts] = pickWeighted(near, x => x[2].length), w = camelsOf(cutAt(l, cuts, Math.floor(dice() * cuts.length / 3)).ws);
        if (w !== r.name && w.length >= 7 && w.length <= MAX_LEN && splitCamel(w).length > 1 && !blocked(w) && !(c.tone === "epic" && (SALTY.test(w) || SLANG.test(w)))) out.add(w);
      } else for (let k = 0; k < 40 && out.size < 2; k++) { const o = saidTale({ ...c, again: true }); if (o && o.template === "told-said" && o.name !== r.name) out.add(o.name); }
      return [...out];
    }
    function saidTale(c) {
      const r = saidOnce(c); if (!r || c.again) return r && r.r;
      return { ...r.r, instead: () => saidInstead(r.r, c, r.from, r.who) };
    }
    function saidOnce(c) {
      const several = c.picks && c.picks.length > 1, ones = several && c.picks.length < 3 ? c.picks.filter(e => e.cat !== "class" && saidOf(e, c.game)) : [];
      if (several && !ones.length) return null;
      const mineIs = several ? pick(ones) : c.e, e = mineIs || (!c.picks && curClass && dice() < 0.6 ? entries.find(x => x.cat === "class" && x.name.toLowerCase() === (curAsc || curClass).toLowerCase()) : null);
      let from, bag = { whole: 0.65 };
      if (e) { const { bags } = phrasesFor(e, c.game); if (!bags.length) return null; bag = pickWeighted(bags, b => b.w); from = bag.l; }
      else { const r = pick(wholeAll[c.game]); from = r.said.map((l, i) => [l, r, r.cuts[i]]).filter(x => x[2]); }
      if (!from.length) return null;
      const [line, row, cuts, link] = pickWeighted(from, x => x[2].length), cut = cutAt(line, cuts, Math.floor(dice() * cuts.length / 3));
      if (cut.ws.length < 2) return null;
      const whole = camelsOf(cut.ws);
      if (whole.length < 7 || c.tone === "epic" && (SALTY.test(whole) || SLANG.test(whole))) return null;
      const q = phraseEntry(cut.text, row.game, saidIn(row), row.who); if (!q) return null;
      const ref = x => ({ id: (x.real || x).id, name: x.name, cat: x.cat, ...(x === q && link ? link : {}) }), told = mineIs ? { tells: mineIs.id } : {};
      if (!several && dice() < bag.whole) {
        if (whole.length > MAX_LEN || saidLately.includes(whole) || c.e && c.e.full.replace(/^The/, "") === whole.replace(/^The/, "") || c.recent.has(whole.toLowerCase())) return null;
        saidLately.push(whole); if (saidLately.length > 150) saidLately.shift();
        return { from, who: row.who.join(), r: { name: whole, template: "told-line", pattern: null, parts: [{ word: whole, source: ref(q) }], variants: variants(whole, splitCamel(whole), { id: "quote" }), ...told, ...(!c.e && e ? { voice: curAsc || curClass } : {}) } };
      }
      if (cut.sort === "look" && /^(?:made|brought|took|gave|sent|left|kept|got|had|found|lost)$/i.test(cut.ws[0])) return null;      // made deep, brought hardship: that is no look
      // One word makes room: for the pick, for something of the pick's, for the other pick, or for a word of the same speaker's
      const ws = cut.ws.slice(), last = ws.length - 1, asX = x => { const own = x && mixNoun(x); return own && okWord(own.w) || own && x.cat === "own" ? { w: own.w, name: !!own.name || THEMES.NAMES.has(own.w), src: x } : null; };
      const mine = several ? asX(pick(c.picks.filter(x => x !== mineIs))) : c.e ? asX(c.e) : null; if (several && !mine) return null;
      const loose = x => x.name || UNCOUNTED(x.w) || isPlural(x.w), theirs = () => {      // the end of something else they said
        const near = from.filter(x => x[1] === row), [l2, r2, c2] = pickWeighted(near, x => x[2].length), o = cutAt(l2, c2, Math.floor(dice() * c2.length / 3)); if (!SWAPS_LAST.has(o.sort) || o.text === cut.text) return null;
        const w = o.ws[o.ws.length - 1], q2 = okWord(cap(w)) && phraseEntry(o.text, r2.game, saidIn(r2), r2.who); return q2 ? { w: cap(lettersOnly(w)), name: /^[A-Z]/.test(w) && THEMES.NAMES.has(w), src: q2 } : null;
      };
      let at = -1, x = null;
      if (SWAPS_LAST.has(cut.sort) || cut.sort === "is") {
        if (several) x = mine; else if (!c.e || dice() < 0.15) x = theirs(); else { const t = tieWords(e, c.game), g = t.n.length ? pickWeighted(t.n, x => x.weight) : null; x = g && (!mine || dice() < 0.6) ? { w: pick(g.l), src: g.src } : mine; }
        if (!x) return null;
        at = cut.sort === "is" ? 1 : cut.sort === "both" && dice() < 0.5 ? 0 : cut.sort === "of" && !x.name && dice() < 0.3 ? 0 : last;
        if (/^(?:between|among)$/i.test(ws[0]) && !x.name && !isPlural(x.w)) return null;      // between the tree
        const det = at && DET_SAID.test(ws[at - 1]) ? ws[at - 1].toLowerCase() : "", many = isPlural(ws[at]);
        if (cut.sort === "is" && (x.name ? many || det !== "the" : isPlural(x.w) !== many)) return null;
        if (x.name) { if (cut.sort === "where" && !/^(?:without|beyond|against|before|beneath|behind|from|with|for|above)$/i.test(ws[0]) || /'s$/.test(ws[at - 1] || "")) return null; if (cut.sort === "look" && DET_SAID.test(ws[0]) || !at) return null; if (det) { ws.splice(at - 1, 1); at--; } else if (at && /^(?:of|with|without|from|in|into|beneath|beyond|against|before|by|for|through|among|behind|above|upon|and|or)$/i.test(ws[at - 1]) === false && cut.sort !== "look") return null; }
        else if (cut.sort !== "both" && isPlural(x.w) !== many && !(det === "the" || det === "my" || det === "your" || cut.sort === "look" && !DET_SAID.test(ws[0]))) return null;
        else if (!det && cut.sort !== "look" && cut.sort !== "both" && at && !DET_SAID.test(ws[at - 2] || "") && !loose(x)) return null;
        if (/^an?$/.test(det)) ws[at - 1] = vowelSound(x.w) ? "An" : "A";
        if (at === 1 && /^an?$/i.test(ws[0]) && !/^an?$/.test(det) || sameSaid(ws[at], x.w)) return null;
      } else if (!mine) return null;
      else {      // BringItBackToKrillson, KrillsonSeemsSoGentle, KrillsonWillFreeHer
        const ends = last > 0 && /^(?:me|him|them|us|her|it)$/i.test(ws[last]) && !/^(?:is|was|be|are)$/i.test(ws[last - 1]), who = mine.name ? mine.w : isPlural(mine.w) ? null : "The" + mine.w; if (!who) return null;
        const does = /^(?:he|she|it)$/i.test(ws[0]) && /(?:s|ed)$|^(?:has|was|will|must|can|cannot|never|had|did)$/i.test(ws[1]) && !/^(?:this|yes|us)$/i.test(ws[1]) || /^(?:i|you|we|they)$/i.test(ws[0]) && DOES_IT.test(ws[1]);
        if (/^(?:sentence|clause|part)$/.test(cut.sort) && last > 1 && (does || /^(?:he|she|it)'s$/i.test(ws[0]))) { at = 0; x = { ...mine, w: who + (/'s$/.test(ws[0]) ? "s" : "") }; } else if (ends) { at = last; x = { ...mine, w: who }; } else return null;
      }
      const a = camelsOf(ws.slice(0, at)), b = camelsOf(ws.slice(at + 1)), name = a + x.w + b;
      if (name.length > MAX_LEN || x.name && /(?:^|[a-z])An?$/.test(a) || c.recent.has(name.toLowerCase()) || blocked(name) || (a + b).toLowerCase().includes(x.w.replace(/^The/, "").toLowerCase()) || !valid(name, [{ w: x.w, pos: "n", src: x.src }, { w: (a || b) + "line", pos: "n", src: q }], {})) return null;
      // Two picks: both are to be read in it, so the one whose line this is keeps a word of its own there (TheGrovesKing: Undersea Groves and Brine King)
      const seen = several ? ws.findIndex((w, i) => i !== at && mineIs.tokens.some(t => t.w.length > 2 && single(lettersOnly(w).toLowerCase()) === single(t.w.toLowerCase()))) : -1; if (several && seen < 0) return null;
      const side = (from, to) => [[from, Math.min(to, Math.max(from, seen)), q], ...(seen >= from && seen < to ? [[seen, seen + 1, mineIs], [seen + 1, to, q]] : [[Math.min(to, Math.max(from, seen)), to, q]])].filter(p => p[1] > p[0]).map(p => ({ word: camelsOf(ws.slice(p[0], p[1])), source: ref(p[2]) }));
      return { r: { name, ...told, template: "told-said", pattern: null, parts: [...side(0, at), { word: x.w, source: ref(x.src) }, ...side(at + 1, ws.length)], variants: variants(name, splitCamel(name), { id: "quote" }) } };
    }
