// What the four worlds look like: colors, what is behind everything, and the walls. All of it is drawn once for each room, and then it only has to be copied.
import { T, ROCK, LEDGE, SPIKE, GOO, PANEL, SNOW, BRICK } from './sim.js';
export const INK = '#2a1838',
  PI = Math.PI,
  TAU = PI * 2;
const S = Math.sin,
  C = Math.cos;
export const mk = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
};
// Pens.
export function rr(g, x, y, w, h, r, fill, line, lw = 3) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (line) {
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.stroke();
  }
}
export function dot(g, x, y, r, fill, line, lw = 3) {
  g.beginPath();
  g.arc(x, y, Math.max(0, r), 0, TAU);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (line) {
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.stroke();
  }
}
export function oval(g, x, y, a, b, fill, line, lw = 3, rot = 0) {
  g.beginPath();
  g.ellipse(x, y, Math.max(0, a), Math.max(0, b), rot, 0, TAU);
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (line) {
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.stroke();
  }
}
export function shape(g, d, fill, line, lw = 3) {
  const p = typeof d === 'string' ? (paths[d] ||= new Path2D(d)) : d;
  if (fill) {
    g.fillStyle = fill;
    g.fill(p);
  }
  if (line) {
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.lineJoin = g.lineCap = 'round';
    g.stroke(p);
  }
}
const paths = {};
export function poly(g, P, fill, line, lw = 3, open = false) {
  g.beginPath();
  for (let i = 0; i < P.length; i += 2) i ? g.lineTo(P[i], P[i + 1]) : g.moveTo(P[i], P[i + 1]);
  if (!open) g.closePath();
  if (fill) {
    g.fillStyle = fill;
    g.fill();
  }
  if (line) {
    g.strokeStyle = line;
    g.lineWidth = lw;
    g.lineJoin = g.lineCap = 'round';
    g.stroke();
  }
}
export const seg = (g, x0, y0, x1, y1, line, lw = 3) => poly(g, [x0, y0, x1, y1], null, line, lw, true);
export const glow = (g, x, y, r, c, a = 1) => {
  const q = g.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, c);
  q.addColorStop(1, c.length === 7 ? c + '00' : 'transparent');
  const o = g.globalAlpha;
  g.globalAlpha = o * a;
  g.fillStyle = q;
  g.fillRect(x - r, y - r, r * 2, r * 2);
  g.globalAlpha = o;
};
export const at = (g, x, y, f, rot = 0, sx = 1, sy = sx) => {
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  if (sx !== 1 || sy !== 1) g.scale(sx, sy);
  f();
  g.restore();
};
// The same "random" numbers every time.
export const dice = (n) => {
  let s = (n * 7919 + 13) % 2147483647 || 7;
  return () => (s = (s * 48271) % 2147483647) / 2147483647;
};

/* ---------- colors ---------- */
// sky: from the top to the bottom. body, deep: the walls. cap: what grows on top of them. ledge: planks. two: the accents.
export const THEMES = [
  {
    id: 'light',
    sky: ['#27406b', '#3f6a8f'],
    body: '#5d5a86',
    deep: '#474470',
    brick: '#6f6c9a',
    cap: '#c9a26a',
    cap2: '#8f6a3d',
    ledge: '#c98f4e',
    ledge2: '#8a5a2c',
    door: '#e0704a',
    glow: '#ffd873',
  },
  {
    id: 'attic',
    sky: ['#8a5a4a', '#c98a5c'],
    body: '#7a4a38',
    deep: '#5d3529',
    brick: '#8f5b45',
    cap: '#e8b96a',
    cap2: '#b07b38',
    ledge: '#f0c27c',
    ledge2: '#a86e34',
    door: '#4c9fbf',
    glow: '#fff0b8',
  },
  {
    id: 'stars',
    sky: ['#1b1748', '#4a3b8c'],
    body: '#4b5f9e',
    deep: '#374880',
    brick: '#5e73b4',
    cap: '#8fd0e8',
    cap2: '#5a94c4',
    ledge: '#d9b45a',
    ledge2: '#94702a',
    door: '#e07ab0',
    glow: '#c9e6ff',
  },
  {
    id: 'mount',
    sky: ['#8fc4e8', '#ffe0cf'],
    body: '#6c7f8f',
    deep: '#526270',
    brick: '#8094a3',
    cap: '#f7fbff',
    cap2: '#c3dcee',
    ledge: '#b98a5c',
    ledge2: '#7a5432',
    door: '#d9604a',
    glow: '#fff6d8',
  },
];
// Every floor has a light of its own.
const TINT = {
  rope: 0,
  size: 18,
  shadow: -30,
  time: 34,
  magnet: -14,
  lamproom: 60,
  crayon: 0,
  blocks: 24,
  pinball: -40,
  claw: 300,
  dragon: -20,
  holes: 0,
  flip: 40,
  beam: -34,
  stop: 70,
  tint: 20,
  wing: 0,
  ice: 12,
  bub: -12,
  goo: 150,
  notes: 40,
};
const SPIKES = ['#8fb0c9', '#d9d2e8', '#ff9fd0', '#7fd0f5'];

