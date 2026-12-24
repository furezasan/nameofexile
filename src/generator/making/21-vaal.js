    // Each takes the words and gives back [new words, what to say about it], or nothing when it has nothing good to do
    const VAAL_DO = {
      swap(w, game) {
        const at = w.map((_, j) => j).filter(j => vaalKind(w, j));
        if (!at.length) return null;
        const j = pick(at), k = vaalKind(w, j), own = owns(w, j), nw = randomOf(k, game), s = k !== "a" && (own || isPlural(w[j]));
        const x = !s ? nw : own ? (/s$/.test(nw) ? null : nw + "s") : plural(nw);
        return x && x !== w[j] ? [w.map((y, i) => (i === j ? x : y)), w[j] + " became " + x] : null;
      },
      add(w, game) {
        if (Math.random() < 0.5) { const nw = randomOf("a", game); return [describe(w, [nw]), "gained " + nw]; }
        const nw = randomOf(Math.random() < 0.5 ? "p" : "n", game), p = vaalKind([nw], 0) === "p";
        return [trail(w, p ? ["Of", nw] : Math.random() < 0.6 ? ["Of", "The", nw] : ["And", nw], c => plainName(c) && !c.includes("Of") && /[np]/.test(vaalKind(c, c.length - 1) || "")), "gained " + nw];
      },
      // The two sides of the name change places: BoneCrusher -> CrusherOfBones
      reverse(w) {
        const p = w.findIndex(x => /^(Of|Than|And|Before|After|Over|Under|Without|Or|Beyond)$/.test(x));
        if (p > 0 && w.every((x, j) => j === p || vaalKind(w, j) || x === "The")) {
          const cut = s => s.filter(x => x !== "The"), a = cut(w.slice(0, p)), b = cut(w.slice(p + 1));
          const end = a[a.length - 1], one = a.length === 1 && vaalKind(a, 0) === "n" && !isPlural(end) && !UNCOUNTED.test(end) && !OF_HELD.has(end.toLowerCase());
          return a.length && b.length ? [[...b, w[p], ...(w.includes("The") || one ? ["The"] : []), ...a], "reversed"] : null;
        }
        const x = bare(w);
        if (x.length !== 2 || /(y|ship)$/.test(x[0]) || !vaalKind(x, 0) || !/[np]/.test(vaalKind(x, 1) || "")) return null;
        const k = vaalKind(x, 0);
        return [k === "a" ? [x[1], "The", x[0]] : [x[1], "Of", ...(owns(x, 0) && k === "n" ? ["The"] : []), owns(x, 0) || k === "p" || UNCOUNTED.test(x[0]) || OF_HELD.has(x[0].toLowerCase()) ? vaalBase(x[0]) : plural(x[0])], "reversed"];
      },
      // Two things out of the name, put to each other a new way
      shuffle(w) {
        const at = things(w);
        if (at.length < 2) return null;
        const [a, b] = at.sort(() => Math.random() - 0.5).map(j => vaalBase(w[j]));
        const fits = BETWEEN.map(f => f.replace("{a}", a).replace("{b}", b)).filter(s => s.length <= MAX_LEN);
        return a !== b && fits.length ? [bitsOf(pick(fits)), "scrambled"] : null;
      },
      remove(w) {
        const all = stretches(w, MAX_LEN).filter(s => s.length < w.length && s.filter((_, j) => vaalKind(s, j) || NUMBER.test(s[j])).length > 1);
        w.forEach((_, j) => { if (vaalKind(w, j) === "a" && vaalKind(w, j + 1) && w.length > 2) all.push(w.filter((_, i) => i !== j)); });
        if (!all.length) return null;
        const s = pick(all), left = s.slice(), gone = w.filter(x => { const i = left.indexOf(x); if (i >= 0) { left.splice(i, 1); return false; } return true; });
        return [s, "lost " + gone.join(", ")];
      },
      // one pool: every touched form and every disaster word is equally likely
      vaal(w) {
        const roll = Math.floor(Math.random() * (VAAL_WORDS.length + VAAL_DISASTERS.length)), lore = VAAL_WORDS[roll], v = lore ? lore[0] : VAAL_DISASTERS[roll - VAAL_WORDS.length];
        return w.join("").includes(v) ? null : [touch(w, v), lore ? "touched by " + lore[1] : splitCamel(v).join(" ").toLowerCase()];
      },
      count: countIn,
      // Backwards only when that makes a word you can say: Kitava -> Avatik. Otherwise something looks out of the mirror
      mirror(w) {
        const at = things(w).filter(j => vaalKind(w, j) === "p" && w[j].length >= 4 && w[j].length <= 8 && !owns(w, j)).map(j => [j, cap(w[j].split("").reverse().join(""))])
          .filter(([j, m]) => m !== w[j] && sayable(m) && !/^[A-Z][a-z]*(?:eht|gn|dn|ht)$/.test(m));
        if (at.length && Math.random() < 0.7) { const [j, m] = pick(at); return [w.map((x, i) => (i === j ? m : x)), w[j] + " turned " + m]; }
        const f = pick(["Mirrored", "InTheMirror", "MirrorOf"]);
        if (w.some(x => /^Mirror/.test(x))) return null;
        return [f === "Mirrored" ? describe(w, [f]) : f === "MirrorOf" ? leadWith(w, bitsOf(f)) : trail(w, bitsOf(f), plainName), "seen in a mirror"];
      },
      // Everything but one word is gone: keeps repeated vaals from only ever growing.
      // One word alone is never a free name, so a disaster word joins what's left: GhostShattered, BrickedTotem
      purge(w) {
        const at = things(w).filter(j => !VAAL_DISASTERS.includes(w[j]));
        if (w.length < 2 || !at.length) return null;
        const keep = vaalBase(w[pick(at)]), v = pick(VAAL_DISASTERS);
        return [touch([keep], v), "all but " + keep + " destroyed", splitCamel(v).join(" ").toLowerCase()];
      },
      // Only the vowel you can still read past: Huntr, Reapr
      vowels(w) {
        const at = w.map((_, j) => j).filter(j => j === w.length - 1 && vaalKind(w, j) && w[j].length >= 5 && w[j].length <= 9 && /[^aeiou][eo]r$/.test(w[j]));
        if (!at.length) return null;
        const j = pick(at);
        return [w.map((x, i) => (i === j ? x.slice(0, -2) + "r" : x)), "a vowel gone"];
      },
      rare(w) {
        const at = things(w).filter(j => w[j].length <= 14);
        if (at.length) {
          const kept = vaalBase(w[pick(at)]), front = Math.random() < 0.6, other = pick((front ? RARE_LAST : RARE_FIRST).filter(x => x !== kept));
          return [front ? [kept, other] : [other, kept], "became a random rare", "kept " + kept];
        }
        const near = RARE_FIRST.filter(x => x[0] === w[0][0].toUpperCase());
        return [[pick(near.length ? near : RARE_FIRST), pick(RARE_LAST)], "became a random rare"];
      },
      implicit(w, game) {
        const [part, says, front, only] = pick(IMPLICITS.filter(x => !x[3] || x[3] === game)), bits = bitsOf(part);
        if (w.join("").includes(part)) return null;
        return [front ? describe(w, bits) : trail(w, /^Plus/.test(part) ? bits : ["With", ...bits], c => /^Plus/.test(part) || plainName(c)), (only ? "" : "implicit: ") + says];
      },
      level(w) {
        const up = Math.random() < 0.5, base = w.filter(x => !/^(Twenty|Nineteen|Overlevelled|Underlevelled)$/.test(x)), f = pick(up ? ["TwentyOne", "Overlevelled", "MaxLevel"] : ["Nineteen", "Underlevelled", "LevelOne"]), bits = bitsOf(f);
        return [/^(TwentyOne|Nineteen)$/.test(f) ? trail(base, bits, c => /[np]/.test(vaalKind(c, c.length - 1) || "")) : describe(base, bits), up ? "gem level 21" : f === "LevelOne" ? "gem level 1" : "gem level 19"];
      },
      splice(w) {
        const at = w.map((_, j) => j).filter(j => vaalKind(w, j) && vaalKind(w, j + 1) && w[j].length >= 4 && w[j + 1].length >= 4 && !owns(w, j)).sort(() => Math.random() - 0.5);
        for (const j of at) { const m = spliceWords(w[j], w[j + 1], w.length > 2); if (m) return [[...w.slice(0, j), m, ...w.slice(j + 2)], w[j] + " and " + w[j + 1] + " fused"]; }
        return null;
      },
      heads(w) {
        const at = w.map((_, j) => j).filter(j => vaalKind(w, j) && w[j].length <= 8), pairs = [];
        for (const a of at) for (const b of at) if (a < b) {
          const m = swapHeads(w[a], w[b]);
          if (m && m.every(sayable)) pairs.push([a, b, m, m.filter(x => realWords.has(x.toLowerCase())).length]);
        }
        const best = pairs.filter(p => p[3] && w[p[0]].length <= 7 && w[p[1]].length <= 7), from = best.length ? best : w.length === 2 ? pairs : [];
        if (!from.length) return null;
        const [a, b, m] = pick(from);
        return [w.map((x, j) => (j === a ? m[0] : j === b ? m[1] : x)), w[a] + " and " + w[b] + " swapped heads"];
      },
      opposite(w) {
        const at = w.map((_, j) => j).filter(j => OPPOSITES.has(w[j]) && !(w[j] === "My" || w[j] === "Your"));
        if (at.length) { const j = pick(at), o = OPPOSITES.get(w[j]); return [w.map((x, i) => (i === j ? o : x)), w[j] + " flipped to " + o]; }
        if (w.includes("Anti")) return [w.filter(x => x !== "Anti"), "Anti cancelled out"];
        const f = pick(["Anti", "Fake", "Former", "Reformed", "Honorary", "Retired"]);
        return [describe(w, [f]), "flipped to " + f];
      }
    };
    const VAAL_LETTERS = /^(vowels|mirror|splice|heads)$/;      // these change spelling: one is plenty, and never on top of another

    // One word of the name redrawn through the reference it came from: another word of the same entry,
    // a line by the same speaker, or a word from a closely related entry of the same kind.
    const byCat = new Map();
    yield;
    for (const e of entries) { if (!byCat.has(e.cat)) byCat.set(e.cat, []); byCat.get(e.cat).push(e); }
    function rerollWord(from, game, cls, asc) {
      const name = from.name, spots = [];
      for (const p of from.parts || []) {
        const e = p.source && byId.get(p.source.id);
        if (!e || e.cat === "own") continue;               // nothing to redraw your own word from
        const forms = [];
        if (e.cat === "quote" || p.word === e.full) forms.push([p.word, "whole"]);
        const toks = e.tokens.filter(t => t.w === p.word);
        for (const t of toks.length ? toks : e.tokens) forms.push([t.w, t.pos]);
        if (isTerm(e.cat)) for (const t of e.tokens) forms.push([metaSingular(t.w), "one"]);
        for (const [w, how] of forms) {
          let at = name.indexOf(w), low = false;
          if (at < 0) { at = name.length - w.length; low = at > 0 && name.endsWith(w.toLowerCase()); if (!low) continue; }   // fused: Frostreaper
          const after = name.slice(at + w.length);
          if (!/^(s?[A-Z]|s?$)/.test(after)) continue;
          spots.push({ e, w, how, at, low, after });
        }
      }
      if (!spots.length) return null;
      const { e, w, how, at, low, after } = pick(spots);
      const shape = x => (how === "whole" ? [x.full] : how === "one" ? x.tokens.filter(t => !t.silly).map(t => metaSingular(t.w))
        : x.tokens.filter(t => t.pos === how && !t.silly && !t.loose && !/^orb/i.test(t.w) && !(t.pos === "n" && HEAD_BAD.has(t.w.toLowerCase()))).map(t => t.w))
        .filter(n => n.toLowerCase() !== w.toLowerCase() && n.length >= 3 && name.length - w.length + n.length <= MAX_LEN &&
          !(/^s/.test(after) && /s$/i.test(n)) && !name.toLowerCase().includes(n.toLowerCase()));
      const own = how === "whole" ? [] : shape(e);
      let src = e, options = own;
      if (!own.length || Math.random() < 0.6) {
        const kindOf = x => x.tokens.length ? metaKinds.get(x.tokens[0].w) : null;
        let kin = byCat.get(e.cat).filter(x => x !== e && (x.game === "b" || x.game === game) &&
          (e.cat !== "class" || !cls || (x.classes.includes(cls) && !sister(x, asc))) && (!isTerm(e.cat) || kindOf(x) === kindOf(e)) &&
          (e.cat !== "quote" || x.desc === e.desc));
        const near = kin.filter(x => x.themes.some(t => e.themes.includes(t)));
        if (near.length >= 3) kin = near;
        for (let k = 0; k < 20 && kin.length; k++) {      // not every entry has a word that fits
          const x = pickWeighted(kin, x => (x.extra ? 0.35 : 1)), found = shape(x);
          if (found.length) { src = x; options = found; break; }
        }
      }
      if (!options.length) return null;
      const n = pick(options);
      const many = /^s/.test(after) && how !== "p";       // Goats -> Lynxes
      return { name: name.slice(0, at) + (low ? n.toLowerCase() : many ? plural(n) : n) + (many ? after.slice(1) : after),
        note: how === "whole" && e.cat === "quote" ? "another line by the same speaker" : w + " rerolled into " + n + (src === e || src.full === n ? "" : ", from " + src.name) };
    }

    // The reroll outcome. A clean name gets a word redrawn; a corrupted one has its last corruption done over, with other words.
    function rerollName(opts, game) {
      const from = opts.from;
      if (!from) return null;
      const finish = (name, notes, last) => ({ name, template: "vaal", corrupted: true, notes, parts: [], pattern: null, last,
        variants: variants(name, splitCamel(name), { id: "vaal" }) });
      const clean = !from.corrupted ? from : !from.last && from.ref;      // still clean underneath when a Vaal did nothing
      if (clean) {
        for (let k = 0; k < 12; k++) {
          const r = rerollWord(clean, game, opts.cls && opts.cls !== "any" ? opts.cls : null, opts.asc);
          if (r && r.name !== from.name && r.name !== opts.not && /^[A-Za-z]{3,23}$/.test(r.name) && !(RUDE.test(r.name) && !RUDE.test(from.name)) &&
            (k > 8 || reads2(splitCamel(r.name)) || !reads2(splitCamel(from.name))))
            return finish(r.name, [r.note], { from: clean, ops: ["reroll"] });
        }
        return null;
      }
      const last = from.last;
      if (!last) return null;
      const again = "last corruption rerolled";
      if (last.ops[0] === "reroll") {
        const r = rerollName({ ...opts, from: last.from, not: from.name }, game);
        return r && { ...r, notes: [again, ...r.notes] };
      }
      const letters = s => s.toLowerCase().split("").sort().join("");
      // Outcomes that bring a word in have to bring another one, not the same one at the other end
      const brings = last.ops.some(o => /^(swap|add|vaal|rare|implicit|level|purge|count)$/.test(o));
      for (let k = 0; k < 12; k++) {
        const r = vaalOnce(last.from.name, { ...opts, from: last.from, ops: last.ops });
        if (r && r.name !== from.name && (!brings || letters(r.name) !== letters(from.name))) return { ...r, notes: [again, ...r.notes] };
      }
      return null;
    }

    /* A second chance for a near perfect name: one related word turns into another close one from the same pick, SilverFeralBismuthPal -> SilverFeralTopazPal.
       Names, the player's own words and locked ones stay as they are. */
    const partsLeft = r => (r.parts && r.parts.length ? r.parts : r.kinParts || []).filter(p => p.source && pieceAt(r.name, p.word) >= 0);
    function swapKin(name, opts, game) {
      const from = opts.from, locks = (opts.locks || []).map(l => l.w), spots = [];
      if (!from) return null;
      for (const p of partsLeft({ ...from, name })) {
        const e = byId.get(p.source.id);
        if (!e || e.cat === "own" || locks.some(l => l.includes(p.word) || p.word.includes(l))) continue;
        const sets = p.kin ? [siblings(e, game).map(kinWord)] : e.cat === "class" ? (c => [c.a, c.n])(capsuleWords(e.name.toLowerCase(), game)) : stackOf(e, game).flatMap(x => x.halves || [x.n]).concat(groupsOf(e, game).filter(g => g.kind !== "kind").flatMap(g => [g.n, g.a, g.who, g.hues]));
        const near = sets.find(l => l.includes(p.word)), l = near && near.filter(w => w && okWord(w) && w !== p.word && !NOT_THING.test(w) && !STACK_LOOSE.test(w) && !name.includes(w) && isPlural(w) === isPlural(p.word) && isAdjective(w) === isAdjective(p.word));
        if (l && l.length) spots.push([p, l, e]);
      }
      if (!spots.length) return null;
      for (let k = 0; k < 20; k++) {
        const [p, l, e] = pick(spots), w = pick(l), at = pieceAt(name, p.word), after = name.slice(at + p.word.length), out = name.slice(0, at) + w + after;
        if ((/^s(?![a-z])/.test(after) && /s$/.test(w)) || out === opts.not || out.length > MAX_LEN || out.length < MIN_LEN || BAD_ARTICLE.test(out) || (RUDE.test(out) && !RUDE.test(name))) continue;
        let done = false;
        const parts = partsLeft({ ...from, name }).map(q => (!done && q.word === p.word ? (done = true, { ...q, word: w }) : q));
        return { name: out, template: "vaal", corrupted: true, notes: [p.word + " turned into " + w + ", also " + (p.kin ? "related to " : "from ") + e.name], parts: [], kinParts: parts, pattern: null, last: { from, ops: ["kin"] }, variants: variants(out, splitCamel(out), { id: "vaal" }) };
      }
      return null;
    }

    // opts.from: the result being corrupted, so a reroll knows its references and its last corruption
    // opts.locks: words it has to leave alone. Only locked ones: a word of the player's own is as fair game as any
    function vaal(name, opts) {
      const r = vaalKept(name, opts);
      if (r && !r.kinParts && opts && opts.from) r.kinParts = partsLeft({ ...opts.from, name: r.name });      // what still stands for something, for the next one
      return r;
    }
    function vaalKept(name, opts) {
      const locks = (opts && opts.locks) || [];
      if (!locks.length) return vaalOnce(name, opts);
      for (let k = 0; k < 80; k++) {
        const r = vaalOnce(name, opts);
        if (r && locks.every(l => pieceAt(r.name, l.w) >= 0)) return r;
      }
      return null;
    }
    /* A mule gets what its player would have typed anyway. Locked words are kept, and the mess goes around them. */
    const MULE_OPS = {
      mash: [3, () => keyMash(mashLength()), "face rolled on keyboard"],
      held: [2, s => pick([...(s.toLowerCase().replace(/[^a-z]/g, "") || "d")]).repeat(3 + Math.floor(Math.random() * 15)), "a key got stuck"],
      stutter: [2, s => { const i = Math.floor(Math.random() * s.length); return s.slice(0, i) + s[i] + s[i].toLowerCase().repeat(3 + Math.floor(Math.random() * 7)) + s.slice(i + 1); }, "a key got stuck halfway"],
      vowels: [2, s => { const t = s.replace(/[aeiou]/gi, ""); return t === s ? "" : t; }, "all vowels deleted"],
      twice: [2, s => s.repeat(2 + Math.floor(Math.random() * 3)), "duplicated"],
      row: [1.2, () => { const r = pick(KEY_ROWS); return pick([r, r.slice(0, 4).repeat(2 + Math.floor(Math.random() * 3)), [...r].reverse().join(""), r.slice(0, 6)]); }, "slid along the keys"],
      typos: [1.5, s => [...s].map(c => { const l = c.toLowerCase(), r = KEY_ROWS.find(r => r.includes(l)); if (!r || Math.random() > 0.35) return c; const n = r[r.indexOf(l) + (Math.random() < 0.5 ? -1 : 1)] || l; return c === l ? n : n.toUpperCase(); }).join(""), "typed in a hurry"],
      tail: [1.5, s => s + keyMash(4 + Math.floor(Math.random() * 7)), "fell asleep on the keyboard"]
    };
    const isMule = (name, opts) => !!opts.mule || /mule/i.test(name) || !!(opts.from && opts.from.last && opts.from.last.mule);
    function muleOnce(name, opts, only) {
      const from = opts.from || { name, parts: [] }, locks = (opts.locks || []).map(l => l.w).filter(w => name.includes(w)).sort((a, b) => b.length - a.length);
      const cut = locks.length ? name.split(new RegExp("(" + locks.join("|") + ")")).filter(Boolean) : [name], loose = cut.map((s, i) => i).filter(i => !locks.includes(cut[i]));
      if (!loose.length) return null;
      const ops = Object.keys(MULE_OPS).filter(o => (only ? o === only : !(opts.skip || []).includes("mule:" + o)));
      for (let k = 0; k < 60 && ops.length; k++) {
        const op = pickWeighted(ops, o => MULE_OPS[o][0]), i = pick(loose), room = MAX_LEN - (name.length - cut[i].length);
        let s = MULE_OPS[op][1](cut[i]);
        if (op === "twice") while (s.length > room && s.length > cut[i].length * 2) s = s.slice(0, -cut[i].length);
        if (op === "twice" && s.length > room) continue;
        s = s.slice(0, room);
        const x = cut.map((c, j) => (j === i ? s : c)).join(""), out = x[0] ? x[0].toUpperCase() + x.slice(1) : "";
        if (out === name || out === opts.not || out.length < MIN_LEN || !/^[A-Za-z]+$/.test(out) || (RUDE.test(out) && !RUDE.test(name))) continue;
        const more = [];
        for (let j = 0; j < 4; j++) { const m = keyMash(mashLength()); if (!RUDE.test(m)) more.push(m[0].toUpperCase() + m.slice(1)); }
        return { name: out, template: "vaal", corrupted: true, notes: [MULE_OPS[op][2]], parts: [], pattern: null, last: { from, ops: ["mule:" + op], mule: true }, variants: more };
      }
      return null;
    }
    function vaalOnce(name, opts) {
      opts = opts || {};
      if (opts.ops && /^mule:/.test(opts.ops[0])) return muleOnce(name, opts, opts.ops[0].slice(5));
      if (!opts.ops && !opts.only && isMule(name, opts) && Math.random() < 0.8) { const r = muleOnce(name, opts); if (r) return r; }
      const from = opts.from || { name, parts: [] };
      const game = opts.game || "1";
      gameNow = game;
      const skip = opts.skip || [], fresh = VAAL_OPS.filter(([op]) => !skip.includes(op));      // outcomes the player has only just had
      const words = vaalWords(name), wasFine = reads2(words);
      for (let attempt = 0; attempt < 60; attempt++) {
        let w = words, fused = false;                 // an invented word can stand alone
        const notes = [], did = [];                   // the outcomes that took effect, for a later reroll
        const count = opts.ops ? opts.ops.length : opts.only ? 1 : Math.random() < 0.15 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const [op] = opts.ops ? [opts.ops[k]] : opts.only ? [opts.only] : pickWeighted(fresh, ([, wt]) => wt);
          if (op === "reroll") {
            const r = k ? null : rerollName(opts, game);
            if (r) return r;
            continue;
          }
          if (op === "kin") {
            const r = k ? null : swapKin(name, opts, game);
            if (r) return r;
            continue;
          }
          if (op === "nothing") {
            if (k) continue;
            return { name, template: "vaal", corrupted: true, notes: ["nothing happened"], parts: [], pattern: null, last: from.last, ref: from.corrupted ? from.ref : from, variants: variants(name, words, { id: "vaal" }) };
          }
          if (did.includes(op) || (did.length && (VAAL_LETTERS.test(op) || VAAL_LETTERS.test(did[0])))) continue;
          // a few goes, so an outcome that is fussy about its words still comes up about as often as the rest
          for (let go = 0; go < 12; go++) {
            const r = VAAL_DO[op](w, game);
            if (!r || !r[0]) continue;
            // A before a consonant, An before a vowel, whatever moved in next to it
            const x = r[0].map((y, j) => (/^An?$/.test(y) && r[0][j + 1] ? (vowelSound(r[0][j + 1]) ? "An" : "A") : y)), out = x.join("");
            if (out === w.join("") || out.length > MAX_LEN || out.length < MIN_LEN || (wasFine && !reads2(x))) continue;
            w = x; notes.push(...r.slice(1)); did.push(op); fused = fused || op === "splice";
            break;
          }
        }
        if (opts.ops && did.length < opts.ops.length) continue;       // a redo has to do all of it again
        const out = w.map(x => x[0].toUpperCase() + x.slice(1)).join("");
        if (words.length > 1 && w.length < 2 && !fused) continue;     // no outcome boils a name down to one real word
        if (RUDE.test(out) && !RUDE.test(name)) continue;
        if (!notes.length || out === name || !/^[A-Za-z]+$/.test(out) || out.length < MIN_LEN || out.length > MAX_LEN) continue;
        return { name: out, template: "vaal", corrupted: true, notes, parts: [], pattern: null, last: { from, ops: did }, variants: variants(out, w, { id: "vaal" }) };
      }
      return opts.ops || opts.only ? null : skip.length ? vaalOnce(name, { ...opts, skip: skip.slice(2) }) : vaalOnce(name, { ...opts, only: "rare" });      // a click always does something
    }

    // A result for a name that came from somewhere else (a shared link)
    function fromName(name, corrupted) {
      const words = name.match(/[A-Z][a-z]*|[a-z]+/g) || [name];
      return { name, template: "shared", corrupted: !!corrupted, notes: [], parts: [], pattern: null, variants: variants(name, words, { id: "vaal" }) };
    }

