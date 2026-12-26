// Where each name goes on the name graph's map. Names that are tied together form a region; tied regions lie near each other.
// Used by tools/build-graph.mjs. The same data always gives the same map.
const PULL = { 0: 3, 1: 1, 3: 1, 5: 1, 8: 6, 9: 0.3 };      // ties between people shape the map; classes speak of everyone, so they stay off it
// What a region is called, by a name in it. Ours, like the regions themselves
const REGIONS = { "The Shaper": "The Atlas", Kaom: "The Karui", Doryani: "The Vaal", Chitus: "The Eternal Empire", Dominus: "The Templars", Malachai: "Malachai's Circle", Sin: "Sin And The Beast", Kulemak: "Lords Of Undeath", Einhar: "The First Ones", Lycia: "The Sanctum", Merveil: "The Coast", Varashta: "The Maraketh", Oriana: "The Twilight Order", Dannig: "The Kalguur", Xesht: "The Breach", Solaris: "Sun And Moon", Velka: "The Sovereign", Catarina: "The Syndicate", Maligaro: "The Chamber Of Sins", Rigwald: "The Wolven King", "Altered Synthete": "Synthesis", "The Coven Queen": "The Covenites" };
const SMALLEST = 4;
// How big the graph is taken to be when regions form. Measured by its real size, every tie added anywhere would loosen all the regions, until two that have nothing to do with it become one
const SCALE = 4900;      // anything from 4600 to 5100 gives the same regions

import { untangleAll, tangle } from "./graph-untangle.mjs";
globalThis.window ??= {}; await import("../graph/settle.js");
const { step, radius } = window.NOE_SETTLE;

