// The Machine Below: every room can be solved, nobody gets out without a machine, everybody can be saved, and the same machine always does the same thing.
import { Machine, PARTS, SHELLS, W, H, DT, fits, STUFF } from '../machine/sim.js'; import { ROOMS, NOTE } from '../machine/levels.js'; import { DRAW, STUFFS } from '../machine/art.js';
let bad = 0, n = 0; const say = (ok, what) => { n++; if (!ok) { bad++; console.log('BAD ', what); } };
const objs = (L, a) => a.map(([t, x, y, turn = 0]) => ({ ...(L.with?.[t] || {}), t, x, y, turn })), waits = (L) => L.things.filter((o) => o[0] === 'hatch').reduce((k, o) => k + o[4].n, 0);
const play = (L, list, secs = 60) => { const m = new Machine(L, objs(L, list)); let last = 0, h = 0; for (let i = 0; i < secs / DT && !m.over(); i++) { m.step(); if (m.home > h) { h = m.home; last = m.t; } if (h && m.t - last > 25) break; } return m; };
const seen = new Set(), sets = new Set();
for (const L of ROOMS) {
  say(L.map.length === H && L.map.every((r) => r.length === W && /^[#s.]+$/.test(r)), `${L.id}: the picture is whole`); say(L.title && L.goal && L.hints.length >= 2, `${L.id}: has words`); say(L.need > 0 && L.need <= waits(L), `${L.id}: enough crabs`);
  for (const o of L.things) say(PARTS[o[0]] && DRAW[o[0]] || o[0] === 'lifts', `${L.id}: ${o[0]} exists`); for (const [k] of L.stuff || []) say(STUFF[k] && STUFFS[k], `${L.id}: ${k} exists`); for (const t in L.tray) say(NOTE[t] && DRAW[t], `${L.id}: ${t} has a name and a picture`);
  const kit = Object.keys(L.tray).sort().map((t) => t + L.tray[t]).join(); say(!sets.has(kit), `${L.id}: no other room has the same box of parts (${kit})`); sets.add(kit); if (L.new) { say(!seen.has(L.new), `${L.id}: ${L.new} is new`); } Object.keys(L.tray).forEach((t) => seen.add(t));
  const used = {}; L.best.forEach(([t]) => (used[t] = (used[t] || 0) + 1)); say(Object.keys(used).every((t) => used[t] <= (L.tray[t] || 0)), `${L.id}: the answer uses only what is in the box`); const put = []; for (const o of objs(L, L.best)) { say(fits(L, put, o.t, o.x, o.y), `${L.id}: ${o.t} fits`); put.push(o); }
  const a = play(L, L.best), b = play(L, L.best); say(a.won && a.home === waits(L), `${L.id}: everybody can get out (${a.home} of ${waits(L)})`); say(a.n === b.n && a.home === b.home, `${L.id}: twice the same`); say(!play(L, [], 45).won, `${L.id}: not by itself`);
  L.best.forEach((_, i) => say(!play(L, L.best.filter((__, j) => j !== i), 45).won, `${L.id}: needs every part of its answer (${L.best[i][0]})`));
}
// how high is too high
const flat = (row) => ({ need: 1, map: Array.from({ length: 12 }, (_, y) => (y === 11 ? '#'.repeat(20) : y === row ? '######..............' : '.'.repeat(20))), things: [['hatch', 0, row - 2, 0, { n: 1 }], ['door', 17, 9]], stuff: [] });
say(play(flat(7), []).home === 1, 'four squares down is fine'); say(play(flat(6), []).lost === 1, 'five is too many'); say(play(flat(3), [['glider', 4, 2]]).home === 1, 'not with a gliding shell');
console.log(bad ? `machine: ${bad} of ${n} failed` : `machine: ${ROOMS.length} rooms, all ${n} good`); process.exit(bad ? 1 : 0);
