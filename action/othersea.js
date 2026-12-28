// World 6: the Other Sea. It is exactly like this one, only the other way up.
// The new things in here: curtains and bells that turn everything over, star crabs who stay on their own side, and whoever has been knocking.
import { T } from './sim.js';
import { Builder } from './lowtide.js';
const LOOK = {
  sky: ['#ffd9a0', '#f0a5c0', '#8f86d8'],
  inside: '#3d3570',
  other: true,
  rock: {
    body: '#8b88d8',
    deep: '#726db8',
    deeper: '#565096',
    under: '#413b78',
    side: '#615ba4',
    top: '#ffd3e6',
    shine: '#fff4fa',
    wet: '#d5a9cf',
    wetshine: '#efcfe6',
    dot: '#ffe08a',
    speck: ['#a29fe6', '#827dc8', '#6660a6'],
    arc: '#a29fe6',
    both: true,
  },
};
export function build6() {
  // The floor is at G. The ceiling is just as far from the middle: its last row is C.
  const b = new Builder(300, 40),
    G = 25,
    C = 14,
    up = { up: true },
    veil = (x, y0 = C + 1, y1 = G) => b.put('veil', x, y1, { h: (y1 - y0) * T }),
    bell = (x, y, o = {}) => b.put('bell', x, y, o),
    roof = (x0, x1, y) => b.rock(x0, x1, 0, y),
    thorn = (x0, x1, y) => b.coral(x0, x1, y);
  /* 1. Somebody has been waiting. */
  b.ground(0, 30, G).rock(0, 1, 0, G);
  roof(0, 96, C);
  b.put('npc', 11, C + 1, { who: 'queen', ...up });
  b.say(5, G, 'queen', 'At LAST! I have been knocking for weeks. You are upside down, by the way.', { w: 320, at: [11, C + 8] });
  b.row(16, 19, G - 0.2);
  /* 2. Through the curtain. The floor stops, and the ceiling doesn't. */
  veil(25);
  b.row(30, 34, C + 1.8).row(39, 42, C + 1.8);
  b.put('moon', 47, C + 1, { ...up, r: 90 });
  veil(55);
  b.ground(51, 100, G);
  b.put('clam', 60, G);
  /* 3. Now quickly. */
  thorn(64, 67, G - 1);
  veil(63);
  thorn(70, 73, C + 1);
  veil(69);
  b.put('moon', 77, G, { r: 60 });
  thorn(80, 83, G - 1);
  veil(79);
  thorn(86, 89, C + 1);
  veil(85);
  b.shells([65.5, C + 2.2], [71.5, G - 1], [81.5, C + 2.2], [87.5, G - 1]);
  b.pearl(76, C + 1.9);
  /* 4. A bell. It is always there when somebody needs it, once on each side. */
  b.put('clam', 92, G);
  b.say(90, G, 'biscuit', 'A bell! Shall we ring it?', { w: 160 });
  bell(95, G);
  bell(99, C + 1, up);
  roof(97, 112, C);
  b.rock(101, 102, C + 1, C + 5).ground(101, 112, G);
  b.rock(105, 106, G - 5, G - 1).rock(109, 110, C + 1, C + 5);
  bell(103.5, G);
  bell(107.5, C + 1, up);
  bell(103.5, C + 1, up);
  bell(107.5, G);
  b.put('puffer', 104, 20, { up: 60 });
  /* 5. A house with two floors, six rooms, and curtains in some of the doorways. It matters which way up she comes in. */
  b.ground(113, 158, 34)
    .rock(113, 158, 0, 5)
    .rock(113, 113, 0, 20)
    .rock(113, 113, G, 34)
    .rock(158, 158, 6, 14)
    .rock(158, 158, 19, 33)
    .ground(159, 170, G);
  b.rock(114, 157, 19, 20).hole(118, 121, 19, 20).hole(134, 137, 19, 20).hole(150, 153, 19, 20); // through the ceilings
  b.rock(126, 127, 10, 18).rock(126, 127, 21, 29).rock(143, 144, 10, 14).rock(143, 144, 25, 29); // walls. What is left open, next to a floor or next to a ceiling, is a door
  veil(126.5, 30, 34);
  veil(143.5, 6, 10);
  b.put('moon', 131, 21, { ...up, r: 70 })
    .put('moon', 140, 34, { r: 80 })
    .put('moon', 147, 19, { r: 60 });
  b.row(116, 117, 33.8).row(146, 149, 33.8);
  b.pearl(155, 33).pearl(139, 7.4);
  bell(116, 6, up);
  b.put('chest', 124, 19, { gives: 'paws' });
  bell(115.4, 19);
  b.put('clam', 163, G);
  /* 6. The tower. Falling up is only falling. */
  roof(159, 172, C);
  b.ground(171, 171, G).rock(172, 173, 0, C);
  b.ground(171, 188, 38).rock(171, 188, 0, 1);
  b.rock(171, 173, G, 39).rock(186, 188, 0, C).rock(186, 188, G, 39);
  bell(168, G);
  b.put('clam', 166, G);
  b.rock(174, 178, 10, 10).rock(181, 185, 6, 6).coral(174, 178, 11).coral(181, 185, 7);
  b.coral(178, 185, 2);
  b.rock(174, 179, 29, 29).coral(174, 179, 28).rock(181, 185, 33, 33).coral(181, 185, 32);
  bell(175.5, 2, up);
  b.pearl(176.6, 3.4);
  bell(184, 38);
  b.put('chest', 175.6, 38, { gives: 'dragontail' });
  b.shells([180, 8], [180, 12], [180, 16], [180, 21], [180, 26], [180, 31]);
  b.ground(186, 262, G);
  roof(186, 262, C);
  /* 7. Everything, in a hurry. */
  b.put('clam', 189, G);
  b.put('npc', 193, C + 1, { who: 'queen', ...up });
  b.say(188, G, 'queen', 'We used to take turns with the water. Then your drain got blocked, and now I have ALL of it. It is very loud.', {
    w: 260,
    at: [193, C + 8.4],
  });
  thorn(200, 204, G - 1);
  veil(199);
  b.hole(208, 215, 0, C);
  veil(206.5);
  b.put('gull', 211, 8);
  thorn(218, 221, C + 1);
  b.put('moon', 219, G, { r: 60 });
  thorn(225, 229, G - 1);
  veil(224);
  b.hole(233, 241, G, 39);
  b.hole(236, 238, 0, C).rock(236, 238, 0, C - 3);
  b.pearl(237, C - 0.4);
  b.put('puffer', 233, 19, { up: 60 });
  veil(243.4);
  b.put('clam', 247, G);
  b.say(246, G, 'biscuit', 'Can you feel that? It is pulling.', { w: 200 });
  /* 8. The Undertow. */
  b.ground(263, 299, G);
  roof(263, 299, C);
  b.put('plug', 262, G);
  b.put('gate', 295, G).rock(298, 299, 0, G);
  b.sky(0, 299, 0, 39);
  return {
    id: '6-1',
    name: 'The Other Sea',
    sub: 'Who has been knocking?',
    look: LOOK,
    turns: true,
    eye: 0.76,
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
    tune: 'whale',
    boss: { kind: 'under', x: 269 * T, y: G * T, mid: 20, wake: 258 * T, wall: [255, 281] },
    clams: b.things.filter((o) => o.t === 'clam').map((o) => ({ x: o.x, y: o.y })),
  };
}
