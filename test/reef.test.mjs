import { flat } from './source.mjs';
// The Reef Games: every question has one right answer, everything that is asked about has a picture, and the dice are counted right.
import { readFileSync } from 'node:fs';
let bad = 0,
  n = 0;
const say = (ok, what) => {
  n++;
  if (!ok) {
    bad++;
    console.log('BAD ', what);
  }
};
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.matchMedia = () => ({ matches: false });
globalThis.addEventListener = () => {};
const el = () =>
  new Proxy(function () {}, {
    get: (t, k) =>
      k === Symbol.toPrimitive
        ? () => ''
        : k === 'classList'
          ? { add() {}, remove() {}, toggle() {} }
          : k === 'style'
            ? { setProperty() {} }
            : el(),
    set: () => true,
    apply: () => el(),
  });
globalThis.document = {
  querySelector: () => null,
  querySelectorAll: () => [],
  createElement: el,
  createElementNS: el,
  addEventListener() {},
  documentElement: el(),
  body: el(),
  head: el(),
};
globalThis.window = globalThis;
globalThis.history = { state: {}, replaceState() {}, pushState() {} };
globalThis.innerWidth = 1000;
globalThis.innerHeight = 800;
globalThis.screen = { width: 1000, height: 800 };
globalThis.MutationObserver = class {
  observe() {}
};
globalThis.ResizeObserver = class {
  observe() {}
};
globalThis.HTMLElement = class {};
globalThis.Node = class {};
globalThis.requestAnimationFrame = () => 0;
const { FACTS, DRAW1, DRAW2 } = await import('../reef/facts.js'),
  src = readFileSync('reef/events.js', 'utf8');
for (const f of FACTS) {
  say(f.q.split('___').length === 2, `one hole: ${f.q}`);
  say(f.f.length === 3 && new Set([f.a, ...f.f].map((x) => x.toLowerCase())).size === 4, `four different answers: ${f.q}`);
  say(
    [f.a, ...f.f].every((x) => x.length <= 26),
    `short enough: ${f.q}`,
  );
}
say(new Set(FACTS.map((f) => f.q)).size === FACTS.length && FACTS.length > 50, 'enough facts, all different');
const { names } = await import('../story/puppets.js'),
  { itemNames, CREATURES } = await import('../js/creatures.js'),
  { EXTRA_ART } = await import('../young/cast.js'),
  have = new Set([...names(), ...itemNames, ...CREATURES, ...Object.keys(EXTRA_ART)]),
  of = (w) => ({ 'ice cream': 'icecream', whale: 'bertha', crab: 'racer' })[w] || w;
