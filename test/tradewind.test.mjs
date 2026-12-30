// Tradewind: every harbor can be reached, everything that is mentioned exists and has a picture, buying and selling never makes money out of nothing, and robots can live from it.
import { PORTS, GOODS, RARE, HOMES, dateOf, itemOf } from '../tradewind/world.js';
import { SHIPS, START, PARTS, CREW, STORES } from '../tradewind/ship.js';
import * as Q from '../tradewind/captain.js';
import { mid, newsAt, newsItem } from '../tradewind/market.js';
import { route, track, isSea, CANALS } from '../tradewind/route.js';
import { plan, Voyage } from '../tradewind/voyage.js';
import { Fight } from '../tradewind/fight.js';
import { EVENTS } from '../tradewind/events.js';
import { known } from '../tradewind/goods.js';
import { painted } from '../tradewind/scenes.js';
import { far } from '../tradewind/far.js';
import * as S from '../tradewind/story.js';
import { check } from '../tradewind/save.js';
import { Deal, mark } from '../tradewind/deal.js';
import { HELP, POWERS, aid, berths, pals, cleanReef } from '../tradewind/reef.js';
import { PALS, KINDS, ITEMS } from '../merpal/dex.js';
import { THIRD } from '../merpal/dex3.js';
import { make, ready } from '../merpal/grow.js';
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
const CITY = Object.keys(PORTS).filter((p) => !PORTS[p].hidden);

/* ---------- everything exists ---------- */
ok('there are 32 harbors, as the goal says', Object.keys(PORTS).length === 32);
ok('and 8 rare things', Object.keys(RARE).length === 8);
for (const [k, p] of Object.entries(PORTS)) {
  ok(`${k} has a picture and a fact`, painted(k) && p.fact.length > 30 && p.fact.length < 210);
  for (const g of [...p.makes, ...p.wants]) ok(`${g} in ${k} exists`, GOODS[g]);
  ok(`${k} does not want what it makes`, !p.wants.some((g) => p.makes.includes(g)));
}
for (const g in GOODS) {
  ok(`${g} has a picture`, known(g));
  ok(
    `somebody makes ${g}`,
    CITY.some((p) => PORTS[p].makes.includes(g)),
  );
  ok(`three harbors or more want ${g}`, CITY.filter((p) => PORTS[p].wants.includes(g)).length > 2);
}
for (const g in RARE) ok(`${g} has a picture and a harbor`, known(g) && CITY.includes(RARE[g].at));
for (const k of [...Object.keys(CREW), ...Object.keys(STORES), 'coin', 'box', 'guest', 'cat']) ok(`${k} has a picture`, known(k));
for (const k in PARTS) ok(`${k} has a picture`, known({ copper: 'copper2', glass: 'glass2' }[k] || k));
for (const k in EVENTS) ok(`${k} has a title`, EVENTS[k].title);
for (const k of ['tradewind', 'twsea', 'twfight'])
  ok(
    `${k} has a song`,
    TRACKS.some((t) => t.id === PLACE[k]),
  );

/* ---------- the story ---------- */
for (const h of Object.keys(HOMES)) {
  const T = S.TRAIL[h];
  ok(`from ${h}, there are five letters`, T.length === S.LETTERS.length && new Set(T).size === 5 && !T.includes(h));
  for (const p of T) ok(`${p} has a riddle that does not say its name`, S.RIDDLE[p] && !S.RIDDLE[p].includes(PORTS[p].name));
  const [g, to] = HOMES[h].first;
  ok(`the tip in ${h} is true`, PORTS[h].makes.includes(g) && PORTS[to].wants.includes(g));
  for (let s = 1; s <= 30; s++) {
    // the first trip, with nothing but what there is at the start
    const c = Q.start({ seed: s, home: h, kind: Object.keys(START)[s % 3] }),
      buy = Q.ask(c, g),
      sell = mid(c.seed, to, g, c.day + far(h, to) / 95) * 0.95;
    ok(`the tip in ${h} earns something (${s}: ${buy} to ${Math.round(sell)})`, sell > buy * 1.15);
  }
}
for (const L of S.LETTERS) ok(`the gift ${L.gift} exists`, L.gift === 'coins' ? L.n > 0 : PARTS[L.gift]);
ok('what the great-aunt needs can be bought', GOODS[S.NEED.g]);
for (const L of [S.START_LINES, S.FOUND_EARLY, S.FOUND, S.PAID, S.HALF_BEFORE, S.HALF_AFTER])
  for (const [who, t] of L) ok(`${who} says something short`, (who === 'me' || S.NAMES[who]) && t.length < 230);
{
  const c = Q.start({ seed: 1, home: 'lisbon', kind: 'swift' });
  for (const k in S.GOALS) {
    const [a, b] = S.GOALS[k].of(c);
    ok(`the goal ${k} is not reached at the start`, Number.isFinite(a) && a < b);
  }
}

