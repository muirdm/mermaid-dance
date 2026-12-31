// The Machine Below: every room can be solved, nobody gets out without a machine, everybody can be saved, and the same machine always does the same thing.
import { Machine, PARTS, SHELLS, W, H, DT, fits, STUFF } from '../machine/sim.js';
import { ROOMS, NOTE } from '../machine/levels.js';
import { DRAW, STUFFS } from '../machine/art.js';
let bad = 0,
  n = 0;
const say = (ok, what) => {
  n++;
  if (!ok) {
    bad++;
    console.log('BAD ', what);
  }
};
const objs = (L, a) => a.map(([t, x, y, turn = 0]) => ({ ...(L.with?.[t] || {}), t, x, y, turn })),
  waits = (L) => L.things.filter((o) => o[0] === 'hatch').reduce((k, o) => k + o[4].n, 0);
const play = (L, list, secs = 60) => {
  const m = new Machine(L, objs(L, list));
  let last = 0,
    h = 0;
  for (let i = 0; i < secs / DT && !m.over(); i++) {
    m.step();
    if (m.home > h) {
      h = m.home;
      last = m.t;
    }
    if ((h && m.t - last > 25) || m.due - m.lost < L.need) break;
  }
  return m;
};
const seen = new Set(),
  sets = new Set();
// The long rooms take a while, so test/all.mjs lets somebody else do them: node test/machine.test.mjs far
const FAR = process.argv[2] === 'far',
  long = (L) => ROOMS.indexOf(L) > 36;
