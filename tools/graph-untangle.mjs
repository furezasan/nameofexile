// Finds the places for the dots of a region where the fewest of its lines cross. Used by tools/graph-map.mjs, on several cores at once.
// It tries many beginnings and lets each come to rest by the page's own rules, then moves one dot at a time and keeps what helps, and now and then what doesn't.
// How much it tries is counted, not timed, so the same data gives the same map on any computer
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { cpus } from "node:os";
const CHAINS = 4, STARTS = 250, MOVES = 2400;
globalThis.window ??= {}; await import("../graph/settle.js");
const { step } = window.NOE_SETTLE;

const side = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
// How many lines cross, and how many run over a dot that isn't theirs
export function tangle(dots, lines) {
  let cross = 0, over = 0;
  for (let i = 0; i < lines.length; i++) {
    const [a, b] = lines[i], long = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    for (let j = i + 1; j < lines.length; j++) { const [c, d] = lines[j]; if (a !== c && a !== d && b !== c && b !== d && side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) cross++; }
    for (const p of dots) if (p !== a && p !== b) { const t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (long * long); if (t > 0 && t < 1 && Math.abs(side(a, b, p)) / long < p.r + 2) over++; }
  }
  return { cross, over };
}

// region: { dots: [[x, y, r, ties]], ties: [[dot, dot, weight]], lines: [[dot, dot]] }, dots by their number
function untangle({ dots: places, ties, lines }, seed) {
  const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296, any = l => l[Math.floor(rnd() * l.length)];
  const dots = places.map(([x, y, r, ties]) => ({ x, y, vx: 0, vy: 0, r, ties })), pair = ([a, b, w]) => [dots[a], dots[b], w], region = { x: 0, y: 0, dots, ties: ties.map(pair) }, drawn = lines.map(pair);
  const near = new Map(dots.map(d => [d, drawn.flatMap(([a, b]) => (a === d ? [b] : b === d ? [a] : []))])), wide = () => Math.max(...dots.map(d => Math.hypot(d.x, d.y))), room = wide();
  const score = () => { const { cross, over } = tangle(dots, drawn); return cross + over * 1.5 + Math.max(0, wide() - room * 1.08) * 0.6; };
  const keep = () => dots.map(d => [d.x, d.y]), put = l => dots.forEach((d, i) => { [d.x, d.y] = l[i]; d.vx = d.vy = 0; });
  const settle = heat => { for (; heat > 0.01; heat *= 0.98) step(region, heat); const x = dots.reduce((s, d) => s + d.x, 0) / dots.length, y = dots.reduce((s, d) => s + d.y, 0) / dots.length; for (const d of dots) { d.x -= x; d.y -= y; } };
  let best = keep(), least = score();
  for (let i = 0; i < STARTS && least > 0; i++) {
    for (const d of dots) { const a = rnd() * 6.283, far = Math.sqrt(rnd()) * room; d.x = Math.cos(a) * far; d.y = Math.sin(a) * far; d.vx = d.vy = 0; }
    settle(1); const s = score(); if (s < least) { least = s; best = keep(); }
  }
  put(best);
  for (let i = 0, now = least; i < MOVES && least > 0; i++) {
    const was = keep(), d = any(dots);
    if (rnd() < 0.3) { const o = any(dots); [d.x, d.y, o.x, o.y] = [o.x, o.y, d.x, d.y]; }
    else { const by = near.get(d).length ? any(near.get(d)) : d, a = rnd() * 6.283, far = 10 + rnd() * 45; d.x = by.x + Math.cos(a) * far; d.y = by.y + Math.sin(a) * far; }
    settle(0.25); const s = score();
    if (s <= now || rnd() < Math.exp((now - s) / (2 * (1 - i / MOVES) + 0.01))) { now = s; if (s < least) { least = s; best = keep(); } } else put(was);
  }
  return { least, best };
}

// The places for each region's dots, the middle of the region at 0, 0
export async function untangleAll(regions) {
  const out = [], jobs = regions.flatMap((region, i) => Array.from({ length: CHAINS }, (_, k) => ({ i, region, seed: i * 7919 + k * 104729 + 1 }))).sort((a, b) => b.region.dots.length ** 2 * b.region.lines.length - a.region.dots.length ** 2 * a.region.lines.length);
  await Promise.all(Array.from({ length: Math.max(1, Math.min(16, cpus().length >> 1)) }, () => new Promise((done, fail) => {
    const w = new Worker(new URL(import.meta.url)), next = () => { const job = jobs.shift(); if (job) w.postMessage(job); else w.terminate().then(done); };
    w.on("message", m => { const o = out[m.i]; if (!o || m.least < o.least || m.least === o.least && m.seed < o.seed) out[m.i] = m; next(); }); w.on("error", fail); next();
  })));
  return out.map(o => o.best);
}
if (!isMainThread) parentPort.on("message", ({ i, region, seed }) => parentPort.postMessage({ i, seed, ...untangle(region, seed) }));
