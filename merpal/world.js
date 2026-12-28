// The region while somebody is in it: who is where, which wild ones are out, what the story has come to, and all the fights. It runs on the computer of whoever invited the others, and it knows nothing about screens.
import { PALS, FIRST } from './dex.js';
import { make, TOP, clean } from './grow.js';
import { begin, turn, join, think, alive, all } from './battle.js';
import { AREAS, HARD, PIRATES, RIVAL, grown, ROCKS, cell } from './region.js';
import { WORLDS } from './far.js';
export const DAY = 330,
  NIGHT = 210,
  SPEED = 3.3,
  R = 0.27;
const R0 = Math.random,
  dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  pickOf = (l) => l[Math.floor(R0() * l.length)];
// These stand in the way.
const BODY = new Set([
  'folk',
  'pirate',
  'sign',
  'chest',
  'crate',
  'tide',
  'conch',
  'gate',
  'mimic',
  'islet',
  'tempestra',
  'camp',
  'home',
  'lost',
  'cages',
  'tent',
  'fire',
  'valve',
  'frozen',
  'nest',
  'robot',
  'sleeper',
]);
export const isPirate = (q) => q.t === 'pirate' || (q.t === 'folk' && !!PIRATES[q.id]);
// Is it there at all? s: { flags, tide, side }.
export function there(q, s) {
  const f = s.flags;
  if (q.until && f.has(q.until)) return false;
  if (q.from && !f.has(q.from)) return false;
  if (q.t === 'gate') return !f.has(q.id) || !!q.to;
  if (q.t === 'ticket') return !f.has(q.id);
  if (q.t === 'frozen') return !f.has('rime');
  if (q.t === 'nest') return !s.away?.includes(q.id);
  if (q.id === 'roe2') return !f.has('roe3');
  if (q.id === 'roe3') return !f.has('krill');
  if (q.id === 'roe4') return f.has('grubb');
  if (q.t === 'tempestra') return !f.has('tempest');
  if (q.t === 'islet') return !s.away?.includes('islet');
  if (q.t === 'crate') return !s.first;
  return true;
}
export const shutBy = (a, c, flags) => {
  const q = AREAS[a].shut?.[c];
  return q && !flags.has(q.flag) ? q.say : null;
};
// Can somebody stand there? wild ones stay out of the channels.
const okCell = (a, x, y, s, wild) => {
  const c = cell(a, x, y);
  if (HARD.has(c)) return false;
  if (c === 'w' || (c === 'x' && a.id === 'flats')) return !wild && !s[a.flip || 'tide'];
  if (c === 'b') return !wild && !!s[a.flip || 'tide'];
  if (c === '_' && wild) return false;
  if (wild && a.has[c]?.t === 'exit') return false;
  const q = a.has[c];
  return !(q && BODY.has(q.t) && there({ ...q, id: q.id }, s));
};
export function free(a, x, y, s, wild = false) {
  for (const dx of [-R, R]) for (const dy of [-R, R * 0.6]) if (!okCell(a, Math.floor(x + dx), Math.floor(y + dy), s, wild)) return false;
  return true;
}
// One step, sliding along whatever is in the way, and around the corners.
export function walk(a, p, dx, dy, s, wild = false) {
  const x0 = p.x,
    y0 = p.y;
  if (dx && free(a, p.x + dx, p.y, s, wild)) p.x += dx;
  if (dy && free(a, p.x, p.y + dy, s, wild)) p.y += dy;
  const n = Math.hypot(dx, dy);
  if (Math.hypot(p.x - x0, p.y - y0) < n * 0.3 && n)
    for (const k of [0.2, 0.36]) {
      if (dx && !dy) {
        const d = [-k, k].find((e) => free(a, p.x + dx, p.y + e, s, wild) && free(a, p.x, p.y + Math.sign(e) * n, s, wild));
        if (d) {
          p.y += Math.sign(d) * n * 0.7;
          break;
        }
      } else if (dy && !dx) {
        const d = [-k, k].find((e) => free(a, p.x + e, p.y + dy, s, wild) && free(a, p.x + Math.sign(e) * n, p.y, s, wild));
        if (d) {
          p.x += Math.sign(d) * n * 0.7;
          break;
        }
      }
    }
  return Math.hypot(p.x - x0, p.y - y0);
}
// On ice she only goes straight on, along the middle of the row or the column, until something is in the way. d: [x, y], one of the four directions. Returns whether she still slides.
export function slide(a, p, d, n, s) {
  const [dx, dy] = d,
    cx = Math.floor(p.x) + 0.5,
    cy = Math.floor(p.y) + 0.5;
  if (dx) p.y += Math.max(-n, Math.min(n, cy - p.y));
  else p.x += Math.max(-n, Math.min(n, cx - p.x));
  const to = okCell(a, Math.floor(p.x) + dx, Math.floor(p.y) + dy, s),
    left = dx ? (cx - p.x) * dx : (cy - p.y) * dy,
    go = to ? n : Math.min(n, Math.max(0, left));
  p.x += dx * go;
  p.y += dy * go;
  return (to || left > n) && cell(a, Math.floor(p.x), Math.floor(p.y)) === '_';
}
export const icy = (a, p) => cell(a, Math.floor(p.x), Math.floor(p.y)) === '_';
// The nearest place where she can stand, for when the tide comes in while she is in a channel.
export function near(a, x, y, s) {
  if (free(a, x, y, s)) return { x, y };
  let best = null,
    bd = 99;
  for (let cy = 0; cy < a.h; cy++)
    for (let cx = 0; cx < a.w; cx++) {
      const d = Math.hypot(cx + 0.5 - x, cy + 0.5 - y);
      if (d < bd && !a.has[cell(a, cx, cy)] && free(a, cx + 0.5, cy + 0.5, s)) {
        bd = d;
        best = { x: cx + 0.5, y: cy + 0.5 };
      }
    }
  return best || { x, y };
}

