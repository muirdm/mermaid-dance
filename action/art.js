// Everything in the action game is drawn once, as pictures, and then copied to the screen very fast.
import { Merfolk, playerLook } from '../js/rig.js';
import { tall } from '../js/wardrobe.js';
import { creature } from '../js/creatures.js';
const INK = '#2a1838',
  EDGE = '#fff6f0';
const eye = (x, y, r = 7, look = -1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + look * r * 0.24}" cy="${y + r * 0.08}" r="${r * 0.68}" fill="${INK}"/><circle cx="${x + look * r * 0.24 + r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.25}" fill="#fff"/>`;
const ln = (d, w = 4, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const claw = (c, d) =>
  `<path d="M10 74 C-6 40 14 4 52 2 C44 18 46 30 56 38 C64 24 78 18 92 24 C100 62 66 92 34 88 C24 86 16 82 10 74Z" fill="${c}"/><path d="M22 66 C16 46 26 24 40 14" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".6"/>`;
const V = '#2a1838';
// name: [width, height in the picture, height on screen, drawing]
export const PICS = {
  crab1: [
    110,
    84,
    50,
    `${ln('M26 66 L12 80 M40 70 L32 82 M70 70 L78 82 M84 66 L98 80', 7, '#d6432f')}<path d="M16 50 C16 28 36 18 55 18 C74 18 94 28 94 50 C94 66 76 72 55 72 C34 72 16 66 16 50Z" fill="#ff7a5c"/><path d="M26 38 C32 30 42 26 50 26" stroke="#ffc0a8" stroke-width="5" fill="none" stroke-linecap="round"/>${ln('M40 22 L38 10 M66 22 L68 10', 5, '#ff7a5c')}${eye(37, 11, 9)}${eye(68, 11, 9)}${ln('M44 52 Q54 60 64 52')}<path d="M12 48 C-4 44 -4 22 10 16 C12 26 16 28 20 28 C20 20 24 16 30 16 C34 32 28 46 12 48Z M98 48 C114 44 114 22 100 16 C98 26 94 28 90 28 C90 20 86 16 80 16 C76 32 82 46 98 48Z" fill="#ff7a5c"/>`,
  ],
  crab2: [
    110,
    84,
    50,
    `${ln('M26 66 L20 82 M40 70 L42 82 M70 70 L66 82 M84 66 L90 82', 7, '#d6432f')}<path d="M16 48 C16 26 36 16 55 16 C74 16 94 26 94 48 C94 64 76 70 55 70 C34 70 16 64 16 48Z" fill="#ff7a5c"/><path d="M26 36 C32 28 42 24 50 24" stroke="#ffc0a8" stroke-width="5" fill="none" stroke-linecap="round"/>${ln('M40 20 L38 8 M66 20 L68 8', 5, '#ff7a5c')}${eye(37, 10, 9)}${eye(68, 10, 9)}${ln('M44 50 Q54 58 64 50')}<path d="M12 40 C-4 36 -4 14 10 8 C12 18 16 20 20 20 C20 12 24 8 30 8 C34 24 28 38 12 40Z M98 52 C114 48 114 26 100 20 C98 30 94 32 90 32 C90 24 86 20 80 20 C76 36 82 50 98 52Z" fill="#ff7a5c"/>`,
  ],
  urchin: [
    110,
    110,
    62,
    `<path d="${Array.from({ length: 16 }, (_, i) => {
      const a = (i / 16) * Math.PI * 2,
        b = a + Math.PI / 16,
        c = a - Math.PI / 16;
      return `M${55 + Math.cos(c) * 30} ${55 + Math.sin(c) * 30} L${55 + Math.cos(a) * 52} ${55 + Math.sin(a) * 52} L${55 + Math.cos(b) * 30} ${55 + Math.sin(b) * 30}Z`;
    }).join(
      '',
    )}" fill="#4a2a75"/><circle cx="55" cy="55" r="33" fill="#7a4fc0"/><path d="M34 46 C38 36 46 31 54 30" stroke="#b795ec" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ],
  urchinface: [110, 110, 62, `${eye(43, 54, 8)}${eye(66, 54, 8)}${ln('M34 43 L48 47 M76 43 L62 47', 5)}${ln('M46 72 Q55 65 64 72', 4)}`],
  gull1: [
    150,
    90,
    58,
    `<path d="M58 46 C50 20 66 4 88 0 C98 18 98 34 90 50Z" fill="#c9d4e2"/><path d="M36 40 C46 28 66 28 84 38 C104 40 124 48 146 44 C136 58 122 66 100 68 C76 74 48 70 38 56Z" fill="#fff"/><path d="M34 40 L6 50 L36 56Z" fill="#ffab2e"/>${eye(48, 42, 6)}${ln('M40 32 L52 35', 4)}<path d="M66 44 C62 22 74 8 92 4 C100 22 98 38 92 50Z" fill="#dfe7f0"/>`,
  ],
  gull2: [
    150,
    90,
    58,
    `<path d="M36 40 C46 28 66 28 84 38 C104 40 124 48 146 44 C136 58 122 66 100 68 C76 74 48 70 38 56Z" fill="#fff"/><path d="M34 40 L6 50 L36 56Z" fill="#ffab2e"/>${eye(48, 42, 6)}${ln('M40 32 L52 35', 4)}<path d="M64 46 C64 70 78 84 98 88 C104 70 102 58 94 46Z" fill="#c9d4e2"/>`,
  ],
  gulltell: [
    150,
    90,
    58,
    `<path d="M36 40 C46 28 66 28 84 38 C104 40 124 48 146 44 C136 58 122 66 100 68 C76 74 48 70 38 56Z" fill="#fff"/><path d="M36 36 L4 24 L30 46 L8 66 L38 58Z" fill="#ffab2e"/><path d="M30 46 L16 40 L18 52Z" fill="#c23a50"/>${eye(50, 40, 8)}${ln('M38 28 L56 33', 5)}<path d="M66 44 C58 20 70 2 94 0 C102 20 100 38 92 50Z" fill="#dfe7f0"/>`,
  ],
  barnacle1: [
    100,
    104,
    60,
    `<path d="M8 102 C10 60 26 30 38 26 L64 26 C76 30 92 60 94 102Z" fill="#c9a98a"/><path d="M26 100 C28 70 34 50 42 40 M50 100 L50 44 M74 100 C72 70 68 50 60 40" stroke="#94745a" stroke-width="5" fill="none"/><ellipse cx="51" cy="27" rx="20" ry="9" fill="#5a3a4a"/>${eye(38, 62, 8, 0)}${eye(62, 62, 8, 0)}${ln('M42 80 Q50 74 58 80')}`,
  ],
  barnacle2: [
    100,
    104,
    60,
    `<path d="M2 102 C2 66 18 36 34 30 L68 30 C84 36 100 66 100 102Z" fill="#dfb58f"/><path d="M22 100 C22 76 30 56 40 44 M50 100 L50 48 M78 100 C78 76 70 56 62 44" stroke="#a9805f" stroke-width="5" fill="none"/><ellipse cx="51" cy="29" rx="24" ry="13" fill="#c23a50"/><circle cx="51" cy="22" r="12" fill="#8d95a8"/>${eye(36, 64, 9, 0)}${eye(64, 64, 9, 0)}<circle cx="50" cy="84" r="6" fill="${V}"/>`,
  ],
  puffer1: [
    120,
    100,
    56,
    `<path d="M96 50 C108 34 118 34 120 40 C114 48 114 54 120 62 C116 70 106 66 96 56Z" fill="#e9a93a"/><path d="M14 52 C18 26 40 16 62 18 C86 20 102 36 102 52 C102 72 82 86 58 84 C34 82 14 72 14 52Z" fill="#ffd45e"/><path d="M20 62 C32 80 84 82 98 62 C90 80 76 86 58 84 C40 83 26 76 20 62Z" fill="#fff3d0"/>${eye(38, 44, 9)}${ln('M22 62 Q30 68 38 62')}<path class="f" d="M64 50 C78 46 84 54 82 64 C72 66 64 60 62 54Z" fill="#e9a93a"/>`,
  ],
  puffer2: [
    140,
    140,
    88,
    `<path d="${Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2,
        b = a + 0.14,
        c = a - 0.14;
      return `M${70 + Math.cos(c) * 48} ${70 + Math.sin(c) * 48} L${70 + Math.cos(a) * 68} ${70 + Math.sin(a) * 68} L${70 + Math.cos(b) * 48} ${70 + Math.sin(b) * 48}Z`;
    }).join(
      '',
    )}" fill="#e9a93a"/><circle cx="70" cy="70" r="51" fill="#ffd45e"/><path d="M24 88 C44 112 96 112 116 88 C108 112 90 121 70 121 C50 121 32 112 24 88Z" fill="#fff3d0"/>${eye(46, 60, 12)}${eye(88, 60, 12)}<ellipse cx="66" cy="88" rx="8" ry="6" fill="#7a1f3d"/>`,
  ],
  shell: [
    60,
    60,
    30,
    `<path d="M30 52 L22 56 L38 56Z" fill="#e8548f"/><path d="M30 52 C10 46 2 30 6 16 C10 6 18 4 22 8 C24 2 36 2 38 8 C42 4 50 6 54 16 C58 30 50 46 30 52Z" fill="#ff8fb8"/><path d="M30 50 L16 14 M30 50 L30 8 M30 50 L44 14" stroke="#d1497f" stroke-width="3.4" stroke-linecap="round"/><path d="M11 18 C12 13 15 11 18 11" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>`,
  ],
  pearl: [
    80,
    80,
    46,
    `<circle cx="40" cy="40" r="32" fill="#cfe4ff"/><path d="M40 8 A32 32 0 0 1 40 72 A40 40 0 0 0 40 8Z" fill="#a9b8f0"/><circle cx="29" cy="28" r="9" fill="#fff"/><path d="M18 52 Q34 66 52 60" stroke="#ffc6e4" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  ],
  heart: [
    80,
    76,
    36,
    `<path d="M40 72 C10 50 2 34 6 20 C10 4 32 2 40 18 C48 2 70 4 74 20 C78 34 70 50 40 72Z" fill="#ff5d7e"/><path d="M18 24 C20 17 25 15 29 16" stroke="#ffd0da" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  ],
  noheart: [80, 76, 36, `<path d="M40 72 C10 50 2 34 6 20 C10 4 32 2 40 18 C48 2 70 4 74 20 C78 34 70 50 40 72Z" fill="#6b4f78"/>`],
  clam1: [
    140,
    70,
    48,
    `<path d="M6 48 C10 18 40 6 70 6 C100 6 130 18 134 48Z" fill="#b48ad6"/><path d="M70 8 V46 M44 12 L36 46 M96 12 L104 46 M22 24 L16 46 M118 24 L124 46" stroke="#8d62b5" stroke-width="5" stroke-linecap="round"/><path d="M4 48 C20 72 120 72 136 48Z" fill="#9a70c4"/>`,
  ],
  clam2: [
    150,
    130,
    88,
    `<path d="M8 66 C6 26 40 4 75 4 C110 4 144 26 142 66Z" fill="#b48ad6"/><path d="M20 66 C22 34 46 18 75 18 C104 18 128 34 130 66Z" fill="#ffd6ea"/><path d="M75 6 V22 M42 14 L48 28 M108 14 L102 28" stroke="#8d62b5" stroke-width="5" stroke-linecap="round"/><path d="M10 100 C26 128 124 128 140 100 C120 84 30 84 10 100Z" fill="#9a70c4"/><path d="M20 98 C40 108 110 108 130 98 C116 84 34 84 20 98Z" fill="#ffd6ea"/><circle cx="75" cy="76" r="21" fill="#fff"/><circle cx="68" cy="69" r="6" fill="#ffe9f6"/>`,
  ],
  chest1: [
    130,
    104,
    66,
    `<path d="M8 44 C10 16 28 6 65 6 C102 6 120 16 122 44Z" fill="#c9793a"/><path d="M6 44 H124 V96 C124 100 122 102 118 102 H12 C8 102 6 100 6 96Z" fill="#a85f2a"/><path d="M28 10 V102 M102 10 V102" stroke="#ffd45e" stroke-width="10"/><path d="M6 46 H124" stroke="#ffd45e" stroke-width="8"/><rect x="52" y="36" width="26" height="30" rx="6" fill="#ffd45e"/><circle cx="65" cy="48" r="5" fill="${V}"/><path d="M65 50 V59" stroke="${V}" stroke-width="4"/>`,
  ],
  // the clam that only opens under water: shut, open, and empty
  bigclam0: [
    170,
    104,
    84,
    `<path d="M8 62 C2 20 40 6 85 6 C130 6 168 20 162 62 C152 52 140 52 132 62 C122 52 110 52 102 62 C96 52 74 52 68 62 C60 52 48 52 38 62 C30 52 18 52 8 62Z" fill="#b48ad6"/><path d="M85 12 V44 M56 18 L46 44 M114 18 L124 44" stroke="#8d5fb5" stroke-width="6" stroke-linecap="round"/><path d="M8 62 C18 52 30 52 38 62 C48 52 60 52 68 62 C74 52 96 52 102 62 C110 52 122 52 132 62 C140 52 152 52 162 62 C160 92 128 100 85 100 C42 100 10 92 8 62Z" fill="#9a70c4"/><path d="M50 40 q8 6 16 0 M104 40 q8 6 16 0" stroke="${INK}" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  ],
  bigclam1: [
    170,
    124,
    100,
    `<path d="M8 50 C2 12 40 4 85 4 C130 4 168 12 162 50 C152 40 140 40 132 50 C122 40 110 40 102 50 C96 40 74 40 68 50 C60 40 48 40 38 50 C30 40 18 40 8 50Z" fill="#b48ad6"/><path d="M85 10 V34 M56 14 L46 34 M114 14 L124 34" stroke="#8d5fb5" stroke-width="6" stroke-linecap="round"/><path d="M16 54 H154 L146 96 H24Z" fill="#5a2f6b"/><circle cx="85" cy="72" r="19" fill="#ffe9a8"/><circle cx="79" cy="66" r="6" fill="#fff"/><path d="M8 86 C18 76 30 76 38 86 C48 76 60 76 68 86 C74 76 96 76 102 86 C110 76 122 76 132 86 C140 76 152 76 162 86 C160 112 128 120 85 120 C42 120 10 112 8 86Z" fill="#9a70c4"/><circle cx="58" cy="30" r="9" fill="#fff"/><circle cx="59" cy="31" r="5" fill="${INK}"/><circle cx="112" cy="30" r="9" fill="#fff"/><circle cx="111" cy="31" r="5" fill="${INK}"/>`,
  ],
  bigclam2: [
    170,
    124,
    100,
    `<path d="M8 50 C2 12 40 4 85 4 C130 4 168 12 162 50 C152 40 140 40 132 50 C122 40 110 40 102 50 C96 40 74 40 68 50 C60 40 48 40 38 50 C30 40 18 40 8 50Z" fill="#b48ad6"/><path d="M85 10 V34 M56 14 L46 34 M114 14 L124 34" stroke="#8d5fb5" stroke-width="6" stroke-linecap="round"/><path d="M16 54 H154 L146 96 H24Z" fill="#5a2f6b"/><path d="M8 86 C18 76 30 76 38 86 C48 76 60 76 68 86 C74 76 96 76 102 86 C110 76 122 76 132 86 C140 76 152 76 162 86 C160 112 128 120 85 120 C42 120 10 112 8 86Z" fill="#9a70c4"/><circle cx="58" cy="30" r="9" fill="#fff"/><circle cx="59" cy="31" r="5" fill="${INK}"/><circle cx="112" cy="30" r="9" fill="#fff"/><circle cx="111" cy="31" r="5" fill="${INK}"/>`,
  ],
  chest2: [
    130,
    124,
    78,
    `<path d="M8 46 C6 10 24 2 65 2 C106 2 124 10 122 46 L112 60 H18Z" fill="#8a4b22"/><path d="M16 60 H114 V70 H16Z" fill="#5a2f18"/><path d="M6 66 H124 V116 C124 120 122 122 118 122 H12 C8 122 6 120 6 116Z" fill="#a85f2a"/><path d="M28 68 V122 M102 68 V122" stroke="#ffd45e" stroke-width="10"/><path d="M6 68 H124" stroke="#ffd45e" stroke-width="8"/>`,
  ],
  sponge: [
    150,
    80,
    50,
    `<path d="M10 74 C2 50 8 20 30 12 C50 2 100 2 120 12 C142 20 148 50 140 74Z" fill="#ffb84d"/><path d="M12 22 C40 6 110 6 138 22 C128 34 22 34 12 22Z" fill="#ffd98a"/><g fill="#d98a2b"><ellipse cx="38" cy="50" rx="9" ry="7"/><ellipse cx="72" cy="58" rx="7" ry="5"/><ellipse cx="102" cy="46" rx="10" ry="8"/><ellipse cx="124" cy="62" rx="5" ry="4"/><ellipse cx="60" cy="40" rx="4" ry="3"/></g>`,
  ],
  crate: [
    240,
    60,
    36,
    `<path d="M4 8 H236 V44 C236 50 232 52 228 52 H12 C8 52 4 50 4 44Z" fill="#c9793a"/><path d="M4 8 H236 V20 H4Z" fill="#e0a060"/><path d="M62 10 V52 M122 10 V52 M182 10 V52" stroke="#8a4b22" stroke-width="4"/><circle cx="30" cy="34" r="4" fill="#8a4b22"/><circle cx="210" cy="34" r="4" fill="#8a4b22"/>`,
  ],
  gate: [
    320,
    300,
    290,
    `<path d="M10 300 V120 C10 40 90 6 160 6 C230 6 310 40 310 120 V300Z" fill="#c98a62"/><path d="M28 300 V122 C28 54 98 24 160 24 C222 24 292 54 292 122 V300Z" fill="#e0a878"/><path d="M14 200 H56 M264 200 H306 M12 250 H56 M264 250 H308 M20 150 H60 M260 150 H300 M46 78 L76 104 M274 78 L244 104 M108 34 L118 66 M212 34 L202 66" stroke="#b97650" stroke-width="7" stroke-linecap="round"/><path d="M62 300 V160 C62 100 104 66 160 66 C216 66 258 100 258 160 V300Z" fill="#fff3d9"/><path d="M76 300 V162 C76 110 112 80 160 80 C208 80 244 110 244 162 V300Z" fill="#2b2f6b"/><path d="M96 300 V176 C96 132 122 106 160 106 C198 106 224 132 224 176 V300Z" fill="#3a57a0"/><path d="M120 300 V200 C120 166 136 146 160 146 C184 146 200 166 200 200 V300Z" fill="#5fc9d8"/><path d="M160 -4 C146 -4 140 8 142 18 C130 14 120 22 122 34 L160 62 L198 34 C200 22 190 14 178 18 C180 8 174 -4 160 -4Z" fill="#ff8fb8"/><path d="M160 56 V8 M160 56 L142 24 M160 56 L178 24" stroke="#d1497f" stroke-width="5" stroke-linecap="round"/>`,
  ],
  leaf: [
    84,
    220,
    212.7,
    `<path d="M0 220 V82 C0 30 36 0 84 0 V220Z" fill="#b48ad6"/><path d="M84 220 L14 62 M84 220 L40 24 M84 220 L66 8 M84 220 L2 112 M84 220 L0 164" stroke="#8d62b5" stroke-width="6" stroke-linecap="round"/><circle cx="66" cy="142" r="9" fill="#ffd45e"/>`,
    0,
  ],
  ...Object.fromEntries(
    [
      '<path d="M20 60 C16 34 38 24 60 24 C82 24 104 34 100 60 C98 74 80 80 60 80 C40 80 22 74 20 60Z"/><path d="M18 52 C2 48 2 26 16 20 C18 30 24 32 28 32 M102 52 C118 48 118 26 104 20 C102 30 96 32 92 32"/>',
      '<path d="M18 52 C30 26 74 20 94 48 L112 32 V72 L94 58 C74 84 30 80 18 52Z"/><path d="M52 26 C60 10 76 12 80 28"/>',
      '<path d="M24 80 C20 50 34 44 40 30 C46 12 76 12 80 32 C82 48 72 52 78 80Z"/><path d="M40 32 L20 40 L42 46"/><path d="M58 54 C72 50 78 64 72 76"/>',
      '<path d="M14 80 H86 C108 80 106 58 100 34 M100 34 L92 18 M100 34 L112 20"/><circle cx="52" cy="50" r="30"/><path d="M52 50 m0 -16 a16 16 0 1 1 -16 16 a9 9 0 0 1 16 3"/>',
    ].flatMap((b, i) => {
      const at = [
          [46, 72, 48],
          [34, 52, 48],
          [50, 66, 30],
          [94, 106, 44],
        ][i],
        pic = (c, d, awake) =>
          `<path d="M14 84 H106 L112 122 H8Z" fill="#8d8398"/><path d="M14 84 H106 V96 H14Z" fill="#b3a9bd"/><g fill="${c}" stroke="${d}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${b}</g>` +
          [at[0], at[1]]
            .map((x) =>
              awake
                ? eye(x, at[2], 8, 0)
                : `<path d="M${x - 6} ${at[2]} q6 6 12 0" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`,
            )
            .join('');
      return [
        [`statue${i}`, [120, 126, 104, pic('#a39db0', '#756d85', false)]],
        [
          `awake${i}`,
          [120, 126, 104, pic(['#ff9a7a', '#7fd0ee', '#fff0c9', '#b9e08a'][i], ['#c9543a', '#3f86b8', '#c9a25a', '#6a9a45'][i], true)],
        ],
      ];
    }),
  ),
  lever0: [
    80,
    90,
    66,
    `<path d="M40 74 L18 26" stroke="#8a5a3a" stroke-width="11" stroke-linecap="round"/><circle cx="17" cy="22" r="14" fill="#4f97ea"/><path d="M10 90 V74 Q12 62 40 62 Q68 62 70 74 V90Z" fill="#8f98ab"/>`,
  ],
  lever1: [
    80,
    90,
    66,
    `<path d="M40 74 L62 26" stroke="#8a5a3a" stroke-width="11" stroke-linecap="round"/><circle cx="63" cy="22" r="14" fill="#5fc9d8"/><path d="M10 90 V74 Q12 62 40 62 Q68 62 70 74 V90Z" fill="#8f98ab"/>`,
  ],
  barrels: [
    100,
    250,
    240,
    [0, 84, 168]
      .map(
        (y, i) =>
          `<path transform="translate(${i % 2 ? 3 : 0} ${y})" d="M12 4 H88 Q98 40 88 78 H12 Q2 40 12 4Z" fill="${['#c9793a', '#b5662f', '#c9793a'][i]}"/><path d="M8 ${y + 18} H92 M8 ${y + 62} H92" stroke="#6b7690" stroke-width="8"/><path d="M36 ${y + 6} V${y + 76} M64 ${y + 6} V${y + 76}" stroke="#8a4b22" stroke-width="3"/>`,
      )
      .join(''),
  ],
  ...Object.fromEntries(
    [
      '<path d="M20 60 C16 34 38 24 60 24 C82 24 104 34 100 60 C98 74 80 80 60 80 C40 80 22 74 20 60Z"/><path d="M18 52 C2 48 2 26 16 20 M102 52 C118 48 118 26 104 20" fill="none"/>',
      '<path d="M18 52 C30 26 74 20 94 48 L112 32 V72 L94 58 C74 84 30 80 18 52Z"/>',
      '<path d="M24 80 C20 50 34 44 40 30 C46 12 76 12 80 32 C82 48 72 52 78 80Z"/><path d="M80 30 L100 38 L78 44"/>',
      '<path d="M14 80 H86 C108 80 106 58 100 34 M100 34 L92 18 M100 34 L112 20" fill="none"/><circle cx="52" cy="50" r="28"/>',
    ].map((b, i) => [
      `mural${i}`,
      [120, 90, 78, `<g fill="#8a4b2e" stroke="#8a4b2e" stroke-width="8" stroke-linejoin="round" stroke-linecap="round">${b}</g>`, 0],
    ]),
  ),
  // the passages. Each one looks like the place it goes to
  // the Jellyworks
  blob: [
    100,
    84,
    50,
    `<path d="M8 82 C2 44 20 8 50 8 C80 8 98 44 92 82 C84 88 76 76 68 82 C60 88 56 78 50 82 C44 88 38 76 30 82 C22 88 14 76 8 82Z" fill="#ff7ab0" fill-opacity=".93"/><path d="M22 52 C22 34 32 22 44 20" stroke="#ffd0e4" stroke-width="8" fill="none" stroke-linecap="round"/>${eye(36, 46, 9, 0)}${eye(64, 46, 9, 0)}${ln('M42 62 Q50 70 58 62')}`,
  ],
  stamp: [
    220,
    100,
    64,
    `<path d="M20 4 H200 L212 40 H8Z" fill="#8f97ad"/><path d="M8 38 H212 V58 H8Z" fill="#6b7690"/><path d="M14 58 H206 C200 72 196 96 180 96 C168 96 170 78 152 78 C136 78 138 96 124 96 C112 96 114 78 110 78 C106 78 108 96 96 96 C82 96 84 78 68 78 C50 78 52 96 40 96 C24 96 20 72 14 58Z" fill="#c4cad8"/><path d="M34 14 H100" stroke="#c4cad8" stroke-width="7" stroke-linecap="round"/><path d="M24 48 h12 M54 48 h12 M84 48 h12 M114 48 h12 M144 48 h12 M174 48 h12" stroke="#ffd45e" stroke-width="7" stroke-linecap="round"/>`,
  ],
  valve0: [
    90,
    110,
    78,
    `<path d="M36 110 V60 H54 V110Z" fill="#6b7690"/><g fill="none" stroke="#ff5d7e" stroke-width="10"><circle cx="45" cy="42" r="30"/><path d="M45 12 V72 M15 42 H75" stroke-linecap="round"/></g><circle cx="45" cy="42" r="10" fill="#ffd45e"/>`,
  ],
  valve1: [
    90,
    110,
    78,
    `<path d="M36 110 V60 H54 V110Z" fill="#6b7690"/><g fill="none" stroke="#ff5d7e" stroke-width="10" transform="rotate(45 45 42)"><circle cx="45" cy="42" r="30"/><path d="M45 12 V72 M15 42 H75" stroke-linecap="round"/></g><circle cx="45" cy="42" r="10" fill="#ffd45e"/>`,
  ],
  bigbucket: [
    220,
    130,
    112,
    `<path d="M8 18 H212 L190 122 C188 128 184 130 178 130 H42 C36 130 32 128 30 122Z" fill="#8f97ad"/><path d="M4 8 H216 V28 H4Z" fill="#c4cad8"/><path d="M24 60 H196 M30 92 H190" stroke="#6b7690" stroke-width="7"/><path d="M110 46 l6 13 l14 2 l-10 10 l2 14 l-12 -7 l-12 7 l2 -14 l-10 -10 l14 -2z" fill="#ffd45e"/>`,
  ],
  spout: [
    120,
    100,
    78,
    `<path d="M36 0 H84 V44 H36Z" fill="#6b7690"/><path d="M26 36 H94 L108 84 H12Z" fill="#8f97ad"/><path d="M6 80 H114 V98 H6Z" fill="#c4cad8"/><path d="M46 6 V30" stroke="#c4cad8" stroke-width="7" stroke-linecap="round"/>`,
  ],
  jars: [
    150,
    130,
    96,
    `<path d="M6 126 V52 C6 40 14 36 22 36 H50 C58 36 66 40 66 52 V126Z" fill="#fff" fill-opacity=".55"/><path d="M10 122 V70 H62 V122Z" fill="#ff8fb8"/><path d="M12 24 H60 V38 H12Z" fill="#ffd45e"/><path d="M78 126 V40 C78 26 86 22 94 22 H128 C136 22 144 26 144 40 V126Z" fill="#fff" fill-opacity=".55"/><path d="M82 122 V56 H140 V122Z" fill="#8fd16a"/><path d="M84 8 H138 V24 H84Z" fill="#ff6f59"/><path d="M20 78 V108 M94 66 V104" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M24 126 H48 M96 126 H128" stroke="#2a1838" stroke-width="0"/>`,
  ],
  jellyball: [
    90,
    90,
    48,
    `<circle cx="45" cy="45" r="38" fill="#ff7ab0"/><path d="M20 40 C22 26 32 18 44 17" stroke="#ffd0e4" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="60" cy="60" r="6" fill="#e8548f"/>`,
  ],
  jwave: [
    120,
    100,
    58,
    `<path d="M4 98 C10 60 30 30 66 8 C60 26 66 36 80 38 C76 48 84 56 96 56 C92 72 104 84 116 98Z" fill="#ff7ab0"/><path d="M22 90 C28 66 42 46 58 32" stroke="#ffd0e4" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  ],
  gary: [
    280,
    230,
    214,
    `<path d="M10 224 C-2 170 14 120 34 92 C40 40 84 8 140 8 C196 8 240 40 246 92 C266 120 282 170 270 224 C258 236 244 216 228 224 C210 234 200 216 184 224 C168 232 156 216 140 224 C124 232 112 216 96 224 C80 234 70 216 52 224 C36 234 22 214 10 224Z" fill="#ff6aa6" fill-opacity=".94"/><path d="M36 94 C70 108 210 108 244 94" stroke="#e0407f" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M58 118 C48 150 46 180 50 208 M104 126 C98 156 98 184 100 208 M176 126 C182 156 182 184 180 208 M222 118 C232 150 234 180 230 208" stroke="#e0407f" stroke-width="7" fill="none" stroke-linecap="round" opacity=".7"/><path d="M62 74 C68 46 94 28 124 26" stroke="#ffc6de" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="196" cy="176" r="8" fill="#ffc6de"/><circle cx="84" cy="190" r="6" fill="#ffc6de"/>`,
  ],
  garyface: [
    160,
    110,
    98,
    `${eye(42, 40, 24, 0)}${eye(118, 40, 24, 0)}${ln('M12 22 L54 8 M148 22 L106 8', 9)}<path d="M44 86 Q80 70 116 86 Q80 98 44 86Z" fill="#7a1f3d"/>`,
  ],
  garydizzy: [
    160,
    110,
    98,
    `<path d="M42 40 m-20 0 a20 20 0 1 1 20 20 a13 13 0 1 1 8 -24 M118 40 m-20 0 a20 20 0 1 1 20 20 a13 13 0 1 1 8 -24" stroke="${V}" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="80" cy="88" rx="13" ry="11" fill="#7a1f3d"/>`,
  ],
  garyhappy: [
    160,
    110,
    98,
    `${eye(42, 40, 24, 0)}${eye(118, 40, 24, 0)}<path d="M50 76 Q80 70 110 76 Q102 106 80 106 Q58 106 50 76Z" fill="#7a1f3d"/>`,
  ],
  // Rush Hour
  cab: [
    180,
    96,
    70,
    `<path d="M14 58 C12 36 30 26 48 24 L62 6 H122 L136 24 C160 26 172 40 170 60 C170 76 158 82 146 82 H34 C20 82 14 74 14 58Z" fill="#ffc23d"/><path d="M66 12 H88 V28 H54Z M96 12 H118 L130 28 H96Z" fill="#cfeef7"/><path d="M14 46 H170 V56 H14Z" fill="#fff"/><path d="M14 46 h14 v10 h-14Z M42 46 h14 v10 h-14Z M70 46 h14 v10 h-14Z M98 46 h14 v10 h-14Z M126 46 h14 v10 h-14Z M154 46 h14 v10 h-14Z" fill="#2a1838"/><path d="M14 58 L-2 40 L2 62 L-4 80Z" fill="#f09a1f"/><circle cx="50" cy="82" r="12" fill="#2a1838"/><circle cx="132" cy="82" r="12" fill="#2a1838"/><circle cx="50" cy="82" r="5" fill="#cfd6e4"/><circle cx="132" cy="82" r="5" fill="#cfd6e4"/>${eye(158, 36, 8, 0)}${ln('M150 68 Q158 74 166 68')}`,
  ],
  dart: [
    190,
    80,
    56,
    `<path d="M40 40 C58 14 116 12 140 34 L188 38 L140 46 C118 68 60 66 40 40Z" fill="#4f7fd1"/><path d="M42 40 L10 14 L20 40 L10 66Z" fill="#3a62ab"/><path d="M84 18 L98 -2 L110 18Z" fill="#3a62ab"/><path d="M52 48 C78 62 112 58 134 44 C110 50 78 52 52 48Z" fill="#d7e6fb"/><path d="M104 44 L112 40 L118 46 L112 66 L106 62Z" fill="#e8302f"/><path d="M62 56 H96 V78 H62Z" fill="#8a5a3a"/><path d="M72 56 V50 H86 V56" stroke="#8a5a3a" stroke-width="5" fill="none"/><path d="M62 64 H96" stroke="#ffd45e" stroke-width="4"/>${eye(124, 30, 7, 0)}${ln('M112 18 L132 22', 4)}`,
  ],
  fishface: [
    60,
    60,
    26,
    `<path d="M8 30 C8 12 24 6 34 6 C48 6 54 18 54 30 C54 44 46 54 32 54 C18 54 8 46 8 30Z" fill="#ff9d5c"/>${eye(22, 26, 7, 0)}${eye(42, 26, 7, 0)}${ln('M26 42 H40')}`,
  ],
  eelhead: [
    190,
    120,
    104,
    `<path d="M4 20 C40 8 96 4 134 22 C168 38 184 60 180 78 C176 96 144 106 104 106 H4Z" fill="#3f9c8f"/><path d="M4 74 H178 C172 96 140 106 104 106 H4Z" fill="#e8f4d8"/><path d="M4 66 H180" stroke="#2c7a70" stroke-width="7"/><path d="M30 20 C44 -6 96 -8 112 14Z" fill="#26375a"/><path d="M20 18 H122 V28 H20Z" fill="#ffd45e"/><circle cx="164" cy="50" r="13" fill="#fff6c9"/>`,
  ],
  eelface: [
    90,
    70,
    58,
    `${eye(24, 26, 16, 0)}${eye(62, 26, 16, 0)}${ln('M8 6 L36 14 M80 6 L52 14', 7)}<path d="M20 56 Q44 48 68 56" stroke="#2a1838" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ],
  eeldizzy: [
    90,
    70,
    58,
    `<path d="M24 26 m-13 0 a13 13 0 1 1 13 13 a8 8 0 1 1 5 -15 M64 26 m-13 0 a13 13 0 1 1 13 13 a8 8 0 1 1 5 -15" stroke="#2a1838" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M30 50 H58 C58 68 30 68 30 50Z" fill="#7a1f3d"/><path d="M36 58 H52 V70 C52 76 36 76 36 70Z" fill="#ff8fb8"/>`,
  ],
  eelhappy: [
    90,
    70,
    58,
    `${eye(24, 26, 16, 0)}${eye(62, 26, 16, 0)}<path d="M20 48 Q44 44 70 48 Q62 70 44 70 Q28 70 20 48Z" fill="#7a1f3d"/>`,
  ],
  eelcar: [
    130,
    100,
    86,
    `<path d="M4 14 H126 V90 H4Z" fill="#3f9c8f"/><path d="M4 64 H126 V90 H4Z" fill="#e8f4d8"/><path d="M4 58 H126" stroke="#2c7a70" stroke-width="7"/><path d="M4 14 H126 V22 H4Z" fill="#2c7a70"/><path d="M18 28 H56 V52 H18Z M74 28 H112 V52 H74Z" fill="#fff1b8"/>`,
  ],
  eeltail: [
    130,
    100,
    86,
    `<path d="M126 14 V90 C80 88 40 70 4 40 C40 26 84 16 126 14Z" fill="#3f9c8f"/><path d="M126 64 V90 C86 88 50 76 20 56 C60 66 90 64 126 64Z" fill="#e8f4d8"/><circle cx="22" cy="42" r="7" fill="#e8302f"/>`,
  ],
  // the Unlit Bit
  lamp0: [
    80,
    150,
    112,
    `<path d="M34 60 H46 V140 H34Z" fill="#8a7bc4"/><path d="M18 140 H62 V150 H18Z" fill="#6d5fa8"/><path d="M12 56 C4 20 22 2 40 2 C58 2 76 20 68 56 C52 66 28 66 12 56Z" fill="#6f65a0"/><path d="M40 6 V58 M24 12 L30 58 M56 12 L50 58" stroke="#544a86" stroke-width="5" stroke-linecap="round"/>`,
  ],
  lamp1: [
    80,
    150,
    112,
    `<path d="M34 60 H46 V140 H34Z" fill="#8a7bc4"/><path d="M18 140 H62 V150 H18Z" fill="#6d5fa8"/><path d="M12 56 C4 20 22 2 40 2 C58 2 76 20 68 56 C52 66 28 66 12 56Z" fill="#ffd45e"/><path d="M40 6 V58 M24 12 L30 58 M56 12 L50 58" stroke="#ffb52e" stroke-width="5" stroke-linecap="round"/><path d="M22 34 C22 20 30 12 36 12" stroke="#fff6d0" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ],
  bud0: [
    90,
    90,
    62,
    `<path d="M45 90 C40 78 42 70 45 62" stroke="#5fae7a" stroke-width="8" fill="none"/><path d="M45 66 C20 62 18 34 45 8 C72 34 70 62 45 66Z" fill="#9b7fd6"/><path d="M45 66 C36 52 36 30 45 10 C54 30 54 52 45 66Z" fill="#b79be8"/>${ln('M30 48 Q35 52 40 48 M50 48 Q55 52 60 48')}`,
  ],
  bud1: [
    130,
    130,
    100,
    `${[0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="65" cy="28" rx="19" ry="28" fill="#ff9fd0" transform="rotate(${a} 65 65)"/>`).join('')}<circle cx="65" cy="65" r="24" fill="#ffd45e"/>${eye(56, 62, 6, 0)}${eye(74, 62, 6, 0)}${ln('M56 74 Q65 82 74 74')}`,
  ],
  spark: [
    70,
    70,
    46,
    `<path d="M35 2 L43 26 L68 35 L43 44 L35 68 L27 44 L2 35 L27 26Z" fill="#fff1a8"/><circle cx="35" cy="35" r="12" fill="#fff"/>`,
  ],
  shade: [
    120,
    100,
    74,
    `<path d="M10 92 C2 50 24 8 60 8 C96 8 118 50 110 92 C100 82 92 98 82 88 C74 80 66 98 56 88 C46 80 40 98 30 88 C22 82 18 86 10 92Z" fill="#2a2050"/>`,
  ],
  shadeeyes: [
    90,
    40,
    30,
    `<ellipse cx="24" cy="20" rx="13" ry="17" fill="#ffe27a"/><ellipse cx="66" cy="20" rx="13" ry="17" fill="#ffe27a"/><ellipse cx="26" cy="22" rx="5" ry="9" fill="#2a1838"/><ellipse cx="64" cy="22" rx="5" ry="9" fill="#2a1838"/>`,
    0,
  ],
  fluff: [
    70,
    60,
    40,
    `<path d="M8 40 C0 30 8 20 14 20 C14 8 28 4 34 10 C42 2 56 8 56 18 C66 20 68 32 62 40 C64 50 52 56 46 52 C40 60 26 58 24 52 C14 56 6 50 8 40Z" fill="#cbbdf0"/>${eye(27, 32, 6, 0)}${eye(44, 32, 6, 0)}${ln('M32 42 Q36 46 40 42')}`,
  ],
  bern: [
    280,
    230,
    196,
    `<path d="M212 118 C240 84 262 78 274 84 C264 104 264 140 276 160 C260 166 236 156 212 136Z" fill="#4a5bb5"/><path d="M14 132 C18 62 76 22 134 26 C196 30 232 78 230 128 C228 188 172 218 112 214 C52 210 12 184 14 132Z" fill="#6276d6"/><path d="M20 150 C52 176 132 180 190 146 C184 192 142 212 104 208 C58 204 28 184 20 150Z" fill="#cdd8fb"/><path d="M150 40 C166 14 194 12 204 22 C196 34 194 50 196 62Z" fill="#4a5bb5"/><path d="M168 146 C186 142 204 152 206 168 C192 176 174 170 168 146Z" fill="#4a5bb5"/>`,
  ],
  bernface: [
    190,
    130,
    112,
    `<circle cx="52" cy="40" r="34" fill="#fff"/><circle cx="128" cy="40" r="34" fill="#fff"/><circle cx="50" cy="42" r="10" fill="#2a1838"/><circle cx="126" cy="42" r="10" fill="#2a1838"/>${ln('M20 12 Q42 -8 72 2 M160 12 Q138 -8 108 2', 7)}<path d="M36 102 Q50 88 64 100 T94 100 T124 100 T146 98" stroke="#2a1838" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M52 98 L58 112 L66 100Z M104 100 L112 114 L120 100Z" fill="#fff"/>`,
  ],
  bernbite: [
    190,
    130,
    124,
    `<circle cx="52" cy="26" r="25" fill="#fff"/><circle cx="128" cy="26" r="25" fill="#fff"/><circle cx="46" cy="26" r="9" fill="#2a1838"/><circle cx="122" cy="26" r="9" fill="#2a1838"/><path d="M20 62 C60 50 130 50 166 62 C168 112 130 128 92 128 C54 128 18 112 20 62Z" fill="#5a1b45"/><path d="M34 60 L44 80 L54 57 M72 55 L82 76 L92 54 M110 55 L120 76 L130 57 M46 118 L56 102 L66 124 M100 127 L110 108 L122 122" fill="#fff"/>`,
  ],
  bernhic: [
    190,
    130,
    112,
    `<path d="M22 40 Q50 16 80 40 M100 40 Q130 16 160 40" stroke="#2a1838" stroke-width="9" fill="none" stroke-linecap="round"/><ellipse cx="92" cy="96" rx="19" ry="16" fill="#5a1b45"/>`,
  ],
  bernhappy: [
    190,
    130,
    112,
    `<circle cx="52" cy="40" r="32" fill="#fff"/><circle cx="128" cy="40" r="32" fill="#fff"/><circle cx="56" cy="42" r="15" fill="#2a1838"/><circle cx="124" cy="42" r="15" fill="#2a1838"/><circle cx="61" cy="36" r="5" fill="#fff"/><circle cx="129" cy="36" r="5" fill="#fff"/><path d="M48 90 Q92 80 136 90 Q124 124 92 124 Q60 124 48 90Z" fill="#5a1b45"/><path d="M64 88 L72 102 L80 87Z M106 87 L114 102 L122 88Z" fill="#fff"/>`,
  ],
  // the Pipes
  hairold: [
    250,
    230,
    196,
    `<path d="M20 214 C-4 150 6 60 62 30 C96 2 166 2 194 34 C246 66 252 154 228 214 C214 226 206 196 192 214 C180 228 168 198 154 214 C142 228 132 200 118 214 C106 228 94 198 80 214 C66 228 56 200 44 214 C36 222 26 224 20 214Z" fill="#7a4b2c"/><path d="M40 190 C24 130 40 70 84 44 M70 200 C50 140 70 80 110 40 M180 200 C200 140 186 80 146 40 M212 186 C226 130 208 76 170 46 M126 206 C118 180 122 172 128 160" stroke="#5a3520" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M58 172 C44 120 58 86 92 58 M194 170 C208 122 196 92 166 62" stroke="#a06a42" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M174 22 L206 4 L214 18 L182 38Z" fill="#ff8fb8"/><path d="M184 28 l6 10 M192 23 l6 10 M200 18 l6 10" stroke="#ff8fb8" stroke-width="5"/><path d="M34 62 C22 50 26 36 40 36 C44 26 60 28 60 40 C68 48 60 60 50 60Z" fill="#ffd45e"/><circle cx="44" cy="44" r="3" fill="#2a1838"/><path d="M26 46 L16 50 L27 53Z" fill="#ff8a3c"/><path d="M196 140 C214 134 224 146 216 160 C208 172 190 164 196 140Z" fill="#7fd0f0"/>`,
  ],
  hairface: [
    170,
    110,
    96,
    `${eye(48, 40, 24, 0)}${eye(122, 40, 24, 0)}${ln('M20 18 Q44 2 70 16 M150 18 Q126 2 100 16', 10)}<path d="M52 84 C62 72 78 74 85 82 C92 74 108 72 118 84 C108 96 94 92 85 88 C76 92 62 96 52 84Z" fill="#5a3520"/><path d="M70 98 Q85 106 100 98" stroke="#2a1838" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ],
  hairdizzy: [
    170,
    110,
    96,
    `<path d="M48 40 m-19 0 a19 19 0 1 1 19 19 a12 12 0 1 1 8 -23 M122 40 m-19 0 a19 19 0 1 1 19 19 a12 12 0 1 1 8 -23" stroke="#2a1838" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M52 84 C62 72 78 74 85 82 C92 74 108 72 118 84 C108 96 94 92 85 88 C76 92 62 96 52 84Z" fill="#5a3520"/>`,
  ],
  hairhappy: [
    170,
    110,
    96,
    `${eye(48, 40, 24, 0)}${eye(122, 40, 24, 0)}<path d="M52 76 C62 64 78 66 85 74 C92 66 108 64 118 76 C108 88 94 84 85 80 C76 84 62 88 52 76Z" fill="#5a3520"/><path d="M62 90 Q85 116 108 90Z" fill="#7a1f3d"/>`,
  ],
  hwave: [
    120,
    100,
    58,
    `<path d="M4 98 C10 60 30 30 66 8 C60 26 66 36 80 38 C76 48 84 56 96 56 C92 72 104 84 116 98Z" fill="#7a4b2c"/><path d="M22 90 C28 66 42 46 58 32 M44 94 C48 78 56 66 66 56 M70 94 C72 84 78 76 84 70" stroke="#a06a42" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ],
  gunk: [
    70,
    80,
    44,
    `<path d="M35 4 C46 24 62 38 62 54 C62 68 50 76 35 76 C20 76 8 68 8 54 C8 38 24 24 35 4Z" fill="#9ac44a"/><path d="M22 50 C22 42 28 36 32 32" stroke="#dcf0a4" stroke-width="7" fill="none" stroke-linecap="round"/><circle cx="44" cy="60" r="5" fill="#7ba334"/>`,
  ],
  duck: [
    110,
    90,
    62,
    `<path d="M14 54 C14 40 30 44 44 46 C40 30 48 10 68 10 C88 10 96 28 88 42 C100 50 100 80 70 82 H36 C22 82 12 70 14 54Z" fill="#ffd45e"/><path d="M88 26 L108 32 L88 40Z" fill="#ff8a3c"/><path d="M32 58 C42 68 58 66 64 56" stroke="#f0a93c" stroke-width="6" fill="none" stroke-linecap="round"/>${eye(74, 26, 6, 0)}`,
  ],
  gauge: [
    90,
    90,
    70,
    `<circle cx="45" cy="45" r="40" fill="#e8dfc8"/><circle cx="45" cy="45" r="40" fill="none" stroke="#8a6a44" stroke-width="9"/><path d="M45 14 V22 M72 30 L66 34 M18 30 L24 34" stroke="#2a1838" stroke-width="5" stroke-linecap="round"/><path d="M45 48 L64 28" stroke="#e8302f" stroke-width="6" stroke-linecap="round"/><circle cx="45" cy="48" r="6" fill="#2a1838"/>`,
  ],
  // the Other Sea
  bellpost: [
    90,
    110,
    82,
    `<path d="M8 110 V26 C8 4 82 4 82 26 V110 H70 V30 C70 20 20 20 20 30 V110Z" fill="#c98a4a"/><path d="M2 102 H28 V110 H2Z M62 102 H88 V110 H62Z" fill="#a66b34"/>`,
  ],
  bell: [
    70,
    74,
    50,
    `<path d="M35 2 C54 6 56 30 60 48 C62 54 66 56 66 60 H4 C4 56 8 54 10 48 C14 30 16 6 35 2Z" fill="#ffd45e"/><path d="M20 44 C20 26 24 16 32 12" stroke="#fff6d0" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M4 54 H66 V62 H4Z" fill="#f0a93c"/><circle cx="35" cy="66" r="7" fill="#a66b34"/>`,
  ],
  plug: [
    120,
    80,
    56,
    `<path d="M8 20 C8 8 112 8 112 20 L100 70 C98 78 22 78 20 70Z" fill="#8f97ad"/><path d="M4 14 C4 2 116 2 116 14 V26 H4Z" fill="#c4cad8"/><path d="M60 6 m-15 0 a15 12 0 1 1 30 0" stroke="#ffd45e" stroke-width="8" fill="none"/><path d="M36 38 L52 48 L44 62 M78 36 L70 50 L84 60" stroke="#6b7690" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  ],
  moon: [
    110,
    80,
    56,
    `<path d="M55 4 C60 18 68 24 84 22 C98 22 106 32 104 40 C96 44 92 52 96 66 C86 70 76 66 70 60 C62 68 48 68 40 60 C34 66 24 70 14 66 C18 52 14 44 6 40 C4 32 12 22 26 22 C42 24 50 18 55 4Z" fill="#b98cff"/><circle cx="30" cy="32" r="4" fill="#d9c0ff"/><circle cx="82" cy="34" r="5" fill="#d9c0ff"/><circle cx="55" cy="18" r="4" fill="#d9c0ff"/>${eye(44, 40, 7, 0)}${eye(66, 40, 7, 0)}${ln('M48 54 Q55 60 62 54')}`,
  ],
  fwave: [
    120,
    100,
    58,
    `<path d="M4 98 C10 60 30 30 66 8 C60 26 66 36 80 38 C76 48 84 56 96 56 C92 72 104 84 116 98Z" fill="#4a9fdc"/><path d="M22 90 C28 66 42 46 58 32" stroke="#d6f1fb" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  ],
  foamball: [
    80,
    80,
    44,
    `<circle cx="40" cy="40" r="32" fill="#4a9fdc"/><path d="M40 40 m-18 0 a18 18 0 1 1 18 18 a11 11 0 1 1 7 -20" stroke="#d6f1fb" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  ],
  underface: [
    170,
    120,
    104,
    `${eye(46, 40, 25, 0)}${eye(124, 40, 25, 0)}${ln('M16 12 L64 26 M154 12 L106 26', 10)}<path d="M50 98 Q85 76 120 98" stroke="#2a1838" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  ],
  undermouth: [
    170,
    150,
    134,
    `${eye(42, 28, 20, 0)}${eye(128, 28, 20, 0)}${ln('M14 4 L60 16 M156 4 L110 16', 9)}<ellipse cx="85" cy="96" rx="48" ry="50" fill="#132b52"/><ellipse cx="85" cy="100" rx="31" ry="32" fill="#0a1734"/><path d="M85 100 m-16 0 a16 16 0 1 1 16 16" stroke="#4a9fdc" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ],
  undersick: [
    170,
    120,
    104,
    `<path d="M46 40 m-20 0 a20 20 0 1 1 20 20 a13 13 0 1 1 8 -24 M124 40 m-20 0 a20 20 0 1 1 20 20 a13 13 0 1 1 8 -24" stroke="#2a1838" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  ],
  sheep1: [
    130,
    92,
    62,
    `<path d="M44 66 V88 M58 70 V90 M84 70 V90 M98 66 V88" stroke="#4a4066" stroke-width="8" stroke-linecap="round"/><path d="M26 56 C10 56 8 36 24 32 C24 16 46 12 54 22 C62 8 86 8 90 22 C106 16 120 28 114 42 C126 50 118 68 104 66 C98 78 80 78 74 70 C66 80 48 78 44 70 C34 72 26 66 26 56Z" fill="#fff"/><path d="M40 34 q10 -10 20 0 M66 30 q10 -10 20 0 M78 54 q10 -8 20 0" stroke="#cfdcf5" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M8 46 C6 32 16 26 28 28 C40 30 42 42 38 54 C34 66 14 66 8 46Z" fill="#4a4066"/><path d="M34 30 C44 26 50 32 48 38 C42 40 36 38 34 30Z" fill="#4a4066"/>${eye(17, 42, 6)}${eye(29, 42, 6)}`,
  ],
  sheep2: [
    130,
    92,
    62,
    `<path d="M44 66 L38 86 M58 70 L64 88 M84 70 L78 88 M98 66 L104 86" stroke="#4a4066" stroke-width="8" stroke-linecap="round"/><path d="M26 54 C10 54 8 34 24 30 C24 14 46 10 54 20 C62 6 86 6 90 20 C106 14 120 26 114 40 C126 48 118 66 104 64 C98 76 80 76 74 68 C66 78 48 76 44 68 C34 70 26 64 26 54Z" fill="#fff"/><path d="M40 32 q10 -10 20 0 M66 28 q10 -10 20 0 M78 52 q10 -8 20 0" stroke="#cfdcf5" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M8 44 C6 30 16 24 28 26 C40 28 42 40 38 52 C34 64 14 64 8 44Z" fill="#4a4066"/><path d="M34 28 C44 24 50 30 48 36 C42 38 36 36 34 28Z" fill="#4a4066"/>${eye(17, 40, 6)}${eye(29, 40, 6)}`,
  ],
  weathercock: [
    120,
    90,
    70,
    `<path d="M4 50 C18 40 34 42 44 48 C46 26 58 12 70 14 C66 24 72 30 80 30 L98 34 L82 42 C82 62 66 74 46 72 C28 72 12 66 4 50Z" fill="#ffc93d"/><path d="M58 14 C56 4 64 2 66 8 C70 0 78 4 74 14Z" fill="#ff6f59"/><path d="M20 50 C30 46 38 50 42 58 M12 58 C22 54 30 58 34 66" stroke="#e0951f" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="70" cy="28" r="4.500" fill="#2a1838"/><path d="M58 72 V88" stroke="#e0951f" stroke-width="7" stroke-linecap="round"/>`,
  ],
  hail: [
    80,
    80,
    44,
    `<path d="M8 42 L22 14 L52 8 L74 30 L70 58 L44 74 L18 66Z" fill="#bfe6ff" stroke="#bfe6ff" stroke-width="5" stroke-linejoin="round"/><path d="M22 14 L38 34 L74 30 M38 34 L44 74 M38 34 L8 42" stroke="#fff" stroke-width="4" fill="none" stroke-linejoin="round"/>`,
  ],
  stormface: [
    170,
    100,
    88,
    `${eye(50, 46, 20, 0)}${eye(120, 46, 20, 0)}<path d="M24 12 L72 28 M146 12 L98 28" stroke="#2a1838" stroke-width="10" stroke-linecap="round"/><path d="M60 88 Q85 72 110 88" stroke="#2a1838" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  ],
  stormhold: [
    170,
    100,
    88,
    `<path d="M34 34 L62 48 L34 60 M136 34 L108 48 L136 60" stroke="#2a1838" stroke-width="9" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M66 84 q6 -8 12 0 q6 8 12 0 q6 -8 14 0" stroke="#2a1838" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="22" cy="76" rx="16" ry="11" fill="#ff8fb8"/><ellipse cx="148" cy="76" rx="16" ry="11" fill="#ff8fb8"/>`,
  ],
  stormsick: [
    170,
    100,
    88,
    `<path d="M32 44 Q50 60 68 44 M102 44 Q120 60 138 44" stroke="#2a1838" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M62 74 Q85 62 108 74 Q104 98 85 98 Q66 98 62 74Z" fill="#3a4a86"/><path d="M36 60 C30 74 30 80 38 82 C46 80 46 74 40 60Z M134 60 C128 74 128 80 136 82 C144 80 144 74 138 60Z" fill="#6fc3f0"/>`,
  ],
  stormhappy: [
    170,
    100,
    88,
    `${eye(50, 42, 20, 0)}${eye(120, 42, 20, 0)}<path d="M54 70 Q85 64 116 70 Q110 98 85 98 Q60 98 54 70Z" fill="#3a4a86"/><ellipse cx="22" cy="68" rx="14" ry="9" fill="#ff8fb8"/><ellipse cx="148" cy="68" rx="14" ry="9" fill="#ff8fb8"/>`,
  ],
  owl1: [
    200,
    170,
    176,
    `<path d="M52 70 C20 60 0 30 2 0 C24 10 60 20 66 50Z M148 70 C180 60 200 30 198 0 C176 10 140 20 134 50Z" fill="#6d519c"/><path d="M50 48 C46 20 58 10 66 2 C72 14 84 18 100 18 C116 18 128 14 134 2 C142 10 154 20 150 48 C160 90 150 150 100 154 C50 150 40 90 50 48Z" fill="#8a6bb8"/><path d="M66 92 C70 72 130 72 134 92 C138 126 122 146 100 146 C78 146 62 126 66 92Z" fill="#d9c6f0"/><path d="M82 96 q6 8 12 0 M106 96 q6 8 12 0 M74 112 q6 8 12 0 M94 112 q6 8 12 0 M114 112 q6 8 12 0 M84 128 q6 8 12 0 M104 128 q6 8 12 0" stroke="#8a6bb8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M84 152 l-6 12 M84 152 v13 M84 152 l7 12 M116 152 l-6 12 M116 152 v13 M116 152 l7 12" stroke="#ffb03a" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="54" r="24" fill="#fff"/><circle cx="124" cy="54" r="24" fill="#fff"/><circle cx="78" cy="56" r="11" fill="#2a1838"/><circle cx="122" cy="56" r="11" fill="#2a1838"/><path d="M54 76 q22 12 44 0 M102 76 q22 12 44 0" stroke="#a98bd0" stroke-width="5" fill="none"/><path d="M92 66 L108 66 L100 82Z" fill="#ffb03a"/>`,
  ],
  owl2: [
    200,
    170,
    176,
    `<path d="M52 60 C22 70 4 110 14 146 C36 138 62 116 66 86Z M148 60 C178 70 196 110 186 146 C164 138 138 116 134 86Z" fill="#6d519c"/><path d="M50 48 C46 20 58 10 66 2 C72 14 84 18 100 18 C116 18 128 14 134 2 C142 10 154 20 150 48 C160 90 150 150 100 154 C50 150 40 90 50 48Z" fill="#8a6bb8"/><path d="M66 92 C70 72 130 72 134 92 C138 126 122 146 100 146 C78 146 62 126 66 92Z" fill="#d9c6f0"/><path d="M82 96 q6 8 12 0 M106 96 q6 8 12 0 M74 112 q6 8 12 0 M94 112 q6 8 12 0 M114 112 q6 8 12 0 M84 128 q6 8 12 0 M104 128 q6 8 12 0" stroke="#8a6bb8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M84 152 l-6 12 M84 152 v13 M84 152 l7 12 M116 152 l-6 12 M116 152 v13 M116 152 l7 12" stroke="#ffb03a" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="54" r="24" fill="#fff"/><circle cx="124" cy="54" r="24" fill="#fff"/><circle cx="78" cy="56" r="11" fill="#2a1838"/><circle cx="122" cy="56" r="11" fill="#2a1838"/><path d="M54 76 q22 12 44 0 M102 76 q22 12 44 0" stroke="#a98bd0" stroke-width="5" fill="none"/><path d="M92 66 L108 66 L100 82Z" fill="#ffb03a"/>`,
  ],
  owlmad: [
    200,
    170,
    176,
    `<path d="M52 70 C20 60 0 30 2 0 C24 10 60 20 66 50Z M148 70 C180 60 200 30 198 0 C176 10 140 20 134 50Z" fill="#6d519c"/><path d="M50 48 C46 20 58 10 66 2 C72 14 84 18 100 18 C116 18 128 14 134 2 C142 10 154 20 150 48 C160 90 150 150 100 154 C50 150 40 90 50 48Z" fill="#8a6bb8"/><path d="M66 92 C70 72 130 72 134 92 C138 126 122 146 100 146 C78 146 62 126 66 92Z" fill="#d9c6f0"/><path d="M82 96 q6 8 12 0 M106 96 q6 8 12 0 M74 112 q6 8 12 0 M94 112 q6 8 12 0 M114 112 q6 8 12 0 M84 128 q6 8 12 0 M104 128 q6 8 12 0" stroke="#8a6bb8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M84 152 l-6 12 M84 152 v13 M84 152 l7 12 M116 152 l-6 12 M116 152 v13 M116 152 l7 12" stroke="#ffb03a" stroke-width="5" stroke-linecap="round"/><circle cx="76" cy="54" r="24" fill="#fff"/><circle cx="124" cy="54" r="24" fill="#fff"/><circle cx="80" cy="58" r="7" fill="#2a1838"/><circle cx="120" cy="58" r="7" fill="#2a1838"/><path d="M52 32 L94 46 M148 32 L106 46" stroke="#4a3575" stroke-width="10" stroke-linecap="round"/><path d="M88 66 L112 66 L100 90Z" fill="#ffb03a"/>`,
  ],
  owlnap: [
    200,
    170,
    176,
    `<path d="M52 60 C32 76 30 116 46 142 C60 130 66 110 66 86Z M148 60 C168 76 170 116 154 142 C140 130 134 110 134 86Z" fill="#6d519c"/><path d="M50 48 C46 20 58 10 66 2 C72 14 84 18 100 18 C116 18 128 14 134 2 C142 10 154 20 150 48 C160 90 150 150 100 154 C50 150 40 90 50 48Z" fill="#8a6bb8"/><path d="M66 92 C70 72 130 72 134 92 C138 126 122 146 100 146 C78 146 62 126 66 92Z" fill="#d9c6f0"/><path d="M82 96 q6 8 12 0 M106 96 q6 8 12 0 M74 112 q6 8 12 0 M94 112 q6 8 12 0 M114 112 q6 8 12 0 M84 128 q6 8 12 0 M104 128 q6 8 12 0" stroke="#8a6bb8" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M84 152 l-6 12 M84 152 v13 M84 152 l7 12 M116 152 l-6 12 M116 152 v13 M116 152 l7 12" stroke="#ffb03a" stroke-width="5" stroke-linecap="round"/><path d="M58 54 q18 14 36 0 M106 54 q18 14 36 0" stroke="#4a3575" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M92 66 L108 66 L100 82Z" fill="#ffb03a"/><path d="M60 22 C64 -10 100 -20 128 -8 C146 0 158 14 160 30 C146 18 134 16 128 20 C134 24 138 20 140 26 Q100 6 60 22Z" fill="#3f78d0"/><path d="M58 26 Q100 6 142 28 L140 16 Q100 -4 58 14Z" fill="#fff6f0"/><circle cx="162" cy="34" r="9" fill="#fff6f0"/>`,
  ],
  star0: [
    80,
    80,
    46,
    `<path d="M40 4 L51 28 L77 30 L57 47 L64 74 L40 60 L16 74 L23 47 L3 30 L29 28Z" fill="#6f78c8" stroke="#a9b1ec" stroke-width="5" stroke-linejoin="round"/>`,
  ],
  meteor: [
    90,
    90,
    46,
    `<path d="M88 2 L40 34 L30 26Z M88 2 L56 56 L44 46Z" fill="#ff9330"/><path d="M34 30 L42 44 L58 48 L46 58 L46 74 L33 66 L18 72 L22 57 L12 45 L27 44Z" fill="#ffd45e" stroke="#ffd45e" stroke-width="5" stroke-linejoin="round"/>`,
  ],
  quill: [
    80,
    40,
    24,
    `<path d="M4 30 C20 4 56 0 76 10 C66 32 34 40 14 32Z" fill="#c9b3ea"/><path d="M2 34 L70 12" stroke="#6d519c" stroke-width="5" stroke-linecap="round"/>`,
  ],
  sun0: [
    120,
    110,
    72,
    `<path d="M56 30 V16" stroke="#f0a93c" stroke-width="7" stroke-linecap="round" transform="rotate(0 56 64)"/><path d="M56 30 V16" stroke="#f0a93c" stroke-width="7" stroke-linecap="round" transform="rotate(36 56 64)"/><path d="M56 30 V16" stroke="#f0a93c" stroke-width="7" stroke-linecap="round" transform="rotate(72 56 64)"/><path d="M56 30 V16" stroke="#f0a93c" stroke-width="7" stroke-linecap="round" transform="rotate(108 56 64)"/><path d="M56 30 V16" stroke="#f0a93c" stroke-width="7" stroke-linecap="round" transform="rotate(144 56 64)"/><path d="M56 30 V16" stroke="#f0a93c" stroke-width="7" stroke-linecap="round" transform="rotate(180 56 64)"/><path d="M56 30 V16" stroke="#f0a93c" stroke-width="7" stroke-linecap="round" transform="rotate(216 56 64)"/><path d="M56 30 V16" stroke="#f0a93c" stroke-width="7" stroke-linecap="round" transform="rotate(252 56 64)"/><path d="M56 30 V16" stroke="#f0a93c" stroke-width="7" stroke-linecap="round" transform="rotate(288 56 64)"/><path d="M56 30 V16" stroke="#f0a93c" stroke-width="7" stroke-linecap="round" transform="rotate(324 56 64)"/><circle cx="56" cy="64" r="33" fill="#ffd45e"/><path d="M38 64 q8 7 16 0 M60 64 q8 7 16 0" stroke="#2a1838" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="57" cy="80" rx="5" ry="6" fill="#a8602a"/><path d="M26 44 C32 14 66 6 88 22 C98 30 102 42 100 52 C92 42 84 40 80 44 Q54 26 26 44Z" fill="#3f78d0"/><path d="M24 48 Q54 26 84 48 L82 37 Q54 16 27 36Z" fill="#fff6f0"/><circle cx="101" cy="56" r="8" fill="#fff6f0"/>`,
  ],
  sun1: [
    120,
    110,
    78,
    `<path d="M56 24 V6" stroke="#ff7a3a" stroke-width="7" stroke-linecap="round" transform="rotate(0 56 60)"/><path d="M56 24 V6" stroke="#ff7a3a" stroke-width="7" stroke-linecap="round" transform="rotate(36 56 60)"/><path d="M56 24 V6" stroke="#ff7a3a" stroke-width="7" stroke-linecap="round" transform="rotate(72 56 60)"/><path d="M56 24 V6" stroke="#ff7a3a" stroke-width="7" stroke-linecap="round" transform="rotate(108 56 60)"/><path d="M56 24 V6" stroke="#ff7a3a" stroke-width="7" stroke-linecap="round" transform="rotate(144 56 60)"/><path d="M56 24 V6" stroke="#ff7a3a" stroke-width="7" stroke-linecap="round" transform="rotate(180 56 60)"/><path d="M56 24 V6" stroke="#ff7a3a" stroke-width="7" stroke-linecap="round" transform="rotate(216 56 60)"/><path d="M56 24 V6" stroke="#ff7a3a" stroke-width="7" stroke-linecap="round" transform="rotate(252 56 60)"/><path d="M56 24 V6" stroke="#ff7a3a" stroke-width="7" stroke-linecap="round" transform="rotate(288 56 60)"/><path d="M56 24 V6" stroke="#ff7a3a" stroke-width="7" stroke-linecap="round" transform="rotate(324 56 60)"/><circle cx="56" cy="60" r="35" fill="#ffb03a"/>${eye(42, 58, 10, 0)}${eye(70, 58, 10, 0)}<path d="M28 40 L50 50 M84 40 L62 50" stroke="#2a1838" stroke-width="6" stroke-linecap="round"/><ellipse cx="56" cy="80" rx="10" ry="8" fill="#7a2a1a"/>`,
  ],
  bunny1: [
    100,
    110,
    74,
    `<path d="M36 44 C24 20 26 4 34 2 C44 4 46 26 46 42Z M56 42 C58 20 66 2 74 4 C82 10 76 32 66 48Z" fill="#c9c2d6"/><path d="M37 38 C31 22 32 12 35 10 M62 40 C64 24 70 12 73 12" stroke="#ff9fb8" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M14 74 C6 66 14 54 22 54 C22 42 40 36 50 40 C64 34 80 44 80 56 C90 58 94 72 86 80 C88 92 74 100 64 96 C54 104 36 104 30 96 C18 98 8 86 14 74Z" fill="#dcd6e8"/><path d="M24 66 q6 -8 14 -6 M62 88 q8 2 14 -6 M30 90 q6 4 12 0" stroke="#b3abc4" stroke-width="4" fill="none" stroke-linecap="round"/>${eye(38, 66, 8)}${eye(60, 66, 8)}<path d="M46 77 l3 4 l3 -4z" fill="#ff8fb8"/>`,
  ],
  moonhill: [
    240,
    130,
    116,
    `<path d="M4 130 C10 60 60 6 122 6 C184 6 230 60 236 130Z" fill="#fff3c4"/><circle cx="52" cy="84" r="14" fill="#ecdca0"/><circle cx="196" cy="98" r="18" fill="#ecdca0"/><circle cx="160" cy="34" r="10" fill="#ecdca0"/>${eye(94, 64, 14)}${eye(142, 64, 14)}<path d="M100 98 Q120 90 140 100" stroke="#2a1838" stroke-width="6" fill="none" stroke-linecap="round"/><ellipse cx="74" cy="88" rx="12" ry="8" fill="#ff8fb8" opacity=".6"/><ellipse cx="166" cy="88" rx="12" ry="8" fill="#ff8fb8" opacity=".6"/>`,
  ],
  hook: [
    170,
    210,
    200,
    `<circle cx="112" cy="20" r="14" fill="none" stroke="#9aa6bf" stroke-width="10"/><path d="M112 34 V120 C112 190 20 194 20 128 V104" fill="none" stroke="#9aa6bf" stroke-width="24" stroke-linecap="round"/><path d="M106 40 V120 C106 174 30 180 27 130" fill="none" stroke="#dfe6f2" stroke-width="7" stroke-linecap="round"/><path d="M20 76 L42 116 L4 112Z" fill="#9aa6bf"/>`,
  ],
  worm: [
    150,
    130,
    116,
    `<path d="M20 120 C-4 96 18 66 44 78 C70 92 62 118 92 112 C122 104 126 70 112 46" fill="none" stroke="#ff8f9f" stroke-width="30" stroke-linecap="round"/><path d="M30 78 l-10 16 M62 90 l-14 14 M90 98 l4 22 M112 84 l18 10" stroke="#e8687c" stroke-width="5" stroke-linecap="round"/><circle cx="108" cy="38" r="30" fill="#ff8f9f"/>${eye(98, 34, 9)}${eye(120, 34, 9)}<path d="M100 54 Q109 48 118 54" stroke="#2a1838" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M92 20 l10 4 M126 20 l-10 4" stroke="#2a1838" stroke-width="4" stroke-linecap="round"/>`,
  ],
  wormhappy: [
    150,
    130,
    116,
    `<path d="M20 120 C-4 96 18 66 44 78 C70 92 62 118 92 112 C122 104 126 70 112 46" fill="none" stroke="#ff8f9f" stroke-width="30" stroke-linecap="round"/><path d="M30 78 l-10 16 M62 90 l-14 14 M90 98 l4 22 M112 84 l18 10" stroke="#e8687c" stroke-width="5" stroke-linecap="round"/><circle cx="108" cy="38" r="30" fill="#ff8f9f"/>${eye(98, 32, 9, 0)}${eye(120, 32, 9, 0)}<path d="M94 46 Q109 66 124 46Z" fill="#7a1f3d"/>`,
  ],
  comet: [
    200,
    80,
    58,
    `<path d="M4 22 L120 8 V66 L30 60 L60 50 L2 44 L50 34Z" fill="#8fd3ff"/><path d="M50 34 L130 20 V56 L70 50Z" fill="#dff3ff"/><circle cx="152" cy="40" r="34" fill="#ffd45e"/><path d="M128 34 C132 22 142 16 152 16" stroke="#fff6d0" stroke-width="7" fill="none" stroke-linecap="round"/>${eye(152, 38, 8, 1)}${eye(172, 38, 8, 1)}<path d="M156 54 Q164 60 172 54" stroke="#2a1838" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  ],
  underhappy: [
    170,
    120,
    104,
    `${eye(46, 40, 25, 0)}${eye(124, 40, 25, 0)}<path d="M46 78 Q85 70 124 78 Q114 114 85 114 Q56 114 46 78Z" fill="#132b52"/>`,
  ],
  way_typing: [
    220,
    220,
    212,
    `<path d="M8 220 C-8 150 20 60 70 26 C96 8 130 8 154 26 C204 60 228 150 212 220Z" fill="#ff8f70"/><path d="M26 170 C24 120 50 70 82 48 M194 170 C196 120 170 70 138 48" stroke="#ffc0a8" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M52 220 C42 150 66 84 110 84 C154 84 178 150 168 220Z" fill="#1c5c86"/><path d="M70 220 C64 166 80 112 110 112 C140 112 156 166 150 220Z" fill="#3fb3bd"/>${[
      ['F', 36, 108],
      ['J', 184, 108],
      ['A', 66, 52],
      ['K', 154, 52],
      ['L', 110, 32],
    ]
      .map(
        ([c, x, y]) =>
          `<circle cx="${x}" cy="${y}" r="19" fill="#eafcff" stroke="#b6e6f0" stroke-width="5"/><text x="${x}" y="${y + 8}" text-anchor="middle" font-family="Andika, Arial, sans-serif" font-weight="700" font-size="22" fill="${INK}">${c}</text>`,
      )
      .join('')}`,
  ],
  way_code: [
    230,
    220,
    212,
    `<path d="M6 220 V116 C6 48 50 6 115 6 C180 6 224 48 224 116 V220Z" fill="#8f7be8"/>${['#f0443e', '#ff9330', '#ffd21f', '#4cb944', '#2f8fe0'].map((c, i) => `<path d="M${20 + i * 9} 220 V${116} C${20 + i * 9} ${58 + i * 7} ${62 + i * 5} ${20 + i * 9} 115 ${20 + i * 9} C${168 - i * 5} ${20 + i * 9} ${210 - i * 9} ${58 + i * 7} ${210 - i * 9} 116 V220" fill="none" stroke="${c}" stroke-width="10"/>`).join('')}<path d="M64 220 V124 C64 88 84 66 115 66 C146 66 166 88 166 124 V220Z" fill="#2b2360"/><path d="M80 220 V136 C80 106 94 92 115 92 C136 92 150 106 150 136 V220Z" fill="#5a4fcf"/><path d="M96 170 l-13 14 l13 14 M134 170 l13 14 l-13 14 M121 164 l-12 40" stroke="#bfeaff" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M2 220 L16 168 L34 220Z M196 220 L214 160 L230 220Z" fill="#c9f1ff"/>`,
  ],
  way_mystery: [
    200,
    220,
    212,
    `<path d="M10 220 V30 H190 V220Z" fill="#1f3a68"/><path d="M0 34 L14 8 H186 L200 34Z" fill="#c9793a"/><path d="M36 220 V52 H164 V220Z" fill="#8a5a36"/><path d="M50 66 H150 V138 H50Z" fill="#ffe9a8"/><circle cx="94" cy="98" r="21" fill="#fff6e0" stroke="${INK}" stroke-width="7"/><path d="M110 114 L128 130" stroke="${INK}" stroke-width="10" stroke-linecap="round"/><path d="M52 154 H148 V206 H52Z" fill="none" stroke="#6d4128" stroke-width="6"/><circle cx="148" cy="150" r="8" fill="#ffd45e"/><path d="M176 62 v26 M168 88 h16 l5 22 h-26z" fill="#ffd45e" stroke="#ffd45e" stroke-width="5" stroke-linejoin="round"/>`,
  ],
  way_story: [
    230,
    224,
    214,
    `<path d="M12 224 V60 H218 V224Z" fill="#7d2f5c"/><path d="M0 64 C20 22 60 8 115 8 C170 8 210 22 230 64Z" fill="#ffc23d"/><path d="M14 58 C34 30 70 20 115 20 C160 20 196 30 216 58Z" fill="#c23a50"/><path d="M34 224 V76 H196 V224Z" fill="#3a1636"/><path d="M34 76 H104 C102 130 84 170 46 186 V224 H34Z M196 76 H126 C128 130 146 170 184 186 V224 H196Z" fill="#d8405e"/><path d="M52 78 C52 120 48 150 40 176 M74 78 C74 116 66 144 54 164 M178 78 C178 120 182 150 190 176 M156 78 C156 116 164 144 176 164" stroke="#a92847" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M34 76 q13 20 27 0 q13 20 27 0 q13 20 27 0 q13 20 27 0 q13 20 27 0 q13 20 27 0Z" fill="#ffc23d"/><g><path d="M96 176 V146 H112 V168 H140 C140 186 132 192 124 194 V210 H102 V192 C98 190 96 184 96 176Z" fill="#fff" stroke="#d5e6ef" stroke-width="3" stroke-linejoin="round"/><path d="M98 150 h12" stroke="#d5e6ef" stroke-width="3"/></g><path d="M115 28 l5 10 l11 2 l-8 8 l2 11 l-10 -5 l-10 5 l2 -11 l-8 -8 l11 -2z" fill="#ffe9a8"/>`,
  ],
  way_math: [
    220,
    230,
    222,
    `<path d="M20 230 V104 H200 V230Z" fill="#7a4aa0"/><path d="M0 110 C40 92 62 60 96 10 C104 0 120 0 126 12 C152 62 178 92 220 110Z" fill="#4a2a75"/><path d="M96 10 C110 -2 134 4 138 22" stroke="#4a2a75" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M66 230 V152 C66 122 86 106 110 106 C134 106 154 122 154 152 V230Z" fill="#2f1b4d"/><path d="M80 230 V160 C80 136 92 124 110 124 C128 124 140 136 140 160 V230Z" fill="#b06bd0"/><g transform="translate(76 38) scale(.68)"><path d="M38 12 H62 V34 L84 74 C90 88 82 96 70 96 H30 C18 96 10 88 16 74 L38 34Z" fill="#d6f3ff"/><path d="M26 56 H74 L84 74 C90 88 82 96 70 96 H30 C18 96 10 88 16 74Z" fill="#7be04e"/><rect x="34" y="4" width="32" height="12" rx="5" fill="#c98a2e"/></g><circle cx="42" cy="140" r="11" fill="#ffd45e"/><circle cx="178" cy="140" r="11" fill="#ffd45e"/>`,
  ],
  way_machine: [
    230,
    230,
    222,
    `<g fill="#8a95b0"><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(0 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(30 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(60 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(90 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(120 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(150 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(180 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(210 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(240 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(270 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(300 115 106)"/><rect x="103" y="8" width="24" height="34" rx="6" transform="rotate(330 115 106)"/><circle cx="115" cy="106" r="80"/></g><circle cx="115" cy="106" r="62" fill="#5d6886"/><path d="M10 230 V196 H220 V230Z" fill="#5b4a63"/><path d="M62 230 V122 C62 86 86 70 115 70 C144 70 168 86 168 122 V230Z" fill="#3a4360"/><path d="M76 230 V126 C76 98 92 84 115 84 C138 84 154 98 154 126 V230Z" fill="#7ff3e4"/><path d="M92 230 V130 C92 110 102 102 115 102 C128 102 138 110 138 130 V230Z" fill="#e8fffb"/><g transform="translate(112 196) scale(1.5)"><path d="M-15 4 C-20 -14 -8 -27 6 -25 C20 -23 24 -8 16 5Z" fill="#ff9a6b"/><path d="M10 0 C14 -12 6 -19 -2 -17 C-10 -15 -10 -5 -3 -5" fill="none" stroke="#b0563a" stroke-width="3.400" stroke-linecap="round"/><path d="M-2 0 C4 -6 20 -6 22 4 C22 13 6 15 -2 11Z" fill="#e2543f"/><circle cx="10" cy="-9" r="5" fill="#fff"/><circle cx="18" cy="-10" r="5" fill="#fff"/><circle cx="11.500" cy="-9" r="2.500" fill="#2a1838"/><circle cx="19.500" cy="-10" r="2.500" fill="#2a1838"/></g>`,
  ],
  way_escape: [
    330,
    240,
    226,
    `<path d="M226 60 V22 Q226 10 240 10 H268" stroke="#c98a2e" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="272" cy="12" r="12" fill="#bff0f5" stroke="#c98a2e" stroke-width="7"/><path d="M14 150 C14 86 74 48 160 48 C250 48 308 88 308 150 C308 208 250 240 160 240 C72 240 14 208 14 150Z" fill="#5fa89c"/><path d="M20 176 C60 190 262 190 302 176 C290 216 238 240 160 240 C84 240 34 216 20 176Z" fill="#3f7f78"/><path d="M308 150 L330 120 V184Z" fill="#c98a2e"/>${[
      [62, 128],
      [262, 128],
    ]
      .map(
        ([x, y]) =>
          `<circle cx="${x}" cy="${y}" r="24" fill="#fff" stroke="#e8a91c" stroke-width="8"/><circle cx="${x + 5}" cy="${y + 3}" r="11" fill="${INK}"/>`,
      )
      .join(
        '',
      )}<path d="M112 240 V138 C112 110 134 96 162 96 C190 96 212 110 212 138 V240Z" fill="#c98a2e"/><path d="M126 240 V144 C126 122 142 110 162 110 C182 110 198 122 198 144 V240Z" fill="#17323f"/><path d="M140 240 V152 C140 136 150 128 162 128 C174 128 184 136 184 152 V240Z" fill="#ffd98a"/>${[120, 204].map((x) => [150, 186, 220].map((y) => `<circle cx="${x}" cy="${y}" r="3.4" fill="#8a5a1a"/>`).join('')).join('')}`,
  ],
  way_merpal: [
    236,
    226,
    218,
    `<path d="M8 224 C-10 120 40 14 128 10 C206 8 240 84 228 156 C224 186 214 206 208 224Z" fill="#c9705a"/><path d="M20 196 C10 118 52 32 124 28 C186 26 214 84 206 142" fill="none" stroke="#8f4538" stroke-width="12" stroke-linecap="round"/><path d="M118 20 V-2 M104 22 L88 6 M136 20 L150 2" stroke="#2a1838" stroke-width="0"/><g transform="translate(120 146)"><path d="M-66 80 V2 C-66 -44 -36 -70 0 -70 C36 -70 66 -44 66 2 V80Z" fill="#2a1838"/><path d="M-54 80 V4 C-54 -36 -30 -58 0 -58 C30 -58 54 -36 54 4 V80Z" fill="#3a2a6a"/><path d="M-54 80 C-40 44 -30 52 -22 80 C-12 40 -2 46 4 80 C14 48 26 42 34 80 C42 54 50 56 54 66 V80Z" fill="#4a9a4a"/><path d="M-26 34 C-26 2 40 -2 42 32 C42 54 24 60 12 60 C-6 60 -26 54 -26 34Z" fill="#ffd23f" stroke="#2a1838" stroke-width="5"/><path d="M-6 8 C-10 -10 -20 -14 -28 -14 C-24 -4 -20 4 -14 12Z M18 4 C20 -12 14 -20 6 -26 C4 -14 6 -4 10 4Z" fill="#4fc3f7" stroke="#2a1838" stroke-width="4" stroke-linejoin="round"/><circle cx="0" cy="28" r="10" fill="#fff" stroke="#2a1838" stroke-width="3.5"/><circle cx="24" cy="28" r="10" fill="#fff" stroke="#2a1838" stroke-width="3.5"/><circle cx="3" cy="28" r="5" fill="#2a1838"/><circle cx="27" cy="28" r="5" fill="#2a1838"/><path d="M4 44 Q12 52 20 44" fill="none" stroke="#2a1838" stroke-width="4" stroke-linecap="round"/><path d="M-54 80 C-46 58 -38 60 -34 80 C-24 56 -14 58 -10 80 M30 80 C36 60 46 58 54 74 V80Z" fill="#6fb84f"/></g><g transform="translate(186 52) rotate(14)"><path d="M-34 22 L0 -34 L34 22Z" fill="#ffd873" stroke="#2a1838" stroke-width="5" stroke-linejoin="round"/><path d="M-9 22 L0 -8 L9 22Z" fill="#8f5a34"/></g>`,
  ],
  way_tradewind: [
    230,
    230,
    220,
    `<path d="M14 230 V62 L34 44 H196 L216 62 V230Z" fill="#8a5630"/><path d="M14 96H60M14 134H54M14 172H52M14 206H52M216 96H170M216 134H176M216 172H178M216 206H178" stroke="${INK}" stroke-width="4" fill="none"/><path d="M58 230 V146 C58 110 84 90 115 90 S172 110 172 146 V230Z" fill="#c98a4e"/><path d="M72 230 V148 C72 120 92 104 115 104 S158 120 158 148 V230Z" fill="#12304a"/><path d="M115 92 V6" stroke="${INK}" stroke-width="8" stroke-linecap="round"/><path d="M119 14 C158 22 176 46 172 78 H119Z" fill="#fff6ee"/><path d="M110 22 C82 34 68 54 70 78 H110Z" fill="#ffd873"/><circle cx="40" cy="70" r="15" fill="#ffcf5a"/><path d="M40 61V79M34 66H44M36 74H46" stroke="${INK}" stroke-width="3" stroke-linecap="round"/><path d="M176 62 h26 v24 h-26z" fill="#c98a4e"/><path d="M176 62l26 24M202 62l-26 24" stroke="${INK}" stroke-width="3"/>`,
  ],
  way_inside: [
    230,
    230,
    220,
    `<path d="M12 230 V128 C12 62 58 26 115 26 S218 62 218 128 V230Z" fill="#a5486a"/><path d="M26 230 V130 C26 74 66 42 115 42 S204 74 204 130 V230Z" fill="#7f3358"/><g fill="none" stroke="#fff0d6" stroke-width="12" stroke-linecap="round"><path d="M40 112 C52 92 66 84 80 82 M190 112 C178 92 164 84 150 82 M34 144 C44 124 56 114 68 110 M196 144 C186 124 174 114 162 110 M34 178 C40 158 50 148 60 144 M196 178 C190 158 180 148 170 144 M36 210 C40 194 48 184 56 180 M194 210 C190 194 182 184 174 180"/></g><path d="M70 230 V160 C70 132 90 116 115 116 S160 132 160 160 V230Z" fill="#ff9f7a"/><path d="M82 230 V162 C82 140 96 128 115 128 S148 140 148 162 V230Z" fill="#3a1230"/><path d="M115 104 C74 78 62 54 72 34 C82 16 106 18 115 38 C124 18 148 16 158 34 C168 54 156 78 115 104Z" fill="#e8364f"/><path d="M82 44 C82 36 88 31 95 31" fill="none" stroke="#ffb3bd" stroke-width="6" stroke-linecap="round"/><circle cx="102" cy="58" r="9" fill="#fff"/><circle cx="128" cy="58" r="9" fill="#fff"/><circle cx="103" cy="60" r="4.5" fill="${INK}"/><circle cx="127" cy="60" r="4.5" fill="${INK}"/><path d="M106 75 Q115 84 124 75" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round"/>`,
  ],
  way_two: [
    230,
    226,
    216,
    `<path d="M10 226 V96 C10 34 52 6 115 6 V226Z" fill="#ff7f5c"/><path d="M115 6 V62 C115 70 106 64 97 64 C80 64 80 96 97 96 C106 96 115 90 115 98 V134 C115 142 124 136 133 136 C150 136 150 168 133 168 C124 168 115 162 115 170 V226 H220 V96 C220 34 178 6 115 6Z" fill="#2fb8ad"/><path d="M115 134 C115 142 124 136 133 136 C150 136 150 168 133 168 C124 168 115 162 115 170Z" fill="#ff7f5c"/><path d="M115 6 V62 C115 70 106 64 97 64 C80 64 80 96 97 96 C106 96 115 90 115 98 V134 C115 142 124 136 133 136 C150 136 150 168 133 168 C124 168 115 162 115 170 V226" fill="none" stroke="#fff6e0" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><g stroke="${INK}" stroke-width="6"><circle cx="82" cy="117" r="9" fill="#ffd873"/><circle cx="148" cy="117" r="9" fill="#ffd873"/></g><circle cx="28" cy="70" r="8" fill="#ffe9a8"/><circle cx="202" cy="70" r="8" fill="#ffe9a8"/>`,
  ],
  way_reef: [
    236,
    224,
    214,
    `<path d="M6 224 C-6 170 22 176 14 130 C4 96 30 84 40 58 C58 14 178 14 196 58 C206 84 232 96 222 130 C214 176 242 170 230 224Z" fill="#ff7f8f"/><path d="M24 210 C22 178 38 172 34 134 C30 110 48 98 58 76 M212 210 C214 178 198 172 202 134 C206 110 188 98 178 76" stroke="#ffb3bd" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M50 224 V128 C50 88 80 66 118 66 C156 66 186 88 186 128 V224Z" fill="#17506b"/><path d="M66 224 V134 C66 100 88 82 118 82 C148 82 170 100 170 134 V224Z" fill="#2f9fc0"/><path d="M92 118 H144 V140 C144 160 132 168 122 170 V186 H138 V200 H98 V186 H114 V170 C104 168 92 160 92 140Z" fill="#ffc93d"/><path d="M92 126 H78 C78 146 86 154 96 154 M144 126 H158 C158 146 150 154 140 154" stroke="#ffc93d" stroke-width="8" fill="none"/><path d="M118 124 l5 10 l11 1 l-8 8 l2 11 l-10 -5 l-10 5 l2 -11 l-8 -8 l11 -1z" fill="#fff6d8"/>${[
      ['#ffc93d', 34, 40],
      ['#8a5fc0', 66, 20],
      ['#58b84e', 104, 10],
      ['#4aa3e0', 142, 12],
      ['#ffc93d', 178, 24],
    ]
      .map(
        ([c, x, y]) =>
          `<path d="M${x - 14} ${y} H${x + 14} L${x} ${y + 30}Z" fill="${c}" stroke="#fff6f0" stroke-width="3" stroke-linejoin="round"/>`,
      )
      .join('')}`,
  ],
  arrow: [
    60,
    56,
    40,
    `<path d="M20 4 H40 V26 H56 L30 53 L4 26 H20Z" fill="#ffd45e" stroke="#ffd45e" stroke-width="4" stroke-linejoin="round"/>`,
  ],
  pebble: [
    60,
    60,
    26,
    `<path d="M8 34 C6 16 22 6 36 8 C52 10 58 26 52 40 C46 54 14 54 8 34Z" fill="#8d95a8"/><path d="M18 26 C20 19 26 16 32 16" stroke="#cdd3e0" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  ],
  rock: [
    90,
    90,
    48,
    `<path d="M8 50 C4 24 26 6 50 8 C76 10 88 34 80 58 C72 84 18 84 8 50Z" fill="#a8746a"/><path d="M22 40 C26 26 36 20 46 20" stroke="#dcaea0" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M52 44 l12 8 l-6 14 M36 58 l10 6" stroke="#7a4a48" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  ],
  wave: [
    120,
    100,
    58,
    `<path d="M4 98 C10 60 30 30 66 8 C60 26 66 36 80 38 C76 48 84 56 96 56 C92 72 104 84 116 98Z" fill="#e8c08a"/><path d="M22 90 C28 66 42 46 58 32" stroke="#fff3d9" stroke-width="9" fill="none" stroke-linecap="round"/>`,
  ],
  bubble: [
    100,
    100,
    46,
    `<circle cx="50" cy="50" r="42" fill="#bff0f5" fill-opacity=".42" stroke="#e9fdff" stroke-width="6"/><path d="M24 44 C27 31 36 24 46 23" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/><circle cx="67" cy="68" r="5" fill="#fff" fill-opacity=".8"/>`,
    0,
  ],
  // Claude, in pieces, so that he can move
  boat: [
    340,
    190,
    168,
    `<path d="M16 178 C-4 90 60 14 170 8 C280 14 344 90 324 178 Z" fill="#b5562f"/><path d="M10 128 C60 116 280 116 330 128 M22 82 C90 66 250 66 318 82 M56 44 C120 32 220 32 284 44" stroke="#8a3a1f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M160 6 L180 6 L186 178 L154 178Z" fill="#8a3a1f"/><path d="M36 106 C44 74 66 50 92 38" stroke="#e08a5a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M6 168 H334 V186 H6Z" fill="#f2d2a2"/><g fill="#fff3d9"><rect x="210" y="86" width="56" height="50" rx="8"/></g><path d="M238 86 V136 M210 111 H266" stroke="#8a3a1f" stroke-width="6"/><path d="M74 96 h40 v34 h-40z" fill="#5fc9c0"/><path d="M68 94 h52" stroke="#fff3d9" stroke-width="7" stroke-linecap="round"/>`,
  ],
  boat1: [
    340,
    190,
    168,
    `<path d="M16 178 C-4 90 60 14 170 8 C200 10 214 14 226 18 L210 48 L240 60 L226 92 L262 88 L258 52 C312 80 340 124 324 178 Z" fill="#b5562f"/><path d="M10 128 C60 116 280 116 330 128 M22 82 C70 70 150 66 208 72 M56 44 C100 34 150 32 200 36" stroke="#8a3a1f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M160 6 L180 6 L186 178 L154 178Z" fill="#8a3a1f"/><path d="M36 106 C44 74 66 50 92 38" stroke="#e08a5a" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M6 168 H334 V186 H6Z" fill="#f2d2a2"/><path d="M74 96 h40 v34 h-40z" fill="#5fc9c0"/><path d="M68 94 h52" stroke="#fff3d9" stroke-width="7" stroke-linecap="round" transform="rotate(12 94 94)"/>`,
  ],
  boat2: [
    340,
    190,
    168,
    `<path d="M16 178 C2 130 14 92 40 62 L70 92 L84 50 L112 78 L126 40 L150 92 L186 60 L196 108 L232 92 L236 130 L280 112 L276 150 L322 142 L324 178 Z" fill="#b5562f"/><path d="M10 138 C60 126 280 132 330 150" stroke="#8a3a1f" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M6 168 H334 V186 H6Z" fill="#f2d2a2"/>`,
  ],
  teacup: [
    150,
    110,
    96,
    `<path d="M126 34 C156 28 156 76 118 74" stroke="#fff" stroke-width="13" fill="none"/><path d="M14 16 H132 C134 70 112 104 73 104 C34 104 12 70 14 16Z" fill="#fff"/><path d="M14 18 H132 L131 34 H15Z" fill="#7fb8e8"/><circle cx="52" cy="64" r="11" fill="#ff8fb8"/><circle cx="92" cy="70" r="8" fill="#7fb8e8"/>`,
  ],
  claudeface: [
    190,
    150,
    118,
    `${ln('M60 46 L48 16 M122 46 L136 16', 12, '#e0653f')}<path d="M14 96 C8 56 44 34 94 34 C146 34 182 56 176 96 C172 130 140 146 94 146 C48 146 18 130 14 96Z" fill="#f2764a"/><path d="M34 74 C42 58 60 50 78 48" stroke="#ffb794" stroke-width="9" fill="none" stroke-linecap="round"/>${eye(48, 20, 19, 0)}${eye(137, 20, 19, 0)}<path d="M52 116 Q94 98 136 116" stroke="${V}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 88 C70 76 84 82 94 92 C104 82 118 76 138 88 C128 102 106 104 94 96 C82 104 60 102 50 88Z" fill="#fff3d9"/>${ln('M24 -2 L62 8 M164 -2 L126 8', 9)}`,
  ],
  claudedizzy: [
    190,
    150,
    118,
    `${ln('M60 46 L48 16 M122 46 L136 16', 12, '#e0653f')}<path d="M14 96 C8 56 44 34 94 34 C146 34 182 56 176 96 C172 130 140 146 94 146 C48 146 18 130 14 96Z" fill="#f2764a"/><path d="M34 74 C42 58 60 50 78 48" stroke="#ffb794" stroke-width="9" fill="none" stroke-linecap="round"/><circle cx="48" cy="20" r="19" fill="#fff"/><circle cx="137" cy="20" r="19" fill="#fff"/>${ln('M38 10 L58 30 M58 10 L38 30 M127 10 L147 30 M147 10 L127 30', 7)}<ellipse cx="94" cy="122" rx="15" ry="13" fill="#7a1f3d"/><path d="M50 88 C70 76 84 82 94 92 C104 82 118 76 138 88 C128 102 106 104 94 96 C82 104 60 102 50 88Z" fill="#fff3d9"/>`,
  ],
  claudehappy: [
    190,
    150,
    118,
    `${ln('M60 46 L48 16 M122 46 L136 16', 12, '#e0653f')}<path d="M14 96 C8 56 44 34 94 34 C146 34 182 56 176 96 C172 130 140 146 94 146 C48 146 18 130 14 96Z" fill="#f2764a"/>${eye(48, 20, 19, 0)}${eye(137, 20, 19, 0)}<path d="M66 112 Q94 142 124 112Z" fill="#7a1f3d"/><path d="M50 88 C70 76 84 82 94 92 C104 82 118 76 138 88 C128 102 106 104 94 96 C82 104 60 102 50 88Z" fill="#fff3d9"/><ellipse cx="34" cy="104" rx="11" ry="7" fill="#ff5d7e" opacity=".5"/><ellipse cx="154" cy="104" rx="11" ry="7" fill="#ff5d7e" opacity=".5"/>`,
  ],
  bigclaw: [104, 96, 118, claw('#f2764a', '#ffb794')],
  leg: [40, 70, 48, `<path d="M8 6 C26 14 34 34 30 64" stroke="#d1552f" stroke-width="13" fill="none" stroke-linecap="round"/>`],
  // scenery
  weed: [
    90,
    130,
    92,
    `<path d="M20 130 C8 96 34 80 18 46 C14 34 18 24 24 18 C30 40 46 62 34 90 C30 106 34 118 36 130Z" fill="#2d8f6f"/><path d="M48 130 C40 90 64 66 52 26 C50 14 56 6 62 2 C66 30 80 58 68 92 C64 108 66 120 66 130Z" fill="#46b586"/><path d="M4 130 C0 112 8 102 4 84 C16 92 22 110 18 130Z" fill="#1f7359"/>`,
  ],
  castle: [
    170,
    140,
    100,
    `<path d="M8 140 V70 H22 V58 H34 V70 H48 V44 H60 V32 H72 V44 H98 V32 H110 V44 H122 V70 H136 V58 H148 V70 H162 V140Z" fill="#ecc07e"/><path d="M70 140 V108 C70 92 100 92 100 108 V140Z" fill="#b9834a"/><path d="M85 32 V4 L112 14 L85 22" fill="#ff6f59" stroke="#8a4b22" stroke-width="4"/><path d="M26 86 v12 M144 86 v12 M66 66 v12 M104 66 v12" stroke="#b9834a" stroke-width="7" stroke-linecap="round"/>`,
  ],
  ribs: [
    260,
    190,
    170,
    `<g fill="none" stroke="#f3e6d6" stroke-width="16" stroke-linecap="round"><path d="M20 186 C10 110 30 50 74 24"/><path d="M76 186 C66 110 82 44 126 14"/><path d="M132 186 C124 116 140 54 178 26"/><path d="M188 186 C182 130 194 80 226 56"/></g>`,
    0,
  ],
  wreck: [
    460,
    330,
    300,
    `<path d="M10 330 C0 240 20 190 60 180 L400 200 C440 210 456 270 450 330Z" fill="#8a5a3a"/><path d="M14 260 H448 M20 222 L440 236 M16 296 H452" stroke="#6d4128" stroke-width="8"/><path d="M120 184 L150 10 L168 12 L160 188Z" fill="#6d4128"/><path d="M90 60 L230 78" stroke="#6d4128" stroke-width="12" stroke-linecap="round"/><path d="M108 70 C120 110 118 140 106 160 L150 156 L160 74Z" fill="#f3e0c4"/><path d="M172 78 C190 104 186 124 172 150 L216 132 L220 84Z" fill="#e6cba6"/><circle cx="260" cy="266" r="22" fill="#3a2a4a"/><circle cx="340" cy="272" r="22" fill="#3a2a4a"/>`,
    0,
  ],
  fence: [
    130,
    80,
    64,
    `<path d="M4 34 H126 M4 58 H126" stroke="#fff" stroke-width="9" stroke-linecap="round"/><path d="M12 80 V20 L22 8 L32 20 V80Z M54 80 V20 L64 8 L74 20 V80Z M96 80 V20 L106 8 L116 20 V80Z" fill="#fff"/>`,
  ],
  mailbox: [
    90,
    120,
    92,
    `<path d="M40 120 V60 H52 V120Z" fill="#8a5a3a"/><path d="M8 62 V34 C8 16 22 8 36 8 H64 C78 8 84 20 84 34 V62Z" fill="#5a9ad6"/><path d="M8 62 V34 C8 16 22 10 32 10 C46 12 52 22 52 36 V62Z" fill="#3f78b0"/><path d="M68 30 V4 H86 V16 H72" fill="#ff6f59"/><path d="M16 40 h26" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  ],
  boat0: [
    220,
    90,
    80,
    `<path d="M6 20 C60 34 160 34 214 14 C206 60 176 88 130 88 H70 C36 84 12 60 6 20Z" fill="#5a9ad6"/><path d="M6 20 C60 34 160 34 214 14 L212 28 C160 46 60 46 9 34Z" fill="#fff"/>`,
  ],
  star: [
    80,
    80,
    42,
    `<path d="M40 4 L51 28 L77 30 L57 47 L64 74 L40 60 L16 74 L23 47 L3 30 L29 28Z" fill="#ffb84d" stroke="#ffb84d" stroke-width="6" stroke-linejoin="round"/>`,
  ],
  post: [
    120,
    96,
    78,
    `<path d="M52 96 V50 H68 V96Z" fill="#8a5a3a"/><path d="M8 6 H112 C116 6 118 8 118 12 V52 C118 56 116 58 112 58 H8 C4 58 2 56 2 52 V12 C2 8 4 6 8 6Z" fill="#e0a060"/><path d="M10 14 H110" stroke="#f3c890" stroke-width="5" stroke-linecap="round"/>`,
  ],
  bucketsign: [
    140,
    110,
    88,
    `<path d="M62 110 V60 H76 V110Z" fill="#8a5a3a"/><path d="M4 10 H136 V66 H4Z" fill="#fff3d9"/><path d="M50 22 H90 L84 56 H56Z" fill="#ff6f59"/><path d="M50 24 C52 6 88 6 90 24" stroke="#7a3a2a" stroke-width="5" fill="none"/><path d="M16 38 L36 38 M28 28 L38 38 L28 48 M124 30 v18" stroke="#6b2d73" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  ],
};