// links: the ties that make the regions. lines: all that are drawn
export async function layOut(nodes, links, isClass, stories, leagueOf, lines) {
  const adj = nodes.map(() => new Map()), tie = (a, b, w) => adj[a].set(b, (adj[a].get(b) || 0) + w);
  for (const [a, b, t] of links) if (PULL[t] && !isClass(a) && !isClass(b)) { tie(a, b, PULL[t]); tie(b, a, PULL[t]); }
  const all = nodes.map((_, i) => i).filter(i => adj[i].size), deg = adj.map(m => [...m.values()].reduce((s, x) => s + x, 0)), total = SCALE;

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
  // A handful of names is no region, unless there is a story between them. Those of one league keep together
  const told = new Set([...links.filter(l => l[2] === 0), ...stories].flatMap(l => [l[0], l[1]])), few = new Map();
  for (const [c, g] of [...groups]) if (g.in.length < SMALLEST) { groups.delete(c); if (!g.in.some(i => told.has(i))) continue; const at = g.in.map(i => leagueOf.get(i)).find(x => x !== undefined) ?? "none " + c; if (few.has(at)) few.get(at).in.push(...g.in); else few.set(at, g); }
  const G = [...groups.values()].sort((a, b) => b.in.length - a.in.length), main = G.length, home = new Map(); G.push(...few.values()); G.forEach(g => g.in.forEach(i => home.set(i, g)));

  /* the names in each region: they start in a spiral, the most tied in the middle, and settle by the page's own rules */
  for (const g of G) {
    const inside = new Set(g.in), many = i => [...adj[i].keys()].filter(j => inside.has(j)).length;
    const dots = g.in.slice().sort((a, b) => deg[b] - deg[a]).map((i, k) => ({ i, x: Math.cos(k * 2.4) * 13 * Math.sqrt(k), y: Math.sin(k * 2.4) * 13 * Math.sqrt(k), vx: 0, vy: 0, r: radius(deg[i]), ties: many(i) })), by = new Map(dots.map(d => [d.i, d]));
    const region = { x: 0, y: 0, dots, ties: [] }; for (const d of dots) for (const [j, w] of adj[d.i]) if (inside.has(j) && j > d.i) region.ties.push([d, by.get(j), w]);
    for (let heat = 1; heat > 0.004; heat *= 0.988) step(region, heat);
    const mx = dots.reduce((s, n) => s + n.x, 0) / dots.length, my = dots.reduce((s, n) => s + n.y, 0) / dots.length;
    for (const n of dots) { n.x -= mx; n.y -= my; }
    g.mid = [-mx, -my]; g.names = dots; g.r = Math.max(...dots.map(n => Math.hypot(n.x, n.y))) + 9;
  }
  // then the lines come apart. The ties that pull are those the page has (graph.js), so a dot let go of there comes back to where it was
  const LIVE = { 0: 3, 1: 1, 3: 1, 5: 1, 8: 6, 9: 0.3 }, inner = G.map(g => {
    const nth = new Map(g.names.map((d, k) => [d.i, k])), ties = new Map(), drawn = new Map();
    for (const [a, b, t] of lines) { const p = nth.get(a), q = nth.get(b); if (p === undefined || q === undefined || p === q) continue; const k = Math.min(p, q) + " " + Math.max(p, q); if (!drawn.has(k)) drawn.set(k, [p, q]); if (LIVE[t]) { if (!ties.has(k)) ties.set(k, [p, q, 0]); ties.get(k)[2] += LIVE[t]; } }
    const many = g.names.map(() => 0); for (const [p, q] of ties.values()) { many[p]++; many[q]++; }
    return { dots: g.names.map((d, k) => [d.x, d.y, d.r, many[k]]), ties: [...ties.values()], lines: [...drawn.values()] };
  }), count = () => G.reduce((s, g, i) => s + tangle(g.names, inner[i].lines.map(([p, q]) => [g.names[p], g.names[q]])).cross, 0), before = count();
  (await untangleAll(inner)).forEach((l, i) => { const g = G[i]; g.names.forEach((d, k) => { [d.x, d.y] = l[k]; }); g.mid = [0, 0]; g.r = Math.max(...g.names.map(n => Math.hypot(n.x, n.y))) + 9; });
  console.log({ linesThatCross: before, untangled: count() });
  /* the regions find their places */
  G.forEach((g, i) => { if (i >= main) return; const a = i * 2.4, d = 95 * Math.sqrt(i); g.x = Math.cos(a) * d * 1.3; g.y = Math.sin(a) * d * 0.8; g.pull = new Map(); });
  for (const g of G.slice(0, main)) for (const i of g.in) for (const [j, w] of adj[i]) { const h = home.get(j); if (h && h !== g) g.pull.set(h, (g.pull.get(h) || 0) + w); }
  const R = G.slice(0, main);
  for (let step = 0; step < 1600; step++) {
    const heat = 1 - step / 1600;
    for (const g of R) { g.fx = -g.x * 0.010; g.fy = -g.y * 0.024; }      // wider than high, like the screen
    for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) {
      const a = R[i], b = R[j], dx = b.x - a.x || 0.1, dy = b.y - a.y || 0.1, d = Math.hypot(dx, dy), want = a.r + b.r + 16, p = a.pull.get(b) || 0, t = d < want ? (want - d) * 0.4 : -Math.min(p, 8) * (d - want) * 0.004;
      a.fx -= dx / d * t; a.fy -= dy / d * t; b.fx += dx / d * t; b.fy += dy / d * t;
    }
    for (const g of R) { const f = Math.hypot(g.fx, g.fy) || 1, m = Math.min(f, 30 * heat + 0.6) / f; g.x += g.fx * m; g.y += g.fy * m; }
  }
  // The few with only a story of their own take a free spot, so they move nothing: beside the region the story leads to, or nearest the middle
  G.slice(main).forEach((g, i) => { const by = stories.flatMap(([a, b]) => (g.in.includes(b) ? [home.get(a)] : g.in.includes(a) ? [home.get(b)] : [])).find(h => h && G.indexOf(h) < main) || { x: 0, y: 0 }; for (let d = 0; ; d += 6) for (let a = 0; a < 48; a++) { const x = by.x + Math.cos(a / 48 * 2 * Math.PI) * d * 1.3, y = by.y + Math.sin(a / 48 * 2 * Math.PI) * d * 0.8; if (G.slice(0, main + i).every(o => Math.hypot(o.x - x, o.y - y) >= o.r + g.r + 10)) { g.x = x; g.y = y; return; } } });
  const at = new Map(); for (const g of G) for (const n of g.names) at.set(n.i, [Math.round(g.x + n.x), Math.round(g.y + n.y), G.indexOf(g)]);
  const short = i => nodes[i][0].split(", ")[0];
  for (const [w, label] of Object.entries(REGIONS)) {
    const i = [...home.keys()].filter(i => short(i) === w).sort((a, b) => deg[b] - deg[a])[0], g = i !== undefined && home.get(i);
    if (!g) throw new Error("No region with " + w); if (g.label) throw new Error("Two labels for the region of " + w + ": " + g.label);
    g.label = label;
  }
  // at: name, place, weight, region. regions: the point its dots gather round, and its label if it has one
  return { at: [...at].map(([i, [x, y, g]]) => [i, x, y, deg[i], g]).sort((a, b) => b[3] - a[3]), regions: G.map(g => [Math.round(g.x + g.mid[0]), Math.round(g.y + g.mid[1]), ...(g.label ? [g.label] : [])]), labels: Object.values(REGIONS).map(l => G.findIndex(g => g.label === l)) };
}
