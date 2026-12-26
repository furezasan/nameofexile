    // Nothing by that name: what is a letter or two off. "unfolding dawn" finds Enfolding Dawn. Every word typed has to be close to a word of the name
    function offBy(a, b, most) {      // letters to change, add or leave out, no more than most
      if (Math.abs(a.length - b.length) > most) return 9;
      let row = Array.from({ length: b.length + 1 }, (_, i) => i);
      for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); row = next; }
      return row[b.length] <= most ? row[b.length] : 9;
    }
    function nearMiss(name, q) {      // how far off, or 9 and more
      const words = name.toLowerCase().split(/[^a-z]+/).filter(Boolean); let n = 0;
      for (const x of q.split(/[^a-z]+/).filter(Boolean)) {
        const most = x.length > 6 ? 2 : x.length > 3 ? 1 : 0; let off = 9;
        for (const y of words) if (y.startsWith(x)) { off = 0; break; } else if (most && Math.abs(x.length - y.length) <= most) off = Math.min(off, offBy(x, y, most));
        n += off; if (n > 8) return 9;
      }
      return n;
    }
    function search(query, game, limit) {
      const q = query.trim().toLowerCase();
      if (!q) return [];
      const meant = window.NOE_SLANG.filter(x => x[1].toLowerCase() === q).map(x => x[0].toLowerCase());        // "pally": Paladin
      const bare = s => s.replace(/[^a-z]/g, ""), said = bare(q);        // "You're the crazy one!"
      const [, short, sort] = /^(.+) (support|map)$/.exec(q) || [], SORT = { support: "support", map: "place" };        // "Dunes Map", as the game writes it
      const scored = [];
      for (const e of [...entries, ...versions]) {
        const n = e.name.toLowerCase();
        let score = -1;
        const alias = e.alias || (isTerm(e.cat) ? e.desc.toLowerCase().split(", ") : []);
        if (n === q) score = e.cat === "quote" ? 118 : 200;             // the thing itself before a line someone says
        else if (short && n === short && e.cat === SORT[sort]) score = 195;
        else if (n[0] === q[0] && said.length > 3 && bare(n) === said) score = 117;
        else if (n === "the " + q) score = 120;                                  // "void": The Void too
        else if ((e.cat === "boss" || e.cat === "god") && n.replace(/^the |^[^,]+, the /, "") === q) score = 108;       // "maven", "originator": who, before what they drop
        else if ((q.length >= 2 || /^[wl]$/.test(q)) && alias.includes(q)) score = 110;                                              // "pl", "mtx"
        else if (e.cat === "league" && q.length >= 4 && n.split(" ").some(w => w.startsWith(q))) score = 105;   // "umbra": the league comes first
        else if (n.startsWith(q)) score = 100 - n.length / 100;
        else if (n.split(/[\s'-]+/).some(w => w.startsWith(q))) score = 80 - n.length / 100;
        else if (meant.length && n.split(/[\s'-]+/).some(w => meant.includes(w))) score = 78 - n.length / 100;
        else if (n.includes(q)) score = 60;
        else if (q.length >= 2 && alias.some(d => d.startsWith(q))) score = 79;
        else if (q.length >= 3 && e.desc && e.desc.toLowerCase().includes(q)) score = 45;   // stat text: "light radius"
        else if (fuzzy(n, q)) score = 20;
        if (score < 0) continue;
        if (e.cat === "base" && n !== q) score -= 6;      // plain gear after the things with a story
        if (!(game === "any" || e.game === "b" || e.game === game)) score -= 30;   // other game: still listed, lower down
        scored.push([score, e]);
      }
      const plain = !scored.length && /^(?:lesser|greater|perfect|rusted|polished|gilded|winged|runeforged|runemastered|shaped|contract:|blueprint:) (.{3,})$/.exec(q);        // "Lesser Storm Rune": listed once, as Storm Rune
      if (plain) return search(plain[1], game, limit);
      scored.sort((a, b) => b[0] - a[0] || a[1].name.localeCompare(b[1].name));
      const most = limit || 12;
      let l = scored.slice(0, most).map(s => s[1]);
      if (q.length > 3 && !(scored.length && scored[0][0] > 20)) {      // nothing has it as typed: names a letter or two off come before the loose ones
        const lines = findLines(q, game, most); if (lines.length) return lines;
        const near = entries.filter(e => !e.hidden && e.cat !== "quote").map(e => [nearMiss(e.name, q) + (game === "any" || e.game === "b" || e.game === game ? 0 : 0.5), e]).filter(x => x[0] < 5).sort((a, b) => a[0] - b[0] || a[1].name.length - b[1].name.length).map(x => x[1]);
        l = [...new Set([...near, ...l])].slice(0, most);
      }
      return l.length < most ? [...l, ...findLines(q, game, most).filter(e => !l.includes(e))].slice(0, most) : l;      // then the long lines
    }

    function fuzzy(text, q) {
      let i = 0;
      for (const ch of text) if (ch === q[i]) i++;
      return i === q.length && q.length >= 3;
    }

