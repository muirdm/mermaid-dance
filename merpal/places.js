// What the region looks like. One square is 100 units wide. The ground is one big picture; whatever stands on it is drawn on top, from the back to the front.
import { INK, mk, rr, dot, oval, shape, poly, seg, glow, at, star, dice, cog } from '../two/look.js';
import { pal } from './pals.js';
import { folk } from './folk.js';
import { TYPES } from './dex.js';
import { cell } from './region.js';
import { BEHIND, FIELD2, GATE, LOOKS2, LUMP, THING2 } from './places2.js';
const S = Math.sin,
  C = Math.cos,
  P2 = (s) => new Path2D(s);
// floor, floor2: the ground and its spots. top, front, rim: rocks. deep, foam: water that is too deep. plank: anything made of wood. tuft: grass.
export const LOOKS = {
  sand: {
    floor: '#f5dda6',
    floor2: '#ebcb8a',
    top: '#8d84bd',
    front: '#5f568f',
    rim: '#aba3d6',
    deep: '#2f7fb8',
    foam: '#8fd8ea',
    plank: '#d39a5c',
    tuft: ['#5fb98a', '#3f9670'],
    tuft2: ['#3f9a78', '#276f58'],
    bg: '#5f568f',
  },
  kelp: {
    floor: '#c9cf8a',
    floor2: '#b3bd72',
    top: '#5f8a6a',
    front: '#3f6650',
    rim: '#7fae84',
    deep: '#2a6f7a',
    foam: '#7fd0c0',
    plank: '#a87a4a',
    tuft: ['#79b84a', '#558f30'],
    tuft2: ['#3f8f4a', '#256a35'],
    bg: '#3f6650',
    kelp: ['#4a9a4a', '#2f7a3f', '#6fb84f'],
  },
  pools: {
    floor: '#f7e6bf',
    floor2: '#ecd4a0',
    top: '#c98f7a',
    front: '#965f58',
    rim: '#e8b39a',
    deep: '#2f86c4',
    foam: '#a5e4f0',
    plank: '#d39a5c',
    tuft: ['#7fc47a', '#56a05c'],
    tuft2: ['#e88fb0', '#b85c86'],
    bg: '#965f58',
  },
  fort: {
    floor: '#c9955c',
    floor2: '#b5804a',
    top: '#6b4a3a',
    front: '#4a3028',
    rim: '#8a6450',
    deep: '#2f6f9a',
    foam: '#8fd0e0',
    plank: '#e0b878',
    tuft: ['#8fae5a', '#6b8a3c'],
    tuft2: ['#6b8a3c', '#4a6828'],
    bg: '#4a3028',
    wood: 1,
  },
  wreck: {
    floor: '#9fb8ae',
    floor2: '#8aa59c',
    top: '#56707a',
    front: '#3a4f5a',
    rim: '#72909a',
    deep: '#234a66',
    foam: '#6fa8b8',
    plank: '#a8805c',
    tuft: ['#5fa08f', '#3f7a70'],
    tuft2: ['#7a6aa8', '#544882'],
    bg: '#3a4f5a',
  },
  dim: {
    floor: '#4d5890',
    floor2: '#434d80',
    top: '#2c2f5c',
    front: '#1c1d40',
    rim: '#414682',
    deep: '#14153a',
    foam: '#4a5aa0',
    plank: '#6a5a7a',
    tuft: ['#4f9aa8', '#357585'],
    tuft2: ['#9a6fd0', '#6d489c'],
    bg: '#1c1d40',
  },
  ship: {
    floor: '#d9a86a',
    floor2: '#c4914f',
    top: '#6b4a3a',
    front: '#4a3028',
    rim: '#8a6450',
    deep: '#2a4a78',
    foam: '#7fa8d0',
    plank: '#d9a86a',
    tuft: ['#8fae5a', '#6b8a3c'],
    tuft2: ['#6b8a3c', '#4a6828'],
    bg: '#2a4a78',
    sea: 1,
  },
  storm: {
    floor: '#a9b9dc',
    floor2: '#97a8d0',
    top: '#5a6aa0',
    front: '#3f4c80',
    rim: '#7a8ac0',
    deep: '#2b3566',
    foam: '#7f90c8',
    plank: '#d9a86a',
    tuft: ['#8fae5a', '#6b8a3c'],
    tuft2: ['#6b8a3c', '#4a6828'],
    bg: '#2b3566',
    sea: 1,
  },
};
Object.assign(LOOKS, LOOKS2);
const noise = (x, y, k = 0) => {
  let n = Math.imul(x + 31 + k * 17, 374761393) ^ Math.imul(y + 57, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
};

/* ---------- the ground ---------- */
export function ground(a, k, tide) {
  const L = LOOKS[a.theme],
    c = mk(a.w * 100 * k, a.h * 100 * k),
    g = c.getContext('2d');
  g.scale(k, k);
  const W = a.w * 100,
    H = a.h * 100,
    at1 = (x, y) => (x < 0 || y < 0 || x >= a.w || y >= a.h ? (L.sea ? '~' : '#') : cell(a, x, y)),
    each = (f) => {
      for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) f(x, y, at1(x, y));
    };
  g.fillStyle = L.floor;
  g.fillRect(0, 0, W, H);
  const rnd = dice(a.id.length * 97 + a.w);
  // Spots, ripples and small things on the floor.
  if (L.wood) {
    for (let y = 0; y < H; y += 50) {
      g.fillStyle = (y / 50) % 2 ? L.floor2 : L.floor;
      g.fillRect(0, y, W, 50);
      g.fillStyle = '#0000001c';
      g.fillRect(0, y + 47, W, 3);
      for (let x = ((y / 50) % 3) * 110; x < W; x += 330) g.fillRect(x, y, 3, 50);
    }
  } else if (L.tile) {
    each((x, y) => {
      g.fillStyle = L.tile[(x + y) & 1];
      g.fillRect(x * 100, y * 100, 100, 100);
      g.fillStyle = '#ffffff14';
      g.fillRect(x * 100 + 6, y * 100 + 6, 88, 5);
    });
    if (L.stars) for (let i = 0; i < 70; i++) star(g, rnd() * W, rnd() * H, 5 + rnd() * 6, '#ffe9a866', null, 5, 0.45);
  } else {
    for (let i = 0; i < a.w * a.h * 0.7; i++) {
      const x = rnd() * W,
        y = rnd() * H;
      g.globalAlpha = 0.6;
      oval(g, x, y, 34 + rnd() * 60, 14 + rnd() * 22, L.floor2);
    }
    g.globalAlpha = 0.5;
    for (let i = 0; i < a.w * a.h * 0.55; i++) {
      const x = rnd() * W,
        y = rnd() * H,
        w = 14 + rnd() * 18;
      shape(g, P2(`M${x} ${y}q${w / 2} -8 ${w} 0t${w} 0`), null, L.floor2, 4);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < a.w * a.h * 0.2; i++) {
      const x = rnd() * W,
        y = rnd() * H,
        z = rnd();
      if (z < 0.35 || L.lump) dot(g, x, y, 3 + rnd() * 4, z < 0.35 ? '#ffffff66' : '#00000018');
      else if (z < 0.5)
        at(
          g,
          x,
          y,
          () => shape(g, 'M0 8C-13 6-14-8 0-12C14-8 13 6 0 8ZM0 8V-10M0 8L-7-7M0 8L7-7', '#fff4e0', '#0000002e', 2.5),
          rnd() * 6,
          0.9,
        );
      else if (z < 0.58) star(g, x, y, 11, '#ff9f7a', '#00000030', 5, 0.55, rnd() * 6);
    }
  }
  // A big shape made of squares with round corners.
  const blob = (test, grow, fill, up = 0) => {
    g.fillStyle = fill;
    each((x, y, q) => {
      if (!test(x, y, q)) return;
      const l = test(x - 1, y, at1(x - 1, y)),
        r = test(x + 1, y, at1(x + 1, y)),
        t = test(x, y - 1, at1(x, y - 1)),
        b = test(x, y + 1, at1(x, y + 1)),
        R = (p, q2) => (p || q2 ? 0 : 34 + grow * 0.6);
      g.beginPath();
      g.roundRect(
        x * 100 - (l ? 1 : grow),
        y * 100 - (t ? 1 : grow),
        100 + (l ? 1 : grow) + (r ? 1 : grow),
        100 + (t ? 1 : grow) + (b ? 1 : grow - up),
        [R(l, t), R(r, t), R(r, b), R(l, b)],
      );
      g.fill();
    });
  };
  if (L.cogs)
    for (let i = 0; i < 9; i++) {
      const R1 = 90 + rnd() * 150,
        x = W * (0.15 + rnd() * 0.7),
        y = H * (0.3 + rnd() * 0.6);
      g.globalAlpha = 0.5;
      cog(g, x, y, R1, L.cogs, null, rnd() * 3, 14);
      dot(g, x, y, R1 * 0.62, L.tile[0]);
      dot(g, x, y, R1 * 0.2, L.cogs);
      g.globalAlpha = 1;
    }
  // A long carpet, from the door to whoever is waiting at the other end.
  if (L.rug) {
    const m = Math.floor(a.w / 2),
      on = (x, y, q) => Math.abs(x - m) < 2 && q !== '#';
    blob(on, 0, INK);
    blob(on, -6, L.rug);
    blob(on, -18, '#ffd23f');
    blob(on, -23, L.rug);
  }
  // Rings in the sand, where the show is.
  if (L.ring)
    for (const [r, c] of [
      [560, '#c0394f'],
      [530, '#ffd23f'],
      [505, L.floor],
      [250, L.floor2],
    ])
      oval(g, W / 2, H * 0.44, r * 1.25, r * 0.86, c, r > 500 ? INK : null, 5);
  const ice = (x, y, q) => q === '_' || q === '*';
  if (L.ice) {
    blob(ice, 7, '#7fb0dc');
    blob(ice, 0, L.ice[0]);
    g.save();
    g.globalAlpha = 0.8;
    each((x, y, q) => {
      if (!ice(x, y, q)) return;
      const n = noise(x, y);
      if (n < 0.5) seg(g, x * 100 + 20 + n * 50, y * 100 + 70, x * 100 + 55 + n * 50, y * 100 + 30, L.ice[2], 7);
      if (n > 0.7) seg(g, x * 100 + 30, y * 100 + 30 + n * 20, x * 100 + 62, y * 100 + 48 + n * 20, L.ice[1], 4);
    });
    g.restore();
  }
  const deep = (x, y, q) => q === '~',
    chan = (x, y, q) => q === 'w' || q === 'b' || (q === 'x' && a.id === 'flats');
  if (a.flip) {
    // Iron bars in the floor, with a pipe under them. What color they are says which valve belongs to them.
    each((x, y, q) => {
      if (q !== 'w' && q !== 'b') return;
      rr(g, x * 100 + 3, y * 100 + 3, 94, 94, 10, q === 'w' ? '#5fa8e0' : '#e8604f', INK, 5);
      rr(g, x * 100 + 14, y * 100 + 14, 72, 72, 6, '#2a2030', INK, 4);
      for (let i = 0; i < 4; i++) seg(g, x * 100 + 24 + i * 17, y * 100 + 18, x * 100 + 24 + i * 17, y * 100 + 82, '#8f9db0', 7);
    });
  } else if (a.rows.some((r) => /[wb]/.test(r))) {
    if (tide) {
      blob(chan, 4, L.foam);
      blob(chan, -8, L.deep);
    } else {
      blob(chan, 2, '#e2c88f');
      blob(chan, -10, '#d6b97c');
      g.globalAlpha = 0.75;
      each((x, y, q) => {
        if (chan(x, y, q) && noise(x, y) < 0.6) oval(g, x * 100 + 50, y * 100 + 56, 34, 17, '#8fd0e0');
      });
      g.globalAlpha = 1;
    }
  }
  blob(deep, 9, L.foam);
  blob(deep, -4, L.deep);
  g.save();
  g.globalAlpha = 0.35;
  each((x, y, q) => {
    if (q !== '~' || noise(x, y) > 0.55) return;
    const X = x * 100 + 20 + noise(x, y, 1) * 30,
      Y = y * 100 + 30 + noise(x, y, 2) * 40;
    shape(g, P2(`M${X} ${Y}q14 -10 28 0t28 0`), null, L.foam, 4.5);
  });
  g.restore();
  // Wooden boards.
  const wood = (x, y, q) =>
    q === '=' || (L.sea && a.theme === 'ship' && /[KroE9]/.test(q) && q !== 'E') || (q === 'f' && a.id === 'wrecks');
  blob(wood, 9, INK);
  blob(wood, 3, a.theme === 'ship' ? '#8f6238' : '#7a5238');
  blob(wood, 0, L.plank);
  g.save();
  g.globalAlpha = 0.33;
  each((x, y, q) => {
    if (!wood(x, y, q)) return;
    for (let i = 0; i < 3; i++) seg(g, x * 100, y * 100 + 33 * i + 8, x * 100 + 100, y * 100 + 33 * i + 8, '#5a3a24', 3);
    const h = 8 + Math.floor(noise(x, y) * 3) * 33;
    seg(g, x * 100 + 30 + noise(x, y, 3) * 50, y * 100 + h, x * 100 + 30 + noise(x, y, 3) * 50, y * 100 + h + 33, '#5a3a24', 3);
    if (a.theme === 'wreck' && noise(x, y, 4) < 0.22) {
      g.globalAlpha = 1;
      shape(g, P2(`M${x * 100 + 22} ${y * 100 + 40}l22 -18l18 10l20 2l-10 22l-28 8z`), '#2d3f4a', INK, 4);
      g.globalAlpha = 0.33;
    }
  });
  g.restore();
  // What is left of the coaster: rails, wherever there are boards.
  if (a.id === 'coaster')
    each((x, y, q) => {
      if (q !== '=') return;
      const X = x * 100 + 50,
        Y = y * 100 + 50;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        if (at1(x + dx, y + dy) !== '=') continue;
        for (const d of [-20, 20]) {
          seg(g, X + dy * d, Y + dx * d, X + dx * 50 + dy * d, Y + dy * 50 + dx * d, INK, 13);
          seg(g, X + dy * d, Y + dx * d, X + dx * 50 + dy * d, Y + dy * 50 + dx * d, '#ffd23f', 6);
        }
      }
    });
  if (a.theme === 'storm') {
    g.save();
    g.globalAlpha = 0.5;
    for (let i = 0; i < 4; i++) {
      g.strokeStyle = '#e2eafc';
      g.lineWidth = 12;
      g.beginPath();
      g.ellipse(850, 450, 190 + i * 150, 120 + i * 95, 0, i, i + 4.4);
      g.stroke();
    }
    g.restore();
  }
  // Rocks. The front is what faces her.
  const rock = (x, y, q) => q === '#';
  blob(rock, 6, INK);
  blob(rock, 1, L.front);
  g.fillStyle = L.top;
  each((x, y, q) => {
    if (q !== '#') return;
    const b = rock(x, y + 1, at1(x, y + 1)),
      l = rock(x - 1, y, at1(x - 1, y)),
      r = rock(x + 1, y, at1(x + 1, y)),
      t = rock(x, y - 1, at1(x, y - 1)),
      R = (p, q2) => (p || q2 ? 0 : 32);
    g.beginPath();
    g.roundRect(x * 100 - 1, y * 100 - 1, 102, b ? 102 : 66, [R(l, t), R(r, t), b ? R(r, b) : 26, b ? R(l, b) : 26]);
    g.fill();
  });
  each((x, y, q) => {
    if (q !== '#') return;
    const n = noise(x, y, 5),
      X = x * 100,
      Y = y * 100,
      b = rock(x, y + 1, at1(x, y + 1));
    if (L.wood) {
      g.globalAlpha = 0.5;
      seg(g, X + 50, Y + 4, X + 50, Y + (b ? 96 : 60), L.front, 4);
      g.globalAlpha = 1;
      if (!b) {
        seg(g, X + 12, Y + 82, X + 88, Y + 82, '#2f1f1a', 5);
        if (n < 0.3) {
          dot(g, X + 50, Y + 80, 9, '#ffd873', INK, 3);
          glow(g, X + 50, Y + 80, 50, '#ffd873', 0.6);
        }
      }
      return;
    }
    g.globalAlpha = 0.8;
    oval(g, X + 24 + n * 40, Y + 26 + noise(x, y, 6) * 30, 15 + n * 14, 8 + n * 6, L.rim);
    g.globalAlpha = 1;
    if (!b) {
      g.globalAlpha = 0.5;
      seg(g, X + 20 + n * 30, Y + 74, X + 16 + n * 30, Y + 92, '#0004', 5);
      g.globalAlpha = 1;
    }
    if (L.bulbs && !b)
      for (let i = 0; i < 3; i++) {
        const c3 = ['#fff3a8', '#ff9fc0', '#8fe6ff'][(x + i) % 3];
        glow(g, X + 20 + i * 30, Y + 72 + (i % 2) * 7, 26, c3, 0.8);
        dot(g, X + 20 + i * 30, Y + 72 + (i % 2) * 7, 6, c3, INK, 2.5);
      }
    if (L.bricks && !b)
      for (const [u, v, w] of [
        [8, 72, 34],
        [50, 72, 40],
        [26, 84, 44],
      ])
        rr(g, X + u, Y + v, w, 9, 3, L.rim + '99');
    if (n > 0.86 && !L.lump) {
      const c2 = a.theme === 'dim' ? '#7fffe0' : pick(['#ff8fa8', '#ffc04a', '#8fe0c0'], n * 100);
      for (let i = 0; i < 3; i++) {
        const u = X + 34 + i * 16,
          h = 20 + ((i * 7) % 13);
        seg(g, u, Y + 50, u + (i - 1) * 6, Y + 50 - h, INK, 12);
        seg(g, u, Y + 50, u + (i - 1) * 6, Y + 50 - h, c2, 6.5);
      }
      if (a.theme === 'dim') glow(g, X + 50, Y + 34, 60, '#7fffe0', 0.5);
    }
  });
  if (a.theme === 'ship') {
    g.save();
    for (let i = 0; i < 2; i++) {
      const y = 260 + i * 0;
      void y;
    }
    g.restore();
    each((x, y, q) => {
      if (!wood(x, y, q)) return;
      for (const [dx, dy] of [
        [-1, 0],
        [1, 0],
        [0, -1],
      ])
        if (!wood(x + dx, y + dy, at1(x + dx, y + dy)) && at1(x + dx, y + dy) === '~') {
          const X = x * 100 + 50 + dx * 46,
            Y = y * 100 + 50 + dy * 46;
          seg(g, X - (dy ? 50 : 0), Y - (dx ? 50 : 0), X + (dy ? 50 : 0), Y + (dx ? 50 : 0), INK, 17);
          seg(g, X - (dy ? 50 : 0), Y - (dx ? 50 : 0), X + (dy ? 50 : 0), Y + (dx ? 50 : 0), '#8f3f3a', 9);
        }
    });
  }
  each((x, y, q) => {
    if (q === 'b' && !a.flip) {
      const X = x * 100,
        Y = y * 100;
      for (let i = 0; i < 4; i++) rr(g, X + 6, Y + 6 + i * 23, 88, 20, 9, '#d39a5c', INK, 4);
      for (const u of [24, 72]) seg(g, X + u, Y + 8, X + u, Y + 92, '#f2e2b0', 6);
    }
  });
  return c;
}
const pick = (l, n) => l[Math.floor(n) % l.length];
// Where a way out is, there is an arrow of light on the floor.
export function mouth(g, a, q, t, shut) {
  const x = q.cx * 100 + 50,
    y = q.cy * 100 + 50,
    dx = q.cx === 0 ? -1 : q.cx >= a.w - 1 ? 1 : 0,
    dy = dx ? 0 : q.cy === 0 ? -1 : 1;
  g.save();
  g.globalAlpha = shut ? 0.25 : 0.55 + S(t * 3) * 0.2;
  at(
    g,
    x - dx * (12 + S(t * 3) * 7),
    y - dy * (12 + S(t * 3) * 7),
    () => shape(g, 'M-20-26L14 0L-20 26', null, '#fff', 13),
    Math.atan2(dy, dx),
  );
  g.restore();
  if (shut)
    for (const [u, v] of [
      [-26, 8],
      [24, 12],
      [0, -20],
    ])
      at(g, x + u, y + v + 26, () => {
        shape(g, 'M-20-44C-28-20-28-10-20 6H20C28-10 28-20 20-44Z', '#a8703a', INK, 4.5);
        for (const w of [-34, -8]) seg(g, -24, w, 24, w, '#5a6474', 6);
        oval(g, 0, -44, 20, 7, '#c98f55', INK, 4);
      });
}

