// The Inside Story: the map is in one piece, everybody who is mentioned exists, and robots can win every day. Robots who ignore the lesson of the day must lose it.
import { ORGANS, ROADS, BEDS, keepIn, inArm, partOf } from '../inside/body.js';
import { CELLS, MAKES, GERMS, MEALS, NIGHT } from '../inside/cells.js';
import { MISSIONS, live, RACE } from '../inside/missions.js';
import { World } from '../inside/sim.js';
import { tunnel } from '../inside/days.js';
import { BOOK, TRY } from '../inside/book.js';
import { BEFORE, AFTER, END, STEPS, CALLS, LOST, nameOf } from '../inside/story.js';
import { icy, mason, baker, filter, dreamer, singer } from './robots2.mjs';
import { NODES, LINKS, SPOTS, tubeAt, kidney, mind, bone } from '../inside/days2.js';
import { TRACKS, PLACE } from '../music/tracks.js';
import { flat } from './source.mjs';
let n = 0,
  bad = 0;
const ok = (t, c) => {
  n++;
  if (!c) {
    bad++;
    console.log('BAD', t);
  }
};
const DT = 1 / 20,
  far = (a, b, c, d) => Math.hypot(a - c, b - d);

/* ---------- the map ---------- */
for (const [k, b] of Object.entries(BEDS)) {
  ok(`the way to the ${k} begins at the heart`, far(...ROADS.out[k].pts[0], 1372, 356) < 2);
  ok(`the way back from the ${k} begins there`, far(...ROADS.back[k].pts[0], ...b) < 2);
  ok(`the way back from the ${k} ends at the heart`, far(...ROADS.back[k].pts.at(-1), 1376, 386) < 2);
  ok(`the ${k} is inside of her`, far(...keepIn(...b), ...b) < 3);
}
for (let i = 0; i < 400; i++) {
  const p = keepIn((i * 397) % 2000, (i * 211) % 740);
  ok(`${p} stays where it is`, far(...keepIn(...p), ...p) < 1.5);
  ok('it is somewhere', partOf(...p) && !Number.isNaN(p[0] + p[1]));
}
ok(
  'blood from the gut goes to the liver first',
  ROADS.back.gut.pts.some((p) => far(...p, ORGANS.liver.x, ORGANS.liver.y) < 30),
);

/* ---------- the book and the story ---------- */
for (const k of [
  ...Object.keys(CELLS),
  ...Object.keys(GERMS),
  'red',
  'sugar',
  'protein',
  'skin',
  'fever',
  'pancreas',
  'kidney',
  'bladder',
  'glands',
  'calc',
  'salt',
  'waste',
  'key',
])
  ok(`${k} is in the book`, BOOK[k]?.real.length > 60);
for (const k of ['alarm', 'pal', 'cramp', 'dust', 'water', 'air', 'spleen', 'adren', 'acid', 'fin', 'arms'])
  ok(`${k} is in the book`, BOOK[k]?.real.length > 60 && BOOK[k].game.length > 20);
ok(
  'nobody who is new is called by a name that does not exist',
  Object.values(NIGHT).every((x) => x.pic.length === 3),
);
for (const k of ['heart', 'lungs', 'brain', 'stomach', 'gut', 'liver', 'marrow', 'node', 'spine', 'tail'])
  ok(`${k} is in the book`, BOOK[k]?.game.length > 20);
const known = (id) => id === 'me' || !!nameOf(id, '') || !!CELLS[id];
for (const m of MISSIONS) {
  ok(`${m.id} is told`, BEFORE[m.id] && AFTER[m.id] && STEPS[m.id] && TRY[m.id]);
  for (const [who, text] of [...BEFORE[m.id].lines, ...BEFORE[m.id].inside, ...AFTER[m.id]])
    ok(`${who} exists`, known(who) && text.length > 2);
  for (const s of STEPS[m.id]) ok(`${s.who} exists`, known(s.who) && (s.until || s.time));
  const i = MISSIONS.indexOf(m) + 1;
  ok(
    'three nights to choose from, except after the last day',
    Object.values(NIGHT).filter((x) => x.of === i).length === (i < MISSIONS.length ? 3 : 0),
  );
  ok('it says something at the end', m.won && m.icon && m.stars.length === 3 && ORGANS[m.icon === 'skin' ? 'heart' : m.icon]);
}
for (const k in CALLS) ok(`${k}: somebody says it, and it ends`, known(CALLS[k].who) && (CALLS[k].until || CALLS[k].time));
for (const k in END) for (const [who] of END[k].lines) ok(`${who} exists`, known(who));
ok('both weeks have an end', END.cross && END.home);
const src =
  flat('inside/main.js') + flat('inside/sim.js') + ['missions', 'days', 'missions2', 'days2'].map((f) => flat(`inside/${f}.js`)).join('');
