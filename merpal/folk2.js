// The people beyond the storm. The same rules as in folk.js.
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star, eyes } from '../two/look.js';
import { arm, band, face, feet, mouth, shirt } from './folk.js';
import { pal } from './pals.js';
const S = Math.sin,
  C = Math.cos,
  P2 = (s) => new Path2D(s);
const moustache = (g, x, y, k, c = '#fff') =>
    at(g, x, y, () => shape(g, 'M-26 6C-20-12-6-10 0-3C6-10 20-12 26 6C14 0 6 6 0 2C-6 6-14 0-26 6Z', c, INK, 3.5 / k), 0, k),
  scarf = (g, y, w, c, c2) => {
    rr(g, -w, y - 8, w * 2, 17, 8, c, INK, 4);
    rr(g, w * 0.35, y, 15, 34, 5, c, INK, 4);
    for (const d of [10, 20]) seg(g, w * 0.35 + 2, y + d, w * 0.35 + 13, y + d, c2, 4);
  },
  beanie = (g, y, w, c, c2) => {
    shape(g, P2(`M${-w} ${y}C${-w} ${y - w * 1.25} ${w} ${y - w * 1.25} ${w} ${y}Z`), c, INK, 4.5);
    rr(g, -w - 4, y - 7, w * 2 + 8, 15, 7, c2, INK, 4);
    dot(g, 0, y - w * 0.98, 10, c2, INK, 4);
  },
  // A body like a cone, for gowns and coats.
  gown = (g, w0, w1, y0, y1, c) =>
    shape(
      g,
      P2(
        `M${-w0} ${y0}C${-w0 - 6} ${(y0 + y1) / 2} ${-w1} ${y1 - 14} ${-w1} ${y1}H${w1}C${w1} ${y1 - 14} ${w0 + 6} ${(y0 + y1) / 2} ${w0} ${y0}Z`,
      ),
      c,
      INK,
      5,
    ),
  collar = (g, y, w, n, c) => {
    for (let i = 0; i < n; i++) dot(g, -w + (i / (n - 1)) * w * 2, y + S((i / (n - 1)) * PI) * 6, (w / n) * 1.45, c, INK, 3.5);
  };
