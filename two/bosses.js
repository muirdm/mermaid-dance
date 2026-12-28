// Whoever is waiting at the end of a floor. Nobody in here is evil. Each of them has a problem, and it is one that takes two to solve.
// Everybody is drawn with 0, 0 between their feet, or in the middle if they float. q: t (time), mood, look [x, y] (where the players are), hp, tell (0 to 1: about to do something), ouch (0 to 1).
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star, cog, eyes, smile } from './look.js';
const S = Math.sin,
  C = Math.cos;
export const FLOAT = new Set(['mothilda', 'fog', 'baron', 'gulp', 'topsy', 'nox', 'prism', 'puff', 'bizz', 'gloom']);
export const NAMES = {
  gladstone: 'Gladstone',
  teapot: 'Mr. Pott',
  mothilda: 'Mothilda',
  tock: 'Old Tock',
  rusty: 'Rusty',
  fog: 'The Fog',
  hubert: 'Hubert',
  jacques: 'Jacques',
  baron: 'The Baron',
  cuddles: 'Cuddles',
  gloom: 'Gloom',
  gulp: 'Gulp',
  topsy: 'Topsy',
  nox: 'Nox',
  tickington: 'Sir Tickington',
  prism: 'Pris',
  blunder: 'Blunder',
  cinder: 'Cinder',
  puff: 'Puff',
  bizz: 'Queen Bizz',
};
const face = (g, q, x, y, r, gap, m) => eyes(g, x, y, r, gap, m || q.mood, q.look[0], q.look[1], q.t);
const mouth = (g, q, x, y, w) =>
  q.mood === 'happy'
    ? smile(g, x, y, w)
    : q.mood === 'wow' || q.tell > 0.3
      ? oval(g, x, y + w * 0.2, w * 0.45, w * 0.6, '#7a2f3f', INK, 3.5)
      : smile(g, x, y + w * 0.3, w * 0.8, -0.6);
