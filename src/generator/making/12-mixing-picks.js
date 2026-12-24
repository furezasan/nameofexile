    /* Names with room for every pick, from what the picks are to each other. Each word is one pick's: its own name, a word around it, or a relative.
       image: SapphireHeartOfTukohama. deed: KitavaTorchedIce. swap: BurningVortexOfBlackheart. heir: KaomsAegis. meet: RitualTuskOfRaven. maker: StarWrecker */
    const MIX_KEEP = new Set(["own", "league", "god", "boss"]);      // these are always there by name
    const MIX_OUT = new Set(("Dear Among Upon Within Without Beneath Between Continues Kalguuran " + "Reave Unearth Quicken Entangle Decompose Desecrate Devour Discharge Dominate Enfeeble Eviscerate Intimidate Meditate Perforate Pounce Puncture Unleash Behead Blindside Burgeon Break Taken Flee Commiserate " +
      "Concoct Defy Derange Enlighten Excise Execrate Execute Expand Exploit Find Fortify Gouge Heft Hallow Innervate Intensify Linger Lockdown Maim Move Overchannel Overcharge Overextend Overheat Overreach Pierce Pinpoint Pin Pulverise Through Quench Rearm " +
      "Retaliate Reverberate Rip Spar Undermine Warm Weak Run Cooldown Amplify Out Off Away Again Ahead Amidst Between Forth Within Above Beneath Past Change Deep Bright Endlessly Energise Entrench Explode Feel Fall Impair Many Few More Best Made Known Naught Non Overexposure " +
      "Overshock Overwhelm Penetrate Quick Recharge Robust Rote Runneth Safeguard Sic Stupefy Succour Supercharge True Fast Twice Unsight Versatile Watch Yield Yourself Seek Ill Disturb Subtle Bound Them Born Down Late Due Occult Steadfast Macabre Potent Lucid Remarkable Nosetotail " +
      "Threadbare Selfcontrol Blastfreeze Windup Windburst Efficiency Efficacy Proficiency Potency Effect Skill Limit Unit Aid Response Outcome Intake Display Point Length Admixture Combo Payload Random Hit Kill Draw Drop Link Edge Core Part Rest Call Force Will Play Set Plunge Leap Dash Sweep Dodge " +
      "Consecrate Disengage Sap Unbound Discard Absorb Projectile Melee Spell Minion Totems Mastermind Multiple Swap Two Three First Ones Last Full Empty Movements Worlds Faces Hidden Inner Tempered Fan Drain Swings Stun South North East West Gear Snap Freight Whirling Kin Shabby Rest Turn Random Volley Profusion Foretold Engage Cork Heat Two").split(" "));
    const MIX_MASS = new Set("Death Life Fire Frost Ice Snow Ash Blood Bone Chaos Light Darkness Water Wind Time Fate Love War Hail Thunder Decay Doom Shadow Steel Iron Stone Magma Venom Rage Heresy Winter Entropy Nature Smoke Mist Rain Dust Sand Flesh Loot Trade Wealth Treachery Undeath Pain Speed Defence Revenge Harmony Vitality Sacrifice Rebellion Loyalty Duty Harm Justice Freedom Mercy Synthesis Mortality Violence Love Rust Salt Gluttony Sleep Thunder Honour Water Crime History Strategy Commerce Magic Medicine Royalty Legion Corruption Undeath Bronze Copper Ambition Devotion Torment Suffering".split(" "));
    const mixBad = w => MIX_OUT.has(w) || NO_THING.test(w) || isAdjective(w) || KIN_DULL.test(w) || STATS.test(w) || NOT_THING.test(w) || (/(?:ate|ify|ise|ize|able|ible|proof|ward)$/.test(w) && !/^(?:Fate|Gate|Plate|Slate|Crate|Pirate|Estate|Climate|Chocolate|Mate|Prize|Demise|Paradise|Table|Reward|Steward|Coward|Ward)$/.test(w)) || CLUMSY.test(w) && w.length > 9;
    const mixSeen = new Map();
    // The word a pick goes by, and whether it is someone's name. null: it has no such word
    function mixNoun(e) {
      const t = turnOf(e);
      if (t && t.word) return { w: t.word, name: false };
      const turns = phraseOf(e).length > 0;
      if (!turns && mixSeen.has(e.id)) return mixSeen.get(e.id);
      let out = null;
      if (e.cat === "own") out = { w: e.name, name: true };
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
    function mixWords(e, game) {
      const key = game + "|" + e.id + turnKey(e);
      if (mixAround.has(key)) return mixAround.get(key);
      const all = groupsOf(e, game), strong = all.some(g => g.weight > 10 || g.loud), gs = strong ? all.filter(g => g.kind !== "mood" || g.main) : all, some = (l, ok) => [...new Set(l)].filter(w => okWord(w) && w.length <= 11 && ok(w));
      const out = { n: some(gs.filter(g => g.kind !== "kind" && g.kind !== "theme").flatMap(g => g.n), w => !mixBad(w) && !THEMES.NAMES.has(w)), a: some(gs.filter(g => g.kind !== "kind").flatMap(g => [...g.a, ...g.hues.slice(0, g.a.length ? 1 : 3)]), w => !NOT_THING.test(w)),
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
    const DEEDS = Object.fromEntries(("fire:Burned Scorched Kindled|ignite:Burned Torched|cold:Froze Chilled|freeze:Froze|lightning:Struck|shock:Struck Shocked|poison:Poisoned|curse:Cursed Hexed|chaos:Cursed Corrupted|bleed:Bled|undead:Buried Raised|corpse:Buried Raised|" +
      "minion:Summoned Raised|hunt:Hunted Stalked|bow:Hunted|forge:Forged|sea:Drowned|holy:Blessed|sacrifice:Offered|void:Devoured|night:Haunted|wealth:Stole Bought|heist:Stole|war:Conquered|madness:Haunted|trial:Judged|beast:Devoured|physical:Broke Shattered|slam:Shattered Broke|" +
      "sword:Cleaved|axe:Cleaved|dagger:Stabbed|trap:Snared|time:Outlived|oath:Swore|storm:Struck|leech:Drained|rage:Broke|explode:Shattered|betrayal:Betrayed|vaal:Corrupted|nature:Entangled|spirit:Haunted|fate:Foretold|royal:Crowned|sun:Blinded").split("|").map(x => x.split(":")).map(([k, v]) => [k, v.split(" ")]));
    const NOT_DEED = /^(?:Raining|Bled|Swore|Resolute)$/;
    /* What this very thing does, by its name: a Chaos Orb rerolls, a Mirror copies, Leap Slam slams. past(=done to it, if that is another word)/order */
    const THING_DEEDS = [
      ["currency", "Chaos Orb:Rerolled/Reroll|Exalted Orb:Exalted/Exalt Slammed/Slam|Mirror of Kalandra:Mirrored/Mirror Copied/Copy|Annulment:Annulled/Annul|Vaal Orb:Corrupted/Corrupt|Scouring:Scoured/Scour|Transmutation:Transmuted/Transmute|Alchemy:Transmuted/Transmute|Alteration:Altered/Alter|Regal:Crowned/Crown|Blessed Orb:Blessed/Bless|Orb of Chance:Gambled/Gamble|Fusing:Linked/Link|Jeweller:Socketed/Socket|Chromatic:Painted/Paint|Fracturing:Fractured/Fracture|Regret:Regretted/Regret|Unmaking:Undid=Undone/Undo|Binding:Bound/Bind|Awakener's Orb:Merged/Merge|Whetstone:Sharpened/Sharpen|Armourer:Mended/Mend"],
      ["boss god", "Sirus:Erased/Erase|The Shaper:Shaped/Shape|The Elder:Consumed/Consume|Kitava:Devoured/Devour|Atziri:Sacrificed/Sacrifice|Izaro:Tested/Test Judged/Judge|Malachai:Corrupted/Corrupt|Piety:Dissected/Dissect|Doedre:Cursed/Curse|Maligaro:Dissected/Dissect|Brutus:Crushed/Crush|Merveil:Lured/Lure Drowned/Drown|Innocence:Cleansed/Cleanse|Sin:Tempted/Tempt|The Maven:Witnessed/Witness|Catarina:Raised/Raise|The Searing Exarch:Scorched/Scorch|The Eater of Worlds:Consumed/Consume|Arakaali:Ensnared/Ensnare|Solaris:Blinded/Blind|Tukohama:Conquered/Conquer|Hinekora:Foretold/Foretell|Esh:Struck/Strike|Tul:Froze=Frozen/Freeze|Xoph:Burned/Burn|Uul-Netol:Crushed/Crush|Abberath:Trampled/Trample|Gruthkul:Crushed/Crush|The Brine King:Drowned/Drown|Shakari:Stung/Sting|The Trialmaster:Tested/Test|Arbiter of Ash:Scorched/Scorch"],
      ["skill support notable unique", "Cyclone:Spun/Spin|Slam:Slammed/Slam|Shot:Shot/Shoot|Arrow:Pierced/Pierce Shot/Shoot|Barrage:Shot/Shoot|Strike:Struck/Strike|Trap:Trapped/Trap|Brand:Branded/Brand|Mark:Marked/Mark|Raise:Raised/Raise|Summon:Summoned/Summon|Detonate:Detonated/Detonate|Explosi:Detonated/Detonate|Cleave:Cleaved/Cleave|Reave:Reaved/Reave|Sunder:Sundered/Sunder|Spear:Skewered/Skewer Speared/Spear|Shield:Bashed/Bash|Chain:Chained/Chain|Drain:Drained/Drain|Contagion:Infected/Infect|Blight:Blighted/Blight|Slash:Slashed/Slash|Rake:Raked/Rake|Stomp:Stomped/Stomp|Maul:Mauled/Maul|Pounce:Pounced/Pounce|Wither:Withered/Wither|Smite:Smote=Smitten/Smite|Flay:Flayed/Flay|Reap:Reaped/Reap|Sacrifice:Sacrificed/Sacrifice|Impal:Impaled/Impale|Storm:Struck/Strike|Hammer:Hammered/Hammer|Boulder:Crushed/Crush|Rend:Rent/Rend|Frost:Froze=Frozen/Freeze|Fire:Burned/Burn|Poison:Poisoned/Poison|Haunt:Haunted/Haunt|Betray:Betrayed/Betray|Steal:Stole=Stolen/Steal|Whirl:Spun/Spin|Tornado:Scattered/Scatter|Earthquake:Shattered/Shatter|Bite:Devoured/Devour"]
    ].map(([cats, l]) => [cats.split(" "), l.split("|").map(x => { const at = x.lastIndexOf(":"); return [new RegExp("\\b" + x.slice(0, at)), x.slice(at + 1).split(" ").map(d => { const [p, b] = d.split("/"), [past, done] = p.split("="); return { past, done: done || past, base: b }; })]; })]);
    const thingDeeds = new Map();
    function ownDeeds(e) {
      if (!thingDeeds.has(e.id)) thingDeeds.set(e.id, THING_DEEDS.filter(([cats]) => cats.includes(e.cat)).flatMap(([, l]) => l.filter(([re]) => re.test(e.name)).flatMap(x => x[1])).filter(d => d.past !== "Pounced"));
      return thingDeeds.get(e.id);
    }
    // What a pick does to others: fire burns, a grave buries
    function mixDeeds(e) { const mine = ownDeeds(e); const a = activeOf(e), l = a && a.did.length ? a.did : e.themes.flatMap(t => DEEDS[t.replace("#", "")] || []); const all = l.filter(w => okWord(w) && !NOT_DEED.test(w)); return mine.length && (!all.length || Math.random() < 0.6) ? mine.map(d => d.past) : all; }
    const FOES = "fire cold|fire sea|fire nature|holy chaos|holy undead|holy void|sun night|templar vaal|karui templar|nature undead|war holy".split("|").map(x => x.split(" ")), FOE_DEEDS = ["Defied", "Outlived", "Swallowed", "Tamed", "Doused", "Feared"];
    const mixOf = (w, name) => (name || (isPlural(w) && !/^(?:Atlas|Chaos)$/.test(w)) || MIX_MASS.has(w) || OF_HELD.has(w.toLowerCase()) || UNCOUNTED.test(w) ? "Of" : "OfThe") + w;
    const ownerForm = w => (/s$/.test(w) ? w : w + "s");
    // Fire burning fire: both words say the same element. KitavaTorchedFire, SearingEmber
    const ELEMENTS = [/^(?:Fire|Flam|Burn|Torch|Scorch|Sear|Blaz|Smok|Smould|Kindl|Crem|Char|Ember|Ash|Pyre|Cinder|Inferno|Bonfire|Wildfire|Furnace|Hearth|Brimstone|Heat|Coal|Soot|Beacon|Kiln|Magma|Volcan|Molten|Ignit|Arson|Candle|Bak|Roast|Sizzl|Firebrand|Campfire)/, /^(?:Cold|Frost|Ice|Icy|Rime|Winter|Glaci|Blizzard|Hail|Snow|Icicle|Permafrost|Hoarfrost|Tundra|Sleet|Avalanche|Shiver|Freez|Froz|Chill|Numb|Frigid)/, /^(?:Lightning|Thunder|Shock|Struck|Storm|Spark|Charged|Crackl|Tempest|Volt|Electr|Static)/, /^(?:Blood|Bloodied|Bled|Bleed|Gore|Vein|Sanguine|Ichor|Haemo)/, /^(?:Venom|Poison|Tox|Fester|Blight|Plague|Rot|Decay|Wither|Corrupt|Corrod)/],
      sameElement = (a, b) => ELEMENTS.some(r => r.test(a) && r.test(b));
    // words: [word, whose it is, true if it is only related to it], in the order they are said. null when it doesn't fit, repeats itself or has been seen
    function mixName(kind, name, words, recent, set) {      // set: they are meant to say the same sort of thing
      if (name.length > MAX_LEN || recent.has(name.toLowerCase())) return null;
      if (!set) for (let i = 0; i < words.length; i++) for (let j = i + 1; j < words.length; j++) if (sameElement(words[i][0], words[j][0]) || sameSaid(words[i][0], words[j][0]) || sameSaid(words[j][0], words[i][0])) return null;
      const used = new Set(), parts = words.map(([w, src, kin]) => { while (src && used.has(src.id)) src = twinOf(src); if (src) used.add(src.id); return { w, pos: "n", src, kin }; });
      if (!valid(name, set ? parts.filter((p, i) => parts.findIndex(q => q.w === p.w) === i) : parts, {})) return null;
      const link = x => (x ? { id: (x.real ? x.real.real || x.real : x).id, name: x.name, cat: x.cat } : null);
      return { name, template: "mix-" + kind, pattern: null, parts: parts.map(p => ({ word: p.w, source: link(p.src), ...(p.kin ? { kin: true } : {}) })), variants: variants(name, splitCamel(name), { id: "title-of-the" }) };
    }
    const shuffled = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
    // A noun for a pick: its own name, or (if it need not be there by name) a word around it
    function mixThing(e, game, near) {
      const o = mixNoun(e), n = MIX_KEEP.has(e.cat) ? [] : mixWords(e, game).n;
      return o && (!n.length || Math.random() < near) ? o : n.length ? { w: pick(n), name: false } : null;
    }
    const MIX = {
      // The quality of one, the thing of another, and the third it belongs to. With two picks the capsule gives the quality
      image(c) {
        let [x, y, z] = shuffled(c.picks);
        if (z && !MIX_KEEP.has(y.cat) && (MIX_KEEP.has(z.cat) || !mixWords(z, c.game).a.length)) [y, z] = [z, y];      // the one with describing words describes
        const o = mixNoun(x);
        if (!o) return null;
        if (!z && !c.capsule) return null;
        const side = z ? null : classSide(c.eyes, c.game), looks = z ? (MIX_KEEP.has(z.cat) ? [] : mixWords(z, c.game).a) : side.a.filter(okWord), t = y ? mixThing(y, c.game, 0.6) : null;
        if (!t || (t.name && y.cat !== "unique")) return null;
        if (z && (!looks.length || Math.random() < 0.18)) {      // two things in one: TuskTotemOfKitava
          const f = mixThing(z, c.game, 0.5);
          if (!f || f.name) return null;
          const all = [[f.w, z], [t.w, y], [o.w, x]], both = Math.random() < 0.65 && mixName("image", f.w + "And" + t.w + mixOf(o.w, o.name), all, c.recent);      // TuskAndTotemOfKitava when it fits
          return both || (f.w.length + t.w.length <= 12 && f.w.length <= 7 && !/s$/.test(f.w) ? mixName("image", f.w + t.w + mixOf(o.w, o.name), all, c.recent) : null);
        }
        if (!looks.length) return null;
        const a = pick(looks), src = z || side.src(a);
        if (!src) return null;
        if (o.name && Math.random() < 0.45) return mixName("image", ownerForm(o.w) + a + t.w, [[o.w, x], [a, src], [t.w, y]], c.recent);      // KitavasBloodredCyclone
        return mixName("image", a + t.w + mixOf(o.w, o.name), [[a, src], [t.w, y], [o.w, x]], c.recent);
      },
      // One does what the other is about to the third: fire burns. Without a third the capsule does it; two that are opposites need no other verb
      deed(c) {
        const l = shuffled(c.picks), who = l.find(e => ["god", "boss", "beast", "own"].includes(e.cat) && mixNoun(e));
        if (l.length === 2 && !c.capsule || l.length === 2 && Math.random() < 0.25) {
          const has = (e, t) => e.themes.includes(t), foes = FOES.map(([p, q]) => [l.find(e => has(e, p) && !has(e, q)), l.find(e => has(e, q) && !has(e, p))]).find(([p, q]) => p && q);
          if (!foes) return null;
          const [x, y] = shuffled(foes), a = mixThing(x, c.game, 0.7), b = mixThing(y, c.game, 0.7);
          return a && b ? mixName("deed", a.w + pick(FOE_DEEDS) + b.w, [[a.w, x], [b.w, y]], c.recent) : null;
        }
        const rest = l.length > 2 ? l.filter(e => e !== who) : l, v = rest.find(e => !MIX_KEEP.has(e.cat) && mixDeeds(e).length), y = rest.find(e => e !== v);
        if (!v || !y || (l.length > 2 && !who)) return null;
        const b = mixThing(y, c.game, 0.65), p = who && l.length > 2 ? null : THEMES.patronOf(c.eyes, c.game), titles = p ? p.titles.filter(okWord) : [], did = pick(mixDeeds(v));
        const side = l.length > 2 || !curClass || Math.random() < 0.3 ? null : classSide(c.eyes, c.game), by = side && (side.who.length && Math.random() < 0.4 ? pick(side.who) : pick(side.n.filter(w => okWord(w) && !isPlural(w)).concat("")));      // GeonorIgnitedPal, TheRitualistIgnitedPal
        const a = by ? { w: by, name: false, src: side.src(by) } : l.length > 2 ? { ...mixNoun(who), src: who } : titles.length ? { w: pick(titles), name: false, src: capsuleSrc(c.eyes) } : null;
        if (!a || !b || !a.src) return null;
        const all = [[a.w, a.src], [did, v], [b.w, y]], head = (a.name || THEMES.NAMES.has(a.w) ? "" : "The") + a.w + did, the = mixOf(b.w, b.name).length > b.w.length + 2;
        return (the && Math.random() < 0.6 && mixName("deed", head + "The" + b.w, all, c.recent)) || mixName("deed", head + b.w, all, c.recent);
      },
      // A relative stands in for one pick while another keeps its name: BlackheartVortex, BurningVortexOfBlackheart
      swap(c) {
        const [x, y] = shuffled(c.picks), o = mixNoun(y);
        if (!o || MIX_KEEP.has(x.cat)) return null;
        const kin = siblings(x, c.game).map(kinWord).filter(w => w && !mixBad(w) && !THEMES.NAMES.has(w));
        if (kin.length < (x.cat === "skill" ? 1 : 3)) return null;      // with only one or two the same name keeps coming back
        const k = pick(kin), a = mixWords(x, c.game).a;
        if (!a.length && x.cat === "skill" && o.w.length + k.length < 19) return mixName("swap", o.name ? ownerForm(o.w) + k : o.w + k, [[o.w, y], [k, x, true]], c.recent);      // a skill's relatives do the same thing: Whirlwind for Cyclone
        if (!a.length) return null;      // any other relative alone says too little
        const q = pick(a); if (o.name && Math.random() < 0.45) return mixName("swap", ownerForm(o.w) + q + k, [[o.w, y], [q, x], [k, x, true]], c.recent); return mixName("swap", q + k + mixOf(o.w, o.name), [[q, x], [k, x, true], [o.w, y]], c.recent);
      },
      // Someone close to one pick owns the other: KaomsAegis
      heir(c) {
        const [x, y] = shuffled(c.picks), o = mixNoun(y);
        if (!o || o.name || MIX_KEEP.has(x.cat)) return null;
        const kin = siblings(x, c.game).map(kinWord).filter(w => w && THEMES.NAMES.has(w) && w.length <= 11);
        if (!kin.length) return null;
        const k = pick(kin), z = c.picks.find(e => e !== x && e !== y), from = z || x, a = MIX_KEEP.has(from.cat) ? [] : mixWords(from, c.game).a;
        if (a.length) { const q = pick(a); return mixName("heir", ownerForm(k) + q + o.w, [[k, x, true], [q, from], [o.w, y]], c.recent); }
        return null;
      },
      // Where two picks meet: sacrifice and fire make a pyre, and a third may own it
      meet(c) {
        const [x, y, z] = shuffled(c.picks), owner = z || x, o = mixNoun(owner), l = THEMES.bridge(x.themes, y.themes).filter(w => okWord(w) && !THEMES.NAMES.has(w) && !mixBad(w));
        if (!o || !l.length || MIX_KEEP.has(y.cat) || (z && MIX_KEEP.has(x.cat))) return null;
        const w = pick(l), a = mixWords(y, c.game).a;
        if (!a.length) return null;
        const q = pick(a);
        return o.name && Math.random() < 0.45 ? mixName("meet", ownerForm(o.w) + q + w, [[o.w, owner], [q, y], [w, x, true]], c.recent) : mixName("meet", q + w + mixOf(o.w, o.name), [[q, y], [w, x, true], [o.w, owner]], c.recent);
      },
      // Somebody, what they wear and what they are: PalTheRubyOracle, PalOfRubyAndRaven, RubyAndRavenOfPal
      bond(c) {
        const [x, y, z] = c.picks.slice().sort((p, q) => (q.cat === "own") - (p.cat === "own") || MIX_KEEP.has(q.cat) - MIX_KEEP.has(p.cat)), o = mixNoun(x);
        if (!o || (!z && !c.capsule)) return null;
        // Two names and a thing: KitavasVortexOfPal, PalTheVortexOfKitava
        const n2 = [y, z].filter(Boolean).find(e => { const m = mixNoun(e); return m && (m.name || MIX_KEEP.has(e.cat)); });
        if (n2 && (z || !o.name || y.cat !== "unique" || Math.random() < 0.55)) {
          const m = mixNoun(n2), r = [y, z].find(e => e && e !== n2), cw = r ? mixWords(r, c.game) : classSide(c.eyes, c.game), rs = w => r || cw.src(w), rn = r && mixNoun(r), t = pick(cw.n.filter(w => okWord(w) && !THEMES.NAMES.has(w)).concat(rn && !rn.name ? [rn.w, rn.w] : [])), a = pick(cw.a.filter(okWord)), [p, q] = shuffled([[o.w, x], [m.w, n2]]);
          const l = [t && [ownerForm(p[0]) + t + "Of" + q[0], [p, [t, rs(t)], q], 3], t && MIX_KEEP.has(p[1].cat) && [p[0] + "The" + t + "Of" + q[0], [p, [t, rs(t)], q], 1.5], t && [t + "Of" + p[0] + "And" + q[0], [[t, rs(t)], p, q], 1], t && [p[0] + q[0] + t, [p, q, [t, rs(t)]], 1], a && [a + p[0] + "Of" + q[0], [[a, rs(a)], p, q], 1.5], a && [p[0] + "And" + a + q[0], [p, [a, rs(a)], q], 1.5], a && [ownerForm(p[0]) + a + q[0], [p, [a, rs(a)], q], 2]].filter(w => w && w[0].length <= MAX_LEN);
          if (!r && cw.who.length) {
            const g = pick(cw.who), on = [g, rs(g)], [me, it] = MIX_KEEP.has(p[1].cat) ? [p, q] : [q, p];
            l.push(...[[ownerForm(g) + it[0] + me[0], [on, it, me], 2.4], [me[0] + ownerForm(g) + it[0], [me, on, it], 1.4], [me[0] + it[0] + "Of" + g, [me, it, on], 1.6]].filter(w => w[0].length <= MAX_LEN));
          }
          if (!l.length) return null;
          const [name, words] = pickWeighted(l, w => w[2]);
          return mixName("bond", name, words, c.recent);
        }
        if (!o.name) return null;
        const t = mixThing(y, c.game, 0.35), src = z || capsuleSrc(c.eyes);
        if (!t || t.name && y.cat !== "unique" || !src) return null;
        const p = z ? null : THEMES.patronOf(c.eyes, c.game), cap = z ? null : classSide(c.eyes, c.game), of = w => z || cap.src(w), third = z ? mixThing(z, c.game, 0.4) : { w: pick(cap.n.filter(w => okWord(w) && !THEMES.NAMES.has(w)).concat("")) }, q = third && third.w;
        const who = z ? mixWords(z, c.game).who : (p ? p.titles.filter(w => okWord(w) && !cap.n.includes(w)) : []).concat(c.eyes.split(/[\s-]+/).pop().replace(/^./, l => l.toUpperCase())), w = who.length ? pick(who) : null, role = (y2 => y2.length ? pick(y2) : null)(mixWords(y, c.game).who.concat(mixWords(y, c.game).n.filter(k => /^(?:Mage|Wizard|Sorcerer|Warlock|Magus|Hunter|Stalker|Tracker|Trapper|Huntsman)$/.test(k)))), looks = z ? mixWords(z, c.game).a : cap.a.filter(okWord), a = looks.length ? pick(looks) : null, mineA = mixWords(y, c.game).a, look = !z && mineA.length ? pick(mineA) : null, full = !z && cap.whole.length ? pick(cap.whole) : null;
        const ways = [
          w && [o.w + "The" + t.w + w, [[o.w, x], [t.w, y], [w, src]], 3], w && [t.w + w + o.w, [[t.w, y], [w, src], [o.w, x]], 1.5],
          a && role && [o.w + "The" + a + role, [[o.w, x], [a, of(a)], [role, y]], 2],
          q && [o.w + "Of" + t.w + "And" + q, [[o.w, x], [t.w, y], [q, of(q)]], 1.2], q && [t.w + "And" + q + "Of" + o.w, [[t.w, y], [q, of(q)], [o.w, x]], 1], q && [ownerForm(o.w) + t.w + "And" + q, [[o.w, x], [t.w, y], [q, of(q)]], 1.2],
          // FrozenApocalypseOfPal: the passive as the thing; JadePainAttunementPal: all of it
          q && look && [look + q + "Of" + o.w, [[look, y], [q, of(q)], [o.w, x]], 2], q && look && [ownerForm(o.w) + look + q, [[o.w, x], [look, y], [q, of(q)]], 2],
          !z && cap.who.length && (g => [ownerForm(g) + t.w + o.w, [[g, of(g)], [t.w, y], [o.w, x]], 2.5])(pick(cap.who)), !z && cap.who.length && (g => [ownerForm(o.w) + t.w + "Of" + g, [[o.w, x], [t.w, y], [g, of(g)]], 2])(pick(cap.who)),
          full && [t.w + full + o.w, [[t.w, y], [full, of(full)], [o.w, x]], 3], full && [o.w + t.w + full, [[o.w, x], [t.w, y], [full, of(full)]], 2],
          q && !third.name && [o.w + pick(["Between", "Beyond", "With"]) + t.w + "And" + q, [[o.w, x], [t.w, y], [q, of(q)]], 0.7]
        ].filter(l => l && l[0].length <= MAX_LEN);
        if (!ways.length) return null;
        const [name, words] = pickWeighted(ways, l => l[2]);
        return mixName("bond", name, words, c.recent);
      },
      // The thing of one and the trade of the other: StarWrecker
      maker(c) {
        const [x, y] = shuffled(c.picks), o = mixThing(x, c.game, 0.75), who = MIX_KEEP.has(y.cat) ? [] : mixWords(y, c.game).who;
        if (!o || !who.length) return null;
        const w = pick(who), one = /[^s]s$/.test(o.w) && !o.name ? o.w.slice(0, -1) : o.w;
        return o.w.length + w.length > 18 ? null : mixName("maker", (!o.name && Math.random() < 0.3 ? "The" : "") + (isPlural(o.w) ? one : o.w) + w, [[isPlural(o.w) ? one : o.w, x], [w, y]], c.recent);
      }
    };
