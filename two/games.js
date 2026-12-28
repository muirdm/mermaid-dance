// The silly contests: one against one, a minute at most, and nothing depends on them. A golden ticket opens one.
// Every one of them is a room with a rule of its own (SYS). x.s: the points of the two of them. x.go: counts down before a round begins.
import { T, DT, F, SYS, ROLE, LEDGE, AIR, clamp, to, room } from './sim.js';
const sign = Math.sign,
  begin = (x, n = 3) => {
    x.s = [0, 0];
    x.go = 3;
    x.left = n;
  },
  place = (w) =>
    w.S.p.forEach((p) => {
      const a = w.L.start[p.i];
      Object.assign(p, { x: a.x, y: a.y, hx: a.x, hy: a.y, vx: 0, vy: 0, out: 0, gd: 0, slow: 1 });
    });
// Nobody moves while it counts down.
const wait = (w, x) => {
  if (x.go <= 0) return false;
  const n = Math.ceil(x.go);
  x.go -= DT;
  if (Math.ceil(x.go) !== n) w.say(x.go > 0 ? 'count' : 'start1');
  w.S.p.forEach((p) => {
    const a = w.L.start[p.i];
    p.x = p.hx = a.x;
    p.vx = 0;
    p.buf = 0;
    if (p.y > a.y) p.y = a.y;
  });
  return true;
};
const point = (w, x, i, n = 1) => {
    x.s[i] = Math.max(0, x.s[i] + n);
    w.say('point', { by: i, x: w.S.p[i].x, y: w.S.p[i].y - 90, n });
  },
  over = (w, x) => {
    x.over = 1;
    x.win = x.s[0] === x.s[1] ? 2 : x.s[0] > x.s[1] ? 0 : 1;
    w.say('over1');
  };
const flags = (w, x, fl) => {
    if (x.over) fl.over = 1;
  },
  live = (p) => p.out <= 0;

