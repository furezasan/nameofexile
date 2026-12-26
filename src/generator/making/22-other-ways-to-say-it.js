    /* ---------- Taken? Try: the same idea in other words, by synonym or by lore, and one that keeps the name ---------- */
    const SYN = new Map();
    yield;
    for (const [, , all] of THEMES.SYNONYMS) for (const w of all) {
      const g = THEMES.SYNONYMS.filter(([first]) => first === w);       // its own group when it leads one
      if (!SYN.has(w)) SYN.set(w, (g.length ? g : THEMES.SYNONYMS.filter(x => x[2].includes(w))).flatMap(x => x[2].concat(x[1])).filter((o, i, l) => o !== w && l.indexOf(o) === i));
    }
    const TAIL = new Map(THEMES.TAILS.flatMap(g => g.map(w => [w, g.filter(o => o !== w)])));
    // The short forms of a skill, keystone or unique: RighteousFire is RF. Those used for more than one thing stay out
    const INITIALS = new Map(), usedFor = new Map();
    yield;
    for (const e of entries) if (["skill", "keystone", "unique"].includes(e.cat)) for (const a of e.alias || []) if (/^[a-z]{2,4}$/.test(a) && a[0] === e.name[0].toLowerCase() && e.name.split(/[\s-]+/).filter(x => !/^(of|the|and)$/i.test(x)).length >= Math.min(a.length, 2) && !/^(as|is|in|us|am|or)$/.test(a)) {
      if (!INITIALS.has(e.full)) INITIALS.set(e.full, a.toUpperCase());
      usedFor.set(a, (usedFor.get(a) || 0) + 1);
    }
    yield;
    for (const [full, a] of INITIALS) if (usedFor.get(a.toLowerCase()) > 1 && !/^(RF|CI|EB|RT|ED|LA|LS|TS|BV|DD|EQ|MOM)$/.test(a)) INITIALS.delete(full);
    { const said = new Map((window.NOE_SHORTHAND || "").split(/[;\r\n]+/).filter(l => l.includes("=")).map(l => l.split("=")[0].replace("~", "")).map(w => [w.toUpperCase(), w])); for (const [full, a] of INITIALS) INITIALS.set(full, said.get(a) || a); }      // AoF, not AOF
    INITIALS.set("MindOverMatter", "MoM");
    // A shared or saved name comes without its sources: its class is read from the name
    const partsOf = r => (r.parts && r.parts.length ? r.parts : byCat.get("class").filter(e => r.name.includes(e.full) && inGameNow(e)).map(e => ({ word: e.full, source: { id: e.id, name: e.name, cat: e.cat } })));
    // "The malice is restoring him" is no Resto, and more than one Pally is Pallies
    const slangFits = (long, short, before, after) => !(/ing$/.test(long) && (/(?:Is|Are|Was|Were|Be|Am|Keep|Keeps)$/.test(before) || /^(?:The|Him|Her|Me|My|You|Your|It|Them|Us|His|Their|Our|A|An)(?![a-z])/.test(after))) && !(/y$/.test(short) && /^s(?![a-z])/.test(after));
    // What a Mixed or Silly name may say short: the SLANG, the plainer ones of SHORTS (Critical, Mercenary), and a class by its nickname. Not Deli and Expo, which only go in front
    const SAID_SHORT = new Map([...window.NOE_SHORTS.filter(([w]) => /^(?:Strength|Dexterity|Intelligence|Evasion|Quarterstaff|Critical|Damage|Accuracy|Experience|Regeneration|Physical|Elemental|Projectile|Projectiles|Ascendancy|Specialist|Reservation|Penetration|Concentration|Concoction|Invulnerability|Invulnerable|Temporary|Executioner|Abomination|Mercenary|Sorceress|Warbringer|Chronomancer|Multiplier|Character|Divine|Kalandra|Hinekora|Mageblood|Headhunter)$/.test(w)), ...window.NOE_SLANG]);
    for (const e of byCat.get("class") || []) if (e.nick && e.nick.length > 3 && !SAID_SHORT.has(e.full)) SAID_SHORT.set(e.full, e.nick);
    const SLANG_USED = { mixed: 0.25, silly: 0.35 };
    // DruidRestoration, now and then, as players would say it: DruidResto. Your own words, locked words, real lines and blends stay as they are
    function slangy(r, opts) {
      const size = opts && opts.size, usual = SLANG_USED[(opts && opts.tone) || "mixed"] || 0;
      if (!r || !r.parts || !(dice() < (size === "long" ? 0 : size === "short" ? usual * 3 : usual)) || /^(?:fore|fused|combo)/.test(r.template)) return r;
      const keep = ownsOf(opts.chips).map(e => e.name).concat((opts.locks || []).map(l => l.w));
      for (const p of r.parts) {
        if (!p.source || !p.word || p.whole || p.source.cat === "quote" || p.source.cat === "own" || !wholeOk(p.word) && !INITIALS.has(p.word)) continue;
        const say = SAID_SHORT.get(p.word) || INITIALS.get(p.word), row = say && [p.word, say], i = row ? r.name.indexOf(p.word) : -1;
        if (i < 0 || r.name.indexOf(p.word, i + 1) >= 0 || keep.some(w => w.includes(p.word))) continue;
        const before = r.name.slice(0, i), after = r.name.slice(i + p.word.length), name = before + row[1] + after;
        if (!/^s?(?![a-z])/.test(after) || !slangFits(row[0], row[1], before, after) || name.length < MIN_LEN || name.includes(row[1] + row[1]) || BAD_ARTICLE.test(name) || blocked(name)) continue;
        if (/[A-Z]$/.test(row[1]) && (/[A-Z]$/.test(before) || /^[A-Z]{2}/.test(after))) continue;      // two sets of initials side by side say nothing
        return { ...r, name, parts: r.parts.map(x => (x === p ? { ...p, word: row[1], ...(wholeOk(p.word) ? { whole: p.word } : {}) } : x)), variants: (r.variants || []).map(v => v.split(p.word).join(row[1])).filter(v => v !== name) };
      }
      return r;
    }
    function shortForms(r, opts) {
      const name = r.name, mine = ownsOf(opts.chips).map(e => e.name).filter(w => name.includes(w)), out = [], ends = /^s?(?![a-z])/;
      const swap = (from, to) => {
        for (let i = name.indexOf(from); i >= 0; i = name.indexOf(from, i + 1)) {
          const after = name.slice(i + from.length);
          if (!ends.test(after) || (i && /[A-Z]/.test(name[i - 1]) && /[A-Z]$/.test(from + to))) continue;
          const v = name.slice(0, i) + to + after;
          if (v.length >= MIN_LEN && v.length <= MAX_LEN && mine.every(w => v.includes(w)) && !(RUDE.test(v) && !RUDE.test(name)) && !BAD_ARTICLE.test(v)) out.push([v, "short"]);
          return;
        }
      };
      for (const [long, short] of window.NOE_SHORTS) { swap(long, short); if (!/^(AS|MS|CS|AR|HO|Pen|Rep|Res|Temp|Pro|Spec|Stats|Conc|Invuln|Lab|Dead)$/.test(short)) swap(short, long); }
      const back = new Set();
      for (const [long, short] of window.NOE_SLANG) {
        const i = name.indexOf(long);
        if (i < 0 || slangFits(long, short, name.slice(0, i), name.slice(i + long.length))) swap(long, short);
        const p = (r.parts || []).find(p => p.word === short && p.whole);      // Resto from Restoring goes back to Restoring
        if (!back.has(short) && (p ? p.whole === long : !/^(?:Ret|Def|Vit|Regen|Cap|Camp|Chest|Fort|Auto|Alt|Suppress|Transmute|Chrome|Glad|Mag|Combust|Morph|Ramp|Geo)$/.test(short))) { back.add(short); swap(short, long); }
      }
      for (const [long, short] of INITIALS) swap(long, short);
      for (const p of partsOf(r)) { const e = p.source && p.source.cat === "class" && byId.get(p.source.id); if (e && e.nick && e.nick !== e.full) { swap(e.full, e.nick); swap(e.nick, e.full); } }
      return out;
    }
    const SET_PAIR = /^(EnergyShield|PrivateLeague|PrivLeague|SkillIssue|LeagueStart|EternalOrb|EvilEye|SoulLink|FirstBlood|DivineOrb|ExaltedOrb|ChaosOrb|MirrorOf|PathOf|SkillGem|SkillTree|MarketPlace|TouchGrass|LifeFlask|GoodLuck|WorldFirst|ServerFirst|GodTier|TierMap|BreakRoom|TierList|GrindingGear|WorldRecord|PersonalBest|GoldSplit|SumOf|OfBest|TimeTrial|TimeAttack|AnyPercent|PercentRun|EnrageTimer|HardEnrage|LoginQueue|WeekOne|HourOne|HourTwo|DayOne)$/;
    const flat = x => x.replace(/_/g, "").replace(/^The(?=[A-Z])/, "").toLowerCase().replace(/(.)\1+/g, "$1");
    function swapsOf(r, opts) {
      const name = r.name, picks = new Set(opts.chips || []), keep = new Set((opts.locks || []).map(l => l.w));
      for (const id of picks) { const e = byId.get(id); if (e) { keep.add(e.full); for (const t of e.tokens) if (!t.loose) keep.add(t.w); } }
      for (const p of r.parts || []) if (p.source && picks.has(p.source.id)) keep.add(p.word);
      const kept = [...keep].map(w => [name.indexOf(w), w.length]).filter(([i, n]) => i >= 0 && n > 1), cls = opts.cls && opts.cls !== "any" ? opts.cls : null, asc = cls && opts.asc || null;
      const words = splitCamel(name), out = [], loose = [];        // [name, which word was changed]; loose: not the same thing, but of the same theme
      // A skill or keystone players know by its initials stays whole: not HavocInoculation
      for (const full of INITIALS.keys()) { const i = name.indexOf(full); if (i >= 0 && splitCamel(full).length > 1) kept.push([i, full.length]); }
      // The class by one of its ascendancies, or the other way round
      for (const p of partsOf(r)) {
        const e = p.source && p.source.cat === "class" && !picks.has(p.source.id) && byId.get(p.source.id), i = e ? name.indexOf(e.full) : -1;
        if (i < 0) continue;
        const after = name.slice(i + e.full.length), many = /^s(?![a-z])/.test(after);
        if (/^[a-z]/.test(after) && !many) continue;
        if (!asc && !kept.some(([k, n]) => k < i + e.full.length && i < k + n)) for (const x of byCat.get("class")) if (x !== e && inGameNow(x) && x.classes.some(c => e.classes.includes(c) && (!cls || c === cls)))
          out.push([name.slice(0, i) + (many ? plural(x.full) + after.slice(1) : x.full + after), "class"]);
        kept.push([i, e.full.length + (many ? 1 : 0)]);
      }
      let at = 0;
      words.forEach((w, i) => {
        const start = at, end = at += w.length;
        if (kept.some(([k, n]) => k < end && start < k + n)) return;
        if (SET_PAIR.test((words[i - 1] || "") + w) || SET_PAIR.test(w + (words[i + 1] || ""))) return;
        const put = x => out.push([name.slice(0, start) + x + name.slice(end), i]);
        const part = (r.parts || []).find(p => p.source && p.word === w), e = part && byId.get(part.source.id);
        if (SYN.has(w)) return SYN.get(w).forEach(put);
        const one = /s$/.test(w) && w.slice(0, -1);    // Wolves stay out: only a plain s, which may also be "of the"
        if (one && SYN.has(one) && !isAdjective(one) && !/(ed|en|less)$/.test(one)) return SYN.get(one).forEach(x => put(!THEMES.NAMES.has(x) ? plural(x) : /[sxz]$/.test(x) ? x : x + "s"));
        if (!/^(Blackguard|Vanguard|Safeguard|Steward|Coward|Reward|Backward|Forward|Toward|Award|Overlord|Warlord|Landlord|Newborn|Stubborn)s?$|[^aeiou]king$|aking$/.test(w)) for (const [t, list] of TAIL) if (w.length > t.length + 2 && w.endsWith(t) && (w.length - t.length > 3 || SYN.has(w.slice(0, -t.length)))) {
          list.forEach(x => put(w.slice(0, -t.length) + x));
          (SYN.get(w.slice(0, -t.length)) || []).forEach(x => put(x + t));
          return;
        }
        // A skill or an item by what it does: Cyclone, Whirl, Maelstrom
        if (e && ["skill", "support", "unique", "keystone", "notable"].includes(e.cat) && e.full === w) kinOf([e], true).things.filter(x => /^[A-Z][a-z]{2,10}$/.test(x)).forEach(put);
        const noun = e && i === words.length - 1 && !isPlural(w) && e.tokens.find(t => t.w === w && t.pos === "n");
        if (noun) for (const t of (noun.themes || []).slice(0, 2)) for (const x of THEMES.WORDS[t] || []) if (x !== w && /^[A-Z][a-z]{2,10}$/.test(x) && !NOT_ALONE(x.toLowerCase())) loose.push([name.slice(0, start) + x + name.slice(end), i]);
      });
      // Said the other way round: WardenOfTheDeep, DeepWarden
      const of = /^([A-Z][a-z]+)Of(?:The)?([A-Z][A-Za-z]+)$/.exec(name);
      if (of && !/(Of|And|The|Who|In|To)(?=[A-Z])|s$/.test(of[2]) && !/s$/.test(of[1]) && splitCamel(of[2]).length <= 2 && (SYN.has(of[1]) || TITLES.includes(of[1])) && !EPITHETS.includes(of[2])) out.push([of[2] + of[1], -1]);
      // The league by another of its names: ForgedInPrivateLeague, ForgedInPL
      const pl = /Private?League|PrivLeague/.exec(name);
      if (pl) for (const x of ["PrivateLeague", "PrivLeague", "PL"]) if (x !== pl[0]) out.push([name.replace(pl[0], x), "league"]);
      const had = BAD_ARTICLE.test(name);
      const ok = list => list.filter(([v]) => v.length <= MAX_LEN && v.length >= MIN_LEN && v !== name && (had || !BAD_ARTICLE.test(v)) && (!RUDE.test(v) || RUDE.test(name)) &&
        !/([A-Z][a-z]{2,})\1/.test(v)).map(([v, i]) => [v.replace(OF_GROUP, (_, o, who) => o + "The" + PEOPLES[who]), i]);
      return [ok(out), ok(loose)];
    }
    // A name near the limit has no room for a number or a longer last letter: the same name, tighter, or spelled another way
    function tighter(name) {
      const out = [], add = v => { if (v !== name && v.length >= MIN_LEN && v.length <= MAX_LEN && !out.includes(v) && !(RUDE.test(v) && !RUDE.test(name)) && !BAD_ARTICLE.test(v)) out.push(v); };
      add(name.replace(/([a-z])The(?=[A-Z])/, "$1"));                       // StrengthAmongMarches
      add(name.replace(/([a-z])And(?=[A-Z])/, "$1N"));
      add(name.replace(/([a-z])s$/, "$1z"));                                // StrengthAmongTheMarchez
      add(name.replace(/([a-z])\1(?!.*([a-z])\2)/, "$1"));                  // one of a double letter
      add(name.replace(/ck(?=[a-z]|$)/, "k")); add(name.replace(/ph/, "f")); add(name.replace(/([b-df-hj-np-tv-z])er$/, "$1a"));
      add(name.replace(/([a-z]{2}[b-df-hj-np-tv-z])e$/, "$1"));
      add(name.replace(/([a-z][b-df-hj-np-tv-z])[aeiou](?=[b-df-hj-np-tv-z]+$)/, "$1"));     // last resort: a vowel short
      add(name.replace(/([b-df-hj-np-tv-z])[aeiou](?=[b-df-hj-np-tv-z])/, "$1"));
      return out;
    }
    // The same name told another way: FateBeforeRuin -> RuinAfterFate, TheLastCrown -> TheOtherLastCrown, ExiledByTheDead -> StillExiledByTheDead
    const TURNED = { Before: "After", After: "Before", Beneath: "Above", Above: "Beneath", And: "And", Or: "Or", Beyond: "Beyond", Against: "Against", Meets: "Meets", Versus: "Versus" };
    function reshaped(name, tone, mine, spoken, pieces) {      // spoken: a real line, which nothing goes behind. pieces: things side by side, which can do with one less
      const ws = splitCamel(name), out = [], add = v => { if (v && v !== name && v.length <= MAX_LEN && v.length >= MIN_LEN && !out.includes(v) && mine.every(w => v.includes(w))) out.push(v); };
      const m = /^(The)?([A-Z][A-Za-z]*?)(Before|After|Beneath|Above|And|Or|Beyond|Against|Meets|Versus)(The)?([A-Z][A-Za-z]*)$/.exec(name);
      if (m && ws.includes(m[3]) && splitCamel(m[2]).length < 3 && splitCamel(m[5]).length < 3 && !/^(?:Neither|Between|Kin|Not|No|My|I|You|What|Of)/.test(m[2])) add((m[4] || "") + m[5] + TURNED[m[3]] + (m[1] || "") + m[2]);
      const n = /^Neither([A-Z][a-z]+)Nor([A-Z][a-z]+)$/.exec(name) || /^Between([A-Z][a-z]+)And([A-Z][a-z]+)$/.exec(name);
      if (n) { const h = name.startsWith("N"); add(h ? "Neither" + n[2] + "Nor" + n[1] : "Between" + n[2] + "And" + n[1]); add((h ? "Both" : "Beyond") + n[1] + "And" + n[2]); }
      const o = /^(The)?([A-Z][a-z]{2,})Of(The)?([A-Z][a-z]{2,})$/.exec(name);
      if (o) { add(ownerForm(o[4]) + o[2]); add(o[2] + "From" + (o[3] || "") + o[4]); add(o[2] + "Without" + (o[3] || "") + o[4]); }
      const act = ws.findIndex((w, i) => i && i < ws.length - 1 && PASTS(w));      // BloodWokeWinter -> WinterWokeBlood
      if (act > 0 && !/^(?:The|A|An|My|No|I|You|We|Who|What|Not|Neither|Once|When)$/.test(ws[0]) && !/^(?:The|My|A|No|In|To|By)$/.test(ws[act + 1])) add(ws.slice(act + 1).join("") + ws[act] + ws.slice(0, act).join(""));
      const silly = tone === "silly", low = ws[0] || "", end = ws[ws.length - 1], heads = [], tails = [];
      const does = ws.some((w, k) => VERBISH(w) || k && k < ws.length - 1 && DOES(w)), noun = !does && !ws.some(w => SMALL_WORD(w)), of = !does && /^[A-Z][a-z]+(?:And[A-Z][a-z]+)?Of(?:The)?[A-Z][a-z]+$/.test(name);
      if (spoken) heads.push(...(silly ? ["Lol", "Bro", "Sorry", "Ok"] : ["So", "Yet", "And"]));
      else if (low === "The") { if (!/^(?:Last|First|Other|Only|One)$/.test(ws[1])) heads.push(...(silly ? ["Last", "Other", "Smol", "Discount"] : ["Last", "Other", "First", "Only"])); }      // put behind its The
      else if (/^(?:I|Im|Ive|Ill|You|Youre|We|He|She|It|They|This|That|Thats|My|Your|Who|What|How|Let|Dont|Not|Is|Are)$/.test(low)) heads.push(...(silly ? ["Sorry", "Lol", "Bro"] : ["And", "Yet", "For"]));
      else if (/[a-z]{2}ed$/.test(low) && /^(?:By|In|To|With|At|For|From|On)$/.test(ws[1])) heads.push("Still", "Twice", "Once", "Never", "Almost");
      else if (does && !/^(?:A|An|No|Still|When)$/.test(low)) heads.push(...(silly ? ["Lol", "Oops", "Then"] : ["When", "Until", "Then"]));
      else if (noun && ws.length < 3 || of) heads.push(...(silly ? ["Lil", "Big", "Sir", "NotThe", "Discount", "Smol", "Certified", "Budget", "Mini", "OopsAll"] : ["Old", "Lost", "TheLast", "Lone", "Elder", "Young", "Beloved", "First", "Pale", "Hollow", "Exiled", "TheOther"]).filter(w => w !== low && !(of && /^(?:Sir|Elder|OopsAll|Hollow|Pale)$/.test(w))));
      if (!spoken && noun && ws.length < 3 && !/(?:ed|ing|ly)$/.test(end)) tails.push("Returns", "Reborn", "Again", "Awaits", "Redux", ...(silly ? ["Pls", "Maybe", "OrNot", "Moment", "Andy", "Enjoyer", "Lite"] : ["Unbound", "Undying", "Ascendant", "Unchained", "Rising"]));
      const fresh = l => l.sort(() => dice() - 0.5).sort((x, y) => added.lastIndexOf(x) - added.lastIndexOf(y)), h = fresh(heads), t = fresh(tails), both = [];      // those not seen for longest
      for (let i = 0; i < 3; i++) { if (h[i]) both.push([low === "The" ? "The" + h[i] + name.slice(3) : h[i] + name, h[i]]); if (t[i] && !/(?:s|ed)$/.test(name) | /^(?:Reborn|Again|Unbound|Undying|Pls|Maybe|OrNot|Moment|Redux|Ascendant|Unchained|Andy|Enjoyer|Lite)$/.test(t[i])) both.push([name + t[i], t[i]]); }
      if (dice() < 0.5) both.reverse();
      out.extra = both.filter(([v]) => v.length <= MAX_LEN);
      if (low === "The" && ws.length > 2) add(name.slice(3));
      if (out.length < 3) {      // no room for more: with less
        for (const [a, b] of [["The", ""], ["My", ""], ["My", "The"], ["My", "Your"], ["Your", "My"], ["The", "My"], ["A", "The"]]) { const i = ws.lastIndexOf(a); if (!(spoken && !b) && i > 0 && i < ws.length - 1) add(ws.map((w, j) => (j === i ? b : w)).join("")); }
        if (pieces && ws.length === 3 && !ws.some(w => VERBISH(w) || w.length < 4)) { add(ws[0] + ws[2]); add(ws[1] + ws[2]); }
        if (act > 0 && !/^(?:The|A|I|You|We|Who)$/.test(ws[0])) { const y = ws.slice(act + 1).filter(w => !/^(?:My|The|A)$/.test(w)).join(""), x = ws.slice(0, act).join(""); add(x + "And" + y); add(x + "Against" + y); add(y + "Of" + x); }
      }
      return out;
    }
    const added = [];      // what went in front or behind lately
    const DOES = wordsThatAre("verbs that do");
    const SMALL_WORD = wordsThatAre("small", "small and more");
    // Two words side by side with nothing to swap: GambitDomain, GambitsDomain, DomainOfGambit, or run into one
    function pairAgain(r, opts, mine) {
      const ws = splitCamel(r.name), out = [];
      if (ws.length !== 2 || mine.length || !/^(?:told-fuse|told-mood|mod-head|mix-(?:letter|vowel|company)|remix|clip|proper-head)$/.test(r.template) || !ws.every(w => /^[A-Z][a-z]{3,}$/.test(w) && !SMALL_WORD(w) && !VERBISH(w) && !DOES(w)) || !(r.parts || []).some(p => p.source)) return out;
      const [a, b] = ws, thing = w => !isAdjective(w) && !/^(?:Un[a-z]{4}|Open$|Lady$|Lord$|Sir$)|(?:ed|ing|ly|less|ful|ous|al|ic)$/.test(w), m = opts.size === "long" ? null : blendWords(a, b), n = opts.size === "long" ? null : blendWords(b, a);
      if (m) out.push(m.w); else if (n) out.push(n.w);
      if (thing(a) && thing(b)) { if (!/s$/.test(a)) out.push(ownerForm(a) + b); if (!/s$/.test(b) && !THEMES.NAMES.has(b)) out.push(b + "Of" + a); out.push(b + a); }
      return out.filter(v => v.length >= MIN_LEN && v.length <= MAX_LEN && !RUDE.test(v) && !blocked(v)).sort(() => dice() - 0.5);
    }
    const PASTS = wordsThatAre("verbs between two");
    const VERBISH = wordsThatAre("verbs in names");
    // Not worth offering: a word said twice that the name says once (TheMavenSentMaven), or a Who with no verb of its own (TheMercenaryWhoSunken)
    const TWICE_FINE = /^(?:the|and|for|not|you|your|her|his|our|its|who|was|are)$/;
    const WHO_WHAT = /Who(?:Sunken|Broken|Stolen|Hidden|A?[Ww]oken|A?[Rr]isen|Fallen|Frozen|Forgotten|Forsaken|Taken|Eaten|Slain|Sworn|Torn|Worn|Born|Shaken|Beaten|Bitten|Chosen|Driven|Given|Known|Gone|Spoken|Written|Rotten|Shrunken|Drunken|Molten)(?![a-z])/;
    const counted = n => { const c = new Map(); for (const w of splitCamel(n.replace(/_/g, ""))) { const k = w.toLowerCase().replace(/s$/, ""); if (k.length > 2 && !TWICE_FINE.test(k)) c.set(k, (c.get(k) || 0) + 1); } return c; };
    const clumsy = name => { const was = counted(name); return v => (WHO_WHAT.test(v) && !WHO_WHAT.test(name)) || [...counted(v)].some(([k, n]) => n > 1 && n > (was.get(k) || 0)); };
    function suggest(r, opts) {
      if (!r) return r;
      const base = flat(r.name), near = [], said = [], bad = clumsy(r.name), good = v => !bad(v);
      const mine = ownsOf(opts && opts.chips).map(e => e.name).filter(w => r.name.includes(w));      // your own word stays whole
      for (const v of (r.variants || []).filter(good)) if (flat(v).startsWith(base) || mine.every(w => v.replace(/_/g, "").includes(w))) (flat(v).startsWith(base) || base.startsWith(flat(v)) ? near : said).push(v);
      const mix = l => l.sort(() => dice() - 0.5), [left, loose] = swapsOf(r, opts || {}).map(l => mix(l.filter(([v]) => good(v)))), used = new Set();
      // PrivLeagueOfAnger to PrivLeagueOfBone is only another name: those wait until the closer ones have had their turn
      // StrAmongTheMarches. Epic spells things out, so there it only fills a gap
      const short = shortForms(r, opts || {}).filter(([v]) => good(v));
      if (!opts || opts.tone !== "epic") left.splice(Math.floor(dice() * 3), 0, ...mix(short).slice(0, 1));
      const others = r.instead ? r.instead().filter(v => good(v) && (!opts || opts.size !== "short" || sizeFits({ name: v }, opts))) : []; delete r.instead;
      const cut = r.name.indexOf("Of"), far = cut > 0 ? said.filter(v => v.startsWith(r.name.slice(0, cut + 2)) || v.endsWith(r.name.slice(cut))) : [];
      const out = said.filter(v => !far.includes(v)).slice(0, left.length ? 1 + Math.round(dice()) : 2);
      const add = v => { if (out.length < 3 && !out.includes(v)) out.push(v); };
      for (const [v, i] of left) if (!used.has(i)) { used.add(i); add(v); }      // a different word each time, then the same ones again
      for (const [v] of left) add(v);
      far.forEach(add); said.forEach(add);
      for (const [v] of loose) add(v);
      const again = blendsAgain(r, opts || {}).filter(good), ways = reshaped(r.name, opts && opts.tone, mine, /^(?:told-voice|told-open|told-state|told-rest|told-said|quote|told-line)$/.test(r.template), /^mix-stack$/.test(r.template));
      const adds = (ways.extra || []).filter(([v]) => good(v)), put = (l, most) => { for (const v of l) if (out.length < most && good(v) && !out.includes(v)) out.push(v); };
      if (again.length) out.splice(0, out.length, ...out.filter(v => !again.includes(v)).slice(0, 1));
      put(again, 3); put(ways, 4); put(pairAgain(r, opts || {}, mine), adds.length ? 3 : 4);
      const under = near.filter(v => /_/.test(v)), one = v => { const x = adds.find(a => a[0] === v); if (x) { added.push(x[1]); if (added.length > 40) added.shift(); } };
      if (under.length && dice() < 0.25) out.length = Math.min(3, out.length);      // now and then the underscores, which the game allows
      const lead = adds.slice(0, 1).map(a => a[0]);      // one with a word in front or behind, more only when there is nothing else
      put(again, lead.length ? 3 : 4);
      const extra = [...new Set([...(under.length && dice() < 0.4 ? under : []), ...lead, ...under, ...again, ...short.map(([v]) => v), ...adds.slice(1).map(a => a[0]), ...near.filter(v => /^The[A-Z]/.test(v) && adds.length && splitCamel(r.name).length < 3 || base.startsWith(flat(v)) && flat(v) !== base)])].filter(v => !out.includes(v) && good(v));
      // Misspelled only when there is hardly anything else
      if (out.length + extra.length < 2) extra.push(...[...tighter(r.name), ...near].filter(v => !out.includes(v) && !extra.includes(v) && mine.every(w => v.includes(w))).slice(0, 2 - out.length - extra.length));
      const seen = new Set();      // capitals aside, the game takes a name once
      let all = [...others.slice(0, 2), ...out.concat(extra).filter(v => !others.includes(v))];
      all.slice(0, 4).forEach(one);
      if (opts && opts.size === "short") {      // short ones to try instead as well
        const fits = v => sizeFits({ name: v.replace(/_/g, "") }, opts);
        all = [...new Set([...all, ...left.map(([v]) => v), ...loose.map(([v]) => v), ...ways])]; all = [...all.filter(fits), ...all.filter(v => !fits(v)).sort((a, b) => a.length - b.length)];
      }
      return { ...r, variants: all.filter(v => !seen.has(v.toLowerCase()) && seen.add(v.toLowerCase())).slice(0, 4) };
    }

