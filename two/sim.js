// The Two of Us: the rules of the world. Two players, one room at a time, and everything that moves.
// S is the whole state of a room, and it is nothing but plain numbers and lists. That is how two computers can agree on it, and how the tests can play it.
export const T = 48,
  DT = 1 / 60;
export const AIR = 0,
  ROCK = 1,
  LEDGE = 2,
  SPIKE = 3,
  GOO = 4,
  PANEL = 5,
  SNOW = 6,
  BRICK = 7;
export const F = {
  w: 34,
  h: 78,
  run: 320,
  acc: 3600,
  stop: 4400,
  air: 2600,
  jump: 705,
  g: 2000,
  cut: 4800,
  down: 2600,
  fall: 860,
  coy: 0.1,
  buf: 0.13,
};
export const NONE = { l: 0, r: 0, u: 0, d: 0, jump: 0, act: 0 };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  to = (v, t, d) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d)),
  sign = Math.sign;
// Every kind of thing, every ability, and the rules that belong to a whole floor. The worlds add their own.
export const OBJ = {},
  ROLE = {},
  SYS = {};
const CODE = { '#': ROCK, '=': LEDGE, '^': SPIKE, '~': GOO, '%': PANEL, '*': SNOW };

// A room is drawn with letters. Known signs are tiles, 1 and 2 are where the players start, and E is the way out. Any other letter is a thing from o.
export function room(def) {
  const rows = def.map
      .replace(/^\n|\n\s*$/g, '')
      .split('\n')
      .map((r) => r.replace(/^ *\|/, '').replace(/\|$/, '')),
    H = rows.length,
    W = Math.max(...rows.map((r) => r.length)),
    L = { ...def, W, H, g: new Uint8Array(W * H), things: [], start: [null, null] };
  const read = (R, g, plane) =>
    R.forEach((row, y) =>
      [...row.padEnd(W, '.')].forEach((c, x) => {
        if (CODE[c]) g[y * W + x] = CODE[c];
        else if (c === '1' || c === '2') L.start[+c - 1] = { x: (x + 0.5) * T, y: (y + 1) * T };
        else if (c === 'E') L.exit = { x: (x + 0.5) * T, y: (y + 1) * T };
        else if (c !== '.' && c !== ' ') {
          const o = def.o?.[c];
          if (!o) throw new Error(`${def.id}: what is ${c}?`);
          L.things.push({
            ...(typeof o === 'function' ? o(x, y) : o),
            c: x,
            r: y,
            ch: c,
            ...(plane === undefined || o.plane !== undefined ? {} : { plane }),
          });
        }
      }),
    );
  read(rows, L.g, def.now ? 0 : undefined);
  if (def.now) {
    L.g2 = new Uint8Array(W * H);
    read(
      def.now
        .replace(/^\n|\n\s*$/g, '')
        .split('\n')
        .map((r) => r.replace(/^ *\|/, '').replace(/\|$/, '')),
      L.g2,
      1,
    );
  }
  L.things.forEach((o, i) => {
    o.id = i;
    o.w ??= OBJ[o.t]?.w ?? 1;
    o.h ??= OBJ[o.t]?.h ?? 1;
    o.x = (o.c + o.w / 2) * T;
    o.y = (o.r + 1) * T;
  });
  return L;
}

