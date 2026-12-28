// The region on the screen: the ground, everything that stands on it, and the light.
import { INK, PI, TAU, mk, rr, dot, oval, shape, poly, seg, glow, at, star } from '../two/look.js';
import { mermaid } from '../action/art.js';
import { pal, boxOf, SIZE, HIGH } from './pals.js';
import { folk } from './folk.js';
import { REEF, coral, ground, mouth, Plants, growing, ripple, THING, LOOKS } from './places.js';
import { jet, mirror, stall } from './places2.js';
import { AREAS, PIRATES } from './region.js';
import { there, isPirate } from './world.js';
import { TYPES } from './dex.js';
const S = Math.sin,
  C = Math.cos,
  P2 = (s) => new Path2D(s);

/* ---------- small pictures ---------- */
const SIGN = {
  spark: 'M3-13L-8 2H-1L-3 13L8-3H1Z',
  kelp: 'M-1 13C-13 4-11-10 7-13C13 0 8 11-1 13ZM-6 7C-3 0 1-4 5-8',
  current: 'M0-14C9-3 11 1 9 6C6 13-6 13-9 6C-11 1-9-3 0-14Z',
  glow: 'M0-14L4-5L13-6L7 1L11 10L1 7L-6 13L-6 4L-14-1L-5-4Z',
  shell: 'M-11 9L-13-3L-5-12L6-11L13-2L10 9Z',
  ink: 'M-9-9C-3-15 5-13 6-7C13-8 15 1 9 4C11 11 3 14-1 9C-7 14-14 9-10 3C-16 0-15-8-9-9Z',
};
export function badge(g, t, x, y, r) {
  const T = TYPES[t];
  if (!T) return;
  dot(g, x, y, r, T.color, INK, r * 0.2);
  at(g, x, y, () => shape(g, SIGN[t], '#fff', T.dark, 1.6), 0, r / 21);
}
export function badgeEl(t, px = 30) {
  const c = document.createElement('canvas'),
    k = Math.min(2, globalThis.devicePixelRatio || 1);
  c.width = c.height = px * k;
  c.style.width = c.style.height = `${px}px`;
  const g = c.getContext('2d');
  if (t) badge(g, t, (px * k) / 2, (px * k) / 2, px * k * 0.43);
  else {
    dot(g, (px * k) / 2, (px * k) / 2, px * k * 0.4, '#d9ccd6', INK, px * k * 0.08);
    star(g, (px * k) / 2, (px * k) / 2, px * k * 0.24, '#fff', null, 6, 0.5);
  }
  return c;
}

/* ---------- pals as sprites ---------- */
// Each one is drawn a few times, and those pictures go back and forth. That is a lot less work than drawing it anew.
const N = 12,
  LONG = 1.5,
  MOST = 9e6;
