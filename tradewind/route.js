// Finds the way across the sea. The world is cut into half degrees; a cell is water or it is not.
import { RINGS } from './land.js';
import { wrap, pace } from './wind.js';
export const N = 74, // the top and the bottom of the map
  B = -62,
  C = 720,
  R = (N - B) * 2;
export const cell = (x, y) => [Math.floor((wrap(x) + 180) * 2) % C, Math.max(0, Math.min(R - 1, Math.floor((N - y) * 2)))];
export const spot = (c, r) => [((((c % C) + C) % C) + 0.5) / 2 - 180, N - (r + 0.5) / 2];
const sea = new Uint8Array(C * R).fill(1);
// Fill in the land, one row after the other.
for (let r = 0; r < R; r++) {
  const y = N - (r + 0.5) / 2,
    X = [];
  for (const P of RINGS)
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [ax, ay] = P[j],
        [bx, by] = P[i];
      if (ay > y !== by > y) X.push(ax + ((y - ay) / (by - ay)) * (bx - ax));
    }
  X.sort((a, b) => a - b);
  for (let i = 0; i + 1 < X.length; i += 2)
    for (let c = Math.max(0, Math.ceil((X[i] + 180) * 2 - 0.5)); c <= Math.min(C - 1, Math.floor((X[i + 1] + 180) * 2 - 0.5)); c++)
      sea[r * C + c] = 0;
}
// Narrow places that half a degree cannot see. The first list is water after all. The second one is not: these are the canals, and they cost money.
const draw = (P, v) => {
  for (let i = 1; i < P.length; i++) {
    const n = Math.ceil(Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) * 5) || 1;
    let was = null;
    for (let k = 0; k <= n; k++) {
      const [c, r] = cell(P[i - 1][0] + ((P[i][0] - P[i - 1][0]) * k) / n, P[i - 1][1] + ((P[i][1] - P[i - 1][1]) * k) / n);
      sea[r * C + c] = v;
      // around a corner, so that a ship can follow
      if (was && was[0] !== c && was[1] !== r) sea[was[1] * C + c] = v;
      was = [c, r];
    }
  }
};
for (const P of [
  [
    [-7.5, 35.9],
    [-5.6, 35.95],
    [-3.5, 36],
  ], // Gibraltar
  [
    [24.8, 39.4],
    [26.3, 40.1],
    [27.2, 40.6],
    [28.6, 40.8],
    [29.2, 41.2],
    [29.6, 41.6],
  ], // Dardanelles and Bosporus
  [
    [41.8, 14.4],
    [43.3, 12.7],
    [44.8, 12],
  ], // Bab el-Mandeb
  [
    [95.2, 6.2],
    [98.6, 4.6],
    [100.8, 2.9],
    [102.4, 1.8],
    [103.6, 1.15],
    [104.6, 1.2],
    [105.6, 1.6],
  ], // Malacca
  [
    [104.6, -6.6],
    [105.8, -5.9],
    [106.3, -5.2],
  ], // Sunda
  [
    [8, 57.8],
    [10.8, 57.9],
    [11.4, 56.8],
    [12.7, 56],
    [12.7, 55.3],
    [13.6, 54.9],
    [15.5, 55],
  ], // around Denmark
  [
    [-0.5, 50.2],
    [1.4, 50.9],
    [2.6, 51.7],
  ], // the Channel
  [
    [1.4, 51.6],
    [0.4, 51.5],
  ],
  [
    [14, 45],
    [12.6, 45.2],
  ],
  [
    [56, 26.4],
    [57.2, 25.5],
  ],
  [
    [108, -3.5],
    [109, -5.5],
    [112, -6],
    [117, -7.4],
  ],
  [
    [115.8, -9.5],
    [115.8, -7.6],
  ],
  [
    [119, -8],
    [124, -7.6],
    [129, -5.2],
  ],
  [
    [-59.8, 46],
    [-62.5, 44.2],
  ],
  [
    [-66, -55.8],
    [-69.5, -56.2],
    [-73, -55],
  ], // Cape Horn
])
  draw(P, 1);
for (const P of [
  [
    [32, 31],
    [32.5, 30],
    [32.6, 29.6],
  ],
  [
    [-80.5, 9.3],
    [-79, 9.2],
    [-77.8, 8.6],
  ],
])
  draw(P, 0);
