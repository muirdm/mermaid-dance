// What the machine looks like. One square is 48 units. Whatever belongs to the old machine is steel. Whatever she put there herself is brass, with a light edge.
export const U = 48;
const K = '#1b2036',
  EDGE = '#fff3dc';
const pal = (mine) =>
  mine
    ? { a: '#e8ad4f', b: '#b9792a', c: '#fbe0a0', d: '#7c4a16', e: EDGE }
    : { a: '#8a95b0', b: '#5d6886', c: '#c3cbdd', d: '#3a4360', e: K };
const o = (d, f, e, w = 9) =>
    `<path d="${d}" fill="${e}" stroke="${e}" stroke-width="${w}" stroke-linejoin="round"/><path d="${d}" fill="${f}"/>`,
  ln = (d, c, w = 5) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
  dot = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const ring = (x, y, r, w, c, e) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${e}" stroke-width="${w + 9}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const SHELLC = ['#ff9a6b', '#f2c14e', '#7fd0c4', '#c79bf0', '#f58bb0'];
const spiral = (c) =>
  `<path d="M-15 4 C-20 -14 -8 -27 6 -25 C20 -23 24 -8 16 5Z" fill="${EDGE}" stroke="${EDGE}" stroke-width="6" stroke-linejoin="round"/><path d="M-15 4 C-20 -14 -8 -27 6 -25 C20 -23 24 -8 16 5Z" fill="${c}"/><path d="M10 0 C14 -12 6 -19 -2 -17 C-10 -15 -10 -5 -3 -5 C2 -5 3 -10 -1 -11" fill="none" stroke="#2a183866" stroke-width="3.4" stroke-linecap="round"/>`;
// The working shells. Drawn around the middle of a crab's back.
export const JOB = {
  digger: () =>
    `${spiral('#9aa4bd')}<path d="M12 -20 L30 -30 L27 -10Z" fill="${EDGE}" stroke="${EDGE}" stroke-width="6" stroke-linejoin="round"/><path d="M12 -20 L30 -30 L27 -10Z" fill="#5d6886"/>${ln('M17 -22 L25 -14', '#c3cbdd', 3)}`,
  glider: () =>
    `<path d="M-23 -8 C-23 -38 23 -38 23 -8 Q15 -15 8 -8 Q0 -15 -8 -8 Q-15 -15 -23 -8Z" fill="${EDGE}" stroke="${EDGE}" stroke-width="6" stroke-linejoin="round"/><path d="M-23 -8 C-23 -38 23 -38 23 -8 Q15 -15 8 -8 Q0 -15 -8 -8 Q-15 -15 -23 -8Z" fill="#6fd0e0"/><path d="M-8 -8 C-9 -20 -4 -28 0 -30 C4 -28 9 -20 8 -8 Q0 -15 -8 -8Z" fill="#e6fbff"/>${ln('M-20 -8 L-5 5 M20 -8 L5 5 M0 -11 V5', '#e6fbff', 2.4)}`,
  climber: () =>
    `${spiral('#7be04e')}${ln('M-19 -6 q-9 -3 -8 -11 M-11 -20 q-7 -5 -4 -12 M4 -26 q-1 -8 6 -11 M17 -16 q7 -3 6 -11', EDGE, 9)}${ln('M-19 -6 q-9 -3 -8 -11 M-11 -20 q-7 -5 -4 -12 M4 -26 q-1 -8 6 -11 M17 -16 q7 -3 6 -11', '#3a9a3f', 4.5)}`,
  drill: () =>
    `${spiral('#e8648f')}<path d="M14 -22 L36 -14 L14 -6Z" fill="${EDGE}" stroke="${EDGE}" stroke-width="6" stroke-linejoin="round"/><path d="M14 -22 L36 -14 L14 -6Z" fill="#5d6886"/>${ln('M19 -20 V-8 M25 -18 V-10', '#c3cbdd', 3)}`,
  // a little bridge with a railing, carried on the back
  bridge: () =>
    `${spiral('#c98a4e')}${['M-27 -25 Q0 -43 27 -25', 'M-24 -27 V-42 M24 -27 V-42 M0 -34 V-49 M-24 -41 Q0 -57 24 -41'].map((d, i) => ln(d, EDGE, i ? 8 : 15)).join('')}${ln('M-24 -27 V-42 M24 -27 V-42 M0 -34 V-49 M-24 -41 Q0 -57 24 -41', '#c98a4e', 3.4)}${ln('M-27 -25 Q0 -43 27 -25', '#f2b955', 9)}${ln('M-17 -34 L-15 -26 M-6 -38 L-5 -30 M6 -38 L5 -30 M17 -34 L15 -26', EDGE, 2)}`,
};
const LEGS = [
  ln('M-10 8 L-15 17 M-3 10 L-5 18 M5 10 L8 18 M12 8 L18 16', '#e2543f', 4.4),
  ln('M-10 8 L-11 18 M-3 10 L-9 17 M5 10 L4 18 M12 8 L14 18', '#e2543f', 4.4),
];
export const crab = (i = 0, job = null) =>
  `<g class="lg a">${LEGS[0]}</g><g class="lg b">${LEGS[1]}</g><g class="sh">${JOB[job] ? JOB[job]() : spiral(SHELLC[i % 5])}</g><path d="M-2 0 C4 -6 20 -6 22 4 C22 13 6 15 -2 11Z" fill="#ff7a5c"/><path d="M20 2 q9 -5 11 2 q-5 0 -6 5 q-5 2 -8 -2Z" fill="#ff7a5c"/><path d="M10 -3 V-10 M17 -3 V-11" stroke="#ff7a5c" stroke-width="3.4"/>${dot(10, -12, 5, '#fff')}${dot(17.5, -13, 5, '#fff')}${dot(11.5, -12, 2.5, K)}${dot(19, -13, 2.5, K)}`;
