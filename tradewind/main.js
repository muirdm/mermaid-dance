// Tradewind: buy where it is cheap, sell where it is rare, and get there in between. The rules are in captain.js and voyage.js; this is the screen around them.
import { clock } from '../js/clock.js';
import { hide, me, menu, needMe, show, toast } from '../js/frame.js';
import { arrow, onward, skipper } from '../js/onward.js';
import { $, h, btn, panel, first, sounds, playBtn, corners, maker } from '../js/ui.js';
import { home } from '../js/boot.js';
import { count1 } from '../js/feats.js';
import { Merfolk, playerLook } from '../js/rig.js';
import { party } from '../js/party.js';
import * as audio from '../js/audio.js';
import * as music from '../js/music.js';
import { PORTS, GOODS, RARE, HOMES, MONTHS, dateOf, yearDay, itemOf } from './world.js';
import { SHIPS, START, PARTS, CREW, STORES } from './ship.js';
import * as Q from './captain.js';
import { newsAt, newsItem, goodsAt, MAKERS, mid } from './market.js';
import { plan, Voyage } from './voyage.js';
import { CANALS, along, days as daysOn } from './route.js';
import { wind, wrap } from './wind.js';
import { Fight } from './fight.js';
import { harbor, ship } from './scenes.js';
import { Chart } from './chart.js';
import { moment, battle } from './sea.js';
import { pic } from './goods.js';
import { mug, extra } from './people.js';
import { priceChart } from './paper.js';
import { hash } from './market.js';
import { load, keep, KEY } from './save.js';
import { Table } from './table.js';
import { HELP, POWERS, aid, berths, pals } from './reef.js';
import { degrees } from './events.js';
import { post } from '../js/mail.js';
import * as T from './story.js';

const game = $('#game'),
  stage = $('#stage'),
  ov = $('#overlay'),
  cv = $('#world'),
  chart = new Chart(cv),
  touchy = matchMedia('(pointer: coarse)').matches;
// c: the captain. mode: title, talk, harbor, chart, sea, fight.
// The pictures of the pals are only fetched if somebody has pals.
let pal = null;
const fetchPals = () =>
  pal
    ? Promise.resolve(pal)
    : Promise.all([import('../merpal/pals.js'), import('../merpal/dex.js')]).then(
        ([m, d]) => (pal = extra.pal = { ...m, NAMES: Object.fromEntries(d.KINDS.map((k) => [k, d.PALS[k].name])) }),
      );
let c = load(),
  mode = 'title',
  t = 0,
  view = { W: 1, H: 1, d: 1 },
  v = null, // the voyage
  to = null, // where to, on the chart
  stops = [],
  canal = null,
  wise = false,
  trip = null, // the plan
  straight = null,
  pull = null,
  f = null, // the fight
  fx = [],
  fast = false,
  eventPic = null,
  P = null;
