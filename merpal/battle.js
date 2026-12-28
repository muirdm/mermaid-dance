// A fight. Everybody picks, and then everything happens, the fastest first. All of it is numbers in one plain object, so it can be sent to somebody else, or played a thousand times by robots.
import { PALS, MOVES, effect, comboOf, ITEMS } from './dex.js';
import { stats, nameOf } from './grow.js';
// Wild ones are scared, not trained: they hit softer, and the little ones at the start much softer.
const grownUp = (lv) => Math.max(0, Math.min(1, (lv - 3) / 8)),
  wildHit = (lv) => 0.56 + 0.29 * grownUp(lv);
export const FIZZ = 5,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rnd = (B) => {
  B.r = (Math.imul(B.r, 1664525) + 1013904223) >>> 0;
  return B.r / 4294967296;
};
// What a place does to a fight: these types are a bit stronger there.
export const PLACES = {
  beach: { name: 'The beach', up: [] },
  kelp: { name: 'Deep in the kelp', up: ['kelp'] },
  low: { name: 'Low tide', up: ['shell'] },
  high: { name: 'High tide', up: ['current'] },
  dark: { name: 'Darkness', up: ['ink', 'glow'] },
  storm: { name: 'Thunderstorm', up: ['spark', 'current'] },
  deck: { name: 'A rocking deck', up: [], rock: 1 },
  wreck: { name: 'The wrecks', up: ['ink', 'shell'] },
  ice: { name: 'On thin ice', up: ['current'] },
  snow: { name: 'In the whiteout', up: ['glow'] },
  forge: { name: 'The hot floor', up: ['spark'] },
  lava: { name: 'Next to the lava', up: ['shell', 'kelp'] },
  park: { name: 'A hundred thousand lights', up: ['glow', 'spark'] },
  tent: { name: 'In the ring', up: ['ink'] },
  court: { name: 'Where nothing moves', up: [] },
  clock: { name: 'Between the wheels', up: ['shell'] },
};
export const TRICKS = {
  smoke: 'Smoke bomb! The next hit on each of their pals misses.',
  net: 'A net! Somebody is stuck.',
  steal: 'They stole your fizz!',
  cage: 'Their pals hide behind iron bars.',
  anchor: 'An anchor chain! Everybody is slower.',
  snack: 'Emergency sandwich!',
  bomb: 'BOOM!',
  fuse: 'Somebody has lit a fuse...',
  rage: 'Now it is personal!',
  chill: 'Brrr! Your fizz freezes.',
  heat: 'The floor is getting hot!',
  crescendo: 'Louder! Louder!',
  wind: 'Somebody winds it up again!',
  door: 'The door turns! Somebody else, please.',
  mirror: 'Whatever you can do, they can do, too.',
  thorns: 'Careful! Pins everywhere!',
  quiet: 'SHHH! That was much too loud!',
  wheel: 'Round and round it goes...',
  rewind: 'The clock turns back!',
  tick: 'Tick... tock... tick... Hold on to something!',
  bong: 'BONG!',
};
// What she remembers about somebody's trick, once she has seen it.
export const RULES = {
  smoke: 'Now and then, the first hit on each of the pals here misses.',
  net: 'Every three turns, a net catches your strongest pal.',
  steal: 'Fizz that you save up gets stolen.',
  cage: 'Every pal here starts behind a shield.',
  anchor: 'All your pals are slow here.',
  snack: 'Tired pals get a sandwich here. Twice.',
  bomb: 'One turn after the fuse is lit, it goes boom. Brace helps.',
  rage: 'The last pal gets very angry.',
  chill: 'Every other turn, each of your pals loses one fizz. Do not save it up.',
  heat: 'Everybody on the field gets a bit weaker every turn, on both sides. Be quick.',
  crescendo: 'Every three turns, they all hit harder. Do not take too long.',
  wind: 'Every pal gets up again once.',
  door: 'Every three turns, one of your pals has to swap with somebody else.',
  mirror: 'If one of your pals gets stronger, so do all of theirs.',
  thorns: 'Whoever hits them gets hurt a little, too. A few big hits are better than many small ones.',
  quiet: 'Moves that cost three fizz or more hurt whoever uses them.',
  wheel: 'Every three turns, the wheel decides what happens. It is not on anybody’s side.',
  rewind: 'Every four turns, their pals get back some of the health that they have just lost. Finish somebody off before that.',
  bong: 'Every four turns, the bell stuns everybody who does not brace or have a shield.',
};

