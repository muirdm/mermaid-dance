// The adventure with friends: does everybody see the same world, and can two, three or four of them win together? Everything they say to each other goes through JSON, late, as it would over the internet.
import { World, DT, T, BLANK, FEEL, extras, ROCK } from '../action/sim.js';
import { Host, Echo, EVERY } from '../action/share.js';
import { build } from '../action/lowtide.js';
import { build2 } from '../action/jelly.js';
import { build3 } from '../action/rush.js';
import { build4 } from '../action/unlit.js';
import { build5 } from '../action/pipes.js';
import { build6 } from '../action/othersea.js';
import { build7 } from '../action/weather.js';
import { build8 } from '../action/night.js';
import { build9 } from '../action/moon.js';
let dice = 1;
const chance = () => (dice = (dice * 48271) % 2147483647) / 2147483647; // the same delays every time, so that a failure means something
let bad = 0,
  n = 0;
const say = (ok, what) => {
    n++;
    if (!ok) {
      bad++;
      console.log('BAD ', what);
    }
  },
  LEVELS = {
    '1-1': build(),
    '2-1': build2(),
    '3-1': build3(),
    '4-1': build4(),
    '5-1': build5(),
    '6-1': build6(),
    '7-1': build7(),
    '8-1': build8(),
    '9-1': build9(),
  };
