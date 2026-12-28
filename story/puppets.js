// The paper puppets and everything they can be made to sit on, eat, wear, or be chased by.
// name: [width, height, the picture]. Everybody stands on the bottom edge and looks to the right.
import { save } from '../js/store.js';
import { Merfolk, playerLook } from '../js/rig.js';
const INK = '#2a1838';
const eye = (x, y, r = 8) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * 0.25}" cy="${y + r * 0.1}" r="${r * 0.62}" fill="${INK}"/><circle cx="${x + r * 0.45}" cy="${y - r * 0.2}" r="${r * 0.22}" fill="#fff"/>`;
const ln = (d, w = 5, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const face = (x, y, s = 1, mouth = 'M-10 16 Q0 26 10 16') =>
  `<g transform="translate(${x} ${y}) scale(${s})">${eye(-15, 0)}${eye(15, 0)}${ln(mouth, 4.5)}<ellipse cx="-27" cy="13" rx="7" ry="4.5" fill="#ff8f8f" opacity=".6"/><ellipse cx="27" cy="13" rx="7" ry="4.5" fill="#ff8f8f" opacity=".6"/></g>`;
const person = (skin, robe, hair, extra = '', arms = robe) =>
  `<path d="M40 232 C36 168 52 128 90 128 C128 128 144 168 140 232Z" fill="${robe}"/>${ln('M50 158 C28 172 22 192 26 206', 17, arms)}${ln('M130 158 C152 172 158 192 154 206', 17, arms)}<circle cx="26" cy="210" r="11" fill="${skin}"/><circle cx="154" cy="210" r="11" fill="${skin}"/>${hair[0] || ''}<path d="M42 84 C42 46 62 32 90 32 C118 32 138 46 138 84 C138 118 118 138 90 138 C62 138 42 118 42 84Z" fill="${skin}"/>${hair[1] || ''}${face(90, 88)}${extra}`;
const ART = {
  /* who */
  king: [
    180,
    236,
    person(
      '#f2b98c',
      '#c23a50',
      ['', ''],
      `<path d="M44 104 C40 160 66 178 90 178 C114 178 140 160 136 104 C126 122 110 116 90 116 C70 116 54 122 44 104Z" fill="#fff6f0"/>${ln('M80 126 Q90 134 100 126', 4.5)}<path d="M50 48 L44 6 L66 26 L90 0 L114 26 L136 6 L130 48 Q90 36 50 48Z" fill="#ffc23d"/><circle cx="90" cy="28" r="6" fill="#e8483f"/><path d="M46 226 H134" stroke="#fff6f0" stroke-width="13"/>`,
    ),
  ],
  grandma: [
    180,
    236,
    person(
      '#ffd9bf',
      '#7a5bd6',
      [
        '<circle cx="90" cy="20" r="23" fill="#dcd6e6"/>',
        '<path d="M40 86 C36 44 62 26 90 26 C118 26 144 44 140 86 C132 62 116 52 90 52 C64 52 48 62 40 86Z" fill="#dcd6e6"/>',
      ],
      `<g fill="none" stroke="#c98a2e" stroke-width="5"><circle cx="75" cy="88" r="15"/><circle cx="105" cy="88" r="15"/></g><path d="M62 146 Q90 164 118 146" stroke="#ff9db8" stroke-width="13" fill="none" stroke-linecap="round"/>`,
    ),
  ],
  teacher: [
    180,
    236,
    person(
      '#d1905f',
      '#2f8f83',
      [
        '<path d="M36 96 C30 40 60 22 92 22 C128 22 150 44 144 100 C146 124 134 132 128 120 L52 120 C46 132 34 124 36 96Z" fill="#2b2233"/>',
        '<path d="M42 82 C44 48 66 34 92 34 C120 34 138 50 138 84 C120 78 104 66 98 54 C88 72 64 80 42 82Z" fill="#2b2233"/>',
      ],
      `<path d="M150 204 L172 128" stroke="#8a4b22" stroke-width="7" stroke-linecap="round"/><path d="M78 140 L90 154 L102 140" fill="#fff6f0"/>`,
    ),
  ],
  princess: [
    180,
    236,
    person(
      '#a4643c',
      '#ff8fb5',
      [
        '<path d="M34 100 C22 44 56 20 90 20 C124 20 158 44 146 100 C158 130 146 158 130 150 L50 150 C34 158 22 130 34 100Z" fill="#4b2a63"/>',
        '<path d="M42 84 C46 52 64 38 90 38 C116 38 134 52 138 84 C120 70 104 60 90 60 C76 60 60 70 42 84Z" fill="#4b2a63"/>',
      ],
      `<path d="M62 40 L64 14 L78 28 L90 8 L102 28 L116 14 L118 40 Q90 30 62 40Z" fill="#ffd45e"/><circle cx="90" cy="26" r="5" fill="#8fd3ff"/>`,
    ),
  ],
  pirate: [
    180,
    236,
    person(
      '#f2b98c',
      '#3b5a9a',
      ['', ''],
      `<path d="M46 108 C48 150 72 158 90 158 C108 158 132 150 134 108 C120 118 104 112 90 112 C76 112 60 118 46 108Z" fill="#5a3a2a"/>${ln('M80 124 Q90 132 100 124', 4, '#fff6f0')}<path d="M26 54 C34 14 62 4 90 4 C118 4 146 14 154 54 C120 40 60 40 26 54Z" fill="${INK}"/><circle cx="90" cy="26" r="9" fill="#fff"/><path d="M72 38 L108 38" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M92 76 h26 v14 a13 12 0 0 1 -26 0Z" fill="${INK}"/><path d="M44 66 L138 80" stroke="${INK}" stroke-width="4"/>`,
    ),
  ],
  doctor: [
    180,
    236,
    person(
      '#6d3f2a',
      '#f4f8fb',
      ['', '<path d="M42 80 C40 46 62 30 90 30 C118 30 140 46 138 80 C126 60 112 54 90 54 C68 54 54 60 42 80Z" fill="#2b2233"/>'],
      `${ln('M70 138 C68 172 104 172 108 146', 5, '#5a6b7a')}<circle cx="108" cy="176" r="9" fill="#9fb0bf"/><path d="M90 192 v24 M78 204 h24" stroke="#e8483f" stroke-width="8"/><circle cx="90" cy="38" r="9" fill="#cfe0ea"/>`,
      '#e4ecf2',
    ),
  ],
  mom: [
    180,
    236,
    person('#f2b98c', '#ff9330', [
      '<path d="M36 100 C28 40 60 20 90 20 C124 20 152 42 144 100 L144 130 L36 130Z" fill="#8a4b22"/>',
      '<path d="M42 82 C46 50 66 36 90 36 C116 36 134 50 138 82 C112 76 98 62 92 52 C82 70 62 80 42 82Z" fill="#8a4b22"/>',
    ]),
  ],
  baby: [
    150,
    170,
    `<path d="M36 166 C24 128 40 108 75 108 C110 108 126 128 114 166Z" fill="#8fe0c6"/><path d="M40 142 H110 C112 158 104 168 75 168 C46 168 38 158 40 142Z" fill="#fff"/>${ln('M34 128 L18 114', 13, '#ffd9bf')}${ln('M116 128 L132 114', 13, '#ffd9bf')}<circle cx="75" cy="66" r="50" fill="#ffd9bf"/>${ln('M75 18 C70 6 84 2 84 12', 5, '#8a4b22')}${face(75, 66, 1, 'M-7 17 Q0 25 7 17')}`,
  ],
  pig: [
    180,
    160,
    `<path d="M26 104 C26 60 56 44 92 44 C132 44 160 62 160 102 C160 132 140 144 92 144 C46 144 26 134 26 104Z" fill="#ff9db8"/>${ln('M52 138 V154 M78 142 V156 M112 142 V156 M138 136 V154', 15, '#ef7fa0')}${ln('M28 92 C12 90 10 74 20 72 C28 72 26 84 16 82', 5, '#ef7fa0')}<circle cx="122" cy="66" r="44" fill="#ffb3c8"/><path d="M90 38 L86 8 L112 26Z M150 34 L160 6 L132 24Z" fill="#ef7fa0"/>${eye(108, 58)}${eye(140, 58)}<ellipse cx="126" cy="82" rx="20" ry="14" fill="#ef7fa0"/><circle cx="119" cy="82" r="4" fill="#b84a70"/><circle cx="133" cy="82" r="4" fill="#b84a70"/>${ln('M116 100 Q126 108 136 100', 4)}`,
  ],
  dino: [
    220,
    230,
    `<path d="M20 214 C-2 190 8 158 44 164 C50 108 82 96 104 96 C100 40 128 18 162 18 C200 18 214 40 212 62 C210 84 188 90 168 90 C176 140 168 190 146 214 H120 V194 H92 V214 H64 V200 C46 214 34 220 20 214Z" fill="#5fb95c"/><path d="M100 100 L80 84 L98 72 L86 52 L108 48 L106 26 L130 24" fill="none" stroke="#f0b63a" stroke-width="13" stroke-linejoin="round"/><path d="M108 206 C100 160 112 130 132 118 C150 140 152 180 142 208Z" fill="#cdeeb0"/>${eye(158, 46, 11)}<path d="M148 74 H208 M160 74 l6 11 l6 -11 M182 74 l6 11 l6 -11" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${ln('M150 132 L172 138 L178 128', 11, '#4ba048')}`,
  ],
  octopus: [
    200,
    200,
    `${ln('M54 122 C24 134 26 172 8 174 M74 134 C56 160 66 186 48 194 M100 138 V194 M126 134 C144 160 134 186 152 194 M146 122 C176 134 174 172 192 174', 21, '#c94fa0')}<path d="M34 80 C34 30 64 10 100 10 C136 10 166 30 166 80 C166 124 146 146 100 146 C54 146 34 124 34 80Z" fill="#e873bd"/><circle cx="58" cy="44" r="8" fill="#f7a9d8"/><circle cx="78" cy="28" r="5" fill="#f7a9d8"/>${face(104, 80, 1.15)}`,
  ],
  elephant: [
    230,
    200,
    `<path d="M20 110 C20 60 60 40 106 40 C156 40 178 70 178 118 V196 H146 V158 H70 V196 H38 V150 C26 140 20 128 20 110Z" fill="#9fb0cf"/>${ln('M22 96 C8 106 10 124 14 130', 7, '#7f92b5')}<circle cx="152" cy="78" r="46" fill="#b1c1dd"/><path d="M118 50 C84 34 74 76 96 112 C112 124 128 106 126 84Z" fill="#8ea1c4"/>${ln('M184 92 C206 104 206 140 196 158 C192 168 204 174 212 166', 20, '#b1c1dd')}${eye(164, 66, 9)}<path d="M172 104 C182 116 196 116 200 108" fill="none" stroke="#fff6f0" stroke-width="10" stroke-linecap="round"/>`,
  ],
  robot: [
    180,
    230,
    `<path d="M90 30 V8" stroke="#8a93a8" stroke-width="7"/><circle cx="90" cy="9" r="9" fill="#e8483f"/><rect x="40" y="30" width="100" height="82" rx="20" fill="#b9c4d8"/><rect x="54" y="46" width="72" height="40" rx="13" fill="${INK}"/><circle cx="74" cy="66" r="9" fill="#7fe8ff"/><circle cx="106" cy="66" r="9" fill="#7fe8ff"/><path d="M66 100 H114" stroke="${INK}" stroke-width="6" stroke-dasharray="7 6"/><rect x="34" y="118" width="112" height="78" rx="16" fill="#8fa0bd"/><circle cx="66" cy="146" r="8" fill="#ffd45e"/><circle cx="90" cy="146" r="8" fill="#7fe0c3"/><circle cx="114" cy="146" r="8" fill="#ff8fab"/>${ln('M30 134 L14 176 M150 134 L166 176', 14, '#b9c4d8')}<path d="M52 196 V224 H76 V196 M104 196 V224 H128 V196" fill="#6f7f9c"/>`,
  ],
  chicken: [
    150,
    160,
    `<path d="M20 90 C2 78 6 54 20 50 C26 64 38 70 48 72 C54 44 76 40 90 26 C120 20 130 50 122 74 C134 120 112 140 76 140 C40 140 24 120 20 90Z" fill="#fff"/><path d="M84 26 C78 6 94 4 96 14 C100 0 116 4 112 16 C124 10 128 22 118 30Z" fill="#e8483f"/>${eye(104, 48, 8)}<path d="M120 48 L144 58 L120 68Z" fill="#ff9330"/><path d="M116 70 C122 86 110 88 108 74Z" fill="#e8483f"/>${ln('M50 96 C60 114 84 114 92 98', 6, '#e2d3dc')}${ln('M64 140 V156 M90 140 V156', 6, '#ff9330')}`,
  ],
  dragon: [
    240,
    180,
    `${ln('M20 160 C60 180 70 110 110 130 C150 150 140 90 170 70', 34, '#e8483f')}${ln('M20 160 C60 180 70 110 110 130 C150 150 140 90 170 70', 10, '#ffc23d')}<path d="M150 74 C146 34 176 22 204 30 C232 38 238 60 230 78 C214 96 170 100 150 74Z" fill="#e8483f"/>${eye(192, 50, 10)}${ln('M178 28 L170 4 M202 26 L204 2', 8, '#ffc23d')}<path d="M206 76 L234 72 M212 76 l4 9 l5 -9" stroke="#fff" stroke-width="5" fill="none"/>${ln('M228 62 C244 62 240 82 236 86', 4, '#ffc23d')}`,
  ],
  /* smelly, and worse */
  sock: [
    120,
    130,
    `<path d="M34 8 H80 V66 C80 78 112 82 112 104 C112 122 92 126 72 122 C44 118 34 100 34 78Z" fill="#b9d67a"/><path d="M34 8 H80 V28 H34Z" fill="#fff6f0"/><path d="M34 44 H80 M36 60 H80" stroke="#8aa84e" stroke-width="7"/><circle cx="96" cy="104" r="9" fill="#ffd9bf"/>${ln('M14 40 q-10 -10 0 -20 M100 44 q10 -10 0 -20 M8 86 q-10 -10 0 -20', 5, '#8fbf3f')}`,
  ],
  poop: [
    130,
    120,
    `<path d="M12 104 C4 86 20 76 30 78 C20 60 38 50 48 54 C42 34 62 34 66 8 C86 18 94 38 84 52 C100 50 112 66 100 80 C116 78 126 94 118 106 C108 120 22 120 12 104Z" fill="#8a5a32"/><path d="M34 80 C54 92 82 90 100 80 M50 54 C60 62 74 60 84 52" fill="none" stroke="#6b4322" stroke-width="5" stroke-linecap="round"/>${eye(50, 88, 9)}${eye(82, 88, 9)}${ln('M58 104 Q66 112 76 104', 4)}`,
  ],
  booger: [
    110,
    100,
    `<path d="M18 62 C8 36 32 18 52 24 C74 6 104 30 94 56 C104 76 84 94 66 86 C50 100 18 92 18 62Z" fill="#a8cf4a"/><path d="M34 44 C38 34 48 32 54 34" stroke="#d9f08a" stroke-width="7" fill="none" stroke-linecap="round"/>${eye(44, 58, 6)}${eye(68, 58, 6)}<path d="M66 86 C64 98 74 100 74 90" fill="#a8cf4a"/>`,
  ],
  snot: [
    110,
    130,
    `<path d="M20 8 H90 C92 34 86 40 84 62 C82 80 90 96 78 118 C68 128 58 116 62 96 C64 82 56 74 52 86 C48 102 30 100 32 78 C34 50 18 40 20 8Z" fill="#b6dc5a"/><path d="M34 22 C34 36 40 40 42 54" stroke="#e6f7a4" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  ],
  drool: [
    80,
    110,
    `<path d="M40 6 C54 38 74 54 74 76 C74 96 58 106 40 106 C22 106 6 96 6 76 C6 54 26 38 40 6Z" fill="#a9dcf5"/><path d="M22 74 C22 84 28 90 34 92" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  ],
  pee: [
    80,
    110,
    `<path d="M40 6 C54 38 74 54 74 76 C74 96 58 106 40 106 C22 106 6 96 6 76 C6 54 26 38 40 6Z" fill="#ffe14d"/><path d="M22 74 C22 84 28 90 34 92" stroke="#fffbd6" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  ],
  fart: [
    170,
    130,
    `<path d="M26 104 C0 96 6 62 32 64 C30 32 68 20 86 40 C106 16 146 32 140 62 C168 66 168 102 142 106 C130 128 98 124 88 114 C70 128 38 124 26 104Z" fill="#b7d968" opacity=".94"/>${ln('M50 74 C60 62 74 66 72 78 M92 62 C104 52 118 58 114 72 M84 98 C96 88 108 92 106 102', 6, '#8fb043')}`,
  ],
  butt: [
    150,
    120,
    `<path d="M75 26 C60 4 12 10 10 58 C8 100 44 116 75 104 C106 116 142 100 140 58 C138 10 90 4 75 26Z" fill="#ffcdb0"/>${ln('M75 28 V98', 6, '#e09a78')}<ellipse cx="40" cy="70" rx="15" ry="9" fill="#ff9d8f" opacity=".7"/><ellipse cx="110" cy="70" rx="15" ry="9" fill="#ff9d8f" opacity=".7"/>`,
  ],
  diaper: [
    140,
    100,
    `<path d="M10 14 H130 C132 40 112 48 104 66 C96 90 88 94 70 94 C52 94 44 90 36 66 C28 48 8 40 10 14Z" fill="#fff"/><path d="M10 14 H130 V30 H10Z" fill="#cfe9f7"/>${ln('M36 66 C46 54 52 54 58 62 M104 66 C94 54 88 54 82 62', 4, '#c9d6df')}<path d="M54 64 C58 80 82 80 86 64Z" fill="#c9a95a" opacity=".75"/>`,
  ],
  undies: [
    140,
    100,
    `<path d="M12 12 H128 L122 48 C104 50 92 64 88 90 H52 C48 64 36 50 18 48Z" fill="#fff"/><path d="M12 12 H128 V26 H12Z" fill="#e8483f"/>${[
      [40, 40],
      [98, 40],
      [70, 52],
      [70, 78],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y + 6} C${x - 12} ${y - 4} ${x - 4} ${y - 12} ${x} ${y - 4} C${x + 4} ${y - 12} ${x + 12} ${y - 4} ${x} ${y + 6}Z" fill="#ff8fab"/>`,
      )
      .join('')}`,
  ],
  dentures: [
    130,
    90,
    `<path d="M14 38 C14 8 116 8 116 38 C116 46 14 46 14 38Z" fill="#ff8fa5"/><path d="M14 54 C14 84 116 84 116 54 C116 46 14 46 14 54Z" fill="#ff8fa5"/>${[0, 1, 2, 3, 4, 5].map((i) => `<rect x="${23 + i * 14.5}" y="28" width="13" height="19" rx="4" fill="#fff"/><rect x="${23 + i * 14.5}" y="48" width="13" height="17" rx="4" fill="#fff"/>`).join('')}`,
  ],
  paper: [
    120,
    120,
    `<path d="M24 60 V114 C40 106 48 118 62 110 V60Z" fill="#fff"/><ellipse cx="66" cy="46" rx="44" ry="38" fill="#fff"/><ellipse cx="66" cy="46" rx="15" ry="13" fill="#d8c4a8"/><ellipse cx="66" cy="46" rx="30" ry="26" fill="none" stroke="#e4dce4" stroke-width="4"/><path d="M24 78 H60" stroke="#e4dce4" stroke-width="4" stroke-dasharray="6 6"/>`,
  ],
  toilet: [
    160,
    190,
    `<rect x="16" y="16" width="52" height="92" rx="11" fill="#eaf4f8"/><rect x="10" y="10" width="64" height="18" rx="8" fill="#fff"/><circle cx="60" cy="46" r="7" fill="#ffc23d"/><path d="M46 100 H150 C154 142 126 156 114 160 V184 H56 V152 C48 140 44 122 46 100Z" fill="#fff"/><path d="M40 92 H154 V108 H40Z" fill="#cfe3ec"/><path d="M62 124 C66 140 74 146 84 148" stroke="#dcebf1" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  ],
  /* things to eat */
  cake: [
    170,
    160,
    `<path d="M18 92 H152 V146 H18Z" fill="#f4c98a"/><path d="M34 52 H136 V96 H34Z" fill="#ffe0b0"/><path d="M18 92 H152 V106 C142 120 134 102 124 112 C114 124 106 104 94 114 C82 124 74 104 62 114 C50 122 42 104 34 114 C26 120 18 112 18 106Z" fill="#ff9db8"/><path d="M34 52 H136 V64 C126 76 118 60 108 70 C98 80 90 62 80 72 C70 80 60 62 50 70 C42 76 34 70 34 64Z" fill="#ff9db8"/>${[56, 85, 114].map((x, i) => `<rect x="${x - 5}" y="26" width="10" height="28" fill="${['#8fd3ff', '#ffd45e', '#8fe0c6'][i]}"/><path d="M${x} 4 C${x + 10} 16 ${x + 6} 26 ${x} 26 C${x - 6} 26 ${x - 10} 16 ${x} 4Z" fill="#ff9330"/>`).join('')}`,
  ],
  fish: [
    150,
    90,
    `<path d="M8 20 L44 44 L8 72Z" fill="#ff9330"/><path d="M34 45 C54 6 118 6 142 45 C118 84 54 84 34 45Z" fill="#4fa3e0"/><path d="M70 22 C80 36 80 54 70 68" stroke="#fff" stroke-opacity=".5" stroke-width="7" fill="none"/>${eye(114, 38, 9)}${ln('M126 58 Q118 64 110 58', 4)}`,
  ],
  tofu: [
    130,
    120,
    `<path d="M18 50 L66 30 L116 48 V94 L68 114 L18 96Z" fill="#c7b98a"/><path d="M18 50 L66 30 L116 48 L68 68Z" fill="#e2d7ad"/><path d="M68 68 V114" stroke="#a5966a" stroke-width="4"/><circle cx="40" cy="78" r="6" fill="#8d9a6a"/><circle cx="92" cy="82" r="7" fill="#8d9a6a"/>${ln('M40 22 q-10 -8 0 -18 M70 18 q-10 -8 0 -16 M98 24 q-10 -8 0 -18', 5, '#8fbf3f')}`,
  ],
  bun: [
    130,
    100,
    `<path d="M10 78 C6 34 38 14 65 14 C92 14 124 34 120 78 C120 94 10 94 10 78Z" fill="#fff6ea"/>${ln('M65 16 C60 30 50 38 40 40 M65 16 C70 30 80 38 90 40 M65 16 V44', 4, '#dbc8b2')}`,
  ],
  bread: [
    140,
    100,
    `<path d="M12 88 V54 C2 26 34 12 70 12 C106 12 138 26 128 54 V88Z" fill="#d9944a"/><path d="M22 82 V54 C14 34 40 22 70 22 C100 22 126 34 118 54 V82Z" fill="#ffe0b0"/>`,
  ],
  noodles: [
    150,
    120,
    `<path d="M18 50 C30 20 50 44 60 26 C74 12 84 44 98 26 C116 18 128 34 132 50Z" fill="#ffe08a"/>${ln('M34 46 C40 28 52 50 62 34 M74 44 C84 28 94 50 108 34', 5, '#e8b84a')}<path d="M10 50 H140 C138 92 110 114 75 114 C40 114 12 92 10 50Z" fill="#e8483f"/>${ln('M96 40 L142 4 M108 44 L150 14', 5, '#8a4b22')}`,
  ],
  chili: [
    120,
    110,
    `<path d="M34 24 C82 20 116 60 108 100 C84 100 24 78 20 38 C20 28 26 24 34 24Z" fill="#e8302f"/><path d="M34 26 C28 14 20 14 14 6" stroke="#4f9e43" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M20 34 C28 20 44 18 52 26 C42 34 30 38 20 34Z" fill="#4f9e43"/><path d="M50 42 C68 48 82 60 88 74" stroke="#ff8f7a" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  ],
  melon: [
    150,
    100,
    `<path d="M8 24 C12 74 44 94 75 94 C106 94 138 74 142 24Z" fill="#4f9e43"/><path d="M20 24 C24 64 50 82 75 82 C100 82 126 64 130 24Z" fill="#ff6f7a"/>${[
      [48, 42],
      [74, 38],
      [100, 42],
      [62, 60],
      [88, 60],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x} ${y - 6} C${x + 6} ${y} ${x + 4} ${y + 6} ${x} ${y + 6} C${x - 4} ${y + 6} ${x - 6} ${y} ${x} ${y - 6}Z" fill="${INK}"/>`,
      )
      .join('')}`,
  ],
  tea: [
    120,
    100,
    `<path d="M16 40 H88 C88 74 74 92 52 92 C30 92 16 74 16 40Z" fill="#8fd3ff"/>${ln('M88 48 C112 44 112 74 82 74', 8, '#8fd3ff')}<ellipse cx="52" cy="40" rx="36" ry="8" fill="#b5702f"/>${ln('M38 24 q-8 -8 0 -16 M62 24 q-8 -8 0 -16', 5, '#fff')}`,
  ],
  /* things to ride, and what a toilet can turn into */
  plane: [
    230,
    130,
    `<path d="M20 70 L8 26 H34 L60 62Z" fill="#e8483f"/><path d="M20 66 C70 44 150 40 196 54 C222 62 224 82 196 90 C140 104 60 100 20 82Z" fill="#fff"/><path d="M90 78 L60 124 H88 L142 82Z" fill="#8fd3ff"/>${[88, 112, 136].map((x) => `<circle cx="${x}" cy="66" r="7" fill="#4fa3e0"/>`).join('')}<path d="M176 56 C190 56 200 60 206 68 H176Z" fill="#4fa3e0"/>`,
  ],
  rocket: [
    130,
    220,
    `<path d="M36 150 L10 186 V204 L44 184 M94 150 L120 186 V204 L86 184" fill="#e8483f"/><path d="M65 6 C104 50 100 130 90 184 H40 C30 130 26 50 65 6Z" fill="#fff"/><path d="M65 6 C84 26 92 46 94 64 H36 C38 46 46 26 65 6Z" fill="#e8483f"/><circle cx="65" cy="92" r="17" fill="#8fd3ff" stroke="#b9c4d8" stroke-width="6"/><path d="M46 186 C42 206 60 204 65 218 C70 204 88 206 84 186Z" fill="#ff9330"/>`,
  ],
  car: [
    200,
    120,
    `<path d="M10 92 V66 C12 54 34 54 46 52 C56 26 72 18 100 18 C134 18 146 32 158 52 C184 54 192 62 192 92Z" fill="#ffb300"/><path d="M62 50 C68 34 78 30 94 30 V50Z M106 30 C126 30 136 38 142 50 H106Z" fill="#bff0f5"/><circle cx="54" cy="94" r="20" fill="${INK}"/><circle cx="150" cy="94" r="20" fill="${INK}"/><circle cx="54" cy="94" r="8" fill="#cfd6e4"/><circle cx="150" cy="94" r="8" fill="#cfd6e4"/><circle cx="184" cy="70" r="7" fill="#fff6c9"/>`,
  ],
  train: [
    220,
    150,
    `<rect x="16" y="50" width="100" height="72" rx="10" fill="#e8483f"/><rect x="28" y="62" width="34" height="26" rx="5" fill="#bff0f5"/><rect x="72" y="62" width="34" height="26" rx="5" fill="#bff0f5"/><path d="M112 66 H186 C204 66 208 122 196 122 H112Z" fill="#3b5a9a"/><path d="M160 66 V36 H184 V66Z" fill="${INK}"/><path d="M150 24 C150 8 190 8 192 24 C200 30 190 38 172 36 C156 38 144 32 150 24Z" fill="#e8edf5"/>${[40, 88, 138, 178].map((x) => `<circle cx="${x}" cy="128" r="17" fill="${INK}"/><circle cx="${x}" cy="128" r="7" fill="#ffc23d"/>`).join('')}`,
  ],
  volcano: [
    230,
    190,
    `<path d="M6 184 L82 60 H148 L224 184Z" fill="#8f5a5c"/><path d="M82 60 H148 L164 86 C154 104 146 84 136 98 C128 122 114 118 108 96 C98 84 88 106 74 74Z" fill="#ff7a2f"/><path d="M92 60 C86 34 106 40 104 14 C118 24 118 40 130 34 C142 44 134 54 138 60Z" fill="#ffc23d"/>`,
  ],
  /* what comes out of a bottom */
  lava: [
    170,
    130,
    `<path d="M8 124 C4 96 34 100 38 74 C42 50 60 60 66 34 C70 14 96 14 98 36 C102 62 122 52 126 76 C130 100 164 94 162 124Z" fill="#ff5a2a"/><path d="M34 124 C36 104 56 110 62 88 C66 66 90 70 94 92 C98 110 130 104 134 124Z" fill="#ffc23d"/><circle cx="26" cy="54" r="9" fill="#ff7a2f"/><circle cx="142" cy="40" r="7" fill="#ff7a2f"/>`,
  ],
  rainbow: [
    220,
    120,
    ['#f0453a', '#ff9330', '#ffd84a', '#4cb944', '#2f8fe0', '#7a4fd0']
      .map(
        (c, i) =>
          `<path d="M${10 + i * 11} 116 C${10 + i * 11} ${-20 + i * 17} ${210 - i * 11} ${-20 + i * 17} ${210 - i * 11} 116" fill="none" stroke="${c}" stroke-width="12"/>`,
      )
      .join(''),
  ],
  bubbles: [
    170,
    130,
    [
      [44, 84, 32],
      [100, 48, 40],
      [140, 100, 22],
      [82, 108, 14],
      [30, 30, 15],
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="#d9f6ff" fill-opacity=".75" stroke="#fff" stroke-width="5"/><path d="M${x - r * 0.55} ${y - r * 0.1} A${r * 0.6} ${r * 0.6} 0 0 1 ${x - r * 0.05} ${y - r * 0.6}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      )
      .join(''),
  ],
  fireworks: [
    190,
    170,
    [
      [62, 60, '#ff5d7e', 46],
      [134, 74, '#ffd45e', 52],
      [92, 128, '#7fe8ff', 34],
    ]
      .map(([x, y, c, r]) =>
        Array.from({ length: 10 }, (_, i) => {
          const a = (i / 10) * 6.283;
          return ln(`M${x + Math.cos(a) * r * 0.35} ${y + Math.sin(a) * r * 0.35} L${x + Math.cos(a) * r} ${y + Math.sin(a) * r}`, 6, c);
        }).join(''),
      )
      .join(''),
  ],
  /* things to wear */
  skirt: [
    150,
    100,
    `<path d="M42 10 H108 L142 88 C120 100 30 100 8 88Z" fill="#b48ad6"/><path d="M42 10 H108 V22 H42Z" fill="#7a4fd0"/><path d="M58 26 L44 92 M92 26 L106 92 M75 26 V94" stroke="#9a6cc4" stroke-width="5"/>`,
  ],
  icepants: [
    140,
    130,
    `<path d="M24 10 H116 L126 122 H82 L70 56 L58 122 H14Z" fill="#bdeaf7" stroke="#fff" stroke-width="5"/><path d="M36 26 L30 80 M100 30 L106 84" stroke="#fff" stroke-width="8" stroke-linecap="round"/><path d="M20 122 l6 12 l7 -12 M92 122 l6 12 l7 -12" fill="#bdeaf7"/>`,
  ],
  raincoat: [
    160,
    150,
    `<path d="M50 40 C50 6 110 6 110 40 L144 72 L126 92 L118 84 V146 H42 V84 L34 92 L16 72Z" fill="#ffd21f"/><path d="M60 44 C60 18 100 18 100 44 C100 58 60 58 60 44Z" fill="#c98a00"/><path d="M80 62 V142" stroke="#c98a00" stroke-width="4"/><circle cx="90" cy="86" r="5" fill="#c98a00"/><circle cx="90" cy="112" r="5" fill="#c98a00"/>`,
  ],
  robe: [
    160,
    160,
    `<path d="M56 14 H104 L146 60 L124 78 L118 70 L132 152 H28 L42 70 L36 78 L14 60Z" fill="#c23a50"/><path d="M56 14 H104 L92 152 H68Z" fill="#ffc23d"/><path d="M28 140 H132 V154 H28Z M50 14 H110 V28 H50Z" fill="#fff6f0"/>`,
  ],
  /* here, there and everywhere */
  moon: [
    180,
    180,
    `<circle cx="90" cy="90" r="80" fill="#fff1b8"/><circle cx="60" cy="62" r="15" fill="#ecd78c"/><circle cx="118" cy="104" r="20" fill="#ecd78c"/><circle cx="70" cy="124" r="10" fill="#ecd78c"/>`,
  ],
  school: [
    220,
    190,
    `<path d="M14 184 V84 H206 V184Z" fill="#ffd9a0"/><path d="M4 88 L110 26 L216 88Z" fill="#c4472f"/><path d="M110 26 V4 L138 12 L110 20" fill="#ffc23d" stroke="#8a4b22" stroke-width="4"/><circle cx="110" cy="68" r="13" fill="#fff"/>${ln('M110 60 V68 L116 72', 4)}<path d="M92 184 V134 C92 116 128 116 128 134 V184Z" fill="#8a4b22"/>${[34, 62, 142, 170].map((x) => `<rect x="${x}" y="108" width="20" height="26" rx="4" fill="#8fd3ff"/>`).join('')}`,
  ],
  tree: [
    180,
    220,
    `<path d="M78 214 V130 H104 V214Z" fill="#8a5a32"/><path d="M90 6 C130 6 142 36 134 52 C168 56 172 104 142 118 C134 146 98 146 90 134 C78 148 42 144 38 116 C6 102 14 56 46 52 C40 30 58 6 90 6Z" fill="#4f9e43"/><circle cx="66" cy="74" r="8" fill="#e8483f"/><circle cx="114" cy="92" r="8" fill="#e8483f"/>`,
  ],
  hill: [
    240,
    170,
    `<path d="M4 166 L92 28 L130 86 L156 54 L236 166Z" fill="#8a9a6a"/><path d="M92 28 L66 70 C80 82 88 64 98 78 C108 86 112 66 118 68Z" fill="#fff"/>`,
  ],
  sea: [
    260,
    90,
    `<path d="M0 30 Q20 4 44 24 Q66 2 90 24 Q112 2 136 24 Q158 2 182 24 Q204 2 228 24 Q246 8 260 26 V90 H0Z" fill="#3fa9c4"/><path d="M0 56 Q20 38 44 52 Q66 38 90 52 Q112 38 136 52 Q158 38 182 52 Q204 38 228 52 Q246 40 260 54" fill="none" stroke="#a9e0ec" stroke-width="6"/>`,
  ],
  bed: [
    230,
    140,
    `<path d="M8 26 H26 V136 H8Z M206 60 H224 V136 H206Z" fill="#8a4b22"/><path d="M20 84 H212 V116 H20Z" fill="#fff6f0"/><path d="M80 66 C120 58 180 60 212 80 V112 H80Z" fill="#c23a50"/><path d="M30 64 C40 54 70 56 76 66 V84 H30Z" fill="#fff"/><path d="M60 6 L68 22 L80 8 L92 22 L100 6 L104 32 H56Z" fill="#ffc23d"/>`,
  ],
  chest: [
    180,
    140,
    `<path d="M14 62 C14 26 38 14 90 14 C142 14 166 26 166 62Z" fill="#a8652f"/><path d="M14 62 H166 V130 H14Z" fill="#8a4b22"/><path d="M14 56 H166 V72 H14Z M34 16 V130 M146 16 V130" fill="#ffc23d" stroke="#ffc23d" stroke-width="8"/><rect x="76" y="54" width="28" height="32" rx="6" fill="#ffe08a"/><circle cx="90" cy="68" r="5" fill="${INK}"/>`,
  ],
  goldloo: null,
  money: [
    150,
    110,
    [
      [40, 78],
      [72, 86],
      [106, 78],
      [56, 52],
      [90, 52],
      [74, 26],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="22" fill="#ffc23d" stroke="#d9930f" stroke-width="5"/><path d="M${x} ${y - 10} V${y + 10} M${x - 8} ${y - 3} H${x + 8}" stroke="#d9930f" stroke-width="5" stroke-linecap="round"/>`,
      )
      .join(''),
  ],
  flower: [
    110,
    150,
    `<path d="M56 148 V80" stroke="#4f9e43" stroke-width="9"/><path d="M56 122 C34 122 28 106 28 100 C46 98 56 108 56 122Z" fill="#4f9e43"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="55" cy="26" rx="17" ry="24" fill="#ff8fb5" transform="rotate(${a} 55 52)"/>`).join('')}<circle cx="55" cy="52" r="15" fill="#ffd45e"/>`,
  ],
  foot: [
    120,
    140,
    `<path d="M38 6 H76 V72 C78 88 112 92 112 116 C112 132 92 134 68 134 C40 134 34 118 38 92Z" fill="#ffd9bf"/>${[
      [104, 108, 9],
      [92, 100, 7],
      [80, 96, 6],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffc4a0"/>`)
      .join('')}<circle cx="106" cy="108" r="5" fill="#ff8f8f"/>${ln('M14 60 q-10 -10 0 -20 M10 100 q-10 -10 0 -20', 5, '#8fbf3f')}`,
  ],
  scissors: [
    130,
    130,
    `${ln('M46 50 L112 112 M46 80 L112 18', 13, '#b9c4d8')}<circle cx="32" cy="38" r="18" fill="none" stroke="#e8483f" stroke-width="10"/><circle cx="32" cy="92" r="18" fill="none" stroke="#e8483f" stroke-width="10"/>`,
  ],
  lips: [
    120,
    80,
    `<path d="M8 38 C24 10 42 8 60 22 C78 8 96 10 112 38 C94 66 78 74 60 74 C42 74 26 66 8 38Z" fill="#ff4f7e"/>${ln('M12 38 C40 48 80 48 108 38', 5, '#b3265a')}`,
  ],
  book: [
    150,
    110,
    `<path d="M75 22 C58 8 30 8 8 14 V98 C30 92 58 94 75 104 C92 94 120 92 142 98 V14 C120 8 92 8 75 22Z" fill="#fff6f0" stroke="#7a4fd0" stroke-width="7"/><path d="M75 24 V100 M24 34 H58 M24 52 H58 M24 70 H50 M92 34 H126 M92 52 H126 M92 70 H118" stroke="#b9a6d0" stroke-width="5"/>`,
  ],
  bath: [
    220,
    130,
    `<path d="M10 56 H210 C210 100 190 118 160 118 H60 C30 118 10 100 10 56Z" fill="#fff"/><path d="M4 48 H216 V62 H4Z" fill="#cfe3ec"/>${[
      [50, 40, 18],
      [84, 32, 24],
      [124, 36, 20],
      [160, 34, 24],
      [186, 44, 14],
    ]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e4f7ff"/>`)
      .join('')}${ln('M50 118 L42 128 M170 118 L178 128', 9, '#ffc23d')}`,
  ],
  mic: [
    90,
    200,
    `${ln('M45 78 V190 M18 192 H72', 9, '#3b3152')}<circle cx="45" cy="40" r="30" fill="#6b7690"/><path d="M20 32 H70 M17 44 H73 M24 56 H66 M34 14 V66 M56 14 V66" stroke="#a9b1c6" stroke-width="4"/><path d="M22 62 H68 L62 84 H28Z" fill="#ffc23d"/>`,
  ],
  note: [
    80,
    110,
    `${ln('M30 86 V18 L70 8 V74', 8, '#7a4fd0')}<ellipse cx="20" cy="88" rx="15" ry="11" fill="#7a4fd0"/><ellipse cx="60" cy="76" rx="15" ry="11" fill="#7a4fd0"/>`,
  ],
  tear: [40, 56, `<path d="M20 4 C28 20 36 28 36 38 C36 48 28 54 20 54 C12 54 4 48 4 38 C4 28 12 20 20 4Z" fill="#7cc8f0"/>`],
  heart: [70, 64, `<path d="M35 60 C-4 34 6 2 24 6 C32 8 35 16 35 16 C35 16 38 8 46 6 C64 2 74 34 35 60Z" fill="#ff5d7e"/>`],
  water: [80, 110, `<path d="M40 6 C54 38 74 54 74 76 C74 96 58 106 40 106 C22 106 6 96 6 76 C6 54 26 38 40 6Z" fill="#4fb0e6"/>`],
  fire: [
    110,
    130,
    `<path d="M56 6 C64 34 100 48 98 86 C96 114 78 126 54 126 C28 126 12 110 12 86 C12 64 28 58 30 38 C42 44 44 54 46 60 C56 46 60 26 56 6Z" fill="#ff7a2f"/><path d="M56 62 C62 78 78 84 76 100 C74 116 64 120 54 120 C42 120 34 112 34 100 C34 88 50 82 56 62Z" fill="#ffd45e"/>`,
  ],
  /* the two who tell it */
  turtle: [
    230,
    200,
    `<path d="M20 160 C16 84 70 48 118 48 C166 48 196 92 192 156 C150 176 60 176 20 160Z" fill="#4f7d3a"/>${[
      [78, 92],
      [118, 78],
      [154, 100],
      [92, 130],
      [138, 134],
      [54, 130],
    ]
      .map(
        ([x, y]) =>
          `<path d="M${x - 16} ${y} L${x - 8} ${y - 14} H${x + 8} L${x + 16} ${y} L${x + 8} ${y + 14} H${x - 8}Z" fill="#6fa04f"/>`,
      )
      .join(
        '',
      )}<path d="M44 160 C36 196 72 196 76 170 M136 170 C140 196 176 196 170 160" fill="#8fbf6a"/><path d="M166 112 C156 60 176 36 200 40 C228 44 232 80 218 100 C206 124 176 134 166 112Z" fill="#a4cf7c"/><g fill="none" stroke="#c98a2e" stroke-width="4"><circle cx="190" cy="70" r="12"/><circle cx="214" cy="72" r="11"/></g>${eye(190, 70, 7)}${eye(213, 72, 7)}<path d="M178 98 C186 90 196 94 201 100 C206 94 218 92 224 100 C220 122 208 112 201 106 C194 114 180 120 178 98Z" fill="#fff6f0"/><path d="M164 128 L182 118 L182 140Z M200 128 L182 118 L182 140Z" fill="#c23a50"/>`,
  ],
  crane: [
    180,
    260,
    `${ln('M80 196 V252 M100 196 V252 M80 252 H66 M100 252 H114', 6, '#3b3152')}<path d="M20 140 C30 96 90 92 120 116 C140 134 140 176 112 196 C80 214 30 200 20 140Z" fill="#fff"/><path d="M14 138 C4 160 20 196 52 194 C40 178 40 160 46 146Z" fill="${INK}"/>${ln('M112 130 C150 110 104 76 130 50', 19, '#fff')}${ln('M118 118 C146 104 106 84 122 62', 11, INK)}<circle cx="136" cy="42" r="25" fill="#fff"/><path d="M116 28 C122 10 152 10 158 28 C146 22 128 22 116 28Z" fill="#e8302f"/>${eye(144, 42, 7)}<path d="M158 40 L200 48 L158 54Z" fill="#c98a2e"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${104 + i * 9}" cy="${128 + Math.abs(i - 2) * -4}" r="6" fill="#ffe6f0" stroke="#e8a9c0" stroke-width="2"/>`).join('')}${ln('M130 30 Q142 26 154 32', 3)}`,
  ],
};
ART.goldloo = [
  ART.toilet[0],
  ART.toilet[1],
  ART.toilet[2]
    .replaceAll('#fff"', '#ffc23d"')
    .replaceAll('#eaf4f8', '#ffb300')
    .replaceAll('#cfe3ec', '#ffe08a')
    .replaceAll('#dcebf1', '#fff1b8'),
];
// Somebody from another part of the sea can be lent to the stage, or drawn for it. make: gives a new picture every time.
const LENT = new Map();
export const lend = (n, make, w, h) => {
  if (typeof make === 'function') LENT.set(n, [w, h, make]);
  else ART[n] = [w, h, make];
};
export const names = () => [...Object.keys(ART), ...LENT.keys(), 'mermaid'];
export const size = (n) => (n === 'mermaid' ? [170, 260] : (LENT.get(n) || ART[n]).slice(0, 2));
const fat = (s) =>
  s
    .replace(/stroke="(?!none)[^"]*"/g, 'stroke="#fffaf4"')
    .replace(/stroke-width="([\d.]+)"/g, (_, n) => `stroke-width="${+n + 9}"`)
    .replace(/ (fill-)?opacity="[^"]*"/g, '')
    .replace(/fill="(?!none)[^"]*"/g, 'fill="#fffaf4"');
let made = 0;
// Cut out of paper: a white edge all the way around.
export function puppet(n) {
  if (n === 'mermaid') {
    const m = new Merfolk(playerLook(save.look), { mood: 'happy' });
    m.update(0);
    const s = m.svg;
    s.setAttribute('viewBox', '-130 -390 260 398');
    s.classList.add('cutout');
    return s;
  }
  if (LENT.has(n)) return LENT.get(n)[2]();
  const [w, h, art] = ART[n],
    id = `cut${++made}`,
    s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', `-8 -8 ${w + 16} ${h + 16}`);
  s.setAttribute('class', 'cutout');
  s.setAttribute('aria-hidden', 'true');
  s.innerHTML = `<g id="${id}" stroke="#fffaf4" stroke-width="9" stroke-linejoin="round">${fat(art)}</g>${art}`;
  return s;
}