// These have something that only goes one way, like tears or steam. Theirs go round and round, and take this long.
const FLOW = { blubbin: 10 / 7, nimbuluga: 2.5, jukebass: 5 / 3, tintanic: 2 };
export class Sprites {
  constructor() {
    this.all = new Map();
    this.budget = 0;
    this.px = 0;
  }
  get(k, odd, mood, z, shut) {
    const key = `${k}|${odd}|${mood}|${z.toFixed(2)}|${shut || 0}`;
    let s = this.all.get(key);
    if (!s) {
      const b = boxOf(k) * (SIZE[k] || 1) * 1.45 * z;
      s = { f: [], side: b, k, odd, mood, z, shut, used: 1e12 };
      this.all.set(key, s);
    }
    return s;
  }
  // Pictures take up room, and a phone that runs out of room throws the whole page away.
  tidy() {
    while (this.px > MOST && this.all.size > 1) {
      const [k, s] = [...this.all.entries()].sort((a, c) => a[1].used - c[1].used)[0];
      for (const f of s.f)
        if (f) {
          this.px -= f.width * f.height;
          f.width = f.height = 0;
        }
      this.all.delete(k);
    }
  }
  // x, y: where it stands. z: how big. Everything in the units of g, which is px pixels to a unit.
  draw(g, k, x, y, z, px, t, o = {}) {
    const s = this.get(k, o.odd ? 1 : 0, o.mood || 'ok', z * px, o.shut),
      T = FLOW[k],
      n = T ? 20 : N,
      u = T ? (t / T + (o.phase || 0)) % 1 : (t / LONG + (o.phase || 0)) % 2,
      i = Math.min(n - 1, Math.floor((u < 1 ? u : 2 - u) * n));
    s.used = t;
    let f = s.f[i];
    if (!f && (this.budget > 0 || !s.f.some(Boolean))) {
      this.budget--;
      const c = (f = mk(s.side, s.side)),
        q = c.getContext('2d');
      pal(q, k, s.side / 2, s.side * 0.84, s.z / 1, 1, {
        t: T ? (i / n) * T : ((i + 0.5) / n) * LONG,
        mood: s.mood,
        odd: s.odd,
        shut: s.shut,
        plain: 1,
      });
      s.f[i] = c;
      this.px += c.width * c.height;
      if (this.px > MOST) this.tidy();
    }
    f ||= s.f.find(Boolean);
    if (!f) return;
    const w = s.side / px,
      face = o.face < 0 ? -1 : 1,
      a = o.squash || 0;
    g.save();
    g.translate(x, y);
    g.scale(face * (1 + a), 1 - a);
    if (o.rot) g.rotate(o.rot);
    g.drawImage(f, -w / 2, -w * 0.84, w, w);
    g.restore();
    if (o.odd)
      for (let j = 0; j < 3; j++) {
        const v = (t * 0.5 + j / 3) % 1;
        g.save();
        g.globalAlpha *= S(v * PI);
        star(g, x + (j - 1) * w * 0.2 + S(j * 9) * 8, y - w * 0.15 - v * w * 0.4, 8 * Math.max(0.6, z * 1.6), '#fff', INK, 4, 0.3);
        g.restore();
      }
  }
}
export const tallOf = (k) => HIGH[k] || boxOf(k) * 0.82;

/* ---------- the mermaids ---------- */
export class Crew {
  constructor() {
    this.her = new Map();
  } // seat → her pictures
  async dress(list, k) {
    await Promise.all(
      list.map(async ({ seat, look }) => {
        const key = JSON.stringify(look) + k.toFixed(2),
          was = this.her.get(seat);
        if (was?.key === key) return;
        const slot = { key, m: was?.m || null };
        this.her.set(seat, slot);
        const m = await mermaid(look, Math.min(2.6, k)).catch(() => null);
        if (this.her.get(seat) !== slot) return m?.drop();
        was?.m?.drop?.();
        slot.m = m;
        m?.smooth?.();
      }),
    );
    for (const s of [...this.her.keys()])
      if (!list.some((q) => q.seat === s)) {
        this.her.get(s).m?.drop?.();
        this.her.delete(s);
      }
  }
  // z: 1 is about as tall as a square is wide.
  draw(g, seat, x, y, z, t, pose = 'idle', face = 1) {
    const m = this.her.get(seat)?.m;
    if (!m) return;
    const F = m.frames[pose] || m.frames.idle,
      sp = { idle: 0.45, run: 1.55, float: 0.6, cheer: 1.5, dance: 0.48, swim: 1.2 }[pose] || 1;
    const f = F.swing ? F[Math.round(((S(t * sp * TAU) + 1) / 2) * (F.length - 1))] : F[Math.floor(t * sp * F.length) % F.length];
    if (!f) return;
    g.save();
    g.translate(x, y);
    g.scale(z * face, z);
    g.drawImage(f, -m.ox, -m.oy, m.w, m.h);
    g.restore();
  }
}

