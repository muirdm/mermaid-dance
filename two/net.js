// Two computers, one room. Whoever invited the other one runs it, and what she says is true.
// The guest does not wait for that: her own steps count on her screen at once. Every time she hears how things really stand, she takes that, and does whatever she has done since then once more on top of it.
import { World, NONE, T } from './sim.js';
const KEYS = ['l', 'r', 'u', 'd', 'jump', 'act'];
export const pack = (i) => KEYS.reduce((b, k, n) => b | (i[k] ? 1 << n : 0), 0),
  unpack = (b, ink) => {
    const i = {};
    KEYS.forEach((k, n) => (i[k] = (b >> n) & 1));
    if (ink) i.ink = ink;
    return i;
  };
const round = (k, v) => (typeof v === 'number' ? (Number.isFinite(v) ? Math.round(v * 100) / 100 : 0) : v),
  text = (v) => JSON.stringify(v === undefined ? null : v, round),
  LISTS = ['p', 'o'];
const inky = (l) => (Array.isArray(l) && l.length >= 4 && l.length <= 800 && l.every((v) => Number.isFinite(v)) ? l : null);

export class Host {
  constructor(L, me, S = null) {
    this.w = new World(L, S);
    this.L = L;
    this.me = me;
    this.q = [];
    this.last = 0;
    this.ack = 0;
    this.low = 9;
    this.count = 0;
    this.sent = {};
    this.news = [];
    this.mine = 0;
  }
  // Everything the guest pressed, one after the other.
  take(m) {
    if (!Array.isArray(m.b) || m.b.length > 60) return;
    m.b.forEach((b, i) => {
      const s = (m.s | 0) + i;
      if (s <= (this.q.at(-1)?.s ?? this.ack)) return;
      this.q.push({ s, b: b & 63, ink: inky(m.k?.[i]) });
    });
    if (this.q.length > 90) this.q.splice(0, this.q.length - 90);
  }
  next() {
    this.count++;
    this.low = Math.min(this.low, this.q.length);
    let ink = null,
      extra = 0;
    if (this.count % 30 === 0) {
      if (this.low > 2) extra = Math.min(3, this.low - 2);
      this.low = 99;
    }
    if (this.q.length > 24) extra = 3;
    if (!this.q.length) return unpack(this.last);
    let b = 0;
    for (let n = 0; n <= extra && this.q.length; n++) {
      const x = this.q.shift();
      b = n ? b | x.b : x.b;
      ink = x.ink || ink;
      this.last = x.b;
      this.ack = x.s;
    }
    return unpack(b, ink);
  }
  tick(mine) {
    const I = [];
    I[this.me] = mine;
    I[1 - this.me] = this.next();
    this.mine = pack(mine);
    this.w.step(I);
    const ev = this.w.ev;
    this.w.ev = [];
    this.news.push(...ev);
    return ev;
  }
  // Only what is different from last time.
  snapshot(full = false) {
    if (full) this.sent = {};
    const S = this.w.S,
      d = {},
      gone = [];
    for (const k in S) {
      if (LISTS.includes(k)) {
        S[k].forEach((v, i) => {
          const t = text(v),
            n = `${k}.${i}`;
          if (this.sent[n] !== t) {
            this.sent[n] = t;
            (d[k] ||= {})[i] = JSON.parse(t);
          }
        });
        continue;
      }
      if (k === 'x') {
        for (const s in S.x) {
          const t = text(S.x[s]);
          if (this.sent['x.' + s] !== t) {
            this.sent['x.' + s] = t;
            (d.x ||= {})[s] = JSON.parse(t);
          }
        }
        continue;
      }
      const t = text(S[k]);
      if (this.sent[k] !== t) {
        this.sent[k] = t;
        d[k] = JSON.parse(t);
      }
    }
    for (const k in this.sent)
      if (!k.includes('.') && !(k in S)) {
        gone.push(k);
        delete this.sent[k];
      }
    const m = { a: this.ack, h: this.mine, d };
    if (gone.length) m.g = gone;
    if (full) m.f = 1;
    if (this.news.length) m.e = JSON.parse(text(this.news));
    this.news = [];
    return m;
  }
}
export class Guest {
  constructor(L, me) {
    this.w = new World(L);
    this.L = L;
    this.me = me;
    this.base = structuredClone(this.w.S);
    this.s = 0;
    this.todo = [];
    this.out = [];
    this.theirs = 0;
    this.off = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
    this.heard = false;
    this.ev = [];
  }
  tick(mine) {
    const b = pack(mine),
      x = { s: ++this.s, b, ink: mine.ink };
    this.todo.push(x);
    this.out.push(x);
    if (this.todo.length > 150) this.todo.shift();
    if (!this.heard) return [];
    const I = [];
    I[this.me] = mine;
    I[1 - this.me] = unpack(this.theirs);
    this.w.step(I);
    const ev = this.w.ev.filter((e) => e.by === this.me);
    this.w.ev = [];
    for (const o of this.off) {
      o.x *= 0.84;
      o.y *= 0.84;
      if (Math.abs(o.x) + Math.abs(o.y) < 0.3) o.x = o.y = 0;
    }
    const e2 = this.ev;
    this.ev = [];
    return [...ev, ...e2];
  }
  // What there is to send.
  flush() {
    if (!this.out.length) return null;
    const m = { s: this.out[0].s, b: this.out.map((x) => x.b) },
      k = {};
    this.out.forEach((x, i) => {
      if (x.ink) (m.k = k)[i] = x.ink;
    });
    this.out = [];
    return m;
  }
  take(m) {
    if (!m.d || (!this.heard && !m.f)) return;
    const B = this.base;
    for (const k in m.d) {
      if (LISTS.includes(k)) for (const i in m.d[k]) B[k][i] = m.d[k][i];
      else if (k === 'x') Object.assign(B.x, m.d.x);
      else B[k] = m.d[k];
    }
    for (const k of m.g || []) delete B[k];
    this.heard = true;
    this.theirs = m.h & 63;
    this.todo = this.todo.filter((x) => x.s > m.a);
    this.ev.push(...(m.e || []).filter((e) => e.by !== this.me));
    const was = this.w.S.p.map((p, i) => [p.x + this.off[i].x, p.y + this.off[i].y, p.out]),
      w = new World(this.L, structuredClone(B));
    w.quiet = true;
    for (const x of this.todo) {
      const I = [];
      I[this.me] = unpack(x.b, x.ink);
      I[1 - this.me] = unpack(this.theirs);
      w.step(I);
    }
    w.quiet = false;
    w.ev = [];
    this.w = w;
    w.S.p.forEach((p, i) => {
      const dx = was[i][0] - p.x,
        dy = was[i][1] - p.y;
      this.off[i] = Math.hypot(dx, dy) < T * 3.2 ? { x: dx, y: dy } : { x: 0, y: 0 };
    });
  }
}
void NONE;
