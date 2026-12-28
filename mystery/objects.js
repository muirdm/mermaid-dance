// Things to find at the scene of a crime. Every drawing sits in a 100 by 100 box.
const K = '#33203f',
  o = (w = 4) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
const paper = (inner = '') =>
    `<path d="M22 10 H70 L82 22 V90 H22Z" fill="#fff6e4" ${o()}/><path d="M70 10 V22 H82" fill="#e8d6b0" ${o(3)}/>${inner}`,
  lines = '<path d="M32 36 H72 M32 48 H72 M32 60 H64 M32 72 H70" stroke="#b9a58a" stroke-width="4" stroke-linecap="round"/>';
export const OBJ = {
  pan: `<path d="M62 56 L96 40" ${o(12)}/><ellipse cx="40" cy="64" rx="36" ry="16" fill="#4a4258" ${o()}/><ellipse cx="40" cy="60" rx="28" ry="9" fill="#2d2738"/><path d="M28 40 q-6 -8 0 -16 M42 38 q-6 -8 0 -16 M56 40 q-6 -8 0 -16" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>`,
  butter: `<path d="M10 74 H90 L82 86 H18Z" fill="#cfe6f5" ${o()}/><path d="M22 52 H70 L78 60 V74 H22Z" fill="#ffe27a" ${o()}/><path d="M56 52 V74" ${o(3)}/>`,
  syrup: `<path d="M38 8 H60 V24 C76 32 78 44 78 60 V84 Q78 92 70 92 H30 Q22 92 22 84 V60 C22 44 24 32 38 24Z" fill="#b5601f" ${o()}/><rect x="34" y="4" width="30" height="12" rx="4" fill="#e8483f" ${o()}/><path d="M28 54 H72 V76 H28Z" fill="#fff1d4" ${o(3)}/>`,
  drips: `<path d="M50 96 V8" stroke="#b5601f" stroke-width="9" stroke-dasharray="1 15" stroke-linecap="round"/><path d="M38 20 L50 5 L62 20" fill="none" stroke="#b5601f" stroke-width="6" stroke-linecap="round"/>`,
  ribbon: `<path d="M50 48 L28 92 L42 86 L50 96 L58 86 L74 92Z" fill="#2f7fd0" ${o()}/><path d="M50 46 C34 20 8 22 12 44 C14 62 38 58 50 46 C66 20 92 22 88 44 C86 62 62 58 50 46Z" fill="#4aa3f0" ${o()}/><circle cx="50" cy="46" r="9" fill="#8fd3ff" ${o(3)}/>`,
  timer: `<path d="M28 88 L22 96 M72 88 L78 96" ${o(6)}/><circle cx="50" cy="56" r="37" fill="#ff8fab" ${o()}/><circle cx="50" cy="56" r="27" fill="#fff" ${o(3)}/><path d="M50 56 V36 M50 56 L38 48" ${o(5)}/><path d="M26 24 Q30 8 46 14 M74 24 Q70 8 54 14" fill="none" ${o(6)}/>`,
  book: `<path d="M16 14 H74 Q84 14 84 24 V88 H26 Q16 88 16 78Z" fill="#b3366f" ${o()}/><path d="M22 74 H84 V88 H26 Q18 86 22 74Z" fill="#fff" ${o(3)}/><path d="M34 32 H68 M34 44 H60" stroke="#ffd45e" stroke-width="5" stroke-linecap="round"/>`,
  prints: `<g fill="#ffffffdd">${[
    [18, 84],
    [36, 66],
    [30, 40],
    [56, 44],
    [60, 18],
    [82, 26],
  ]
    .map(
      ([x, y]) =>
        `<ellipse cx="${x}" cy="${y}" rx="8" ry="11"/><circle cx="${x - 7}" cy="${y - 14}" r="3.4"/><circle cx="${x}" cy="${y - 16}" r="3.4"/><circle cx="${x + 7}" cy="${y - 14}" r="3.4"/>`,
    )
    .join('')}</g>`,
  lamp: `<path d="M10 62 Q16 84 46 84 Q74 84 78 60 Q92 58 94 40 Q78 48 70 52 Q46 44 26 52 Q18 40 6 46 Q4 58 10 62Z" fill="#e8a91c" ${o()}/><path d="M36 48 Q46 28 56 48Z" fill="#ffd45e" ${o()}/><circle cx="46" cy="32" r="5" fill="#fff" ${o(3)}/><rect x="32" y="84" width="28" height="9" rx="4" fill="#c98a2e" ${o(3)}/>`,
  window: `<path d="M20 94 V42 Q20 8 50 8 Q80 8 80 42 V94Z" fill="#8fd3ff" ${o(6)}/><path d="M50 8 V94 M20 52 H80" ${o(5)}/><path d="M28 46 V38 Q30 22 42 18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  lock: `<path d="M28 44 V32 Q28 10 50 10 Q72 10 72 32 V44" fill="none" ${o(10)}/><rect x="16" y="42" width="68" height="50" rx="10" fill="#e8a91c" ${o()}/><circle cx="50" cy="62" r="8" fill="${K}"/><path d="M50 62 V78" ${o(8)}/>`,
  sunhat: `<ellipse cx="50" cy="68" rx="46" ry="16" fill="#ffe27a" ${o()}/><path d="M24 66 Q24 28 50 28 Q76 28 76 66 Q50 76 24 66Z" fill="#ffe9a0" ${o()}/><path d="M24 58 Q50 70 76 58 V66 Q50 78 24 66Z" fill="#e8483f" ${o(3)}/><circle cx="68" cy="60" r="9" fill="#ff8fab" ${o(3)}/>`,
  crown: `<path d="M10 82 L6 28 L30 52 L50 14 L70 52 L94 28 L90 82Z" fill="#ffd45e" ${o()}/><circle cx="50" cy="66" r="8" fill="#e8483f" ${o(3)}/><circle cx="24" cy="68" r="5" fill="#4aa3f0" ${o(3)}/><circle cx="76" cy="68" r="5" fill="#4aa3f0" ${o(3)}/>`,
  cushion: `<path d="M8 50 Q50 34 92 50 Q98 70 90 88 Q50 98 10 88 Q2 70 8 50Z" fill="#b3366f" ${o()}/><circle cx="50" cy="66" r="4" fill="${K}"/><path d="M8 50 l-6 -8 M92 50 l6 -8" ${o(5)}/>`,
  note: paper(lines),
  list: paper(
    `<path d="M32 34 h8 M32 48 h8 M32 62 h8 M32 76 h8" stroke="#e8483f" stroke-width="7" stroke-linecap="round"/><path d="M48 34 H72 M48 48 H70 M48 62 H72 M48 76 H66" stroke="#b9a58a" stroke-width="4" stroke-linecap="round"/>`,
  ),
  code: paper(
    `<g fill="none" ${o(3.4)}><circle cx="38" cy="36" r="6"/><path d="M52 42 l7 -12 l7 12Z M33 52 h11 v11 h-11Z M54 58 q4 -8 8 0 t8 0 M34 78 l9 -8 M58 70 v12 M52 76 h12"/></g>`,
  ),
  needles: `<path d="M14 12 L66 88 M86 12 L34 88" ${o(6)}/><circle cx="14" cy="12" r="7" fill="#7fe0c3" ${o(3)}/><circle cx="86" cy="12" r="7" fill="#7fe0c3" ${o(3)}/><path d="M24 58 Q50 44 76 58 V84 Q50 94 24 84Z" fill="#c9a6ff" ${o()}/><path d="M30 68 Q50 58 70 68 M30 78 Q50 70 70 78" fill="none" ${o(3)}/>`,
  husk: `<path d="M8 74 Q4 52 22 50 Q28 38 42 44 Q52 34 64 44 Q78 38 84 52 Q98 56 92 74 Q50 88 8 74Z" fill="#dbe9b0" ${o()} opacity=".95"/><path d="M30 48 Q24 62 30 78 M50 42 Q44 62 50 82 M72 46 Q66 62 72 78" fill="none" ${o(3)}/><path d="M10 60 l8 8 M18 60 l-8 8" ${o(4)}/><path d="M44 44 Q56 56 48 66" stroke="#fff" stroke-width="5" fill="none"/>`,
  thread: `<path d="M12 80 C40 20 50 100 62 50 S88 30 90 12" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M12 80 C40 20 50 100 62 50 S88 30 90 12" fill="none" stroke="#c9b6e6" stroke-width="2.5" stroke-linecap="round"/>`,
  chewed: `<path d="M12 20 Q32 12 50 22 Q68 12 88 20 V84 Q68 76 50 86 Q32 76 12 84Z" fill="#fff6e4" ${o()}/><path d="M50 22 V86" ${o(3)}/><path d="M88 20 V60 Q78 60 78 52 Q68 54 68 44 Q58 42 62 32 Q62 18 74 16Z" fill="#9c7a5a"/><path d="M20 36 H42 M20 48 H42 M20 60 H38" stroke="#b9a58a" stroke-width="4" stroke-linecap="round"/>`,
  cup: `<path d="M16 40 H72 V66 Q72 88 44 88 Q16 88 16 66Z" fill="#fff" ${o()}/><path d="M72 48 Q92 46 90 60 Q88 74 70 72" fill="none" ${o(6)}/><path d="M16 50 H72" stroke="#7fe0c3" stroke-width="6"/><path d="M34 30 q-6 -8 0 -16 M52 30 q-6 -8 0 -16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>`,
  card: `<rect x="8" y="26" width="84" height="54" rx="8" fill="#ffe9b0" ${o()}/><path d="M18 42 H60 M18 54 H74 M18 66 H50" stroke="#b9a58a" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="42" r="8" fill="#e8483f" ${o(3)}/>`,
  shelf: `<rect x="6" y="6" width="88" height="88" fill="#8a5a36" ${o()}/><path d="M6 50 H94" ${o()}/>${[12, 24, 34, 48, 60, 72].map((x, i) => `<rect x="${x}" y="${14 + (i % 3) * 3}" width="10" height="${34 - (i % 3) * 3}" fill="${['#e8483f', '#4aa3f0', '#ffd45e', '#7fe0c3', '#c9a6ff', '#ff8fab'][i]}" ${o(2.5)}/><rect x="${x + 4}" y="${58 + (i % 2) * 4}" width="10" height="${34 - (i % 2) * 4}" fill="${['#ffd45e', '#c9a6ff', '#e8483f', '#ff8fab', '#7fe0c3', '#4aa3f0'][i]}" ${o(2.5)}/>`).join('')}`,
  bottle: `<path d="M40 6 H60 V30 Q76 38 76 54 V86 Q76 94 68 94 H32 Q24 94 24 86 V54 Q24 38 40 30Z" fill="#9be0c9" ${o()}/><path d="M28 66 H72 V84 Q72 90 66 90 H34 Q28 90 28 84Z" fill="#4aa3a0"/><path d="M34 46 V60" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  cork: `<path d="M28 24 H72 L66 82 H34Z" fill="#d9a86a" ${o()}/><path d="M42 40 h4 M54 52 h5 M44 64 h4 M56 34 h3" ${o(4)}/>`,
  rope: `<g fill="none"><path d="M50 22 C10 22 10 80 50 80 C90 80 90 30 50 30 C24 30 24 70 50 70 C72 70 72 42 50 42 L96 92" stroke="${K}" stroke-width="15"/><path d="M50 22 C10 22 10 80 50 80 C90 80 90 30 50 30 C24 30 24 70 50 70 C72 70 72 42 50 42 L96 92" stroke="#e3bd7a" stroke-width="8"/></g>`,
  glitter: `<g>${[
    [20, 70, '#ffd45e'],
    [36, 48, '#ff8fab'],
    [52, 74, '#8fd3ff'],
    [66, 52, '#c9a6ff'],
    [82, 72, '#7fe0c3'],
    [48, 26, '#ffd45e'],
    [76, 26, '#ff8fab'],
    [22, 30, '#8fd3ff'],
    [36, 86, '#c9a6ff'],
    [68, 90, '#ffd45e'],
  ]
    .map(
      ([x, y, c]) =>
        `<path d="M${x} ${y - 9} L${x + 3} ${y - 3} L${x + 9} ${y} L${x + 3} ${y + 3} L${x} ${y + 9} L${x - 3} ${y + 3} L${x - 9} ${y} L${x - 3} ${y - 3}Z" fill="${c}" ${o(1.6)}/>`,
    )
    .join('')}</g>`,
  scope: `<path d="M50 60 L28 96 M50 60 L72 96 M50 60 V94" ${o(6)}/><g transform="rotate(-24 50 48)"><rect x="8" y="34" width="50" height="26" rx="4" fill="#c98a2e" ${o()}/><rect x="58" y="38" width="32" height="18" rx="4" fill="#e8a91c" ${o()}/></g>`,
  barrel: `<path d="M20 12 H80 Q94 50 80 90 H20 Q6 50 20 12Z" fill="#b5764a" ${o()}/><path d="M14 32 H86 M14 70 H86" stroke="#4a4258" stroke-width="7"/><path d="M38 12 Q32 50 38 90 M62 12 Q68 50 62 90" fill="none" ${o(3)}/>`,
  shell: `<path d="M50 88 C8 70 4 34 22 18 C32 8 42 14 50 10 C58 14 68 8 78 18 C96 34 92 70 50 88Z" fill="#ff9fc0" ${o()}/><path d="M50 88 V14 M50 88 L26 20 M50 88 L74 20 M50 88 L12 42 M50 88 L88 42" fill="none" ${o(3)}/>`,
  soup: `<ellipse cx="50" cy="48" rx="44" ry="15" fill="#5fa8f0" ${o()}/><path d="M6 48 Q10 88 50 88 Q90 88 94 48 Q88 63 50 63 Q12 63 6 48Z" fill="#fff" ${o()}/><path d="M36 30 q-6 -8 0 -16 M54 28 q-6 -8 0 -16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  napkin: `<path d="M14 26 L56 12 L90 40 L78 84 L30 90Z" fill="#fff" ${o()}/><path d="M56 12 L52 50 L30 90 M52 50 L90 40" fill="none" ${o(3)}/><path d="M60 58 q12 -6 14 6 q-6 12 -14 6Z" fill="#4aa3f0"/>`,
  tin: `<rect x="18" y="26" width="64" height="66" rx="6" fill="#7fe0c3" ${o()}/><path d="M12 14 H88 V30 H12Z" fill="#4aa3a0" ${o()}/><rect x="26" y="44" width="48" height="30" fill="#fff" ${o(3)}/><path d="M34 54 H66 M34 64 H58" stroke="#b9a58a" stroke-width="4" stroke-linecap="round"/>`,
  coin: `<circle cx="50" cy="50" r="38" fill="#ffd45e" ${o()}/><circle cx="50" cy="50" r="27" fill="none" stroke="#c98a2e" stroke-width="4"/><path d="M50 32 L56 45 L70 46 L59 55 L63 69 L50 61 L37 69 L41 55 L30 46 L44 45Z" fill="#c98a2e"/>`,
  bubbles: `<g fill="#d6f3ff" fill-opacity=".85" ${o(3)}><circle cx="34" cy="68" r="22"/><circle cx="68" cy="44" r="16"/><circle cx="42" cy="22" r="10"/><circle cx="78" cy="78" r="9"/></g>`,
  ledger: `<path d="M8 22 Q30 14 50 24 Q70 14 92 22 V84 Q70 76 50 86 Q30 76 8 84Z" fill="#fff6e4" ${o()}/><path d="M50 24 V86" ${o(3)}/><path d="M18 38 H40 M18 50 H40 M18 62 H36 M60 38 H82 M60 50 H82 M60 62 H76" stroke="#4aa3a0" stroke-width="4" stroke-linecap="round"/>`,
  bell: `<path d="M12 76 H88 L84 88 H16Z" fill="#8a5a36" ${o()}/><path d="M18 76 Q18 36 50 36 Q82 36 82 76Z" fill="#ffd45e" ${o()}/><path d="M50 36 V26" ${o(7)}/><circle cx="50" cy="20" r="7" fill="#e8a91c" ${o()}/>`,
  mints: `<rect x="12" y="38" width="76" height="46" rx="10" fill="#e8f7ff" ${o()}/><path d="M12 52 H88" ${o(3)}/><path d="M30 38 L22 18 L84 24 L80 38" fill="#cfe6f5" ${o()}/><circle cx="34" cy="68" r="7" fill="#fff" ${o(3)}/><circle cx="54" cy="70" r="7" fill="#fff" ${o(3)}/><circle cx="72" cy="66" r="7" fill="#fff" ${o(3)}/>`,
  key: `<circle cx="28" cy="50" r="20" fill="#ffd45e" ${o()}/><circle cx="28" cy="50" r="8" fill="#fff" ${o(3)}/><path d="M48 44 H94 V68 H84 V56 H76 V66 H66 V56 H48Z" fill="#ffd45e" ${o()}/>`,
  bag: `<path d="M34 34 V24 Q34 14 44 14 H56 Q66 14 66 24 V34" fill="none" ${o(7)}/><rect x="6" y="32" width="88" height="56" rx="10" fill="#c98a5e" ${o()}/><path d="M26 32 V88 M74 32 V88" stroke="#7a4a2a" stroke-width="8"/><circle cx="50" cy="60" r="9" fill="#ffd45e" ${o(3)}/>`,
  photo: `<rect x="12" y="10" width="76" height="80" fill="#fff" ${o()}/><rect x="20" y="18" width="60" height="52" fill="#8fd3ff" ${o(3)}/><path d="M20 70 L42 44 L56 58 L66 48 L80 62 V70Z" fill="#6fc26b" ${o(3)}/><circle cx="66" cy="32" r="7" fill="#ffd45e"/>`,
  ticket: `<path d="M8 30 H92 V44 Q82 50 92 56 V72 H8 V56 Q18 50 8 44Z" fill="#ff9d7a" ${o()}/><path d="M64 30 V72" stroke="${K}" stroke-width="3" stroke-dasharray="4 5"/><path d="M22 44 H54 M22 57 H46" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  hook: `<path d="M20 12 H80" ${o(9)}/><path d="M50 14 V56 Q50 76 68 74 Q82 70 78 56" fill="none" ${o(8)}/>`,
  clock: `<circle cx="50" cy="50" r="42" fill="#fff6e4" ${o(6)}/><path d="M50 50 V22 M50 50 L70 60" ${o(6)}/><g ${o(4)}><path d="M50 14 V18 M86 50 H82 M50 86 V82 M14 50 H18"/></g>`,
  balloon: `<path d="M50 70 Q42 84 52 98" fill="none" ${o(3)}/><path d="M50 70 C14 58 14 6 50 6 C86 6 86 58 50 70Z" fill="#ff8fab" ${o()}/><path d="M44 74 L50 66 L56 74Z" fill="#ff8fab" ${o(3)}/><path d="M32 28 Q34 18 44 15" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  candle: `<path d="M50 10 Q64 28 50 36 Q36 28 50 10Z" fill="#ffd45e" ${o(3)}/><rect x="38" y="38" width="24" height="48" rx="4" fill="#fff" ${o()}/><path d="M38 52 L62 46 M38 68 L62 62" stroke="#ff8fab" stroke-width="6"/><ellipse cx="50" cy="88" rx="30" ry="8" fill="#c98a2e" ${o()}/>`,
  chair: `<path d="M26 8 H74 V54 H26Z" fill="#c98a5e" ${o()}/><path d="M38 14 V50 M50 14 V50 M62 14 V50" ${o(4)}/><path d="M18 54 H82 V68 H18Z" fill="#b5764a" ${o()}/><path d="M26 68 V96 M74 68 V96" ${o(8)}/>`,
  plant: `<path d="M28 60 H72 L66 94 H34Z" fill="#e0793f" ${o()}/><path d="M50 60 C50 30 20 34 16 12 C40 10 50 30 50 60 C50 30 80 34 84 12 C60 10 50 30 50 60Z" fill="#6fc26b" ${o()}/><path d="M50 60 V22" ${o(4)}/>`,
  picture: `<rect x="6" y="12" width="88" height="76" fill="#c98a2e" ${o()}/><rect x="18" y="24" width="64" height="52" fill="#d9f2ea" ${o(3)}/><circle cx="50" cy="48" r="14" fill="#ff9d7a" ${o(3)}/><path d="M42 46 h.1 M58 46 h.1" ${o(6)}/><path d="M44 54 H56" ${o(3)}/>`,
  duck: `<path d="M14 58 Q22 88 56 86 Q88 84 88 54 Q76 62 64 54 Q70 26 46 22 Q24 22 26 44 Q28 54 14 58Z" fill="#ffd45e" ${o()}/><path d="M28 38 L8 42 L26 50Z" fill="#ff9d3f" ${o(3)}/><circle cx="42" cy="36" r="4" fill="${K}"/>`,
  crate: `<rect x="10" y="22" width="80" height="68" fill="#d9a86a" ${o()}/><path d="M10 40 H90 M10 72 H90 M10 40 L90 72" ${o(4)}/>`,
  door: `<path d="M18 96 V36 Q18 8 50 8 Q82 8 82 36 V96Z" fill="#8a5a36" ${o(5)}/><path d="M38 12 V96 M62 12 V96" ${o(3)}/><circle cx="72" cy="60" r="5" fill="#ffd45e" ${o(3)}/>`,
  broom: `<path d="M84 8 L44 58" ${o(8)}/><path d="M36 48 L56 64 L36 96 L6 82Z" fill="#ffd45e" ${o()}/><path d="M42 66 L24 90 M32 60 L14 84" ${o(3)}/>`,
  bed: `<path d="M6 30 V92 M94 52 V92" ${o(8)}/><path d="M6 60 H94 V78 H6Z" fill="#c98a5e" ${o()}/><path d="M34 46 Q66 38 94 52 V64 H34Z" fill="#4aa3f0" ${o()}/><path d="M10 48 Q22 38 34 48 V62 H10Z" fill="#fff" ${o()}/>`,
};
export const obj = (k) => `<svg viewBox="0 0 100 100" aria-hidden="true">${OBJ[k]}</svg>`;