for (const k in CALLS) ok(`${k} can happen`, src.includes(`'${k}'`));
for (const [, k] of src.matchAll(/'lost', ?'(\w+)'/g)) ok(`${k}: it says why she lost`, LOST[k]?.length === 2);
ok(
  'the songs exist',
  ['inside', 'inrace'].every((p) => TRACKS.some((t) => t.id === PLACE[p])),
);

/* ---------- the rules, one at a time ---------- */
const run = (w, secs, f) => {
  for (let i = 0; i < secs * 20; i++) {
    f?.(i);
    w.step(DT);
    w.news.length = 0;
  }
  return w;
};
{
  const eat = (lvl) => run(new World({ food: ['noodle'], sugar: 5, levels: { gut: lvl } }), 40).sugar;
  ok('more blood for the gut, more sugar', eat(3) > eat(1) && eat(1) > eat(0));
  ok('no blood, no sugar', eat(0) < 5);
  const swim = (reds, sugar = 60) => {
    const w = new World({ reds, sugar, levels: { tail: 3 } });
    w.swims = true;
    return run(w, 60).strokes;
  };
  ok('more red cells, more strokes', swim(20) > swim(10) * 1.5);
  ok('without sugar it still goes, but slowly', swim(12, 0) > 5 && swim(12, 0) < swim(12) * 0.6);
  const both = new World({ reds: 12, sugar: 60, food: ['noodle'], levels: { tail: 3, gut: 3 } });
  both.swims = true;
  ok('digesting takes away from swimming', run(both, 25).strokes < swim(12) * 0.6 * 0.95);
  // everybody finds the way, everywhere
  for (const [x, y] of [
    [120, 200],
    [120, 560],
    [470, 300],
    [960, 300],
    [1450, 500],
    [1850, 300],
    [1200, 60],
    [1200, 680],
    [748, 480],
  ])
    for (const k of Object.keys(CELLS)) {
      if (k === 'neutro') continue;
      const w = new World({}),
        s = w.squad(k, 4, 700, 300);
      w.send(s.id, x, y);
      run(w, 75);
      const U = w.units.filter((u) => u.sq === s.id);
      ok(
        `${k} get to ${x}, ${y}`,
        U.length === 4 && U.every((u) => !u.road && far(u.x, u.y, s.x, s.y) < 130 && inArm(u.x, u.y) === inArm(s.x, s.y)),
      );
    }
  // a reflex is faster than the brain
  const burn = (relay, quick) => {
    const w = new World({});
    w.relay = relay;
    w.hot();
    run(w, 14, () => quick && w.pull());
    return w.count.burns;
  };
  ok('with the reflex she is never burned', burn(true) === 0);
  ok('without it she is, even if the brain answers at once', burn(false, true) > 0);
  ok('and worse if nobody answers', burn(false, false) > burn(false, true));
  // slippery ones
  const slick = (known) => {
    const w = new World({ known: known ? ['slick'] : [] });
    w.squad('neutro', 6, 700, 400);
    if (known) w.squad('bcell', 3, 700, 440);
    for (let i = 0; i < 3; i++) w.germ('slick', 660 + i * 30, 400, { age: 0 });
    return run(w, 18).germs.length;
  };
  ok('nobody can hold a slippery one', slick(false) === 3);
  ok('until something sticks to it', slick(true) === 0);
}

/* ---------- robots ---------- */
const crowd = (L) => {
  let b = null,
    m = 0;
  for (const g of L) {
    const k = L.filter((q) => far(q.x, q.y, g.x, g.y) < 110).length;
    if (k > m) [m, b] = [k, g];
  }
  return b;
};
// Two things every four seconds, which is about what somebody does who is nine and reads everything.
function play(i, bot, { seed = 1, food = ['noodle', 'soup'], ups = [] } = {}) {
  const m = MISSIONS[i],
    w = m.make({ seed, ups, ...(m.meals ? { food } : {}) });
  m.begin(w);
  if (w.race) w.race.held = false;
  let left = 0;
  w.pump1 = (a, k) => kidney.pump(w, a, k);
  w.run1 = (q, P) => mind.send(w, q, P);
  for (const k of ['make', 'send', 'blood', 'act', 'pump1', 'run1']) {
    const f = w[k].bind(w);
    w[k] = (...a) => {
      if (k === 'blood' && w.organs[a[0]].lvl === a[1]) return true;
      if (left < 1 || !f(...a)) return false;
      left--;
      return true;
    };
  }
  for (let j = 0; w.ph === 'play' && w.t < 620; j++) {
    if (j % 80 === 0) {
      left = 2;
      bot(w);
    }
    live(m, w, DT);
    w.news.length = 0;
  }
  return w;
}
const racer =
  (grow = true) =>
  (w) => {
    const r = w.race,
      s = w.squads[0],
      g = crowd(w.germs);
    if (g && s && far(s.x, s.y, g.x, g.y) > 120) w.send(s.id, g.x, g.y);
    w.blood('tail', r.t > -3 ? 3 : 0);
    w.blood('gut', r.t < -3 ? 3 : w.stomach.length + w.inGut.length ? 2 : 0);
    if (grow && r.t < 0 && w.reds.length < 19) w.make('red');
    if (w.snack) w.grab();
  };
