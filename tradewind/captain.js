// The captain: what she has, and everything she can do in a harbor. No screen, so that robots can trade, too.
import { aid, berths } from './reef.js';
import { PORTS, GOODS, RARE, HOMES, itemOf } from './world.js';
import { SHIPS, START, PARTS, CREW, STORES, MEALS, LEMONS, BALLS } from './ship.js';
import { mid, deep, hash } from './market.js';
import { far } from './far.js';

export const RATE = 0.03, // what the shark takes every 30 days
  RENT = 0.03, // a warehouse, for one crate and one day
  STORE = 60; // how much fits in there
export const R1 = (x) => Math.max(1, Math.round(x));
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

export function start({ seed, home, kind, name }) {
  const c = {
    v: 1,
    seed,
    home,
    kind,
    boat: name || 'The Second Chance',
    day: 0,
    at: home,
    coins: 420,
    debt: 800,
    ship: 0,
    parts: { guns: START[kind].guns ? START[kind].guns / 2 : 0 },
    crew: [],
    hull: 0,
    goods: {}, // g: { n, paid }
    stores: { food: 2, fruit: 0, shot: START[kind].guns ? 1 : 0 },
    sick: 0,
    bare: 0, // days without lemons
    been: { [home]: 1 },
    book: {}, // what was seen where: port: { day, p: { g: price } }
    push: {}, // port/good: [how much, since when]
    ware: {}, // port: { g: { n, paid }, since }
    jobs: [],
    done: [], // jobs that were taken, by id
    letters: 0,
    told: [],
    rare: [], // what is in the cabinet at home
    wins: 0,
    trades: 0,
    best: 0, // the best profit of one trip
    trips: 0,
    sailed: 0,
    trip: null, // what the running account says
    log: [],
  };
  c.hull = hullOf(c);
  account(c);
  return c;
}
export const account = (c) =>
  (c.trip = { from: c.at, day: c.day, sold: 0, bought: 0, cost: 0, stores: 0, wages: 0, ship: 0, rent: 0, other: 0, interest: 0 });
// What is left when everybody has been paid. The ship is not in it: that is money put into something that stays.
export const profit = (t) => Math.round(t.sold - t.cost + t.other - t.stores - t.wages - t.rent - t.interest);

/* ---------- the ship ---------- */
export const shipOf = (c) => SHIPS[c.ship];
export const handsOf = (c) => shipOf(c).hands + c.crew.length;
export const gunsOf = (c) => (c.parts.guns || 0) * 2;
export const hullOf = (c) => Math.round((shipOf(c).hull + (c.ship ? 0 : START[c.kind].hull || 0)) * (1 + (c.parts.planks || 0) / 3));
export const bestOf = (c) =>
  shipOf(c).best *
  (c.ship ? 1 : START[c.kind].best) *
  (1 + 0.1 * (c.parts.sails || 0)) *
  (c.parts.copper ? 1.07 : 1) *
  (1 + 0.04 * aid(c, 'fast')) *
  (c.sick ? 1 - 0.4 * Math.min(1, c.sick / handsOf(c)) : 1);
const partRoom = (c) =>
  Object.entries(c.parts).reduce((n, [k, v]) => n + PARTS[k].room * v, 0) - (c.ship ? 0 : (START[c.kind].guns || 0) / 2);
export const holdOf = (c) => shipOf(c).hold + (c.ship ? 0 : START[c.kind].hold) - partRoom(c) + Math.floor(3 * aid(c, 'room'));
export const usedOf = (c) =>
  Math.ceil(
    sum(Object.fromEntries(Object.entries(c.goods).map(([g, x]) => [g, RARE[g] ? 0 : x.n]))) +
      Object.entries(c.stores).reduce((n, [k, v]) => n + v * STORES[k].room, 0) +
      c.jobs.reduce((n, j) => n + (j.room || 0), 0) -
      1e-6,
  );
export const roomOf = (c) => holdOf(c) - usedOf(c);
// How many days the food lasts.
export const eats = (c) =>
  (handsOf(c) + c.jobs.filter((j) => j.kind === 'guest').length) /
  MEALS /
  (c.parts.hens ? 1.25 : 1) /
  (c.crew.includes('cook') ? 1.2 : 1) /
  (1 + 0.08 * aid(c, 'food'));
