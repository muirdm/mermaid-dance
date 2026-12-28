// Who Pulled the Plug? The rules of the world: moving, fighting, and everything that moves back.
// No drawing in here. It runs in fixed steps, so it plays the same on every computer, and the tests can play it too.
export const T = 48,
  DT = 1 / 120;
export const AIR = 0,
  ROCK = 1,
  LEDGE = 2,
  CORAL = 3,
  SAND = 4,
  CRACK = 5,
  DOOR = 6,
  JELLY = 7,
  BELTL = 8,
  BELTR = 9,
  SHY = 10,
  NIGHT = 11;
// Everything about how she feels to steer lives here.
export const FEEL = {
  w: 34,
  h: 82,
  run: 335,
  accel: 3900,
  stop: 4600,
  turn: 6400,
  airAccel: 3000,
  airStop: 1500,
  jump: 790,
  double: 700,
  gUp: 2200,
  gCut: 5600,
  gDown: 3150,
  gHang: 1250,
  hang: 85,
  fall: 880,
  coyote: 0.1,
  buffer: 0.14,
  corner: 15,
  step: 15,
  spin: 0.25,
  spinWait: 0.07,
  spinR: 108,
  spinTall: 0.62,
  spinUp: 42,
  float: 90,
  drop: 1090,
  poise: 0.12,
  high: 126,
  bounce: 800,
  bubbles: 3,
  bubbleWait: 0.09,
  bubbleBack: 0.9,
  swim: 385,
  swimAccel: 2700,
  swimDrag: 1500,
  kick: 520,
  leap: 930,
  hearts: 5,
  safe: 1.3,
  glow: 250,
  glowFor: 8.5,
  wobble: 0.86,
  throwUp: 1270,
  belt: 165,
  steam: 455,
};
const MUCH = [1, 1.8, 2.6, 3.3],
  DAZED = [3, 5, 6, 8]; // how much more whoever is at the end can take, and how many hits before it gets up again
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  sign = Math.sign,
  to = (v, t, d) => (v < t ? Math.min(t, v + d) : Math.max(t, v - d));
const hit = (a, b) => a.x - a.w / 2 < b.x + b.w / 2 && a.x + a.w / 2 > b.x - b.w / 2 && a.y - a.h < b.y && a.y > b.y - b.h;
export const BLANK = { l: 0, r: 0, u: 0, d: 0, jump: 0, spin: 0, shot: 0 };

export class World {
  constructor(level, { players = [{}], from = null, got = {}, seed = 11 } = {}) {
    this.L = level;
    this.W = level.W;
    this.H = level.H;
    this.g = Uint8Array.from(level.g);
    this.wet = level.wet;
    this.t = 0;
    this.events = [];
    this.things = [];
    this.shots = [];
    this.bits = [];
    this.froze = 0;
    this.boss = null;
    this.locked = null;
    this.rolls = (seed % 2147483646) + 1;
    for (let i = 0; i < 5; i++) this.rnd();
    this.solved = new Set();
    this.woke = [];
    this.night = [];
    this.miss = 0;
    this.order = [0, 1, 2, 3];
    for (let i = 3; i > 0; i--) {
      const j = Math.floor(this.rnd() * (i + 1));
      [this.order[i], this.order[j]] = [this.order[j], this.order[i]];
    }
    const z = level.tide;
    this.tide = z ? { ...z, high: false, y: z.low * T } : null;
    this.got = { pearls: new Set(got.pearls || []), chests: new Set(got.chests || []) };
    this.over = false;
    this.said = new Set();
    this.team = false;
    this.party = 1;
    this.haste = 1;
    this.era = 0;
    this.lacks = new Set();
    this.taken = new Set();
    this.spare = [];
    this.wiped = 0;
    this.jets = (level.jets || []).map((j) => ({ ...j, start: j.on }));
    this.halt = new Set(level.halt || []);
    this.lamps = [];
    this.beam = [];
    this.spawnAll();
    this.at = from ?? level.start;
    this.players = players.map((p, i) => new Player(this, p, this.at.x + i * 30, this.at.y));
  }
  rnd() {
    this.rolls = (this.rolls * 48271) % 2147483647;
    return this.rolls / 2147483647;
  }
  say(e, o = {}) {
    if (this.by !== undefined) o = { ...o, by: this.by };
    this.events.push(this.upside && o.y !== undefined && e !== 'say' ? { e, ...o, y: this.H * T - o.y } : { e, ...o });
  }
  // The Other Sea. When down turns into up, the whole world is turned over, and everything goes on falling the way it always does. The picture is drawn the right way around again.
  over1(o, h) {
    o.y = this.H * T - (o.y - h);
    if (o.y0 !== undefined) o.y0 = this.H * T - (o.y0 - h);
    if (o.vy) o.vy = -o.vy;
  }
  flip(quiet) {
    if (this.easy && !this.upside) return; // for the littlest one, down stays down
    this.upside = !this.upside;
    const turn = (a) => {
      const b = new Uint8Array(a.length);
      for (let y = 0; y < this.H; y++) b.set(a.subarray(y * this.W, (y + 1) * this.W), (this.H - 1 - y) * this.W);
      return b;
    };
    this.g = turn(this.g);
    this.wet = turn(this.wet);
    for (const o of this.things) this.over1(o, o.h);
    for (const q of this.shots) this.over1(q, q.h);
    if (this.boss) this.over1(this.boss, bossBody(this.boss).h);
    for (const p of this.players) {
      p.y = this.H * T - (p.y - FEEL.h);
      p.vy = -p.vy;
      if (p.out) {
        p.out.y = this.H * T - (p.out.y - FEEL.h);
        p.out.fy = this.H * T - (p.out.fy - FEEL.h);
      }
      if (p.next) p.next.y = this.H * T - (p.next.y - FEEL.h);
      p.on = null;
      p.ground = false;
      p.coy = 0;
      p.dbl = true;
      p.floated = false;
      p.dive = false;
      p.held = false;
    }
    if (!quiet) this.say('flip', { x: this.players[0].x, y: this.players[0].y - 40, up: this.upside });
  }
  spawnAll() {
    this.things = this.L.things
      .map((o, i) => make(this, { ...o, id: i }))
      .filter(
        (o) =>
          !(o.t === 'pearl' && (this.taken.has(o.n) || (this.got.pearls.has(o.n) && !this.lacks.has(o.n)))) &&
          !(o.kind === 'heart' && o.gone),
      );
    this.boss = null;
    this.locked = null;
    this.lamps = this.things.filter((o) => o.t === 'lamp');
    this.shine();
    if (this.party > 1) this.crowd(this.party, true);
  }
  tile(cx, cy) {
    if (cx < 0 || cx >= this.W) return ROCK;
    if (cy < 0) cy = 0;
    if (cy >= this.H) return AIR;
    const v = this.g[cy * this.W + cx];
    if (this.locked && (cx < this.locked[0] || cx > this.locked[1])) return cy < this.H ? ROCK : v;
    return v;
  }
  solid(cx, cy) {
    const v = this.tile(cx, cy);
    return (
      v === ROCK ||
      v === SAND ||
      v === CRACK ||
      v === DOOR ||
      (v >= SHY ? this.there(cx, cy, v) : v >= JELLY) ||
      (!!this.tide && this.floats(cx, cy))
    );
  }
  // Light. Shy stones are only there while light falls on them, and night stones only while it doesn't. A stone never turns up where somebody is.
  there(cx, cy, v) {
    if (this.easy) return false;
    if (this.lit(cx * T + 24, cy * T + 24) !== (v === SHY)) return false;
    for (const p of this.players)
      if (!p.out && p.x + 14 > cx * T && p.x - 14 < (cx + 1) * T && p.y > cy * T + 3 && p.y - 76 < (cy + 1) * T) return false;
    return true;
  }
  shines(o) {
    return o.beat ? (this.t + (o.at || 0)) % (o.beat[0] + o.beat[1]) < o.beat[0] : o.on;
  }
  lit(x, y) {
    for (const o of this.lamps) if (Math.abs(o.x - x) < o.r && Math.hypot(o.x - x, o.y - 60 - y) < o.r && this.shines(o)) return true;
    for (const p of this.players) if (p.glow > 0 && Math.hypot(p.x - x, p.y - 40 - y) < FEEL.glow) return true;
    for (const [x0, y0, x1, y1] of this.beam)
      if (Math.hypot(x - clamp(x, Math.min(x0, x1), Math.max(x0, x1)), y - clamp(y, Math.min(y0, y1), Math.max(y0, y1))) < 106) return true;
    return false;
  }
  // A beam goes straight on until it meets a wall. A mirror turns it around a corner.
  shine() {
    this.beam = [];
    const B = this.L.beam;
    if (!B) return;
    let [x, y] = B.from,
      [dx, dy] = B.dir,
      sx = x,
      sy = y;
    const M = this.things.filter((o) => o.t === 'mirror'),
      at = (q) => (q + 0.5) * T;
    for (let i = 0; i < 400; i++) {
      const nx = x + dx,
        ny = y + dy,
        v = ny < 0 || ny >= this.H ? ROCK : this.tile(nx, ny);
      if (v === ROCK || v === DOOR || nx < B.min) {
        this.beam.push([at(sx), at(sy), at(x) + dx * 24, at(y) + dy * 24]);
        break;
      }
      x = nx;
      y = ny;
      const m = M.find((o) => o.cx === x && o.cy === y);
      if (m) {
        this.beam.push([at(sx), at(sy), at(x), at(y)]);
        sx = x;
        sy = y;
        [dx, dy] = m.s ? [dy, dx] : [-dy, -dx];
      }
      const b = this.things.find((o) => o.t === 'bud' && o.cx === x && o.cy === y);
      if (b) {
        this.beam.push([at(sx), at(sy), at(x), at(y)]);
        if (!b.open && !this.far) {
          b.open = true;
          this.say('bloom', { x: b.x, y: b.y - 24 });
          this.solved.add('bud');
          this.unlock();
        }
        break;
      }
    }
  }
  // Steam. Some pipes are turned by valves, and some come and go by themselves.
  blows(j) {
    return j.on && (!j.beat || (this.t + (j.at || 0)) % (j.beat[0] + j.beat[1]) < j.beat[0]);
  }
  jetAt(x, y) {
    for (const j of this.jets)
      if (x > j.x0 * T - 6 && x < (j.x1 + 1) * T + 6 && y > (j.top - 1) * T && y < (j.bottom + 1) * T && this.blows(j)) return j;
    return null;
  }
  // Wind. It pushes whoever is in it, less so on firm ground. A weathercock turns it around.
  windAt(x, y) {
    let v = 0;
    for (const z of this.L.winds || [])
      if (
        x > z.x0 * T &&
        x < (z.x1 + 1) * T &&
        y > z.y0 * T &&
        y < (z.y1 + 1) * T &&
        (!z.beat || (this.t + (z.at || 0)) % (z.beat[0] + z.beat[1]) < z.beat[0])
      )
        v += z.v * (z.lane && this.halt.has(z.lane) ? -1 : 1);
    return v;
  }
  // Lightning always comes at the same moments. 0: nothing, 1: it is about to, 2: now.
  strikes(o) {
    const c = (this.t + (o.at || 0)) % (o.every || 2.6),
      e = o.every || 2.6;
    return c > e - 0.2 ? 2 : c > e - 1.05 ? 1 : 0;
  }
  ground1(x, y) {
    const c = Math.floor(x / T);
    for (let r = Math.max(0, Math.floor(y / T)); r < this.H; r++) if (this.g[r * this.W + c] === ROCK) return r * T;
    return this.H * T;
  }
  burn(p, o) {
    if (!p.out && !p.down && !p.away && Math.abs(p.x - o.x) < 32 && p.y > o.y && p.y - 76 < (o.end ??= this.ground1(o.x, o.y + 10)))
      p.hurt(sign(p.x - o.x) || -p.face);
  }
  // Stars. Once all the stars of one picture are lit at the same time, the lines between them are there for good.
  light1(o) {
    if (this.solved.has('sky' + o.k)) return;
    const was = o.on;
    o.on = true;
    if (this.far) {
      if (!was) {
        this.ask('wish', o.nid);
        this.say('wish', { x: o.x, y: o.y - 24 });
      }
      return;
    }
    o.left = o.for || 0;
    if (was) return;
    this.say('wish', { x: o.x, y: o.y - 24 });
    if (!this.things.every((q) => q.t !== 'wish' || q.k !== o.k || q.on)) return;
    if (o.k === 'boss') {
      const b = this.boss;
      if (b?.t === 'owl' && !b.done && !b.soft && !['intro', 'ouch', 'lull'].includes(b.st)) {
        b.st = 'lull';
        b.tm = 0;
        this.say('lullaby', { x: b.x, y: b.y - 80 });
      }
      return;
    }
    this.solved.add('sky' + o.k);
    this.say('sky', { x: o.x, y: o.y });
  }
  // The line that is tied to the moon. She can hang on to it and slide down.
  ropeAt(x, y) {
    for (const z of this.L.ropes || []) {
      const k = (x / T - z.x0) / (z.x1 - z.x0);
      if (k > 0.01 && k < 0.97 && Math.abs((z.y0 + (z.y1 - z.y0) * k) * T - y) < 15) return z;
    }
    return null;
  }
  // The barrels in the tide room ride up and down on the water, and they are solid wherever they are.
  floats(cx, cy) {
    const z = this.tide,
      f = z.float;
    if (cx < f.x || cx >= f.x + f.w) return false;
    const top = Math.round(z.y / T) - f.h;
    return cy >= top && cy < top + f.h;
  }
  isWet(x, y) {
    const z = this.tide;
    if (z && x > z.x0 * T && x < (z.x1 + 1) * T && y > z.y && y < z.bottom * T) return true;
    const cx = Math.floor(x / T),
      cy = Math.floor(y / T);
    return cy >= 0 && cy < this.H && cx >= 0 && cx < this.W && !!this.wet[cy * this.W + cx];
  }
  smash(cx, cy) {
    const k = this.tile(cx, cy);
    if (k !== SAND && k !== CRACK) return;
    const todo = [[cx, cy]];
    while (todo.length) {
      const [x, y] = todo.pop();
      if (this.tile(x, y) !== k || x < 0 || x >= this.W) continue;
      this.g[y * this.W + x] = AIR;
      this.say('smash', { x: x * T + 24, y: y * T + 24, k });
      todo.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
    }
  }
  goIn(o) {
    this.over = true;
    this.door = o;
    this.say('enter', { to: o.to });
  }
  // Four stone animals, asleep. Tap them in the right order and they wake up. Tap a wrong one and they all nod off again.
  tap(o) {
    if (o.t === 'bell') {
      if (o.pull > 0) return;
      o.pull = 0.5;
      this.say('ding', { x: o.x, y: o.y - 40 });
      this.flip();
      return;
    }
    if (o.t === 'plug') {
      const b = this.boss;
      if (o.fly) return;
      o.pull = 0.3;
      if (b?.t === 'under' && b.st === 'pull' && b.tm > 0.5) {
        o.fly = true;
        this.say('knock', { x: o.x, y: o.y - 20 });
      } else this.say('tock', { x: o.x, y: o.y - 20 });
      return;
    }
    if (o.t === 'knob') {
      o.s = (o.s + 1) % o.ways.length;
      o.pull = 0.3;
      this.say('mirror', { x: o.x, y: o.y - 40 });
      return;
    }
    if (o.t === 'lamp') {
      if (o.beat || o.cool > 0) return;
      o.on = o.for ? true : !o.on;
      o.left = o.for || 0;
      o.pull = 0.3;
      this.say('lamp', { x: o.x, y: o.y - 62, on: o.on });
      return;
    }
    if (o.t === 'mirror') {
      o.s = o.s ? 0 : 1;
      o.pull = 0.3;
      this.say('mirror', { x: o.x, y: o.y - 24 });
      this.shine();
      return;
    }
    if (o.t === 'light') {
      if (o.left) return;
      for (const k of o.flips) this.halt.has(k) ? this.halt.delete(k) : this.halt.add(k);
      o.pull = 0.3;
      if (o.for) o.left = o.for;
      this.say('light', { x: o.x, y: o.y - 90, stop: this.halt.has(o.flips[0]) });
      return;
    }
    if (o.t === 'valve') {
      for (const k of o.flips) for (const j of this.jets) if (j.k === k) j.on = !j.on;
      o.pull = 0.35;
      o.turned = !o.turned;
      this.say('valve', { x: o.x, y: o.y - 40 });
      return;
    }
    if (o.t === 'lever') {
      const z = this.tide;
      z.high = !z.high;
      o.pull = 0.3;
      this.say('lever', { x: o.x, y: o.y - 40, high: z.high });
      return;
    }
    if (o.t === 'mail') {
      if (this.solved.has('mail')) return;
      o.knocks = (o.knocks || 0) + 1;
      o.shake = 0.35;
      this.say('rap', { x: o.x, y: o.y - 60, n: o.knocks });
      if (o.knocks > 2) {
        this.solved.add('mail');
        this.say('appear', { x: o.x + 3 * T, y: o.y });
      }
      return;
    }
    if (this.solved.has('statues') && !this.solved.has('night')) {
      // everybody is up. Can she get them back to bed?
      if (this.night.includes(o.k)) return;
      if (this.order[3 - this.night.length] !== o.k) {
        this.night = this.order[3] === o.k ? [o.k] : [];
        if (!this.night.length) return;
      } else this.night.push(o.k);
      this.say('yawn', { x: o.x, y: o.y - 60 });
      if (this.night.length === 4) {
        this.solved.add('night');
        const c = this.things.find((q) => q.when === 'night');
        if (c) this.say('appear', { x: c.x, y: c.y });
      }
      return;
    }
    if (this.solved.has('statues') || this.woke.includes(o.k)) return;
    if (this.order[this.woke.length] !== o.k) {
      const had = this.woke.length;
      this.woke = [];
      if (had) this.miss++;
      else this.miss += 0.5;
      this.say('grumble', { x: o.x, y: o.y - 60, miss: this.miss });
      return;
    }
    this.woke.push(o.k);
    this.say('wake', { x: o.x, y: o.y - 60, n: this.woke.length });
    if (this.woke.length === 4) {
      this.solved.add('statues');
      this.unlock();
    }
  }
  unlock(quiet) {
    for (let i = 0; i < this.g.length; i++)
      if (this.g[i] === DOOR) {
        this.g[i] = AIR;
        if (!quiet) this.say('opened', { x: (i % this.W) * T + 24, y: Math.floor(i / this.W) * T + 24 });
      }
  }
  // The water takes a moment to come in or go out, and it carries whoever is standing on the barrels.
  flowTide() {
    const z = this.tide,
      to1 = (z.high ? z.top : z.low) * T;
    if (z.y === to1) return;
    const f = z.float,
      was = Math.round(z.y / T);
    z.y = to(z.y, to1, (z.high ? 275 : 330) * DT);
    const now = Math.round(z.y / T);
    if (now === was) return;
    const top = (now - f.h) * T;
    for (const p of this.players) {
      if (p.out || p.far || p.down || p.x + 17 <= f.x * T || p.x - 17 >= (f.x + f.w) * T || p.y <= top || p.y - 78 >= top + f.h * T)
        continue;
      if (p.y - top <= T + 14) {
        p.y = top;
        p.vy = Math.min(p.vy, 0);
        if (!p.clear(p.x, top)) p.x = [f.x * T + 18, (f.x + f.w) * T - 18].find((x) => p.clear(x, top)) ?? p.x;
      } else {
        p.x = f.x * T - 18;
        p.vx = Math.min(p.vx, -60);
      }
    }
  }
  // Is the littlest one here by herself? With a big sister along, she is a helper, and the world is as hard as ever.
  get easy() {
    return !this.team && !!this.players?.[0]?.easy;
  }
  // How far it is to the way out from everywhere, for somebody who can fly. Biscuit uses it to show the way.
  way1() {
    if (this.far1) return this.far1;
    const { W, H } = this,
      g = this.L.g,
      open = (x, y) => x >= 0 && x < W && y >= 0 && y < H && ![ROCK, JELLY, BELTL, BELTR].includes(g[y * W + x]),
      free = (x, y) => open(x, y) && (y < 1 || open(x, y - 1)),
      D = new Int32Array(W * H).fill(-1),
      o = this.L.things.find((q) => q.t === 'gate');
    if (!o) return (this.far1 = D);
    const line = [[[Math.floor(o.x / T), Math.floor((o.y - 4) / T)]]];
    D[line[0][0][1] * W + line[0][0][0]] = 0;
    // Where there is little room over her head, it counts as further, so that the way goes through the middle of things.
    for (let d = 0; d < line.length; d++)
      for (const [x, y] of line[d] || []) {
        if (D[y * W + x] !== d) continue;
        for (const [a, b] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const X = x + a,
            Y = y + b,
            i = Y * W + X;
          if (!free(X, Y)) continue;
          const c = d + (Y > 1 && !open(X, Y - 2) ? 5 : 1);
          if (D[i] < 0 || c < D[i]) {
            D[i] = c;
            (line[c] ||= []).push([X, Y]);
          }
        }
      }
    return (this.far1 = D);
  }
  lead(p, steps = 5) {
    const D = this.way1(),
      W = this.W;
    let x = Math.floor(p.x / T),
      y = Math.floor((p.y - 6) / T),
      d = D[y * W + x] ?? -1;
    if (d < 0)
      for (const [a, b] of [
        [0, -1],
        [1, 0],
        [-1, 0],
        [0, 1],
      ])
        if ((D[(y + b) * W + x + a] ?? -1) >= 0) {
          x += a;
          y += b;
          d = D[y * W + x];
          break;
        }
    if (d < 0) return null;
    const far = d;
    for (let k = 0; k < steps && d > 0; k++) {
      let q = null,
        m = d;
      for (const [a, b] of [
        [1, 0],
        [-1, 0],
        [0, -1],
        [0, 1],
      ]) {
        const e = D[(y + b) * W + x + a] ?? -1;
        if (e >= 0 && e < m) {
          m = e;
          q = [a, b];
        }
      }
      if (!q) break;
      x += q[0];
      y += q[1];
      d = m;
    }
    return { x: (x + 0.5) * T, y: (y + 0.75) * T, far };
  }
  nearest(x, y) {
    let b = null,
      d = 1e9;
    for (const p of this.players) {
      if (p.out || p.down || p.away) continue;
      const q = Math.hypot(p.x - x, p.y - y);
      if (q < d) {
        d = q;
        b = p;
      }
    }
    return [b || this.players[0], d];
  }