/* ---------- behind everything ---------- */
const BACK = [
  // The lighthouse, from the inside: a round wall, windows onto a rough sea, and a staircase going round and round.
  (g, W, H, r, f) => {
    g.fillStyle = 'rgba(20,24,60,.16)';
    for (let y = 0; y < H; y += 44)
      for (let x = (y / 44) % 2 ? -50 : 0; x < W; x += 100)
        if (r() < 0.5) {
          rr(g, x + 3, y + 3, 94, 38, 9, 'rgba(20,24,60,.13)');
        }
    const n = 3;
    for (let i = 0; i < n; i++) {
      const x = W * (0.2 + 0.3 * i) + (r() - 0.5) * 60,
        y = H * (0.2 + 0.1 * ((i + f) % 2));
      g.save();
      g.beginPath();
      g.moveTo(x - 62, y + 170);
      g.lineTo(x - 62, y + 20);
      g.arc(x, y + 20, 62, PI, 0);
      g.lineTo(x + 62, y + 170);
      g.closePath();
      g.fillStyle = '#f2a65a';
      g.fill();
      const q = g.createLinearGradient(0, y - 42, 0, y + 170);
      q.addColorStop(0, '#5b4a8f');
      q.addColorStop(0.55, '#f08a6a');
      q.addColorStop(0.7, '#ffd08a');
      g.fillStyle = q;
      g.fill();
      g.clip();
      g.fillStyle = '#2f6f96';
      g.beginPath();
      g.moveTo(x - 70, y + 120);
      for (let k = -70; k <= 70; k += 14) g.quadraticCurveTo(x + k + 7, y + 106, x + k + 14, y + 120);
      g.lineTo(x + 70, y + 180);
      g.lineTo(x - 70, y + 180);
      g.fill();
      dot(g, x + 24, y + 78, 17, '#fff0b8');
      g.restore();
      g.strokeStyle = '#3a3560';
      g.lineWidth = 11;
      g.beginPath();
      g.moveTo(x - 62, y + 172);
      g.lineTo(x - 62, y + 20);
      g.arc(x, y + 20, 62, PI, 0);
      g.lineTo(x + 62, y + 172);
      g.stroke();
      seg(g, x, y - 40, x, y + 170, '#3a3560', 6);
      seg(g, x - 60, y + 66, x + 60, y + 66, '#3a3560', 6);
      rr(g, x - 78, y + 166, 156, 18, 6, '#3a3560');
    }
    g.globalAlpha = 0.16;
    for (let i = 0; i < 15; i++) {
      const u = i / 14,
        x = W * (0.02 + u * 0.96),
        y = H * (0.94 - u * 0.62);
      rr(g, x - 60, y, 120, 13, 5, '#2b2a55');
      seg(g, x + 40, y, x + 40, y - 84, '#2b2a55', 5);
    }
    g.lineWidth = 9;
    g.strokeStyle = '#2b2a55';
    g.beginPath();
    g.moveTo(W * 0.02 + 40, H * 0.94 - 84);
    g.lineTo(W * 0.98 + 40, H * 0.32 - 84);
    g.stroke();
    g.globalAlpha = 1;
  },
  // The attic: boards, beams, a round window with sun in it, and a lot of things nobody has looked at for years.
  (g, W, H, r) => {
    for (let x = 0; x < W; x += 74) {
      g.fillStyle = `rgba(60,25,20,${0.05 + r() * 0.1})`;
      g.fillRect(x, 0, 71, H);
      if (r() < 0.6) {
        g.strokeStyle = 'rgba(60,25,20,.2)';
        g.lineWidth = 3;
        oval(g, x + 36, r() * H, 7, 14, null, 'rgba(60,25,20,.2)');
      }
    }
    const x = W * 0.68,
      y = H * 0.27;
    dot(g, x, y, 104, '#5a2f24');
    dot(g, x, y, 88, '#ffe7a8');
    glow(g, x, y, 88, '#fffbe6');
    seg(g, x - 88, y, x + 88, y, '#5a2f24', 10);
    seg(g, x, y - 88, x, y + 88, '#5a2f24', 10);
    g.save();
    g.globalAlpha = 0.17;
    poly(g, [x - 80, y - 30, x + 60, y + 70, x - 330, H, x - 700, H], '#fff3c4');
    g.restore();
    g.globalAlpha = 0.55;
    poly(g, [0, 0, W * 0.34, 0, 0, H * 0.5], '#4a261d');
    poly(g, [W, 0, W * 0.9, 0, W, H * 0.24], '#4a261d');
    g.globalAlpha = 0.4;
    for (let i = 0; i < 9; i++) {
      const X = W * (0.03 + i * 0.115) + r() * 30,
        h = 70 + r() * 120,
        w = 90 + r() * 60;
      rr(g, X, H - h, w, h + 9, 8, '#4a261d');
      const k = Math.floor(r() * 4);
      if (k === 0) {
        dot(g, X + w / 2, H - h - 26, 28, '#4a261d');
        dot(g, X + w / 2 - 22, H - h - 50, 11, '#4a261d');
        dot(g, X + w / 2 + 22, H - h - 50, 11, '#4a261d');
      }
      if (k === 1) {
        poly(g, [X + 14, H - h, X + w / 2, H - h - 70, X + w - 14, H - h], '#4a261d');
      }
      if (k === 2) {
        rr(g, X + 20, H - h - 22, w - 40, 26, 6, '#4a261d');
        dot(g, X + w / 2, H - h - 46, 15, '#4a261d');
      }
      if (k === 3) {
        dot(g, X + w / 2, H - h - 34, 34, '#4a261d');
      }
    }
    g.globalAlpha = 1;
  },
  // The observatory: a dome with a slit, stars, the comet, and brass wheels.
  (g, W, H, r) => {
    for (let i = 0; i < 120; i++) {
      const x = r() * W,
        y = r() * H * 0.8,
        s = r();
      dot(g, x, y, 1 + s * 2.4, `rgba(255,250,225,${0.25 + s * 0.6})`);
    }
    g.save();
    g.translate(W * 0.24, H * 0.2);
    g.rotate(-0.42);
    const q = g.createLinearGradient(0, 0, 360, 0);
    q.addColorStop(0, 'rgba(190,240,255,.75)');
    q.addColorStop(1, 'rgba(190,240,255,0)');
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(0, -15);
    g.quadraticCurveTo(190, -34, 370, -54);
    g.lineTo(370, 40);
    g.quadraticCurveTo(190, 24, 0, 15);
    g.fill();
    g.restore();
    glow(g, W * 0.24, H * 0.2, 62, '#e8fbff');
    dot(g, W * 0.24, H * 0.2, 16, '#fff');
    g.strokeStyle = 'rgba(140,125,210,.3)';
    g.lineWidth = 15;
    for (const k of [0.42, 0.62, 0.84, 1.08]) {
      g.beginPath();
      g.ellipse(W / 2, H * 1.02, W * 0.56 * k, H * 1.02 * k, 0, PI, TAU);
      g.stroke();
    }
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      g.beginPath();
      g.moveTo(W / 2, 0);
      g.quadraticCurveTo(W / 2 + a * W * 0.5, H * 0.3, W / 2 + a * W * 0.62, H);
      g.stroke();
    }
    const D = [
      [0.13, 0.4],
      [0.2, 0.32],
      [0.29, 0.44],
      [0.34, 0.36],
      [0.62, 0.16],
      [0.69, 0.28],
      [0.78, 0.2],
      [0.83, 0.34],
      [0.74, 0.42],
    ].map(([x, y]) => [x * W, y * H]);
    g.strokeStyle = 'rgba(255,240,190,.32)';
    g.lineWidth = 3;
    for (const [a, b] of [
      [0, 1],
      [1, 2],
      [2, 3],
      [4, 5],
      [5, 6],
      [6, 7],
      [5, 8],
    ])
      seg(g, ...D[a], ...D[b], 'rgba(255,240,190,.3)', 3);
    for (const [x, y] of D) star(g, x, y, 9, '#ffe9a8');
    g.globalAlpha = 0.34;
    for (const [x, y, R] of [
      [0.93, 0.86, 130],
      [0.05, 0.93, 100],
      [0.86, 1.02, 74],
    ])
      cog(g, x * W, y * H, R, '#7a6fd0');
    g.globalAlpha = 1;
  },
  // Outside, at last. Far behind the hills, somebody very big is asleep.
  (g, W, H, r, f) => {
    dot(g, W * 0.8, H * 0.2, 52, '#fff3cf');
    glow(g, W * 0.8, H * 0.2, 150, '#fff0c0', 0.7);
    for (let i = 0; i < 4; i++) {
      const x = W * (0.1 + i * 0.27),
        y = H * (0.1 + r() * 0.2);
      for (const [a, b, c] of [
        [-46, 6, 26],
        [0, 0, 38],
        [44, 8, 27],
      ])
        dot(g, x + a, y + b, c, 'rgba(255,255,255,.72)');
    }
    poly(
      g,
      [W * 0.1, H, W * 0.24, H * 0.54, W * 0.36, H * 0.3, W * 0.47, H * 0.2, W * 0.58, H * 0.31, W * 0.72, H * 0.6, W * 0.9, H],
      '#a9bfd6',
    );
    poly(
      g,
      [
        W * 0.36,
        H * 0.3,
        W * 0.47,
        H * 0.2,
        W * 0.58,
        H * 0.31,
        W * 0.54,
        H * 0.37,
        W * 0.5,
        H * 0.33,
        W * 0.45,
        H * 0.38,
        W * 0.41,
        H * 0.33,
      ],
      '#fff',
    );
    g.lineCap = 'round';
    g.strokeStyle = '#7d95b0';
    g.lineWidth = 8;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.arc(W * 0.47 + d * 56, H * 0.46, 24, 0.15 * PI, 0.85 * PI);
      g.stroke();
    }
    g.beginPath();
    g.arc(W * 0.47, H * 0.63, 22, 1.2 * PI, 1.8 * PI);
    g.stroke();
    dot(g, W * 0.47 + 72, H * 0.52, 8, '#cfe8fa');
    for (const [y, c, a] of [
      [0.66, '#93b3bf', 46],
      [0.78, '#7aa0a6', 60],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W; x += 24) g.lineTo(x, H * y + S(x / 140 + y * 20 + f) * a + S(x / 53) * 12);
      g.lineTo(W, H);
      g.fill();
    }
    for (let i = 0; i < 26; i++) {
      const x = r() * W,
        y = H * (0.78 + r() * 0.12),
        k = 0.6 + r() * 0.7;
      g.globalAlpha = 0.6;
      for (const d of [0, 1, 2])
        poly(g, [x - 24 * k + d * 4 * k, y - d * 20 * k, x, y - 50 * k - d * 20 * k, x + 24 * k - d * 4 * k, y - d * 20 * k], '#56828a');
      g.globalAlpha = 1;
    }
  },
];
export function star(g, x, y, r, fill, line, n = 5, inn = 0.46, rot = -PI / 2) {
  const P = [];
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * PI) / n,
      q = i % 2 ? r * inn : r;
    P.push(x + C(a) * q, y + S(a) * q);
  }
  poly(g, P, fill, line);
}
export function cog(g, x, y, r, fill, line, rot = 0, n = 10) {
  const P = [];
  for (let i = 0; i < n * 4; i++) {
    const a = rot + (i * TAU) / (n * 4),
      q = i % 4 < 2 ? r : r * 0.82;
    P.push(x + C(a) * q, y + S(a) * q);
  }
  poly(g, P, fill, line);
  g.save();
  g.globalCompositeOperation = line ? 'source-over' : 'destination-out';
  if (line) dot(g, x, y, r * 0.3, INK);
  g.restore();
}

