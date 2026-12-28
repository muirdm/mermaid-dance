// The Lighthouse: rope, big and small, lamp and shadow, then and now, magnets.
import { T, DT, F, OBJ, ROLE, SYS, SPIKE, GOO, clamp, to } from './sim.js';
const sign = Math.sign,
  hand = (p) => [p.x, p.y - p.h * 0.58];

/* ---------- the rope ---------- */
const by1 = (p, q) => Math.abs(p.x - q.x) < Math.abs(p.y - q.y); // hanging more down than sideways
// Both ends are the same. Whoever stands firm (act) is the anchor. Whoever hangs can climb (up and down) and swing. The anchor can pull, too.
ROLE.rope = {
  move(w, p, i) {
    p.firm = p.gd && i.act ? 1 : 0;
    if (!p.firm) return false;
    p.vx = 0;
    p.vy = 0;
    p.st = 'hold';
    p.c++;
    const j = w.goY(p, 4);
    p.gd = j !== -1 ? 1 : 0;
    p.on = j;
    p.coy = F.coy;
    return true;
  },
};
SYS.rope = {
  make: (w, x) => {
    x.len = (w.L.rope ?? 7) * T;
  },
  after(w, x, I) {
    if (w.S.p.some((p) => p.k !== 'rope')) return;
    const max = (w.L.rope ?? 7) * T,
      P = w.S.p,
      [a, b] = P;
    if (a.out > 0 || b.out > 0) {
      x.len = max;
      a.hang = b.hang = 0;
      return;
    }
    let up = false;
    const [ax, ay] = hand(a),
      [bx, by] = hand(b),
      d = Math.hypot(bx - ax, by - ay) || 1;
    for (const p of P) p.hang = 0;
    for (const [p, q] of [
      [a, b],
      [b, a],
    ]) {
      const held = q.firm && p.y > q.y + 20;
      if (!(held || (!p.gd && q.gd && d > x.len - 6 && p.y > q.y - 30))) continue;
      if (!p.gd && d > x.len - 8) p.hang = 1;
      const u = sign((I[p.i].u || 0) + (q.firm ? I[q.i].u || 0 : 0) - (I[p.i].d || 0) - (q.firm ? I[q.i].d || 0 : 0));
      if (u > 0 || (u < 0 && !p.gd)) {
        x.len = clamp(Math.min(x.len, d + 2) - u * 165 * DT, 56, max);
        up = true;
        if (u < 0 && by1(p, q) && x.len < max) p.vy = Math.max(p.vy, 165);
        if (u > 0 && p.gd) p.hang = 1;
        if (u > 0 && held && !p.gd && d < 82 && x.len < 74) {
          p.vy = -640;
          p.vx = sign(q.x - p.x) * 190;
          p.hang = 0;
          x.len = max;
          w.say('jump', { x: p.x, y: p.y, by: p.i });
        }
      }
    }
    // While she stands on something, the rope pays out as she walks. In the air it holds.
    if (!up)
      for (const [p, q] of [
        [a, b],
        [b, a],
      ])
        if (q.firm && !q.hang && p.gd && !p.hang) x.len = clamp(d + 4, 56, max);
    // She can jump off, and for a moment after the rope went slack as well.
    for (const p of P) {
      p.hg = p.hang ? 0.3 : p.gd ? 0 : Math.max(0, (p.hg || 0) - DT);
      p.hc = Math.max(0, (p.hc || 0) - DT);
      if (I[p.i].jump && !p.wasj && p.hg && !p.gd && !p.hc) {
        p.hc = 0.9;
        p.hg = 0;
        p.vy = -640;
        p.hang = 0;
        w.say('jump', { x: p.x, y: p.y, by: p.i });
      }
    }
    for (const p of P) p.wasj = I[p.i].jump;
    if (!P.some((p) => p.hang || p.firm)) x.len = max;
    if (d <= x.len) return;
    const o = d - x.len,
      nx = (bx - ax) / d,
      ny = (by - ay) / d;
    // Whoever just stands there comes along when the other one walks on. Only standing firm holds her.
    if (a.gd && b.gd && !a.firm && !b.firm && Math.abs(nx) > 0.6) {
      const go = (p, s) => ((I[p.i].r || 0) - (I[p.i].l || 0)) * -nx * s > 0.3,
        ga = go(a, 1),
        gb = go(b, -1);
      if (ga !== gb) {
        const [p, q, s] = ga ? [a, b, 1] : [b, a, -1],
          was = q.x;
        w.goX(q, (-nx * s * o) / Math.abs(nx));
        if (Math.abs(q.x - was) > o * 0.5) {
          p.vx = clamp(p.vx, -250, 250);
          return;
        }
      }
    }
    const fa = a.firm ? 0 : b.firm ? 1 : a.gd === b.gd ? 0.5 : a.gd ? 0.35 : 0.65,
      fb = 1 - fa;
    for (const [p, f, s] of [
      [a, fa, 1],
      [b, fb, -1],
    ]) {
      if (!f) continue;
      w.goX(p, nx * o * f * s);
      if (!p.gd || ny * s < 0) w.goY(p, ny * o * f * s);
      const out = -(p.vx * nx + p.vy * ny) * s;
      if (out > 0) {
        p.vx += nx * out * s;
        p.vy += ny * out * s;
      }
    }
  },
};
// Something to pull on. It counts for a moment after she lets go.
OBJ.handle = {
  make: () => ({ c: 0 }),
  step(w, d, s) {
    const was = s.c,
      on = w.S.p.some(
        (p) =>
          p.out <= 0 &&
          (!d.hang || p.hang) &&
          (d.plane === undefined || p.plane === d.plane) &&
          Math.abs(p.x - d.x) < 34 &&
          Math.abs(p.y - p.h * 0.6 - (d.y - 24)) < 44,
      );
    s.c = on ? (d.hold ?? 1) : Math.max(0, s.c - DT);
    if (on && !was) w.say('pull', { x: d.x, y: d.y - 24 });
    if (d.stay && was) s.c = 1;
  },
  flag: (w, d, s) => s.c > 0,
};

