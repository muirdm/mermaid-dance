// The merfolk puppet: one procedural rig used for the player, the sorceress,
// Triton and the dragon prince. Origin (0,0) is the ground under the tail.

import { drawThing, drawGlove, inFront, sleeve, slotOf } from './wardrobe.js';
const D = Math.PI / 180;
let uid = 0;

export const SKINS = ['#ffd9bf', '#f2b98c', '#d1905f', '#a4643c', '#6d3f2a', '#a8dcc6', '#cdbaf2'];
export const HAIRS = [
  '#4b2a63',
  '#2b2233',
  '#8a4b22',
  '#e9a93a',
  '#e86a9a',
  '#1f8a8a',
  '#d2502e',
  '#f1ecfa',
  '#4a86e0',
  '#8f63dd',
  '#6fd3a4',
  '#c23a50',
];
export const TAILS = [
  ['#ff7a5c', '#ffb84d'],
  ['#19a7a0', '#7fe0c3'],
  ['#7a5bd6', '#c9a6ff'],
  ['#e8548f', '#ffb3cf'],
  ['#2f7fd6', '#8fd3ff'],
  ['#5a9e3c', '#d3e26a'],
  ['#3a3357', '#ffd45e'],
  ['#ffc93d', '#ff7a5c'],
  ['#e9ecff', '#a9b8f0'],
  ['#c23a50', '#ffb3a0'],
  ['#145f73', '#ff8fb8'],
  ['#ff9a62', '#fff0b8'],
];
export const HAIRSTYLES = ['waves', 'curls', 'braid', 'ponytail', 'buns', 'bob', 'pigtails', 'swirl', 'halo', 'mohawk', 'tidal', 'cloud']; // only ever add to the end: the save remembers a number
export const PATTERNS = ['scales', 'stripes', 'spots', 'stars', 'plain', 'hearts', 'zigzag', 'rainbow'];
export const FINS = ['classic', 'pointy', 'round', 'flame', 'butterfly', 'veil', 'moon'];
export const EYES = ['#2a1838', '#3f7fd6', '#3f9e5a', '#9a5a26', '#8a5bd6', '#d1497f'];
export const DEFAULT_LOOK = { skin: 2, hair: 0, tail: 0, style: 0 };

// Colors that she has mixed herself: '#rrggbb', and two of them for the tail.
const HEX = /^#[0-9a-f]{6}$/i,
  isHex = (c) => typeof c === 'string' && HEX.test(c);
export const mixed = (k, v) =>
  k === 'tail' ? Array.isArray(v) && v.length === 2 && v.every(isHex) : ['hair', 'skin', 'eyes'].includes(k) && isHex(v);
const color = (k, v, a) => (mixed(k, v) ? v : a[v] || a[0]);
// A look that came from another computer: only what this game knows, and nothing else.
export const cleanLook = (l) => {
  const o = {};
  for (const [k, a] of [
    ['skin', SKINS],
    ['hair', HAIRS],
    ['tail', TAILS],
    ['style', HAIRSTYLES],
    ['pattern', PATTERNS],
    ['fin', FINS],
    ['eyes', EYES],
  ])
    if ((Number.isInteger(l?.[k]) && l[k] >= 0 && l[k] < a.length) || mixed(k, l?.[k])) o[k] = l[k];
  for (const k of ['lashes', 'freckles', 'glasses', 'champ']) if (l?.[k] === true) o[k] = true;
  for (const k of ['hat', 'face', 'ears', 'back', 'waist', 'hands']) if (typeof l?.[k] === 'string' && slotOf(l[k])) o[k] = l[k];
  return { ...DEFAULT_LOOK, ...o };
};
export function playerLook(look, princess) {
  const l = { ...DEFAULT_LOOK, ...look };
  return {
    skin: color('skin', l.skin, SKINS),
    hair: color('hair', l.hair, HAIRS),
    tail: color('tail', l.tail, TAILS)[0],
    trim: color('tail', l.tail, TAILS)[1],
    style: HAIRSTYLES[l.style],
    crown: princess ? 'princess' : null,
    champ: !!l.champ,
    necklace: true,
    pattern: PATTERNS[l.pattern] || 'scales',
    fin: FINS[l.fin] || 'classic',
    eye: color('eyes', l.eyes, EYES),
    lashes: !!l.lashes,
    freckles: !!l.freckles,
    glasses: !!l.glasses,
    hat: l.hat || null,
    face: slotOf(l.face) === 'face' ? l.face : null,
    ears: l.ears || null,
    back: slotOf(l.back) === 'back' ? l.back : null,
    waist: l.waist || (slotOf(l.back) === 'waist' ? l.back : null),
    hands: l.hands || null, // tails used to go on her back
  };
}

export const FOLK = {
  opaline: {
    skin: '#f3d9ea',
    hair: '#efe7ff',
    tail: '#5b3f8c',
    trim: '#c7a4f0',
    style: 'updo',
    gown: '#8d6cc9',
    gownTrim: '#f6d77a',
    crown: 'moon',
    eye: '#6a3fa8',
    lips: '#d1497f',
    lashes: true,
  },
  witch: {
    skin: '#d9e3c9',
    hair: '#d8c9ff',
    tail: '#2c1b3f',
    trim: '#7bd64a',
    style: 'wild',
    gown: '#3b1f55',
    gownTrim: '#8be04e',
    crown: 'moon',
    eye: '#4d9b1e',
    lips: '#7d1f56',
    lashes: true,
    brows: 'angry',
  },
  triton: {
    skin: '#c98a5e',
    hair: '#e8f4ee',
    tail: '#12706f',
    trim: '#e8b93c',
    style: 'short',
    wide: 1.5,
    beard: true,
    crown: 'king',
    sash: '#e8b93c',
    top: '#155e75',
  },
  ada: {
    skin: '#d1905f',
    hair: '#4b2a63',
    tail: '#8d7bd6',
    trim: '#ffe9a8',
    style: 'curls',
    top: '#6b5bd6',
    sash: '#ffe9a8',
    crown: 'bonnet',
    necklace: true,
    lashes: true,
  },
  prince: {
    skin: '#b87a4f',
    hair: '#1f2a44',
    tail: '#1f9e78',
    trim: '#f2c14e',
    style: 'short',
    wide: 1.18,
    horns: true,
    top: '#a62b3c',
    sash: '#f2c14e',
    spikes: true,
  },
};

const mouths = {
  smile: '<path d="M-9 -17 Q0 -8 9 -17" fill="none" stroke="#3a1730" stroke-width="3" stroke-linecap="round"/>',
  happy:
    '<path d="M-11 -19 Q0 -16 11 -19 Q9 -4 0 -4 Q-9 -4 -11 -19Z" fill="#7a1f3d" stroke="none"/><path d="M-6 -8 Q0 -12 6 -8 Q3 -4 0 -4 Q-3 -4 -6 -8Z" fill="#ff8fa3" stroke="none"/>',
  oh: '<ellipse cx="0" cy="-13" rx="5" ry="6.5" fill="#7a1f3d" stroke="none"/>',
  sad: '<path d="M-8 -11 Q0 -18 8 -11" fill="none" stroke="#3a1730" stroke-width="3" stroke-linecap="round"/>',
  smirk: '<path d="M-7 -14 Q2 -9 10 -19" fill="none" stroke="#3a1730" stroke-width="3" stroke-linecap="round"/>',
};