// Rooms: 860 wide, 430 tall, with the floor at about 330.
const R = {
  kitchen: ['#ffd9c2', '#c98a5e'],
  tower: ['#a9a3c9', '#6f6890'],
  library: ['#8a5a4a', '#5b3a34'],
  beach: ['#9bdcf0', '#f3d79a'],
  dining: ['#d98ab0', '#8a3f66'],
  vault: ['#7fb6c9', '#4a7f92'],
  bedroom: ['#c9e6c2', '#a8794f'],
  street: ['#a9e3df', '#e7c98e'],
};
export function room(k) {
  const [w, f] = R[k];
  let d = '';
  if (k === 'kitchen')
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 9; x++)
        d += `<rect x="${x * 98 + 6}" y="${y * 74 + 6}" width="86" height="62" rx="8" fill="#fff" opacity="${(x + y) % 2 ? 0.28 : 0.14}"/>`;
  if (k === 'kitchen') d += `<path d="M0 238 H860 V262 H0Z" fill="#a56a42"/><path d="M0 262 H860 V330 H0Z" fill="#b5764a"/>`;
  if (k === 'tower')
    for (let y = 0; y < 7; y++)
      for (let x = 0; x < 8; x++)
        d += `<rect x="${x * 118 - (y % 2) * 59 + 4}" y="${y * 48 + 4}" width="110" height="40" rx="7" fill="#fff" opacity="${0.08 + ((x * 3 + y) % 4) * 0.04}"/>`;
  if (k === 'library')
    for (let y = 0; y < 3; y++) {
      d += `<rect x="0" y="${y * 104 + 92}" width="860" height="12" fill="#5b3a34"/>`;
      for (let x = 0; x < 44; x++)
        d +=
          (x * 7 + y * 5) % 11 === 0
            ? ''
            : `<rect x="${x * 20 + 3}" y="${y * 104 + 24 + ((x * 5 + y) % 4) * 6}" width="16" height="${68 - ((x * 5 + y) % 4) * 6}" rx="2" fill="${['#b34a5f', '#c98a3e', '#4f7f8f', '#6a5a9c', '#7f9a5a'][(x * 3 + y) % 5]}" opacity=".62"/>`;
    }
  if (k === 'beach')
    d += `<circle cx="750" cy="70" r="42" fill="#fff6c9"/><path d="M0 250 Q110 226 220 250 T440 250 T660 250 T880 250 V340 H0Z" fill="#4aa3c0"/><path d="M0 284 Q110 262 220 284 T440 284 T660 284 T880 284 V340 H0Z" fill="#6fc3d6"/>`;
  if (k === 'dining')
    d += `<path d="M0 40 ${Array.from({ length: 11 }, (_, i) => `q43 46 86 0`).join(' ')}" fill="none" stroke="#ffd45e" stroke-width="7"/><path d="M60 262 H800 L830 330 H30Z" fill="#fff" stroke="#33203f" stroke-width="4"/>`;
  if (k === 'vault')
    for (let x = 0; x < 6; x++)
      for (let y = 0; y < 3; y++)
        d += `<rect x="${x * 146 + 12}" y="${y * 102 + 16}" width="126" height="86" rx="10" fill="#fff" opacity=".18"/><circle cx="${x * 146 + 75}" cy="${y * 102 + 59}" r="9" fill="#33203f" opacity=".3"/>`;
  if (k === 'bedroom') for (let x = 0; x < 18; x++) d += `<path d="M${x * 50} 0 V330" stroke="#fff" stroke-width="16" opacity=".3"/>`;
  if (k === 'street')
    d += [
      [30, 200, '#ff9d7a'],
      [250, 240, '#c9a6ff'],
      [470, 190, '#ffd45e'],
      [680, 230, '#ff8fab'],
    ]
      .map(
        ([x, h, c]) =>
          `<path d="M${x} 330 V${330 - h + 40} Q${x + 75} ${330 - h - 30} ${x + 150} ${330 - h + 40} V330Z" fill="${c}" opacity=".75"/><circle cx="${x + 75}" cy="${330 - h + 70}" r="20" fill="#fff" opacity=".7"/>`,
      )
      .join('');
  return `<rect width="860" height="330" fill="${w}"/>${d}<rect y="330" width="860" height="100" fill="${f}"/><path d="M0 330 H860" stroke="#33203f" stroke-width="4" opacity=".35"/>`;
}
