// A fight on the screen. The host works out what happens (battle.js), and this shows it, one thing after the other, and asks her what to do next.
import { RARE as TREASURE } from '../tradewind/world.js';
import { pic } from '../tradewind/goods.js';
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star } from '../two/look.js';
import { h } from '../js/ui.js';
import * as audio from '../js/audio.js';
import { play } from '../action/sfx.js';
import { PALS, MOVES, TYPES, COMBOS, comboOf, effect, ITEMS } from './dex.js';
import { tip } from './tips.js';
import { alive, all, canUse, chance, TRICKS, FIZZ } from './battle.js';
import { SIZE, portrait, boxOf, pal } from './pals.js';
import { folk } from './folk.js';
import { field } from './places.js';
import { badge, badgeEl, tallOf, ICON } from './view.js';
const S = Math.sin,
  C = Math.cos,
  P2 = (s) => new Path2D(s),
  FONT = "'Sansita Swashed', Andika, sans-serif",
  ease = (u) => u * u * (3 - 2 * u),
  sfx = (e, o = {}) => {
    try {
      play({ e, n: 1, ...o });
    } catch {
      /* quiet */
    }
  };
const SVG = (d, o = '') => `<svg viewBox="0 0 40 40" aria-hidden="true"${o}>${d}</svg>`,
  L4 = 'fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
export const PIC = {
  friend: SVG(
    '<path d="M9 34C4 25 2 20 6 18C9 17 11 19 12 22V9C12 4 17 4 17 9V6C17 1 22 1 22 6V8C23 4 27 5 27 9V14C28 10 33 11 33 16C33 25 31 30 28 34Z" fill="currentColor"/>',
  ),
  items: SVG(
    '<path d="M15 4H25V8H23V15C31 18 35 24 34 30C33 36 27 37 20 37S7 36 6 30C5 24 9 18 17 15V8H15Z" fill="currentColor"/><path d="M10 27C14 24 17 30 21 27C25 24 27 28 30 26C31 33 27 33 20 33S9 33 10 27Z" fill="#7fe0c8"/>',
  ),
  swap: SVG(`<path d="M6 14H32M25 6L33 14L25 22M34 27H8M15 19L7 27L15 35" ${L4}/>`),
  run: SVG(`<path d="M4 20H24M16 10L6 20L16 30" ${L4}/><path d="M24 6H34V34H24" ${L4}/>`),
  undo: SVG(`<path d="M12 8L5 15L12 22M6 15H24C38 15 38 33 24 33H14" ${L4}/>`),
  help: SVG(`<path d="M13 14C13 5 28 5 27 14C26 20 20 19 20 26" ${L4}/><circle cx="20" cy="34" r="2.900" fill="currentColor"/>`),
};
// What the buttons say, and what they do.
const DO = {
  friend: [
    'Befriend',
    'Offer it a friendly hand, or a snack. The more tired it is, the better your chances. The ring shows how likely it is right now.',
  ],
  items: ['Items', 'Use something from your bag, like a bubble tea. It works before anybody attacks.'],
  swap: ['Swap', 'Somebody else from your team takes over. That happens before anybody attacks.'],
  run: ['Run', 'Leave this fight. Nothing bad happens.'],
  undo: ['Undo', 'Choose something else instead.'],
  back: ['Back', ''],
};
export const STATE = {
  stun: ['Stunned', 'It cannot do anything on its next turn.'],
  dizzy: ['Dizzy', 'It often hits the wrong one.'],
  ache: ['Tummy ache', 'It loses a bit of health at the end of every round.'],
  weak: ['Weak spot', 'Every hit hurts it more.'],
  taunt: ['Loud', 'Everybody has to attack this one.'],
  dodge: ['Hidden', 'The next hit misses it.'],
  shield: ['Shield', 'It has to break before anything hurts.'],
  guard: ['On guard', 'Hits do only half of the damage this round.'],
  atk: ['Power', 'How hard it hits.'],
  def: ['Armor', 'How well it takes a hit.'],
  spd: ['Speed', 'Who goes first.'],
};

export class Fight {
  // o: { view, host (where the buttons go), seat(), send(picks, round), items(), over(B), looks }
  constructor(o) {
    Object.assign(this, o);
    this.desk = h('div', { id: 'mp-desk', hidden: true });
    this.host.append(this.desk);
    this.on = false;
    this.t = 0;
  }
  begin(m) {
    this.id = m.id;
    this.B = m.B;
    this.src = m.src;
    this.on = true;
    this.U = new Map();
    this.slots = [[], []];
    this.q = [];
    this.fx = [];
    this.busy = false;
    this.picks = { ...(m.picks || {}) };
    this.aim = null;
    this.fast = 1;
    this.sleepers = [];
    this.shake = 0;
    this.banner = null;
    this.enter = 0;
    this.done = false;
    this.actor = null;
    this.gain1 = null;
    this.side = m.B.crew.find((c) => c.seat === this.seat())?.side || 0;
    for (const u of all(m.B)) this.add(u);
    this.night = m.night;
    this.desk.hidden = true;
    this.layout();
    this.run();
  }
  stop() {
    this.on = false;
    this.desk.hidden = true;
    this.desk.replaceChildren();
    for (const s of this.sleepers || []) s.f();
    this.sleepers = [];
  }
  add(u, late) {
    const side = u.side,
      L = this.slots[side];
    let i = L.findIndex((x) => x === null || !this.U.has(x));
    if (i < 0) i = L.length;
    L[i] = u.u;
    this.U.set(u.u, { ...u, dh: u.hp, px: 0, py: 0, in: late ? 0 : -0.15 * i, rot: 0, flash: 0, alpha: 1 });
  }
  // Mine on the left, theirs on the right. On a tall screen, mine are below and theirs above.
  layout() {
    const W = this.view.W,
      H = this.view.H;
    if (this.forW !== W + H) {
      this.forW = W + H;
      this.deskH = 0;
      this.desk.style.minHeight = '';
    }
    if (!this.desk.hidden && this.desk.offsetHeight > (this.deskH || 0)) {
      this.deskH = this.desk.offsetHeight;
      this.desk.style.minHeight = `${this.deskH}px`;
    }
    const F = H - (this.deskH || H * 0.24),
      tall = W < F * 1.02;
    this.F = F;
    this.tall = tall;
    this.pos = [[], []];
    for (const s of [0, 1]) {
      const mine = s === this.side,
        L = this.slots[s],
        n = Math.max(1, L.length);
      L.forEach((id, i) => {
        if (id === null) return;
        const u = (i + 0.5) / n;
        let x, y;
        if (tall) {
          x = W * (mine ? 0.06 + 0.84 * u : 0.12 + 0.82 * u);
          y =
            n > 2
              ? mine
                ? F * (i % 2 ? 0.965 : 0.8)
                : F * (i % 2 ? 0.7 : 0.54)
              : mine
                ? F * (0.9 + (i % 2 ? -0.03 : 0.04))
                : F * (0.54 + (i % 2 ? -0.02 : 0.04));
        } else {
          x = mine ? W * (0.09 + 0.4 * u) : W * (0.53 + 0.42 * u);
          const z = n === 1 ? 0.55 : i % 2;
          y = F * (0.66 + 0.26 * z);
          if (n > 2) y = F * (0.65 + 0.28 * (i % 2));
        }
        this.pos[s][i] = [x, y];
      });
    }
    const n = Math.max(this.slots[0].length, this.slots[1].length, 2);
    this.z =
      Math.max(
        58,
        Math.min(
          300,
          tall
            ? Math.min((W * (n > 2 ? 1.5 : 0.92)) / n, F * (n > 2 ? 0.2 : 0.3))
            : Math.min(((W * 0.56) / n) * (n > 2 ? 1.45 : 1.2), F * (n > 2 ? 0.52 : 0.62)),
        ),
      ) / 250;
  }
  at(id) {
    for (const s of [0, 1]) {
      const i = this.slots[s].indexOf(id);
      if (i >= 0 && this.pos[s][i]) return this.pos[s][i];
    }
    return [this.view.W / 2, this.F / 2];
  }
  zoom(u) {
    const s = SIZE[u.k] || 1,
      b = u.big ? 1.25 : 1;
    return Math.min(
      this.z * b * (1 / s) ** 0.55,
      (this.F * 0.42 * b) / (tallOf(u.k) * s),
      (this.view.W * (this.tall ? 0.36 : 0.25) * b) / (boxOf(u.k) * s),
    );
  }
  mid(id) {
    const u = this.U.get(id),
      [x, y] = this.at(id);
    return [x + (u?.px || 0), y - (u ? tallOf(u.k) * (SIZE[u.k] || 1) * this.zoom(u) * 0.45 : 40) + (u?.py || 0)];
  }
  mine() {
    const s = this.seat();
    return all(this.B).filter((u) => u.owner === s && u.side === this.side && u.hp > 0);
  }

