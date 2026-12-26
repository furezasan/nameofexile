    // The words of a pick, for the names that hold one or several: what it goes by (mixNoun), what is around it (mixWords), what it does (mixDeeds), and mixName, which puts a name together
    const MIX_KEEP = new Set(["own", "league", "god", "boss"]);      // these are always there by name
    const MIX_OUT = wordsThatAre("not beside a pick");
    const mixBad = w => MIX_OUT(w) || NO_THING(w) || isAdjective(w) || KIN_DULL(w) || STATS.test(w) || NOT_THING(w) || (/(?:ate|ify|ise|ize|able|ible|proof|ward)$/.test(w) && !/^(?:Fate|Gate|Plate|Slate|Crate|Pirate|Estate|Climate|Chocolate|Mate|Prize|Demise|Paradise|Table|Reward|Steward|Coward|Ward)$/.test(w)) || CLUMSY.test(w) && w.length > 9;
    const mixSeen = new Map();
    // The word a pick goes by, and whether it is someone's name. null: it has no such word
    function mixNoun(e) {
      const t = turnOf(e);
      if (t && t.word) return { w: t.word, name: false };
      const turns = phraseOf(e).length > 0;
      if (!turns && mixSeen.has(e.id)) return mixSeen.get(e.id);
      let out = null;
      if (e.cat === "own") out = { w: e.name, name: "own" };
      else if (e.cat === "league") { const w = camel(e.name.replace(/^The /, "")), l = w.length > 12 ? goodWords(e) : []; if (w.length <= 12) out = { w, name: true };      // Settlers of Kalguur is Settlers in one name, Kalguur in the next
        else if (l.length) { if (!l.some(x => x.w === turnSeen.get(e.id))) turnSeen.set(e.id, pickWeighted(l, x => owed(e, x.w)).w); out = l.find(x => x.w === turnSeen.get(e.id)); } }
      else if (!["quote", "meta", "build", "class", "expansion"].includes(e.cat)) {
        let w = shortWord(e, true);
        if (w && mixBad(w) && turns) { w = wordFor(e, true, x => !mixBad(x)); if (w) turnSeen.set(e.id, w); }
        if (w && !mixBad(w)) out = { w, name: THEMES.NAMES.has(w) || e.tokens.some(t => t.w === w && t.pos === "p" && e.cat !== "beast") || (!known(w) && (["boss", "god", "unique"].includes(e.cat) || new RegExp("^" + w + "(?:'s|s')").test(e.name))) };
      }
      if (e.cat !== "own" && !turns) mixSeen.set(e.id, out);
      return out;
    }
    const mixAround = new Map();
    // The words around a pick, sorted by what they can do
    // Somebody with enough words of their own is told by those about as often as by name: SporeForTheHunt is Cassia too. With fewer, or beside another pick, the name stays
    const BY_WORDS = 0.4, knownBy = (e, game) => (/^(?:boss|god)$/.test(e.cat) ? mixWords(e, game).n.filter(w => w.length > 2 && w.length < 10) : []), byWords = (e, game) => { const l = knownBy(e, game); return l.length > 3 && dice() < BY_WORDS ? l : null; };
    function mixWords(e, game) {
      const key = game + "|" + e.id + turnKey(e);
      if (mixAround.has(key)) return mixAround.get(key);
      const all = groupsOf(e, game), strong = all.some(g => g.weight > 10 || g.loud), gs = strong ? all.filter(g => g.kind !== "mood" || g.main) : all, some = (l, ok) => [...new Set(l)].filter(w => okWord(w) && w.length <= 11 && ok(w));
      const out = { n: some(gs.filter(g => g.kind !== "kind" && g.kind !== "theme").flatMap(g => g.n), w => !mixBad(w) && !THEMES.NAMES.has(w)), a: some(gs.filter(g => g.kind !== "kind").flatMap(g => [...g.a, ...g.hues.slice(0, g.a.length ? 1 : 3)]), w => !NOT_THING(w) && w !== "Bled"),
        looks: some(themesIn(e, game).flatMap(t => ((CAPSULE_LOOKS[t] || "") + (t === "beast" ? " Prowling Snarling Hungry Feral" : "")).split(" ")), () => true), who: some(gs.flatMap(g => g.who), w => !THEMES.NAMES.has(w)) };
      if (out.a.length < 5) out.a = [...new Set(out.a.concat(out.looks))];
      // Each word comes up as often as its place in the table says, however many others there are
      if (all.some(g => g.cell)) for (const k of ["n", "a"]) {
        const allowed = new Set(out[k].concat(k === "a" ? [] : some(all.flatMap(g => g.n), w => !mixBad(w) && !THEMES.NAMES.has(w)))), l = gs.map(g => [g.weight, [...new Set(g[k])].filter(w => allowed.has(w))]).filter(x => x[1].length), sum = l.reduce((t, x) => t + x[0], 0);
        if (l.length) out[k] = l.flatMap(([w, ws]) => Array.from({ length: Math.max(1, Math.round(w / sum * 90)) }, (_, i) => ws[i % ws.length]));
      }
      if (mixAround.size > 400) mixAround.clear();
      mixAround.set(key, out);
      return out;
    }
    const DEEDS = window.NOE_DEEDS.about, HURTS = window.NOE_DEEDS.done, BASE_OF = window.NOE_DEEDS.orders, FOES = window.NOE_DEEDS.foes;      // data/deeds.txt
    const NOT_DEED = /^(?:Raining|Bled|Swore|Resolute)$/;
    // What this very thing does, by its name: a Chaos Orb rerolls, a Mirror copies, Leap Slam slams
    const THING_DEEDS = window.NOE_DEEDS.named.map(([cats, l]) => [cats, l.map(([name, does]) => [new RegExp("\\b" + name), does])]);
    const thingDeeds = new Map();
    function ownDeeds(e) {
      if (!thingDeeds.has(e.id)) thingDeeds.set(e.id, THING_DEEDS.filter(([cats]) => cats.includes(e.cat)).flatMap(([, l]) => l.filter(([re]) => re.test(e.name)).flatMap(x => x[1])).filter(d => d.past !== "Pounced"));
      return thingDeeds.get(e.id);
    }
    // What a pick does to others: fire burns, a grave buries
    function mixDeeds(e) { const mine = ownDeeds(e); const a = activeOf(e), l = a && a.did.length ? a.did : e.themes.flatMap(t => DEEDS[t.replace("#", "")] || []); const all = l.filter(w => okWord(w) && !NOT_DEED.test(w)); return mine.length && (!all.length || dice() < 0.6) ? mine.map(d => d.past) : all; }
    // Of a name, or of the thing. The King and the Reaper go by what they are, so they keep The; a word somebody typed stays as typed
    const mixOf = (w, name) => (name === "own" || (name && !BY_TITLE(w)) || (isPlural(w) && !/^(?:Atlas|Chaos)$/.test(w)) || MASS(w) || OF_HELD.has(w.toLowerCase()) || UNCOUNTED(w) ? "Of" : "OfThe") + w;
    const ownerForm = w => (/s$/.test(w) ? w : w + "s");
    // Fire burning fire: both words say the same element. KitavaTorchedFire, SearingEmber
    const ELEMENTS = [/^(?:Fire|Flam|Burn|Torch|Scorch|Sear|Blaz|Smok|Smould|Kindl|Crem|Char|Ember|Ash|Pyre|Cinder|Inferno|Bonfire|Wildfire|Furnace|Hearth|Brimstone|Heat|Coal|Soot|Beacon|Kiln|Magma|Volcan|Molten|Ignit|Arson|Candle|Bak|Roast|Sizzl|Firebrand|Campfire)/, /^(?:Cold|Frost|Ice|Icy|Rime|Winter|Glaci|Blizzard|Hail|Snow|Icicle|Permafrost|Hoarfrost|Tundra|Sleet|Avalanche|Shiver|Freez|Froz|Chill|Numb|Frigid)/, /^(?:Lightning|Thunder|Shock|Struck|Storm|Spark|Charged|Crackl|Tempest|Volt|Electr|Static)/, /^(?:Blood|Bloodied|Bled|Bleed|Gore|Vein|Sanguine|Ichor|Haemo)/, /^(?:Venom|Poison|Tox|Fester|Blight|Plague|Rot|Decay|Wither|Corrupt|Corrod)/],
      sameElement = (a, b) => ELEMENTS.some(r => r.test(a) && r.test(b));
    // words: [word, whose it is, true if it is only related to it], in the order they are said. null when it doesn't fit, repeats itself or has been seen
    function mixName(kind, name, words, recent, set) {      // set: they are meant to say the same sort of thing
      if (name.length > MAX_LEN || recent.has(name.toLowerCase())) return null;
      if (!set) for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) if (sameElement(words[i][0], words[j][0]) || sameSaid(words[i][0], words[j][0]) || sameSaid(words[j][0], words[i][0])) return null;
      const looks = w => isAdjective(w) && new RegExp(w + "(?!(?:Of|And|The|In|With|For|By|Then)(?![a-z]))[A-Z]").test(name);      // Radiant is no thing, but RadiantGriever is fine
      const used = new Set(), parts = words.map(([w, src, kin]) => { while (src && used.has(src.id)) src = twinOf(src); if (src) used.add(src.id); return { w, pos: looks(w) ? "a" : "n", src, kin }; });
      if (!valid(name, set ? parts.filter((p, i) => parts.findIndex(q => q.w === p.w) === i) : parts, {})) return null;
      const link = x => (x ? { id: (x.real ? x.real.real || x.real : x).id, name: x.name, cat: x.cat } : null);
      return { name, template: "mix-" + kind, pattern: null, parts: parts.map(p => ({ word: p.w, source: link(p.src), ...(p.kin ? { kin: true } : {}) })), variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const shuffled = l => l.map(x => [dice(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    // A noun for a pick: its own name, or (if it need not be there by name) a word around it
    function mixThing(e, game, near) {
      const o = mixNoun(e), n = MIX_KEEP.has(e.cat) ? [] : mixWords(e, game).n;
      return o && (!n.length || dice() < near) ? o : n.length ? { w: pick(n), name: false } : null;
    }
