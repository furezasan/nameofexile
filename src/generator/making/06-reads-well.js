    // Game talk stays out of Epic unless it was picked, and "a"/"an" have to agree
    const SLANG = /(?:^|[a-z])(Tink|Loot|Stash|Reroll|Vendor|Nerfs?|Lag|Lagging|Patch|Patches|Meta|Wallet|Rng|Gaming|Maps|Taxes|Guides|Trade|Wiki|Fun|Advice|Feedback|Touching|Criticism|Oops|Oopsie|Respec|Zoomer|Bot|Bricked|Juice|Juiced|Afk|Science|Dps|Build|Divs|Overleveled|Underleveled|Logic|Sixlink|Ragequit|Salvage|Craft|Ninja|Boys|Grind|Cooked|Washed|Carry|Reason|OneMoreMap|Awh|Oops|Heh|Huh|Whoa|Hey|Ya|Yer|Bro|Okay|Ok|Hah|Eh|Seasick|Training|Clout|Divines|Exalts|Content|Jackass|Hahaha|Haha|Jiff|Ugh|Ahh|Ahhh|Ach|Mmm|Nope|Pls|Drop|Hideout|Campaign|Sleep(?=$)|Yay|Whoops|Uhh|Uh|Hmm|Umm)(?![a-z])/;
    const BAD_ARTICLE = /(?:^|[a-z]|(?:^|[a-z])I)(?:A(?!One|Uni|Use|Once|Eu)[AEIOU][a-z]|An(?!Hour|Honest|Heir)[B-DF-HJ-NP-TV-Z][a-z])/;
    // Made-up forms (Egged, Ribbed) are for the other tones, bar the ones with some menace
    const wholeLines = new Set(entries.filter(e => e.cat === "quote" && / \S+ /.test(e.name)).map(e => e.full.toLowerCase()));      // lines are there to be remade, not copied
    const oddWords = new Set(), GOOD_ODD = wordsThatAre("made but grim");
    yield;
    for (const e of entries) for (const t of e.tokens) if (t.loose && !GOOD_ODD(t.w)) oddWords.add(t.w);
    yield;
    for (const e of entries) for (const t of e.tokens) if (!t.loose) oddWords.delete(t.w);
    // Whether a name just rolled is worth going on with: see 21-worth-showing.js
    function reads(r, opts) {
      if (r.template === "quote" && (opts.chips || []).some(id => (byId.get(id) || {}).full === r.name) && dice() < 0.95) return passes(false, "is the line as it is", r.name);
      return holdsUp(r, opts, 0, WHILE_ROLLED);
    }
