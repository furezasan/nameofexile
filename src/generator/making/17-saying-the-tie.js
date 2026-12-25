    /* ---------- saying what the tie is ----------
       The graph knows how two things are tied: Olroth drops it, the Maraketh made it, Una gives it out. These patterns say so, in one of five ways:
       said     what one is to the other: OlrothHoardedTriskelion
       known    somebody or something by what it is tied to, without its name: KeeperOfTheBarya
       road     where it leads, a step or two further on: BaryaToAscendancy
       between  two that share a third: VaganAndVoriciAgainstTora
       idea     what an idea has to do with: RogKnowsSirens
       They take their turns from the names a neighbour would have been in anyway: see byItsKin() */
    // A row: how the graph says it with {a} first, how it says it from {b}, the names, the sillier ones, then what it does for known (of a, of b) and for two that share a third (two of a, two of b)
    // {tb} is b with The where it is a plain thing, {bs} is whose, {b+} is all of them. A verb in braces drops its s after a plural: {Waits}
    const LIVING = new Set(["god", "boss", "monster", "beast", "faction"]);
    const SAID_AS = [
      { is: /^drops(?: the)?$/, back: /^is dropped by$/, say: "{a}Dropped{tb}|{b}From{a}|{a}Hoarded{tb}|{a}{Guards}{tb}|{as}Last{b}|{a}Bled{b}", silly: "Farmed{a}For{b}|No{b}From{a}|{a}HidMy{b}|OneMore{a}For{b}|{a}OwesMe{b}", a: "{b}Bearer|KeeperOf{tb}|{b}Hoarder|{b}Keeper", b: "{as}Treasure|{as}Prize|GiftOf{a}|StolenFrom{a}|LastGiftOf{a}", aa: "{a}Or{y}For{tb}|{a}And{y}Keep{b}", bb: "{as}{b}And{y}|{b}Or{y}From{a}" },
      { is: /^(?:lives in|is fought in|is hunted in|is a troop in|stands guard in the)$/, back: /^(?:is where you (?:fight|hunt)(?: the)?|is the home of|has the troop)$/, live: "a", say: "{a}{Waits}In{tb}|{a}Haunted{tb}|{a}{Rules}{tb}|{a}Of{tb}|{tb}{Hides}{a}|{a}Beneath{tb}", silly: "{a}{Rents}{tb}|Evicted{a}From{b}|Avoid{b}Because{a}|{a}{Lives}In{b}Rentfree", a: "WardenOf{tb}|TerrorOf{tb}|{bs}Warden|{b}Haunter|LordOf{tb}|HeartOf{tb}", b: "LairOf{a}|{as}Lair|HomeOf{a}|Where{a}{Waits}", aa: "{a}And{y}At{b}|{a}Fought{y}At{b}|{a}And{y}Share{b}", bb: "" },
      { is: /^(?:is met in|is found in(?: the| a)?|appears in|lies in)$/, back: /^(?:is where you meet(?: the)?|is home to)$/, live: "a", say: "{a}{Waits}In{tb}|{a}Of{tb}|{tb}Sheltered{a}|{a}NeverLeft{tb}|{a}CameTo{tb}|{b}{Knows}{a}", silly: "{a}{Rents}{tb}|{a}StillIn{b}|AskFor{a}In{b}", a: "{b}Local|{bs}Own|StrangerIn{tb}", b: "HomeOf{a}|Where{a}{Waits}", aa: "{a}And{y}At{b}|{a}Met{y}In{b}|{a}And{y}Of{b}", bb: "" },
      { is: /^(?:is|was) made by(?: the)?$|^was built by$/, back: /^(?:made|makes(?: the)?|built a)$/, say: "{b}Made{ta}|{a}MadeBy{b}|{b}Shaped{ta}|{b}Dreamt{ta}", silly: "Blame{b}For{a}|{b}Made{a}Again", a: "MadeBy{b}|WorkOf{b}|{bs}Handiwork", b: "", aa: "", bb: "" },
      { is: /^(?:is given by|is the quest of)$/, back: /^(?:gives out|gives you|has the quest)$/, live: "b", say: "{b}SentMe|ErrandFor{b}|{a}For{b}|{b}Asked{a}|{b}SentMeTo{a}", silly: "{b}SentMeAgain|UnpaidBy{b}|{b}CanWait|Skipped{bs}{a}", a: "{bs}Errand|ErrandFor{b}|SentBy{b}|AskedBy{b}", b: "", aa: "", bb: "" },
      { is: /^(?:is a foe of|is a rival of|stands against|scorns|does not trust|plotted to kill)$/, back: /^(?:is scorned by|is not trusted by|was the target of plots by|has a rival in)$/, say: "{a}Against{b}|{a}Defied{b}|{a}Versus{b}|{a}Outlasted{b}|NoPeaceWith{b}", silly: "{a}Blocked{b}|{a}Ghosted{b}|{a}Reported{b}|{a}Muted{b}", a: "{bs}Bane|DoomOf{b}|FoeOf{b}", b: "FoeOf{a}|{as}Quarry", aa: "{a}And{y}Against{b}|{a}And{y}Versus{b}", bb: "{a}Against{b}And{y}" },
      { is: /^was written by$/, back: /^wrote(?: the)?$/, say: "{b}Wrote{ta}|{bs}Last{a}|{a}In{bs}Hand|{b}Signed{ta}", silly: "{b}Typed{a}|{bs}FirstDraft|{b}Overshared", a: "WordsOf{b}|{bs}Confession|SignedBy{b}|InkOf{b}", b: "AuthorOf{ta}", aa: "", bb: "" },
      { is: /^(?:opens(?: the| the way to(?: the)?)?|begins(?: the)?|is an invitation from)$/, back: /^(?:is reached with(?: the)?|is opened (?:by|with)(?: the| a)?|begins with|sends the invitation)$/, say: "{a}{Opens}{tb}|{a}{Unlocks}{tb}|{a}LedTo{tb}|{b}Beyond{ta}|KeyTo{tb}", silly: "No{a}No{b}|Lost{ta}To{b}|{a}SoldFor{b}", dead: true, a: "KeyTo{tb}|DoorTo{tb}|{bs}Threshold", b: "", aa: "", bb: "" },
      { is: /^(?:is a part taken from|is taken from|is what is left of|is left by(?: a)?)$/, back: /^(?:leaves(?: behind| a)?|ended up as|drops the)$/, live: "b", say: "{a}TornFrom{tb}|{b}Left{ta}|{b}Without{ta}|{a}Remembers{b}|{b}LostThe{a}", silly: "{b}{Wants}{a}Back|Borrowed{bs}{a}|{b}Misplaced{a}", a: "LeftBy{tb}|RemainsOf{tb}|AllThatIsLeftOf{b}", b: "", aa: "{bs}{a}And{y}", bb: "" },
      { is: /^(?:turns into|combines into|became|rises again as|can become)$/, back: /^(?:can be won with|is made from|was once(?: a)?|is the nightmare of|is a new form of)$/, say: "Once{a}Now{b}|{a}Became{tb}|{a}TurnedTo{b}|{b}WasOnce{a}", silly: "Traded{a}For{b}|{a}RespeccedTo{b}|Still{a}Not{b}", a: "", b: "", aa: "{a}Or{y}For{tb}", bb: "" },
      { is: /^leads (?:to|through the)$/, back: /^\b$/, say: "{a}LedTo{tb}|From{a}To{b}|{b}Beyond{ta}|Past{ta}To{b}", silly: "Lost{a}And{b}|{a}ThenOops{b}", a: "RoadTo{tb}", b: "", aa: "", bb: "" },
      { is: /^(?:is repaid with(?: a)?)$/, back: /^is what you get for$/, say: "{b}For{a}|{a}Paid{b}|{a}Earned{b}|{a}WorthThe{b}", silly: "OnlyDid{a}For{b}|{a}ForOne{b}", a: "WorthThe{b}", b: "", aa: "", bb: "" },
      { is: /^(?:grants|can give|can bring|brings|gives a point for the|gives points for the|offers the|calls an?|gives something of)$/, back: /^(?:is granted by|can come from|gets points from(?: the)?|is offered by the|is called by|is what you get from)$/, say: "{a}Granted{b}|{b}From{a}|{a}Brought{b}|{a}Woke{b}|{b}Through{a}", silly: "{a}ForThe{b}|No{b}Without{a}|{a}ForFree{b}", a: "BringerOf{b}", b: "GiftOf{a}|BornOf{a}", aa: "", bb: "" },
      { is: /^(?:asks for|needs)(?: the)?$/, back: /^(?:is asked for by|is needed for)$/, far: 1, say: "{a}{Demands}{b}|{b}For{ta}|No{a}Without{b}|{a}{Craves}{b}", silly: "{a}{Needs}More{b}|NotEnough{b}For{a}", a: "", b: "", aa: "", bb: "" },
      { is: /^(?:works with|goes with|is used with|sets off|helps in|is linked to)(?: the)?$/, back: /^(?:works with|is set off by|is helped along by|can be steered by)$/, say: "{a}Fed{b}|{a}Answered{b}|{b}Through{a}|{a}Quickened{b}|{a}Fuelled{b}|{a}Joined{b}", silly: "{a}Carried{b}|{a}LinkedTo{b}|{a}Enabled{b}", a: "", b: "", aa: "", bb: "" },
      { is: /^has to do with(?: the gem from)?$/, back: /^\b$/, idea: true, say: "{a}BornOf{b}|{a}SpokeOf{b}|{b}Called{a}|{b}Shaped{a}|{a}Dreamt{b}", silly: "Ask{a}About{b}|{a}ButMostly{b}|TooMuch{b}For{a}", living: "{a}{Knows}{b}|{a}{Serves}{b}|{a}Chose{b}|{b}Took{a}", a: "", b: "", aa: "{a}And{y}Know{b}|{a}Taught{y}{b}", bb: "" },
      { is: /^(?:is tagged with|is a kind of|is one of(?: the)?)$/, back: /^(?:is a tag of|includes|has among them(?: the)?|counts among its own)$/, idea: true, say: "{b}Within{ta}|{a}FullOf{b}|{b}Shaped{a}|{b}Claimed{a}|{b}Made{a}", silly: "{a}ButMostly{b}|{a}IsTechnically{b}", living: "{a}Among{b+}|{a}Leads{b+}|{a}FearedBy{b+}|LastOf{b+}{a}", a: "", b: "", kind: true, aa: "{a}And{y}Among{b+}|{a}Leads{y}And{b+}", bb: "" },
      { is: /^(?:is a member of|is part of the|is of the|belongs to|is one of the)$/, back: /^(?:has among them(?: the)?|has hold of|counts among its own)$/, live: "a", say: "{a}Among{b}|{a}LeftThe{b}|{b}Claimed{a}|{b}Sent{a}", silly: "{b}Kicked{a}|{a}{Runs}{b}", a: "", b: "", aa: "", bb: "" },
      { is: /^(?:changes(?: the)?|raises(?: the)?|makes longer|charges|makes more likely)$/, back: /^is (?:changed|raised|made longer|charged|more likely) (?:by|with)(?: the)?$/, say: "{a}Stirred{b}|{b}Through{a}|{a}Fed{b}|{b}Heeds{a}", silly: "{a}Buffed{b}|{a}ForMore{b}|MoreMore{b}", a: "", b: "", aa: "", bb: "" },
      { is: /^is anointed with$/, back: /^is in the recipe for$/, say: "{a}AnointedIn{b}|{b}Anointed{a}|{a}DrippedIn{b}", silly: "{b}On{a}Again|{a}{Smells}Like{b}", a: "AnointedIn{b}", b: "", aa: "", bb: "" },
      { is: /^(?:is named after(?: the)?|bears the name of)$/, back: /^(?:gave a name to(?: the)?|gives its name to)$/, say: "{a}NamedFor{b}|{b}Named{ta}|{a}{Honours}{b}|{a}{Remembers}{b}", silly: "{b}{Wants}Royalties|{b}Autographed{a}|{b}Sued{ta}|Free{b}Signature", a: "NamedFor{b}|InMemoryOf{b}", b: "", aa: "", bb: "" },
      { is: /^(?:speaks of|names|tells of|bears the words of|knows|has read up on|warns you about|praises)$/, back: /^(?:is spoken of by(?: the)?|is named (?:in|on)|is told of (?:in|on|by)|is quoted on|is known by|is praised by|is warned about by)$/, say: "{a}Named{b}|{a}{Remembers}{b}|{b}In{ta}", living: "{a}SpokeOf{b}|{a}Named{b}|{a}{Remembers}{b}|{a}WarnedOf{b}", silly: "{a}Mentioned{b}Again|{a}Quoted{b}", a: "", b: "", aa: "", bb: "" },
      { is: /^(?:serves(?: under)?|follows|worships|is the champion of|works jobs for|is a disciple of)$/, back: /^(?:is served by(?: the)?|is followed by|is worshipped by|is championed by|hires)$/, say: "{a}{Serves}{b}|{a}KneltTo{b}|{b}{Commands}{a}|{a}SwornTo{b}|{b}Sent{a}", silly: "{a}InternsFor{b}|{b}Underpays{a}", a: "SwornTo{b}|{bs}Servant|HandOf{b}", b: "{as}Master|WhoCommands{a}", aa: "{a}And{y}Serve{b}", bb: "" },
      { is: /^(?:is an ally of|is a friend of|is an old mate of|admires|has eyes for)$/, back: /^(?:is admired by|caught the eye of)$/, say: "{a}StoodWith{b}|{a}{Trusts}{b}|{a}Beside{b}|{a}Fought For{b}", silly: "{a}Carries{b}|{a}Friended{b}|{a}Simps{b}", a: "FriendOf{b}|{bs}Ally", b: "FriendOf{a}|{as}Ally", aa: "{a}And{y}For{b}", bb: "" },
      { is: /^(?:slew|overthrew|punished|brought down|laid waste to|hunts|can catch)$/, back: /^(?:was (?:slain|overthrown|punished|brought down|laid waste) by|is hunted by|can be caught (?:by|with))$/, say: "{a}Slew{b}|{b}FellTo{a}|{b}{Fears}{a}|{a}Ended{b}", silly: "{a}Oneshot{b}|{a}Deleted{b}", a: "{bs}Bane|DoomOf{b}", b: "FallenTo{a}", aa: "", bb: "", catches: "{a}Caught{b}|{a}{Hunts}{b}|{b}Escaped{a}" },
      { is: /^is next to$/, back: /^\b$/, say: "{a}Beside{b}|{a}To{b}|Past{a}To{b}|{b}Beyond{a}", silly: "{a}ThenRespec|{a}OnTheWayTo{b}", a: "", b: "", aa: "", bb: "" },
      { things: true, is: /^has the base type$/, back: /^is the base type of$/, say: "{a}WasOnce{tb}|{b}Became{a}|{a}Within{tb}", silly: "Chanced{b}To{a}|{b}ButNo{a}", a: "", b: "", aa: "{a}Or{y}", bb: "" },
      { is: /^holds the soul of$/, back: /^has its soul kept in$/, say: "{a}{Holds}{b}|{b}Within{a}|{a}Caged{b}|{b}BoundIn{a}", silly: "{a}Bottled{b}|Free{b}From{a}", a: "SoulOf{b}|PrisonOf{b}", b: "", aa: "", bb: "" },
      { is: /^(?:sells|can sell you a|trades for|gives out)$/, back: /^(?:is sold by|is traded to|is worth something to)$/, live: "a", say: "{a}{Sells}{b}|{b}From{a}|{a}{Hoards}{b}|{b}For{a}", silly: "{a}Overpriced{b}|{a}{Wants}Two{b}|LowballedBy{a}", a: "{b}Merchant|{b}Seller|{b}Broker", b: "", aa: "", bb: "" },
      { is: /^(?:betrayed|defected from|fooled|stole from)$/, back: /^(?:was betrayed by|was fooled by|was robbed by|was abandoned by)$/, say: "{a}Betrayed{b}|{b}Trusted{a}|{a}{Forgets}{b}", silly: "{a}Scammed{b}|{b}Unfriended{a}", a: "TraitorTo{b}|{bs}Traitor", b: "BetrayedBy{a}", aa: "", bb: "" },
      { is: /^imprisoned$/, back: /^(?:was imprisoned by|is trapped aboard)$/, say: "{a}Chained{b}|{b}Escaped{a}|{a}{Holds}{b}", silly: "{a}Grounded{b}|Free{b}", a: "{bs}Jailer", b: "{as}Captive|PrisonerOf{a}", aa: "", bb: "" },
      { is: /^ends with$/, back: /^\b$/, say: "{a}{Ends}With{b}|{b}{Awaits}{a}|{a}LedTo{b}", silly: "{a}OrMeet{b}", a: "Until{tb}", b: "", aa: "", bb: "" },
      { is: /^is an atlas passive about$/, back: /^has the atlas passive$/, say: "{a}Called{b}|{b}Answered{a}|{a}Woke{b}", silly: "{a}ForMore{b}|SpeccedFor{b}", a: "", b: "", aa: "", bb: "" }
    ].map((r, i) => ({ ...r, i, ...Object.fromEntries(["say", "silly", "living", "catches", "a", "b", "aa", "bb"].map(k => [k, (r[k] || "").split("|").map(f => f.replace(/ /g, "")).filter(Boolean)])) }));
    // Steps that lead on: a drop, a key, a quest and what it is repaid with. Not from a monster to its area and on to the next monster
    const ROAD_ON = /^(?:drops|opens.*|begins.*|leads to|grants|gives a? ?points? for the|gives out|is repaid with.*|ends with|turns into|combines into|can give|brings|is an invitation from|is where you earn an|offers the)$/, ROAD_BACK = /^(?:is dropped by|is reached with.*|is opened (?:by|with).*|is granted by|gets points from.*|is given by|is what you get for|is made from|can be won with|is offered by the|begins with|is earned in the)$/;
    const ROADS = ["{a}To{z}", "{a}To{z}", "From{a}To{z}", "{a}Then{m}Then{z}", "{a}{m}{z}", "{z}Through{m}", "{z}Beyond{m}", "{a}LedTo{z}"], ROADS_SILLY = ["{a}To{z}Speedrun", "Skipped{m}For{z}", "{a}ThenMaybe{z}", "Took{a}For{z}"];
    const SAID_NOT = new Set(["quote", "class", "expansion", "mtx", "meta", "build", "own"]), LEAGUE_ONLY = x => x.cat === "league";
    const saidSeen = new Map();
    // What the graph says of one thing, by the rows above: { row, side: which of the two it is, l: the others, far }
    function sayingsOf(e, game) {
      const key = game + "|" + e.id; if (saidSeen.has(key)) return saidSeen.get(key);
      const at = new Map(), on = new Map(), here = x => x && x !== e && !x.hidden && (x.game === "b" || x.game === game) && !SAID_NOT.has(x.cat) && !VERSION.test(x.name) && (!LEAGUE_ONLY(x) || e.cat === "league");
      const put = (x, kind, say) => {
        if (!here(x)) return;
        for (const [re, way] of [[ROAD_ON, "on"], [ROAD_BACK, "back"]]) if (re.test(say) && !["monster", "beast", "viscera", "base", "writing"].includes(x.cat)) { if (!on.has(way)) on.set(way, new Set()); on.get(way).add(x); }
        for (const r of SAID_AS) for (const side of ["a", "b"]) {
          if (!(side === "a" ? r.is : r.back).test(say) && !(side === "b" && r.idea && r.is.test(say) && /^(?:concept|mechanic)$/.test(e.cat))) continue;
          const a = side === "a" ? e : x, b = side === "a" ? x : e;
          if (r.idea && !(b.cat === "concept" || b.cat === "mechanic" && /^has to do/.test(say)) || r.idea && a.cat === "concept" || r.dead && LIVING.has(a.cat) || r.live && !LIVING.has((r.live === "a" ? a : b).cat)) continue;      // a Belt is no idea, and a ring waits in no cave
          const k = r.i + side; if (!at.has(k)) at.set(k, { row: r, side, l: new Set(), far: (FAR[kind] || 3) + (r.far || 0) }); at.get(k).l.add(x); at.get(k).far = Math.min(at.get(k).far, (FAR[kind] || 3) + (r.far || 0)); return;
        }
      };
      for (const [x, kind, say] of tiesOf(e, game)) put(x, kind, say);
      for (const [x, kind, , say] of listedWith(e, game)) put(x, kind, say);
      // What only the lists of the generator have: the supports of a skill, what is on an idea's page
      for (const [kind, l, rel] of waysFrom(e, game, true)) { const say = kind === "fits" ? "works with" : kind === "drops" ? { loot: "drops", drops: "is dropped by" }[rel] : e.cat === "concept" && /^(?:general|about)$/.test(kind) ? "has to do with" : null; if (say) for (const x of l) put(x, kind, say); }
      const out = { groups: [...at.values()].map(g => ({ ...g, l: [...g.l], w: FADES ** (g.far - 1) * Math.min(1, 0.3 + g.l.size * 0.12) })), on: [...(on.get("on") || [])], back: [...(on.get("back") || [])] };
      if (saidSeen.size > 600) saidSeen.clear(); saidSeen.set(key, out);
      return out;
    }
    const NAMED_FOLK = new Set(entries.filter(e => e.cat === "god" || e.cat === "boss").map(e => e.name.split(/[ ,]/)[0]).filter(w => !/^(?:The|Lord|King|Queen|High|General|Captain|Count|Lady|Brother|Sister|Saint|Father|Mother)$/.test(w) && !known(w)));
    const flatName = s => s.toLowerCase().replace(/[^a-z]/g, "");
    // The word it goes by, not one that is already said (others: what is said, or something that must not be): a name before a plain word. But Doryani is not his belt, and Lunaris is not her temple: what is not somebody goes by a word of its own
    function saidWord(x, others) {
      const no = others.filter(Boolean).map(o => flatName(typeof o.w === "string" ? o.w : o.name)), ok = v => v && !no.some(n => n.includes(flatName(v.w)) || flatName(v.w).includes(n)), l = goodWords(x).filter(ok), someone = v => THEMES.NAMES.has(v.w) || NAMED_FOLK.has(v.w), its = LIVING.has(x.cat) || x.cat === "concept" ? l : l.filter(v => !someone(v) && !(x.name.includes(v.w + "'s ") || x.name.includes(v.w + "s' "))), names = its.filter(v => v.name), o = its !== l && !its.length ? null : names.length ? pick(names) : its.length ? pick(its) : companyWord(x);
      if (!l.length && okWord(x.name) && ok({ w: x.name })) return { w: x.name, name: false };      // Fishing
      const last = !LIVING.has(x.cat) && x.name.split(/[ -]/).pop(), main = last && (its.find(v => v.w === last) || !its.length && !COMPANY_DULL.test(last) && !/^(?:Class|Item|Tree|Skill)$/.test(last) && okWord(last) && !mixBad(last) && !NOT_THING.test(last) && ok({ w: last }) && { w: last, name: false });      // a gate is a gate, whoever is behind it
      return main && (!ok(o) || Math.random() < 0.6) ? main : ok(o) ? o : null;
    }
    const noThe = o => o.name || isPlural(o.w) || MIX_MASS.has(o.w) || OF_HELD.has(o.w.toLowerCase()) || UNCOUNTED.test(o.w), severalOf = o => !o.name && isPlural(o.w) && !/^(?:Atlas|Chaos)$/.test(o.w);
    // words: { a: [word, whose] }. The is left out where it makes the name too long
    function tieFilled(kind, form, words, recent) {
      const used = [...form.matchAll(/\{t?([a-z])[s+]?\}/g)].map(m => m[1]); if (used.some(k => !words[k])) return null;
      const fill = the => { let last = null; return form.replace(/\{(t?)([a-z])([s+]?)\}|\{([A-Z][a-z]+)\}/g, (m, t, k, s, verb) => { if (verb) return last && severalOf(last) ? verb.replace(/s$/, "") : verb; const o = words[k][0]; last = o; return (t && the && !noThe(o) ? "The" : "") + (s === "s" || s && !noThe(o) && !/(?:ead|ing)$/.test(o.w) ? ownerForm(o.w) : o.w); }).replace(/TheThe/g, "The"); };
      const n = fill(true).length <= MAX_LEN ? fill(true) : fill(false), ks = [...new Set(used)];
      if (new Set(ks.map(k => single(words[k][0].w).toLowerCase())).size < ks.length) return null;
      return mixName(kind, n, ks.sort((p, q) => n.indexOf(words[p][0].w) - n.indexOf(words[q][0].w)).map(k => [words[k][0].w, words[k][1]]), recent);
    }
    // Demon is what somebody is, not what they know: the kinds are told by their own row
    const KIND_ROW = SAID_AS.find(r => r.kind), rowFor = (r, b, a, game) => (r.idea && !r.kind && LIVING.has(a.cat) && sayingsOf(b, game).groups.some(g => g.row === KIND_ROW && g.side === "b" && g.l.some(x => LIVING.has(x.cat))) ? KIND_ROW : r);
    const byShare = l => { const all = l.reduce((n, g) => n + g.w, 0); let at = Math.random() * all; return l.find(g => (at -= g.w) <= 0) || l[l.length - 1]; };
    const SAY_WAYS = {
      said(c, to) {
        const { e, game, silly, recent } = c, l = sayingsOf(e, game).groups.filter(g => !to || g.l.includes(to)); if (!l.length) return null;
        const g = byShare(l), x = to || pick(g.l), we = saidWord(e, []), wx = we && saidWord(x, [we]); if (!wx) return null;
        const a = g.side === "a" ? e : x, r = rowFor(g.row, a === e ? x : e, a, game), forms = silly && r.silly.length ? r.silly : r.living.length && LIVING.has(a.cat) && Math.random() < 0.7 ? r.living : r.catches.length && x.cat !== "boss" && e.cat !== "boss" ? r.catches : r.say, mine = g.side, form = pick(forms), whole = /\{t?a[s+]?\}/.test(form) && /\{t?b[s+]?\}/.test(form);
        if (!whole && (to || c.free || !new RegExp("\\{t?" + mine + "[s+]?\\}").test(form) && Math.random() < 0.6)) return null;
        const r2 = tieFilled("said", form, { [mine]: [we, e], [mine === "a" ? "b" : "a"]: [wx, x] }, recent);
        return r2 && { ...r2, via: [x.id] };
      },
      known(c) {
        const { e, game, recent } = c, l = sayingsOf(e, game).groups.filter(g => g.row[g.side].length); if (!l.length) return null;
        const g = byShare(l), x = pick(g.l), w = saidWord(x, [e]); if (!w) return null;
        if (/Master|Servant|Friend/.test(g.row[g.side].join()) && !LIVING.has(e.cat)) return null;
        const r = tieFilled("known", pick(g.row[g.side]), { [g.side === "a" ? "b" : "a"]: [w, x] }, recent); return r && { ...r, via: [x.id] };
      },
      road(c) {
        const { e, game, silly, recent } = c, back = Math.random() < 0.4, step = x => sayingsOf(x, game)[back ? "back" : "on"];
        // An idea starts from who or what it is about: War, The Father of War, the Book of Skill
        const first = e.cat === "concept" ? sayingsOf(e, game).groups.flatMap(g => g.l).filter(x => ["boss", "god", "quest", "mechitem", "place"].includes(x.cat)) : step(e); if (!first.length) return null;
        for (let k = 0; k < 6; k++) {
          const m = pick(first), on = step(m).filter(x => x !== e && x !== m); if (!on.length) continue;
          let z = pick(on), way = [m, z]; const more = step(z).filter(x => x !== e && x !== m && x !== z); if (more.length && Math.random() < 0.4) way.push(z = pick(more));
          const we = saidWord(e, []), wz = we && saidWord(z, [we]), wm = wz && saidWord(m, [we, wz]); if (!wz) continue;
          const r = tieFilled("road", pick(silly && !back ? ROADS_SILLY : ROADS), back ? { a: [wz, z], z: [we, e], ...(wm ? { m: [wm, m] } : {}) } : { a: [we, e], z: [wz, z], ...(wm ? { m: [wm, m] } : {}) }, recent);
          if (r && r.parts.some(p => p.source && p.source.id === e.id)) return { ...r, via: way.map(x => x.id) };
        }
        return null;
      },
      between(c, idea) {
        const { e, game, recent } = c, l = sayingsOf(e, game).groups.filter(g => g.row[g.side + g.side].length && !!g.row.idea === !!idea); if (!l.length) return null;
        const g = byShare(l), s = g.side, o = s === "a" ? "b" : "a", x = pick(g.l), twin = sayingsOf(x, game).groups.find(h => h.row === g.row && h.side === o); if (!twin) return null;
        const y = pick(twin.l.filter(y => y !== e && !SAID_NOT.has(y.cat))), said = pick((s === "a" ? rowFor(g.row, x, e, game) : g.row)[s + s]); if (!y || g.row.idea && !(LIVING.has(e.cat) && LIVING.has(y.cat))) return null;
        const we = saidWord(e, []), wx = we && saidWord(x, [we]), wy = wx && saidWord(y, [we, wx]); if (!wy) return null;
        const r = tieFilled(idea ? "idea" : "between", said, { [s]: [we, e], [o]: [wx, x], y: [wy, y] }, recent); return r && { ...r, via: [x.id, y.id] };
      },
      idea(c) {
        const { e, game, recent } = c; if (e.cat !== "concept") return SAY_WAYS.between(c, true);
        const g = sayingsOf(e, game).groups.filter(g => g.row.idea && g.side === "b" && g.l.length > 1); if (!g.length) return null;
        const row = byShare(g), a = pick(row.l), y = pick(row.l), form = pick(rowFor(row.row, e, a, game).aa); if (a === y || !(LIVING.has(a.cat) && LIVING.has(y.cat))) return null;
        const we = saidWord(e, []), wa = we && saidWord(a, [we]), wy = wa && saidWord(y, [we, wa]); if (!wy) return null;
        const r = tieFilled("idea", form, { a: [wa, a], y: [wy, y], b: [we, e] }, recent); return r && { ...r, via: [a.id, y.id] };
      }
    };
    const SAY_SHARES = [["said", 5], ["known", 2], ["road", 5], ["between", 3], ["idea", 5]];
    // to: only of these two. free: nothing was picked, so the name has to say both
    function sayTheTie(opts, e, game, to, free) {
      const tone = opts.tone || "mixed", c = { e, game, free, recent: new Set((opts.avoid || []).map(n => String(n).toLowerCase())), silly: tone === "silly" ? Math.random() < 0.75 : tone === "mixed" && Math.random() < 0.3 };
      curGame = gameNow = game; curTone = tone;
      const cls = wantsOf(opts).filter(w => w.cls);
      for (let k = 0; k < 6; k++) {
        const way = to ? "said" : byShare(SAY_SHARES.filter(([n]) => !free || n !== "known").map(([n, w]) => ({ n, w }))).n, r = SAY_WAYS[way](c, way === "said" ? to : undefined);
        if (r && reads(r, { ...opts, chips: [...(opts.chips || []), ...r.via] }) && (!cls.length || showsOf(r, cls).every(Boolean))) return free || to ? r : { ...r, tells: e.id };
      }
      return null;
    }
    // Something with ties to say, when nothing was picked. Not a league's own: those wait for their league
    const freeSeen = {};
    function anyTied(game) {
      const l = freeSeen[game] || (freeSeen[game] = entries.filter(e => ["god", "boss", "unique", "place", "quest", "faction", "skill", "mechitem", "concept"].includes(e.cat) && !e.hidden && !e.extra && (e.game === "b" || e.game === game) && !VERSION.test(e.name) && !leaguesOf(e, game).length));
      return pick(l);
    }
