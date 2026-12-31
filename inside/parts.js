// What everybody in there looks like. Every picture stands around 0,0 and is as big as it says in body.js and cells.js.
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, at, eyes, smile } from '../two/look.js';
const S = Math.sin,
  C = Math.cos;
const blob = (g, r, n, wob, t, fill, line, lw = 4) => {
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const a = (i / 40) * TAU,
      q = r * (1 + wob * S(a * n + t) + wob * 0.5 * S(a * (n + 2) - t * 1.3));
    g.lineTo(C(a) * q, S(a) * q);
  }
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (line) {
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.lineJoin = 'round';
    g.stroke();
  }
};
// t: seconds. m: the mood. Each organ is somebody.
export const ORGAN = {
  brain(g, t, m = 'cross') {
    shape(
      g,
      'M-96 18C-116-22-100-74-58-80C-40-108 6-110 22-90C64-104 104-66 98-26C116 8 100 62 60 66C44 96-2 96-18 80C-58 92-92 60-96 18Z',
      '#f6a9c9',
      INK,
      6,
    );
    for (const d of [
      'M-58-80C-40-70-34-54-42-38M22-90C10-74 14-58 30-54M98-26C80-30 68-20 70-4M60 66C62 48 50 40 36 44M-18 80C-22 62-36 58-48 64M-96 18C-78 14-68 24-70 38M-20-86C-22-70-10-62 0-66M-80-30C-66-34-56-26-58-14M76 34C64 26 52 28 48 20',
    ])
      shape(g, d, null, '#d06f9c', 6);
    eyes(g, 0, -8, 15, 24, m, 0.2, 0.3, t);
    smile(g, 0, 30, 14, m === 'happy' ? 1 : 0.1, 5);
  },
  heart(g, t, m = 'wow') {
    shape(g, 'M-14-48C-16-70 0-78 8-70C16-80 34-74 32-54', '#6f7fe0', INK, 5);
    shape(g, 'M4 58C-40 38-64 4-54-26C-46-52-14-56 2-34C16-58 52-52 56-22C60 10 34 42 4 58Z', '#e8364f', INK, 6);
    shape(g, 'M-40-24C-38-36-28-40-20-38', null, '#ffb3bd', 7);
    eyes(g, 2, -8, 11, 17, m, 0, 0.2, t);
    smile(g, 2, 16, 11, m === 'sad' ? -0.7 : 0.9, 4.5);
  },
  lungs(g, t, m = 'happy') {
    shape(g, 'M-50 44C-66 0-40-58-4-62C34-66 62-24 60 20C58 56 22 66-6 58C-24 52-44 60-50 44Z', '#8fd6ee', INK, 6);
    shape(g, 'M10-58C6-30 4-10-2 8M4-18L-24 0M4-6L32 14M-2 8L-20 32M-2 8L18 38', null, '#3f93b8', 6);
    eyes(g, 6, -14, 10, 16, m, 0, 0, t);
    smile(g, 6, 10, 9, 1, 4);
  },
  liver(g, t, m = 'sleep') {
    shape(g, 'M-62 20C-74-18-46-50-4-52C34-54 66-40 64-18C62 8 26 14 6 32C-14 50-52 52-62 20Z', '#a63f3a', INK, 6);
    shape(g, 'M-46-10C-40-26-26-34-12-36', null, '#d97a68', 7);
    eyes(g, -8, -6, 9, 15, m, 0, 0, t);
    smile(g, -8, 13, 8, 0.6, 4);
  },
  stomach(g, t, m = 'ok') {
    shape(g, 'M22-62C18-44 22-36 8-34C-30-32-56-4-50 26C-44 54-4 60 22 46C42 36 52 14 50-8C48-26 40-34 40-60Z', '#f7b64d', INK, 6);
    shape(g, 'M-34 8C-30-6-20-14-8-16', null, '#ffe0a0', 7);
    eyes(g, 4, 2, 10, 16, m, 0, 0, t);
    smile(g, 4, 24, 10, 0.8, 4);
  },
  gut(g, t, m = 'sad') {
    rr(g, -82, -58, 164, 118, 46, '#ff9f7a', INK, 6);
    shape(g, 'M-60-32H46C70-32 70-6 46-6H-44C-68-6-68 20-44 20H48C70 20 68 42 46 42H-30', null, '#d9603f', 25);
    shape(g, 'M-60-32H46C70-32 70-6 46-6H-44C-68-6-68 20-44 20H48C70 20 68 42 46 42H-30', null, '#ffc0a0', 15);
    eyes(g, 0, -19, 11, 18, m, 0, 0, t);
    smile(g, 0, 8, 11, m === 'happy' ? 1 : -0.6, 4.5);
  },
  marrow(g, t, m = 'happy') {
    shape(
      g,
      'M-70-12C-84-40-56-56-40-38C-20-30 20-30 40-38C56-56 84-40 70-12C84 16 56 40 40 22C20 14-20 14-40 22C-56 40-84 16-70-12Z',
      '#fff0d6',
      INK,
      6,
    );
    rr(g, -44, -26, 88, 36, 17, '#d8344a', '#e8c79a', 5);
    for (const [x, y, c] of [
      [-32, -14, '#ff8a92'],
      [33, -4, '#ff8a92'],
      [-30, 1, '#fff'],
      [31, -17, '#fff'],
    ])
      dot(g, x, y, 5, c);
    eyes(g, 0, -11, 9, 13, m, 0, 0, t);
    smile(g, 0, 3, 7, 0.9, 3.5);
  },
  node(g, t, m = 'ok') {
    shape(g, 'M-32-18C-22-42 24-44 34-14C44 14 22 38-4 34C-14 32-12 20-20 16C-38 12-40-2-32-18Z', '#8fcf6e', INK, 5);
    for (const [x, y] of [
      [-12, -26],
      [14, -26],
      [25, 6],
      [8, 24],
    ])
      dot(g, x, y, 5, '#4f9b43');
    dot(g, -9, -4, 11, '#fff8d0', INK, 3.5);
    dot(g, 14, -4, 11, '#fff8d0', INK, 3.5);
    seg(g, -1, -4, 4, -4, INK, 3.5);
    dot(g, -8, -3, 5, INK);
    dot(g, 15, -3, 5, INK);
    smile(g, 3, 13, 6, 0.8, 3.5);
  },
  spine(g, t, m = 'sleep') {
    rr(g, -30, -24, 60, 48, 15, '#ffe08a', INK, 5);
    for (const d of [-1, 1]) rr(g, d * 34 - 7, -13, 14, 26, 6, '#fff0d6', INK, 4);
    eyes(g, 0, -5, 8, 12, m, 0, 0, t);
    smile(g, 0, 10, 6, m === 'sleep' ? 0.2 : 1, 3.5);
  },
  tail(g, t, m = 'ok', k = 0) {
    for (const s of [-1, 1]) {
      const q = 1 + 0.1 * S(t * (3 + k * 5) + (s > 0 ? PI : 0)) * k;
      g.save();
      g.translate(0, s * 74);
      g.scale(1, q);
      shape(g, 'M-160 0C-110-16-60-40 10-40C80-40 130-22 170 0C130 24 80 40 10 40C-60 40-110 16-160 0Z', '#e2564e', INK, 6);
      shape(g, 'M-120 0C-60-14 60-20 130 0M-110 8C-50 22 60 26 122 8M-70-16C-20-28 40-30 90-18', null, '#ff9d8c', 5);
      g.restore();
    }
    eyes(g, 20, -78, 11, 17, m, 0.4, 0, t);
    smile(g, 20, -56, 9, 1, 4);
  },
  fin(g, t, m = 'ok') {
    shape(g, 'M-20 26C-54 6-60-34-30-50C-20-30 20-30 30-50C60-34 54 6 20 26C10 34-10 34-20 26Z', '#ff9a86', INK, 6);
    eyes(g, 0, -4, 9, 14, m, 0, 0, t);
  },
  pancreas(g, t, m = 'ok') {
    shape(g, 'M-58 14C-66-14-44-34-18-28C6-40 34-30 52-14C70 0 62 20 44 18C26 20 14 34-8 32C-30 42-54 38-58 14Z', '#ffcf6b', INK, 5.5);
    for (const [x, y] of [
      [-44, 14],
      [-36, -12],
      [42, 2],
      [20, 20],
      [-22, 24],
    ])
      dot(g, x, y, 5, '#f0a63c');
    eyes(g, -4, -8, 9, 14, m, 0, 0, t);
    smile(g, -4, 12, 8, 0.9, 4);
  },
  kidney(g, t, m = 'ok') {
    shape(g, 'M-18 0C-18-20-30-24-26-42C-20-62 18-62 34-38C52-10 50 34 26 50C6 62-22 54-26 36C-30 20-18 18-18 0Z', '#c2465e', INK, 6);
    shape(g, 'M20-40C32-24 36-4 32 14', null, '#ec8b98', 6);
    shape(g, 'M-20 2C-34 4-40 14-46 28', null, INK, 13);
    shape(g, 'M-20 2C-34 4-40 14-46 28', null, '#ffd873', 7);
    eyes(g, 12, -12, 9, 15, m, 0, 0, t);
    smile(g, 12, 9, 8, 0.8, 4);
  },
  bladder(g, t, m = 'ok') {
    shape(g, 'M-16-46L-10-30M16-46L10-30', null, INK, 11);
    shape(g, 'M-16-46L-10-30M16-46L10-30', null, '#ffd873', 5);
    shape(g, 'M0-34C32-34 46-10 42 12C38 36 14 44 0 44S-38 36-42 12C-46-10-32-34 0-34Z', '#ffb3c4', INK, 6);
    eyes(g, 0, -4, 9, 14, m, 0, 0, t);
    smile(g, 0, 18, 8, m === 'wow' ? -0.7 : 0.8, 4);
  },
  // the pancreas, and the little cap that sits on top of a kidney
  glands(g, t, m = 'ok') {
    shape(g, 'M-46 26C-56 2-38-16-16-12C4-22 34-14 50 0C64 12 56 28 40 28C24 30 10 42-8 40C-28 48-42 44-46 26Z', '#ffcf6b', INK, 5.5);
    shape(g, 'M-28-22C-24-54 0-60 8-48C22-58 40-40 34-20C18-30-10-32-28-22Z', '#ff9330', INK, 5.5);
    eyes(g, 0, 6, 9, 14, m, 0, 0, t);
    smile(g, 0, 24, 7, 0.8, 4);
  },
  arms(g, t, m = 'ok') {
    rr(g, -52, -18, 104, 36, 18, '#e2564e', INK, 5);
    eyes(g, 0, -4, 7, 11, m, 0, 0, t);
  },
  skin(g, t, m = 'wow') {
    rr(g, -56, -40, 112, 80, 24, '#ffb09a', INK, 6);
    shape(g, 'M-34-24h0M30 22h0M-30 20h0M34-20h0', null, '#e2785f', 9);
    eyes(g, 0, -8, 12, 19, m, 0, 0, t);
    smile(g, 0, 18, 9, -0.4, 4.5);
  },
};
// Small eyes, for the smallest of them.
const pins = (g, y, gap, r) => {
  for (const d of [-1, 1]) {
    dot(g, d * gap, y, r, '#fff');
    dot(g, d * gap + 0.5, y + 0.3, r * 0.6, INK);
  }
};
const face = (g, r, m, t, y = 0) => eyes(g, 0, y, r * 0.24, r * 0.36, m, 0, 0.3, t);
export const CELL = {
  macro(g, t) {
    blob(g, 25, 5, 0.09, t * 2, '#d8c4ff', INK, 3.5);
    oval(g, 6, 8, 9, 6, '#9a78e0');
    face(g, 25, 'ok', t, -4);
    smile(g, 0, 6, 7, 1.1, 3);
  },
  neutro(g, t) {
    blob(g, 14, 4, 0.05, t * 3, '#fff6d2', INK, 3);
    for (const [x, y] of [
      [-5, 5],
      [1, 7],
      [6, 4],
    ])
      dot(g, x, y, 3.4, '#a06be0');
    face(g, 15, 'cross', t, -3);
  },
  plate(g) {
    g.beginPath();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU,
        r = i % 2 ? 6.5 : 11.5;
      g.lineTo(C(a) * r, S(a) * r);
    }
    g.closePath();
    g.fillStyle = '#ffd24a';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 2.6;
    g.lineJoin = 'round';
    g.stroke();
    dot(g, -2.4, -1, 1.5, INK);
    dot(g, 2.4, -1, 1.5, INK);
  },
  bcell(g, t) {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.3;
      g.save();
      g.rotate(a);
      shape(g, 'M0-15V-21M0-21L-4-26M0-21L4-26', null, INK, 5);
      shape(g, 'M0-15V-21M0-21L-4-26M0-21L4-26', null, '#ffe45e', 2.4);
      g.restore();
    }
    dot(g, 0, 0, 16, '#6fc0f5', INK, 3.4);
    face(g, 17, 'ok', t, -2);
    smile(g, 0, 6, 4.5, 0.8, 2.6);
  },
  mender(g, t) {
    blob(g, 16, 3, 0.05, t * 2, '#6fe0c0', INK, 3.2);
    dot(g, 10, 9, 7, '#ffd873', INK, 2.6);
    dot(g, 10, 9, 2.4, INK);
    rr(g, -12, -17, 24, 8, 4, '#ff9330', INK, 2.6);
    face(g, 17, 'ok', t, -2);
  },
  breaker(g, t) {
    blob(g, 16, 4, 0.06, t * 2, '#ff9f5a', INK, 3.2);
    rr(g, -13, -20, 26, 11, 5, '#ffd24a', INK, 2.6);
    face(g, 17, 'cross', t, -1);
    seg(g, 12, 13, 20, -6, INK, 5.5);
    seg(g, 12, 13, 20, -6, '#b98a5a', 2.4);
    rr(g, 13, -12, 14, 8, 3, '#c9d2dc', INK, 2.4);
  },
  builder(g, t) {
    blob(g, 14, 3, 0.05, t * 2, '#8fd0ff', INK, 3);
    rr(g, -11, -18, 22, 10, 5, '#ffd24a', INK, 2.6);
    face(g, 15, 'ok', t, -1);
    smile(g, 0, 6, 4, 0.9, 2.4);
    rr(g, 6, 6, 12, 9, 2.5, '#fff0d6', INK, 2.4);
  },
  // a big flat one with a magnifying glass
  tcell(g, t) {
    blob(g, 16, 7, 0.05, t * 2, '#ff8fb0', INK, 3.2);
    face(g, 17, 'cross', t, -3);
    smile(g, 0, 6, 4, 0.5, 2.6);
    seg(g, 13, 12, 18, 17, INK, 5);
    dot(g, 9, 8, 6, '#d8f6ff', INK, 2.6);
  },
  calmer(g, t) {
    blob(g, 16, 3, 0.05, t * 1.2, '#b9f0d0', INK, 3.2);
    face(g, 17, 'sleep', t, -1);
    smile(g, 0, 5, 5, 1, 2.6);
    // a flower, of all things
    for (let i = 0; i < 5; i++) dot(g, 11 + C(i * 1.257) * 4.2, -13 + S(i * 1.257) * 4.2, 3, '#fff', INK, 1.4);
    dot(g, 11, -13, 2.6, '#ffc23d');
  },
  alarm(g, t, m = 'wow') {
    blob(g, 19, 4, 0.03, 0, m === 'cross' ? '#ff6f59' : m === 'sleep' ? '#a9b4d8' : '#f7a13d', INK, 3.4);
    for (let i = 0; i < 9; i++) dot(g, C(i * 0.698) * 13, S(i * 0.698) * 13, 2.4, m === 'sleep' ? '#7c88b4' : '#c2410f');
    face(g, 18, m, t, -2);
    if (m === 'cross') dot(g, 0, 8, 4.5, INK);
    else smile(g, 0, 7, 4, m === 'sleep' ? 0.8 : 0.2, 2.6);
    dot(g, 0, -21, 4, '#ffe45e', INK, 2.4);
  },
  pal(g, t) {
    rr(g, -12, -8.5, 24, 17, 8.5, '#57c9b0', INK, 2.8);
    pins(g, -2 + S(t) * 0.4, 5, 3.1);
    smile(g, 0, 2.6, 3.4, 1, 2);
  },
  red(g, t, on = true) {
    dot(g, 0, 0, 11, on ? '#ff3f4f' : '#8c4a86', INK, 2.8);
    dot(g, 0, 0, 5, on ? '#c81f36' : '#643069');
    if (on) dot(g, -4.5, -5, 2.4, '#ffc2c6');
  },
};
export const GERM = {
  rod(g, t) {
    for (let i = 0; i < 4; i++) {
      const x = -9 + i * 6;
      seg(g, x, 0, x + S(t * 6 + i) * 3, 12, '#2f6b2a', 2);
      seg(g, x, 0, x - S(t * 6 + i) * 3, -12, '#2f6b2a', 2);
    }
    rr(g, -14, -8.5, 28, 17, 8.5, '#8be04e', INK, 3);
    eyes(g, 3, -1, 3.8, 5, 'cross', 1, 0, t);
  },
  slick(g, t) {
    oval(g, 0, 0, 20, 16, '#e3b8ff88', '#fff', 2.4);
    rr(g, -12, -8.5, 24, 17, 8.5, '#b04ad8', INK, 3);
    eyes(g, 2, -1, 3.8, 5, 'cross', 1, 0, t);
    shape(g, 'M-14-7C-10-12-4-14 2-14', null, '#fff', 3);
  },
  // tiny, with little knobs all around it, and very pleased with itself
  sniff(g, t) {
    for (let i = 0; i < 8; i++) {
      const a = i * 0.785 + t * 0.5;
      seg(g, C(a) * 6, S(a) * 6, C(a) * 10.5, S(a) * 10.5, INK, 2);
      dot(g, C(a) * 10.5, S(a) * 10.5, 2, '#eaff7a', INK, 1.2);
    }
    dot(g, 0, 0, 7.4, '#b6e22e', INK, 2.4);
    pins(g, -0.6, 2.9, 2.1);
  },
  cramp(g, t) {
    g.beginPath();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU,
        r = i % 2 ? 9 : 14.5;
      g.lineTo(C(a) * r, S(a) * r);
    }
    g.closePath();
    g.fillStyle = '#a24ad0';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 2.8;
    g.lineJoin = 'round';
    g.stroke();
    pins(g, -1, 4, 3);
    seg(g, -8, -6, -2, -3.6, INK, 2);
    seg(g, 8, -6, 2, -3.6, INK, 2);
    smile(g, 0, 5, 3, -0.6, 2);
  },
  dust(g) {
    for (let i = 0; i < 9; i++) dot(g, C(i * 0.698) * 7.5, S(i * 0.698) * 7.5, 2.4, '#ffd24a', INK, 1.2);
    dot(g, 0, 0, 7, '#ffe27a', INK, 2);
    dot(g, -2.2, -1, 1.2, INK);
    dot(g, 2.2, -1, 1.2, INK);
  },
  nest(g, t) {
    blob(g, 32, 6, 0.06, t * 1.2, '#7ea83a', INK, 4);
    blob(g, 24, 5, 0.06, -t, '#a9cf4e', null);
    for (const [x, y, r] of [
      [-10, -8, 7],
      [9, -4, 8],
      [-3, 11, 6],
    ]) {
      dot(g, x, y, r, '#fff', INK, 2.4);
      dot(g, x + S(t) * 1.6, y + C(t * 0.7) * 1.6, r * 0.45, INK);
    }
  },
};
// One of the cells that live along the airways, with somebody at home.
export const ROOM = (g, t, m) => {
  rr(g, -17, -17, 34, 34, 12, m === 'sick' ? '#a8d86a' : '#ffc4b0', INK, 3.4);
  if (m === 'sick')
    for (const [x, y] of [
      [-10, 9],
      [9, 10],
      [11, -10],
    ])
      dot(g, x, y, 3, '#5f9a2a');
  eyes(g, 0, -4, 4.4, 6.5, m === 'sick' ? 'dizzy' : 'ok', 0, 0, t);
  smile(g, 0, 6, 5, m === 'sick' ? -0.7 : 0.8, 2.6);
};
export const water = (g) => shape(g, 'M0-13C6-4 10 1 10 5C10 11 5 13 0 13S-10 11-10 5C-10 1-6-4 0-13Z', '#5cc8f5', INK, 2.6);
export const calc = (g) => {
  rr(g, -9, -9, 18, 18, 5, '#fff0d6', INK, 2.6);
  dot(g, -3, -2, 2.2, '#e0c49a');
  dot(g, 3.5, 3, 2.6, '#e0c49a');
};
export const salt = (g) => {
  poly(g, [0, -11, 10, -5, 10, 6, 0, 11, -10, 6, -10, -5], '#dfe9f5', INK, 2.6);
  shape(g, 'M-10-5L0 0L10-5M0 0V11', null, '#9fb4cc', 2);
};
export const waste = (g) => {
  blob(g, 9.5, 5, 0.12, 0.4, '#b9a13a', INK, 2.6);
  dot(g, -2.4, -1, 1.4, INK);
  dot(g, 2.8, -1, 1.4, INK);
};
export const key = (g) => {
  dot(g, -5.5, 0, 6, '#ffd24a', INK, 2.6);
  dot(g, -5.5, 0, 2, INK);
  seg(g, 0.5, 0, 12, 0, INK, 6);
  seg(g, 0.5, 0, 11.5, 0, '#ffd24a', 2.6);
  seg(g, 9, 0, 9, 5, INK, 3);
};
export const air = (g) => {
  dot(g, 1, 1, 10.5, '#d8f6ff', INK, 2.6);
  dot(g, -3, -3, 2.6, '#fff');
};
export const sugar = (g) => {
  rr(g, -8, -8, 16, 16, 4, '#fff', INK, 2.6);
  seg(g, -3, -3, 3, -3, '#b9d9f0', 2.4);
};
export const protein = (g) => {
  shape(g, 'M-9 4C-9-6-1-1 0-6C2-12 11-7 8 1C6 6 1 2 0 7C-2 12-9 11-9 4Z', '#ff9ec6', INK, 2.6);
};
// A picture of anybody, for a button or a page. px: how wide.
export function mug(kind, id, px = 60, o = {}) {
  const c = document.createElement('canvas'),
    d = Math.min(2.5, devicePixelRatio || 1) * 1.2;
  c.width = c.height = Math.round(px * d);
  c.style.width = c.style.height = px + 'px';
  const g = c.getContext('2d'),
    R = { organ: 100, cell: 29, germ: 27, thing: 14 }[kind],
    r =
      {
        brain: 116,
        tail: 172,
        gut: 94,
        lungs: 74,
        heart: 78,
        liver: 76,
        stomach: 72,
        marrow: 88,
        node: 50,
        spine: 48,
        fin: 66,
        arms: 62,
        skin: 68,
        neutro: 18,
        plate: 15,
        bcell: 29,
        mender: 21,
        macro: 31,
        red: 14,
        rod: 19,
        slick: 24,
        nest: 40,
        tcell: 22,
        calmer: 22,
        alarm: 27,
        pal: 16,
        sniff: 14,
        cramp: 18,
        dust: 12,
        pancreas: 68,
        kidney: 62,
        bladder: 58,
        glands: 66,
        breaker: 27,
        builder: 21,
        calc: 13,
        salt: 14,
        waste: 13,
        key: 15,
        water: 15,
        air: 13,
        sugar: 13,
        protein: 15,
      }[id] || R;
  g.translate(c.width / 2, c.height / 2);
  g.scale(c.width / 2 / r, c.width / 2 / r);
  if (id === 'heart') g.translate(0, 8);
  const f = { organ: ORGAN, cell: CELL, germ: GERM, thing: { sugar, protein, water, air, calc, salt, waste, key } }[kind][id];
  f(g, o.t ?? 1.3, o.mood);
  c.setAttribute('aria-hidden', 'true');
  return c;
}
export { INK, PI, TAU, dot, rr, seg, shape, at, poly, oval };
