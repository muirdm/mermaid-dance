// Everybody who can talk. They stand on 0, 0 and are about as tall as a mermaid, except for the ones who are not.
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star, eyes, smile } from '../two/look.js';
import { FACES2, TALL2 } from './folk2.js';
const S = Math.sin,
  C = Math.cos,
  P2 = (s) => new Path2D(s);
export const hat = (g, x, y, k, c = '#2f2a50', skull = true, rot = 0) =>
  at(
    g,
    x,
    y,
    () => {
      shape(g, 'M-44 0C-50-22-30-44 0-44C30-44 50-22 44 0C24-10-24-10-44 0Z', c, INK, 4.5 / k);
      shape(g, 'M-44 0C-24-12 24-12 44 0', null, '#ffd23f', 4);
      if (skull) {
        dot(g, 0, -26, 8, '#fff');
        rr(g, -4.5, -21, 9, 7, 2, '#fff');
        for (const d of [-1, 1]) dot(g, d * 3, -27, 2, INK);
      }
    },
    rot,
    k,
  );
export const band = (g, x, y, w, c) => {
  shape(
    g,
    P2(
      `M${x - w} ${y}C${x - w} ${y - w * 0.95} ${x + w} ${y - w * 0.95} ${x + w} ${y}C${x + w * 0.4} ${y - 10} ${x - w * 0.4} ${y - 10} ${x - w} ${y}Z`,
    ),
    c,
    INK,
    4,
  );
  shape(g, P2(`M${x - w + 2} ${y - 2}l-16 6l4 -14l-10 -6l18 -2`), c, INK, 3.5);
  for (const [a, b] of [
    [-0.4, -0.45],
    [0.1, -0.55],
    [0.5, -0.35],
  ])
    dot(g, x + a * w, y + b * w, 2.8, '#fff');
};
export const shirt = (g, w, y0, y1, c, stripe) => {
  const P = P2(`M${-w} ${y1}C${-w - 4} ${(y0 + y1) / 2} ${-w * 0.7} ${y0} 0 ${y0}C${w * 0.7} ${y0} ${w + 4} ${(y0 + y1) / 2} ${w} ${y1}Z`);
  g.fillStyle = c;
  g.fill(P);
  if (stripe) {
    g.save();
    g.clip(P);
    for (let y = y0 + 8; y < y1; y += 15) {
      g.fillStyle = stripe;
      g.fillRect(-w - 6, y, w * 2 + 12, 7);
    }
    g.restore();
  }
  g.strokeStyle = INK;
  g.lineWidth = 4.5;
  g.stroke(P);
};
export const arm = (g, x0, y0, x1, y1, c, w = 9) => {
  seg(g, x0, y0, x1, y1, INK, w + 6);
  seg(g, x0, y0, x1, y1, c, w);
  dot(g, x1, y1, w * 0.75, c, INK, 3);
};
export const face = (g, x, y, r, gap, m, t) => eyes(g, x, y, r, gap, m, 0, 0.3, t);
export const mouth = (g, x, y, w, m) =>
  m === 'wow'
    ? oval(g, x, y + 3, w * 0.45, w * 0.6, '#7a2f3f', INK, 3)
    : smile(g, x, y, w, m === 'sad' ? -0.6 : m === 'cross' ? -0.3 : 1, 3.5);
