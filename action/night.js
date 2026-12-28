// World 8: the Night Shift. The people who put the stars up every evening. The moon has not gone down for three days, so nobody has been able to go home.
// The new things in here: stars that have to be lit, the lines between them, trams that are comets, a big wheel that turns the sky, and people who are trying to sleep.
import { T } from './sim.js';
import { Builder } from './lowtide.js';
const LOOK = {
  night: true,
  inside: '#1b2458',
  rock: {
    body: '#5a63b4',
    deep: '#48509c',
    deeper: '#383f82',
    under: '#292e66',
    side: '#4a529e',
    top: '#ffe08a',
    shine: '#fff6d0',
    wet: '#c9b98a',
    wetshine: '#e9dcb0',
    dot: '#fff6d0',
    speck: ['#6f78c8', '#5a63b4', '#464e98'],
    arc: '#6f78c8',
  },
};
export function build8() {
  const b = new Builder(300, 42),
    wish = (k, x, y, o = {}) => b.put('wish', x, y, { k, ...o }),
    span = (k, x0, x1, y) => {
      for (let x = x0; x < x1; x += 2) b.put('span', x + 0.5, y, { k });
    },
    tram = (k, x0, x1, y, v, n) => {
      const lo = x0 * T,
        hi = x1 * T;
      for (let i = 0; i < n; i++) b.things.push({ t: 'cab', lane: k, x: lo + ((hi - lo) * (i + 0.5)) / n, y: y * T, lo, hi, v });
    },
    wheel = (x, y, r, n, speed) => {
      for (let i = 0; i < n; i++) b.put('lift', x, y, { ring: r * T, at: (i / n) * Math.PI * 2, speed, w: 104 });
      b.hubs.push([x + 0.5, y, r]);
    },
    doze = (x, y) => b.put('dozer', x, y),
    shower = (x, y, at, every = 2.4, v) => b.put('leak', x, y, { star: true, at, every, ...(v ? { v } : {}) });
  b.hubs = [];
  const G = 31,
    M = 24,
    P = 12;
  /* 1. The first picture. */
  b.ground(0, 19, G).rock(0, 1, 0, G);
  b.put('npc', 7, G, { who: 'glimmer' });
  b.say(3, G, 'glimmer', 'You are not on the list for tonight. Oh well. Nobody else came, either.', { w: 260, at: [7, G - 2] });
  wish('a', 12, G - 0.6);
  wish('a', 17, G - 3.4);
  b.say(9, G, 'biscuit', 'These stars are still warm. I think they want to be touched.', { w: 200 });
  span('a', 20, 36, G);
  b.arc(23, 33, G - 3, 1.4);
  /* 2. The second one goes out again if she is too slow. */
  b.ground(36, 57, G);
  b.put('clam', 38, G);
  wish('b', 42, G - 0.6, { for: 9 });
  b.ledge(45, G - 4, 3);
  wish('b', 46.4, G - 4.6, { for: 9 });
  b.rock(51, 53, G - 3, G - 1);
  wish('b', 52, G - 7.6, { for: 9 });
  b.put('crab', 48, G);
  b.say(39, G, 'biscuit', 'That one went out again! Can we light all three at the same time?', { w: 260 });
  span('b', 54, 58, G - 4);
  b.rock(58, 72, M, 41);
  b.put('chest', 55, G - 13, { gives: 'starcrown' }).ledge(54, G - 13, 3);
  b.shells([56, G - 7], [57, G - 10]);
  /* 3. Comets go wherever they like, but always on time. */
  b.put('clam', 62, M);
  b.put('npc', 67, M, { who: 'pinch' });
  b.say(64, M, 'pinch', 'The Night Line. Every comet stops here. Well. Every comet comes past here.', { w: 260, at: [67, M - 2.4] });
  tram(81, 73, 99, M - 0.6, 150, 3);
  tram(82, 73, 99, M - 5.4, -170, 3);
  b.pearl(76, M - 9.6).ledge(75, M - 8.6, 3);
  b.row(84, 88, M - 6.6);
  b.put('gull', 91, M - 11);
  /* 4. Shh. */
  b.ground(99, 131, M).rock(103, 128, 0, M - 7);
  b.put('clam', 101, M);
  b.say(100, M, 'biscuit', 'Shh! The day shift is asleep in there. No spinning.', { w: 240 });
  doze(107, M - 3.2);
  doze(112, M - 1);
  b.rock(114, 115, M - 2, M - 1);
  doze(118, M - 3.4);
  doze(123, M - 1.6);
  b.row(108, 121, M - 0.2, 3);
  b.coral(119, 120, M - 1);
  b.hole(110, 112, M - 10, M - 7).pearl(111, M - 8.3);
  /* 5. The wheel that turns the sky. */
  wheel(139, M - 3, 5, 4, 0.55);
  wheel(152, M - 9, 5, 4, -0.6);
  b.pearl(152, M - 9);
  b.shells([139, M - 3], [145.5, M - 8]);
  b.ground(161, 182, P);
  b.put('clam', 163, P);
  /* 6. A shower. */
  shower(173, 1, 0);
  shower(178, 1, 0.8);
  shower(184, 1, 1.6);
  b.put('crab', 170, P)
    .rock(175, 176, P - 2, P - 1)
    .put('chest', 158, 5, { gives: 'lanternbelt' })
    .ledge(157, 5, 3);
  /* 7. The big picture. */
  wish('c', 180, P - 0.6, { for: 16 });
  tram(83, 183, 211, P - 0.4, 160, 3);
  wish('c', 188, P - 5, { for: 16 });
  wish('c', 196, P - 3.4, { for: 16 });
  wish('c', 204, P - 6, { for: 16 });
  b.ground(211, 262, P);
  wish('c', 213, P - 0.6, { for: 16 });
  b.put('clam', 215, P);
  span('c', 214, 218, P - 4);
  span('c', 219, 223, P - 8);
  b.pearl(222, P - 9.4);
  b.say(178, P, 'biscuit', 'Five stars this time. That must be a very big picture.', { w: 240 });
  doze(222, P - 1.4);
  doze(229, P - 2.6);
  shower(236, 1, 0.5, 2.6);
  b.put('crab', 233, P);
  /* 8. The watchman. */
  b.put('clam', 238, P);
  b.say(237, P, 'biscuit', 'He looks as if he has not slept in days. Those three stars sound like bells.', { w: 260 });
  b.ground(262, 299, P);
  wish('boss', 247, P - 4.6, { for: 18 });
  b.ledge(246, P - 3, 3);
  wish('boss', 257, P - 6.8, { for: 18 });
  b.ledge(255, P - 5, 4);
  wish('boss', 266, P - 4.6, { for: 18 });
  b.ledge(265, P - 3, 3);
  b.put('gate', 285, P).rock(297, 299, 0, P);
  b.sky(0, 299, 0, 41);
  b.skies.splice(0, 1, [0, 102, 0, 41], [129, 299, 0, 41]);
  b.pearl(292, P - 5.6).ledge(290, (P - 4.6) | 0, 4);
  return {
    id: '8-1',
    name: 'The Night Shift',
    sub: 'Nobody can go home',
    look: LOOK,
    eyes: [{ x0: 243, x1: 271, eye: 0.84 }],
    W: b.W,
    H: b.H,
    g: b.g,
    wet: b.wet,
    things: b.things,
    flows: b.flows,
    hubs: b.hubs,
    line: [
      [-2, 40],
      [140, 22],
      [258, 3],
      [300, -4],
    ],
    marks: b.marks,
    decor: b.decor,
    covers: b.covers,
    skies: b.skies,
    pearls: b.pearls,
    start: { x: 4.5 * T, y: G * T },
    tide: null,
    tune: 'whale',
    boss: { kind: 'owl', x: 260 * T, y: P * T, wake: 247 * T, wall: [243, 270] },
    clams: b.things.filter((o) => o.t === 'clam').map((o) => ({ x: o.x, y: o.y })),
  };
}