// One side of the tail fin. The other side is its mirror image.
const FIN = {
  classic: ['M0 -4 C-15 8 -21 34 -7 58 C3 47 11 24 7 0Z', 'M-2 10 Q-8 28 -6 44'],
  pointy: ['M0 -4 C-20 4 -27 34 -25 70 C-12 56 5 40 7 0Z', 'M-2 10 Q-14 30 -18 52'],
  round: ['M0 -4 C-30 -2 -38 46 -14 58 C10 64 14 24 7 0Z', 'M-2 10 Q-14 26 -14 44 M0 12 Q-2 30 -2 46'],
  flame: [
    'M0 -4 C-24 8 -36 30 -30 56 C-26 48 -20 46 -18 40 C-24 60 -14 78 -6 88 C-6 74 4 70 4 54 C10 42 10 18 7 0Z',
    'M-2 12 Q-12 30 -8 58',
  ],
  butterfly: ['M0 -4 C-34 -8 -52 30 -26 42 C-42 52 -24 80 -6 66 C8 50 12 22 7 0Z', 'M-26 20 h0 M-20 56 h0 M-2 12 Q-10 28 -8 50'],
  veil: [
    'M0 -4 C-28 14 -40 52 -32 96 C-25 86 -20 100 -14 88 C-8 100 -2 84 4 74 C10 44 10 18 7 0Z',
    'M-2 12 Q-18 40 -22 76 M0 16 Q-8 44 -8 74',
  ],
  moon: ['M2 -4 C-44 -6 -58 48 -22 74 C-34 46 -16 20 8 10Z', 'M-14 8 Q-32 20 -34 44'],
};
const fin = (n, L) =>
  `<path d="${(FIN[n] || FIN.classic)[0]}" fill="${L.trim}"/><path d="${(FIN[n] || FIN.classic)[1]}" stroke="${L.tail}" stroke-width="${n === 'butterfly' ? 6 : 2.5}" fill="none" stroke-linecap="round"/>`;

// The fin by itself, for choosing one.
export const finPic = (n, L) =>
  `<svg viewBox="-70 -46 140 112" aria-hidden="true"><path d="M-17 -60 L17 -60 L7 4 L-7 4Z" fill="${L.tail}"/><g transform="rotate(52)">${fin(n, L)}</g><g transform="scale(-1 1) rotate(52)">${fin(n, L)}</g></svg>`;

function hairBack(style, c) {
  const f = `fill="${c}"`;
  switch (style) {
    case 'waves':
      return `<path ${f} d="M0 -84 C-46 -86 -58 -48 -54 -20 C-52 0 -68 10 -62 32 C-58 48 -70 56 -60 76 C-46 88 -34 74 -26 82 C-12 90 12 90 26 82 C34 74 46 88 60 76 C70 56 58 48 62 32 C68 10 52 0 54 -20 C58 -48 46 -86 0 -84Z"/>`;
    case 'curls':
      return `<g ${f}><circle cx="0" cy="-66" r="32"/><circle cx="-32" cy="-60" r="27"/><circle cx="32" cy="-60" r="27"/><circle cx="-50" cy="-34" r="25"/><circle cx="50" cy="-34" r="25"/><circle cx="-50" cy="-6" r="23"/><circle cx="50" cy="-6" r="23"/><circle cx="-38" cy="14" r="19"/><circle cx="38" cy="14" r="19"/><circle cx="0" cy="-20" r="46"/></g>`;
    case 'braid':
      return `<path ${f} d="M0 -82 C-44 -82 -52 -46 -48 -14 C-46 4 -30 10 0 10 C30 10 46 4 48 -14 C52 -46 44 -82 0 -82Z"/>`;
    case 'ponytail':
      return `<path ${f} d="M0 -82 C-44 -82 -52 -46 -48 -14 C-46 4 -30 10 0 10 C30 10 46 4 48 -14 C52 -46 44 -82 0 -82Z"/><path ${f} d="M-14 -84 C-50 -116 -94 -88 -86 -38 C-82 -8 -96 16 -76 44 C-74 22 -56 16 -54 -8 C-52 -34 -46 -56 -16 -64Z"/>`;
    case 'buns':
      return `<path ${f} d="M0 -82 C-44 -82 -52 -46 -48 -14 C-46 4 -30 10 0 10 C30 10 46 4 48 -14 C52 -46 44 -82 0 -82Z"/><circle ${f} cx="-33" cy="-86" r="22"/><circle ${f} cx="33" cy="-86" r="22"/>`;
    case 'swirl':
      return `<path ${f} d="M0 -82 C-44 -82 -52 -46 -48 -14 C-46 4 -30 10 0 10 C30 10 46 4 48 -14 C52 -46 44 -82 0 -82Z"/><path ${f} d="M-46 -62 C-56 -84 -30 -92 -36 -98 C-42 -114 -16 -116 -20 -124 C-22 -138 -4 -140 4 -154 C10 -142 24 -138 20 -124 C16 -116 42 -114 36 -98 C30 -92 56 -84 46 -62Z"/><path d="M-34 -88 Q0 -74 36 -92 M-20 -116 Q2 -106 20 -118" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="6" stroke-linecap="round"/>`;
    case 'halo':
      return `<path ${f} d="M0 -84 C-46 -86 -58 -48 -54 -20 C-52 0 -64 20 -56 46 C-40 54 -20 44 0 46 C20 44 40 54 56 46 C64 20 52 0 54 -20 C58 -48 46 -86 0 -84Z"/>`;
    case 'mohawk':
      return `<path ${f} d="M0 -82 C-42 -82 -48 -46 -44 -14 C-40 2 -26 6 0 6 C26 6 40 2 44 -14 C48 -46 42 -82 0 -82Z"/><path ${f} d="M-22 -74 L-40 -106 L-20 -102 L-22 -134 L-4 -114 L6 -146 L16 -114 L34 -130 L28 -100 L46 -100 L24 -74Z"/><path d="M-14 -84 L-20 -104 M0 -86 L2 -122 M14 -84 L22 -108" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/>`;
    case 'tidal':
      return `<path ${f} d="M0 -84 C-46 -86 -58 -48 -54 -20 C-52 0 -68 10 -62 32 C-58 48 -70 56 -60 76 C-46 88 -34 74 -26 82 C-12 90 12 90 26 82 C34 74 46 88 60 76 C70 56 58 48 62 32 C68 10 52 0 54 -20 C58 -48 46 -86 0 -84Z"/><path ${f} d="M-50 -46 C-66 -112 -8 -152 40 -128 C74 -110 70 -70 44 -74 C54 -86 44 -102 26 -98 C36 -86 26 -72 8 -76Z"/><path d="M-34 -84 C-24 -114 8 -128 34 -116 M48 -104 C62 -96 60 -80 50 -78" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="7" stroke-linecap="round"/>`;
    case 'cloud':
      return `<g ${f}><circle cx="0" cy="-104" r="34"/><circle cx="-38" cy="-92" r="32"/><circle cx="38" cy="-92" r="32"/><circle cx="-64" cy="-56" r="32"/><circle cx="64" cy="-56" r="32"/><circle cx="-62" cy="-16" r="28"/><circle cx="62" cy="-16" r="28"/><circle cx="-42" cy="12" r="22"/><circle cx="42" cy="12" r="22"/><circle cx="0" cy="-40" r="60"/></g><path d="M-54 -96 A22 22 0 0 1 -34 -112 M-10 -124 A24 24 0 0 1 14 -126" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="7" stroke-linecap="round"/>`;
    case 'bob':
      return `<path ${f} d="M0 -84 C-48 -86 -60 -46 -58 -16 C-57 2 -60 14 -52 20 C-36 26 -20 14 0 14 C20 14 36 26 52 20 C60 14 57 2 58 -16 C60 -46 48 -86 0 -84Z"/>`;
    case 'pigtails':
      return `<path ${f} d="M0 -82 C-44 -82 -52 -46 -48 -14 C-46 4 -30 10 0 10 C30 10 46 4 48 -14 C52 -46 44 -82 0 -82Z"/><path ${f} d="M-42 -36 C-78 -46 -90 -8 -80 20 C-76 38 -86 50 -72 64 C-54 58 -48 36 -50 14 C-52 -6 -38 -16 -42 -36Z"/><path ${f} d="M42 -36 C78 -46 90 -8 80 20 C76 38 86 50 72 64 C54 58 48 36 50 14 C52 -6 38 -16 42 -36Z"/>`;
    case 'updo':
      return `<path ${f} d="M0 -80 C-44 -82 -52 -44 -46 -10 C-52 18 -42 40 -56 62 C-34 60 -26 34 -28 6 L28 6 C26 34 34 60 56 62 C42 40 52 18 46 -10 C52 -44 44 -82 0 -80Z"/><path ${f} d="M-22 -76 C-44 -106 -12 -132 14 -120 C38 -108 32 -78 14 -72Z"/>`;
    case 'wild':
      return `<path ${f} d="M0 -84 L-20 -116 L-26 -84 L-58 -104 L-50 -66 L-86 -70 L-60 -40 L-92 -22 L-58 -14 L-82 18 L-48 12 L-58 52 L-26 26 L26 26 L58 52 L48 12 L82 18 L58 -14 L92 -22 L60 -40 L86 -70 L50 -66 L58 -104 L26 -84 L20 -116Z"/>`;
    default:
      return `<path ${f} d="M0 -80 C-42 -82 -50 -48 -46 -22 C-44 -12 44 -12 46 -22 C50 -48 42 -82 0 -80Z"/>`;
  }
}

