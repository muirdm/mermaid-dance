// What every pal looks like. They stand on 0, 0 (or float a bit above it) and look to the right. c: its colors, so that a rare one can wear others. q: t (time), mood.
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star, eyes, smile } from '../two/look.js';
import { BOX2, COLORS2, D2, HIGH2, MID2, SIZE2 } from './pals2.js';
import { BOX3, COLORS3, D3, HIGH3, MID3, SIZE3 } from './pals3.js';
const S = Math.sin,
  C = Math.cos,
  P2 = (s) => new Path2D(s);
export const fc = (g, q, x, y, r, gap, m, lx = 1, ly = 0.1) => eyes(g, x, y, r, gap, m || q.mood || 'ok', lx, ly, q.t);
export const grin = (g, x, y, w, q) =>
  q.mood === 'wow'
    ? oval(g, x, y + 2, w * 0.45, w * 0.6, '#7a2f3f', INK, 3)
    : q.mood === 'sad' || q.mood === 'dizzy'
      ? smile(g, x, y + 4, w * 0.8, -0.6, 3.5)
      : smile(g, x, y, w, 1, 3.5);
export const cheeks = (g, x, y, gap, c = '#ff9f9f') => {
  for (const d of [-1, 1]) oval(g, x + d * gap, y, 7, 4.5, c);
};
// A long body that waves: points from the tail to the head.
export const snake = (g, q, L, w, c, line = 5) => {
  const P = new Path2D();
  L.forEach(([x, y], i) => {
    if (!i) return P.moveTo(x, y);
    const [a, b] = L[i - 1];
    P.quadraticCurveTo(a, b, (a + x) / 2, (b + y) / 2);
    if (i === L.length - 1) P.lineTo(x, y);
  });
  shape(g, P, null, INK, w + line * 2);
  shape(g, P, null, c, w);
  return P;
};
export const legs = (g, q, xs, y, len, c, w = 9) => {
  xs.forEach((x, i) => {
    const d = Math.sign(x) || 1,
      k = S(q.t * 7 + i * 1.9) * 3;
    poly(g, [x, y, x + d * 14, y + len * 0.3 + k, x + d * 17, y + len], null, INK, w + 5, true);
    poly(g, [x, y, x + d * 14, y + len * 0.3 + k, x + d * 17, y + len], null, c, w, true);
  });
};
export const claw = (g, x, y, k, c, rot = 0, open = 0.25) =>
  at(
    g,
    x,
    y,
    () => {
      shape(g, 'M-7 18C-26 10-30-14-16-26C-8-33 2-28 1-18C2-28 14-32 21-23C32-8 20 12 6 18Z', c, INK, 4 / k);
      shape(g, P2(`M1 -18L${-4 - open * 10} -4L${6 + open * 8} -5Z`), INK);
    },
    rot,
    k,
  );
export const wave = (g, x, y, w, c) => {
  for (let i = 0; i < 3; i++) shape(g, P2(`M${x + i * w} ${y}q${w / 2} ${-w * 0.6} ${w} 0`), null, c, 4);
};
export const spark = (g, x, y, k, c, rot = 0) => at(g, x, y, () => shape(g, 'M4-20L-9 3H-1L-5 20L10-4H2Z', c, INK, 3 / k), rot, k);
export const leaf = (g, x, y, k, c, rot = 0) =>
  at(
    g,
    x,
    y,
    () => {
      shape(g, 'M0 0C-14-12-14-32 0-44C14-32 14-12 0 0Z', c, INK, 3.5 / k);
      seg(g, 0, -4, 0, -30, '#0003', 2.5 / k);
    },
    rot,
    k,
  );
export const fin = (g, x, y, k, c, rot = 0, sx = 1) =>
  at(g, x, y, () => shape(g, 'M0 0C-20-6-38-24-36-42C-16-40 2-24 8-4Z', c, INK, 4 / k), rot, k * sx, k);
export const body = (g, d, c, w = 5) => shape(g, d, c, INK, w);

// [main, light, extra, dark], and the rare colors.
export const COLORS = {
  fizzle: [
    ['#ffd23f', '#fff3b8', '#4fc3f7', '#e8a312'],
    ['#b07cff', '#ecdcff', '#5cf0b0', '#7a48d0'],
  ],
  crackeel: [
    ['#ffc21f', '#fff0a8', '#35b6f5', '#e09a00'],
    ['#a268ff', '#e6d2ff', '#4deaa5', '#6f3cc8'],
  ],
  thundereel: [
    ['#f7ad00', '#ffe98a', '#2196e8', '#b87800'],
    ['#7d3fe0', '#d9bfff', '#36dc95', '#4f1fa0'],
  ],
  swizzle: [
    ['#7fc4f5', '#e8f7ff', '#ffe08a', '#4a93d0'],
    ['#ffa3c7', '#fff0f6', '#c9f5ff', '#e0699a'],
  ],
  twirlwhal: [
    ['#5fb0ee', '#def2ff', '#ffd86b', '#2f7cbf'],
    ['#ff86b5', '#ffe6f0', '#b8f2ff', '#cf4f86'],
  ],
  maelstorn: [
    ['#3f86d8', '#d3ecff', '#ffd047', '#23559c'],
    ['#e85c98', '#ffdcea', '#9feeff', '#a5306a'],
  ],
  nook: [
    ['#f0805a', '#ffd9c2', '#f7f3ea', '#5fa8d6'],
    ['#58c2a8', '#d5f7ec', '#fff0d0', '#e06a8a'],
  ],
  chestnook: [
    ['#e8704a', '#ffcfb5', '#b0733a', '#ffd23f'],
    ['#46b096', '#c5f2e4', '#5a6ab0', '#e8eef5'],
  ],
  cannook: [
    ['#dc5f3a', '#ffc4a6', '#4b5468', '#d9a83f'],
    ['#369c83', '#b2ebda', '#e8e0d0', '#e06a8a'],
  ],
  blubbin: [
    ['#f5b0c0', '#ffe6ea', '#7fd0f5', '#d97f97'],
    ['#a8d88a', '#eafbdc', '#ffd27f', '#6fae55'],
  ],
  blubbaron: [
    ['#e890a8', '#ffdbe2', '#6b4aa0', '#b85c78'],
    ['#8cc870', '#ddf6cc', '#c0404f', '#54923a'],
  ],
  pinchip: [
    ['#ff8a5c', '#ffdcc7', '#fff0d8', '#d9552f'],
    ['#6fa8ff', '#dbe9ff', '#fff0d8', '#3a6fd0'],
  ],
  bunkrab: [
    ['#d97a4e', '#f7cfb0', '#8f9db0', '#5a6678'],
    ['#5a8ae0', '#cfe0fb', '#c9a86a', '#8a6a34'],
  ],
  haymakrab: [
    ['#e8442f', '#ffc3b0', '#ffd23f', '#a8221a'],
    ['#3d62d9', '#c5d3fb', '#ff9f43', '#1f3a9a'],
  ],
  wriggle: [
    ['#8fd06a', '#e4f7cf', '#58a843', '#4c8f3a'],
    ['#f2a65a', '#ffecd2', '#d9743a', '#a8501f'],
  ],
  wrigglewood: [
    ['#9a6b42', '#e8cda6', '#58a843', '#6b4526'],
    ['#6b5a78', '#dcd0e8', '#f28a4a', '#43344f'],
  ],
  zipfin: [
    ['#ffe04f', '#fffbdc', '#ff8a3d', '#d9a800'],
    ['#5ff0d8', '#e6fffa', '#ff6fae', '#22b8a0'],
  ],
  zoomarlin: [
    ['#3f6fe0', '#dfe9ff', '#ffd21f', '#2244a0'],
    ['#d8433f', '#ffe0dc', '#5ff0d8', '#8f1f28'],
  ],
  splodge: [
    ['#8a6fd6', '#d9cdf7', '#3a2a6a', '#5d45a8'],
    ['#e06a5a', '#fbd3cc', '#6a1f2a', '#a83a34'],
  ],
  splotopus: [
    ['#4d3f8f', '#b6a8e8', '#1f1747', '#2f2560'],
    ['#8f2f4a', '#f0aabb', '#3f0f20', '#5f1a30'],
  ],
  octopaint: [
    ['#ff9fc4', '#ffe6f0', '#4cc4e0', '#e0608f'],
    ['#7fdcc0', '#e2fbf3', '#ff9330', '#38a88a'],
  ],
  glimmet: [
    ['#ffb0dc', '#fff0fa', '#ffe45e', '#e070b0'],
    ['#a8f0c0', '#f0fff5', '#7fc4ff', '#54c080'],
  ],
  chandelly: [
    ['#ff94cf', '#ffe8f6', '#ffd23f', '#c9569c'],
    ['#7fe3a5', '#e6fff0', '#8fb4ff', '#38a868'],
  ],
  barnabee: [
    ['#ffc72e', '#fff3c9', '#3a2f4a', '#c9a88a'],
    ['#ff7f9f', '#ffe3ea', '#2f3a5a', '#a8b8c9'],
  ],
  nudgie: [
    ['#7fcf8a', '#e4f8dc', '#ff8fb8', '#48a060'],
    ['#c79aff', '#f1e6ff', '#ffd047', '#8a5cd0'],
  ],
  nudgebranch: [
    ['#6cc47c', '#dcf6d6', '#ff7fae', '#3a9050'],
    ['#b684f5', '#ecdcff', '#ffc52e', '#7746bd'],
  ],
  shovebranch: [
    ['#4a9a5a', '#c5e8bc', '#c0344f', '#23622f'],
    ['#7f4fc0', '#d9c2f5', '#ff8a2e', '#4d2688'],
  ],
  shrimpish: [
    ['#ff9f8a', '#ffe6de', '#4c8fe8', '#d9624a'],
    ['#8fe0ff', '#e6f9ff', '#ffa62e', '#3fa0d0'],
  ],
  shrimpressive: [
    ['#f27a5f', '#ffd9cc', '#2f6fd9', '#b8432a'],
    ['#5cc4f2', '#d9f4ff', '#f28a1f', '#1f7ab0'],
  ],
  urchip: [
    ['#6d5aa8', '#c9bdee', '#ffd23f', '#3f3070'],
    ['#c04a4a', '#f5c0b8', '#8fe8ff', '#7a1f28'],
  ],
  urchief: [
    ['#554390', '#b8a8e8', '#ffcb2e', '#2c2058'],
    ['#a83238', '#efaaa2', '#7fe0ff', '#5f1219'],
  ],
  dubloom: [
    ['#ffd21f', '#fff3a8', '#ff8fc8', '#c99000'],
    ['#d5dce8', '#ffffff', '#7fd0f5', '#8f9cb0'],
  ],
  flapjack: [
    ['#f2b45c', '#ffe8c2', '#ffe45e', '#b87a2a'],
    ['#9fd6a0', '#e9f9e6', '#ffb0c8', '#569a5a'],
  ],
  grandmanta: [
    ['#7f8fd0', '#e6eafc', '#e8a0c0', '#4c5a9a'],
    ['#d08f6a', '#fbe8da', '#8fd0a0', '#91542f'],
  ],
  stingrrr: [
    ['#4a4458', '#d0c8dc', '#ffd21f', '#26202f'],
    ['#e8e4f0', '#ffffff', '#ff4d6d', '#a49cb4'],
  ],
  lanternip: [
    ['#5f7fb0', '#c5d5ee', '#ffe45e', '#3a5480'],
    ['#a85f8f', '#f0c8e0', '#8fffc0', '#702f5c'],
  ],
  anglermore: [
    ['#3f5a8f', '#aac0e2', '#ffe45e', '#203558'],
    ['#84386c', '#e4accf', '#7ffab4', '#501a3f'],
  ],
  bottleboo: [
    ['#8fe0d0', '#e8fffa', '#b8f0ff', '#4aa090'],
    ['#ffb08a', '#fff0e6', '#ffe0a8', '#d9704a'],
  ],
  shipwraith: [
    ['#6fc9bd', '#dcfff8', '#5a4a6a', '#2f7f78'],
    ['#ff9a70', '#ffeadd', '#6a2f3f', '#b84f2f'],
  ],
  leafling: [
    ['#a8d05a', '#f2fad2', '#ffb03d', '#6f9a2a'],
    ['#ff9ab0', '#ffeaee', '#7fd0c0', '#d0567a'],
  ],
  verdragoon: [
    ['#6fae3a', '#e2f2b8', '#ff8f2e', '#3f7018'],
    ['#e06a8a', '#ffd6df', '#4cc0ac', '#96304f'],
  ],
  tinnow: [
    ['#c5ced9', '#f0f4f8', '#ff7f5c', '#7f8b9a'],
    ['#e0b07a', '#fff0da', '#4fb0e8', '#96683a'],
  ],
  tintanic: [
    ['#8f9db0', '#e6ecf2', '#e8442f', '#4f5b6c'],
    ['#c98f5a', '#fbe6cc', '#2f8fd0', '#7a4c22'],
  ],
  ohmlet: [
    ['#fff6dc', '#ffffff', '#ffc21f', '#d9c9a0'],
    ['#d9ecff', '#ffffff', '#ff6fae', '#9fc0e0'],
  ],
  ohmega: [
    ['#ffb81f', '#fff0b8', '#fff6dc', '#c97a00'],
    ['#ff6fa8', '#ffe0ee', '#d9ecff', '#b8306a'],
  ],
  ebb: [
    ['#4a5aa8', '#c0caf5', '#e8ecff', '#2a3570'],
    ['#2f7a6a', '#b8ecdc', '#f5ffe0', '#134a3f'],
  ],
  neaptune: [
    ['#38468f', '#aab8f0', '#f0f3ff', '#1d2558'],
    ['#1f6656', '#a0e2cf', '#f2ffd6', '#0c3a30'],
  ],
  flo: [
    ['#ffb347', '#fff0cc', '#ff7f5c', '#d97a12'],
    ['#ff8fd0', '#ffe8f7', '#ffd447', '#d04a9a'],
  ],
  floodlight: [
    ['#ff9f2e', '#ffeab8', '#ff5f4a', '#c06200'],
    ['#ff70c4', '#ffdcf3', '#ffca2e', '#b02f82'],
  ],
  mimiclam: [
    ['#a8703a', '#ff9fb0', '#ffd23f', '#6b4220'],
    ['#5a4f8f', '#9ff0d0', '#e8eef5', '#332a60'],
  ],
  nimbuluga: [
    ['#eef4fb', '#ffffff', '#8fc4f0', '#a9c2dc'],
    ['#ffd9ec', '#ffffff', '#b89af0', '#e0a0c4'],
  ],
  islet: [
    ['#6fae7a', '#f2e2b0', '#58a843', '#3d7a4a'],
    ['#7a9ad0', '#fbe4ee', '#f29ab8', '#48689f'],
  ],
  archipelago: [
    ['#5a9a6a', '#ecd89c', '#4c9a3a', '#2f6640'],
    ['#6484c0', '#f8d8e6', '#ea84a8', '#36548a'],
  ],
  jukebass: [
    ['#e8442f', '#ffe0b0', '#ffd21f', '#8f1f28'],
    ['#2f9fb8', '#e0fff0', '#ff8fd0', '#13596a'],
  ],
  tempestra: [
    ['#5f7fd9', '#eaf2ff', '#ffe08a', '#33479a'],
    ['#c06fe0', '#fbeaff', '#8ffff0', '#6f2a90'],
  ],
};
// How big it is next to a mermaid, and how high it floats.
export const SIZE = {
  fizzle: 0.8,
  crackeel: 1,
  thundereel: 1.25,
  swizzle: 0.85,
  twirlwhal: 1.05,
  maelstorn: 1.3,
  nook: 0.75,
  chestnook: 1,
  cannook: 1.25,
  blubbin: 0.75,
  blubbaron: 1.05,
  pinchip: 0.7,
  bunkrab: 1.05,
  haymakrab: 1.05,
  wriggle: 0.8,
  wrigglewood: 1.15,
  zipfin: 0.75,
  zoomarlin: 1.1,
  splodge: 0.7,
  splotopus: 1.05,
  octopaint: 1.05,
  glimmet: 0.65,
  chandelly: 1.1,
  barnabee: 0.8,
  nudgie: 0.75,
  nudgebranch: 1.05,
  shovebranch: 1.05,
  shrimpish: 0.7,
  shrimpressive: 1.05,
  urchip: 0.7,
  urchief: 1.05,
  dubloom: 0.7,
  flapjack: 0.75,
  grandmanta: 1.15,
  stingrrr: 1.05,
  lanternip: 0.85,
  anglermore: 1.2,
  bottleboo: 0.85,
  shipwraith: 1.15,
  leafling: 0.85,
  verdragoon: 1.25,
  tinnow: 0.75,
  tintanic: 1.2,
  ohmlet: 0.75,
  ohmega: 1.15,
  ebb: 0.85,
  neaptune: 1.15,
  flo: 0.85,
  floodlight: 1.15,
  mimiclam: 1,
  nimbuluga: 1.25,
  islet: 0.95,
  archipelago: 1.35,
  jukebass: 1.1,
  tempestra: 1.6,
};

