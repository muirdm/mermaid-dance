// What the worlds beyond the storm look like. Everything here is used by places.js, which does the drawing: colors, what stands around, things to use, and what is behind a fight.
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star, cog } from '../two/look.js';
import { pal } from './pals.js';
import { folk } from './folk.js';
const S = Math.sin,
  C = Math.cos,
  P2 = (s) => new Path2D(s);
const look = (floor, floor2, top, front, rim, deep, foam, plank, tuft, tuft2, o = {}) => ({
  floor,
  floor2,
  top,
  front,
  rim,
  deep,
  foam,
  plank,
  tuft,
  tuft2,
  bg: front,
  ...o,
});
// tile: a checkered floor. lump: what the letter o stands for. bulbs: little lights along the walls. hot: what is deep is lava. bricks: walls that somebody built.
export const LOOKS2 = {
  court: look(
    '#b8b4c9',
    '#a8a3bd',
    '#6f6a8f',
    '#4c476b',
    '#8a85aa',
    '#3a4a7a',
    '#8fa0d0',
    '#a8805c',
    ['#8fa88f', '#6b856f'],
    ['#6b856f', '#4a6050'],
    { tile: ['#b8b4c9', '#aca7c0'], lump: 'column', bricks: 1 },
  ),
  ice: look(
    '#eef5fb',
    '#d9e6f2',
    '#b5cfe6',
    '#7f9fc4',
    '#dcebf7',
    '#4f8fc0',
    '#bfe4f5',
    '#c9a27a',
    ['#a8c9c0', '#7fa8a8'],
    ['#7fa0c9', '#5c7ca8'],
    { lump: 'pine', ice: ['#bfe6fa', '#a5d5f2', '#e6f7ff'] },
  ),
  icecave: look(
    '#a8c5e8',
    '#94b4dc',
    '#4c6fae',
    '#34508a',
    '#6a8cc8',
    '#2a4a86',
    '#7fb0e0',
    '#8a7a9a',
    ['#6fa8d9', '#4c80b5'],
    ['#9a8fe0', '#6f63b8'],
    { lump: 'crystal', ice: ['#bfe6fa', '#a5d5f2', '#e6f7ff'] },
  ),
  ball: look(
    '#d5e6f5',
    '#bcd3ea',
    '#8fa8d9',
    '#6078ad',
    '#b5c8ec',
    '#4f7fc0',
    '#bfe0f5',
    '#c9a27a',
    ['#a8c9c0', '#7fa8a8'],
    ['#7fa0c9', '#5c7ca8'],
    { tile: ['#dcebf8', '#c0d6ee'], lump: 'candles', bricks: 1 },
  ),
  forge: look(
    '#a88672',
    '#977562',
    '#5a4450',
    '#3c2c38',
    '#75596a',
    '#58b8b8',
    '#b5ecdf',
    '#8f9db0',
    ['#c97a4a', '#9a5530'],
    ['#a84a3a', '#7a2f28'],
    { lump: 'coal', bricks: 1 },
  ),
  lava: look(
    '#8f7a86',
    '#7f6a77',
    '#4a3a4c',
    '#2f2433',
    '#65506a',
    '#f2641f',
    '#ffc93d',
    '#8f9db0',
    ['#d98a4a', '#a85f2a'],
    ['#c9503a', '#8f3024'],
    { lump: 'coal', hot: 1 },
  ),
  mine: look(
    '#6a5a72',
    '#5c4d65',
    '#3a2f46',
    '#251d30',
    '#524460',
    '#f2641f',
    '#ffb03d',
    '#8a6a4a',
    ['#8f6fa8', '#6a4c80'],
    ['#c9743a', '#965024'],
    { lump: 'cart', hot: 1 },
  ),
  park: look(
    '#d9b8a8',
    '#cba594',
    '#7a4a8f',
    '#53306a',
    '#9a68b0',
    '#3a5fae',
    '#8fc0f5',
    '#c9805c',
    ['#6fb86a', '#4a8f4c'],
    ['#e88fc0', '#b85c94'],
    { lump: 'balloons', bulbs: 1 },
  ),
  mirrors: look(
    '#b5a5d9',
    '#9c8bc5',
    '#5c4a94',
    '#3e2f6e',
    '#7a66b5',
    '#3a5fae',
    '#8fc0f5',
    '#c9805c',
    ['#8f7fd0', '#6a5aa8'],
    ['#d98fd0', '#a85ca0'],
    { tile: ['#c5b8e8', '#8f7fc4'], lump: 'balloons', bulbs: 1 },
  ),
  ring: look(
    '#e8c78a',
    '#dab574',
    '#c0394f',
    '#8f2438',
    '#e06a7a',
    '#3a5fae',
    '#8fc0f5',
    '#c9805c',
    ['#6fb86a', '#4a8f4c'],
    ['#e88fc0', '#b85c94'],
    { lump: 'balloons', bulbs: 1, stripes: '#f5e2c9', ring: 1 },
  ),
  castle: look(
    '#9a92b8',
    '#8a82a8',
    '#544c78',
    '#383158',
    '#6c6492',
    '#3a4a7a',
    '#8fa0d0',
    '#a8805c',
    ['#8fa88f', '#6b856f'],
    ['#6b856f', '#4a6050'],
    { tile: ['#a49cc2', '#8c84ae'], lump: 'knight', bricks: 1, rug: '#8f3a5f' },
  ),
  kitchen: look(
    '#c9b8a8',
    '#b5a392',
    '#6b5560',
    '#483742',
    '#836a76',
    '#3a4a7a',
    '#8fa0d0',
    '#a8805c',
    ['#8fa88f', '#6b856f'],
    ['#6b856f', '#4a6050'],
    { tile: ['#d5c5b5', '#b8a594'], lump: 'stove', bricks: 1 },
  ),
  library: look(
    '#a88a72',
    '#98795f',
    '#5c4438',
    '#3e2c24',
    '#75594a',
    '#3a4a7a',
    '#8fa0d0',
    '#a8805c',
    ['#8fa88f', '#6b856f'],
    ['#6b856f', '#4a6050'],
    { wood: 1, lump: 'shelf' },
  ),
  garden: look(
    '#b5c9a0',
    '#a3b98c',
    '#5f7f6a',
    '#3f5a4a',
    '#7a9a84',
    '#3a6a8a',
    '#8fd0d0',
    '#a8805c',
    ['#6fae5a', '#4c8840'],
    ['#4a8f5a', '#2f6a40'],
    { lump: 'bush', kelp: ['#3f8a4c', '#2c6a3a', '#5aa85c'] },
  ),
  gears: look(
    '#b09a6a',
    '#9f8958',
    '#5a4a3a',
    '#3a2e24',
    '#75624c',
    '#2a2438',
    '#6a5a80',
    '#c9a05c',
    ['#8fa88f', '#6b856f'],
    ['#6b856f', '#4a6050'],
    { tile: ['#b8a274', '#a48e60'], lump: 'gear', bricks: 1, cogs: '#8f7a4c' },
  ),
  throne: look(
    '#5f5a94',
    '#524d84',
    '#38336a',
    '#24204c',
    '#4c4682',
    '#2a2a5f',
    '#6a6ab0',
    '#a8805c',
    ['#8fa88f', '#6b856f'],
    ['#6b856f', '#4a6050'],
    { tile: ['#666099', '#554f88'], lump: 'candles', bricks: 1, rug: '#a8864a', stars: 1 },
  ),
};