export class World {
  constructor(L, S = null) {
    this.L = L;
    this.ev = [];
    this.quiet = false;
    this.R = [];
    this.dl = {};
    this.S = S || this.fresh();
    if (!S) {
      this.lay();
      this.flags();
    } else this.lay();
  }
  fresh() {
    const L = this.L,
      S = { n: 0, r: L.id, p: [], o: [], til: {}, fl: {}, x: {}, st: [], done: 0, seed: 7 };
    this.S = S;
    S.p = [0, 1].map((i) => {
      const k = L.roles?.[i] || 'plain',
        r = ROLE[k] || {},
        a = L.start[i];
      return {
        i,
        k,
        x: a.x,
        y: a.y,
        vx: 0,
        vy: 0,
        w: r.w ?? F.w,
        h: r.h ?? F.h,
        face: 1,
        gd: 0,
        gv: r.gv ?? 1,
        on: -1,
        coy: 0,
        buf: 0,
        wj: 0,
        wa: 0,
        wu: 0,
        wd: 0,
        out: 0,
        hx: a.x,
        hy: a.y,
        st: 'idle',
        air: 0,
        act: 0,
        c: 0,
        plane: L.g2 ? i : -1,
      };
    });
    S.o = L.things.map((d) => OBJ[d.t]?.make?.(this, d) ?? {});
    if (L.boss) S.b = { hp: L.boss.hp ?? 3, st: 'calm', tm: 0, n: 0, x: 0 };
    for (const s of [].concat(L.sys || [])) SYS[s].make?.(this, (S.x[s] ||= {}));
    return S;
  }
  rnd() {
    this.S.seed = (this.S.seed * 48271) % 2147483647;
    return this.S.seed / 2147483647;
  }
  say(e, o = {}) {
    if (!this.quiet) this.ev.push({ e, ...o });
  }
  tile(c, r, plane = -1) {
    const L = this.L;
    if (c < 0 || c >= L.W) return ROCK;
    if (r < 0 || r >= L.H) return AIR;
    const i = r * L.W + c,
      v = this.S.til[plane === 1 ? 'n' + i : i];
    return v ?? (plane === 1 ? L.g2 : L.g)[i];
  }
  put(c, r, v, plane = -1) {
    this.S.til[plane === 1 ? 'n' + (r * this.L.W + c) : r * this.L.W + c] = v;
    this.say('tile', { c, r, v });
  }
  hard(v) {
    return v === ROCK || v === PANEL || v === SNOW || v === BRICK;
  }
  // Is this flag up? 'a+b' is both, 'a/b' is either, '!a' is not.
  is(e) {
    if (!e) return true;
    const fl = this.S.fl;
    return e.split('/').some((q) => q.split('+').every((k) => (k[0] === '!' ? !fl[k.slice(1)] : !!fl[k])));
  }
  // Everything solid that is not a tile. for: only for this player. one: only from above.
  lay() {
    const R = (this.R = []);
    this.L.things.forEach((d, i) => {
      const s = this.S.o[i];
      if (this.gone(d)) return;
      const q = OBJ[d.t]?.rect?.(this, d, s);
      if (q) for (const a of Array.isArray(q) ? q : [q]) R.push({ id: i, plane: d.plane ?? -1, ...a });
    });
    for (const s of [].concat(this.L.sys || [])) SYS[s].rects?.(this, (this.S.x[s] ||= {}), R);
  }
  gone(d) {
    return d.phase !== undefined && this.S.b && ![].concat(d.phase).includes(this.S.b.n);
  }
  // Can this body be stopped by that?
  meets(b, q) {
    return (
      q.id !== b.id0 &&
      (q.for === undefined || q.for === b.i) &&
      (q.plane < 0 || b.plane < 0 || b.plane === undefined || q.plane === b.plane) &&
      !(q.not !== undefined && q.not === b.i)
    );
  }
  free(b, x, y) {
    const x0 = x - b.w / 2 + 0.01,
      x1 = x + b.w / 2 - 0.01,
      y0 = y - b.h + 0.01,
      y1 = y - 0.01;
    for (let r = Math.floor(y0 / T); r <= Math.floor(y1 / T); r++)
      for (let c = Math.floor(x0 / T); c <= Math.floor(x1 / T); c++)
        if (this.hard(this.tile(c, r, b.plane)) && !this.soft?.(b, c, r)) return false;
    for (const q of this.R) if (!q.one && this.meets(b, q) && x0 < q.x1 && x1 > q.x0 && y0 < q.y1 && y1 > q.y0) return false;
    return true;
  }
  // Sideways. Says what was in the way: -2 a wall, or the number of a thing.
  goX(b, dx) {
    if (!dx) return -1;
    if (Math.abs(dx) > 20) {
      const n = Math.ceil(Math.abs(dx) / 20);
      for (let k = 0; k < n; k++) {
        const h = this.goX(b, dx / n);
        if (h !== -1) return h;
      }
      return -1;
    } // a big step could go right past a wall
    let hit = -1,
      x = b.x + dx;
    const d = sign(dx),
      e = x + (d * b.w) / 2,
      y0 = b.y - b.h + 0.5,
      y1 = b.y - 0.5,
      c = Math.floor(e / T);
    for (let r = Math.floor(y0 / T); r <= Math.floor(y1 / T); r++)
      if (this.hard(this.tile(c, r, b.plane))) {
        const at = d > 0 ? c * T - b.w / 2 - 0.01 : (c + 1) * T + b.w / 2 + 0.01;
        if (d > 0 ? at < x : at > x) {
          x = d > 0 ? Math.max(at, Math.min(b.x, x)) : Math.min(at, Math.max(b.x, x));
          hit = -2;
        }
      }
    for (const q of this.R)
      if (!q.one && this.meets(b, q) && y0 < q.y1 && y1 > q.y0) {
        if (d > 0 ? b.x + b.w / 2 <= q.x0 + 6 && x + b.w / 2 > q.x0 : b.x - b.w / 2 >= q.x1 - 6 && x - b.w / 2 < q.x1) {
          x = d > 0 ? Math.min(x, q.x0 - b.w / 2 - 0.01) : Math.max(x, q.x1 + b.w / 2 + 0.01);
          hit = q.id;
        }
      }
    b.x = x;
    return hit;
  }
  // Up and down. Says -1 for nothing, or what it met. Ledges, and lines that somebody drew, only count from above.
  goY(b, dy, drop = false) {
    if (!dy) return -1;
    let hit = -1,
      y = b.y + dy;
    const x0 = b.x - b.w / 2 + 1,
      x1 = b.x + b.w / 2 - 1,
      c0 = Math.floor(x0 / T),
      c1 = Math.floor(x1 / T);
    if (dy > 0) {
      for (let r = Math.floor((b.y - 0.5) / T); r <= Math.floor(y / T); r++)
        for (let c = c0; c <= c1; c++) {
          const v = this.tile(c, r, b.plane);
          if ((this.hard(v) && r * T >= b.y - 8) || (v === LEDGE && !drop && r * T >= b.y - 0.5))
            if (r * T < y) {
              y = r * T;
              hit = -2;
            }
        }
      for (const q of this.R)
        if (this.meets(b, q) && x0 < q.x1 && x1 > q.x0 && !(q.one && drop && !q.keep) && q.y0 >= b.y - (q.one ? 5 : 10) && q.y0 <= y) {
          y = q.y0;
          hit = q.id;
        }
    } else {
      const t = y - b.h;
      for (let r = Math.floor((b.y - b.h) / T); r >= Math.floor(t / T); r--)
        for (let c = c0; c <= c1; c++)
          if (this.hard(this.tile(c, r, b.plane)) && (r + 1) * T > y - b.h) {
            y = (r + 1) * T + b.h + 0.01;
            hit = -2;
          }
      for (const q of this.R)
        if (!q.one && this.meets(b, q) && x0 < q.x1 && x1 > q.x0 && q.y1 <= b.y - b.h + 8 && q.y1 > y - b.h) {
          y = q.y1 + b.h + 0.01;
          hit = q.id;
        }
      y = Math.min(y, b.y);
    }
    b.y = y;
    return hit;
  }
  // The line under somebody's feet, if there is one. Lines are lists of points: [x, y, x, y, ...].
  line(x, y0, y1) {
    let best = null;
    this.S.st.forEach((s, k) => {
      const P = s.p;
      for (let i = 0; i + 3 < P.length; i += 2) {
        let [ax, ay, bx, by] = [P[i], P[i + 1], P[i + 2], P[i + 3]];
        if (ax > bx) [ax, ay, bx, by] = [bx, by, ax, ay];
        if (x < ax || x > bx || bx - ax < 0.5) continue;
        const m = (by - ay) / (bx - ax),
          y = ay + m * (x - ax);
        if (Math.abs(m) > 1.9) continue;
        if (y >= y0 && y <= y1 && (!best || y < best.y)) best = { y, m, k };
      }
    });
    return best;
  }
  // Falling, for boxes and everything like them.
  drop(b, dt = DT) {
    b.vy = Math.min(F.fall, (b.vy || 0) + F.down * dt);
    const h = this.goY(b, b.vy * dt);
    if (h !== -1) b.vy = 0;
    else {
      const q = this.line(b.x, b.y - b.vy * dt - 2, b.y + 1);
      if (q) {
        b.y = q.y;
        b.vy = 0;
        return -3;
      }
    }
    return h;
  }
  hitbox(a, b, m = 0) {
    return a.x - a.w / 2 < b.x + b.w / 2 + m && a.x + a.w / 2 > b.x - b.w / 2 - m && a.y - a.h < b.y + m && a.y > b.y - b.h - m;
  }
  // Somebody fell, or got hurt. She pops, and she is back where she last stood safely.
  pop(p) {
    if (p.out > 0 || this.S.done) return;
    p.out = 0.75;
    p.fx = p.x;
    p.fy = p.y;
    p.vx = p.vy = 0;
    p.on = -1;
    this.S.pops = (this.S.pops || 0) + 1;
    this.say('pop', { x: p.x, y: p.y - p.h / 2, by: p.i });
    for (const s of [].concat(this.L.sys || [])) SYS[s].popped?.(this, (this.S.x[s] ||= {}), p);
  }
  step(I) {
    const { S, L } = this,
      sys = [].concat(L.sys || []);
    S.n++;
    this.dl = {};
    const was = this.R;
    this.in = I;
    L.things.forEach((d, i) => {
      if (!this.gone(d)) OBJ[d.t]?.step?.(this, d, S.o[i]);
    });
    for (const s of sys) SYS[s].before?.(this, (S.x[s] ||= {}), I);
    this.was = was;
    this.lay();
    for (const p of S.p) {
      const d = this.dl[p.on];
      if (d && p.out <= 0) {
        this.goX(p, d[0]);
        if (d[1] < 0) {
          if (this.goY(p, d[1]) !== -1 && !this.R.find((q) => q.id === p.on)?.one) this.pop(p);
        } else p.y += this.free(p, p.x, p.y + d[1]) ? d[1] : 0;
      }
    }
    for (const p of S.p) if (p.out <= 0) this.squeeze(p);
    for (const p of S.p) this.walk(p, I[p.i] || NONE);
    for (const s of sys) SYS[s].after?.(this, (S.x[s] ||= {}), I);
    this.lay();
    for (const p of S.p) this.unstick(p);
    this.flags();
    if (S.b) {
      this.boss();
      if (L.boss.toss) this.toss(L.boss);
    }
    if (L.low) this.rescue(L.low);
    // Both of them at the door, standing: on to the next room.
    if (!S.done && L.win && this.is(L.win) && !(S.b && S.b.hp > 0) && (S.wait = (S.wait || 0) + 1) > 40) {
      S.done = 1;
      this.say('done');
    }
    if (!S.done && !L.win && L.exit && this.is(L.open) && !(S.b && S.b.hp > 0)) {
      const near = S.p.map(
        (p) =>
          (L.door !== undefined && p.i !== L.door) ||
          (p.out <= 0 && Math.abs(p.x - L.exit.x) < 52 && (Math.abs(p.y - L.exit.y) < 60 || (p.gv < 0 && p.gd))),
      );
      S.at = near.map(Number);
      if (near[0] && near[1] && (S.wait = (S.wait || 0) + 1) > 12) {
        S.done = 1;
        this.say('done');
      } else if (!(near[0] && near[1])) S.wait = 0;
    }
  }
  // Something moved into her. Out of the way, or she pops.
  squeeze(p) {
    for (const q of this.R)
      if (!q.one && this.meets(p, q)) {
        const x0 = p.x - p.w / 2,
          x1 = p.x + p.w / 2,
          y0 = p.y - p.h,
          a = Math.min(x1 - q.x0, q.x1 - x0),
          b = Math.min(p.y - q.y0, q.y1 - y0);
        if (a <= 1 || b <= 1) continue;
        if (p.y - q.y0 < 16) {
          p.y = q.y0;
          continue;
        }
        const y = p.y;
        if (a < b || b === p.y - q.y0) this.goX(p, (x1 - q.x0 < q.x1 - x0 ? -1 : 1) * (a + 0.02));
        else p.y = q.y1 + p.h + 0.02;
        if (!this.free(p, p.x, p.y)) {
          p.y = y;
          if (a > 10 && b > 10) this.pop(p);
        }
      }
  }
  walk(p, i) {
    const S = this.S,
      r = ROLE[p.k] || {},
      pj = i.jump && !p.wj,
      pa = i.act && !p.wa,
      pu = i.u && !p.wu,
      pd = i.d && !p.wd;
    p.wj = i.jump;
    p.wa = i.act;
    p.wu = i.u;
    p.wd = i.d;
    this.press = { jump: pj, act: pa, u: pu, d: pd };
    if (p.out > 0) {
      p.out -= DT;
      const k = 1 - Math.max(0, p.out) / 0.75;
      p.x = p.fx + (p.hx - p.fx) * k * k * (3 - 2 * k);
      p.y = p.fy + (p.hy - p.fy) * k * k * (3 - 2 * k) - Math.sin(Math.PI * k) * 40;
      p.st = 'float';
      if (p.out <= 0) {
        p.x = p.hx;
        p.y = p.hy;
        p.vx = p.vy = 0;
        p.gd = 0;
        this.say('back', { x: p.x, y: p.y - 40, by: p.i });
      }
      return;
    }
    if (S.done) {
      p.st = 'cheer';
      return;
    }
    p.act = i.act ? 1 : 0;
    if (r.move?.(this, p, i, this.press)) return;
    const dir = (i.r ? 1 : 0) - (i.l ? 1 : 0),
      run = (r.run ?? F.run) * (p.slow || 1),
      g = p.gv;
    if (dir) p.face = dir;
    if (pj) p.buf = F.buf;
    p.buf = Math.max(0, p.buf - DT);
    p.coy = Math.max(0, p.coy - DT);
    p.push = 0;
    if (p.hang) p.vx = clamp((p.vx + dir * 900 * DT) * 0.9985, -640, 640);
    else if (p.fly > 0) {
      p.fly = p.gd ? 0 : p.fly - DT;
      p.vx = Math.abs(p.vx) > run ? p.vx : to(p.vx, dir * run, F.air * 0.5 * DT);
    } else
      p.vx = to(
        p.vx,
        dir * run,
        (p.hang ? (dir ? 1500 : 30) : p.gd ? (dir ? F.acc : F.stop) : dir ? F.air : F.air * 0.45) * (p.slip ? 0.3 : 1) * DT,
      );
    if (p.buf > 0 && p.coy > 0) {
      p.vy = -(r.jump ?? F.jump) * g;
      p.buf = p.coy = 0;
      p.gd = 0;
      p.on = -1;
      p.hop = 1;
      this.say('jump', { x: p.x, y: p.y, by: p.i });
    }
    const up = p.vy * g < 0;
    p.vy += g * (up ? (p.hop && !i.jump ? F.cut : F.g) : F.down) * DT;
    if (!up) p.hop = 0;
    if (p.vy * g > F.fall) p.vy = F.fall * g;
    r.air?.(this, p, i, this.press);
    const from = p.y,
      hit = this.goX(p, p.vx * DT);
    if (hit !== -1) {
      const d = this.L.things[hit];
      if (d && OBJ[d.t].push && p.gd && dir && OBJ[d.t].push(this, d, S.o[hit], p, dir * run * 0.55 * DT)) {
        this.lay();
        this.goX(p, dir * run * 0.55 * DT);
        p.vx = dir * run * 0.55;
        p.push = 1;
      } else p.vx = 0;
    }
    const was = p.gd,
      v = p.vy,
      drop = i.d && g > 0;
    let on = this.goY(p, p.vy * DT, drop);
    p.gd = 0;
    p.on = -1;
    p.slip = 0;
    if (on === -1 && g > 0 && p.vy >= 0) {
      const q = this.line(p.x, from - (was ? 15 : 3), was ? p.y + 14 : p.y);
      if (q && !(drop && !was)) {
        p.y = q.y;
        on = -3;
        p.slip = S.st[q.k].ice ? 1 : 0;
        if (p.slip) p.vx += q.m * 380 * DT;
      }
    }
    // A line that begins just above the floor: up she goes.
    if (on !== -1 && was && g > 0 && v >= 0 && !i.d) {
      const q = this.line(p.x, p.y - 14, p.y - 0.6);
      if (q) {
        p.y = q.y;
        on = -3;
        p.slip = S.st[q.k].ice ? 1 : 0;
      }
    }
    if (on !== -1) {
      if (v * g >= 0) {
        p.gd = 1;
        p.on = on;
        p.coy = F.coy;
        if (!was && v * g > 300) this.say('land', { x: p.x, y: p.y, by: p.i, v });
      }
      p.vy = 0;
    }
    p.air = p.gd ? 0 : p.air + DT;
    if (p.gd && on === -2) {
      p.c++;
      if (p.c > 9 && this.safe(p)) {
        p.hx = p.x;
        p.hy = p.y;
      }
    } else p.c = 0;
    if (p.y > this.L.H * T + 90 || p.y < -260) return this.pop(p);
    if (this.sharp(p)) return this.pop(p);
    r.act?.(this, p, i, this.press);
    if (!p.keep) p.st = p.gd ? (Math.abs(p.vx) > 30 ? 'run' : 'idle') : p.vy * g < -150 ? 'up' : p.vy * g < 160 ? 'top' : 'down';
    p.keep = 0;
  }
  safe(p) {
    const r = Math.floor((p.y + 2) / T) - (p.gv < 0 ? 3 : 0);
    if (p.gv < 0) return true;
    for (const d of [-26, 26]) {
      const c = Math.floor((p.x + d) / T);
      if (!this.hard(this.tile(c, r, p.plane)) && this.tile(c, r, p.plane) !== LEDGE) return false;
      if ([SPIKE, GOO].includes(this.tile(c, r - 1, p.plane))) return false;
    }
    return !this.L.things.some((d, i) => OBJ[d.t]?.bites?.(this, d, this.S.o[i], { ...p, x: p.x, w: p.w + 60 }));
  }
  sharp(p) {
    const m = 8;
    for (let r = Math.floor((p.y - p.h + m) / T); r <= Math.floor((p.y - 3) / T); r++)
      for (let c = Math.floor((p.x - p.w / 2 + m) / T); c <= Math.floor((p.x + p.w / 2 - m) / T); c++) {
        const v = this.tile(c, r, p.plane);
        if (v === SPIKE && (this.tile(c, r + 1, p.plane) === SPIKE || p.y > r * T + 18 || this.hard(this.tile(c, r - 1, p.plane))))
          return true;
        if (v === GOO && p.y > r * T + 16) return true;
      }
    return this.L.things.some((d, i) => !this.gone(d) && OBJ[d.t]?.bites?.(this, d, this.S.o[i], p));
  }
  flags() {
    const S = this.S,
      was = S.fl;
    S.fl = {};
    for (const k of S.lat || []) S.fl[k] = 1;
    if (S.b && S.b.hp > 0) S.fl['r' + S.b.n] = 1;
    this.L.things.forEach((d, i) => {
      if (!this.gone(d) && OBJ[d.t]?.flag?.(this, d, S.o[i]) && d.k) S.fl[d.k] = 1;
    });
    for (const s of [].concat(this.L.sys || [])) SYS[s].flags?.(this, (S.x[s] ||= {}), S.fl);
    for (const [k, e] of Object.entries(this.L.also || {})) if (this.is(e)) S.fl[k] = 1;
    for (const k of this.L.lock || []) if (S.fl[k]) this.latch(k);
    for (const k in S.fl) if (!was[k] && S.n) this.say('on', { k });
  }
  latch(k) {
    S: {
      const l = (this.S.lat ||= []);
      if (!l.includes(k)) l.push(k);
    }
  }
  // Nobody stays inside of a rock, whatever put her there. She goes to the closest place with room for her, or back to where she last stood.
  unstick(p) {
    const inside = (x, y) => {
      const c = Math.floor(x / T),
        r = Math.floor((y - p.h / 2) / T);
      return this.hard(this.tile(c, r, p.plane)) && !this.soft?.(p, c, r);
    };
    if (p.out > 0 || p.held || p.w >= 200 || !inside(p.x, p.y)) {
      if (p.jam) p.jam = 0;
      return;
    }
    p.jam = (p.jam || 0) + DT;
    if (p.jam < 0.08) return;
    p.jam = 0;
    for (let k = 6; k < 74; k += 6)
      for (const [dx, dy] of [
        [0, -k],
        [-k, 0],
        [k, 0],
        [0, k],
      ])
        if (this.free(p, p.x + dx, p.y + dy)) {
          p.x += dx;
          p.y += dy;
          p.vx = 0;
          p.vy = 0;
          return;
        }
    if (inside(p.hx, p.hy)) {
      const a = this.L.start[p.i];
      p.hx = a.x;
      p.hy = a.y;
    }
    this.pop(p);
  }
  // Down there, one of them needs the other one up here. So if both of them are down for so many seconds, both of them come back to where they began.
  rescue([row, sec]) {
    const S = this.S,
      P = S.p;
    S.low = P.every((p) => p.out <= 0 && p.y > row * T) ? (S.low || 0) + DT : 0;
    if (S.low < sec) return;
    S.low = 0;
    for (const p of P) {
      const a = this.L.start[p.i];
      p.hx = a.x;
      p.hy = a.y;
      p.firm = p.hang = 0;
      this.pop(p);
      S.pops--;
    }
  }
  // There is no way up from where he stands. So whoever ends up next to him gets a push.
  toss(B) {
    for (const p of this.S.p) {
      p.low = p.out <= 0 && p.gd && Math.abs(p.y - B.floor * T) < 6 && Math.abs(p.x - B.x * T) < B.toss * T ? (p.low || 0) + DT : 0;
      if (p.low > 0.45) {
        p.low = 0;
        p.vy = -1260;
        p.hop = 0;
        p.gd = p.coy = p.firm = 0;
        p.y -= 2;
        this.say('boing', { x: p.x, y: p.y });
      }
    }
  }
  // Whoever is at the end of a floor. A hit is a flag that goes up. Three of them, and each round is a little different (phase).
  boss() {
    const S = this.S,
      b = S.b,
      B = this.L.boss;
    if (b.hp <= 0) {
      b.tm += DT;
      return;
    }
    b.tm += DT;
    if (b.st === 'ouch') {
      if (b.tm > 1.5) {
        b.st = 'calm';
        b.tm = 0;
        b.n++;
        b.x = 0;
        S.lat = (S.lat || []).filter((k) => !(B.clear || []).includes(k));
        this.L.things.forEach((d, i) => {
          if (OBJ[d.t]?.make && d.again !== false && (d.phase !== undefined || d.again)) S.o[i] = OBJ[d.t].make(this, d);
        });
        if (B.roles)
          this.S.p.forEach((p) => {
            p.k = B.roles[b.n]?.[p.i] || p.k;
            const r = ROLE[p.k] || {};
            p.w = r.w ?? F.w;
            p.h = r.h ?? F.h;
            p.lift = 0;
            p.firm = p.hang = p.heavy = 0;
          });
        for (const q of [].concat(this.L.sys || [])) SYS[q].round?.(this, (S.x[q] ||= {}));
        this.say('round', { n: b.n });
      }
      return;
    }
    if (this.is(B.hit)) {
      b.hp--;
      b.st = 'ouch';
      b.tm = 0;
      this.say('bosshit', { left: b.hp });
      if (b.hp <= 0) {
        S.fl.won = 1;
        this.latch('won');
        this.say('bosswon');
        for (const q of [].concat(this.L.sys || [])) SYS[q].round?.(this, (S.x[q] ||= {}));
      }
      return;
    }
    // What it does in the meantime. It never does anything without showing it first.
    const A = [].concat(B.acts?.[b.n] ?? B.does ?? []);
    if (!A.length) return;
    const a = A[b.x % A.length],
      e = B.every ?? 3;
    if (b.st === 'calm' && b.tm > e) {
      b.st = 'tell';
      b.tm = 0;
      this.say('tell', { a });
    } else if (b.st === 'tell' && b.tm > (B.tell ?? 0.9)) {
      b.st = 'does';
      b.tm = 0;
      b.x++;
      ATTACK[a]?.(this, b, B);
      this.say('does', { a });
    } else if (b.st === 'does' && b.tm > 0.5) {
      b.st = 'calm';
      b.tm = 0;
    }
  }
}

