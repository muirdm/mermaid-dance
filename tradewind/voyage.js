// A trip from one harbor to another, day by day. It says when something happens, and waits until that is settled.
import { PORTS, GOODS, yearDay } from './world.js';
import { route, track, along, days, miles, CANALS } from './route.js';
import { pace, wrap } from './wind.js';
import { SHIPS, LEMONS } from './ship.js';
import {
  bestOf,
  handsOf,
  hullOf,
  eats,
  pass,
  rot,
  whole,
  account,
  payday,
  look,
  deliver,
  stale,
  owe,
  gunsOf,
  take,
  shipOf,
  wellFor,
} from './captain.js';
import { aid, helper, POWERS } from './reef.js';
import { EVENTS, gift } from './events.js';
import { dice } from './dice.js';

const RADS = Math.PI / 180;
export const tollOf = (c, canal) => (canal ? CANALS[canal].toll * [16, 30, 52, 90][c.ship] : 0);
// What the trip will probably be like. stops: places she wants to pass on the way.
export function plan(c, to, stops = [], canal = null, wise = false) {
  const P = route([PORTS[c.at].at, ...stops, PORTS[to].at], canal, wise ? { day: yearDay(c.day), best: bestOf(c) } : null);
  if (!P) return null;
  const T = track(P),
    d = days(T, yearDay(c.day), bestOf(c));
  return {
    to,
    stops,
    canal,
    wise,
    T,
    miles: Math.round(T.at(-1).d),
    days: d,
    from: Math.max(1, Math.round(d * 0.92)),
    till: Math.max(2, Math.ceil(d * 1.22 + 1)),
    toll: tollOf(c, canal),
  };
}
// Where pirates like to be. [longitude, latitude, how far around in degrees, how many, the name of the place]
export const DEN = [
  [-72, 16, 11, 1, 'the Caribbean'],
  [8, 38, 13, 0.7, 'the Mediterranean'],
  [50, 13, 9, 1, 'the Gulf of Aden'],
  [102, 3, 7, 1.1, 'the Strait of Malacca'],
  [115, 14, 9, 0.8, 'the South China Sea'],
  [46, -14, 8, 0.8, 'the waters around Madagascar'],
  [2, 2, 8, 0.7, 'the Gulf of Guinea'],
  [-81, -4, 8, 0.6, 'the coast of Peru'],
];
export const danger = (x, y) => {
  let k = 0.1,
    name = 'the open sea';
  for (const [a, b, r, n, q] of DEN) {
    const d = Math.hypot(wrap(x - a) * Math.cos(b * RADS), y - b);
    if (d < r && n * (1.3 - d / r) > k) [k, name] = [n * (1.3 - d / r), q];
  }
  return { k: Math.min(1, k), name };
};
const BOATS = [
  'The Bargain Bin',
  'The Rusty Coupon',
  'Two for One',
  'The Final Offer',
  'The Clearance',
  'The Loose Change',
  'Buyer Beware',
];
export class Voyage {
  constructor(c, p, seed) {
    this.c = c;
    Object.assign(this, { to: p.to, T: p.T, canal: p.canal, long: p.T.at(-1).d, hope: p.days });
    this.r = dice(seed ?? (Math.random() * 1e9) | 0);
    this.d = 0;
    this.out = 0;
    this.held = 0; // days that she has to stand still
    this.next = 3 + this.r() * 6;
    this.gust = 1;
    this.event = null;
    this.over = false;
    this.log = [];
    this.had = [];
    this.kn = 0;
    c.from = c.at;
    c.sea = { to: p.to };
    if (p.toll) {
      c.coins -= p.toll;
      c.trip.other -= p.toll;
      owe(c);
    }
  }
  get at() {
    return along(this.T, this.d);
  }
  world() {
    const a = this.at;
    return { c: this.c, v: this, lat: a.y, lon: wrap(a.x), day: yearDay(this.c.day), out: this.out, hands: handsOf(this.c), r: this.r };
  }
  step(dt) {
    if (this.over || this.event) return;
    const c = this.c,
      hands = handsOf(c);
    this.out += dt;
    pass(c, dt);
    // the wind is never quite as promised
    if (Math.floor(this.out / 3) !== Math.floor((this.out - dt) / 3)) this.gust = 0.78 + this.r() * 0.42;
    if (this.held > 0) this.held -= dt;
    else {
      const a = this.at;
      this.kn = Math.max(
        aid(c, 'calm') ? 1 + aid(c, 'calm') : 0,
        pace(a.x, a.y, a.dx * Math.cos(a.y * RADS), a.dy, yearDay(c.day), bestOf(c)) * this.gust,
      );
      this.d += this.kn * 24 * dt;
    }
    c.stores.food = Math.max(0, c.stores.food - eats(c) * dt);
    if (c.parts.garden) c.bare = Math.max(0, c.bare - dt * 3);
    else if (c.stores.fruit > 0) {
      c.stores.fruit = Math.max(0, c.stores.fruit - (hands / LEMONS) * dt * (c.parts.icebox ? 0.85 : 1));
      c.bare = Math.max(0, c.bare - dt * 3);
    } else c.bare += dt;
    const doc = c.crew.includes('doctor');
    if (c.bare > wellFor(c)) c.sick = Math.min(hands, c.sick + dt / (doc ? 9 : 6));
    else if (c.stores.food <= 0) c.sick = Math.min(hands, c.sick + dt / 5);
    else c.sick = Math.max(0, c.sick - dt * (doc ? 0.24 : 0.08) * (1 + aid(c, 'heal')));
    c.hull = Math.max(0, c.hull - (0.13 * dt * (hullOf(c) / 60) * (c.parts.copper ? 0.5 : 1)) / (1 + aid(c, 'hull')));
    if (c.crew.includes('carpenter')) c.hull = Math.min(hullOf(c), c.hull + 0.3 * dt * (hullOf(c) / 60));
    for (const g in c.goods) if (GOODS[g]?.rots) rot(c, g, dt);
    if (this.d >= this.long) return this.land();
    if (c.hull < 2) return this.wreck();
    if (c.bare > wellFor(c) && !this.told) {
      this.told = true;
      return this.happen('scurvy');
    }
    if (c.stores.food <= 0 && this.out > (this.ate || -9) + 8) {
      this.ate = this.out;
      return this.happen('hungry');
    }
    if (this.out >= this.next && this.long - this.d > 90) {
      this.next = this.out + 6 + this.r() * 8;
      const a = this.at,
        risk = danger(wrap(a.x), a.y),
        rich = (Object.keys(c.goods).length ? 1 : 0.5) * (aid(c, 'price') ? 1.4 : 1);
      if (this.d > 200 && !this.robbed && this.r() < 0.34 * risk.k * rich * (c.day < 25 ? 0 : 1)) return this.pirates(risk.name);
      this.chance();
    }
  }
  chance() {
    const x = this.world(),
      L = Object.entries(EVENTS)
        .filter(([k, e]) => !this.had.slice(-5).includes(k) && !(e.once && this.c.told.includes(k)))
        .map(([k, e]) => [k, e.w(x)])
        .filter((q) => q[1] > 0);
    let n = L.reduce((s, q) => s + q[1], 0) * this.r();
    for (const [k, v] of L) if ((n -= v) <= 0) return this.happen(k);
  }
  happen(k) {
    const e = EVENTS[k],
      x = this.world();
    this.had.push(k);
    if (e.once) this.c.told.push(k);
    this.event = {
      k,
      title: e.title,
      pic: e.pic,
      text: e.text(x),
      options: e.options.map((o, i) => ({ i, label: typeof o.label === 'function' ? o.label(x) : o.label, no: o.need?.(x) || null })),
    };
  }
  choose(i) {
    const E = this.event;
    if (!E) return '';
    if (E.k === 'pirates') return this.deal(i);
    const o = EVENTS[E.k].options[i],
      x = this.world(),
      text = o.go(x);
    this.event = null;
    this.log.push([E.title, text]);
    this.d = Math.min(this.d, this.long - 5);
    return text;
  }