export const foodDays = (c) => Math.floor(c.stores.food / eats(c) + 1e-6);
export const lemonDays = (c) => (c.parts.garden ? 999 : Math.floor((c.stores.fruit * LEMONS) / handsOf(c)));
export const wages = (c) => (shipOf(c).hands * 0.4 + c.crew.reduce((n, k) => n + CREW[k].pay * 0.4, 0)) * (1 - 0.08 * aid(c, 'cheer'));
// Without anything fresh, for how long is everybody well?
export const wellFor = (c) => 38 + 12 * aid(c, 'fresh');
export const worth = (c) => {
  let v = c.coins - c.debt + shipOf(c).price * 0.6;
  for (const [g, x] of Object.entries(c.goods)) v += itemOf(g).base * x.n;
  for (const W of Object.values(c.ware)) for (const [g, x] of Object.entries(W.goods)) v += itemOf(g).base * x.n;
  return Math.round(v);
};

/* ---------- the market ---------- */
const spread = (c) => Math.max(0.005, (c.crew.includes('clerk') ? 0.015 : 0.04) - 0.01 * aid(c, 'price'));
const pushed = (c, p, g, day = c.day) => {
  const x = c.push[`${p}/${g}`];
  return x ? x[0] * Math.pow(0.5, (day - x[1]) / 28) : 0;
};
const mark = (c, p, g, by) => {
  c.push[`${p}/${g}`] = [Math.max(-0.75, Math.min(1.6, pushed(c, p, g) + by)), c.day];
};
export const ask = (c, g, p = c.at) =>
  (g === traveler(c) && p === c.at ? 2.6 : 1) * R1(mid(c.seed, p, g, c.day) * (1 + pushed(c, p, g)) * (1 + spread(c)));
export const bid = (c, g, p = c.at) => R1(mid(c.seed, p, g, c.day) * (1 + pushed(c, p, g)) * (1 - spread(c)));
// The rare things that this captain can buy: three of them, and never the same three as everybody else.
export const licences = (c) =>
  Object.keys(RARE)
    .map((g) => [hash(c.seed, 'knows', g), g])
    .sort((a, b) => a[0] - b[0])
    .slice(0, 3)
    .map((x) => x[1]);
// Once the great-aunt has been found, a traveler comes to her home harbor with something rare now and then, for a lot of money.
export const traveler = (c) => {
  if (c.at !== c.home || !c.told.includes('aunt')) return null;
  const L = Object.keys(RARE).filter((g) => !c.rare.includes(g) && !licences(c).includes(g));
  return L.length ? L[Math.floor(c.day / 90) % L.length] : null;
};
export const canBuy = (c, g) => {
  if (g === traveler(c)) return true;
  if (GOODS[g]) return !PORTS[c.at].hidden || PORTS[c.at].makes.includes(g) || PORTS[c.at].wants.includes(g);
  return RARE[g].at === c.at && licences(c).includes(g);
};
export function buy(c, g, n = 1) {
  let got = 0;
  for (; got < n; got++) {
    const p = ask(c, g);
    if (!canBuy(c, g) || c.coins < p || (!RARE[g] && roomOf(c) < 1)) break;
    c.coins -= p;
    c.trip.bought += p;
    const x = (c.goods[g] ||= { n: 0, paid: 0 });
    x.n++;
    x.paid += p;
    mark(c, c.at, g, RARE[g] ? 0.25 : deep(g));
  }
  return got;
}
export function sell(c, g, n = 1) {
  const x = c.goods[g];
  let got = 0,
    made = 0;
  for (; x && got < n && x.n > 0; got++) {
    const p = bid(c, g);
    c.coins += p;
    made += p;
    c.trip.sold += p;
    c.trip.cost += x.paid / x.n;
    x.paid -= x.paid / x.n;
    x.n--;
    mark(c, c.at, g, RARE[g] ? -0.3 : -deep(g));
  }
  if (x && x.n < 1e-6) delete c.goods[g];
  return { n: got, made };
}
export const take = (c, g, n) => {
  // away with it, without money
  const x = c.goods[g];
  if (!x) return 0;
  n = Math.min(n, x.n);
  x.paid -= (x.paid / x.n) * n;
  x.n -= n;
  if (x.n < 0.5) delete c.goods[g];
  return n;
};
export const add = (c, g, n, paid = 0) => {
  const x = (c.goods[g] ||= { n: 0, paid: 0 });
  x.n += n;
  x.paid += paid;
};
// Writes down what everything costs here, for later.
export function look(c) {
  const p = {};
  for (const g in GOODS) p[g] = Math.round(mid(c.seed, c.at, g, c.day) * (1 + pushed(c, c.at, g)));
  c.book[c.at] = { day: Math.floor(c.day), p };
}
// Where did they pay the most for it, as far as she has seen?
export const seen = (c, g) =>
  Object.entries(c.book)
    .filter(([p]) => p !== c.at)
    .map(([p, b]) => ({ p, price: b.p[g], ago: Math.floor(c.day) - b.day }))
    .sort((a, b) => b.price - a.price);