/* ---------- who somebody meets ---------- */
// How much stronger everything is around the camp once the storm is over.
const extra = (flags, a) => (AREAS[a].world === 1 && flags.has('tempest') ? 11 : 0);
// Somebody who has lost would like another fight once the story of their world is over.
export const rematch = (id, flags) => flags.has(PIRATES[id]?.end) && flags.has(id);
// Tickets for the Big Top: a few from everybody who has lost, and one for each that was lying around.
export const tickets = (flags) => [...flags].reduce((n, f) => n + (PIRATES[f]?.tickets || (/^tk\d$/.test(f) ? 1 : 0)), 0);
export const canOpen = (q, flags) => (q.tickets ? tickets(flags) >= q.tickets : q.need.filter((f) => flags.has(f)).length >= q.many);
export function wildOne(area, zone, side, more = 0) {
  const L = AREAS[area].wild[zone].filter((q) => !q[4] || q[4] === side),
    s = L.reduce((a, q) => a + q[1], 0);
  let r = R0() * s,
    q = L[0];
  for (const o of L)
    if ((r -= o[1]) <= 0) {
      q = o;
      break;
    }
  return { k: q[0], lv: Math.min(TOP - 2, q[2] + more + Math.floor(R0() * (q[3] - q[2] + 1))), odd: R0() < 1 / 60 ? 1 : 0 };
}
// Its friends come along: one for each mermaid more, and sometimes another one.
// few: somebody who has only one or two pals yet meets them one at a time.
export function company(area, zone, crew, side, more = 0, few = false) {
  let n = crew - 1 + (R0() < (few ? 0.1 : 0.4) ? 1 : 0) + (!few && area !== 'camp' && R0() < 0.25 ? 1 : 0);
  n = Math.min(crew > 1 ? 5 : few ? 1 : 2, n);
  return Array.from({ length: n }, () => ({ ...wildOne(area, zone, side, more), odd: 0 }));
}
// lost: how often they have lost to this one. Every time, the pals there are a little more tired, but never by more than four levels.
// teams: what everybody has with them, for somebody who has the same.
export function foesFor(id, crew, first, again = false, lost = 0, teams = []) {
  const P = PIRATES[id],
    far = P.end !== 'tempest',
    up =
      (again ? (far ? 6 : 13) : 0) -
      Math.min(4, lost) +
      (crew < 2 || id === 'roe1' ? 0 : id === 'mopps' ? 1 : id === 'krill' ? crew - 1 : far ? Math.ceil(crew / 2) : crew),
    one = ([k, lv, big]) => {
      const l = Math.min(TOP, lv + up);
      return make(
        k === 'rival' ? grown(RIVAL[first] || 'nook', l) : k,
        l,
        big ? { big: (big + (crew - 1) * big * 0.45) * (1 - Math.min(3, lost) * 0.08) } : {},
      );
    };
  if (P.copy)
    // In a party, not everybody fits into the mirror.
    return teams
      .flatMap((t) => (crew > 1 ? t.slice(0, 4) : t))
      .map((p) => ({
        ...clean(p),
        lv: Math.max(P.lv - 8, Math.min(TOP, p.lv + (again ? 2 : -1) - (crew > 1 ? 2 : 0) - Math.min(4, lost))),
        nick: 'Not ' + (p.nick || PALS[p.k].name),
      }));
  let out = P.team.map(one);
  const more = P.team.slice(0, Math.ceil(P.team.length * (id === 'krill' ? 0.4 : P.boss && far ? 0.34 : far ? 0.45 : 0.6)));
  for (let c = 1; c < crew; c++) out = [...out.slice(0, -1), ...more.map(one), out.at(-1)];
  return out;
}
export const stormy = (crew, lost = 0) => [make('tempestra', 30, { big: (3.3 + crew * 1.9) * (1 - Math.min(3, lost) * 0.1) })];
const SPOT = { tide: (s) => (s.tide ? 'high' : 'low') },
  placeOf = (a, s) => SPOT[AREAS[a].fight]?.(s) || AREAS[a].fight;