const doctor =
  (skip = '') =>
  (w) => {
    if (w.hungry) {
      w.hungry = false;
      w.eat(w.protein < w.sugar ? 'clam' : 'noodle');
    }
    if (skip === 'node') for (const u of w.units) u.tag = null;
    const can = (k) => k !== skip && w.make(k),
      hole = w.wounds.find((q) => q.open > 0),
      many = (k) => w.units.filter((u) => u.k === k).length,
      q = w.organs.marrow.queue;
    for (const s of w.squads) {
      if (s.k === 'plate') {
        if (hole && s.at !== hole.id && w.send(s.id, hole.x, hole.y)) s.at = hole.id;
        continue;
      }
      if (s.k === 'mender') {
        if (w.nerve < 1 && Math.abs(s.x - Math.max(166, w.edge())) > 120) w.send(s.id, Math.max(166, w.edge()) + 30, 320);
        continue;
      }
      if (s.k === 'macro' && w.units.some((u) => u.sq === s.id && u.tag)) {
        if (!s.lab && w.send(s.id, 748, 500)) s.lab = true;
        continue;
      }
      s.lab = false;
      const g = crowd(w.germs.filter((z) => w.lit(z) && (s.k !== 'bcell' || z.k === 'slick')));
      if (g && far(s.x, s.y, g.x, g.y) > 150) w.send(s.id, g.x, g.y);
      else if (!g && w.germs.length && w.t - (s.w || 0) > 12) {
        s.w = w.t;
        w.send(s.id, w.germs[0].x, w.germs[0].y);
      }
    }
    w.blood('gut', 3);
    w.blood('marrow', 3);
    if (w.known.size && w.germs.some((g) => g.k === 'slick') && many('bcell') < 6) can('bcell');
    if (w.can.has('mender') && w.nerve < 1 && many('mender') + q.filter((z) => z.k === 'mender').length * 2 < 4) can('mender');
    if (w.can.has('relay') && !w.relay && w.nerve > 0.3) can('relay');
    if (q.length < 2) {
      if (hole && hole.open > many('plate') + q.filter((z) => z.k === 'plate').length * 6) can('plate');
      else if (w.reds.length < 16) can('red');
      else if (many('neutro') < 14) can('neutro');
      else if (many('macro') < 5) can('macro');
    }
    if (w.heat?.told) w.pull();
  };
const feed = (w, k) => {
  if (!w.hungry) return;
  w.hungry = false;
  w.eat(k);
};
const count = (w, k) =>
  w.units.filter((u) => u.k === k).length + w.organs.node.queue.concat(w.organs.marrow.queue).filter((q) => q.k === k).length * MAKES[k].n;
const go = (w, k, x, y, d = 90) => {
  for (const s of w.squads) if (s.k === k && far(s.x, s.y, x, y) > d) w.send(s.id, x, y);
};
// skip: what this one does not know about
const nurse =
  (skip = '') =>
  (w) => {
    feed(w, w.protein < w.sugar ? 'clam' : 'noodle');
    if (skip !== 'node')
      for (const s of w.squads)
        if (s.k === 'macro' && w.units.some((u) => u.sq === s.id && u.tag)) {
          if (!s.lab && w.send(s.id, 748, 500)) s.lab = true;
        } else if (s.k === 'macro') {
          s.lab = false;
          if (far(s.x, s.y, 1800, 370) > 90) w.send(s.id, 1800, 370);
        }
    w.blood('node', 3);
    if (skip !== 'tcell' && count(w, 'tcell') < 9) w.make('tcell');
    if (w.germs.filter((g) => g.k === 'sniff').length > 3 && skip !== 'sneeze') w.act('sneeze');
    const T = w.squads.filter((s) => s.k === 'tcell');
    T.forEach((s, i) => {
      const [x, y] = i % 2 ? [1560, 370] : [1800, 370];
      if (far(s.x, s.y, x, y) > 60) w.send(s.id, x, y);
    });
    if (count(w, 'bcell') < 3) w.make('bcell');
    w.blood('gut', 3);
  };
