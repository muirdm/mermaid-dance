// Home. She stands in the middle, at the gate to the big adventure, and every other game has a passage on one side or the other.
// All of it fits on one screen. There is room for more: SPOTS is a list of floors, and it can go up as far as it likes.
import { T } from './sim.js';
import { Builder } from './lowtide.js';
const L0 = ['typing', 'code', 'math', 'machine', 'merpal', 'inside'],
  R0 = ['two', 'mystery', 'escape', 'story', 'reef', 'tradewind'],
  FLOOR = 4;
// The front screen of an iPhone Duo. Safari has a strip of buttons down the right side, but nothing next to the lowest floor. So that one is as wide as the screen, and the floors above it stay in the window.
// How far each door is from the left edge, in tiles: the ground, one floor up, two floors up.
const DUO = { wide: 14.8, window: 12.13, gate: 7.2 },
  DUOS = [
    { code: 1.3, typing: 3.75, two: 10.65, mystery: 13.2 },
    { machine: 1.3, math: 3.6, escape: 10.9 },
    { story: 1.25, merpal: 3.55, reef: 5.85, tradewind: 8.2, inside: 10.55 },
  ];
function duo() {
  const W = 61,
    C = 30,
    G = 3 * FLOOR + 9,
    b = new Builder(W, G + 9),
    left = C + 0.5 - DUO.gate;
  b.ground(0, W - 1, G);
  b.ledge(23, G - FLOOR, 5)
    .ledge(33, G - FLOOR, 3)
    .ledge(23, G - 2 * FLOOR, 12);
  DUOS.forEach((row, i) => {
    for (const to in row) b.put('way', left + row[to] - 0.5, G - i * FLOOR, { to });
  });
  b.put('way', C, G, { to: 'plug', gate: true });
  return finish(b, {
    tall: true,
    duo: true,
    home: {
      at: [3.45, 5.9].map((q) => q * T),
      x: (C + 0.5) * T,
      mid: (left + DUO.wide / 2) * T,
      y: G * T,
      wide: DUO.wide * T,
      high: 11.4 * T,
      low: 0.76,
    },
  });
}
// open: which doors there are, for somebody young. The others close up. rim: there is a strip of buttons on the right.
export function cove(tall = false, open = null, rim = false) {
  if (tall && rim && !open) return duo();
  // Doors side by side on every floor, the first one nearer to the gate. On a wide screen there is room for three on the ground, and for two on a ledge above. On a tall one, there are two of them on every floor.
  const LEFT = L0.filter((d) => !open || open(d)),
    RIGHT = R0.filter((d) => !open || open(d)),
    most = Math.max(LEFT.length, RIGHT.length),
    three = !tall && most > 4,
    six = most > 5,
    spots = (n) =>
      three
        ? [
            [0, 0],
            [0, 1],
            [0, 2],
            [1, 1],
            [1, 2],
            [1, 0],
          ][n]
        : [Math.floor(n / 2), n % 2],
    floors = three ? 2 : Math.ceil(most / 2),
    W = 61,
    C = 30,
    G = Math.max(floors, 2) * FLOOR + 9,
    at = tall ? [3.45, 5.9] : three ? [4.55, 8.15, 11.75] : [7.3, 11.3],
    off = at.at(-1),
    b = new Builder(W, G + 9);
  b.ground(0, W - 1, G);
  const side = (list, d) => {
    for (let i = 0; i < floors; i++) {
      const y = G - i * FLOOR,
        two = at.map((_, k) => {
          for (let n = 0; n < (three ? (six ? 6 : 5) : (i + 1) * 2); n++) {
            const [f, c] = spots(n);
            if (f === i && c === k) return list[n] || null;
          }
        });
      if (i && two.some(Boolean)) {
        const xs = at.filter((_, k) => two[k] !== undefined).map((q) => C + 0.5 + d * q),
          l = Math.min(...xs) - (tall ? 1.3 : 1.9),
          r = Math.max(...xs) + (tall ? 1.3 : 1.9);
        b.ledge(Math.round(l), y, Math.round(r) - Math.round(l));
      }
      two.forEach((t, k) => {
        const x = C + d * at[k];
        if (t) b.put('way', x, y, { to: t });
        else if (t === null && i && !open && two.some(Boolean))
          b.put('npc', x, y, { who: 'norman', down: true }).say(
            x - 3,
            y,
            'norman',
            'Something is going to go here. I am keeping it warm.',
            { w: 330, h: 60, at: [x - (tall ? 1.4 : 0), y - 2.4] },
          );
      });
    }
  };
  side(LEFT, -1);
  side(RIGHT, 1);
  b.put('way', C, G, { to: 'plug', gate: true });
  if (!tall && three)
    b.deco('weed', C - 16.5, G)
      .deco('weed', C + 16.5, G)
      .deco('castle', C + 19, G)
      .deco('boat', C - 20, G);
  else if (!tall)
    b.deco('post', C - 4.4, G, { text: 'move' })
      .deco('post', C + 4.4, G, { text: 'jump' })
      .deco('weed', C - 9.3, G)
      .deco('weed', C + 9.3, G)
      .deco('weed', C - 17, G)
      .deco('weed', C + 16, G)
      .deco('castle', C + 19, G)
      .deco('boat', C - 20, G);
  const up = Math.max((floors - 1) * FLOOR + 4, tall ? 9.6 : 11.4);
  return finish(b, {
    tall,
    home: {
      at: at.map((q) => q * T),
      x: (C + 0.5) * T,
      y: G * T,
      wide: (off * 2 + (tall ? 2.7 : 3.4)) * T,
      high: (up + (tall ? 2.2 : 0.35)) * T,
      title: (G - up - (tall ? 0.45 : -2.95)) * T,
    },
  });
}
function finish(b, L) {
  return {
    id: 'cove',
    name: 'Home',
    ...L,
    big: L.tall ? 1.35 : 1.6,
    W: b.W,
    H: b.H,
    g: b.g,
    wet: b.wet,
    things: b.things,
    flows: [],
    marks: b.marks,
    decor: b.decor,
    pearls: 0,
    start: { x: L.home.x, y: L.home.y },
    clams: [],
  };
}