const D = {
  fizzle(g, q, [a, b, e, d]) {
    const w = S(q.t * 4) * 7;
    snake(
      g,
      q,
      [
        [-78, -26 + w],
        [-58, -46 - w],
        [-34, -22 + w * 0.6],
        [-6, -34],
        [20, -58],
      ],
      22,
      a,
    );
    snake(
      g,
      q,
      [
        [-34, -20 + w * 0.6],
        [-6, -30],
        [16, -50],
      ],
      9,
      b,
      0,
    );
    for (const [x, y] of [
      [-58, -40 - w * 0.7],
      [-32, -36 + w * 0.5],
    ])
      dot(g, x, y, 5, e, INK, 3);
    shape(g, P2(`M-86 ${-26 + w}l-18 -14l4 13l-12 6l16 5l-2 13z`), e, INK, 3.5);
    body(g, 'M-8-66C-8-98 58-102 62-66C62-38 38-32 26-32C8-32-8-42-8-66Z', a);
    shape(g, 'M10-94C6-112-4-116-14-116C-10-106-6-98 0-90Z', e, INK, 3.5);
    shape(g, 'M30-97C32-114 26-122 18-128C16-114 18-104 22-96Z', e, INK, 3.5);
    fc(g, q, 34, -70, 11, 14);
    cheeks(g, 34, -52, 21, e);
    grin(g, 36, -50, 8, q);
    if (S(q.t * 5) > 0.7) spark(g, 66, -96, 0.6, '#fff', 0.4);
  },
  crackeel(g, q, [a, b, e, d]) {
    const w = S(q.t * 3.6) * 8;
    snake(
      g,
      q,
      [
        [-104, -20 + w],
        [-86, -62 - w],
        [-52, -34 + w],
        [-26, -22],
        [2, -46],
        [22, -86],
      ],
      30,
      a,
    );
    snake(
      g,
      q,
      [
        [-52, -30 + w],
        [-26, -18],
        [4, -40],
        [16, -76],
      ],
      12,
      b,
      0,
    );
    for (const [x, y, r] of [
      [-88, -52 - w, 0.5],
      [-50, -52 + w, 0.1],
      [-14, -50, -0.2],
    ])
      shape(g, P2(`M${x - 12} ${y}l10 -22l14 18z`), e, INK, 3.5);
    shape(g, P2(`M-112 ${-20 + w}l-20 -18l3 16l-15 7l18 6l0 16z`), e, INK, 4);
    body(g, 'M-14-98C-14-138 64-142 70-98C70-66 42-58 28-58C8-58-14-70-14-98Z', a);
    for (const [x, y, r] of [
      [-8, -122, -0.9],
      [16, -136, -0.3],
      [40, -136, 0.2],
    ])
      at(g, x, y, () => shape(g, 'M-8 4L0-30L9 4Z', e, INK, 4), r);
    fc(g, q, 38, -102, 13, 16, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 40, -76, 11, q);
    poly(g, [32, -74, 37, -74, 35, -66], '#fff', INK, 2);
    if (S(q.t * 6) > 0.4) spark(g, 82, -122, 0.75, '#fff', 0.5);
    if (S(q.t * 6 + 2) > 0.5) spark(g, -66, -86, 0.6, '#fff', -0.5);
  },
  thundereel(g, q, [a, b, e, d]) {
    const w = S(q.t * 3) * 9;
    g.save();
    g.globalAlpha = 0.5 + S(q.t * 5) * 0.2;
    glow(g, 0, -90, 170, e, 0.5);
    g.restore();
    snake(
      g,
      q,
      [
        [-140, -46 + w],
        [-122, -108 - w],
        [-78, -76 + w],
        [-62, -26],
        [-16, -18],
        [14, -52],
        [14, -108],
        [40, -138],
      ],
      40,
      a,
    );
    snake(
      g,
      q,
      [
        [-78, -68 + w],
        [-60, -18],
        [-14, -10],
        [22, -48],
        [22, -104],
      ],
      15,
      b,
      0,
    );
    for (const [x, y, r] of [
      [-128, -88 - w, -0.4],
      [-92, -98 + w, 0.1],
      [-64, -58, -0.9],
      [-24, -44, 0],
      [-8, -92, -1.3],
    ])
      at(g, x, y, () => shape(g, 'M-14 6L-2-30L4-14L14-22L14 8Z', e, INK, 4), r);
    spark(g, -156, -48 + w, 1.5, e, -0.7);
    body(g, 'M-2-142C2-190 88-196 104-150C108-122 86-108 62-104C30-100-6-108-2-142Z', a, 6);
    for (const [x, y, r, k] of [
      [4, -166, -1, 1.2],
      [26, -184, -0.5, 1.4],
      [54, -190, 0, 1.3],
    ])
      at(g, x, y, () => shape(g, 'M-9 6L-2-36L3-20L12-30L10 8Z', e, INK, 4), r, k);
    fc(g, q, 58, -152, 14, 18, q.mood === 'ok' ? 'cross' : 0);
    shape(g, 'M40-122C56-112 80-114 92-126', null, INK, 5);
    for (const x of [52, 66, 80]) poly(g, [x - 5, -118, x + 5, -119, x, -108], '#fff', INK, 2.5);
    for (const d2 of [0, 1])
      shape(g, P2(`M${88 + d2 * 8} ${-134 + d2 * 12}q22 ${-6 + S(q.t * 4 + d2) * 8} 34 ${10 + d2 * 10}`), null, e, 4);
    if (S(q.t * 7) > 0.2) spark(g, 122, -178, 1.1, '#fff', 0.5);
    if (S(q.t * 7 + 3) > 0.3) spark(g, -46, -130, 0.9, '#fff', -0.4);
  },
  swizzle(g, q, [a, b, e, d]) {
    const y = S(q.t * 2.6) * 4;
    g.save();
    g.translate(0, y);
    shape(g, P2(`M-46-36C-66-40-72-${58 + S(q.t * 6) * 6} -94-62C-88-46-92-40-98-28C-82-30-66-22-50-22Z`), a, INK, 4.5);
    body(g, 'M-56-40C-56-84-6-96 22-88C56-80 64-52 58-36C50-12 14-8-10-10C-36-12-56-20-56-40Z', a);
    shape(g, 'M54-34C40-12 10-9-10-11C-28-12-42-18-48-24C-20-26 20-22 54-42Z', b);
    fin(g, -4, -14, 0.6, d, -1.9 + S(q.t * 5) * 0.2);
    at(
      g,
      50,
      -78,
      () => {
        shape(g, 'M-7 6L4-46L10 4Z', e, INK, 3.5);
        for (const [x0, y0, x1, y1] of [
          [-4, -8, 8, -4],
          [-1, -22, 6, -19],
        ])
          seg(g, x0, y0, x1, y1, '#fff', 3);
      },
      0.75,
    );
    fc(g, q, 30, -58, 10, 13);
    cheeks(g, 32, -42, 21);
    grin(g, 34, -42, 8, q);
    g.restore();
    for (let i = 0; i < 2; i++) {
      g.save();
      g.globalAlpha = 0.5;
      shape(g, P2(`M${80 + i * 4} ${-124 + i * 8}q${14 + S(q.t * 5) * 8} -10 22 2`), null, '#fff', 3);
      g.restore();
    }
  },
  twirlwhal(g, q, [a, b, e, d]) {
    const y = S(q.t * 2.4) * 4;
    g.save();
    g.translate(0, y);
    shape(g, P2(`M-68-54C-92-60-94-${92 + S(q.t * 5) * 7} -124-96C-116-74-122-64-130-46C-108-50-88-36-70-34Z`), a, INK, 5);
    body(g, 'M-80-58C-78-112-18-128 24-120C72-110 82-72 74-50C62-14 14-10-14-12C-50-14-80-28-80-58Z', a);
    shape(g, 'M70-46C56-16 14-11-14-13C-40-14-60-22-70-34C-30-36 26-30 72-60Z', b);
    fin(g, -10, -18, 0.95, d, -1.8 + S(q.t * 4) * 0.2);
    fin(g, -24, -112, 0.7, d, 0.5);
    for (const [x, y2, r] of [
      [-44, -84, 7],
      [-20, -98, 5],
      [-52, -62, 4],
    ])
      dot(g, x, y2, r, d);
    at(
      g,
      62,
      -108,
      () => {
        shape(g, 'M-10 8L4-78L14 6Z', e, INK, 4);
        for (let i = 0; i < 4; i++) seg(g, -7 + i * 2.5, -6 - i * 16, 11 - i * 1.8, -1 - i * 16, '#fff', 3.5);
      },
      0.75,
    );
    fc(g, q, 38, -78, 12, 16);
    grin(g, 44, -56, 10, q);
    g.restore();
  },
  maelstorn(g, q, [a, b, e, d]) {
    const y = S(q.t * 2) * 5;
    g.save();
    g.globalAlpha = 0.45;
    for (let i = 0; i < 3; i++) oval(g, 0, -8, 96 + i * 22 + S(q.t * 3 + i) * 6, 14 + i * 5, null, e, 4);
    g.restore();
    g.save();
    g.translate(0, y);
    shape(g, P2(`M-86-76C-116-84-122-${124 + S(q.t * 4) * 8} -158-130C-148-100-154-88-166-64C-136-70-110-50-90-46Z`), a, INK, 6);
    body(g, 'M-102-78C-100-148-26-168 30-156C92-142 104-94 92-64C76-18 18-14-18-16C-64-18-102-38-102-78Z', a, 6);
    shape(g, 'M88-60C70-20 18-15-18-17C-50-18-76-30-88-46C-40-50 34-40 92-80Z', b);
    shape(g, 'M-34-160C-10-166 44-160 66-138C70-120 52-108 36-112C8-122-24-130-46-122C-56-138-50-154-34-160Z', '#dfe6ef', INK, 5);
    shape(g, 'M-40-160C-66-190-60-214-40-226C-36-206-24-198-12-196C-18-184-14-172-6-162Z', '#e8506a', INK, 4.5);
    for (const [x, y2] of [
      [-30, -138],
      [4, -134],
      [34, -122],
    ])
      dot(g, x, y2, 4.5, '#8f9db0');
    fin(g, -14, -26, 1.3, d, -1.8 + S(q.t * 3.5) * 0.18);
    at(
      g,
      78,
      -138,
      () => {
        shape(g, 'M-14 12L4-112L18 8Z', e, INK, 5);
        for (let i = 0; i < 5; i++) seg(g, -10 + i * 2.7, -6 - i * 19, 14 - i * 2, 0 - i * 19, '#fff', 4);
      },
      0.8,
    );
    fc(g, q, 50, -92, 14, 19, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 58, -64, 11, q);
    g.restore();
  },
  nook(g, q, [a, b, e, d]) {
    const y = Math.abs(S(q.t * 4)) * -3;
    legs(g, q, [18, 32], -14, 14, a, 7);
    g.save();
    g.translate(0, y);
    shape(g, 'M-58-58C-92-60-90-18-50-22', null, INK, 15);
    shape(g, 'M-58-58C-92-60-90-18-50-22', null, e, 7);
    body(g, 'M-64-74H34C34-32 18-8-14-8C-48-8-64-32-64-74Z', e);
    shape(g, 'M-60-56C-40-48 10-48 32-56L30-42C10-36-40-36-58-42Z', d);
    star(g, -16, -24, 7, d);
    oval(g, -15, -74, 49, 10, '#c9b8a0', INK, 4.5);
    body(g, 'M-6-72C-8-108 58-110 60-74C60-52 44-42 28-42C10-42-4-52-6-72Z', a);
    for (const k of [-1, 1]) (seg(g, 28 + k * 11, -98, 28 + k * 14, -114, INK, 8), seg(g, 28 + k * 11, -97, 28 + k * 14, -113, a, 4));
    fc(g, q, 28, -118, 10, 14);
    cheeks(g, 30, -70, 20);
    grin(g, 30, -74, 9, q);
    claw(g, 66, -44 + S(q.t * 4) * 3, 0.62, a, 0.9);
    g.restore();
  },
  chestnook(g, q, [a, b, e, d]) {
    const y = Math.abs(S(q.t * 3.4)) * -3;
    legs(g, q, [26, 44, 58], -18, 18, a, 9);
    g.save();
    g.translate(0, y);
    rr(g, -96, -84, 118, 74, 8, e, INK, 5.5);
    shape(g, 'M-100-80C-100-128 26-128 26-80Z', e, INK, 5.5);
    for (const x of [-76, -4]) rr(g, x - 7, -112, 14, 102, 3, d, INK, 3.5);
    rr(g, -100, -88, 128, 13, 4, d, INK, 4);
    rr(g, -50, -94, 26, 27, 5, d, INK, 4);
    dot(g, -37, -83, 4.5, INK);
    at(
      g,
      -60,
      -122,
      () => {
        shape(g, 'M-18-14H12C12-2 6 6-3 6C-12 6-18-2-18-14Z', '#f7f3ea', INK, 3.5);
        shape(g, 'M-16-9H10', null, '#5fa8d6', 4);
      },
      -0.12,
    );
    body(g, 'M4-74C0-116 78-120 82-76C82-48 62-36 44-36C20-36 6-48 4-74Z', a);
    for (const k of [-1, 1]) (seg(g, 44 + k * 13, -106, 44 + k * 17, -128, INK, 9), seg(g, 44 + k * 13, -105, 44 + k * 17, -127, a, 5));
    fc(g, q, 44, -132, 12, 17);
    grin(g, 48, -72, 11, q);
    claw(g, 94, -44 + S(q.t * 3) * 3, 0.95, a, 0.9);
    g.restore();
  },
  cannook(g, q, [a, b, e, d]) {
    const y = Math.abs(S(q.t * 3)) * -3;
    legs(g, q, [-50, -30, 40, 60], -22, 22, a, 11);
    g.save();
    g.translate(0, y);
    at(
      g,
      -30,
      -88,
      () => {
        rr(g, -92, -50, 170, 100, 40, e, INK, 6);
        rr(g, 58, -60, 32, 120, 12, e, INK, 6);
        rr(g, -96, -44, 20, 88, 9, d, INK, 5);
        dot(g, -106, 0, 13, d, INK, 5);
        for (const x of [-46, 22]) rr(g, x, -53, 15, 106, 5, d, INK, 4);
        shape(g, 'M-20-52C-24-72-6-78-10-94', null, '#e8d9b8', 6);
        if (S(q.t * 6) > 0) star(g, -10, -98, 11, '#ffe45e', INK);
      },
      -0.12,
    );
    body(g, 'M22-78C16-130 108-134 114-82C114-48 90-34 68-34C38-34 24-48 22-78Z', a, 6);
    for (const k of [-1, 1]) (seg(g, 68 + k * 16, -116, 68 + k * 21, -142, INK, 11), seg(g, 68 + k * 16, -115, 68 + k * 21, -141, a, 6));
    fc(g, q, 68, -148, 14, 21, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 72, -76, 13, q);
    claw(g, 126, -48 + S(q.t * 3) * 4, 1.3, a, 0.85);
    claw(g, 24, -34, 0.8, a, 2.7);
    g.restore();
  },
  blubbin(g, q, [a, b, e, d]) {
    const w = S(q.t * 4.398) * 3;
    body(g, P2(`M-52-22C-60-70-34-${98 + w} 0-${98 + w}C34-${98 + w} 60-70 52-22C40-2-40-2-52-22Z`), a);
    oval(g, 0, -24, 32, 16, b);
    for (const k of [-1, 1]) oval(g, k * 54, -34, 11, 17, a, INK, 4.5, k * -0.5);
    fc(g, q, 4, -64, 12, 18, q.mood || 'sad');
    oval(g, 6, -44, 13, 9, d, INK, 3.5);
    smile(g, 6, -26, 10, -0.7, 3.5);
    for (const k of [-1, 1]) {
      const u = (q.t * 0.7 + (k + 1) / 4) % 1;
      g.save();
      g.globalAlpha = 1 - u;
      dot(g, 4 + k * 26, -52 + u * 40, 5, e, INK, 2.5);
      g.restore();
    }
    shape(g, 'M-6-97C-4-112 8-112 8-104', null, INK, 4);
  },
  blubbaron(g, q, [a, b, e, d]) {
    const w = S(q.t * 2.4) * 4;
    body(g, P2(`M-84-30C-96-100-56-${146 + w} 0-${146 + w}C56-${146 + w} 96-100 84-30C64 0-64 0-84-30Z`), a, 6);
    shape(g, 'M-82-54C-60-30 60-30 82-54L86-28C60-2-60-2-86-28Z', e, INK, 5);
    for (const x of [-14, 6]) dot(g, x, -18, 4.5, '#ffd23f');
    shape(g, 'M-20-48L4-38L28-48V-26L4-34L-20-26Z', '#fff', INK, 3.5);
    at(
      g,
      -4,
      -146 - w,
      () => {
        rr(g, -26, -52, 52, 46, 5, '#2a1838');
        rr(g, -42, -12, 84, 12, 5, '#2a1838');
        rr(g, -26, -22, 52, 9, 0, e);
      },
      -0.14,
    );
    fc(g, q, 6, -98, 15, 24, q.mood || 'sad');
    dot(g, 30, -98, 21, null, '#ffd23f', 4.5);
    oval(g, 8, -74, 18, 12, d, INK, 4);
    at(
      g,
      78,
      -62,
      () => {
        oval(g, 0, 0, 14, 24, a, INK, 5);
        shape(g, 'M-14-22C0-34 18-30 20-16C26-2 10 0 4-8C-4 2-16-6-14-22Z', '#fff', INK, 3.5);
      },
      0.3 + S(q.t * 3) * 0.15,
    );
  },
  pinchip(g, q, [a, b, e, d]) {
    legs(g, q, [-34, -20, 20, 34], -20, 18, d, 6);
    const y = S(q.t * 5) * 2;
    g.save();
    g.translate(0, y);
    body(g, 'M-50-40C-50-72-26-80 0-80C26-80 50-72 50-40C46-18-46-18-50-40Z', a);
    shape(g, 'M-44-34C-20-24 20-24 44-34C36-20-36-20-44-34Z', b);
    for (const k of [-1, 1]) (seg(g, k * 14, -76, k * 17, -90, INK, 8), seg(g, k * 14, -75, k * 17, -89, a, 4));
    fc(g, q, 2, -94, 10, 16);
    grin(g, 4, -50, 11, q);
    cheeks(g, 4, -46, 24, e);
    claw(g, -62, -58 + S(q.t * 6) * 4, 0.75, a, -0.5);
    claw(g, 64, -58 - S(q.t * 6) * 4, 0.75, a, 0.5);
    g.restore();
  },
  bunkrab(g, q, [a, b, e, d]) {
    legs(g, q, [-56, -36, 36, 56], -24, 22, a, 9);
    body(g, 'M-86-46C-92-128-44-146 0-146C44-146 92-128 86-46C74-14-74-14-86-46Z', e, 6);
    shape(g, 'M-84-62C-40-78 40-78 84-62', null, INK, 5);
    for (const [x, y] of [
      [-62, -92],
      [62, -92],
      [-34, -124],
      [34, -124],
      [0, -134],
    ])
      dot(g, x, y, 6, d, INK, 3);
    rr(g, -48, -112, 96, 32, 9, INK);
    fc(g, q, 4, -96, 11, 18);
    rr(g, -14, -160, 28, 18, 5, d, INK, 4.5);
    shape(g, 'M-40-46C-20-30 20-30 40-46V-28C20-18-20-18-40-28Z', a, INK, 4);
    grin(g, 4, -58, 12, q);
    claw(g, -96, -46 + S(q.t * 3) * 3, 1.05, a, -0.7);
    claw(g, 98, -46 - S(q.t * 3) * 3, 1.05, a, 0.7);
  },
  haymakrab(g, q, [a, b, e, d]) {
    const j = S(q.t * 7) * 4;
    legs(g, q, [-44, -26, 26, 44], -28, 28, d, 9);
    g.save();
    g.translate(0, j * 0.5);
    body(g, 'M-62-56C-62-100-30-112 0-112C30-112 62-100 62-56C56-26-56-26-62-56Z', a, 6);
    shape(g, 'M-60-70C-20-58 20-58 60-70L60-58C20-46-20-46-61-58Z', e, INK, 4);
    star(g, 0, -58, 11, '#fff', INK);
    for (const k of [-1, 1]) (seg(g, k * 16, -108, k * 20, -126, INK, 9), seg(g, k * 16, -107, k * 20, -125, a, 5));
    fc(g, q, 3, -132, 12, 20, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 4, -88, 12, q);
    shape(g, 'M-26-150C-8-158 16-158 32-150', null, e, 7);
    g.restore();
    claw(g, -78, -80 - j, 0.95, a, -0.5);
    claw(g, 104, -84 + j * 1.6, 2, a, 0.45, 0.05);
  },
  wriggle(g, q, [a, b, e, d]) {
    const w = S(q.t * 2) * 10;
    oval(g, 0, -4, 34, 9, '#d9b98a', INK, 4);
    const L = [
      [0, -4],
      [-10 + w * 0.3, -34],
      [10 + w * 0.6, -62],
      [w, -92],
    ];
    snake(g, q, L, 24, a);
    for (const [x, y] of [
      [-10 + w * 0.3, -30],
      [8 + w * 0.6, -60],
    ])
      dot(g, x, y, 5, e);
    body(
      g,
      P2(
        `M${w - 26} -100C${w - 26} -134 ${w + 38} -134 ${w + 38} -102C${w + 38} -82 ${w + 20} -78 ${w + 8} -78C${w - 10} -78 ${w - 26} -84 ${w - 26} -100Z`,
      ),
      a,
    );
    leaf(g, w - 2, -126, 0.8, e, -0.5 + S(q.t * 3) * 0.1);
    leaf(g, w + 12, -126, 0.8, e, 0.4 - S(q.t * 3) * 0.1);
    fc(g, q, w + 12, -106, 9.5, 14, q.mood === 'ok' ? 'wow' : 0, 1, -0.3);
    smile(g, w + 14, -90, 6, 0.4, 3.5);
  },
  wrigglewood(g, q, [a, b, e, d]) {
    const w = S(q.t * 1.4) * 5;
    body(g, P2(`M-52 0C-30 -10 -30 -50 -34 -84L${-24 + w} -130H${28 + w}L36 -84C34 -50 34 -10 56 0Z`), a, 6);
    for (const [x0, y0, x1, y1] of [
      [-20, -30, -22, -62],
      [14, -18, 16, -44],
      [-4, -100, -2, -118],
    ])
      seg(g, x0, y0, x1, y1, d, 4);
    for (const [x, y, r] of [
      [-54, -146, 34],
      [54, -150, 34],
      [0, -176, 42],
      [-28, -170, 30],
      [32, -178, 28],
    ])
      dot(g, x + w * 1.4, y, r + 4, INK);
    for (const [x, y, r] of [
      [-54, -146, 34],
      [54, -150, 34],
      [0, -176, 42],
      [-28, -170, 30],
      [32, -178, 28],
    ])
      dot(g, x + w * 1.4, y, r, e);
    for (const [x, y] of [
      [-50, -154],
      [8, -192],
      [52, -160],
    ])
      dot(g, x + w * 1.4, y, 6, '#ff7f6a', INK, 2.5);
    at(g, 56 + w * 1.3, -118, () => {
      rr(g, -18, -26, 36, 26, 3, '#ffd89a', INK, 4);
      poly(g, [-24, -26, 0, -46, 24, -26], '#d9604a', INK, 4);
      rr(g, -6, -16, 12, 16, 2, INK);
    });
    fc(g, q, 4 + w * 0.4, -84, 13, 18);
    grin(g, 6, -56, 13, q);
    for (const k of [-1, 1])
      (shape(g, P2(`M${k * 32} -70Q${k * 62} ${-78 + S(q.t * 2 + k) * 8} ${k * 74} -48`), null, INK, 15),
        shape(g, P2(`M${k * 32} -70Q${k * 62} ${-78 + S(q.t * 2 + k) * 8} ${k * 74} -48`), null, a, 7));
  },
  zipfin(g, q, [a, b, e, d]) {
    const j = S(q.t * 14) * 2;
    g.save();
    g.translate(j, -30);
    for (let i = 0; i < 3; i++) {
      g.save();
      g.globalAlpha = 0.6;
      seg(g, -70 - i * 9, -40 + i * 17, -92 - i * 6 + j * 4, -40 + i * 17, '#fff', 3.5);
      g.restore();
    }
    shape(g, P2(`M-34 -24L-66 ${-52 + j * 2}L-56 -24L-66 ${4 - j * 2}Z`), e, INK, 4);
    body(g, 'M-42-24C-30-56 22-62 56-26C26 6-30 6-42-24Z', a);
    shape(g, 'M50-22C26 3-20 4-36-14C-8-10 26-12 50-22Z', b);
    shape(g, P2(`M-2 -34C-18 ${-66 - j * 6} -36 ${-78 - j * 5} -54 -76C-46 -58 -34 -36 -18 -28Z`), e, INK, 4);
    fc(g, q, 24, -32, 9, 11);
    grin(g, 34, -16, 6, q);
    g.restore();
  },
  zoomarlin(g, q, [a, b, e, d]) {
    const j = S(q.t * 12) * 2.5;
    g.save();
    g.translate(j, -40);
    for (let i = 0; i < 4; i++) {
      g.save();
      g.globalAlpha = 0.55;
      seg(g, -112 - i * 8, -66 + i * 22, -150 - i * 5 + j * 6, -66 + i * 22, '#fff', 4);
      g.restore();
    }
    shape(g, P2(`M-74 -34L-120 ${-84 + j * 2}C-104 -50 -104 -20 -120 ${14 - j * 2}Z`), e, INK, 5);
    body(g, 'M-88-34C-60-78 30-86 78-44L156-52L80-26C34 12-60 10-88-34Z', a, 5.5);
    shape(g, 'M80-28C40 6-40 8-78-22C-30-14 40-14 80-28Z', b);
    shape(g, 'M-44-66C-30-112 0-126 26-124C14-104 24-88 38-74C10-80-20-78-44-66Z', e, INK, 5);
    spark(g, -20, -40, 1, e, 0.9);
    fc(g, q, 48, -48, 11, 13, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 60, -30, 7, q);
    g.restore();
  },
  splodge(g, q, [a, b, e, d]) {
    for (let i = 0; i < 5; i++) {
      const x = -34 + i * 17,
        k = S(q.t * 4 + i) * 5;
      shape(g, P2(`M${x} -28Q${x * 1.4 + k} -8 ${x * 1.5 + k} -4`), null, INK, 19);
    }
    for (let i = 0; i < 5; i++) {
      const x = -34 + i * 17,
        k = S(q.t * 4 + i) * 5;
      shape(g, P2(`M${x} -28Q${x * 1.4 + k} -8 ${x * 1.5 + k} -4`), null, a, 10);
    }
    body(g, 'M-46-44C-54-104-26-116 2-116C32-116 54-100 48-44C40-22-38-22-46-44Z', a);
    for (const [x, y, r] of [
      [-26, -92, 8],
      [-12, -104, 5],
      [-34, -70, 5],
    ])
      dot(g, x, y, r, d);
    fc(g, q, 8, -68, 12, 17);
    grin(g, 10, -46, 8, q);
    cheeks(g, 10, -50, 27, '#ff8fb0');
    g.save();
    g.globalAlpha = 0.9;
    dot(g, 60, -28, 9, e);
    dot(g, 74, -18, 5, e);
    g.restore();
  },
  splotopus(g, q, [a, b, e, d]) {
    for (let i = 0; i < 6; i++) {
      const x = -60 + i * 24,
        k = S(q.t * 2.6 + i * 0.9) * 9,
        P = P2(`M${x * 0.7} -40Q${x * 1.3 + k} -30 ${x * 1.35 + k} -6q${8 * Math.sign(x || 1)} 8 ${15 * Math.sign(x || 1)} -5`);
      shape(g, P, null, INK, 23);
      shape(g, P, null, a, 13);
    }
    body(g, 'M-62-62C-76-150-34-168 2-168C40-168 76-146 64-62C52-32-50-32-62-62Z', a, 6);
    shape(g, 'M-64-120C-52-172 22-190 66-150C40-152 14-150 8-112C-12-138-44-138-64-120Z', e, INK, 5);
    fc(g, q, 14, -92, 14, 21, q.mood || 'sad');
    smile(g, 16, -56, 10, -0.5, 4);
    at(
      g,
      78,
      -72 + S(q.t * 2) * 4,
      () => {
        rr(g, -20, -26, 40, 50, 4, '#fff8e4', INK, 4);
        for (let i = 0; i < 4; i++) seg(g, -12, -14 + i * 10, 12 - (i % 2) * 8, -14 + i * 10, d, 3);
      },
      0.2,
    );
    shape(g, P2(`M44 -60Q74 -46 72 -52`), null, INK, 17);
    shape(g, P2(`M44 -60Q74 -46 72 -52`), null, a, 9);
  },
  octopaint(g, q, [a, b, e, d]) {
    const K = ['#f0544e', '#ffd21f', '#5cc455', '#4c8fe8', '#8f5fd0', '#ff9330'];
    for (let i = 0; i < 6; i++) {
      const x = -60 + i * 24,
        k = S(q.t * 3.4 + i) * 9,
        X = x * 1.55 + k,
        Y = i === 0 || i === 5 ? -70 + k : -8,
        P = P2(`M${x * 0.7} -42Q${x * 1.5} -20 ${X} ${Y}`);
      shape(g, P, null, INK, 21);
      shape(g, P, null, a, 12);
      dot(g, X, Y, 9, K[i], INK, 3);
    }
    body(g, 'M-60-62C-74-146-34-162 2-162C40-162 74-144 62-62C50-32-48-32-60-62Z', a, 6);
    for (const [x, y, i] of [
      [-34, -120, 0],
      [-14, -138, 3],
      [-40, -90, 1],
      [40, -132, 2],
    ])
      dot(g, x, y, 7, K[i]);
    at(
      g,
      -6,
      -160,
      () => {
        oval(g, 0, 0, 46, 16, e, INK, 5);
        seg(g, 2, -14, 6, -26, INK, 6);
      },
      -0.16,
    );
    fc(g, q, 12, -92, 14, 21);
    grin(g, 14, -62, 12, q);
  },
  glimmet(g, q, [a, b, e, d]) {
    const y = S(q.t * 2.6) * 7 - 30,
      k = 1 + S(q.t * 5.2) * 0.05;
    glow(g, 0, y - 40, 88, e, 0.55);
    for (let i = 0; i < 4; i++) {
      const x = -24 + i * 16;
      shape(g, P2(`M${x} ${y - 22}q${S(q.t * 4 + i) * 9} 14 0 28q${-S(q.t * 4 + i) * 7} 9 0 16`), null, d, 5);
    }
    at(
      g,
      0,
      y - 26,
      () => {
        shape(g, 'M-44 4C-46-52 46-52 44 4C34 12 28 0 20 5C12 11 6 0 0 5C-8 11-14 0-22 5C-30 11-36 11-44 4Z', a, INK, 5);
        shape(g, 'M-30-16C-26-30-14-36-4-37', null, b, 6);
      },
      0,
      k,
      2 - k,
    );
    dot(g, 0, y - 80, 9, e, INK, 3.5);
    fc(g, q, 6, y - 38, 9, 14);
    grin(g, 8, y - 24, 6, q);
  },
  chandelly(g, q, [a, b, e, d]) {
    const y = S(q.t * 1.8) * 7 - 34;
    glow(g, 0, y - 80, 170, e, 0.55);
    for (let i = 0; i < 6; i++) {
      const x = -60 + i * 24,
        P = P2(`M${x} ${y - 46}q${S(q.t * 2.6 + i) * 12} 26 ${x * 0.2} 44`);
      shape(g, P, null, INK, 9);
      shape(g, P, null, d, 4);
      star(g, x * 1.2, y + 4, 8, e, INK, 4, 0.4);
    }
    shape(
      g,
      P2(
        `M-84 ${y - 52}C-90 ${y - 158} 90 ${y - 158} 84 ${y - 52}C64 ${y - 34} 56 ${y - 60} 40 ${y - 48}C26 ${y - 36} 14 ${y - 60} 0 ${y - 48}C-16 ${y - 36} -26 ${y - 60} -42 ${y - 48}C-56 ${y - 36} -68 ${y - 36} -84 ${y - 52}Z`,
      ),
      a,
      INK,
      6,
    );
    shape(g, P2(`M-58 ${y - 88}C-50 ${y - 114} -30 ${y - 124} -10 ${y - 126}`), null, b, 8);
    for (const [x, h] of [
      [-46, 0],
      [0, -14],
      [46, 0],
    ]) {
      const Y = y - 122 + h;
      rr(g, x - 7, Y - 22, 14, 24, 3, '#fff8e4', INK, 3.5);
      at(g, x, Y - 24, () =>
        shape(g, P2(`M0 ${-20 - S(q.t * 11 + x) * 3}C10-9 9 0 0 0C-9 0-10-9 0 ${-20 - S(q.t * 11 + x) * 3}Z`), e, INK, 3),
      );
    }
    fc(g, q, 8, y - 80, 13, 20);
    grin(g, 10, y - 60, 9, q);
  },
  barnabee(g, q, [a, b, e, d]) {
    const y = -34 + S(q.t * 3) * 6,
      f = S(q.t * 40) * 0.25;
    g.save();
    g.translate(0, y);
    g.save();
    g.globalAlpha = 0.8;
    for (const k of [0, 1]) oval(g, -14 + k * 14, -72, 15, 30, '#e8f8ff', INK, 3.5, -0.6 + k * 0.6 + f);
    g.restore();
    shape(g, 'M-46-26L-66-22L-48-14Z', INK);
    body(g, 'M-50-24C-50-52-26-62 0-62C32-62 52-50 52-24C52 2 30 12 0 12C-26 12-50 4-50-24Z', a);
    for (const x of [-30, -8]) shape(g, P2(`M${x} -57C${x - 7} -40 ${x - 7} -12 ${x} 8`), null, e, 11);
    for (const [x, yy, r] of [
      [-26, -58, 13],
      [-4, -64, 16],
      [16, -58, 11],
    ]) {
      poly(g, [x - r, yy + 5, x - r * 0.5, yy - r, x + r * 0.5, yy - r, x + r, yy + 5], d, INK, 3.5);
      oval(g, x, yy - r, r * 0.5, 3.5, INK);
    }
    fc(g, q, 30, -26, 9.5, 12, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 34, -8, 7, q);
    for (const k of [0, 1]) shape(g, P2(`M${34 + k * 10} -48q${4 + k * 5} -18 ${14 + k * 4} -18`), null, INK, 4);
    g.restore();
  },
  nudgie(g, q, [a, b, e, d]) {
    const w = S(q.t * 3) * 4;
    body(g, P2(`M-70 -6C-78 -24 -56 ${-42 - w} -30 ${-46 - w}C-6 ${-50 + w} 6 -72 32 -76C62 -78 72 -44 64 -8C60 0 -62 2 -70 -6Z`), a);
    shape(g, 'M-68-8C-40-16 40-16 64-12C60 0-62 2-68-8Z', b);
    for (const [x, y] of [
      [-50, -38],
      [-30, -48],
      [-8, -52],
    ]) {
      oval(g, x, y - w * (x < -20 ? 1 : 0), 8, 13, e, INK, 3.5, -0.3);
    }
    for (const k of [0, 1])
      (shape(g, P2(`M${28 + k * 20} -74q${-2 + k * 6} -16 ${2 + k * 6} -22`), null, INK, 9),
        shape(g, P2(`M${28 + k * 20} -74q${-2 + k * 6} -16 ${2 + k * 6} -22`), null, e, 4.5));
    fc(g, q, 40, -48, 10, 14);
    grin(g, 44, -30, 8, q);
    cheeks(g, 42, -32, 21);
  },
  nudgebranch(g, q, [a, b, e, d]) {
    const w = S(q.t * 2.2) * 5;
    body(
      g,
      P2(`M-108 -8C-116 -36 -84 ${-66 - w} -44 ${-70 - w}C-10 ${-74 + w} 10 -104 46 -108C88 -108 100 -62 92 -10C86 2 -98 2 -108 -8Z`),
      a,
      6,
    );
    shape(g, 'M-106-10C-60-22 60-22 92-16C86 2-98 2-106-10Z', b);
    for (const [x, y, c] of [
      [-86, -46, e],
      [-58, -68, '#ffd23f'],
      [-26, -74, e],
      [2, -88, '#8fc4ff'],
    ])
      at(
        g,
        x,
        y - (x < -20 ? w : 0),
        () => {
          seg(g, 0, 8, 0, -8, d, 5);
          for (let i = 0; i < 5; i++) dot(g, C(i * 1.257 + q.t * 0.3) * 11, -16 + S(i * 1.257 + q.t * 0.3) * 11, 9, c, INK, 2.8);
          dot(g, 0, -16, 7, '#fff6c4', INK, 2.8);
        },
        S(q.t * 2 + x) * 0.1,
      );
    for (const k of [0, 1])
      (shape(g, P2(`M${42 + k * 26} -106q${-3 + k * 8} -22 ${2 + k * 9} -30`), null, INK, 11),
        shape(g, P2(`M${42 + k * 26} -106q${-3 + k * 8} -22 ${2 + k * 9} -30`), null, e, 6));
    fc(g, q, 56, -70, 13, 18);
    grin(g, 60, -44, 12, q);
    cheeks(g, 58, -46, 28);
  },
  shovebranch(g, q, [a, b, e, d]) {
    const w = S(q.t * 2.6) * 5;
    body(
      g,
      P2(`M-104 -8C-112 -40 -80 ${-72 - w} -42 ${-74 - w}C-8 ${-78 + w} 8 -112 46 -116C94 -114 102 -64 94 -10C88 2 -94 2 -104 -8Z`),
      a,
      6,
    );
    shape(g, 'M-102-10C-60-22 60-22 94-16C88 2-94 2-102-10Z', b);
    for (const [x, y, r] of [
      [-92, -40, -0.9],
      [-70, -62, -0.6],
      [-44, -74, -0.3],
      [-16, -80, -0.2],
      [8, -96, -0.4],
      [32, -112, -0.1],
    ])
      at(g, x, y - (x < -20 ? w : 0), () => poly(g, [-11, 7, 0, -32, 11, 7], e, INK, 4), r);
    fc(g, q, 58, -76, 13, 18, q.mood === 'ok' ? 'cross' : 0);
    smile(g, 62, -44, 13, -0.4, 4.5);
    for (const k of [-1, 1]) poly(g, [62 + k * 9 - 4, -47, 62 + k * 9 + 4, -47, 62 + k * 9, -36], '#fff', INK, 2.5);
    for (const k of [0, 1]) at(g, 40 + k * 34, -114, () => poly(g, [-7, 4, 0, -30, 7, 4], d, INK, 4), -0.2 + k * 0.5);
  },
  shrimpish(g, q, [a, b, e, d]) {
    const j = S(q.t * 9) * 3;
    for (const x of [-12, 2, 16]) (seg(g, x, -24, x + 3 + j, -4, INK, 8), seg(g, x, -24, x + 3 + j, -5, d, 4));
    shape(g, 'M-52-34L-80-54L-72-34L-84-18L-54-22Z', d, INK, 4);
    body(g, 'M-58-28C-54-62-26-74-4-66C12-96 48-90 50-62C50-34 22-18-10-18C-36-14-58-14-58-28Z', a);
    for (const x of [-38, -22, -6]) shape(g, P2(`M${x} -62q10 20 2 42`), null, d, 4);
    rr(g, -4, -90, 52, 10, 4, e, INK, 3.5);
    fc(g, q, 26, -68, 9.5, 12, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 30, -50, 7, q);
    for (const k of [0, 1]) {
      dot(g, 58 + k * 6 + (k ? -j : j) * 2, -42 + k * 18, 13, e, INK, 4);
    }
    for (const k of [0, 1]) shape(g, P2(`M${22 + k * 10} -90q${8 + k * 8} -24 ${30 + k * 6} ${-18 + j}`), null, INK, 3.5);
  },
  shrimpressive(g, q, [a, b, e, d]) {
    const j = S(q.t * 6) * 4;
    for (const x of [-20, 0, 20]) (seg(g, x, -38, x + 6 + j, -6, INK, 12), seg(g, x, -38, x + 6 + j, -7, d, 6));
    shape(g, 'M-78-48L-116-78L-106-48L-120-24L-80-30Z', d, INK, 5);
    body(g, 'M-86-40C-80-90-44-112-14-100C2-150 72-148 76-98C78-54 34-30-14-28C-54-22-86-20-86-40Z', a, 6);
    for (const x of [-58, -36, -14]) shape(g, P2(`M${x} -98q15 32 4 66`), null, d, 5);
    rr(g, 0, -146, 74, 14, 5, e, INK, 4.5);
    shape(g, 'M2-142L-28-154L-22-138L-34-124L2-130Z', e, INK, 4);
    fc(g, q, 42, -112, 12, 16, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 48, -86, 10, q);
    oval(g, 8, -70, 20, 14, b);
    seg(g, 8, -82, 8, -58, d, 3);
    for (const [x, y, k] of [
      [88 + j * 2, -92, 1],
      [62 - j, -48, 0],
    ]) {
      shape(g, P2(`M44 -72Q${x} -72 ${x} ${y}`), null, INK, 22);
      shape(g, P2(`M44 -72Q${x} -72 ${x} ${y}`), null, a, 13);
      dot(g, x + 6, y - 4, 22, e, INK, 5);
      seg(g, x - 6, y + 12, x + 18, y + 12, '#fff', 5);
    }
  },
  urchip(g, q, [a, b, e, d]) {
    const P = [];
    for (let i = 0; i < 26; i++) {
      const t = PI + (i / 25) * PI,
        r = i % 2 ? 78 + S(q.t * 4 + i) * 4 : 46;
      P.push(C(t) * r, -30 + S(t) * r);
    }
    P.push(48, -8, -48, -8);
    poly(g, P, d, INK, 4.5);
    body(g, 'M-48-30C-48-66-24-76 0-76C24-76 48-66 48-30C44-2-44-2-48-30Z', a);
    fc(g, q, 4, -46, 11, 16, q.mood === 'ok' ? 'cross' : 0, 1, 0.3);
    smile(g, 6, -20, 10, -0.5, 4);
    for (const x of [-26, 26]) oval(g, x, -5, 13, 7, d, INK, 3.5);
  },
  urchief(g, q, [a, b, e, d]) {
    const P = [];
    for (let i = 0; i < 34; i++) {
      const t = PI * 0.94 + (i / 33) * PI * 1.12,
        r = i % 2 ? 132 + S(q.t * 3 + i) * 6 : 74;
      P.push(C(t) * r, -58 + S(t) * r * 0.95);
    }
    P.push(74, -12, -74, -12);
    poly(g, P, d, INK, 5);
    body(g, 'M-78-54C-78-110-40-126 0-126C40-126 78-110 78-54C72-6-72-6-78-54Z', a, 6);
    poly(g, [-40, -118, -48, -164, -22, -140, 0, -174, 22, -140, 48, -164, 40, -118], e, INK, 5);
    for (const x of [-47, 0, 47]) dot(g, x, x ? -166 : -176, 7, '#f0544e', INK, 3);
    fc(g, q, 6, -78, 15, 23, q.mood === 'ok' ? 'cross' : 0, 1, 0.2);
    smile(g, 8, -36, 15, -0.5, 5);
    for (const x of [-42, 42]) oval(g, x, -8, 20, 10, d, INK, 4.5);
  },
  dubloom(g, q, [a, b, e, d]) {
    const y = -10 + Math.abs(S(q.t * 3)) * -10,
      k = 0.86 + C(q.t * 1.3) * 0.14;
    if (S(q.t * 2) > 0.8) star(g, 40, y - 96, 12, '#fff');
    for (const x of [-16, 16]) oval(g, x, -5, 12, 6, d, INK, 3.5);
    at(
      g,
      0,
      y - 48,
      () => {
        oval(g, 5, 0, 50, 50, d, INK, 5);
        dot(g, 0, 0, 50, a, INK, 5);
        dot(g, 0, 0, 38, null, d, 4);
        for (let i = 0; i < 10; i++) dot(g, C(i * 0.628) * 44, S(i * 0.628) * 44, 2.6, d);
        star(g, 0, -20, 12, b, d);
        fc(g, q, 4, 4, 9, 14);
        grin(g, 6, 19, 8, q);
        cheeks(g, 4, 17, 25, e);
      },
      0,
      k,
      1,
    );
  },
  flapjack(g, q, [a, b, e, d]) {
    const f = S(q.t * 4) * 14,
      y = -28 + S(q.t * 4) * -5;
    shape(g, P2(`M-40 ${y - 12}Q-74 ${y + S(q.t * 3) * 8} -98 ${y - 8}`), null, INK, 10);
    shape(g, P2(`M-40 ${y - 12}Q-74 ${y + S(q.t * 3) * 8} -98 ${y - 8}`), null, d, 5);
    body(
      g,
      P2(
        `M-48 ${y - 12}C-40 ${y - 44} -26 ${y - 48} -8 ${y - 40}C10 ${y - 74 - f} 34 ${y - 74 - f} 46 ${y - 62 - f * 0.6}C44 ${y - 40} 52 ${y - 28} 62 ${y - 14}C52 ${y + 10} 20 ${y + 16} -8 ${y + 14}C-32 ${y + 14} -46 ${y + 6} -48 ${y - 12}Z`,
      ),
      a,
    );
    shape(g, P2(`M-22 ${y + 8}C-10 ${y + 32 + f * 0.6} 14 ${y + 34 + f * 0.6} 30 ${y + 10}Z`), a, INK, 4.5);
    shape(g, P2(`M-30 ${y - 28}C-14 ${y - 34} 0 ${y - 30} 4 ${y - 20}C-2 ${y - 8} -26 ${y - 8} -30 ${y - 28}Z`), e);
    fc(g, q, 34, y - 20, 9, 11);
    grin(g, 40, y - 4, 7, q);
  },
  grandmanta(g, q, [a, b, e, d]) {
    const f = S(q.t * 2) * 16,
      y = -56 + S(q.t * 2) * -6;
    shape(g, P2(`M-60 ${y - 10}Q-116 ${y + S(q.t * 1.6) * 10} -150 ${y - 14}`), null, INK, 12);
    shape(g, P2(`M-60 ${y - 10}Q-116 ${y + S(q.t * 1.6) * 10} -150 ${y - 14}`), null, d, 6);
    body(
      g,
      P2(
        `M-76 ${y - 8}C-64 ${y - 58} -30 ${y - 60} -10 ${y - 50}C10 ${y - 128 - f} 62 ${y - 130 - f} 88 ${y - 106 - f * 0.5}C78 ${y - 70} 84 ${y - 40} 96 ${y - 14}C82 ${y + 22} 30 ${y + 34} -12 ${y + 32}C-52 ${y + 30} -74 ${y + 18} -76 ${y - 8}Z`,
      ),
      a,
      6,
    );
    shape(g, P2(`M-30 ${y + 26}C-6 ${y + 66 + f * 0.7} 36 ${y + 66 + f * 0.7} 54 ${y + 26}Z`), a, INK, 5);
    shape(
      g,
      P2(
        `M-46 ${y - 46}C-20 ${y - 70} 26 ${y - 60} 36 ${y - 38}C24 ${y + 6} -8 ${y + 26} -30 ${y + 22}C-50 ${y + 8} -56 ${y - 24} -46 ${y - 46}Z`,
      ),
      e,
      INK,
      4.5,
    );
    for (const [x, yy] of [
      [-28, -36],
      [-4, -42],
      [16, -32],
      [-20, -10],
      [4, -14],
    ])
      dot(g, x, y + yy, 5, '#fff8');
    fc(g, q, 58, y - 26, 12, 16, q.mood === 'ok' ? 'happy' : 0);
    for (const k of [-1, 1]) dot(g, 58 + k * 16, y - 24, 14, null, '#ffd23f', 3.5);
    grin(g, 64, y - 2, 10, q);
  },
  stingrrr(g, q, [a, b, e, d]) {
    const f = S(q.t * 3) * 14,
      y = -46 + S(q.t * 3) * -5,
      tx = -120 + S(q.t * 2) * 8;
    shape(g, P2(`M-52 ${y - 8}Q-104 ${y + 4} ${tx} ${y - 62}`), null, INK, 15);
    shape(g, P2(`M-52 ${y - 8}Q-104 ${y + 4} ${tx} ${y - 62}`), null, a, 8);
    spark(g, tx, y - 84, 1.2, e, 0.2);
    body(
      g,
      P2(
        `M-66 ${y - 8}C-56 ${y - 50} -28 ${y - 52} -8 ${y - 44}C10 ${y - 106 - f} 50 ${y - 110 - f} 76 ${y - 92 - f * 0.5}C68 ${y - 58} 74 ${y - 34} 86 ${y - 14}C74 ${y + 18} 26 ${y + 28} -10 ${y + 26}C-44 ${y + 26} -64 ${y + 14} -66 ${y - 8}Z`,
      ),
      a,
      6,
    );
    shape(g, P2(`M-24 ${y + 20}C-4 ${y + 54 + f * 0.6} 30 ${y + 54 + f * 0.6} 44 ${y + 20}Z`), a, INK, 5);
    for (const [x, yy] of [
      [-40, -28],
      [-18, -42],
      [6, -46],
    ])
      at(g, x, y + yy, () => poly(g, [-7, 4, 0, -20, 7, 4], '#c9d2e0', INK, 3.5), -0.2);
    shape(g, P2(`M-20 ${y - 10}l22 -14l-6 14l20 2l-28 18l8 -14z`), e, INK, 3.5);
    rr(g, 30, y - 38, 52, 18, 8, INK);
    for (const k of [0, 1]) seg(g, 40 + k * 26, y - 33, 48 + k * 26, y - 33, '#fff8', 4);
    smile(g, 60, y - 4, 10, q.mood === 'sad' ? -0.6 : 0.6, 4.5);
  },
  lanternip(g, q, [a, b, e, d]) {
    const y = -14 + S(q.t * 2) * 4,
      lx = 58 + S(q.t * 2.4) * 5;
    glow(g, lx, y - 100, 80, e, 0.8);
    shape(g, P2(`M4 ${y - 74}Q24 ${y - 132} ${lx} ${y - 112}`), null, INK, 8);
    shape(g, P2(`M4 ${y - 74}Q24 ${y - 132} ${lx} ${y - 112}`), null, a, 3.5);
    dot(g, lx, y - 102, 12, e, INK, 4);
    shape(g, P2(`M-48 ${y - 36}L-82 ${y - 62}L-74 ${y - 34}L-84 ${y - 10}L-46 ${y - 20}Z`), d, INK, 4.5);
    body(
      g,
      P2(
        `M-56 ${y - 32}C-54 ${y - 74} -22 ${y - 84} 6 ${y - 82}C42 ${y - 78} 58 ${y - 54} 56 ${y - 28}C50 ${y} 22 ${y + 6} -4 ${y + 6}C-34 ${y + 6} -56 ${y - 6} -56 ${y - 32}Z`,
      ),
      a,
    );
    shape(g, P2(`M6 ${y - 24}C20 ${y - 14} 44 ${y - 16} 56 ${y - 30}C54 ${y - 2} 24 ${y + 4} 8 ${y - 2}Z`), b, INK, 4);
    for (const x of [18, 30, 42]) poly(g, [x - 4, y - 18, x + 4, y - 18, x, y - 9], '#fff', INK, 2);
    fc(g, q, 24, y - 48, 12, 16, q.mood === 'ok' ? 'wow' : 0, 0.8, -0.6);
    fin(g, -10, y - 4, 0.5, d, -1.8);
  },
  anglermore(g, q, [a, b, e, d]) {
    const y = -18 + S(q.t * 1.8) * 5,
      lx = 104 + S(q.t * 2) * 7;
    glow(g, lx, y - 176, 130, e, 0.9);
    shape(g, P2(`M0 ${y - 140}Q36 ${y - 232} ${lx} ${y - 196}`), null, INK, 11);
    shape(g, P2(`M0 ${y - 140}Q36 ${y - 232} ${lx} ${y - 196}`), null, a, 5);
    star(g, lx, y - 178, 22, e, INK);
    shape(g, P2(`M-84 ${y - 68}L-138 ${y - 112}L-126 ${y - 62}L-140 ${y - 18}L-80 ${y - 36}Z`), d, INK, 6);
    body(
      g,
      P2(
        `M-98 ${y - 58}C-94 ${y - 128} -40 ${y - 148} 8 ${y - 146}C72 ${y - 138} 102 ${y - 96} 98 ${y - 50}C88 ${y - 2} 38 ${y + 10} -6 ${y + 10}C-58 ${y + 10} -98 ${y - 12} -98 ${y - 58}Z`,
      ),
      a,
      6,
    );
    for (const [x, yy, r] of [
      [-50, -110, -0.5],
      [-24, -132, -0.2],
    ])
      at(g, x, y + yy, () => poly(g, [-11, 6, 0, -26, 11, 6], d, INK, 4.5), r);
    shape(g, P2(`M0 ${y - 46}C26 ${y - 26} 74 ${y - 30} 98 ${y - 56}C96 ${y - 4} 44 ${y + 8} 4 ${y - 2}Z`), '#1b1038', INK, 5.5);
    for (const x of [16, 36, 56, 76]) {
      poly(g, [x - 8, y - 38, x + 8, y - 39, x, y - 19], '#fff', INK, 3);
      poly(g, [x - 5, y - 2, x + 7, y - 4, x, y - 18], '#fff', INK, 3);
    }
    fc(g, q, 42, y - 88, 15, 22, 0, 0.8, -0.4);
    fin(g, -26, y - 14, 0.9, d, -1.8);
  },
  bottleboo(g, q, [a, b, e, d]) {
    const y = S(q.t * 2) * 5 - 14;
    g.save();
    g.translate(0, y);
    g.save();
    g.globalAlpha *= 0.55;
    body(g, 'M-34 0C-40-4-40-54-32-64C-26-72-16-74-16-86V-104H16V-86C16-74 26-72 32-64C40-54 40-4 34 0Z', e);
    g.restore();
    shape(g, 'M-34 0C-40-4-40-54-32-64C-26-72-16-74-16-86V-104H16V-86C16-74 26-72 32-64C40-54 40-4 34 0Z', null, INK, 5);
    shape(
      g,
      P2(
        `M-24 -10C-26 -40 -20 -56 -8 -66C-4 -92 -2 -112 ${14 + S(q.t * 3) * 6} -134C34 -128 40 -108 26 -100C10 -92 12 -78 16 -66C28 -52 28 -30 26 -10C18 -2 12 -14 4 -8C-6 0 -14 -14 -24 -10Z`,
      ),
      a,
      INK,
      4.5,
    );
    fc(g, q, 4, -42, 9, 13);
    oval(g, 6, -24, 5, 7, '#2f5f60', INK, 2.5);
    at(
      g,
      -34,
      -98,
      () => {
        rr(g, -11, -9, 22, 18, 3, '#c98f55', INK, 4);
      },
      -0.5,
    );
    shape(g, 'M-26-14C-30-30-30-44-26-54', null, '#fff', 4.5);
    g.restore();
  },
  shipwraith(g, q, [a, b, e, d]) {
    const y = S(q.t * 1.6) * 6 - 20,
      r = S(q.t * 1.3) * 0.05;
    glow(g, 0, y - 70, 160, a, 0.5);
    at(
      g,
      0,
      y,
      () => {
        shape(g, P2(`M-60 20C-40 ${36 + S(q.t * 3) * 6} -20 14 0 30C22 ${44 + S(q.t * 3 + 1) * 6} 40 16 64 24L70 -20H-70Z`), a, null);
        body(g, 'M-108-46H112C104-8 74 8 34 8H-46C-82 8-104-14-108-46Z', e, 6);
        shape(g, 'M-104-30H106', null, a, 6);
        shape(g, 'M110-46L150-70L104-30Z', e, INK, 5);
        for (const x of [-34, 40]) (seg(g, x, -46, x, -168, INK, 13), seg(g, x, -46, x, -166, '#8f7f9a', 6));
        shape(g, P2(`M-34 -158C${10 + S(q.t * 2) * 8} -150 ${12 + S(q.t * 2) * 8} -84 -32 -70Z`), b, INK, 5);
        shape(g, P2(`M40 -160C${98 + S(q.t * 2) * 9} -148 ${100 + S(q.t * 2) * 9} -82 42 -66Z`), b, INK, 5);
        shape(g, 'M-34-168L-68-158L-34-148Z', d, INK, 4);
        fc(g, q, 64, -120, 10, 13, 0, 1, 0);
        oval(g, 66, -96, 6, 9, d, INK, 3);
        for (const x of [-70, -36, 0, 36]) dot(g, x, -14, 8, '#ffe45e', INK, 3.5);
        shape(g, 'M-90-50C-96-74-80-84-74-100', null, a, 8);
      },
      r,
    );
  },
  leafling(g, q, [a, b, e, d]) {
    const w = S(q.t * 2.6) * 5;
    snake(
      g,
      q,
      [
        [-54, -6 + w],
        [-70, -28],
        [-46, -42 - w * 0.5],
        [-20, -34],
        [4, -46],
        [16, -74],
      ],
      24,
      a,
    );
    for (const [x, y, r] of [
      [-68, -34, -1.5],
      [-44, -54, -0.4],
      [-16, -46, 0.1],
      [-6, -22, 2.8],
    ])
      leaf(g, x, y, 0.62, d, r + S(q.t * 3 + x) * 0.12);
    body(g, 'M-8-86C-6-114 40-120 48-94L72-84C78-74 68-66 58-68L34-66C10-62-8-68-8-86Z', a);
    leaf(g, 4, -106, 0.7, e, -0.8);
    leaf(g, 18, -112, 0.7, e, -0.1);
    fc(g, q, 28, -92, 9, 12, q.mood === 'ok' ? 'cross' : 0);
    dot(g, 66, -78, 2.5, INK);
    smile(g, 52, -68, 7, 0.4, 3.5);
    shape(g, 'M4-40C16-30 26-34 30-44', null, b, 7);
  },
  verdragoon(g, q, [a, b, e, d]) {
    const w = S(q.t * 2) * 7,
      f = S(q.t * 3) * 0.16;
    at(
      g,
      -14,
      -96,
      () => {
        shape(g, 'M0 0C-30-40-88-86-138-84C-122-62-126-44-112-34C-92-40-86-24-74-14C-54-24-40-8-22 6Z', e, INK, 5.5);
        seg(g, -6, -4, -104, -62, d, 4);
      },
      f,
    );
    snake(
      g,
      q,
      [
        [-140, -20 + w],
        [-112, -54 - w],
        [-74, -24],
        [-34, -30],
        [6, -56],
        [26, -104],
        [42, -136],
      ],
      42,
      a,
      6,
    );
    snake(
      g,
      q,
      [
        [-70, -14],
        [-30, -20],
        [14, -48],
        [38, -100],
      ],
      16,
      b,
      0,
    );
    for (const x of [-46, 0]) {
      rr(g, x - 11, -30, 22, 30, 8, a, INK, 5);
      oval(g, x + 5, -3, 17, 7, d, INK, 4);
    }
    for (const [x, y, r] of [
      [-124, -48 - w, -1],
      [-92, -56, -0.5],
      [-56, -52, -0.2],
      [-10, -80, -0.8],
      [2, -112, -1],
    ])
      leaf(g, x, y, 0.8, d, r);
    body(g, 'M6-150C8-188 72-196 86-160L126-146C134-130 120-118 104-120L64-114C28-108 4-124 6-150Z', a, 6);
    shape(g, 'M124-134C104-124 84-126 66-124', null, INK, 4.5);
    poly(g, [100, -128, 108, -128, 104, -116], '#fff', INK, 2.5);
    for (const [x, r] of [
      [12, -0.9],
      [32, -0.4],
    ])
      leaf(g, x, -178, 1.15, e, r);
    fc(g, q, 58, -158, 12, 15, q.mood === 'ok' ? 'cross' : 0);
    dot(g, 118, -140, 3.5, INK);
  },
  tinnow(g, q, [a, b, e, d]) {
    const y = -30 + S(q.t * 3) * 5;
    g.save();
    g.translate(0, y);
    shape(g, P2(`M-40 -28L-76 ${-56 + S(q.t * 7) * 5}L-66 -28L-76 ${0 - S(q.t * 7) * 5}Z`), e, INK, 4.5);
    body(g, 'M14-58C52-58 66-40 66-28C66-14 52 2 14 2Z', e);
    rr(g, -48, -64, 74, 72, 10, a, INK, 5);
    for (const x of [-32, 10]) seg(g, x, -61, x, 5, d, 4);
    shape(g, 'M-26-46H4V-12H-26Z', b, INK, 3.5);
    shape(g, 'M-22-26C-16-36-6-36 0-28C-6-18-16-18-22-26Z', '#4c8fe8');
    at(
      g,
      -44,
      -64,
      () => {
        oval(g, -4, -12, 9, 22, b, INK, 4, -0.7);
      },
      0,
    );
    fc(g, q, 44, -34, 9, 10);
    grin(g, 52, -16, 6, q);
    g.restore();
  },
  tintanic(g, q, [a, b, e, d]) {
    const y = -26 + S(q.t * PI) * 5;
    g.save();
    g.translate(0, y);
    shape(g, P2(`M-112 -40L-156 ${-82 + S(q.t * TAU) * 6}L-144 -36L-156 ${8 - S(q.t * TAU) * 6}L-108 -18Z`), e, INK, 6);
    body(g, 'M-124-66H116L148-84C146-34 110 16 58 18H-66C-104 16-124-22-124-66Z', a, 6);
    shape(g, 'M-116-28C-40-20 80-20 134-42C122-8 96 14 58 16H-66C-94 14-110-6-116-28Z', e, INK, 5);
    rr(g, -76, -96, 130, 32, 6, b, INK, 5);
    for (const x of [-56, -28, 0, 28]) dot(g, x, -80, 7, '#8fd3ff', INK, 3.5);
    for (const x of [-52, -8, 36]) {
      at(
        g,
        x,
        -96,
        () => {
          rr(g, -13, -48, 26, 50, 4, e, INK, 5);
          rr(g, -13, -48, 26, 14, 4, INK);
          const u = (q.t * 0.5 + (x + 60) / 200) % 1;
          g.save();
          g.globalAlpha = 0.7 * (1 - u);
          dot(g, -u * 26, -58 - u * 46, 9 + u * 14, '#fff');
          g.restore();
        },
        -0.12,
      );
    }
    for (const [x, yy] of [
      [-96, -50],
      [-66, -50],
      [-36, -50],
    ])
      dot(g, x, yy, 4, d);
    fc(g, q, 86, -48, 13, 17);
    grin(g, 98, -22, 11, q);
    g.restore();
  },
  ohmlet(g, q, [a, b, e, d]) {
    const w = S(q.t * 5) * 0.06;
    for (const x of [-18, 18]) oval(g, x, -4, 14, 7, e, INK, 4);
    at(
      g,
      0,
      -4,
      () => {
        body(g, 'M-46-28C-46-76-22-104 0-104C22-104 46-76 46-28C46 2-46 2-46-28Z', e);
        shape(g, 'M-47-40L-30-54L-16-38L0-54L16-38L30-54L47-40C48 4-48 4-47-40Z', a, INK, 5);
        shape(g, 'M-32-86L-20-74L-8-88L6-74L18-88L30-78C22-98 10-104 0-104C-12-104-24-98-32-86Z', a, INK, 4.5);
        fc(g, q, 4, -66, 9, 13);
      },
      w,
    );
    spark(g, -2, -20, 0.55, e, 0.1);
    if (S(q.t * 6) > 0.4) for (const k of [-1, 1]) spark(g, k * 60, -72 - k * 8, 0.55, '#fff', k * 0.5);
  },
  ohmega(g, q, [a, b, e, d]) {
    const y = -20 + S(q.t * 2.4) * 6;
    glow(g, 0, y - 86, 170, a, 0.5);
    g.save();
    g.translate(0, y);
    for (let i = 0; i < 5; i++) {
      const x = -52 + i * 26,
        P = P2(`M${x} -34l${-8 + S(q.t * 5 + i) * 8} 18l12 4l${-8 + S(q.t * 5 + i) * 8} 22`);
      shape(g, P, null, INK, 11);
      shape(g, P, null, a, 5);
    }
    body(g, 'M-78-72C-82-150-40-172 0-172C40-172 82-150 78-72C72-24-72-24-78-72Z', a, 6);
    shape(g, 'M-78-64L-52-84L-28-62L0-84L28-62L52-84L78-64C74-22-74-22-78-64Z', e, INK, 5.5);
    at(g, -4, -170, () => shape(g, 'M-44 14C-40-14-20-24 0-24C20-24 42-14 46 14L30 2L16 16L0 0L-16 16L-30 2Z', e, INK, 5), -0.14);
    for (const k of [-1, 1]) {
      shape(g, P2(`M${k * 74} -96q${k * 34} ${-16 + S(q.t * 4 + k) * 10} ${k * 46} 14`), null, INK, 18);
      shape(g, P2(`M${k * 74} -96q${k * 34} ${-16 + S(q.t * 4 + k) * 10} ${k * 46} 14`), null, a, 9);
      spark(g, k * 124, -78, 0.8, '#fff', k * 0.3);
    }
    fc(g, q, 6, -122, 14, 22, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 8, -94, 11, q);
    g.restore();
  },
  ebb(g, q, [a, b, e, d]) {
    fish(g, q, a, b, e, d, 0);
  },
  flo(g, q, [a, b, e, d]) {
    fish(g, q, a, b, e, d, 1);
  },
  neaptune(g, q, [a, b, e, d]) {
    big(g, q, a, b, e, d, 0);
  },
  floodlight(g, q, [a, b, e, d]) {
    big(g, q, a, b, e, d, 1);
  },
  mimiclam(g, q, [a, b, e, d]) {
    const o = q.shut ? 0.02 : 0.3 + S(q.t * 2.4) * 0.09,
      br = 1 + S(q.t * 1.8) * 0.012;
    g.save();
    g.scale(1, br);
    if (!q.shut) {
      shape(g, P2(`M-60 -56C-40 ${-76 - o * 90} 60 ${-76 - o * 90} 74 -58Z`), '#3a1020');
      shape(g, P2(`M10 -58C24 -40 54 ${-44 + S(q.t * 3) * 5} 88 ${-26 + S(q.t * 3) * 6}C98 -40 80 -60 60 -62Z`), b, INK, 4.5);
    }
    rr(g, -78, -62, 152, 62, 9, a, INK, 6);
    for (const x of [-56, 50]) rr(g, x - 9, -62, 18, 62, 3, e, INK, 4);
    rr(g, -80, -66, 156, 13, 5, e, INK, 4.5);
    if (!q.shut) for (let i = 0; i < 6; i++) poly(g, [-62 + i * 24, -62, -46 + i * 24, -62, -54 + i * 24, -80], '#fff', INK, 3);
    at(
      g,
      -76,
      -66,
      () => {
        shape(g, 'M-4 0C-4-60 150-60 156 0Z', a, INK, 6);
        for (const x of [20, 126])
          shape(g, P2(`M${x - 9} 0C${x - 9} -30 ${x - 5} -42 ${x} -46C${x + 7} -42 ${x + 10} -30 ${x + 10} 0Z`), e, INK, 4);
        if (!q.shut) {
          for (let i = 0; i < 6; i++) poly(g, [12 + i * 24, 0, 28 + i * 24, 0, 20 + i * 24, 17], '#fff', INK, 3);
          fc(g, q, 84, -24, 12, 20);
        }
      },
      -o,
    );
    rr(g, -14, -60, 26, 28, 5, d, INK, 4.5);
    dot(g, -1, -48, 4.5, INK);
    g.restore();
  },
  nimbuluga(g, q, [a, b, e, d]) {
    const y = -56 + S(q.t * 0.8 * PI) * 8;
    g.save();
    g.translate(0, y);
    shape(
      g,
      P2(`M-86 -26C-112 -32 -116 ${-66 + S(q.t * 1.6 * PI) * 7} -148 -72C-138 -44 -144 -30 -156 -10C-126 -16 -104 0 -84 2Z`),
      a,
      INK,
      6,
    );
    const L = [
      [-62, -34, 40],
      [-26, -62, 46],
      [22, -68, 44],
      [62, -42, 40],
      [-30, -8, 42],
      [30, -6, 46],
      [70, -14, 34],
    ];
    for (const [x, yy, r] of L) dot(g, x, yy, r + 5.5, INK);
    for (const [x, yy, r] of L) dot(g, x, yy, r, a);
    oval(g, 10, 10, 62, 18, e + '55');
    fin(g, -16, 22, 0.8, d, -1.9 + S(q.t * 1.6 * PI) * 0.2);
    fc(g, q, 58, -34, 13, 18);
    smile(g, 66, -8, 13, 0.9, 4.5);
    cheeks(g, 62, -12, 30, e);
    for (let i = 0; i < 5; i++) {
      const u = (q.t * 0.8 + i * 0.23) % 1;
      g.save();
      g.globalAlpha = 1 - u;
      oval(g, -52 + i * 26, 36 + u * 34, 4, 7, '#5fbdf0', INK, 2);
      g.restore();
    }
    g.restore();
  },
  islet(g, q, [a, b, e, d]) {
    const y = q.shut ? 0 : Math.abs(S(q.t * 1.6)) * -2;
    if (!q.shut) {
      for (const x of [-48, 34]) rr(g, x - 13, -24, 30, 24, 9, b, INK, 5);
      body(g, 'M52-34C58-66 104-68 110-40C110-18 88-12 72-14C60-16 52-22 52-34Z', b);
      fc(g, q, 86, -44, 9, 12);
      grin(g, 92, -26, 7, q);
      shape(g, 'M-76-18L-98-10L-74-6Z', b, INK, 4.5);
    }
    g.save();
    g.translate(0, y);
    body(g, 'M-82-20C-82-76-40-90-6-90C34-90 72-74 70-20C48-8-60-8-82-20Z', a, 6);
    shape(g, 'M-78-34C-40-22 30-22 68-34', null, d, 5);
    for (const [x, yy] of [
      [-44, -56],
      [-8, -66],
      [30, -56],
    ])
      shape(g, P2(`M${x - 14} ${yy + 8}L${x} ${yy - 12}L${x + 14} ${yy + 8}Z`), null, d, 4);
    oval(g, -10, -88, 34, 9, '#f2e2b0', INK, 4);
    palm(g, q, -10, -90, 0.85, e);
    g.restore();
  },
  archipelago(g, q, [a, b, e, d]) {
    const y = Math.abs(S(q.t * 1.2)) * -3;
    for (const x of [-96, -44, 40, 84]) rr(g, x - 17, -34, 38, 34, 11, b, INK, 6);
    body(g, 'M96-54C104-106 172-110 184-64C184-28 152-20 126-22C108-24 96-36 96-54Z', b, 6);
    fc(g, q, 144, -70, 12, 17, q.mood === 'ok' ? 'happy' : 0);
    grin(g, 152, -44, 10, q);
    shape(g, 'M112-34C104-18 116-4 124-20', '#fff', INK, 3.5);
    shape(g, 'M-132-28L-168-14L-130-8Z', b, INK, 5.5);
    g.save();
    g.translate(0, y);
    body(g, 'M-140-34C-140-124-70-146-10-146C62-146 124-120 122-34C86-12-100-12-140-34Z', a, 7);
    shape(g, 'M-134-56C-70-34 50-34 116-56', null, d, 6);
    for (const [x, yy] of [
      [-84, -90],
      [-24, -104],
      [40, -94],
      [84, -76],
    ])
      shape(g, P2(`M${x - 20} ${yy + 12}L${x} ${yy - 16}L${x + 20} ${yy + 12}Z`), null, d, 5);
    oval(g, -14, -144, 74, 15, '#f2e2b0', INK, 5);
    palm(g, q, -52, -146, 1.05, e);
    palm(g, q, 4, -148, 0.8, e);
    at(g, 38, -146, () => {
      poly(g, [-12, 0, -8, -56, 8, -56, 12, 0], '#fff', INK, 4);
      rr(g, -10, -36, 20, 12, 0, '#f0544e', INK, 3);
      rr(g, -9, -72, 18, 16, 3, '#ffe45e', INK, 3.5);
      poly(g, [-12, -72, 0, -86, 12, -72], '#f0544e', INK, 3.5);
    });
    g.restore();
  },
  jukebass(g, q, [a, b, e, d]) {
    const j = Math.abs(S(q.t * 1.2 * PI)) * -6,
      K = ['#ff6f7f', '#ffd21f', '#7fe0a0', '#8fc4ff'];
    g.save();
    g.translate(0, -22 + j);
    shape(g, P2(`M-76 -60L-118 ${-104 + S(q.t * 1.2 * PI) * 8}L-106 -58L-118 ${-14 - S(q.t * 1.2 * PI) * 8}L-74 -36Z`), d, INK, 6);
    body(g, 'M-86-50C-80-112-30-130 10-128C62-124 100-92 100-54C96-14 56 4 6 4C-42 4-82-10-86-50Z', a, 6);
    shape(g, 'M-30-128C-26-160 14-168 40-152L30-126Z', d, INK, 5);
    shape(g, 'M-50-14V-66C-50-108 26-108 26-66V-14Z', b, INK, 5.5);
    shape(g, 'M-40-18V-64C-40-96 16-96 16-64V-18Z', '#3a2050');
    for (let i = 0; i < 4; i++) {
      const h = 14 + Math.abs(S(q.t * 2.4 * PI + i * 1.3)) * 32;
      rr(g, -34 + i * 12.5, -24 - h, 9, h, 2, K[(i + Math.floor(q.t * 3)) % 4]);
    }
    shape(g, 'M-45-60C-45-102 21-102 21-60', null, K[Math.floor(q.t * 4) % 4], 5);
    fc(g, q, 62, -72, 13, 17);
    grin(g, 74, -46, 12, q);
    dot(g, 62, -20, 7, e, INK, 3.5);
    g.restore();
    for (let i = 0; i < 2; i++) {
      const u = (q.t * 0.6 + i / 2) % 1;
      g.save();
      g.globalAlpha = 1 - u;
      at(
        g,
        70 + u * 50,
        -150 - u * 60,
        () => {
          oval(g, 0, 0, 8, 6, INK);
          seg(g, 7, 0, 7, -24, INK, 4);
          seg(g, 7, -24, 16, -18, INK, 5);
        },
        S(q.t * 1.2 * PI) * 0.2,
      );
      g.restore();
    }
  },
  tempestra(g, q, [a, b, e, d]) {
    const w = S(q.t * 1.4) * 10;
    glow(g, 0, -130, 230, a, 0.45);
    for (const [k, r] of [
      [-1, -0.1],
      [1, 0.12],
    ])
      at(
        g,
        -20 + k * 10,
        -120,
        () => shape(g, 'M0 0C-20-70-90-130-170-138C-150-112-156-92-138-78C-112-84-108-62-92-50C-70-60-52-34-26 14Z', k < 0 ? d : a, INK, 6),
        r + S(q.t * 1.8) * 0.12 * k,
      );
    snake(
      g,
      q,
      [
        [-190, -28 + w],
        [-154, -86 - w],
        [-100, -44 + w],
        [-54, -28],
        [0, -52],
        [34, -110],
        [40, -170],
      ],
      54,
      a,
      7,
    );
    snake(
      g,
      q,
      [
        [-96, -32 + w],
        [-50, -14],
        [10, -42],
        [48, -106],
        [54, -160],
      ],
      20,
      b,
      0,
    );
    for (const [x, y] of [
      [-146, -76 - w],
      [-104, -62 + w],
      [-60, -52],
      [-14, -72],
    ])
      dot(g, x, y, 7, e, INK, 3);
    shape(
      g,
      P2(`M-198 ${-28 + w}C-236 ${-56 + w} -228 ${-86 + w} -206 ${-96 + w}C-208 ${-74 + w} -190 ${-62 + w} -178 ${-50 + w}Z`),
      e,
      INK,
      5,
    );
    body(g, 'M-4-188C0-240 78-252 104-206L150-186C160-164 142-150 122-154L72-146C28-140-8-154-4-188Z', a, 7);
    for (const [x, r, k] of [
      [2, -1.1, 1.3],
      [22, -0.7, 1.6],
      [48, -0.35, 1.5],
    ])
      at(g, x, -224, () => shape(g, 'M-7 8C-16-16-8-40 6-54C2-34 14-18 10 8Z', e, INK, 4 / k), r, k);
    for (const k of [0, 1]) shape(g, P2(`M${130 + k * 6} ${-160 + k * 4}q26 ${10 + S(q.t * 2 + k) * 14} 22 ${50 + k * 12}`), null, e, 5);
    fc(g, q, 70, -196, 14, 17, q.mood === 'ok' ? (q.calm ? 'happy' : 'sad') : 0);
    shape(g, 'M146-168C122-158 100-160 80-158', null, INK, 5);
    for (let i = 0; i < 3; i++) {
      const t = q.t * 1.1 + i * 2.1;
      cloudlet(g, C(t) * 150, -70 + S(t) * 26, 0.7, '#fff');
    }
  },
};
const cloudlet = (g, x, y, k, c) => {
  g.save();
  g.globalAlpha *= 0.8;
  for (const [a, b, r] of [
    [-20, 4, 14],
    [0, -4, 19],
    [20, 4, 13],
  ])
    dot(g, x + a * k, y + b * k, r * k, c);
  g.restore();
};
const palm = (g, q, x, y, k, c) =>
  at(
    g,
    x,
    y,
    () => {
      shape(g, 'M-5 4C-8-20-4-40 6-56L14-52C6-36 4-18 7 4Z', '#a8703a', INK, 4);
      for (const r of [-1.7, -1, -0.2, 0.6, 1.3])
        at(g, 10, -55, () => shape(g, 'M0 0C10-16 32-20 46-8C32-8 14-2 0 0Z', c, INK, 3.5), r - 0.6);
      dot(g, 6, -50, 5, '#7a4a1f', INK, 2.5);
    },
    S(q.t * 1.3) * 0.05,
    k,
  );