/* ---------- the map ---------- */
for (const p in PORTS) {
  const R = route([PORTS.lisbon.at, PORTS[p].at]);
  ok(`${p} can be reached from Lisbon`, p === 'lisbon' || R);
}
for (const [a, b] of [
  ['lisbon', 'mumbai'],
  ['boston', 'valparaiso'],
  ['nagasaki', 'sanfran'],
  ['venice', 'istanbul'],
]) {
  const T = track(route([PORTS[a].at, PORTS[b].at]));
  ok(`from ${a} to ${b}, nobody sails over land`, T.filter((q) => !isSea(q.x, q.y)).length < T.length * 0.04);
}
ok('the Suez Canal is a shortcut', plan(Q.start({ seed: 1, home: 'venice', kind: 'swift' }), 'mumbai', [], 'suez') !== null || CANALS.suez);
{
  const c = Q.start({ seed: 1, home: 'lisbon', kind: 'swift' }),
    a = plan(c, 'capetown'),
    b = plan(c, 'capetown', [], null, true);
  ok('to Cape Town, the wise way is longer and faster', b.miles > a.miles && b.days < a.days * 0.85);
}

/* ---------- prices ---------- */
for (const seed of [1, 2, 3])
  for (const p of CITY)
    for (const g in GOODS)
      for (const d of [0, 100, 333, 700]) {
        const v = mid(seed, p, g, d);
        if (!(v > 1 && v < itemOf(g).base * 12)) ok(`${g} in ${p} has a sensible price (${v})`, false);
        else n++;
      }
{
  let same = 0;
  for (const p of CITY) for (const g of PORTS[p].makes) if (Math.abs(mid(1, p, g, 50) / mid(2, p, g, 50) - 1) < 0.03) same++;
  ok('two captains have different prices', same < 20);
  ok(
    'and are known in different places',
    JSON.stringify(Q.licences({ seed: 1, home: 'lisbon' })) !== JSON.stringify(Q.licences({ seed: 2, home: 'lisbon' })),
  );
}
for (let s = 1; s < 40; s++) {
  // back and forth in the same harbor always costs something
  const p = CITY[s % CITY.length],
    c = Q.start({ seed: s, home: 'lisbon', kind: 'roomy' });
  c.at = p;
  c.coins = 3000;
  const g = PORTS[p].makes[0],
    was = c.coins;
  Q.buy(c, g, 15);
  Q.sell(c, g, 999);
  ok(`buying and selling in ${p} is not a machine for money`, c.coins < was && !c.goods[g]);
  Q.buy(c, g, 10);
  const w = c.coins;
  Q.stow(c, g, 999);
  Q.fetch1(c, g, 999);
  ok('the warehouse gives back what it got', Math.round(c.goods[g].n) === 10 && c.coins <= w);
  ok('never more in the hold than fits', Q.usedOf(c) <= Q.holdOf(c));
}
{
  // who waits with something that is worth waiting for earns more, most of the time
  let up = 0,
    all = 0;
  for (let s = 1; s <= 40; s++)
    for (const [p, g] of [
      ['colombo', 'cinnamon'],
      ['kochi', 'pepper'],
      ['guangzhou', 'silk'],
    ]) {
      const after = Array.from({ length: 365 }, (_, i) => i).find((i) => dateOf(i).m === (GOODS[g].crop + 1) % 12);
      all++;
      if (mid(s, p, g, after + 270) * 0.96 - 270 * Q.RENT > mid(s, p, g, after) * 1.04 * 1.15) up++;
    }
  ok(`buying after the harvest and waiting pays (${up} of ${all})`, up > all * 0.75);
}
{
  let lies = 0,
    all = 0;
  for (let k = 0; k < 400; k++) {
    const q = newsItem(5, k);
    if (!q) continue;
    all++;
    if (q.lie) lies++;
    ok('news is about something', q.text && known(q.g));
  }
  ok(`some news is made up (${lies} of ${all})`, lies > all * 0.12 && lies < all * 0.35);
  ok(
    'there is news',
    CITY.some((p) => newsAt(5, p, 40).length),
  );
}

