// The attic: crayons, building blocks, pinball, the claw, and a dragon for two.
import { T, DT, F, OBJ, ROLE, SYS, BRICK, SNOW, SPIKE, GOO, AIR, clamp, to } from './sim.js';
const sign = Math.sign,
  fixed = (p) => {
    p.vx = p.vy = 0;
    p.gd = 1;
    p.st = 'sit';
    p.fixed = 1;
    return true;
  };

/* ---------- crayons ---------- */
// One of them draws lines, and a line is something to stand on. There is only so much crayon, and the oldest line goes away when there are too many.
ROLE.draw = {
  act(w, p, i, press) {
    if (press.act && w.S.st.length) {
      w.S.st = [];
      w.say('wipe', { x: p.x, y: p.y, by: p.i });
    }
  },
};
SYS.crayon = {
  before(w, x, I) {
    for (const p of w.S.p) {
      const q = I[p.i]?.ink;
      if (p.k !== 'draw' || !Array.isArray(q) || q.length < 4) continue;
      const line = trim(w, q, (w.L.ink ?? 10) * T);
      if (line.length < 4) continue;
      reach(w, line);
      w.S.st.push({ p: line, c: p.i, n: w.S.n });
      while (w.S.st.length > (w.L.lines ?? 2)) w.S.st.shift();
      w.say('draw', { x: line[0], y: line[1], by: p.i });
    }
  },
};
// If a line almost touches the floor on one side, then it was meant to touch it.
function reach(w, l) {
  const right = l.at(-2) >= l[0];
  for (const end of [0, 1]) {
    const x = end ? l.at(-2) : l[0],
      y = end ? l.at(-1) : l[1],
      d = (end === 1) === right ? 1 : -1;
    for (let k = 4; k <= 46; k += 6) {
      const c = Math.floor((x + d * k) / T),
        r = [-22, 0, 22]
          .map((q) => Math.floor((y + q) / T))
          .find((q) => {
            const v = w.tile(c, q);
            return (w.hard(v) || v === 2) && !w.hard(w.tile(c, q - 1)) && Math.abs(q * T - y) < 26;
          });
      if (r === undefined) {
        if (w.hard(w.tile(c, Math.floor(y / T)))) break;
        continue;
      }
      const P = [Math.round((d > 0 ? c * T : (c + 1) * T) + d * 5), r * T - 1];
      end ? l.push(...P) : l.unshift(...P);
      break;
    }
  }
}
// Not longer than there is crayon, and not through walls.
export function trim(w, q, max) {
  const out = [];
  let left = max;
  for (let i = 0; i + 1 < q.length && i < 400; i += 2) {
    const x = +q[i],
      y = +q[i + 1];
    if (!(x > 0 && y > 0 && x < w.L.W * T && y < w.L.H * T)) continue;
    if (
      w.hard(w.tile(Math.floor(x / T), Math.floor(y / T))) ||
      w.L.nodraw?.some(([a, b, c, d]) => x > a * T && x < c * T && y > b * T && y < d * T)
    ) {
      if (out.length >= 4) break;
      out.length = 0;
      continue;
    }
    if (out.length) {
      const dx = x - out.at(-2),
        dy = y - out.at(-1),
        d = Math.hypot(dx, dy);
      if (d < 7) continue;
      if (d > left) {
        out.push(Math.round(out.at(-2) + (dx / d) * left), Math.round(out.at(-1) + (dy / d) * left));
        break;
      }
      left -= d;
    }
    out.push(Math.round(x), Math.round(y));
  }
  return out;
}
// It rolls downhill.
OBJ.ball = {
  make: (w, d) => ({ x: d.x, y: d.y, vx: 0, vy: 0, on: 0, a: 0 }),
  body: (w, d, s) => ({ x: s.x, y: s.y, w: 34, h: 34 }),
  step(w, d, s) {
    if (s.in) return;
    if (d.when && !s.on) {
      if (!w.is(d.when)) return;
      s.on = 1;
      s.vx = d.vx || 0;
      w.say('roll', { x: s.x, y: s.y });
    }
    if ((s.t = (s.t || 0) + DT) > (d.back ?? 16)) return void Object.assign(s, OBJ.ball.make(w, d), { t: 0 });
    const b = { x: s.x, y: s.y, w: 34, h: 34, id0: d.id };
    s.vy = Math.min(F.fall, s.vy + F.down * DT);
    const y0 = b.y,
      h = w.goY(b, s.vy * DT),
      q = w.line(b.x, y0 - 12, b.y + (s.gd ? 12 : 1));
    s.gd = 0;
    if (q && s.vy >= 0) {
      b.y = q.y;
      s.vx += q.m * 1500 * DT;
      s.vy = Math.max(0, q.m * s.vx);
      s.gd = 1;
    } else if (h !== -1) {
      const u = s.gd !== undefined && w.line(b.x, b.y - 14, b.y - 0.6);
      if (u) b.y = u.y;
      s.vy = s.vy > 420 ? -s.vy * 0.25 : 0;
      s.vx = to(s.vx, 0, 60 * DT);
      s.gd = 1;
    }
    s.vx = clamp(s.vx, -420, 420);
    if (w.goX(b, s.vx * DT) !== -1) s.vx *= -0.4;
    s.a += (s.vx * DT) / 17;
    s.x = b.x;
    s.y = b.y;
    for (const p of w.S.p)
      if (p.out <= 0 && Math.abs(p.x - s.x) < 30 && p.y > s.y - 40 && p.y - p.h < s.y && Math.abs(s.vx) < 160)
        s.vx += (sign(s.x - p.x) || 1) * 900 * DT;
    if (s.y > w.L.H * T + 60 || [SPIKE, GOO].includes(w.tile(Math.floor(s.x / T), Math.floor((s.y - 6) / T)))) {
      Object.assign(s, OBJ.ball.make(w, d));
      w.say('pop', { x: d.x, y: d.y });
    }
  },
};
OBJ.cup = {
  make: () => ({ on: 0 }),
  step(w, d, s) {
    if (s.on) return;
    w.L.things.forEach((q, i) => {
      const o = w.S.o[i];
      if (q.t === 'ball' && !w.gone(q) && !o.in && Math.abs(o.x - d.x) < (d.w * T) / 2 && o.y > d.y - d.h * T && o.y < d.y + 8) {
        s.on = 1;
        o.in = 1;
        w.say('fits', { x: d.x, y: d.y });
      }
    });
  },
  flag: (w, d, s) => s.on,
};