// The grumpy crab goes from one to the other. Whoever has him when he loses his temper loses the round.
SYS.crab = {
  flags,
  make(w, x) {
    begin(x);
    SYS.crab.fresh(w, x);
    x.has = 0;
  },
  fresh(w, x) {
    x.t = 0;
    x.fuse = 9 + w.rnd() * 9;
    x.cool = 1;
    x.has = x.has ? 0 : 1;
  },
  after(w, x) {
    if (x.over || wait(w, x)) return;
    x.t += DT;
    x.cool -= DT;
    const [a, b] = w.S.p,
      q = w.S.p[x.has],
      z = w.S.p[1 - x.has];
    q.slow = 1.12;
    z.slow = 1;
    if (x.cool <= 0 && live(a) && live(b) && Math.abs(a.x - b.x) < 46 && Math.abs(a.y - b.y) < 70) {
      x.has = 1 - x.has;
      x.cool = 0.7;
      w.say('swipe', { x: (a.x + b.x) / 2, y: a.y - 60 });
    }
    if (x.t > x.fuse) {
      w.say('snapcrab', { x: q.x, y: q.y - 90 });
      point(w, x, z.i);
      w.pop(q);
      if (x.s[z.i] >= 3) return over(w, x);
      SYS.crab.fresh(w, x);
      x.go = 0;
    }
  },
};
// The walrus is asleep. Mostly. Whoever moves while he looks has to start again.
SYS.walrus = {
  flags,
  make(w, x) {
    begin(x);
    x.st = 'nap';
    x.t = 1.6;
  },
  after(w, x) {
    if (x.over || wait(w, x)) return;
    x.t -= DT;
    if (x.t <= 0) {
      if (x.st === 'nap') {
        x.st = 'stir';
        x.t = 0.55 + w.rnd() * 0.35;
        w.say('stir');
      } else if (x.st === 'stir') {
        x.st = 'look';
        x.t = 0.9 + w.rnd() * 1.3;
        w.say('look');
      } else {
        x.st = 'nap';
        x.t = 0.8 + w.rnd() * 1.9;
      }
    }
    for (const p of w.S.p) {
      if (!live(p)) continue;
      if (x.st === 'look' && (Math.abs(p.vx) > 36 || !p.gd) && x.t < 1.9) {
        p.hx = w.L.start[p.i].x;
        p.hy = w.L.start[p.i].y;
        w.say('caught1', { x: p.x, y: p.y - 40, by: p.i });
        w.pop(p);
        continue;
      }
      if (p.x > w.L.exit.x - 20) {
        point(w, x, p.i);
        if (x.s[p.i] >= 3) return over(w, x);
        place(w);
        x.go = 2;
        x.st = 'nap';
        x.t = 1.5;
        return;
      }
    }
  },
};
// Cookies fall from the sky. So do socks.
SYS.cookies = {
  flags,
  make(w, x) {
    begin(x);
    x.l = [];
    x.t = 38;
    x.n = 0;
  },
  after(w, x) {
    if (x.over || wait(w, x)) return;
    x.t -= DT;
    x.n -= DT;
    if (x.n <= 0 && x.t > 2) {
      x.n = 0.3 + w.rnd() * 0.45;
      const r = w.rnd();
      x.l.push({ x: T * (2 + w.rnd() * (w.L.W - 4)), y: 0, k: r < 0.13 ? 'gold' : r < 0.36 ? 'sock' : 'cookie', v: 150 + w.rnd() * 160 });
    }
    for (const c of x.l) {
      c.y += c.v * DT;
      for (const p of w.S.p)
        if (live(p) && !c.off && Math.abs(p.x - c.x) < 36 && c.y > p.y - p.h - 18 && c.y < p.y) {
          c.off = 1;
          if (c.k === 'sock') {
            w.say('sock', { x: c.x, y: c.y, by: p.i });
            point(w, x, p.i, -2);
          } else {
            w.say('crunch', { x: c.x, y: c.y, by: p.i });
            point(w, x, p.i, c.k === 'gold' ? 3 : 1);
          }
        }
      if (w.hard(w.tile(Math.floor(c.x / T), Math.floor((c.y + 12) / T)))) c.off = 1;
    }
    x.l = x.l.filter((c) => !c.off);
    if (x.t <= 0) over(w, x);
  },
};
// The floor is jam, and the toast does not last.
SYS.toast = {
  flags,
  make(w, x) {
    begin(x);
    x.c = {};
  },
  after(w, x) {
    if (x.over || wait(w, x)) return;
    for (const p of w.S.p)
      if (live(p) && p.gd)
        for (const d of [-13, 13]) {
          const c = Math.floor((p.x + d) / T),
            r = Math.floor((p.y + 3) / T),
            k = r * w.L.W + c;
          if (w.tile(c, r) === LEDGE && !x.c[k]) x.c[k] = 0.62;
        }
    for (const k in x.c)
      if (x.c[k] > 0 && (x.c[k] -= DT) <= 0) {
        x.c[k] = -1;
        const c = k % w.L.W,
          r = Math.floor(k / w.L.W);
        w.put(c, r, AIR);
        w.say('crumb', { x: (c + 0.5) * T, y: r * T });
      }
    const low = w.S.p.filter((p) => p.y > (w.L.H - 2.2) * T || p.out > 0);
    if (!low.length) return;
    const l = low.length > 1 ? null : low[0];
    if (l) {
      point(w, x, 1 - l.i);
      if (x.s[1 - l.i] >= 3) {
        w.say('splash1', { x: l.x, y: l.y });
        return over(w, x);
      }
    }
    w.say('splash1', { x: low[0].x, y: low[0].y });
    w.S.til = {};
    x.c = {};
    place(w);
    x.go = 2;
  },
};
// Whatever she walks on turns into her color.
SYS.paint = {
  flags,
  make(w, x) {
    begin(x);
    x.c = {};
    x.t = 32;
  },
  after(w, x) {
    if (x.over || wait(w, x)) return;
    x.t -= DT;
    for (const p of w.S.p)
      if (live(p) && p.gd && p.on === -2) {
        const c = Math.floor(p.x / T),
          r = Math.floor((p.y + 3) / T),
          k = r * w.L.W + c;
        if (x.c[k] !== p.i) {
          x.c[k] = p.i;
          w.say('dab', { x: p.x, y: p.y, by: p.i });
        }
      }
    x.s = [0, 0];
    for (const k in x.c) x.s[x.c[k]]++;
    if (x.t <= 0) over(w, x);
  },
};
// A star lands somewhere, and the first one there has it.
SYS.stars = {
  flags,
  make(w, x) {
    begin(x);
    x.at = 12;
  },
  after(w, x) {
    if (x.over || wait(w, x)) return;
    const S = w.L.spots,
      [c, r] = S[x.at],
      X = (c + 0.5) * T,
      Y = (r + 0.5) * T;
    x.t = (x.t || 0) + DT;
    for (const p of w.S.p)
      if (live(p) && x.t > 0.25 && Math.abs(p.x - X) < 38 && Y > p.y - p.h - 14 && Y < p.y + 10) {
        point(w, x, p.i);
        w.say('ding', { x: X, y: Y, by: p.i });
        let n = x.at;
        while (n === x.at || Math.hypot(S[n][0] - c, S[n][1] - r) < 6) n = Math.floor(w.rnd() * S.length);
        x.at = n;
        x.t = 0;
        if (x.s[p.i] >= 8) over(w, x);
        return;
      }
  },
};
// Snowballs. Holding up throws higher.
SYS.snow = {
  flags,
  make(w, x) {
    begin(x);
    x.b = [];
    x.t = 40;
  },
  after(w, x, I) {
    if (x.over || wait(w, x)) return;
    x.t -= DT;
    for (const p of w.S.p) {
      p.cool = Math.max(0, (p.cool || 0) - DT);
      p.cold = Math.max(0, (p.cold || 0) - DT);
      p.slow = p.cold > 0 ? 0.35 : 1;
      if (I[p.i].act && !p.wt && !p.cool && live(p) && !p.cold) {
        p.cool = 0.42;
        x.b.push({
          x: p.x + p.face * 26,
          y: p.y - 54,
          vx: p.face * (I[p.i].u ? 330 : 560) + p.vx * 0.4,
          vy: I[p.i].u ? -640 : -190,
          by: p.i,
        });
        w.say('throw1', { x: p.x, y: p.y, by: p.i });
      }
      p.wt = I[p.i].act;
    }
    for (const b of x.b) {
      b.vy += 1150 * DT;
      b.x += b.vx * DT;
      b.y += b.vy * DT;
      const q = w.S.p[1 - b.by];
      if (live(q) && Math.abs(q.x - b.x) < 32 && b.y > q.y - q.h - 8 && b.y < q.y + 4) {
        if (!(q.cold > 0)) {
          point(w, x, b.by);
          q.cold = 0.8;
          q.vx += sign(b.vx) * 200;
        }
        w.say('snowhit', { x: b.x, y: b.y });
        b.off = 1;
      } else if (w.hard(w.tile(Math.floor(b.x / T), Math.floor(b.y / T))) || b.y > w.L.H * T) {
        b.off = 1;
        w.say('puff', { x: b.x, y: b.y });
      }
    }
    x.b = x.b.filter((b) => !b.off);
    if (x.t <= 0) over(w, x);
  },
};
// Bellies against bellies. Whoever falls off loses the round.
SYS.sumo = {
  flags,
  make(w, x) {
    begin(x);
  },
  after(w, x, I) {
    if (x.over || wait(w, x)) return;
    const [a, b] = w.S.p;
    for (const p of w.S.p) {
      p.cool = Math.max(0, (p.cool || 0) - DT);
      p.dash = Math.max(0, (p.dash || 0) - DT);
      if (I[p.i].act && !p.wt && !p.cool && live(p)) {
        p.cool = 0.85;
        p.dash = 0.24;
        p.vx = p.face * 760;
        p.fly = 0.24;
        w.say('dash1', { x: p.x, y: p.y, by: p.i });
      }
      p.wt = I[p.i].act;
      if (p.dash > 0) p.vx = p.face * 700;
    }
    if (live(a) && live(b) && Math.abs(a.x - b.x) < 50 && Math.abs(a.y - b.y) < 66 && !(x.bump > 0)) {
      const d = sign(a.x - b.x) || 1;
      for (const [p, q, s] of [
        [a, b, d],
        [b, a, -d],
      ]) {
        const hit = q.dash > 0;
        p.vx = s * (hit ? (p.dash > 0 ? 520 : 800) : 270);
        p.vy = hit ? -330 : -110;
        p.fly = hit ? 0.5 : 0.18;
        p.gd = 0;
      }
      a.dash = b.dash = 0;
      x.bump = 0.22;
      w.say('bonk', { x: (a.x + b.x) / 2, y: a.y - 40 });
    }
    x.bump = Math.max(0, (x.bump || 0) - DT);
    const low = w.S.p.filter((p) => p.y > (w.L.H - 2.4) * T || p.out > 0);
    if (!low.length) return;
    w.say('splash1', { x: low[0].x, y: low[0].y });
    if (low.length === 1) {
      const o = 1 - low[0].i;
      point(w, x, o);
      if (x.s[o] >= 3) return over(w, x);
    }
    place(w);
    x.go = 1.6;
  },
};
void F;
void clamp;
void to;
void ROLE;

