  /* Chance. Every dice roll of a name comes from its seed, so the same seed makes the same name again: tools/why.mjs shows how one was made */
  let diceAt = 1, checks = 0, stops = [], stopsAgain = null, notes = null;
  const nextDice = at => { let t = Math.imul(at ^ (at >>> 15), at | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return (t ^ (t >>> 14)) >>> 0; };
  const dice = () => nextDice(diceAt = (diceAt + 0x6d2b79f5) | 0) / 4294967296;
  // Whether the search has gone on for too long. On a slow phone that ends it sooner, so where it did is kept, and a name made again stops at the same places
  function tooLong(from, ms) {
    const at = checks++;
    if (stopsAgain) return stopsAgain.has(at);
    const over = performance.now() - from > ms; if (over) stops.push(at);
    return over;
  }
  function startDice(seed, again) { diceAt = seed | 0; checks = 0; stops = []; stopsAgain = again ? new Set(again) : null; }
  // What is chosen and what is turned down on the way to a name, only while somebody asks
  const note = (what, ...about) => { if (notes) notes.push([what, ...about]); };
  const passes = (yes, why, name) => { if (!yes) note("no", name, why); return yes; };
