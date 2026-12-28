// Doodles, portraits and control panel drawings for the submarine.
import { OBJ } from '../mystery/objects.js';
const K = '#2a1838',
  o = (w = 4) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
export const pic = (inner, vb = '0 0 100 100', cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${inner}</svg>`;
// Everyday things, borrowed from the detective agency's evidence room.
export const THINGS = ['duck', 'candle', 'sunhat', 'bell', 'cup', 'key', 'clock', 'balloon', 'broom', 'coin', 'plant', 'shell'];
export const NAME = {
  duck: 'duck',
  candle: 'candle',
  sunhat: 'hat',
  bell: 'bell',
  cup: 'cup',
  key: 'key',
  clock: 'clock',
  balloon: 'balloon',
  broom: 'broom',
  coin: 'coin',
  plant: 'plant',
  shell: 'shell',
};
export const thing = (k) => pic(OBJ[k], '0 0 100 100', 'th');

// 24 doodles: a body, and something on top of it. Easy to describe, and easy to mix up.
const BODY = [
  '<circle cx="50" cy="62" r="25"/>',
  '<path d="M50 34 L79 86 H21Z"/>',
  '<rect x="26" y="38" width="48" height="48" rx="4"/>',
  '<path d="M22 62 C30 36 58 36 70 60 L88 44 V82 L70 66 C58 90 30 88 22 62Z"/>',
  '<path d="M50 86 C10 62 24 32 50 50 C76 32 90 62 50 86Z"/>',
  '<path d="M24 86 V58 C24 30 76 30 76 58 V86 L63 76 L50 86 L37 76Z"/>',
];
const TOP = [
  '',
  `<path d="M30 33 H70 M38 33 V14 H62 V33" fill="${K}"/>`,
  '<path d="M42 34 L32 12 M58 34 L68 12"/><circle cx="31" cy="10" r="5"/><circle cx="69" cy="10" r="5"/>',
  '<path d="M34 32 q-4 -12 4 -20 M50 30 V8 M66 32 q4 -12 -4 -20"/>',
];
const FACE = [
  '<path d="M42 60 h.1 M58 60 h.1" stroke-width="8"/><path d="M42 71 Q50 78 58 71"/>',
  '<path d="M38 60 h8 M54 60 h8"/><circle cx="50" cy="72" r="3.5"/>',
];
export const DOODLES = BODY.flatMap((b, i) =>
  TOP.map((t, j) => ({
    i,
    j,
    svg: pic(
      `<g fill="#fffdf6" stroke="${K}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${b}${t}${FACE[(i + j) % 2]}</g>`,
      '0 0 100 100',
      'dood',
    ),
  })),
);

/* ---------- portraits of the crew ---------- */
export const LOOK = {
  hat: [
    ['no hat', ''],
    [
      "a captain's hat",
      `<path d="M54 52 C56 28 146 28 150 52 L146 64 H58Z" fill="#23264f" ${o()}/><path d="M48 64 Q102 50 154 64 Q104 80 48 64Z" fill="#111433" ${o()}/><circle cx="102" cy="46" r="9" fill="#ffd45e" ${o(3)}/>`,
    ],
    [
      "a chef's hat",
      `<path d="M66 64 V46 C46 44 46 18 70 20 C78 4 122 4 130 20 C156 18 156 44 138 46 V64Z" fill="#fff" ${o()}/><path d="M66 56 H138" ${o(3)}/>`,
    ],
    [
      'a bucket on their head',
      `<path d="M60 66 L70 18 H134 L144 66Z" fill="#8fb4c9" ${o()}/><path d="M70 22 Q102 -8 134 22" fill="none" ${o(5)}/><path d="M64 48 H140" ${o(3)}/>`,
    ],
    [
      'a party hat',
      `<path d="M74 64 L102 6 L130 64Z" fill="#ff8fab" ${o()}/><circle cx="102" cy="8" r="8" fill="#ffd45e" ${o(3)}/><path d="M88 42 L118 48 M94 26 L112 30" stroke="#fff" stroke-width="6"/>`,
    ],
  ],
  skin: [
    ['green', '#7cc47a'],
    ['pink', '#ff9fc0'],
    ['blue', '#7fb8ef'],
    ['orange', '#ffab63'],
  ],
  marks: [
    ['no pattern', ''],
    [
      'stripes',
      '<path d="M52 150 V206 M78 158 V214 M126 158 V214 M152 150 V206" stroke="#fff" stroke-width="10" stroke-linecap="round" opacity=".75"/>',
    ],
    [
      'spots',
      '<g fill="#fff" opacity=".8"><circle cx="54" cy="160" r="10"/><circle cx="76" cy="190" r="9"/><circle cx="150" cy="162" r="10"/><circle cx="128" cy="192" r="9"/><circle cx="102" cy="206" r="8"/></g>',
    ],
    [
      'zigzags',
      '<path d="M40 176 l15 -14 l15 14 l15 -14 l15 14 l15 -14 l15 14 l15 -14 l15 14" fill="none" stroke="#fff" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" opacity=".85"/>',
    ],
  ],
  eyes: [
    ['one eye', [102]],
    ['two eyes', [78, 126]],
    ['three eyes', [62, 102, 142]],
    ['sleepy eyes', 'zz'],
  ],
  mouth: [
    ['a big smile', `<path d="M74 122 Q102 154 130 122Z" fill="#7a1f3d" ${o()}/>`],
    ['a frown', `<path d="M78 140 Q102 118 126 140" fill="none" ${o(6)}/>`],
    [
      'a mustache',
      `<path d="M102 126 C88 112 64 120 58 136 C76 132 90 142 102 132 C114 142 128 132 146 136 C140 120 116 112 102 126Z" fill="#6b3a2a" ${o(3)}/>`,
    ],
    ['two big teeth', `<path d="M76 124 H128" ${o(6)}/><path d="M88 126 V144 H101 V126 M103 126 V144 H116 V126" fill="#fff" ${o(3)}/>`],
  ],
  holds: [
    ['holding nothing', ''],
    ['holding a duck', 'duck'],
    ['holding a balloon', 'balloon'],
    ['holding a cup', 'cup'],
    ['holding a broom', 'broom'],
  ],
};
export const PARTS = Object.keys(LOOK),
  PART = { hat: 'Hat', skin: 'Color', marks: 'Pattern', eyes: 'Eyes', mouth: 'Mouth', holds: 'Holding' };