for (const w of DRAW1) say(have.has(of(w)), `a picture of ${w}`);
say(new Set([...DRAW1, ...DRAW2]).size === DRAW1.length + DRAW2.length, 'nothing to draw is there twice');
for (const m of flat('reef/events.js').matchAll(/pic\('(\w+)'\)/g)) say(have.has(m[1]), `a picture of ${m[1]}`);
// question() and the dice need no page, so they are taken out on their own.
const cut = src.slice(src.indexOf('const sum = (d)')).replace(/export \{[\s\S]*$/, ''),
  M = await import(
    'data:text/javascript,' +
      encodeURIComponent(
        `const R = Math.random, int = (a, b, r = R) => a + Math.floor(r() * (b - a + 1)), some = (l, r = R) => l[Math.floor(r() * l.length)], mix = (l, r = R) => l.map((v) => [r(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]), h = () => ({}), pic = (n) => n; ${cut}`,
      )
  );
for (const lv of [0, 1, 2])
  for (let i = 0; i < 700; i++) {
    const q = M.question(lv),
      right = q.items.filter((x) => x.ok);
    say(right.length === 1 && q.ask && q.items.length >= 4 && q.items.length <= 9, `one right answer: ${q.ask}`);
    const m = q.ask.match(/^(\d+) ([×+−]) (\d+)$/);
    if (m) say(+right[0].t === { '×': m[1] * m[3], '+': +m[1] + +m[3], '−': m[1] - m[3] }[m[2]], q.ask);
    const T = q.items.map((x) => x.t).filter(Boolean);
    if (T.length) say(new Set(T).size === T.length, `no answer twice: ${q.ask} ${T}`);
    if (/biggest/.test(q.ask))
      say(
        T.every((t) => +t <= +right[0].t),
        q.ask,
      );
  }
const B = Object.fromEntries(M.BOXES.map(([k, , f]) => [k, f]));
for (const [k, d, v] of [
  ['three', [4, 4, 4, 1, 2], 15],
  ['three', [4, 4, 1, 1, 2], 0],
  ['four', [2, 2, 2, 2, 6], 24],
  ['house', [3, 3, 5, 5, 5], 25],
  ['house', [5, 5, 5, 5, 5], 0],
  ['small', [1, 2, 3, 4, 6], 30],
  ['small', [3, 4, 5, 6, 6], 30],
  ['small', [1, 2, 3, 5, 6], 0],
  ['large', [2, 3, 4, 5, 6], 40],
  ['yacht', [6, 6, 6, 6, 6], 50],
  ['any', [1, 2, 3, 4, 6], 16],
])
  say(B[k](d) === v, `${k}: ${d}`);
// The dance: steps can be done with the fingers she has. The bubbles: the same shot everywhere, and every rock is empty but for one in the end.
{
  const { steps, LANES, BEATS } = await import('../reef/dance.js'),
    { shoot, places, build, botAim, POSTS } = await import('../reef/bump.js'),
    rng = (s) => () => {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  const many = [0, 0, 0];
  for (const lv of [0, 1, 2])
    for (let i = 0; i < 300; i++) {
      const L = steps(lv, rng(i * 77 + lv));
      many[lv] += L.length / 300;
      say(
        L.every(([b, l]) => b >= 0 && b < BEATS && l >= 0 && l < LANES[lv]),
        `steps are in the lanes ${lv}/${i}`,
      );
      const at = {};
      for (const [b, l] of L) (at[b] ||= []).push(l);
      say(
        Object.values(at).every((q) => q.length <= (lv === 2 ? 2 : 1) && new Set(q).size === q.length),
        `never too many at once ${lv}/${i}`,
      );
    }
  say(many[0] < many[1] && many[1] < many[2] && many[0] > 30, `more steps for the older ones: ${many.map(Math.round)}`);
  const size = (t) => Math.max(0, 330 - t * 34);
  let turns = 0,
    wins = [0, 0, 0],
    ties = 0;
  for (let g = 0; g < 600; g++) {
    const r = rng(g + 5);
    let B = places(
        [0, 1, 2].map((s) => ({ s, ...build(s) })),
        g * 0.37,
      ),
      t = 0;
    while (B.length > 1 && t < 12) {
      const aims = Object.fromEntries(B.map((b) => [b.s, botAim(b, B, size(t + 1), r)])),
        a = [B, aims, size(t), size(t + 1), POSTS[g % 3]],
        W = shoot(...a);
      if (t === 0) say(JSON.stringify(W) === JSON.stringify(shoot(...JSON.parse(JSON.stringify(a)))), 'the same shot twice');
      say(
        W.L.every((b) => Number.isFinite(b.x + b.y)),
        'nobody gets lost',
      );
      B = W.L.filter((b) => !b.out).map(({ s, x, y, m, r: r1 }) => ({ s, x, y, m, r: r1 }));
      t++;
    }
    say(B.length < 2, 'a round comes to an end');
    turns += t / 600;
    if (B[0]) wins[B[0].s]++;
    else ties++;
  }
  console.log(`steps ${many.map(Math.round)}, bubbles: ${turns.toFixed(1)} turns, wins ${wins}, ties ${ties}`);
}
console.log(bad ? `reef: ${bad} of ${n} failed` : `reef: all ${n} good`);
process.exit(bad ? 1 : 0);
