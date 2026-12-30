// What the pals look like that have something to do with the ship. The same rules as in pals.js: they stand on 0, 0 and look to the right.
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star } from '../two/look.js';
import { fc, grin, cheeks, legs, leaf, body, fin, spark, snake } from './pals.js';
const S = Math.sin,
  C = Math.cos,
  P2 = (s) => new Path2D(s),
  GOLD = '#ffd23f',
  float = (g, q, y, n, f) => {
    g.save();
    g.translate(0, y + S(q.t * PI) * n);
    f();
    g.restore();
  };
// A thick line with an edge: arms, tails, whiskers.
const arm = (g, d, c, w, edge = 9) => {
  const p = P2(d);
  shape(g, p, null, INK, w + edge);
  shape(g, p, null, c, w);
};
const flameOf = (g, x, y, t, k, a = '#ff9a3f', b = '#fff0a0') =>
  at(
    g,
    x,
    y,
    () => {
      const w = S(t * 9 + x) * 3;
      shape(g, P2(`M0 ${-22 + w}C11 -10 10 0 0 0C-10 0 -11 -10 0 ${-22 + w}Z`), a, INK, 3);
      shape(g, P2(`M0 ${-13 + w * 0.5}C5 -6 5 -1 0 -1C-5 -1 -5 -6 0 ${-13 + w * 0.5}Z`), b);
    },
    0,
    k,
  );