/* ---------- the warehouse ---------- */
export const wareOf = (c, p = c.at) => c.ware[p];
export const stored = (W) => (W ? Object.values(W.goods).reduce((n, x) => n + x.n, 0) : 0);
export function rent(c, p) {
  const W = c.ware[p];
  return W ? Math.ceil(stored(W) * RENT * (c.day - W.since)) : 0;
}
export function settle(c) {
  const W = c.ware[c.at];
  if (!W) return 0;
  const r = rent(c, c.at);
  W.since = c.day;
  c.coins -= r;
  c.trip.rent += r;
  owe(c);
  if (!stored(W)) delete c.ware[c.at];
  return r;
}
export function stow(c, g, n) {
  const x = c.goods[g];
  if (!x || RARE[g]) return 0;
  settle(c);
  const W = (c.ware[c.at] ||= { goods: {}, since: c.day });
  n = Math.min(n, x.n, STORE - stored(W));
  if (n <= 0) return 0;
  const paid = (x.paid / x.n) * n,
    y = (W.goods[g] ||= { n: 0, paid: 0 });
  y.n += n;
  y.paid += paid;
  take(c, g, n);
  return n;
}
export function fetch1(c, g, n) {
  const W = c.ware[c.at];
  if (!W?.goods[g]) return 0;
  settle(c);
  const y = W.goods[g];
  n = Math.min(n, y.n, roomOf(c));
  if (n <= 0) return 0;
  const paid = (y.paid / y.n) * n;
  y.n -= n;
  y.paid -= paid;
  if (y.n < 0.5) delete W.goods[g];
  add(c, g, n, paid);
  if (!stored(W)) delete c.ware[c.at];
  return n;
}

