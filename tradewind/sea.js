// Out at sea: the pictures of what happens, and the fight.
import { INK as K, TAU, dot, oval, rr, shape, seg, poly } from '../two/look.js';
import { ship } from './scenes.js';
import { svgOf } from './goods.js';
const S = Math.sin;
const imgs = {};
const thing = (g, id, x, y, size, rot = 0) => {
  let i = imgs[id];
  if (!i) {
    i = imgs[id] = new Image();
    i.src = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="200" height="200">${svgOf(id)}</svg>`)}`;
  }
  if (!i.complete || !i.naturalWidth) return;
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.drawImage(i, -size / 2, -size / 2, size, size);
  g.restore();
};
const wave = (g, W, y, H, c, amp, len, ph) => {
  g.beginPath();
  g.moveTo(-10, H + 10);
  for (let x = -10; x <= W + 20; x += 14) g.lineTo(x, y + S(x / len + ph) * amp + S(x / (len * 0.43) - ph * 1.3) * amp * 0.35);
  g.lineTo(W + 10, H + 10);
  g.closePath();
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = '#ffffff40';
  g.lineWidth = 3;
  g.stroke();
};
const SKY = {
  storm: ['#3a4560', '#7a7a90'],
  pirates: ['#8a5a8a', '#ffb07a'],
  stars: ['#1f2450', '#4a4a8a'],
  glow: ['#141a40', '#2a3a70'],
  ice: ['#b8c8d8', '#e8eef4'],
  calm: ['#8fdcea', '#fff0d0'],
};
// kind: the picture of an event. n: which ship.
export function moment(g, W, H, kind, t, n, flag, reef = [], pal = null) {
  const [a, b] = SKY[kind] || ['#7fd0ea', '#ffe6cc'],
    sky = g.createLinearGradient(0, 0, 0, H * 0.7),
    k = H / (H < 150 ? [190, 245, 270, 290][n] : 300), // the masts have to fit in
    y = H * 0.68,
    rough = kind === 'storm' ? 1 : kind === 'calm' ? 0.02 : 0.28,
    X = W * (['ship', 'pirates', 'dolphin', 'fish', 'barrel', 'bottle', 'ice', 'nautilus', 'levi'].includes(kind) ? 0.27 : 0.5);
  sky.addColorStop(0, a);
  sky.addColorStop(1, b);
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  if (kind === 'stars' || kind === 'glow')
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = 0.5 + 0.5 * S(t * 2 + i * 7);
      dot(g, (i * 97.3) % W, (i * 53.7) % (H * 0.6), 1.4 + (i % 3), '#fff6d0');
    }
  g.globalAlpha = 1;
  if (kind === 'storm') {
    for (let i = 0; i < 7; i++) {
      oval(g, (((i * W) / 6 + t * 12) % (W + 200)) - 90, 26 * k + (i % 2) * 20 * k, 110 * k, 34 * k, i % 2 ? '#4a5570' : '#5a6480');
    }
    if (S(t * 2.3) > 0.93)
      poly(
        g,
        [W * 0.76, 40 * k, W * 0.72, 100 * k, W * 0.75, 100 * k, W * 0.7, 170 * k, W * 0.8, 86 * k, W * 0.765, 86 * k, W * 0.79, 40 * k],
        '#fff3a0',
      );
  } else if (!['stars', 'glow', 'ice'].includes(kind)) dot(g, W * 0.86, 56 * k, 26 * k, '#fff0a8');
  if (kind === 'ice') {
    shape(
      g,
      `M${W * 0.56} ${y + 20}L${W * 0.62} ${y - 90 * k}L${W * 0.69} ${y - 60 * k}L${W * 0.76} ${y - 128 * k}L${W * 0.86} ${y - 40 * k}L${W * 0.93} ${y + 20}Z`,
      '#e8faff',
      K,
      4,
    );
    shape(g, `M${W * 0.62} ${y - 90 * k}L${W * 0.64} ${y}M${W * 0.76} ${y - 128 * k}L${W * 0.73} ${y}`, null, '#a8d8ea', 4);
  }
  wave(g, W, y - 12 * k, H, kind === 'glow' ? '#1f3a6a' : kind === 'storm' ? '#3a5a78' : '#3f9fb4', (4 + 20 * rough) * k, 62 * k, t * 1.1);
  const bob = S(t * 1.4) * (3 + 16 * rough) * k,
    rot = S(t * 1.1 + 0.6) * (0.02 + 0.22 * rough);
  if (kind === 'pirates' || kind === 'ship') {
    ship(g, W * 0.76, y - 2 + S(t * 1.3 + 2) * 4 * k, 0.95 * k, kind === 'pirates' ? Math.max(1, n) : 1, {
      foe: kind === 'pirates',
      flip: true,
      t,
      guns: kind === 'pirates' ? 5 : 0,
      rot: -S(t + 1) * 0.05,
      flag: '#5fb0e0',
    });
  }
  ship(g, X, y + bob, 1.2 * k, n, { t, rot, sails: kind === 'storm' || kind === 'calm' ? 0.35 : 1, flag });
  if (kind === 'glow')
    for (let i = 0; i < 40; i++) {
      g.globalAlpha = 0.5 + 0.5 * S(t * 3 + i * 5);
      dot(g, (i * 61.7 + t * 10) % W, y + 6 + ((i * 37) % (H * 0.3)), 2.5 + (i % 3), '#6ff0ff');
    }
  g.globalAlpha = 1;
  wave(
    g,
    W,
    y + 18 * k,
    H,
    kind === 'glow' ? '#182f5c' : kind === 'storm' ? '#2f4a68' : '#2f8ba4',
    (4 + 16 * rough) * k,
    80 * k,
    -t * 1.3 + 2,
  );
  const at = [W * 0.72, y + 26 * k + S(t * 1.8) * 5 * k];
  // whoever rides along swims next to the ship
  if (pal) reef.forEach((q, i) => pal.fitted(g, q.k, X - (150 + i * 74) * k, y + (34 + S(t * 1.7 + i) * 7) * k, 72 * k, { t, odd: q.odd }));
  if (pal && kind === 'levi') pal.fitted(g, 'leviathumb', at[0], at[1] + 14 * k, 120 * k, { t, face: -1 });
  if (pal && kind === 'nautilus') pal.fitted(g, 'nautilost', at[0], at[1] + 26 * k, 130 * k, { t, mood: 'wow', face: -1 });
  if (kind === 'barrel') thing(g, 'food', ...at, 74 * k, 0.5 + S(t) * 0.2);
  if (kind === 'bottle') {
    g.save();
    g.translate(...at);
    g.rotate(-0.5 + S(t) * 0.15);
    g.scale(k, k);
    rr(g, -34, -14, 58, 28, 12, '#a8e8d0', K, 4);
    rr(g, 22, -7, 22, 14, 3, '#a8e8d0', K, 4);
    rr(g, 42, -6, 9, 12, 2, '#c98a4e', K, 3);
    rr(g, -22, -8, 34, 16, 3, '#fff6e0', K, 2.5);
    g.restore();
  }
  if (kind === 'dolphin' || kind === 'fish')
    for (let i = 0; i < (kind === 'fish' ? 9 : 3); i++) {
      const u = (t * 0.5 + i * 0.31) % 1,
        x = W * (0.56 + ((i * 0.17) % 0.4)) + u * 60 * k,
        v = y + 30 * k - S(u * Math.PI) * (kind === 'fish' ? 60 : 92) * k;
      if (u > 0.94) continue;
      g.save();
      g.translate(x, v);
      g.rotate((u - 0.5) * 1.9);
      const q = (kind === 'fish' ? 0.5 : 1) * k;
      g.scale(q, q);
      if (kind === 'fish') shape(g, 'M-34 0Q0 -22 30 0Q0 22 -34 0L-50 -14V14Z', '#dfe8f4', K, 5);
      else {
        shape(g, 'M-46 8Q-20 -30 24 -20Q44 -16 58 -4Q44 4 30 4Q0 20 -46 8L-66 20L-58 2L-66 -12Z', '#7a9ac0', K, 4);
        shape(g, 'M-8 -22Q-14 -40 -28 -42Q-20 -28 -22 -18Z', '#7a9ac0', K, 4);
        dot(g, 32, -9, 3, K);
      }
      g.restore();
    }
  const mid = [W * 0.8, H * 0.3];
  if (kind === 'rat') {
    g.save();
    g.translate(W * 0.78, H * 0.46);
    g.scale(k * 1.1, k * 1.1);
    oval(g, 0, 0, 74, 60, '#fff6e8', K, 5);
    shape(g, 'M-40 18Q-44 -14 -6 -18Q28 -22 40 2Q34 18 14 20Z', '#8a7a8a', K, 4);
    dot(g, 8, -20, 11, '#c9a0b0', K, 4);
    dot(g, 24, -4, 3, K);
    shape(g, 'M-40 16Q-62 10 -50 -14', null, '#c9a0b0', 5);
    g.restore();
  }
  const badge = { cat: 'cat', sick: 'doctor', worm: 'planks', empty: 'food', guest: 'guest', party: 'cook' }[kind];
  if (badge) {
    dot(g, mid[0], mid[1] + 10 * k, 58 * k, '#fff6e8', K, 5);
    thing(g, badge, mid[0], mid[1] + 10 * k + S(t * 3) * 2, 84 * k);
    if (kind === 'empty') shape(g, `M${mid[0] - 40 * k} ${mid[1] - 26 * k}L${mid[0] + 40 * k} ${mid[1] + 48 * k}`, null, '#e8364f', 9 * k);
  }
  if (kind === 'storm') {
    g.strokeStyle = '#ffffff50';
    g.lineWidth = 2;
    g.beginPath();
    for (let i = 0; i < 70; i++) {
      const x = (i * 47 + t * 260) % (W + 60),
        v = (i * 83 + t * 700) % H;
      g.moveTo(x, v);
      g.lineTo(x - 7, v + 22);
    }
    g.stroke();
  }
}

