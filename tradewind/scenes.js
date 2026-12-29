// What a harbor looks like from the water. Everything stands on a floor at y = 300 and is laid out on 1000 x 420.
import { INK as K, TAU, dot, oval, rr, shape, poly, seg } from '../two/look.js';
import { hash } from './market.js';
const S = Math.sin;
let g = null;
const path = (d, f, w = 4) => shape(g, d, f, w ? K : null, w),
  box = (x, y, w, h, f, r = 2) => rr(g, x, y, w, h, r, f, K, 4),
  tri = (x, y, w, h, f) => path(`M${x} ${y}L${x + w / 2} ${y - h}L${x + w} ${y}Z`, f),
  win = (x, y, w = 10, h = 14, c = '#4a3a5a') => rr(g, x, y, w, h, 2, c),
  house = (x, w, h, f, roof = '#c8543a', o = {}) => {
    box(x, 300 - h, w, h + 4, f);
    if (o.flat) box(x - 3, 300 - h - 7, w + 6, 9, roof);
    else if (o.gable) tri(x - 4, 300 - h, w + 8, o.gable, roof);
    else path(`M${x - 6} ${300 - h}L${x + 6} ${300 - h - 20}H${x + w - 6}L${x + w + 6} ${300 - h}Z`, roof);
    for (let j = 0; j < Math.floor(h / 30); j++)
      for (let i = 0; i < Math.floor(w / 24); i++)
        win(x + 9 + i * 24, 300 - h + 12 + j * 30, 11, 15, o.win || (hash(x, i, j) < 0.35 ? '#ffe08a' : '#4a3a5a'));
  },
  row = (x, L, o = {}) => {
    for (const [w, h, f, r] of L) {
      house(x, w, h, f, r, o);
      x += w + (o.gap ?? 2);
    }
  },
  hill = (f, P) => {
    g.beginPath();
    g.moveTo(-20, 320);
    g.lineTo(-20, P[0][1]);
    for (let i = 0; i < P.length - 1; i++) g.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2);
    g.lineTo(1020, P.at(-1)[1]);
    g.lineTo(1020, 320);
    g.closePath();
    g.fillStyle = f;
    g.fill();
    g.strokeStyle = K;
    g.lineWidth = 4;
    g.stroke();
  },
  peak = (x, w, h, f, snow, o = {}) => {
    path(`M${x - w / 2} 306L${x - w * (o.top ?? 0.05)} ${300 - h}H${x + w * (o.top ?? 0.05)}L${x + w / 2} 306Z`, f);
    if (snow)
      path(
        `M${x - w * 0.16} ${300 - h * 0.68}L${x - w * 0.05} ${300 - h}H${x + w * 0.05}L${x + w * 0.16} ${300 - h * 0.68}L${x + w * 0.07} ${300 - h * 0.76}L${x} ${300 - h * 0.64}L${x - w * 0.08} ${300 - h * 0.76}Z`,
        snow,
        3,
      );
  },
  palm = (x, h = 90, k = 1) => {
    path(
      `M${x - 5} 302Q${x + 6} ${300 - h * 0.5} ${x + 12} ${300 - h}L${x + 20} ${300 - h}Q${x + 14} ${300 - h * 0.5} ${x + 8} 302Z`,
      '#a5744a',
      3,
    );
    for (const [a, b] of [
      [-44, 8],
      [-36, -18],
      [4, -30],
      [40, -16],
      [46, 12],
    ])
      path(
        `M${x + 16} ${300 - h}Q${x + 16 + a * 0.5 * k} ${300 - h + b - 16} ${x + 16 + a * k} ${300 - h + b + 6}Q${x + 16 + a * 0.4 * k} ${300 - h + b * 0.5 + 2} ${x + 16} ${300 - h}Z`,
        '#4f9b43',
        3,
      );
  },
  fir = (x, h = 60, f = '#2f6b4a') => {
    seg(g, x, 302, x, 300 - h * 0.3, '#6b4a2e', 6);
    for (const i of [0, 1, 2]) tri(x - h * (0.32 - i * 0.07), 300 - h * (0.15 + i * 0.25), h * (0.64 - i * 0.14), h * 0.36, f);
  },
  dome = (x, y, r, f) => path(`M${x - r} ${y}C${x - r} ${y - r * 1.3} ${x + r} ${y - r * 1.3} ${x + r} ${y}Z`, f),
  onion = (x, y, r, f) =>
    path(
      `M${x - r * 0.7} ${y}C${x - r * 1.5} ${y - r} ${x - r * 0.3} ${y - r * 1.2} ${x} ${y - r * 2.1}C${x + r * 0.3} ${y - r * 1.2} ${x + r * 1.5} ${y - r} ${x + r * 0.7} ${y}Z`,
      f,
    ),
  minaret = (x, h, f = '#fff0d6') => {
    box(x - 6, 300 - h, 12, h, f);
    box(x - 10, 300 - h * 0.72, 20, 7, f);
    tri(x - 9, 300 - h, 18, 26, '#6f7fb0');
  },
  tower = (x, w, h, f, roof) => {
    box(x, 300 - h, w, h + 3, f);
    if (roof) tri(x - 5, 300 - h, w + 10, w * 1.1, roof);
  },
  pagoda = (x, n, w, f = '#e8d0a8', r = '#3f6b5a') => {
    let y = 300;
    for (let i = 0; i < n; i++) {
      const q = w * (1 - i * 0.13);
      box(x - q / 2 + 8, y - 26, q - 16, 27, f);
      win(x - 5, y - 20, 10, 14);
      path(
        `M${x - q / 2 - 14} ${y - 22}Q${x - q / 2} ${y - 30} ${x - q / 2 + 10} ${y - 40}H${x + q / 2 - 10}Q${x + q / 2} ${y - 30} ${x + q / 2 + 14} ${y - 22}Z`,
        r,
      );
      y -= 40;
    }
    seg(g, x, y, x, y - 26, K, 5);
  },
  flag = (x, y, c, t) => {
    seg(g, x, y, x, y - 34, K, 4);
    path(
      `M${x} ${y - 34}Q${x + 12} ${y - 40 + S(t * 3) * 3} ${x + 26} ${y - 32}V${y - 18}Q${x + 12} ${y - 24 + S(t * 3) * 3} ${x} ${y - 18}Z`,
      c,
      3,
    );
  },
  smoke = (x, y, t, c = '#fff') => {
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.16 + i / 4) % 1;
      g.globalAlpha = 0.6 * (1 - u);
      dot(g, x + S(i * 3 + t * 0.4) * 9 * u + u * 26, y - u * 70, 8 + u * 18, c);
    }
    g.globalAlpha = 1;
  },
  dhow = (x, y, k = 1, f = '#fff6e8') => {
    g.save();
    g.translate(x, y);
    g.scale(k, k);
    seg(g, 0, -6, 6, -76, K, 6);
    path('M-34 -10L22 -92Q20 -40 26 -14Z', f);
    path('M-54 -12Q-30 14 0 14T54 -16L40 -10H-40Z', '#8a5a2e');
    g.restore();
  };
