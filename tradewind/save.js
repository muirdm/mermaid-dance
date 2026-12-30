// The captain's log on this device. She is only written down in a harbor: a trip that is broken off starts over where it began.
import { store } from '../js/frame.js';
import { PORTS, GOODS, RARE, HOMES } from './world.js';
import { START, SHIPS } from './ship.js';
import { cleanReef } from './reef.js';
import { start, account } from './captain.js';
export const KEY = 'mermaid-tradewind/v1';
const num = (v, d = 0) => (Number.isFinite(v) ? v : d);
export function check(o) {
  if (!o || typeof o !== 'object' || !HOMES[o.home] || !START[o.kind] || !PORTS[o.at]) return null;
  const c = { ...start({ seed: num(o.seed, 1), home: o.home, kind: o.kind }), ...o };
  for (const k of ['coins', 'debt', 'day', 'hull', 'sick', 'bare', 'letters', 'wins', 'trades', 'best', 'trips', 'sailed'])
    c[k] = Math.max(0, num(o[k]));
  c.ship = Math.max(0, Math.min(SHIPS.length - 1, Math.floor(num(o.ship))));
  for (const g in c.goods) if (!(GOODS[g] || RARE[g]) || !(num(c.goods[g]?.n) > 0)) delete c.goods[g];
  for (const p in c.ware) if (!PORTS[p] || !c.ware[p]?.goods) delete c.ware[p];
  c.stores = { food: Math.max(0, num(o.stores?.food)), fruit: Math.max(0, num(o.stores?.fruit)), shot: Math.max(0, num(o.stores?.shot)) };
  c.jobs = (Array.isArray(o.jobs) ? o.jobs : []).filter((j) => PORTS[j?.to] && num(j.pay) > 0);
  c.rare = (Array.isArray(o.rare) ? o.rare : []).filter((g) => RARE[g]);
  if (!c.trip || !Number.isFinite(c.trip.interest)) account(c);
  c.reef = c.parts.reef ? cleanReef(o.reef) : [];
  if (!PORTS[c.naut?.to] && !c.naut?.done) delete c.naut;
  c.gifts = (Array.isArray(o.gifts) ? o.gifts : []).filter((k) => typeof k === 'string');
  c.sea = null;
  return c;
}
export function load() {
  try {
    return check(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return null;
  }
}
export const keep = (c) => c && store(KEY, c);
