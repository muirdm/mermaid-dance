// What the second week looks like. The rules are in days2.js.
import { ORGANS, half, MID } from './body.js';
import { OUTSIDE, bone, LOADS, COLS, sweet, SPOTS, tubeAt, TUBEPTS, kidney, NODES, LINKS, linkId, mind, KEPT } from './days2.js';
import { CELL, ORGAN, INK, TAU, dot, rr, seg, shape, sugar, water, salt, waste, key } from './parts.js';
const S = Math.sin;
export const EXTRA2 = [
  ['breaker', CELL.breaker, 28],
  ['builder', CELL.builder, 22],
];
const THING = { sugar, water, salt, waste, key };
const thing = (v, id, X, Y, s = 1) => {
  const g = v.g;
  g.save();
  g.translate(X, Y);
  g.scale(s, s);
  THING[id](g);
  g.restore();
};
export function above2(v, w, t) {
  if (w.core !== undefined && w.act1 !== 3) skin(v, w, t);
  if (w.cellsB) bones(v, w, t);
  if (w.act1 === 2) eel(v, w, t);
  if (w.sweets && w.act1 !== 3) stores(v, w, t);
  if (w.pumps) tube(v, w, t);
  if (w.board === 'brain' && w.link) brain(v, w, t);
}

/* ---------- the little vessels under the skin ---------- */
function skin(v, w, t) {
  const g = v.g,
    k = v.k,
    o = OUTSIDE[w.around],
    hot = o.gives || o.takes < 0,
    wide = [2, 5.5, 11][w.skin];
  // what is around her
  g.save();
  g.globalAlpha = 0.5 + 0.12 * S(t * 2);
  g.strokeStyle = hot ? '#ffb347' : o.takes > 0.03 ? '#9fe3ff' : '#6fc3d8';
  g.lineWidth = (o.takes > 0.06 ? 20 : 13) * k;
  g.stroke(v.body);
  g.restore();
  if (w.gauge) meter(v, w.gauge, t);
  for (const s of [-1, 1]) {
    const P = [];
    for (let x = 270; x <= 1290; x += 24) P.push([x, MID + s * (half(x) - 30 - 4 * S(x * 0.045))]);
    const p = v.line(P);
    g.strokeStyle = INK;
    g.lineWidth = (wide + 5) * k;
    g.stroke(p);
    g.strokeStyle = w.skin ? '#ff4a58' : '#b04a78';
    g.lineWidth = wide * k;
    g.stroke(p);
    // heat on its way out
    if (w.skin || w.sweat)
      for (let i = 0; i < 9; i++) {
        const u = (t * (w.skin === 2 ? 0.75 : 0.35) + i * 0.37) % 1,
          x = 330 + i * 116,
          [X, Y] = v.at(x + S(t + i) * 8, MID + s * (half(x) - 14 + u * 62));
        g.globalAlpha = 1 - u;
        if (w.sweat && i % 2) thing(v, 'water', X, Y, 0.55 * Math.max(0.6, k) * 1.4);
        else if (w.skin === 2 || i % 3 === 0) dot(g, X, Y, (3 + 3 * u) * Math.max(0.7, k) * 1.3, '#ffb08a');
        g.globalAlpha = 1;
      }
  }
}

// How warm she is, and how warm the brain wants her.
function meter(v, { v: core, want, green, lo, hi }, t) {
  const g = v.g,
    n = Math.max(0.8, Math.min(1.25, v.k * 1.5)),
    L = 250 * n,
    [x0, y0] = v.at(400, 668),
    X = Math.max(L / 2 + 14, v.tall ? 0 : x0),
    Y = v.tall || v.W < 640 ? v.low - 34 * n : Math.min(y0, v.low - 34 * n),
    at = (c) => X - L / 2 + L * Math.max(0, Math.min(1, (c - lo) / (hi - lo))),
    e = core - want,
    off = Math.abs(e) > green;
  rr(g, X - L / 2 - 9, Y - 13 * n, L + 18, 26 * n, 13 * n, '#2a1838', '#fff6f0', 2.5);
  const G = g.createLinearGradient(X - L / 2, 0, X + L / 2, 0);
  G.addColorStop(0, '#58a8ff');
  G.addColorStop(0.45, '#8fe0c0');
  G.addColorStop(0.6, '#ffe27a');
  G.addColorStop(1, '#ff4a3a');
  rr(g, X - L / 2, Y - 7 * n, L, 14 * n, 7 * n, G);
  rr(g, at(want - green), Y - 12 * n, at(want + green) - at(want - green), 24 * n, 6 * n, '#ffffff66', '#fff', 3);
  const x = at(core);
  dot(g, x, Y, (13 + (off ? 1.6 * S(t * 7) : 0)) * n, off ? (e < 0 ? '#58a8ff' : '#ff5a4a') : '#7fe08a', INK, 3.5);
  v.words(off ? (e < 0 ? 'Too cold' : 'Too hot') : 'Just right', x, Y - 25 * n, 15 * n, off ? '#ffe45e' : '#fff');
  v.words('Brain wants this', at(want), Y + 26 * n, 12.5 * n, '#cfeef0');
}

