    /* The group "tied": a pick told by what the graph ties it to. First whether it is its turn (tiedOf) and how the name is made (byItsKin): a relative takes
       the pick's place, or stands beside it, or the name says what the tie is. How to say it is below, with the odds of each way in SAY_SHARES.
       Its share of all names is the row "tied" of GROUPS in 18-choosing-a-style.js */
    // A league is mostly told by what is in it and what that is tied to (TangmazuRush, SimulacrumFarmer): how far each counts is in 09-relatives.js
    // So is a mechanic, a place, a quest or an idea with much on its page, a little less: Skill Tree by its passives, Scarab by the scarabs, Fire by what burns. Beside another pick it is there by its own word
    // Somebody or something with a name of its own: with whom or what it is tied to, and then mostly by its own name as well (Kitava and Utula). A skill less, or its supports would crowd out what is said of it.
    // Not with what it merely is, such as a Belt. An item with a turn (02-around-a-pick.js) mostly on that of its name, so its mods and its text keep theirs
    const TIED_LEAN = { league: 1.8, held: 1.4, named: 1, skill: 0.7, nameTurn: 1.6, otherTurn: 0.3, loose: 0.42 };      // against the share of the group "tied". loose: of what is only tied to ideas and the like
    const NAMED_STAYS = 0.8, KNOWN_STAYS = 0.6, NAMED = new Set(["god", "boss", "monster", "beast", "faction", "unique", "skill", "support", "base", "currency", "mechitem", "card", "socket", "viscera", "keystone", "notable", "writing"]), BLAND = new Set(["theme", "general", "ours", "tagged", "listed", "mod", "changes", "looks", "carry", "same"]);
    const TIE_SAID = 0.55;      // how many of those say what the tie is: SAY_WAYS, below
    const WAY_ONLY = new Set(["class", "mtx", "meta", "build", "expansion"]), HELD = new Set(["mechanic", "concept", "place", "quest", "meta"]);
    // What a name of the group "tied" can be made of: { e, heaps, say: how often the tie is put in words, chance: the group's share, less for a pick with few ties }. null: nothing
    function tiedOf(opts) {
      const chips = (opts.chips || []).map(id => byId.get(id)), game = opts.game === "2" ? "2" : "1", share = GROUPS.tied; if ((opts.locks || []).length || opts.frame) return null;
      const e = pick(chips.filter(e => e && (e.cat === "league" || (HELD.has(e.cat) || NAMED.has(e.cat)) && chips.length < 2)));
      if (!e) {
        if (chips.length === 2) { const [a, b] = chips; return a && b && a.cat !== "own" && b.cat !== "own" && sayingsOf(a, game).groups.some(g => g.l.includes(b)) ? { e: a, b, game, chance: share[3] / 100 } : null; }
        return !chips.length ? { free: true, game, chance: share[opts.cls && opts.cls !== "any" ? (opts.asc ? 4 : 5) : 6] / 100 } : null;
      }
      const one = share[opts.cls && opts.cls !== "any" ? (opts.asc ? 0 : 1) : 2] / 100, league = e.cat === "league", idea = e.cat === "concept", all = heapsOf(e, game).filter(h => h.l[0].x.cat !== "quote" && !WAY_ONLY.has(h.l[0].x.cat));
      if (NAMED.has(e.cat)) {
        const heaps = all.filter(({ l: [b] }) => b.d <= 3 && !BLAND.has(b.kind) && !(b.kind === "isOf" && b.x.cat !== "concept")), lean = e.cat === "skill" || e.cat === "support" ? TIED_LEAN.skill : itemTurn ? (itemTurn.cell === "name" ? TIED_LEAN.nameTurn : TIED_LEAN.otherTurn) : TIED_LEAN.named;
        return { e, game, heaps, stays: true, say: TIE_SAID, chance: one * Math.min(lean, Math.max(heaps.reduce((n, h) => n + h.l.length * 0.33, 0), TIED_LEAN.loose * Math.min(1, sayingsOf(e, game).groups.length))) };
      }
      const near = league ? 3 : idea ? 3.5 : 2.5, heaps = all.filter(h => league || h.l[0].d < near || idea && h.l[0].kind !== "theme" && h.l[0].kind !== "general");
      const much = h => (h.l[0].d < 3 || idea ? h.l.length * (league ? 0.42 : idea ? 0.17 : h.l[0].kind === "about" ? (e.cat === "meta" ? 0.56 : 0.22) : 0.07) : h.l[0].kind === "cameWith" ? Math.min(0.56, h.l.length * 0.056) : 0);
      const say = e.cat !== "meta" && chips.length < 2 && !heaps.some(h => h.l[0].kind === "holds" && h.l.length > 40) ? TIE_SAID * (league ? 0.4 : 1) : 0;
      return { e, game, heaps, say, chance: one * Math.min(league ? TIED_LEAN.league : TIED_LEAN.held, heaps.reduce((n, h) => n + much(h), 0)) };
    }
    function byItsKin(t, opts) {
      const { e, b, game, heaps } = t, said = (...a) => { const r = freely(() => sayTheTie(...a)); return r && { ...r, group: "tied" }; };
      if (t.free) return said(opts, anyTied(game), game, null, true);
      if (b) return said(opts, e, game, b);
      if (dice() < t.say) { const r = said(opts, e, game); if (r) return r; }
      for (let k = 0; k < 4 && heaps.length; k++) { const r = kinRoll(opts, e, heaps, t.stays && dice() < (knownBy(e, game).length > 3 ? KNOWN_STAYS : NAMED_STAYS)); if (r) return r; }
      return null;
    }
    const freely = make => { const turn = groupTurn; groupTurn = null; try { return make(); } finally { groupTurn = turn; } };      // a name within a name draws a group of its own
    function kinRoll(opts, e, heaps, stays) {
      let at = dice() * heaps.reduce((n, h) => n + h.w, 0), i = 0; while (i < heaps.length - 1 && (at -= heaps[i].w) > 0) i++;
      const { x, kind, way } = pick(heaps[i].l), from = way.length > 1 && (kind === "story" || kind === "mention" || dice() < 0.4) ? way[way.length - 2] : null;      // somebody further off comes with the one they are tied to
      // A meme stays in the name, beside what the joke is on: nobody would guess Golden Door from Izaro alone
      const via = e.cat === "meta" || stays ? [e.id, x.id] : from ? [from.id, x.id] : [x.id], mine = { ...opts, chips: [...new Set(opts.chips.flatMap(id => id === e.id ? via : [id]))] }, r = freely(() => rollOnce(mine));
      return r && reads(r, mine) && showsOf(r, wantsOf(mine)).every(Boolean) && via.every(id => r.parts.some(p => p.source && p.source.id === id)) ? { ...r, group: "tied", tells: e.id, via: way.map(y => y.id) } : null;
    }
    /* ---------- saying what the tie is ----------
       The graph knows how two things are tied: Olroth drops it, the Maraketh made it, Una gives it out. These patterns say so, in one of five ways:
       said     what one is to the other: OlrothHoardedTriskelion
       known    somebody or something by what it is tied to, without its name: KeeperOfTheBarya
       road     where it leads, a step or two further on: BaryaToAscendancy
       between  two that share a third: VaganAndVoriciAgainstTora
       idea     what an idea has to do with: RogKnowsSirens
       They take their turns from the names a neighbour would have been in anyway: see byItsKin() */
    // A row: how the graph says it with {a} first, how it says it from {b}, the names, the sillier ones, then what it does for known (of a, of b) and for two that share a third (two of a, two of b)
    // {tb} is b with The where it is a plain thing, {bs} is whose, {b+} is all of them, {b1} is one of them. A verb in braces drops its s after a plural: {Waits}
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
      { is: /^has to do with(?: the gem from)?$/, back: /^\b$/, idea: true, say: "{a}BornOf{b+}|{a}SpokeOf{b+}|{b}Called{a}|{b}Shaped{a}|{a}Dreamt{b}", silly: "Ask{a}About{b+}|{a}ButMostly{b+}|TooMuch{b+}For{a}", living: "{a}{Knows}{b}|{a}{Serves}{b}|{a}Chose{b}|{b}Took{a}", a: "", b: "", aa: "{a}And{y}Know{b}|{a}Taught{y}{b}", bb: "" },
      { is: /^(?:is tagged with|is a kind of|is one of(?: the)?)$/, back: /^(?:is a tag of|includes|has among them(?: the)?|counts among its own)$/, idea: true, say: "{b}Within{ta}|{a}FullOf{b+}|{b}Shaped{a}|{b}Claimed{a}|{b}Made{a}", silly: "{a}ButMostly{b+}|{a}IsTechnically{b1}", living: "{a}Among{b+}|{a}Leads{b+}|{a}FearedBy{b+}|LastOf{b+}{a}", a: "", b: "", kind: true, aa: "{a}And{y}Among{b+}|{a}Leads{y}And{b+}", bb: "" },
      { is: /^(?:is a member of|is part of the|is of the|belongs to|is one of the)$/, back: /^(?:has among them(?: the)?|has hold of|counts among its own)$/, live: "a", say: "{a}Among{b}|{a}LeftThe{b}|{b}Claimed{a}|{b}Sent{a}", silly: "{b}Kicked{a}|{a}{Runs}{b}", a: "", b: "", aa: "", bb: "" },
      { is: /^(?:changes(?: the)?|raises(?: the)?|makes longer|charges|makes more likely)$/, back: /^is (?:changed|raised|made longer|charged|more likely) (?:by|with)(?: the)?$/, say: "{a}Stirred{b}|{b}Through{a}|{a}Fed{b}|{b}Heeds{a}", silly: "{a}Buffed{b}|{a}ForMore{b}|MoreMore{b}", a: "", b: "", aa: "", bb: "" },
      { is: /^is anointed with$/, back: /^is in the recipe for$/, say: "{a}AnointedIn{b}|{b}Anointed{a}|{a}DrippedIn{b}", silly: "{b}On{a}Again|{a}{Smells}Like{b}", a: "AnointedIn{b}", b: "", aa: "", bb: "" },
      { is: /^(?:is named after(?: the)?|bears the name of)$/, back: /^(?:gave a name to(?: the)?|gives its name to)$/, say: "{a}NamedFor{b}|{b}Named{ta}|{a}{Honours}{b}|{a}{Remembers}{b}", silly: "{b}{Wants}Royalties|{b}Autographed{a}|{b}Sued{ta}|Free{b}Signature", a: "NamedFor{b}|InMemoryOf{b}", b: "", aa: "", bb: "" },
      { is: /^(?:speaks of|names|tells of|bears the words of|knows|has read up on|warns you about|praises)$/, back: /^(?:is spoken of by(?: the)?|is named (?:in|on)|is told of (?:in|on|by)|is quoted on|is known by|is praised by|is warned about by)$/, say: "{a}Named{b}|{a}{Remembers}{b}|{b}In{ta}", living: "{a}SpokeOf{b}|{a}Named{b}|{a}{Remembers}{b}|{a}WarnedOf{b}", silly: "{a}Mentioned{b}Again|{a}Quoted{b}", a: "", b: "", aa: "", bb: "" },
      { is: /^(?:serves(?: under)?|follows|worships|is the champion of|works jobs for|is a disciple of)$/, back: /^(?:is served by(?: the)?|is followed by|is worshipped by|is championed by|hires)$/, say: "{a}{Serves}{b}|{a}KneltTo{b}|{b}{Commands}{a}|{a}SwornTo{b}|{b}Sent{a}", silly: "{a}InternsFor{b}|{b}Underpays{a}", a: "SwornTo{b}|{bs}Servant|HandOf{b}", b: "{as}Master|WhoCommands{a}", aa: "{a}And{y}Serve{b}", bb: "" },
      { is: /^(?:is an ally of|is a friend of|is an old mate of|admires|has eyes for)$/, back: /^(?:is admired by|caught the eye of)$/, say: "{a}StoodWith{b}|{a}{Trusts}{b}|{a}Beside{b}|{a}FoughtFor{b}", silly: "{a}Carries{b}|{a}Friended{b}|{a}Simps{b}", a: "FriendOf{b}|{bs}Ally", b: "FriendOf{a}|{as}Ally", aa: "{a}And{y}For{b}", bb: "" },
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
    const ROADS = ["{a}To{z}", "{a}To{z}", "From{a}To{z}", "{a}Then{m}Then{z}", "{z}Through{m}", "{z}Beyond{m}", "{a}LedTo{z}"], ROADS_SILLY = ["{a}To{z}Speedrun", "Skipped{m}For{z}", "{a}ThenMaybe{z}", "Took{a}For{z}"];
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
    // Somebody else's part of a name: Death's Guide is not Death, a Harbinger of Lunaris is not Lunaris. And Elder Madox is not the Elder
    const anothers = (w, name) => new RegExp("\\b" + w + "(?:'s|s') | of (?:the )?" + w + "\\b").test(name), rankOnly = (w, x) => goesBy(w) && /^(?:god|boss)$/.test(x.cat) && new RegExp("^(?:The )?" + w + " [A-Z]").test(x.name);
    // The word it goes by, not one that is already said (others: what is said, or something that must not be): a name before a plain word. But Doryani is not his belt, and Lunaris is not her temple: what is not somebody goes by a word of its own
    function saidWord(x, others) {
      const no = others.filter(Boolean).map(o => flatName(typeof o.w === "string" ? o.w : o.name)), ok = v => v && !no.some(n => n.includes(flatName(v.w)) || flatName(v.w).includes(n)), l = goodWords(x).filter(ok), someone = v => THEMES.NAMES.has(v.w) || NAMED_FOLK.has(v.w), its = x.cat === "concept" ? l : LIVING.has(x.cat) ? l.filter(v => !anothers(v.w, x.name) && !rankOnly(v.w, x)) : l.filter(v => !someone(v) && !(x.name.includes(v.w + "'s ") || x.name.includes(v.w + "s' "))), names = its.filter(v => v.name), o = its !== l && !its.length ? null : names.length ? pick(names) : its.length ? pick(its) : companyWord(x);
      if (!l.length && okWord(x.name) && ok({ w: x.name })) return { w: x.name, name: false };      // Fishing
      const last = !/^(?:god|boss|faction)$/.test(x.cat) && x.name.split(/ of /)[0].split(/[ -]/).pop(), main = last && (its.find(v => v.w === last) || (!its.length || LIVING.has(x.cat) && known(last)) && !COMPANY_DULL(last) && !/^(?:Class|Item|Tree|Skill)$/.test(last) && okWord(last) && !mixBad(last) && !NOT_THING(last) && ok({ w: last }) && { w: last, name: false });      // a gate is a gate, whoever is behind it
      if (x.name === "Ezomyte") return ok({ w: "Ezomytes" }) ? { w: "Ezomytes", name: true } : null;      // the people, not one of them
      return main && (!ok(o) || LIVING.has(x.cat) || dice() < 0.6) ? main : ok(o) ? o : null;
    }
    const noThe = o => o.name || isPlural(o.w) || MASS(o.w) || OF_HELD.has(o.w.toLowerCase()) || UNCOUNTED(o.w), severalOf = o => !o.name && isPlural(o.w) && !/^(?:Atlas|Chaos)$/.test(o.w);
    const isTitle = (o, x) => LIVING.has(x.cat) && x.cat !== "monster" && x.cat !== "beast" && goesBy(o.w), onlyOne = o => (o.name || /ing$/.test(o.w) ? "" : oneOf(o.w));
    // words: { a: [word, whose] }. The is left out where it makes the name too long, but not before a title: InkOfTheAwakener, or another name
    function tieFilled(kind, form, words, recent) {
      const used = [...form.matchAll(/\{t?([a-z])[s+1]?\}/g)].map(m => m[1]); if (used.some(k => !words[k])) return null;
      const loose = loosely(), one = loose && /TooMuch|ButMostly/.test(form);
      const fill = the => { let last = null; return form.replace(/\{(t?)([a-z])([s+1]?)\}|\{([A-Z][a-z]+)\}/g, (m, t, k, s, verb, at) => { if (verb) return last && severalOf(last) ? verb.replace(/s$/, "") : verb; const [o, x] = words[k]; last = o;
        const title = !loose && isTitle(o, x) && !/(?:No|Last|One|More)$/.test(form.slice(0, at)) && !form.startsWith("Signature", at + m.length), ofOne = kind === "known" && x.cat !== "concept" && /(?:Of|For|By|To|From)$/.test(form.slice(0, at)) && onlyOne(o);
        return (title || (t || ofOne) && the && !noThe(o) ? "The" : s === "1" ? onlyOne(o) : "") + (s === "s" ? ownerForm(o.w) : s === "+" && !one && onlyOne(o) ? plural(o.w) : o.w); }).replace(/TheThe/g, "The").replace(/^TooMuch/, () => (!one && onlyOne(words.b[0]) || severalOf(words.b[0]) ? "TooMany" : "TooMuch")); };
      if (used.some(k => form.includes("{" + k + "s}") && /ed$/.test(words[k][0].w) && isAdjective(words[k][0].w))) return null;      // Deserted has no warden of its own
      const n = fill(true).length <= MAX_LEN ? fill(true) : fill(false), ks = [...new Set(used)];
      if (new Set(ks.map(k => single(words[k][0].w).toLowerCase())).size < ks.length) return null;
      return mixName(kind, n, ks.sort((p, q) => n.indexOf(words[p][0].w) - n.indexOf(words[q][0].w)).map(k => [words[k][0].w, words[k][1]]), recent);
    }
    // Demon is what somebody is, not what they know: the kinds are told by their own row
    const KIND_ROW = SAID_AS.find(r => r.kind), rowFor = (r, b, a, game) => (r.idea && !r.kind && LIVING.has(a.cat) && sayingsOf(b, game).groups.some(g => g.row === KIND_ROW && g.side === "b" && g.l.some(x => LIVING.has(x.cat))) ? KIND_ROW : r);
    const noReplica = x => x.name.replace(/^Replica /, "").split(",")[0];      // Quill Rain and Replica Quill Rain are no two things, and there is one Olroth
    const byShare = l => { const all = l.reduce((n, g) => n + g.w, 0); let at = dice() * all; return l.find(g => (at -= g.w) <= 0) || l[l.length - 1]; };
    // How often each way is tried, and below how it is said. One that finds nothing to say leaves its go to another
    const SAY_SHARES = [["said", 5], ["known", 2], ["road", 5], ["between", 3], ["idea", 5]];
    const taughtOnly = (forms, x) => (/(?:ing|craft|[^aeiou]ry|omy|urgy)$/.test(x.name) ? forms : forms.filter(f => !f.includes("Taught")));      // weaving can be taught, birds can't
    const SAY_WAYS = {
      said(c, to) {
        const { e, game, silly, recent } = c, l = sayingsOf(e, game).groups.filter(g => !to || g.l.includes(to)); if (!l.length) return null;
        const g = byShare(l), x = to || pick(g.l), we = saidWord(e, []), wx = we && saidWord(x, [we]); if (!wx) return null;
        const a = g.side === "a" ? e : x, r = rowFor(g.row, a === e ? x : e, a, game), forms = silly && r.silly.length ? r.silly : r.living.length && LIVING.has(a.cat) && dice() < 0.7 ? r.living : r.catches.length && x.cat !== "boss" && e.cat !== "boss" ? r.catches : r.say, mine = g.side, form = pick(forms), whole = /\{t?a[s+1]?\}/.test(form) && /\{t?b[s+1]?\}/.test(form);
        if (!whole && (to || c.free || !new RegExp("\\{t?" + mine + "[s+1]?\\}").test(form) && dice() < 0.6)) return null;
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
        const { e, game, silly, recent } = c, back = dice() < 0.4, step = x => sayingsOf(x, game)[back ? "back" : "on"];
        // An idea starts from who or what it is about: War, The Father of War, the Book of Skill
        const first = e.cat === "concept" ? sayingsOf(e, game).groups.flatMap(g => g.l).filter(x => ["boss", "god", "quest", "mechitem", "place"].includes(x.cat)) : step(e); if (!first.length) return null;
        for (let k = 0; k < 6; k++) {
          const m = pick(first), on = step(m).filter(x => x !== e && x !== m); if (!on.length) continue;
          let z = pick(on), way = [m, z]; const more = step(z).filter(x => x !== e && x !== m && x !== z); if (more.length && dice() < 0.4) way.push(z = pick(more));
          const we = saidWord(e, []), wz = we && saidWord(z, [we]), wm = wz && saidWord(m, [we, wz]); if (!wz) continue;
          const r = tieFilled("road", pick(silly && !back ? ROADS_SILLY : ROADS), back ? { a: [wz, z], z: [we, e], ...(wm ? { m: [wm, m] } : {}) } : { a: [we, e], z: [wz, z], ...(wm ? { m: [wm, m] } : {}) }, recent);
          if (r && r.parts.some(p => p.source && p.source.id === e.id)) return { ...r, via: way.map(x => x.id) };
        }
        return null;
      },
      between(c, idea) {
        const { e, game, recent } = c, l = sayingsOf(e, game).groups.filter(g => g.row[g.side + g.side].length && !!g.row.idea === !!idea); if (!l.length) return null;
        const g = byShare(l), s = g.side, o = s === "a" ? "b" : "a", x = pick(g.l), twin = sayingsOf(x, game).groups.find(h => h.row === g.row && h.side === o); if (!twin) return null;
        const y = pick(twin.l.filter(y => y !== e && !SAID_NOT.has(y.cat) && noReplica(y) !== noReplica(e))), said = pick(taughtOnly((s === "a" ? rowFor(g.row, x, e, game) : g.row)[s + s], x)); if (!y || g.row.idea && !(LIVING.has(e.cat) && LIVING.has(y.cat))) return null;
        const we = saidWord(e, []), wx = we && saidWord(x, [we]), wy = wx && saidWord(y, [we, wx]); if (!wy) return null;
        const r = tieFilled(idea ? "idea" : "between", said, { [s]: [we, e], [o]: [wx, x], y: [wy, y] }, recent); return r && { ...r, via: [x.id, y.id] };
      },
      idea(c) {
        const { e, game, recent } = c; if (e.cat !== "concept") return SAY_WAYS.between(c, true);
        const g = sayingsOf(e, game).groups.filter(g => g.row.idea && g.side === "b" && g.l.length > 1); if (!g.length) return null;
        const row = byShare(g), a = pick(row.l), y = pick(row.l), form = pick(taughtOnly(rowFor(row.row, e, a, game).aa, e)); if (a === y || !(LIVING.has(a.cat) && LIVING.has(y.cat))) return null;
        const we = saidWord(e, []), wa = we && saidWord(a, [we]), wy = wa && saidWord(y, [we, wa]); if (!wy) return null;
        const r = tieFilled("idea", form, { a: [wa, a], y: [wy, y], b: [we, e] }, recent); return r && { ...r, via: [a.id, y.id] };
      }
    };
    // to: only of these two. free: nothing was picked, so the name has to say both
    function sayTheTie(opts, e, game, to, free) {
      const tone = opts.tone || "mixed", c = { e, game, free, recent: new Set((opts.avoid || []).map(n => String(n).toLowerCase())), silly: tone === "silly" ? dice() < 0.75 : tone === "mixed" && dice() < 0.3 };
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
