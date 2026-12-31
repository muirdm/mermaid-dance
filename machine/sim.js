// The old machine. The same parts in the same places always do exactly the same thing, on every computer: fixed steps, no chance,
// and only sums that every browser gets exactly right (add, take away, times, divide and square root).
// How big a room is, unless its map says something else.
export const W = 20,
  H = 12,
  DT = 1 / 120;
const G = 13,
  WALK = 1.7,
  R = 0.34,
  TOOFAR = 4.3,
  sq = Math.sqrt,
  abs = Math.abs,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// What moves. g: how hard it sinks (or rises), m: how heavy, e: how bouncy, k: how much the water holds it back.
export const STUFF = {
  core: { r: 0.36, m: 1, g: G, e: 0.22, k: 0.14 },
  rock: { r: 0.46, m: 6, g: G, e: 0.08, k: 0.25 },
  crate: { r: 0.45, m: 2, g: G, e: 0.05, k: 0.4, rub: 0.06 },
  bubble: { r: 0.45, m: 0.15, g: -6, e: 0.3, k: 2.4 },
  crab: { r: R, m: 0.9, g: G, e: 0, k: 0.3 },
};
// Every part: how much room it takes, how many ways it can be turned, and what it is made of.
const box = (x0, y0, x1, y1, o = {}) => ({ x0, y0, x1, y1, r: 0, ...o }),
  cap = (x0, y0, x1, y1, r = 0.1, o = {}) => ({ x0, y0, x1, y1, r, bar: true, ...o });
export const PARTS = {
  girder: {
    size: [3, 1],
    turns: 3,
    shapes: (d) => [
      d.turn === 0
        ? cap(d.x + 0.1, d.y + 0.1, d.x + 2.9, d.y + 0.1)
        : d.turn === 1
          ? cap(d.x, d.y + 0.1, d.x + 3, d.y + 1.1)
          : cap(d.x + 3, d.y + 0.1, d.x, d.y + 1.1),
    ],
  },
  spring: { size: [2, 1], turns: 1, shapes: (d) => [box(d.x + 0.05, d.y + 0.25, d.x + 1.95, d.y + 1, { spring: 9.6 })] },
  fan: { size: [2, 2], turns: 3, shapes: (d) => [cap(d.x + 1, d.y + 1, d.x + 1, d.y + 1, 0.8)] },
  lever: {
    size: [4, 2],
    turns: 2,
    shapes: (d) => [
      cap(d.x + 0.1, 0, d.x + 3.9, 0, 0.1, { see: d }),
      cap(d.x + 0.05, 0, d.x + 0.05, 0, 0.07, { see: d, lip: true }),
      cap(d.x + 3.95, 0, d.x + 3.95, 0, 0.07, { see: d, lip: true }),
      cap(d.x + 2, d.y + 1.45, d.x + 2, d.y + 1.95, 0.05),
    ],
  },
  belt: { size: [3, 1], turns: 2, shapes: (d) => [cap(d.x + 0.3, d.y + 0.3, d.x + 2.7, d.y + 0.3, 0.3, { belt: d })] },
  launcher: {
    size: [2, 2],
    turns: 2,
    shapes: (d) => [
      cap(d.x + 0.25, d.y + 1.3, d.x + 0.45, d.y + 1.8, 0.2),
      cap(d.x + 1.75, d.y + 1.3, d.x + 1.55, d.y + 1.8, 0.2),
      box(d.x + 0.4, d.y + 1.7, d.x + 1.6, d.y + 2),
    ],
  },
  spike: { size: [1, 1], turns: 1, shapes: (d) => [cap(d.x + 0.5, d.y + 0.5, d.x + 0.5, d.y + 0.5, 0.4, { sharp: true })] },
  post: { size: [1, 2], turns: 1, shapes: (d) => [cap(d.x + 0.5, d.y + 0.2, d.x + 0.5, d.y + 1.9, 0.16)] },
  vent: { size: [1, 1], turns: 1, shapes: (d) => [box(d.x, d.y, d.x + 1, d.y + 1)] },
  switch: { size: [2, 1], turns: 1, shapes: (d) => [box(d.x + 0.1, d.y + 0.65, d.x + 1.9, d.y + 1, { press: d })] },
  wheel: { size: [3, 3], turns: 1, shapes: () => [] },
  gate: { size: [1, 3], turns: 1, shapes: (d) => [box(d.x + 0.25, d.y, d.x + 0.75, d.y + 3, { gate: d })] },
  socket: {
    size: [2, 2],
    turns: 1,
    shapes: (d) => [
      cap(d.x + 0.1, d.y + 0.35, d.x + 0.25, d.y + 1.85, 0.08),
      cap(d.x + 1.9, d.y + 0.35, d.x + 1.75, d.y + 1.85, 0.08),
      box(d.x + 0.2, d.y + 1.8, d.x + 1.8, d.y + 2, { soft: true }),
    ],
  },
  lifts: {
    size: [2, 1],
    turns: 1,
    shapes: (d) => [box(d.x, 0, d.x + 2, 0, { lift: d, side: 0 }), box(d.x2, 0, d.x2 + 2, 0, { lift: d, side: 1 })],
  },
  magnet: { size: [1, 1], turns: 1, shapes: (d) => [cap(d.x + 0.5, d.y + 0.5, d.x + 0.5, d.y + 0.5, 0.42)] },
  // A trapdoor is open while its cable has power. A plate gives power while something stands on it.
  trap: { size: [2, 1], turns: 1, shapes: (d) => [box(d.x, d.y, d.x + 2, d.y + 0.35, { trap: d })] },
  plate: { size: [2, 1], turns: 1, shapes: () => [] },
  // turn: which way things come out. 0: right, 1: left, 2: up, 3: down. Crabs and cores fall or walk in at one end.
  pipe: { size: [1, 1], turns: 1, shapes: () => [] },
  climber: { size: [1, 1], turns: 1, shapes: () => [] },
  // A flap lets everything through one way, and nothing back. A turnstile sends every second crab back.
  flap: { size: [1, 2], turns: 2, shapes: (d) => [cap(d.x + 0.5, d.y + 0.15, d.x + 0.5, d.y + 1.9, 0.12, { flap: d })] },
  turner: { size: [1, 2], turns: 1, shapes: () => [] },
  // The clock switches its cable on and off, all by itself.
  clock: { size: [2, 2], turns: 1, shapes: () => [] },
  drill: { size: [1, 1], turns: 1, shapes: () => [] },
  digger: { size: [1, 1], turns: 1, shapes: () => [] },
  glider: { size: [1, 1], turns: 1, shapes: () => [] },
  bridge: { size: [1, 1], turns: 1, shapes: () => [] },
  hatch: { size: [2, 2], turns: 2, shapes: () => [] },
  door: { size: [2, 2], turns: 1, shapes: () => [] },
};
export const SHELLS = ['digger', 'glider', 'bridge', 'climber', 'drill'];
export const cells = (t, x, y) => {
  const [w, h] = PARTS[t].size,
    out = [];
  for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) out.push([x + i, y + j]);
  return out;
};