// It comes from behind, and it wants the hat.
function eel(v, w, t) {
  const g = v.g,
    [X, Y] = v.at(150 - Math.min(28, w.gap) * 5, 370),
    [A, B] = v.at(1104, 370),
    s = Math.max(0.55, v.k * 1.15),
    open = w.gap < 9 ? 10 + 8 * S(t * 9) : 3;
  g.save();
  g.translate(X, Y);
  g.rotate(Math.atan2(B - Y, A - X) + S(t * 3) * 0.05);
  g.scale(s, s);
  shape(
    g,
    `M-420-46C-300-30-240-70-130-58C-80-60-20-46 0-14C4-6-6 0-14 0L-96 6L-20 ${8 + open}C-8 ${14 + open}-30 ${40 + open} -120 46C-240 58-300 30-420 52Z`,
    '#5a8f6a',
    INK,
    6,
  );
  for (let i = 0; i < 4; i++) {
    shape(g, `M${-24 - i * 17} 0l-5 11l-7-10Z`, '#fff', INK, 2.4);
    shape(g, `M${-30 - i * 16} ${10 + open * (1 - i * 0.22)}l-4-10l-7 9Z`, '#fff', INK, 2.4);
  }
  dot(g, -62, -30, 12, '#ffe45e', INK, 4);
  dot(g, -58, -29, 5, INK);
  seg(g, -78, -46, -46, -40, INK, 5);
  g.restore();
}

/* ---------- the bone ---------- */
function bones(v, w, t) {
  const g = v.g,
    k = v.k,
    box = (x0, y0, x1, y1, r, fill, line, lw) => {
      const [ax, ay] = v.at(x0, y0),
        [bx, by] = v.at(x1, y1);
      rr(g, Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax), Math.abs(by - ay), r, fill, line, lw);
    },
    L = LOADS[w.load];
  box(1076, 26, 1430, 94, 14 * k, '#4d1d45', INK, 3);
  for (const q of w.cellsB) {
    const a = 8.2;
    if (q.st === 'gap') {
      box(q.x - a, q.y - a, q.x + a, q.y + a, 3 * k, '#7a2c4a55', '#ffffff2e', 1);
      continue;
    }
    if (q.st === 'chip') {
      const [X, Y] = v.at(q.x, q.y);
      g.save();
      g.translate(X, Y);
      g.rotate(q.seed * 6 + S(t * 2 + q.c) * 0.08);
      g.scale(k, k);
      shape(g, 'M-9 4L-3-8L9-4L5 8Z', '#e6cfa8', INK, 2);
      g.restore();
      continue;
    }
    // soft bone is pink and grows whiter as it hardens
    const h = Math.min(1, q.h),
      c =
        q.st === 'soft'
          ? `rgb(${255},${Math.round(150 + 70 * h)},${Math.round(170 + 20 * h)})`
          : `rgb(255,${Math.round(214 + 28 * h)},${Math.round(180 + 42 * h)})`;
    box(q.x - a, q.y - a, q.x + a, q.y + a, 3 * k, c, h > 0.5 ? '#c9a77a' : '#d9748a', 1.4);
    if (h < 0.62 && q.st === 'bone') {
      const [X, Y] = v.at(q.x, q.y);
      dot(g, X, Y, 3 * k, '#a86a4a');
    }
  }
  // how much every part can carry, and how much it has to
  for (let c = 0; c < COLS; c++) {
    const s = bone.strong(w, c),
      x = 1092 + c * 17,
      y0 = 158,
      bad = L > s + 0.015;
    box(x - 6, y0 - 46, x + 6, y0, 2, '#2a183866');
    if (s > 0.02) box(x - 6, y0 - 46 * s, x + 6, y0, 2, bad ? '#ff5a4a' : s >= 0.72 ? '#7fe08a' : '#ffd24a');
  }
  if (L) {
    const y = 158 - 46 * L,
      a = v.at(1080, y),
      b = v.at(1428, y);
    seg(g, ...a, ...b, INK, 6);
    seg(g, ...a, ...b, '#fff', 2.6);
  }
  const [X, Y] = v.at(1254, 174);
  v.words(L ? 'White line: how much it has to carry' : 'How strong it is', X, Y, Math.max(11, Math.min(15, 13 * k)));
  if (w.test) {
    const [A, B] = v.at(1078, 59);
    v.words('Heave!', A, B - 40 * k + S(t * 20) * 3, 24, '#ffe45e');
  }
}

