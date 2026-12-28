// The observatory: doors in the air, upside down, light and mirrors, time that stops, red and blue.
import { T, DT, F, OBJ, ROLE, SYS, PANEL, SPIKE, clamp, to } from './sim.js';
import './s1.js';
const sign = Math.sign;

/* ---------- two halves of one door ---------- */
// Each of them can put one end of the hole on a white wall. Whatever goes in at one end comes out at the other, just as fast.
const DIR = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
const aim = (p, i) => (i.u ? DIR.u : i.d && !p.gd ? DIR.d : [p.face, 0]);
ROLE.hole = {
  act(w, p, i, press) {
    if (!press.act) return;
    const x = w.S.x.holes,
      [dx, dy] = aim(p, i);
    let cx = p.x,
      cy = p.y - 44,
      hit = null;
    for (let k = 0; k < 320; k++) {
      cx += dx * 6;
      cy += dy * 6;
      const c = Math.floor(cx / T),
        r = Math.floor(cy / T),
        v = w.tile(c, r);
      if (w.R.some((q) => !q.one && !q.clear && cx > q.x0 && cx < q.x1 && cy > q.y0 && cy < q.y1)) break;
      if (!w.hard(v)) {
        if (cx < 0 || cy < -100 || cx > w.L.W * T || cy > w.L.H * T) break;
        continue;
      }
      if (v === PANEL) hit = { c, r };
      break;
    }
    w.say('zap', { x: p.x, y: p.y - 44, by: p.i, x1: cx, y1: cy });
    if (!hit) return w.say('fizz', { x: cx, y: cy });
    // It needs two tiles next to each other. On a wall, the one that is closest to the floor.
    const { c, r } = hit,
      P = (a, b) => w.tile(a, b) === PANEL,
      open = (a, b) => !w.hard(w.tile(a, b));
    let e = null;
    if (dx) {
      const f = -dx,
        ok = (y) => P(c, y) && P(c, y + 1) && open(c + f, y) && open(c + f, y + 1);
      let y = [r, r - 1].find(ok);
      for (let g = 0; g < 2 && y !== undefined && ok(y + 1); g++) y++;
      if (y !== undefined) e = { x: (dx > 0 ? c : c + 1) * T, y: (y + 1) * T, nx: f, ny: 0 };
    } else {
      const f = -dy,
        ok = (q) => P(q, r) && P(q + 1, r) && open(q, r + f) && open(q + 1, r + f);
      const near = cx - c * T > 24 ? [c, c - 1] : [c - 1, c],
        q = near.find(ok);
      if (q !== undefined) e = { x: (q + 1) * T, y: (dy > 0 ? r : r + 1) * T, nx: 0, ny: f };
    }
    if (!e) return w.say('fizz', { x: cx, y: cy });
    const o = x.e[1 - p.i];
    if (o && Math.hypot(o.x - e.x, o.y - e.y) < T * 1.5) return w.say('fizz', { x: cx, y: cy });
    x.e[p.i] = e;
    w.say('hole', { x: e.x, y: e.y, by: p.i });
  },
};
const wrap = (w, x, b, h) => {
  // Is it going into one of the ends? Then it is already coming out of the other.
  for (const k of [0, 1]) {
    const a = x.e[k],
      z = x.e[1 - k];
    if (!a || !z) continue;
    const cx = b.x,
      cy = b.y - h / 2;
    if (a.nx) {
      if (Math.abs(cy - a.y) > T - h / 2 + 10 || Math.abs(cx + (-a.nx * b.w) / 2 - a.x) > 5 || b.vx0 * a.nx > -10) continue;
    } else if (
      Math.abs(cx - a.x) > T - b.w / 2 + 8 ||
      (a.ny < 0 ? Math.abs(b.y - a.y) > 5 || b.vy0 < 40 : Math.abs(b.y - h - a.y) > 6 || b.vy0 > -40)
    )
      continue;
    const into = Math.max(250, Math.abs(a.nx ? b.vx0 : b.vy0)),
      v = Math.min(1250, into);
    if (z.nx) {
      b.x = z.x + z.nx * (b.w / 2 + 2);
      b.y = Math.min(z.y + T - 0.5, z.y + h / 2 + 8);
      b.vx = z.nx * v;
      b.vy = z.nx && a.ny ? -60 : b.vy;
    } else {
      b.x = z.x;
      b.y = z.ny < 0 ? z.y - 1 : z.y + h + 1;
      b.vy = z.ny * (z.ny < 0 ? Math.max(v, 520) : v);
      b.vx = 0;
    }
    return true;
  }
  return false;
};
SYS.holes = {
  make(w, x) {
    x.e = [null, null];
  },
  before(w) {
    for (const p of w.S.p) {
      p.vx0 = p.vx;
      p.vy0 = p.vy;
    }
  },
  after(w, x, I) {
    for (const p of w.S.p) {
      p.wait = Math.max(0, (p.wait || 0) - DT);
      if (p.free > 0) p.free -= DT;
      if (p.out > 0 || p.wait > 0) continue;
      const i = I[p.i],
        q = {
          x: p.x,
          y: p.y,
          w: p.w,
          vx0: Math.abs(p.vx0) > 5 ? p.vx0 : (i.r ? 200 : 0) - (i.l ? 200 : 0),
          vy0: Math.max(p.vy0 ?? 0, p.gd ? 45 : 0),
          vx: p.vx,
          vy: p.vy,
        };
      if (p.vy0 < 0) q.vy0 = p.vy0;
      if (wrap(w, x, q, p.h)) {
        p.x = q.x;
        p.y = q.y;
        p.vx = q.vx;
        p.vy = q.vy;
        p.gd = 0;
        p.on = -1;
        p.hop = 0;
        p.wait = 0.28;
        p.fly = 0.9;
        w.say('whoop', { x: p.x, y: p.y - 40, by: p.i });
      }
    }
    w.L.things.forEach((d, k) => {
      if (d.t !== 'box' || w.gone(d)) return;
      const s = w.S.o[k],
        q = {
          x: s.x,
          y: s.y,
          w: d.w * T - 4,
          vx0: s.x - (s.lx ?? s.x) > 0.3 ? 200 : s.x - (s.lx ?? s.x) < -0.3 ? -200 : 0,
          vy0: Math.max(s.pv || 0, 45),
          vx: s.vx,
          vy: s.vy,
        };
      s.wait = Math.max(0, (s.wait || 0) - DT);
      if (!s.wait && wrap(w, x, q, d.h * T - 2)) {
        s.x = q.x;
        s.y = q.y;
        s.vx = q.vx;
        s.vy = q.vy;
        s.wait = 0.3;
        w.say('whoop', { x: s.x, y: s.y - 24 });
      }
      s.lx = s.x;
      s.pv = s.vy;
    });
  },
};