// How far a wild one goes: from the nearest bush, and from where it lives.
const BUSH = 1.5,
  HOME = 3.3;
export class World {
  // prog: what the host has reached so far.
  constructor(prog) {
    this.flags = new Set(prog.flags || []);
    this.tide = prog.tide ? 1 : 0;
    this.steam = prog.steam ? 1 : 0;
    this.clock = prog.clock || 40;
    this.side = prog.side || 'moon';
    this.seed = prog.seed || 1;
    this.who = new Map();
    this.land = {};
    this.fights = new Map();
    this.n = 1;
    this.t = 0;
    this.outbox = [];
    this.away = {};
    this.blown = 0;
    this.fails = {};
  }
  get night() {
    return this.clock >= DAY;
  }
  get s() {
    return {
      flags: this.flags,
      tide: this.tide,
      steam: this.steam,
      side: this.side,
      away: Object.keys(this.away).filter((k) => this.away[k] > this.t),
    };
  }
  tell(m, to = null) {
    this.outbox.push({ m, to });
  }
  pub() {
    return {
      t: 'w',
      flags: [...this.flags],
      tide: this.tide,
      steam: this.steam,
      clock: Math.round(this.clock),
      night: this.night ? 1 : 0,
      side: this.side,
      seed: this.seed,
      away: this.s.away,
    };
  }
  share() {
    this.tell(this.pub());
  }
  flag(f) {
    if (this.flags.has(f)) return;
    this.flags.add(f);
    this.share();
  }
  come(seat, name, team = []) {
    const p = { seat, name, area: 'camp', x: 10.5, y: 9.5, team: team.map(clean).filter(Boolean), busy: 1, safe: this.t + 3, fight: null };
    this.who.set(seat, p);
    return p;
  }
  leave(seat) {
    this.who.delete(seat);
    for (const f of this.fights.values())
      if (f.seats.includes(seat)) {
        f.gone.add(seat);
        this.robots(f);
        this.ripe(f);
      }
  }
  at(seat, m) {
    const p = this.who.get(seat);
    if (!p || !AREAS[m.a]) return;
    p.area = m.a;
    p.x = +m.x || 0;
    p.y = +m.y || 0;
    p.f = m.f < 0 ? -1 : 1;
    p.m = m.m ? 1 : 0;
    const was = p.busy;
    p.busy = m.b ? 1 : 0;
    if (was && !p.busy) this.breathe(p);
    p.d = m.d ? 1 : 0;
    p.lead = PALS[m.k] ? m.k : '';
    p.odd = m.o ? 1 : 0;
    if (p.m) p.moved = this.t;
  }