  /* ---------- one thing after the other ---------- */
  wait(s) {
    return new Promise((f) => this.sleepers.push({ at: this.t + s, f }));
  }
  heard(m) {
    if (m.B) {
      this.q.push(m);
      if (!m.keep) this.picks = {};
      this.run();
    }
  }
  others(p) {
    const s = this.seat(),
      mine = new Set(this.mine().map((u) => u.u));
    void s;
    for (const k of Object.keys(this.picks)) if (!mine.has(+k)) delete this.picks[k];
    for (const k in p) if (!mine.has(+k)) this.picks[k] = p[k];
    if (!this.busy && this.on) this.ask(true);
  }
  async run() {
    if (this.busy || !this.on) return;
    this.busy = true;
    const id = this.id;
    if (!this.q.length) {
      await this.wait(0.55);
    }
    while (this.q.length && this.on && this.id === id) {
      const m = this.q.shift();
      if (m.ev.length > 2) {
        this.desk.classList.add('off');
        this.aim = null;
      }
      for (const e of m.ev) {
        if (!this.on || this.id !== id) return;
        try {
          await this.one(e);
        } catch (x) {
          console.error(x);
        }
      }
      this.B = m.B;
      for (const u of all(m.B)) {
        const v = this.U.get(u.u);
        if (v) Object.assign(v, u);
        else this.add(u, 1);
      }
      for (const s of [0, 1]) this.slots[s] = this.slots[s].map((x) => (x !== null && m.B.field[s].some((u) => u.u === x) ? x : null));
      for (const k of [...this.U.keys()]) if (!all(m.B).some((u) => u.u === k)) this.U.delete(k);
      this.layout();
      this.fast = 1;
      this.actor = null;
    }
    if (this.id !== id || !this.on) return;
    this.busy = false;
    if (this.B.over) {
      if (!this.done) {
        this.done = true;
        this.desk.hidden = true;
        await this.wait(this.B.over === 'fled' ? 0.4 : 0.9);
        if (this.id === id) this.over(this.B);
      }
    } else this.ask();
  }
  pop(id, text, c = '#fff', big = 1, dy = 0) {
    const [x, y] = this.mid(id);
    this.fx.push({
      t: 0,
      d: 1.05,
      f: (g, u) => {
        g.save();
        g.globalAlpha = u > 0.7 ? (1 - u) / 0.3 : 1;
        words(g, text, x, y - 30 + dy - ease(Math.min(1, u * 2)) * 34, 24 * big * Math.max(0.8, this.z), c);
        g.restore();
      },
    });
  }
  burst(id, c, n = 9, star1) {
    const [x, y] = this.mid(id),
      P = Array.from({ length: n }, (_, i) => [(i / n) * TAU + Math.random(), 50 + Math.random() * 60, 4 + Math.random() * 7]);
    this.fx.push({
      t: 0,
      d: 0.55,
      f: (g, u) => {
        g.save();
        g.globalAlpha = 1 - u;
        for (const [a, r, s] of P) {
          const X = x + C(a) * r * ease(u) * this.z * 1.7,
            Y = y + S(a) * r * ease(u) * this.z * 1.7;
          star1 ? star(g, X, Y, s * 1.5, c, INK, 5, 0.45, a + u * 3) : dot(g, X, Y, s * (1 - u * 0.5), c, INK, 2.5);
        }
        g.restore();
      },
    });
  }
  throw(from, to, type) {
    const a = this.mid(from),
      b = this.mid(to),
      d = type === 'spark' || type === 'glow' ? 0.24 : type === 'kelp' ? 0.34 : 0.3,
      z = this.z * 1.5;
    this.fx.push({ t: 0, d, f: (g, u) => SHOT[type]?.(g, a, b, u, z, this.t) });
    return d;
  }
  // Everybody has a turn of her own: a breath, a step forward, and only then the next thing.
  async gap(id) {
    const n = this.U.size;
    if (this.actor !== null && this.actor !== undefined) {
      this.actor = null;
      await this.wait(n > 5 ? 0.32 : 0.5);
    }
    this.actor = id;
    await this.wait(0.2);
  }
  plate(id, name, type) {
    const u = this.U.get(id),
      [x, y] = this.at(id),
      top = y - tallOf(u.k) * (SIZE[u.k] || 1) * this.zoom(u) - 46;
    this.fx.push({
      t: 0,
      d: 1.3,
      f: (g, v) => {
        g.save();
        g.globalAlpha = Math.min(1, (1 - v) * 5);
        plate(g, name, Math.max(100, Math.min(this.view.W - 100, x)), Math.max(26, top), type, 21);
        g.restore();
      },
    });
  }
  async one(e) {
    const u = this.U.get(e.u),
      T = TYPES[e.t];
    switch (e.e) {
      case 'round':
        return this.wait(0.15);
      case 'ready':
      case 'guard':
      case 'weak':
        if (e.e === 'guard' && u) {
          this.pop(e.u, 'On guard', '#dfe8ff', 0.8);
          u.fz = e.fz;
        }
        if (e.e === 'weak' && u) {
          u.weak = 2;
          this.pop(e.u, 'Weak spot!', '#ffb0d8', 0.9);
        }
        return this.wait(0.12);
      case 'item': {
        if (!u) return;
        await this.gap(e.u);
        const v = this.U.get(e.to) || u;
        this.plate(e.u, ITEMS[e.item].name, null);
        if (u.owner === this.seat() && u.side === this.side) this.spent(e.item);
        const [x, y] = this.mid(e.to);
        this.fx.push({
          t: 0,
          d: 0.9,
          f: (g, w) =>
            at(
              g,
              x,
              y - 90 * this.z * 1.4 + ease(Math.min(1, w * 1.6)) * 60,
              () => snack(g, e.item),
              S(w * 9) * 0.3,
              1.7 * (1 - Math.max(0, w - 0.7) * 3),
            ),
        });
        void v;
        sfx('chomp');
        return this.wait(0.8);
      }
      case 'move': {
        if (!u) return;
        await this.gap(e.u);
        const m = MOVES[e.m];
        u.fz = e.fz;
        this.cur = e;
        this.shot = false;
        this.plate(e.u, m.name, m.type);
        await this.wait(0.42);
        u.lunge = 1;
        sfx(m.p ? 'throw' : 'wish');
        return this.wait(m.p ? 0.2 : 0.45);
      }
      case 'hit': {
        if (!u) return;
        if (e.by && !e.combo && this.U.has(e.by)) {
          const d = e.t ? this.throw(e.by, e.u, e.t) : 0.14;
          if (!e.t) {
            const a = this.at(e.by),
              b = this.at(e.u),
              v = this.U.get(e.by);
            v.dash = { x: (b[0] - a[0]) * 0.72, y: (b[1] - a[1]) * 0.72, t: 0 };
          }
          await this.wait(d);
        }
        u.hp = e.hp;
        u.flash = 1;
        u.jolt = 1;
        this.burst(e.u, T?.color || '#fff', e.big ? 14 : 8);
        if (e.n > u.max * 0.3 || e.big || e.bomb) this.shake = 1;
        const strong = e.e2 || e.e1;
        void strong;
        this.pop(e.u, `${e.n}`, e.ache ? '#c9f08a' : '#fff', e.big || (e.eff ?? 1) > 1.2 ? 1.5 : 1.15);
        const f = e.t ? effect(e.t, u.t) : 1;
        if (e.t && f > 1.2) this.pop(e.u, 'Strong!', '#ffe45e', 0.8, -30);
        else if (e.t && f < 0.8) this.pop(e.u, 'Weak', '#c9c2d6', 0.7, -30);
        if (e.big) this.pop(e.u, 'Wow!', '#ff9f43', 0.9, -54);
        sfx(
          e.t === 'spark'
            ? 'zap'
            : e.t === 'current'
              ? 'splash'
              : e.t === 'shell'
                ? 'smash'
                : e.t === 'ink'
                  ? 'splat'
                  : e.t === 'glow'
                    ? 'spark2'
                    : e.ache
                      ? 'drip'
                      : 'bonk',
          { big: 1 },
        );
        if (e.bomb) sfx('smash');
        return this.wait(e.ache || e.bomb ? 0.26 : 0.36);
      }
      case 'shield':
        if (u) {
          u.shield = e.left;
          sfx('clink');
          if (!e.left) this.burst(e.u, '#bfe8ff', 10);
        }
        return this.wait(0.12);
      case 'ko':
        if (u) {
          u.hp = 0;
          u.out = 0.001;
          sfx('dim');
        }
        return this.wait(0.5);
      case 'away':
        if (u) {
          u.leave = 0.001;
          sfx('fluff');
        }
        await this.wait(0.35);
        this.U.delete(e.u);
        this.slots = this.slots.map((L) => L.map((x) => (x === e.u ? null : x)));
        return;
      case 'in': {
        const s = e.unit.side,
          was = this.U.get(this.slots[s].find((x) => x !== null && this.U.get(x)?.out));
        if (was) {
          this.U.delete(was.u);
          this.slots[s] = this.slots[s].map((x) => (x === was.u ? null : x));
        }
        this.add(e.unit, 1);
        this.layout();
        sfx('pop');
        await this.wait(0.05);
        this.pop(e.unit.u, e.unit.name, '#fff', 0.9);
        return this.wait(0.45);
      }
      case 'combo': {
        const c = Object.values(COMBOS).find((x) => x.name === e.name);
        void c;
        this.banner = { text: e.name, types: e.types, t: 0, d: 1.35 };
        this.shake = 1;
        audio.shimmer();
        sfx('smash');
        const [x, y] = this.mid(e.to);
        for (const [i, t] of e.types.entries())
          this.fx.push({
            t: 0,
            d: 0.7,
            f: (g, v) => {
              g.save();
              g.globalAlpha = 1 - v;
              for (let j = 0; j < 9; j++) {
                const a = (j / 9) * TAU + i * 0.35 + v * 2.4,
                  r = (30 + v * 130) * this.z * 1.5;
                badge(g, t, x + C(a) * r, y + S(a) * r * 0.8, 11 * this.z * 1.6);
              }
              g.restore();
            },
          });
        return this.wait(0.8);
      }
      case 'mark':
        if (u) u.mark = e.t ? { t: e.t, n: 2 } : null;
        return;
      case 'stun':
        if (u) {
          u.stun = 1;
          this.pop(e.u, 'Stunned!', '#ffe45e', 0.85);
          sfx('zap');
        }
        return this.wait(0.3);
      case 'stunned':
        if (u) {
          u.stun = 0;
          u.jolt = 1;
          this.pop(e.u, 'Cannot move', '#ffe45e', 0.85);
        }
        return this.wait(0.55);
      case 'dizzy':
        if (u) {
          u.dizzy = 2;
          this.pop(e.u, 'Dizzy', '#ffd0f0', 0.8);
        }
        return this.wait(0.22);
      case 'ache':
        if (u) {
          u.ache = 3;
          this.pop(e.u, 'Tummy ache', '#c9f08a', 0.8);
        }
        return this.wait(0.3);
      case 'heal':
        if (u) {
          u.hp = e.hp;
          this.pop(e.u, `+${e.n}`, '#a8f0a0', 1.1);
          this.burst(e.u, '#a8f0a0', 7, 1);
          sfx('saved');
        }
        return this.wait(0.3);
      case 'up':
        if (u) {
          const A = { atk: 'Power', def: 'Armor', spd: 'Speed' }[e.k];
          (u.up ||= {})[e.k] = (u.up[e.k] || 0) + e.by;
          this.pop(e.u, `${A} ${e.by > 0 ? '▲' : '▼'}`, e.by > 0 ? '#ffd873' : '#b8c4e0', 0.8);
          sfx(e.by > 0 ? 'zip' : 'dim');
        }
        return this.wait(0.24);
      case 'dome':
        if (u) {
          u.shield = e.n;
          sfx('float');
        }
        return this.wait(0.16);
      case 'cloud':
        if (u) {
          u.dodge = 1;
          sfx('poof');
        }
        return this.wait(0.14);
      case 'miss':
        if (u) {
          if (this.cur && this.U.has(this.cur.u)) {
            const t = MOVES[this.cur.m].type;
            if (t) await this.wait(this.throw(this.cur.u, e.u, t));
          }
          u.dodge = 0;
          this.pop(e.u, 'Missed!', '#dfe8ff');
          sfx('poof');
        }
        return this.wait(0.4);
      case 'none':
        if (u) {
          if (this.cur) {
            const t = MOVES[this.cur.m].type;
            if (t) await this.wait(this.throw(this.cur.u, e.u, t));
          }
          this.pop(e.u, 'It does not feel a thing', '#c9c2d6', 0.85);
          sfx('clonk');
        }
        return this.wait(0.6);
      case 'taunt':
        if (u) {
          u.taunt = 2;
          this.pop(e.u, 'Hey! Over here!', '#ffb08a', 0.8);
          sfx('huh');
        }
        return this.wait(0.35);
      case 'fizz':
        if (u) {
          if (e.fz > u.fz) this.pop(e.u, `+${e.fz - u.fz} fizz`, '#a5e4ff', 0.8);
          else if (e.fz < u.fz) this.pop(e.u, `-${u.fz - e.fz} fizz`, '#b8c4e0', 0.8);
          u.fz = e.fz;
        }
        return this.wait(0.18);
      case 'clean':
        if (u) {
          u.stun = u.dizzy = u.ache = u.weak = 0;
          u.mark = null;
          this.pop(e.u, 'Squeaky clean', '#dff6ff', 0.8);
        }
        return this.wait(0.25);
      case 'friend': {
        const v = this.U.get(e.to);
        if (!v) return;
        await this.gap(e.u);
        if (e.item && u?.owner === this.seat() && u.side === this.side) this.spent(e.item);
        const a = this.mid(e.u),
          b = this.mid(e.to);
        sfx('throw');
        this.fx.push({
          t: 0,
          d: 0.5,
          f: (g, w) => {
            const x = a[0] + (b[0] - a[0]) * w,
              y = a[1] + (b[1] - a[1]) * w - S(w * PI) * 90;
            at(g, x, y, () => (e.item ? snack(g, e.item) : ICON.hand(g)), w * 5, 1.3);
          },
        });
        await this.wait(0.5);
        if (e.item) sfx('chomp');
        for (let i = 0; i < Math.max(1, e.steps); i++) {
          v.hop = 1;
          v.think = 1;
          audio.note([64, 67, 71][i], 0, 0.25);
          await this.wait(0.55);
        }
        v.think = 0;
        if (e.ok) {
          v.won = 1;
          audio.fanfare();
          this.burst(e.to, '#ffe45e', 16, 1);
          this.banner = { text: `${v.name} is your friend now!`, t: 0, d: 1.8 };
          await this.wait(1.5);
          v.leave = 0.001;
          await this.wait(0.3);
          this.U.delete(e.to);
          this.slots[v.side] = this.slots[v.side].map((x) => (x === e.to ? null : x));
          return;
        }
        audio.oops();
        this.pop(e.to, ['Not yet!', 'Almost!', 'So close!'][Math.min(2, e.steps)], '#ffd0c0');
        return this.wait(0.7);
      }
      case 'leaves':
        if (u) {
          this.pop(e.u, 'It swims off, head held high', '#dfe8ff', 0.8);
          u.leave = 0.001;
          sfx('flap');
        }
        return this.wait(0.9);
      case 'trick':
        if (e.soft) return;
        this.actor = null;
        await this.wait(0.35);
        this.banner = { text: e.text || TRICKS[e.t], t: 0, d: 1.7, pirate: 1 };
        sfx(
          {
            bomb: 'smash',
            smoke: 'poof',
            net: 'throw',
            steal: 'zip',
            anchor: 'clonk',
            cage: 'clonk',
            fuse: 'tick',
            snack: 'chomp',
            rage: 'boss',
            chill: 'zip',
            heat: 'rumble',
            crescendo: 'honk',
            wind: 'clonk',
            door: 'lever',
            mirror: 'sky',
            thorns: 'huh',
            quiet: 'huh',
            wheel: 'honk',
            rewind: 'sky',
            tick: 'tick',
            bong: 'boss',
          }[e.t] || 'huh',
        );
        if (e.t === 'bong') this.shake = 1.8;
        if (e.t === 'bomb') {
          this.shake = 1.6;
          for (const x of this.slots[0]) if (x) this.burst(x, '#ff9f43', 12);
        }
        return this.wait(1.05);
      case 'rock':
        this.actor = null;
        await this.wait(0.3);
        this.shake = 1.4;
        this.banner = { text: 'The deck tips over!', t: 0, d: 1.2 };
        sfx('rumble');
        return this.wait(0.7);
      case 'join':
        this.banner = { text: `${e.name} jumps in!`, t: 0, d: 1.3 };
        audio.done();
        return this.wait(0.5);
      case 'won':
        if (this.B.kind !== 'duel') audio.fanfare();
        return this.wait(0.3);
      case 'lost':
        audio.oops();
        return this.wait(0.5);
      case 'fled':
        this.banner = { text: 'You ran away!', t: 0, d: 0.8 };
        sfx('flap');
        return this.wait(0.6);
      case 'stuck':
        this.banner = { text: 'It did not let you go!', t: 0, d: 0.9 };
        audio.oops();
        return this.wait(0.7);
      default:
        return;
    }
  }

