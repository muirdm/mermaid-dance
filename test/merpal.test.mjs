import { flat } from './source.mjs';
// Merpal: everything that is mentioned exists, every place can be reached in the right order, and robots can win the whole story, alone and together.
import { PALS, MOVES, KINDS, FIRST, TYPES, COMBOS, MOODS, ITEMS, effect, comboOf } from '../merpal/dex.js';
import { make, gain, ready, become, clean, stats, family, TOP } from '../merpal/grow.js';
import { begin, turn, thinkAll, join, chance, all, PLACES, TRICKS } from '../merpal/battle.js';
import { AREAS, PIRATES, HARD, ROCKS, cell } from '../merpal/region.js';
import { World, free, walk, there, wildOne, company, foesFor, stormy, isPirate } from '../merpal/world.js';
import { SCENES, CHAT, TAUNT, FOLK } from '../merpal/story.js';
import { load, fresh, add, learned, changes, had } from '../merpal/save.js';
import { TRACKS, PLACE } from '../music/tracks.js';
let n = 0,
  bad = 0;
const ok = (t, c) => {
  n++;
  if (!c) {
    bad++;
    console.log('BAD', t);
  }
};
/* ---------- the book ---------- */
ok('55 of them', KINDS.length === 55);
const src = flat('merpal/pals.js');
for (const k of KINDS) {
  const p = PALS[k];
  ok(`${k} has a type`, TYPES[p.t]);
  ok(
    `${k} knows real moves`,
    p.m.every(([, m]) => MOVES[m]),
  );
  ok(
    `${k} can always do something`,
    p.m.some(([l, m]) => l <= 1 && MOVES[m].p && !MOVES[m].c),
  );
  ok(
    `${k} is drawn, colored and measured`,
    new RegExp(`[ ,{}]${k}\\((g, q|\\{|g\\b)`).test(src) &&
      new RegExp(`[ {,]${k}: \\[\\['#`).test(src) &&
      new RegExp(`HIGH = .*[ ,{]${k}: \\d`).test(src),
  );
  ok(`${k} says something`, p.about.length > 15);
  ok(`${k} has a mood`, !p.mood || MOODS[p.mood]);
  for (const [to, how, hint] of p.be || [])
    ok(
      `${k} becomes ${to}`,
      PALS[to]?.from === k &&
        how.lv &&
        hint &&
        (!how.at || AREAS[how.at]) &&
        (!how.item || ITEMS[how.item]) &&
        (!how.beside || PALS[how.beside]),
    );
  if (p.from) ok(`${k} comes from somewhere`, PALS[p.from]);
}
for (const a in TYPES) {
  const strong = Object.keys(TYPES).filter((d) => effect(a, d) > 1.2);
  ok(`${a} beats two`, strong.length === 2 && strong.every((d) => TYPES[a].why[d]));
  for (const b in TYPES)
    if (a !== b && !comboOf(a, b))
      ok(
        `${a} and ${b} are a pair of the ring`,
        ['kelp+spark', 'current+glow', 'ink+shell'].includes([a, b].sort().join('+')) || Object.keys(COMBOS).length < 15,
      );
}
// Everybody can be met somewhere: in the grass, as somebody's gift, or by growing up.
const meet = new Set([
  ...FIRST,
  ...Object.values(AREAS).flatMap((a) =>
    Object.values(a.wild || {})
      .flat()
      .map((q) => q[0]),
  ),
  ...Object.values(PIRATES)
    .map((p) => p.frees)
    .filter(Boolean),
  'islet',
  'nimbuluga',
  'jukebass',
  'mimiclam',
  'tempestra',
]);
for (const k of KINDS) ok(`${k} can be met`, family(k).some((q) => q === k) && meet.has(family(k)[0]));
/* ---------- places ---------- */
for (const a of Object.values(AREAS)) {
  ok(
    `${a.id} is even`,
    a.rows.every((r) => r.length === a.w),
  );
  ok(
    `${a.id} has music`,
    TRACKS.some((t) => t.id === PLACE[a.song]),
  );
  for (const r of a.rows) for (const c of r) ok(`${a.id}: ${c}`, HARD.has(c) || '., ;=wb'.includes(c) || a.has[c]);
  for (const q of a.things) {
    if (q.t === 'exit') {
      const T = AREAS[q.to];
      ok(
        `${a.id} to ${q.to} lands on the floor`,
        T && free(T, q.x + 0.5, q.y + 0.5, { flags: new Set(['ma', 'grubb', 'krill']), tide: 0 }),
      );
      ok(
        `${a.id} and ${q.to} go both ways`,
        T.things.some((o) => o.t === 'exit' && o.to === a.id),
      );
    }
    if (q.t === 'folk') ok(`${q.id} talks`, CHAT[q.id]);
    if (q.t === 'pirate') ok(`${q.id} exists`, PIRATES[q.id] && TAUNT[PIRATES[q.id].look]);
    if (q.type) ok(`${q.key} has a rock`, ROCKS[q.type]);
  }
  ok(`${a.id} fights somewhere`, PLACES[a.fight] || a.fight === 'tide');
}
for (const S of Object.values(SCENES)) for (const [who, t] of S) ok(`${who} is somebody: ${t.slice(0, 20)}`, FOLK[who] || CHAT[who]);
for (const p of Object.values(PIRATES)) {
  ok(
    `${p.name} has a team`,
    p.team.every(([k]) => k === 'rival' || PALS[k]),
  );
  ok(`${p.name} has a real trick`, !p.trick || TRICKS[p.trick]);
}
// She swims through the whole region like the story wants it: what can she get to with these flags?
const reach = (flags, tide) => {
  const s = { flags: new Set(flags), tide, first: 'nook', side: 'sun' },
    seen = new Set(),
    got = new Set(),
    Q = [['camp', 10, 9]];
  seen.add('camp,10,9');
  while (Q.length) {
    const [id, x, y] = Q.pop(),
      a = AREAS[id],
      at = a.has[cell(a, x, y)];
    if (at?.t === 'exit' && !(a.shut?.[cell(a, x, y)] && !s.flags.has(a.shut[cell(a, x, y)].flag))) {
      const k = `${at.to},${at.x},${at.y}`;
      if (!seen.has(k)) {
        seen.add(k);
        Q.push([at.to, at.x, at.y]);
      }
    }
    for (const q of a.things) if (Math.hypot(q.cx - x, q.cy - y) < 1.5) got.add(q.id || q.key);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const k = `${id},${x + dx},${y + dy}`;
      if (!seen.has(k) && free(a, x + dx + 0.5, y + dy + 0.5, s)) {
        seen.add(k);
        Q.push([id, x + dx, y + dy]);
      }
    }
  }
  return got;
};
const order = [
  [[], ['limpet', 'mopps', 'gristle', 'barry', 'quill', 'fort1', 'mossy', 'pete']],
  [['fort1'], ['ma', 'roe2', 'k1', 'g2']],
  [
    ['fort1', 'ma'],
    ['cookie', 'twins', 'ghost', 'wanda', 'lena', 'grubb', 'roe3', 'g3', 'g4', 'g5'],
  ],
  [['fort1', 'ma', 'grubb'], ['krill']],
  [['fort1', 'ma', 'grubb', 'krill'], ['eye.X']],
];
const later = order.map(([, l]) => l);
order.forEach(([f, l], i) => {
  const g = new Set([...reach(f, 0), ...reach(f, 1)]);
  for (const x of l) ok(`with ${f}: ${x}`, g.has(x));
  for (const y of later.slice(i + 1).flat()) ok(`with ${f}: not yet ${y}`, !g.has(y));
});
{
  const g = reach(['fort1', 'ma', 'grubb', 'krill', 'g1', 'g2', 'g3', 'g4', 'g5'], 0),
    h = reach(['fort1', 'ma', 'grubb', 'krill', 'g1', 'g2', 'g3', 'g4', 'g5'], 1);
  for (const a of Object.values(AREAS))
    for (const q of a.things)
      if (q.t !== 'exit' && q.t !== 'gate') ok(`${q.key} can be reached`, g.has(q.id || q.key) || h.has(q.id || q.key));
}
/* ---------- saves and messages ---------- */
{
  const p = clean({ k: 'fizzle', lv: 99, mv: ['eye', 'zap', 'zap', 'nonsense'], nick: '<b>Zoe</b>', odd: 7, met: ['x', 'nook'] });
  ok('a made-up one gets normal', p.lv === TOP && p.mv.join() === 'zap' && !/[<>]/.test(p.nick) && p.met.join() === 'nook');
  ok('nobody at all', clean({ k: 'dragon' }) === null && clean(null) === null);
  const d = load(
    JSON.stringify({ v: 1, first: 'nook', team: [{ k: 'what' }, { k: 'nook', lv: 7 }], flags: ['roe1', 5], at: { a: 'nowhere' } }),
  );
  ok('an odd save loads', d.team.length === 1 && d.flags.join() === 'roe1' && d.at.a === 'camp');
  ok('no save', load('{{').team.length === 0);
  const f = fresh();
  for (let i = 0; i < 7; i++) add(f, make(KINDS[i], 3));
  ok('five go along', f.team.length === 5 && f.box.length === 2 && had(f) === 7);
}
{
  const p = make('pinchip', 15);
  p.atk = 20;
  p.def = 2;
  ok('a pushy crab', ready(p) === 'haymakrab');
  p.def = 40;
  ok('a kind crab', ready(p) === 'bunkrab');
  p.no = 15;
  ok('not now', ready(p) === null);
  delete p.no;
  become(p, 'bunkrab');
  ok('grown up', p.k === 'bunkrab' && p.mv.length <= 4 && clean(p).mv.length === p.mv.length);
  const e = make('ebb', 20, { met: ['flo'] });
  ok('beside', ready(e) === 'neaptune');
  ok('at', !ready(make('lanternip', 25), { at: 'camp' }) && ready(make('lanternip', 25), { at: 'dim' }) === 'anglermore');
}
/* ---------- fights ---------- */
const crewOf = (n1, lv) =>
  Array.from({ length: n1 }, (_, s) => ({ seat: s, name: 'p' + s, team: ['fizzle', 'nudgie', 'splodge'].map((k) => make(k, lv)) }));
