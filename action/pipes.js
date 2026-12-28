// World 5: the Pipes. Everything that ever went down a drain ends up in here.
// The new things in here: pipes that swallow her and spit her out somewhere else, knobs that send a pipe another way, and water that comes in pulses.
import { T } from './sim.js';
import { Builder } from './lowtide.js';
const LOOK = {
  sky: ['#17433f', '#2f7a6b', '#8fc79a'],
  inside: '#12332f',
  pipes: true,
  rock: {
    body: '#b0764f',
    deep: '#935d42',
    deeper: '#6d4335',
    under: '#4b2d28',
    side: '#7f5039',
    top: '#8fd18a',
    shine: '#d4f2b8',
    wet: '#79b487',
    wetshine: '#b5dba4',
    dot: '#e6f7c4',
    speck: ['#c58a60', '#a56b4b', '#7e4f3d'],
    arc: '#c58a60',
  },
};
export function build5() {
  const b = new Builder(292, 28),
    G = 19,
    tubes = {};
  // A pipe goes in at one place, along some corners, and comes out at a spitter or at a knob. col: its color. Knobs have the color of the bend that they turn.
  const tube = (id, to, pts, col = '#5fb0a5') => (tubes[id] = { to, pts, col }),
    enter = (x, y, tb, face = 'u') => b.put('pipe', x, y, { tube: tb, face }),
    spit = (name, x, y, face, power = 1) => b.put('spitter', x, y, { name, face, power }),
    knob = (id, x, y, ways, col, at, s = 0) => b.put('knob', x, y, { jid: id, ways, col, at, s });
  /* 1. Down here it is all plumbing. */
  b.ground(0, 24, G).rock(0, 1, 0, G).put('npc', 9, G, { who: 'kevin' });
  b.say(4, G, 'kevin', 'I did not touch anything! I was only LOOKING at the pipe, and then I was in it.', { w: 300, at: [9, G - 2] });
  b.row(12, 15, G - 0.2);
  b.rock(24, 38, G - 10, 27);
  enter(20.5, G, 'a');
  tube('a', 'A', [
    [20.5, 21],
    [22, 21],
    [22, 5],
    [28, 5],
    [28, 11],
    [30, 11],
  ]);
  spit('A', 30, G - 10, 'u', 0.9);
  b.shells([30, G - 13], [30, G - 14.4], [30, G - 15.8]);
  b.say(17, G, 'biscuit', "It is breathing in. Hold on to something. Or don't.", { w: 160 });
  /* 2. Pipes that spit. */
  enter(36, G - 10, 'b');
  tube('b', 'B', [
    [36, 12],
    [40, 12],
    [40, 14],
    [38, 14],
  ]);
  spit('B', 39.4, G - 4, 'r', 1.42);
  b.arc(43, 49, G - 6, 1.6);
  b.ground(52, 62, G - 2)
    .put('clam', 54, G - 2)
    .put('leak', 57, 3)
    .put('leak', 60, 3, { at: 0.9 })
    .row(56, 60, G - 2.2);
  b.rock(55, 62, 1, 2);
  /* 3. The first knob. */
  b.ground(63, 90, G).rock(80, 83, 4, 27);
  enter(66, G, 'c');
  knob('J1', 71, G, ['c1', 'c2'], '#ff6f59', [70, 9]);
  tube('c', 'J1', [
    [66, 21],
    [68, 21],
    [68, 9],
    [70, 9],
  ]);
  tube(
    'c1',
    'C1',
    [
      [70, 5],
      [66, 5],
      [66, 7],
    ],
    '#ff6f59',
  );
  tube(
    'c2',
    'C2',
    [
      [74, 9],
      [74, 13],
      [79, 13],
      [79, 2],
      [81.5, 2],
      [81.5, 3],
    ],
    '#ff6f59',
  );
  b.rock(64, 68, 9, 9);
  spit('C1', 66, 9, 'u', 0.7);
  b.shells([64.4, 8.6], [67.6, 8.6]);
  spit('C2', 81.5, 4, 'u', 0.7);
  b.put('crab', 87, G).put('crab', 85, G);
  // The ledge that the wrong way leads to is not as useless as it looks.
  b.rock(63, 63, 5, 9).ledge(58, 6, 3).put('chest', 59, 6, { gives: 'halo' });
  /* 4. The water main. The water comes in pulses, and there are places to hide. */
  b.ground(91, 139, 27).rock(91, 139, 0, 12).hole(91, 94, 0, 12).hole(135, 139, 0, 12).water(91, 139, G, 26);
  b.rock(91, 92, G, 27);
  b.ground(136, 150, G - 2)
    .hole(136, 138, G + 4, 26)
    .water(136, 138, G + 4, 26);
  b.rock(97, 134, G - 6, G - 1);
  b.put('clam', 89, G);
  for (const [x, y0, y1] of [
    [102, 19, 21],
    [110, 24, 26],
    [118, 19, 21],
    [126, 24, 26],
  ])
    b.rock(x, x + 1, y0, y1);
  b.flows.push({ x: 97 * T, y: G * T, w: 38 * T, h: 8 * T, vx: -520, carry: -520, beat: [1.5, 1.7] });
  b.row(105, 108, 25.6).row(113, 116, 20.8).row(121, 124, 25.6);
  b.put('puffer', 114, 25, { up: 40 }).put('puffer', 130, 22, { up: 60 });
  b.pearl(120.6, 20.6);
  b.rock(135, 135, G - 6, G + 2);
  b.hole(136, 137, G - 2, 26)
    .water(136, 137, G - 1, 26)
    .ground(138, 150, G - 2)
    .ground(136, 137, 27);
  /* 5. The big one. Four colors, three knobs, and five ways out. */
  b.ground(151, 196, G).rock(193, 200, G - 13, 27);
  b.put('clam', 142, G - 2);
  enter(154, G, 'd');
  tube('d', 'J2', [
    [154, 21],
    [156, 21],
    [156, 14],
    [160, 14],
  ]);
  knob('J2', 160, G, ['d1', 'd2'], '#ff6f59', [160, 14]);
  tube(
    'd1',
    'J3',
    [
      [160, 9],
      [166, 9],
    ],
    '#ff6f59',
  );
  tube('d2', 'J4', [[172, 14]], '#ff6f59');
  knob('J3', 166, G, ['e1', 'e2'], '#ffc23d', [166, 9]);
  tube(
    'e1',
    'E1',
    [
      [166, 4],
      [160, 4],
      [160, 6],
    ],
    '#ffc23d',
  );
  tube(
    'e2',
    'E2',
    [
      [178, 9],
      [178, 5],
      [174, 5],
      [174, 6],
    ],
    '#ffc23d',
  );
  knob('J4', 172, G, ['f1', 'f2'], '#b98cff', [172, 14]);
  tube(
    'f1',
    'E3',
    [
      [172, 11.6],
      [184, 11.6],
      [184, 14],
    ],
    '#b98cff',
  );
  tube(
    'f2',
    'E4',
    [
      [188, 14],
      [188, 3],
      [195.5, 3],
      [195.5, 5],
    ],
    '#b98cff',
  );
  b.rock(157, 162, 8, 8);
  spit('E1', 160, 8, 'u', 0.6);
  b.pearl(158, 7);
  b.rock(172, 176, 8, 8);
  spit('E2', 174, 8, 'u', 0.6);
  b.put('chest', 172.6, 8, { gives: 'turtleshell' });
  spit('E3', 184, 14, 'd');
  b.row(181, 187, G - 0.2);
  spit('E4', 195.5, G - 13, 'u', 0.7);
  /* 6. From one to the next. */
  enter(199, G - 13, 'g');
  tube('g', 'F', [
    [199, 9],
    [203, 9],
    [203, 12],
  ]);
  spit('F', 203.6, 14, 'r', 1.5);
  b.arc(207, 214, 10, 1.4);
  b.ground(217, 219, G - 3);
  enter(218, G - 3, 'h');
  tube('h', 'H', [
    [218, 20],
    [222, 20],
    [222, 16],
  ]);
  b.ground(222, 223, G - 2);
  spit('H', 222.4, G - 2, 'u', 1.72);
  b.shells([222.4, 12], [222.4, 9.6], [222.4, 7.2]);
  b.pearl(222.4, 2.6);
  b.ledge(226, 8, 3).ledge(232, 10, 3);
  b.put('gull', 230, 4).put('puffer', 236, 9, { up: 60 });
  b.ground(238, 242, G - 6)
    .rock(240, 242, 0, 5)
    .put('leak', 241, 6);
  enter(240, G - 6, 'k');
  tube('k', 'K', [
    [240, 20],
    [236, 20],
    [236, 15],
  ]);
  b.ground(235, 236, G - 3);
  spit('K', 235.6, G - 3, 'u', 1.18);
  b.pearl(235.6, 7);
  // Everybody is careful not to fall into this one. It has a bottom, though.
  b.rock(227, 232, 25, 27).put('chest', 228.4, 25, { gives: 'antlers' });
  enter(231, 25, 'm');
  tube('m', 'K', [
    [231, 26],
    [233, 26],
    [233, 14],
    [235.6, 14],
  ]);
  /* 7. Hairold. */
  b.ground(243, 291, G).put('clam', 246, G).sky(0, 291, 0, 27);
  b.say(245, G, 'biscuit', 'Something down here has a LOT of hair.', { w: 200 });
  b.pearl(243, 9);
  b.rock(253, 281, 0, G - 9);
  b.put('gate', 286, G).rock(290, 291, 0, G);
  return {
    id: '5-1',
    name: 'The Pipes',
    sub: 'Who is blocking the drain?',
    look: LOOK,
    tubes,
    eyes: [
      { x0: 63, x1: 80, eye: 0.84 },
      { x0: 151, x1: 193, eye: 0.84 },
    ],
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
    tune: 'hammock',
    boss: {
      kind: 'hair',
      x: 267.5 * T,
      y: G * T,
      wake: 257 * T,
      wall: [254, 280],
      pipes: [
        { x: 258, y: G },
        { x: 267, y: G },
        { x: 276, y: G },
        { x: 262.5, y: G - 8, up: true },
        { x: 271.5, y: G - 8, up: true },
      ],
    },
    clams: b.things.filter((o) => o.t === 'clam').map((o) => ({ x: o.x, y: o.y })),
  };
}
