    /* The list under a name leaves no word out: a person or place that came with the pattern (TheMavenSentAtlas) gets its own row,
       and the words of the pattern itself show as one: RetiredGoodHonourhome is "Retired Good {place}" */
    const PATTERN_SAID = { class: "class", boss: "who", god: "who", monster: "creature", beast: "creature", place: "place", league: "league", expansion: "expansion", skill: "skill", support: "gem", unique: "item", base: "item", currency: "currency", mechitem: "item", card: "card", quest: "quest", writing: "letter", notable: "passive", keystone: "keystone", ailment: "ailment", own: "your word", quote: "line" };
    const patternSaid = s => { const e = s && s.cat === "ailment" && byId.get(s.id); return e && e.kind ? e.kind.toLowerCase() : PATTERN_SAID[(s || {}).cat] || "word"; };      // Onslaught is a buff
    const PATTERN_NONE = /^(?:remix|quote|mix-overlap|told-(?:line|lines|voice|state|rest|remade|reshaped|together))$/;
    const SAYS_NOTHING = wordsThatAre("needs no word of its own");
    let whoIs = null;
    function whoNamed(w, game) {
      if (!whoIs) {
        whoIs = new Map();
        for (const e of entries) if (["boss", "god", "place", "league"].includes(e.cat)) for (const t of new Set(e.name.split(/[^A-Za-z]+/))) if (THEMES.NAMES.has(t)) keepIn(whoIs, t, e); else if (/^(?:boss|god)$/.test(e.cat) && (e.name === "The " + t || /^The [A-Z][a-z]+ Exarch$/.test(e.name) && t === "Exarch")) keepIn(whoIs, "The" + t, e);
        const far = (e, t) => (e.name.replace(/^The /, "") === t ? 0 : e.name.replace(/^The /, "").startsWith(t) ? 100 : 200) + e.name.length;
        for (const [t, l] of whoIs) l.sort((a, b) => far(a, t) - far(b, t));
      }
      const find = x => (whoIs.get(x) || []).find(e => e.game === "b" || e.game === game);
      return find(w) ? [w, find(w)] : /s$/.test(w) && find(w.slice(0, -1)) ? [w.slice(0, -1), find(w.slice(0, -1))] : null;
    }
    // Somebody's name is theirs, not that of a passive, a gem or a look which has it too: Elder is The Elder, not the Elder MTX Set. What you picked stays
    const NAMESAKE = /^(?:mtx|notable|support|monster)$/, KNOWN_AS = /^(?:Shaper|Elder|Maven)$/;
    function theirOwn(r, opts) {
      let changed = false;
      const parts = (r.parts || []).map(p => {
        if (!p.source || !p.word || p.kin || p.whole || !NAMESAKE.test(p.source.cat) || (opts.chips || []).includes(p.source.id) || NOBODIES.has(p.word)) return p;
        const f = whoNamed(p.word, opts.game) || KNOWN_AS.test(p.word) && whoNamed("The" + p.word, opts.game), e = f && f[1];
        if (!e || !/^(?:boss|god)$/.test(e.cat) || !new RegExp("^(?:The )?" + f[0].replace(/^The(?=[A-Z])/, "") + "(?![a-z'])").test(e.name)) return p;
        changed = true;
        return { ...p, source: { id: e.id, name: e.name, cat: e.cat } };
      });
      return changed ? { ...r, parts } : r;
    }
    // Daresso is somebody, also when the word came from a place. A Thigh from a boss is nobody, and Flesh from the Blood Mage no class
    const SPOTS = wordsThatAre("places by name");
    // Leagues and things among the names: nobody is called Harvest or Jade
    const NOBODIES = new Map([..."Bestiary Blight Harvest Legion Sanctum Heist Ultimatum".split(" ").map(w => [w, "league"]), ..."Jade Timeless Umbra Viscera Vendigo Farric Fenumal Craicic Sovereign".split(" ").map(w => [w, "word"])]);
    const saidKind = p => { const c = p.source.cat, w = p.word.replace(/^The(?=[A-Z])/, ""); return c === "own" ? "" : NOBODIES.has(w) ? NOBODIES.get(w) : SPOTS(w) || SPOTS(w.replace(/s$/, "")) ? "place" : THEMES.NAMES.has(w) || THEMES.NAMES.has(w.replace(/s$/, "")) ? "who" : /^(?:boss|god)$/.test(c) && !whoNamed(p.word, p.source.game || "1") || c === "class" && w[0] !== p.source.name.replace(/^The /, "")[0] ? "word" : ""; };
    // TheShadowRemembers, but TheShadowsRemember: a verb of ours after several of something, in the name, its pattern and its other forms
    const ONE_DOES = { Is: "Are", Was: "Were", Has: "Have", Watches: "Watch", Carries: "Carry", Envies: "Envy", Teaches: "Teach" };
    for (const v of "Remember Haunt Prowl Rule Hide Fear Kneel Guard Dream Own Rent Owe Need Blame Know Take Follow Lead Mourn Pray Return Seek Wait Await Weep Wander Rise Sing Howl Smoulder Hunger Hate Love Fall Sleep Burn Bleed Whisper".split(" ")) ONE_DOES[v + "s"] = v;
    const ONE_VERB = new RegExp("^(" + Object.keys(ONE_DOES).join("|") + ")(?=[A-Z]|$)"), LOOKS_MANY = /(?:Cyclops|Atlas|Chaos|Series)$/;
    function agreed(r, opts) {
      if (!r || !r.parts || /^(?:blend|fore)$/.test(r.template)) return r;
      for (const p of r.parts) {
        if (!p.word || !isMany(p.word) || LOOKS_MANY.test(p.word) || THEMES.NAMES.has(p.word)) continue;
        const at = r.name.indexOf(p.word), m = at >= 0 && ONE_VERB.exec(r.name.slice(at + p.word.length));
        if (!m || ((opts && opts.locks) || []).some(l => l.w.includes(m[1])) || r.parts.some(q => q !== p && q.word && q.source && q.word.startsWith(m[1]))) continue;      // Dreams or Burns as a word of its own
        const does = ONE_DOES[m[1]], mend = n => { const k = n.indexOf(p.word + m[1]); return k < 0 ? n : n.slice(0, k + p.word.length) + does + n.slice(k + p.word.length + m[1].length); }, name = mend(r.name);
        if (name.length > MAX_LEN) continue;
        r = { ...r, name, pattern: r.pattern && r.pattern.replace(new RegExp("(\\} ?)" + m[1] + "(?![a-z])"), "$1" + does), variants: r.variants && r.variants.map(v => (typeof v === "string" ? mend(v) : v && v.name ? { ...v, name: mend(v.name) } : v)), parts: r.parts.map(q => (q.word === m[1] ? { ...q, word: does } : q)) };
      }
      return r;
    }
    // "I fear no spirits" gives TheMoonFearsNoTundra: Fears is the line's own fear, and its The is ours
    const WAS_SAID = { has: "have", does: "do", goes: "go", tries: "try", cries: "cry" };
    function lineCredited(r) {
      const at = (r.parts || []).findIndex(p => p.source && p.source.cat === "quote" && p.word);
      if (at < 0 || !/^told-/.test(r.template)) return r;
      const src = r.parts[at].source, said = new Set(src.name.toLowerCase().replace(/['’]/g, "").split(/[^a-z]+/)), stems = new Set([...said].filter(w => w.length > 2).map(bareStem));
      let parts = r.parts.map(p => (p.source && p.source.id === src.id && p.word === "The" && !said.has("the") ? { ...p, source: null } : p));
      // Each word nobody has claimed, where it stands in the name
      const taken = new Array(r.name.length).fill(null);
      for (const p of parts) if (p.source && p.word) { const i = r.name.indexOf(p.word); if (i >= 0 && !taken[i]) taken.fill(p, i, i + p.word.length); }
      for (const m of r.name.matchAll(/[A-Z][a-z]{2,}/g)) {
        const w = m[0].toLowerCase(), i = m.index, e = i + w.length;
        if (taken.slice(i, e).some(Boolean) || said.has(w) || !(stems.has(bareStem(w)) || said.has(WAS_SAID[w]))) continue;
        const next = taken[e], mine = next && next.source.id === src.id && r.name.startsWith(next.word, e) ? next : null, p = mine ? { ...mine, word: m[0] + mine.word } : { word: m[0], source: src };
        parts = (mine ? parts.map(x => (x === mine ? p : x)) : parts.concat(p)).filter(x => x.source || !x.word || !x.word.includes(m[0]));
        taken.fill(p, i, i + p.word.length);
      }
      return { ...r, parts: parts.sort((a, b) => r.name.indexOf(a.word) - r.name.indexOf(b.word)) };
    }
    function explained(r, opts) {
      if (!r) return r;
      r = lineCredited(r);
      if ((r.parts || []).some((p, i) => p.source && p.source.cat !== "quote" && r.parts.findIndex(x => x.source && x.word === p.word && x.source.id === p.source.id) < i)) r = { ...r, parts: r.parts.filter((p, i) => !p.source || p.source.cat === "quote" || r.parts.findIndex(x => x.source && x.word === p.word && x.source.id === p.source.id) === i) };      // Izaro said once
      if (!r.pattern && !(r.parts || []).some(p => p.source)) r = { ...r, pattern: splitCamel(r.name).join(" ") };      // never an empty list
      // Dreadfrost lists Frost, which is "frost" in the name
      if (/^(?:fore|fused|combo)/.test(r.template) && (r.parts || []).some(p => p.word && !r.name.includes(p.word) && r.name.endsWith(p.word.toLowerCase()))) r = { ...r, pattern: r.pattern && r.template === "fore" ? r.name.slice(0, r.name.length - r.parts[1].word.length) + " {" + patternSaid(r.parts[1].source) + "}" : r.pattern, parts: r.parts.map(p => (p.word && !r.name.includes(p.word) && r.name.endsWith(p.word.toLowerCase()) ? { ...p, word: p.word.toLowerCase(), whole: p.word } : p)) };
      r = theirOwn(r, opts);
      if (PATTERN_NONE.test(r.template)) return r;
      // Microtransactions in MicrotransactionApexOre: the word as it is there. One that is not there at all (ES in WaitingForRecharge) is what the whole name is about
      if ((r.parts || []).some(p => p.source && p.word && !r.name.includes(p.word))) {
        const fixed = r.parts.map(p => { if (!p.source || !p.word || r.name.includes(p.word)) return p; const w = [p.word.replace(/s$/, ""), p.word + "s", p.word.replace(/y$/, "ies"), p.word.replace(/ies$/, "y"), p.word.replace(/es$/, ""), p.word + "es", p.word.replace(/f$/, "ves")].find(w => w.length > 1 && r.name.includes(w)); return w ? { ...p, word: w } : /^(?:remix|mix-overlap)$/.test(r.template) ? p : r.parts.some(x => x !== p && x.source && r.name.includes(x.word)) && !(opts.chips || []).includes(p.source.id) ? null : { ...p, word: r.name, kin: true }; }).filter(Boolean);
        r = { ...r, parts: fixed };
      }
      const covered = l => { let left = r.name; for (const p of l.filter(p => p.source && p.word).sort((a, b) => b.word.length - a.word.length)) left = left.split(p.word).join(" "); return left; };
      let parts = r.parts || [];
      const more = [];
      for (const w of splitCamel(covered(parts).replace(/ +/g, " "))) for (const x of w.split(" ")) { const titled = /^[A-Z][a-z]{3,}$/.test(x) && r.name.includes("The" + x) && whoNamed("The" + x, opts.game), f = /^[A-Z][a-z]{2,}$/.test(x) && (whoNamed(x, opts.game) || titled && [x, titled[1]]); if (f && !more.some(p => p.word === f[0])) more.push({ word: f[0], source: { id: f[1].id, name: f[1].name, cat: f[1].cat } }); }
      if (more.length) parts = [...parts.filter(p => p.source || !more.some(m => p.word && p.word.includes(m.word))), ...more].sort((a, b) => r.name.indexOf(a.word) - r.name.indexOf(b.word));
      let pattern = r.pattern;
      // Dexterity in FourDexterities: the word as the name has it
      const asNamed = w => (r.name.includes(w) ? w : (new RegExp(w.replace(/[^A-Za-z]/g, "").replace(/(?:y|e|f|fe)$/, "") + "(?:ies|ves|es|s)(?![a-z])").exec(r.name) || [])[0]);
      const known = parts.filter(p => p.source && p.word).map(p => ({ ...p, word: asNamed(p.word) })).filter(p => p.word);
      // The words with a row of their own become what they are, the rest stays readable: {passive} In The Flesh, not Bane In The {lore word}
      if (known.length) pattern = null;
      if (known.length && (covered(known).match(/[A-Z]{2,}(?![a-z])|[A-Z]?[a-z]+/g) || []).some(w => w.length > 2 && !SAYS_NOTHING(w))) {
        pattern = r.name;
        known.sort((a, b) => b.word.length - a.word.length).forEach((p, i) => { pattern = pattern.split(p.word).join("\u0001" + String.fromCharCode(0xe000 + i) + "\u0002"); });
        pattern = pattern.replace(/([a-z0-9])(?=[A-Z\u0001])/g, "$1 ").replace(/([A-Z]{2,})(?=[A-Z][a-z])/g, "$1 ").replace(/\b([A-Z])(?=[A-Z][a-z])/g, "$1 ").replace(/\b([A-Z])(?=\u0001)/g, "$1 ").replace(/\u0002(?=[A-Z\u0001])/g, "\u0002 ")
          .replace(/\bIA ?(?=[A-Z])/g, "I A ").replace(/\u0001(.)\u0002/g, (m, c) => { const p = known[c.charCodeAt(0) - 0xe000], f = /^(?:class|own|place|league)$/.test(p.source.cat) ? null : whoNamed(p.word, opts.game); return "{" + (saidKind(p) || patternSaid(f ? f[1] : p.source)) + "}"; });
      }
      return more.length || pattern !== r.pattern ? { ...r, parts, pattern } : r;
    }
    gemPartner = partnerHere;
