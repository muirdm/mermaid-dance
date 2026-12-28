// One world on up to four screens. No drawing and no network in here, so the tests can play it too.
// The host's computer runs the world. The others show it a moment late (an Echo), and each one runs only its own mermaid, so that she always moves the instant a key goes down.
// What she does to the world is decided on the screen where it happened, and the host is told. If it looked like a hit, it was one.
import { World, Player, DT, T, FEEL, ZAP, bossBody } from './sim.js';
const r1 = (v) => Math.round(v * 10) / 10,
  r2 = (v) => Math.round(v * 100) / 100,
  sign = Math.sign,
  hit = (a, b) => a.x - a.w / 2 < b.x + b.w / 2 && a.x + a.w / 2 > b.x - b.w / 2 && a.y - a.h < b.y && a.y > b.y - b.h,
  box = (o, w, h) => ({ x: o.x, y: o.y, w, h });
export const EVERY = 0.05; // how often the host tells the others: twenty times a second
// What the others never need to hear about a thing. Some of it they work out for themselves.
const QUIET = new Set([
    'x',
    'y',
    'vx',
    'vy',
    'dy',
    'px',
    'py',
    'age',
    'tm',
    'life',
    'sp',
    'spun',
    'squish',
    'cool',
    'seen',
    'air',
    'fell',
    'loose',
    'nid',
    'dead',
    'was',
    'creak',
    'ajar',
    'fly',
    'speed',
    'speed0',
    'whole',
    'key',
    'wobble',
  ]),
  COUNTS = { bub: 5, gone: 0.01, daze: 0.5, left: null, pull: 0.3 };
const plain = (v) =>
  v !== null &&
  v !== undefined &&
  typeof v !== 'function' &&
  (typeof v !== 'object' || (Array.isArray(v) && v.every((q) => typeof q !== 'object' || Array.isArray(q))));
const about = (o) => {
  const f = {};
  for (const k in o) {
    if (QUIET.has(k)) continue;
    let v = o[k];
    if (k === 'open' && o.t === 'chest') continue;
    if (k in COUNTS) v = typeof v === 'number' && v > 0 ? (k === 'left' ? Math.ceil(v) : 1) : 0;
    if (!plain(v)) continue;
    f[k] = typeof v === 'number' ? r2(v) : v;
  }
  return f;
};
const whole = (o) => ({ ...about(o), nid: o.nid, x: r1(o.x), y: r1(o.y), age: r2(o.age || 0), ...(o.speed ? { speed: o.speed } : {}) });
const bossSays = (b) => {
  if (!b) return null;
  const f = {};
  for (const k in b) {
    if (['prey', 'goal', 'was', 'since', 'px', 'py'].includes(k)) continue;
    if (plain(b[k])) f[k] = typeof b[k] === 'number' ? r2(b[k]) : b[k];
  }
  return f;
};
const FACTS = {
  order: (w) => w.order,
  woke: (w) => w.woke,
  night: (w) => w.night,
  miss: (w) => w.miss,
  solved: (w) => [...w.solved],
  high: (w) => w.tide?.high ?? null,
  halt: (w) => [...w.halt],
  jets: (w) => w.jets.map((j) => +!!j.on),
  locked: (w) => w.locked || null,
  gather: (w) => w.gather || null,
  beaten: (w) => !!w.beaten,
  guest: (w) => (w.guest ? { x: r1(w.guest.x), y: r1(w.guest.y), who: w.guest.who || null } : null),
  at: (w) => ({ x: r1(w.at.x), y: r1(w.at.y), fl: !!w.at.fl }),
  over: (w) => (w.over && w.door ? w.door.nid : null),
  party: (w) => w.party,
};