  step(inputs) {
    const cold = this.team && this.froze > 0;
    if (cold) this.froze -= DT;
    else if (this.froze > 0) {
      this.froze -= DT;
      for (let i = 0; i < this.players.length; i++) this.players[i].listen(inputs[i] || BLANK);
      return;
    }
    this.t += DT;
    if (this.tide) this.flowTide();
    for (const o of this.things)
      if (o.t === 'lift') lift(this, o);
      else if (o.t === 'cloud') cloud(this, o);
      else if (o.t === 'stamp') stamp(this, o);
      else if (o.t === 'pan') pan(this, o);
      else if (o.t === 'cab') cab(this, o);
      else if (o.t === 'bus') bus(this, o);
    this.players.forEach((p, i) => (p.far ? p.drag() : cold ? p.listen(inputs[i] || BLANK) : p.step(inputs[i] || BLANK)));
    if (this.team) this.together();
    for (const o of this.things)
      if (o.daze > 0) {
        o.daze -= DT;
        if (o.daze < 0.3) o.wobble = 0;
      } else if (!o.dead && ACT[o.t]) ACT[o.t](this, o);
    if (this.boss) bossStep(this, this.boss);
    this.shotStep();
    this.things = this.things.filter((o) => !o.dead);
    this.talk1();
  }
  talk1() {
    for (const m of this.L.marks) {
      const p = this.players[0];
      if (
        !this.said.has(m.id) &&
        p.x > m.x &&
        p.x < m.x + (m.w || 200) &&
        Math.abs((this.upside ? this.H * T - p.y + 80 : p.y) - m.y) < (m.h || 400)
      ) {
        this.said.add(m.id);
        this.say('say', m);
      }
    }
  }
  /* ---------- together ---------- */
  // Up to four play in one world. One computer runs it (this class), and the others show it (Echo, in share.js) and send word of what their own mermaid did.
  ask() {
    /* only an Echo has somebody to ask */
  }
  bat() {
    return false;
  }
  catch1(o) {
    o.bub = 5;
    o.vx = 0;
    o.vy = 0;
  }
  guard(q) {
    if (!q.far) {
      q.shield = 7;
      this.say('shield', { x: q.x, y: q.y - 40 });
    } else this.lend?.(q);
  }
  // Shells and pearls fly to everybody's mermaid. If all of them are in bubbles, they start again from the clam.
  together() {
    this.helpers();
    for (const p of this.players)
      if (p.far && !p.down && !p.away && !p.out)
        for (const o of this.things)
          if (o.grab && !o.pull && !o.dead && Math.abs(o.x - p.x) < 150 && Math.hypot(o.x - p.x, o.y - 20 - (p.y - 40)) < p.magnet)
            o.pull = p;
    const here = this.players.filter((p) => !p.away);
    if (here.length && here.every((p) => p.down)) {
      if ((this.wiped += DT) > 0.9) this.back(null);
    } else this.wiped = 0;
    if (this.spare.length && (this.tick1 = (this.tick1 || 0) + 1) % 60 === 0) this.fillIn();
  }
  // In front of an audience, whoever is at the end brings friends as well.
  helpers() {
    const b = this.boss;
    if (!b || b.done || b.st === 'intro' || this.party < 2) return;
    this.help = (this.help || 0) + DT;
    if (this.help < 11 - this.party * 1.4) return;
    this.help = 0;
    if (this.things.filter((o) => o.called && !o.dead).length >= this.party - 1) return;
    const [a, z] = this.locked,
      x = (a + 2 + this.rnd() * (z - a - 4)) * T,
      dark = !!this.L.look?.dark;
    if (this.players.some((p) => Math.abs(p.x - x) < 150)) return;
    this.things.push(
      make(this, {
        t: dark ? 'shade' : 'crab',
        id: 970,
        called: true,
        tough: this.party > 2 ? 1 : 0,
        x,
        y: (this.L.boss.y || 0) - (dark ? 150 : 460),
        face: this.rnd() < 0.5 ? 1 : -1,
        speed: 90,
      }),
    );
    this.say('drop', { x, y: this.L.boss.y - 300 });
  }
  // Whoever lives at the end goes for one of them after another, so nobody can hide behind her friends.
  prey(b) {
    const [n, d] = this.nearest(b.x, b.y);
    if (this.players.length < 2) return [n, d];
    const ok = (p) => p && !p.gone && !p.out && !p.down && !p.away;
    if (!ok(b.prey) || (b.st !== b.was && this.t - (b.since || 0) > 2.2)) {
      const all = this.players.filter(ok),
        rest = all.filter((p) => p !== b.prey),
        from = rest.length ? rest : all;
      b.prey = from[Math.floor(this.rnd() * from.length)] || n;
      b.since = this.t;
    }
    b.was = b.st;
    return [b.prey, Math.hypot(b.prey.x - b.x, b.prey.y - b.y)];
  }
  // With more of them, some of what is thrown goes to the others as well.
  volley(p, f) {
    f(p);
    const rest = this.players.filter((q) => q !== p && !q.out && !q.down && !q.away);
    for (let i = 0; i < Math.floor(this.party / 2) && rest.length; i++) f(rest.splice(Math.floor(this.rnd() * rest.length), 1)[0]);
  }
  // The fence goes up, and everybody is inside it, wherever they were.
  wakeUp(x, y) {
    this.boss = bossMake(this);
    this.locked = this.L.boss.wall;
    this.gather = [Math.round(x), Math.round(y)];
    this.say('boss', { name: this.boss.name });
    if (this.team) this.fetch();
  }
  fetch() {
    const L = this.locked,
      G = this.gather;
    if (!L || !G) return;
    for (const p of this.players) {
      if (p.far) continue;
      const inside = (x) => x > L[0] * T + 20 && x < (L[1] + 1) * T - 20;
      if (!inside(p.home.x)) {
        p.home = { x: G[0], y: G[1], fl: !!this.upside };
        p.homes = { [+!!this.upside]: p.home };
      }
      if (!inside(p.x) || (p.out && !inside(p.out.x))) {
        p.tube = null;
        if (p.down) {
          p.x = G[0];
          p.y = G[1] - 150;
        } else p.send(G[0], G[1]);
      }
    }
  }
  fresh(o) {
    return make(this, { ...o, id: 800 });
  }
  hitFoe(o, dir, hard) {
    beat(this, o, dir, hard);
  }
  hitTheBoss(n, x, y, any) {
    return hurtBoss(this, n, x, y, any);
  }
  // A clam also pops the bubble of anybody who is waiting in one.
  free(o) {
    for (const p of this.players)
      if (p.down && !p.far) {
        p.x = o.x;
        p.y = o.y - 60;
        p.rise(o.x, o.y);
      }
  }
  sendBack(s, X, who) {
    s.ours = true;
    const b = this.boss,
      d = b && !b.done ? sign(b.x - X) || who.face : s.from && !s.from.dead ? sign(s.from.x - X) || who.face : sign(s.x - X) || who.face;
    s.vx = d * 760;
    s.home = !!b;
    s.vy = b ? 0 : s.from && !s.from.dead ? (s.from.y - 20 - s.y) / Math.max(0.1, Math.abs(s.from.x - s.x) / 760) : 0;
    s.g = 0;
    s.age = 0;
    this.froze = 0.04;
    this.say('knock', { x: s.x, y: s.y });
  }
  // The way out is open for one of them, and so for all of them.
  gatherAt(o) {
    for (const p of this.players)
      if (!p.far && (Math.abs(p.x - o.x) > 760 || Math.abs(p.y - o.y) > 230)) {
        p.tube = null;
        p.down = 0;
        p.send(o.x - 150, o.y);
      }
  }

  /* ---------- more of them, and tougher ones ---------- */
  // How many are playing decides who else turns up. The same friends always meet the same crowd: nothing here is rolled.
  crowd(n, afresh = false) {
    const was = this.party;
    this.party = n;
    this.haste = [1, 0.92, 0.86, 0.8][n - 1];
    if (afresh) this.met = new Set();
    this.met ||= new Set();
    const rank = (k) => ((k * 7919 + 131) % 97) / 97;
    if (this.boss && was !== n && !this.boss.done) {
      const b = this.boss,
        m = MUCH[n - 1];
      const base = b.base || CLAUDE.hp;
      b.hp = Math.max(1, Math.round((b.hp / b.full) * base * m));
      b.full = Math.round(base * m);
      b.much = m;
    }
    for (const o of this.things)
      if (o.foe && !o.dead && !o.called) {
        if (o.extra && o.extra >= n) {
          o.dead = true;
          this.met.delete(o.key);
          this.say('pop', { x: o.x, y: o.y - o.h / 2, kind: 'bubble' });
          continue;
        }
        const k = rank(o.id),
          tough = o.huge ? n : n < 2 ? 0 : n === 2 ? +(k < 0.45) : n === 3 ? (k < 0.75) + (k < 0.25) : 1 + (k < 0.5);
        o.tough = afresh || o.whole !== false ? tough : Math.min(o.tough || 0, tough);
        if (o.speed || o.t === 'crab') o.speed = (o.speed0 ||= o.speed || 72) * (1 + 0.13 * (n - 1));
      }
    this.spare = n < 2 ? [] : extras(this.L).filter((e) => e.extra < n && !this.met.has(e.key));
    this.fillIn();
  }
  // Nobody turns up right in front of somebody.
  fillIn() {
    this.spare = this.spare.filter((e) => {
      if (!this.upside === !!e.up1 || this.players.some((p) => Math.abs(p.x - e.x) < 760 && Math.abs(p.y - e.y) < 900) || this.beaten)
        return true;
      this.met.add(e.key);
      const o = make(this, { ...e });
      o.tough = e.huge ? this.party : this.party > 2 || e.id % 2 ? 1 : 0;
      if (e.huge) {
        o.w *= 1.7;
        o.h *= 1.7;
        o.heavy = true;
      }
      if (o.t === 'crab') o.speed = (o.speed0 = e.huge ? 58 : 72) * (1 + 0.13 * (this.party - 1));
      this.things.push(o);
      return false;
    });
  }
  shotStep() {
    for (const s of this.shots) {
      s.age += DT;
      if (s.kind === 'bubble') {
        s.vx = to(s.vx, 0, 620 * DT);
        s.vy -= 90 * DT;
        if (s.age > 0.85) s.dead = true;
      } else {
        s.vy += (s.g || 0) * DT;
      }
      if (s.home && this.boss && !this.boss.done) {
        const q = bossBody(this.boss),
          d = q.x - s.x,
          dy = q.y - q.h / 2 - (s.y - s.h / 2);
        s.vx = (sign(d) || 1) * 760;
        s.vy = clamp(dy / Math.max(0.06, Math.abs(d) / 760), -900, 900);
      }
      s.x += s.vx * DT;
      s.y += s.vy * DT;
      const cx = Math.floor(s.x / T),
        cy = Math.floor((s.y - s.h / 2) / T);
      if (this.solid(cx, cy)) {
        s.dead = true;
        if (s.show) continue;
        if (s.kind !== 'bubble' && s.ours) this.smash(cx, cy);
      }
      if (s.dead) {
        this.say('pop', { x: s.x, y: s.y - s.h / 2, kind: s.kind });
        continue;
      }
      if (s.age > 6) {
        s.dead = true;
        continue;
      }
      if (s.show) continue;
      if (s.kind === 'bubble' && this.team && s.age > 0.04)
        for (const q of this.players)
          if (q !== s.from && !q.down && !q.away && !q.out && hit(s, q.box())) {
            this.guard(q);
            s.dead = true;
            this.say('pop', { x: s.x, y: s.y - s.h / 2, kind: s.kind });
            break;
          }
      if (s.dead) continue;
      if (s.kind === 'bubble') {
        for (const o of this.things)
          if (o.foe && !o.dead && !o.bub && hit(s, o)) {
            s.dead = true;
            const st = o.st;
            if (o.heavy) this.say('clink', { x: s.x, y: s.y });
            else {
              this.catch1(o);
              this.say('caught', { x: o.x, y: o.y - o.h / 2, n: this.things.filter((q) => q.bub && !q.dead).length, t: o.t, st });
            }
            break;
          }
        if (!s.dead && this.boss && bossHit(this, s)) s.dead = true;
      } else if (s.ours) {
        for (const o of this.things)
          if (o.foe && !o.dead && hit(s, o)) {
            beat(this, o, sign(s.vx));
            s.dead = true;
            break;
          }
        if (!s.dead && this.boss && hit(s, bossBody(this.boss))) {
          s.dead = true;
          if (!s.feather) hurtBoss(this, 1, s.x, s.y, true);
        }
      } else if (!s.mine)
        for (const p of this.players)
          if (!p.out && hit(s, p.box())) {
            if (p.hurt(sign(s.vx) || 1)) s.dead = true;
          }
    }
    this.shots = this.shots.filter((s) => !s.dead);
  }
  // Nobody has lives to run out of. She floats back in a bubble, good as new.
  back(p) {
    if (this.team && this.players.some((q) => q !== p && !q.down && !q.away)) return p.sink();
    this.era++;
    this.wiped = 0;
    const was = this.boss;
    for (const j of this.jets) j.on = j.start;
    if (this.upside) this.flip(true);
    this.spawnAll();
    this.shots = [];
    this.g = Uint8Array.from(this.L.g);
    if (this.solved.has('statues')) this.unlock(true);
    else this.woke = [];
    if (this.L.beam) {
      if (this.solved.has('bud')) this.unlock(true);
      this.shine();
    }
    if (this.tide) {
      this.tide.high = false;
      this.tide.y = this.tide.low * T;
    }
    if (this.at.fl) this.flip(true);
    for (const q of this.players)
      if (!q.far && (q === p || this.team)) {
        q.down = 0;
        q.send(this.at.x, this.at.y, true);
      }
    this.say('again');
    if (was) {
      this.tries = (this.tries || 0) + 1;
      this.say('calm');
    }
  }
}