function unit(B, p, owner, i, side) {
  const s = stats(p);
  return {
    u: B.next++,
    k: p.k,
    t: PALS[p.k].t,
    lv: p.lv,
    name: nameOf(p),
    odd: p.odd || 0,
    owner,
    i,
    side,
    hp: s.max,
    max: s.max,
    atk: s.atk,
    def: s.def,
    spd: s.spd,
    mv: p.mv.slice(),
    fz: 1,
    up: { atk: 0, def: 0, spd: 0 },
    mark: null,
    stun: 0,
    dizzy: 0,
    ache: 0,
    weak: 0,
    shield: 0,
    guard: 0,
    taunt: 0,
    dodge: 0,
    hit: 0,
    show: 0,
    did: [0, 0],
    ...(p.big ? { big: p.big, hp: Math.round(s.max * p.big), max: Math.round(s.max * p.big) } : {}),
  };
}
// players: [{ seat, name, team: [pals] }]. foes: pals, or for a friendly fight, players2. on: how many stand there at the same time on each side.
export function begin({
  kind = 'wild',
  players,
  foes = [],
  players2 = null,
  on = null,
  seed = 1,
  place = 'beach',
  trick = null,
  wit = 0.6,
  name = '',
  who = null,
  lose = true,
}) {
  const n = on || Math.max(2, players.length),
    B = {
      kind,
      r: (seed * 7919 + 17) >>> 0,
      next: 1,
      round: 0,
      place,
      trick,
      wit,
      name,
      who,
      lose,
      on: [n, on || (kind === 'duel' ? n : Math.min(foes.length, Math.max(n, 1)))],
      crew: [],
      foes: foes.map((p) => ({ ...p })),
      field: [[], []],
      out: [],
      got: [],
      gone: [],
      over: null,
      seen: [],
      tricked: 0,
    };
  players.forEach((p) =>
    B.crew.push({ seat: p.seat, name: p.name, side: 0, team: p.team.map((q) => ({ ...q })), hp: p.team.map(() => 1), n: 0 }),
  );
  (players2 || []).forEach((p) =>
    B.crew.push({ seat: p.seat, name: p.name, side: 1, team: p.team.map((q) => ({ ...q })), hp: p.team.map(() => 1), n: 0 }),
  );
  for (const side of [0, 1]) {
    const C = B.crew.filter((c) => c.side === side);
    if (!C.length) continue;
    for (let k = 0; k < B.on[side]; k++) C[k % C.length].n++;
    for (const c of C) for (let k = 0; k < c.n; k++) send(B, c);
  }
  if (!players2) for (let k = 0; k < B.on[1]; k++) foe(B);
  if (trick === 'cage') for (const u of B.field[1]) u.shield = Math.round(u.max * 0.45);
  return B;
}
// Somebody comes to help while it is already going on.
export function join(B, p) {
  if (B.over || B.crew.some((c) => c.seat === p.seat)) return [];
  const C = B.crew.filter((c) => !c.side),
    extra = B.field[0].length > C.length ? C.find((c) => c.n > 1) : null;
  B.crew.push({ seat: p.seat, name: p.name, side: 0, team: p.team.map((q) => ({ ...q })), hp: p.team.map(() => 1), n: 1 });
  const ev = [{ e: 'join', name: p.name, seat: p.seat }];
  if (extra) {
    extra.n--;
    const us = B.field[0].filter((u) => u.owner === extra.seat),
      u = us.at(-1);
    rest(B, u);
    B.field[0] = B.field[0].filter((q) => q !== u);
    ev.push({ e: 'away', u: u.u });
  } else B.on[0]++;
  const u = send(B, B.crew.at(-1));
  ev.push({ e: 'in', unit: snap(u) });
  return ev;
}
// Everything about it that has to be remembered: how it is, how often it attacked and helped (did), and who stood next to it (met).
const rest = (B, u) => {
  const c = B.crew.find((q) => q.seat === u.owner && q.side === u.side);
  if (!c) return;
  c.hp[u.i] = Math.max(0, u.hp / u.max);
  const d = ((c.did ||= {})[u.i] ||= [0, 0]);
  d[0] += u.did[0];
  d[1] += u.did[1];
  u.did = [0, 0];
};
const meet = (B, c, u) => {
  for (const v of B.field[u.side]) {
    const o = B.crew.find((q) => q.seat === v.owner && q.side === v.side);
    for (const [x, i, k] of [
      [c, u.i, v.k],
      [o, v.i, u.k],
    ]) {
      const L = ((x.met ||= {})[i] ||= []);
      if (!L.includes(k)) L.push(k);
    }
  }
};
function send(B, c, want = -1) {
  const used = B.field[c.side].filter((u) => u.owner === c.seat).map((u) => u.i),
    i = want >= 0 && c.hp[want] > 0 && !used.includes(want) ? want : c.team.findIndex((_, k) => c.hp[k] > 0 && !used.includes(k));
  if (i < 0) return null;
  const u = unit(B, c.team[i], c.seat, i, c.side);
  u.hp = Math.max(1, Math.round(u.max * c.hp[i]));
  meet(B, c, u);
  B.field[c.side].push(u);
  return u;
}
function foe(B) {
  const p = B.foes.shift();
  if (!p) return null;
  const u = unit(B, p, -1, B.gone.length + B.field[1].length, 1);
  u.wild = B.kind === 'wild';
  if (u.wild && !u.big) u.hp = u.max = Math.round(u.max * (1 + 0.3 * grownUp(u.lv))); // there has to be time to make friends
  u.rare = PALS[p.k].rare;
  B.field[1].push(u);
  if (!B.seen.includes(p.k)) B.seen.push(p.k);
  return u;
}
export const snap = (u) => JSON.parse(JSON.stringify(u)),
  all = (B) => [...B.field[0], ...B.field[1]],
  find = (B, id) => all(B).find((u) => u.u === id),
  alive = (B, s) => B.field[s].filter((u) => u.hp > 0);