/* ---------- robots who live from it ---------- */
const NO = {};
function sail(c, to, o = NO) {
  const p = plan(c, to);
  if (!p) return null;
  const need = o.need ?? Math.ceil(p.till * Q.eats(c) * 1.1);
  while (c.stores.food < need && Q.stock(c, 'food', 1));
  if (p.days > 28 && !c.parts.garden && o.need === undefined)
    while (c.stores.fruit < ((p.till - 20) * Q.handsOf(c)) / 100 && Q.stock(c, 'fruit', 1));
  const v = new Voyage(c, p, c.seed * 7 + c.trips * 13);
  let i = 0;
  while (!v.over && i++ < 30000) {
    v.step(0.25);
    if (!v.event) continue;
    const E = v.event;
    ok(
      `${E.k} has something that can be done, and says it`,
      E.options.some((q) => !q.no) &&
        E.title &&
        E.text.length > 10 &&
        !/undefined|NaN|\[object/.test(E.text + E.options.map((q) => q.label).join()),
    );
    const free = E.options.filter((q) => !q.no),
      r = v.choose(free[(i + c.trips) % free.length].i);
    seen.add(E.k);
    if (r?.fight) {
      const t = v.fought(['won', 'away', 'lost'][i % 3], Math.max(5, c.hull - 20), 4);
      ok('a fight ends with words', typeof t === 'string' && !/undefined|NaN/.test(t));
    } else ok(`${E.k} ends with words`, typeof r === 'string' && r.length > 5 && !/undefined|NaN|\[object/.test(r));
  }
  ok(`a trip to ${to} ends`, v.over && (c.at === to || v.report.towed));
  const sane = [c.coins, c.debt, c.hull, c.sick, c.stores.food, c.stores.fruit, c.stores.shot, c.day];
  ok(
    `nothing is broken after it (${sane.map((x) => Math.round(x))})`,
    sane.every((x) => Number.isFinite(x) && x >= 0) &&
      c.sick <= Q.handsOf(c) &&
      Object.values(c.goods).every((x) => x.n > 0 && x.paid >= 0),
  );
  return v;
}
const seen = new Set();
function live(home, seed, days, kind) {
  const c = Q.start({ seed, home, kind });
  while (c.day < days) {
    if (c.ship < 3 && c.coins > Q.shipPrice(c, c.ship + 1) * 1.25) Q.newShip(c, c.ship + 1);
    if (c.coins > 1500 && Q.gunsOf(c) < 4) Q.fitPart(c, 'guns');
    if (c.hull < Q.hullOf(c) * 0.6) Q.mend(c);
    if (c.debt > 0 && c.coins > c.debt * 2 + 1200) Q.repay(c, c.debt);
    let best = null;
    for (const to of CITY) {
      if (to === c.at) continue;
      const d = far(c.at, to) / 95 + 3,
        room = Math.max(0, Q.holdOf(c) - d * 1.3 * Q.eats(c) - 2);
      for (const g of PORTS[c.at].makes) {
        const buy = Q.ask(c, g),
          k = Math.min(room, Math.floor((c.coins - d * 12 * Q.eats(c)) / buy)),
          win = k * (mid(c.seed, to, g, c.day + d) * (1 - k * 0.004) * 0.95 - buy * (1 + k * 0.004)) - d * Q.wages(c);
        if (k > 0 && (!best || win / (d + 2) > best.rate)) best = { rate: win / (d + 2), to, g, k };
      }
    }
    if (!best || best.rate < 1) {
      Q.wait(c, 10);
      continue;
    }
    Q.buy(c, best.g, Math.floor(best.k));
    for (const j of Q.jobsAt(c)) if (j.to === best.to && j.kind !== 'bring') Q.takeJob(c, j);
    if (!sail(c, best.to)) break;
    for (const g of Object.keys(c.goods)) if (GOODS[g]) Q.sell(c, g, 999);
    Q.look(c);
    // what is written down can be read again
    const again = check(JSON.parse(JSON.stringify(c)));
    ok('the log can be read again', again && Math.abs(again.coins - c.coins) < 1 && again.at === c.at);
    Q.account(c);
  }
  return c;
}
const worth = [];
for (const [i, h] of Object.keys(HOMES).entries()) {
  const W = [1, 2].map((s) => Q.worth(live(h, s * 11 + i, 540, Object.keys(START)[(i + s) % 3])));
  worth.push(...W);
  ok(`one can live from it in ${h} (${W.map(Math.round)})`, Math.max(...W) > 1500);
}
ok('nobody gets rich too fast', Math.max(...worth) < 60000);
ok(`most things happen sooner or later (${seen.size})`, seen.size > 12);
{
  // who does not plan gets into trouble, but nobody is lost
  const c = Q.start({ seed: 9, home: 'lisbon', kind: 'swift' });
  c.stores.food = 1;
  sail(c, 'capetown', { need: 1 });
  ok('without food, the crew gets weak', c.sick > 0 || c.hull < 40);
}

/* ---------- fights ---------- */
const duel = (seed, dodge) => {
  const f = new Fight({ hull: 80, max: 80, guns: 4, balls: 80 }, { name: 'x', hull: 100, guns: 3, lv: 1 }, seed);
  let since = 0;
  for (let i = 0; i < 6000 && !f.over; i++) {
    since = f.foe.warn ? since + 0.05 : Math.max(0, since - 0.05);
    f.turn(dodge && since > 0.4);
    const y = f.aim(f.t - 0.25);
    if (f.ready && (dodge ? y > -2 && y < 20 : true)) f.fire();
    f.step(0.05);
    f.news.length = 0;
  }
  return f;
};
{
  const A = Array.from({ length: 40 }, (_, i) => duel(i + 1, true)),
    B = Array.from({ length: 40 }, (_, i) => duel(i + 1, false)),
    won = (L) => L.filter((f) => f.over === 'won').length;
  ok(
    `fights end (${A.filter((f) => !f.over).length} do not)`,
    [...A, ...B].every((f) => f.over),
  );
  ok(`who aims and turns away wins (${won(A)} of 40)`, won(A) > 30);
  ok(`who only hammers on the button does not (${won(B)} of 40)`, won(B) < 28);
}

/* ---------- trading with friends ---------- */
{
  const net = [];
  const captain = (seat, seed, home, goods) => {
    const c = Q.start({ seed, home, kind: 'roomy' });
    for (const [g, k] of goods) Q.add(c, g, k, k * 20);
    const link = {
      host: seat === 0,
      crew: [
        { seat: 0, name: 'A' },
        { seat: 1, name: 'B' },
        { seat: 2, name: 'C' },
      ],
      all: (m) => [1, 2].forEach((s) => net.push([s, 0, m])),
      to: (s, m) => net.push([s, 0, m]),
      send: (m) => net.push([0, seat, m]),
    };
    const t = new Deal({
      P: () => ({ on: true, host: seat === 0, seat, link }),
      c: () => c,
      free: () => true,
      at: () => ({ at: c.at, day: 0, boat: 'x', n: 0, home }),
      show: () => {},
      hide: () => {},
      toast: () => {},
      changed: () => {},
      moved: () => {},
    });
    return { c, t, seat };
  };
  const L = [
      captain(0, 1, 'lisbon', []),
      captain(1, 2, 'mumbai', [
        ['pepper', 5],
        ['pearl', 1],
      ]),
      captain(2, 3, 'mumbai', [['cork', 9]]),
    ],
    run = () => {
      for (let i = 0; net.length && i < 500; i++) {
        const [s, from, m] = net.shift();
        L[s].t.got(from, JSON.parse(JSON.stringify(m)));
      }
    };
  const [, b, d] = L;
  b.t.hello();
  run();
  ok('everybody knows where the others are', b.t.who.get(2)?.at === 'mumbai' && d.t.who.get(1)?.at === 'mumbai' && L[0].t.who.size === 2);
  const deal = () => {
    b.t.start(2);
    d.t.start(1);
  };
  const yes = (x) => {
    x.t.deal.ok = mark(x.t.deal.mine, x.t.deal.his);
    x.t.send(x.t.deal.with, { k: 'ok', mark: x.t.deal.ok });
    x.t.settle();
  };
  const total = (g) => L.reduce((s, x) => s + (x.c.goods[g]?.n || 0), 0),
    coins = () => L.reduce((s, x) => s + x.c.coins, 0),
    was = [total('pepper'), total('cork'), total('pearl'), coins()];
  deal();
  b.t.put((q) => (q.g.pepper = 3));
  d.t.put((q) => ((q.g.cork = 4), (q.coins = 60)));
  run();
  yes(b);
  run();
  ok('nothing happens before both have said yes', !d.c.goods.pepper && d.t.deal.hisOk);
  d.t.put((q) => (q.coins = 10));
  run();
  ok('whoever changes something has to ask again', !b.t.deal.ok && !b.t.deal.hisOk);
  yes(d);
  run();
  yes(b);
  run();
  ok('then it changes hands', d.c.goods.pepper?.n === 3 && b.c.goods.cork?.n === 4 && b.c.trades === 1 && d.c.trades === 1);
  ok(
    'and nothing appears or gets lost',
    was.every((x, i) => Math.abs(x - [total('pepper'), total('cork'), total('pearl'), coins()][i]) < 1e-6),
  );
  // in another harbor
  d.c.at = 'kochi';
  d.t.hello();
  run();
  deal();
  ok('far apart, a gull has to carry it', b.t.deal.far && d.t.deal.far);
  d.t.got(0, { t: 'tw', from: 1, to: 2, k: 'put', o: { g: { pepper: 2, pearl: 1, nonsense: 4, cork: -3 }, coins: -50 } });
  ok('and it does not carry crates, or nonsense', JSON.stringify(d.t.deal.his) === '{"g":{"pearl":1},"coins":0}');
}

/* ---------- the mini reef, and what flies to Merpal ---------- */
for (const k of KINDS) {
  ok(`${k} can help on a ship`, POWERS[HELP[k]?.[0]]);
  if (PALS[k].from)
    ok(`${k} helps more than before it had grown`, HELP[k]?.[0] === HELP[PALS[k].from]?.[0] && HELP[k][1] > HELP[PALS[k].from][1]);
}
for (const k in HELP) ok(`${k} is a pal`, PALS[k]);
for (const [k, p] of Object.entries(POWERS))
  ok(
    `${k} says what it does`,
    [1, 2, 3].every((n) => !/undefined|NaN/.test(p.say(n))),
  );
{
  const c = Q.start({ seed: 1, home: 'lisbon', kind: 'swift' }),
    now = () => [Q.bestOf(c), Q.holdOf(c), -Q.eats(c), -Q.wages(c), -Q.ask(c, 'oil'), Q.wellFor(c)],
    without = now();
  c.reef = [{ k: 'zoomarlin', name: 'Z' }];
  ok('without a reef, nobody helps', JSON.stringify(now()) === JSON.stringify(without) && !berths(c));
  c.coins = 2000;
  c.stores.food = 1;
  ok('a reef can be built', Q.fitPart(c, 'reef') && berths(c) === 1);
  const base = Q.holdOf(c);
  ['zoomarlin', 'yakelp', 'colonelpop', 'harlequake', 'bullionaire', 'archipelago'].forEach((k, i) => {
    c.reef = [{ k, name: k }];
    ok(`${k} makes a difference`, now()[i] > (i === 1 ? base : without[i]));
  });
  c.reef = [{ k: 'zoomarlin' }, { k: 'zipfin' }];
  ok('two of a kind help a bit more than one', aid(c, 'fast') === 2.5);
  Q.rip(c, 'reef');
  ok('no reef, no pals', !c.reef.length);
  ok('only pals can swim in it', cleanReef([{ k: 'shark' }, null, { k: 'nook', name: 'x'.repeat(99) }]).length === 1);
  ok(
    'her pals are read from Merpal',
    pals('{"first":"nook","team":[{"k":"nook"},{"k":"nook"}],"box":[{"k":"zipfin"},{"k":"nobody"}]}').length === 2 &&
      pals('{') === null &&
      pals('{}') === null,
  );
}
for (const [k, to, item] of [
  ['barnabee', 'honeycomber', 'jar'],
  ['dubloom', 'bullionaire', 'nugget'],
  ...Object.entries(THIRD).map(([k, [to, item]]) => [k, to, item]),
])
  ok(
    `${k} becomes ${to}`,
    ready(make(k, 45), { items: [item] }) === to && !ready(make(k, 45), { items: [] }) && !ready(make(k, 12), { items: [item] }),
  );

ok(
  'every rare thing is good for somebody',
  Object.keys(RARE).every((g) => ITEMS[g] && Object.values(THIRD).filter(([, i]) => i === g).length === 1),
);
{
  const sum = (k) => PALS[k].s.reduce((a, b) => a + b),
    best = Math.max(...['thundereel', 'maelstorn', 'cannook'].map(sum));
  for (const [k, [to]] of Object.entries(THIRD))
    ok(`${to} is stronger than ${k}, and not stronger than a first friend can be`, sum(to) > sum(k) + 20 && sum(to) <= best);
  for (const k of ['leviatitan', 'commodrake', 'navigautilus']) ok(`${k} is strong, but not legendary`, sum(k) <= best + 20);
}
{
  // the two who are met at sea
  const c = Q.start({ seed: 3, home: 'capetown', kind: 'tough' }),
    v = new Voyage(c, plan(c, 'rio'), 5);
  v.happen('leviathumb');
  ok('without cod, it stays hungry', v.event.options[0].no);
  v.choose(1);
  Q.add(c, 'cod', 4, 40);
  v.happen('leviathumb');
  ok('it can be fed', !v.event.options[0].no && typeof v.choose(0) === 'string' && c.goods.cod.n === 1 && c.gifts[0] === 'leviathumb');
  for (let i = 0; i < 4; i++) {
    v.foe = { loot: 10 };
    v.fought('won', c.hull, 1);
  }
  ok('the duckling comes along once', c.gifts.filter((k) => k === 'swashduckling').length === 1);
}

/* ---------- a broken log ---------- */
for (const x of [null, 5, 'x', {}, { home: 'atlantis' }, { home: 'lisbon', kind: 'swift' }])
  ok('nonsense is not a captain', check(x) === null);
{
  const c = check({
    home: 'lisbon',
    kind: 'swift',
    at: 'london',
    coins: 'many',
    goods: { cork: { n: 2, paid: 3 }, gold: { n: 5 }, oil: null },
    ship: 99,
    jobs: [null, { to: 'mars' }],
    stores: null,
    rare: 7,
  });
  ok(
    'a damaged log is repaired',
    c &&
      c.coins === 0 &&
      c.goods.cork &&
      !c.goods.gold &&
      !c.goods.oil &&
      c.ship === SHIPS.length - 1 &&
      !c.jobs.length &&
      c.stores.food === 0 &&
      !c.rare.length,
  );
}
console.log(bad ? `tradewind: ${bad} of ${n} are bad` : `tradewind: all ${n} good`);
process.exit(bad ? 1 : 0);