/* ---------- supplies, shipyard, crew ---------- */
export const storePrice = (c, k) => R1(STORES[k].price * (0.85 + 0.4 * hash(c.seed, 'store', c.at, k)));
export function stock(c, k, n) {
  // n below zero gives it back, for half
  const p = storePrice(c, k);
  if (n < 0) {
    if (c.stores[k] < 1) return false;
    c.stores[k] = Math.max(0, c.stores[k] - 1);
    c.coins += Math.floor(p / 2);
    c.trip.stores -= Math.floor(p / 2);
    return true;
  }
  if (c.coins < p || roomOf(c) < STORES[k].room) return false;
  c.stores[k] += 1;
  c.coins -= p;
  c.trip.stores += p;
  return true;
}
export const partPrice = (c, k) => {
  const P = PARTS[k],
    have = c.parts[k] || 0;
  if (P.many) return gunsOf(c) >= shipOf(c).guns ? null : P.price;
  return have >= P.max ? null : Math.round(P.price[have] * (1 + c.ship * 0.35));
};
export function fitPart(c, k) {
  const p = partPrice(c, k);
  if (p === null || c.coins < p || (PARTS[k].room && roomOf(c) < PARTS[k].room)) return false;
  const was = hullOf(c);
  c.coins -= p;
  c.trip.ship += p;
  c.parts[k] = (c.parts[k] || 0) + 1;
  c.hull += hullOf(c) - was;
  return true;
}
export function rip(c, k) {
  // out with it again, for a third of the price
  if (!c.parts[k]) return false;
  const P = PARTS[k],
    back = Math.round((P.many ? P.price : P.price[c.parts[k] - 1]) / 3);
  c.parts[k]--;
  c.reef = (c.reef || []).slice(0, berths(c));
  c.coins += back;
  c.trip.ship -= back;
  c.hull = Math.min(c.hull, hullOf(c));
  return true;
}
export const mendCost = (c) => Math.ceil((hullOf(c) - c.hull) * (2 + c.ship));
export function mend(c) {
  const p = mendCost(c);
  if (!p) return false;
  const k = Math.min(1, c.coins / p);
  c.hull += (hullOf(c) - c.hull) * k;
  c.coins -= Math.round(p * k);
  c.trip.ship += Math.round(p * k);
  return true;
}
// The old one is given back for a bit more than half.
export const shipPrice = (c, i) => SHIPS[i].price - Math.round((shipOf(c).price || 500) * 0.55);
export function newShip(c, i) {
  const p = shipPrice(c, i);
  if (i <= c.ship || c.coins < p) return false;
  c.coins -= p;
  c.trip.ship += p;
  // cannons, garden and the rest move over. Sails and planks were made for the old one.
  for (const k of ['sails', 'planks', 'copper']) delete c.parts[k];
  c.ship = i;
  c.hull = hullOf(c);
  c.crew = c.crew.slice(0, shipOf(c).berths);
  return true;
}
export const forHire = (c) =>
  Object.keys(CREW).filter((k) => !c.crew.includes(k) && hash(c.seed, 'hire', c.at, k, Math.floor(c.day / 45)) < 0.55);
export function hire(c, k) {
  if (c.crew.length >= shipOf(c).berths || c.crew.includes(k)) return false;
  c.crew.push(k);
  return true;
}
export const fire = (c, k) => (c.crew = c.crew.filter((x) => x !== k));

/* ---------- money that is not hers ---------- */
export function owe(c) {
  // below zero, the shark helps out
  if (c.coins >= 0) return 0;
  const n = Math.ceil(-c.coins);
  c.debt += n;
  c.coins = 0;
  return n;
}
export const credit = (c) => Math.max(0, Math.round(1200 + shipOf(c).price * 0.5 + c.coins * 0 - c.debt));
export function borrow(c, n) {
  n = Math.min(n, credit(c));
  if (n <= 0) return 0;
  c.debt += n;
  c.coins += n;
  return n;
}
export function repay(c, n) {
  n = Math.min(n, c.coins, Math.ceil(c.debt));
  c.debt = Math.max(0, c.debt - n);
  c.coins -= n;
  return n;
}
// Time goes by: wages, interest. Food is another matter, see eatUp.
export function pass(c, days) {
  c.day += days;
  const owed = c.debt * (Math.pow(1 + RATE, days / 30) - 1);
  c.debt += owed;
  c.trip.interest += owed;
  const w = wages(c) * days;
  c.due = (c.due || 0) + w;
}
export function payday(c) {
  const w = Math.round(c.due || 0);
  c.due = 0;
  c.coins -= w;
  c.trip.wages += w;
  return { wages: w, owed: owe(c) };
}
// In a harbor they eat ashore, for a coin a day each.
export function wait(c, days) {
  pass(c, days);
  payday(c);
  const f = Math.round(handsOf(c) * days * 0.35);
  c.coins -= f;
  c.trip.stores += f;
  owe(c);
  c.sick = Math.max(0, c.sick - days / 4);
  c.bare = 0;
  for (const g in c.goods) if (GOODS[g]?.rots) rot(c, g, days * 0.6);
  stale(c);
  look(c);
}
export function rot(c, g, days) {
  const x = c.goods[g];
  x.n *= Math.pow(1 - itemOf(g).rots / (c.parts.icebox ? 3 : 1) / (1 + aid(c, 'cold')), days);
  if (x.n < 0.5) delete c.goods[g];
}
export const whole = (c) => {
  // no half crates in a harbor
  for (const g in c.goods) {
    c.goods[g].n = Math.floor(c.goods[g].n + 0.3);
    if (!c.goods[g].n) delete c.goods[g];
  }
  for (const k in c.stores) c.stores[k] = Math.max(0, Math.round(c.stores[k] * 100) / 100);
};

