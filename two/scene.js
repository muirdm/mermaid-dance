// The pictures between the floors. Everything stands on a stage that is 1440 wide and 810 high; the talking happens below 590.
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star, cog, dice, eyes, smile } from './look.js';
import { PROP } from './props.js';
const S = Math.sin,
  C = Math.cos,
  W = 1440,
  H = 810,
  G = 600;
const sky = (g, a, b, c) => {
  const q = g.createLinearGradient(0, 0, 0, H);
  q.addColorStop(0, a);
  q.addColorStop(c ? 0.45 : 1, b);
  if (c) q.addColorStop(0.75, c);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
};
const ground = (g, c, c2, y = G) => {
  g.fillStyle = c;
  g.fillRect(0, y, W, H - y);
  g.fillStyle = c2;
  g.fillRect(0, y, W, 12);
  seg(g, 0, y, W, y, INK, 5);
};
const sea = (g, t, y, a, b) => {
  for (let k = 0; k < 4; k++) {
    g.fillStyle = k % 2 ? a : b;
    g.beginPath();
    g.moveTo(0, H);
    for (let x = 0; x <= W; x += 20) g.lineTo(x, y + k * 42 + S(x / 90 + t * (1 + k * 0.2) + k * 2) * (12 + k * 3));
    g.lineTo(W, H);
    g.fill();
  }
};
const rainy = (g, t) => {
  g.strokeStyle = 'rgba(200,225,255,.4)';
  g.lineWidth = 3;
  for (let i = 0; i < 90; i++) {
    const x = ((i * 97 + t * 260) % (W + 100)) - 50,
      y = (i * 61 + t * 900) % H;
    seg(g, x, y, x - 9, y + 34, 'rgba(200,225,255,.4)', 3);
  }
};
const stars = (g, n = 90, t = 0) => {
  const r = dice(5);
  for (let i = 0; i < n; i++) {
    const x = r() * W,
      y = r() * 520,
      s = r();
    dot(g, x, y, 1.2 + s * 2.6, `rgba(255,250,225,${0.35 + s * 0.5 + S(t * 2 + i) * 0.12})`);
  }
};
const cloud = (g, x, y, k, c = '#fff') => {
  for (const [a, b, q] of [
    [-52, 8, 30],
    [0, 0, 44],
    [50, 10, 31],
  ])
    dot(g, x + a * k, y + b * k, q * k, c);
};
const board = (g, c1, c2) => {
  g.fillStyle = c1;
  g.fillRect(0, 0, W, H);
  for (let x = 0; x < W; x += 90) {
    g.fillStyle = c2;
    g.fillRect(x, 0, 4, H);
  }
};