/* ---------- what grows there ---------- */
const TUFT = {
  tuft(g, c, r, big) {
    for (let i = 0; i < 9; i++) {
      const x = -42 + i * 10.5 + r() * 5,
        h = (big ? 46 : 32) + r() * 20,
        d = (r() - 0.5) * 20;
      shape(
        g,
        P2(`M${x - 7} 0Q${x - 4 + d * 0.3} ${-h * 0.6} ${x + d} ${-h}Q${x + 6 + d * 0.3} ${-h * 0.6} ${x + 7} 0Z`),
        i % 2 ? c[0] : c[1],
        INK,
        3,
      );
    }
  },
};
export class Plants {
  // Everything here is a small picture, made once for each place and size.
  constructor(theme, k) {
    this.k = k;
    const L = LOOKS[theme],
      one = (w, h, f) => {
        const c = mk(w * k, h * k),
          g = c.getContext('2d');
        g.scale(k, k);
        g.translate(w / 2, h - 8);
        f(g);
        return { c, w, h };
      };
    const r = dice(theme.length * 31 + 5);
    this.low = [0, 1, 2].map(() => one(124, 78, (g) => TUFT.tuft(g, L.tuft, r)));
    this.tall = [0, 1, 2].map((i) =>
      one(124, 96, (g) => {
        TUFT.tuft(g, L.tuft2, r, 1);
        if (i !== 1)
          for (let n = 0; n < 2; n++) {
            const x = -26 + n * 44 + i * 6,
              y = -58 - n * 8;
            for (let p = 0; p < 5; p++)
              dot(g, x + C(p * 1.257) * 7, y + S(p * 1.257) * 7, 5.5, theme === 'dim' ? '#b8fff0' : '#fff', INK, 2);
            dot(g, x, y, 4.5, '#ffd23f');
          }
      }),
    );
    const K = L.kelp || ['#4a9a7a', '#2f7a5f', '#6fb88f'];
    this.kelp = [0, 1, 2].map((i) =>
      one(150, 190, (g) => {
        oval(g, 0, -6, 60, 16, '#0003');
        for (let n = 0; n < 5; n++) {
          const x = -44 + n * 22,
            h = 112 + ((n * 37 + i * 29) % 50),
            d = ((n * 13 + i * 7) % 5) - 2,
            c = K[(n + i) % 3];
          shape(
            g,
            P2(
              `M${x - 9} 0C${x - 22 + d * 4} ${-h * 0.35} ${x + 18 + d * 4} ${-h * 0.6} ${x + d * 7} ${-h}C${x + 30 + d * 5} ${-h * 0.6} ${x - 4 + d * 4} ${-h * 0.3} ${x + 12} 0Z`,
            ),
            c,
            INK,
            4,
          );
        }
        if (i === 1)
          for (const [x, y] of [
            [-22, -60],
            [18, -84],
            [30, -40],
          ])
            dot(g, x, y, 8, '#ffd873', INK, 3);
      }),
    );
    this.lump = [0, 1].map((i) =>
      one(130, L.lump ? 172 : 130, (g) => {
        if (L.lump) return LUMP[L.lump](g, i);
        oval(g, 0, -8, 46, 14, '#0003');
        if (theme === 'fort' || theme === 'ship') {
          shape(g, 'M-36-86C-50-50-50-34-36-6C-20 2 20 2 36-6C50-34 50-50 36-86Z', '#a8703a', INK, 5);
          for (const y of [-70, -22]) shape(g, P2(`M-42 ${y}C-20 ${y + 9} 20 ${y + 9} 42 ${y}`), null, '#5a6474', 8);
          oval(g, 0, -87, 36, 12, i ? '#4a3028' : '#c98f55', INK, 4.5);
          if (i) for (const x of [-14, 6, 18]) dot(g, x, -92, 9, ['#e8705a', '#ffb03d', '#8fc46a'][(x + 14) % 3], INK, 3);
          return;
        }
        if (theme === 'dim' || theme === 'wreck') {
          const c = i ? '#9f7fe0' : '#5fd8c8';
          for (const [x, h, w] of [
            [-26, 54, 20],
            [24, 42, 17],
            [0, 84, 27],
          ]) {
            shape(g, P2(`M${x - w * 0.3} -4L${x - w * 0.25} ${-h * 0.8}H${x + w * 0.25}L${x + w * 0.3} -4Z`), '#e8e0f0', INK, 4);
            shape(g, P2(`M${x - w} ${-h * 0.75}C${x - w} ${-h * 1.35} ${x + w} ${-h * 1.35} ${x + w} ${-h * 0.75}Z`), c, INK, 4.5);
            dot(g, x - w * 0.3, -h, 4, '#fff9');
          }
          glow(g, 0, -60, 60, c, 0.35);
          return;
        }
        const c = i ? ['#ff8f7a', '#e06a5a'] : ['#ffb04a', '#e08a2a'];
        for (const [x, y, a] of [
          [-30, -44, -0.5],
          [28, -52, 0.45],
          [0, -84, 0],
          [-14, -66, -0.3],
          [16, -70, 0.3],
        ]) {
          seg(g, 0, -8, x, y, INK, 27);
          dot(g, x, y, 15, INK);
          void a;
        }
        for (const [x, y] of [
          [-30, -44],
          [28, -52],
          [0, -84],
          [-14, -66],
          [16, -70],
        ]) {
          seg(g, 0, -8, x, y, c[0], 17);
          dot(g, x, y, 10, c[0]);
          dot(g, x, y - 2, 4, '#fff8');
        }
      }),
    );
  }
  draw(g, p, x, y, lean = 0) {
    const w = p.w,
      h = p.h;
    if (lean) {
      g.save();
      g.translate(x, y);
      g.transform(1, 0, lean, 1, 0, 0);
      g.drawImage(p.c, -w / 2, -h + 8, w, h);
      g.restore();
    } else g.drawImage(p.c, x - w / 2, y - h + 8, w, h);
  }
}
// All plants of a row, with where they stand.
export function growing(a) {
  const out = [];
  a.rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      const n = Math.floor(noise(x, y, 9) * 3),
        j = (noise(x, y, 8) - 0.5) * 16;
      if (c === 'T') out.push({ y: y * 100 + 94, x: x * 100 + 50 + j, s: 'kelp', n, w: 1 });
      if (c === 'o') out.push({ y: y * 100 + 92, x: x * 100 + 50, s: 'lump', n: n % 2 });
      if (c === ',' || c === ';') {
        const s = c === ',' ? 'low' : 'tall';
        out.push({ y: y * 100 + 50, x: x * 100 + 50 + j, s, n, w: 0.6 });
        out.push({ y: y * 100 + 99, x: x * 100 + 50 - j, s, n: (n + 1) % 3, w: 0.6 });
      }
    }),
  );
  return out;
}