  /* ---------- pirates ---------- */
  pirates(place) {
    const c = this.c,
      lv = Math.min(4, c.ship + (c.wins > 2) + (c.wins > 6) + (this.r() < 0.25)),
      foe = {
        name: BOATS[Math.floor(this.r() * BOATS.length)],
        lv,
        hull: 56 + lv * 44,
        guns: 1 + lv,
        best: 6.7 + lv * 0.45 + this.r() * 0.8,
        loot: Math.round((90 + lv * 170) * (0.8 + this.r() * 0.5)),
      };
    this.robbed = true;
    this.foe = foe;
    const cost = Math.round((40 + this.value() * 0.14) / 5) * 5,
      faster = bestOf(c) > foe.best + 0.4,
      slower = bestOf(c) < foe.best - 0.4;
    this.price = cost;
    this.event = {
      k: 'pirates',
      title: 'Pirates!',
      pic: 'pirates',
      text: `This is ${place}, and that is “${foe.name}.” They are Discount Pirates: everything half off, above all your cargo. ${foe.guns * 2} cannons. ${faster ? 'She looks slower than you.' : slower ? 'She looks faster than you.' : 'She looks about as fast as you.'}`,
      options: [
        {
          i: 0,
          label: 'Fight',
          no: !gunsOf(c) ? 'You have no cannons' : c.stores.shot * 10 < gunsOf(c) ? 'You have no cannonballs' : null,
        },
        { i: 1, label: c.parts.glass ? 'Slip away, they have not seen you yet' : 'Run', no: null },
        { i: 2, label: `Pay them ${cost} coins`, no: c.coins < cost ? 'Not enough coins' : null },
      ],
    };
  }
  value() {
    return Object.entries(this.c.goods).reduce((n, [g, x]) => n + (GOODS[g]?.base || 600) * x.n, 0);
  }
  // Returns the text, or { fight } if it comes to that.
  deal(i) {
    const c = this.c,
      f = this.foe;
    this.event = null;
    if (i === 0) return { fight: f };
    if (i === 2) {
      c.coins -= this.price;
      c.trip.other -= this.price;
      return 'They write you a receipt. “Thank you for shopping with us.”';
    }
    const p = c.parts.glass ? 0.88 : Math.max(0.12, Math.min(0.93, 0.5 + (bestOf(c) - f.best) / 2.6));
    if (this.r() < p)
      return c.parts.glass
        ? 'You turn away quietly. They never knew that you were there.'
        : 'You set every sail, and a tablecloth. They get smaller, and shake their fists, and their coupons.';
    if (gunsOf(c) && c.stores.shot * 10 >= gunsOf(c)) return { fight: f, text: 'They are faster. Now you have to fight.' };
    return `They catch you. ${this.lose(0.4)}`;
  }
  lose(k) {
    const bite = aid(this.c, 'guard');
    k *= 1 - 0.2 * bite;
    // They take from the most valuable things first, but never everything.
    const c = this.c,
      L = Object.keys(c.goods).sort((a, b) => (GOODS[b]?.base || 0) - (GOODS[a]?.base || 0)),
      out = [];
    let n = Math.ceil(L.reduce((s, g) => s + (GOODS[g] ? c.goods[g].n : 0), 0) * k);
    for (const g of L) {
      if (!GOODS[g] || n <= 0) continue;
      const got = Math.round(take(c, g, Math.min(n, Math.ceil(c.goods[g].n * 0.7))));
      n -= got;
      if (got) out.push(`${got} ${got === 1 ? 'crate' : 'crates'} of ${GOODS[g].name.toLowerCase()}`);
    }
    const coins = Math.round(Math.min(c.coins * 0.25, 150 + 150 * c.ship));
    c.coins -= coins;
    c.trip.other -= coins;
    return `They take ${[...out, coins ? `${coins} coins` : ''].filter(Boolean).join(', ') || 'your spoons'}. They say please, though.${bite ? ` ${helper(this.c, 'guard')} ${POWERS.guard.on}` : ''}`;
  }
  // how: won, lost, away
  fought(how, hull, balls) {
    const c = this.c,
      f = this.foe;
    c.hull = Math.max(3, Math.min(c.hull, hull));
    c.stores.shot = Math.max(0, c.stores.shot - balls / 10);
    if (how === 'won') {
      c.wins++;
      c.coins += f.loot;
      c.trip.other += f.loot;
      const text = `They wave a white flag. It is somebody’s underpants. In their safe are ${f.loot} coins, and a coupon.`;
      return text + this.brig();
    }
    if (how === 'away') return 'Their sails are in rags. You leave them behind, going in circles.';
    return `They climb over the railing. ${this.lose(0.33)}`;
  }