  // She is back in the reef, from a fight or a menu. The clock only starts now, however long she looked at her new level. And whoever is close by minds their own business for a while.
  breathe(p) {
    const n = p.after ? 6 : 1.5;
    p.after = 0;
    p.safe = Math.max(p.safe, this.t + n);
    if (n < 2) return;
    for (const q of this.land[p.area]?.wilds || [])
      if (!q.held && dist(q, p) < 5) {
        q.tired = Math.max(q.tired || 0, this.t + n + 2);
        if (q.st !== 'calm') {
          q.st = 'walk';
          q.tx = q.hx;
          q.ty = q.hy;
          q.w = 4;
        }
      }
  }

  /* ---------- time goes by ---------- */
  step(dt) {
    this.t += dt;
    const was = this.night;
    this.clock += dt;
    if (this.clock >= DAY + NIGHT) this.clock = 0;
    if (was !== this.night) this.share();
    const on = new Set();
    for (const p of this.who.values()) on.add(p.area);
    for (const a of on) this.live(a, dt);
    for (const a in this.land) if (!on.has(a) && this.t - this.land[a].t > 50) delete this.land[a];
    for (const p of this.who.values()) this.look(p, dt);
    for (const f of this.fights.values())
      if (!f.B.over && this.t - f.since > 75) {
        for (const s of f.seats) if (!this.done(f, s)) f.slow.add(s);
        this.robots(f);
        this.ripe(f);
      }
    const gone = Object.keys(this.away).filter((k) => this.away[k] <= this.t);
    if (gone.length) {
      for (const k of gone) delete this.away[k];
      this.share();
    }
  }
  ready(p) {
    return p && !p.busy && !p.fight && p.team.length > 0;
  }
  // Wild ones: they stroll about in the grass, and then somebody shows up.
  live(id, dt) {
    const a = AREAS[id];
    if (!a.wild) return;
    const L = (this.land[id] ||= { wilds: [], next: 0, t: 0, new: 1 }),
      S = this.s,
      here = [...this.who.values()].filter((p) => p.area === id);
    L.t = this.t;
    if (!L.cells) {
      L.cells = [];
      for (let y = 0; y < a.h; y++) for (let x = 0; x < a.w; x++) if (a.wild[cell(a, x, y)]) L.cells.push([x, y, cell(a, x, y)]);
    }
    const want = a.n + Math.min(3, here.length - 1);
    if (L.wilds.length < want && (L.new || this.t > L.next)) {
      for (let k = 0; k < (L.new ? want : 1); k++) {
        const [x, y, z] = pickOf(L.cells),
          p = { x: x + 0.5, y: y + 0.5 };
        if (here.some((q) => dist(q, p) < (L.new ? 3 : 5)) || L.wilds.some((q) => dist(q, p) < 1.3)) continue;
        L.wilds.push({
          id: this.n++,
          ...wildOne(id, z, this.side, extra(this.flags, id)),
          ...p,
          z,
          hx: p.x,
          hy: p.y,
          f: 1,
          st: 'rest',
          w: R0() * 3,
          tx: p.x,
          ty: p.y,
        });
      }
      L.new = 0;
      L.next = this.t + 5;
    }
    for (const q of L.wilds) {
      if (q.held) continue;
      q.w -= dt;
      const mood = PALS[q.k].mood || 'proud',
        p = here.filter((o) => this.ready(o) && o.safe < this.t).sort((x, y) => dist(x, q) - dist(y, q))[0],
        d = p ? dist(p, q) : 99;
      const go = (x, y, v) => {
        const n = Math.hypot(x, y) || 1;
        if (Math.abs(x) > 0.05) q.f = x < 0 ? -1 : 1;
        return walk(a, q, (x / n) * v * dt, (y / n) * v * dt, S, true) > v * dt * 0.25;
      };
      // It has caught her, or she has walked right into it. One that just strolls by does nothing.
      if (d < 0.78 && (q.st === 'chase' || this.t - (p.moved ?? -9) < 0.25)) {
        this.wildFight(id, q, p);
        continue;
      }
      if (q.st === 'calm') {
        if (q.w < 0) q.st = 'rest';
        continue;
      }
      if (q.st === 'see') {
        if (q.w < 0) {
          q.st = mood === 'timid' ? 'flee' : 'chase';
          q.w = mood === 'timid' ? 2.2 : 5.5;
        }
        continue;
      }
      if (
        ['flee', 'chase'].includes(q.st) &&
        (Math.hypot(q.x - q.hx, q.y - q.hy) > HOME || !L.cells.some(([x, y]) => Math.hypot(x + 0.5 - q.x, y + 0.5 - q.y) < BUSH))
      ) {
        q.st = 'walk';
        q.tx = q.hx;
        q.ty = q.hy;
        q.w = 5;
        q.tired = this.t + 4;
      }
      if (q.st === 'flee') {
        if (!p || d > 6) {
          q.st = 'rest';
          q.w = 1;
          continue;
        }
        const ok = go(q.x - p.x, q.y - p.y, 2.3);
        if (!ok || q.w < 0) {
          q.st = 'chase';
          q.w = 3;
        }
        continue;
      }
      if (q.st === 'chase') {
        if (!p || d > 6 || q.w < 0) {
          q.st = 'rest';
          q.w = 1.5;
          q.tired = this.t + 4;
          continue;
        }
        const v = { proud: 2.6, playful: 2.35, hungry: 2, timid: 2.4 }[mood],
          side = mood === 'playful' ? Math.sin(this.t * 4 + q.id) * 1.3 : 0;
        if (!go(p.x - q.x + (q.y - p.y) * side * 0.5, p.y - q.y + (p.x - q.x) * side * 0.5, v)) go(R0() - 0.5, R0() - 0.5, v);
        continue;
      }
      if (d < (mood === 'proud' ? 3.5 : 2.9) && !(q.tired > this.t)) {
        q.st = 'see';
        q.w = 0.8;
        q.f = p.x < q.x ? -1 : 1;
        continue;
      }
      if (q.st === 'rest') {
        if (q.w < 0) {
          const C = L.cells.filter(([x, y, z]) => z === q.z && Math.hypot(x + 0.5 - q.hx, y + 0.5 - q.hy) < 3.2);
          const c = C.length ? pickOf(C) : [q.hx, q.hy];
          q.tx = c[0] + 0.3 + R0() * 0.4;
          q.ty = c[1] + 0.3 + R0() * 0.4;
          q.st = 'walk';
          q.w = 4;
        }
        continue;
      }
      if (Math.hypot(q.tx - q.x, q.ty - q.y) < 0.12 || q.w < 0 || !go(q.tx - q.x, q.ty - q.y, 0.85)) {
        q.st = 'rest';
        q.w = 0.8 + R0() * 2.6;
      }
    }
  }
  snap(id) {
    return (this.land[id]?.wilds || []).map((q) => [
      q.id,
      q.k,
      q.odd,
      Math.round(q.x * 100),
      Math.round(q.y * 100),
      q.f,
      { see: 1, chase: 2, flee: 3 }[q.st] || 0,
      q.held ? 1 : 0,
    ]);
  }
  // There is a rock that only moves while somebody else does.
  look(p, dt) {
    const a = AREAS[p.area];
    for (const q of a.things) {
      const d = Math.hypot(q.cx + 0.5 - p.x, q.cy + 0.5 - p.y);
      if (q.t === 'islet' && there(q, this.s) && this.ready(p)) {
        if (d < 1.9 && ![...this.who.values()].some((o) => o.area === p.area && this.t - (o.moved ?? -9) < 0.5)) {
          p.quiet = (p.quiet || 0) + dt;
          if (p.quiet > 7) {
            p.quiet = 0;
            this.special('islet', p, 13);
          }
        } else p.quiet = 0;
      }
      // The lights only come down at night, to somebody who does not move at all.
      if (q.t === 'still' && this.night && !(this.away[q.id] > this.t) && this.ready(p)) {
        if (d < 1.6 && this.t - (p.moved ?? -9) > 0.5) {
          p.quiet = (p.quiet || 0) + dt;
          if (p.quiet > 6) {
            p.quiet = 0;
            this.special(q.id, p, q.lv);
          }
        } else p.quiet = 0;
      }
    }
  }