/* ---------- where the sugar is ---------- */
function stores(v, w, t) {
  const g = v.g,
    k = v.k,
    P = { liver: [ORGANS.liver.x, ORGANS.liver.y - 82], muscle: [455, 248], fat: [650, 578] },
    n = Math.max(0.78, Math.min(1.25, k * 1.7));
  for (const id in P) {
    const [X, Y] = v.at(...P[id]),
      has = w.sweets[id],
      cap = Math.min(80, w.caps[id]),
      W = 112 * n,
      on = w.open1[id] > 0;
    if (on) {
      g.globalAlpha = 0.45 + 0.3 * S(t * 7);
      rr(g, X - W / 2 - 6, Y - 14 * n, W + 12, 28 * n, 12 * n, '#ffe45e');
      g.globalAlpha = 1;
    }
    rr(g, X - W / 2, Y - 9 * n, W, 18 * n, 8 * n, '#2a1838', '#fff6f0', 2);
    const f = Math.min(1, has / cap);
    if (f > 0.03) rr(g, X - W / 2 + 2, Y - 7 * n, (W - 4) * f, 14 * n, 6 * n, id === 'fat' ? '#ffd873' : '#fff');
    thing(v, 'sugar', X - W / 2 - 4 * n, Y, 0.95 * n);
    v.words(`${id === 'fat' ? 'Fat ' : ''}${Math.floor(has)}`, X + 8 * n, Y + 0.5, 13 * n + 1, '#ffe45e');
  }
  // sugar coming out of the liver
  if (w.call)
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.8 + i / 4) % 1,
        [X, Y] = v.at(1230 + u * 90, 262 + u * 70);
      g.globalAlpha = 1 - u * 0.7;
      thing(v, 'sugar', X, Y, 0.8 * n);
      g.globalAlpha = 1;
    }
  const from = w.board === null && w.act1 ? ORGANS.glands : ORGANS.pancreas;
  for (const f of w.fly) {
    const to = { liver: ORGANS.liver, muscle: ORGANS.tail, fat: { x: 650, y: 578 } }[f.to],
      u = Math.min(1, f.t / 2.4),
      e = u * u * (3 - 2 * u);
    for (let i = 0; i < 3; i++) {
      const q = Math.max(0, e - i * 0.07),
        [X, Y] = v.at(from.x + (to.x - from.x) * q, from.y + (to.y - from.y) * q + S(q * 9 + i) * 14);
      thing(v, 'key', X, Y, 1.25 * n);
    }
  }
}