// era: 0 is the same room when it was new, and 1 is what is left of it.
export function backdrop(L, k, theme, floor, era) {
  const th = THEMES[theme],
    c = mk(L.W * T * k, L.H * T * k),
    g = c.getContext('2d');
  g.scale(k, k);
  const W = L.W * T,
    H = L.H * T,
    q = g.createLinearGradient(0, 0, 0, H);
  q.addColorStop(0, th.sky[0]);
  q.addColorStop(1, th.sky[1]);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
  const r = dice(floor.length * 31 + L.id.charCodeAt(L.id.length - 1) * 7);
  BACK[theme](g, W, H, r, L.id.charCodeAt(L.id.length - 1) % 3);
  const t = TINT[floor] || 0;
  if (t) {
    g.save();
    g.globalCompositeOperation = 'color';
    g.globalAlpha = 0.3;
    g.fillStyle = `hsl(${(210 + t + 360) % 360} 60% 55%)`;
    g.fillRect(0, 0, W, H);
    g.restore();
  }
  if (era !== undefined) aged(g, W, H, era);
  g.fillStyle = 'rgba(255,255,255,.05)';
  g.fillRect(0, 0, W, H);
  return c;
}
// The lamps on the wall are the same ones, both times.
function aged(g, W, H, era) {
  g.save();
  g.globalCompositeOperation = 'color';
  g.globalAlpha = era ? 0.62 : 0.85;
  g.fillStyle = era ? '#4f6f86' : '#d08a45';
  g.fillRect(0, 0, W, H);
  g.globalCompositeOperation = era ? 'multiply' : 'soft-light';
  g.globalAlpha = era ? 0.45 : 0.75;
  g.fillStyle = era ? '#7f93a8' : '#ffd9a0';
  g.fillRect(0, 0, W, H);
  g.restore();
  const r = dice(9),
    y0 = T * 3.4;
  for (const u of [0.13, 0.38, 0.63, 0.88]) {
    const x = W * u;
    if (era) {
      g.save();
      g.translate(x, y0);
      g.rotate(u < 0.5 ? 0.5 : -0.35);
      lamp1(g, 0);
      g.restore();
    } else {
      glow(g, x, y0 + 6, 170, '#ffe08a', 0.55);
      lamp1(g, 1, x, y0);
    }
  }
  if (!era) {
    for (const [a, b] of [
      [0.13, 0.38],
      [0.38, 0.63],
      [0.63, 0.88],
    ]) {
      const x0 = W * a,
        x1 = W * b,
        dip = 46,
        at1 = (q) => [x0 + (x1 - x0) * q, y0 - 34 + dip * 4 * q * (1 - q)];
      const P = [];
      for (let i = 0; i <= 16; i++) P.push(...at1(i / 16));
      poly(g, P, null, INK, 3, true);
      for (let i = 1; i < 8; i++) {
        const [x, y] = at1(i / 8);
        poly(g, [x - 11, y, x + 11, y, x, y + 24], ['#ff8a5c', '#ffd21f', '#5cc4b0', '#ff9fc0'][i % 4], INK, 2.5);
      }
    }
    return;
  }
  for (let i = 0; i < 7; i++) {
    let x = r() * W,
      y = r() * H * 0.75;
    const P = [x, y];
    for (let k = 0; k < 5; k++) {
      x += (r() - 0.5) * 60;
      y += 14 + r() * 26;
      P.push(x, y);
    }
    g.globalAlpha = 0.55;
    poly(g, P, null, '#1f2a3f', 4, true);
    g.globalAlpha = 1;
  }
  for (let i = 0; i < 9; i++) {
    const x = (i + r()) * (W / 9),
      n = 3 + Math.floor(r() * 5);
    let y = 0;
    const P = [x, 0];
    for (let k = 0; k < n; k++) {
      y += 26;
      P.push(x + S(k * 1.4 + i) * 9, y);
    }
    poly(g, P, null, '#2f6b45', 5, true);
    for (let k = 0; k < n; k++) for (const d of [-1, 1]) oval(g, P[k * 2 + 2] + d * 9, P[k * 2 + 3], 9, 5, '#4f9a5c', null, 0, d * 0.5);
  }
}
const lamp1 = (g, on, x = 0, y = 0) => {
  seg(g, x, y - 34, x, y - 18, INK, 5);
  shape(g, new Path2D(`M${x - 17} ${y - 4}L${x - 11} ${y - 19}H${x + 11}L${x + 17} ${y - 4}Z`), on ? '#e8a23c' : '#5a5f6a', INK, 3.5);
  rr(g, x - 12, y - 4, 24, 28, 5, on ? '#fff3b8' : '#2f3a4c', INK, 3.5);
  if (!on) poly(g, [x - 8, y, x + 2, y + 9, x - 3, y + 14, x + 8, y + 22], null, '#7f93a8', 2.5, true);
};