for (const L of ROOMS) {
  say(
    L.map.length >= 11 &&
      L.map.length <= 15 &&
      L.map.every((r) => r.length === L.map[0].length && r.length >= W && r.length <= 24 && /^[#s.]+$/.test(r)),
    `${L.id}: the picture is whole`,
  );
  say(L.title && L.goal && L.hints.length >= 2, `${L.id}: has words`);
  say(L.need > 0 && L.need <= waits(L), `${L.id}: enough crabs`);
  for (const o of L.things) say((PARTS[o[0]] && DRAW[o[0]]) || o[0] === 'lifts', `${L.id}: ${o[0]} exists`);
  for (const [k] of L.stuff || []) say(STUFF[k] && STUFFS[k], `${L.id}: ${k} exists`);
  for (const t in L.tray) say(NOTE[t] && DRAW[t], `${L.id}: ${t} has a name and a picture`);
  const kit = Object.keys(L.tray)
    .sort()
    .map((t) => t + L.tray[t])
    .join();
  say(!sets.has(kit), `${L.id}: no other room has the same box of parts (${kit})`);
  sets.add(kit);
  if (L.new) {
    say(!seen.has(L.new), `${L.id}: ${L.new} is new`);
  }
  Object.keys(L.tray).forEach((t) => seen.add(t));
  const used = {};
  L.best.forEach(([t]) => (used[t] = (used[t] || 0) + 1));
  say(
    Object.keys(used).every((t) => used[t] <= (L.tray[t] || 0)),
    `${L.id}: the answer uses only what is in the box`,
  );
  const put = [];
  for (const o of objs(L, L.best)) {
    say(fits(L, put, o.t, o.x, o.y), `${L.id}: ${o.t} fits`);
    put.push(o);
  }
  if (long(L) !== FAR) continue;
  const a = play(L, L.best),
    b = play(L, L.best);
  say(a.won && a.home === waits(L), `${L.id}: everybody can get out (${a.home} of ${waits(L)})`);
  say(a.n === b.n && a.home === b.home, `${L.id}: twice the same`);
  say(!play(L, [], 45).won, `${L.id}: not by itself`);
  L.best.forEach((_, i) =>
    say(
      !play(
        L,
        L.best.filter((__, j) => j !== i),
        L.best.length > 4 ? a.won * 1.3 + 4 : 45,
      ).won,
      `${L.id}: needs every part of its answer (${L.best[i][0]})`,
    ),
  );
}
// The little one's rooms: one part each, and it works in the place that glows.
{
  const { LITTLE } = await import('../machine/little.js');
  for (const L of LITTLE) {
    const kit = Object.values(L.tray);
    say(kit.length === 1 && kit[0] === 1 && L.best.length === 1, `${L.id}: one part`);
    say(NOTE[L.best[0][0]] && L.goal && L.title, `${L.id}: has words`);
    say(fits(L, [], ...L.best[0].slice(0, 3)), `${L.id}: it fits`);
    const m = play(L, L.best);
    say(m.won && m.home === waits(L), `${L.id}: everybody gets out (${m.home})`);
    say(!play(L, [], 45).won, `${L.id}: not by itself`);
  }
}
// how high is too high
const flat = (row) => ({
  need: 1,
  map: Array.from({ length: 12 }, (_, y) => (y === 11 ? '#'.repeat(20) : y === row ? '######..............' : '.'.repeat(20))),
  things: [
    ['hatch', 0, row - 2, 0, { n: 1 }],
    ['door', 17, 9],
  ],
  stuff: [],
});
say(play(flat(7), []).home === 1, 'four squares down is fine');
say(play(flat(6), []).lost === 1, 'five is too many');
say(play(flat(3), [['glider', 4, 2]]).home === 1, 'not with a gliding shell');
// the newer parts
{
  const e = '.'.repeat(20),
    fl = '#'.repeat(20),
    room = (rows) => Array.from({ length: 12 }, (_, y) => rows?.[y] || (y === 11 ? fl : e)),
    sand = { 8: '.......ssss.........', 9: '.......ssss.........', 10: '.......ssss.........' },
    L = (map, things) => ({ need: 1, map, things, stuff: [] }),
    way = [
      ['hatch', 0, 9, 0, { n: 4 }],
      ['door', 17, 9],
    ];
  say(play(L(room(sand), way), [['drill', 4, 10]]).home === 4, 'a tunnel shell goes through sand');
  say(play(L(room(sand), way), [], 25).home === 0, 'and nobody gets through without one');
  say(
    play(L(room(), way), [['flap', 8, 9, 0]]).home === 4 && play(L(room(), way), [['flap', 8, 9, 1]], 25).home === 0,
    'a flap lets them through one way only',
  );
  const t = new Machine(
    L(room(), [
      ['hatch', 8, 9, 0, { n: 6 }],
      ['door', 18, 9],
    ]),
    [{ t: 'turner', x: 13, y: 9, turn: 0 }],
  );
  for (let i = 0; i < 9 / DT; i++) t.step();
  say(t.home + t.bodies.filter((b) => b.x > 14).length === 3, 'a turnstile sends every second one back');
}
// Rooms that somebody built herself, and what another device may send.
{
  globalThis.localStorage ||= { getItem: () => null, setItem() {} };
  const M = await import('../machine/made.js'),
    r = M.empty('Ada'),
    c = M.clean(r);
  say(c && c.map.length === 12 && c.things.length === 2 && !M.lacks(c), 'a new room is whole');
  say(
    M.STAND.concat(M.LOOSE).every((t) => DRAW[t] || STUFFS[t]) && M.GIVE.every((t) => NOTE[t] && DRAW[t]),
    'every part in the workshop has a picture',
  );
  say(!M.receive({ ...r }, 'Zoe'), 'a room that nobody has solved is not taken');
  const ok = M.receive(
    {
      ...r,
      title: '<b>Hi</b> there',
      best: [['girder', 3, 3, 1]],
      evil: 1,
      things: [...r.things, ['pipe', 5, 5, 0, { to: [9, 2, 3], x: 'y' }]],
    },
    'Zoe<script>',
  );
  say(
    ok && ok.title === 'bHib there' && ok.from === 'Zoescript' && !('evil' in ok) && ok.things.at(-1)[4].x === undefined,
    'only what belongs in a room is taken',
  );
  for (const [k, v] of [
    ['map', ['#']],
    ['map', r.map.map(() => 'x'.repeat(20))],
    ['things', [['bomb', 1, 1]]],
    ['things', [['door', 99, 1]]],
    ['things', Array(99).fill(['door', 1, 1])],
    ['things', [['pipe', 1, 1, 0, {}]]],
    ['map', null],
  ])
    say(!M.clean({ ...r, [k]: v }), `nonsense is not taken (${k})`);
  const p = M.parcel({ ...ok, done: 5 });
  say(!('from' in p) && !('done' in p) && M.clean(p), 'what is sent can be read again');
}
console.log(bad ? `machine: ${bad} of ${n} failed` : `machine: ${ROOMS.length} rooms, all ${n} good`);
process.exit(bad ? 1 : 0);