/* ---------- jobs ---------- */
const GUESTS = [
    'a botanist with 40 flowerpots',
    'an opera singer who practices at sunrise',
    'two aunts and their parrot',
    'a painter who only paints fog',
    'a chess champion and her chess set',
    'a very small orchestra',
    'a mapmaker who gets lost',
    'a baker with a sourdough named Kevin',
    'a grandfather who has never seen the sea',
    'a magician and her rabbit',
  ],
  BOXES = [
    'letters',
    'school books',
    'church bells',
    'piano parts',
    'seeds',
    'hats',
    'telescopes',
    'garden gnomes',
    'wedding presents',
    'medicine',
  ];
const CITY = Object.keys(PORTS).filter((p) => !PORTS[p].hidden);
export function jobsAt(c, p = c.at) {
  if (PORTS[p].hidden) return [];
  const w = Math.floor(c.day / 24),
    out = [];
  for (let i = 0; i < 3; i++) {
    const id = `${p}/${w}/${i}`,
      r = (k) => hash(c.seed, 'job', id, k);
    if (c.done.includes(id)) continue;
    // mostly not too far, sometimes to the end of the world
    const near = CITY.filter((q) => q !== p).sort((a, b) => far(p, a) - far(p, b)),
      to = near[Math.floor(Math.pow(r('to'), i === 2 ? 0.9 : 2.2) * near.length)],
      d = far(p, to),
      by = Math.round((d / 80 + 16) * 1.25),
      x = r('kind');
    if (i === 1 && x < 0.75) {
      // they want something here, and somebody has to get it
      const g = PORTS[p].wants[Math.floor(r('g') * PORTS[p].wants.length)],
        n = 4 + Math.floor(r('n') * (5 + c.ship * 8)),
        D = Math.min(...CITY.filter((q) => PORTS[q].makes.includes(g)).map((q) => far(p, q))) || 900;
      out.push({
        id,
        kind: 'bring',
        g,
        n,
        to: p,
        from: p,
        left: Math.round((D / 40 + 40) * 1.2),
        pay: Math.round((GOODS[g].base * 1.75 * n) / 5) * 5,
        room: 0,
      });
    } else if (x < 0.62) {
      const n = 2 + Math.floor(r('n') * (5 + c.ship * 7));
      out.push({
        id,
        kind: 'box',
        what: BOXES[Math.floor(r('g') * BOXES.length)],
        n,
        to,
        from: p,
        left: by,
        pay: Math.round((n * (11 + d * 0.0125)) / 5) * 5,
        room: n,
      });
    } else
      out.push({
        id,
        kind: 'guest',
        what: GUESTS[Math.floor(r('g') * GUESTS.length)],
        to,
        from: p,
        left: by,
        pay: Math.round((26 + d * 0.032) / 5) * 5,
        room: 1,
      });
  }
  return out;
}
export function takeJob(c, j) {
  if (c.jobs.length >= 4 || roomOf(c) < j.room) return false;
  c.jobs.push({ ...j, by: Math.floor(c.day) + j.left });
  c.done.push(j.id);
  if (c.done.length > 60) c.done.splice(0, 20);
  return true;
}
// What is finished with this arrival. Late is worth half.
export function deliver(c) {
  const out = [];
  for (const j of [...c.jobs]) {
    if (j.to !== c.at) continue;
    if (j.kind === 'bring' && (c.goods[j.g]?.n || 0) < j.n) continue;
    const late = c.day > j.by + 0.5,
      pay = late ? Math.round(j.pay / 2) : j.pay;
    if (j.kind === 'bring') take(c, j.g, j.n);
    c.coins += pay;
    c.trip.other += pay;
    c.jobs.splice(c.jobs.indexOf(j), 1);
    out.push({ ...j, late, got: pay });
  }
  return out;
}
export function dropJob(c, id) {
  c.jobs = c.jobs.filter((j) => j.id !== id);
}
// Jobs that nobody waits for any more.
export function stale(c) {
  const L = c.jobs.filter((j) => c.day > j.by + 60);
  c.jobs = c.jobs.filter((j) => c.day <= j.by + 60);
  return L;
}
export { HOMES, BALLS };