export class Player {
  constructor(w, { hearts = FEEL.hearts, magnet = 46, clip = FEEL.bubbles, bouncy = 1, reach = FEEL.spinR, easy = false } = {}, x, y) {
    Object.assign(this, {
      easy,
      carried: false,
      bonk: 0,
      clip,
      bouncy,
      reach,
      w,
      x,
      y,
      vx: 0,
      vy: 0,
      face: 1,
      max: hearts,
      hearts,
      magnet,
      ground: false,
      on: null,
      coy: 0,
      buf: 0,
      dbl: true,
      held: false,
      was: { ...BLANK },
      spin: 0,
      spinWait: 0,
      spinBuf: 0,
      shotBuf: 0,
      spins: 0,
      floated: false,
      dive: false,
      poise: 0,
      downBuf: 0,
      ammo: clip,
      back: 0,
      shotWait: 0,
      safe: 0,
      glow: 0,
      tube: null,
      wet: false,
      shells: 0,
      home: { x, y },
      out: null,
      state: 'idle',
      air: 0,
      drop: 0,
      stun: 0,
      run: 0,
      land: 0,
      look: 0,
      seat: 0,
      far: false,
      down: 0,
      away: false,
      shield: 0,
      inside: 0,
      homes: {},
    });
  }
  box() {
    return { x: this.x, y: this.y, w: FEEL.w - 6, h: FEEL.h - 10 };
  }
  listen(i) {
    if (i.jump && !this.was.jump) this.buf = FEEL.buffer;
    if (i.spin && !this.was.spin) this.spinBuf = 0.12;
    this.was = { ...i };
  }
  send(x, y, whole) {
    this.zip = null;
    this.out = { x, y, t: 0, fx: this.x, fy: this.y, len: clamp(Math.hypot(x - this.x, y - this.y) / 1100, 0.55, 1.5), whole };
    this.vx = this.vy = 0;
    this.spin = 0;
    this.dive = false;
    this.w.say('float', { x: this.x, y: this.y });
  }
  hurt(dir = 1, pit = false) {
    if (this.easy) {
      if (this.far || this.out || this.away || (!pit && (this.safe > 0 || this.w.over))) return false;
      this.w.say('boop', { x: this.x, y: this.y - 40 });
      if (pit) {
        this.ashore();
        return true;
      }
      this.safe = 0.9;
      this.vx = dir * 200;
      this.vy = -240;
      this.ground = false;
      this.on = null;
      return true;
    }
    if (this.far || this.out || this.down || this.away || (!pit && (this.safe > 0 || this.w.over))) return false;
    if (this.shield && !pit) {
      this.shield = 0;
      this.safe = FEEL.safe;
      this.w.say('unshield', { x: this.x, y: this.y - 40 });
      return true;
    }
    this.hearts--;
    this.w.say('ouch', { x: this.x, y: this.y - 40, left: this.hearts });
    this.w.froze = 0.09;
    if (this.hearts <= 0) {
      this.w.back(this);
      return true;
    }
    if (pit) {
      this.ashore();
      return true;
    }
    this.zip = null;
    this.safe = FEEL.safe;
    this.vx = dir * 260;
    this.vy = -330;
    this.stun = 0.16;
    this.dive = false;
    this.ground = false;
    this.on = null;
    return true;
  }
  // Back to where she last stood. In the Other Sea that may be on the other side. Alone, the world turns over for her. With friends, it is easier to go to one of them.
  ashore() {
    const w = this.w;
    let h = this.home;
    if (!!h.fl !== !!w.upside) {
      const q = w.team && (this.homes[+!!w.upside] || w.players.find((f) => f !== this && !f.down && !f.away && f.ground));
      if (q) h = q;
      else if (w.far) {
        w.flip();
        h = { x: h.x, y: w.H * T - (h.y - FEEL.h) };
      } else w.flip(true);
    }
    this.send(h.x, h.y);
  }
  // Coral hurts. But nobody should have to sit in a pit of it and wait for the end: if the walls are too high to jump, or it gets her twice, a bubble lifts her out.
  prick(x, y) {
    if (this.easy) return;
    const w = this.w,
      wall = (d) => {
        let q = x,
          n = 0;
        while (!w.solid(q, y) && n++ < 60) q += d;
        if (n > 60 || q < 0 || q >= w.W) return 0;
        let h = 0;
        while (y - h > 0 && w.solid(q, y - h)) h++;
        return h;
      };
    this.pricks = (this.pricks || 0) + 1;
    const lift = !this.wet && !this.shield && (this.pricks > 1 || (wall(-1) > 5 && wall(1) > 5));
    if (lift) this.pricks = 0;
    this.hurt(-this.face, lift);
  }
  // Out of hearts, but not alone: she floats about in a bubble until a friend pops it.
  sink() {
    this.zip = null;
    this.down = DT;
    this.hearts = 0;
    this.out = this.tube = this.on = null;
    this.spin = 0;
    this.dive = false;
    this.shield = 0;
    this.vx = this.vy = 0;
    this.w.say('sunk', { x: this.x, y: this.y - 40 });
  }
  adrift(i) {
    const w = this.w,
      up = w.players.filter((q) => q !== this && !q.down && !q.away && !q.out),
      q = up.sort((a, b) => Math.hypot(a.x - this.x, a.y - this.y) - Math.hypot(b.x - this.x, b.y - this.y))[0];
    this.down += DT;
    this.state = 'float';
    let vx = ((i.r ? 1 : 0) - (i.l ? 1 : 0)) * 260,
      vy = ((i.d ? 1 : 0) - (i.u || i.jump ? 1 : 0)) * 260;
    if (vx) this.face = sign(vx);
    if (q) {
      const dx = q.x - this.x,
        dy = q.y - 30 - this.y,
        d = Math.hypot(dx, dy) || 1,
        v = d > 900 ? 620 : 85;
      vx += (dx / d) * v;
      vy += (dy / d) * v;
      if (this.down > 1.2 && (d < 74 || (q.spin && d < FEEL.spinR + 24))) return this.rise(q.x, q.y);
    }
    this.vx = to(this.vx, vx, 900 * DT);
    this.vy = to(this.vy, vy, 900 * DT);
    const a = w.locked ? (w.locked[0] + 0.5) * T : T,
      b = w.locked ? (w.locked[1] + 0.5) * T : (w.W - 1) * T;
    this.x = clamp(this.x + this.vx * DT, a, b);
    this.y = clamp(this.y + this.vy * DT, 60, w.H * T - 20);
  }
  rise(x, y) {
    this.down = 0;
    this.hearts = Math.min(3, this.max);
    this.safe = 2;
    if (!this.clear(this.x, this.y)) {
      this.x = x;
      this.y = y;
    }
    this.vx = 0;
    this.vy = -420;
    this.held = this.dbl = true;
    this.w.say('freed', { x: this.x, y: this.y - 40 });
  }
  // Somebody else's mermaid. Her own computer moves her, and this one only shows it.
  drag() {
    const n = this.next;
    if (n) {
      const k = Math.min(1, DT / Math.max(DT, n.t));
      this.x += (n.x - this.x) * k;
      this.y += (n.y - this.y) * k;
      n.t = Math.max(0, n.t - DT);
    }
    this.spin = Math.max(0, this.spin - DT);
    this.land = Math.max(0, this.land - DT);
    this.run += Math.abs(this.vx) * DT;
    if (this.poise) this.poise = Math.max(0, this.poise - DT);
    if (this.safe) this.safe = Math.max(0, this.safe - DT);
  }
  step(i) {
    const w = this.w,
      F = FEEL;
    if (this.down) {
      if (w.over) this.rise(this.x, this.y);
      else return this.adrift(i);
    }
    if (this.away && !this.out && !this.tube && !w.over) {
      this.vx = this.vy = 0;
      this.spin = 0;
      this.state = 'float';
      this.was = { ...i };
      return;
    }
    if (w.over && w.door) {
      i = this.enter(w.door);
      if (!i) return;
    }
    const press = {
      jump: i.jump && !this.was.jump,
      spin: i.spin && !this.was.spin,
      shot: i.shot && !this.was.shot,
      d: i.d && !this.was.d,
      u: i.u && !this.was.u,
    };
    this.was = { ...i };
    if (press.jump) this.buf = F.buffer;
    if (press.spin) this.spinBuf = 0.12;
    if (press.shot) this.shotBuf = 0.12;
    if (this.out) {
      const o = this.out;
      o.t += DT / o.len;
      const k = o.t * o.t * (3 - 2 * o.t);
      this.x = o.fx + (o.x - o.fx) * k;
      this.y = o.fy + (o.y - o.fy) * k - Math.sin(Math.PI * Math.min(1, o.t)) * 60;
      this.state = 'float';
      if (o.t >= 1) {
        this.x = o.x;
        this.y = o.y;
        this.out = null;
        this.safe = F.safe;
        if (o.whole) this.hearts = this.max;
        w.say('pop', { x: this.x, y: this.y - 40, kind: 'big' });
      }
      return;
    }
    if (this.tube) {
      this.ride();
      return;
    }
    if (this.zip) return this.slide(i, press);
    for (const k of ['buf', 'spinBuf', 'shotBuf', 'spinWait', 'shotWait', 'safe', 'drop', 'stun', 'land', 'glow'])
      this[k] = Math.max(0, this[k] - DT);
    if (this.ammo < this.clip && (this.back += DT) > F.bubbleBack) {
      this.back = 0;
      this.ammo++;
    }
    let dir = this.stun ? 0 : (i.r ? 1 : 0) - (i.l ? 1 : 0),
      up = (i.d ? 1 : 0) - (i.u ? 1 : 0);
    if (dir && !this.spin) this.face = dir;
    const wasWet = this.wet;
    this.wet = w.isWet(this.x, this.y - 40);
    if (this.wet !== wasWet) {
      w.say('splash', { x: this.x, y: this.y - 30, big: Math.abs(this.vy) > 300 });
      if (this.wet) {
        this.vy *= 0.45;
        this.dive = false;
        this.dbl = true;
      } else if (this.vy < 0 && (i.jump || i.u)) {
        this.vy = -F.leap;
        this.dbl = true;
      }
    }
    if (!this.wet && !this.easy) {
      const v = w.windAt(this.x, this.y - 40),
        nx = this.x + v * (this.ground ? 0.62 : 1) * DT;
      if (v && this.clear(nx, this.y)) this.x = nx;
    }
    const flow = this.flow(),
      jet = this.wet || this.dive ? null : w.jetAt(this.x, this.y - 30);
    if (this.wet) this.swim(dir, this.easy && i.jump ? -1 : up, flow);
    else this.walk(dir, i, flow);
    if (jet) {
      if (this.y > (jet.top + 0.4) * T) {
        if (this.vy > -F.steam) this.vy = Math.max(-F.steam, this.vy - 6400 * DT);
      } else if (this.vy > 40) this.vy = 40;
      this.coy = F.coyote;
      this.dbl = true;
      this.floated = false;
      this.ground = false;
      this.on = null;
    }
    // the spin: all the way around at once, hitting from the very first moment, and it never slows her down
    if (this.spinBuf && !this.spin && !this.spinWait && !this.stun) {
      this.spinBuf = 0;
      this.dive = false;
      this.spin = F.spin;
      this.spins++;
      w.say('spin', { x: this.x, y: this.y - 42, p: this });
      if (!this.ground && !this.wet && !this.floated) {
        this.floated = true;
        this.vy = Math.min(this.vy, -F.float);
      }
    }
    // Down, pressed in the air, drops her like a stone. It has to be a fresh press, so letting herself down through a ledge doesn't count.
    // Down: only from high up (nearly the top of a full jump). She stops in the air for a moment first, and then she goes.
    this.downBuf = this.ground ? 0 : press.d ? 0.16 : Math.max(0, this.downBuf - DT);
    if (this.ground || this.wet || !this.dive) this.poise = 0;
    if (this.downBuf && !this.ground && !this.wet && !this.dive && !this.stun && this.above() >= F.high) {
      this.dive = true;
      this.downBuf = 0;
      this.poise = F.poise;
      this.spin = 0;
      w.say('dive', { x: this.x, y: this.y });
    }
    if (this.dive && this.poise) {
      this.poise = Math.max(0, this.poise - DT);
      this.vx *= 0.86;
      this.vy = this.poise ? -45 : F.drop;
    }
    if (this.spin) {
      this.spin = Math.max(0, this.spin - DT);
      this.whirl();
      if (!this.spin) this.spinWait = F.spinWait;
    }
    if (this.shield) this.shield = Math.max(0, this.shield - DT);
    if (press.shot && !this.ammo) w.say('empty', { x: this.x + this.face * 30, y: this.y - 34 });
    if (this.shotBuf && !this.shotWait && this.ammo > 0 && !this.stun) {
      this.shotBuf = 0;
      this.back = 0;
      this.ammo--;
      this.shotWait = F.bubbleWait;
      const s = i.u && !dir && !this.wet;
      const b = {
        kind: 'bubble',
        ours: true,
        from: this,
        x: this.x + (s ? 0 : this.face * 30),
        y: this.y - 30,
        w: 34,
        h: 34,
        vx: s ? 0 : this.face * 560 + this.vx * 0.35,
        vy: s ? -560 : 0,
        age: 0,
      };
      w.shots.push(b);
      w.say('blow', { x: this.x, y: this.y, bx: b.x, by1: b.y, vx: b.vx, vy: b.vy });
    }
    this.unzip = Math.max(0, (this.unzip || 0) - DT);
    if (w.L.ropes && !this.ground && !this.wet && !this.easy && !this.unzip && !this.dive && !i.d && this.vy > -260 && !this.stun) {
      const z = w.ropeAt(this.x, this.y - 88);
      if (z) {
        this.zip = z;
        this.zipV = 190;
        this.spin = 0;
        this.zip.id ??= 1;
        w.say('zip', { x: this.x, y: this.y - 88 });
        return;
      }
    }
    if (this.easy) this.helped(i);
    this.move();
    this.touch();
    if (!this.out && !this.stun && !w.over) {
      const o = this.on?.t === 'pipe' ? this.on : null;
      if (o && i.d) {
        this.into(o);
        return;
      }
      if (dir && (this.ground || this.wet)) {
        const s = w.things.find(
          (q) =>
            q.t === 'pipe' &&
            q.face !== 'u' &&
            (q.face === 'l' ? 1 : -1) === dir &&
            Math.abs(q.x - this.x) < 34 &&
            this.y <= q.y + 6 &&
            this.y > q.y - 50,
        );
        if (s) {
          this.into(s);
          return;
        }
      }
    }
    if (press.u && this.ground && !w.over) {
      const o = this.doorway();
      if (o) w.goIn(o);
    }
    if (this.y > w.H * T + 60) this.hurt(1, true);
    if (this.ground && !this.on && !this.stun) {
      const c = Math.floor(this.x / T),
        r = Math.floor((this.y + 4) / T);
      if ([c - 1, c, c + 1].every((q) => w.tile(q, r) === ROCK && w.tile(q, r - 1) !== CORAL)) {
        this.pricks = 0;
        this.home = { x: this.x, y: this.y, fl: !!w.upside };
      }
      if (w.team) this.homes[+!!w.upside] = this.home;
    }
    this.run += Math.abs(this.vx) * DT;
    this.state = this.dive
      ? 'dive'
      : this.stun
        ? 'hurt'
        : this.wet
          ? 'swim'
          : !this.ground
            ? this.vy < -60
              ? 'up'
              : this.vy < 190
                ? 'top'
                : 'down'
            : Math.abs(this.vx) > 30
              ? 'run'
              : 'idle';
  }
  // For the littlest one. Nothing can hurt her, and Biscuit carries her for as long as she holds the button (or pushes the stick up). Whatever is in the way opens by itself.
  helped(i) {
    const w = this.w;
    this.bonk = Math.max(0, this.bonk - DT);
    this.hearts = this.max;
    this.carried = !this.wet && !this.ground && !!(i.jump || i.u) && !this.stun && this.vy > -340;
    if (this.carried) {
      if (this.airy === undefined || (this.beat1 = (this.beat1 || 0) + 1) % 8 === 0) {
        const c = Math.floor(this.x / T),
          r = Math.floor((this.y - 30) / T);
        const q = w.lead(this, 3);
        this.airy =
          this.above() > 340 &&
          !(q && q.y < this.y + 4) &&
          ![1, 2, 3, 4].some((k) => w.solid(c + this.face * k, r) || w.solid(c + this.face * k, r + 2));
      }
      this.vy = to(this.vy, this.airy ? 0 : -300, 5200 * DT);
      this.dbl = true;
    } else if (this.ground) this.airy = undefined;
    if (this.carried) {
      /* up she goes */
    } else if (!this.wet && !this.dive) this.vy = Math.min(this.vy, 330);
    if (this.y < 110 && this.vy < 0) this.vy = 0;
    if (w.L.look?.dark) this.glow = Math.max(this.glow, 1);
    if (!w.easy || w.over || (this.tick = (this.tick || 0) + 1) % 10) return;
    const c = Math.floor(this.x / T),
      r = Math.floor((this.y - 40) / T);
    for (let x = c - 3; x <= c + 3; x++)
      for (let y = r - 3; y <= r + 3; y++) {
        const k = w.tile(x, y);
        if (k === DOOR) return w.unlock();
        if ((k === SAND || k === CRACK) && Math.abs(x - c) < 2 && Math.abs(y - r) < 3) return w.smash(x, y);
      }
  }
  // Into a pipe, around all of its corners, and out of the other end like a cork.
  into(o) {
    const w = this.w,
      pts = [[o.x, o.y - (o.face === 'u' ? 40 : 30)]];
    let id = o.tube;
    for (let k = 0; k < 9 && id; k++) {
      const c = w.L.tubes[id];
      for (const [x, y] of c.pts) pts.push([(x + 0.5) * T, (y + 0.5) * T]);
      const j = c.to.startsWith('J') ? w.things.find((q) => q.t === 'knob' && q.jid === c.to) : null;
      if (!j) {
        this.outAt = w.things.find((q) => q.t === 'spitter' && q.name === c.to);
        break;
      }
      id = j.ways[j.s];
    }
    if (this.outAt) pts.push([this.outAt.x, this.outAt.y - 30]);
    this.tube = { pts, i: 0, t: 0 };
    this.vx = this.vy = 0;
    this.spin = 0;
    this.dive = false;
    this.on = null;
    this.ground = false;
    this.wet = false;
    w.say('slurp', { x: o.x, y: o.y });
  }
  ride() {
    const q = this.tube,
      w = this.w;
    let step = 1050 * DT;
    while (step > 0 && q.i < q.pts.length - 1) {
      const [x0, y0] = q.pts[q.i],
        [x1, y1] = q.pts[q.i + 1],
        d = Math.hypot(x1 - x0, y1 - y0) || 0.01;
      if (q.t + step < d) {
        q.t += step;
        step = 0;
      } else {
        step -= d - q.t;
        q.t = 0;
        q.i++;
        w.say('clonk', { x: x1, y: y1 });
      }
      if (q.i < q.pts.length - 1) {
        const [a, b] = q.pts[q.i],
          [c, e] = q.pts[q.i + 1],
          l = Math.hypot(c - a, e - b) || 1;
        this.x = a + ((c - a) * q.t) / l;
        this.y = b + ((e - b) * q.t) / l + 30;
      }
    }
    this.state = 'tube';
    if (q.i < q.pts.length - 1) return;
    const o = this.outAt;
    this.tube = null;
    this.outAt = null;
    this.downBuf = this.buf = 0;
    const f = o?.face || 'u',
      v = o?.power || 1;
    this.dbl = true;
    this.floated = false;
    this.held = true;
    this.safe = Math.max(this.safe, 0.5);
    if (f === 'u') {
      this.y = o.y - 62;
      this.vy = -900 * v;
      this.flung = true;
    } else if (f === 'd') {
      this.y = o.y + 100;
      this.vy = 60;
    } else {
      const d = f === 'r' ? 1 : -1;
      this.x = o.x + d * 52;
      this.y = o.y - 4;
      this.vx = d * 640 * v;
      this.vy = -620;
      this.face = d;
      this.shotOut = 3;
      this.flung = true;
    }
    w.say('spat', { x: this.x, y: this.y - 30, up: f === 'u' });
  }
  slide(i, press) {
    const w = this.w,
      z = this.zip,
      d = sign(z.x1 - z.x0),
      dx = (z.x1 - z.x0) * T,
      dy = (z.y1 - z.y0) * T,
      len = Math.hypot(dx, dy);
    this.zipV = Math.min(540, this.zipV + 520 * DT);
    const nx = this.x + (dx / len) * this.zipV * DT,
      k = (nx / T - z.x0) / (z.x1 - z.x0),
      ny = (z.y0 + (z.y1 - z.y0) * k) * T + 88;
    this.state = 'top';
    this.face = d;
    this.vx = (dx / len) * this.zipV;
    this.vy = (dy / len) * this.zipV;
    if (this.safe) this.safe = Math.max(0, this.safe - DT);
    this.land = 0;
    this.ground = false;
    this.on = null;
    if (press.jump || press.d || k > 0.97 || this.stun || !this.clear(nx, ny)) {
      this.zip = null;
      this.unzip = 0.35;
      this.dbl = true;
      this.floated = false;
      this.buf = 0;
      if (press.jump || k > 0.97) {
        this.vy = press.jump ? -640 : -420;
        this.held = true;
        this.flung = !press.jump;
      } else this.vy = 0;
      return;
    }
    this.x = nx;
    this.y = ny;
    this.touch();
  }
  // How far it is to whatever is under her.
  above() {
    const w = this.w,
      a = Math.floor((this.x - FEEL.w / 2 + 2) / T),
      b = Math.floor((this.x + FEEL.w / 2 - 2) / T);
    for (let r = Math.max(0, Math.ceil(this.y / T - 0.02)); r < w.H; r++)
      for (let c = a; c <= b; c++) if (w.solid(c, r) || w.tile(c, r) === LEDGE) return r * T - this.y;
    return 9999;
  }
  doorway() {
    return this.w.things.find((o) => o.t === 'way' && Math.abs(o.x - this.x) < 66 && Math.abs(o.y - this.y) < 40);
  }
  // Past the last door she walks in by herself.
  enter(o) {
    const d = o.x - this.x;
    if (Math.abs(d) > 9 || !this.ground) return { ...BLANK, l: d < -9 ? 1 : 0, r: d > 9 ? 1 : 0 };
    const w = this.w;
    this.x += d * 0.1;
    this.vx = 0;
    this.state = 'idle';
    this.inside += DT;
    w.inside = this.inside;
    if (this.inside > (o.to ? 0.7 : 0.95) && !w.shut) {
      w.shut = true;
      w.say('shut', { x: o.x, y: o.y });
    }
    return null;
  }
  flow() {
    if (this.easy) return null;
    for (const z of this.w.L.flows)
      if (
        !(z.lane && this.w.halt.has(z.lane)) &&
        !(z.beat && (this.w.t + (z.at || 0)) % (z.beat[0] + z.beat[1]) > z.beat[0]) &&
        this.x > z.x &&
        this.x < z.x + z.w &&
        this.y - 40 > z.y &&
        this.y - 40 < z.y + z.h
      )
        return z;
    return null;
  }
  walk(dir, i, flow) {
    const F = FEEL,
      w = this.w;
    if (this.ground) {
      this.coy = F.coyote;
      this.dbl = true;
      this.floated = false;
    } else this.coy = Math.max(0, this.coy - DT);
    const goal = dir * F.run,
      a = this.ground ? (!dir ? F.stop : sign(this.vx) === -dir ? F.turn : F.accel) : dir ? F.airAccel : F.airStop;
    this.shotOut = this.ground || this.wet ? 0 : Math.max(0, (this.shotOut || 0) - DT);
    if (!this.stun && !(this.shotOut && sign(this.vx) === (dir || sign(this.vx)))) this.vx = to(this.vx, goal, a * DT);
    if (this.buf && !this.stun) {
      if (i.d && this.ground && this.onLedge) {
        this.drop = 0.16;
        this.buf = 0;
        this.ground = false;
        this.coy = 0;
        this.y += 2;
      } else if (this.coy > 0) {
        this.vy = -F.jump;
        this.held = true;
        this.buf = 0;
        this.coy = 0;
        if (this.on) this.vx += this.on.vx * 0.6;
        this.ground = false;
        this.on = null;
        this.dive = false;
        w.say('jump', { x: this.x, y: this.y });
      } else if (this.dbl && this.vy > -F.double && this.buf > F.buffer - 0.02) {
        this.vy = -F.double;
        this.held = true;
        this.buf = 0;
        this.dbl = false;
        this.dive = false;
        if (dir) this.vx = dir * Math.max(F.run * 0.8, Math.abs(this.vx));
        w.say('double', { x: this.x, y: this.y });
      }
    }
    if (this.vy >= 0) this.flung = false;
    if (!i.jump && !i.u && !this.flung) this.held = false;
    const up = this.vy < 0,
      m = w.L.light || 1,
      g =
        (this.dive
          ? 0
          : up && !this.held
            ? F.gCut * (m < 1 ? 0.6 : 1)
            : Math.abs(this.vy) < F.hang && this.held
              ? F.gHang
              : up
                ? F.gUp
                : F.gDown) * m;
    this.vy = Math.min(this.dive ? F.drop : m < 1 ? 470 : F.fall, this.vy + g * DT);
  }
  swim(dir, up, flow) {
    const F = FEEL;
    this.coy = 0;
    this.floated = false;
    this.ground = false;
    const n = dir && up ? 0.75 : 1;
    this.vx = to(this.vx, dir * F.swim * n, (dir ? F.swimAccel : F.swimDrag) * DT);
    this.vy = to(this.vy, up * F.swim * n + (up ? 0 : 26), (up ? F.swimAccel : F.swimDrag) * DT);
    if (this.buf) {
      this.buf = 0;
      this.held = true;
      this.vy = Math.min(this.vy, up > 0 ? F.kick : -F.kick);
      if (dir) this.vx = dir * F.swim * 1.25;
      this.w.say('kick', { x: this.x, y: this.y });
    }
    if (flow?.carry) {
      const nx = this.x + flow.carry * DT;
      if (this.clear(nx, this.y)) this.x = nx;
    } else if (flow) {
      const was = this.vx;
      this.vx += flow.vx * DT;
      this.vy += (flow.vy || 0) * DT;
      if (flow.strong) {
        const s = sign(flow.vx),
          deep = s < 0 ? this.x - flow.x : flow.x + flow.w - this.x;
        this.vx = was;
        if (!dir) this.vx = to(this.vx, s * 240, 2600 * DT);
        const lim = 400 - deep * 2.9;
        if (this.vx * -s > lim) this.vx = -s * Math.max(lim, -420);
      }
    }
  }
  move() {
    const w = this.w,
      F = FEEL,
      hw = F.w / 2;
    if (this.on) {
      const nx = this.x + this.on.vx * DT;
      if (this.on.t !== 'cab' || this.clear(nx, this.y)) this.x = nx;
      if (this.ground) this.y = deck(this.on);
    }
    if (this.ground && !this.on) {
      const k = w.tile(Math.floor(this.x / T), Math.floor((this.y + 4) / T)),
        d = k === BELTL ? -1 : k === BELTR ? 1 : 0;
      if (d && this.clear(this.x + d * F.belt * DT, this.y)) this.x += d * F.belt * DT;
    }
    let nx = this.x + this.vx * DT;
    const s = sign(this.vx),
      r0 = Math.floor((this.y - F.h + 2) / T),
      r1 = Math.floor((this.y - 1) / T);
    if (s) {
      const c = Math.floor((nx + s * hw) / T);
      let wall = null;
      for (let r = r0; r <= r1; r++)
        if (w.solid(c, r)) {
          wall = r;
          break;
        }
      if (wall !== null) {
        const top = wall * T;
        if (wall === r1 && r1 > r0 && this.y - top <= F.step && this.vy >= 0 && !this.wet && this.clear(nx, top)) {
          this.y = top;
          this.vy = 0;
        } else {
          nx = s > 0 ? c * T - hw - 0.01 : (c + 1) * T + hw + 0.01;
          this.vx = 0;
        }
      }
    }
    this.x = nx;
    const old = this.y,
      was = this.ground,
      fell = this.vy;
    let ny = this.y + this.vy * DT;
    this.ground = false;
    const on = this.on;
    this.on = null;
    this.onLedge = false;
    if (this.vy < 0) {
      const r = Math.floor((ny - F.h) / T),
        a = Math.floor((this.x - hw + 1) / T),
        b = Math.floor((this.x + hw - 1) / T);
      if (w.solid(a, r) || w.solid(b, r)) {
        let ok = false;
        for (let k = 1; k <= F.corner && !ok; k++)
          for (const q of [k, -k])
            if (
              !w.solid(Math.floor((this.x + q - hw + 1) / T), r) &&
              !w.solid(Math.floor((this.x + q + hw - 1) / T), r) &&
              this.clear(this.x + q, this.y)
            ) {
              this.x += q;
              ok = true;
              break;
            }
        if (!ok) {
          ny = (r + 1) * T + F.h + 0.01;
          this.vy = 0;
        }
      }
    } else {
      const r = Math.floor((ny + 0.5) / T),
        a = Math.floor((this.x - hw + 1) / T),
        b = Math.floor((this.x + hw - 1) / T);
      let floor = false;
      for (let c = a; c <= b; c++) {
        const k = w.tile(c, r);
        if (w.solid(c, r)) floor = true;
        else if (k === LEDGE && old <= r * T + 1 && !this.drop && !this.wet) {
          floor = true;
          this.onLedge = true;
        }
      }
      if (floor && !this.wet && w.tile(Math.floor(this.x / T), r) === JELLY && (this.dive || this.vy > 300)) {
        const v = this.vy,
          big = this.dive;
        this.y = r * T;
        this.up(big ? F.throwUp : Math.max(430, Math.min(860, v * F.wobble)) + (this.was.jump ? 120 : 0));
        this.flung = big;
        if (!big) this.held = !!this.was.jump;
        w.say('wobble', { x: this.x, y: this.y, big, v });
        return;
      }
      if (floor) {
        if (this.dive)
          for (let c = a; c <= b; c++)
            if (w.tile(c, r) === CRACK) {
              w.smash(c, r);
              floor = false;
            }
      }
      if (floor) {
        ny = r * T;
        this.vy = 0;
        this.ground = true;
      }
      if (!this.wet && !this.drop)
        for (const o of w.things)
          if (
            (o.t === 'lift' ||
              (o.t === 'cloud' && !o.gone) ||
              (o.t === 'span' && w.solved.has('sky' + o.k)) ||
              o.t === 'stamp' ||
              o.t === 'pan' ||
              o.t === 'cab' ||
              (o.t === 'bus' && w.halt.has(o.lane)) ||
              (o.t === 'pipe' && o.face === 'u')) &&
            old <= deck(o) - o.dy + 6 &&
            ny >= deck(o) - 1 &&
            Math.abs(this.x - o.x) < o.w / 2 + hw - 4 &&
            !(this.ground && ny < deck(o))
          ) {
            ny = deck(o);
            this.vy = 0;
            this.ground = true;
            this.on = o;
          }
      if (this.ground && !was) {
        this.land = 0.12;
        w.say(this.dive ? 'thud' : 'land', { x: this.x, y: ny, v: fell });
        if (this.dive) this.quake(ny);
        this.dive = false;
        if (this.wet) this.ground = false;
      }
    }
    this.y = ny;
    if (!this.ground && was && this.vy >= 0 && !this.wet && this.vy < 30) this.vy = 0;
  }
  clear(x, y) {
    const F = FEEL,
      w = this.w,
      a = Math.floor((x - F.w / 2 + 1) / T),
      b = Math.floor((x + F.w / 2 - 1) / T),
      r0 = Math.floor((y - F.h + 2) / T),
      r1 = Math.floor((y - 1) / T);
    for (let r = r0; r <= r1; r++) for (let c = a; c <= b; c++) if (w.solid(c, r)) return false;
    return true;
  }
  quake(y) {
    let n = 0;
    for (const o of this.w.things)
      if (o.foe && !o.dead && Math.abs(o.x - this.x) < 105 && Math.abs(o.y - y) < 60) {
        beat(this.w, o, sign(o.x - this.x) || 1);
        n++;
      }
    if (n) this.w.say('flat', { n });
  }