/* ---------- building blocks ---------- */
// One works the crane: left and right, act turns the block, down lets it go. The other one has to climb whatever comes of it.
export const SHAPES = {
  I: [
    [0, 0],
    [1, 0],
    [2, 0],
    [3, 0],
  ],
  O: [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ],
  L: [
    [0, 0],
    [0, 1],
    [0, 2],
    [1, 2],
  ],
  J: [
    [1, 0],
    [1, 1],
    [1, 2],
    [0, 2],
  ],
  T: [
    [0, 0],
    [1, 0],
    [2, 0],
    [1, 1],
  ],
  S: [
    [1, 0],
    [2, 0],
    [0, 1],
    [1, 1],
  ],
  Z: [
    [0, 0],
    [1, 0],
    [1, 1],
    [2, 1],
  ],
};
export const turned = (k, r) => {
  let c = SHAPES[k];
  for (let i = 0; i < r; i++) {
    c = c.map(([x, y]) => [-y, x]);
    const mx = Math.min(...c.map((q) => q[0])),
      my = Math.min(...c.map((q) => q[1]));
    c = c.map(([x, y]) => [x - mx, y - my]);
  }
  return c;
};
ROLE.crane = { move: (w, p) => fixed(p) };
SYS.blocks = {
  make(w, x) {
    const [a, b] = w.L.well;
    x.n = 0;
    x.r = 0;
    x.c = Math.floor((a + b) / 2) - 1;
    x.y = w.L.top ?? 2;
    x.f = 0;
    x.w = 0;
    x.k = {};
  },
  after(w, x, I) {
    const p = w.S.p.find((q) => q.k === 'crane'),
      i = I[p.i],
      Q = w.L.queue || 'LOTIJSZ',
      kind = Q[x.n % Q.length],
      [a, b] = w.L.well;
    if (w.S.done) return;
    const cells = turned(kind, x.r),
      wide = Math.max(...cells.map((q) => q[0])) + 1;
    const pa = i.act && !x.wa,
      pd = i.d && !x.wd,
      dir = (i.r ? 1 : 0) - (i.l ? 1 : 0);
    x.wa = i.act;
    x.wd = i.d;
    if (!x.f) {
      if (pa) {
        x.r = (x.r + 1) % 4;
        w.say('turn', { x: x.c * T, y: x.y * T, by: p.i });
      }
      if (dir) {
        x.w -= DT;
        if (x.w <= 0 || x.dir !== dir) {
          x.c += dir;
          x.w = x.dir !== dir ? 0.22 : 0.09;
          x.dir = dir;
        }
      } else x.dir = 0;
      const w2 = Math.max(...turned(kind, x.r).map((q) => q[0])) + 1;
      x.c = clamp(x.c, a, b - w2 + 1);
      if (pd) {
        x.f = 1;
        x.fy = x.y;
        x.v = 0;
      }
      return;
    }
    x.v = Math.min(26, x.v + 60 * DT);
    const y = x.fy + x.v * DT,
      r = Math.floor(y) + 1,
      hit = cells.some(([cx, cy]) => w.hard(w.tile(x.c + cx, r + cy)) || r + cy >= w.L.H);
    if (!hit) {
      x.fy = y;
      return;
    }
    const at = Math.floor(y);
    for (const [cx, cy] of cells) {
      w.S.til[(at + cy) * w.L.W + x.c + cx] = BRICK;
      x.k[(at + cy) * w.L.W + x.c + cx] = kind;
    }
    w.say('thud', { x: (x.c + wide / 2) * T, y: (at + 1) * T });
    // Nobody gets squashed: she ends up on top.
    for (const q of w.S.p)
      if (q.k !== 'crane' && q.out <= 0)
        for (let g = 0; g < 8 && !w.free(q, q.x, q.y); g++) {
          q.y = Math.ceil((q.y - 1) / T) * T - T + 0.001;
          q.y = Math.floor(q.y / T) * T || q.y;
          q.vy = 0;
        }
    x.n++;
    x.r = 0;
    x.f = 0;
    x.c = clamp(x.c, a, b - 3);
  },
  flags(w, x, fl) {
    if (w.L.fill) {
      const f = w.L.fill,
        W = w.L.W;
      if (f.every(([c, r]) => w.S.til[r * W + c] === BRICK)) fl.full = 1;
    }
  },
  round(w, x) {
    SYS.blocks.sweep(w, x);
  },
  sweep(w, x) {
    let n = 0;
    for (const k in w.S.til)
      if (w.S.til[k] === BRICK) {
        delete w.S.til[k];
        n++;
      }
    x.k = {};
    if (n) w.say('sweep');
  },
};
// Stand on the broom to clear all the blocks away.
OBJ.broom = {
  make: () => ({ on: 0 }),
  step(w, d, s) {
    const on = w.S.p.some((p) => p.k !== 'crane' && p.out <= 0 && Math.abs(p.x - d.x) < 26 && Math.abs(p.y - d.y) < 10);
    s.c = on ? (s.c || 0) + DT : 0;
    if (s.c > 0.7) {
      s.c = -99;
      SYS.blocks.sweep(w, w.S.x.blocks);
    }
  },
};