/* ---------- a mermaid, in numbers ---------- */
const STATES = ['idle', 'run', 'up', 'top', 'down', 'dive', 'hurt', 'swim', 'float', 'tube'];
export const pose = (p, up, era) => [
  r1(p.x),
  r1(p.y),
  Math.round(p.vx),
  Math.round(p.vy),
  p.face,
  STATES.indexOf(p.state),
  r2(p.spin),
  (p.dive ? 1 : 0) + (p.ground ? 2 : 0) + (p.wet ? 4 : 0) + (p.tube ? 8 : 0) + (p.out ? 16 : 0) + (p.away ? 32 : 0) + (up ? 64 : 0),
  r2(p.poise),
  p.hearts,
  r2(p.safe),
  p.down ? 1 : 0,
  r2(p.glow),
  r2(p.shield),
  r2(p.inside),
  p.on?.nid || 0,
  r2(p.land),
  era,
];
export function follow(p, a, w, over) {
  if (!Array.isArray(a) || a.length < 18 || a.some((v) => typeof v !== 'number' || !Number.isFinite(v))) return;
  const [x, y, vx, vy, face, st, spin, bits, poise, hearts, safe, down, glow, shield, inside, on, land] = a;
  Object.assign(p, {
    vx,
    vy,
    face: face < 0 ? -1 : 1,
    state: STATES[st] || 'idle',
    hearts,
    safe,
    glow,
    shield,
    inside,
    dive: !!(bits & 1),
    ground: !!(bits & 2),
    wet: !!(bits & 4),
    tube: bits & 8 ? {} : null,
    away: !!(bits & 32),
    poise,
  });
  if (spin && !p.spin) p.spin = spin;
  if (land && !p.land) p.land = land;
  p.down = down ? p.down || DT : 0;
  p.on = on ? w.things.find((o) => o.nid === on) || null : null;
  const same = !!(bits & 64) === !!w.upside,
    far = Math.hypot(x - p.x, y - p.y) > 260;
  p.out = bits & 16 ? { x, y, fx: x, fy: y } : null;
  if (!same) return;
  if (far || !p.seenOnce) {
    p.x = x;
    p.y = y;
    p.next = null;
    p.seenOnce = true;
  } else p.next = { x, y, t: over };
}

// At home everybody runs her own mermaid, and the others only see where she is. The doors are closer together on an upright screen, so places are counted in doors from the middle.
const doorsOff = (x, H) => {
    const [a, b] = H.at,
      d = Math.abs(x - H.x);
    return Math.sign(x - H.x) * (d < a ? d / a : 1 + (d - a) / (b - a));
  },
  backTo = (u, H) => {
    const [a, b] = H.at,
      d = Math.abs(u);
    return H.x + Math.sign(u) * (d < 1 ? d * a : a + (d - 1) * (b - a));
  };
export const placed = (p, H) => {
  const a = pose(p, false, 0);
  a[0] = Math.round(doorsOff(p.x, H) * 1000) / 1000;
  a[1] = Math.round((p.y - H.y) * 10) / 10;
  a[15] = 0;
  return a;
};
export const found = (a, H) =>
  Array.isArray(a) && a.every(Number.isFinite) && Math.abs(a[0]) < 9 ? [backTo(a[0], H), a[1] + H.y, ...a.slice(2)] : null;