function hairFront(style, c) {
  const f = `fill="${c}"`;
  const shine = `<path d="M-24 -66 Q-6 -76 14 -72" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="5" stroke-linecap="round"/>`;
  switch (style) {
    case 'ponytail':
    case 'waves':
    case 'tidal':
      return `<path ${f} d="M-43 -22 C-50 -62 -28 -84 2 -84 C32 -84 50 -60 43 -22 C39 -36 34 -51 22 -60 C6 -57 -20 -58 -32 -50 C-38 -42 -41 -32 -43 -22Z"/>${shine}`;
    case 'halo':
      return `<path ${f} d="M-43 -20 C-50 -62 -28 -84 0 -84 C28 -84 50 -62 43 -20 C40 -40 28 -56 0 -65 C-28 -56 -40 -40 -43 -20Z"/><g ${f} stroke="#0002" stroke-width="2">${[-4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => `<ellipse cx="${i * 11.5}" cy="${-82 + i * i * 1.9}" rx="10" ry="8" transform="rotate(${i * 13 + (i % 2 ? 24 : -24)} ${i * 11.5} ${-82 + i * i * 1.9})"/>`).join('')}</g>`;
    case 'cloud':
    case 'curls':
      return `<g ${f}><circle cx="-37" cy="-52" r="12"/><circle cx="-22" cy="-67" r="14"/><circle cx="0" cy="-70" r="15"/><circle cx="22" cy="-67" r="14"/><circle cx="37" cy="-52" r="12"/></g>${shine}`;
    case 'buns':
    case 'bob':
    case 'swirl':
    case 'mohawk':
      return `<path ${f} d="M-43 -20 C-50 -62 -28 -84 0 -84 C30 -84 50 -62 43 -20 C40 -40 34 -52 24 -54 L-26 -54 C-36 -50 -40 -38 -43 -20Z"/>${shine}`;
    case 'pigtails':
      return `<path ${f} d="M-43 -20 C-50 -62 -28 -84 0 -84 C28 -84 50 -62 43 -20 C40 -40 28 -56 0 -65 C-28 -56 -40 -40 -43 -20Z"/>${shine}`;
    case 'braid':
      return `<path ${f} d="M-43 -20 C-50 -62 -28 -84 0 -84 C30 -84 50 -62 43 -20 C40 -40 34 -52 24 -54 L-26 -54 C-36 -50 -40 -38 -43 -20Z"/>${shine}
      <g ${f}><ellipse cx="42" cy="4" rx="11" ry="12"/><ellipse cx="45" cy="21" rx="11" ry="12"/><ellipse cx="46" cy="38" rx="10" ry="12"/><ellipse cx="45" cy="54" rx="9" ry="11"/><path d="M39 66 Q46 90 54 66Z"/></g>
      <rect x="37" y="60" width="16" height="7" rx="3.5" fill="#ffd45e"/>`;
    case 'updo':
      return `<path ${f} d="M-43 -18 C-52 -62 -26 -84 2 -84 C34 -84 50 -58 43 -18 C40 -40 26 -56 4 -64 C-14 -56 -36 -46 -43 -18Z"/><path d="M-8 -84 C-24 -100 -6 -116 10 -108" fill="none" stroke="#b9a2e6" stroke-width="4" stroke-linecap="round"/>`;
    case 'wild':
      return `<path ${f} d="M-44 -14 C-54 -62 -26 -86 2 -86 C34 -86 52 -58 44 -14 L34 -44 L22 -34 L12 -58 L-4 -42 L-16 -60 L-26 -36 L-36 -46Z"/>`;
    default:
      return `<path ${f} d="M-43 -28 C-52 -64 -26 -86 4 -84 C34 -84 50 -60 43 -28 C38 -42 34 -50 28 -54 C14 -50 6 -60 -4 -56 C-14 -48 -30 -54 -36 -46Z"/>${shine}`;
  }
}