/* ---------- big and small ---------- */
ROLE.big = {
  w: 60,
  h: 136,
  run: 255,
  jump: 690,
  act(w, p, i, press) {
    p.heavy = 1;
    if (!press.act) return;
    const q = w.S.p[1 - p.i];
    if (q.out > 0 || q.k !== 'small') return;
    const near = Math.abs(q.x - p.x) < 86 && q.y > p.y - p.h - 40 && q.y < p.y + 20;
    if (!near) return w.say('puff', { x: p.x, y: p.y - 60 });
    q.x = clamp(q.x, p.x - 20, p.x + 20);
    q.y = p.y - p.h - 2;
    if (!w.free(q, q.x, q.y)) q.x = p.x;
    q.vy = -(w.L.toss ?? 1000);
    q.vx = i.u ? 0 : p.face * 330;
    q.hop = 0;
    q.gd = 0;
    q.on = -1;
    q.coy = 0;
    q.thrown = 0.5;
    p.throw = 0.3;
    w.say('toss', { x: q.x, y: q.y, by: p.i });
  },
};
ROLE.small = { w: 22, h: 42, run: 300, jump: 650 };
SYS.size = {
  before(w, x) {
    const b = w.S.p.find((p) => p.k === 'big');
    if (!b) return;
    w.dl.big = [b.x - (x.bx ?? b.x), b.y - (x.by ?? b.y)];
    x.bx = b.x;
    x.by = b.y;
  },
  rects(w, x, R) {
    const b = w.S.p.find((p) => p.k === 'big'),
      s = w.S.p.find((p) => p.k === 'small');
    if (b && b.out <= 0)
      R.push({ id: 'big', plane: -1, for: s.i, one: true, x0: b.x - 28, x1: b.x + 28, y0: b.y - b.h, y1: b.y - b.h + 14 });
  },
};

/* ---------- lamp and shadow ---------- */
// Cutouts stand between the lamp and the wall. Their shadows are bigger than they are, and they go wherever the lamp does not. The other one can stand on them.
ROLE.lamp = {
  act(w, p, i) {
    p.lift = to(p.lift || 0, i.act ? 1 : 0, 3 * DT);
  },
};
// Some cutouts go to and fro.
OBJ.figure = {
  make: () => ({ x: 0 }),
  step(w, d, s) {
    if (d.dx) s.x = Math.sin((w.S.n * DT * 2 * Math.PI) / (d.per || 6)) * d.dx * T;
  },
};
export const lampAt = (p) => [p.x + p.face * 0, p.y - 62 - (p.lift || 0) * 80];
SYS.shadow = {
  shades(w) {
    const p = w.S.p.find((q) => q.k === 'lamp');
    if (!p || p.out > 0) return [];
    const [lx, ly] = lampAt(p),
      k = w.L.k ?? 2,
      reach = (w.L.reach ?? 8) * T;
    return w.L.things
      .filter((d) => d.t === 'figure' && !w.gone(d))
      .map((d) => {
        const cx = d.x + (w.S.o[d.id].x || 0),
          y0 = d.y - d.h * T,
          x0 = cx - (d.w * T) / 2,
          x1 = cx + (d.w * T) / 2,
          far = Math.hypot(cx - lx, (d.y + y0) / 2 - ly);
        return {
          id: 'sh' + d.id,
          d,
          on: far < reach,
          x0: lx + (x0 - lx) * k,
          x1: lx + (x1 - lx) * k,
          y0: ly + (y0 - ly) * k,
          y1: ly + (d.y - ly) * k,
        };
      });
  },
  before(w, x) {
    const N = {};
    for (const s of SYS.shadow.shades(w))
      if (s.on) {
        const o = x[s.id];
        if (o) w.dl[s.id] = [(s.x0 + s.x1) / 2 - o[0], s.y0 - o[1]];
        N[s.id] = [(s.x0 + s.x1) / 2, s.y0];
      }
    for (const k in x) delete x[k];
    Object.assign(x, N);
  },
  rects(w, x, R) {
    const who = w.S.p.find((q) => q.k !== 'lamp');
    for (const s of SYS.shadow.shades(w))
      if (s.on) R.push({ id: s.id, plane: -1, for: who.i, one: true, keep: true, x0: s.x0, x1: s.x1, y0: s.y0, y1: s.y1 });
  },
};

