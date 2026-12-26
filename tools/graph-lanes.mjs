// The roads between the regions of the graph's map. A region is high ground: a line leaves it straight out, away from its middle, and then keeps to the lanes in the gaps,
// which are cheaper the more lines use them. Regions stand still, so tools/build-graph.mjs works this out once and the page only draws it
const CELL = 9, SHARED = 0.2;      // SHARED: how much cheaper a lane gets by being used. Much more than this and lines go a long way round for company
const JOIN = 90;      // how far past the edge of its region a line has come onto its lane: more makes a wider corner
const ARC = 0.9;      // how far an arc may bend at a dot to run on into a road. The page draws the arcs (MOST in graph/graph.js)
const WIDE = 45;      // a turn of this radius is wide enough
const STEPS = [[1, 0], [0, 1], [1, 1], [1, 2], [2, 1]].flatMap(([a, b]) => [[a, b], [-a, b], [a, -b], [-a, -b]]).filter(([a, b], i, l) => l.findIndex(x => x[0] === a && x[1] === b) === i).map(([a, b]) => [a, b, Math.hypot(a, b)]);

// links: [name, name, ...]. Gives [name, name, x, y, then how far to each next point ...] for every two names in different regions that a link joins, in quarters of a dot's own unit
export function lanes({ at, regions }, links) {
  const dots = new Map(at.map(([i, x, y, , g]) => [i, { x, y, g }])), P = [...dots.values()];
  const R = regions.map(([x, y], g) => { const far = P.filter(p => p.g === g).map(p => Math.hypot(p.x - x, p.y - y)).sort((a, b) => a - b); return { x, y, r: far[Math.floor(far.length * 0.9)] + 12 }; });
  const edge = 90, x0 = Math.min(...P.map(p => p.x)) - edge, y0 = Math.min(...P.map(p => p.y)) - edge, W = Math.ceil((Math.max(...P.map(p => p.x)) + edge - x0) / CELL), H = Math.ceil((Math.max(...P.map(p => p.y)) + edge - y0) / CELL);
  const col = x => Math.max(0, Math.min(W - 1, Math.round((x - x0) / CELL))), row = y => Math.max(0, Math.min(H - 1, Math.round((y - y0) / CELL))), cell = p => row(p.y) * W + col(p.x);
  const ground = new Float32Array(W * H), used = new Uint16Array(W * H);
  for (let k = 0; k < ground.length; k++) {
    let high = 0; for (const r of R) { const d = Math.hypot(x0 + (k % W) * CELL - r.x, y0 + Math.floor(k / W) * CELL - r.y) / r.r; if (d < 1) high = Math.max(high, (1 - d) * Math.min(14, r.r / 7) + 1.2); }
    ground[k] = 1 + high;
  }
  for (const p of P) ground[cell(p)] += 1.5;      // around a dot, not through it
  const cost = k => ground[k] * (used[k] ? 1 - SHARED * Math.min(1, 0.5 + used[k] * 0.17) : 1);

  const dist = new Float64Array(W * H), from = new Int32Array(W * H);
  function way(a, b) {      // the cheapest way over the ground
    dist.fill(Infinity); dist[a] = 0; from[a] = -1;
    const heap = [[0, a]], bx = b % W, by = Math.floor(b / W);
    const add = e => { let i = heap.push(e) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= e[0]) break; heap[i] = heap[p]; i = p; } heap[i] = e; };
    const take = () => { const top = heap[0], e = heap.pop(); if (heap.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= e[0]) break; heap[i] = heap[c]; i = c; } heap[i] = e; } return top; };
    while (heap.length) {
      const k = take()[1]; if (k === b) break;
      const x = k % W, y = Math.floor(k / W);
      for (const [i, j, l] of STEPS) {
        const u = x + i, v = y + j; if (u < 0 || v < 0 || u >= W || v >= H) continue;
        const q = v * W + u, d = dist[k] + l * (cost(k) + cost(q)) / 2; if (d < dist[q] - 1e-9) { dist[q] = d; from[q] = k; add([d + Math.hypot(u - bx, v - by) * (1 - SHARED), q]); }
      }
    }
    const out = []; for (let k = b; k >= 0; k = from[k]) out.push(k); return out.reverse();
  }
  // Where a line leaves its region: on its dot's own side, but never more than some 65 degrees away from where it goes, and a dot in the middle has no side
  function gate(p, to) {
    const r = R[p.g], d = Math.hypot(p.x - r.x, p.y - r.y), aim = Math.atan2(to.y - r.y, to.x - r.x), turn = Math.atan2(p.y - r.y, p.x - r.x) - aim, off = Math.atan2(Math.sin(turn), Math.cos(turn));
    const e = aim + Math.sign(off) * Math.min(Math.abs(off) * Math.min(1, d / r.r * 1.4), 1.15), far = Math.max(r.r, d + 6);
    return { x: r.x + Math.cos(e) * far, y: r.y + Math.sin(e) * far };
  }

  const pairs = new Map(); for (const [a, b] of links) if (dots.has(a) && dots.has(b) && !pairs.has(b + " " + a)) pairs.set(a + " " + b, [a, b]);
  const roads = [...pairs.values()].map((ends, i) => ({ i, ends, p: dots.get(ends[0]), q: dots.get(ends[1]) })).filter(l => l.p.g !== l.q.g);
  for (const l of roads) { l.a = gate(l.p, R[l.q.g]); l.b = gate(l.q, R[l.p.g]); l.long = Math.hypot(l.p.x - l.q.x, l.p.y - l.q.y); }
  roads.sort((a, b) => b.long - a.long || a.i - b.i);      // the long ones lay the roads
  for (let round = 0; round < 3; round++) for (const l of roads) { for (const k of l.cells || []) used[k]--; l.cells = way(cell(l.a), cell(l.b)); for (const k of l.cells) used[k]++; }

  const onLane = roads.sort((a, b) => a.i - b.i).map((l, n) => {
    let line = even([l.p, l.a, ...l.cells.slice(1, -1).map(k => ({ x: x0 + (k % W) * CELL, y: y0 + Math.floor(k / W) * CELL })), l.b, l.q].map(p => [p.x, p.y]), 8);
    const last = line.length - 1, inner = f => line.map((p, i) => (i && i < last ? f(p, line[i - 1], line[i + 1], i) : p));
    for (let k = 0; k < 110; k++) line = inner((p, a, b) => [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]);
    const side = ((n * 7) % 5 - 2) * 1.7;      // five tracks to a lane, so its lines lie beside one another
    line = inner((p, a, b, i) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = (a[0] < b[0] ? 1 : -1) * side * Math.min(1, i / 8, (last - i) / 8); return [p[0] - (b[1] - a[1]) / d * s, p[1] + (b[0] - a[0]) / d * s]; });
    return { l, line };
  }), flow = field(onLane.map(o => o.line));
  // Where a road and just one other line meet at a dot, the road leans so that the two run through it: by half the corner if the other is a road too, else by what is more than an arc can turn
  const meets = new Map(), roadOf = new Map(); for (const [a, b] of links) if (a !== b && dots.has(a) && dots.has(b)) for (const [p, q] of [[a, b], [b, a]]) { if (!meets.has(p)) meets.set(p, new Set()); meets.get(p).add(q); }
  for (const { l, line } of onLane) { const [a, b] = l.ends, n = Math.min(12, line.length >> 1); roadOf.set(a + " " + b, line[n]); roadOf.set(b + " " + a, line[line.length - 1 - n]); }
  const through = (a, b) => {
    const near = meets.get(a); if (near.size !== 2) return null;
    const other = [...near].find(o => o !== b), p = dots.get(a), to = roadOf.get(a + " " + other), o = dots.get(other), [x, y] = to || [o.x, o.y];
    return ahead => { const off = Math.atan2(y - p.y, x - p.x) + Math.PI - ahead, corner = Math.atan2(Math.sin(off), Math.cos(off)), left = to ? Math.abs(corner) / 2 : Math.max(0, Math.abs(corner) - ARC); return Math.sign(corner) * Math.min(1.1, left); };
  };
  return onLane.map(({ l, line }) => {
    line = sweep(line, Math.hypot(l.a.x - l.p.x, l.a.y - l.p.y), flow, through(...l.ends)); line = sweep(line.reverse(), Math.hypot(l.b.x - l.q.x, l.b.y - l.q.y), flow, through(l.ends[1], l.ends[0])).reverse();
    for (let k = 0; k < 40; k++) line = line.map((p, i) => { const w = Math.min(1, Math.max(0, Math.min(i, line.length - 1 - i) - 2) / 6) / 4, a = line[i - 1], b = line[i + 1]; return w ? [p[0] + (a[0] + b[0] - 2 * p[0]) * w, p[1] + (a[1] + b[1] - 2 * p[1]) * w] : p; });      // no seam where the sweep meets the lane; the ends keep their direction
    const points = few(line, 0, line.length - 1, 0.7).slice(1, -1); if (!points.length) points.push(line[line.length >> 1]); for (const p of points) { p[0] = Math.round(p[0] * 4); p[1] = Math.round(p[1] * 4); }
    return [...l.ends, ...points.flatMap(([x, y], i) => (i ? [x - points[i - 1][0], y - points[i - 1][1]] : [x, y]))];
  });
}
// The lanes set a flow around them: at every place, the direction of those nearby, the near ones most. There and back count as one, so it's kept as twice the angle
function field(lines) {
  const ways = lines.flatMap(l => l.slice(1).flatMap((p, i) => { if (i % 5) return []; const x = p[0] - l[i][0], y = p[1] - l[i][1], d = Math.hypot(x, y) || 1; return [[p[0], p[1], (x * x - y * y) / d, 2 * x * y / d]]; }));
  return (x, y) => { let c = 0, z = 0; for (const [u, v, a, b] of ways) { const w = 1 / ((u - x) ** 2 + (v - y) ** 2 + 24 ** 2) ** 1.5; c += a * w; z += b * w; } return Math.atan2(z, c) / 2; };
}
// The start of a road as one wide curve: it leaves its dot leaning with the flow, as far as that keeps it one single bend (or as through says), and is on its lane, and in the lane's own direction, well past the edge of the region.
// Where exactly it comes onto the lane is tried out: the widest turn wins, and of those that are wide enough the first
function sweep(line, edge, flow, through) {
  const most = Math.max(3, Math.floor(line.length * 0.6)), usual = Math.max(3, Math.min(most, Math.round((edge + JOIN) / 8))), [x, y] = line[0], along = flow(x, y); let best = null, wide = -1;
  for (const n of [...new Set([1, 1.25, 1.5, 0.75, 2, 2.5, 0.5, 3, 4].map(f => Math.max(3, Math.min(most, Math.round(usual * f)))))]) for (const f of [0.42, 0.3, 0.55]) {
    const [a, b] = line[n], [c, d] = line[Math.min(line.length - 1, n + 2)], l = Math.hypot(c - a, d - b) || 1, h = Math.hypot(a - x, b - y) * f, far = Math.hypot(a - x, b - y) || 1, s0 = (a - x) / far, s1 = (b - y) / far, out = [];
    const ahead = Math.atan2(s1, s0), turn = Math.atan2(s0 * (d - b) - s1 * (c - a), s0 * (c - a) + s1 * (d - b)), off = (along - ahead) - Math.PI * Math.round((along - ahead) / Math.PI), lean = through ? through(ahead) : off * turn < 0 ? Math.sign(off) * Math.min(Math.abs(off) * 0.7, Math.abs(turn), 0.6) : 0, u = Math.cos(ahead + lean), v = Math.sin(ahead + lean);
    const P = [[x, y], [x + u * h, y + v * h], [a - (c - a) / l * h, b - (d - b) / l * h], [a, b]];
    for (let i = 0; i < n; i++) { const t = i / n, s = 1 - t; out.push([0, 1].map(k => s * s * s * P[0][k] + 3 * s * s * t * P[1][k] + 3 * s * t * t * P[2][k] + t * t * t * P[3][k])); }
    const r = Math.min(WIDE, tightest(out.concat(line.slice(n, n + 8)))); if (r > wide) { wide = r; best = out.concat(line.slice(n)); } if (r === WIDE) return best;
  }
  return best;
}
// The radius of a line's tightest turn
export function tightest(line) {
  const l = even(line, 6); let r = Infinity;
  for (let i = 2; i < l.length - 3; i++) { const [a, b, c] = [l[i - 2], l[i], l[i + 2]], s = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1])), x = Math.hypot(b[0] - a[0], b[1] - a[1]), y = Math.hypot(c[0] - b[0], c[1] - b[1]), z = Math.hypot(c[0] - a[0], c[1] - a[1]); r = Math.min(r, z < 1 ? 0 : s < 0.01 ? Infinity : x * y * z / (2 * s)); }
  return r;
}
// The same line with a point every so far
function even(line, step) {
  const out = [line[0]]; let rest = step;
  for (let i = 1; i < line.length; i++) {
    let [x, y] = line[i - 1], d; const [u, v] = line[i];
    while ((d = Math.hypot(u - x, v - y)) >= rest) { x += (u - x) * rest / d; y += (v - y) * rest / d; out.push([x, y]); rest = step; }
    rest -= d;
  }
  out.push(line.at(-1)); return out;
}
// Only the points it needs to stay within so much of the line
function few(line, a, b, most) {
  const [x, y] = line[a], [u, v] = line[b], d = Math.hypot(u - x, v - y) || 1; let off = 0, at = 0;
  for (let i = a + 1; i < b; i++) { const e = Math.abs((u - x) * (y - line[i][1]) - (x - line[i][0]) * (v - y)) / d; if (e > off) { off = e; at = i; } }
  return off > most ? [...few(line, a, at, most), ...few(line, at, b, most).slice(1)] : [line[a], line[b]];
}