for (const n1 of [1, 2, 4]) {
  const B = begin({ kind: 'wild', players: crewOf(n1, 9), foes: Array.from({ length: n1 + 1 }, () => make('urchip', 8)), seed: 5 });
  let B2 = JSON.parse(JSON.stringify(B)),
    k = 0;
  while (!B.over && k++ < 60) {
    const p = thinkAll(B, 0, 1);
    B2 = JSON.parse(JSON.stringify(B));
    const e1 = turn(B, p),
      e2 = turn(B2, p);
    ok('the same fight twice', JSON.stringify(e1) === JSON.stringify(e2));
    B2 = JSON.parse(JSON.stringify(B2));
    ok('a small message', JSON.stringify(B).length < 14000);
    ok('plain numbers', !/null(?!,"stun)|NaN/.test(JSON.stringify(B.field).replace(/"(mark|t)":null/g, '')));
  }
  ok(`it ends: ${n1}`, B.over);
}
{
  const B = begin({ kind: 'pirate', players: crewOf(1, 9), foes: [make('nudgie', 9), make('nudgie', 9)], seed: 3 });
  join(B, crewOf(2, 9)[1]);
  ok('somebody jumps in', B.field[0].length === 2 && new Set(B.field[0].map((u) => u.owner)).size === 2);
  turn(B, thinkAll(B, 0));
  ok('nobody befriends a pirate pal', chance(B, B.field[1][0]) === 0);
  const D = begin({ kind: 'duel', players: crewOf(1, 9), players2: [{ ...crewOf(2, 9)[1] }], on: 2, seed: 9 });
  let k = 0;
  while (!D.over && k++ < 90) turn(D, { ...thinkAll(D, 0), ...thinkAll(D, 1) });
  ok('a friendly battle ends', D.over);
}
// The three to start with are good at different things, but none of them is the wrong one to pick.
{
  const LINE = {
      fizzle: ['fizzle', 'crackeel', 'thundereel'],
      swizzle: ['swizzle', 'twirlwhal', 'maelstorn'],
      nook: ['nook', 'chestnook', 'cannook'],
    },
    own = new Set(Object.values(LINE).flat()),
    said = [];
  for (const [i, L] of [
    [0, [5, 9, 12]],
    [1, [15, 19, 23]],
    [2, [26, 30, 34]],
  ]) {
    const r = FIRST.map((f) => {
      let w = 0,
        m = 0;
      for (const lv of L)
        for (const e of KINDS.filter((k) => !own.has(k) && PALS[k].rare < 3 && (PALS[k].from ? lv >= 16 : lv < 18)))
          for (let s = 0; s < 14; s++) {
            const B = begin({
              kind: 'pirate',
              players: [{ seat: 0, name: '', team: [make(LINE[f][i], lv)] }],
              foes: [make(e, lv)],
              seed: s * 97 + lv * 13,
              wit: 0.8,
            });
            while (!B.over && B.round < 60) turn(B, thinkAll(B, 0, 0.8));
            m++;
            if (B.over === 'won') w++;
          }
      return Math.round((w / m) * 100);
    });
    said.push(r.join('/'));
    ok(`the starters are about even: ${r}`, Math.max(...r) - Math.min(...r) <= 18 && Math.min(...r) >= 45);
  }
  console.log(`Fizzle/Swizzle/Nook win ${said.join(', ')} percent, early, later and grown up`);
}
/* ---------- the region, alive ---------- */
{
  const W = new World(fresh());
  W.come(0, 'A', [make('nook', 9)]);
  W.come(1, 'B', [make('fizzle', 9)]);
  let fights = 0,
    a = AREAS.tangle,
    p = { x: 8.5, y: 3.5 },
    dir = [0, -1],
    P = { seen: 0 };
  W.flags.add('roe1');
  for (let t = 0; t < 9000; t++) {
    const q0 = (W.land.tangle?.wilds || []).slice().sort((x, y) => Math.hypot(x.x - p.x, x.y - p.y) - Math.hypot(y.x - p.x, y.y - p.y))[0];
    if (t % 25 === 0)
      dir =
        q0 && Math.random() < 0.5
          ? [Math.sign(q0.x - p.x), Math.sign(q0.y - p.y)]
          : [
              [1, 0],
              [-1, 0],
              [0, 1],
              [0, -1],
            ][Math.floor(Math.random() * 4)];
    walk(a, p, dir[0] * 0.33, dir[1] * 0.33, W.s);
    ok('nobody is inside a rock', free(a, p.x, p.y, W.s));
    W.at(0, { a: 'tangle', x: p.x, y: p.y, f: 1, m: 1, b: 0 });
    W.at(1, { a: 'tangle', x: p.x + 0.2, y: p.y, f: 1, m: 1, b: 0 });
    W.step(0.1);
    for (const q of W.land.tangle?.wilds || []) {
      if (!free(a, q.x, q.y, W.s, true)) P.seen++;
      P.far = Math.max(P.far || 0, Math.hypot(q.x - q.hx, q.y - q.hy));
    }
    for (const f of [...W.fights.values()]) {
      let k = 0;
      while (W.fights.has(f.id) && k++ < 90) for (const s of f.seats) W.pick(s, { id: f.id, n: f.B.round, picks: thinkAll(f.B, 0, 0.8) });
      fights++;
      ok('fights end', !W.fights.has(f.id));
    }
    W.outbox.length = 0;
    ok('not too many of them', (W.land.tangle?.wilds.length || 0) <= a.n + 3);
  }
  ok(`wild ones find her: ${fights}`, fights > 4);
  ok('and stay out of the rocks', P.seen === 0);
  ok(`and near their bushes: ${P.far.toFixed(1)}`, P.far < 4);
}
// Nobody has to fight a pirate who just stands there. And whoever is in a fight can leave.
{
  const W = new World({ ...fresh(), flags: ['roe1'] });
  W.come(0, 'A', [make('nook', 9)]);
  W.live = () => {};
  const q = AREAS.tangle.things.find((o) => o.id === 'mopps');
  W.at(0, { a: 'tangle', x: q.cx + 0.5, y: q.cy + 1.4, b: 0 });
  for (let i = 0; i < 50; i++) W.step(0.1);
  ok('a pirate waits', !W.fights.size);
  W.act(0, { do: 'battle', key: q.key });
  const f = [...W.fights.values()][0];
  ok('until she says so', f?.src === 'mopps');
  W.pick(0, { id: f.id, n: f.B.round, picks: Object.fromEntries(f.B.field[0].map((u) => [u.u, { a: 'run' }])) });
  ok('and she can leave', !W.fights.size && !W.flags.has('mopps'));
}
// After a fight there is time to look around, even if she took her time with the results, and even with wild ones right next to her.
{
  let soon = 99;
  for (let run = 0; run < 12; run++) {
    const W = new World({ ...fresh(), flags: ['roe1'] });
    W.come(0, 'A', [make('nook', 9)]);
    const at = (b) => W.at(0, { a: 'camp', x: 9.5, y: 4.5, m: 0, b });
    for (let i = 0; i < 30; i++) {
      at(1);
      W.step(0.1);
    }
    const q = W.land.camp.wilds[0];
    W.who.get(0).busy = 0;
    W.wildFight('camp', q, W.who.get(0));
    const f = [...W.fights.values()][0];
    f.B.over = 'won';
    W.end(f);
    for (let i = 0; i < 90; i++) {
      at(1);
      W.step(0.1);
    }
    for (const w of W.land.camp.wilds) {
      w.x = w.hx = 9.5 + Math.random();
      w.y = w.hy = 4.5;
    }
    const t0 = W.t;
    for (let i = 0; i < 200 && !W.fights.size; i++) {
      at(0);
      W.step(0.1);
    }
    soon = Math.min(soon, W.t - t0);
  }
  ok(`a moment of peace after a fight: ${soon.toFixed(1)} s`, soon > 6);
  console.log(`quickest next fight, surrounded: ${soon.toFixed(1)} seconds`);
}
// The first fights are fair for all three, whatever comes along.
for (const s of FIRST)
  for (const [k, , , lv] of AREAS.camp.wild[',']) {
    let w = 0;
    for (let i = 0; i < 120; i++) {
      const B = begin({
        kind: 'wild',
        players: [{ seat: 0, name: '', team: [make(s, 5)] }],
        foes: [make(k, lv)],
        seed: i * 31 + 7,
        wit: 0.35,
      });
      let tea = 2;
      while (!B.over && B.round < 60) {
        const u = B.field[0][0],
          p = u.hp / u.max < 0.45 && tea-- > 0 ? { [u.u]: { a: 'item', item: 'tea', to: u.u } } : thinkAll(B, 0, 0.8);
        turn(B, p);
      }
      if (B.over === 'won') w++;
    }
    ok(`${s} against ${k} ${lv}: ${w} of 120`, w >= 112);
  }
{
  const W = new World({ ...fresh(), flags: ['roe1'] });
  W.come(0, 'A', [make('nook', 12)]);
  W.at(0, { a: 'tangle', x: 4.5, y: 3.5, b: 0 });
  const q = AREAS.tangle.things.find((o) => o.t === 'islet');
  W.at(0, { a: 'tangle', x: q.cx + 1.5, y: q.cy + 0.5, b: 0 });
  W.live = () => {};
  for (let i = 0; i < 90; i++) W.step(0.1);
  ok('a rock that moves', [...W.fights.values()][0]?.src === 'islet');
  W.leave(0);
  ok('nobody is left behind', !W.fights.size);
  const V = new World(fresh());
  V.come(0, 'A', [make('nook', 12)]);
  V.at(0, { a: 'flats', x: 5, y: 8, b: 0 });
  V.live = () => {};
  for (const n1 of [0, 1, 2]) {
    const c = AREAS.flats.things.find((o) => o.t === 'conch' && o.n === n1);
    V.at(0, { a: 'flats', x: c.cx + 0.5, y: c.cy + 1.4, b: 0 });
    V.act(0, { do: 1, key: c.key });
  }
  ok('she comes when she is called', [...V.fights.values()][0]?.src === 'nimbuluga');
}
/* ---------- the whole story, by robots ---------- */
const R = Math.random,
  teach = (p, l) => {
    for (const m of l) {
      const s = (k) => (MOVES[k].p * (MOVES[k].type === PALS[p.k].t ? 1.2 : 1)) / (1 + MOVES[k].c * 0.25) + (MOVES[k].p ? 0 : 38),
        w = p.mv.slice().sort((a, b) => s(a) - s(b))[0];
      if (!p.mv.includes(m) && s(m) > s(w)) p.mv[p.mv.indexOf(w)] = m;
    }
  };
for (const crew of [1, 2, 4]) {
  let done = 0,
    lost = 0,
    runs = crew === 1 ? 9 : 5;
  for (let run = 0; run < runs; run++) {
    const S = Array.from({ length: crew }, (_, i) => {
      const p = fresh();
      p.first = FIRST[(run + i) % 3];
      add(p, make(p.first, 5));
      return p;
    });
    const fight = (foes, o, at) => {
      const B = begin({ players: S.map((p, s) => ({ seat: s, name: 'p', team: p.team })), foes, seed: 1 + Math.floor(R() * 1e8), ...o });
      let k = 0;
      while (!B.over && k++ < 90) turn(B, thinkAll(B, 0, 0.72));
      if (B.over !== 'won') lost++;
      S.forEach((p, s) => {
        for (const q of learned(p, B.over === 'won' ? B : { ...B, got: [] }, s)) teach(q.p, q.learn);
        if (B.over === 'won') {
          for (const c of changes(p, { at, night: k % 2, items: [] })) teach(c.q, become(c.q, c.to).learn);
          if (o.kind === 'wild' && R() < 0.5) {
            const f = foes[0];
            if (!p.team.some((q) => family(f.k).includes(q.k) || family(q.k).includes(f.k))) add(p, make(f.k, f.lv));
          }
        }
      });
      return B.over === 'won';
    };
    const wild = (a, n1) => {
      for (let i = 0; i < n1; i++)
        fight(
          [wildOne(a, ',', 'sun'), ...company(a, ',', crew, 'sun', 0, crew < 2 && S[0].team.length < 3)].map((q) => make(q.k, q.lv)),
          { kind: 'wild', place: 'beach' },
          a,
        );
    };
    const pirate = (id, a) => {
      for (let t = 0; t < 9; t++) {
        if (
          fight(
            id === 'tempest' ? stormy(crew, t) : foesFor(id, crew, S[0].first, false, t),
            { kind: 'pirate', trick: PIRATES[id]?.trick, wit: PIRATES[id]?.wit ?? 0.8, place: PIRATES[id]?.place || 'beach' },
            a,
          ) ||
          id === 'roe1'
        )
          return true;
        wild(a, 2);
      }
      return false;
    };
    let good = true;
    for (const [a, w, ids] of [
      ['camp', 4, ['roe1']],
      ['tangle', 6, ['mopps', 'gristle']],
      ['flats', 6, ['barry', 'quill', 'roe2', 'ma']],
      ['wrecks', 6, ['cookie', 'twins']],
      ['dim', 6, ['wanda', 'roe3', 'grubb', 'krill', 'tempest']],
    ]) {
      if (a !== 'camp') wild(a, w);
      for (const id of ids) good &&= pirate(id, a);
      if (a === 'camp') wild(a, w);
    }
    done += good;
  }
  ok(`${crew} can win: ${done} of ${runs}, ${lost} lost on the way`, done >= runs - 1);
  console.log(`${crew} robots won the story ${done} of ${runs} times, and lost ${(lost / runs).toFixed(1)} fights on the way`);
}
void stats;
void all;
void there;
void isPirate;
void gain;
console.log(bad ? `${bad} of ${n} bad` : `merpal: ${n} checks all good`);
process.exit(bad ? 1 : 0);