/* ---------- turning drawings into pictures ---------- */
const load = (svg) =>
  new Promise((res, rej) => {
    const i = new Image();
    i.onload = () => res(i);
    i.onerror = () => rej(new Error('picture'));
    i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
const canvas = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
};
// Draws the picture with a paper edge all the way around it.
function stick(img, w, h, edge, k) {
  const pad = Math.ceil(edge) + 2,
    c = canvas(w + pad * 2, h + pad * 2),
    g = c.getContext('2d');
  if (edge > 0) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      g.drawImage(img, pad + Math.cos(a) * edge, pad + Math.sin(a) * edge, w, h);
    }
    g.globalCompositeOperation = 'source-in';
    g.fillStyle = EDGE;
    g.fillRect(0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over';
  }
  g.drawImage(img, pad, pad, w, h);
  return { c, w: c.width / k, h: c.height / k, pad: pad / k };
}
// A finished picture goes to the graphics chip and stays there. A hundred canvases would each cost memory, and each be copied again.
const fixed = async (c) => {
  if (!globalThis.createImageBitmap) return c;
  try {
    const b = await createImageBitmap(c);
    c.width = c.height = 0;
    return b;
  } catch {
    return c;
  }
};
const white = (s) => {
  const c = canvas(s.c.width, s.c.height),
    g = c.getContext('2d');
  g.drawImage(s.c, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  return { ...s, c };
};

export async function pictures(k) {
  const out = {};
  await Promise.all(
    Object.entries(PICS).map(async ([n, [vw, vh, H, art, edge = 2.4]]) => {
      const h = H * k,
        w = (vw / vh) * h,
        m = 12;
      const img = await load(
        `<svg xmlns="http://www.w3.org/2000/svg" width="${w * (1 + (2 * m) / vw)}" height="${h * (1 + (2 * m) / vh)}" viewBox="${-m} ${-m} ${vw + 2 * m} ${vh + 2 * m}">${art}</svg>`,
      );
      const mx = (m / vh) * H;
      const s = stick(img, w * (1 + (2 * m) / vw), h * (1 + (2 * m) / vh), edge * k, k);
      s.pad += mx;
      out[n] = s;
    }),
  );
  for (const n of [
    'claudeface',
    'claudedizzy',
    'bigclaw',
    'boat',
    'boat1',
    'boat2',
    'leg',
    'gary',
    'eelhead',
    'eelcar',
    'eeltail',
    'bern',
    'hairold',
  ])
    out[n + '!'] = white(out[n]);
  await Promise.all(
    [
      ['otto', 128],
      ['kevin', 104],
      ['norman', 92],
      ['fizzwick', 124],
      ['glimmer', 104],
      ['queen', 150],
      ['moss', 112],
      ['pinch', 96],
      ['biscuit', 46],
    ].map(async ([n, H]) => {
      const el = creature(n),
        box = el.getAttribute('viewBox').split(' ').map(Number),
        h = H * k,
        w = (box[2] / box[3]) * h;
      el.setAttribute('width', w);
      el.setAttribute('height', h);
      const img = await load(new XMLSerializer().serializeToString(el));
      out[n] = stick(img, w, h, 0, k);
    }),
  );
  await Promise.all(Object.values(out).map(async (s) => (s.c = await fixed(s.c))));
  return out;
}

/* ---------- hair ---------- */
// The top of her hair stays on her head. Only the lengths move: the further from the top, the more they swing (degrees) and fly up (lift).
function comb(group, swing, lift) {
  const bend = (x, y) => {
      const u = Math.max(0, Math.min(1, (y + 40) / 118)),
        k = u * u * (3 - 2 * u),
        a = (swing * k * Math.PI) / 180,
        X = x * (1 + lift * 0.42 * k),
        Y = (y + 40) * (1 - lift * 0.42 * k);
      return [X * Math.cos(a) - Y * Math.sin(a), X * Math.sin(a) + Y * Math.cos(a) - 40];
    },
    r = (v) => v.toFixed(1);
  for (const e of group.querySelectorAll('path[fill], g > path, circle, ellipse, rect')) {
    if (e.tagName === 'path') {
      if (e.getAttribute('fill') === 'none') continue;
      e.setAttribute(
        'd',
        e.getAttribute('d').replace(/(-?[\d.]+)[ ,]+(-?[\d.]+)/g, (_, x, y) => bend(+x, +y).map(r).join(' ')),
      );
    } else if (e.tagName === 'rect') {
      const w = +e.getAttribute('width'),
        h = +e.getAttribute('height'),
        [x, y] = bend(+e.getAttribute('x') + w / 2, +e.getAttribute('y') + h / 2);
      e.setAttribute('x', r(x - w / 2));
      e.setAttribute('y', r(y - h / 2));
    } else {
      const [x, y] = bend(+e.getAttribute('cx'), +e.getAttribute('cy'));
      e.setAttribute('cx', r(x));
      e.setAttribute('cy', r(y));
    }
  }
}

/* ---------- her ---------- */
const mix = (a, b, t) => a + (b - a) * t,
  S = Math.sin,
  PI = Math.PI;
// Every pose is a handful of numbers for the same puppet the other games use, with a bigger head so that her face reads at this size.
const POSES = {
  idle: [
    8,
    (t) => {
      const s = S(t * 2 * PI);
      return {
        fx: -30,
        fy: -4,
        foot: 62,
        spread: 46,
        hx: 2,
        hy: -104 + s * 2,
        lean: 4 + s,
        head: s * 2,
        hair: s * 3,
        aL: 24 + s * 4,
        fL: 34,
        hL: 40,
        aR: 24 - s * 4,
        fR: 34,
        hR: 40,
        curl: 1,
      };
    },
  ],
  run: [
    10,
    (t) => {
      const s = S(t * 2 * PI),
        c = S(t * 2 * PI + 1.6);
      return {
        fx: -86 + c * 10,
        fy: -16 + s * 12,
        foot: 82 + c * 20,
        spread: 40,
        hx: 6,
        hy: -98 - Math.abs(s) * 8,
        lean: 19,
        head: -9 + s * 2,
        hair: 30 + c * 6,
        aL: 50 + s * 34,
        fL: 74 + s * 30,
        hL: 60,
        aR: 50 - s * 34,
        fR: 86 - s * 30,
        hR: 60,
        curl: 1,
      };
    },
  ],
  up: [
    1,
    () => ({
      fx: -34,
      fy: 34,
      foot: 26,
      spread: 20,
      hx: 0,
      hy: -100,
      lean: 9,
      head: -8,
      hair: 8,
      aL: 128,
      fL: 150,
      hL: 150,
      aR: 118,
      fR: 146,
      hR: 150,
      curl: 1,
    }),
  ],
  top: [
    1,
    () => ({
      fx: -62,
      fy: 0,
      foot: 70,
      spread: 44,
      hx: 0,
      hy: -106,
      lean: 6,
      head: 0,
      hair: 4,
      lift: 0.3,
      aL: 92,
      fL: 104,
      hL: 90,
      aR: 92,
      fR: 104,
      hR: 90,
      curl: 1,
    }),
  ],
  down: [
    2,
    (t) => ({
      fx: -56,
      fy: -36 + t * 14,
      foot: 120,
      spread: 56,
      hx: 0,
      hy: -104,
      lean: -2,
      head: 8,
      hair: 6 + t * 10,
      lift: 0.5 + t * 0.25,
      aL: 116 + t * 20,
      fL: 140,
      hL: 130,
      aR: 116 - t * 20,
      fR: 140,
      hR: 130,
      curl: 1,
    }),
  ],
  spin: [
    1,
    () => ({
      fx: -118,
      fy: -64,
      foot: 96,
      spread: 34,
      hx: 0,
      hy: -98,
      lean: 16,
      head: -8,
      hair: 34,
      aL: 96,
      fL: 98,
      hL: 90,
      aR: 96,
      fR: 98,
      hR: 90,
      curl: 0,
    }),
  ],
  dive: [
    6,
    (t) => ({
      fx: 0,
      fy: 20,
      foot: 0,
      spread: 84,
      whirl: Math.cos(t * 2 * PI + 0.4) * 1.25,
      hx: 0,
      hy: -108,
      lean: 0,
      head: 0,
      hair: 0,
      lift: 0.95,
      aL: 150,
      fL: 172,
      hL: 170,
      aR: 150,
      fR: 172,
      hR: 170,
      curl: 0,
    }),
  ],
  hurt: [
    1,
    () => ({
      fx: -58,
      fy: -30,
      foot: 100,
      spread: 60,
      hx: 0,
      hy: -100,
      lean: -16,
      head: 14,
      hair: -22,
      aL: 110,
      fL: 60,
      hL: 90,
      aR: 110,
      fR: 60,
      hR: 90,
      curl: 1,
    }),
  ],
  float: [
    6,
    (t) => {
      const s = S(t * 2 * PI);
      return {
        fx: -52 + s * 6,
        fy: -34,
        foot: 100,
        spread: 44,
        hx: 0,
        hy: -100,
        lean: 4 + s * 4,
        head: s * 5,
        hair: s * 6,
        aL: 66 + s * 8,
        fL: 80,
        hL: 80,
        aR: 66 - s * 8,
        fR: 80,
        hR: 80,
        curl: 1,
      };
    },
  ],
  swim: [
    8,
    (t) => {
      const s = S(t * 2 * PI),
        c = S(t * 2 * PI - 1.3);
      return {
        fx: -120 + s * 6,
        fy: -70 + c * 30,
        foot: 88 + s * 30,
        spread: 34,
        hx: -4,
        hy: -98 + s * 3,
        lean: 44,
        head: -34,
        hair: 58 + c * 8,
        aL: 60 + s * 44,
        fL: 96 + s * 30,
        hL: 70,
        aR: 100 - s * 34,
        fR: 120,
        hR: 90,
        curl: 0,
      };
    },
  ],
  cheer: [
    8,
    (t) => {
      const s = S(t * 2 * PI);
      return {
        fx: -30,
        fy: -4 - Math.abs(s) * 16,
        foot: 60,
        spread: 50,
        hx: 2,
        hy: -106 - Math.abs(s) * 16,
        lean: s * 5,
        head: s * 6,
        hair: -s * 6,
        aL: 140 + s * 14,
        fL: 160,
        hL: 160,
        aR: 140 - s * 14,
        fR: 160,
        hR: 160,
        curl: 1,
      };
    },
  ],
};
// Hello! Only for start screens.
const HELLO = (t) => {
  const s = S(t * 2 * PI);
  return {
    fx: -30,
    fy: -4,
    foot: 61 + s * 4,
    spread: 48,
    hx: 2,
    hy: -107 - s * 4,
    lean: s * 4,
    head: 3 + s * 5,
    hair: -s * 7,
    aR: 28 + s * 5,
    fR: 38 + s * 6,
    hR: 44,
    aL: 112 + s * 6,
    fL: 146 + s * 20,
    hL: 148 + s * 26,
    curl: 1,
  };
};
// Her calmer moves get many more pictures, so that they are smooth. They are drawn a little later, when nobody is waiting.
// swing: goes back and forth between two ends, so one way is enough. dance: the same dance as in every other game.
const MORE = { run: [20], idle: [18, true], swim: [18], dance: [26], cheer: [12, true], float: [10, true] };
const DANCE = [
  1,
  (t) => {
    const o = Merfolk.prototype.pose.call({ mode: 'dance', phase: 0 }, (t * 2) / 2.1);
    return { ...o, hy: o.hy + 24 };
  },
];
const MOOD = { dance: 'happy', hurt: 'oh', float: 'oh', cheer: 'happy', hello: 'happy', spin: 'happy', up: 'happy' };
export const HER = 0.335; // how big she is drawn: pixels in the world for each unit of the puppet
// hello: only this many pictures of her waving, from one end to the other. They come one by one, and `ready` is when the last one came.
export async function mermaid(look, k, hello) {
  const up = tall(look?.hat) ? 490 : 420,
    out = {},
    rig = new Merfolk(playerLook(look)),
    jobs = [];
  rig.phase = 1.2;
  rig.awake = true;
  rig.svg.setAttribute('viewBox', `-200 -${up} 400 ${up + 120}`);
  const W = 400 * HER * k,
    H = (up + 120) * HER * k;
  rig.svg.setAttribute('width', W);
  rig.svg.setAttribute('height', H);
  rig.p.shadow.remove();
  rig.p.shadow = { setAttribute() {} };
  // Her head is bigger here, and so is her hair. Wings and tails go in front of it, and grow along, or nobody would ever see them.
  rig.p.back.before(rig.p.hb);
  // look the way she is going
  for (const e of rig.eyes) {
    const g = e.parentNode;
    g.setAttribute(
      'transform',
      g.getAttribute('transform').replace(/translate\(([-\d.]+)/, (_, x) => `translate(${+x + 6}`),
    );
  }
  rig.p.mouth.setAttribute('transform', 'translate(7 0)');
  rig.p.brow.setAttribute('transform', 'translate(6 0)');
  rig.p.brow.setAttribute('stroke-width', '4');
  rig.p.extra.setAttribute('transform', 'translate(6 0)');
  const loose = [rig.p.hb.innerHTML, rig.p.hf.innerHTML];
  const paint = (name, f, t) => {
    rig.pose = () => f(t);
    rig.setMood(MOOD[name] || 'smile');
    rig.update(1);
    const o = rig.pose(),
      at = rig.p.head.getAttribute('transform') + ' scale(1.46)';
    for (const q of ['head', 'hb']) rig.p[q].setAttribute('transform', at);
    for (const q of ['back', 'waist']) rig.p[q].setAttribute('transform', `${rig.p[q].getAttribute('transform') || ''} scale(1.42)`);
    rig.p.hb.innerHTML = loose[0];
    rig.p.hf.innerHTML = loose[1];
    comb(rig.p.hb, o.hair, o.lift || 0);
    comb(rig.p.hf, o.hair * 0.4, (o.lift || 0) * 0.5);
    return load(new XMLSerializer().serializeToString(rig.svg)).then((img) => {
      const c = canvas(W, H);
      c.getContext('2d').drawImage(img, 0, 0, W, H);
      return fixed(c);
    });
  };
  if (hello) {
    const list = [],
      m = {
        list,
        w: 400 * HER,
        h: (up + 120) * HER,
        ox: 200 * HER,
        oy: up * HER,
        drop() {
          gone = true;
          m.ready = 0;
          for (const c of list.splice(0)) c.close?.();
        },
      };
    let gone = false;
    (async () => {
      for (let i = 0; i < hello; i++) {
        const c = await await paint('hello', HELLO, Math.asin(-1 + (2 * i) / (hello - 1)) / (2 * PI));
        if (gone) return c.close?.();
        list.push(c);
        if (i % 3 === 2) await new Promise((r) => setTimeout(r));
      }
      m.ready = performance.now() / 1000;
    })().catch(() => {});
    return m;
  }
  for (const [name, [n, f]] of Object.entries(POSES)) {
    out[name] = [];
    for (let i = 0; i < n; i++) jobs.push(paint(name, f, n > 1 ? i / n : 0).then((c) => (out[name][i] = c)));
  }
  let busy = false,
    gone = false;
  const smooth = async () => {
    if (busy) return;
    busy = true;
    for (const [name, [n, swing]] of Object.entries(MORE)) {
      const f = (POSES[name] || DANCE)[1],
        list = [];
      for (let i = 0; i < n && !gone; i++) {
        list.push(await paint(name, f, swing ? Math.asin(-1 + (2 * i) / (n - 1)) / (2 * PI) : i / n));
        await new Promise((r) => setTimeout(r, document.hidden ? 400 : 45));
      }
      if (gone) return;
      list.swing = swing;
      out[name] = list;
    }
  };
  await Promise.all(jobs);
  return { smooth, drop: () => (gone = true), frames: out, w: 400 * HER, h: (up + 120) * HER, ox: 200 * HER, oy: up * HER };
}