const put = (e, ...k) => e.replaceChildren(...k.flat().filter(Boolean)),
  say = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`,
  low = (g) => itemOf(g).name.toLowerCase(),
  portName = (p) => PORTS[p].name,
  save = () => mode !== 'sea' && mode !== 'fight' && keep(c),
  flag = () => playerLook(me().look || {}).tail;

/* ---------- the furniture ---------- */
const chip = (id, word, fn) => {
    const n = h('b', {}, '0'),
      e = h(
        'button',
        { type: 'button', class: 'tw-chip', title: word, onclick: () => (audio.wake(), fn()) },
        id ? pic(id, 26) : null,
        h('i', {}, word),
        n,
      );
    e.set = (x) => n.textContent !== x && (n.textContent = x);
    return e;
  },
  chips = {
    coins: chip('coin', 'Coins', () => ledger()),
    hold: chip('box', 'Hold', () => mode === 'harbor' && open('market')),
    debt: chip('', 'Debt', () => (mode === 'harbor' ? open('office', 'loan') : ledger())),
    date: chip('', 'Date', () => log()),
  };
const top = h('div', { id: 'tw-top' }, chips.coins, chips.hold, chips.debt, chips.date),
  saying = h('div', { id: 'tw-say', hidden: true }),
  port = h('div', { id: 'tw-port' }),
  shore1 = h('div', { id: 'tw-folk', 'aria-hidden': 'true' }),
  side = h('div', { id: 'tw-plan' }),
  seaBar = h('div', { id: 'tw-sea' }),
  guns = h('div', { id: 'tw-guns' }),
  sheet = h('div', { id: 'tw-sheet', hidden: true });
stage.append(shore1, top, port, side, seaBar, guns, sheet, saying);
const set = (m) => {
  mode = m;
  game.dataset.mode = m;
  if (m !== 'harbor') closeSheet();
};

/* ---------- how big everything is ---------- */
function fit() {
  const W = stage.clientWidth,
    H = stage.clientHeight,
    d = Math.min(2, devicePixelRatio || 1);
  view = { W, H, d };
  cv.width = Math.round(W * d);
  cv.height = Math.round(H * d);
  cv.style.width = `${W}px`;
  cv.style.height = `${H}px`;
  const S = stage.getBoundingClientRect(),
    A = top.getBoundingClientRect().bottom - S.top || 0,
    q = (mode === 'chart' ? side : mode === 'sea' ? seaBar : null)?.getBoundingClientRect(),
    wide = W > H * 1.15;
  let area = { x: 0, y: A, w: W, h: H - A };
  if (q?.height)
    area = mode === 'chart' && wide ? { x: 0, y: A, w: q.left - S.left, h: H - A } : { x: 0, y: A, w: W, h: q.top - S.top - A };
  chart.fit(W, H, d, area);
}
let due = 0;
const refit = () => {
  clearTimeout(due);
  due = setTimeout(() => {
    fit();
    if (mode === 'chart') aim();
  }, 90);
};
addEventListener('resize', refit);
new ResizeObserver(() => (stage.clientWidth !== view.W || stage.clientHeight !== view.H) && refit()).observe(stage);

/* ---------- talking ---------- */
let lines = null;
const fill = (s, o = {}) => s.replace(/\{(\w+)\}/g, (_, k) => ({ me: me().name, boat: c?.boat, ...o })[k] ?? '');
function talk(list, then, o) {
  if (!list?.length) return then?.();
  lines = { list, i: 0, then, o };
  line();
}
function line() {
  const [who, text, mood] = lines.list[lines.i],
    s = fill(text, lines.o);
  saying.replaceChildren(
    mug(who, Math.min(innerHeight, innerWidth) < 480 ? 62 : 92, mood),
    h('div', {}, h('b', {}, who === 'me' ? me().name : T.NAMES[who]), h('p', { 'aria-live': 'polite' }, s)),
    arrow(),
    ...(lines.list.length > 1 ? [skipper(() => finish())] : []),
  );
  saying.hidden = false;
  audio.speak(s, { tally: 'gary', ledger: 'norman', aunt: 'owl', half: 'hook' }[who] || who);
}
function finish() {
  if (!lines) return;
  const g = lines.then;
  lines = null;
  saying.hidden = true;
  audio.hush();
  g?.();
}
onward(
  () => {
    if (!lines) return;
    audio.wake();
    if (++lines.i < lines.list.length) line();
    else finish();
  },
  { once: false, wait: 0, when: () => !!lines && ov.hidden },
);
// Something that Tally says once.
function tip(k, o, then) {
  if (!c || c.told.includes(`tip-${k}`)) return then?.();
  c.told.push(`tip-${k}`);
  talk([T.TIPS[k]], then, o);
}

/* ---------- the start ---------- */
const homeward = () => {
  save();
  if (P.guest) P.stop(true);
  if (P.size > 1) {
    try {
      sessionStorage.setItem('mermaid-from', 'tradewind');
    } catch {
      /* the middle will do */
    }
    return P.travel(null);
  }
  home();
};
function title() {
  set('title');
  v = f = null;
  music.at('tradewind');
  fit();
  show(
    [
      h('h1', { class: 'wordmark quest' }, h('span', {}, 'Tradewind')),
      h('p', { class: 'sub' }, 'One small ship, one large debt, and the whole world to trade with.'),
      h(
        'div',
        { class: 'row starts' },
        playBtn(() => needMe(enter, title)),
      ),
      ...corners(
        homeward,
        () => settings(title),
        () => show(maker({ heading: 'Change my mermaid', needName: true, done: title, back: title }), { esc: title }),
      ),
    ],
    { cls: 'title tw-title', esc: homeward },
  );
}
function enter() {
  hide();
  if (c?.reef?.length || c?.naut?.to || pals()) fetchPals().then(() => mode === 'harbor' && building());
  if (!c) return choose1();
  // the page was closed right after landing: the letter is still there
  if (T.TRAIL[c.home][c.letters] === c.at || c.naut?.to === c.at || c.gifts?.length) return shore(T.TRAIL[c.home][c.letters] === c.at);
  dock();
}
// Everybody comes from somewhere else, with a different ship.
let pickHome = null,
  pickKind = null;
function choose1() {
  set('talk');
  const go = first(btn('That is home', () => choose2())),
    spot = h('div', { class: 'tw-homes' });
  pickHome ||= Object.keys(HOMES)[Math.floor(Math.random() * 6)];
  const draw = () =>
    spot.replaceChildren(
      ...Object.keys(HOMES).map((p) =>
        h(
          'button',
          {
            type: 'button',
            'aria-pressed': String(p === pickHome),
            onclick: () => {
              audio.pop();
              pickHome = p;
              draw();
            },
          },
          view1(p, 220, 96),
          h('b', {}, portName(p)),
          h('span', {}, PORTS[p].land),
          h('i', {}, HOMES[p].say),
        ),
      ),
    );
  draw();
  show(
    panel(
      'wide',
      h('h1', {}, 'Where are you from?'),
      h('p', {}, 'Friends should choose different harbors. Then you have something to trade.'),
      spot,
      h('div', { class: 'row mid' }, go),
    ),
    { esc: title },
  );
}
// A little picture of a harbor.
function view1(p, w, hh, o = {}) {
  const e = h('canvas', { class: 'tw-view', 'aria-hidden': 'true' }),
    d = Math.min(2, devicePixelRatio || 1);
  e.width = w * d;
  e.height = hh * d;
  const g = e.getContext('2d');
  g.scale(d, d);
  harbor(g, w, hh, p, 3, o);
  return e;
}
function boatPic(n, w, hh, o = {}) {
  const e = h('canvas', { class: 'tw-view sea', 'aria-hidden': 'true' }),
    d = Math.min(2, devicePixelRatio || 1);
  e.width = w * d;
  e.height = hh * d;
  const g = e.getContext('2d');
  g.scale(d, d);
  g.fillStyle = '#a5e4ea';
  g.fillRect(0, 0, w, hh);
  g.fillStyle = '#3fa0b4';
  g.fillRect(0, hh * 0.78, w, hh);
  const k = (hh / 190) * [1.2, 1.1, 0.98, 0.86][n];
  ship(g, w * 0.47, hh * 0.84, k, n, { t: 1, flag: flag(), ...o });
  return e;
}
function choose2() {
  pickKind ||= Object.keys(START)[Math.floor(Math.random() * 3)];
  const spot = h('div', { class: 'tw-homes three' }),
    name = h('input', {
      class: 'namebox',
      maxlength: '20',
      'aria-label': 'The name of the ship',
      value: ['The Second Chance', 'The Soggy Biscuit', 'The Brave Sardine', 'The Maybe', 'The Left Shoe'][Math.floor(Math.random() * 5)],
      autocomplete: 'off',
      autocapitalize: 'words',
    });
  const draw = () =>
    spot.replaceChildren(
      ...Object.entries(START).map(([k, s]) =>
        h(
          'button',
          {
            type: 'button',
            'aria-pressed': String(k === pickKind),
            onclick: () => {
              audio.pop();
              pickKind = k;
              draw();
            },
          },
          boatPic(0, 220, 110, { guns: s.guns || 0, sails: k === 'swift' ? 1.15 : 1 }),
          h('b', {}, s.name),
          h('i', {}, s.say),
        ),
      ),
    );
  draw();
  show(
    panel(
      'wide',
      h('h1', {}, 'Which old ship did she leave you?'),
      spot,
      h('p', { class: 'tw-namerow' }, h('label', {}, 'Her name is ', name)),
      h('div', { class: 'row mid' }, first(btn('Climb aboard', () => found(name.value))), btn('Back', choose1, 'go soft')),
    ),
    { esc: choose1 },
  );
}
function found(name) {
  c = Q.start({
    seed: 1 + Math.floor(Math.random() * 1e9),
    home: pickHome,
    kind: pickKind,
    name: (name || '')
      .replace(/[^\p{L}\p{M}\p{N} '’.,!?-]/gu, '')
      .trim()
      .slice(0, 20),
  });
  Q.look(c);
  keep(c);
  hide();
  set('talk');
  fit();
  talk(T.START_LINES, () => letter(0, dock));
}
function letter(n, then) {
  const L = n ? T.LETTERS[n - 1] : { lines: T.LETTER0 },
    next = T.TRAIL[c.home][n],
    gift =
      L.gift === 'coins'
        ? h('p', { class: 'tw-gift' }, pic('coin', 44), `${L.n} coins`)
        : L.gift
          ? h('p', { class: 'tw-gift' }, pic(L.gift === 'glass' ? 'glass2' : L.gift, 44), PARTS[L.gift].name)
          : null;
  show(
    panel(
      'tw-letter',
      n ? h('h2', {}, `Letter ${n} of 5`) : null,
      L.lines.map((s) => h('p', {}, fill(s))),
      next ? h('p', { class: 'riddle' }, T.RIDDLE[next]) : null,
      h('p', { class: 'signed' }, T.SIGNED),
      gift,
      h('div', { class: 'row' }, first(btn('Fold it up', () => (hide(), then())))),
    ),
    { esc: () => (hide(), then()) },
  );
}

/* ---------- in a harbor ---------- */
const here = () => PORTS[c.at];
function dock() {
  set('harbor');
  v = null;
  chips1();
  building();
  fit();
  music.at('tradewind');
  if (P.on) table.hello();
  if (!c.told.includes('tip-market')) {
    const [g, p] = HOMES[c.home].first;
    talk([T.TIPS.first, T.TIPS.market], null, { good: itemOf(g).name, port: portName(p) });
    c.told.push('tip-first', 'tip-market');
    save();
  } else if (c.debt > 900 && c.coins > 700) tip('interest', { n: Math.round(c.debt) });
}
function chips1() {
  if (!c) return;
  const D = dateOf(c.day);
  chips.coins.set(String(Math.round(c.coins)));
  chips.hold.set(`${Q.usedOf(c)} of ${Q.holdOf(c)}`);
  chips.debt.set(String(Math.round(c.debt)));
  chips.debt.hidden = c.debt < 1;
  chips.date.set(`${MONTHS[D.m].slice(0, 3)} ${D.day}, year ${D.year}`);
}
const place = (id, name, fn, o = {}) =>
  h(
    'button',
    { type: 'button', class: `tw-go${o.main ? ' main' : ''}`, onclick: () => (audio.wake(), audio.pop(), fn()) },
    id,
    h('b', {}, name),
    o.n ? h('u', {}, String(o.n)) : null,
  );
const sign = (d, w = 40) =>
  h('span', { class: 'tw-sign', html: `<svg viewBox="0 0 40 40" width="${w}" height="${w}" aria-hidden="true">${d}</svg>` });
const SIGNS = {
  yard: '<path d="M6 30L20 16M16 8C22 4 30 8 32 14L26 20L16 12Z" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>',
  office:
    '<path d="M8 6H28L34 12V34H8Z" fill="none" stroke="currentColor" stroke-width="4.500" stroke-linejoin="round"/><path d="M14 17H27M14 23H27M14 29H22" stroke="currentColor" stroke-width="3.600" stroke-linecap="round"/>',
  sail: '<path d="M20 4V34M16 8C8 13 6 22 7 28H16ZM24 12C31 16 33 23 32 28H24Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M5 34Q20 40 35 34" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
  friends:
    '<circle cx="13" cy="14" r="6" fill="currentColor"/><circle cx="28" cy="16" r="5" fill="currentColor"/><path d="M3 33C3 24 8 22 13 22S23 24 23 33ZM25 33C25 27 24 25 23 24C30 21 37 25 37 33Z" fill="currentColor"/>',
};
// She is in the picture, too, and whoever else is in this harbor right now.
let folk = [],
  folkNow = '';
function people() {
  const L = [
      { name: me().name, look: me().look || {} },
      ...(P.size > 1
        ? table
            .others()
            .filter((q) => q.at === c.at && !q.sea)
            .map((q) => ({ name: q.name, look: table.look(q.seat) }))
        : []),
    ],
    now = JSON.stringify(L);
  const reef = c.parts.reef ? c.reef : [],
    all = now + JSON.stringify(reef) + !!pal;
  if (all === folkNow) return;
  folkNow = all;
  folk = L.map((q, i) => {
    const m = new Merfolk(playerLook(q.look), { mood: 'happy' });
    m.rest = 'smile';
    m.phase = i * 1.3;
    return m;
  });
  shore1.replaceChildren(
    ...(pal ? reef.map((q) => h('figure', { class: 'pal' }, pal.portrait(q.k, 96, { odd: q.odd }))) : []),
    ...folk.map((m, i) => h('figure', {}, m.svg, L.length > 1 ? h('b', {}, L[i].name) : null)),
  );
}
function building() {
  people();
  const p = here(),
    jobs = Q.jobsAt(c).length,
    hidden = p.hidden;
  put(
    port,
    h('div', { class: 'tw-name' }, h('h2', {}, p.name), h('span', {}, p.land)),
    h(
      'div',
      { class: 'tw-gos' },
      place(pic('box', 40), 'Market', () => open('market')),
      place(pic('food', 40), 'Supplies', () => open('stores')),
      hidden ? null : place(sign(SIGNS.yard), 'Shipyard', () => open('yard')),
      hidden ? place(mug('aunt', 40), 'Great-aunt', () => aunt()) : place(sign(SIGNS.office), 'Office', () => open('office'), { n: jobs }),
      P.size > 1 ? place(sign(SIGNS.friends), 'Friends', () => table.lobby()) : null,
      place(sign(SIGNS.sail), 'Set sail', () => toChart(), { main: true }),
    ),
  );
}

/* ---------- sheets: market, supplies, shipyard, office ---------- */
let page = null, // { name, tab }
  sel = null; // the good that is looked at
const body = h('div', { class: 'tw-body' });
function open(name, tab) {
  if (mode !== 'harbor' || lines) return;
  page = { name, tab };
  sel = null;
  sheet.hidden = false;
  body.scrollTop = 0;
  draw();
  if (name === 'yard' && !c.parts.reef && c.trips > 1 && pals()?.length) tip('reef');
  else if (name === 'market' && Object.values(c.goods).some((x) => x.n >= 14)) tip('spare');
  else if (name === 'market' && c.trips > 1) tip('store');
}
function closeSheet() {
  if (!page) return;
  page = null;
  sheet.hidden = true;
  building();
}
function draw() {
  if (!page) return;
  chips1();
  const S = { market, stores, yard, office }[page.name](),
    at = body.scrollTop,
    at2 = body.querySelector('.tw-list')?.scrollTop || 0;
  body.replaceChildren(...[S.body].flat(3).filter(Boolean));
  sheet.className = `is-${page.name}`;
  sheet.replaceChildren(
    h(
      'header',
      {},
      h('h1', {}, S.title),
      S.tabs
        ? h(
            'div',
            { class: 'tw-tabs', role: 'tablist' },
            S.tabs.map(([k, name]) =>
              h(
                'button',
                {
                  type: 'button',
                  role: 'tab',
                  'aria-selected': String(k === S.tab),
                  onclick: () => ((page.tab = k), audio.pop(), (body.scrollTop = 0), draw()),
                },
                name,
              ),
            ),
          )
        : null,
      h(
        'button',
        { type: 'button', class: 'tw-x', onclick: () => (audio.pop(), S.back ? S.back() : closeSheet()) },
        S.back ? 'Back' : 'Close',
      ),
    ),
    body,
  );
  body.scrollTop = at;
  const list = body.querySelector('.tw-list');
  if (list) list.scrollTop = at2;
  more();
}
// Is there more below? On a wide screen, the market has two columns that scroll by themselves.
const more = () => {
  for (const e of [body, ...body.querySelectorAll('.tw-two > *')])
    e.classList.toggle('more', e.scrollHeight - e.clientHeight - e.scrollTop > 14);
};
body.addEventListener('scroll', more, { passive: true, capture: true });
const act =
    (fn, sound = 'pop') =>
    () => {
      audio.wake();
      if (fn() === false) return audio.oops();
      if (sound === 'coin') {
        audio.note(84, 0, 0.07);
        audio.note(91, 0.06, 0.12);
      } else audio.pop();
      save();
      draw();
    },
  small = (label, fn, o = {}) =>
    h('button', { type: 'button', class: `tw-b ${o.cls || ''}`, disabled: !!o.off, onclick: act(fn, o.sound) }, label);
// Is this price good? Compared with what the thing usually costs, all over the world.
const judge = (g, p) => {
  const k = p / itemOf(g).base;
  return k < 0.72
    ? ['very cheap', 'good']
    : k < 0.95
      ? ['cheap', 'good']
      : k < 1.35
        ? ['ordinary', '']
        : k < 2
          ? ['they pay well', 'dear']
          : ['they pay a fortune', 'dear'];
};
const wide = () => innerWidth > 760;
function market() {
  const mine = Object.keys(c.goods),
    W = Q.wareOf(c),
    made = here().makes,
    wants = here().wants.filter((g) => !made.includes(g)),
    rares = Object.keys(RARE).filter((g) => RARE[g].at === c.at || g === Q.traveler(c)),
    row = (g) => {
      const rare = RARE[g],
        can = !rare || Q.canBuy(c, g) || c.goods[g],
        p = Q.ask(c, g),
        [w, k] = rare
          ? [
              g === Q.traveler(c)
                ? 'from a traveler, only here'
                : can
                  ? 'they know you here'
                  : c.goods[g]
                    ? 'rare'
                    : 'they do not know you here',
              '',
            ]
          : judge(g, p),
        n = c.goods[g]?.n || 0,
        s = W?.goods[g]?.n || 0;
      return h(
        'button',
        {
          type: 'button',
          class: `tw-row${sel === g ? ' on' : ''}${can ? '' : ' shut'}`,
          onclick: () => {
            audio.pop();
            sel = g;
            draw();
            if (!wide()) body.scrollTop = 0;
          },
        },
        pic(g, 46),
        h('span', { class: 'n' }, h('b', {}, itemOf(g).name), h('i', { class: k }, w)),
        h('span', { class: 'own' }, n ? `You have ${Math.round(n)}` : s ? `${Math.round(s)} stored` : ''),
        h('span', { class: 'p' }, can ? String(p) : '?', pic('coin', 20)),
      );
    },
    section = (name, L) => (L.length ? [h('h3', {}, name), L.map(row)] : []),
    rest = [...new Set([...mine, ...Object.keys(W?.goods || {})])].filter(
      (g) => !made.includes(g) && !wants.includes(g) && !rares.includes(g),
    ),
    list = h(
      'div',
      { class: 'tw-list' },
      section(`Made in ${here().name}`, [...made, ...rares]),
      section('People here want', wants),
      section('Also on board', rest),
    );
  if (c.at === 'sanfran' && pals())
    list.append(
      h('h3', {}, 'Found in the hills'),
      gull(
        'nugget',
        `Buy it and send it to Merpal, for ${NUGGET}`,
        'A gold nugget. There was a gold rush here. Most people found only gravel, and sore feet.',
        () => c.coins >= NUGGET && ((c.coins -= NUGGET), (c.trip.other -= NUGGET), true),
        c.coins < NUGGET,
      ),
    );
  if (sel && !wide()) return { title: 'Market', body: detail(sel), back: () => ((sel = null), draw()) };
  if (!sel && wide()) sel = made[0];
  return { title: 'Market', body: wide() ? h('div', { class: 'tw-two' }, list, detail(sel)) : list };
}
// Something for a pal: a gull takes it over to Merpal.
const NUGGET = 480;
const gull = (item, label, words, pay, off) =>
  h(
    'div',
    { class: 'tw-gull' },
    pic(item, 54),
    h(
      'div',
      {},
      h('p', {}, words),
      small(label, () => pay() && post('merpal', { item }) && (toast('A gull takes it to Merpal.', 3000), true), {
        off,
        cls: 'big',
        sound: 'coin',
      }),
    ),
  );
function detail(g) {
  const rare = RARE[g],
    x = c.goods[g],
    n = x ? Math.round(x.n) : 0,
    W = Q.wareOf(c),
    s = Math.round(W?.goods[g]?.n || 0),
    a = Q.ask(c, g),
    b = Q.bid(c, g),
    can = Q.canBuy(c, g);
  let most = 0;
  {
    // how many can she buy, before the money or the room runs out? The price goes up with each.
    let coins = c.coins,
      room = rare ? 99 : Q.roomOf(c),
      q = a;
    while (can && coins >= q && room >= 1 && most < 200) {
      coins -= q;
      room--;
      most++;
      q = Math.round(a * (1 + most * 0.008));
    }
  }
  const five = Math.min(5, Math.max(2, most)),
    seen = rare ? [] : Q.seen(c, g).slice(0, 3),
    fans = rare ? [] : Object.keys(PORTS).filter((p) => PORTS[p].wants.includes(g) && p !== c.at && !PORTS[p].hidden);
  return h(
    'div',
    { class: 'tw-detail' },
    h(
      'div',
      { class: 'tw-head' },
      pic(g, 78),
      h(
        'div',
        {},
        h('h2', {}, itemOf(g).name),
        rare
          ? h('p', {}, rare.say)
          : h(
              'p',
              {},
              h('b', { class: judge(g, a)[1] }, judge(g, a)[0]),
              GOODS[g].rots ? '. It melts a little every day' : GOODS[g].breaks ? '. It can break in a storm' : '',
            ),
      ),
    ),
    rare && !can && !n
      ? h(
          'p',
          { class: 'tw-note' },
          `They sell ${low(g)} only to captains they know, and they do not know you. Somebody else may be known here. That is what friends are for.`,
        )
      : [
          h(
            'div',
            { class: 'tw-deal' },
            can
              ? h(
                  'div',
                  {},
                  h('span', {}, 'Buy for ', h('b', {}, String(a)), pic('coin', 22)),
                  h(
                    'div',
                    { class: 'bs' },
                    small('1', () => Q.buy(c, g, 1) > 0, { off: most < 1, sound: 'coin' }),
                    small(String(five), () => Q.buy(c, g, five) > 0, { off: most < 2, sound: 'coin' }),
                    small('All I can', () => Q.buy(c, g, 999) > 0, { off: most < 1, sound: 'coin' }),
                  ),
                )
              : null,
            n
              ? h(
                  'div',
                  {},
                  h('span', {}, 'Sell for ', h('b', {}, String(b)), pic('coin', 22)),
                  h(
                    'div',
                    { class: 'bs' },
                    small('1', () => sold(g, 1), { sound: 'coin' }),
                    small('5', () => sold(g, 5), { off: n < 2, sound: 'coin' }),
                    small('All', () => sold(g, 999), { sound: 'coin' }),
                  ),
                )
              : null,
          ),
          n
            ? h('p', { class: 'tw-have' }, `You have ${say(n, 'crate')}. You paid ${Math.round(x.paid / Math.max(1, x.n))} for each.`)
            : null,
          most < 1 && can ? h('p', { class: 'tw-note' }, Q.roomOf(c) < 1 && !rare ? 'The hold is full.' : 'Not enough coins.') : null,
        ],
    rare
      ? [
          n && !c.rare.includes(g)
            ? h(
                'div',
                { class: 'row' },
                small('Put one into the cabinet at home', () => (Q.take(c, g, 1), c.rare.push(g), goals(), true), { cls: 'big' }),
              )
            : null,
          n && pals()
            ? gull(g, 'Send one to Merpal', 'Somewhere in Merpal, a big pal has been waiting for exactly this.', () => Q.take(c, g, 1) > 0)
            : null,
          h(
            'p',
            { class: 'tw-note' },
            'Rare things take up no room. Sell them far away from where they come from, trade them with friends, or collect all eight.',
          ),
        ]
      : [
          h('h3', {}, 'The past year in this harbor'),
          priceChart(c, g),
          seen.length
            ? [
                h('h3', {}, 'Your notebook'),
                h(
                  'ul',
                  { class: 'tw-seen' },
                  seen.map((q) => h('li', {}, h('b', {}, portName(q.p)), ` ${q.price}`, pic('coin', 18), h('i', {}, ` ${q.ago} days ago`))),
                ),
              ]
            : null,
          g === 'honey' && n && pals()
            ? gull('jar', 'Send a jar to Merpal', 'Real honey, from flowers. Some pals dream of it.', () => Q.take(c, 'honey', 1) > 0)
            : null,
          h('p', { class: 'tw-note' }, `People want it in ${fans.map(portName).join(', ')}.`),
          here().hidden ? null : store1(g, n, s),
        ],
  );
}
function sold(g, n) {
  const x = c.goods[g],
    was = x.paid / x.n,
    from = x.kept,
    r = Q.sell(c, g, n);
  if (from && r.made / r.n > was * 2 && !c.told.includes('patient')) {
    c.told.push('patient');
    goals();
  }
  c.most = Math.max(c.most || 0, Math.round(c.coins));
  goals();
  return r.n > 0;
}
// The warehouse: for whoever wants to wait until the price goes up.
function store1(g, n, s) {
  const W = Q.wareOf(c),
    room = Q.STORE - Math.round(Q.stored(W));
  return [
    h('h3', {}, 'The warehouse'),
    h(
      'p',
      {},
      s ? `${say(s, 'crate')} of ${low(g)} ${s === 1 ? 'is' : 'are'} waiting here. ` : 'Keep it here until the price goes up. ',
      `Ten crates cost ${Math.round(Q.RENT * 300)} coins a month. There is room for ${room} more.`,
    ),
    h(
      'div',
      { class: 'bs' },
      n ? small('Store 5', () => Q.stow(c, g, 5) > 0, { off: !room }) : null,
      n ? small('Store all', () => Q.stow(c, g, 999) > 0, { off: !room }) : null,
      s ? small('Take 5 out', () => fetch(g, 5), { off: Q.roomOf(c) < 1 }) : null,
      s ? small('Take all out', () => fetch(g, 999), { off: Q.roomOf(c) < 1 }) : null,
    ),
  ];
}
const fetch = (g, n) => {
  const got = Q.fetch1(c, g, n);
  if (got) c.goods[g].kept = 1;
  return got > 0;
};

function stores() {
  const hands = Q.handsOf(c),
    fd = Q.foodDays(c),
    ld = Q.lemonDays(c),
    line = {
      food: `Food for ${fd} days. ${hands} sailors eat ${(Q.eats(c) * 30).toFixed(1).replace('.0', '')} barrels in a month.`,
      fruit: c.parts.garden
        ? 'The garden has everything fresh that you need.'
        : ld
          ? `Lemons for ${ld} days. After those, it takes about five weeks until somebody gets scurvy.`
          : 'No lemons. After about five weeks at sea without anything fresh, everybody gets scurvy.',
      shot: Q.gunsOf(c)
        ? `${Math.floor(c.stores.shot * 10)} shots. You have ${Q.gunsOf(c)} cannons, so that is ${say(Math.floor((c.stores.shot * 10) / Q.gunsOf(c)), 'broadside')}.`
        : 'You have no cannons.',
    },
    p = back ? trip : null;
  const row = (k) => {
    const S = STORES[k],
      q = Q.storePrice(c, k);
    if (k === 'shot' && !Q.gunsOf(c) && c.stores.shot < 1) return null;
    return h(
      'div',
      { class: 'tw-store' },
      pic(k, 66),
      h('div', {}, h('b', {}, S.name), h('p', {}, line[k]), h('i', {}, S.say)),
      h(
        'div',
        { class: 'tw-step' },
        small('−', () => Q.stock(c, k, -1), { off: c.stores[k] < 1, cls: 'sq' }),
        h('span', {}, h('b', {}, (Math.floor(c.stores[k] * 10) / 10).toString()), S.one === 'box' ? 'boxes' : `${S.one}s`),
        small('+', () => Q.stock(c, k, 1), { off: c.coins < q || Q.roomOf(c) < S.room, cls: 'sq', sound: 'coin' }),
        h('em', {}, String(q), pic('coin', 18)),
      ),
    );
  };
  const cook = c.crew.includes('cook') && p;
  return {
    title: 'Supplies',
    body: [
      p
        ? h(
            'p',
            { class: 'tw-plan1' },
            `The trip to ${portName(p.to)} takes ${p.from} to ${p.till} days.`,
            cook ? ` The cook says: ${Math.ceil(p.till * Q.eats(c) * 1.05)} barrels.` : '',
          )
        : null,
      ['food', 'fruit', 'shot'].map(row),
      h(
        'p',
        { class: 'tw-note' },
        `Supplies take up room in the hold, too. There is room for ${Math.max(0, Q.roomOf(c))} more. What you give back, they take for half.`,
      ),
      p
        ? h(
            'div',
            { class: 'row' },
            h('button', { type: 'button', class: 'go', onclick: () => (audio.wake(), again()) }, 'Back to the chart'),
          )
        : null,
    ],
  };
}
function yard() {
  const tab = page.tab || 'parts',
    tabs = [['parts', 'Fit out'], ['ships', 'Ships'], ['crew', 'Crew'], ...(c.parts.reef ? [['reef', 'Mini reef']] : [])],
    max = Q.hullOf(c),
    bad = Math.round(((max - c.hull) / max) * 100),
    cost = Q.mendCost(c);
  if (tab === 'ships')
    return {
      title: 'Shipyard',
      tabs,
      tab,
      body: h(
        'div',
        { class: 'tw-ships' },
        SHIPS.map((s, i) =>
          h(
            'div',
            { class: `tw-ship${i === c.ship ? ' on' : ''}` },
            boatPic(i, 260, 130, { guns: i === c.ship ? Q.gunsOf(c) : 0 }),
            h('b', {}, s.name),
            h('p', {}, `Room for ${s.hold} crates. ${s.hands} sailors. Up to ${s.guns} cannons, ${s.berths} cabins.`),
            i === c.ship
              ? h('i', {}, `This is ${c.boat}`)
              : i < c.ship
                ? h('i', {}, 'Smaller than yours')
                : h(
                    'button',
                    {
                      type: 'button',
                      class: 'tw-b big',
                      disabled: c.coins < Q.shipPrice(c, i),
                      onclick: act(() => Q.newShip(c, i) && (audio.fanfare(), goals(), true)),
                    },
                    `Buy for ${Q.shipPrice(c, i)}`,
                  ),
          ),
        ),
        h(
          'p',
          { class: 'tw-note' },
          'Your old ship is already taken off the price. Cannons, garden and hens move over; sails, planks and copper do not fit. More room also means more sailors, more food and more wages.',
        ),
      ),
    };
  if (tab === 'reef') return { title: 'Shipyard', tabs, tab, body: reefTab() };
  if (tab === 'crew') {
    const L = Q.forHire(c),
      full = c.crew.length >= Q.shipOf(c).berths;
    return {
      title: 'Shipyard',
      tabs,
      tab,
      body: [
        h(
          'p',
          {},
          `${Q.shipOf(c).hands} sailors work on your ship. There ${Q.shipOf(c).berths === 1 ? 'is' : 'are'} also ${say(Q.shipOf(c).berths, 'cabin')} for people who know something special. Everybody together gets ${Math.round(Q.wages(c) * 30)} coins a month.`,
        ),
        c.crew.length ? h('h3', {}, 'On board') : null,
        c.crew.map((k) =>
          h(
            'div',
            { class: 'tw-store' },
            pic(k, 62),
            h('div', {}, h('b', {}, CREW[k].name), h('p', {}, CREW[k].say)),
            h(
              'div',
              { class: 'tw-step' },
              small('Say goodbye', () => (Q.fire(c, k), true)),
            ),
          ),
        ),
        h('h3', {}, 'Looking for work here'),
        L.length
          ? L.map((k) =>
              h(
                'div',
                { class: 'tw-store' },
                pic(k, 62),
                h('div', {}, h('b', {}, CREW[k].name), h('p', {}, CREW[k].say), h('i', {}, `${CREW[k].pay * 12} coins a month`)),
                h(
                  'div',
                  { class: 'tw-step' },
                  small('Hire', () => Q.hire(c, k), { off: full, cls: 'big' }),
                ),
              ),
            )
          : h('p', { class: 'tw-note' }, 'Nobody special today. Try another harbor.'),
        full && L.length ? h('p', { class: 'tw-note' }, 'All your cabins are taken.') : null,
      ],
    };
  }
  return {
    title: 'Shipyard',
    tabs,
    tab,
    body: [
      h(
        'div',
        { class: 'tw-store' },
        pic('planks', 66),
        h('div', {}, h('b', {}, 'Repairs'), h('p', {}, bad < 2 ? 'She is as good as new.' : `The hull has ${bad}% damage.`)),
        h(
          'div',
          { class: 'tw-step' },
          bad < 2
            ? null
            : small(c.coins >= cost ? `Repair for ${cost}` : `Repair as far as ${Math.round(c.coins)} coins go`, () => Q.mend(c), {
                cls: 'big',
                sound: 'coin',
                off: c.coins < 5,
              }),
        ),
      ),
      Object.keys(PARTS).map((k) => {
        const p = Q.partPrice(c, k),
          n = c.parts[k] || 0,
          room = PARTS[k].room;
        return h(
          'div',
          { class: 'tw-store' },
          pic({ copper: 'copper2', glass: 'glass2' }[k] || k, 66),
          h(
            'div',
            {},
            h(
              'b',
              {},
              PARTS[k].name,
              k === 'guns' ? (n ? ` (you have ${n * 2})` : '') : PARTS[k].max > 1 && n ? ` (${n} of ${PARTS[k].max})` : '',
            ),
            h('p', {}, PARTS[k].say),
            h('i', {}, room ? `Takes up ${say(room, 'crate')} of room` : 'Takes up no room'),
          ),
          h(
            'div',
            { class: 'tw-step' },
            p === null
              ? h('em', { class: 'has' }, k === 'guns' ? 'No more fit on her' : 'You have it')
              : small(
                  room && Q.roomOf(c) < room ? 'No room in the hold' : `Buy for ${p}`,
                  () => Q.fitPart(c, k) && (k !== 'reef' || (page.tab = 'reef')),
                  { off: c.coins < p || (room && Q.roomOf(c) < room), cls: 'big', sound: 'coin' },
                ),
            n && room ? small('Take it out', () => Q.rip(c, k), { cls: 'plain' }) : null,
          ),
        );
      }),
    ],
  };
}
// Who comes along? Her pals stay hers in Merpal, too: this is only a ride.
function reefTab() {
  const L = pals(),
    room = berths(c);
  c.reef ||= [];
  if (!L)
    return [
      h('p', { class: 'big' }, 'The reef is ready, and empty.'),
      h('p', {}, 'Pals live behind the Merpal door at home. Choose your first friend there. Then it can come along.'),
    ];
  if (!pal) {
    fetchPals().then(() => page?.tab === 'reef' && draw());
    return [h('p', {}, 'The water is still settling...')];
  }
  const name = (q) => q.nick || pal.NAMES[q.k],
    on = (q) => c.reef.findIndex((r) => r.k === q.k),
    order = Object.keys(POWERS),
    sorted = [...L].sort(
      (a, b) => (on(b) >= 0) - (on(a) >= 0) || order.indexOf(HELP[a.k][0]) - order.indexOf(HELP[b.k][0]) || HELP[b.k][1] - HELP[a.k][1],
    );
  return [
    h(
      'p',
      {},
      room > 1
        ? 'There is room for two pals. Each of them helps in its own way, and more when it has grown.'
        : 'There is room for one pal. Each of them helps in its own way, and more when it has grown.',
    ),
    h(
      'div',
      { class: 'tw-pals' },
      sorted.map((q) => {
        const [w, n] = HELP[q.k],
          i = on(q);
        return h(
          'button',
          {
            type: 'button',
            class: 'tw-pal',
            'aria-pressed': String(i >= 0),
            onclick: act(() => {
              if (i >= 0) c.reef.splice(i, 1);
              else {
                if (c.reef.length >= room) c.reef.shift();
                c.reef.push({ k: q.k, name: name(q), odd: q.odd });
              }
              folkNow = '';
              return true;
            }),
          },
          pal.portrait(q.k, 74, { odd: q.odd }),
          h('b', {}, name(q)),
          h('i', {}, POWERS[w].say(n)),
          i >= 0 ? h('u', {}, 'On board') : null,
        );
      }),
    ),
  ];
}
const jobText = (j) =>
  j.kind === 'bring'
    ? `Bring ${say(j.n, 'crate')} of ${low(j.g)} to ${portName(j.to)}`
    : j.kind === 'box'
      ? `Take ${say(j.n, 'crate')} of ${j.what} to ${portName(j.to)}`
      : `Take ${j.what} to ${portName(j.to)}`;
function office() {
  const tab = page.tab || 'jobs',
    tabs = [
      ['jobs', 'Jobs'],
      ['news', 'News'],
      ['loan', 'Mr. Ledger'],
    ];
  if (tab === 'news') {
    const L = newsAt(c.seed, c.at, c.day),
      B = (c.tips || []).map((k) => newsItem(c.seed, k)).filter((n) => !n.lie && n.start > c.day - 60);
    return {
      title: 'Harbor office',
      tabs,
      tab,
      body: [
        L.length
          ? L.map((n) =>
              h(
                'div',
                { class: 'tw-news' },
                pic(n.g, 50),
                h(
                  'div',
                  {},
                  h(
                    'b',
                    {},
                    n.sure
                      ? 'It is true'
                      : aid(c, 'truth')
                        ? n.lie
                          ? `${c.reef.find((q) => HELP[q.k][0] === 'truth').name} shakes its head`
                          : `${c.reef.find((q) => HELP[q.k][0] === 'truth').name} nods`
                        : 'Somebody says',
                  ),
                  h('p', {}, n.text),
                ),
              ),
            )
          : h('p', {}, 'Nothing new. The harbormaster is asleep with his eyes open.'),
        B.length
          ? [h('h3', {}, 'From a bottle'), B.map((n) => h('div', { class: 'tw-news' }, pic(n.g, 50), h('div', {}, h('p', {}, n.text))))]
          : null,
        h(
          'p',
          { class: 'tw-note' },
          'What “somebody says” has not happened yet, and about one in five is made up. If you buy before it is true, you buy cheap.',
        ),
      ],
    };
  }
  if (tab === 'loan') {
    const cr = Q.credit(c),
      pay = Math.min(Math.round(c.coins), Math.ceil(c.debt));
    return {
      title: 'Harbor office',
      tabs,
      tab,
      body: [
        h(
          'div',
          { class: 'tw-loan' },
          mug('ledger', 120),
          h(
            'div',
            {},
            c.debt >= 1
              ? [
                  h('p', { class: 'big' }, `You owe me ${Math.round(c.debt)} coins.`),
                  h(
                    'p',
                    {},
                    `Every month it grows by three percent. Next month that is ${Math.round(c.debt * 0.03)} coins more. If you never pay, you owe me twice as much in two years.`,
                  ),
                ]
              : h('p', { class: 'big' }, 'You owe me nothing. It feels strange, does it not?'),
          ),
        ),
        c.debt >= 1
          ? [
              h('h3', {}, 'Pay back'),
              h(
                'div',
                { class: 'bs' },
                [100, 500, 2000].filter((n) => n < pay).map((n) => small(String(n), () => payBack(n), { sound: 'coin' })),
                small(pay >= Math.ceil(c.debt) ? `All of it: ${pay}` : `Everything I have: ${pay}`, () => payBack(pay), {
                  off: pay < 1,
                  sound: 'coin',
                  cls: 'big',
                }),
              ),
            ]
          : null,
        h('h3', {}, 'Borrow'),
        cr > 0
          ? h(
              'div',
              { class: 'bs' },
              [200, 500, 1000, 5000].filter((n) => n <= cr).map((n) => small(String(n), () => Q.borrow(c, n) > 0, { sound: 'coin' })),
            )
          : h('p', { class: 'tw-note' }, '“Not one coin more. I have a heart, but also a calculator.”'),
        h('p', { class: 'tw-note' }, 'Borrowing is a good idea only if you earn more with the money than it costs.'),
      ],
    };
  }
  const L = Q.jobsAt(c);
  return {
    title: 'Harbor office',
    tabs,
    tab,
    body: [
      boss(),
      L.length
        ? L.map((j) =>
            h(
              'div',
              { class: 'tw-store' },
              pic(j.kind === 'bring' ? j.g : j.kind, 58),
              h(
                'div',
                {},
                h('b', {}, jobText(j)),
                h('p', {}, `Within ${j.left} days, for ${j.pay} coins.`),
                h(
                  'i',
                  {},
                  j.kind === 'bring'
                    ? 'Find it, bring it here'
                    : j.kind === 'guest'
                      ? 'Eats like a sailor. Takes up one crate of room'
                      : `Takes up ${say(j.n, 'crate')} of room`,
                ),
              ),
              h(
                'div',
                { class: 'tw-step' },
                small('Take the job', () => Q.takeJob(c, j), { off: c.jobs.length >= 4 || Q.roomOf(c) < j.room, cls: 'big' }),
                j.to !== c.at
                  ? h('button', { type: 'button', class: 'tw-b plain', onclick: () => (audio.pop(), toChart(j.to)) }, 'Where is that?')
                  : null,
              ),
            ),
          )
        : h('p', {}, 'No more jobs today.'),
      c.naut?.to
        ? [h('h3', {}, 'Nautilost is on board'), h('p', {}, `It wants to go to ${degrees(c.naut.to)}. It is asleep on your compass.`)]
        : null,
      c.jobs.length
        ? [
            h('h3', {}, 'What you have promised'),
            c.jobs.map((j) =>
              h(
                'div',
                { class: 'tw-store' },
                pic(j.kind === 'bring' ? j.g : j.kind, 50),
                h('div', {}, h('b', {}, jobText(j)), h('p', {}, late(j))),
                h(
                  'div',
                  { class: 'tw-step' },
                  small('Give it up', () => (Q.dropJob(c, j.id), true), { cls: 'plain' }),
                ),
              ),
            ),
          ]
        : null,
      h('p', { class: 'tw-note' }, 'Whoever is late gets half.'),
      h('h3', {}, 'Wait here'),
      h('p', {}, 'Prices change, the wind turns, and sick sailors get well. But everybody wants to eat and to be paid.'),
      h(
        'div',
        { class: 'bs' },
        small('A week', () => (rest(7), true)),
        small('A month', () => (rest(30), true)),
      ),
    ],
  };
}
const late = (j) => {
  const n = Math.round(j.by - c.day);
  return n >= 0 ? `${say(n, 'day')} left, ${j.pay} coins.` : `${say(-n, 'day')} late. They still pay ${Math.round(j.pay / 2)}.`;
};
function rest(n) {
  Q.wait(c, n);
  toast(`${n === 7 ? 'A week' : 'A month'} goes by.`, 1800);
}
function payBack(n) {
  Q.repay(c, n);
  if (c.debt < 1) {
    c.debt = 0;
    if (!c.told.includes('paid')) {
      c.told.push('paid');
      goals();
      closeSheet();
      setTimeout(() => talk(T.PAID), 300);
    }
  }
  return true;
}

/* ---------- the chart ---------- */
function again() {
  closeSheet();
  set('chart');
  const q = to;
  if (stops.length || canal || wise) {
    planIt();
    to = q;
  } else planIt(true);
  back = false;
  sideBar();
  fit();
  aim();
}
function toChart(p = null) {
  if (back && !p) return again();
  back = false;
  closeSheet();
  set('chart');
  to = p;
  stops = [];
  canal = null;
  wise = false;
  trip = straight = null;
  if (to) planIt(true);
  sideBar();
  fit();
  aim(true);
  if (!c.told.includes('tip-chart')) tip('chart');
}
// Move the chart so that everything that matters is on it.
function aim(fresh) {
  if (trip) {
    const L = trip.T.filter((_, i) => i % 8 === 0).map((p) => [p.x, p.y]);
    chart.show([...L, [trip.T.at(-1).x, trip.T.at(-1).y]]);
  } else if (fresh) chart.set(here().at[0], here().at[1] * 0.6, Math.min(chart.min * 2.2, 5));
}
function planIt(new1) {
  if (new1) {
    stops = [];
    canal = null;
    wise = false;
  }
  trip = plan(c, to, stops, canal, wise);
  if (!trip) {
    toast('There is no way through there.', 2500);
    stops.pop();
    trip = plan(c, to, stops, canal, wise);
  }
  if (new1) {
    straight = trip;
    // would a canal be shorter?
    trip.canals = Object.keys(CANALS)
      .map((k) => plan(c, to, [], k))
      .filter((q) => q && q.miles < straight.miles * 0.88);
  } else trip.canals = straight?.canals;
}
function pickPort(k) {
  if (k === c.at) return;
  audio.pop();
  to = k;
  planIt(true);
  sideBar();
  fit();
  aim();
  if (trip.days > 14 && c.trips > 0) tip('bend');
}
const words = (L, max = 7) => L.slice(0, max).map((g) => h('span', { class: 'tw-tag' }, pic(g, 26), itemOf(g).name));
function sideBar() {
  side.classList.toggle('open', !!to);
  if (!to) {
    put(
      side,
      h('h2', {}, 'Where to?'),
      h('p', {}, 'Tap a harbor on the chart.'),
      marks().length
        ? h(
            'div',
            { class: 'tw-tags col' },
            c.jobs.map((j) =>
              h(
                'button',
                { type: 'button', class: 'tw-job', onclick: () => pickPort(j.to), disabled: j.to === c.at },
                pic(j.kind === 'bring' ? j.g : j.kind, 30),
                h('span', {}, h('b', {}, portName(j.to)), late(j)),
              ),
            ),
          )
        : null,
      h('div', { class: 'row' }, btn('Back to the harbor', dock, 'go soft')),
    );
    return;
  }
  const p = PORTS[to],
    been = c.been[to],
    fd = Q.foodDays(c),
    ld = Q.lemonDays(c),
    q = trip,
    okFood = fd >= q.till,
    better = straight && straight !== q && !canal ? Math.round(straight.days - q.days) : 0,
    scurvy = q.till > Q.wellFor(c) - 2 + ld,
    b = c.book[to];
  put(
    side,
    h('div', { class: 'tw-where' }, h('h2', {}, p.name), h('span', {}, p.land)),
    h(
      'div',
      { class: 'tw-way' },
      h('b', {}, `${q.from} to ${q.till} days`),
      h('span', {}, `${q.miles.toLocaleString('en-US')} sea miles`),
      better >= 1
        ? h('em', { class: 'good' }, `${say(better, 'day')} faster than the short way`)
        : better <= -1
          ? h('em', { class: 'bad' }, `${say(-better, 'day')} slower than the short way`)
          : null,
    ),
    h(
      'div',
      { class: `tw-check ${okFood ? 'ok' : 'no'}` },
      pic('food', 30),
      h('span', {}, `Food for ${fd} days`, okFood ? '' : fd >= q.from ? '. That could get tight' : '. Not enough'),
    ),
    q.till > 30
      ? h(
          'div',
          { class: `tw-check ${scurvy ? 'no' : 'ok'}` },
          pic(c.parts.garden ? 'garden' : 'fruit', 30),
          h(
            'span',
            {},
            c.parts.garden ? 'The garden keeps everybody healthy' : scurvy ? 'A long trip. You need more lemons' : `Lemons for ${ld} days`,
          ),
        )
      : null,
    c.hull < Q.hullOf(c) * 0.4 ? h('div', { class: 'tw-check no' }, pic('planks', 30), h('span', {}, 'The ship needs repairs')) : null,
    q.canals?.length || canal || c.crew.includes('navigator') || stops.length
      ? h(
          'div',
          { class: 'bs' },
          (straight?.canals || q.canals || []).map((k) =>
            h(
              'button',
              {
                type: 'button',
                class: 'tw-b',
                'aria-pressed': String(canal === k.canal),
                onclick: () => (
                  audio.pop(),
                  (canal = canal === k.canal ? null : k.canal),
                  (stops = []),
                  (wise = false),
                  planIt(),
                  sideBar(),
                  aim()
                ),
              },
              `${CANALS[k.canal].name}: ${k.toll} coins`,
            ),
          ),
          c.crew.includes('navigator')
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'tw-b',
                  'aria-pressed': String(wise),
                  onclick: () => (audio.pop(), (wise = !wise), (stops = []), planIt(), sideBar(), aim()),
                },
                'Ask the navigator',
              )
            : null,
          stops.length
            ? h('button', { type: 'button', class: 'tw-b', onclick: () => (audio.pop(), planIt(true), sideBar()) }, 'The short way again')
            : null,
        )
      : null,
    been && p.fact ? h('p', { class: 'fact' }, p.fact) : null,
    h('div', { class: 'tw-tags' }, h('i', {}, 'They make'), words(p.makes)),
    h('div', { class: 'tw-tags' }, h('i', {}, 'They want'), words(p.wants)),
    b ? h('p', { class: 'tw-note' }, `You were here ${say(Math.floor(c.day) - b.day, 'day')} ago.`) : null,
    h(
      'div',
      { class: 'row' },
      first(btn('Set sail', () => leave())),
      btn('Supplies', () => supplies(), 'go soft'),
      btn('Back', () => ((to = trip = null), sideBar(), fit()), 'go soft'),
    ),
  );
}
let back = false; // she only went to buy something, the way is still on the chart
const supplies = () => {
  const way = [trip, to, stops, canal, wise, straight];
  dock();
  open('stores');
  [trip, to, stops, canal, wise, straight] = way;
  back = true;
  draw();
};
const marks = () => c.jobs.filter((j) => j.to !== c.at);
function leave(sure) {
  const fd = Q.foodDays(c),
    q = trip;
  if (q.toll > c.coins) return toast('Not enough coins for the canal.', 2600);
  if (!sure && fd < q.from)
    return show(
      panel(
        'small',
        h('h1', {}, 'Really?'),
        h('p', {}, `You have food for ${say(fd, 'day')}. The trip takes at least ${q.from}. Then everybody gets hungry, and weak.`),
        h(
          'div',
          { class: 'row mid' },
          first(btn('Buy supplies', () => (hide(), supplies()))),
          btn('Sail anyway', () => (hide(), leave(true)), 'go soft'),
        ),
      ),
      { esc: hide },
    );
  // the books are closed, and a new page begins
  const p = Q.profit(c.trip);
  if (c.trip.sold > 0 || c.trip.other > 0) {
    c.best = Math.max(c.best, p);
    c.log.push({ from: c.trip.from, at: c.at, day: Math.floor(c.day), p });
    c.log = c.log.slice(-12);
  }
  const last = c.trip;
  back = false;
  Q.account(c);
  keep(c);
  goals();
  const go = () => {
    hide();
    v = new Voyage(c, q, Math.floor(hash(c.seed, 'trip', c.trips) * 1e9));
    set('sea');
    fast = false;
    seaDraw(true);
    fit();
    chart.show([here().at, PORTS[q.to].at], 1.5);
    chart.set(chart.x, chart.y, Math.max(chart.min * 1.6, Math.min(chart.z, chart.min * 3.4)));
    music.at('twsea');
    audio.done();
    if (P.on) table.hello();
  };
  if (c.log.length && c.log.length <= 2 && last.sold > 0) return books(last, p, go);
  go();
}

/* ---------- the books ---------- */
const bookLines = (q) =>
  [
    ['Sold cargo for', q.sold, 1],
    ['Paid for that cargo', q.cost, -1],
    ['Jobs and other things', q.other, 1],
    ['Food and supplies', q.stores, -1],
    ['Wages', q.wages, -1],
    ['Warehouse', q.rent, -1],
    ['Interest for Mr. Ledger', q.interest, -1],
  ].filter((x) => Math.round(x[1]));
function books(q, p, then) {
  show(
    panel(
      'small tw-books',
      h('h1', {}, !then ? 'This trip so far' : p >= 0 ? 'What was left' : 'More went out than came in'),
      h(
        'table',
        {},
        bookLines(q).map(([n, x, s]) =>
          h('tr', {}, h('td', {}, n), h('td', { class: x * s < 0 ? 'minus' : '' }, `${x * s < 0 ? '−' : '+'}${Math.abs(Math.round(x))}`)),
        ),
        h('tr', { class: 'sum' }, h('td', {}, 'Left over'), h('td', {}, `${p < 0 ? '−' : ''}${Math.abs(p)}`)),
      ),
      q.ship
        ? h('p', { class: 'tw-note' }, `You also put ${Math.round(q.ship)} coins into the ship. That is not lost, it is under your feet.`)
        : null,
      h('div', { class: 'row mid' }, first(btn(then ? 'Set sail' : 'Close', then || hide))),
    ),
    { esc: then || hide },
  );
}
const ledger = () => c && ov.hidden && !lines && (mode === 'harbor' || mode === 'chart') && books(c.trip, Q.profit(c.trip));

/* ---------- at sea ---------- */
const bar = (id, name) => {
  const i = h('s'),
    b = h('b', {}, ''),
    e = h('div', { class: 'tw-gauge' }, pic(id, 26), h('span', {}, name), b, h('em', {}, i));
  e.set = (text, k, bad) => {
    if (b.textContent !== text) b.textContent = text;
    i.style.width = `${Math.max(0, Math.min(1, k)) * 100}%`;
    e.classList.toggle('bad', !!bad);
  };
  return e;
};
let gauges = null;
function seaDraw(fresh) {
  if (fresh || !gauges) {
    gauges = { way: bar('sails', 'Way'), food: bar('food', 'Food'), hull: bar('planks', 'Hull'), crew: bar('navigator', 'Crew') };
    const w = h('p', { class: 'tw-wind' }),
      q = h(
        'button',
        {
          type: 'button',
          class: 'tw-b big',
          'aria-pressed': 'false',
          onclick: () => ((fast = !fast), q.setAttribute('aria-pressed', String(fast)), audio.pop()),
        },
        'Faster',
      );
    gauges.wind = w;
    seaBar.replaceChildren(gauges.way, gauges.food, gauges.hull, gauges.crew, w, q);
  }
  const a = v.at,
    left = Math.max(0, daysOn(v.T.slice(a.i), yearDay(c.day), Q.bestOf(c))),
    hands = Q.handsOf(c),
    sick = Math.round(c.sick),
    fd = Q.foodDays(c);
  gauges.way.set(left < 1 ? 'Land ahead!' : `${say(Math.ceil(left), 'day')} to ${portName(v.to)}`, v.d / v.long);
  gauges.food.set(fd > 0 ? say(fd, 'day') : 'gone', fd / Math.max(20, v.hope * 1.4), fd < left);
  gauges.hull.set(`${Math.round((c.hull / Q.hullOf(c)) * 100)}%`, c.hull / Q.hullOf(c), c.hull < Q.hullOf(c) * 0.3);
  gauges.crew.set(sick ? `${sick} of ${hands} sick` : 'all well', 1 - sick / hands, sick > hands / 3);
  const [u, vv] = wind(wrap(a.x), a.y, yearDay(c.day)),
    k = (u * a.dx + vv * a.dy) / (Math.hypot(u, vv) * Math.hypot(a.dx, a.dy) || 1),
    s = Math.hypot(u, vv),
    x = `${s < 5 ? 'Hardly any wind' : k > 0.6 ? 'Wind from behind' : k > -0.25 ? 'Wind from the side' : 'Wind from the front'}, ${v.held > 0 ? 'standing still' : `${v.kn.toFixed(1)} knots`}`;
  if (gauges.wind.textContent !== x) gauges.wind.textContent = x;
}
function sailOn(dt) {
  if (!v || v.over || !ov.hidden || lines) return;
  const n = (dt / 0.5) * (fast ? 3.4 : 1);
  for (let left = n; left > 0; left -= 0.25) {
    v.step(Math.min(0.25, left));
    if (v.event) return happens();
    if (v.over) return arrive();
  }
}
function happens() {
  if (['nautilus', 'levi'].includes(v.event.pic) && !pal) fetchPals();
  const E = v.event,
    kind = E.pic,
    pic1 = h('canvas', { class: 'tw-pict', 'aria-hidden': 'true' });
  eventPic = { cv: pic1, kind };
  if (kind === 'storm') audio.boom();
  else if (kind === 'pirates') [60, 56, 53].forEach((m, i) => audio.note(m, i * 0.14, 0.3));
  else audio.note(76, 0, 0.2);
  show(
    panel(
      'tw-event',
      pic1,
      h('h1', {}, E.title),
      h('p', {}, E.text),
      h(
        'div',
        { class: 'tw-opts' },
        E.options.map((o) =>
          h(
            'button',
            { type: 'button', class: 'tw-opt', disabled: !!o.no, onclick: () => (audio.wake(), audio.pop(), did(v.choose(o.i))) },
            h('b', {}, o.label),
            o.no ? h('i', {}, o.no) : null,
          ),
        ),
      ),
    ),
    { esc: null },
  );
  audio.speak(`${E.title}. ${E.text}`, 'gary');
}
function did(r) {
  chips1();
  if (r?.fight) return (hide(), toBattle(r.fight, r.text));
  after(r);
}
function after(text, then) {
  const go = () => {
    eventPic = null;
    hide();
    then?.();
  };
  show(panel('tw-event', eventPic?.cv, h('p', { class: 'came' }, text), h('div', { class: 'row mid' }, first(btn('Go on', go)))), {
    esc: go,
  });
  audio.speak(text, 'gary');
}

/* ---------- the fight ---------- */
let steer = null;
function toBattle(foe, text) {
  const begin = () => {
    f = new Fight(
      {
        hull: c.hull,
        max: Q.hullOf(c),
        guns: Q.gunsOf(c),
        balls: Math.floor(c.stores.shot * 10),
        quick: c.crew.includes('gunner'),
        pal: aid(c, 'guns'),
        armor: aid(c, 'armor'),
      },
      foe,
      Math.floor(Math.random() * 1e9),
    );
    f.me.n = c.ship;
    f.me.flag = flag();
    fx = [];
    set('fight');
    gunsDraw();
    fit();
    music.at('twfight');
  };
  if (text) toast(text, 3000);
  if (c.told.includes('how-fight')) return begin();
  c.told.push('how-fight');
  show(
    panel(
      'small',
      h('h1', {}, 'How to fire a cannon'),
      h('p', {}, 'The ship rolls on the waves, and the cannons go up and down with it. The dotted line shows where they point.'),
      h('p', {}, 'Fire low, and you hit the hull. Fire high, and you tear the sails. If their sails are in rags, you can sail away.'),
      h(
        'p',
        {},
        'When their hatches open, they are about to fire. Turn away then: a narrow ship is hard to hit. But you cannot fire until you turn back.',
      ),
      h('div', { class: 'row mid' }, first(btn('To the cannons', () => (hide(), begin())))),
    ),
    { esc: null },
  );
}
function gunsDraw() {
  const hold = (on) => (e) => {
      e.preventDefault();
      audio.wake();
      f?.turn(on);
      steer.setAttribute('aria-pressed', String(on));
    },
    meter = (name) => {
      const i = h('s'),
        e = h('div', { class: 'tw-hp' }, h('b', {}, name), h('em', {}, i));
      e.set = (k) => (i.style.width = `${Math.max(0, k) * 100}%`);
      return e;
    },
    mine = meter(c.boat),
    his = meter(f.foe.name),
    rags = meter('Their sails'),
    fire = h('button', { type: 'button', class: 'tw-fire', onpointerdown: (e) => (e.preventDefault(), shoot()) }, 'Fire!'),
    away = h('button', { type: 'button', class: 'tw-b big', hidden: true, onclick: () => f?.leave() }, 'Sail away'),
    warn = h('p', { class: 'tw-warn', hidden: true }, 'Their hatches are open!'),
    ball = h('span', { class: 'tw-balls' });
  steer = h(
    'button',
    {
      type: 'button',
      class: 'tw-turn',
      'aria-pressed': 'false',
      onpointerdown: hold(true),
      onpointerup: hold(false),
      onpointercancel: hold(false),
      onpointerleave: hold(false),
    },
    'Turn away',
    h('i', {}, 'hold'),
  );
  guns.replaceChildren(
    h('div', { class: 'tw-hps' }, mine, h('div', {}, his, rags)),
    warn,
    h('div', { class: 'tw-acts' }, steer, h('div', { class: 'mid' }, ball, away), fire),
  );
  guns.up = () => {
    mine.set(f.me.hull / f.me.max);
    his.set(f.foe.hull / f.foe.max);
    rags.set(f.foe.sail / 100);
    fire.classList.toggle('no', !f.ready);
    fire.style.setProperty('--load', f.me.load);
    away.hidden = f.foe.sail > 0;
    warn.hidden = !f.foe.warn;
    const x = `${f.me.balls - f.fired} shots`;
    if (ball.textContent !== x) ball.textContent = x;
  };
}
function shoot() {
  audio.wake();
  if (!f || f.over || !ov.hidden) return;
  if (!f.fire()) audio.note(48, 0, 0.05);
}
function fighting(dt) {
  if (!ov.hidden) return;
  f.step(dt);
  for (const e of f.news) {
    if (e.k === 'bang') {
      fx.push({ k: 'puff', mine: e.mine, y: 0, t: 0 });
      audio.boom();
    } else if (e.k === 'warn') [72, 72].forEach((m, i) => audio.note(m, i * 0.12, 0.08));
    else if (['hull', 'deck', 'sail', 'miss'].includes(e.k)) {
      fx.push({ k: e.k, mine: true, y: e.y, dx: (Math.random() - 0.5) * 30, t: 0 });
      if (e.k !== 'miss') audio.note(e.k === 'hull' ? 45 : 57, 0, 0.12);
      if (e.torn) toast('Their sails are in rags. You could sail away now.', 3200);
    } else if (e.k === 'ouch' || e.k === 'splash') {
      fx.push({ k: e.k, y: e.y, dx: (Math.random() - 0.5) * 60, t: 0 });
      if (e.k === 'ouch') audio.note(40, 0, 0.18);
    } else if (['won', 'lost', 'away'].includes(e.k)) setTimeout(() => fought(e.k), e.k === 'won' ? 1100 : 700);
  }
  f.news.length = 0;
  for (const e of fx) e.t += dt;
  fx = fx.filter((e) => e.t < 0.7);
  guns.up?.();
}
function fought(how) {
  if (!f || mode !== 'fight') return;
  const { me: m, fired, foe } = f;
  f = null;
  if (how === 'won') audio.fanfare();
  if (foe.boss) return bossDone(how, m.hull, fired);
  const text = v.fought(how, m.hull, fired);
  set('sea');
  fit();
  music.at('twsea');
  chips1();
  eventPic = { cv: h('canvas', { class: 'tw-pict', 'aria-hidden': 'true' }), kind: how === 'lost' ? 'pirates' : 'ship' };
  after(text);
}
// Captain Halfprice waits off Kingston, for whoever dares.
const boss = () => {
  if (c.at !== 'kingston' || c.told.includes('half')) return null;
  const ok = Q.gunsOf(c) >= 6 && c.stores.shot * 10 >= Q.gunsOf(c) * 5;
  return h(
    'div',
    { class: 'tw-loan' },
    mug('half', 96),
    h(
      'div',
      {},
      h('p', { class: 'big' }, 'Captain Halfprice is waiting outside the harbor.'),
      h(
        'p',
        {},
        ok
          ? 'He says that his ship is the biggest between here and there. He is right.'
          : 'You need at least 6 cannons and 5 broadsides of cannonballs, or it is over before it begins.',
      ),
      h(
        'div',
        { class: 'bs' },
        h(
          'button',
          {
            type: 'button',
            class: 'tw-b big',
            disabled: !ok,
            onclick: () => (
              audio.wake(),
              closeSheet(),
              talk(T.HALF_BEFORE, () => toBattle({ name: 'The Closing Sale', hull: 250, guns: 5, lv: 3, boss: true }))
            ),
          },
          'Go out to meet him',
        ),
      ),
    ),
  );
};
function bossDone(how, hull, fired) {
  c.hull = Math.max(4, hull);
  c.stores.shot = Math.max(0, c.stores.shot - fired / 10);
  if (how !== 'won') {
    dock();
    save();
    return show(
      panel(
        'small',
        h('h1', {}, how === 'away' ? 'Another time' : 'Sold!'),
        h(
          'p',
          {},
          how === 'away'
            ? 'You slip back into the harbor. He waves with a price list.'
            : 'He tows you back into the harbor himself, and hands you a bill for the rope. He is a pirate, but he has style. Mend the ship, bring more cannonballs, and try again.',
        ),
        h('div', { class: 'row mid' }, first(btn('Go on', hide))),
      ),
      { esc: hide },
    );
  }
  c.told.push('half');
  c.wins++;
  c.coins += 3000;
  c.trip.other += 3000;
  set('talk');
  fit();
  talk(T.HALF_AFTER, () => {
    dock();
    save();
    goals();
    toast('You get 3,000 coins, and there are fewer pirates to worry about.', 4000);
  });
}

/* ---------- land ---------- */
function arrive() {
  const r = v.report,
    p = c.at;
  set('talk');
  v = null;
  audio.fanfare();
  keep(c);
  fit();
  music.at('tradewind');
  const L = [];
  if (r.towed)
    L.push(`The ship was full of water. Somebody pulled you to ${portName(p)}. Half of the cargo is gone, but everybody is here.`);
  L.push(
    `${say(r.days, 'day')} at sea.${r.days > r.hope * 1.25 ? ` You had hoped for ${r.hope}.` : r.days < r.hope * 0.85 ? ` That was faster than you thought!` : ''}`,
  );
  if (r.wages)
    L[L.length - 1] +=
      ' ' + `The crew gets ${r.wages} coins.${r.owed ? ` You did not have that much. Mr. Ledger was so kind to lend you ${r.owed}.` : ''}`;
  for (const j of r.jobs) L.push(`${jobText(j)}: done!${j.late ? ' It is late, so they pay half.' : ''} ${j.got} coins.`);
  for (const j of r.gone) L.push(`Too late, nobody is waiting any more. ${jobText(j)}: that job is gone.`);
  const firstTime = c.been[p] === 1,
    letterHere = T.TRAIL[c.home][c.letters] === p;
  show(
    panel(
      'tw-land',
      view1(p, 640, 220),
      h('h1', {}, portName(p), h('small', {}, PORTS[p].land)),
      firstTime ? h('p', { class: 'fact' }, PORTS[p].fact) : null,
      L.map((s) => h('p', {}, s)),
      h('div', { class: 'row mid' }, first(btn('Go ashore', () => (hide(), shore(letterHere))))),
    ),
    { esc: () => (hide(), shore(letterHere)) },
  );
}
function shore(letterHere) {
  goals();
  if (c.gifts?.length) {
    // whoever wants to stay goes ahead to Merpal
    const L = c.gifts;
    c.gifts = [];
    for (const k of L) post('merpal', { pal: k });
    keep(c);
    return fetchPals().then(() => came1(L, () => shore(letterHere)));
  }
  if (c.naut?.to === c.at) {
    c.naut = { done: 1 };
    post('merpal', { pal: 'nautilost' });
    keep(c);
    chips1();
    return fetchPals().then(() => talk(T.NAUT, () => shore(letterHere)));
  }
  if (letterHere) {
    c.letters++;
    const L = T.LETTERS[c.letters - 1];
    if (L.gift === 'coins') c.coins += L.n;
    else if (c.parts[L.gift]) c.coins += 400;
    else c.parts[L.gift] = 1;
    keep(c);
    chips1();
    audio.shimmer();
    return letter(c.letters, dock);
  }
  if (c.at === 'tristan' && !c.told.includes('aunt')) return aunt(true);
  dock();
  const g = here().wants.find((x) => c.goods[x]);
  if (g && c.trips === 1) talk([['tally', `They want ${low(g)} here! Go to the market and see what they pay.`]]);
}
function came1(L, then) {
  const k = L[0],
    go = () => (hide(), L.length > 1 ? came1(L.slice(1), then) : then());
  audio.shimmer();
  show(
    panel(
      'small',
      h('div', { class: 'tw-new' }, pal.portrait(k, innerHeight < 500 ? 130 : 200)),
      h('h1', {}, pal.NAMES[k]),
      h('p', {}, 'It cannot live on a ship all the time. A gull shows it the way to Merpal, and it waits for you there.'),
      h('div', { class: 'row mid' }, first(btn('See you there!', go))),
    ),
    { esc: go },
  );
}
function aunt(fresh) {
  if (c.told.includes('aunt'))
    return talk([
      [
        'aunt',
        'The mast is standing, the sheep are counted, and I am staying for the football season. Go on, dear. Write to me what the coffee costs.',
      ],
    ]);
  const ok = (c.goods[T.NEED.g]?.n || 0) >= T.NEED.n;
  set('talk');
  if (!ok) return talk(fresh ? T.FOUND_EARLY : [T.FOUND_EARLY[2]], dock);
  talk(T.FOUND, () => {
    Q.take(c, T.NEED.g, T.NEED.n);
    c.told.push('aunt');
    keep(c);
    goals();
    show(
      panel(
        'small',
        mug('aunt', innerHeight < 500 ? 84 : 150),
        h('h1', {}, 'You found her'),
        h(
          'p',
          {},
          `It took ${say(Math.round(c.day), 'day')}, ${say(c.trips, 'trip')} and ${Math.round(c.sailed).toLocaleString('en-US')} sea miles.`,
        ),
        h(
          'p',
          {},
          'The ship is yours, and the sea is open. There are still goals in the log. From now on, a traveler with rare things stops at your home harbor now and then.',
        ),
        h('div', { class: 'row mid' }, first(btn('Go on', () => (hide(), dock())))),
      ),
      { esc: () => (hide(), dock()) },
    );
  });
}
// Is there something new to be proud of?
function goals() {
  if (!c) return;
  c.goals ||= [];
  const had = c.goals.length;
  for (const k in T.GOALS)
    if (!c.goals.includes(k) && T.done(c, k)) {
      c.goals.push(k);
      toast(`Goal reached: ${T.GOALS[k].name}`, 3600);
      audio.fanfare();
    }
  const fresh = c.goals.length > had;
  // something to wear comes after the words, not on top of them
  const { goals: L, horn, told } = c;
  setTimeout(
    () => {
      count1('tradewinds', L.length);
      count1('twhorn', horn ? 1 : 0);
      count1('twaunt', told.includes('aunt') ? 1 : 0);
      count1('twhalf', told.includes('half') ? 1 : 0);
    },
    fresh ? 3900 : 0,
  );
}
function log() {
  if (!c || !ov.hidden || lines || mode === 'fight' || mode === 'sea') return;
  const back = hide;
  show(
    panel(
      'wide',
      h('h1', {}, `The log of ${c.boat}`),
      h(
        'p',
        {},
        `Captain ${me().name}, from ${portName(c.home)}. ${say(c.trips, 'trip')}, ${Math.round(c.sailed).toLocaleString('en-US')} sea miles.`,
      ),
      c.naut?.to ? [h('h2', {}, 'Nautilost'), h('p', { class: 'riddle' }, `It has to be at ${degrees(c.naut.to)}.`)] : null,
      h('h2', {}, 'Great-aunt Marina'),
      h(
        'p',
        { class: 'riddle' },
        c.told.includes('aunt')
          ? 'You found her, on Tristan da Cunha.'
          : c.letters >= 5
            ? `${T.LETTERS[4].lines[0]} ${T.LETTERS[4].lines[2]}`
            : T.RIDDLE[T.TRAIL[c.home][c.letters]],
      ),
      h('h2', {}, `Goals: ${(c.goals || []).length} of ${Object.keys(T.GOALS).length}`),
      h(
        'div',
        { class: 'tw-goals' },
        Object.entries(T.GOALS).map(([k, g]) => {
          const [a, b] = g.of(c),
            ok = a >= b;
          return h(
            'div',
            { class: ok ? 'got' : '' },
            h('b', {}, g.name),
            h('i', {}, g.say),
            b > 1 && !ok ? h('em', {}, h('s', { style: `width:${Math.min(100, (a / b) * 100)}%` })) : null,
          );
        }),
      ),
      h('h2', {}, 'The cabinet at home'),
      h(
        'div',
        { class: 'tw-cab' },
        Object.keys(RARE).map((g) =>
          h('div', { class: c.rare.includes(g) ? 'got' : '' }, pic(g, 56), h('span', {}, c.rare.includes(g) ? RARE[g].name : '?')),
        ),
      ),
      h(
        'p',
        { class: 'tw-note' },
        `They know you in ${Q.licences(c)
          .map((g) => portName(RARE[g].at))
          .join(', ')}. In the other places, only other captains can buy the rare things.`,
      ),
      c.log.length
        ? [
            h('h2', {}, 'The last trips'),
            h(
              'ul',
              { class: 'tw-seen' },
              [...c.log]
                .reverse()
                .slice(0, 6)
                .map((q) =>
                  h(
                    'li',
                    {},
                    h('b', {}, `${portName(q.from)} to ${portName(q.at)}`),
                    h('i', { class: q.p < 0 ? 'bad' : 'good' }, ` ${q.p < 0 ? '−' : '+'}${Math.abs(q.p)} coins`),
                  ),
                ),
            ),
          ]
        : null,
      h('div', { class: 'row', style: 'margin-top:14px' }, first(btn('Close', back))),
    ),
    { esc: back },
  );
}

/* ---------- friends ---------- */
P = party({
  place: 'tradewind',
  show: (n, o) => show(n, o),
  resume: () => (mode === 'title' ? title() : hide()),
  toast,
  playing: () => mode === 'harbor' && ov.hidden,
  dressed: () => {},
  came: () => table.hello(),
  left: (s) => table.gone(s),
  crew: () => mode === 'harbor' && !page && building(),
  entered: () => {
    if (mode === 'title') return needMe(enter, title);
    hide();
    table.hello();
  },
  stopped: () => mode === 'harbor' && building(),
  lost: (bye) => {
    audio.oops();
    table.clear();
    if (mode === 'title') return title();
    if (mode === 'harbor' && !page) building();
    toast(bye ? 'The party is over. You sail on by yourself.' : 'You lost each other. You sail on until you find each other again.', 5000);
  },
  leave: () => {
    table.clear();
    hide();
    if (mode === 'harbor') building();
  },
  msg: (from, m) => table.got(from, m),
});
document.body.append(P.slip);
P.button.classList.add('tw-party');
stage.append(P.button);
const table = new Table({
  P: () => P,
  c: () => c,
  free: () => mode === 'harbor' && ov.hidden && !lines,
  at: () => ({
    at: c?.at,
    day: c ? Math.floor(c.day) : 0,
    sea: mode === 'sea' || mode === 'fight',
    boat: c?.boat,
    n: c?.ship || 0,
    home: c?.home,
  }),
  show,
  hide,
  toast,
  pop: audio.pop,
  moved: () => mode === 'harbor' && people(),
  changed: () => {
    keep(c);
    chips1();
    goals();
    if (page) draw();
    else if (mode === 'harbor') building();
  },
});

/* ---------- menus ---------- */
function pause() {
  if (mode === 'title') return title();
  if (lines) return;
  show(
    [
      panel(
        'small',
        h('h1', {}, 'Tradewind'),
        h(
          'div',
          { class: 'menu' },
          first(btn('Keep going', hide)),
          mode === 'sea' || mode === 'fight' ? null : btn('The log', () => (hide(), log()), 'go soft'),
          btn('Start a new life', restart, 'go soft'),
        ),
        mode === 'sea' || mode === 'fight'
          ? h('p', { class: 'tw-note' }, `If you leave now, the trip starts over in ${portName(c.from || c.at)}.`)
          : null,
      ),
      ...corners(homeward, () => settings(pause)),
    ],
    { esc: hide },
  );
}
function restart() {
  show(
    panel(
      'small',
      h('h1', {}, 'A new captain?'),
      h('p', {}, `You get another home, another old ship, and other prices everywhere. ${c.boat} and everything you own will be gone.`),
      h(
        'div',
        { class: 'row mid' },
        btn('Yes, start over', () => ((c = null), localStorage.removeItem(KEY), (pickHome = pickKind = null), hide(), title(), enter())),
        first(btn('No, go back', pause, 'go soft')),
      ),
    ),
    { esc: pause },
  );
}
function settings(back) {
  show(
    panel(
      '',
      h('h1', {}, 'Settings'),
      sounds(),
      h('h2', {}, 'For parents'),
      h(
        'p',
        {},
        'A trading game on the real map of the world, with the real winds and currents. It is about geography, about buying low and selling high, and about planning: food, wages, interest and risk. Everybody gets a different home harbor and different prices, so friends have something to trade.',
      ),
      h(
        'p',
        {},
        'The world is a friendly mix of centuries. The real spice trade was not friendly: people were robbed, enslaved and killed for these goods. The game says so in one place, on the Banda Islands. It is a good thing to talk about.',
      ),
      h('h2', {}, 'Keys'),
      h(
        'p',
        {},
        'On the chart, pull to move it, and use the wheel or two fingers to make it bigger. In a fight, Space fires, and the Down arrow turns away. Escape goes back.',
      ),
      h('p', { class: 'tw-note' }, 'Coastlines: Natural Earth.'),
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', back))),
    ),
    { esc: back },
  );
}
$('#menuBtn').onclick = pause;

/* ---------- fingers on the chart ---------- */
const down = new Map();
let pinch = null,
  grab = null;
cv.addEventListener('pointerdown', (e) => {
  if ((mode !== 'chart' && mode !== 'sea') || !ov.hidden || lines) return;
  e.preventDefault();
  audio.wake();
  try {
    cv.setPointerCapture(e.pointerId);
  } catch {
    /* a finger that is already gone */
  }
  const r = cv.getBoundingClientRect(),
    X = e.clientX - r.left,
    Y = e.clientY - r.top;
  down.set(e.pointerId, { X, Y });
  if (down.size === 2) {
    const [a, b] = [...down.values()];
    pinch = { d: Math.hypot(a.X - b.X, a.Y - b.Y) };
    grab = null;
    pull = null;
    return;
  }
  const hit = mode === 'chart' ? chart.hit(X, Y, e.pointerType !== 'mouse', { bend: !!trip && !canal && !wise, stops }) : null;
  grab = { X, Y, x: X, y: Y, hit, moved: false };
});
cv.addEventListener('pointermove', (e) => {
  const q = down.get(e.pointerId);
  if (!q) return;
  const r = cv.getBoundingClientRect(),
    X = e.clientX - r.left,
    Y = e.clientY - r.top;
  if (pinch && down.size === 2) {
    q.X = X;
    q.Y = Y;
    const [a, b] = [...down.values()],
      d = Math.hypot(a.X - b.X, a.Y - b.Y);
    chart.zoom(d / pinch.d, (a.X + b.X) / 2, (a.Y + b.Y) / 2);
    pinch.d = d;
    return;
  }
  if (!grab) return;
  if (!grab.moved && Math.hypot(X - grab.X, Y - grab.Y) < 9) return;
  grab.moved = true;
  const h1 = grab.hit;
  if (h1?.grip || h1?.stop !== undefined) {
    // bend the way
    const i = h1.grip ? h1.i : h1.stop,
      P1 = [here().at, ...stops, PORTS[to].at],
      a = chart.at(...P1[i]),
      b = chart.at(...P1[h1.grip ? i + 1 : i + 2]);
    pull = { X, Y, a, b };
    return;
  }
  chart.set(chart.x - (X - grab.x) / chart.z, chart.y + (Y - grab.y) / chart.z, chart.z);
  grab.x = X;
  grab.y = Y;
});
const lift = (e) => {
  if (!down.delete(e.pointerId)) return;
  if (pinch) {
    if (!down.size) pinch = null;
    grab = null;
    return;
  }
  const q = grab;
  grab = null;
  if (!q || mode !== 'chart') return void (pull = null);
  if (pull) {
    const p = chart.back(pull.X, pull.Y);
    pull = null;
    if (q.hit.grip) stops.splice(q.hit.i, 0, p);
    else stops[q.hit.stop] = p;
    if (stops.length > 4) stops.pop();
    planIt();
    sideBar();
    audio.pop();
    return;
  }
  if (q.moved || e.type === 'pointercancel') return;
  if (q.hit?.stop !== undefined) {
    stops.splice(q.hit.stop, 1);
    planIt();
    sideBar();
    return audio.pop();
  }
  if (q.hit?.k) pickPort(q.hit.k);
};
cv.addEventListener('pointerup', lift);
cv.addEventListener('pointercancel', lift);
cv.addEventListener(
  'wheel',
  (e) => {
    if ((mode !== 'chart' && mode !== 'sea') || !ov.hidden) return;
    e.preventDefault();
    const r = cv.getBoundingClientRect();
    chart.zoom(Math.exp(-e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top);
  },
  { passive: false },
);
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!ov.hidden) return menu.esc?.();
    if (page) return closeSheet();
    if (mode === 'chart') return to ? ((to = trip = null), sideBar(), fit()) : dock();
    if (mode !== 'title') return pause();
  }
  if (mode === 'fight' && ov.hidden && !e.repeat) {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      shoot();
    }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      f?.turn(true);
      steer?.setAttribute('aria-pressed', 'true');
    }
  }
  if ((mode === 'chart' || mode === 'sea') && ov.hidden && (e.key === '+' || e.key === '=' || e.key === '-'))
    chart.zoom(e.key === '-' ? 0.8 : 1.25);
});
addEventListener('keyup', (e) => {
  if (mode === 'fight' && (e.code === 'ArrowDown' || e.code === 'KeyS')) {
    f?.turn(false);
    steer?.setAttribute('aria-pressed', 'false');
  }
});

/* ---------- the clock ---------- */
let was = 0,
  told = 0;
clock(
  (now) => {
    const dt = Math.min(0.1, (now - was) / 1000 || 0);
    was = now;
    t += dt;
    if (document.hidden) return;
    const g = chart.g,
      { W, H, d } = view;
    if (mode === 'sea') sailOn(dt);
    if (mode === 'fight' && f) fighting(dt);
    if (mode === 'title') {
      chart.set(chart.x + dt * 1.1, 12, chart.min * 1.5);
      chart.draw({ day: 60, c: { been: {}, home: null }, t, dt, plain: true });
    } else if (mode === 'harbor' || mode === 'talk') {
      const p = c ? c.at : pickHome || 'lisbon',
        n = c ? c.ship : 0;
      g.setTransform(d, 0, 0, d, 0, 0);
      // the buttons and the words are on the water, not on the ship
      const low = mode === 'harbor' ? (H < 500 ? 62 : W < 640 ? 190 : 104) : H < 500 ? 40 : 90,
        // on a narrow screen, she looks around slowly
        q = harbor(g, W, H - low, p, t, { focus: W < H ? 0.5 + 0.34 * Math.sin(t * 0.12 + 0.6) : 0.5 });
      g.fillStyle = q.deep;
      g.fillRect(0, H - low - 1, W, low + 1);
      ship(g, W * (W < H ? 0.5 : 0.36), q.y0 + 392 * q.k + Math.sin(t * 1.2) * 2, q.k * (W < H ? 0.8 : 1.05), n, {
        t,
        flag: flag(),
        guns: c ? Q.gunsOf(c) : 0,
        sails: 0.2,
        rot: Math.sin(t * 0.9) * 0.02,
      });
    } else if (mode === 'chart') {
      chart.moving = !!pinch;
      chart.draw({
        day: yearDay(c.day),
        c,
        sel: to,
        T: trip?.T,
        stops,
        bend: !!trip && !canal && !wise,
        pull,
        t,
        dt,
        secret: c.letters >= 5,
        marks: Object.fromEntries(marks().map((j) => [j.to, '#ffd24a'])),
        friends: table.others(),
      });
    } else if (mode === 'sea' && v) {
      const a = v.at;
      if (!grab && !pinch)
        chart.set(chart.x + wrap(a.x - chart.x) * Math.min(1, dt * 1.6), chart.y + (a.y - chart.y) * Math.min(1, dt * 1.6), chart.z);
      chart.draw({
        day: yearDay(c.day),
        c,
        sel: v.to,
        T: v.T,
        gone: v.d,
        t,
        dt: ov.hidden ? dt : 0,
        secret: v.to === 'tristan',
        ship: { x: a.x, y: a.y, dx: a.dx, n: c.ship, held: v.held > 0, flag: flag() },
        friends: table.others(),
      });
    } else if (mode === 'fight' && f) {
      g.setTransform(d, 0, 0, d, 0, 0);
      battle(g, W, H, f, f.t, f.me, fx);
    }
    if (eventPic) {
      const e = eventPic.cv,
        w = e.clientWidth,
        hh = e.clientHeight;
      if (w) {
        if (e.width !== Math.round(w * d)) {
          e.width = Math.round(w * d);
          e.height = Math.round(hh * d);
        }
        const q = e.getContext('2d');
        q.setTransform(d, 0, 0, d, 0, 0);
        moment(q, w, hh, eventPic.kind, t, c.ship, flag(), pal && c.parts.reef ? c.reef : [], pal);
      }
    }
    if (mode === 'harbor' && !page && ov.hidden) for (const m of folk) m.update(t);
    if (now - told > 180) {
      told = now;
      if (mode === 'sea' && v && !v.over) {
        seaDraw();
        chips1();
      }
    }
  },
  () => {
    if (document.hidden) return 0;
    if (mode === 'fight') return ov.hidden ? 60 : 10;
    if (mode === 'sea') return ov.hidden ? 40 : eventPic ? 30 : 8;
    if (mode === 'chart') return ov.hidden ? (grab || pinch ? 60 : 30) : 8;
    if (mode === 'harbor') return page || !ov.hidden ? 6 : 20;
    return 24;
  },
);
addEventListener('pagehide', () => save());
globalThis.__tw = {
  get c() {
    return c;
  },
  set c(x) {
    c = x;
  },
  get mode() {
    return mode;
  },
  get v() {
    return v;
  },
  get f() {
    return f;
  },
  get trip() {
    return trip;
  },
  chart,
  dock,
  open,
  toChart,
  pickPort,
  toBattle,
  happens,
  table,
  Q,
  arrive,
  letter,
  log,
};
void goodsAt;
void MAKERS;
void mid;
void along;
void touchy;
const began = P.begin();
title();
if (began && c && !began.host) toast('Finding your friend...', 3000);
