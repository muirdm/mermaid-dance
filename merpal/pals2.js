// What the thirty pals from beyond the storm look like. The same rules as in pals.js: they stand on 0, 0 and look to the right.
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star } from '../two/look.js';
import { fc, grin, cheeks, legs, claw, leaf, body } from './pals.js';
const S = Math.sin,
  C = Math.cos,
  P2 = (s) => new Path2D(s),
  float = (g, q, y, n, f) => {
    g.save();
    g.translate(0, y + S(q.t * PI) * n);
    f();
    g.restore();
  };
// Something fluffy: a ring of soft bumps around a middle.
const fluff = (g, x, y, rx, ry, n, r, c, t = 0, line = 5) => {
  for (const [w, col] of [
    [line, INK],
    [0, c],
  ])
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + S(t) * 0.05;
      dot(g, x + C(a) * rx, y + S(a) * ry, r + w, col);
    }
  oval(g, x, y, rx + 2, ry + 2, c);
};
const flame = (g, x, y, k, t, a = '#ff8f2e', b = '#ffe45e', rot = 0) =>
  at(
    g,
    x,
    y,
    () => {
      const w = S(t * 9 + x) * 4;
      shape(g, P2(`M-13 0C-22 -18 -6 -26 ${w} -48C10 -30 22 -18 13 0C6 6 -6 6 -13 0Z`), a, INK, 4 / k);
      shape(g, P2(`M-6 -1C-10 -11 -2 -16 ${w * 0.5} -27C5 -15 10 -10 6 -1Z`), b);
    },
    rot,
    k,
  );
const wheel = (g, x, y, r, c, n, rot) =>
  at(
    g,
    x,
    y,
    () => {
      for (let i = 0; i < n; i++) at(g, 0, 0, () => rr(g, -r * 0.16, -r * 1.22, r * 0.32, r * 0.5, 3, c, INK, 4), (i / n) * TAU);
      dot(g, 0, 0, r, c, INK, 4);
      dot(g, 0, 0, r * 0.35, INK);
    },
    rot,
  );
const puffs = (g, x, y, t, c = '#fff', n = 3) => {
  for (let i = 0; i < n; i++) {
    const u = (t * 0.5 + i / n) % 1;
    g.save();
    g.globalAlpha *= 0.75 * (1 - u);
    dot(g, x + S(i * 4 + u * 5) * 7, y - u * 40, 5 + u * 10, c);
    g.restore();
  }
};

