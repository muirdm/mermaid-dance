// Trading with friends, without the screen: who is where, what lies on the table, and when it changes hands. The screen is in table.js.
// Nothing changes hands before both have said yes to exactly the same deal. The party only connects everybody with the host, so she passes the messages on.
import { GOODS, RARE, PORTS, itemOf } from './world.js';
import { usedOf, holdOf, take, add, licences } from './captain.js';
export const clean = (o, far) => {
  // whatever comes in from outside has to make sense
  const g = {};
  for (const k in o?.g || {}) if (((GOODS[k] && !far) || RARE[k]) && Number.isInteger(o.g[k]) && o.g[k] > 0 && o.g[k] <= 400) g[k] = o.g[k];
  return { g, coins: Number.isInteger(o?.coins) && o.coins > 0 ? Math.min(o.coins, 1e6) : 0 };
};
export const empty = (o) => !o.coins && !Object.keys(o.g).length,
  mark = (a, b) => JSON.stringify([Object.entries(a.g).sort(), a.coins, Object.entries(b.g).sort(), b.coins]);
export class Deal {
  constructor(o) {
    this.o = o;
    this.who = new Map(); // seat: what we know about her
    this.deal = null;
  }
  get P() {
    return this.o.P();
  }
  get seat() {
    return this.P.seat;
  }
  send(to, m) {
    const x = { t: 'tw', ...m, from: this.seat, to };
    if (!this.P.link) return;
    if (this.P.host) {
      if (to === null) this.P.link.all(x);
      else this.P.link.to(to, x);
    } else this.P.link.send(x);
  }
  name(s) {
    return this.P.link?.crew.find((c) => c.seat === s)?.name || 'Your friend';
  }
  look(s) {
    return this.P.link?.crew.find((c) => c.seat === s)?.look || {};
  }
  // Tell everybody where she is.
  hello(again) {
    if (this.P.on && this.o.c()) this.send(null, { k: 'hi', s: this.o.at(), again: again ? 1 : 0, knows: licences(this.o.c()) });
  }
  others() {
    if (!this.P.on) return [];
    return [...this.who]
      .filter(([s]) => s !== this.seat && this.P.link?.crew.some((c) => c.seat === s))
      .map(([s, x]) => ({ seat: s, name: this.name(s), ...x }));
  }
  gone(s) {
    this.who.delete(s);
    this.o.moved();
    if (this.deal?.with === s) this.stop(`${this.name(s)} is gone.`);
  }
  clear() {
    this.who.clear();
    if (this.deal) this.stop();
  }
  got(from, m) {
    if (m?.t !== 'tw') return;
    if (this.P.host) {
      m = { ...m, from }; // nobody can speak for somebody else
      if (m.to === null) {
        for (const c of this.P.link.crew) if (c.seat !== from && c.seat !== this.seat) this.P.link.to(c.seat, m);
      } else if (m.to !== this.seat) return void this.P.link.to(m.to, m);
    }
    const s = m.from;
    if (s === this.seat) return;
    if (m.k === 'hi') {
      const x = m.s || {};
      this.who.set(s, {
        at: PORTS[x.at] ? x.at : null,
        day: +x.day || 0,
        sea: !!x.sea,
        boat: String(x.boat || '').slice(0, 20),
        n: Math.max(0, Math.min(3, x.n | 0)),
        home: PORTS[x.home] ? x.home : null,
        knows: (Array.isArray(m.knows) ? m.knows : []).filter((g) => RARE[g]),
      });
      if (!m.again) this.hello(true);
      if (this.lobbied) this.lobby();
      this.o.moved();
      return;
    }
    if (m.k === 'ask') {
      if (!this.o.free() || this.deal) return this.send(s, { k: 'busy' });
      return this.asks(s);
    }
    if (m.k === 'busy') {
      this.asked = null;
      return this.o.toast(`${this.name(s)} is busy right now.`, 3000);
    }
    if (m.k === 'yes' && this.asked === s) return this.start(s);
    const D = this.deal;
    if (!D || D.with !== s) return;
    if (m.k === 'put') {
      D.his = clean(m.o, D.far);
      D.ok = D.hisOk = null;
      this.o.pop?.();
      return this.draw();
    }
    if (m.k === 'ok') {
      D.hisOk = String(m.mark);
      if (this.settle()) return;
      return this.draw();
    }
    if (m.k === 'off') this.stop(`${this.name(s)} has left the table.`);
  }
  start(s) {
    this.asked = null;
    this.lobbied = false;
    // In the same harbor, anything goes. Otherwise a gull has to carry it.
    this.deal = {
      with: s,
      far: this.who.get(s)?.at !== this.o.c().at,
      mine: { g: {}, coins: 0 },
      his: { g: {}, coins: 0 },
      ok: null,
      hisOk: null,
    };
    this.draw();
  }
  stop(why) {
    if (!this.deal) return;
    this.deal = null;
    this.o.hide();
    if (why) this.o.toast(why, 3000);
  }
  put(fn) {
    const D = this.deal;
    fn(D.mine);
    D.ok = D.hisOk = null;
    this.o.pop?.();
    this.send(D.with, { k: 'put', o: D.mine });
    this.draw();
  }
  // Does it all fit into her hold?
  fits() {
    const c = this.o.c(),
      { mine, his } = this.deal,
      n = (o) => Object.entries(o.g).reduce((s, [g, k]) => s + (RARE[g] ? 0 : k), 0);
    return usedOf(c) - n(mine) + n(his) <= holdOf(c) || n(his) <= n(mine);
  }
  settle() {
    const D = this.deal,
      c = this.o.c(),
      a = mark(D.mine, D.his),
      b = mark(D.his, D.mine);
    if (D.ok !== a || D.hisOk !== b) return false;
    let paid = D.mine.coins;
    for (const [g, n] of Object.entries(D.mine.g)) {
      paid += (c.goods[g].paid / c.goods[g].n) * n;
      take(c, g, n);
    }
    paid = Math.max(0, paid - D.his.coins);
    const all = Object.entries(D.his.g).reduce((s, [g, n]) => s + itemOf(g).base * n, 0) || 1;
    for (const [g, n] of Object.entries(D.his.g)) add(c, g, n, (paid * itemOf(g).base * n) / all);
    c.coins += D.his.coins - D.mine.coins;
    c.trip.other += D.his.coins - D.mine.coins;
    c.trades++;
    const who = this.name(D.with);
    this.deal = null;
    this.o.changed();
    this.shook(who);
    return true;
  }
  // What the screen does with it.
  asks() {}
  lobby() {}
  draw() {}
  shook() {}
}