const PAINT = {
  lisbon: (t) => {
    hill('#c9b06a', [
      [0, 230],
      [260, 170],
      [520, 215],
      [820, 160],
      [1020, 220],
    ]);
    row(
      90,
      [
        [70, 80, '#ffd9a0'],
        [60, 104, '#fff0d6'],
        [76, 86, '#ffb8a0'],
        [60, 120, '#cfe6f0'],
        [72, 92, '#fff0d6'],
        [64, 76, '#ffe08a'],
      ],
      { gap: 0 },
    );
    box(620, 188, 92, 116, '#fff0d6');
    box(610, 168, 112, 24, '#fff6e6');
    for (let i = 0; i < 6; i++) box(612 + i * 19, 158, 11, 12, '#fff6e6');
    box(642, 116, 48, 54, '#fff0d6');
    for (let i = 0; i < 3; i++) box(643 + i * 17, 106, 11, 12, '#fff6e6');
    win(658, 212, 18, 28);
    flag(666, 106, '#4f9b43', t);
    row(
      770,
      [
        [62, 74, '#ffd9a0'],
        [70, 96, '#fff0d6'],
        [60, 70, '#ffb8a0'],
      ],
      { gap: 0 },
    );
  },
  london: (t) => {
    row(
      40,
      [
        [74, 96, '#b5563f', '#5a4a5a'],
        [66, 120, '#c96a4a', '#5a4a5a'],
        [80, 88, '#b5563f', '#5a4a5a'],
        [60, 110, '#d98a6a', '#5a4a5a'],
      ],
      { gap: 0 },
    );
    box(420, 210, 230, 92, '#e0c48a');
    for (let i = 0; i < 9; i++) tri(422 + i * 25, 210, 24, 22, '#c9a86a');
    for (let i = 0; i < 9; i++) win(430 + i * 25, 232, 10, 40);
    box(652, 96, 50, 206, '#e0c48a');
    dot(g, 677, 128, 19, '#fff8ea', K, 4);
    seg(g, 677, 128, 677, 115, K, 4);
    seg(g, 677, 128, 686, 133, K, 4);
    tri(646, 96, 62, 56, '#5f7a6a');
    row(
      740,
      [
        [70, 100, '#c96a4a', '#5a4a5a'],
        [80, 84, '#b5563f', '#5a4a5a'],
        [64, 112, '#d98a6a', '#5a4a5a'],
      ],
      { gap: 0 },
    );
    for (const x of [90, 176, 770]) smoke(x, 176, t, '#d9d3e0');
  },
  bergen: () => {
    peak(180, 460, 200, '#5f8a7a', '#f4f8ff');
    peak(560, 560, 250, '#4f7a72', '#f4f8ff');
    peak(900, 420, 190, '#5f8a7a', '#f4f8ff');
    let x = 130;
    for (const [f, h] of [
      ['#c8443a', 96],
      ['#f2c14e', 84],
      ['#fff0d6', 100],
      ['#c8443a', 90],
      ['#e88a3a', 102],
      ['#fff0d6', 82],
      ['#b03a3a', 98],
      ['#f2c14e', 92],
    ]) {
      house(x, 74, h, f, '#5a4a4a', { gable: 48 });
      x += 78;
    }
    for (const q of [60, 96, 800, 850, 910, 960]) fir(q, 74);
  },
  gdansk: () => {
    row(
      60,
      [
        [58, 120, '#ffcf9a', '#c8543a'],
        [54, 136, '#cfe0f0', '#c8543a'],
        [58, 112, '#f0a090', '#c8543a'],
        [54, 130, '#fff0d6', '#c8543a'],
        [58, 118, '#b8d8b0', '#c8543a'],
      ],
      { gable: 40, gap: 0 },
    );
    box(430, 150, 60, 152, '#a5483a');
    box(560, 150, 60, 152, '#a5483a');
    path('M478 170L470 80H580L572 170Z', '#5a3a2e');
    path('M466 84L525 40L584 84Z', '#7a4a3a');
    seg(g, 525, 84, 525, 214, K, 4);
    box(510, 214, 30, 24, '#d9a066');
    row(
      670,
      [
        [56, 126, '#f0a090', '#c8543a'],
        [58, 110, '#fff0d6', '#c8543a'],
        [54, 132, '#ffcf9a', '#c8543a'],
        [58, 120, '#cfe0f0', '#c8543a'],
      ],
      { gable: 40, gap: 0 },
    );
  },
  venice: () => {
    row(
      30,
      [
        [80, 104, '#ffb8a0'],
        [70, 124, '#ffd9a0'],
        [86, 98, '#f0a090'],
        [70, 116, '#fff0d6'],
      ],
      { gap: 0 },
    );
    box(390, 90, 44, 212, '#c8644a');
    box(384, 74, 56, 24, '#fff0d6');
    tri(386, 76, 52, 60, '#7ab09a');
    box(470, 206, 210, 96, '#fff0d6');
    for (let i = 0; i < 7; i++) path(`M${480 + i * 28} 300V262Q${490 + i * 28} 240 ${500 + i * 28} 262V300Z`, '#8a7090', 3);
    for (const [x, r] of [
      [520, 30],
      [575, 40],
      [630, 30],
    ])
      dome(x, 208, r, '#a8c4c0');
    row(
      700,
      [
        [74, 110, '#ffd9a0'],
        [80, 96, '#f0a090'],
        [70, 120, '#ffb8a0'],
      ],
      { gap: 0 },
    );
    for (const x of [340, 360, 690]) {
      seg(g, x, 330, x, 262, K, 12);
      seg(g, x, 330, x, 262, '#fff', 7);
      for (let i = 0; i < 4; i++) seg(g, x - 3, 270 + i * 15, x + 3, 275 + i * 15, '#e8364f', 5);
    }
  },
  istanbul: () => {
    hill('#c9b48a', [
      [0, 260],
      [300, 220],
      [560, 200],
      [820, 230],
      [1020, 260],
    ]);
    row(
      60,
      [
        [60, 60, '#ffd9a0'],
        [54, 76, '#fff0d6'],
        [66, 58, '#f0b0a0'],
      ],
      { gap: 0 },
    );
    for (const x of [330, 400, 680, 750]) minaret(x, x < 380 || x > 720 ? 170 : 210);
    box(420, 214, 240, 88, '#cfd6e0');
    dome(470, 216, 40, '#8fa4b8');
    dome(610, 216, 40, '#8fa4b8');
    dome(540, 196, 74, '#a8bccc');
    seg(g, 540, 100, 540, 78, '#ffc93d', 5);
    for (let i = 0; i < 9; i++) win(432 + i * 25, 246, 11, 26, '#ffe08a');
    row(
      800,
      [
        [60, 66, '#f0b0a0'],
        [66, 80, '#ffd9a0'],
        [54, 60, '#fff0d6'],
      ],
      { gap: 0 },
    );
  },
  alexandria: (t) => {
    hill('#f0cf8f', [
      [0, 270],
      [300, 250],
      [700, 262],
      [1020, 246],
    ]);
    row(
      90,
      [
        [70, 66, '#fff0d6'],
        [60, 84, '#ffe0b0'],
        [76, 60, '#fff0d6'],
      ],
      { flat: 1, gap: 4 },
    );
    minaret(346, 150);
    box(470, 214, 210, 88, '#e8c890');
    for (let i = 0; i < 9; i++) box(472 + i * 24, 202, 14, 14, '#e8c890');
    for (const x of [462, 664]) {
      box(x, 190, 38, 112, '#d9b478');
      dome(x + 19, 190, 18, '#e8c890');
    }
    win(562, 256, 28, 46);
    flag(574, 202, '#e8364f', t);
    for (const x of [40, 740, 800, 910]) palm(x, 96 + (x % 40));
  },
  dakar: () => {
    hill('#d98a5a', [
      [0, 240],
      [200, 214],
      [460, 250],
      [1020, 262],
    ]);
    box(170, 130, 34, 92, '#fff');
    box(164, 118, 46, 16, '#e8364f');
    dome(187, 118, 18, '#e8364f');
    row(
      300,
      [
        [76, 60, '#ffb8a0'],
        [70, 78, '#ffe08a'],
        [80, 56, '#9ad8d0'],
        [70, 72, '#ffd0d8'],
      ],
      { flat: 1, gap: 6 },
    );
    path('M700 300C690 210 640 190 660 150C690 180 700 150 720 130C730 160 760 150 790 160C780 190 750 210 748 300Z', '#8a6a4a');
    for (const [x, y] of [
      [660, 146],
      [720, 126],
      [788, 156],
    ])
      dot(g, x, y, 17, '#6fa84a', K, 4);
    for (const x of [870, 930]) palm(x, 88);
  },
  accra: () => {
    hill('#6fa84a', [
      [0, 250],
      [320, 226],
      [700, 246],
      [1020, 230],
    ]);
    box(330, 200, 250, 104, '#fff6ee');
    for (let i = 0; i < 9; i++) box(332 + i * 28, 188, 16, 14, '#fff6ee');
    for (const x of [318, 560]) box(x, 172, 36, 130, '#f0e4d8');
    row(
      90,
      [
        [70, 60, '#ffcf6a', '#8a5a3a'],
        [66, 76, '#ff9a7a', '#8a5a3a'],
        [70, 58, '#9ad8b0', '#8a5a3a'],
      ],
      { gap: 8 },
    );
    row(
      660,
      [
        [70, 62, '#ff9a7a', '#8a5a3a'],
        [76, 78, '#ffcf6a', '#8a5a3a'],
      ],
      { gap: 8 },
    );
    for (const x of [40, 610, 840, 900, 956]) palm(x, 92 + (x % 30));
  },
  capetown: (t) => {
    path('M60 306L170 96L700 90L800 306Z', '#8a7a8a');
    path('M720 306L800 170L830 160L920 306Z', '#7a6c80');
    g.globalAlpha = 0.95;
    for (let i = 0; i < 11; i++) oval(g, 176 + i * 52, 96 + S(i * 2 + t * 0.3) * 6, 42, 18, '#fff');
    g.globalAlpha = 1;
    hill('#6f9a5a', [
      [0, 280],
      [300, 262],
      [700, 272],
      [1020, 262],
    ]);
    row(
      180,
      [
        [70, 60, '#fff6ee', '#5a6a8a'],
        [80, 74, '#ffe0a0', '#5a6a8a'],
        [70, 58, '#fff6ee', '#5a6a8a'],
        [76, 70, '#ffb8a0', '#5a6a8a'],
        [70, 60, '#cfe6f0', '#5a6a8a'],
      ],
      { gable: 26, gap: 10 },
    );
    box(640, 226, 60, 76, '#c8443a');
    tri(632, 226, 76, 40, '#5a4a5a');
    dot(g, 670, 246, 12, '#fff8ea', K, 3);
  },
  zanzibar: () => {
    row(
      140,
      [
        [84, 104, '#fff6e6'],
        [70, 126, '#ffe8c8'],
        [96, 96, '#fff6e6'],
      ],
      { flat: 1, gap: 0 },
    );
    box(410, 150, 170, 152, '#fff6ee');
    for (const y of [176, 214, 252]) box(402, y, 186, 8, '#e0d4c8');
    box(478, 90, 34, 62, '#fff6ee');
    dot(g, 495, 112, 10, '#fff8ea', K, 3);
    tri(472, 90, 46, 28, '#8a5a3a');
    for (let i = 0; i < 6; i++) seg(g, 414 + i * 32, 158, 414 + i * 32, 302, K, 4);
    row(
      600,
      [
        [80, 110, '#ffe8c8'],
        [76, 92, '#fff6e6'],
      ],
      { flat: 1, gap: 0 },
    );
    for (const x of [50, 96, 790, 850, 930]) palm(x, 104 + (x % 30));
    dhow(880, 330, 0.8);
  },
  mocha: () => {
    peak(220, 520, 150, '#c98a5a');
    peak(760, 640, 180, '#d99a6a');
    row(
      240,
      [
        [56, 130, '#d98a5a'],
        [50, 156, '#c9744a'],
        [60, 120, '#e0a070'],
        [52, 146, '#d98a5a'],
      ],
      { flat: 1, gap: 2, win: '#fff6e6' },
    );
    box(520, 230, 150, 72, '#fff6ee');
    dome(560, 232, 28, '#fff');
    dome(630, 232, 28, '#fff');
    minaret(700, 176, '#fff6ee');
    row(
      750,
      [
        [56, 112, '#c9744a'],
        [54, 136, '#e0a070'],
      ],
      { flat: 1, gap: 2, win: '#fff6e6' },
    );
    palm(170, 84);
  },
  mumbai: () => {
    row(
      40,
      [
        [90, 96, '#ffd9a0'],
        [80, 120, '#f0b0a0'],
        [86, 90, '#cfe6d0'],
      ],
      { gap: 0 },
    );
    box(400, 150, 210, 152, '#e8b46a');
    path('M470 302V220Q505 166 540 220V302Z', '#4a3040');
    for (const x of [418, 566]) path(`M${x} 302V246Q${x + 13} 224 ${x + 26} 246V302Z`, '#4a3040');
    for (const x of [404, 454, 546, 596]) {
      box(x - 8, 120, 24, 34, '#e8b46a');
      onion(x + 4, 122, 13, '#f2c98a');
    }
    dome(505, 152, 54, '#f2c98a');
    row(
      680,
      [
        [84, 110, '#cfe6d0'],
        [90, 92, '#ffd9a0'],
        [76, 124, '#f0b0a0'],
      ],
      { gap: 0 },
    );
    for (const x of [350, 640, 950]) palm(x, 92);
  },
  kochi: (t) => {
    hill('#5f9b4a', [
      [0, 220],
      [400, 200],
      [800, 226],
      [1020, 206],
    ]);
    row(
      200,
      [
        [86, 66, '#fff6e6', '#b5563f'],
        [80, 80, '#ffd98a', '#b5563f'],
      ],
      { gap: 14 },
    );
    for (const x of [560, 760]) {
      const r = S(t * 0.4 + x) * 0.08;
      g.save();
      g.translate(x, 312);
      g.rotate(r);
      for (const a of [-1, 1]) seg(g, 0, 0, a * 74, -150, '#7a5a3a', 7);
      seg(g, 0, 0, 0, -120, '#7a5a3a', 7);
      path('M-74 -150Q0 -40 74 -150Q0 -96 -74 -150Z', '#cfe6e088', 3);
      g.restore();
    }
    for (const x of [40, 90, 140, 420, 470, 880, 930]) palm(x, 110 + (x % 40));
  },
  colombo: () => {
    hill('#5f9b4a', [
      [0, 210],
      [240, 170],
      [520, 214],
      [800, 176],
      [1020, 214],
    ]);
    dome(300, 302, 92, '#fff');
    box(278, 166, 44, 30, '#fff');
    tri(286, 168, 28, 66, '#ffc93d');
    row(
      450,
      [
        [86, 70, '#fff6ee', '#b5563f'],
        [90, 90, '#ffe0a0', '#b5563f'],
        [80, 70, '#ffb8a0', '#b5563f'],
      ],
      { gap: 8 },
    );
    box(790, 150, 34, 152, '#fff');
    box(784, 136, 46, 18, '#e8364f');
    for (const x of [60, 120, 420, 860, 930]) palm(x, 108 + (x % 30));
  },
  singapore: () => {
    let x = 60;
    for (const f of ['#ffb8a0', '#9ad8d0', '#ffe08a', '#d0b8f0', '#a8e0b0', '#ffc0d0', '#9ac8f0', '#ffd0a0']) {
      house(x, 62, 100, f, '#b5563f');
      for (const i of [0, 1]) path(`M${x + 8 + i * 26} 300V276Q${x + 18 + i * 26} 262 ${x + 28 + i * 26} 276V300Z`, '#5a4060', 3);
      x += 64;
    }
    box(620, 206, 190, 96, '#fff6ee');
    for (let i = 0; i < 7; i++) seg(g, 634 + i * 27, 222, 634 + i * 27, 300, K, 8);
    box(690, 150, 50, 58, '#fff6ee');
    dot(g, 715, 178, 13, '#fff8ea', K, 3);
    tri(684, 150, 62, 34, '#b5563f');
    for (const q of [840, 890, 950]) palm(q, 100);
  },
  banda: (t) => {
    peak(660, 560, 220, '#5f8a5a', null, { top: 0.06 });
    smoke(660, 78, t, '#e8e0f0');
    hill('#4f8a43', [
      [0, 236],
      [200, 210],
      [420, 250],
      [1020, 280],
    ]);
    box(230, 226, 130, 60, '#c9b8a0');
    for (let i = 0; i < 5; i++) box(232 + i * 28, 214, 16, 14, '#c9b8a0');
    row(
      400,
      [
        [70, 50, '#fff6ee', '#8a5a3a'],
        [70, 50, '#ffe0a0', '#8a5a3a'],
      ],
      { gap: 10 },
    );
    for (const x of [40, 90, 150, 580, 900, 950]) palm(x, 98 + (x % 34));
  },
  guangzhou: () => {
    peak(180, 260, 180, '#7aa88a', null, { top: 0.1 });
    peak(330, 220, 220, '#6a9a82', null, { top: 0.09 });
    peak(860, 280, 200, '#7aa88a', null, { top: 0.1 });
    pagoda(560, 6, 110);
    for (const [x, w] of [
      [90, 120],
      [250, 130],
      [700, 130],
      [850, 120],
    ]) {
      box(x, 250, w, 52, '#e8c890');
      path(`M${x - 16} 252Q${x} 244 ${x + 12} 224H${x + w - 12}Q${x + w} 244 ${x + w + 16} 252Z`, '#3f6b5a');
      for (let i = 0; i < 4; i++) dot(g, x + 18 + (i * (w - 36)) / 3, 262, 7, '#e8364f', K, 3);
    }
    g.save();
    g.translate(430, 338);
    for (const [x, h] of [
      [-24, 70],
      [14, 96],
    ]) {
      seg(g, x, 0, x, -h - 10, K, 6);
      path(`M${x - 24} -12L${x - 18} ${-h}L${x + 26} ${-h + 10}L${x + 22} -12Z`, '#c8543a');
      for (let i = 1; i < 4; i++) seg(g, x - 22, -12 - (i * h) / 4, x + 24, -10 - (i * h) / 4, K, 3);
    }
    path('M-66 -18Q-50 12 0 12T62 -22L48 -10H-50Z', '#8a5a2e');
    g.restore();
  },
  nagasaki: () => {
    hill('#6f9a5a', [
      [0, 190],
      [220, 150],
      [520, 210],
      [800, 140],
      [1020, 190],
    ]);
    pagoda(230, 3, 100, '#fff0d6', '#4a5a7a');
    for (const [x, w] of [
      [380, 90],
      [490, 100],
      [610, 90],
    ]) {
      box(x, 250, w, 52, '#fff6e6');
      for (let i = 1; i < 4; i++) seg(g, x + (i * w) / 4, 252, x + (i * w) / 4, 300, '#8a6a4a', 4);
      path(`M${x - 12} 252L${x + 10} 222H${x + w - 10}L${x + w + 12} 252Z`, '#4a5a7a');
    }
    path('M740 340L720 296Q840 268 960 300L940 340Q840 316 740 340Z', '#c9b8a0');
    for (const x of [780, 850, 906]) house(x, 34, 40, '#fff6e6', '#4a5a7a');
    for (const x of [90, 130, 340]) {
      seg(g, x, 302, x + 4, 250, '#6b4a2e', 6);
      for (const [a, b] of [
        [-14, 0],
        [12, -6],
        [0, -18],
      ])
        dot(g, x + 4 + a, 246 + b, 17, '#ffb0cc', K, 3);
    }
  },
  sydney: () => {
    hill('#7aa860', [
      [0, 262],
      [260, 246],
      [600, 262],
      [1020, 250],
    ]);
    box(300, 214, 50, 90, '#d9b88a');
    box(710, 214, 50, 90, '#d9b88a');
    g.strokeStyle = K;
    for (const [w, c] of [
      [13, K],
      [6, '#8a95a8'],
    ]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.beginPath();
      g.moveTo(340, 250);
      g.quadraticCurveTo(530, 60, 720, 250);
      g.moveTo(350, 214);
      g.quadraticCurveTo(530, 104, 710, 214);
      g.stroke();
      for (let i = 1; i < 12; i++) {
        const u = i / 12,
          x = 340 + 380 * u,
          y = 250 * (1 - u) ** 2 + 2 * 60 * u * (1 - u) + 250 * u * u;
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, 252);
        g.lineWidth = w * 0.45;
        g.stroke();
      }
    }
    box(120, 250, 800, 12, '#8a95a8');
    row(
      60,
      [
        [70, 64, '#d9a878', '#8a5a4a'],
        [66, 82, '#e8c49a', '#8a5a4a'],
      ],
      { gap: 4 },
    );
    row(
      830,
      [
        [66, 70, '#d9a878', '#8a5a4a'],
        [70, 56, '#e8c49a', '#8a5a4a'],
      ],
      { gap: 4 },
    );
  },
  auckland: () => {
    peak(700, 620, 120, '#4f8a43', null, { top: 0.12 });
    hill('#6fa84a', [
      [0, 230],
      [180, 190],
      [360, 240],
      [1020, 270],
    ]);
    path('M130 214Q180 196 230 214L222 226H138Z', '#4f8a43', 3);
    row(
      300,
      [
        [80, 60, '#fff6ee', '#c8443a'],
        [76, 74, '#cfe6f0', '#4f6a5a'],
        [80, 58, '#ffe0a0', '#c8443a'],
      ],
      { gable: 26, gap: 12 },
    );
    for (const [x, h] of [
      [90, 60],
      [620, 66],
      [850, 58],
      [930, 72],
    ]) {
      seg(g, x, 302, x, 300 - h, '#8a6a4a', 7);
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * (0.06 + i * 0.147);
        path(`M${x} ${300 - h}Q${x + Math.cos(a) * 24} ${300 - h + S(a) * 34} ${x + Math.cos(a) * 46} ${300 - h + S(a) * 20 + 8}`, null, 6);
        shape(
          g,
          `M${x} ${300 - h}Q${x + Math.cos(a) * 24} ${300 - h + S(a) * 34} ${x + Math.cos(a) * 46} ${300 - h + S(a) * 20 + 8}`,
          null,
          '#5fae4a',
          4,
        );
      }
    }
    dhow(500, 336, 0.7);
  },
  papeete: () => {
    peak(340, 420, 230, '#4f8a5a', null, { top: 0.03 });
    peak(560, 380, 180, '#5f9b62', null, { top: 0.04 });
    peak(180, 320, 140, '#5f9b62');
    hill('#6fb04a', [
      [0, 268],
      [400, 256],
      [1020, 276],
    ]);
    for (const x of [660, 760, 860]) {
      for (const a of [6, 26, 46]) seg(g, x + a, 330, x + a, 296, K, 5);
      box(x, 266, 54, 34, '#d9a066');
      tri(x - 14, 268, 82, 44, '#e8c878');
    }
    row(440, [[74, 52, '#fff6ee', '#c8443a']], {});
    for (const x of [60, 120, 270, 380, 590, 950]) palm(x, 100 + (x % 36), 1.1);
  },
  honolulu: () => {
    path('M470 306Q500 214 560 196L600 176L660 190L800 176Q900 220 960 306Z', '#8a9a5a');
    hill('#6fb04a', [
      [0, 210],
      [160, 170],
      [400, 262],
      [1020, 284],
    ]);
    hill('#fbdca6', [
      [0, 288],
      [500, 284],
      [1020, 290],
    ]);
    row(
      200,
      [
        [80, 60, '#fff6ee', '#7a5a3a'],
        [80, 60, '#ffe0c0', '#7a5a3a'],
      ],
      { gap: 20 },
    );
    for (const x of [50, 110, 160, 440, 520, 680, 740, 900]) palm(x, 104 + (x % 40), 1.1);
    for (const [x, c] of [
      [600, '#ff7a5c'],
      [620, '#ffd24a'],
      [640, '#5fc0d0'],
    ])
      path(`M${x} 304Q${x - 8} 270 ${x + 4} 236Q${x + 16} 270 ${x + 8} 304Z`, c, 3);
  },
  sanfran: (t) => {
    hill('#c9a45a', [
      [0, 200],
      [180, 180],
      [420, 250],
      [1020, 262],
    ]);
    for (const x of [430, 760]) {
      box(x, 96, 16, 220, '#e85a3a');
      box(x + 28, 96, 16, 220, '#e85a3a');
      for (const y of [110, 160, 210]) box(x, y, 44, 10, '#e85a3a');
    }
    box(300, 256, 740, 12, '#e85a3a');
    g.strokeStyle = '#e85a3a';
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(300, 250);
    g.lineTo(452, 100);
    g.quadraticCurveTo(617, 330, 782, 100);
    g.lineTo(1000, 252);
    g.stroke();
    row(
      40,
      [
        [56, 90, '#ffb8c8', '#7a5a8a'],
        [54, 90, '#a8d8f0', '#7a5a8a'],
        [56, 90, '#ffe08a', '#7a5a8a'],
        [54, 90, '#b8e0b0', '#7a5a8a'],
      ],
      { gable: 34, gap: 0 },
    );
    g.globalAlpha = 0.82;
    for (let i = 0; i < 12; i++) oval(g, ((i * 110 + t * 8) % 1200) - 80, 250 + S(i * 2.2) * 20, 90, 20, '#f4f6ff');
    g.globalAlpha = 1;
  },
  callao: () => {
    peak(200, 420, 210, '#a58a8a', '#f4f8ff');
    peak(480, 460, 260, '#94798a', '#f4f8ff');
    peak(800, 480, 220, '#a58a8a', '#f4f8ff');
    hill('#d9b478', [
      [0, 274],
      [500, 262],
      [1020, 276],
    ]);
    box(330, 220, 220, 84, '#e8c08a');
    for (const x of [318, 526]) {
      box(x, 194, 38, 110, '#d9ad72');
      box(x - 4, 186, 46, 12, '#e8c08a');
    }
    row(
      90,
      [
        [70, 60, '#ffd98a'],
        [66, 76, '#9ad8d0'],
        [70, 58, '#ffb0a0'],
      ],
      { flat: 1, gap: 4 },
    );
    row(
      620,
      [
        [70, 66, '#ffb0a0'],
        [76, 80, '#ffd98a'],
        [70, 60, '#b8d8f0'],
      ],
      { flat: 1, gap: 4 },
    );
  },
  valparaiso: () => {
    hill('#b08a5a', [
      [0, 150],
      [220, 90],
      [480, 150],
      [760, 80],
      [1020, 140],
    ]);
    const C = ['#ff8a6a', '#ffd24a', '#6fc0d0', '#b07ad0', '#7fc86a', '#ff9ac0', '#fff0d6', '#4f8ad0'];
    for (let r = 0; r < 4; r++)
      for (let i = 0; i < 15; i++) {
        const x = i * 68 + (r % 2) * 30 - 10,
          y = 160 + r * 40 + S(i * 1.3) * 10;
        box(x, y, 44, 34, C[(i * 3 + r * 5) % 8]);
        tri(x - 4, y + 1, 52, 16, '#8a4a3a');
        win(x + 8, y + 10, 9, 12, '#ffe9a8');
        win(x + 26, y + 10, 9, 12, '#5a4060');
      }
    seg(g, 520, 304, 590, 130, K, 12);
    seg(g, 520, 304, 590, 130, '#c9c0d0', 6);
    g.save();
    g.translate(558, 212);
    box(-16, -14, 32, 26, '#e8364f');
    win(-9, -8, 7, 10, '#ffe9a8');
    win(3, -8, 7, 10, '#ffe9a8');
    g.restore();
    row(
      20,
      Array.from({ length: 13 }, (_, i) => [72, 48 + (i % 3) * 10, C[(i * 5) % 8], '#8a4a3a']),
      { gap: 2 },
    );
  },
  buenosaires: () => {
    row(
      30,
      [
        [80, 120, '#fff0d6', '#6a7a8a'],
        [70, 140, '#e8dcc8', '#6a7a8a'],
        [86, 110, '#fff0d6', '#6a7a8a'],
      ],
      { gap: 0 },
    );
    path('M470 304L494 76L500 60L506 76L530 304Z', '#fff');
    row(
      590,
      [
        [60, 80, '#4a9ad8'],
        [58, 92, '#ffd24a'],
        [62, 76, '#e8543a'],
        [58, 88, '#5fae6a'],
        [60, 78, '#b07ad0'],
      ],
      { flat: 1, gap: 0 },
    );
    for (const x of [300, 340, 420, 920, 960]) {
      seg(g, x, 302, x, 254, '#6b4a2e', 7);
      dot(g, x, 236, 25, '#b48af0', K, 4);
    }
  },
  rio: () => {
    path('M610 306C600 180 660 88 720 84C790 90 820 200 826 306Z', '#7a8a7a');
    path('M480 306C500 240 540 214 600 220L640 306Z', '#6a9a5a');
    path('M40 306C120 160 200 60 236 54C280 64 360 200 420 306Z', '#5f8f5a');
    path('M232 56V30M218 38H246', null, 6);
    hill('#5fae4a', [
      [0, 270],
      [500, 258],
      [1020, 280],
    ]);
    row(
      260,
      [
        [70, 62, '#fff6ee'],
        [70, 80, '#ffe08a'],
        [76, 60, '#ffb8a0'],
        [66, 74, '#a8e0d0'],
      ],
      { gap: 4 },
    );
    for (const x of [50, 110, 200, 600, 860, 930]) palm(x, 96 + (x % 30));
  },
  kingston: () => {
    peak(260, 560, 170, '#5a86a8');
    peak(640, 640, 200, '#4f7a9a');
    hill('#5fae4a', [
      [0, 256],
      [400, 236],
      [1020, 262],
    ]);
    row(
      180,
      [
        [76, 54, '#ffd24a', '#8a4a3a'],
        [70, 66, '#ff8a9a', '#8a4a3a'],
        [78, 54, '#7fe0c0', '#8a4a3a'],
        [70, 62, '#ffb86a', '#8a4a3a'],
        [76, 54, '#a8c8ff', '#8a4a3a'],
      ],
      { gap: 12 },
    );
    box(680, 226, 120, 76, '#c9785a');
    for (let i = 0; i < 4; i++) box(682 + i * 32, 214, 18, 14, '#c9785a');
    for (const x of [60, 120, 640, 850, 910, 960]) palm(x, 98 + (x % 30));
  },
  boston: () => {
    row(
      40,
      [
        [78, 112, '#b5563f', '#5a4a5a'],
        [70, 130, '#c96a4a', '#5a4a5a'],
        [80, 104, '#a54a3a', '#5a4a5a'],
      ],
      { gap: 0 },
    );
    box(400, 180, 120, 122, '#b5563f');
    tri(392, 180, 136, 44, '#5a4a5a');
    box(436, 90, 48, 52, '#fff');
    box(444, 56, 32, 38, '#fff');
    dome(460, 58, 18, '#ffc93d');
    row(
      560,
      [
        [76, 118, '#c96a4a', '#5a4a5a'],
        [74, 100, '#b5563f', '#5a4a5a'],
      ],
      { gap: 0 },
    );
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3 - i; j++)
        path(
          `M${760 + j * 44 + i * 22} ${304 - i * 34}V${274 - i * 34}L${772 + j * 44 + i * 22} ${264 - i * 34}H${800 + j * 44 + i * 22}V${294 - i * 34}L${790 + j * 44 + i * 22} ${304 - i * 34}Z`,
          '#c4f0fa',
          3,
        );
    for (const x of [360, 930, 970]) fir(x, 84);
  },
  halifax: () => {
    hill('#5f8f6a', [
      [0, 220],
      [260, 180],
      [640, 220],
      [1020, 200],
    ]);
    box(420, 176, 130, 44, '#c9b8a0');
    box(476, 130, 24, 48, '#fff');
    dome(488, 130, 14, '#4f8a72');
    row(
      170,
      [
        [64, 70, '#c8443a', '#5a4a5a'],
        [60, 84, '#4a8ad0', '#5a4a5a'],
        [64, 70, '#ffd24a', '#5a4a5a'],
        [60, 78, '#5fae7a', '#5a4a5a'],
        [64, 72, '#fff6ee', '#5a4a5a'],
        [60, 82, '#c8443a', '#5a4a5a'],
      ],
      { gable: 28, gap: 6 },
    );
    path('M770 304L782 190H822L834 304Z', '#fff');
    for (const y of [220, 260])
      path(`M${779 - (y - 190) * 0.1} ${y}H${825 + (y - 190) * 0.1}V${y + 18}H${777 - (y - 190) * 0.1}Z`, '#e8364f', 3);
    box(784, 160, 36, 32, '#ffe08a');
    dome(802, 160, 22, '#e8364f');
    path('M720 306Q800 284 900 306Z', '#a8a0b0');
    for (const x of [40, 84, 128, 640, 690, 930, 970]) fir(x, 80);
  },
  tristan: (t) => {
    path('M120 306Q180 210 330 178L470 56L560 60L690 176Q840 214 900 306Z', '#5a6a5a');
    path('M420 100L470 56L560 60L604 100L560 116L520 92L480 118Z', '#f4f8ff', 3);
    g.globalAlpha = 0.85;
    for (let i = 0; i < 7; i++) oval(g, 330 + i * 60 + S(t * 0.2 + i) * 10, 170 + S(i * 2) * 10, 60, 17, '#fff');
    g.globalAlpha = 1;
    hill('#6fa85a', [
      [0, 306],
      [240, 262],
      [620, 256],
      [820, 290],
      [1020, 310],
    ]);
    row(
      330,
      [
        [56, 34, '#fff', '#c8443a'],
        [56, 34, '#ffe0a0', '#4a8ad0'],
        [56, 34, '#fff', '#5f9b5a'],
        [56, 34, '#cfe6f0', '#c8443a'],
      ],
      { gap: 22 },
    );
    flag(660, 288, '#4a8ad0', t);
    for (const x of [250, 280, 720]) {
      oval(g, x, 296, 15, 10, '#fff', K, 3);
      dot(g, x + 13, 290, 6, '#3a3040');
    }
  },
};
const cold = ['bergen', 'gdansk', 'halifax', 'boston', 'london', 'tristan'],
  hot = ['dakar', 'mocha', 'alexandria', 'callao', 'capetown', 'sydney'];
