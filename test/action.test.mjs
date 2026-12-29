import { flat as oneLine } from './source.mjs';
// The action game: does she move the way she should, and can somebody who only follows simple rules win?
import { World, DT, T, FEEL, BLANK, bossBody, ROCK } from '../action/sim.js';
import { build } from '../action/lowtide.js';
import { build2 } from '../action/jelly.js';
import { build3 } from '../action/rush.js';
import { build4 } from '../action/unlit.js';
import { build5 } from '../action/pipes.js';
import { build6 } from '../action/othersea.js';
import { build7 } from '../action/weather.js';
import { build8 } from '../action/night.js';
import { build9 } from '../action/moon.js';
const L0 = build;
let bad = 0,
  n = 0;
const say = (ok, what) => {
  n++;
  if (!ok) {
    bad++;
    console.log('BAD ', what);
  }
};
const flat = (things = [], more = {}) => {
  const W = 60,
    H = 20,
    g = new Uint8Array(W * H);
  for (let x = 0; x < W; x++) for (let y = 15; y < H; y++) g[y * W + x] = ROCK;
  return { W, H, g, wet: new Uint8Array(W * H), things, flows: [], marks: [], start: { x: 10 * T, y: 15 * T }, ...more };
};
const world = (...a) => new World(flat(...a)),
  run = (w, s, keys = {}) => {
    for (let i = 0; i < s / DT; i++) w.step([typeof keys === 'function' ? keys(w.players[0], w, i) : { ...BLANK, ...keys }]);
    return w.players[0];
  };
