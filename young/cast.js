// More puppets for the picture stories: animals she knows, things to put on somebody's head, and places to end up in. Some of them come over from the sea.
import { creature } from '../js/creatures.js';
import { lend } from '../story/puppets.js';
const K = '#2a1838',
  eye = (x, y, r = 8) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.25}" cy="${y + r * 0.1}" r="${r * 0.62}" fill="${K}"/><circle cx="${x + r * 0.45}" cy="${y - r * 0.2}" r="${r * 0.22}" fill="#fff"/>`,
  ln = (d, w = 5, c = K) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
  el = (x, y, a, b, c, r = 0) =>
    `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}"${r ? ` transform="rotate(${r} ${x} ${y})"` : ''}/>`;
// Everybody with fur: a round body, a rounder head, and whatever makes them who they are.
const furry = (c, { belly = '#fff6f0', back = '', ears = '', face = '', limbs = c, muzzle = '' }) =>
  `${back}${ln('M66 214 L58 226 M114 214 L122 226', 22, limbs)}${ln('M56 160 L30 186', 20, limbs)}${ln('M124 160 L150 186', 20, limbs)}${el(90, 178, 47, 46, c)}${el(90, 186, 29, 31, belly)}${ears}${el(90, 90, 60, 54, c)}${muzzle}${eye(68, 84, 10)}${eye(112, 84, 10)}${face}<ellipse cx="50" cy="104" rx="9" ry="6" fill="#ff8f8f" opacity=".6"/><ellipse cx="130" cy="104" rx="9" ry="6" fill="#ff8f8f" opacity=".6"/>`;