export const canUse = (u, m) => u.fz >= (MOVES[m]?.c ?? 99);
export const strength = (u, k) => {
  const s = u.up[k];
  return u[k] * (s >= 0 ? 1 + s * 0.25 : 1 / (1 - s * 0.25));
};
export const typeOf = (u, m) => MOVES[m].type || null;
// How much would that hurt?
export function guess(B, a, b, m) {
  const q = typeof m === 'string' ? MOVES[m] : m;
  if (!q.p) return 0;
  const t = q.type,
    e = t ? effect(t, b.t) : 1;
  let x = (((2 * a.lv) / 5 + 2) * q.p * (strength(a, 'atk') / Math.max(1, strength(b, 'def') * (q.pierce ? 0.5 : 1)))) / 50 + 2;
  x *= e * (t && t === a.t ? 1.2 : 1) * (t && PLACES[B.place]?.up.includes(t) ? 1.2 : 1);
  if (q.grudge) x *= 1.7 - (a.hp / a.max) * 0.9;
  if (b.guard) x *= 0.5;
  if (b.weak) x *= 1.4;
  if (q.to === 'all' && alive(B, b.side).length > 1) x *= 0.86;
  if (a.wild && !a.big) x *= wildHit(a.lv);
  if (B.round > 20) x *= 1 + (B.round - 20) * 0.15;
  return e ? Math.max(1, x) : 0;
}
// How likely is it to come along?
export function chance(B, u, item = null) {
  if (B.kind !== 'wild' || u.never) return 0;
  let x = [0, 0.52, 0.32, 0.15, 0.05, 0.18][u.rare] * (0.75 + 1.7 * (1 - u.hp / u.max));
  const mood = PALS[u.k].mood;
  if (mood === 'timid') x *= u.hit ? 0.75 : 1.7;
  if (mood === 'proud' && u.hp / u.max < 0.4) x *= 1.75;
  if (mood === 'playful' && u.show) x *= 1.9;
  if (mood === 'hungry' && item) x *= 1.5;
  if (u.stun || u.dizzy) x *= 1.15;
  const lv = Math.max(...B.crew.flatMap((c) => c.team.map((p) => p.lv)));
  x *= clamp(1 + (lv - u.lv) * 0.05, 0.35, 1.35);
  return clamp(x * (ITEMS[item]?.n || 1), 0.02, 0.97);
}

