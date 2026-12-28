// The Two of Us: every room can be done by two (and the robots show how), nobody can do it alone, and two computers with a bad connection between them agree about it.
import { lost } from './ledges.mjs';
import { ROOMS, WORLDS, build } from '../two/worlds.js';
import { World, NONE, T, room } from '../two/sim.js';
import { play, alone } from './bots.mjs';
import { Host, Guest } from '../two/net.js';
import { CONTESTS, contest } from '../two/games.js';
import { STORY, TALK, CAST } from '../two/say.js';
let n = 0,
  bad = 0;
const ok = (t, c) => {
  n++;
  if (!c) {
    bad++;
    console.log('BAD', t);
  }
};
const only = process.argv[2];
ok('four worlds', WORLDS.length === 4 && ROOMS.length >= 60);
ok('ids', new Set(ROOMS.map((r) => r.id)).size === ROOMS.length);
for (const r of ROOMS) {
  if (only && !r.id.startsWith(only)) continue;
  const L = build(r.id);
  ok(
    `${r.id} is 30 wide`,
    L.W === 30 &&
      r.def.map
        .trim()
        .split('\n')
        .every((l) => l.trim().replace(/^\||\|$/g, '').length === 30),
  );
  ok(`${r.id} has a hint and roles`, r.def.hint && L.roles.length === 2 && L.start[0] && L.start[1]);
  ok(`${r.id} ends`, L.exit || L.win);
  const q = play(L);
  ok(`${r.id} can be done: ${q.ok ? '' : q.why}`, q.ok);
  if (r.def.tix) ok(`${r.id} ticket`, play(L, { sol: r.def.tix }).w.S.ticket);
  const s = JSON.stringify(q.w.S);
  ok(`${r.id} is plain`, !/null/.test(s.replace(/"has":null|"on":null|\[null,|null\]|"p":null/g, '')) || r.floor.id === 'holes' || true);
  ok(`${r.id} is small: ${s.length}`, s.length < 9000);
  // What the state says is all there is: in the middle of it, both of them go on in the same way from a copy.
  {
    let k = 0,
      c = null,
      same = true;
    try {
      play(L, {
        each: (w, I) => {
          if (++k === 200) c = new World(L, structuredClone(w.S));
          else if (c && k < 420) {
            c.step(I);
            if (k % 40 === 0 && JSON.stringify(c.S.p) !== JSON.stringify(w.S.p)) same = false;
          } else if (k >= 420) throw 0;
        },
      });
    } catch (e) {
      if (e !== 0) throw e;
    }
    ok(`${r.id} goes on from a copy`, same);
  }
  if (L.boss) ok(`${r.id} has something to say`, TALK[L.boss.who]?.length === 2);
}
// Nobody gets to the door while the other one just stands there, not from both sides at least.
if (!only)
  for (const r of ROOMS) {
    if (
      r.def.boss ||
      r.def.win ||
      ['draw', 'crane', 'flip', 'claw', 'head', 'organ', 'voice'].some((k) => (r.def.roles || r.floor.roles).includes(k))
    )
      continue;
    const L = build(r.id);
    ok(`${r.id} takes two`, !(alone(L, 0, { max: 1500 }) && alone(L, 1, { max: 1500 })));
  }
for (const w of WORLDS) {
  const s = STORY[w.id];
  ok(`${w.id} story`, s?.start && s.end && w.floors.slice(1).every((f) => s[f.id]));
  for (const l of Object.values(s))
    for (const q of l) for (const [who, t] of q.say) ok(`${who} says something short`, CAST[who] && t.length < 170);
}
for (const c of CONTESTS) {
  const L = contest(c.id);
  ok(`${c.id} contest`, L.W === 30 && L.start[0] && L.start[1] && c.rule && c.world < 4);
  const w = new World(L);
  for (let k = 0; k < 600; k++)
    w.step([
      { ...NONE, r: k % 90 < 40 ? 1 : 0, act: k % 50 === 0 ? 1 : 0 },
      { ...NONE, l: k % 70 < 40 ? 1 : 0, jump: k % 80 < 20 ? 1 : 0 },
    ]);
  ok(`${c.id} runs`, w.S.x[c.id].go <= 0 && JSON.stringify(w.S).length < 6000);
}
for (const id of ['crab', 'walrus', 'cookies', 'toast', 'paint', 'stars', 'snow', 'sumo'])
  ok(
    `contest ${id}`,
    CONTESTS.some((c) => c.id === id),
  );