// moving
{
  const w = world(),
    p = run(w, 0.12, { r: 1 });
  say(p.vx > FEEL.run * 0.95, `full speed in 0.12 seconds, got ${p.vx}`);
  run(w, 0.1);
  say(Math.abs(p.vx) < 5, `stops in 0.1 seconds, got ${p.vx}`);
  run(w, 0.3, { r: 1 });
  run(w, 0.12, { l: 1 });
  say(p.vx < -FEEL.run * 0.7, 'turns around quickly');
}
const height = (hold, twice) => {
  const w = world(),
    y = w.players[0].y;
  run(w, 0.05);
  let top = y,
    t = 0,
    again = false;
  for (let i = 0; i < 200; i++) {
    const p = w.players[0],
      j = twice && i > 44 ? 1 : i * DT < hold ? 1 : 0;
    w.step([{ ...BLANK, jump: twice && i > 40 && i <= 44 ? 0 : j }]);
    top = Math.min(top, p.y);
    if (p.ground && i > 20 && !t) t = i * DT;
  }
  return [(y - top) / T, t];
};
{
  const [full, air] = height(9),
    [tap] = height(0.03),
    [two] = height(9, true);
  say(full > 2.6 && full < 3.6, `a full jump clears nearly three blocks: ${full.toFixed(2)}`);
  say(tap < full * 0.6, `a tap is a small hop: ${tap.toFixed(2)}`);
  say(two > full + 1.6, `twice goes higher: ${two.toFixed(2)}`);
  say(air < 0.85, `not floaty: ${air.toFixed(2)} s`);
  console.log(`jump ${full.toFixed(2)} blocks in ${air.toFixed(2)} s, tap ${tap.toFixed(2)}, double ${two.toFixed(2)}`);
}
{
  const L = flat();
  for (let x = 14; x < 20; x++) for (let y = 15; y < 20; y++) L.g[y * L.W + x] = 0;
  const w = new World(L),
    p = w.players[0];
  let off = 0;
  for (let i = 0; i < 200 && !off; i++) {
    w.step([{ ...BLANK, r: 1 }]);
    if (!p.ground && i > 5) off = 1;
  }
  run(w, 0.06, { r: 1 });
  run(w, 0.02, { r: 1, jump: 1 });
  say(p.vy < -500 && p.dbl, 'a jump just after the edge still counts, and keeps the second jump');
}
{
  const w = world(),
    p = w.players[0];
  run(w, 0.1);
  run(w, 0.3, { jump: 1 });
  p.dbl = false;
  run(w, 0.02);
  let i = 0;
  while (p.y < 15 * T - 50 && i++ < 200) w.step([BLANK]);
  w.step([{ ...BLANK, jump: 1 }]);
  run(w, 0.12, { jump: 1 });
  say(p.vy < -300, 'a jump pressed just before landing still counts');
}
// spinning
{
  const w = world([{ t: 'crab', x: 11.6 * T, y: 15 * T, speed: 0.001 }]);
  w.step([{ ...BLANK, spin: 1 }]);
  say(!w.things.some((o) => o.t === 'crab'), 'the spin hits on its very first step');
}
{
  const w = world(),
    p = run(w, 0.3, { r: 1 }),
    v = p.vx;
  run(w, 0.1, { r: 1, spin: 1 });
  say(p.vx >= v - 1, 'the spin never slows her down');
}
{
  const w = world([
    { t: 'crab', x: 8.4 * T, y: 15 * T, speed: 0.001 },
    { t: 'crab', x: 11.6 * T, y: 15 * T, speed: 0.001 },
  ]);
  run(w, 0.1, { spin: 1 });
  say(!w.things.some((o) => o.t === 'crab'), 'the spin goes all the way round');
}
// what you see is what you hit: the edge of the picture is the edge of the reach
for (const [gap, hits] of [
  [FEEL.spinR - 4, true],
  [FEEL.spinR + 5, false],
]) {
  const w = world([{ t: 'crab', x: 10 * T + gap + 26, y: 15 * T, speed: 0.001 }]);
  w.step([{ ...BLANK, spin: 1 }]);
  say(w.things.some((o) => o.t === 'crab') !== hits, `a crab ${gap} away is ${hits ? 'hit' : 'missed'}`);
}
{
  const w = world([{ t: 'crab', x: 10 * T, y: 15 * T, speed: 0.001 }]),
    p = w.players[0];
  p.y -= 150;
  run(w, 0.03);
  w.step([{ ...BLANK, d: 1 }]);
  say(p.dive && p.poise > 0 && Math.abs(p.vy) < 60, 'down in the air stops her for a moment first');
  run(w, FEEL.poise + 0.02, { d: 1 });
  say(p.vy >= FEEL.drop, 'and then she drops');
  run(w, 0.3, { d: 1 });
  say(!w.things.some((o) => o.t === 'crab') && p.hearts === 5, 'and she lands on whoever is there');
}
{
  const w = new World(flat()),
    p = w.players[0];
  run(w, 0.1);
  run(w, 0.12, { jump: 1 });
  w.step([{ ...BLANK, d: 1 }]);
  run(w, 0.1, { d: 1 });
  say(!p.dive, 'no drop from just off the ground');
  run(w, 1);
  let n = 0;
  run(w, 0.36, { jump: 1 });
  run(w, 0.02);
  w.step([{ ...BLANK, d: 1 }]);
  say(p.dive, `a drop from the top of a full jump, ${(15 * T - p.y) / T} blocks up`);
}
{
  const L = flat();
  for (let x = 8; x < 13; x++) L.g[11 * L.W + x] = 2;
  const w = new World(L),
    p = w.players[0];
  p.y = 11 * T;
  run(w, 0.05, { d: 1 });
  run(w, 0.1, { d: 1, jump: 1 });
  say(!p.dive && p.y > 11 * T + 2, 'letting herself down through a ledge is not a drop');
}
{
  const w = world();
  let n = 0;
  for (let i = 0; i < 0.3 / DT; i++) {
    w.step([{ ...BLANK, shot: Math.floor(i / 5) % 2 }]);
    for (const e of w.events.splice(0)) if (e.e === 'blow') n++;
  }
  say(n === 3, `three quick bubbles in 0.3 seconds, got ${n}`);
}
{
  const w = world([{ t: 'gate', x: 14 * T, y: 15 * T }]),
    p = run(w, 2.5, { r: 1 });
  say(w.shut && Math.abs(p.x - 14 * T) < 10, 'she goes in at the door and it shuts behind her');
}
{
  const w = world([{ t: 'barnacle', x: 18 * T, y: 15 * T }]);
  let back = false;
  run(w, 6, (p, w) => {
    const s = w.shots.find((s) => !s.ours && Math.abs(s.x - p.x) < 80);
    for (const e of w.events.splice(0)) if (e.e === 'knock') back = true;
    return { ...BLANK, spin: s ? 1 : 0 };
  });
  say(back && !w.things.some((o) => o.t === 'barnacle'), 'a pebble goes back and lands on the one who spat it');
  say(w.players[0].hearts === 5, 'and she is not hurt');
}
{
  const w = world([{ t: 'crab', x: 14 * T, y: 15 * T, speed: 0.001 }]);
  run(w, 0.02, { shot: 1 });
  run(w, 0.6);
  say(w.things[0].bub > 0, 'a bubble catches a crab');
}
{
  const w = world([
      { t: 'clam', x: 13 * T, y: 15 * T },
      { t: 'crab', x: 20 * T, y: 15 * T },
    ]),
    p = run(w, 0.6, { r: 1 });
  say(w.at.x === 13 * T, 'a clam is a safe place');
  p.hearts = 1;
  p.hurt(1);
  run(w, 2.2);
  say(Math.abs(p.x - 13 * T) < 4 && p.hearts === p.max, 'running out of hearts takes her back to the clam, with all of them');
}
// coral never holds on to anybody: wherever she falls on it, two hearts later at most she is standing somewhere safe
for (const [name, b] of [
  ['Low Tide', L0],
  ['Jelly Works', build2],
  ['The Rush', build3],
  ['Unlit', build4],
  ['Pipes', build5],
  ['The Other Sea', build6],
  ['The Weather', build7],
  ['The Night Shift', build8],
  ['The Moon', build9],
]) {
  const L = b(),
    W = L.W;
  for (let x = 1; x < W - 1; x += 1)
    for (let y = 3; y < L.H; y++) {
      const at = (q, r) => L.g[r * W + q];
      if (at(x, y) !== 3 || at(x, y - 1) || !at(x, y + 1) || at(x, y + 1) === 3 || L.wet[y * W + x]) continue;
      if (x % 3 && at(x - 1, y) === 3 && at(x + 1, y) === 3) continue;
      const w = new World(L),
        p = w.players[0];
      w.things = [];
      w.jets && w.jets.forEach((j) => (j.on = j.start));
      p.home = { x: L.start.x, y: L.start.y, fl: false };
      p.x = (x + 0.5) * T;
      p.y = (y - 1) * T;
      const h = p.hearts;
      let ok = false;
      for (let i = 0; i < 9 / DT && !ok; i++) {
        w.step([{ ...BLANK, jump: Math.floor(i / 9) % 3 === 0 ? 1 : 0 }]);
        ok =
          p.ground &&
          !p.out &&
          at(Math.floor(p.x / T), Math.floor((p.y + 4) / T)) === ROCK &&
          at(Math.floor(p.x / T), Math.floor((p.y - 6) / T)) !== 3;
      }
      say(
        (ok || p.y < (y - 3) * T) && h - p.hearts <= 2,
        `${name}: the coral at ${x}, ${y} lets go of her (${h - p.hearts} hearts, ${ok ? 'out' : 'still in it'})`,
      );
    }
}
// coming back: every clam is a good place to start from
for (const [name, b] of [
  ['Low Tide', L0],
  ['Jelly Works', build2],
  ['The Rush', build3],
  ['Unlit', build4],
  ['Pipes', build5],
  ['The Other Sea', build6],
  ['The Weather', build7],
  ['The Night Shift', build8],
  ['The Moon', build9],
]) {
  const L = b();
  L.clams.forEach((c, i) => {
    const w = new World(L, { from: { x: c.x, y: c.y } }),
      p = w.players[0];
    run(w, 1);
    say(
      p.hearts >= p.max - 1 && Math.hypot(p.x - c.x, p.y - c.y) < 160,
      `${name}: she can start at clam ${i + 1} (${Math.round(p.x - c.x)}, ${Math.round(p.y - c.y)})`,
    );
  });
}
// the elevator that left without her: a spin beside the bucket brings it back down
{
  const w = new World(build2()),
    p = w.players[0],
    k = w.things.find((o) => o.t === 'bucket'),
    o = w.things.find((q) => q.t === 'pan');
  w.things = w.things.filter((q) => q.t !== 'blob' && q.t !== 'spout');
  k.n = 5;
  p.x = 224 * T;
  p.y = 19 * T;
  run(w, 8);
  const up = o.y;
  say(up < 8 * T, 'five of them send the lift to the top');
  for (let i = 0; i < 3; i++) {
    w.step([{ ...BLANK, spin: 1 }]);
    run(w, 0.6);
  }
  say(k.n === 2, `three spins, three fewer (${k.n})`);
  run(w, 6);
  say(o.y > up + 9 * T, 'and the lift comes back');
}
// what she wears
{
  const MAIN =
      oneLine('action/main.js') +
      oneLine('machine/main.js').replaceAll('count1(', 'count(') +
      (
        await Promise.all(
          ['math/main.js', 'mystery/main.js'].map(async (f) =>
            oneLine(f)
              .match(/feats: \{[^}]*\}/)[0]
              .replace(/\w+: ('\w+')/g, 'count($1'),
          ),
        )
      ).join('') +
      (
        await Promise.all(
          [
            'js/main.js',
            'code/main.js',
            'code/bench.js',
            'submarine/main.js',
            'reef/main.js',
            'story/main.js',
            'two/main.js',
            'merpal/main.js',
            'inside/main.js',
            'tradewind/main.js',
            'young/kit.js',
          ].map(async (f) => oneLine(f)),
        )
      )
        .join('')
        .replaceAll('count1(', 'count('),
    { HAIRSTYLES, PATTERNS, FINS } = await import('../js/rig.js');
  const { THINGS, SLOTS, drawThing, drawGlove } = await import('../js/wardrobe.js'),
    found = [
      ...L0().things,
      ...build2().things,
      ...build3().things,
      ...build4().things,
      ...build5().things,
      ...build6().things,
      ...build7().things,
      ...build8().things,
      ...build9().things,
    ]
      .filter((o) => o.t === 'chest')
      .map((o) => o.gives);
  for (const [k, t] of Object.entries(THINGS)) {
    say(
      SLOTS[t.slot] &&
        t.name &&
        t.perk &&
        t.where &&
        (t.feat ||
          ['style', 'pattern', 'fin'].includes(t.slot) ||
          (t.glove && drawGlove(k, {}, 1).length > 50) ||
          drawThing(k, { hair: '#123456' }).length > 50),
      `${k} is complete`,
    );
    say(
      new RegExp(`'\\d-1': '${k}'`).test(MAIN) ||
        (t.world && !t.feat) ||
        found.includes(k) ||
        (t.feat?.length === 2 && new RegExp(`count\\('${t.feat[0]}'`).test(MAIN)),
      `${k} can be found somewhere`,
    );
    if (t.slot === 'hands') say(!!t.glove, `${k} is a glove`);
    if (['style', 'pattern', 'fin'].includes(t.slot))
      say({ style: HAIRSTYLES, pattern: PATTERNS, fin: FINS }[t.slot].includes(k), `${k} can be drawn`);
  }
  for (const [slot, l] of [
    ['style', HAIRSTYLES],
    ['pattern', PATTERNS],
    ['fin', FINS],
  ])
    say(l.filter((k) => !THINGS[k]).length <= 3, `no more than three to begin with: ${slot}`);
  say(drawThing('constructor', {}) === '' && drawThing(null, {}) === '' && drawThing({}, {}) === '', 'a made-up thing draws nothing');
}
{
  const w = new World(flat([{ t: 'crab', x: 10 * T + FEEL.spinR + 15 + 26, y: 15 * T, speed: 0.001 }]), {
    players: [{ reach: FEEL.spinR + 22, clip: 4 }],
  });
  say(w.players[0].ammo === 4, 'cat ears carry one more bubble');
  w.step([{ ...BLANK, spin: 1 }]);
  say(!w.things.some((o) => o.t === 'crab'), 'a fox tail reaches further');
}
// the level
const L = build();
say(L.g.length === L.W * L.H && L.pearls === 5, 'the level is whole');
for (const o of L.things) {
  const c = Math.floor(o.x / T),
    r = Math.floor(o.y / T);
  say(c >= 0 && c < L.W && r >= 0 && r <= L.H, `${o.t} is inside the level`);
  if (['crab', 'clam', 'chest', 'npc', 'gate', 'barnacle', 'sponge', 'urchin'].includes(o.t))
    say(L.g[Math.min(L.H - 1, r) * L.W + c] > 0 && L.g[(r - 1) * L.W + c] === 0, `${o.t} at ${c},${r} stands on something`);
}
for (const m of L.marks)
  if (!['biscuit', 'knock'].includes(m.who))
    say(
      L.things.some((o) => o.t === 'npc' && o.who === m.who && Math.abs(o.x / T - m.at[0]) < 1.5),
      `${m.who} is there to say it`,
    );