  // On the third ship that gives up, somebody is locked in below, and it is furious about it.
  brig() {
    const c = this.c;
    if (c.wins < 3 || c.duck) return '';
    c.duck = 1;
    gift(c, 'swashduckling');
    return ' Something bangs a spoon against a door below. It is a duckling with a pirate scarf. “About time,” says Swashduckling. “From now on, I am on your side.”';
  }

  /* ---------- the end of it ---------- */
  wreck() {
    // Somebody comes by. She loses a lot, but never everything.
    const c = this.c,
      a = this.at,
      near = Object.keys(PORTS)
        .filter((p) => !PORTS[p].hidden)
        .sort((p, q) => miles(a.x, a.y, ...PORTS[p].at) - miles(a.x, a.y, ...PORTS[q].at))[0];
    for (const g in c.goods) if (GOODS[g]) take(c, g, Math.ceil(c.goods[g].n * 0.5));
    c.hull = hullOf(c) * 0.25;
    this.to = near;
    this.towed = true;
    pass(c, 6);
    this.land();
  }
  land() {
    const c = this.c;
    this.d = Math.min(this.d, this.long);
    this.over = true;
    c.at = this.to;
    c.sea = null;
    c.been[this.to] = (c.been[this.to] || 0) + 1;
    c.sailed += this.d;
    // how far around the world, one way or the other
    const turn = this.T[along(this.T, this.d).i].x - this.T[0].x;
    c.turnE = Math.max(0, (c.turnE || 0) + turn);
    c.turnW = Math.min(0, (c.turnW || 0) + turn);
    c.most = Math.max(c.most || 0, Math.round(c.coins));
    c.trips++;
    c.bare = 0;
    whole(c);
    const pay = payday(c),
      jobs = deliver(c),
      gone = stale(c);
    look(c);
    this.report = { ...pay, jobs, gone, days: Math.round(this.out), hope: Math.round(this.hope), towed: this.towed, from: c.from };
  }
}
export { account, SHIPS, shipOf };
