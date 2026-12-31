// The map: her body from the front, lying on its side, with the head on the right. 2000 long and 740 wide. No screen in here.
export const W = 2000,
  H = 740,
  MID = 370;

/* ---------- the outline ---------- */
// How far it is from the middle to the skin, from the fin to the neck. The head is a circle.
const HW = [
  [230, 52],
  [300, 74],
  [470, 134],
  [620, 176],
  [800, 214],
  [960, 226],
  [1100, 212],
  [1205, 207],
  [1330, 226],
  [1450, 240],
  [1515, 222],
  [1575, 122],
  [1630, 76],
  [1690, 76],
];
export const HEAD = { x: 1800, y: MID, r: 168 };
// a smooth line through all of them
const between = (P, x) => {
  if (x <= P[0][0]) return P[0][1];
  for (let i = 1; i < P.length; i++)
    if (x <= P[i][0]) {
      const [x0, y0] = P[i - 1],
        [x1, y1] = P[i],
        lean = (j) => (j <= 0 || j >= P.length - 1 ? 0 : (P[j + 1][1] - P[j - 1][1]) / (P[j + 1][0] - P[j - 1][0])),
        w = x1 - x0,
        t = (x - x0) / w,
        u = t * t,
        v = u * t;
      return (2 * v - 3 * u + 1) * y0 + (v - 2 * u + t) * w * lean(i - 1) + (3 * u - 2 * v) * y1 + (v - u) * w * lean(i);
    }
  return P.at(-1)[1];
};
const FINW = [
    [46, 296],
    [90, 268],
    [140, 214],
    [190, 120],
    [235, 54],
  ],
  notch = (x) => (x < 118 ? (118 - x) * 1.6 : 0);
export const half = (x) => (x < 235 ? between(FINW, x) : between(HW, x));
export { notch };
// The arms lie along her sides. They only have the shoulder in common with the rest.
export const ARM = [
  [1498, 0],
  [1440, -250],
  [1330, -308],
  [1220, -316],
  [1090, -308],
].map(([x, d], i) => (i ? [x, MID + d] : [x, MID - 196]));
export const inArm = (x, y) => Math.abs(y - MID) > 262 && x > 1040 && x < 1500;
// The nearest place that is still inside of her.
export function keepIn(x, y, m = 14) {
  if (inArm(x, y)) {
    const s = y < MID ? -1 : 1;
    return [Math.max(1086, Math.min(1420, x)), Math.max(-20, Math.min(20, y - (MID + s * 312))) + MID + s * 312];
  }
  x = Math.max(58, Math.min(1950, x));
  if (x > 1640) {
    const dx = x - HEAD.x,
      dy = y - HEAD.y,
      d = Math.hypot(dx, dy),
      r = HEAD.r - m;
    if (x > 1690) return d > r ? [HEAD.x + (dx / d) * r, HEAD.y + (dy / d) * r] : [x, y];
  }
  const s = y < MID ? -1 : 1,
    hi = half(x) - m,
    lo = Math.min(hi, notch(x) ? notch(x) + m : 0);
  return [x, MID + s * Math.max(lo, Math.min(hi, Math.abs(y - MID)))];
}

/* ---------- what is where ---------- */
// bed: where the blood comes out of the roads. work: how much of it can be done in a second.
export const ORGANS = {
  brain: { name: 'Brain', x: 1800, y: 370, r: 108, bed: [1700, 370] },
  heart: { name: 'Heart', x: 1395, y: 370, r: 56 },
  lungs: { name: 'Lungs', x: 1450, y: 205, r: 66, twin: [1450, 535] },
  liver: { name: 'Liver', x: 1205, y: 240, r: 60 },
  stomach: { name: 'Stomach', x: 1192, y: 502, r: 54 },
  gut: { name: 'Gut', x: 960, y: 502, r: 80, bed: [960, 446], work: 2.2 },
  marrow: { name: 'Bone marrow', x: 800, y: 222, r: 56, bed: [800, 262], work: 2.2 },
  node: { name: 'Lymph node', x: 748, y: 506, r: 40, bed: [748, 474], work: 2 },
  spine: { name: 'Spinal cord', x: 612, y: 292, r: 31, bed: [612, 316], work: 1.6 },
  tail: { name: 'Tail muscle', x: 455, y: 370, r: 96, bed: [470, 370], work: 5 },
  fin: { name: 'Fin', x: 130, y: 370, r: 80, bed: [170, 370], work: 1 },
  // These only show on some days. Whoever is not needed then makes room for them.
  skin: { name: 'Skin', x: 1000, y: 205, r: 46 },
  pancreas: { name: 'Pancreas', x: 1000, y: 205, r: 46 },
  kidney: { name: 'Kidneys', x: 1262, y: 470, r: 52 },
  glands: { name: 'Glands', x: 800, y: 222, r: 52 },
  bladder: { name: 'Bladder', x: 748, y: 540, r: 46 },
  arms: { name: 'Arms', x: 1180, y: 58, r: 34, bed: [1150, 58], twin: [1180, 682], work: 1 },
};
export const NERVE = 296; // how high the big nerve runs
export const FAR = 612; // where the part of it begins that goes to the tail and the fin