/* ---------- things ---------- */
const box = (g, w, h, c = '#c98f55') => {
  rr(g, -w / 2, -h, w, h, 6, c, INK, 5);
  for (const y of [-h + 8, -16]) rr(g, -w / 2 + 5, y, w - 10, 10, 3, '#a8703a');
  for (const x of [-w / 2 + 6, w / 2 - 14]) rr(g, x, -h + 6, 9, h - 12, 3, '#a8703a');
};
// q: the thing. s: { t, night, tide, flags, open, near, calm, breathing }.
// The reef at home, in the corner of the camp: what grows there, and where there is room for a pal. In squares of the map.
export const REEF = [
    ['fan', 17.35, 9.62, 0.8],
    ['tubes', 18.55, 9.5, 0.86],
    ['brain', 19.6, 9.56, 0.8],
    ['fan', 20.35, 9.62, 0.78],
    ['soft', 15.7, 10.62, 0.7],
    ['brain', 18.15, 10.72, 0.6],
    ['tubes', 20.45, 10.98, 0.7],
    ['soft', 14.75, 11.75, 0.72],
    ['tubes', 16.4, 11.86, 0.66],
    ['brain', 18.95, 11.9, 0.5],
    ['soft', 20.25, 11.86, 0.74],
  ],
  BERTHS = [
    [17.0, 10.35],
    [19.3, 10.3],
    [16.4, 11.1],
    [18.7, 11.2],
    [19.9, 10.6],
    [17.5, 11.45],
    [15.4, 11.4],
    [19.75, 11.45],
    [18.1, 10.15],
  ];
