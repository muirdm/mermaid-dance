// World 4: the Unlit Bit. Somebody has eaten the lights.
// The new things in here: lamps, stones that are only there in the light, stones that are only there in the dark, sparks to carry, fluff that looks like monsters, and mirrors.
import { T, DOOR, SHY, NIGHT } from './sim.js';
import { Builder } from './lowtide.js';
const LOOK = {
  sky: ['#1d1740', '#33286b', '#4a3a86'],
  inside: '#17112f',
  deepsea: true,
  dark: 0.91,
  rock: {
    body: '#5b4f92',
    deep: '#483d7a',
    deeper: '#352c60',
    under: '#251d4a',
    side: '#40356e',
    top: '#9fd8d2',
    shine: '#d6f5ee',
    wet: '#7fb8c0',
    wetshine: '#b6dfe0',
    dot: '#ffd98a',
    speck: ['#6d61a6', '#544887', '#40356e'],
    arc: '#6d61a6',
  },
};
export function build4() {
  const b = new Builder(290, 28),
    G = 19,
    shy = (x0, x1, y) => b.fill(x0, x1, y, y, SHY),
    night = (x0, x1, y) => b.fill(x0, x1, y, y, NIGHT),
    lamp = (x, y, r, o = {}) => b.put('lamp', x, y, { r: r * T, ...o }),
    mirror = (x, y, s) => b.put('mirror', x, y + 1, { cx: x, cy: y, s });
  /* 1. The last lamp but one. */
  b.ground(0, 24, G).rock(0, 1, 0, G).put('npc', 9, G, { who: 'glimmer' });
  lamp(6, G, 8, { on: true });
  b.say(4, G, 'glimmer', 'Bernard is afraid of the dark. So he ate all the lights. Now it is dark.', { w: 300, at: [9, G - 2] });
  b.row(14, 17, G - 0.2);
  lamp(23, G, 11);
  shy(25, 36, G);
  b.arc(27, 34, G - 1.4, 1.2);
  b.ground(37, 40, G);
  /* 2. This one does not stay on. */
  lamp(39, G, 17, { for: 5 });
  shy(42, 43, G - 1);
  shy(46, 47, G - 3);
  shy(50, 51, G - 5);
  shy(54, 55, G - 3);
  b.shells([42.5, G - 2.4], [46.5, G - 4.4], [50.5, G - 6.4], [54.5, G - 4.4]);
  shy(49, 51, G - 10);
  b.pearl(50, G - 11);
  b.ground(57, 84, G - 2).put('clam', 59, G - 2);
  /* 3. Things in the dark. */
  b.say(61, G - 2, 'biscuit', 'Something is looking at us.', { w: 160 });
  b.put('shade', 68, G - 3)
    .put('shade', 76, G - 5)
    .put('shade', 81, G - 3);
  lamp(72, G - 2, 5);
  lamp(83, G - 2, 7, { on: true });
  b.row(65, 67, G - 2.2).row(77, 79, G - 2.2);
  // There is a way up here that nobody sees, because everybody leaves the lamp on.
  night(80, 82, G - 6);
  night(84, 86, G - 10);
  night(79, 81, G - 14);
  b.rock(70, 76, G - 14, G - 14).put('chest', 72, G - 14, { gives: 'witch' });
  /* 4. A light to carry. */
  b.ground(85, 90, G - 2).put('spark', 88, G - 4);
  shy(92, 94, G - 2);
  shy(97, 98, G - 4);
  shy(101, 103, G - 5);
  shy(106, 107, G - 3);
  b.ground(110, 113, G - 2).put('spark', 111.5, G - 4);
  shy(115, 116, G - 4);
  shy(119, 120, G - 7);
  shy(115, 116, G - 10);
  shy(119, 121, G - 12);
  b.pearl(120, G - 13);
  shy(123, 125, G - 5);
  shy(128, 129, G - 3);
  b.put('puffer', 104, G - 9, { up: 50 });
  b.arc(97, 103, G - 6.4, 0.8);
  b.ground(131, 137, G - 2).put('clam', 133, G - 2);
  /* 5. On, off, on, off. */
  lamp(146, G - 4, 13, { beat: [1.7, 1.7] });
  b.rock(146, 146, G - 4, G - 4);
  shy(139, 141, G - 3);
  night(143, 145, G - 5);
  shy(147, 149, G - 7);
  night(151, 153, G - 5);
  shy(155, 157, G - 5);
  b.arc(139, 145, G - 7.4, 0.6);
  b.pearl(148, G - 12);
  night(143, 144, G - 9);
  /* 6. A very long beam, and some mirrors. */
  b.ground(159, 193, G)
    .rock(159, 160, 0, G - 14 + 3)
    .rock(159, 193, 0, 0)
    .rock(193, 195, 0, G - 4);
  b.ground(194, 196, G);
  b.fill(194, 194, G - 3, G - 1, DOOR);
  b.put('clam', 161, G);
  mirror(168, 9, 1);
  mirror(168, 16, 0);
  mirror(181, 16, 1);
  mirror(181, 5, 1);
  b.put('bud', 190, 6, { cx: 190, cy: 5 });
  b.ledge(163, 15, 3).ledge(165, 12, 2);
  shy(175, 177, 15);
  shy(179, 180, 13);
  shy(182, 183, 11);
  shy(179, 180, 9);
  shy(182, 183, 7);
  shy(171, 179, 6);
  b.pearl(171, 4.6);
  shy(169, 170, 8);
  shy(166, 167, 5);
  b.rock(161, 164, 4, 4).put('chest', 162, 4, { gives: 'octoskirt' });
  b.say(160, G, 'biscuit', 'The sleepy flower at the top has not seen any light for days.', { w: 260 });
  /* 7. All of it. */
  b.ground(197, 203, G).put('spark', 201, G - 2);
  shy(205, 206, G - 2);
  night(209, 211, G - 3);
  lamp(214, G - 4, 9.5, { on: true });
  b.rock(213, 215, G - 4, G - 4);
  shy(217, 218, G - 6);
  b.put('spark', 217.5, G - 8);
  shy(221, 223, G - 7);
  b.put('shade', 220, G - 10).put('shade', 227, G - 9);
  shy(226, 227, G - 5);
  b.ground(230, 236, G - 3).put('spark', 232, G - 5);
  shy(238, 239, G - 5);
  shy(242, 243, G - 8);
  b.pearl(243, G - 12);
  shy(246, 247, G - 5);
  b.ground(249, 289, G);
  b.put('clam', 251, G);
  /* 8. Bernard. */
  b.say(250, G, 'biscuit', 'It is very quiet. And very big.', { w: 200 });
  lamp(262, G, 5.5, { on: true });
  lamp(269, G, 5.5);
  lamp(276, G, 5.5);
  b.put('gate', 285, G).rock(288, 289, 0, G);
  return {
    id: '4-1',
    name: 'The Unlit Bit',
    sub: 'Who ate the lights?',
    look: LOOK,
    beam: { from: [161, 9], dir: [1, 0], min: 161 },
    W: b.W,
    H: b.H,
    g: b.g,
    wet: b.wet,
    things: b.things,
    flows: b.flows,
    marks: b.marks,
    decor: b.decor,
    covers: b.covers,
    skies: b.skies,
    pearls: b.pearls,
    start: { x: 4.5 * T, y: G * T },
    tide: null,
    tune: 'tiptoe',
    boss: { kind: 'angler', x: 273 * T, y: G * T, wake: 260 * T, wall: [257, 281] },
    clams: b.things.filter((o) => o.t === 'clam').map((o) => ({ x: o.x, y: o.y })),
  };
}