/* ---------- everybody ---------- */
// A person. o: skin, hair, style, coat, tall, glasses, beard, hat, old.
function person(g, t, mood, o) {
  const k = o.tall || 1;
  g.save();
  g.scale(k, k);
  const b = S(t * 2 + (o.n || 0)) * 2;
  for (const d of [-1, 1])
    (rr(g, d * 17 - 11, -44, 22, 42, 6, o.legs || '#4a5578', INK, 4), oval(g, d * 19 + 4, -4, 17, 8, '#5a3a24', INK, 4));
  shape(g, `M-46-40C-52-96-38-142 0-142C38-142 52-96 46-40Z`, o.coat, INK, 5);
  if (o.stripe) for (const y of [-112, -88, -64]) seg(g, -40, y, 40, y, o.stripe, 7);
  for (const d of [-1, 1])
    at(
      g,
      d * 40,
      -124,
      () => {
        shape(g, 'M-9 0C-14 34-10 54-4 64H10C14 44 14 20 9-2Z', o.coat, INK, 4.5);
        dot(g, 3, 68, 11, o.skin, INK, 4);
        if (o.hold && d === (o.side || 1)) at(g, 4, 74, () => o.hold(g, t));
      },
      d * (o.lift && d === (o.side || 1) ? -1.25 : -0.16),
    );
  g.translate(0, b);
  if (o.style === 'long') shape(g, 'M-50-190C-62-110-56-92-40-86H40C56-92 62-110 50-190Z', o.hair, INK, 5);
  dot(g, 0, -186, 47, o.skin, INK, 5);
  for (const d of [-1, 1]) oval(g, d * 29, -170, 9, 6, '#ff9f8f88');
  if (o.style === 'bun') {
    dot(g, 0, -244, 21, o.hair, INK, 4.5);
    shape(g, 'M-49-184C-54-226-28-238 0-238C28-238 54-226 49-184C36-210 14-214 0-214C-14-214-36-210-49-184Z', o.hair, INK, 4.5);
  } else if (o.style === 'bald') {
    for (const d of [-1, 1]) shape(g, new Path2D(`M${d * 47}-200C${d * 62}-196 ${d * 62}-166 ${d * 46}-164Z`), o.hair, INK, 4);
  } else if (o.style === 'long' || o.style === 'short')
    shape(g, 'M-50-182C-56-232-24-240 0-240C28-240 56-232 50-182C44-206 30-214 12-216C-4-196-34-196-50-182Z', o.hair, INK, 4.5);
  else if (o.style === 'puff') {
    for (const [x, y, r] of [
      [-34, -218, 25],
      [0, -232, 28],
      [34, -218, 25],
      [-48, -192, 19],
      [48, -192, 19],
    ])
      dot(g, x, y, r, o.hair, INK, 4);
    dot(g, 0, -190, 42, o.skin);
  }
  if (o.hat) {
    shape(g, 'M-50-214C-50-256 50-256 50-214Z', o.hat, INK, 5);
    rr(g, -58, -220, 116, 14, 7, o.hat, INK, 4.5);
  }
  eyes(g, 0, -188, 10, 18, mood === 'ok' ? 'ok' : mood, 0.3, 0.2, t + (o.n || 0));
  if (o.glasses) for (const d of [-1, 1]) dot(g, d * 18, -188, 15, null, '#5a4a6a', 3.5);
  if (o.beard) {
    shape(g, 'M-40-172C-44-124-18-112 0-112C18-112 44-124 40-172C24-160-24-160-40-172Z', o.hair, INK, 4.5);
  }
  mood === 'happy'
    ? smile(g, 0, -160, 13)
    : mood === 'wow'
      ? oval(g, 0, -156, 7, 9, '#7a2f3f', INK, 3.5)
      : mood === 'ok'
        ? smile(g, 0, -160, 9)
        : smile(g, 0, -154, 10, -0.7);
  g.restore();
}
const halfLamp = (d, lit) => (g, t) => {
  if (lit) glow(g, 0, 10, 130, '#fff0a8', 0.9 + S(t * 6) * 0.06);
  g.save();
  g.scale(d, 1);
  shape(g, 'M0-30C34-30 34 40 0 40Z', lit ? '#fff6c4' : '#cfe4ee', INK, 5);
  shape(g, 'M10-16C18-10 18 20 10 26', null, '#fff', 5);
  g.restore();
};
const ACT = {
  wick(g, t, mood) {
    const f = 1 + S(t * 11) * 0.05,
      y = -118 + S(t * 2.2) * 6;
    glow(g, 0, y, 190, '#ffd873', 0.55);
    shape(
      g,
      new Path2D(
        `M0 ${y - 78 * f}C32 ${y - 40} 46 ${y - 8} 42 ${y + 18}C38 ${y + 46} 20 ${y + 56} 0 ${y + 56}C-20 ${y + 56} -38 ${y + 46} -42 ${y + 18}C-46 ${y - 8} -20 ${y - 22} -18 ${y - 48}C-10 ${y - 42} -4 ${y - 56} 0 ${y - 78 * f}Z`,
      ),
      '#ff9330',
      INK,
      5,
    );
    shape(
      g,
      new Path2D(
        `M4 ${y - 26}C22 ${y - 8} 28 ${y + 10} 26 ${y + 26}C22 ${y + 46} -22 ${y + 46} -26 ${y + 26}C-28 ${y + 8} -8 ${y - 2} 4 ${y - 26}Z`,
      ),
      '#ffe45e',
    );
    eyes(g, 0, y + 10, 10, 14, mood, 0.2, 0.1, t);
    mood === 'happy' || mood === 'ok'
      ? smile(g, 0, y + 28, 9)
      : mood === 'wow'
        ? oval(g, 0, y + 32, 5, 7, '#7a2f3f', INK, 3)
        : smile(g, 0, y + 33, 8, -0.7);
    oval(g, 0, y + 68, 30, 9, '#d9b45a', INK, 4);
  },
  ottilie: (g, t, m) => person(g, t, m, { skin: '#f3c9a8', hair: '#e6e6f0', style: 'bun', coat: '#3f7fa8', glasses: 1, n: 1 }),
  bram: (g, t, m) =>
    person(g, t, m, { skin: '#c98f62', hair: '#d8d8e0', style: 'bald', coat: '#ffc23d', beard: 1, hat: '#ffc23d', tall: 1.08, n: 2 }),
  rosie: (g, t, m) =>
    person(g, t, m, { skin: '#e8b088', hair: '#8f3f2a', style: 'long', coat: '#5cb8a8', legs: '#3f4a78', tall: 0.98, n: 3 }),
  theo: (g, t, m) =>
    person(g, t, m, { skin: '#8f5a3a', hair: '#2f2030', style: 'puff', coat: '#f0b03d', stripe: '#d9604a', tall: 0.68, n: 4 }),
  marisol: (g, t, m) =>
    person(g, t, m, {
      skin: '#c98f62',
      hair: '#f0f0f8',
      style: 'bun',
      coat: '#d6457a',
      stripe: '#ffb3cf',
      legs: '#ffb3cf',
      tall: 0.92,
      n: 5,
      lift: 1,
      side: -1,
      hold: (q, tt) => {
        rr(q, -8, -6, 16, 34, 5, '#5a6474', INK, 4);
        if (Math.floor(tt * 1.6) % 3) glow(q, 0, 40, 90, '#fff6c4');
      },
    }),
  hugo: (g, t, m) =>
    person(g, t, m, {
      skin: '#c98f62',
      hair: '#c9c9d6',
      style: 'bald',
      coat: '#4a6fae',
      stripe: '#8fb4e8',
      legs: '#8fb4e8',
      glasses: 1,
      tall: 1.02,
      n: 6,
    }),
  button(g, t, mood) {
    const b = S(t * 2) * 2;
    for (const d of [-1, 1]) oval(g, d * 34, -14, 24, 16, '#c98f5a', INK, 5);
    oval(g, 0, -62, 54, 52, '#d9a066', INK, 5);
    oval(g, 0, -56, 31, 33, '#f7dcb0');
    for (const d of [-1, 1]) oval(g, d * 52, -78, 17, 32, '#d9a066', INK, 5, d * 0.4);
    g.save();
    g.translate(0, b);
    for (const d of [-1, 1]) (dot(g, d * 42, -172, 19, '#d9a066', INK, 5), dot(g, d * 42, -172, 9, '#f7dcb0'));
    dot(g, 0, -138, 52, '#d9a066', INK, 5);
    oval(g, 0, -120, 24, 18, '#f7dcb0');
    if (mood === 'happy') {
      g.strokeStyle = INK;
      g.lineWidth = 5;
      g.beginPath();
      g.arc(-20, -140, 9, 1.15 * PI, 1.85 * PI);
      g.stroke();
    } else {
      dot(g, -20, -146, 11, '#fff', INK, 3);
      dot(g, -18, -145, 6, INK);
      if (mood === 'sad') seg(g, -34, -156, -12, -166, INK, 4.5);
    }
    dot(g, 20, -146, 11, '#4c8fe8', INK, 3.5);
    for (const [x, y] of [
      [-3, -3],
      [3, -3],
      [-3, 3],
      [3, 3],
    ])
      dot(g, 20 + x, -146 + y, 1.8, INK);
    oval(g, 0, -130, 8, 6, INK);
    mood === 'wow' ? oval(g, 0, -112, 6, 8, '#7a2f3f', INK, 3) : smile(g, 0, mood === 'sad' ? -110 : -118, 9, mood === 'sad' ? -0.7 : 1);
    g.restore();
    for (const k of [-10, 0, 10]) seg(g, 28 + k * 0.4, -58 + k, 38 + k * 0.4, -62 + k, '#a86e34', 3.5);
  },
  dot(g, t, mood) {
    const b = S(t * 3) * 3;
    for (const d of [-1, 1]) {
      dot(g, d * 26, -16, 17, '#4a5578', INK, 5);
      dot(g, d * 26, -16, 6, '#c9d2e0');
    }
    rr(g, -44, -98, 88, 76, 20, '#e8eef5', INK, 5);
    dot(g, 0, -58, 14, '#ffd21f', INK, 4);
    for (const d of [-1, 1]) {
      seg(g, d * 44, -74, d * 66, -50 + b * 2 * d, INK, 11);
      seg(g, d * 44, -74, d * 66, -50 + b * 2 * d, '#9fb0c4', 5);
      dot(g, d * 68, -46 + b * 2 * d, 9, '#ffd21f', INK, 4);
    }
    seg(g, 0, -98, 0, -112, INK, 12);
    g.save();
    g.translate(0, b);
    rr(g, -56, -190, 112, 80, 28, '#8fd0e8', INK, 5);
    rr(g, -44, -178, 88, 54, 18, '#1b2a55', INK, 4);
    eyes(g, 0, -154, 12, 19, mood, 0.2, -0.1, t);
    mood === 'happy' || mood === 'ok' ? 0 : mood === 'wow' ? oval(g, 0, -132, 6, 4, '#ff9fd0') : 0;
    seg(g, 0, -190, 0, -214, INK, 5);
    dot(g, 0, -220, 9, Math.floor(t * 2) % 2 ? '#f0544e' : '#ffd21f', INK, 4);
    g.restore();
  },
  pim(g, t, mood) {
    const b = S(t * 2.4) * 2;
    for (const d of [-1, 1]) oval(g, d * 24, -8, 21, 10, '#8f6a48', INK, 5);
    shape(g, 'M-50-14C-62-86-36-124 0-124C36-124 62-86 50-14C30-2-30-2-50-14Z', '#b08a60', INK, 5);
    oval(g, 0, -52, 31, 42, '#e8d3ae');
    shape(g, 'M-40-96L34-30', null, '#c23a50', 13);
    dot(g, 4, -58, 11, '#ffd21f', INK, 4);
    for (const d of [-1, 1]) oval(g, d * 44, -66, 12, 25, '#b08a60', INK, 5, d * -0.5);
    g.save();
    g.translate(0, b);
    for (const d of [-1, 1]) dot(g, d * 34, -182, 13, '#8f6a48', INK, 4.5);
    oval(g, 0, -150, 47, 41, '#b08a60', INK, 5);
    oval(g, 0, -134, 27, 19, '#e8d3ae');
    eyes(g, 0, -160, 10, 18, mood, 0.2, 0, t);
    oval(g, 0, -146, 8, 6, INK);
    rr(g, -8, -128, 16, 14, 3, '#fff', INK, 3);
    seg(g, 0, -128, 0, -115, INK, 2.5);
    if (mood === 'sad') smile(g, 0, -108, 8, -0.6);
    rr(g, -26, -222, 52, 36, 4, '#2a1838');
    rr(g, -40, -192, 80, 9, 4, '#2a1838');
    rr(g, -26, -200, 52, 7, 0, '#c23a50');
    g.restore();
  },
};

