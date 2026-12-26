    // ---------- What a pick gives, what it is made on, its attribute and what the class wears with it. The odds are in 17-the-pick.js ----------
    const TRAIT_WORDS = {
      F: ["Ember Cinder Kindling Inferno", "Heartburn Barbecue Matchstick"], f: ["Hearth Kiln Salamander", "Sunscreen OvenMitts Fireproof"], C: ["Frost Rime Winter Hoarfrost", "Icebox BrainFreeze"], c: ["Mammoth Fur Hearthstone", "Thermals WoollySocks"],
      L: ["Thunder Spark Tempest", "StaticShock LooseWire"], l: ["Earthing Stormward", "RubberBoots Insulated"], X: ["Venom Blight Rot", "FoodPoisoning ToxicEx"], x: ["Antidote Purity", "ChaosResPlease MoreChaosRes"], r: ["Prism Rainbow", "UncappedRes SeventyFive"], P: ["Wound Bruise Steel", "PapercutBuild Ouch"],
      H: ["Lifeblood Vigour Heartbeat Pulse Grave", "HealthBar RedGlobe BigHP LifePool"], M: ["Wellspring Clarity Reservoir", "BlueGlobe OutOfMana"], E: ["Barrier Veil Aegis", "BlueBar BubbleWrap"], A: ["Bulwark Bastion", "TinCan"], V: ["Feint Shadowstep Mirage", "NearMiss"],
      S: ["Titan Goliath Brawn", "GymDay LegDay"], D: ["Panther Mongoose Falcon", "ButterFingers"], I: ["Savant Sage Augur", "BigBrain"], K: ["Ruin Calamity Precision", "CritHappens"], T: ["Zeal Frenzy Haste", "ZoomZoom"], W: ["Gazelle Cheetah Haste", "RunFaster ZoomZoom"], R: ["Plunder Hoard Windfall", "LootGoblin MoreDrops"],
      N: ["Overseer Horde Legion", "FreeLabour"], U: ["Malediction Hex Jinx", "BadLuck"], G: ["Endurance Fervour", "ChargesGone"], B: ["Rampart Aegis", "BlockCapped"], h: ["Leech Thirst Feast", "FreeRefills"]
    };
    const INSET_NAMES = ["{s}SetIn{a}", "{a}BoundIn{s}", "{a}Of{s}", "{s}Woke{a}", "{s}And{a}"], INSET_JOKES = ["{s}BrickedMy{a}", "{a}ButMore{s}", "{s}StuckIn{a}", "{a}Wasted{s}", "{s}ButNo{a}"];
    // What could be put into it: a rune, an essence, a tattoo that gives the same thing. One word counts once, however many tiers it comes in
    function insetTale(game, recent, e, q, a) {
      const key = game + q;
      if (!insetFor.has(key)) insetFor.set(key, [...new Map(entries.filter(x => INSET.has(x.cat) && (x.game === "b" || x.game === game) && traitsFor(x, game).includes(q)).map(x => [insetWord(x), x]).filter(x => x[0]))]);
      const list = insetFor.get(key), hit = list.length ? pick(list) : null;
      return hit ? joinTwo(pick(curTone === "silly" ? INSET_JOKES : INSET_NAMES), "s", hit[0], hit[1], "a", a, e, recent, "told-trait") : null;
    }
    const TRAIT_PAIR = ["{s}And{a}", "{s}Before{a}", "{a}Of{s}", "{s}Knew{a}", "{a}Beneath{s}", "{s}Remembers{a}"], TRAIT_PAIR_JOKES = ["{s}Needs{a}", "{s}GaveMe{a}", "{s}OutOf{a}", "{s}ButMore{a}", "{a}From{s}", "{s}StoleMy{a}"];
    const TRAIT_ONE = ["{w}Of{a}", "{a}And{w}", "{w}Before{a}", "{a}Made{w}", "{a}Knew{w}", "The{w}Of{a}"], TRAIT_ONE_JOKES = ["{a}GaveMe{w}", "{a}And{w}", "{w}By{a}", "{a}But{w}", "{w}Feat{a}"];
    function traitTale(game, recent, e) {
      const t = traitsFor(e, game), a = t && (INSET.has(e.cat) && dice() < 0.7 && insetWord(e) || thingWord(e));
      if (!a) return null;
      const q = pick([...t]), inset = !INSET.has(e.cat) && dice() < 0.25 ? insetTale(game, recent, e, q, a) : null;
      if (inset) return inset;
      const idea = ["concept", "mechanic"].includes(e.cat), tone = curTone === "silly" ? 1 : 0;
      if ((idea || INSET.has(e.cat)) && dice() < 0.65) {      // Fire -> the things that burn: BlisteringAndFire
        const key = game + q;
        if (!byTrait.has(key)) byTrait.set(key, entries.filter(x => (x.cat === "unique" || x.cat === "notable" || x.cat === "keystone") && (x.game === "b" || x.game === game) && traitsFor(x, game).includes(q)));
        const list = byTrait.get(key), x = list.length ? pick(list) : null, s = x && thingWord(x);
        return s ? joinTwo(pick(tone ? TRAIT_PAIR_JOKES : TRAIT_PAIR), "s", s, x, "a", a, e, recent, "told-trait") : null;
      }
      const affixes = affixFor.get(game + q) || [];
      if (affixes.length > 2 && dice() < 0.6) { const n = pick(affixes), x = entries.find(y => y.cat === "suffix" && y.name === n); return joinTwo("{a}{s}", "s", camel(n), x || e, "a", a, e, recent, "told-trait"); }      // the suffix it could have rolled: BlisteringOfTheSalamander
      return joinTwo(pick(tone ? TRAIT_ONE_JOKES : TRAIT_ONE), "w", pick(TRAIT_WORDS[q][tone].split(" ")), e, "a", a, e, recent, "told-trait");
    }
    const CLOTH = /^[A-Z][a-z]*(?:silk|skin|hide|scale|steel|iron|leather|bone|wool|fur|velvet|satin|linen|brass|bronze|copper|plate|weave|feather)$/i;
    const WORN = ["{a}In{b}", "{b}Of{a}", "{a}Beneath{b}", "{b}Before{a}", "{b}And{a}"], CARRIED = ["{b}Of{a}", "{a}And{b}", "{b}Before{a}", "{b}For{a}"], MADE_ON = ["{a}WasA{b}", "OnlyA{b}", "The{b}", "OathOfThe{b}", "TheLast{b}", "{b}Remembers{a}", "{b}Of{a}"];
    const BASE_JOKES = ["{a}ButIn{b}", "{b}Needs{a}", "{b}ButNo{a}", "{b}Feat{a}"], CARRIED_JOKES = ["{b}Needs{a}", "{b}ButNo{a}", "{b}Feat{a}", "{a}With{b}"], MADE_ON_JOKES = ["JustA{b}", "StillA{b}", "MoreThanA{b}", "NotJustA{b}", "WasOnceA{b}", "ItsA{b}", "MyOther{b}", "{b}Enjoyer", "ChancingA{b}", "Another{b}"];
    // Item bases by their whole names: JustALeatherBelt for Headhunter, CycloneInGloriousPlate for whoever wears plate
    function baseTale(game, recent, e, asc) {
      const silly = curTone === "silly", own = e.cat === "unique" ? wornOn.get(game + "|" + e.name) || [] : e.cat === "base" ? [e.name] : [], a = e.cat === "class" ? camel(e.name) : thingWord(e);
      let names = own;
      if (!names.length) {
        const whose = asc && entries.find(x => x.cat === "class" && x.name.toLowerCase() === asc.toLowerCase() && (x.game === "b" || x.game === game)), side = whose ? branchOf(whose) : branchOf(e), t = traitsFor(e, game);
        const all = baseList(game), like = t ? all.filter(x => [...t].some(q => traitsFor(x, game).includes(q))) : [], fit = side ? all.filter(x => branchOf(x) === side) : [];
        names = (like.length > 2 && (!fit.length || dice() < 0.35) ? like : fit).map(x => x.name);
      }
      if (!a || !names.length) return null;
      const name = pick(names), x = entries.find(y => y.cat === "base" && y.name === name && (y.game === "b" || y.game === game)), first = name.split(" ")[0], worn = baseKind.get(game + "|" + name) === "a";
      const cloth = !own.length && worn && CLOTH.test(first) && dice() < 0.6, b = cloth ? first : camel(name);
      let form = pick(own.length ? (silly ? MADE_ON_JOKES : MADE_ON) : silly ? (worn ? BASE_JOKES : CARRIED_JOKES) : worn ? WORN : CARRIED);
      if (e.cat === "base" && form.includes("{a}")) return null;
      if (/(?:^|[a-z])A\{b\}/.test(form)) form = /[^s]s$/.test(b) ? form.replace("A{b}", "{b}") : /^[AEIOU]/.test(b) ? form.replace("A{b}", "An{b}") : form;
      if (/^(?:WasOnce|MoreThan|Another|Its)/.test(form) && /[^s]s$/.test(b)) return null;
      return joinTwo(form, "b", b, x || e, "a", a, e, recent, "told-base");
    }
    const baseLists = new Map(), baseList = v => { if (!baseLists.has(v)) baseLists.set(v, entries.filter(x => x.cat === "base" && (x.game === "b" || x.game === v))); return baseLists.get(v); };
    const BRANCH_NAMES = ["{w}And{a}", "{a}Of{w}", "{w}Before{a}", "{a}Needs{w}", "{a}Without{w}", "{w}Made{a}"], COLOUR_NAMES = ["The{w}{a}", "{w}{a}", "{a}In{w}"];
    const BRANCH_JOKES = ["{w}Stacking{a}", "{a}Needs{w}Again", "All{w}No{a}", "{a}ButMore{w}", "{w}Diff{a}"], CLASH_JOKES = ["No{w}For{a}", "Need{w}For{a}", "Missing{w}For{a}", "WrongColour{a}", "OffColour{a}"];
    const GEAR_NAMES = ["{a}In{g}", "{g}And{a}", "{a}Beneath{g}", "{g}Before{a}", "{g}Of{a}"], GEAR_JOKES = ["{a}ButIn{g}", "No{a}InMy{g}", "Vendored{g}For{a}", "{a}Needs{g}Now"];
    // What the class would wear, both of its attributes at once: a Druid's Cyclone is a CycloneInVestments
    function gearTale(game, recent, e, asc) {
      const whose = asc && entries.find(x => x.cat === "class" && x.name.toLowerCase() === asc.toLowerCase() && (x.game === "b" || x.game === game)), a = calledBy(e);
      const its = whose && a ? wardrobe.get(game + "|" + (branchOf(whose) || "sdi")) : null;
      if (!its) return null;
      const g = pick([...its]);
      return joinTwo(pick(curTone === "silly" ? GEAR_JOKES : GEAR_NAMES), "g", g, whose, "a", a, e, recent, "told-gear");
    }
    function branchTale(game, recent, e, asc) {
      const mine = branchOf(e), a = calledBy(e), whose = asc && entries.find(x => x.cat === "class" && x.name.toLowerCase() === asc.toLowerCase() && (x.game === "b" || x.game === game));
      if (!mine || !a) return null;
      const k = pick([...mine]), b = BRANCHES[k], named = [b.name, DEFENCES[k][0]].includes(e.name.toLowerCase()), its = whose ? branchOf(whose) : "";
      if (named) {      // Strength itself: a red skill will do for company
        const defence = e.name.toLowerCase() !== b.name, gems = entries.filter(x => x.cat === (defence ? "base" : "skill") && branchOf(x) === k && (x.game === "b" || x.game === game) && shortWord(x)), x = gems.length ? pick(gems) : null;
        return x ? joinTwo(pick(curTone === "silly" ? BRANCH_JOKES : BRANCH_NAMES), "w", a, e, "a", shortWord(x), x, recent, "told-branch") : null;
      }
      const src = entries.find(x => x.name.toLowerCase() === b.name) || e;
      if (curTone === "silly") {
        const form = pick(its && !its.includes(k) ? CLASH_JOKES : BRANCH_JOKES);
        return form.includes("{w}") ? joinTwo(form, "w", b.short, src, "a", a, e, recent, "told-branch") : joinTwo(form, "a", a, e, "w", "", null, recent, "told-branch");
      }
      if (dice() < 0.25) return joinTwo(pick(BRANCH_NAMES), "w", pick(DEFENCES[k][2].split(" ")), entries.find(x => x.name.toLowerCase() === DEFENCES[k][0]) || src, "a", a, e, recent, "told-branch");
      const colour = dice() < 0.5;
      return joinTwo(pick(colour ? COLOUR_NAMES : BRANCH_NAMES), "w", pick((colour ? b.colours : b.words).split(" ")), src, "a", a, e, recent, "told-branch");
    }
