// The mountain: digging and flying, water and cold, bubbles and wind, honey and jelly, and the big organ.
import { T, DT, F, OBJ, ROLE, SYS, SNOW, AIR, SPIKE, clamp, to } from './sim.js';
import './s1.js';
const sign = Math.sign;

/* ---------- digging and flying ---------- */
ROLE.dig = {
  move: (w, p) => !!p.held && ((p.vx = p.vy = 0), (p.gd = 0), (p.st = 'hang'), true),
  act(w, p, i, press) {
    p.dg = Math.max(0, (p.dg || 0) - DT);
    if (!i.act || p.dg) return;
    p.dg = 0.17;
    const r = Math.floor((p.y - 6) / T),
      L = i.d
        ? [
            [Math.floor((p.x - 14) / T), r + 1],
            [Math.floor((p.x + 14) / T), r + 1],
          ]
        : i.u
          ? [
              [Math.floor((p.x - 14) / T), Math.floor((p.y - p.h - 8) / T)],
              [Math.floor((p.x + 14) / T), Math.floor((p.y - p.h - 8) / T)],
            ]
          : [
              [Math.floor((p.x + p.face * 30) / T), r],
              [Math.floor((p.x + p.face * 30) / T), r - 1],
            ];
    let n = 0;
    for (const [a, b] of L)
      if (w.tile(a, b) === SNOW) {
        w.put(a, b, AIR);
        n++;
        w.say('dig', { x: (a + 0.5) * T, y: (b + 0.5) * T, by: p.i });
      }
    if (!n && press.act) w.say('clink', { x: p.x + p.face * 26, y: p.y - 40, by: p.i });
    p.swing = 0.17;
  },
};
ROLE.fly = {
  air(w, p, i, press) {
    const q = w.S.p[1 - p.i],
      load = q.held === 2;
    if (p.coy > 0 && p.gd) p.flap = w.L.flaps ?? 4;
    if (press.jump && !p.gd && p.air > 0.16 && p.coy <= 0 && (p.flap ?? 4) > 0) {
      p.vy = load ? -400 : -470;
      p.flap = (p.flap ?? 4) - 1;
      p.buf = 0;
      p.wing = 0.25;
      w.say('flap', { x: p.x, y: p.y - 40, by: p.i });
    }
    if (p.vy > 190 && i.jump) p.vy = 190;
    p.wing = Math.max(0, (p.wing || 0) - DT);
  },
  act(w, p, i, press) {
    if (p.gd) p.flap = w.L.flaps ?? 4;
    const q = w.S.p[1 - p.i];
    if (!press.act) return;
    if (q.held === 2) {
      q.held = 0;
      q.vx = p.vx * 0.7;
      q.vy = p.vy * 0.4;
      return w.say('drop', { x: q.x, y: q.y, by: p.i });
    }
    if (q.out <= 0 && Math.abs(q.x - p.x) < 44 && q.y - q.h > p.y - 60 && q.y - q.h < p.y + 50) {
      q.held = 2;
      w.say('grab', { x: q.x, y: q.y - q.h, by: p.i });
    }
  },
};
SYS.wing = {
  after(w) {
    const p = w.S.p.find((a) => a.k === 'fly'),
      q = w.S.p.find((a) => a.k !== 'fly');
    if (q.held !== 2) return;
    if (p.out > 0 || q.out > 0) {
      q.held = 0;
      return;
    }
    const y = p.y + q.h + 2;
    if (p.gd || !w.free({ ...q, i: q.i }, p.x, y)) {
      for (let k = 0; k < 60 && p.vy >= 0 && !w.free(q, p.x, p.y + q.h + 2); k++) p.y -= 2;
      if (p.vy > 0) p.vy = 0;
      if (!w.free(q, p.x, p.y + q.h + 2)) {
        q.held = 0;
        return;
      }
      p.flap = w.L.flaps ?? 4;
    }
    q.x = p.x;
    q.y = p.y + q.h + 2;
    q.vx = p.vx;
    q.vy = 0;
    if (w.sharp(q)) {
      q.held = 0;
      w.pop(q);
    }
  },
};

