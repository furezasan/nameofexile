    /* The three branches everything on the tree and every gem hangs from: Strength is red, Dexterity green, Intelligence blue.
       A branch is a big family, so it only makes cousins; what a thing does decides who is close. */
    const CLASS_ATTR = { marauder: "s", warrior: "s", ranger: "d", huntress: "d", witch: "i", sorceress: "i", duelist: "sd", mercenary: "sd", shadow: "di", monk: "di", templar: "si", druid: "si", scion: "sdi" };
    const BRANCHES = {
      s: { name: "strength", short: "Str", words: "Might Brawn Iron Muscle Titan Bulwark", colours: "Crimson Scarlet Vermilion Ruby Red Bloodred" },
      d: { name: "dexterity", short: "Dex", words: "Finesse Agility Precision Swiftness Reflex Arrow", colours: "Viridian Emerald Verdant Green Jade Mossgreen" },
      i: { name: "intelligence", short: "Int", words: "Wisdom Intellect Insight Lore Sorcery Mind", colours: "Cobalt Sapphire Azure Blue Cerulean" }
    };
    // Two attributes together are a thing of their own: a Templar's or a Druid's faith is neither muscle nor books
    const PAIRS = { si: "Conviction Devotion Zeal Faith Oath Creed", di: "Cunning Guile Subtlety Artifice Stealth Deceit", sd: "Prowess Valour Vigour Gallantry Ferocity Bravado" };
    const coloursOf = attrs => [...new Set([...attrs].flatMap(a => (BRANCHES[a] ? BRANCHES[a].colours.split(" ") : [])))];      // two attributes: one colour or the other, never the blend
    const DEFENCES = { s: ["armour", "Armour", "Plate Steel Mail Bulwark"], d: ["evasion", "Evasion", "Feint Sidestep Shade Leather"], i: ["energy shield", "ES", "Barrier Ward Veil Silk"] };
    const baseAttr = new Map(), wardrobe = new Map();
    yield;
    for (const row of ((typeof window !== "undefined" && window.NOE_BASES) || "").split(";").filter(Boolean)) {
      const i = row.indexOf(":"), [v, attr, kind] = row.slice(0, i).split(" ");
      for (const n of row.slice(i + 1).split(",")) {
        baseAttr.set(v + "|" + n, attr);
        const last = n.split(" ").pop();
        if (kind === "a" && /^[A-Z][a-z]{2,10}$/.test(last) && !/^(?:Armour|Shield|Gloves|Boots|Helmet|Cage|Bundle|Bands|Markings|Hat|Shoes|Wraps?|Gages|Cap|Fortress|Focus)$/.test(last)) wardrobe.set(v + "|" + attr, (wardrobe.get(v + "|" + attr) || new Set()).add(last));      // Templar: Regalia, Vestment
      }
    }
    // What things give (Blistering Bond: fire, fire resistance, life), what uniques are made on, and which passives are next to each other
    const addTo = (m, k, v) => { if (!m.has(k)) m.set(k, []); m.get(k).push(v); };
    const traitMap = new Map(), affixFor = new Map(), wornOn = new Map(), nextTo = new Map(), treeSide = new Map(), byTrait = new Map(), baseKind = new Map();
    yield;
    for (const [k, l] of rowsOf("NOE_TRAITS")) {
      const [cat, v, t] = k.split(" ");
      for (const n of l.split(",")) {
        traitMap.set(cat + "|" + v + "|" + n, t === "0" ? "" : t);      // 0: nothing in this game, so the other game's don't count
        if (cat === "suffix" && t.length <= 2 && /^of (?:the )?[A-Z][a-z]{2,11}$/.test(n) && !/(?:Essence|Elder|Shaping|Crusade|Redemption|Conquest|Hunt|Inuit|Underground|[a-z]+(?:ing|ity|ness)|Strength|Dexterity|Intelligence|Lost)$/.test(n)) for (const q of t) addTo(affixFor, v + q, n);
      }
    }
    yield;
    for (const [k, l] of rowsOf("NOE_WORN")) for (const n of l.split(",")) addTo(wornOn, k[0] + "|" + n.replace(/\u00b8/g, ","), k.slice(2));
    for (const e of versions) if (e.cat === "unique" && wornOn.has("1|" + e.name.replace(VERSION, ""))) wornOn.set("1|" + e.name, wornOn.get("1|" + e.name.replace(VERSION, "")));
    yield;
    for (const [v, l] of rowsOf("NOE_TREE")) {
      const all = l.split("|").map(x => x.split("/"));
      for (const [n, side, near] of all) { treeSide.set(v + "|" + n, side); nextTo.set(v + "|" + n, near.split(".").filter(Boolean).map(i => all[parseInt(i, 36)][0])); }
    }
    yield;
    for (const [k, l] of rowsOf("NOE_BASES")) for (const n of l.split(",")) baseKind.set(k[0] + "|" + n, k.split(" ")[2]);
    // A general idea stands for a stat: Death for life, Greed for rarity
    const IDEA_TRAIT = { fire: "Ff", ash: "F", smoke: "F", dragon: "F", ice: "Cc", winter: "Cc", thunder: "Ll", venom: "X", plague: "X", rot: "X", demon: "X", soul: "N", crystal: "E", ignite: "F", cold: "Cc", freeze: "C", chill: "C", lightning: "Ll", shock: "L", chaos: "Xx", poison: "X", physical: "P", bleed: "P", elemental: "r", life: "H", death: "H", mana: "M", "energy shield": "E", armour: "A", evasion: "V", strength: "S", dexterity: "D", intelligence: "I", "critical strike": "K", speed: "TW", minion: "N", curse: "U", leech: "h", block: "B", wealth: "R", greed: "R", luck: "R" };
    const traitsFor = (e, v) => (["concept", "mechanic"].includes(e.cat) ? IDEA_TRAIT[e.name.toLowerCase()] : traitMap.get(e.cat + "|" + v + "|" + e.name) ?? traitMap.get(e.cat + "|" + (v === "1" ? "2" : "1") + "|" + e.name)) || "";
    const camel = n => lettersOnly(n.replace(/'s\b/g, "s").split(/[\s-]+/).map(cap).join(""));
    const thingWord = e => { const t = turnOf(e); if (t && t.word) return t.word; const f = / of /.test(e.name) ? "TooLongToStandHere" : camel(e.name.replace(/^The /, "")); if (e.cat === "own") return calledBy(e);
      const short = e.tokens.filter(t => /^[A-Z]{2,4}$/.test(t.w) && !t.silly).map(t => t.w), word = calledBy(e) || (e.tokens.filter(t => t.pos === "n" && !t.derived && !t.loose && !t.silly && /^[A-Z][a-z]{2,11}$/.test(t.w)).pop() || {}).w;
      return pick([f.length <= 14 ? f : word, f.length <= 14 ? f : word, word, ...short].filter(Boolean)) || null; };      // BlisteringBond, Bond; ChaosInoculation is long, so Inoculation or CI
    // Anger for Deafening Essence of Anger, Vitality for Rune of Vitality, Hawk for Hawk Idol
    const INSET = new Set(["socket", "currency", "mechitem"]), insetFor = new Map(), INSET_DULL = /^(?:Greater|Lesser|Perfect|Ancient|Refined|Warding|Adept)$/;
    const insetWord = e => { const n = e.name.replace(/^(?:Greater|Lesser|Perfect|Ancient|Refined) /, "").replace(/ of (?:Desperation|Wickedness)$/, ""), m = / of (?:the )?(.+)$/.exec(n), w = camel(m ? m[1].split(" ").pop() : /'s \w+$/.test(n) ? n.replace(/'s \w+$/, "") : n.replace(/ Idol$/, ""));      // a Fertile Catalyst stays whole, Xoph's is Xoph
      return w.length > 2 && w.length <= 13 && !INSET_DULL.test(w) ? w : null; };
    const branchSeen = new Map();
    function branchOf(e) {
      if (branchSeen.has(e.id)) return branchSeen.get(e.id);
      let out = Object.keys(BRANCHES).find(k => [BRANCHES[k].name, DEFENCES[k][0]].includes(e.name.toLowerCase())) || "";
      if (!out && e.cat === "keystone") out = treeSide.get(curGame + "|" + e.name) || treeSide.get("1|" + e.name) || treeSide.get("2|" + e.name) || "";
      if (!out && e.cat === "base") { const n = e.name.replace(VERSION, ""); out = baseAttr.get(e.game + "|" + n) || baseAttr.get("1|" + n) || baseAttr.get("2|" + n) || ""; }
      if (!out && ["skill", "support", "notable", "keystone", "class"].includes(e.cat)) {
        const l = (e.cat === "class" ? [e.parentClass || e.name] : e.classes || []).map(c => CLASS_ATTR[String(c).toLowerCase()]).filter(Boolean);
        out = l.length ? [...l[0]].filter(k => l.every(x => x.includes(k))).join("") || [...new Set(l.join(""))].join("") : "";
      }
      if (out.length > 2) out = "";      // the Scion sits in the middle
      branchSeen.set(e.id, out);
      return out;
    }
    // The word a pick goes by in these names: ES, Death, Chainmail
    function calledBy(e) {
      const d = Object.values(DEFENCES).find(x => x[0] === e.name.toLowerCase());
      if (d) return d[1];
      if (e.cat === "own" || (activeOf(e) && /^[A-Z][a-z]+$/.test(e.name))) return e.name;
      const last = e.name.split(" ").pop();
      return e.cat === "base" && /^[A-Z][a-z]{2,10}$/.test(last) ? last : shortWord(e, true);
    }
