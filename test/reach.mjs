// Plays with every combination of moves to find out what she can get to. Slow, so it isn't part of npm test. Run: node test/reach.mjs
import { World, T, BLANK, DT, SAND, CRACK } from '../action/sim.js';
import { build } from '../action/lowtide.js';
import { build2 } from '../action/jelly.js';
import * as rush from '../action/rush.js';
import * as dim from '../action/unlit.js';
import * as plumb from '../action/pipes.js';
import * as other from '../action/othersea.js';
const args = process.argv.slice(2),
  jelly = args.includes('jelly') || args.includes('rush') || args.includes('unlit') || args.includes('pipes') || args.includes('other'),
  L = args.includes('other')
    ? other.build6()
    : args.includes('pipes')
      ? plumb.build5()
      : args.includes('unlit')
        ? dim.build4()
        : args.includes('rush')
          ? rush.build3()
          : jelly
            ? build2()
            : build(),
  HOLD = 12,
  single = args.includes('single'),
  calm = args.includes('calm');
const val = (k) =>
    args
      .find((q) => q.startsWith(k + '='))
      ?.slice(k.length + 1)
      .split(',')
      .map(Number),
  from = val('from'),
  only = val('only'),
  high = args.includes('high'),
  goal = val('to');
if (calm) L.flows = []; // calm: as if she could beat the current
const w = new World({
  ...L,
  things: L.things.filter(
    (o) => o.t === 'sponge' || o.t === 'lift' || ['cab', 'lamp', 'mirror', 'bud', 'pipe', 'spitter', 'knob', 'veil', 'bell'].includes(o.t),
  ),
  marks: [],
  boss: null,
});
const g0 = w.g;
w.g = Uint8Array.from(g0, (v) => (v === SAND || v === CRACK || (v === 6 && !args.includes('shut')) ? 0 : v));
w.say = () => {};
if (high) {
  w.tide.high = true;
  w.tide.y = w.tide.top * T;
}
for (const j of w.jets)
  if (args.includes('steam')) {
    j.on = true;
    j.beat = null;
  } else if (args.includes('nosteam')) j.on = false;
for (const i of val('on') || []) w.lamps[i].on = true;
for (const i of val('off') || []) w.lamps[i].on = false;
{
  const M = w.things.filter((o) => o.t === 'mirror');
  for (const i of val('flip') || []) M[i].s ^= 1;
  w.shine();
}
{
  const N = w.things.filter((o) => o.t === 'knob');
  (val('knobs') || []).forEach((v, i) => (N[i].s = v));
}
const plumbing = args.includes('pipes'),
  glow = args.includes('glow') ? 99 : 0,
  beats = w.lamps.some((o) => o.beat);
const p = w.players[0];
p.hurt = function () {
  this.dead = true;
  return true;
};
const base = { ...p };
const lifts = w.things.filter((o) => o.t === 'lift'),
  stop = val('halt') || [],
  cabs = w.things.filter((o) => o.t === 'cab').map((o) => Object.assign(o, { sx: o.x, len: o.hi - o.lo, go: !stop.includes(o.lane) }));
for (const k of stop) w.halt.add(k);
const rides = {};
for (const o of cabs) (rides[o.lane] ||= []).push(o);
for (const k in rides) for (const o of rides[k]) o.beat = o.len / rides[k].length / Math.abs(o.v);
const cabAt = (t, k) => {
  for (const o of cabs) {
    if (!o.go) {
      o.vx = 0;
      continue;
    }
    const q = o.sx - o.lo + o.v * t;
    o.x = o.lo + (((q % o.len) + o.len) % o.len);
    o.vx = k ? o.v : 0;
  }
};
const moves = [];
for (const d of [-1, 0, 1])
  for (const j of [0, 1])
    for (const v of [0, -1, 1]) moves.push({ ...BLANK, l: d < 0 ? 1 : 0, r: d > 0 ? 1 : 0, jump: j, u: v < 0 ? 1 : 0, d: v > 0 ? 1 : 0 });
const KEEP = [
  'x',
  'y',
  'vx',
  'vy',
  'face',
  'ground',
  'coy',
  'buf',
  'dbl',
  'held',
  'wet',
  'drop',
  'floated',
  'onLedge',
  'dive',
  'poise',
  'outAt',
  'shotOut',
  'flung',
];
const key = (s) =>
  `${s.fl ? 'U' : ''}${s.tube ? 'T' + s.tube.i + ':' + Math.floor(s.tube.t / 30) : ''}${Math.round(s.x / 20)},${Math.round(s.y / 20)},${Math.round(s.vx / 300)},${Math.round(s.vy / 260)},${s.dbl ? 1 : 0}${s.held ? 1 : 0}${s.wasJump}${s.ground ? 1 : 0}${s.dive ? 1 : 0},${s.lt}`;