// The two that belong together are the same fish, one for the moon and one for the sun.
function fish(g, q, a, b, e, d, sun) {
  const y = -44 + S(q.t * 2.4 + sun * PI) * 7;
  g.save();
  g.translate(0, y);
  if (sun)
    for (let i = 0; i < 9; i++)
      at(g, 0, 0, () => poly(g, [-9, -44, 9, -44, 0, -62 - S(q.t * 4 + i) * 4], e, INK, 4), (i / 9) * TAU + q.t * 0.25);
  shape(g, P2(`M-40 0L-78 ${-24 + S(q.t * 5) * 6}L-68 0L-78 ${24 - S(q.t * 5) * 6}Z`), d, INK, 4.5);
  dot(g, 0, 0, 46, a, INK, 5);
  if (!sun) {
    shape(g, 'M-22-36C6-36 26-14 18 14C12 32-6 40-24 36C-4 24 4-16-22-36Z', e);
    for (const [x, yy, r] of [
      [-26, -8, 5],
      [-32, 10, 3.5],
    ])
      dot(g, x, yy, r, b);
  } else {
    dot(g, 2, 0, 32, b);
  }
  fc(g, q, 16, -8, 10, 13, sun ? 0 : q.mood === 'ok' ? 'sleep' : 0);
  grin(g, 20, 14, 8, q);
  fin(g, -8, 38, 0.5, d, -1.9);
  g.restore();
}
function big(g, q, a, b, e, d, sun) {
  const y = -84 + S(q.t * 2 + sun * PI) * 8;
  glow(g, 0, y, 170, sun ? e : b, 0.45);
  g.save();
  g.translate(0, y);
  if (sun)
    for (let i = 0; i < 13; i++)
      at(
        g,
        0,
        0,
        () => poly(g, [-12, -76, 12, -76, 0, -112 - (i % 2) * 10 - S(q.t * 4 + i) * 5], i % 2 ? '#ffd23f' : e, INK, 5),
        (i / 13) * TAU + q.t * 0.2,
      );
  else {
    shape(g, 'M-20-108C70-112 122-40 98 36C84 80 40 104-6 104C60 78 74-52-20-108Z', e, INK, 5.5);
  }
  shape(
    g,
    P2(`M-72 0C-104 -8 -108 ${-52 + S(q.t * 4) * 8} -140 -58C-130 -26 -130 26 -140 58C-108 ${52 - S(q.t * 4) * 8} -104 8 -72 0Z`),
    d,
    INK,
    6,
  );
  dot(g, 0, 0, 78, a, INK, 6);
  dot(g, 6, 2, 56, sun ? b : a, sun ? null : b, 4);
  if (!sun)
    for (const [x, yy, r] of [
      [-46, -28, 6],
      [-54, 6, 4],
      [-38, 34, 5],
    ])
      star(g, x, yy, r + 3, e);
  shape(g, 'M-16-74C-6-104 24-108 40-92C28-88 22-80 20-72Z', d, INK, 5);
  fc(g, q, 26, -14, 14, 19);
  grin(g, 32, 18, 12, q);
  fin(g, -10, 62, 0.9, d, -1.9);
  poly(g, [2, -52, 8, -70, 18, -58, 28, -74, 36, -58, 48, -66, 48, -48], '#ffd23f', INK, 4);
  g.restore();
}
// k which one, x and y where, size, face 1 or -1, q: t, mood, odd, shut (pretending to be a thing).
export function pal(g, k, x, y, size = 1, face = 1, q = {}) {
  const f = D[k];
  if (!f) return;
  const c = COLORS[k][q.odd ? 1 : 0],
    z = size * (SIZE[k] || 1);
  g.save();
  g.translate(x, y);
  g.scale(face * z, z);
  f(g, { t: 0, mood: 'ok', ...q }, c);
  if (q.odd && !q.plain)
    for (let i = 0; i < 3; i++) {
      const u = ((q.t || 0) * 0.5 + i / 3) % 1;
      g.save();
      g.globalAlpha = S(u * PI);
      star(g, -50 + i * 52 + S(i * 9) * 14, -40 - u * 80, 9, '#fff', null, 4, 0.3);
      g.restore();
    }
  g.restore();
}
export const DRAWN = Object.keys(D);
// A small picture of one for a list or a card.
export function portrait(k, px = 72, o = {}) {
  const c = document.createElement('canvas'),
    r = Math.min(2, globalThis.devicePixelRatio || 1);
  c.width = c.height = px * r;
  c.style.width = c.style.height = `${px}px`;
  c.className = 'mp-pic';
  const g = c.getContext('2d');
  fitted(g, k, (px * r) / 2, px * r * 0.94, px * r * 0.88, { t: 1.4, ...o });
  if (o.dark) {
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = '#4a3a5a';
    g.fillRect(0, 0, c.width, c.height);
  }
  return c;
}
// Drawn so that it just fits into a square of that size.
const BOX = {
  fizzle: 160,
  crackeel: 200,
  thundereel: 270,
  swizzle: 170,
  twirlwhal: 230,
  maelstorn: 300,
  nook: 150,
  chestnook: 200,
  cannook: 250,
  blubbin: 125,
  blubbaron: 210,
  pinchip: 170,
  bunkrab: 250,
  haymakrab: 260,
  wriggle: 160,
  wrigglewood: 230,
  zipfin: 165,
  zoomarlin: 290,
  splodge: 150,
  splotopus: 215,
  octopaint: 220,
  glimmet: 135,
  chandelly: 220,
  barnabee: 160,
  nudgie: 160,
  nudgebranch: 220,
  shovebranch: 220,
  shrimpish: 170,
  shrimpressive: 240,
  urchip: 165,
  urchief: 280,
  dubloom: 130,
  flapjack: 180,
  grandmanta: 270,
  stingrrr: 250,
  lanternip: 175,
  anglermore: 280,
  bottleboo: 170,
  shipwraith: 280,
  leafling: 165,
  verdragoon: 290,
  tinnow: 165,
  tintanic: 320,
  ohmlet: 150,
  ohmega: 270,
  ebb: 150,
  neaptune: 260,
  flo: 150,
  floodlight: 270,
  mimiclam: 185,
  nimbuluga: 260,
  islet: 230,
  archipelago: 360,
  jukebass: 260,
  tempestra: 380,
};
export const boxOf = (k) => BOX[k] || 200;
export function fitted(g, k, x, y, px, q = {}) {
  const z = px / boxOf(k);
  pal(
    g,
    k,
    x -
      ({
        zoomarlin: 12,
        islet: 8,
        archipelago: 10,
        maelstorn: -8,
        cannook: 8,
        haymakrab: 14,
        nook: 0,
        tempestra: -14,
        verdragoon: -4,
        thundereel: -10,
        ...MID2,
        ...MID3,
      }[k] || 0) *
        z,
    y,
    z / (SIZE[k] || 1),
    q.face || 1,
    q,
  );
}
// How tall each of them is, measured.
export const HIGH = {
  fizzle: 129,
  crackeel: 166,
  thundereel: 239,
  swizzle: 106,
  twirlwhal: 159,
  maelstorn: 222,
  nook: 130,
  chestnook: 147,
  cannook: 185,
  blubbin: 111,
  blubbaron: 204,
  pinchip: 106,
  bunkrab: 162,
  haymakrab: 161,
  wriggle: 160,
  wrigglewood: 222,
  zipfin: 107,
  zoomarlin: 166,
  splodge: 118,
  splotopus: 174,
  octopaint: 189,
  glimmet: 113,
  chandelly: 210,
  barnabee: 130,
  nudgie: 100,
  nudgebranch: 141,
  shovebranch: 145,
  shrimpish: 111,
  shrimpressive: 155,
  urchip: 112,
  urchief: 186,
  dubloom: 122,
  flapjack: 105,
  grandmanta: 197,
  stingrrr: 164,
  lanternip: 131,
  anglermore: 225,
  bottleboo: 145,
  shipwraith: 190,
  leafling: 143,
  verdragoon: 226,
  tinnow: 121,
  tintanic: 168,
  ohmlet: 110,
  ohmega: 211,
  ebb: 85,
  flo: 114,
  neaptune: 187,
  floodlight: 206,
  mimiclam: 160,
  nimbuluga: 166,
  islet: 177,
  archipelago: 254,
  jukebass: 186,
  tempestra: 304,
};
Object.assign(D, D2, D3);
Object.assign(COLORS, COLORS2, COLORS3);
Object.assign(SIZE, SIZE2, SIZE3);
Object.assign(BOX, BOX2, BOX3);
Object.assign(HIGH, HIGH2, HIGH3);
