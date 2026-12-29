// What she has done so far.
import { store } from '../js/frame.js';
import { MISSIONS } from './missions.js';
import { NIGHT } from './cells.js';
import { BOOK } from './book.js';
export const KEY = 'mermaid-inside/v1';
export const fresh = () => ({ v: 1, stars: {}, ups: [], met: [], tried: [] });
export function load() {
  const p = fresh();
  try {
    const o = JSON.parse(localStorage.getItem(KEY)) || {};
    for (const m of MISSIONS) if (Array.isArray(o.stars?.[m.id])) p.stars[m.id] = MISSIONS[0].stars.map((_, i) => !!o.stars[m.id][i]);
    p.ups = (o.ups || []).filter((k) => Object.hasOwn(NIGHT, k));
    p.met = (o.met || []).filter((k) => Object.hasOwn(BOOK, k));
    p.tried = (o.tried || []).filter((k) => typeof k === 'string');
  } catch {
    /* the first time */
  }
  return p;
}
export const keep = (p) => store(KEY, p);
// The first day that has not been done. After the last one: null.
export const nextDay = (p) => {
  const i = MISSIONS.findIndex((m) => !p.stars[m.id]);
  return i < 0 ? null : i;
};
// One thing for every night, so nobody can have all of them.
export const nights = (p, i) => Object.keys(NIGHT).filter((k) => NIGHT[k].of === i + 1);
export const chosen = (p, i) => p.ups.find((k) => NIGHT[k].of === i + 1);
// What she has on day i: only what she got before it.
export const upsFor = (p, i) => p.ups.filter((k) => NIGHT[k].of <= i);