/* ---------- one round ---------- */
// picks: { unit: { a: 'move', m, to } or { a: 'swap', i } or { a: 'friend', to, item } or { a: 'item', item, to } or { a: 'run' } }. Returns everything that happened, in order.
export function turn(B, picks) {
  const ev = [],
    say = (e, o) => ev.push({ e, ...o });
  B.round++;
  say('round', { n: B.round });
  for (const u of all(B)) {
    u.guard = 0;
    if (u.show) u.show--;
  }
  const acts = all(B)
    .filter((u) => u.hp > 0)
    .map((u) => {
      let p = picks[u.u];
      if (!p) p = u.owner < 0 ? think(B, u, B.wit) : { a: 'move', m: free(u), to: 0 };
      if (p.a === 'move' && (!u.mv.includes(p.m) || !canUse(u, p.m))) p = { a: 'move', m: free(u), to: p.to };
      const q = p.a === 'move' ? MOVES[p.m] : null,
        first =
          p.a === 'swap'
            ? 9
            : p.a === 'run'
              ? 8
              : p.a === 'item'
                ? 7
                : p.a === 'friend'
                  ? -1
                  : q.guard || q.taunt || q.dodge || q.shield
                    ? 5
                    : q.first
                      ? 4
                      : 0;
      return { u, p, key: first * 1000 + strength(u, 'spd') + rnd(B) * 0.5 };
    })
    .sort((a, b) => b.key - a.key);
  for (const { u, p } of acts) {
    if (B.over || u.hp <= 0 || !find(B, u.u)) continue;
    if (p.a === 'swap') {
      swap(B, u, p.i, say);
      continue;
    }
    if (p.a === 'item') {
      potion(B, u, p, say);
      continue;
    }
    if (p.a === 'run') {
      if (B.kind === 'duel') continue;
      if (B.kind === 'pirate' || rnd(B) < 0.62 + (B.runs = (B.runs || 0) + 1) * 0.15 || PALS[B.field[1][0]?.k]?.rare < 2) {
        B.over = 'fled';
        say('fled', {});
      } else say('stuck', { u: u.u });
      continue;
    }
    if (u.stun) {
      u.stun = 0;
      say('stunned', { u: u.u });
      continue;
    }
    if (p.a === 'friend') {
      friend(B, u, p, say);
      check(B, say);
      continue;
    }
    move(B, u, p, say);
    check(B, say);
  }
  if (!B.over) end(B, say);
  return ev;
}
const free = (u) => u.mv.find((m) => MOVES[m].p && !MOVES[m].c) || u.mv.find((m) => canUse(u, m)) || u.mv[0];
function swap(B, u, i, say) {
  const c = B.crew.find((q) => q.seat === u.owner && q.side === u.side);
  if (!c || !(c.hp[i] > 0) || B.field[u.side].some((q) => q.owner === u.owner && q.i === i)) return;
  rest(B, u);
  const at = B.field[u.side].indexOf(u);
  say('away', { u: u.u });
  const v = unit(B, c.team[i], c.seat, i, u.side);
  v.hp = Math.max(1, Math.round(v.max * c.hp[i]));
  v.fz = Math.max(1, u.fz - 1);
  B.field[u.side].splice(at, 1);
  meet(B, c, v);
  B.field[u.side].splice(at, 0, v);
  say('in', { unit: snap(v) });
}
function potion(B, u, p, say) {
  const q = ITEMS[p.item]?.use,
    v = alive(B, u.side).find((w) => w.u === p.to) || u;
  if (!q || B.kind === 'duel') return;
  say('item', { u: u.u, to: v.u, item: p.item });
  if (q.heal) heal(v, v.max * q.heal, say);
  if (q.up) up(v, q.up, say);
  if (q.fizz) {
    v.fz = FIZZ;
    say('fizz', { u: v.u, fz: v.fz });
    v.ache = v.dizzy = v.stun = v.weak = 0;
    v.mark = null;
    say('clean', { u: v.u });
  }
}
function friend(B, u, p, say) {
  const b = find(B, p.to) || alive(B, 1)[0];
  if (!b || b.hp <= 0) return;
  const c = chance(B, b, p.item),
    x = rnd(B),
    ok = x < c;
  say('friend', { u: u.u, to: b.u, item: p.item || null, steps: ok ? 3 : Math.min(2, Math.floor((c / Math.max(x, 0.01)) * 3)), ok });
  if (!ok) return;
  B.got.push({ k: b.k, lv: b.lv, odd: b.odd });
  B.field[1] = B.field[1].filter((q) => q !== b);
}
function up(u, o, say) {
  for (const k in o) {
    const was = u.up[k];
    u.up[k] = clamp(was + o[k], -4, 4);
    if (u.up[k] !== was) say('up', { u: u.u, k, by: u.up[k] - was });
  }
}
const heal = (u, x, say) => {
  const h = Math.min(u.max - u.hp, Math.round(x));
  if (h > 0 && u.hp > 0) {
    u.hp += h;
    say('heal', { u: u.u, n: h, hp: u.hp });
  }
};
function hurt(B, b, x, say, o = {}) {
  let d = Math.max(1, Math.round(x));
  if (b.shield > 0) {
    const s = Math.min(b.shield, d);
    b.shield -= s;
    d -= s;
    say('shield', { u: b.u, left: b.shield });
  }
  b.hp = Math.max(0, b.hp - d);
  say('hit', { u: b.u, n: d, hp: b.hp, ...o });
  if (b.hp <= 0) say('ko', { u: b.u, name: b.name });
  return d;
}
function aim(B, u, p, q) {
  const them = alive(B, 1 - u.side),
    us = alive(B, u.side);
  if (q.to === 'all') return them;
  if (q.to === 'self') return [u];
  if (q.to === 'team') return us;
  if (q.to === 'ally') return [us.find((v) => v.u === p.to) || us.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0]];
  const loud = them.find((v) => v.taunt);
  let b = loud || them.find((v) => v.u === p.to) || them[0];
  if (u.dizzy && rnd(B) < 0.45) {
    const o = them.filter((v) => v !== b).concat(us.filter((v) => v !== u));
    if (o.length) b = o[Math.floor(rnd(B) * o.length)];
  }
  return b ? [b] : [];
}
function move(B, u, p, say) {
  const q = MOVES[p.m];
  u.fz -= q.c;
  const L = aim(B, u, p, q);
  say('move', { u: u.u, m: p.m, to: L.map((b) => b.u), fz: u.fz });
  u.did[q.p ? 0 : 1]++;
  if (q.guard) {
    u.guard = 1;
    u.fz = Math.min(FIZZ, u.fz + q.fizz);
    say('guard', { u: u.u, fz: u.fz });
  } else if (q.fizz && !q.p)
    for (const v of L) {
      v.fz = Math.min(FIZZ, v.fz + q.fizz);
      say('fizz', { u: v.u, fz: v.fz });
    }
  if (q.taunt) {
    u.taunt = q.taunt;
    say('taunt', { u: u.u });
  }
  if (!q.p) {
    for (const v of L) {
      if (q.heal) heal(v, v.max * q.heal, say);
      if (q.clean) {
        v.ache = v.dizzy = v.stun = v.weak = 0;
        v.mark = null;
        for (const k in v.up) v.up[k] = Math.max(0, v.up[k]);
        say('clean', { u: v.u });
      }
      if (q.shield) {
        v.shield = Math.max(v.shield, Math.round(v.max * q.shield));
        say('dome', { u: v.u, n: v.shield });
      }
      if (q.dodge) {
        v.dodge = 1;
        say('cloud', { u: v.u });
      }
      if (q.up) up(v, q.up, say);
      if (v.side !== u.side) {
        if (q.down) up(v, neg(q.down), say);
        if (q.stun && rnd(B) < q.stun * tough(v)) {
          v.stun = 1;
          say('stun', { u: v.u });
        }
      }
    }
    return;
  }
  let dealt = 0;
  for (const b of L) for (let k = 0; k < (q.times || 1) && b.hp > 0; k++) dealt += strike(B, u, b, q, say);
  if (B.trick === 'quiet' && u.side === 0 && q.c > 2 && u.hp > 1) {
    say('trick', { t: 'quiet', u: u.u });
    hurt(B, u, Math.min(u.hp - 1, u.max * 0.14), say, { self: 1 });
  }
  if (B.trick === 'thorns' && u.side === 0 && dealt && u.hp > 1)
    hurt(B, u, Math.min(u.hp - 1, u.max * 0.045 * (q.times || 1) * L.length), say, { self: 1 });
  if (q.drain) heal(u, dealt * q.drain, say);
  if (q.back && dealt) hurt(B, u, Math.min(u.hp - 1, dealt * q.back) || 1, say, { self: 1 });
  if (q.up) up(u, q.up, say);
}
const neg = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, -v])),
  tough = (v) => (v.big ? 0.4 : 1);
