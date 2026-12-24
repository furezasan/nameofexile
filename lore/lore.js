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

  /* ---------- the whole map ---------- */
  const spots = D.map.at.map(([i, x, y, weight], rank) => { const n = N[i], s = { n, x, y, rank, r: 1.6 + Math.sqrt(weight) * 0.55 }; n.spot = s; return s; });
  // who stands out: people first, an item only when there is room for everything
  const loud = spots.slice().sort((a, b) => (b.n.alive - a.n.alive) || a.rank - b.rank);
  const threads = D.links.map(([a, b, t]) => [N[a].spot, N[b].spot, t]).filter(l => l[0] && l[1]);
  const ink = (() => { const c = getComputedStyle(document.documentElement), v = k => c.getPropertyValue(k).trim(); return { text: v("--text"), gold: v("--gold"), bg: v("--panel-deep") }; })();
  const view = { x: 0, y: 0, k: 0 };
  let map = null, over = null, due = false;
  const on = s => !game || !s.n.game || s.n.game === game, px = s => (s.x - view.x) * view.k + map.w / 2, py = s => (s.y - view.y) * view.k + map.h / 2;
  function fitMap() {
    const X = spots.map(s => s.x), Y = spots.map(s => s.y), a = Math.min(...X), b = Math.max(...X), c = Math.min(...Y), d = Math.max(...Y);
    view.x = (a + b) / 2; view.y = (c + d) / 2; view.k = view.least = Math.min(map.w / (b - a + 90), map.h / (d - c + 70));
  }
  const draw = () => { if (!due) { due = true; requestAnimationFrame(() => { due = false; if (map && map.isConnected) paint(); }); } };
  function paint() {
    const g = map.g, W = map.w, H = map.h, k = view.k, near = over ? new Set(over.n.out.filter(inGame).map(o => o.to.spot).filter(Boolean)) : null, size = Math.min(2.2, Math.sqrt(k)) ;
    g.setTransform(map.dpr, 0, 0, map.dpr, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = "round";
    const line = (l, alpha, width, colour) => { g.globalAlpha = alpha; g.lineWidth = width; g.strokeStyle = colour; g.beginPath(); for (const [a, b] of l) { g.moveTo(px(a), py(a)); g.lineTo(px(b), py(b)); } g.stroke(); };
    const lit = threads.filter(([a, b]) => on(a) && on(b));
    line(lit.filter(l => l[2] !== 0), near ? 0.04 : 0.1, 0.7, ink.text);
    line(lit.filter(l => l[2] === 0), near ? 0.08 : 0.3, 0.9, ink.gold);
    if (near) for (const s of near) line([[over, s]], 0.9, 1.5, s.n.colour);
    for (const s of spots) {
      const x = px(s), y = py(s); if (x < -20 || y < -20 || x > W + 20 || y > H + 20) continue;
      g.globalAlpha = !on(s) ? 0.1 : near && s !== over && !near.has(s) ? 0.25 : 1; g.fillStyle = s.n.colour; g.beginPath(); g.arc(x, y, s.r * size + (s === over ? 2 : 0), 0, 6.3); g.fill();
    }
    // Names, the loudest first, never on top of one another
    const taken = [], put = (text, x, y, font, colour, alpha, px, back) => {
      g.font = font; const w = g.measureText(text).width; if (x + w > W - 8) x = back === undefined ? W - 8 - w : back - w;      // no room: on the other side of its dot
      const box = [x - 5, y - px * 0.7, x + w + 5, y + px * 0.7]; if (box[2] < 0 || box[1] < 0 || box[3] > H || taken.some(t => t[0] < box[2] && t[2] > box[0] && t[1] < box[3] && t[3] > box[1])) return false;
      taken.push(box); g.globalAlpha = alpha; g.lineJoin = "round"; g.lineWidth = 5; g.strokeStyle = ink.bg; g.strokeText(text, x, y); g.fillStyle = colour; g.fillText(text, x, y); return true;
    };
    g.textBaseline = "middle";
    const name = (s, px0, alpha, text = s.n.short) => put(text, px(s) + s.r * size + 6, py(s), `500 ${px0}px Spectral, Georgia, serif`, ink.text, alpha, px0, px(s) - s.r * size - 6);
    if (over) { name(over, 20, 1); [...near].sort((a, b) => a.rank - b.rank).slice(0, 40).forEach(s => name(s, 15, 1)); }
    const wide = view.k / view.least;
    if (wide < 3.2) for (const [text, x, y, r] of D.map.regions) { const px0 = Math.round(Math.max(15, Math.min(23, r * k * 0.17))); g.font = `italic 400 ${px0}px Spectral, Georgia, serif`; put(text, (x - view.x) * k + W / 2 - g.measureText(text).width / 2, (y - r - view.y) * k + H / 2 - 4, g.font, ink.gold, near ? 0.35 : 1, px0); }
    if (!over) { const said = new Set(); let room = Math.round((W < 700 ? 16 : 42) * wide * wide); for (const s of loud) { if (room <= 0) break; const x = px(s), y = py(s); if (x < 0 || y < 0 || x > W || y > H || !on(s) ) continue; const again = said.has(s.n.short); if (again && wide < 2) continue; said.add(s.n.short); name(s, s.rank < 40 ? 17 : 14, s.rank < 40 ? 1 : 0.85, again ? s.n.name : undefined); room--; } }
    g.globalAlpha = 1;
  }
  const zoomAt = (x, y, f) => { const k = Math.max(view.least * 0.8, Math.min(view.least * 14, view.k * f)); view.x += (x - map.w / 2) * (1 / view.k - 1 / k); view.y += (y - map.h / 2) * (1 / view.k - 1 / k); view.k = k; draw(); };
  const hit = (x, y, reach) => { let best = null, d = reach; for (const s of spots) if (on(s)) { const e = Math.hypot(px(s) - x, py(s) - y) - s.r; if (e < d) { d = e; best = s; } } return best; };
  function showMap() {
    const stage = $("stage"), people = loud.filter(on), fresh = !view.k;
    stage.innerHTML = `<canvas class="map" tabindex="0" role="img" aria-label="Map of ${spots.length} names. Drag to move, scroll to zoom, choose a dot to open it. The search box and the list beside it reach the same names."></canvas><div class="zoom"><button type="button" data-zoom="1.6" aria-label="Zoom in">+</button><button type="button" data-zoom="0.625" aria-label="Zoom out">−</button><button type="button" data-zoom="0">Fit</button></div>`;
    map = stage.firstElementChild; map.g = map.getContext("2d"); map.dpr = Math.min(2, devicePixelRatio || 1); map.w = stage.clientWidth; map.h = stage.clientHeight; map.width = map.w * map.dpr; map.height = map.h * map.dpr;
    over = null; if (fresh || map.w !== view.w || map.h !== view.h) { fitMap(); view.w = map.w; view.h = map.h; }
    hands(map); paint(); if (document.fonts) document.fonts.ready.then(draw);
    const pills = l => `<div class="names">${l.map(n => `<button type="button" data-go="${n.slug}">${esc(n.short)}</button>`).join("")}</div>`, once = l => { const had = new Set(); return l.filter(n => !had.has(n.short) && had.add(n.short)); };
    $("told").innerHTML = `<h1 class="big">The names of Wraeclast, and what ties them together</h1><p class="about">Pick a name to see its ties, or type two and trace the way between them.</p><h2 class="label">Start Here</h2>${pills(once(people.map(s => s.n)).slice(0, 14))}<h2 class="label">Classes</h2>${pills(N.filter(n => n.kind === "Class" && !D.links.some(l => l[2] === ASC && N[l[1]] === n) && ties(n).length))}<h2 class="label">Regions</h2><div class="names">${D.map.regions.map(([t], i) => `<button type="button" data-region="${i}">${esc(t)}</button>`).join("")}</div><p class="about">The regions are our own grouping: names tied to each other the most.</p>`;
    $("told").scrollTop = 0; document.title = "Lore Threads: Name of Exile";
  }
  function hands(m) {
    const down = new Map(); let moved = 0, gap = 0;
    m.addEventListener("pointerdown", e => { m.setPointerCapture(e.pointerId); down.set(e.pointerId, [e.offsetX, e.offsetY]); moved = down.size > 1 ? 99 : 0; gap = 0; });
    m.addEventListener("pointermove", e => {
      const was = down.get(e.pointerId);
      if (!was) { if (e.pointerType === "mouse") { const s = hit(e.offsetX, e.offsetY, 9); if (s !== over) { over = s; m.classList.toggle("over", !!s); draw(); } } return; }
      const dx = e.offsetX - was[0], dy = e.offsetY - was[1]; moved += Math.abs(dx) + Math.abs(dy); down.set(e.pointerId, [e.offsetX, e.offsetY]);
      if (down.size === 2) { const [p, q] = [...down.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (gap) zoomAt((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, d / gap); gap = d; }
      if (moved > 5) { over = null; m.classList.add("drag"); view.x -= dx / view.k / down.size; view.y -= dy / view.k / down.size; draw(); }
    });
    const up = e => { if (down.delete(e.pointerId) && e.type === "pointerup" && moved <= 5) { const s = hit(e.offsetX, e.offsetY, e.pointerType === "mouse" ? 9 : 22); if (s) go(s.n.slug); } if (!down.size) m.classList.remove("drag"); gap = 0; };
    m.addEventListener("pointerup", up); m.addEventListener("pointercancel", up);
    m.addEventListener("pointerleave", () => { if (over && !down.size) { over = null; draw(); } });
    m.addEventListener("wheel", e => { e.preventDefault(); zoomAt(e.offsetX, e.offsetY, Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0016))); }, { passive: false });
    m.addEventListener("keydown", e => { const by = { ArrowLeft: [-60, 0], ArrowRight: [60, 0], ArrowUp: [0, -60], ArrowDown: [0, 60] }[e.key]; if (by) { view.x += by[0] / view.k; view.y += by[1] / view.k; draw(); } else if (e.key === "+" || e.key === "=") zoomAt(m.w / 2, m.h / 2, 1.4); else if (e.key === "-") zoomAt(m.w / 2, m.h / 2, 1 / 1.4); else return; e.preventDefault(); });
  }
  $("stage").addEventListener("click", e => { const b = e.target.closest("[data-zoom]"); if (!b) return; if (+b.dataset.zoom) zoomAt(map.w / 2, map.h / 2, +b.dataset.zoom); else { fitMap(); draw(); } });
  $("told").addEventListener("click", e => { const b = e.target.closest("[data-region]"); if (!b) return; const [, x, y, r] = D.map.regions[b.dataset.region]; view.x = x; view.y = y; view.k = Math.min(map.w, map.h) / (r * 2 + 40); draw(); });

  /* ---------- where we are: the address says it, so Back works and links can be shared ---------- */
  function show() {
    $("stage").classList.toggle("whole", !me);
    if (!me) showMap(); else if (end) showWay(me, end); else showName(me);
    $("from").value = me ? me.short : ""; $("to").value = end ? end.short : "";
  }
  function open(place) {
    const [a, b] = place.split("/").map(s => slugs.get(s));
    me = a || null; end = a && b && b !== a ? b : null;
    if (me && !end) { trail = trail.filter(t => t !== me); trail.push(me); trail = trail.slice(-6); }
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
  for (const [id, pick] of [["from", n => go(n.slug)], ["to", n => go(me ? me.slug + "/" + n.slug : n.slug)]]) {
    const box = $(id), list = $(id + "List"); let hits = [], at = 0;
    const draw = () => {
      list.innerHTML = hits.map((n, i) => `<div role="option" id="${id}${i}" aria-selected="${i === at}" data-i="${i}"><i class="dot" style="--c:${n.colour}"></i>${esc(n.name)}<small>${esc(n.kind)}</small></div>`).join("");
      box.setAttribute("aria-expanded", !!hits.length); if (hits.length) box.setAttribute("aria-activedescendant", id + at); else box.removeAttribute("aria-activedescendant");
    };
    const close = () => { hits = []; draw(); };
    const take = n => { close(); if (n) pick(n); };
    box.addEventListener("focus", () => box.select());
    box.addEventListener("input", () => { hits = find(box.value); at = 0; draw(); });
    box.addEventListener("blur", () => { close(); box.value = id === "from" ? (me ? me.short : "") : end ? end.short : ""; });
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
    if (b.dataset.go !== undefined) go(b.dataset.go);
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