/* ---------- what somebody big can do ---------- */
// Loose things: waves on the floor, things that fall, and things that fly. They live in S.z.
export const ATTACK = {
  wave(w, b, B) {
    for (const f of B.sides || [-1, 1])
      (w.S.z ||= []).push({ t: 'wave', x: B.x * T + f * 40, y: (B.floor ?? B.y) * T, vx: f * (B.speed ?? 230), a: 0 });
  },
  rain(w, b, B) {
    const P = w.S.p,
      xs = [P[b.x % 2].x, P[b.x % 2].x + 150, P[b.x % 2].x - 150];
    xs.forEach((x, i) =>
      (w.S.z ||= []).push({ t: 'drop', x: clamp(x, T * 1.5, (w.L.W - 1.5) * T), y: T, vy: 0, wait: 0.55 + i * 0.25, a: 0 }),
    );
  },
  spit(w, b, B) {
    const p = w.S.p[b.x % 2],
      x = B.x * T,
      y = (B.y - 1.5) * T,
      dx = p.x - x,
      dy = p.y - 40 - y,
      d = Math.hypot(dx, dy) || 1;
    (w.S.z ||= []).push({ t: 'ball', x, y, vx: (dx / d) * 250, vy: (dy / d) * 250, a: 0 });
  },
};
const LOOSE = (w) => {
  const S = w.S;
  if (!S.z?.length) return;
  for (const z of S.z) {
    z.a += DT;
    if (z.t === 'wave') {
      z.x += z.vx * DT;
      const c = Math.floor((z.x + sign(z.vx) * 20) / T),
        r = Math.floor((z.y - 10) / T);
      if (w.hard(w.tile(c, r)) || !w.hard(w.tile(c, r + 1)) || z.a > 6) z.x = NaN;
    } else if (z.t === 'drop') {
      if (z.wait > 0) z.wait -= DT;
      else {
        z.vy = Math.min(620, z.vy + 1500 * DT);
        z.y += z.vy * DT;
        if (w.hard(w.tile(Math.floor(z.x / T), Math.floor(z.y / T))) || z.y > w.L.H * T) {
          w.say('splat', { x: z.x, y: z.y });
          z.x = NaN;
        }
      }
    } else {
      z.x += z.vx * DT;
      z.y += z.vy * DT;
      if (z.a > 5 || (z.a > 0.25 && [ROCK, LEDGE, PANEL, SNOW].includes(w.tile(Math.floor(z.x / T), Math.floor(z.y / T))))) {
        w.say('splat', { x: z.x, y: z.y });
        z.x = NaN;
      }
    }
    for (const p of S.p)
      if (
        p.out <= 0 &&
        !(z.wait > 0) &&
        Math.abs(p.x - z.x) < p.w / 2 + 14 &&
        p.y > z.y - (z.t === 'wave' ? 34 : 16) &&
        p.y - p.h < z.y + (z.t === 'wave' ? 0 : 14)
      ) {
        w.pop(p);
        if (z.t !== 'wave') z.x = NaN;
      }
  }
  S.z = S.z.filter((z) => z.x === z.x && !(S.b && S.b.hp <= 0));
};
const base = World.prototype.step;
World.prototype.step = function (I) {
  base.call(this, I);
  LOOSE(this);
};