  /* ---------- what will she do? ---------- */
  target() {
    const them = alive(this.B, 1 - this.side),
      loud = them.find((u) => u.taunt);
    if (loud) this.aim = loud.u;
    if (!them.some((u) => u.u === this.aim)) this.aim = them.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]?.u ?? null;
    return them.find((u) => u.u === this.aim);
  }
  // What will be on that one by then: a mark, or whatever somebody else is about to do.
  sparks(b, me) {
    const out = new Set();
    if (b.mark) out.add(b.mark.t);
    for (const k in this.picks) {
      const p = this.picks[k];
      if (+k === me || p?.a !== 'move') continue;
      const m = MOVES[p.m],
        u = all(this.B).find((x) => x.u === +k);
      if (m?.p && m.type && u?.side === this.side && (m.to === 'all' || p.to === b.u)) out.add(m.type);
    }
    return out;
  }
  ask(soft) {
    if (!this.on || this.busy || this.B.over) return;
    const L = this.mine(),
      u = L.find((x) => !this.picks[x.u]);
    this.asking = u?.u ?? null;
    this.desk.classList.remove('off');
    const was = this.desk.hidden;
    this.desk.hidden = false;
    const many = L.some((x) => this.picks[x.u]);
    if (!u) {
      this.desk.replaceChildren(
        h(
          'div',
          { class: 'mp-wait' },
          h('b', {}, L.length ? 'Waiting for the others' : 'Your pals are resting'),
          h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
          L.length ? this.small('undo', () => this.undo()) : null,
        ),
      );
      this.desk.dataset.for = '';
      if (was) this.layout();
      return;
    }
    const b = this.target();
    if (this.more && this.desk.dataset.for === String(u.u) && soft) return;
    this.more = null;
    this.desk.dataset.for = String(u.u);
    const wild = this.B.kind === 'wild',
      duel = this.B.kind === 'duel',
      C1 = this.B.crew.find((c) => c.seat === this.seat()),
      bench = C1.team
        .map((_, i) => i)
        .filter(
          (i) => C1.hp[i] > 0 && !L.some((x) => x.i === i) && !L.some((x) => this.picks[x.u]?.a === 'swap' && this.picks[x.u].i === i),
        ),
      fr = wild && b ? chance(this.B, b, null) : 0;
    this.desk.replaceChildren(
      h(
        'div',
        { class: 'mp-me' },
        portrait(u.k, 70, { odd: u.odd }),
        tip(h('span', { class: 'mp-fz' }, h('b', {}, `Fizz ${u.fz}`), fizz(u.fz)), () => [
          h('b', {}, 'Fizz'),
          h('p', {}, 'The big moves cost fizz. Everybody gets one back each round.'),
        ]),
        h('button', {
          type: 'button',
          class: 'mp-help',
          'aria-label': 'What does all of this do?',
          html: PIC.help,
          onclick: () => this.explain(u, b),
        }),
      ),
      h(
        'div',
        { class: 'mp-moves' },
        u.mv.map((m, i) => this.button(u, m, b, i)),
      ),
      h(
        'div',
        { class: 'mp-more' },
        wild && b ? this.small('friend', () => this.snacks(u, b), `--p:${Math.round(fr * 100)}%`) : null,
        !duel ? this.small('items', () => this.bag(u)) : null,
        bench.length ? this.small('swap', () => this.swaps(u, bench, C1)) : null,
        many
          ? this.small('undo', () => this.undo())
          : !duel
            ? this.small('run', () => {
                const p = {};
                for (const x of L) p[x.u] = { a: 'run' };
                this.say(p);
              })
            : null,
      ),
    );
    if (was) this.layout();
  }
  small(k, fn, style = '') {
    const [name, what] = DO[k];
    return tip(
      h(
        'button',
        {
          type: 'button',
          class: `mp-sm ${k}`,
          style,
          onclick: () => {
            audio.wake();
            fn();
          },
        },
        h('i', { html: PIC[k === 'back' ? 'undo' : k] }),
        h('span', {}, name),
      ),
      () => [h('b', {}, name), h('p', {}, what || 'Back to the moves.')],
    );
  }
  // What a move does, in words and numbers, for this one enemy.
  about(u, m, b) {
    const q = MOVES[m],
      e = q.p && q.type && b ? effect(q.type, b.t) : 1;
    return [
      h('b', {}, q.name),
      h('p', {}, q.say),
      h(
        'p',
        { class: 'mp-facts' },
        h('span', {}, q.type ? TYPES[q.type].name : 'No type'),
        q.p ? h('span', {}, `Power ${q.p}${q.times > 1 ? ` × ${q.times}` : ''}`) : null,
        h('span', {}, q.c ? `Costs ${q.c} fizz` : 'Free'),
        q.to === 'all' ? h('span', {}, 'Hits all of them') : null,
      ),
      b && q.p && e !== 1
        ? h(
            'p',
            {},
            e === 0
              ? `${b.name} does not feel ${TYPES[q.type].name} moves at all.`
              : e > 1
                ? `Strong against ${b.name}.`
                : `Weak against ${b.name}.`,
          )
        : null,
    ];
  }
  button(u, m, b, i) {
    const q = MOVES[m],
      ok = canUse(u, m),
      f = q.p && q.type && b ? effect(q.type, b.t) : 1,
      boom = q.p && q.type && b && [...this.sparks(b, u.u)].some((t) => comboOf(t, q.type));
    return tip(
      h(
        'button',
        {
          type: 'button',
          class: `mp-mv${ok ? '' : ' no'}${boom ? ' boom' : ''}`,
          'aria-disabled': ok ? null : 'true',
          style: `--c:${TYPES[q.type]?.color || '#b9a8c4'};--d:${TYPES[q.type]?.dark || '#5a4a6a'}`,
          'data-n': i + 1,
          onclick: () => {
            audio.wake();
            if (!canUse(u, m)) {
              sfx('dim');
              return this.note(`${q.name} costs ${q.c} fizz, and ${u.name} has ${u.fz}.`);
            }
            audio.pluck();
            this.say({ [u.u]: { a: 'move', m, to: b?.u || 0 } });
          },
        },
        badgeEl(q.type, 34),
        h('b', {}, q.name),
        h(
          'span',
          { class: 'tags' },
          q.c ? h('em', { class: `cost1${ok ? '' : ' short'}` }, `${q.c} fizz`) : null,
          f === 0
            ? h('em', { class: 'bad' }, 'No effect')
            : f > 1.2
              ? h('em', { class: 'good' }, 'Strong')
              : f < 0.8
                ? h('em', { class: 'bad' }, 'Weak')
                : null,
          boom ? h('em', { class: 'star' }, 'Combo!') : null,
        ),
        h('small', {}, q.say),
      ),
      () => this.about(u, m, b),
    );
  }
  // Everything about this fight, for as long as she likes.
  explain(u, b) {
    const facts = (x) => {
      const L = ['stun', 'dizzy', 'ache', 'weak', 'taunt', 'dodge', 'shield', 'guard'].filter((k) => x[k]);
      return h(
        'div',
        { class: 'mp-who' },
        portrait(x.k, 64, { odd: x.odd }),
        h(
          'div',
          {},
          h('b', {}, `${x.name}, level ${x.lv}`),
          h(
            'p',
            {},
            `${TYPES[x.t].name}. Strong moves against it: ${Object.keys(TYPES)
              .filter((t) => effect(t, x.t) > 1.2)
              .map((t) => TYPES[t].name)
              .join(' and ')}.`,
          ),
          L.map((k) => h('p', {}, h('b', {}, STATE[k][0]), `. ${STATE[k][1]}`)),
          ['atk', 'def', 'spd']
            .filter((k) => x.up?.[k])
            .map((k) => h('p', {}, h('b', {}, `${x.up[k] > 0 ? 'More' : 'Less'} ${STATE[k][0].toLowerCase()}`), `. ${STATE[k][1]}`)),
        ),
      );
    };
    this.sheet([
      h('h2', {}, `What ${u.name} can do`),
      h(
        'div',
        { class: 'mp-learnt' },
        u.mv.map((m) =>
          h(
            'div',
            { class: 'mp-mc', style: `--c:${TYPES[MOVES[m].type]?.color || '#b9a8c4'}` },
            badgeEl(MOVES[m].type, 30),
            h('div', {}, this.about(u, m, b)),
          ),
        ),
      ),
      h('p', {}, h('b', {}, 'Fizz'), '. The big moves cost fizz. Everybody gets one back each round.'),
      h(
        'p',
        {},
        h('b', {}, 'Combo'),
        '. Two moves of different types on the same enemy, right after each other, often set off something bigger.',
      ),
      ['friend', 'items', 'swap', 'run'].map((k) => h('p', {}, h('b', {}, DO[k][0]), `. ${DO[k][1]}`)),
      h('h2', {}, 'Who is here'),
      [...alive(this.B, 1 - this.side), ...alive(this.B, this.side)].map(facts),
      h('p', { class: 'mp-hint' }, 'You can also hold any button (or rest the mouse on it) to see what it does.'),
    ]);
  }
  say(p) {
    Object.assign(this.picks, p);
    this.more = null;
    this.send(p, this.B.round);
    setTimeout(() => this.ask(), 0);
  }
  undo() {
    const L = this.mine().filter((x) => this.picks[x.u]),
      u = L.at(-1);
    if (!u) return;
    const all1 = this.picks[u.u].a === 'run' ? L : [u],
      p = {};
    for (const x of all1) {
      delete this.picks[x.u];
      p[x.u] = null;
    }
    this.more = null;
    this.send(p, this.B.round);
    this.ask();
  }
  // A row of things to choose from. Each one says what it is and what it does.
  row(title, L) {
    this.more = 1;
    this.desk.replaceChildren(
      h('div', { class: 'mp-pick' }, h('b', { class: 'ttl' }, title), h('div', { class: 'mp-row' }, L)),
      this.small('back', () => {
        this.more = null;
        this.ask();
      }),
    );
  }
  option(pic, name, say, n, fn, meter) {
    return h(
      'button',
      {
        type: 'button',
        class: 'mp-op',
        disabled: !fn,
        onclick: () => {
          audio.pluck();
          fn();
        },
      },
      pic,
      h('span', {}, h('b', {}, n ? `${name}\u00a0×\u00a0${n}` : name), h('small', {}, say), meter),
    );
  }
  left(k) {
    let used = 0;
    for (const u of this.mine()) if (this.picks[u.u]?.item === k) used++;
    return (this.items()[k] || 0) - used;
  }
  snacks(u, b) {
    const go = (item) => this.say({ [u.u]: { a: 'friend', to: b.u, item } }),
      pc = (k) => Math.round(chance(this.B, b, k) * 100),
      one = (k) =>
        this.option(snackEl(k, 46), k ? ITEMS[k].name : 'Just a friendly hand', `${pc(k)}% chance`, k ? this.left(k) : 0, () => go(k));
    this.row(`Make friends with ${b.name}?`, [one(null), ...['chip', 'honey', 'shrimp'].filter((k) => this.left(k) > 0).map(one)]);
  }
  bag(u) {
    const hurt =
        this.mine()
          .slice()
          .sort((a, b) => a.hp / a.max - b.hp / b.max)[0] || u,
      L = [
        ['tea', hurt, `Half of the health back for ${hurt.name}`],
        ['pop', u, `Full fizz for ${u.name}, and nothing bad on it`],
        ['chili', u, `${u.name} is much stronger until it swaps`],
      ].filter(([k]) => this.left(k) > 0);
    this.row(
      L.length ? 'What would you like to use?' : 'Nothing to use in your bag right now. You find things in chests and after fights.',
      L.map(([k, v, say]) =>
        this.option(snackEl(k, 46), ITEMS[k].name, say, this.left(k), () => this.say({ [u.u]: { a: 'item', item: k, to: v.u } })),
      ),
    );
  }
  swaps(u, bench, C1) {
    this.row(
      `Who should take over for ${u.name}?`,
      bench.map((i) => {
        const p = C1.team[i];
        return this.option(
          portrait(p.k, 54, { odd: p.odd }),
          p.nick || PALS[p.k].name,
          `${TYPES[PALS[p.k].t].name}, level ${p.lv}`,
          0,
          () => this.say({ [u.u]: { a: 'swap', i } }),
          h('i', { class: 'meter hp', style: `--p:${Math.round(C1.hp[i] * 100)}%` }),
        );
      }),
    );
  }
  // After it is over: what everybody has learned, right where they stand. A tap goes on. Returns when it has been seen.
  async gains(L, found) {
    if (!this.on || (!L.length && !found.length)) return;
    const id = this.id,
      me = this.seat(),
      ups = L.some((o) => o.up || o.got?.length || o.learn?.length) || found.length;
    this.fast = 1;
    for (const [u, v] of this.U)
      if (v.owner === me && v.side === this.side && L[v.i] && !v.out) {
        const o = L[v.i];
        if (o.xp >= 1) this.pop(u, `+${Math.round(o.xp)} XP`, '#a5e4ff', 1.15);
        if (o.up)
          setTimeout(() => {
            if (!this.on || this.id !== id || !this.U.has(u)) return;
            v.lv = o.p.lv; // the number above it goes up with the cheer
            this.pop(u, `Level ${o.p.lv}!`, '#ffe45e', 1.3, -26);
          }, 650);
      }
    const bars = [];
    this.desk.classList.remove('off');
    this.desk.replaceChildren(
      h(
        'div',
        { class: 'mp-gains' },
        L.map((o) => {
          const bar = h('i', { style: `width:${Math.round(o.was * 100)}%` });
          bars.push([bar, o]);
          return h(
            'div',
            { class: `mp-gn${o.up ? ' up' : ''}` },
            portrait(o.p.k, 54, { odd: o.p.odd }),
            h(
              'span',
              {},
              h('b', {}, o.up ? `Level ${o.p.lv}!` : `Level ${o.p.lv}`),
              h('span', { class: 'mp-xp' }, bar),
              h('small', {}, `+${Math.round(o.xp)} XP`),
              o.got?.length ? h('small', { class: 'new' }, `New: ${o.got.map((m) => MOVES[m].name).join(', ')}`) : null,
            ),
          );
        }),
        found.map((k) =>
          h('div', { class: 'mp-gn found' }, snackEl(k, 48), h('span', {}, h('b', {}, ITEMS[k].name), h('small', {}, 'Found!'))),
        ),
      ),
    );
    this.desk.hidden = false;
    this.layout();
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        for (const [b, o] of bars) b.style.width = `${o.up ? 100 : Math.round(o.now * 100)}%`;
      }),
    );
    if (L.some((o) => o.up))
      setTimeout(() => {
        audio.done();
        for (const [b, o] of bars)
          if (o.up) {
            b.style.transition = 'none';
            b.style.width = '0';
            void b.offsetWidth;
            b.style.transition = '';
            b.style.width = `${Math.round(o.now * 100)}%`;
          }
      }, 700);
    this.busy = true;
    await this.wait(ups ? 2.9 : 1.7);
    this.busy = false;
  }
  // A tap on the field: another target, or a bit faster, please.
  tap(px, py) {
    if (!this.on) return;
    const r = this.view.cv.getBoundingClientRect(),
      x = px - r.left,
      y = py - r.top;
    if (this.busy) {
      this.fast = 3;
      return;
    }
    let best = null,
      bd = 1e9;
    for (const u of alive(this.B, 1 - this.side)) {
      const [a, b] = this.mid(u.u),
        d = Math.hypot(a - x, (b - y) * 0.8);
      if (d < bd) {
        bd = d;
        best = u;
      }
    }
    if (best && bd < 130 * Math.max(0.7, this.z * 1.4) && this.aim !== best.u) {
      this.aim = best.u;
      audio.pluck();
      this.more = null;
      this.ask();
    }
  }
  key(e) {
    if (!this.on) return false;
    if (this.busy) {
      if (['Space', 'Enter'].includes(e.code)) {
        this.fast = 3;
        return true;
      }
      return false;
    }
    const n = /^(?:Digit|Numpad)([1-4])$/.exec(e.code)?.[1],
      B1 = (s) => this.desk.querySelector(s);
    if (n) {
      const L = this.desk.querySelectorAll('.mp-mv, .mp-op');
      L[n - 1]?.click();
      return true;
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(e.code)) {
      const L = alive(this.B, 1 - this.side);
      if (L.length > 1) {
        const i = L.findIndex((u) => u.u === this.aim),
          d = /Left|Up/.test(e.code) ? -1 : 1;
        this.aim = L[(i + d + L.length) % L.length].u;
        audio.pluck();
        this.more = null;
        this.ask();
      }
      return true;
    }
    const k = {
        KeyF: '.friend',
        KeyS: '.swap',
        KeyI: '.items',
        KeyR: '.run',
        Backspace: this.more ? '.back' : '.undo',
        KeyU: '.undo',
        Escape: this.more ? '.back' : '.none',
      }[e.code],
      b = k && B1(`.mp-sm${k}`);
    if (b) {
      b.click();
      return true;
    }
    return false;
  }

  /* ---------- the picture ---------- */
  frame(now, dt) {
    const v = this.view,
      g = v.g,
      W = v.W,
      H = v.H,
      d = v.d;
    dt *= this.fast;
    this.t += dt;
    const t = this.t;
    this.enter += dt;
    for (const s of this.sleepers.splice(0)) s.at <= t ? s.f() : this.sleepers.push(s);
    if (this.sleepers.length > 9) this.sleepers.sort((a, b) => a.at - b.at);
    const fk = `${this.B.place}|${W}|${this.F}|${d}|${this.night}`;
    if (this.bk !== fk) {
      this.bk = fk;
      this.back = field(this.B.place, W, Math.max(this.F, 10) * 1.04, Math.min(d, 1.5), this.night);
    }
    if (!this.desk.hidden && this.desk.offsetHeight > (this.deskH || 0) + 1) this.layout();
    this.shake = Math.max(0, this.shake - dt * 3);
    const sh = this.shake * 9;
    g.setTransform(d, 0, 0, d, S(t * 70) * sh * d, C(t * 57) * sh * d);
    g.drawImage(this.back, -6, -4, W + 12, this.F * 1.04 + 4);
    if (this.desk.hidden) {
      g.fillStyle = '#fff3ea';
      g.fillRect(-9, this.F, W + 18, H);
      g.fillStyle = INK;
      g.fillRect(-9, this.F, W + 18, 6);
    }
    const list = [],
      hz = this.F * 0.48;
    const many = this.B.crew.filter((c) => c.side === this.side).length,
      sz = many > 2 ? 0.66 : many > 1 ? 0.85 : 1,
      gap = many > 2 ? 27 : 40;
    for (const c of this.B.crew) {
      const mine = c.side === this.side,
        i = this.B.crew.filter((x) => x.side === c.side).indexOf(c),
        x = mine ? Math.max(24, W * (this.tall ? 0.09 : 0.045)) + i * gap : W - W * 0.06 - i * gap,
        y = this.tall && mine ? this.F * (many > 2 ? 0.67 : 0.74) : many > 2 && mine ? hz + 8 + (i % 2) * 6 : hz + 34 + (i % 2) * 14;
      list.push([
        y,
        () => {
          oval(g, x, y, 26, 7, '#0002');
          v.crew.draw(
            g,
            c.seat,
            x,
            y,
            Math.min(1, W / 900 + 0.35) * 0.95 * (mine ? sz : 1),
            t,
            this.B.over === 'won' && c.side === 0 ? 'cheer' : 'idle',
            mine ? 1 : -1,
          );
        },
      ]);
    }
    if (this.B.who && this.B.who !== 'tempestra') {
      const x = W * (this.tall ? 0.88 : 0.945),
        y = hz + 40,
        k = Math.min(1, W / 900 + 0.3) * (['grubb', 'ma', 'krill'].includes(this.B.who) ? 0.85 : 0.75);
      list.push([
        y,
        () => {
          oval(g, x, y, 30, 8, '#0002');
          folk(g, this.B.who, x, y, k, t, this.B.over === 'won' ? 'sad' : 'ok', -1);
        },
      ]);
    }
    for (const [id, u] of this.U) {
      const [x, y] = this.at(id),
        z = this.zoom(u),
        s = u.side === this.side ? 1 : -1;
      u.in += dt * 2.4;
      const a = Math.max(0, Math.min(1, u.in));
      if (u.lunge > 0) u.lunge -= dt * 2.6;
      u.step = (u.step || 0) + ((this.actor === id ? 1 : 0) - (u.step || 0)) * Math.min(1, dt * 11);
      if (u.dash) {
        u.dash.t += dt * 3.6;
        const w = u.dash.t < 0.5 ? ease(u.dash.t * 2) : ease(Math.max(0, 2 - u.dash.t * 2));
        u.px = u.dash.x * w;
        u.py = u.dash.y * w;
        if (u.dash.t >= 1) {
          u.dash = null;
          u.px = u.py = 0;
        }
      } else u.px = (u.lunge > 0 ? S(Math.min(1, u.lunge) * PI) * 24 * s : 0) + (1 - ease(a)) * -s * 130;
      const fwd = u.step * 34 * s;
      u.jolt = Math.max(0, (u.jolt || 0) - dt * 3);
      u.flash = Math.max(0, u.flash - dt * 4);
      if (u.out) u.out = Math.min(1, u.out + dt * 1.8);
      if (u.leave) u.leave = Math.min(1, u.leave + dt * 3);
      u.hop = Math.max(0, (u.hop || 0) - dt * 2.4);
      u.dh += (u.hp - u.dh) * Math.min(1, dt * 7);
      list.push([
        y,
        () => {
          const X = x + u.px + fwd + S(u.jolt * 40) * u.jolt * 9,
            tall = tallOf(u.k) * (SIZE[u.k] || 1) * z,
            Y = y + (u.py || 0) - S(u.hop * PI) * 26,
            al = a * (u.out ? 1 - u.out : 1) * (u.leave ? 1 - u.leave : 1);
          if (al <= 0.01) return;
          g.save();
          g.globalAlpha = al;
          oval(g, X, y + 2, tall * 0.42, tall * 0.1, '#00000030');
          if (this.aim === id && this.asking !== null && !this.busy) {
            g.save();
            g.setLineDash([10, 9]);
            g.lineDashOffset = -t * 26;
            oval(g, X, y + 2, tall * 0.56, tall * 0.17, null, '#fff', 5);
            g.restore();
          }
          if ((this.asking === id && !this.busy) || this.actor === id) glow(g, X, y - tall * 0.35, tall * 0.95, '#fff7c0', 0.75);
          const mood = u.out
            ? 'dizzy'
            : u.won
              ? 'happy'
              : u.stun || u.dizzy
                ? 'dizzy'
                : u.jolt > 0.1
                  ? 'sad'
                  : u.hp / u.max < 0.25
                    ? 'sad'
                    : 'ok';
          if (u.big) glow(g, X, y - tall * 0.5, tall * 1.1, '#ffffff', 0.25);
          {
            const sq = u.jolt * 0.1;
            g.save();
            g.translate(X, Y);
            g.scale(1 + sq, 1 - sq);
            if (u.out) g.rotate(u.out * -0.9);
            pal(g, u.k, 0, 0, z, s, { t: t + id * 0.6, mood, odd: u.odd });
            g.restore();
          }
          if (u.flash > 0.35) {
            g.save();
            g.globalAlpha *= u.flash * 0.7;
            glow(g, X, y - tall * 0.45, tall * 0.7, '#ffffff', 1);
            g.restore();
          }
          if (u.shield > 0) {
            g.save();
            g.globalAlpha *= 0.75;
            oval(g, X, y - tall * 0.45, tall * 0.62, tall * 0.62, '#bfe8ff44', '#e6f7ff', 5);
            g.restore();
          }
          if (u.dodge) {
            g.save();
            g.globalAlpha *= 0.6;
            for (let i = 0; i < 6; i++)
              dot(g, X + C(i + t) * tall * 0.4, y - tall * 0.35 + S(i * 2 + t) * tall * 0.25, tall * 0.19, '#4a3a6a');
            g.restore();
          }
          if (u.guard)
            at(g, X + s * tall * 0.5, y - tall * 0.4, () =>
              shape(g, 'M0-18C8-13 14-12 16-12C16 4 10 14 0 19C-10 14-16 4-16-12C-14-12-8-13 0-18Z', '#8fc4ff', INK, 4),
            );
          if (u.dizzy || u.stun)
            for (let i = 0; i < 3; i++) {
              const w = t * 4 + i * 2.1;
              star(g, X + C(w) * tall * 0.34, y - tall - 2 + S(w) * 9, 9, '#ffe45e', INK);
            }
          if (u.think)
            at(g, X + 34, y - tall - 16, () => {
              rr(g, -26, -20, 52, 30, 14, '#fff', INK, 4);
              for (let i = 0; i < 3; i++) dot(g, -13 + i * 13, -5 + S(t * 9 - i) * 3, 4.5, INK);
            });
          g.restore();
        },
      ]);
      if (a > 0.6 && !u.out && !u.leave) list.push([9e4 + y, () => this.bar(g, u, x, y, z, t)]);
    }
    list.sort((p, q) => p[0] - q[0]);
    for (const q of list) q[1]();
    this.plans(g, t);
    this.fx = this.fx.filter((f) => (f.t += dt) < f.d);
    for (const f of this.fx) f.f(g, f.t / f.d);
    if (this.banner) {
      const b = this.banner;
      b.t += dt;
      if (b.t > b.d) this.banner = null;
      else {
        const u = b.t / b.d,
          s = Math.min(1, b.t * 7) * (u > 0.88 ? (1 - u) / 0.12 : 1),
          y = this.F * (this.tall ? 0.22 : 0.2);
        g.font = `800 34px ${FONT}`;
        let px = 38;
        while (px > 15 && ((g.font = `800 ${px}px ${FONT}`), g.measureText(b.text).width > W - 80)) px -= 2;
        at(
          g,
          W / 2,
          y,
          () => {
            const w = g.measureText(b.text).width / 2 + 34;
            if (b.types) {
              const q = g.createLinearGradient(-w, 0, w, 0);
              q.addColorStop(0, TYPES[b.types[0]].color);
              q.addColorStop(1, TYPES[b.types[1]].color);
              poly(g, [-w - 16, -34, w + 4, -38, w + 16, 32, -w - 4, 38], q, INK, 6);
            } else rr(g, -w, -34, w * 2, 66, 22, b.pirate ? '#3a2a50' : '#fff8f0', INK, 5);
            g.font = `800 ${px}px ${FONT}`;
            words(g, b.text, 0, px * 0.34 - 2, px, b.types || b.pirate ? '#fff' : '#6b2d73', b.types || b.pirate);
            if (b.types) {
              badge(g, b.types[0], -w - 14, 0, 23);
              badge(g, b.types[1], w + 14, 0, 23);
            }
          },
          b.types ? -0.03 : 0,
          Math.max(0.01, s),
        );
      }
    }
    if (this.enter < 0.5) {
      const u = 1 - this.enter / 0.5;
      g.setTransform(d, 0, 0, d, 0, 0);
      g.fillStyle = INK;
      for (let i = 0; i < 7; i++) g.fillRect(0, (H / 7) * i, W * (i % 2 ? ease(u) : 1) * (i % 2 ? 1 : ease(u)), H / 7 + 1);
    }
    if (now < 0) void now;
  }
  // Name, health, and whatever else is going on with it.
  bar(g, u, x, y, z, t) {
    const mine = u.owner === this.seat() && u.side === this.side,
      big = Math.min(1.05, Math.max(0.68, z * 1.15)),
      w = (u.big ? 190 : 126) * big,
      top = Math.max(34, y - tallOf(u.k) * (SIZE[u.k] || 1) * z - 20 * big),
      X = Math.max(w / 2 + 26, Math.min(this.view.W - w / 2 - 10, x));
    rr(g, X - w / 2, top - 6, w, 13 * big, 7, '#2a1838', INK, 5);
    const f = Math.max(0, u.dh / u.max);
    if (f > 0.01) rr(g, X - w / 2 + 1, top - 5, (w - 2) * f, 13 * big - 2, 6, f > 0.5 ? '#6fd47a' : f > 0.22 ? '#ffc93d' : '#f0544e');
    // a long name takes two lines
    const L = lines2(u.name),
      px = Math.min(16, (L.length > 1 ? 185 : 150) / Math.max(...L.map((s) => s.length))) * big;
    L.forEach((s, i) => words(g, s, X - w / 2 + 16 * big, top - 13 * big - (L.length - 1 - i) * px * 1.05, px, '#fff', 1, 'left'));
    words(g, String(u.lv), X + w / 2, top - 13 * big, 14 * big, '#ffe9a8', 1, 'right');
    badge(g, u.t, X - w / 2 - 6, top - 6 * big, 15 * big);
    if (mine)
      for (let i = 0; i < FIZZ; i++)
        dot(g, X - w / 2 + 14 * big + i * 14 * big, top + 17 * big, 5.2 * big, i < u.fz ? '#8fe0ff' : '#2a183855', INK, 2.4);
    const tags = [];
    for (const [k, c] of [
      ['stun', '#ffe45e'],
      ['dizzy', '#ffc9ec'],
      ['ache', '#c9f08a'],
      ['weak', '#ff9fd0'],
      ['taunt', '#ffb08a'],
      ['shield', '#cfeaff'],
      ['dodge', '#c9b8f0'],
    ])
      if (u[k]) tags.push([STATE[k][0], c]);
    for (const [k, c] of [
      ['atk', '#ffb48f'],
      ['def', '#b4ceff'],
      ['spd', '#b8f0b0'],
    ])
      if (u.up?.[k]) tags.push([`${u.up[k] > 0 ? '+' : '-'} ${STATE[k][0]}`, c]);
    let ty = top + (mine ? 29 : 15) * big;
    for (const [text, c] of tags.slice(0, 3)) {
      const px = Math.max(11, 12.5 * big);
      g.font = `700 ${px}px Andika, sans-serif`;
      const tw = g.measureText(text).width + 12;
      rr(g, X + w / 2 - tw, ty, tw, px + 6, 6, c, INK, 2.2);
      g.fillStyle = INK;
      g.textAlign = 'center';
      g.fillText(text, X + w / 2 - tw / 2, ty + px + 0.5);
      ty += px + 8;
    }
    if (u.mark) {
      g.save();
      g.globalAlpha = 0.8 + S(t * 6) * 0.2;
      badge(g, u.mark.t, X + w / 2 + 13 * big, top, 11 * big);
      g.restore();
    }
  }
  // What everybody has picked so far.
  plans(g, t) {
    if (this.busy) return;
    for (const [id, u] of this.U) {
      if (u.side !== this.side || u.out) continue;
      const p = this.picks[id],
        [x, y] = this.at(id),
        tall = tallOf(u.k) * (SIZE[u.k] || 1) * this.zoom(u),
        X = x + tall * 0.42,
        Y = y - tall * 0.2;
      if (!p) {
        if (u.owner !== this.seat())
          at(
            g,
            X,
            Y,
            () => {
              rr(g, -22, -16, 44, 28, 13, '#ffffffe0', INK, 3.5);
              for (let i = 0; i < 3; i++) dot(g, -10 + i * 10, -2 + S(t * 5 - i) * 2, 3.4, INK);
            },
            0,
            0.8,
          );
        continue;
      }
      if (p.a === 'move') {
        const m = MOVES[p.m];
        if (m.p && m.to === 'one') {
          const b = this.U.get(p.to);
          if (b) {
            const [bx, by] = this.mid(p.to);
            g.save();
            g.globalAlpha = 0.7;
            g.setLineDash([3, 13]);
            g.lineDashOffset = -t * 40;
            seg(g, X + 14, Y, bx - 26 * Math.sign(bx - X), by, TYPES[m.type]?.color || '#fff', 6);
            g.restore();
          }
        }
        m.type ? badge(g, m.type, X, Y, 17) : dot(g, X, Y, 15, '#fff', INK, 4);
      } else {
        dot(g, X, Y, 18, '#fff', INK, 4);
        at(g, X, Y, () => (p.a === 'friend' ? ICON.hand(g) : p.a === 'item' ? snack(g, p.item) : ICON.trade(g)), 0, 0.7);
      }
    }
  }
}
/* ---------- bits ---------- */
export const fizz = (n) =>
  h(
    'span',
    { class: 'mp-fizz', 'aria-label': `${n} fizz` },
    Array.from({ length: FIZZ }, (_, i) => h('i', { class: i < n ? 'on' : '' })),
  );
