// Where each name goes on the lore page's map. Names that are tied together form a region; tied regions lie near each other.
// Used by tools/build-lore.mjs. The same data always gives the same map.
const PULL = { 0: 3, 1: 1, 3: 1, 5: 1, 8: 6 };      // ties between people shape the map; classes speak of everyone, so they stay off it
// What a region is called, by a name in it. Ours, like the regions themselves
const REGIONS = { "The Shaper": "The Atlas", Kaom: "The Karui", Doryani: "The Vaal", Chitus: "The Eternal Empire", Dominus: "The Templars", Malachai: "Malachai's Circle", Sin: "Sin And The Maraketh", Kulemak: "Lords Of Undeath", Einhar: "The First Ones", Lycia: "The Sanctum", Merveil: "The Coast", Jamanra: "The Faridun", Dannig: "Rogues And Settlers", "It That Was Esh": "The Breach", Solaris: "Sun And Moon", Velka: "The Sovereign", "The Maven": "The Maven" };
const SMALLEST = 4;

export function layOut(nodes, links, isClass) {
  let seed = 11; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const adj = nodes.map(() => new Map()), tie = (a, b, w) => adj[a].set(b, (adj[a].get(b) || 0) + w);
  for (const [a, b, t] of links) if (PULL[t] && !isClass(a) && !isClass(b)) { tie(a, b, PULL[t]); tie(b, a, PULL[t]); }
  const all = nodes.map((_, i) => i).filter(i => adj[i].size), deg = adj.map(m => [...m.values()].reduce((s, x) => s + x, 0)), total = deg.reduce((a, b) => a + b, 0);

  /* regions: each name joins the neighbours it is tied to more than chance would have it, then the groups do the same (Louvain) */
  let A = new Map(all.map(i => [i, adj[i]])), size = new Map(all.map(i => [i, deg[i]])); const of = new Map(all.map(i => [i, i]));
  for (let round = 0; round < 6; round++) {
    const c = new Map([...A.keys()].map(n => [n, n])), sum = new Map(size);
    for (let moved = 1, r = 0; moved && r < 30; r++) {
      moved = 0;
      for (const [n, near] of A) {
        const own = c.get(n), k = size.get(n), to = new Map(); for (const [m, w] of near) if (m !== n) to.set(c.get(m), (to.get(c.get(m)) || 0) + w);
        sum.set(own, sum.get(own) - k);
        let best = own, gain = (to.get(own) || 0) - sum.get(own) * k / total;
        for (const [x, w] of to) { const g = w - sum.get(x) * k / total; if (g > gain + 1e-9) { gain = g; best = x; } }
        sum.set(best, sum.get(best) + k); if (best !== own) { c.set(n, best); moved++; }
      }
    }
    for (const [i, x] of of) of.set(i, c.get(x));
    const B = new Map(), s = new Map();
    for (const [n, near] of A) { const g = c.get(n); if (!B.has(g)) { B.set(g, new Map()); s.set(g, 0); } s.set(g, s.get(g) + size.get(n)); for (const [m, w] of near) B.get(g).set(c.get(m), (B.get(g).get(c.get(m)) || 0) + w); }
    if (B.size === A.size) break;
    A = B; size = s;
  }
  const groups = new Map(); for (const [i, c] of of) { if (!groups.has(c)) groups.set(c, { in: [] }); groups.get(c).in.push(i); }
  const G = [...groups.values()].filter(g => g.in.length >= SMALLEST).sort((a, b) => b.in.length - a.in.length), home = new Map(); G.forEach(g => g.in.forEach(i => home.set(i, g)));

  /* the names in each region: the most tied in the middle, what is tied to them around them */
  for (const g of G) {
    const l = g.in.slice().sort((a, b) => deg[b] - deg[a]).map((i, k) => { const a = k * 2.4, d = 13 * Math.sqrt(k); return { i, x: Math.cos(a) * d, y: Math.sin(a) * d }; }), by = new Map(l.map(n => [n.i, n]));
    for (let step = 0; step < 500; step++) {
      const heat = 1 - step / 500;
      for (const n of l) { n.fx = -n.x * 0.02; n.fy = -n.y * 0.02; for (const [j, w] of adj[n.i]) { const m = by.get(j); if (m) { const dx = m.x - n.x, dy = m.y - n.y, d = Math.hypot(dx, dy) || 0.1, t = (d - 26) * 0.03 * Math.min(w, 3); n.fx += dx / d * t; n.fy += dy / d * t; } } }
      for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x || rnd() - 0.5, dy = b.y - a.y || rnd() - 0.5, d2 = dx * dx + dy * dy + 1, t = 60 / d2 + (d2 < 150 ? (12.3 - Math.sqrt(d2)) * 0.12 : 0), d = Math.sqrt(d2); a.fx -= dx / d * t; a.fy -= dy / d * t; b.fx += dx / d * t; b.fy += dy / d * t; }
      for (const n of l) { const f = Math.hypot(n.fx, n.fy) || 1, m = Math.min(f, 8 * heat + 0.3) / f; n.x += n.fx * m; n.y += n.fy * m; }
    }
    const mx = l.reduce((s, n) => s + n.x, 0) / l.length, my = l.reduce((s, n) => s + n.y, 0) / l.length;
    for (const n of l) { n.x -= mx; n.y -= my; }
    g.names = l; g.r = Math.max(...l.map(n => Math.hypot(n.x, n.y))) + 9;
  }
  /* the regions find their places */
  G.forEach((g, i) => { const a = i * 2.4, d = 95 * Math.sqrt(i); g.x = Math.cos(a) * d * 1.3; g.y = Math.sin(a) * d * 0.8; g.pull = new Map(); });
  for (const g of G) for (const i of g.in) for (const [j, w] of adj[i]) { const h = home.get(j); if (h && h !== g) g.pull.set(h, (g.pull.get(h) || 0) + w); }
  for (let step = 0; step < 1600; step++) {
    const heat = 1 - step / 1600;
    for (const g of G) { g.fx = -g.x * 0.010; g.fy = -g.y * 0.024; }      // wider than high, like the screen
    for (let i = 0; i < G.length; i++) for (let j = i + 1; j < G.length; j++) {
      const a = G[i], b = G[j], dx = b.x - a.x || 0.1, dy = b.y - a.y || 0.1, d = Math.hypot(dx, dy), want = a.r + b.r + 16, p = a.pull.get(b) || 0, t = d < want ? (want - d) * 0.4 : -Math.min(p, 8) * (d - want) * 0.004;
      a.fx -= dx / d * t; a.fy -= dy / d * t; b.fx += dx / d * t; b.fy += dy / d * t;
    }
    for (const g of G) { const f = Math.hypot(g.fx, g.fy) || 1, m = Math.min(f, 30 * heat + 0.6) / f; g.x += g.fx * m; g.y += g.fy * m; }
  }
  const at = new Map(); for (const g of G) for (const n of g.names) at.set(n.i, [Math.round(g.x + n.x), Math.round(g.y + n.y)]);
  const short = i => nodes[i][0].split(", ")[0], regions = [];
  for (const [w, label] of Object.entries(REGIONS)) {
    const i = [...home.keys()].filter(i => short(i) === w).sort((a, b) => deg[b] - deg[a])[0], g = i !== undefined && home.get(i);
    if (!g) throw new Error("No region with " + w); if (g.label) throw new Error("Two labels for the region of " + w + ": " + g.label);
    g.label = label; regions.push([label, Math.round(g.x), Math.round(g.y), Math.round(g.r)]);
  }
  return { at: [...at].map(([i, [x, y]]) => [i, x, y, deg[i]]).sort((a, b) => b[3] - a[3]), regions };
}