/* ---------- then and now ---------- */
ROLE.then = { act: (w, p, i, press) => carry(w, p, press) };
ROLE.now = { act: (w, p, i, press) => carry(w, p, press) };
// Pick something up, and put it down again.
export function carry(w, p, press) {
  if (!press.act) return;
  const L = w.L,
    S = w.S;
  if (p.has !== undefined && p.has >= 0) {
    const s = S.o[p.has];
    s.by = -1;
    s.x = p.x + p.face * 30;
    s.y = p.y - 8;
    s.vy = 0;
    const d = L.things[p.has];
    if (!w.free({ w: 26, h: 26, plane: d.plane }, s.x, s.y)) s.x = p.x;
    p.has = -1;
    w.say('put', { x: s.x, y: s.y });
    return;
  }
  let best = -1,
    m = 76;
  L.things.forEach((d, i) => {
    const s = S.o[i];
    if (
      d.t !== 'item' ||
      s.by >= 0 ||
      s.used ||
      !w.is(d.when) ||
      w.gone(d) ||
      (d.plane !== undefined && d.plane !== p.plane && p.plane >= 0)
    )
      return;
    const q = Math.hypot(s.x - p.x, s.y - p.y);
    if (q < m) {
      m = q;
      best = i;
    }
  });
  if (best >= 0) {
    S.o[best].by = p.i;
    p.has = best;
    w.say('take', { x: p.x, y: p.y });
  }
}
OBJ.item = {
  make: (w, d) => ({ x: d.x, y: d.y, by: -1, vy: 0, used: 0 }),
  step(w, d, s) {
    if (s.used) return;
    if (s.by >= 0) {
      const p = w.S.p[s.by];
      if (p.out > 0) {
        p.has = -1;
        s.by = -1;
        s.x = d.x;
        s.y = d.y;
        s.vy = 0;
        return;
      }
      s.x = p.x;
      s.y = p.y - p.h - 4;
      return;
    }
    const b = { x: s.x, y: s.y, w: 26, h: 26, vy: s.vy, plane: d.plane, id0: d.id };
    w.drop(b);
    s.x = b.x;
    s.y = b.y;
    s.vy = b.vy;
    if (s.y > w.L.H * T || [SPIKE, GOO].includes(w.tile(Math.floor(s.x / T), Math.floor((s.y - 6) / T), d.plane))) {
      s.x = d.x;
      s.y = d.y;
      s.vy = 0;
    }
  },
};
// A place for something: soil for a seed, a keyhole for a key. k goes up once it is there.
OBJ.slot = {
  make: () => ({ on: 0 }),
  step(w, d, s) {
    if (s.on) return;
    w.L.things.forEach((q, i) => {
      const o = w.S.o[i];
      if (q.t === 'item' && q.kind === d.kind && o.by < 0 && !o.used && Math.abs(o.x - d.x) < 34 && Math.abs(o.y - d.y) < 40) {
        o.used = 1;
        s.on = 1;
        w.say('fits', { x: d.x, y: d.y });
      }
    });
  },
  flag: (w, d, s) => s.on,
};
// A tree with branches to climb. It takes its time, but only for somebody who has the time.
OBJ.tree = {
  make: () => ({ a: 0 }),
  step(w, d, s) {
    s.a = to(s.a, w.is(d.when) ? 1 : 0, 1.4 * DT);
  },
  rect: (w, d, s) =>
    s.a < 0.9
      ? null
      : d.up.map(([dx, dy, wide], i) => ({
          x0: d.x + (dx - wide / 2) * T,
          x1: d.x + (dx + wide / 2) * T,
          y0: d.y - dy * T,
          y1: d.y - dy * T + 14,
          one: true,
        })),
};
// Stone lasts. Wherever it is left then, it still is now.
const under = (w, x, y, h, wide) => {
  const b = { x, y, w: wide * T - 4, h: h * T - 2, plane: 1, id0: -5 };
  for (let k = 0; k < 40; k++) {
    if (w.goY(b, 24) !== -1) break;
  }
  return b.y;
};
OBJ.stone = {
  w: 1,
  h: 1,
  make: (w, d) => ({ x: d.x, y: d.y, vx: 0, vy: 0, on: -1, ny: d.y }),
  body: (w, d, s) => ({ ...OBJ.box.body(w, { ...d, plane: 0 }, s), plane: -1 }),
  push: (w, d, s, p, dx) => p.plane === 0 && OBJ.box.push(w, { ...d, plane: 0 }, s, p, dx),
  step(w, d, s) {
    OBJ.box.step(w, { ...d, plane: 0 }, s);
    const y = s.ny,
      x = s.nx ?? s.x;
    s.nx = s.x;
    s.ny = under(w, s.x, s.y - (w.free({ x: 0, y: 0, w: d.w * T - 4, h: d.h * T - 2, plane: 1, id0: d.id }, s.x, s.y) ? 0 : 0), d.h, d.w);
    const q = w.S.p.find((p) => p.plane === 1);
    if (q?.on === d.id) w.dl[d.id] = [s.x - x, s.ny - y];
  },
  rect: (w, d, s) => [
    { ...OBJ.box.rect(w, d, s), plane: 0 },
    { x0: s.x - (d.w * T - 4) / 2, x1: s.x + (d.w * T - 4) / 2, y0: s.ny - d.h * T + 2, y1: s.ny, plane: 1 },
  ],
};