export const FACES2 = {
  /* ---------- the cold ---------- */
  // Sells ice cream in the coldest town in the world.
  bo(g, t, m) {
    feet(g, 13, '#5a6fae');
    shirt(g, 24, -66, -8, '#fff', '#7fd0e8');
    arm(g, -24, -50, -38, -30, '#ff9f7a');
    arm(g, 24, -50, 44, -66 + S(t * 3) * 3, '#ff9f7a');
    at(g, 46, -76 + S(t * 3) * 3, () => {
      poly(g, [-10, -4, 10, -4, 0, 24], '#e0a55c', INK, 3.5);
      dot(g, 0, -12, 13, '#ffb0cf', INK, 3.5);
      dot(g, 3, -24, 5, '#e8304a', INK, 3);
    });
    scarf(g, -64, 27, '#ffd23f', '#e89a2a');
    dot(g, 0, -98, 33, '#ff9f7a', INK, 5);
    beanie(g, -112, 30, '#7fd0e8', '#fff');
    face(g, 2, -96, 9.5, 14, m, t);
    for (const d of [-1, 1]) oval(g, d * 22, -84, 6, 4, '#ff6f6a');
    mouth(g, 2, -79, 9, m);
  },
  sleet(g, t, m) {
    feet(g, 15, '#2f3f5f');
    gown(g, 27, 36, -86, -12, '#4a6a9a');
    for (const y of [-70, -52, -34]) for (const x of [-9, 9]) dot(g, x, y, 3.6, '#ffe08a', INK, 2);
    arm(g, -28, -72, -46, -42, '#a8c5d9');
    arm(g, 28, -72, 48, -58, '#a8c5d9');
    seg(g, 50, -14, 50, -124, INK, 9);
    seg(g, 50, -14, 50, -124, '#c98f55', 4);
    shape(g, 'M50-124C36-134 40-154 50-162C60-154 64-134 50-124Z', '#dff4ff', INK, 4);
    shape(g, 'M-26-88C-34-134-14-152 8-152C30-150 40-132 34-112L78-104L30-96C18-80-16-80-26-88Z', '#a8c5d9', INK, 5);
    face(g, 8, -120, 9, 12, m === 'ok' ? 'cross' : m, t);
    seg(g, 12, -99, 34, -101, INK, 4);
    shape(g, 'M-32-140C-30-182 36-184 34-142C16-150-14-150-32-140Z', '#4a6a9a', INK, 5);
    star(g, 4, -164, 9, '#ffe08a', INK, 5, 0.5);
    for (const x of [-14, 0]) shape(g, P2(`M${x - 4} -84L${x} -70L${x + 4} -84Z`), '#dff4ff', INK, 2.5);
  },
  // He came for the fishing.
  bjorn(g, t, m) {
    rr(g, -34, -30, 60, 30, 7, '#b0733a', INK, 5);
    shirt(g, 38, -96, -16, '#c0443f');
    for (const y of [-72, -50, -30]) seg(g, -34, y, 34, y, '#8f2a2a', 4);
    arm(g, -36, -74, -50, -40, '#e8d9c4', 12);
    arm(g, 36, -74, 56, -66, '#e8d9c4', 12);
    shape(g, P2(`M54 -66Q84 -108 100 ${-118 + S(t * 2) * 3}`), null, INK, 7);
    shape(g, P2(`M54 -66Q84 -108 100 ${-118 + S(t * 2) * 3}`), null, '#d9a86a', 3);
    seg(g, 100, -118 + S(t * 2) * 3, 100, -20, '#fff', 2);
    dot(g, 100, -22, 6, '#e8304a', INK, 3);
    dot(g, 0, -122, 36, '#e8d9c4', INK, 5);
    shape(g, 'M-36-120C-44-76-16-58 0-56C16-58 44-76 36-120C20-108-20-108-36-120Z', '#fff', INK, 4.5);
    for (const d of [-1, 1]) shape(g, P2(`M${d * 32} -150L${d * 50} -108L${d * 34} -112Z`), '#8f5a34', INK, 4);
    shape(g, 'M-36-138C-36-178 36-178 36-138C16-146-16-146-36-138Z', '#8f5a34', INK, 5);
    face(g, 2, -126, 8.5, 13, m === 'ok' ? 'sleep' : m, t);
    oval(g, 2, -112, 8, 6, '#d9907a', INK, 3);
    if (m === 'wow') mouth(g, 2, -92, 9, m);
  },
  // Four crabs, four fiddles.
  fiddlers(g, t, m) {
    for (const [i, x, y, c] of [
      [0, -48, -46, '#5f9ad0'],
      [1, 40, -44, '#e8a33f'],
      [2, -36, 0, '#e8604f'],
      [3, 46, 4, '#8f6fd0'],
    ]) {
      const k = S(t * 6 + i * 1.6);
      at(
        g,
        x,
        y,
        () => {
          for (const d of [-1, 1]) for (const n of [0, 1]) seg(g, d * (12 + n * 8), -18, d * (22 + n * 9), 0, INK, 6);
          oval(g, 0, -32, 28, 20, c, INK, 4.5);
          for (const d of [-1, 1]) {
            seg(g, d * 8, -46, d * 9, -60, INK, 5);
            eyes(g, d * 9, -63, 7, 0, m === 'ok' && i % 2 ? 'sleep' : m, 0, 0.3, t);
          }
          mouth(g, 0, -30, 6, m);
          at(
            g,
            20,
            -34,
            () => {
              shape(g, 'M0 12C-12 10-10-2-5-5C-12-12-6-20 0-20C6-20 12-12 5-5C10-2 12 10 0 12Z', '#b0602a', INK, 3);
              seg(g, 0, -18, 0, -38, INK, 4);
            },
            -0.7,
          );
          seg(g, 6 + k * 7, -22 - k * 4, 38 + k * 7, -48 - k * 4, '#fff', 3);
          oval(g, -28, -40, 13, 10, c, INK, 4, -0.5);
          rr(g, -8, -80, 16, 11, 2, INK);
          seg(g, -13, -68, 13, -68, INK, 4.5);
        },
        0,
        0.86,
      );
    }
  },
  flurry(g, t, m) {
    const j = Math.abs(S(t * 4)) * 5;
    feet(g, 14, '#d9508f');
    at(g, 0, -j, () => {
      dot(g, 0, -46, 34, '#ff8fc0', INK, 5);
      for (let i = 0; i < 9; i++) dot(g, -32 + i * 8, -14 - S((i / 8) * PI) * -2, 7, '#fff', INK, 2.5);
      arm(g, -30, -52, -50, -74, '#ffd9ec');
      arm(g, 30, -52, 50, -78, '#ffd9ec');
      dot(g, 54, -90, 13, '#fff', INK, 4);
      dot(g, -54, -86, 13, '#fff', INK, 4);
      dot(g, 0, -92, 31, '#ffd9ec', INK, 5);
      for (let i = 0; i < 11; i++) {
        const a = -PI * 1.12 + (i / 10) * PI * 1.24;
        dot(g, C(a) * 33, -94 + S(a) * 33, 9, '#fff', INK, 3);
      }
      for (let i = 0; i < 11; i++) {
        const a = -PI * 1.12 + (i / 10) * PI * 1.24;
        dot(g, C(a) * 33, -94 + S(a) * 33, 7, '#fff');
      }
      face(g, 2, -92, 10, 13, m, t);
      mouth(g, 2, -74, 9, m);
      poly(g, [-4, -73, 3, -73, 0, -66], '#fff', INK, 2);
    });
  },
  rime(g, t, m) {
    glow(g, 0, -110, 130, '#cfeeff', 0.45);
    gown(g, 20, 66, -92, 0, '#8fc4ea');
    for (let i = 0; i < 6; i++) shape(g, P2(`M${-54 + i * 22} -4l8 -26l8 26z`), '#fff', '#5f94c0', 3);
    for (const [x, y] of [
      [-22, -34],
      [12, -46],
      [30, -24],
      [-4, -66],
    ])
      star(g, x, y, 6, '#fff', null, 6, 0.4);
    arm(g, -20, -82, -52, -62, '#eaf6ff', 8);
    arm(g, 20, -82, 48, -106 + S(t * 2) * 3, '#eaf6ff', 8);
    at(g, 54, -118 + S(t * 2) * 3, () => {
      shape(g, 'M0 14C-26 0-24-28 0-34C24-28 26 0 0 14Z', '#fff', INK, 4);
      for (const x of [-10, 0, 10]) seg(g, 0, 10, x, -26, '#8fc4ea', 3);
    });
    for (const d of [-1, 1])
      for (let i = 0; i < 4; i++)
        at(
          g,
          d * 26,
          -128 + i * 14,
          () => poly(g, [0, -5, 34 - i * 5, -10 + i * 4, 0, 6], '#bfe4fa', INK, 3.5),
          d < 0 ? PI + (1.5 - i) * -0.26 : (1.5 - i) * -0.26,
        );
    shape(g, 'M-28-96C-38-150 38-150 28-96C16-84-16-84-28-96Z', '#eaf6ff', INK, 5);
    shape(g, 'M-34-124C-40-186 40-186 34-124C24-142 8-146-2-134C-12-146-26-140-34-124Z', '#7f9fe0', INK, 5);
    for (const [x, h] of [
      [-22, 22],
      [0, 34],
      [22, 22],
    ])
      poly(g, [x - 8, -160, x, -168 - h, x + 8, -160], '#dff4ff', INK, 4);
    face(g, 0, -114, 9, 13, m === 'ok' ? 'cross' : m, t);
    mouth(g, 0, -98, 7, m);
    for (const d of [-1, 1]) dot(g, d * 30, -100, 5, '#dff4ff', INK, 2.5);
  },
  snowman(g, t, m) {
    oval(g, 0, -28, 38, 32, '#fff', INK, 5);
    oval(g, 0, -78, 27, 25, '#fff', INK, 5);
    for (const y of [-44, -28, -12]) dot(g, 3, y, 4, INK);
    for (const d of [-1, 1]) shape(g, P2(`M${d * 32} -40L${d * 60} -62M${d * 50} -54L${d * 62} -46`), null, INK, 5);
    face(g, 2, -84, 7, 10, m, t);
    poly(g, [6, -78, 32, -72, 6, -70], '#ff8f3d', INK, 3.5);
    rr(g, -21, -128, 42, 30, 4, '#3a3050', INK, 4);
    rr(g, -33, -102, 66, 9, 4, '#3a3050', INK, 4);
    seg(g, -20, -106, 20, -106, '#e8304a', 6);
  },
  /* ---------- the forge ---------- */
  suds(g, t, m) {
    for (let i = 0; i < 6; i++) dot(g, -44 + i * 18, -10 + (i % 2) * 4, 15, '#fff', '#8fb8d0', 3);
    gown(g, 34, 48, -84, -8, '#fff');
    for (const y of [-62, -42, -24]) seg(g, -34, y, 34, y, '#e0eef5', 5);
    arm(g, -34, -70, -52, -44, '#c79a7a', 12);
    arm(g, 34, -70, 58, -84 + S(t * 3) * 4, '#c79a7a', 12);
    seg(g, 60, -84 + S(t * 3) * 4, 60, -132 + S(t * 3) * 4, '#c98f55', 6);
    rr(g, 50, -152 + S(t * 3) * 4, 21, 26, 6, '#ffe08a', INK, 4);
    oval(g, 0, -112, 38, 32, '#c79a7a', INK, 5);
    shape(g, 'M-38-120C-50-168 50-168 38-120C16-138-16-138-38-120Z', '#ff9fc0', INK, 5);
    dot(g, 0, -162, 17, '#ff9fc0', INK, 5);
    for (const [x, y] of [
      [-20, -140],
      [10, -146],
    ])
      dot(g, x, y, 5, '#fff');
    oval(g, 0, -98, 22, 13, '#f0d5c0', INK, 3.5);
    oval(g, 0, -104, 8, 6, INK);
    face(g, 0, -118, 8.5, 15, m === 'ok' ? 'sleep' : m, t);
    mouth(g, 0, -96, 8, m);
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.3 + i / 3) % 1;
      g.save();
      g.globalAlpha = 1 - u;
      dot(g, -46 + S(i * 5 + u * 4) * 12, -20 - u * 90, 6 + i * 2, null, '#fff', 3);
      g.restore();
    }
  },
  soot(g, t, m) {
    for (let i = 0; i < 13; i++)
      at(g, 0, -46, () => poly(g, [-6, -30, 0, -52 - S(t * 3 + i) * 3, 6, -30], '#3a3444', INK, 3), (i / 13) * TAU);
    dot(g, 0, -46, 36, '#4a4458', INK, 5);
    for (const [x, y, r] of [
      [-18, -28, 7],
      [16, -24, 5],
      [-10, -66, 5],
    ])
      dot(g, x, y, r, '#2f2a3a');
    feet(g, 14, '#8f5a34');
    arm(g, 32, -44, 52, -58, '#4a4458', 7);
    seg(g, 54, 0, 54, -118, INK, 8);
    seg(g, 54, 0, 54, -118, '#a8703a', 4);
    for (let i = 0; i < 9; i++) at(g, 54, -124, () => seg(g, 0, 0, 0, -20, INK, 4), -1.6 + i * 0.4);
    face(g, 2, -52, 11, 14, m, t);
    mouth(g, 2, -32, 9, m);
    at(
      g,
      -4,
      -80,
      () => {
        oval(g, 0, 0, 30, 9, '#6b4a3a', INK, 4.5);
        shape(g, 'M-20-2C-20-26 20-26 20-2Z', '#6b4a3a', INK, 4.5);
      },
      -0.12,
    );
  },
  rivet(g, t, m) {
    const j = S(t * 4) * 2;
    for (const d of [-1, 1]) {
      rr(g, d * 18 - 11, -34, 22, 34, 5, '#7f8b9a', INK, 4.5);
      rr(g, d * 18 - 15, -10, 30, 11, 4, '#4f5b6c', INK, 4);
    }
    rr(g, -38, -100 + j, 76, 70, 12, '#c98f55', INK, 5.5);
    for (const [x, y] of [
      [-29, -91],
      [29, -91],
      [-29, -40],
      [29, -40],
    ])
      dot(g, x, y + j, 4, '#ffe08a', INK, 2.5);
    dot(g, 0, -64 + j, 17, '#fff3cf', INK, 4);
    seg(g, 0, -64 + j, C(t * 2) * 11, -64 + j + S(t * 2) * 11, '#e8304a', 4);
    for (const d of [-1, 1]) {
      seg(g, d * 38, -86 + j, d * 60, -56 - j, INK, 17);
      seg(g, d * 38, -86 + j, d * 60, -56 - j, '#7f8b9a', 9);
      shape(g, P2(`M${d * 60 - 11} ${-54 - j}a12 12 0 1 1 22 0l-6 -4a6 6 0 1 0 -10 0z`), '#7f8b9a', INK, 4);
    }
    rr(g, -28, -148 + j, 56, 44, 9, '#a8b4c4', INK, 5.5);
    rr(g, -21, -138 + j, 42, 20, 7, '#2a2438', INK, 3.5);
    for (const d of [-1, 1]) dot(g, d * 10, -128 + j, 5.5, m === 'cross' ? '#ff5f4a' : m === 'sad' ? '#5fb0f0' : '#ffe45e');
    for (let i = 0; i < 4; i++) seg(g, -12 + i * 8, -112 + j, -12 + i * 8, -107 + j, INK, 3);
    seg(g, 0, -148 + j, 0, -164 + j, INK, 5);
    dot(g, 0, -168 + j, 7, S(t * 5) > 0 ? '#ff5f4a' : '#8f2a2a', INK, 3.5);
    at(g, -46, -70 + j, () => {
      seg(g, 0, 0, -16, 0, INK, 6);
      for (const d of [-1, 1]) oval(g, -20, d * 9 * C(t * 2), 5, 8, '#ffe08a', INK, 3);
    });
  },
  bella(g, t, m) {
    const b = 1 + S(t * 2) * 0.05;
    feet(g, 20, '#5a3a24');
    at(
      g,
      0,
      -58,
      () => {
        dot(g, 0, 0, 50, '#5fb8b0', INK, 5);
        for (let i = 0; i < 10; i++)
          at(
            g,
            C((i / 10) * TAU) * 49,
            S((i / 10) * TAU) * 49,
            () => poly(g, [-5, 4, 0, -10, 5, 4], '#3f8f88', INK, 3),
            (i / 10) * TAU + PI / 2,
          );
      },
      0,
      b,
    );
    shape(g, 'M-30-88L-36-14H36L30-88Z', '#8f5a34', INK, 4.5);
    rr(g, -16, -46, 32, 20, 4, '#a8703a', INK, 3.5);
    arm(g, -48, -58, -64, -36, '#5fb8b0', 8);
    arm(g, 48, -60, 62, -78, '#5fb8b0', 8);
    seg(g, 46, -72, 104, -104, INK, 9);
    seg(g, 46, -72, 104, -104, '#c9d2dc', 4);
    glow(g, 114, -110, 34, '#ffb03d', 0.8);
    oval(g, 114, -110, 15 + S(t * 3) * 2, 13, '#ffb03d', INK, 4);
    face(g, 4, -96, 11, 17, m, t);
    for (const d of [-1, 1]) rr(g, 4 + d * 17 - 14, -138, 28, 18, 7, '#8fe0ff', INK, 4);
    seg(g, -30, -128, 36, -128, INK, 4);
    mouth(g, 6, -74, 9, m);
    band(g, 0, -112, 40, '#e8a33f');
  },
  flint(g, t, m) {
    feet(g, 16, '#3a3444');
    gown(g, 30, 38, -80, -10, '#6f7f5a');
    arm(g, -30, -64, -46, -36, '#d9b8a0');
    arm(g, 30, -64, 50, -60, '#d9b8a0');
    at(
      g,
      54,
      -62,
      () => {
        seg(g, 0, 34, 0, -44, INK, 9);
        seg(g, 0, 34, 0, -44, '#c98f55', 4);
        shape(g, 'M-34-36C-14-56 14-56 34-36C14-44-14-44-34-36Z', '#a8b4c4', INK, 4);
      },
      0.12,
    );
    dot(g, 0, -100, 31, '#d9b8a0', INK, 5);
    for (const d of [-1, 1]) dot(g, d * 30, -98, 13, '#e8ecf2', INK, 4);
    shape(g, 'M-36-108C-36-154 36-154 36-108Z', '#ffc93d', INK, 5);
    rr(g, -42, -114, 84, 10, 5, '#ffc93d', INK, 4);
    dot(g, 4, -130, 11, '#fff8d0', INK, 4);
    glow(g, 4, -130, 44, '#fff3a8', 0.7);
    for (const d of [-1, 1]) dot(g, 2 + d * 13, -96, 12, null, '#8f5fd0', 3.5);
    face(g, 2, -96, 8, 13, m === 'ok' ? 'cross' : m, t);
    mouth(g, 2, -78, 9, m);
    at(g, 0, -62, () => {
      dot(g, 0, 0, 7, null, '#ffd23f', 4);
      seg(g, 0, 6, 0, 20, '#ffd23f', 4);
      seg(g, 0, 18, 7, 18, '#ffd23f', 4);
    });
  },
  tock(g, t, m) {
    for (let i = 0; i < 6; i++) {
      const d = i < 3 ? -1 : 1,
        n = i % 3;
      poly(g, [d * 34, -30, d * (58 + n * 10), -40 + n * 14 + S(t * 4 + i) * 3, d * (62 + n * 9), 0], null, INK, 10, true);
      poly(g, [d * 34, -30, d * (58 + n * 10), -40 + n * 14 + S(t * 4 + i) * 3, d * (62 + n * 9), 0], null, '#a8703a', 5, true);
    }
    shape(g, 'M-74-20C-84-110-46-140 0-140C46-140 84-110 74-20C40-4-40-4-74-20Z', '#8f6038', INK, 6);
    shape(g, 'M-52-28C-56-90-30-112 0-112C30-112 56-90 52-28', null, '#6b4422', 7);
    gown(g, 30, 40, -70, -12, '#e8dcc0');
    for (const [x, y, k] of [
      [-16, -36, '#ffd23f'],
      [8, -48, '#a8b4c4'],
      [18, -28, '#e8a33f'],
    ]) {
      for (let i = 0; i < 6; i++) at(g, x, y, () => rr(g, -2.5, -11, 5, 5, 1, k, INK, 2), (i / 6) * TAU + t);
      dot(g, x, y, 7, k, INK, 2.5);
    }
    arm(g, -34, -74, -58, -84 + S(t * 5) * 5, '#c99a6a', 9);
    arm(g, 34, -74, 58, -90, '#c99a6a', 9);
    at(
      g,
      62,
      -98,
      () => {
        seg(g, 0, 12, 0, -28, INK, 8);
        rr(g, -16, -44, 32, 20, 4, '#a8b4c4', INK, 4);
      },
      0.2 + S(t * 5) * 0.12,
    );
    dot(g, 0, -106, 33, '#c99a6a', INK, 5);
    for (const d of [-1, 1]) {
      dot(g, d * 15, -112, 17, '#5a4a3a', INK, 4.5);
      dot(g, d * 15, -112, 12, '#d9f4ff', INK, 3);
    }
    face(g, 0, -112, 8, 15, m === 'ok' ? 'wow' : m, t);
    moustache(g, 0, -88, 1.15);
    for (const d of [-1, 0, 1]) shape(g, P2(`M${d * 10} -138Q${d * 26} -158 ${d * 20 + 6} -170`), null, INK, 5);
  },
  /* ---------- the park ---------- */
  pip(g, t, m) {
    feet(g, 12);
    shirt(g, 23, -64, -8, '#e8304a', '#fff');
    arm(g, -23, -50, -40, -58 + S(t * 4) * 5, '#ffd9b0');
    arm(g, 23, -50, 40, -40, '#ffd9b0');
    for (let i = 0; i < 3; i++)
      at(g, -46, -72 + S(t * 4) * 5, () => rr(g, -9, -18, 18, 26, 3, ['#ffd23f', '#7fe0c0', '#ff9fc0'][i], INK, 3), -0.4 + i * 0.4);
    dot(g, 0, -92, 31, '#ffd9b0', INK, 5);
    shape(g, 'M-34-104C-36-128 36-128 34-104L46-98H-34Z', '#e8304a', INK, 4.5);
    rr(g, -31, -112, 62, 11, 4, '#fff', INK, 3.5);
    face(g, 2, -90, 9.5, 13, m, t);
    for (const d of [-1, 1]) oval(g, 2 + d * 20, -78, 5, 3.5, '#ff8f8f');
    mouth(g, 2, -74, 9, m);
  },
  duke(g, t, m) {
    feet(g, 15, '#2a2440');
    gown(g, 24, 28, -96, -10, '#2f8f8a');
    for (let i = 0; i < 4; i++) seg(g, -20 + i * 13, -92, -22 + i * 15, -14, '#247470', 5);
    arm(g, -24, -80, -44, -58, '#f2c5a0');
    arm(g, 24, -80, 46, -96 + S(t * 3) * 3, '#f2c5a0');
    for (let i = 0; i < 4; i++) oval(g, 50, -112 + i * 7 + S(t * 3) * 3, 20, 7, null, ['#ff5f7a', '#ffd23f', '#5fd0a8', '#8f7fe8'][i], 5.5);
    poly(g, [-15, -94, 0, -84, 15, -94, 15, -76, 0, -84, -15, -76], '#ffd23f', INK, 3.5);
    shape(g, 'M-24-98C-32-150 32-150 24-98C12-88-12-88-24-98Z', '#f2c5a0', INK, 5);
    face(g, 0, -120, 9, 12, m, t);
    shape(g, 'M-24-104C-14-116-4-112 0-108C4-112 14-116 24-104C12-100 4-102 0-102C-4-102-12-100-24-104Z', '#3a2a24');
    if (m === 'wow') mouth(g, 0, -98, 7, m);
    rr(g, -38, -146, 76, 9, 4, '#f5e2a8', INK, 4);
    rr(g, -23, -168, 46, 24, 4, '#f5e2a8', INK, 4.5);
    seg(g, -21, -150, 21, -150, '#e8304a', 7);
  },
  peggy(g, t, m) {
    feet(g, 17, '#d9304f');
    gown(g, 26, 42, -82, -10, '#ffd23f');
    for (const x of [-26, -9, 9, 26]) seg(g, x * 0.75, -78, x * 1.2, -14, '#fff', 6);
    shape(g, 'M-20-64H20L26-18H-26Z', '#fff', INK, 3.5);
    arm(g, -26, -68, -44, -50, '#e8b0d0');
    arm(g, 26, -68, 46, -72, '#e8b0d0');
    at(g, 50, -78, () => {
      poly(g, [-14, -10, 14, -10, 10, 20, -10, 20], '#e8304a', INK, 4);
      seg(g, 0, -8, 0, 18, '#fff', 6);
      for (let i = 0; i < 6; i++) dot(g, -11 + i * 4.5, -14 - (i % 2) * 6 - Math.abs(S(t * 5 + i)) * 5, 7, '#fff6d8', INK, 2.5);
    });
    for (const d of [-1, 1]) for (let i = 0; i < 4; i++) dot(g, d * (31 + i * 1.5), -122 + i * 12, 12, '#fff3cf', INK, 3);
    dot(g, 0, -108, 32, '#e8b0d0', INK, 5);
    for (let i = 0; i < 6; i++) dot(g, -28 + i * 11, -134 - S((i / 5) * PI) * 9, 13, '#fff3cf', INK, 3);
    face(g, 2, -106, 10, 14, m, t);
    for (const d of [-1, 1]) dot(g, 2 + d * 21, -93, 6, '#ff6f9a');
    mouth(g, 2, -88, 11, m);
  },
  mo(g, t, m) {
    const j = S(t * 3) * 3;
    for (const d of [-1, 1]) rr(g, d * 14 - 9, -30, 18, 30, 5, '#ff9f8a', INK, 4.5);
    shape(g, 'M-58-104C-60-60-28-36-22-20H22C28-36 60-60 58-104C30-122-30-122-58-104Z', '#ff9f8a', INK, 5.5);
    shape(g, 'M-30-112L-20-60C-30-40-22-24-20-20H20C22-24 30-40 20-60L30-112C22-104 16-84 0-84C-16-84-22-104-30-112Z', '#2f2a50', INK, 4.5);
    for (const d of [-1, 1]) {
      seg(g, d * 56, -100, d * 82, -128 + j, INK, 30);
      seg(g, d * 56, -100, d * 82, -128 + j, '#ff9f8a', 20);
      seg(g, d * 82, -128 + j, d * 74, -166 + j, INK, 24);
      seg(g, d * 82, -128 + j, d * 74, -166 + j, '#ff9f8a', 14);
    }
    seg(g, -104, -176 + j, 104, -176 + j, INK, 10);
    seg(g, -104, -176 + j, 104, -176 + j, '#c9d2dc', 5);
    for (const d of [-1, 1]) {
      dot(g, d * 108, -176 + j, 25, '#3a4456', INK, 5);
      oval(g, d * 108 - 7, -184 + j, 6, 4, '#fff6');
    }
    dot(g, 0, -132, 25, '#ff9f8a', INK, 5);
    for (const d of [-1, 1]) shape(g, P2(`M${d * 10} -152q${d * 14} -18 ${d * 30} -14`), null, INK, 4);
    face(g, 0, -138, 8, 11, m, t);
    shape(g, 'M-24-120C-26-128-14-130 0-124C14-130 26-128 24-120C12-114 4-120 0-119C-4-120-12-114-24-120Z', '#3a2a24', INK, 2.5);
  },
  // Which of them is the reflection? Neither of them will say.
  mimi(g, t, m) {
    for (const d of [-1, 1])
      at(
        g,
        d * 30,
        0,
        () => {
          feet(g, 8, '#fff');
          gown(g, 14, 24, -66, -8, '#5fd0c8');
          for (const y of [-26, -42]) seg(g, -18, y, 18, y, '#fff', 4);
          arm(g, -14, -56, -30, -80 + S(t * 3) * 4, '#ffe0c5', 6);
          arm(g, 14, -56, 24, -36, '#ffe0c5', 6);
          dot(g, 0, -88, 24, '#ffe0c5', INK, 4.5);
          shape(g, 'M-26-86C-32-126 32-126 26-86C18-104-4-108-26-86Z', '#ff8f3d', INK, 4.5);
          shape(g, 'M-22-104L-48-116L-40-94Z', '#ff8f3d', INK, 4);
          face(g, 3, -86, 8, 10, m, t);
          mouth(g, 3, -73, 7, m);
        },
        0,
        d,
        1,
      );
    seg(g, 0, 0, 0, -128, '#ffffff', 3);
  },
  maybe(g, t, m) {
    gown(g, 22, 50, -80, -6, '#5a3f8f');
    for (const [x, y] of [
      [-24, -26],
      [6, -40],
      [26, -22],
      [-6, -60],
    ])
      star(g, x, y, 6, '#ffe45e', null, 5, 0.45);
    glow(g, 0, -34, 60, '#8fffe0', 0.6);
    dot(g, 0, -34, 23, '#c5fff0', INK, 4.5);
    shape(g, P2(`M-14 -34q7 ${-10 + S(t * 2) * 6} 14 0t14 0`), null, '#5fd0b8', 4);
    dot(g, -8, -43, 5, '#fff');
    arm(g, -22, -66, -34, -40, '#8fc0a0', 7);
    arm(g, 22, -66, 34, -40, '#8fc0a0', 7);
    shape(g, 'M-28-84C-38-136 38-136 28-84C16-72-16-72-28-84Z', '#8fc0a0', INK, 5);
    shape(
      g,
      'M-32-104C-42-156 42-156 32-104C46-90 40-66 34-58C36-80 30-96 24-106C10-116-10-116-24-106C-30-96-36-80-34-58C-40-66-46-90-32-104Z',
      '#d9304f',
      INK,
      5,
    );
    for (let i = 0; i < 5; i++) dot(g, -24 + i * 12, -113 - S((i / 4) * PI) * 5, 4.5, '#ffd23f', INK, 2);
    face(g, 0, -94, 9, 13, m === 'ok' ? 'sleep' : m, t);
    dot(g, 0, -112, 6, '#8fffe0', INK, 2.5);
    mouth(g, 0, -78, 7, m);
    for (const d of [-1, 1]) dot(g, d * 29, -78, 6, null, '#ffd23f', 3.5);
  },
  garibaldi(g, t, m) {
    const j = S(t * 2) * 3;
    feet(g, 17, INK);
    rr(g, -20, -44, 40, 34, 4, '#fff', INK, 4.5);
    shape(g, 'M-46-120C-50-60-42-30-60-14L-22-30L0-50L22-30L60-14C42-30 50-60 46-120Z', '#d9203f', INK, 5.5);
    shape(g, 'M-16-120L0-54L16-120Z', '#fff', INK, 4);
    for (const y of [-100, -84, -68]) dot(g, 0, y, 3.5, '#ffd23f', INK, 2);
    for (const d of [-1, 1]) {
      shape(g, P2(`M${d * 46} -118L${d * 22} -112L${d * 24} -96L${d * 44} -98Z`), '#ffd23f', INK, 3.5);
    }
    arm(g, -46, -104, -76, -126 + j, '#ff8f1f', 13);
    arm(g, 46, -104, 74, -84, '#ff8f1f', 13);
    seg(g, 76, -84, 100, -128, INK, 7);
    seg(g, 98, -126, 104, -136, '#fff', 7);
    at(
      g,
      -82,
      -142 + j,
      () => {
        rr(g, -20, -22, 40, 32, 5, INK);
        rr(g, -32, 6, 64, 9, 4, INK);
        seg(g, -18, 2, 18, 2, '#ffd23f', 6);
      },
      -0.3,
    );
    shape(g, 'M-44-122C-58-180-24-204 6-204C42-202 56-170 44-122C24-108-24-108-44-122Z', '#ff8f1f', INK, 6);
    shape(g, 'M-20-200C-22-226 8-232 24-222C14-216 22-206 26-198Z', '#ff8f1f', INK, 5);
    for (const d of [-1, 1]) shape(g, P2(`M${d * 44} -160L${d * 72} -178L${d * 66} -148L${d * 46} -140Z`), '#ffb03d', INK, 4.5);
    face(g, 4, -164, 12, 18, m, t);
    shape(
      g,
      P2(`M4 -142C-10 -154 -34 -150 -46 ${-166 + j}C-46 -138 -20 -128 4 -136C28 -128 54 -138 54 ${-166 + j}C42 -150 18 -154 4 -142Z`),
      INK,
    );
    mouth(g, 4, -128, 12, m);
  },
  /* ---------- the castle ---------- */
  drowse(g, t, m) {
    const b = S(t * 1.2) * 3;
    gown(g, 34, 58, -92, -4, '#4a5a9a');
    for (let i = 0; i < 5; i++) star(g, -34 + i * 17, -28 - (i % 2) * 22, 6, '#ffe9a8', null, 5, 0.45);
    collar(g, -92, 34, 7, '#fff');
    arm(g, -36, -74, -58, -52, '#a8b0d0', 10);
    arm(g, 36, -74, 54, -58, '#a8b0d0', 10);
    rr(g, 44, -66, 34, 26, 9, '#fff', INK, 4);
    seg(g, -60, -6, -60, -108, INK, 8);
    dot(g, -60, -112, 11, '#ffd23f', INK, 4);
    shape(
      g,
      P2(`M-38 ${-100 + b}C-48 ${-150 + b} 48 ${-150 + b} 38 ${-100 + b}C22 ${-84 + b} -22 ${-84 + b} -38 ${-100 + b}Z`),
      '#a8b0d0',
      INK,
      5.5,
    );
    shape(
      g,
      P2(
        `M-38 ${-122 + b}C-34 ${-172 + b} 24 ${-176 + b} 74 ${-122 + b}C50 ${-134 + b} 30 ${-134 + b} 38 ${-118 + b}C14 ${-130 + b} -14 ${-130 + b} -38 ${-122 + b}Z`,
      ),
      '#7f6fe0',
      INK,
      5,
    );
    dot(g, 76, -118 + b, 10, '#fff', INK, 4);
    face(g, 0, -110 + b, 11, 17, m === 'ok' ? 'sleep' : m, t);
    mouth(g, 0, -94 + b, 8, m);
    for (let i = 0; i < 2; i++) {
      const u = (t * 0.35 + i / 2) % 1;
      g.save();
      g.globalAlpha = S(u * PI);
      at(g, 46 + u * 26, -146 - u * 40, () => shape(g, 'M-7-7H7L-7 7H7', null, '#fff', 4.5), 0, 0.7 + u * 0.6);
      g.restore();
    }
  },
  pin(g, t, m) {
    gown(g, 22, 60, -84, 0, '#3f8f5a');
    for (let i = 0; i < 5; i++) star(g, -40 + i * 20, -16 - (i % 2) * 18, 7, '#ffb0d0', INK, 5, 0.6);
    arm(g, -22, -70, -46, -52, '#7fc48a', 7);
    arm(g, 22, -70, 48, -76, '#7fc48a', 7);
    at(g, 56, -84, () => {
      for (const d of [-1, 1])
        at(
          g,
          0,
          0,
          () => (dot(g, 0, 16, 7, null, INK, 5), shape(g, 'M-3 8L0-26L4 8Z', '#c9d2dc', INK, 3)),
          d * (0.3 + Math.abs(S(t * 3)) * 0.25),
        );
    });
    for (let i = 0; i < 11; i++)
      at(
        g,
        0,
        -112,
        () => {
          seg(g, 0, -30, 0, -58, INK, 4);
          dot(g, 0, -60, 6, ['#ff6f8f', '#ffd23f', '#8fd0ff'][i % 3], INK, 3);
        },
        -1.75 + i * 0.35,
      );
    dot(g, 0, -108, 35, '#7fc48a', INK, 5.5);
    for (const [x, y] of [
      [-22, -126],
      [0, -134],
      [24, -124],
    ])
      seg(g, x, y, x * 1.1, y - 8, INK, 3.5);
    face(g, 2, -108, 10, 15, m === 'ok' ? 'cross' : m, t);
    mouth(g, 2, -88, 7, m);
    collar(g, -76, 22, 6, '#ffb0d0');
  },
  scorch(g, t, m) {
    feet(g, 20, INK);
    shape(g, 'M-50-96C-62-40-44-12 0-12C44-12 62-40 50-96Z', '#fff', INK, 5.5);
    for (const [x, y, c] of [
      [-22, -40, '#e8703a'],
      [18, -58, '#8f5a34'],
      [6, -28, '#d9304f'],
    ])
      dot(g, x, y, 6, c);
    arm(g, -50, -82, -72, -58, '#e8604f', 12);
    arm(g, 50, -82, 72, -92 + S(t * 4) * 4, '#e8604f', 12);
    at(g, 76, -98 + S(t * 4) * 4, () => {
      seg(g, 0, 8, 22, -14, INK, 9);
      oval(g, 40, -26, 24, 9, '#4a4458', INK, 4.5, -0.2);
      for (let i = 0; i < 3; i++)
        shape(g, P2(`M${28 + i * 11} -32c-8 -14 4 -18 ${S(t * 8 + i) * 3} -30c12 12 14 20 6 30z`), i % 2 ? '#ffd23f' : '#ff8f2e', INK, 3);
    });
    oval(g, 0, -118, 42, 34, '#e8604f', INK, 5.5);
    for (const [x, y, r] of [
      [-28, -160, 19],
      [0, -172, 23],
      [28, -160, 19],
    ])
      dot(g, x, y, r, '#fff', INK, 4.5);
    rr(g, -34, -154, 68, 20, 4, '#fff', INK, 4.5);
    face(g, 0, -120, 11, 17, m === 'ok' ? 'cross' : m, t);
    moustache(g, 0, -100, 1.1, '#3a2a24');
    if (m === 'wow') mouth(g, 0, -92, 9, m);
  },
  missh(g, t, m) {
    gown(g, 20, 34, -98, -4, '#8f3f5a');
    seg(g, 0, -92, 0, -10, '#6f2a42', 4);
    for (const y of [-80, -62, -44]) dot(g, 0, y, 3.5, '#ffe9a8', INK, 2);
    arm(g, -20, -84, -36, -52, '#d9c5a0', 6);
    at(
      g,
      -40,
      -50,
      () => {
        rr(g, -17, -14, 34, 24, 3, '#3f6fae', INK, 4);
        seg(g, 0, -13, 0, 9, '#fff', 3);
      },
      -0.2,
    );
    shape(g, 'M-23-100C-32-152 32-152 23-100C12-88-12-88-23-100Z', '#d9c5a0', INK, 5);
    shape(g, 'M-26-122C-30-158 30-158 26-122C14-138-14-138-26-122Z', '#8f8fa0', INK, 4.5);
    dot(g, 0, -158, 14, '#8f8fa0', INK, 4.5);
    seg(g, -16, -164, 18, -152, '#ffd23f', 4);
    for (const d of [-1, 1]) dot(g, d * 13, -116, 12, '#fff8', INK, 3.5);
    face(g, 0, -116, 8, 13, m === 'ok' ? 'cross' : m, t);
    oval(g, 0, -98, 4, 4, '#7a2f3f');
    seg(g, 20, -84, 32, -66, INK, 12);
    seg(g, 32, -66, 6, -92, INK, 12);
    seg(g, 20, -84, 32, -66, '#d9c5a0', 6);
    seg(g, 32, -66, 6, -92, '#d9c5a0', 6);
  },
  // A mirror, and somebody in it who is not quite right.
  glass(g, t, m) {
    rr(g, -62, -20, 124, 20, 6, '#b0803a', INK, 5.5);
    shape(g, 'M-58-18V-140C-58-206 58-206 58-140V-18Z', '#e0b050', INK, 6);
    shape(g, 'M-45-24V-138C-45-190 45-190 45-138V-24Z', '#8fb8d0', INK, 4.5);
    glow(g, 0, -100, 80, '#dff4ff', 0.6);
    g.save();
    g.clip(P2('M-45-24V-138C-45-190 45-190 45-138V-24Z'));
    g.globalAlpha *= 0.8;
    const w = S(t * 1.6) * 4;
    shape(g, P2(`M-26 -20C-40 -60 -40 -150 ${w} -152C40 -150 40 -60 26 -20Z`), '#5f4f8f');
    shape(g, P2(`M-18 -20C-22 -60 -18 -74 ${w * 0.6} -76C18 -74 22 -60 18 -20Z`), '#6fa0a8');
    dot(g, w, -108, 25, '#a8b0c8');
    shape(g, P2(`M${w - 27} -108C${w - 24} -146 ${w + 24} -146 ${w + 27} -108C${w + 10} -128 ${w - 10} -128 ${w - 27} -108Z`), '#5f4f8f');
    g.restore();
    face(g, w, -106, 8, 11, m === 'ok' ? 'cross' : m, t);
    mouth(g, w, -92, 7, m === 'ok' ? 'ok' : m);
    seg(g, -34, -60, -8, -140, '#ffffff88', 9);
    seg(g, -14, -46, 6, -108, '#ffffff66', 5);
    for (const [x, y] of [
      [0, -196],
      [-52, -156],
      [52, -156],
    ])
      star(g, x, y, 10, '#ffe9a8', INK, 5, 0.5);
  },
  grandfather(g, t, m) {
    pal(g, 'grandclockle', 0, 0, 0.72, 1, { t, mood: m });
  },
  king(g, t, m) {
    const b = S(t * 1.4) * 2;
    gown(g, 30, 78, -92, 0, '#7a2f5a');
    for (let i = 0; i < 8; i++) dot(g, -70 + i * 20, -6, 12, '#fff', INK, 3.5);
    for (let i = 0; i < 8; i++) dot(g, -70 + i * 20, -5, 3, INK);
    shape(g, 'M-10-90L-16-14H16L10-90Z', '#ffe9a8', INK, 3.5);
    arm(g, -30, -78, -60, -56, '#f2d9c0', 9);
    arm(g, 30, -78, 78, -70, '#f2d9c0', 9);
    seg(g, 82, 0, 82, -120, INK, 9);
    seg(g, 82, 0, 82, -120, '#ffd23f', 4);
    at(g, 82, -134, () => {
      shape(g, 'M-13-15H13L-13 13H13Z', '#d9f4ff', INK, 4);
      dot(g, 0, 8, 4, '#ffd23f');
      seg(g, -17, -17, 17, -17, INK, 7);
      seg(g, -17, 15, 17, 15, INK, 7);
    });
    // He lives in his shell, and it has grown with him, one room for each year.
    at(g, -10, -148 + b, () => {
      shape(g, 'M30 26C40-40-6-84-60-66C-106-50-104 14-62 30C-30 42 6 40 30 26Z', '#f2e2d0', INK, 6);
      for (let i = 0; i < 6; i++)
        shape(
          g,
          P2(`M${22 - i * 15} ${-16 - S(i * 0.6) * 34}Q${4 - i * 13} ${-8} ${14 - i * 13} ${26 + S(i * 0.5) * 6}`),
          null,
          '#c0563f',
          8,
        );
      shape(g, 'M-34 18C-66 22-80-22-52-36C-30-44-14-22-30-8C-40-2-50-12-44-20', null, INK, 5);
    });
    for (let i = 0; i < 5; i++)
      shape(g, P2(`M${-4 + i * 9} ${-100 + b}q${-8 + i * 4} 16 ${-6 + i * 5 + S(t * 2 + i) * 4} 32`), null, INK, 12);
    for (let i = 0; i < 5; i++)
      shape(g, P2(`M${-4 + i * 9} ${-100 + b}q${-8 + i * 4} 16 ${-6 + i * 5 + S(t * 2 + i) * 4} 32`), null, '#f2d9c0', 6);
    oval(g, 16, -122 + b, 31, 28, '#f2d9c0', INK, 5.5);
    for (const d of [-1, 1]) shape(g, P2(`M${16 + d * 14 - 11} ${-141 + b}q10 -8 23 ${d * 2}`), null, '#fff', 7);
    face(g, 18, -124 + b, 9, 14, m === 'ok' ? 'sad' : m, t);
    if (m === 'wow' || m === 'sad') mouth(g, 18, -106 + b, 7, m);
    at(g, 14, -152 + b, () => shape(g, 'M-24 6L-30-24L-14-8L0-32L14-8L30-24L24 6C10 0-10 0-24 6Z', '#ffd23f', INK, 4.5), 0.08);
  },
};
export const TALL2 = {
  bo: 145,
  sleet: 170,
  bjorn: 172,
  fiddlers: 135,
  flurry: 135,
  rime: 205,
  snowman: 130,
  suds: 180,
  soot: 110,
  rivet: 175,
  bella: 150,
  flint: 150,
  tock: 172,
  pip: 126,
  duke: 172,
  peggy: 156,
  mo: 200,
  mimi: 118,
  maybe: 145,
  garibaldi: 230,
  drowse: 172,
  pin: 175,
  scorch: 196,
  missh: 172,
  glass: 195,
  grandfather: 185,
  king: 222,
};
