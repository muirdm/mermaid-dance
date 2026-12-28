// World 7: the Weather. The first story went down the drain. This one goes up.
// The new things in here: clouds that hold for a moment, wind and the weathercocks that turn it, lightning, and sheep. And a thin line that goes up through all of it.
import { T } from './sim.js';
import { Builder } from './lowtide.js';
const LOOK = {
  weather: true,
  inside: '#7f97cf',
  rock: {
    body: '#d3dff7',
    deep: '#b8c8ed',
    deeper: '#9db1e0',
    under: '#8398cd',
    side: '#c0cff0',
    top: '#ffffff',
    shine: '#ffffff',
    wet: '#e6f1ff',
    wetshine: '#ffffff',
    dot: '#eaf1ff',
    speck: ['#e6eefc', '#c9d6f4', '#aebfe8'],
    arc: '#e6eefc',
    both: true,
  },
};
export function build7() {
  const b = new Builder(306, 42),
    G = 30,
    M = 23,
    P = 12,
    cloud = (x, y, o = {}) => b.put('cloud', x, y, o),
    bolt = (x, y, at, o = {}) => b.put('bolt', x, y, { at, ...o }),
    wind = (x0, x1, y0, y1, v, o = {}) => b.winds.push({ x0, x1, y0, y1, v, ...o }),
    cock = (x, y, flips) => b.put('light', x, y, { flips, cock: true }),
    jet = (x, top, bottom, o = {}) => b.jets.push({ k: 0, x0: x, x1: x + 1, top, bottom, on: true, ...o });
  b.winds = [];
  b.jets = [];
  /* 1. As far as Norman goes. */
  b.ground(0, 20, G).rock(0, 1, 0, G);
  b.put('npc', 7, G, { who: 'norman' });
  b.say(3, G, 'norman', 'Up. This is as far as I go. Up is further up.', { w: 260, at: [7, G - 2] });
  b.row(11, 14, G - 0.2);
  b.say(15, G, 'biscuit', 'Clouds! I think they hold you for a moment. Not for two.', { w: 240 });
  /* 2. Clouds. There is something underneath, for whoever looks down. */
  cloud(24, G);
  cloud(29, G - 1);
  cloud(34, G - 2);
  cloud(39, G - 1);
  cloud(44, G);
  b.arc(26, 31, G - 3, 1.2)
    .arc(36, 41, G - 3.2, 1.2)
    .pearl(34, G - 6.4);
  b.rock(31, 37, 39, 41).put('chest', 36, 39, { gives: 'cloudhat' });
  jet(31, 28, 38);
  /* 3. Sheep. */
  b.ground(47, 64, G);
  b.put('npc', 50, G, { who: 'moss' });
  b.say(47, G, 'moss', 'Forty-one, forty-two... Now I have lost count again. Mind the sheep. They are very bouncy.', {
    w: 300,
    at: [50, G - 2],
  });
  b.put('sheep', 57, G).rock(65, 78, M, 41);
  b.shells([60, G - 5], [61.5, G - 7], [63, G - 8.4]);
  b.put('clam', 68, M);
  /* 4. Wind from behind. */
  wind(74, 95, 8, M + 3, 200);
  b.say(71, M, 'biscuit', 'Hold on to your hair!', { w: 200 });
  cloud(86, M - 0.5);
  b.arc(80, 91, M - 3.5, 2);
  b.ground(94, 109, M);
  b.put('gull', 87, M - 8);
  /* 5. Wind from the front. The bird on the pole knows a way. */
  b.rock(100, 102, M - 4, M);
  cock(101.4, M - 4, [71]);
  wind(107, 126, 6, M + 3, -270, { lane: 71 });
  cloud(113, M);
  cloud(118.5, M - 1);
  b.say(97, M, 'biscuit', 'That bird turns with the wind. Or does the wind turn with the bird?', { w: 260 });
  b.ledge(95, M - 9, 3).pearl(96, M - 10);
  b.ground(124, 157, M);
  b.put('clam', 127, M);
  /* 6. Thunder. */
  bolt(133, M - 8, 0);
  bolt(137, M - 8, 0.65);
  bolt(141, M - 8, 1.3);
  bolt(145, M - 8, 1.95);
  b.row(134, 144, M - 0.2, 2)
    .ledge(138, M - 4, 3)
    .pearl(139, M - 5);
  b.put('sheep', 150, M);
  /* 7. Warm air goes up, and so does she. */
  b.rock(160, 175, P - 2, 41).ground(158, 159, M);
  jet(156, P - 1, M - 1, { beat: [3, 1.3] });
  b.shells([157, 19], [157, 16], [157, 13]);
  b.ledge(149, 8, 3).put('chest', 150, 8, { gives: 'kite' });
  cloud(154, 10.6);
  b.put('clam', 164, P - 2);
  /* 8. All of it, in a row. */
  wind(178, 206, 0, 18, 230, { beat: [2, 1.8] });
  cloud(180, P - 1, { dx: 40 });
  cloud(186.5, P - 2);
  cloud(193, P - 1, { up: 60 });
  cloud(199.5, P, { dx: 50, speed: 1.3 });
  b.put('gull', 189, 2.4);
  bolt(190, 1, 0.4);
  b.pearl(193, 4.6);
  b.arc(183, 197, P - 5, 1.6);
  b.ground(206, 224, P);
  b.put('clam', 208, P);
  cock(212, P, [73, 74]);
  cock(218, P, [74]);
  b.say(209, P, 'biscuit', 'Two birds. I hope they are friends.', { w: 220 });
  wind(224, 235, 0, 17, -270, { lane: 73 });
  wind(236, 247, 0, 17, 270, { lane: 74 });
  cloud(229, P);
  cloud(235, P - 1);
  cloud(241, P);
  b.pearl(235, P - 6.4);
  /* 9. The field, and whoever is in a bad mood above it. */
  b.ground(246, 305, P);
  b.put('sheep', 251, P).put('clam', 256, P);
  b.say(254, P, 'biscuit', 'That cloud looks as if it is about to cry.', { w: 220 });
  b.put('gate', 298, P).rock(303, 305, 0, P);
  b.sky(0, 305, 0, 41);
  return {
    id: '7-1',
    name: 'The Weather',
    sub: 'It has been high tide for three days',
    look: LOOK,
    W: b.W,
    H: b.H,
    g: b.g,
    wet: b.wet,
    things: b.things,
    flows: b.flows,
    winds: b.winds,
    jets: b.jets,
    line: [
      [6, 42],
      [150, 20],
      [276, 5],
      [306, -4],
    ],
    marks: b.marks,
    decor: b.decor,
    covers: b.covers,
    skies: b.skies,
    pearls: b.pearls,
    start: { x: 4.5 * T, y: G * T },
    tide: null,
    tune: 'whale',
    boss: { kind: 'storm', x: 277 * T, y: P * T, wake: 266 * T, wall: [262, 290] },
    clams: b.things.filter((o) => o.t === 'clam').map((o) => ({ x: o.x, y: o.y })),
  };
}
