    /* ---------- Vaal it: corrupt a name ---------- */
    // One of these happens, now and then two, like a Vaal Orb's outcomes. What happens is chaos; where the words land is not.
    // Vaal-touched forms, so the drop reads as something that happened to the name: [word, what touched it]
    const VAAL_WORDS = [
      ["Vaal", "Vaal"], ["Vaalish", "Vaal"], ["VaalTouched", "Vaal"],
      ["Atziris", "Atziri"], ["AtzirisOwn", "Atziri"], ["AtziriApproved", "Atziri"],
      ["Bloodied", "Blood"], ["Bloodsoaked", "Blood"], ["Bloodbound", "Blood"],
      ["Sacrificed", "Sacrifice"], ["Offered", "Sacrifice"], ["Sacrificial", "Sacrifice"],
      ["Chaotic", "Chaos"], ["Chaosborn", "Chaos"], ["Chaostouched", "Chaos"],
      ["Voided", "Void"], ["Voidborn", "Void"], ["Voidtouched", "Void"], ["Hollowed", "Void"],
      ["Doomed", "Doom"], ["Doombound", "Doom"], ["Fated", "Doom"],
      ["Abyssal", "Abyss"], ["Abyssborn", "Abyss"], ["Abysstouched", "Abyss"],
      ["Sinned", "Sin"], ["Sinner", "Sin"], ["Sins", "Sin"], ["Sinful", "Sin"], ["Sinborn", "Sin"]];
    // Disaster words share the Vaal word pool: Corrupted is just one of them
    const VAAL_DISASTERS = ["Corrupted", "Destroyed", "Broken", "Shattered", "Deleted", "Bricked", "Ruined", "Wrecked",
      "Obliterated", "Annihilated", "Desecrated", "Defiled", "Cursed", "Mangled", "Scrambled", "Garbled",
      "Glitched", "Rugged", "Crashed", "RolledBack", "Desynced", "Consumed", "Unmade", "Undone",
      "Botched", "Scuffed", "Cooked", "Fried", "Melted", "TornApart", "Imploded", "Exploded", "Erased", "Wiped", "Bugged",
      "Hexed", "Blighted", "Disconnected", "Gone", "Dust", "Ashes", "Rubble", "Wreckage", "Ruins", "Oops", "Unlucky",
      "NoRefunds", "Rip", "Gg", "Lost", "Kaput", "Totalled", "Nuked", "Vaporised", "Unravelled", "Splintered", "Fractured"];
    // Words that say nothing once the rest of the name is gone
    const VAAL_FILLER = /^(The|And|For|With|From|Into|Was|Were|Are|Has|Have|Had|Did|Does|Not|But|Than|Then|That|This|These|Those|Too|Very|Just|Only|Will|Would|Can|Cant|Dont|Wont|Its|Ill|Ive|You|Your|Youre|His|Her|Him|She|They|Them|Their|Our|What|Where|When|Who|Why|How|All|Any|Some|Out|Off|Before|After|Over|Under|Beyond|Between|Enough|Again|Said|Says|Say|There|Here|Been|Being|Another|Apart)$/;
    const VAAL_OPS = [
      // fussy ones weigh more, so that what comes out is close to even; counting is the favourite
      ["swap", 0.8], ["add", 0.9], ["reverse", 2], ["shuffle", 1.4], ["remove", 1.8], ["vaal", 0.9], ["count", 1.5], ["mirror", 0.9], ["purge", 0.9], ["vowels", 1.5],
      ["rare", 0.6], ["implicit", 0.7], ["level", 0.7], ["splice", 2.5], ["heads", 2], ["opposite", 0.9],
      ["reroll", 1], ["kin", 1],      // kin: a word that stands for something becomes another of its words
      ["nothing", 0.05]     // rarer, so the button doesn't feel broken
    ];
    // Turned into a random rare: the two halves of a rare item's name
    const RARE_FIRST = ("Agony Apocalypse Beast Behemoth Blight Blood Bramble Brimstone Brood Carrion Cataclysm Corpse Damnation Death Demon Dire " +
      "Dragon Dread Doom Dusk Eagle Empyrean Fate Foe Gale Ghoul Gloom Glyph Golem Grim Hate Havoc Honour Horror Hypnotic Kraken Loath Maelstrom " +
      "Mind Miracle Morbid Oblivion Onslaught Pain Pandemonium Phoenix Plague Rage Rapture Rune Skull Soul Sorrow Spirit Storm Tempest Torment " +
      "Vengeance Victory Viper Vortex Woe Wrath").split(" ");
    const RARE_LAST = ("Bane Bite Song Weaver Roar Grasp Grip Knuckle Veil Crown Shell Hide Spark Loop Coil Whorl Star Scratch Edge Thirst Barb " +
      "Shard Needle Thorn Horn Knell Call Mangler Mark Tread Track Span Stride Trail Fist Clasp Visage Cloak Ward Lash").split(" ");
    // Corrupted implicits: [name part, what the item would say, goes in front, only in this game]
    const IMPLICITS = [["PlusOne", "+1 to level of socketed gems"], ["PlusTwo", "+2 to level of socketed gems"], ["Unfreezable", "cannot be frozen", 1],
      ["Unpoisonable", "cannot be poisoned", 1], ["Culling", "culling strike", 1], ["ExtraCurse", "an additional curse"], ["MoveSpeed", "increased movement speed"],
      ["Onslaught", "onslaught on kill", 1], ["MaxRes", "+1% to maximum resistances"], ["ExtraSocket", "an extra socket", 0, "2"], ["PlusOneCharge", "+1 to maximum charges"],
      ["Hasted", "grants haste", 1], ["Unstunnable", "cannot be stunned", 1]];
    const FLIPS = new Map();
    ("Holy Unholy|Fire Ice|Flame Frost|Burning Frozen|Life Death|Living Dead|Light Dark|Day Night|Sun Moon|Dawn Dusk|Order Chaos|Hot Cold|King Peasant|" +
      "Queen Peasant|Lord Servant|God Mortal|Saint Sinner|Angel Demon|Hero Villain|Big Tiny|Giant Dwarf|Little Huge|Old New|Ancient Modern|Young Old|" +
      "First Last|Never Always|Everything Nothing|Everyone Nobody|All None|Rich Broke|Lucky Unlucky|Good Evil|Bad Good|Best Worst|Strong Weak|Fast Slow|" +
      "Swift Sluggish|Brave Cowardly|Love Hate|War Peace|Blood Water|Iron Paper|Steel Tinfoil|Stone Sand|Storm Calm|Heaven Hell|High Low|Up Down|" +
      "Left Right|Hard Soft|Sharp Blunt|Silent Loud|Lost Found|Broken Fixed|Bricked Mirrored|Cursed Blessed|Eternal Temporary|Immortal Mortal|" +
      "Great Average|Mighty Feeble|Wise Foolish|Sacred Profane|Pure Tainted|Black White|Red Blue|Empty Full|Win Lose|Buy Sell|Alive Dead|Kill Heal|" +
      "Before After|With Without|Yes No|My Your|Alone Together|Wolf Sheep|Lion Mouse|Dragon Lizard|Rage Serenity|Fury Patience|Pain Comfort|Sorrow Joy|" +
      "Fear Courage|Shadow Light|Winter Summer|Rise Fall|Born Buried|More Less|Too Not|Doom Hope|Ruin Repair|Thunder Whisper|Mountain Molehill|Witch Priest")
      .split("|").forEach(p => { const [a, b] = p.split(" "); if (!FLIPS.has(a)) FLIPS.set(a, b); if (!FLIPS.has(b)) FLIPS.set(b, a); });
    // Splicing and swapping letters can spell things nobody meant
    const RUDE = /fuc?k|shit|cunt|nig+[aeu]|fag|rapis|rape|cum|dick|cock|penis|vagin|puss[yi]|slut|whore|twat|wank|tits|anal|anus|porn|nazi|retard|kike|spic|chink|coon|paki|tran+y|dyke/i;
    const realWords = new Set();
    yield;
    for (const e of entries) { realWords.add(e.full.toLowerCase()); for (const t of e.tokens) realWords.add(t.w.toLowerCase()); }
    // ShadowReaper -> Shaper: the start of one word runs into the end of the next, on a shared letter when there is one
    function spliceWords(a, b, tight) {
      const x = a.toLowerCase(), y = b.toLowerCase(), shared = [];
      for (let k = Math.min(x.length, y.length) - 2; k >= (tight ? 2 : 1); k--) if (x.endsWith(y.slice(0, k)) && sayable(x + y.slice(k))) return cap(x + y.slice(k));
      if (tight) return null;                             // a looser blend only when it is the whole name
      for (let i = Math.max(3, Math.ceil(x.length * 0.6)); i < x.length; i++) for (let j = 1; j <= Math.min(y.length - 3, Math.floor(y.length * 0.5)); j++) {
        const out = x.slice(0, i) + y.slice(j);
        if (out.length < 5 || out.length > 12 || !sayable(out) || out.includes(x) || out.includes(y) || realWords.has(out)) continue;
        if (/[^aeiouy]{4}|[aeiou]{3}|(.)\1\1/.test(out)) continue;
        if (x[i - 1] === y[j - 1]) shared.push(out);
        
      }
      return shared.length ? cap(pick(shared)) : null;
    }
    // BoneCrusher -> CroneBusher: two words trade their opening consonants
    function swapHeads(a, b) {
      const A = /^([^aeiou]*)(.*)$/.exec(a.toLowerCase()), B = /^([^aeiou]*)(.*)$/.exec(b.toLowerCase());
      if (A[1] === B[1] || A[2].length < 2 || B[2].length < 2) return null;
      return [cap(B[1] + A[2]), cap(A[1] + B[2])];
    }
    /* What a corruption can lean on: which words of a name are things, names or describing words, so the chaos lands
       where it still reads as a name. Verbs and little words are left alone. */
    const VAAL_KINDS = new Map();
    yield;
    for (const e of entries) for (const t of e.tokens) {
      if (t.quote || t.loose || t.silly || !/^[A-Z][a-z]{2,}$/.test(t.w) || !/^[nap]$/.test(t.pos)) continue;
      const c = VAAL_KINDS.get(t.w) || { n: 0, a: 0, p: 0 };
      c[t.pos]++; VAAL_KINDS.set(t.w, c);
    }
    const NUMBER = /^(Zero|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Twelve|Nineteen|Twenty|Ninety|Hundred|Thousand|Million|Double|Triple|Half|Twin|Both|Many|First|Second|Third|Fourth|Fifth|Sixth|Seventh|Ninth|Tenth|Hundredth|Last|Final|Next|Once|Twice)$/;
    const NEVER_A_THING = new Set((VERBS.join(" ") + " Need Needs Want Wants Like Likes Love Loves Hate Hates Says Said Went Goes Comes Come Take Took Takes Make Makes Made Get Gets Got Give Gave Eat Eats Ate See Sees Saw " +
      "Stand Stands Sold Sell Buy Bought Read Reads Work Works Run Runs Roll Rolls Kill Kills Killed Died Dies Die Live Lives Lived Bled Wept Knelt Kneel Blame Mind Trust Fear Fears Ask Tell Told Left Feel Feels Keep Keeps " +
      "Never Always Still Even More Most Much Less Now Then Yes Please Pls Later Soon Today Maybe Too Good Bad Better Best Worse Worst Way Back Only Indeed Actually Technically Literally Totally Basically Survive Survived Join Joined " +
      "Burn Watch Sleep Howl Right Wrong Ready Bae Bait Is Be In On At By Per Every Each Until Without Within Against Among Through Like As If So Or No To Am Do Did Doing Being Going Need Whose Which One Everyone Nobody Someone Everything Nothing Something Anything Himself Myself Yourself").split(" "));
    const OBJECT_NEXT = /^(A|An|My|Your|Our|His|Her|Their|It|Another|Me|Him|Them|You|This|That)$/, VERB_AFTER = /^(I|We|You|He|She|They|To|Will|Dont|Cant|Wont|Can|Would|Did|Lets|Just|Must|Should)$/;
    const vaalBase = x => /s$/.test(x) && !VAAL_KINDS.has(x) && VAAL_KINDS.has(x.slice(0, -1)) ? x.slice(0, -1) : x;
    // n a thing, p somebody or somewhere, a a describing word, null anything best left alone
    function vaalKind(w, j) {
      const x = w[j];
      if (!x || x.length < 3 || VAAL_FILLER.test(x) || NUMBER.test(x) || NEVER_A_THING.has(x)) return null;
      if (j && VERB_AFTER.test(w[j - 1])) return null;
      const c = VAAL_KINDS.get(vaalBase(x));
      let k = c ? (c.p >= c.n && c.p >= c.a ? "p" : c.a > c.n * 1.5 ? "a" : "n") : /(ed|less|ful|ous|ish|born|bound|able)$/.test(x) ? "a" : null;
      if (k !== "p" && w[j + 1] && (OBJECT_NEXT.test(w[j + 1]) || (w[j + 1] === "The" && !/^(Dust|Ashes)$/.test(x)))) k = null;
      // a name with no word the game knows still has something in it: its last word
      if (!k && j === w.length - 1 && x.length > 3 && !w.some(y => VAAL_KINDS.has(vaalBase(y)))) k = "n";
      return k;
    }
    const things = w => w.map((_, j) => j).filter(j => /[np]/.test(vaalKind(w, j) || ""));
    const owns = (w, j) => vaalBase(w[j]) !== w[j] && !!vaalKind(w, j + 1);          // Barans in BaransSecret
    const DANGLING = /^(Of|The|And|For|With|From|To|A|An|My|Your|Our|His|Her|Their|Per|Than|In|On|At|Is|Are|Was|Were|By|Into|Every|Under|Between|As|Or|But|Another|Without|Has|Have|Its|Among|Against|Not|No|Too|Very|Before|After|Beyond|Versus)$/;
    const NO_START = /^(Of|And|Than|Or|By|Per|But|Is|Are|Was|Were|Has|Have|Be|Been|Too|Enough)$/, NO_LINK = /^(Of|And|Is|Are|Was|Were|Than|Per|Or|Has|Have|But|By|Too)$/;
    const LINKS = /^(Of|The|And|A|An|My|Your|For|With|Per|Than|Every|From|To|In|By|Another|No|Or)$/;
    // Would somebody have typed this on purpose?
    function reads2(w) {
      if (w.length > 1 && /^(A|An|My|Your|Another|Every)$/.test(w[w.length - 2]) && vaalKind(w, w.length - 1) === "a") return false;
      if (!w.length || DANGLING.test(w[w.length - 1]) || NO_START.test(w[0])) return false;
      for (let j = 0; j + 1 < w.length; j++) {
        if (w[j] === w[j + 1] || (LINKS.test(w[j]) && NO_LINK.test(w[j + 1])) || (/^(The|A|An|My|Your|Another)$/.test(w[j]) && /^(The|A|An|My|Your|Another)$/.test(w[j + 1]))) return false;
        if (w[j + 1] === "Of" && vaalKind(w, j) === "a") return false;
      }
      return true;
    }
    const sized = w => w.join("").length;
    // Every stretch of the name that stands up on its own: ManaComesInNextPatch holds NextPatch
    function stretches(w, room) {
      const out = [];
      for (let a = 0; a < w.length; a++) for (let b = a + 1; b <= w.length; b++) {
        const s = w.slice(a, b);
        if (sized(s) > room || (b - a < w.length && (!/[np]/.test(vaalKind(w, b - 1) || "") || !(vaalKind(w, a) || /^(The|My|Your|No|Every|I)$/.test(w[a]) || NUMBER.test(w[a])) || (a && vaalKind(w, a - 1) && !owns(w, a - 1)) ||
          (b < w.length && vaalKind(w, b)) || (s.length === 1 && vaalBase(s[0]) !== s[0])))) continue;
        if (b - a < w.length && s[0] === "I") continue;
        if (reads2(s) && things(s).length) out.push(s);
      }
      return out;
    }
    // The name itself when there is room, or else one of the longer stretches of it
    function core(w, room) {
      if (sized(w) <= room) return w.slice();
      const all = stretches(w, room).sort((a, b) => sized(b) - sized(a));
      return all.length ? pick(all.slice(0, 2)).slice() : null;
    }
    // Nothing but things, names and what joins them: SmithOfKitava, not WhoNeedsLife
    const plainName = w => w.every((x, j) => vaalKind(w, j) || /^(Of|The|And)$/.test(x)) && !!vaalKind(w, w.length - 1);
    const withoutThe = w => (w[0] === "The" ? w.slice(1) : w);
    const bitsOf = s => s.match(/[A-Z][a-z]*/g);
    // Initials stay in one piece: HR, MTX, QoL
    const vaalWords = s => s.match(/QoL|Mc[A-Z][a-z]+|[A-Z]{2,}(?![a-z])|[A-Z][a-z]*|[a-z]+/g) || [s];
    // A describing word goes right in front of a thing: SmithOfRuinedKitava
    function describe(w, bits) {
      const c = core(w, MAX_LEN - bits.join("").length);
      if (!c) return null;
      const at = things(c).filter(j => !vaalKind(c, j - 1) || owns(c, j - 1));
      if (!at.length) return null;
      const j = pick(at);
      return [...c.slice(0, j), ...bits, ...c.slice(j)];
    }
    const trail = (w, bits, ok) => { const c = core(w, MAX_LEN - bits.join("").length); return c && (!ok || ok(c)) ? [...c, ...bits] : null; };
    const leadWith = (w, bits) => { const c = core(w, MAX_LEN - bits.join("").length); return c && plainName(c) ? [...bits, ...withoutThe(c)] : null; };
    // A touched form or a disaster word, put where that kind of word goes
    function touch(w, v) {
      const bits = bitsOf(v), endsWell = c => /[np]/.test(vaalKind(c, c.length - 1) || "");
      const NOUNS = { Dust: ["ToDust", "DustOf"], Ashes: ["ToAshes", "AshesOf"], Rubble: ["ToRubble", "RubbleOf"], Wreckage: ["WreckageOf"], Ruins: ["InRuins", "RuinsOf"], Sins: ["SinsOf"], Sinner: ["TheSinner"] };
      if (NOUNS[v]) { const f = pick(NOUNS[v]), b = bitsOf(f); return /Of$/.test(f) ? leadWith(w, b) : trail(w, b, plainName); }
      if (/^(Oops|NoRefunds|Gg|Unlucky)$/.test(v)) return Math.random() < 0.4 ? trail(w, bits) : null;    // fits anything, so it would crowd out the rest
      if (/^(Rip|Atziris|AtzirisOwn)$/.test(v)) return leadWith(w, bits);
      if (/^(RolledBack|TornApart|Gone|Kaput|Undone|Unmade|Disconnected|AtziriApproved)$/.test(v)) return trail(w, bits, endsWell);
      return Math.random() < 0.6 || !/(ed|en|born|bound)$/.test(v) ? describe(w, bits) : trail(w, bits, c => endsWell(c) && plainName(c));
    }
    function randomOf(kind, game) {
      const pool = buildPool({ game, cls: "any" });
      for (let i = 0; i < 60; i++) {
        const t = pool[Math.floor(Math.random() * pool.length)];
        if (t && !t.quote && !t.loose && !t.silly && /^[A-Z][a-z]{2,9}$/.test(t.w) && vaalKind([t.w], 0) === kind && !isPlural(t.w) && !(kind === "n" && HEAD_BAD.has(t.w.toLowerCase()))) return t.w;
      }
      return pick(TINY);
    }
    // An ending or a beginning English doesn't have gives a scrambled word away
    const ODD_START = /^(?!(?:[bcfgkp][lr]|[dt]r|dw|tw|s[cklmnpqtw]|s[cpt]r|spl|sh|shr|ch|chr|th|thr|ph|wh|wr|kn|gn|qu|squ|[b-df-hj-np-tv-z]|(?=[aeiouy]))[aeiouy])/;
    const sayable = x => { x = x.toLowerCase(); return !ODD_START.test(x) && !/[^aeiouy]{4}|[aeiou]{3}|(.)\1\1|[jqv]$|[^aeiouylnrsfd][lnrmwj]$|(.)\2[^aeiouy]|q(?!u)|uu|ii|aa[^r]/.test(x) && /[aeiouy]/.test(x); };

    // Something that happens, so it can happen again: WillDieToRenly, MarriedToTul
    const happens = w => !w.includes("Of") && !/^(Again|Alone|Twice|Often|Forever)$/.test(w[w.length - 1]) && (w.some(x => VERB_AFTER.test(x) || (NEVER_A_THING.has(x) && !/^(No|Or|So|By|In|On|At|One|Which|As|Every|Too|Way|Bad|Good|Best|Worst|More|Most|Less|Even|If|Like)$/.test(x))) || (/(ed|old|ept|ent|ied)$/.test(w[0]) && w.length > 2 && !vaalKind(w, 1)));
    const COUNTED = ["Two", "Three", "Five", "Seven", "Nine", "Ten", "Hundred", "Thousand"], TIMES = ["Double", "Triple", "Half"], NTH = ["Second", "Third", "Fifth", "Seventh", "Tenth", "Last"];
    // One thing in the name gets counted: TenSkulls, BaransFifthSecret, DoubleMaelstrom, FearbrandTheThird
    function countIn(w) {
      const out = [], put = (x, how) => { if (sized(x) <= MAX_LEN && x.join("") !== w.join("")) out.push([x, how]); };
      for (const e of things(w)) {
        if (vaalKind(w, e + 1) || owns(w, e)) continue;                               // only the last word of a run is what it is
        let s = e;
        while (s > 0 && vaalKind(w, s - 1) && !owns(w, s - 1)) s--;
        const next = w[e + 1], prev = w[s - 1] || "", x = w[e], run = w.slice(s, e), after = w.slice(e + 1);
        const single = /^(A|An|Another|One|This|That|Every|Each)$/.test(prev), numbered = NUMBER.test(prev), before = w.slice(0, s - (single || numbered ? 1 : 0));
        const free = !next || /^(Of|And|In|On|For|With|From|Per|Under|Over|Before|After|Without|Again|At|Beyond|Among)$/.test(next);
        const lump = UNCOUNTED.test(x) || (vaalKind(w, e) === "a");
        const many = /[^su]s$/.test(x) ? x : plural(x);
        if (free && !lump) for (const n of COUNTED) if (n !== prev) put([...before, n, ...run, many, ...after], n);
        if (prev !== "No" && !(single && prev !== "One")) {
          const lone = !before.length && !/^(The|My|Your)$/.test(prev);
          for (const n of TIMES) if (!/[^su]s$/.test(x) || n === "Double") put([...before, n, ...run, x, ...after], n);
          if (!lump && !/[^su]s$/.test(x)) for (const n of NTH) if (n !== prev && (lone || /^(The|My|Your)$/.test(before[before.length - 1] || "") || owns(w, s - 1))) put([...before, ...(lone ? ["The"] : []), n, ...run, x, ...after], n);
        }
      }
      if (plainName(w) && !w.includes("The") && !w.includes("Of") && /[np]/.test(vaalKind(w, w.length - 1) || "")) for (const n of NTH) for (let k = 0; k < 2; k++) put([...w, "The", n], n);
      if (happens(w) && !w.some(x => NUMBER.test(x))) for (const n of ["Twice", "TenTimes"]) for (let k = 0; k < 3; k++) put([...w, ...bitsOf(n)], n);
      if (!out.length) return null;
      const how = pick([...new Set(out.map(o => o[1]))]), [x] = pick(out.filter(o => o[1] === how));
      return [x, "counted: " + splitCamel(how).join(" ").toLowerCase()];
    }

    const BETWEEN = ["{a}Before{b}", "{a}Or{b}", "No{a}Only{b}", "{a}Versus{b}", "{a}Against{b}", "From{a}To{b}", "Half{a}Half{b}", "{a}Meets{b}", "{a}Beyond{b}", "{a}And{b}", "Neither{a}Nor{b}", "{a}Without{b}"];