// A little helper does not make anything harder for the others.
const grown = (w) => Math.max(1, w.players.filter((p) => !p.easy).length);
/* ---------- the host's side ---------- */
export class Host {
  constructor(w) {
    this.w = w;
    w.team = true;
    w.lend = (q) => this.gifts.push(q.seat);
    this.things = new Map();
    this.shots = new Map();
    this.facts = {};
    this.boss = null;
    this.grid = w.g.slice();
    this.up = !!w.upside;
    this.events = [];
    this.gifts = [];
    this.since = 0;
    this.seq = 0;
    this.sink();
  }
  sink() {
    for (const o of this.w.things) this.things.set(o.nid, { x: r1(o.x), y: r1(o.y), f: about(o) });
    for (const k in FACTS) this.facts[k] = JSON.stringify(FACTS[k](this.w));
  }
  player(seat) {
    return this.w.players.find((p) => p.seat === seat);
  }
  // Where a newcomer appears: beside whoever is doing well, on the last good ground she stood on.
  spot() {
    const w = this.w,
      q = w.players.find((p) => !p.down && !p.out && !p.away && !p.far) || w.players.find((p) => !p.down && !p.out) || w.players[0];
    if (q.far) return [q.x, q.y];
    const h = !!q.home.fl === !!w.upside ? q.home : q.homes[+!!w.upside] || q;
    return [h.x, h.y];
  }
  come(seat, more = {}) {
    this.go(seat);
    const w = this.w,
      [x, y] = this.spot(),
      n = (k, d, a, b) => (Number.isFinite(more[k]) ? Math.max(a, Math.min(b, more[k])) : d),
      p = new Player(w, { magnet: n('magnet', 46, 46, 150), hearts: n('hearts', FEEL.hearts, 1, 9) }, x, y);
    Object.assign(p, { far: true, seat, out: { x, y }, reach: n('reach', FEEL.spinR, 90, 140) });
    p.easy = !!more.easy;
    w.players.push(p);
    w.crowd(grown(w));
    // Pearls that she has not found yet are there again.
    const dx = [0, -46, 46, 92][seat] || 0;
    if (p.clear(x + dx, y) && w.solid(Math.floor((x + dx) / T), Math.floor((y + 6) / T))) {
      p.x += dx;
      p.out.x += dx;
    }
    const has = new Set(Array.isArray(more.pearls) ? more.pearls : []);
    w.L.things.forEach((o) => {
      if (
        o.t === 'pearl' &&
        !has.has(o.n) &&
        w.got.pearls.has(o.n) &&
        !w.taken.has(o.n) &&
        !w.things.some((q) => q.t === 'pearl' && q.n === o.n)
      ) {
        w.lacks.add(o.n);
        w.spare1?.(o);
        w.things.push(w.fresh(o));
      }
    });
    return p;
  }
  go(seat) {
    const w = this.w,
      p = this.player(seat);
    if (!p || !p.far) return;
    p.gone = true;
    w.players = w.players.filter((q) => q !== p);
    w.crowd(grown(w));
  }
  // Everything there is, for somebody who has only just come.
  all(seat) {
    const w = this.w;
    const p = this.player(seat);
    return {
      t: 'w',
      full: 1,
      q: this.seq,
      T: r2(w.t),
      up: !!w.upside,
      era: w.era,
      n: [...this.things.keys()]
        .map((id) => w.things.find((o) => o.nid === id))
        .filter((o) => o && !o.dead)
        .map(whole),
      shots: w.shots.filter((s) => !s.show && !s.ours && this.shots.has(s.nid)).map((s) => this.shot(s)),
      w: Object.fromEntries(Object.entries(this.facts).map(([k, v]) => [k, JSON.parse(v)])),
      tide: w.tide ? r1(w.tide.y) : null,
      boss: this.boss,
      g: this.diff(w.L.g, this.up, this.grid),
      to: [r1(p.x), r1(p.y)],
    };
  }
  shot(s) {
    const { from, ...o } = s;
    return { ...Object.fromEntries(Object.entries(o).filter(([, v]) => plain(v))), x: r1(s.x), y: r1(s.y), vx: r1(s.vx), vy: r1(s.vy) };
  }
  diff(first, up, now) {
    const w = this.w,
      a = up ? turned(first, w.W, w.H) : first,
      out = [];
    for (let i = 0; i < now.length; i++) if (a[i] !== now[i]) out.push(i, now[i]);
    return out;
  }
  note(events) {
    for (const e of events) {
      if (e.e === 'say' || e.e === 'shut' || e.e === 'empty') continue;
      const o = {};
      for (const k in e) if (typeof e[k] !== 'object' && typeof e[k] !== 'function') o[k] = typeof e[k] === 'number' ? r1(e[k]) : e[k];
      this.events.push(o);
    }
  }
  // What has changed since last time. The same news goes to everybody.
  news(dt) {
    this.since += dt;
    if (this.since < EVERY) return null;
    this.since = Math.min(this.since - EVERY, EVERY);
    const w = this.w,
      m = { t: 'w', q: ++this.seq, T: r2(w.t), up: !!w.upside, era: w.era },
      move = [],
      kinds = [],
      fresh = [],
      seen = new Set();
    if (!!w.upside !== this.up) {
      this.up = !!w.upside;
      this.grid = turned(this.grid, w.W, w.H);
    }
    for (const o of w.things) {
      if (o.dead) continue;
      seen.add(o.nid);
      const x = r1(o.x),
        y = r1(o.y),
        was = this.things.get(o.nid);
      if (!was) {
        this.things.set(o.nid, { x, y, f: about(o) });
        fresh.push(whole(o));
        continue;
      }
      if (x !== was.x || y !== was.y) {
        move.push(o.nid, x, y);
        was.x = x;
        was.y = y;
      }
      const f = about(o),
        d = {};
      let any = false;
      for (const k in f)
        if (f[k] !== was.f[k] && JSON.stringify(f[k]) !== JSON.stringify(was.f[k])) {
          d[k] = f[k];
          any = true;
        }
      if (any) {
        kinds.push([o.nid, d]);
        was.f = f;
      }
    }
    const gone = [];
    for (const id of this.things.keys())
      if (!seen.has(id)) {
        gone.push(id);
        this.things.delete(id);
      }
    if (move.length) m.m = move;
    if (kinds.length) m.k = kinds;
    if (fresh.length) m.n = fresh;
    if (gone.length) m.d = gone;
    const shots = [],
      live = new Set();
    for (const s of w.shots) {
      if (s.show || s.kind === 'bubble') continue;
      s.nid ||= w.nid = w.nid + 1;
      live.add(s.nid);
      const was = this.shots.get(s.nid);
      if (was !== (s.ours ? 2 : 1)) {
        this.shots.set(s.nid, s.ours ? 2 : 1);
        shots.push(this.shot(s));
      }
    }
    const ended = [...this.shots.keys()].filter((id) => !live.has(id));
    for (const id of ended) this.shots.delete(id);
    if (shots.length) m.s = shots;
    if (ended.length) m.x = ended;
    const facts = {};
    let any = false;
    for (const k in FACTS) {
      const v = FACTS[k](w),
        j = JSON.stringify(v);
      if (j !== this.facts[k]) {
        this.facts[k] = j;
        facts[k] = v;
        any = true;
      }
    }
    if (any) m.w = facts;
    if (w.tide) m.tide = r1(w.tide.y);
    const b = bossSays(w.boss);
    if (b) {
      if (!this.boss) m.boss = b;
      else {
        const d = {};
        for (const k in b) if (JSON.stringify(b[k]) !== JSON.stringify(this.boss[k])) d[k] = b[k];
        m.b = d;
      }
    } else if (this.boss) m.boss = null;
    this.boss = b;
    const g = [];
    for (let i = 0; i < w.g.length; i++)
      if (w.g[i] !== this.grid[i]) {
        g.push(i, w.g[i]);
        this.grid[i] = w.g[i];
      }
    if (g.length) m.g = g;
    m.p = w.players.map((p) => [p.seat, pose(p, w.upside, w.era)]);
    if (this.events.length) {
      m.e = this.events;
      this.events = [];
    }
    if (this.gifts.length) {
      m.gifts = this.gifts;
      this.gifts = [];
    }
    return m;
  }
  // One of the others did something. Her own mermaid she decides about herself. Everything else is looked at first: is it still there, and does it still make sense?
  hear(seat, m) {
    const w = this.w,
      p = this.player(seat);
    if (!p || !p.far) return [];
    if (m.p && m.era === w.era) follow(p, m.p, w, EVERY);
    const froze = w.froze,
      thing = (id) => w.things.find((o) => o.nid === id && !o.dead),
      num = (v) => (Number.isFinite(v) ? v : 0);
    w.by = seat;
    if (m.era === w.era)
      for (const a of Array.isArray(m.a) ? m.a.slice(0, 40) : []) {
        const [k, id, q, z, any] = a,
          o = thing(id);
        switch (k) {
          case 'beat':
            if (o?.foe) w.hitFoe(o, sign(num(q)), !!z);
            break;
          case 'bub':
            if (o?.foe && !o.bub && !o.heavy) {
              w.catch1(o);
              w.say('caught', { x: o.x, y: o.y - o.h / 2, n: w.things.filter((s) => s.bub && !s.dead).length, t: o.t, st: o.st });
            }
            break;
          case 'boss':
            w.hitTheBoss(1, num(q), num(z), !!any);
            break;
          case 'tap':
            if (o) w.tap(o);
            break;
          case 'smash':
            if (!!z === !!w.upside) w.smash(num(id), num(q));
            break;
          case 'flip':
            if (!!id === !!w.upside) w.flip();
            break;
          case 'clam':
            if (o?.t === 'clam' && !o.open) {
              for (const c of w.things) if (c.t === 'clam') c.open = false;
              o.open = true;
              w.at = w.upside ? { x: o.x, y: num(z), fl: true } : { x: o.x, y: o.y };
              w.say('saved', { x: o.x, y: o.y - 40 });
              w.free(o);
            }
            break;
          case 'chest':
            if (o?.t === 'chest') w.say('chest', { x: o.x, y: o.y - 40, gives: o.gives });
            break;
          case 'wish':
            if (o?.t === 'wish') w.light1(o);
            break;
          case 'spark':
            if (o?.t === 'spark' && !o.gone) o.gone = 0.01;
            break;
          case 'gate':
            if (o?.t === 'gate' && !w.over && !w.boss) {
              w.over = true;
              w.door = o;
              w.say('finish');
              w.gatherAt(o);
            }
            break;
          case 'wake':
            if (!w.boss && w.L.boss && !w.beaten) w.wakeUp(num(id), num(q));
            break;
          case 'bat': {
            const s = w.shots.find((v) => v.nid === id && !v.ours);
            if (s) w.sendBack(s, num(q), p);
            break;
          }
          case 'spent': {
            const s = w.shots.find((v) => v.nid === id);
            if (s) s.dead = true;
            break;
          }
          case 'guard': {
            const f = this.player(id);
            if (f) w.guard(f);
            break;
          }
        }
      }
    w.by = undefined;
    w.froze = froze;
    const out = [];
    for (const e of Array.isArray(m.e) ? m.e.slice(0, 40) : []) {
      if (!e || !HERS.has(e.e)) continue;
      const o = { by: seat };
      for (const k in e) if (typeof e[k] === 'string' ? e[k].length < 20 : Number.isFinite(e[k]) || typeof e[k] === 'boolean') o[k] = e[k];
      o.by = seat;
      if (o.e === 'blow') bubble(w, o, p);
      out.push(o);
    }
    this.note(out);
    return out;
  }
}
// What the others may see and hear of somebody's own mermaid.
const HERS = new Set([
  'jump',
  'double',
  'spin',
  'dive',
  'thud',
  'splash',
  'kick',
  'blow',
  'ouch',
  'float',
  'sponge',
  'wobble',
  'spat',
  'slurp',
  'boing',
  'zip',
  'stomp',
  'unshield',
  'shield',
  'sunk',
  'freed',
  'honk',
  'boop',
]);
const bubble = (w, e, p) =>
  w.shots.push({ kind: 'bubble', ours: true, show: true, from: p, x: e.bx, y: e.by1, w: 34, h: 34, vx: e.vx, vy: e.vy, age: 0 });