/* ---------- what stands around ---------- */
// i: 0 or 1, so that not all of them are the same. Each one is about 90 wide and stands on 0, 0.
const shade = (g, w = 46) => oval(g, 0, -8, w, 14, '#0003');
export const LUMP = {
  column(g, i) {
    shade(g);
    rr(g, -36, -22, 72, 20, 4, '#d9d5e6', INK, 5);
    rr(g, -26, i ? -78 : -108, 52, i ? 60 : 90, 3, '#c9c4da', INK, 5);
    for (const x of [-13, 0, 13]) seg(g, x, i ? -72 : -100, x, -26, '#a8a2c0', 5);
    if (i) poly(g, [-26, -76, -12, -92, 2, -80, 14, -96, 26, -76], '#c9c4da', INK, 5);
    else rr(g, -36, -122, 72, 17, 4, '#d9d5e6', INK, 5);
  },
  pine(g, i) {
    shade(g);
    if (i) {
      shape(g, 'M-44-8L-38-62L-8-78L34-70L44-20L30-4H-32Z', '#bfe6fa', INK, 5);
      shape(g, 'M-38-62L-6-52L44-20M-6-52L-12-6', null, '#7fbfe6', 4);
      shape(g, 'M-42-54C-34-84 30-88 40-62C26-54 18-66 6-58C-8-52-22-62-42-54Z', '#fff', INK, 4);
      return;
    }
    rr(g, -8, -26, 16, 24, 3, '#8f6a4a', INK, 4.5);
    for (const [y, w] of [
      [-20, 46],
      [-52, 37],
      [-82, 27],
    ]) {
      poly(g, [-w, y, 0, y - 48, w, y], '#5f9a94', INK, 5);
      shape(
        g,
        P2(`M${-w * 0.55} ${y - 22}L0 ${y - 48}L${w * 0.55} ${y - 22}L${w * 0.25} ${y - 16}L0 ${y - 26}L${-w * 0.25} ${y - 16}Z`),
        '#fff',
      );
    }
  },
  crystal(g, i) {
    shade(g);
    const c = i ? '#b8a0ff' : '#8fe6ff';
    glow(g, 0, -50, 70, c, 0.4);
    for (const [x, h, w, r] of [
      [-24, 54, 15, -0.35],
      [25, 62, 16, 0.32],
      [0, 100, 20, 0],
    ])
      at(
        g,
        x,
        -4,
        () => {
          poly(g, [-w, 0, -w, -h * 0.72, 0, -h, w, -h * 0.72, w, 0], c, INK, 4.5);
          poly(g, [-w + 5, -4, -w + 5, -h * 0.7, -2, -h * 0.86, -2, -4], '#ffffff88');
        },
        r,
      );
  },
  candles(g, i) {
    shade(g, 34);
    rr(g, -24, -14, 48, 12, 5, '#d9b04a', INK, 4.5);
    seg(g, 0, -10, 0, -84, INK, 12);
    seg(g, 0, -10, 0, -84, '#f0cc6a', 6);
    shape(g, 'M-34-92C-32-68 32-68 34-92', null, INK, 12);
    shape(g, 'M-34-92C-32-68 32-68 34-92', null, '#f0cc6a', 6);
    for (const x of [-34, 0, 34]) {
      rr(g, x - 6, -114, 12, 26, 3, '#fff8e6', INK, 3.5);
      shape(g, P2(`M${x} -118c-8 -6 -4 -14 0 -20c4 6 8 14 0 20z`), i ? '#8fe0ff' : '#ffb03d', INK, 3);
      glow(g, x, -126, 34, i ? '#8fe0ff' : '#ffd873', 0.55);
    }
  },
  coal(g, i) {
    shade(g);
    if (i) {
      shape(g, 'M-44-54H44C40-40 22-38 16-30L20-6H-20L-16-30C-26-38-46-38-44-54Z', '#7f8b9a', INK, 5);
      shape(g, 'M-44-54C-54-52-60-46-64-40C-54-40-46-42-40-46Z', '#7f8b9a', INK, 5);
      seg(g, -36, -49, 36, -49, '#c5d0dc', 4);
      return;
    }
    for (const [x, y, r, c] of [
      [-24, -18, 20, '#3a3040'],
      [22, -17, 19, '#463a4c'],
      [0, -22, 22, '#2f2736'],
      [-11, -46, 17, '#463a4c'],
      [13, -48, 15, '#3a3040'],
    ])
      poly(
        g,
        [0, 1, 2, 3, 4, 5].flatMap((n) => [x + C(n * 1.05 + r) * r, y + S(n * 1.05 + r) * r * 0.9]),
        c,
        INK,
        4.5,
      );
    for (const [x, y] of [
      [-14, -26],
      [14, -30],
      [2, -52],
    ])
      seg(g, x, y, x + 9, y + 5, '#ff8f2e', 5);
    glow(g, 0, -30, 50, '#ff8f2e', 0.35);
  },
  cart(g, i) {
    shade(g);
    for (const x of [-22, 22]) dot(g, x, -12, 11, '#5a5468', INK, 4.5);
    poly(g, [-42, -58, 42, -58, 32, -18, -32, -18], '#8f6a5a', INK, 5);
    for (const [x, y] of [
      [-24, -64],
      [0, -72],
      [24, -64],
      [-10, -60],
      [12, -60],
    ])
      if (i) dot(g, x, y, 12, '#3a3040', INK, 4);
      else poly(g, [x - 10, y, x, y - 16, x + 10, y, x, y + 12], ['#8fe6ff', '#ffb0e0', '#b8ffb0'][(x + 24) % 3], INK, 3.5);
    seg(g, -38, -46, 38, -46, '#6b4a40', 5);
  },
  balloons(g, i) {
    shade(g, 34);
    if (i) {
      for (const d of [-1, 1]) dot(g, d * 24, -12, 12, '#ffd23f', INK, 4.5);
      rr(g, -38, -56, 76, 38, 6, '#e8304a', INK, 5);
      for (const x of [-26, -2, 22]) rr(g, x - 2, -54, 9, 34, 1, '#fff');
      for (const x of [-30, 30]) seg(g, x, -56, x, -96, INK, 5);
      shape(g, 'M-46-94L-34-122H34L46-94C38-84 30-84 23-94C15-84 7-84 0-94C-7-84-15-84-23-94C-30-84-38-84-46-94Z', '#ffd23f', INK, 5);
      for (let n = 0; n < 5; n++) dot(g, -20 + n * 10, -62 - (n % 2) * 7, 8, '#fff6d8', INK, 3);
      return;
    }
    rr(g, -13, -20, 26, 18, 4, '#7a5a9a', INK, 4.5);
    for (const [x, y, c] of [
      [-28, -76, '#ff6f7a'],
      [26, -82, '#5fb8f0'],
      [0, -106, '#ffd23f'],
      [-8, -66, '#8fdc8a'],
      [14, -62, '#d08fff'],
    ]) {
      seg(g, 0, -18, x, y + 18, INK, 2.5);
      oval(g, x, y, 17, 20, c, INK, 4);
      oval(g, x - 6, y - 7, 4, 6, '#fff9', null, 0, 0.4);
    }
  },
  knight(g, i) {
    shade(g);
    rr(g, -34, -16, 68, 14, 4, '#6b5a78', INK, 5);
    shape(g, 'M-26-16L-22-72H22L26-16Z', '#a8b4c4', INK, 5);
    seg(g, 0, -68, 0, -20, '#7f8b9a', 5);
    for (const d of [-1, 1]) dot(g, d * 27, -68, 13, '#c5d0dc', INK, 4.5);
    shape(g, 'M-20-78C-24-120 24-120 20-78C10-72-10-72-20-78Z', '#c5d0dc', INK, 5);
    rr(g, -14, -98, 28, 7, 3, INK);
    shape(
      g,
      P2(`M0 -110C${i ? -30 : 30} -146 ${i ? -44 : 44} -128 ${i ? -34 : 34} -106C${i ? -26 : 26} -118 -8 -116 0 -110Z`),
      i ? '#5f9ae0' : '#e85c7a',
      INK,
      4.5,
    );
    seg(g, 38, -8, 38, -128, INK, 8);
    seg(g, 38, -8, 38, -128, '#c98f55', 4);
    shape(g, 'M38-154L28-126H48Z', '#dfe6ee', INK, 4);
  },
  stove(g, i) {
    shade(g);
    rr(g, -44, -72, 88, 68, 6, i ? '#6f8fa8' : '#5a4a5a', INK, 5);
    rr(g, -30, -54, 60, 38, 5, '#2a1f2a', INK, 4.5);
    shape(g, 'M-20-18C-26-34-10-34-10-46C2-40 0-32 8-36C22-28 20-22 18-18Z', '#ff9f2e');
    glow(g, 0, -30, 44, '#ff9f2e', 0.6);
    rr(g, -24, -104, 48, 32, 7, '#c5d0dc', INK, 5);
    for (const d of [-1, 1]) seg(g, d * 26, -92, d * 36, -92, INK, 7);
    oval(g, 0, -104, 25, 7, i ? '#8fc46a' : '#ffb03d', INK, 4);
  },
  shelf(g, i) {
    shade(g);
    rr(g, -46, -130, 92, 126, 5, '#7a4f34', INK, 5.5);
    for (let r = 0; r < 3; r++) {
      rr(g, -38, -122 + r * 39, 76, 34, 2, '#3a241a');
      let x = -36;
      for (let n = 0; x < 28; n++) {
        const w = 8 + ((n * 7 + r * 5 + i * 3) % 7),
          h = 22 + ((n * 5 + r * 3 + i) % 11);
        rr(g, x, -88 + r * 39 - h, w, h, 1, ['#d9705a', '#5f9ad0', '#e0b050', '#6fb88a', '#a87fd0'][(n + r + i) % 5], INK, 2.5);
        x += w + 1.5;
      }
    }
  },
  bush(g, i) {
    shade(g);
    rr(g, -20, -22, 40, 20, 4, '#c9805c', INK, 5);
    if (i) {
      for (const [y, r] of [
        [-44, 30],
        [-82, 23],
        [-112, 15],
      ])
        dot(g, 0, y, r, '#4c9a56', INK, 5);
      for (const [x, y] of [
        [-12, -48],
        [14, -36],
        [6, -84],
        [-8, -78],
      ])
        dot(g, x, y, 4.5, '#ff9fc0');
      return;
    }
    // Somebody has cut it into the shape of a fish.
    shape(g, 'M-24-72L-52-100L-50-44Z', '#4c9a56', INK, 5);
    oval(g, 6, -72, 42, 30, '#4c9a56', INK, 5);
    dot(g, 26, -80, 7, '#fff', INK, 3.5);
    dot(g, 28, -80, 3, INK);
    seg(g, 0, -44, 0, -20, '#8f5a34', 8);
  },
  gear(g, i) {
    shade(g);
    cog(g, 0, -52, 44, i ? '#a8b4c4' : '#e0a94a', INK, i ? 0.2 : 0, 10);
    dot(g, 0, -52, 22, i ? '#7f8b9a' : '#b8822c', INK, 4.5);
    dot(g, 0, -52, 7, INK);
    if (i) {
      cog(g, 30, -22, 20, '#e0a94a', INK, 0.3, 8);
      dot(g, 30, -22, 6, INK);
    }
  },
};