export const feet = (g, w, c = '#5a3a24') => {
  for (const d of [-1, 1]) oval(g, d * w, -4, 13, 7, c, INK, 4);
};
export const FACES = {
  // The camp is on her back.
  limpet(g, t, m) {
    const b = S(t * 1.1) * 3;
    oval(g, 40, -6, 190, 22, '#0002');
    shape(g, `M-150-8C-168-40-150-66-124-70C-90-74-92-30-60-28H190C214-24 214-2 190 0H-140C-148 0-150-4-150-8Z`, '#e8b98a', INK, 6);
    for (const [x, d] of [
      [-146, -1],
      [-116, 1],
    ]) {
      seg(g, x, -66, x + d * 7, -108 + b, INK, 12);
      seg(g, x, -66, x + d * 7, -106 + b, '#e8b98a', 6);
    }
    face(g, -132, -114 + b, 12, 21, m, t);
    for (const d of [-1, 1]) dot(g, -132 + d * 21, -114 + b, 17, null, '#8f5fd0', 4);
    smile(g, -134, -42, 13, 1, 4);
    shape(g, 'M-64-26C-76-150 40-224 130-190C214-160 226-60 196-26Z', '#c9705a', INK, 7);
    shape(g, 'M66-104C66-140 118-140 118-100C118-54 40-50 40-104C40-164 150-170 160-96', null, '#8f4538', 11);
    at(
      g,
      22,
      -186,
      () => {
        poly(g, [-50, 14, 0, -62, 50, 14], '#ffd873', INK, 5);
        poly(g, [-14, 14, 0, -34, 14, 14], '#8f5a34', INK, 4);
      },
      -0.14,
    );
    at(
      g,
      150,
      -178,
      () => {
        rr(g, -14, -16, 28, 22, 6, '#5a6474', INK, 4);
        shape(g, 'M-14-10L-30-18', null, INK, 6);
        for (let i = 0; i < 3; i++) {
          const u = (t * 0.5 + i / 3) % 1;
          g.save();
          g.globalAlpha = 1 - u;
          dot(g, -30 + S(i * 5 + t) * 6, -24 - u * 40, 6 + u * 9, '#fff');
          g.restore();
        }
      },
      0.16,
    );
    for (const [x, y] of [
      [-10, -140],
      [40, -196],
      [96, -206],
      [160, -190],
    ])
      dot(g, x, y, 6, S(t * 3 + x) > 0 ? '#ffe45e' : '#ff9fd0', INK, 2.5);
  },
  // Small, loud, and in charge of nothing.
  roe(g, t, m) {
    feet(g, 13, '#5a3f78');
    shirt(g, 25, -68, -10, '#fff', '#3f6fae');
    arm(g, -24, -52, -40, -30, '#ff9f8a');
    arm(g, 24, -52, 42, -48 + S(t * 5) * 4, '#ff9f8a');
    for (const d of [-1, 1])
      for (const k of [0, 1])
        at(g, d * 34, -104 + k * 18, () => shape(g, 'M0-5C14-14 26-12 32-2C22 4 10 8 0 5Z', '#ff6f6a', INK, 3.5), 0, d, 1);
    dot(g, 0, -100, 37, '#ff9f8a', INK, 5);
    band(g, 0, -110, 37, '#d9304f');
    face(g, 0, -98, 10, 14, m, t);
    for (const d of [-1, 1]) oval(g, d * 24, -84, 6, 4, '#ff6f6a');
    mouth(g, 0, -80, 9, m);
    poly(g, [3, -79, 9, -80, 6, -72], '#fff', INK, 2);
  },
  mopps(g, t, m) {
    feet(g, 15);
    shirt(g, 30, -74, -10, '#8fd0c4', '#fff');
    at(
      g,
      44,
      -30,
      () => {
        seg(g, 0, 28, 0, -78, INK, 9);
        seg(g, 0, 28, 0, -78, '#c98f55', 4);
        for (let i = 0; i < 6; i++)
          shape(g, P2(`M0 22q${-22 + i * 9} 4 ${-24 + i * 10 + S(t * 4 + i) * 2} 20`), null, i % 2 ? '#f0f4f8' : '#c9d2e0', 7);
      },
      0.08 + S(t * 3) * 0.05,
    );
    arm(g, 28, -56, 42, -42, '#ffd873');
    arm(g, -28, -56, -40, -28, '#ffd873');
    rr(g, -36, -142, 72, 66, 15, '#ffd873', INK, 5);
    for (const [x, y, r] of [
      [-24, -130, 5],
      [20, -92, 6],
      [26, -128, 4],
      [-26, -92, 4],
    ])
      dot(g, x, y, r, '#e8b43f');
    band(g, 0, -130, 35, '#4c8fe8');
    face(g, 0, -112, 10, 15, m === 'ok' ? 'sad' : m, t);
    mouth(g, 0, -90, 9, m);
  },
  gristle(g, t, m) {
    feet(g, 14);
    shirt(g, 25, -92, -10, '#c0443f');
    shape(g, 'M-22-50H22', null, INK, 8);
    rr(g, -8, -56, 16, 13, 2, '#ffd23f', INK, 3);
    arm(g, -25, -76, -44, -44, '#8fa3b8');
    arm(g, 25, -76, 46, -62, '#8fa3b8');
    shape(g, 'M-26-94C-40-150-10-182 14-184C34-166 38-124 28-94C10-84-10-84-26-94Z', '#8fa3b8', INK, 5);
    shape(g, 'M-20-94C-20-120 24-122 28-94C10-86-8-86-20-94Z', '#e6ecf2');
    face(g, 4, -140, 9, 13, m === 'ok' ? 'cross' : m, t);
    shape(g, 'M-14-110H24', null, INK, 4);
    for (let i = 0; i < 4; i++) poly(g, [-12 + i * 9, -110, -4 + i * 9, -110, -8 + i * 9, -102], '#fff', INK, 2);
    at(g, -2, -186, () => band(g, 8, 10, 24, '#3a7f4a'), 0.1);
  },
  barry(g, t, m) {
    const b = 1 + S(t * 2) * 0.03;
    feet(g, 20);
    at(
      g,
      0,
      -62,
      () => {
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * TAU;
          at(g, C(a) * 52, S(a) * 52, () => poly(g, [-6, 5, 0, -13, 6, 5], '#e8a33f', INK, 3), a + PI / 2);
        }
        dot(g, 0, 0, 54, '#ffc75f', INK, 5);
        shape(g, 'M-50 16C-20 34 20 34 50 16C40 46 20 54 0 54C-20 54-40 46-50 16Z', '#fff3d8', INK, 4);
      },
      0,
      b,
    );
    arm(g, -50, -54, -72, -34, '#ffc75f', 7);
    arm(g, 50, -54, 72, -36, '#ffc75f', 7);
    face(g, 0, -78, 12, 19, m === 'ok' ? 'wow' : m, t);
    mouth(g, 0, -54, 9, m);
    hat(g, 0, -108, 0.8, '#5a4a6a');
  },
  quill(g, t, m) {
    for (let i = 0; i < 4; i++) {
      const x = -21 + i * 14,
        k = S(t * 3 + i) * 4;
      seg(g, x, -20, x * 1.3 + k, -2, INK, 13);
      seg(g, x, -20, x * 1.3 + k, -3, '#d987b8', 7);
    }
    shirt(g, 24, -82, -14, '#3f4a78');
    for (const y of [-64, -48, -32]) dot(g, 0, y, 3, '#ffd23f');
    arm(g, -24, -66, -40, -40, '#d987b8');
    arm(g, 24, -66, 40, -58, '#d987b8');
    at(
      g,
      46,
      -62,
      () => {
        shape(g, 'M0 0C6-26 22-46 38-50C36-28 20-8 4 4Z', '#fff', INK, 3.5);
        seg(g, -4, 8, 26, -34, INK, 2.5);
      },
      S(t * 6) * 0.12,
    );
    shape(g, 'M-26-84C-34-120-24-152 0-186C24-152 34-120 26-84C10-76-10-76-26-84Z', '#d987b8', INK, 5);
    for (const d of [-1, 1]) shape(g, P2(`M${d * 18} -150L${d * 44} -166L${d * 27} -128Z`), '#d987b8', INK, 4.5);
    face(g, 0, -112, 9, 13, m, t);
    for (const d of [-1, 1]) rr(g, d * 13 - 12, -123, 24, 21, 6, null, '#ffd23f', 3.5);
    mouth(g, 0, -92, 7, m === 'ok' ? 'cross' : m);
  },
  ma(g, t, m) {
    shape(g, 'M-74 0C-88-60-60-112 0-112C60-112 88-60 74 0Z', '#8f5fa8', INK, 6);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) dot(g, -48 + i * 24 + j * 10, -18 - j * 26, 4.5, '#ffd9f0');
    shape(g, 'M-40-96C-46-40 46-40 40-96', '#fff', INK, 4.5);
    arm(g, -68, -70, -86, -32, '#a8a0c0', 14);
    arm(g, 68, -70, 90, -60, '#a8a0c0', 14);
    at(
      g,
      96,
      -64,
      () => {
        seg(g, 0, 0, 26, -46, INK, 10);
        seg(g, 0, 0, 26, -46, '#c98f55', 5);
        shape(g, 'M20-40C34-78 58-70 44-38C38-30 24-30 20-40Z', '#c98f55', INK, 4);
      },
      0.1 + S(t * 4) * 0.1,
    );
    oval(g, 0, -140, 60, 48, '#a8a0c0', INK, 6);
    for (const [x, y] of [
      [-46, -164],
      [48, -158],
      [40, -176],
    ]) {
      poly(g, [x - 10, y + 6, x - 5, y - 9, x + 5, y - 9, x + 10, y + 6], '#e8d9c4', INK, 3);
      oval(g, x, y - 9, 5, 3, INK);
    }
    shape(g, 'M-50-160C-54-200-20-208 0-206C24-208 54-200 50-160C30-176-30-176-50-160Z', '#e06a8a', INK, 5);
    dot(g, 0, -212, 15, '#e06a8a', INK, 5);
    face(g, 0, -146, 11, 21, m === 'ok' ? 'cross' : m, t);
    oval(g, 0, -122, 24, 13, '#c9c2da', INK, 4);
    mouth(g, 0, -120, 11, m);
  },
  cookie(g, t, m) {
    feet(g, 18, '#a8302a');
    shirt(g, 33, -80, -8, '#fff');
    for (const [x, y] of [
      [-10, -30],
      [14, -50],
    ])
      dot(g, x, y, 6, '#d9883f');
    arm(g, -32, -64, -54, -58, '#e8503f');
    arm(g, 32, -64, 56, -66, '#e8503f');
    at(g, -62, -64, () => shape(g, 'M-7 16C-24 8-28-14-14-24C-6-30 2-26 1-16C2-26 12-30 18-22C28-6 18 10 6 16Z', '#e8503f', INK, 4));
    at(
      g,
      62,
      -74,
      () => {
        seg(g, 0, 14, 0, -40, INK, 9);
        seg(g, 0, 14, 0, -40, '#c9d2e0', 4);
        shape(g, 'M-17-40H17C16-26 8-20 0-20C-8-20-16-26-17-40Z', '#c9d2e0', INK, 4);
      },
      S(t * 4) * 0.14,
    );
    oval(g, 0, -106, 36, 33, '#e8503f', INK, 5);
    for (const d of [-1, 1]) shape(g, P2(`M${d * 14} -132q${d * 20} -40 ${d * 48 + S(t * 3 + d) * 5} -42`), null, INK, 4.5);
    face(g, 0, -110, 10, 15, m, t);
    shape(g, 'M-24-92C-12-102-4-96 0-92C4-96 12-102 24-92C14-84 4-84 0-88C-4-84-14-84-24-92Z', '#5a2a1f');
    shape(g, 'M-28-134C-52-146-40-178-18-170C-10-190 18-188 22-170C44-176 50-146 28-134Z', '#fff', INK, 4.5);
  },
  twins(g, t, m) {
    for (const d of [-1, 1])
      at(g, d * 34, 0, () => {
        const c = d < 0 ? '#e8705a' : '#58b98a',
          b = S(t * 3 + d) * 3;
        feet(g, 9);
        shirt(g, 19, -66 + b, -8, '#fff', c);
        arm(g, d * 19, -52 + b, d * 34, -34, '#8fc4d8', 6);
        shape(
          g,
          P2(`M-22 ${-64 + b}C-30 ${-112 + b} 30 ${-112 + b} 22 ${-64 + b}C10 ${-56 + b} -10 ${-56 + b} -22 ${-64 + b}Z`),
          '#8fc4d8',
          INK,
          4.5,
        );
        shape(g, P2(`M-6 ${-100 + b}C-8 ${-122 + b} 8 ${-122 + b} 6 ${-100 + b}Z`), c, INK, 4);
        face(g, 0, -82 + b, 8, 10, m, t + d);
        mouth(g, 0, -68 + b, 6, m);
      });
  },
  wanda(g, t, m) {
    for (let i = 0; i < 5; i++) {
      const x = -32 + i * 16,
        k = S(t * 2.6 + i) * 6,
        P = P2(`M${x * 0.7} -28Q${x * 1.4 + k} -14 ${x * 1.6 + k} -2`);
      shape(g, P, null, INK, 18);
      shape(g, P, null, '#5f9a8f', 10);
    }
    shirt(g, 27, -84, -22, '#2f2a50');
    shape(g, 'M-24-56L24-40', null, '#ffd23f', 6);
    arm(g, 26, -70, 50, -82 + S(t * 3) * 4, '#5f9a8f');
    arm(g, -26, -70, -44, -46, '#5f9a8f');
    shape(g, 'M-38-92C-48-150 48-150 38-92C20-80-20-80-38-92Z', '#5f9a8f', INK, 5);
    hat(g, 0, -126, 0.95, '#8f2f4a');
    face(g, 0, -108, 11, 16, m, t);
    oval(g, 16, -108, 13, 12, '#1b1030', INK, 3);
    seg(g, 4, -120, -34, -132, INK, 4);
    mouth(g, 0, -90, 9, m);
  },
  grubb(g, t, m) {
    const b = S(t * 1.8) * 3;
    for (const d of [-1, 1]) rr(g, d * 28 - 18, -26, 36, 26, 8, '#3a4660', INK, 5);
    shape(g, P2(`M-72 -20C-92 -100 -60 ${-142 + b} 0 ${-142 + b}C60 ${-142 + b} 92 -100 72 -20Z`), '#6a7f98', INK, 6);
    shape(g, 'M-40-22C-46-90 46-90 40-22Z', '#c9d5e0');
    shape(g, 'M-70-52H70', null, INK, 14);
    rr(g, -13, -62, 26, 21, 4, '#ffd23f', INK, 4);
    arm(g, -74, -104, -98, -48, '#6a7f98', 21);
    arm(g, 74, -104, 100, -54, '#6a7f98', 21);
    shape(
      g,
      P2(
        `M-86 ${-176 + b}H86C100 ${-172 + b} 100 ${-144 + b} 86 ${-140 + b}C50 ${-132 + b} 44 ${-118 + b} 0 ${-116 + b}C-44 ${-118 + b} -50 ${-132 + b} -86 ${-140 + b}C-100 ${-144 + b} -100 ${-172 + b} -86 ${-176 + b}Z`,
      ),
      '#6a7f98',
      INK,
      6,
    );
    for (const d of [-1, 1]) {
      eyes(g, d * 74, -158 + b, 9, 0, 'ok', 0, 0.3, t);
      seg(g, d * 60, -174 + b + 2, d * 86, -178 + b, INK, 5);
    }
    shape(g, P2(`M-22 ${-132 + b}H22`), null, INK, 5);
    for (const x of [-14, 0, 14]) poly(g, [x - 5, -132 + b, x + 5, -132 + b, x, -122 + b], '#fff', INK, 2.5);
    at(g, 0, -178 + b, () => band(g, 0, 6, 32, '#d9304f'));
  },
  // There is somebody under that hat.
  krill(g, t, m) {
    const j = Math.abs(S(t * 5)) * 4;
    at(g, 0, -j, () => {
      for (const x of [-7, 0, 7]) seg(g, x, -10, x + 2, 0, INK, 4);
      shape(g, 'M-14-10C-16-32 14-32 14-12C10-4-10-4-14-10Z', '#ff9f8a', INK, 3.5);
      shape(g, 'M-14-12L-26-6L-20-16L-28-22L-12-20Z', '#ff9f8a', INK, 3);
      arm(g, 13, -16, 26, -24, '#ff9f8a', 3);
      at(g, 29, -28, () => {
        glow(g, 0, 0, 40, '#bfeaff', 0.8);
        dot(g, 0, 0, 10, '#f4fbff', INK, 3);
        dot(g, -3, -3, 3, '#fff');
      });
      eyes(g, 2, -26, 5.5, 7, m === 'ok' ? 'cross' : m, 0, 0.2, t);
      at(
        g,
        0,
        -32,
        () => {
          shape(g, 'M-66 2C-86-30-58-70-34-74C-18-112 20-112 36-74C60-70 88-30 66 2C40-14-40-14-66 2Z', '#2f2a50', INK, 5);
          shape(g, 'M-66 2C-40-16 40-16 66 2', null, '#ffd23f', 6);
          dot(g, 0, -56, 15, '#fff');
          rr(g, -9, -46, 18, 13, 3, '#fff');
          for (const d of [-1, 1]) dot(g, d * 5.5, -57, 4, INK);
          shape(g, 'M44-72C70-110 104-108 116-92C96-92 84-76 66-58Z', '#ff7fb0', INK, 4);
        },
        S(t * 5) * 0.05,
      );
    });
  },
  mossy(g, t, m) {
    shape(g, 'M-46 0C-58-50-40-86 0-86C40-86 58-50 46 0Z', '#9aa89a', INK, 5.5);
    for (const [x, y] of [
      [-26, -80],
      [0, -88],
      [24, -80],
      [-40, -56],
      [40, -58],
    ])
      dot(g, x, y, 12, '#6fae55', INK, 3.5);
    for (const [x, y] of [
      [-26, -80],
      [0, -88],
      [24, -80],
    ])
      dot(g, x, y + 3, 9, '#6fae55');
    arm(g, -44, -40, -58, -16, '#9aa89a', 11);
    arm(g, 44, -40, 58, -18, '#9aa89a', 11);
    oval(g, 0, -46, 27, 16, '#c5cfc5', INK, 4);
    face(g, 0, -62, 8, 16, m === 'ok' ? 'sleep' : m, t);
    mouth(g, 0, -44, 8, m);
    star(g, 20, -96, 8, '#ff9fd0', INK);
  },
  pete(g, t, m) {
    feet(g, 24, '#7a9a5a');
    shape(g, 'M-52-14C-60-86-34-104 0-104C34-104 60-86 52-14Z', '#8f6f45', INK, 5.5);
    shape(g, 'M-30-14C-34-74 34-74 30-14Z', '#f2e2b0', INK, 4);
    arm(g, -48, -58, -62, -30, '#9ab87a');
    arm(g, 48, -62, 58, -96, '#9ab87a');
    oval(g, 0, -122, 32, 29, '#9ab87a', INK, 5);
    at(
      g,
      52,
      -108,
      () => {
        rr(g, -26, -7, 34, 14, 4, '#d9b45a', INK, 3.5);
        rr(g, 6, -10, 22, 20, 4, '#94702a', INK, 3.5);
      },
      -0.5,
    );
    shape(g, 'M-30-112C-26-84 26-84 30-112C16-102-16-102-30-112Z', '#fff', INK, 4);
    face(g, 0, -126, 8, 13, m, t);
    shape(g, 'M-34-140C-34-164 34-164 34-140L46-134H-34Z', '#3f6fae', INK, 4.5);
  },
  lena(g, t, m) {
    for (let i = 0; i < 4; i++) {
      const x = -18 + i * 12;
      shape(g, P2(`M${x} -30q${S(t * 3 + i) * 8} 14 0 26`), null, '#b89af0', 6);
    }
    shirt(g, 27, -84, -26, '#6f4fae');
    shape(g, 'M-44-84C-50-142 50-142 44-84C30-74 14-88 0-80C-14-88-30-74-44-84Z', '#c9b2f5', INK, 5);
    glow(g, 0, -110, 70, '#e6d9ff', 0.6);
    face(g, 0, -106, 9, 14, m, t);
    for (const d of [-1, 1]) dot(g, d * 14, -106, 13, null, '#fff', 3);
    mouth(g, 0, -90, 7, m);
    arm(g, 26, -68, 42, -50, '#c9b2f5', 6);
    at(g, 44, -38, () => {
      rr(g, -9, -12, 18, 22, 5, '#ffe45e', INK, 3.5);
      glow(g, 0, 0, 50, '#ffe9a8', 0.7);
    });
  },
  ghost(g, t, m) {
    const y = S(t * 1.8) * 6 - 12;
    g.save();
    g.globalAlpha *= 0.82;
    shape(
      g,
      P2(
        `M-36 ${y - 4}C-44 ${y - 120} 44 ${y - 120} 36 ${y - 4}C28 ${y + 8} 20 ${y - 12} 10 ${y - 2}C2 ${y + 8} -8 ${y + 6} -14 ${y - 3}C-22 ${y - 12} -28 ${y + 8} -36 ${y - 4}Z`,
      ),
      '#e6f7f5',
      '#6f9fa0',
      5,
    );
    poly(g, [-18, y - 40, 0, y - 32, 18, y - 40, 18, y - 22, 0, y - 30, -18, y - 22], '#c23a50', INK, 3);
    face(g, 0, y - 64, 9, 13, m, t);
    mouth(g, 0, y - 50, 7, m);
    at(
      g,
      0,
      y - 94,
      () => {
        rr(g, -18, -34, 36, 32, 4, '#2a2440', INK, 3.5);
        rr(g, -30, -5, 60, 8, 4, '#2a2440', INK, 3.5);
      },
      -0.12,
    );
    g.restore();
  },
};
Object.assign(FACES, FACES2);
export const TALL = { limpet: 230, grubb: 190, ma: 220, krill: 130, roe: 140, twins: 125, barry: 145, mossy: 100, ...TALL2 };
export function folk(g, k, x, y, size, t, mood = 'ok', face1 = 1) {
  const f = FACES[k];
  if (!f) return;
  g.save();
  g.translate(x, y);
  g.scale(size * face1, size);
  f(g, t, mood);
  g.restore();
}
// Just the head and shoulders, for talking.
export function mug(k, px = 110, mood = 'ok', t = 1) {
  const c = document.createElement('canvas'),
    r = Math.min(2, globalThis.devicePixelRatio || 1);
  c.width = c.height = px * r;
  c.style.width = c.style.height = `${px}px`;
  const g = c.getContext('2d'),
    H = TALL[k] || 160,
    z = (px * r) / (k === 'limpet' ? 150 : k === 'krill' ? 170 : Math.min(H, 150) * 0.98);
  g.scale(z, z);
  folk(g, k, k === 'limpet' ? 205 : k === 'krill' ? 82 : (px * r) / z / 2, k === 'limpet' ? 168 : k === 'krill' ? 160 : H + 6, 1, t, mood);
  return c;
}
