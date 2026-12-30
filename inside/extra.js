// What only some days show: doors and who is behind them, the seats in the tunnel, alarm cells and dust, and how much air there is. The rules are in days.js.
import { ORGANS } from './body.js';
import { seatAt, SEATS, COLD } from './days.js';
import { CELL, GERM, ROOM, INK, TAU, dot, rr } from './parts.js';
const S = Math.sin;
// One picture for each, like the sprites in view.js: [name, how to draw it, how big]
export const EXTRA = [
  ['tcell', CELL.tcell, 21],
  ['calmer', CELL.calmer, 21],
  ['pal', CELL.pal, 17],
  ['sniff', GERM.sniff, 13],
  ['cramp', GERM.cramp, 18],
  ['dust', GERM.dust, 12],
];
export const ROOMS = [
  ['roomok', (g, t) => ROOM(g, t, 'ok'), 24],
  ['roomsick', (g, t) => ROOM(g, t, 'sick'), 24],
  ['alarmon', (g, t) => CELL.alarm(g, t, 'wow'), 25],
  ['alarmoff', (g, t) => CELL.alarm(g, t, 'sleep'), 25],
  ['alarmring', (g, t) => CELL.alarm(g, t, 'cross'), 25],
];
const oval = (v, k) => {
  const p = new Path2D();
  for (let i = 0; i <= 60; i++) {
    const a = -0.35 + 0.2 - (i / 60) * 4.8,
      q = v.at(960 + Math.cos(a) * 134 * k, 502 + S(a) * 80 * k);
    if (i) p.lineTo(...q);
    else p.moveTo(...q);
  }
  return p;
};
// Behind the organs.
export function below(v, w) {
  if (!w.seats) return;
  const g = v.g,
    k = v.k;
  v.tun = v.tunAt === v.under.width + '/' + v.ox + '/' + v.oy ? v.tun : oval(v, 1);
  v.tunAt = v.under.width + '/' + v.ox + '/' + v.oy;
  const line = (c, n) => {
    g.strokeStyle = c;
    g.lineWidth = n * k;
    g.stroke(v.tun);
  };
  line(INK, 58);
  line('#ff9f7a', 49);
  line('#5e2338', 34);
  // the little pocket at the end
  const [X, Y] = v.at(...seatAt(SEATS - 5, 1.24));
  dot(g, X, Y, 17 * k, '#ff9f7a', INK, 5 * k);
  dot(g, X, Y, 8 * k, '#5e2338');
}
// In front of them, behind everybody who moves.
export function above(v, w, t) {
  const g = v.g,
    k = v.k,
    b = v.big;
  if (w.tight > 0.02) swollen(v, w);
  if (w.house)
    for (const h of w.house) {
      const [X, Y] = v.at(h.x, h.y);
      if (h.st === 'gone') {
        g.globalAlpha = 0.5;
        g.setLineDash([4, 5]);
        g.beginPath();
        g.arc(X, Y, 15 * k * b, 0, TAU);
        g.strokeStyle = '#ffd9cf';
        g.lineWidth = 2;
        g.stroke();
        g.setLineDash([]);
        g.globalAlpha = 1;
        continue;
      }
      const bad = h.st === 'sick' && h.t > COLD.shows,
        u = bad ? (h.t - COLD.shows) / (COLD.hatch - COLD.shows) : 0;
      if (h.safe) dot(g, X, Y, 22 * k * b, '#9be7ff44', '#9be7ff', 2);
      v.put(v.sp[(bad ? 'roomsick' : 'roomok') + (h.id % 2)], X + (bad ? S(t * (8 + u * 26) + h.id) * u * 3 : 0), Y, 0, 1 + u * 0.28);
    }
  if (w.seats) {
    for (const s of w.seats) {
      const [X, Y] = v.at(...seatAt(s.i));
      if (!s.who) dot(g, X, Y, 6.5 * k * b, '#ffffff22', '#ffc9b355', 1.5);
      else {
        if (s.fed) dot(g, X, Y, 18 * k * b, '#d6ff8f55');
        v.put(
          v.sp[(s.who === 'pal' ? 'pal' : 'cramp') + (Math.floor(t * 2 + s.i) % 4)],
          X,
          Y,
          s.who === 'pal' ? 0 : S(t * 3 + s.i) * 0.3,
          s.fed ? 1.5 : 1.35,
        );
      }
    }
    for (const q of w.tube) {
      const i = Math.min(SEATS - 1, q.at),
        a = seatAt(i),
        [X, Y] = v.at(a[0], a[1] + S(q.at * 2) * 7),
        r = 6 * k * b * (0.55 + 0.45 * (q.left / q.of));
      dot(g, X, Y, r, q.bad ? '#a24ad0' : { kelp: '#7bc65a', broth: '#8fdcff', noodle: '#ffe08a' }[q.m] || '#ffc9a0', INK, 2);
    }
  }
  if (w.alarms)
    for (const a of w.alarms) {
      const [X, Y] = v.at(a.x, a.y);
      if (a.off) {
        const u = (t * 0.9 + a.id * 0.3) % 1;
        g.globalAlpha = 1 - u;
        g.beginPath();
        g.arc(X, Y, (20 + u * 60) * k * b, 0, TAU);
        g.strokeStyle = '#ff5a4a';
        g.lineWidth = 4;
        g.stroke();
        g.globalAlpha = 1;
      }
      v.put(
        v.sp[(a.calm ? 'alarmoff' : a.off ? 'alarmring' : 'alarmon') + (a.id % 2)],
        X + (a.off ? S(t * 40) * 2 : 0),
        Y,
        a.off ? S(t * 30) * 0.12 : 0,
      );
    }
  if (w.dust)
    for (const d of w.dust) {
      const [X, Y] = v.at(d.x, d.y);
      g.globalAlpha = d.gone ? Math.max(0, 1 - d.gone / 5) : 1;
      v.put(v.sp['dust' + (Math.floor(d.seed * 4) % 4)], X, Y, t * 0.8 + d.seed * 6);
      g.globalAlpha = 1;
    }
  if (w.air !== null || w.tight > 0.02) {
    const [X, Y] = v.at(ORGANS.lungs.x, ORGANS.lungs.y),
      full = w.air !== null ? w.air / w.room : 1 - w.tight,
      n = 84 * Math.max(0.6, k);
    rr(g, X - n / 2 - 2, Y + 34 * k, n + 4, 12, 6, INK);
    if (full > 0.03) rr(g, X - n / 2, Y + 34 * k + 2, n * full, 8, 4, full < 0.3 ? '#ff6f59' : '#8fe6ff');
  }
  if (w.nap)
    for (const id of ['arms', 'fin']) {
      const n = w.nap[id];
      if (!n || w.air === null) continue;
      const o = ORGANS[id],
        [X, Y] = v.at(o.x, o.y),
        left = 1 - n.t / { arms: 40, fin: 32 }[id];
      v.bar(X, Y - 44 * k, 62 * Math.max(0.6, k), left, left < 0.35 ? '#ff6f59' : '#ffe45e');
      if (n.out) v.words('Zzz', X + S(t * 1.6) * 6, Y - 60 * k - 6, 17, '#cfe8ff');
    }
}
function swollen(v, w) {
  const g = v.g;
  g.globalAlpha = Math.min(0.75, w.tight * 0.85);
  g.strokeStyle = '#ff5a4a';
  g.lineCap = 'round';
  for (const s of [-1, 1]) {
    const [ax, ay] = v.at(1690, 370 + s * 62),
      [bx, by] = v.at(1590, 370 + s * 74),
      [cx, cy] = v.at(1470, 370 + s * 128);
    g.lineWidth = (10 + 46 * w.tight) * v.k;
    g.beginPath();
    g.moveTo(ax, ay);
    g.quadraticCurveTo(bx, by, cx, cy);
    g.stroke();
  }
  g.globalAlpha = 1;
}