/* ---------- things that every world has ---------- */
const bodies = (w, d) =>
  [
    ...w.S.p.filter((p) => p.out <= 0 && !p.ghost),
    ...w.L.things.flatMap((q, i) => (OBJ[q.t].body && !w.gone(q) ? [{ ...OBJ[q.t].body(w, q, w.S.o[i]), box: 1, i: -1 }] : [])),
  ].filter((b) => d.plane === undefined || b.plane === undefined || b.plane < 0 || b.plane === d.plane);
// Down as long as somebody, or something, is on it. by: only this one ('box', 0 or 1). heavy: only somebody heavy.
OBJ.plate = {
  make: () => ({ on: 0 }),
  step(w, d, s) {
    const x0 = d.x - (d.w * T) / 2 + 4,
      x1 = d.x + (d.w * T) / 2 - 4,
      was = s.on;
    s.on = bodies(w, d).some(
      (b) =>
        b.x + b.w / 2 > x0 &&
        b.x - b.w / 2 < x1 &&
        (d.up ? b.y - b.h < d.y - T + 14 && b.y > d.y - T : b.y > d.y - 14 && b.y - b.h < d.y) &&
        (d.by === undefined || (d.by === 'box' ? b.box : b.i === d.by)) &&
        (!d.heavy || b.box || b.heavy || b.w > 50),
    )
      ? 1
      : 0;
    if (d.stay && was) s.on = 1;
    if (d.hold) {
      s.c = s.on ? d.hold : Math.max(0, (s.c || 0) - DT);
      if (!s.on && s.c > 0) s.on = 1;
    }
    if (s.on !== was) w.say(s.on ? 'click' : 'clack', { x: d.x, y: d.y });
  },
  flag: (w, d, s) => s.on,
};
OBJ.door = {
  h: 3,
  make: (w, d) => ({ a: d.a0 || 0 }),
  step(w, d, s) {
    const open = w.is(d.when),
      a = to(s.a, open ? 1 : 0, 2.6 * DT);
    if (a < s.a) {
      const y1 = d.y - d.h * T * a,
        y0 = d.y - d.h * T;
      if (
        bodies(w, d).some((b) => b.x + b.w / 2 > d.x - (d.w * T) / 2 && b.x - b.w / 2 < d.x + (d.w * T) / 2 && b.y > y0 && b.y - b.h < y1)
      )
        return;
    }
    if (s.a === 0 && a > 0) w.say('open', { x: d.x, y: d.y });
    s.a = a;
  },
  rect: (w, d, s) =>
    s.a > 0.97 ? null : { clear: d.clear, x0: d.x - (d.w * T) / 2, x1: d.x + (d.w * T) / 2, y0: d.y - d.h * T, y1: d.y - d.h * T * s.a },
};
// Something to stand on that goes from here to there. when: it only goes while that is so, and otherwise it comes back. loop: it never stops.
OBJ.lift = {
  w: 3,
  make: (w, d) => ({ a: d.a0 || 0, x: 0, y: 0, f: 1 }),
  step(w, d, s) {
    const len = Math.hypot(d.dx || 0, d.dy || 0) || 1,
      v = ((d.v ?? 2.6) / len) * DT * (s.k ?? 1),
      x = s.x,
      y = s.y;
    if (d.loop) {
      if (w.is(d.when)) {
        s.c = ((s.c ?? (d.at || 0)) + v / 2) % 1;
        const q = s.c * 2;
        s.a = q < 1 ? q : 2 - q;
      }
    } else s.a = to(s.a, w.is(d.when) ? 1 : 0, Math.abs(v));
    const e = s.a * s.a * (3 - 2 * s.a);
    s.x = (d.dx || 0) * T * e;
    s.y = (d.dy || 0) * T * e;
    w.dl[d.id] = [s.x - x, s.y - y];
  },
  rect: (w, d, s) => ({
    x0: d.x - (d.w * T) / 2 + s.x,
    x1: d.x + (d.w * T) / 2 + s.x,
    y0: d.y + s.y,
    y1: d.y + s.y + (d.solid ? d.h * T : 18),
    one: !d.solid,
    keep: true,
  }),
};
// A box. Anybody can push one, but a heavy one only if she is big.
const boxOf = (d, s) => ({ x: s.x, y: s.y, w: d.w * T - 4, h: d.h * T - 2, id0: d.id, plane: d.plane });
OBJ.box = {
  w: 1,
  h: 1,
  make: (w, d) => ({ x: d.x, y: d.y, vx: 0, vy: 0, on: -1 }),
  body: (w, d, s) => boxOf(d, s),
  step(w, d, s) {
    if (s.held) return;
    const b = boxOf(d, s),
      x = s.x,
      y = s.y;
    b.vy = s.vy;
    const r = w.dl[s.on];
    if (r) {
      w.goX(b, r[0]);
      b.y += r[1];
    }
    if (s.vx) {
      if (w.goX(b, s.vx * DT) !== -1) s.vx = 0;
      s.vx = to(s.vx, 0, 900 * DT);
    }
    s.on = w.drop(b);
    s.vy = b.vy;
    s.x = b.x;
    s.y = b.y;
    w.dl[d.id] = [s.x - x, s.y - y];
    if (s.y > w.L.H * T + 80 || ((v) => v === GOO || v === SPIKE)(w.tile(Math.floor(s.x / T), Math.floor((s.y - 10) / T), d.plane))) {
      s.x = d.x;
      s.y = d.y;
      s.vx = s.vy = 0;
      w.say('pop', { x: d.x, y: d.y - 24 });
    }
  },
  rect: (w, d, s) => (s.held ? null : { x0: s.x - (d.w * T - 4) / 2, x1: s.x + (d.w * T - 4) / 2, y0: s.y - d.h * T + 2, y1: s.y }),
  push(w, d, s, p, dx) {
    if ((d.heavy && p.w < 50) || d.stuck) return false;
    const b = boxOf(d, s),
      x = b.x,
      hit = w.goX(b, dx);
    s.x = b.x;
    if (hit !== -1 && Math.abs(b.x - x) < 0.01) return false;
    for (const q of w.S.p) if (q.on === d.id) w.goX(q, b.x - x);
    if (w.S.n % 9 === 0) w.say('shove', { x: s.x, y: s.y });
    return true;
  },
};
OBJ.spring = {
  step(w, d, s) {
    s.c = Math.max(0, (s.c || 0) - DT);
    if (!w.is(d.when)) return;
    for (const p of w.S.p)
      if (
        p.out <= 0 &&
        p.vy >= 0 &&
        Math.abs(p.x - d.x) < 34 &&
        p.y > d.y - 24 &&
        p.y < d.y + 4 &&
        (d.plane === undefined || p.plane === d.plane)
      ) {
        p.vy = -(d.v ?? 1050);
        p.hop = 0;
        p.gd = 0;
        p.coy = 0;
        p.y -= 2;
        s.c = 0.3;
        w.say('boing', { x: d.x, y: d.y });
      }
  },
};
OBJ.fan = {
  h: 5,
  step(w, d) {
    if (!w.is(d.when)) return;
    for (const p of w.S.p)
      if (p.out <= 0 && Math.abs(p.x - d.x) < (d.w * T) / 2 && p.y <= d.y + 4 && p.y > d.y - d.h * T) {
        p.vy = Math.max(-330, p.vy - 5200 * DT);
        p.hop = 0;
      }
  },
};
OBJ.ticket = {
  make: () => ({ got: 0 }),
  step(w, d, s) {
    if (s.got) return;
    for (const p of w.S.p)
      if (
        p.out <= 0 &&
        Math.abs(p.x - d.x) < 40 &&
        p.y > d.y - 60 &&
        p.y - p.h < d.y + 6 &&
        (d.plane === undefined || p.plane === d.plane)
      ) {
        s.got = 1;
        w.S.ticket = 1;
        w.say('ticket', { x: d.x, y: d.y - 24, by: p.i });
      }
  },
};
// A bridge that is only there while somebody sees to it.
OBJ.bridge = {
  make: () => ({ a: 0 }),
  step(w, d, s) {
    s.a = to(s.a, w.is(d.when) ? 1 : 0, 3 * DT);
  },
  rect: (w, d, s) => (s.a > 0.5 ? { x0: d.x - (d.w * T) / 2, x1: d.x + (d.w * T) / 2, y0: d.y, y1: d.y + 18, one: true } : null),
};
// Light goes through it, and nothing else does.
OBJ.glass = { rect: (w, d) => ({ x0: d.x - (d.w * T) / 2, x1: d.x + (d.w * T) / 2, y0: d.y - d.h * T, y1: d.y, clear: 1 }) };
OBJ.sign = {}; // somebody or something to look at
// It hangs there, and when its flag goes up it comes down on whatever is below. h: how far.
OBJ.weight = {
  w: 2,
  make: () => ({ a: 0 }),
  step(w, d, s) {
    const on = w.is(d.when),
      was = s.a;
    s.a = to(s.a, on ? 1 : 0, (on ? 3.2 : 0.8) * DT);
    if (was < 1 && s.a >= 1) w.say('thud', { x: d.x, y: d.y + d.h * T });
  },
  flag: (w, d, s) => s.a >= 1,
};