/* ---------- walls ---------- */
const solid = (v) => v === ROCK;
// tile(c, r) says what is there. All tiles that touch are one big shape.
export function walls(L, tile, k, theme, kinds = {}, faint = false) {
  const th = THEMES[theme],
    c = mk(L.W * T * k, L.H * T * k),
    g = c.getContext('2d');
  g.scale(k, k);
  const r = dice(77),
    W = L.W,
    H = L.H,
    is = (x, y) => x < 0 || y < 0 || x >= W || y >= H || solid(tile(x, y));
  const P = new Path2D();
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (solid(tile(x, y))) {
        const u = is(x, y - 1),
          d = is(x, y + 1),
          l = is(x - 1, y),
          e = is(x + 1, y),
          R = 11,
          q = [!u && !l ? R : 0, !u && !e ? R : 0, !d && !e ? R : 0, !d && !l ? R : 0];
        P.roundRect(x * T - (l ? 0.6 : 0), y * T - (u ? 0.6 : 0), T + (l ? 0.6 : 0) + (e ? 0.6 : 0), T + (u ? 0.6 : 0) + (d ? 0.6 : 0), q);
      }
  g.save();
  g.shadowColor = 'rgba(20,10,40,.35)';
  g.shadowBlur = 12 * k;
  g.shadowOffsetY = 4 * k;
  g.fillStyle = th.body;
  g.fill(P);
  g.restore();
  g.save();
  g.clip(P);
  // Stones in the wall, and darker further in.
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (solid(tile(x, y))) {
        let m = 9;
        for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (!is(x + a, y + b)) m = Math.min(m, Math.hypot(a, b));
        if (m > 1.5) {
          g.globalAlpha = m > 2.4 ? 0.85 : 0.5;
          g.fillStyle = th.deep;
          g.fillRect(x * T - 1, y * T - 1, T + 2, T + 2);
          g.globalAlpha = 1;
        }
        const z = r();
        if (theme === 0 || theme === 3) {
          if (z < 0.42) {
            g.globalAlpha = 0.5;
            rr(g, x * T + 5 + z * 10, y * T + 12, 26 + z * 24, 15, 6, th.brick);
            g.globalAlpha = 1;
          }
        } else if (theme === 1) {
          g.globalAlpha = 0.3;
          g.fillStyle = INK;
          g.fillRect(x * T, y * T + 22, T, 2.5);
          if (z < 0.3) g.fillRect(x * T + 20 + z * 40, y * T, 2.5, 23);
          g.globalAlpha = 1;
        } else {
          if (z < 0.3) {
            g.globalAlpha = 0.4;
            dot(g, x * T + 24, y * T + 26, 5 + z * 12, null, th.brick, 4);
            g.globalAlpha = 1;
          }
        }
      }
  g.restore();
  // The edge, and whatever grows on top.
  g.strokeStyle = INK;
  g.lineWidth = 4;
  g.lineCap = 'round';
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (solid(tile(x, y))) {
        const X = x * T,
          Y = y * T,
          u = is(x, y - 1),
          d = is(x, y + 1),
          l = is(x - 1, y),
          e = is(x + 1, y);
        g.beginPath();
        const R = 11;
        if (!u) {
          g.moveTo(X + (l ? 0 : R), Y);
          g.lineTo(X + T - (e ? 0 : R), Y);
          if (!e) g.arcTo(X + T, Y, X + T, Y + R, R);
        }
        if (!e) {
          g.moveTo(X + T, Y + (u ? 0 : R));
          g.lineTo(X + T, Y + T - (d ? 0 : R));
          if (!d) g.arcTo(X + T, Y + T, X + T - R, Y + T, R);
        }
        if (!d) {
          g.moveTo(X + T - (e ? 0 : R), Y + T);
          g.lineTo(X + (l ? 0 : R), Y + T);
          if (!l) g.arcTo(X, Y + T, X, Y + T - R, R);
        }
        if (!l) {
          g.moveTo(X, Y + T - (d ? 0 : R));
          g.lineTo(X, Y + (u ? 0 : R));
          if (!u) g.arcTo(X, Y, X + R, Y, R);
        }
        g.stroke();
      }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (solid(tile(x, y)) && !is(x, y - 1)) {
        let e = x;
        while (solid(tile(e + 1, y)) && !is(e + 1, y - 1)) e++;
        const a = x * T - (is(x - 1, y) ? 0 : 3),
          b = (e + 1) * T + (is(e + 1, y) ? 0 : 3);
        g.beginPath();
        g.roundRect(a, y * T - 3, b - a, 13, 6);
        g.fillStyle = th.cap;
        g.fill();
        g.save();
        g.clip();
        g.fillStyle = th.cap2;
        g.fillRect(a, y * T + 5, b - a, 8);
        g.restore();
        if (theme === 3) {
          g.fillStyle = th.cap;
          g.beginPath();
          g.moveTo(a, y * T + 6);
          for (let q = a; q < b; q += 16) g.quadraticCurveTo(q + 8, y * T + 12 + ((q * 7) % 11), Math.min(b, q + 16), y * T + 6);
          g.lineTo(b, y * T);
          g.lineTo(a, y * T);
          g.fill();
        }
        g.strokeStyle = INK;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(a + 4, y * T - 3);
        g.lineTo(b - 4, y * T - 3);
        g.stroke();
        x = e;
      }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const v = tile(x, y),
        X = x * T,
        Y = y * T;
      if (v === LEDGE) {
        if (tile(x - 1, y) === LEDGE) continue;
        let e = x;
        while (tile(e + 1, y) === LEDGE) e++;
        const w = (e - x + 1) * T;
        rr(g, X, Y, w, 15, 6, th.ledge, INK, 3.5);
        g.globalAlpha = 0.5;
        for (let q = X + 34; q < X + w - 12; q += 48) seg(g, q, Y + 3, q, Y + 12, th.ledge2, 3);
        g.globalAlpha = 1;
        for (const q of [X + 14, X + w - 14]) poly(g, [q - 7, Y + 15, q + 7, Y + 15, q, Y + 27], th.ledge2, INK, 3);
      }
      if (v === PANEL) {
        rr(g, X + 1, Y + 1, T - 2, T - 2, 5, '#f4f2ff', '#7a78b0', 3);
        rr(g, X + 8, Y + 8, T - 16, T - 16, 4, '#dcdcf5');
      }
      if (v === SPIKE)
        spikes(
          g,
          X,
          Y,
          SPIKES[theme],
          theme,
          solid(tile(x, y - 1)) && !solid(tile(x, y + 1)) && tile(x, y + 1) !== SPIKE,
          tile(x, y - 1) === SPIKE,
        );
      if (v === SNOW) {
        const s = (a, b) => tile(a, b) === SNOW,
          q = [
            !s(x, y - 1) && !s(x - 1, y) ? 14 : 2,
            !s(x, y - 1) && !s(x + 1, y) ? 14 : 2,
            !s(x, y + 1) && !s(x + 1, y) ? 14 : 2,
            !s(x, y + 1) && !s(x - 1, y) ? 14 : 2,
          ];
        g.beginPath();
        g.roundRect(X, Y, T, T, q);
        g.fillStyle = theme === 1 ? '#c9d0e0' : '#fdfeff';
        g.fill();
        g.strokeStyle = theme === 1 ? '#9aa4be' : '#b5d3ea';
        g.lineWidth = 2.5;
        g.beginPath();
        if (!s(x, y - 1)) {
          g.moveTo(X + 8, Y + 1);
          g.lineTo(X + T - 8, Y + 1);
        }
        if (!s(x, y + 1)) {
          g.moveTo(X + 8, Y + T - 1);
          g.lineTo(X + T - 8, Y + T - 1);
        }
        if (!s(x - 1, y)) {
          g.moveTo(X + 1, Y + 8);
          g.lineTo(X + 1, Y + T - 8);
        }
        if (!s(x + 1, y)) {
          g.moveTo(X + T - 1, Y + 8);
          g.lineTo(X + T - 1, Y + T - 8);
        }
        g.stroke();
        g.globalAlpha = 0.5;
        const z = (x * 13 + y * 29) % 7;
        dot(g, X + 10 + z * 4, Y + 14 + ((z * 5) % 20), 3, '#c3dcf0');
        g.globalAlpha = 1;
      }
      if (v === BRICK) block(g, X, Y, kinds[y * W + x]);
    }
  if (faint) {
    const o = mk(c.width, c.height),
      q = o.getContext('2d');
    q.globalAlpha = 0.3;
    q.drawImage(c, 0, 0);
    return o;
  }
  return c;
}
export const KINDS = { L: '#ff9330', O: '#ffd21f', T: '#a06be0', I: '#35bfd6', J: '#4a7fe0', S: '#5cc455', Z: '#f0544e' };
export function block(g, X, Y, k, a = 1) {
  const c = KINDS[k] || '#ff9330';
  g.save();
  g.globalAlpha *= a;
  rr(g, X + 1, Y + 1, T - 2, T - 2, 7, c, INK, 3);
  g.globalAlpha *= 0.35;
  rr(g, X + 8, Y + 7, T - 16, 9, 4, '#fff');
  g.restore();
}
function spikes(g, X, Y, c, theme, down, inside) {
  if (inside) {
    g.fillStyle = c;
    g.globalAlpha = 0.55;
    g.fillRect(X, Y - 1, T, T + 2);
    g.globalAlpha = 1;
    return;
  }
  g.save();
  if (down) {
    g.translate(X, Y + T);
    g.scale(1, -1);
  } else g.translate(X, Y);
  for (const [a, h] of [
    [0, 30],
    [16, 38],
    [32, 28],
  ]) {
    poly(g, [a, T + 1, a + 8, T - h, a + 16, T + 1], c, INK, 2.5);
    seg(g, a + 7, T - h + 12, a + 6, T - 6, 'rgba(255,255,255,.6)', 2.5);
  }
  g.restore();
}
// Jam, or dark water. It moves, so it is drawn every time.
export function goo(g, L, tile, t, c = ['#7a3fa8', '#a566d8']) {
  for (let y = 0; y < L.H; y++)
    for (let x = 0; x < L.W; x++)
      if (tile(x, y) === GOO) {
        const X = x * T,
          Y = y * T,
          top = tile(x, y - 1) !== GOO;
        if (!top) {
          g.fillStyle = c[0];
          g.fillRect(X, Y - 1, T + 0.5, T + 2);
          continue;
        }
        g.fillStyle = c[0];
        g.beginPath();
        g.moveTo(X, Y + T + 1);
        for (let q = 0; q <= T; q += 8) g.lineTo(X + q, Y + 15 + S((X + q) / 26 + t * 2.4) * 4);
        g.lineTo(X + T, Y + T + 1);
        g.fill();
        g.strokeStyle = c[1];
        g.lineWidth = 5;
        g.beginPath();
        for (let q = 0; q <= T; q += 8) {
          const yy = Y + 15 + S((X + q) / 26 + t * 2.4) * 4;
          q ? g.lineTo(X + q, yy) : g.moveTo(X + q, yy);
        }
        g.stroke();
      }
}
// Eyes make anybody somebody. mood: ok, sleep, cross, sad, wow, happy, dizzy.
export function eyes(g, x, y, r, gap, mood = 'ok', lx = 0, ly = 0, t = 0) {
  for (const d of [-1, 1]) {
    const X = x + d * gap;
    if (mood === 'sleep' || mood === 'happy') {
      g.strokeStyle = INK;
      g.lineWidth = Math.max(3, r * 0.32);
      g.lineCap = 'round';
      g.beginPath();
      if (mood === 'sleep') g.arc(X, y - r * 0.2, r * 0.8, 0.15 * PI, 0.85 * PI);
      else g.arc(X, y + r * 0.5, r * 0.8, 1.15 * PI, 1.85 * PI);
      g.stroke();
      continue;
    }
    if (mood === 'dizzy') {
      g.strokeStyle = INK;
      g.lineWidth = Math.max(2.5, r * 0.22);
      g.beginPath();
      for (let a = 0; a < 11; a += 0.4) {
        const q = (a / 11) * r;
        g.lineTo(X + C(a + t * 6) * q, y + S(a + t * 6) * q);
      }
      g.stroke();
      continue;
    }
    const wink = (t * 0.27 + 0.1) % 1 < 0.03;
    if (wink) {
      seg(g, X - r * 0.8, y, X + r * 0.8, y, INK, Math.max(3, r * 0.3));
      continue;
    }
    dot(g, X, y, r, '#fff', INK, Math.max(2.5, r * 0.2));
    const m = Math.hypot(lx, ly) || 1,
      q = r * 0.36;
    dot(g, X + (lx / m) * q, y + (ly / m) * q, r * (mood === 'wow' ? 0.34 : 0.5), INK);
    dot(g, X + (lx / m) * q - r * 0.16, y + (ly / m) * q - r * 0.2, r * 0.16, '#fff');
    if (mood === 'cross' || mood === 'sad') {
      const k = mood === 'cross' ? -1 : 1;
      seg(
        g,
        X - r * 1.1,
        y - r * (1.35 - 0.42 * k * d * -1),
        X + r * 1.1,
        y - r * (1.35 + 0.42 * k * d * -1),
        INK,
        Math.max(3.5, r * 0.34),
      );
    }
  }
}
export const smile = (g, x, y, w, k = 1, lw = 4) => {
  g.strokeStyle = INK;
  g.lineWidth = lw;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x - w, y);
  g.quadraticCurveTo(x, y + w * 0.9 * k, x + w, y);
  g.stroke();
};