/* ---------- the picture ---------- */
export class View {
  constructor(cv) {
    this.cv = cv;
    this.g = cv.getContext('2d');
    this.sprites = new Sprites();
    this.crew = new Crew();
    this.cam = null;
    this.dust = [];
    this.size();
  }
  size() {
    const r = this.cv.getBoundingClientRect(),
      w = Math.max(200, r.width),
      h = Math.max(200, r.height),
      small = Math.min(w, h) < 560,
      d = Math.min(small ? 2 : 1.6, globalThis.devicePixelRatio || 1);
    if (this.cv.width !== Math.round(w * d) || this.cv.height !== Math.round(h * d)) {
      this.cv.width = Math.round(w * d);
      this.cv.height = Math.round(h * d);
    }
    this.W = w;
    this.H = h;
    this.d = d;
    this.C = Math.max(60, Math.min(118, w / 9.2, h / 5.6));
    const k = (this.C * d) / 100;
    if (k !== this.k) {
      this.k = k;
      this.at = null;
    }
  }
  // The ground and the plants of one place. Only made again when she goes somewhere else, or the tide changes.
  bake(a, tide) {
    const key = `${a.id}|${/[wb]/.test(a.map) && !a.flip ? tide : 0}|${this.k}`;
    if (this.at === key) return;
    const same = this.at?.split('|')[0] === a.id;
    this.at = key;
    const cap = Math.sqrt(8.5e6 / (a.w * a.h * 1e4));
    this.ground = ground(a, Math.min(this.k, cap), tide);
    if (!same || !this.plants) {
      this.plants = new Plants(a.theme, this.k);
      this.grow = growing(a);
      this.cam = null;
    }
    this.L = LOOKS[a.theme];
  }
  look(a, x, y, dt) {
    const vw = this.W / this.C,
      vh = this.H / this.C,
      one = (v, n, all) => (all <= n ? all / 2 : Math.max(n / 2, Math.min(all - n / 2, v))),
      tx = one(x, vw, a.w),
      ty = one(y - 0.35, vh, a.h);
    if (!this.cam || Math.hypot(tx - this.cam.x, ty - this.cam.y) > 6) this.cam = { x: tx, y: ty };
    else {
      const f = Math.min(1, dt * 7);
      this.cam.x += (tx - this.cam.x) * f;
      this.cam.y += (ty - this.cam.y) * f;
    }
  }
  toScreen(x, y) {
    return [(x - this.cam.x) * this.C + this.W / 2, (y - this.cam.y) * this.C + this.H / 2];
  }
  toWorld(px, py) {
    const r = this.cv.getBoundingClientRect();
    return [(px - r.left - this.W / 2) / this.C + this.cam.x, (py - r.top - this.H / 2) / this.C + this.cam.y];
  }
  puff(x, y, c = '#fff', n = 6) {
    for (let i = 0; i < n; i++)
      this.dust.push({ x, y, vx: (Math.random() - 0.5) * 2.4, vy: -Math.random() * 1.6, t: 0, c, r: 5 + Math.random() * 7 });
    if (this.dust.length > 90) this.dust.splice(0, 30);
  }
  // s: { a, me, folks: everybody, wilds, flags, tide, night, side, away, first, t, near, marks, own: what she has opened, pets, blown }
  frame(s, dt) {
    const { a, t } = s,
      g = this.g,
      k = this.k;
    this.bake(a, s.tide);
    this.look(a, ...(s.gaze || [s.me.x, s.me.y]), s.gaze ? dt * 0.35 : dt);
    this.sprites.budget = 2;
    const cw = this.cv.width,
      ch = this.cv.height;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = this.L.bg;
    g.fillRect(0, 0, cw, ch);
    const ox = Math.round(cw / 2 - this.cam.x * 100 * k),
      oy = Math.round(ch / 2 - this.cam.y * 100 * k);
    g.setTransform(k, 0, 0, k, ox, oy);
    const x0 = -ox / k - 120,
      x1 = (cw - ox) / k + 120,
      y0 = -oy / k - 60,
      y1 = (ch - oy) / k + 230;
    g.drawImage(this.ground, 0, 0, a.w * 100, a.h * 100);
    const list = [],
      put = (y, f) => list.push({ y, f }),
      S1 = { flags: s.flags, tide: s.tide, steam: s.steam, side: s.side, away: s.away, first: s.first };
    for (const p of this.grow) {
      if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) continue;
      const lean = p.w ? S(t * 1.5 + p.x * 0.011 + p.y * 0.007) * 0.05 * p.w : 0;
      let push = 0;
      if (p.w === 0.6)
        for (const o of s.folks) {
          const d = Math.hypot(o.x * 100 - p.x, o.y * 100 - p.y + 20);
          if (d < 60 && o.m) push = S(t * 14) * 0.14;
        }
      put(p.y, () => this.plants.draw(g, this.plants[p.s][p.n], p.x, p.y, lean + push));
    }
    for (const q of a.things) {
      const x = q.cx * 100 + 50,
        y = q.cy * 100 + 92;
      if (q.mirror) {
        put(y, () => mirror(g, q, t));
        continue;
      }
      if (q.t === 'exit') {
        const shut = a.shut?.[q.c] && !s.flags.has(a.shut[q.c].flag);
        if (!(shut && q.quiet)) mouth(g, a, q, t, shut);
        continue;
      }
      if (x < x0 - 200 || x > x1 + 200 || y < y0 || y > y1 + 240 || !there(q, S1)) continue;
      const o = {
        t,
        night: s.night,
        tide: s.tide,
        steam: s.steam,
        flags: s.flags,
        open: s.own.has(q.key) || (q.t === 'cages' && s.flags.has(q.id === 'k1' ? 'ma' : 'grubb')),
        blown: s.blown?.key === q.key && t - s.blown.t < 1,
        breathing: s.breathing === q.key,
      };
      if (q.t === 'floor' || q.t === 'still') {
        g.save();
        g.translate(x, y);
        THING[q.t](g, q, o);
        g.restore();
        continue;
      }
      if (q.t === 'folk' || q.t === 'pirate') {
        const who = PIRATES[q.id]?.look || q.id.replace(/\d$/, '');
        if (who === 'limpet') {
          put(799, () => folk(g, 'limpet', 773, 800, 1.05, t));
          continue;
        }
        const face = s.me.x * 100 < x ? -1 : 1,
          big = ['grubb', 'ma', 'krill', 'rime', 'garibaldi', 'king', 'tock', 'glass'].includes(who) ? 0.92 : 0.78;
        if (q.stall) put(y - 30, () => stall(g, x, y - 26, q.stall, t));
        put(y, () => {
          oval(g, x, y - 2, 34, 9, '#00000026');
          folk(g, who, x, y, big, t + q.cx, 'ok', ['pete', 'mopps', 'glass', 'grandfather', 'mimi'].includes(who) ? 1 : face);
          if (isPirate(q) && !s.flags.has(q.id))
            at(
              g,
              x + 34 * face,
              y - Math.max(150, (q.h || 150) + 24) * big - 10 + S(t * 4) * 3,
              () => (a.world > 1 ? swords(g) : skull(g)),
              0,
              0.8,
            );
        });
        continue;
      }
      if (THING[q.t])
        put(y, () => {
          g.save();
          g.translate(x, y);
          THING[q.t](g, q, { ...o, face: s.me.x * 100 < x ? -1 : 1 });
          g.restore();
        });
    }
    // Steam comes out wherever nobody can go right now.
    if (a.flip)
      a.rows.forEach((r, cy) =>
        [...r].forEach((c, cx) => {
          if (c !== (s[a.flip] ? 'w' : 'b')) return;
          const x = cx * 100 + 50,
            y = cy * 100 + 80;
          if (x > x0 && x < x1 && y > y0 && y < y1) put(y, () => jet(g, x, y, t));
        }),
      );
    for (const w of s.wilds) {
      const x = w.x * 100,
        y = w.y * 100 + 26,
        z = 0.5 * (['', 1, 1, 1.05][0] || 1);
      if (x < x0 || x > x1 || y < y0 || y > y1 || w.held) continue;
      const run = w.st > 1,
        hop = run ? Math.abs(S(t * 11 + w.id)) * 9 : w.mv ? Math.abs(S(t * 6 + w.id)) * 4 : 0;
      put(y, () => {
        oval(g, x, y - 3, 30 * (SIZE[w.k] || 1), 8, '#00000026');
        this.sprites.draw(g, w.k, x, y - hop, z, k, t, {
          odd: w.odd,
          face: w.f,
          mood: w.st === 2 ? 'cross' : w.st === 3 ? 'sad' : w.st === 1 ? 'wow' : 'ok',
          phase: w.id * 0.37,
        });
        if (w.st === 1 || w.st === 2)
          at(
            g,
            x,
            y - tallOf(w.k) * SIZE[w.k] * z - 26,
            () => bang(g, w.st === 1 ? '#ffd23f' : '#f0544e'),
            S(t * 20) * 0.1,
            w.st === 1 ? 1.1 : 0.8,
          );
      });
    }
    if (a.id === 'camp')
      for (const [kind, cx, cy, z] of REEF)
        put(cy * 100, () => {
          ripple(g, cx * 100, cy * 100 - 2, 62 * z, this.L, t);
          coral(g, kind, cx * 100, cy * 100, z, t);
        });
    // The ones at home are in the water, up to their bellies.
    for (const p of s.pets || [])
      put(p.y * 100, () => {
        const x = p.x * 100,
          y = p.y * 100,
          bob = S(t * 1.8 + p.hx * 3) * 3,
          w = 30 * (SIZE[p.k] || 1);
        ripple(g, x, y - 2, w, this.L, t);
        g.save();
        g.beginPath();
        g.rect(x - 200, y - 400, 400, 400);
        g.clip();
        this.sprites.draw(g, p.k, x, y + 9 + bob, 0.47, k, t, { odd: p.odd, face: p.f, phase: p.hx });
        g.restore();
      });
    for (const o of s.folks) {
      const x = o.x * 100,
        y = o.y * 100 + 27;
      if (o.tail?.k)
        put(o.tail.y * 100 + 26, () => {
          oval(g, o.tail.x * 100, o.tail.y * 100 + 23, 28, 7, '#00000022');
          this.sprites.draw(
            g,
            o.tail.k,
            o.tail.x * 100,
            o.tail.y * 100 + 26 - (o.m ? Math.abs(S(t * 9)) * 7 : 0),
            0.47 * (SIZE[o.tail.k] || 1) ** -0.5,
            k,
            t,
            { odd: o.tail.odd, face: o.tail.f },
          );
        });
      put(y + 1, () => {
        oval(g, x, y - 1, 30, 8, '#00000030');
        this.crew.draw(g, o.seat, x, y, 1.06, t + o.seat * 0.7, o.pose || (o.m ? 'run' : 'idle'), o.f);
        if (o.name && !o.me) tag(g, o.name, x, y - 152);
        if (o.busy) at(g, x + 40, y - 138, () => dots(g, t));
      });
    }
    for (const [id, area, fx, fy] of s.marks || [])
      if (area === a.id)
        put(fy * 100 + 30, () => {
          for (let i = 0; i < 7; i++) {
            const w = t * 3 + i * 0.9;
            dot(g, fx * 100 + C(w) * 44, fy * 100 - 20 + S(w * 1.3) * 24, 24 + S(w * 2) * 6, '#fff', INK, 3);
          }
          at(g, fx * 100, fy * 100 - 86 + S(t * 4) * 4, () => swords(g));
          void id;
        });
    list.sort((p, q) => p.y - q.y);
    for (const q of list) q.f();
    this.dust = this.dust.filter((d) => (d.t += dt) < 0.6);
    for (const d of this.dust) {
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      g.globalAlpha = 1 - d.t / 0.6;
      dot(g, d.x * 100, d.y * 100, d.r * (1 + d.t), d.c);
    }
    g.globalAlpha = 1;
    this.light(s, a, ox, oy, k, dt);
    g.setTransform(k, 0, 0, k, ox, oy);
    if (s.near) {
      const q = s.near,
        [x, y] = q.at || [q.cx * 100 + 50, q.cy * 100 + 92 - q.h];
      at(g, x, y - 8 + S(t * 3.4) * 4, () => {
        g.font = '700 25px Andika, sans-serif';
        const w = g.measureText(q.icon).width / 2 + 17;
        shape(g, P2(`M${-w} -48H${w}V-8H9L0 8L-9 -8H${-w}Z`), INK, INK, 15);
        shape(g, P2(`M${-w} -48H${w}V-8H9L0 8L-9 -8H${-w}Z`), '#fff', '#fff', 6);
        g.fillStyle = INK;
        g.textAlign = 'center';
        g.fillText(q.icon, 0, -19);
      });
    }
  }
  // Darkness, with holes in it where somebody carries a light. Drawn small, because light has no edges.
  light(s, a, ox, oy, k, dt) {
    const g = this.g,
      dark = a.dark ? 0.87 : a.fog ? 0.9 : s.night && a.theme !== 'storm' ? 0.44 : 0;
    this.dim = (this.dim ?? dark) + (dark - (this.dim ?? dark)) * Math.min(1, dt * 2.5);
    if (a.theme === 'storm') {
      g.setTransform(k, 0, 0, k, ox, oy);
      g.save();
      g.globalAlpha = 0.4;
      const n = 60;
      for (let i = 0; i < n; i++) {
        const u = (s.t * 1.7 + i * 0.137) % 1,
          x = (((i * 137) % 100) / 100) * (this.W / this.C + 2) * 100 - ox / k - 100,
          y = -oy / k + u * (this.H / this.C + 1) * 100;
        seg(g, x, y, x - 12, y + 44, '#dfe8ff', 4);
      }
      g.restore();
      if (S(s.t * 0.9) > 0.985) {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = '#ffffff55';
        g.fillRect(0, 0, this.cv.width, this.cv.height);
      }
    }
    if (this.dim < 0.02) return;
    const f = 6,
      w = Math.ceil(this.cv.width / f),
      h = Math.ceil(this.cv.height / f);
    if (!this.shade || this.shade.width !== w || this.shade.height !== h) this.shade = mk(w, h);
    const q = this.shade.getContext('2d');
    q.globalCompositeOperation = 'source-over';
    q.clearRect(0, 0, w, h);
    q.fillStyle = a.fog ? (s.night ? '#a8b4d5' : '#f0f6fc') : a.dark ? '#0a0a24' : '#20246a';
    q.globalAlpha = this.dim;
    q.fillRect(0, 0, w, h);
    q.globalAlpha = 1;
    q.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, p = 1) => {
      const X = (x * k + ox) / f,
        Y = (y * k + oy) / f,
        R = (r * k) / f,
        c = q.createRadialGradient(X, Y, R * 0.15, X, Y, R);
      c.addColorStop(0, `rgba(0,0,0,${p})`);
      c.addColorStop(1, 'rgba(0,0,0,0)');
      q.fillStyle = c;
      q.fillRect(X - R, Y - R, R * 2, R * 2);
    };
    for (const o of s.folks) hole(o.x * 100, o.y * 100 - 40, (a.dark || a.fog ? 330 : 210) * (o.glows ? 1.7 : 1) + S(s.t * 2) * 6, 0.98);
    for (const o of s.wilds) if (/glow/.test(o.ty || '')) hole(o.x * 100, o.y * 100 - 20, 150, 0.8);
    for (const o of a.things)
      if (['folk', 'pirate', 'tempestra'].includes(o.t))
        hole(o.id === 'limpet' ? 820 : o.cx * 100 + 50, o.cy * 100 - 10, o.id === 'limpet' ? 420 : 170, 0.85);
      else if ((o.t === 'fire' && s.flags.has(o.id)) || o.t === 'nest' || (o.t === 'still' && s.night))
        hole(o.cx * 100 + 50, o.cy * 100 + 20, 300, 0.9);
      else if (o.t === 'floor' && s.night) hole(o.cx * 100 + 50, o.cy * 100 + 40, 230, 0.9);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = true;
    g.drawImage(this.shade, 0, 0, this.cv.width, this.cv.height);
  }
}
const tag = (g, name, x, y) => {
  g.font = '700 20px Andika, sans-serif';
  const w = g.measureText(name).width + 22;
  rr(g, x - w / 2, y - 24, w, 30, 13, '#2a1838bb');
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  g.fillText(name, x, y - 2);
};
const bang = (g, c) => {
    shape(g, 'M-7-34H7L4-8H-4Z', c, INK, 4);
    dot(g, 0, 4, 6, c, INK, 4);
  },
  dots = (g, t) => {
    rr(g, -26, -20, 52, 28, 14, '#fff', INK, 4);
    for (let i = 0; i < 3; i++) dot(g, -13 + i * 13, -6 + S(t * 5 - i) * 2.5, 4, INK);
  };
