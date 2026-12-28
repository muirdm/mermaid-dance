// The Two of Us, on the screen. A room is one picture that never moves, and everything else is drawn on top of it every time.
import { T, SNOW, BRICK, ROCK, SPIKE, clamp } from './sim.js';
import { SYS } from './sim.js';
import { lampAt, grip } from './s1.js';
import { turned, flipper, SHAPES } from './s2.js';
import {
  INK,
  PI,
  TAU,
  mk,
  rr,
  dot,
  oval,
  shape,
  poly,
  seg,
  glow,
  at,
  star,
  cog,
  dice,
  THEMES,
  backdrop,
  walls,
  block,
  goo,
  eyes,
  smile,
  KINDS,
} from './look.js';
import { BOSS, FLOAT } from './bosses.js';
import { PROP } from './props.js';
import { duel } from './duel.js';
import { mermaid, HER } from '../action/art.js';
const S = Math.sin,
  C = Math.cos;
void SHAPES;
export const WHO = ['#ff7f5c', '#2fb8ad']; // the two of them: coral and sea green
const HOLE = ['#ff9330', '#3fa8f0'],
  TWO = ['#f0544e', '#4c8fe8'];
const ease = (a) => a * a * (3 - 2 * a);

/* ---------- things ---------- */
// (g, d, s, q): the thing itself, how it is doing, and q for everything else: t, w, th (colors), me (whose screen this is).
const bar = (g, x0, y0, x1, h, q, c = q.th.ledge, c2 = q.th.ledge2) => {
  rr(g, x0, y0, x1 - x0, h, 6, c, INK, 3.5);
  g.save();
  g.globalAlpha *= 0.55;
  for (let x = x0 + 22; x < x1 - 8; x += 30) seg(g, x, y0 + 4, x, y0 + h - 4, c2, 3);
  g.restore();
};
const bell = (g, x, y, on, t, c = '#ffd873') => {
  seg(g, x, y - 46, x, y - 24, INK, 6);
  seg(g, x, y - 46, x, y - 24, '#e0a860', 2.5);
  at(
    g,
    x,
    y - 26,
    () => {
      dot(g, 0, 25, 5.5, INK);
      shape(g, 'M-17 20C-12 14-14-2 0-5C14-2 12 14 17 20Z', c, INK, 3.5);
      shape(g, 'M-6 12C-6 6-5 2-2 0', null, '#fff', 3);
    },
    on ? S(t * 16) * 0.35 : S(t * 1.5 + x) * 0.04,
  );
  if (on) {
    g.strokeStyle = c;
    g.lineWidth = 3;
    for (const r of [26, 34]) {
      g.beginPath();
      g.arc(x, y - 16, r, -0.5, 0.5);
      g.stroke();
      g.beginPath();
      g.arc(x, y - 16, r, PI - 0.5, PI + 0.5);
      g.stroke();
    }
  }
};
const D = {
  plate(g, d, s, q) {
    const w = d.w * T,
      on = s.on,
      u = d.up ? -1 : 1,
      y = d.up ? d.y - T : d.y,
      c = d.by === 0 || d.by === 1 ? WHO[d.by] : d.by === 'box' ? '#c98f4e' : d.heavy ? '#8f9db0' : '#ffd21f';
    g.save();
    g.translate(d.x, y);
    g.scale(1, u);
    rr(g, -w / 2 + 2, -7, w - 4, 9, 4, '#5a4a6a', INK, 3);
    rr(g, -w / 2 + 7, on ? -10 : -17, w - 14, on ? 6 : 13, 5, on ? '#7fe0a0' : c, INK, 3);
    if (d.heavy && !on) {
      g.globalAlpha = 0.9;
      rr(g, -8, -36, 16, 12, 3, '#8f9db0', INK, 2.5);
      shape(g, 'M-4-36C-4-43 4-43 4-36', null, INK, 3);
    }
    if (d.by === 'box' && !on) rr(g, -8, -36, 16, 14, 2, '#c98f4e', INK, 2.5);
    g.restore();
    if (d.hold && s.c > 0 && s.c < d.hold) {
      g.strokeStyle = '#7fe0a0';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(d.x, y - 32 * u, 11, -PI / 2, -PI / 2 + (TAU * s.c) / d.hold);
      g.stroke();
    }
    void q;
  },
  door(g, d, s, q) {
    const w = d.w * T,
      y0 = d.y - d.h * T,
      y1 = d.y - d.h * T * s.a;
    g.save();
    g.globalAlpha *= 0.4;
    seg(g, d.x, y0, d.x, d.y, INK, 5);
    g.restore();
    if (s.a > 0.97) return rr(g, d.x - w / 2, y0 - 8, w, 12, 5, q.th.door, INK, 3.5);
    rr(g, d.x - 15, y0, 30, y1 - y0, 7, q.th.door, INK, 4);
    g.save();
    g.beginPath();
    g.rect(d.x - 13, y0 + 2, 26, y1 - y0 - 4);
    g.clip();
    g.globalAlpha *= 0.3;
    for (let y = y0 - 20; y < y1; y += 26) seg(g, d.x - 18, y + 18, d.x + 18, y, '#fff', 7);
    g.restore();
    if (y1 - y0 > 60) dot(g, d.x, (y0 + y1) / 2, 8, '#ffd873', INK, 3);
  },
  lift(g, d, s, q) {
    const x = d.x + s.x,
      y = d.y + s.y,
      w = d.w * T;
    g.save();
    g.globalAlpha *= 0.3;
    seg(g, d.x, d.y + 8, d.x + (d.dx || 0) * T, d.y + 8 + (d.dy || 0) * T, INK, 6);
    g.restore();
    if (d.solid) {
      rr(g, x - w / 2, y, w, d.h * T, 8, q.th.brick, INK, 4);
    } else {
      bar(g, x - w / 2, y, x + w / 2, 18, q, '#8fd0c4', '#4a8f88');
      cog(g, x, y + 20, 12, '#d9b45a', INK, (s.x + s.y) / 20, 8);
    }
  },
  box(g, d, s, q) {
    const w = d.w * T - 4,
      h = d.h * T - 2,
      x = s.x,
      y = s.y,
      iron = d.heavy;
    at(g, x, y, () => {
      rr(g, -w / 2, -h, w, h, 6, iron ? '#8f9db0' : '#d99a5a', INK, 4);
      if (iron) {
        rr(g, -w / 2 + 8, -h + 8, w - 16, h - 16, 4, '#a9b6c6');
        shape(g, new Path2D(`M-9 ${-h / 2 + 10}L-6 ${-h / 2 - 8}H6L9 ${-h / 2 + 10}Z`), '#5a6474');
        dot(g, 0, -h / 2 - 11, 5, null, '#5a6474', 3.5);
      } else {
        g.globalAlpha *= 0.7;
        seg(g, -w / 2 + 8, -h + 8, w / 2 - 8, -8, '#a86e34', 6);
        seg(g, w / 2 - 8, -h + 8, -w / 2 + 8, -8, '#a86e34', 6);
        g.globalAlpha /= 0.7;
        rr(g, -w / 2 + 5, -h + 5, w - 10, h - 10, 3, null, '#a86e34', 4);
      }
    });
    void q;
  },
  spring(g, d, s, q) {
    if (!q.w.is(d.when)) g.globalAlpha *= 0.4;
    const h = s.c ? 30 : 15;
    for (let i = 0; i < 3; i++) seg(g, d.x - 13, d.y - 3 - (i * h) / 3, d.x + 13, d.y - 3 - ((i + 0.5) * h) / 3, INK, 4);
    rr(g, d.x - 21, d.y - h - 8, 42, 9, 4, '#ff7ab0', INK, 3);
  },
  fan(g, d, s, q) {
    const on = q.w.is(d.when);
    rr(g, d.x - (d.w * T) / 2 + 4, d.y - 10, d.w * T - 8, 10, 4, '#5a6474', INK, 3);
    if (on)
      for (let i = 0; i < 9; i++) {
        const a = (q.t * 0.9 + i * 0.37) % 1,
          x = d.x + S(i * 7) * d.w * 18;
        g.globalAlpha = 0.5 * S(a * PI);
        seg(g, x, d.y - a * d.h * T, x, d.y - a * d.h * T - 26, '#fff', 4);
      }
  },
  ticket(g, d, s, q) {
    if (s.got) return;
    const y = d.y - 26 + S(q.t * 2.4) * 5;
    glow(g, d.x, y, 44, '#ffe9a8', 0.8);
    at(
      g,
      d.x,
      y,
      () => {
        shape(g, 'M-20-12H20V-5A5 5 0 0 0 20 5V12H-20V5A5 5 0 0 0-20-5Z', '#ffd21f', INK, 3);
        star(g, 0, 0, 8, '#fff', INK);
      },
      S(q.t * 1.7) * 0.2,
    );
  },
  bridge(g, d, s, q) {
    const w = d.w * T,
      x = d.x - w / 2;
    g.save();
    if (s.a < 0.03) {
      g.globalAlpha *= 0.35;
      g.setLineDash([9, 11]);
      seg(g, x + 6, d.y + 8, x + w - 6, d.y + 8, '#fff', 4);
    } else {
      g.beginPath();
      g.rect(x - 4, d.y - 6, (w + 8) * s.a, 36);
      g.clip();
      bar(g, x, d.y, x + w, 18, q, '#ffd873', '#c98f2e');
    }
    g.restore();
  },
  glass(g, d) {
    g.save();
    g.globalAlpha *= 0.4;
    rr(g, d.x - (d.w * T) / 2, d.y - d.h * T, d.w * T, d.h * T, 4, '#bff0f5', '#fff', 4);
    g.restore();
    seg(g, d.x - 8, d.y - d.h * T + 14, d.x + 8, d.y - d.h * T + 44, 'rgba(255,255,255,.7)', 4);
  },
  sign() {},
  weight(g, d, s) {
    const y = d.y - T + s.a * d.h * T;
    seg(g, d.x, d.y - T, d.x, y, INK, 5);
    shape(g, new Path2D(`M${d.x - 30} ${y + 40}L${d.x - 20} ${y}H${d.x + 20}L${d.x + 30} ${y + 40}Z`), '#5a6474', INK, 4);
  },
  handle(g, d, s, q) {
    bell(g, d.x, d.y, s.c > 0, q.t);
    if (d.hold && s.c > 0 && s.c < d.hold) {
      g.strokeStyle = '#7fe0a0';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(d.x, d.y - 14, 26, -PI / 2, -PI / 2 + (TAU * s.c) / d.hold);
      g.stroke();
    }
  },
  figure(g, d, s) {
    const x = d.x + (s.x || 0),
      w = d.w * T,
      h = d.h * T;
    seg(g, x, d.y, x, d.y - h * 0.4, '#5a3a24', 6);
    rr(g, x - w / 2, d.y - h, w, h, 9, '#3a2a50', INK, 4);
    star(g, x, d.y - h / 2, Math.min(w, h) * 0.3, '#ffd873');
  },
  item(g, d, s, q) {
    if (s.used || !q.w.is(d.when)) return;
    const y = s.y - (s.by >= 0 ? 0 : 2);
    if (s.by < 0) glow(g, s.x, y - 12, 28, '#ffe9a8', 0.6);
    if (d.kind === 'seed') {
      oval(g, s.x, y - 12, 10, 13, '#a86e34', INK, 3);
      shape(
        g,
        new Path2D(
          `M${s.x} ${y - 24}C${s.x + 2} ${y - 34} ${s.x + 12} ${y - 34} ${s.x + 14} ${y - 32}C${s.x + 12} ${y - 24} ${s.x + 6} ${y - 22} ${s.x} ${y - 24}Z`,
        ),
        '#5cc455',
        INK,
        2.5,
      );
    } else {
      const c = d.kind === 'rusty' ? '#b0663a' : '#ffd21f';
      dot(g, s.x - 8, y - 13, 7.5, null, INK, 9);
      seg(g, s.x, y - 13, s.x + 17, y - 13, INK, 9);
      seg(g, s.x + 14, y - 13, s.x + 14, y - 4, INK, 8);
      dot(g, s.x - 8, y - 13, 7.5, null, c, 4);
      seg(g, s.x, y - 13, s.x + 17, y - 13, c, 4);
      seg(g, s.x + 14, y - 12, s.x + 14, y - 5, c, 4);
    }
  },
  slot(g, d, s, q) {
    if (d.pic === 'box') return chest(g, d.x, d.y, 0, s.on);
    if (d.kind === 'seed') {
      shape(
        g,
        new Path2D(`M${d.x - 42} ${d.y + 3}C${d.x - 30} ${d.y - 20} ${d.x + 30} ${d.y - 20} ${d.x + 42} ${d.y + 3}Z`),
        '#6d4226',
        INK,
        4,
      );
      oval(g, d.x, d.y - 11, 15, 4, '#4a2a18');
      if (s.on) {
        seg(g, d.x, d.y - 12, d.x, d.y - 36, INK, 7);
        seg(g, d.x, d.y - 12, d.x, d.y - 36, '#5cc455', 3.5);
        for (const k of [-1, 1]) oval(g, d.x + k * 10, d.y - 38, 10, 6, '#5cc455', INK, 3, k * -0.4);
      } else {
        g.save();
        g.globalAlpha *= 0.75 + S(q.t * 4) * 0.25;
        g.setLineDash([6, 6]);
        oval(g, d.x, d.y - 32, 13, 17, null, '#fff', 4);
        g.restore();
      }
    } else {
      rr(g, d.x - 16, d.y - 42, 32, 40, 8, s.on ? '#7fe0a0' : '#d9b45a', INK, 4);
      dot(g, d.x, d.y - 27, 6, INK);
      poly(g, [d.x - 4, d.y - 26, d.x + 4, d.y - 26, d.x + 6, d.y - 11, d.x - 6, d.y - 11], INK);
    }
  },
  tree(g, d, s) {
    if (s.a < 0.02) return;
    const top = Math.max(...d.up.map((u) => u[1])) * T * ease(s.a);
    shape(
      g,
      new Path2D(
        `M${d.x - 15} ${d.y}C${d.x - 7} ${d.y - top * 0.5} ${d.x - 9} ${d.y - top * 0.8} ${d.x - 5} ${d.y - top - 20}H${d.x + 5}C${d.x + 9} ${d.y - top * 0.8} ${d.x + 7} ${d.y - top * 0.5} ${d.x + 15} ${d.y}Z`,
      ),
      '#8f5a34',
      INK,
      4,
    );
    for (const [x, y] of [
      [0, 44],
      [-32, 22],
      [32, 24],
    ])
      dot(g, d.x + x * s.a, d.y - top - y * s.a, 30 * s.a, '#5cb85a', INK, 4);
    for (const [dx, dy, w] of d.up) {
      const X = d.x + dx * T,
        Y = d.y - dy * T,
        k = clamp(s.a * 1.6 - 0.6, 0, 1);
      if (k <= 0) continue;
      seg(g, d.x, Y + 14, X, Y + 8, INK, 12);
      seg(g, d.x, Y + 14, X, Y + 8, '#8f5a34', 6);
      rr(g, X - (w * T * k) / 2, Y, w * T * k, 15, 7, '#7ccf6a', INK, 3.5);
    }
  },
  stone(g, d, s, q) {
    const now = q.plane === 1,
      y = now ? s.ny : s.y,
      w = d.w * T - 4,
      h = d.h * T - 2;
    rr(g, s.x - w / 2, y - h, w, h, 13, now ? '#8fa08a' : '#b5bccb', INK, 4);
    at(g, s.x, y - h / 2, () => {
      eyes(g, 0, -4, 7, 10, now ? 'sleep' : 'ok', 0, 1, q.t);
      smile(g, 0, 9, 7, 1, 3);
    });
    if (now) {
      g.beginPath();
      for (let i = 0; i < 4; i++) g.arc(s.x - w / 2 + 8 + (i * (w - 16)) / 3, y - h + 1, 7, PI, 0);
      g.fillStyle = '#6fae55';
      g.fill();
    }
  },
  rail(g, d, s) {
    const ax = d.axis === 'x',
      x = d.x + s.x,
      y = d.y + s.y,
      w = d.w * T,
      lo = (d.lo ?? 0) * T,
      hi = (d.hi ?? 0) * T;
    g.save();
    g.globalAlpha *= 0.42;
    ax ? seg(g, d.x + lo - w / 2, d.y + 10, d.x + hi + w / 2, d.y + 10, INK, 9) : seg(g, d.x, d.y + lo, d.x, d.y + hi + 14, INK, 9);
    g.restore();
    rr(g, x - w / 2, y, w, 20, 7, '#9fb0c4', INK, 4);
    rr(g, x - w / 2 + 6, y + 4, w - 12, 4, 2, '#dfe8f2');
    for (const k of [-1, 1]) dot(g, x + k * (w / 2 - 12), y + 12, 3.5, '#4a5568');
    star(g, x, y + 11, 7, '#ffd21f');
  },
  metal(g, d, s, q) {
    D.box(g, { ...d, heavy: 1 }, s, q);
  },
  ball(g, d, s) {
    if (s.in) return;
    at(
      g,
      s.x,
      s.y - 17,
      () => {
        dot(g, 0, 0, 17, '#f0544e', INK, 3.5);
        g.save();
        g.beginPath();
        g.arc(0, 0, 15, 0, TAU);
        g.clip();
        g.fillStyle = '#ffd21f';
        g.fillRect(-20, -5, 40, 10);
        g.restore();
        dot(g, 0, 0, 4, '#fff');
      },
      s.a,
    );
  },
  cup(g, d, s) {
    const w = d.w * T,
      h = d.h * T;
    shape(
      g,
      new Path2D(`M${d.x - w / 2 + 3} ${d.y - h + 8}L${d.x - w / 2 + 12} ${d.y}H${d.x + w / 2 - 12}L${d.x + w / 2 - 3} ${d.y - h + 8}`),
      s.on ? '#7fe0a0' : '#ffd873',
      INK,
      4.5,
    );
    if (s.on) dot(g, d.x, d.y - h + 14, 15, '#f0544e', INK, 3.5);
  },
  broom(g, d, s) {
    rr(g, d.x - 24, d.y - 6, 48, 8, 3, '#5a4a6a', INK, 3);
    at(
      g,
      d.x,
      d.y - 8,
      () => {
        seg(g, 0, -34, 0, -10, INK, 7);
        seg(g, 0, -34, 0, -10, '#b98a5c', 3.5);
        poly(g, [-8, -14, 8, -14, 13, 0, -13, 0], '#ffd21f', INK, 3);
      },
      s.c > 0 ? S(s.c * 30) * 0.25 : 0.15,
    );
  },
  flipper(g, d, s) {
    const [a, b, x, y] = flipper(d, s.a);
    seg(g, a, b, x, y, INK, 24);
    seg(g, a, b, x, y, d.side === 'l' ? '#f0544e' : '#4c8fe8', 16);
    dot(g, a, b, 6, '#fff');
  },
  slope(g, d) {
    const P = d.p.map((v, i) => (i % 2 ? d.y : d.x) + v * T);
    seg(g, ...P, INK, 12);
    seg(g, ...P, '#ffd21f', 5);
  },
  bumper(g, d, s) {
    const r = 26 * (d.size || 1) + (s.c > 0 ? 6 : 0);
    dot(g, d.x, d.y - 24, r, s.c > 0 ? '#fff' : '#ff7ab0', INK, 4);
    dot(g, d.x, d.y - 24, r * 0.62, '#ffd21f', INK, 3);
    star(g, d.x, d.y - 24, r * 0.4, '#fff');
  },
  target(g, d, s) {
    const on = s.on > 0;
    glow(g, d.x, d.y - d.h * 24, 34, on ? '#7fe0a0' : '#ffe45e', on ? 0.9 : 0.35);
    rr(g, d.x - (d.w * T) / 2 + 6, d.y - d.h * T + 6, d.w * T - 12, d.h * T - 12, 9, on ? '#7fe0a0' : '#ffd21f', INK, 4);
    star(g, d.x, d.y - d.h * 24, 11, on ? '#fff' : '#f0544e');
  },
  candle(g, d, s, q) {
    rr(g, d.x - 9, d.y - 32, 18, 32, 5, '#fff3d8', INK, 3.5);
    rr(g, d.x - 15, d.y - 7, 30, 8, 3, '#d9b45a', INK, 3);
    seg(g, d.x, d.y - 32, d.x, d.y - 38, INK, 3);
    if (s.on > 0) {
      const f = 1 + S(q.t * 13 + d.x) * 0.12;
      glow(g, d.x, d.y - 46, 90, '#ffd873', 0.75);
      shape(
        g,
        new Path2D(
          `M${d.x} ${d.y - 66 * f}C${d.x + 12} ${d.y - 52} ${d.x + 9} ${d.y - 37} ${d.x} ${d.y - 37}C${d.x - 9} ${d.y - 37} ${d.x - 12} ${d.y - 52} ${d.x} ${d.y - 66 * f}Z`,
        ),
        '#ff9330',
        INK,
        2.5,
      );
    }
  },
  crate(g, d, s) {
    if (s.on) {
      g.save();
      g.globalAlpha *= 0.6;
      for (const [x, a] of [
        [-20, 0.4],
        [4, -0.2],
        [22, 0.7],
      ])
        at(g, d.x + x, d.y - 5, () => rr(g, -13, -4, 26, 8, 2, '#a86e34', INK, 2.5), a);
      g.restore();
      return;
    }
    const w = d.w * T,
      h = d.h * T;
    rr(g, d.x - w / 2 + 1, d.y - h + 1, w - 2, h - 2, 5, '#c98f4e', INK, 4);
    for (let y = d.y - h + 16; y < d.y - 6; y += 16) seg(g, d.x - w / 2 + 7, y, d.x + w / 2 - 7, y, '#8a5a2c', 3);
    shape(
      g,
      new Path2D(
        `M${d.x - 9} ${d.y - h / 2 - 12}L${d.x + 5} ${d.y - h / 2 - 2}L${d.x - 5} ${d.y - h / 2 + 4}L${d.x + 9} ${d.y - h / 2 + 14}`,
      ),
      null,
      INK,
      3.5,
    );
  },
  mirror(g, d, s) {
    at(
      g,
      d.x,
      d.y - 24,
      () => {
        dot(g, 0, 0, 5, INK);
        rr(g, -6, -27, 12, 54, 6, '#d9b45a', INK, 3.5);
        rr(g, -2.5, -22, 5, 44, 2, '#dff6ff');
      },
      s.s ? -PI / 4 : PI / 4,
    );
  },
  crystal(g, d, s, q) {
    const y = d.y - 24,
      c = s.on ? '#ffe45e' : '#9fb8e8';
    if (s.on || s.c > 0) glow(g, d.x, y, 60, '#fff3a8', s.on ? 0.9 : s.c * 0.6);
    poly(g, [d.x, y - 24, d.x + 16, y - 6, d.x + 9, y + 20, d.x - 9, y + 20, d.x - 16, y - 6], c, INK, 4);
    poly(g, [d.x, y - 24, d.x + 4, y - 4, d.x, y + 20, d.x - 5, y - 4], 'rgba(255,255,255,.6)');
    void q;
  },
  tick(g, d, s, q) {
    const x = d.x + s.x,
      y = d.y + s.y,
      w = d.w * T,
      held = q.w.S.p.some((p) => p.grip === d.id && (p.k === 'stop' || p.k === 'back'));
    if (d.path.length > 1) {
      g.save();
      g.globalAlpha *= 0.26;
      const P = d.path.flatMap(([a, b]) => [d.x + a * T, d.y + b * T + (d.sharp || d.slab ? (-d.h * T) / 2 : 9)]);
      poly(g, P, null, '#fff', 5, !!d.once || d.path.length < 3);
      g.restore();
    }
    let cy = y + 9;
    if (d.sharp) {
      cy = y - (d.h * T) / 2;
      const r = Math.min(w, d.h * T) / 2;
      cog(g, x, cy, r + 5, '#c9d2e0', INK, s.c * 30, 9);
    } else if (d.slab) {
      cy = y - (d.h * T) / 2;
      rr(g, x - w / 2, y - d.h * T, w, d.h * T, 8, '#8f7fd0', INK, 4);
    } else bar(g, x - w / 2, y, x + w / 2, 18, q, '#c9a8f0', '#7a5fc0');
    dot(g, x, cy, 13, held ? '#ffe45e' : '#fffbe8', INK, 3.5);
    const a = s.c * TAU * 3;
    seg(g, x, cy, x + C(a) * 8, cy + S(a) * 8, INK, 3);
    if (held) {
      glow(g, x, cy, 46, '#ffe45e', 0.5);
    }
  },
  tint(g, d, s, q) {
    const c = d.red ? 0 : 1,
      mine = q.me < 0 || q.w.S.p[q.me]?.k === (d.red ? 'red' : 'blue'),
      x = d.x - (d.w * T) / 2,
      y = d.y - d.h * T,
      w = d.w * T,
      h = d.thin ? 18 : d.h * T;
    g.save();
    if (mine || s.on) {
      rr(g, x + 1, y + 1, w - 2, h - 2, 7, TWO[c], INK, 3.5);
      g.globalAlpha *= 0.35;
      rr(g, x + 7, y + 5, w - 14, 5, 2, '#fff');
      if (s.on) {
        g.globalAlpha = 0.6 + S(q.t * 6) * 0.3;
        rr(g, x + 1, y + 1, w - 2, h - 2, 7, null, '#fff', 4);
      }
    } else {
      g.globalAlpha *= 0.6;
      g.setLineDash([8, 9]);
      rr(g, x + 3, y + 3, w - 6, h - 6, 7, null, TWO[c], 3.5);
    }
    g.restore();
  },
  tintfire(g, d, s, q) {
    const c = d.red ? TWO[0] : TWO[1],
      c2 = d.red ? '#ffc23d' : '#9fe0ff',
      w = d.w * T,
      n = Math.max(2, Math.round(w / 22));
    for (let i = 0; i < n; i++) {
      const x = d.x - w / 2 + (i + 0.5) * (w / n),
        h = d.h * T * (0.72 + S(q.t * 9 + i * 2.1) * 0.16),
        f = (r, H, col) =>
          shape(
            g,
            new Path2D(
              `M${x} ${d.y - H}C${x + r} ${d.y - H * 0.5} ${x + r} ${d.y} ${x} ${d.y}C${x - r} ${d.y} ${x - r} ${d.y - H * 0.5} ${x} ${d.y - H}Z`,
            ),
            col,
            col === c ? INK : null,
            2.5,
          );
      f(15, h, c);
      f(7, h * 0.55, c2);
    }
  },
  bucket(g, d, s, q) {
    const w = d.w * T,
      h = d.h * T,
      x = d.x,
      y = d.y;
    shape(
      g,
      new Path2D(
        `M${x - w / 2 + 8} ${y - h + 6}C${x - w / 2 + 8} ${y - h - 26} ${x + w / 2 - 8} ${y - h - 26} ${x + w / 2 - 8} ${y - h + 6}`,
      ),
      null,
      INK,
      3.5,
    );
    const P = new Path2D(`M${x - w / 2 + 4} ${y - h + 4}L${x - w / 2 + 14} ${y}H${x + w / 2 - 14}L${x + w / 2 - 4} ${y - h + 4}Z`);
    g.fillStyle = '#c9d2e0';
    g.fill(P);
    if (s.a > 0) {
      g.save();
      g.clip(P);
      g.fillStyle = '#4fb0ee';
      g.fillRect(x - w / 2, y - (h - 4) * s.a, w, h);
      g.fillStyle = '#a8dcff';
      g.fillRect(x - w / 2, y - (h - 4) * s.a + S(q.t * 5) * 1.5, w, 5);
      g.restore();
    }
    g.strokeStyle = INK;
    g.lineWidth = 4;
    g.stroke(P);
    if (s.on) star(g, x, y - h / 2, 9, '#ffe45e', INK);
  },
  pod(g, d, s, q) {
    const y = d.y - 24,
      on = s.on;
    glow(g, d.x, y, on ? 70 : 34, on ? '#ffe9a8' : '#bff0f5', on ? 0.9 : 0.5);
    for (let i = 0; i < 6; i++)
      at(g, d.x, y, () => oval(g, 0, -15 - (on ? 5 : 0), 7, 11, on ? '#ff9fd0' : '#8fd3ff', INK, 2.5), (i * PI) / 3 + S(q.t) * 0.1);
    dot(g, d.x, y, 9, on ? '#ffe45e' : '#fff', INK, 3);
  },
  pillar(g, d, s, q) {
    const w = d.w * T,
      y = d.y + s.y,
      c = ['#f0544e', '#ffd21f', '#5cc455', '#4c8fe8'][d.n];
    rr(g, d.x - w / 2 + 7, y + 8, w - 14, -s.y + 30, 5, '#e8d9b8', INK, 3.5);
    for (const k of [-0.25, 0, 0.25]) {
      g.save();
      g.globalAlpha *= 0.4;
      seg(g, d.x + k * w, y + 22, d.x + k * w, d.y + 24, '#a8926a', 4);
      g.restore();
    }
    rr(g, d.x - w / 2, y, w, 18, 6, c, INK, 4);
    key(g, d.x, y + 9, d.n, 0.5);
    void q;
  },
};
// The sign for each of the four notes: left, up, right, and the button.
export const key = (g, x, y, n, k = 1) =>
  at(
    g,
    x,
    y,
    () => (n === 3 ? dot(g, 0, 0, 9, '#fff', INK, 3) : shape(g, 'M-11 0L4-11V-5H11V5H4V11Z', '#fff', INK, 3)),
    [0, PI / 2, PI, 0][n],
    k,
  );