/* ---------- water and cold ---------- */
// One pours water, and the other one freezes it in the air. Then it is a bridge, until it melts.
ROLE.water = {
  act(w, p, i) {
    p.pour = i.act ? (i.u ? 2 : 1) : 0;
  },
};
ROLE.cold = {
  act(w, p, i, press) {
    if (!press.act) return;
    const x = (w.S.x.ice ||= {}),
      P = x.p;
    p.puff = 0.3;
    if (!P || P.length < 6) return w.say('puff', { x: p.x + p.face * 30, y: p.y - 44, by: p.i });
    let m = 1e9;
    for (let k = 0; k < P.length; k += 2) m = Math.min(m, Math.hypot(P[k] - p.x, P[k + 1] - p.y + 40));
    if (m > (w.L.cold ?? 7) * T) return w.say('puff', { x: p.x + p.face * 30, y: p.y - 44, by: p.i });
    w.S.st.push({ p: P.slice(), c: 'ice', ice: 1, n: w.S.n });
    while (w.S.st.length > (w.L.lines ?? 2)) w.S.st.shift();
    w.say('freeze', { x: P[Math.floor(P.length / 4) * 2], y: P[Math.floor(P.length / 4) * 2 + 1], by: p.i });
  },
};
SYS.ice = {
  after(w, x) {
    const p = w.S.p.find((q) => q.k === 'water');
    x.p = null;
    w.S.st = w.S.st.filter((s) => w.S.n - s.n < (w.L.melt ?? 16) * 60);
    if (!p || !p.pour || p.out > 0) return;
    let a = p.x + p.face * 22,
      b = p.y - 46,
      vx = p.face * (p.pour === 2 ? 330 : 430),
      vy = p.pour === 2 ? -690 : -330;
    const P = [Math.round(a), Math.round(b)];
    for (let k = 0; k < 130; k++) {
      a += vx * 0.0167;
      b += vy * 0.0167;
      vy += 1150 * 0.0167;
      if (
        w.hard(w.tile(Math.floor(a / T), Math.floor(b / T))) ||
        w.R.some((q) => !q.one && a > q.x0 && a < q.x1 && b > q.y0 && b < q.y1) ||
        b > w.L.H * T
      ) {
        P.push(Math.round(a), Math.round(b));
        break;
      }
      if (k % 3 === 2) P.push(Math.round(a), Math.round(b));
    }
    x.p = P;
    const e = P.slice(-2);
    w.L.things.forEach((d, k) => {
      if (d.t !== 'bucket' || w.gone(d)) return;
      for (let j = 0; j < P.length; j += 2)
        if (Math.abs(P[j] - d.x) < d.w * 24 && Math.abs(P[j + 1] - (d.y - d.h * T + 10)) < 26) {
          w.S.o[k].in = 1;
          break;
        }
    });
    void e;
  },
};
OBJ.bucket = {
  make: () => ({ a: 0 }),
  step(w, d, s) {
    const was = s.a;
    s.a = clamp(s.a + (s.in ? DT / (d.need ?? 1.2) : s.a >= 1 && d.stay ? 0 : -DT / (d.leak ?? 9)), 0, 1);
    s.in = 0;
    if (s.a >= 1 && was < 1) {
      s.on = 1;
      w.say('full', { x: d.x, y: d.y });
    }
    if (s.a <= 0) s.on = 0;
  },
  flag: (w, d, s) => s.on,
};

/* ---------- bubbles and wind ---------- */
ROLE.bubbles = {
  act(w, p, i, press) {
    if (!press.act) return;
    const l = w.S.x.bub.l;
    while (l.length >= (w.L.bubbles ?? 2)) {
      const b = l.shift();
      w.say('pop1', { x: b.x, y: b.y });
    }
    l.push({ x: p.x + p.face * 46, y: p.y + (i.d ? 6 : -20), vx: 0, vy: 0, t: 0, n: w.S.n % 1000 });
    w.say('blow', { x: p.x + p.face * 46, y: p.y - 40, by: p.i });
  },
};
ROLE.wind = {
  act(w, p, i) {
    p.blow = i.act ? (i.u ? 'u' : i.d ? 'd' : p.face > 0 ? 'r' : 'l') : 0;
  },
};
SYS.bub = {
  make(w, x) {
    x.l = [];
  },
  before(w, x) {
    const p = w.S.p.find((q) => q.k === 'wind');
    x.l.forEach((b, k) => {
      b.t += DT;
      const r = p && p.blow && p.on !== 'bb' + b.n && p.out <= 0 ? p.blow : 0,
        near =
          r &&
          Math.hypot(b.x - p.x, b.y - p.y + 40) < (w.L.gust ?? 9) * T &&
          (r === 'l' ? b.x < p.x + 30 : r === 'r' ? b.x > p.x - 30 : true),
        load = w.S.p.some((q) => q.on === 'bb' + b.n);
      b.vx = to(b.vx, near && r === 'r' ? 190 : near && r === 'l' ? -190 : 0, 420 * DT);
      b.vy = to(b.vy, near && r === 'u' ? -210 : near && r === 'd' ? 170 : load ? -26 : -44, 420 * DT);
      const q = { x: b.x, y: b.y + 24, w: 48, h: 48, id0: 'bb' + b.n },
        x0 = b.x,
        y0 = b.y;
      if (w.goX(q, b.vx * DT) !== -1) b.vx = 0;
      if (b.vy < 0 ? w.goY(q, b.vy * DT) !== -1 : w.goY(q, b.vy * DT, true) !== -1) b.vy = 0;
      b.x = q.x;
      b.y = q.y - 24;
      w.dl['bb' + b.n] = [b.x - x0, b.y - y0];
      for (let c = Math.floor((b.x - 20) / T); c <= Math.floor((b.x + 20) / T); c++)
        for (let e = Math.floor((b.y - 20) / T); e <= Math.floor((b.y + 20) / T); e++) if (w.tile(c, e) === SPIKE) b.t = 99;
      if (b.t > (w.L.life ?? 12) || b.y < -60) {
        b.gone = 1;
        w.say('pop1', { x: b.x, y: b.y });
      }
      void k;
    });
    x.l = x.l.filter((b) => !b.gone);
  },
  rects(w, x, R) {
    for (const b of x.l) R.push({ id: 'bb' + b.n, plane: -1, one: true, x0: b.x - 30, x1: b.x + 30, y0: b.y - 22, y1: b.y - 8 });
  },
};
OBJ.pod = {
  make: () => ({ on: 0 }),
  step(w, d, s) {
    if (s.on) return;
    for (const b of w.S.x.bub?.l || [])
      if (Math.abs(b.x - d.x) < 34 && Math.abs(b.y - (d.y - 24)) < 34) {
        s.on = 1;
        b.t = 99;
        w.say('ding', { x: d.x, y: d.y - 24 });
      }
  },
  flag: (w, d, s) => s.on,
};