const turned = (a, W, H) => {
  const b = new Uint8Array(a.length);
  for (let y = 0; y < H; y++) b.set(a.subarray(y * W, (y + 1) * W), (H - 1 - y) * W);
  return b;
};

/* ---------- everybody else's side ---------- */
// The things that a screen has already shown by itself, so they are not shown a second time when the host says so too.
const SHOWN = new Set([
  'chest',
  'beat',
  'clang',
  'smash',
  'wish',
  'bosshit',
  'clink',
  'caught',
  'saved',
  'spark',
  'knock',
  'finish',
  'shield',
  'pop',
]);
export class Echo extends World {
  constructor(level, { player = {}, seat, got }) {
    super(level, { players: [player], got });
    this.far = this.team = true;
    this.seat = seat;
    this.players[0].seat = seat;
    this.things = [];
    this.lamps = [];
    this.beam = [];
    this.asked = [];
    this.line = [];
    this.pt = null;
    this.late = 0.1;
    this.full = false;
    this.heard = [];
    this.dry = 0;
    this.early = new Map();
    this.next1 = 0;
  }
  spawnAll() {
    this.things = [];
    this.lamps = [];
    this.boss = null;
    this.locked = null;
  }
  ask(...a) {
    this.asked?.push(a);
  }
  // A big message can be overtaken by the small ones behind it. They are numbered, and played in order.
  take(m) {
    if (!m.full) {
      if (this.early.size < 400) this.early.set(m.q, m);
      while (this.full && this.early.has(this.next1)) {
        const n = this.early.get(this.next1);
        this.early.delete(this.next1++);
        if (Number.isFinite(n.T)) this.line.push(n);
      }
      return;
    }
    if (m.full) {
      this.next1 = m.q + 1;
      for (const k of this.early.keys()) if (k <= m.q) this.early.delete(k);
      this.full = true;
      this.line = [];
      if (!!m.up !== !!this.upside) this.flip1();
      this.things = (m.n || []).map((o) => this.open1(o));
      this.era = m.era;
      this.g = Uint8Array.from(this.L.g);
      if (this.upside) this.g = turned(this.g, this.W, this.H);
      this.grid(m.g);
      this.boss = m.boss ? { ...m.boss } : null;
      this.shots = (m.shots || []).map((s) => ({ ...s, show: !!s.ours }));
      this.fact(m.w || {}, true);
      if (this.tide && m.tide !== null) this.tide.y = m.tide;
      this.t = this.pt = m.T;
      this.last = { T: m.T };
      const p = this.players[0];
      p.x = m.to[0];
      p.y = Math.max(100, m.to[1] - 420);
      p.home = { x: m.to[0], y: m.to[1], fl: !!this.upside };
      p.homes = { [+!!this.upside]: p.home };
      p.send(m.to[0], m.to[1], false);
      this.relight();
    }
  }
  open1(o) {
    return { vx: 0, vy: 0, dy: 0, ...o, ...(o.t === 'chest' ? { open: this.got.chests.has(o.gives) } : {}) };
  }
  relight() {
    this.lamps = this.things.filter((o) => o.t === 'lamp');
    this.shine();
  }
  grid(g) {
    if (g) for (let i = 0; i < g.length; i += 2) this.g[g[i]] = g[i + 1];
  }
  flip1() {
    World.prototype.flip.call(this, true);
    this.players[0].safe = Math.max(this.players[0].safe, 0.35);
  }
  // Only the host turns the world over. She asks, and it happens a moment later.
  flip() {
    this.ask('flip', !!this.upside);
  }
  fact(f, quiet) {
    const p = this.players[0];
    for (const k of ['order', 'woke', 'night', 'miss', 'gather', 'beaten', 'guest', 'at', 'party']) if (k in f) this[k] = f[k];
    if (f.solved) this.solved = new Set(f.solved);
    if (f.halt) this.halt = new Set(f.halt);
    if (f.jets) this.jets.forEach((j, i) => (j.on = !!f.jets[i]));
    if ('high' in f && this.tide) this.tide.high = f.high;
    if ('locked' in f) {
      const was = this.locked;
      this.locked = f.locked;
      if (this.locked && !was) quiet ? (p.home = { x: this.gather[0], y: this.gather[1], fl: !!this.upside }) : this.fetch();
    }
    if (f.over && !this.over) {
      const o = this.things.find((q) => q.nid === f.over);
      if (o) {
        this.over = true;
        this.door = o;
        if (!quiet) this.gatherAt(o);
      }
    }
  }
  // The host's news is played back like a film that is always the same moment behind. Between two pictures, everything glides.
  play(dt) {
    if (this.pt === null) return;
    const end = this.line.length ? this.line.at(-1).T : this.last.T,
      want = end - this.late,
      off = want - this.pt;
    this.pt += off > 0.6 || off < -1.5 ? off : dt * (off > 0.05 ? 1.06 : off < -0.05 ? 0.94 : 1);
    if (!this.line.length && this.pt > this.last.T) {
      this.pt = this.last.T;
      if (!this.dry) this.late = Math.min(0.3, this.late + 0.012);
      this.dry = 1;
    } else this.dry = 0;
    this.late = Math.max(0.08, this.late - dt * 0.0015);
    while (this.line.length && this.pt >= this.line[0].T) {
      const m = this.line.shift();
      this.settle(m);
      this.last = m;
    }
    const next = this.line[0];
    this.t = Math.min(this.pt, end);
    if (next && next.moves === undefined) this.aim(next);
    for (const o of this.moved || []) {
      o.vx = o.dy = 0;
    }
    this.moved = [];
    if (!next) return;
    const k = Math.max(0, Math.min(1, (this.pt - this.last.T) / Math.max(0.001, next.T - this.last.T)));
    for (const [o, x0, y0, x1, y1] of next.moves) {
      const x = x0 + (x1 - x0) * k,
        y = y0 + (y1 - y0) * k;
      o.vx = (x - o.x) / DT;
      o.dy = y - o.y;
      o.x = x;
      o.y = y;
      this.moved.push(o);
    }
    if (next.also && this.boss) for (const [q, a, b] of next.also) this.boss[q] = a + (b - a) * k;
    if (next.sea && this.tide) this.tide.y = next.sea[0] + (next.sea[1] - next.sea[0]) * k;
  }
  // Works out where everything is on its way to. What jumps, jumps.
  aim(m) {
    const turn = !!m.up !== !!this.upside;
    m.moves = [];
    if (m.m && !turn && m.era === this.era) {
      const by = new Map(this.things.map((o) => [o.nid, o]));
      for (let i = 0; i < m.m.length; i += 3) {
        const o = by.get(m.m[i]),
          x = m.m[i + 1],
          y = m.m[i + 2];
        if (o && Math.hypot(x - o.x, y - o.y) < 240) m.moves.push([o, o.x, o.y, x, y]);
      }
    }
    const b = this.boss,
      d = m.b;
    if (b && d && !turn) {
      const x = d.x ?? b.x,
        y = d.y ?? b.y;
      if (Math.hypot(x - b.x, y - b.y) < 260) m.moves.push([b, b.x, b.y, x, y]);
      m.also = ['hop', 'rise', 'turn', 'roll', 'spin']
        .filter((k) => Number.isFinite(d[k]) && Number.isFinite(b[k]))
        .map((k) => [k, b[k], d[k]]);
    }
    if (this.tide && Number.isFinite(m.tide)) m.sea = [this.tide.y, m.tide];
  }
  settle(m) {
    if (!!m.up !== !!this.upside) this.flip1();
    const mine = this.players[0],
      by = new Map(this.things.map((o) => [o.nid, o]));
    if (m.d) {
      const gone = new Set(m.d);
      for (const id of gone) {
        const o = by.get(id);
        if (o) {
          o.dead = true;
          if (mine.on === o) mine.on = null;
        }
      }
      this.things = this.things.filter((o) => !gone.has(o.nid));
    }
    if (m.n)
      for (const q of m.n) {
        const o = this.open1(q);
        this.things.push(o);
        by.set(o.nid, o);
      }
    if (m.m)
      for (let i = 0; i < m.m.length; i += 3) {
        const o = by.get(m.m[i]);
        if (o) {
          if (mine.on === o && Math.abs(m.m[i + 1] - o.x) > 240) {
            mine.on = null;
            mine.ground = false;
          }
          o.x = m.m[i + 1];
          o.y = m.m[i + 2];
        }
      }
    let mirror = !!m.n;
    if (m.k)
      for (const [id, d] of m.k) {
        const o = by.get(id);
        if (!o) continue;
        for (const k in d)
          if (k in COUNTS && k !== 'left') o[k] = d[k] ? COUNTS[k] : 0;
          else {
            if (k === 's' && o.t === 'mirror') mirror = true;
            o[k] = d[k];
          }
      }
    if (m.g) this.grid(m.g);
    if (m.x) {
      const gone = new Set(m.x);
      this.shots = this.shots.filter((s) => !s.nid || !gone.has(s.nid));
    }
    if (m.s)
      for (const q of m.s) {
        const s = this.shots.find((v) => v.nid === q.nid);
        if (s) Object.assign(s, q, { mine: false, show: !!q.ours });
        else this.shots.push({ ...q, show: !!q.ours });
      }
    if ('boss' in m) this.boss = m.boss ? { ...m.boss } : null;
    else if (m.b && this.boss) Object.assign(this.boss, m.b);
    if (m.w) this.fact(m.w);
    if (this.tide && Number.isFinite(m.tide)) this.tide.y = m.tide;
    if (mirror) this.relight();
    if (m.era !== this.era) {
      this.era = m.era;
      for (const s of this.shots) s.dead = true;
      mine.down = 0;
      mine.tube = null;
      mine.send(this.at.x, this.at.y, true);
      this.events.push({ e: 'again' });
    }
    if (m.gifts?.includes(this.seat)) {
      mine.shield = 7;
      this.say('shield', { x: mine.x, y: mine.y - 40 });
    }
    if (m.p) {
      const here = new Set();
      for (const [seat, a] of m.p) {
        if (seat === this.seat) continue;
        here.add(seat);
        let p = this.players.find((q) => q.seat === seat);
        if (!p) {
          p = new Player(this, {}, a[0], a[1]);
          p.far = true;
          p.seat = seat;
          this.players.push(p);
        }
        follow(p, a, this, EVERY);
      }
      this.players = this.players.filter((p) => p === mine || here.has(p.seat));
    }
    if (m.e)
      for (const e of m.e) {
        if (e.by === this.seat && (SHOWN.has(e.e) || HERS.has(e.e))) continue;
        if (e.e === 'blow')
          bubble(
            this,
            e,
            this.players.find((q) => q.seat === e.by),
          );
        this.touchedBy(e, mine);
        this.events.push({ ...e, far: true });
      }
  }
  /* ---------- her own mermaid ---------- */
  // Some of what whoever is at the end does happens all at once, and she may be standing there.
  touchedBy(e, p) {
    if (e.e === 'saved' && p.down) {
      p.x = e.x;
      p.y = e.y - 20;
      p.rise(e.x, e.y + 40);
      return;
    }
    const b = this.boss;
    if (!b || p.out || p.down || p.away) return;
    if (e.e === 'slam' && b.t === 'claude' && hit(p.box(), { x: e.x, y: e.y, w: 120, h: 90 })) p.hurt(b.face);
    if (e.e === 'shove') {
      const d = b.t === 'eel' ? 290 : 155;
      if (Math.abs(p.x - b.x) < d) {
        p.vx = (sign(p.x - b.x) || 1) * 420;
        p.vy = -300;
        p.stun = 0.12;
        p.ground = false;
      }
    }
  }
  dangers(p) {
    if (p.out || p.down || p.away || p.tube) return;
    for (const o of this.things) {
      if (o.t === 'wave') {
        if (hit(p.box(), box(o, 36, 38))) p.hurt(o.face);
      } else if (o.t === 'stamp') {
        if (o.st === 'down' && p.on !== o && p.y - 60 > o.y - o.h && hit(p.box(), box(o, o.w - 16, 34))) p.hurt(sign(p.x - o.x) || 1);
      } else if (o.t === 'bolt') {
        if (this.strikes(o) === 2) this.burn(p, o);
      } else if (o.t === 'zap') {
        if (o.age > ZAP[0] && o.age < ZAP[1]) this.burn(p, o);
      } else if (o.t === 'veil') {
        const d = Math.abs(p.x - o.x),
          near = p.y > o.y - o.h && p.y - FEEL.h < o.y;
        if (p.veil === o.nid && (d > 70 || !near)) p.veil = null;
        if (d < 16 && near && p.veil !== o.nid) {
          p.veil = o.nid;
          this.flip();
        }
      } else if (o.t === 'bus' && !this.halt.has(o.lane)) {
        if (p.on === o) {
          p.on = null;
          p.ground = false;
        }
        if (!p.ground && p.vy > 0 && Math.abs(p.x - o.x) < o.w / 2 + 12 && p.y > o.y - 4 && p.y < o.y + 26) {
          p.y = o.y - 5;
          p.vy = -430;
          p.vx = (sign(p.x - o.x) || 1) * 300;
          p.dbl = false;
          p.held = true;
          p.dive = false;
          this.say('honk', { x: o.x, y: o.y });
        }
      }
    }
    for (const s of this.shots)
      if (!s.ours && !s.mine && !s.dead && hit(s, p.box()) && p.hurt(sign(s.vx) || 1)) {
        s.dead = true;
        this.ask('spent', s.nid);
      }
    const b = this.boss;
    if (b?.t === 'owl' && b.st === 'flap' && b.tm > 0.5) {
      const nx = p.x + sign(p.x - b.x || 1) * 150 * DT;
      if (p.clear(nx, p.y)) p.x = nx;
    }
    if (b?.t === 'under' && b.st === 'pull' && b.tm > 0.5) {
      const d = b.x - p.x,
        nx = p.x + sign(d) * Math.min(175, Math.abs(d) * 2) * DT;
      if (p.clear(nx, p.y)) p.x = nx;
    }
    const z = this.tide;
    if (z) {
      const f = z.float,
        top = (Math.round(z.y / T) - f.h) * T;
      if (p.x + 17 > f.x * T && p.x - 17 < (f.x + f.w) * T && p.y > top && p.y - 78 < top + f.h * T) {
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
  }
  step(inputs) {
    const p = this.players[0];
    this.play(DT);
    if (!this.full) return;
    for (const o of this.things) {
      o.age += DT;
      if (o.squish) o.squish = Math.max(0, o.squish - DT);
      if (o.pull) o.pull = Math.max(0, o.pull - DT);
      if (o.bub > 0.05) o.bub = Math.max(0.05, o.bub - DT * 0.2) || 5;
      if (o.daze) o.daze = Math.max(0.01, o.daze);
      if (o.t === 'gate') {
        const near = this.players.some((q) => Math.hypot(q.x - o.x, q.y - o.y) < 330),
          k = this.shut ? 0 : near || this.over ? 1 : 0;
        o.ajar = Math.max(0, Math.min(1, (o.ajar || 0) + sign(k - (o.ajar || 0)) * 3.4 * DT));
      }
    }
    if (this.boss) {
      const b = this.boss;
      b.tm = (b.tm || 0) + DT;
      b.flash = Math.max(0, (b.flash || 0) - DT);
    }
    this.dangers(p);
    if (this.froze > 0) {
      this.froze -= DT;
      p.listen(inputs[0]);
    } else p.step(inputs[0]);
    for (const q of this.players) if (q.far) q.drag();
    this.shotStep();
    this.things = this.things.filter((o) => !o.dead);
    this.talk1();
  }
  // Out of hearts. Her friends carry on, and the host says when everybody has to start again.
  back(p) {
    p.sink();
  }
  strike(o, dir, hard) {
    if (o.tough > 0 && !o.bub && !hard) {
      this.ask('beat', o.nid, dir, 0);
      o.tough--;
      o.daze = 0.5;
      this.froze = 0.045;
      this.say('clang', { x: o.x, y: o.y - o.h, dir });
      return;
    }
    this.ask('beat', o.nid, dir, 1);
    o.dead = true;
    this.froze = 0.045;
    this.say('beat', { x: o.x, y: o.y - o.h / 2, t: o.t, dir });
  }
  catch1(o) {
    o.bub = 5;
    this.ask('bub', o.nid);
  }
  guard(q) {
    this.ask('guard', q.seat);
  }
  hitBoss(n, x, y, any) {
    const b = this.boss;
    if (!b || b.done || b.st === 'intro' || b.st === 'ouch') return false;
    if (!b.soft && !any) {
      this.say('clink', { x, y });
      return false;
    }
    this.ask('boss', 0, r1(x), r1(y), any ? 1 : 0);
    b.flash = 0.16;
    this.froze = 0.07;
    this.say('bosshit', { x, y, left: b.hp, nut: any });
    return true;
  }
  tap(o) {
    this.ask('tap', o.nid);
  }
  bat(s, X) {
    if (s.mine) return true;
    this.ask('bat', s.nid, r1(X));
    this.sendBack(s, X, this.players[0]);
    s.mine = s.show = true;
    return true;
  }
  smash(cx, cy) {
    const n = this.events.length;
    super.smash(cx, cy);
    if (this.events.length > n) this.ask('smash', cx, cy, !!this.upside);
  }
  wakeUp(x, y) {
    if (this.woken === this.era && this.t - this.wokenAt < 2) return;
    this.woken = this.era;
    this.wokenAt = this.t;
    this.ask('wake', Math.round(x), Math.round(y));
  }
  // What the host has to hear, thirty times a second.
  word() {
    const p = this.players[0],
      m = { t: 'p', p: pose(p, this.upside, this.era), era: this.era };
    if (this.asked.length) {
      m.a = this.asked;
      this.asked = [];
    }
    if (this.heard.length) {
      m.e = this.heard;
      this.heard = [];
    }
    return m;
  }
  hear1(events) {
    for (const q of events)
      if (!q.far && HERS.has(q.e)) {
        const o = {};
        for (const k in q) if (typeof q[k] !== 'object') o[k] = typeof q[k] === 'number' ? r1(q[k]) : q[k];
        this.heard.push(o);
      }
  }
}
