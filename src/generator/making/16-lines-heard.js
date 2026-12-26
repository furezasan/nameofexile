    /* ---------- Whole lines ----------
       Everything people say and every item's text, as long as it is: js/lines1.game.js and js/lines2.game.js. What is said by a pick, or about it, is cut
       into phrases when the pick is rolled, some at a time, and from then on they are lines like any other: to be taken apart and remade */
    const wholeBy = new Map(), wholeAll = { 1: [], 2: [] }, heardOf = new Map(), phraseMade = new Map(), LINES_A_ROLL = 25, PHRASES_KEPT = 8000;
    const JOINS = /\s+(?=(?:and|but|or|because|when|while|if|until|unless|though|although|that|which|who|where|whether|than|then|so|as|before|after)\s)/i, JOIN = /^(?:and|but|or|because|when|while|if|until|unless|though|although|that|which|who|where|whether|than|then|so|as(?: (?:long|soon|far|much|if|though))?(?: as)?)\s+/i;
    const PHRASE_FROM = /^(?:in|on|with|without|from|into|through|beneath|against|under|for|my|your|his|her|their|our|the|a|an|no|every|to)$/i;
    const PHRASE_HANGS = /(?:^|\s)(?:the|a|an|and|or|but|of|to|in|on|at|for|from|by|with|is|are|was|were|be|been|am|his|her|their|my|your|our|its|that|which|who|as|if|than|when|while|not|no|so|then|into|upon|has|have|had|will|would|could|can|may|might|must|shall|should|i|he|she|we|they|you|it|this|these|those|did|do|does|where|what|how|very|such|every|each|through|before|after|until|like|only|never|still|even|more|most|just|too|some|any|don't|won't|can't|isn't|i'm|you're|we're|they're|it's|i've|you've|i'll|you'll|let|make|get|got|because|about|out|one)$/i;
    const PHRASE_HANGING = /^(?:of|than|that|which|whom|whose|as|is|are|was|were|and|or|nor|has|have|had|been|be|did|it'?s|either|rather|so|yet|then|if|would|could|should|to|it|this|also|too|though|about|out|up|by|at|not|there|there's|even|but|many|any|some|her to|his to|in (?:the future|this strange|general|fact|time|case|order)|find many|i don't want|from people|he|she|they|them|him|do|does)\b/i;
    function addLines(game, text) {
      for (const block of String(text || "").split("\n\n")) {
        const lines = block.split("\n"), who = lines.shift().split("|"), at = lines.map(l => l.indexOf("\t")), said = lines.map((l, i) => l.slice(at[i] + 1)), row = { game: String(game), who, said, cuts: lines.map((l, i) => l.slice(0, Math.max(0, at[i]))) };
        if (!said.length) continue;
        if (!/^Text /.test(who[0])) wholeAll[game].push(row);      // what a gem or passive does is for that one alone
        for (const w of who) keepIn(wholeBy, game + "|" + w.toLowerCase(), row);
      }
      heardOf.clear();
    }
    const lettersIn = s => s.replace(/[^A-Za-z]/g, "").length;
    // A sentence, a clause, and where that is still long, what it says after "and" or "because" and how it ends
    function phrasesOf(text) {
      const out = new Set(), keep = p => { const s = p.replace(/^[\s,.;:!?'"-]+|[\s,.;:"!?-]+$/g, "").replace(/^(?:and|but|for|yet|even|well|so) (?=\S+ \S+ )/i, "").replace(/\s+/g, " "), n = lettersIn(s); if (n >= 8 && n <= MAX_LEN && / \S+ |^\S{4,} \S{4,}$/.test(s) && !/[^A-Za-z' ]/.test(s) && !PHRASE_HANGS.test(s) && !PHRASE_HANGING.test(s)) out.add(s); return n; };
      for (const s of text.replace(/[\u2018\u2019]/g, "'").replace(/([.!?])["\u201d]?\s+/g, "$1\n").split(/\n|\.\.\.|[\u2026\u201c\u201d"()\[\]]/)) for (const c of keep(s) > MAX_LEN ? s.split(/[,;:]\s+|\s+[-\u2013\u2014]\s+|[\u2013\u2014]/) : []) for (const j of keep(c) > MAX_LEN ? c.split(JOINS) : []) {
        const p = j.replace(JOIN, "");
        if (keep(p) <= MAX_LEN) continue;
        const ws = p.split(" ");
        for (let i = 1; i < ws.length - 1; i++) if (PHRASE_FROM.test(ws[i]) && !PHRASE_FROM.test(ws[i - 1])) { const tail = ws.slice(i).join(" "); if (lettersIn(tail) <= MAX_LEN) { keep(tail); break; } }
        for (let i = ws.length - 1; i > 2; i--) if (PHRASE_FROM.test(ws[i])) { const head = ws.slice(0, i).join(" "); if (lettersIn(head) <= MAX_LEN) { keep(head); break; } }
      }
      return [...out];
    }
    let nextPhrase = 0;
    const wholeKnown = new Map();      // the lines the lists have already
    function phraseEntry(name, game, desc, who) {
      if (!wholeKnown.size) for (const e of entries) if (e.cat === "quote") wholeKnown.set(e.name.toLowerCase(), e);
      const k = name.toLowerCase(), had = wholeKnown.get(k);
      if (had) return had;
      if (blocked(name)) return null;
      if (!nextPhrase) nextPhrase = Math.max(...byId.keys()) + 100000;
      const cls = who.map(w => w.toLowerCase()).filter(w => VOICED.has(w)), e = makeEntry(nextPhrase++, game, name, "quote", cls, false, null, [], desc);
      byId.set(e.id, e); wholeKnown.set(k, e); phraseMade.set(e.id, e);
      return e;
    }
    const VOICED = new Set(entries.filter(e => e.cat === "class").map(e => e.name.toLowerCase()));
    const saidIn = row => row.who.map(w => (/^From /.test(w) ? w : w.replace(/^Text /, "From ") !== w ? w.replace(/^Text /, "From ") : w + " line")).slice(0, 3).join(", ");
    function hearLines(rows, about) {      // rows: [line, who said it]
      slotsOf(gameNow);
      for (const [text, row, cuts] of rows) for (const p of new Set([...phrasesOf(text), ...cutsIn(text, cuts).map(x => x.text)])) {
        if (phraseMade.size >= PHRASES_KEPT) return;
        const fresh = !wholeKnown.has(p.toLowerCase()), q = phraseEntry(p, row.game, saidIn(row), row.who);
        if (!q) continue;
        const s = fresh ? slotLine(q) : slotOf && slotOf.get(q.id) || null;
        if (s && about) keepIn(lineSlots.by, "about " + about.id, s);
        if (!fresh || !(s || cutLine(q).length)) continue;
        for (const w of row.who) if (/^From /.test(w)) tieTo(flavourOf, w.slice(5), q); else keepIn(bySpeaker, w, q);
      }
    }
    /* Which lines have a word in them, so nobody has to read twenty thousand of them for every pick. word -> where the line is, in order. SirusX counts for Sirus too */
    const wordsAt = {};
    function linesOf(game) {
      const all = wholeAll[game];
      if (!wordsAt[game] || wordsAt[game].rows !== all.length) {
        const at = new Map(), lines = [], put = (w, i) => { const l = at.get(w); if (!l) at.set(w, [i]); else if (l[l.length - 1] !== i) l.push(i); };
        for (const r of all) for (let k = 0; k < r.said.length; k++) {
          const i = lines.push([r, k]) - 1;
          for (const w of r.said[k].match(/[A-Za-z]+/g) || []) { put(w.toLowerCase(), i); for (let j = 1; j < w.length; j++) if (w.charCodeAt(j) < 97) put(w.slice(0, j).toLowerCase(), i); }
        }
        wordsAt[game] = { rows: all.length, at, lines };
      }
      return wordsAt[game];
    }
    function linesHaving(words, game) {
      const { at, lines } = linesOf(game), l = words.length === 1 ? at.get(words[0]) || [] : [...new Set(words.flatMap(w => at.get(w) || []))].sort((a, b) => a - b);
      return l.map(i => lines[i]);
    }
    // All that somebody says, and what others say of them
    function heardFor(e, game) {
      const key = game + "|" + e.id;
      if (!heardOf.has(key)) {
        const short = e.name.split(", ")[0], bare = short.replace(/^The /, ""), names = [...new Set([e.name, short, bare, ...(/^(?:boss|god)$/.test(e.cat) && THEMES.NAMES.has(bare.split(" ")[0]) ? [bare.split(" ")[0]] : []), "From " + e.name].map(n => game + "|" + n.toLowerCase()))], own = new Set(names.flatMap(n => wholeBy.get(n) || [])), left = [];
        for (const r of own) r.said.forEach((l, i) => left.push([l, r, r.cuts[i]]));
        const about = [], call = e.cat === "class" || bare.length < 4 ? null : bare;
        const first = call && /^[A-Za-z]+/.exec(call);
        if (call) for (const [r, k] of first ? linesHaving([first[0].toLowerCase()], game) : linesOf(game).lines) if (!own.has(r)) { const l = r.said[k], i = l.indexOf(call); if (i >= 0 && !/[A-Za-z]/.test(l[i - 1] || " ") && !/[a-z]/.test(l[i + call.length] || " ")) about.push([l, r, r.cuts[k]]); }
        heardOf.set(key, { own: shuffled(left), about: shuffled(about), all: [left.filter(x => x[2]), about.filter(x => x[2])] });
      }
      return heardOf.get(key);
    }
    // Whose lines a pick brings: its own, its item text, and what others say of it. Read a few at a time, so no roll has to wait
    function listen(opts, game) {
      if (!wholeAll[game].length) return;
      const picks = (opts.chips || []).map(id => byId.get(id)).filter(e => e && !["own", "quote", "meta", "build"].includes(e.cat)), who = [...picks];
      if (opts.cls && opts.cls !== "any") who.push(...entries.filter(e => e.cat === "class" && e.name.toLowerCase() === (opts.asc || opts.cls).toLowerCase()).slice(0, 1), ...(opts.asc ? entries.filter(e => e.cat === "class" && e.name.toLowerCase() === opts.cls.toLowerCase()).slice(0, 1) : []));
      for (const e of who) {
        const h = heardFor(e, game);
        if (h.own.length) hearLines(h.own.splice(0, LINES_A_ROLL));
        if (h.about.length) hearLines(h.about.splice(0, 10), e);
      }
      if (!who.length) { const r = pick(wholeAll[game]), i = Math.floor(dice() * r.said.length); hearLines(r.said.slice(i, i + 6).map((l, k) => [l, r, r.cuts[i + k]])); }
    }
    // A long line someone looks for: the phrases of it that can be picked
    function findLines(q, game, most) {
      const out = [], bare = s => s.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z' ]/g, "").replace(/\s+/g, " ").trim(), want = bare(q);
      if (want.length < 6) return out;
      for (const g of game === "any" ? ["1", "2"] : [game]) for (const r of wholeAll[g]) for (const l of r.said) if (out.length < most && bare(l).includes(want)) {
        const ps = phrasesOf(l), hit = ps.filter(p => bare(p).includes(want) || want.includes(bare(p)));
        for (const p of (hit.length ? hit : ps.slice(0, 2))) { const e = phraseEntry(p, g, saidIn(r), r.who); if (e && !out.includes(e)) { slotsOf(gameNow); if (phraseMade.has(e.id) && !(slotOf && slotOf.has(e.id))) slotLine(e); out.push(e); } }
      }
      return out.slice(0, most);
    }
    // One picked earlier, by its words: the page keeps picks by name
    const lineNamed = name => (/^[A-Za-z][A-Za-z' ]+$/.test(name) && lettersIn(name) <= MAX_LEN ? phraseEntry(name, "b", "", []) : null);