export class Machine {
  constructor(level, placed = []) {
    this.L = level;
    this.t = 0;
    this.n = 0;
    this.events = [];
    this.bodies = [];
    this.id = 1;
    this.on = new Set();
    this.live = new Set();
    this.was = new Set();
    this.home = 0;
    this.lost = 0;
    this.won = null;
    this.rung = 0;
    this.rows = level.map.map((r) => r.split(''));
    this.W = this.rows[0].length;
    this.H = this.rows.length;
    this.things = [...(level.things || []).map((o) => this.make(o, true)), ...placed.map((o) => this.make(o, false))];
    this.statics();
    for (const [kind, x, y] of level.stuff || []) this.body(kind, x, y);
    this.due = this.things.filter((o) => o.t === 'hatch').reduce((n, o) => n + o.n, 0);
  }
  make(o, fixed) {
    const [t, x, y, turn = 0, more = {}] = Array.isArray(o) ? o : [o.t, o.x, o.y, o.turn, o];
    const d = { ...more, t, x, y, turn, fixed, age: 0 };
    if (t === 'lever') {
      d.s = turn ? 1 : -1;
      d.w = 0;
    }
    if (t === 'lifts') {
      d.s = d.from || 0;
      d.w = 0;
      d.load = [0, 0];
    }
    if (t === 'hatch') d.left = d.n;
    d.shapes = PARTS[t].shapes(d);
    if (t === 'lifts' || t === 'lever') this.rest(d);
    return d;
  }
  // She turns a part while they walk.
  turn(o, to) {
    const d = this.things.find((q) => !q.fixed && q.t === o.t && q.x === o.x && q.y === o.y);
    if (!d) return;
    d.turn = to;
    d.key = null;
    d.shapes = PARTS[d.t].shapes(d);
  }
  // Where a lever or a pair of platforms stands right now.
  rest(d) {
    const [p, q, r] = d.shapes;
    if (d.t === 'lifts') {
      p.y0 = d.y + d.high - d.s;
      p.y1 = p.y0 + 0.3;
      q.y0 = d.y + d.s;
      q.y1 = q.y0 + 0.3;
    } else {
      p.y0 = d.y + 1.2 - d.s * 0.8;
      p.y1 = d.y + 1.2 + d.s * 0.8;
      q.y1 = p.y0;
      q.y0 = q.y1 - 0.42;
      r.y1 = p.y1;
      r.y0 = r.y1 - 0.42;
    }
  }
  body(kind, x, y, vx = 0, vy = 0) {
    const b = { id: this.id++, kind, ...STUFF[kind], x, y, vx, vy, rot: 0, age: 0 };
    if (kind === 'crab') Object.assign(b, { dir: 1, job: null, ground: 0, top: y, wait: 0, st: 'walk' });
    this.bodies.push(b);
    return b;
  }
  // The rocks. Every row of them is one long block, so that nothing catches on a seam. Sand is in single blocks, because it can go.
  statics() {
    const { W, H } = this;
    this.rock = [box(-1, -3, 0, H + 3), box(W, -3, W + 1, H + 3), box(-1, -1, W + 1, 0, { roof: true })];
    this.sand = [];
    this.rows.forEach((r, y) => {
      for (let x = 0; x < W; x++) {
        if (r[x] === 's') {
          this.sand.push(box(x, y, x + 1, y + 1, { sand: true }));
          continue;
        }
        if (r[x] !== '#') continue;
        let e = x;
        while (r[e + 1] === '#') e++;
        this.rock.push(box(x, y, e + 1, y + 1));
        x = e;
      }
    });
  }
  say(e, o = {}) {
    this.events.push({ e, t: this.t, ...o });
  }
  power(d) {
    return d.net === undefined || this.on.has(d.net) || this.was.has(d.net);
  }
  switchOn(d) {
    if (d.net !== undefined && !this.on.has(d.net)) {
      this.on.add(d.net);
      this.say('power', { x: d.x, y: d.y, net: d.net });
    }
  }