/* ---------- upside down ---------- */
// One of them walks on the ceiling. Either of them can turn it around, but then it turns around for both.
ROLE.floor = { gv: 1, act: (w, p, i, press) => press.act && turn(w, p) };
ROLE.ceil = { gv: -1, act: (w, p, i, press) => press.act && turn(w, p) };
const turn = (w, p) => {
  const x = w.S.x.flip;
  if (x.c > 0 || w.S.p.some((q) => q.out > 0)) return;
  x.c = 0.45;
  x.up = !x.up;
  for (const q of w.S.p) {
    q.gv = -q.gv;
    q.gd = 0;
    q.on = -1;
    q.coy = 0;
    q.hop = 0;
    q.vy = q.gv * 60;
  }
  w.say('flip2', { x: p.x, y: p.y - 40, by: p.i });
};
SYS.flip = {
  make(w, x) {
    x.c = 0;
    x.up = false;
  },
  before(w, x) {
    x.c = Math.max(0, x.c - DT);
  },
  popped() {},
};

/* ---------- light and mirror ---------- */
// One has the lamp and shines it straight ahead, or up. The other one has a mirror that sends the light around a corner.
ROLE.beam = {
  act(w, p, i) {
    p.shine = i.act ? 1 : 0;
  },
};
ROLE.mirror = {
  act(w, p, i, press) {
    if (press.act) {
      p.tilt = p.tilt ? 0 : 1;
      w.say('turn', { x: p.x, y: p.y - 40, by: p.i });
    }
  },
};
OBJ.mirror = { make: (w, d) => ({ s: d.s || 0 }) };
OBJ.crystal = {
  make: () => ({ on: 0, c: 0 }),
  step(w, d, s) {
    const was = s.on;
    s.c = s.hit ? Math.min(1, s.c + DT / (d.need ?? 0.35)) : Math.max(0, s.c - DT / (d.keep ?? 0.25));
    s.hit = 0;
    if (s.c >= 1) s.on = 1;
    else if (s.c <= 0 && !d.stay) s.on = 0;
    if (s.on && !was) w.say('ding', { x: d.x, y: d.y - 24 });
  },
  flag: (w, d, s) => s.on,
};
export function ray(w) {
  const p = w.S.p.find((q) => q.k === 'beam');
  if (!p || !p.shine || p.out > 0) return [];
  const m = w.S.p.find((q) => q.k === 'mirror'),
    i = w.in?.[p.i] || {};
  let [dx, dy] = i.u ? [0, -1] : [p.face, 0],
    x = p.x + dx * 20,
    y = p.y - 44 + dy * 30;
  const P = [x, y],
    hit = [];
  let used = null;
  for (let k = 0, turns = 0; k < 900 && turns < 7; k++) {
    x += dx * 6;
    y += dy * 6;
    const c = Math.floor(x / T),
      r = Math.floor(y / T);
    if (m && m.out <= 0 && used !== m && Math.abs(x - m.x) < (dx ? 4 : 16) && Math.abs(y - (m.y - 44)) < (dx ? 22 : 4)) {
      x = m.x;
      y = m.y - 44;
      P.push(x, y);
      [dx, dy] = m.tilt ? [dy, dx] : [-dy, -dx];
      used = m;
      turns++;
      continue;
    }
    let on = false;
    w.L.things.forEach((d, j) => {
      if (on || w.gone(d)) return;
      if (d.t === 'mirror' && used !== d && Math.abs(x - d.x) < (dx ? 4 : 20) && Math.abs(y - (d.y - 24)) < (dx ? 20 : 4)) {
        x = d.x;
        y = d.y - 24;
        P.push(x, y);
        [dx, dy] = w.S.o[j].s ? [dy, dx] : [-dy, -dx];
        used = d;
        turns++;
        on = true;
      }
      if (d.t === 'crystal' && Math.abs(x - d.x) < 22 && Math.abs(y - (d.y - 24)) < 22) hit.push(j);
    });
    if (on) continue;
    if (
      w.hard(w.tile(c, r)) ||
      w.R.some((q) => !q.one && !q.clear && x > q.x0 && x < q.x1 && y > q.y0 && y < q.y1) ||
      x < 0 ||
      y < -40 ||
      x > w.L.W * T
    )
      break;
  }
  P.push(x, y);
  return [P, hit];
}
SYS.beam = {
  after(w, x) {
    const [P, hit] = ray(w);
    x.p = P ? P.map(Math.round) : null;
    for (const j of hit || []) w.S.o[j].hit = 1;
  },
};

