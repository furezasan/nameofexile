    /* Every word with the same first letter: FieryFuryFang, KaomsKeenKnife. Each pick has a word in it and so does the class; the game's own item
       prefixes fill in the looks. */
    const LETTERS = [["an", 1.2], ["on", 0.6], ["aw", 0.7], ["aan", 1.6], ["oan", 2.5], ["anw", 1.6], ["odn", 1.6], ["wdn", 0.8], ["ow", 0.4], ["oaw", 1], ["odan", 1.4], ["oaan", 1], ["oanw", 1], ["ao", 0.8]];
    const LOOK_DULL = /^(?:Lettered|Layered|Careful|Focus(?:ed|ing)|Training|Measured|Condensed|Prepared|Slow(?:ed|ing)?|Skillful|Stall(?:ed|ing)|Shielding|Sustained|Slicing|Delaying|Deployed|Doled|Taxing|Fletching|Engaging|Expanding|Static|Affecting|Vitiating|Rationed|Startled|Studded|Impeding|Practi[cs]ed|Buffered|Mental|Enhanced|Healthy|Complex|Arming|Triggered|Boltin?g?|Stirring|Snapping|Spurring|Terrified|Cultured|Petaled|Floral|Encased|Enveloped|Arcing|Phased|Abating|Alarmed|Smiting)$/;
    const letterLooks = {};      // letter: [{ w, src }]
    function looksBy(game) {
      if (letterLooks[game]) return letterLooks[game];
      const out = letterLooks[game] = {}, had = new Set();
      for (const e of entries) if (e.cat === "prefix" && (e.game === "b" || e.game === game) && okWord(e.name) && e.name.length < 10 && !had.has(e.name) && !HUE.test(e.name) && !STATS.test(e.name) && !LOOK_DULL.test(e.name) && isAdjective(e.name)) { had.add(e.name); (out[e.name[0]] = out[e.name[0]] || []).push({ w: e.name, src: e }); }
      return out;
    }
    function letterTale(c) {
      let l = (c.picks || []).slice(0, 3);
      if (l.length && !PLAIN(l) || l.some(e => e.cat === "own")) return null;
      if (!l.length && !curClass) l = [anyThing(c.game)];
      const all = l.map(e => knitParts(e, c)), looks = looksBy(c.game);
      if (curClass) all.push(knitClass(c));
      l.forEach((e, i) => { if (MIX_KEEP.has(e.cat)) all[i].n = [...new Set(mixWords(e, c.game).n)].filter(w => okWord(w) && !mixBad(w) && !THEMES.NAMES.has(w)).map(w => ({ w })); });      // KitavasKnife: a god has things too
      const looksRight = w => isAdjective(w) || /(?:ed|en|ing|nt)$/.test(w);
      const has = all.map(p => { const by = {}; for (const k of "oandw") for (const x of p[k]) if (k !== "a" || looksRight(x.w)) ((by[x.w[0]] = by[x.w[0]] || {})[k] = by[x.w[0]][k] || []).push(x); return by; });
      const letters = Object.keys(has[0]).filter(k => has.every(h => h[k]));
      if (!letters.length) return null;
      let best = null, top = -99, good = 0;
      for (let i = 0; i < 80 && good < 8; i++) {
        const k = pick(letters), [slots] = pickWeighted(LETTERS.filter(f => f[0].length >= Math.max(2, all.length)), f => f[1]), x = [];
        for (const j of shuffled(all.map((p, j) => j))) { const at = shuffled([...slots].map((t, n) => n)).find(n => !x[n] && has[j][k][slots[n]]); if (at === undefined) break; const p = pick(has[j][k][slots[at]]); x[at] = { ...p, src: all[j].src(p.w) }; }
        if (x.filter(Boolean).length < all.length) continue;
        let filled = 0;
        for (let n = 0; n < slots.length; n++) if (!x[n]) {
          const j = Math.floor(Math.random() * all.length), mine = has[j][k][slots[n]], p = slots[n] === "a" && looks[k] && !filled && (!mine || Math.random() < 0.6) ? (filled++, shuffled(looks[k]).slice(0, 5).map(q => [fitTogether([q.w, ...x.filter(Boolean).map(y => y.w)]) + (MOODY.has(q.w.toLowerCase()) ? 0.6 : 0), q]).sort((a, b) => b[0] - a[0])[0][1]) : mine ? pick(mine) : null;
          if (!p || p.src && filled && Math.random() < 0.8 && !MOODY.has(p.w.toLowerCase()) && !fitTogether([p.w, ...x.filter(Boolean).map(y => y.w)])) break;
          x[n] = { ...p, src: p.src || all[j].src(p.w) };
        }
        if (x.filter(Boolean).length < slots.length || x.some(p => !p.src)) continue;
        const ws = x.map(p => p.w);
        if (ws.some((a, n) => ws.some((b, m) => n !== m && (a.slice(0, 4) === b.slice(0, 4) || sameSaid(a, b)))) || x.some((p, n) => slots[n] === "n" && n < slots.length - 1 && isPlural(p.w))) continue;
        const name = x.map((p, n) => (slots[n] === "o" && n < slots.length - 1 && slots[1] !== "d" ? ownerForm(p.w) : p.w)).join("");
        const r = mixName("letter", name, x.map(p => [p.w, p.src]), c.recent, true);
        if (!r) continue;
        good++;
        const score = 0.9 * fitTogether(ws) + x.filter(p => p.named || p.name).length * 0.6 + 0.3 * x.filter(p => MOODY.has(p.w.toLowerCase())).length - 0.9 * x.filter(p => HUE.test(p.w)).length - x.filter(p => CLUMSY.test(p.w)).length - Math.max(0, name.length - 19) * 0.2 + Math.random() * 1.4;
        if (score > top) { top = score; best = r; }
      }
      return best;
    }
    /* Names made for the ear: echoes (KingOfKings, WildfireFirebrand), mirrors (BloodForIceForBlood), overlaps (EmBerserker), one vowel all through
       (BoneThrone), three short beats (BurnBreakBleed), initials that spell it (RagingFlame for RF) and countdowns (ThreeTwoOneReroll).
       Echoes and mirrors are the only names outside Vaal that say a word twice. */
    const SOUNDS = new Map(("bone throne stone cold gold smoke oath ghost soul toll rogue coal crow foe woe hope rose bolt old|flame blade grave shade rage pain chain bane fate hate plague rain wraith blaze brave pale slave maim snake drake gate faith ace mace cage maze haze grace slain ray|deep sleep beast feast greed steel reap queen seer fiend leech creed sheath beam weep leaf seal|" +
      "fire pyre spire night light knife spite vile ice blight might bite vine eye sky tide mind pride rite sigh wild spike rime mire vice price smite strike|doom tomb gloom moon blue brute ruin wound root fool dune truth rue|blood rust dust crush skull blunt hunt tusk thrust crumb gut lust mud judge plunge sun gun drum|storm war gore sword scorn horn forge corpse lord torn thorn core force sworn born thwart|" +
      "dark heart scar mark shard spark harp arch char shark claw|black ash axe blast wrath ash clash fang gash lash rash mask lamp hag brand sand|death dread head flesh hex red wretch step breath vex shred wrecked dead thread bled web nest|crypt grim mist witch slit king spit whip kill pit chill fist wick rip ring twig rift wind quick|curse burn worm hurt burnt serf surge spur church earth|frost rot rock cross god lost mob rod shock pox fog blot prod")
      .split("|").flatMap((l, i) => l.split(" ").map(w => [w, i])));
    const soundOf = w => { const l = w.toLowerCase(); return SOUNDS.get(l) ?? SOUNDS.get(l.replace(/s$/, "")) ?? (/^(?:burned|charred|marked|scarred|chained|cursed|crushed|rusted)$/.test(l) ? SOUNDS.get(l.replace(/(?:red|ed)$/, "")) : undefined); };
    const BEAT = /^[^aeiouy]*[aeiouy]{1,2}[^aeiouy]*e?$/i, manyOf = w => ({ Foot: "Feet", Tooth: "Teeth", Calf: "Calves", Wolf: "Wolves" })[w] || (/(?:s|x|ch|sh)$/.test(w) ? w + "es" : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + "ies" : w + "s");
    const SOUND_MAKE = {
      echo(all, c) {
        const [p, q] = shuffled(all);
        if (Math.random() < 0.5) {      // one word ends as the next begins: WildfireFirebrand
          const A = shuffled([...p.n, ...p.w]), B = shuffled([...(q || p).n, ...(q || p).w]);
          for (const a of A) for (const b of B) { if (a.w.toLowerCase() === b.w.toLowerCase()) continue; for (let k = Math.min(a.w.length, b.w.length) - 1; k >= 4; k--) if (a.w.slice(-k).toLowerCase() === b.w.slice(0, k).toLowerCase()) return [a.w + b.w, [[a, p], [b, q || p]]]; }
        }
        const n = pick(p.n.filter(x => x.w.length < 8 && !isPlural(x.w)));
        if (!n) return null;
        const same = UNCOUNTED.test(n.w) || MIX_MASS.has(n.w), base = same ? pick([n.w + "For" + n.w, n.w + "To" + n.w, n.w + "Begets" + n.w]) : pick([n.w + "Of" + manyOf(n.w), n.w + "Of" + manyOf(n.w), n.w + "For" + n.w, n.w + "Upon" + n.w]);
        if (!q) return [base, [[n, p]]];
        const o = q.o.length ? pick(q.o) : null, m = pick(q.n.filter(x => x.w.length < 6 && !isPlural(x.w) && x.w.slice(0, 3) !== n.w.slice(0, 3)).concat(null)), a = q.a.length ? pick(q.a) : null;
        const ways = [o && [ownerForm(o.w) + base, [[o, q], [n, p]]], m && [n.w + "For" + n.w + m.w + "For" + m.w, [[n, p], [m, q]]], m && same && [n.w + "To" + n.w + m.w + "To" + m.w, [[n, p], [m, q]]], a && [a.w + base, [[a, q], [n, p]]]].filter(x => x && x[0].length <= MAX_LEN);
        return ways.length ? pick(ways) : null;
      },
      mirror(all) {
        const l = shuffled(all), p = l[0], q0 = l[1], q = q0 || p, x = pick(p.n.filter(x => x.w.length < 7 && !isPlural(x.w))), y = pick(q.n.concat(q.o).filter(y => y.w.length < 9 && x && y.w !== x.w && !y.the));
        if (!x || !y || (!q0 && fitTogether([x.w, y.w]))) return null;      // FireForFlameForFire says one thing twice
        const by = pick(["For", "For", "And", "To"]);
        return Math.random() < 0.75 ? [x.w + (by === "To" ? "And" : by) + y.w, [[x, p], [y, q]]] : [x.w + by + y.w + by + x.w, [[x, p], [y, q]]];      // mostly only half of it: HasteAndMoon
      },
      overlap(all) {
        const [p, q0] = shuffled(all), q = q0 || p, A = shuffled([...p.n, ...p.o, ...p.w, ...p.a]).slice(0, 40), B = shuffled([...q.n, ...q.w, ...q.o]).slice(0, 40);
        let best = null, most = 1;
        for (const a of A) for (const b of B) for (let k = Math.min(a.w.length - 2, b.w.length - 2, 5); k > most; k--) if (a.w.slice(-k).toLowerCase() === b.w.slice(0, k).toLowerCase() && !b.w.toLowerCase().startsWith(a.w.toLowerCase().slice(0, 4)) && a.w.length - k > 3 && b.w.length - k > 1) { most = k; best = [a.w.slice(0, -k) + b.w, [[a, p], [b, q]]]; }
        return best;
      },
      vowel(all) {
        const l = shuffled(all), first = l.find(p => !p.cls) || l[0], from = l.filter(p => p !== first), bag = p => [...p.a.map(x => ({ ...x, look: true })), ...p.n].filter(x => soundOf(x.w) !== undefined), one = pick(bag(first).concat());
        if (!one) return null;
        const k = soundOf(one.w), out = [[one, first]];
        let owner = null;
        for (const p of from.length ? from : [first, first].slice(0, Math.random() < 0.3 ? 2 : 1)) {
          const m = pick(bag(p).filter(x => soundOf(x.w) === k && !out.some(([y]) => sameSaid(x.w, y.w) || sameSaid(y.w, x.w))));
          if (m) out.push([m, p]); else if (p.o.length && !owner && from.length && Math.random() < 0.4) owner = [pick(p.o), p]; else if (from.length) return null;
        }
        if (out.length < 2) { const m = pick(bag(first).filter(x => soundOf(x.w) === k && !sameSaid(x.w, one.w) && !sameSaid(one.w, x.w))); if (!m) return null; out.push([m, first]); }
        if (!out.some(([x]) => !x.look)) return null;
        out.sort((a, b) => !!b[0].look - !!a[0].look);
        if (out.slice(0, -1).some(([x]) => !x.look && isPlural(x.w))) return null;
        return [(owner ? ownerForm(owner[0].w) : "") + out.map(([x]) => x.w).join(""), owner ? [owner, ...out] : out];
      },
      beat(all) {
        const kind = Math.random() < 0.75 ? "b" : "n", short = p => p[kind].filter(x => x.w.length < (kind === "b" ? 8 : 6) && BEAT.test(x.w) && !isPlural(x.w)), out = [];
        for (const p of shuffled(all)) { const x = pick(short(p)); if (!x) return null; if (!out.some(([y]) => y.w === x.w)) out.push([x, p]); }
        for (let i = 0; i < 12 && out.length < 3; i++) { const p = pick(all), x = pick(short(p)); if (x && !out.some(([y]) => sameSaid(x.w, y.w) || sameSaid(y.w, x.w))) out.push([x, p]); }
        return out.length < 3 ? null : [out.map(([x]) => x.w).join(""), out];
      },
      initials(all, c) {
        const keys = all.filter(p => p.e).map(p => { const w = SHORT_OF.get(p.e.name.toLowerCase()) || (/^[A-Z][a-z]{2}$/.test(p.e.name) ? p.e.name : null); return w && [w.toUpperCase(), p]; }).filter(Boolean);
        if (!keys.length) return null;
        const [key, own] = pick(keys), looks = looksBy(c.game), out = [];
        for (let i = 0; i < key.length; i++) {
          const last = i === key.length - 1, slot = p => (last ? [...p.n, ...p.w] : p.a).filter(x => x.w[0] === key[i] && !out.some(([y]) => sameSaid(x.w, y.w) || sameSaid(y.w, x.w))), p = shuffled(all).sort((a, b) => out.some(o => o[1] === a) - out.some(o => o[1] === b)).find(p => slot(p).length);
          if (p && (last || !looks[key[i]] || (p.cls && !out.some(o => o[1] === p)) || Math.random() < 0.3)) out.push([pick(slot(p)), p]); else if (!last && looks[key[i]]) { const x = pick(looks[key[i]]); out.push([x, { src: () => x.src }]); } else return null;
        }
        return out.some(([, p]) => p === own) && all.every(p => out.some(o => o[1] === p)) ? [out.map(([x]) => x.w).join(""), out] : null;
      },
      count(all, c) {
        if (c.tone === "epic") return null;
        const [p, q] = shuffled(all), b = p.b.length ? pick(p.b) : null, o = p.o.length ? pick(p.o) : null, one = x => !isPlural(x.w) && !UNCOUNTED.test(x.w) && !MIX_MASS.has(x.w) && !/^(?:Blood|Agility|Flesh|Steel|Iron|Gore)$/.test(x.w), n = p.n.length ? pick(p.n.filter(one).concat(null)) : null;
        if (!q) return b ? pick([["ThreeTwoOne" + b.w, [[b, p]]], ["OneTwoThree" + b.w, [[b, p]]]].concat(n ? [["OneMore" + n.w + "Then" + b.w, [[n, p], [b, p]]]] : [])) : o ? ["ThreeTwoOne" + o.w, [[o, p]]] : n ? pick([["ThreeTwoOne" + n.w, [[n, p]]], ["OneMore" + n.w + "ThenBed", [[n, p]]]]) : null;
        const m = pick(q.n.filter(one).concat(null)), who = q.o.length ? pick(q.o) : null;
        const ways = [b && m && ["OneMore" + m.w + "Then" + b.w, [[m, q], [b, p]]], b && who && ["ThreeTwoOne" + who.the + who.w + manyOf(b.w), [[who, q], [b, p]]], b && m && ["ThreeTwoOne" + b.w + m.w, [[b, p], [m, q]]], n && m && !UNCOUNTED.test(n.w) && !UNCOUNTED.test(m.w) && ["Two" + manyOf(n.w) + "One" + m.w, [[n, p], [m, q]]]].filter(x => x && x[0].length <= MAX_LEN);
        return ways.length ? pick(ways) : null;
      }
    }, SOUND_ODDS = { echo: 1.2, mirror: 0.6, overlap: 1.2, vowel: 2.2, beat: 1.3, initials: 2, count: 0.9 };
    const soundPool = {};
    function anyThing(game) {      // nobody asked for anything: any sort of thing, not only bosses
      if (!soundPool[game]) soundPool[game] = ["god", "boss", "unique", "skill", "place", "monster", "beast", "concept", "mechanic", "currency", "league", "card"].map(k => entries.filter(x => x.cat === k && !x.extra && !x.hidden && (x.game === "b" || x.game === game) && (k !== "boss" || THEMES.NAMES.has((companyWord(x) || {}).w)))).filter(k => k.length);
      return pick(pick(soundPool[game]));
    }
    function soundTale(c) {
      let l = (c.picks || []).slice(0, 3);
      if (l.length && !PLAIN(l) || l.some(e => e.cat === "own")) return null;
      if (!l.length && !curClass) l = [anyThing(c.game)];
      const all = l.map(e => { const p = { ...knitParts(e, c), e }; if (MIX_KEEP.has(e.cat)) p.n = [...new Set(mixWords(e, c.game).n)].filter(w => okWord(w) && !mixBad(w) && !THEMES.NAMES.has(w)).map(w => ({ w })); return p; });
      if (curClass) all.push({ ...knitClass(c), cls: true });
      const kind = pickWeighted(Object.keys(SOUND_ODDS), k => SOUND_ODDS[k] * (c.tone === "silly" && k === "count" ? 2 : 1));
      if (all.length > 2 && !["vowel", "beat", "initials"].includes(kind)) return null;
      let best = null, top = -99;
      for (let i = 0; i < 14; i++) {
        const r = SOUND_MAKE[kind](all, c);
        if (!r || r[0].length > MAX_LEN || r[1].some(([x]) => HUE.test(x.w) && Math.random() < 0.8)) continue;
        const words = r[1].map(([x, p]) => [x.w, p.src(x.w)]);
        if (words.some(w => !w[1])) continue;
        const t = mixName(kind, r[0], words, c.recent, true);
        if (!t) continue;
        const score = fitTogether(words.map(w => w[0])) + 0.4 * r[1].filter(([x]) => x.named || x.name).length + Math.random() * 1.4;
        if (score > top) { top = score; best = t; }
      }
      return best;
    }