  step() {
    if (this.won) {
      this.after = (this.after || 0) + DT;
    }
    this.t += DT;
    this.n++;
    this.was = this.live;
    this.live = new Set();
    for (const d of this.things) this.act(d);
    for (const b of this.bodies) if (!b.dead) this.push(b);
    for (const b of this.bodies)
      if (!b.dead && !b.held) {
        b.touch = 0;
        this.collide(b);
        this.collide(b);
      }
    this.pairs();
    for (const b of this.bodies) if (!b.dead) this.settle(b);
    if (this.bodies.some((b) => b.dead)) this.bodies = this.bodies.filter((b) => !b.dead);
    this.check();
  }
  act(d) {
    d.age += DT;
    const live = this.power(d);
    switch (d.t) {
      case 'hatch':
        if (d.left > 0 && d.age > (d.first || 0.8) + (d.n - d.left) * (d.gap || 1.1)) {
          d.left--;
          const b = this.body('crab', d.x + 1, d.y + 2 - R);
          b.dir = d.turn ? -1 : 1;
          b.top = b.y;
          b.shade = b.id % 5;
          this.say('hello', { x: b.x, y: b.y });
        }
        break;
      case 'fan':
        if (live) {
          for (const b of this.bodies) {
            if (b.dead || b.held) continue;
            const dx = b.x - d.x - 1,
              dy = b.y - d.y - 1;
            let k = 0;
            if (d.turn === 2) {
              if (abs(dx) < 0.95 && dy < -0.6 && dy > -6.2) k = -1;
            } else {
              const s = d.turn ? -1 : 1;
              if (abs(dy) < 0.95 && dx * s > 0.6 && dx * s < 6.2) k = s;
            }
            if (!k) continue;
            if (b.kind === 'crab' && b.ground > 0 && b.job !== 'glider') continue;
            const a = b.kind === 'bubble' ? 17 : b.kind === 'crab' ? (b.job === 'glider' ? 12 : 9) : 26 / b.m;
            if (d.turn === 2) b.vy -= a * 1.6 * DT;
            else b.vx += k * a * DT;
            b.blown = this.n;
          }
        }
        break;
      case 'lever': {
        const was = d.s;
        d.s += d.w * DT;
        if (d.s >= 1 || d.s <= -1) {
          d.s = clamp(d.s, -1, 1);
          const v = abs(d.w);
          if (v > 2.2) {
            this.say('clack', { x: d.x + 2, y: d.y + 1 });
            for (const b of this.bodies)
              if (b.seen === d && this.n - b.seenAt < 5 && !(b.flungAt > this.t - 0.6) && (b.x - d.x - 2) * d.w < 0) {
                b.vy = -Math.min(11, 4 + v * 1.2);
                b.vx = (b.x < d.x + 2 ? -1 : 1) * 2.5;
                if (b.kind === 'crab') b.dir = b.vx > 0 ? 1 : -1;
                b.ground = 0;
                b.top = b.y;
                b.flung = true;
                b.flungAt = this.t;
                this.say('fling', { x: b.x, y: b.y });
              }
          }
          d.w = 0;
        } else d.w *= 1 - 0.6 * DT;
        void was;
        this.rest(d);
        break;
      }
      case 'lifts': {
        const [a, b] = d.load,
          f = b - a;
        d.w = clamp(d.w + f * 5 * DT, -2.4, 2.4) * (f ? 1 : 1 - 2 * DT);
        d.s += d.w * DT;
        if (d.s < 0 || d.s > d.high) {
          d.s = clamp(d.s, 0, d.high);
          d.w = 0;
        }
        d.load = [0, 0];
        this.rest(d);
        break;
      }
      case 'vent':
        if (live && d.age > 0.6 && (d.last === undefined || d.age - d.last > (d.gap || 0.9)) && (!d.max || (d.made || 0) < d.max)) {
          d.last = d.age;
          d.made = (d.made || 0) + 1;
          this.body(d.kind || 'bubble', d.x + 0.5, d.y + (d.kind ? 1.5 : -0.3));
          this.say('blub', { x: d.x, y: d.y });
        }
        break;
      case 'launcher':
        if (d.got) {
          if (d.age - d.at > 0.75) {
            const b = d.got;
            d.got = null;
            b.held = null;
            b.x = d.x + 1;
            b.y = d.y + 0.75;
            b.vx = (d.turn ? -1 : 1) * 5.6;
            b.vy = -9.6;
            b.top = b.y;
            b.ground = 0;
            if (b.kind === 'crab') {
              b.dir = d.turn ? -1 : 1;
              b.st = 'walk';
            }
            d.rest = d.age + 0.5;
            this.say('ptoo', { x: b.x, y: b.y });
          }
        } else if (!(d.rest > d.age))
          for (const b of this.bodies)
            if (
              !b.dead &&
              !b.held &&
              b.kind !== 'bubble' &&
              b.kind !== 'rock' &&
              !b.in &&
              b.y > d.y + 0.85 &&
              b.y < d.y + 1.9 &&
              abs(b.x - d.x - 1) < (b.kind === 'crab' && b.ground > 0 ? 1.2 : 0.55)
            ) {
              d.got = b;
              d.at = d.age;
              b.held = d;
              b.vx = b.vy = 0;
              b.x = d.x + 1;
              b.y = d.y + 1.2;
              this.say('snap', { x: b.x, y: b.y });
              break;
            }
        break;
      case 'gate':
        d.s = clamp((d.s || 0) + (live ? 2.4 : -1.6) * DT, 0, 1);
        d.shapes[0].y1 = d.y + 3 - d.s * 2.8;
        break;
      // Whoever steps in runs for a while, and everything on that cable runs with it. Then out on the other side, and on with the walk.
      case 'wheel':
        if (d.got) {
          this.live.add(d.net);
          d.spin = (d.spin || 0) + DT;
          if (d.age - d.at > (d.run || 3)) {
            const b = d.got;
            d.got = null;
            b.held = null;
            b.ran = true;
            b.st = 'walk';
            b.x = d.x + 1.5;
            b.y = d.y + 3 - R;
            b.top = b.y;
          }
        } else
          for (const b of this.bodies)
            if (
              b.kind === 'crab' &&
              !b.dead &&
              !b.held &&
              !b.in &&
              !b.ran &&
              b.st === 'walk' &&
              abs(b.x - d.x - 1.5) < 0.2 &&
              b.y > d.y + 1 &&
              b.y < d.y + 3
            ) {
              d.got = b;
              d.at = d.age;
              b.held = d;
              b.st = 'run';
              b.x = d.x + 1.5;
              b.y = d.y + 2.35;
              b.vx = b.vy = 0;
              this.say('squeak', { x: b.x, y: b.y });
              break;
            }
        break;
      // The socket wants the core, and nothing else. Then the lights come on.
      case 'socket':
        if (!d.full)
          for (const b of this.bodies)
            if (b.kind === 'core' && !b.dead && !b.held && abs(b.x - d.x - 1) < 0.7 && b.y > d.y + 0.9 && b.y < d.y + 2) {
              d.full = true;
              b.held = d;
              b.x = d.x + 1;
              b.y = d.y + 1.35;
              b.vx = b.vy = 0;
              this.switchOn(d);
              this.say('hum', { x: b.x, y: b.y });
              break;
            }
        break;
      case 'magnet':
        if (live)
          for (const b of this.bodies)
            if (b.kind === 'core' && !b.dead && !b.held) {
              const dx = d.x + 0.5 - b.x,
                dy = d.y + 0.5 - b.y,
                q = dx * dx + dy * dy;
              if (q > 21 || q < 0.01) continue;
              const l = sq(q),
                a = Math.min(40, 240 / q);
              b.vx += (dx / l) * a * DT;
              b.vy += (dy / l) * a * DT;
              if (q < 0.75) {
                b.vx *= 1 - 4 * DT;
                b.vy *= 1 - 4 * DT;
              }
            }
        break;
      case 'plate':
        for (const b of this.bodies)
          if (b.kind !== 'bubble' && !b.dead && !b.held && !b.in && b.x > d.x && b.x < d.x + 2 && b.y < d.y + 1 && b.y + b.r > d.y + 0.88)
            d.down = this.n;
        if (d.down !== undefined && this.n - d.down < 24) {
          this.live.add(d.net);
          if (!d.low) {
            d.low = true;
            this.say('press', { x: d.x, y: d.y });
          }
        } else d.low = false;
        break;
      case 'trap':
        d.open = clamp((d.open || 0) + (live ? 6 : -6) * DT, 0, 1);
        d.shapes[0].off = d.open > 0.4;
        break;
      case 'pipe':
        if (d.to === undefined) break;
        for (const b of this.bodies)
          if (
            !b.dead &&
            !b.held &&
            !b.in &&
            b.kind !== 'bubble' &&
            b.kind !== 'rock' &&
            !(b.piped > this.t - 0.4) &&
            abs(b.x - d.x - 0.5) < 0.34 &&
            abs(b.y - d.y - 0.5) < 0.5
          ) {
            b.held = d;
            b.pipeAt = this.t;
            b.vx = b.vy = 0;
            b.x = d.x + 0.5;
            b.y = d.y + 0.5;
            this.say('gulp', { x: b.x, y: b.y });
          }
        for (const b of this.bodies)
          if (b.held === d && this.t - b.pipeAt > (d.long || 0.7)) {
            const [x, y, w = 0] = d.to,
              v = [
                [1, 0],
                [-1, 0],
                [0, -1],
                [0, 1],
              ][w];
            b.held = null;
            b.piped = this.t;
            b.x = x + 0.5 + v[0] * 0.5;
            b.y = y + 0.5 + v[1] * 0.5;
            b.vx = v[0] * 2.4;
            b.vy = w === 2 ? -(d.push || 7) : v[1] * 1;
            b.top = b.y;
            b.ground = 0;
            if (b.kind === 'crab') {
              if (w < 2) b.dir = v[0];
              b.st = 'walk';
            }
            this.say('ptoo', { x: b.x, y: b.y });
          }
        break;
      case 'clock': {
        const on = d.on || 3,
          off = d.off || 3,
          k = (d.age - DT) % (on + off);
        d.lit = d.late ? k >= off : k < on;
        if (d.lit) this.live.add(d.net);
        if (d.lit !== d.was) {
          if (d.was !== undefined) this.say('tick', { x: d.x + 1, y: d.y + 1, on: d.lit });
          d.was = d.lit;
        }
        break;
      }
      case 'turner':
        for (const b of this.bodies)
          if (
            b.kind === 'crab' &&
            !b.dead &&
            !b.held &&
            !b.in &&
            b.st === 'walk' &&
            b.ground > 0 &&
            !(b.spun === d && this.t - b.spunAt < 0.7) &&
            abs(b.x - d.x - 0.5) < 0.12 &&
            b.y > d.y &&
            b.y < d.y + 2
          ) {
            d.n1 = (d.n1 || 0) + 1;
            b.spun = d;
            b.spunAt = this.t;
            d.spin = this.t;
            if (d.n1 % 2 === 0) {
              b.dir *= -1;
              b.turned = b.age;
              b.vx = 0;
            }
            this.say('clink', { x: b.x, y: b.y });
          }
        break;
      case 'climber':
      case 'drill':
      case 'digger':
      case 'glider':
      case 'bridge':
        if ((d.took || 0) < (d.pile || 1))
          for (const b of this.bodies)
            if (
              b.kind === 'crab' &&
              !b.dead &&
              !b.held &&
              !b.in &&
              !b.job &&
              abs(b.x - d.x - 0.5) < 0.16 &&
              b.y > d.y - 0.1 &&
              b.y < d.y + 1.1
            ) {
              d.took = (d.took || 0) + 1;
              this.wear(b, d.t);
              break;
            }
        break;
      case 'door':
        for (const b of this.bodies)
          if (b.kind === 'crab' && !b.dead && !b.held && !b.in && abs(b.x - d.x - 1) < 0.3 && b.y > d.y + 0.4 && b.y < d.y + 2.1) {
            b.dead = true;
            this.home++;
            this.say('home', { x: b.x, y: b.y, n: this.home });
          }
        break;
      default:
    }
  }
  wear(b, job) {
    b.job = job;
    this.say('shell', { x: b.x, y: b.y, job });
    if (job === 'digger') {
      b.st = 'dig';
      b.cell = Math.floor(b.x);
      b.wait = 0.4;
      b.vx = 0;
      b.none = true;
    }
    if (job === 'bridge') {
      b.st = 'build';
      b.left = 5;
      b.wait = 0.3;
      b.row = Math.floor(b.y + R + 0.05);
      b.at = b.dir > 0 ? Math.floor(b.x) + 1 : Math.floor(b.x) - 1;
      b.vx = 0;
    }
  }
  solid(x, y) {
    const { W, H } = this;
    return y >= H || x < 0 || x >= W ? y < H : y >= 0 && (this.rows[y][x] === '#' || this.rows[y][x] === 's');
  }

