    /* ---------- What they say, as it is ----------
       The game's writers have a way with words, so a phrase of theirs is a name already: TeachThemHowToFish, HeSeemsSoGentle. More often one word of it makes room for the
       pick, UnforgivingPier, as the phrase itself may well be taken. Where every phrase begins and ends is worked out beforehand by tools/cut-phrases.mjs */
    const CUT_SIGNS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", CUT_SORTS = ["sentence", "clause", "part", "act", "look", "of", "where", "both"], SAID_WHOLE = 0.4;
    const saidLately = [], DET_SAID = /^(?:the|a|an|my|your|his|her|their|our|its|this|that|no|every)$/i;
    const cutAt = (line, cuts, k) => { const n = CUT_SIGNS.indexOf(cuts[k * 3 + 2]), from = CUT_SIGNS.indexOf(cuts[k * 3]) * 62 + CUT_SIGNS.indexOf(cuts[k * 3 + 1]), ws = line.split(" ").slice(from, from + n % 5 + 2).map(w => w.replace(/[\u2018\u2019]/g, "'").replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, "")).filter(Boolean); return { ws, text: ws.join(" "), sort: CUT_SORTS[Math.floor(n / 5)] }; };
    const cutsIn = (line, cuts) => Array.from({ length: Math.floor((cuts || "").length / 3) }, (_, k) => cutAt(line, cuts, k));
    const richIn = l => l.reduce((n, x) => n + x[2].length / 3, 0);
    function phrasesFor(e, game) {      // [their own, about them], with how many phrases there are
      const h = heardFor(e, game); if (!h.rich) h.rich = h.all.map(richIn);
      return h;
    }
    const saidRich = c => { const e = c.picks ? c.e : null; if (c.picks && (!e || ["own", "quote", "meta", "build", "expansion", "mtx"].includes(e.cat)) || !wholeAll[c.game].length) return 0; if (!e) return 1; const [a, b] = phrasesFor(e, c.game).rich; return Math.min(1, (a + b) / 15); };
    function saidTale(c) {
      const e = c.e || (!c.picks && curClass && Math.random() < 0.6 ? entries.find(x => x.cat === "class" && x.name.toLowerCase() === (curAsc || curClass).toLowerCase()) : null);
      let from;
      if (e) { const h = phrasesFor(e, c.game), [a, b] = h.rich; if (!(a + b)) return null; from = h.all[a && (!b || Math.random() < 0.6) ? 0 : 1]; }
      else { const r = pick(wholeAll[c.game]); from = r.said.map((l, i) => [l, r, r.cuts[i]]).filter(x => x[2]); }
      if (!from.length) return null;
      const [line, row, cuts] = pickWeighted(from, x => x[2].length), cut = cutAt(line, cuts, Math.floor(Math.random() * cuts.length / 3));
      if (cut.ws.length < 2) return null;
      const camels = ws => ws.map(w => cap(lettersOnly(w))).join(""), whole = camels(cut.ws);
      if (whole.length > MAX_LEN || whole.length < 7 || c.tone === "epic" && (SALTY.test(whole) || SLANG.test(whole))) return null;
      const q = phraseEntry(cut.text, row.game, saidIn(row), row.who); if (!q) return null;
      const ref = x => ({ id: (x.real || x).id, name: x.name, cat: x.cat });
      if (!c.e || Math.random() < SAID_WHOLE) {
        if (saidLately.includes(whole) || c.e && c.e.full.replace(/^The/, "") === whole.replace(/^The/, "") || c.recent.has(whole.toLowerCase())) return null;
        saidLately.push(whole); if (saidLately.length > 150) saidLately.shift();
        return { name: whole, template: "told-line", pattern: null, parts: [{ word: whole, source: ref(q) }], variants: variants(whole, splitCamel(whole), { id: "quote" }), ...(c.e ? { tells: c.e.id } : e ? { voice: curAsc || curClass } : {}) };
      }
      // one word makes room for the pick, or for something of the pick's
      const own = mixNoun(e), t = tieWords(e, c.game), g = t.n.length ? pickWeighted(t.n, x => x.weight) : null, tied = g && { w: pick(g.l), src: g.src }, mine = own && okWord(own.w) ? { w: own.w, name: !!own.name || THEMES.NAMES.has(own.w), src: e } : null, ws = cut.ws.slice(), last = ws.length - 1;
      const loose = x => x.name || UNCOUNTED.test(x.w) || isPlural(x.w);
      let at = -1, x = null;
      if (["look", "of", "where", "both"].includes(cut.sort)) {
        x = tied && (!mine || Math.random() < 0.6) ? tied : mine; if (!x) return null;
        at = cut.sort === "both" && Math.random() < 0.5 ? 0 : cut.sort === "of" && !x.name && Math.random() < 0.3 ? 0 : last;
        const det = at && DET_SAID.test(ws[at - 1]) ? ws[at - 1].toLowerCase() : "", many = isPlural(ws[at]);
        if (x.name) { if (cut.sort === "where" && !/^(?:without|beyond|against|before|beneath|behind|from|with|for|above)$/i.test(ws[0]) || /'s$/.test(ws[at - 1] || "")) return null; if (cut.sort === "look" && DET_SAID.test(ws[0]) || !at) return null; if (det) { ws.splice(at - 1, 1); at--; } else if (at && /^(?:of|with|without|from|in|into|beneath|beyond|against|before|by|for|through|among|behind|above|upon|and|or)$/i.test(ws[at - 1]) === false && cut.sort !== "look") return null; }
        else if (cut.sort !== "both" && isPlural(x.w) !== many && !(det === "the" || det === "my" || det === "your" || cut.sort === "look" && !DET_SAID.test(ws[0]))) return null;
        else if (!det && cut.sort !== "look" && cut.sort !== "both" && at && !DET_SAID.test(ws[at - 2] || "") && !loose(x)) return null;
        if (/^an?$/.test(det)) ws[at - 1] = vowelSound(x.w) ? "An" : "A";
        if (at === 1 && /^an?$/i.test(ws[0]) || sameSaid(ws[at], x.w)) return null;
      } else if (last > 0 && /^(?:me|him|them|us|her|it)$/i.test(ws[last]) && mine && !/^(?:is|was|be|are)$/i.test(ws[last - 1])) { x = mine; at = last; if (!x.name) x = { ...x, w: "The" + x.w }; }
      else return null;
      const keepW = ws.slice(); keepW[at] = x.w; const a = camels(keepW.slice(0, at)), b = camels(keepW.slice(at + 1)), name = a + x.w + b;
      if (name.length > MAX_LEN || c.recent.has(name.toLowerCase()) || blocked(name) || (a + b).toLowerCase().includes(x.w.replace(/^The/, "").toLowerCase()) || !valid(name, [{ w: x.w, pos: "n", src: x.src }, { w: (a || b) + "line", pos: "n", src: q }], {})) return null;
      return { name, tells: c.e.id, template: "told-said", pattern: null, parts: [...(a ? [{ word: a, source: ref(q) }] : []), { word: x.w, source: ref(x.src) }, ...(b ? [{ word: b, source: ref(q) }] : [])], variants: variants(name, splitCamel(name), { id: "quote" }) };
    }
