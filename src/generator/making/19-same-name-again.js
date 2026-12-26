    // Names can't hold digits, so players number in words: MirrorOne, TotemsOfPorkTwo, BobTheThird, PrimalOnceAgain
    const SEQUELS = ["Again", "OnceAgain", "TheSecond", "TheThird", "Reborn", "Returns", "Redux"];
    function variants(name, words, tpl) {
      const out = [];
      const add = v => { if (v && v !== name && v.length <= MAX_LEN && v.length >= MIN_LEN && !out.includes(v)) out.push(v); };
      add(splitCamel(name).join("_"));
      const tw = twistLine(name);
      if (tw && dice() < 0.8) add(tw);                // NoManBurnsAlone -> NoWomanBurnsAlone, NoManBurnsWithKaom
      rewordings(name).slice(0, 2).forEach(add);             // MaceIsStillBroken -> YepMacesAreBroken
      const seqs = SEQUELS.filter(s => name.length + s.length <= MAX_LEN && !name.endsWith(s));
      if (seqs.length) add(name + pick(seqs));
      // stretch the last letter: RFFFF, DivineSSS, Snailll
      const last = name.slice(-1), n = Math.min(3 + Math.floor(dice() * 3), MAX_LEN - name.length);
      const rest = [];
      if (n >= 2) rest.push(name + (/[A-Z]/.test(name.slice(-2, -1)) ? last.toUpperCase() : last.toLowerCase()).repeat(n));
      if (name.length < MAX_LEN) rest.push(name + last.toLowerCase());
      if (!/The/.test(name)) rest.push("The" + name);
      if (/^The[A-Z]/.test(name)) rest.push(name.slice(3));
      if (name.length < MAX_LEN) rest.push(name.replace(/([aeiou])(?!.*[aeiou])/i, "$1$1"));
      rest.sort(() => dice() - 0.5).forEach(add);
      return out.slice(0, 4);
    }

    function splitCamel(s) {
      // keep shorthand together: RFChieftain -> RF_Chieftain, CWDTSpark -> CWDT_Spark, CoCAssassin -> CoC_Assassin
      if (ownWords.size) {                                            // McFly stays McFly
        for (const o of ownWords) {
          const i = s.indexOf(o);
          if (i < 0) continue;
          const w = o + /^[a-z]*/.exec(s.slice(i + o.length))[0], rest = s.slice(i + w.length);      // JJ, JJlord, McFlys
          return [...(i ? splitCamel(s.slice(0, i)) : []), w, ...(rest ? splitCamel(rest) : [])];
        }
      }
      return s.match(/(?:CoCIceNova|CoC|HoWA|CwC|CoS|QoL|PoB|MoM|AoF|HoA|HoT|HoI|DoT|PConc|PBoD|HotG|CoMD)(?![a-z])|[A-Z]{2,}(?=[A-Z][a-z]|$)|[A-Z][a-z]*/g) || [s];
    }