  whirl() {
    const w = this.w,
      F = FEEL,
      X = this.x,
      Y = this.y - F.spinUp,
      near = (o, r = this.reach) => {
        const cx = clamp(X, o.x - o.w / 2, o.x + o.w / 2),
          cy = clamp(Y, o.y - o.h, o.y);
        return Math.hypot(cx - X, (cy - Y) / F.spinTall) < r;
      };
    for (const o of w.things)
      if (o.foe && !o.dead && o.spun !== this.spins && near(o)) {
        o.spun = this.spins;
        beat(w, o, sign(o.x - X) || this.face);
      }
    for (const o of w.things)
      if (
        (o.t === 'statue' ||
          o.t === 'lever' ||
          o.t === 'mail' ||
          o.t === 'valve' ||
          o.t === 'light' ||
          o.t === 'lamp' ||
          o.t === 'mirror' ||
          o.t === 'knob' ||
          o.t === 'bell' ||
          o.t === 'plug') &&
        o.spun !== this.spins &&
        near(o)
      ) {
        o.spun = this.spins;
        w.tap(o);
      }
    for (const s of w.shots) if (!s.ours && near(s) && !w.bat(s, X)) w.sendBack(s, X, this);
    const cy = Math.floor(Y / T);
    for (let c = Math.floor((X - this.reach + 12) / T); c <= Math.floor((X + this.reach - 12) / T); c++)
      for (const r of [cy - 1, cy, cy + 1]) if (w.tile(c, r) === SAND) w.smash(c, r);
    if (w.boss && this.bossSpin !== this.spins && near(bossBody(w.boss))) {
      this.bossSpin = this.spins;
      if (!hurtBoss(w, 1, X + sign(w.boss.x - X) * 60, Y, w.easy) && !w.boss.done && !w.boss.soft) {
        this.vx = -sign(w.boss.x - X) * 300;
      }
    }
  }
  up(v = FEEL.bounce) {
    this.vy = -v;
    this.held = true;
    this.dbl = true;
    this.floated = false;
    this.dive = false;
    this.ground = false;
    this.on = null;
  }
  touch() {
    const w = this.w,
      b = this.box();
    if (!this.wet || true) {
      const a = Math.floor((this.x - 11) / T),
        c = Math.floor((this.x + 11) / T);
      for (let q = a; q <= c; q++)
        for (const r of [Math.floor((this.y - 6) / T), Math.floor((this.y - 60) / T)])
          if (w.tile(q, r) === CORAL && this.y > r * T + 16) {
            if (this.safe <= 0) this.prick(q, r);
            break;
          }
    }
    for (const o of w.things) {
      if (o.dead || !hit(b, o)) {
        if (!o.dead && o.grab && !this.out && Math.hypot(o.x - this.x, o.y - 20 - (this.y - 40)) < this.magnet) o.pull = this;
        continue;
      }
      if (o.grab) {
        if (!w.far) o.pull ||= this;
        continue;
      }
      if (o.t === 'spark') {
        if (!o.gone) {
          o.gone = 0.01;
          w.ask('spark', o.nid);
          this.glow = FEEL.glowFor;
          w.say('spark', { x: o.x, y: o.y - 20 });
        }
        continue;
      }
      if (o.t === 'shade' && o.small > 0.4) continue;
      if (o.t === 'wish') {
        w.light1(o);
        continue;
      }
      if (o.t === 'sheep') {
        if (this.vy > 40 && this.y - this.vy * DT * 3 < o.y - o.h * 0.4) {
          this.up(1190);
          this.flung = true;
          o.squish = 0.3;
          w.say('baa', { x: o.x, y: o.y });
        }
        continue;
      }
      if (o.foe && this.easy) {
        if (o.daze > 0 || o.bub) continue;
        if (!w.team) {
          beat(w, o, sign(o.x - this.x) || this.face, true);
          this.vy = Math.min(this.vy, -260);
        } else if (!o.heavy) {
          w.catch1(o);
          w.say('caught', { x: o.x, y: o.y - o.h / 2, n: 1, t: o.t, st: o.st });
        }
        continue;
      }
      if (o.foe) {
        if (o.daze > 0) continue;
        const above = this.vy > 40 && this.y - this.vy * DT * 3 < o.y - o.h * 0.45;
        if (o.bub) {
          if (above) {
            this.up(930);
            beat(w, o, 0);
            w.say('boing', { x: this.x, y: this.y, t: o.t, bub: true });
          }
          continue;
        }
        if (above && !o.spiky) {
          this.up((this.was.jump ? FEEL.bounce + 60 : FEEL.bounce - 170) * this.bouncy);
          beat(w, o, 0);
          w.say('boing', { x: this.x, y: this.y, t: o.t, st: o.st });
        } else if (!this.spin && this.hurt(sign(this.x - o.x) || -this.face)) return;
        continue;
      }
      if (o.t === 'sponge' && this.vy > 0 && this.y - this.vy * DT * 3 < o.y - o.h + 14) {
        this.up(o.up || 1120);
        o.squish = 0.3;
        w.say('sponge', { x: o.x, y: o.y });
      }
      if (o.t === 'clam' && !o.open) {
        w.ask('clam', o.nid, Math.round(this.x), Math.round(this.y));
        for (const c of w.things) if (c.t === 'clam') c.open = false;
        o.open = true;
        w.at = w.upside ? { x: o.x, y: this.y, fl: true } : { x: o.x, y: o.y };
        this.hearts = this.max;
        w.free(o);
        w.say('saved', { x: o.x, y: o.y - 40 });
      }
      if (o.t === 'chest' && !o.open && (!o.when || w.solved.has(o.when)) && (!o.wet || w.isWet(o.x, o.y - 20))) {
        o.open = true;
        w.got.chests.add(o.gives);
        w.ask('chest', o.nid);
        w.say('chest', { x: o.x, y: o.y - 40, gives: o.gives });
      }
      if (o.t === 'gate' && !w.over && !w.boss) {
        w.over = true;
        w.door = o;
        w.ask('gate', o.nid);
        w.say('finish');
        w.gatherAt(o);
      }
    }
    // Somebody's head is a fine thing to jump off, for whoever holds the button down.
    if (w.team && this.vy > 60 && this.was.jump && !this.wet)
      for (const q of w.players)
        if (
          q !== this &&
          !q.down &&
          !q.away &&
          !q.out &&
          !q.tube &&
          Math.abs(q.x - this.x) < 30 &&
          this.y > q.y - 84 &&
          this.y - this.vy * DT * 3 < q.y - 60
        ) {
          this.up(930);
          w.say('boing', { x: this.x, y: this.y, t: 'friend' });
          break;
        }
    const k = w.boss;
    if (k && !k.done) {
      const q = bossBody(k);
      if (this.easy && hit(b, q)) {
        if (!this.bonk) {
          this.bonk = 0.55;
          const d = sign(this.x - k.x) || -this.face;
          this.vx = d * 260;
          this.vy = -420;
          this.ground = false;
          this.on = null;
          if (w.easy) hurtBoss(w, 1, this.x, this.y - 40, true);
          else w.say('boop', { x: this.x, y: this.y - 40 });
        }
      } else if (hit(b, q)) {
        const above = this.vy > 40 && this.y - this.vy * DT * 3 < q.y - q.h * 0.5;
        if (above) {
          this.up(k.t === 'gary' && !k.soft ? 900 : this.was.jump ? 820 : 640);
          this.vx = sign(this.x - k.x || 1) * 240;
          w.say('stomp', { x: this.x, y: this.y });
          hurtBoss(w, 1, this.x, this.y);
        } else if (!k.soft && !this.spin && k.st !== 'puddle' && !k.calm && this.hurt(sign(this.x - k.x) || 1)) return;
        else if (k.soft) this.x += sign(this.x - k.x || 1) * 1.5;
      }
    }
    if (!w.boss && w.L.boss && !w.beaten && this.x > w.L.boss.wake && !this.out) w.wakeUp(this.x, this.y);
  }
}

/* ---------- everybody else ---------- */
const SIZE = {
  crab: [52, 40],
  urchin: [50, 46],
  gull: [66, 40],
  barnacle: [48, 52],
  puffer: [54, 50],
  shell: [26, 26],
  pearl: [38, 38],
  heart: [34, 34],
  clam: [64, 40],
  chest: [60, 46],
  sponge: [84, 44],
  lift: [120, 20],
  gate: [70, 170],
  npc: [70, 90],
  statue: [70, 84],
  lever: [44, 62],
  mail: [56, 90],
  way: [130, 170],
  valve: [54, 70],
  stamp: [138, 60],
  pan: [150, 20],
  bucket: [180, 96],
  spout: [80, 60],
  blob: [54, 46],
  cab: [128, 34],
  bus: [134, 70],
  light: [48, 110],
  dart: [84, 34],
  lamp: [52, 96],
  mirror: [54, 54],
  bud: [54, 54],
  spark: [40, 40],
  shade: [58, 54],
  pipe: [92, 58],
  spitter: [92, 58],
  knob: [48, 70],
  leak: [40, 30],
  bell: [54, 78],
  plug: [84, 54],
  veil: [24, 480],
  moon: [56, 42],
  sign: [60, 60],
  cloud: [140, 26],
  bolt: [120, 56],
  sheep: [78, 50],
  zap: [70, 20],
  wish: [54, 54],
  span: [96, 18],
  dozer: [62, 54],
  hopper: [58, 50],
  tug: [40, 40],
};
const FOES = {
  crab: {},
  urchin: { spiky: true },
  gull: {},
  barnacle: { still: true },
  puffer: { spiky: true },
  blob: {},
  dart: {},
  shade: {},
  moon: {},
  sheep: {},
  dozer: {},
  hopper: {},
};
function make(w, o) {
  const [ww, hh] = SIZE[o.t] || [40, 40];
  return {
    nid: (w.nid = (w.nid || 0) + 1),
    vx: 0,
    vy: 0,
    age: (o.id * 0.37) % 3,
    face: -1,
    w: o.w || ww,
    h: hh,
    hp: 1,
    x0: o.x,
    y0: o.y,
    dy: 0,
    ...(FOES[o.t] ? { foe: true, ...FOES[o.t] } : {}),
    grab: o.t === 'shell' || o.t === 'pearl' || o.t === 'heart',
    ...o,
    open: o.t === 'chest' && w.got.chests.has(o.gives),
    ...(o.up === true ? { y: o.y + (o.h || hh), y0: o.y + (o.h || hh) } : {}),
  };
}
export function beat(w, o, dir, hard) {
  if (o.t === 'sheep') return shoo(w, o, dir);
  if (o.dead) return;
  if (w.far) return w.strike(o, dir, hard);
  if (o.tough > 0 && !o.bub && !hard) {
    o.tough--;
    o.whole = false;
    o.daze = 0.55;
    o.wobble = 1;
    o.vx = 0;
    if (dir && o.t === 'crab') o.face = dir;
    w.froze = Math.max(w.froze, 0.045);
    w.say('clang', { x: o.x, y: o.y - o.h, dir });
    return;
  }
  o.dead = true;
  w.froze = Math.max(w.froze, 0.045);
  w.say('beat', { x: o.x, y: o.y - o.h / 2, t: o.t, dir });
  const n = o.t === 'crab' || o.t === 'urchin' ? 2 : 3;
  for (let i = 0; i < n; i++)
    w.things.push(
      make(w, {
        t: 'shell',
        id: 900 + i,
        x: o.x,
        y: o.y - 10,
        vx: (i - (n - 1) / 2) * 130 + dir * 90,
        vy: -360 - w.rnd() * 130,
        loose: 0.35,
      }),
    );
}
function lift(w, o) {
  o.age += DT;
  const k = o.age * (o.speed || 1),
    px = o.x,
    py = o.y;
  if (o.ring) {
    const a = w.t * (o.speed || 1) + (o.at || 0);
    o.x = o.x0 + Math.cos(a) * o.ring;
    o.y = o.y0 + Math.sin(a) * o.ring;
  } else {
    o.x = o.x0 + Math.sin(k) * (o.dx || 0);
    o.y = o.y0 + Math.sin(k) * (o.up || 0);
  }
  o.vx = (o.x - px) / DT;
  o.dy = o.y - py;
}
const grabbed = (w, o) => {
  o.age += DT;
  if (o.loose) {
    o.loose = Math.max(0, o.loose - DT);
  }
  if (o.vx || o.vy || o.fell) {
    o.fell = true;
    o.vy = Math.min(700, o.vy + 1500 * DT);
    o.x += o.vx * DT;
    o.y += o.vy * DT;
    const c = Math.floor(o.x / T),
      r = Math.floor((o.y + 2) / T);
    if (o.vy > 0 && (w.solid(c, r) || w.tile(c, r) === LEDGE)) {
      o.y = r * T - 2;
      o.vy *= -0.45;
      o.vx *= 0.7;
      if (Math.abs(o.vy) < 60) o.vy = 0;
    }
    if (w.solid(Math.floor((o.x + sign(o.vx) * 13) / T), Math.floor((o.y - 13) / T))) o.vx *= -0.6;
    if (o.y > w.H * T + 80) o.dead = true;
  }
  if (o.pull && (o.pull.gone || o.pull.down)) o.pull = null;
  if (o.pull && !o.loose) {
    const p = o.pull,
      dx = p.x - o.x,
      dy = p.y - 40 - (o.y - 13),
      d = Math.hypot(dx, dy) || 1;
    o.sp = (o.sp || 260) + 2600 * DT;
    o.x += (dx / d) * o.sp * DT;
    o.y += (dy / d) * o.sp * DT;
    o.vx = o.vy = 0;
    o.fell = false;
    if (d < 26) {
      o.dead = true;
      if (o.t === 'shell') p.shells++;
      if (o.t === 'heart') p.hearts = Math.min(p.max, p.hearts + 1);
      if (o.t === 'pearl') {
        w.got.pearls.add(o.n);
        w.lacks.delete(o.n);
        w.taken.add(o.n);
      }
      w.say('got', { t: o.t, x: o.x, y: o.y, n: o.n, seat: p.seat });
    }
  }
};
const drift = (w, o) => {
  if (!o.bub) return false;
  o.bub -= DT;
  o.y -= 24 * DT;
  o.x += Math.sin(o.bub * 3) * 0.12;
  if (w.solid(Math.floor(o.x / T), Math.floor((o.y - o.h) / T))) o.y += 24 * DT;
  if (o.bub <= 0) {
    o.bub = 0;
    w.say('pop', { x: o.x, y: o.y - o.h / 2, kind: 'bubble' });
  }
  return true;
};
const falls = (w, o) => {
  o.vy = Math.min(800, o.vy + 2200 * DT);
  const ny = o.y + o.vy * DT,
    c = Math.floor(o.x / T),
    r = Math.floor((ny + 0.5) / T);
  if (o.vy >= 0 && (w.solid(c, r) || (w.tile(c, r) === LEDGE && o.y <= r * T + 1))) {
    o.y = r * T;
    o.vy = 0;
    return true;
  }
  o.y = ny;
  if (o.y > w.H * T + 100) o.dead = true;
  return false;
};
const ACT = {
  shell: grabbed,
  pearl: grabbed,
  heart: grabbed,
  crab(w, o) {
    o.age += DT;
    if (drift(w, o)) return;
    if (falls(w, o)) {
      const v = o.speed || 72;
      o.vx = o.face * v;
      const nx = o.x + o.vx * DT,
        c = Math.floor((nx + o.face * 24) / T),
        r = Math.floor((o.y - 5) / T);
      if (w.solid(c, r) || (!w.solid(c, r + 1) && w.tile(c, r + 1) !== LEDGE) || w.tile(c, r) === CORAL) o.face *= -1;
      else o.x = nx;
    }
  },
  urchin(w, o) {
    o.age += DT;
    if (drift(w, o)) return;
    if (o.roll) {
      if (falls(w, o)) {
        const nx = o.x + o.face * o.roll * DT,
          c = Math.floor((nx + o.face * 24) / T),
          r = Math.floor((o.y - 5) / T);
        if (w.solid(c, r) || (!w.solid(c, r + 1) && w.tile(c, r + 1) !== LEDGE)) o.face *= -1;
        else {
          o.x = nx;
          o.turn = (o.turn || 0) + (o.face * o.roll * DT) / 24;
        }
      }
    }
  },
  puffer(w, o) {
    o.age += DT;
    if (drift(w, o)) return;
    o.y = o.y0 + Math.sin(o.age * 1.6) * (o.up || 46);
    o.x = o.x0 + Math.cos(o.age * 0.8) * (o.dx || 0);
    const [, d] = w.nearest(o.x, o.y - 20);
    o.big = to(o.big || 0, d < 170 ? 1 : 0, 3 * DT);
  },
  // Watches, squawks, then swoops along a curve. The squawk is the warning.
  gull(w, o) {
    o.age += DT;
    if (drift(w, o)) {
      o.st = 'back';
      return;
    }
    const [p, d] = w.nearest(o.x, o.y);
    o.st ||= 'wait';
    o.tm = (o.tm || 0) + DT;
    if (o.st === 'wait') {
      o.y = o.y0 + Math.sin(o.age * 2) * 8;
      o.face = sign(p.x - o.x) || -1;
      if (Math.abs(p.x - o.x) < 340 && p.y > o.y && p.y - o.y < 460 && o.tm > 1.1 && !p.out) {
        o.st = 'tell';
        o.tm = 0;
        w.say('squawk', { x: o.x, y: o.y });
      }
    } else if (o.st === 'tell') {
      o.y -= 26 * DT;
      if (o.tm > 0.5) {
        o.st = 'swoop';
        o.tm = 0;
        o.sx = o.x;
        o.sy = o.y;
        o.ex = p.x + (p.x - o.x);
        o.ey = p.y - 34;
      }
    } else if (o.st === 'swoop') {
      const k = o.tm / 1.15;
      o.x = o.sx + (o.ex - o.sx) * k;
      o.y = o.sy + (o.ey - o.sy) * Math.sin(Math.PI * Math.min(1, k));
      if (k >= 1) {
        o.st = 'back';
        o.tm = 0;
      }
    } else {
      const dx = o.x0 - o.x,
        dy = o.y0 - o.y,
        q = Math.hypot(dx, dy);
      if (q < 8) {
        o.st = 'wait';
        o.tm = 0;
      } else {
        o.face = sign(dx) || 1;
        o.x += (dx / q) * 190 * DT;
        o.y += (dy / q) * 190 * DT;
      }
    }
  },
  // Spits a pebble at her. A good spin sends it straight back.
  barnacle(w, o) {
    o.age += DT;
    if (o.bub) {
      o.bub -= DT;
      if (o.bub <= 0) o.bub = 0;
      return;
    }
    const [p, d] = w.nearest(o.x, o.y);
    o.tm = (o.tm ?? 0.6) + DT;
    o.face = sign(p.x - o.x) || -1;
    if (d < 560 && Math.abs(p.y - o.y) < 170) {
      if (o.tm > 1.75 && !o.tell) {
        o.tell = true;
        w.say('gulp', { x: o.x, y: o.y });
      }
      if (o.tm > 2.15) {
        o.tm = 0;
        o.tell = false;
        const s = o.side ? o.side : o.face;
        w.shots.push({ kind: 'pebble', from: o, x: o.x + s * 26, y: o.y - 22, w: 22, h: 22, vx: s * 265, vy: 0, age: 0 });
        w.say('spit', { x: o.x, y: o.y });
      }
    } else {
      o.tm = Math.min(o.tm, 1.2);
      o.tell = false;
    }
  },
  mail(w, o) {
    o.shake = Math.max(0, (o.shake || 0) - DT);
  },
  valve(w, o) {
    o.pull = Math.max(0, (o.pull || 0) - DT);
  },
  stamp() {},
  pan() {},
  lever(w, o) {
    o.pull = Math.max(0, (o.pull || 0) - DT);
  },
  sponge(w, o) {
    o.squish = Math.max(0, (o.squish || 0) - DT);
  },
  chest(w, o) {
    o.age += DT;
  },
  clam(w, o) {
    o.age += DT;
  },
  npc(w, o) {
    o.age += DT;
  },
};