function strike(B, u, b, q, say) {
  if (b.dodge) {
    b.dodge = 0;
    say('miss', { u: b.u });
    return 0;
  }
  const e = q.type ? effect(q.type, b.t) : 1,
    big = rnd(B) < 0.06;
  if (!e) {
    say('none', { u: b.u });
    return 0;
  }
  b.hit = 2;
  const d = hurt(B, b, guess(B, u, b, q) * (0.92 + rnd(B) * 0.16) * (big ? 1.5 : 1), say, { by: u.u, t: q.type, e, big });
  let sum = d;
  if (q.type) {
    const c = b.mark && comboOf(b.mark.t, q.type);
    if (c) {
      const was = b.mark.t;
      b.mark = null;
      sum += burst(B, u, b, c, [was, q.type], say);
    } else if (b.hp > 0) {
      b.mark = { t: q.type, n: 2 };
      say('mark', { u: b.u, t: q.type });
    }
  }
  if (b.hp > 0) {
    if (q.down) up(b, neg(q.down), say);
    if (q.stun && !b.stun && rnd(B) < q.stun * tough(b)) {
      b.stun = 1;
      say('stun', { u: b.u });
    }
    if (q.dizzy && rnd(B) < q.dizzy) {
      b.dizzy = 2;
      say('dizzy', { u: b.u });
    }
    if (q.ache) {
      b.ache = q.ache;
      say('ache', { u: b.u });
    }
    if (q.fizz2) {
      b.fz = Math.max(0, b.fz + q.fizz2);
      say('fizz', { u: b.u, fz: b.fz });
    }
  }
  return sum;
}
// Two types have met.
function burst(B, u, b, c, types, say) {
  const base = { p: 74, to: 'one', pierce: c.pierce };
  say('combo', { u: u.u, to: b.u, name: c.name, types });
  if (u.side === 0 || B.kind === 'duel') (B.combos ||= []).push(c.name);
  let sum = 0;
  const them = alive(B, b.side),
    us = alive(B, u.side);
  b.show = 3;
  if (c.all)
    for (const v of them) {
      v.show = 3;
      sum += hurt(B, v, guess(B, u, v, base) * c.all, say, { by: u.u, combo: 1 });
    }
  if (c.hit && b.hp > 0) sum += hurt(B, b, guess(B, u, b, base) * c.hit, say, { by: u.u, combo: 1 });
  for (const v of c.all ? them : [b]) {
    if (v.hp <= 0) continue;
    if (c.stun && rnd(B) < 0.85 * tough(v)) {
      v.stun = 1;
      say('stun', { u: v.u });
    }
    if (c.spd) up(v, { spd: c.spd }, say);
    if (c.dizzy) {
      v.dizzy = c.dizzy;
      say('dizzy', { u: v.u });
    }
    if (c.weak) {
      v.weak = c.weak;
      say('weak', { u: v.u });
    }
    if (c.ache) {
      v.ache = c.ache;
      say('ache', { u: v.u });
    }
    if (c.fizz) {
      v.fz = 0;
      say('fizz', { u: v.u, fz: 0 });
    }
  }
  if (c.heal) for (const v of us) heal(v, v.max * c.heal, say);
  if (c.shield)
    for (const v of us) {
      v.shield = Math.max(v.shield, Math.round(v.max * c.shield));
      say('dome', { u: v.u, n: v.shield });
    }
  return sum;
}
function end(B, say) {
  if (PLACES[B.place]?.rock && B.round % 3 === 0) {
    say('rock', {});
    for (const u of all(B))
      if (u.hp > 0 && !u.guard && rnd(B) < 0.5) {
        u.dizzy = 1;
        say('dizzy', { u: u.u });
      }
  }
  for (const u of all(B)) {
    if (u.hp <= 0) continue;
    if (u.ache) {
      u.ache--;
      hurt(B, u, u.max * (u.big ? 0.025 : 0.07), say, { ache: 1 });
    }
    if (u.mark && --u.mark.n <= 0) {
      u.mark = null;
      say('mark', { u: u.u, t: null });
    }
    if (u.dizzy) u.dizzy--;
    if (u.weak) u.weak--;
    if (u.taunt) u.taunt--;
    if (u.hit) u.hit--;
    u.fz = Math.min(FIZZ, u.fz + 1);
  }
  // One that is too proud to be beaten to a pulp leaves.
  if (B.kind === 'wild')
    for (const u of alive(B, 1))
      if (PALS[u.k].mood === 'proud' && u.hp / u.max < 0.1 && !u.big && rnd(B) < 0.4) {
        say('leaves', { u: u.u });
        B.field[1] = B.field[1].filter((q) => q !== u);
      }
  check(B, say);
  if (B.over) return;
  if (B.trick) trick(B, say);
  check(B, say);
  say('ready', { fz: Object.fromEntries(all(B).map((u) => [u.u, u.fz])) });
}
const bench = (B, c) => c.team.map((_, i) => i).filter((i) => c.hp[i] > 0 && !B.field[c.side].some((u) => u.owner === c.seat && u.i === i));
function trick(B, say) {
  const us = alive(B, 0),
    them = alive(B, 1),
    t = B.trick,
    go = (o = {}) => say('trick', { t, ...o });
  if (!us.length || !them.length) return;
  if (t === 'smoke' && B.round % 3 === 1) {
    go();
    for (const u of them) {
      u.dodge = 1;
      say('cloud', { u: u.u });
    }
  }
  if (t === 'net' && B.round % 3 === 1) {
    const v = us.slice().sort((a, b) => strength(b, 'atk') - strength(a, 'atk'))[0];
    go({ u: v.u });
    v.stun = 1;
    say('stun', { u: v.u });
  }
  if (t === 'steal' && B.round % 3 === 2) {
    go();
    let n = 0;
    for (const u of us) {
      const x = Math.min(2, u.fz);
      n += x;
      u.fz -= x;
      say('fizz', { u: u.u, fz: u.fz });
    }
    them[0].fz = Math.min(FIZZ, them[0].fz + n);
    say('fizz', { u: them[0].u, fz: them[0].fz });
  }
  if (t === 'anchor' && B.round === 1) {
    go();
    for (const u of us) up(u, { spd: -2 }, say);
  }
  if (t === 'snack' && B.tricked < 2) {
    const v = them.find((u) => u.hp / u.max < 0.45);
    if (v) {
      B.tricked++;
      go({ u: v.u });
      heal(v, v.max * 0.35, say);
    }
  }
  if (t === 'bomb') {
    if (B.round % 4 === 2) say('trick', { t: 'fuse' });
    if (B.round % 4 === 3) {
      go();
      for (const u of us) hurt(B, u, u.max * (u.guard ? 0.05 : 0.15), say, { bomb: 1 });
    }
  }
  if (t === 'thorns' && B.round === 1) go();
  if (t === 'chill' && B.round % 2 === 1) {
    go(B.round > 3 ? { soft: 1 } : {});
    for (const u of us) {
      u.fz = Math.max(0, u.fz - 1);
      say('fizz', { u: u.u, fz: u.fz });
    }
  }
  if (t === 'heat') {
    if (B.round === 1) go();
    else for (const u of [...us, ...them]) hurt(B, u, u.max * (u.big ? 0.02 : 0.045), say, { ache: 1 });
  }
  if (t === 'crescendo' && B.round % 3 === 0) {
    go();
    for (const u of them) up(u, { atk: 1 }, say);
  }
  if (t === 'door' && B.round % 3 === 0) {
    const L = us.filter((u) => B.crew.some((c) => c.seat === u.owner && c.side === 0 && bench(B, c).length)),
      u = L[Math.floor(rnd(B) * L.length)];
    if (u) {
      const c = B.crew.find((q) => q.seat === u.owner && q.side === 0),
        l = bench(B, c);
      go({ u: u.u });
      swap(B, u, l[Math.floor(rnd(B) * l.length)], say);
    }
  }
  if (t === 'mirror') {
    const best = (k) => Math.max(0, ...us.map((u) => u.up[k])),
      d = Object.fromEntries(['atk', 'def', 'spd'].map((k) => [k, best(k)]));
    if (them.some((v) => Object.keys(d).some((k) => d[k] > v.up[k]))) {
      go();
      for (const v of them) up(v, Object.fromEntries(Object.keys(d).map((k) => [k, Math.max(0, d[k] - v.up[k])])), say);
    }
  }
  if (t === 'wheel' && B.round % 3 === 2) {
    const every = [...us, ...them],
      n = Math.floor(rnd(B) * 5),
      text = [
        'Free cotton candy for everybody!',
        'Everybody gets dizzy!',
        'Fizzy drinks for all!',
        'Fireworks! Duck!',
        'Everybody feels very strong!',
      ][n];
    go({ text });
    for (const u of every) {
      if (n === 0) heal(u, u.max * (u.big ? 0.05 : 0.22), say);
      if (n === 1) {
        u.dizzy = 2;
        say('dizzy', { u: u.u });
      }
      if (n === 2) {
        u.fz = FIZZ;
        say('fizz', { u: u.u, fz: u.fz });
      }
      if (n === 3) hurt(B, u, u.max * (u.guard ? 0.05 : 0.14), say, { bomb: 1 });
      if (n === 4) up(u, { atk: 1, spd: 1 }, say);
    }
  }
  if (t === 'rewind') {
    if (B.round % 4 === 0 && them.some((u) => (B.past?.[0]?.[u.u] || 0) > u.hp)) {
      go();
      for (const u of them) heal(u, Math.min((B.past[0][u.u] || 0) - u.hp, u.max * (u.big ? 0.08 : 0.2)), say);
    }
    B.past = [...(B.past || []), Object.fromEntries(them.map((u) => [u.u, u.hp]))].slice(-2);
  }
  if (t === 'bong') {
    if (B.round % 4 === 2) say('trick', { t: 'tick' });
    if (B.round % 4 === 3) {
      go();
      for (const u of us)
        if (!u.guard && !u.shield && !u.stun) {
          u.stun = 1;
          say('stun', { u: u.u });
        }
    }
  }
  if (t === 'rage' && !B.tricked && !B.foes.length && them.length === 1) {
    B.tricked = 1;
    go({ u: them[0].u });
    up(them[0], { atk: 2, spd: 1 }, say);
  }
}
// Who is out, who comes next, and is it over?
function check(B, say) {
  if (B.over) return;
  for (const s of [0, 1])
    for (const u of B.field[s].filter((q) => q.hp <= 0)) {
      B.field[s] = B.field[s].filter((q) => q !== u);
      if (B.trick === 'wind' && u.owner < 0 && !u.wound) {
        const v = { ...u, u: B.next++, wound: 1, hp: Math.round(u.max * 0.2), stun: 0, dizzy: 0, ache: 0, weak: 0, mark: null, fz: 2 };
        B.field[s].push(v);
        say('trick', { t: 'wind', soft: B.tricked++ > 2 ? 1 : 0 });
        say('in', { unit: snap(v) });
        continue;
      }
      if (u.owner >= 0) {
        rest(B, u);
        const c = B.crew.find((q) => q.seat === u.owner && q.side === s),
          v = send(B, c);
        if (v) {
          v.fz = 2;
          say('in', { unit: snap(v) });
        }
      } else {
        B.gone.push({ k: u.k, lv: u.lv, big: u.big || 0 });
        const v = foe(B);
        if (v) {
          if (B.trick === 'cage') v.shield = Math.round(v.max * 0.45);
          v.fz = 2;
          say('in', { unit: snap(v) });
        }
      }
    }
  if (B.kind === 'wild' && B.got.length && !B.field[1].length && B.foes.length) {
    const v = foe(B);
    if (v) say('in', { unit: snap(v) });
  }
  const a = B.field[0].length,
    b = B.field[1].length;
  if (!b) {
    B.over = 'won';
    say('won', {});
  } else if (!a) {
    B.over = 'lost';
    say('lost', {});
  }
  if (B.over) for (const u of all(B)) if (u.owner >= 0) rest(B, u);
}