  /* ---------- fights ---------- */
  crew(p, far) {
    const L = [p, ...[...this.who.values()].filter((o) => o !== p && o.area === p.area && this.ready(o) && dist(o, p) < far)];
    return L;
  }
  fight(who, foes, o) {
    who = who.filter((p) => !p.fight);
    if (!who.length) return null;
    const id = this.n++,
      B = begin({
        players: who.map((p) => ({ seat: p.seat, name: p.name, team: p.team })),
        foes,
        seed: 1 + Math.floor(R0() * 1e8),
        place: placeOf(o.area, this.s),
        ...o,
      }),
      f = {
        id,
        B,
        seats: who.map((p) => p.seat),
        picks: {},
        src: o.src || '',
        wilds: o.wilds || [],
        area: o.area,
        x: o.x,
        y: o.y,
        since: this.t,
        gone: new Set(),
        slow: new Set(),
        again: o.again ? 1 : 0,
      };
    for (const p of who) {
      p.fight = id;
      p.busy = 1;
    }
    this.fights.set(id, f);
    this.tell({ t: 'f', id, B, src: f.src, again: f.again, x: f.x, y: f.y }, f.seats);
    this.marks();
    return f;
  }
  marks() {
    this.tell({
      t: 'm',
      l: [...this.fights.values()].filter((f) => !f.B.over && f.B.kind !== 'duel').map((f) => [f.id, f.area, f.x, f.y, f.seats.length]),
    });
  }
  wildFight(area, q, p) {
    if (p.fight) return;
    const L = this.land[area],
      who = this.crew(p, 6.5),
      near1 = L.wilds.filter((o) => o !== q && !o.held && dist(o, q) < 2.6),
      extra1 = company(area, q.z, who.length, this.side, extra(this.flags, area), who.length < 2 && p.team.length < 3),
      wilds = [q];
    q.held = 1;
    const foes = [
      q,
      ...extra1.map((e) => {
        const n = near1.pop();
        if (n) {
          n.held = 1;
          wilds.push(n);
          return n;
        }
        return e;
      }),
    ];
    this.fight(
      who,
      foes.map((o) => make(o.k, o.lv, { odd: o.odd })),
      { kind: 'wild', area, x: q.x, y: q.y, wilds: wilds.map((o) => o.id), wit: 0.35 },
    );
  }
  special(k, p, lv, o = {}) {
    this.away[k] = this.t + 300;
    const who = this.crew(p, 7);
    this.fight(
      who,
      [make(k, Math.min(TOP - 2, lv + extra(this.flags, p.area)), { odd: R0() < 1 / 40 ? 1 : 0, big: 1.5 + who.length * 0.35 })],
      { kind: 'wild', area: p.area, x: p.x, y: p.y, wit: 0.7, src: k, ...o },
    );
    this.share();
  }
  pirate(id, p, again = false) {
    const who = this.crew(p, 8),
      P = PIRATES[id],
      o = { kind: 'pirate', area: p.area, x: p.x, y: p.y, src: id, again };
    if (id === 'tempest')
      return this.fight(who, stormy(who.length, this.fails.tempest || 0), {
        ...o,
        wit: 0.8,
        place: 'storm',
        name: 'Tempestra',
        who: 'tempestra',
      });
    return this.fight(
      who,
      foesFor(
        id,
        who.length,
        p.first || FIRST[0],
        again,
        this.fails[id] || 0,
        who.map((o) => o.team),
      ),
      {
        ...o,
        trick: P.trick || null,
        wit: Math.min(1, P.wit + (again ? 0.15 : 0)),
        name: P.name,
        who: P.look,
        lose: P.lose !== false,
        ...(P.place ? { place: P.place } : {}),
      },
    );
  }
  duel(a, b) {
    if (!this.ready(a) || !b || b.fight || !b.team.length) return;
    const f = this.fight([a, b], [], {
      kind: 'duel',
      area: a.area,
      x: a.x,
      y: a.y,
      players: [{ seat: a.seat, name: a.name, team: a.team }],
      players2: [{ seat: b.seat, name: b.name, team: b.team }],
      on: Math.min(2, a.team.length, b.team.length),
      place: placeOf(a.area, this.s),
    });
    return f;
  }
  // A fight that was cut off, because the page was gone for a moment.
  resume(o) {
    const p = this.who.get(0);
    if (!p || !o?.B?.field || o.B.over || !AREAS[o.area]) return;
    const f = {
      id: this.n++,
      B: o.B,
      seats: [0],
      picks: {},
      src: o.src || '',
      wilds: [],
      area: o.area,
      x: o.x,
      y: o.y,
      since: this.t,
      gone: new Set(),
      slow: new Set(),
      again: o.again || 0,
    };
    p.fight = f.id;
    p.busy = 1;
    this.fights.set(f.id, f);
    this.tell({ t: 'f', id: f.id, B: f.B, src: f.src, again: 1, x: f.x, y: f.y, back: 1 }, [0]);
  }
  mine(f, seat) {
    return all(f.B).filter((u) => u.owner === seat && u.hp > 0);
  }
  done(f, seat) {
    return this.mine(f, seat).every((u) => f.picks[u.u]);
  }
  pick(seat, m) {
    const f = this.fights.get(m.id);
    if (!f || f.B.over || m.n !== f.B.round) return;
    f.slow.delete(seat);
    for (const u of this.mine(f, seat)) {
      const p = m.picks?.[u.u];
      if (p && ['move', 'swap', 'friend', 'item', 'run'].includes(p.a))
        f.picks[u.u] = { a: p.a, m: String(p.m || ''), to: p.to | 0, i: p.i | 0, item: typeof p.item === 'string' ? p.item : null };
      else if (p === null) delete f.picks[u.u];
    }
    this.tell(
      { t: 'pk', id: f.id, picks: f.picks },
      f.seats.filter((s) => s !== seat),
    );
    this.robots(f);
    this.ripe(f);
  }
  robots(f) {
    for (const s of [...f.gone, ...f.slow]) for (const u of this.mine(f, s)) f.picks[u.u] ||= think(f.B, u, 0.7);
  }
  ripe(f) {
    if (f.B.over || f.seats.every((x) => f.gone.has(x))) {
      if (!f.B.over) {
        f.B.over = 'fled';
        this.end(f);
      }
      return;
    }
    if (!f.seats.every((s) => this.done(f, s))) return;
    const ev = turn(f.B, f.picks);
    f.picks = {};
    f.since = this.t;
    f.slow.clear();
    this.robots(f);
    this.tell({ t: 'ev', id: f.id, ev, B: f.B }, f.seats);
    if (f.B.over) this.end(f);
    else if (f.seats.every((x) => this.done(f, x))) this.ripe(f); /* only pals of somebody who has left are still standing */
  }
  help(seat, id) {
    const f = this.fights.get(id),
      p = this.who.get(seat);
    if (!f || !p || f.B.over || f.B.kind === 'duel' || p.fight || !p.team.length || f.seats.length >= 4) return;
    const ev = join(f.B, { seat, name: p.name, team: p.team });
    if (!ev.length) return;
    p.fight = id;
    p.busy = 1;
    const old = f.seats.slice();
    f.seats.push(seat);
    for (const u in f.picks) if (!all(f.B).some((v) => v.u === +u)) delete f.picks[u];
    this.tell({ t: 'ev', id, ev, B: f.B, keep: 1 }, old);
    this.tell({ t: 'f', id, B: f.B, src: f.src, again: 1, x: f.x, y: f.y, picks: f.picks }, [seat]);
    this.marks();
  }
  end(f) {
    const B = f.B,
      L = this.land[f.area],
      won = B.over === 'won';
    this.fights.delete(f.id);
    for (const s of f.seats) {
      const p = this.who.get(s);
      if (!p) continue;
      p.fight = null;
      p.after = 1;
      p.safe = this.t + 6;
    }
    if (!won && f.src) this.fails[f.src] = (this.fails[f.src] || 0) + 1;
    if (L) {
      if (won) L.wilds = L.wilds.filter((q) => !f.wilds.includes(q.id));
      else
        for (const q of L.wilds)
          if (f.wilds.includes(q.id)) {
            q.held = 0;
            q.st = 'calm';
            q.w = 7;
            q.x = q.hx;
            q.y = q.hy;
          }
    }
    if (B.kind === 'pirate' && (won || B.lose === false) && !f.again) this.flag(f.src);
    if (['nimbuluga', 'jukebass'].includes(f.src) && won) this.flag({ nimbuluga: 'nimbus', jukebass: 'juke' }[f.src]);
    this.marks();
  }