export const CANALS = {
  suez: {
    name: 'Suez Canal',
    way: [
      [32.4, 31.8],
      [32.5, 30.4],
      [32.6, 29.4],
      [33.4, 28.2],
    ],
    toll: 9,
  },
  panama: {
    name: 'Panama Canal',
    way: [
      [-79.9, 9.9],
      [-79.7, 9.1],
      [-79.4, 8.3],
    ],
    toll: 9,
  },
};
export const isSea = (x, y) => {
  if (y >= N || y <= B) return false;
  const [c, r] = cell(x, y);
  return sea[r * C + c] === 1;
};
const near = (x, y) => {
  const [c, r] = cell(x, y);
  for (let d = 0; d < 9; d++)
    for (let j = -d; j <= d; j++)
      for (let i = -d; i <= d; i++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== d || r + j < 0 || r + j >= R) continue;
        const k = (r + j) * C + ((((c + i) % C) + C) % C);
        if (sea[k]) return k;
      }
  return -1;
};
export const RAD = Math.PI / 180;
export const miles = (ax, ay, bx, by) => {
  const s = Math.sin(((by - ay) * RAD) / 2) ** 2 + Math.cos(ay * RAD) * Math.cos(by * RAD) * Math.sin((wrap(bx - ax) * RAD) / 2) ** 2;
  return 6880 * Math.asin(Math.min(1, Math.sqrt(s)));
};
const STEPS = [];
for (let j = -2; j <= 2; j++)
  for (let i = -2; i <= 2; i++) if ((i || j) && (Math.max(Math.abs(i), Math.abs(j)) === 1 || Math.abs(i * j) === 2)) STEPS.push([i, j]);
const G = new Float64Array(C * R),
  F = new Int32Array(C * R),
  seen = new Int32Array(C * R);
