  /* ---------- generator ---------- */

  // The same generator, built a few milliseconds at a time so the page stays responsive meanwhile
  function createGeneratorAsync(dataText, classes, extraText) {
    return new Promise((resolve, reject) => {
      // Messages, not timers: browsers hold timers back in a tab that is in the background, and wait 4 ms between them in any tab
      const line = new MessageChannel(), next = () => line.port2.postMessage(0);
      const end = (how, x) => { line.port1.close(); how(x); };
      let steps = parseSteps(dataText, classes, extraText), building = false;
      line.port1.onmessage = () => {
        try {
          const until = performance.now() + 8;
          let s;
          do s = steps.next(); while (!s.done && performance.now() < until);
          if (s.done && building) return end(resolve, s.value);
          if (s.done) { building = true; steps = generatorSteps(s.value); }
          next();
        } catch (err) { end(reject, err); }
      };
      next();
    });
  }

  function createGenerator(dataText, classes, extraText) {
    const steps = generatorSteps(parse(dataText, classes, extraText));
    let s;
    do s = steps.next(); while (!s.done);
    return s.value;
  }
  // Written as steps too: each yield is a moment where the page may do something else. Until it is done the page uses
  // another generator, so nothing that the two share may be set halfway (see gemPartner)
