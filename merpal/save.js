// What one mermaid has: her pals, her snacks, and how far the story has come.
import { PALS, FIRST, KINDS } from './dex.js';
import { AREAS } from './region.js';
import { make, clean, gain, worth, ready, need, TOP } from './grow.js';
export const KEY = 'mermaid-merpal/v1',
  TEAM = 5;
const list = (l, ok) => (Array.isArray(l) ? l.filter(ok) : []),
  str = (s) => typeof s === 'string';
export const fresh = () => ({
  v: 1,
  first: null,
  team: [],
  box: [],
  flags: [],
  own: [],
  been: ['camp'],
  book: {},
  items: { tea: 3, pop: 1, chip: 2, honey: 0, shrimp: 0, cursed: 0, cone: 0, jar: 0, nugget: 0, chili: 1, cake: 0 },
  combos: [],
  side: Math.random() < 0.5 ? 'moon' : 'sun',
  seed: 1 + Math.floor(Math.random() * 1e6),
  clock: 40,
  tide: 0,
  steam: 0,
  live: 0,
  fight: null,
  at: { a: 'camp', x: 10.5, y: 9.5 },
  n: 0,
  told: [],
});
export function load(raw) {
  const f = fresh();
  let d = null;
  try {
    d = typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch {
    /* from the start, then */
  }
  if (!d || d.v !== 1) return f;
  const o = { ...f, ...d };
  o.team = list(d.team, Boolean).map(clean).filter(Boolean).slice(0, TEAM);
  o.box = list(d.box, Boolean).map(clean).filter(Boolean);
  if (!FIRST.includes(o.first)) o.first = null;
  if (o.first && !o.team.length) o.team = o.box.length ? [o.box.shift()] : [make(o.first, 5)];
  for (const k of ['flags', 'own', 'combos', 'told']) o[k] = list(d[k], str);
  o.been = [...new Set(['camp', ...list(d.been, (a) => AREAS[a])])];
  o.items = { ...f.items, ...(d.items || {}) };
  o.book = Object.fromEntries(Object.entries(d.book || {}).filter(([k]) => PALS[k]));
  if (!AREAS[o.at?.a]) o.at = f.at;
  return o;
}
// 1 she has seen it, 2 it has been hers. 3: in the rare color.
export const note = (p, k, n) => {
  if (PALS[k] && (p.book[k] || 0) < n) p.book[k] = n;
};
export const had = (p) => KINDS.filter((k) => p.book[k] > 1).length;
export function add(p, q) {
  note(p, q.k, q.odd ? 3 : 2);
  p.n++;
  if (p.team.length < TEAM) {
    p.team.push(q);
    return 'team';
  }
  p.box.push(q);
  return 'box';
}
// After a fight that went well: everybody who was along learns something. Returns [{ p, from, up, got, learn }].
export function learned(p, B, seat) {
  const c = B.crew.find((q) => q.seat === seat),
    boss = B.kind === 'pirate',
    sum = [...B.gone, ...B.got],
    n = Math.max(1, B.on[1] / 2);
  return p.team.slice(0, c?.team.length || 0).map((q, i) => {
    const d = c.did?.[i];
    if (d) {
      q.atk = (q.atk || 0) + d[0];
      q.def = (q.def || 0) + d[1];
    }
    for (const k of c.met?.[i] || []) if (!q.met.includes(k)) q.met = [...q.met, k].slice(-8);
    const xp = (sum.reduce((a, g) => a + worth(g, q, boss ? 1.5 : 1) * Math.min(2, g.big || 1), 0) / n) * (d ? 1 : 0.8),
      from = q.lv,
      part = () => (q.lv >= TOP ? 1 : q.xp / need(q.lv)),
      was = part(),
      got = gain(q, xp);
    return { p: q, from, xp: q.lv >= TOP && !got.up ? 0 : xp, was, now: part(), fought: !!d, ok: c.hp[i] > 0, ...got };
  });
}
// Sometimes something is left lying around.
const pick = (l, r) => l[Math.floor(r() * l.length)];
export const finds = (kind, r = Math.random) =>
  kind === 'pirate'
    ? ['tea', pick(['pop', 'honey', 'chili'], r), ...(r() < 0.25 ? ['cake'] : [])]
    : r() < 0.4
      ? [r() < 0.06 ? 'cake' : pick(['tea', 'tea', 'tea', 'pop', 'pop', 'chip', 'chip', 'chili', 'chili'], r)]
      : [];
export const changes = (p, now) =>
  p.team.map((q) => ({ q, to: ready(q, { ...now, items: Object.keys(p.items).filter((k) => p.items[k] > 0) }) })).filter((o) => o.to);
