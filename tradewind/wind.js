// The wind and the currents of the real sea, made simple: the belts, how they move with the seasons, and the monsoon.
// Everything in knots. u: toward the east, v: toward the north. day: the day of the year, from 0.
const S = Math.sin,
  bump = (x, a, b, soft = 4) => Math.max(0, Math.min(1, (x - a) / soft, (b - x) / soft));
export const wrap = (x) => ((((x + 180) % 360) + 360) % 360) - 180;
// How far the belts have moved north with the sun, in degrees. Most in August, least in February.
export const shift = (day) => 5 + 5 * S(((day - 130) / 365) * 6.283);
// 1: the wet summer monsoon from the southwest. -1: the dry winter monsoon from the northeast.
export const monsoon = (day) => Math.max(-1, Math.min(1, 1.7 * S(((day - 105) / 365) * 6.283)));
const asia = (x, y) => bump(x, 42, 122, 8) * bump(y, -2, 26, 6);
export function wind(x, y, day) {
  x = wrap(x);
  const f = y - shift(day) * 0.8;
  let u = 0,
    v = 0;
  const add = (k, du, dv) => {
    u += du * k;
    v += dv * k;
  };
  add(bump(f, 3, 27, 7), -12, -8); // the trade winds of the north, from the northeast
  add(bump(f, -29, -3, 7), -12, 8); // and of the south, from the southeast
  add(bump(f, 32, 62, 7), 14, 4); // the westerlies
  add(bump(f, -66, -34, 7), 22, -3); // the roaring forties
  add(bump(f, 64, 90, 5), -9, -5);
  // along the west coasts the wind blows toward the equator
  add(bump(x, -24, -7, 5) * bump(y, 14, 44, 7), -1, -9);
  add(bump(x, -134, -115, 6) * bump(y, 20, 46, 7), 2, -9);
  add(bump(x, -88, -70, 5) * bump(y, -38, -8, 7), -2, 9);
  add(bump(x, 2, 18, 5) * bump(y, -34, -10, 7), -2, 9);
  // the Mediterranean is a sea of its own: light winds, mostly from the northwest
  const med = bump(x, -4, 37, 3) * bump(y, 30, 46, 2);
  if (med) {
    u = u * (1 - med) + 5 * med;
    v = v * (1 - med) - 5 * med;
  }
  const a = asia(x, y);
  if (a) {
    const m = monsoon(day);
    u = u * (1 - a) + a * (m > 0 ? 14 * m : 9 * m);
    v = v * (1 - a) + a * (m > 0 ? 9 * m : 8 * m);
  }
  // it is never quite the same
  u += 1.6 * S(x * 0.13 + y * 0.21 + day * 0.09);
  v += 1.6 * S(x * 0.17 - y * 0.11 + day * 0.07);
  return [u, v];
}
// Rivers in the sea. [name, how strong, how wide in degrees, the way it takes]
export const CURRENTS = [
  [
    'Gulf Stream',
    2.4,
    4,
    [
      [-81, 25],
      [-79, 30],
      [-73, 36],
      [-60, 40],
      [-42, 45],
      [-25, 50],
      [-12, 55],
    ],
  ],
  [
    'Kuroshio',
    2.2,
    4,
    [
      [123, 23],
      [130, 30],
      [140, 34],
      [155, 37],
      [175, 40],
    ],
  ],
  [
    'Agulhas Current',
    2.2,
    3.5,
    [
      [41, -14],
      [36, -25],
      [31, -31],
      [24, -36],
      [17, -39],
    ],
  ],
  [
    'Humboldt Current',
    1.3,
    5,
    [
      [-76, -42],
      [-74, -30],
      [-76, -18],
      [-82, -7],
      [-92, -2],
    ],
  ],
  [
    'Benguela Current',
    1.1,
    5,
    [
      [15, -36],
      [12, -26],
      [7, -15],
      [-4, -7],
    ],
  ],
  [
    'Brazil Current',
    1.2,
    4,
    [
      [-34, -9],
      [-37, -18],
      [-44, -27],
      [-52, -36],
    ],
  ],
  [
    'Canary Current',
    1,
    5,
    [
      [-12, 42],
      [-16, 32],
      [-21, 20],
      [-32, 14],
    ],
  ],
  [
    'California Current',
    1,
    5,
    [
      [-128, 46],
      [-124, 36],
      [-118, 27],
      [-122, 18],
    ],
  ],
];
export function current(x, y) {
  x = wrap(x);
  let u = 0,
    v = 0;
  for (const [, k, w, P] of CURRENTS) {
    let best = 1e9,
      dir = null;
    for (let i = 1; i < P.length; i++) {
      const [ax, ay] = P[i - 1],
        dx = P[i][0] - ax,
        dy = P[i][1] - ay,
        t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))),
        d = Math.hypot(x - ax - dx * t, y - ay - dy * t);
      if (d < best) {
        best = d;
        dir = [dx, dy];
      }
    }
    if (best > w) continue;
    const q = (k * (1 - best / w)) / Math.hypot(...dir);
    u += dir[0] * q;
    v += dir[1] * q;
  }
  // around the bottom of the world, everything drifts east
  u += 1.1 * bump(y, -62, -40, 6);
  // and along the equator, west
  u -= 0.8 * bump(y, -16, 2, 5);
  return [u, v];
}
// How well a sailing ship goes when the wind comes from this side. 0: straight from the front. PI: from behind.
export const polar = (a) => {
  a = Math.abs(a);
  if (a < 0.75) return 0.34 + a * 0.08; // she has to zigzag
  if (a < 1.4) return 0.4 + ((a - 0.75) / 0.65) * 0.44;
  if (a < 2.3) return 0.84 + ((a - 1.4) / 0.9) * 0.16;
  return 1 - ((a - 2.3) / 0.85) * 0.13;
};
// How fast she gets ahead, in knots. dx, dy: where she wants to go, in sea miles. best: what the ship does in a good wind.
export function pace(x, y, dx, dy, day, best) {
  const d = Math.hypot(dx, dy) || 1,
    [u, v] = wind(x, y, day),
    [cu, cv] = current(x, y),
    w = Math.hypot(u, v),
    a = Math.PI - Math.acos(Math.max(-1, Math.min(1, (u * dx + v * dy) / (w * d || 1))));
  return Math.max(0.9, best * Math.min(1.15, Math.pow(w / 13, 0.75)) * polar(a) + (cu * dx + cv * dy) / d);
}
export const BELTS = [
  ['The westerlies', -38, 47],
  ['Trade winds', -45, 17],
  ['The doldrums', -28, 4],
  ['Trade winds', -18, -15],
  ['The roaring forties', 65, -46],
  ['Trade winds', -150, 16],
  ['Trade winds', -120, -14],
  ['The westerlies', -165, 42],
  ['Monsoon', 63, 14],
  ['The roaring forties', -120, -48],
];