/* ---------- Claude: a very large hermit crab who lives in a rowboat ---------- */
export const CLAUDE = { hp: 12, w: 190, h: 150 };
export const bossBody = (b) =>
  b.t === 'gary'
    ? garyBody(b)
    : b.t === 'eel'
      ? { x: b.x, y: b.y, w: 440, h: 60 }
      : b.t === 'angler'
        ? { x: b.x, y: b.y - (b.hop || 0), w: 170, h: 130 }
        : b.t === 'under'
          ? { x: b.x, y: b.y, w: 150, h: 150 }
          : b.t === 'storm'
            ? { x: b.x, y: b.y, w: b.soft ? 220 : 190, h: b.soft ? 96 : 124 }
            : b.t === 'owl'
              ? { x: b.x, y: b.y, w: b.soft ? 180 : 140, h: b.soft ? 104 : 120 }
              : b.t === 'hook'
                ? { x: b.x, y: b.y, w: b.soft ? 140 : 84, h: 128 }
                : b.t === 'hair'
                  ? { x: b.x, y: b.up ? b.y + 40 + 120 * b.rise : b.y, w: 150, h: 130 * b.rise + 2 }
                  : {
                      x: b.x,
                      y: b.y - (b.hop || 0),
                      w: b.st === 'roll' ? 128 : b.st === 'tuck' ? 160 : CLAUDE.w,
                      h: b.st === 'roll' ? 92 : b.st === 'tuck' ? 118 : CLAUDE.h,
                    };
const bossMake = (w) => {
  const b = bossMake1(w);
  if (w.easy) {
    b.hp = b.full = 6;
    b.much = 0.5;
    return b;
  }
  b.much = MUCH[w.party - 1];
  b.base = b.t === 'owl' ? 9 : CLAUDE.hp;
  b.hp = b.full = Math.round(b.base * b.much);
  return b;
};
function bossMake1(w) {
  const B = w.L.boss;
  if (B.kind === 'owl')
    return {
      name: 'Hoot',
      t: 'owl',
      x: B.x,
      y: B.y - 290,
      face: -1,
      hp: CLAUDE.hp,
      st: 'intro',
      tm: 0,
      part: 0,
      soft: false,
      taken: 0,
      n: 0,
      flash: 0,
      hop: 0,
      vx: 0,
      wait: 0.7,
      calm: true,
    };
  if (B.kind === 'hook')
    return {
      name: 'Wendell',
      t: 'hook',
      x: B.x,
      y: B.y - 330,
      face: -1,
      hp: CLAUDE.hp,
      st: 'intro',
      tm: 0,
      part: 0,
      soft: false,
      taken: 0,
      n: 0,
      flash: 0,
      hop: 0,
      vx: 0,
      wait: 0.8,
      calm: true,
    };
  if (B.kind === 'storm')
    return {
      name: 'Grumble',
      t: 'storm',
      x: B.x,
      y: B.y - 250,
      face: -1,
      hp: CLAUDE.hp,
      st: 'intro',
      tm: 0,
      part: 0,
      soft: false,
      taken: 0,
      n: 0,
      flash: 0,
      hop: 0,
      vx: 0,
      swell: 0,
      wait: 0.7,
      calm: true,
    };
  if (B.kind === 'under')
    return {
      name: 'The Undertow',
      t: 'under',
      x: B.x,
      y: B.mid * T + 75,
      face: -1,
      hp: CLAUDE.hp,
      st: 'intro',
      tm: 0,
      part: 0,
      soft: false,
      taken: 0,
      n: 0,
      flash: 0,
      hop: 0,
      vx: 0,
      wait: 0.8,
      calm: true,
    };
  if (B.kind === 'hair')
    return {
      name: 'Hairold',
      t: 'hair',
      x: B.x,
      y: B.y,
      face: -1,
      hp: CLAUDE.hp,
      st: 'intro',
      tm: 0,
      part: 0,
      soft: false,
      taken: 0,
      n: 0,
      flash: 0,
      hop: 0,
      vx: 0,
      rise: 0,
      left: 0,
      pipe: 1,
      fake: -1,
      calm: true,
    };
  if (B.kind === 'angler')
    return {
      name: 'Bernard',
      t: 'angler',
      x: B.x,
      y: B.y - 190,
      face: -1,
      hp: CLAUDE.hp,
      st: 'intro',
      tm: 0,
      part: 0,
      soft: false,
      taken: 0,
      n: 0,
      flash: 0,
      hop: 0,
      vx: 0,
      full: 0,
      wait: 1.2,
    };
  if (B.kind === 'eel')
    return {
      name: 'The 8:15',
      t: 'eel',
      x: (B.wall[1] + 1) * T + 260,
      y: B.y,
      face: -1,
      hp: CLAUDE.hp,
      st: 'intro',
      tm: 0,
      part: 0,
      soft: false,
      taken: 0,
      n: 0,
      row: 0,
      flash: 0,
      hop: 0,
      vx: 0,
      left: 0,
    };
  if (B.kind === 'gary')
    return {
      name: 'Gary',
      t: 'gary',
      x: B.x,
      y: B.y,
      face: -1,
      hp: CLAUDE.hp,
      st: 'intro',
      tm: 0,
      part: 0,
      soft: false,
      taken: 0,
      n: 0,
      wait: 0.9,
      flash: 0,
      hop: 0,
      vx: 0,
    };
  return {
    name: 'Claude',
    t: 'claude',
    x: B.x,
    y: B.y,
    face: -1,
    hp: CLAUDE.hp,
    st: 'intro',
    tm: 0,
    part: 0,
    soft: false,
    taken: 0,
    n: 0,
    wait: 1,
    flash: 0,
    turn: 0,
    vx: 0,
  };
}
const set = (b, st) => {
  b.st = st;
  b.tm = 0;
  b.done1 = false;
};
export function hurtBoss(w, n, x, y, any = false) {
  if (w.far) return w.hitBoss(n, x, y, any);
  const b = w.boss;
  if (!b || b.done || b.st === 'intro' || b.st === 'ouch') return false;
  if (!b.soft && !any) {
    w.say('clink', { x, y });
    return false;
  }
  b.hp -= n;
  b.taken++;
  b.flash = 0.16;
  w.froze = 0.07;
  w.say('bosshit', { x, y, left: b.hp, nut: any });
  if (any && !b.soft) {
    b.soft = true;
    set(b, 'dizzy');
    b.len = 1.1;
    b.taken = 1;
  }
  const p = b.hp <= 0 ? 3 : b.hp <= b.full / 3 ? 2 : b.hp <= (b.full * 2) / 3 ? 1 : 0;
  if (p > b.part) {
    b.part = p;
    b.soft = false;
    if (p === 3) {
      b.done = true;
      set(b, 'end');
      w.beaten = true;
      w.shots = [];
      for (const o of w.things) if (o.foe && o.called) o.dead = true;
      w.say('won', { x: b.x, y: b.y - 70 });
      w.froze = 0.25;
    } else {
      set(b, 'ouch');
      w.say('crack', { x: b.x, y: b.y - 100, part: p });
      for (let i = 0; i < w.party; i++)
        w.things.push(
          make(w, {
            t: 'heart',
            id: 950 + p,
            x: b.x,
            y: b.y - 130,
            vx: w.party > 1 ? (i % 2 ? 1 : -1) * (90 + i * 50) : sign(w.players[0].x - b.x) * 120,
            vy: -420,
            loose: 0.5,
          }),
        );
    }
  } else if (b.taken >= DAZED[w.party - 1] && b.soft) {
    b.soft = false;
    set(b, 'shake');
  }
  return true;
}
const bossHit = (w, s) => {
  if (!hit(s, bossBody(w.boss))) return false;
  w.say('clink', { x: s.x, y: s.y });
  return true;
};
function bossStep(w, b) {
  if (b.t === 'gary') return garyStep(w, b);
  if (b.t === 'eel') return eelStep(w, b);
  if (b.t === 'angler') return anglerStep(w, b);
  if (b.t === 'hair') return hairStep(w, b);
  if (b.t === 'under') return underStep(w, b);
  if (b.t === 'storm') return stormStep(w, b);
  if (b.t === 'owl') return owlStep(w, b);
  if (b.t === 'hook') return hookStep(w, b);
  const B = w.L.boss,
    lo = B.wall[0] * T + 100,
    hi = (B.wall[1] + 1) * T - 100;
  b.tm += DT;
  b.flash = Math.max(0, b.flash - DT);
  const [p] = w.prey(b),
    ease = Math.min(3, w.tries || 0),
    quick = (b.part === 2 ? 0.78 : b.part === 1 ? 0.9 : 1) * (1 + ease * 0.12) * w.haste; // a little gentler after each time he wins
  switch (b.st) {
    case 'intro':
      if (b.tm > 1.7) {
        set(b, 'walk');
        b.wait = 0.5;
      }
      break;
    case 'walk':
      b.face = sign(p.x - b.x) || b.face;
      if (Math.abs(p.x - b.x) > 190) b.x += b.face * (70 + b.part * 22) * DT;
      if (b.tm > b.wait * quick) {
        b.n++;
        const pick =
          b.part === 0 ? ['slam', 'slam', 'throw'] : b.part === 1 ? ['tuck', 'slam', 'throw', 'tuck'] : ['tuck', 'throw', 'slam', 'call'];
        set(b, pick[b.n % pick.length]);
        b.left = b.part === 2 ? 4 : 3;
        w.say('tell', { st: b.st, x: b.x, y: b.y });
      }
      break;
    case 'slam':
      if (b.tm < 0.62 * quick) {
        b.face = b.tm < 0.35 ? sign(p.x - b.x) || b.face : b.face;
      } else if (!b.done1) {
        b.done1 = true;
        w.say('slam', { x: b.x + b.face * 150, y: b.y });
        for (const d of [-1, 1])
          w.things.push(make(w, { t: 'wave', id: 960, x: b.x + b.face * 150 + d * 30, y: b.y, face: d, w: 44, h: 46 }));
        const c = { x: b.x + b.face * 150, y: b.y, w: 120, h: 90 };
        for (const q of w.players) if (!q.out && hit(q.box(), c)) q.hurt(b.face);
        b.soft = true;
        b.taken = 0;
      }
      if (b.done1 && b.tm > 0.62 * quick + 1.75 + ease * 0.25) {
        b.soft = false;
        set(b, 'walk');
        b.wait = 0.7;
      }
      break;
    case 'throw':
      b.face = sign(p.x - b.x) || b.face;
      if (b.tm > 0.55 && b.left > 0) {
        b.left--;
        b.tm = 0;
        w.volley(p, (q) =>
          w.shots.push({
            kind: 'rock',
            x: b.x + b.face * 60,
            y: b.y - 120,
            w: 38,
            h: 38,
            vx: clamp((q.x - b.x) / 0.95, -620, 620),
            vy: -520,
            g: 1250,
            age: 0,
          }),
        );
        w.say('throw', { x: b.x, y: b.y });
      } else if (!b.left && b.tm > 0.9) {
        set(b, 'walk');
        b.wait = 0.6;
      }
      break;
    case 'tuck':
      if (b.tm > 0.75 * quick) {
        set(b, 'roll');
        b.vx = (sign(p.x - b.x) || 1) * (400 + b.part * 45) * (1 - ease * 0.08);
        b.left = b.part === 2 ? 3 : 2;
        w.say('roll', { x: b.x, y: b.y });
      }
      break;
    case 'roll':
      b.x += b.vx * DT;
      b.turn += (b.vx * DT) / 60;
      b.hop = Math.abs(Math.sin(b.tm * 7)) * 8;
      if ((b.vx > 0 && b.x > hi) || (b.vx < 0 && b.x < lo)) {
        b.x = clamp(b.x, lo, hi);
        b.vx *= -1;
        b.left--;
        w.say('bonk', { x: b.x + sign(-b.vx) * 90, y: b.y - 50 });
        if (b.left <= 0) {
          b.hop = 0;
          b.soft = true;
          b.taken = 0;
          b.len = 2.3;
          set(b, 'dizzy');
        }
      }
      break;
    case 'dizzy':
      b.x += clamp((lo + hi) / 2 - b.x, -40, 40) * DT;
      if (b.tm > b.len) {
        b.soft = false;
        set(b, 'walk');
        b.wait = 0.6;
      }
      break;
    case 'call':
      if (b.tm > 0.5 && !b.done1) {
        b.done1 = true;
        if (w.things.filter((o) => o.called).length < 2)
          for (const d of [-1, 1])
            w.things.push(
              make(w, { t: 'crab', id: 970, called: true, x: clamp(b.x + d * 420, lo - 40, hi + 40), y: b.y - 420, face: -d, speed: 95 }),
            );
        w.say('call', { x: b.x, y: b.y });
      }
      if (b.tm > 1) {
        set(b, 'walk');
        b.wait = 0.5;
      }
      break;
    case 'shake':
      if (b.tm > 0.55) {
        set(b, 'walk');
        b.wait = 0.45;
        for (const q of w.players)
          if (Math.abs(q.x - b.x) < 150 && !q.out && !q.far) {
            q.vx = sign(q.x - b.x || 1) * 420;
            q.vy = -300;
            q.stun = 0.12;
            q.ground = false;
          }
        w.say('shove', { x: b.x, y: b.y });
      }
      break;
    case 'ouch':
      if (b.tm > 1.5) {
        set(b, 'walk');
        b.wait = 0.4;
      }
      break;
    case 'end':
      if (b.tm > 3.2) {
        w.guest = { x: b.x, y: b.y };
        w.boss = null;
        w.locked = null;
        w.say('open');
      }
      break;
  }
  b.x = clamp(b.x, lo, hi);
}
// Where the extra ones go, worked out once for each level: beside the ones who already live there, and on open ground where nobody does.
const CROWD = new Map();
export function extras(L) {
  if (CROWD.has(L)) return CROWD.get(L);
  const out = [],
    at = (c, r) => (c < 0 || c >= L.W || r < 0 ? ROCK : r >= L.H ? AIR : L.g[r * L.W + c]),
    wet = (c, r) => !!L.wet[r * L.W + c],
    floor = (c, r) => at(c, r) === ROCK && !at(c, r - 1) && !at(c, r - 2) && !wet(c, r - 1),
    end = (L.boss?.wall[0] ?? 1e9) - 5,
    quiet = L.things.filter((o) =>
      [
        'clam',
        'gate',
        'statue',
        'lever',
        'chest',
        'npc',
        'lamp',
        'mirror',
        'bucket',
        'pan',
        'spout',
        'knob',
        'bell',
        'mail',
        'light',
        'valve',
        'stamp',
        'pipe',
        'spitter',
        'sponge',
      ].includes(o.t),
    ),
    near = (x, y, d) =>
      Math.hypot(x - L.start.x, y - L.start.y) < 9 * T || quiet.some((o) => Math.abs(o.x - x) < d * T && Math.abs(o.y - y) < 4 * T);
  let id = 600;
  const put = (t, x, y, extra, more = {}) => {
    if (x / T < end) out.push({ t, x, y, extra, id: id++, key: `${t}${Math.round(x)},${Math.round(y)}`, ...more });
  };
  for (const o of L.things)
    for (let k = 1; k < 4; k++) {
      const d = (k % 2 ? 1 : -1) * (80 + 45 * k),
        x = o.x + d,
        c = Math.floor(x / T),
        r = Math.floor(o.y / T),
        clear = (y) => !at(c, Math.floor((y - 20) / T)) && !at(c, Math.floor((y - 50) / T));
      if (near(x, o.y, 2.5)) continue;
      if (o.t === 'crab' || o.t === 'urchin' || o.t === 'hopper') {
        if (floor(c, r)) put(o.t, x, o.y, k, { speed: o.speed, roll: o.roll, face: -1 });
      } else if (o.t === 'gull') {
        if (k < 3 && clear(o.y - 40)) put('gull', x, o.y - 40, k);
      } else if (o.t === 'puffer') {
        if (k < 3 && clear(o.y) && wet(c, r) === wet(Math.floor(o.x / T), r)) put('puffer', x, o.y, k, { up: o.up, dx: 0 });
      } else if (o.t === 'shade') {
        if (clear(o.y)) put('shade', x, o.y - 30, k);
      } else if (o.t === 'dart' && k < 3) put('dart', o.x + ((o.hi - o.lo) * k) / 3, o.y, k, { v: o.v, lane: o.lane, lo: o.lo, hi: o.hi });
    }
  const dark = !!L.look?.dark;
  for (let c0 = 14, n = 0; c0 < Math.min(L.W, end) - 8; c0 += 9, n++) {
    const rows = [];
    for (let r = 5; r < L.H - 1; r++) if ([0, 1, 2, 3, 4, 5].every((i) => floor(c0 + i, r))) rows.push(r);
    if (!rows.length) continue;
    const r = rows[(n * 5 + 2) % rows.length],
      x = (c0 + 3) * T,
      y = r * T;
    if (
      near(x, y, 4) ||
      L.things.some((o) => (FOES[o.t] || o.t === 'cab' || o.t === 'bus') && Math.abs(o.x - x) < 4 * T && Math.abs(o.y - y) < 3 * T)
    )
      continue;
    const huge = n % 4 === 1;
    put(
      dark ? 'shade' : L.look?.lunar && !huge ? 'hopper' : 'crab',
      x,
      dark ? y - 60 : y,
      huge ? 1 : 1 + (n % 3),
      huge ? { huge: true } : {},
    );
    if (n % 2 === 0) put(dark ? 'shade' : L.look?.lunar ? 'hopper' : 'crab', x - 88, dark ? y - 80 : y, 3);
  }
  CROWD.set(L, out);
  return out;
}
ACT.gate = (w, o) => {
  const [, d] = w.nearest(o.x, o.y);
  o.ajar = to(o.ajar || 0, w.shut ? 0 : d < 330 || w.over ? 1 : 0, 3.4 * DT);
  if (o.ajar > 0 && !o.creak) {
    o.creak = true;
    w.say('creak');
  }
};
ACT.way = (w, o) => {
  const [, d] = w.nearest(o.x, o.y);
  o.ajar = to(o.ajar || 0, w.shut && w.door === o ? 0 : d < 230 ? 1 : 0, 3.4 * DT);
};
ACT.wave = (w, o) => {
  o.age += DT;
  o.life = (o.life || 0) + DT;
  o.x += o.face * 350 * DT;
  if (o.life > 1.7 || w.solid(Math.floor((o.x + o.face * 22) / T), Math.floor((o.y - 5) / T))) {
    o.dead = true;
    return;
  }
  for (const p of w.players) if (!p.out && hit(p.box(), { x: o.x, y: o.y, w: 36, h: 38 })) p.hurt(o.face);
};