const save = (t, wj) => {
  const s = {};
  for (const k of KEEP) s[k] = p[k];
  s.t = t;
  s.tube = p.tube ? { ...p.tube } : null;
  s.fl = !!w.upside;
  s.oy = w.upside ? w.H * T - p.y + 82 : p.y;
  s.veil = p.veil;
  s.wasJump = wj;
  const near = lifts.some((o) => Math.abs(o.x0 - p.x) < 420);
  s.lt = near ? Math.floor((t % 6) / 0.5) : 0;
  const c = cabs.find((o) => o.go && p.x > o.lo - 200 && p.x < o.hi + 200 && Math.abs(o.y - p.y) < 420);
  if (c) s.lt = `c${Math.floor((t % c.beat) / (c.beat / 7))}`;
  {
    const f = L.flows.find((z) => z.beat && p.x > z.x - 200 && p.x < z.x + z.w + 200);
    if (f) s.lt += 'f' + Math.floor((t % (f.beat[0] + f.beat[1])) / 0.2);
  }
  if (beats && Math.abs(p.x - w.lamps.find((o) => o.beat).x) < 700) s.lt += 'b' + Math.floor((t % 3.4) / 0.2);
  return s;
};
const goals = L.things.filter((o) => ['pearl', 'clam', 'chest', 'gate', 'shell'].includes(o.t)).map((o) => ({ ...o, hit: null }));
if (from) {
  L.start = { x: from[0] * T, y: from[1] * T };
}
const z = L.tide;
if (z)
  goals.push(
    { t: 'tide room: way in', x: (z.x0 - 2) * T, y: 13 * T, hit: null },
    { t: 'tide room: lever ledge', x: (z.x0 + 21) * T, y: 14 * T, hit: null },
    { t: 'tide room: way out', x: (z.x1 + 4) * T, y: 14 * T, hit: null },
    { t: 'painting', x: (102 + 0.5) * T, y: 7 * T, hit: null },
  );
if (z) goals.push({ t: 'current', x: (L.flows[0]?.x || 0) + 2 * T, y: 26 * T, hit: null });
const seen = new Set();
let q = [],
  n = 0;
p.x = L.start.x;
p.y = L.start.y;
q.push(save(0, 0));
seen.add(key(q[0]));
const far = { x: 0 },
  t0 = Date.now();
const cols = new Set();
while (q.length) {
  const nq = [];
  for (const s of q)
    for (const m of [...moves, ...(args.includes('other') ? [{ ...BLANK, spin: 1 }] : [])]) {
      if (!s.wet && (m.u || (m.d && !(s.ground && s.onLedge && m.jump) && !(jelly && !s.ground) && !plumbing))) continue;
      if (s.tube && (m.l || m.r || m.jump || m.u || m.d)) continue;
      if (!!w.upside !== !!s.fl) w.flip(true);
      if (args.includes('other') && m.spin && !w.things.some((o) => o.t === 'bell' && Math.hypot(o.x - s.x, o.y - s.y) < 95)) continue;
      for (const o of w.things)
        if (o.t === 'bell') {
          o.pull = 0;
          o.spun = -1;
        }
      Object.assign(p, base, s, {
        spins: 0,
        spin: 0,
        spinWait: 0,
        spinBuf: 0,
        on: null,
        tube: s.tube ? { ...s.tube } : null,
        out: null,
        dead: false,
        safe: 0,
        stun: 0,
        was: { ...BLANK, jump: s.wasJump },
        downBuf: 0,
        w,
        glow,
      });
      w.t = s.t;
      if (single) p.dbl = false;
      let t = s.t;
      for (const o of lifts) o.age = o.id * 0 + t;
      cabAt(t, 0);
      for (let k = 0; k < HOLD && !p.dead; k++) {
        t += DT;
        w.t = t;
        for (const o of lifts) {
          const a = t * (o.speed || 1),
            px = o.x,
            py = o.y;
          o.x = o.x0 + Math.sin(a) * (o.dx || 0);
          o.y = o.y0 + Math.sin(a) * (o.up || 0);
          o.vx = k ? (o.x - px) / DT : 0;
          o.dy = k ? o.y - py : 0;
        }
        cabAt(t, 1);
        if (single && !p.ground) p.dbl = false;
        p.step(m);
        if (args.includes('other'))
          for (const o of w.things)
            if (o.t === 'veil') {
              const f = w.upside,
                d = Math.abs(p.x - o.x),
                near = p.y > o.y - o.h && p.y - 82 < o.y;
              if (p.veil === o.id && (d > 70 || !near)) p.veil = null;
              if (d < 16 && near && p.veil !== o.id) {
                p.veil = o.id;
                w.flip(true);
                break;
              }
              void f;
            }
      }
      n++;
      if (p.dead || p.out || p.y > w.H * T || (only && (p.x < only[0] * T || p.x > only[1] * T))) continue;
      const z = save(t, m.jump),
        c = key(z);
      if (seen.has(c)) continue;
      seen.add(c);
      nq.push(z);
      for (const o of goals) if (!o.hit && Math.abs(o.x - p.x) < 40 && Math.abs(o.y - 20 - (p.y - 40)) < 58) o.hit = t;
      cols.add(Math.floor(p.x / T));
      if (p.x > far.x) {
        far.x = p.x;
        far.y = p.y;
      }
    }
  if (goal) {
    const d = (z) => Math.hypot(z.x - goal[0] * T, (z.oy ?? z.y) - goal[1] * T) + (z.ground ? 0 : 30);
    nq.sort((a, b) => d(a) - d(b));
    if (nq.length > 900)
      nq.splice(500, nq.length, ...Array.from({ length: 400 }, () => nq[500 + Math.floor(Math.random() * (nq.length - 500))]));
    const best = nq[0];
    if (best && d(best) < 60) {
      console.log(`REACHED ${goal} after ${best.t.toFixed(1)} s`);
      process.exit();
    }
  }
  q = nq;
  if (Date.now() - t0 > 240000) {
    console.log('stopped early');
    break;
  }
}
console.log(
  `${single ? 'WITHOUT double jump. ' : ''}${seen.size} places, ${n} tries, ${((Date.now() - t0) / 1000).toFixed(0)}s, got as far as tile ${(far.x / T).toFixed(1)} of ${L.W}`,
);
for (const o of goals)
  if ((!only || (o.x > only[0] * T && o.x < only[1] * T)) && (o.t !== 'shell' || !o.hit))
    console.log(o.hit ? 'yes' : 'NO ', o.t, o.n ?? o.gives ?? '', `(${(o.x / T - 0.5).toFixed(1)}, ${(o.y / T).toFixed(1)})`);