/* ---------- honey and jelly ---------- */
// Honey sticks: on a wall, it is a ladder. Jelly bounces: off the floor, and off a wall as well.
const paint = (k) => ({
  act(w, p, i, press) {
    if (!press.act) return;
    const d = i.u ? [0, -1] : i.d ? [0, 1] : [p.face, 0];
    let x = p.x,
      y = p.y - (i.d ? 20 : 44);
    const x0 = x,
      y0 = y;
    for (let n = 0; n < 260; n++) {
      x += d[0] * 6;
      y += d[1] * 6;
      const c = Math.floor(x / T),
        r = Math.floor(y / T);
      if (x < 0 || x > w.L.W * T || y > w.L.H * T || y < -50) break;
      if (!w.hard(w.tile(c, r))) continue;
      const side = d[0] > 0 ? 'l' : d[0] < 0 ? 'r' : d[1] > 0 ? 'u' : 'd',
        l = w.S.x.goo.l,
        at = l.findIndex((g) => g.c === c && g.r === r && g.s === side);
      if (at >= 0) l.splice(at, 1);
      l.push({ c, r, s: side, k });
      const mine = l.filter((g) => g.k === k);
      if (mine.length > (w.L.dabs ?? 4)) l.splice(l.indexOf(mine[0]), 1);
      w.say('splot', { x, y, by: p.i, k });
      break;
    }
    w.say('throw', { x: x0, y: y0, x1: x, y1: y, by: p.i, k });
  },
  air: (w, p, i, press) => stuck(w, p, i, press),
});
ROLE.honey = paint('honey');
ROLE.jelly = paint('jelly');
const touch = (w, p, s) => {
  const l = w.S.x.goo?.l || [],
    c = s === 'l' ? Math.floor((p.x + p.w / 2 + 5) / T) : Math.floor((p.x - p.w / 2 - 5) / T);
  for (let r = Math.floor((p.y - p.h + 6) / T); r <= Math.floor((p.y - 4) / T); r++) {
    const g = l.find((q) => q.c === c && q.r === r && q.s === s);
    if (g) return g;
  }
  return null;
};
const stuck = (w, p, i, press) => {
  p.cling = 0;
  const g = ((i.r || p.sticky === 'l') && touch(w, p, 'l')) || ((i.l || p.sticky === 'r') && touch(w, p, 'r'));
  if (!g && p.sticky && i.u && !p.gd) {
    p.vy = -470;
    p.hop = 0;
    p.sticky = 0;
    return;
  }
  if (!g || (p.gd && !i.u)) {
    p.sticky = 0;
    return;
  }
  if (g.k === 'honey') {
    if (press.jump && !p.gd && !i.u) {
      p.vy = -640;
      p.vx = g.s === 'l' ? -300 : 300;
      p.sticky = 0;
      p.hop = 0;
      return;
    }
    p.sticky = g.s;
    p.cling = 1;
    p.vy = i.u || i.jump ? -170 : i.d ? 190 : 0;
    p.coy = 0;
    p.hop = 0;
  } else if (!p.gd && Math.abs(p.vx) > 40) {
    p.vx = g.s === 'l' ? -430 : 430;
    p.vy = -740;
    p.fly = 0.32;
    p.hop = 0;
    p.face = sign(p.vx);
    w.say('boing', { x: p.x, y: p.y - 30, by: p.i });
  }
};
SYS.goo = {
  make(w, x) {
    x.l = [];
  },
  after(w, x) {
    for (const p of w.S.p) {
      if (p.out > 0 || !p.gd) continue;
      const r = Math.floor((p.y + 3) / T),
        g = x.l.find((q) => q.s === 'u' && q.r === r && Math.abs((q.c + 0.5) * T - p.x) < 36);
      if (g?.k === 'jelly' && !w.in[p.i]?.d) {
        p.vy = -1110;
        p.gd = 0;
        p.hop = 0;
        p.coy = 0;
        p.on = -1;
        p.y -= 2;
        w.say('boing', { x: p.x, y: p.y, by: p.i });
      }
    }
  },
};

