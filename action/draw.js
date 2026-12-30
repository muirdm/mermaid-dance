// Puts the world on the screen. The rules live in sim.js; nothing here can change what happens.
import { rim } from '../js/full.js';
import { PLACES, fits } from '../js/places.js';
import { SHY, NIGHT, T, ROCK, LEDGE, CORAL, SAND, CRACK, DOOR, GARY, FEEL } from './sim.js';
const PI = Math.PI,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mix = (a, b, k) => a + (b - a) * k;
const rand = (n) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const VIEW = 720; // the screen is always this many units tall
const KEYS = {
  move: ['Move', '\u2190 \u2192'],
  jump: ['Jump', 'space'],
  bop: ['Land on it!', 'space'],
  out: ['This way', '\u2192'],
  west: ['Typing, clues', '\u2190'],
  east: ['Adventure', '\u2192'],
  spin: ['Spin', 'X'],
  double: ['Again in the air!', 'space space'],
  knock: ['Spin it back!', 'X'],
  swim: ['Swim', 'arrows'],
  dive: ['Up high', '\u2193'],
};

const EARTH = {
  body: '#c98a62',
  deep: '#ab7159',
  deeper: '#8f5a5c',
  under: '#7a4a55',
  side: '#a56b58',
  top: '#ffe2ab',
  shine: '#fff3d0',
  wet: '#d3b184',
  wetshine: '#e6cda0',
  dot: '#f0c184',
  speck: ['#e2ab7c', '#c08a68', '#a5706a'],
};
const sign = Math.sign;
const BUS = { 11: '#ff6f59', 12: '#ffc23d', 13: '#7a6ff0' }; // which light belongs to which bus
// A finished picture, handed to the graphics chip for good. A canvas that is drawn from again and again costs more, on iPads above all.
export const still = (c, then) => {
  if (!globalThis.createImageBitmap) return;
  createImageBitmap(c)
    .then((b) => {
      if (then(b)) c.width = c.height = 0;
      else b.close();
    })
    .catch(() => {
      /* the canvas will do */
    });
};
export class Stage {
  constructor(cv) {
    this.cv = cv;
    this.g = cv.getContext('2d', { alpha: false });
    this.cam = { x: 0, y: 0, lx: 0, ly: 0 };
    this.shake = 0;
    this.bits = [];
    this.words = [];
    this.chunks = new Map();
    this.strips = new Map();
    this.k = 1;
    this.pics = null;
    this.her = [];
    this.t = 0;
    this.pad = false;
    this.flash = 0;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  size() {
    const q = this.cv.getBoundingClientRect(),
      r = { width: q.width, height: q.height },
      d = Math.min(this.sharp || (this.thumbs ? 1.6 : 2), window.devicePixelRatio || 1),
      tall = r.height > r.width,
      view = tall ? 760 : r.height < 480 ? 590 : VIEW,
      least = tall ? (this.wide ? 1000 : 600) : this.wide ? 1100 : 860,
      H = this.home,
      same = this.wide === this.was && H === this.wasHome;
    this.was = this.wide;
    this.wasHome = H;
    const w = Math.max(320, Math.round((r.width - rim.x) * d)),
      h = Math.max(240, Math.round((r.height - rim.y) * d)),
      fw = w + Math.round(rim.x * d),
      fh = h + Math.round(rim.y * d);
    if (fw === this.cv.width && fh === this.cv.height && this.vw && same) return false;
    this.cv.width = fw;
    this.cv.height = fh;
    this.k = h / view;
    this.vw = w / this.k;
    this.vh = view;
    if (this.vw < least) {
      this.k = w / least;
      this.vw = least;
      this.vh = h / this.k;
    }
    this.low = this.thumbs && tall ? clamp(1 - 172 / r.height, 0.6, 0.74) : 0;
    if (H) {
      this.k0 = d;
      this.low ||= this.thumbs ? clamp(1 - 104 / r.height, 0.7, 0.8) : 0.86;
      if (H.low) this.low = H.low;
      this.k = Math.min((H.mid ? fw : w) / H.wide, (h * this.low) / H.high);
      this.vw = w / this.k;
      this.vh = h / this.k;
    }
    this.ex = (rim.x * d) / this.k;
    this.ey = (rim.y * d) / this.k;
    this.chunks.clear();
    this.strips.clear();
    return true;
  }
  // Looks a little ahead of her, follows quickly sideways, and only goes up or down when it has to.
  follow(w, p1, dt, snap) {
    const p = w.upside
      ? { ...p1, vx: p1.vx, vy: p1.vy, face: p1.face, x: p1.x, ground: p1.ground, wet: p1.wet, out: p1.out, y: w.H * T - p1.y }
      : p1;
    if (w.L.home) {
      const H = w.L.home;
      this.cam.x = H.mid ? H.mid - (this.vw + (this.ex || 0)) / 2 : H.x - this.vw / 2;
      this.cam.y = H.y - this.vh * (this.low || 0.86);
      return;
    }
    if (this.pin) {
      this.cam.x = this.pin[0] * T - this.vw * 0.73;
      this.cam.y = this.pin[1] * T - this.vh * 0.86;
      return;
    }
    const c = this.cam,
      L = w.L,
      lock = w.locked;
    c.lx = mix(c.lx, p.face * 90 + p.vx * 0.22, 1 - Math.exp(-dt * 2.6));
    let tx = p.x + c.lx - this.vw / 2,
      floor = p.ground || p.wet || p.out || w.upside ? p.y : p.y > c.ly ? p.y : p.y < c.ly - 190 ? p.y + 190 : c.ly;
    c.ly = snap ? p.y : mix(c.ly, floor, 1 - Math.exp(-dt * (p.vy > 500 ? 11 : 6)));
    const look = (L.eyes || []).find((z) => p.x > z.x0 * T && p.x < z.x1 * T)?.eye || (w.upside ? 1 - (L.eye || 0.64) : L.eye || 0.64);
    c.eye = snap ? look : mix(c.eye || look, look, 1 - Math.exp(-dt * 2.5));
    let ty = c.ly - this.vh * (this.low || c.eye);
    if (lock) {
      const a = lock[0] * T - 100,
        b = (lock[1] + 1) * T + 100;
      tx = b - a <= this.vw ? (a + b - this.vw) / 2 : clamp(tx, a, b - this.vw);
    }
    tx = clamp(tx, T, (L.W - 1) * T - this.vw);
    ty = Math.min(Math.max(ty, -200), L.H * T - this.vh * (this.low ? 0.9 : 1));
    const q = snap ? 1 : 1 - Math.exp(-dt * (lock ? 3 : 9));
    c.x = mix(c.x, tx, q);
    c.y = mix(c.y, ty, snap ? 1 : 1 - Math.exp(-dt * 9));
  }
  under(cx, cy) {
    const r = this.cv.getBoundingClientRect();
    return [this.cam.x + ((cx - r.left) / (r.width - rim.x)) * this.vw, this.cam.y + ((cy - r.top) / (r.height - rim.y)) * this.vh];
  }
  burst(x, y, n, o = {}) {
    if (this.bits.length > 260) return;
    for (let i = 0; i < n; i++) {
      const a = o.a ?? Math.random() * PI * 2,
        s = (o.s || 220) * (0.4 + Math.random() * 0.8),
        q = a + (Math.random() - 0.5) * (o.w ?? 6.3);
      this.bits.push({
        x: x + (Math.random() - 0.5) * (o.r || 10),
        y: y + (Math.random() - 0.5) * (o.r || 10),
        vx: Math.cos(q) * s,
        vy: Math.sin(q) * s - (o.lift || 0),
        g: o.g ?? 700,
        t: 0,
        len: (o.len || 0.5) * (0.6 + Math.random() * 0.7),
        c: Array.isArray(o.c) ? o.c[i % o.c.length] : o.c || '#fff',
        z: (o.z || 6) * (0.5 + Math.random()),
        ring: o.ring,
      });
    }
  }
  word(x, y, text, c = '#fff') {
    this.words.push({ x, y, text, c, t: 0 });
  }

  smashed(x) {
    for (const d of [-1, 0, 1]) {
      const c = this.chunks.get(Math.floor((x / T + d) / 8));
      if (c) c.stale = true;
    }
  }
  /* the ground, painted once in pieces and kept */
  chunk(real, cx) {
    const C = real.L.look?.rock || EARTH;
    // Paint what is there, not the invisible walls that go up during a boss fight.
    const w = {
      W: real.W,
      H: real.H,
      wet: real.wet,
      tile: (x, y) => (x < 0 || x >= real.W ? ROCK : y >= real.H ? 0 : y < 0 ? (real.g[x] === ROCK ? ROCK : 0) : real.g[y * real.W + x]),
    };
    const N = 8,
      key = cx,
      old = this.chunks.get(key);
    if (old && !old.stale) return old;
    const k = this.k,
      at = Math.floor((cx * N * T - 12) * k),
      c = document.createElement('canvas');
    c.width = Math.ceil((N * T + 24) * k) + 1;
    c.height = Math.ceil(w.H * T * k) + 2;
    const g = c.getContext('2d');
    g.setTransform(k, 0, 0, k, cx * N * T * k - at, 0);
    const x0 = cx * N,
      is = (x, y) => w.tile(x, y) === ROCK,
      open = (x, y) => y < 0 || (y < w.H && !is(x, y) && w.tile(x, y) !== SAND && w.tile(x, y) !== CRACK);
    for (let y = 0; y < w.H; y++)
      for (let x = x0 - 1; x <= x0 + N; x++) {
        // the inside
        if (!is(x, y)) continue;
        const X = (x - x0) * T,
          Y = y * T;
        g.fillStyle = C.body;
        const tl = !is(x - 1, y) && !is(x, y - 1),
          tr = !is(x + 1, y) && !is(x, y - 1),
          bl = !is(x - 1, y) && !is(x, y + 1) && y < w.H - 1,
          br = !is(x + 1, y) && !is(x, y + 1) && y < w.H - 1;
        g.beginPath();
        g.roundRect(X - (is(x - 1, y) ? 1 : 0), Y - (is(x, y - 1) ? 1 : 0), T + (is(x + 1, y) ? 2 : 0), T + (is(x, y + 1) ? 2 : 0), [
          tl ? 16 : 0,
          tr ? 16 : 0,
          br ? 13 : 0,
          bl ? 13 : 0,
        ]);
        g.fill();
      }
    for (let y = 0; y < w.H; y++)
      for (let x = x0 - 1; x <= x0 + N; x++) {
        // darker the deeper it goes, with pebbles
        if (!is(x, y)) continue;
        const X = (x - x0) * T,
          Y = y * T;
        let deep = 0;
        while (deep < 5 && is(x, y - deep - 1)) deep++;
        if (deep >= 2) {
          g.fillStyle = deep >= 4 ? C.deeper : C.deep;
          const f = rand(x * 3.1 + y) * 14;
          if (deep === 2 || deep === 4) {
            g.beginPath();
            g.moveTo(X - 1, Y + T + 1);
            g.lineTo(X - 1, Y + 16 + 8 * Math.sin(x * 1.3));
            g.quadraticCurveTo(X + T / 2, Y + 8 + f, X + T + 1, Y + 16 + 8 * Math.sin((x + 1) * 1.3));
            g.lineTo(X + T + 1, Y + T + 1);
            g.fill();
          } else g.fillRect(X - 1, Y - 1, T + 2, T + 2);
        }
        const q = rand(x * 7.7 + y * 13.3);
        if (q > 0.72 && deep) {
          g.fillStyle = deep >= 4 ? C.speck[2] : deep >= 2 ? C.speck[1] : C.speck[0];
          g.beginPath();
          g.ellipse(X + 10 + q * 24, Y + 14 + rand(q) * 22, 5 + rand(x) * 5, 4 + rand(y) * 3, q * 3, 0, 7);
          g.fill();
        }
      }
    for (let y = 0; y < w.H; y++)
      for (let x = x0 - 1; x <= x0 + N; x++) {
        // edges
        if (!is(x, y)) continue;
        const X = (x - x0) * T,
          Y = y * T;
        const L = !is(x - 1, y),
          R = !is(x + 1, y);
        if (!is(x, y + 1) && y < w.H - 1) {
          g.fillStyle = C.under;
          g.beginPath();
          g.roundRect(X - (L ? 0 : 1), Y + T - 9, T + (R ? 1 : 2), 9, [0, 0, R ? 9 : 0, L ? 9 : 0]);
          g.fill();
        }
        g.fillStyle = C.side;
        if (L && is(x, y - 1)) g.fillRect(X, Y, 5, T);
        if (R && is(x, y - 1)) g.fillRect(X + T - 5, Y, 5, T);
        const trim = () => {
          const wet = w.wet[Math.max(0, y - 1) * w.W + x];
          g.fillStyle = wet ? C.wet : C.top;
          g.beginPath();
          const a = X - (L ? 3 : 1),
            z = X + T + (R ? 3 : 1);
          g.moveTo(a + (L ? 10 : 0), Y - 3);
          g.lineTo(z - (R ? 10 : 0), Y - 3);
          g.quadraticCurveTo(z, Y - 3, z, Y + 8);
          const d = (i) => 13 + 6 * Math.sin((x * T + i) * 0.13) + 3 * Math.sin((x * T + i) * 0.31);
          g.lineTo(z, Y + d(T));
          for (let i = T - 6; i >= 6; i -= 6) g.lineTo(X + i, Y + d(i));
          g.lineTo(a, Y + d(0));
          g.lineTo(a, Y + 8);
          g.quadraticCurveTo(a, Y - 3, a + (L ? 10 : 0), Y - 3);
          g.fill();
          g.fillStyle = wet ? C.wetshine : C.shine;
          g.fillRect(X + (L ? 8 : 0), Y - 1, T - (L ? 8 : 0) - (R ? 8 : 0) + (R ? 0 : 1), 4);
          if (rand(x * 5.3 + y) > 0.8 && !wet) {
            g.fillStyle = C.dot;
            g.beginPath();
            g.ellipse(X + 24, Y + 7, 5, 2, 0, 0, 7);
            g.fill();
          }
        };
        if (!is(x, y - 1) && w.tile(x, y - 1) < 7) trim();
        if (C.both && y < w.H - 1 && !is(x, y + 1)) {
          g.save();
          g.translate(0, 2 * Y + T);
          g.scale(1, -1);
          trim();
          g.restore();
        }
      }
    for (let y = 0; y < w.H; y++)
      for (let x = x0 - 1; x <= x0 + N; x++) {
        const v = w.tile(x, y),
          X = (x - x0) * T,
          Y = y * T;
        if (v === LEDGE && (real.L.look?.works || real.L.look?.city || real.L.look?.deepsea || real.L.look?.pipes)) {
          const L = w.tile(x - 1, y) !== LEDGE,
            R = w.tile(x + 1, y) !== LEDGE;
          g.fillStyle = '#6b7690';
          g.beginPath();
          g.roundRect(X - (L ? 2 : 1), Y - 3, T + (L ? 2 : 1) + (R ? 2 : 1), 20, [L ? 6 : 0, R ? 6 : 0, R ? 6 : 0, L ? 6 : 0]);
          g.fill();
          g.fillStyle = '#c4cad8';
          g.fillRect(X - (L ? 0 : 1), Y - 3, T + 1, 6);
          g.fillStyle = '#4f5872';
          for (let i = 0; i < 3; i++) {
            g.beginPath();
            g.arc(X + 9 + i * 15, Y + 9, 3.5, 0, 7);
            g.fill();
          }
        } else if (v === LEDGE) {
          const L = w.tile(x - 1, y) !== LEDGE,
            R = w.tile(x + 1, y) !== LEDGE;
          g.fillStyle = '#8a5a3a';
          g.beginPath();
          g.roundRect(X + (L ? -2 : -1), Y - 1, T + (L ? 2 : 1) + (R ? 2 : 1), 19, [L ? 9 : 0, R ? 9 : 0, R ? 9 : 0, L ? 9 : 0]);
          g.fill();
          g.fillStyle = '#c9935a';
          g.beginPath();
          g.roundRect(X + (L ? -2 : -1), Y - 3, T + (L ? 2 : 1) + (R ? 2 : 1), 12, [L ? 8 : 0, R ? 8 : 0, R ? 4 : 0, L ? 4 : 0]);
          g.fill();
          g.fillStyle = '#ecc48c';
          g.fillRect(X + (L ? 6 : 0), Y - 1, T - (L ? 6 : 0) - (R ? 6 : 0) + 1, 3);
          if (rand(x) > 0.5 && !real.L.home) {
            g.fillStyle = '#46b586';
            g.beginPath();
            g.moveTo(X + 14, Y + 16);
            g.quadraticCurveTo(X + 10, Y + 34, X + 18, Y + 42);
            g.quadraticCurveTo(X + 26, Y + 30, X + 24, Y + 16);
            g.fill();
          }
        }
        if (v === CORAL) {
          for (let i = 0; i < 4; i++) {
            const a = X + 6 + i * 12,
              H = 22 + rand(x * 4 + i) * 18;
            g.strokeStyle = '#fff6f0';
            g.lineCap = 'round';
            for (const [wd, col] of [
              [14, '#fff6f0'],
              [9, i % 2 ? '#e8447a' : '#ff6f8f'],
            ]) {
              g.strokeStyle = col;
              g.lineWidth = wd;
              g.beginPath();
              g.moveTo(a, Y + T + 2);
              g.lineTo(a + (rand(i + x) - 0.5) * 8, Y + T - H);
              g.moveTo(a, Y + T - H * 0.45);
              g.lineTo(a + (i % 2 ? 8 : -8), Y + T - H * 0.8);
              g.stroke();
            }
          }
        }
        if (v === SAND) {
          g.fillStyle = '#ecc07e';
          g.beginPath();
          g.roundRect(X + 1, Y + 1, T - 2, T - 2, 6);
          g.fill();
          g.strokeStyle = '#b9834a';
          g.lineWidth = 3;
          g.stroke();
          g.fillStyle = '#fbe0ac';
          g.fillRect(X + 7, Y + 6, T - 14, 5);
          g.strokeStyle = '#c99556';
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(X + 10, Y + 24);
          g.lineTo(X + 22, Y + 30);
          g.moveTo(X + 30, Y + 20);
          g.lineTo(X + 36, Y + 34);
          g.stroke();
        }
        if (v === DOOR) {
          const L = w.tile(x - 1, y) !== DOOR,
            up = w.tile(x, y - 1) !== DOOR;
          g.fillStyle = '#9a90ad';
          g.fillRect(X - 1, Y - 1, T + 2, T + 2);
          g.fillStyle = '#b8afc8';
          g.fillRect(X + (L ? 3 : 0), Y + (up ? 4 : 0), T - 3, 6);
          g.fillStyle = '#756b8a';
          g.fillRect(L ? X : X + T - 5, Y, 5, T);
          g.fillRect(X, Y + T - 3, T, 3);
          if (!L && w.tile(x, y + 1) !== DOOR) {
            g.save();
            g.translate(X, Y - 46);
            g.strokeStyle = '#756b8a';
            g.lineWidth = 5;
            g.lineCap = 'round';
            g.beginPath();
            for (const d of [-1, -0.5, 0, 0.5, 1]) {
              g.moveTo(0, 18);
              g.lineTo(Math.sin(d) * 34, 18 - Math.cos(d) * 46);
            }
            g.stroke();
            g.restore();
          }
        }
        if (v === CRACK) {
          g.fillStyle = '#d9a06f';
          g.fillRect(X - 1, Y - 1, T + 2, T + 2);
          if (w.tile(x, y - 1) !== CRACK) {
            g.fillStyle = '#ffe2ab';
            g.fillRect(X - 1, Y - 3, T + 2, 12);
          }
          g.strokeStyle = '#7a4a55';
          g.lineWidth = 4;
          g.lineCap = 'round';
          g.lineJoin = 'round';
          g.beginPath();
          g.moveTo(X + 6, Y + 8);
          g.lineTo(X + 18, Y + 20);
          g.lineTo(X + 14, Y + 34);
          g.lineTo(X + 28, Y + 46);
          g.moveTo(X + 18, Y + 20);
          g.lineTo(X + 36, Y + 14);
          g.lineTo(X + 44, Y + 26);
          g.stroke();
        }
      }
    const piece = { c, x: at / k, w: c.width / k, h: c.height / k };
    this.chunks.set(key, piece);
    if (!old) still(c, (b) => this.chunks.get(key) === piece && !!(piece.c = b));
    return piece;
  }
  put(n, x, y, { flip = false, sx = 1, sy = 1, rot = 0, a = 1, mid = false } = {}) {
    const s = this.pics[n],
      g = this.g;
    if (!s) return;
    g.save();
    g.translate(x, y);
    if (rot) g.rotate(rot);
    g.scale((flip ? -1 : 1) * sx, sy);
    if (a < 1) g.globalAlpha = a;
    g.drawImage(s.c, -s.w / 2, mid ? -s.h / 2 : -s.h + s.pad, s.w, s.h);
    g.restore();
  }
  // Scenery that only slides past is painted once, as a long strip that joins up with itself, and after that it is just one picture to move.
  // f: how fast it goes by. step: how far apart the pieces are. y0 to y1: the part of the screen that it needs. fn draws piece i at x.
  strip(key, f, step, y0, y1, fn, dy = 0) {
    const g = this.g,
      k = this.k,
      N = Math.max(5, Math.ceil(this.vw / step) + 2),
      wide = Math.round(N * step * k),
      L = wide / k,
      tall = Math.ceil((y1 - y0) * k);
    let c = this.strips.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = wide;
      c.height = tall;
      const d = c.getContext('2d');
      d.setTransform(wide / (N * step), 0, 0, k, 0, -y0 * k);
      for (let i = -2; i < N + 2; i++) {
        d.save();
        fn(d, ((i % N) + N) % N, i * step);
        d.restore();
      }
      this.strips.set(key, c);
      still(c, (b) => this.strips.get(key) === c && !!this.strips.set(key, b));
    }
    // Always on whole pixels, so that nothing has to be stretched or blended.
    const o = this.cam.x * f,
      y = Math.round((y0 + dy) * k) / k;
    g.imageSmoothingEnabled = false;
    for (let x = -Math.round((((o % L) + L) % L) * k) / k; x < this.vw; x += L) g.drawImage(c, x, y, L, tall / k);
    g.imageSmoothingEnabled = true;
  }
  // The color behind everything, from top to bottom.
  wash(stops, at) {
    const key = 'wash' + stops[0] + stops.at(-1),
      W = Math.ceil(this.vw * this.k),
      H = Math.ceil(this.vh * this.k),
      g = this.g;
    let c = this.strips.get(key);
    if (!c) {
      c = document.createElement('canvas');
      c.width = W;
      c.height = H;
      const d = c.getContext('2d'),
        s = d.createLinearGradient(0, 0, 0, H);
      stops.forEach((q, i) => s.addColorStop(at ? at[i] : i / (stops.length - 1), q));
      d.fillStyle = s;
      d.fillRect(0, 0, W, H);
      this.strips.set(key, c);
      still(c, (b) => this.strips.get(key) === c && !!this.strips.set(key, b));
    }
    g.imageSmoothingEnabled = false;
    g.drawImage(c, 0, 0, W / this.k, H / this.k);
    g.imageSmoothingEnabled = true;
  }
  sky(w) {
    if (w.L.look?.weather) return this.weather(w);
    if (w.L.look?.night) return this.starry(w);
    if (w.L.look?.lunar) return this.space(w);
    if (w.L.look?.works) return this.works(w);
    if (w.L.look?.city) return this.city(w);
    if (w.L.look?.deepsea) return this.deep(w);
    if (w.L.look?.pipes) return this.plumbing(w);
    if (w.L.look?.other && !this.flat) return this.other(w);
    const g = this.g,
      c = this.cam,
      W = this.vw,
      H = this.vh,
      t = this.t;
    this.wash(['#7fd4d8', '#ffe6bf', '#ffcfa3', '#ffcfa3'], [0, 0.5, 0.78, 1]);
    const base = H * 0.62 - c.y * 0.06 + 20;
    g.fillStyle = '#fff4d6';
    g.beginPath();
    g.arc(W * 0.72 - c.x * 0.01, base - 96, 58, 0, 7);
    g.fill();
    g.fillStyle = '#ffffff80';
    for (let i = 0; i < 5; i++) {
      const x = ((((i * 390 + t * 6 - c.x * 0.03) % (W + 400)) + W + 400) % (W + 400)) - 200,
        y = 66 + (i % 3) * 52 - c.y * 0.02;
      g.beginPath();
      g.ellipse(x, y, 78, 17, 0, 0, 7);
      g.ellipse(x + 34, y - 13, 42, 17, 0, 0, 7);
      g.fill();
    }
    g.fillStyle = '#6fc3cf';
    g.fillRect(0, base, W, 26);
    g.fillStyle = '#a9e0dc';
    for (let i = 0; i < 9; i++) {
      const x = ((i * 173 + t * 14) % (W + 90)) - 40;
      g.fillRect(x, base + 7 + (i % 3) * 6, 46, 3);
    } // what is left of the sea, very far away
    const hills = (f, y, col, amp, step, seed, to = H) => {
      g.fillStyle = col;
      g.beginPath();
      const o = c.x * f,
        a = Math.floor(o / step) - 1,
        n = Math.ceil(W / step) + 3,
        down = Math.min(H + 2, Math.max(y + 2, to + 2));
      g.moveTo(-10, down);
      for (let i = a; i < a + n; i++) {
        const X = i * step - o,
          h1 = rand(i + seed) * amp,
          h2 = rand(i + seed + 0.5) * amp;
        g.lineTo(X, y - h1);
        g.lineTo(X + step * 0.32, y - h1 - 8);
        g.lineTo(X + step * 0.45, y - h2 * 0.3);
        g.lineTo(X + step * 0.9, y - h2 * 0.4);
      }
      g.lineTo(W + 10, down);
      g.fill();
    };
    const y1 = base + 66,
      y2 = base + 118 - c.y * 0.04,
      y3 = base + 205 - c.y * 0.1;
    hills(0.12, y1, '#e9b48f', 90, 230, 3, Math.min(H, y2));
    const sea = this.full && !w.L.look;
    hills(0.22, y2, '#d49a7c', 130, 300, 40, sea ? H : Math.min(H, y3));
    if (sea) this.sea(base, H, W);
    else hills(0.38, y3, '#b97f70', 110, 260, 90);
  }
  // On one phone there is some scenery next to and under the part that counts: ex and ey.
  draw(w, me, dt) {
    const { vw, vh } = this;
    this.vw += this.ex || 0;
    this.vh += this.ey || 0;
    this.draw1(w, me, dt);
    this.vw = vw;
    this.vh = vh;
  }
  draw1(w, me, dt) {
    const g = this.g,
      c = this.cam;
    this.t += dt;
    this.dt = dt;
    g.setTransform(this.k, 0, 0, this.k, 0, 0);
    this.sky(w);
    this.shake = Math.max(0, this.shake - dt * 34);
    const q = this.calm ? 0 : this.shake,
      sx = Math.round((c.x + (Math.random() - 0.5) * q) * this.k) / this.k,
      sy = Math.round((c.y + (Math.random() - 0.5) * q) * this.k) / this.k;
    g.save();
    g.translate(-sx, -sy);
    const seen = (x, r = 160) => x > sx - r && x < sx + this.vw + r,
      dug = w.L.H * T;
    // inside the ground it is dark, so holes and tunnels read as holes and tunnels
    const cols = [Math.max(0, Math.floor(sx / T)), Math.min(w.W - 1, Math.floor((sx + this.vw) / T))];
    g.fillStyle = w.L.look?.inside || '#5b3a52';
    for (let x = cols[0]; x <= cols[1]; x++) {
      let under = false,
        from = -1;
      for (let y = 0; y <= w.H; y++) {
        if (y === w.H) {
          if (from >= 0) g.fillRect(x * T - 0.5, from * T - 1, T + 1, (y - from) * T + 1);
          break;
        }
        const was = w.L.g[y * w.W + x];
        if (was === ROCK || was === CRACK) under = y < w.H - 1 && (under || y > 6);
        if (
          under &&
          w.tile(x, y) !== ROCK &&
          !(w.L.skies || []).some((k) => x >= k[0] && x <= k[1] && y >= k[2] && y <= k[3]) &&
          (was !== CRACK || w.L.g[(y - 1) * w.W + x] === CRACK)
        ) {
          if (from < 0) from = y;
        } else if (from >= 0) {
          g.fillRect(x * T - 0.5, from * T - 1, T + 1, (y - from) * T + 1);
          from = -1;
        }
      }
    }
    if (w.L.line) this.string(w.L.line);
    if (w.L.winds) this.gusts(w, sx, sy);
    if (w.L.hubs) this.wheels(w, seen);
    if (w.L.ropes) this.ropes(w);
    if (w.L.home) this.sign(w.L);
    if (w.L.tubes) this.tubes(w, sx);
    for (const d of w.L.decor)
      if (seen(d.x, 320)) {
        if (d.k === 'post') this.post(d);
        else if (d.k === 'mural') this.mural(w, d);
        else if (d.k === 'nudge') this.nudge(w, d, dt);
        else this.put(d.k === 'boat' ? 'boat0' : d.k, d.x, d.y + 4, { sx: d.k === 'weed' ? 1 + Math.sin(this.t * 1.6 + d.x) * 0.05 : 1 });
      }
    if (w.tide) this.tideBack(w);
    if (w.L.jets) this.steam(w, sx, false);
    this.water(w, cols, sx, sy, true);
    const turned = (f) => {
      if (!w.upside) return f();
      g.save();
      g.translate(0, w.H * T);
      g.scale(1, -1);
      f();
      g.restore();
    };
    turned(() => {
      for (const o of w.things)
        if (
          seen(o.x) &&
          !o.dead &&
          [
            'gate',
            'npc',
            'clam',
            'chest',
            'sponge',
            'lift',
            'statue',
            'lever',
            'mail',
            'way',
            'valve',
            'stamp',
            'pan',
            'bucket',
            'spout',
            'light',
            'bus',
            'cab',
            'lamp',
            'bud',
            'pipe',
            'spitter',
            'knob',
            'leak',
            'bell',
            'veil',
            'cloud',
            'bolt',
            'span',
            'wish',
            'tug',
          ].includes(o.t)
        )
          this.thing(w, o);
    });
    // A rock that touches the top of the map goes on up, out of sight. What she can't get past, she can see.
    const C = w.L.look?.rock || EARTH;
    if (sy < 0)
      for (let x = cols[0]; x <= cols[1]; x++)
        if (w.L.g[x] === ROCK) {
          g.fillStyle = C.deeper;
          g.fillRect(x * T - 1, sy - 4, T + 2, 6 - sy);
          g.fillStyle = C.side;
          if (w.L.g[x - 1] !== ROCK && x > 0) g.fillRect(x * T, sy - 4, 5, 6 - sy);
          if (w.L.g[x + 1] !== ROCK && x < w.W - 1) g.fillRect(x * T + T - 5, sy - 4, 5, 6 - sy);
        }
    if (sy + this.vh > dug) {
      g.fillStyle = C.deeper;
      g.fillRect(sx - 4, dug - 2, this.vw + 8, this.vh);
    }
    const a = Math.floor(sx / (8 * T)),
      z = Math.floor((sx + this.vw) / (8 * T));
    g.imageSmoothingEnabled = false;
    for (let i = a; i <= z; i++)
      if (i >= 0 && i * 8 < w.W) {
        const q = this.chunk(w, i);
        g.drawImage(q.c, q.x, 0, q.w, q.h);
      }
    g.imageSmoothingEnabled = true;
    const next = me.vx < 0 ? a - 1 : z + 1;
    if (next >= 0 && next * 8 < w.W && !this.chunks.has(next)) this.chunk(w, next);
    for (const i of this.chunks.keys())
      if (i < a - 3 || i > z + 3) {
        {
          const q = this.chunks.get(i).c;
          q.close ? q.close() : (q.width = 0);
          this.chunks.delete(i);
        }
      }
    if (w.L.look?.lunar) for (const o of w.things) if (o.who === 'dustbed' && seen(o.x, 400)) this.dust(o);
    turned(() => {
      for (const o of w.things)
        if (
          seen(o.x) &&
          !o.dead &&
          ![
            'gate',
            'npc',
            'clam',
            'chest',
            'sponge',
            'lift',
            'statue',
            'lever',
            'mail',
            'way',
            'valve',
            'stamp',
            'pan',
            'bucket',
            'spout',
            'light',
            'bus',
            'cab',
            'lamp',
            'mirror',
            'bud',
            'pipe',
            'spitter',
            'knob',
            'leak',
            'bell',
            'veil',
            'cloud',
            'bolt',
            'span',
            'wish',
            'tug',
          ].includes(o.t)
        )
          this.thing(w, o);
      if (w.boss)
        w.boss.t === 'gary'
          ? this.gary(w.boss)
          : w.boss.t === 'eel'
            ? this.eel(w, w.boss)
            : w.boss.t === 'angler'
              ? this.angler(w.boss)
              : w.boss.t === 'hair'
                ? this.hair(w, w.boss)
                : w.boss.t === 'under'
                  ? this.under1(w.boss)
                  : w.boss.t === 'storm'
                    ? this.storm(w.boss)
                    : w.boss.t === 'owl'
                      ? this.owl(w, w.boss)
                      : w.boss.t === 'hook'
                        ? this.hook(w, w.boss)
                        : this.claude(w, w.boss);
      if (w.guest?.who === 'owl') this.owl(w, { ...w.guest, st: 'end', tm: 9, face: -1, flash: 0 });
      else if (w.guest?.who === 'hook') this.hook(w, { ...w.guest, st: 'end', tm: 9, face: -1, flash: 0 });
      else if (w.guest?.who === 'storm') this.storm({ ...w.guest, st: 'end', tm: 9, face: -1, flash: 0 });
      else if (w.guest?.who === 'under') this.under1({ ...w.guest, st: 'end', tm: 9, face: -1, flash: 0, spin: this.t });
      else if (w.guest?.who === 'hair') this.hair(w, { ...w.guest, st: 'end', tm: 9, face: -1, flash: 0, rise: 1, part: 0, fake: -1 });
      else if (w.guest?.who === 'angler') this.angler({ ...w.guest, st: 'end', tm: 9, face: -1, flash: 0, part: 0 });
      else if (w.guest?.who === 'eel') this.eel(w, { ...w.guest, st: 'end', tm: 9, face: -1, vx: 0, roll: 0, flash: 0 });
      else if (w.guest?.who === 'gary') {
        const u = Math.abs(Math.sin(this.t * 3)) * 8;
        this.put('gary', w.guest.x, w.guest.y + 4, { sx: 0.42 + u * 0.003, sy: 0.42 - u * 0.004 });
        this.put('garyhappy', w.guest.x, w.guest.y - 40 + u * 0.4, { mid: true, sx: 0.42, sy: 0.42 });
      } else if (w.guest) {
        const u = Math.abs(Math.sin(this.t * 2.6)) * 5;
        this.put('teacup', w.guest.x + 12, w.guest.y - 200 - u, { sx: 1.7, sy: -1.6 });
        this.put('claudehappy', w.guest.x, w.guest.y + 4 - u);
      }
    });
    if (w.L.look?.dark) this.stones(w, cols, false);
    if (w.locked) this.fence = w.locked;
    if (this.fence) this.palings(w, dt);
    if (w.L.home) for (const o of w.things) if (o.t === 'way') this.board(w, o);
    for (const c of w.L.covers || []) if (seen(((c.x0 + c.x1) * T) / 2, 700)) this.cover(w, c, dt);
    if (this.pal && seen(this.pal.x) && !(w.inside > 0.6))
      (this.put('biscuit', this.pal.x, this.pal.y, { flip: this.pal.face < 0, mid: true, rot: Math.sin(this.t * 3) * 0.06 }),
        this.ball(this.pal.x, this.pal.y, 34, 0.35));
    turned(() => {
      for (let i = w.players.length - 1; i >= 0; i--) this.girl(w.players[i], i);
      if (w.shut && (w.door.t === 'gate' || w.door.gate)) this.leaves(w.door);
      for (const s of w.shots)
        if (seen(s.x))
          this.put(
            s.jelly
              ? 'jellyball'
              : s.ice
                ? 'hail'
                : s.star
                  ? 'meteor'
                  : s.feather
                    ? 'quill'
                    : s.dark
                      ? 'fluff'
                      : s.gunk
                        ? 'gunk'
                        : s.foam
                          ? 'foamball'
                          : s.kind,
            s.x,
            s.y - s.h / 2,
            {
              mid: true,
              rot: s.kind === 'bubble' || s.star ? 0 : s.feather ? Math.atan2(s.vy, s.vx) + PI : s.age * 9,
              sx: s.kind === 'bubble' ? Math.min(1, 0.4 + s.age * 6) : 1,
              sy: s.kind === 'bubble' ? Math.min(1, 0.4 + s.age * 6) : 1,
            },
          );
    });
    if (w.L.jets) {
      this.jelly(w, cols);
      this.steam(w, sx, true);
    }
    this.water(w, cols, sx, sy, false);
    if (w.tide) this.tideFront(w);
    if (w.L.look?.dark) this.night(w, cols, sx, sy);
    this.sparks(dt);
    if (this.lids?.length) this.fling(dt);
    this.vw -= this.ex || 0;
    if (w.players.length > 1) this.tags(w);
    this.talk(w, dt);
    this.vw += this.ex || 0;
    g.restore();
    if (this.flash > 0) {
      this.flash -= dt * 3;
      g.fillStyle = `rgba(255,255,255,${Math.max(0, this.flash) * 0.5})`;
      g.fillRect(0, 0, this.vw, this.vh);
    }
  }
  // The room where the sea comes in and out. The barrels float, so they show how high it is.
  tideBack(w) {
    const z = w.tide,
      g = this.g,
      x = z.x0 * T,
      wd = (z.x1 - z.x0 + 1) * T,
      b = z.bottom * T,
      y = z.y;
    g.fillStyle = 'rgba(47,95,116,.22)';
    g.fillRect(x, z.top * T, wd, b - z.top * T);
    g.strokeStyle = 'rgba(255,246,240,.75)';
    g.lineWidth = 3;
    g.setLineDash([12, 10]);
    g.beginPath();
    g.moveTo(x, z.top * T);
    g.lineTo(x + wd, z.top * T);
    g.stroke();
    g.setLineDash([]);
    if (y < b - 2) {
      const s = g.createLinearGradient(0, z.top * T, 0, b);
      s.addColorStop(0, '#3fb3bd');
      s.addColorStop(1, '#1c5c86');
      g.fillStyle = s;
      g.fillRect(x, y + 4, wd, b - y);
    }
  }
  tideFront(w) {
    const z = w.tide,
      g = this.g,
      x = z.x0 * T,
      wd = (z.x1 - z.x0 + 1) * T,
      b = z.bottom * T,
      y = z.y,
      f = z.float;
    this.put('barrels', (f.x + f.w / 2) * T, y + (y < b - 2 ? Math.sin(this.t * 2) * 3 : 0) + 4, { sx: 1.02 });
    if (y >= b - 2) return;
    g.fillStyle = 'rgba(70,190,205,.17)';
    g.fillRect(x, y, wd, b - y);
    g.strokeStyle = '#e9fdff';
    g.lineWidth = 5;
    g.beginPath();
    for (let i = 0; i <= wd; i += 24) g.lineTo(x + i, y + 4 + Math.sin((x + i) * 0.03 + this.t * 2.2) * 4);
    g.stroke();
  }
  // Four animals walking into the sea. The one in front is already getting wet.
  mural(w, d) {
    const g = this.g,
      W = 560,
      H = 168,
      x = d.x - W / 2,
      y = d.y - H;
    g.save();
    g.translate(x, y);
    g.fillStyle = '#c98a62';
    g.beginPath();
    g.roundRect(0, 0, W, H, 26);
    g.fill();
    g.fillStyle = '#e2b58c';
    g.beginPath();
    g.roundRect(10, 10, W - 20, H - 20, 19);
    g.fill();
    g.save();
    g.clip();
    for (const [c, lx, ly, a] of [
      ['#7fa9a3', 150, 92, 9],
      ['#4f8a92', 118, 112, 8],
      ['#3a7280', 84, 134, 7],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(W, H);
      g.lineTo(W - lx - 40, H);
      g.quadraticCurveTo(W - lx - 6, H - 12, W - lx + 8, ly);
      for (let i = W - lx + 8; i <= W; i += 26) {
        g.quadraticCurveTo(i + 13, ly - a * 2, i + 26, ly);
      }
      g.lineTo(W, H);
      g.fill();
      g.strokeStyle = 'rgba(255,246,224,.75)';
      g.lineWidth = 4;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(W - lx + 8, ly);
      for (let i = W - lx + 8; i <= W; i += 26) g.quadraticCurveTo(i + 13, ly - a * 2, i + 26, ly);
      g.stroke();
    }
    g.restore();
    g.fillStyle = '#a56b46';
    for (let i = 0; i < 11; i++) {
      g.beginPath();
      g.ellipse(36 + i * 37, 138 + (i % 2) * 8, 6, 4, 0.2, 0, 7);
      g.fill();
    }
    w.order.forEach((k, i) => {
      const s = this.pics['mural' + k],
        X = W - 100 - i * 122;
      if (s) g.drawImage(s.c, X - s.w / 2, 32 + (i ? 0 : 8), s.w, s.h);
    });
    g.restore();
  }
  // Nothing at all for the first half a minute. Then a rainbow arrow, very faint, that gets clearer for as long as she is stuck.
  nudge(w, d, dt) {
    const p = w.players[0],
      n = w.woke.length;
    if (w.solved.has('statues')) return;
    if (n > (w.most || 0)) {
      w.most = n;
      w.stuck = Math.min(w.stuck || 0, 12);
    }
    if (Math.abs(p.x - d.x) < 17 * T) w.stuck = (w.stuck || 0) + dt;
    const a = clamp(((w.stuck || 0) - 30) / 75, 0, 1);
    if (!a) return;
    const g = this.g,
      y = d.y - 6 - Math.sin(this.t * 2.2) * 9 * (0.4 + a),
      L = 210,
      C = ['#f0453a', '#ff9330', '#ffd84a', '#4cb944', '#2f8fe0', '#7a4fd0'];
    g.save();
    g.globalAlpha = 0.1 + a * 0.85;
    g.translate(d.x, y);
    g.beginPath();
    g.moveTo(-24, 0);
    g.lineTo(-24, -L + 62);
    g.lineTo(-58, -L + 62);
    g.lineTo(0, -L);
    g.lineTo(58, -L + 62);
    g.lineTo(24, -L + 62);
    g.lineTo(24, 0);
    g.closePath();
    g.lineJoin = 'round';
    if (a > 0.45) {
      g.strokeStyle = '#fff6f0';
      g.lineWidth = 11;
      g.stroke();
    }
    g.save();
    g.clip();
    C.forEach((c, i) => {
      g.fillStyle = c;
      g.fillRect(-60, -L + (i * L) / 6 - 1, 120, L / 6 + 2);
    });
    g.restore();
    g.restore();
  }
  water(w, cols, sx, sy, back) {
    const g = this.g,
      film = new Path2D(),
      top = new Path2D(),
      pools = new Map(),
      wave = (q) => 4 + Math.sin(q * 0.03 + this.t * 2.2) * 4;
    for (let x = cols[0]; x <= cols[1]; x++)
      for (let y = 0; y < w.H; y++)
        if (w.wet[y * w.W + x]) {
          let n = 1;
          const X = x * T,
            Y = y * T;
          if (back) {
            while (y + n < w.H && w.wet[(y + n) * w.W + x]) n++;
            const lid = w.solid(x, y - 1),
              s0 = lid ? (this.surf ?? Y - 384) : (this.surf = Y),
              p = pools.get(s0) || pools.set(s0, new Path2D()).get(s0);
            p.moveTo(X - 0.5, Y + n * T);
            p.lineTo(X - 0.5, Y + (lid ? 0 : wave(X)));
            if (!lid) p.lineTo(X + T / 2, Y + wave(X + T / 2));
            p.lineTo(X + T + 0.5, Y + (lid ? 0 : wave(X + T)));
            p.lineTo(X + T + 0.5, Y + n * T);
            p.closePath();
            y += n;
            continue;
          }
          if (w.solid(x, y)) continue;
          const open = !w.wet[Math.max(0, y - 1) * w.W + x] && !w.solid(x, y - 1);
          film.moveTo(X, Y + T);
          film.lineTo(X, Y + (open ? wave(X) : 0));
          if (open) film.lineTo(X + T / 2, Y + wave(X + T / 2));
          film.lineTo(X + T, Y + (open ? wave(X + T) : 0));
          film.lineTo(X + T, Y + T);
          film.closePath();
          if (open) {
            top.moveTo(X - 0.5, Y + wave(X));
            top.lineTo(X + T / 2, Y + wave(X + T / 2));
            top.lineTo(X + T + 0.5, Y + wave(X + T));
          }
        }
    for (const [s0, p] of pools) {
      const s = g.createLinearGradient(0, s0, 0, s0 + 480);
      s.addColorStop(0, '#3fb3bd');
      s.addColorStop(1, '#1c5c86');
      g.fillStyle = s;
      g.fill(p);
    }
    if (!back) {
      g.fillStyle = 'rgba(70,190,205,.17)';
      g.fill(film);
      g.strokeStyle = '#e9fdff';
      g.lineWidth = 5;
      g.stroke(top);
    }
    if (!back)
      for (const z of w.L.flows) {
        if (z.x > sx + this.vw || z.x + z.w < sx || (z.lane && w.halt.has(z.lane))) continue;
        g.strokeStyle = 'rgba(233,253,255,.75)';
        g.lineWidth = 5;
        g.lineCap = 'round';
        const d = Math.sign(z.vx);
        for (let i = 0; i < 16; i++) {
          const q = (rand(i) * z.w + this.t * 520 * d * (0.7 + rand(i + 9) * 0.5)) % z.w,
            X = z.x + ((q + z.w) % z.w),
            Y = z.y + 12 + rand(i + 4) * (z.h - 24),
            l = 40 + rand(i + 2) * 60,
            e = clamp(X - d * l, z.x, z.x + z.w);
          g.globalAlpha = Math.min(1, (z.x + z.w - X) / 80);
          g.beginPath();
          g.moveTo(X, Y);
          g.lineTo(e, Y);
          g.stroke();
        }
        g.globalAlpha = 1;
      }
  }
  cover(w, c, dt) {
    const p = w.players[0],
      inside = p.x > c.x0 * T - 10 && p.x < (c.x1 + 1) * T && p.y > c.y0 * T && p.y - 40 < (c.y1 + 1) * T,
      g = this.g,
      x = c.x0 * T,
      wd = (c.x1 - c.x0 + 1) * T,
      y = c.y0 * T;
    c.a = clamp(c.a + (inside ? -dt * 4 : dt * 4), 0, 1);
    if (!c.a) return;
    g.save();
    g.globalAlpha = c.a;
    g.fillStyle = (w.L.look?.rock || EARTH).deep;
    g.fillRect(x - 1, y - 1, wd + 2, T * 2 + 2);
    g.fillStyle = (w.L.look?.rock || EARTH).deeper;
    g.beginPath();
    g.moveTo(x - 1, y + T * 2 + 1);
    for (let i = 0; i <= wd; i += 16) g.lineTo(x + i, y + T + 12 + 8 * Math.sin((x + i) * 0.027));
    g.lineTo(x + wd + 1, y + T * 2 + 1);
    g.fill();
    g.restore();
  }
  post(d) {
    const g = this.g;
    this.put('post', d.x, d.y + 4, { sx: 1.28, sy: 1.1 });
    let [a, b] = KEYS[d.text];
    const alt = this.pad
      ? { move: 'stick', jump: 'A', spin: 'X', double: 'A A', knock: 'X', swim: 'stick', bop: 'A' }
      : this.thumbs
        ? { jump: 'button', spin: 'button', double: 'Jump, Jump', knock: 'Spin', swim: 'any way', bop: 'Jump' }
        : {};
    b = alt[d.text] || b;
    g.textAlign = 'center';
    g.fillStyle = '#5a2f18';
    g.font = '700 15px Andika, sans-serif';
    g.fillText(a, d.x, d.y - 61);
    g.font = '700 19px Andika, sans-serif';
    g.fillText(b, d.x, d.y - 40);
  }
  ball(x, y, r, a = 0.5) {
    const g = this.g;
    g.fillStyle = `rgba(191,240,245,${a * 0.6})`;
    g.strokeStyle = `rgba(233,253,255,${a + 0.4})`;
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.stroke();
    g.lineWidth = 4;
    g.beginPath();
    g.arc(x, y, r * 0.72, 3.5, 4.4);
    g.stroke();
  }
  thing(w, o) {
    if (!w.L.turns || !!o.up === !!w.upside || ['crab', 'plug', 'heart'].includes(o.t)) return this.thing1(w, o);
    const g = this.g;
    g.save();
    g.translate(0, 2 * o.y - o.h);
    g.scale(1, -1);
    this.thing1(w, o);
    g.restore();
  }
  // Tough ones wear a saucepan for every extra hit they can take. Very big ones are the same animal, only more of it.
  thing1(w, o) {
    if (!o.foe || (!o.huge && !o.tough && !(o.daze > 0.02))) return this.thing2(w, o);
    const g = this.g,
      k = o.huge ? 1.7 : 1,
      h = o.h / k;
    g.save();
    g.translate(o.x, o.y);
    g.scale(k, k);
    if (o.daze > 0.02) g.rotate(Math.sin(this.t * 34) * 0.12);
    const { x, y, w: w1, h: h1 } = o;
    g.translate(-x, -y);
    o.w /= k;
    o.h /= k;
    this.thing2(w, o);
    o.w = w1;
    o.h = h1;
    for (let i = 0; i < Math.min(4, o.tough || 0); i++)
      this.lid(
        x + (i % 2 ? 2 : -1),
        y - h * (o.bub ? 1.1 : 0.86) - 6 - i * 13 - (o.t === 'crab' ? Math.abs(Math.sin(o.age * 9)) * 3 : 0),
        (i % 2 ? 0.07 : -0.06) * (1 + i * 0.3),
        i % 2 ? -1 : 1,
      );
    g.restore();
  }
  lid(x, y, rot, d = 1) {
    const g = this.g,
      body = () => {
        g.beginPath();
        g.moveTo(-17, 6);
        g.lineTo(-15, -10);
        g.quadraticCurveTo(-14, -14, -9, -14);
        g.lineTo(9, -14);
        g.quadraticCurveTo(14, -14, 15, -10);
        g.lineTo(17, 6);
        g.closePath();
      };
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.scale(d, 1);
    g.lineJoin = g.lineCap = 'round';
    g.strokeStyle = '#fff6f0';
    g.lineWidth = 12;
    g.beginPath();
    g.moveTo(16, 1);
    g.lineTo(36, -3);
    g.stroke();
    g.lineWidth = 6;
    body();
    g.stroke();
    g.strokeStyle = '#4b3f63';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(16, 1);
    g.lineTo(36, -3);
    g.stroke();
    g.fillStyle = '#9aa5bd';
    body();
    g.fill();
    g.fillStyle = '#c7cfdf';
    g.fillRect(-11, -10, 5, 13);
    g.fillStyle = '#7d88a3';
    g.beginPath();
    g.roundRect(-20, 3, 40, 6, 3);
    g.fill();
    g.restore();
  }
  clang(x, y, d) {
    (this.lids ||= []).push({ x, y, vx: d * (160 + Math.random() * 120), vy: -520, r: 0, s: d * 11, t: 0 });
  }
  fling(dt) {
    for (const q of this.lids) {
      q.t += dt;
      q.vy += 1500 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.r += q.s * dt;
      this.g.globalAlpha = Math.max(0, Math.min(1, (1.1 - q.t) * 3));
      this.lid(q.x, q.y, q.r);
    }
    this.g.globalAlpha = 1;
    this.lids = this.lids.filter((q) => q.t < 1.1);
  }
  // Who is who, and where the others are when they are out of sight.
  tags(w) {
    const g = this.g,
      me = w.players[0],
      big = w.L.big || 1;
    g.textAlign = 'center';
    g.lineJoin = 'round';
    for (const p of w.players) {
      if (!p.far || p.inside > 0.5) continue;
      const q = this.pals?.[p.seat];
      if (!q) continue;
      const y0 = w.upside ? w.H * T - p.y + 78 : p.y,
        x = p.x,
        y = y0 - 116 * big,
        L = this.cam.x,
        U = this.cam.y,
        R = L + this.vw,
        D = U + this.vh,
        talk = this.voices?.[p.seat];
      if (x > L - 20 && x < R + 20 && y0 > U + 10 && y0 - 90 < D) {
        g.font = `700 ${w.L.big ? 24 : 17}px Andika, sans-serif`;
        g.strokeStyle = talk ? '#e8548f' : '#2a1838';
        g.lineWidth = w.L.big ? 7 : 5;
        g.strokeText(q.name, x, Math.max(y, U + 24));
        g.fillStyle = '#fff';
        g.fillText(q.name, x, Math.max(y, U + 24));
        continue;
      }
      const cx = (L + R) / 2,
        cy = (U + D) / 2,
        dx = x - cx,
        dy = y0 - 40 - cy,
        r = 30,
        k = Math.min((this.vw / 2 - 52) / Math.max(1, Math.abs(dx)), (this.vh / 2 - 100) / Math.max(1, Math.abs(dy))),
        X = cx + dx * k,
        Y = cy + dy * k,
        a = Math.atan2(dy, dx),
        pulse = p.down ? 1 + Math.sin(this.t * 7) * 0.12 : 1;
      g.save();
      g.translate(X, Y);
      g.scale(pulse, pulse);
      g.fillStyle = p.down ? '#ff6f8f' : talk ? '#ffd45e' : '#fff6f0';
      g.beginPath();
      g.moveTo(Math.cos(a) * (r + 17), Math.sin(a) * (r + 17));
      g.lineTo(Math.cos(a + 0.5) * r, Math.sin(a + 0.5) * r);
      g.arc(0, 0, r, a + 0.5, a - 0.5 + PI * 2);
      g.closePath();
      g.fill();
      g.beginPath();
      g.arc(0, 0, r - 5, 0, 7);
      g.fillStyle = '#7fd6da';
      g.fill();
      g.clip();
      const f = q.girl?.frames.idle?.[0];
      if (f) {
        const z = 0.86;
        g.drawImage(f, -q.girl.ox * z, -q.girl.oy * z + 92 * z, q.girl.w * z, q.girl.h * z);
      }
      g.restore();
    }
    void me;
  }
  thing2(w, o) {
    const t = this.t,
      g = this.g,
      bob = Math.sin(o.age * 6) * 2,
      b = o.bub ? { mid: true, rot: Math.sin(o.bub * 5) * 0.25 } : null,
      m = b ? o.y - o.h / 2 : 0;
    switch (o.t) {
      case 'shell': {
        const s = Math.cos(t * 3.4 + o.x * 0.01);
        this.put('shell', o.x, o.y - 10 + (o.fell ? 0 : Math.sin(t * 3 + o.x * 0.02) * 3), { sx: 0.25 + 0.75 * Math.abs(s), mid: true });
        break;
      }
      case 'pearl':
        g.fillStyle = 'rgba(255,255,255,.35)';
        g.beginPath();
        g.arc(o.x, o.y - 24, 34 + Math.sin(t * 4) * 4, 0, 7);
        g.fill();
        this.put('pearl', o.x, o.y - 24 + Math.sin(t * 2.4) * 5, { mid: true });
        break;
      case 'heart':
        this.put('heart', o.x, o.y - 16, { mid: true, sx: 1 + Math.sin(t * 7) * 0.08, sy: 1 + Math.sin(t * 7) * 0.08 });
        break;
      case 'crab':
        b
          ? this.put('crab1', o.x, m, b)
          : this.put(Math.floor((o.age * (o.speed || 72)) / 13) % 2 ? 'crab1' : 'crab2', o.x, o.y + 3, { sy: 1 + bob * 0.01 });
        if (o.hint && !b) this.arrow(o.x, o.y - 66);
        break;
      case 'urchin':
        this.put('urchin', o.x, o.y - 24, { mid: true, rot: o.turn || Math.sin(o.age * 2) * 0.08 });
        this.put('urchinface', o.x, o.y - 24, { mid: true, flip: o.face > 0 });
        break;
      case 'gull':
        b
          ? this.put('gull1', o.x, m, b)
          : this.put(
              o.st === 'tell' ? 'gulltell' : o.st === 'swoop' ? 'gull1' : Math.floor(o.age * 7) % 2 ? 'gull1' : 'gull2',
              o.x + (o.st === 'tell' ? (Math.random() - 0.5) * 4 : 0),
              o.y - 20,
              { mid: true, flip: o.face > 0, rot: o.st === 'swoop' ? o.face * 0.3 : 0 },
            );
        break;
      case 'barnacle':
        this.put(o.tell ? 'barnacle2' : 'barnacle1', o.x + (o.tell ? (Math.random() - 0.5) * 3 : 0), o.y + 3, { flip: o.face > 0 });
        break;
      case 'puffer': {
        const s = o.big || 0;
        s > 0.45
          ? this.put('puffer2', o.x, o.y - 25, { mid: true, sx: 0.5 + s * 0.5, sy: 0.5 + s * 0.5, flip: o.face > 0 })
          : this.put('puffer1', o.x, o.y - 25, { mid: true, sx: 1 + s * 0.3, sy: 1 + s * 0.3 });
        break;
      }
      case 'clam':
        this.put(o.open ? 'clam2' : 'clam1', o.x, o.y + 4, { sy: o.open ? 1 : 1 + Math.sin(t * 2) * 0.03 });
        break;
      case 'statue': {
        const on = w.solved.has('statues') ? !w.solved.has('night') && !w.night.includes(o.k) : w.woke.includes(o.k),
          n = Math.sin(t * 5 + o.k) * (on ? 0.03 : 0.006);
        if (on) {
          g.fillStyle = 'rgba(255,233,168,.4)';
          g.beginPath();
          g.arc(o.x, o.y - 56, 62 + Math.sin(t * 3) * 4, 0, 7);
          g.fill();
        }
        this.put((on ? 'awake' : 'statue') + o.k, o.x, o.y + 4, { sy: 1 + n });
        if (!on) {
          g.font = "800 20px 'Sansita Swashed', Andika, sans-serif";
          g.textAlign = 'center';
          g.fillStyle = `rgba(255,255,255,${0.5 + Math.sin(t * 2 + o.k) * 0.4})`;
          g.fillText('z', o.x + 34, o.y - 96 - ((t * 9 + o.k * 7) % 14));
        }
        break;
      }
      case 'way': {
        const z = o.gate ? 1 : w.L.tall ? 0.45 : 0.54,
          u = o.to === 'escape' ? 0.86 : 1;
        if (o.gate) {
          const q = w.L.tall ? 0.8 : 1;
          g.save();
          g.translate(o.x, o.y + 4);
          g.scale(q, q);
          g.translate(-o.x, -o.y - 4);
          this.put('gate', o.x, o.y + 4);
          this.leaves(o);
          g.restore();
        } else {
          const off = this.many > 1 && !fits(o.to, this.many);
          if (off) g.globalAlpha = 0.34;
          this.put('way_' + o.to, o.x, o.y + 3, { sx: z * u, sy: z * u });
          g.globalAlpha = 1;
          if (off) break;
          g.fillStyle = `rgba(255,250,225,${(o.ajar || 0) * (0.2 + Math.sin(t * 3) * 0.06)})`;
          g.beginPath();
          g.ellipse(o.x, o.y - 56 * z, 40 * z, 62 * z, 0, 0, 7);
          g.fill();
        }
        break;
      }
      case 'lever':
        this.put(w.tide.high ? 'lever1' : 'lever0', o.x, o.y + 4);
        break;
      case 'mail':
        this.put('mailbox', o.x + (o.shake ? Math.sin(t * 60) * 5 : 0), o.y + 4);
        break;
      case 'chest':
        if (o.when && !w.solved.has(o.when)) break;
        if (o.wet) {
          const home = w.isWet(o.x, o.y - 20);
          this.put(o.open ? 'bigclam2' : home ? 'bigclam1' : 'bigclam0', o.x, o.y + 4, {
            sy: 1 + Math.sin(t * 2.4) * (home ? 0.03 : 0.008),
          });
          break;
        }
        this.put(o.open ? 'chest2' : 'chest1', o.x, o.y + 4, { flip: true });
        break;
      case 'spark':
        if (!o.gone)
          this.put('spark', o.x, o.y - 20 + Math.sin(t * 3 + o.x) * 6, {
            mid: true,
            rot: Math.sin(t * 2) * 0.3,
            sx: 1 + Math.sin(t * 9) * 0.08,
            sy: 1 + Math.sin(t * 9) * 0.08,
          });
        break;
      case 'shade': {
        const k = o.small || 0;
        if (k < 0.9)
          this.put('shade', o.x, o.y + 4 + Math.sin(o.age * 4) * 4, { a: (b?.a ?? 1) * (1 - k), sx: 1 + Math.sin(o.age * 6) * 0.05 });
        if (k > 0.1) this.put('fluff', o.x, o.y - Math.abs(Math.sin(o.age * 5)) * 6, { a: k, sx: k, sy: k, flip: o.face < 0 });
        break;
      }
      case 'dart':
        this.put('dart', o.x, b ? m : o.y + 6, {
          ...(b || {}),
          flip: o.v < 0,
          rot: b ? b.rot : w.halt.has(o.lane) ? 0 : Math.sin(o.age * 14) * 0.05,
        });
        break;
      case 'blob': {
        const f = b ? 0 : o.flat ? Math.sin((o.flat / 0.22) * PI) * 0.3 : o.air ? -0.12 : Math.sin(o.age * 5) * 0.05;
        this.put('blob', o.x, b ? m : o.y + 3, { ...(b || {}), sx: 1 + f, sy: 1 - f, flip: o.face > 0 });
        break;
      }
      case 'valve':
        this.put(o.turned ? 'valve1' : 'valve0', o.x, o.y + 4, { rot: 0, sx: o.pull ? Math.cos(o.pull * 18) : 1 });
        break;
      case 'stamp': {
        const shake = o.st === 'tell' ? (Math.random() - 0.5) * 7 : 0,
          top = ((o.ride ? o.ride - 4 : o.from - 1) - 1) * T;
        g.fillStyle = '#6b7690';
        g.fillRect(o.x - 15 + shake, top, 30, o.y - 50 - top);
        g.fillStyle = '#c4cad8';
        g.fillRect(o.x - 9 + shake, top, 7, o.y - 50 - top);
        this.put('stamp', o.x + shake, o.y + 4);
        break;
      }
      case 'pan': {
        const q = w.things.find((z) => z.t === 'bucket');
        g.strokeStyle = '#fff1d6';
        g.lineWidth = 6;
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(o.x, o.y);
        g.lineTo(o.x, 30);
        if (q) {
          g.lineTo(q.x, 30);
          g.lineTo(q.x, q.y + (q.sink || 0) * 60);
        }
        g.stroke();
        this.put('crate', o.x, o.y + 34, { sx: o.w / 148 });
        break;
      }
      case 'bucket': {
        const y = o.y + (o.sink || 0) * 62;
        for (let i = 0; i < Math.min(5, o.n || 0); i++)
          this.put('blob', o.x + [-38, 34, 0, -18, 20][i], y - [0, 0, 14, 30, 30][i] + Math.sin(t * 4 + i) * 2, { sx: 0.86, sy: 0.86 });
        this.put('bigbucket', o.x, y + 92);
        break;
      }
      case 'cab':
        if (w.L.look?.night) {
          const edge = Math.min(o.x - o.lo, o.hi - o.x),
            a = clamp(edge / 40 + 0.4, 0, 1);
          this.put('comet', o.x - sign(o.v) * 26, o.y + 50 + Math.sin(t * 7 + o.x0) * 1.5, { flip: o.v < 0, a });
          break;
        }
        {
          const edge = Math.min(o.x - o.lo, o.hi - o.x),
            a = clamp(edge / 40 + 0.4, 0, 1),
            go = !w.halt.has(o.lane);
          this.put('cab', o.x, o.y + 57 + (go ? Math.sin(t * 9 + o.x0) * 1.5 : 0), { flip: o.v < 0, a });
          if (!go) {
            g.fillStyle = Math.sin(t * 8) > 0 ? '#ff5d5d' : '#a93a3a';
            g.beginPath();
            g.arc(o.x - sign(o.v) * 62, o.y + 34, 5, 0, 7);
            g.fill();
          }
          break;
        }
      case 'bus': {
        const go = !w.halt.has(o.lane),
          col = BUS[o.lane],
          x = o.x + (o.honk ? Math.sin(t * 60) * 3 : 0),
          y = o.y,
          W = o.w + 10;
        g.fillStyle = '#fff6f0';
        g.beginPath();
        g.roundRect(x - W / 2 - 4, y - 4, W + 8, 84, 20);
        g.fill();
        g.fillStyle = col;
        g.beginPath();
        g.roundRect(x - W / 2, y, W, 76, 16);
        g.fill();
        g.fillStyle = '#fff';
        g.fillRect(x - W / 2, y + 50, W, 6);
        for (let i = 0; i < 3; i++) {
          const X = x - W / 2 + 12 + i * 42;
          g.fillStyle = '#fff1b8';
          g.beginPath();
          g.roundRect(X, y + 14, 36, 30, 7);
          g.fill();
          this.put('fishface', X + 18, y + 31 + Math.sin(t * 6 + i + o.lane) * (go ? 2 : 0), { mid: true, sx: 0.86, sy: 0.86 });
        }
        g.fillStyle = '#ffd45e';
        g.beginPath();
        g.arc(x - W / 2 + 14, y + 65, 6, 0, 7);
        g.arc(x + W / 2 - 14, y + 65, 6, 0, 7);
        g.fill();
        if (go) {
          g.fillStyle = '#2a1838';
          for (let i = 0; i < 7; i++) {
            const X = x - W / 2 + 12 + i * ((W - 24) / 6);
            g.beginPath();
            g.moveTo(X - 8, y);
            g.lineTo(X, y - 14);
            g.lineTo(X + 8, y);
            g.fill();
          }
        }
        break;
      }
      case 'light':
        if (o.cock) {
          const a = w.halt.has(o.flips[0]) ? 1 : -1,
            k = o.pull ? Math.cos(o.pull * 40) : 1,
            v = (w.L.winds.find((z) => z.lane === o.flips[0])?.v || 1) * (a > 0 ? -1 : 1);
          g.fillStyle = '#7c8bb5';
          g.fillRect(o.x - 5, o.y - 74, 10, 78);
          g.beginPath();
          g.ellipse(o.x, o.y, 24, 7, 0, 0, 7);
          g.fill();
          g.strokeStyle = '#fff6f0';
          g.lineWidth = 6;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(o.x - 34, o.y - 66);
          g.lineTo(o.x + 34, o.y - 66);
          g.stroke();
          this.put('weathercock', o.x + 4 * sign(v), o.y - 70, { flip: v < 0, sx: k, rot: Math.sin(t * 5 + o.x) * 0.05 });
          break;
        }
        {
          const n = o.flips.length,
            stop = w.halt.has(o.flips[0]),
            H = n > 1 || BUS[o.flips[0]] ? 30 + n * 34 : 74,
            y = o.y - 118,
            k = o.pull ? Math.sin(o.pull * 30) * 0.12 : 0;
          g.save();
          g.translate(o.x, o.y);
          g.rotate(k);
          g.translate(-o.x, -o.y);
          g.fillStyle = '#6b7690';
          g.fillRect(o.x - 6, y + 20, 12, 120);
          g.fillStyle = '#fff6f0';
          g.beginPath();
          g.roundRect(o.x - 27, y - H / 2 - 4, 54, H + 8, 18);
          g.fill();
          g.fillStyle = '#26375a';
          g.beginPath();
          g.roundRect(o.x - 23, y - H / 2, 46, H, 15);
          g.fill();
          if (!BUS[o.flips[0]]) {
            for (const [i, c, on] of [
              [0, '#ff4b4b', stop],
              [1, '#5fe07a', !stop],
            ]) {
              g.fillStyle = on ? c : '#46567e';
              g.beginPath();
              g.arc(o.x, y - 17 + i * 34, 13, 0, 7);
              g.fill();
              if (on) {
                g.fillStyle = '#ffffff88';
                g.beginPath();
                g.arc(o.x - 4, y - 21 + i * 34, 4, 0, 7);
                g.fill();
              }
            }
            if (o.left) {
              g.strokeStyle = '#ffd45e';
              g.lineWidth = 7;
              g.beginPath();
              g.arc(o.x, y, 46, -PI / 2, -PI / 2 + (o.left / o.for) * PI * 2);
              g.stroke();
            }
          } else
            o.flips.forEach((l, i) => {
              const Y = y + (i - (n - 1) / 2) * 34,
                halt = w.halt.has(l);
              g.fillStyle = BUS[l];
              g.beginPath();
              g.arc(o.x, Y, 13, 0, 7);
              g.fill();
              g.fillStyle = '#26375a';
              if (halt) g.fillRect(o.x - 8, Y - 3, 16, 6);
              else {
                g.beginPath();
                g.moveTo(o.x - 5, Y + 6);
                g.lineTo(o.x, Y - 8);
                g.lineTo(o.x + 5, Y + 6);
                g.fill();
              }
            });
          g.restore();
          break;
        }
      case 'lamp': {
        const on = w.shines(o);
        this.put(on ? 'lamp1' : 'lamp0', o.x, o.y + 4, { rot: o.pull ? Math.sin(o.pull * 30) * 0.12 : 0 });
        if (o.left && o.for) {
          g.strokeStyle = '#ffd45e';
          g.lineWidth = 7;
          g.lineCap = 'round';
          g.beginPath();
          g.arc(o.x, o.y - 86, 46, -PI / 2, -PI / 2 + (o.left / o.for) * PI * 2);
          g.stroke();
        }
        break;
      }
      case 'mirror': {
        const a = PI / 4 - ((o.turn ?? o.s) * PI) / 2;
        g.save();
        g.translate(o.x, o.y - 27);
        g.fillStyle = '#6d5fa8';
        g.beginPath();
        g.arc(0, 0, 12, 0, 7);
        g.fill();
        g.rotate(-a + (o.pull ? Math.sin(o.pull * 40) * 0.08 : 0));
        g.fillStyle = '#fff6f0';
        g.beginPath();
        g.roundRect(-36, -9, 72, 18, 8);
        g.fill();
        g.fillStyle = '#8a7bc4';
        g.beginPath();
        g.roundRect(-33, 0, 66, 7, 3);
        g.fill();
        g.fillStyle = '#bfeef5';
        g.beginPath();
        g.roundRect(-33, -7, 66, 9, 4);
        g.fill();
        g.restore();
        break;
      }
      case 'bud':
        this.put(o.open ? 'bud1' : 'bud0', o.x, o.open ? o.y - 27 : o.y + 14, {
          mid: !!o.open,
          sx: 0.5 + (o.open ? o.wide * 0.5 : 0.5) + Math.sin(t * 2) * 0.02,
          sy: 0.5 + (o.open ? o.wide * 0.5 : 0.5),
        });
        break;
      case 'pipe':
      case 'spitter': {
        const f = o.face,
          into = o.t === 'pipe',
          X = o.x,
          Y = o.y - o.h,
          k = into ? Math.sin(t * 5) * 0.03 : 0;
        g.save();
        if (f === 'u') g.translate(X, o.y);
        else if (f === 'd') {
          g.translate(X, o.y);
          g.scale(1, -1);
        } else {
          g.translate(X, o.y - 26);
          g.rotate(f === 'r' ? PI / 2 : -PI / 2);
          g.translate(0, 26);
        }
        g.scale(1 + k, 1 - k);
        const col = into ? '#5fb0a5' : '#d9925a',
          dk = into ? '#3f8a82' : '#b06f3e';
        g.fillStyle = '#fff6f0';
        g.beginPath();
        g.roundRect(-51, -62, 102, 32, 12);
        g.roundRect(-41, -34, 82, 40, 4);
        g.fill();
        g.fillStyle = col;
        g.fillRect(-36, -32, 72, 36);
        g.beginPath();
        g.roundRect(-46, -57, 92, 24, 8);
        g.fill();
        g.fillStyle = dk;
        g.fillRect(18, -32, 18, 36);
        g.fillRect(-46, -39, 92, 6);
        g.fillStyle = '#ffffff70';
        g.fillRect(-28, -30, 9, 32);
        g.fillRect(-38, -53, 30, 5);
        g.fillStyle = '#17332f';
        g.beginPath();
        g.ellipse(0, -57, 38, 7, 0, 0, 7);
        g.fill();
        g.restore();
        if (into) {
          g.strokeStyle = '#ffffff90';
          g.lineWidth = 4;
          g.lineCap = 'round';
          for (let i = 0; i < 4; i++) {
            const q = (t * 1.3 + i / 4) % 1,
              x0 = (i - 1.5) * 34 * (1 - q * 0.6);
            g.globalAlpha = Math.sin(q * PI) * 0.8;
            g.beginPath();
            if (f === 'u') {
              g.moveTo(X + x0, Y - 74 * (1 - q) - 6);
              g.lineTo(X + x0 * 0.9, Y - 74 * (1 - q) + 8);
            }
            g.stroke();
          }
          g.globalAlpha = 1;
        }
        break;
      }
      case 'knob': {
        const Y = o.y - 52,
          a = o.pull ? o.pull * 9 : 0;
        g.fillStyle = '#6b7690';
        g.fillRect(o.x - 6, Y, 12, 54);
        g.save();
        g.translate(o.x, Y);
        g.rotate(a + (o.s * PI) / 4);
        g.strokeStyle = '#fff6f0';
        g.lineWidth = 17;
        g.beginPath();
        g.arc(0, 0, 25, 0, 7);
        g.stroke();
        g.strokeStyle = o.col;
        g.lineWidth = 11;
        g.beginPath();
        g.arc(0, 0, 25, 0, 7);
        g.moveTo(-25, 0);
        g.lineTo(25, 0);
        g.moveTo(0, -25);
        g.lineTo(0, 25);
        g.stroke();
        g.fillStyle = '#fff6f0';
        g.beginPath();
        g.arc(0, 0, 8, 0, 7);
        g.fill();
        g.restore();
        break;
      }
      case 'leak':
        if (o.star) {
          const q = clamp(((o.tm || 0) / o.every) * 1.6 - 0.6, 0, 1);
          this.put('star0', o.x, o.y + 10, { mid: true, sx: 0.7 + q * 0.4, sy: 0.7 + q * 0.4, rot: q ? Math.sin(t * 50) * 0.2 * q : 0 });
          break;
        }
        {
          const q = clamp(((o.tm || 0) / (o.every || 1.9)) * 1.3 - 0.3, 0, 1);
          g.fillStyle = '#4b2d28';
          g.beginPath();
          g.ellipse(o.x, o.y + 3, 22, 7, 0, 0, 7);
          g.fill();
          this.put('gunk', o.x, o.y + 6 + q * 14, { mid: true, sx: 0.2 + q * 0.7, sy: 0.2 + q * 0.8 });
          break;
        }
      case 'bell': {
        const a = o.pull ? Math.sin(o.pull * 26) * o.pull * 0.9 : Math.sin(t * 1.6 + o.x) * 0.04;
        this.put('bellpost', o.x, o.y + 4);
        g.save();
        g.translate(o.x, o.y - 72);
        g.rotate(a);
        this.put('bell', 0, 46);
        g.restore();
        break;
      }
      case 'veil': {
        const H = o.h,
          top = o.y - H;
        for (let i = 0; i < 5; i++) {
          const x = o.x + (i - 2) * 9 + Math.sin(t * 2.2 + i * 1.7) * 5,
            s = g.createLinearGradient(0, top, 0, o.y);
          s.addColorStop(0, '#fff3a800');
          s.addColorStop(0.12, ['#ffe27a', '#ff9fd0', '#a9e6ff'][i % 3] + 'b0');
          s.addColorStop(0.88, ['#ffe27a', '#ff9fd0', '#a9e6ff'][i % 3] + 'b0');
          s.addColorStop(1, '#fff3a800');
          g.strokeStyle = s;
          g.lineWidth = 7 - Math.abs(i - 2) * 1.6;
          g.lineCap = 'round';
          g.beginPath();
          for (let y = 0; y <= H; y += 24) g.lineTo(x + Math.sin(y * 0.02 + t * 3 + i) * 8, top + y);
          g.stroke();
        }
        for (let i = 0; i < 5; i++) {
          const q = (t * 0.32 + i / 5) % 1,
            d = i % 2 ? 1 : -1,
            y = d > 0 ? top + 20 + q * (H - 40) : o.y - 20 - q * (H - 40);
          g.globalAlpha = Math.sin(q * PI);
          g.fillStyle = '#fff';
          g.beginPath();
          g.moveTo(o.x + d * 15, y + d * 9);
          g.lineTo(o.x + d * 15 - 8, y - d * 5);
          g.lineTo(o.x + d * 15 + 8, y - d * 5);
          g.fill();
          g.globalAlpha = 1;
        }
        break;
      }
      case 'moon':
        this.put('moon', o.x, b ? o.y - o.h / 2 : o.y + 4 - Math.abs(Math.sin(o.age * 7)) * 3, { ...(b || {}), flip: o.face > 0 });
        break;
      case 'plug': {
        const hot = w.boss?.t === 'under' && w.boss.st === 'pull' && w.boss.tm > 0.5 && !o.fly;
        this.put('plug', o.x + (o.pull || hot ? Math.sin(t * 46) * 3 : 0), o.fly ? o.y - 27 : o.y + 4, { mid: !!o.fly, rot: o.turn || 0 });
        if (hot) this.arrow(o.x, o.y - 84);
        break;
      }
      case 'spout':
        this.put('spout', o.x, o.y + 40, { sy: 1 + (o.tm < 0.25 ? 0.1 : 0) });
        break;
      case 'span': {
        const on = w.solved.has('sky' + o.k);
        if (on) {
          g.strokeStyle = 'rgba(255,224,138,.35)';
          g.lineWidth = 22;
          g.lineCap = 'round';
          g.beginPath();
          g.moveTo(o.x - 46, o.y + 8);
          g.lineTo(o.x + 46, o.y + 8);
          g.stroke();
          g.strokeStyle = '#fff6d0';
          g.lineWidth = 9;
          g.beginPath();
          g.moveTo(o.x - 48, o.y + 5);
          g.lineTo(o.x + 48, o.y + 5);
          g.stroke();
          this.put('star', o.x, o.y + 6, { mid: true, sx: 0.5, sy: 0.5, rot: Math.sin(t * 2 + o.x) * 0.3 });
        } else {
          g.fillStyle = 'rgba(255,246,208,.55)';
          for (const d of [-32, 0, 32]) {
            g.beginPath();
            g.arc(o.x + d, o.y + 6, 3, 0, 7);
            g.fill();
          }
        }
        break;
      }
      case 'wish': {
        const on = o.on || w.solved.has('sky' + o.k),
          y = o.y - 24 + Math.sin(t * 2.2 + o.x) * 4,
          low = o.left && o.left < 3 && !w.solved.has('sky' + o.k) ? Math.sin(t * 16) * 0.14 : 0;
        if (on) {
          g.fillStyle = 'rgba(255,224,138,.35)';
          g.beginPath();
          g.arc(o.x, y, 46 + Math.sin(t * 4) * 5, 0, 7);
          g.fill();
        }
        this.put(on ? 'star' : 'star0', o.x, y, { mid: true, sx: 1.15 + low, sy: 1.15 + low, rot: Math.sin(t * 1.4 + o.x) * 0.15 });
        break;
      }
      case 'dozer':
        if (b) {
          this.put('sun0', o.x, m, b);
          break;
        }
        if (o.awake)
          this.put('sun1', o.x + (o.awake > 4.1 ? Math.sin(t * 60) * 4 : 0), o.y - 27, { mid: true, rot: t * 1.2, flip: o.face > 0 });
        else {
          this.put('sun0', o.x, o.y + 4 + Math.sin(o.age * 1.6) * 5, { sy: 1 + Math.sin(o.age * 1.6) * 0.03 });
          const q = (t * 0.5 + o.x * 0.01) % 1;
          g.fillStyle = `rgba(255,255,255,${1 - q})`;
          g.font = `800 ${16 + q * 12}px 'Sansita Swashed', cursive`;
          g.fillText('z', o.x + 26 + q * 16, o.y - 62 - q * 34);
        }
        break;
      case 'hopper':
        this.put('bunny1', o.x, b ? m : o.y + 4, {
          ...(b || {}),
          flip: o.face > 0,
          sx: o.air ? 0.92 : 1 + Math.sin(o.age * 5) * 0.03,
          sy: o.air ? 1.1 : 1 - Math.sin(o.age * 5) * 0.03,
        });
        break;
      case 'sheep': {
        const s = o.squish ? Math.sin((o.squish / 0.3) * PI * 2) * 0.26 : 0;
        this.put(Math.floor(o.age * 5) % 2 ? 'sheep1' : 'sheep2', o.x, b ? o.y - o.h / 2 : o.y + 4, {
          ...(b || {}),
          flip: o.face > 0,
          sx: 1 + s * 0.6,
          sy: 1 - s,
        });
        break;
      }
      case 'cloud': {
        if (o.gone) {
          const q = clamp((o.gone - 1.5) / 0.7, 0, 1);
          if (q) this.puff(o.x, o.y + 12, o.w, q * 0.45, 0.6 + q * 0.4);
          break;
        }
        const s = clamp(o.sag || 0, 0, 1),
          sh = s > 0.4 ? Math.sin(t * 50) * 3 * s : 0;
        this.puff(o.x + sh, o.y + 12 + s * 7, o.w * (1 - s * 0.25), 1 - s * 0.35, 1 - s * 0.2);
        break;
      }
      case 'bolt': {
        const s = w.strikes(o),
          sh = s === 1 ? Math.sin(t * 44) * 3 : 0;
        if (s === 1) {
          const q = ((w.t + (o.at || 0)) % (o.every || 2.6)) - (o.every || 2.6) + 1.05;
          g.strokeStyle = `rgba(255,214,80,${clamp(q, 0, 0.7)})`;
          g.lineWidth = 3;
          g.setLineDash([9, 12]);
          g.beginPath();
          g.moveTo(o.x, o.y);
          g.lineTo(o.x, (o.end ??= w.ground1(o.x, o.y + 10)));
          g.stroke();
          g.setLineDash([]);
        }
        if (s === 2) this.flashy(o.x, o.y, o.end ?? w.ground1(o.x, o.y + 10));
        this.puff(o.x + sh, o.y - 14, 128, 1, 1.25, s ? '#59639c' : '#7f8cc0');
        break;
      }
      case 'zap': {
        const y1 = w.ground1(o.x, o.y + 10);
        if (o.age < 0.8) {
          g.strokeStyle = `rgba(255,214,80,${0.25 + o.age * 0.7})`;
          g.lineWidth = 3 + o.age * 4;
          g.setLineDash([12, 12]);
          g.beginPath();
          g.moveTo(o.x, o.y);
          g.lineTo(o.x, y1);
          g.stroke();
          g.setLineDash([]);
          g.beginPath();
          g.ellipse(o.x, y1 - 2, 36 - o.age * 10, 8, 0, 0, 7);
          g.stroke();
        } else this.flashy(o.x, o.y - 200, y1);
        break;
      }
      case 'sponge': {
        const s = o.squish ? Math.sin((o.squish / 0.3) * PI * 2.2) * 0.3 : 0;
        this.put('sponge', o.x, o.y + 3, { sx: 1 + s * 0.6, sy: 1 - s });
        break;
      }
      case 'lift':
        if (o.ring) {
          this.puff(o.x, o.y + 12, o.w, 1, 1, '#fff');
          break;
        }
        this.put('crate', o.x, o.y + 30, { sx: o.w / 148 });
        g.strokeStyle = '#e9fdff';
        g.lineWidth = 2.5;
        for (const d of [-1, 1]) {
          g.beginPath();
          g.moveTo(o.x + d * o.w * 0.42, o.y + 2);
          g.lineTo(o.x + d * 9, o.y - 62);
          g.stroke();
        }
        this.ball(o.x, o.y - 88, 32, 0.6);
        break;
      case 'gate':
        this.put('gate', o.x, o.y + 4);
        g.fillStyle = `rgba(190,245,255,${(o.ajar || 0) * (0.22 + Math.sin(t * 3) * 0.08)})`;
        g.beginPath();
        g.ellipse(o.x, o.y - 80, 62, 92, 0, 0, 7);
        g.fill();
        if (!w.shut) this.leaves(o);
        break;
      case 'npc':
        if (o.who === 'dustbed') break;
        this.put(o.who, o.x, o.y + 5, { flip: !!o.flip, sy: 1 + Math.sin(t * 2.4 + o.x) * 0.014, rot: o.down ? 0 : 0 });
        if (o.down) this.arrow(o.x, o.y - 92);
        break;
      case 'wave':
        this.put(o.jelly ? 'jwave' : o.hairy ? 'hwave' : o.foam ? 'fwave' : 'wave', o.x, o.y + 4, {
          flip: o.face < 0,
          sy: 1 + Math.sin(t * 30) * 0.08,
        });
        break;
    }
    if (o.bub) {
      const s = o.bub < 1.2 ? Math.sin(o.bub * 30) * 2.4 : 0;
      this.ball(o.x + s, m, 38, 0.5);
    }
  }
  girl(p, i) {
    const w0 = p.w.L.big,
      h = p.far ? this.pals?.[p.seat]?.girl : this.her[0],
      deep = p.inside ? Math.min(1, p.inside / 0.8) : 0;
    if (!h || deep === 1) return;
    const g = this.g,
      t = this.t;
    if (!p.out && p.safe > 0 && p.safe < 1.25 && Math.floor(t * 16) % 2) return;
    let n = p.spin ? 'spin' : p.tube ? 'swim' : p.state;
    if (n === 'idle' && h.frames.dance && (this.party || (p.jig !== undefined && Math.floor(p.beat) === p.jig))) {
      n = 'dance';
      if (this.party) p.jig = Math.floor(p.beat);
    } else p.jig = undefined;
    let f = h.frames[n] || h.frames.idle,
      k = 0,
      sx = p.face,
      sy = 1,
      rot = 0;
    if (p.w.over && !p.inside && p.ground && Math.abs(p.vx) < 20) f = h.frames.cheer;
    // how many times a second each move goes around
    p.beat =
      (p.beat || 0) +
      (this.dt || 0) *
        (f === h.frames.cheer
          ? 1.1
          : n === 'swim'
            ? 1.1 + Math.hypot(p.vx, p.vy) * 0.0026
            : { idle: 0.62, dance: 1.05, float: 1.4, dive: 5, down: 4.5 }[n] || 1);
    if (n === 'run' && f !== h.frames.cheer) k = Math.floor((p.run / 260) * f.length) % f.length;
    else if (f.swing) k = Math.round(((Math.sin(p.beat * PI * 2) + 1) / 2) * (f.length - 1));
    else k = Math.floor(p.beat * f.length) % f.length;
    const y = p.y;
    if (p.land > 0 && p.ground) {
      const q = Math.sin((p.land / 0.12) * PI);
      sy = 1 - q * 0.13;
      sx *= 1 + q * 0.12;
    }
    if (n === 'up') {
      sy = 1.05;
      sx *= 0.96;
    }
    if (p.spin) {
      const a = (1 - p.spin / FEEL.spin) * PI * 3;
      sx = Math.cos(a) * p.face;
      if (Math.abs(sx) < 0.25) sx = 0.25 * Math.sign(sx || 1);
      this.swoosh(p, 1 - p.spin / FEEL.spin);
    }
    if (p.dive && !p.poise) this.rotor(p);
    if (n === 'swim' && !p.spin) rot = clamp(p.vy / 900, -0.4, 0.4) * p.face;
    const mid = n === 'swim' ? 28 : p.poise ? 46 : 0;
    if (p.poise) rot = (1 - p.poise / FEEL.poise) * PI * 2 * p.face;
    if (p.tube) rot = t * 11;
    if (!p.tube && (p.ground || (!p.wet && !p.out && this.floor(p) < 170))) {
      const d = p.ground ? 0 : this.floor(p),
        q = 1 - d / 200;
      if (p.ground && !p.w.isWet(p.x, p.y - 4)) {
        g.fillStyle = '#8fe0e6';
        const r = 32 + Math.sin(t * 9) * 2 + Math.min(12, Math.abs(p.vx) * 0.03);
        g.beginPath();
        g.ellipse(p.x - p.vx * 0.022, y + 1, r, 7, 0, 0, 7);
        g.fill();
        g.fillStyle = '#e9fdff';
        g.beginPath();
        g.ellipse(p.x - p.vx * 0.03 - 6, y - 1, r * 0.42, 2.4, 0, 0, 7);
        g.fill();
      } else {
        g.fillStyle = `rgba(42,24,56,${0.2 * q})`;
        g.beginPath();
        g.ellipse(p.x, y + d + 2, 26 * q, 5 * q, 0, 0, 7);
        g.fill();
      }
    }
    g.save();
    g.translate(p.x, y - mid - deep * 12);
    if (p.tube) g.scale(0.62, 0.62);
    if (w0) g.scale(w0, w0);
    if (deep) {
      g.scale(1 - deep * 0.4, 1 - deep * 0.4);
      g.globalAlpha = 1 - deep * deep;
    }
    g.scale(sx, sy);
    if (rot) g.rotate(rot * Math.sign(sx));
    g.drawImage(f[k], -h.ox, -h.oy + mid, h.w, h.h);
    g.restore();
    if (p.out || p.down || p.away) this.ball(p.x, p.y - 46, 66, 0.55);
    else if (p.shield > 0 && !(p.shield < 1.5 && Math.floor(t * 10) % 2)) this.ball(p.x, p.y - 44, 62, 0.22);
  }
  // While Claude is cross, his garden fence shoots up higher than anybody can jump. It comes down again when it is over.
  palings(w, dt) {
    const g = this.g,
      floor = w.L.boss.y,
      [a, b] = this.fence,
      [P0, P1, P2] =
        w.L.look?.works || w.L.look?.city || w.L.look?.deepsea || w.L.look?.pipes
          ? ['#a9b1c6', '#8f97ad', '#6b7690']
          : ['#fff', '#f1e4ea', '#d9c3cf'];
    this.tallness = clamp((this.tallness || 0) + (w.locked ? dt * 3.2 : -dt * 1.6), 0, 1);
    if (!this.tallness) {
      if (!w.locked) this.fence = null;
      return;
    }
    const e = 1 - Math.pow(1 - this.tallness, 3),
      H = 70 + e * 1500,
      wob = this.tallness < 1 ? Math.sin(this.t * 40) * 2 : 0;
    for (const [x, d] of [
      [a * T, -1],
      [(b + 1) * T, 1],
    ])
      for (let i = 2; i >= 0; i--) {
        const X = x + d * (15 + i * 30) + wob;
        g.fillStyle = i % 2 ? P1 : P0;
        g.strokeStyle = P2;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(X - 13, floor + 6);
        g.lineTo(X - 13, floor - H);
        g.lineTo(X, floor - H - 20);
        g.lineTo(X + 13, floor - H);
        g.lineTo(X + 13, floor + 6);
        g.closePath();
        g.fill();
        g.stroke();
      }
    for (const [x, d] of [
      [a * T, -1],
      [(b + 1) * T, 1],
    ])
      for (let y = floor - 34; y > floor - H + 20; y -= 190) {
        g.fillStyle = P0;
        g.strokeStyle = P2;
        g.lineWidth = 3;
        g.beginPath();
        g.roundRect(d < 0 ? x - 92 : x - 2, y - 9, 94, 18, 5);
        g.fill();
        g.stroke();
      }
  }
  // What it says over a passage.
  board(w, o) {
    const g = this.g,
      P = PLACES.find((q) => q.id === o.to),
      off = this.many > 1 && !fits(o.to, this.many),
      close = !off && !w.over && Math.abs(w.players[0].x - o.x) < (w.L.tall ? 50 : 66) && Math.abs(w.players[0].y - o.y) < 40;
    const top = o.y - (o.gate ? (w.L.tall ? 262 : 322) : w.L.tall ? 124 : 145),
      big = o.gate ? (w.L.tall ? 25 : 31) : w.L.tall ? 18 : 20;
    g.textAlign = 'center';
    g.font = `800 ${big}px 'Sansita Swashed', Andika, sans-serif`;
    const tri = o.gate ? 26 : 0,
      tw = g.measureText(P.kind).width,
      wd = tw + tri + big * 1.5,
      tall = big * 1.55,
      on = close || o.gate;
    if (off) g.globalAlpha = 0.5;
    g.fillStyle = on ? '#6b2d73' : off ? '#d5d3dc' : '#fff6f0';
    g.beginPath();
    g.roundRect(o.x - wd / 2, top - tall / 2, wd, tall, tall * 0.4);
    g.fill();
    g.fillStyle = on ? '#fff' : off ? '#77707f' : '#6b2d73';
    g.fillText(P.kind, o.x + tri / 2, top + big * 0.3);
    if (tri) {
      const x = o.x - (tw + tri) / 2;
      g.beginPath();
      g.moveTo(x, top - 10);
      g.lineTo(x + 17, top);
      g.lineTo(x, top + 10);
      g.closePath();
      g.lineJoin = 'round';
      g.lineWidth = 4;
      g.strokeStyle = '#fff';
      g.stroke();
      g.fill();
    }
    g.globalAlpha = 1;
    if (close && !this.thumbs) this.arrow(o.x, top - tall / 2 + 2, true);
  }
  arrow(x, y, up) {
    this.put('arrow', x, y - 20 - Math.abs(Math.sin(this.t * 4)) * 14, { mid: true, ...(up ? { sx: 0.8, sy: -0.8 } : {}) });
  }
  // The name of the whole thing, painted on the sky at home, with the sun behind her.
  sign(L) {
    const g = this.g,
      H = L.home;
    g.fillStyle = '#fff4d6a8';
    g.beginPath();
    g.arc(H.x, H.y - 130, 235 + Math.sin(this.t) * 4, 0, 7);
    g.fill();
    g.textAlign = 'center';
    g.fillStyle = '#6b2d73';
    g.font = `800 ${L.tall ? 66 : 80}px 'Sansita Swashed', Andika, sans-serif`;
    if (H.mid) {
      // between the round buttons at the top
      const u = this.k0 / this.k;
      g.font = `800 ${32 * u}px 'Sansita Swashed', Andika, sans-serif`;
      g.fillText('Mermaid', this.cam.x + 215 * u, this.cam.y + 38 * u);
      g.fillText('Dance', this.cam.x + 235 * u, this.cam.y + 66 * u);
    } else if (L.tall) {
      if ((H.title - this.cam.y - 60) * this.k > 58 * this.k0 || (this.vw - 440) * this.k > 300 * this.k0)
        g.fillText('Mermaid Dance', H.x, H.title);
    } else {
      g.fillText('Mermaid', H.x - 40, H.title - 66);
      g.fillText('Dance', H.x + 40, H.title);
    }
  }
  leaves(o) {
    const k = 1 - (o.ajar || 0) * 0.86,
      S = this.pics.leaf,
      g = this.g,
      H = 290 / 300;
    if (!S) return;
    for (const d of [-1, 1]) {
      g.save();
      g.translate(o.x + d * 84 * H, o.y + 4);
      g.scale(-d * k, 1);
      g.drawImage(S.c, -S.pad, -S.h + S.pad, S.w, S.h);
      g.restore();
    }
  }
  floor(p) {
    const w = p.w,
      c = Math.floor(p.x / T);
    for (let r = Math.floor(p.y / T); r < Math.floor(p.y / T) + 5; r++)
      if (w.solid(c, r) || w.tile(c, r) === LEDGE) return Math.max(0, r * T - p.y);
    return 999;
  }
  // The blur around her tail fin while it whirls.
  rotor(p) {
    const g = this.g,
      a = this.t * 26;
    g.save();
    g.translate(p.x, p.y + 4);
    g.scale(1, 0.26);
    g.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      g.strokeStyle = i ? 'rgba(233,253,255,.8)' : 'rgba(143,224,230,.9)';
      g.lineWidth = 9 - i * 2;
      g.beginPath();
      g.arc(0, 0, 50 - i * 9, a + i * 2.1, a + i * 2.1 + 1.7);
      g.stroke();
    }
    g.restore();
  }
  // Ribbons of water going round her. Sideways, their outside edge is exactly as far as the spin reaches.
  swoosh(p, k) {
    const g = this.g,
      a = k * PI * 3 * p.face;
    g.save();
    g.translate(p.x, p.y - FEEL.spinUp);
    g.scale(1, 0.42);
    g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const q = i / 9,
        wd = 26 * (1 - q) + 3;
      g.strokeStyle = i % 3 ? `rgba(233,253,255,${(1 - q) * 0.95})` : `rgba(127,220,230,${(1 - q) * 0.95})`;
      g.lineWidth = wd;
      g.beginPath();
      g.arc(0, 0, p.reach - wd / 2, a - p.face * q * 2.5 - 0.32, a - p.face * q * 2.5 + 0.05);
      g.stroke();
    }
    g.restore();
  }
  // The factory: pipes, vats and windows, all of them sticky.
  works(w) {
    const g = this.g,
      c = this.cam,
      W = this.vw,
      H = this.vh,
      t = this.t;
    this.wash(w.L.look.sky);
    const up = c.y * 0.08,
      top = H * 0.16;
    this.strip(
      'window',
      0.1,
      340,
      top - 8,
      top + 200,
      (d, i, x) => {
        d.fillStyle = '#ffd9b8';
        d.beginPath();
        d.roundRect(x + 60, top, 130, 190, 65);
        d.fill();
        d.strokeStyle = '#8a5fa8';
        d.lineWidth = 9;
        d.stroke();
        d.beginPath();
        d.moveTo(x + 125, top);
        d.lineTo(x + 125, top + 190);
        d.moveTo(x + 60, top + 96);
        d.lineTo(x + 190, top + 96);
        d.stroke();
      },
      -up,
    );
    // The tanks stay as they are. What is in them does not.
    const step = 420,
      N = Math.max(5, Math.ceil(W / step) + 2),
      tall = (i) => 190 + rand(i) * 130;
    this.strip(
      'tank',
      0.2,
      step,
      H - 330,
      H + 60,
      (d, i, x) => {
        const y = H - tall(i);
        d.fillStyle = '#8260a8';
        d.beginPath();
        d.roundRect(x, y, 230, tall(i) + 80, 28);
        d.fill();
        d.fillStyle = '#5c3f82';
        d.beginPath();
        d.roundRect(x + 24, y + 40, 182, tall(i), 20);
        d.fill();
      },
      -up,
    );
    const L = Math.round(N * step * this.k) / this.k,
      o = c.x * 0.2;
    for (let i = 0; i < N * 2; i++) {
      const m = i % N,
        x = i * step * (L / (N * step)) - (((o % L) + L) % L);
      if (x > W || x < -240) continue;
      const lv = H - tall(m) - up + 84 + Math.sin(t * 0.7 + m) * 8;
      g.fillStyle = ['#ff9cc4', '#a7e08a', '#ffd45e', '#9fc6ff'][m % 4];
      g.beginPath();
      g.moveTo(x + 24, H + 4);
      g.lineTo(x + 24, lv);
      for (let k = 0; k <= 182; k += 26) g.lineTo(x + 24 + k, lv + Math.sin(k * 0.07 + t * 2 + m) * 4);
      g.lineTo(x + 206, H + 4);
      g.fill();
      g.fillStyle = '#ffffff66';
      g.beginPath();
      for (let k = 0; k < 3; k++) {
        const q = (t * 0.16 + rand(m * 3 + k)) % 1,
          X = x + 60 + k * 50,
          Y = H + 20 - q * (H - lv + 10);
        g.moveTo(X + 7 + k * 2, Y);
        g.arc(X, Y, 7 + k * 2, 0, 7);
      }
      g.fill();
    }
    // Every pipe ends where the next one starts.
    const n1 = Math.max(5, Math.ceil(W / 560) + 2),
      at = (k) => H * (0.1 + rand(((k % n1) + n1) % n1) * 0.3);
    this.strip(
      'duct',
      0.34,
      560,
      H * 0.1 - 40,
      H * 0.4 + 40,
      (d, i, x) => {
        const y = at(i),
          z = at(i + 1),
          v = z > y ? 1 : -1;
        d.strokeStyle = '#6d4a92';
        d.lineWidth = 34;
        d.lineJoin = 'round';
        d.lineCap = 'butt';
        d.beginPath();
        d.moveTo(x - 2, y);
        d.lineTo(x + 330, y);
        d.lineTo(x + 330, z);
        d.lineTo(x + 562, z);
        d.stroke();
        d.strokeStyle = '#8d68b4';
        d.lineWidth = 9;
        d.beginPath();
        d.moveTo(x - 2, y - 8);
        d.lineTo(x + 330 + v * 8, y - 8);
        d.lineTo(x + 330 + v * 8, z - 8);
        d.lineTo(x + 562, z - 8);
        d.stroke();
        d.fillStyle = '#55387a';
        d.fillRect(x + 90, y - 24, 18, 48);
        d.fillRect(x + 440, z - 24, 18, 48);
      },
      -up * 2,
    );
  }
  // Jelly floors and belts move, so they are not part of the painted ground.
  jelly(w, cols) {
    const g = this.g,
      t = this.t,
      hit = this.wob;
    for (let x = cols[0]; x <= cols[1]; x++)
      for (let y = 0; y < w.H; y++) {
        const v = w.tile(x, y),
          X = x * T,
          Y = y * T;
        if (v === 8 || v === 9) {
          const d = v === 9 ? 1 : -1;
          g.fillStyle = '#5c4a72';
          g.fillRect(X - 0.5, Y + 20, T + 1, 30);
          g.fillStyle = '#6f5c86';
          g.fillRect(X + 6, Y + 28, T - 12, 14);
          g.fillStyle = '#4a3a5e';
          g.fillRect(X - 0.5, Y - 2, T + 1, 25);
          g.save();
          g.beginPath();
          g.rect(X - 0.5, Y - 2, T + 1, 25);
          g.clip();
          g.fillStyle = '#ffd45e';
          const o = (t * FEEL.belt * d) % 24;
          for (let i = -2; i < 4; i++) {
            const q = X + i * 24 + o;
            g.beginPath();
            g.moveTo(q, Y - 2);
            g.lineTo(q + 10, Y - 2);
            g.lineTo(q + 10 + d * 8, Y + 7);
            g.lineTo(q + d * 8, Y + 7);
            g.fill();
          }
          g.restore();
          g.fillStyle = '#8f97ad';
          g.beginPath();
          g.arc(X + 24, Y + 14, 7, 0, 7);
          g.fill();
          continue;
        }
        if (v !== 7 || w.tile(x, y - 1) === 7) continue;
        let n = 1;
        while (w.tile(x, y + n) === 7) n++;
        const at = (px) => {
          let q = Math.sin(px * 0.05 + t * 2.4) * 2;
          if (hit && hit.t < 1.1 && Math.abs(hit.y - Y) < 6)
            q += Math.cos(hit.t * 24 - Math.abs(px - hit.x) * 0.03) * hit.k * Math.exp(-hit.t * 3.4 - Math.abs(px - hit.x) * 0.006);
          return q;
        };
        g.fillStyle = '#ff7ab0';
        g.beginPath();
        g.moveTo(X - 0.5, Y + n * T + 1);
        for (let i = 0; i <= T; i += 8) g.lineTo(X + i + (i ? 0.5 : -0.5), Y - 1 + at(X + i));
        g.lineTo(X + T + 0.5, Y + n * T + 1);
        g.fill();
        g.strokeStyle = '#ffd6e6';
        g.lineWidth = 7;
        g.beginPath();
        for (let i = 0; i <= T; i += 8) g.lineTo(X + i, Y + 2 + at(X + i));
        g.stroke();
        g.fillStyle = '#e8548f55';
        g.beginPath();
        g.arc(X + 10 + rand(x) * 26, Y + 20 + rand(x * 3) * (n * T - 34), 5 + rand(x * 7) * 5, 0, 7);
        g.fill();
      }
    if (hit) hit.t += this.dt || 0;
  }
  // front: the steam itself. Otherwise the pipe it comes out of.
  steam(w, sx, front) {
    const g = this.g,
      t = this.t;
    for (const j of w.jets) {
      const x = (j.x0 + 1) * T,
        b = (j.bottom + 1) * T,
        top = j.top * T,
        on = w.blows(j);
      if (x < sx - 160 || x > sx + this.vw + 160) continue;
      if (!front) {
        if (j.bottom < 27) {
          g.fillStyle = '#6b7690';
          g.fillRect(x - 52, b - 26, 104, 26);
          g.fillStyle = '#c4cad8';
          g.fillRect(x - 58, b - 34, 116, 13);
        }
        if (!on && j.beat) {
          const left = j.beat[0] + j.beat[1] - ((w.t + (j.at || 0)) % (j.beat[0] + j.beat[1]));
          if (left < 0.45) {
            g.fillStyle = '#ffffffb0';
            for (let i = 0; i < 4; i++) {
              g.beginPath();
              g.arc(x + Math.sin(t * 30 + i * 2) * 26, Math.min(b, w.H * T) - 30 - i * 14, 10, 0, 7);
              g.fill();
            }
          }
        }
        continue;
      }
      if (!on) continue;
      const h = b - top,
        s = g.createLinearGradient(0, top, 0, b);
      s.addColorStop(0, '#ffffff00');
      s.addColorStop(0.16, '#ffffff66');
      s.addColorStop(1, '#ffffffa8');
      g.fillStyle = s;
      g.fillRect(x - 40, top, 80, h);
      for (let i = 0; i < h / 34; i++) {
        const q = (t * 1.5 + rand(i + j.x0)) % 1,
          y = b - q * h;
        g.fillStyle = `rgba(255,255,255,${0.62 * (1 - q * 0.75)})`;
        g.beginPath();
        g.arc(x + Math.sin(i * 2.3 + t * 3) * (20 + q * 16), y, 13 + q * 17, 0, 7);
        g.fill();
      }
    }
  }
  // A city, a long way down: towers with their lights on, and little headlights going by.
  city(w) {
    const g = this.g,
      c = this.cam,
      W = this.vw,
      H = this.vh,
      t = this.t;
    this.wash(w.L.look.sky);
    const up = c.y * 0.08;
    const tower = (d, x, w1, h, col, lit, i) => {
      const y = H - h;
      d.fillStyle = col;
      const top = i % 3;
      d.beginPath();
      if (top === 0) d.roundRect(x, y, w1, h + 200, [w1 / 2, w1 / 2, 0, 0]);
      else if (top === 1) {
        d.moveTo(x, H + 190);
        d.lineTo(x, y + 30);
        d.lineTo(x + w1 / 2, y - 26);
        d.lineTo(x + w1, y + 30);
        d.lineTo(x + w1, H + 190);
      } else d.roundRect(x, y, w1, h + 200, 12);
      d.fill();
      d.fillStyle = lit;
      for (let r = 0; r < h / 44 - 1; r++)
        for (let q = 0; q < Math.floor(w1 / 40); q++)
          if (rand(i * 31 + r * 7 + q * 3) > 0.42) {
            d.beginPath();
            d.roundRect(x + 14 + q * 38, y + 56 + r * 44, 18, 22, 6);
            d.fill();
          }
    };
    this.strip('far', 0.07, 190, H - 480, H + 100, (d, i, x) => tower(d, x, 120, 250 + rand(i) * 190, '#3a5698', '#8fb4dd', i), -up);
    for (let k = 0; k < 2; k++)
      for (let i = 0; i < 9; i++) {
        const d = k ? -1 : 1,
          q = ((((i * 260 + t * 70 * d * (1 + k * 0.3) - c.x * 0.1) % (W + 300)) + W + 300) % (W + 300)) - 150,
          y = H * (0.42 + k * 0.11) - up;
        g.fillStyle = k ? '#ff9d8a' : '#fff1b8';
        g.beginPath();
        g.ellipse(q, y, 13, 5, 0, 0, 7);
        g.fill();
        g.globalAlpha = 0.25;
        g.beginPath();
        g.ellipse(q - d * 24, y, 26, 3, 0, 0, 7);
        g.fill();
        g.globalAlpha = 1;
      }
    this.strip(
      'near',
      0.18,
      270,
      H - 400,
      H + 180,
      (d, i, x) => tower(d, x + rand(i) * 40, 160, 150 + rand(i * 3) * 210, '#2c4482', '#ffe08a', i + 1),
      -up * 2,
    );
    this.strip(
      'signs',
      0.3,
      420,
      -130,
      H * 0.2 + 120,
      (d, i, x) => {
        const y = H * 0.2 + rand(i) * 60;
        d.strokeStyle = '#233767';
        d.lineWidth = 10;
        d.beginPath();
        d.moveTo(x, -140);
        d.lineTo(x, y);
        d.stroke();
        d.fillStyle = '#233767';
        d.beginPath();
        d.roundRect(x - 60, y, 120, 46, 12);
        d.fill();
        d.fillStyle = '#7fc4cf';
        d.beginPath();
        const v = i % 2 ? 1 : -1;
        d.moveTo(x + v * 36, y + 23);
        d.lineTo(x + v * 14, y + 9);
        d.lineTo(x + v * 14, y + 18);
        d.lineTo(x - v * 36, y + 18);
        d.lineTo(x - v * 36, y + 28);
        d.lineTo(x + v * 14, y + 28);
        d.lineTo(x + v * 14, y + 37);
        d.fill();
      },
      -up * 2,
    );
  }
  // It is back.
  sea(base, H, W) {
    const g = this.g,
      t = this.t;
    [
      ['#5cc3cf', 26, 0.9, 7],
      ['#3fabc0', 74, 1.3, 9],
      ['#2f93b0', 132, 1.7, 11],
    ].forEach(([c, d, v, a], k) => {
      g.fillStyle = c;
      g.beginPath();
      g.moveTo(0, H);
      for (let x = 0; x <= W + 24; x += 24) g.lineTo(x, base + d + Math.sin(x * 0.014 * (1 + k * 0.2) + t * v + k * 2) * a);
      g.lineTo(W, H);
      g.fill();
      g.strokeStyle = '#e9fdff';
      g.lineWidth = 5;
      g.globalAlpha = 0.75;
      g.beginPath();
      for (let x = 0; x <= W + 24; x += 24) g.lineTo(x, base + d + Math.sin(x * 0.014 * (1 + k * 0.2) + t * v + k * 2) * a);
      g.stroke();
      g.globalAlpha = 1;
    });
  }
  // Home, seen from the other side.
  other(w) {
    const g = this.g,
      W = this.vw,
      H = this.vh;
    this.flat = true;
    g.save();
    g.translate(0, H);
    g.scale(1, -1);
    this.sky(w);
    g.restore();
    this.flat = false;
    this.wash(['#7a5cc8b0', '#e08ac890', '#ffd9a870']);
    void W;
  }
  // The Undertow: water going around and around, with a face in it.
  // A soft white lump, painted from a few circles.
  puff(x, y, wd, a = 1, k = 1, c = '#fff') {
    const g = this.g,
      r = 21 * k,
      n = Math.max(3, Math.round(wd / 34));
    g.save();
    g.globalAlpha *= a;
    g.fillStyle = c === '#fff' ? '#b9caf0' : '#454e86';
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const X = x - wd / 2 + r + ((wd - r * 2) * i) / (n - 1);
      g.moveTo(X + r, y + 7);
      g.arc(X, y + 7, r * (i % 2 ? 1 : 0.86), 0, 7);
    }
    g.fill();
    g.fillStyle = c;
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const X = x - wd / 2 + r + ((wd - r * 2) * i) / (n - 1),
        q = r * (i % 2 ? 1.05 : 0.86);
      g.moveTo(X + q, y);
      g.arc(X, y, q, 0, 7);
    }
    g.fill();
    g.restore();
  }
  flashy(x, y0, y1) {
    const g = this.g;
    g.lineJoin = 'round';
    for (const [c, wd] of [
      ['#ffd45e', 20],
      ['#fffbe6', 9],
    ]) {
      g.strokeStyle = c;
      g.lineWidth = wd;
      g.beginPath();
      g.moveTo(x, y0);
      const n = Math.max(3, Math.round((y1 - y0) / 60));
      for (let i = 1; i < n; i++) g.lineTo(x + (i % 2 ? 17 : -17), y0 + ((y1 - y0) * i) / n);
      g.lineTo(x, y1);
      g.stroke();
    }
    g.fillStyle = '#fffbe6';
    g.beginPath();
    g.ellipse(x, y1, 46, 11, 0, 0, 7);
    g.fill();
  }
  // The line. Somebody is holding the other end.
  string(L) {
    const g = this.g;
    g.strokeStyle = '#ffffffd0';
    g.lineWidth = 3;
    g.beginPath();
    L.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x * T, y * T + Math.sin(this.t * 3 + i) * 5));
    g.stroke();
    const n = L.length - 1,
      q = (this.t * 0.09) % 1,
      i = Math.min(n - 1, Math.floor(q * n)),
      k = q * n - i,
      X = (L[i][0] + (L[i + 1][0] - L[i][0]) * k) * T,
      Y = (L[i][1] + (L[i + 1][1] - L[i][1]) * k) * T;
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(X, Y, 7, 0, 7);
    g.fill();
  }
  gusts(w, sx, sy) {
    const g = this.g;
    g.strokeStyle = '#ffffffb0';
    g.lineWidth = 4;
    g.lineCap = 'round';
    for (const z of w.L.winds) {
      const x0 = z.x0 * T,
        wd = (z.x1 - z.x0 + 1) * T,
        y0 = z.y0 * T,
        h = (z.y1 - z.y0 + 1) * T;
      if (x0 > sx + this.vw || x0 + wd < sx) continue;
      const c = z.beat ? (w.t + (z.at || 0)) % (z.beat[0] + z.beat[1]) : 0,
        on = !z.beat || c < z.beat[0],
        v = z.v * (z.lane && w.halt.has(z.lane) ? -1 : 1),
        d = sign(v);
      const a = on ? (z.beat ? clamp(Math.min(c, z.beat[0] - c) * 4, 0, 1) : 1) : 0;
      if (!a) continue;
      for (let i = 0; i < 22; i++) {
        const q = (((rand(i * 3.1) * wd + this.t * Math.abs(v) * 2.2 * (0.7 + rand(i + 7) * 0.6)) % wd) + wd) % wd,
          X = d > 0 ? x0 + q : x0 + wd - q,
          Y = y0 + rand(i + 40) * h,
          e = Math.min(q, wd - q) / 90,
          l = 60 + rand(i + 2) * 70;
        if (Y < sy - 20 || Y > sy + this.vh + 20) continue;
        g.globalAlpha = clamp(e, 0, 1) * a * 0.8;
        g.beginPath();
        g.moveTo(X - d * l, Y);
        g.quadraticCurveTo(X - d * l * 0.4, Y - 9, X, Y);
        if (i % 3 === 0) g.arc(X, Y - 9, 9, PI / 2, PI / 2 - d * 4.2, d > 0);
        g.stroke();
      }
    }
    g.globalAlpha = 1;
  }
  weather(w) {
    const g = this.g,
      c = this.cam,
      W = this.vw,
      H = this.vh,
      t = this.t;
    this.wash(['#3f8fdc', '#7cc3f2', '#cfeaf8', '#f6f0e4']);
    const h = clamp(1 - c.y / (w.H * T), 0, 1);
    g.fillStyle = '#fff6d0';
    g.beginPath();
    g.arc(W * 0.78 - c.x * 0.012, 118 + h * 40, 60, 0, 7);
    g.fill();
    g.fillStyle = '#ffffff55';
    g.beginPath();
    g.arc(W * 0.78 - c.x * 0.012, 118 + h * 40, 84 + Math.sin(t) * 4, 0, 7);
    g.fill();
    const y0 = H * 0.86 + h * 130 - 60;
    g.fillStyle = '#3f9fc4';
    g.fillRect(0, y0, W, H - y0 + 4);
    g.fillStyle = '#8fd3e6';
    for (let i = 0; i < 9; i++) {
      const x = ((((i * 173 + t * 9 - c.x * 0.02) % (W + 90)) + W + 90) % (W + 90)) - 60;
      g.fillRect(x, y0 + 8 + (i % 3) * 15, 60, 3);
    }
    const row = (key, f, step, y, r, col) =>
      this.strip(
        key,
        f,
        step,
        0,
        300,
        (d, i, x) => {
          d.fillStyle = col;
          d.beginPath();
          for (let k = 0; k < 5; k++) {
            const q = r * (0.6 + rand(i * 7 + k) * 0.6),
              X = x + step * 0.2 + k * r * 0.86,
              Y = 200 + rand(i + k * 3) * 16;
            d.moveTo(X + q, Y);
            d.arc(X, Y, q, 0, 7);
          }
          d.fill();
        },
        y - c.y * f * 0.5,
      );
    row('wcl1', 0.06, 460, H * 0.36, 46, '#e6f2fb');
    row('wcl2', 0.16, 560, H * 0.62, 74, '#f4f9ff');
  }
  // A big wheel, far too slow to be in a hurry.
  wheels(w, seen) {
    const g = this.g;
    for (const [x, y, r] of w.L.hubs) {
      if (!seen(x * T, r * T + 160)) continue;
      const X = x * T,
        Y = y * T,
        R = r * T;
      g.strokeStyle = '#ffe08a88';
      g.lineWidth = 6;
      g.beginPath();
      g.arc(X, Y, R, 0, 7);
      g.stroke();
      g.lineWidth = 5;
      g.beginPath();
      for (const o of w.things)
        if (o.ring && Math.abs(o.x0 - X) < 30) {
          g.moveTo(X, Y);
          g.lineTo(o.x, o.y + 8);
        }
      g.stroke();
      this.put('star', X, Y, { mid: true, sx: 1.6, sy: 1.6, rot: this.t * 0.4 });
    }
  }
  ropes(w) {
    const g = this.g;
    g.lineCap = 'round';
    for (const z of w.L.ropes) {
      const sag = Math.sin(this.t * 3 + z.x0) * 2,
        P = () => {
          g.beginPath();
          g.moveTo(z.x0 * T, z.y0 * T);
          g.quadraticCurveTo(((z.x0 + z.x1) / 2) * T, ((z.y0 + z.y1) / 2) * T + sag, z.x1 * T, z.y1 * T);
          g.stroke();
        };
      g.strokeStyle = '#7b86b8';
      g.lineWidth = 9;
      P();
      g.strokeStyle = '#ffffff';
      g.lineWidth = 4;
      P();
      const d = sign(z.x1 - z.x0);
      g.fillStyle = '#ffd45e';
      for (let i = 0; i < 5; i++) {
        const q = (i / 5 + this.t * 0.16) % 1,
          X = (z.x0 + (z.x1 - z.x0) * q) * T,
          Y = (z.y0 + (z.y1 - z.y0) * q) * T,
          a = Math.atan2(z.y1 - z.y0, z.x1 - z.x0);
        g.save();
        g.translate(X, Y);
        g.rotate(a);
        g.globalAlpha = Math.sin(q * PI) * 0.9;
        g.beginPath();
        g.moveTo(-6, -8);
        g.lineTo(8, 0);
        g.lineTo(-6, 8);
        g.fill();
        g.restore();
      }
      void d;
    }
  }
  specks(n, f, a) {
    const g = this.g,
      W = this.vw,
      H = this.vh,
      c = this.cam;
    for (let i = 0; i < n; i++) {
      const x = (((rand(i) * W * 1.1 - c.x * f) % (W * 1.1)) + W * 1.1) % (W * 1.1),
        y = (((rand(i + 70) * H * 1.1 - c.y * f) % (H * 1.1)) + H * 1.1) % (H * 1.1),
        r = 1.2 + rand(i + 9) * 2.4;
      g.globalAlpha = a * (0.6 + 0.4 * Math.sin(this.t * (1 + rand(i + 3)) + i));
      g.fillStyle = i % 7 ? '#fff' : '#ffe08a';
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  starry(w) {
    const g = this.g,
      c = this.cam,
      W = this.vw,
      H = this.vh,
      t = this.t;
    this.wash(['#141a4a', '#27307a', '#4a4fa6', '#8a78c0']);
    this.specks(70, 0.03, 0.9);
    const mx = W * 0.8 - c.x * 0.01,
      my = 130;
    g.fillStyle = '#fff3c4';
    g.beginPath();
    g.arc(mx, my, 54, 0, 7);
    g.fill();
    g.fillStyle = '#ecdca0';
    g.beginPath();
    g.arc(mx - 18, my - 16, 9, 0, 7);
    g.arc(mx + 20, my + 14, 12, 0, 7);
    g.fill();
    g.strokeStyle = '#ffffffc0';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(mx - 8, my + 54);
    g.lineTo(mx - 60, H);
    g.stroke();
    void t;
    this.strip(
      'scaf',
      0.14,
      520,
      H * 0.3,
      H + 40,
      (d, i, x) => {
        const h = H * (0.42 + rand(i) * 0.2);
        d.strokeStyle = '#3b418c';
        d.lineWidth = 12;
        d.beginPath();
        d.moveTo(x + 60, H + 40);
        d.lineTo(x + 60, H - h);
        d.moveTo(x + 190, H + 40);
        d.lineTo(x + 190, H - h);
        for (let y = H - h; y < H; y += 78) {
          d.moveTo(x + 40, y);
          d.lineTo(x + 210, y);
        }
        d.stroke();
        d.fillStyle = '#ffd98a';
        for (let k = 0; k < 3; k++) {
          d.beginPath();
          d.arc(x + 80 + k * 46, H - h - 14, 9, 0, 7);
          d.fill();
        }
      },
      -c.y * 0.06,
    );
  }
  space(w) {
    const g = this.g,
      c = this.cam,
      W = this.vw,
      H = this.vh,
      t = this.t;
    this.wash(['#0d1030', '#1a1d4e', '#2c2a66']);
    this.specks(110, 0.02, 1);
    const x = W * 0.3 - c.x * 0.02,
      y = H * 0.98 - c.y * 0.02 + 170,
      r = 300;
    g.fillStyle = '#5fc0e833';
    g.beginPath();
    g.arc(x, y, r + 26, 0, 7);
    g.fill();
    g.fillStyle = '#2f8fd6';
    g.beginPath();
    g.arc(x, y, r, 0, 7);
    g.fill();
    g.fillStyle = '#58b84e';
    g.beginPath();
    g.ellipse(x - 90, y - 210, 74, 34, -0.4, 0, 7);
    g.ellipse(x + 100, y - 170, 90, 44, 0.5, 0, 7);
    g.fill();
    g.fillStyle = '#ffffffb0';
    g.beginPath();
    g.ellipse(x - 10 + Math.sin(t * 0.1) * 30, y - 246, 90, 12, 0.05, 0, 7);
    g.ellipse(x + 130 + Math.sin(t * 0.1) * 20, y - 110, 70, 12, 0.6, 0, 7);
    g.fill();
    g.strokeStyle = '#ffffffa0';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + 40, y - 290);
    g.lineTo(W * 0.72, -10);
    g.stroke();
  }
  owl(w, b) {
    const t = this.t,
      nap = b.soft || b.st === 'end' || b.st === 'lull',
      hot = b.flash > 0,
      jig = b.st === 'ouch' || b.st === 'shake' ? Math.sin(t * 46) * 5 : 0,
      k = b.st === 'intro' ? clamp(b.tm / 1.1, 0.05, 1) : 1,
      dive = b.st === 'swoop' && !b.calm,
      beat = b.st === 'flap' ? 22 : 9,
      n = nap ? 'owlnap' : b.st === 'swoop' ? 'owlmad' : Math.floor(t * beat) % 2 ? 'owl1' : 'owl2',
      br = nap ? Math.sin(t * 2.2) * 0.03 : 0;
    if (b.st === 'flap' && b.tm > 0.5) {
      const g = this.g;
      g.strokeStyle = '#ffffffa0';
      g.lineWidth = 5;
      g.lineCap = 'round';
      for (let i = 0; i < 10; i++) {
        const d = i % 2 ? 1 : -1,
          q = (t * 1.8 + i / 10) % 1,
          X = b.x + d * (90 + q * 420),
          Y = b.y - 90 + (i - 5) * 26 + 60;
        g.globalAlpha = 1 - q;
        g.beginPath();
        g.moveTo(X, Y);
        g.lineTo(X + d * 60, Y);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    if (hot) this.g.globalAlpha = 0.5;
    this.put(n, b.x + jig, b.y + 6, {
      flip: b.face > 0,
      sx: k * (1 + br),
      sy: k * (1 - br),
      rot: dive ? b.face * 0.35 : b.st === 'lull' ? Math.sin(t * 5) * 0.2 : 0,
    });
    this.g.globalAlpha = 1;
    if (b.soft) this.arrow(b.x, b.y - 176);
    if (nap) {
      const g = this.g;
      g.fillStyle = '#fff';
      for (let i = 0; i < 2; i++) {
        const q = (t * 0.45 + i / 2) % 1;
        g.globalAlpha = 1 - q;
        g.font = `800 ${22 + q * 22}px 'Sansita Swashed', cursive`;
        g.fillText('Z', b.x + 60 + q * 40, b.y - 120 - q * 80);
      }
      g.globalAlpha = 1;
    }
  }
  hook(w, b) {
    const g = this.g,
      t = this.t,
      end = b.st === 'end',
      jig = b.st === 'ouch' || b.st === 'shake' ? Math.sin(t * 46) * 5 : b.soft ? Math.sin(t * 30) * 2 : 0,
      k = b.st === 'intro' ? clamp(b.tm / 1.1, 0.05, 1) : 1,
      x = b.x + jig,
      y = b.y + (b.soft || end ? 34 : 0),
      sway = b.st === 'drift' ? Math.cos(t * 1.1) * 0.2 : b.st === 'drag' && !b.calm ? -b.way * 0.25 : 0;
    if (b.st === 'cast') {
      const f = w.L.boss.y;
      g.strokeStyle = 'rgba(255,214,94,.8)';
      g.lineWidth = 4;
      g.setLineDash([12, 12]);
      g.beginPath();
      g.moveTo(b.x, b.y);
      g.lineTo(b.x, f);
      g.stroke();
      g.setLineDash([]);
      g.beginPath();
      g.ellipse(b.x, f - 2, 54, 10, 0, 0, 7);
      g.stroke();
    }
    if (!end) {
      g.strokeStyle = '#fff';
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(x + 32 - sway * 160, y - 180);
      g.lineTo(x + 40 - sway * 900, y - 1100);
      g.stroke();
    }
    if (b.flash > 0) g.globalAlpha = 0.5;
    this.put('hook', x, y + 6, { sx: k, sy: k, rot: end ? 1.35 : sway });
    if (end) this.put('wormhappy', b.x - 110, b.y + 4 - Math.abs(Math.sin(t * 4)) * 16, { flip: true });
    else
      this.put(b.soft || b.st === 'ouch' ? 'wormhappy' : 'worm', x - 30, y - 34 + Math.sin(t * 6) * 3, {
        sx: k * 0.86,
        sy: k * 0.86,
        rot: sway + Math.sin(t * 7) * 0.08,
      });
    g.globalAlpha = 1;
    if (b.soft) this.arrow(b.x, b.y - 190);
  }
  dust(o) {
    const g = this.g;
    const W = o.wide * T;
    g.fillStyle = '#bdb1cf';
    g.beginPath();
    g.moveTo(o.x - W / 2, o.y + 14);
    for (let i = 0; i <= o.wide * 2; i++)
      g.quadraticCurveTo(o.x - W / 2 + (i - 0.5) * 24, o.y - 12 - (i % 3) * 3, o.x - W / 2 + i * 24, o.y - 2);
    g.lineTo(o.x + W / 2, o.y + 14);
    g.quadraticCurveTo(o.x, o.y + 34, o.x - W / 2, o.y + 14);
    g.fill();
    g.fillStyle = '#e6dff2';
    for (let i = 0; i < o.wide * 2; i++) {
      g.beginPath();
      g.ellipse(o.x - W / 2 + 14 + i * 24, o.y + 5 + (i % 2) * 7, 7, 4, 0, 0, 7);
      g.fill();
    }
  }
  storm(b) {
    const g = this.g,
      t = this.t,
      soft = b.soft,
      hot = b.flash > 0,
      end = b.st === 'end',
      s = b.swell || 0,
      jig = b.st === 'ouch' || b.st === 'shake' ? Math.sin(t * 46) * 5 : s > 0.3 ? Math.sin(t * 60) * 5 * s : 0,
      in1 = b.st === 'intro' ? clamp(b.tm / 1.1, 0.05, 1) : 1,
      k = in1 * (1 + s * 0.24),
      sq = soft ? 0.74 : b.st === 'fall' ? 1.16 : 1,
      x = b.x + jig,
      y = b.y - 62 * sq;
    const mixc = (p, q, u) => {
        const f = (z, i) => parseInt(z.slice(1 + i * 2, 3 + i * 2), 16);
        return `rgb(${[0, 1, 2].map((i) => Math.round(mix(f(p, i), f(q, i), u))).join()})`;
      },
      body = hot ? '#fff' : end ? '#ffffff' : soft ? '#dbe6fb' : mixc('#7f8cc0', '#8a5a9c', s),
      low = hot ? '#fff' : end ? '#cfdcf5' : soft ? '#b4c5ec' : mixc('#59639c', '#613c78', s);
    if (soft || (end && b.tm < 3)) {
      g.strokeStyle = '#8fd3f2';
      g.lineWidth = 5;
      g.lineCap = 'round';
      for (let i = 0; i < 9; i++) {
        const q = (t * 2.2 + (i / 9) * 3) % 1,
          X = x - 84 + i * 21;
        g.beginPath();
        g.moveTo(X, y + 20 + q * 60);
        g.lineTo(X - 3, y + 34 + q * 60);
        g.stroke();
      }
    }
    g.save();
    g.translate(x, y);
    g.scale(k * (soft ? 1.14 : 1), k * sq);
    const P = [
      [-82, 14, 40],
      [-46, -22, 46],
      [6, -36, 54],
      [56, -20, 46],
      [86, 16, 38],
      [40, 26, 42],
      [-6, 28, 46],
      [-48, 26, 42],
    ];
    g.fillStyle = '#fff6f0';
    g.beginPath();
    for (const [a, c, r] of P) {
      g.moveTo(a + r + 5, c);
      g.arc(a, c, r + 5, 0, 7);
    }
    g.fill();
    g.fillStyle = low;
    g.beginPath();
    for (const [a, c, r] of P) {
      g.moveTo(a + r, c);
      g.arc(a, c, r, 0, 7);
    }
    g.fill();
    g.fillStyle = body;
    g.beginPath();
    for (const [a, c, r] of P) {
      g.moveTo(a + r * 0.92, c - 8);
      g.arc(a, c - 8, r * 0.92, 0, 7);
    }
    g.fill();
    g.restore();
    if (!hot)
      this.put(
        end ? 'stormhappy' : soft || b.st === 'ouch' ? 'stormsick' : s > 0.15 || b.st === 'fall' ? 'stormhold' : 'stormface',
        x + (b.face || 1) * 7 * k,
        y + 2,
        { mid: true, sx: k, sy: k * sq },
      );
    if (soft) this.arrow(x, y - 100);
  }
  under1(b) {
    const g = this.g,
      t = this.t,
      soft = b.soft || b.st === 'ouch',
      hot = b.flash > 0,
      pull = b.st === 'pull' && b.tm > 0.5,
      end = b.st === 'end',
      jig = b.st === 'ouch' || b.st === 'shake' || b.st === 'swirl' ? Math.sin(t * 46) * 5 : 0,
      k = (end ? mix(1, 0.62, clamp(b.tm / 1.5, 0, 1)) : 1) * (b.st === 'intro' ? clamp(b.tm / 1.1, 0.05, 1) : 1),
      x = b.x + jig,
      y = b.y - 75 * k - (end ? 0 : 0),
      a = b.spin || 0;
    g.save();
    g.translate(x, y);
    g.scale(k, k * (soft ? 0.88 : 1));
    if (pull) {
      g.strokeStyle = '#ffffff80';
      g.lineWidth = 5;
      g.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const q = 1 - ((t * 1.1 + i / 16) % 1),
          r = 100 + q * 430,
          z = i * 2.4 + q * 1.6;
        g.globalAlpha = (1 - q) * 0.9;
        g.beginPath();
        g.arc(0, 0, r, z, z + 0.16 + 0.1 * q);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
    for (let i = 0; i < 9; i++) {
      const z = a * 0.8 + (i / 9) * PI * 2,
        r = 92 + Math.sin(t * 3 + i * 2) * 5;
      g.fillStyle = '#fff6f0';
      g.beginPath();
      g.ellipse(Math.cos(z) * r * 0.93, Math.sin(z) * r * 0.93, 38, 27, z + 1.2, 0, 7);
      g.fill();
    }
    g.fillStyle = hot ? '#fff' : '#2f7fc4';
    g.beginPath();
    g.arc(0, 0, 100, 0, 7);
    g.fill();
    if (!hot) {
      for (let i = 0; i < 9; i++) {
        const z = a * 0.8 + (i / 9) * PI * 2;
        g.fillStyle = i % 2 ? '#2f7fc4' : '#4a9fdc';
        g.beginPath();
        g.ellipse(Math.cos(z) * 84, Math.sin(z) * 84, 32, 21, z + 1.2, 0, 7);
        g.fill();
      }
      g.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        g.strokeStyle = ['#8fd3f2', '#1f5f9e', '#bfeaf8', '#1f5f9e'][i];
        g.lineWidth = 11 - i;
        g.beginPath();
        for (let q = 0; q <= 30; q++) {
          const z = a + (i * PI) / 2 + q * 0.13,
            r = 88 - q * 1.7;
          g.lineTo(Math.cos(z) * r, Math.sin(z) * r);
        }
        g.stroke();
      }
    }
    g.restore();
    if (!hot)
      this.put(end ? 'underhappy' : soft ? 'undersick' : pull ? 'undermouth' : 'underface', x + (b.face || 1) * 6 * k, y, {
        mid: true,
        sx: k,
        sy: k * (pull ? 1 + Math.sin(t * 24) * 0.05 : 1),
      });
    if (b.soft) {
      this.arrow(x, y - 132);
      this.put('plug', x, y + 38, { mid: true, sx: 0.72, sy: 0.72 });
    }
  }
  // Behind the walls it is pipes all the way back.
  plumbing(w) {
    const g = this.g,
      c = this.cam,
      W = this.vw,
      H = this.vh,
      t = this.t,
      up = c.y * 0.1;
    this.wash(w.L.look.sky);
    const pipe = (d, pts, w1, a, b1) => {
      d.lineJoin = 'round';
      d.lineCap = 'butt';
      d.beginPath();
      pts.forEach(([x, y], i) => (i ? d.lineTo(x, y) : d.moveTo(x, y)));
      d.strokeStyle = a;
      d.lineWidth = w1;
      d.stroke();
      d.save();
      d.translate(-w1 * 0.2, -w1 * 0.2);
      d.strokeStyle = b1;
      d.lineWidth = w1 * 0.16;
      d.stroke();
      d.restore();
    };
    this.strip(
      'back',
      0.08,
      330,
      -20,
      H + 180,
      (d, i, x) => {
        const y = H * (0.2 + rand(i) * 0.5);
        pipe(
          d,
          [
            [x, -30],
            [x, y],
            [x + 330, y],
            [x + 330, H + 190],
          ],
          46,
          '#276659',
          '#3a8172',
        );
      },
      -up,
    );
    const high = (i) => H * (0.3 + rand(i * 3) * 0.45);
    this.strip(
      'front',
      0.16,
      460,
      -20,
      H + 260,
      (d, i, x) => {
        const y = high(i);
        pipe(
          d,
          [
            [x + 80, H + 270],
            [x + 80, y],
            [x + 540, y],
          ],
          70,
          '#1f574d',
          '#2f7466',
        );
      },
      -up * 1.6,
    );
    const step = 460,
      N = Math.max(5, Math.ceil(W / step) + 2),
      L = Math.round(N * step * this.k) / this.k,
      o = c.x * 0.16;
    for (let i = 0; i < N * 2; i++) {
      const m = i % N,
        x = i * step * (L / (N * step)) - (((o % L) + L) % L);
      if (x > W || x < -400) continue;
      const y = high(m) - up * 1.6;
      g.save();
      g.translate(x + 300, y);
      g.rotate(t * (m % 2 ? 0.5 : -0.4));
      g.strokeStyle = '#153f38';
      g.lineWidth = 13;
      g.beginPath();
      g.arc(0, 0, 48, 0, 7);
      for (let k = 0; k < 3; k++) {
        g.moveTo(Math.cos(k * 1.047) * 48, Math.sin(k * 1.047) * 48);
        g.lineTo(-Math.cos(k * 1.047) * 48, -Math.sin(k * 1.047) * 48);
      }
      g.stroke();
      g.restore();
      this.put('gauge', x + 160, y - 62, { mid: true, a: 0.75 });
    }
  }
  // The pipes that she can travel in. They are made of glass, so that everybody can see who is coming.
  tubes(w, sx) {
    const g = this.g,
      t = this.t,
      C = (q) => (q + 0.5) * T,
      list = Object.values(w.L.tubes),
      from = {};
    for (const o of w.things) {
      if (o.t === 'pipe') from[o.tube] = [o.x, o.y - 30];
      if (o.t === 'knob') for (const id of o.ways) from[id] = [C(o.at[0]), C(o.at[1])];
    }
    g.lineJoin = 'round';
    g.lineCap = 'round';
    for (const id in w.L.tubes) {
      const o = w.L.tubes[id];
      o.line ||= (() => {
        const end = w.things.find((q) => q.t === 'spitter' && q.name === o.to);
        return [from[id], ...o.pts.map(([x, y]) => [C(x), C(y)]), ...(end ? [[end.x, end.y - 30]] : [])].filter(Boolean);
      })();
      const xs = o.line.map((q) => q[0]);
      if (Math.max(...xs) < sx - 80 || Math.min(...xs) > sx + this.vw + 80) o.off = true;
      else o.off = false;
    }
    const draw = (lw, col, only) => {
      for (const o of list) {
        if (o.off) continue;
        g.strokeStyle = typeof col === 'function' ? col(o) : col;
        g.lineWidth = lw;
        g.beginPath();
        o.line.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      }
      void only;
    };
    draw(80, '#fff6f0');
    draw(71, (o) => o.col);
    draw(54, '#1d4a44');
    draw(54, (o) => o.col + '40');
    g.save();
    g.translate(-14, -14);
    draw(6, '#ffffff66');
    g.restore();
    for (const o of w.things)
      if (o.t === 'knob') {
        const x = C(o.at[0]),
          y = C(o.at[1]),
          l = w.L.tubes[o.ways[o.s]].line,
          n = l.find((q) => Math.hypot(q[0] - x, q[1] - y) > 10) || l[1],
          a = Math.atan2(n[1] - y, n[0] - x);
        g.fillStyle = '#fff6f0';
        g.beginPath();
        g.arc(x, y, 47, 0, 7);
        g.fill();
        g.fillStyle = o.col;
        g.beginPath();
        g.arc(x, y, 40, 0, 7);
        g.fill();
        o.aim ??= a;
        let d = a - o.aim;
        d = Math.atan2(Math.sin(d), Math.cos(d));
        o.aim += d * Math.min(1, (this.dt || 0) * 14);
        g.save();
        g.translate(x, y);
        g.rotate(o.aim);
        g.fillStyle = '#fff6f0';
        g.beginPath();
        g.moveTo(30, 0);
        g.lineTo(2, -22);
        g.lineTo(2, -9);
        g.lineTo(-24, -9);
        g.lineTo(-24, 9);
        g.lineTo(2, 9);
        g.lineTo(2, 22);
        g.fill();
        g.restore();
      }
  }
  // Hairold. b.y is the mouth of the pipe that he is in.
  hair(w, b) {
    const g = this.g,
      t = this.t,
      B = w.L.boss,
      G0 = B.y;
    for (let i = 0; i < B.pipes.length; i++) {
      const q = B.pipes[i],
        x = (q.x + 0.5) * T,
        y = q.y * T,
        here = i === b.pipe && b.st === 'rattle',
        fake = i === b.fake && b.st === 'rattle',
        sh = here || fake ? Math.sin(t * 52 + i) * (here ? 5 : 4) : 0;
      g.save();
      g.translate(x + sh, y);
      if (q.up) g.scale(1, -1);
      g.fillStyle = '#fff6f0';
      g.beginPath();
      g.roundRect(-92, -34, 184, 40, 12);
      g.fill();
      g.fillStyle = '#5fb0a5';
      g.beginPath();
      g.roundRect(-87, -29, 174, 34, 9);
      g.fill();
      g.fillStyle = '#3f8a82';
      g.fillRect(-87, -8, 174, 7);
      g.fillStyle = '#17332f';
      g.beginPath();
      g.ellipse(0, -29, 76, 9, 0, 0, 7);
      g.fill();
      if (here || fake) {
        g.fillStyle = '#ffffffb0';
        for (let k = 0; k < 3; k++) {
          const u = (t * 2.4 + k / 3) % 1;
          g.beginPath();
          g.arc((k - 1) * 30, -34 - u * 46, 9 * (1 - u) + 3, 0, 7);
          g.fill();
        }
      }
      g.restore();
    }
    if (this.quack) {
      const q = this.quack;
      q.t += this.dt || 0;
      if (q.t > 1.1) this.quack = null;
      else
        this.put('duck', q.x, q.y + (q.up ? 1 : -1) * (30 + Math.sin(Math.min(1, q.t / 1.1) * PI) * 90), {
          mid: true,
          rot: Math.sin(q.t * 14) * 0.3,
        });
    }
    if (b.rise <= 0.02) return;
    const soft = b.soft || b.st === 'ouch',
      hot = b.flash > 0,
      wig = Math.sin(t * (soft ? 9 : 4)) * 0.03,
      jig = b.st === 'ouch' || b.st === 'shake' ? Math.sin(t * 46) * 6 : 0,
      free = b.st === 'end' || b.st === 'intro',
      H = 196;
    g.save();
    if (!free) {
      g.beginPath();
      if (b.up) g.rect(b.x - 300, b.y + 30, 600, 600);
      else g.rect(b.x - 300, b.y - 640, 600, 612);
      g.clip();
    }
    const y = b.up ? b.y + 20 + H * b.rise : b.y + (free ? 6 : 6 + H * (1 - b.rise));
    if (b.up) {
      g.translate(b.x + jig, b.y + 20);
      g.scale(1 + wig, -(1 - wig));
      this.put(hot ? 'hairold!' : 'hairold', 0, H * (1 - b.rise));
      g.restore();
    } else {
      this.put(hot ? 'hairold!' : 'hairold', b.x + jig, y, {
        sx: (1 + wig) * (free && b.st === 'end' ? 0.9 : 1),
        sy: (1 - wig) * (free && b.st === 'end' ? 0.9 : 1),
      });
      g.restore();
    }
    if (!hot && b.rise > 0.7)
      this.put(
        b.st === 'end' ? 'hairhappy' : soft ? 'hairdizzy' : 'hairface',
        b.x + jig + (b.face || 1) * 6,
        b.up ? b.y + 100 * b.rise : y - 96,
        { mid: true },
      );
    if (b.soft) {
      this.arrow(b.x, b.up ? b.y + 250 : b.y - 226);
      for (let i = 0; i < 3; i++)
        this.put('star', b.x + Math.cos(t * 5 + i * 2.1) * 84, (b.up ? b.y + 40 : b.y - 190) + Math.sin(t * 5 + i * 2.1) * 14, {
          mid: true,
          sx: 0.6,
          sy: 0.6,
        });
    }
    void G0;
  }
  // Very deep. Nothing but big slow shapes, and the odd speck that glows.
  deep(w) {
    const g = this.g,
      c = this.cam,
      W = this.vw,
      H = this.vh,
      t = this.t,
      up = c.y * 0.1;
    this.wash(w.L.look.sky);
    const row = (f, step, fn) => {
      const o = c.x * f,
        a = Math.floor(o / step) - 1;
      g.beginPath();
      for (let i = a; i < a + W / step + 3; i++) fn(i, i * step - o);
      g.fill();
    };
    g.fillStyle = '#3b2f78';
    row(0.1, 420, (i, x) => {
      const h = 220 + rand(i) * 260;
      g.moveTo(x, H + 10);
      g.quadraticCurveTo(x + 60, H - h * 1.1 - up, x + 130, H - h - up);
      g.quadraticCurveTo(x + 230, H - h * 0.7 - up, x + 330, H + 10);
    });
    g.fillStyle = '#2c2360';
    row(0.22, 560, (i, x) => {
      const h = 150 + rand(i * 3) * 190;
      g.moveTo(x, H + 10);
      for (let k = 0; k < 5; k++) g.quadraticCurveTo(x + k * 80 + 40, H - h * (0.6 + rand(i + k) * 0.6) - up, x + k * 80 + 80, H - 30 - up);
      g.lineTo(x + 420, H + 10);
    });
    const o = c.x * 0.15,
      a = Math.floor(o / 150) - 1;
    for (let i = a; i < a + W / 150 + 3; i++) {
      const x = i * 150 - o,
        y = (rand(i * 7) * H * 1.2 - t * (6 + rand(i) * 8)) % H;
      g.fillStyle = `rgba(160,235,225,${0.35 + 0.3 * Math.sin(t * 2 + i)})`;
      g.beginPath();
      g.arc(x, y < 0 ? y + H : y, 2.5 + rand(i) * 3, 0, 7);
      g.fill();
    }
  }
  // Shy stones and night stones. over: on top of the darkness.
  stones(w, cols, over) {
    const g = this.g,
      t = this.t;
    for (let x = cols[0]; x <= cols[1]; x++)
      for (let y = 0; y < w.H; y++) {
        const v = w.L.g[y * w.W + x];
        if (v !== SHY && v !== NIGHT) continue;
        const X = x * T,
          Y = y * T,
          here = w.lit(X + 24, Y + 24) === (v === SHY),
          day = v === SHY;
        if (here ? over === day : !over) continue;
        const L = w.L.g[y * w.W + x - 1] !== v,
          R = w.L.g[y * w.W + x + 1] !== v,
          r = [L ? 13 : 0, R ? 13 : 0, R ? 11 : 0, L ? 11 : 0];
        if (here) {
          g.fillStyle = day ? '#fff6f0' : '#0f2f3d';
          g.beginPath();
          g.roundRect(X - (L ? 3 : 0.5), Y - 3, T + (L ? 3 : 0.5) + (R ? 3 : 0.5), 34, r);
          g.fill();
          g.fillStyle = day ? '#ffcf6b' : '#1e7f86';
          g.beginPath();
          g.roundRect(X - (L ? 0 : 0.5), Y, T + (L ? 0 : 0.5) + (R ? 0 : 0.5), 28, r);
          g.fill();
          g.fillStyle = day ? '#fff0b8' : '#7df5df';
          g.fillRect(X + (L ? 9 : 0), Y + 3, T - (L ? 9 : 0) - (R ? 9 : 0), 5);
          g.fillStyle = day ? '#f0a93c' : '#56d9c8';
          g.beginPath();
          g.arc(X + 14 + rand(x * 3) * 20, Y + 18, 3.5, 0, 7);
          g.fill();
          if (!day) {
            g.strokeStyle = `rgba(125,245,223,${0.35 + 0.2 * Math.sin(t * 3 + x)})`;
            g.lineWidth = 5;
            g.beginPath();
            g.moveTo(X, Y - 3);
            g.lineTo(X + T, Y - 3);
            g.stroke();
          }
        } else {
          g.strokeStyle = day ? 'rgba(255,214,120,.5)' : 'rgba(125,245,223,.55)';
          g.lineWidth = 3;
          g.setLineDash([7, 8]);
          g.beginPath();
          g.moveTo(X, Y + 1);
          g.lineTo(X + T, Y + 1);
          if (L) {
            g.moveTo(X + 1, Y);
            g.lineTo(X + 1, Y + 27);
          }
          if (R) {
            g.moveTo(X + T - 1, Y);
            g.lineTo(X + T - 1, Y + 27);
          }
          g.moveTo(X, Y + 27);
          g.lineTo(X + T, Y + 27);
          g.stroke();
          g.setLineDash([]);
        }
      }
  }
  // Everything is dark, except where it isn't.
  night(w, cols, sx, sy) {
    const g = this.g,
      t = this.t,
      q = 0.34,
      cv = (this.dim ||= document.createElement('canvas')),
      W = Math.ceil((this.vw + 4) * q),
      H = Math.ceil((this.vh + 4) * q);
    if (cv.width !== W || cv.height !== H) {
      cv.width = W;
      cv.height = H;
    }
    const d = cv.getContext('2d');
    d.setTransform(1, 0, 0, 1, 0, 0);
    d.globalCompositeOperation = 'source-over';
    d.clearRect(0, 0, W, H);
    const b = w.boss;
    d.fillStyle = `rgba(13,8,36,${w.L.look.dark - (this.lamplight || 0)})`;
    d.fillRect(0, 0, W, H);
    d.setTransform(q, 0, 0, q, -sx * q, -sy * q);
    d.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a = 1, soft = 0.55) => {
      if (x + r < sx || x - r > sx + this.vw || y + r < sy || y - r > sy + this.vh) return;
      const s = d.createRadialGradient(x, y, r * soft, x, y, r);
      s.addColorStop(0, `rgba(0,0,0,${a})`);
      s.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = s;
      d.fillRect(x - r, y - r, r * 2, r * 2);
    };
    for (const p of w.players) {
      const k = p.glow > 0 ? (p.glow < 2 && Math.sin(t * 20) > 0.2 ? 0.75 : 1) : 0;
      hole(p.x, p.y - 40, k ? FEEL.glow * 1.12 * k : 165, k ? 1 : 0.8, k ? 0.8 : 0.1);
    }
    for (const o of w.lamps) if (w.shines(o)) hole(o.x, o.y - 60, o.r * 1.1, 1, 0.78);
    for (const o of w.things)
      if (!o.dead) {
        if (o.t === 'pearl') hole(o.x, o.y - 18, 74, 0.9, 0.1);
        else if (o.t === 'spark' && !o.gone) hole(o.x, o.y - 20, 130 + Math.sin(t * 5) * 8, 0.9, 0.1);
        else if (o.t === 'shell') hole(o.x, o.y - 12, 34, 0.6, 0.1);
        else if (o.t === 'clam') hole(o.x, o.y - 24, o.open ? 130 : 80, 0.8, 0.1);
        else if (o.t === 'bud') hole(o.x, o.y - 26, o.open ? 260 : 70, 0.9, 0.2);
        else if (o.t === 'mirror') hole(o.x, o.y - 27, 70, 0.8, 0.2);
        else if (o.t === 'lamp' && !w.shines(o)) hole(o.x, o.y - 70, 84, 0.62, 0.1);
        else if (o.t === 'gate') hole(o.x, o.y - 90, 200, 0.8, 0.2);
      }
    if (b || w.guest) {
      const e = b || w.guest,
        [lx, ly] = this.lure(e);
      hole(lx, ly, 125, 1, 0.2);
      if (e.st === 'dizzy' || e.st === 'end' || !b) hole(e.x, e.y - 70, 290, 1, 0.5);
    }
    if (w.beam.length) {
      d.strokeStyle = 'rgba(0,0,0,.16)';
      d.lineCap = 'round';
      for (let lw = 60; lw <= 270; lw += 14) {
        d.lineWidth = lw;
        d.beginPath();
        for (const [x0, y0, x1, y1] of w.beam) {
          d.moveTo(x0, y0);
          d.lineTo(x1, y1);
        }
        d.stroke();
      }
    }
    g.drawImage(cv, sx, sy, W / q, H / q);
    this.stones(w, cols, true);
    for (const o of w.lamps)
      if (w.shines(o) && o.x > sx - 400 && o.x < sx + this.vw + 400) {
        const s = g.createRadialGradient(o.x, o.y - 86, 8, o.x, o.y - 86, 170);
        s.addColorStop(0, 'rgba(255,226,130,.4)');
        s.addColorStop(1, 'rgba(255,226,130,0)');
        g.fillStyle = s;
        g.fillRect(o.x - 170, o.y - 256, 340, 340);
      }
    if (w.beam.length) {
      g.lineCap = 'round';
      for (const [lw, c] of [
        [26, 'rgba(255,236,150,.25)'],
        [13, 'rgba(255,240,170,.6)'],
        [5, '#fffbe6'],
      ]) {
        g.strokeStyle = c;
        g.lineWidth = lw + Math.sin(t * 6) * 1.2;
        g.beginPath();
        for (const [x0, y0, x1, y1] of w.beam) {
          g.moveTo(x0, y0);
          g.lineTo(x1, y1);
        }
        g.stroke();
      }
      const [x0, y0] = w.beam[0];
      g.fillStyle = '#fffbe6';
      g.beginPath();
      g.arc(x0, y0, 17, 0, 7);
      g.fill();
      g.strokeStyle = '#8a7bc4';
      g.lineWidth = 8;
      g.beginPath();
      g.arc(x0, y0, 23, 0, 7);
      g.stroke();
    }
    for (const o of w.things) if (o.t === 'mirror' && Math.abs(o.x - sx - this.vw / 2) < this.vw) this.thing(w, o);
    for (const o of w.things)
      if (o.t === 'shade' && !o.dead && !o.bub && (o.small || 0) < 0.5)
        this.put('shadeeyes', o.x + o.face * 5, o.y - 40 + Math.sin(o.age * 4) * 4, {
          mid: true,
          flip: o.face < 0,
          sy: Math.sin(o.age * 1.3) > 0.96 ? 0.1 : 1,
        });
    if (b && !['dizzy', 'end', 'ouch'].includes(b.st))
      this.put('bernface', b.x + b.face * -4, b.y - 112 - (b.hop || 0), { mid: true, flip: b.face > 0, sx: 0.86, sy: 0.86, a: 0.9 });
    if (b?.st === 'gulp' || (b?.st === 'peek' && b.calm === false))
      this.put('bernbite', b.x + b.face * 4, b.y - 100, { mid: true, flip: b.face > 0, sx: 0.95, sy: 0.95 });
  }
  lure(b) {
    const f = b.face || -1,
      k = Math.sin(this.t * 2.4) * 12;
    return [b.x + f * (104 + k * 0.4), b.y - (b.hop || 0) - 214 + k];
  }
  // Bernard. A very big fish with a very small light.
  angler(b) {
    const g = this.g,
      t = this.t,
      f = b.face || -1,
      y = b.y - (b.hop || 0),
      soft = b.soft || b.st === 'ouch',
      hot = b.flash > 0,
      shiver = !soft && b.st !== 'end' ? Math.sin(t * 34) * 1.6 : b.st === 'ouch' || b.st === 'shake' ? Math.sin(t * 46) * 6 : 0,
      br = Math.sin(t * 3) * 0.02 + (soft ? 0.05 : 0),
      x = b.x + shiver,
      [lx, ly] = this.lure(b);
    g.strokeStyle = '#fff6f0';
    g.lineWidth = 13;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x + f * 4, y - 178);
    g.quadraticCurveTo(x + f * 40, y - 276, lx, ly);
    g.stroke();
    g.strokeStyle = '#4a5bb5';
    g.lineWidth = 7;
    g.stroke();
    this.put(hot ? 'bern!' : 'bern', x, y + 6, { flip: f > 0, sx: 1 + br, sy: 1 - br });
    if (!hot && (b.st === 'dizzy' || b.full)) {
      const s = g.createRadialGradient(x - f * 6, y - 46, 6, x - f * 6, y - 46, 74);
      s.addColorStop(0, `rgba(255,220,110,${b.st === 'dizzy' ? 0.95 : 0.5})`);
      s.addColorStop(1, 'rgba(255,220,110,0)');
      g.fillStyle = s;
      g.fillRect(x - 90, y - 120, 180, 130);
    }
    if (!hot)
      this.put(
        b.st === 'end'
          ? 'bernhappy'
          : soft
            ? 'bernhic'
            : b.st === 'gulp' || (b.st === 'peek' && b.calm === false)
              ? 'bernbite'
              : 'bernface',
        x + f * 14 * 1,
        y - 104,
        { mid: true, flip: f > 0, sx: 0.86, sy: 0.86 },
      );
    g.fillStyle = '#fff6f0';
    g.beginPath();
    g.arc(lx, ly, 17, 0, 7);
    g.fill();
    g.fillStyle = '#ffe27a';
    g.beginPath();
    g.arc(lx, ly, 13 + Math.sin(t * 7) * 1.5, 0, 7);
    g.fill();
    if (b.soft) this.arrow(x, y - 236);
  }
  // An eel in five carriages. b.y is the rail.
  eel(w, b) {
    const g = this.g,
      t = this.t,
      f = b.face || -1,
      hot = b.flash > 0 ? '!' : '',
      go = Math.abs(b.vx) > 60,
      wob = (i) => Math.sin((b.roll || 0) * 0.03 - i * 0.9 + (go ? 0 : t * 2)) * (go ? 6 : 2.5),
      soft = b.soft || b.st === 'ouch',
      jig = b.st === 'shake' || b.st === 'ouch' ? Math.sin(t * 44) * 4 : 0,
      puff = soft ? Math.sin(t * 9) * 0.04 : 0;
    if (b.st === 'bell') {
      const [lo, hi] = [w.L.boss.wall[0] * T, (w.L.boss.wall[1] + 1) * T],
        x = f > 0 ? lo + 34 : hi - 34,
        q = 0.35 + 0.3 * Math.sin(t * 22),
        y = b.y - 34;
      const s = g.createLinearGradient(x, 0, x + f * 760, 0);
      s.addColorStop(0, `rgba(255,241,170,${q})`);
      s.addColorStop(1, 'rgba(255,241,170,0)');
      g.fillStyle = s;
      g.beginPath();
      g.moveTo(x, y - 12);
      g.lineTo(x + f * 760, y - 40);
      g.lineTo(x + f * 760, y + 34);
      g.lineTo(x, y + 12);
      g.fill();
      g.fillStyle = '#26375a';
      g.beginPath();
      g.arc(x, y, 25, 0, 7);
      g.fill();
      g.fillStyle = Math.sin(t * 22) > 0 ? '#ffd45e' : '#ff6f59';
      g.beginPath();
      g.arc(x, y, 18, 0, 7);
      g.fill();
      return;
    }
    for (let i = 4; i > 0; i--) {
      const x = b.x + f * (118 - i * 84) + jig,
        y = b.y + 6 + wob(i);
      this.put((i === 4 ? 'eeltail' : 'eelcar') + hot, x, y, { flip: f < 0, sx: 0.8, sy: 0.78 - puff });
      if (i < 4 && !hot)
        for (const d of [-1, 1])
          this.put('fishface', x + d * 21, y - 42 + (soft ? Math.sin(t * 12 + i) * 3 : 0), { mid: true, sx: 0.62, sy: 0.62 });
    }
    const X = b.x + f * 152 + jig,
      Y = b.y + 6 + wob(0);
    this.put('eelhead' + hot, X, Y, { flip: f < 0, sx: 0.88, sy: 0.88 + puff });
    if (!hot)
      this.put(soft ? 'eeldizzy' : b.st === 'end' ? 'eelhappy' : 'eelface', X + f * 10, Y - 52, {
        mid: true,
        flip: f < 0,
        sx: 0.84,
        sy: 0.84,
      });
    if (b.soft) {
      this.arrow(X, Y - 110);
      for (let i = 0; i < 2; i++) {
        const q = (t * 1.3 + i * 0.5) % 1;
        g.fillStyle = `rgba(255,255,255,${0.7 * (1 - q)})`;
        g.beginPath();
        g.arc(X + f * (74 + q * 50), Y - 34 - q * 26, 8 + q * 14, 0, 7);
        g.fill();
      }
    }
    if (b.st === 'dash') {
      g.strokeStyle = '#ffffff70';
      g.lineWidth = 5;
      g.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const y = b.y - 14 - i * 17,
          x = b.x - f * (250 + rand(i + Math.floor(t * 20)) * 40);
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - f * 90, y);
        g.stroke();
      }
    }
  }
  gary(b) {
    const g = this.g,
      t = this.t,
      k = GARY[b.part],
      hot = b.flash > 0,
      x = b.x,
      y = b.y - (b.hop || 0);
    let sx = 1 + Math.sin(t * 5) * 0.03,
      sy = 1 - Math.sin(t * 5) * 0.03,
      face = b.soft || b.st === 'ouch' ? 'garydizzy' : b.st === 'end' ? 'garyhappy' : 'garyface',
      lift = 104,
      z = k;
    g.save();
    if (b.st === 'intro') {
      const q = Math.min(1, b.tm / 0.9);
      sx = 2 - q;
      sy = q * (1 + Math.sin(b.tm * 14) * 0.12 * (1 - q));
    }
    if (b.st === 'hop' && b.tm < 0.42) {
      sx = 1.22;
      sy = 0.74;
    } else if (b.st === 'hop' || (b.st === 'burst' && b.hop > 20)) {
      sx = 0.86;
      sy = 1.18;
    }
    if (b.soft) {
      sx = 1.26 + Math.sin(t * 9) * 0.04;
      sy = 0.62 - Math.sin(t * 9) * 0.03;
      lift = 92;
    }
    if (b.st === 'puddle') {
      const q = Math.min(1, b.tm / 0.25),
        pop = b.tm > 1.5;
      sx = 1 + q * 0.2;
      sy = 1 - q * 0.93;
      g.fillStyle = '#ff6aa6';
      if (pop)
        for (let i = 0; i < 6; i++) {
          g.beginPath();
          g.arc(x + Math.sin(i * 2.4) * 80 * k, y - 8 - ((t * 90 + i * 21) % 60), 7 + (i % 3) * 3, 0, 7);
          g.fill();
        }
    }
    if (b.st === 'end') {
      z = mix(k, 0.42, Math.min(1, b.tm / 1.4));
      if (b.tm < 1.4) {
        sx += Math.sin(t * 40) * 0.08;
      }
    }
    if (b.st === 'ouch' || b.st === 'shake') sx += Math.sin(t * 46) * 0.07;
    this.put(hot ? 'gary!' : 'gary', x, y + 5, { sx: sx * z, sy: sy * z });
    if (b.st !== 'puddle' || b.tm < 0.12)
      this.put(face, x + b.face * 14 * z, y - lift * sy * z, { mid: true, sx: z, sy: z * Math.min(1, sy + 0.15) });
    if (b.soft) {
      this.arrow(x, y - 196 * k);
      for (let i = 0; i < 3; i++)
        this.put('star', x + Math.cos(t * 5 + i * 2.1) * 90 * k, y - 160 * k + Math.sin(t * 5 + i * 2.1) * 15, {
          mid: true,
          sx: 0.6,
          sy: 0.6,
        });
    }
    g.restore();
  }
  claude(w, b) {
    const g = this.g,
      t = this.t,
      hot = b.flash > 0,
      n = (s) => s + (hot ? '!' : ''),
      boat = ['boat', 'boat1', 'boat2', 'boat2'][b.part],
      x = b.x,
      y = b.y - (b.hop || 0),
      f = b.face;
    g.save();
    if (b.st === 'intro') {
      const k = Math.min(1, b.tm / 0.6);
      g.translate(0, (1 - k) * 120);
    }
    if (b.st === 'roll') {
      g.translate(x, y - 66);
      g.rotate(b.turn);
      this.put(n(boat), 0, 10, { mid: true, sx: 0.62, sy: 0.72 });
      this.put('claudedizzy', 0, 32, { mid: true, sx: 0.5, sy: 0.5 });
      g.restore();
      return;
    }
    if (b.st === 'end') {
      const k = Math.min(1, b.tm / 0.5),
        gone = clamp((b.tm - 0.4) / 0.8, 0, 1),
        u = b.tm > 1.8 ? Math.abs(Math.sin(b.tm * 7)) * 12 : 0;
      this.put('boat2', x, y - gone * 260, { a: 1 - gone, rot: gone * 1.5 });
      if (b.tm > 1.2) this.put('teacup', x + 12, y - 200 - u - Math.max(0, 1.8 - b.tm) * 900, { sx: 1.7, sy: -1.6 });
      this.put('claudehappy', x, y + 4 - u, { sx: 0.8 + 0.2 * k, sy: 0.8 + 0.2 * k });
      g.restore();
      return;
    }
    const walk = b.st === 'walk' ? Math.sin(t * 13) : 0,
      tuck = b.st === 'tuck' ? Math.min(1, b.tm / 0.3) : 0,
      shake = b.st === 'tuck' || b.st === 'shake' || b.st === 'ouch' ? (Math.random() - 0.5) * 8 : 0,
      dizzy = b.st === 'dizzy' || b.st === 'ouch' ? 1 : 0;
    g.translate(shake, 0);
    if (!tuck)
      for (const [i, q] of [-1.5, -0.7, 0.7, 1.5].entries())
        this.put(n('leg'), x + q * 62 + walk * (i % 2 ? 7 : -7), y + 4 - (walk * (i % 2 ? 1 : -1) > 0 ? 6 : 0), { flip: q < 0 });
    this.put(n(boat), x - f * 14, y - 26 + tuck * 26 + Math.abs(walk) * 4 + dizzy * 8, {
      rot: walk * 0.02 + dizzy * Math.sin(t * 5) * 0.05,
      flip: f > 0,
      sx: 0.95,
      sy: 0.95,
    });
    if (tuck < 1)
      this.put(n(dizzy ? 'claudedizzy' : 'claudeface'), x + f * 34, y - 2 + Math.abs(walk) * 3 + dizzy * 6 + tuck * 40, {
        sy: 1 - tuck * 0.7,
        rot: dizzy * Math.sin(t * 6) * 0.08,
      });
    if (b.soft && !hot)
      this.put(dizzy ? 'claudedizzy!' : 'claudeface!', x + f * 34, y - 2 + dizzy * 6, {
        rot: dizzy * Math.sin(t * 6) * 0.08,
        a: 0.16 + Math.sin(t * 13) * 0.14,
      });
    if (b.soft) this.arrow(x + f * 20, y - 196);
    if (!tuck) {
      let ax = 96,
        ay = -66 + walk * 5,
        r = 0;
      if (b.st === 'slam') {
        const q = 0.62;
        if (!b.done1) {
          const k = clamp(b.tm / (q * 0.7), 0, 1);
          ax = mix(96, 70, k);
          ay = mix(-66, -210, k) + (k === 1 ? Math.sin(t * 40) * 3 : 0);
          r = -0.5 * k;
        } else {
          const k = clamp((b.tm - q) / 0.06, 0, 1);
          ax = 150;
          ay = mix(-210, -34, k);
          r = 1.4;
          if (b.soft) ax += Math.sin(t * 30) * 3;
        }
      }
      if (b.st === 'throw') {
        const k = b.tm < 0.3 ? b.tm / 0.3 : 1 - (b.tm - 0.3) / 0.25;
        ay = mix(-66, -180, clamp(k, 0, 1));
        if (b.left > 0 && b.tm > 0.1 && b.tm < 0.55) this.put('rock', x + f * 92, y + ay - 58, { mid: true });
      }
      if (dizzy) {
        ay = -34;
        r = 0.7;
      }
      if (b.st === 'call') {
        ay = -170 + Math.sin(t * 24) * 14;
      }
      this.put(n('bigclaw'), x + f * ax, y + ay, { mid: true, flip: f < 0, rot: r * f });
      this.put(n('bigclaw'), x - f * 74, y + (dizzy ? -28 : b.st === 'call' ? -160 : -50 - walk * 5), {
        mid: true,
        flip: f > 0,
        sx: 0.66,
        sy: 0.66,
      });
    }
    if (b.st === 'dizzy')
      for (let i = 0; i < 3; i++)
        this.put('star', x + f * 34 + Math.cos(t * 5 + i * 2.1) * 74, y - 138 + Math.sin(t * 5 + i * 2.1) * 15, {
          mid: true,
          sx: 0.6,
          sy: 0.6,
        });
    g.restore();
  }
  sparks(dt) {
    const g = this.g;
    for (const b of this.bits) {
      b.t += dt;
      b.vy += b.g * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const k = 1 - b.t / b.len;
      if (k <= 0) continue;
      g.globalAlpha = Math.min(1, k * 2);
      g.beginPath();
      if (b.ring) {
        g.strokeStyle = b.c;
        g.lineWidth = 3;
        g.arc(b.x, b.y, b.z * (1.6 - k), 0, 7);
        g.stroke();
      } else {
        g.fillStyle = b.c;
        g.arc(b.x, b.y, b.z * k, 0, 7);
        g.fill();
      }
    }
    g.globalAlpha = 1;
    this.bits = this.bits.filter((b) => b.t < b.len);
  }
  bubbleText(x, y, who, text) {
    const g = this.g,
      over = who === 'queen';
    g.font = '600 19px Andika, sans-serif';
    const words = text.split(' '),
      lines = [''];
    for (const q of words) {
      const l = lines.length - 1;
      if (g.measureText(lines[l] + ' ' + q).width > 250 && lines[l]) lines.push(q);
      else lines[l] = (lines[l] + ' ' + q).trim();
    }
    const wd = Math.max(...lines.map((l) => g.measureText(l).width)) + 34,
      h = lines.length * 25 + 20,
      X = clamp(x, this.cam.x + wd / 2 + 10, this.cam.x + this.vw - wd / 2 - 10),
      Y = Math.max(y, this.cam.y + h + 90);
    g.fillStyle = '#fff6f0';
    g.beginPath();
    g.roundRect(X - wd / 2, Y - h, wd, h, 18);
    if (over) {
      g.moveTo(x - 10, Y - h + 3);
      g.lineTo(x + 3, Y - h - 15);
      g.lineTo(x + 13, Y - h + 3);
    } else {
      g.moveTo(x - 10, Y - 3);
      g.lineTo(x + 3, Y + 15);
      g.lineTo(x + 13, Y - 3);
    }
    g.fill();
    g.fillStyle = '#2a1838';
    g.textAlign = 'center';
    lines.forEach((l, i) => g.fillText(l, X, Y - h + 29 + i * 25));
  }
  talk(w, dt) {
    for (const s of this.says || []) {
      s.t += dt;
      if (s.t > s.len || s.t < 0) continue;
      const [x, y] =
        s.who === 'biscuit'
          ? [this.pal.x, this.pal.y - 44]
          : s.who === 'knock'
            ? [w.players[0].x, w.players[0].y - 130]
            : (s.who === 'claude' ||
                  s.who === 'gary' ||
                  s.who === 'eel' ||
                  s.who === 'angler' ||
                  s.who === 'hair' ||
                  s.who === 'under' ||
                  s.who === 'storm' ||
                  s.who === 'owl' ||
                  s.who === 'hook') &&
                w.boss
              ? [
                  w.boss.t === 'eel' ? clamp(w.boss.x + (w.boss.face || -1) * 140, this.cam.x + 170, this.cam.x + this.vw - 170) : w.boss.x,
                  w.boss.t === 'eel'
                    ? w.boss.y - 118
                    : w.boss.t === 'under'
                      ? (w.upside ? w.H * T - w.boss.y + 150 : w.boss.y) - 196
                      : w.boss.t === 'angler' || w.boss.t === 'hair' || w.boss.t === 'storm' || w.boss.t === 'owl' || w.boss.t === 'hook'
                        ? w.boss.y - 214
                        : w.boss.t === 'gary'
                          ? w.boss.y - (w.boss.hop || 0) - 236 * GARY[w.boss.part]
                          : w.boss.y - 208,
                ]
              : [s.at[0] * T + 24, s.at[1] * T - 42];
      if (s.at && s.who !== 'knock' && (x < this.cam.x - 60 || x > this.cam.x + this.vw + 60)) {
        s.t = Math.max(s.t, s.len - 0.4);
        continue;
      }
      if (s.who === 'knock') {
        const g = this.g;
        g.globalAlpha = Math.min(1, (s.len - s.t) * 1.5, s.t * 3);
        g.font = 'italic 700 22px Andika, sans-serif';
        g.textAlign = 'center';
        g.fillStyle = '#fff';
        g.strokeStyle = '#2a1838';
        g.lineWidth = 5;
        g.lineJoin = 'round';
        g.strokeText(s.text, x, y);
        g.fillText(s.text, x, y);
        g.globalAlpha = 1;
      } else this.bubbleText(x, y, s.who, s.text);
    }
    const g = this.g;
    for (const q of this.words) {
      q.t += dt;
      const k = 1 - q.t / 0.9;
      if (k <= 0) continue;
      g.globalAlpha = Math.min(1, k * 2);
      g.font = "800 27px 'Sansita Swashed', Andika, sans-serif";
      g.textAlign = 'center';
      g.lineWidth = 7;
      g.lineJoin = 'round';
      g.strokeStyle = '#2a1838';
      g.strokeText(q.text, q.x, q.y - q.t * 60);
      g.fillStyle = q.c;
      g.fillText(q.text, q.x, q.y - q.t * 60);
    }
    g.globalAlpha = 1;
    this.words = this.words.filter((q) => q.t < 0.9);
  }
}
