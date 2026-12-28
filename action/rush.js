// World 3: Rush Hour. The current only goes one way now, and everybody is late.
// The new things in here: taxis to ride on, buses that only take passengers when they stand still, traffic lights, and swordfish on their way to work.
import { T, ROCK } from './sim.js';
import { Builder } from './lowtide.js';
const LOOK = {
  sky: ['#1f2a63', '#3f5fa8', '#7fc4cf'],
  inside: '#1d2c52',
  city: true,
  rock: {
    body: '#5a86a6',
    deep: '#46698c',
    deeper: '#33486e',
    under: '#26375a',
    side: '#3f6286',
    top: '#e8f4ef',
    shine: '#ffffff',
    wet: '#a9d3d8',
    wetshine: '#cfeae8',
    dot: '#ffd45e',
    speck: ['#6f9ab8', '#547a9c', '#42597f'],
    arc: '#6f9ab8',
  },
};
export function build3() {
  const b = new Builder(306, 28),
    G = 19;
  // Taxis (or swordfish), evenly spread along a lane. v is how fast, and which way.
  const lane = (k, x0, x1, y, v, n, t = 'cab', o = {}) => {
      const lo = x0 * T,
        hi = x1 * T;
      for (let i = 0; i < n; i++) b.things.push({ t, lane: k, x: lo + ((hi - lo) * (i + 0.5)) / n, y: y * T, lo, hi, v, ...o });
    },
    light = (x, y, flips, o = {}) => b.put('light', x, y, { flips, ...o });
  /* 1. Nobody can stop. Otto is doing his best. */
  b.ground(0, 24, G).rock(0, 1, 0, G).put('npc', 9, G, { who: 'otto' });
  b.say(4, G, 'otto', 'The current only goes one way now, and so does everybody else. I have been waving since Tuesday.', {
    w: 300,
    at: [9, G - 2],
  });
  b.row(13, 16, G - 0.2).put('crab', 19, G);
  /* 2. A taxi goes your way. */
  b.rock(47, 62, G - 4, G - 4)
    .rock(47, 57, G + 1, 27)
    .rock(58, 62, G - 1, 27);
  lane(1, 22, 58, G - 0.6, 135, 5);
  b.arc(27, 32, G - 3, 1.4).arc(38, 43, G - 3, 1.4);
  // Most people get out here. Somebody who stays in the taxi finds out where the drivers have their lunch.
  b.cover(48, 62, G - 3, G);
  b.put('chest', 60, G - 1, { gives: 'captain' })
    .ledge(61, G - 4, 2)
    .rock(63, 65, G - 4, 27);
  b.put('crab', 53, G - 4, { speed: 60 });
  b.g.fill(ROCK, (G - 4) * b.W + 63, (G - 4) * b.W + 66);
  /* 3. Two lanes. The top one goes back the way she came. */
  lane(2, 65, 98, G - 3.4, 150, 4);
  lane(3, 65, 98, G - 8, -120, 5);
  b.put('gull', 82, G - 13).row(86, 88, G - 8.5);
  b.ledge(64, G - 12, 3).pearl(65, G - 13);
  b.ground(98, 104, G - 4).put('clam', 101, G - 4);
  /* 4. The first light. These taxis all go the wrong way, unless somebody stops them. */
  b.say(99, G - 4, 'biscuit', 'They are all going the other way! Is that a traffic light?', { w: 200 });
  light(103, G - 4, [4]);
  lane(4, 104, 124, G - 4.2, -330, 4);
  b.arc(110, 118, G - 7, 1.2);
  /* 5. Three buses. They only take passengers while they stand still, and every light belongs to more than one of them. */
  b.ground(124, 152, G).rock(150, 158, G - 13, 27);
  b.put('clam', 126, G);
  [
    [132, 11, 0.95, 0.4],
    [138, 12, 1.15, 2.2],
    [144, 13, 0.85, 4],
  ].forEach(([x, k, speed, at]) => b.put('bus', x, G - 7, { lane: k, up: 5.7 * T, speed, at }));
  light(128.5, G, [11, 12]);
  light(135, G, [12]);
  light(141, G, [12, 13]);
  b.rock(124, 126, G - 13, G - 13).put('chest', 125, G - 13, { gives: 'jetpack' });
  b.shells([132, G - 5], [138, G - 9], [144, G - 13]);
  b.say(127, G, 'biscuit', 'Those are the bus drivers who honk.', { w: 200 });
  b.pearl(155, G - 16);
  /* 6. Underneath. Currents are streets, and swordfish are on their way to work. */
  b.ground(159, 208, 10);
  b.water(159, 206, 10, 26).hole(159, 206, 10, 26);
  b.rock(159, 171, 14, 14).rock(178, 181, 5, 18).rock(166, 193, 18, 18).rock(159, 167, 22, 22).rock(171, 206, 22, 22);
  b.rock(194, 206, 27, 27);
  const street = (k, x0, x1, y0, y1, carry) =>
    b.flows.push({ x: x0 * T, y: y0 * T, w: (x1 - x0 + 1) * T, h: (y1 - y0 + 1) * T, vx: carry, carry, lane: k });
  street(21, 159, 177, 11, 13, 150);
  street(22, 159, 177, 15, 17, -170);
  street(23, 159, 206, 19, 21, 200);
  street(24, 159, 206, 23, 26, -430);
  lane(22, 159, 177, 16.9, -330, 1, 'dart');
  lane(23, 159, 206, 20.9, 420, 2, 'dart');
  lane(24, 159, 206, 25.4, -560, 3, 'dart');
  b.row(163, 168, 12.7).row(180, 184, 20.6).put('puffer', 188, 14.6, { up: 70 }).pearl(183, 17);
  b.put('clam', 204, 18).rock(203, 206, 18, 18);
  light(161, 27, [24], { for: 7 });
  b.put('chest', 191, 27, { gives: 'braid', far: true }).pearl(200, 26.4);
  /* 7. Over the rooftops. The second light does not wait. */
  b.ground(207, 212, 10).put('npc', 209, 10, { who: 'norman', down: true });
  b.say(207, 10, 'norman', 'Everybody is in such a hurry. Down is the only place with no traffic.', { w: 200, at: [209, 8] });
  lane(5, 212, 232, 9.8, 170, 3);
  b.put('gull', 222, 4).arc(218, 226, 7.4, 1.4);
  b.ground(232, 236, 10);
  light(234, 10, [6], { for: 5 });
  lane(6, 236, 258, 9.8, -260, 4);
  b.put('puffer', 244, 6, { up: 60 }).pearl(248, 4.8).ledge(247, 5, 3);
  b.row(251, 254, 7.6);
  /* 8. The last station. */
  b.ground(258, 262, 10).ground(263, 266, 13).ground(267, 270, 16).ground(271, 305, G).put('clam', 260, 10);
  b.say(259, 10, 'biscuit', 'That is a station. Can you hear a bell?', { w: 200 });
  b.ledge(278, G - 3, 5)
    .ledge(289, G - 3, 5)
    .ledge(283, G - 6, 6);
  b.put('gate', 301, G).rock(304, 305, 0, G);
  return {
    id: '3-1',
    name: 'Rush Hour',
    sub: 'Everybody is late',
    look: LOOK,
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
    tune: 'arcade',
    boss: { kind: 'eel', x: 286 * T, y: G * T, wake: 277 * T, wall: [273, 298], rows: [G, G - 3, G - 6] },
    clams: b.things.filter((o) => o.t === 'clam').map((o) => ({ x: o.x, y: o.y })),
  };
}