export function coral(g, kind, x, y, z, t) {
  const sway = S(t * 1.1 + x * 0.02) * 0.05;
  at(
    g,
    x,
    y,
    () => {
      if (kind === 'brain') {
        shape(g, 'M-50 0C-58-46-24-66 2-64C34-62 58-40 50 0Z', '#ff8fab', INK, 5);
        shape(
          g,
          P2('M-34-8C-38-30-14-30-16-12M-8-4C-10-34 14-40 12-14M-20-44C-8-54 6-52 12-46M24-6C22-30 40-28 36-12'),
          null,
          '#d8567c',
          5,
        );
      } else if (kind === 'tubes') {
        for (const [dx, h, w] of [
          [-28, 62, 13],
          [26, 74, 14],
          [-2, 98, 15],
        ]) {
          shape(g, P2(`M${dx - w * 0.75} 0L${dx - w} ${-h}H${dx + w}L${dx + w * 0.75} 0Z`), '#ffc04a', INK, 5);
          oval(g, dx, -h, w, 6.5, '#a8641c', INK, 4.5);
        }
      } else if (kind === 'fan') {
        shape(g, 'M-7 0L-9-22C-58-34-60-92-22-108C16-124 64-96 54-54C48-32 24-24 9-22L7 0Z', '#a56be0', INK, 5);
        shape(g, P2('M0-20C-4-50-20-72-34-84M0-24C2-56 0-80-2-100M2-22C12-46 28-62 40-72M-14-54L-40-56M14-44L42-46'), null, '#7a3fb8', 4.5);
      } else {
        for (const [dx, h] of [
          [-34, 40],
          [-17, 60],
          [0, 68],
          [17, 58],
          [34, 38],
        ]) {
          const e = dx * 1.25 + S(t * 2 + dx) * 6;
          seg(g, dx * 0.6, 0, e, -h, INK, 17);
          seg(g, dx * 0.6, 0, e, -h, '#5fd0a8', 9);
          dot(g, e, -h, 9, '#ffe45e', INK, 4);
        }
      }
    },
    sway,
    z,
  );
}
// Water around something that stands in it.
export function ripple(g, x, y, w, L, t) {
  const k = 1 + S(t * 2 + x) * 0.05;
  oval(g, x, y, w * k, w * 0.3, L.deep);
  g.save();
  g.globalAlpha = 0.75;
  oval(g, x, y + 1, w * 1.12 * k, w * 0.33, null, L.foam, 3.5);
  g.restore();
}
export const THING = {
  sign(g, q, s) {
    seg(g, 0, 0, 0, -50, INK, 13);
    seg(g, 0, 0, 0, -50, '#a8703a', 6);
    rr(g, -44, -92, 88, 48, 8, '#d9a86a', INK, 5);
    for (const y of [-78, -66, -55]) seg(g, -28, y, 28 - (y % 7) * 3, y, '#7a5230', 4.5);
    void s;
  },
  chest(g, q, s) {
    oval(g, 0, -4, 46, 13, '#0003');
    rr(g, -40, -40, 80, 38, 6, '#b0733a', INK, 5);
    if (s.open) {
      rr(g, -34, -46, 68, 14, 4, '#3a2030', INK, 4);
      shape(g, 'M-42-52C-42-84 42-84 42-52Z', '#8f5a2c', INK, 5);
    } else {
      shape(g, 'M-42-38C-42-78 42-78 42-38Z', '#c98242', INK, 5);
      rr(g, -9, -48, 18, 20, 4, '#ffd23f', INK, 4);
    }
    for (const x of [-26, 26]) rr(g, x - 4, -40, 8, 38, 2, '#ffd23f', INK, 2.5);
  },
  crate(g, q, s) {
    oval(g, 0, -4, 50, 14, '#0003');
    const j = S(s.t * 9 + q.cx) > 0.75 ? S(s.t * 50) * 2.5 : 0;
    at(g, j, 0, () => {
      rr(g, -40, -66, 80, 62, 6, '#4a3028', INK, 5);
      g.save();
      g.beginPath();
      g.rect(-60, -170, 120, 138);
      g.clip();
      pal(g, q.k, -6, -22 - Math.abs(S(s.t * 2 + q.cx)) * 8, 0.62, 1, { t: s.t });
      g.restore();
      rr(g, -44, -42, 88, 40, 6, '#c98f55', INK, 5);
      rr(g, -38, -36, 76, 10, 3, '#a8703a');
      rr(g, -38, -16, 76, 10, 3, '#a8703a');
    });
  },
  lost(g, q, s) {
    const j = S(s.t * 3) > 0.4 ? S(s.t * 40) * 3 : 0;
    oval(g, 0, -4, 46, 13, '#0003');
    at(
      g,
      j,
      0,
      () => {
        box(g, 78, 66);
        if (s.open) rr(g, -34, -70, 68, 16, 4, '#3a2030', INK, 4);
        else for (const x of [-14, 0, 14]) dot(g, x, -40, 5, INK);
      },
      j * 0.01,
    );
  },
  // The way to the reef at home: a post with a shell on it, at the edge of the water. The reef itself is in REEF.
  home(g, q, s) {
    oval(g, 0, -4, 44, 12, '#0003');
    rr(g, -7, -60, 14, 60, 5, '#a8743c', INK, 5);
    at(
      g,
      0,
      -84,
      () => {
        rr(g, -44, -30, 88, 58, 12, '#d9a45c', INK, 5);
        shape(g, 'M0 19C-25 14-27-14 0-23C27-14 25 14 0 19ZM0 19V-17M0 19L-12-12M0 19L12-12', '#ff9f8a', INK, 4);
      },
      -0.05,
    );
    coral(g, 'brain', -40, -2, 0.62, s.t);
    coral(g, 'fan', 38, 4, 0.55, s.t);
  },
  tide(g, q, s) {
    oval(g, 0, -4, 52, 15, '#0003');
    shape(g, 'M-34 0L-24-54H24L34 0Z', '#8f9db0', INK, 5);
    cog(g, 0, -78, 40, '#ffd873', INK, s.tide ? 0.5 : 0, 10);
    dot(g, 0, -78, 24, '#2f5f9a', INK, 4);
    shape(g, P2(`M-22 ${s.tide ? -88 : -70}q11 -9 22 0t22 0V-66C14-52-14-52-22-66Z`), '#8fe0f0');
    dot(g, 0, -78, 24, null, INK, 4);
  },
  conch(g, q, s) {
    const k = 0.62 + q.n * 0.3,
      j = s.blown ? S(s.t * 40) * 3 : 0;
    oval(g, 0, -4, 46 * k, 13, '#0003');
    at(
      g,
      j,
      -2,
      () => {
        shape(g, 'M-46-8C-60-44-20-78 26-66C48-60 56-36 40-16C24 2-26 6-46-8Z', '#ffc9b0', INK, 5 / k);
        shape(g, 'M26-66C40-92 58-88 60-72C54-60 46-56 38-56Z', '#ff9f8a', INK, 5 / k);
        shape(g, 'M-36-14C-44-38-14-54 10-46C-4-36-6-20-10-6Z', '#ff7f8a', INK, 4 / k);
        for (const x of [8, 24]) shape(g, P2(`M${x} -60C${x + 12} -40 ${x + 8} -20 ${x} -8`), null, '#e8907a', 4 / k);
      },
      0,
      k,
    );
  },
  gate(g, q, s) {
    const t = s.t;
    if (q.look) return GATE[q.look](g, q, s);
    if (q.need) {
      rr(g, -58, -140, 116, 140, 8, '#6b4a3a', INK, 6);
      for (const x of [-34, 0, 34]) seg(g, x, -134, x, -6, '#4a3028', 5);
      for (const y of [-112, -34]) rr(g, -58, y, 116, 14, 3, '#5a6474', INK, 4);
      for (let i = 0; i < 3; i++) {
        const on = i < q.need.filter((f) => s.flags.has(f)).length;
        dot(g, -32 + i * 32, -72, 13, on ? '#ffd23f' : '#3a2030', INK, 4);
        if (on) star(g, -32 + i * 32, -72, 7, '#fff');
      }
      return;
    }
    const c = TYPES[q.type].color;
    if (q.type === 'current') {
      g.save();
      for (let i = 0; i < 5; i++) {
        const y = -100 + ((i * 24 + t * 90) % 116);
        g.globalAlpha = 0.85;
        shape(g, P2(`M-48 ${y}q12 -10 24 0t24 0t24 0t24 0`), null, i % 2 ? '#fff' : '#5fbdf0', 9);
      }
      g.restore();
    } else if (q.type === 'spark') {
      for (const x of [-46, 46]) rr(g, x - 11, -118, 22, 118, 5, '#5a6474', INK, 5);
      for (let i = 0; i < 4; i++) rr(g, -36, -104 + i * 26, 72, 12, 4, '#8f9db0', INK, 4);
      dot(g, 0, -126, 14, '#3a4456', INK, 5);
      shape(g, 'M4-134L-6-124H2L-3-116', null, '#ffd23f', 3);
    } else if (q.type === 'shell') {
      shape(g, 'M-54 0C-66-50-46-108-4-112C44-110 64-60 52 0Z', '#a89a8a', INK, 6);
      shape(g, 'M-4-108L10-78L-10-60L8-36L-8-12M10-78L30-66M-10-60L-30-50', null, INK, 5);
    } else if (q.type === 'kelp') {
      oval(g, 0, -46, 58, 50, '#1b1030', INK, 5);
      oval(g, 0, -38, 44, 34, '#0d0820');
      shape(g, 'M-40-88q-8 14 0 26M34-92q10 12 2 24', null, '#6fb84f', 7);
    } else if (q.type === 'ink') folk(g, 'gristle', 0, 0, 0.72, t, 'cross');
    else dot(g, 0, -50, 30, c, INK, 5);
  },
  floor(g, q, s) {
    for (let y = -1; y < 2; y++)
      for (let x = -1; x < 2; x++) {
        const on = s.night && S(s.t * 4 + x * 2 + y * 3) > 0.2;
        rr(g, x * 60 - 27, -50 + y * 42 - 19, 54, 38, 7, on ? ['#ff8fc8', '#ffd23f', '#7fe0c0'][(x + y + 4) % 3] : '#7f8f9a', INK, 3.5);
        if (on) glow(g, x * 60, -50 + y * 42, 44, '#fff3b0', 0.4);
      }
  },
  mimic(g, q, s) {
    oval(g, 0, -4, 56, 14, '#0003');
    if (s.open) return THING.chest(g, q, s);
    pal(g, 'mimiclam', 0, 0, 0.62, 1, { t: s.breathing ? s.t * 1.6 : 0, shut: 1 });
  },
  islet(g, q, s) {
    pal(g, 'islet', S(s.t * 0.05) > 0 ? -8 : 0, 0, 0.72, 1, { t: 0, shut: 1 });
  },
  cages(g, q, s) {
    for (const [x, y, k] of [
      [-52, 0, 'pinchip'],
      [44, 14, 'glimmet'],
      [-4, 40, 'blubbin'],
    ])
      at(g, x, y, () => {
        oval(g, 0, -3, 42, 11, '#0003');
        if (!s.open) pal(g, k, 0, -8, 0.46, 1, { t: s.t + x, mood: 'sad' });
        rr(g, -38, -82, 76, 10, 3, '#5a6474', INK, 4);
        rr(g, -38, -10, 76, 10, 3, '#5a6474', INK, 4);
        for (let i = 0; i < 5; i++)
          if (!s.open || i < 1 || i > 3)
            (seg(g, -32 + i * 16, -74, -32 + i * 16, -8, INK, 7), seg(g, -32 + i * 16, -74, -32 + i * 16, -8, '#8f9db0', 3));
      });
  },
  tempestra(g, q, s) {
    pal(g, 'tempestra', 0, 40, 1.15, s.face || 1, { t: s.t, mood: 'cross' });
  },
};