export const COLORS2 = {
  snobble: [
    ['#b9c6d6', '#f2f7fc', '#ffffff', '#7f90a8'],
    ['#d9b49a', '#fff2e6', '#fff0f8', '#a87a5a'],
  ],
  walrumble: [
    ['#a88a7a', '#e8d5c8', '#ffffff', '#6f5548'],
    ['#7a8fc0', '#d5dff5', '#fff0f8', '#4a5c8c'],
  ],
  penguppy: [
    ['#3f5f9a', '#ffffff', '#ffb03d', '#263f70'],
    ['#a8466a', '#fff5f8', '#6fe0d0', '#702844'],
  ],
  emperorca: [
    ['#2f3f6a', '#ffffff', '#ffc72e', '#1b2747'],
    ['#8f2f58', '#fff5f8', '#5fe0cc', '#5c1836'],
  ],
  squidsicle: [
    ['#8f7fe8', '#e0d9ff', '#c98f55', '#5c4cb8'],
    ['#ff8fae', '#ffe4ec', '#c98f55', '#cf5078'],
  ],
  krakone: [
    ['#6f5fd0', '#d5ccff', '#e0a55c', '#43359a'],
    ['#f2708f', '#ffdbe4', '#e0a55c', '#b03a5c'],
  ],
  yakelp: [
    ['#5f9a4a', '#a8d078', '#e8d5b0', '#39682c'],
    ['#c9703f', '#f2b07a', '#f5e6cc', '#8a4422'],
  ],
  auroray: [
    ['#5fe0c0', '#d9fff2', '#c08fff', '#2f9a8a'],
    ['#ff9fd0', '#ffeaf6', '#8fd0ff', '#cf5f9a'],
  ],
  kettlefish: [
    ['#d9705a', '#ffd9cc', '#c9d2dc', '#a03f30'],
    ['#4f9fd0', '#d5efff', '#e8c97a', '#2a6a96'],
  ],
  boilossus: [
    ['#b04f40', '#f5c0b0', '#8f9db0', '#74281f'],
    ['#35789f', '#bfe2f5', '#d9b45a', '#1c4a66'],
  ],
  matchstickle: [
    ['#f2c98a', '#fff0d5', '#e8442f', '#b88a4a'],
    ['#b5c9f2', '#eef3ff', '#8f5fe8', '#7288bd'],
  ],
  blazeback: [
    ['#e8703a', '#ffe0b8', '#ffd23f', '#a83f18'],
    ['#5f6fe0', '#dde2ff', '#8ffff0', '#343f9c'],
  ],
  embermone: [
    ['#7a5a6a', '#c9a8b8', '#ff8f3d', '#4c3440'],
    ['#4f6a7a', '#a8c5d5', '#6ff0c0', '#2c404c'],
  ],
  volcanemone: [
    ['#5f4452', '#a88898', '#ff7a2e', '#36232c'],
    ['#3c5462', '#8faebd', '#4fe8b0', '#1f2f38'],
  ],
  clockle: [
    ['#d9a83f', '#fff3cf', '#8f9db0', '#94702a'],
    ['#b8c4d5', '#f5f8fc', '#d97f5a', '#76859a'],
  ],
  grandclockle: [
    ['#94583a', '#fff3cf', '#e0b040', '#5f3420'],
    ['#4a5f8f', '#f5f8fc', '#d0dae8', '#2a385a'],
  ],
  rustacean: [
    ['#c0592f', '#f0a878', '#8a5a4a', '#7a3216'],
    ['#5f9a8a', '#b0dccf', '#c98f55', '#33665a'],
  ],
  finix: [
    ['#ff7a3d', '#ffe8a8', '#ffc92e', '#c23a1c'],
    ['#6f8fff', '#e2eaff', '#b8fff5', '#3a50c0'],
  ],
  sugarfin: [
    ['#ffb5dc', '#fff0fa', '#8fdcf5', '#e07fb5'],
    ['#b8e8a8', '#f4fff0', '#ffc9e0', '#7fb86a'],
  ],
  flossodon: [
    ['#ff9fd2', '#ffe8f6', '#7fd4f2', '#d9649f'],
    ['#a5df92', '#ecfbe6', '#ffb8d8', '#65a350'],
  ],
  kernelet: [
    ['#ffc93d', '#fff6d8', '#ffffff', '#cf9010'],
    ['#d97fd0', '#ffeafc', '#ffffff', '#9a4392'],
  ],
  colonelpop: [
    ['#ffbf2a', '#fff6d8', '#d9304f', '#bd7f08'],
    ['#c96fc0', '#ffeafc', '#2f7fd9', '#86357e'],
  ],
  jestrimp: [
    ['#e85c8f', '#ffe0ec', '#4fc0a8', '#a82f5c'],
    ['#f2a63d', '#fff0d5', '#5f7fe0', '#b56e12'],
  ],
  harlequake: [
    ['#7a3fa8', '#ead5ff', '#ffd23f', '#4a1f70'],
    ['#2f8f7a', '#ccf5ea', '#ff7f5c', '#155446'],
  ],
  puffloon: [
    ['#ff6f6a', '#ffd9d5', '#ffffff', '#c93f42'],
    ['#5fb8f0', '#d9f1ff', '#ffffff', '#2a7fb8'],
  ],
  zeppuffer: [
    ['#e85a5a', '#ffd0cb', '#f2e2b0', '#a82a30'],
    ['#4a9fe0', '#cfe9ff', '#f2e2b0', '#2264a0'],
  ],
  crabapple: [
    ['#d92f3f', '#ff9f8f', '#8fc46a', '#8f1524'],
    ['#8fc43f', '#e2f5b0', '#ffd23f', '#5a8a1c'],
  ],
  carouseahorse: [
    ['#fff0dc', '#ffffff', '#ff7fa8', '#c9a888'],
    ['#c5b0f5', '#f5f0ff', '#ffc92e', '#8a70c5'],
  ],
  kaleidoscallop: [
    ['#ff9fc8', '#fff0f8', '#7fe0e8', '#b85c94'],
    ['#9fe88f', '#f2fff0', '#ffb03d', '#58a84a'],
  ],
  methusail: [
    ['#3a3f7a', '#c5cdf5', '#ffe9a8', '#1f2250'],
    ['#6a3a5f', '#f0cfe6', '#a8ffe9', '#3c1a34'],
  ],
  honeycomber: [
    ['#ffc72e', '#fff3c9', '#e0921a', '#c9a88a'],
    ['#ff8fae', '#ffe9ef', '#c94a78', '#a8b8c9'],
  ],
  bullionaire: [
    ['#ffcf3a', '#fff3c0', '#ff8fc8', '#c98a14'],
    ['#dfe6f0', '#ffffff', '#7fd0ff', '#8a96ac'],
  ],
  nautilost: [
    ['#fff0dc', '#ff9f6a', '#7fc8e8', '#c9603a'],
    ['#ece4ff', '#9a7ae0', '#ffd27f', '#5a3fa0'],
  ],
};
export const SIZE2 = {
  snobble: 0.75,
  walrumble: 1.15,
  penguppy: 0.75,
  emperorca: 1.1,
  squidsicle: 0.8,
  krakone: 1.1,
  yakelp: 1.1,
  auroray: 1.1,
  kettlefish: 0.8,
  boilossus: 1.15,
  matchstickle: 0.75,
  blazeback: 1.05,
  embermone: 0.75,
  volcanemone: 1.1,
  clockle: 0.75,
  grandclockle: 1.15,
  rustacean: 1,
  finix: 1.05,
  sugarfin: 0.8,
  flossodon: 1.25,
  kernelet: 0.65,
  colonelpop: 1.05,
  jestrimp: 0.75,
  harlequake: 1.05,
  puffloon: 0.8,
  zeppuffer: 1.25,
  crabapple: 1,
  carouseahorse: 1.05,
  kaleidoscallop: 1,
  methusail: 1.5,
  honeycomber: 1.05,
  bullionaire: 1.05,
  nautilost: 0.95,
};
export const D2 = {
  /* ---------- the cold ---------- */
  snobble(g, q, [a, b, e, d]) {
    const j = S(q.t * PI) * 3;
    fluff(g, -4, -44, 44, 34, 11, 14, e, q.t);
    for (const [x, y] of [
      [-34, -30],
      [-20, -66],
      [-42, -52],
    ])
      dot(g, x, y, 4, '#c9dcf0');
    shape(g, P2(`M-52 -30L${-84} ${-46 + j}L-74 ${-26 + j}L-88 ${-10 + j}L-52 -18Z`), a, INK, 4.5);
    body(g, P2(`M-6 ${-46 + j}C-8 ${-84 + j} 58 ${-86 + j} 58 ${-46 + j}C56 ${-18 + j} 2 ${-18 + j} -6 ${-46 + j}Z`), a);
    oval(g, 34, -36 + j, 19, 13, b, INK, 3.5);
    oval(g, 35, -43 + j, 6, 4.5, INK);
    fc(g, q, 30, -58 + j, 10, 14);
    for (const y of [-38, -31]) seg(g, 46, y + j, 64, y - 4 + j, INK, 2.5);
    grin(g, 34, -32 + j, 6, q);
    for (const x of [-16, 26]) oval(g, x, -6, 15, 7, a, INK, 4.5);
  },
  walrumble(g, q, [a, b, e, d]) {
    const j = S(q.t * PI) * 3;
    shape(g, 'M-86-20L-126-46L-116-18L-128 2L-84-4Z', a, INK, 5);
    body(g, P2(`M-96 -8C-116 -80 -70 ${-140 + j} -6 ${-142 + j}C64 ${-142 + j} 104 -80 88 -8C40 4 -40 4 -96 -8Z`), a, 6);
    shape(
      g,
      P2(
        `M-96 -60C-104 ${-140 + j} -30 ${-168 + j} 6 ${-150 + j}C-2 ${-134 + j} -26 ${-134 + j} -34 ${-118 + j}C-46 -122 -56 -108 -58 -94C-74 -96 -76 -74 -96 -60Z`,
      ),
      e,
      INK,
      5,
    );
    for (const [x, y, s] of [
      [-70, -92, 1],
      [-42, -126, 0.8],
    ])
      at(g, x, y + j, () => shape(g, 'M-7 0L0 26L7 0Z', '#d5efff', INK, 3), 0, s);
    shape(
      g,
      P2(
        `M4 ${-62 + j}C-4 ${-96 + j} 28 ${-88 + j} 38 ${-80 + j}C48 ${-88 + j} 82 ${-96 + j} 76 ${-62 + j}C64 ${-48 + j} 14 ${-48 + j} 4 ${-62 + j}Z`,
      ),
      b,
      INK,
      5,
    );
    for (const x of [22, 56])
      shape(g, P2(`M${x - 8} ${-56 + j}L${x + (x < 40 ? -4 : 4)} ${-10 + j}L${x + 8} ${-56 + j}Z`), '#dff4ff', INK, 4);
    oval(g, 39, -85 + j, 11, 8, INK);
    for (const [x, y] of [
      [18, -70],
      [28, -64],
      [52, -64],
      [62, -70],
    ])
      dot(g, x, y + j, 2.5, d);
    fc(g, q, 38, -108 + j, 11, 20);
    for (const x of [-56, 54]) shape(g, P2(`M${x - 26} 0C${x - 28} -22 ${x + 26} -22 ${x + 28} 0Z`), a, INK, 5);
  },
  penguppy(g, q, [a, b, e, d]) {
    const w = S(q.t * 8) * 0.3;
    float(g, q, -8, 4, () => {
      shape(
        g,
        P2(`M-36 -44C-64 ${-74 + w * 30} -86 ${-70} -92 -78C-86 -52 -90 -40 -96 ${-20 - w * 30}C-74 -22 -56 -22 -36 -32Z`),
        e,
        INK,
        4.5,
      );
      shape(g, 'M-14-80C-22-108-6-118 4-112C12-104 10-94 14-80Z', e, INK, 4);
      body(g, 'M-44-40C-40-82 4-96 34-84C62-74 64-34 44-18C14 2-36-4-44-40Z', a);
      shape(g, 'M2-10C-8-34 6-70 30-72C56-70 58-34 42-18C28-8 14-6 2-10Z', b);
      at(g, -6, -44, () => shape(g, 'M0-10C-24-8-38 8-40 22C-20 24-2 14 6 4Z', a, INK, 4.5), w);
      fc(g, q, 32, -58, 10, 13);
      shape(g, 'M38-46L66-40L38-33C32-36 32-43 38-46Z', e, INK, 4);
      cheeks(g, 26, -36, 15);
      for (const x of [2, 26]) shape(g, P2(`M${x - 12} 4L${x} -8L${x + 14} 4Z`), e, INK, 4);
    });
  },
  emperorca(g, q, [a, b, e, d]) {
    float(g, q, -10, 5, () => {
      shape(
        g,
        P2(`M-60 -40C-92 ${-60 + S(q.t * PI) * 6} -122 -92 -134 -86C-126 -62 -136 -30 -122 -8C-104 -14 -84 -16 -56 -20Z`),
        a,
        INK,
        5.5,
      );
      shape(g, 'M-30-122C-52-150-46-186-30-196C-22-170 0-150 10-134Z', a, INK, 5.5);
      body(g, 'M-76-32C-92-104-34-146 24-142C80-138 104-100 98-62C92-14 40 4-10 2C-46 0-70-10-76-32Z', a, 6);
      shape(g, 'M-24-4C-36-46 0-66 46-60C76-56 94-62 96-54C88-14 40 2-6 0Z', b);
      oval(g, 40, -112, 20, 11, b, null, 0, -0.3);
      shape(g, 'M-50-88C-42-62-22-52-6-56', null, e, 9);
      at(g, -4, 19, () => shape(g, 'M34-146L28-176L44-162L56-184L66-160L82-172L78-140C64-148 48-150 34-146Z', '#fff6e0', INK, 4.5), 0.03);
      fc(g, q, 62, -90, 12, 17, q.mood === 'ok' ? 'cross' : 0);
      shape(g, 'M80-76L118-66L80-54C72-60 72-70 80-76Z', e, INK, 5);
      at(g, -12, -44, () => shape(g, 'M0-14C-30-8-46 18-44 38C-18 38 4 20 12 4Z', a, INK, 5), S(q.t * PI) * 0.12);
    });
  },
  squidsicle(g, q, [a, b, e, d]) {
    float(g, q, -14, 4, () => {
      rr(g, -9, -18, 18, 38, 8, e, INK, 4.5);
      for (let i = 0; i < 5; i++) {
        const x = -30 + i * 15,
          k = S(q.t * PI + i) * 4;
        shape(g, P2(`M${x} -34C${x - 8 + k} -14 ${x + 6 + k} -6 ${x - 2 + k} 6`), null, INK, 15);
        shape(g, P2(`M${x} -34C${x - 8 + k} -14 ${x + 6 + k} -6 ${x - 2 + k} 6`), null, a, 7);
      }
      body(g, 'M-40-34C-48-96-30-128 0-128C30-128 48-96 40-34C20-22-20-22-40-34Z', a);
      shape(g, 'M-40-86C-34-128 34-128 40-86C32-70 26-90 16-74C8-60 0-88-12-72C-22-60-30-86-40-86Z', b);
      seg(g, -26, -104, -26, -90, '#fff', 7);
      fc(g, q, 10, -54, 11, 16);
      grin(g, 12, -38, 7, q);
      cheeks(g, 10, -40, 24);
      const u = (q.t * 0.6) % 1;
      oval(g, 28, -20 + u * 24, 4, 6 * (1 - u * 0.4), b, INK, 2.5);
    });
  },
  krakone(g, q, [a, b, e, d]) {
    float(g, q, -6, 4, () => {
      for (const s of [-1, 1])
        for (let i = 0; i < 3; i++) {
          const k = S(q.t * PI + i * 1.4 + s) * 7,
            P = P2(
              `M${s * 26} -72C${s * (58 + i * 16)} ${-64 + i * 18 + k} ${s * (64 + i * 12)} ${-104 + i * 34 - k} ${s * (96 - i * 8)} ${-92 + i * 40 + k}`,
            );
          shape(g, P, null, INK, 23 - i * 2);
          shape(g, P, null, a, 13 - i * 2);
        }
      body(g, 'M-46-72L0 4L46-72Z', e, 6);
      for (let i = 0; i < 3; i++) {
        seg(g, -30 + i * 14, -66, -4 + i * 6, -14 + (i === 1 ? 4 : -8), '#a8703a', 3.5);
        seg(g, 30 - i * 14, -66, 4 - i * 6, -14 + (i === 1 ? 4 : -8), '#a8703a', 3.5);
      }
      rr(g, -54, -84, 108, 20, 9, e, INK, 5);
      fluff(g, 0, -116, 38, 26, 9, 16, a, q.t);
      shape(g, 'M-34-146C-28-190 0-204 16-206C8-194 24-186 34-146C14-130-14-130-34-146Z', b, INK, 5);
      for (const [x, y, c, r] of [
        [-22, -152, '#ff6f8f', 0.5],
        [4, -170, '#ffd23f', -0.6],
        [18, -148, '#5fd0f0', 0.9],
        [-6, -146, '#8fe07f', -0.2],
      ])
        at(g, x, y, () => rr(g, -7, -2.5, 14, 5, 2.5, c), r);
      dot(g, 14, -212, 9, '#e8304a', INK, 4);
      fc(g, q, 8, -112, 13, 20, q.mood === 'ok' ? 'cross' : 0);
      grin(g, 10, -92, 10, q);
    });
  },
  yakelp(g, q, [a, b, e, d]) {
    for (const x of [-50, -22, 26, 52]) rr(g, x - 9, -26, 18, 27, 5, e, INK, 4.5);
    shape(g, P2(`M-84 -84q-26 ${10 + S(q.t * PI) * 8} -22 44`), null, INK, 14);
    shape(g, P2(`M-84 -84q-26 ${10 + S(q.t * PI) * 8} -22 44`), null, a, 7);
    body(g, 'M-92-60C-98-116-50-142-6-136C44-140 92-122 88-62L74-14L62-34L48-10L32-32L16-8L0-32L-18-8L-34-32L-50-10L-64-34L-80-14Z', a, 6);
    for (let i = 0; i < 8; i++) {
      const x = -74 + i * 20;
      shape(g, P2(`M${x} ${-112 + (i % 3) * 8}q${10 + S(q.t * PI + i) * 5} 26 ${-3} 52`), null, i % 2 ? b : d, 6);
    }
    for (const s of [-1, 1])
      shape(
        g,
        P2(
          `M${52 + s * 20} -124C${52 + s * 48} -128 ${52 + s * 56} -152 ${52 + s * 44} -170C${52 + s * 38} -150 ${52 + s * 26} -144 ${52 + s * 12} -140Z`,
        ),
        '#fff3dc',
        INK,
        4.5,
      );
    shape(g, 'M22-128C28-150 80-150 84-126C84-104 74-104 66-112C58-98 48-98 42-112C32-102 22-108 22-128Z', a, INK, 5);
    oval(g, 58, -78, 28, 20, e, INK, 5);
    for (const x of [48, 68]) oval(g, x, -82, 4, 5, INK);
    grin(g, 58, -74, 9, q);
    fc(g, q, 56, -104, 9, 15, q.mood === 'ok' ? 'sleep' : 0);
    at(g, -30, -144, () => {
      oval(g, 0, -6, 13, 10, '#ffd873', INK, 3.5);
      dot(g, 10, -14, 8, '#ffd873', INK, 3.5);
      dot(g, 12, -15, 2, INK);
      poly(g, [17, -15, 25, -12, 17, -10], '#ff8f3d', INK, 2.5);
    });
  },
  auroray(g, q, [a, b, e, d]) {
    float(g, q, -46, 8, () => {
      const f = S(q.t * PI) * 14;
      for (let i = 0; i < 4; i++) {
        const c = [a, '#fff3a8', e, '#ff9fd8'][i],
          y = i * 10;
        g.save();
        g.globalAlpha *= 0.55;
        shape(g, P2(`M-60 ${-30 + y}C-96 ${-60 + y + f * 0.5} -110 ${10 + y} -150 ${-26 + y - f}`), null, c, 11);
        g.restore();
      }
      glow(g, 0, -40, 130, a, 0.4);
      body(
        g,
        P2(
          `M78 -40C52 -70 34 -76 14 -78C-10 ${-104 - f} -46 ${-124 - f} -78 ${-112 - f}C-66 -86 -62 -68 -66 -40C-62 -14 -66 4 -78 ${28 + f * 0.6}C-46 ${36 + f * 0.6} -10 ${18 + f * 0.4} 14 -4C34 -6 52 -12 78 -40Z`,
        ),
        a,
        6,
      );
      shape(
        g,
        P2(`M54 -40C36 -56 20 -60 6 -62C-14 ${-82 - f * 0.7} -34 ${-96 - f * 0.7} -56 ${-94 - f * 0.7}C-46 -70 -44 -56 -48 -40`),
        null,
        e,
        8,
      );
      shape(g, P2(`M4 -22C-14 ${-4 + f * 0.4} -34 ${12 + f * 0.4} -54 ${14 + f * 0.4}`), null, '#fff3a8', 7);
      for (const [x, y] of [
        [-40, -66],
        [-24, -30],
        [-46, -14],
        [-8, -58],
      ])
        star(g, x, y, 7, '#fff');
      fc(g, q, 38, -48, 10, 14);
      grin(g, 44, -32, 8, q);
      cheeks(g, 38, -34, 20, '#ff9fd8');
    });
  },
  /* ---------- the forge ---------- */
  kettlefish(g, q, [a, b, e, d]) {
    const j = Math.abs(S(q.t * TAU)) * 3;
    for (let i = 0; i < 4; i++) seg(g, -26 + i * 17, -12, -30 + i * 20, 0, INK, 12);
    for (let i = 0; i < 4; i++) seg(g, -26 + i * 17, -12, -30 + i * 20, -1, a, 6);
    shape(g, 'M-44-66C-80-72-80-28-42-30', null, INK, 15);
    shape(g, 'M-44-66C-80-72-80-28-42-30', null, e, 7);
    body(g, 'M-50-36C-54-78-30-92 0-92C32-92 54-78 50-36C44-8-44-8-50-36Z', a);
    shape(g, 'M44-58C64-60 66-82 82-86L90-74C82-66 80-40 48-34Z', a, INK, 5);
    rr(g, -36, -98 - j, 72, 12, 6, e, INK, 4.5);
    dot(g, 0, -106 - j, 9, d, INK, 4);
    puffs(g, 92, -86, q.t);
    fc(g, q, 14, -58, 11, 15, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 16, -36, 9, q);
    cheeks(g, 14, -40, 26);
  },
  boilossus(g, q, [a, b, e, d]) {
    const j = S(q.t * PI) * 2;
    for (const x of [-58, 0, 56]) wheel(g, x, -20, 20, d, 8, q.t * PI * 0.25);
    seg(g, -58, -20, 56, -20, INK, 12);
    seg(g, -58, -20, 56, -20, e, 6);
    at(g, 0, j, () => {
      rr(g, 42, -164, 30, 54, 5, d, INK, 5);
      rr(g, 34, -176, 46, 18, 6, e, INK, 5);
      puffs(g, 57, -180, q.t, '#fff', 4);
      body(g, 'M-98-44C-104-120-60-140-6-138C56-140 108-122 104-60C100-28-90-22-98-44Z', a, 6);
      for (const x of [-62, -18]) shape(g, P2(`M${x} -134C${x - 8} -100 ${x - 8} -66 ${x} -34`), null, e, 9);
      rr(g, -96, -98, 26, 34, 6, '#ffb03d', INK, 4.5);
      for (const y of [-90, -80, -70]) seg(g, -96, y, -70, y, INK, 4);
      shape(g, 'M8-34C20-54 80-54 98-38L96-22H16Z', e, INK, 5);
      for (const x of [34, 56, 78]) seg(g, x, -48, x, -24, INK, 4);
      fc(g, q, 48, -94, 14, 21, q.mood === 'ok' ? 'cross' : 0);
      grin(g, 50, -64, 13, q);
      dot(g, -40, -122, 9, '#fff', INK, 4);
      seg(g, -40, -122, -36, -127, '#e8304a', 3);
    });
  },
  matchstickle(g, q, [a, b, e, d]) {
    float(g, q, -20, 4, () => {
      const w = S(q.t * 7) * 6;
      shape(g, P2(`M-70 -26L-94 ${-46 + w}L-88 -24L-96 ${-4 - w}Z`), a, INK, 4);
      rr(g, -74, -40, 104, 28, 9, a, INK, 5);
      for (const [x, h] of [
        [-52, 18],
        [-28, 24],
        [-4, 20],
      ])
        shape(g, P2(`M${x - 6} -40L${x - 2} ${-40 - h}L${x + 8} -40Z`), a, INK, 3.5);
      for (const x of [-58, -36, -16]) seg(g, x, -30, x + 12, -30, d, 3);
      body(g, 'M18-28C16-62 40-74 58-66C84-60 86-4 56 4C36 8 18-2 18-28Z', e);
      flame(g, 48, -62, 0.95, q.t);
      fc(g, q, 54, -34, 10, 13);
      grin(g, 58, -14, 7, q);
      shape(g, 'M-6-14C-10 2-22 6-30 4C-28-6-22-14-16-16Z', b, INK, 3.5);
    });
  },
  blazeback(g, q, [a, b, e, d]) {
    float(g, q, -18, 5, () => {
      const w = S(q.t * 6) * 8;
      for (const [x, y, k] of [
        [-66, -62, 1],
        [-38, -82, 1.25],
        [-6, -92, 1.45],
        [28, -90, 1.2],
      ])
        flame(g, x, y, k, q.t + x, '#ff6a2e', '#ffe45e', -0.2);
      shape(g, P2(`M-84 -36L-136 ${-76 + w}L-120 -34L-138 ${6 - w}L-82 -20Z`), e, INK, 5);
      body(g, 'M-96-30C-84-86-22-98 26-88C74-82 112-60 116-38C112-14 64 4 14 2C-36 2-82-4-96-30Z', a, 6);
      shape(g, 'M112-34C80-26 40-20-10-24C-40-24-70-18-90-20C-70 0-30 4 14 2C64 2 104-12 112-34Z', b);
      for (const x of [-58, -30, -2]) shape(g, P2(`M${x} -78q14 24 2 50`), null, d, 8);
      at(g, 6, -30, () => shape(g, 'M0-6C-22 0-34 16-30 32C-10 30 8 14 14 2Z', e, INK, 4.5), S(q.t * PI) * 0.15);
      fc(g, q, 72, -54, 12, 16, q.mood === 'ok' ? 'cross' : 0);
      grin(g, 88, -28, 11, q);
    });
  },
  embermone(g, q, [a, b, e, d]) {
    for (let i = 0; i < 7; i++) {
      const x = -36 + i * 12,
        k = S(q.t * PI + i * 0.8) * 6,
        h = 92 + (i % 2) * 14 - Math.abs(i - 3) * 5;
      const P = P2(`M${x} -52Q${x * 1.2} ${-h * 0.8} ${x * 1.5 + k} ${-h}`);
      shape(g, P, null, INK, 16);
      shape(g, P, null, e, 8);
      dot(g, x * 1.5 + k, -h, 6, '#ffe45e', INK, 3);
    }
    body(g, 'M-44-2C-52-40-44-62 0-64C44-62 52-40 44-2C24 4-24 4-44-2Z', a);
    shape(g, 'M-40-12L-22-20L-10-8L8-18L24-8L42-16', null, '#ff9f43', 4);
    fc(g, q, 8, -40, 10, 16);
    grin(g, 10, -24, 7, q);
  },
  volcanemone(g, q, [a, b, e, d]) {
    glow(g, 0, -150, 90, e, 0.55);
    for (let i = 0; i < 9; i++) {
      const x = -48 + i * 12,
        k = S(q.t * PI + i * 0.9) * 9,
        h = 182 + (i % 2) * 22 - Math.abs(i - 4) * 9;
      const P = P2(`M${x * 0.8} -110Q${x * 1.1} ${-h * 0.85} ${x * 1.75 + k} ${-h}`);
      shape(g, P, null, INK, 21);
      shape(g, P, null, i % 2 ? e : '#ffb52e', 11);
    }
    body(g, 'M-92-2L-52-118C-30-128 30-128 52-118L92-2C44 8-44 8-92-2Z', a, 6);
    shape(
      g,
      'M-54-118C-30-132 30-132 54-118C48-100 40-108 34-88C28-66 18-72 14-100C6-106-6-106-12-92C-18-60-28-64-32-90C-36-110-46-104-54-118Z',
      '#ffb52e',
      INK,
      4.5,
    );
    shape(g, 'M-60-46L-44-34L-52-16M62-52L50-30L62-14', null, e, 5);
    fc(g, q, 8, -56, 14, 22, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 10, -28, 12, q);
  },
  clockle(g, q, [a, b, e, d]) {
    at(g, -52, -44, () => {
      const c = C(q.t * PI);
      rr(g, -20, -5, 24, 10, 3, e, INK, 4);
      oval(g, -26, -11 * c - 0, 9, 11, e, INK, 4);
      oval(g, -26, 11 * c + 0, 9, 11, e, INK, 4);
    });
    for (const x of [-22, 22]) oval(g, x, -4, 15, 7, d, INK, 4);
    body(g, 'M-50-44C-54-90-24-104 0-104C28-104 56-88 50-44C44-8-42-8-50-44Z', a);
    for (const x of [-32, -16, 16, 32]) shape(g, P2(`M${x * 0.4} -100Q${x * 1.3} -92 ${x * 1.35} -76`), null, d, 4);
    dot(g, 4, -46, 33, b, INK, 4.5);
    for (let i = 0; i < 12; i++) dot(g, 4 + C((i / 12) * TAU) * 26, -46 + S((i / 12) * TAU) * 26, i % 3 ? 1.6 : 3, d);
    fc(g, q, 4, -54, 9, 13);
    seg(g, 4, -40, 4 + C(q.t * PI) * 14, -40 + S(q.t * PI) * 8, INK, 4);
    seg(g, 4, -40, -8, -36, INK, 4);
    dot(g, 4, -40, 4, '#e8442f');
  },
  grandclockle(g, q, [a, b, e, d]) {
    rr(g, -64, -20, 128, 21, 6, d, INK, 5.5);
    body(g, 'M-50-18L-44-128H44L50-18Z', a, 6);
    rr(g, -28, -104, 56, 76, 9, '#3a2430', INK, 5);
    const w = S(q.t * PI) * 0.32;
    at(
      g,
      0,
      -106,
      () => {
        seg(g, 0, 0, 0, 54, e, 5);
        dot(g, 0, 58, 13, e, INK, 4);
      },
      w,
    );
    for (const s of [-1, 1]) {
      const k = S(q.t * PI + s) * 4;
      seg(g, s * 48, -92, s * 84, -64 + k, INK, 19);
      seg(g, s * 48, -92, s * 84, -64 + k, a, 10);
      dot(g, s * 86, -62 + k, 13, e, INK, 4.5);
    }
    shape(g, 'M-72-164C-72-222-36-244 0-248C36-244 72-222 72-164C70-124-70-124-72-164Z', a, INK, 6);
    for (const x of [-40, -20, 20, 40]) shape(g, P2(`M${x * 0.4} -242Q${x * 1.3} -228 ${x * 1.45} -204`), null, d, 5);
    dot(g, 4, -174, 45, b, INK, 5.5);
    for (let i = 0; i < 12; i++) dot(g, 4 + C((i / 12) * TAU) * 37, -174 + S((i / 12) * TAU) * 37, i % 3 ? 2 : 4, d);
    fc(g, q, 4, -186, 12, 17);
    shape(g, 'M-20-160C-8-172 0-164 4-160C8-164 16-172 28-160C16-150 8-152 4-156C0-152-8-150-20-160Z', '#fff', INK, 3.5);
  },
  rustacean(g, q, [a, b, e, d]) {
    legs(g, q, [-40, -26, 28, 42], -26, 26, d, 9);
    for (const s of [-1, 1]) {
      const k = S(q.t * PI + s) * 4;
      seg(g, s * 52, -56, s * 78, -84 + k, INK, 18);
      seg(g, s * 52, -56, s * 78, -84 + k, a, 9);
      claw(g, s * 84, -104 + k, 1.15, a, s * 0.25);
    }
    body(g, 'M-68-46C-72-96-34-112 0-112C36-112 72-96 68-46C52-14-52-14-68-46Z', a, 6);
    for (const s of [-1, 1])
      for (let i = 0; i < 3; i++)
        poly(g, [s * (66 - i * 14), -72 - i * 15, s * (82 - i * 16), -84 - i * 17, s * (56 - i * 14), -88 - i * 9], a, INK, 4);
    for (const [x, y, r] of [
      [-44, -82, 9],
      [36, -94, 7],
      [-24, -34, 8],
      [50, -52, 6],
    ])
      oval(g, x, y, r * 1.3, r, e);
    for (const [x, y] of [
      [-52, -58],
      [54, -74],
      [-8, -100],
    ])
      dot(g, x, y, 5, b, INK, 3);
    fc(g, q, 10, -70, 14, 20);
    grin(g, 12, -44, 10, q);
    at(g, -48, -38, () => {
      rr(g, -11, -8, 22, 18, 4, '#ffd23f', INK, 3.5);
      shape(g, 'M-6-8C-6-22 6-22 6-8', null, INK, 4);
    });
  },
  finix(g, q, [a, b, e, d]) {
    float(g, q, -30, 7, () => {
      const f = S(q.t * PI) * 12;
      glow(g, 0, -50, 130, e, 0.45);
      for (const [r, k] of [
        [-1.9, 1.7],
        [-1.55, 2],
        [-1.2, 1.6],
      ])
        flame(g, -56, -36, k, q.t + r, a, e, r);
      flame(g, -22, -72 - f * 0.4, 2, q.t, d, a, -0.75 - f * 0.01);
      flame(g, 0, -80 - f * 0.4, 1.7, q.t + 1, a, e, -0.35 - f * 0.01);
      body(g, 'M-68-40C-52-78-8-90 24-78C52-70 66-48 60-32C46-4 4 4-24-4C-48-10-60-22-68-40Z', a, 6);
      shape(g, 'M58-30C36-20 6-14-26-16C-10 2 40 2 58-30Z', b);
      for (const [x, y, r] of [
        [24, -80, -0.3],
        [36, -76, 0.15],
      ])
        flame(g, x, y, 0.75, q.t + x, e, '#fff', r);
      fc(g, q, 34, -50, 11, 14, q.mood === 'ok' ? 'cross' : 0);
      shape(g, 'M50-42L80-32L50-24C44-30 44-38 50-42Z', e, INK, 4.5);
      flame(g, -10, -8, 1, q.t + 2, d, a, 2.5);
    });
  },
  /* ---------- the park ---------- */
  sugarfin(g, q, [a, b, e, d]) {
    float(g, q, -14, 5, () => {
      rr(g, -6, -8, 12, 34, 5, '#fff', INK, 4);
      const w = S(q.t * 5) * 6;
      shape(g, P2(`M-50 -42C-70 ${-66 + w} -88 -74 -94 ${-68 + w}C-84 -46 -88 -30 -96 ${-12 - w}C-78 -14 -62 -22 -48 -34Z`), e, INK, 4.5);
      shape(g, 'M-14-76C-18-100-4-114 8-116C6-100 18-88 22-78Z', e, INK, 4.5);
      fluff(g, 0, -44, 42, 26, 11, 14, a, q.t);
      for (const [x, y] of [
        [-26, -52],
        [-8, -30],
        [-34, -32],
      ])
        shape(g, P2(`M${x} ${y}c8 -10 20 -4 16 6c-4 8 -14 4 -12 -2`), null, d, 3.5);
      oval(g, 28, -34, 24, 16, b);
      fc(g, q, 26, -54, 11, 15);
      shape(g, 'M10-32C20-20 40-20 50-32Z', '#7a2f4f', INK, 4);
      for (const x of [18, 30, 42]) poly(g, [x - 5, -32, x + 5, -32, x, -24], '#fff', INK, 2);
    });
  },
  flossodon(g, q, [a, b, e, d]) {
    float(g, q, -18, 5, () => {
      const w = S(q.t * 4) * 9;
      shape(
        g,
        P2(`M-100 -62C-124 ${-100 + w} -154 -116 -166 ${-108 + w}C-150 -76 -154 -44 -166 ${-14 - w}C-140 -18 -116 -30 -96 -48Z`),
        e,
        INK,
        6,
      );
      shape(g, 'M-30-124C-38-168-12-194 12-200C8-170 34-148 44-128Z', e, INK, 6);
      fluff(g, -4, -70, 90, 46, 17, 24, a, q.t, 6);
      for (const [x, y, s] of [
        [-72, -84, 1.3],
        [-30, -98, 1],
        [-48, -46, 1.2],
        [14, -106, 1],
      ])
        at(g, x, y, () => shape(g, 'M0 0c12-14 30-6 24 9c-6 12-21 6-18-3', null, d, 4), 0, s);
      shape(g, 'M10-60C40-76 92-74 108-52C104-14 40-4 14-22C6-34 4-50 10-60Z', '#7a2f4f', INK, 5.5);
      for (let i = 0; i < 6; i++)
        poly(g, [20 + i * 14, -65 - S(i * 0.7) * 5, 33 + i * 14, -66 - S(i * 0.7) * 4, 27 + i * 14, -48], '#fff', INK, 3);
      for (let i = 0; i < 5; i++)
        poly(g, [24 + i * 14, -17 + S(i * 0.7) * 3, 36 + i * 14, -17 + S(i * 0.7) * 3, 30 + i * 14, -33], '#fff', INK, 3);
      fc(g, q, 54, -94, 14, 20, q.mood === 'ok' ? 'cross' : 0);
      at(g, -20, -30, () => shape(g, 'M0-8C-24 4-34 26-28 46C-4 42 14 20 20 2Z', e, INK, 5.5), S(q.t * PI) * 0.12);
    });
  },
  kernelet(g, q, [a, b, e, d]) {
    const j = Math.abs(S(q.t * TAU)) * 7;
    oval(g, 0, 0, 24 - j, 5, '#0002');
    at(g, 0, -j, () => {
      for (const x of [-14, 14]) seg(g, x, -14, x + 2, -1, INK, 8);
      body(g, 'M0-104C36-92 48-50 38-24C28-6-28-6-38-24C-48-50-36-92 0-104Z', a);
      shape(g, 'M-34-28C-24-40 24-40 34-28C26-10-26-10-34-28Z', b);
      shape(g, 'M-20-80C-26-70-28-58-26-48', null, '#fff', 7);
      fluff(g, 4, -104, 10, 6, 5, 9, e, q.t, 4);
      fc(g, q, 10, -58, 11, 15, q.mood === 'ok' ? 'wow' : 0);
      grin(g, 12, -40, 8, q);
      for (const s of [-1, 1]) seg(g, s * 38, -44, s * 54, -56 - j, INK, 7);
    });
  },
  colonelpop(g, q, [a, b, e, d]) {
    const j = S(q.t * PI) * 3;
    for (const x of [-20, 22]) rr(g, x - 13, -18, 28, 19, 6, INK);
    body(g, 'M-50-14L-60-112H60L50-14Z', '#fff', 6);
    g.save();
    g.clip(P2('M-50-14L-60-112H60L50-14Z'));
    for (let i = 0; i < 4; i++) ((g.fillStyle = e), g.fillRect(-52 + i * 30, -120, 14, 120));
    g.restore();
    shape(g, 'M-50-14L-60-112H60L50-14Z', null, INK, 6);
    for (const [x, c] of [
      [-30, '#ffd23f'],
      [-14, '#8fd0ff'],
    ]) {
      poly(g, [x - 6, -92, x + 6, -92, x, -78], c, INK, 2.5);
      dot(g, x, -74, 7, '#ffd23f', INK, 3);
    }
    seg(g, -58, -90, -78, -60 + j, INK, 15);
    seg(g, 58, -90, 82, -130 + j, INK, 15);
    seg(g, -58, -90, -78, -60 + j, b, 7);
    seg(g, 58, -90, 82, -130 + j, b, 7);
    fluff(g, 0, -138 + j, 40, 28, 9, 18, b, q.t, 5);
    for (const [x, y] of [
      [-34, -146],
      [30, -152],
      [-8, -162],
    ])
      dot(g, x, y + j, 7, a);
    shape(
      g,
      P2(`M-44 ${-164 + j}C-40 ${-196 + j} 40 ${-196 + j} 48 ${-164 + j}C20 ${-174 + j} -20 ${-174 + j} -44 ${-164 + j}Z`),
      e,
      INK,
      5,
    );
    shape(g, P2(`M20 ${-170 + j}L70 ${-160 + j}L46 ${-154 + j}Z`), INK);
    star(g, 4, -182 + j, 9, '#ffd23f', INK, 5, 0.5);
    fc(g, q, 10, -142 + j, 11, 16, q.mood === 'ok' ? 'cross' : 0);
    shape(
      g,
      P2(
        `M-20 ${-120 + j}C-10 ${-134 + j} 4 ${-130 + j} 10 ${-126 + j}C16 ${-130 + j} 30 ${-134 + j} 40 ${-120 + j}C28 ${-112 + j} 16 ${-114 + j} 10 ${-119 + j}C4 ${-114 + j} -8 ${-112 + j} -20 ${-120 + j}Z`,
      ),
      a,
      INK,
      4,
    );
  },
  jestrimp(g, q, [a, b, e, d]) {
    const j = S(q.t * 7) * 3;
    for (const x of [-14, 2, 18]) (seg(g, x, -24, x + 3 + j, -4, INK, 8), seg(g, x, -24, x + 3 + j, -5, d, 4));
    shape(g, 'M-52-34L-82-52L-74-34L-86-18L-54-22Z', e, INK, 4);
    body(g, 'M-58-28C-54-62-26-74-4-66C12-96 50-90 52-60C50-34 22-18-10-18C-36-14-58-14-58-28Z', a);
    for (const [x, c] of [
      [-40, e],
      [-22, '#ffd23f'],
    ])
      shape(g, P2(`M${x} -60L${x + 9} -42L${x} -24L${x - 9} -42Z`), c, INK, 2.5);
    for (const [x1, y1, x2, y2, c, k] of [
      [-6, -84, -30, -128, e, -1],
      [16, -92, 22, -142, '#ffd23f', 0],
      [38, -84, 70, -122, a, 1],
    ]) {
      const w = S(q.t * PI + k) * 5;
      shape(
        g,
        P2(
          `M${x1 - 14} ${y1 + 8}Q${(x1 + x2) / 2 - 4} ${y2 - 4} ${x2 + w} ${y2}Q${(x1 + x2) / 2 + 12} ${(y1 + y2) / 2} ${x1 + 14} ${y1 + 8}Z`,
        ),
        c,
        INK,
        4,
      );
      dot(g, x2 + w, y2, 7, '#ffe9a8', INK, 3);
    }
    fc(g, q, 26, -64, 10, 13);
    dot(g, 48, -56, 9, '#ff4f5e', INK, 3.5);
    grin(g, 28, -46, 10, q);
  },
  harlequake(g, q, [a, b, e, d]) {
    const j = S(q.t * PI) * 4;
    legs(g, q, [-30, -16, 24, 38], -22, 22, d, 8);
    body(g, 'M-84-34C-80-74-50-96-18-92C10-90 40-70 48-40C40-14-72-8-84-34Z', a, 6);
    g.save();
    g.clip(P2('M-84-34C-80-74-50-96-18-92C10-90 40-70 48-40C40-14-72-8-84-34Z'));
    for (let x = -90; x < 60; x += 28)
      for (let k = 0; k < 3; k++) {
        const y = -96 + k * 40 + ((x / 28) & 1) * 20;
        poly(g, [x, y, x + 14, y + 20, x, y + 40, x - 14, y + 20], (k + x / 28) & 1 ? e : b, INK, 2.5);
      }
    g.restore();
    shape(g, 'M-84-34C-80-74-50-96-18-92C10-90 40-70 48-40C40-14-72-8-84-34Z', null, INK, 6);
    for (const s of [0, 1]) {
      seg(g, 44, -62 - s * 14, 76 + s * 10, -96 + s * 52 + j * (s ? -1 : 1), INK, 17);
      seg(g, 44, -62 - s * 14, 76 + s * 10, -96 + s * 52 + j * (s ? -1 : 1), a, 8);
      oval(g, 86 + s * 12, -106 + s * 58 + j * (s ? -1 : 1), 23, 17, s ? e : b, INK, 5, s ? 0.4 : -0.6);
    }
    at(g, 0, j * 0.5, () => {
      for (const [x2, y2, c, k] of [
        [-50, -164, e, 0],
        [22, -190, a, 1],
        [86, -150, b, 2],
      ]) {
        const w = S(q.t * PI + k) * 6;
        shape(
          g,
          P2(`M${x2 * 0.35 - 14} -118Q${x2 * 0.55} ${y2 - 6} ${x2 + w} ${y2}Q${x2 * 0.7 + 14} ${(y2 - 118) / 2} ${x2 * 0.35 + 26} -116Z`),
          c,
          INK,
          5,
        );
        dot(g, x2 + w, y2, 9, '#ffe9a8', INK, 4);
      }
      shape(g, 'M-26-104C-26-142 64-142 62-100C58-66-18-66-26-104Z', '#fff8f0', INK, 5.5);
      shape(g, 'M18-134C56-140 66-116 62-98C56-68 30-72 18-76Z', a);
      shape(g, 'M-26-104C-26-142 64-142 62-100C58-66-18-66-26-104Z', null, INK, 5.5);
      fc(g, q, 22, -106, 11, 17, q.mood === 'ok' ? 'cross' : 0);
      shape(g, 'M2-90C12-78 32-78 42-92', null, INK, 5);
      poly(g, [4, -112, 0, -96, 8, -100], '#5fd0f0');
    });
  },
  puffloon(g, q, [a, b, e, d]) {
    float(g, q, -46, 8, () => {
      const w = S(q.t * PI) * 8;
      shape(g, P2(`M0 -4C${10 + w} 12 ${-12 + w} 24 ${4 + w} 44`), null, INK, 4);
      poly(g, [-9, 2, 9, 2, 0, -12], a, INK, 4);
      body(g, 'M0-6C-52-12-60-58-46-82C-32-106 32-106 46-82C60-58 52-12 0-6Z', a);
      for (let i = 0; i < 9; i++) {
        const r = PI + (i / 8) * PI;
        at(g, C(r) * 51, -58 + S(r) * 42, () => poly(g, [-5, 3, 0, -9, 5, 3], b, INK, 3), r + PI / 2);
      }
      shape(g, 'M-30-78C-36-68-38-56-34-46', null, '#fff', 8);
      oval(g, 14, -30, 26, 16, b);
      fc(g, q, 14, -56, 12, 17);
      oval(g, 16, -32, 6, 7, '#7a2f3f', INK, 3.5);
      shape(g, P2(`M-50 -56L-76 ${-68 + w * 0.6}L-74 ${-48 + w * 0.6}Z`), a, INK, 4);
    });
  },
  zeppuffer(g, q, [a, b, e, d]) {
    float(g, q, -44, 6, () => {
      rr(g, -40, -10, 90, 32, 10, e, INK, 5.5);
      for (const x of [-22, 2, 26]) rr(g, x - 8, -2, 16, 13, 4, '#8fe0ff', INK, 3.5);
      for (const x of [-26, 34]) seg(g, x, -30, x, -8, INK, 5);
      shape(g, 'M-94-90L-136-128L-128-84L-140-40L-92-58Z', d, INK, 5.5);
      at(g, -140, -84, () => {
        const c = C(q.t * TAU * 1.0);
        oval(g, 0, 0, 5, 30 * Math.abs(c) + 4, '#fff', INK, 4);
      });
      body(g, 'M-110-74C-104-124-40-142 18-136C80-132 118-106 118-74C116-40 70-20 6-20C-52-18-106-36-110-74Z', a, 6);
      shape(g, 'M-108-66C-50-52 60-50 118-70C112-38 70-20 6-20C-50-18-100-34-108-66Z', b);
      for (const k of [-1, 1]) shape(g, P2(`M-104 ${-74 + k * 8}C-40 ${-78 + k * 38} 50 ${-78 + k * 38} 100 ${-76 + k * 10}`), null, d, 4);
      for (let i = 0; i < 8; i++) {
        const u = -78 + i * 22;
        at(g, u, -124 - 14 * Math.sin(((u + 110) / 228) * PI) + 6, () => poly(g, [-7, 4, 0, -13, 7, 4], b, INK, 3.5), (u / 110) * 0.5);
      }
      fc(g, q, 72, -92, 14, 19);
      grin(g, 82, -58, 12, q);
      cheeks(g, 76, -66, 28);
    });
  },
  crabapple(g, q, [a, b, e, d]) {
    legs(g, q, [-34, -20, 22, 38], -22, 22, '#ff9f6a', 9);
    for (const s of [-1, 1]) {
      const k = S(q.t * PI + s) * 4;
      seg(g, s * 40, -34, s * 72, -48 + k, INK, 16);
      seg(g, s * 40, -34, s * 72, -48 + k, '#ff9f6a', 8);
      claw(g, s * 80, -64 + k, 1, '#ff9f6a', s * 0.3);
    }
    body(g, 'M0-118C-26-134-74-120-72-74C-70-30-34-12 0-16C34-12 70-30 72-74C74-120 26-134 0-118Z', a, 6);
    shape(
      g,
      'M-68-94C-56-126-24-124 0-112C24-124 56-126 68-94C58-84 56-66 46-72C38-80 32-56 22-64C10-78 4-50-8-58C-18-74-26-54-36-64C-46-80-56-72-68-94Z',
      '#e8a03f',
      INK,
      4,
    );
    shape(g, 'M-50-104C-42-110-32-112-24-110', null, '#fff6d0', 7);
    rr(g, -5, -152, 10, 40, 4, '#f5e2b8', INK, 4);
    leaf(g, 5, -124, 0.85, e, 0.9);
    shape(g, 'M18-18C10-46 70-54 72-26C66-8 28-4 18-18Z', '#3a1420', INK, 4.5);
    fc(g, q, 44, -30, 9, 13);
    shape(g, P2(`M-60 -60a13 13 0 0 1 4 -18a13 13 0 0 1 4 24`), '#fff3d5', INK, 3.5);
  },
  carouseahorse(g, q, [a, , e]) {
    const y = S(q.t * PI) * 12;
    seg(g, -8, 0, -8, -212, INK, 13);
    seg(g, -8, 0, -8, -210, '#ffd23f', 7);
    for (let i = 0; i < 9; i++) seg(g, -11, -8 - i * 24, -5, -16 - i * 24, '#fff3a8', 3);
    oval(g, -8, -2, 30, 8, '#ffd23f', INK, 4.5);
    dot(g, -8, -214, 9, '#ffd23f', INK, 4);
    g.save();
    g.translate(0, y - 22);
    shape(g, 'M-44-60C-86-60-92-14-60-10C-36-8-38-38-56-34', null, INK, 24);
    shape(g, 'M-44-60C-86-60-92-14-60-10C-36-8-38-38-56-34', null, a, 14);
    body(
      g,
      'M-52-62C-50-98-10-94 14-104C14-128 22-152 48-156C74-158 80-140 96-130C104-122 98-108 84-110C70-110 62-108 58-98C64-62 40-30 4-28C-26-26-50-36-52-62Z',
      a,
      6,
    );
    for (const [x, yy, r] of [
      [28, -152, -0.5],
      [16, -134, -0.8],
      [10, -114, -1.1],
    ])
      at(g, x, yy, () => shape(g, 'M0 8C-16-2-26-18-22-30C-8-28 6-14 8 0Z', e, INK, 4), r + 0.3);
    shape(g, 'M-34-88C-16-76 6-78 18-92L22-58C4-44-24-44-40-56Z', e, INK, 5);
    for (const [x, yy, c] of [
      [-22, -70, '#ffd23f'],
      [-4, -66, '#7fe0e8'],
      [12, -74, '#ffd23f'],
    ])
      dot(g, x, yy, 5, c, INK, 3);
    shape(g, 'M58-104C66-118 70-132 66-146', null, e, 7);
    star(g, 26, -44, 9, '#ffd23f', INK, 5, 0.5);
    fc(g, q, 62, -132, 10, 0);
    g.restore();
  },
  kaleidoscallop(g, q, [a, b, e, d]) {
    const c = [a, e, '#ffe45e', '#c79aff', '#8fe88f', '#ff9f5a'],
      w = 1 + S(q.t * PI) * 0.03;
    at(
      g,
      0,
      -8,
      () => {
        glow(g, 0, -70, 110, e, 0.35);
        for (const s of [-1, 1]) shape(g, P2(`M${s * 12} -10L${s * 42} 4L${s * 44} -18Z`), a, INK, 5);
        for (let i = 0; i < 7; i++) {
          const r0 = -PI + 0.28 + (i / 7) * (PI - 0.56),
            r1 = -PI + 0.28 + ((i + 1) / 7) * (PI - 0.56),
            m = (r0 + r1) / 2,
            R = 106 + S(q.t * PI + i) * 3;
          g.beginPath();
          g.moveTo(0, -4);
          g.lineTo(C(r0) * R, S(r0) * R);
          g.quadraticCurveTo(C(m) * (R + 26), S(m) * (R + 26), C(r1) * R, S(r1) * R);
          g.closePath();
          g.fillStyle = c[i % 6];
          g.fill();
          g.strokeStyle = INK;
          g.lineWidth = 5.5;
          g.lineJoin = 'round';
          g.stroke();
          poly(
            g,
            [
              C(m) * 78,
              S(m) * 78,
              C(m) * 92 + S(m) * 9,
              S(m) * 92 - C(m) * 9,
              C(m) * 104,
              S(m) * 104,
              C(m) * 92 - S(m) * 9,
              S(m) * 92 + C(m) * 9,
            ],
            c[(i + 3 + Math.floor(q.t * 2)) % 6],
            INK,
            3,
          );
        }
        dot(g, 4, -44, 34, b, INK, 5);
        fc(g, q, 8, -52, 11, 15);
        grin(g, 10, -32, 8, q);
        cheeks(g, 8, -36, 21);
      },
      0,
      w,
    );
  },
  /* ---------- the castle ---------- */
  methusail(g, q, [a, b, e, d]) {
    float(g, q, -30, 7, () => {
      const f = S(q.t * PI) * 8;
      const sail = P2(
        `M-96 -92C${-108} ${-190 + f} -60 ${-262 + f} -8 ${-272 + f}C44 ${-266 + f} 74 -200 70 -104C20 -120 -50 -118 -96 -92Z`,
      );
      shape(g, sail, d, INK, 7);
      g.save();
      g.clip(sail);
      glow(g, -10, -200, 130, '#7f6fe0', 0.7);
      for (let i = 0; i < 6; i++) seg(g, -80 + i * 28, -96, -74 + i * 24 + (i - 3) * 3, -270 + f, '#ffffff22', 5);
      for (const [x, y, r] of [
        [-64, -148, 7],
        [-38, -206, 9],
        [-6, -156, 6],
        [10, -232, 10],
        [34, -178, 8],
        [48, -132, 6],
        [-20, -248, 6],
        [-78, -118, 5],
      ])
        star(g, x, y + f * 0.5, r * (0.85 + S(q.t * PI + x) * 0.2), e, null, 5, 0.42);
      shape(
        g,
        P2(`M-64 ${-148 + f * 0.5}L-38 ${-206 + f * 0.5}L10 ${-232 + f * 0.5}L34 ${-178 + f * 0.5}L48 ${-132 + f * 0.5}`),
        null,
        '#ffe9a866',
        3,
      );
      g.restore();
      shape(
        g,
        P2(`M-112 -60C-142 ${-104 + f} -168 -124 -182 ${-118 + f}C-164 -80 -166 -44 -184 ${4 - f}C-156 -2 -128 -26 -108 -42Z`),
        a,
        INK,
        6,
      );
      body(
        g,
        'M-122-52C-104-104-30-124 36-112C78-104 104-86 116-70L196-84C200-82 200-76 196-74L118-50C96-14 30 2-34-4C-78-8-108-22-122-52Z',
        a,
        7,
      );
      shape(g, 'M112-48C70-30 0-24-50-32C-80-34-104-38-118-46C-104-20-74-8-34-4C30 2 92-14 112-48Z', b);
      shape(g, P2(`M70 -46C66 -18 74 ${8 + f} 60 ${34 + f}C52 ${14 + f} 50 ${22 + f} 40 ${26 + f}C44 0 40 -20 46 -40Z`), '#f5f7ff', INK, 5);
      for (const [x, y] of [
        [-70, -70],
        [-44, -84],
        [-14, -76],
        [-34, -56],
      ])
        star(g, x, y, 6, e, null, 5, 0.42);
      at(g, 4, -30, () => shape(g, 'M0-8C-26 2-40 24-36 46C-10 42 12 22 20 4Z', a, INK, 6), f * 0.02);
      fc(g, q, 82, -78, 13, 17, q.mood === 'ok' ? 'sleep' : 0);
      for (const s of [-1, 1]) shape(g, P2(`M${82 + s * 17 - 12} -98q12 -10 26 ${s * 2}`), null, '#f5f7ff', 7);
    });
  },
  honeycomber(g, q, [a, b, e, d]) {
    const y = S(q.t * PI) * 3,
      f = S(q.t * 40) * 0.2;
    // two small bees who came with the hive
    for (const i of [0, 1]) {
      const u = q.t * (1.3 + i * 0.4) + i * 3,
        x = C(u) * 104,
        v = -128 + S(u * 1.7) * 26;
      for (const w of [-1, 1]) oval(g, x + w * 4, v - 11, 5, 9, '#e8f8ff', INK, 2.5, w * 0.5 + f);
      oval(g, x, v, 12, 9, '#ffc72e', INK, 3.5);
      seg(g, x - 2, v - 8, x - 2, v + 8, INK, 4);
    }
    legs(g, q, [-52, -18, 22, 54], -14, 18, d, 13);
    g.save();
    g.translate(0, y);
    // the hive, in rings
    body(g, 'M-86 -22C-92 -84 -52 -134 -4 -134C46 -134 88 -92 86 -24C70 -8 -70 -6 -86 -22Z', a);
    for (const [y0, w] of [
      [-108, 46],
      [-82, 70],
      [-54, 82],
    ])
      shape(g, P2(`M${-w} ${y0}Q0 ${y0 + 22} ${w} ${y0}`), null, e, 7);
    for (const [x, v] of [
      [-52, -92],
      [-16, -112],
      [-34, -62],
      [-64, -38],
    ]) {
      const P = [];
      for (let i = 0; i < 6; i++) P.push(x + C((i * PI) / 3) * 13, v + S((i * PI) / 3) * 13);
      poly(g, P, e, INK, 3.5);
      oval(g, x - 2, v - 2, 5, 5, '#fff2a8');
    }
    // honey runs down at the front
    shape(
      g,
      P2(
        `M-80 -30C-60 -22 -58 ${2 + S(q.t * 2) * 3} -48 0C-40 -2 -42 -20 -28 -18C-16 -16 -18 4 -8 2C0 0 -2 -20 12 -20C40 -18 70 -22 84 -34C80 -14 60 -10 40 -8L-60 -8Z`,
      ),
      '#ffdf6a',
      INK,
      3.5,
    );
    for (const [x, v, r] of [
      [24, -128, 13],
      [48, -114, 11],
    ]) {
      poly(g, [x - r, v + 6, x - r * 0.5, v - r, x + r * 0.5, v - r, x + r, v + 6], d, INK, 3.5);
      oval(g, x, v - r, r * 0.5, 3.5, INK);
    }
    oval(g, 46, -56, 33, 27, b, INK, 4);
    fc(g, q, 47, -62, 10, 13);
    grin(g, 50, -43, 9, q);
    cheeks(g, 48, -47, 24);
    g.restore();
  },
  bullionaire(g, q, [a, b, e, d]) {
    const y = S(q.t * PI) * 4,
      turn = S(q.t * 0.7) * 0.12;
    // it stands on what it has saved
    for (const [x, v] of [
      [-42, -22],
      [4, -22],
      [-19, -44],
    ])
      poly(g, [x, v + 22, x + 7, v, x + 37, v, x + 44, v + 22], a, INK, 4.5);
    for (const [x, v] of [
      [-42, -22],
      [4, -22],
      [-19, -44],
    ])
      seg(g, x + 13, v + 7, x + 30, v + 7, b, 4);
    at(
      g,
      0,
      -112 + y,
      () => {
        for (let i = 0; i < 8; i++)
          at(
            g,
            0,
            0,
            () => {
              oval(g, 0, -56, 19, 22, i % 2 ? e : a, INK, 4.5);
              if (!(i % 2)) star(g, 0, -60, 7, b, null, 5, 0.5);
            },
            (i / 8) * TAU + turn,
          );
        dot(g, 0, 0, 48, a, INK, 5);
        dot(g, 0, 0, 39, null, d, 3.5);
        fc(g, q, 6, -7, 10, 15);
        // a monocle, on a chain
        dot(g, 21, -7, 16, null, d, 5);
        shape(g, P2(`M34 2Q${44 + S(q.t * 3) * 4} 24 30 40`), null, d, 3);
        shape(g, 'M6 12C-2 4 -16 6 -24 14C-16 20 -2 20 6 14C14 20 28 20 36 14C28 6 14 4 6 12Z', d, INK, 3.5);
        grin(g, 6, 22, 6, q);
        cheeks(g, 6, 8, 30, '#ffb0b0');
        at(
          g,
          -6,
          -44,
          () => {
            rr(g, -21, -34, 42, 34, 4, '#3a2f4a', INK, 4.5);
            rr(g, -21, -12, 42, 8, 1, e);
            oval(g, 0, 0, 33, 6.5, '#3a2f4a', INK, 4.5);
          },
          -0.16,
        );
      },
      0,
    );
  },
  nautilost(g, q, [a, b, e, d]) {
    float(g, q, -14, 7, () => {
      // arms: some of them hold the map, the wrong way up
      for (let i = 0; i < 5; i++) {
        const w = S(q.t * 3 + i) * 6;
        shape(g, P2(`M44 ${-46 + i * 7}Q${74 + w} ${-40 + i * 10} ${84 - i * 7} ${-26 + i * 9 + w}`), null, INK, 12);
        shape(g, P2(`M44 ${-46 + i * 7}Q${74 + w} ${-40 + i * 10} ${84 - i * 7} ${-26 + i * 9 + w}`), null, e, 6);
      }
      // the shell: a big round spiral
      body(g, 'M58 -26C48 6 -8 16 -44 -8C-86 -36 -84 -104 -34 -126C18 -146 66 -112 64 -72Z', a);
      g.save();
      g.clip(P2('M58 -26C48 6 -8 16 -44 -8C-86 -36 -84 -104 -34 -126C18 -146 66 -112 64 -72Z'));
      for (let i = 0; i < 7; i++) {
        const r = 2.5 + i * 0.52;
        shape(
          g,
          P2(`M-6 -66Q${-6 + C(r) * 44 - S(r) * 14} ${-66 + S(r) * 44 + C(r) * 14} ${-6 + C(r) * 92} ${-66 + S(r) * 92}`),
          null,
          b,
          13,
        );
      }
      g.restore();
      body(g, 'M58 -26C48 6 -8 16 -44 -8C-86 -36 -84 -104 -34 -126C18 -146 66 -112 64 -72Z', null);
      shape(g, 'M64 -72C52 -84 20 -92 2 -78C-14 -64 -4 -42 12 -46C24 -50 22 -66 10 -64', null, INK, 5);
      // the hood, and the face under it
      body(g, 'M30 -96C62 -98 84 -76 76 -48C66 -26 36 -24 26 -42C18 -60 18 -88 30 -96Z', b);
      oval(g, 52, -58, 25, 23, e, INK, 4);
      fc(g, q, 54, -63, 9, 11);
      grin(g, 57, -47, 6, q);
      at(
        g,
        98,
        -22 + S(q.t * 2) * 3,
        () => {
          poly(g, [-26, -17, -9, -21, 8, -16, 26, -20, 26, 16, 8, 20, -9, 15, -26, 19], '#fff3d0', INK, 4);
          shape(g, 'M-18 8C-14 -4 -4 2 -6 10ZM6 6C2 -6 18 -10 19 0C18 8 10 12 6 6Z', '#8fc46a');
          shape(g, 'M-16 -8L-8 -4L0 -9', null, d, 3);
          seg(g, 1, -13, 9, -5, '#e8364f', 3.5);
          seg(g, 9, -13, 1, -5, '#e8364f', 3.5);
        },
        0.14 + S(q.t * 1.4) * 0.06,
      );
    });
  },
};
// Measured: how much room each of them needs, how tall it is, and where its middle is.
export const BOX2 = {
  snobble: 169,
  walrumble: 242,
  penguppy: 181,
  emperorca: 277,
  squidsicle: 162,
  krakone: 251,
  yakelp: 235,
  auroray: 252,
  kettlefish: 198,
  boilossus: 225,
  matchstickle: 194,
  blazeback: 279,
  embermone: 145,
  volcanemone: 223,
  clockle: 155,
  grandclockle: 272,
  rustacean: 253,
  finix: 255,
  sugarfin: 173,
  flossodon: 307,
  kernelet: 143,
  colonelpop: 212,
  jestrimp: 185,
  harlequake: 228,
  puffloon: 177,
  zeppuffer: 289,
  crabapple: 236,
  carouseahorse: 245,
  kaleidoscallop: 250,
  methusail: 417,
  honeycomber: 245,
  bullionaire: 207,
  nautilost: 215,
};
export const HIGH2 = {
  snobble: 97,
  walrumble: 159,
  penguppy: 126,
  emperorca: 212,
  squidsicle: 147,
  krakone: 231,
  yakelp: 172,
  auroray: 170,
  kettlefish: 120,
  boilossus: 203,
  matchstickle: 132,
  blazeback: 184,
  embermone: 114,
  volcanemone: 205,
  clockle: 106,
  grandclockle: 251,
  rustacean: 145,
  finix: 193,
  sugarfin: 135,
  flossodon: 224,
  kernelet: 129,
  colonelpop: 194,
  jestrimp: 150,
  harlequake: 202,
  puffloon: 161,
  zeppuffer: 194,
  crabapple: 154,
  carouseahorse: 225,
  kaleidoscallop: 129,
  methusail: 314,
  honeycomber: 165,
  bullionaire: 197,
  nautilost: 150,
};
export const MID2 = {
  snobble: -13,
  walrumble: -18,
  penguppy: -15,
  emperorca: -9,
  squidsicle: 0,
  krakone: 0,
  yakelp: -5,
  auroray: -36,
  kettlefish: 13,
  boilossus: 3,
  matchstickle: -9,
  blazeback: -11,
  embermone: 1,
  volcanemone: 1,
  clockle: -18,
  grandclockle: 0,
  rustacean: 1,
  finix: -36,
  sugarfin: -19,
  flossodon: -27,
  kernelet: 0,
  colonelpop: 2,
  jestrimp: -3,
  harlequake: 18,
  puffloon: -9,
  zeppuffer: -13,
  crabapple: 1,
  carouseahorse: 5,
  kaleidoscallop: -1,
  methusail: 7,
  honeycomber: 0,
  bullionaire: 0,
  nautilost: 27,
};