/* ---------- the tube of the kidneys ---------- */
function tube(v, w, t) {
  const g = v.g,
    k = v.k,
    p = v.line(TUBEPTS.map((q) => q));
  for (const [c, n] of [
    [INK, 54],
    ['#ffd7a0', 46],
    ['#8a5a3a', 30],
  ]) {
    g.strokeStyle = c;
    g.lineWidth = n * k;
    g.stroke(p);
  }
  for (let i = 0; i < SPOTS; i++) {
    const q = w.pumps[i],
      [X, Y] = v.at(...tubeAt(i + 1)),
      r = Math.max(15, 21 * k),
      lit = q.lit && w.t - q.lit < 0.35,
      C = { water: '#5cc8f5', salt: '#dfe9f5', sugar: '#fff', waste: '#b9a13a' };
    dot(g, X, Y, r + (lit ? 5 : 0), q.k ? '#fff6f0' : '#5e3a2a', lit ? '#ffe45e' : INK, lit ? 5 : 3.5);
    if (q.k) {
      dot(g, X, Y, r - 5, C[q.k] + 'aa');
      thing(v, q.k, X, Y, r / 16);
      // a water door that has salt next to it
      if (q.k === 'water')
        for (const j of [i - 1, i + 1]) if (w.pumps[j]?.k === 'salt') dot(g, X + (j - i) * r * 0.8, Y - r * 0.8, 4, '#ffe45e', INK, 1.5);
    } else v.words('+', X, Y, r * 1.1, '#ffd7a0');
  }
  for (const q of w.tub) {
    const [x, y] = tubeAt(q.at),
      [X, Y] = v.at(x, y + S(q.at * 3 + q.seed * 6) * 6);
    thing(v, q.k, X, Y, Math.max(0.72, k * 1.05));
  }
  // how full the bladder is
  const [X, Y] = v.at(ORGANS.bladder.x, ORGANS.bladder.y),
    f = Math.min(1, w.bag / w.full);
  v.bar(X, Y + 58 * k, 86 * Math.max(0.6, k), f, f > 0.75 ? '#ff6f59' : '#ffd873');
}