// lag: seconds each way. jitter: up to this much more, but never out of order.
export class Party {
  constructor(L, { lag = 0.04, jitter = 0.03, from = null, got = {} } = {}) {
    this.L = L;
    this.t = 0;
    this.lag = lag;
    this.jitter = jitter;
    this.w = new World(L, { from, got });
    this.host = new Host(this.w);
    this.echo = new Map();
    this.mail = [];
    this.said = 0;
    this.most = 0;
    this.lastAt = {};
    this.log = {};
  }
  post(way, m, go) {
    const s = JSON.stringify(m);
    this.said += s.length;
    this.most = Math.max(this.most, s.length);
    const big = s.length > 14000,
      at = big ? this.t + this.lag * 4 : Math.max(this.lastAt[way] || 0, this.t + this.lag + chance() * this.jitter);
    if (!big) this.lastAt[way] = at;
    this.mail.push([at, () => go(JSON.parse(s))]);
  }
  join(seat, more = {}) {
    this.host.come(seat, more);
    const e = new Echo(this.L, { seat, got: { pearls: more.pearls || [] } });
    this.echo.set(seat, e);
    this.post(`d${seat}`, this.host.all(seat), (m) => e.take(m));
    return e;
  }
  leave(seat) {
    this.echo.delete(seat);
    this.host.go(seat);
  }
  events(who, list) {
    for (const e of list) (this.log[who] ||= []).push(e);
  }
  step(keys = {}) {
    this.t += DT;
    for (const [at, go] of this.mail.filter((q) => q[0] <= this.t)) {
      void at;
      go();
    }
    this.mail = this.mail.filter((q) => q[0] > this.t);
    this.w.step([{ ...BLANK, ...(keys[0]?.(this.w.players[0], this.w) || {}) }]);
    const ev = this.w.events.splice(0);
    this.events(0, ev);
    this.host.note(ev);
    const m = this.host.news(DT);
    if (m) for (const [seat, e] of this.echo) this.post(`d${seat}`, m, (q) => this.echo.get(seat) === e && e.take(q));
    this.k = (this.k || 0) + 1;
    for (const [seat, e] of this.echo) {
      e.step([{ ...BLANK, ...(e.full ? keys[seat]?.(e.players[0], e) || {} : {}) }]);
      const v = e.events.splice(0);
      this.events(seat, v);
      e.hear1(v);
      if (e.full && this.k % 4 === 0)
        this.post(`u${seat}`, e.word(), (q) => {
          if (this.echo.get(seat) === e) this.events(0, this.host.hear(seat, q));
        });
    }
  }
  run(s, keys) {
    for (let i = 0; i < s / DT; i++) this.step(keys);
    return this;
  }
  same(what) {
    for (const [seat, e] of this.echo) {
      const real = (o) => o.t !== 'shell';
      const a = new Map(this.w.things.filter(real).map((o) => [o.nid, o])),
        b = new Map(e.things.filter(real).map((o) => [o.nid, o]));
      let off = 0,
        gone = 0;
      for (const [id, o] of a) {
        const q = b.get(id);
        if (!q) gone++;
        else if (Math.hypot(q.x - o.x, q.y - o.y) > 200) off++;
      }
      const more = [...b.keys()].filter((id) => !a.has(id)).length,
        grid = this.w.g.every((v, i) => v === e.g[i]);
      say(
        gone + more <= 2 && off <= 5 && grid && !!this.w.upside === !!e.upside && !!this.w.boss === !!e.boss,
        `${what}: ${seat} sees the same world (missing ${gone}, extra ${more}, elsewhere ${off}, ground ${grid})`,
      );
    }
  }
}
const keysOf = { right: () => ({ r: 1 }), still: () => ({}) };
for (const [id, L] of Object.entries(LEVELS)) {
  const P = new Party(L);
  P.run(0.3);
  const e = P.join(1);
  P.join(2);
  P.run(2.5);
  say(e.full && e.players.length === 3 && P.w.players.length === 3, `${id}: three of them are there`);
  say(!e.players[0].out && e.players[0].ground, `${id}: a newcomer lands on her feet`);
  P.same(`${id} start`);
  const bot = (seed) => {
    let k = seed;
    return (p, w) => {
      k++;
      return {
        r: Math.floor(k / 300) % 5 !== 4 ? 1 : 0,
        l: Math.floor(k / 300) % 5 === 4 ? 1 : 0,
        jump: Math.floor((k + seed * 7) / 50) % 3 < 2 ? 1 : 0,
        spin: Math.floor(k / 23) % 4 === 0 ? 1 : 0,
        shot: Math.floor(k / 61) % 5 === 0 ? 1 : 0,
      };
    };
  };
  const keys = { 0: bot(10), 1: bot(55), 2: bot(90) };
  P.said = 0;
  P.most = 0;
  P.run(40, keys);
  console.log(
    `${id}: ${(P.said / 40 / 1024 / 2).toFixed(0)} KB a second to each friend, at most ${(P.most / 1024).toFixed(1)} KB at once; ${P.w.things.filter((o) => o.foe).length} bad guys, ${P.w.things.filter((o) => o.foe && o.tough).length} tough`,
  );
  P.run(1.5);
  P.same(`${id} after 40 seconds`);
  for (const [seat, q] of P.echo) {
    const mine = q.players[0],
      p = P.host.player(seat);
    say(
      Math.hypot(mine.x - p.x, mine.y - p.y) < 140 || mine.out || p.out || mine.down,
      `${id}: the host knows where ${seat} is (${Math.round(Math.hypot(mine.x - p.x, mine.y - p.y))} off)`,
    );
  }
  const many = P.w.things.filter((o) => o.foe).length;
  P.leave(1);
  P.leave(2);
  P.run(0.5);
  say(
    P.w.players.length === 1 &&
      P.w.party === 1 &&
      P.w.things.filter((o) => o.foe).length <= many &&
      !P.w.things.some((o) => o.extra || o.tough),
    `${id}: when they leave, so do the extra ones`,
  );
}
// what they can do for each other, and what a friend does on her own screen that everybody has to see
{
  const flat = (things = []) => {
      const W = 60,
        H = 20,
        g = new Uint8Array(W * H);
      for (let x = 0; x < W; x++) for (let y = 15; y < H; y++) g[y * W + x] = ROCK;
      return { W, H, g, wet: new Uint8Array(W * H), things, flows: [], marks: [], start: { x: 20 * T, y: 15 * T } };
    },
    two = (things) => {
      const P = new Party(flat(things));
      const e = P.join(1);
      P.run(2);
      return [P, e, P.w.players[0], e.players[0]];
    },
    G = 15 * T;
  {
    const [P, e, a, b] = two();
    a.x = 20 * T;
    b.x = 23 * T;
    a.face = 1;
    P.run(0.3);
    P.run(0.05, { 0: () => ({ shot: 1 }) });
    P.run(0.8);
    say(b.shield > 0, 'a bubble that touches a friend keeps her safe');
    const h = b.hearts;
    b.hurt(1);
    say(b.hearts === h && !b.shield, 'once');
    b.safe = 0;
    b.face = -1;
    P.run(0.05, { 1: () => ({ shot: 1 }) });
    P.run(0.8);
    say(a.shield > 0, 'and it works the other way around');
    void e;
  }
  {
    const [P, , a, b] = two();
    a.x = 12 * T;
    P.run(0.2);
    b.safe = 0;
    b.hearts = 1;
    b.hurt(1);
    P.run(0.5);
    say(b.down > 0 && P.host.player(1).down, 'out of hearts: a bubble, and not the end');
    P.run(9, { 0: () => ({ r: a.x < b.x - 40 ? 1 : 0 }) });
    say(!b.down && b.hearts === 3 && !P.w.era, 'a friend pops it');
    for (const p of [a, b]) {
      p.safe = 0;
      p.hearts = 1;
      p.hurt(1);
    }
    P.run(4);
    say(
      P.w.era === 1 && !a.down && !b.down && a.hearts === a.max && b.hearts === b.max,
      'if everybody is in one, they all start again from the clam',
    );
  }
  {
    const [P, , a, b] = two();
    a.x = 20 * T;
    b.x = 20 * T;
    P.run(0.2);
    let top = 1e9;
    P.run(2.2, {
      1: (p) => {
        top = Math.min(top, p.y);
        return { jump: 1 };
      },
    });
    say(G - top > 4.2 * T, `jumping off a friend's head goes high: ${((G - top) / T).toFixed(1)} blocks`);
  }
  {
    const [P, e, , b] = two([{ t: 'barnacle', x: 30 * T, y: G }]);
    b.x = 23 * T;
    P.run(8, { 1: (p, w) => ({ spin: w.shots.some((s) => !s.ours && !s.mine && Math.abs(s.x - p.x) < 90) ? 1 : 0 }) });
    say(
      !P.w.things.some((o) => o.t === 'barnacle') && !e.things.some((o) => o.t === 'barnacle'),
      'a friend can knock a pebble back, and it hits',
    );
  }
  {
    const [P, e, , b] = two([{ t: 'crab', x: 25 * T, y: G, speed: 0.001 }]);
    const c = P.w.things.find((o) => o.t === 'crab');
    c.tough = 1;
    P.run(0.3);
    b.x = 23.5 * T;
    P.run(0.1, { 1: () => ({ spin: 1 }) });
    P.run(0.4);
    say(!c.dead && !c.tough, 'the first hit knocks off the saucepan');
    P.run(0.6);
    P.run(0.1, { 1: () => ({ spin: 1 }) });
    P.run(0.5);
    say(c.dead && !e.things.some((o) => o.nid === c.nid), 'the second one counts');
  }
  {
    const P = new Party(LEVELS['6-1']),
      e = P.join(1);
    P.run(2);
    const v = e.things.find((o) => o.t === 'bell' && !o.up),
      b = e.players[0];
    b.x = v.x - 40;
    b.y = v.y - 2;
    P.run(0.3);
    P.run(0.1, { 1: () => ({ spin: 1 }) });
    P.run(0.8);
    say(P.w.upside && e.upside, 'a friend rings a bell, and the world turns over for everybody');
    P.run(3);
    P.same('the other way up');
  }
  {
    const L = LEVELS['1-1'],
      P = new Party(L, { got: { pearls: [0, 1, 2] } });
    P.join(1, { pearls: [0] });
    P.run(1);
    say(
      [1, 2].every((k) => P.w.things.some((o) => o.t === 'pearl' && o.n === k)) && !P.w.things.some((o) => o.t === 'pearl' && o.n === 0),
      'pearls that only one of them still needs are there',
    );
  }
  {
    const P = new Party(LEVELS['1-1']);
    P.join(1);
    P.run(1.5);
    const bad1 = [null, [], ['beat'], ['beat', 1e9, 'x'], ['smash', NaN, 1], ['boss'], ['clam', 'a'], ['gate', {}], ['wake', null, null]];
    P.host.hear(1, { p: ['x'], a: bad1.slice(1), e: [null, { e: 'boss' }, { e: 'jump', x: 'nope' }], era: 0 });
    P.host.hear(1, {});
    P.host.hear(3, { a: [['flip', false]] });
    P.run(1);
    say(
      P.w.players.every((p) => Number.isFinite(p.x) && Number.isFinite(p.y)) && P.w.things.every((o) => Number.isFinite(o.x)),
      'nonsense from somebody else does no harm',
    );
  }
}
// how many
for (const [id, L] of Object.entries(LEVELS)) {
  const count = (k) => {
      const w = new World(L);
      w.team = true;
      w.players[0].x = -9999;
      w.crowd(k);
      w.players[0].x = L.start.x;
      const f = w.things.filter((o) => o.foe);
      return [f.length, f.reduce((s, o) => s + 1 + (o.tough || 0), 0)];
    },
    c = [1, 2, 3, 4].map(count);
  console.log(`${id}: bad guys ${c.map((q) => q[0]).join(', ')}; hits it takes ${c.map((q) => q[1]).join(', ')}`);
  say(c[1][0] > c[0][0] && c[2][0] > c[1][0] && c[3][0] > c[2][0] && c[3][1] > c[0][1] * 2, `${id}: more friends, more trouble`);
}
// whoever is at the end, against one to four who mostly just hit things. Alone it is like it always was. Together they need each other.
// Somebody who knows what the stars and the dust are for.
const wise = (p, w, b, n0, mem) => {
  const k = {},
    B = w.L.boss,
    was = mem.was || {},
    tap = (n) => {
      k[n] = was[n] ? 0 : 1;
    },
    go = (x, m = 18) => {
      if (x - p.x > m) k.r = 1;
      else if (p.x - x > m) k.l = 1;
    },
    leap = () => {
      if (p.ground || (p.dbl && p.vy > -50)) tap('jump');
      else k.jump = was.jump || p.vy < -90 ? 1 : 0;
    },
    low = w.players.find((q) => q !== p && q.down);
  if (b.soft || b.st === 'lull') {
    go(b.x + (p.x > b.x ? 90 : -90), 24);
    if (b.soft && Math.abs(p.x - b.x) < 190) tap('spin');
  } else if (low) go(low.x, 20);
  else if (b.t === 'owl') {
    if (b.st === 'swoop' && b.tm > 0.35 && Math.abs(b.x - p.x) < 380) k[p.x > b.x ? 'l' : 'r'] = 1;
    else {
      const l = w.things.filter((o) => o.t === 'wish' && o.k === 'boss' && !o.on);
      const o = l[n0 % (l.length || 1)];
      if (o) {
        go(o.x, 16);
        if (Math.abs(p.x - o.x) < 70) leap();
      }
    }
  } else if ((b.st === 'cast' && b.tm > 0.4) || b.st === 'drop') {
    if (Math.abs(p.x - b.x) < 190) k[p.x > b.x ? 'r' : 'l'] = 1;
  } else if (b.st === 'drag') {
    if (b.tm > 0.5 && Math.abs(p.x - b.x) < 330) k.jump = 1;
  } else
    go(
      B.dust.map(([a, z]) => ((a + z + 1) / 2) * T).sort((x, y) => Math.abs(x - w.players[0].x) - Math.abs(y - w.players[0].x))[0] +
        n0 * 26 -
        40,
      30,
    );
  const s = w.shots.find((q) => !q.ours && Math.hypot(q.x - p.x, q.y - p.y + 40) < 140),
    v = w.things.find((o) => (o.t === 'wave' || o.t === 'hopper') && !o.dead && Math.abs(o.x - p.x) < 130 && Math.abs(o.y - p.y) < 100);
  if (s || (v && v.t === 'hopper')) tap('spin');
  if (v && v.t === 'wave') k.jump = 1;
  mem.was = k;
  return k;
};
const brawl = (n0) => {
  let was = 0;
  const mem = {};
  return (p, w) => {
    const b = w.boss,
      k = {};
    if (!b) return { r: p.x < w.L.boss.wake + 3 * T ? 1 : 0 };
    if (b.t === 'owl' || b.t === 'hook') return wise(p, w, b, n0, mem);
    if (b.t !== 'claude' && b.t !== 'hair' && b.t !== 'under') {
      const t = p.w.t + n0 * 1.3;
      return { [Math.floor(t * (b.t === 'eel' ? 0.7 : 0.5)) % 2 ? 'l' : 'r']: 1, jump: Math.floor(t * 2) % 2, spin: Math.floor(t * 4) % 2 };
    }
    const d = b.x - p.x,
      c = Math.floor(p.w.t * 60 + n0 * 13),
      low = w.players.find((q) => q !== p && q.down);
    if (low && Math.abs(low.x - p.x) > 30) k[low.x > p.x ? 'r' : 'l'] = 1;
    else if (b.soft) {
      if (Math.abs(d) > 95) k[d > 0 ? 'r' : 'l'] = 1;
    } else if (Math.abs(d) < 230) k[d > 0 ? 'l' : 'r'] = 1;
    const s = w.shots.find((q) => !q.ours && Math.hypot(q.x - p.x, q.y - p.y + 40) < 150),
      v = w.things.find((o) => (o.t === 'wave' || (o.foe && !o.spiky)) && Math.abs(o.x - p.x) < 120 && Math.abs(o.y - p.y) < 90),
      tapper = w.things.find((o) => (o.t === 'plug' || (o.t === 'lamp' && !o.on)) && Math.abs(o.y - p.y) < 200);
    if (!b.soft && tapper && (b.t === 'under' || b.t === 'angler') && !low) {
      delete k.l;
      delete k.r;
      const x = tapper.x - p.x;
      if (Math.abs(x) > 70) k[x > 0 ? 'r' : 'l'] = 1;
      else k.spin = c % 20 < 8 ? 1 : 0;
    }
    if (s || (b.soft && Math.abs(d) < 170) || (v && v.t !== 'wave')) k.spin = c % 16 < 8 ? 1 : 0;
    if ((v && v.t === 'wave') || (b.st === 'roll' && Math.abs(d) < 240) || (b.t === 'eel' && b.soft && p.y - b.y > 60)) k.jump = 1;
    was = k.spin;
    void was;
    return k;
  };
};
for (const [id, L] of Object.entries(LEVELS)) {
  const row = [];
  for (const k of [1, 2, 3, 4]) {
    let tot = 0,
      wipes = 0,
      sunk = 0,
      won = 0,
      R = 2;
    dice = 7 + k;
    for (let i = 0; i < R || (k > 1 && !won && i < 6); i++) {
      const P = new Party(L, { from: { x: L.boss.wake - T * 2, y: L.boss.y } });
      P.w.rolls = 100 + i;
      P.run(0.2);
      for (let s = 1; s < k; s++) P.join(s);
      P.run(1.6);
      const keys = {};
      for (let s = 0; s < k; s++) keys[s] = brawl(s);
      let t = 0;
      while (!P.w.beaten && t < 300) {
        P.run(0.5, keys);
        t += 0.5;
      }
      if (P.w.beaten) won++;
      tot += t;
      wipes += P.w.era;
      P.run(6, keys);
      if (k > 1)
        say(
          [...P.echo.values()].every((e) => !e.locked && !e.boss && !!e.beaten === !!P.w.beaten) || !P.w.beaten,
          `${id}: everybody sees that it is over`,
        );
      sunk += Object.values(P.log)
        .flat()
        .filter((e) => e.e === 'sunk' && !e.far && e.by === undefined).length;
    }
    row.push(`${k}: ${won}/${R} in ${Math.round(tot / R)}s, ${(sunk / R).toFixed(1)} bubbles, ${(wipes / R).toFixed(1)} restarts`);
    if (k > 1) say(won >= 1, `${id}: ${k} together can win`);
  }
  console.log(`${id} boss: ${row.join(' | ')}`);
}
console.log(bad ? `share: ${bad} of ${n} bad` : `share: all ${n} good`);
if (process.argv[1].endsWith('share.test.mjs')) process.exitCode = bad ? 1 : 0;
// At home, a friend stands at the same door on every screen, whatever its shape.
{
  const { placed, found, follow } = await import('../action/share.js'),
    { cove } = await import('../action/cove.js');
  const a = cove(false).home,
    b = cove(true).home,
    w = new World(cove(false), { players: [{}] }),
    p = w.players[0];
  for (const [i, off] of [
    [0, a.at[0]],
    [1, -a.at[1]],
    [2, 0],
  ]) {
    p.x = a.x + off;
    p.y = a.y - 192;
    const q = found(JSON.parse(JSON.stringify(placed(p, a))), b),
      want = b.x + [b.at[0], -b.at[1], 0][i];
    if (Math.abs(q[0] - want) > 1 || Math.abs(q[1] - (b.y - 192)) > 1) throw new Error('A friend at home stands somewhere else');
    const r = {};
    follow(r, q, w, 0.05);
    if (Math.abs(r.x - want) > 1) throw new Error('A friend at home does not move');
  }
  if (found(['a'], b) || found([Infinity, 0], b)) throw new Error('Nonsense about where a friend is was believed');
  console.log('Friends at home stand at the same doors on every screen');
}
