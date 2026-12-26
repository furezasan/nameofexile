/* Every phrase of what people say that can stand as a name by itself: TeachThemHowToFish, UnforgivingContinent, HeSeemsSoGentle.
   Nothing here judges how good one is, the game's writers have done that. A phrase is kept when it is complete: it doesn't begin or stop in the middle of a thought.
   What sort of word something is comes from the lines themselves: "the" and "my" stand before things, "to" and "will" before what is done.
   tools/build-data.mjs writes where each phrase starts and how many words it has, beside the lines (js/lines1.game.js) */
const low = w => w.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/^[^a-z]+|[^a-z']+$/g, "").replace(/'+$/, "");
const set = s => new Set(s.split(" "));
const DET = set("the a an my your his her their our this that no every such its some these those each any another");
const PREP = set("beneath without beyond against before through among amongst into under from with in by behind upon above after for on at between within inside across over around until near toward towards along");
const CONJ = set("and but or because when while if until unless though although where whether than so as since before after which who whom whose that like till lest except yet nor");
const TO = set("will can must don't let's shall cannot should would could may can't won't i'll we'll you'll they'll didn't doesn't might he'll she'll");
// Neither a thing nor a look, wherever it stands
const SMALL = set("to of not never still just always once only even very really too also me him them us her it himself herself itself myself yourself themselves ourselves will can must does don't doesn't can't won't cannot didn't could would should shall may might do did done is are was were be been has have had here there now then again quite almost already ever perhaps yes no what how why where when who better best less more most much many few all both as if up down out off away back together else hundred thousand million two three four five six seven eight nine ten dozen simply merely gives give left let's lets seems means want wants know need needs say says said tell");
const NOT_VERB = set("the a an my your his her their our this that no all not be have only also just still always never now then so too it him them us me you i we they he she is are was were do did does has had even ever both once soon if when what how as at in on of for with from by and or but there here well very more most less rather really truly already almost perhaps");
const HANG_END = set("quite nearly long half almost the a an and or but of to at for from by with is are was were be been am his their my your our its that which who as if than when while not so then into upon has have had will would could can may might must shall should i he she we they did do does where what how why i'm i've i'll i'd you're you've you'll we're we've they're he's she's it's that's there's very too more most such any every because about don't can't won't didn't doesn't isn't aren't wasn't couldn't wouldn't shouldn't haven't hasn't hadn't own like just even also only there seems seemed became become seem let lets got get getting gets make makes made being having between without against until unless though although whether nor neither either whose whom during among amongst onto toward towards per via mr mrs lord lady captain general king queen saint sir high");
const HANG_START = set("neither each of than that which whom whose as is are was were and or nor has have had been be being did either rather yet if would could should also though although about out up at because while but not even too am does do will shall can may might must until unless whether to so then its onto per via else");
const PRONOUN = set("i you he she we they it i'm i've i'll i'd you're you've you'll you'd he's she's he'll she'll we're we've we'll they're they've they'll it's it'll that's there's who's what's nothing everything everyone nobody none something someone one");
const PLAIN = set("other sake regard behalf one thing things way time times lot bit kind sort part number couple rest day same other others few many much more most first last next all own such");
export function wordSorts(lines) {
  const thing = new Map(), look = new Map(), act = new Map(), to = new Map(), up = (m, w) => m.set(w, (m.get(w) || 0) + 1), said = new Map(), named = new Map();
  for (const l of lines) for (const c of l.split(/[.,;:!?"()\u2014\u2013\u2026\u201c\u201d]+/)) {
    const ws = c.trim().split(/\s+/).map(low);
    ws.forEach((w, i) => {
      if (!w) return; up(said, w); if (i && /^[^A-Za-z]*[A-Z]/.test(c.trim().split(/\s+/)[i])) up(named, w);
      const p = ws[i - 1] || "", n = ws[i + 1] || "";
      if (DET.has(p)) { if (!n || CONJ.has(n) || PREP.has(n) || /^(?:of|to|is|was|are|were|has|had|have|will|can|must|would|could|shall|may|i|you|we|he|she|they|not|never)$/.test(n)) up(thing, w); else up(look, w); }
      if ((TO.has(p) || p === "to") && !NOT_VERB.has(w)) up(TO.has(p) ? act : to, w);
    });
  }
  const n = (m, w) => m.get(w) || 0;
  const isThing = w => !SMALL.has(w) && (n(thing, w) > 1 || !n(act, w)) && n(thing, w) >= n(act, w) * 0.5 && !DET.has(w) && !PREP.has(w) && !CONJ.has(w) && !PRONOUN.has(w) && n(thing, w) > 0 && n(thing, w) >= n(look, w) * 0.6;
  const isLook = w => !SMALL.has(w) && !/ly$/.test(w.replace(/^(?:holy|lonely|deadly|ugly|lovely|ghastly|unholy|only|silly|friendly|ghostly|earthly|worldly|costly|early|kingly|godly|lowly|unearthly|heavenly|cowardly)$/, "")) && n(act, w) < n(look, w) && !DET.has(w) && !PREP.has(w) && !CONJ.has(w) && !PRONOUN.has(w) && !PLAIN.has(w) && n(look, w) > 0 && (n(look, w) > n(thing, w) || /(?:ing|less|ous|ful|able|ible|ish|ic|ed|ive|al|en)$/.test(w) && n(look, w) >= n(thing, w));
  const isAct = w => !NOT_VERB.has(w) && !DET.has(w) && !PRONOUN.has(w) && !PREP.has(w) && !CONJ.has(w) && !/(?:ing|[^e]ed)$/.test(w) && n(named, w) * 2 < n(said, w) && n(act, w) + n(to, w) * 0.5 >= 1 && n(act, w) + n(to, w) >= (n(thing, w) + n(look, w)) * 0.5;
  const isOnlyThing = w => isThing(w) && !/ed$/.test(w) && n(thing, w) > 1 && n(thing, w) > (n(act, w) + n(to, w)) * 1.5;
  return { isThing, isLook, isAct, isOnlyThing };
}
// [first word, how many, sort] of every phrase in a line, counted in the words between its spaces
export function cutsOf(line, sorts, most = 23) {
  const { isThing, isLook, isAct, isOnlyThing } = sorts, W = line.split(" "), L = W.map(low), out = new Map();
  const letters = (i, n) => W.slice(i, i + n).join("").replace(/[^A-Za-z]/g, "").length;
  const ends = w => /[.!?\u2026]["\u201d')\]]*$/.test(w), stops = w => ends(w) || /[,;:)\]\u2014\u2013"\u201d]$/.test(w) || /^[-\u2013\u2014]+$/.test(w), opens = w => /^["\u201c(\[]/.test(w);
  const keep = (i, n, sort) => {
    if (n < 2 || n > 6 || letters(i, n) < 7 || letters(i, n) > most || /[^A-Za-z' \u2018\u2019]/.test(W.slice(i, i + n).join(" ").replace(/^["\u201c'(\[]+|[."\u201d',;:!?)\]\u2026]+$/g, ""))) return;
    const ws = L.slice(i, i + n); if (ws.some(w => !w) || new Set(ws).size === 1) return;
    if (sort !== "sentence" && (HANG_END.has(ws[n - 1]) || HANG_START.has(ws[0]))) return;
    if (sort !== "sentence" && (PREP.has(ws[n - 1]) || /^(?:exactly|near|entirely|otherwise)$/.test(ws[n - 1]) || n === 2 && PRONOUN.has(ws[0]) && sort !== "part" || /^(?:part|clause)$/.test(sort) && ws.slice(1).includes("that") && /(?:s|d|k|w|l|e)$/.test(ws[ws.indexOf("that", 1) - 1]) && !ends(W[i + n - 1]))) return;
    if (sort === "sentence" && /^(?:the|a|an|and|or|of|my|your|our|their|just|really|very)$/.test(ws[n - 1])) return;
    if (/^(?:mr|mrs|a|an)$/.test(ws[n - 1])) return;
    if (!out.has(i + "," + n)) out.set(i + "," + n, sort);
  };
  let from = 0, start = 0;
  const name = i => /^[A-Z]/.test(W[i] || "") && !/^I(?:'|$)/.test(W[i]);      // Count Geonor, the Red Queen
  for (let e = 0; e < W.length; e++) {
    if (!stops(W[e]) && e < W.length - 1 && !opens(W[e + 1])) continue;
    const a = from, b = e + 1, len = b - a, whole = a === start && (ends(W[e]) || e === W.length - 1);      // one clause: words a to b
    from = b; if (ends(W[e])) start = b;
    let i = a; while (i < b && /^(?:and|but|for|yet|well|so|oh|ah|now|then|or)$/.test(L[i]) && b - i > 2) i++;
    keep(a, len, whole ? "sentence" : "clause"); if (i !== a) keep(i, b - i, "clause");
    for (let k = a; k < b; k++) {
      const w = L[k], n = L[k + 1], after = j => (j >= b ? "" : L[j]), free = j => j >= b || !name(j) && !isThing(after(j)) && !isLook(after(j)) && !/(?:ing|ed)$/.test(after(j)) && after(j) !== "of", fresh = !(k > a && name(k) && name(k - 1));
      // what comes before "and", "because", "when", and what comes after: he seems so gentle, but...
      if (k > i + 1 && CONJ.has(w) && !(/^(?:and|or)$/.test(w) && /^i(?:'|$)/.test(n) && !isAct(after(k + 2)) && k - i < 4) && !/^(?:that|who|which|whom|whose|than|as|like)$/.test(w) && (!/^(?:and|or)$/.test(w) || PRONOUN.has(n) || isAct(n) && isAct(L[i]))) { if (PRONOUN.has(L[i]) || isAct(L[i])) keep(i, k - i, "part"); if (PRONOUN.has(n) || isAct(n)) keep(k + 1, b - k - 1, "part"); }
      // to teach them how to fish
      if (/^(?:to|must|let's|don't|never|will|can|cannot|shall)$/.test(w) && isAct(n)) { keep(k + 1, b - k - 1, "act"); if (w === "never" || w === "don't") keep(k, b - k, "act"); for (let j = k + 3; j < b; j++) if (/^(?:to|for|with|before|from|if|when|while|until|in|on|as|and|or|at|by|because|so)$/.test(L[j]) && (isThing(L[j - 1]) || /^(?:it|him|them|us|me|you|her)$/.test(L[j - 1]))) keep(k + 1, j - k - 1, "act"); }
      if (k === i && isAct(w) && !isLook(w)) for (let j = k + 2; j < b; j++) if (/^(?:to|for|with|before|from|if|when|while|until|in|on|as|and|or|at|by|because|so)$/.test(L[j]) && (isThing(L[j - 1]) || /^(?:it|him|them|us|me|you|her)$/.test(L[j - 1]))) keep(k, j - k, "act");
      if (!fresh) continue;
      // unforgiving continent; harsh unforgiving continent
      if (isLook(w) && k + 1 < b && isThing(n) && !PLAIN.has(n) && free(k + 2)) { keep(k, 2, "look"); if (k > a && isLook(L[k - 1])) keep(k - 1, 3, "look"); if (k > a && /^(?:my|your|the|our|no|such|every|his|her|their)$/.test(L[k - 1])) keep(k - 1, 3, "look"); }
      // whispers of betrayal, a pinch of insanity, the sins of our fathers
      if (isThing(w) && !PLAIN.has(w) && n === "of" && !isAct(L[k - 1] || "")) { let j = k + 2; if (DET.has(after(j))) j++; if (isLook(after(j)) && isThing(after(j + 1))) j++; if (j < b && isThing(L[j]) && !PLAIN.has(L[j]) && free(j + 1)) { keep(k, j - k + 1, "of"); if (k > a && isLook(L[k - 1])) keep(k - 1, j - k + 2, "of"); } }
      // beneath the still water, without mercy
      if (PREP.has(w) && !(w === "on" && isAct(L[k - 1] || "")) && !/^(?:for|on|at|by|with|in|around|near|along|over|after|before|until)$/.test(w) | (/^(?:for|on|by|with|in|over|after|before)$/.test(w) && DET.has(n)) && k + 1 < b) { let j = k + 1; if (DET.has(L[j])) j++; if (isLook(after(j)) && isThing(after(j + 1))) j++; if (j < b && isThing(L[j]) && !PLAIN.has(L[j]) && free(j + 1)) keep(k, j - k + 1, "where"); }
      // frost and thunder
      if (isOnlyThing(w) && /^(?:and|or)$/.test(n) && isOnlyThing(after(k + 2)) && !PLAIN.has(w) && !PLAIN.has(L[k + 2]) && !isLook(L[k - 1] || "") && !isThing(L[k - 1] || "") && free(k + 3)) keep(k, 3, "both");
    }
  }
  // CatchTheFish and TheFloodgatesOpen: there is a thing in it that could be another
  return [...out].map(([k, sort]) => { const [i, n] = k.split(",").map(Number), l = L.slice(i, i + n), thing = j => isOnlyThing(l[j]) && !PLAIN.has(l[j]); return [i, n, n > 2 && sort === "act" && DET.has(l[n - 2]) && thing(n - 1) ? "take" : n > 2 && /^(?:sentence|clause|part)$/.test(sort) && /^(?:the|my|your|our|his|her)$/.test(l[0]) && thing(1) && !name(i + 1) && (/^(?:is|was|has|will|must|can|never|shall)$/.test(l[2]) || isAct(l[2].replace(/s$/, "")) && !isThing(l[2])) ? "is" : sort]; });
}
/* Three signs a phrase: two for its first word and one for its sort and length. They stand before the line, with a tab between. src/generator/making/16-lines-as-said.js reads them */
const SIGNS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ", SORTS = ["sentence", "clause", "part", "act", "look", "of", "where", "both", "take", "is"];
export const signed = (line, sorts) => cutsOf(line, sorts).filter(([i]) => i < 3844).map(([i, n, sort]) => SIGNS[Math.floor(i / 62)] + SIGNS[i % 62] + SIGNS[SORTS.indexOf(sort) * 5 + n - 2]).join("") + "\t" + line;
// The same for a phrase that stands alone
export const wholeSign = (n, sort) => "00" + SIGNS[SORTS.indexOf(sort) * 5 + n - 2];