const plumber =
  (skip = '') =>
  (w) => {
    const pal = tunnel.n(w, 'pal'),
      cramp = tunnel.n(w, 'cramp'),
      bad = w.stomach.filter((b) => MEALS[b.m].bad).length;
    if (bad > 4 && w.water > 30 && skip !== 'up') w.act('up');
    feed(w, w.water < 40 ? 'broth' : skip === 'kelp' ? 'noodle' : 'kelp');
    if (cramp > 5 && cramp > pal * 0.7 && w.water > 36 && skip !== 'flush') w.act('flush');
    if (!!w.acid !== bad > 0) w.act('acid');
    w.blood('gut', 3);
    const g = crowd(w.germs);
    if (g) go(w, 'macro', g.x, g.y);
  };
const gardener =
  (skip = '') =>
  (w) => {
    feed(w, 'noodle');
    if (skip !== 'calmer' && count(w, 'calmer') < 9) w.make('calmer');
    const P = [
      [1500, 370],
      [1680, 370],
      [1380, 370],
    ];
    w.squads.filter((s) => s.k === 'calmer').forEach((s, i) => far(s.x, s.y, ...P[i % 3]) > 60 && w.send(s.id, ...P[i % 3]));
    const g = w.germs.find((q) => w.lit(q));
    go(w, 'neutro', ...(g ? [g.x, g.y] : [1100, 370]), 120);
    if (w.dust.length > 5 && skip !== 'sneeze') w.act('sneeze');
    if (w.tight > 0.55 && skip !== 'adren') w.act('adren');
    w.blood('tail', 3);
    w.blood('gut', w.stomach.length ? 1 : 0);
    w.blood('node', 3);
  };
const diver =
  (skip = '') =>
  (w) => {
    if (w.air === null) {
      if (w.reds.length < 20 && skip !== 'red') w.make('red');
      w.blood('marrow', 3);
      w.blood('gut', 3);
      return;
    }
    if (skip !== 'spleen') w.act('spleen');
    w.blood('marrow', 0);
    if (skip === 'blood') return void w.blood('tail', 3);
    w.blood('gut', 0);
    for (const k of ['fin', 'arms']) w.blood(k, (w.nap[k]?.t || 0) > 20 ? 1 : 0);
    w.blood('tail', w.current > 0 ? 0 : 3);
    if (skip !== 'calm' && !!w.calm !== w.current > 0) w.act('calm');
    if (w.current < 0 && w.sugar > 34) w.sprint();
  };
const captain =
  (skip = '') =>
  (w) => {
    const hole = w.wounds.find((q) => q.open > 0),
      dead = w.air !== null;
    feed(w, w.protein < 12 ? 'clam' : 'noodle');
    if (dead) {
      w.act('spleen');
      for (const k of ['fin', 'arms', 'gut']) w.blood(k, (w.nap[k]?.t || 0) > 18 ? 1 : 0);
      w.blood('marrow', 0);
      w.blood('tail', 3);
      return;
    }
    if (hole && skip !== 'plate') {
      if (count(w, 'plate') < 12) w.make('plate');
      go(w, 'plate', hole.x, hole.y);
    }
    if (w.reds.length < 18) w.make('red');
    w.blood('marrow', 2);
    w.blood('gut', w.stomach.length + w.inGut.length ? 2 : 0);
    w.blood('tail', 3);
    const g = crowd(w.germs.filter((q) => w.lit(q)));
    if (g) for (const k of ['neutro', 'macro']) go(w, k, g.x, g.y, 130);
    if (w.germs.some((q) => q.k === 'slick') && count(w, 'bcell') < 3) w.make('bcell');
    if (w.way > 0.3 && count(w, 'calmer') < 6 && skip !== 'calmer') w.make('calmer');
    go(w, 'calmer', 1560, 370);
    if (w.dust.length > 5) w.act('sneeze');
    if (w.tight > 0.5) w.act('adren');
    if (w.way > 0.86) w.sprint();
  };
const wins = (i, bot, o = {}) => [1, 2, 3, 4].filter((seed) => play(i, bot, { seed, ...o }).ph === 'won').length;
for (const food of [
  ['fruit', 'noodle'],
  ['noodle', 'clam'],
  ['fruit', 'clam'],
  ['fruit', 'soup'],
  ['clam', 'soup'],
  ['noodle', 'soup'],
])
  ok(`the race can be won on ${food.map((k) => MEALS[k].name).join(' and ')}`, wins(0, racer(), { food }) === 4);