/* ---------- the roads ---------- */
// Blood only goes one way: from the heart out to a place, back to the heart, through the lungs, and out again.
const smooth = (P) => {
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const [a, b, c, d] = [P[i - 1] || P[i], P[i], P[i + 1], P[i + 2] || P[i + 1]],
      n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / 14));
    for (let j = 0; j < n; j++) {
      const t = j / n,
        q = (k) =>
          0.5 *
          (2 * b[k] +
            (c[k] - a[k]) * t +
            (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t +
            (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t);
      out.push([q(0), q(1)]);
    }
  }
  out.push(P.at(-1));
  return out;
};
const road = (kind, P) => {
  const pts = smooth(P),
    at = [0];
  for (let i = 1; i < pts.length; i++) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  return { kind, pts, at, len: at.at(-1) };
};
export function along(r, s) {
  const { pts, at } = r;
  if (s <= 0) return pts[0];
  if (s >= r.len) return pts.at(-1);
  let a = 0,
    b = at.length - 1;
  while (b - a > 1) {
    const m = (a + b) >> 1;
    if (at[m] <= s) a = m;
    else b = m;
  }
  const k = (s - at[a]) / (at[b] - at[a] || 1);
  return [pts[a][0] + (pts[b][0] - pts[a][0]) * k, pts[a][1] + (pts[b][1] - pts[a][1]) * k];
}
const A = 351,
  V = 389,
  HL = [1372, 356],
  HR = [1376, 386];
// a branch off the big road in the middle, to somewhere above or below it
const out = (x, y) => road('out', [HL, [1320, A], [x + 90, A], [x + 34, A + (y < A ? -6 : 14)], [x + 8, (A + y) / 2], [x, y]]),
  back = (x, y) => road('back', [[x, y], [x + 14, (V + y) / 2], [x + 46, V + (y < V ? -12 : 6)], [x + 100, V], [1320, V], HR]);
export const ROADS = {
  out: {
    brain: road('out', [HL, [1440, 340], [1540, 352], [1620, 356], [1700, 370]]),
    gut: out(960, 446),
    marrow: out(800, 262),
    node: out(748, 474),
    spine: out(612, 316),
    tail: road('out', [HL, [1320, A], [900, A], [560, A], [500, 356], [470, 370]]),
    fin: road('out', [HL, [1320, A], [900, A], [480, A], [280, 354], [170, 370]]),
    arms: road('out', [HL, [1500, 336], [1512, 220], [1450, 118], [1330, 62], [1150, 58]]),
    arms2: road('out', [HL, [1500, 356], [1512, 520], [1450, 622], [1330, 678], [1150, 682]]),
  },
  back: {
    brain: road('back', [[1700, 370], [1620, 388], [1540, 390], [1440, 396], HR]),
    // Everything from the gut goes to the liver first.
    gut: road('door', [[960, 446], [1040, 424], [1092, 360], [1120, 280], [1205, 246], [1262, 290], [1300, 372], HR]),
    marrow: back(800, 262),
    node: back(748, 474),
    spine: back(612, 316),
    tail: road('back', [[470, 370], [520, 386], [620, V], [900, V], [1320, V], HR]),
    fin: road('back', [[170, 370], [280, 386], [480, V], [900, V], [1320, V], HR]),
    arms: road('back', [[1150, 58], [1200, 84], [1330, 92], [1430, 146], [1484, 230], [1470, 344], HR]),
    arms2: road('back', [[1150, 682], [1200, 656], [1330, 648], [1430, 594], [1484, 510], [1470, 400], HR]),
  },
  lungs: [
    road('lung', [HR, [1398, 300], [1420, 236], [1462, 206], [1492, 250], [1440, 330], HL]),
    road('lung', [HR, [1398, 440], [1420, 504], [1462, 534], [1492, 490], [1440, 410], HL]),
  ],
  // The other water in her body. It only goes to the lymph node, and nobody pumps it.
  lymph: {
    fin: road('lymph', [
      [170, 370],
      [300, 418],
      [480, 438],
      [640, 452],
      [748, 500],
    ]),
    tail: road('lymph', [
      [470, 370],
      [500, 424],
      [640, 452],
      [748, 500],
    ]),
  },
};
export const BEDS = Object.fromEntries(Object.entries(ROADS.out).map(([k, r]) => [k, r.pts.at(-1)]));
// Which part of her is this? For talking about it, and for what happens there.
export const partOf = (x, y) =>
  x < 250 ? 'fin' : x < 625 ? 'tail' : inArm(x, y) ? 'arms' : x < 1290 ? 'belly' : x < 1600 ? 'chest' : 'head';
