/* Name of Exile - UI wiring. */
(function () {
  "use strict";

  // Classes come from the Path of Building trees when built, else from the hand-written list.
  const CLASSES = window.NOE_GAME_CLASSES || window.NOE_CLASSES;
  // Starts on the short hand-picked list, so a name shows at once. The full game data takes over when it has loaded.
  let gen = window.NOE.createGenerator(window.NOE_DATA, CLASSES, "");
  window.NOE.calls = () => gen.calls();      // for tools/why.mjs: how a name on this page was made
  let loading = true, rollWhenLoaded = false;
  const CATS = window.NOE_CATEGORIES, catOf = e => e.desc === "Player term" ? CATS.meta : e.kind || CATS[e.cat] || e.cat;      // Loot Filter is ours, not a mechanic in the game
  const STORE_KEY = "noe.state.v1";
  const HISTORY_MAX = 13;          // the name on screen and 12 in the list, which fills its three columns
  const SAVED_KEY = "noe.saved.v1";    // kept apart from the settings: these are the names people chose to keep

  const $ = id => document.getElementById(id);
  const el = {
    lockHint: $("lockHint"), unlock: $("unlock"),
    spotlight: $("spotlight"), corruptTag: $("corruptTag"), count: $("count"), art: $("art"),
    name: $("name"), madeFrom: $("madeFrom"), reroll: $("reroll"), vaal: $("vaal"), copy: $("copy"),
    undo: $("undo"), save: $("save"), share: $("share"), savedWrap: $("savedWrap"), saved: $("saved"),
    variantsWrap: $("variantsWrap"), variants: $("variants"),
    gameTabs: $("gameTabs"), classTabs: $("classTabs"), ascTabs: $("ascTabs"), ascRow: $("ascRow"), toneTabs: $("toneTabs"), sizeTabs: $("sizeTabs"),
    search: $("search"), suggestions: $("suggestions"), chips: $("chips"), clearChips: $("clearChips"),
    neverSearch: $("neverSearch"), neverSuggestions: $("neverSuggestions"), never: $("never"), clearNever: $("clearNever"),
    historyWrap: $("historyWrap"), history: $("history"), toast: $("toast")
  };

  const keyOf = e => e.cat + "|" + e.name;
  let byKey = new Map(gen.entries.map(e => [keyOf(e), e]));
  // The entry for a pick. A word of the player's own is made on the spot: "own|McFly"
  const entryFor = k => byKey.get(k) || (k.startsWith("own|") ? gen.ownWord(k.slice(4)) : k.startsWith("quote|") && !loading ? gen.lineNamed(k.slice(6)) : null);

  // The same thing in the other box, whatever its kind or capitals
  const sameName = (a, b) => a.slice(a.indexOf("|")).toLowerCase() === b.slice(b.indexOf("|")).toLowerCase();

  /* ---------- state ---------- */
  // A name kept in a list: { n: name, c: corrupted, s: the filters it was made with }. 
  const VALID = /^[A-Za-z]{3,23}$/;
  /* Where its words are from, kept with a name: { p: [[word, "unique|Mageblood", 1 for a relative]], t: how it was made, q: its pattern }, or what the Vaal did: { v: [lines] } */
  const TOLD = ["remix", "told-reshaped", "mix-letter"];      // the ways of making a name that change how its list reads
  function cleanRefs(x, name) {
    if (!x || typeof x !== "object") return null;
    const texts = (l, n) => (Array.isArray(l) ? l.filter(s => typeof s === "string" && s.length <= n).slice(0, 12) : []);
    if (x.v) { const v = texts(x.v, 160); return v.length ? { v } : null; }
    const p = (Array.isArray(x.p) ? x.p : []).filter(r => Array.isArray(r) && typeof r[0] === "string" && typeof r[1] === "string").slice(0, 12).map(r => [r[0], r[1], r[2] ? 1 : 0, ...(typeof r[3] === "string" && /^[A-Z][a-z]{3,11}$/.test(r[3]) && (r[3].startsWith(r[0]) || r[3].toLowerCase().endsWith(r[0].toLowerCase())) ? [r[3]] : [])]);      // [3]: Skeletal, of which Skel is in the name
    // The fixed words of a pattern are in the name: nobody writes their own text through a link
    const said = typeof x.q === "string" && /^[A-Za-z' {}-]{3,60}$/.test(x.q) ? x.q.replace(/\{[^}]*\}/g, " ").match(/[A-Za-z']+/g) || [] : null, flat = s => s.toLowerCase().replace(/[^a-z]/g, "");
    const q = said && said.every(w => flat(name).includes(flat(w))) && [...x.q.matchAll(/\{([^}]*)\}/g)].every(m => m[1].length <= 14) ? x.q : null;
    return p.length || q ? { p, t: TOLD.includes(x.t) ? x.t : null, q } : null;
  }
  function refsOf(r) {
    if (r.corrupted) return r.notes && r.notes.length ? { v: r.notes.slice(0, 12) } : r.refs || null;
    const p = (r.parts || []).filter(p => p.source).map(p => [p.word || "", p.source.cat + "|" + p.source.name, p.kin ? 1 : 0, ...(p.whole ? [p.whole] : [])]);
    return p.length || r.pattern ? { p, t: TOLD.includes(r.template) ? r.template : null, q: r.pattern || null } : r.refs || null;
  }
  // A name brought back, with its words tied to their sources again. When any of that is missing or no longer fits, all of it is worked out anew
  function withRefs(from, refs, game = gameNow()) {
    const r = { ...from, game };
    if (refs && refs.v) return { ...r, refs, notes: refs.v };
    const parts = (refs ? refs.p : []).map(([word, key, kin, whole]) => { const e = entryFor(key); return e && { word, source: { id: e.id, name: e.name, cat: e.cat }, ...(kin ? { kin: true } : {}), ...(whole && gen.wholeOk(whole) ? { whole } : {}) }; }).filter(Boolean);
    if (r.corrupted) return r;
    if (!refs || parts.length < refs.p.length) return { ...r, refs: null, parts: gen.partsAgain(r.name, { game, cls: state.cls, asc: state.asc, chips: filterIds().chips }), pattern: null };
    return { ...r, refs, parts, pattern: refs.q, template: refs.t || r.template };
  }
  function cleanName(x) {
    const it = x;
    if (!it || typeof it.n !== "string" || !VALID.test(it.n)) return null;
    const s = it.s, texts = l => (Array.isArray(l) ? l.filter(k => typeof k === "string") : []);
    return { n: it.n, c: it.c ? 1 : 0, r: cleanRefs(it.r, it.n), s: s && typeof s === "object" ? { game: s.game, made: s.made, tone: s.tone, size: s.size, cls: s.cls, asc: s.asc, chips: texts(s.chips), never: texts(s.never) } : null };
  }
  const state = { game: "1", cls: "any", asc: null, tone: "mixed", size: "mixed", chips: [], never: [], history: [], current: null, locks: [] };      // locks: words of the current name to keep, [{ w, id }]
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
    if (["1", "2", "any"].includes(saved.game)) state.game = saved.game;
    if (typeof saved.cls === "string") state.cls = saved.cls;
    if (typeof saved.asc === "string") state.asc = saved.asc;
    if (["epic", "mixed", "silly"].includes(saved.tone)) state.tone = saved.tone;
    if (["long", "mixed", "short"].includes(saved.size)) state.size = saved.size;
    if (Array.isArray(saved.chips)) state.chips = saved.chips.filter(k => typeof k === "string");
    if (Array.isArray(saved.never)) state.never = saved.never.filter(k => typeof k === "string" && !state.chips.some(c => sameName(c, k)));
    if (Array.isArray(saved.history)) state.history = saved.history.map(cleanName).filter(Boolean).slice(0, HISTORY_MAX);
  } catch (_) { /* ignore broken storage */ }

  function save() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        game: state.game, cls: state.cls, asc: state.asc, tone: state.tone, size: state.size, chips: state.chips, never: state.never, history: state.history
      }));
    } catch (_) { /* storage may be unavailable */ }
  }

  const inGame = e => e.game === "b" || e.game === state.game;
  const classesForGame = () => CLASSES[state.game] || [];      // Any game goes with any class
  // The game a name was made in: the chosen one, or with Any whichever its roll landed on
  const gameNow = () => state.game !== "any" ? state.game : state.current && state.current.game || "1";
  const GAME_LABEL = { "1": "PoE1", "2": "PoE2", any: "Any Game" };
  const otherGameBadge = e => (inGame(e) ? "" : `<span class="game-badge">${GAME_LABEL[e.game]}</span>`);

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  const catColor = cat => `var(--c-${cat}, var(--gold))`;

  let toastTimer;
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.remove("show"), 1400);
  }

  async function copyText(text, message) {
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text; document.body.appendChild(ta); ta.select();
      document.execCommand("copy"); ta.remove();
    }
    toast(message || `Copied “${text}”`);
  }

  /* ---------- generate ---------- */
  // What has to stay out: entries, or just the name of one that is still loading
  const neverList = () => state.never.map(k => { const e = entryFor(k); return e ? e.id : k.slice(k.indexOf("|") + 1); });
  let undoStack = [];                  // what the name was before each Vaal
  function show(result) {
    state.current = result;
    const held = gen.segments(result, state.locks.map(l => l.w)).filter(s => s.locked).map(s => s.w);
    state.locks = state.locks.filter(l => held.includes(l.w));                  // a name without the word: undone, or opened from a link
    state.history = [{ n: result.name, c: result.corrupted ? 1 : 0, r: refsOf(result), s: result.setup || null }, ...state.history.filter(h => h.n !== result.name)].slice(0, HISTORY_MAX);
    if (location.hash && !result.shared) history.replaceState(null, "", location.pathname + location.search);  // the link's name is gone
    save();
    renderName();
    renderHistory();
    prepare();
  }

  // The next name is made while this one is being read, so a tap has it at once. Any other setting, and it is made anew
  let ready = null, readyTimer = 0;
  // With Any, each roll lands on a game. What has to be in the name settles it when it all comes from one of them
  const toss = () => (Math.random() < 0.5 ? "1" : "2");
  let landed = toss();
  function gameToRoll() {
    if (state.game !== "any") return state.game;
    const games = new Set([...state.chips.map(entryFor), ...state.locks.map(l => gen.byId.get(l.id))].filter(e => e && (e.game === "1" || e.game === "2")).map(e => e.game));
    return games.size === 1 ? [...games][0] : landed;
  }
  function make(w) {
    let game = w.game, r = gen.generate(w);
    if (!r && state.game === "any") r = gen.generate({ ...w, game: game = game === "1" ? "2" : "1" });
    return r && { ...r, game };
  }
  const wanted = () => ({
    game: gameToRoll(),
    cls: state.cls,
    asc: state.asc,
    tone: state.tone,
    size: state.size,
    chips: state.chips.map(entryFor).filter(Boolean).map(e => e.id),
    never: neverList(),
    avoid: state.history.slice(0, 6).map(h => h.n),
    locks: state.locks,
    from: state.current
  });
  const wantedKey = w => JSON.stringify({ ...w, from: w.from && w.from.name });
  function prepare() {
    clearTimeout(readyTimer);
    readyTimer = setTimeout(() => { const w = wanted(), key = wantedKey(w); if (!ready || ready.key !== key || ready.gen !== gen) ready = { key, gen, result: make(w) }; }, 400);      // after the name has popped in (0.35s)
  }
  // The long lines of the game that is on, once the full list is in
  const linesIn = new Set();
  function needLines() {
    if (loading || !gen.addLines) return;
    for (const g of state.game === "any" ? ["1", "2"] : [state.game]) if (!linesIn.has(g)) {
      linesIn.add(g);
      const s = document.createElement("script");
      s.src = "js/lines" + g + ".game.js"; s.async = true;
      s.onload = () => { gen.addLines(g, window.NOE_LINES[g]); window.NOE_LINES[g] = ""; };
      s.onerror = () => linesIn.delete(g);
      document.body.append(s);
    }
  }
  function roll() {
    needLines();
    undoStack = [];
    rollWhenLoaded = loading && (pendingPicks.length > 0 || state.chips.some(k => !entryFor(k)));   // a pick that is only in the full list
    if (rollWhenLoaded) return;
    const w = wanted(), result = ready && ready.gen === gen && ready.key === wantedKey(w) && ready.result || make(w);
    ready = null; landed = toss();
    if (!result && state.locks.length) { toast("Nothing fits. Try unlocking a word"); return; }
    if (!result) {
      state.current = null;
      renderActions();
      el.name.textContent = "No name fits";
      setCorrupted(false);
      el.count.textContent = "";
      fitName();
      renderLocks();
      renderRows([state.never.length ? "Every name had something from Never include in it. Try removing one." : "Try removing a filter."]);
      el.variantsWrap.hidden = true;
      return;
    }
    show({ ...result, setup: setupNow(result.game) });
  }

  // Vaal it: corrupt the current name (swap, add, drop, reverse, scramble words...)
  // The last few outcomes sit out, so each click does something different, on this name or the next.
  // Doing the last corruption over is a repeat by definition, so on a corrupted name it stays out too.
  let vaalSeen = [];
  function vaalIt() {
    if (!state.current) return;
    const r = gen.vaal(state.current.name, { game: gameNow(), cls: state.cls, asc: state.asc, from: state.current, locks: state.locks, never: neverList(),
      mule: state.chips.some(k => /mule/i.test(k)),      // mules get the keyboard-mashing corruptions
      skip: vaalSeen.concat(state.current.corrupted ? "reroll" : []) });
    if (r) vaalSeen = vaalSeen.concat(r.notes[0] === "nothing happened" ? "nothing" : (r.last && r.last.ops) || []).slice(-6);
    if (!r) { toast("Nothing happened."); return; }
    undoStack.push(state.current);
    show({ ...r, game: gameNow(), setup: setupNow() });
  }
  function undoVaal() {
    if (undoStack.length) show(undoStack.pop());
  }

  /* ---------- locked words: reroll and Vaal leave them alone ---------- */
  let segs = [];                       // the name cut into words, as shown
  function renderLocks() {
    segs = state.current ? gen.segments(state.current, state.locks.map(l => l.w)) : [];
    const words = segs.filter(s => !s.plain), can = words.length > 1;
    if (can) el.name.innerHTML = segs.map((s, i) => s.plain ? `<span>${esc(s.w)}</span>`
      : `<button type="button" data-seg="${i}" aria-pressed="${!!s.locked}" title="${s.locked ? "Unlock" : "Lock"} ${esc(s.w)}">${esc(s.w)}</button>`).join("");
    else if (state.current) el.name.textContent = state.current.name;
    const kept = state.locks.map(l => l.w).join(" and ");
    el.lockHint.textContent = kept ? "Keeping " + kept : can ? "Pick a word to keep it while you reroll" : "\u00a0";
    el.unlock.hidden = !kept;
  }
  function toggleLock(i) {
    const s = segs[i];
    if (!s) return;
    if (!s.locked && segs.filter(x => !x.plain && !x.locked).length < 2) { toast("Leave a word to reroll"); return; }
    s.locked = !s.locked;
    // Locked words side by side are kept together
    const runs = [];
    segs.forEach((x, k) => {
      if (!x.locked) return;
      const id = x.id != null ? x.id : (state.locks.find(l => l.w === x.w) || {}).id;
      const near = k && segs[k - 1].plain ? k - 2 : k - 1;      // a small word between two kept ones stays with them
      if (near >= 0 && segs[near].locked) { const r = runs[runs.length - 1]; r.w += (near < k - 1 ? segs[k - 1].w : "") + x.w; if (r.id == null) r.id = id; }
      else runs.push({ w: x.w, id });
    });
    state.locks = runs;
    renderLocks(); fitName(); prepare();
  }
  el.name.addEventListener("click", e => {
    const b = e.target.closest("button[data-seg]");
    if (!b) return;
    const w = segs[+b.dataset.seg].w;
    toggleLock(+b.dataset.seg);
    if (e.detail === 0) {              // from the keyboard: keep the place
      const k = segs.findIndex(s => s.w.includes(w)), next = el.name.querySelector(`[data-seg="${k}"]`);
      if (next) next.focus();
    }
  });
  el.unlock.addEventListener("click", () => { state.locks = []; renderLocks(); fitName(); });

  /* ---------- saved names ---------- */
  let savedNames = [];                 // newest first, see cleanName
  function readSaved() {
    try {
      const list = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      savedNames = Array.isArray(list) ? list.map(cleanName).filter(Boolean) : [];
    } catch (_) { savedNames = []; }
  }
  function changeSaved(change) {
    readSaved();                       // another tab may have added some
    savedNames = change(savedNames);
    try { localStorage.setItem(SAVED_KEY, JSON.stringify(savedNames)); }
    catch (_) { toast("Couldn't save: this browser is blocking storage"); }
    renderSaved(); renderActions();
  }
  const isSaved = n => savedNames.some(s => s.n === n);
  function toggleSave() {
    if (!state.current) return;
    const { name, corrupted, setup } = state.current;
    changeSaved(list => list.some(s => s.n === name) ? list.filter(s => s.n !== name) : [{ n: name, c: corrupted ? 1 : 0, r: refsOf(state.current), s: setup || null }, ...list]);
  }
  // One name in a list: click it to copy; the sliders bring it back with the filters it was made with
  const SLIDERS = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>';
  function setupText(s) {
    const c = (CLASSES[s.game] || []).find(c => c.key === s.cls), name = k => k.slice(k.indexOf("|") + 1);
    return [GAME_LABEL[s.game], cap(s.tone || ""), s.size && s.size !== "mixed" && cap(s.size), s.asc || (c && c.name), ...s.chips.map(name), ...s.never.map(k => "no " + name(k))].filter(Boolean).join(", ");
  }
  const cap = t => t.charAt(0).toUpperCase() + t.slice(1);
  function nameRow(it, i, list) {
    const n = esc(it.n);
    return `<li class="saved-item"><button type="button" data-copy="${n}" title="Copy">${num(i)}<span${it.c ? ' class="red"' : ""}>${n}</span></button>` +
      (it.s ? `<button type="button" class="act" data-back="${n}" data-list="${list}" title="Bring back with its filters: ${esc(setupText(it.s))}" aria-label="Bring back ${n} with its filters">${SLIDERS}</button>` : "") +
      `<button type="button" class="act" data-gone="${n}" data-list="${list}" title="Remove" aria-label="Remove ${n}">×</button></li>`;
  }
  function bringBack(it) {
    if (!it || !it.s) return;
    useSetup(it.s);
    renderFilters();
    show({ ...withRefs(gen.fromName(it.n, !!it.c, filterIds()), it.r, madeIn(it.s.made)), back: true, setup: setupNow(madeIn(it.s.made)) });
    if (el.spotlight.getBoundingClientRect().top < 0) el.spotlight.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  function renderSaved() {
    el.savedWrap.hidden = savedNames.length === 0;
    el.saved.innerHTML = savedNames.map((s, i) => nameRow(s, i, "saved")).join("");
  }
  function renderActions() {
    const on = !!state.current && isSaved(state.current.name);
    el.undo.disabled = undoStack.length === 0;
    el.copy.disabled = el.save.disabled = el.share.disabled = el.vaal.disabled = !state.current;
    el.save.querySelector("span").textContent = on ? "Saved" : "Save";
    el.save.title = on ? "Remove from saved names" : "Save this name";
    el.save.setAttribute("aria-pressed", String(on));
  }

  /* ---------- filters as one bundle: what a name was made with, kept beside it and sent in its link ---------- */
  const madeIn = g => state.game !== "any" ? state.game : g === "2" ? "2" : "1";
  const setupNow = (made = gameNow()) => ({ game: state.game, made, tone: state.tone, size: state.size, cls: state.cls, asc: state.asc, chips: state.chips.slice(), never: state.never.slice() });
  function useSetup(s) {
    state.game = ["2", "any"].includes(s.game) ? s.game : "1";
    state.tone = ["epic", "mixed", "silly"].includes(s.tone) ? s.tone : "mixed";
    state.size = ["long", "mixed", "short"].includes(s.size) ? s.size : "mixed";
    const c = classesForGame().find(c => c.key === s.cls);
    state.cls = c ? c.key : "any";
    state.asc = c && c.asc.map(ascName).find(a => a === s.asc || slug(a) === s.asc) || null;
    state.chips = s.chips.slice(); state.never = s.never.slice();
    state.locks = []; undoStack = []; pendingPicks = [];
  }
  const filterIds = () => ({ tone: state.tone, size: state.size, cls: state.cls, asc: state.asc, never: neverList(), chips: state.chips.map(entryFor).filter(Boolean).map(e => e.id) });      // what the generator wants to know
  function renderFilters() { renderGameTabs(); renderClassTabs(); renderToneTabs(); renderSizeTabs(); renderPicks(); }

  /* ---------- links: #GhostShattered?tone=silly&class=witch&with=private-league,own:McFly&never=kitava opens the name with its filters,
     &vaal=1 for a corrupted one. All after the #, so nobody's own words are sent to a server ---------- */
  const slug = s => s.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  // "private-league", "league:mirage" where other things share the name, "own:McFly" for a player's own word
  function findPick(text) {
    const at = text.indexOf(":"), cat = at > 0 ? text.slice(0, at) : null, name = at > 0 ? text.slice(at + 1) : text;
    if (cat === "own") { const e = gen.ownWord(name); return e && keyOf(e); }
    const same = gen.entries.filter(e => slug(e.name) === slug(name)), e = cat && same.find(e => e.cat === cat) || same[0];      // place:baran-the-crusader is a boss now
    return e ? keyOf(e) : null;
  }
  function pickText(k) {
    const cat = k.slice(0, k.indexOf("|")), name = k.slice(cat.length + 1);
    if (cat === "own") return "own:" + name;
    return findPick(slug(name)) === k ? slug(name) : cat + ":" + slug(name);
  }
  function shareLink() {
    if (!state.current) return;
    const { name, corrupted } = state.current, s = state.current.setup || setupNow();
    const p = [["tone", s.tone]];
    if (s.size && s.size !== "mixed") p.push(["length", s.size]);
    if (s.game !== "1") p.push(["game", s.game]);
    if (s.game === "any") p.push(["made", s.made]);
    if (s.cls !== "any") p.push(["class", s.cls]);
    if (s.asc) p.push(["asc", slug(s.asc)]);
    if (s.chips.length) p.push(["with", s.chips.map(pickText).join(",")]);
    if (s.never.length) p.push(["never", s.never.map(pickText).join(",")]);
    if (corrupted) p.push(["vaal", "1"]);
    p.push(...refText(state.current));
    const url = location.origin + location.pathname + "#" + name + "?" + p.map(([k, v]) => k + "=" + encodeURIComponent(v).replace(/%3A/g, ":").replace(/%2C/g, ",")).join("&");
    // Phones get their own share sheet; elsewhere the link is copied
    if (navigator.share && matchMedia("(hover: none)").matches) navigator.share({ title: name, url }).catch(() => {});
    else copyText(url, "Link copied, filters included");
  }
  /* The sources in a link: from=0.5.fire,5.4k.unique:mageblood is Ember from Fire and Vein, a relative of Mageblood, by place and length in the name.
     What the Vaal did is told in words, so a link leaves it out */
  function refText(r) {
    const refs = !r.corrupted && refsOf(r);
    if (!refs || !refs.p) return [];
    let at = 0;
    const l = refs.p.map(([w, key, kin]) => {
      let i = r.name.indexOf(w, at); if (i < 0) i = r.name.indexOf(w);
      const whole = /^quote\|/.test(key) || refs.t === "remix";      // these show the line or the thing, not the word
      if (i < 0 && !whole) return null;
      if (i >= 0) at = i + w.length;
      const text = pickText(key);
      return findPick(text) === key ? [i < 0 ? 0 : i, (i < 0 ? 0 : w.length) + (kin ? "k" : ""), text].join(".") : null;
    }).filter(Boolean);
    const whole = refs.p.map(x => x[3] || "");
    return [...(l.length ? [["from", l.join(",")]] : []), ...(whole.some(Boolean) && l.length === refs.p.length ? [["of", whole.join(".").toLowerCase()]] : []), ...(refs.t ? [["way", refs.t]] : []), ...(refs.q ? [["pattern", refs.q]] : [])];
  }
  function linkRefs(p, name) {
    const l = (p.get("from") || "").split(",").filter(Boolean).slice(0, 12).map(x => /^(\d{1,2})\.(\d{1,2})(k?)\.(.{1,80})$/.exec(x)).map(m => m && [name.substr(+m[1], +m[2]), findPick(m[4]), m[3]]);
    const whole = (p.get("of") || "").split(".");
    l.forEach((x, i) => { if (x && /^[a-z]+$/.test(whole[i] || "")) x[3] = whole[i][0].toUpperCase() + whole[i].slice(1); });
    return l.some(x => !x || !x[1]) ? null : cleanRefs({ p: l, t: p.get("way"), q: p.get("pattern") }, name);
  }
  let pendingPicks = [];               // [box, text] from a link, for the full list to find
  function addPicks(picks) {
    const missing = [];
    for (const [key, text] of picks) {
      const k = findPick(text);
      if (!k) missing.push([key, text]);
      else if (!state[key].includes(k) && !state[key === "never" ? "chips" : "never"].some(x => sameName(x, k))) state[key].push(k);
    }
    return missing;
  }
  function openLink() {
    const m = /^#([A-Za-z]{3,23})?(?:\?(.*))?$/.exec(location.hash);
    if (!m || (!m[1] && !m[2]) || (m[1] && gen.blocked(m[1]))) return false;
    const p = new URLSearchParams(m[2] || ""), list = k => (p.get(k) || "").split(",").filter(Boolean).slice(0, 20);
    useSetup({ game: p.get("game"), tone: p.get("tone"), size: p.get("length"), cls: p.get("class"), asc: p.get("asc"), chips: [], never: [] });
    const missing = addPicks([...list("with").map(t => ["chips", t]), ...list("never").map(t => ["never", t])]);
    if (loading) pendingPicks = missing;
    renderFilters();
    if (!m[1]) return false;       // only filters, as from the name graph: a fresh name with them
    show({ ...withRefs(gen.fromName(m[1], p.get("vaal") === "1", filterIds()), linkRefs(p, m[1]), madeIn(p.get("made"))), shared: true, link: p, setup: setupNow(madeIn(p.get("made"))) });
    return true;
  }

  // One line, always: full size when it fits its box, otherwise shrunk only by what is missing.
  function fitText(n) {
    n.style.fontSize = "";
    const room = n.clientWidth, text = n.scrollWidth;
    if (text > room) n.style.fontSize = Math.floor(parseFloat(getComputedStyle(n).fontSize) * room / text * 10) / 10 + "px";
  }
  function fitName() {
    fitText(el.name);
    el.variants.querySelectorAll(".variant-name").forEach(fitText);
  }
  window.addEventListener("resize", () => { fitName(); });
  if (document.fonts) document.fonts.ready.then(() => { fitName(); });

  const MAX_LETTERS = 23;
  const letters = s => s.replace(/_/g, "").length;
  const num = i => `<span class="num">${String(i + 1).padStart(2, "0")}</span>`;

  function setCorrupted(on) {
    el.name.classList.toggle("corrupted", on);
    el.spotlight.classList.toggle("corrupted", on);
    el.corruptTag.hidden = !on;
  }

  // Rows of already-escaped HTML: what the name is made of, or what the Vaal did to it. A row that is no word from the game has an open dot.
  function renderRows(rows) {
    el.madeFrom.innerHTML = rows.map(h => `<li><span>${h.includes('class="dot"') ? h : '<span class="dot open"></span>' + h.replace(/^[a-z]/, c => c.toUpperCase())}</span></li>`).join("") + avoidRow();
  }
  // What Never include keeps out, with a minus for a dot: a word put there by mistake shows
  function avoidRow() {
    const names = state.never.map(k => { const e = entryFor(k); return e ? e.name : k.slice(k.indexOf("|") + 1); }), more = names.length > 6 ? names.splice(5).length : 0;
    return names.length ? `<li><span><span class="dot avoid"></span>Avoiding: ${names.map(n => `<span class="kw">${esc(n)}</span>`).join(", ")}${more ? ` and ${more} more` : ""}</span></li>` : "";
  }

  function renderVariants(list) {
    el.variants.innerHTML = list.map(v => `<button class="variant" type="button" data-copy="${esc(v)}" title="Copy">
      <span class="variant-name">${esc(v)}</span><span class="variant-note">${v.length} characters</span></button>`).join("");
    el.variantsWrap.hidden = list.length === 0;
  }

  // Who says a line. Classes share some: with one chosen, the others who say it too aren't worth a mention.
  function lineCredit(e) {
    let desc = (e && e.desc) || "";
    const here = CLASSES[gameNow()], mine = here.find(c => c.key === state.cls);
    // Nobody from the other game, when somebody of this one says it too
    const names = here.map(c => c.name + " line"), away = new Set(Object.values(CLASSES).flat().map(c => c.name + " line").filter(n => !names.includes(n)));
    if (e && desc.split(", ").some(l => away.has(l))) {
      const rest = desc.split(", ").filter(l => !away.has(l)), own = here.filter(c => e.classes.includes(c.key)).map(c => c.name + " line").filter(l => !rest.includes(l)).slice(0, 3 - Math.min(3, rest.length));
      if (rest.length || own.length) desc = [...own, ...rest].join(", ");
    }
    if (!mine) return desc;
    const classLines = new Set(Object.values(CLASSES).flat().map(c => c.name + " line"));
    const said = desc.split(", ");
    // The text names three speakers at most; e.classes has every class that says it
    if (!e.classes.includes(mine.key) || !said.some(l => classLines.has(l))) return desc;
    return [mine.name + " line", ...said.filter(l => !classLines.has(l))].join(", ");
  }

  function renderName() {
    const r = state.current;
    renderLocks();
    el.count.textContent = `${letters(r.name)} / ${MAX_LETTERS}`;
    el.count.title = "Letters used, out of the in-game limit";
    el.name.classList.remove("pop"); void el.name.offsetWidth; el.name.classList.add("pop");

    setCorrupted(!!r.corrupted);
    renderVariants(r.variants);
    fitName();
    renderActions();
    const told = r.corrupted ? r.notes.length : r.parts.length || r.pattern;      // an older link or saved name has no sources
    if (r.shared && !told) { renderRows(["shared with you" + (r.corrupted ? ", already corrupted" : "") + ", with its filters"]); return; }
    if (r.back && !told) { renderRows(["brought back with its filters"]); return; }
    if (r.corrupted) { renderRows(r.notes.map(esc)); return; }

    // Every name and reason stands out, the words between them stay dim
    const kw = s => `<span class="kw">${esc(s)}</span>`;
    // A name with a page on the graph links to it
    const graphLink = (e, text) => {
      const key = e && e.cat + ":" + e.name.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), g = e && e.game === "b" ? gameNow() : e && e.game, to = window.NOE_GRAPH_NAMES || {}, at = !e || /^(?:own|quote|build)$/.test(e.cat) ? "" : to[key + ":" + g] ?? to[key] ?? (/^(?:concept|meta)$/.test(e.cat) ? "" : key);
      return at ? `<a class="kw" href="graph/#${at}:${g}" target="_blank" rel="noopener" title="Open on the Name Graph">${esc(text)}</a>` : kw(text);
    };
    const credit = s => s.split(", ").map(x => { const m = /^(From )?(.*?)( line)?$/.exec(x); return (m[1] ? "from " : "") + kw(m[2]) + (m[3] || ""); }).join(", ");      // Drox line, from Moonsorrow
    const dot = cat => `<span class="dot" style="background:${catColor(cat)}"></span>`;
    // Mageblood Unique, Oracle Ascendancy: the kind tells things of the same name apart
    const ONE = { notable: "Notable", boss: "Character", god: "God", ailment: "Debuff", base: "Base" };      // the search list's "Boss & NPC" is about many
    const KIND = (c, n) => (/^(?:Strength|Dexterity|Intelligence)$/.test(n) ? "Attribute" : ONE[c]) || (c === "socket" ? (/^Tattoo|Rune|Idol|Core|Talisman|Tattoo/.test(n) ? "" : "Rune") : CATS[c] || c), named = p => {
      const e = gen.byId.get(p.source.id), kind = p.source.cat === "class" ? (e && !e.isBaseClass ? "Ascendancy" : "Class") : e && catOf(e) === CATS.meta ? CATS.meta : e && e.kind || KIND(p.source.cat, p.source.name);
      return graphLink(e, p.source.name) + (kind && !p.source.name.toLowerCase().endsWith(kind.toLowerCase()) ? ` <span class="kind" style="color:${catColor(p.source.cat)}">${esc(kind)}</span>` : "");
    };
    // Oracle is in the game, Dusk for an Oracle is our idea: "from" is for words the thing itself has, "inspired by" for the rest
    const flat = w => w.toLowerCase().replace(/[^a-z]/g, ""), inGame = (p, e) => {
      const w = flat(p.word), stem = w.replace(/(?:ies|es|s|y)$/, "");
      if (flat(p.source.name).includes(stem.length > 2 ? stem : w)) return true;
      if (e && (e.tokens || []).some(t => !t.loose && !t.derived && flat(t.w) === w)) return true;      // MB is Mageblood
      return p.source.cat === "class" && ((window.NOE_THEMES.gearOf(gameNow(), state.cls) || [[]])[0]).some(g => flat(g) === w);      // a Druid's Talisman
    };
    // The same for a word with a reason: "of the Walrus" is a real cold resistance suffix and Meginord's Girdle a real belt, a Beltmaker is ours
    const inReason = (word, why) => {
      if (/^(?:flavour text|voice lines)$/.test(why)) return true;
      const w = flat(word), stem = w.replace(/(?:ies|es|s|y)$/, ""), about = why.toLowerCase().split(" ")[0];
      if (flat(why).includes(stem.length > 2 ? stem : w)) return true;
      const said = new RegExp("(?:^|[^a-z])" + w + "(?:[^a-z]|$)", "i"), touches = new RegExp("(?:^|[^a-z])" + about.replace(/[^a-z]/g, "") + "(?:[^a-z]|$)", "i");
      return gen.entries.some(x => said.test(x.name) && (x.cat === "prefix" || x.cat === "suffix" ? touches.test(x.desc || "") : (x.cat === "unique" || x.cat === "base") && (x.links || []).includes(about)));
    };
    /* Something you did not pick says what brought it in: Kitava from Kitava's Thirst Unique, linked to Svalinn by Triggered Skills */
    const setup = r.setup || setupNow(), classId = (gen.entries.find(x => x.cat === "class" && x.name.toLowerCase() === String(setup.asc || setup.cls).toLowerCase()) || {}).id, picks = setup.chips.map(entryFor).filter(Boolean).map(e => e.id), picked = new Set(picks), title = s => s.replace(/(^|\s)(?!and\b|of\b|the\b)([a-z])/g, (m, a, b) => a + b.toUpperCase());
    const same = (a, b) => flat(a).replace(/^the/, "") === flat(b).replace(/^the/, "");
    const tieSaid = (t, x, brief) => {      // x: the one it is said of
      const name = gen.byId.get(t.to).name, to = graphLink(gen.byId.get(t.to), brief ? name.split(",")[0] : name), item = /^(?:unique|currency|base|mechitem|card|skill|socket|viscera)$/.test(x.cat);
      return t.say ? `, ${t.say} ${gen.byId.get(t.to).cat === "class" ? "the " : ""}${to}` : t.theme ? `, shares the ${kw(t.by.replace(/^The /, ""))} theme with ${to}` : t.text ? `, linked to ${to} by “${kw(t.by)}” in the flavour text` : t.by === "its base" ? (x.cat === "base" ? `, used by ${to}` : `, made on ${to}`) : t.by === "drops" ? (item ? `, dropped by ${to}` : `, drops ${to}`) : same(t.by, gen.byId.get(t.to).name) || same(t.by, x.name) ? `, linked to ${to}` : `, linked to ${to} by ${kw(title(t.by))}`;
    };
    // Tied by way of somebody else: "dropped by Kosis, appears in Delirium"
    const wayOf = p => {
      const way = gen.wayTo(p.source.id, picks, gameNow()); if (!way || way.length < 3 || way.length > 4) return "";
      const hops = way.slice(1).map((to, i) => [gen.trace(way[i], [to], gameNow()), gen.byId.get(way[i])]);
      return hops.every(([t]) => t && !t.theme && !t.shared) ? hops.map(([t, x], i) => tieSaid(t, x, i < hops.length - 1)).join("") : "";
    };
    const traced = p => {
      if (picked.has(p.source.id) || p.source.cat === "class" || p.source.cat === "own") return "";
      if (p.source.people && picks.length) return `, ${esc(p.source.people)} like ${graphLink(gen.byId.get(picks[0]), gen.byId.get(picks[0]).name)}`;
      if (p.source.by !== undefined && picks.length) { const x = gen.byId.get(p.source.by), t = gen.trace(x.id, picks, gameNow()); return t && !t.theme && !t.shared ? tieSaid(t, x) : wayOf({ source: { id: x.id } }); }      // the line of somebody the pick is tied to
      let t = gen.trace(p.source.id, picks, gameNow());
      if (p.source.cat === "quote" && (!t || t.say === "spoken by")) return "";      // the line says whose it is
      const way = !t || t.theme || t.shared ? wayOf(p) : ""; if (way) return way;
      t = t || (classId !== undefined ? gen.trace(p.source.id, [classId], gameNow()) : null);
      return t ? tieSaid(t, p.source) : !picks.length && classId === undefined ? "" : r.template === "told-reshaped" ? ", lends its shape" : r.template === "mix-letter" ? ", for the same first letter" : "";
    };
    /* What a name has of a line: Gale and TheMoon are not in "I give you to the earth", IGiveYouToThe is. A line that gave no more than an "I am" is not worth a row */
    const PLAIN = /^(?:the|and|for|with|from|into|that|this|you|your|are|was|were|has|have|had|not|but|its|his|her|our|they|them|will|can|all|one|who|what|when|where|how|did|does|now|then|there|here|too|just|more|once)$/;
    const borrowed = p => {
      const line = new Set(p.source.name.split(/[^A-Za-z']+/).map(flat)), stem = w => w.replace(/(?:ies|ing|ed|es|s|y|e)$/, ""), stems = new Set([...line].filter(w => w.length > 3).map(stem));
      const runs = r.parts.filter(x => x.source && x.source.id === p.source.id && x.word).map(x => {
        const l = x.word.match(/[A-Z]+(?![a-z])|[A-Z]?[a-z]+/g) || [], has = l.map(w => line.has(flat(w)) || (w.length > 3 && stems.has(stem(flat(w)))));
        let end = has.lastIndexOf(true); while (end > has.indexOf(true) && /^(?:the|an?|of)$/i.test(l[end])) end--;
        return { text: l.slice(has.indexOf(true), end + 1).join(""), said: l.filter((w, i) => has[i]), all: l.length };
      }).filter(x => x.said.length);
      const said = runs.flatMap(x => x.said), whole = p.word === r.name && runs.length > 0 && runs[0].said.length >= runs[0].all * 0.6;
      const telling = runs.filter(x => x.said.some(w => w.length > 2 && !PLAIN.test(flat(w))));
      return { words: (telling.length ? telling : runs).map(x => x.text), whole, weak: !whole && said.length < 3 && !said.some(w => w.length > 2 && !PLAIN.test(flat(w))) };
    };
    const JOKE_ALONE = /^(?:pun-plus|reading|bait)$/;      // these go with any pick and are about none
    const READY = { meme: "player meme", chat: "bit of chat", excuse: "player excuse", "socket joke": "socket joke", job: "joke job", title: "title", saying: "saying" };
    // "the body of Oswald", not "Body on Oswald"
    const OF_IT = /^(?:body|lair|colours|flavour text|voice lines)$/;
    const besides = p => { const e = gen.entries.find(x => (x.cat === "boss" || x.cat === "god") && !x.hidden && x.name.replace(/^The /, "").split(/[ ,]/)[0] === p.word && (x.game === "b" || x.game === gameNow())), t = e && gen.trace(e.id, [p.source.id], gameNow()); return t && t.say; };
    const srcs = r.parts.filter((p, i, l) => p.source && !(p.source.cat === "quote" && l.findIndex(x => x.source && x.source.id === p.source.id) < i)).map(p => (p.whole ? { ...p, word: p.whole } : p)).filter((p, i, l) => !(p.source.cat === "quote" && r.template !== "remix" && (r.pattern || l.some(x => x.source.cat !== "quote")) && borrowed(p).weak)).map(p => {      // a line around a word counts once; Skelferno lists Skeletal and Inferno
      const e = gen.byId.get(p.source.id);
      // Remixes and quotes read better told whole: "remix of The King in the Mists", "“Scatter before me” Witch line".
      if (r.template === "remix") return `<span class="src">${dot(p.source.cat)}remix</span> of ${named(p)}`;
      if (p.source.cat === "own") return `<span class="src">${dot("own")}${esc(p.word)}</span> your word`;
      if (p.source.cat === "quote") {
        const b = borrowed(p), line = `“${esc(p.source.name)}”`, by = `${credit(lineCredit(e))}${traced(p)}`;
        return b.whole || !b.words.length ? `<span class="src said">${dot("quote")}${line}</span> ${by}${b.whole ? "" : ", lends its shape"}` : `<span class="src">${dot("quote")}${b.words.map(esc).join(", ")}</span> from <span class="src said">${line}</span> ${by}`;
      }
      if (p.kin && p.word === r.name) return JOKE_ALONE.test(r.template) ? `<span class="src">${dot("meta")}${esc(p.word)}</span> is a player joke` : `<span class="src">${dot(p.source.cat)}${esc(p.word)}</span> plays on ${named(p)}`;
      const why = !p.kin && gen.why(p.source.id, p.word, gameNow());      // Walrus from Cold Resistance on Mageblood Unique
      const tie = why && gen.whyLink(p.source.id, p.word, gameNow());
      if (tie === "with") return `<span class="src">${dot(p.source.cat)}${esc(p.word)}</span> ${besides(p) || "related to"} ${named(p)}`;      // Kaom beside Kitava
      if (why && OF_IT.test(why)) return `<span class="src">${dot(p.source.cat)}${esc(p.word)}</span> ${inReason(p.word, why) ? "from" : "inspired by"} the ${kw(why)} of ${named(p)}`;
      if (why) return `<span class="src">${dot(p.source.cat)}${esc(p.word)}</span> ${inReason(p.word, why) ? "from" : "inspired by"} ${kw(title(why))}${tie === "near" ? ", related to" : " " + tie} ${named(p)}`;
      return `<span class="src">${dot(p.source.cat)}${esc(p.word)}</span> ${p.kin ? "related to" : inGame(p, e) ? "from" : "inspired by"} ${named(p)}${p.kin ? "" : traced(p)}`;      // Elevore stands in for Mageblood
    });
    // Words from the built-in lists have no game entry: show the pattern they filled instead.
    if (/^built-in /.test(r.pattern || "")) srcs.push(`The whole name is a ready-made ${kw(READY[r.pattern.slice(9)] || "phrase")}`);
    else if (r.pattern) srcs.push(`Pattern: ${kw(r.pattern.replace(/([A-Z])(?=\{)/g, "$1 ")).replace(/\{[^}]*\}/g, '<span class="slot">$&</span>')}`);
    renderRows(srcs);
  }

  function renderHistory() {
    const items = state.history.slice(1);
    el.historyWrap.hidden = items.length === 0;
    el.history.innerHTML = items.map((h, i) => nameRow(h, i, "history")).join("");
  }

  /* ---------- tabs ---------- */
  // "Any" carries a shuffle icon: it is no filter at all, not one more class
  const ANY = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h3.5c5 0 6 10 11 10H21M3 17h3.5c1.7 0 2.9-1.2 3.9-2.7M13.6 9.7c1-1.5 2.2-2.7 3.9-2.7H21M18 4l3 3-3 3M18 14l3 3-3 3"/></svg>Any';
  el.gameTabs.querySelector("[data-game=any]").innerHTML = ANY;
  function renderGameTabs() {
    for (const b of el.gameTabs.querySelectorAll("button")) b.setAttribute("aria-selected", String(b.dataset.game === state.game));
  }

  function renderClassTabs() {
    const list = classesForGame();
    if (state.cls !== "any" && !list.some(c => c.key === state.cls)) state.cls = "any";
    el.classTabs.innerHTML = [`<button role="tab" data-cls="any">${ANY}</button>`]
      .concat(list.map(c => `<button role="tab" data-cls="${c.key}" title="${esc(c.asc.map(a => a.replace(/@/g, "")).join(", "))}">${esc(c.name)}</button>`))
      .join("");
    for (const b of el.classTabs.querySelectorAll("button")) b.setAttribute("aria-selected", String(b.dataset.cls === state.cls));
    renderAscTabs();
  }

  // The chosen class's ascendancies. "Any" is the whole class.
  const ascName = a => a.replace(/[@+]/g, " ").trim().replace(/\s+/g, " ");
  // Its picture behind the name. With no ascendancy it is the class by itself; the Scion's ascendancies share one, without a portrait
  let artNow = null;
  function showArt(c) {
    const src = c ? "img/art/" + state.game + "-" + (!state.asc ? slug(c.name) : c.key === "scion" ? "scion-ascended" : slug(state.asc)) + ".webp" : null;
    if (src === artNow) return;
    artNow = src;
    const clear = () => { for (const old of el.art.children) { old.className = "out"; setTimeout(() => old.remove(), 380); } };
    if (!src) return clear();
    const i = new Image(); i.alt = "";
    i.onload = () => { if (artNow === src) { clear(); el.art.append(i); } };
    i.onerror = () => { if (artNow === src) clear(); };
    i.src = src;
  }
  function renderAscTabs() {
    const c = classesForGame().find(c => c.key === state.cls), list = c ? c.asc.map(ascName) : [];
    if (!list.includes(state.asc)) state.asc = null;
    showArt(c);
    el.ascRow.hidden = !list.length;
    el.ascTabs.innerHTML = `<button type="button" data-asc="" aria-pressed="${!state.asc}">${ANY}</button>` +
      list.map(a => `<button type="button" data-asc="${esc(a)}" aria-pressed="${a === state.asc}">${esc(a)}</button>`).join("");
  }
  el.ascTabs.addEventListener("click", e => {
    const b = e.target.closest("button[data-asc]");
    if (!b) return;
    if ((b.dataset.asc || null) === state.asc) return;
    state.asc = b.dataset.asc || null;
    renderAscTabs(); save(); roll();
    if (e.detail === 0) { const again = [...el.ascTabs.children].find(x => x.dataset.asc === b.dataset.asc); if (again) again.focus(); }
  });

  el.gameTabs.addEventListener("click", e => {
    const b = e.target.closest("button[data-game]");
    if (!b || b.dataset.game === state.game) return;
    state.game = b.dataset.game;
    renderGameTabs(); renderClassTabs(); renderPicks(); save(); roll();
    pickers.forEach(p => p.retry());
  });

  el.classTabs.addEventListener("click", e => {
    const b = e.target.closest("button[data-cls]");
    if (!b) return;
    state.cls = b.dataset.cls;
    renderClassTabs(); save(); roll();
  });

  function renderToneTabs() {
    for (const b of el.toneTabs.querySelectorAll("button")) b.setAttribute("aria-selected", String(b.dataset.tone === state.tone));
  }
  el.toneTabs.addEventListener("click", e => {
    const b = e.target.closest("button[data-tone]");
    if (!b || b.dataset.tone === state.tone) return;
    state.tone = b.dataset.tone;
    renderToneTabs(); save(); roll();
  });

  function renderSizeTabs() {
    for (const b of el.sizeTabs.querySelectorAll("button")) b.setAttribute("aria-selected", String(b.dataset.size === state.size));
  }
  el.sizeTabs.addEventListener("click", e => {
    const b = e.target.closest("button[data-size]");
    if (!b || b.dataset.size === state.size) return;
    state.size = b.dataset.size;
    renderSizeTabs(); save(); roll();
  });

  /* ---------- the two pick boxes: Must include and Never include ---------- */
  // key: where its picks live in state. A pick can only be in one of the two.
  function makePicker(key, other, box, list, chipsEl, clearEl) {
    const optId = i => key + "Opt" + i;
    function renderChips() {
      const shown = state[key].filter(entryFor), sorts = key === "chips" && shown.length > 1;      // the order of Must include is its priority
      chipsEl.classList.toggle("sortable", sorts);
      if (key === "chips") $("orderHint").hidden = !sorts;
      chipsEl.innerHTML = shown.map((k, i) => {
        const e = entryFor(k);
        const tip = catOf(e) + (e.desc && e.desc !== "Player term" ? ": " + e.desc : "");
        return `<span class="chip" data-key="${esc(k)}" style="--chip:${catColor(e.cat)}" title="${esc(tip)}">
          ${sorts ? `<button type="button" class="grip" aria-label="${esc(e.name)}, priority ${i + 1} of ${shown.length}. Use the arrow keys to move it">${i + 1}</button>` : ""}
          ${esc(e.name)} <span class="cat">${esc(catOf(e))}</span>${otherGameBadge(e)}
          <button type="button" data-remove="${esc(k)}" aria-label="Remove ${esc(e.name)}">×</button></span>`;
      }).join("");
      clearEl.hidden = state[key].length < 2;
    }

    function addChip(entry) {
      const k = keyOf(entry);
      if (!state[key].includes(k)) state[key].push(k);
      state[other] = state[other].filter(x => !sameName(x, k));
      if (key === "never") state.locks = state.locks.filter(l => !gen.holdsAny(l.w, neverList()));
      renderPicks(); save(); roll();
    }

    chipsEl.addEventListener("click", e => {
      const b = e.target.closest("button[data-remove]");
      if (!b) return;
      state[key] = state[key].filter(k => k !== b.dataset.remove);
      renderChips(); save(); roll();
    });
    if (key === "chips") sortable();
    clearEl.addEventListener("click", () => { state[key] = []; renderChips(); save(); roll(); });

    // Dragged into another order: with the mouse anywhere on a pick, with a finger by its number, or with the arrow keys
    function sortable() {
      const all = () => [...chipsEl.querySelectorAll(".chip")];
      const keep = order => {      // picks that are not shown yet stay at the end
        const next = order.concat(state[key].filter(k => !order.includes(k)));
        const changed = next.join("\n") !== state[key].join("\n");
        state[key] = next;
        renderChips();
        if (changed) { save(); roll(); }
      };
      let drag = null;
      const place = e => {      // under the pointer, wherever it now sits in the list
        drag.el.style.transform = "none";
        const at = drag.el.getBoundingClientRect();
        drag.el.style.transform = "translate(" + (e.clientX - drag.x - at.left) + "px," + (e.clientY - drag.y - at.top) + "px)";
      };
      const stop = () => {
        const d = drag;
        drag = null;
        removeEventListener("pointermove", move); removeEventListener("pointerup", drop); removeEventListener("pointercancel", cancel); removeEventListener("keydown", escape, true);
        return d;
      };
      function move(e) {
        if (e.pointerId !== drag.id) return;
        if (!drag.on) {
          if (Math.hypot(e.clientX - drag.fromX, e.clientY - drag.fromY) < 5) return;
          drag.on = true;
          drag.el.classList.add("dragging");
        }
        const list = all(), from = list.indexOf(drag.el);
        const over = list.findIndex(c => { if (c === drag.el) return false; const r = c.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
        if (over >= 0) {
          const r = list[over].getBoundingClientRect(), half = e.clientX > r.left + r.width / 2, sameRow = Math.abs(list[over].offsetTop - drag.el.offsetTop) < 4;
          if (over > from ? half || !sameRow : !half || !sameRow) list[over][over > from ? "after" : "before"](drag.el);
        }
        place(e);
        e.preventDefault();
      }
      function drop(e) {
        if (e.pointerId !== drag.id) return;
        const d = stop();
        if (d.on) keep(all().map(c => c.dataset.key));
      }
      function cancel() { stop(); renderChips(); }
      function escape(e) { if (e.key === "Escape") { e.preventDefault(); cancel(); } }
      chipsEl.addEventListener("pointerdown", e => {
        const el = e.target.closest(".chip"), grip = e.target.closest(".grip");
        if (drag || !el || e.button || !chipsEl.classList.contains("sortable") || e.target.closest("[data-remove]") || (e.pointerType !== "mouse" && !grip)) return;
        const r = el.getBoundingClientRect();
        drag = { el, id: e.pointerId, x: e.clientX - r.left, y: e.clientY - r.top, fromX: e.clientX, fromY: e.clientY, on: false };
        addEventListener("pointermove", move, { passive: false }); addEventListener("pointerup", drop); addEventListener("pointercancel", cancel); addEventListener("keydown", escape, true);
      });
      chipsEl.addEventListener("keydown", e => {
        const grip = e.target.closest(".grip"), step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key];
        if (!grip || !step) return;
        e.preventDefault();
        const order = all().map(c => c.dataset.key), i = order.indexOf(grip.closest(".chip").dataset.key), j = i + step;
        if (j < 0 || j >= order.length) return;
        [order[i], order[j]] = [order[j], order[i]];
        keep(order);
        const g = chipsEl.querySelectorAll(".grip")[j];
        if (g) g.focus();
      });
    }

    /* ---------- search ---------- */
    let results = [];
    let active = -1;

    function highlight(name, q) {
      const i = name.toLowerCase().indexOf(q.toLowerCase());
      if (i < 0 || !q) return esc(name);
      return esc(name.slice(0, i)) + "<mark>" + esc(name.slice(i, i + q.length)) + "</mark>" + esc(name.slice(i + q.length));
    }

    const lettersIn = s => s.replace(/[^A-Za-z]/g, "").length;
    function updateSuggestions() {
      const q = box.value.trim();
      results = gen.search(q, state.game, 12);
      const own = gen.ownWord(q);        // in sight without scrolling, or first when the rest only loosely match
      const same = results.find(e => e.name.toLowerCase() === q.toLowerCase());
      if (own && same && same.cat === "quote") results = [own, ...results.slice(0, 11)];      // a line that is only "Good" is no reason to hide the word
      else if (own && !same) {
        const near = results.some(e => [e.name, e.desc, ...(e.alias || [])].join(" ").toLowerCase().includes(q.toLowerCase()));
        results = near ? [...results.slice(0, 4), own, ...results.slice(4, 11)] : [own, ...results.slice(0, 11)];
      }
      active = results.length ? 0 : -1;
      if (!q) return closeSuggestions();
      list.innerHTML = results.length
        ? results.map((e, i) => {
            const added = state[key].includes(keyOf(e));
            const label = catOf(e) + (e.parentClass ? ` · ${e.parentClass}` : "");
            if (e.cat === "own") return `<li role="option" id="${optId(i)}" data-i="${i}" aria-selected="${i === active}" class="own${added ? " added" : ""}">
              <span class="opt-main"><span>${key === "never" ? "Avoid" : "Use"} “${esc(e.name)}”</span></span><span class="cat"><span class="dot" style="background:${catColor("own")}"></span>${esc(label)}</span></li>`;
            return `<li role="option" id="${optId(i)}" data-i="${i}" aria-selected="${i === active}" class="${added ? "added" : ""}">
              <span class="opt-main"><span>${highlight(e.name, q)}${otherGameBadge(e)}</span>
                ${e.desc && e.desc !== "Player term" ? `<span class="desc">${highlight(e.desc, q)}</span>` : ""}</span>
              <span class="cat"><span class="dot" style="width:7px;height:7px;border-radius:50%;background:${catColor(e.cat)}"></span>${esc(label)}</span></li>`;
          }).join("")
        : `<li class="empty">${gen.blocked(q) ? (key === "never" ? "Already kept out of every name" : "That can't be part of a name") : loading ? "Still loading the full list…" : lettersIn(q) > 23 ? "Your own word can have up to 23 letters" : `Nothing matches “${esc(q)}”`}</li>`;
      list.hidden = false;
      box.setAttribute("aria-expanded", "true");
    }

    function closeSuggestions() {
      if (!box.value.trim()) { results = []; active = -1; }       // Enter in an empty box must not pick what was there before
      list.hidden = true;
      box.setAttribute("aria-expanded", "false");
    }

    function setActive(i) {
      if (!results.length) return;
      active = (i + results.length) % results.length;
      for (const li of list.querySelectorAll("li[data-i]")) li.setAttribute("aria-selected", String(+li.dataset.i === active));
      const cur = $(optId(active));
      if (cur) cur.scrollIntoView({ block: "nearest" });
    }

    function choose(i) {
      const e = results[i];
      if (!e) return;
      addChip(e);
      box.value = "";
      closeSuggestions();
      box.focus();
    }

    box.addEventListener("input", updateSuggestions);
    box.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
      else if (e.key === "Enter") { e.preventDefault(); if (active >= 0) choose(active); }
      else if (e.key === "Escape") { box.value = ""; closeSuggestions(); }
      else if (e.key === "Backspace" && !box.value && state[key].length) {
        state[key].pop(); renderChips(); save(); roll();
      }
    });
    list.addEventListener("mousedown", e => {
      const li = e.target.closest("li[data-i]");
      if (li) { e.preventDefault(); choose(+li.dataset.i); }
    });
    box.addEventListener("blur", () => setTimeout(closeSuggestions, 100));
    box.addEventListener("focus", () => { if (box.value) updateSuggestions(); });
    return { renderChips, refresh: () => { if (box.value && !list.hidden) updateSuggestions(); }, retry: () => { if (box.value) updateSuggestions(); } };
  }
  const pickers = [makePicker("chips", "never", el.search, el.suggestions, el.chips, el.clearChips),
    makePicker("never", "chips", el.neverSearch, el.neverSuggestions, el.never, el.clearNever)];
  function renderPicks() { pickers.forEach(p => p.renderChips()); }

  /* ---------- buttons & keys ---------- */
  el.reroll.addEventListener("click", roll);
  el.vaal.addEventListener("click", vaalIt);
  el.copy.addEventListener("click", () => state.current && copyText(state.current.name));
  el.undo.addEventListener("click", undoVaal);
  el.save.addEventListener("click", toggleSave);
  el.share.addEventListener("click", shareLink);
  let sure = null, sureTimer;          // the trash icon that is asking "Clear all?"
  function askClear(b) {
    if (sure) sure.classList.remove("sure");
    clearTimeout(sureTimer);
    sure = b;
    if (b) { b.classList.add("sure"); sureTimer = setTimeout(() => askClear(null), 4000); }
    for (const t of document.querySelectorAll("[data-clear]")) t.setAttribute("aria-label", t === b ? "Click again to clear all" : t.title);
  }
  function changeRecent(change) { state.history = change(state.history); save(); renderHistory(); }
  window.addEventListener("hashchange", openLink);
  window.addEventListener("storage", e => { if (e.key === SAVED_KEY) { readSaved(); renderSaved(); renderActions(); } });
  document.addEventListener("click", e => {
    const clear = e.target.closest("[data-clear]");
    if (sure && sure !== clear) askClear(null);
    if (clear) {
      if (sure !== clear) return askClear(clear);        // the first click asks, the second clears
      askClear(null);
      if (clear.dataset.clear === "saved") changeSaved(() => []);
      else changeRecent(list => list.slice(0, 1));       // the first is the name on screen
      return;
    }
    const gone = e.target.closest("[data-gone]");
    if (gone) {
      const row = gone.closest("li"), at = [...row.parentNode.children].indexOf(row), box = row.parentNode;
      (gone.dataset.list === "saved" ? changeSaved : changeRecent)(list => list.filter(s => s.n !== gone.dataset.gone));
      const next = box.children[Math.min(at, box.children.length - 1)];
      if (e.detail === 0 && next) next.querySelector("[data-gone]").focus();       // from the keyboard: keep the place
      return;
    }
    const back = e.target.closest("[data-back]");
    if (back) return bringBack((back.dataset.list === "saved" ? savedNames : state.history).find(s => s.n === back.dataset.back));
    const b = e.target.closest("[data-copy]");
    if (b) copyText(b.dataset.copy);
  });
  document.addEventListener("keydown", e => {
    if (e.target.closest("input, textarea, button, a")) return;
    if (e.code === "Space") { e.preventDefault(); roll(); }
    if (e.code === "KeyV" && !e.ctrlKey && !e.metaKey) vaalIt();
    if (e.code === "KeyU" && !e.ctrlKey && !e.metaKey) undoVaal();
  });

  /* ---------- init ---------- */
  renderFilters();
  readSaved(); renderSaved();
  if (!openLink()) roll();

  // Nothing shows half filled: once the name and the fonts are in, the parts fade in one after the other. A name that needs the full list gets a moment more
  let shown = false;
  function reveal() {
    if (shown) return;
    shown = true;
    const page = document.documentElement;
    fitName();
    el.name.classList.remove("pop");      // it comes in with its card
    page.classList.replace("loading", "arrive");
    setTimeout(() => { page.classList.remove("arrive"); askOnce(); }, 500);      // the big list after that, so the fade stays smooth
  }
  const fontsIn = document.fonts ? Promise.all(["500 1em Spectral", "italic 400 1em Spectral", "400 1em Archivo", "400 1em 'JetBrains Mono'"].map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve();      // asked for by name: fonts.ready alone can be early
  if (!rollWhenLoaded) fontsIn.then(reveal);
  setTimeout(reveal, rollWhenLoaded ? 2500 : 1500);

  /* ---------- the full list ---------- */
  function useFullList(full) {
    loading = false;
    if (full) {
      const old = gen;
      gen = full; byKey = new Map(gen.entries.map(e => [keyOf(e), e]));
      // Entries are numbered anew: names and locks from before keep pointing at the right ones
      const moved = id => { const was = old.byId.get(id), now = was && entryFor(keyOf(was)); return now ? now.id : null; };
      const seen = new Set();
      const move = r => {
        if (!r || seen.has(r)) return;
        seen.add(r);
        for (const p of r.parts || []) if (p.source) { const id = moved(p.source.id); p.source = id == null ? null : { ...p.source, id }; }
        move(r.ref); move(r.last && r.last.from);
      };
      move(state.current); undoStack.forEach(move);
      state.locks = state.locks.map(l => ({ w: l.w, id: l.id == null ? l.id : moved(l.id) }));
      state.chips = state.chips.filter(entryFor);       // without the list, picks from it are kept for next time
      state.never = state.never.filter(entryFor);
      if (addPicks(pendingPicks).length) toast("Some picks in that link weren't found");
      if (pendingPicks.length && state.current && state.current.shared) state.current.setup = state.history[0].s = setupNow();
      if (pendingPicks.length) save();
      // A shared or saved name opened before the list was in: now every source can be found
      const cur = state.current, refs = cur && (cur.link ? linkRefs(cur.link, cur.name) : cur.refs);
      if (cur && (cur.shared || cur.back) && !cur.corrupted) { state.current = withRefs(cur, refs); state.history[0].r = refsOf(state.current); save(); renderName(); }
    }
    pendingPicks = [];
    renderPicks();
    if (rollWhenLoaded) roll(); else { needLines(); prepare(); }
    fontsIn.then(reveal);
    pickers.forEach(p => p.refresh());
  }
  function loadFullList() {
    const t = document.createElement("script"), s = document.createElement("script");
    t.src = "js/ties.js";      // read when a name first needs it: a name can do without
    document.body.append(t);
    s.src = "js/data.game.js";
    s.onload = () => window.NOE.createGeneratorAsync(window.NOE_DATA, CLASSES, window.NOE_GAME_DATA).then(useFullList, () => useFullList(null));
    s.onerror = () => { useFullList(null); toast("Couldn't load the full list. Reload to try again."); };
    document.body.append(s);
  }
  // After the first name is on screen, or at once when that name needs it
  let asked = false;
  const askOnce = () => { if (!asked) { asked = true; loadFullList(); } };
  if (rollWhenLoaded) askOnce();
})();
