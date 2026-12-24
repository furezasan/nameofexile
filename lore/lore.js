// The lore page: one name and all it is joined to, or the way from one name to another. The data is lore/data.js, made by tools/build-lore.mjs
(() => {
  "use strict";
  const D = window.NOE_LORE_MAP, $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => "&#" + c.charCodeAt(0) + ";");
  const PEOPLE = 0, FLAVOUR = 1, VOICE = 2, DROP = 3, CARD = 4, KEY = 5, ASC = 6, OURS = 7, FORM = 8;
  const GROUPS = [[FORM, "Also Named"], [PEOPLE, "Kin, Friends And Foes"], [FLAVOUR, "In Flavour Text"], [VOICE, "In Their Own Words"], [DROP, "Drops"], [CARD, "Divination Cards"], [KEY, "Keys"], [ASC, "Ascendancies"], [OURS, "Shared Story"]];
  const COST = [1, 1.3, 2, 1.5, 1.5, 1.8, 1.6, 4, 0.5];      // how far a step takes you: ties between people read best

  const slugs = new Map(), many = D.nodes.map(() => 0); for (const l of D.links) { many[l[0]]++; many[l[1]]++; }
  const N = D.nodes.map(([name, cat, game, pick]) => {
    const [short, ...rest] = name.split(", "), [kind, colour, alive, key] = D.cats[cat];
    const n = { name, short, title: rest.join(", "), kind, colour, alive: !!alive, game, out: [] };
    // "The Witch slew ...", but Kaom is just Kaom
    n.said = kind === "Class" || kind === "Ascendancy" ? "the " + short : /^(Maraketh|Azmeri|Faridun|Immortal|Citizen|Order|Druids|Knights|Black Scythe|Brotherhood)/.test(short) && kind === "People" ? "the " + short : short;
    n.pick = pick === undefined ? key + ":" + name.toLowerCase().replace(/['’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") : pick;      // as the generator's links write it
    return n;
  });
  // The address: the short name, for the one with the most ties if several share it
  for (const [n] of N.map((n, i) => [n, many[i]]).sort((a, b) => b[1] - a[1])) {
    const { short, name, kind } = n;
    let s = short.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (slugs.has(s)) { const full = name.toLowerCase().replace(/'/g, "").replace(/[^a-z0-9]+/g, "-"); s = slugs.has(full) ? full + "-" + kind.toLowerCase().replace(/\W+/g, "-") : full; }
    slugs.set(s, n); n.slug = s;
  }
  // Each end keeps the tie in its own words: does = what this one does to the other, done = what the other does to this one
  for (const [a, b, type, ab, ba, game, l] of D.links) {
    const line = l < 0 ? null : D.lines[l];
    N[a].out.push({ to: N[b], type, does: ab, done: ba, game, line });
    N[b].out.push({ to: N[a], type, does: ba, done: ab, game, line });
  }

  let game = 0, me = null, end = null, trail = [];
  const rank = o => (o.type === FORM ? -1 : o.type), label = o => (o.type === FORM ? o.to.name : o.to.short);
  const inGame = o => !game || !o.game || o.game === game;
  const ties = n => n.out.filter(inGame).sort((a, b) => rank(a) - rank(b));
  const caption = (o, n) => o.done.replace(/^(is|was) (?=.)/, "") + " " + n.said;      // beside Akoya, on Kaom's page: "slain by Kaom"
  const quote = o => (o.line ? `<blockquote>${esc(o.line[0])}<cite>${esc(o.line[1])}</cite></blockquote>` : "");
  const cap = s => s[0].toUpperCase() + s.slice(1);

  /* ---------- one name ---------- */
  function showName(n) {
    const all = ties(n), once = [...new Map(all.slice().reverse().map(o => [o.to, o])).values()].reverse();      // the picture has each name once, by its best tie
    const stage = $("stage"), W = stage.clientWidth, H = stage.clientHeight, fit = Math.max(3, Math.min(10, Math.floor((H - 130) / 56)));
    const side = (list, s) => {
      const l = pickFew(list, fit), gap = Math.min(76, (H - 150) / Math.max(1, l.length));
      return l.map((o, i) => { const y = H / 2 + (i - (l.length - 1) / 2) * gap, v = (y - H / 2) / (H * 0.62); return { o, s, y, x: W / 2 + s * (Math.sqrt(1 - v * v) * W * 0.25 + 24) }; });
    };
    const left = once.filter(o => !o.to.alive), right = once.filter(o => o.to.alive), P = [...side(left, -1), ...side(right, 1)], more = (l, s) => (l.length > fit ? `, ${fit} of ${l.length}` : "");
    stage.innerHTML =
      `<svg aria-hidden="true">${P.map((p, i) => `<path data-p="${i}" class="${p.o.type === OURS ? "ours" : ""}" style="--c:${p.o.to.colour}" d="M${W / 2 + p.s * 80} ${H / 2} C${W / 2 + p.s * 175} ${H / 2} ${p.x - p.s * 105} ${p.y} ${p.x} ${p.y}"/>`).join("")}</svg>` +
      (left.length ? `<span class="label side" style="left:26px">Items and places${more(left)}</span>` : "") + (right.length ? `<span class="label side" style="right:26px">People and classes${more(right)}</span>` : "") +
      P.map((p, i) => `<button type="button" class="near ${p.s < 0 ? "left" : ""} ${p.o.type === OURS ? "ours" : ""}" data-go="${p.o.to.slug}" data-p="${i}" style="--c:${p.o.to.colour};top:${p.y}px;${p.s < 0 ? `right:${W - p.x + 17}px;max-width:${p.x - 37}px` : `left:${p.x + 17}px;max-width:${W - p.x - 37}px`};animation-delay:${i * 18}ms"><b>${esc(label(p.o))}</b><small>${esc(caption(p.o, n))}</small></button>`).join("") +
      `<div class="me" style="--c:${n.colour}"><span class="label">${esc(n.kind)}</span><h1>${esc(n.short)}</h1>${n.title ? `<p>${esc(n.title)}</p>` : ""}</div>` +
      (trail.length > 1 ? `<nav class="trail" aria-label="Names you came by">${trail.map(t => (t === n ? `<span aria-current="page">${esc(t.short)}</span>` : `<button type="button" data-go="${t.slug}">${esc(t.short)}</button>`)).join("<span aria-hidden=\"true\">›</span>")}</nav>` : "");
    $("told").innerHTML = tools(n) + (all.length ? "" : `<p class="about">Nothing in this game. Try Both.</p>`) +
      GROUPS.map(([t, title]) => { const l = all.filter(o => o.type === t); return l.length ? `<h2 class="label">${title}</h2>${t === OURS ? '<p class="about">Our own grouping, not a line from the game.</p>' : ""}<ul>${l.map(o => `<li data-to="${o.to.slug}"><button type="button" data-go="${o.to.slug}"><b>${esc(label(o))}</b> <span>${esc(caption(o, n))}</span></button>${quote(o)}</li>`).join("")}</ul>` : ""; }).join("");
    $("told").scrollTop = 0;
    document.title = n.short + ": Lore Threads";
  }
  // Too many for the picture: some of every sort, the closest first
  function pickFew(list, fit) {
    if (list.length <= fit) return list;
    const by = GROUPS.map(([t]) => list.filter(o => o.type === t)), out = [];
    for (let i = 0; out.length < fit; i++) for (const g of by) if (g[i] && out.length < fit) out.push(g[i]);
    return list.filter(o => out.includes(o));
  }
  const tools = n => `<div class="does"><button type="button" data-share>Copy Link</button>${!n.pick ? "" : `<a href="../#?with=${n.pick}${n.game === 2 ? "&game=2" : ""}">Make A Name</a>`}</div><p class="about">${["In both games", "Path of Exile", "Path of Exile 2"][n.game]}</p>`;

  /* ---------- from one name to another ---------- */
  function way(a, b) {
    const far = new Map([[a, 0]]), from = new Map(), open = new Set([a]);
    while (open.size) {
      let x = null; for (const n of open) if (!x || far.get(n) < far.get(x)) x = n;
      open.delete(x); if (x === b) break;
      for (const o of x.out) if (inGame(o)) {
        const d = far.get(x) + COST[o.type] + (o.to.kind === "Class" && o.to !== b ? 2.5 : 0);      // a class knows everyone: a dull way round
        if (d < (far.has(o.to) ? far.get(o.to) : Infinity)) { far.set(o.to, d); from.set(o.to, [x, o]); open.add(o.to); }
      }
    }
    if (!from.has(b)) return null;
    const steps = []; for (let y = b; y !== a;) { const [x, o] = from.get(y); steps.unshift([x, o]); y = x; }
    return steps;
  }
  function showWay(a, b) {
    const steps = way(a, b), n = steps && steps.length;
    $("stage").innerHTML = steps
      ? `<div class="thread"><button type="button" data-go="${a.slug}">${esc(a.short)}</button>${steps.map(([, o], i) => `<div class="step ${o.type === OURS ? "ours" : ""}" style="animation-delay:${i * 180 + 80}ms"><p>${esc(o.does)}</p>${quote(o)}</div><button type="button" data-go="${o.to.slug}" style="animation-delay:${i * 180 + 160}ms">${esc(label(o))}</button>`).join("")}</div>`
      : `<div class="thread"><div class="none"><h1>No thread joins these two</h1><p>${game ? "Not in this game alone. Try Both." : "Nothing in the game's lines ties them together yet."}</p></div></div>`;
    $("told").innerHTML = `<div class="does"><button type="button" data-share>Copy Link</button></div><p class="about">${steps ? `${n} step${n === 1 ? "" : "s"} from ${esc(a.short)} to ${esc(b.short)}` : ""}</p><h2 class="label">Try Another</h2><ul>${TRY.filter(([x, y]) => slugs.has(x) && slugs.has(y)).map(([x, y]) => `<li><button type="button" data-go="${x}/${y}"><b>${esc(slugs.get(x).short)}</b> <span>to</span> <b>${esc(slugs.get(y).short)}</b></button></li>`).join("")}</ul>`;
    document.title = `${a.short} to ${b.short}: Lore Threads`;
  }
  const TRY = [["kitava", "headhunter"], ["zana", "faustus"], ["lilly-roth", "daresso"], ["kaom", "izaro"], ["shakari", "innocence"], ["sirus", "piety"], ["merveil", "atziri"]];

  /* ---------- where we are: the address says it, so Back works and links can be shared ---------- */
  function show() {
    if (end) showWay(me, end); else showName(me);
    $("from").value = me.short; $("to").value = end ? end.short : "";
  }
  function open(place) {
    const [a, b] = place.split("/").map(s => slugs.get(s));
    me = a || slugs.get("kitava"); end = a && b && b !== a ? b : null;
    if (!end) { trail = trail.filter(t => t !== me); trail.push(me); trail = trail.slice(-6); }
    show();
  }
  const go = place => { if (location.hash.slice(1) === place) open(place); else location.hash = place; };
  addEventListener("hashchange", () => open(location.hash.slice(1)));

  /* ---------- search ---------- */
  function find(q) {
    q = q.toLowerCase().trim(); if (!q) return [];
    return N.map(n => { const t = n.name.toLowerCase(), i = t.indexOf(q); return [n, i < 0 ? 0 : (n.short.toLowerCase() === q ? 40 : i === 0 ? 16 : /\W/.test(t[i - 1]) ? 9 : 2) + Math.min(15, n.out.length / 2) + (n.alive ? 2 : 0)]; })
      .filter(x => x[1]).sort((x, y) => y[1] - x[1]).slice(0, 7).map(x => x[0]);
  }
  for (const [id, pick] of [["from", n => go(n.slug)], ["to", n => go(me.slug + "/" + n.slug)]]) {
    const box = $(id), list = $(id + "List"); let hits = [], at = 0;
    const draw = () => {
      list.innerHTML = hits.map((n, i) => `<div role="option" id="${id}${i}" aria-selected="${i === at}" data-i="${i}"><i class="dot" style="--c:${n.colour}"></i>${esc(n.name)}<small>${esc(n.kind)}</small></div>`).join("");
      box.setAttribute("aria-expanded", !!hits.length); if (hits.length) box.setAttribute("aria-activedescendant", id + at); else box.removeAttribute("aria-activedescendant");
    };
    const close = () => { hits = []; draw(); };
    const take = n => { close(); if (n) pick(n); };
    box.addEventListener("focus", () => box.select());
    box.addEventListener("input", () => { hits = find(box.value); at = 0; draw(); });
    box.addEventListener("blur", () => { close(); box.value = id === "from" ? me.short : end ? end.short : ""; });
    box.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") { if (hits.length) { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length; draw(); } }
      else if (e.key === "Enter") { e.preventDefault(); take(hits[at]); }
      else if (e.key === "Escape") close();
    });
    list.addEventListener("pointerdown", e => { e.preventDefault(); });      // the box keeps the cursor until the choice is made
    list.addEventListener("click", e => { const d = e.target.closest("[data-i]"); if (d) take(hits[d.dataset.i]); });
  }
  $("ask").addEventListener("submit", e => e.preventDefault());

  /* ---------- buttons ---------- */
  let toastTimer;
  const toast = text => { const t = $("toast"); t.textContent = text; t.classList.add("show"); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 1400); };
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-go], [data-share], [data-game]"); if (!b) return;
    if (b.dataset.go) go(b.dataset.go);
    else if (b.dataset.game) { game = +b.dataset.game; for (const x of $("games").children) x.setAttribute("aria-pressed", x === b); show(); }
    else {
      const url = location.origin + location.pathname + "#" + me.slug + (end ? "/" + end.slug : "");
      if (navigator.share && matchMedia("(hover: none)").matches) navigator.share({ title: document.title, url }).catch(() => {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(() => toast("Link copied"), () => toast("Could not copy"));
      else toast("Could not copy");
    }
  });
  $("luck").addEventListener("click", () => { const l = N.filter(n => n.alive && n !== me && ties(n).length > 3); go(l[Math.floor(Math.random() * l.length)].slug); });
  // Pointing at a name lights its line and its row
  const light = e => {
    const b = e.target.closest ? e.target.closest(".near") : null, stage = $("stage");
    stage.querySelectorAll("path.on").forEach(p => p.classList.remove("on")); $("told").querySelectorAll("li.on").forEach(l => l.classList.remove("on"));
    if (!b) return;
    stage.querySelector(`path[data-p="${b.dataset.p}"]`).classList.add("on");
    const rows = [...$("told").querySelectorAll("li")].filter(l => l.dataset.to === b.dataset.go), t = $("told"); rows.forEach(l => l.classList.add("on"));
    if (rows[0]) { const r = rows[0].getBoundingClientRect(), v = t.getBoundingClientRect(); if (r.top < v.top || r.bottom > v.bottom) t.scrollTop += r.top - v.top - 60; }
  };
  $("stage").addEventListener("pointerover", light); $("stage").addEventListener("focusin", light);
  let wide = innerWidth; addEventListener("resize", () => { if (innerWidth !== wide || !end) { wide = innerWidth; if (!end) show(); } });

  open(location.hash.slice(1));
  window.NOE_LORE_PAGE = { names: N, way, open };      // for trying it out
})();