/* ---------- the Jellyworks ---------- */
// The top of something she can stand on.
const deck = (o) => (o.t === 'stamp' || o.t === 'pipe' ? o.y - o.h : o.y);
// A stamp hangs, shudders, comes down hard, and goes up slowly. o.y is the bottom of it.
function stamp(w, o) {
  o.age += DT;
  o.vx = 0;
  if (o.tm === undefined) {
    o.tm = -(o.at || 0);
    o.low = o.y0;
    o.high = ((o.ride ?? o.from) + 0) * T + o.h;
    if (o.ride === undefined) o.high = o.from * T + o.h;
    o.y = o.high;
    o.st = 'up';
  }
  const was = o.y;
  o.tm += DT;
  if (o.st === 'up' && o.tm > 1.15) {
    o.st = 'tell';
    o.tm = 0;
  } else if (o.st === 'tell' && o.tm > 0.42) {
    o.st = 'down';
    o.tm = 0;
  } else if (o.st === 'down') {
    o.y = Math.min(o.low, o.y + 1500 * DT);
    if (o.y >= o.low) {
      o.st = 'low';
      o.tm = 0;
      w.say('stamp', { x: o.x, y: o.low });
    }
  } else if (o.st === 'low' && o.tm > 0.75) {
    o.st = 'rise';
    o.tm = 0;
  } else if (o.st === 'rise') {
    o.y = Math.max(o.high, o.y - (o.ride ? 250 : 190) * DT);
    if (o.y <= o.high) {
      o.st = 'up';
      o.tm = o.ride ? -0.8 : 0;
    }
  }
  o.dy = o.y - was;
  if (o.st === 'down') {
    const box = { x: o.x, y: o.y, w: o.w - 16, h: 34 };
    for (const p of w.players) if (!p.out && p.on !== o && p.y - 60 > o.y - o.h && hit(p.box(), box)) p.hurt(sign(p.x - o.x) || 1);
    for (const q of w.things) if (q.foe && !q.dead && hit(q, box)) beat(w, q, 0, true);
  }
}
// The lift on the other end of the bucket's rope. The more there is in the bucket, the higher it goes.
function pan(w, o) {
  const k = w.things.find((q) => q.t === 'bucket'),
    n = k ? k.n || 0 : 0,
    up = o.up[Math.min(n, o.up.length - 1)],
    was = o.y,
    on = w.players.some((p) => p.on === o);
  o.vx = 0;
  {
    const goal = o.y0 - (on && n < k.want ? 0 : up) * T;
    o.y = to(o.y, goal, (!on && goal > o.y ? 330 : 150) * DT);
  }
  o.dy = o.y - was;
}
// A spin beside the bucket knocks one of them off the scale again, so a lift that left without anybody comes back down.
ACT.bucket = (w, o) => {
  o.n ||= 0;
  o.rest = Math.max(0, (o.rest || 0) - DT);
  if (o.n > 0 && !o.rest)
    for (const p of w.players)
      if (p.spin > 0 && !p.down && !p.away && Math.abs(p.x - o.x) < p.reach + o.w / 2 && p.y > o.y - 150 && p.y < o.y + 260) {
        o.n--;
        o.rest = 0.34;
        const d = sign(o.x - p.x) || 1,
          q = make(w, { t: 'blob', id: 881, x: o.x, y: o.y - 10 });
        w.things.push(q);
        beat(w, q, d, true);
        break;
      }
  o.sink = to(o.sink || 0, Math.min(1, o.n / o.want), 1.2 * DT);
  for (const q of w.things)
    if (q.t === 'blob' && !q.dead && !q.bub && Math.abs(q.x - o.x) < o.w / 2 - 8 && q.y > o.y - 20) {
      q.dead = true;
      o.n++;
      w.say('plunk', { x: o.x, y: o.y, n: o.n, want: o.want });
    }
};
// Drops another jelly whenever there are too few about.
ACT.spout = (w, o) => {
  o.tm = (o.tm || 0) + DT;
  const [, d] = w.nearest(o.x, o.y),
    k = w.things.find((q) => q.t === 'bucket');
  if (
    d < 1100 &&
    o.tm > 1.6 &&
    (!k || (k.n || 0) < k.more) &&
    w.things.filter((q) => q.t === 'blob' && !q.dead && Math.abs(q.x - o.x) < 1500).length < o.max
  ) {
    o.tm = 0;
    w.things.push(make(w, { t: 'blob', id: 880, x: o.x, y: o.y + 50, vy: 60 }));
    w.say('plop', { x: o.x, y: o.y + 40 });
  }
};
// A jelly that is fond of her. It hops wherever she goes, off anything, into anything.
ACT.blob = (w, o) => {
  o.age += DT;
  if (drift(w, o)) {
    o.vy = 0;
    return;
  }
  const [p, d] = w.nearest(o.x, o.y);
  o.tm = (o.tm ?? 0.5) - DT;
  const land = falls(w, o);
  if (land) {
    if (o.air) {
      o.air = false;
      o.flat = 0.22;
    }
    o.vx = 0;
    const c = w.tile(Math.floor(o.x / T), Math.floor((o.y + 4) / T));
    if (c === BELTL || c === BELTR) {
      const nx = o.x + (c === BELTR ? 1 : -1) * FEEL.belt * DT;
      if (!w.solid(Math.floor((nx + (c === BELTR ? 26 : -26)) / T), Math.floor((o.y - 5) / T))) o.x = nx;
    }
    if (o.tm <= 0 && d < 620 && !p.out) {
      o.face = sign(p.x - o.x) || 1;
      o.vx = o.face * Math.min(185, 60 + Math.abs(p.x - o.x) * 0.8);
      o.vy = -560;
      o.air = true;
      o.tm = 0.75 + w.rnd() * 0.5;
    }
  } else {
    const nx = o.x + o.vx * DT;
    if (w.solid(Math.floor((nx + sign(o.vx) * 26) / T), Math.floor((o.y - 8) / T))) o.vx = 0;
    else o.x = nx;
  }
  o.flat = Math.max(0, (o.flat || 0) - DT);
};

/* ---------- Gary: nine days of jelly, all in one piece ---------- */
export const GARY = [1, 0.8, 0.62, 0.5];
const garyBody = (b) => {
  const k = GARY[b.part];
  return b.st === 'puddle'
    ? { x: b.x, y: b.y, w: 200 * k, h: 16 }
    : { x: b.x, y: b.y - b.hop, w: (b.soft ? 250 : 216) * k, h: (b.soft ? 118 : 178) * k };
};
function garyStep(w, b) {
  const B = w.L.boss,
    k = GARY[b.part],
    lo = B.wall[0] * T + 120 * k,
    hi = (B.wall[1] + 1) * T - 120 * k,
    [p] = w.prey(b),
    ease = Math.min(3, w.tries || 0),
    quick = [1, 0.88, 0.76, 1][b.part] * (1 + ease * 0.12) * w.haste;
  b.tm += DT;
  b.flash = Math.max(0, b.flash - DT);
  const go = (st) => {
    b.st = st;
    b.tm = 0;
    b.done1 = false;
  };
  const splat = () => {
    w.say('slam', { x: b.x, y: b.y });
    for (const d of [-1, 1])
      w.things.push(make(w, { t: 'wave', id: 960, x: b.x + d * 90 * k, y: b.y, face: d, w: 44, h: 46, jelly: true }));
  };
  switch (b.st) {
    case 'intro':
      if (b.tm > 1.8) {
        go('walk');
        b.wait = 0.4;
      }
      break;
    case 'walk':
      b.hop = 0;
      b.face = sign(p.x - b.x) || b.face;
      b.x += b.face * 46 * DT;
      if (b.tm > b.wait * quick) {
        b.n++;
        const pick = b.part === 0 ? ['hop', 'hop', 'spit'] : b.part === 1 ? ['spit', 'hop', 'puddle'] : ['hop', 'puddle', 'spit', 'puddle'];
        go(pick[b.n % pick.length]);
        b.left = b.st === 'hop' ? 2 + (b.part > 0) : 3;
        w.say('tell', { st: b.st === 'spit' ? 'throw' : b.st, x: b.x, y: b.y });
      }
      break;
    case 'hop': {
      const tell = 0.42 * quick,
        air = 0.82;
      if (b.tm < tell) {
        b.vx = clamp((p.x - b.x) / air, -430, 430);
      } else if (b.tm < tell + air) {
        const q = (b.tm - tell) / air;
        b.hop = 4 * 250 * q * (1 - q);
        b.x += b.vx * DT;
      } else {
        b.hop = 0;
        b.left--;
        splat();
        if (b.left > 0) go('hop');
        else {
          b.soft = true;
          b.taken = 0;
          b.len = 1.9 + ease * 0.3;
          go('dizzy');
        }
      }
      break;
    }
    case 'spit':
      b.face = sign(p.x - b.x) || b.face;
      if (b.tm > 0.6 && b.left > 0) {
        b.left--;
        b.tm = 0;
        w.volley(p, (q) =>
          w.shots.push({
            kind: 'rock',
            jelly: true,
            x: b.x + b.face * 50 * k,
            y: b.y - 130 * k,
            w: 38,
            h: 38,
            vx: clamp((q.x - b.x) / 0.95, -620, 620),
            vy: -520,
            g: 1250,
            age: 0,
          }),
        );
        w.say('throw', { x: b.x, y: b.y });
      } else if (!b.left && b.tm > 0.8) {
        go('walk');
        b.wait = 0.5;
      }
      break;
    // He melts, slides along the floor to wherever she is, and comes up all at once.
    case 'puddle':
      if (b.tm < 1.5) b.x += clamp((p.x - b.x) * 5, -390, 390) * DT;
      else if (b.tm > 1.5 + 0.5 * quick) {
        go('burst');
        w.say('burst', { x: b.x, y: b.y });
      }
      break;
    case 'burst': {
      const q = b.tm / 0.7;
      b.hop = Math.max(0, 4 * 170 * q * (1 - q));
      if (b.tm > 0.7) {
        b.hop = 0;
        splat();
        b.soft = true;
        b.taken = 0;
        b.len = 1.7 + ease * 0.3;
        go('dizzy');
      }
      break;
    }
    case 'dizzy':
      b.hop = Math.max(0, b.hop - 600 * DT);
      if (b.tm > b.len) {
        b.soft = false;
        go('walk');
        b.wait = 0.5;
      }
      break;
    case 'shake':
      if (b.tm > 0.5) {
        go('walk');
        b.wait = 0.4;
        for (const q of w.players)
          if (Math.abs(q.x - b.x) < 150 && !q.out && !q.far) {
            q.vx = sign(q.x - b.x || 1) * 420;
            q.vy = -300;
            q.stun = 0.12;
            q.ground = false;
          }
        w.say('shove', { x: b.x, y: b.y });
      }
      break;
    case 'ouch':
      b.hop = 0;
      if (!b.done1) {
        b.done1 = true;
        for (const d of [-1, 1])
          w.things.push(make(w, { t: 'blob', id: 970, called: true, x: b.x + d * 60, y: b.y - 120, vx: d * 150, vy: -420, air: true }));
      }
      if (b.tm > 1.3) {
        go('walk');
        b.wait = 0.4;
      }
      break;
    case 'end':
      b.hop = 0;
      if (b.tm > 3) {
        w.guest = { x: b.x, y: b.y, who: 'gary' };
        w.boss = null;
        w.locked = null;
        w.say('open');
      }
      break;
  }
  b.x = clamp(b.x, lo, hi);
}

/* ---------- Rush Hour ---------- */
// Everything here belongs to a lane, and a traffic light can stop a lane. Taxis go round and round, and anybody may stand on the roof.
function cab(w, o) {
  o.age += DT;
  o.dy = 0;
  const go = !w.halt.has(o.lane);
  o.vx = to(o.vx, go ? o.v : 0, 900 * DT);
  o.x += o.vx * DT;
  const gone = o.v > 0 ? o.x > o.hi : o.x < o.lo;
  if (gone) {
    o.x += (o.v > 0 ? -1 : 1) * (o.hi - o.lo);
    for (const p of w.players)
      if (p.on === o) {
        p.on = null;
        p.ground = false;
      }
  }
}
// Buses go up and down. Nobody may stand on one while it is moving.
function bus(w, o) {
  o.vx = 0;
  o.dy = 0;
  const go = !w.halt.has(o.lane);
  o.honk = Math.max(0, (o.honk || 0) - DT);
  if (go) {
    o.age += DT;
    const was = o.y;
    o.y = o.y0 + Math.sin(o.age * (o.speed || 1) + (o.at || 0)) * o.up;
    o.dy = o.y - was;
  }
  if (go)
    for (const p of w.players) {
      if (p.far) continue;
      p.on === o && ((p.on = null), (p.ground = false));
      if (!p.out && !p.ground && p.vy > 0 && Math.abs(p.x - o.x) < o.w / 2 + 12 && p.y > o.y - 4 && p.y < o.y + 26) {
        p.y = o.y - 5;
        p.vy = -430;
        p.vx = (sign(p.x - o.x) || 1) * 300;
        p.dbl = false;
        p.held = true;
        p.dive = false;
        o.honk = 0.4;
        w.say('honk', { x: o.x, y: o.y });
      }
    }
}
ACT.light = (w, o) => {
  o.pull = Math.max(0, (o.pull || 0) - DT);
  if (o.left) {
    const was = Math.ceil(o.left);
    o.left = Math.max(0, o.left - DT);
    if (!o.left) {
      for (const k of o.flips) w.halt.has(k) ? w.halt.delete(k) : w.halt.add(k);
      w.say('light', { x: o.x, y: o.y - 90, stop: w.halt.has(o.flips[0]), own: true });
    } else if (Math.ceil(o.left) !== was) w.say('tick', { x: o.x, y: o.y });
  }
};
// Somebody late for work. Swordfish do not look where they are going.
ACT.dart = (w, o) => {
  o.age += DT;
  if (drift(w, o)) return;
  o.face = sign(o.v);
  if (w.halt.has(o.lane)) return;
  o.x += o.v * DT;
  o.y = o.y0 + Math.sin(o.age * 5) * 3;
  if (o.v > 0 ? o.x > o.hi : o.x < o.lo) o.x += (o.v > 0 ? -1 : 1) * (o.hi - o.lo);
};

/* ---------- the 8:15: an eel who is also a train ---------- */
// There are three tracks: the floor, and one over each row of platforms. A lamp and a bell say which one is next.
function eelStep(w, b) {
  const B = w.L.boss,
    lo = B.wall[0] * T,
    hi = (B.wall[1] + 1) * T,
    mid = (lo + hi) / 2,
    off = 250,
    rows = B.rows.map((y) => y * T),
    ease = Math.min(3, w.tries || 0),
    quick = [1, 0.86, 0.74, 1][b.part] * (1 + ease * 0.12) * w.haste,
    [p] = w.prey(b);
  b.tm += DT;
  b.flash = Math.max(0, b.flash - DT);
  b.roll = (b.roll || 0) + Math.abs(b.vx) * DT;
  const go = (st) => {
      b.st = st;
      b.tm = 0;
      b.done1 = false;
    },
    bell = (row, stop) => {
      b.row = row;
      b.stop = !!stop;
      b.y = rows[row];
      b.face = w.rnd() < 0.5 ? 1 : -1;
      b.x = b.face > 0 ? lo - off : hi + off;
      b.vx = 0;
      go('bell');
      w.say('bell', { x: b.face > 0 ? lo + 60 : hi - 60, y: b.y - 30, stop: b.stop });
    },
    hers = p.y > rows[1] + 40 ? 0 : p.y > rows[2] + 40 ? 1 : 2,
    next = () => {
      if (b.left > 0) {
        b.left--;
        bell(w.rnd() < 0.35 + b.part * 0.15 ? hers : Math.floor(w.rnd() * 3));
      } else bell(0, true);
    };
  switch (b.st) {
    case 'intro': {
      const q = Math.min(1, b.tm / 1.3);
      b.vx = q < 1 ? -500 * (1 - q) : 0;
      b.x = mix(hi + off, mid + 120, 1 - (1 - q) ** 3);
      if (b.tm > 2.4) go('leave');
      break;
    }
    case 'leave':
      if (!b.done1) {
        b.done1 = true;
        w.say('whistle', { x: b.x, y: b.y });
        b.vx = 0;
        b.face = p.x > b.x ? -1 : 1;
      }
      if (b.tm > 0.55) {
        b.vx += b.face * 1900 * DT;
        b.x += b.vx * DT;
      }
      if (b.x < lo - off || b.x > hi + off) {
        b.left = [1, 2, 3][b.part];
        next();
      }
      break;
    case 'bell':
      if (b.tm > 1 * quick) {
        b.vx = b.face * (800 + b.part * 90) * (1 - ease * 0.07);
        go(b.stop ? 'brake' : 'dash');
        w.say('dash', { x: b.x, y: b.y });
      }
      break;
    case 'dash': {
      const was = b.x;
      b.x += b.vx * DT;
      if (b.part === 2 && !b.done1 && (was - mid) * (b.x - mid) <= 0) {
        b.done1 = true;
        if (b.row && w.things.filter((o) => o.called && !o.dead).length < 2)
          w.things.push(make(w, { t: 'crab', id: 970, called: true, x: mid, y: b.y - 20, face: b.face, speed: 95 }));
      }
      if (b.face > 0 ? b.x > hi + off : b.x < lo - off) next();
      break;
    }
    case 'brake': {
      const left = Math.abs(mid - b.x);
      b.vx = b.face * Math.max(70, Math.min(Math.abs(b.vx), left * 2.4));
      b.x += b.vx * DT;
      if (left < 14 || sign(mid - b.x) !== b.face) {
        b.vx = 0;
        b.soft = true;
        b.taken = 0;
        b.len = 2.5 + ease * 0.3;
        go('dizzy');
        w.say('puff', { x: b.x, y: b.y });
      }
      break;
    }
    case 'dizzy':
      if (b.tm > b.len) {
        b.soft = false;
        go('leave');
      }
      break;
    case 'shake':
      if (b.tm > 0.4) {
        for (const q of w.players)
          if (Math.abs(q.x - b.x) < 290 && !q.out && !q.far) {
            q.vx = (sign(q.x - b.x) || 1) * 420;
            q.vy = -300;
            q.stun = 0.12;
            q.ground = false;
          }
        w.say('shove', { x: b.x, y: b.y });
        go('leave');
      }
      break;
    case 'ouch':
      if (b.tm > 1.3) go('leave');
      break;
    case 'end':
      if (b.tm > 3) {
        w.guest = { x: b.x, y: b.y, who: 'eel' };
        w.boss = null;
        w.locked = null;
        w.say('open');
      }
      break;
  }
}
const mix = (a, b, k) => a + (b - a) * k;

/* ---------- the Unlit Bit ---------- */
ACT.lamp = (w, o) => {
  o.pull = Math.max(0, (o.pull || 0) - DT);
  o.cool = Math.max(0, (o.cool || 0) - DT);
  if (o.beat) {
    const on = w.shines(o);
    if (o.was !== undefined && on !== o.was) w.say('blink', { x: o.x, y: o.y - 62, on });
    o.was = on;
  }
  if (o.left) {
    const was = Math.ceil(o.left);
    o.left = Math.max(0, o.left - DT);
    if (!o.left) {
      o.on = false;
      w.say('lamp', { x: o.x, y: o.y - 62, on: false });
    } else if (Math.ceil(o.left) !== was) w.say('tick', { x: o.x, y: o.y });
  }
};
ACT.mirror = (w, o) => {
  o.pull = Math.max(0, (o.pull || 0) - DT);
  o.turn = to(o.turn ?? o.s, o.s, 7 * DT);
};
ACT.bud = (w, o) => {
  o.age += DT;
  o.wide = to(o.wide || 0, o.open ? 1 : 0, 2 * DT);
};
// A bit of light that comes along with whoever picks it up. After a while there is a new one.
ACT.spark = (w, o) => {
  o.age += DT;
  if (o.gone) {
    o.gone += DT;
    if (o.gone > FEEL.glowFor + 0.6) o.gone = 0;
  }
};
// Something in the dark. It creeps up on her. In the light it turns out to be a ball of fluff.
ACT.shade = (w, o) => {
  o.age += DT;
  if (drift(w, o)) return;
  const [p, d] = w.nearest(o.x, o.y - 24),
    lit = w.lit(o.x, o.y - 24);
  o.small = to(o.small || 0, lit ? 1 : 0, (lit ? 6 : 1.6) * DT);
  if (o.small > 0.4) {
    o.y = to(o.y, o.y0, 60 * DT);
    return;
  }
  o.face = sign(p.x - o.x) || -1;
  if (d < 480 && !p.out && Math.abs(o.x - o.x0) < 420) {
    o.x += ((p.x - o.x) / (d || 1)) * 92 * DT;
    o.y += ((p.y - 14 - o.y) / (d || 1)) * 92 * DT;
    if (!o.seen) {
      o.seen = true;
      w.say('boo', { x: o.x, y: o.y });
    }
  } else {
    o.seen = false;
    o.x = to(o.x, o.x0, 70 * DT);
    o.y = to(o.y, o.y0, 70 * DT);
  }
};