export const COLORS3 = {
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
  navigautilus: [
    ['#fff0dc', '#ff8f55', '#6fbfe6', '#2f4f8f'],
    ['#ece4ff', '#8f6ae0', '#ffcf6f', '#7a2f5a'],
  ],
  ohmnipotent: [
    ['#ffb81f', '#fff0b8', '#fff6dc', '#c97a00'],
    ['#ff6fa8', '#ffe0ee', '#d9ecff', '#b8306a'],
  ],
  armadoom: [
    ['#6fc9bd', '#dcfff8', '#5a4a6a', '#2f7f78'],
    ['#ff9a70', '#ffeadd', '#6a2f3f', '#b84f2f'],
  ],
  jadragoon: [
    ['#3fb588', '#d8f8e2', '#ff8f2e', '#1f7058'],
    ['#e06a8a', '#ffd6df', '#4cc0ac', '#96304f'],
  ],
  magnumoctopus: [
    ['#3a2f6a', '#c9b8f0', '#e8364f', '#1f1747'],
    ['#8f2f4a', '#f0aabb', '#2f9fb8', '#5f1a30'],
  ],
  chandeluxe: [
    ['#ff94cf', '#ffe8f6', '#ffd23f', '#c9569c'],
    ['#7fe3a5', '#e6fff0', '#8fb4ff', '#38a868'],
  ],
  anglermost: [
    ['#33497f', '#aac0e2', '#ffe45e', '#1a2b4c'],
    ['#84386c', '#e4accf', '#7ffab4', '#501a3f'],
  ],
  woolrus: [
    ['#fff1dc', '#e8d5c8', '#a88a7a', '#e8364f'],
    ['#dfe6ff', '#d5dff5', '#7a8fc0', '#ff9330'],
  ],
  bouillabossus: [
    ['#c9683a', '#ffd9b0', '#ffb52e', '#74301a'],
    ['#4c8fb0', '#d0ecf8', '#ff8f6a', '#1f4a66'],
  ],
  leviathumb: [
    ['#4fc0c9', '#eafcf4', '#ff9f6a', '#1f7a8a'],
    ['#b88ae8', '#f8efff', '#8fe88f', '#6a3fa0'],
  ],
  leviateen: [
    ['#3aa8bf', '#e0f8f4', '#ff8f5a', '#1a6478'],
    ['#a574de', '#f4e8ff', '#7fe08a', '#583090'],
  ],
  leviatitan: [
    ['#2a8aa8', '#d4f4f0', '#ff7f4a', '#134e66'],
    ['#8f58cc', '#f0e0ff', '#6fd880', '#44207a'],
  ],
  swashduckling: [
    ['#ffd94a', '#fff6c8', '#ff9330', '#e8364f'],
    ['#fff6ee', '#ffffff', '#ff8f6a', '#4c8fe8'],
  ],
  quackbeard: [
    ['#f4ecdc', '#ffffff', '#ff9330', '#2f2745'],
    ['#ffd94a', '#fff6c8', '#ff8f6a', '#8f2f4a'],
  ],
  commodrake: [
    ['#2f8f5f', '#f4ecdc', '#ffb52e', '#26407a'],
    ['#6a4fc0', '#fff0f4', '#ff9f5a', '#a02f4a'],
  ],
};
export const D3 = {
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
      turn = S(q.t * 0.7) * 0.12,
      bars = [
        [-42, -22],
        [4, -22],
        [-19, -44],
      ];
    // it stands on what it has saved
    for (const [x, v] of bars) poly(g, [x, v + 22, x + 7, v, x + 37, v, x + 44, v + 22], a, INK, 4.5);
    for (const [x, v] of bars) seg(g, x + 13, v + 7, x + 30, v + 7, b, 4);
    at(g, 0, -112 + y, () => {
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
    });
  },
  nautilost(g, q, [a, b, e, d]) {
    float(g, q, -14, 7, () => {
      // arms: some of them hold the map, the wrong way up
      for (let i = 0; i < 5; i++) {
        const w = S(q.t * 3 + i) * 6;
        arm(g, `M44 ${-46 + i * 7}Q${74 + w} ${-40 + i * 10} ${84 - i * 7} ${-26 + i * 9 + w}`, e, 6, 6);
      }
      nautilus(g, a, b);
      hood(g, q, b, e);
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
  navigautilus(g, q, [a, b, e, d]) {
    float(g, q, -18, 7, () => {
      for (let i = 0; i < 6; i++) {
        const w = S(q.t * 2.6 + i) * 6;
        arm(g, `M40 ${-44 + i * 6}Q${72 + w} ${-34 + i * 9} ${82 - i * 9} ${-14 + i * 8 + w}`, e, 8, 7);
      }
      at(g, -8, -4, () => nautilus(g, a, b), 0, 1.16);
      // a compass rose on the shell. It always points the right way
      at(
        g,
        -34,
        -84,
        () => {
          dot(g, 0, 0, 34, '#fff8e6', INK, 4.5);
          star(g, 0, 0, 27, d, INK, 4, 0.3);
          poly(g, [-6, 0, 0, -29, 6, 0], '#e8364f', INK, 2.5);
          dot(g, 0, 0, 4.5, GOLD, INK, 2.5);
        },
        S(q.t * 1.3) * 0.18,
      );
      hood(g, q, b, e, 1.1);
      // a cap, and a telescope
      at(
        g,
        52,
        -98,
        () => {
          shape(g, 'M-34 4C-38 -28 34 -34 36 -2C20 8 -18 10 -34 4Z', '#fff', INK, 4.5);
          shape(g, 'M-32 6C-14 -2 18 -4 36 0L46 12C24 6 -10 8 -30 14Z', d, INK, 4.5);
          star(g, 6, -12, 7, GOLD, INK, 5, 0.5);
        },
        0.06,
      );
      at(
        g,
        98,
        -44 + S(q.t * 2) * 3,
        () => {
          rr(g, -24, -10, 30, 20, 3, GOLD, INK, 4);
          rr(g, 4, -14, 30, 28, 4, '#c9853a', INK, 4);
          rr(g, 30, -17, 8, 34, 3, GOLD, INK, 4);
        },
        -0.4,
      );
    });
  },
  ohmnipotent(g, q, [a, b, e, d]) {
    const y = -34 + S(q.t * 2) * 7;
    glow(g, 0, y - 104, 210, a, 0.55);
    g.save();
    g.translate(0, y);
    // a cloud to sit on, and what comes out of it
    for (let i = 0; i < 5; i++) {
      const x = -64 + i * 32,
        w = S(q.t * 7 + i * 2) * 8;
      arm(g, `M${x} -18l${-7 + w} 16l13 3l${-7 - w} 24`, '#fff6b0', 5, 6);
    }
    for (const [w, c] of [
      [5, INK],
      [0, '#6a6f9a'],
    ])
      for (const [x, v, r] of [
        [-74, -26, 22],
        [-42, -36, 28],
        [0, -32, 32],
        [42, -36, 28],
        [74, -26, 22],
      ])
        dot(g, x, v, r + w, c);
    // coils that hum, left and right
    for (const k of [-1, 1]) {
      const u = S(q.t * 3 + k) * 7;
      arm(g, `M${k * 66} -112q${k * 38} ${-20 + u} ${k * 58} ${-52 + u}`, a, 13);
      at(g, k * 128, -176 + u, () => {
        for (const n of [0, 1, 2]) oval(g, 0, 12 - n * 11, 15 - n * 2.5, 6, d, INK, 3.5);
        dot(g, 0, -26, 13, e, INK, 4);
        spark(g, k * 22, -34, 0.7 + S(q.t * 13 + k) * 0.2, '#fff', k * 0.5);
      });
    }
    body(g, 'M-84 -74C-92 -168 -46 -198 0 -198C46 -198 92 -168 84 -74C72 -26 -72 -26 -84 -74Z', a, 6);
    shape(g, 'M-84 -66L-58 -88L-30 -64L0 -88L30 -64L58 -88L84 -66C76 -22 -76 -22 -84 -66Z', e, INK, 5.5);
    // what the Greeks called elektron, and what is in it
    shape(g, 'M0 -68C24 -66 26 -40 8 -30C-14 -26 -28 -46 -18 -60C-14 -66 -8 -68 0 -68Z', '#ff9f1f', INK, 4.5);
    oval(g, 1, -48, 6, 4, '#5a2f10', null, 0, 0.5);
    for (const k of [-1, 1]) oval(g, 1 + k * 5, -53, 4, 2.4, '#ffe0a8', null, 0, k * 0.7);
    // a crown of lightning
    at(g, 0, -194, () => {
      poly(g, [-50, 14, -60, -26, -34, -8, -22, -46, -2, -12, 20, -50, 32, -8, 60, -28, 50, 14], b, INK, 5);
      for (const x of [-28, 0, 28]) dot(g, x, 4, 5, a, INK, 3);
    });
    fc(g, q, 6, -142, 15, 24, q.mood === 'ok' ? 'cross' : 0);
    grin(g, 8, -112, 13, q);
    g.restore();
  },
  armadoom(g, q, [a, b, e, d]) {
    const y = S(q.t * 1.5) * 6 - 22,
      boat = (x, v, k, t) =>
        at(
          g,
          x,
          v + S(q.t * 1.7 + t) * 7,
          () => {
            shape(g, P2(`M-40 14Q-20 ${28 + S(q.t * 3 + t) * 5} 0 18Q20 ${30 + S(q.t * 3 + t) * 5} 42 12L44 -6H-42Z`), a);
            body(g, 'M-52 -20H54C50 4 34 12 14 12H-22C-38 12 -48 0 -52 -20Z', e, 5);
            seg(g, 0, -20, 0, -88, INK, 9);
            shape(g, P2(`M4 -84C${38 + S(q.t * 2 + t) * 5} -76 ${38 + S(q.t * 2 + t) * 5} -40 4 -32Z`), b, INK, 4.5);
            shape(g, 'M0 -90L-24 -82L0 -74Z', d, INK, 3.5);
            fc(g, q, 20, -60, 5.5, 7, 0, 1, 0);
          },
          S(q.t * 1.2 + t) * 0.07,
          k,
        );
    glow(g, 0, y - 90, 210, a, 0.55);
    boat(-112, -76, 0.8, 1);
    boat(122, -104, 0.66, 3);
    at(
      g,
      0,
      y,
      () => {
        shape(g, P2(`M-96 22C-66 ${46 + S(q.t * 3) * 7} -40 18 -8 38C28 ${56 + S(q.t * 3 + 1) * 7} 62 20 100 28L110 -20H-106Z`), a);
        body(g, 'M-122 -44L-112 -82H-78L-72 -50H124C114 -4 80 14 36 14H-54C-94 14 -116 -10 -122 -44Z', e, 6);
        shape(g, 'M-116 -28H116', null, a, 7);
        shape(g, 'M120 -50L168 -82L114 -32Z', e, INK, 5);
        for (const x of [-56, 8, 72]) (seg(g, x, -50, x, -190, INK, 13), seg(g, x, -50, x, -188, '#8f7f9a', 6));
        const w = S(q.t * 2) * 7;
        for (const [x, t0, k] of [
          [-56, -176, 0.82],
          [72, -168, 0.7],
        ])
          shape(g, P2(`M${x} ${t0}C${x + 54 * k + w} ${t0 + 10} ${x + 54 * k + w} ${t0 + 88} ${x} ${t0 + 100}Z`), b, INK, 5);
        shape(
          g,
          P2(`M-34 -196C${-20 + w * 0.4} -150 ${-20 + w * 0.4} -110 -30 -72H54C${66 + w} -110 ${66 + w} -154 52 -196Z`),
          b,
          INK,
          5.5,
        );
        for (const x of [-56, 8, 72])
          shape(
            g,
            P2(`M${x} -${x === 8 ? 226 : 196}L${x - 36 + w * 0.6} -${x === 8 ? 214 : 186}L${x} -${x === 8 ? 202 : 176}Z`),
            d,
            INK,
            4,
          );
        fc(g, q, 14, -146, 14, 21, q.mood === 'ok' ? 'cross' : 0, 1, 0);
        // a mouth full of cannons
        shape(g, 'M-14 -112C2 -122 30 -122 44 -112C38 -90 -8 -90 -14 -112Z', '#2a1238', INK, 4.5);
        for (const x of [-2, 12, 26]) poly(g, [x, -117, x + 9, -118, x + 5, -106], '#fff', INK, 2);
        for (let i = 0; i < 6; i++) dot(g, -84 + i * 34, -14, 8.5, '#ffe45e', INK, 3.5);
        shape(g, 'M-100 -82C-108 -106 -92 -114 -88 -132', null, a, 8);
      },
      S(q.t * 1.3) * 0.04,
    );
  },
  jadragoon(g, q, [a, b, e, d]) {
    const w = S(q.t * 1.8) * 8;
    float(g, q, -16, 6, () => {
      const N = [
        [-150, -92 + w],
        [-164, -40 - w * 0.5],
        [-118, -14],
        [-66, -30],
        [-58, -78 - w * 0.4],
        [-14, -104],
        [28, -66],
        [52, -30],
        [92, -62],
        [82, -132],
        [66, -168],
      ];
      // a mane of leaves along the back
      for (let i = 1; i < N.length; i++) {
        const [x0, y0] = N[i - 1],
          [x1, y1] = N[i],
          r = Math.atan2(y1 - y0, x1 - x0);
        for (const u of [0.25, 0.75])
          leaf(g, x0 + (x1 - x0) * u + S(r) * 20, y0 + (y1 - y0) * u - C(r) * 20, 0.62, e, r - 0.5 + S(q.t * 4 + i) * 0.1);
      }
      snake(g, q, N, 40, a, 6);
      snake(
        g,
        q,
        N.slice(1).map(([x, y]) => [x + 5, y + 8]),
        13,
        b,
        0,
      );
      for (let i = 0; i < N.length - 2; i++) dot(g, (N[i][0] + N[i + 1][0]) / 2 - 3, (N[i][1] + N[i + 1][1]) / 2 - 7, 4.5, d);
      for (const [x, v] of [
        [-88, -6],
        [44, -6],
      ]) {
        arm(g, `M${x - 6} ${v - 14}L${x} ${v + 10}`, a, 13);
        for (const k of [-8, 2, 12]) poly(g, [x + k - 4, v + 12, x + k + 4, v + 12, x + k + 3, v + 24], '#fff6dc', INK, 2.5);
      }
      star(g, -152, -104 + w, 24, e, INK, 5, 0.45);
      at(
        g,
        84,
        -186,
        () => {
          // antlers, whiskers and a beard
          for (const k of [0, 1])
            arm(
              g,
              `M${-20 + k * 22} -34C${-34 + k * 20} -60 ${-20 + k * 24} -74 ${-32 + k * 26} -94M${-28 + k * 22} -62l${-18 + k * 4} -10`,
              '#ffe2a0',
              7,
              6,
            );
          for (const [x, y, r] of [
            [-42, -10, -2.4],
            [-44, 14, -2.9],
            [-30, 34, 2.7],
          ])
            leaf(g, x, y, 0.95, e, r);
          body(g, 'M-42 4C-46 -40 -4 -50 30 -40C44 -52 70 -42 78 -22C90 -6 80 16 58 18C36 34 -34 40 -42 4Z', a, 6);
          shape(g, 'M8 10C28 18 56 16 80 2C76 24 40 34 8 24Z', b, INK, 4);
          for (const x of [26, 48, 66]) poly(g, [x, 12, x + 10, 10, x + 6, 22], '#fff', INK, 2);
          shape(g, 'M20 30C16 46 26 52 20 66C36 58 40 46 36 30Z', e, INK, 4);
          for (const k of [0, 1])
            arm(g, `M${62 + k * 10} ${-10 + k * 6}Q${100 + k * 8} ${-26 + w + k * 24} ${128} ${-8 - w + k * 34}`, e, 3.5, 5);
          for (const x of [64, 76]) dot(g, x, -18, 3, INK);
          fc(g, q, 14, -18, 13, 17, q.mood === 'ok' ? 'cross' : 0);
        },
        S(q.t * 1.8) * 0.05,
      );
      // the thing that every dragon needs to look after
      const x = 158,
        v = -96 + S(q.t * 2.4) * 8;
      glow(g, x, v, 60, '#a8ffd8', 0.8);
      dot(g, x, v, 21, '#5fd8a8', INK, 4.5);
      dot(g, x - 6, v - 7, 6, '#e8fff4');
    });
  },
  magnumoctopus(g, q, [a, b, e, d]) {
    // eight arms, and every one of them has something to say
    for (let i = 0; i < 8; i++) {
      const u = i - 3.5,
        w = S(q.t * 2.6 + i * 1.3) * 9,
        up = i === 0 || i === 7 || i === 6 || i === 1,
        X = u * 40 + w,
        Y = i === 0 || i === 7 ? -128 + w : up ? -66 + w : -10;
      arm(g, `M${u * 18} -52Q${u * 46} ${up ? -10 : -26} ${X} ${Y}`, a, 15);
      if (up)
        at(
          g,
          X,
          Y,
          () => {
            shape(g, 'M0 10C-4 -8 2 -34 20 -46C24 -26 16 0 4 12Z', i % 2 ? '#fff' : '#ffe9b8', INK, 3.5);
            seg(g, 2, 12, 12, -26, INK, 2.5);
          },
          i < 4 ? -0.7 : 0.2,
        );
      else dot(g, X, Y, 6, GOLD, INK, 3);
    }
    body(g, 'M-76 -64C-96 -168 -46 -196 4 -196C54 -196 98 -166 78 -64C64 -30 -62 -30 -76 -64Z', a, 6);
    // painted like a lacquer box: gold waves, gold leaves
    g.save();
    g.clip(P2('M-76 -64C-96 -168 -46 -196 4 -196C54 -196 98 -166 78 -64C64 -30 -62 -30 -76 -64Z'));
    for (let i = 0; i < 7; i++)
      for (const r of [22, 14, 6]) {
        g.beginPath();
        g.arc(-78 + i * 27, -44, r, PI, TAU);
        g.strokeStyle = GOLD;
        g.lineWidth = 3;
        g.stroke();
      }
    for (const [x, y, r] of [
      [-48, -132, 0.3],
      [-30, -164, -0.4],
      [58, -146, 0.9],
    ])
      at(g, x, y, () => shape(g, 'M0 -13C9 -5 9 6 0 13C-9 6 -9 -5 0 -13Z', GOLD), r);
    for (const [x, y] of [
      [-60, -108],
      [-8, -178],
      [40, -174],
    ])
      dot(g, x, y, 3.5, GOLD);
    g.restore();
    body(g, 'M-76 -64C-96 -168 -46 -196 4 -196C54 -196 98 -166 78 -64C64 -30 -62 -30 -76 -64Z', null, 6);
    fc(g, q, 14, -118, 17, 24);
    dot(g, 38, -118, 25, null, GOLD, 5);
    shape(g, P2(`M58 -104Q${74 + S(q.t * 3) * 4} -84 60 -66`), null, GOLD, 3);
    grin(g, 16, -82, 13, q);
    // a beret, tilted, because of the art
    at(
      g,
      -18,
      -190,
      () => {
        shape(g, 'M-58 6C-66 -30 40 -46 60 -10C62 12 -40 22 -58 6Z', e, INK, 5.5);
        seg(g, 0, -28, 4, -42, INK, 7);
      },
      -0.18,
    );
    // the great book
    at(
      g,
      -8,
      -26,
      () => {
        rr(g, -36, -24, 72, 48, 4, '#1c1626', INK, 5);
        rr(g, -29, -18, 58, 36, 2, null, GOLD, 3);
        star(g, 0, 0, 11, GOLD, null, 5, 0.5);
      },
      S(q.t * PI) * 0.04 - 0.05,
    );
  },
  chandeluxe(g, q, [a, b, e, d]) {
    const y = S(q.t * 1.8) * 7 - 40,
      RAIN = ['#ff6f8f', '#ffb04a', '#ffe45e', '#7fe08a', '#6fc8ff', '#b08aff'];
    glow(g, 0, y - 104, 220, e, 0.6);
    for (let i = 0; i < 9; i++) {
      const x = -84 + i * 21,
        w = S(q.t * 2.6 + i) * 11,
        n = i % 2 ? 58 : 40;
      arm(g, `M${x} ${y - 50}q${w} ${n * 0.5} ${x * 0.12} ${n}`, d, 4, 5);
      at(g, x * 1.12, y - 44 + n, () => shape(g, 'M0 -12L9 0L0 15L-9 0Z', RAIN[i % 6], INK, 3.5), w * 0.02);
    }
    // the lower ring, with candles, and the upper one, with more candles
    const candle = (x, v, k) => {
      rr(g, x - 7 * k, v - 24 * k, 14 * k, 26 * k, 3, '#fff8e4', INK, 3.5);
      flameOf(g, x, v - 24 * k, q.t, k, e, '#fff');
    };
    for (const x of [-98, 98]) candle(x, y - 78, 1);
    shape(
      g,
      P2(
        `M-112 ${y - 58}C-116 ${y - 132} 116 ${y - 132} 112 ${y - 58}C96 ${y - 38} 78 ${y - 62} 62 ${y - 50}C44 ${y - 38} 32 ${y - 62} 14 ${y - 50}C-2 ${y - 38} -14 ${y - 62} -32 ${y - 50}C-50 ${y - 38} -62 ${y - 62} -78 ${y - 50}C-92 ${y - 40} -102 ${y - 42} -112 ${y - 58}Z`,
      ),
      a,
      INK,
      6,
    );
    for (const [x, h] of [
      [-58, -4],
      [58, -4],
      [-34, -12],
      [34, -12],
    ])
      candle(x, y - 112 + h, 0.95);
    shape(
      g,
      P2(
        `M-60 ${y - 112}C-62 ${y - 188} 62 ${y - 188} 60 ${y - 112}C44 ${y - 98} 24 ${y - 116} 0 ${y - 102}C-24 ${y - 116} -44 ${y - 98} -60 ${y - 112}Z`,
      ),
      b,
      INK,
      5.5,
    );
    for (const x of [-26, 26]) candle(x, y - 156, 0.9);
    candle(0, y - 164, 1.15);
    // the opal: every color, depending on how you hold it
    at(
      g,
      0,
      y - 132,
      () => {
        oval(g, 0, 0, 23, 17, '#f4f0ff', INK, 4.5);
        for (let i = 0; i < 6; i++) oval(g, C(q.t * 0.8 + i) * 12, S(q.t * 1.1 + i * 1.7) * 8, 5.5, 4, `${RAIN[i]}d0`);
        dot(g, -8, -7, 3.5, '#fff');
      },
      0,
    );
    for (let i = 0; i < 5; i++) dot(g, -80 + i * 40, y - 66 + Math.abs(i - 2) * 3, 5.5, RAIN[(i * 2) % 6], INK, 3);
    fc(g, q, 8, y - 92, 13, 21);
    grin(g, 10, y - 74, 9, q);
    cheeks(g, 8, y - 78, 36, '#ff6fae');
  },
  anglermost(g, q, [a, b, e, d]) {
    const y = -24 + S(q.t * 1.6) * 6,
      lx = 132 + S(q.t * 1.8) * 9;
    glow(g, lx, y - 214, 150, '#c9d4ff', 0.95);
    arm(g, `M-6 ${y - 176}Q46 ${y - 282} ${lx} ${y - 238}`, a, 7);
    for (const u of [0.35, 0.6]) dot(g, -6 + (lx + 6) * u, y - 176 - S(u * PI) * 56, 6, e, INK, 3);
    // the dark light
    dot(g, lx, y - 212, 25, '#4b4570', INK, 5);
    dot(g, lx - 8, y - 221, 7, '#e8ecff');
    shape(g, P2(`M${lx - 12} ${y - 200}Q${lx + 4} ${y - 192} ${lx + 15} ${y - 204}`), null, '#8a7fc0', 4);
    for (let i = 0; i < 4; i++) {
      const r = q.t * 1.2 + (i * TAU) / 4;
      star(g, lx + C(r) * 44, y - 212 + S(r) * 34, 7, '#fff', null, 4, 0.3);
    }
    shape(g, P2(`M-112 ${y - 80}L-178 ${y - 142}L-160 ${y - 76}L-180 ${y - 10}L-106 ${y - 38}Z`), d, INK, 6);
    body(
      g,
      P2(
        `M-128 ${y - 66}C-126 ${y - 152} -58 ${y - 184} 4 ${y - 182}C88 ${y - 174} 132 ${y - 118} 126 ${y - 56}C114 ${y + 6} 48 ${y + 20} -10 ${y + 18}C-78 ${y + 16} -126 ${y - 12} -128 ${y - 66}Z`,
      ),
      a,
      6,
    );
    for (const [x, v, r, k] of [
      [-82, -146, -0.7, 1],
      [-50, -168, -0.35, 1.3],
      [-14, -180, -0.05, 1.5],
    ])
      at(g, x, y + v, () => poly(g, [-13, 8, 0, -26, 13, 8], d, INK, 4.5), r, k);
    // lights along the side, like the windows of a night train
    for (let i = 0; i < 6; i++) {
      const x = -104 + i * 17,
        v = y - 62 - S(i * 0.62) * 26;
      glow(g, x, v, 22, e, 0.5 + 0.4 * S(q.t * 3 + i));
      dot(g, x, v, 6, e, INK, 3);
    }
    shape(g, P2(`M-8 ${y - 58}C26 ${y - 30} 92 ${y - 34} 126 ${y - 72}C126 ${y - 2} 58 ${y + 16} 2 ${y + 2}Z`), '#160c30', INK, 5.5);
    for (const x of [12, 34, 56, 78, 100]) {
      poly(g, [x - 9, y - 46 + (x > 80 ? -8 : 0), x + 9, y - 48 + (x > 80 ? -10 : 0), x, y - 22], '#fff', INK, 3);
      poly(g, [x - 7, y - 2 - (x > 70 ? 8 : 0), x + 7, y - 5 - (x > 70 ? 10 : 0), x - 1, y - 21], '#fff', INK, 3);
    }
    fc(g, q, 52, y - 108, 18, 27, 0, 0.8, -0.4);
    fin(g, -44, y - 14, 1.2, d, -1.8);
  },
  woolrus(g, q, [a, b, e, d]) {
    const j = S(q.t * PI) * 3,
      curl = (x, y, r) => {
        dot(g, x, y, r, a, INK, 5);
        shape(
          g,
          P2(
            `M${x - r * 0.4} ${y + r * 0.2}C${x - r * 0.4} ${y - r * 0.6} ${x + r * 0.6} ${y - r * 0.5} ${x + r * 0.4} ${y + r * 0.15}C${x + r * 0.2} ${y + r * 0.4} ${x - r * 0.1} ${y + r * 0.2} ${x} ${y}`,
          ),
          null,
          '#d9bfa4',
          3.5,
        );
      };
    shape(g, 'M-100 -18L-148 -48L-134 -16L-150 6L-98 0Z', e, INK, 5);
    // wool, wool, wool
    for (const [x, y, r] of [
      [-96, -26, 28],
      [-108, -66, 28],
      [-96, -108, 30],
      [-62, -142, 32],
      [-16, -160, 34],
      [34, -156, 32],
      [74, -128, 28],
      [94, -90, 24],
      [96, -48, 26],
      [78, -18, 24],
    ])
      curl(x, y + j, r);
    body(g, P2(`M-100 -6C-112 -80 -70 ${-142 + j} 0 ${-146 + j}C66 ${-142 + j} 104 -80 90 -6C40 4 -50 4 -100 -6Z`), a, 0);
    for (const [x, y, r] of [
      [-60, -92, 24],
      [-74, -44, 22],
      [-32, -120, 22],
      [-36, -30, 24],
    ])
      curl(x, y + j, r);
    // the face looks out of it
    body(g, P2(`M-8 ${-66 + j}C-14 ${-124 + j} 84 ${-126 + j} 82 ${-66 + j}C78 ${-34 + j} 0 ${-34 + j} -8 ${-66 + j}Z`), e, 5);
    shape(
      g,
      P2(
        `M4 ${-62 + j}C-4 ${-92 + j} 28 ${-84 + j} 38 ${-76 + j}C48 ${-84 + j} 82 ${-92 + j} 76 ${-62 + j}C64 ${-46 + j} 14 ${-46 + j} 4 ${-62 + j}Z`,
      ),
      b,
      INK,
      5,
    );
    for (const x of [22, 56])
      shape(g, P2(`M${x - 9} ${-54 + j}L${x + (x < 40 ? -4 : 4)} ${2 + j}L${x + 9} ${-54 + j}Z`), '#fff8ec', INK, 4);
    oval(g, 39, -82 + j, 11, 8, INK);
    fc(g, q, 38, -102 + j, 10, 19);
    // a scarf of its own making, still on the needles
    arm(g, `M-24 ${-34 + j}C0 ${-10 + j} 60 ${-8 + j} 92 ${-34 + j}`, d, 17);
    for (let i = 0; i < 5; i++) seg(g, -10 + i * 22, -26 + j + S(i * 0.8) * 9, -4 + i * 22, -10 + j + S(i * 0.8) * 9, '#fff', 4);
    at(
      g,
      -26,
      -28 + j,
      () => {
        rr(g, -17, 0, 30, 42, 4, d, INK, 5);
        for (const y of [12, 26]) seg(g, -15, y, 11, y, '#fff', 4);
      },
      0.2 + S(q.t * PI) * 0.05,
    );
    for (const r of [-0.6, 0.35])
      at(
        g,
        -18,
        -178 + j,
        () => {
          seg(g, 0, 34, 0, -38, INK, 11);
          seg(g, 0, 34, 0, -38, '#ffb52e', 5);
          dot(g, 0, -40, 8, d, INK, 4);
        },
        r,
      );
    dot(g, -14, -178 + j, 21, d, INK, 5);
    shape(g, P2(`M-32 ${-184 + j}Q-14 ${-170 + j} 5 ${-186 + j}M-30 ${-172 + j}Q-12 ${-160 + j} 4 ${-172 + j}`), null, '#ffffffb0', 3.5);
    for (const x of [-60, 56]) shape(g, P2(`M${x - 28} 0C${x - 30} -24 ${x + 28} -24 ${x + 30} 0Z`), e, INK, 5);
  },
  bouillabossus(g, q, [a, b, e, d]) {
    const j = S(q.t * PI) * 2,
      lid = Math.abs(S(q.t * 5)) * 9;
    for (const x of [-72, -24, 24, 72])
      at(
        g,
        x,
        -20,
        () => {
          dot(g, 0, 0, 21, d, INK, 5);
          for (let i = 0; i < 4; i++) at(g, 0, 0, () => seg(g, -17, 0, 17, 0, e, 4), (i * PI) / 4);
          dot(g, 0, 0, 6, INK);
        },
        q.t * PI * 0.25,
      );
    seg(g, -72, -20, 72, -20, INK, 12);
    seg(g, -72, -20, 72, -20, '#8f9db0', 6);
    // everything that is in it
    for (const [x, r, c] of [
      [-64, 26, '#fff'],
      [-10, 20, '#ffe9b0'],
      [44, 30, '#fff'],
    ]) {
      const u = (q.t * 0.4 + r) % 1;
      g.save();
      g.globalAlpha *= 0.7 * (1 - u);
      dot(g, x + S(u * 6) * 9, -168 - u * 66, 8 + u * 15, c);
      g.restore();
    }
    at(g, -46, -150 + j, () => shape(g, 'M10 12C-26 8 -36 -26 -14 -44C-18 -24 -6 -14 12 -12Z', '#ff7f5a', INK, 4.5), S(q.t * 2) * 0.1);
    star(g, 4, -168 + j + S(q.t * 3) * 4, 17, '#c98a4e', INK, 8, 0.45);
    at(
      g,
      52,
      -146 + j,
      () => {
        seg(g, 0, 8, 20, -56, INK, 14);
        seg(g, 0, 8, 20, -56, '#c9d4e4', 7);
      },
      S(q.t * 1.6) * 0.12,
    );
    at(g, 0, j, () => {
      body(g, 'M-116 -130C-124 -60 -96 -26 0 -26C96 -26 124 -60 116 -130Z', a, 6);
      oval(g, 0, -130, 118, 22, a, INK, 6);
      oval(g, 0, -131, 102, 15, e, INK, 4);
      for (const [x, y, r] of [
        [-58, -132, 7],
        [-20, -127, 5],
        [30, -134, 8],
        [66, -128, 5],
      ])
        dot(g, x, y - Math.abs(S(q.t * 4 + x)) * 5, r, '#ffe08a', INK, 2.5);
      // red threads, worth more than gold
      for (const x of [-40, 8, 50]) shape(g, `M${x} -134q6 6 12 0`, null, '#e8304a', 4);
      for (const k of [-1, 1]) shape(g, P2(`M${k * 114} -112C${k * 150} -112 ${k * 150} -72 ${k * 108} -76`), null, INK, 15);
      for (const k of [-1, 1]) shape(g, P2(`M${k * 114} -112C${k * 150} -112 ${k * 150} -72 ${k * 108} -76`), null, d, 7);
      shape(g, 'M-104 -98C-60 -84 60 -84 104 -98', null, b, 7);
      fc(g, q, 34, -78, 14, 22, q.mood === 'ok' ? 'cross' : 0);
      // a cook's mustache, curled
      shape(g, 'M34 -52C20 -64 -4 -60 -12 -44C-2 -40 22 -38 34 -48C46 -38 70 -40 80 -44C72 -60 48 -64 34 -52Z', INK);
      grin(g, 34, -42, 10, q);
    });
    // a tall white hat, on a lid that will not stay down
    at(
      g,
      -34,
      -146 + j - lid,
      () => {
        shape(g, 'M-34 -6C-60 -18 -52 -56 -26 -52C-22 -78 24 -80 28 -54C54 -58 60 -20 34 -8V10H-34Z', '#fff', INK, 5);
        rr(g, -36, -4, 72, 17, 4, '#ffe0c0', INK, 4.5);
        for (const x of [-14, 2, 18]) seg(g, x, -14, x + 2, -34, '#d9d0e4', 3.5);
      },
      -0.1,
    );
  },
  leviathumb(g, q, [a, b, e, d]) {
    const w = S(q.t * 3) * 4;
    // three humps, all of them small
    shape(g, P2(`M-92 0C-92 ${-26 - w} -62 ${-26 - w} -62 0Z`), a, INK, 5);
    shape(g, P2(`M-96 -2L-116 ${-24 + w}L-108 0L-120 10Z`), e, INK, 4);
    shape(g, P2(`M-58 0C-58 ${-42 + w} -16 ${-42 + w} -16 0Z`), a, INK, 5);
    poly(g, [-44, -30 + w, -36, -46 + w, -28, -30 + w], e, INK, 3.5);
    body(g, P2(`M-12 0C-18 -36 -18 ${-88 + w * 0.5} 18 ${-92 + w * 0.5}C54 ${-94 + w * 0.5} 58 -58 48 -44C42 -28 44 -14 44 0Z`), a);
    shape(g, P2(`M10 0C8 -20 16 -34 30 -36C40 -34 38 -14 40 0Z`), b);
    for (const [x, y] of [
      [-10, -58],
      [-7, -76],
      [6, -90],
    ])
      at(g, x, y + w * 0.5, () => poly(g, [-7, 5, -9, -12, 7, 0], e, INK, 3.5), -0.3);
    for (const x of [-100, -40, 20]) shape(g, P2(`M${x - 22} 3q11 -8 22 0q11 8 22 0`), null, '#ffffffb0', 4);
    fc(g, q, 26, -66 + w * 0.5, 10, 12);
    grin(g, 30, -48 + w * 0.5, 9, q);
    poly(g, [22, -45 + w * 0.5, 30, -45 + w * 0.5, 26, -36 + w * 0.5], '#fff', INK, 2);
    cheeks(g, 28, -50 + w * 0.5, 20);
  },
  leviateen(g, q, [a, b, e, d]) {
    const w = S(q.t * 2) * 6;
    shape(g, P2(`M-150 0C-150 ${-40 - w} -108 ${-40 - w} -108 0Z`), a, INK, 5.5);
    shape(g, P2(`M-152 -4L-184 ${-34 + w}L-170 -2L-188 14Z`), e, INK, 4.5);
    shape(g, P2(`M-102 0C-104 ${-74 + w} -32 ${-74 + w} -34 0Z`), a, INK, 5.5);
    for (const x of [-88, -68, -48])
      poly(g, [x - 8, -48 + w - (x === -68 ? 5 : 0), x - 2, -68 + w, x + 8, -48 + w - (x === -68 ? 5 : 0)], e, INK, 3.5);
    snake(
      g,
      q,
      [
        [2, -14],
        [-8, -46],
        [12, -92 + w * 0.4],
        [46, -124 + w * 0.6],
      ],
      42,
      a,
      6,
    );
    snake(
      g,
      q,
      [
        [16, -10],
        [8, -42],
        [26, -84],
      ],
      14,
      b,
      0,
    );
    for (const x of [-128, -66, 4]) shape(g, P2(`M${x - 34} 4q17 -11 34 0q17 11 34 0`), null, '#ffffffb0', 5);
    at(g, 52, -138 + w * 0.6, () => {
      body(g, 'M-40 6C-46 -38 2 -50 34 -40C66 -34 82 -8 70 10C54 28 -30 36 -40 6Z', a, 6);
      shape(g, 'M8 8C30 16 54 14 72 4C64 28 24 30 8 20Z', b, INK, 4);
      poly(g, [30, 11, 40, 11, 35, 22], '#fff', INK, 2);
      poly(g, [50, 10, 60, 8, 56, 19], '#fff', INK, 2);
      fc(g, q, 22, -14, 12, 16);
      // eyelids: it is all so boring
      for (const x of [14, 30]) if (q.mood !== 'wow') shape(g, `M${x - 13} -16C${x - 11} -30 ${x + 11} -30 ${x + 13} -16Z`, a, INK, 3.5);
      // hair in the face, music in the ears
      shape(g, P2(`M-34 -26C-20 -66 34 -66 52 -36C40 -40 36 -32 30 -22C24 -34 14 -34 8 -24C0 -38 -18 -36 -34 -26Z`), e, INK, 4.5);
      shape(g, 'M-26 -4C-40 -66 26 -76 20 -50', null, INK, 9);
      shape(g, 'M-26 -4C-40 -66 26 -76 20 -50', null, '#fff', 3.5);
      rr(g, -42, -14, 26, 32, 9, '#e8364f', INK, 5);
      if (S(q.t * 2) > 0)
        at(g, -64, -40 - (q.t % 1) * 16, () => (seg(g, 0, 0, 0, -20, INK, 4), seg(g, 0, -20, 11, -16, INK, 4), dot(g, -4, 1, 5.5, INK)));
    });
  },
  leviatitan(g, q, [a, b, e, d]) {
    const w = S(q.t * 1.5) * 8,
      hump = (x, r, v) => {
        shape(g, P2(`M${x - r} 0C${x - r - 4} ${-r * 1.9 + v} ${x + r + 4} ${-r * 1.9 + v} ${x + r} 0Z`), a, INK, 6);
        shape(g, P2(`M${x - r * 0.62} 0C${x - r * 0.6} ${-r * 1.02 + v} ${x + r * 0.6} ${-r * 1.02 + v} ${x + r * 0.62} 0`), null, d, 5);
        for (const u of [-0.5, 0, 0.5])
          poly(
            g,
            [
              x + u * r - 11,
              -r * (1.38 - Math.abs(u) * 0.42) + v,
              x + u * r - 4,
              -r * (1.78 - Math.abs(u) * 0.5) + v,
              x + u * r + 11,
              -r * (1.38 - Math.abs(u) * 0.42) + v,
            ],
            e,
            INK,
            4.5,
          );
      };
    shape(g, P2(`M-196 6L-236 ${-52 + w}L-210 ${-30}L-206 ${-66 + w}L-174 2Z`), e, INK, 5);
    hump(-150, 34, w * 0.6);
    hump(-72, 50, -w * 0.6);
    snake(
      g,
      q,
      [
        [18, -26],
        [2, -66],
        [22, -134 + w * 0.4],
        [70, -178 + w * 0.6],
      ],
      66,
      a,
      7,
    );
    snake(
      g,
      q,
      [
        [42, -14],
        [28, -60],
        [46, -122 + w * 0.4],
      ],
      24,
      b,
      0,
    );
    for (const [x, y, r] of [
      [-34, -50, -1.4],
      [-28, -92, -1.2],
      [-12, -132, -0.9],
      [16, -166, -0.6],
    ])
      at(g, x, y, () => poly(g, [-13, 6, 0, -26, 13, 6], e, INK, 4.5), r);
    // the sea holds on to it
    for (const [x, r] of [
      [-150, 60],
      [-70, 76],
      [30, 74],
    ])
      shape(g, P2(`M${x - r} 6q${r / 2} -16 ${r} 0q${r / 2} 16 ${r} 0`), null, '#ffffffc0', 7);
    at(
      g,
      82,
      -204 + w * 0.6,
      () => {
        // horns like a ship's anchor, and a beard of old kelp
        for (const k of [0, 1])
          arm(g, `M${-26 + k * 26} -36C${-58 + k * 26} -58 ${-64 + k * 30} -88 ${-38 + k * 30} -104`, '#ffe9c0', 12, 9);
        for (let i = 0; i < 4; i++)
          arm(g, `M${-6 + i * 17} 30q${-8 + S(q.t * 2 + i) * 8} 22 ${S(q.t * 2 + i) * 6} ${40 + (i % 2) * 14}`, '#5f9f5a', 8, 7);
        body(g, 'M-56 8C-64 -46 0 -64 44 -52C92 -44 118 -12 104 14C82 42 -42 50 -56 8Z', a, 7);
        shape(g, 'M2 12C36 22 74 20 106 4C98 40 30 46 2 32Z', '#3a1030', INK, 5);
        for (const x of [18, 42, 66, 86])
          poly(g, [x - 8, 17 - (x > 80 ? 4 : 0), x + 8, 16 - (x > 80 ? 6 : 0), x + 1, 34 - (x > 80 ? 4 : 0)], '#fff', INK, 2.5);
        for (const x of [84, 98]) dot(g, x, -20, 4, INK);
        fc(g, q, 28, -20, 15, 21, q.mood === 'ok' ? 'cross' : 0);
        for (const [x, y] of [
          [-34, -8],
          [-22, 10],
          [-42, 12],
        ])
          dot(g, x, y, 5, d);
      },
      S(q.t * 1.5) * 0.04,
    );
  },
  swashduckling(g, q, [a, b, e, d]) {
    const j = Math.abs(S(q.t * PI)) * -5;
    for (const x of [-16, 12]) (seg(g, x, -14, x, -3, INK, 7), shape(g, `M${x - 8} 0L${x + 14} 0L${x + 6} -8Z`, e, INK, 3.5));
    at(g, 0, j, () => {
      shape(g, 'M-44 -34L-68 -52L-54 -22Z', a, INK, 4.5);
      body(g, 'M-50 -30C-50 -58 -18 -56 0 -50C28 -46 38 -30 28 -14C14 2 -48 2 -50 -30Z', a);
      shape(g, P2(`M-34 -34C-20 ${-42 + S(q.t * 6) * 4} 2 -38 4 -26C-4 -12 -32 -14 -34 -34Z`), b, INK, 4);
      dot(g, 14, -74, 32, a, INK, 5);
      // a spoon will have to do
      at(
        g,
        36,
        -34,
        () => {
          seg(g, 0, 8, 0, -38, INK, 10);
          seg(g, 0, 8, 0, -38, '#c98a4e', 4.5);
          oval(g, 0, -48, 11, 14, '#c98a4e', INK, 4);
        },
        0.7 + S(q.t * 4) * 0.16,
      );
      shape(g, P2(`M38 -78C54 -82 66 -74 66 -68C56 -62 44 -62 38 -66Z`), e, INK, 4);
      seg(g, 42, -70, 60, -69, INK, 3);
      shape(g, 'M-18 -86C-12 -116 38 -118 46 -88C28 -96 0 -96 -18 -86Z', d, INK, 4.5);
      for (const [x, y] of [
        [0, -98],
        [16, -104],
        [32, -97],
      ])
        dot(g, x, y, 3.5, '#fff');
      shape(g, 'M-16 -88L-40 -100L-34 -82L-44 -70Z', d, INK, 4);
      fc(g, q, 24, -78, 8, 10);
      cheeks(g, 22, -64, 13);
    });
  },
  quackbeard(g, q, [a, b, e, d]) {
    const j = Math.abs(S(q.t * PI)) * -5;
    shape(g, 'M-22 -20V-2M20 -20V-8', null, INK, 10);
    shape(g, 'M-32 0L0 0L-12 -10H-26Z', e, INK, 4);
    // one leg is a table leg
    poly(g, [12, -22, 30, -22, 25, 0, 17, 0], '#c98a4e', INK, 4);
    at(g, 0, j, () => {
      shape(g, 'M-72 -56L-108 -88L-92 -48L-106 -30L-66 -34Z', a, INK, 5);
      body(g, 'M-78 -52C-78 -100 -26 -102 6 -90C48 -80 60 -48 44 -26C22 0 -74 0 -78 -52Z', a, 6);
      shape(g, 'M-52 -86L30 -14L44 -24L-30 -94Z', '#a5623a', INK, 4);
      rr(g, -10, -58, 18, 18, 3, GOLD, INK, 3.5);
      dot(g, 18, -122, 42, a, INK, 6);
      // the cutlass
      at(
        g,
        60,
        -54,
        () => {
          shape(g, 'M-4 -12C-2 -46 10 -76 34 -92C36 -62 24 -28 8 -10Z', '#dfe8f4', INK, 4.5);
          shape(g, 'M-14 -10H18', null, INK, 11);
          shape(g, 'M-14 -10H18', null, GOLD, 5);
          seg(g, 2, -8, 0, 10, INK, 10);
        },
        0.2 + S(q.t * 3) * 0.12,
      );
      shape(g, P2(`M-50 -60C-30 ${-74 + S(q.t * 5) * 4} 4 -66 8 -46C-6 -24 -46 -30 -50 -60Z`), b, INK, 4.5);
      // the beard, in braids, with bows
      shape(g, 'M-20 -120C-24 -90 -14 -74 4 -72C10 -58 26 -58 32 -72C52 -74 60 -92 58 -112C46 -96 -2 -96 -20 -120Z', d, INK, 5);
      for (const [x, r] of [
        [-4, 0.25],
        [20, 0],
        [42, -0.2],
      ])
        at(
          g,
          x,
          -72,
          () => {
            for (const y of [0, 11, 22]) oval(g, 0, y, 8 - y * 0.1, 8, d, INK, 3.5);
            poly(g, [-8, 34, 8, 26, 8, 34, -8, 26], '#e8364f', INK, 2.5);
          },
          r + S(q.t * 3 + x) * 0.08,
        );
      shape(g, 'M50 -126C76 -132 94 -120 94 -110C80 -102 62 -102 50 -108Z', e, INK, 4.5);
      seg(g, 56, -114, 86, -112, INK, 3);
      // a hat that has seen a lot
      shape(g, 'M-44 -140C-30 -176 0 -196 22 -190C48 -196 72 -172 80 -140C44 -154 -10 -156 -44 -140Z', d, INK, 5.5);
      shape(g, 'M-44 -140C-10 -156 44 -154 80 -140', null, GOLD, 4.5);
      dot(g, 20, -170, 10, '#fff', INK, 3);
      for (const x of [16.5, 23.5]) dot(g, x, -171, 2.4, INK);
      shape(g, 'M-20 -172C-46 -196 -64 -186 -70 -168C-52 -172 -38 -166 -26 -158Z', '#e8364f', INK, 4);
      fc(g, q, 28, -126, 10, 14, q.mood === 'ok' ? 'cross' : 0);
    });
  },
  commodrake(g, q, [a, b, e, d]) {
    const j = S(q.t * PI) * 3;
    for (const x of [-22, 20]) {
      rr(g, x - 9, -32, 18, 30, 4, '#fff', INK, 4.5);
      shape(g, `M${x - 14} 0L${x + 24} 0L${x + 10} -12H${x - 10}Z`, '#2a1f3a', INK, 4.5);
    }
    at(g, 0, j, () => {
      // coat tails
      shape(g, 'M-70 -56L-122 -70L-100 -40L-116 -14L-52 -26Z', d, INK, 5.5);
      body(g, 'M-86 -66C-88 -122 -28 -134 10 -122C62 -112 74 -66 52 -36C24 -10 -82 -12 -86 -66Z', d, 6);
      shape(g, 'M14 -120C52 -108 66 -70 48 -40C32 -34 18 -34 6 -38C22 -64 24 -92 14 -120Z', b, INK, 4.5);
      for (const y of [-98, -78, -58]) dot(g, 16 + (y + 98) * -0.12, y, 5, GOLD, INK, 3);
      // the medals, one for each pond
      for (const [x, c] of [
        [38, '#e8364f'],
        [52, '#4c8fe8'],
      ]) {
        poly(g, [x - 5, -92, x + 5, -92, x + 3, -78, x - 3, -78], c, INK, 2.5);
        star(g, x, -70, 9, GOLD, INK, 5, 0.5);
      }
      seg(g, 14, -150, 10, -124, INK, 50);
      seg(g, 14, -150, 10, -126, '#fff', 40);
      dot(g, 24, -172, 42, a, INK, 6);
      shape(g, 'M-6 -192C6 -206 26 -210 40 -204', null, '#ffffff80', 6);
      at(g, -46, -106, () => {
        for (let i = 0; i < 6; i++) seg(g, -22 + i * 9, 4, -24 + i * 10, 22 + S(q.t * 5 + i) * 3, INK, 8);
        for (let i = 0; i < 6; i++) seg(g, -22 + i * 9, 4, -24 + i * 10, 22 + S(q.t * 5 + i) * 3, GOLD, 4);
        oval(g, 0, 0, 29, 11, GOLD, INK, 4.5);
      });
      shape(g, P2(`M-60 -86C-36 ${-96 + S(q.t * 4) * 3} 0 -88 6 -66C-8 -40 -52 -46 -60 -86Z`), d, INK, 5);
      seg(g, -14, -50, 2, -72, GOLD, 5);
      shape(g, 'M56 -178C86 -186 108 -172 108 -160C90 -150 70 -150 56 -158Z', e, INK, 5);
      seg(g, 62, -165, 98, -162, INK, 3.5);
      // a hat across, with a cockade
      at(
        g,
        18,
        -204,
        () => {
          shape(g, 'M-74 8C-54 -4 -48 -40 -8 -50C34 -58 60 -26 82 8C40 -10 -34 -10 -74 8Z', d, INK, 5.5);
          shape(g, 'M-74 8C-54 -4 -48 -40 -8 -50C34 -58 60 -26 82 8', null, GOLD, 6);
          dot(g, 6, -26, 12, '#fff', INK, 3.5);
          dot(g, 6, -26, 6, '#e8364f');
          shape(g, P2(`M6 -52C-4 -84 26 ${-94 + S(q.t * 3) * 4} 36 -80C26 -78 24 -66 16 -50Z`), '#fff', INK, 4);
        },
        -0.06,
      );
      fc(g, q, 36, -176, 11, 15);
      if (q.mood === 'ok' || !q.mood) for (const x of [28, 46]) shape(g, `M${x - 9} -194q8 -7 17 -1`, null, INK, 4.5);
    });
  },
};
// The nautilus' shell, big and round, with stripes and a spiral.
function nautilus(g, a, b) {
  const d = 'M58 -26C48 6 -8 16 -44 -8C-86 -36 -84 -104 -34 -126C18 -146 66 -112 64 -72Z';
  body(g, d, a);
  g.save();
  g.clip(P2(d));
  for (let i = 0; i < 7; i++) {
    const r = 2.5 + i * 0.52;
    shape(g, P2(`M-6 -66Q${-6 + C(r) * 44 - S(r) * 14} ${-66 + S(r) * 44 + C(r) * 14} ${-6 + C(r) * 92} ${-66 + S(r) * 92}`), null, b, 13);
  }
  g.restore();
  body(g, d, null);
  shape(g, 'M64 -72C52 -84 20 -92 2 -78C-14 -64 -4 -42 12 -46C24 -50 22 -66 10 -64', null, INK, 5);
}
function hood(g, q, b, e, k = 1) {
  at(
    g,
    0,
    0,
    () => {
      body(g, 'M30 -96C62 -98 84 -76 76 -48C66 -26 36 -24 26 -42C18 -60 18 -88 30 -96Z', b);
      oval(g, 52, -58, 25, 23, e, INK, 4);
      fc(g, q, 54, -63, 9, 11);
      grin(g, 57, -47, 6, q);
    },
    0,
    k,
  );
}
export const SIZE3 = {
  honeycomber: 1.05,
  bullionaire: 1.05,
  nautilost: 0.95,
  navigautilus: 1.05,
  ohmnipotent: 1.15,
  armadoom: 1.15,
  jadragoon: 1.1,
  magnumoctopus: 1.15,
  chandeluxe: 1.15,
  anglermost: 1.1,
  woolrus: 1.15,
  bouillabossus: 1.15,
  leviathumb: 0.8,
  leviateen: 1,
  leviatitan: 1.25,
  swashduckling: 0.85,
  quackbeard: 1,
  commodrake: 1.1,
};
export const BOX3 = {
  honeycomber: 245,
  bullionaire: 207,
  nautilost: 215,
  navigautilus: 246,
  ohmnipotent: 331,
  armadoom: 342,
  jadragoon: 417,
  magnumoctopus: 359,
  chandeluxe: 302,
  anglermost: 453,
  woolrus: 288,
  bouillabossus: 307,
  leviathumb: 185,
  leviateen: 331,
  leviatitan: 449,
  swashduckling: 162,
  quackbeard: 242,
  commodrake: 322,
};
export const HIGH3 = {
  honeycomber: 165,
  bullionaire: 197,
  nautilost: 150,
  navigautilus: 185,
  ohmnipotent: 286,
  armadoom: 250,
  jadragoon: 309,
  magnumoctopus: 236,
  chandeluxe: 280,
  anglermost: 351,
  woolrus: 229,
  bouillabossus: 229,
  leviathumb: 103,
  leviateen: 211,
  leviatitan: 319,
  swashduckling: 117,
  quackbeard: 199,
  commodrake: 298,
};
export const MID3 = {
  nautilost: 27,
  navigautilus: 22,
  ohmnipotent: 3,
  armadoom: 9,
  jadragoon: 16,
  magnumoctopus: 7,
  chandeluxe: 0,
  anglermost: 35,
  woolrus: -14,
  bouillabossus: 0,
  leviathumb: -35,
  leviateen: -31,
  leviatitan: -23,
  swashduckling: 8,
  quackbeard: 6,
  commodrake: -7,
};