/* ---------- the brain at night ---------- */
const FACES = {
  song: (g) => shape(g, 'M-5 8V-9L8-12V5M-5 8a4 3.200 0 1 1-1-3M8 5a4 3.200 0 1 1-1-3', null, INK, 3.4),
  way: (g) => shape(g, 'M-10 9L-3-9L3 1L6-4L11 9Z', '#fff', INK, 2.6),
  shake: (g) => shape(g, 'M-11 2L-4-6L3-3L10-7M-6 8L2 3L7 7M3-3L9 4', null, INK, 3.4),
};
function brain(v, w, t) {
  const g = v.g,
    k = v.k,
    n = Math.max(0.85, k),
    dream = w.stage === 'dream',
    show = !w.stage,
    [cx, cy] = v.at(1806, 370);
  g.save();
  g.fillStyle = show ? '#3a1a4a' : dream ? '#4a2a78' : '#1d2350';
  g.fillRect(0, 0, v.W, v.H);
  // the brain itself, very large
  g.translate(cx, cy);
  g.scale(1.62 * k, 1.36 * k);
  if (v.tall) g.scale(0.86, 1.18);
  g.beginPath();
  for (let i = 0; i <= 110; i++) {
    const a = (i / 110) * TAU,
      r = 97 + 7 * Math.abs(S(a * 5.5 + 0.6));
    g.lineTo(Math.cos(a) * r, S(a) * r);
  }
  g.closePath();
  g.fillStyle = show ? '#e88ab8' : dream ? '#b58af0' : '#7f8fd8';
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.stroke();
  g.restore();
  // slow waves in deep sleep, wild ones in a dream
  if (!show) {
    g.globalAlpha = 0.25;
    g.strokeStyle = '#fff';
    g.lineWidth = 3;
    for (let j = 0; j < 3; j++) {
      g.beginPath();
      for (let X = 0; X <= v.W; X += 12)
        g.lineTo(
          X,
          cy + (j - 1) * 96 * k + (dream ? S(X * 0.06 + t * 7 + j) * 5 + S(X * 0.13 - t * 5) * 4 : S(X * 0.011 + t * 1.3 + j) * 20),
        );
      g.stroke();
    }
    g.globalAlpha = 1;
  }
  const at = (id) => v.at(NODES[id].x, NODES[id].y);
  for (const [a, b] of LINKS) {
    const s = w.link[linkId(a, b)],
      A = at(a),
      B = at(b);
    seg(g, ...A, ...B, '#2a183855', 3 + 11 * s * n);
    seg(g, ...A, ...B, s >= KEPT ? '#fff2a8' : s > 0.06 ? '#ffd9ec' : '#ffffff55', 1.6 + 8 * s * n);
  }
  const T = w.trace;
  if (T) {
    const c = w.mem.find((m) => m.from === T[0])?.c || '#fff';
    for (let i = 1; i < T.length; i++) seg(g, ...at(T[i - 1]), ...at(T[i]), c, 9 * n);
    if (v.finger) seg(g, ...at(T.at(-1)), ...v.finger, c, 5 * n);
  }
  for (const q of NODES) {
    const [X, Y] = at(q.id),
      d = w.dusty[q.id],
      on = T?.includes(q.id);
    dot(g, X, Y, (on ? 16 : 13) * n, d >= 1 ? '#8b8794' : '#fff6f0', INK, 3);
    if (d >= 1) v.words('×', X, Y, 18 * n, '#fff');
    else if (d > 0.35)
      for (let i = 0; i < Math.floor(d * 6); i++)
        dot(g, X + Math.cos(i * 1.9 + q.id) * 8 * n, Y + S(i * 1.9 + q.id) * 8 * n, 2.4 * n, '#8b8794');
  }
  // where a memory begins and where it ends
  for (const m of w.mem) {
    const s = mind.best(w, m);
    for (const id of [m.from, m.to]) {
      const [X, Y] = at(id),
        go = id === m.from && !T && !w.runs.some((r) => r.m === m.id);
      if (go || (T && T[0] === m.from && id === m.to)) {
        g.globalAlpha = 0.4 + 0.4 * S(t * 5);
        dot(g, X, Y, 27 * n, m.c);
        g.globalAlpha = 1;
      }
      dot(g, X, Y, 18 * n, m.c, s >= KEPT && !show ? '#fff2a8' : INK, 3.5);
      g.save();
      g.translate(X, Y);
      g.scale(n * 0.95, n * 0.95);
      if (FACES[m.id]) FACES[m.id](g);
      else FACES.song(g);
      g.restore();
    }
    if (!show) {
      const [X, Y] = at(m.to);
      v.bar(X, Y + 26 * n, 44 * n, s / KEPT, s >= KEPT ? '#fff2a8' : m.c);
    }
  }
  for (const r of w.runs) {
    const [ax, ay] = at(r.P[r.i]),
      [bx, by] = at(r.P[r.i + 1]);
    for (let i = 0; i < 4; i++) {
      const u = Math.max(0, r.p - i * 0.12);
      dot(g, ax + (bx - ax) * u, ay + (by - ay) * u, (8 - i * 1.6) * n, i ? r.c : '#fff', i ? null : r.c, 3);
    }
  }
  if (w.washing) {
    g.globalAlpha = 0.5;
    const u = (t * 0.6) % 1;
    for (let i = 0; i < 22; i++)
      dot(g, cx + S(i * 2.4) * 190 * k, cy - 170 * k + ((u + i * 0.137) % 1) * 340 * k, (5 + (i % 4) * 2) * n, '#8fe6ff');
    g.globalAlpha = 1;
  }
  if (show) {
    const f = Math.max(0, w.left) / 15;
    v.bar(cx, cy + 142 * k * (v.tall ? 1.25 : 1), 180 * n, f, f < 0.35 ? '#ff6f59' : '#ffe45e');
    return;
  }
  // how close she is to waking up
  const slim = v.tall || v.W - v.at(1950, 0)[0] < 90,
    Y = slim ? v.low - 34 : cy - 54,
    X1 = slim ? cx : Math.min(v.W - 82, (v.at(1950, 0)[0] + v.W) / 2),
    B1 = slim ? 150 : Math.min(150, 2 * (v.W - X1) - 24);
  v.words('How awake she is', X1, Y, 14, '#cfe0ff');
  v.bar(X1, Y + 15, B1, w.awake, w.awake > 0.6 ? '#ff6f59' : '#ffd24a');
  if (w.noise) {
    const N = { snore: ['Dash is snoring', '#ffd9ec'], drip: ['Drip, drip', '#8fdcff'], crack: ['The ice is cracking!', '#ff9d8c'] }[
        w.noise.k
      ],
      left = 1 - w.noise.t / 5;
    v.words(N[0], X1, slim ? Y - 38 : Y + 42, (slim || v.W > 1000 ? 18 : 14.5) + S(t * 9), N[1]);
    v.bar(X1, slim ? Y - 21 : Y + 60, B1 * 0.75, left, N[1]);
  }
  if (w.ears > 0) v.words('Ears closed', X1, slim ? Y - 28 : Y + 79, 14, '#b9f0d0');
}
export { sweet, kidney, ORGAN };
