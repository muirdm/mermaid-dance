// What it looks like outside, for the talking before a day.
import { INK, TAU, dot, oval, rr, shape, seg, poly } from '../two/look.js';
import { playerLook, Merfolk } from '../js/rig.js';
const S = Math.sin;
export const DASH = { skin: 4, hair: 8, tail: 7, style: 9, pattern: 6, fin: 1, eyes: 1 };
export const dash = (mood = 'smile') => new Merfolk({ ...playerLook(DASH), necklace: false, sash: '#fff0b8' }, { mood, flip: true });
const coral = (g, x, y, h, c, n) => {
  g.strokeStyle = INK;
  g.lineCap = 'round';
  for (const [w, k] of [
    [20, INK],
    [12, c],
  ]) {
    g.strokeStyle = k;
    g.lineWidth = w;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1) - 0.5) * 1.7;
      g.moveTo(x, y);
      g.quadraticCurveTo(x + S(a) * h * 0.3, y - h * 0.6, x + S(a) * h, y - h * (0.75 + 0.25 * Math.cos(a * 2)));
    }
    g.stroke();
  }
};
const sign = (g, x, y, w, L, size = 19) => {
  seg(g, x, 10, x, y + 20, INK, 11);
  seg(g, x, 10, x, y + 20, '#b98a5a', 5);
  rr(g, x - w / 2, y - 14, w, L.length * (size + 4) + 14, 8, '#e0ae78', INK, 5);
  g.fillStyle = INK;
  g.textAlign = 'center';
  g.font = `700 ${size}px Andika, sans-serif`;
  L.forEach((q, i) => g.fillText(q, x, y + size * 0.8 + i * (size + 4)));
};
// ice that hangs from the top of the picture
const roof = (g, W, H, k, t, c = '#dff4ff') => {
  const n = Math.ceil(W / (76 * k));
  for (let i = -1; i <= n; i++) {
    const x = i * 76 * k,
      h = (54 + ((i * 53 + 90) % 90)) * k * Math.min(1, H / 520);
    shape(g, `M${x - 6 * k} ${-10 * k}L${x + 34 * k} ${h}L${x + 84 * k} ${-10 * k}Z`, c, INK, 4.5 * k);
    shape(g, `M${x + 24 * k} ${4 * k}L${x + 33 * k} ${h * 0.6}`, null, '#ffffffcc', 5 * k);
  }
  for (let i = 0; i < 26; i++) {
    const u = (t * 0.05 + i * 0.137) % 1;
    dot(g, (W * ((i * 41) % 100)) / 100 + S(t * 0.5 + i) * 22, u * H * 0.85, (2 + (i % 3)) * k, '#ffffffd0');
  }
};
const NEW = {
  ice(g, P, W, H, fl, k, t) {
    roof(g, W, H, k, t);
    P(800, 8, () => {
      for (const [x, h, w] of [
        [-60, 170, 44],
        [20, 250, 56],
        [88, 130, 40],
      ])
        shape(g, `M${x - w} 20L${x - w * 0.4} ${-h}L${x + w * 0.5} ${-h * 0.82}L${x + w} 20Z`, '#bfe6f7', INK, 5.5);
      shape(g, 'M-68 -20L-52-130M10-10L18-190M88-10L92-84', null, '#ffffffcc', 7);
    });
    P(170, 6, () => sign(g, 0, -150, 214, ['Ice.', 'Behind it: more ice.']));
  },
  wall(g, P, W, H, fl, k, t) {
    P(500, 0, () => {
      shape(g, 'M-190 30L-168-150L-190-300L-130-420L-60-404L-20-560H700V30Z', '#8f8fb4', INK, 7);
      shape(g, 'M-168-150L-110-130L-70-170M-130-420L-90-330L-40-340M60-90L130-120L170-60M90-300L40-260', null, '#6b6b92', 7);
      for (const [x, y, w] of [
        [-190, -298, 74],
        [-62, -404, 60],
        [20, -190, 130],
        [150, -340, 120],
      ])
        shape(
          g,
          `M${x - 8} ${y + 6}Q${x + w * 0.4} ${y - 30} ${x + w} ${y + 4}Q${x + w * 0.6} ${y + 22} ${x + w * 0.3} ${y + 10}Q${x + w * 0.1} ${y + 26} ${x - 8} ${y + 6}Z`,
          '#fff',
          INK,
          4.5,
        );
    });
    for (let i = 0; i < 30; i++) {
      const u = (t * 0.06 + i * 0.137) % 1;
      dot(g, (W * ((i * 41) % 100)) / 100 + S(t * 0.7 + i) * 24, u * fl, (2.4 + (i % 3)) * k, '#fff');
    }
  },
  fair(g, P, W, H, fl, k, t) {
    // lanterns on a string
    for (let i = 0; i <= 10; i++) {
      const x = (W * i) / 10,
        y = (46 + Math.abs(S(i * 0.63)) * 46) * k;
      if (i < 10) seg(g, x, y, (W * (i + 1)) / 10, (46 + Math.abs(S((i + 1) * 0.63)) * 46) * k, INK, 3 * k);
      dot(g, x, y + 14 * k, 13 * k, ['#ffd24a', '#ff8fb0', '#8fdcc3'][i % 3], INK, 4 * k);
    }
    P(500, 0, () => {
      for (const s of [-1, 1]) {
        seg(g, s * 180, 6, s * 180, -210, INK, 14);
        seg(g, s * 180, 6, s * 180, -210, '#fff6f0', 7);
        for (let i = 0; i < 8; i++) seg(g, s * 180 - 3, -14 - i * 26, s * 180 + 3, -24 - i * 26, '#ff6f8f', 7);
      }
      rr(g, -200, -92, 400, 96, 8, '#ff9fc0', INK, 6);
      rr(g, -214, -108, 428, 24, 8, '#ffd0e2', INK, 6);
      for (let i = 0; i < 8; i++)
        shape(
          g,
          `M${-216 + i * 54}-270H${-162 + i * 54}V-206Q${-189 + i * 54}-172 ${-216 + i * 54}-206Z`,
          i % 2 ? '#fff6f0' : '#b58af0',
          INK,
          5,
        );
      for (let i = 0; i < 5; i++) {
        const x = -150 + i * 75,
          c = ['#ff6f8f', '#ffd24a', '#7fe0c3', '#8fb8ff', '#ff9f5a'][i];
        seg(g, x, -108, x, -140, INK, 7);
        dot(g, x, -152, 23, c, INK, 5);
        shape(g, `M${x} -152q0-8 8-6q8 6 0 13q-14 6-17-8q2-16 18-13`, null, '#fff', 4);
      }
      rr(g, -112, -70, 224, 44, 8, '#fff6f0', INK, 4);
      g.fillStyle = INK;
      g.textAlign = 'center';
      g.font = '700 21px Andika, sans-serif';
      g.fillText('Take one. Or nine.', 0, -41);
    });
    P(60, 14, () => coral(g, 0, 0, 120, '#ff7f8f', 5));
    P(940, 20, () => coral(g, 0, 0, 90, '#b58af0', 5));
  },
  lake(g, P, W, H, fl, k, t) {
    // a lake at the bottom of the sea: water so salty that it does not mix
    P(500, 26, () => {
      oval(g, 0, 0, 360, 30, '#7a5fb0', INK, 6);
      oval(g, 0, -4, 326, 21, '#9a7fd0');
      for (let i = 0; i < 4; i++) oval(g, -190 + i * 124 + S(t * 0.8 + i) * 16, -10 + (i % 2) * 11, 40, 3, '#d9c7f5');
    });
    for (const [x, y, s] of [
      [80, 10, 1.3],
      [905, 6, 1.6],
      [820, 24, 0.8],
      [180, 26, 0.7],
    ])
      P(x, y, () => {
        for (const [a, h] of [
          [-0.5, 70],
          [0, 118],
          [0.45, 84],
        ]) {
          g.save();
          g.rotate(a);
          g.scale(s, s);
          poly(g, [-17, 6, -17, -h, 0, -h - 20, 17, -h, 17, 6], '#fff', INK, 5);
          poly(g, [3, 2, 3, -h - 10, 13, -h, 13, 2], '#f3d5e4');
          g.restore();
        }
      });
    P(500, 0, () => sign(g, 0, -190, 220, ['Salt lake', 'Look, do not lick'], 21));
  },
  camp(g, P, W, H, fl, k, t) {
    // night, and the roof of an ice cave
    roof(g, W, H, k, t, '#8fa6d8');
    P(500, 10, () => {
      const glow = g.createRadialGradient(0, -84, 10, 0, -84, 230 + 8 * S(t * 3));
      glow.addColorStop(0, '#ffd98aa0');
      glow.addColorStop(1, '#ffd98a00');
      dot(g, 0, -84, 240, glow);
      seg(g, 0, 4, 0, -150, INK, 11);
      seg(g, 0, 4, 0, -150, '#b98a5a', 5);
      rr(g, -26, -126, 52, 62, 14, '#ffe9a8', INK, 5);
      dot(g, S(t * 1.7) * 7, -94 + S(t * 2.3) * 8, 7, '#ff9330');
      rr(g, -31, -134, 62, 12, 5, '#6b5a78', INK, 4);
    });
    for (const [x, c] of [
      [215, '#ff8f7a'],
      [785, '#57c9b0'],
    ])
      P(x, 18, () => {
        shape(g, 'M-122-6Q-122-58-66-58H70Q128-52 124-6Z', c, INK, 5.5);
        for (let i = 0; i < 5; i++) seg(g, -84 + i * 44, -10, -78 + i * 44, -50, '#ffffff66', 6);
        rr(g, -140, -46, 60, 38, 15, '#fff6f0', INK, 5);
      });
  },
  // that is not a rock
  rock(g, P, W, H, fl, k, t) {
    roof(g, W, H, k, t);
    P(500, 0, () => {
      const a = S(t * 1.1) * 8;
      for (const [w, c] of [
        [112, INK],
        [98, '#5a8f6a'],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(960, 0);
        g.bezierCurveTo(700, -40 + a, 640, -520, 460, -350 + a);
        g.stroke();
      }
      for (let i = 0; i < 7; i++) dot(g, 470 + i * 34, -372 + a - S(i * 0.55) * 40 + i * 9, 7, '#7fb58a');
      shape(
        g,
        `M470 ${-414 + a}C380 ${-440 + a} 318 ${-396 + a} 316 ${-356 + a}C316 ${-306 + a} 390 ${-284 + a} 470 ${-292 + a}`,
        '#5a8f6a',
        INK,
        7,
      );
      shape(g, `M322 ${-344 + a}Q390 ${-318 + a} 446 ${-334 + a}`, null, INK, 6);
      for (let i = 0; i < 5; i++) shape(g, `M${336 + i * 20} ${-340 + a + i * 1.5}l6 17l7-15Z`, '#fff', INK, 3);
      dot(g, 386, -384 + a, 17, '#ffe45e', INK, 5);
      dot(g, 381, -382 + a, 7, INK);
      seg(g, 364, -408 + a, 402, -398 + a, INK, 6);
    });
  },
  show(g, P, W, H, fl, k, t) {
    for (const s of [-1, 1]) {
      g.globalAlpha = 0.2;
      const a = W / 2 + s * W * 0.32,
        b = W / 2 + S(t * 0.5 + s) * 30;
      poly(g, [a - 14 * k, 0, a + 14 * k, 0, b + 190 * k, fl + 30 * k, b - 190 * k, fl + 30 * k], '#fff0b8');
      g.globalAlpha = 1;
      // curtains
      for (let i = 0; i < 4; i++) {
        const x = W / 2 + s * (W / 2 - (i * 34 - 6) * k),
          w = 40 * k;
        shape(
          g,
          `M${x - w / 2} -8H${x + w / 2}V${fl + (6 + S(t + i) * 4) * k}Q${x} ${fl + 22 * k} ${x - w / 2} ${fl + 6 * k}Z`,
          i % 2 ? '#e0455e' : '#c4304c',
          INK,
          4.5 * k,
        );
      }
    }
    const n = Math.ceil(W / (84 * k));
    for (let i = 0; i <= n; i++)
      shape(
        g,
        `M${(i - 0.5) * 84 * k} -8h${84 * k}q0 ${64 * k} ${-42 * k} ${64 * k}q${-42 * k} 0 ${-42 * k} ${-64 * k}Z`,
        '#ffd24a',
        INK,
        4.5 * k,
      );
    for (let i = 0; i < 26; i++) {
      const u = (t * 0.12 + i * 0.173) % 1;
      dot(g, W * (((i * 97) % 100) / 100) + S(t + i) * 14, u * fl, 4.5 * k, ['#ff6f59', '#ffd24a', '#57c9b0', '#b58af0'][i % 4]);
    }
    // the first row, from behind, and one of them wears a hat
    for (let i = 0; i < 9; i++)
      P(60 + i * 110, 106, () => {
        const b = Math.abs(S(t * 3 + i * 1.3)) * 9,
          c = ['#ffb84d', '#7fd0ff', '#ff8fb0', '#8fdcc3', '#b58af0'][i % 5];
        if (i === 4) {
          // eels are long
          const y = -186 - b;
          shape(
            g,
            `M-26 60C-30 -20 ${-40 + S(t) * 10} -90 -27 ${y}C-22 ${y - 34} 22 ${y - 34} 27 ${y}C${36 + S(t) * 10} -90 26 -20 26 60Z`,
            '#5a8f6a',
            INK,
            5,
          );
          oval(g, 0, y - 6, 46, 10, '#ffd24a', INK, 4.5);
          shape(g, `M-25 ${y - 8}C-25 ${y - 50} 25 ${y - 50} 25 ${y - 8}Z`, '#ffd24a', INK, 4.5);
          shape(g, `M-24 ${y - 15}Q0 ${y - 7} 24 ${y - 15}`, null, '#ff6f59', 6);
        } else {
          dot(g, 0, -8 - b, 32, c, INK, 5);
          shape(g, `M-20 ${-32 - b}q4-18 14-14q8-14 14 2q14 0 10 16`, c, INK, 4.5);
        }
      });
  },
};
// W, H in CSS pixels. Everything is laid out on 1000 x 600, from the floor up.
export function paint(g, W, H, at, t) {
  const sky = g.createLinearGradient(0, 0, 0, H),
    C = {
      reef: ['#8fe3e6', '#2f9ab8'],
      buoy: ['#a5ecec', '#3aa5c0'],
      vents: ['#4f6fa8', '#2a2f66'],
      market: ['#a5ecec', '#3aa5c0'],
      meadow: ['#b5f0dc', '#46b0a8'],
      deep: ['#6f7f8f', '#2c3344'],
      start: ['#8fe3e6', '#2f86b0'],
      finish: ['#ffe3b0', '#4fb8c4'],
      ice: ['#e4f7ff', '#5fa8cf'],
      wall: ['#d3ecf7', '#6f9dc4'],
      fair: ['#ffd9ec', '#7fb8e0'],
      lake: ['#f7d9d0', '#c98fb0'],
      camp: ['#1f2a5c', '#3f4f8c'],
      rock: ['#cfeaf7', '#4f86b8'],
      show: ['#4a2360', '#7a3a7c'],
    }[at];
  sky.addColorStop(0, C[0]);
  sky.addColorStop(1, C[1]);
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const k = Math.max(H / 600, W / 1500),
    fl = H - 110 * k * (H < 460 ? 1.25 : 1);
  // light from above
  g.globalAlpha = at === 'camp' || at === 'show' ? 0 : at === 'vents' ? 0.07 : 0.16;
  for (let i = 0; i < 5; i++) {
    const x = W * (0.1 + i * 0.22) + S(t * 0.3 + i) * 20;
    poly(g, [x, 0, x + 60 * k, 0, x - 60 * k, H, x - 190 * k, H], '#fff');
  }
  g.globalAlpha = 1;
  const P = (x, y, f) => {
    g.save();
    g.translate(W / 2 + (x - 500) * k * Math.max(0.62, Math.min(1.5, W / 1000 / k)), fl + y * k);
    g.scale(k, k);
    f();
    g.restore();
  };
  if (at === 'vents')
    for (const x of [90, 905, 730])
      P(x, 10, () => {
        const h = x === 730 ? 130 : 210;
        for (let i = 0; i < 6; i++) {
          const u = (t * 0.22 + i / 6) % 1;
          g.globalAlpha = 0.5 * (1 - u);
          dot(g, S(i * 4 + t * 0.7) * 22 * u, -h - u * 230, 18 + u * 46, '#d9c7e8');
        }
        g.globalAlpha = 1;
        shape(g, `M-74 40L-34 ${-h}H34L78 40Z`, '#5a3f5f', INK, 6);
        oval(g, 0, -h, 34, 10, '#ff9330', INK, 5);
        shape(g, `M-30 ${-h * 0.5}L-12 ${-h * 0.3}M20 ${-h * 0.7}L30 ${-h * 0.4}`, null, '#7d5a80', 7);
      });
  const sand = {
    vents: ['#6d4f73', '#4a3557'],
    deep: ['#59606e', '#3d4351'],
    ice: ['#f2fbff', '#c4e2f0'],
    rock: ['#f2fbff', '#c4e2f0'],
    wall: ['#f2fbff', '#c4e2f0'],
    lake: ['#fff3ec', '#ecc9bd'],
    camp: ['#8fa0cc', '#6b7cb0'],
    show: ['#b98a5a', '#94683f'],
  }[at] || ['#fbdca6', '#e5b877'];
  // where nothing lives: old bones, and water that does not move
  if (at === 'deep')
    for (const [x, y, w1] of [
      [500, -150, 900],
      [420, -210, 620],
      [610, -270, 760],
    ])
      P(x + S(t * 0.12 + y) * 20, y, () => {
        g.globalAlpha = 0.16;
        oval(g, 0, 0, w1 / 2, 34, '#c9d2dc');
        g.globalAlpha = 1;
      });
  g.fillStyle = sand[0];
  g.strokeStyle = INK;
  g.lineWidth = 5 * k;
  g.beginPath();
  g.moveTo(-10, H + 10);
  g.lineTo(-10, fl + 16 * k);
  for (let i = 0; i <= 12; i++) g.lineTo((W * i) / 12, fl + S(i * 1.7) * 9 * k);
  g.lineTo(W + 10, H + 10);
  g.closePath();
  g.fill();
  g.stroke();
  for (let i = 0; i < 16; i++) dot(g, (W * ((i * 37) % 100)) / 100, fl + (26 + ((i * 29) % 70)) * k, 3 * k, sand[1]);
  if (NEW[at]) NEW[at](g, P, W, H, fl, k, t);
  else if (at !== 'vents' && at !== 'deep') {
    P(60, 14, () => coral(g, 0, 0, 120, '#ff7f8f', 5));
    P(940, 20, () => coral(g, 0, 0, 90, '#ffb84d', 5));
    P(870, 8, () => coral(g, 0, 0, 60, '#8a5fc0', 4));
  }
  if (at === 'reef')
    P(500, 0, () => {
      seg(g, -90, 6, -90, -230, INK, 12);
      seg(g, 90, 6, 90, -230, INK, 12);
      seg(g, -90, 6, -90, -230, '#fff6f0', 5);
      seg(g, 90, 6, 90, -230, '#fff6f0', 5);
      for (let i = 0; i < 12; i++)
        for (const j of [0, 1]) rr(g, -90 + i * 15, -256 + j * 15, 15, 15, 0, (i + j) % 2 ? '#2a1838' : '#fff6f0');
      rr(g, -92, -258, 184, 34, 4, null, INK, 5);
    });
  if (at === 'buoy') {
    P(560, 0, () => {
      seg(g, 0, 6, 0, -390, INK, 5);
      const r = S(t) * 0.05;
      g.save();
      g.translate(0, -400);
      g.rotate(r);
      shape(g, 'M-50 0C-50-30-30-60 0-64C30-60 50-30 50 0C40 24-40 24-50 0Z', '#ff6f59', INK, 6);
      shape(g, 'M-49-8C-30 8 30 8 49-8L46-26C30-12-30-12-46-26Z', '#fff6f0');
      dot(g, 0, -72, 10, '#ffd24a', INK, 5);
      g.restore();
    });
    P(330, 30, () => {
      shape(g, 'M-130 20C-150-50-90-130-10-128C80-130 140-50 124 20Z', '#8a95b0', INK, 6);
      for (const [x, y] of [
        [-84, -56],
        [-52, -92],
        [-10, -110],
        [36, -104],
        [76, -72],
        [-20, -66],
        [44, -48],
        [-72, -14],
        [96, -26],
      ]) {
        shape(g, `M${x - 20} ${y + 14}L${x - 9} ${y - 12}H${x + 9}L${x + 20} ${y + 14}Z`, '#fff0d6', INK, 4);
        oval(g, x, y - 12, 9, 4, '#6b5a78', INK, 3);
      }
    });
  }
  if (at === 'market')
    P(500, 0, () => {
      seg(g, -170, 6, -170, -210, INK, 14);
      seg(g, 170, 6, 170, -210, INK, 14);
      seg(g, -170, 6, -170, -210, '#b98a5a', 7);
      seg(g, 170, 6, 170, -210, '#b98a5a', 7);
      rr(g, -190, -92, 380, 96, 8, '#c98f5c', INK, 6);
      rr(g, -204, -108, 408, 24, 8, '#e0ae78', INK, 6);
      for (let i = 0; i < 8; i++)
        shape(
          g,
          `M${-208 + i * 52}-270H${-156 + i * 52}V-206Q${-182 + i * 52}-176 ${-208 + i * 52}-206Z`,
          i % 2 ? '#fff6f0' : '#ff6f59',
          INK,
          5,
        );
      // clams, and one of them looks back
      for (const [x, y, q] of [
        [-140, -110, 0],
        [-84, -112, 1],
        [-28, -110, 0],
        [30, -110, 0],
        [92, -110, 0],
      ]) {
        g.save();
        g.translate(x, y);
        shape(g, 'M-26 0C-26-22-10-30 0-30S26-22 26 0Z', q ? '#b8c26a' : '#ffd9bf', INK, 4);
        shape(g, 'M0-28V-2M-12-24L-8-2M12-24L8-2', null, q ? '#8a9440' : '#c98a6a', 3);
        if (q) {
          for (let i = 0; i < 2; i++) {
            const u = (t * 0.4 + i * 0.5) % 1;
            shape(g, `M${-8 + i * 16} ${-38 - u * 40}q8-8 0-16q-8-8 0-16`, null, '#8fae3a', 4);
          }
        }
        g.restore();
      }
      rr(g, -33, -182, 66, 46, 8, '#fff6f0', INK, 4);
      g.fillStyle = INK;
      g.textAlign = 'center';
      g.font = '700 17px Andika, sans-serif';
      g.fillText('Half', 0, -162);
      g.fillText('price', 0, -144);
    });
  if (at === 'meadow') {
    const C1 = ['#ff8fb0', '#ffd24a', '#b58af0', '#ff9f5a', '#7fd0ff'];
    for (let i = 0; i < 17; i++)
      P(20 + i * 60, (i * 23) % 46, () => {
        const h = 70 + ((i * 41) % 90),
          b = S(t * 0.9 + i) * 10;
        g.strokeStyle = '#2f8a5a';
        g.lineWidth = 8;
        g.beginPath();
        g.moveTo(0, 4);
        g.quadraticCurveTo(b * 0.3, -h * 0.6, b, -h);
        g.stroke();
        for (let j = 0; j < 7; j++) dot(g, b + Math.cos(j * 0.9) * 17, -h + S(j * 0.9) * 17, 10, C1[i % 5], INK, 3);
        dot(g, b, -h, 10, '#fff0b8', INK, 3);
      });
    for (let i = 0; i < 26; i++) {
      const u = (t * 0.05 + i * 0.137) % 1;
      dot(g, (W * ((i * 41) % 100)) / 100 + S(t * 0.6 + i) * 26, fl - u * fl * 0.95, (2.4 + (i % 3)) * k, '#ffe27a');
    }
  }
  if (at === 'deep')
    P(560, 16, () => {
      // what is left of a very old whale
      for (let i = 0; i < 6; i++)
        shape(
          g,
          `M${-150 + i * 46} 10Q${-176 + i * 46} ${-128 + Math.abs(i - 2) * 18} ${-104 + i * 46} ${-140 + Math.abs(i - 2) * 20}`,
          null,
          INK,
          19,
        );
      for (let i = 0; i < 6; i++)
        shape(
          g,
          `M${-150 + i * 46} 10Q${-176 + i * 46} ${-128 + Math.abs(i - 2) * 18} ${-104 + i * 46} ${-140 + Math.abs(i - 2) * 20}`,
          null,
          '#d8d3c4',
          10,
        );
      seg(g, 290, 8, 290, -120, INK, 11);
      seg(g, 290, 8, 290, -120, '#b98a5a', 5);
      rr(g, 214, -176, 152, 62, 8, '#e0ae78', INK, 5);
      g.fillStyle = INK;
      g.textAlign = 'center';
      g.font = '700 21px Andika, sans-serif';
      g.fillText('No air', 290, -150);
      g.fillText('from here on', 290, -126);
    });
  if (at === 'start' || at === 'finish')
    P(500, 0, () => {
      const done = at === 'finish';
      seg(g, -210, 6, -210, -400, INK, 15);
      seg(g, 210, 6, 210, -400, INK, 15);
      seg(g, -210, 6, -210, -400, '#fff6f0', 7);
      seg(g, 210, 6, 210, -400, '#fff6f0', 7);
      shape(g, `M-222-436Q0 ${-420 + S(t) * 5} 222-436V-370Q0 ${-352 + S(t) * 5}-222-370Z`, done ? '#ffd24a' : '#ff6f59', INK, 6);
      g.fillStyle = done ? INK : '#fff6f0';
      g.textAlign = 'center';
      g.font = '800 32px Andika, sans-serif';
      g.fillText(done ? 'You made it!' : 'The Great Crossing', 0, -382);
      for (let i = 0; i < 14; i++) {
        const x = -208 + i * 32;
        shape(g, `M${x - 11}-352h22l-11 ${22 + S(t * 3 + i) * 3}Z`, ['#7fe0c3', '#ffd24a', '#b58af0'][i % 3], INK, 3);
      }
      if (done)
        for (let i = 0; i < 30; i++) {
          const u = (t * 0.16 + i * 0.173) % 1;
          dot(g, -260 + ((i * 97) % 520) + S(t + i) * 14, -450 + u * 450, 5, ['#ff6f59', '#ffd24a', '#57c9b0', '#b58af0'][i % 4]);
        }
    });
  if (at === 'vents')
    P(330, 10, () => {
      for (let i = 0; i < 24; i++) {
        const a = -Math.PI * (i / 23);
        seg(g, 0, 0, Math.cos(a) * 98, S(a) * 92, INK, 9);
        seg(g, 0, 0, Math.cos(a) * 95, S(a) * 89, '#a06be0', 4);
      }
      g.beginPath();
      g.arc(0, 6, 58, Math.PI, TAU);
      g.closePath();
      g.fillStyle = '#6a3fa8';
      g.fill();
      g.strokeStyle = INK;
      g.lineWidth = 6;
      g.stroke();
    });
}