  // Everything that pulls and pushes, for one short moment.
  push(b) {
    b.age += DT;
    if (b.held || b.in) return;
    if (b.st === 'climb') return this.climb(b);
    if (b.kind === 'crab' && (b.st === 'dig' || b.st === 'build' || b.st === 'bore') && b.ground > 0) return this.work(b);
    let g = b.g;
    if (b.job === 'glider' && b.vy > 0) {
      g = 6;
      b.vy *= 1 - 3 * DT;
      b.vy = Math.min(b.vy, 1.7);
      b.vx *= 1 - 0.6 * DT;
    }
    b.vy += g * DT;
    const k = 1 - b.k * DT;
    b.vx *= b.kind === 'crab' && b.ground <= 0 ? 1 - 0.15 * DT : k;
    b.vy *= k;
    b.vx = clamp(b.vx, -13, 13);
    b.vy = clamp(b.vy, -15, 13);
    if (b.kind === 'crab') b.ground = Math.max(0, b.ground - 1);
    b.x += b.vx * DT;
    b.y += b.vy * DT;
    b.rot += (b.vx * DT) / b.r;
  }
  // Is there rock right beside her, that she could climb? The edge of the picture does not count.
  wall(b, y = b.y) {
    const x = Math.floor(b.x + b.dir * (R + 0.25));
    return x >= 0 && x < this.W && this.solid(x, Math.floor(y));
  }
  climb(b) {
    b.vx = b.vy = 0;
    b.ground = 0;
    b.y -= 1.35 * DT;
    b.top = b.y;
    if (this.solid(Math.floor(b.x), Math.floor(b.y - R - 0.05)) || b.y < R) {
      b.st = 'walk';
      b.dir *= -1;
      b.turned = b.age;
      b.y += 0.03;
      return;
    }
    if (!this.wall(b, b.y + R - 0.02)) {
      b.st = 'walk';
      b.y -= 0.04;
      b.x += b.dir * 0.3;
      b.vx = b.dir * WALK;
      b.top = b.y;
    }
  }
  // A crab with a job to do stands still and does it, one block at a time.
  work(b) {
    b.vx = b.vy = 0;
    b.top = b.y;
    b.wait -= DT;
    if (b.wait > 0) return;
    if (b.st === 'dig') {
      const c = b.cell,
        y = Math.floor(b.y + R + 0.1);
      if (y < this.H && this.rows[y][c] === 's') {
        this.rows[y][c] = '.';
        this.sand = this.sand.filter((q) => q.x0 !== c || q.y0 !== y);
        b.x = c + 0.5;
        b.ground = 0;
        b.vy = 1;
        b.wait = 0.42;
        b.dug = true;
        this.say('dig', { x: c + 0.5, y: y + 0.5 });
      } else {
        b.st = 'walk';
        b.job = null;
        this.say('shrug', { x: b.x, y: b.y });
      }
      return;
    }
    if (b.st === 'bore') {
      const x = Math.floor(b.x + b.dir * (R + 0.3)),
        y = Math.floor(b.y);
      if (x >= 0 && x < this.W && y >= 0 && this.rows[y][x] === 's') {
        this.rows[y][x] = '.';
        this.sand = this.sand.filter((q) => q.x0 !== x || q.y0 !== y);
        this.say('dig', { x: x + 0.5, y: y + 0.5 });
      }
      b.st = 'walk';
      b.turned = b.age;
      return;
    }
    const c = b.at;
    if (b.left > 0 && !this.solid(c, b.row) && !this.solid(c, b.row - 1)) {
      this.things.push(this.make(['step', c, b.row], false));
      b.left--;
      b.at += b.dir;
      b.wait = 0.5;
      b.x += b.dir * 1;
      this.say('tap', { x: c + 0.5, y: b.row });
    } else if (b.left === 5 && this.solid(c, b.row)) {
      b.x += b.dir * WALK * DT * 1;
      b.at = b.dir > 0 ? Math.floor(b.x) + 1 : Math.floor(b.x) - 1;
      if (this.solid(c, b.row - 1)) {
        b.st = 'walk';
        b.job = null;
      }
    } else {
      b.st = 'walk';
      b.job = null;
    }
  }
  collide(b) {
    if (b.in) return;
    // Most of the rocks are far away, and asking them takes longer than everything else.
    for (const L of [this.rock, this.sand])
      for (const q of L) if (b.x + b.r >= q.x0 && b.x - b.r <= q.x1 && b.y + b.r >= q.y0 && b.y - b.r <= q.y1) this.meet(b, q);
    for (const d of this.things) for (const q of d.shapes) this.meet(b, q, d);
  }
  meet(b, q, d) {
    if (q.off) return;
    if (d && d.t === 'launcher' && b.kind === 'crab' && b.ground > 0 && (d.got || d.rest > d.age) && (d.x + 1 - b.x) * b.dir > 0) {
      if (abs(b.x - d.x - 1) < 1.25) {
        b.x = d.x + 1 - b.dir * 1.25;
        b.vx = 0;
      }
      return;
    }
    if (q.lip && b.kind === 'crab') return;
    if (q.flap && b.kind === 'bubble') return;
    if (
      b.x + b.r + q.r < Math.min(q.x0, q.x1) ||
      b.x - b.r - q.r > Math.max(q.x0, q.x1) ||
      b.y + b.r + q.r < Math.min(q.y0, q.y1) ||
      b.y - b.r - q.r > Math.max(q.y0, q.y1)
    )
      return;
    if (q.flap) {
      const way = d.turn ? -1 : 1,
        side = b.x < d.x + 0.5 ? -1 : 1;
      if (side === -way || (b.thru === d && this.n - b.thruAt < 6)) {
        b.thru = d;
        b.thruAt = this.n;
        d.swing = this.t;
        return;
      }
    }
    let px, py;
    if (q.bar) {
      const ax = q.x1 - q.x0,
        ay = q.y1 - q.y0,
        l = ax * ax + ay * ay,
        t = l ? clamp(((b.x - q.x0) * ax + (b.y - q.y0) * ay) / l, 0, 1) : 0;
      px = q.x0 + ax * t;
      py = q.y0 + ay * t;
    } else {
      px = clamp(b.x, q.x0, q.x1);
      py = clamp(b.y, q.y0, q.y1);
    }
    let nx = b.x - px,
      ny = b.y - py,
      l = nx * nx + ny * ny;
    const far = b.r + q.r;
    if (l >= far * far) return;
    if (l < 1e-9) {
      const a = b.x - q.x0,
        c = q.x1 - b.x,
        u = b.y - q.y0,
        v = q.y1 - b.y,
        m = Math.min(a, c, u, v);
      [nx, ny] = m === u ? [0, -1] : m === a ? [-1, 0] : m === c ? [1, 0] : [0, 1];
      b.x += nx * (m + b.r);
      b.y += ny * (m + b.r);
      l = 1;
    } else {
      l = sq(l);
      nx /= l;
      ny /= l;
      b.x += nx * (far - l);
      b.y += ny * (far - l);
    }
    if (q.sharp && b.kind === 'bubble') return this.burst(b);
    // How fast is the thing itself moving, where they touch?
    let sx = 0,
      sy = 0,
      lev = 0;
    if (q.see) {
      lev = 0.8 * ((b.x - d.x - 2) / 1.9);
      sy = d.w * lev;
      b.seen = d;
      b.seenAt = this.n;
    }
    if (q.lift) {
      sy = (q.side ? 1 : -1) * d.w;
      if (ny < -0.7) {
        if (b.lifted !== this.n) d.load[q.side] += b.m + (b.load || 0);
        b.lifted = this.n;
      }
    }
    if (q.belt && this.power(d)) {
      sx = (d.turn ? -1 : 1) * 2.3 * -ny;
    }
    const vn = (b.vx - 0) * nx + (b.vy - sy) * ny;
    if (q.spring && ny < -0.7 && vn < -1.5) {
      b.vy = -q.spring;
      b.ground = 0;
      b.top = b.y;
      b.flung = true;
      d.boing = d.age;
      this.say('boing', { x: b.x, y: b.y });
      return;
    }
    if (vn < 0) {
      const e = vn < -1.6 && !q.soft ? b.e : 0;
      let j = -(1 + e) * vn;
      if (q.see) {
        const inv = 1 + (ny * lev * ny * lev * b.m) / 0.5;
        j /= inv;
        d.w -= (j * b.m * ny * lev) / 0.5;
        if (vn < -3) this.say('knock', { x: b.x, y: b.y, v: -vn });
      }
      b.vx += j * nx;
      b.vy += j * ny;
      if (vn < -2.4 && b.kind !== 'crab' && b.kind !== 'bubble' && !q.see) this.say('knock', { x: b.x, y: b.y, v: -vn });
      if (q.press && !d.hit && b.kind !== 'bubble') {
        d.hit = d.age || DT;
        this.say('press', { x: b.x, y: b.y });
        this.switchOn(d);
      }
      if (q.bell && !(d.rung > d.age - 1) && (vn < -0.8 || b.kind === 'crab')) {
        d.rung = d.age;
        this.rung++;
        this.say('ring', { x: d.x + 1, y: d.y + 1 });
      }
    }
    if (b.kind === 'crab') {
      if (ny < -0.55) {
        b.ground = 5;
        b.nx = nx;
        b.ny = ny;
        b.sx = sx;
        if (q.soft) b.top = b.y;
      } else if (nx * b.dir < -0.72 && b.st === 'walk' && !(b.turned > b.age - 0.15) && (b.ground > 0 || abs(b.vx) > 0.2 || !b.flung)) {
        if (b.job === 'drill' && b.ground > 0 && q.sand) {
          b.st = 'bore';
          b.wait = 0.4;
          b.vx = 0;
          return;
        }
        if (b.job === 'climber' && b.ground > 0 && !d && this.wall(b)) {
          b.st = 'climb';
          b.vx = b.vy = 0;
          b.ground = 0;
          return;
        }
        b.dir *= -1;
        b.turned = b.age;
        if (b.ground <= 0) b.vx = b.dir * 0.8;
      }
      return;
    }
    // Rolling along: the belt takes things with it, and presents do not roll.
    const tx = -ny,
      ty = nx,
      vt = b.vx * tx + b.vy * ty,
      want = (q.belt && this.power(d) ? (d.turn ? -1 : 1) * 2.3 * tx : 0) + sy * ty,
      rub = q.belt ? (ny < -0.6 ? 0.12 : 0) : b.rub || (q.soft ? 0.05 : 0.0008),
      dv = (want - vt) * rub;
    b.vx += dv * tx;
    b.vy += dv * ty;
  }
  burst(b) {
    b.dead = true;
    this.say('pop', { x: b.x, y: b.y });
    if (b.rider) {
      const c = b.rider;
      c.in = null;
      c.vx = 0;
      c.vy = 0;
      c.top = c.y;
      c.ground = 0;
      c.st = 'walk';
    }
  }
  // Things that bump into each other. Crabs walk past one another, kick whatever they walk into, and climb into any bubble that comes by.
  pairs() {
    const B = this.bodies;
    for (let i = 0; i < B.length; i++) {
      const a = B[i];
      if (a.dead || a.held || a.in) continue;
      for (let j = i + 1; j < B.length; j++) {
        const b = B[j];
        if (b.dead || b.held || b.in) continue;
        const dx = b.x - a.x,
          dy = b.y - a.y,
          far = a.r + b.r,
          l2 = dx * dx + dy * dy;
        if (l2 >= far * far || (a.kind === 'crab' && b.kind === 'crab')) continue;
        const c = a.kind === 'crab' ? a : b.kind === 'crab' ? b : null,
          o = c === a ? b : a;
        if (c && o.kind === 'bubble') {
          if (!o.rider && c.st === 'walk') {
            o.rider = c;
            c.in = o;
            o.r = 0.55;
            o.m = 0.6;
            o.g = -5;
            this.say('hop', { x: o.x, y: o.y });
          }
          continue;
        }
        const l = sq(l2) || 0.01,
          nx = dx / l,
          ny = dy / l,
          p = far - l,
          m = a.m + b.m;
        if (c) {
          const s = c === a ? 1 : -1;
          if (c.st !== 'walk') continue;
          const fast = o.vx * -nx * s + o.vy * -ny * s > 5 && o.m > 1;
          if (fast && !c.bonk) {
            c.bonk = c.age;
            this.lose(c, 'bonk');
            continue;
          }
          o.x += nx * s * p * 0.6;
          o.vx += s * nx * 1.5;
          if (nx * s * c.dir > 0.4 && !(c.turned > c.age - 0.3)) {
            c.dir *= -1;
            c.turned = c.age;
            this.say('kick', { x: o.x, y: o.y });
          }
          continue;
        }
        a.x -= (nx * p * b.m) / m;
        a.y -= (ny * p * b.m) / m;
        b.x += (nx * p * a.m) / m;
        b.y += (ny * p * a.m) / m;
        const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (vn < 0) {
          const q = (-(1 + 0.25) * vn) / m;
          a.vx -= q * b.m * nx;
          a.vy -= q * b.m * ny;
          b.vx += q * a.m * nx;
          b.vy += q * a.m * ny;
          if (vn < -2) this.say('knock', { x: a.x, y: a.y, v: -vn });
        }
      }
    }
  }
  lose(b, why) {
    b.dead = true;
    this.lost++;
    this.say('lost', { x: b.x, y: b.y, why });
  }
  settle(b) {
    if (b.rider) {
      const c = b.rider;
      c.x = b.x;
      c.y = b.y + 0.08;
      c.top = c.y;
    }
    if (b.kind === 'crab' && !b.held && !b.in) {
      if (b.ground === 5) {
        const fell = b.y - b.top;
        if (fell > TOOFAR && b.job !== 'glider') return this.lose(b, 'far');
        if (fell > 1) this.say('plop', { x: b.x, y: b.y });
        b.top = b.y;
        b.flung = false;
        if (b.st === 'walk') {
          const tx = -b.ny,
            ty = b.nx,
            v = b.dir * WALK + (b.sx || 0);
          const want = clamp(v, -4, 4);
          const vt = b.vx * tx + b.vy * ty,
            dv = (want - vt) * 0.25;
          b.vx += dv * tx;
          b.vy += dv * ty;
        } else {
          b.vx = 0;
        }
      } else if (b.y < b.top) b.top = b.y;
    }
    if (b.y > this.H + 2 || b.x < -1.5 || b.x > this.W + 1.5) {
      if (b.kind === 'crab') this.lose(b, 'out');
      else {
        b.dead = true;
        this.say('gone', { x: b.x, y: b.y });
      }
    }
  }
  // Enough of them are out. The rest may keep walking: every one of them counts.
  check() {
    if (!this.won && this.home >= this.L.need) {
      this.won = this.t;
      this.say('won');
    }
  }
  over() {
    return this.due > 0 && this.home + this.lost >= this.due;
  }
  // Is anything still going to happen?
  still() {
    return (
      !this.things.some(
        (d) => (d.t === 'hatch' && d.left) || d.got || (d.t === 'vent' && this.power(d) && (!d.max || (d.made || 0) < d.max)),
      ) && this.bodies.every((b) => (b.held && b.held.t !== 'pipe') || (b.kind !== 'crab' && b.vx * b.vx + b.vy * b.vy < 0.02))
    );
  }
}
PARTS.step = { size: [1, 1], turns: 1, shapes: (d) => [cap(d.x + 0.05, d.y + 0.1, d.x + 0.95, d.y + 0.1)] };

