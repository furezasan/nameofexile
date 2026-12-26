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