/* ---------- things ---------- */
const hand = (g, r, len, w, c, tip) =>
  at(
    g,
    0,
    0,
    () => {
      shape(g, P2(`M${-w} 8L${-w * 0.7} ${-len * 0.72}L0 ${-len}L${w * 0.7} ${-len * 0.72}L${w} 8Z`), c, INK, 4);
      if (tip) dot(g, 0, -len * 0.55, w * 0.7, tip);
    },
    r,
  );
export const PIECE = {
  rime: (g, r = 0, k = 1) => at(g, 0, 0, () => hand(g, 0, 76, 9, '#dff4ff', '#7fbfe6'), r, k),
  tock: (g, r = 0, k = 1) => at(g, 0, 0, () => hand(g, 0, 52, 13, '#ffb04a', '#e8604f'), r, k),
  garibaldi: (g, r = 0, k = 1) =>
    at(
      g,
      0,
      0,
      () => {
        rr(g, -6, -8, 12, 42, 4, '#ffd23f', INK, 4);
        for (const d of [-1, 1]) oval(g, d * 17, -20, 15, 18, '#ffd23f', INK, 4);
        for (const d of [-1, 1]) oval(g, d * 17, -20, 6, 8, '#a8781c', INK, 3);
        rr(g, -12, 24, 24, 9, 2, '#ffd23f', INK, 3.5);
      },
      r,
      k,
    ),
};
export const flagsOf = (q, s) => (q.need || []).filter((f) => s.flags.has(f)).length;
export const GATE = {
  // The clock of the castle. It shows what has been found, and once it goes, it is a door.
  clock(g, q, s) {
    const open = s.flags.has('clock'),
      t = open ? s.t : 0;
    shape(g, 'M-130 8V-196C-130-330 130-330 130-196V8Z', '#5c5684', INK, 8);
    shape(g, 'M-112 8V-194C-112-308 112-308 112-194V8Z', '#7a74a4', INK, 5);
    for (const d of [-1, 1]) {
      rr(g, d * 121 - 17, -240, 34, 248, 4, '#8f89b8', INK, 6);
      poly(g, [d * 121 - 24, -238, d * 121, -292, d * 121 + 24, -238], '#c0563f', INK, 6);
    }
    shape(g, 'M-46 6V-54C-46-104 46-104 46-54V6Z', open ? '#ffe9a8' : '#4a3a5a', INK, 6);
    if (open) glow(g, 0, -34, 90, '#ffe9a8', 0.8);
    else {
      seg(g, 0, -88, 0, 4, INK, 5);
      for (const d of [-1, 1]) dot(g, d * 11, -36, 5, '#ffd23f', INK, 3);
    }
    at(g, 0, -204, () => {
      dot(g, 0, 0, 88, '#d9b04a', INK, 7);
      dot(g, 0, 0, 74, '#fff8e6', INK, 5);
      for (let i = 0; i < 12; i++) at(g, 0, 0, () => rr(g, -3, -68, 6, i % 3 ? 9 : 16, 2, INK), (i / 12) * TAU);
      if (s.flags.has('tock')) PIECE.tock(g, open ? t * 0.08 : -0.02, 0.95);
      else at(g, 0, 0, () => shape(g, 'M-10 6L-8-34L0-48L8-34L10 6Z', null, '#a8a0b8', 3), -0.02);
      if (s.flags.has('rime')) PIECE.rime(g, open ? t * 0.96 : -0.1, 0.92);
      else at(g, 0, 0, () => shape(g, 'M-7 6L-5-50L0-68L5-50L7 6Z', null, '#a8a0b8', 3), -0.1);
      dot(g, 0, 0, 9, '#e8304a', INK, 4);
      if (s.flags.has('garibaldi')) PIECE.garibaldi(g, open ? t * 0.5 : 0, 0.62);
      else dot(g, 0, 32, 7, INK);
    });
  },
  ice(g, q, s) {
    shape(g, 'M-74 6L-68-120L-34-156L20-148L62-160L78-96L72 6Z', '#a5d8f5', INK, 6);
    shape(g, 'M-68-120L-20-104L20-148M-20-104L-28 0M-20-104L78-96M34-100L30 4', null, '#dff4ff', 5);
    q.need.forEach((f, i) => {
      const x = -40 + i * 40,
        on = s.flags.has(f);
      dot(g, x, -62, 17, on ? '#ffb03d' : '#6fa8cf', INK, 4.5);
      shape(g, P2(`M${x} -52c-13 -8 -7 -16 0 -26c7 10 13 18 0 26z`), on ? '#fff3a8' : '#4a7fae');
      if (on) glow(g, x, -62, 40, '#ffb03d', 0.7);
    });
  },
  seals(g, q, s) {
    shape(g, 'M-60 6V-96C-60-160 60-160 60-96V6Z', '#6b4a3a', INK, 6);
    seg(g, 0, -140, 0, 4, INK, 5);
    for (const y of [-104, -24]) seg(g, -58, y, 58, y, '#8f9db0', 9);
    q.need.forEach((f, i) => {
      const x = i % 2 ? 30 : -30,
        y = i < 2 ? -82 : -48,
        on = s.flags.has(f);
      dot(g, x, y, 15, on ? '#8fdc8a' : '#e8304a', INK, 4);
      if (on) shape(g, P2(`M${x - 6} ${y}l5 5l8 -10`), null, '#fff', 4);
      else shape(g, P2(`M${x - 5} ${y - 5}l10 10m0 -10l-10 10`), null, '#8f1524', 4);
    });
  },
  wheels(g, q, s) {
    q.need.forEach((f, i) => {
      const on = s.flags.has(f);
      cog(g, i ? 28 : -28, i ? -96 : -46, 46, on ? '#8fdc8a' : '#e0a94a', INK, on ? s.t : 0, 10);
      dot(g, i ? 28 : -28, i ? -96 : -46, 20, on ? '#5fae5a' : '#b8822c', INK, 4.5);
      dot(g, i ? 28 : -28, i ? -96 : -46, 6, INK);
    });
  },
  tent(g, q, s) {
    const open = s.flags.has(q.id);
    shape(g, 'M-170 6L-150-120L0-230L150-120L170 6Z', '#fff3dc', INK, 8);
    for (const [a, b, c, d] of [
      [-170, -112, -150, -74],
      [-60, -20, -60, -20],
      [60, 20, 60, 20],
      [170, 112, 150, 74],
    ])
      shape(
        g,
        P2(`M${a} 6L${c} ${-120 - (75 - Math.abs(c) > 0 ? 60 : 0)}L0 -230L${d} ${-120 - (75 - Math.abs(d) > 0 ? 60 : 0)}L${b} 6Z`),
        '#e8304a',
      );
    shape(g, 'M-170 6L-150-120L0-230L150-120L170 6Z', null, INK, 8);
    shape(
      g,
      'M-150-120C-128-98-118-98-100-120C-82-98-68-98-50-120C-34-98-18-98 0-120C18-98 34-98 50-120C68-98 82-98 100-120C118-98 128-98 150-120',
      '#ffd23f',
      INK,
      5.5,
    );
    seg(g, 0, -230, 0, -274, INK, 7);
    shape(g, P2(`M2 -272Q26 ${-284 + S(s.t * 4) * 5} 46 -264Q24 -258 2 -250Z`), '#ffd23f', INK, 4);
    shape(g, 'M-34 6V-54C-34-94 34-94 34-54V6Z', open ? '#ffe9a8' : '#3a2040', INK, 6);
    if (open) glow(g, 0, -34, 80, '#ffe9a8', 0.8);
    for (let i = 0; i < 9; i++)
      dot(g, -136 + i * 34, -130 - (4 - Math.abs(4 - i)) * 22, 6, S(s.t * 5 + i * 2) > 0 ? '#fff3a8' : '#ff9fc0', INK, 2.5);
  },
};
export const THING2 = {
  tent(g, q, s) {
    oval(g, 0, -4, 74, 16, '#0003');
    poly(g, [-70, 0, 0, -118, 70, 0], '#ffd873', INK, 6);
    poly(g, [-70, 0, 0, -118, -26, 0], '#e8b04a', INK, 5);
    poly(g, [-14, 0, 12, -66, 34, 0], '#8f5a34', INK, 5);
    glow(g, 12, -20, 44, '#ffe9a8', 0.6);
    seg(g, 0, -118, 0, -136, INK, 5);
    shape(g, P2(`M0 -136Q16 ${-144 + S(s.t * 4) * 3} 30 -130Q14 -128 0 -122Z`), '#ff7fa8', INK, 3.5);
  },
  // A big lantern that somebody has blown out.
  fire(g, q, s) {
    const on = s.flags.has(q.id);
    oval(g, 0, -4, 48, 14, '#0003');
    rr(g, -30, -20, 60, 18, 5, '#5a6a8a', INK, 5);
    if (on) glow(g, 0, -72, 150, '#ffc04a', 0.75);
    rr(g, -32, -108, 64, 88, 9, on ? '#ffe9a8' : '#a8c5dc', INK, 5.5);
    if (on) {
      const w = S(s.t * 8) * 4;
      shape(g, P2(`M-18 -30C-28 -54 -8 -62 ${w} -96C14 -66 28 -54 18 -30Z`), '#ff8f2e', INK, 4);
      shape(g, P2(`M-8 -31C-13 -44 -3 -50 ${w * 0.5} -66C7 -50 13 -44 8 -31Z`), '#ffe45e');
    } else {
      seg(g, 0, -32, 0, -52, INK, 5);
      for (const x of [-24, -8, 10, 24]) shape(g, P2(`M${x - 6} -108L${x} ${-88 + (x % 5) * 3}L${x + 6} -108Z`), '#fff', INK, 3);
    }
    for (const x of [-32, 0, 32]) seg(g, x, -106, x, -22, INK, 4.5);
    shape(g, 'M-42-106L-22-134H22L42-106Z', '#5a6a8a', INK, 5);
    dot(g, 0, -142, 9, null, INK, 5);
  },
  valve(g, q, s) {
    oval(g, 0, -4, 40, 12, '#0003');
    rr(g, -14, -54, 28, 52, 5, '#7f8b9a', INK, 5);
    at(
      g,
      0,
      -72,
      () => {
        for (let i = 0; i < 6; i++) at(g, 0, 0, () => seg(g, 0, 0, 0, -32, INK, 8), (i / 6) * TAU);
        dot(g, 0, 0, 33, null, INK, 14);
        dot(g, 0, 0, 33, null, s.steam ? '#e8604f' : '#5fa8e0', 6);
        dot(g, 0, 0, 10, '#ffd23f', INK, 4);
      },
      s.steam ? 0.5 : 0,
    );
  },
  ticket(g, q, s) {
    const y = -26 + S(s.t * 3) * 5;
    glow(g, 0, y, 60, '#fff3a8', 0.7);
    at(
      g,
      0,
      y,
      () => {
        shape(g, 'M-30-16H30V-6A6 6 0 0 0 30 6V16H-30V6A6 6 0 0 0-30-6Z', '#ffd23f', INK, 4.5);
        star(g, 0, 0, 10, '#e8304a', INK, 5, 0.5);
      },
      S(s.t * 2) * 0.15,
    );
  },
  // Somebody who has not moved for a very long time.
  frozen(g, q, s) {
    void s;
    oval(g, 0, -4, 56, 14, '#0003');
    folk(
      g,
      q.who || ['lena', 'quill', 'mossy', 'barry', 'pete', 'duke'][(q.cx * 7 + q.cy * 3) % 6],
      0,
      -6,
      0.74,
      2.2 + q.cx,
      'wow',
      q.cx % 2 ? 1 : -1,
    );
    g.save();
    g.globalAlpha *= 0.55;
    shape(g, 'M-56 0L-60-104L-38-140L16-146L54-122L60-30L52 0Z', '#a8dcf7');
    g.restore();
    shape(g, 'M-56 0L-60-104L-38-140L16-146L54-122L60-30L52 0Z', null, INK, 5);
    shape(g, 'M-44-96L-26-124M-36-72L-8-116M40-40L28-16', null, '#ffffffcc', 7);
  },
  still(g, q, s) {
    const n = s.night ? 1 : 0.25;
    glow(g, 0, -42, 130, '#8fffe0', 0.35 * n + 0.1);
    star(g, 0, -42, 40, null, '#8fc0e8', 6, 0.3);
    if (s.night)
      for (let i = 0; i < 5; i++) {
        const u = (s.t * 0.25 + i / 5) % 1;
        g.save();
        g.globalAlpha = S(u * PI) * 0.7;
        seg(g, -60 + i * 30, -30 - u * 90, -60 + i * 30 + S(s.t + i) * 10, -90 - u * 120, ['#8fffe0', '#c08fff', '#fff3a8'][i % 3], 9);
        g.restore();
      }
  },
  nest(g, q, s) {
    oval(g, 0, -6, 56, 16, '#0003');
    glow(g, 0, -20, 70, '#ff8f2e', 0.35 + S(s.t * 1.5) * 0.15);
    shape(g, 'M-54 0C-44-34-20-30-4-46C16-30 44-34 54 0C20 8-20 8-54 0Z', '#8f8794', INK, 5);
    for (const [x, y] of [
      [-22, -14],
      [8, -22],
      [28, -10],
    ])
      dot(g, x, y, 4 + S(s.t * 2 + x) * 2, '#ff9f3d');
    for (let i = 0; i < 2; i++) {
      const u = (s.t * 0.3 + i / 2) % 1;
      g.save();
      g.globalAlpha = S(u * PI) * 0.8;
      at(g, 14 + u * 20, -46 - u * 44, () => shape(g, 'M-7-7H7L-7 7H7', null, '#fff', 4.5), 0, 0.6 + u * 0.5);
      g.restore();
    }
  },
  robot(g, q, s) {
    oval(g, 0, -4, 96, 20, '#0003');
    cog(g, -44, -60, 48, '#e0a94a', INK, s.flags.has('tock') ? 0 : s.t * 0.6, 12);
    cog(g, 38, -84, 36, '#a8b4c4', INK, s.flags.has('tock') ? 0.2 : -s.t * 0.8, 9);
    for (const [x, y] of [
      [-44, -60],
      [38, -84],
    ])
      dot(g, x, y, 12, '#5a4a5a', INK, 5);
    rr(g, -78, -26, 156, 26, 6, '#5a4a5a', INK, 6);
    pal(g, 'clockle', 24, -26, 0.4, 1, { t: 0, mood: 'sleep' });
  },
  // In the throne room, behind the king.
  sleeper(g, q, s) {
    rr(g, -150, -36, 300, 40, 18, '#a83f5f', INK, 7);
    rr(g, -150, -120, 34, 124, 14, '#d9b04a', INK, 7);
    rr(g, 116, -96, 34, 100, 14, '#d9b04a', INK, 7);
    pal(g, 'methusail', -10, -6, 0.62, 1, { t: s.t * 0.4, mood: 'ok' });
  },
};
// Where somebody sells something, or lets people throw rings at it.
export function stall(g, x, y, c, t) {
  rr(g, x - 92, y - 150, 184, 120, 6, '#5a3a5f', INK, 6);
  for (let i = 0; i < 4; i++)
    for (let k = 0; k < 2; k++)
      dot(g, x - 60 + i * 40, y - 118 + k * 36, 12, ['#ff6f7a', '#5fb8f0', '#ffd23f', '#8fdc8a', '#d08fff'][(i + k * 2) % 5], INK, 3.5);
  for (const d of [-1, 1]) rr(g, x + d * 88 - 7, y - 190, 14, 190, 3, '#fff3dc', INK, 5);
  for (let i = 0; i < 8; i++) {
    const u = x - 104 + i * 26;
    shape(g, P2(`M${u + 6} ${y - 206}H${u + 24}L${u + 26} ${y - 160}a13 13 0 0 1 -26 0Z`), i % 2 ? '#fff8ec' : c, INK, 4);
  }
  for (let i = 0; i < 7; i++) dot(g, x - 84 + i * 28, y - 208, 5.5, S(t * 5 + i * 2) > 0 ? '#fff3a8' : '#ff9fc0', INK, 2.5);
}
// A mirror that leads to another one.
export function mirror(g, q, t) {
  const x = q.cx * 100 + 50,
    y = q.cy * 100 + 88;
  oval(g, x, y - 2, 46, 13, '#0004');
  shape(g, P2(`M${x - 40} ${y}V${y - 92}C${x - 40} ${y - 150} ${x + 40} ${y - 150} ${x + 40} ${y - 92}V${y}Z`), q.mirror, INK, 6);
  shape(g, P2(`M${x - 28} ${y - 8}V${y - 90}C${x - 28} ${y - 130} ${x + 28} ${y - 130} ${x + 28} ${y - 90}V${y - 8}Z`), '#dff0ff', INK, 4);
  g.save();
  g.globalAlpha = 0.6 + S(t * 2 + q.cx) * 0.25;
  seg(g, x - 16, y - 40, x + 8, y - 98, '#fff', 8);
  seg(g, x + 2, y - 28, x + 16, y - 62, '#fff', 5);
  g.restore();
}
// Hot air, wherever nobody can go right now.
export function jet(g, x, y, t) {
  for (let i = 0; i < 5; i++) {
    const u = (t * 0.9 + i / 5 + x * 0.013) % 1;
    g.save();
    g.globalAlpha = 0.85 * (1 - u) + 0.05;
    dot(g, x + S(i * 7 + u * 6 + x) * 16, y - 8 - u * 104, 14 + u * 20, '#fff');
    g.restore();
  }
}