/* ---------- stop and rewind ---------- */
// Everything with a clock on it can be stopped by one of them, and run backwards by the other one.
export function clock(w, p) {
  let best = null,
    m = (w.L.hear ?? 9) * T;
  w.L.things.forEach((d, i) => {
    if (d.t !== 'tick' || w.gone(d)) return;
    const s = w.S.o[i],
      q = Math.hypot(d.x + s.x - p.x, d.y + s.y - (p.y - 40)) + ((d.x + s.x - p.x) * p.face < -40 ? 200 : 0);
    if (q < m) {
      m = q;
      best = i;
    }
  });
  return best;
}
const timer = (k) => ({
  act(w, p, i, press) {
    if (!i.act) {
      p.grip = -1;
      return;
    }
    if (press.act || p.grip === undefined || p.grip < 0) p.grip = clock(w, p) ?? -1;
    if (p.grip >= 0 && p.on !== p.grip) {
      const s = w.S.o[p.grip];
      s.k = k === 0 ? 0 : s.k === 0 ? 0 : -1;
      if (w.S.n % 24 === 1) w.say(k ? 'rewind' : 'halt', { x: p.x, y: p.y, by: p.i });
    }
  },
});
ROLE.stop = timer(0);
ROLE.back = timer(-1);
// A platform on a clock. path: [[x, y], ...] in tiles, at even times. once: it goes to the end and stays there (falling down, say).
OBJ.tick = {
  w: 3,
  make: (w, d) => ({ c: d.at || 0, x: 0, y: 0, k: 1 }),
  step(w, d, s) {
    const n = d.path.length,
      per = d.per ?? 6,
      x = s.x,
      y = s.y;
    if (d.when && !w.is(d.when) && !s.go) {
      s.k = 1;
      return;
    }
    s.go = 1;
    if (d.rest && w.is(d.rest)) s.c = to(s.c, 0, DT / per);
    else s.c += (s.k * DT) / per;
    if (d.once) s.c = clamp(s.c, 0, 1);
    else s.c = ((s.c % 1) + 1) % 1;
    const q = s.c * (d.once ? n - 1 : n),
      a = Math.min(Math.floor(q), d.once ? n - 2 : n - 1),
      f = q - a,
      u = d.path[a],
      v = d.path[(a + 1) % n];
    s.x = (u[0] + (v[0] - u[0]) * f) * T;
    s.y = (u[1] + (v[1] - u[1]) * f) * T;
    s.k = 1;
    w.dl[d.id] = [s.x - x, s.y - y];
  },
  flag: (w, d, s) => (d.end !== undefined ? Math.abs(s.c - d.end) < 0.04 : false),
  bites: (w, d, s, p) =>
    !!d.sharp && Math.abs(p.x - d.x - s.x) < (d.w * T) / 2 + p.w / 2 - 6 && p.y > d.y + s.y - d.h * T + 6 && p.y - p.h < d.y + s.y - 6,
  rect: (w, d, s) =>
    d.sharp
      ? null
      : d.slab
        ? { x0: d.x + s.x - (d.w * T) / 2, x1: d.x + s.x + (d.w * T) / 2, y0: d.y + s.y - d.h * T, y1: d.y + s.y }
        : { x0: d.x + s.x - (d.w * T) / 2, x1: d.x + s.x + (d.w * T) / 2, y0: d.y + s.y, y1: d.y + s.y + 18, one: true, keep: true },
};