/* ---------- where they are ---------- */
const lighthouse = (g, x, y, lit, t) => {
  shape(g, new Path2D(`M${x - 150} ${y + 60}C${x - 90} ${y - 20} ${x + 90} ${y - 20} ${x + 160} ${y + 60}Z`), '#4a4a68', INK, 5);
  shape(g, new Path2D(`M${x - 56} ${y + 6}L${x - 36} ${y - 280}H${x + 36}L${x + 56} ${y + 6}Z`), '#f2ead8', INK, 5);
  for (const k of [0, 1, 2]) {
    const a = y - 40 - k * 90,
      u = 53 - k * 6.3;
    poly(g, [x - u, a, x + u, a - 26, x + u - 2.4, a - 62, x - u + 2.4, a - 36], '#d9604a', INK, 4);
  }
  rr(g, x - 50, y - 296, 100, 18, 5, '#5a5a78', INK, 5);
  if (lit) {
    for (const d of [-1, 1]) {
      g.save();
      g.globalAlpha = 0.4 + S(t * 3) * 0.05;
      poly(g, [x, y - 326, x + d * 1600, y - 700 + S(t * 0.6) * 90, x + d * 1600, y - 100 + S(t * 0.6) * 90], '#fff0a8');
      g.restore();
    }
    glow(g, x, y - 326, 170, '#fff6c4');
  }
  rr(g, x - 32, y - 352, 64, 56, 6, lit ? '#fff6c4' : '#39405e', INK, 5);
  shape(g, new Path2D(`M${x - 46} ${y - 350}L${x} ${y - 398}L${x + 46} ${y - 350}Z`), '#d9604a', INK, 5);
};
const tableRoom = (g, t) => {
  g.fillStyle = '#5b6a9a';
  g.fillRect(0, 0, W, H);
  const r = dice(3);
  for (let y = 0; y < G; y += 60)
    for (let x = (y / 60) % 2 ? -60 : 0; x < W; x += 120) if (r() < 0.55) rr(g, x + 4, y + 4, 112, 52, 11, '#53618f');
  ground(g, '#8f6a48', '#b98a5c');
  glow(g, 720, 200, 420, '#ffe9a8', 0.3);
  void t;
};
const bookPic = (n) => (g, t) => {
  PIC.dome(g, t);
  g.fillStyle = 'rgba(20,12,50,.55)';
  g.fillRect(0, 0, W, H);
  at(
    g,
    480,
    318,
    () => {
      shape(g, 'M-350-226H350V226H-350Z', '#8f3f5a', INK, 7);
      shape(
        g,
        'M0-206C-90-232-240-226-330-206V200C-240 180-90 176 0 204C90 176 240 180 330 200V-206C240-226 90-232 0-206Z',
        '#fff8e4',
        INK,
        5,
      );
      seg(g, 0, -206, 0, 204, '#d9c9a0', 6);
      for (let i = 0; i < 6; i++) seg(g, -290, -140 + i * 46, -60 - (i % 3) * 34, -144 + i * 46, '#b8a8c8', 5);
      if (n === 0) {
        at(
          g,
          165,
          -20,
          () => {
            star(g, 0, 0, 40, '#ffd21f', INK);
            for (const k of [-1, 0, 1]) seg(g, 44, k * 14, 128, k * 26 - 22, '#8fd0e8', 8);
          },
          -0.5,
        );
        shape(g, 'M70 150C110 60 130 120 160 104', null, '#5cb85a', 6);
      }
      if (n === 2) {
        star(g, 230, -110, 26, '#ffd21f', INK);
        dot(g, 110, 100, 22, '#e8b088', INK, 4);
        rr(g, 92, 120, 36, 46, 9, '#d6457a', INK, 4);
        g.setLineDash([8, 12]);
        seg(g, 128, 78, 210, -84, '#8f7fd0', 5);
        g.setLineDash([]);
      }
      if (n === 3) {
        rr(g, 80, -30, 170, 130, 34, '#ff9fd0', INK, 6);
        star(g, 165, 35, 34, '#ffd21f', INK);
        for (const [x, y] of [
          [80, -30],
          [250, -30],
          [80, 100],
          [250, 100],
        ])
          dot(g, x, y, 11, '#ffd21f', INK, 4);
      }
      if (n === 4) {
        seg(g, 60, -120, 60 + ((t * 60) % 190), -120, '#4a3b8c', 6);
        at(g, 60 + ((t * 60) % 190), -126, () => {
          poly(g, [0, 0, 16, -44, 30, -40, 10, 2], '#ffd21f', INK, 4);
        });
      }
    },
    -0.03,
  );
};
const PIC = {
  rock(g, t) {
    sky(g, '#1b2250', '#3a4a82', '#6a6aa0');
    stars(g, 70, t);
    lighthouse(g, 440, 560, 0, t);
    sea(g, t, 590, '#24507a', '#2f6592');
  },
  rock2(g, t) {
    sky(g, '#1b2250', '#4a5a9a', '#a87aa8');
    stars(g, 80, t);
    sea(g, t, 590, '#24507a', '#2f6592');
    lighthouse(g, 440, 560, 1, t);
    at(
      g,
      1150,
      560 + S(t) * 8,
      () => {
        shape(g, 'M-90-10H100L70 44H-66Z', '#c9583a', INK, 5);
        seg(g, 0, -10, 0, -130, INK, 8);
        poly(g, [8, -126, 84, -40, 8, -30], '#fff6e0', INK, 5);
      },
      S(t) * 0.05,
    );
    sea(g, t + 3, 640, '#24507a', '#2f6592');
  },
  title(g, t) {
    sky(g, '#1b2250', '#4a5a9a', '#a87aa8');
    stars(g, 90, t);
    sea(g, t, 590, '#24507a', '#2f6592');
    lighthouse(g, 1130, 560, 1, t);
    sea(g, t + 3, 662, '#24507a', '#2f6592');
  },
  half(g, t) {
    tableRoom(g, t);
    for (const [d, x] of [
      [-1, 430],
      [1, 610],
    ])
      at(
        g,
        x,
        330 + S(t * 1.5 + d) * 8,
        () => {
          g.scale(3, 3);
          halfLamp(d, 0)(g, t);
        },
        d * 0.13,
      );
    g.setLineDash([16, 16]);
    shape(g, 'M520 170L490 240L550 300L500 370L540 450', null, '#fff', 6);
    g.setLineDash([]);
  },
  cups(g, t) {
    tableRoom(g, t);
    rr(g, 220, 420, 720, 34, 10, '#b98a5c', INK, 6);
    for (const x of [280, 850]) rr(g, x, 452, 36, 160, 4, '#8f6a48', INK, 5);
    for (const [x, c, l] of [
      [470, '#5fa8d6', 'O'],
      [670, '#ffc23d', 'B'],
    ]) {
      rr(g, x - 52, 318, 104, 102, 18, c, INK, 6);
      shape(g, new Path2D(`M${x + 52} 338C${x + 100} 334 ${x + 100} 400 ${x + 52} 396`), null, INK, 14);
      shape(g, new Path2D(`M${x + 52} 338C${x + 100} 334 ${x + 100} 400 ${x + 52} 396`), null, c, 6);
      g.font = '700 60px Fredoka, system-ui, sans-serif';
      g.textAlign = 'center';
      g.fillStyle = '#fff';
      g.fillText(l, x, 390);
    }
    for (const x of [300, 860]) shape(g, new Path2D(`M${x} 420C${x} 390 ${x + 20} 380 ${x + 40} 390`), null, '#ffffff55', 3);
  },
  note(g, t) {
    tableRoom(g, t);
    rr(g, 330, 40, 420, 562, 12, '#8f5a34', INK, 7);
    dot(g, 700, 340, 15, '#ffd873', INK, 5);
    at(
      g,
      540,
      250,
      () => {
        rr(g, -160, -92, 320, 184, 5, '#fff8e4', INK, 5);
        g.font = '600 40px Fredoka, system-ui, sans-serif';
        g.fillStyle = '#4a3b6a';
        g.textAlign = 'center';
        g.fillText('B. Do not', 0, -30);
        g.fillText('wait up for me.', 0, 22);
        g.fillText('O.', 74, 74);
        dot(g, 0, -88, 11, '#f0544e', INK, 4);
      },
      -0.06,
    );
  },
  storm(g, t) {
    tableRoom(g, t);
    g.save();
    g.beginPath();
    g.roundRect(150, 60, 860, 470, [220, 220, 10, 10]);
    g.clip();
    sky(g, '#141a3a', '#2f3a62', '#48557e');
    if (Math.floor(t * 0.7) % 3 === 0 && t % 1.4 < 0.12) {
      g.fillStyle = 'rgba(255,255,255,.6)';
      g.fillRect(0, 0, W, H);
    }
    at(
      g,
      850,
      300,
      () => {
        shape(g, 'M-90 0H90L66 44H-70Z', '#6a5a78', INK, 5);
        seg(g, 0, 0, 0, -80, INK, 7);
      },
      -0.3 + S(t) * 0.06,
    );
    sea(g, t * 1.8, 330, '#1d3a5e', '#2a5078');
    at(
      g,
      460 + S(t * 0.5) * 30,
      372 + S(t * 1.8) * 16,
      () => {
        at(g, 0, -6, () => {
          g.scale(0.6, 0.6);
          ACT.ottilie(g, t, 'cross');
        });
        shape(g, 'M-112-30H112L82 40H-84Z', '#c9583a', INK, 5);
        at(g, 62, -84, () => PROP.lamp(g, t, 1), 0, 1.4);
      },
      S(t * 1.8) * 0.1,
    );
    sea(g, t * 1.8 + 4, 420, '#1d3a5e', '#2a5078');
    rainy(g, t);
    g.restore();
    g.lineWidth = 26;
    g.strokeStyle = '#3a3560';
    g.beginPath();
    g.roundRect(150, 60, 860, 470, [220, 220, 10, 10]);
    g.stroke();
    rr(g, 110, 524, 940, 28, 8, '#3a3560', INK, 5);
  },
  storm2(g, t) {
    PIC.storm(g, t);
    g.save();
    g.beginPath();
    g.roundRect(163, 73, 834, 444, [207, 207, 0, 0]);
    g.clip();
    sea(g, t * 1.8, 250, '#1d3a5e', '#2a5078');
    at(
      g,
      640 - S(t * 0.5) * 30,
      372 + S(t * 1.7) * 16,
      () => {
        at(g, 0, -6, () => {
          g.scale(0.6, 0.6);
          ACT.bram(g, t, 'sad');
        });
        shape(g, 'M-112-30H112L82 40H-84Z', '#4a8f88', INK, 5);
        at(g, -62, -84, () => PROP.lamp(g, t, 1), 0, 1.4);
      },
      S(t * 1.7) * 0.1,
    );
    sea(g, t * 1.8 + 4, 420, '#1d3a5e', '#2a5078');
    rainy(g, t);
    g.restore();
  },
  gulls(g, t) {
    sky(g, '#2a3a78', '#a86a9a', '#ffb88a');
    sea(g, t, 600, '#3a5f8f', '#4a76a8');
    for (const [x, y, d] of [
      [380, 210, -1],
      [820, 290, 1],
    ])
      at(g, x + S(t * 0.6) * 30 * d, y + S(t * 2 + d) * 12, () => {
        g.scale(d * 1.4, 1.4);
        const f = S(t * 7 + d) * 24;
        shape(g, new Path2D(`M-20 0C-40 ${-40 - f} -90 ${-46 - f} -120 ${-24 - f}C-90 ${-20 - f * 0.4} -50 0 -10 14Z`), '#fff', INK, 5);
        oval(g, 0, 4, 52, 24, '#fff', INK, 5);
        dot(g, 48, -14, 20, '#fff', INK, 5);
        dot(g, 54, -18, 4, INK);
        poly(g, [66, -16, 92, -8, 66, -4], '#ffb84d', INK, 4);
        rr(g, -16, 26, 52, 34, 4, '#fff8e4', INK, 4);
        poly(g, [-16, 26, 10, 46, 36, 26], null, INK, 4);
        shape(g, new Path2D(`M0-4C-10 ${-54 + f} 40 ${-70 + f} 60 ${-62 + f}C50 ${-34 + f} 34 -8 16 4Z`), '#dfe8f2', INK, 5);
      });
  },
  top(g, t) {
    sky(g, '#1b2250', '#3a4a82', '#7a6aa0');
    stars(g, 80, t);
    for (const x of [90, 450, 990, 1350]) rr(g, x - 13, 0, 26, G, 4, '#5a5a78', INK, 5);
    ground(g, '#6a5a78', '#8f7fa0');
    rr(g, 610, 420, 220, 184, 12, '#8f7fa0', INK, 6);
    rr(g, 580, 400, 280, 32, 10, '#d9b45a', INK, 6);
    at(g, 432, 420 + S(t * 2) * 3, () => {
      g.scale(1.6, 1.6);
      halfLamp(-1, 0)(g, t);
    });
    at(g, 1008, 412 + S(t * 2 + 1) * 3, () => {
      g.scale(1.6, 1.6);
      halfLamp(1, 0)(g, t);
    });
  },
  topon(g, t) {
    sky(g, '#2a3a78', '#7a6aa8', '#ffc88a');
    stars(g, 50, t);
    g.save();
    g.globalAlpha = 0.5;
    for (const d of [-1, 1]) poly(g, [720, 320, 720 + d * 900, 100 + S(t * 0.7) * 110, 720 + d * 900, 440 + S(t * 0.7) * 110], '#fff0a8');
    g.restore();
    for (const x of [90, 1350]) rr(g, x - 13, 0, 26, G, 4, '#5a5a78', INK, 5);
    ground(g, '#8f7a88', '#b8a0a8');
    rr(g, 610, 420, 220, 184, 12, '#a890a8', INK, 6);
    rr(g, 580, 400, 280, 32, 10, '#d9b45a', INK, 6);
    at(g, 720, 306, () => {
      g.scale(2.3, 2.3);
      halfLamp(-1, 1)(g, t);
      halfLamp(1, 0)(g, t);
    });
    at(g, 720, 376, () => {
      g.scale(0.8, 0.8);
      ACT.wick(g, t, 'happy');
    });
  },
  attic(g, t) {
    board(g, '#a8705a', '#8f5b48');
    poly(g, [0, 0, 420, 0, 0, 420], '#6d4233', INK, 6);
    poly(g, [W, 0, 1020, 0, W, 420], '#6d4233', INK, 6);
    dot(g, 720, 190, 122, '#5a2f24', INK, 5);
    dot(g, 720, 190, 102, '#ffe7a8');
    seg(g, 618, 190, 822, 190, '#5a2f24', 11);
    seg(g, 720, 88, 720, 292, '#5a2f24', 11);
    g.save();
    g.globalAlpha = 0.2;
    poly(g, [640, 200, 800, 200, 1000, G, 420, G], '#fff3c4');
    g.restore();
    ground(g, '#7a4a38', '#c98f5c');
    const r = dice(4);
    for (let i = 0; i < 18; i++) {
      const a = (t * 0.06 + r()) % 1;
      dot(g, 480 + r() * 460, 240 + a * 340, 3, 'rgba(255,245,210,.6)');
    }
  },
  boxes(g, t) {
    PIC.attic(g, t);
    for (const [x, y, w, h, l] of [
      [640, 600, 250, 190, 1],
      [920, 600, 210, 160, 0],
      [690, 410, 200, 140, 0],
    ]) {
      rr(g, x, y - h, w, h, 7, '#c99a66', INK, 6);
      poly(g, [x, y - h, x + w / 2 - 6, y - h, x + w / 2 - 44, y - h - 38, x - 40, y - h - 30], '#d9ae7c', INK, 5);
      poly(g, [x + w, y - h, x + w / 2 + 6, y - h, x + w / 2 + 44, y - h - 38, x + w + 40, y - h - 30], '#d9ae7c', INK, 5);
      if (l) {
        rr(g, x + 22, y - h + 58, w - 44, 66, 5, '#fff8e4', INK, 4);
        g.font = '700 42px Fredoka, system-ui, sans-serif';
        g.fillStyle = '#c23a50';
        g.textAlign = 'center';
        g.fillText('GOODBYE', x + w / 2, y - h + 106);
      }
    }
  },
  drawing(g, t) {
    PIC.attic(g, t);
    g.fillStyle = 'rgba(50,20,20,.4)';
    g.fillRect(0, 0, W, H);
    at(
      g,
      520,
      310,
      () => {
        rr(g, -330, -230, 660, 460, 6, '#fffdf4', INK, 6);
        const c = (x, y, r, k) => dot(g, x, y, r, null, k, 9);
        c(-150, -20, 48, '#a86e34');
        c(-190, -68, 18, '#a86e34');
        c(-110, -68, 18, '#a86e34');
        c(-150, 76, 56, '#a86e34');
        dot(g, -166, -28, 6, INK);
        dot(g, -134, -28, 9, '#4c8fe8');
        smile(g, -150, 0, 16);
        c(110, -34, 44, '#e8903d');
        poly(g, [110, 12, 60, 140, 160, 140], null, '#d6457a', 9);
        seg(g, 80, 50, -60, 60, '#e8903d', 9);
        dot(g, 96, -40, 6, INK);
        dot(g, 124, -40, 6, INK);
        smile(g, 110, -20, 16);
        shape(g, 'M66-60C70-110 150-110 154-60', null, '#8f3f2a', 11);
        dot(g, 250, -150, 40, '#ffd21f');
        for (let i = 0; i < 8; i++)
          seg(
            g,
            250 + C((i * PI) / 4) * 52,
            -150 + S((i * PI) / 4) * 52,
            250 + C((i * PI) / 4) * 72,
            -150 + S((i * PI) / 4) * 72,
            '#ffd21f',
            8,
          );
        shape(g, 'M-320 170C-160 150 100 186 320 164', null, '#5cb85a', 13);
        g.font = '700 50px Fredoka, system-ui, sans-serif';
        g.fillStyle = '#8f5fd0';
        g.textAlign = 'center';
        g.fillText('ME AND BUTTN', -40, -160);
      },
      0.04,
    );
  },
  label(g, t) {
    PIC.attic(g, t);
    g.fillStyle = 'rgba(50,20,20,.4)';
    g.fillRect(0, 0, W, H);
    rr(g, 160, 110, 720, 450, 10, '#c99a66', INK, 7);
    seg(g, 520, 110, 520, 560, '#b08250', 20);
    at(
      g,
      520,
      330,
      () => {
        rr(g, -290, -90, 580, 180, 6, '#fff8e4', INK, 5);
        g.font = '700 104px Fredoka, system-ui, sans-serif';
        g.fillStyle = '#c23a50';
        g.textAlign = 'center';
        g.fillText('GOODBYE', 0, 32);
        star(g, 240, -54, 19, '#ffd21f', INK);
      },
      -0.03,
    );
  },
  label2(g, t) {
    PIC.label(g, t);
    at(
      g,
      520,
      470,
      () => {
        rr(g, -290, -60, 580, 116, 6, '#fff8e4', INK, 5);
        g.font = '700 62px Fredoka, system-ui, sans-serif';
        g.fillStyle = '#c23a50';
        g.textAlign = 'center';
        g.fillText('and thank you', 0, 20);
      },
      0.02,
    );
    at(g, 1090, G - 6, () => {
      g.scale(1.25, 1.25);
      ACT.button(g, t, 'happy');
    });
  },
  photo(g, t) {
    PIC.attic(g, t);
    g.fillStyle = 'rgba(50,20,20,.4)';
    g.fillRect(0, 0, W, H);
    at(
      g,
      520,
      310,
      () => {
        rr(g, -260, -250, 520, 500, 8, '#fff', INK, 6);
        rr(g, -228, -220, 456, 380, 4, '#c9d6e8', INK, 4);
        g.fillStyle = '#a8b4c8';
        g.fillRect(-226, 70, 452, 88);
        rr(g, 60, -170, 120, 140, 4, '#e8f4ff', INK, 4);
        at(g, -40, 130, () => {
          g.scale(1.1, 1.1);
          ACT.theo(g, 0.5, 'sad');
        });
      },
      -0.05,
    );
  },
  door2(g, t) {
    g.fillStyle = '#f7dcae';
    g.fillRect(0, 0, W, H);
    for (let x = 30; x < W; x += 80) seg(g, x, 0, x, G, '#f0cf98', 14);
    ground(g, '#c98f5c', '#e0ac74');
    rr(g, 560, 90, 330, 512, 10, '#fff8e4', INK, 7);
    g.fillStyle = '#a8dcf0';
    g.fillRect(584, 114, 282, 486);
    g.fillStyle = '#8fcf8a';
    g.fillRect(584, 470, 282, 130);
    dot(g, 800, 180, 34, '#ffe45e');
    cloud(g, 660, 230, 0.7);
    rr(g, 1130, 380, 220, 222, 8, '#c99a66', INK, 6);
    dot(g, 1190, 360, 30, '#5cb85a', INK, 5);
    rr(g, 1230, 330, 60, 54, 8, '#4c8fe8', INK, 5);
    void t;
  },
  dome(g, t) {
    sky(g, '#1b1748', '#3a2f78', '#5a4a9a');
    stars(g, 110, t);
    g.strokeStyle = 'rgba(140,125,210,.35)';
    g.lineWidth = 18;
    for (const k of [0.5, 0.75, 1]) {
      g.beginPath();
      g.ellipse(W / 2, 640, 800 * k, 700 * k, 0, PI, TAU);
      g.stroke();
    }
    ground(g, '#4a5a94', '#6f84c4');
    at(
      g,
      330,
      420,
      () => {
        rr(g, -200, -46, 330, 92, 14, '#d9b45a', INK, 6);
        rr(g, 120, -62, 90, 124, 14, '#94702a', INK, 6);
        rr(g, -250, -26, 60, 52, 8, '#94702a', INK, 5);
      },
      -0.55,
    );
    poly(g, [300, 440, 250, 604, 290, 604, 330, 470, 370, 604, 410, 604, 360, 440], '#5a4a78', INK, 6);
    cog(g, 330, 440, 42, '#d9b45a', INK, t * 0.3);
  },
  book: bookPic(0),
  book2: bookPic(2),
  book3: bookPic(3),
  book4: bookPic(4),
  comet(g, t) {
    sky(g, '#120f3a', '#2f2a72', '#5a4a9a');
    stars(g, 140, t);
    at(
      g,
      980,
      200,
      () => {
        const q = g.createLinearGradient(0, 0, -720, 0);
        q.addColorStop(0, 'rgba(190,240,255,.9)');
        q.addColorStop(1, 'rgba(190,240,255,0)');
        g.fillStyle = q;
        g.beginPath();
        g.moveTo(0, -34);
        g.quadraticCurveTo(-400, -90, -760, -130);
        g.lineTo(-760, 110);
        g.quadraticCurveTo(-400, 60, 0, 34);
        g.fill();
        glow(g, 0, 0, 150, '#e8fbff');
        dot(g, 0, 0, 40, '#fff');
      },
      -0.22 + S(t * 0.4) * 0.02,
    );
    g.lineWidth = 44;
    g.strokeStyle = '#3a3a72';
    g.beginPath();
    g.ellipse(720, 700, 860, 720, 0, PI, TAU);
    g.stroke();
    ground(g, '#4a5a94', '#6f84c4');
  },
  comet2(g, t) {
    sky(g, '#120f3a', '#2f2a72', '#5a4a9a');
    stars(g, 140, t);
    at(
      g,
      1300,
      120,
      () => {
        glow(g, 0, 0, 70, '#e8fbff');
        dot(g, 0, 0, 17, '#fff');
        const q = g.createLinearGradient(0, 0, -300, 0);
        q.addColorStop(0, 'rgba(190,240,255,.7)');
        q.addColorStop(1, 'rgba(190,240,255,0)');
        g.fillStyle = q;
        g.fillRect(-300, -14, 300, 28);
      },
      -0.2,
    );
    shape(g, 'M760 620C880 380 1080 340 1200 400C1320 440 1400 520 1460 620Z', '#2a2a5e', INK, 5);
    if (Math.floor(t * 1.7) % 3) {
      glow(g, 1130, 372, 90, '#fff6c4');
      dot(g, 1130, 372, 9, '#fff');
    }
    ground(g, '#4a5a94', '#6f84c4');
  },
  hill(g, t) {
    sky(g, '#120f3a', '#2f2a72', '#6a5aa8');
    stars(g, 140, t);
    shape(g, 'M-20 640C300 470 700 520 900 540C1160 560 1300 500 1470 560V830H-20Z', '#3a4a7a', INK, 6);
    g.save();
    g.globalAlpha = 0.35;
    if (Math.floor(t * 1.6) % 3) poly(g, [510, 330, -40, 40, -40, 300], '#fff6c4');
    g.restore();
    rr(g, 1040, 380, 200, 176, 6, '#6a4a78', INK, 6);
    poly(g, [1010, 390, 1140, 290, 1270, 390], '#c9583a', INK, 6);
    rr(g, 1080, 430, 50, 50, 5, '#ffe9a8', INK, 5);
    rr(g, 1160, 440, 52, 116, 5, '#ffe9a8', INK, 5);
  },
  valley(g, t) {
    sky(g, '#8fc4e8', '#cfe6f2', '#ffe0cf');
    cloud(g, 200, 130, 1.1);
    cloud(g, 1180, 90, 1.2);
    bigOne(g, t, 'sleep');
    hills(g);
    ground(g, '#8fb87a', '#a8d08f', 590);
    shape(g, 'M640 596C600 640 760 690 700 830H980C1000 720 820 660 790 596Z', '#c9b08a', '#a88f68', 6);
    for (const [x, y] of [
      [740, 660],
      [800, 740],
      [880, 700],
    ])
      oval(g, x, y, 28, 11, '#b09a78');
    for (const x of [120, 280]) {
      rr(g, x, 500, 110, 96, 5, '#f2ead8', INK, 5);
      poly(g, [x - 18, 506, x + 55, 436, x + 128, 506], '#c9583a', INK, 5);
      rr(g, x + 38, 544, 34, 52, 4, '#8f5a34', INK, 4);
    }
  },
  camp(g, t) {
    sky(g, '#5a7ab0', '#a8c4de', '#ffd8c4');
    poly(g, [0, 600, 260, 210, 470, 600], '#8fa8c4', INK, 5);
    poly(g, [200, 300, 260, 210, 308, 300, 280, 330, 256, 300, 230, 332], '#fff');
    poly(g, [980, 600, 1240, 160, 1500, 600], '#8fa8c4', INK, 5);
    poly(g, [1164, 290, 1240, 160, 1316, 290, 1280, 320, 1240, 284, 1200, 324], '#fff');
    ground(g, '#dfeaf2', '#fff');
    poly(g, [200, 604, 340, 380, 480, 604], '#d9604a', INK, 6);
    poly(g, [300, 604, 340, 380, 384, 604], '#5a2f3a', INK, 5);
    for (let i = 0; i < 40; i++) dot(g, (i * 137 + S(t + i) * 20) % W, (i * 83 + t * 46) % H, 4, '#fff');
  },
  nest(g, t) {
    sky(g, '#8fb0d8', '#dfeaf5', '#fff0e4');
    cloud(g, 1100, 160, 1.3);
    cloud(g, 200, 260, 0.9);
    shape(g, 'M-10 830C120 640 260 560 520 548C800 540 1000 640 1450 700V830Z', '#fff', INK, 6);
    at(g, 520, 520, () => {
      seg(g, 10, 40, 40, -120, INK, 18);
      seg(g, 10, 40, 40, -120, '#8f6a48', 9);
      oval(g, 0, 0, 150, 54, '#8f6a48', INK, 6);
      oval(g, 0, -16, 112, 30, '#5d3f2a', INK, 5);
      const r = dice(8);
      for (let i = 0; i < 26; i++) {
        const a = r() * PI,
          x = C(a) * 140;
        seg(g, x, 6 + S(a) * 26, x + (r() - 0.5) * 80, 14 + S(a) * 30, i % 2 ? '#b98a5c' : '#6d4a30', 6);
      }
      at(
        g,
        60,
        -30,
        () => {
          shape(g, 'M0 0C20-44 62-58 88-48C76-20 40 0 0 0Z', '#e8a06a', INK, 4);
          seg(g, 4, -2, 70, -38, INK, 3);
        },
        S(t * 1.4) * 0.08,
      );
    });
  },
  face(g, t) {
    sky(g, '#7a94c4', '#c4d4e8', '#ffe0d0');
    bigFace(g, t, 'wow');
    for (let i = 0; i < 9; i++) {
      const a = (t * 0.12 + i / 9) % 1,
        x = 100 + a * 560,
        y = 560 - a * 380 + S(a * 14) * 30;
      g.save();
      g.globalAlpha = S(a * PI);
      at(g, x, y, () => PROP.voice(g), 0, 1.6);
      g.restore();
    }
  },
  cry(g, t) {
    sky(g, '#7a94c4', '#c4d4e8', '#ffe0d0');
    bigFace(g, t, 'sad');
  },
  river(g, t) {
    sky(g, '#ffd0a8', '#ffe8cf', '#fff6e4');
    bigOne(g, t, 'happy');
    hills(g);
    ground(g, '#8fc47a', '#a8dc8f', 590);
    shape(g, 'M640 596C600 640 760 690 700 830H980C1000 720 820 660 790 596Z', '#5fbdf0', '#3f8fc8', 6);
    for (let i = 0; i < 7; i++) {
      const a = (t * 0.25 + i / 7) % 1;
      seg(g, 690 + a * 90 + S(i * 3) * 34, 604 + a * 210, 722 + a * 90 + S(i * 3) * 34, 608 + a * 210, '#fff', 5);
    }
    for (const x of [120, 280]) {
      rr(g, x, 500, 110, 96, 5, '#f2ead8', INK, 5);
      poly(g, [x - 18, 506, x + 55, 436, x + 128, 506], '#c9583a', INK, 5);
      rr(g, x + 38, 544, 34, 52, 4, '#8f5a34', INK, 4);
    }
    for (const [x, c] of [
      [90, '#ff7ab0'],
      [470, '#ffd21f'],
      [1010, '#ff7ab0'],
      [1240, '#8f7fd0'],
      [1360, '#ffd21f'],
    ])
      for (let i = 0; i < 5; i++) dot(g, x + C(i * 1.26) * 10, 640 + S(i * 1.26) * 10 + (x % 7) * 9, 7, c, INK, 2.5);
  },
};
const hills = (g) => {
  shape(g, 'M-20 600C160 470 320 500 520 560C760 480 960 520 1100 560C1240 500 1360 500 1460 560V620H-20Z', '#7aa88a', INK, 5);
};
const bigOne = (g, t, m) => {
  poly(g, [280, 610, 480, 330, 620, 170, 720, 90, 820, 170, 980, 350, 1180, 610], '#a9bfd6', INK, 6);
  poly(g, [620, 170, 720, 90, 820, 170, 770, 214, 726, 176, 676, 220], '#fff', INK, 5);
  eyes(g, 720, 330, 26, 62, m, 0, 1, t);
  m === 'happy' ? smile(g, 720, 392, 34, 1, 7) : smile(g, 720, 420, 26, -0.7, 7);
  if (m === 'happy') {
    shape(g, 'M716 430C730 480 690 520 720 600', null, '#5fbdf0', 22);
  }
};
const bigFace = (g, t, m) => {
  shape(g, 'M-20 830L180 420C300 200 520 60 720 40C940 60 1140 210 1260 430L1470 830Z', '#a9bfd6', INK, 7);
  shape(
    g,
    'M330 200C470 90 600 46 720 40C850 46 980 100 1110 210C1040 250 1000 200 940 240C880 200 840 250 780 210C720 250 680 200 610 240C540 200 480 250 430 220C400 240 360 230 330 200Z',
    '#fff',
    INK,
    6,
  );
  eyes(g, 720, 370, 62, 170, m, S(t * 0.4) * 0.6, 0.5, t);
  oval(g, 720, 450, 44, 26, '#8fa8c4', INK, 5);
  m === 'wow' ? oval(g, 720, 528, 24, 20, '#5a6a88', INK, 6) : smile(g, 720, 540, 56, -0.45, 9);
  if (m === 'sad')
    for (const d of [-1, 1])
      for (let k = 0; k < 2; k++) {
        const a = (t * 0.28 + k / 2 + (d + 1) * 0.12) % 1;
        at(
          g,
          720 + d * 205,
          420 + a * 330,
          () => shape(g, 'M0-34C16-12 24 0 24 12A24 24 0 0 1-24 12C-24 0-16-12 0-34Z', '#7fd0f5', INK, 5),
          0,
          0.6 + a * 0.5,
        );
      }
  for (const d of [-1, 1]) oval(g, 720 + d * 270, 470, 46, 26, '#e8b0b8aa');
};
export const PICTURES = Object.keys(PIC),
  ACTORS = Object.keys(ACT);