ok('but not without more red cells', wins(0, racer(false), { food: ['noodle', 'soup'] }) === 0);
ok('the race takes a while', play(0, racer()).t - RACE.ready > 60);
ok('the scrape can be won', wins(1, doctor()) >= 3);
ok('but not without platelets', wins(1, doctor('plate')) === 0);
ok('and not without the lymph node', wins(1, doctor('node')) === 0);
ok('the numb fin can be won', wins(2, doctor()) >= 3);
ok('the cold can be cured', wins(3, nurse()) >= 3);
ok('but not without killer cells', wins(3, nurse('tcell')) === 0);
ok('and nobody can make those without a piece of a sniffler', wins(3, nurse('node')) === 0);
ok('the clam can be beaten', wins(4, plumber()) >= 3);
ok('but it takes a lot longer without a big flush', play(4, plumber('flush')).t > play(4, plumber()).t * 1.4);
ok('the flower field can be crossed', wins(5, gardener()) >= 3);
ok('but not without calmers', wins(5, gardener('calmer')) === 0);
ok('the dead water can be crossed', wins(6, diver()) >= 3);
ok('the Great Crossing can be made', wins(7, captain()) >= 3);
/* the second week: who knows everything wins, and who leaves out the lesson of the day does not */
const WEEK = {
  ice: [icy, 'heat', 'sweat'],
  crack: [mason, 'load', 'move', 'builder'],
  candy: [baker, 'keys', 'call'],
  salt: [filter, 'pumps', 'salt'],
  night: [dreamer, 'wash', 'runs'],
  home: [singer, 'heat', 'keys', 'adren', 'song'],
};
const dayOf = (id) => MISSIONS.findIndex((m) => m.id === id);
for (const id in WEEK) {
  const [bot, ...skips] = WEEK[id],
    i = dayOf(id),
    W = [1, 2, 3, 4].map((seed) => play(i, bot(), { seed }));
  ok(
    `${id} can be won`,
    W.every((w) => w.ph === 'won'),
  );
  ok(
    `${id}: all three stars can be reached`,
    W.some((w) => MISSIONS[i].stars.every((s) => s[1](w))),
  );
  for (const s of skips) ok(`${id} cannot be won without ${s}`, wins(i, bot(s)) === 0);
}
{
  // every memory has a way from one side of the brain to the other, and every place in the tube is far enough from the next for a finger
  const w = MISSIONS[dayOf('night')].make({});
  MISSIONS[dayOf('night')].begin(w);
  for (const m of w.mem) {
    const seen = new Set([m.from]);
    for (let k = 0; k < 9; k++) for (const [a, b] of LINKS) if (seen.has(a) || seen.has(b)) (seen.add(a), seen.add(b));
    ok(`${m.name} has a way`, seen.has(m.to) && NODES[m.from] && NODES[m.to]);
  }
  for (let i = 0; i < SPOTS; i++)
    for (let j = 0; j < i; j++) ok(`the places ${i} and ${j} are apart`, far(...tubeAt(i + 1), ...tubeAt(j + 1)) > 62);
  const c = MISSIONS[dayOf('crack')].make({});
  MISSIONS[dayOf('crack')].begin(c);
  ok('the bone is broken at first', bone.weakest(c) < 0.1);
}
{
  const w = new World({ reds: 12, levels: { tail: 3 } });
  w.swims = true;
  w.air = 60;
  run(w, 60);
  ok('without air nobody gets any oxygen', w.air === 0 && w.organs.brain.o2 < 0.1);
  const swells = (tight) => {
    const v = new World({ reds: 12, sugar: 60, levels: { tail: 3 } });
    v.swims = true;
    v.tight = tight;
    return run(v, 40).strokes;
  };
  ok('swollen airways make her slow', swells(0.9) < swells(0) * 0.6);
}
ok(
  'nobody wins by watching',
  MISSIONS.map((_, i) => i).every((i) => wins(i, () => {}) === 0),
);
for (const k in NIGHT) {
  const i = NIGHT[k].of,
    bot = [racer, doctor, doctor, nurse, plumber, gardener, diver, captain, icy, mason, baker, filter, dreamer, singer][i]();
  ok(`${NIGHT[k].name} does not break anything`, play(i, bot, { ups: [k], seed: 2 }).ph !== undefined);
}
for (const k in MAKES) ok(`${k} is made somewhere real`, ORGANS[MAKES[k].at] && (k === 'red' || k === 'relay' || CELLS[k]));
console.log(bad ? `${bad} of ${n} bad` : `inside: ${n} checks all good`);
if (bad) process.exit(1);