// Can this part go here? Not in a rock, not in another part, and not off the edge.
export function fits(level, placed, t, x, y, but = null) {
  const taken = new Set();
  level.map.forEach((r, j) => [...r].forEach((c, i) => (c === '#' || c === 's' || c === 'x') && taken.add(i + ',' + j)));
  for (const o of level.things || []) {
    const [k, a, b, , m] = o;
    if (k === 'lifts') {
      for (const q of [a, m.x2]) for (let j = 0; j <= m.high; j++) for (let i = 0; i < 2; i++) taken.add(q + i + ',' + (b + j));
    } else for (const [i, j] of cells(k, a, b)) taken.add(i + ',' + j);
    if (m?.to) taken.add(m.to[0] + ',' + m.to[1]);
  }
  for (const o of placed) if (o !== but) for (const [i, j] of cells(o.t, o.x, o.y)) taken.add(i + ',' + j);
  return cells(t, x, y).every(([i, j]) => i >= 0 && j >= 0 && i < level.map[0].length && j < level.map.length && !taken.has(i + ',' + j));
}
export function run(level, placed, secs = 60, all = false) {
  const m = new Machine(level, placed),
    n = Math.round(secs / DT);
  for (let i = 0; i < n && !(all ? m.over() : m.won || m.due - m.lost < level.need); i++) {
    m.step();
    if (i % 60 === 0 && i > 240 && m.still()) break;
  }
  return m;
}
