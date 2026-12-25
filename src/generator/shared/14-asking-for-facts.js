  /* ---------- what a pattern or a joke can ask of a name ----------
     "body ape" any ape | "league Heist" Heist itself and what came with it | "about The Monkey" what that meme is about (tools/memes.txt)
     "sort Boots" | "people Karui" | "name Mule", "name Krillson*" the name itself | "word monkey" the word | "creature" anything alive
     "a, b" both | "a; b" either. A pattern asks with a slot that starts with "?": slots: ["?sort Boots"] */
  const ALIVE = new Set(["monster", "beast", "boss", "god"]), asked = new Map();
  let factSets = null;
  function askOne(ask, e, w) {
    const at = ask.indexOf(" "), field = at < 0 ? ask : ask.slice(0, at), value = ask.slice(at + 1);
    if (field === "creature") return ALIVE.has(e.cat);
    if (field === "word") return value.split(" ").includes(w);
    if (field === "name") return value.endsWith("*") ? e.name.startsWith(value.slice(0, -1)) : e.name === value;
    if (field === "body") { const b = ALIVE.has(e.cat) && THEMES.bodyOf(e.name, e.cat); return !!b && (b.kind === "own" ? b.like : b.kind) === value; }
    if (field === "league" && e.name === value) return ["league", "mechanic", "place"].includes(e.cat);
    if (!factSets) { factSets = new Map(); for (const r of ((typeof window !== "undefined" && window.NOE_ASKS) || "").split("|").filter(Boolean)) { const i = r.indexOf(":"), [f, cat, g, ...v] = r.slice(0, i).split(" "), k = f + " " + v.join(" "), s = factSets.get(k) || factSets.set(k, new Set()).get(k); for (const n of r.slice(i + 1).split(";")) s.add(cat + g + n); } }
    const s = factSets.get(field + " " + value); if (!s) return false;
    return s.has("*0" + e.name) || (e.game === "b" ? ["1", "2"] : [e.game]).some(g => s.has(e.cat + g + e.name));
  }
  // w: the word in hand, in small letters
  function fits(ask, e, w = "") {
    if (!e) return false;
    const key = ask + "|" + e.id + (ask.includes("word ") ? "|" + w : ""); if (e.id !== undefined && asked.has(key)) return asked.get(key);
    const yes = ask.split("; ").some(all => all.split(", ").every(a => askOne(a, e, w)));
    if (asked.size > 60000) asked.clear(); if (e.id !== undefined) asked.set(key, yes);
    return yes;
  }