  /* ---------- things to do ---------- */
  // m.do: what. m.has: the types that she has with her.
  act(seat, m) {
    const p = this.who.get(seat);
    if (!p) return;
    if (m.do === 'join') return this.help(seat, m.id | 0);
    if (p.fight) return;
    const a = AREAS[p.area],
      q = a.things.find((o) => o.key === m.key);
    if (m.do === 'mirror') {
      // In and out of the same mirror, three times in a row. The third time, somebody else comes out.
      const c = a.things.find((o) => o.key === m.key && o.mirror)?.c;
      if (!c) return;
      p.glass = p.glass?.c === c ? { c, n: p.glass.n + 1 } : { c, n: 1 };
      if (p.glass.n > 2 && !(this.away.kaleidoscallop > this.t) && this.ready({ ...p, busy: 0 })) {
        p.glass = null;
        this.special('kaleidoscallop', p, 50);
      }
      return;
    }
    if (m.do === 'sleep' && a.things.some((o) => o.t === 'tent' || o.t === 'camp')) {
      this.clock = this.night ? 0 : DAY;
      this.share();
      this.tell({ t: 'slept', night: this.night ? 1 : 0 });
      return;
    }
    if (m.do === 'start') return this.start(seat);
    if (!q || Math.hypot(q.cx + 0.5 - p.x, q.cy + 0.5 - p.y) > 3) return;
    if (q.t === 'tide') {
      this.tide ^= 1;
      this.share();
      return this.tell({ t: 'tided', tide: this.tide });
    }
    if (q.t === 'valve') {
      this.steam ^= 1;
      this.share();
      return this.tell({ t: 'steamed', steam: this.steam });
    }
    if (q.t === 'ticket') {
      if (this.flags.has(q.id)) return;
      this.flag(q.id);
      return this.tell({ t: 'ticket', n: tickets(this.flags), by: seat, id: q.id });
    }
    if (q.t === 'fire') {
      if (this.flags.has(q.id) || !this.flags.has(q.guard) || !(m.has || []).some((x) => x === 'spark' || x === 'glow')) return;
      this.flag(q.id);
      return this.tell({ t: 'opened', key: q.key, by: seat, type: 'glow' });
    }
    if (q.t === 'nest') {
      if (['spark', 'glow', 'current'].every((x) => (m.has || []).includes(x)) && this.ready({ ...p, busy: 0 }))
        this.special(q.id, p, q.lv);
      return;
    }
    if (q.t === 'gate') {
      if (this.flags.has(q.id)) return;
      if (q.need || q.tickets ? canOpen(q, this.flags) : (m.has || []).includes(q.type)) {
        this.flag(q.id);
        this.tell({ t: 'opened', key: q.key, by: seat, type: q.type || null });
      }
      return;
    }
    if (q.t === 'conch') {
      this.tell({ t: 'blow', key: q.key, n: q.n });
      this.blown = q.n === this.blown ? this.blown + 1 : q.n === 0 ? 1 : 0;
      if (this.blown === 3) {
        this.blown = 0;
        if (!(this.away.nimbuluga > this.t) && this.ready({ ...p, busy: 0 })) this.special('nimbuluga', p, 15, { place: 'storm' });
      }
      return;
    }
    if (q.t === 'floor') {
      if (this.night && !(this.away.jukebass > this.t) && this.ready({ ...p, busy: 0 })) this.special('jukebass', p, 19);
      return;
    }
    if (q.t === 'mimic') {
      const all1 = a.things.filter((o) => o.t === 'mimic');
      if (all1[this.seed % all1.length] === q && !(this.away.mimiclam > this.t) && this.ready({ ...p, busy: 0 }))
        this.special('mimiclam', p, 18);
      return;
    }
    if (
      m.do === 'battle' &&
      (isPirate(q) || q.t === 'tempestra') &&
      there(q, this.s) &&
      this.ready({ ...p, busy: 0 }) &&
      !this.flags.has(q.id || 'tempest')
    )
      return this.pirate(q.id || 'tempest', p);
    if (isPirate(q) && rematch(q.id, this.flags) && this.ready({ ...p, busy: 0 })) return this.pirate(q.id, p, true);
  }
  // Everybody has a friend now, and somebody is not happy about it.
  start(seat) {
    if (this.flags.has('roe1')) return;
    const L = [...this.who.values()].filter((p) => p.area === 'camp');
    if (!L.length || [...this.who.values()].some((p) => !p.team.length) || L.some((p) => p.fight)) return;
    const p = this.who.get(seat);
    for (const o of L) o.busy = 0;
    if (p) this.pirate('roe1', p);
  }
}
// Where she wakes up after a lost fight.
export const bed = (area) => WORLDS[AREAS[area].world - 1];
export { ROCKS };