const skull = (g) => {
  dot(g, 0, -10, 17, '#fff', INK, 4.5);
  rr(g, -9, 0, 18, 14, 3, '#fff', INK, 4.5);
  g.fillStyle = '#fff';
  g.fillRect(-7, -4, 14, 10);
  for (const d of [-1, 1]) dot(g, d * 6.5, -10, 4.2, INK);
};
export const swords = (g, k = 1) =>
  at(
    g,
    0,
    0,
    () => {
      for (const d of [-1, 1])
        at(
          g,
          0,
          0,
          () => {
            shape(g, 'M-4 14V-26L0-34L4-26V14Z', '#e6ecf2', INK, 3.5);
            rr(g, -11, 12, 22, 6, 2, '#ffd23f', INK, 3);
            rr(g, -3, 18, 6, 11, 2, '#a8703a', INK, 3);
          },
          d * 0.75,
        );
    },
    0,
    k,
  );
// What the bubble above a thing shows, and the button on a tablet.
export const ICON = {
  talk: (g) => {
    for (let i = 0; i < 3; i++) dot(g, -14 + i * 14, 0, 5, INK);
  },
  look: (g) => {
    oval(g, 0, 0, 19, 12, '#fff', INK, 4);
    dot(g, 0, 0, 6, INK);
  },
  open: (g) => {
    rr(g, -15, -4, 30, 17, 3, '#c98242', INK, 3.5);
    at(g, -15, -5, () => shape(g, 'M0 0C0-15 30-15 30 0Z', '#c98242', INK, 3.5), -0.35);
  },
  fight: (g) => swords(g, 0.62),
  hand: (g) =>
    shape(
      g,
      'M-12 14C-17 4-20-2-15-4C-12-5-10-2-9 1V-12C-9-17-3-17-3-12V-15C-3-20 3-20 3-15V-12C4-17 9-16 9-11V-7C10-12 15-10 15-5C15 4 13 10 10 14Z',
      '#ffd9b8',
      INK,
      3.4,
    ),
  blow: (g) => {
    shape(g, 'M-17 6C-19-9-3-19 11-12C19-7 18 6 9 11C1 15-11 13-17 6Z', '#ffc9b0', INK, 3.5);
    shape(g, 'M-9 4C-8-4 0-7 6-3', null, INK, 3);
  },
  wheel: (g, t) => {
    for (let i = 0; i < 6; i++) at(g, 0, 0, () => seg(g, 0, 0, 0, -18, INK, 5), i * 1.047 + t);
    dot(g, 0, 0, 11, '#ffd873', INK, 4);
  },
  dance: (g) => {
    oval(g, -7, 11, 7, 5.5, INK);
    seg(g, -1.5, 10, -1.5, -15, INK, 4.5);
    seg(g, -1.5, -15, 14, -9, INK, 6);
  },
  sleep: (g) => {
    shape(g, 'M5-16C-13-15-17 9 0 15C9 17 15 11 16 7C2 9-4-4 5-16Z', '#ffe45e', INK, 3.5);
  },
  home: (g) => shape(g, 'M0-17L-19 0H-12V15H12V0H19Z', '#ff9f8a', INK, 4),
  pick: (g) => {
    pal(g, 'glimmet', 0, 18, 0.34, 1, { t: 1 });
  },
  trade: (g) => {
    for (const d of [-1, 1]) at(g, 0, d * 7, () => shape(g, 'M-15 0H12M5-7L13 0L5 7', null, INK, 4.5), d < 0 ? 0 : PI);
  },
};
export function iconEl(name, px = 46, t = 0) {
  const c = document.createElement('canvas'),
    k = Math.min(2, globalThis.devicePixelRatio || 1);
  c.width = c.height = px * k;
  c.style.width = c.style.height = `${px}px`;
  const g = c.getContext('2d');
  g.scale((px * k) / 46, (px * k) / 46);
  g.translate(23, 23);
  ICON[name]?.(g, t);
  return c;
}
export { poly, P2, AREAS };