// cv: where. sc: one picture of the story. who: is talking. her: the two of them, watching.
const big = (cv) => {
  const r = Math.max(cv.width / W, cv.height / H);
  return cv.height / cv.width > 0.75 ? Math.max(cv.width / 1000, cv.height / 1300) : r;
};
export const helloSize = (cv) => big(cv) * 2.3;
export function paint(cv, sc, t, who, her = []) {
  const g = cv.getContext('2d'),
    low = cv.height / cv.width > 0.75;
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.fillStyle = '#1b1748';
  g.fillRect(0, 0, cv.width, cv.height);
  const k = big(cv),
    ox = (cv.width - W * k) / 2,
    oy = low ? Math.max(0, cv.height * 0.42 - 330 * k) : Math.min(0, Math.max(cv.height - H * k, cv.height * 0.72 - G * k)),
    nar = low ? 0.62 : Math.min(1, cv.width / k / W);
  g.setTransform(k, 0, 0, k, ox, oy);
  if (low) {
    g.save();
    g.translate(0, 0);
  }
  (PIC[sc.at] || PIC.rock)(g, t);
  for (const [n, x, m] of sc.on || []) {
    const X = W / 2 + (x * W - W / 2) * nar,
      talk = who === n ? Math.abs(S(t * 9)) * 6 : 0;
    g.save();
    g.translate(X, G + 8 - talk);
    g.scale(1.3, 1.3);
    g.globalAlpha = 1;
    ACT[n](g, t, m || 'ok');
    g.restore();
  }
  her.forEach((m, i) => {
    if (!m) return;
    const tt = who === 'title',
      X = tt ? (low ? W / 2 - 60 + i * 150 : 760 + i * 150) : low ? W / 2 - 330 + i * 120 : W / 2 - (W / 2) * nar + 66 + i * 124;
    if (tt) {
      const n = m.list.length,
        go = m.ready ? Math.max(0, t - Math.max(m.ready, her[1 - i]?.ready || Infinity) - i * 0.4) : 0,
        b = m.list[Math.round(((1 - Math.cos((go * TAU) / 1.5)) / 2) * (n - 1))];
      g.save();
      g.translate(X, 640);
      if (!i) (oval(g, 76, 6, 210, 30, '#c98f4e', INK, 5), oval(g, 76, 0, 210, 26, '#e0a860', INK, 4));
      g.scale(i ? -2.3 : 2.3, 2.3);
      if (b) g.drawImage(b, -m.ox, -m.oy, m.w, m.h);
      g.restore();
      return;
    }
    const f = m.frames.idle,
      a = f[f.swing ? Math.round(((S(t * 3.6 + i) + 1) / 2) * (f.length - 1)) : Math.floor((t * 0.57 + i * 0.3) * f.length) % f.length];
    if (!a) return;
    g.save();
    g.translate(X, G + 92);
    g.scale(1.9, 1.9);
    g.drawImage(a, -m.ox, -m.oy, m.w, m.h);
    g.restore();
  });
  if (low) {
    g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#1b1748';
    if (oy > 0) g.fillRect(0, 0, cv.width, oy);
    const y = oy + H * k;
    if (y < cv.height) g.fillRect(0, y, cv.width, cv.height - y);
  }
}
