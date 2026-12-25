// Plays with every combination of moves to find out what she can get to. Slow, so it isn't part of npm test. Run: node test/reach.mjs
import { World, T, BLANK, DT, SAND, CRACK } from '../action/sim.js'; import { build } from '../action/lowtide.js';
const L = build(), HOLD = 12, args = process.argv.slice(2), single = args.includes('single'), calm = args.includes('calm'); if (calm) L.flows = []; // calm: as if she could beat the current
const w = new World({ ...L, things: L.things.filter((o) => o.t === 'sponge' || o.t === 'lift'), marks: [], boss: null }); const g0 = w.g; w.g = Uint8Array.from(g0, (v) => (v === SAND || v === CRACK ? 0 : v)); w.say = () => {};
const p = w.players[0]; p.hurt = function () { this.dead = true; return true; }; const base = { ...p };
const lifts = w.things.filter((o) => o.t === 'lift'); const moves = []; for (const d of [-1, 0, 1]) for (const j of [0, 1]) for (const v of [0, -1, 1]) moves.push({ ...BLANK, l: d < 0 ? 1 : 0, r: d > 0 ? 1 : 0, jump: j, u: v < 0 ? 1 : 0, d: v > 0 ? 1 : 0 });
const KEEP = ['x', 'y', 'vx', 'vy', 'face', 'ground', 'coy', 'buf', 'dbl', 'held', 'wet', 'drop', 'floated', 'onLedge'];
const key = (s) => `${Math.round(s.x / 20)},${Math.round(s.y / 20)},${Math.round(s.vx / 300)},${Math.round(s.vy / 260)},${s.dbl ? 1 : 0}${s.held ? 1 : 0}${s.wasJump}${s.ground ? 1 : 0},${s.lt}`;
const save = (t, wj) => { const s = {}; for (const k of KEEP) s[k] = p[k]; s.t = t; s.wasJump = wj; const near = lifts.some((o) => Math.abs(o.x0 - p.x) < 420); s.lt = near ? Math.floor((t % 6) / 0.5) : 0; return s; };
const goals = L.things.filter((o) => ['pearl', 'clam', 'chest', 'gate', 'shell'].includes(o.t)).map((o) => ({ ...o, hit: null })); goals.push({ t: 'current', x: 144 * T, y: 26 * T, hit: null }); const seen = new Set(); let q = [], n = 0; p.x = L.start.x; p.y = L.start.y; q.push(save(0, 0)); seen.add(key(q[0])); const far = { x: 0 }, t0 = Date.now(); const cols = new Set();
while (q.length) {
  const nq = []; for (const s of q) for (const m of moves) {
    if (!s.wet && (m.u || (m.d && !(s.ground && s.onLedge && m.jump)))) continue; Object.assign(p, base, s, { on: null, out: null, dead: false, safe: 0, stun: 0, was: { ...BLANK, jump: s.wasJump }, w }); if (single) p.dbl = false; let t = s.t; for (const o of lifts) o.age = o.id * 0 + t;
    for (let k = 0; k < HOLD && !p.dead; k++) { t += DT; for (const o of lifts) { const a = t * (o.speed || 1), px = o.x, py = o.y; o.x = o.x0 + Math.sin(a) * (o.dx || 0); o.y = o.y0 + Math.sin(a) * (o.up || 0); o.vx = k ? (o.x - px) / DT : 0; o.dy = k ? o.y - py : 0; } if (single && !p.ground) p.dbl = false; p.step(m); }
    n++; if (p.dead || p.out || p.y > w.H * T) continue; const z = save(t, m.jump), c = key(z); if (seen.has(c)) continue; seen.add(c); nq.push(z); for (const o of goals) if (!o.hit && Math.abs(o.x - p.x) < 40 && Math.abs(o.y - 20 - (p.y - 40)) < 58) o.hit = t; cols.add(Math.floor(p.x / T)); if (p.x > far.x) { far.x = p.x; far.y = p.y; }
  } q = nq; if (Date.now() - t0 > 240000) { console.log("stopped early"); break; }
}
console.log(`${single ? 'WITHOUT double jump. ' : ''}${seen.size} places, ${n} tries, ${((Date.now() - t0) / 1000).toFixed(0)}s, got as far as tile ${(far.x / T).toFixed(1)} of ${L.W}`);
for (const o of goals) if (o.t !== 'shell' || !o.hit) console.log(o.hit ? 'yes' : 'NO ', o.t, o.n ?? o.gives ?? '', `(${(o.x / T - 0.5).toFixed(1)}, ${(o.y / T).toFixed(1)})`);