/* ---------- red and blue ---------- */
// Red things are only there for the red one, and blue things only for the blue one. But whoever holds the button lends her color to everything close by, and then it is there for both.
const lend = (c) => ({
  act(w, p, i) {
    p.lend = i.act ? 1 : 0;
  },
});
ROLE.red = { ...lend(0) };
ROLE.blue = { ...lend(1) };
const near = (w, p, d) =>
  p.lend &&
  p.out <= 0 &&
  Math.hypot(clamp(p.x, d.x - (d.w * T) / 2, d.x + (d.w * T) / 2) - p.x, clamp(p.y - 40, d.y - d.h * T, d.y) - (p.y - 40)) <
    (w.L.glow ?? 5) * T;
OBJ.tint = {
  rect(w, d, s) {
    const o = w.S.p.find((p) => p.k === (d.red ? 'red' : 'blue'));
    const both = near(w, o, d);
    s.on = both ? 1 : 0;
    return { x0: d.x - (d.w * T) / 2, x1: d.x + (d.w * T) / 2, y0: d.y - d.h * T, y1: d.y, ...(both ? {} : { for: o.i }), one: !!d.thin };
  },
};
OBJ.tintfire = {
  bites(w, d, s, p) {
    const mine = p.k === (d.red ? 'red' : 'blue');
    return (
      !mine &&
      p.x + p.w / 2 > d.x - (d.w * T) / 2 + 8 &&
      p.x - p.w / 2 < d.x + (d.w * T) / 2 - 8 &&
      p.y > d.y - d.h * T + 10 &&
      p.y - p.h < d.y
    );
  },
};
