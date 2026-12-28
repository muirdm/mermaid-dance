// World 9: the Moon. Nothing weighs much up here, and somebody has tied a line around all of it.
// The new things in here: long, slow jumps, the line to slide along, bunnies made of dust, and every now and then a pull from far below.
import { T } from './sim.js';
import { Builder } from './lowtide.js';
const LOOK = {
  lunar: true,
  inside: '#6d6590',
  rock: {
    body: '#e2d9b8',
    deep: '#cabf9f',
    deeper: '#aba087',
    under: '#857b6b',
    side: '#cfc4a4',
    top: '#fff6d8',
    shine: '#ffffff',
    wet: '#e9e0c0',
    wetshine: '#fff6d8',
    dot: '#d8cda9',
    speck: ['#d1c6a2', '#b8ad8e', '#988d77'],
    arc: '#d1c6a2',
    both: true,
  },
};
export function build9() {
  const b = new Builder(300, 46),
    G = 34,
    rope = (x0, y0, x1, y1) => b.ropes.push({ id: b.ropes.length + 1, x0, y0, x1, y1 }),
    hop = (x, y) => b.put('hopper', x, y),
    jet = (x, top, bottom, o = {}) => b.jets.push({ k: 0, x0: x, x1: x + 1, top, bottom, on: true, ...o }),
    tug = (x0, x1, y0, y1, v, beat, at = 0) => {
      b.put('tug', (x0 + x1) / 2, (y0 + y1) / 2, { n: b.winds.length });
      b.winds.push({ x0, x1, y0, y1, v, beat, at, tug: true });
    };
  b.ropes = [];
  b.winds = [];
  b.jets = [];
  /* 1. Somebody who cannot get up. */
  b.ground(0, 24, G).rock(0, 1, 0, G);
  b.put('npc', 9, G, { who: 'moonhill' });
  b.say(4, G, 'moonhill', 'Oh, visitors! Please excuse me for not getting up. I am tied to something.', { w: 260, at: [9, G - 2.6] });
  b.row(15, 18, G - 0.2);
  b.arc(20, 32, G - 5, 3);
  /* 2. Long, slow jumps. */
  b.rock(33, 36, G - 1, 45).rock(47, 51, G - 7, 45);
  b.shells([41, G - 9], [43, G - 10], [45, G - 10]);
  b.ledge(38, G - 16, 3).pearl(39, G - 17);
  b.ground(60, 88, G - 2);
  b.put('clam', 49, G - 7);
  /* 3. Dust bunnies. */
  hop(66, G - 2);
  hop(70, G - 2);
  hop(73, G - 2);
  hop(81, G - 2);
  b.rock(76, 77, G - 6, G - 3);
  b.row(68, 72, G - 2.2);
  b.put('clam', 62, G - 2);
  b.say(61, G - 2, 'biscuit', 'Those are dust bunnies. Real ones!', { w: 220 });
  /* 4. A tower, and the line. */
  b.rock(86, 90, G - 12, 45);
  b.ledge(80, G - 9, 4);
  b.rock(92, 96, G - 22, 45);
  b.put('clam', 94, G - 22);
  b.say(92, G - 22, 'biscuit', 'It is the line! I wonder whether it would hold us.', { w: 240 });
  rope(95, G - 25.4, 127, G - 12);
  b.shells([103, G - 20.4], [109, G - 17.9], [115, G - 15.4], [121, G - 12.9]);
  b.ground(127, 134, G - 6);
  b.put('clam', 130, G - 6);
  b.rock(108, 112, G - 6, G - 5).put('chest', 110, G - 6, { gives: 'spacehelmet' });
  jet(113, G - 16, G + 4);
  b.rock(113, 114, G + 5, 45);
  /* 5. It pulls. Only the craters are out of the way. */
  tug(135, 183, 8, 40, -430, [0.9, 3.4]);
  b.ground(135, 146, G - 6).hole(139, 142, G - 6, G - 5);
  b.say(131, G - 6, 'biscuit', 'It moved! Something is pulling on the line. Hold on to something!', { w: 260 });
  b.rock(152, 157, G - 5, 45).rock(151, 151, G - 7, 45);
  b.rock(164, 169, G - 8, 45).rock(163, 163, G - 10, 45);
  b.rock(176, 187, G - 6, 45).rock(175, 175, G - 8, 45);
  hop(181, G - 6);
  b.pearl(160, G - 15);
  b.put('clam', 185, G - 6);
  b.shells([148.5, G - 11], [160, G - 12], [172, G - 13]);
  /* 6. Warm places. The moon breathes, and there are lines from everywhere to everywhere. */
  jet(192, G - 22, G - 2, { beat: [2.6, 1.6] });
  b.rock(192, 193, G - 1, 45);
  rope(195, G - 24, 216, G - 15);
  rope(217, G - 22, 199, G - 28);
  b.rock(217, 220, G - 13, 45);
  b.pearl(197.4, G - 27.6).ledge(196, (G - 26.4) | 0, 3);
  jet(218, G - 24, G - 14, { beat: [1.6, 1.6] });
  hop(228, G - 9);
  b.rock(224, 232, G - 9, 45);
  b.put('clam', 225, G - 9);
  b.put('chest', 206, G - 30, { gives: 'moonballoon' }).ledge(205, G - 30, 3);
  rope(222, G - 20, 244, G - 11);
  /* 7. The end of the line. */
  b.ground(238, 299, G - 4);
  hop(241, G - 4);
  hop(251, G - 4);
  b.pearl(235, G - 1);
  b.rock(233, 237, G, 45);
  jet(233, G - 10, G - 1);
  b.put('clam', 246, G - 4);
  b.say(244, G - 4, 'biscuit', 'That is a hook. A very, very big one. And there is somebody on it!', { w: 240 });
  for (const [x0, x1] of [
    [257, 263],
    [271, 277],
  ])
    b.things.push({ t: 'npc', who: 'dustbed', x: ((x0 + x1 + 1) / 2) * T, y: (G - 4) * T, wide: x1 - x0 + 1 });
  b.put('gate', 291, G - 4).rock(297, 299, 0, G - 4);
  b.pearl(284, G - 14).ledge(283, G - 13, 3);
  b.sky(0, 299, 0, 45);
  return {
    id: '9-1',
    name: 'The Moon',
    sub: 'Who is on the other end?',
    look: LOOK,
    eyes: [{ x0: 253, x1: 282, eye: 0.84 }],
    light: 0.42,
    W: b.W,
    H: b.H,
    g: b.g,
    wet: b.wet,
    things: b.things,
    flows: b.flows,
    winds: b.winds,
    jets: b.jets,
    ropes: b.ropes,
    marks: b.marks,
    decor: b.decor,
    covers: b.covers,
    skies: b.skies,
    pearls: b.pearls,
    start: { x: 4.5 * T, y: G * T },
    tide: null,
    tune: 'whale',
    boss: {
      kind: 'hook',
      x: 268 * T,
      y: (G - 4) * T,
      wake: 257 * T,
      wall: [253, 281],
      dust: [
        [257, 263],
        [271, 277],
      ],
    },
    clams: b.things.filter((o) => o.t === 'clam').map((o) => ({ x: o.x, y: o.y })),
  };
}