Object.assign(THING, THING2);

/* ---------- behind a fight ---------- */
const FIELD = {
  ...FIELD2,
  beach: ['#8fdcec', '#d9f3ea', '#f5dda6', '#e2bf7a', '#7fb8c9'],
  kelp: ['#3f8f7a', '#a5cf8a', '#a8b868', '#7f9448', '#2f6f58'],
  low: ['#ffd0b0', '#fff0d0', '#f2dcae', '#d9b67a', '#d98f7a'],
  high: ['#4fa8dc', '#b8ecf5', '#8fd0e0', '#5fa8c8', '#2f7ab0'],
  dark: ['#14153a', '#3a4080', '#454f86', '#2c3260', '#1f2250'],
  storm: ['#2b3566', '#6f80b8', '#8f9fc8', '#6474a8', '#3f4c80'],
  deck: ['#5f7fb0', '#c5b8c9', '#d09a5c', '#a8743c', '#4a4a70'],
  wreck: ['#3a5a6a', '#8fb8b0', '#8aa59c', '#647f7a', '#2f4654'],
};
export function field(place, W, H, k, night) {
  const [s0, s1, f0, f1, far] = FIELD[place] || FIELD.beach,
    c = mk(W * k, H * k),
    g = c.getContext('2d');
  g.scale(k, k);
  const hz = H * 0.46,
    r = dice(place.length * 77 + 3),
    q = g.createLinearGradient(0, 0, 0, hz);
  q.addColorStop(0, s0);
  q.addColorStop(1, s1);
  g.fillStyle = q;
  g.fillRect(0, 0, W, hz + 2);
  const u = Math.min(W, H * 1.7) / 100,
    hill = (y, h, col, n) => {
      g.fillStyle = col;
      g.beginPath();
      g.moveTo(0, y);
      for (let x = 0; x <= W; x += W / 40) g.lineTo(x, y - h * (0.5 + 0.5 * S((x / W) * n + n)) * (0.7 + 0.3 * S((x / W) * n * 2.7)));
      g.lineTo(W, y);
      g.fill();
    };
  if (BEHIND[place]) BEHIND[place](g, W, hz, u, hill, r);
  else if (place === 'beach' || place === 'low') {
    dot(g, W * 0.78, hz * 0.34, u * 6, '#fff6c8');
    glow(g, W * 0.78, hz * 0.34, u * 20, '#fff3b0', 0.8);
    g.globalAlpha = 0.5;
    hill(hz, u * 13, far, 9);
    g.globalAlpha = 0.9;
    hill(hz, u * 7, far, 14);
    g.globalAlpha = 1;
  } else if (place === 'high') {
    g.globalAlpha = 0.45;
    for (let i = 0; i < 6; i++)
      poly(g, [W * (0.1 + i * 0.17), 0, W * (0.16 + i * 0.17), 0, W * (0.06 + i * 0.17), hz, W * (-0.06 + i * 0.17), hz], '#fff5');
    g.globalAlpha = 0.9;
    hill(hz, u * 10, far, 11);
    g.globalAlpha = 1;
  } else if (place === 'kelp') {
    for (let n = 0; n < 3; n++)
      for (let i = 0; i < 22; i++) {
        const x = W * r(),
          h = hz * (0.5 + r() * 0.5) * (1 - n * 0.12),
          w = u * (1.6 + r() * 1.6);
        g.globalAlpha = 0.55 + n * 0.2;
        shape(
          g,
          P2(
            `M${x - w} ${hz}C${x - w * 3} ${hz - h * 0.4} ${x + w * 3} ${hz - h * 0.6} ${x} ${hz - h}C${x + w * 4} ${hz - h * 0.6} ${x} ${hz - h * 0.3} ${x + w} ${hz}Z`,
          ),
          ['#2f7a5f', '#3f8f55', '#58a34a'][n],
        );
      }
    g.globalAlpha = 1;
  } else if (place === 'dark') {
    for (let i = 0; i < 50; i++) {
      const x = W * r(),
        y = hz * r(),
        s = r();
      dot(g, x, y, u * (0.15 + s * 0.35), ['#7fffe0', '#ffe45e', '#ff9fe0'][i % 3] + '99');
      if (s > 0.85) glow(g, x, y, u * 5, '#7fffe0', 0.4);
    }
    hill(hz, u * 15, far, 10);
  } else if (place === 'storm') {
    for (let i = 0; i < 26; i++) {
      const x = W * r(),
        y = hz * r() * 0.7,
        R = u * (5 + r() * 8);
      dot(g, x, y, R, i % 2 ? '#3f4c80' : '#4f5e98');
    }
    spark1(g, W * 0.24, 0, hz * 0.8, u);
    spark1(g, W * 0.83, 0, hz * 0.6, u);
  } else if (place === 'deck') {
    hill(hz * 0.98, u * 5, far, 17);
    for (const x of [0.2, 0.84]) {
      rr(g, W * x - u, 0, u * 2, hz * 1.02, 2, '#7a5238', INK, u * 0.4);
      shape(
        g,
        P2(
          `M${W * x - u * 14} ${hz * 0.1}H${W * x + u * 14}L${W * x + u * 11} ${hz * 0.62}C${W * x} ${hz * 0.52} ${W * x} ${hz * 0.52} ${W * x - u * 11} ${hz * 0.62}Z`,
        ),
        '#3a3350',
        INK,
        u * 0.4,
      );
      dot(g, W * x, hz * 0.3, u * 2.6, '#e8e0ee');
      rr(g, W * x - u * 1.4, hz * 0.3 + u * 1.4, u * 2.8, u * 2.4, u * 0.5, '#e8e0ee');
      for (const d of [-1, 1]) dot(g, W * x + d * u * 0.95, hz * 0.3, u * 0.65, '#3a3350');
    }
    rr(g, -9, hz - u * 5, W + 18, u * 1.6, 3, '#8f3f3a', INK, u * 0.4);
    for (let x = u * 3; x < W; x += u * 8) rr(g, x, hz - u * 3.6, u * 1.4, u * 4, 2, '#8f3f3a', INK, u * 0.35);
  } else {
    hill(hz, u * 9, far, 12);
    g.save();
    g.translate(W * 0.68, hz);
    g.rotate(-0.12);
    shape(
      g,
      P2(
        `M${-u * 26} ${-u * 6}H${u * 24}C${u * 20} ${u * 6} ${u * 6} ${u * 8} ${-u * 8} ${u * 8}C${-u * 20} ${u * 8} ${-u * 25} ${u * 2} ${-u * 26} ${-u * 6}Z`,
      ),
      '#4a5a5a',
      '#24363f',
      u * 0.5,
    );
    for (const x of [-12, 8]) seg(g, x * u, -u * 6, x * u, -u * (x < 0 ? 24 : 15), '#4a5a5a', u * 1.4);
    g.restore();
  }
  const p = g.createLinearGradient(0, hz, 0, H);
  p.addColorStop(0, f0);
  p.addColorStop(1, f1);
  g.fillStyle = p;
  g.fillRect(0, hz, W, H - hz);
  g.fillStyle = '#ffffff30';
  g.fillRect(0, hz, W, u * 0.8);
  if (place === 'deck') {
    g.globalAlpha = 0.25;
    for (let i = -9; i < 20; i++) seg(g, W * (0.5 + (i - 5) * 0.06), hz, W * (0.5 + (i - 5) * 0.17), H, '#4a3028', u * 0.35);
    g.globalAlpha = 1;
  } else
    for (let i = 0; i < 16; i++) {
      g.globalAlpha = 0.35;
      oval(g, W * r(), hz + (H - hz) * (0.1 + r() * 0.85), u * (3 + r() * 6), u * (0.6 + r() * 1.1), i % 2 ? '#ffffff66' : f1);
      g.globalAlpha = 1;
    }
  if (night && !['dark', 'storm', 'tent', 'court', 'clock', 'forge', 'lava', 'park'].includes(place)) {
    g.save();
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = '#6a6fb8';
    g.fillRect(0, 0, W, H);
    g.restore();
  }
  return c;
}
const spark1 = (g, x, y0, y1, u) => {
  const P = [x, y0];
  for (let i = 1; i < 7; i++) P.push(x + (i % 2 ? -1 : 1) * u * 2.4, y0 + ((y1 - y0) * i) / 6);
  g.save();
  g.globalAlpha = 0.8;
  poly(g, P, null, '#dfe8ff', u * 0.7, true);
  g.restore();
};