// W, H in CSS pixels. The picture always fills the width; what is too much is cut off at the sides.
export function harbor(ctx, W, H, port, t, o = {}) {
  g = ctx;
  const sky = g.createLinearGradient(0, 0, 0, H * 0.75),
    c = cold.includes(port) ? ['#9fb8d8', '#e8eef4'] : hot.includes(port) ? ['#7fc4e8', '#ffe9c4'] : ['#6fd0e4', '#ffe0c8'];
  sky.addColorStop(0, c[0]);
  sky.addColorStop(1, c[1]);
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const k = Math.max(W / 1000, H / 420),
    x0 = (W - 1000 * k) * (o.focus ?? 0.5);
  g.save();
  g.translate(x0, H - 420 * k);
  g.scale(k, k);
  g.lineJoin = g.lineCap = 'round';
  dot(g, 860, 70, 30, cold.includes(port) ? '#fff6d8' : '#fff0a8');
  for (const [x, y, s] of [
    [160, 60, 1],
    [430, 38, 0.8],
    [700, 74, 0.9],
  ]) {
    const q = ((x + t * 5) % 1100) - 50;
    g.globalAlpha = 0.9;
    oval(g, q, y, 46 * s, 14 * s, '#fff');
    oval(g, q - 16 * s, y - 10 * s, 22 * s, 14 * s, '#fff');
    oval(g, q + 14 * s, y - 13 * s, 26 * s, 17 * s, '#fff');
    g.globalAlpha = 1;
  }
  PAINT[port]?.(t);
  // the quay and the water
  g.fillStyle = '#a58a78';
  g.strokeStyle = K;
  g.lineWidth = 4;
  if (port !== 'tristan') {
    g.fillRect(-20, 300, 1040, 16);
    g.strokeRect(-20, 300, 1040, 16);
  }
  const sea = g.createLinearGradient(0, 312, 0, 420);
  sea.addColorStop(0, '#3fb0c0');
  sea.addColorStop(1, '#1f7f98');
  g.fillStyle = sea;
  g.fillRect(-20, 314, 1040, 110);
  for (let i = 0; i < 26; i++) {
    const x = ((i * 137 + t * (6 + (i % 4) * 3)) % 1060) - 30,
      y = 328 + ((i * 53) % 86);
    seg(g, x, y, x + 22 + (i % 3) * 10, y, '#ffffff66', 3);
  }
  g.restore();
  return { k, x0, y0: H - 420 * k, deep: '#1f7f98' };
}
export const painted = (p) => !!PAINT[p];

