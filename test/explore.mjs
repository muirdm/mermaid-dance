// Tries the wildest things to find out what she can get to, and how often she gets hurt on the way. Slow, so it is not part of npm test. Run: node test/explore.mjs weather build7 [seconds]
import { World, T, BLANK, DT, SAND, CRACK } from '../action/sim.js';
const [f, make, secs = 60, from] = process.argv.slice(2),
  L = (await import(`../action/${f}.js`))[make](),
  start = from ? { x: from.split(',')[0] * T, y: from.split(',')[1] * T } : null;
let seed = 5;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647,
  int = (n) => Math.floor(rnd() * n);
// A world can be put away and taken out again.
const w = new World(L, start ? { from: start } : {}),
  pl = w.players[0];
const KEEP = ['t', 'rolls', 'nid', 'over', 'upside'],
  copy = (o) => {
    const c = {};
    for (const k in o) {
      const v = o[k];
      c[k] = v && typeof v === 'object' ? (k === 'on' ? { nid: v.nid } : k === 'w' || k === 'pull' ? null : structuredClone(v)) : v;
    }
    return c;
  };
const save = () => ({
    ...Object.fromEntries(KEEP.map((k) => [k, w[k]])),
    halt: [...w.halt],
    solved: [...w.solved],
    woke: [...w.woke],
    g: w.g.slice(),
    jets: w.jets.map((j) => j.on),
    things: w.things.map(copy),
    p: copy(pl),
    at: w.at,
  }),
  load = (s) => {
    for (const k of KEEP) w[k] = s[k];
    w.halt = new Set(s.halt);
    w.solved = new Set(s.solved);
    w.woke = [...s.woke];
    w.g = s.g.slice();
    w.jets.forEach((j, i) => (j.on = s.jets[i]));
    w.things = s.things.map((o) => ({ ...o }));
    w.lamps = w.things.filter((o) => o.t === 'lamp');
    for (const k in s.p) if (k !== 'w') pl[k] = s.p[k] && typeof s.p[k] === 'object' ? { ...s.p[k] } : s.p[k];
    pl.w = w;
    pl.on = s.p.on ? w.things.find((o) => o.nid === s.p.on.nid) || null : null;
    w.shots = [];
    w.at = s.at;
    w.boss = null;
    w.locked = null;
    w.froze = 0;
    w.shut = false;
  };
let dead = false;
pl.hurt = function () {
  dead = true;
  return true;
};
w.wakeUp = () => {};
w.beaten = true;
const cell = () =>
  `${Math.floor(pl.x / 72)},${Math.floor(pl.y / 72)},${pl.ground ? 1 : 0},${pl.dbl ? 1 : 0},${[...w.halt].sort().join('.')},${w.solved.size},${w.woke.length},${w.jets.map((j) => +j.on).join('')}`;
const arch = new Map(),
  list = [];
const put = (cost) => {
  const k = cell(),
    was = arch.get(k);
  if (was) {
    if (cost < was.cost) {
      was.s = save();
      was.cost = cost;
    }
    return;
  }
  const e = { s: save(), n: 0, cost };
  arch.set(k, e);
  list.push(e);
};
for (let i = 0; i < 20; i++) w.step([BLANK]);
put(0);
const goals = L.things.filter((o) => ['pearl', 'clam', 'chest', 'gate'].includes(o.t)).map((o) => ({ ...o, hit: null })),
  t0 = Date.now();
let far = 0,
  runs = 0;
while (Date.now() - t0 < secs * 1000 && goals.some((o) => o.hit === null)) {
  runs++;
  let e = list[int(list.length)];
  for (let i = 0; i < 3; i++) {
    const q = list[int(list.length)];
    if (q.n / 2 < e.n) e = q;
  }
  if (rnd() < 0.35) {
    let b = list[list.length - 1 - int(Math.min(60, list.length))];
    if (b.n < 40) e = b;
  }
  e.n++;
  load(e.s);
  dead = false;
  let cost = e.cost,
    dir = rnd() < 0.75 ? 'r' : 'l';
  for (let m = 0; m < 12 && !dead; m++) {
    if (rnd() < 0.25) dir = rnd() < 0.7 ? 'r' : 'l';
    const k = {
        ...BLANK,
        [dir]: rnd() < 0.88 ? 1 : 0,
        jump: rnd() < 0.6 ? 1 : 0,
        spin: rnd() < 0.08 ? 1 : 0,
        shot: rnd() < 0.05 ? 1 : 0,
        d: rnd() < 0.05 ? 1 : 0,
        u: pl.wet && rnd() < 0.4 ? 1 : 0,
      },
      n = 4 + int(26);
    for (let i = 0; i < n && !dead; i++) {
      w.step([k]);
      w.events.length = 0;
    }
    if (dead || pl.out || (w.over && !goals.some((o) => o.t === 'gate'))) break;
    cost += n * DT;
    for (const o of goals) if (o.hit === null && Math.abs(o.x - pl.x) < 40 && pl.y > o.y - 60 && pl.y - 80 < o.y) o.hit = cost;
    far = Math.max(far, pl.x / T);
    if (w.over) break;
    put(cost);
  }
}
for (const o of goals)
  console.log(
    o.hit === null ? 'NOT REACHED' : 'reached',
    o.t,
    o.gives || o.n || '',
    (o.x / T).toFixed(1),
    (o.y / T).toFixed(1),
    o.hit === null ? '' : `after ${o.hit.toFixed(0)} s`,
  );
console.log(`${list.length} places, ${runs} runs, as far as ${far.toFixed(0)} of ${L.W}, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
