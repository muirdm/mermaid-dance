// One pal of your own: how strong it is, what it knows, and when it is ready to become something else.
import { PALS, MOVES, root } from './dex.js';
export const NICK = 24, // letters in a name of her own
  TOP = 80,
  LATE = 34, // from here on there is something big to learn, also for whoever is above it already
  need = (lv) => 14 * lv + 12;
let n = 0;
const id = () => `${Date.now().toString(36)}${(n++).toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
// k which one, lv level, xp, mv what it knows (4 at most), odd a rare color, did how often it attacked and helped, met who fought next to it.
export const make = (k, lv, o = {}) => {
  const all = PALS[k].m.filter(([l]) => l <= lv).map(([, m]) => m);
  return { id: id(), k, lv, xp: 0, mv: pick4(k, all), odd: 0, atk: 0, def: 0, met: [], lt: 1, ...o };
};
// The four that make sense together: something for free, the strongest ones, and one that helps.
function pick4(k, all) {
  all = [...new Set(all)];
  if (all.length <= 4) return all;
  const free = all.filter((m) => MOVES[m].p && !MOVES[m].c).slice(0, 1),
    hit = all.filter((m) => MOVES[m].p && MOVES[m].c).slice(-2),
    rest = all.filter((m) => !free.includes(m) && !hit.includes(m)),
    aid = rest.filter((m) => !MOVES[m].p).slice(-1);
  const out = [...free, ...hit, ...aid];
  for (const m of [...all].reverse()) if (out.length < 4 && !out.includes(m)) out.push(m);
  return out;
}
export const stats = (p) => {
  const [h, a, d, s] = PALS[p.k].s,
    f = (b) => Math.floor((b * 2 * p.lv) / 100) + 5;
  return { max: Math.floor((h * 2.2 * p.lv) / 100) + p.lv + 12, atk: f(a), def: f(d), spd: f(s) };
};
export const nameOf = (p) => p.nick || PALS[p.k].name;
// What it learns between two levels.
export const learns = (k, from, to) => PALS[k].m.filter(([l]) => l > from && l <= to).map(([, m]) => m);
// Experience. Returns what happened: { up: levels, learn: moves that it could know now }.
export function gain(p, xp) {
  const from = p.lv,
    known = p.lt ? from : Math.min(from, LATE - 1);
  p.xp += Math.round(xp);
  while (p.lv < TOP && p.xp >= need(p.lv)) {
    p.xp -= need(p.lv);
    p.lv++;
  }
  if (p.lv >= TOP) p.xp = 0;
  if (p.lv >= LATE) p.lt = 1;
  const learn = learns(p.k, known, p.lv).filter((m) => !p.mv.includes(m));
  const got = [];
  while (p.mv.length < 4 && learn.length) {
    const m = learn.shift();
    p.mv.push(m);
    got.push(m);
  }
  return { up: p.lv - from, got, learn };
}
// Whoever is much stronger learns less from somebody small, but training near home still leads somewhere.
export const worth = (foe, mine, k = 1) =>
  6.2 *
  foe.lv *
  k *
  [1, 1, 1.25, 1.6, 2.5, 1.3][PALS[foe.k].rare] *
  Math.min(2.6, Math.max(0.12, 1 + (foe.lv - mine.lv) * (foe.lv < mine.lv ? 0.11 : 0.16)));
// Is it ready? now: { at, night, items, feat, team }.
export function ready(p, now = {}) {
  if (p.no === p.lv) return null;
  for (const [to, h] of PALS[p.k].be || []) {
    if (p.lv < h.lv) continue;
    if (h.at && now.at !== h.at) continue;
    if (h.night && !now.night) continue;
    if (h.day && now.night) continue;
    if (h.item && !now.items?.includes(h.item)) continue;
    if (h.feat && !(p.feats || []).includes(h.feat)) continue;
    if (h.beside && !(p.met || []).includes(h.beside)) continue;
    if (h.moves && (p.atk || 0) + (p.def || 0) < h.moves) continue;
    if (h.more === 'atk' && !(p.atk > p.def * 1.6)) continue;
    if (h.more === 'def' && p.atk > p.def * 1.6) continue;
    return to;
  }
  return null;
}
export function become(p, to) {
  const old = p.k;
  p.k = to;
  const fresh = PALS[to].m
    .filter(([l]) => l <= p.lv)
    .map(([, m]) => m)
    .filter((m) => !p.mv.includes(m) && !PALS[old].m.some(([, q]) => q === m));
  const got = [];
  while (p.mv.length < 4 && fresh.length) {
    const m = fresh.pop();
    p.mv.push(m);
    got.push(m);
  }
  delete p.no;
  return { from: old, got, learn: fresh };
}
// One whole level, just like that.
export const treat = (p) => gain(p, need(p.lv) - p.xp);
export const family = (k) => {
  const r = root(k),
    out = [r];
  for (let i = 0; i < out.length; i++) for (const [b] of PALS[out[i]].be || []) out.push(b);
  return out;
};
// Somebody else's pal, from a message or a file: only what makes sense.
export function clean(p) {
  if (!p || !PALS[p.k]) return null;
  const lv = Math.min(TOP, Math.max(1, p.lv | 0)),
    can = new Set(family(p.k).flatMap((k) => PALS[k].m.filter(([l]) => l <= lv).map(([, m]) => m)));
  const mv = (Array.isArray(p.mv) ? p.mv : []).filter((m, i, l) => can.has(m) && l.indexOf(m) === i).slice(0, 4),
    q = make(p.k, lv);
  return {
    ...q,
    id: String(p.id || q.id).slice(0, 24),
    xp: Math.max(0, Math.min(need(lv) - 1, p.xp | 0)),
    mv: mv.length ? mv : q.mv,
    odd: p.odd ? 1 : 0,
    lt: p.lt ? 1 : 0,
    atk: Math.max(0, p.atk | 0),
    def: Math.max(0, p.def | 0),
    met: (Array.isArray(p.met) ? p.met : []).filter((k) => PALS[k]).slice(0, 8),
    ...(Array.isArray(p.feats) ? { feats: p.feats.filter((f) => f === 'boss') } : {}),
    ...(typeof p.nick === 'string' && p.nick.trim() ? { nick: p.nick.replace(/[^\p{L}\p{N} .'!?-]/gu, '').slice(0, NICK) } : {}),
  };
}