// f holds one number for each part of LOOK.
export function portrait(f) {
  const at = (k) => LOOK[k][f[k] || 0][1],
    c = at('skin'),
    eyes = at('eyes'),
    e =
      eyes === 'zz'
        ? `<path d="M62 98 Q76 110 90 98 M114 98 Q128 110 142 98" fill="none" ${o(6)}/>`
        : eyes
            .map(
              (x) =>
                `<circle cx="${x}" cy="96" r="${eyes.length === 1 ? 20 : 15}" fill="#fff" ${o(3)}/><circle cx="${x + 2}" cy="98" r="${eyes.length === 1 ? 10 : 7}" fill="${K}"/>`,
            )
            .join('');
  return pic(
    `<path d="M40 214 Q22 236 34 246 Q62 240 70 218 M164 214 Q182 236 170 246 Q142 240 134 218" fill="${c}" ${o()}/><path d="M30 138 C30 82 60 58 102 58 C144 58 174 82 174 138 C174 196 148 226 102 226 C56 226 30 196 30 138Z" fill="${c}" ${o(5)}/>${at('marks')}${e}${at('mouth')}${at('hat')}${at('holds') ? `<g transform="translate(150 132) scale(.82)">${OBJ[at('holds')]}</g><circle cx="166" cy="190" r="13" fill="${c}" ${o()}/>` : ''}`,
    '6 -8 232 262',
    'port1',
  );
}

/* ---------- pipes, with faces ---------- */
export const PCOL = { red: '#f0604f', blue: '#4f97ea', yellow: '#ffcf4a', green: '#5fb866', white: '#fff6ea' };
export function pipe({ c, f, h }) {
  const eyes = {
      happy: '<circle cx="38" cy="96" r="5"/><circle cx="62" cy="96" r="5"/>',
      grumpy: '<circle cx="38" cy="98" r="5"/><circle cx="62" cy="98" r="5"/><path d="M29 84 L45 91 M71 84 L55 91" stroke-width="5"/>',
      sleepy: '<path d="M31 97 q7 6 14 0 M55 97 q7 6 14 0" fill="none" stroke-width="4.5"/>',
    }[f],
    mouth = {
      happy: '<path d="M38 112 Q50 126 62 112" fill="none" stroke-width="5"/>',
      grumpy: '<path d="M39 122 Q50 110 61 122" fill="none" stroke-width="5"/>',
      sleepy: '<circle cx="50" cy="117" r="5"/>',
    }[f];
  return pic(
    `<path d="M24 -6 V226 H76 V-6Z" fill="${PCOL[c]}" ${o(5)}/><path d="M33 0 V222" stroke="#fff" stroke-width="6" opacity=".5"/><path d="M14 20 H86 V42 H14Z M14 178 H86 V200 H14Z" fill="#c98a2e" ${o(4)}/><g stroke="${K}" fill="${K}" stroke-linecap="round" stroke-width="2">${eyes}${mouth}</g>${h ? `<path d="M22 72 H78 M34 72 V48 H66 V72" fill="#23264f" stroke="#23264f" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M34 64 H66" stroke="#e8483f" stroke-width="6"/>` : ''}`,
    '6 -6 88 232',
    'pipe',
  );
}
export const LEVER = { red: '#f0604f', blue: '#4f97ea', yellow: '#ffcf4a', green: '#5fb866' };
export const lever = (c) =>
  pic(
    `<rect x="22" y="112" width="56" height="34" rx="8" fill="#8b6a4a" ${o()}/><g class="arm"><path d="M50 122 V44" ${o(11)}/><circle cx="50" cy="36" r="20" fill="${LEVER[c]}" ${o(5)}/></g>`,
    '-16 6 136 146',
    'lever',
  );
export const robot = `<g><path d="M14 60 L4 72 M86 60 L96 72 M22 78 L12 92 M78 78 L88 92" ${o(6)}/><rect x="16" y="34" width="68" height="48" rx="16" fill="#ff8a5c" ${o(5)}/><circle cx="38" cy="54" r="9" fill="#fff" ${o(3)}/><circle cx="62" cy="54" r="9" fill="#fff" ${o(3)}/><circle cx="38" cy="54" r="3.5" fill="${K}"/><circle cx="62" cy="54" r="3.5" fill="${K}"/><path d="M50 34 V16" ${o(4)}/><circle cx="50" cy="13" r="6" fill="#ffd45e" ${o(3)}/></g>`;