/* ---------- magnets ---------- */
// One of them pulls and the other one pushes. It always takes hold of the nearest metal thing, the one in front of her first.
export function grip(w, p) {
  let best = null,
    m = 1e9;
  w.L.things.forEach((d, i) => {
    if ((d.t !== 'rail' && d.t !== 'metal') || w.gone(d)) return;
    const s = w.S.o[i],
      [x, y] = d.t === 'rail' ? [d.x + s.x, d.y + s.y + 10] : [s.x, s.y - (d.h * T) / 2],
      dx = x - p.x,
      dy = y - (p.y - 40),
      q = Math.hypot(dx, dy);
    if (q > (w.L.pull ?? 9) * T) return;
    const k = q + (dx * p.face < -30 ? 260 : 0);
    if (k < m) {
      m = k;
      best = { i, d, s, x, y, dx, dy };
    }
  });
  return best;
}
const mag = (f) => ({
  act(w, p, i) {
    p.grip = -1;
    if (!i.act) return;
    const g = grip(w, p);
    if (!g) return;
    p.grip = g.i;
    const s = g.s;
    if (p.on === g.i) return;
    if (w.S.n % 20 === 1) w.say('hum', { x: p.x, y: p.y, by: p.i, f });
    if (g.d.t === 'rail') {
      const q = g.d.axis === 'x' ? g.dx : g.dy;
      if (Math.abs(q) > 14 || f > 0) s.f = (s.f || 0) + f * (sign(q) || 1);
    } else if (Math.abs(g.dx) > (f > 0 ? 0 : (g.d.w * T) / 2 + 22)) s.vx = clamp((s.vx || 0) + f * sign(g.dx) * 1700 * DT, -190, 190);
  },
});
ROLE.pull = mag(-1);
ROLE.push = mag(1);
// Metal on a rail: a platform that only magnets can move. sag: it sinks back.
OBJ.rail = {
  w: 3,
  make: () => ({ x: 0, y: 0, v: 0, f: 0 }),
  step(w, d, s) {
    const ax = d.axis || 'y',
      p = ax === 'x' ? s.x : s.y,
      x = s.x,
      y = s.y;
    let v = s.f ? sign(s.f) * (d.v ?? 150) : d.sag ? sign(-p) * Math.min(d.sag, Math.abs(p) / DT) : 0;
    s.v = to(s.v, v, 900 * DT);
    let q = clamp(p + s.v * DT, (d.lo ?? 0) * T, (d.hi ?? 0) * T);
    if (q === p) s.v = 0;
    if (ax === 'x') s.x = q;
    else s.y = q;
    s.f = 0;
    w.dl[d.id] = [s.x - x, s.y - y];
  },
  flag: (w, d, s) => {
    const q = (d.axis === 'x' ? s.x : s.y) / T;
    return d.end !== undefined && Math.abs(q - d.end) < 0.2;
  },
  rect: (w, d, s) => ({
    x0: d.x - (d.w * T) / 2 + s.x,
    x1: d.x + (d.w * T) / 2 + s.x,
    y0: d.y + s.y,
    y1: d.y + s.y + 20,
    one: true,
    keep: true,
  }),
};
OBJ.metal = { ...OBJ.box, push: () => false };