export const STUFFS = {
  core: () =>
    `${dot(0, 0, 25, '#7ff3e4')}<circle r="25" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><circle r="17" fill="#e8fffb"/><g class="roll">${ln('M-17 0 A17 17 0 0 1 17 0', '#31424f', 6)}${ln('M0 -17 V17', '#31424f', 6)}${dot(0, 0, 6, '#7ff3e4')}</g>`,
  rock: () =>
    `<g class="roll"><path d="M-20 -8 C-18 -22 -4 -25 8 -22 C20 -19 25 -6 21 7 C17 20 4 25 -8 21 C-20 18 -25 6 -20 -8Z" fill="${K}" stroke="${K}" stroke-width="5"/><path d="M-20 -8 C-18 -22 -4 -25 8 -22 C20 -19 25 -6 21 7 C17 20 4 25 -8 21 C-20 18 -25 6 -20 -8Z" fill="#a28d86"/>${ln('M-10 -10 q6 -7 13 -6 M4 6 l7 5 l-2 6', '#6f5c58', 3.6)}</g>`,
  crate: () =>
    `<rect x="-22" y="-22" width="44" height="44" rx="5" fill="${K}"/><rect x="-19" y="-19" width="38" height="38" rx="3" fill="#a9774a"/>${ln('M-15 -15 L15 15 M15 -15 L-15 15', '#7d5430', 5)}<path d="M-19 -19 h12 v5 h-7 v7 h-5Z M19 19 h-12 v-5 h7 v-7 h5Z M19 -19 v12 h-5 v-7 h-7 v-5Z M-19 19 v-12 h5 v7 h7 v5Z" fill="#c3cbdd"/>`,
  bubble: () =>
    `<circle r="22" fill="#dff6fb" fill-opacity=".28" stroke="#fff" stroke-width="3" stroke-opacity=".85"/>${ln('M-13 -6 Q-9 -14 -1 -15', '#fff', 3.6)}`,
};
const arrow = (d, c) => ln(d, c, 7);
export const DRAW = {
  girder: (t, p) =>
    `<g transform="${t === 0 ? 'translate(4.800 4.800)' : t === 1 ? 'translate(0 4.800) rotate(18.435)' : 'translate(0 52.800) rotate(-18.435)'}">${((L) => `<rect x="-4" y="-4.800" width="${L + 8}" height="9.600" rx="4" fill="${p.e}" stroke="${p.e}" stroke-width="8"/><rect x="-4" y="-4.800" width="${L + 8}" height="9.600" rx="3" fill="${p.a}"/><rect x="-2" y="-3.600" width="${L + 4}" height="3" rx="1.500" fill="${p.c}"/>${[0.08, 0.36, 0.64, 0.92].map((k) => dot(L * k, 1.4, 2.4, p.d)).join('')}`)(t === 0 ? 134.4 : 151.8)}</g>`,
  step: (t, p) => `<rect x="1" y="0" width="46" height="9.600" rx="3" fill="${p.a}" stroke="${p.e}" stroke-width="3"/>`,
  spring: (t, p) =>
    `${o('M8 38 H88 V47 H8Z', p.b, p.e)}<g class="squash">${ln('M22 38 L74 32 L22 26 L74 20', p.e, 11)}${ln('M22 38 L74 32 L22 26 L74 20', p.c, 5)}${o('M4 12 H92 V21 H4Z', p.a, p.e)}</g>`,
  fan: (t, p) =>
    `<g transform="rotate(${[0, 180, -90][t]} 48 48)">${o('M52 14 L90 6 V90 L52 82Z', p.b, p.e)}</g>${o('M48 10 A38 38 0 1 1 47.900 10Z', p.a, p.e)}${dot(48, 48, 30, p.d)}<g class="spin" data-c="48 48">${[0, 90, 180, 270].map((a) => `<path d="M48 48 C40 34 44 22 56 20 C62 30 58 42 48 48Z" fill="${p.c}" transform="rotate(${a} 48 48)"/>`).join('')}</g>${dot(48, 48, 7, p.a)}<g transform="rotate(${[0, 180, -90][t]} 48 48)" class="wind">${[0, 1, 2].map((i) => ln(`M${104 + i * 30} 30 q14 8 0 16 M${112 + i * 30} 52 q14 8 0 16`, '#ffffff', 4)).join('')}</g>`,
  lever: (t, p) =>
    `${o('M96 62 L124 95 H68Z', p.b, p.e)}<g class="arm" transform="translate(0 57.6) rotate(${t ? 22 : -22} 96 0)">${o('M4 -5 H188 V5 H4Z', p.a, p.e, 8)}${ln('M2 -3 V-17 M190 -3 V-17', p.e, 13)}${ln('M2 -3 V-17 M190 -3 V-17', p.a, 6)}</g>${dot(96, 62, 8, p.d)}`,
  belt: (t, p) =>
    `<rect x="1" y="1" width="142" height="27" rx="13.500" fill="${p.d}" stroke="${p.e}" stroke-width="6"/>${[18, 54, 90, 126].map((x) => dot(x, 14.5, 8, p.a) + dot(x, 14.5, 3, p.d)).join('')}<path class="run" d="M14 1 H130 A13.500 13.500 0 0 1 130 28 H14 A13.500 13.500 0 0 1 14 1Z" fill="none" stroke="${p.c}" stroke-width="5" stroke-dasharray="10 8"/>${arrow(t ? 'M84 36 H58 M66 30 L58 36 L66 42' : 'M60 36 H86 M78 30 L86 36 L78 42', p.c)}`,
  launcher: (t, p) =>
    `<g transform="${t ? 'translate(96 0) scale(-1 1)' : ''}">${o('M10 94 L16 64 H80 L86 94Z', p.b, p.e)}${o('M8 52 L22 88 H60 L92 26 L62 12 L46 44 Q28 50 8 52Z', p.a, p.e)}<path d="M62 12 L92 26 L86 38 L56 24Z" fill="${p.d}"/>${ln('M20 58 L30 80', p.c, 5)}${dot(48, 74, 8, p.d)}</g>`,
  spike: (t, p) =>
    `${o('M24 0 L30 13 L43 6 L37 20 L48 26 L35 30 L38 45 L26 36 L16 47 L14 33 L0 30 L12 22 L5 8 L19 13Z', p.a, p.e, 6)}${dot(24, 24, 9, p.d)}`,
  post: (t, p) =>
    `${o('M14 6 H34 V92 H14Z', p.a, p.e)}<path d="M14 18 L34 30 V42 L14 30Z M14 50 L34 62 V74 L14 62Z" fill="${p.d}"/>${o('M8 88 H40 V96 H8Z', p.b, p.e, 6)}`,
  vent: () =>
    `<rect width="48" height="48" fill="#3a4360"/><path d="M8 0 H40 V30 Q24 44 8 30Z" fill="#10182c"/>${ln('M14 2 V26 M24 2 V31 M34 2 V26', '#8a95b0', 4)}<path class="lit" d="M10 4 H38 V28 Q24 40 10 28Z" fill="#7ff3e4" opacity="0"/>`,
  switch: (t, p) =>
    `${o('M6 38 H90 V48 H6Z', p.b, p.e, 6)}<g class="pad"><rect x="12" y="29" width="72" height="13" rx="6" fill="#e8483f" stroke="${p.e}" stroke-width="4"/><rect x="18" y="31.500" width="60" height="3.600" rx="1.800" fill="#ff9b86"/></g>`,
  wheel: (t, p) =>
    `${ln('M72 72 L36 142 M72 72 L108 142', p.e, 15)}${ln('M72 72 L36 142 M72 72 L108 142', p.b, 8)}<g class="spin" data-c="72 72">${ring(72, 72, 62, 9, p.a, p.e)}${[0, 45, 90, 135].map((a) => `<path d="M72 14 V130" stroke="${p.b}" stroke-width="4" transform="rotate(${a} 72 72)"/>`).join('')}${Array.from({ length: 16 }, (_, i) => `<path d="M72 8 V18" stroke="${p.d}" stroke-width="4" transform="rotate(${i * 22.5} 72 72)"/>`).join('')}</g>${dot(72, 72, 9, p.d)}`,
  gate: (t, p) =>
    `<g class="door"><rect x="11" y="0" width="26" height="144" rx="4" fill="${p.a}" stroke="${p.e}" stroke-width="5"/>${[18, 54, 90, 126].map((y) => `<path d="M11 ${y - 6} L37 ${y + 6} V${y + 16} L11 ${y + 4}Z" fill="#e8b43c"/>`).join('')}</g><rect x="4" y="-10" width="40" height="16" rx="4" fill="${p.b}" stroke="${p.e}" stroke-width="4"/><circle class="lamp" cx="24" cy="-2" r="5" fill="#e8483f"/>`,
  socket: (t, p) =>
    `<circle class="mk-gl" cx="48" cy="60" r="62" fill="#7ff3e4" opacity="0"/>${o('M2 16 L12 94 H84 L94 16 L84 14 L76 82 H20 L12 14Z', p.a, p.e, 6)}${ln('M34 82 V70 M62 82 V70', '#e8b43c', 7)}<path d="M36 24 L48 38 L60 24 M48 8 V34" class="here" fill="none" stroke="#7ff3e4" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  hatch: (t) =>
    `<path d="M6 96 V46 C6 14 28 4 48 4 C70 4 90 14 90 46 V96Z" fill="#0d1324" stroke="#5b4a63" stroke-width="9"/><g fill="#5b4a63"><circle cx="8" cy="88" r="12"/><circle cx="88" cy="90" r="10"/><circle cx="14" cy="30" r="10"/><circle cx="80" cy="24" r="12"/></g><g class="eyes">${[
      [28, 46],
      [54, 58],
      [38, 74],
    ]
      .map(
        ([x, y]) =>
          dot(x, y, 5, '#fff') + dot(x + 11, y, 5, '#fff') + dot(x + (t ? -1 : 1.5), y, 2.4, K) + dot(x + 11 + (t ? -1 : 1.5), y, 2.4, K),
      )
      .join('')}</g>`,
  door: () =>
    `<path d="M4 96 V44 C4 14 26 2 48 2 C70 2 92 14 92 44 V96Z" fill="#fff6d8" stroke="#8a95b0" stroke-width="9"/><path d="M14 96 V46 C14 24 30 12 48 12 C66 12 82 24 82 46 V96Z" fill="#ffe28a"/><path d="M48 26 L68 50 H56 V76 H40 V50 H28Z" fill="#3a9a6a"/>`,
  digger: () => pickup('digger'),
  glider: () => pickup('glider'),
  bridge: () => pickup('bridge'),
  climber: () => pickup('climber'),
  drill: () => pickup('drill'),
  magnet: (t, p) =>
    `<circle class="mk-gl" cx="24" cy="24" r="60" fill="#ff8f86" opacity="0"/>${o('M4 42 V22 A20 20 0 0 1 44 22 V42 H32 V23 A8 8 0 0 0 16 23 V42Z', '#e8483f', p.e, 7)}<path d="M4 33 H16 V42 H4Z M32 33 H44 V42 H32Z" fill="#f4f7ff"/>`,
  flap: (t, p) =>
    `<g transform="${t ? 'translate(48 0) scale(-1 1)' : ''}">${o('M16 2 H28 V94 H16Z', p.b, p.e, 7)}<g class="swing">${o('M26 12 L44 20 V80 L26 88Z', p.a, p.e, 6)}${arrow('M29 50 H40 M34 43 L41 50 L34 57', p.d)}</g></g>`,
  turner: (t, p) =>
    `${o('M19 6 H29 V94 H19Z', p.b, p.e, 7)}<g class="arms">${o('M4 28 H44 V38 H4Z', p.a, p.e, 6)}${o('M4 62 H44 V72 H4Z', p.a, p.e, 6)}<circle cx="6" cy="33" r="5" fill="#e8483f"/><circle cx="42" cy="67" r="5" fill="#7be04e"/></g>${o('M10 88 H38 V96 H10Z', p.b, p.e, 6)}`,
  clock: (t, p) =>
    `<circle class="mk-gl" cx="48" cy="48" r="60" fill="#7ff3e4" opacity="0"/><circle cx="48" cy="48" r="41" fill="${p.a}" stroke="${p.e}" stroke-width="6"/><circle cx="48" cy="48" r="31" fill="#f4f1e4"/><path class="slice" fill="#7ff3e4"/>${[0, 90, 180, 270].map((a) => `<path d="M48 20 V26" stroke="${K}" stroke-width="4" stroke-linecap="round" transform="rotate(${a} 48 48)"/>`).join('')}<g class="hand1"><path d="M48 48 V25" stroke="${K}" stroke-width="6" stroke-linecap="round"/></g>${dot(48, 48, 6, K)}`,
  trap: (t, p) =>
    `<g class="mk-lid l"><rect x="0" y="0" width="47" height="15" rx="3" fill="${p.a}" stroke="${p.e}" stroke-width="4"/><path d="M8 0 L20 15 H30 L18 0Z" fill="#e8b43c"/></g><g class="mk-lid r"><rect x="49" y="0" width="47" height="15" rx="3" fill="${p.a}" stroke="${p.e}" stroke-width="4"/><path d="M66 0 L78 15 H88 L76 0Z" fill="#e8b43c"/></g>`,
  plate: (t, p) =>
    `${o('M4 42 H92 V49 H4Z', p.b, p.e, 5)}<g class="pad"><rect x="8" y="34" width="80" height="9" rx="4" fill="#e8b43c" stroke="${p.e}" stroke-width="4"/></g>`,
  pipe: (t, p) =>
    `<circle cx="24" cy="24" r="21" fill="${p.d}" stroke="${p.e}" stroke-width="6"/><circle cx="24" cy="24" r="19" fill="none" stroke="${p.a}" stroke-width="6"/><circle cx="24" cy="24" r="12" fill="#10182c"/>`,
};
// Where a pipe comes out. w: 0 right, 1 left, 2 up, 3 down
export const spout = (w, c) =>
  `<g transform="rotate(${[0, 180, -90, 90][w]} 24 24)">${o('M4 8 H30 V40 H4Z', c, K, 7)}${o('M28 2 H42 V46 H28Z', '#c3cbdd', K, 6)}<path d="M36 12 V36" stroke="#10182c" stroke-width="7" stroke-linecap="round"/></g>`;
const pickup = (k) =>
  `<ellipse cx="24" cy="45" rx="19" ry="5" fill="#00000040"/><g transform="translate(24 ${k === 'bridge' ? 38 : 34})">${JOB[k]()}</g><g class="pile"></g>`;
export const lift = (p) => `${o('M0 2 H96 V14 H0Z', p.a, p.e, 5)}${ln('M8 2 L48 -34 L88 2', p.b, 4)}`;
export const part = (t, turn, mine) => DRAW[t](turn, pal(mine)),
  steel = pal(false);
// The picture in the tray. Everything is drawn into the same square, so that nothing jumps about.
export function icon(t, size, mine = true) {
  const [w, h] = size,
    W = w * U,
    H = h * U,
    s = Math.max(W, H) + 26;
  return `<svg viewBox="${(W - s) / 2} ${(H - s) / 2} ${s} ${s}" aria-hidden="true">${part(t, t === 'girder' ? 1 : 0, mine)}</svg>`;
}
const rnd = (n) => {
  const x = Math.sin(n * 127.1) * 43758.5;
  return x - Math.floor(x);
};
// The cave: rock with a pale top edge, and far behind it, big wheels that nobody has turned for a very long time.
export function cave(rows) {
  const w = rows[0].length,
    h = rows.length,
    W = w * U,
    H = h * U,
    solid = (x, y) => y < 0 || y >= h || x < 0 || x >= w || rows[y][x] === '#';
  let s = `<defs><linearGradient id="mbg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c4a63"/><stop offset="1" stop-color="#1c2b48"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#mbg)"/>`;
  const gear = (x, y, r, n, c) =>
    `<g transform="translate(${x} ${y})" fill="${c}">${Array.from({ length: n }, (_, i) => `<rect x="${-r * 0.13}" y="${-r * 1.18}" width="${r * 0.26}" height="${r * 0.4}" rx="4" transform="rotate(${(i * 360) / n})"/>`).join('')}<circle r="${r}"/><circle r="${r * 0.62}" fill="#24395a"/><path d="M0 ${-r * 0.8} V${r * 0.8} M${-r * 0.8} 0 H${r * 0.8}" stroke="${c}" stroke-width="${r * 0.2}"/><circle r="${r * 0.2}"/></g>`;
  s +=
    gear(180, 170, 150, 14, '#2d4668') +
    gear(430, 330, 110, 11, '#2a4262') +
    gear(760, 210, 190, 18, '#2c4566') +
    `<path d="M0 60 H${W} M0 92 H${W} M610 0 V${H}" stroke="#29405f" stroke-width="16"/>`;
  let d = '';
  rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (c === '#') d += `M${x * U} ${y * U}h48v48h-48Z`;
    }),
  );
  s += `<path d="${d}" fill="#5b4a63" stroke="#5b4a63" stroke-width="1"/>`;
  rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      if (c !== '#') return;
      const X = x * U,
        Y = y * U;
      if (rnd(x * 13 + y * 7) > 0.62)
        s += `<ellipse cx="${X + 12 + rnd(x + y * 31) * 24}" cy="${Y + 16 + rnd(x * 3 + y) * 20}" rx="${5 + rnd(x + y) * 5}" ry="${4 + rnd(x * y) * 3}" fill="#4a3b53"/>`;
      if (!solid(x, y - 1))
        s += `<path d="M${X} ${Y + 9} V${Y} H${X + 48} V${Y + 9} Q${X + 36} ${Y + 15} ${X + 24} ${Y + 9} T${X} ${Y + 9}Z" fill="#9a86a0"/><rect x="${X}" y="${Y}" width="48.500" height="4" fill="#cbb9cc"/>`;
      if (!solid(x, y + 1)) s += `<rect x="${X}" y="${Y + 42}" width="48.500" height="6" fill="#463850"/>`;
      if (!solid(x - 1, y)) s += `<rect x="${X}" y="${Y}" width="4" height="48.500" fill="#7a6782"/>`;
      if (!solid(x + 1, y)) s += `<rect x="${X + 44}" y="${Y}" width="4" height="48.500" fill="#463850"/>`;
    }),
  );
  return s;
}
export const sandy = (x, y) =>
  `<rect x="${x * U - 0.5}" y="${y * U - 0.5}" width="49" height="49" fill="#d9ac62"/>${[0, 1, 2, 3].map((i) => dot(x * U + 6 + rnd(x * 7 + y * 3 + i) * 36, y * U + 7 + rnd(x + y * 11 + i * 5) * 34, 2.6, i % 2 ? '#b98a44' : '#f0cf8e')).join('')}`;