/* ---------- the whole thing ---------- */
// The same chest, new and nine years later. on: there is something in it.
const chest = (g, x, y, old, on) => {
  const c = old ? '#7d6a55' : '#c9853f',
    b = old ? '#8a6a4a' : '#ffd21f';
  if (old && on) at(g, x, y - 36, () => rr(g, -31, -30, 62, 28, 9, c, INK, 4), -0.32);
  rr(g, x - 32, y - 38, 64, 37, 5, c, INK, 4);
  if (!(old && on)) {
    rr(g, x - 34, y - 54, 68, 22, 10, c, INK, 4);
    rr(g, x - 9, y - 40, 18, 18, 4, b, INK, 3);
    if (!on) {
      dot(g, x, y - 33, 3.5, INK);
      seg(g, x, y - 33, x, y - 27, INK, 4);
    }
  }
  for (const k of [-22, 22]) seg(g, x + k, y - 36, x + k, y - 4, b, 5);
  if (old) for (const k of [-18, 6, 24]) dot(g, x + k, y - 2, 5, '#5c9a58');
};
// What is left of something made of wood.
const rot = (g, s) => {
  for (const [x, y, a, l] of [
    [-26, -6, 0.12, 44],
    [14, -7, -0.25, 38],
    [-4, -15, 0.5, 30],
    [30, -4, 0.05, 24],
  ])
    at(
      g,
      s.x + x,
      s.y + y,
      () => {
        rr(g, -l / 2, -5, l, 9, 3, '#7a6248', INK, 3);
      },
      a,
    );
  for (const d of [-20, 6, 26]) dot(g, s.x + d, s.y - 12, 5, '#5c9a58');
};
export class Art {
  constructor(cv) {
    this.cv = cv;
    this.g = cv.getContext('2d', { alpha: false });
    this.her = [null, null];
    this.bits = [];
    this.k = 1;
    this.shake = 0;
    this.cam = { x: 0, y: 0 };
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.lines = [];
  }
  async looks(list) {
    const mine = (this.turn = (this.turn || 0) + 1),
      key1 = list.map((l) => JSON.stringify(l));
    await Promise.all(
      list.map(async (l, i) => {
        if (this.wore?.[i] === key1[i] && this.her[i]?.at === this.k) return;
        const m = await mermaid(l, Math.min(2.4, Math.max(0.7, this.k * 1.15)));
        if (mine !== this.turn && this.her[i]) return m.drop();
        this.her[i]?.drop?.();
        m.at = this.k;
        this.her[i] = m;
        (this.wore ||= [])[i] = key1[i];
        m.smooth?.();
      }),
    );
  }
  // The two on the start screen are big, and nothing else goes on there. So they have their own pictures: sharp ones, and enough of them to be smooth.
  async greet(list, k) {
    k = Math.min(2.7, k);
    const key = JSON.stringify([list, k.toFixed(2)]);
    if (this.hiFor === key) return;
    this.hiFor = key;
    const L = await Promise.all(list.map((l) => mermaid(l, k, k > 2.2 ? 20 : 24)));
    if (this.hiFor !== key) return L.forEach((m) => m.drop());
    const old = this.hi;
    this.hi = L;
    old?.forEach((m) => m.drop());
    while (this.hiFor === key && !L.every((m) => m.ready)) await new Promise((r) => setTimeout(r, 60));
  }
  parted() {
    this.hiFor = '';
    this.hi?.forEach((m) => m.drop());
    this.hi = null;
  }
  // How much of the room fits on the screen? All of it, unless that would make everything tiny.
  size(L = this.L) {
    const r = this.cv.getBoundingClientRect(),
      dpr = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.7 : 2);
    this.vw = r.width;
    this.vh = r.height;
    const w = Math.round(r.width * dpr),
      h = Math.round(r.height * dpr);
    if (this.cv.width !== w || this.cv.height !== h) {
      this.cv.width = w;
      this.cv.height = h;
    }
    if (!L) return;
    const all = Math.min(r.width / (L.W * T), r.height / (L.H * T)),
      k = Math.max(all, Math.min(r.height / (L.H * T), 21 / T)),
      was = this.k;
    this.css = k;
    this.k = k * dpr;
    if (Math.abs(this.k - was) > 0.001) this.back = this.wall = null;
  }
  room(L, theme, floor) {
    this.tales = [];
    this.moved = {};
    this.eras = {};
    this.L = L;
    this.theme = theme;
    this.floor = floor;
    this.th = THEMES[theme];
    this.back = this.wall = null;
    this.bits = [];
    this.lines = [];
    this.born = performance.now();
    this.size();
  }
  // tile changes (snow that was dug away, blocks that came down) only mean that the walls are drawn again
  // Two times, two pictures of the room. Side by side at one computer, both are needed all the time.
  layers(w, plane) {
    if (!this.L.g2) return this.paper(w, plane);
    const K = (this.eras ||= {});
    if (!this.back && !this.wall) for (const k in K) delete K[k];
    const e = (K[plane] ||= {});
    this.back = e.back || null;
    this.wall = e.wall || null;
    this.wallId = e.id;
    this.paper(w, plane);
    e.back = this.back;
    e.wall = this.wall;
    e.id = this.wallId;
  }
  paper(w, plane) {
    const L = this.L;
    if (!this.back) this.back = backdrop(L, Math.min(this.k, 1.3), this.theme, this.floor, L.g2 ? plane : undefined);
    const id = `${plane}|${Object.keys(w.S.til).length}|${w.S.x.blocks?.n ?? ''}|${this.k}`;
    if (!this.wall || this.wallId !== id) {
      this.wallId = id;
      this.wall = walls(
        L,
        (c, r) => (c < 0 || r < 0 || c >= L.W || r >= L.H ? ROCK : w.tile(c, r, plane)),
        this.k,
        this.theme,
        w.S.x.blocks?.k,
      );
    }
  }
  // me: whose screen it is, or -1 for both of them. off: how far the picture is from the truth, so that nothing ever jumps.
  frame(w, { me = -1, off = null, plane = -1, box = null, names = null, you = true } = {}) {
    if (names) this.names = names;
    const g = this.g,
      L = this.L,
      t = (this.t = performance.now() / 1000),
      dt = Math.min(0.05, t - (this.was || t));
    this.was = t;
    if (plane < 0 && L.g2) plane = me < 0 ? 0 : me;
    this.layers(w, plane);
    const X = box ? box[0] : 0,
      VW = box ? box[1] : this.cv.width,
      VH = this.cv.height;
    let k = this.k;
    if (box) k = Math.min(VW / (L.W * T), VH / (L.H * T));
    const W = L.W * T * k,
      H = L.H * T * k,
      P = w.S.p,
      who = me < 0 ? null : P[me],
      px = who && !who.fixed ? who.x : (P[0].x + P[1].x) / 2,
      py = who && !who.fixed ? who.y - 40 : (P[0].y + P[1].y) / 2;
    const cx = W <= VW ? (VW - W) / 2 : -clamp(px * k - VW / 2, 0, W - VW),
      cy = H <= VH ? (VH - H) / 2 : -clamp(py * k - VH / 2, 0, H - VH);
    this.cam.x += (cx - this.cam.x) * (this.fresh ? 0.12 : 1);
    this.cam.y += (cy - this.cam.y) * (this.fresh ? 0.12 : 1);
    this.fresh = true;
    const ox = X + (box ? cx : this.cam.x),
      oy = (box ? cy : this.cam.y) + (this.shake > 0 && !this.calm ? S(t * 70) * this.shake * 9 * k : 0);
    this.shake = Math.max(0, this.shake - dt);
    this.view = { ox, oy, k };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.save();
    if (box && !box[0]) {
      g.fillStyle = INK;
      g.fillRect(0, 0, this.cv.width, VH);
    }
    if (box) {
      g.beginPath();
      g.rect(X, 0, VW, VH);
      g.clip();
    }
    g.fillStyle = this.th.deep;
    g.fillRect(X, 0, VW, VH);
    g.translate(ox, oy);
    g.scale(k, k);
    g.beginPath();
    g.rect(0, 0, L.W * T, L.H * T);
    g.clip();
    g.drawImage(this.back, 0, 0, L.W * T, L.H * T);
    if (L.g2) {
      if (plane)
        for (const [x, f] of [
          [T, 1],
          [(L.W - 1) * T, -1],
        ])
          at(g, x, T, () => {
            g.globalAlpha = 0.45;
            for (let i = 0; i < 5; i++) seg(g, 0, 0, C(i * 0.39) * 120 * f, S(i * 0.39) * 120, '#fff', 2.5);
            for (const r of [45, 80, 112]) {
              g.beginPath();
              for (let i = 0; i < 5; i++) {
                const X = C(i * 0.39) * r * f,
                  Y = S(i * 0.39) * r;
                i ? g.quadraticCurveTo(C((i - 0.5) * 0.39) * r * 0.86 * f, S((i - 0.5) * 0.39) * r * 0.86, X, Y) : g.moveTo(X, Y);
              }
              g.stroke();
            }
          });
    }
    const q = { t, w, th: this.th, me, plane, art: this };
    if (L.exit) this.exit(g, w, t);
    if (L.boss) this.boss(g, w, t);
    this.under(g, w, q);
    const solidLast = [];
    L.things.forEach((d, i) => {
      if (w.gone(d)) return;
      if (d.plane !== undefined && plane >= 0 && d.plane !== plane && d.t !== 'stone') {
        if (plane === 1) {
          if (d.wood) rot(g, w.S.o[i]);
          if (d.pic === 'box') chest(g, d.x, d.y, 1, w.S.o[i].on);
        }
        return;
      }
      g.save();
      if (d.t === 'pillar') solidLast.push([d, w.S.o[i]]);
      else D[d.t]?.(g, d, w.S.o[i], q);
      g.restore();
    });
    goo(
      g,
      L,
      (c, r) => w.tile(c, r, plane),
      t,
      [
        ['#33467a', '#5f7ab8'],
        ['#a8264f', '#e8527a'],
        ['#5a3fa8', '#8f74e0'],
        ['#4f9fd0', '#a8dcf5'],
      ][this.theme],
    );
    for (const [d, s] of solidLast) D.pillar(g, d, s, q);
    g.drawImage(this.wall, 0, 0, L.W * T, L.H * T);
    this.over(g, w, q);
    for (const i of me === 0 ? [1, 0] : [0, 1]) {
      g.save();
      if (L.g2 && plane >= 0 && P[i].plane !== plane) g.globalAlpha = 0.4;
      this.girl(g, w, P[i], i, q, off?.[i]);
      g.restore();
    }
    this.above(g, w, q);
    this.loose(g, w, t);
    this.fx(g, dt);
    if (names && performance.now() - this.born < 5200) this.tags(g, w, names, you ? me : -1, off);
    g.restore();
  }
  exit(g, w, t) {
    const L = w.L,
      { x, y } = L.exit,
      ready = w.is(L.open) && !(w.S.b && w.S.b.hp > 0) && !L.win;
    if (L.win) return;
    const c = ready ? '#ffe9a8' : '#5a5075';
    if (ready) glow(g, x, y - 50, 120, this.th.glow, 0.7 + S(t * 3) * 0.12);
    shape(g, new Path2D(`M${x - 40} ${y}V${y - 66}A40 40 0 0 1 ${x + 40} ${y - 66}V${y}Z`), this.th.door, INK, 5);
    shape(g, new Path2D(`M${x - 28} ${y}V${y - 64}A28 28 0 0 1 ${x + 28} ${y - 64}V${y}Z`), c, INK, 4);
    for (const i of [0, 1]) {
      const on = w.S.at?.[i];
      if (L.door !== undefined && L.door !== i) continue;
      dot(g, x + (L.door !== undefined ? 0 : i ? 15 : -15), y - 118, 9, on ? WHO[i] : '#3a3050', INK, 3);
      if (on) glow(g, x + (i ? 15 : -15), y - 118, 24, WHO[i], 0.8);
    }
  }
  boss(g, w, t) {
    const B = w.L.boss,
      b = w.S.b,
      f = BOSS[B.who];
    if (!f) return;
    const float = FLOAT.has(B.who),
      x = B.x * T,
      y = float
        ? (B.y - (B.who === 'gloom' || B.who === 'fog' || B.who === 'prism' ? 1.3 : 0)) * T + S(t * 1.6) * 7
        : (B.floor ?? B.y + 1) * T,
      P = w.S.p,
      near = Math.abs(P[0].x - x) < Math.abs(P[1].x - x) ? P[0] : P[1],
      ouch = b.st === 'ouch' ? Math.max(0, 1 - b.tm / 1.5) : 0,
      mood =
        b.hp <= 0
          ? 'happy'
          : b.st === 'ouch'
            ? 'dizzy'
            : b.st === 'tell'
              ? 'wow'
              : B.who === 'nox' && b.hp === 3
                ? 'sleep'
                : B.who === 'mothilda' && b.hp === 3
                  ? 'sleep'
                  : 'ok',
      q = {
        t: B.who === 'topsy' && b.st === 'ouch' ? t * 0.4 : t,
        mood,
        look: [near.x - x, near.y - 40 - (y - (float ? 0 : 130))],
        hp: Math.max(0, b.hp),
        tell: b.st === 'tell' ? Math.min(1, b.tm / 0.6) : 0,
      };
    g.save();
    g.globalAlpha = 0.96;
    at(g, x + (ouch ? S(t * 50) * ouch * 6 : 0), y, () => f(g, q), 0, 1 + ouch * 0.05);
    g.restore();
    if (b.hp > 0)
      for (let i = 0; i < (B.hp ?? 3); i++) {
        const X = w.L.W * T * 0.5 + (i - ((B.hp ?? 3) - 1) / 2) * 34,
          on = i < b.hp;
        shape(
          g,
          new Path2D(`M${X} 35C${X - 24} 20 ${X - 14} 2 ${X} 13C${X + 14} 2 ${X + 24} 20 ${X} 35Z`),
          on ? '#ff6f7f' : '#7fe0a0',
          INK,
          3,
        );
      }
  }
  // Shadows and light, which are behind the walls.
  under(g, w, q) {
    const P = w.S.p,
      X = w.S.x;
    if (X.shadow || [].concat(w.L.sys || []).includes('shadow')) {
      const p = P.find((a) => a.k === 'lamp');
      if (p) {
        const [lx, ly] = lampAt(p);
        glow(g, lx, ly, (w.L.reach ?? 8) * T, '#ffe9a8', 0.42);
        for (const s of SYS.shadow.shades(w))
          if (s.on) {
            g.save();
            g.globalAlpha = 0.72;
            g.beginPath();
            g.moveTo(lx, ly);
            g.lineTo(s.x0, s.y0);
            g.lineTo(s.x1, s.y0);
            g.closePath();
            const f = g.createRadialGradient(lx, ly, 10, lx, ly, 480);
            f.addColorStop(0, 'rgba(30,16,60,0)');
            f.addColorStop(1, 'rgba(30,16,60,.3)');
            g.fillStyle = f;
            g.fill();
            rr(g, s.x0, s.y0, s.x1 - s.x0, s.y1 - s.y0, 9, '#241540');
            g.globalAlpha = 1;
            rr(g, s.x0, s.y0, s.x1 - s.x0, 8, 4, '#c9a6ff');
            g.restore();
          }
      }
    }
    if (w.L.well) {
      const [a, b] = w.L.well;
      g.save();
      g.globalAlpha = 0.12;
      g.fillStyle = '#fff';
      g.fillRect(a * T, 0, (b - a + 1) * T, w.L.H * T);
      g.restore();
      if (w.L.fill)
        for (const [c, r] of w.L.fill) {
          g.save();
          g.setLineDash([7, 7]);
          g.globalAlpha = 0.8;
          rr(g, c * T + 5, r * T + 5, T - 10, T - 10, 6, null, '#ffe45e', 3);
          g.restore();
        }
    }
    for (const n of w.L.nodraw || []) {
      g.save();
      g.globalAlpha = 0.2;
      g.fillStyle = '#c23a50';
      g.fillRect(n[0] * T, n[1] * T, (n[2] - n[0]) * T, (n[3] - n[1]) * T);
      g.restore();
    }
  }
  // Whatever the two of them made: lines, ice, holes, honey.
  over(g, w, q) {
    const { S: s, L } = w,
      t = q.t,
      P = s.p,
      X = s.x;
    for (const l of s.st) {
      if (l.ice) {
        const left = 1 - (s.n - l.n) / ((L.melt ?? 16) * 60),
          blink = left < 0.2 && Math.floor(t * 8) % 2;
        g.save();
        if (blink) g.globalAlpha = 0.5;
        poly(g, l.p, null, '#5a9fd6', 17, true);
        poly(g, l.p, null, '#dff4ff', 11, true);
        g.translate(0, -3);
        g.globalAlpha *= 0.8;
        poly(g, l.p, null, '#fff', 3, true);
        g.restore();
      } else {
        poly(g, l.p, null, INK, 13, true);
        poly(g, l.p, null, ['#ff7ab0', '#4cc4e0'][l.c] || '#ff7ab0', 8, true);
        g.save();
        g.globalAlpha = 0.4;
        g.translate(-1, -2);
        poly(g, l.p, null, '#fff', 2.5, true);
        g.restore();
      }
    }
    if (X.holes)
      X.holes.e.forEach((e, i) => {
        if (!e) return;
        const both = X.holes.e[1 - i],
          a = e.nx ? [15, 47] : [47, 15];
        g.save();
        g.translate(e.x + e.nx * 3, e.y + e.ny * 3);
        oval(g, 0, 0, a[0] + 3, a[1] + 3, INK);
        oval(g, 0, 0, a[0], a[1], both ? '#1b1038' : '#4a4070', HOLE[i], 7);
        if (both)
          for (let k = 0; k < 5; k++) {
            const r = (t * 0.7 + k / 5) % 1;
            g.globalAlpha = r;
            oval(g, 0, 0, a[0] * (1 - r), a[1] * (1 - r), null, HOLE[i], 2.5);
          }
        g.restore();
      });
    if (X.goo)
      for (const b of X.goo.l) {
        const c = b.k === 'honey' ? ['#ffb21f', '#ffe08a'] : ['#f0447a', '#ffa8c4'],
          x = b.c * T,
          y = b.r * T;
        g.save();
        if (b.s === 'u') {
          g.translate(x, y);
        } else if (b.s === 'd') {
          g.translate(x + T, y + T);
          g.rotate(PI);
        } else if (b.s === 'l') {
          g.translate(x, y + T);
          g.rotate(-PI / 2);
        } else {
          g.translate(x + T, y);
          g.rotate(PI / 2);
        }
        shape(
          g,
          'M-3 3C-4-9 8-10 14-8C22-14 32-12 36-8C44-10 53-8 51 3C50 12 44 8 42 14C38 20 34 10 28 10C22 10 21 19 16 16C12 13 12 9 6 10C1 11-2 9-3 3Z',
          c[0],
          INK,
          3,
        );
        shape(g, 'M6-3C12-6 20-6 26-5', null, c[1], 4);
        g.restore();
      }
    if (X.beam?.p) {
      const p = X.beam.p;
      g.save();
      g.globalAlpha = 0.35 + S(t * 22) * 0.05;
      poly(g, p, null, '#ffe45e', 24, true);
      g.globalAlpha = 0.85;
      poly(g, p, null, '#fffbd0', 8, true);
      g.restore();
      glow(g, p.at(-2), p.at(-1), 34, '#fff3a8');
    }
    if (X.ice?.p) {
      const p = X.ice.p;
      poly(g, p, null, '#2f8fd6', 15, true);
      poly(g, p, null, '#7fcbff', 9, true);
      g.save();
      g.setLineDash([14, 22]);
      g.lineDashOffset = -t * 260;
      poly(g, p, null, '#fff', 3.5, true);
      g.restore();
      for (let k = 0; k < 4; k++) dot(g, p.at(-2) + S(t * 20 + k * 2) * 16, p.at(-1) - Math.abs(S(t * 13 + k)) * 16, 4, '#a8dcff');
    }
    if (X.rope && P.every((p) => p.k === 'rope')) {
      const [a, b] = P,
        ax = a.x + a.face * 8,
        ay = a.y - a.h * 0.55,
        bx = b.x + b.face * 8,
        by = b.y - b.h * 0.55,
        d = Math.hypot(ax - bx, ay - by),
        sag = Math.min(90, Math.max(0, X.rope.len - d) * 0.35),
        low = Math.max(ay, by) + 34;
      const R = new Path2D();
      R.moveTo(ax, ay);
      R.quadraticCurveTo((ax + bx) / 2, Math.min(low, (ay + by) / 2 + sag), bx, by);
      shape(g, R, null, INK, 9);
      shape(g, R, null, d > X.rope.len - 5 ? '#ffc070' : '#e0a860', 5);
    }
    if (X.claw) {
      const c = X.claw,
        top = (L.rail ?? 1.6) * T - 26;
      seg(g, T, top, (L.W - 1) * T, top, INK, 9);
      seg(g, T, top, (L.W - 1) * T, top, '#ffd21f', 4);
      rr(g, c.x - 25, top - 9, 50, 18, 6, '#d6457a', INK, 3.5);
      seg(g, c.x, top + 9, c.x, c.y - 22, INK, 5);
      const o = c.has === null || c.has === undefined ? 1 : 0;
      rr(g, c.x - 20, c.y - 26, 40, 16, 6, '#d6457a', INK, 3.5);
      for (const d of [-1, 1]) {
        const f = d * (o ? 25 : 18);
        poly(g, [c.x + d * 13, c.y - 12, c.x + f, c.y + 2, c.x + f * 0.72, c.y + 16], null, INK, 9, true);
        poly(g, [c.x + d * 13, c.y - 12, c.x + f, c.y + 2, c.x + f * 0.72, c.y + 16], null, '#e8eef5', 4.5, true);
      }
    }
    if (X.blocks && !s.done) {
      const b = X.blocks,
        Q = L.queue || 'LOTIJSZ',
        kind = Q[b.n % Q.length],
        cells = turned(kind, b.r),
        y = b.f ? b.fy : b.y,
        wide = Math.max(...cells.map((c) => c[0])) + 1;
      if (!b.f) {
        seg(g, (b.c + wide / 2) * T, 0, (b.c + wide / 2) * T, y * T, INK, 5);
        let r = Math.floor(b.y);
        while (r < L.H && !cells.some(([cx, cy]) => w.hard(w.tile(b.c + cx, r + 1 + cy)) || r + 1 + cy >= L.H)) r++;
        for (const [cx, cy] of cells) {
          g.save();
          g.globalAlpha = 0.55;
          g.setLineDash([7, 7]);
          rr(g, (b.c + cx) * T + 4, (r + cy) * T + 4, T - 8, T - 8, 6, null, KINDS[kind], 4);
          g.restore();
        }
      }
      for (const [cx, cy] of cells) block(g, (b.c + cx) * T, (y + cy) * T, kind);
      const nx = Q[(b.n + 1) % Q.length],
        cr = P.find((p) => p.k === 'crane');
      if (cr)
        at(
          g,
          cr.x + 46,
          cr.y - 104,
          () => {
            for (const [cx, cy] of turned(nx, 0)) block(g, cx * T, cy * T, nx, 0.9);
          },
          0,
          0.36,
        );
    }
    if (L.ink && P.some((p) => p.k === 'draw')) void 0;
    for (const p of P) {
      if (p.k === 'pull' || p.k === 'push') {
        if (p.grip >= 0 && p.act) {
          const z = grip(w, p);
          if (z) this.pulse(g, p, z.x, z.y, p.k === 'pull' ? '#ff9a8f' : '#8fc0ff', p.k === 'pull' ? -1 : 1, t);
        }
      }
      if ((p.k === 'stop' || p.k === 'back') && p.grip >= 0) {
        const d = L.things[p.grip],
          o = s.o[p.grip];
        if (d)
          this.pulse(
            g,
            p,
            d.x + o.x,
            d.y + o.y + (d.sharp || d.slab ? (-d.h * T) / 2 : 9),
            p.k === 'stop' ? '#ff9fd0' : '#9fd0ff',
            p.k === 'stop' ? 0 : -1,
            t,
          );
      }
      if ((p.k === 'red' || p.k === 'blue') && p.lend)
        glow(g, p.x, p.y - 40, (L.glow ?? 5) * T, p.k === 'red' ? '#ff9a8f' : '#8fc0ff', 0.5);
      if (p.k === 'wind' && p.blow && p.out <= 0) {
        const [dx, dy] = { l: [-1, 0], r: [1, 0], u: [0, -1], d: [0, 1] }[p.blow],
          R = (L.gust ?? 9) * T;
        for (let k = 0; k < 9; k++) {
          const a = (t * 1.1 + k / 9) % 1,
            off = S(k * 5.3) * 34 + S(t * 4 + k) * 6,
            x = p.x + dx * (30 + a * R * 0.8) + (dx ? 0 : off),
            y = p.y - 44 + dy * (30 + a * R * 0.8) + (dy ? 0 : off);
          g.save();
          g.globalAlpha = S(a * PI) * 0.75;
          seg(g, x, y, x + dx * 34, y + dy * 34, '#fff', 4);
          g.restore();
        }
      }
    }
    if (X.dragon) this.dragon(g, w, X.dragon, t);
  }
  pulse(g, p, x, y, c, dir, t) {
    const a = [p.x + p.face * 18, p.y - p.h * 0.5];
    g.save();
    g.globalAlpha = 0.5;
    seg(g, ...a, x, y, c, 4);
    g.globalAlpha = 0.9;
    for (let k = 0; k < 4; k++) {
      const u = dir ? ((dir > 0 ? t : -t) * 0.9 + k / 4 + 9) % 1 : (k + 0.5) / 4;
      dot(g, a[0] + (x - a[0]) * u, a[1] + (y - a[1]) * u, 6, null, c, 3.5);
    }
    g.restore();
  }
  // Something was done nine years ago. Both of them get to hear about it: one that it will be, and the other one that it was.
  history(w, e) {
    if (!w.L.g2) return;
    const A = this.names?.[0] || 'She',
      say = (d, x, y, was, is) => {
        this.tales = (this.tales || []).filter((z) => z.d !== d.id);
        const until = performance.now() / 1000 + 8;
        if (was) this.tales.push({ d: d.id, x, y, plane: 0, until, text: was });
        if (is) this.tales.push({ d: d.id, x: is[1] ?? x, y: is[2] ?? y, plane: 1, until, text: is[0] });
      };
    if (e.e === 'fits') {
      const d = w.L.things.find((q) => q.t === 'slot' && Math.abs(q.x - e.x) < 4 && Math.abs(q.y - e.y) < 4);
      if (!d || d.plane === 1) return;
      const tree = d.kind === 'seed' && w.L.things.find((q) => q.t === 'tree' && q.when === d.k);
      if (tree)
        say(d, d.x, d.y - 112, 'In nine years, this will be a tree!', [`${A} planted this tree nine years ago!`, tree.x, tree.y - T * 3]);
      else say(d, d.x, d.y - 112, 'It will wait in there for nine years.', [`${A} put a key here nine years ago. It got rusty!`]);
    }
  }
  // Stones do not make a sound, so somebody has to look. Once for each of them.
  lasting(w) {
    if (!w.L.g2) return;
    w.L.things.forEach((d, i) => {
      if ((d.t !== 'stone' && !d.wood) || w.gone(d)) return;
      const s = w.S.o[i],
        m = (this.moved ||= {}),
        k = `${w.L.id}${i}`;
      if (this.movedIn !== w) {
        this.movedIn = w;
        if (w.S.n < 60) this.moved = {};
      }
      if (m[k] || Math.abs(s.x - d.x) < T * 1.2) return;
      m[k] = 1;
      const A = this.names?.[0] || 'She',
        until = performance.now() / 1000 + 7,
        y = (s.ny ?? s.y) - d.h * T - 14;
      this.tales = (this.tales || []).filter((z) => z.d !== i);
      this.tales.push({
        d: i,
        o: 1,
        h: d.h * T,
        x: s.x,
        y: s.y - d.h * T - 14,
        plane: 0,
        until,
        text: d.wood ? 'Wood will be gone in nine years.' : 'Stone will still be here in nine years.',
      });
      this.tales.push({
        d: i,
        o: 1,
        h: d.h * T,
        x: s.x,
        y,
        plane: 1,
        until,
        text: d.wood ? 'There was something made of wood here once.' : `${A} left this stone here nine years ago!`,
      });
    });
  }
  era(g, w, plane, t) {
    const L = w.L;
    const s = plane ? 'Today' : 'Nine years ago',
      x = T * 1.25,
      y = T;
    g.save();
    g.font = "800 30px 'Sansita Swashed', Andika, sans-serif";
    const W = g.measureText(s).width + 40;
    for (const d of [26, W - 26]) seg(g, x + d, y, x + d, y + 22, INK, 4);
    rr(g, x, y + 20, W, 48, 14, plane ? '#dbe9f2' : '#fff0b8', INK, 4);
    g.fillStyle = plane ? '#2f5878' : '#8a4a10';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(s, x + W / 2, y + 45);
    g.restore();
    const now = this.tales?.filter((z) => z.until > t);
    this.tales = now;
    for (const z of now || []) if (z.plane === plane) this.note(g, L, z, t, w.S.o[z.d]);
  }
  note(g, L, z, t, o) {
    if (z.o && o) {
      z.x += (o.x - z.x) * 0.2;
      z.y += ((z.plane ? (o.ny ?? o.y) : o.y) - z.h - 14 - z.y) * 0.2;
    }
    g.save();
    g.globalAlpha = Math.min(1, (z.until - t) * 2);
    g.font = '600 24px Andika, system-ui, sans-serif';
    const R = [''];
    for (const q of z.text.split(' ')) {
      if (g.measureText(R.at(-1) + q).width > 270) R.push('');
      R[R.length - 1] += q + ' ';
    }
    const W = Math.max(...R.map((l) => g.measureText(l.trim()).width)) + 36,
      H = R.length * 30 + 20,
      x = clamp(z.x, W / 2 + T * 1.2, L.W * T - W / 2 - T * 1.2),
      y = Math.max(z.y - 14, H + T * 1.3),
      X = clamp(z.x, x - W / 2 + 24, x + W / 2 - 24);
    poly(g, [X - 13, y - 3, X + 13, y - 3, clamp(z.x, X - 16, X + 16), y + 15], '#fff8f0', INK, 4);
    rr(g, x - W / 2, y - H, W, H, 16, '#fff8f0', INK, 4);
    poly(g, [X - 10, y - 5, X + 10, y - 5, X, y + 2], '#fff8f0');
    g.fillStyle = INK;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    R.forEach((l, i) => g.fillText(l.trim(), x, y - H + 26 + i * 30));
    g.restore();
  }
  above(g, w, q) {
    const X = w.S.x,
      t = q.t;
    if (w.L.g2) {
      this.lasting(w);
      this.era(g, w, q.plane, t);
    }
    if (X.bub)
      for (const b of X.bub.l) {
        const left = (w.L.life ?? 12) - b.t,
          z = Math.min(1, b.t * 3);
        g.save();
        if (left < 2 && Math.floor(t * 9) % 2) g.globalAlpha = 0.5;
        at(
          g,
          b.x,
          b.y,
          () => {
            dot(g, 0, 0, 32, 'rgba(200,245,255,.35)', INK, 6);
            dot(g, 0, 0, 32, null, '#dff8ff', 3);
            shape(g, 'M-19-9C-16-18-9-22-1-22', null, '#fff', 5);
          },
          0,
          z * (1 + S(t * 3 + b.n) * 0.04),
          z * (1 - S(t * 3 + b.n) * 0.04),
        );
        g.restore();
      }
    if (X.song) this.song(g, w, X.song, q);
    if (w.L.rule) duel(g, w, w.L.sys, t, WHO);
    if (this.speech && t < this.speech.until) this.speak(g, w, this.speech.text);
  }
  // What the boss has to say.
  speak(g, w, text) {
    const B = w.L.boss;
    if (!B) return;
    g.font = '600 24px Andika, Fredoka, system-ui, sans-serif';
    const words = text.split(' '),
      L = [''];
    for (const q of words) {
      if (g.measureText(L.at(-1) + q).width > 330) L.push('');
      L[L.length - 1] += q + ' ';
    }
    const W = Math.max(...L.map((l) => g.measureText(l.trim()).width)) + 44,
      H = L.length * 31 + 26,
      float = FLOAT.has(B.who),
      head = float ? B.y * T - ({ nox: 222, gloom: 172, fog: 190, prism: 166 }[B.who] || 120) : (B.floor ?? B.y + 1) * T - 262,
      side = head - H < 60,
      x = side ? B.x * T + 130 + W / 2 : clamp(B.x * T, W / 2 + 60, w.L.W * T - W / 2 - 60),
      y = side ? B.y * T + H / 2 : head;
    rr(g, x - W / 2, y - H, W, H, 20, '#fff8f0', INK, 4);
    if (side) {
      const X = x - W / 2,
        Y = y - H / 2;
      poly(g, [X + 3, Y - 13, X + 3, Y + 13, X - 24, Y], '#fff8f0');
      seg(g, X, Y - 13, X - 24, Y, INK, 4);
      seg(g, X, Y + 13, X - 24, Y, INK, 4);
    } else {
      poly(g, [B.x * T - 14, y - 2, B.x * T + 14, y - 2, B.x * T, y + 24], '#fff8f0');
      seg(g, B.x * T - 14, y, B.x * T, y + 24, INK, 4);
      seg(g, B.x * T + 14, y, B.x * T, y + 24, INK, 4);
    }
    g.fillStyle = INK;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    L.forEach((l, i) => g.fillText(l.trim(), x, y - H + 28 + i * 31));
  }
  // The last song: the notes come down to the line, a lane for each of the four, on either side.
  song(g, w, x, q) {
    const V = w.L.song[x.v],
      W = w.L.W * T;
    if (!V) return;
    [0, 1].forEach((k) => {
      const X0 = k ? W - 330 : 90,
        Y = 430,
        mine = q.me < 0 || q.me === k;
      g.save();
      if (!mine) g.globalAlpha = 0.45;
      rr(g, X0 - 14, 96, 268, Y - 60, 18, 'rgba(42,24,56,.45)');
      for (let n = 0; n < 4; n++) {
        const x0 = X0 + 30 + n * 60,
          down = w.S.p[k].keys?.[n];
        seg(g, x0, 116, x0, Y, 'rgba(255,255,255,.18)', 5);
        dot(g, x0, Y, 25, down ? NOTE[n] : 'rgba(255,255,255,.2)', '#fff', 4);
        key(g, x0, Y, n, 0.8);
      }
      V[k].forEach(([b, n], j) => {
        const d = b - x.t;
        if (d > 3.4 || d < -0.6) return;
        const got = x.hit[k].includes(j),
          y = Y - d * 94,
          x0 = X0 + 30 + n * 60;
        if (y < 116) return;
        if (got) {
          g.save();
          g.globalAlpha *= clamp(0.6 + d, 0, 1);
          star(g, x0, Y - 30, 26, '#ffe45e', INK);
          g.restore();
          return;
        }
        dot(g, x0, y, 20, NOTE[n], INK, 4);
        dot(g, x0 - 6, y - 7, 5, 'rgba(255,255,255,.8)');
      });
      g.restore();
    });
    for (let i = 0; i < w.L.song.length; i++)
      star(g, W / 2 + (i - (w.L.song.length - 1) / 2) * 46, 52, 19, i < x.v ? '#ffe45e' : 'rgba(255,255,255,.35)', INK);
  }
  dragon(g, w, d, t) {
    const f = d.face,
      run = d.gd && Math.abs(d.vx) > 30,
      h = d.h,
      y = d.y + (d.out > 0 ? 0 : 0),
      duck = h < 60;
    g.save();
    g.translate(d.x, y);
    g.scale(f, 1);
    const st = run ? t * 14 : 0,
      tail = d.tail > 0 ? S((0.4 - d.tail) * 16) * 50 : S(t * 3) * 6;
    shape(
      g,
      new Path2D(
        `M-40 ${-h * 0.45}C-74 ${-h * 0.5 + tail * 0.4} -96 ${-h * 0.3 - tail * 0.6} -112 ${-h * 0.35 - tail}L-122 ${-h * 0.35 - tail - 16}L-100 ${-h * 0.4 - tail - 4}C-84 ${-h * 0.1 - tail * 0.4} -62 -14 -36 -12Z`,
      ),
      '#5cc455',
      INK,
      4.5,
    );
    for (const [x, o] of [
      [-34, 0],
      [-14, PI],
      [16, PI * 0.6],
      [36, PI * 1.6],
    ])
      at(
        g,
        x,
        -14,
        () => {
          rr(g, -9, -6, 18, 20, 6, '#4aa845', INK, 4);
          oval(g, 4, 13, 12, 6, '#ffd21f', INK, 3);
        },
        run ? S(st + o) * 0.5 : 0,
      );
    rr(g, -54, -h + 12, 104, h - 24, 26, '#5cc455', INK, 5);
    oval(g, -4, -24, 40, 13, '#ffe9a8');
    for (const x of [-34, -10, 14]) poly(g, [x - 12, -h + 14, x, -h - 6, x + 12, -h + 14], '#ff9330', INK, 3.5);
    const hy = duck ? -30 : -h - 2;
    rr(g, 26, hy - 26, 66, 50, 18, '#5cc455', INK, 5);
    if (d.fire > 0.1) glow(g, 100, hy + 6, 40, '#ffc23d');
    rr(g, 62, hy + 2, 34, 18, 8, '#7fdc70', INK, 4);
    dot(g, 86, hy + 7, 2.6, INK);
    eyes(g, 52, hy - 14, 9, 11, d.out > 0 ? 'dizzy' : 'ok', 1, 0, t);
    for (const x of [36, 58]) poly(g, [x - 5, hy - 26, x + 2, hy - 44, x + 8, hy - 26], '#fff3d8', INK, 3.5);
    g.restore();
    for (const [i, dx, dy] of [
      [0, 0, 0],
      [1, 0, 0],
    ])
      (void i, void dx, void dy);
    for (const z of d.f)
      at(
        g,
        z[0],
        z[1],
        () => {
          glow(g, 0, 0, 34, '#ffc23d');
          shape(g, 'M14 0C10-11-6-12-20-3C-12-2-12 2-20 3C-6 12 10 11 14 0Z', '#ff8a3c', INK, 3);
          dot(g, 3, 0, 5, '#ffe45e');
        },
        Math.atan2(z[3], z[2]),
      );
    const [H, G] = [w.S.p.find((p) => p.k === 'head'), w.S.p.find((p) => p.k === 'legs')];
    for (const [p, x, yy] of [
      [H, 12, -h + 22],
      [G, -30, -h + 26],
    ]) {
      const m = this.her[p.i];
      if (!m) continue;
      g.save();
      g.translate(d.x + x * f, y + yy);
      g.beginPath();
      g.arc(0, 0, 19, 0, TAU);
      g.fillStyle = '#2f6f4a';
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 3.5;
      g.stroke();
      g.clip();
      g.scale(0.66 * f, 0.66);
      const fr = m.frames.idle[0];
      g.drawImage(fr, -m.ox, -m.oy + 72, m.w, m.h);
      g.restore();
    }
  }
  girl(g, w, p, i, q, o) {
    const m = this.her[i],
      t = q.t,
      k = p.k;
    if (!m || k === 'head' || k === 'legs') return;
    let x = p.x + (o?.x || 0),
      y = p.y + (o?.y || 0);
    let n = { hold: 'idle', hang: 'up', sit: 'idle', ball: 'spin', push: 'run' }[p.st] || p.st,
      z = p.h / 78,
      rot = 0;
    if (p.out > 0) {
      n = 'float';
      z = Math.min(1, z);
    }
    if (k === 'pin') {
      z = 0.52;
      n = p.out > 0 ? 'float' : 'spin';
      rot = p.roll;
    }
    if (p.cling) n = 'up';
    if (p.heavy === 1 && k !== 'big') z = 1;
    const F = m.frames[n] || m.frames.idle,
      sp = { idle: 0.45, run: 1.55, float: 0.6, cheer: 1.5, down: 2 }[n] || 1;
    let f;
    if (F.swing) {
      const u = (S(t * sp * TAU) + 1) / 2;
      f = F[Math.round(u * (F.length - 1))];
    } else f = F[Math.floor(t * sp * F.length) % F.length];
    f ||= F[0];
    if (!f) return;
    // seats, wings and everything else that goes behind her
    if (p.fixed && (k === 'crane' || k === 'claw' || k === 'flip')) {
      const f1 = x > w.L.W * T * 0.6 ? -1 : 1;
      rr(g, x - 46, y - 10, 92, 12, 5, '#5a4a6a', INK, 4);
      rr(g, x + (f1 > 0 ? 24 : -58), y - 62, 34, 56, 8, this.th.door, INK, 4);
      at(
        g,
        x + 38 * f1,
        y - 62,
        () => {
          seg(g, 0, 0, 0, -22, INK, 6);
          dot(g, 0, -26, 8, '#ffe45e', INK, 3);
        },
        ((p.act ? 1 : 0) + S(t * 2) * 0.1) * 0.4,
      );
    }
    if (k === 'organ' || k === 'voice') {
      for (let j = 0; j < 7; j++) {
        const h = 60 + Math.abs(3 - j) * -12 + 40,
          on = p.keys?.[j % 4];
        rr(g, x - 58 + j * 16, y - 60 - h, 13, h + 40, 5, on ? NOTE[j % 4] : '#d9b45a', INK, 3);
      }
      rr(g, x - 64, y - 30, 128, 30, 8, '#8f5a34', INK, 4);
    }
    if (k === 'fly' && p.out <= 0)
      for (const d of [-1, 1])
        at(
          g,
          x - p.face * 4,
          y - 48,
          () => {
            g.scale(d, 1);
            shape(g, 'M4 6C14-26 40-42 66-38C64-28 58-22 60-14C50-14 48-6 46 2C36 0 28 8 22 14C14 12 8 12 4 6Z', '#fff', INK, 3.5);
          },
          d * (p.wing > 0 ? 0.6 - (p.wing / 0.25) * 1.2 : p.gd ? 0.5 : S(t * 7) * 0.2),
        );
    if (k === 'mirror' || k === 'lamp') void 0;
    g.save();
    g.translate(x, y + (k === 'pin' ? -17 : 0));
    if (p.gv < 0) g.scale(1, -1);
    if (rot) g.rotate(rot);
    if (k === 'pin') g.translate(0, 20);
    g.scale((p.face < 0 ? -1 : 1) * z, z);
    g.drawImage(f, -m.ox, -m.oy, m.w, m.h);
    g.restore();
    if (k === 'pin' && p.out <= 0) {
      dot(g, x, y - 17, 21, 'rgba(200,245,255,.28)', INK, 5);
      dot(g, x, y - 17, 21, null, '#dff8ff', 2.5);
    }
    if (p.out > 0) {
      const c = y - 40;
      dot(g, x, c, 47, 'rgba(200,245,255,.35)', '#fff', 4);
      shape(g, new Path2D(`M${x - 30} ${c - 12}C${x - 26} ${c - 26} ${x - 14} ${c - 33} ${x - 3} ${c - 34}`), null, '#fff', 6);
      return;
    }
    if (p.fixed || k === 'plain' || k === 'big' || k === 'small' || k === 'rider' || k === 'fly' || k === 'rope' || k === 'pin') return;
    const hx = x + p.face * 21,
      gy = p.gv < 0 ? -1 : 1;
    let hy = y - 36 * gy;
    if (k === 'lamp') {
      const [lx, ly] = lampAt(p);
      seg(g, lx + p.face * 14, y - 34, lx + p.face * 2, ly - 18, INK, 6);
      seg(g, lx + p.face * 14, y - 34, lx + p.face * 2, ly - 18, '#b98a5c', 3);
      return at(g, lx, ly + 4, () => PROP.lamp(g, t, 1), 0, 0.95);
    }
    if ((k === 'then' || k === 'now') && !(p.has >= 0)) return;
    if (k === 'then' || k === 'now') return;
    if (k === 'mirror') return at(g, x, y - 44, () => PROP.mirror(g, t, 0, '', p.tilt), 0, 1.15);
    if (k === 'hole') return at(g, hx, hy, () => PROP.hole(g, t, 0, HOLE[i]), 0, 0.72 * p.face, 0.72);
    if (k === 'dig') {
      const a = p.swing > 0 ? S((0.17 - p.swing) * 18) * 1.5 : 0;
      return at(g, hx, hy - 6, () => PROP.dig(g), p.face * (-0.2 + a), p.face, 1);
    }
    PROP[k] &&
      at(
        g,
        hx,
        hy,
        () => PROP[k](g, t, p.act),
        k === 'pull' || k === 'push' ? (p.face * -PI) / 2 + PI : 0,
        (k === 'beam' ? p.face : 1) * 0.85,
        0.85,
      );
  }
  loose(g, w, t) {
    for (const z of w.S.z || []) {
      if (z.t === 'wave') {
        const f = Math.sign(z.vx);
        at(
          g,
          z.x,
          z.y,
          () => {
            g.scale(f, 1);
            shape(g, 'M-30 0C-22-6-16-40 6-42C22-42 26-26 16-24C8-24 10-32 4-32C-2-26 6-8 22 0Z', '#eafaff', INK, 4);
            shape(g, 'M-18-3C-12-12-8-26 0-32', null, '#8fd3ff', 4);
          },
          0,
          1 + S(t * 9) * 0.05,
        );
      } else if (z.t === 'drop') {
        if (z.wait > 0) {
          g.save();
          g.globalAlpha = 0.35 + S(t * 22) * 0.2;
          let r = 1;
          const c = Math.floor(z.x / T);
          while (r < w.L.H && !w.hard(w.tile(c, r))) r++;
          oval(g, z.x, r * T - 2, 24, 7, '#2a1838');
          g.restore();
          shape(g, new Path2D(`M${z.x} ${T + 8}V${T + 28}M${z.x - 7} ${T + 21}L${z.x} ${T + 29}L${z.x + 7} ${T + 21}`), null, '#ff6f7f', 4);
        } else
          at(
            g,
            z.x,
            z.y,
            () => {
              const th = this.theme;
              if (th === 3) {
                dot(g, 0, -14, 17, '#fff', INK, 3.5);
              } else if (th === 1) {
                block(g, -24, -40, 'Z');
              } else if (th === 2) {
                star(g, 0, -14, 20, '#ffe45e', INK);
              } else {
                shape(g, 'M0-36C10-20 16-12 16-3A16 16 0 0 1-16-3C-16-12-10-20 0-36Z', '#8fd3ff', INK, 3.5);
              }
            },
            th3(this.theme) ? z.y / 40 : 0,
          );
      } else
        at(g, z.x, z.y, () => {
          dot(g, 0, 0, 15, '#c9a6ff', INK, 3.5);
          dot(g, -5, -5, 4, '#fff');
        });
    }
  }
  tags(g, w, names, me, off) {
    w.S.p.forEach((p, i) => {
      if (p.k === 'head' || p.k === 'legs' || p.out > 0) {
        if (p.k !== 'head' && p.k !== 'legs') return;
      }
      const x = p.x + (off?.[i]?.x || 0) + (p.k === 'head' ? p.face * 30 : p.k === 'legs' ? -p.face * 30 : 0),
        y0 = p.gv < 0 ? p.y + 26 : p.y - Math.max(p.h, 60) - 34;
      g.font = '700 19px Fredoka, "Baloo 2", system-ui, sans-serif';
      const s = i === me ? 'You' : names[i],
        mate = w.S.p[1 - i],
        y = y0 - (i !== me && Math.abs(mate.x - p.x) < 74 && Math.abs(mate.y - p.y) < 50 ? 34 : 0),
        W = g.measureText(s).width + 22;
      rr(g, x - W / 2, y - 26, W, 27, 13, WHO[i], '#fff', 3);
      g.fillStyle = '#fff';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(s, x, y - 12);
      if (p.gv >= 0) poly(g, [x - 7, y + 1, x + 7, y + 1, x, y + 10], '#fff');
    });
  }
  /* ---------- little things that fly around ---------- */
  spray(x, y, n, c, o = {}) {
    const { v = 160, up = 60, life = 0.6, r = 5, g: fall = 500, kind = 0 } = o;
    for (let i = 0; i < n && this.bits.length < 160; i++) {
      const a = Math.random() * TAU,
        s = v * (0.4 + Math.random() * 0.8);
      this.bits.push({
        x,
        y,
        vx: C(a) * s,
        vy: S(a) * s - up,
        t: 0,
        life: life * (0.6 + Math.random() * 0.7),
        r: r * (0.6 + Math.random() * 0.8),
        c: Array.isArray(c) ? c[i % c.length] : c,
        f: fall,
        kind,
      });
    }
  }
  event(e, w) {
    if (w) this.history(w, e);
    const { x, y } = e;
    switch (e.e) {
      case 'pop':
        this.spray(x, y, 12, ['#dff8ff', '#8fd3ff', '#fff'], { kind: 1, fall: -60, g: -60, life: 0.9 });
        break;
      case 'land':
        if ((e.v || 0) > 480) this.spray(x, y - 3, 5, 'rgba(255,255,255,.8)', { v: 70, up: 20, life: 0.35, g: 100 });
        break;
      case 'dig':
      case 'melt':
        this.spray(x, y, 9, ['#fff', '#d8ecfa'], { v: 170 });
        break;
      case 'thud':
      case 'round':
        this.shake = 0.18;
        this.spray(x || 0, y || 0, x ? 8 : 0, '#e8d9b8', { v: 130 });
        break;
      case 'splat':
        this.spray(x, y, 9, ['#c9a6ff', '#fff', '#8fd3ff'], {});
        break;
      case 'ding':
      case 'fits':
      case 'full':
      case 'ticket':
      case 'lit':
      case 'sung':
        this.spray(x, y, e.e === 'ticket' ? 24 : 11, ['#ffe45e', '#fff', '#ff9fd0'], { kind: 2, r: 8, life: 0.8, g: 160 });
        break;
      case 'pull':
        this.spray(x, y, 6, '#ffe45e', { kind: 2, r: 7 });
        break;
      case 'bosshit':
        this.shake = 0.35;
        this.spray(this.L.boss.x * T, (this.L.boss.y - 1) * T, 26, ['#ffe45e', '#ff9fd0', '#8fd3ff', '#fff'], {
          kind: 2,
          v: 330,
          r: 11,
          life: 1,
        });
        break;
      case 'bosswon':
      case 'done':
        for (let i = 0; i < 5; i++)
          setTimeout(
            () =>
              this.L &&
              this.spray(
                (0.15 + Math.random() * 0.7) * this.L.W * T,
                120 + Math.random() * 200,
                14,
                ['#ffe45e', '#ff7ab0', '#7fe0c3', '#8fd3ff', '#fff'],
                { kind: 2, v: 230, r: 10, life: 1.3, g: 240 },
              ),
            i * 170,
          );
        break;
      case 'zap':
        this.lines.push({ x0: x, y0: y, x1: e.x1, y1: e.y1, c: HOLE[e.by ?? 0], t: 0 });
        break;
      case 'throw':
        this.lines.push({ x0: x, y0: y, x1: e.x1, y1: e.y1, c: e.k === 'honey' ? '#ffb21f' : '#f0447a', t: 0 });
        break;
      case 'splot':
        this.spray(x, y, 8, e.k === 'honey' ? '#ffb21f' : '#f0447a', {});
        break;
      case 'hole':
        this.spray(x, y, 10, HOLE[e.by ?? 0], { kind: 2, r: 7 });
        break;
      case 'freeze':
        this.spray(x, y, 12, ['#fff', '#cdeeff'], { kind: 2, r: 7 });
        break;
      case 'boing':
      case 'bump':
        this.spray(x, y, 6, ['#ff9fd0', '#fff'], { v: 200, life: 0.35 });
        break;
      case 'smash':
        this.shake = 0.12;
        this.spray(x, y, 12, ['#c98f4e', '#8a5a2c'], { v: 260, r: 8 });
        break;
      case 'puff':
      case 'fizz':
      case 'pop1':
      case 'wipe':
      case 'sweep':
        if (x !== undefined) this.spray(x, y, 7, 'rgba(255,255,255,.85)', { v: 80, g: -30, life: 0.5, r: 7 });
        break;
      case 'caught1':
      case 'swipe':
        this.spray(x, y, 9, ['#ffe45e', '#fff'], { kind: 2 });
        break;
      case 'flip2':
        this.shake = 0.1;
        break;
      case 'toss':
      case 'jump':
        break;
    }
  }
  fx(g, dt) {
    for (const l of this.lines) {
      l.t += dt;
      g.save();
      g.globalAlpha = Math.max(0, 1 - l.t / 0.22);
      seg(g, l.x0, l.y0, l.x1, l.y1, l.c, 7);
      seg(g, l.x0, l.y0, l.x1, l.y1, '#fff', 2.5);
      g.restore();
    }
    this.lines = this.lines.filter((l) => l.t < 0.22);
    for (const b of this.bits) {
      b.t += dt;
      b.vy += b.f * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const a = 1 - b.t / b.life;
      if (a <= 0) continue;
      g.globalAlpha = Math.min(1, a * 1.6);
      if (b.kind === 2) star(g, b.x, b.y, b.r * (0.5 + a * 0.5), b.c, null, 5, 0.46, b.t * 4);
      else if (b.kind === 1) dot(g, b.x, b.y, b.r * (1.3 - a * 0.4), null, b.c, 2.5);
      else dot(g, b.x, b.y, b.r * a, b.c);
    }
    g.globalAlpha = 1;
    this.bits = this.bits.filter((b) => b.t < b.life);
  }
  // Where on the page is that in the room?
  toRoom(px, py) {
    const r = this.cv.getBoundingClientRect(),
      s = this.cv.width / r.width,
      v = this.view;
    return v ? [((px - r.left) * s - v.ox) / v.k, ((py - r.top) * s - v.oy) / v.k] : [0, 0];
  }
  // The line she is drawing right now.
  sketch(P, left) {
    if (P.length < 4) return;
    const g = this.g,
      v = this.view;
    g.save();
    g.setTransform(v.k, 0, 0, v.k, v.ox, v.oy);
    g.globalAlpha = 0.85;
    poly(g, P, null, INK, 13, true);
    poly(g, P, null, left > 0 ? '#ff9fd0' : '#c9b8c4', 8, true);
    g.restore();
  }
}
const NOTE = ['#f0544e', '#ffd21f', '#5cc455', '#4c8fe8'],
  th3 = (n) => n === 2 || n === 3;
// A picture of what somebody can do, for buttons and cards.
export function icon(role, size = 40, i = 0) {
  const c = mk(size * 2, size * 2),
    g = c.getContext('2d');
  g.translate(size, size);
  g.scale(size / 24, size / 24);
  if (role === 'big' || role === 'small') g.translate(0, 0);
  (PROP[role] || PROP.plain)(g, 0, 0, HOLE[i]);
  c.className = 'tw-icon';
  c.style.width = c.style.height = `${size}px`;
  return c;
}
void SNOW;
void BRICK;
void SPIKE;
void HER;
void dice;
void walls;