/* ---------- behind a fight ---------- */
export const FIELD2 = {
  ice: ['#7fb8e8', '#e6f4ff', '#e2f0fa', '#a8cbe8', '#a8c8e8'],
  snow: ['#c5d5e8', '#eef4fb', '#f2f7fc', '#cddceb', '#d5e2f0'],
  forge: ['#4a2f3c', '#c9643a', '#8f6f62', '#5f4540', '#3a2430'],
  lava: ['#3a2438', '#f28a3a', '#7a6470', '#4f3c4c', '#2f1f30'],
  park: ['#2f2560', '#e07fb0', '#c99a94', '#94686f', '#453378'],
  tent: ['#8f2438', '#c0394f', '#e8c78a', '#c49a56', '#6f1a2c'],
  court: ['#4a4a80', '#a8a0cc', '#aca7c0', '#7f789c', '#5c5688'],
  clock: ['#3a2e2a', '#9a7a4a', '#a8925f', '#6f5c38', '#54422f'],
};
// W, hz: how wide it is, and where the ground begins. u: a hundredth of the size. hill: draws hills. r: dice.
export const BEHIND = {
  ice(g, W, hz, u, hill) {
    g.globalAlpha = 0.8;
    hill(hz, u * 20, '#cfe4f5', 7);
    g.globalAlpha = 1;
    hill(hz, u * 11, '#ffffff', 11);
    for (const [x, h] of [
      [0.08, 17],
      [0.2, 12],
      [0.86, 19],
      [0.95, 12],
    ])
      for (const [y, w] of [
        [0, 5],
        [0.32, 4],
        [0.6, 3],
      ])
        poly(
          g,
          [W * x - u * w, hz - u * h * y, W * x, hz - u * h * (y + 0.46), W * x + u * w, hz - u * h * y],
          '#5f9a94',
          '#3f6f74',
          u * 0.3,
        );
  },
  snow(g, W, hz, u, hill, r) {
    hill(hz, u * 9, '#dfe9f4', 9);
    for (let i = 0; i < 130; i++) dot(g, W * r(), hz * 1.9 * r(), u * (0.25 + r() * 0.6), '#ffffffcc');
  },
  forge(g, W, hz, u, hill, r) {
    glow(g, W * 0.5, hz, u * 60, '#ff9f3d', 0.8);
    for (let i = 0; i < 9; i++) {
      const x = W * (i / 8),
        w = u * (4 + r() * 5),
        h = hz * (0.45 + r() * 0.5);
      rr(g, x - w / 2, hz - h, w, h + 4, u, i % 2 ? '#3f2a38' : '#523646', '#2a1a28', u * 0.4);
      for (let k = 1; k < 4; k++) seg(g, x - w / 2, hz - (h * k) / 4, x + w / 2, hz - (h * k) / 4, '#2a1a28', u * 0.4);
    }
    for (const [x, y, s] of [
      [0.25, 0.4, 9],
      [0.72, 0.32, 12],
    ])
      cog(g, W * x, hz * y, u * s, '#7a4a3c', '#2a1a28', x, 12);
  },
  lava(g, W, hz, u, hill, r) {
    glow(g, W * 0.3, hz, u * 50, '#ff7a1f', 0.8);
    hill(hz, u * 12, '#4a2f44', 8);
    poly(g, [W * 0.55, hz, W * 0.7, hz * 0.22, W * 0.77, hz * 0.22, W * 0.95, hz], '#3a2438', '#241524', u * 0.4);
    shape(
      g,
      P2(`M${W * 0.695} ${hz * 0.22}L${W * 0.72} ${hz * 0.6}L${W * 0.735} ${hz * 0.42}L${W * 0.75} ${hz * 0.8}L${W * 0.775} ${hz * 0.22}Z`),
      '#ff8f2e',
    );
    glow(g, W * 0.735, hz * 0.2, u * 20, '#ffb03d', 0.9);
    for (let i = 0; i < 30; i++) dot(g, W * r(), hz * r(), u * (0.2 + r() * 0.35), '#ffc04a');
  },
  park(g, W, hz, u, hill, r) {
    for (let i = 0; i < 40; i++) dot(g, W * r(), hz * 0.6 * r(), u * 0.25, '#fff9');
    const x = W * 0.74,
      y = hz * 0.5,
      R = Math.min(hz * 0.44, u * 24);
    for (let i = 0; i < 12; i++) seg(g, x, y, x + C((i / 12) * TAU) * R, y + S((i / 12) * TAU) * R, '#8f6fc0', u * 0.5);
    for (const d of [-1, 1]) seg(g, x, y, x + d * R * 0.7, hz, '#6a4c98', u * 1.2);
    dot(g, x, y, R, null, '#b58fe0', u * 0.9);
    for (let i = 0; i < 24; i++)
      dot(g, x + C((i / 24) * TAU) * R, y + S((i / 24) * TAU) * R, u * 0.65, ['#fff3a8', '#ff9fc0', '#8fe6ff'][i % 3]);
    for (let i = 0; i < 12; i++)
      rr(
        g,
        x + C((i / 12) * TAU) * R - u * 1.5,
        y + S((i / 12) * TAU) * R,
        u * 3,
        u * 2.6,
        u * 0.7,
        ['#e8604f', '#5fb8f0', '#ffd23f'][i % 3],
        '#2a1838',
        u * 0.3,
      );
    for (const [cx, w, c] of [
      [0.12, 14, '#e8304a'],
      [0.36, 11, '#3f9fd0'],
    ]) {
      const X = W * cx;
      poly(
        g,
        [X - u * w, hz, X - u * w * 0.8, hz - u * w, X, hz - u * w * 1.8, X + u * w * 0.8, hz - u * w, X + u * w, hz],
        c,
        '#2a1838',
        u * 0.4,
      );
      poly(g, [X - u * w * 0.3, hz, X, hz - u * w * 1.8, X + u * w * 0.3, hz], '#fff3dc');
    }
    hill(hz, u * 4, '#453378', 15);
  },
  tent(g, W, hz, u) {
    for (let i = -1; i < 14; i += 2) poly(g, [W * 0.5, -hz * 0.3, W * (i / 13), hz, W * ((i + 1) / 13), hz], '#f5e2c9');
    for (let i = 0; i < 26; i++) {
      const x = (i / 25) * W;
      dot(g, x, hz - u * 5 + (i % 2) * u * 1.4, u * 2.1, ['#5a3f8f', '#3f6fae', '#8f3f5a', '#4c8f6a'][i % 4], '#2a1838', u * 0.3);
      for (const d of [-1, 1]) dot(g, x + d * u * 0.7, hz - u * 5.4 + (i % 2) * u * 1.4, u * 0.42, '#fff');
    }
    rr(g, -9, hz - u * 3, W + 18, u * 4, 2, '#ffd23f', '#2a1838', u * 0.4);
    for (const x of [0.25, 0.75]) poly(g, [W * x, 0, W * (x - 0.13), hz * 1.9, W * (x + 0.13), hz * 1.9], '#fff8d022');
  },
  court(g, W, hz, u) {
    for (let i = 0; i < 7; i++) {
      const x = W * (0.04 + i * 0.155);
      shape(
        g,
        P2(
          `M${x + u * 3} ${hz}V${hz * 0.42}C${x + u * 3} ${hz * 0.08} ${x + W * 0.155 - u * 3} ${hz * 0.08} ${x + W * 0.155 - u * 3} ${hz * 0.42}V${hz}Z`,
        ),
        '#8a94d0',
        '#38346a',
        u * 0.5,
      );
      rr(g, x - u * 2.4, hz * 0.1, u * 4.8, hz * 0.92, 2, '#6a6494', '#38346a', u * 0.5);
    }
    rr(g, -9, -9, W + 18, hz * 0.14 + 9, 2, '#6a6494', '#38346a', u * 0.5);
    const x = W * 0.5,
      y = hz * 0.42,
      R = Math.min(hz * 0.3, u * 16);
    dot(g, x, y, R, '#d9b04a', '#38346a', u * 0.7);
    dot(g, x, y, R * 0.84, '#fff8e6', '#38346a', u * 0.5);
    for (let i = 0; i < 12; i++)
      dot(g, x + C((i / 12) * TAU) * R * 0.7, y + S((i / 12) * TAU) * R * 0.7, u * (i % 3 ? 0.35 : 0.7), '#38346a');
    seg(g, x, y, x - R * 0.05, y - R * 0.6, '#38346a', u * 0.8);
    seg(g, x, y, x - R * 0.02, y - R * 0.42, '#38346a', u * 1.2);
  },
  clock(g, W, hz, u, hill, r) {
    void r;
    for (const [x, y, s, c] of [
      [0.1, 0.5, 17, '#7a6038'],
      [0.33, 0.22, 11, '#8f7244'],
      [0.52, 0.66, 14, '#6b5432'],
      [0.75, 0.3, 19, '#7a6038'],
      [0.95, 0.72, 12, '#8f7244'],
    ]) {
      cog(g, W * x, hz * y, u * s, c, '#33271c', x * 3, 12);
      dot(g, W * x, hz * y, u * s * 0.45, '#4a3a26', '#33271c', u * 0.5);
    }
    rr(g, -9, hz - u * 2, W + 18, u * 3, 2, '#5a4730', '#33271c', u * 0.4);
  },
};