let turn = 0;
// From one place to another over water. cost: null for the shortest way, or a function (x, y, dx, dy, miles) for any other wish.
function search(a, b, canals, cost) {
  const s = near(...a),
    e = near(...b);
  if (s < 0 || e < 0) return null;
  turn += 2;
  const [ex, ey] = spot(e % C, (e / C) | 0),
    ks = [],
    vs = []; // a heap
  const push = (k, v) => {
    let i = ks.length;
    ks.push(k);
    vs.push(v);
    while (i) {
      const p = (i - 1) >> 1;
      if (ks[p] <= k) break;
      ks[i] = ks[p];
      vs[i] = vs[p];
      i = p;
    }
    ks[i] = k;
    vs[i] = v;
  };
  const pop = () => {
    const top = vs[0],
      k = ks.pop(),
      v = vs.pop();
    if (ks.length) {
      let i = 0;
      for (;;) {
        let c = i * 2 + 1;
        if (c >= ks.length) break;
        if (c + 1 < ks.length && ks[c + 1] < ks[c]) c++;
        if (ks[c] >= k) break;
        ks[i] = ks[c];
        vs[i] = vs[c];
        i = c;
      }
      ks[i] = k;
      vs[i] = v;
    }
    return top;
  };
  const guess = (x, y) => miles(x, y, ex, ey) * (cost ? cost.least : 1);
  G[s] = 0;
  F[s] = -1;
  seen[s] = turn;
  push(guess(...spot(s % C, (s / C) | 0)), s);
  while (ks.length) {
    const q = pop();
    if (seen[q] === turn + 1) continue;
    seen[q] = turn + 1;
    if (q === e) break;
    const c = q % C,
      r = (q / C) | 0,
      [x, y] = spot(c, r),
      cs = Math.cos(y * RAD);
    for (const [i, j] of STEPS) {
      const nr = r + j;
      if (nr < 0 || nr >= R) continue;
      const k = nr * C + ((c + i + C) % C);
      if (!sea[k] || seen[k] === turn + 1) continue;
      // no cutting corners over land
      if (i && j && (!sea[r * C + ((c + Math.sign(i) + C) % C)] || !sea[(r + Math.sign(j)) * C + c])) continue;
      const dx = i * 30 * cs,
        dy = -j * 30,
        d = Math.hypot(dx, dy),
        g = G[q] + (cost ? cost(x, y, dx, dy, d) : d);
      if (seen[k] !== turn || g < G[k]) {
        seen[k] = turn;
        G[k] = g;
        F[k] = q;
        push(g + guess(...spot(k % C, nr)), k);
      }
    }
  }
  if (seen[e] < turn) return null;
  const P = [];
  for (let q = e; q !== -1; q = F[q]) P.push(spot(q % C, (q / C) | 0));
  P.reverse();
  return P;
}
const clear = (a, b) => {
  const dx = wrap(b[0] - a[0]),
    dy = b[1] - a[1],
    n = Math.ceil(Math.hypot(dx, dy) * 4);
  for (let i = 1; i < n; i++) if (!isSea(a[0] + (dx * i) / n, a[1] + (dy * i) / n)) return false;
  return true;
};
// Pull the string tight.
function tight(P, far = 60) {
  const out = [P[0]];
  let i = 0;
  while (i < P.length - 1) {
    let j = Math.min(P.length - 1, i + far);
    while (j > i + 1 && !clear(P[i], P[j])) j--;
    out.push(P[j]);
    i = j;
  }
  return out;
}
// stops: places she has to pass, the first and the last one are harbors. canal: 'suez', 'panama' or null. wise: { day, best } if a navigator chooses the way by the wind.
export function route(stops, canal = null, wise = null) {
  const open = canal ? CANALS[canal].way : null,
    was = [];
  if (open)
    for (let i = 1; i < open.length; i++)
      for (let k = 0; k <= 12; k++) {
        const [c, r] = cell(
          open[i - 1][0] + ((open[i][0] - open[i - 1][0]) * k) / 12,
          open[i - 1][1] + ((open[i][1] - open[i - 1][1]) * k) / 12,
        );
        // wide enough to get through on the grid
        for (const [a, b] of [
          [0, 0],
          [1, 0],
        ]) {
          const q = (r + b) * C + ((c + a) % C);
          if (!sea[q]) {
            was.push(q);
            sea[q] = 1;
          }
        }
      }
  let cost = null;
  if (wise) {
    cost = (x, y, dx, dy, d) => d / pace(x, y, dx, dy, wise.day, wise.best);
    cost.least = 1 / (wise.best * 1.15 + 2);
  }
  const all = [];
  let ok = true;
  for (let i = 1; i < stops.length && ok; i++) {
    const P = search(stops[i - 1], stops[i], canal, cost);
    if (!P) ok = false;
    else {
      P[0] = stops[i - 1];
      P[P.length - 1] = stops[i];
      const T = tight(P, wise ? 9 : 60);
      all.push(...(all.length ? T.slice(1) : T));
    }
  }
  for (const q of was) sea[q] = 0;
  return ok ? all : null;
}
// The way in short steps with the miles, for sailing along it. Longitudes run on over the edge of the map, so that a line stays a line.
export function track(P) {
  const out = [{ x: P[0][0], y: P[0][1], d: 0 }];
  for (let i = 1; i < P.length; i++) {
    const a = out.at(-1),
      ax = a.x,
      ay = a.y,
      dx = wrap(P[i][0] - ax),
      dy = P[i][1] - ay,
      n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 1.5));
    for (let k = 1; k <= n; k++) {
      const q = out.at(-1),
        x = ax + (dx * k) / n,
        y = ay + (dy * k) / n;
      out.push({ x, y, d: q.d + miles(q.x, q.y, x, y) });
    }
  }
  return out;
}
export function along(T, d) {
  if (d <= 0) return { ...T[0], i: 0, dx: 1, dy: 0 };
  let a = 0,
    b = T.length - 1;
  if (d >= T[b].d) return { ...T[b], i: b, dx: T[b].x - T[b - 1].x, dy: T[b].y - T[b - 1].y };
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (T[m].d <= d) a = m;
    else b = m;
  }
  const k = (d - T[a].d) / (T[b].d - T[a].d || 1);
  return { x: T[a].x + (T[b].x - T[a].x) * k, y: T[a].y + (T[b].y - T[a].y) * k, i: a, dx: T[b].x - T[a].x, dy: T[b].y - T[a].y };
}
// How many days it takes, if the wind does what it usually does.
export function days(T, day, best) {
  let t = 0;
  for (let i = 1; i < T.length; i++) {
    const a = T[i - 1],
      b = T[i],
      y = (a.y + b.y) / 2;
    t += (b.d - a.d) / (pace((a.x + b.x) / 2, y, (b.x - a.x) * Math.cos(y * RAD), b.y - a.y, day + t, best) * 24);
  }
  return t;
}