/* ---------- Bernard, who is afraid of the dark ---------- */
// He goes for any lamp that is on, and swallows the light. When he has had enough of it, he gets the hiccups.
function anglerStep(w, b) {
  const B = w.L.boss,
    lo = B.wall[0] * T + 100,
    hi = (B.wall[1] + 1) * T - 100,
    [p] = w.prey(b),
    ease = Math.min(3, w.tries || 0),
    quick = [1, 0.88, 0.76, 1][b.part] * (1 + ease * 0.12) * w.haste,
    need = [1, 2, 2][b.part] || 1,
    L = w.lamps.filter((o) => o.x > lo - 100 && o.x < hi + 100);
  b.tm += DT;
  b.flash = Math.max(0, b.flash - DT);
  const go = (st) => {
      b.st = st;
      b.tm = 0;
      b.done1 = false;
    },
    high = B.y - 175;
  const fly = (x, y, v) => {
    const dx = x - b.x,
      dy = y - b.y,
      d = Math.hypot(dx, dy) || 1,
      s = Math.min(v * DT, d);
    b.x += (dx / d) * s;
    b.y += (dy / d) * s;
    return d - s;
  };
  b.calm = !(b.st === 'gulp' || (b.st === 'peek' && b.tm > 0.75 * quick && !b.done1)); // he only hurts when he is coming through
  switch (b.st) {
    case 'intro':
      if (b.tm > 2) {
        go('drift');
        b.wait = 0.6;
      }
      break;
    case 'drift': {
      b.face = sign(p.x - b.x) || b.face;
      fly(clamp(p.x + (p.x > b.x ? -320 : 320), lo, hi), high + Math.sin(b.tm * 2.2) * 26, 120 + b.part * 25);
      const l = L.filter((o) => o.on).sort((m, n) => Math.abs(m.x - b.x) - Math.abs(n.x - b.x))[0];
      if (l && b.tm > 0.35) {
        b.goal = l;
        b.face = sign(l.x - b.x) || 1;
        go('spot');
        w.say('gasp', { x: b.x, y: b.y - 80 });
      } else if (b.tm > b.wait * quick) {
        b.n++;
        go(b.n % 3 && b.part ? (b.n % 3 === 1 ? 'cough' : 'peek') : 'peek');
        b.left = 3;
        w.say('tell', { st: 'throw', x: b.x, y: b.y });
      }
      break;
    }
    case 'spot':
      if (b.tm > 0.85 * quick) {
        b.from = [b.x, b.y];
        go('gulp');
        w.say('dash', { x: b.x, y: b.y });
      }
      break;
    case 'gulp': {
      const l = b.goal,
        d = fly(l.x - b.face * 40, B.y, 600 + b.part * 60);
      if (d < 6) {
        b.y = B.y;
        if (l.on) {
          l.on = false;
          l.left = 0;
          l.cool = 2.2;
          b.full++;
          w.say('chomp', { x: l.x, y: l.y - 60, full: b.full, need });
        }
        if (b.full >= need) {
          b.full = 0;
          b.soft = true;
          b.taken = 0;
          b.len = 2.5 + ease * 0.3;
          go('dizzy');
        } else {
          go('drift');
          b.wait = 1.6;
        }
      }
      break;
    }
    // Without a lamp he goes looking for her instead. Everything about her shines a little.
    case 'peek':
      if (b.tm < 0.75 * quick) {
        b.face = sign(p.x - b.x) || b.face;
        b.to = [clamp(p.x, lo, hi), B.y];
        b.y -= 30 * DT;
      } else if (!b.done1) {
        if (fly(b.to[0], b.to[1], 560 + b.part * 60) < 6) {
          b.done1 = true;
          b.tm = 10;
          w.say('flop', { x: b.x, y: b.y });
        }
      } else if (b.tm > 10.7) {
        go('drift');
        b.wait = 1.5;
      }
      break;
    case 'cough':
      b.face = sign(p.x - b.x) || b.face;
      if (b.tm > 0.5 && b.left > 0) {
        b.left--;
        b.tm = 0;
        w.volley(p, (q) =>
          w.shots.push({
            kind: 'rock',
            dark: true,
            x: b.x + b.face * 70,
            y: b.y - 60,
            w: 38,
            h: 38,
            vx: clamp((q.x - b.x) / 0.9, -560, 560),
            vy: -420,
            g: 1250,
            age: 0,
          }),
        );
        w.say('throw', { x: b.x, y: b.y });
      } else if (!b.left && b.tm > 0.6) {
        go('drift');
        b.wait = 1.4;
      }
      break;
    case 'dizzy':
      b.hop = Math.max(0, Math.sin(b.tm * 7)) ** 6 * 26;
      if (Math.floor(b.tm * 1.114) !== b.hics) {
        b.hics = Math.floor(b.tm * 1.114);
        w.say('hic', { x: b.x, y: b.y - 130 });
      }
      if (b.tm > b.len) {
        b.soft = false;
        b.hop = 0;
        go('drift');
        b.wait = 1;
      }
      break;
    case 'shake':
      b.hop = 0;
      if (b.tm > 0.45) {
        go('drift');
        b.wait = 1.2;
        for (const q of w.players)
          if (Math.abs(q.x - b.x) < 160 && !q.out && !q.far) {
            q.vx = (sign(q.x - b.x) || 1) * 420;
            q.vy = -300;
            q.stun = 0.12;
            q.ground = false;
          }
        w.say('shove', { x: b.x, y: b.y });
      }
      break;
    case 'ouch':
      b.hop = 0;
      if (!b.done1) {
        b.done1 = true;
        {
          const l = L.slice().sort((m, n) => Math.abs(n.x - b.x) - Math.abs(m.x - b.x))[0];
          if (l) {
            l.on = true;
            l.cool = 0;
          }
        }
        if (b.part === 2) w.things.push(make(w, { t: 'shade', id: 970, called: true, x: clamp(b.x + 380, lo, hi), y: B.y - 160 }));
        w.say('flicker');
      }
      if (b.tm > 1.3) {
        go('drift');
        b.wait = 1;
      }
      break;
    case 'end':
      b.hop = 0;
      b.y = to(b.y, B.y, 200 * DT);
      for (const l of L) l.on = true;
      if (b.tm > 3) {
        w.guest = { x: b.x, y: b.y, who: 'angler' };
        w.boss = null;
        w.locked = null;
        w.say('open');
      }
      break;
  }
  b.x = clamp(b.x, lo, hi);
}

/* ---------- the Pipes ---------- */
ACT.knob = (w, o) => {
  o.pull = Math.max(0, (o.pull || 0) - DT);
};
ACT.leak = (w, o) => {
  o.tm = (o.tm ?? -(o.at || 0)) + DT;
  const [, d] = w.nearest(o.x, o.y);
  if (o.tm > (o.every || 1.9)) {
    o.tm = 0;
    if (d < 900 && o.star) {
      w.shots.push({ kind: 'rock', star: true, x: o.x, y: o.y + 20, w: 30, h: 30, vx: o.v || -210, vy: 270, g: 0, age: 0 });
      w.say('streak', { x: o.x, y: o.y });
    } else if (d < 900) {
      w.shots.push({ kind: 'rock', gunk: true, x: o.x, y: o.y + 30, w: 26, h: 30, vx: 0, vy: 40, g: 900, age: 0 });
      w.say('drip', { x: o.x, y: o.y });
    }
  }
};

/* ---------- Hairold: everything that ever went down a drain ---------- */
// He can come out of any of the pipes. The one that rattles is the one he is in. Mostly.
function hairStep(w, b) {
  const B = w.L.boss,
    P = B.pipes,
    ease = Math.min(3, w.tries || 0),
    quick = [1, 0.84, 0.72, 1][b.part] * (1 + ease * 0.12) * w.haste,
    [p] = w.prey(b);
  b.tm += DT;
  b.flash = Math.max(0, b.flash - DT);
  const go = (st) => {
    b.st = st;
    b.tm = 0;
    b.done1 = false;
  };
  const pick = () => {
    const near = P.map((q, i) => [Math.abs(q.x * T - p.x), i])
      .sort((m, n) => m[0] - n[0])
      .map((q) => q[1]);
    let k;
    do k = w.rnd() < 0.55 ? near[Math.floor(w.rnd() * 3)] : Math.floor(w.rnd() * P.length);
    while (k === b.pipe);
    b.pipe = k;
    b.fake = -1;
    if (b.part) {
      do b.fake = Math.floor(w.rnd() * P.length);
      while (b.fake === k);
    }
    b.x = (P[k].x + 0.5) * T;
    b.y = P[k].y * T;
    b.up = !!P[k].up;
    b.face = sign(p.x - b.x) || 1;
    go('rattle');
    w.say('rattle', { x: b.x, y: b.y });
  };
  b.calm = !(b.st === 'pop' || (b.st === 'lash' && b.tm < 0.3));
  switch (b.st) {
    case 'intro':
      b.rise = Math.min(1, b.tm * 2.5);
      if (b.tm > 2) go('sink');
      break;
    case 'gone':
      b.rise = 0;
      if (b.tm > 0.45 * quick) pick();
      break;
    case 'rattle':
      b.rise = 0;
      if (b.tm > 1.05 * quick) {
        go('pop');
        w.say('burst', { x: b.x, y: b.y });
        if (b.fake >= 0) w.say('duck', { x: (P[b.fake].x + 0.5) * T, y: P[b.fake].y * T, up: !!P[b.fake].up });
      }
      break;
    case 'pop':
      b.rise = Math.min(1, b.tm / 0.16);
      if (b.tm > 0.42) go('lash');
      break;
    case 'lash':
      if (!b.done1) {
        b.done1 = true;
        if (b.up)
          for (const d of [-1, 0, 1])
            w.shots.push({ kind: 'rock', gunk: true, x: b.x + d * 30, y: b.y + 170, w: 30, h: 30, vx: d * 230, vy: -120, g: 1100, age: 0 });
        else
          for (const d of [-1, 1])
            w.things.push(make(w, { t: 'wave', id: 960, x: b.x + d * 70, y: B.y, face: d, w: 44, h: 46, hairy: true }));
        w.say('lash', { x: b.x, y: b.y });
      }
      if (b.tm > 0.35) {
        if (b.left > 0) {
          b.left--;
          go('sink');
        } else {
          b.soft = true;
          b.taken = 0;
          b.len = 2 + ease * 0.3;
          go('dizzy');
          w.say('stuckin', { x: b.x, y: b.y });
        }
      }
      break;
    case 'dizzy':
      if (b.tm > b.len) {
        b.soft = false;
        go('sink');
        b.left = [0, 1, 1][b.part] || 0;
      }
      break;
    case 'shake':
      if (b.tm > 0.4) {
        for (const q of w.players)
          if (Math.abs(q.x - b.x) < 160 && !q.out && !q.far) {
            q.vx = (sign(q.x - b.x) || 1) * 420;
            q.vy = -300;
            q.stun = 0.12;
            q.ground = false;
          }
        w.say('shove', { x: b.x, y: b.y });
        go('sink');
        b.left = [0, 1, 1][b.part] || 0;
      }
      break;
    case 'ouch':
      b.rise = 1;
      if (b.tm > 1.3) {
        go('sink');
        b.left = 1;
      }
      break;
    case 'sink':
      b.rise = Math.max(0, 1 - b.tm / 0.25);
      if (b.tm > 0.3) go('gone');
      break;
    case 'end':
      b.rise = 1;
      b.up = false;
      b.y = B.y;
      if (b.tm > 3) {
        w.guest = { x: b.x, y: b.y, who: 'hair' };
        w.boss = null;
        w.locked = null;
        w.say('open');
      }
      break;
  }
}

/* ---------- the Other Sea ---------- */
// A curtain of light. Whoever goes through it falls the other way.
ACT.veil = (w, o) => {
  o.age += DT;
  for (const p of w.players) {
    if (p.far || p.down) continue;
    const d = Math.abs(p.x - o.x),
      near = p.y > o.y - o.h && p.y - FEEL.h < o.y;
    if (p.veil === o.id && (d > 70 || !near)) p.veil = null;
    if (!p.out && d < 16 && near && p.veil !== o.id) {
      p.veil = o.id;
      w.flip();
      return;
    }
  }
};
ACT.bell = (w, o) => {
  o.pull = Math.max(0, (o.pull || 0) - DT);
};
// Star crabs keep to their own side, whichever way everybody else is falling.
ACT.moon = (w, o) => {
  o.age += DT;
  if (drift(w, o)) return;
  o.y = o.y0;
  o.x += o.face * (o.speed || 70) * DT;
  if (Math.abs(o.x - o.x0) > (o.r || 100)) {
    o.x = o.x0 + sign(o.x - o.x0) * (o.r || 100);
    o.face = -sign(o.x - o.x0);
  }
};
ACT.plug = (w, o) => {
  const b = w.boss;
  o.pull = Math.max(0, (o.pull || 0) - DT);
  o.age += DT;
  if (o.fly) {
    if (!b || b.t !== 'under' || b.done) {
      o.fly = false;
      return;
    }
    const dx = b.x - o.x,
      dy = b.y - 75 - (o.y - 27),
      d = Math.hypot(dx, dy) || 1;
    o.x += (dx / d) * 760 * DT;
    o.y += (dy / d) * 760 * DT;
    o.turn = (o.turn || 0) + 14 * DT;
    if (d < 20) {
      o.dead = true;
      b.soft = true;
      b.taken = 0;
      b.len = 2.9 + Math.min(3, w.tries || 0) * 0.3;
      b.st = 'dizzy';
      b.tm = 0;
      w.say('plugged', { x: b.x, y: b.y - 75 });
      for (const q of w.things) if (q.t === 'wave') q.dead = true;
    }
    return;
  }
  if (!falls(w, o)) o.x += (o.vx || 0) * DT;
  else o.vx = 0;
  if (w.L.boss) o.x = clamp(o.x, (w.L.boss.wall[0] + 1.4) * T, (w.L.boss.wall[1] - 0.4) * T);
};

/* ---------- the Undertow: a tide that only knows how to go out ---------- */
// It pulls everything towards it. There is one thing that it must not swallow.
function underStep(w, b) {
  const B = w.L.boss,
    lo = B.wall[0] * T,
    hi = (B.wall[1] + 1) * T,
    mid = B.mid * T + 75,
    floor = B.y,
    ease = Math.min(3, w.tries || 0),
    quick = [1, 0.88, 0.78, 1][b.part] * (1 + ease * 0.12) * w.haste,
    [p] = w.prey(b);
  b.tm += DT;
  b.flash = Math.max(0, b.flash - DT);
  const go = (st) => {
      b.st = st;
      b.tm = 0;
      b.done1 = false;
      b.beat = 0;
    },
    spitOut = () => {
      if (!w.things.some((q) => q.t === 'plug' && !q.dead))
        w.things.push(make(w, { t: 'plug', id: 980, x: b.x, y: b.y - 40, vx: (w.rnd() < 0.5 ? -1 : 1) * (150 + w.rnd() * 190), vy: -420 }));
    };
  b.calm = b.st !== 'pull';
  b.face = sign(p.x - b.x) || b.face;
  b.spin = (b.spin || 0) + DT * (b.st === 'pull' ? 9 : b.soft ? 1 : 3);
  switch (b.st) {
    case 'intro':
      if (b.tm > 2.2) {
        go('drift');
        b.wait = 0.6;
      }
      break;
    case 'drift':
      b.x += clamp((lo + hi) / 2 + Math.sin(w.t * 0.9) * 190 - b.x, -130, 130) * DT;
      b.y = to(b.y, mid + Math.sin(b.tm * 2.6) * 12, 260 * DT);
      if (b.tm > b.wait * quick) {
        const pick = b.part === 0 ? ['pull', 'spit'] : b.part === 1 ? ['swirl', 'pull', 'spit'] : ['swirl', 'pull', 'spit', 'pull'];
        go(pick[b.n++ % pick.length]);
        b.left = 3;
        w.say('tell', { st: b.st === 'spit' ? 'throw' : 'slam', x: b.x, y: b.y });
        if (b.st === 'pull') w.say('pull', { x: b.x, y: b.y });
      }
      break;
    case 'spit':
      if (b.tm > 0.5 && b.left > 0) {
        b.left--;
        b.tm = 0;
        w.volley(p, (q) => {
          const dx = q.x - b.x,
            dy = q.y - 40 - (b.y - 75),
            d = Math.hypot(dx, dy) || 1;
          w.shots.push({
            kind: 'rock',
            foam: true,
            x: b.x,
            y: b.y - 55,
            w: 36,
            h: 36,
            vx: (dx / d) * 400,
            vy: (dy / d) * 400,
            g: 0,
            age: 0,
          });
        });
        w.say('throw', { x: b.x, y: b.y });
      } else if (!b.left && b.tm > 0.6) {
        go('drift');
        b.wait = 0.9;
      }
      break;
    case 'swirl':
      if (b.tm > 0.95 * quick && !b.done1) {
        b.done1 = true;
        w.flip();
        b.st = 'swirl';
      }
      if (b.tm > 0.95 * quick + 0.7) {
        go('drift');
        b.wait = 0.5;
      }
      break;
    case 'pull': {
      if (b.tm > 0.5)
        for (const q of w.players) {
          if (q.out || q.far || q.down || q.away) continue;
          const d = b.x - q.x,
            nx = q.x + sign(d) * Math.min(175, Math.abs(d) * 2) * DT;
          if (q.clear(nx, q.y)) q.x = nx;
        }
      if (b.tm > 0.7 + b.beat * 1.15 * quick && b.beat < 3) {
        b.beat++;
        for (const d of [-1, 1])
          w.things.push(make(w, { t: 'wave', id: 960, x: d < 0 ? lo + 30 : hi - 30, y: floor, face: -d, w: 44, h: 46, foam: true }));
      }
      if (b.part === 2 && b.tm > 1.9 && !b.done1) {
        b.done1 = true;
        w.flip();
        for (const q of w.things) if (q.t === 'wave') q.dead = true;
      }
      if (b.tm > 4.1) {
        go('drift');
        b.wait = 1;
        w.say('sigh', { x: b.x, y: b.y - 75 });
      }
      break;
    }
    case 'dizzy':
      b.y = to(b.y, floor, 620 * DT);
      if (b.tm > b.len) {
        b.soft = false;
        spitOut();
        w.say('spat', { x: b.x, y: b.y - 60 });
        go('drift');
        b.wait = 1.2;
      }
      break;
    case 'shake':
      if (b.tm > 0.45) {
        for (const q of w.players)
          if (Math.abs(q.x - b.x) < 160 && !q.out && !q.far) {
            q.vx = (sign(q.x - b.x) || 1) * 420;
            q.vy = -300;
            q.stun = 0.12;
            q.ground = false;
          }
        w.say('shove', { x: b.x, y: b.y });
        spitOut();
        go('drift');
        b.wait = 1.2;
      }
      break;
    case 'ouch':
      if (b.tm > 1.3) {
        spitOut();
        go('drift');
        b.wait = 0.7;
      }
      break;
    case 'end':
      if (w.upside) {
        w.flip(true);
        b.y = floor;
      }
      b.y = to(b.y, floor, 400 * DT);
      if (b.tm > 3.4) {
        w.guest = { x: b.x, y: b.y, who: 'under' };
        w.boss = null;
        w.locked = null;
        w.say('open');
      }
      break;
  }
  b.x = clamp(b.x, lo + 130, hi - 130);
}

