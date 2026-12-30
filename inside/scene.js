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
    }[at];
  sky.addColorStop(0, C[0]);
  sky.addColorStop(1, C[1]);
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  const k = Math.max(H / 600, W / 1500),
    fl = H - 110 * k * (H < 460 ? 1.25 : 1);
  // light from above
  g.globalAlpha = at === 'vents' ? 0.07 : 0.16;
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
  const sand = { vents: ['#6d4f73', '#4a3557'], deep: ['#59606e', '#3d4351'] }[at] || ['#fbdca6', '#e5b877'];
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
  if (at !== 'vents' && at !== 'deep') {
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
