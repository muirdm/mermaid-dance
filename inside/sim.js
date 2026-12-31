// Everything that happens inside of her, one twentieth of a second at a time. No screen, so that robots can play it.
// The rules are the lesson: oxygen cannot be stored, sugar can, blood only goes one way, and whatever gets more of it does more.
import { ORGANS, ROADS, BEDS, FAR, along, keepIn, inArm, partOf } from './body.js';
import { CELLS, MAKES, GERMS, MEALS } from './cells.js';

export const DT = 1 / 20;
const SHARE = [0, 1, 2.2, 4],
  FLOW = 235,
  far = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
export const LEVELS = ['None', 'A little', 'Some', 'A lot'];
export const dice = (n) => () => {
  n = (n + 0x6d2b79f5) | 0;
  let t = Math.imul(n ^ (n >>> 15), 1 | n);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

export class World {
  // o: { reds, sugar, protein, food: [meals], levels: { gut: 1 }, can: [what can be made], ups: [what got better at night] }
  constructor(o = {}) {
    this.rnd = dice(o.seed ?? 7);
    this.ups = new Set(o.ups || []);
    this.t = 0;
    this.ph = 'play';
    this.why = '';
    this.can = new Set(o.can || []);
    const pack = this.ups.has('pack') ? 12 : 0;
    this.sugar = (o.sugar ?? 20) + pack;
    this.protein = (o.protein ?? 10) + pack;
    this.most = this.ups.has('liver') ? 90 : 60;
    this.stomach = [];
    this.inGut = [];
    this.organs = {};
    for (const id of ['brain', 'gut', 'marrow', 'node', 'spine', 'tail', 'fin', 'arms'])
      this.organs[id] = { id, lvl: 0, o2: 0, debt: 0, queue: [], got: 0 };
    this.organs.brain.lvl = 1;
    for (const k in o.levels || {}) this.organs[k].lvl = o.levels[k];
    this.reds = [];
    this.ids = 0;
    this.lung = 0;
    this.squads = [];
    this.units = [];
    this.germs = [];
    this.wounds = [];
    this.shots = [];
    this.marks = {}; // which germs have been studied: 0 to 1
    this.study = null;
    this.known = new Set(o.known || []);
    this.fever = false;
    this.busy = 1; // how hard the heart beats
    this.beat = 0;
    this.burst = 0; // seconds of sprinting that are left
    this.tired = 0; // and how long until she can do it again
    this.strokes = 0;
    this.nerve = 1; // how much of the nerve to the fin is whole
    this.relay = true;
    this.msgs = []; // what travels along the nerves
    this.news = []; // for whoever draws it
    this.count = { eaten: 0, made: 0, lost: 0, peak: 0, dry: 0, burns: 0, bled: 0 };
    this.seen = new Set();
    // What only some days have (see days.js): more for the player to do, more for a cell to do, and what follows from it.
    this.acts = [];
    this.jobs = {};
    this.rest = {}; // seconds until something can be done again
    this.air = null; // when she cannot breathe: what is left in the lungs
    this.tight = 0; // how far the airways are swollen shut
    this.drive = 1; // how far a stroke takes her
    for (const m of o.food || []) this.eat(m, true);
    const n = (o.reds ?? 10) + (this.ups.has('reds') ? 4 : 0);
    for (let i = 0; i < n; i++) this.red(i / n);
  }
  say(k, o = {}) {
    this.news.push({ k, ...o });
  }

  /* ---------- what the player can do ---------- */
  blood(id, lvl) {
    if (id === 'brain' || !this.organs[id]) return false;
    this.organs[id].lvl = Math.max(0, Math.min(3, lvl));
    return true;
  }
  // One of the things that only this day has: null if it can be done, or why it cannot.
  bars(id) {
    const a = this.acts.find((q) => q.id === id);
    return !a ? 'no' : this.rest[id] > 0 ? 'rest' : a.no?.(this) || null;
  }
  act(id) {
    if (this.bars(id)) return false;
    const a = this.acts.find((q) => q.id === id);
    if (a.rest) this.rest[id] = a.rest;
    a.go(this);
    return true;
  }
  cost(k) {
    const m = MAKES[k];
    return { sugar: m.sugar, protein: m.protein };
  }
  // null if it can be made, or why it cannot.
  not(k) {
    const m = MAKES[k],
      q = this.organs[m?.at]?.queue;
    if (!m || !this.can.has(k)) return 'no';
    if (m.needs === 'known' && !this.known.size) return 'known';
    if (m.once && (this.relay || q.length)) return 'done';
    if (q.length >= 5) return 'full';
    if (this.protein < m.protein) return 'protein';
    if (this.sugar < m.sugar) return 'sugar';
    return null;
  }
  make(k) {
    if (this.not(k)) return false;
    const m = MAKES[k],
      o = this.organs[m.at];
    this.sugar -= m.sugar;
    this.protein -= m.protein;
    o.queue.push({ k, left: m.work, of: m.work });
    if (!o.lvl) o.lvl = 1;
    return true;
  }
  eat(m, quiet) {
    const f = MEALS[m];
    for (let i = 0; i < f.bites; i++) this.stomach.push({ m, left: f.work });
    if (!quiet) this.say('eat', { m });
  }
  // Something to eat in the middle of the race. Stopping for it costs a little, and then somebody has to digest it.
  grab() {
    if (!this.snack) return false;
    this.snack = false;
    this.strokes = Math.max(0, this.strokes - 2);
    this.eat('fruit');
    return true;
  }
  sprint() {
    if (this.burst > 0 || this.tired > 0 || this.sugar < 12) return false;
    this.sugar -= 12;
    this.burst = 7;
    this.tired = this.ups.has('sour') ? 18 : 30;
    this.say('sprint');
    return true;
  }
  // Sends a squad somewhere. Each of them finds the quicker way: crawling there, or once around with the blood.
  send(id, x, y) {
    const s = this.squads.find((q) => q.id === id);
    if (!s) return false;
    [x, y] = keepIn(x, y, 20);
    s.x = x;
    s.y = y;
    const L = this.units.filter((u) => u.sq === id),
      k = CELLS[s.k];
    L.forEach((u, i) => {
      const a = i * 2.4,
        d = Math.sqrt(i) * k.r * 1.55;
      [u.gx, u.gy] = keepIn(x + Math.cos(a) * d, y + Math.sin(a) * d);
      // in an arm there is only room behind each other
      if (inArm(u.gx, u.gy) !== inArm(x, y) || inArm(x, y)) [u.gx, u.gy] = [x + (i % 2 ? -1 : 1) * Math.ceil(i / 2) * k.r * 1.5, y];
      u.foe = null;
      u.went = true;
      if (!u.road) this.plan(u);
      else if (u.road.leg !== 'out' && u.road.leg !== 'lymph') u.road.to = this.exit(u);
    });
    return true;
  }
  pull() {
    if (this.heat && !this.heat.pulled && this.heat.told) {
      this.heat.told = false;
      this.msgs.push({ k: 'pull', x: ORGANS.brain.x - 100, to: 170, d: -1 });
      return true;
    }
    return false;
  }

  /* ---------- the roads ---------- */
  flow() {
    return FLOW * this.busy * (this.ups.has('heart') ? 1.18 : 1);
  }
  red(k = 0) {
    this.reds.push({ id: ++this.ids, leg: 'wait', bed: 'heart', s: 0, o2: true, wait: k * 6, x: 1395, y: 370, off: this.rnd() * 2 - 1 });
  }
  // Who gets the next red cell? Whoever is furthest behind of what the player wants. An organ with nothing to do gets none.
  works(id) {
    const o = this.organs[id];
    if (o.o2 >= 6) return false;
    if (id === 'gut') return this.inGut.length > 0 || this.stomach.length > 0;
    if (id === 'marrow' || id === 'spine') return o.queue.length > 0;
    if (id === 'node') return o.queue.length > 0 || !!this.study;
    if (id === 'tail') return !!this.swims;
    return id === 'fin' || id === 'arms';
  }
  next() {
    let best = 'brain',
      most = -1e9,
      all = 0;
    const want = [];
    for (const id in this.organs) {
      const o = this.organs[id],
        w = id === 'brain' ? 1 : this.works(id) ? SHARE[o.lvl] : 0;
      if (!w) {
        o.debt = 0;
        continue;
      }
      all += w;
      want.push([id, w]);
    }
    for (const [id, w] of want) {
      const o = this.organs[id];
      o.debt += w / all;
      if (o.debt > most) {
        most = o.debt;
        best = id;
      }
    }
    this.organs[best].debt -= 1;
    return best;
  }
  roadOf(u) {
    const r = u.road || u;
    return r.leg === 'lung' ? ROADS.lungs[r.side] : ROADS[r.leg === 'lymph' ? 'lymph' : r.leg][r.bed];
  }
  rolls(dt) {
    const v = this.flow();
    for (const c of this.reds) {
      if (c.leg === 'wait') {
        if ((c.wait -= dt) > 0) continue;
        c.leg = 'out';
        c.s = 0;
        c.bed = this.next();
        if (c.bed === 'arms' && this.lung % 2) c.bed = 'arms2';
      }
      if (c.leg === 'work') {
        if ((c.wait -= dt) > 0) continue;
        c.leg = 'back';
        c.s = 0;
      }
      const r = this.roadOf(c);
      c.s += v * dt * (c.leg === 'back' ? 0.92 : 1);
      if (c.s >= r.len) {
        if (c.leg === 'out') {
          c.leg = 'work';
          c.wait = 0.45;
          c.full = c.o2;
          c.o2 = false;
          const o = this.organs[c.bed === 'arms2' ? 'arms' : c.bed];
          // whoever is full sends it back
          if (c.full && o.o2 >= 6) c.o2 = true;
          else if (c.full) {
            o.o2 = Math.min(7, o.o2 + 1);
            o.got++;
          }
        } else if (c.leg === 'back') {
          c.leg = 'lung';
          c.side = this.lung++ % 2;
          c.took = false;
        } else {
          c.leg = 'out';
          c.fresh = false;
          c.bed = this.next();
          if (c.bed === 'arms' && c.side) c.bed = 'arms2';
        }
        c.s = 0;
      }
      if (c.leg === 'lung' && !c.took && c.s > r.len * 0.5) {
        c.took = true;
        c.o2 ||= this.breath();
      }
      if (c.leg !== 'work') [c.x, c.y] = along(this.roadOf(c), c.s);
    }
  }

  // Is there oxygen for one more red cell?
  breath() {
    if (this.tight && this.rnd() < this.tight * 0.8) return false;
    if (this.air === null) return true;
    if (this.air <= 0) return false;
    this.air = Math.max(0, this.air - 1);
    return true;
  }

  /* ---------- the organs at work ---------- */
  works1(dt) {
    const O = this.organs;
    // the stomach mashes it and passes it on, a bite at a time
    this.mash = (this.mash || 0) + dt;
    if (!this.tunnel && this.stomach.length && this.inGut.length < 5 && this.mash > 0.9) {
      this.mash = 0;
      this.inGut.push(this.stomach.shift());
    }
    const use = (id, k = 1) => {
      const o = O[id],
        w = Math.min(o.o2, (ORGANS[id].work || 1) * k * dt);
      o.o2 -= w;
      return w;
    };
    if (!this.tunnel && this.inGut.length) {
      let w = use('gut');
      while (w > 0 && this.inGut.length) {
        const b = this.inGut[0],
          d = Math.min(w, b.left);
        b.left -= d;
        w -= d;
        if (b.left <= 1e-6) {
          this.inGut.shift();
          const m = MEALS[b.m],
            f = this.ups.has('gut') ? 1.25 : 1;
          this.shots.push({ k: 'food', s: 0, sugar: m.sugar * f, protein: m.protein * f, has: m.has });
        }
      }
    }
    for (const id of ['marrow', 'node', 'spine']) {
      const o = O[id],
        q = o.queue[0];
      if (id === 'node' && this.study) {
        const s = this.study;
        s.done += use(id) * (this.ups.has('sharp') ? 1.35 : 1);
        if (s.done >= s.of) {
          this.known.add(s.k);
          this.study = null;
          this.say('known', { germ: s.k });
        }
        continue;
      }
      if (!q) continue;
      q.left -= use(id) * (this.ups.has({ marrow: 'marrow', node: 'sharp' }[id]) ? 1.35 : 1);
      if (q.left <= 0) {
        o.queue.shift();
        this.born(q.k);
      }
    }
    use('brain', 0.4);
    use('fin', 0.6);
    use('arms', 0.6);
    // swimming
    this.burst = Math.max(0, this.burst - dt);
    if (!this.burst) this.tired = Math.max(0, this.tired - dt);
    this.pace = 0;
    if (this.swims) {
      const sick = 1 - 0.55 * Math.min(1, this.germs.filter((g) => g.x < 640 && g.x > 60).length / 14),
        dry = this.sugar < 0.5,
        w = use('tail', dry ? 0.45 : 1),
        per = this.ups.has('mito') ? 0.34 : 0.5;
      this.burned = dry ? 0 : w * per;
      if (!dry) this.sugar = Math.max(0, this.sugar - w * per);
      else this.count.dry += dt;
      let k = w * (dry ? 0.42 : 1);
      if (this.burst) k += 1.7 * dt;
      k *= sick * this.drive * (this.ups.has('long') ? 1.12 : 1);
      this.strokes += k;
      this.pace = k / dt;
    }
    // staying alive costs something all day long, and a fever costs more
    this.sugar = Math.max(0, this.sugar - dt * (0.12 + (this.fever ? 0.42 : 0)));
    if (this.fever && this.sugar <= 0) {
      this.fever = false;
      this.say('chill');
    }
    const hard = this.calm ? 0.62 : this.swims ? 1.35 : 1;
    this.busy += (hard + (this.fever ? 0.12 : 0) - this.busy) * dt * 0.6;
    this.beat += dt * this.busy;
  }
  // Food takes the road from the gut to the liver. Only what gets there counts.
  carts(dt) {
    const r = ROADS.back.gut,
      stop = r.len * 0.56;
    for (const c of this.shots) {
      if (c.k !== 'food') continue;
      c.s += 150 * dt;
      [c.x, c.y] = along(r, c.s);
      if (c.s >= stop) {
        c.over = true;
        if (this.sugar >= this.most - 0.5) this.say('full');
        this.sugar = Math.min(this.most, this.sugar + c.sugar);
        this.protein = Math.min(this.most, this.protein + c.protein);
        // what only some days count: calcium, water, salt, waste
        for (const k in c.has || {}) if (this[k] !== undefined) this[k] = Math.min(100, this[k] + c.has[k]);
      }
    }
  }
  born(k) {
    const m = MAKES[k];
    this.count.made++;
    if (k === 'red')
      for (let i = 0; i < m.n; i++) {
        // New ones come out of the bone, still dark, and get their first oxygen in the lungs.
        this.red();
        Object.assign(this.reds.at(-1), {
          leg: 'work',
          bed: 'marrow',
          wait: i * 0.35,
          o2: false,
          x: BEDS.marrow[0],
          y: BEDS.marrow[1],
          fresh: true,
        });
      }
    else if (k === 'relay') this.relay = true;
    else {
      // Whoever is still waiting there gets company. Otherwise there would soon be more squads than fingers.
      const rally = m.at === 'marrow' ? [706, 246] : [668, 452],
        old = this.squads.find(
          (s) => s.k === k && far(s.x, s.y, ...rally) < 60 && this.units.filter((u) => u.sq === s.id).length + m.n <= 12,
        );
      this.squad(k, m.n, ...BEDS[m.at], rally, old);
    }
    this.say('born', { what: k });
  }
  squad(k, n, x, y, [gx, gy] = [x, y], old = null) {
    const s = old || { id: ++this.ids, k, x: gx, y: gy },
      had = old ? this.units.filter((u) => u.sq === old.id).length : 0;
    if (!old) this.squads.push(s);
    for (let i = had; i < had + n; i++) {
      const c = CELLS[k],
        a = i * 2.4,
        d = Math.sqrt(i) * c.r * 1.5;
      this.units.push({
        id: ++this.ids,
        sq: s.id,
        k,
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d,
        gx: gx + Math.cos(a) * d,
        gy: gy + Math.sin(a) * d,
        hp: c.hp,
        age: this.rnd() * 6,
        ate: 0,
        went: true,
        road: null,
        foe: null,
        wait: 0,
        seed: this.rnd(),
      });
    }
    return s;
  }

  /* ---------- how a cell gets somewhere ---------- */
  exit(u) {
    let best = 'tail',
      d = 1e9;
    for (const b in BEDS) {
      if (inArm(...BEDS[b]) !== inArm(u.gx, u.gy)) continue;
      const q = far(...BEDS[b], u.gx, u.gy);
      if (q < d) [d, best] = [q, b];
    }
    return best;
  }
  plan(u) {
    const v = CELLS[u.k].speed,
      f = this.flow(),
      same = inArm(u.x, u.y) === inArm(u.gx, u.gy);
    let best = { t: same ? far(u.x, u.y, u.gx, u.gy) / v : 1e9, via: null };
    const to = this.exit(u),
      rest = (ROADS.lungs[0].len + ROADS.out[to].len) / f + far(...BEDS[to], u.gx, u.gy) / v;
    for (const b in BEDS) {
      if (inArm(...BEDS[b]) !== inArm(u.x, u.y)) continue;
      const t = far(u.x, u.y, ...BEDS[b]) / v + ROADS.back[b].len / f + rest;
      if (t < best.t) best = { t, via: b, leg: 'back', to };
    }
    if (same)
      for (const b in ROADS.lymph) {
        const t = far(u.x, u.y, ...BEDS[b]) / v + ROADS.lymph[b].len / 95 + far(...ROADS.lymph[b].pts.at(-1), u.gx, u.gy) / v;
        if (t < best.t) best = { t, via: b, leg: 'lymph', to: 'node' };
      }
    u.via = best.via && { bed: best.via, leg: best.leg, to: best.to };
    return best.t;
  }
  walk(u, x, y, dt, v = CELLS[u.k].speed) {
    const d = far(u.x, u.y, x, y);
    if (d < 1.5) return true;
    const warm = (this.fever ? 1.2 : 1) * (1 + 0.12 * (this.organs[partOf(u.x, u.y)]?.lvl || 0)),
      q = Math.min(1, (v * warm * dt) / d);
    u.x += (x - u.x) * q;
    u.y += (y - u.y) * q;
    u.dir = x < u.x ? -1 : 1;
    return q >= 1;
  }
  ride(u, dt) {
    const r = u.road,
      p = this.roadOf(u);
    r.s += (r.leg === 'lymph' ? 95 : this.flow()) * dt;
    if (r.s >= p.len) {
      if (r.leg === 'back') Object.assign(r, { leg: 'lung', side: this.lung++ % 2, s: 0 });
      else if (r.leg === 'lung') Object.assign(r, { leg: 'out', bed: (r.to = this.exit(u)), s: 0 });
      else {
        [u.x, u.y] = p.pts.at(-1);
        u.road = null;
        u.via = null;
        this.plan(u);
        // it has just come out: it does not go straight back in, unless it is needed far away from here
        if (u.via && far(u.x, u.y, u.gx, u.gy) < 420 && inArm(u.x, u.y) === inArm(u.gx, u.gy)) u.via = null;
        return;
      }
    }
    [u.x, u.y] = along(this.roadOf(u), r.s);
  }

  /* ---------- who can be seen ---------- */
  // Without its nerve she does not feel a part of herself, so it stays dark there. A cell only sees what is right next to it.
  dark(x) {
    return this.nerve < 1 && x < FAR * (1 - this.nerve);
  }
  edge() {
    return FAR * (1 - this.nerve);
  }
  lit(g) {
    return (!this.dark(g.x) && !this.hides?.(g)) || this.units.some((u) => !u.road && far(u.x, u.y, g.x, g.y) < 125);
  }

  /* ---------- the fighting ---------- */
  germ(k, x, y, o = {}) {
    if (this.germs.length >= 95) return null;
    [x, y] = keepIn(x, y);
    const G = GERMS[k],
      g = {
        id: ++this.ids,
        k,
        x,
        y,
        hp: G.hp,
        gx: x,
        gy: y,
        age: this.rnd() * (G.split || G.brood || 0) * 0.6,
        stuck: 0,
        seed: this.rnd(),
        ...o,
      };
    this.germs.push(g);
    return g;
  }
  open(x, y, size, waves) {
    const w = { id: ++this.ids, x, y, size, open: size, t: 0, ...waves };
    this.wounds.push(w);
    this.say('wound', { x, y });
    return w;
  }
  cells(dt) {
    const pals = this.units;
    for (const u of pals) {
      const c = CELLS[u.k];
      u.age += dt;
      if (c.life && (u.age > c.life || u.ate >= c.meals)) {
        u.dead = true;
        this.say('spent', { x: u.x, y: u.y, u: u.k });
        continue;
      }
      if (u.hp <= 0) {
        u.dead = true;
        this.count.lost++;
        this.say('fell', { x: u.x, y: u.y, u: u.k });
        continue;
      }
      if (u.road) {
        this.ride(u, dt);
        continue;
      }
      if (u.via) {
        if (this.walk(u, ...BEDS[u.via.bed], dt) || far(u.x, u.y, ...BEDS[u.via.bed]) < 30) {
          u.road = { leg: u.via.leg, bed: u.via.bed, s: 0, to: u.via.to };
          u.via = null;
        }
        continue;
      }
      if (u.tag && far(u.x, u.y, ORGANS.node.x, ORGANS.node.y) < 110) {
        if (!this.known.has(u.tag) && !this.study) {
          this.study = { k: u.tag, done: 0, of: 9 };
          if (!this.organs.node.lvl) this.organs.node.lvl = 2;
          this.say('study', { germ: u.tag });
        }
        for (const v of pals) if (v.tag === u.tag) v.tag = null;
      }
      if (this.jobs[u.k]?.(u, dt)) continue;
      if (c.plug) {
        const w = this.wounds.find((q) => q.open > 0 && far(q.x, q.y, u.x, u.y) < 210);
        if (w) {
          if (this.walk(u, w.x, w.y, dt, 85) || far(w.x, w.y, u.x, u.y) < 24) {
            u.dead = true;
            u.used = true;
            w.open = Math.max(0, w.open - (this.ups.has('skin') ? 1.4 : 1));
            this.say('plug', { x: u.x, y: u.y });
            if (!w.open) this.say('shut', { x: w.x, y: w.y });
          }
          continue;
        }
      }
      if (c.mends && this.nerve < 1) {
        const x = Math.max(166, this.edge());
        if (u.went && far(u.x, u.y, u.gx, u.gy) < 26) u.went = false;
        if (!u.went && Math.abs(u.x - x) < 190) {
          if (this.walk(u, x + 14 + u.seed * 22, 322, dt) || far(u.x, u.y, x + 25, 322) < 34) {
            if (this.protein > 0) {
              u.mending = 0.3;
              this.nerve = Math.min(1, this.nerve + dt * 0.0038);
              this.protein = Math.max(0, this.protein - dt * 0.11);
              if (this.nerve >= 1) this.say('nerve');
            } else u.mending = 0;
            u.gx = u.x;
            u.gy = u.y;
            const s = this.squads.find((q) => q.id === u.sq);
            if (s) [s.x, s.y] = [u.x, u.y];
          }
          continue;
        }
      }
      // fighters look around for somebody
      if (c.bite || c.shoots) {
        const there = far(u.x, u.y, u.gx, u.gy);
        if (u.went && there < 30) u.went = false;
        const sight = u.went ? 46 : c.sight,
          ok = (g) => !g.dead && far(g.x, g.y, u.x, u.y) < sight + 40 && far(g.x, g.y, u.gx, u.gy) < c.sight + 110;
        if (!u.foe || !ok(u.foe) || (c.shoots && u.foe.stuck > 2)) {
          u.foe = null;
          let d = 1e9;
          for (const g of this.germs) {
            if (g.dead || !!inArm(g.x, g.y) !== inArm(u.x, u.y)) continue;
            if (c.shoots && (!this.known.has(g.k) || g.stuck > 2)) continue;
            const q = far(g.x, g.y, u.x, u.y);
            if (q >= sight || far(g.x, g.y, u.gx, u.gy) > c.sight + 90) continue;
            // they do not all go for the same one
            const w = q + (g.by || 0) * 26 + (GERMS[g.k].slip && !g.stuck && !c.shoots ? 140 : 0) + u.seed * 12;
            if (w < d) [d, u.foe] = [w, g];
          }
          if (u.foe) u.foe.by = (u.foe.by || 0) + 1;
        }
        u.wait -= dt;
        if (u.foe) {
          const g = u.foe,
            G = GERMS[g.k],
            q = far(g.x, g.y, u.x, u.y);
          if (c.shoots) {
            if (q > 230) this.walk(u, g.x, g.y, dt);
            if (u.wait <= 0) {
              u.wait = c.shoots;
              this.shots.push({ k: 'anti', x: u.x, y: u.y, to: g, s: 0 });
            }
          } else if (q > c.r + G.r - 3) this.walk(u, g.x, g.y, dt);
          else {
            const slip = g.stuck ? 0 : G.slip || 0,
              air = 1 + 0.12 * (this.organs[partOf(u.x, u.y)]?.lvl || 0);
            g.hp -= c.bite * (1 - slip) * (g.stuck ? 1.6 : 1) * air * dt;
            g.held = 0.3;
            u.bites = 0.25;
            if (slip && !g.told) {
              g.told = true;
              this.say('slip', { x: g.x, y: g.y });
            }
            if (g.hp <= 0) {
              g.dead = true;
              u.ate++;
              this.count.eaten++;
              this.say('ate', { x: g.x, y: g.y, germ: g.k });
              u.foe = null;
            }
            // whoever has it in her arms for a while has a piece of it
            if (c.sample && !this.known.has(g.k) && this.study?.k !== g.k && this.can.has('bcell') && !u.tag) {
              u.hold = (u.hold || 0) + dt;
              if (u.hold > 1.2 && G.study) {
                u.tag = g.k;
                u.hold = 0;
                this.say('sample', { x: u.x, y: u.y, germ: g.k });
              }
            }
          }
          continue;
        }
      }
      this.walk(u, u.gx, u.gy, dt);
    }
    // nobody stands on top of anybody else
    for (let i = 0; i < pals.length; i++) {
      const a = pals[i];
      if (a.road || a.via || a.dead) continue;
      for (let j = i + 1; j < pals.length; j++) {
        const b = pals[j];
        if (b.road || b.via || b.dead) continue;
        const R = (CELLS[a.k].r + CELLS[b.k].r) * 0.86,
          dx = b.x - a.x,
          dy = b.y - a.y;
        if (Math.abs(dx) > R || Math.abs(dy) > R) continue;
        const d = Math.hypot(dx, dy) || 0.1;
        if (d >= R) continue;
        const p = ((R - d) / d) * 0.12;
        a.x -= dx * p;
        a.y -= dy * p;
        b.x += dx * p;
        b.y += dy * p;
      }
      [a.x, a.y] = keepIn(a.x, a.y, CELLS[a.k].r * 0.7);
      if (a.bites) a.bites = Math.max(0, a.bites - dt);
      if (a.mending) a.mending = Math.max(0, a.mending - dt);
    }
    this.units = pals.filter((u) => !u.dead);
    this.squads = this.squads.filter((s) => this.units.some((u) => u.sq === s.id));
  }
  bugs(dt) {
    const L = this.germs,
      slow = this.fever ? 0.45 : 1,
      // what the B cells make is in the blood, too, and so it gets everywhere
      flood = this.units.reduce((n, u) => n + (u.k === 'bcell'), 0) * 0.011;
    for (const g of L) {
      if (g.dead) continue;
      const G = GERMS[g.k];
      g.by = 0;
      if (flood && g.stuck < 1 && this.known.has(g.k) && this.rnd() < flood * dt) {
        g.stuck = 1;
        this.say('stuck', { x: g.x, y: g.y });
      }
      if (g.held) g.held = Math.max(0, g.held - dt);
      if (g.k === 'nest') {
        if (this.units.some((u) => u.foe === g)) g.awake = true;
        g.age += dt * slow;
        if (g.age > G.brood) {
          g.age = 0;
          if (L.length < 60) this.germ('rod', g.x + (this.rnd() - 0.5) * 60, g.y + (this.rnd() - 0.5) * 60);
        }
      } else {
        if (!g.held) {
          if (far(g.x, g.y, g.gx, g.gy) < 8 || this.rnd() < dt * 0.05) {
            const a = this.rnd() * 6.283,
              d = 40 + this.rnd() * 130;
            [g.gx, g.gy] = keepIn(g.x + Math.cos(a) * d + (this.deep ? 26 : 0), g.y + Math.sin(a) * d * 0.8);
          }
          const d = far(g.x, g.y, g.gx, g.gy) || 1,
            v = (G.speed * (1 - Math.min(0.7, g.stuck * 0.35)) * dt) / d;
          g.x += (g.gx - g.x) * v;
          g.y += (g.gy - g.y) * v;
        }
        if (!g.stuck) g.age += dt * slow;
        if (G.split && g.age > G.split * (this.mild || 1)) {
          g.age = 0;
          let near = 0;
          for (const o of L) if (o !== g && Math.abs(o.x - g.x) < 60 && Math.abs(o.y - g.y) < 60) near++;
          if (near < 7) this.germ(g.k, g.x + (this.rnd() - 0.5) * 24, g.y + (this.rnd() - 0.5) * 24, { age: this.rnd() * 5 });
        }
      }
      for (const u of this.units)
        if (!u.road && far(u.x, u.y, g.x, g.y) < CELLS[u.k].r + G.r) u.hp -= G.hurt * dt * (u.k === 'mender' ? 1.6 : 1);
    }
    this.germs = this.germs.filter((g) => !g.dead);
    this.count.peak = Math.max(this.count.peak, L.length - (this.house ? L.filter((g) => g.k === 'sniff').length : 0));
  }
  holes(dt) {
    for (const w of this.wounds) {
      if (w.open <= 0) continue;
      const k = w.open / w.size;
      w.t += dt;
      w.next = (w.next ?? 2) - dt * (0.45 + 0.55 * k);
      if (w.next <= 0 && w.left > 0) {
        w.next = w.every;
        for (let i = 0; i < w.each; i++) {
          if (w.left-- <= 0) break;
          const kind = w.slicks && w.t > w.slicks && this.rnd() < 0.45 ? 'slick' : 'rod';
          const g = this.germ(kind, w.x + (this.rnd() - 0.5) * 30, w.y - (this.rnd() * 20 + 4) * Math.sign(w.y - 370));
          if (g) [g.gx, g.gy] = keepIn(w.x + 30 + this.rnd() * 170, w.y - Math.sign(w.y - 370) * this.rnd() * 220);
        }
      }
      // a hole in the skin loses blood
      w.drip = (w.drip || 0) + dt * k;
      if (w.drip > 22 && this.reds.length > 6) {
        w.drip = 0;
        const i = this.reds.findIndex((c) => c.leg === 'back' || c.leg === 'work');
        if (i >= 0) {
          this.reds.splice(i, 1);
          this.count.bled++;
          this.say('bled', { x: w.x, y: w.y });
        }
      }
    }
  }
  arrows(dt) {
    for (const s of this.shots) {
      if (s.k !== 'anti') continue;
      const g = s.to;
      if (g.dead) {
        s.over = true;
        continue;
      }
      const d = far(s.x, s.y, g.x, g.y);
      if (d < 14) {
        s.over = true;
        g.stuck = Math.min(3, g.stuck + 1);
        this.say('stuck', { x: g.x, y: g.y });
      } else {
        s.x += ((g.x - s.x) / d) * Math.min(d, 230 * dt);
        s.y += ((g.y - s.y) / d) * Math.min(d, 230 * dt);
      }
    }
    if (this.shots.some((s) => s.over)) this.shots = this.shots.filter((s) => !s.over);
  }

  /* ---------- hot water, and what the nerves say about it ---------- */
  // The fin feels it. The message runs to the brain, and the answer runs back. A reflex turns around in the spinal cord.
  hot(warn = 2.6) {
    this.heat = { t: 0, on: warn, told: false, pulled: false, felt: false };
    this.say('hot');
  }
  wires(dt) {
    const v = this.ups.has('coat') ? 1100 : 560,
      h = this.heat;
    if (h) {
      h.t += dt;
      if (!h.felt && h.t > 0.3) {
        h.felt = true;
        if (this.nerve >= 1) this.msgs.push({ k: 'ouch', x: 170, to: ORGANS.brain.x - 100, d: 1 });
      }
      if (!h.pulled && h.t > h.on) {
        h.burn = (h.burn || 0) + dt;
        if (h.burn > 1.6) {
          h.burn = -1.4;
          this.count.burns++;
          const x = 90 + this.rnd() * 110,
            y = 370 + (this.rnd() < 0.5 ? -1 : 1) * (190 + this.rnd() * 40);
          for (let i = 0; i < 3; i++) this.germ('rod', x + i * 12, y);
          this.say('burn', { x, y });
        }
      }
      if ((h.pulled && h.t > h.on + 1.4) || h.t > h.on + 9) {
        this.heat = null;
        this.say('cool', { safe: !h.burn, reflex: !!h.quick });
      }
    }
    for (const m of this.msgs) {
      m.x += m.d * v * dt;
      if (m.k === 'ouch' && !m.turned && this.relay && m.x >= FAR) {
        m.turned = true;
        this.msgs.push({ k: 'reflex', x: FAR, to: 170, d: -1 });
        this.say('reflex');
      }
      if (m.d > 0 ? m.x >= m.to : m.x <= m.to) {
        m.over = true;
        if (m.k === 'ouch' && this.heat && !this.heat.pulled) {
          this.heat.told = true;
          this.say('told');
        } else if (m.k === 'ouch') this.say('late');
        if ((m.k === 'pull' || m.k === 'reflex') && this.heat) {
          this.heat.pulled = true;
          this.heat.quick = m.k === 'reflex';
          this.say('pulled');
        }
      }
    }
    if (this.msgs.some((m) => m.over)) this.msgs = this.msgs.filter((m) => !m.over);
  }

  step(dt = DT) {
    if (this.ph !== 'play') return;
    this.t += dt;
    for (const k in this.rest) this.rest[k] = Math.max(0, this.rest[k] - dt);
    for (const L of [this.reds, this.units, this.germs])
      for (const u of L) {
        u.px = u.x;
        u.py = u.y;
      }
    this.rolls(dt);
    this.works1(dt);
    this.carts(dt);
    this.cells(dt);
    this.bugs(dt);
    this.holes(dt);
    this.arrows(dt);
    this.wires(dt);
    if (this.germs.length >= 72) this.end('lost', 'germs');
  }
  end(ph, why = '') {
    if (this.ph !== 'play') return;
    this.ph = ph;
    this.why = why;
    this.say(ph);
  }
}
