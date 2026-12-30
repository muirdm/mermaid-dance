import { flat } from './source.mjs';
// Merpal: everything that is mentioned exists, every place can be reached in the right order, and robots can win the whole story, alone and together.
import { PALS, MOVES, KINDS, FIRST, TYPES, COMBOS, MOODS, ITEMS, effect, comboOf } from '../merpal/dex.js';
import { make, gain, treat, ready, become, clean, stats, family, TOP } from '../merpal/grow.js';
import { begin, turn, thinkAll, join, chance, all, PLACES, TRICKS } from '../merpal/battle.js';
import { AREAS, PIRATES, HARD, ROCKS, cell } from '../merpal/region.js';
import { World, free, walk, there, wildOne, company, foesFor, stormy, isPirate, slide, tickets } from '../merpal/world.js';
import { FAR, WORLDS } from '../merpal/far.js';
import { SCENES, CHAT, TAUNT, FOLK } from '../merpal/story.js';
import { load, fresh, add, learned, changes, finds, had } from '../merpal/save.js';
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
ok('103 of them', KINDS.length === 103);
const src = flat('merpal/pals.js') + flat('merpal/pals2.js') + flat('merpal/pals3.js');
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
      new RegExp(`HIGH2? = .*[ ,{]${k}: \\d`).test(src),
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
  'auroray',
  'finix',
  'kaleidoscallop',
  'methusail',
  // these come by ship
  'nautilost',
  'leviathumb',
  'swashduckling',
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
  for (const r of a.rows) for (const c of r) ok(`${a.id}: ${c}`, HARD.has(c) || '., ;=wb_'.includes(c) || a.has[c]);
  for (const q of a.things) {
    if (q.t === 'exit') {
      const T = AREAS[q.to];
      ok(
        `${a.id} to ${q.to} lands on the floor`,
        T && free(T, q.x + 0.5, q.y + 0.5, { flags: new Set(['ma', 'grubb', 'krill', 'clock', 'wall', 'seals', 'wheels']), tide: 0 }),
      );
      ok(
        `${a.id} and ${q.to} go both ways`,
        T.things.some((o) => (o.t === 'exit' && o.to === a.id) || o.to?.[0] === a.id),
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
const reach = (flags, tide, from = ['camp', 10, 9], both = false) => {
  const s = { flags: new Set(flags), tide, steam: tide, first: 'nook', side: 'sun' },
    seen = new Set(),
    got = new Set(),
    Q = [from];
  seen.add(from.join());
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
    // Mirrors and tents: the exit that belongs to this very square.
    const m = a.things.find((q) => q.cx === x && q.cy === y && q.mirror);
    if (m && !seen.has(`${id},${m.x},${m.y}`)) {
      seen.add(`${id},${m.x},${m.y}`);
      Q.push([id, m.x, m.y]);
    }
    for (const q of a.things)
      if (Math.hypot(q.cx - x, q.cy - y) < 1.5) {
        got.add(q.id || q.key);
        if (q.to && q.t === 'gate' && s.flags.has(q.id) && !seen.has(q.to.join())) {
          seen.add(q.to.join());
          Q.push(q.to.slice());
        }
      }
    // Whoever turns a valve or a tide wheel can go on with the water the other way around.
    if (both)
      for (const q of a.things) if ((q.t === 'valve' || q.t === 'tide') && Math.hypot(q.cx - x, q.cy - y) < 1.5) got.turn = [id, x, y];
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      if (!free(a, x + dx + 0.5, y + dy + 0.5, s)) continue;
      let to = [x + dx, y + dy];
      if (cell(a, ...to) === '_') {
        const p = { x: x + 0.5 + dx * 0.51, y: y + 0.5 + dy * 0.51 };
        for (let i = 0; i < 900 && slide(a, p, [dx, dy], 0.05, s); i++);
        to = [Math.floor(p.x), Math.floor(p.y)];
      }
      const k = `${id},${to}`;
      if (!seen.has(k)) {
        seen.add(k);
        Q.push([id, ...to]);
      }
    }
  }
  got.seen = seen;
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
// Beyond the storm, in the order in which the story goes. Each step: what has happened, and what she can get to now.
const W1 = ['roe1', 'fort1', 'ma', 'grubb', 'krill', 'tempest'];
{
  const F = [...W1],
    steps = [
      [
        [],
        ['roe0', 'clock', 'sleet', 'bjorn', 'fiddlers', 'flurry', 'f1', 'f2', 'f3', 'wall', 'bo', 'auroray', 'c20', 'c21', 'c22'],
        ['rime', 'soot'],
      ],
      [
        ['f1', 'f2', 'f3', 'wall'],
        ['rime', 'roe5', 'c23'],
        ['soot', 'pip', 'drowse'],
      ],
      [['rime'], ['soot', 'suds', 'rivet', 'bella', 'flint', 'finix', 'c30', 'c31', 'c32', 'c33'], ['tock', 'pip']],
      [['flint'], ['tock', 'roe6', 'c34'], ['pip']],
      [['tock'], ['pip', 'duke', 'peggy', 'mo', 'mimi', 'maybe', 'roe7', 'top', 'tk1', 'tk2', 'tk3', 'tk4'], ['garibaldi', 'drowse']],
      [['top'], ['garibaldi'], ['drowse']],
      [
        ['garibaldi', 'clock'],
        ['drowse', 'pin', 'scorch', 'missh', 'seals', 'c40', 'c41', 'c42'],
        ['glass', 'king'],
      ],
      [['seals'], ['glass', 'grandfather', 'wheels'], ['roe8', 'king']],
      [['wheels'], ['roe8'], ['king']],
      [['roe8'], ['king'], []],
    ];
  for (const [f, yes, no] of steps) {
    F.push(...f);
    const got = new Set();
    let St = [
      [0, ['camp', 10, 9]],
      [1, ['camp', 10, 9]],
    ];
    const been = new Set();
    // From wherever a valve can be turned, once more with the steam the other way around.
    while (St.length) {
      const [n1, at] = St.pop(),
        r = reach(F, n1, at, true);
      for (const x of r) got.add(x);
      for (const a of Object.values(AREAS))
        for (const q of a.things)
          if (q.t === 'valve')
            for (const k of r.seen) {
              const [id, x, y] = k.split(',');
              if (id !== a.id || Math.hypot(q.cx - x, q.cy - y) > 1.5 || been.has(`${1 - n1},${q.key}`)) continue;
              been.add(`${1 - n1},${q.key}`);
              St.push([1 - n1, [id, +x, +y]]);
            }
    }
    for (const x of yes) ok(`with ${f}: ${x}`, got.has(x));
    for (const x of no) ok(`with ${f}: not yet ${x}`, !got.has(x));
  }
  // Nobody can get stuck on the ice, or behind the steam: from everywhere, there is a way back to where she came in.
  for (const [id, x, y] of [
    ['slide', 10, 14],
    ['white', 22, 7],
  ])
    for (const k of reach(F, 0, [id, x, y]).seen) {
      const [a, u, v] = k.split(',');
      if (a === id) ok(`${id}: back from ${u} ${v}`, reach(F, 0, [a, +u, +v]).seen.has(`${id},${x},${y}`));
    }
  for (const a of Object.values(FAR)) {
    ok(`${a.id} belongs to a world`, WORLDS[a.world - 1]);
    if (a.scene) ok(`${a.id} begins with something`, SCENES[`at_${a.scene}`]);
  }
  for (const w of WORLDS) ok(`${w.name}: a bed`, free(AREAS[w.rest], ...w.at, { flags: new Set(), tide: 0 }));
  const most = [...Object.keys(PIRATES), 'tk1', 'tk2', 'tk3', 'tk4'];
  ok('enough tickets, and nobody has to win them all', tickets(new Set(most)) >= 18);
}
const later = order.map(([, l]) => l);
order.forEach(([f, l], i) => {
  const g = new Set([...reach(f, 0), ...reach(f, 1)]);
  for (const x of l) ok(`with ${f}: ${x}`, g.has(x));
  for (const y of later.slice(i + 1).flat()) ok(`with ${f}: not yet ${y}`, !g.has(y));
});
{
  const g = reach(['fort1', 'ma', 'grubb', 'krill', 'g1', 'g2', 'g3', 'g4', 'g5'], 0),
    h = reach(['fort1', 'ma', 'grubb', 'krill', 'g1', 'g2', 'g3', 'g4', 'g5'], 1);
  for (const a of Object.values(AREAS).filter((o) => o.world === 1))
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
  // This one gets lost now and then. Then it has a bit more time.
  for (let t = 0; t < 9000 || (fights < 5 && t < 90000); t++) {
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
    const q = W.land.camp.wilds[0] || { ...wildOne('camp', ',', 'sun'), id: 99999, z: ',', x: 5, y: 5, hx: 5, hy: 5 };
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
  const lv = {},
    hard = {};
  let done = 0,
    lost = 0,
    more = 0,
    runs = crew === 1 ? 9 : 4;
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
      while (!B.over && k++ < 90) {
        const p = thinkAll(B, 0, 0.72);
        // Against a pirate, everybody uses what they have found: chili at first, and tea for whoever needs it.
        if (o.kind === 'pirate')
          for (const u of B.field[0]) {
            const I = S[u.owner].items,
              q = u.hp / u.max < 0.35 && I.tea > 0 ? 'tea' : k < 3 && I.chili > 0 && u.up.atk < 1 && u.hp / u.max > 0.6 ? 'chili' : null;
            if (!q || p[u.u]?.a === 'item' || Object.values(p).filter((x) => x.a === 'item').length) continue;
            I[q]--;
            p[u.u] = { a: 'item', item: q, to: u.u };
          }
        turn(B, p);
      }
      if (B.over !== 'won') lost++;
      S.forEach((p, s) => {
        for (const q of learned(p, B.over === 'won' ? B : { ...B, got: [] }, s)) teach(q.p, q.learn);
        if (B.over === 'won') {
          for (const k1 of finds(o.kind)) p.items[k1]++;
          while (p.items.cake > 0) {
            p.items.cake--;
            const q = p.team.slice().sort((x, y) => x.lv - y.lv)[0];
            teach(q, treat(q).learn);
          }
          for (const c of changes(p, { at, night: k % 2, items: [] })) teach(c.q, become(c.q, c.to).learn);
          if (o.kind === 'wild' && R() < (p.team.length < 5 ? 0.5 : 0.2)) {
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
      for (let t = 0; t < 14; t++) {
        if (
          fight(
            id === 'tempest'
              ? stormy(crew)
              : foesFor(
                  id,
                  crew,
                  S[0].first,
                  false,
                  S.map((p) => p.team),
                ),
            { kind: 'pirate', trick: PIRATES[id]?.trick, wit: PIRATES[id]?.wit ?? 0.8, place: PIRATES[id]?.place || 'beach' },
            a,
          ) ||
          id === 'roe1'
        )
          return true;
        hard[id] = (hard[id] || 0) + 1;
        if (process.env.LOUD && crew < 2 && t > 3) console.log(id, t, S[0].team.map((q) => q.k + q.lv).join());
        // Whoever loses has another look at who is waiting at home.
        for (const p of S) {
          const worth1 = (q) => stats(q).max / 2 + stats(q).atk + stats(q).def + stats(q).spd,
            best = p.box.slice().sort((x, y) => worth1(y) - worth1(x))[0],
            weak = p.team.slice().sort((x, y) => worth1(x) - worth1(y))[0];
          if (best && worth1(best) > worth1(weak) * 0.94) {
            p.team[p.team.indexOf(weak)] = best;
            p.box[p.box.indexOf(best)] = weak;
          }
        }
        // Nobody over there gets any weaker, so there is only one way: some training, and another try.
        wild(a, 5);
        more += 5;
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
      ['floe', 7, ['sleet']],
      ['slide', 5, ['bjorn']],
      ['cave', 5, ['fiddlers']],
      ['white', 6, ['flurry', 'roe5', 'rime']],
      ['vents', 7, ['soot']],
      ['pipes', 6, ['rivet']],
      ['glass', 6, ['bella']],
      ['mine', 7, ['flint', 'roe6', 'tock']],
      ['park', 7, []],
      ['midway', 6, ['duke', 'peggy', 'mo']],
      ['mirrors', 5, ['mimi', 'maybe']],
      ['coaster', 7, ['roe7', 'garibaldi']],
      ['garden', 10, ['drowse', 'pin', 'scorch', 'missh', 'glass', 'grandfather', 'roe8', 'king']],
    ]) {
      if (good && ['floe', 'vents', 'park', 'garden'].includes(a))
        (lv[a] ||= []).push(Math.max(...S[0].team.map((p) => p.lv)), Math.min(...S[0].team.map((p) => p.lv)));
      if (a !== 'camp') wild(a, w);
      for (const id of ids) good &&= pirate(id, a);
      if (a === 'camp') wild(a, w);
    }
    done += good;
  }
  ok(`${crew} can win: ${done} of ${runs}, ${lost} lost on the way`, done >= runs - (crew < 2 ? 2 : 1));
  console.log(
    `${crew} robots won the story ${done} of ${runs} times, and lost ${(lost / runs).toFixed(1)} fights on the way, with ${(more / runs).toFixed(0)} more fights of training. Levels at the start of each world: ${Object.entries(lv).map(([k, l]) => `${k} ${(l.reduce((a, b) => a + b, 0) / l.length).toFixed(0)}`)}. Lost to: ${Object.entries(hard).map(([k, x]) => `${k} ${(x / runs).toFixed(1)}`)}`,
  );
}
void stats;
void all;
void there;
void isPirate;
void gain;
console.log(bad ? `${bad} of ${n} bad` : `merpal: ${n} checks all good`);
process.exit(bad ? 1 : 0);
