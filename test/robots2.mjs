// Robots for the second week of the Inside Story. skip: what this one does not know about.
import { frost, OUTSIDE, bone, LOADS, kidney, mind, night, MEMORIES, SLEEP } from '../inside/days2.js';
import { MARKET } from '../inside/missions2.js';
const far = (a, b, c, d) => Math.hypot(a - c, b - d);
const set = (w, id, on) => !!w.acts.find((a) => a.id === id).lit(w) !== on && w.act(id);
const feed = (w, k) => {
  if (!w.hungry) return;
  w.hungry = false;
  w.eat(k);
};
const warm = (w, skip) => {
  const e = w.core - w.want,
    o = OUTSIDE[w.around],
    hot = o.gives || o.takes < 0;
  if (skip === 'heat') return;
  const s = hot ? (o.air ? (e > -0.3 ? 2 : 1) : e < -0.5 ? 1 : 0) : e < 0.1 ? 0 : e > 0.35 ? 2 : 1;
  if (w.skin !== s) w.act(s === 0 ? 'narrow' : s === 2 ? 'wide' : w.skin === 0 ? 'narrow' : 'wide');
  set(w, 'sweat', !!o.air && e > -0.1 && skip !== 'sweat');
  if (skip !== 'shake') set(w, 'shake', e < -0.35 && w.sugar > 8);
};
export const icy = (skip) => (w) => {
  feed(w, 'noodle');
  warm(w, skip);
  w.blood('tail', 3);
  w.blood('gut', w.sugar < 22 ? 3 : 1);
  if (w.germs.length) {
    const g = w.germs[0],
      s = w.squads[0];
    if (s && far(s.x, s.y, g.x, g.y) > 120) w.send(s.id, g.x, g.y);
    if (w.units.filter((u) => u.k === 'neutro').length < 5) w.make('neutro');
  }
};
export const mason = (skip) => (w) => {
  feed(w, skip === 'calc' ? 'noodle' : w.calc < 22 || w.protein < 14 ? 'sard' : 'greens');
  const n = (k) => w.units.filter((u) => u.k === k).length + w.organs.marrow.queue.filter((q) => q.k === k).length * 2,
    left = (st) => w.cellsB.some((q) => q.st === st),
    S = bone.weakest(w);
  if (skip !== 'load') {
    const L = left('gap') || left('chip') || S < 0.36 ? 0 : S < 0.7 ? 1 : 2;
    if (w.load !== L && skip !== 'move') w.act(['rest', 'move', 'carry'][L]);
    if (skip === 'move' && w.load) w.act('rest');
  }
  if (left('chip') && n('breaker') < 4) w.make('breaker');
  if (left('gap') && n('builder') < 7 && skip !== 'builder') w.make('builder');
  for (const s of w.squads) if (far(s.x, s.y, 1262, 59) > 40) w.send(s.id, 1262, 59);
  w.blood('marrow', 3);
  w.blood('gut', 3);
};
export const baker = (skip) => (w) => {
  const s = w.sweets,
    room = (k) => w.caps[k] - s[k] > 4;
  w.blood('gut', w.sugar > 34 && skip !== 'gut' ? 1 : 2);
  w.blood('tail', w.swims ? 3 : 0);
  if (skip !== 'keys' && w.sugar > 24 && w.keys >= 1) {
    const waits = (k) => w.open1[k] > 3 || w.fly.some((f) => f.to === k);
    const L = w.t < MARKET.again ? ['muscle', 'liver', 'fat'] : ['liver', 'muscle', 'fat'],
      k = L.find((q) => room(q) && !waits(q));
    if (k) w.act('key' + k);
  }
  if (skip !== 'call') set(w, 'call', w.sugar < 11 && s.liver > 1);
};
export const PLAN = ['sugar', 'water', 'salt', 'water', 'sugar', 'water', 'salt', 'water', 'water', 'salt'];
export const filter = (skip) => (w) => {
  feed(w, w.water < 58 || w.salt > 60 ? 'spring' : w.sugar < 16 ? 'brine' : 'spring');
  if (skip === 'pumps') return;
  const P = [...PLAN];
  if (w.salt > 60 && skip !== 'salt') P[9] = P[2] = null;
  for (let i = 0; i < P.length; i++) if (w.pumps[i].k !== P[i]) w.pump1(i, P[i] || w.pumps[i].k);
  if (w.bag > w.full * 0.55 && skip !== 'go') w.act('go');
};
export const dreamer = (skip) => (w) => {
  if (w.noise && w.noise.t > 0.2 && w.noise.k !== 'crack' && skip !== 'ears') w.act('ears');
  if (w.stage === 'deep' && w.dusty.filter((d) => d > 0.7).length > 2 && !w.runs.length && skip !== 'wash') w.act('wash');
  const kind = w.stage === 'deep' ? 'fact' : 'skill',
    L = [...w.mem].sort((a, b) => mind.best(w, a) + (a.kind === kind ? -0.35 : 0) - mind.best(w, b) - (b.kind === kind ? -0.35 : 0));
  for (const m of skip === 'runs' ? [] : L.slice(0, 2)) {
    const P = mind.path(w, m.from, m.to);
    if (P) w.run1(m, P);
  }
};
export const singer = (skip) => (w) => {
  if (w.act1 === 3) {
    const m = w.mem[0];
    if (skip !== 'song' && m && !w.runs.length) w.run1(m, mind.path(w, m.from, m.to));
    return;
  }
  if (w.sugar < 24) feed(w, 'noodle');
  warm(w, skip);
  w.blood('tail', 3);
  w.blood('gut', w.sugar > 30 ? 0 : w.act1 === 1 ? 2 : w.sugar < 9 ? 3 : 0);
  if (w.act1 === 1 && skip !== 'keys' && w.sugar > 22 && w.keys >= 1)
    w.act(w.sweets.muscle < w.caps.muscle - 4 ? 'keymuscle' : w.sweets.liver < w.caps.liver - 4 ? 'keyliver' : 'keyfat');
  if (skip !== 'call') set(w, 'call', w.sugar < 9 && w.sweets.liver > 1);
  if (w.act1 === 2 && skip !== 'adren') w.act('adren2');
};