// the sleeping statues: the right order opens the door, a wrong one puts them all back to sleep, and it stays open for good
for (const seed of [1, 2, 3]) {
  const w = new World(L, { seed }),
    st = w.order.map((k) => w.things.find((o) => o.t === 'statue' && o.k === k)),
    door = () => w.g.includes(6);
  w.tap(st[0]);
  w.tap(st[2]);
  say(!w.woke.length && w.miss > 0 && door(), 'a wrong statue sends them all back to sleep');
  st.forEach((o) => w.tap(o));
  say(w.solved.has('statues') && !door(), 'the right order opens the door');
  w.back(w.players[0]);
  say(!door(), 'and it stays open');
  say(L.g.includes(6), 'but not in the next game');
}
say(new Set([1, 2, 3, 4, 5, 6, 7, 8].map((seed) => new World(L, { seed }).order.join())).size > 3, 'the order is different each time');
// the tide: the lever moves the water, the barrels ride on it, and nobody gets stuck inside them
{
  const w = new World(L),
    z = L.tide,
    p = w.players[0],
    lever = w.things.find((o) => o.t === 'lever'),
    mid = (z.float.x + 1) * T;
  w.boss = null;
  p.x = mid;
  p.y = 21 * T - 2;
  run(w, 0.3);
  say(p.ground && Math.abs(p.y - 21 * T) < 2, `stands on the barrels, at ${p.y / T}`);
  w.tap(lever);
  run(w, 2.5);
  say(w.isWet(z.x0 * T + 60, 20 * T) && Math.abs(p.y - 11 * T) < 3 && p.ground, `and rides them up, to ${p.y / T}`);
  w.tap(lever);
  run(w, 3);
  say(!w.isWet(z.x0 * T + 60, 20 * T) && p.y > 20 * T, 'and down again');
  p.x = z.float.x * T - 10;
  p.y = 15 * T;
  w.tap(lever);
  run(w, 2.5);
  say(!w.solid(Math.floor(p.x / T), Math.floor((p.y - 30) / T)), 'and is never left inside them');
}
// Claude, against somebody careful (dodges, then hits when he is stuck) and somebody who only mashes
function fight(style, seed, L = L0()) {
  const w = new World(L, { from: { x: L.boss.wake - T, y: 19 * T } }),
    p = w.players[0];
  w.rolls = seed;
  let lost = 0,
    hits = 0,
    t = 0,
    was = {},
    clinks = 0;
  const from = {};
  const slow = style.slow || 0,
    memory = [];
  for (; t < 240 && !w.beaten; t += DT) {
    const b = w.boss,
      k = { ...BLANK };
    let see = b ? { x: b.x, st: b.st, soft: b.soft, face: b.face, vx: b.vx, tm: b.tm } : null;
    memory.push([
      see,
      w.shots.map((s) => ({ ...s })),
      w.things.filter((o) => o.t === 'wave' || o.t === 'crab' || o.t === 'blob').map((o) => ({ ...o })),
    ]);
    if (memory.length > slow / DT + 1) memory.shift();
    const [q, shots, waves] = structuredClone(memory[0]);
    if (q?.st === 'roll') q.x += q.vx * slow;
    for (const s of shots) {
      s.x += s.vx * slow;
      s.y += s.vy * slow;
    }
    for (const v of waves) v.x += (v.t === 'wave' ? 350 : v.speed || 0) * v.face * slow;
    if (!q) k.r = p.x < L.boss.wake + 3 * T ? 1 : 0;
    else if (style.mash) {
      k[q.x > p.x ? 'r' : 'l'] = 1;
      k.spin = Math.floor(t * 5) % 2;
      k.jump = Math.floor(t * 1.3) % 3 === 0 ? 1 : 0;
    } else {
      const d = q.x - p.x,
        away = d > 0 ? 'l' : 'r',
        near = d > 0 ? 'r' : 'l',
        lo = (L.boss.wall[0] + 1) * T,
        hi = L.boss.wall[1] * T;
      if (q.soft) {
        if (Math.abs(d) > 130) k[near] = 1;
        else k.spin = Math.floor(t * 7) % 2;
      } else if (q.st === 'roll') {
        const come = Math.sign(q.vx) === Math.sign(p.x - q.x),
          g = Math.abs(d) / Math.abs(q.vx);
        if (come && Math.abs(d) < 225) {
          k.jump = 1;
          k[near] = 1;
        }
        if (!p.ground && p.vy > -120 && p.dbl) k.jump = was.jump ? 0 : 1;
      } else if (q.st === 'hop' || q.st === 'puddle' || q.st === 'burst') {
        const run1 = Math.abs(d) < 420;
        if (run1) {
          if (p.x < lo + 90) w.dir = 'r';
          else if (p.x > hi - 90) w.dir = 'l';
          else if (!w.dir || Math.abs(d) > 300) w.dir = away;
          k[w.dir] = 1;
        } else w.dir = null;
      } else {
        w.dir = null;
        if (Math.abs(d) < 330 && p.x > lo + 60 && p.x < hi - 60) k[away] = 1;
        else if (Math.abs(d) > 480) k[near] = 1;
      }
      const s = shots.find((s) => !s.ours && Math.hypot(s.x - p.x, s.y - p.y + 40) < 125);
      if (s) k.spin = was.spin ? 0 : 1;
      const v = waves.find((o) => o.t === 'wave' && Math.abs(o.x - p.x) < 135 && Math.sign(o.face) === Math.sign(p.x - o.x));
      if (v && p.ground) k.jump = 1;
      const c = waves.find((o) => o.t !== 'wave' && Math.abs(o.x - p.x) < 100);
      if (c) k.spin = was.spin ? 0 : 1;
      if (p.vy < 0 && was.jump) k.jump = 1;
    }
    was = k;
    w.step([k]);
    for (const e of w.events.splice(0)) {
      if (e.e === 'calm') lost++;
      if (e.e === 'ouch') {
        hits++;
        const y = w.boss ? w.boss.st : 'none',
          z = w.things.some((o) => o.t === 'wave' && Math.abs(o.x - p.x) < 60)
            ? '+wave'
            : w.shots.some((q) => !q.ours && Math.hypot(q.x - p.x, q.y - p.y + 40) < 80)
              ? '+rock'
              : w.things.some((o) => o.t === 'crab' && Math.abs(o.x - p.x) < 60)
                ? '+crab'
                : '';
        from[y + z] = (from[y + z] || 0) + 1;
      }
      if (e.e === 'clink') clinks++;
    }
  }
  for (let i = 0; i < 5 / DT; i++) w.step([BLANK]);
  return { won: !!w.beaten, t: Math.round(t), lost, hits, from, clinks, open: !w.locked && !w.boss };
}
for (const [name, style] of [
  ['quick', {}],
  ['ordinary (0.25 s to react)', { slow: 0.25 }],
  ['slow (0.33 s to react)', { slow: 0.33 }],
  ['very slow (0.4 s to react)', { slow: 0.4, may: true }],
  ['mashing', { mash: true }],
]) {
  const r = fight(style, 11);
  console.log(`Claude vs ${name}:`, JSON.stringify(r));
  if (!style.mash && !style.may) say(r.won && r.open, `${name} player wins`);
}
// nuts that she sends back always find him, from wherever she hits them
for (const [px, up, rock] of [
  [-420, 0, 60],
  [-420, 150, 40],
  [380, 200, 90],
  [-150, 40, 100],
  [300, 90, 30],
]) {
  const w = new World(L),
    p = w.players[0];
  p.x = L.boss.x + px;
  p.y = L.boss.y;
  run(w, 2.2);
  const b = w.boss;
  b.st = 'walk';
  b.tm = 0;
  b.wait = 9;
  b.soft = false;
  const hp = b.hp;
  p.y = L.boss.y - up;
  p.vy = 0;
  p.x = b.x + px;
  w.shots.push({
    kind: 'rock',
    x: p.x - Math.sign(px) * 40,
    y: p.y - 42 - rock + 40,
    w: 38,
    h: 38,
    vx: Math.sign(px) * 100,
    vy: 0,
    g: 1250,
    age: 0,
  });
  w.step([{ ...BLANK, spin: 1 }]);
  run(w, 1.2);
  say(b.hp === hp - 1, `a nut hit ${up} up and ${px} away lands on him`);
}
// secrets
{
  const w = new World(L),
    p = w.players[0],
    c = w.things.find((o) => o.gives === 'clamhat');
  w.boss = null;
  const stand = () => {
    p.x = c.x;
    p.y = c.y - 2;
    p.vy = 0;
  };
  stand();
  run(w, 0.3);
  say(!c.open, 'the clam stays shut on dry land');
  w.tide.high = true;
  run(w, 2);
  stand();
  run(w, 0.1);
  say(c.open, 'and opens under water');
}
{
  const w = new World(L),
    p = w.players[0],
    tap = (k) => w.tap({ t: 'statue', k, x: 0, y: 0 }),
    c = w.things.find((o) => o.gives === 'nightcap');
  p.x = c.x;
  p.y = c.y;
  run(w, 0.1);
  say(!c.open, 'nothing is there yet');
  w.order.forEach(tap);
  say(w.solved.has('statues'), 'awake');
  w.order.forEach(tap);
  say(!w.solved.has('night'), 'the same order does not put them to bed');
  [...w.order].reverse().forEach(tap);
  say(w.solved.has('night'), 'the other way around does');
  run(w, 0.1);
  say(c.open, 'and there is a chest');
}
{
  const w = new World(L),
    p = w.players[0],
    m = w.things.find((o) => o.t === 'mail');
  for (let i = 0; i < 3; i++) w.tap(m);
  say(w.solved.has('mail'), 'three knocks open the mailbox');
  void p;
}
{
  // riding the barrels up to the hole near the ceiling: hit the lever on the run, and jump
  let ups = 0;
  for (const s0 of [252.4, 253, 253.6])
    for (const j0 of [255.4, 255.8, 256.2]) {
      const w = new World(L),
        p = w.players[0],
        z = w.tide,
        at = (c) => (c + 36) * T;
      w.boss = null;
      p.x = at(249.4);
      p.y = 14 * T;
      let up = 0;
      run(w, 6, (q) => {
        const on = q.ground && q.x > at(259.9) && q.y < 21.5 * T,
          top = z.y / T - 5;
        if (q.x > at(262) && q.y < 8.3 * T && q.ground) up = 1;
        const jump =
          (q.x > at(j0) && q.x < at(j0 + 0.8) && q.y < 14.1 * T) ||
          (q.x > at(258) && q.x < at(258.6)) ||
          (q.x > at(259.9) && top < 11.1 && (on || q.vy < -200 || (q.vy > -150 && q.dbl)));
        return { ...BLANK, r: q.x < at(260.8) || top < 11.1 ? 1 : 0, spin: q.x > at(s0) && q.x < at(s0 + 0.5) ? 1 : 0, jump: jump ? 1 : 0 };
      });
      ups += up && w.got.chests.has('tidal') ? 1 : 0;
    }
  say(ups >= 5, `the ride up on the barrels works, without having to be perfect (${ups} of 9)`);
}
// the Jellyworks
{
  const J = build2();
  say(J.g.length === J.W * J.H && J.pearls === 5, 'the Jellyworks is whole');
  for (const [name, style] of [
    ['quick', {}],
    ['ordinary (0.25 s to react)', { slow: 0.25 }],
    ['slow (0.33 s to react)', { slow: 0.33 }],
    ['very slow', { slow: 0.4, may: true }],
    ['mashing', { mash: true }],
  ]) {
    const r = fight(style, 11, J);
    console.log(`Gary vs ${name}:`, JSON.stringify(r));
    if (!style.mash && !style.may) say(r.won && r.open, `${name} player beats Gary`);
  }
  {
    const w = new World(J),
      p = w.players[0];
    let top = 99;
    p.x = 26.5 * T;
    p.y = 15 * T;
    run(w, 1.4, (q) => {
      top = Math.min(top, q.vy < 0 ? q.y : 9999);
      return BLANK;
    });
    say(top < 17.5 * T, `jelly throws her back, to ${(top / T).toFixed(1)}`);
  }
  {
    const w = new World(J),
      p = w.players[0];
    let top = 9999,
      t = 0;
    p.x = 26.5 * T;
    p.y = 14.5 * T;
    run(w, 1.6, (q) => {
      t++;
      if (q.vy < 0) top = Math.min(top, q.y);
      return { ...BLANK, d: t < 4 ? 1 : 0 };
    });
    say(top < 12 * T, `and a drop throws her much higher, to ${(top / T).toFixed(1)}`);
  }
  // valves
  {
    const w = new World(J),
      V = w.things.filter((o) => o.t === 'valve' && o.k < 4),
      ok = [];
    for (let m = 0; m < 16; m++) {
      for (const j of w.jets) j.on = j.start;
      V.forEach((v, i) => (m >> i) & 1 && w.tap(v));
      if (w.jets.filter((j) => j.k < 4).every((j) => j.on)) ok.push(V.filter((_, i) => (m >> i) & 1).length);
    }
    say(ok.length && Math.min(...ok) === 2, `the steam room can be solved, in ${Math.min(...ok)} turns`);
  }
  // the bucket
  {
    const w = new World(J),
      p = w.players[0],
      k = w.things.find((o) => o.t === 'bucket'),
      o = w.things.find((q) => q.t === 'pan');
    p.x = 224 * T;
    p.y = 19 * T;
    run(w, 60, (q) => ({
      ...BLANK,
      jump: w.things.some((b) => b.t === 'blob' && Math.abs(b.x - q.x) < 90) ? 1 : 0,
      r: q.x < 223.5 * T ? 1 : 0,
      l: q.x > 226 * T ? 1 : 0,
    }));
    say(k.n >= 3, `jellies fall into the bucket by themselves (${k.n})`);
    const n = k.n;
    k.n = 2;
    o.y = o.y0;
    p.x = o.x;
    p.y = o.y;
    p.hearts = 5;
    run(w, 2.5);
    say(p.y > 18 * T, 'two are not enough to lift her');
    k.n = 3;
    w.things = w.things.filter((q) => q.t !== 'blob');
    p.x = o.x;
    p.y = o.y;
    p.on = o;
    run(w, 6);
    say(p.y < 8.6 * T, `three lift her up to the way out (${(p.y / T).toFixed(1)})`);
    k.n = 5;
    run(w, 4);
    say(p.y < 3 * T, `and five, right up to the attic (${(p.y / T).toFixed(1)})`);
    void n;
  }
  // the stamp that goes up
  {
    const w = new World(J),
      p = w.players[0],
      o = w.things.find((q) => q.t === 'stamp' && q.ride);
    w.things = w.things.filter((q) => q.t !== 'blob' && q.t !== 'crab');
    let up = 99,
      tm = 0;
    while (o.st !== 'low' && tm++ < 2000) w.step([BLANK]);
    p.x = o.x;
    p.y = o.y - o.h - 4;
    p.vy = 0;
    run(w, 5, (q) => {
      up = Math.min(up, q.y / T);
      return { ...BLANK, r: q.y < 5.4 * T ? 1 : 0, jump: q.y < 5.6 * T && q.y > 4 * T ? 1 : 0 };
    });
    say(w.got.chests.has('pigtails'), `riding the stamp gets her to the chest (up to ${up.toFixed(1)})`);
  }
}
// Rush Hour
{
  const R = build3();
  say(R.pearls === 5 && R.g.length === R.W * R.H, 'Rush Hour is whole');
  // Stop the buses at the right heights, and climb them. dir 1: the way out. dir -1: the chest that most people never reach.
  const stairs = (dir) => {
    const w = new World(R),
      p = w.players[0],
      B = w.things.filter((o) => o.t === 'bus'),
      Q = w.things.filter((o) => o.t === 'light' && o.flips.some((k) => k > 10)),
      order = dir > 0 ? B : [...B].reverse(),
      want = [15, 11.3, 7.6];
    w.boss = null;
    const near = (k) => {
      const b = B[k],
        t = want[order.indexOf(b)] * T;
      for (let i = 0; i < 60 / DT && Math.abs(b.y - t) > 18; i++) w.step([BLANK]);
    };
    p.x = 128 * T;
    p.y = 19 * T;
    near(0);
    w.tap(Q[0]);
    near(2);
    w.tap(Q[2]);
    near(1);
    if (!w.halt.has(12)) w.tap(Q[1]);
    else {
      w.tap(Q[1]);
      near(1);
      w.tap(Q[1]);
    }
    if (![11, 12, 13].every((k) => w.halt.has(k))) return 'not all stopped';
    p.x = order[0].x - dir * 150;
    p.y = 19 * T;
    run(w, 0.1);
    let y = 0;
    for (const [x, top] of [...order.map((o) => [o.x, o.y]), dir > 0 ? [151 * T, 6 * T] : [126 * T, 6 * T]]) {
      let t = 0;
      while (t < 3 && !(p.ground && Math.abs(p.y - top) < 6)) {
        const d = x - p.x,
          j = p.ground ? t > 0.05 : p.vy < -80 || (p.dbl && p.vy > -40);
        w.step([{ ...BLANK, r: d > 20 ? 1 : 0, l: d < -20 ? 1 : 0, jump: j ? 1 : 0 }]);
        if (p.vy > -80 && p.dbl) w.step([BLANK]);
        t += DT;
      }
      y = p.y / T;
      if (Math.abs(p.y - top) > 6) return `stuck at ${y.toFixed(1)}`;
    }
    return true;
  };
  const up = stairs(1),
    back = stairs(-1);
  say(up === true, `three stopped buses are stairs: ${up}`);
  say(back === true, `and stairs the other way: ${back}`);
  {
    const w = new World(R),
      p = w.players[0],
      b = w.things.find((o) => o.t === 'bus');
    let y = 99;
    p.x = b.x;
    p.y = 6 * T;
    run(w, 4, (q) => {
      if (q.vy < 0) y = Math.min(y, q.y / T);
      return BLANK;
    });
    say(p.y > 18 * T, 'a moving bus takes no passengers');
  }
  // the 8:15: stand on the floor, hop up when it is coming along the floor
  const ride = (slow, seed, o = {}) => {
    const w = new World(R, { from: { x: R.boss.wake - T, y: 19 * T } }),
      p = w.players[0],
      mem = [];
    w.rolls = seed;
    let lost = 0,
      hits = 0,
      t = 0,
      was = BLANK;
    for (; t < 240 && !w.beaten; t += DT) {
      const b = w.boss;
      mem.push(b && { x: b.x, st: b.st, row: b.row, soft: b.soft, stop: b.stop });
      if (mem.length > slow / DT + 1) mem.shift();
      const q = mem[0],
        k = { ...BLANK },
        up1 = p.y < 17 * T,
        L1 = 280.5 * T,
        R1 = 291.5 * T,
        led = Math.abs(p.x - L1) < Math.abs(p.x - R1) ? L1 : R1;
      if (!q) k.r = p.x < R.boss.wake + 3 * T ? 1 : 0;
      else if (o.mash) {
        k[Math.floor(t * 0.7) % 2 ? 'l' : 'r'] = 1;
        k.jump = Math.floor(t * 2) % 2;
        k.spin = Math.floor(t * 4) % 2;
      } else {
        const go = (x, m = 24) => {
          if (x - p.x > m) k.r = 1;
          else if (p.x - x > m) k.l = 1;
        };
        const rush1 = ['bell', 'dash', 'brake', 'leave', 'intro'].includes(q.st);
        if (q.soft) {
          go(q.x + (p.x > q.x ? 230 : -230), 60);
          if (Math.abs(p.x - q.x) < 320 && p.y > 18 * T) k.spin = was.spin ? 0 : 1;
        } else if (rush1 && (q.row === 0 || q.st === 'leave')) {
          if (!up1) {
            go(led);
            if (Math.abs(p.x - led) < 130)
              k.jump = p.ground ? (was.jump ? 0 : 1) : p.vy < -90 ? 1 : p.dbl && p.vy > -50 ? (was.jump ? 0 : 1) : was.jump;
          }
        } else if (rush1 && q.row === 1) {
          if (up1 && p.ground) {
            k.d = 1;
            k.jump = was.jump ? 0 : 1;
          }
        }
        const c = w.things.find((z) => z.t === 'crab' && Math.abs(z.x - p.x) < 100);
        if (c) k.spin = was.spin ? 0 : 1;
      }
      was = k;
      w.step([k]);
      for (const e of w.events.splice(0)) {
        if (e.e === 'calm') lost++;
        if (e.e === 'ouch') hits++;
      }
    }
    for (let i = 0; i < 5 / DT; i++) w.step([BLANK]);
    return { won: !!w.beaten, t: Math.round(t), lost, hits, open: !w.locked && !w.boss };
  };
  for (const [name, slow, o] of [
    ['quick', 0.05],
    ['ordinary', 0.25],
    ['slow', 0.35],
    ['mashing', 0, { mash: true }],
  ]) {
    const r = ride(slow, 11, o);
    console.log(`The 8:15 vs ${name}:`, JSON.stringify(r));
    if (!o) say(r.won && r.open, `${name} player stops the 8:15`);
  }
}
// the Unlit Bit
{
  const U = build4();
  say(U.pearls === 5 && U.g.length === U.W * U.H, 'the Unlit Bit is whole');
  const stone = (w, x, y) => w.solid(x, y);
  {
    const w = new World(U),
      l = w.lamps[1];
    say(!stone(w, 30, 19), 'a shy stone is not there in the dark');
    w.tap(l);
    say(stone(w, 30, 19), 'but it is there in the light');
    w.players[0].x = 30.5 * T;
    w.players[0].y = 19.6 * T;
    say(!stone(w, 30, 19), 'and it never turns up where she is');
  }
  {
    const w = new World(U),
      l = w.lamps[4];
    say(!stone(w, 81, 13), 'a night stone hides from the light');
    w.tap(l);
    say(stone(w, 81, 13), 'and comes out in the dark');
  }
  {
    const w = new World(U),
      M = w.things.filter((o) => o.t === 'mirror'),
      sols = [];
    for (let m = 0; m < 16; m++) {
      const v = new World(U),
        N = v.things.filter((o) => o.t === 'mirror');
      N.forEach((o, i) => (m >> i) & 1 && v.tap(o));
      if (v.solved.has('bud')) sols.push(m.toString(2));
    }
    say(sols.length === 1 && sols[0] === '1110', `one way to wake the flower: ${sols}`);
    say(M.length === 4 && !w.solved.has('bud'), 'it is asleep at first');
    const v = new World(U);
    v.things
      .filter((o) => o.t === 'mirror')
      .slice(1)
      .forEach((o) => v.tap(o));
    say(!v.solid(194, 17), 'and the door opens');
  }
  {
    const w = new World(U),
      p = w.players[0];
    p.x = 63 * T;
    p.y = 17 * T;
    const o = w.things.find((q) => q.t === 'shade');
    let near = 999;
    run(w, 5, () => {
      near = Math.min(near, Math.abs(o.x - p.x));
      return BLANK;
    });
    say(near < 200, `the dark creeps up on her (${near.toFixed(0)})`);
  }
  const night = (slow, seed, o = {}) => {
    const w = new World(U, { from: { x: U.boss.wake - T, y: 19 * T } }),
      p = w.players[0],
      mem = [];
    w.rolls = seed;
    let lost = 0,
      hits = 0,
      t = 0,
      was = BLANK;
    const from = {};
    for (; t < 240 && !w.beaten; t += DT) {
      const b = w.boss;
      mem.push(b && { x: b.x, y: b.y, st: b.st, soft: b.soft, tm: b.tm, done1: b.done1, to: b.to });
      if (mem.length > slow / DT + 1) mem.shift();
      const q = mem[0],
        k = { ...BLANK },
        go = (x, m = 20) => {
          if (x - p.x > m) k.r = 1;
          else if (p.x - x > m) k.l = 1;
        },
        L = w.lamps.filter((l) => l.x > U.boss.wall[0] * T);
      if (!q) k.r = p.x < U.boss.wake + 2 * T ? 1 : 0;
      else if (o.mash) {
        k[Math.floor(t * 0.5) % 2 ? 'l' : 'r'] = 1;
        k.jump = Math.floor(t * 2) % 2;
        k.spin = Math.floor(t * 4) % 2;
      } else if (q.soft) {
        go(q.x + (p.x > q.x ? 120 : -120), 30);
        if (Math.abs(p.x - q.x) < 190) k.spin = was.spin ? 0 : 1;
      } else {
        const on = L.find((l) => l.on),
          flee = (x) => {
            const d = p.x >= x ? 1 : -1,
              edge = d > 0 ? U.boss.wall[1] * T - 60 : U.boss.wall[0] * T + 90;
            if (Math.abs(p.x - edge) < 60 || w.flip > t) {
              w.flip = w.flip > t ? w.flip : t + 0.7;
              k[d > 0 ? 'l' : 'r'] = 1;
            } else k[d > 0 ? 'r' : 'l'] = 1;
          };
        if (q.st === 'peek' && !q.done1) flee(q.to ? q.to[0] : p.x + 1);
        else if (on) {
          const side = Math.sign(on.x - q.x) || 1,
            mine = (p.x - on.x) * side;
          if (mine < 210) k[side > 0 ? 'r' : 'l'] = 1;
          if (['spot', 'gulp'].includes(q.st) && Math.abs(q.x - p.x) < 330 && mine < 170)
            k.jump = p.ground ? (was.jump ? 0 : 1) : p.vy < -90 ? 1 : p.dbl && p.vy > -50 ? (was.jump ? 0 : 1) : was.jump;
        } else {
          const l = L.filter((z) => !(z.cool > 0)).sort((a, c) => Math.abs(c.x - q.x) - Math.abs(a.x - q.x))[0];
          if (l) {
            go(l.x, 40);
            if (Math.abs(p.x - l.x) < 80) k.spin = was.spin ? 0 : 1;
          }
        }
        const s = w.shots.find((z) => !z.ours && Math.hypot(z.x - p.x, z.y - p.y + 40) < 125);
        if (s) k.spin = was.spin ? 0 : 1;
      }
      was = k;
      w.step([k]);
      for (const e of w.events.splice(0)) {
        if (e.e === 'calm') lost++;
        if (e.e === 'ouch') {
          hits++;
          from[w.boss?.st] = (from[w.boss?.st] || 0) + 1;
        }
      }
    }
    for (let i = 0; i < 5 / DT; i++) w.step([BLANK]);
    return { won: !!w.beaten, t: Math.round(t), lost, hits, from, open: !w.locked && !w.boss };
  };
  for (const [name, slow, o] of [
    ['quick', 0.05],
    ['ordinary', 0.25],
    ['slow', 0.35],
    ['mashing', 0, { mash: true }],
  ]) {
    const r = night(slow, 11, o);
    console.log(`Bernard vs ${name}:`, JSON.stringify(r));
    if (!o) say(r.won && r.open, `${name} player cures Bernard`);
  }
}
// the Pipes
{
  const Q = build5();
  say(Q.pearls >= 5 && Q.g.length === Q.W * Q.H, `the Pipes are whole, ${Q.pearls} pearls`);
  for (const id in Q.tubes) {
    const to1 = Q.tubes[id].to;
    say(
      Q.things.some((o) => (o.t === 'knob' && o.jid === to1) || (o.t === 'spitter' && o.name === to1)),
      `${id} leads somewhere`,
    );
  }
  for (const o of Q.things)
    if (o.t === 'knob')
      say(
        o.ways.every((x) => Q.tubes[x]),
        `${o.jid} has pipes`,
      );
  const ride = (x, y, knobs, hold = {}, secs = 5) => {
      const w = new World(Q),
        p = w.players[0];
      w.things.filter((o) => o.t === 'knob').forEach((o, i) => (o.s = knobs[i] || 0));
      w.things = w.things.filter((o) => !o.foe && o.t !== 'leak');
      p.x = (x + 0.5) * T;
      p.y = y * T - 58;
      let hurt = 0,
        land = null,
        out = 0;
      for (let i = 0; i < secs / DT && !land; i++) {
        w.step([{ ...BLANK, d: i < 30 ? 1 : 0, ...(out ? hold : {}) }]);
        for (const e of w.events.splice(0)) {
          if (e.e === 'spat') out = 1;
          else if (out && e.e === 'ouch') hurt++;
          else if (out && e.e === 'land') land = [p.x / T - 0.5, p.y / T];
        }
      }
      return { land, hurt };
    },
    near = (r, x, y) => !r.hurt && r.land && Math.abs(r.land[0] - x) < 2.5 && Math.abs(r.land[1] - y) < 0.6;
  for (const [what, x, y, k, X, Y, hold] of [
    ['the first pipe goes over the wall', 20.5, 19, [], 30, 9],
    ['the cannon reaches the other side by itself', 36, 9, [], 53, 17],
    ['one way: the ledge', 66, 19, [0], 66, 9],
    ['the other way: over the wall', 66, 19, [1], 81.5, 4],
    ['red left, yellow left', 154, 19, [0, 0, 0, 0], 160, 8],
    ['red left, yellow right', 154, 19, [0, 0, 1, 0], 174, 8],
    ['red right, purple left', 154, 19, [0, 1, 0, 0], 184, 19],
    ['red right, purple right', 154, 19, [0, 1, 0, 1], 195.5, 6],
    ['the second cannon', 199, 6, [], 218, 16],
    ['the pit that has a bottom has a way out', 231, 25, [], 235.6, 16],
  ]) {
    const r = ride(x, y, k, hold);
    say(near(r, X, Y), `${what}: ${JSON.stringify(r)}`);
  }
  const plug = (slow, seed, o = {}) => {
    const w = new World(Q, { from: { x: Q.boss.wake - T, y: 19 * T } }),
      p = w.players[0],
      mem = [];
    w.rolls = seed;
    let lost = 0,
      hits = 0,
      t = 0,
      was = BLANK;
    const from = {};
    for (; t < 240 && !w.beaten; t += DT) {
      const b = w.boss;
      mem.push(b && { x: b.x, y: b.y, st: b.st, soft: b.soft, up: b.up });
      if (mem.length > slow / DT + 1) mem.shift();
      const q = mem[0],
        k = { ...BLANK },
        go = (x, m = 20) => {
          if (x - p.x > m) k.r = 1;
          else if (p.x - x > m) k.l = 1;
        };
      if (!q) k.r = p.x < Q.boss.wake + 3 * T ? 1 : 0;
      else if (o.mash) {
        k[Math.floor(t * 0.5) % 2 ? 'l' : 'r'] = 1;
        k.jump = Math.floor(t * 2) % 2;
        k.spin = Math.floor(t * 4) % 2;
      } else if (q.soft) {
        go(q.x + (p.x > q.x ? (q.up ? 40 : 115) : q.up ? -40 : -115), 24);
        if (Math.abs(p.x - q.x) < 190) {
          k.spin = was.spin ? 0 : 1;
          if (q.up) k.jump = p.ground ? (was.jump ? 0 : 1) : p.vy < -90 ? 1 : p.dbl && p.vy > -50 ? (was.jump ? 0 : 1) : was.jump;
        }
      } else if (['rattle', 'pop', 'lash'].includes(q.st)) {
        const d = p.x - q.x;
        if (Math.abs(d) < 200) k[d > 0 ? (p.x > 279 * T ? 'l' : 'r') : p.x < 256 * T ? 'r' : 'l'] = 1;
      }
      const s = w.shots.find((z) => !z.ours && Math.hypot(z.x - p.x, z.y - p.y + 40) < 125);
      if (s && q) k.spin = was.spin ? 0 : 1;
      const v = w.things.find((z) => z.t === 'wave' && Math.abs(z.x - p.x) < 130 && Math.sign(z.face) === Math.sign(p.x - z.x));
      if (v && p.ground) k.jump = 1;
      if (p.vy < 0 && was.jump && !q?.up) k.jump = 1;
      was = k;
      w.step([k]);
      for (const e of w.events.splice(0)) {
        if (e.e === 'calm') lost++;
        if (e.e === 'ouch') {
          hits++;
          from[w.boss?.st] = (from[w.boss?.st] || 0) + 1;
        }
      }
    }
    for (let i = 0; i < 5 / DT; i++) w.step([BLANK]);
    return { won: !!w.beaten, t: Math.round(t), lost, hits, from, open: !w.locked && !w.boss };
  };
  for (const [name, slow, o] of [
    ['quick', 0.05],
    ['ordinary', 0.25],
    ['slow', 0.35],
    ['mashing', 0, { mash: true }],
  ]) {
    const r = plug(slow, 11, o);
    console.log(`Hairold vs ${name}:`, JSON.stringify(r));
    if (!o) say(r.won && r.open, `${name} player untangles Hairold`);
  }
}
// the Other Sea
{
  const O = build6();
  say(O.pearls === 5 && O.g.length === O.W * O.H, `the Other Sea is whole, ${O.pearls} pearls`);
  {
    const w = new World(O),
      p = w.players[0];
    run(w, 0.2);
    const y = p.y,
      things = JSON.stringify(w.things.map((o) => [o.t, Math.round(o.x), Math.round(o.y)]));
    w.flip();
    w.flip();
    say(
      JSON.stringify(w.things.map((o) => [o.t, Math.round(o.x), Math.round(o.y)])) === things && Math.abs(p.y - y) < 1,
      'turned over twice, everything is where it was',
    );
    w.flip();
    p.x = 15 * T;
    run(w, 1.2);
    say(p.ground && Math.abs(p.y - (O.H - 15) * T) < 2, `she lands on the ceiling, ${(p.y / T).toFixed(1)}`);
  }
  {
    const w = new World(O),
      p = w.players[0];
    p.x = 24 * T;
    p.y = 25 * T;
    let gone = 0;
    run(w, 6, () => {
      gone += w.events.splice(0).filter((e) => e.e === 'ouch').length;
      const c = w.things.find((o) => o.t === 'moon' && Math.abs(o.x - p.x) < 110);
      return { ...BLANK, r: p.x < 60 * T ? 1 : 0, jump: c && p.ground ? 1 : 0 };
    });
    say(p.x > 58 * T && !w.upside, `through two curtains and over the gap: ${(p.x / T).toFixed(1)}, hurt ${gone}`);
  }
  {
    const w = new World(O),
      p = w.players[0];
    p.x = 24 * T;
    p.y = 25 * T;
    run(w, 0.1);
    run(w, 0.9, { r: 1 });
    say(w.upside, 'one curtain turns it over');
    p.hearts = 1;
    p.safe = 0;
    p.hurt(1);
    say(!w.upside, 'and starting over puts it right');
  }
  const last = (slow, seed, o = {}) => {
    const w = new World(O, { from: { x: O.boss.wake - T, y: 25 * T } }),
      p = w.players[0],
      mem = [];
    w.rolls = seed;
    let lost = 0,
      hits = 0,
      t = 0,
      was = BLANK;
    const from = {};
    for (; t < 240 && !w.beaten; t += DT) {
      const b = w.boss;
      mem.push(b && { x: b.x, st: b.st, soft: b.soft, tm: b.tm });
      if (mem.length > slow / DT + 1) mem.shift();
      const q = mem[0],
        k = { ...BLANK },
        go = (x, m = 20) => {
          if (x - p.x > m) k.r = 1;
          else if (p.x - x > m) k.l = 1;
        },
        plug = w.things.find((z) => z.t === 'plug');
      if (!q) k.r = p.x < O.boss.wake + 2 * T ? 1 : 0;
      else if (o.mash) {
        k[Math.floor(t * 0.5) % 2 ? 'l' : 'r'] = 1;
        k.jump = Math.floor(t * 2) % 2;
        k.spin = Math.floor(t * 4) % 2;
      } else if (q.soft) {
        go(q.x + (p.x > q.x ? 100 : -100), 24);
        if (Math.abs(p.x - q.x) < 190) k.spin = was.spin ? 0 : 1;
      } else if (plug && !plug.fly) {
        go(plug.x + (p.x > plug.x ? 30 : -30), 30);
        if (q.st === 'pull' && q.tm > 0.6 && Math.abs(p.x - plug.x) < 100) k.spin = was.spin ? 0 : 1;
      }
      const s = w.shots.find((z) => !z.ours && Math.hypot(z.x - p.x, z.y - p.y + 40) < 125);
      if (s && q) k.spin = was.spin ? 0 : 1;
      const v = w.things.find((z) => z.t === 'wave' && Math.abs(z.x - p.x) < 130 && Math.sign(z.face) === Math.sign(p.x - z.x));
      if (v && p.ground) k.jump = 1;
      if (p.vy < 0 && was.jump) k.jump = 1;
      was = k;
      w.step([k]);
      for (const e of w.events.splice(0)) {
        if (e.e === 'calm') lost++;
        if (e.e === 'ouch') {
          hits++;
          from[w.boss?.st] = (from[w.boss?.st] || 0) + 1;
        }
      }
    }
    for (let i = 0; i < 5 / DT; i++) w.step([BLANK]);
    return { won: !!w.beaten, t: Math.round(t), lost, hits, from, open: !w.locked && !w.boss, up: !w.upside };
  };
  for (const [name, slow, o] of [
    ['quick', 0.05],
    ['ordinary', 0.25],
    ['slow', 0.35],
    ['mashing', 0, { mash: true }],
  ]) {
    const r = last(slow, 11, o);
    console.log(`The Undertow vs ${name}:`, JSON.stringify(r));
    if (!o) say(r.won && r.open && r.up, `${name} player turns the Undertow around`);
  }
}
// the Weather
{
  const O = build7();
  say(O.pearls === 5 && O.g.length === O.W * O.H, `the Weather is whole, ${O.pearls} pearls`);
  {
    const w = new World(O),
      p = w.players[0],
      c = w.things.find((o) => o.t === 'cloud');
    p.x = c.x;
    p.y = c.y - 30;
    run(w, 0.5);
    say(p.ground && p.on === c, 'a cloud holds her');
    run(w, 0.9);
    say(c.gone > 0 && p.y > c.y + 10, 'but not for long');
    run(w, 3);
    say(!c.gone, 'and then it is back');
  }
  {
    const w = new World(O),
      p = w.players[0],
      s = w.things.find((o) => o.t === 'sheep');
    run(w, 0.5);
    p.x = s.x;
    p.y = s.y - 130;
    p.vy = 60;
    let top = 99;
    run(w, 1.4, (q) => {
      top = Math.min(top, q.y / T);
      return BLANK;
    });
    say(top < 23, `a sheep throws her higher than the wall, to ${top.toFixed(1)}`);
    p.x = s.x - 40;
    p.y = s.y;
    run(w, 0.1);
    say(p.hearts === 5, 'and does not hurt');
    const f = s.face;
    p.x = s.x - 60;
    w.step([{ ...BLANK, spin: 1 }]);
    say(!s.dead && s.face === 1, `a spin only sends it away (${f})`);
  }
  {
    const w = new World(O),
      p = w.players[0],
      k = w.things.find((o) => o.cock);
    p.x = 113 * T;
    say(w.windAt(p.x, 20 * T) < 0, 'the wind is against her');
    w.tap(k);
    say(w.windAt(p.x, 20 * T) > 0, 'and the bird turns it around');
  }
  {
    const w = new World(O),
      p = w.players[0],
      o = w.things.find((q) => q.t === 'bolt');
    p.x = o.x;
    p.y = 23 * T;
    let hurt = 0,
      first = 0;
    run(w, 3, () => {
      for (const e of w.events.splice(0)) {
        if (e.e === 'ouch') hurt++;
        if (w.strikes(o) === 1) first = 1;
      }
      if (w.strikes(o) === 1) first = 1;
      return BLANK;
    });
    say(hurt === 1 && first, `lightning strikes once each time, and there is a warning (${hurt})`);
  }
  const last = (slow, seed, o = {}) => {
    const w = new World(O, { from: { x: O.boss.wake - T, y: 12 * T } }),
      p = w.players[0],
      mem = [];
    w.rolls = seed;
    let lost = 0,
      hits = 0,
      t = 0,
      was = BLANK;
    const from = {};
    for (; t < 240 && !w.beaten; t += DT) {
      const b = w.boss;
      mem.push(b && { x: b.x, y: b.y, st: b.st, soft: b.soft, tm: b.tm, zaps: w.things.filter((z) => z.t === 'zap').map((z) => z.x) });
      if (mem.length > slow / DT + 1) mem.shift();
      const q = mem[0],
        k = { ...BLANK },
        go = (x, m = 20) => {
          if (x - p.x > m) k.r = 1;
          else if (p.x - x > m) k.l = 1;
        },
        lo = O.boss.wall[0] * T + 60,
        hi = (O.boss.wall[1] + 1) * T - 60;
      if (!q) k.r = p.x < O.boss.wake + 2 * T ? 1 : 0;
      else if (o.mash) {
        k[Math.floor(t * 0.5) % 2 ? 'l' : 'r'] = 1;
        k.jump = Math.floor(t * 2) % 2;
        k.spin = Math.floor(t * 4) % 2;
      } else if (q.soft) {
        go(q.x + (p.x > q.x ? 110 : -110), 24);
        if (Math.abs(p.x - q.x) < 200) k.spin = was.spin ? 0 : 1;
      } else {
        const z = q.zaps.find((x) => Math.abs(x - p.x) < 75);
        if (q.st === 'hold' || q.st === 'fall') {
          if (Math.abs(p.x - q.x) < 260) go(q.x + (p.x > q.x ? (q.x + 300 > hi ? -300 : 300) : q.x - 300 < lo ? 300 : -300));
        } else if (z !== undefined) go(z + (p.x > z ? (z + 110 > hi ? -110 : 110) : z - 110 < lo ? 110 : -110), 10);
      }
      const s = w.shots.find((z) => !z.ours && Math.hypot(z.x - p.x, z.y - p.y + 40) < 125);
      if (s && q) k.spin = was.spin ? 0 : 1;
      const v = w.things.find((z) => z.t === 'wave' && Math.abs(z.x - p.x) < 135 && Math.sign(z.face) === Math.sign(p.x - z.x));
      if (v && p.ground) k.jump = 1;
      if (p.vy < 0 && was.jump) k.jump = 1;
      was = k;
      w.step([k]);
      for (const e of w.events.splice(0)) {
        if (e.e === 'calm') lost++;
        if (e.e === 'ouch') {
          hits++;
          from[w.boss?.st] = (from[w.boss?.st] || 0) + 1;
        }
      }
    }
    for (let i = 0; i < 5 / DT; i++) w.step([BLANK]);
    return { won: !!w.beaten, t: Math.round(t), lost, hits, from, open: !w.locked && !w.boss };
  };
  for (const [name, slow, o] of [
    ['quick', 0.05],
    ['ordinary', 0.25],
    ['slow', 0.35],
    ['mashing', 0, { mash: true }],
  ]) {
    const r = last(slow, 11, o);
    console.log(`Grumble vs ${name}:`, JSON.stringify(r));
    if (!o) say(r.won && r.open, `${name} player makes Grumble rain`);
  }
}
// the Night Shift
{
  const O = build8(),
    HI = (k) => {
      k.jump = 1;
    };
  say(O.pearls === 5 && O.g.length === O.W * O.H, `the Night Shift is whole, ${O.pearls} pearls`);
  {
    const w = new World(O),
      p = w.players[0],
      S = w.things.filter((o) => o.t === 'wish'),
      k = S.find((o) => o.k !== 'boss' && S.filter((q) => q.k === o.k).length === 3).k,
      G3 = S.filter((o) => o.k === k),
      bridge = w.things.find((o) => o.t === 'span' && o.k === k);
    p.hurt = () => false;
    const touch = (o) => {
      p.x = o.x;
      p.y = o.y + 34;
      p.vy = 0;
      w.step([BLANK]);
    };
    touch(G3[0]);
    say(G3[0].on, 'a touch lights a star');
    p.x = 5 * T;
    p.y = O.start.y;
    run(w, 25);
    say(!G3[0].on && !w.solved.has('sky' + k), 'one star alone goes out again');
    say(!bridge || w.solid(Math.floor(bridge.x / T), Math.floor(bridge.y / T)) !== true, 'and there is no bridge yet');
    G3.forEach(touch);
    say(w.solved.has('sky' + k), 'all three together make a picture');
    run(w, 25);
    say(w.solved.has('sky' + k), 'and it stays');
  }
  {
    const w = new World(O),
      o = w.things.find((q) => q.t === 'dozer'),
      p = w.players[0];
    p.hurt = () => false;
    p.x = o.x - 200;
    p.y = o.y + 60;
    p.vy = 0;
    w.step([BLANK]);
    say(!o.awake, 'a sun sleeps on while she goes past');
    w.step([{ ...BLANK, spin: 1 }]);
    run(w, 0.4);
    say(o.awake > 0, 'and wakes up when she spins next to it');
  }
  const last = (slow, seed, o = {}) => {
    const w = new World(O, { from: { x: O.boss.wake - T, y: O.boss.y } }),
      p = w.players[0],
      mem = [];
    w.rolls = seed;
    let lost = 0,
      hits = 0,
      t = 0,
      was = BLANK,
      naps = 0;
    const from = {};
    for (; t < 300 && !w.beaten; t += DT) {
      const b = w.boss;
      mem.push(b && { x: b.x, y: b.y, st: b.st, soft: b.soft, tm: b.tm });
      if (mem.length > slow / DT + 1) mem.shift();
      const q = mem[0],
        k = { ...BLANK },
        go = (x, m = 20) => {
          if (x - p.x > m) k.r = 1;
          else if (p.x - x > m) k.l = 1;
        },
        S = w.things.filter((z) => z.t === 'wish' && z.k === 'boss'),
        leap = () => {
          k.jump = p.ground ? (was.jump ? 0 : 1) : p.vy < -90 ? 1 : p.dbl && p.vy > -50 ? (was.jump ? 0 : 1) : was.jump;
        };
      if (!q) k.r = p.x < O.boss.wake + 2 * T ? 1 : 0;
      else if (o.mash) {
        k[Math.floor(t * 0.5) % 2 ? 'l' : 'r'] = 1;
        k.jump = Math.floor(t * 2) % 2;
        k.spin = Math.floor(t * 4) % 2;
      } else if (q.soft || q.st === 'lull') {
        go(q.x + (p.x > q.x ? 90 : -90), 24);
        if (q.soft && Math.abs(p.x - q.x) < 190) k.spin = was.spin ? 0 : 1;
      } else if (q.st === 'swoop' && q.tm > 0.35 && Math.abs(q.x - p.x) < 380) {
        k[p.x > q.x ? 'l' : 'r'] = 1;
        if (p.y < O.boss.y - 20 && p.ground) {
          k.d = 1;
          k.jump = was.jump ? 0 : 1;
        }
      } else {
        const l = S.filter((z) => !z.on).sort(
          (a, c) => (a.y > 6 * T ? 1 : 0) - (c.y > 6 * T ? 1 : 0) || Math.abs(a.x - p.x) - Math.abs(c.x - p.x),
        )[0];
        if (l) {
          go(l.x, 16);
          if (Math.abs(p.x - l.x) < 70) leap();
        }
      }
      const s = w.shots.find((z) => !z.ours && Math.hypot(z.x - p.x, z.y - p.y + 40) < 125);
      if (s && q) k.spin = was.spin ? 0 : 1;
      was = k;
      w.step([k]);
      for (const e of w.events.splice(0)) {
        if (e.e === 'calm') lost++;
        if (e.e === 'snore') naps++;
        if (e.e === 'ouch') {
          hits++;
          from[w.boss?.st] = (from[w.boss?.st] || 0) + 1;
        }
      }
    }
    for (let i = 0; i < 5 / DT; i++) w.step([BLANK]);
    return { won: !!w.beaten, t: Math.round(t), lost, hits, naps, from, open: !w.locked && !w.boss };
  };
  for (const [name, slow, o] of [
    ['quick', 0.05],
    ['ordinary', 0.25],
    ['slow', 0.35],
    ['mashing', 0, { mash: true }],
  ]) {
    const r = last(slow, 11, o);
    console.log(`Hoot vs ${name}:`, JSON.stringify(r));
    if (!o) say(r.won && r.open, `${name} player gets Hoot to sleep`);
  }
}
// the Moon
{
  const O = build9();
  say(O.pearls === 5 && O.g.length === O.W * O.H, `the Moon is whole, ${O.pearls} pearls`);
  {
    const up = (L) => {
        const w = new World(L),
          p = w.players[0];
        run(w, 0.4);
        const y0 = p.y;
        let top = p.y;
        run(w, 1.6, (q, t) => {
          top = Math.min(top, q.y);
          return { ...BLANK, jump: 1 };
        });
        return (y0 - top) / T;
      },
      m = up(O),
      e = up(build8());
    say(m > e * 1.4, `she jumps much higher on the Moon (${m.toFixed(1)} against ${e.toFixed(1)})`);
  }
  {
    const w = new World(O),
      p = w.players[0],
      r = O.ropes[0];
    say(Array.isArray(O.ropes) && O.ropes.length > 1, 'there are lines to slide on');
    let far = 0;
    const [x0, y0, x1, y1] = Array.isArray(r) ? r : [r.x0, r.y0, r.x1, r.y1];
    p.x = (x0 + (x1 - x0) * 0.15) * (x1 > 400 ? 1 : T);
    p.y = (y0 + (y1 - y0) * 0.15) * (x1 > 400 ? 1 : T) + 60;
    p.vy = 40;
    p.ground = false;
    const a = p.x;
    let held = false;
    run(w, 1.2, (q) => {
      held ||= !!q.zip;
      far = Math.max(far, q.x - a);
      return BLANK;
    });
    say(held && far > 150, `a line carries her along (${Math.round(far)})`);
  }
  const last = (slow, seed, o = {}) => {
    const w = new World(O, { from: { x: O.boss.wake - T, y: O.boss.y } }),
      p = w.players[0],
      mem = [];
    w.rolls = seed;
    let lost = 0,
      hits = 0,
      t = 0,
      was = BLANK,
      stuck = 0,
      clang = 0;
    const from = {},
      D = O.boss.dust.map(([a, z]) => ((a + z + 1) / 2) * T);
    for (; t < 300 && !w.beaten; t += DT) {
      const b = w.boss;
      mem.push(b && { x: b.x, y: b.y, st: b.st, soft: b.soft, tm: b.tm });
      if (mem.length > slow / DT + 1) mem.shift();
      const q = mem[0],
        k = { ...BLANK },
        go = (x, m = 20) => {
          if (x - p.x > m) k.r = 1;
          else if (p.x - x > m) k.l = 1;
        };
      if (!q) k.r = p.x < O.boss.wake + 2 * T ? 1 : 0;
      else if (o.mash) {
        k[Math.floor(t * 0.5) % 2 ? 'l' : 'r'] = 1;
        k.jump = Math.floor(t * 2) % 2;
        k.spin = Math.floor(t * 4) % 2;
      } else if (q.soft) {
        go(q.x + (p.x > q.x ? 90 : -90), 24);
        if (Math.abs(p.x - q.x) < 190) k.spin = was.spin ? 0 : 1;
      } else if ((q.st === 'cast' && q.tm > 0.4) || q.st === 'drop') {
        if (Math.abs(p.x - q.x) < 170) k[p.x > q.x ? 'r' : 'l'] = 1;
      } else if (q.st === 'drag') {
        if (q.tm > 0.5 && Math.abs(p.x - q.x) < 330) k.jump = 1;
      } else {
        const m = D.sort((x, y) => Math.abs(x - p.x) - Math.abs(y - p.x))[0];
        if (!o.careless) go(m, 30);
      }
      const v = w.things.find((z) => z.t === 'wave' && Math.abs(z.x - p.x) < 135 && Math.sign(z.face) === Math.sign(p.x - z.x));
      if (v && p.ground) k.jump = 1;
      const bun = w.things.find((z) => z.t === 'hopper' && !z.dead && Math.hypot(z.x - p.x, z.y - p.y) < 130);
      if (bun && q) k.spin = was.spin ? 0 : 1;
      if (p.vy < 0 && was.jump) k.jump = 1;
      was = k;
      w.step([k]);
      for (const e of w.events.splice(0)) {
        if (e.e === 'calm') lost++;
        if (e.e === 'stuckin') stuck++;
        if (e.e === 'clang') clang++;
        if (e.e === 'ouch') {
          hits++;
          from[w.boss?.st] = (from[w.boss?.st] || 0) + 1;
        }
      }
    }
    for (let i = 0; i < 5 / DT; i++) w.step([BLANK]);
    return { won: !!w.beaten, t: Math.round(t), lost, hits, stuck, clang, from, open: !w.locked && !w.boss };
  };
  for (const [name, slow, o] of [
    ['quick', 0.05],
    ['ordinary', 0.25],
    ['slow', 0.35],
    ['mashing', 0, { mash: true }],
  ]) {
    const r = last(slow, 11, o);
    console.log(`Wendell vs ${name}:`, JSON.stringify(r));
    if (!o) say(r.won && r.open, `${name} player sets Wendell free`);
  }
}
console.log(bad ? `${bad} of ${n} failed` : `action: all ${n} good`);
process.exit(bad ? 1 : 0);
