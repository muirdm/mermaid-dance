// What it looks like outside, for the talking before a day.
import { INK, TAU, dot, oval, rr, shape, seg, poly } from '../two/look.js';
import { playerLook, Merfolk } from '../js/rig.js';
const S = Math.sin;
export const DASH = { skin: 4, hair: 8, tail: 7, style: 9, pattern: 6, fin: 1, eyes: 1 };
export const dash = (mood = 'smile') => new Merfolk({ ...playerLook(DASH), necklace: false, sash: '#fff0b8' }, { mood, flip: true });
const coral = (g, x, y, h, c, n) => {
  g.strokeStyle = INK;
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
    C = { reef: ['#8fe3e6', '#2f9ab8'], buoy: ['#a5ecec', '#3aa5c0'], vents: ['#4f6fa8', '#2a2f66'] }[at];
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
  const sand = at === 'vents' ? ['#6d4f73', '#4a3557'] : ['#fbdca6', '#e5b877'];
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
  if (at !== 'vents') {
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
