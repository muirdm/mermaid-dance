// How the contests look.
import { T, clamp } from './sim.js';
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star, eyes, smile, dice } from './look.js';
const S = Math.sin,
  C = Math.cos;
const big = (g, s, x, y, k, c, line = INK) => {
  g.font = `700 ${k}px "Sansita Swashed", Fredoka, system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.strokeStyle = line;
  g.lineWidth = k * 0.2;
  g.strokeText(s, x, y);
  g.fillStyle = c;
  g.fillText(s, x, y);
};
const crab = (g, x, y, t, mad) =>
  at(
    g,
    x,
    y + S(t * (6 + mad * 20)) * 3,
    () => {
      for (const d of [-1, 1]) {
        for (const k of [0, 1]) seg(g, d * 20, 2 + k * 5, d * (32 + k * 3), 12 + k * 4, INK, 5);
        at(
          g,
          d * 32,
          -14,
          () => shape(g, 'M-4 14C-15 8-18-8-9-15C-6-9-2-9 0-15C4-10 6-9 9-14C16-6 12 9 4 14Z', '#ff6a4d', INK, 3),
          d * (0.3 + S(t * 12) * 0.25 * mad),
        );
      }
      oval(g, 0, 0, 27, 18, `hsl(${14 - mad * 14} ${74 + mad * 20}% ${62 - mad * 14}%)`, INK, 4);
      eyes(g, 0, -18, 7, 9, 'cross', 0, 1, t);
      if (mad > 0.5)
        for (const d of [-1, 1]) {
          const a = (t * 2 + d) % 1;
          dot(g, d * 24, -26 - Math.abs(a) * 24, 5 + Math.abs(a) * 5, 'rgba(255,255,255,.7)');
        }
    },
    S(t * 9) * 0.1 * mad,
  );
const DRAW = {
  crab(g, w, x, t) {
    const p = w.S.p[x.has];
    if (p.out <= 0) crab(g, p.x, p.y - p.h - 24, t, clamp(x.t / x.fuse, 0, 1) ** 2);
  },
  walrus(g, w, x, t) {
    const X = 21.5 * T,
      Y = 13 * T,
      look = x.st === 'look',
      stir = x.st === 'stir';
    at(g, X, Y + 4, () => {
      g.scale(1.25, 1.25);
      oval(g, 10, -52, 118, 60, '#a8806a', INK, 5);
      shape(g, 'M116-40C150-60 168-40 160-20C150-28 140-22 132-14C124-22 112-24 104-18Z', '#a8806a', INK, 5);
      dot(g, -70, -92 - (look ? 14 : 0), 54, '#b8917a', INK, 5);
      g.save();
      g.translate(0, look ? -14 : 0);
      eyes(g, -78, -106, 11, 20, look ? 'cross' : stir ? 'wow' : 'sleep', -1, 0.6, t);
      for (const d of [-1, 1]) {
        shape(g, new Path2D(`M${-78 + d * 13} -72L${-78 + d * 17} -30L${-78 + d * 7} -72Z`), '#fff8e4', INK, 3.5);
        oval(g, -78 + d * 17, -80, 22, 17, '#d9bfa8', INK, 4);
      }
      dot(g, -78, -94, 8, INK);
      g.restore();
      if (!look) {
        for (let i = 0; i < 3; i++) {
          const a = (t * 0.5 + i / 3) % 1;
          g.save();
          g.globalAlpha = S(a * PI);
          big(g, 'z', -20 + a * 60, -150 - a * 70, 26 + a * 24, '#fff');
          g.restore();
        }
      } else big(g, '!', -78, -188, 60, '#ffe45e');
    });
    const E = w.L.exit;
    for (let i = 0; i < 4; i++)
      at(
        g,
        E.x + 8 + (i % 2) * 16,
        E.y - 12 - i * 15,
        () => {
          shape(g, 'M-24 0C-12-13 8-13 18-2L30-12V12L18 2C8 13-12 13-24 0Z', '#8fc4e8', INK, 3);
          dot(g, -13, -3, 2.6, INK);
        },
        i % 2 ? 0.1 : -0.12,
      );
  },
  cookies(g, w, x, t) {
    for (const c of x.l)
      at(
        g,
        c.x,
        c.y,
        () => {
          if (c.k === 'sock') return shape(g, 'M-9-22H9V4L22 12C26 22 14 26 4 22L-9 12Z', '#7f9fd0', INK, 3.5);
          const u = c.k === 'gold';
          if (u) glow(g, 0, 0, 40, '#ffe45e', 0.9);
          dot(g, 0, 0, 19, u ? '#ffd21f' : '#d99a5a', INK, 3.5);
          for (const [a, b] of [
            [-7, -6],
            [6, -8],
            [8, 5],
            [-4, 8],
            [0, 0],
          ])
            dot(g, a, b, 3, u ? '#fff' : '#5a3020');
        },
        c.k === 'sock' ? S(t * 5 + c.x) * 0.3 : t * 2 + c.x,
      );
    clockAt(g, w, x.t, 38);
  },
  toast(g, w, x, t) {
    for (const k in x.c)
      if (x.c[k] > 0) {
        const c = k % w.L.W,
          r = Math.floor(k / w.L.W),
          q = 1 - x.c[k] / 0.62;
        g.save();
        g.globalAlpha = q;
        rr(g, c * T + 2 + S(t * 60 + c) * 2, r * T, T - 4, 15, 5, '#8a4a20', INK, 3);
        g.restore();
      }
  },
  paint(g, w, x) {
    for (const k in x.c) {
      const c = k % w.L.W,
        r = Math.floor(k / w.L.W),
        col = WHO[x.c[k]];
      g.save();
      g.globalAlpha = 0.95;
      rr(g, c * T + 1, r * T - 4, T - 2, 14, 6, col);
      const z = dice(+k)();
      rr(g, c * T + 6 + z * 20, r * T + 4, 7, 12 + z * 9, 4, col);
      g.restore();
    }
    clockAt(g, w, x.t, 32);
  },
  stars(g, w, x, t) {
    const [c, r] = w.L.spots[x.at],
      X = (c + 0.5) * T,
      Y = (r + 0.5) * T,
      k = Math.min(1, (x.t || 0) * 4);
    glow(g, X, Y, 70, '#ffe9a8', 0.9);
    star(g, X, Y + S(t * 3) * 4 - (1 - k) * 200, 24, '#ffd21f', INK, 5, 0.5, -PI / 2 + S(t * 2) * 0.2);
  },
  snow(g, w, x, t) {
    for (const b of x.b) dot(g, b.x, b.y, 12, '#fff', INK, 3.5);
    for (const p of w.S.p)
      if (p.cold > 0 && p.out <= 0) {
        g.save();
        g.globalAlpha = 0.85;
        for (let i = 0; i < 5; i++) dot(g, p.x - 18 + i * 9, p.y - 74 + S(i * 2) * 8, 9, '#fff', '#8fd3ff', 2.5);
        g.restore();
        for (let i = 0; i < 3; i++) star(g, p.x + C(t * 7 + i * 2.1) * 28, p.y - 96 + S(t * 7 + i * 2.1) * 8, 8, '#ffe45e', INK);
      }
    clockAt(g, w, x.t, 40);
  },
  sumo() {},
};
let WHO = ['#ff7f5c', '#2fb8ad'];
const clockAt = (g, w, t, all) => {
  const X = (w.L.W * T) / 2,
    k = clamp(t / all, 0, 1);
  rr(g, X - 130, 16, 260, 16, 8, 'rgba(42,24,56,.45)', '#fff', 3);
  rr(g, X - 127, 19, 254 * k, 10, 5, t < 8 ? '#ff6f7f' : '#ffe45e');
};
export function duel(g, w, id, t, colors) {
  const x = w.S.x[id];
  if (!x) return;
  WHO = colors;
  DRAW[id]?.(g, w, x, t);
  const W = w.L.W * T;
  [0, 1].forEach((i) => {
    const X = i ? W / 2 + 200 : W / 2 - 200;
    rr(g, X - 48, 8, 96, 70, 24, colors[i], '#fff', 4);
    big(g, String(x.s[i]), X, 45, 46, '#fff', 'rgba(42,24,56,.55)');
  });
  if (x.go > 0) {
    const n = Math.ceil(x.go),
      a = x.go % 1;
    at(g, W / 2, 330, () => big(g, String(n), 0, 0, 150, '#ffe45e'), 0, 0.7 + a * 0.5);
  }
}
void TAU;
void poly;
void smile;
void DRAW;