export const BOSS = {
  // A crab with a coat on. He has been minding the stairs for ten years, and nobody told him that he could stop.
  gladstone(g, q) {
    const w = S(q.t * 2) * 3,
      up = q.tell * 26;
    for (const d of [-1, 1])
      for (const k of [0, 1, 2])
        (poly(g, [d * (56 + k * 14), -38, d * (92 + k * 16), -52 + k * 12 + S(q.t * 5 + k) * 2, d * (98 + k * 16), 0], null, INK, 13, true),
          poly(
            g,
            [d * (56 + k * 14), -38, d * (92 + k * 16), -52 + k * 12 + S(q.t * 5 + k) * 2, d * (98 + k * 16), 0],
            null,
            '#d9573f',
            7,
            true,
          ));
    for (const d of [-1, 1])
      at(
        g,
        d * 100,
        -112 - up + w * d,
        () => {
          shape(g, 'M-8 46C-34 34-42 2-30-20C-22-34-8-34-6-18C-4-6 2-6 6-18C10-34 26-32 32-16C42 8 28 36 8 46Z', '#e8644a', INK, 4);
        },
        d * (0.2 + q.tell * 0.5),
      );
    oval(g, 0, -72 + w * 0.4, 88, 56, '#e8644a', INK, 5);
    shape(g, 'M-72-62C-60-20-30-18 0-18C30-18 60-20 72-62C40-44-40-44-72-62Z', '#2f4a78', INK, 4);
    for (const y of [-42, -28]) dot(g, 0, y, 5, '#ffd873', INK, 2.5);
    for (const d of [-1, 1]) (seg(g, d * 24, -116, d * 26, -142, INK, 12), seg(g, d * 24, -114, d * 26, -142, '#e8644a', 6));
    face(g, q, 0, -150, 17, 26);
    mouth(g, q, 0, -88, 18);
    shape(g, 'M-44-168C-44-198 44-198 44-168L52-162H-52Z', '#2f4a78', INK, 4);
    rr(g, -46, -172, 92, 9, 4, '#ffd873', INK, 3);
  },
  teapot(g, q) {
    const b = 1 + S(q.t * (4 + q.tell * 20)) * 0.012 * (1 + q.tell * 3),
      lid = q.tell * 22 + Math.abs(S(q.t * 7)) * 5;
    g.save();
    g.scale(1, b);
    shape(g, 'M66-110C130-130 142-60 108-34C96-26 84-26 78-32', null, INK, 24);
    shape(g, 'M66-110C130-130 142-60 108-34C96-26 84-26 78-32', null, '#bfe0ea', 14);
    shape(g, 'M-76-40C-112-44-116-96-146-112L-130-126C-100-116-88-104-70-96Z', '#bfe0ea', INK, 5);
    shape(g, 'M-84-74C-84-130-46-142 0-142C46-142 84-130 84-74C84-26 56-8 0-8C-56-8-84-26-84-74Z', '#e6f5f7', INK, 5);
    for (const [x, y] of [
      [-52, -36],
      [0, -26],
      [52, -36],
    ])
      star(g, x, y, 11, '#6fa8d6');
    shape(g, 'M-80-100C-40-88 40-88 80-100', null, '#6fa8d6', 7);
    g.restore();
    shape(g, 'M-40-6H40L46 0H-46Z', '#bfe0ea', INK, 4);
    at(
      g,
      S(q.t * 9) * 2,
      -142 - lid,
      () => {
        shape(g, 'M-52 6C-44-22 44-22 52 6Z', '#bfe0ea', INK, 5);
        dot(g, 0, -22, 11, '#6fa8d6', INK, 4);
      },
      S(q.t * 8) * 0.05,
    );
    for (let i = 0; i < 4; i++) {
      const a = (q.t * 0.7 + i / 4) % 1;
      g.globalAlpha = (1 - a) * 0.6;
      dot(g, S(i * 9 + q.t) * 30, -158 - a * 90, 10 + a * 18, '#fff');
    }
    g.globalAlpha = 1;
    face(g, q, 0, -82, 19, 27, q.mood === 'ok' ? 'cross' : q.mood);
    mouth(g, q, 0, -52, 17);
    for (const d of [-1, 1]) oval(g, d * 52, -58, 11, 7, '#ff9f8f');
  },
  mothilda(g, q) {
    const f = S(q.t * (q.mood === 'sleep' ? 1.2 : 9)) * 0.16;
    for (const d of [-1, 1])
      at(
        g,
        d * 12,
        0,
        () => {
          g.scale(d, 1);
          shape(g, 'M0-6C30-90 128-112 142-62C150-24 110 8 60 12C104 24 112 74 76 86C38 96 6 44 0 14Z', '#c9b2e8', INK, 5);
          dot(g, 92, -52, 22, '#8a6fc0');
          dot(g, 92, -52, 10, '#ffe9a8');
          dot(g, 66, 50, 13, '#8a6fc0');
          shape(g, 'M14-10C50-40 90-60 126-64', null, '#a88fd6', 4);
        },
        d * (0.1 + f),
      );
    oval(g, 0, 18, 26, 62, '#efe4d0', INK, 5);
    for (const y of [6, 26, 46]) shape(g, `M-22 ${y}C-8 ${y + 8} 8 ${y + 8} 22 ${y}`, null, '#c9a88a', 5);
    dot(g, 0, -48, 36, '#f7efdf', INK, 5);
    for (const d of [-1, 1]) {
      shape(g, `M${d * 12}-78C${d * 18}-110 ${d * 44}-122 ${d * 58}-112`, null, INK, 4);
      for (let k = 0; k < 4; k++) seg(g, d * (22 + k * 9), -100 - k * 4, d * (24 + k * 9), -86 - k * 5, INK, 3);
    }
    face(g, q, 0, -50, 13, 16);
    mouth(g, q, 0, -30, 9);
    if (q.mood === 'sleep') {
      rr(g, -34, -88, 68, 15, 7, '#8a6fc0', INK, 3);
    }
  },
  tock(g, q) {
    const w = S(q.t * 14) * (0.5 + q.tell * 2);
    g.save();
    g.translate(w, 0);
    shape(g, 'M-58 0V-190L0-232L58-190V0Z', '#8f5a34', INK, 5);
    rr(g, -44, -104, 88, 88, 8, '#5d3520', INK, 4);
    const a = S(q.t * 5) * 0.5;
    at(
      g,
      0,
      -100,
      () => {
        seg(g, 0, 0, 0, 58, '#ffd873', 6);
        dot(g, 0, 62, 15, '#ffd873', INK, 4);
      },
      a,
    );
    dot(g, 0, -156, 44, '#fff6dc', INK, 5);
    for (let i = 0; i < 12; i++) {
      const z = (i * TAU) / 12;
      dot(g, C(z) * 35, -156 + S(z) * 35, i % 3 ? 2 : 3.5, INK);
    }
    face(g, q, 0, -162, 12, 15, q.mood === 'ok' ? 'wow' : q.mood);
    mouth(g, q, 0, -138, 10);
    seg(g, 0, -146, C(q.t * 6) * 28, -146 + S(q.t * 6) * 28, '#c23a50', 3.5);
    for (const d of [-1, 1]) {
      seg(g, d * 58, -150, d * 84, -118 + S(q.t * 6 + d) * 12, INK, 11);
      seg(g, d * 58, -150, d * 84, -118 + S(q.t * 6 + d) * 12, '#8f5a34', 5);
      dot(g, d * 86, -114 + S(q.t * 6 + d) * 12, 10, '#fff', INK, 3.5);
    }
    rr(g, -68, -12, 136, 14, 5, '#6d4226', INK, 4);
    cog(g, 74, -196, 24, '#d9b45a', INK, q.t * 3);
    g.restore();
  },
  rusty(g, q) {
    const j = S(q.t * 10) * q.tell * 4;
    g.save();
    g.translate(j, 0);
    for (const d of [-1, 1]) rr(g, d * 34 - 20, -28, 40, 28, 7, '#6f7f94', INK, 4);
    rr(g, -62, -112, 124, 92, 18, '#c9793a', INK, 5);
    for (const [x, y] of [
      [-46, -96],
      [46, -96],
      [-46, -36],
      [46, -36],
    ])
      dot(g, x, y, 5, '#8a4a20');
    dot(g, 0, -62, 20, '#ffe9a8', INK, 4);
    seg(g, 0, -62, C(q.t) * 13, -62 + S(q.t) * 13, '#c23a50', 4);
    for (const d of [-1, 1]) {
      seg(g, d * 62, -92, d * 96, -58 + S(q.t * 3 + d) * 8, INK, 22);
      seg(g, d * 62, -92, d * 96, -58 + S(q.t * 3 + d) * 8, '#8f9db0', 13);
      shape(g, new Path2D(`M${d * 84}-54A22 22 0 1 ${d > 0 ? 1 : 0} ${d * 116}-54`), null, INK, 15);
      shape(g, new Path2D(`M${d * 84}-54A22 22 0 1 ${d > 0 ? 1 : 0} ${d * 116}-54`), null, '#8f9db0', 7);
    }
    dot(g, 0, -156, 52, '#d9913f', INK, 5);
    dot(g, 0, -154, 37, '#bfe8f0', INK, 6);
    face(g, q, 0, -160, 12, 15, q.mood === 'ok' ? 'sad' : q.mood);
    mouth(g, q, 0, -138, 10);
    g.globalAlpha = 0.5;
    shape(g, 'M-26-168C-22-180-12-186-2-187', null, '#fff', 5);
    g.globalAlpha = 1;
    for (const a of [0, 1, 2, 3, 4, 5]) dot(g, C((a * PI) / 3 + 0.5) * 45, -155 + S((a * PI) / 3 + 0.5) * 45, 4.5, '#8a4a20');
    rr(g, -14, -222, 28, 18, 5, '#8a4a20', INK, 4);
    g.restore();
  },
  fog(g, q) {
    const a = [0.62, 0.74, 0.86][Math.min(2, q.hp - 1)] ?? 0.2;
    g.save();
    g.globalAlpha = q.hp ? a : 0.35;
    const P = [
      [-130, 6, 58],
      [-74, -36, 66],
      [0, -56, 78],
      [76, -34, 66],
      [132, 8, 56],
      [60, 30, 62],
      [-60, 32, 62],
      [0, 26, 72],
    ];
    for (const [x, y, r] of P) dot(g, x + S(q.t * 0.8 + x) * 10, y + C(q.t * 0.7 + x) * 7, r + 5, '#8f9cc4');
    for (const [x, y, r] of P) dot(g, x + S(q.t * 0.8 + x) * 10, y + C(q.t * 0.7 + x) * 7, r, '#dfe6f7');
    g.restore();
    face(g, q, 0, -30, 24, 38, q.mood === 'ok' ? 'sad' : q.mood);
    mouth(g, q, 0, 14, 20);
    for (const d of [-1, 1])
      at(g, d * 150, 20 + S(q.t * 2 + d) * 14, () => {
        dot(g, 0, 0, 28, '#dfe6f7', '#8f9cc4', 5);
      });
  },
  // The attic.
  hubert(g, q) {
    const m = q.tell;
    at(g, S(q.t * 18) * 1.5, 0, () => {
      shape(g, 'M84-60C150-70 160-140 116-172C92-188 70-176 60-160', null, INK, 24);
      shape(g, 'M84-60C150-70 160-140 116-172C92-188 70-176 60-160', null, '#9aa4b8', 14);
      rr(g, -92, -112, 184, 94, 42, '#c0443f', INK, 5);
      shape(g, 'M-84-56H84', null, '#8f2a30', 6);
      dot(g, 58, -84, 16, '#ffd873', INK, 4);
      seg(g, 58, -84, 58 + C(q.t * 3) * 10, -84 + S(q.t * 3) * 10, INK, 3.5);
      for (const x of [-58, 58]) (dot(g, x, -14, 17, '#3a3550', INK, 4), dot(g, x, -14, 6, '#9aa4b8'));
      face(g, q, -26, -82, 17, 22, q.mood === 'ok' ? 'cross' : q.mood);
      shape(g, 'M-92-44C-120-44-138-30-142-6L-96-2C-94-14-90-18-82-20Z', '#9aa4b8', INK, 5);
      oval(g, -119, -3, 26 + m * 10, 7 + m * 3, '#2a1838');
      g.globalAlpha = 0.5;
      for (let i = 0; i < 4; i++) {
        const a = (q.t * 1.6 + i / 4) % 1;
        seg(g, -220 + a * 90, -4 - i * 7, -200 + a * 90, -4 - i * 7, '#fff', 3.5);
      }
      g.globalAlpha = 1;
    });
  },
  jacques(g, q) {
    const h = 60 + S(q.t * 3) * 10 + q.tell * 44,
      x = S(q.t * 2.2) * 22;
    rr(g, -66, -88, 132, 88, 8, '#4c7fd6', INK, 5);
    star(g, 0, -44, 27, '#ffd21f', INK);
    for (const [a, b] of [
      [-46, -68],
      [46, -68],
      [-46, -20],
      [46, -20],
    ])
      dot(g, a, b, 6, '#fff');
    at(
      g,
      68,
      -40,
      () => {
        seg(g, 0, 0, 22, 0, INK, 7);
        seg(g, 22, 0, 22, -24, INK, 7);
        dot(g, 22, -28, 8, '#f0544e', INK, 3.5);
      },
      0,
    );
    shape(g, 'M-66-88L-104-128', null, INK, 12);
    shape(g, 'M-66-88L-104-128', null, '#4c7fd6', 6);
    if (q.mood === 'happy') {
      dot(g, 0, -106, 1, INK);
    }
    for (let i = 0; i < 6; i++) {
      const y = -90 - (i / 6) * h,
        X = x * (i / 6);
      oval(g, X, y, 26, 8, null, INK, 9);
      oval(g, X, y, 26, 8, null, i % 2 ? '#ffd21f' : '#f0544e', 5);
    }
    at(
      g,
      x,
      -96 - h,
      () => {
        dot(g, 0, -34, 40, '#ffe3cf', INK, 5);
        for (const d of [-1, 1]) {
          shape(
            g,
            `M${d * 6}-66C${d * 20}-108 ${d * 58}-104 ${d * 66}-66C${d * 50}-76 ${d * 38}-70 ${d * 34}-56Z`,
            d > 0 ? '#f0544e' : '#8f5fd0',
            INK,
            4,
          );
          dot(g, d * 68, -62, 8, '#ffd21f', INK, 3);
        }
        face(g, q, 0, -40, 12, 16);
        dot(g, 0, -28, 8, '#f0544e', INK, 3);
        mouth(g, q, 0, -14, 15);
        poly(g, [-34, 2, -18, 14, 0, 2, 18, 14, 34, 2, 0, -4], '#ffd21f', INK, 3.5);
      },
      S(q.t * 2.2) * 0.2,
    );
  },
  baron(g, q) {
    dot(g, 0, 0, 74, '#2f2a60', INK, 6);
    for (let i = 0; i < 12; i++) {
      const a = (i * TAU) / 12,
        on = (Math.floor(q.t * 5) + i) % 3 === 0;
      dot(g, C(a) * 62, S(a) * 62, 7, on ? '#ffe45e' : '#7a5fc0', INK, 2.5);
    }
    dot(g, 0, 0, 49, '#f0544e', INK, 5);
    face(g, q, 0, -8, 13, 18);
    shape(g, 'M0 12C-10 4-34 6-40 20C-26 18-14 26 0 18C14 26 26 18 40 20C34 6 10 4 0 12Z', '#2a1838');
    rr(g, -30, -96, 60, 40, 5, '#2a1838');
    rr(g, -46, -60, 92, 11, 5, '#2a1838');
    rr(g, -30, -72, 60, 9, 2, '#ffd21f');
    dot(g, 18, -8, 18, null, '#ffd873', 4);
  },
  cuddles(g, q) {
    const w = S(q.t * 3) * 5;
    for (const d of [-1, 1]) oval(g, d * 44, -14, 30, 18, '#d99a5a', INK, 5);
    oval(g, 0, -66, 72, 62, '#e8b070', INK, 5);
    oval(g, 0, -58, 42, 42, '#fbe0b8');
    poly(g, [-30, -40, 30, -76], null, '#a86e34', 4, true);
    for (const k of [0, 1, 2]) seg(g, -20 + k * 18, -54 - k * 10, -12 + k * 18, -40 - k * 10, '#a86e34', 4);
    for (const d of [-1, 1])
      at(
        g,
        d * 66,
        -92,
        () => {
          oval(g, d * 14, 16 + w * d, 20, 34, '#d99a5a', INK, 5);
        },
        -d * (0.5 + q.tell),
      );
    rr(g, -76, -218, 152, 104, 12, '#d6457a', INK, 5);
    rr(g, -62, -206, 124, 78, 8, '#bff0f5', INK, 4);
    for (const d of [-1, 1]) dot(g, d * 34, -196, 15, '#d99a5a', INK, 4);
    dot(g, 0, -164, 38, '#e8b070', INK, 4);
    face(g, q, 0, -170, 11, 15, q.mood === 'ok' ? 'sad' : q.mood);
    oval(g, 0, -152, 11, 7, INK);
    mouth(g, q, 0, -142, 10);
    g.globalAlpha = 0.45;
    poly(g, [-50, -204, -26, -204, -48, -130, -58, -130], '#fff');
    g.globalAlpha = 1;
    rr(g, -60, -238, 120, 22, 8, '#ffd21f', INK, 4);
  },
  gloom(g, q) {
    const P = [];
    for (let i = 0; i <= 28; i++) {
      const a = (i * TAU) / 28,
        r = (i % 2 ? 92 : 74) + S(q.t * 3 + i * 1.7) * 7 + q.tell * 12;
      P.push(C(a) * r * 1.15, S(a) * r);
    }
    glow(g, 0, 0, 170, '#1b1030', 0.55);
    poly(g, P, '#38285c', '#1b1030', 5);
    for (let i = 0; i < 5; i++) {
      const x = -74 + i * 37;
      poly(g, [x - 13, 60, x + 13, 60, x + S(q.t * 2 + i) * 9, 108 + S(q.t * 3 + i * 2) * 12], '#38285c');
    }
    const h = 3 - q.hp;
    g.globalAlpha = 0.24 * h;
    glow(g, 0, 0, 90, '#ffe9a8');
    g.globalAlpha = 1;
    face(g, q, 0, -14, 22, 32, q.mood === 'ok' ? 'cross' : q.mood);
    mouth(g, q, 0, 26, 20);
  },
  // The observatory.
  gulp(g, q) {
    const o = 1 + q.tell * 0.35;
    for (let i = 0; i < 3; i++) {
      g.globalAlpha = 0.28;
      g.save();
      g.rotate(q.t * (0.6 + i * 0.3));
      oval(g, 0, 0, 118 - i * 20, 72 - i * 12, null, ['#7fd0f5', '#c58cff', '#ff9fd0'][i], 9);
      g.restore();
    }
    g.globalAlpha = 1;
    dot(g, 0, 0, 62, '#4a2f8f', INK, 5);
    oval(g, 0, 20, 36 * o, 24 * o, '#150c2e', INK, 4);
    poly(g, [-24, 6, -14, 18, -4, 5], '#fff');
    poly(g, [24, 6, 14, 18, 4, 5], '#fff');
    face(g, q, 0, -26, 15, 19);
    for (let i = 0; i < 5; i++) {
      const a = q.t * 1.4 + i * 1.26,
        r = 100 - ((q.t * 30 + i * 20) % 60);
      star(g, C(a) * r, S(a) * r * 0.6, 7, '#ffe9a8');
    }
  },
  topsy(g, q) {
    const a = q.t * (q.mood === 'happy' ? 0.6 : 5),
      k = C(a);
    oval(g, 0, 0, 86, 86, null, 'rgba(255,255,255,.25)', 3);
    at(
      g,
      0,
      0,
      () => {
        shape(g, 'M-66-34C-66-58 66-58 66-34C66 6 24 34 0 78C-24 34-66 6-66-34Z', '#f0544e', INK, 5);
        g.save();
        g.beginPath();
        g.rect(-70, -26, 140, 24);
        g.clip();
        shape(g, 'M-66-34C-66-58 66-58 66-34C66 6 24 34 0 78C-24 34-66 6-66-34Z', '#ffd21f');
        g.restore();
        g.save();
        g.beginPath();
        g.rect(-70, 16, 140, 14);
        g.clip();
        shape(g, 'M-66-34C-66-58 66-58 66-34C66 6 24 34 0 78C-24 34-66 6-66-34Z', '#4c9fbf');
        g.restore();
        rr(g, -9, -86, 18, 36, 6, '#d9b45a', INK, 4);
        g.save();
        g.translate(k * 26, 0);
        face(g, q, 0, -22, 13, 16, q.mood === 'ok' ? 'dizzy' : q.mood);
        mouth(g, q, 0, 4, 10);
        g.restore();
      },
      S(q.t * 3) * 0.22,
    );
    for (const d of [-1, 1]) dot(g, 0, d * 96, 9, '#ffe9a8', INK, 3.5);
  },
  nox(g, q) {
    const f = S(q.t * (3 + q.tell * 14)) * 0.18;
    for (const d of [-1, 1])
      at(
        g,
        d * 26,
        -96,
        () => {
          g.scale(d, 1);
          shape(g, 'M0-10C40-54 96-52 126-20C108-20 102-6 104 10C88 0 74 6 70 24C56 10 38 14 30 32C20 20 8 22 0 24Z', '#4a3a7a', INK, 5);
        },
        -d * f,
      );
    oval(g, 0, -76, 50, 66, '#5d4a96', INK, 5);
    oval(g, 0, -62, 32, 44, '#c9b8ee');
    for (const [x, y] of [
      [-12, -70],
      [12, -70],
      [0, -56],
      [-12, -42],
      [12, -42],
    ])
      shape(g, `M${x - 8} ${y}Q${x} ${y + 10} ${x + 8} ${y}`, null, '#8f78c8', 3.5);
    for (const d of [-1, 1]) {
      poly(g, [d * 44, -168, d * 48, -204, d * 18, -184], '#5d4a96', INK, 5);
      for (const k of [-8, 0, 8]) seg(g, d * 20 + k, -12, d * 20 + k * 1.3, 0, '#ffb84d', 6);
    }
    dot(g, 0, -146, 48, '#5d4a96', INK, 5);
    for (const d of [-1, 1]) dot(g, d * 20, -148, 23, '#c9b8ee');
    face(g, q, 0, -148, 16, 20, q.mood === 'ok' ? 'sleep' : q.mood);
    poly(g, [-8, -134, 8, -134, 0, -120], '#ffb84d', INK, 3);
    rr(g, -46, -186, 92, 16, 7, '#8f78c8', INK, 3.5);
  },
  tickington(g, q) {
    const b = Math.abs(S(q.t * 6)) * 8 * (1 + q.tell);
    at(g, 0, -b, () => {
      for (const d of [-1, 1])
        at(
          g,
          d * 26,
          -78,
          () => {
            oval(g, 0, -46, 15, 46, '#f7f0e6', INK, 5);
            oval(g, 0, -42, 7, 32, '#ffb3c4');
          },
          d * 0.16 + S(q.t * 6) * 0.06,
        );
      for (const d of [-1, 1]) oval(g, d * 34, -6 + b, 27, 11, '#f7f0e6', INK, 4.5);
      shape(g, 'M-46-10C-52-64-34-88 0-88C34-88 52-64 46-10Z', '#c23a50', INK, 5);
      shape(g, 'M0-84V-12', null, '#8f2a30', 4);
      for (const y of [-60, -38]) dot(g, 10, y, 4.5, '#ffd873');
      dot(g, 0, -106, 40, '#f7f0e6', INK, 5);
      face(g, q, 0, -110, 13, 17, q.mood === 'ok' ? 'wow' : q.mood);
      oval(g, 0, -94, 6, 4.5, '#ff8fa8', INK, 2.5);
      mouth(g, q, 0, -84, 9);
      dot(g, 17, -110, 18, null, '#d9b45a', 4);
      shape(g, 'M34-104C52-90 44-60 36-50', null, '#d9b45a', 3);
      at(
        g,
        -62,
        -46,
        () => {
          dot(g, 0, 0, 25, '#ffd873', INK, 4.5);
          dot(g, 0, 0, 18, '#fffbe8', INK, 2.5);
          seg(g, 0, 0, C(q.t * 9) * 13, S(q.t * 9) * 13, INK, 3.5);
          rr(g, -5, -35, 10, 9, 3, '#ffd873', INK, 3);
        },
        S(q.t * 9) * 0.2,
      );
    });
  },
  prism(g, q) {
    const H = ['#f0544e', '#ff9330', '#ffd21f', '#5cc455', '#4c9fe0', '#8f5fd0'];
    for (let i = 0; i < 6; i++) {
      g.globalAlpha = 0.4 + S(q.t * 4 + i) * 0.2;
      at(g, 0, -10, () => poly(g, [0, 0, 170, -14 + i * 2, 176, 14 + i * 2], H[i]), -0.9 + i * 0.36 + S(q.t) * 0.12);
      at(g, 0, -10, () => poly(g, [0, 0, -170, -14 + i * 2, -176, 14 + i * 2], H[i]), 0.9 - i * 0.36 - S(q.t) * 0.12);
    }
    g.globalAlpha = 1;
    at(
      g,
      0,
      0,
      () => {
        poly(g, [0, -86, 84, 62, -84, 62], '#e8f6ff', INK, 6);
        poly(g, [0, -60, 0, 50, -62, 50], 'rgba(143,200,240,.45)');
        poly(g, [0, -60, 0, 50, 62, 50], 'rgba(255,170,215,.4)');
        face(g, q, 0, 6, 16, 21, q.mood === 'ok' ? 'sad' : q.mood);
        mouth(g, q, 0, 36, 13);
        rr(g, -26, -36, 52, 12, 6, '#8fd3ff', INK, 3);
      },
      S(q.t * 1.6) * 0.07,
    );
  },
  // The mountain.
  blunder(g, q) {
    const w = S(q.t * 2) * 4,
      u = q.tell * 30;
    const fur = '#eef6fb',
      in2 = '#b9d6e8';
    for (const d of [-1, 1]) oval(g, d * 38, -10, 34, 15, in2, INK, 5);
    shape(
      g,
      'M-84-14C-104-80-84-172 0-176C84-172 104-80 84-14C70-4 56-22 42-6C28-20 14-4 0-6C-14-4-28-20-42-6C-56-22-70-4-84-14Z',
      fur,
      INK,
      5,
    );
    for (const d of [-1, 1])
      at(
        g,
        d * 78,
        -118,
        () => {
          shape(g, 'M-20-8C-26 34-22 66 0 84C22 66 26 34 20-8Z', fur, INK, 5);
          for (const x of [-9, 0, 9]) seg(g, x, 72, x, 84, in2, 5);
        },
        -d * (0.35 + u * 0.05) + S(q.t * 2) * 0.05,
      );
    oval(g, 0, -122, 50, 40, '#9fc3dc', INK, 4);
    face(g, q, 0, -128 + w * 0.3, 15, 20, q.mood === 'ok' ? 'sad' : q.mood);
    mouth(g, q, 0, -102, 15);
    for (const d of [-1, 1])
      shape(g, `M${d * 34}-168C${d * 44}-192 ${d * 62}-196 ${d * 70}-190C${d * 66}-176 ${d * 58}-166 ${d * 50}-160Z`, '#d9c29a', INK, 4);
    dot(g, 0, -64, 12, '#ffd873', INK, 4);
    seg(g, 0, -64, 0, -56, INK, 3.5);
    shape(g, 'M-40-86C-20-72 20-72 40-86', null, '#d9604a', 9);
  },
  cinder(g, q) {
    const h = q.hp / 3;
    shape(g, 'M-104 0C-78-20-58-74-44-104H44C58-74 78-20 104 0Z', '#6d5560', INK, 5);
    shape(g, 'M-44-104C-34-84-30-66-20-70C-10-74-10-50 2-52C14-54 12-82 22-80C32-78 36-90 44-104Z', '#ff8a3c', INK, 4);
    oval(g, 0, -104, 44, 13, '#ffd21f', INK, 4);
    for (let i = 0; i < 6 * h; i++) {
      const a = (q.t * (0.8 + q.tell) + i / 6) % 1;
      g.globalAlpha = 1 - a;
      dot(g, S(i * 5) * 34 * (0.4 + a), -110 - a * (60 + q.tell * 60), 9 * (1 - a) + 4, i % 2 ? '#ff8a3c' : '#ffd21f');
    }
    g.globalAlpha = 1;
    if (h < 0.4)
      for (let i = 0; i < 3; i++) {
        const a = (q.t * 0.5 + i / 3) % 1;
        g.globalAlpha = (1 - a) * 0.6;
        dot(g, S(i * 4 + q.t) * 14, -112 - a * 70, 9 + a * 13, '#fff');
      }
    g.globalAlpha = 1;
    face(g, q, 0, -40, 15, 21, q.mood === 'ok' ? 'cross' : q.mood);
    mouth(g, q, 0, -16, 13);
    for (const d of [-1, 1]) oval(g, d * 44, -22, 9, 6, '#ff8a6a');
  },
  puff(g, q) {
    const r = 78 + S(q.t * 1.5) * 4 + q.tell * 14 - (3 - q.hp) * 9;
    for (const [x, y, k] of [
      [-0.8, 0.22, 0.55],
      [0.8, 0.22, 0.55],
      [-0.45, -0.5, 0.6],
      [0.45, -0.5, 0.6],
      [0, 0.4, 0.66],
    ])
      dot(g, x * r, y * r, k * r + 4, INK);
    dot(g, 0, 0, r * 0.86, '#cfe4f5');
    for (const [x, y, k] of [
      [-0.8, 0.22, 0.55],
      [0.8, 0.22, 0.55],
      [-0.45, -0.5, 0.6],
      [0.45, -0.5, 0.6],
      [0, 0.4, 0.66],
    ])
      dot(g, x * r, y * r, k * r, '#e6f3fc');
    for (const d of [-1, 1]) dot(g, d * r * 0.5, r * 0.24, r * 0.24, q.hp ? '#ff9fae' : '#ffd0d6');
    face(g, q, 0, -r * 0.1, 16, 24, q.mood === 'ok' ? 'wow' : q.mood);
    q.mood === 'happy' ? smile(g, 0, r * 0.28, 16) : oval(g, 0, r * 0.34, 7, 5, null, INK, 5);
  },
  bizz(g, q) {
    const f = S(q.t * 40) * 0.12;
    g.globalAlpha = 0.75;
    for (const d of [-1, 1])
      at(
        g,
        d * 16,
        -44,
        () => {
          oval(g, d * 52, -26, 54, 25, '#e8f8ff', INK, 4, d * -0.5);
          oval(g, d * 44, 12, 38, 18, '#e8f8ff', INK, 4, d * 0.3);
        },
        d * f,
      );
    g.globalAlpha = 1;
    shape(g, 'M-40-10C-46 40-22 84 0 96C22 84 46 40 40-10Z', '#ffc23d', INK, 5);
    for (const y of [16, 42, 66]) {
      const w = 41 - Math.max(0, y - 14) * 0.48;
      shape(g, `M${-w} ${y}C${-w / 2} ${y + 9} ${w / 2} ${y + 9} ${w} ${y}`, null, INK, 11);
    }
    poly(g, [-6, 94, 6, 94, 0, 114], INK);
    for (let i = 0; i < 9; i++) dot(g, -32 + i * 8, -10 + Math.abs(i - 4) * -1.2, 9, '#fff3d0');
    dot(g, 0, -48, 43, '#ffd873', INK, 5);
    face(g, q, 0, -50, 15, 19, q.mood === 'ok' ? 'cross' : q.mood);
    mouth(g, q, 0, -26, 12);
    for (const d of [-1, 1]) {
      shape(g, `M${d * 12}-88C${d * 16}-108 ${d * 26}-116 ${d * 36}-116`, null, INK, 4);
      dot(g, d * 38, -116, 6, INK);
    }
    poly(g, [-28, -84, -32, -116, -14, -100, 0, -122, 14, -100, 32, -116, 28, -84], '#f0544e', INK, 4);
    for (const x of [-32, 0, 32]) dot(g, x, x ? -118 : -124, 5, '#fff', INK, 2.5);
  },
};