/* ---------- the organ ---------- */
// One plays: left, up, right and the button are four notes. As long as a note sounds, its pillar stands up.
ROLE.organ = {
  move(w, p, i) {
    p.keys = [i.l, i.u, i.r, i.act].map(Number);
    p.vx = p.vy = 0;
    p.gd = 1;
    p.st = 'sit';
    p.fixed = 1;
    const was = p.kw || [0, 0, 0, 0];
    p.keys.forEach((k, n) => {
      if (k && !was[n]) w.say('note', { n, x: p.x, y: p.y - 60, by: p.i });
    });
    p.kw = p.keys;
    return true;
  },
};
OBJ.pillar = {
  w: 3,
  make: () => ({ a: 0, y: 0 }),
  step(w, d, s) {
    const o = w.S.p.find((p) => p.k === 'organ'),
      y = s.y;
    s.a = to(s.a, (o?.keys?.[d.n] ? 1 : 0) !== (d.inv ? 1 : 0) ? 1 : 0, ((d.v ?? 3.4) / d.up) * DT);
    s.y = -s.a * d.up * T;
    w.dl[d.id] = [0, s.y - y];
  },
  rect: (w, d, s) => ({ x0: d.x - (d.w * T) / 2, x1: d.x + (d.w * T) / 2, y0: d.y + s.y, y1: d.y + s.y + 18, one: true, keep: true }),
};

// The last song. Each of them has four keys, and the notes come one by one. A verse only counts if most of it was there; otherwise it simply comes again, a little slower.
// L.song: verses, and in each one a line for each player: [beat, key] and so on.
ROLE.voice = {
  move(w, p, i) {
    ROLE.organ.move(w, p, i);
    return true;
  },
};
SYS.song = {
  make(w, x) {
    x.v = 0;
    x.t = -2;
    x.hit = [[], []];
    x.bad = 0;
    x.slow = 0;
  },
  beat: (w, x) => ((w.L.bpm ?? 84) / 60) * (1 - 0.12 * Math.min(2, x.slow)),
  after(w, x) {
    const V = w.L.song[x.v];
    if (!V) return;
    x.t += DT * SYS.song.beat(w, x);
    w.S.p.forEach((p, k) => {
      const keys = p.keys || [0, 0, 0, 0],
        was = p.kv || [0, 0, 0, 0];
      keys.forEach((on, n) => {
        if (!on || was[n]) return;
        const j = V[k].findIndex(([b, q], m) => q === n && !x.hit[k].includes(m) && Math.abs(b - x.t) < 0.55);
        if (j >= 0) {
          x.hit[k].push(j);
          w.say('sung', { n, k, x: p.x, y: p.y - 80, by: k });
        } else x.bad++;
      });
      p.kv = keys.slice();
    });
    const end = Math.max(...V.flat().map((q) => q[0])) + 1.5;
    if (x.t < end) return;
    const all = V[0].length + V[1].length,
      got = x.hit[0].length + x.hit[1].length,
      good = got / all >= 0.7 && x.hit.every((h, k) => h.length >= V[k].length / 2);
    if (good) {
      x.v++;
      x.slow = 0;
      w.say('verse', { v: x.v });
    } else {
      x.slow++;
      w.say('again');
    }
    x.t = -2.5;
    x.hit = [[], []];
    x.bad = 0;
  },
  flags(w, x, fl) {
    for (let k = 0; k < x.v; k++) fl['v' + (k + 1)] = 1;
    if (x.v >= w.L.song.length) fl.sung = 1;
  },
};