const ART = {
  cat: [
    180,
    238,
    furry('#ff9d4a', {
      back: ln('M132 200 C176 196 164 146 150 136', 15, '#ff9d4a'),
      ears: '<path d="M36 72 L34 16 L78 44Z M144 72 L146 16 L102 44Z" fill="#ff9d4a"/><path d="M46 54 L45 32 L62 44Z M134 54 L135 32 L118 44Z" fill="#ffc8a8"/>',
      face: `<path d="M83 100 H97 L90 108Z" fill="#e8607f"/>${ln('M90 108 Q82 118 74 112 M90 108 Q98 118 106 112', 4)}${ln('M26 92 L48 96 M26 108 L48 106 M154 92 L132 96 M154 108 L132 106', 3.5)}${ln('M78 42 V54 M90 38 V54 M102 42 V54', 6, '#d9722a')}`,
    }),
  ],
  dog: [
    180,
    238,
    furry('#e2b07a', {
      back: ln('M132 204 C166 200 168 176 158 162', 14, '#e2b07a'),
      muzzle: el(90, 110, 30, 22, '#fff1de'),
      face: `<ellipse cx="90" cy="100" rx="11" ry="8" fill="${K}"/>${ln('M90 108 V116 M90 116 Q80 124 72 118 M90 116 Q100 124 108 118', 4)}<path d="M84 121 H99 V132 Q91 142 84 132Z" fill="#ff7f9c"/><path d="M42 50 C14 48 8 104 28 124 C44 122 48 86 52 62Z M138 50 C166 48 172 104 152 124 C136 122 132 86 128 62Z" fill="#8a5a36"/>`,
    }),
  ],
  rabbit: [
    180,
    270,
    `<g transform="translate(0 32)">${furry('#f6f0f6', { belly: '#fff', back: el(140, 206, 15, 15, '#fff'), ears: `${el(64, 8, 16, 46, '#f6f0f6', -8)}${el(116, 8, 16, 46, '#f6f0f6', 8)}${el(64, 12, 8, 32, '#ffb3c8', -8)}${el(116, 12, 8, 32, '#ffb3c8', 8)}`, face: `<path d="M83 100 H97 L90 108Z" fill="#ff8fb5"/>${ln('M90 108 Q82 116 76 110 M90 108 Q98 116 104 110', 4)}<path d="M84 113 H96 V126 H84Z" fill="#fff" stroke="${K}" stroke-width="3"/>` })}</g>`,
  ],
  monkey: [
    180,
    238,
    furry('#8a5a3a', {
      belly: '#f2c79a',
      back: ln('M130 206 C178 214 176 160 154 160 C140 160 142 178 154 178', 10, '#8a5a3a'),
      ears: `${el(28, 88, 20, 20, '#8a5a3a')}${el(152, 88, 20, 20, '#8a5a3a')}${el(28, 88, 11, 11, '#f2c79a')}${el(152, 88, 11, 11, '#f2c79a')}`,
      muzzle: `${el(70, 84, 23, 25, '#f2c79a')}${el(110, 84, 23, 25, '#f2c79a')}${el(90, 112, 36, 24, '#f2c79a')}`,
      face: `${ln('M84 104 h1 M96 104 h1', 5)}${ln('M70 116 Q90 134 110 116', 4.5)}`,
    }),
  ],
  panda: [
    180,
    238,
    furry('#fff', {
      limbs: K,
      ears: `${el(42, 44, 19, 19, K)}${el(138, 44, 19, 19, K)}`,
      muzzle: `${el(66, 88, 19, 22, K, 24)}${el(114, 88, 19, 22, K, -24)}`,
      face: `<ellipse cx="90" cy="104" rx="9" ry="6" fill="${K}"/>${ln('M90 110 Q82 120 74 114 M90 110 Q98 120 106 114', 4)}`,
    }),
  ],
  duck: [
    180,
    210,
    `${ln('M74 186 V202 H60 M104 186 V202 H90', 7, '#f08a24')}<path d="M22 118 C10 92 24 96 42 112 C66 96 150 96 150 140 C150 180 120 192 84 192 C44 192 24 160 22 118Z" fill="#ffd23f"/><path d="M52 132 C70 116 104 124 106 146 C92 166 60 162 52 132Z" fill="#ffb81f"/>${el(118, 70, 42, 42, '#ffd23f')}<path d="M150 66 C172 58 184 66 182 76 C174 90 156 90 148 84Z" fill="#f08a24"/>${ln('M152 76 H176', 3, '#b85d10')}${eye(126, 60, 9)}${ln('M112 28 C108 14 122 10 122 22 C124 10 136 14 128 28', 5, '#ffb81f')}`,
  ],
  frog: [
    190,
    190,
    `${ln('M44 168 L18 180 M146 168 L172 180', 20, '#4fa83d')}${el(95, 134, 62, 50, '#6cc24a')}${el(95, 148, 40, 32, '#e4f5c8')}${el(95, 82, 66, 46, '#6cc24a')}${el(56, 40, 24, 24, '#6cc24a')}${el(134, 40, 24, 24, '#6cc24a')}${eye(56, 38, 14)}${eye(134, 38, 14)}${ln('M48 88 Q95 124 142 88', 5)}${ln('M88 70 h1 M102 70 h1', 5, '#3b7d2d')}`,
  ],
  cow: [
    190,
    238,
    furry('#fff', {
      back: ln('M134 204 C168 210 170 180 164 160', 7, '#fff') + el(164, 156, 8, 11, K),
      ears: `<path d="M50 48 C34 40 30 18 42 12 C44 26 54 32 64 38Z M130 48 C146 40 150 18 138 12 C136 26 126 32 116 38Z" fill="#f2dcae"/>${el(24, 74, 21, 12, '#ffc8d2', -16)}${el(156, 74, 21, 12, '#ffc8d2', 16)}`,
      muzzle: `<path d="M34 76 C40 50 66 34 84 44 C80 72 62 98 40 104Z" fill="${K}"/>${el(90, 116, 36, 23, '#ffb3c8')}`,
      face: `${ln('M78 112 v5 M102 112 v5', 7, '#c9627f')}${ln('M80 129 Q90 135 100 129', 4)}<path d="M120 172 C134 170 138 190 128 200 C112 200 108 178 120 172Z" fill="${K}"/>`,
    }),
  ],
  sheep: [
    190,
    220,
    `${ln('M66 186 V210 M122 186 V210', 15, '#5a4a52')}${[
      [60, 120],
      [94, 104],
      [130, 118],
      [146, 148],
      [122, 174],
      [84, 178],
      [50, 160],
      [92, 142],
    ]
      .map(([x, y]) => el(x, y, 34, 31, '#fffaf0'))
      .join('')}${el(66, 90, 13, 20, '#5a4a52', 60)}${el(158, 90, 13, 20, '#5a4a52', -60)}${el(112, 92, 37, 40, '#6d5a63')}${[
      [88, 58],
      [112, 50],
      [136, 58],
    ]
      .map(([x, y]) => el(x, y, 20, 17, '#fffaf0'))
      .join('')}${eye(98, 88, 9)}${eye(127, 88, 9)}${ln('M104 112 Q112 120 120 112', 4, '#fff')}`,
  ],
  horse: [
    210,
    230,
    `${ln('M62 170 V218 M88 176 V218 M130 176 V218 M150 168 V218', 16, '#a5663a')}<path d="M34 140 C6 146 10 190 22 204 C30 176 38 170 46 160Z" fill="#5a3524"/>${el(104, 146, 66, 42, '#c07a45')}<path d="M126 140 L138 62 L182 74 L166 150Z" fill="#c07a45"/>${el(164, 68, 34, 25, '#c07a45', 24)}${el(186, 82, 18, 15, '#f2cfa8', 24)}<path d="M142 42 L146 14 L162 38Z" fill="#c07a45"/><path d="M148 34 C118 36 108 70 112 114 C128 100 140 76 150 56Z" fill="#5a3524"/>${eye(164, 60, 8)}${ln('M178 92 Q186 96 194 90 M190 78 h1', 4)}`,
  ],
  bird: [
    180,
    170,
    `${ln('M80 140 V160 M100 140 V160', 6, '#f08a24')}<path d="M34 96 L4 74 L10 108Z" fill="#2f7fc0"/>${el(90, 92, 60, 52, '#4aa3e0')}${el(100, 108, 36, 32, '#e4f3ff')}<path d="M42 84 C62 66 98 80 92 108 C70 120 46 108 42 84Z" fill="#2f7fc0"/>${eye(116, 74, 10)}<path d="M146 74 L176 84 L144 94Z" fill="#ffb81f"/>${ln('M90 42 C86 26 98 22 98 38 M102 42 C104 28 114 30 108 42', 5, '#2f7fc0')}`,
  ],
  icecream: [
    110,
    190,
    `<path d="M24 92 L55 184 L86 92Z" fill="#e8ad5a"/>${ln('M34 112 L76 140 M44 144 L70 160 M76 112 L42 136', 4, '#c98436')}${el(55, 78, 42, 30, '#ff9fc0')}${el(55, 44, 32, 28, '#fff3c9')}<circle cx="55" cy="14" r="11" fill="#e8483f"/>${ln('M26 92 v10 M50 100 v12 M80 94 v8', 11, '#ff9fc0')}`,
  ],
  banana: [
    160,
    130,
    `<path d="M20 22 C20 90 70 124 146 104 C152 100 150 90 142 90 C92 92 58 70 44 18 C40 8 20 10 20 22Z" fill="#ffd93b"/><path d="M22 28 L18 10 L38 6 L42 20Z" fill="#8a6a2a"/>${ln('M34 40 C44 84 86 104 134 100', 4, '#e0ad1a')}`,
  ],
  egg: [
    120,
    150,
    `<path d="M60 6 C96 6 114 62 114 92 C114 126 90 146 60 146 C30 146 6 126 6 92 C6 62 24 6 60 6Z" fill="#fff3dc"/>${[
      [40, 58, 9],
      [78, 44, 7],
      [84, 92, 10],
      [48, 108, 8],
      [30, 86, 5],
    ]
      .map(([x, y, r]) => el(x, y, r, r, '#8fd0c0'))
      .join('')}`,
  ],
  pizza: [
    150,
    150,
    `<path d="M8 28 C50 -4 102 -4 142 28 L76 146Z" fill="#e8ad5a"/><path d="M22 36 C56 14 96 14 128 36 L76 128Z" fill="#ffd45e"/>${[
      [56, 46],
      [94, 44],
      [76, 78],
    ]
      .map(([x, y]) => el(x, y, 13, 13, '#e0503f'))
      .join('')}${el(74, 54, 6, 4, '#4fa83d')}${el(88, 66, 5, 4, '#4fa83d')}`,
  ],
  balloon: [
    110,
    190,
    `${ln('M55 118 C40 140 70 156 55 186', 4)}${el(55, 60, 46, 54, '#f0504a')}<path d="M46 112 H64 L55 124Z" fill="#c23a34"/>${ln('M30 48 C32 32 42 26 50 24', 7, '#ffb0aa')}`,
  ],
  hat: [
    170,
    120,
    `<path d="M40 84 V20 C60 10 110 10 130 20 V84Z" fill="#4a3a8a"/><path d="M40 62 H130 V84 H40Z" fill="#ffc23d"/><path d="M6 88 C40 74 130 74 164 88 C150 112 20 112 6 88Z" fill="#4a3a8a"/>`,
  ],
  umbrella: [
    180,
    180,
    `${ln('M90 70 V152 C90 176 64 176 64 156', 8, '#8a5a36')}<path d="M8 84 C12 32 48 8 90 8 C132 8 168 32 172 84 Q152 68 131 84 Q110 68 90 84 Q70 68 49 84 Q28 68 8 84Z" fill="#e8483f"/><path d="M49 84 C52 44 70 18 90 8 C110 18 128 44 131 84 Q110 68 90 84 Q70 68 49 84Z" fill="#ffd45e"/>`,
  ],
  broccoli: [
    140,
    150,
    `<path d="M52 146 L58 90 H82 L90 146Z" fill="#a5d66f"/>${ln('M62 100 L40 80 M80 100 L102 78', 14, '#a5d66f')}${[
      [36, 62],
      [104, 60],
      [70, 40],
      [50, 34],
      [92, 34],
      [70, 72],
    ]
      .map(([x, y]) => el(x, y, 28, 25, '#4fa83d'))
      .join('')}${eye(58, 116, 6)}${eye(82, 116, 6)}`,
  ],
  brush: [
    170,
    90,
    `<path d="M62 48 H158 C168 48 168 64 158 64 H62Z" fill="#4aa3e0"/><path d="M8 44 H70 V66 H8Z" fill="#2f7fc0"/>${[14, 26, 38, 50, 62].map((x) => ln(`M${x} 44 V22`, 8, '#fff')).join('')}<path d="M10 20 C20 4 34 18 44 8 C54 2 64 10 66 20Z" fill="#8fe0c6"/>`,
  ],
  spider: [
    170,
    130,
    `${ln('M56 70 C30 40 20 50 10 78 M54 82 C34 76 24 92 22 116 M114 70 C140 40 150 50 160 78 M116 82 C136 76 146 92 148 116 M62 60 C50 24 36 22 24 40 M108 60 C120 24 134 22 146 40', 6)}${el(85, 78, 40, 36, '#5a4a8a')}${eye(70, 68, 11)}${eye(100, 68, 11)}${ln('M70 94 Q85 106 100 94', 4.5, '#fff')}`,
  ],
  ball: [
    120,
    120,
    `<circle cx="60" cy="60" r="54" fill="#fff"/><path d="M60 60 C60 30 40 12 24 20 C8 34 4 56 8 74 C24 78 46 76 60 60Z" fill="#e8483f"/><path d="M60 60 C86 48 104 24 96 18 C80 4 60 4 46 8 C44 24 48 46 60 60Z" fill="#4aa3e0"/><path d="M60 60 C70 88 96 98 104 90 C116 72 116 52 110 40 C94 42 74 48 60 60Z" fill="#ffc23d"/><path d="M60 60 C38 74 24 98 36 106 C52 116 72 116 84 108 C84 92 74 70 60 60Z" fill="#6cc24a"/>`,
  ],
  lollipop: [
    110,
    180,
    `${ln('M55 90 V172', 9, '#fff')}<circle cx="55" cy="55" r="48" fill="#ff8fb5"/>${ln('M55 55 C62 44 76 54 68 68 C56 84 32 74 32 54 C32 30 62 20 80 34', 9, '#fff')}`,
  ],
  castle: [
    220,
    230,
    `<path d="M20 226 V84 H40 V100 H56 V84 H74 V100 H146 V84 H164 V100 H180 V84 H200 V226Z" fill="#c9b6e6"/><path d="M20 84 L47 30 L74 84Z M146 84 L173 30 L200 84Z" fill="#8a5fc0"/><path d="M78 100 V62 H94 V74 H102 V62 H118 V74 H126 V62 H142 V100Z" fill="#dccdf2"/><path d="M84 226 V176 a26 26 0 0 1 52 0 V226Z" fill="#6b4228"/>${ln('M47 30 V8 L66 16 L47 24 M173 30 V8 L192 16 L173 24', 5, '#e8483f')}<path d="M40 130 h14 v22 h-14Z M166 130 h14 v22 h-14Z" fill="#4b2a63"/>`,
  ],
  cloud: [
    220,
    130,
    `${[
      [56, 82, 44, 36],
      [104, 56, 50, 46],
      [158, 78, 46, 38],
      [106, 92, 80, 32],
    ]
      .map(([x, y, a, b]) => el(x, y, a, b, '#fff'))
      .join('')}${el(104, 104, 78, 18, '#dcebf6')}`,
  ],
  fridge: [
    150,
    230,
    `<rect x="14" y="6" width="122" height="214" rx="16" fill="#8fd9d3"/><path d="M14 82 H136" stroke="#4f9f9a" stroke-width="7"/>${ln('M34 34 V62 M34 104 V146', 9, '#fff')}<rect x="24" y="218" width="20" height="10" fill="${K}"/><rect x="106" y="218" width="20" height="10" fill="${K}"/><path d="M84 116 l8 14 l16 2 l-12 11 l3 16 l-15 -8 l-14 8 l3 -16 l-12 -11 l16 -2Z" fill="#ffd45e"/>`,
  ],
  slide: [
    230,
    210,
    `${ln('M40 40 V204 M78 40 V204 M40 74 H78 M40 108 H78 M40 142 H78 M40 176 H78', 9, '#4aa3e0')}<path d="M34 42 H100 C126 60 150 160 222 178 V202 C130 196 116 90 90 64 H34Z" fill="#ff8a3d"/>${ln('M34 40 V10 H92 V40', 8, '#4aa3e0')}`,
  ],
  sun: [
    160,
    160,
    `${Array.from({ length: 10 }, (_, i) => `<path d="M80 6 L90 34 H70Z" fill="#ffb31f" transform="rotate(${i * 36} 80 80)"/>`).join('')}<circle cx="80" cy="80" r="46" fill="#ffd93b"/>${eye(66, 74, 7)}${eye(94, 74, 7)}${ln('M64 92 Q80 106 96 92', 5)}`,
  ],
  mouth: [
    170,
    120,
    `<path d="M8 40 C30 8 64 6 85 22 C106 6 140 8 162 40 C146 96 116 114 85 114 C54 114 24 96 8 40Z" fill="#e8506a"/><path d="M26 44 C60 36 110 36 144 44 C130 84 110 98 85 98 C60 98 40 84 26 44Z" fill="${K}"/><path d="M34 43 C64 38 106 38 136 43 L130 58 H40Z" fill="#fff"/><path d="M54 86 Q85 62 116 86 Q102 98 85 98 Q68 98 54 86Z" fill="#ff8fa3"/>`,
  ],
  star: [
    150,
    146,
    `<path d="M75 6 L95 52 L144 56 L106 88 L118 138 L75 111 L32 138 L44 88 L6 56 L55 52Z" fill="#ffc82e" stroke="#ffc82e" stroke-width="8" stroke-linejoin="round"/>${eye(62, 74, 6)}${eye(90, 74, 6)}${ln('M64 90 Q76 100 88 90', 4)}`,
  ],
  grass: [
    170,
    120,
    `<path d="M8 116 C20 80 10 50 26 26 C34 56 38 70 42 90 C44 60 50 24 66 6 C72 40 72 66 74 88 C82 56 92 34 108 16 C110 48 106 70 108 92 C116 70 128 48 146 34 C142 66 150 86 162 116Z" fill="#5fb84a"/>`,
  ],
  rain: [
    150,
    170,
    `<g transform="scale(.68)">${[
      [56, 82, 44, 36],
      [104, 56, 50, 46],
      [158, 78, 46, 38],
      [106, 92, 80, 32],
    ]
      .map(([x, y, a, b]) => el(x, y, a, b, '#9fb4cc'))
      .join('')}</g>${ln('M32 104 l-8 20 M62 100 l-10 26 M92 104 l-8 20 M118 100 l-10 26 M46 136 l-8 20 M80 138 l-8 20', 8, '#4aa3e0')}`,
  ],
  gate1: [
    130,
    190,
    `<path d="M8 186 V20 C8 8 122 8 122 20 V186Z" fill="#8a5a36"/><path d="M22 186 V34 H108 V186Z" fill="#c9793a"/>${ln('M22 84 H108 M22 134 H108 M65 34 V186', 5, '#8a5a36')}<circle cx="94" cy="112" r="7" fill="#ffd45e"/>`,
  ],
  hand: [
    140,
    160,
    `<path d="M34 152 C20 120 6 104 8 88 C12 78 24 84 36 98 L30 34 C30 20 46 20 48 34 L54 74 L56 20 C58 6 74 6 76 20 L76 72 L84 28 C88 14 102 18 100 32 L96 78 L108 50 C114 38 128 44 124 56 C116 86 116 120 100 152Z" fill="#f2b98c"/>${ln('M50 108 Q70 124 92 108', 4, '#d18f62')}`,
  ],
  ear: [
    120,
    160,
    `<path d="M62 8 C104 8 116 46 108 78 C102 102 88 108 84 130 C80 154 44 158 36 134 C30 116 20 110 14 82 C6 42 22 8 62 8Z" fill="#f2b98c"/>${ln('M38 82 C28 48 44 30 64 32 C90 34 92 64 78 80 C68 92 56 86 58 74 M56 116 C62 126 58 134 52 134', 7, '#c98058')}`,
  ],
  eye1: [
    170,
    110,
    `<path d="M6 58 C40 4 130 4 164 58 C130 108 40 108 6 58Z" fill="#fff" stroke="${K}" stroke-width="6"/><circle cx="85" cy="56" r="32" fill="#4aa3e0"/><circle cx="85" cy="56" r="17" fill="${K}"/><circle cx="96" cy="46" r="8" fill="#fff"/>${ln('M34 26 L22 10 M62 14 L56 0 M108 14 L114 0 M136 26 L148 10', 5)}`,
  ],
  man: [
    130,
    230,
    `<circle cx="65" cy="40" r="32" fill="#f2b98c"/>${eye(54, 38, 6)}${eye(78, 38, 6)}${ln('M56 54 Q65 62 74 54', 4)}<path d="M36 32 C38 4 92 4 94 32 C78 26 52 26 36 32Z" fill="#5a3524"/>${ln('M65 78 V146 M65 146 L34 222 M65 146 L96 222 M65 92 L20 126 M65 92 L110 126', 24, '#3b8fc9')}`,
  ],
};
let here = false;
const SEA = {
  shark: 'duncan',
  jellyfish: 'jelly',
  crab: 'racer',
  dolphin: 'biscuit',
  whale: 'bertha',
  starfish: 'norman',
  seahorse: 'grace',
  lobster: 'snip',
  goldfish: 'goldie',
  puffer: 'puck',
};
export const EXTRA_ART = ART,
  FROM_SEA = SEA;
export function join() {
  if (here) return;
  here = true;
  for (const n in ART) lend(n, ART[n][2], ART[n][0], ART[n][1]);
  if (!globalThis.document?.createElementNS) return;
  for (const n in SEA) {
    const s = creature(SEA[n]),
      [, , w, h] = s.getAttribute('viewBox').split(' ').map(Number);
    lend(
      n,
      () => {
        const q = creature(SEA[n]);
        q.removeAttribute('class');
        return q;
      },
      w,
      h,
    );
  }
}
