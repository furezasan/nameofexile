// How the dots of a region come to rest: ties pull, dots keep their distance, the middle holds them together.
// The page runs it live; tools/graph-map.mjs runs the same rules to lay the map out, so both agree on where everything ends up
window.NOE_SETTLE = {
  radius: weight => 1.6 + Math.sqrt(weight) * 0.55,
  // Branches that run out: [[dot, the dot it hangs on]], the inner ones first. ties = [[dot, dot]]
  ends(ties) {
    const near = new Map(), out = []; for (const [a, b] of ties) if (a !== b) for (const [p, q] of [[a, b], [b, a]]) { if (!near.has(p)) near.set(p, new Set()); near.get(p).add(q); }
    const last = [...near.keys()].filter(p => near.get(p).size === 1);
    while (last.length) { const p = last.pop(), [q] = near.get(p); if (q === undefined) continue; near.get(p).clear(); near.get(q).delete(p); out.push([p, q]); if (near.get(q).size === 1) last.push(q); }
    return out.reverse();
  },
  // Curves lean towards their neighbours that go the same way, and run on together: each point drifts to where those lie thickest around it, its ends stay on their dots.
  // strands = [{ n, base, off, most, heft }]: n points [x, y, ...] of the curve as it is by itself, how far each has drifted, and how far it may; heft: the long ones weigh more, so they keep their course and the short ones lean to them. One call is one small step
  bundler(strands) {
    const CELL = 10, WIDE = 1, REACH = CELL * CELL * 4 / 3, PULL = 0.55, BACK = 0.08, ALONE = 1000;      // REACH: the square of how far the blur below spreads. ALONE: how thick one curve lies by itself, which moves nothing: the busier, the stronger the pull
    const most = Math.max(...strands.map(s => s.n)), push = new Float32Array(most * 2); let w = 0, h = 0, grids = [], spare;
    // Each cell with those on either side of it, along the rows and then down them: row by row, which is quick
    const blur = (grid, to) => {
      for (let v = 0; v < h; v++) { const at = v * w; let sum = 0; for (let i = at; i < at + WIDE; i++) sum += grid[i]; for (let i = at, end = at + w; i < end; i++) { if (i + WIDE < end) sum += grid[i + WIDE]; if (i - WIDE > at) sum -= grid[i - WIDE - 1]; to[i] = sum; } }
      const sums = spare.fill(0); for (let v = 0; v < WIDE; v++) for (let u = 0, at = v * w; u < w; u++) sums[u] += to[at + u];
      for (let v = 0; v < h; v++) {
        const at = v * w; if (v + WIDE < h) for (let u = 0, a = at + WIDE * w; u < w; u++) sums[u] += to[a + u];
        if (v > WIDE) for (let u = 0, a = at - (WIDE + 1) * w; u < w; u++) sums[u] -= to[a + u];
        for (let u = 0; u < w; u++) grid[at + u] = sums[u];
      }
    };
    return () => {
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const { n, base, off } of strands) for (let i = 0; i < n * 2; i += 2) { const x = base[i] + off[i], y = base[i + 1] + off[i + 1]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      x0 -= CELL * 3; y0 -= CELL * 3; const W = Math.ceil((x1 - x0) / CELL) + 6, H = Math.ceil((y1 - y0) / CELL) + 6;
      if (W * H > (grids[0]?.length || 0)) grids = [0, 1, 2, 3].map(() => new Float32Array(Math.ceil(W * H * 1.2))); else for (let i = 0; i < 3; i++) grids[i].fill(0);
      w = W; h = H; if (!spare || spare.length < Math.max(w, h)) spare = new Float32Array(Math.max(w, h) * 2);
      // How thick they lie, and which way they go: twice the angle, so there and back count as the same way
      const [D, C, Z, to] = grids;
      for (const { n, base, off, seen, heft } of strands) if (seen) for (let i = 2; i < n * 2 - 2; i += 2) {
        const dx = base[i + 2] + off[i + 2] - base[i - 2] - off[i - 2], dy = base[i + 3] + off[i + 3] - base[i - 1] - off[i - 1], far = Math.sqrt(dx * dx + dy * dy) || 1, long = far * heft, c = (dx * dx - dy * dy) / far * heft, z = 2 * dx * dy / far * heft;
        const X = (base[i] + off[i] - x0) / CELL, Y = (base[i + 1] + off[i + 1] - y0) / CELL, u = X | 0, v = Y | 0, p = X - u, q = Y - v, at = v * w + u;
        const e = (1 - p) * (1 - q), f = p * (1 - q), g = (1 - p) * q, h = p * q; D[at] += long * e; D[at + 1] += long * f; D[at + w] += long * g; D[at + w + 1] += long * h; C[at] += c * e; C[at + 1] += c * f; C[at + w] += c * g; C[at + w + 1] += c * h; Z[at] += z * e; Z[at + 1] += z * f; Z[at + w] += z * g; Z[at + w + 1] += z * h;
      }
      for (const grid of [D, C, Z]) { blur(grid, to); blur(grid, to); }
      for (const { n, base, off, most, heft } of strands) {
        const alone = ALONE * heft, back = BACK / heft;
        for (let i = 2; i < n * 2 - 2; i += 2) {
          const dx = base[i + 2] + off[i + 2] - base[i - 2] - off[i - 2], dy = base[i + 3] + off[i + 3] - base[i - 1] - off[i - 1], long = Math.sqrt(dx * dx + dy * dy) || 1, tx = dx / long, ty = dy / long, c = tx * tx - ty * ty, z = 2 * tx * ty;
          const X = (base[i] + off[i] - x0) / CELL, Y = (base[i + 1] + off[i + 1] - y0) / CELL, u = X | 0, v = Y | 0, p = X - u, q = Y - v, at = v * w + u, a = D[at] + c * C[at] + z * Z[at], b = D[at + 1] + c * C[at + 1] + z * Z[at + 1], d = D[at + w] + c * C[at + w] + z * Z[at + w], e = D[at + w + 1] + c * C[at + w + 1] + z * Z[at + w + 1];
          const here = (a * (1 - p) + b * p) * (1 - q) + (d * (1 - p) + e * p) * q || 1, gx = ((b - a) * (1 - q) + (e - d) * q) / CELL, gy = ((d - a) * (1 - p) + (e - b) * p) / CELL, side = (gy * tx - gx * ty) / here * REACH * Math.max(0, 1 - alone / here);      // only sideways
          push[i] = -ty * side; push[i + 1] = tx * side;
        }
        for (const k of [0, 1]) { let was = 0; for (let i = 2 + k; i < n * 2 - 2; i += 2) { const now = push[i], next = i + 2 < n * 2 - 2 ? push[i + 2] : now; push[i] = now * 0.5 + ((i < 4 ? now : was) + next) * 0.25; was = now; } }
        push[0] = push[1] = push[n * 2 - 2] = push[n * 2 - 1] = 0;
        let px = 0, py = 0; for (let i = 2; i < n * 2 - 2; i += 2) {
          const free = Math.min(1, 2.2 * Math.sin(Math.PI * i / (n * 2 - 2)) ** 2);      // the ends hold on, so the curve still leaves its dot the way it did
          const ax = off[i] * (1 - back) + push[i] * PULL * free, ay = off[i + 1] * (1 - back) + push[i + 1] * PULL * free, x = ax * 0.5 + (px + off[i + 2]) * 0.25, y = ay * 0.5 + (py + off[i + 3]) * 0.25, far = Math.sqrt(x * x + y * y), hold = far > most ? most / far : 1;
          px = off[i]; py = off[i + 1]; off[i] = x * hold; off[i + 1] = y * hold;
        }
      }
    };
  },
  // region = { x, y, dots: [{ x, y, vx, vy, r, ties }], ties: [[dot, dot, weight]] }, heat from 1 (lively) to 0 (still). A held dot has hold: [x, y]
  step({ x: cx, y: cy, dots, ties }, heat) {
    for (const d of dots) { const g = (d.ties > 2 ? 0.09 : 0.045) * heat; d.vx -= (d.x - cx) * g; d.vy -= (d.y - cy) * g; }
    for (const [a, b, w] of ties) {
      const dx = b.x + b.vx - a.x - a.vx || 0.01, dy = b.y + b.vy - a.y - a.vy || 0.01, d = Math.hypot(dx, dy), rest = a.r + b.r + (Math.min(a.ties, b.ties) > 1 ? 24 : 17);
      const pull = (d - rest) / d * heat * Math.min(1, 0.5 + w * 0.15) / Math.min(a.ties, b.ties, 4), lean = a.ties / (a.ties + b.ties);      // the one with fewer ties does the moving
      a.vx += dx * pull * (1 - lean); a.vy += dy * pull * (1 - lean); b.vx -= dx * pull * lean; b.vy -= dy * pull * lean;
    }
    for (let i = 0; i < dots.length; i++) for (let j = i + 1; j < dots.length; j++) {
      const a = dots[i], b = dots[j], dx = b.x - a.x || 0.01, dy = b.y - a.y || 0.01, d2 = Math.max(16, dx * dx + dy * dy), push = 46 * heat / d2;
      a.vx -= dx * push; a.vy -= dy * push; b.vx += dx * push; b.vy += dy * push;
      const room = a.r + b.r + 8.5; if (d2 < room * room) { const d = Math.sqrt(d2), t = (room - d) / d * 0.22; a.vx -= dx * t; a.vy -= dy * t; b.vx += dx * t; b.vy += dy * t; }
    }
    for (const d of dots) {
      d.vx *= 0.62; d.vy *= 0.62; d.x += d.vx; d.y += d.vy;
      if (d.hold) { [d.x, d.y] = d.hold; d.vx = d.vy = 0; }
    }
  }
};