function crown(kind) {
  if (kind === 'princess')
    return `<path d="M-24 -76 L-27 -98 L-13 -87 L0 -106 L13 -87 L27 -98 L24 -76 Q0 -84 -24 -76Z" fill="#ffd45e"/><circle cx="0" cy="-106" r="5" fill="#fff4f8"/><circle cx="-27" cy="-98" r="4" fill="#fff4f8"/><circle cx="27" cy="-98" r="4" fill="#fff4f8"/><circle cx="0" cy="-88" r="4.5" fill="#ff5d7e"/>`;
  // The crown of the Reef Games. It is much too big, and somebody lives in it.
  if (kind === 'champ')
    return `<path d="M-46 -66 L-60 -134 L-34 -108 L-22 -150 L0 -112 L22 -150 L34 -108 L60 -134 L46 -66 Q0 -84 -46 -66Z" fill="#ffc93d" stroke="#d9942a" stroke-width="4" stroke-linejoin="round"/><path d="M-46 -66 Q0 -84 46 -66 L44 -80 Q0 -98 -44 -80Z" fill="#e8608a"/><circle cx="-60" cy="-136" r="8" fill="#7fe0c3"/><circle cx="60" cy="-136" r="8" fill="#7fe0c3"/><circle cx="-22" cy="-152" r="7" fill="#fff4f8"/><circle cx="22" cy="-152" r="7" fill="#fff4f8"/><circle cx="0" cy="-86" r="7" fill="#7fe0c3"/><circle cx="-24" cy="-82" r="5" fill="#fff4f8"/><circle cx="24" cy="-82" r="5" fill="#fff4f8"/><path d="M-19 -124 C-19 -142 19 -142 19 -124 C19 -110 -19 -110 -19 -124Z" fill="#ff6f59"/><path d="M-18 -128 q-12 -4 -14 -14 M18 -128 q12 -4 14 -14 M-7 -136 v-9 M7 -136 v-9" fill="none" stroke="#ff6f59" stroke-width="5" stroke-linecap="round"/><circle cx="-7" cy="-147" r="5.500" fill="#fff"/><circle cx="7" cy="-147" r="5.500" fill="#fff"/><circle cx="-6" cy="-147" r="2.500" fill="#2a1838"/><circle cx="8" cy="-147" r="2.500" fill="#2a1838"/><path d="M-6 -121 q6 5 12 0" stroke="#2a1838" stroke-width="2.500" fill="none" stroke-linecap="round"/>`;
  if (kind === 'king')
    return `<path d="M-34 -72 L-40 -110 L-20 -92 L0 -118 L20 -92 L40 -110 L34 -72 Q0 -84 -34 -72Z" fill="#f2b92e"/><circle cx="0" cy="-118" r="6" fill="#ff6f59"/><circle cx="-40" cy="-110" r="5" fill="#ff6f59"/><circle cx="40" cy="-110" r="5" fill="#ff6f59"/><path d="M-32 -80 Q0 -92 32 -80" fill="none" stroke="#b97a10" stroke-width="4"/>`;
  if (kind === 'bonnet')
    return `<path d="M-44 -46 C-60 -96 -22 -116 0 -114 C22 -116 60 -96 44 -46 C30 -78 -30 -78 -44 -46Z" fill="#fff1d6"/><path d="M-44 -54 C-30 -86 30 -86 44 -54" fill="none" stroke="#6b5bd6" stroke-width="7"/><path d="M0 -122 C-18 -136 -30 -118 -4 -110 C-10 -96 14 -96 6 -110 C32 -118 18 -136 0 -122Z" fill="#ff8fab"/>`;
  if (kind === 'sleuth')
    return `<path d="M-50 -58 C-52 -108 -18 -116 0 -116 C18 -116 52 -108 50 -58 C28 -72 -28 -72 -50 -58Z" fill="#b08a55"/><path d="M-18 -114 C-24 -96 -26 -80 -24 -66 M18 -114 C24 -96 26 -80 24 -66 M-48 -84 C-20 -96 20 -96 48 -84" fill="none" stroke="#7a5a2e" stroke-width="4"/><path d="M-54 -58 C-62 -46 -40 -48 -30 -62 M54 -58 C62 -46 40 -48 30 -62" fill="#8a6a3a"/><circle cx="0" cy="-117" r="6" fill="#7a5a2e"/>`;
  if (kind === 'apprentice')
    return `<path d="M-62 -62 C-40 -80 40 -80 62 -62 C40 -52 -40 -52 -62 -62Z" fill="#4a2a75"/><path d="M-36 -70 C-22 -110 -8 -132 34 -146 C22 -128 30 -100 36 -70 C16 -78 -16 -78 -36 -70Z" fill="#5d3789"/><path d="M-37 -70 C-16 -79 16 -79 37 -70 L34 -82 C16 -90 -14 -90 -32 -82Z" fill="#ffd45e"/><path d="M6 -112 l3 7 l8 1 l-6 5 l2 8 l-7 -4 l-7 4 l2 -8 l-6 -5 l8 -1z" fill="#ffd45e"/>`;
  if (kind === 'sailor')
    return `<path d="M-46 -78 C-62 -108 -30 -122 2 -120 C36 -122 62 -106 46 -78 C24 -88 -24 -88 -46 -78Z" fill="#fff"/><path d="M-46 -80 C-22 -90 22 -90 46 -80 L44 -62 C22 -72 -22 -72 -44 -62Z" fill="#23264f"/><path d="M40 -68 L58 -46 L46 -48 L42 -36 L34 -64Z" fill="#23264f"/><path d="M0 -84 v14 M-6 -78 h12 M-8 -74 q8 9 16 0" stroke="#ffd45e" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  if (kind === 'moon')
    return `<path d="M-30 -62 Q0 -76 30 -62" fill="none" stroke="#f6d77a" stroke-width="4"/><path d="M-9 -76 A11 11 0 1 0 9 -76 A9 9 0 0 1 -9 -76Z" fill="#f6d77a"/>`;
  return '';
}

const mix = (a, b, k) => a + (b - a) * k;
// Eyebrows match the hair, only a little darker, so that they show on any skin.
const brow = (c) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round(mix(parseInt((c || '#2a1838').slice(i, i + 2), 16), [42, 24, 56][(i - 1) / 2], 0.24))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const ease = (k) => k * k * (3 - 2 * k);

export class Merfolk {
  constructor(look, { flip = false, mood = 'smile' } = {}) {
    this.look = look;
    this.id = 'mf' + ++uid;
    this.flip = flip;
    this.mode = 'float';
    this.phase = Math.random() * 6;
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('viewBox', '-140 -396 280 426');
    this.svg.setAttribute('class', 'puppet merfolk');
    this.svg.setAttribute('aria-hidden', 'true');
    this.draw();
    this.setMood(mood);
    this.update(0);
  }

  draw() {
    const L = this.look,
      id = this.id,
      w = L.wide || 1;
    const top = L.gown || L.top || L.tail;
    const ink = '#2a1838';
    const sh = 28 * w,
      hip = 30 * (1 + (w - 1) * 0.6),
      waist = 20 * w;
    const pearls = L.necklace
      ? Array.from({ length: 9 }, (_, i) => {
          const a = (i - 4) / 4;
          return `<circle cx="${a * 17}" cy="${-72 + 9 * (1 - a * a)}" r="3" fill="#fff4f8" stroke="#d9b7c9" stroke-width=".8"/>`;
        }).join('')
      : '';
    const eye = (x) =>
      `<g transform="translate(${x} -33)"><g data-p="eye"><ellipse rx="7.5" ry="10" fill="#fff" stroke="none"/><ellipse cy="1" rx="6" ry="8.4" fill="${L.eye || ink}" stroke="none"/><ellipse cy="2" rx="3.4" ry="5" fill="${ink}" stroke="none"/><circle cx="2" cy="-3" r="2.5" fill="#fff" stroke="none"/></g><path data-p="lid" visibility="hidden" d="M-8 -1 Q0 8 8 -1" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>${L.lashes ? `<path d="M${x < 0 ? -7 : 7} -6 l${x < 0 ? -6 : 6} -5 M${x < 0 ? -4 : 4} -9 l${x < 0 ? -4 : 4} -6" stroke="${ink}" stroke-width="2.4" stroke-linecap="round"/>` : ''}</g>`;
    const browY = L.brows === 'angry' ? ['M-26 -52 L-10 -45', 'M26 -52 L10 -45'] : ['M-25 -47 Q-18 -52 -10 -48', 'M25 -47 Q18 -52 10 -48'];
    const arm = (s) =>
      `<g data-p="arm${s}"><path data-p="armp${s}" fill="none" stroke="${L.sleeve || L.skin}" stroke-width="${11 * Math.sqrt(w)}" stroke-linecap="round" stroke-linejoin="round"/>${sleeve(L.hands) ? `<path data-p="slv${s}" fill="none" stroke="${sleeve(L.hands)}" stroke-width="13.5" stroke-linecap="round"/>` : ''}<g data-p="hand${s}"><path d="M-5 -2 C-8 8 -7 19 0 22 C7 19 8 8 5 -2Z" fill="${L.skin}"/><path d="M${s === 'L' ? 4 : -4} 3 q${s === 'L' ? 8 : -8} 3 ${s === 'L' ? 6 : -6} 9" fill="none" stroke="${L.skin}" stroke-width="4.5" stroke-linecap="round"/>${drawGlove(L.hands, L, s === 'L' ? -1 : 1)}</g></g>`;
    const inner = `
      <g data-p="hb">${hairBack(L.style, L.hair)}${L.horns ? `<path d="M-26 -72 C-44 -84 -44 -104 -34 -116 C-32 -100 -22 -92 -12 -82Z M26 -72 C44 -84 44 -104 34 -116 C32 -100 22 -92 12 -82Z" fill="#f2c14e"/>` : ''}</g>
      <g data-p="back">${drawThing(L.back, L)}</g>
      <g data-p="waist">${inFront(L.waist) ? '' : drawThing(L.waist, L)}</g>
      <path data-p="spikes" fill="${L.trim}"/>
      <g data-p="fluke"><g data-p="lobeL">${fin(L.fin, L)}</g><g data-p="lobeR"><g transform="scale(-1 1)">${fin(L.fin, L)}</g></g></g>
      <path data-p="tail" fill="${L.tail}"/>
      ${L.pattern === 'rainbow' ? `<defs><linearGradient id="rb${id}" gradientUnits="userSpaceOnUse" x1="0" y1="-150" x2="0" y2="10">${['#f0453a', '#ff9330', '#ffe14d', '#4cd964', '#3fa9ff', '#b06bff'].map((c, i) => `<stop offset="${i / 5}" stop-color="${c}"/>`).join('')}</linearGradient></defs>` : ''}
      <path data-p="scales" fill="none" stroke="${L.pattern === 'rainbow' ? `url(#rb${id})` : L.trim}" stroke-width="${{ spots: 8, stripes: 5, stars: 3.4, hearts: 6.5, zigzag: 4.5, rainbow: 5.5 }[L.pattern] || 2.6}" stroke-linecap="round" stroke-opacity="${L.pattern === 'rainbow' ? 1 : 0.75}"/>
      ${L.gown ? `<path data-p="gown" fill="${L.gown}"/><path data-p="hem" fill="none" stroke="${L.gownTrim}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      <g data-p="torso">
        <path d="M-8 -78 L-8 -96 L8 -96 L8 -78Z" fill="${L.skin}"/>
        <path d="M${-hip} 4 C${-hip} -14 ${-waist} -22 ${-waist} -36 C${-waist} -50 ${-sh} -56 ${-sh} -68 C${-sh} -78 -14 -80 -8 -82 L8 -82 C14 -80 ${sh} -78 ${sh} -68 C${sh} -56 ${waist} -50 ${waist} -36 C${waist} -22 ${hip} -14 ${hip} 4 Q0 14 ${-hip} 4Z" fill="${L.skin}"/>
        <path d="M${-hip} 4 C${-hip} -14 ${-waist} -22 ${-waist} -36 C${-waist} -50 ${-sh + 4} -56 ${-sh + 6} -76 C-14 -62 14 -62 ${sh - 6} -76 C${sh - 4} -56 ${waist} -50 ${waist} -36 C${waist} -22 ${hip} -14 ${hip} 4 Q0 14 ${-hip} 4Z" fill="${top}"/>
        ${L.gown ? `<path d="M${-waist} -36 Q0 -28 ${waist} -36" stroke="${L.gownTrim}" stroke-width="5" fill="none"/>` : `<path d="M${-hip + 1} 1 q7.5 9 15 1 q7.5 9 15 1 q7.5 8 15 -1 q7.5 7 14 -1" stroke="${L.trim}" stroke-width="4" fill="none" stroke-linecap="round"/>`}
        ${L.sash ? `<path d="M${-sh + 4} -72 L${hip - 4} -4 L${hip} -14 L${-sh + 18} -76Z" fill="${L.sash}"/>` : ''}
        ${!L.gown && !L.top ? `<path d="M-15 -56 q7.5 7 15 0 q7.5 7 15 0 M-15 -45 q7.5 7 15 0 q7.5 7 15 0" stroke="${L.trim}" stroke-width="2.4" stroke-opacity=".8" fill="none" stroke-linecap="round"/>` : ''}
        ${pearls}
      </g>
      <g data-p="belt">${inFront(L.waist) ? drawThing(L.waist, L) : ''}</g>
      ${arm('L')}${arm('R')}
      <g data-p="head">
        ${drawThing(L.ears, L)}
        <path d="M-40 -30 C-54 -42 -62 -36 -64 -26 C-58 -24 -58 -18 -60 -12 C-50 -10 -42 -16 -38 -22Z M40 -30 C54 -42 62 -36 64 -26 C58 -24 58 -18 60 -12 C50 -10 42 -16 38 -22Z" fill="${L.trim}"/>
        <path d="M0 4 C-24 4 -42 -14 -42 -38 C-42 -62 -24 -76 0 -76 C24 -76 42 -62 42 -38 C42 -14 24 4 0 4Z" fill="${L.skin}"/>
        ${eye(-17)}${eye(17)}
        <path data-p="brow" d="${browY.join(' ')}" fill="none" stroke="${L.beard ? '#cfe3da' : brow(L.hair)}" stroke-width="3.6" stroke-linecap="round"/>
        <ellipse cx="-27" cy="-18" rx="7" ry="4.5" fill="#ff6f7d" opacity=".4" stroke="none"/><ellipse cx="27" cy="-18" rx="7" ry="4.5" fill="#ff6f7d" opacity=".4" stroke="none"/>
        ${L.beard ? `<path d="M-42 -30 C-46 10 -30 46 0 58 C30 46 46 10 42 -30 C34 -20 24 -24 0 -25 C-24 -24 -34 -20 -42 -30Z" fill="${L.hair}"/><path d="M-18 14 Q-12 32 -4 42 M18 14 Q12 32 4 42 M0 10 V34" stroke="#b9d6ca" stroke-width="3" fill="none" stroke-linecap="round"/>` : ''}
        <g data-p="extra">${L.freckles ? `<path d="M-31 -24 h0 M-25 -21 h0 M-20 -25 h0 M31 -24 h0 M25 -21 h0 M20 -25 h0" stroke="#a8603c" stroke-opacity=".75" stroke-width="3.4" stroke-linecap="round"/>` : ''}${L.glasses && !L.face ? `<path d="M-3 -34 Q0 -38 3 -34 M-31 -36 L-40 -40 M31 -36 L40 -40" fill="none" stroke="#c23a50" stroke-width="3.4" stroke-linecap="round"/><circle cx="-17" cy="-33" r="14" fill="#fff" fill-opacity=".16" stroke="#c23a50" stroke-width="3.4"/><circle cx="17" cy="-33" r="14" fill="#fff" fill-opacity=".16" stroke="#c23a50" stroke-width="3.4"/>` : ''}</g>
        <g data-p="mouth"></g>
        <g data-p="hf">${hairFront(L.style, L.hair)}</g>
        ${drawThing(L.face, L)}
        ${L.champ ? crown('champ') : drawThing(L.hat, L) || crown(L.crown)}
      </g>`;
    // The white edge comes from a fatter copy behind her. That works for shapes, but arms are thick lines, so they need a fatter line of their own.
    const armW = 11 * Math.sqrt(w) + 9,
      armE = (s) =>
        `<path data-p="arme${s}" stroke-width="${armW}"/><g data-p="hande${s}"><path d="M${s === 'L' ? 4 : -4} 3 q${s === 'L' ? 8 : -8} 3 ${s === 'L' ? 6 : -6} 9" stroke-width="13.5"/></g>`;
    const edge = `<g fill="none" stroke="#fff6f0" stroke-linecap="round" stroke-linejoin="round">${armE('L')}${armE('R')}${L.gown ? '<path data-p="heme" stroke-width="14"/>' : ''}</g>`;
    this.svg.innerHTML = `
      <ellipse data-p="shadow" cx="0" cy="6" rx="60" ry="8" fill="#0b1033" opacity=".18"/>
      <g ${this.flip ? 'transform="scale(-1 1)"' : ''}>
        <use href="#${id}" stroke="#fff6f0" stroke-width="9" stroke-linejoin="round"/>
        ${edge}
        <g id="${id}">${inner}</g>
      </g>`;
    this.p = {};
    this.svg.querySelectorAll('[data-p]').forEach((n) => (this.p[n.dataset.p] = n));
    this.eyes = this.svg.querySelectorAll('[data-p=eye]');
    this.lids = this.svg.querySelectorAll('[data-p=lid]');
  }

  // New pieces lie in a heap until somebody puts them in place, so that happens right away: in the middle of the same move.
  setLook(look) {
    this.look = look;
    const m = this.mood;
    this.draw();
    this.mood = null;
    this.setMood(m);
    this._eye = this._sh = this._bow = undefined;
    this.update(this.t || 0);
  }
  setMood(m) {
    if (m !== this.mood) {
      this.mood = m;
      this.p.mouth.innerHTML = mouths[m] || mouths.smile;
    }
  }
  setMode(m) {
    this.mode = m;
  }

  pose(t) {
    const T = t + this.phase;
    if (this.mode === 'dance') {
      // Standing on her tail, hopping side to side; hips sway; hands wave like little fins.
      const b = t * 2.1,
        n = Math.floor(b),
        p = b - n,
        s = n % 2 ? -1 : 1;
      const k = ease(clamp(p / 0.55));
      const fx = mix(-s * 20, s * 20, k);
      const fy = -22 * Math.sin(Math.PI * clamp(p / 0.55));
      const land = p > 0.55 ? Math.sin(Math.PI * clamp((p - 0.55) / 0.45)) : 0;
      const sway = 23 * Math.sin(Math.PI * (b - 0.2)) * -1;
      const flap = Math.sin(Math.PI * 4 * b);
      return {
        fx,
        fy,
        foot: 0,
        spread: 80 - 16 * Math.sin(Math.PI * clamp(p / 0.55)) + land * 6,
        hx: fx * 0.7 + sway,
        hy: -150 + fy * 0.9 + land * 9,
        lean: -sway * 0.62,
        head: sway * 0.42,
        hair: Math.sin(Math.PI * (b - 0.45)) * 5,
        aL: 30,
        fL: 16,
        hL: 88 + flap * 30,
        aR: 30,
        fR: 16,
        hR: 88 + flap * 30,
        curl: 0,
      };
    }
    if (this.mode === 'bow') {
      return {
        fx: 0,
        fy: 0,
        foot: 0,
        spread: 82,
        hx: 0,
        hy: -143,
        lean: 7,
        head: 14,
        hair: 3,
        aL: 42,
        fL: 60,
        hL: 60,
        aR: 42,
        fR: 60,
        hR: 60,
        curl: 0,
      };
    }
    // One dance move at a time, for the choreography puzzles.
    if (this.mode === 'stand' || this.mode === 'sway' || this.mode === 'flap') {
      const b = t * 2.6,
        w = this.mode === 'sway' ? 24 * Math.sin(Math.PI * b) : 2 * Math.sin(t * 2),
        q = this.mode === 'flap' ? Math.sin(Math.PI * 5 * b) * 34 : Math.sin(t * 2.5) * 4;
      return {
        fx: 0,
        fy: 0,
        foot: 0,
        spread: 80,
        hx: w,
        hy: -150,
        lean: -w * 0.62,
        head: w * 0.42,
        hair: -w * 0.2,
        aL: this.mode === 'flap' ? 52 : 28,
        fL: this.mode === 'flap' ? 34 : 16,
        hL: 84 + q,
        aR: this.mode === 'flap' ? 52 : 28,
        fR: this.mode === 'flap' ? 34 : 16,
        hR: 84 + q,
        curl: 0,
      };
    }
    const f = Math.sin(T * 1.5),
      g = Math.sin(T * 1.5 - 1);
    if (this.mode === 'swim') {
      const q = Math.sin(T * 5),
        r = Math.sin(T * 5 - 1.2);
      return {
        fx: -66 + r * 12,
        fy: -34 + q * 14,
        foot: 48 + r * 14,
        spread: 40,
        hx: -8,
        hy: -146 + q * 3,
        lean: 16,
        head: -9,
        hair: -9 + r * 4,
        aL: 26 + q * 14,
        fL: 40 + q * 18,
        hL: 40,
        aR: 60 + q * 14,
        fR: 76 + r * 14,
        hR: 80,
        curl: 1,
      };
    }
    const talk = this.talking ? Math.sin(T * 7) : 0;
    const base = {
      fx: -30 + g * 9,
      fy: -30 + f * 5,
      foot: 26 + g * 9,
      spread: 44,
      hx: 0,
      hy: -164 + f * 5,
      lean: f * 1.4,
      head: g * 2.2 + talk * 2.5,
      hair: g * 2.4,
      aL: 20 + f * 3,
      fL: 26 + g * 5,
      hL: 30,
      aR: 20 - f * 3,
      fR: 26 - g * 5,
      hR: 30,
      curl: 1,
    };
    if (this.talking) Object.assign(base, { aR: 30 + talk * 5, fR: 108 + talk * 14, hR: 120 + talk * 22 });
    if (this.mode === 'cheer') Object.assign(base, { aL: 118 + f * 10, fL: 150, hL: 160, aR: 118 - f * 10, fR: 150, hR: 160 });
    if (this.mode === 'hold') Object.assign(base, { aL: 34, fL: 146, hL: 150, aR: 34, fR: 146, hR: 150 });
    return base;
  }

  // smooth: from one mode to the next, she moves instead of jumping. Only on a stage, not for pictures of a single moment.
  blend(t) {
    const o = this.pose(t);
    if (!this.smooth) return o;
    if (this.mode !== this._mode) {
      this._from = this._mode && this._last;
      this._at = t;
      this._mode = this.mode;
    }
    const k = (t - this._at) / 0.5;
    if (!this._from || k < 0 || k >= 1) this._from = null;
    else for (const i in o) if (i in this._from) o[i] = mix(this._from[i], o[i], ease(k));
    return (this._last = o);
  }
  update(t) {
    this.t = t;
    const o = this.blend(t),
      P = this.p,
      w = this.look.wide || 1;
    // awake: her eyes stay open, for pictures that stand still. A new puppet starts with open eyes, too.
    const blinkT = (t + this.phase) % 3.7;
    const bow = this.mode === 'bow' && !this._from;
    if (bow !== this._bow) {
      this._bow = bow;
      this.lids.forEach((e) => e.setAttribute('visibility', bow ? 'visible' : 'hidden'));
    }
    const eyeS = bow ? 0 : blinkT < 0.13 && t > 0 && !this.awake ? 0.12 : 1;
    if (eyeS !== this._eye) {
      this._eye = eyeS;
      this.eyes.forEach((e) => e.setAttribute('transform', `scale(1 ${eyeS})`));
    }

    // Tail: a bezier spine with a width profile.
    const a = o.foot * D,
      ln = o.lean * D;
    const p0 = [o.hx, o.hy],
      p3 = [o.fx, o.fy - 6];
    const p1 = [o.hx - Math.sin(ln) * 46 + 16 * o.curl, o.hy + 52];
    const p2 = [p3[0] + Math.sin(a) * 44, p3[1] - Math.cos(a) * 44];
    const hip = 30 * (1 + (w - 1) * 0.6),
      N = 12,
      L = [],
      R = [],
      C = [];
    for (let i = 0; i <= N; i++) {
      const k = i / N,
        u = 1 - k;
      const x = u * u * u * p0[0] + 3 * u * u * k * p1[0] + 3 * u * k * k * p2[0] + k * k * k * p3[0];
      const y = u * u * u * p0[1] + 3 * u * u * k * p1[1] + 3 * u * k * k * p2[1] + k * k * k * p3[1];
      const dx = 3 * u * u * (p1[0] - p0[0]) + 6 * u * k * (p2[0] - p1[0]) + 3 * k * k * (p3[0] - p2[0]);
      const dy = 3 * u * u * (p1[1] - p0[1]) + 6 * u * k * (p2[1] - p1[1]) + 3 * k * k * (p3[1] - p2[1]);
      const m = Math.hypot(dx, dy) || 1,
        nx = -dy / m,
        ny = dx / m;
      const wd = mix(hip, 7, Math.pow(k, 0.86)) + 5 * Math.sin(Math.PI * Math.min(1, k * 2.2));
      L.push([x + nx * wd, y + ny * wd]);
      R.push([x - nx * wd, y - ny * wd]);
      C.push([x, y, nx, ny, wd, dx / m, dy / m]);
    }
    const f1 = (n) => n.toFixed(1);
    const line = (pts) => pts.map((p) => f1(p[0]) + ' ' + f1(p[1])).join(' L');
    P.tail.setAttribute('d', `M${line(L)} L${line(R.slice().reverse())}Z`);
    let sc = '';
    const pat = this.look.pattern;
    for (let i = 1; i < N - 1; i++) {
      const [x, y, nx, ny, wd, tx, ty] = C[i];
      if (pat === 'plain') break;
      if (pat === 'stripes') {
        const v = wd - 5;
        if (i % 2) sc += `M${f1(x + nx * v)} ${f1(y + ny * v)}Q${f1(x + tx * 11)} ${f1(y + ty * 11)} ${f1(x - nx * v)} ${f1(y - ny * v)}`;
        continue;
      }
      if (pat === 'zigzag') {
        const v = wd - 4,
          n = i < 5 ? 6 : 4;
        if (i % 2)
          for (let e = 0; e <= n; e++) {
            const q = -1 + (2 * e) / n,
              up = e % 2 ? 6 : -5;
            sc += `${e ? 'L' : 'M'}${f1(x + nx * v * q + tx * up)} ${f1(y + ny * v * q + ty * up)}`;
          }
        continue;
      }
      if (pat === 'hearts') {
        for (const q of i > 7 ? [0] : i % 2 ? [-0.5, 0.5] : [0]) {
          const X = x + nx * wd * q,
            Y = y + ny * wd * q,
            r = i > 7 ? 2.4 : 3.6;
          sc += `M${f1(X - r)} ${f1(Y - r)}L${f1(X)} ${f1(Y + r)}L${f1(X + r)} ${f1(Y - r)}`;
        }
        continue;
      }
      if (pat === 'spots' || pat === 'stars') {
        for (const q of i > 7 ? [0] : i % 2 ? [-0.55, 0.55] : [0]) {
          const X = x + nx * wd * q,
            Y = y + ny * wd * q;
          if (pat === 'spots') sc += `M${f1(X)} ${f1(Y)}h0`;
          else
            for (let e = 0; e < 3; e++) {
              const g = (e * Math.PI) / 3 + 0.5,
                r = i > 7 ? 3.4 : 5.2;
              sc += `M${f1(X - Math.cos(g) * r)} ${f1(Y - Math.sin(g) * r)}L${f1(X + Math.cos(g) * r)} ${f1(Y + Math.sin(g) * r)}`;
            }
        }
        continue;
      }
      const cnt = i < 4 ? 3 : i < 8 ? 2 : 1,
        ww = wd * 0.82,
        off = i % 2 ? 0 : 0.12;
      for (let j = 0; j < cnt; j++) {
        const s0 = -1 + (2 * j) / cnt + off * (j === 0 ? 1 : 0),
          s1 = -1 + (2 * (j + 1)) / cnt - off * (j === cnt - 1 ? 1 : 0),
          sm = (s0 + s1) / 2;
        sc += `M${f1(x + nx * ww * s0)} ${f1(y + ny * ww * s0)}Q${f1(x + nx * ww * sm + tx * 9)} ${f1(y + ny * ww * sm + ty * 9)} ${f1(x + nx * ww * s1)} ${f1(y + ny * ww * s1)}`;
      }
    }
    P.scales.setAttribute('d', sc);
    if (this.look.spikes) {
      let sp = '';
      for (let i = 1; i < N - 1; i += 2) {
        const [x, y, nx, ny, wd, tx, ty] = C[i],
          s = 1;
        sp += `M${f1(x + s * nx * (wd - 2) - tx * 8)} ${f1(y + s * ny * (wd - 2) - ty * 8)}L${f1(x + s * nx * (wd + 13) + tx * 5)} ${f1(y + s * ny * (wd + 13) + ty * 5)}L${f1(x + s * nx * (wd - 2) + tx * 9)} ${f1(y + s * ny * (wd - 2) + ty * 9)}Z`;
      }
      P.spikes.setAttribute('d', sp);
    }
    if (this.look.gown) {
      const g = 8,
        sw = (i) => Math.sin(t * 2 + i) * 3;
      const [x, y, nx, ny, wd] = C[g],
        fl = wd + 32;
      const l = [x + nx * fl, y + ny * fl],
        r = [x - nx * fl, y - ny * fl];
      const [mx, my, mnx, mny, mw] = C[4];
      P.gown.setAttribute(
        'd',
        `M${f1(L[0][0])} ${f1(L[0][1])} Q${f1(mx + mnx * mw)} ${f1(my + mny * mw)} ${f1(l[0] + sw(0))} ${f1(l[1])} Q${f1(x)} ${f1(y + 22)} ${f1(r[0] + sw(2))} ${f1(r[1])} Q${f1(mx - mnx * mw)} ${f1(my - mny * mw)} ${f1(R[0][0])} ${f1(R[0][1])}Z`,
      );
      const hd = `M${f1(l[0] + sw(0))} ${f1(l[1])} Q${f1(x)} ${f1(y + 22)} ${f1(r[0] + sw(2))} ${f1(r[1])}`;
      P.hem.setAttribute('d', hd);
      P.heme.setAttribute('d', hd);
    }
    P.fluke.setAttribute('transform', `translate(${f1(p3[0])} ${f1(p3[1])}) rotate(${f1(o.foot)})`);
    const turn = o.whirl === undefined ? '' : `scale(${f1(o.whirl)} 1) `; // the fin going round like a rotor
    P.lobeL.setAttribute('transform', `${turn}rotate(${f1(o.spread)})`);
    P.lobeR.setAttribute('transform', `${turn}rotate(${f1(-o.spread)})`);

    // Torso, head and hair follow the hips.
    P.torso.setAttribute('transform', `translate(${f1(o.hx)} ${f1(o.hy)}) rotate(${f1(o.lean)})`);
    const at = (sway) => `translate(${f1(o.hx)} ${f1(o.hy)}) rotate(${f1(o.lean + Math.sin((t + this.phase) * 3) * sway)})`;
    if (this.look.back) P.back.setAttribute('transform', at(4));
    if (this.look.waist) {
      P.waist.setAttribute('transform', at(6));
      P.belt.setAttribute('transform', at(1));
    }
    const nk = [o.hx + Math.sin(ln) * 90, o.hy - Math.cos(ln) * 90];
    P.head.setAttribute('transform', `translate(${f1(nk[0])} ${f1(nk[1])}) rotate(${f1(o.lean * 0.4 + o.head)})`);
    P.hb.setAttribute('transform', `translate(${f1(nk[0])} ${f1(nk[1])}) rotate(${f1(o.lean * 0.4 + o.head + o.hair)})`);

    // Arms: angle 0 hangs straight down, positive swings outward.
    for (const s of ['L', 'R']) {
      const d = s === 'L' ? -1 : 1,
        sx = d * 25 * w,
        sy = -69;
      const X = o.hx + sx * Math.cos(ln) - sy * Math.sin(ln),
        Y = o.hy + sx * Math.sin(ln) + sy * Math.cos(ln);
      const au = o['a' + s] * D,
        af = o['f' + s] * D,
        l1 = 34,
        l2 = 30;
      const ex = X + d * Math.sin(au) * l1,
        ey = Y + Math.cos(au) * l1;
      const hx = ex + d * Math.sin(af) * l2,
        hy = ey + Math.cos(af) * l2;
      const ad = `M${f1(X)} ${f1(Y)} Q${f1(ex)} ${f1(ey)} ${f1(hx)} ${f1(hy)}`,
        ht = `translate(${f1(hx)} ${f1(hy)}) rotate(${f1(-d * o['h' + s])})`;
      P['armp' + s].setAttribute('d', ad);
      P['arme' + s].setAttribute('d', ad);
      P['hand' + s].setAttribute('transform', ht);
      P['hande' + s].setAttribute('transform', ht);
      if (P['slv' + s])
        P['slv' + s].setAttribute(
          'd',
          `M${f1((X + 2 * ex + hx) / 4)} ${f1((Y + 2 * ey + hy) / 4)} Q${f1((ex + hx) / 2)} ${f1((ey + hy) / 2)} ${f1(hx)} ${f1(hy)}`,
        );
    }
    if (this._sh !== o.fy) {
      this._sh = o.fy;
      P.shadow.setAttribute('cx', f1(o.fx * (this.flip ? -1 : 1)));
      P.shadow.setAttribute('rx', f1(58 + o.fy * 0.6));
    }
  }
}
// The part of her that goes into a round portrait: her head in the middle, and a little more room above it if there is something on it.
export const headView = (look) => (look?.hat ? '-94 -386 188 188' : look?.ears ? '-92 -380 184 184' : '-90 -372 180 180');