/* ---------- the fight ---------- */
// How heights on the other ship become pixels.
export function battle(g, W, H, f, t, me, fx) {
  const k = Math.min(H / 330, W / (W < H ? 520 : 620)),
    y = H * 0.74,
    mx = W * (W < 560 ? 0.2 : 0.22),
    fxX = W * (W < 560 ? 0.76 : 0.75),
    U = 1.55 * k, // one unit of height
    boss = f.foe.boss,
    sky = g.createLinearGradient(0, 0, 0, y);
  sky.addColorStop(0, '#7a5a9a');
  sky.addColorStop(0.6, '#ff9a7a');
  sky.addColorStop(1, '#ffd9a0');
  g.fillStyle = sky;
  g.fillRect(0, 0, W, H);
  dot(g, W * 0.5, y - 30 * k, 46 * k, '#fff0b0');
  wave(g, W, y - 10 * k, H, '#5a7aa0', 7 * k, 70 * k, t * 0.9);
  const roll = Math.cos(t * f.wave * 1.35 + f.ph) * 0.07,
    base = y + 4 * k,
    fy = base - f.bob() * U,
    turned = f.me.turn,
    n2 = boss ? 3 : Math.min(3, Math.max(0, f.foe.lv));
  // the other one
  g.save();
  if (f.over === 'won') g.globalAlpha = 1;
  ship(g, fxX, fy, (boss ? 1.25 : 1.35) * k * [1.15, 1, 0.92, 0.8][n2], n2, {
    foe: true,
    flip: true,
    t,
    guns: f.foe.guns,
    open: f.foe.warn,
    rot: S(t * 1.1 + 2) * 0.04,
    sails: 0.25 + 0.75 * Math.max(0, f.foe.sail / 100),
  });
  g.restore();
  // hers. Turned away, she gets narrow.
  g.save();
  g.translate(mx, base - S(t * 1.2) * 3 * k);
  g.scale(1 - 0.72 * turned, 1);
  ship(g, 0, 0, 1.35 * k * [1.15, 1, 0.92, 0.8][me.n], me.n, { t, guns: f.me.guns, open: f.me.load >= 1, rot: roll, flag: me.flag });
  g.restore();
  const gun = [mx + 40 * k, base - 18 * k],
    hitY = (v) => base - v * U - 6 * k;
  // where a shot would go right now
  if (!f.over && turned < 0.3) {
    const v = f.aim(),
      yy = hitY(v),
      ok = f.ready,
      px = fxX - 34 * k;
    if (!f.smoke()) {
      g.setLineDash([3, 9]);
      g.strokeStyle = ok ? '#fff' : '#ffffff70';
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(...gun);
      g.quadraticCurveTo((gun[0] + px) / 2, Math.min(gun[1], yy) - 66 * k, px, yy);
      g.stroke();
      g.setLineDash([]);
      dot(g, px, yy, 11 * k, ok ? '#ffe45e' : '#ffffff60', K, 3);
      dot(g, px, yy, 3.4 * k, K);
    }
  }
  if (f.smoke())
    for (let i = 0; i < 9; i++)
      dot(g, fxX + S(i * 2.1 + t * 0.6) * 90 * k, y - 60 * k + Math.cos(i * 1.7 + t * 0.5) * 60 * k, 44 * k, '#cfc4d8d8');
  for (const s of f.shots) {
    if (s.t < 0 || s.t >= 1) continue;
    const u = s.t,
      a = s.mine ? gun : [fxX - 40 * k, fy - 18 * k],
      b = s.mine ? [fxX - 34 * k, hitY(s.y)] : [mx + (s.n % 3) * 16 * k, base - s.y * U],
      q = [(a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 66 * k],
      x = (1 - u) ** 2 * a[0] + 2 * u * (1 - u) * q[0] + u * u * b[0],
      v = (1 - u) ** 2 * a[1] + 2 * u * (1 - u) * q[1] + u * u * b[1];
    dot(g, x, v, 6.5 * k, K);
  }
  wave(g, W, y + 16 * k, H, '#3f5f88', 8 * k, 90 * k, -t * 1.1 + 1);
  for (const e of fx) {
    const u = e.t / 0.7;
    if (u >= 1) continue;
    const x = e.mine ? fxX - 34 * k + (e.dx || 0) : mx + (e.dx || 0),
      v = e.mine ? hitY(e.y) : base - e.y * U;
    g.globalAlpha = 1 - u;
    if (e.k === 'miss' || e.k === 'splash')
      for (let i = 0; i < 5; i++)
        dot(g, x + (i - 2) * 9 * k * (1 + u), base + 10 * k - S(u * 3.1) * (44 - Math.abs(i - 2) * 11) * k, 6 * k, '#e8f8ff');
    else if (e.k === 'puff')
      dot(g, (e.mine ? gun[0] : fxX - 44 * k) + u * 20 * k, (e.mine ? gun[1] : fy - 18 * k) - u * 10, (9 + u * 26) * k, '#f4f0f8');
    else
      for (let i = 0; i < 7; i++) {
        const a = i * 0.9 + e.y;
        seg(
          g,
          x + Math.cos(a) * u * 44 * k,
          v + S(a) * u * 40 * k + u * u * 30 * k,
          x + Math.cos(a) * u * 44 * k + 9 * k,
          v + S(a) * u * 40 * k + u * u * 30 * k + 5 * k,
          e.k === 'sail' ? '#fff6e8' : '#c98a4e',
          6 * k,
        );
      }
    g.globalAlpha = 1;
  }
  return { fxX, fy, mx, base, k, U };
}
export { TAU };