const lines2 = (s) => {
  if (s.length < 15) return [s];
  const mid = s.length / 2,
    gaps = [...s.matchAll(/ /g)].map((m) => m.index).sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid)),
    at = gaps.length && Math.abs(gaps[0] - mid) < 7 ? gaps[0] : Math.ceil(mid);
  return [s.slice(0, at).trim(), s.slice(at).trim()];
};
export function words(g, text, x, y, px, c = '#fff', edge = 1, align = 'center') {
  g.font = `800 ${px}px ${FONT}`;
  g.textAlign = align;
  if (edge) {
    g.lineJoin = 'round';
    g.lineWidth = Math.max(3, px * 0.24);
    g.strokeStyle = INK;
    g.strokeText(text, x, y);
  }
  g.fillStyle = c;
  g.fillText(text, x, y);
}
const plate = (g, text, x, y, type, px) => {
  g.font = `800 ${px}px ${FONT}`;
  const w = g.measureText(text).width / 2 + 24,
    c = TYPES[type]?.color || '#fff';
  rr(g, x - w, y - 19, w * 2, 38, 15, c, INK, 5);
  words(g, text, x + (type ? 9 : 0), y + px * 0.34, px, type ? '#fff' : INK, type ? 1 : 0);
  if (type) badge(g, type, x - w + 3, y, 17);
};
export const snack = (g, k) => {
  if (k === 'tea') {
    rr(g, -4, -20, 5, 14, 2, '#ff8fb8', INK, 2.5);
    shape(g, 'M-13-9H13L10 16H-10Z', '#e8b27a', INK, 3.5);
    shape(g, 'M-12-1H12L10 16H-10Z', '#c9834a');
    for (const [x, y] of [
      [-6, 11],
      [0, 12],
      [6, 11],
      [-3, 7],
      [4, 7],
    ])
      dot(g, x, y, 2.3, '#3a2030');
    rr(g, -15, -12, 30, 6, 3, '#fff', INK, 3);
    shape(g, 'M0-2V8M-5 3H5', null, '#fff', 3.6);
  } else if (k === 'pop') {
    shape(g, 'M-5-19H5V-11C12-7 12-3 12 2V13C12 17 9 18 6 18H-6C-9 18-12 17-12 13V2C-12-3-12-7-5-11Z', '#5fcdf5', INK, 3.5);
    rr(g, -6, -21, 12, 5, 2, '#f0544e', INK, 3);
    for (const [x, y, r] of [
      [-5, 10, 2.6],
      [4, 5, 2],
      [-2, 0, 1.8],
      [6, 12, 1.7],
    ])
      dot(g, x, y, r, '#fff');
  } else if (k === 'chip') {
    shape(g, 'M-14-17L-10-20L-5-17L0-20L5-17L10-20L14-17L12 17L7 19L0 17L-7 19L-12 17Z', '#58a843', INK, 3.5);
    oval(g, 0, 0, 9.5, 7.5, '#fff3d0', INK, 2.5);
    at(g, 0, 0, () => shape(g, 'M-7 1C-5-6 5-6 7 1C4 5-4 5-7 1Z', '#8fc46a', INK, 2), -0.3);
  } else if (k === 'honey') {
    shape(g, 'M-12-9C-18-2-17 12-11 17H11C17 12 18-2 12-9Z', '#ffb52e', INK, 3.5);
    rr(g, -12, -16, 24, 8, 3, '#fff3d0', INK, 3.5);
    shape(g, 'M-12-8H12V-3C8 5 6-1 3-1C0 3-2 6-5 0C-8 3-12 0-12-3Z', '#ffe08a');
    rr(g, -8, 3, 16, 9, 2, '#fff8e8', INK, 2);
    shape(g, 'M-4 7.500H4', null, '#c98f00', 2.5);
  } else if (k === 'shrimp') {
    shape(g, 'M12-14C-6-20-20-6-15 8C-11 18 5 18 11 11C5 10 0 7-1 1C-2-5 5-8 13-5Z', '#ffd21f', INK, 3.5);
    for (const [a, b, c, d] of [
      [-14, -4, -4, -2],
      [-14, 5, -2, 3],
      [-7, 14, 2, 8],
    ])
      seg(g, a, b, c, d, '#d99a00', 2.6);
    dot(g, 8, -10, 2.2, INK);
    shape(g, 'M12-14C16-20 20-20 22-16M9 11L18 9L15 17Z', '#ffd21f', INK, 2.5);
    star(g, -16, -14, 5, '#fff', INK, 4, 0.35);
  } else if (k === 'chili') {
    shape(g, 'M-9-9C-1-13 9-9 9 1C9 11 1 17-13 16C-5 12-3 7-6 1C-8-3-11-5-9-9Z', '#e8304a', INK, 3.5);
    shape(g, 'M-2-10C-4-14-2-18 4-18', null, '#4c9a56', 5);
    seg(g, 2, -4, 4, 3, '#ff9f9a', 3);
  } else if (k === 'cake') {
    poly(g, [-16, -2, 14, -10, 16, -2, 16, 13, -16, 13], '#ffe0b0', INK, 3.5);
    poly(g, [-16, -2, 14, -10, 16, -2], '#ff9fc8', INK, 3);
    seg(g, -14, 6, 15, 6, '#ff7fb0', 4);
    dot(g, 5, -13, 4.5, '#e8304a', INK, 3);
  } else if (k === 'jar') {
    shape(g, 'M-12-9C-18-2-17 12-11 17H11C17 12 18-2 12-9Z', '#ffb52e', INK, 3.5);
    rr(g, -13, -16, 26, 8, 2, '#c94a78', INK, 3.5);
    rr(g, -9, -2, 18, 14, 2, '#fff8e8', INK, 2);
    for (let i = 0; i < 5; i++) dot(g, Math.cos(i * 1.257) * 3.6, 5 + Math.sin(i * 1.257) * 3.6, 2.6, '#ff9fc8');
    dot(g, 0, 5, 2.2, '#ffd21f');
  } else if (k === 'nugget') {
    poly(g, [-16, 5, -11, -9, 0, -16, 12, -10, 17, 3, 11, 14, -6, 16], '#ffc93d', INK, 3.5);
    for (const [a, b, c, d] of [
      [-11, -9, -2, -2],
      [0, -16, -2, -2],
      [-2, -2, 8, 1],
      [8, 1, 12, -10],
      [8, 1, 11, 14],
      [-2, -2, -6, 16],
    ])
      seg(g, a, b, c, d, '#d9961a', 2);
    star(g, 9, -9, 5, '#fff', null, 4, 0.35);
  } else if (k === 'cone') {
    poly(g, [-13, -8, 13, -8, 0, 18], '#e0a55c', INK, 3.5);
    for (const [a, b, c, d] of [
      [-8, -6, 3, 11],
      [0, -6, 6, 5],
      [8, -6, -3, 11],
      [0, -6, -6, 5],
    ])
      seg(g, a, b, c, d, '#a8703a', 2);
    rr(g, -16, -14, 32, 8, 3.5, '#e0a55c', INK, 3.5);
  } else if (k === 'ticket') {
    shape(g, 'M-17-10H17V-4A4 4 0 0 0 17 4V10H-17V4A4 4 0 0 0-17-4Z', '#ffd23f', INK, 3.5);
    star(g, 0, 0, 7, '#e8304a', INK, 5, 0.5);
  } else {
    dot(g, 0, 0, 16, '#6fd8b0', INK, 3.5);
    dot(g, 0, 0, 11, null, '#2f8f70', 2.5);
    dot(g, 0, -2, 6, '#1f3f38');
    rr(g, -3.5, 2, 7, 5, 1, '#1f3f38');
    for (const x of [-2.4, 2.4]) dot(g, x, -2, 1.5, '#6fd8b0');
  }
};
export function snackEl(k, px = 48) {
  // what comes by ship looks the way it does over there
  if (TREASURE[k]) return pic(k, px);
  const c = document.createElement('canvas'),
    d = Math.min(2, globalThis.devicePixelRatio || 1);
  c.width = c.height = px * d;
  c.style.width = c.style.height = `${px}px`;
  const g = c.getContext('2d');
  g.scale((px * d) / 40, (px * d) / 40);
  g.translate(20, 20);
  k ? snack(g, k) : ICON.hand(g);
  return c;
}
const line = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// How each type flies through the water.
const SHOT = {
  spark: (g, a, b, u, z, t) => {
    const P = [a[0], a[1]];
    for (let i = 1; i < 9; i++) {
      const [x, y] = line(a, b, i / 8),
        k = i < 8 ? S(i * 91 + Math.floor(t * 30) * 7) * 20 * z : 0;
      P.push(x + k * 0.4, y + k);
    }
    poly(g, P, null, INK, 13 * z, true);
    poly(g, P, null, '#ffe45e', 7 * z, true);
    poly(g, P, null, '#fff', 2.5 * z, true);
    void u;
  },
  current: (g, a, b, u, z) => {
    for (let i = 0; i < 9; i++) {
      const v = u * 1.4 - i * 0.05;
      if (v < 0 || v > 1) continue;
      const [x, y] = line(a, b, v);
      dot(g, x, y - S(v * PI) * 46 * z + S(i * 3) * 9 * z, (11 - i * 0.7) * z, i % 2 ? '#bff0ff' : '#3f9df0', INK, 3);
    }
  },
  shell: (g, a, b, u, z) => {
    const [x, y] = line(a, b, u);
    at(
      g,
      x,
      y - S(u * PI) * 80 * z,
      () => {
        shape(g, 'M-16 6L-14-10L-2-17L13-12L17 4L6 16L-8 15Z', '#b89a7a', INK, 4);
      },
      u * 9,
      1.25 * z,
    );
  },
  ink: (g, a, b, u, z) => {
    for (let i = 0; i < 6; i++) {
      const v = Math.max(0, Math.min(1, u * 1.25 - i * 0.05)),
        [x, y] = line(a, b, v);
      dot(g, x + S(i * 5) * 12 * z, y - S(v * PI) * 26 * z + C(i * 4) * 12 * z, (15 - i) * z, i % 2 ? '#7a5fc0' : '#3a2a6a');
    }
  },
  kelp: (g, a, b, u, z) => {
    for (let i = -2; i < 3; i++) {
      const H = 120 * z * S(Math.min(1, u * 1.1) * PI * 0.62),
        x = b[0] + i * 19 * z,
        y = b[1] + 46 * z;
      shape(g, P2(`M${x} ${y}C${x - 24 * z} ${y - H * 0.4} ${x + 26 * z} ${y - H * 0.6} ${x + i * 3} ${y - H}`), null, INK, 14 * z);
      shape(
        g,
        P2(`M${x} ${y}C${x - 24 * z} ${y - H * 0.4} ${x + 26 * z} ${y - H * 0.6} ${x + i * 3} ${y - H}`),
        null,
        i % 2 ? '#58b947' : '#3f9a3a',
        7 * z,
      );
    }
  },
  glow: (g, a, b, u, z) => {
    const e = line(a, b, Math.min(1, u * 1.8));
    g.save();
    g.globalAlpha = 1 - u * 0.5;
    seg(g, ...a, ...e, '#ff8fc8', 24 * z);
    seg(g, ...a, ...e, '#ffe0f2', 13 * z);
    seg(g, ...a, ...e, '#fff', 5 * z);
    g.restore();
    for (let i = 0; i < 4; i++) {
      const [x, y] = line(a, b, (u + i * 0.25) % 1);
      star(g, x, y + S(i * 7 + u * 9) * 16 * z, 9 * z, '#fff', INK, 4, 0.35);
    }
  },
};