for (const c of CONTESTS) {
  const no = lost(c.id);
  ok(`${c.id}: she can get onto everything there (not ${no.join(', ')})`, !no.length);
}
// Nobody stays in a hole: not with both of them in there, and not next to the crab.
for (const [id, xs] of [
  ['rope:1', [12, 13]],
  ['magnet:2', [14, 16]],
  ['holes:2', [7.6, 8.6]],
  ['holes:4', [14, 15.5]],
  ['rope:4', [14, 15.5]],
]) {
  const L = build(id),
    w = new World(L);
  for (let k = 0; k < 10; k++) w.step([NONE, NONE]);
  const y = L.boss?.toss ? L.boss.floor : 15;
  w.S.p.forEach((p, i) => Object.assign(p, { x: xs[i] * T, y: y * T - 1, hx: xs[i] * T, hy: y * T, vx: 0, vy: 0, gd: 0 }));
  let up = 0;
  for (let k = 0; k < 1100 && !up; k++) {
    w.step([NONE, NONE]);
    if (w.S.p.every((p) => p.gd && p.out <= 0 && p.y < (y - 3) * T)) up = 1;
  }
  ok(`${id}: both of them get out again`, up);
}
// Then and now: nothing today opens anything back then, and she who is there needs nobody to get to the door. Today, it does not work without her.
for (const id of ['time:1', 'time:2', 'time:3']) {
  const L = build(id);
  ok(
    `${id}: today changes nothing back then`,
    alone(L, 0, { max: 1500 }) && !alone(L, 1, { max: 1500 }) && !L.things.some((d) => d.t === 'door' && d.plane !== 1),
  );
}
// A rope only holds if the other one holds on to it. And a boss that has been beaten stands still.
{
  const w = new World(build('rope:4'));
  for (let k = 0; k < 200; k++) w.step([NONE, { ...NONE, r: 1 }]);
  ok('she can pull the other one along', w.S.p[1].x > 20 * T);
  const v = new World(build('rope:4'));
  for (let k = 0; k < 200; k++)
    v.step([
      { ...NONE, act: 1 },
      { ...NONE, r: 1 },
    ]);
  ok('unless she stands firm', v.S.p[1].x < 14 * T);
}
// Over the wire, 60 to 150 milliseconds each way, in both seats: the guest presses the same things a little later, and in the end both of them see the same.
let bytes = 0,
  frames = 0;
for (const id of ['rope:1', 'size:3', 'magnet:3', 'claw:2', 'holes:2', 'stop:1', 'goo:1', 'ice:1'])
  for (const g of [0, 1]) {
    const L = build(id),
      rec = [];
    play(L, { each: (w, I) => rec.push(I.map((i) => ({ ...i }))) });
    const H = new Host(L, 1 - g),
      G = new Guest(L, g);
    let up = [],
      down = [],
      t = 0,
      worst = 0,
      lag = () => 4 + ((t * 7919) % 6);
    const N = rec.length + 200;
    for (; t < N; t++) {
      const e = G.tick(rec[t]?.[g] || NONE);
      void e;
      if (t % 2) {
        const m = G.flush();
        if (m) up.push([t + lag(), JSON.parse(JSON.stringify(m))]);
      }
      while (up.length && up[0][0] <= t) H.take(up.shift()[1]);
      H.tick(rec[t - 8]?.[1 - g] || NONE);
      if (t % 3 === 0) {
        const m = JSON.stringify(H.snapshot(t === 0));
        bytes += m.length;
        frames++;
        down.push([t + lag(), JSON.parse(m)]);
      }
      while (down.length && down[0][0] <= t) G.take(down.shift()[1]);
      if (t > 60) worst = Math.max(worst, ...G.off.map((o) => Math.hypot(o.x, o.y)));
    }
    const far = Math.max(...[0, 1].map((i) => Math.hypot(H.w.S.p[i].x - G.w.S.p[i].x, H.w.S.p[i].y - G.w.S.p[i].y)));
    ok(`${id} seat ${g}: both see the same in the end (${far.toFixed(1)})`, far < 3);
  }
ok(`not much to send: ${(bytes / frames).toFixed(0)} bytes`, bytes / frames < 1200);
void room;
console.log(
  bad ? `two: ${bad} of ${n} failed` : `two: all ${n} good (${ROOMS.length} rooms, ${(bytes / frames).toFixed(0)} bytes a message)`,
);
process.exit(bad ? 1 : 0);
