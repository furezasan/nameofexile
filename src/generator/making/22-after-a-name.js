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
        if (noun) for (const t of (noun.themes || []).slice(0, 2)) for (const x of THEMES.WORDS[t] || []) if (x !== w && /^[A-Z][a-z]{2,10}$/.test(x) && !NOT_ALONE.has(x.toLowerCase())) loose.push([name.slice(0, start) + x + name.slice(end), i]);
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
      const act = ws.findIndex((w, i) => i && i < ws.length - 1 && PASTS.has(w));      // BloodWokeWinter -> WinterWokeBlood
      if (act > 0 && !/^(?:The|A|An|My|No|I|You|We|Who|What|Not|Neither|Once|When)$/.test(ws[0]) && !/^(?:The|My|A|No|In|To|By)$/.test(ws[act + 1])) add(ws.slice(act + 1).join("") + ws[act] + ws.slice(0, act).join(""));
      const silly = tone === "silly", low = ws[0] || "", end = ws[ws.length - 1], heads = [], tails = [];
      const does = ws.some((w, k) => VERBISH.has(w) || k && k < ws.length - 1 && DOES.test(w)), noun = !does && !ws.some(w => SMALL_WORD.test(w)), of = !does && /^[A-Z][a-z]+(?:And[A-Z][a-z]+)?Of(?:The)?[A-Z][a-z]+$/.test(name);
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
        if (pieces && ws.length === 3 && !ws.some(w => VERBISH.has(w) || w.length < 4)) { add(ws[0] + ws[2]); add(ws[1] + ws[2]); }
        if (act > 0 && !/^(?:The|A|I|You|We|Who)$/.test(ws[0])) { const y = ws.slice(act + 1).filter(w => !/^(?:My|The|A)$/.test(w)).join(""), x = ws.slice(0, act).join(""); add(x + "And" + y); add(x + "Against" + y); add(y + "Of" + x); }
      }
      return out;
    }
    const added = [];      // what went in front or behind lately
    const DOES = /^(?:Keeps|Wants|Craves|Brings|Sent|Takes|Gives|Goes|Comes|Makes|Says|Saves|Hates|Loves|Stays|Ran|Runs|Broke|Knows|Wins|Eats|Sees|Drops|Hits|Did|Does|Do|Got|Gets|Let|Went|Came|Saw|Said|Found|Killed|Slew|Sang|Ended|Calls|Feeds|Fed|Hunts|Waits|Walks|Sleeps|Weeps|Burns)$/;
    const SMALL_WORD = /^(?:The|A|An|And|Or|Of|In|On|At|To|For|From|By|With|Without|Against|Before|After|Under|Below|Beneath|Above|Among|Beyond|Between|Neither|Nor|Not|No|My|Your|Our|His|Her|Its|Their|I|Im|You|We|They|He|She|It|This|That|Too|But|So|As|Than|Me|Us|Them|All|If|When|While|Until|Who|What|How|Why|Where|Is|Are|Still|Per|Vs|Only|Just|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)$/;
    /* A blend by other blends of the same two: Scamanra, Scarabmanra, Jamanscar. Front pieces get another front. With picks only their own words */
    function blendsAgain(r, opts) {
      const ps = (r.parts || []).filter(p => p.word), flatWord = p => p.word.toLowerCase(), the = /^The[A-Z]/.test(r.name) ? "The" : "";
      if (ps.length !== 2 || ps.some(p => p.source && /^(?:own|quote)$/.test(p.source.cat)) || r.name.slice(the.length).toLowerCase() !== flatWord(ps[0]) + flatWord(ps[1]) || splitCamel(r.name.slice(the.length)).length > 1) return [];
      const picks = new Set(opts.chips || []), silly = opts.tone !== "epic", taken = r.name.slice(the.length).toLowerCase();
      const words = p => {
        const full = cap(p.whole || p.word), e = p.source && byId.get(p.source.id), l = new Set([full]);
        if (e && e.cat !== "class") { for (const x of phraseOf(e)) l.add(x.w); for (const t of e.tokens) if (!t.loose && !t.meta && e.full.includes(t.w)) l.add(t.w); }
        if (!(p.source && picks.has(p.source.id))) for (const x of SYN.get(full) || []) l.add(x);
        return [...l].filter(w => /^[A-Z][a-z]{3,11}$/.test(w) && !mixBad(w) || w === full);
      };
      const out = [], put = (w, score) => { if (w && w.toLowerCase() !== taken && w.length >= MIN_LEN && the.length + w.length <= MAX_LEN && !RUDE.test(w) && !blocked(w) && !out.some(x => x[0] === the + w)) out.push([the + w, score + dice() * 0.8]); };
      const [a, b] = ps, B = words(b);
      if (!a.source) {
        for (const f of (silly ? FORES.concat(FORES_TODAY) : FORES).filter(f => f !== a.word).sort(() => dice() - 0.5).slice(0, 40)) for (const w of B) { const m = blendWords(f, w, true); if (m) put(m.w, m.score + 0.6); else { const j = foreJoin(f, w); if (j && !BAD_JOIN.test((f.slice(-3) + w.slice(0, 3)).toLowerCase())) put(j, 2); } }
      } else {
        const A = words(a), swap = [[A, B], [B, A]];
        for (const [x, y] of swap) for (const u of x) for (const v of y) if (!sameSaid(u, v) && !sameSaid(v, u)) { const m = blendWords(u, v); if (m) put(m.w, m.score); }
        const full = p => cap(p.whole || p.word), u = full(a), v = full(b);
        if (wholeOk(u) && wholeOk(v) && u !== v && dice() < 0.6) put(u + v, 2.4);      // the two as they are: ScarabJamanra
      }
      out.sort((x, y) => y[1] - x[1]);
      const got = [], ends = new Map();      // not four that begin or end the same
      for (const [w] of out) { const k = [w.slice(the.length, the.length + 4), w.slice(-4).toLowerCase()]; if (k.some(x => (ends.get(x) || 0) > 1)) continue; k.forEach(x => ends.set(x, (ends.get(x) || 0) + 1)); got.push(w); }
      return got.slice(0, 5);
    }
    // Two words side by side with nothing to swap: GambitDomain, GambitsDomain, DomainOfGambit, or run into one
    function pairAgain(r, opts, mine) {
      const ws = splitCamel(r.name), out = [];
      if (ws.length !== 2 || mine.length || !/^(?:told-fuse|told-mood|mod-head|mix-(?:letter|vowel|company)|remix|clip|proper-head)$/.test(r.template) || !ws.every(w => /^[A-Z][a-z]{3,}$/.test(w) && !SMALL_WORD.test(w) && !VERBISH.has(w) && !DOES.test(w)) || !(r.parts || []).some(p => p.source)) return out;
      const [a, b] = ws, thing = w => !isAdjective(w) && !/^(?:Un[a-z]{4}|Open$|Lady$|Lord$|Sir$)|(?:ed|ing|ly|less|ful|ous|al|ic)$/.test(w), m = opts.size === "long" ? null : blendWords(a, b), n = opts.size === "long" ? null : blendWords(b, a);
      if (m) out.push(m.w); else if (n) out.push(n.w);
      if (thing(a) && thing(b)) { if (!/s$/.test(a)) out.push(ownerForm(a) + b); if (!/s$/.test(b) && !THEMES.NAMES.has(b)) out.push(b + "Of" + a); out.push(b + a); }
      return out.filter(v => v.length >= MIN_LEN && v.length <= MAX_LEN && !RUDE.test(v) && !blocked(v)).sort(() => dice() - 0.5);
    }
    const PASTS = new Set("Knew Woke Taught Outlived Betrayed Became Swallowed Followed Answered Forgot Fed Awoke Dumped Ate Carried Ghosted Taxed Feared Haunts Rules Owes Blames Remembers".split(" "));
    const VERBISH = new Set("Is Are Was Were Has Have Had Will Must Can Cant Wont Isnt Knew Woke Taught Rules Fears Haunts Kneels Remembers Outlived Betrayed Became Swallowed Followed Answered Forgot Fed Awoke Guards Lost Died Owes Dumped Ate Stole Hid Blames Carried Ghosted Taxed Sat Led Awaits Returns Hungers Falls Rises Begets Kept Made Dropped Needs Took Broke Sold Told".split(" "));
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

    /* ---------- Never include: names that hold any of these are rolled again ---------- */
    const neverCache = new Map(), ENDS = new RegExp("^(s|es|ed|er|ers|y|ish|" + SUFFIXES.join("|") + ")?$");
    // The words an entry goes by: Kitava and his joke spellings, "ChaosInoculation" and CI but not every Chaos
    function wordsOf(x) {
      if (neverCache.has(x)) return neverCache.get(x);
      const e = byId.get(x), ws = new Set();
      if (!e) ws.add(lettersOnly(String(x).split(/[^A-Za-z']+/).map(cap).join("")));
      else {
        ws.add(e.full.replace(/^The(?=[A-Z])/, ""));
        const plain = new Set(e.tokens.filter(t => !t.loose && !t.derived && !t.silly && !t.meta && !t.phrase).map(t => t.w));
        for (const t of e.tokens) if (!t.loose && !t.derived && (t.silly || t.meta || plain.size === 1 || (t.pos === "p" && ["god", "boss"].includes(e.cat)))) ws.add(t.w);
        if (e.cat === "league" && LEAGUE_SHORT[e.name]) ws.add(LEAGUE_SHORT[e.name]);
      }
      const out = [...ws].filter(w => w && w.length > 1);
      neverCache.set(x, out);
      return out;
    }
    // Longer words count wherever they are (Kitavamaw); short ones only as a word: Rat is in RatKing, not in Ratio
    function holdsWord(name, w) {
      if (w.length >= 5) return name.toLowerCase().includes(w.toLowerCase());
      for (let i = name.indexOf(w); i >= 0; i = name.indexOf(w, i + 1)) {
        const caps = /^[A-Z]+$/.test(w);
        if (caps && i && /[A-Z]/.test(name[i - 1])) continue;      // PL is not in MPL, but The is in PLThe
        if (caps || ENDS.test(/^[a-z]*/.exec(name.slice(i + w.length))[0])) return true;
      }
      return false;
    }
    const holdsAny = (name, never) => (never || []).some(x => wordsOf(x).some(w => holdsWord(name, w)));
    // Made from it or named after it; an entry's own words are let through when they are ordinary ones, like the Chaos of Chaos Inoculation
    const barred = (r, never) => holdsAny(r.name, never) || (r.parts || []).some(p => p.source && never.includes(p.source.id));
    function without(make, never, tries) {
      if (!never || !never.length) return make();
      const t0 = performance.now();
      for (let k = 0; k < tries && !tooLong(t0, 1500); k++) {
        const r = make();
        if (!r) return r;
        if (passes(!barred(r, never), "has what was asked never to show", r.name)) return { ...r, variants: (r.variants || []).filter(v => !holdsAny(v.replace(/_/g, ""), never)) };
      }
      return null;
    }
    // The same word picked twice, TopazDoomedTopazPal: that is Vaal's to do, never a roll's
    const saidTwice = r => { if (r.template === "doubled" || r.template === "quote") return false; const l = (r.parts || []).filter(p => p.word).map(p => p.word.toLowerCase().replace(/(?:ies|y|e?s)$/, "")), n = r.name.toLowerCase(); return l.some((w, i) => w.length > 2 && l.indexOf(w) !== i && n.split(w).length > 2); };
    // With a class picked, no other class walks in: a Shadow beside an Oracle reads as a mistake. Unless it was asked for, by name or in what was picked
    const CLASS_NAMES = new Set(["1", "2"].flatMap(v => (window.NOE_CLASSES[v] || []).flatMap(c => [c.name, ...c.asc])).filter(n => !/\W/.test(n)));
    const otherClass = (r, opts) => {
      const cls = opts && opts.cls && opts.cls !== "any" ? opts.cls.toLowerCase() : "";
      if (!cls) return false;
      const mine = new Set([cls, ...(opts.asc || "").toLowerCase().split(/[\s-]+/)]), asked = new Set(opts.chips || []), held = (opts.locks || []).map(l => l.w);
      return (r.parts || []).some(p => p.word && !(p.source && (p.source.cat === "own" || (asked.has(p.source.id) && p.source.name.includes(p.word.replace(/s$/, ""))))) && !held.includes(p.word) && (p.word.match(/[A-Z][a-z]+/g) || []).some(w => !mine.has(w.toLowerCase()) && (CLASS_NAMES.has(w) || (p.source && p.source.cat === "class" && !p.source.name.toLowerCase().split(/[\s-]+/).some(x => mine.has(x)) && CLASS_NAMES.has(w.replace(/s$/, "")) && !mine.has(w.toLowerCase().replace(/s$/, ""))))));
    };
    // Words of today and of the real world are fun in Mixed and Silly, but an Epic name stays in Wraeclast. The item's own words are always fine
    const TODAY = new Set(("Barbecue Beachwear Blazer Bomber Bossfight Bulldozer Caesar Clown December Derby Gameplan Gamer Heartburn Highway Icebox Judas Lobby Matchstick Mittens Optimised Overcoat Payback Pistol Prepper Quarantine Racer Racetrack Referee " +
      "Smooch Sunscreen Supervisor Tomcat Viaduct Waistcoat Freezer Bouncer Backflip Baggage Balcony Beret Blackout Bonnet Cushioned Greased Hug Kaleidoscopic Loan Loader Missile Nosiness Outrage Phobia Phony Pioneer Reverb Shins Smock Stunner Vacancy Veranda Whiskers Jumper Beamer Dicer Headgear Hoot Kettle Seaside Naivety Metronome Tempo Dealer Bullet Bullets Insomnia Automatic Bill").split(" "));
    const ofToday = (r, opts) => !!opts && opts.tone === "epic" && (r.parts || []).some(p => p.word && !(p.source && (p.source.cat === "own" || p.source.name.includes(p.word))) && (p.word.match(/[A-Z][a-z]+/g) || []).some(w => TODAY.has(w)));
    // Somebody who just turned up stays away for a dozen names, any other word beside the pick for two. Not what was picked, typed or locked
    const met = [], MET_NAMES = 12, MET_WORDS = 2, MET_SHORT = 5;      // a short name is hardly more than that word, so there it waits longer
    const guests = (r, opts) => {
      const mine = new Set((opts && opts.chips) || []), asked = [...mine].map(id => (byId.get(id) || { full: "" }).full.toLowerCase()), held = new Set(((opts && opts.locks) || []).map(l => l.w));
      return (r.parts || []).filter(p => p.word && p.source && p.source.cat !== "quote" && !mine.has(p.source.id) && !held.has(p.word)).flatMap(p => splitCamel(p.word)).map(w => w.replace(/s$/, "")).filter(w => w.length > 2 && !asked.some(a => a.includes(w.toLowerCase())));
    };
    const metLately = (l, short) => l.some(w => { const i = met.findIndex(x => x.includes(w)); return i >= 0 && i < (THEMES.NAMES.has(w) || THEMES.NAMES.has(w + "s") ? MET_NAMES : short ? MET_SHORT : MET_WORDS); });
    const STUMBLE = /(?:[a-z]|^)(?!Tink|Bye|Knock|Tick)([A-Z][a-z]{2,})\1(?![a-z])|[a-z](?:The|An)$|(?:The|My|Your)(?:The|My|Your)(?=[A-Z])/;
    const stumbles = r => !/^(?:told-(?:line|voice|picked)|quote|lock)$/.test(r.template) && STUMBLE.test(r.name) && !(r.parts || []).some(p => p.source && p.source.cat === "own" && STUMBLE.test(p.word));
    function decent(make, opts, vaaled) {
      let r = null;
      for (let k = 0; k < 30; k++) {
        r = make();
        if (!r) return r;
        const n = r.name;
        if (passes(!blocked(n), "blocked", n) && (vaaled || k === 29 || passes(/^mix-(?:echo|mirror)$/.test(r.template) || !saidTwice(r), "says a word twice", n) && passes(!stumbles(r), "hard to read", n) && passes(!otherClass(r, opts), "another class", n)
          && passes(!ofToday(r, opts), "too modern here", n) && (k >= (opts && opts.size === "short" ? 8 : 5) || passes(!metLately(guests(r, opts), opts && opts.size === "short"), "somebody who was just here", n)))) return met.unshift(guests(r, opts)), met.length > MET_NAMES && met.pop(), useWords(r.name + (r.template === "blend" ? r.parts.map(p => p.whole || "").join(" ") : ""), opts && opts.chips), { ...r, variants: (r.variants || []).filter(v => !blocked(v)) };
      }
      return null;
    }
    /* The list under a name leaves no word out: a person or place that came with the pattern (TheMavenSentAtlas) gets its own row,
       and the words of the pattern itself show as one: RetiredGoodHonourhome is "Retired Good {place}" */
    const PATTERN_SAID = { class: "class", boss: "who", god: "who", monster: "creature", beast: "creature", place: "place", league: "league", expansion: "expansion", skill: "skill", support: "gem", unique: "item", base: "item", currency: "currency", mechitem: "item", card: "card", quest: "quest", writing: "letter", notable: "passive", keystone: "keystone", ailment: "ailment", own: "your word", quote: "line" };
    const patternSaid = s => { const e = s && s.cat === "ailment" && byId.get(s.id); return e && e.kind ? e.kind.toLowerCase() : PATTERN_SAID[(s || {}).cat] || "word"; };      // Onslaught is a buff
    const PATTERN_SMALL = /^(?:The|An?|Of|In|On|To|And|Or|But|My|Your|Me|I|Is|It|Its|For|With|No|Not|At|By|Be|Was|Are|Am|So|As|If|We|You|He|She|This|That|From|His|Her|Our|Us)$/, PATTERN_NONE = /^(?:remix|quote|mix-overlap|told-(?:line|lines|voice|state|rest|remade|reshaped|together))$/;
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
    const SPOTS = new Set("Oriath Theopolis Wraeclast Sarn Highgate Kingsmarch Trarthus Kalguur Aukuna Lioneye Ngakanu Vastiri Ogham Aggorat Clearfell Ezomyr Freythorn Keth Ardura Deshar Atzoatl Utzaal Necropolis Menagerie Cenote".split(" "));
    // Leagues and things among the names: nobody is called Harvest or Jade
    const NOBODIES = new Map([..."Bestiary Blight Harvest Legion Sanctum Heist Ultimatum".split(" ").map(w => [w, "league"]), ..."Jade Timeless Umbra Viscera Vendigo Farric Fenumal Craicic Sovereign".split(" ").map(w => [w, "word"])]);
    const saidKind = p => { const c = p.source.cat, w = p.word.replace(/^The(?=[A-Z])/, ""); return c === "own" ? "" : NOBODIES.has(w) ? NOBODIES.get(w) : SPOTS.has(w) || SPOTS.has(w.replace(/s$/, "")) ? "place" : THEMES.NAMES.has(w) || THEMES.NAMES.has(w.replace(/s$/, "")) ? "who" : /^(?:boss|god)$/.test(c) && !whoNamed(p.word, p.source.game || "1") || c === "class" && w[0] !== p.source.name.replace(/^The /, "")[0] ? "word" : ""; };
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
      if (known.length && (covered(known).match(/[A-Z]{2,}(?![a-z])|[A-Z]?[a-z]+/g) || []).some(w => w.length > 2 && !PATTERN_SMALL.test(cap(w)))) {
        pattern = r.name;
        known.sort((a, b) => b.word.length - a.word.length).forEach((p, i) => { pattern = pattern.split(p.word).join("\u0001" + String.fromCharCode(0xe000 + i) + "\u0002"); });
        pattern = pattern.replace(/([a-z0-9])(?=[A-Z\u0001])/g, "$1 ").replace(/([A-Z]{2,})(?=[A-Z][a-z])/g, "$1 ").replace(/\b([A-Z])(?=[A-Z][a-z])/g, "$1 ").replace(/\b([A-Z])(?=\u0001)/g, "$1 ").replace(/\u0002(?=[A-Z\u0001])/g, "\u0002 ")
          .replace(/\bIA ?(?=[A-Z])/g, "I A ").replace(/\u0001(.)\u0002/g, (m, c) => { const p = known[c.charCodeAt(0) - 0xe000], f = /^(?:class|own|place|league)$/.test(p.source.cat) ? null : whoNamed(p.word, opts.game); return "{" + (saidKind(p) || patternSaid(f ? f[1] : p.source)) + "}"; });
      }
      return more.length || pattern !== r.pattern ? { ...r, parts, pattern } : r;
    }
    gemPartner = partnerHere;
    /* Two words of a finished name run into one: SkeletalInferno -> Skelferno, StormArmageddon -> Stormageddon. The start of the first, the end of the second */
    const BLEND_LEAST = 2.3, FRONT_LEAST = 2.65;
    const VOWEL = /[aeiouy]/, ONSET = /^(?:[bcdfghjklmnprstvwz]|[bcdfgkpt]r|[bcfgps]l|s[cklmnptw]|th|sh|ch|wh|wr|kn|qu|thr|shr|str|spr|scr)(?=[aeiouy])/, CODA = /(?:st|rk|lt|nt|rn|nd|rd|ck|ng|sk|ss|ll|rs|ft)$/;
    const BAD_JOIN = /[^aeiouy]{4}|[aeiou]{3}|(.)\1\1|[^aeiouylnrs][^aeiouylrh](?=[^aeiouy])|[bcdfgkpt][bcdfgkmpt]|[jqv][^aeiouy]|uu|ii|aa|hh|wh$|n[lrm]|m[lrngkhtdfcs]|z[^aeiouyz]|w[bcdfgjkmpqtvwxz]|h[bcdfgjkmpqstvxz]|y[aeiouy]|[aeiou]y[^aeiouy]{2}/;
    const beats = w => (w.replace(/e$/, "").match(/[aeiouy]+/g) || []).length;
    // Mageblood comes apart as Mage and Blood or not at all: Curseblood, not Curgeblood
    const seams = new Map(), seamOf = w => {
      if (!seams.has(w)) { let at = 0; for (let i = 4; i <= w.length - 4 && !at; i++) if (realWords.has(w.slice(0, i)) && realWords.has(w.slice(i))) at = i; seams.set(w, at); }
      return seams.get(w);
    };
    // How the front of a word is cut: by the list (data/cuts.txt), so Guardian is Guard and Deadeye Dead. Only a word that has none there is cut by rule
    const CUTS = new Map((window.NOE_CUTS || []).map(([w, today, ...forms]) => [w.toLowerCase(), { l: forms.map(f => f.toLowerCase()), today }])), stems = new Map(), cutStem = x => {      // Haunted is Haunt, not Haun; Dreamer is Dream
      if (!stems.has(x)) { const m = /^([a-z]{4,}?)(?:ed|er|or|ing|ion|al|ful|less|ness|ment|ship)$/.exec(x), s = m && (realWords.has(m[1]) || ["ed", "er", "or", "ing", "ion"].filter(end => realWords.has(m[1] + end)).length > 1 ? m[1] : m[1].at(-1) === m[1].at(-2) && realWords.has(m[1].slice(0, -1)) ? m[1].slice(0, -1) : null); stems.set(x, s && s.length > 3 ? [s] : null); }
      return stems.get(x);
    }, cutOf = x => { const c = CUTS.get(x); return c && !(c.today && curTone === "epic") ? c.l : cutStem(x); };
    const stumble = (p, s) => /[bcdfgkpt]$/.test(p) && /^[dgkt]/.test(s);      // Guardglade: Guar does it better
    // front: the first word stays whole and most of the second is kept, Proto and Delirium -> Protolirium, not Cybervest
    function blendWords(a, b, front) {
      const x = a.toLowerCase(), y = b.toLowerCase();
      if (!/^[a-z]{4,12}$/.test(x) || !/^[a-z]{4,12}$/.test(y) || x.slice(0, 4) === y.slice(0, 4)) return null;
      const sx = seamOf(x), sy = seamOf(y), cut = front ? null : cutOf(x), modern = curTone === "epic" && (CUTS.get(x) || {}).today ? CUTS.get(x).l : [], whole = p => realWords.has(p) || !CUTS.has(x);
      let best = null, beside = null;
      for (let i = 3; i <= x.length; i++) for (let j = 0; j <= y.length - 4; j++) {
        const p = x.slice(0, i), s = y.slice(j), listed = !!cut && cut.includes(p) && (p === cut[0] ? cut.length < 2 || !stumble(p, s) : stumble(cut[0], s)), wa = i === x.length, wb = j === 0, sides = listed && wb && (realWords.has(p) || !(CUTS.get(x) || {}).today), pv = VOWEL.test(p[i - 1]), sv = VOWEL.test(s[0]), o = p + s;
        if (front && (!wa || wb || s.length < 6 || s.length / y.length < 0.7)) continue;
        if (cut && !wa && !listed || !wa && modern.includes(p)) continue;      // Deli is not for Epic, by the list or by the rule
        // Guardspark: two words side by side, each as it is
        if (sides && y.length <= 7 && p.slice(-1) !== s[0] && p.length + s.length <= 12 && !realWords.has(o) && !RUDE.test(o) && beats(o) <= 4) { const score = (whole(p) ? 2.6 : 2.4) + (/[lnrs]$/.test(p) || pv !== sv ? 0.3 : 0) - Math.max(0, o.length - 9) * 0.12; if (!beside || score > beside.score) beside = { w: cap(o), a: cap(p), b: s, score, listed }; continue; }
        if ((wa && wb) || (wa && i > 6) || (wb && y.length > 7) || (pv && sv) || (!sv && !ONSET.test(s)) || (!pv && !sv && !/[lnrs]$/.test(p)) || !VOWEL.test(p)) continue;
        const meet = j && y[j - 1] === p[i - 1];      // a letter they share: Voi(d) and Amb(i)tion
        if (!wa && !listed && (x.length < 6 || (sx && i !== sx) || (i < 4 && !meet) || /s$/.test(x) || /^(?:th|sh|ch|ph|ck|qu|wh)$/.test(x.slice(i - 1, i + 1)))) continue;
        if (!wb && (y.length < 6 || (sy && j !== sy) || s.length / y.length < 0.55 || (!sv && !VOWEL.test(y.slice(0, j))) || /^(?:th|sh|ch|ph|ck|qu|wh)$/.test(y.slice(j - 1, j + 1)))) continue;
        if (!wa && !listed && !pv && ((/[^aeiouy]{2}$/.test(p) && !CODA.test(p)) || x[i] === p[i - 1])) continue;
        if (!listed && i / x.length < 0.45 || s.length / y.length < 0.5 || o.length < 6 || o.length > 12 || !listed && o.length > Math.max(x.length, y.length) + (front ? 3 : 2) || o.length >= x.length + y.length - 1) continue;
        if (BAD_JOIN.test(o.slice(Math.max(0, i - 3), i + 3)) || beats(o) > 4 || realWords.has(o) || RUDE.test(o)) continue;
        const score = (listed ? Math.max(0.7, i / x.length) : i / x.length) + s.length / y.length + (meet ? 0.9 : 0) + (j > 1 && y.slice(j - 2, j) === p.slice(-2) ? 0.7 : 0) + (!wa && x[i] === s[0] ? 0.3 : 0) + (wa || wb ? 0.35 : 0) +
          (beats(o) <= Math.max(beats(x), beats(y)) ? 0.3 : 0) + (!sv ? 0.5 : 0) + (beats(s) > 1 || wb ? 0.35 : 0) - Math.max(0, o.length - 9) * 0.12 - (!wa && pv && /[lrn]/.test(x[i]) && !VOWEL.test(x[i + 1] || "") ? 0.5 : 0);      // Whisperveil, not Whispeveil
        if (!best || score > best.score) best = { w: cap(o), a: cap(p), b: s, score, listed };
      }
      // Skelferno and Skelinferno both read well: either, when it can be both
      if (beside && beside.score >= BLEND_LEAST) { if (!best || best.score < BLEND_LEAST) return beside; const score = Math.max(best.score, beside.score); return { ...(dice() < 0.5 ? best : beside), score }; }
      if (!best || best.score < (front ? FRONT_LEAST : BLEND_LEAST)) return null;
      if (front && best.a.slice(-1).toLowerCase() === best.b[0]) { best.b = best.b.slice(1); best.w = best.a + best.b; }      // Angelirium, not Angellirium
      return best;
    }
    /* All that a name brings into names, for its page on the graph (tools/build-graph.mjs) and for the tests: what the generator itself works from, so the page can't say otherwise.
       own: the words of the name. groups: what else it brings up, as [which row of USED_AS, the words]. short: how players say it. cut: what the list cuts it to. rule: what blendWords cuts it to by itself. joke: only for Silly */
    const TRY_WITH = "Spark Blade Storm Light Flame Bone Grave Hunt Wind Ember Raven Oath Arrow Echo Thorn Mist Inferno Tempest Shadow Serpent".split(" "), rulesFor = new Map();
    const cutsByRule = w => {      // the two fronts it mostly gets, beside twenty words of every sort
      if (!rulesFor.has(w)) { const n = new Map(); if (/^[A-Z][a-z]{5,11}$/.test(w) && !CUTS.has(w.toLowerCase())) for (const o of TRY_WITH) { const m = blendWords(w, o); if (m && m.a !== w) n.set(m.a, (n.get(m.a) || 0) + 1); } rulesFor.set(w, [...n].sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => x[0])); }
      return rulesFor.get(w);
    };
    const USED_AS = { class: "What It Answers To", gear: "Gear", name: "What Its Name Means", about: "What It Is About", does: "What It Does", body: "Body And Lair", lines: "Its Lines", kind: "What Sort It Is", attribute: "Attribute", colour: "Colours", ties: "By Its Connections" };
    const ROW_OF = { mods: "does", damage: "does", weapon: "does", skill: "does", defence: "does", flavour: "lines", other: "kind", base: "kind", material: "kind", people: "about", maker: "about", related: "ties", support: "ties", users: "ties", near: "ties", fits: "ties", area: "ties", allies: "ties", drops: "ties", uniques: "ties", ascendancy: "ties", rewards: "ties", mechanics: "ties", tint: "colour", piece: "name", mood: "does", sign: "does", lair: "body" };
    const rowOf = g => (USED_AS[g.cell] ? g.cell : ROW_OF[g.cell] || (USED_AS[g.kind] ? g.kind : ROW_OF[g.kind] || "about"));
    function usedWords(e, game) {
      const was = [curTone, gameNow]; curTone = "mixed"; gameNow = game;
      try {
        const uniq = l => [...new Set(l)], own = uniq(e.tokens.filter(t => !t.silly && !t.meta && !t.derived && !t.loose).map(t => t.w)), joke = uniq(e.tokens.filter(t => t.silly).map(t => t.w)), all = e.full.length <= MAX_LEN ? uniq([...own, e.full]) : own;
        const short = uniq([...e.tokens.filter(t => t.meta && !t.silly).map(t => t.w), e.nick, INITIALS.get(e.full), ...own.map(w => SAID_SHORT.get(w))].filter(w => w && !own.includes(w)));
        const groups = [], jokes = [], put = (row, l) => { l = uniq(l).filter(w => !own.includes(w)); if (l.length) groups.push([row, l]); };
        if (e.cat === "class") { const patron = THEMES.patronOf(e.name, game), looks = capsuleWords(e.name, game); put("class", [...(patron ? patron.titles : []), ...looks.n, ...looks.a]); put("gear", (THEMES.gearOf(game, (e.isBaseClass ? e.name : e.parentClass || "").toLowerCase()) || []).flat()); }
        put("name", e.tokens.filter(t => (t.derived || t.loose) && !t.silly).map(t => t.w));
        for (const g of allGroupsOf(e, game)) { put(rowOf(g), [...g.n, ...g.a, ...g.who, ...g.hues]); jokes.push(...g.jokes); }
        const cut = uniq(all.map(w => CUTS.get(w.toLowerCase())).filter(Boolean).flatMap(c => c.l.map(cap))), rule = uniq(all.flatMap(cutsByRule));
        return { own, groups, short, cut, rule: rule.filter(w => !cut.includes(w)), joke, jokes: uniq(jokes) };
      } finally { [curTone, gameNow] = was; }
    }
    const fitting = r => (r && r.variants && r.variants.some(v => v.length > MAX_LEN) ? { ...r, variants: r.variants.filter(v => v.length <= MAX_LEN) } : r);
    const wholeOk = w => /^[A-Z][a-z]{3,11}$/.test(w) && !blocked(w);      // the word a link says a piece came from
    /* What a name is made of, worked out from the name alone: its words by the picks first, then the class, then whatever in the game goes by them */
    const SAYS_LITTLE = /^(?:The|A|An|And|Or|Of|In|On|At|To|For|From|By|With|Without|Against|Before|After|Is|Was|Are|Were|Be|Not|No|My|Your|Our|His|Her|Its|Their|I|You|We|They|He|She|It|This|That|Too|But|So|As|Than|Me|Us|Them|All|One)$/;
    const TELLS = ["unique", "boss", "god", "skill", "keystone", "concept", "mechanic", "beast", "ailment", "currency", "league", "place", "base", "notable", "support", "monster"];
    function partsAgain(name, opts) {
      gameNow = opts.game || gameNow;
      const ws = splitCamel(name), out = [], picks = (opts.chips || []).map(id => byId.get(id)).filter(Boolean), who = opts.asc || (opts.cls && opts.cls !== "any" ? opts.cls : null), cls = who && byCat.get("class").find(e => e.name.toLowerCase() === who.toLowerCase() && inGameNow(e)), one = w => w.toLowerCase().replace(/(?:es|s)$/, "");
      const its = new Map(picks.map(e => [e, GROUPLESS.has(e.cat) ? new Set() : new Set(groupsOf(e, gameNow).flatMap(x => [...x.n, ...x.a, ...x.who, ...x.hues, ...x.jokes]))]));
      const owned = cls ? new Set([...(THEMES.patronOf(who, gameNow) || { titles: [] }).titles, ...capsuleWords(who, gameNow).n, ...capsuleWords(who, gameNow).a]) : new Set();
      const findIt = w => {
        const called = e => e.full === w || e.tokens.some(t => !t.loose && !t.derived && one(t.w) === one(w)), src = e => ({ id: e.id, name: e.name, cat: e.cat });
        const p = picks.find(called) || picks.find(e => its.get(e).has(w)); if (p) return src(p);
        if (cls && (cls.full === w || owned.has(w))) return src(cls);
        const l = entries.filter(e => !e.hidden && inGameNow(e) && TELLS.includes(e.cat) && called(e)).sort((x, y) => (one(y.full) === one(w)) - (one(x.full) === one(w)) || TELLS.indexOf(x.cat) - TELLS.indexOf(y.cat) || x.full.length - y.full.length);
        const idea = !(l[0] && one(l[0].full) === one(w)) && entries.find(e => e.cat === "concept" && broadRows.has(e.name.toLowerCase()) && broadRows.get(e.name.toLowerCase()).things.includes(w));      // Lava is no entry of its own: Fire
        return idea ? src(idea) : l[0] ? src(l[0]) : null;
      };
      for (let i = 0; i < ws.length; i++) for (let n = Math.min(4, ws.length - i); n > 0; n--) {
        const w = ws.slice(i, i + n).join(""); if (SAYS_LITTLE.test(ws[i])) continue;
        const source = n > 1 ? (e => e && { id: e.id, name: e.name, cat: e.cat })(entries.find(e => e.full === w && !e.hidden && e.cat !== "quote" && (inGameNow(e) || picks.includes(e)))) : findIt(w);
        if (source) { out.push({ word: w, source }); i += n - 1; break; }
      }
      return out;
    }
    // The list as js/ties.js counts it, before any lines join it, and a mark to tell that both were made from the same data
    const AS_LISTED = [...entries, ...versions], LIST_MARK = AS_LISTED.reduce((n, e) => (n * 31 + e.name.length) % 1000003, AS_LISTED.length);
    /* Every name asked for: how, with what, its seed and where time ran out. In the same order they make the same names again, as what came before counts too (tools/why.mjs).
       Only from the start, so past the first few thousand nothing is kept */
    const CALLS = 3000, calls = [];
    let stopsNext = null, seedOf = () => Math.floor(Math.random() * 4294967296);
    function rolled(how, make) {
      return (...given) => {
        const seed = seedOf(), kept = calls.length < CALLS && { how, given: JSON.stringify(given), seed }; startDice(seed, stopsNext); if (kept) calls.push(kept);
        const r = make(...given); if (kept && stops.length) kept.stops = stops;
        return r;
      };
    }
    // One of the calls once more, and all that was considered on the way if steps is asked for
    function again(call, steps) {
      for (const [, id] of call.given.matchAll(/"(own:[^"]+)"/g)) if (!byId.has(id)) ownWord(id.slice(4));      // typed by the player
      const before = seedOf; seedOf = () => call.seed; stopsNext = call.stops || []; notes = steps ? [] : null;
      try { const r = byCall[call.how](...JSON.parse(call.given)); return steps ? { name: r && r.name, made: r, steps: notes } : r; } finally { seedOf = before; stopsNext = notes = null; }
    }
    const byCall = {};
    const out = { entries: AS_LISTED, byId, search, addLines: (game, text) => { calls.push({ how: "addLines", given: JSON.stringify([game]), seed: 0 }); return addLines(game, text); }, lineNamed, phrases: () => [...phraseMade.values()], partsAgain: rolled("partsAgain", partsAgain), fromName: rolled("fromName", (name, corrupted, opts) => {
        const r = suggest(fromName(name, corrupted), opts);
        return { ...r, variants: r.variants.filter(v => !holdsAny(v.replace(/_/g, ""), opts && opts.never)) };
      }), ownWord, blocked, segments, holdsAny, listMark: () => LIST_MARK, sayings: (id, game) => { const s = sayingsOf(byId.get(id), game); return { groups: s.groups.map(g => ({ says: String(g.row.is), side: g.side, w: g.w, names: g.l.map(x => x.name) })), on: s.on.map(x => x.name), back: s.back.map(x => x.name) }; }, tiesSaid: (id, game) => [...tiesOf(byId.get(id), game).map(([x, k, s]) => [s, x.name]), ...listedWith(byId.get(id), game).map(([x, k, , s]) => [s, x.name])], heaps: (id, game) => heapsOf(byId.get(id), game).map(h => ({ d: h.l[0].d, kind: h.l[0].kind, cat: h.l[0].x.cat, w: h.w, names: h.l.map(b => b.x.name) })), shows: (r, opts) => showsOf(r, wantsOf(opts)), around: (id, game) => groupsOf(byId.get(id), game), why: whyWord, whyLink, trace: traceTo, wayTo, company: (id, game) => bondsOf(byId.get(id), game).map(b => b.x.id),
      // for the tests: the words that belong to a class, an ascendancy or a game
      passives: (cls, game, asc) => new Set(cls && cls !== "any" ? classIds(game, cls, asc) : []),      // ids of all that the class draws on
      cell: (p, cls, game, asc) => (p.source && !p.kin && classCells(game, cls, asc).at.get(p.source.id + "|" + p.word)) || null,
      capsule: (who, game) => { const p = THEMES.patronOf(who, game) || { titles: [], images: [] }, w = capsuleWords(who, game); return [...new Set([...p.titles, ...p.images, ...w.a, ...w.n, ...(/^game/.test(who) ? [] : who.split(/[\s-]+/).map(cap).concat([...THEMES.ascLore(game, who).names]))])]; },
      gearOf: (cls, game) => [...new Set(gearTokens(game, cls).map(t => t.w))],
      wholeOk, blendWords, usedWords: (id, game) => usedWords(byId.get(id), game), usedAs: USED_AS, groups: () => ({ GROUPS, styles: Object.keys(STYLES), SHARES }),
      generate: rolled("generate", opts => fitting(agreed(explained(without(() => decent(() => { const a = generate(opts), was = a && a.name, b = suggest(slangy(a, opts), opts); if (b && b.name !== was) note("reworded", was, b.name); return b; }, opts), opts.never, 200), opts), opts))),
      vaal: rolled("vaal", (name, opts) => (opts && holdsAny(name, opts.never) ? suggest(vaal(name, opts), opts) : without(() => decent(() => suggest(vaal(name, opts), opts), opts, true), opts && opts.never, 100))),
      // for looking into a name: the calls so far, one of them again, and seeds that follow from one number
      calls: () => calls.slice(), again, seedFrom: n => { let at = n | 0; seedOf = () => nextDice(at = (at + 0x6d2b79f5) | 0); } };
    Object.assign(byCall, { generate: out.generate, vaal: out.vaal, fromName: out.fromName, partsAgain: out.partsAgain });
    return out;