/* ---------- somebody has to think for the others ---------- */
// wit: 0 anything goes, 1 always the best one. plan: what the others on this side will have left on them by then.
export function think(B, u, wit = 0.6, plan = null) {
  const them = alive(B, 1 - u.side),
    us = alive(B, u.side),
    out = [],
    loud = them.find((v) => v.taunt);
  if (!them.length) return { a: 'move', m: free(u), to: 0 };
  for (const m of u.mv) {
    if (!canUse(u, m)) continue;
    const q = MOVES[m];
    if (q.p) {
      for (const b of q.to === 'all' ? [them[0]] : loud ? [loud] : them) {
        let x = 0;
        for (const v of q.to === 'all' ? them : [b]) {
          const d = guess(B, u, v, q) * (q.times || 1) * (v.dodge ? 0.15 : 1),
            mark = plan?.get(v.u) || v.mark?.t,
            c = q.type && mark && comboOf(mark, q.type);
          let y = Math.min(d, v.hp) / v.max;
          if (d >= v.hp) y += 0.45;
          if (c && d) y += 0.42;
          else if (q.type && d) y += 0.05;
          if (q.stun) y += 0.2 * q.stun;
          if (q.dizzy) y += 0.12 * q.dizzy;
          if (q.ache && !v.ache) y += 0.14;
          if (q.down) y += 0.08;
          if (q.fizz2) y += 0.06 * Math.min(2, v.fz);
          x += d ? y : 0;
        }
        if (q.drain) x += 0.25 * (1 - u.hp / u.max);
        if (q.back) x -= 0.1;
        out.push([x - q.c * 0.045, { a: 'move', m, to: b.u }]);
      }
      continue;
    }
    const low = us.reduce((a, v) => a + (1 - v.hp / v.max), 0);
    let x = 0.02;
    if (q.heal) {
      const v = q.to === 'self' ? u : us.slice().sort((a, b) => a.hp / a.max - b.hp / b.max)[0];
      x = q.to === 'team' ? low * q.heal * 1.9 : 1 - v.hp / v.max > 0.35 ? (1 - v.hp / v.max) * q.heal * 1.7 : 0;
    }
    if (q.shield)
      x = Math.max(
        x,
        us.reduce((a, v) => a + (v.shield ? 0 : q.shield * 0.75), 0),
      );
    if (q.dodge) x = us.reduce((a, v) => a + (v.dodge ? 0 : 0.17), 0);
    if (q.up)
      x = Math.max(
        x,
        Object.entries(q.up).reduce((a, [k, n]) => a + n * (q.to === 'team' ? us.length : 1) * (u.up[k] >= 2 ? 0 : 0.11), 0),
      );
    if (q.taunt) x = us.length > 1 && !u.taunt && u.hp / u.max > 0.6 ? 0.24 : 0;
    if (q.guard) x = u.fz < 2 && u.mv.some((k) => MOVES[k].c >= 3) ? 0.22 : 0.04;
    if (q.fizz && !q.guard) x += u.fz <= 1 ? 0.3 : u.fz <= 2 ? 0.12 : 0;
    if (q.stun) x += 0.5 * them.length;
    out.push([x, { a: 'move', m, to: 0 }]);
  }
  if (!out.length) return { a: 'move', m: free(u), to: them[0].u };
  const s = out.map(([x, p]) => [x + (1 - wit) * rnd(B) * 0.85, p]).sort((a, b) => b[0] - a[0])[0][1];
  if (plan && MOVES[s.m].p && MOVES[s.m].type)
    for (const v of MOVES[s.m].to === 'all' ? them : [them.find((q) => q.u === s.to)])
      if (v) {
        const m = plan.get(v.u) || v.mark?.t;
        plan.set(v.u, m && comboOf(m, MOVES[s.m].type) ? null : MOVES[s.m].type);
      }
  return s;
}
// A whole side of robots, who talk to each other.
export function thinkAll(B, side, wit = 0.8) {
  const plan = new Map(),
    out = {};
  for (const u of alive(B, side).sort((a, b) => strength(b, 'spd') - strength(a, 'spd'))) out[u.u] = think(B, u, wit, plan);
  return out;
}