const top = '#'.repeat(30),
  m = (...r) => '\n' + r.map((q) => `|${q}|`).join('\n'),
  air = '#' + '.'.repeat(28) + '#';
// world: where its tickets are. keys: what the button does there.
export const CONTESTS = [
  {
    id: 'crab',
    name: 'Not my crab',
    world: 0,
    rule: 'Give him away before he loses his temper!',
    map: m(
      '##############################',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#........============........#',
      '#............................#',
      '#..=====..............=====..#',
      '#............................#',
      '#.........====..====.........#',
      '#............................#',
      '#...=====............=====...#',
      '#....1..................2....#',
      '##############################',
      '##############################',
    ),
  },
  {
    id: 'walrus',
    name: 'Shh!',
    world: 0,
    rule: 'Run to the fish. When he looks, do not move.',
    map: m(
      top,
      air,
      air,
      air,
      air,
      air,
      air,
      air,
      air,
      air,
      air,
      '#............==.......==.....#',
      '#.1.......................E..#',
      '#.2.....##........##.........#',
      top,
      top,
    ),
  },
  {
    id: 'cookies',
    name: 'Cookie rain',
    world: 1,
    rule: 'Catch the cookies. Not the socks!',
    map: m(
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#..=====..............=====..#',
      '#............................#',
      '#........====....====........#',
      '#............................#',
      '#...====.....====.....====...#',
      '#.......1............2.......#',
      '##############################',
    ),
  },
  {
    id: 'toast',
    name: 'The floor is jam',
    world: 1,
    rule: 'The toast crumbles. Be the last one on it!',
    map: m(
      top,
      air,
      air,
      air,
      air,
      '#......1..............2......#',
      '#..==========================#',
      air,
      air,
      '#..==========================#',
      air,
      air,
      '#..==========================#',
      air,
      '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
      '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    ).replaceAll('#..====', '#======'),
  },
  {
    id: 'paint',
    name: 'My color',
    world: 2,
    rule: 'The floor turns into your color. Who has more of it?',
    map: m(
      '##############################',
      '#............................#',
      '#............................#',
      '#............................#',
      '#........========............#',
      '#............................#',
      '#..=====..........======.....#',
      '#............................#',
      '#........=======.........====#',
      '#............................#',
      '#..=====.........=======.....#',
      '#............................#',
      '#........======..............#',
      '#.1........................2.#',
      '##############################',
      '##############################',
    ),
  },
  {
    id: 'stars',
    name: 'Falling stars',
    world: 2,
    rule: 'Be the first one at the star. Eight of them win.',
    spots: [
      [5, 5],
      [14, 3],
      [24, 5],
      [10, 7],
      [19, 7],
      [14, 9],
      [4, 9],
      [25, 9],
      [9, 11],
      [20, 11],
      [3, 13],
      [26, 13],
      [14, 13],
    ],
    map: m(
      '##############################',
      '#............................#',
      '#............................#',
      '#............................#',
      '#........============........#',
      '#............................#',
      '#..=====..............=====..#',
      '#............................#',
      '#.......=====....=====.......#',
      '#............................#',
      '#..====......====......====..#',
      '#............................#',
      '#.......====......====.......#',
      '#......1..............2......#',
      '##############################',
      '##############################',
    ),
  },
  {
    id: 'snow',
    name: 'Snowballs',
    world: 3,
    act: 1,
    rule: 'Throw with the button. Hold up to throw higher.',
    map: m(
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#............................#',
      '#...........======...........#',
      '#............................#',
      '#..======............======..#',
      '#............................#',
      '#.........===....===.........#',
      '#............................#',
      '#.............##.............#',
      '#...1.........##.........2...#',
      '##############################',
      '##############################',
    ),
  },
  {
    id: 'sumo',
    name: 'Belly bump',
    world: 3,
    act: 1,
    rule: 'The button charges. Push her off the ice!',
    map: m(
      ...Array(9).fill(air),
      '#........1..........2........#',
      '#.....##################.....#',
      '#......################......#',
      air,
      '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
      '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
      '#~~~~~~~~~~~~~~~~~~~~~~~~~~~~#',
    ),
  },
];
export const contest = (id) => {
  const c = CONTESTS.find((q) => q.id === id);
  return c && room({ ...c, id: `c:${id}`, sys: c.id, roles: ['plain', 'plain'], win: 'over' });
};