/* ---------- the Weather ---------- */
// A cloud holds her for a moment, and then she falls through. After a while it has pulled itself together again.
function cloud(w, o) {
  o.age += DT;
  const k = o.age * (o.speed || 1),
    px = o.x,
    py = o.y;
  o.x = o.x0 + Math.sin(k) * (o.dx || 0);
  o.y = o.y0 + Math.sin(k) * (o.up || 0);
  o.vx = (o.x - px) / DT;
  o.dy = o.y - py;
  if (o.gone) {
    o.gone += DT;
    if (o.gone > 2.2) {
      o.gone = 0;
      o.sag = 0;
      w.say('fluff', { x: o.x, y: o.y });
    }
    return;
  }
  const on =
    !w.easy &&
    w.players.some((p) => !p.easy && (p.on === o || (p.far && p.ground && Math.abs(p.x - o.x) < o.w / 2 && Math.abs(p.y - o.y) < 9)));
  o.sag = on ? (o.sag || 0) + DT / (o.stay || 0.95) : Math.max(0, (o.sag || 0) - DT / 1.4);
  if (o.sag >= 1) {
    o.gone = 0.01;
    w.say('poof', { x: o.x, y: o.y });
  }
}
ACT.bolt = (w, o) => {
  o.age += DT;
  const s = w.strikes(o);
  if (s === 2 && !o.hot) w.say('zap', { x: o.x, y: (o.end ??= w.ground1(o.x, o.y + 10)) });
  o.hot = s === 2;
  if (o.hot) for (const p of w.players) if (!p.far) w.burn(p, o);
};
// A stroke of lightning that Grumble sends. First a thin line, and then the real thing.
export const ZAP = [0.8, 0.98];
ACT.zap = (w, o) => {
  const was = o.age;
  o.age += DT;
  if (was < ZAP[0] && o.age >= ZAP[0]) w.say('zap', { x: o.x, y: w.ground1(o.x, o.y + 10) });
  if (o.age > ZAP[1]) {
    o.dead = true;
    return;
  }
  if (o.age > ZAP[0]) for (const p of w.players) if (!p.far) w.burn(p, o);
};
// Cloud sheep. Nothing hurts them, and they are very good to jump on. A spin sends them the other way.
ACT.sheep = (w, o) => {
  o.squish = Math.max(0, (o.squish || 0) - DT);
  o.speed ||= 58;
  ACT.crab(w, o);
};
function shoo(w, o, dir) {
  if (w.far) w.ask('beat', o.nid, dir || 0, 0);
  o.bub = 0;
  if (dir) o.face = dir;
  o.squish = 0.3;
  w.say('baa', { x: o.x, y: o.y });
}

/* ---------- Grumble: three days of rain, all held in ---------- */
function stormStep(w, b) {
  const B = w.L.boss,
    lo = B.wall[0] * T,
    hi = (B.wall[1] + 1) * T,
    floor = B.y,
    high = floor - 250,
    ease = Math.min(3, w.tries || 0),
    quick = [1, 0.88, 0.78, 1][b.part] * (1 + ease * 0.12) * w.haste,
    [p] = w.prey(b);
  b.tm += DT;
  b.flash = Math.max(0, b.flash - DT);
  const go = (st) => {
      b.st = st;
      b.tm = 0;
      b.done1 = false;
    },
    zap = (x) => w.things.push(make(w, { t: 'zap', id: 961, age: 0, x: clamp(x, lo + 40, hi - 40), y: high - 150 }));
  b.calm = b.st !== 'fall';
  b.face = sign(p.x - b.x) || b.face;
  b.swell = to(b.swell || 0, b.st === 'hold' ? 1 : 0, (b.st === 'hold' ? 0.9 : 5) * DT);
  switch (b.st) {
    case 'intro':
      if (b.tm > 2.3) {
        go('drift');
        b.wait = 0.6;
      }
      break;
    case 'drift':
      b.x = to(b.x, clamp(p.x + Math.sin(w.t * 0.8) * 190, lo + 130, hi - 130), (115 + b.part * 25) * DT);
      b.y = to(b.y, high + Math.sin(b.tm * 2.2) * 12, 330 * DT);
      if (b.tm > b.wait * quick) {
        const pick = [
          ['zap', 'hold', 'hail', 'hold'],
          ['hail', 'hold', 'zap', 'hold'],
          ['zap', 'hold', 'hail', 'sweep', 'hold'],
        ][b.part];
        go(pick[b.n++ % pick.length]);
        b.left = b.st === 'zap' ? 3 + b.part : b.st === 'sweep' ? 8 : 3;
        w.say('tell', { st: b.st === 'hail' ? 'throw' : 'slam', x: b.x, y: b.y });
      }
      break;
    case 'zap':
      if (b.tm > 0.55 * quick && b.left > 0) {
        b.left--;
        b.tm = 0;
        w.volley(p, (q) => zap(q.x + clamp(q.vx * 0.2, -60, 60)));
      } else if (!b.left && b.tm > 0.9) {
        go('drift');
        b.wait = 0.5;
      }
      break;
    // One stroke after the other, from her side of the garden to the other. There is room between them.
    case 'sweep': {
      if (!b.done1) {
        b.done1 = true;
        b.from = p.x < (lo + hi) / 2 ? 1 : -1;
      }
      if (b.tm > 0.24 && b.left > 0) {
        b.tm = 0;
        b.left--;
        const k = (8 - b.left) / 9;
        zap(b.from > 0 ? lo + (hi - lo) * k : hi - (hi - lo) * k);
      } else if (!b.left && b.tm > 1.1) {
        go('drift');
        b.wait = 0.5;
      }
      break;
    }
    case 'hail':
      if (b.tm > 0.5 && b.left > 0) {
        b.left--;
        b.tm = 0;
        w.volley(p, (q) =>
          w.shots.push({
            kind: 'rock',
            ice: true,
            x: b.x,
            y: b.y - 20,
            w: 36,
            h: 36,
            vx: clamp((q.x - b.x) / 0.8, -600, 600),
            vy: -210,
            g: 1250,
            age: 0,
          }),
        );
        w.say('throw', { x: b.x, y: b.y });
      } else if (!b.left && b.tm > 0.8) {
        go('drift');
        b.wait = 0.5;
      }
      break;
    // He tries not to. He really does.
    case 'hold':
      b.x = to(b.x, clamp(p.x, lo + 130, hi - 130), (b.tm < 0.95 * quick ? 150 : 0) * DT);
      b.y = to(b.y, high - 34, 60 * DT);
      if (b.tm > 1.4 * quick) {
        go('fall');
        b.vy = -160;
        w.say('sneeze', { x: b.x, y: b.y - 60 });
      }
      break;
    case 'fall':
      b.vy = Math.min(1100, (b.vy || 0) + 2600 * DT);
      b.y = Math.min(floor, b.y + b.vy * DT);
      if (b.y >= floor) {
        w.say('slam', { x: b.x, y: floor });
        for (const d of [-1, 1])
          w.things.push(make(w, { t: 'wave', id: 960, x: b.x + d * 110, y: floor, face: d, w: 44, h: 46, foam: true }));
        b.soft = true;
        b.taken = 0;
        b.len = 2.4 + ease * 0.3;
        go('dizzy');
      }
      break;
    case 'dizzy':
      b.y = to(b.y, floor, 900 * DT);
      if (b.tm > b.len) {
        b.soft = false;
        go('drift');
        b.wait = 1;
      }
      break;
    case 'shake':
      if (b.tm > 0.45) {
        for (const q of w.players)
          if (Math.abs(q.x - b.x) < 160 && !q.out && !q.far) {
            q.vx = (sign(q.x - b.x) || 1) * 420;
            q.vy = -300;
            q.stun = 0.12;
            q.ground = false;
          }
        w.say('shove', { x: b.x, y: b.y });
        go('drift');
        b.wait = 1;
      }
      break;
    case 'ouch':
      if (b.tm > 1.3) {
        go('drift');
        b.wait = 0.7;
      }
      break;
    case 'end':
      b.y = to(b.y, floor, 400 * DT);
      if (b.tm > 3.2) {
        w.guest = { x: b.x, y: b.y, who: 'storm' };
        w.boss = null;
        w.locked = null;
        w.say('open');
      }
      break;
  }
  b.x = clamp(b.x, lo + 120, hi - 120);
}

/* ---------- the Night Shift ---------- */
ACT.wish = (w, o) => {
  o.age += DT;
  if (!o.on || !o.left || w.solved.has('sky' + o.k)) return;
  const was = Math.ceil(o.left);
  o.left = Math.max(0, o.left - DT);
  if (!o.left) {
    o.on = false;
    w.say('dim', { x: o.x, y: o.y });
  } else if (Math.ceil(o.left) !== was && o.left < 4) w.say('tick', { x: o.x, y: o.y });
};
ACT.span = () => {};
ACT.tug = (w, o) => {
  const z = w.L.winds[o.n],
    e = z.beat[0] + z.beat[1],
    c = (w.t + (z.at || 0)) % e,
    q = c > e - 1;
  if (q && !o.told && w.nearest(o.x, o.y)[1] < 1500) w.say('rumble', { x: o.x, y: o.y });
  o.told = q;
};
// Everybody on the day shift is asleep. A spin, a hard landing or a bubble right beside them, and they are not asleep anymore.
ACT.dozer = (w, o) => {
  o.age += DT;
  if (drift(w, o)) {
    o.awake = 0;
    return;
  }
  const [p, d] = w.nearest(o.x, o.y - 20);
  if (!o.awake) {
    o.x = to(o.x, o.x0, 90 * DT);
    o.y = to(o.y, o.y0, 90 * DT);
    for (const q of w.players)
      if (!q.out && !q.away && !q.down && Math.hypot(q.x - o.x, q.y - 40 - o.y) < 250 && (q.spin > 0 || (q.dive && !q.poise))) {
        o.awake = 4.5;
        w.say('huh', { x: o.x, y: o.y - 50 });
        return;
      }
    return;
  }
  o.awake = Math.max(0, o.awake - DT);
  if (o.awake > 4.1 || p.out) return;
  const dx = p.x - o.x,
    dy = p.y - 34 - (o.y - 24);
  o.face = sign(dx) || -1;
  if (Math.abs(o.x - o.x0) < 520) {
    o.x += (dx / (d || 1)) * 165 * DT;
    o.y += (dy / (d || 1)) * 165 * DT;
  }
};

/* ---------- Hoot, the night watch: three days without any sleep ---------- */
// Nothing is over for him until the moon goes down. The stars in his room play a lullaby, if all of them are lit at the same time.
function owlStep(w, b) {
  const B = w.L.boss,
    lo = B.wall[0] * T,
    hi = (B.wall[1] + 1) * T,
    floor = B.y,
    high = floor - 300,
    ease = Math.min(3, w.tries || 0),
    quick = [1, 0.88, 0.78, 1][b.part] * (1 + ease * 0.12) * w.haste,
    [p] = w.prey(b),
    S = w.things.filter((o) => o.t === 'wish' && o.k === 'boss');
  b.tm += DT;
  b.flash = Math.max(0, b.flash - DT);
  const go = (st) => {
      b.st = st;
      b.tm = 0;
      b.done1 = false;
    },
    out = (o) => {
      if (o?.on) {
        o.on = false;
        o.left = 0;
        w.say('dim', { x: o.x, y: o.y });
      }
    },
    dark = () =>
      S.forEach((o) => {
        o.on = false;
        o.left = 0;
      });
  b.calm = !(b.st === 'swoop' && b.tm > 0.7 * quick);
  if (b.st !== 'swoop') b.face = sign(p.x - b.x) || b.face;
  switch (b.st) {
    case 'intro':
      if (b.tm > 2.3) {
        go('drift');
        b.wait = 0.7;
      }
      break;
    case 'drift':
      b.x = to(b.x, clamp(p.x + (Math.sin(w.t * 0.7) > 0 ? 270 : -270), lo + 110, hi - 110), (150 + b.part * 30) * DT);
      b.y = to(b.y, high + Math.sin(b.tm * 3) * 14, 330 * DT);
      if (b.tm > b.wait * quick) {
        const pick = [
          ['swoop', 'feathers'],
          ['swoop', 'feathers', 'flap'],
          ['feathers', 'swoop', 'flap', 'swoop'],
        ][b.part];
        go(pick[b.n++ % pick.length]);
        b.left = 3 + b.part;
        w.say(b.st === 'swoop' ? 'hoot' : 'tell', { st: 'throw', x: b.x, y: b.y - 60 });
        b.from = [b.x, b.y];
      }
      break;
    case 'swoop': {
      const c = 0.7 * quick,
        L = 1.25 * (1 + ease * 0.08);
      if (b.tm < c) {
        b.face = sign(p.x - b.x) || b.face;
        b.y -= 24 * DT;
        b.from = [b.x, b.y];
        b.to = [clamp(p.x + (p.x - b.x), lo + 110, hi - 110), clamp(p.y - 6, floor - 260, floor - 6)];
      } else {
        const q = Math.min(1, (b.tm - c) / L);
        b.x = b.from[0] + (b.to[0] - b.from[0]) * q;
        b.y = b.from[1] + (b.to[1] - b.from[1]) * Math.sin(Math.PI * q);
        if (b.part) for (const o of S) if (o.on && Math.hypot(o.x - b.x, o.y - b.y) < 84) out(o);
        if (q >= 1) {
          go('drift');
          b.wait = 0.8;
        }
      }
      break;
    }
    case 'feathers':
      if (b.tm > 0.55 * quick && !b.done1) {
        b.done1 = true;
        w.say('throw', { x: b.x, y: b.y });
        w.volley(p, (q) => {
          const a = Math.atan2(q.y - 40 - (b.y - 50), q.x - b.x),
            n = b.left;
          for (let i = 0; i < n; i++) {
            const z = a + (i - (n - 1) / 2) * 0.26;
            w.shots.push({
              kind: 'rock',
              feather: true,
              x: b.x,
              y: b.y - 40,
              w: 28,
              h: 28,
              vx: Math.cos(z) * 330,
              vy: Math.sin(z) * 330,
              g: 0,
              age: 0,
            });
          }
        });
      }
      if (b.tm > 1.2) {
        go('drift');
        b.wait = 0.8;
      }
      break;
    // Big wings make a lot of wind, and one of the stars goes out.
    case 'flap':
      if (b.tm > 0.5) {
        if (!b.done1) {
          b.done1 = true;
          w.say('flap', { x: b.x, y: b.y - 50 });
          out(S.filter((o) => o.on).sort((m, n) => n.left - m.left)[0]);
        }
        for (const q of w.players)
          if (!q.out && !q.far && !q.down && !q.away) {
            const nx = q.x + sign(q.x - b.x || 1) * 150 * DT;
            if (q.clear(nx, q.y)) q.x = nx;
          }
      }
      if (b.tm > 1.3) {
        go('drift');
        b.wait = 0.8;
      }
      break;
    case 'lull':
      b.soft = false;
      b.y = to(b.y, floor, 420 * DT);
      b.x += Math.sin(b.tm * 5) * 60 * DT;
      if (b.y >= floor && b.tm > 0.7) {
        b.soft = true;
        b.taken = 0;
        b.len = 3.6 + ease * 0.4;
        w.say('snore', { x: b.x, y: b.y - 90 });
        go('dizzy');
      }
      break;
    case 'dizzy':
      b.y = to(b.y, floor, 900 * DT);
      if (b.tm > b.len) {
        b.soft = false;
        dark();
        go('drift');
        b.wait = 1.1;
      }
      break;
    case 'shake':
      if (b.tm > 0.45) {
        dark();
        for (const q of w.players)
          if (Math.abs(q.x - b.x) < 160 && !q.out && !q.far) {
            q.vx = (sign(q.x - b.x) || 1) * 420;
            q.vy = -300;
            q.stun = 0.12;
            q.ground = false;
          }
        w.say('shove', { x: b.x, y: b.y });
        go('drift');
        b.wait = 1;
      }
      break;
    case 'ouch':
      if (b.tm > 1.3) {
        dark();
        go('drift');
        b.wait = 0.7;
      }
      break;
    case 'end':
      b.y = to(b.y, floor, 400 * DT);
      if (b.tm > 3.2) {
        w.guest = { x: b.x, y: b.y, who: 'owl' };
        w.boss = null;
        w.locked = null;
        w.say('open');
      }
      break;
  }
  b.x = clamp(b.x, lo + 100, hi - 100);
}

/* ---------- the Moon ---------- */
// Dust bunnies. They hop high and slowly, like everything up there.
ACT.hopper = (w, o) => {
  o.age += DT;
  if (drift(w, o)) {
    o.vy = 0;
    return;
  }
  const [p, d] = w.nearest(o.x, o.y);
  if (o.air) {
    o.vy += 760 * DT;
    const nx = o.x + o.vx * DT;
    if (!w.solid(Math.floor((nx + sign(o.vx) * 26) / T), Math.floor((o.y - 12) / T))) o.x = nx;
    const ny = o.y + o.vy * DT,
      c = Math.floor(o.x / T),
      r = Math.floor((ny + 0.5) / T);
    if (o.vy > 0 && w.solid(c, r)) {
      o.y = r * T;
      o.air = false;
      o.vy = o.vx = 0;
      o.rest = 0.8 + w.rnd() * 0.5;
    } else o.y = ny;
    if (o.y > w.H * T + 90) o.dead = true;
    return;
  }
  o.rest = (o.rest ?? 0.6) - DT;
  if (o.rest > 0 || d > 760) return;
  o.face = sign(d < 520 ? p.x - o.x : o.x0 - o.x) || 1;
  const far = Math.floor((o.x + o.face * 170) / T),
    r = Math.floor((o.y + 4) / T);
  if (!w.solid(far, r) && !w.solid(far, r + 1)) o.face *= -1;
  o.vx = o.face * 125;
  o.vy = -520;
  o.air = true;
};

/* ---------- Wendell, who is bait ---------- */
// A hook as big as a house, on the line that holds the moon. In soft dust it gets stuck. On hard ground it only bounces.
function hookStep(w, b) {
  const B = w.L.boss,
    lo = B.wall[0] * T,
    hi = (B.wall[1] + 1) * T,
    floor = B.y,
    high = floor - 330,
    ease = Math.min(3, w.tries || 0),
    quick = [1, 0.86, 0.74, 1][b.part] * (1 + ease * 0.12) * w.haste,
    [p] = w.prey(b),
    soft = (x) => B.dust.some(([a, z]) => x > a * T && x < (z + 1) * T);
  b.tm += DT;
  b.flash = Math.max(0, b.flash - DT);
  const go = (st) => {
    b.st = st;
    b.tm = 0;
    b.done1 = false;
  };
  b.calm = !['drop', 'drag'].includes(b.st);
  b.face = sign(p.x - b.x) || b.face;
  switch (b.st) {
    case 'intro':
      if (b.tm > 2.3) {
        go('drift');
        b.wait = 0.8;
      }
      break;
    case 'drift':
      b.x = to(b.x, clamp((lo + hi) / 2 + Math.sin(w.t * 1.1) * 330, lo + 80, hi - 80), 300 * DT);
      b.y = to(b.y, high + Math.abs(Math.sin(w.t * 1.1)) * -30, 420 * DT);
      if (b.tm > b.wait * quick) {
        const pick = [['cast'], ['cast', 'drag'], ['cast', 'cast', 'drag']][b.part];
        go(pick[b.n++ % pick.length]);
        w.say('tell', { st: 'slam', x: b.x, y: b.y });
        if (b.st === 'drag') b.way = p.x > (lo + hi) / 2 ? -1 : 1;
      }
      break;
    // It hangs over her for a moment, and then it comes down.
    case 'cast':
      if (b.tm < 0.62 * quick) {
        b.x = to(b.x, clamp(p.x, lo + 60, hi - 60), (440 + b.part * 60) * DT);
        b.y = to(b.y, high - 20, 200 * DT);
      } else if (b.tm > 0.98 * quick) {
        b.vy = 200;
        go('drop');
      }
      break;
    case 'drop':
      b.vy = Math.min(1250, b.vy + 3600 * DT);
      b.y = Math.min(floor, b.y + b.vy * DT);
      if (b.y >= floor) {
        if (soft(b.x)) {
          w.say('stuckin', { x: b.x, y: floor });
          b.soft = true;
          b.taken = 0;
          b.len = 2.6 + ease * 0.3;
          go('dizzy');
        } else {
          w.say('clang', { x: b.x, y: floor - 20, dir: b.face });
          w.say('slam2', { x: b.x, y: floor });
          for (const d of [-1, 1]) w.things.push(make(w, { t: 'wave', id: 960, x: b.x + d * 60, y: floor, face: d, w: 44, h: 46 }));
          go('up');
        }
      }
      break;
    case 'up':
      b.y = to(b.y, high, 700 * DT);
      if (b.tm > 0.7) {
        go('drift');
        b.wait = 0.6;
      }
      break;
    // Right across the room, just above the floor.
    case 'drag':
      if (b.tm < 0.8 * quick) {
        b.x = to(b.x, b.way > 0 ? lo + 70 : hi - 70, 900 * DT);
        b.y = to(b.y, floor - 4, 620 * DT);
      } else {
        b.x += b.way * (430 + b.part * 40) * (1 - ease * 0.07) * DT;
        if (b.way > 0 ? b.x > hi - 72 : b.x < lo + 72) {
          go('up');
          w.say('bonk', { x: b.x, y: floor - 60 });
        }
      }
      break;
    case 'dizzy':
      b.y = floor;
      if (b.tm > b.len) {
        b.soft = false;
        go('up');
      }
      break;
    case 'shake':
      if (b.tm > 0.45) {
        for (const q of w.players)
          if (Math.abs(q.x - b.x) < 160 && !q.out && !q.far) {
            q.vx = (sign(q.x - b.x) || 1) * 420;
            q.vy = -300;
            q.stun = 0.12;
            q.ground = false;
          }
        w.say('shove', { x: b.x, y: b.y });
        go('up');
      }
      break;
    case 'ouch':
      if (b.tm > 1.3) {
        if (b.part === 2)
          for (const d of [-1, 1])
            w.things.push(make(w, { t: 'hopper', id: 970, called: true, x: clamp(b.x + d * 330, lo + 60, hi - 60), y: floor, face: -d }));
        go('up');
      }
      break;
    case 'end':
      b.y = floor;
      if (b.tm > 3.2) {
        w.guest = { x: b.x, y: b.y, who: 'hook' };
        w.boss = null;
        w.locked = null;
        w.say('open');
      }
      break;
  }
  b.x = clamp(b.x, lo + 60, hi - 60);
}
