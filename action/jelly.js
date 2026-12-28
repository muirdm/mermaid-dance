// World 2: the Jellyworks. Somebody left the tap on, and it has been making jelly ever since.
// The new things in here: jelly floors, belts, stamps, steam with valves, and a bucket that has to be filled with the wrong sort of help.
import { T, JELLY, BELTL, BELTR } from './sim.js';
import { Builder } from './lowtide.js';
const LOOK = {
  sky: ['#6a4f9e', '#c98bc4', '#f6b8b0'],
  inside: '#40264f',
  works: true,
  rock: {
    body: '#b9719c',
    deep: '#96588a',
    deeper: '#6f4175',
    under: '#54305c',
    side: '#8a4f80',
    top: '#ffe3ef',
    shine: '#ffffff',
    wet: '#e7a8cf',
    wetshine: '#f6cbe2',
    dot: '#f3b3cf',
    speck: ['#cc86ad', '#a96999', '#855089'],
    arc: '#cf86ad',
  },
};
export function build2() {
  const b = new Builder(330, 28),
    G = 19,
    tile = (x0, x1, y0, y1, v) => b.fill(x0, x1, y0, y1, v),
    jet = (k, x, top, bottom, o = {}) => b.jets.push({ k, x0: x + b.o, x1: x + 1 + b.o, top, bottom, ...o });
  b.jets = [];
  /* 1. In through the back door. Fizzwick has lost control of it. */
  b.ground(0, 24, G).rock(0, 1, 0, G).put('npc', 9, G, { who: 'fizzwick' }).deco('jars', 5, G).deco('jars', 20, G);
  b.say(4, G, 'fizzwick', 'I only went to lunch! It has been making jelly for NINE DAYS!', { w: 300, at: [9, G - 2] });
  b.row(12, 14, G - 0.2).put('blob', 17, G);
  /* 2. A floor made of it. Fall on it and it throws you back. Drop on it like a stone, and it really throws you. */
  b.ground(25, 28, G + 2);
  tile(25, 28, G, G + 1, JELLY);
  b.arc(25, 28, G - 3, 1.4);
  b.ground(29, 38, G - 5)
    .row(31, 34, G - 5.2)
    .put('blob', 36, G - 5)
    .deco('post', 30, G - 5, { text: 'dive' });
  b.ground(39, 42, G - 3);
  tile(39, 42, G - 5, G - 4, JELLY);
  b.shells([40.5, G - 8], [40.5, G - 10], [40.5, G - 12]);
  b.ground(43, 50, G - 13).pearl(47, G - 14);
  b.put('clam', 49, G - 13);
  // High over the way in, on the side nobody looks at once they know how to bounce.
  b.ledge(17, G - 11, 3).put('chest', 18, G - 11, { gives: 'flowers' });
  /* 3. The line: belts that carry her, and stamps that come down. */
  b.ground(51, 53, G - 9)
    .ground(54, 92, G - 6)
    .rock(54, 86, 0, G - 14);
  tile(57, 67, G - 6, G - 6, BELTL);
  for (const [x, at] of [
    [59.5, 0],
    [64.5, 0.9],
  ])
    b.put('stamp', x, G - 6, { from: G - 13, at });
  b.row(56, 58, G - 6.2).row(61, 63, G - 6.2);
  b.put('blob', 69, G - 6);
  tile(71, 80, G - 6, G - 6, BELTR);
  b.put('stamp', 74.5, G - 6, { from: G - 13, at: 0.4 }).put('crab', 73, G - 6, { speed: 60 });
  b.hole(81, 85, G - 6, 27)
    .ground(81, 85, G + 3)
    .coral(81, 85, G + 2);
  b.arc(80, 86, G - 8, 1.6);
  // This stamp is the odd one: there is room to go up with it.
  b.hole(76, 79, 1, G - 14)
    .rock(76, 79, 0, 0)
    .hole(80, 84, 2, 4)
    .put('stamp', 77.5, G - 6, { from: G - 13, at: 1.6, ride: 4 })
    .put('chest', 83, 5, { gives: 'pigtails' })
    .shells([81.4, 4.4]);
  /* 4. The steam room. Every valve moves the steam in more than one pipe. */
  b.ground(93, 105, G)
    .rock(93, 94, 0, G - 12)
    .put('npc', 93.4, G, { who: 'fizzwick' })
    .put('clam', 95.4, G);
  [
    [97, [0, 1]],
    [99.6, [1, 2, 3]],
    [102.2, [0, 2]],
    [104.8, [3]],
  ].forEach(([x, flips], k) => b.put('valve', x, G, { k, flips }));
  b.ground(106, 146, G + 1).coral(106, 146, G);
  [
    [111, 0, 0],
    [121, 1, 1],
    [131, 2, 0],
    [141, 3, 0],
  ].forEach(([x, k, on]) => {
    b.hole(x, x + 1, G, G);
    jet(k, x, G - 10, G, { on: !!on });
  });
  b.say(94, G, 'fizzwick', 'Do NOT touch the valves! ...All right, touch the valves.', { w: 260, at: [93.4, G - 3] });
  // The third pipe is wide enough to fall into, but not while it is blowing.
  b.hole(131, 132, G, G + 5)
    .hole(127, 136, G + 3, G + 5)
    .put('chest', 128.4, G + 6, { gives: 'longgloves' })
    .put('valve', 135, G + 6, { k: 4, flips: [2] })
    .pearl(130, G + 5);
  b.jets.find((j) => j.k === 2).bottom = G + 5;
  b.ground(147, 175, G - 2)
    .put('clam', 150, G - 2)
    .deco('jars', 154, G - 2)
    .row(156, 159, G - 2.2)
    .put('blob', 162, G - 2)
    .put('blob', 165, G - 2)
    .put('barnacle', 171, G - 2);
  /* 5. Steam that comes and goes. */
  [
    [178, 0],
    [186, 0.5],
    [194, 0],
  ].forEach(([x, at], i) => {
    jet(10 + i, x, G - 9, 27, { on: true, beat: [1.7, 1.1], at: at * 2.8 });
    b.arc(x - 1, x + 2, G - 11, 0.8);
  });
  b.put('gull', 190, G - 14)
    .ledge(182, G - 7, 2)
    .ledge(190, G - 9, 2)
    .ground(199, 206, G - 8)
    .put('clam', 201, G - 8)
    .pearl(182.5, G - 13)
    .ledge(181, G - 12, 2);
  /* 6. Weigh it down. The bucket only wants jelly, and the jelly only wants her. */
  b.rock(207, 208, G - 8, 27)
    .ground(207, 240, G)
    .rock(207, 208, 0, G - 14)
    .rock(209, 236, 0, 1)
    .rock(237, 240, 8, 27)
    .rock(237, 238, 0, 3);
  b.hole(219, 222, G, G + 3)
    .put('bucket', 220.5, G + 1, { want: 3, more: 5 })
    .put('pan', 234, G - 0.7, { w: 150, up: [0, 0.5, 1, 11, 11.4, 16.6] })
    .put('spout', 212, G - 11, { max: 3 })
    .deco('jars', 227, G);
  b.say(209, G, 'biscuit', 'That lift is holding its breath. It wants something heavy on the other end of the rope.', { w: 260, h: 260 });
  b.hole(230, 235, 1, 1)
    .rock(228, 236, 0, 0)
    .hole(226, 229, 1, 3)
    .rock(222, 232, 4, 4)
    .hole(231, 236, 4, 4)
    .put('chest', 226.6, 4, { gives: 'bunnyears' });
  /* 7. Everything at once. */
  b.ground(241, 246, 8)
    .put('clam', 243, 8)
    .ground(247, 252, G - 1);
  tile(247, 252, G - 3, G - 2, JELLY);
  b.ledge(254, G - 9, 3).ledge(259, G - 9, 3);
  jet(20, 264, G - 12, 27, { on: true, beat: [1.6, 1.2], at: 0 });
  b.put('gull', 262, G - 15)
    .pearl(255, G - 16)
    .ledge(254, G - 15, 3);
  b.ground(268, 286, G - 6).rock(268, 284, 0, G - 13);
  tile(270, 282, G - 6, G - 6, BELTL);
  [
    [272.5, 0],
    [276.5, 0.7],
    [280.5, 1.4],
  ].forEach(([x, at]) => b.put('stamp', x, G - 6, { from: G - 12, at }));
  b.row(274, 276, G - 6.2)
    .row(278, 280, G - 6.2)
    .put('blob', 285, G - 6);
  /* 8. Gary. */
  b.ground(287, 329, G)
    .put('clam', 290, G)
    .deco('jars', 293, G)
    .pearl(288, G - 12);
  b.ledge(287, G - 11, 3).say(289, G, 'biscuit', 'Is that... breathing?', { w: 200 });
  b.put('gate', 325.5, G).rock(328, 329, 0, G);
  return {
    id: '2-1',
    name: 'The Jellyworks',
    sub: 'Who left the tap on?',
    look: LOOK,
    W: b.W,
    H: b.H,
    g: b.g,
    wet: b.wet,
    things: b.things,
    flows: b.flows,
    jets: b.jets,
    marks: b.marks,
    decor: b.decor,
    covers: b.covers,
    skies: b.skies,
    pearls: b.pearls,
    start: { x: 4.5 * T, y: G * T },
    tide: null,
    tune: 'teapot',
    boss: { kind: 'gary', x: 312 * T, y: G * T, wake: 300 * T, wall: [296, 320] },
    clams: b.things.filter((o) => o.t === 'clam').map((o) => ({ x: o.x, y: o.y })),
  };
}