/* ---------- pinball ---------- */
// One is the ball. The other one has the two flippers: left and right.
ROLE.flip = {
  move(w, p, i) {
    p.fl = i.l || i.act ? 1 : 0;
    p.fr = i.r || i.act ? 1 : 0;
    return fixed(p);
  },
};
ROLE.pin = {
  w: 34,
  h: 34,
  move(w, p, i, press) {
    const n = 4,
      dt = DT / n;
    p.st = 'ball';
    p.vx += ((i.r ? 1 : 0) - (i.l ? 1 : 0)) * 300 * DT;
    for (let k = 0; k < n; k++) {
      p.vy += 1150 * dt;
      const sp = Math.hypot(p.vx, p.vy);
      if (sp > 1150) {
        p.vx *= 1150 / sp;
        p.vy *= 1150 / sp;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      let cx = p.x,
        cy = p.y - 17;
      const R = 17;
      const off = (px, py, bounce = 0.55, kick = 0) => {
        const dx = cx - px,
          dy = cy - py,
          d = Math.hypot(dx, dy);
        if (d >= R || d < 0.001) return false;
        const nx = dx / d,
          ny = dy / d,
          v = p.vx * nx + p.vy * ny;
        p.x += nx * (R - d);
        p.y += ny * (R - d);
        cx = p.x;
        cy = p.y - 17;
        if (v < 0) {
          p.vx -= (1 + bounce) * v * nx;
          p.vy -= (1 + bounce) * v * ny;
          if (v < -160) w.say('tock', { x: px, y: py, by: p.i });
        }
        if (kick) {
          p.vx = nx * kick;
          p.vy = ny * kick;
        }
        return true;
      };
      for (let r = Math.floor((cy - R) / T); r <= Math.floor((cy + R) / T); r++)
        for (let c = Math.floor((cx - R) / T); c <= Math.floor((cx + R) / T); c++)
          if (w.hard(w.tile(c, r))) off(clamp(cx, c * T, (c + 1) * T), clamp(cy, r * T, (r + 1) * T));
      w.L.things.forEach((d, j) => {
        const s = w.S.o[j];
        if (w.gone(d)) return;
        if (d.t === 'door' && s.a < 0.9)
          off(clamp(cx, d.x - (d.w * T) / 2, d.x + (d.w * T) / 2), clamp(cy, d.y - d.h * T, d.y - d.h * T * s.a));
        if (d.t === 'bumper') {
          const dx = cx - d.x,
            dy = cy - (d.y - 24),
            q = Math.hypot(dx, dy) || 1,
            rr = 26 * (d.size || 1);
          if (q < R + rr) {
            p.x += (dx / q) * (R + rr - q);
            p.y += (dy / q) * (R + rr - q);
            p.vx = (dx / q) * 620;
            p.vy = (dy / q) * 620;
            s.c = 0.2;
            w.say('bump', { x: d.x, y: d.y - 24, by: p.i });
          }
        }
        if (d.t === 'slope') {
          const [ax, ay, bx, by] = d.p.map((v, z) => (z % 2 ? d.y : d.x) + v * T);
          const t = clamp(((cx - ax) * (bx - ax) + (cy - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1);
          off(ax + (bx - ax) * t, ay + (by - ay) * t, 0.3);
        }
        if (d.t === 'flipper') {
          const f = w.S.p.find((q) => q.k === 'flip'),
            up = f && (d.side === 'l' ? f.fl : f.fr),
            was = s.a;
          s.a = to(s.a, up ? 1 : 0, (up ? 14 : 9) * dt);
          const [px, py, tx, ty] = flipper(d, s.a),
            t = clamp(((cx - px) * (tx - px) + (cy - py) * (ty - py)) / ((tx - px) ** 2 + (ty - py) ** 2), 0, 1),
            qx = px + (tx - px) * t,
            qy = py + (ty - py) * t,
            dx = cx - qx,
            dy = cy - qy,
            q = Math.hypot(dx, dy) || 1;
          if (q < R + 7) {
            p.x += (dx / q) * (R + 7 - q);
            p.y += (dy / q) * (R + 7 - q);
            const v = p.vx * (dx / q) + p.vy * (dy / q);
            if (v < 0) {
              p.vx -= 1.3 * v * (dx / q);
              p.vy -= 1.3 * v * (dy / q);
            }
            if (s.a > was) {
              const sp2 = 420 + 640 * t;
              const nv = p.vx * (dx / q) + p.vy * (dy / q);
              if (nv < sp2) {
                p.vx += (sp2 - nv) * (dx / q);
                p.vy += (sp2 - nv) * (dy / q);
                w.say('flip', { x: qx, y: qy, by: f.i });
              }
            }
          }
        }
      });
    }
    p.gd = 0;
    p.roll = (p.roll || 0) + (p.vx * DT) / 17;
    if (p.y > w.L.H * T + 40 || w.sharp(p)) {
      p.hx = w.L.start[p.i].x;
      p.hy = w.L.start[p.i].y;
      w.pop(p);
    }
    return true;
  },
};
export const flipper = (d, a) => {
  const f = d.side === 'l' ? 1 : -1,
    an = 0.45 - 1.05 * a,
    len = (d.len ?? 2.4) * T,
    px = d.x,
    py = d.y - 20;
  return [px, py, px + f * Math.cos(an) * len, py + Math.sin(an) * len];
};
OBJ.flipper = { make: () => ({ a: 0 }) };
OBJ.slope = {};
OBJ.bumper = {
  make: () => ({ c: 0 }),
  step(w, d, s) {
    s.c = Math.max(0, s.c - DT);
  },
};
OBJ.target = {
  make: () => ({ on: 0 }),
  step(w, d, s) {
    if (s.on) {
      if (d.hold && (s.on -= DT) < 0) s.on = 0;
      return;
    }
    for (const p of w.S.p)
      if (p.out <= 0 && p.k !== 'flip' && Math.abs(p.x - d.x) < (d.w * T) / 2 + 20 && p.y > d.y - d.h * T - 4 && p.y - p.h < d.y + 4) {
        s.on = d.hold || 1;
        w.say('ding', { x: d.x, y: d.y - 24, by: p.i });
      }
  },
  flag: (w, d, s) => s.on > 0,
};

/* ---------- the claw ---------- */
// One works the claw: it goes in all four directions, and act closes it or lets go. It can carry boxes, and it can carry a friend.
ROLE.claw = { move: (w, p) => fixed(p) };
SYS.claw = {
  make(w, x) {
    x.x = (w.L.claw?.[0] ?? w.L.W / 2) * T;
    x.y = (w.L.claw?.[1] ?? 3) * T;
    x.has = null;
  },
  held(w, x) {
    if (x.has === null || x.has === undefined) return null;
    if (x.has < 0) {
      const p = w.S.p[-x.has - 1];
      return { w: p.w, h: p.h, p };
    }
    const d = w.L.things[x.has],
      s = w.S.o[x.has];
    return { w: d.w * T - 4, h: d.h * T - 2, d, s };
  },
  before(w, x, I) {
    const p = w.S.p.find((q) => q.k === 'claw'),
      i = I[p.i] || {},
      dx = (i.r ? 1 : 0) - (i.l ? 1 : 0),
      dy = (i.d ? 1 : 0) - (i.u ? 1 : 0),
      h = SYS.claw.held(w, x);
    if (w.S.done) return;
    if (h?.p?.out > 0) {
      x.has = null;
      return;
    }
    const b = { x: x.x, y: x.y + (h ? h.h : 0), w: Math.max(40, h?.w || 0), h: 30 + (h ? h.h : 0), id0: h?.d ? h.d.id : -9 },
      top = (w.L.rail ?? 1.6) * T;
    x.vx = to(x.vx || 0, dx * 250, 1500 * DT);
    x.vy = to(x.vy || 0, dy * 230, 1700 * DT);
    const y0 = b.y;
    if (w.goX(b, x.vx * DT) !== -1) x.vx = 0;
    if (w.goY(b, x.vy * DT, true) !== -1 && x.vy) x.vy = 0;
    b.y = Math.max(b.y, top + (h ? h.h : 0));
    x.x = b.x;
    x.y = b.y - (h ? h.h : 0);
    void y0;
    if (h?.p) {
      h.p.x = x.x;
      h.p.y = x.y + h.h;
      h.p.vx = h.p.vy = 0;
    }
    if (h?.s) {
      h.s.x = x.x;
      h.s.y = x.y + h.h;
      h.s.vy = 0;
      h.s.vx = 0;
    }
    if (i.act && !x.wa) {
      if (h) {
        if (h.s) {
          h.s.held = 0;
          h.s.vx = x.vx * 0.5;
        }
        if (h.p) {
          h.p.held = 0;
          h.p.vx = x.vx * 0.6;
        }
        x.has = null;
        w.say('drop', { x: x.x, y: x.y, by: p.i });
      } else {
        let best = null,
          m = 46;
        const q = w.S.p.find((z) => z.k !== 'claw'),
          try1 = (v, bx, by, wide) => {
            const d = Math.max(Math.abs(bx - x.x) - wide * 0.3, Math.abs(by - x.y));
            if (d < m) {
              m = d;
              best = v;
            }
          };
        if (q.out <= 0) try1(-q.i - 1, q.x, q.y - q.h, q.w);
        w.L.things.forEach((d, k) => {
          if (d.t === 'box' && !w.gone(d)) try1(k, w.S.o[k].x, w.S.o[k].y - d.h * T, d.w * T);
        });
        if (best !== null) {
          x.has = best;
          if (best >= 0) w.S.o[best].held = 1;
          else q.held = 1;
          w.say('grab', { x: x.x, y: x.y, by: p.i });
        } else w.say('snap', { x: x.x, y: x.y, by: p.i });
      }
    }
    x.wa = i.act;
  },
};
ROLE.rider = {
  move(w, p, i, press) {
    if (!p.held) return false;
    p.st = 'hang';
    p.gd = 0;
    if (w.sharp(p)) {
      w.S.x.claw.has = null;
      p.held = 0;
      w.pop(p);
      return true;
    }
    if (press.jump) {
      w.S.x.claw.has = null;
      p.held = 0;
      p.vy = -420;
    }
    return true;
  },
};

/* ---------- the dragon ---------- */
// Two of them in one costume. The legs run and swing the tail. The head jumps and breathes fire. To duck, both have to.
ROLE.head = { move: () => true };
ROLE.legs = { move: () => true };
const DR = { w: 104, h: 84 };
SYS.dragon = {
  make(w, x) {
    const a = w.L.start[0];
    Object.assign(x, {
      x: a.x,
      y: a.y,
      vx: 0,
      vy: 0,
      w: DR.w,
      h: DR.h,
      face: 1,
      gd: 0,
      coy: 0,
      tail: 0,
      fire: 0,
      f: [],
      hx: a.x,
      hy: a.y,
      i: 5,
    });
  },
  after(w, x, I) {
    const H = w.S.p.find((p) => p.k === 'head'),
      G = w.S.p.find((p) => p.k === 'legs'),
      h = I[H.i],
      g = I[G.i],
      dir = (g.r ? 1 : 0) - (g.l ? 1 : 0),
      jump = h.jump && !x.wj,
      act = h.act && !x.wa,
      tail = g.act && !x.wt;
    x.wj = h.jump;
    x.wa = h.act;
    x.wt = g.act;
    x.plane = -1;
    if (w.S.done) return seat(x, H, G);
    if (x.out > 0) {
      x.out -= DT;
      const k = 1 - Math.max(0, x.out) / 0.8;
      x.x = x.fx + (x.hx - x.fx) * k;
      x.y = x.fy + (x.hy - x.fy) * k - Math.sin(Math.PI * k) * 60;
      if (x.out <= 0) {
        x.x = x.hx;
        x.y = x.hy;
        x.vx = x.vy = 0;
      }
      return seat(x, H, G);
    }
    const duck = h.d && g.d,
      tall = duck ? 42 : DR.h;
    if (tall > x.h) {
      const o = x.h;
      x.h = tall;
      if (!w.free(x, x.x, x.y)) x.h = o;
    } else x.h = tall;
    if (dir) x.face = dir;
    x.vx = to(x.vx, dir * (duck ? 130 : 270), (x.gd ? 2600 : 1700) * DT);
    x.coy = x.gd ? 0.1 : Math.max(0, x.coy - DT);
    x.buf = jump ? 0.13 : Math.max(0, (x.buf || 0) - DT);
    if (x.buf && x.coy) {
      x.vy = -715;
      x.buf = x.coy = 0;
      w.say('jump', { x: x.x, y: x.y, by: H.i });
    }
    x.vy = Math.min(F.fall, x.vy + (x.vy < 0 ? (h.jump ? F.g : F.cut) : F.down) * DT);
    if (w.goX(x, x.vx * DT) !== -1) x.vx = 0;
    const on = w.goY(x, x.vy * DT, false);
    x.gd = 0;
    if (on !== -1) {
      if (x.vy >= 0) x.gd = 1;
      x.vy = 0;
    }
    if (on === -2 && x.gd && (x.c = (x.c || 0) + 1) > 12 && w.safe({ ...x, w: 96 })) {
      x.hx = x.x;
      x.hy = x.y;
    } else if (on !== -2) x.c = 0;
    x.tail = Math.max(0, x.tail - DT);
    if (tail && !x.tail) {
      x.tail = 0.4;
      w.say('tail', { x: x.x - x.face * 80, y: x.y - 30, by: G.i });
    }
    x.fire = Math.max(0, x.fire - DT);
    if (act && !x.fire) {
      x.fire = 0.35;
      const up = h.u ? 1 : 0;
      x.f.push([x.x + x.face * (up ? 34 : 66), x.y - x.h + 18, up ? x.face * 60 : x.face * 430, up ? -430 : 0, 0]);
      w.say('fire', { x: x.x + x.face * 60, y: x.y - 60, by: H.i });
    }
    for (const f of x.f) {
      f[0] += f[2] * DT;
      f[1] += f[3] * DT;
      f[4] += DT;
      const c = Math.floor(f[0] / T),
        r = Math.floor(f[1] / T),
        v = w.tile(c, r);
      if (v === SNOW) {
        w.put(c, r, AIR);
        f[4] = 9;
        w.say('melt', { x: f[0], y: f[1] });
      } else if (w.hard(v) || f[4] > 1.1 || w.R.some((q) => !q.one && f[0] > q.x0 && f[0] < q.x1 && f[1] > q.y0 && f[1] < q.y1)) f[4] = 9;
      w.L.things.forEach((d, k) => {
        const s = w.S.o[k];
        if (d.t === 'candle' && !w.gone(d) && !s.on && Math.abs(f[0] - d.x) < 34 && Math.abs(f[1] - (d.y - 34)) < 44) {
          s.on = 1;
          f[4] = 9;
          w.say('lit', { x: d.x, y: d.y - 40 });
        }
      });
    }
    x.f = x.f.filter((f) => f[4] < 1.1);
    if (x.tail > 0.15)
      w.L.things.forEach((d, k) => {
        const s = w.S.o[k];
        if (d.t !== 'crate' || s.on || w.gone(d)) return;
        const bx = x.x - x.face * 92;
        if (Math.abs(d.x - bx) < 74 && Math.abs(d.y - d.h * 24 - (x.y - 30)) < 74) {
          s.on = 1;
          w.say('smash', { x: d.x, y: d.y - 24 });
        }
      });
    const hurt = (w.S.z || []).some(
      (z) => !(z.wait > 0) && Math.abs(z.x - x.x) < x.w / 2 + 8 && z.y > x.y - x.h && z.y - (z.t === 'wave' ? 30 : 0) < x.y,
    );
    if (hurt || x.y > w.L.H * T + 80 || w.sharp(x)) {
      x.out = 0.8;
      x.fx = x.x;
      x.fy = x.y;
      w.S.pops = (w.S.pops || 0) + 1;
      w.say('pop', { x: x.x, y: x.y - 40 });
    }
    seat(x, H, G);
  },
};
const seat = (x, H, G) => {
  H.x = x.x + x.face * 26;
  G.x = x.x - x.face * 26;
  H.y = G.y = x.y;
  H.face = G.face = x.face;
  H.st = G.st = 'dragon';
  H.gd = G.gd = x.gd;
  H.ghost = 1;
  H.fixed = G.fixed = 1;
};
OBJ.candle = {
  make: () => ({ on: 0 }),
  step(w, d, s) {
    if (s.on && d.hold && (s.on -= DT / d.hold) <= 0) {
      s.on = 0;
      w.say('puff', { x: d.x, y: d.y - 40 });
    }
  },
  flag: (w, d, s) => s.on > 0,
};
OBJ.crate = {
  make: () => ({ on: 0 }),
  rect: (w, d, s) => (s.on ? null : { x0: d.x - (d.w * T) / 2, x1: d.x + (d.w * T) / 2, y0: d.y - d.h * T, y1: d.y }),
  flag: (w, d, s) => s.on,
};