/* ---------- her ship ---------- */
// Drawn with the waterline at 0,0, looking to the right. ship: 0 to 3. o: { flag, kind, sails (0 to 1, how much is set), rot, guns, t }
export function ship(ctx, x, y, k, n, o = {}) {
  g = ctx;
  const t = o.t || 0,
    L = [62, 84, 108, 132][n],
    masts = [[4], [-22, 26], [-42, 4, 48], [-58, -4, 48]][n],
    H = [92, 104, 122, 140][n],
    set = o.sails ?? 1,
    hull = o.foe ? '#5a3a5a' : ['#a5623a', '#b0703a', '#3f5f8a', '#7a2f4a'][n],
    sail = o.foe ? '#c8b0c8' : '#fff6e8';
  g.save();
  g.translate(x, y);
  g.scale(k * (o.flip ? -1 : 1), k);
  g.rotate((o.rot || 0) + 0);
  g.lineJoin = g.lineCap = 'round';
  seg(g, L * 0.8, -20, L * 1.24, -44, K, 7); // the bowsprit
  masts.forEach((m, i) => {
    const h = H * (n > 1 && i !== 1 ? 0.86 : 1);
    seg(g, m, -14, m, -h - 14, K, 7);
    if (n === 0) {
      path(`M${m + 5} ${-h}Q${m + 50 * set + 8} ${-h * 0.5} ${m + 56 * set + 6} -24H${m + 5}Z`, sail);
      path(`M${m - 5} ${-h + 8}Q${m - 26 * set} ${-h * 0.5} ${m - 46 * set - 5} -26H${m - 5}Z`, sail);
    } else {
      const rows = n > 1 ? 3 : 2;
      for (let r = 0; r < rows; r++) {
        const y1 = -h + (r * (h - 26)) / rows,
          y2 = y1 + ((h - 26) / rows) * (0.18 + 0.74 * set),
          w1 = 15 + r * 5,
          w2 = 20 + r * 6,
          b = 9 * set * (1 + 0.15 * S(t * 2 + r + i));
        path(
          `M${m - w1} ${y1}H${m + w1}Q${m + w1 + b + 5} ${(y1 + y2) / 2} ${m + w2} ${y2}Q${m} ${y2 - 7} ${m - w2} ${y2}Q${m - w1 + b} ${(y1 + y2) / 2} ${m - w1} ${y1}Z`,
          sail,
          3.5,
        );
      }
    }
    if (o.foe && i === masts.length - 1 && n > 0) {
      const q = -h * 0.55;
      dot(g, m + 4, q, 9, K);
      dot(g, m + 1, q - 1, 2.2, sail);
      dot(g, m + 7, q - 1, 2.2, sail);
    }
    path(
      `M${m} ${-h - 14}Q${m - 10} ${-h - 20 + S(t * 5 + i) * 3} ${m - 24} ${-h - 12}V${-h - 2}Q${m - 10} ${-h - 10 + S(t * 5 + i) * 3} ${m} ${-h - 4}Z`,
      o.foe ? '#2a1838' : o.flag || '#ff6f59',
      3,
    );
  });
  path(
    `M${-L * 0.94} -40L${-L * 0.84} -12Q${-L * 0.7} 18 0 18Q${L * 0.7} 18 ${L * 0.98} -30L${L * 0.6} -20H${-L * 0.5}L${-L * 0.56} -38Z`,
    hull,
  );
  shape(g, `M${-L * 0.84} -8Q0 8 ${L * 0.82} -14`, null, o.foe ? '#ff9330' : '#ffcf8a', 4);
  const c = Math.min(8, o.guns || 0);
  for (let i = 0; i < c; i++) {
    const q = -L * 0.5 + (i * L) / Math.max(1, c - 1 || 1);
    rr(g, (c === 1 ? 0 : q) - 5, -8, 10, 9, 2, o.open ? '#ff7a3a' : '#2a1838');
  }
  g.restore();
}
