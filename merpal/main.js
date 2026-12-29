// Merpal. Somebody runs the region (world.js): she herself, or whoever invited her. Everything that she sees and does is here.
import { BERTHS } from './places.js';
import { clock } from '../js/clock.js';
import { hide, me, menu, needMe, show, store, toast } from '../js/frame.js';
import { arrow, onward, skipper } from '../js/onward.js';
import { $, h, btn, panel, first, sounds, playBtn, corners, maker } from '../js/ui.js';
import { save } from '../js/store.js';
import { home } from '../js/boot.js';
import { count1 } from '../js/feats.js';
import { party, face } from '../js/party.js';
import * as audio from '../js/audio.js';
import * as music from '../js/music.js';
import { play } from '../action/sfx.js';
import { AREAS, PIRATES, RIVAL, ROCKS, grown, cell } from './region.js';
import { PIECES } from './far.js';
import { PIECE } from './places2.js';
import { RULES } from './battle.js';
import { FROZEN } from './story2.js';
import {
  World,
  free,
  walk,
  near as spot,
  there,
  shutBy,
  isPirate,
  foesFor,
  rematch,
  tickets,
  canOpen,
  bed,
  slide,
  icy,
  SPEED,
} from './world.js';
import * as mail from '../js/mail.js';
import { PALS, FIRST, ITEMS, TYPES, KINDS } from './dex.js';
import { make, clean, become, nameOf, stats, treat, TOP, NICK } from './grow.js';
import { KEY, load, note, add, had, learned, changes, finds, TEAM } from './save.js';
import { hush as noTip } from './tips.js';
import { FOLK, SCENES, CHAT, TAUNT, fill } from './story.js';
import { View, iconEl, badgeEl, tallOf } from './view.js';
import { Fight, snackEl } from './fight.js';
import { Menus } from './menus.js';
import { portrait, SIZE } from './pals.js';
import { mug } from './folk.js';

const ov = $('#overlay'),
  game = $('#game'),
  cv = $('#world'),
  stage = $('#stage');
let prog = load(localStorage.getItem(KEY));
const keep = () => store(KEY, prog);
const sfx = (e, o = {}) => {
    try {
      play({ e, n: 1, ...o });
    } catch {
      /* quiet */
    }
  },
  now = () => performance.now() / 1000;
// st: what is going on in the region, as far as she knows. pos: where she is. folks: where the others are.
let P = null,
  W = null,
  mode = 'title',
  st = { flags: new Set(), tide: 0, steam: 0, night: 0, side: 'moon', away: [], seed: 1 },
  pos = { ...prog.at, f: 1, m: 0 },
  folks = new Map(),
  wilds = new Map(),
  marks = [],
  pets = [],
  blown = null,
  busy = 0,
  goal = null,
  idle = 0,
  pose = null,
  theirs = 0,
  deal = null;
const view = new View(cv),
  hosting = () => !P.guest,
  seat = () => P.seat,
  area = () => AREAS[pos.a],
  up = (m) => (hosting() ? handle(0, m) : P.link?.send(m));

/* ---------- little helpers ---------- */
menu.on = (open) => {
  noTip();
  if (open) letGo();
};
const free1 = () => mode === 'play' && ov.hidden && !fight.on && !lines && !busy;

/* ---------- the party ---------- */
P = party({
  place: 'merpal',
  show: (n, o) => show(n, o),
  resume: () => (mode === 'title' ? title() : hide()),
  toast,
  playing: () => mode === 'play' && ov.hidden && !fight.on,
  dressed: () => dress(),
  came: () => {},
  left: (s, who, d) => {
    if (!hosting()) return;
    void who;
    W?.leave(s);
    drain();
    folks.delete(s);
    if (d && !d.again && deal && [deal.a, deal.b].includes(s)) undeal();
  },
  crew: () => dress(),
  entered: () => {
    W = null;
    fight.stop();
    folks.clear();
    wilds.clear();
    if (mode === 'title') {
      mode = 'play';
      game.classList.add('on');
    }
    hide();
    hello();
  },
  stopped: () => {
    if (mode === 'play' && !W) alone();
  },
  lost: (bye) => {
    audio.oops();
    if (mode !== 'play') return title();
    alone();
    toast(
      bye ? 'The party is over. You go on by yourself.' : 'You lost each other. You go on by yourself until you find each other again.',
      5000,
    );
  },
  leave: () => {
    alone();
    hide();
  },
  msg: (from, m) => (hosting() ? handle(from, m) : got(m)),
});
document.body.append(P.slip);
P.button.classList.add('mp-party');
const hello = () => up({ t: 'here', team: prog.team, first: prog.first, name: me().name }),
  team = () => {
    keep();
    up({ t: 'team', team: prog.team, first: prog.first });
  };
// Back in her own region.
function alone() {
  fight.stop();
  W = new World(prog);
  folks.clear();
  wilds.clear();
  marks = [];
  deal = null;
  W.come(0, me().name, prog.team);
  W.who.get(0).first = prog.first;
  got(W.pub());
}
// What somebody wants (host).
function handle(from, m) {
  if (!W || !m || typeof m !== 'object') return;
  const p = W.who.get(from);
  switch (m.t) {
    case 'here': {
      const q = W.come(
        from,
        String(m.name || P.link?.crew.find((c) => c.seat === from)?.name || 'Pearl').slice(0, 20),
        Array.isArray(m.team) ? m.team.slice(0, TEAM) : [],
      );
      q.first = FIRST.includes(m.first) ? m.first : null;
      if (from) {
        const s = q.first ? { ...pos, x: pos.x + 0.8 } : { a: 'camp', x: 10.5, y: 9.5 };
        W.tell({ ...W.pub(), at: { a: s.a, x: s.x, y: s.y } }, [from]);
        W.marks();
      }
      break;
    }
    case 'team':
      if (p && Array.isArray(m.team)) {
        p.team = m.team.slice(0, TEAM).map(clean).filter(Boolean);
        p.first = FIRST.includes(m.first) ? m.first : p.first;
      }
      break;
    case 'p':
      W.at(from, m);
      break;
    case 'do':
      W.act(from, m);
      break;
    case 'pick':
      W.pick(from, m);
      break;
    case 'ask': {
      const to = W.who.get(m.to);
      if (to && to !== p && ['trade', 'duel'].includes(m.k)) W.tell({ t: 'ask', from, name: p.name, k: m.k }, [m.to]);
      break;
    }
    case 'yes': {
      const a = W.who.get(m.to);
      if (!a || !p) break;
      if (m.k === 'duel') {
        a.busy = p.busy = 0;
        W.duel(a, p);
      } else if (!deal) {
        deal = { a: m.to, b: from, off: {}, ok: {} };
        W.tell({ t: 'tr', d: deal }, [m.to, from]);
      }
      break;
    }
    case 'nope':
      W.tell({ t: 'say', text: `${p?.name || 'Your friend'} is busy right now.` }, [m.to]);
      break;
    case 'off':
      if (deal && [deal.a, deal.b].includes(from)) {
        deal.off[from] = m.pal ? clean(m.pal) : null;
        deal.ok = {};
        W.tell({ t: 'tr', d: deal }, [deal.a, deal.b]);
      }
      break;
    case 'deal':
      if (deal && [deal.a, deal.b].includes(from) && deal.off[deal.a] && deal.off[deal.b]) {
        deal.ok[from] = 1;
        if (deal.ok[deal.a] && deal.ok[deal.b]) {
          const { a, b, off } = deal;
          deal = null;
          W.tell({ t: 'got', give: off[a].id, pal: off[b] }, [a]);
          W.tell({ t: 'got', give: off[b].id, pal: off[a] }, [b]);
        } else W.tell({ t: 'tr', d: deal }, [deal.a, deal.b]);
      }
      break;
    case 'nodeal':
      if (deal && [deal.a, deal.b].includes(from)) undeal();
      break;
    default:
  }
  drain();
}
const undeal = () => {
  const { a, b } = deal;
  deal = null;
  W?.tell({ t: 'tr', d: null }, [a, b]);
  drain();
};
function drain() {
  while (W?.outbox.length) {
    const { m, to } = W.outbox.shift(),
      all1 = to || [...W.who.keys()];
    for (const s of all1) if (s) P.link?.to(s, m);
    if (all1.includes(0)) got(m);
  }
}

// A fight that she has by herself is kept after every round. If the page goes away in the middle, it goes on from there.
function hold1(id) {
  if (!W) return;
  const f = W.fights.get(id);
  prog.fight =
    f && !f.B.over && f.seats.length === 1 && f.seats[0] === 0 && f.B.kind !== 'duel'
      ? { B: f.B, src: f.src, area: f.area, x: f.x, y: f.y, again: f.again }
      : null;
  keep();
}

/* ---------- what the region says ---------- */
function got(m) {
  switch (m.t) {
    case 'w': {
      const { tide, steam } = st;
      st = {
        flags: new Set(m.flags),
        tide: m.tide,
        steam: m.steam || 0,
        night: m.night,
        side: m.side,
        away: m.away || [],
        seed: m.seed,
        clock: m.clock,
      };
      if (W) (Object.assign(prog, { flags: [...m.flags], tide: m.tide, steam: m.steam, clock: m.clock }), keep());
      if (m.at && AREAS[m.at.a]) {
        pos = { ...spot(AREAS[m.at.a], m.at.x, m.at.y, st), a: m.at.a, f: 1, m: 0 };
        arrive(1);
        begin();
      } else if (tide !== m.tide || steam !== st.steam) Object.assign(pos, spot(area(), pos.x, pos.y, st));
      return;
    }
    case 's': {
      for (const q of m.l || []) {
        const o = wilds.get(q[0]) || { id: q[0], x: q[3] / 100, y: q[4] / 100 };
        Object.assign(o, { k: q[1], odd: q[2], tx: q[3] / 100, ty: q[4] / 100, f: q[5], st: q[6], held: q[7], seen: now(), ty1: 0 });
        if (o.st === 1 && o.was !== 1) sfx('huh');
        o.was = o.st;
        o.type = PALS[o.k]?.t;
        wilds.set(q[0], o);
      }
      for (const [id] of wilds) if (!m.l?.some((q) => q[0] === id)) wilds.delete(id);
      for (const q of m.p || []) {
        if (q[0] === seat()) continue;
        const o = folks.get(q[0]) || { seat: q[0], x: q[2], y: q[3], trail: [] };
        if (o.a !== q[1]) {
          o.x = q[2];
          o.y = q[3];
          o.trail = [];
        }
        Object.assign(o, {
          a: q[1],
          tx: q[2],
          ty: q[3],
          f: q[4],
          m: q[5],
          busy: q[6],
          lead: q[7],
          odd: q[8],
          name: P.link?.crew.find((c) => c.seat === q[0])?.name || '',
        });
        folks.set(q[0], o);
      }
      for (const s of folks.keys()) if (!m.p?.some((q) => q[0] === s)) folks.delete(s);
      return;
    }
    case 'm':
      marks = m.l;
      return;
    case 'f':
      hold1(m.id);
      return enter(m);
    case 'ev':
      hold1(m.id);
      if (fight.on && fight.id === m.id) fight.heard(m);
      return;
    case 'pk':
      if (fight.on && fight.id === m.id) fight.others(m.picks);
      return;
    case 'say':
      return toast(m.text);
    case 'tided':
      sfx('lever');
      setTimeout(() => sfx('splash', { big: 1 }), 200);
      return toast(m.tide ? 'High tide' : 'Low tide', 2200);
    case 'steamed':
      sfx('lever');
      return void setTimeout(() => sfx('poof'), 200);
    case 'ticket':
      audio.done();
      learnFlag(m.id);
      return toast(`A ticket! You have ${m.n} now.`, 3000);
    case 'slept':
      audio.shimmer();
      return toast(m.night ? 'Good evening' : 'Good morning', 2400);
    case 'blow': {
      const x = area().things.find((q) => q.key === m.key);
      if (x) {
        blown = { key: m.key, t: now() };
      }
      [57, 52, 45].forEach((k, i) => i === m.n && (audio.note(k, 0, 1.1), audio.note(k + 7, 0.12, 0.9)));
      return;
    }
    case 'opened': {
      const q = Object.values(AREAS)
        .flatMap((a) => a.things)
        .find((x) => x.key === m.key);
      if (!q) return;
      sfx(m.type === 'spark' ? 'zap' : m.type === 'shell' ? 'smash' : 'lever');
      audio.done();
      if (pos.a === m.key.split('.')[0]) view.puff(q.cx + 0.5, q.cy + 0.5, TYPES[q.type]?.color || '#fff', 14);
      learnFlag(q.id);
      return;
    }
    case 'ask':
      return asked(m);
    case 'tr':
      return trade(m.d);
    case 'got':
      return swapped(m);
    default:
  }
}
// Something that she was there for has happened in somebody else's region. It counts for hers, too.
const learnFlag = (f) => {
  if (!prog.flags.includes(f)) {
    prog.flags.push(f);
    keep();
  }
};

/* ---------- start ---------- */
function title() {
  mode = 'title';
  game.classList.remove('on');
  lines = null;
  saying.hidden = true;
  pos = { a: prog.first ? prog.at.a : 'camp', x: prog.first ? prog.at.x : 10.6, y: prog.first ? prog.at.y : 9.6, f: 1, m: 0 };
  if (!P.guest) {
    W ||= new World(prog);
    got(W.pub());
  }
  music.at('merpal');
  show(
    [
      h('h1', { class: 'wordmark quest' }, h('span', {}, 'Merpal')),
      h('p', { class: 'sub' }, 'The storm washed everybody to the wrong place.'),
      h(
        'div',
        { class: 'row starts' },
        playBtn(() => needMe(enter1, title)),
      ),
      ...corners(
        homeward,
        () => settings(title),
        () => show(maker({ heading: 'Change my mermaid', needName: true, done: title, back: title }), { esc: title }),
      ),
    ],
    { cls: 'title mp-title', esc: homeward },
  );
  dress();
}
const homeward = () => {
  stow();
  prog.live = 0;
  prog.fight = null;
  keep();
  if (P.guest) P.stop(true);
  if (P.size > 1) {
    try {
      sessionStorage.setItem('mermaid-from', 'merpal');
    } catch {
      /* the middle will do */
    }
    return P.travel(null);
  }
  home();
};
function enter1() {
  hide();
  mode = 'play';
  game.classList.add('on');
  if (P.guest) return hello();
  pos = { ...pos, ...spot(AREAS[pos.a], pos.x, pos.y, st) };
  if (!prog.first) pos = { a: 'camp', x: 9.5, y: 9.5, f: -1, m: 0 };
  W ||= new World(prog);
  W.come(0, me().name, prog.team).first = prog.first;
  got(W.pub());
  arrive(1);
  if (prog.fight) {
    const f = prog.fight;
    try {
      W.resume(f);
      drain();
    } catch {
      prog.fight = null;
    }
    if (fight.on || busy) return;
  }
  begin();
}
// The very first time: Grandma Limpet, and three crates.
function begin() {
  if (prog.first || prog.told.includes('start')) {
    if (prog.first && hosting() && !st.flags.has('roe1')) up({ t: 'do', do: 'start' });
    return;
  }
  prog.told.push('start');
  keep();
  talk(SCENES.start);
}
const stow = () => {
  if (mode !== 'play' || (!W && !P.guest)) return;
  if (!P.guest) prog.at = { a: pos.a, x: +pos.x.toFixed(2), y: +pos.y.toFixed(2) };
  if (W) {
    prog.clock = Math.round(W.clock);
    prog.tide = W.tide;
    prog.steam = W.steam;
  }
  prog.live = Date.now();
  keep();
};
document.addEventListener('visibilitychange', () => document.hidden && stow());
setInterval(stow, 9000);
addEventListener('pagehide', stow);
// Whoever is at home swims in the reef at the camp: the last nine. Never somebody who is on her team, so this looks again all the time.
function swimmers() {
  if (pos.a !== 'camp') return;
  const home9 = prog.box.slice(-BERTHS.length);
  pets = pets.filter((p) => home9.some((q) => q.id === p.id && q.k === p.k));
  for (const q of home9) {
    if (pets.some((p) => p.id === q.id)) continue;
    const [x, y] = BERTHS.find(([x, y]) => !pets.some((p) => p.hx === x && p.hy === y));
    pets.push({ id: q.id, k: q.k, odd: q.odd, x, y, hx: x, hy: y, gx: x, gy: y, f: x > 18 ? -1 : 1, w: Math.random() * 3 });
  }
}
// Something to say as soon as nobody is busy: once for each of these.
const GAZE = { at_court: [12.5, 2.4], king: [9.5, 3] };
let waiting = 0;
function soon(k, then) {
  if (prog.told.includes(k)) return;
  clearInterval(waiting);
  const a = pos.a;
  waiting = setInterval(() => {
    if (pos.a !== a || prog.told.includes(k)) return clearInterval(waiting);
    if (!free1()) return;
    clearInterval(waiting);
    prog.told.push(k);
    keep();
    talk(SCENES[k], then, GAZE[k]);
  }, 900);
}
// A gull from one of the other games. It waits until nobody is busy.
let gulls = 0;
function letters() {
  if (!prog.first || !mail.waiting('merpal').length || gulls) return;
  gulls = setInterval(() => {
    if (!mail.waiting('merpal').length) return void (clearInterval(gulls), (gulls = 0));
    if (!free1()) return;
    const x = mail.take('merpal');
    if (PALS[x.pal]) {
      if (prog.book[x.pal] > 1) return;
      // as strong as the strongest one she has, so that it neither hides nor carries everybody
      return friend(make(x.pal, Math.max(8, ...prog.team.map((q) => q.lv))));
    }
    if (!ITEMS[x.item]) return;
    prog.items[x.item] = (prog.items[x.item] || 0) + 1;
    keep();
    audio.shimmer();
    show(
      panel(
        'small',
        h('div', { class: 'mp-shine' }, snackEl(x.item, 120)),
        h('h1', {}, ITEMS[x.item].name),
        h('p', {}, 'A gull has brought it from your ship.'),
        h('p', {}, ITEMS[x.item].say),
        h('div', { class: 'row mid' }, first(btn('Thank you!', hide))),
      ),
      { esc: hide },
    );
  }, 1200);
}
// The storm is over, and there is mail.
const news = () => st.flags.has('tempest') && prog.told.includes('tempestwon') && soon('letter');
// She is somewhere new.
function arrive(quiet) {
  const a = area();
  wilds.clear();
  goal = null;
  if (!prog.been.includes(pos.a)) {
    prog.been.push(pos.a);
    keep();
  }
  if (a.scene) soon(`at_${a.scene}`);
  if (pos.a === 'camp') news();
  letters();
  music.at(a.song);
  placeName.textContent = a.name;
  placeName.classList.remove('seen');
  void placeName.offsetWidth;
  placeName.classList.add('seen');
  view.cam = null;
  tail.length = 0;
  if (!quiet) sfx('enter');
  pets = [];
  send(1);
}

/* ---------- talking ---------- */
let lines = null;
const saying = h('div', { id: 'mp-say', hidden: true }),
  placeName = h('div', { id: 'mp-place', 'aria-live': 'polite' });
const words1 = () => ({
  me: me().name,
  pal: prog.team[0] ? nameOf(prog.team[0]) : '',
  rival: PALS[grown(RIVAL[prog.first] || 'nook', st.flags.has('tempest') ? 40 : st.flags.has('roe2') ? 16 : 5)].name,
});
// gaze: what the camera looks at in the meantime.
function talk(list, then, gaze) {
  letGo();
  lines = { list, i: 0, then, gaze };
  send(1);
  line();
}
function line() {
  const [who, text, m] = lines.list[lines.i],
    t = fill(text, words1()),
    k = { roe2: 'roe' }[who] ?? who,
    P0 = PALS[who] ? who : null;
  saying.replaceChildren(
    P0 ? portrait(P0, 108) : k && FOLK[who] && !['voice', 'behind'].includes(who) ? mug(k, 108, m || 'ok') : h('span', { class: 'nobody' }),
    h('div', {}, FOLK[who] || FOLK[k] ? h('b', {}, FOLK[who] || FOLK[k]) : null, h('p', { 'aria-live': 'polite' }, t)),
    arrow(),
    ...(lines.list.length > 2 ? [skipper(() => done())] : []),
  );
  saying.hidden = false;
  audio.speak(
    t,
    { king: 'norman', rime: 'queen', garibaldi: 'pinch', tock: 'norman', flint: 'moss', limpet: 'queen', krill: 'pinch', grubb: 'kevin' }[
      who
    ] || who,
  );
}
function next() {
  if (!lines) return;
  audio.wake();
  if (++lines.i < lines.list.length) return line();
  done();
}
function done() {
  if (!lines) return;
  const f = lines.then;
  lines = null;
  saying.hidden = true;
  audio.hush();
  f?.();
  send(1);
}

onward(() => next(), { once: false, wait: 0, when: () => !!lines && ov.hidden });

/* ---------- fights ---------- */
const fight = new Fight({
  view,
  host: stage,
  seat,
  send: (picks, n) => up({ t: 'pick', id: fight.id, n, picks }),
  items: () => prog.items,
  spent: (k) => {
    prog.items[k] = Math.max(0, (prog.items[k] || 0) - 1);
    keep();
  },
  note: (t) => toast(t, 2400),
  sheet: (k) =>
    show(
      h(
        'div',
        { class: 'panelwrap' },
        h(
          'div',
          { class: 'panel mp-book mp-sheet', role: 'dialog' },
          h('div', { class: 'mp-body' }, k),
          h('div', { class: 'row mid' }, first(btn('Back to the fight', hide))),
        ),
      ),
      { cls: 'mp-ov', esc: hide },
    ),
  over: (B) => over(B),
});
let source = '',
  again1 = 0;
function enter(m) {
  hide();
  closeDeal();
  goal = null;
  m.night = st.night;
  source = m.src;
  again1 = m.again;
  const src = m.src === 'tempest' ? 'tempestra' : m.src,
    S = SCENES[src],
    P1 = PIRATES[m.src],
    go = () => {
      busy = 1;
      const boss = m.src === 'tempest' || P1?.song || P1?.boss;
      music.at(boss ? P1?.song || 'mpcaptain' : m.B.kind === 'pirate' ? 'mppirates' : 'mpfight');
      game.classList.add('fighting');
      for (const u of [...m.B.field[0], ...m.B.field[1]]) if (u.owner < 0) note(prog, u.k, 1);
      fight.begin(m);
    };
  busy = 1;
  if (m.B.kind === 'pirate') sfx('honk');
  letGo();
  if (m.back) {
    sfx('enter');
    return go();
  }
  if (S && !again1 && m.B.round === 0 && !prog.told.includes(src)) {
    prog.told.push(src);
    keep();
    return talk(S, go);
  }
  if (P1 && TAUNT[P1.look] && m.B.round === 0 && (!S || again1)) return talk([[P1.look, ...TAUNT[P1.look].slice(0, 1)]].flatMap(split), go);
  sfx('enter');
  go();
}
// The twins take turns.
const split = ([who, text]) =>
  String(text)
    .split(' / ')
    .map((t) => [who, t]);
const later = [];
const step1 = () => {
  const f = later.shift();
  if (f) return f();
  hide();
  busy = 0;
  team();
  send(1);
  if (st.flags.has('roe1') || !prog.first) return;
};
// Whatever somebody's trick was, she knows it the next time.
const remember = (id) => !prog.told.includes(`trick:${id}`) && prog.told.push(`trick:${id}`);
function over(B) {
  for (const k of B.seen) note(prog, k, 1);
  const src = source,
    won = B.over === 'won',
    out = () => {
      prog.fight = null;
      fight.stop();
      game.classList.remove('fighting');
      music.at(area().song);
    },
    mine = B.crew.find((c) => c.seat === seat());
  if (B.kind === 'duel') {
    const w = B.crew.find((c) => c.side === (won ? 0 : 1));
    out();
    mine && w === mine ? audio.fanfare() : audio.done();
    if (w === mine) {
      prog.duels = (prog.duels || 0) + 1;
      count1('merduels', prog.duels);
    }
    later.push(() =>
      show(
        panel(
          'small',
          h('h1', {}, `${w.name} wins!`),
          h(
            'div',
            { class: 'seats' },
            B.crew.map((c) =>
              h(
                'figure',
                {},
                h('span', {}, face(P.link?.crew.find((q) => q.seat === c.seat)?.look || me().look)),
                h('figcaption', {}, c.name),
              ),
            ),
          ),
          h('div', { class: 'row mid' }, first(btn('Good fight', step1))),
        ),
        { esc: step1 },
      ),
    );
    return step1();
  }
  if (B.over === 'fled') {
    out();
    return step1();
  }
  for (const c of B.combos || []) if (!prog.combos.includes(c)) prog.combos.push(c);
  count1('mercombos', prog.combos.length);
  if (!won) {
    if (PIRATES[src]?.trick) remember(src);
    /* even a lost fight teaches something */ const L0 = learned(prog, { ...B, got: [] }, seat()).filter((o) => o.xp >= 1 || o.up);
    for (const o of L0) for (const m of o.learn) later.push(() => learnt(o.p, m));
    keep();
    return void fight.gains(L0, []).then(() => {
      if (B.lose === false) {
        out();
        learnFlag(src);
        later.push(() => talk(SCENES[`${src}won`], step1));
        return step1();
      }
      fade(() => {
        out();
        const B1 = bed(pos.a);
        pos = { a: B1.rest, ...spot(AREAS[B1.rest], ...B1.at, st), f: 1, m: 0 };
        arrive(1);
        talk(
          [
            B1.id > 1
              ? [
                  'roe',
                  pickOf([
                    'I dragged you all the way back here. You are heavy. Have some soup.',
                    'They are strong. So train a bit, have some cake, and come back stronger. That is what I do. Mostly the cake.',
                    'Your pals are awake again. They are already arguing about what to do next time.',
                  ]),
                ]
              : [
                  'limpet',
                  pickOf([
                    'There, there. Everybody had a nap, and now there is soup.',
                    'You are safe, dear. Some fights are like that. A bit of training in the tall grass, and then you try again.',
                    'I found you floating past. Again. Have a cookie.',
                  ]),
                ],
          ],
          step1,
        );
      });
    });
  }
  if (PIRATES[src]?.trick) remember(src);
  const P1 = PIRATES[src],
    got1 = [...B.got.map((g) => make(g.k, g.lv, { odd: g.odd }))];
  if (P1 && !again1) {
    learnFlag(src);
    if (P1.frees) got1.push(make(P1.frees, P1.lv - 1));
  }
  if (src === 'tempest') {
    learnFlag('tempest');
    if (!prog.book.tempestra || prog.book.tempestra < 2) got1.push(make('tempestra', 30));
  }
  if (src === 'nimbuluga') learnFlag('nimbus');
  if (src === 'jukebass') learnFlag('juke');
  const L = learned(prog, B, seat());
  if (P1?.boss || src === 'tempest') for (const o of L) if (o.fought && o.ok) o.p.feats = ['boss'];
  const flags = PIRATES.krill && Object.keys(PIRATES).filter((k) => k !== 'roe1' && prog.flags.includes(k)).length;
  count1('merpirates', flags);
  if (src === 'krill') count1('merkrill', 1);
  if (src === 'tempest') count1('mertempest', 1);
  if (src === 'rime') count1('merrime', 1);
  if (src === 'tock') count1('mertock', 1);
  if (src === 'garibaldi') count1('mergaribaldi', 1);
  if (src === 'king') count1('merking', 1);
  const found = finds(B.kind);
  for (const k of found) prog.items[k] = (prog.items[k] || 0) + 1;
  for (const q of got1) later.push(() => friend(q));
  for (const o of L) for (const m of o.learn) later.push(() => learnt(o.p, m));
  later.push(() => {
    const E = changes(prog, { at: pos.a, night: st.night });
    for (const e of E.reverse()) later.unshift(() => evolve(e.q, e.to));
    step1();
  });
  // What the clock needs.
  if (PIECES[src] && !again1) later.push(() => found1(src));
  if (P1?.tickets && !again1)
    later.push(() => {
      hide();
      audio.done();
      toast(`${P1.tickets} tickets! You have ${tickets(st.flags.has(src) ? st.flags : [...st.flags, src])} now.`, 3600);
      step1();
    });
  const S = SCENES[`${src === 'tempest' ? 'tempestra' : src}won`],
    tail1 = later.splice(0);
  if (!again1 && S && !prog.told.includes(`${src}won`)) {
    prog.told.push(`${src}won`);
    later.push(() => {
      hide();
      talk(S, step1);
    });
    if (src === 'tempest') later.push(() => talk(SCENES.after, step1));
  } else if (P1 && TAUNT[P1.look]?.[1] && (!S || again1))
    later.push(() => {
      hide();
      talk(split([P1.look, TAUNT[P1.look][1]]), step1);
    });
  // First they talk, and then there are presents. Only the first world does it the other way around.
  if (P1 && P1.end !== 'tempest') later.push(...tail1);
  else later.unshift(...tail1);
  if (src === 'king' && !again1) later.push(() => (hide(), talk(SCENES.end, step1)));
  if (P1 && !again1 && ['mopps', 'gristle', 'barry', 'quill'].includes(src))
    later.push(() => {
      hide();
      audio.done();
      const n = ['mopps', 'gristle', 'barry', 'quill'].filter((f) => prog.flags.includes(f)).length;
      toast(n < 3 ? `Pirate badge ${n} of 3` : 'Enough badges for Fort Bilge!', 3600);
      step1();
    });
  keep();
  fight.gains(L, found).then(() => {
    out();
    step1();
  });
}
// One of the three things for the clock.
function found1(k) {
  const c = h('canvas', { width: 420, height: 420, style: 'width:210px;height:210px' }),
    g = c.getContext('2d'),
    n = Object.keys(PIECES).filter((f) => prog.flags.includes(f)).length;
  g.translate(210, k === 'garibaldi' ? 200 : 290);
  PIECE[k](g, 0, 3.2);
  audio.fanfare();
  show(
    panel(
      'small mp-new',
      h('h1', {}, `${PIECES[k].name}!`),
      h('div', { class: 'mp-shine' }, c),
      h('p', {}, PIECES[k].say),
      h('p', { class: 'mp-hint' }, n > 2 ? 'That was the last piece. Back to the clock!' : `${n} of 3 pieces`),
      h('div', { class: 'row mid' }, first(btn('Take it', step1))),
    ),
    { esc: step1 },
  );
}
const pickOf = (l) => l[Math.floor(Math.random() * l.length)];
const curtain = h('div', { id: 'mp-dark' });
function fade(f) {
  curtain.classList.add('on');
  setTimeout(() => {
    f();
    curtain.classList.remove('on');
  }, 700);
}
// Somebody new.
function friend(q) {
  const where = add(prog, q),
    n = had(prog);
  team();
  count1('merpals', n);
  if (q.odd) count1('merodd', 1);
  if (PALS[q.k].rare === 3) count1('merrare', KINDS.filter((k) => PALS[k].rare === 3 && !PALS[k].from && prog.book[k] > 1).length);
  audio.fanfare();
  const inp = h('input', {
      type: 'text',
      class: 'namebox',
      maxlength: String(NICK),
      placeholder: PALS[q.k].name,
      'aria-label': 'Its name',
      autocomplete: 'off',
      spellcheck: 'false',
    }),
    done = () => {
      const t = inp.value
        .replace(/[^\p{L}\p{N} .'!?-]/gu, '')
        .trim()
        .slice(0, NICK);
      if (t && t !== PALS[q.k].name) q.nick = t;
      keep();
      step1();
    };
  inp.onkeydown = (e) => {
    e.stopPropagation();
    if (e.key === 'Enter') done();
  };
  show(
    panel(
      'small mp-new',
      h('h1', {}, 'A new friend!'),
      h('div', { class: 'mp-shine' }, portrait(q.k, 210, { odd: q.odd })),
      h('div', { class: 'mp-name' }, badgeEl(PALS[q.k].t, 32), inp),
      where === 'box' ? h('p', {}, 'Your team is full, so it waits for you at home in the reef.') : h('p', {}, PALS[q.k].about),
      h('div', { class: 'row mid' }, first(btn('Welcome!', done))),
    ),
    { esc: done },
  );
}
// Four moves are all that anybody can remember.
function learnt(p, m) {
  const go = (old) => {
    if (old) {
      p.mv[p.mv.indexOf(old)] = m;
      audio.done();
      keep();
    }
    step1();
  };
  if (p.mv.includes(m)) return step1();
  if (p.mv.length < 4) {
    p.mv.push(m);
    return step1();
  }
  show(
    panel(
      'mp-learn',
      h('div', { class: 'mp-name' }, portrait(p.k, 96, { odd: p.odd }), h('h1', {}, `${nameOf(p)} could learn this`)),
      h('div', { class: 'mp-learnt one' }, menus.moveCard(m)),
      h('h2', {}, 'Four is all it can remember. What should it forget?'),
      h(
        'div',
        { class: 'mp-learnt' },
        p.mv.map((x) => menus.moveCard(x, () => go(x))),
      ),
      h(
        'div',
        { class: 'row mid' },
        btn('Nothing, it stays like this', () => go(null), 'go soft'),
      ),
    ),
    { esc: () => go(null) },
  );
}
// It wants to become something else. That is up to her.
function evolve(p, to) {
  const old = nameOf(p),
    c = h('div', { class: 'mp-shine evo' }, portrait(p.k, 230, { odd: p.odd })),
    yes = () => {
      box.replaceChildren();
      c.classList.add('melt');
      audio.shimmer();
      sfx('sky');
      setTimeout(() => {
        const was = p.k,
          r = become(p, to);
        for (const [k, i1] of [
          ['shipwraith', 'cursed'],
          ['krakone', 'cone'],
          ['honeycomber', 'jar'],
          ['bullionaire', 'nugget'],
        ])
          if (to === k) prog.items[i1] = Math.max(0, prog.items[i1] - 1);
        note(prog, to, p.odd ? 3 : 2);
        count1('merpals', had(prog));
        prog.evo = (prog.evo || 0) + 1;
        count1('merevo', prog.evo);
        keep();
        c.classList.remove('melt');
        c.classList.add('done');
        c.replaceChildren(portrait(to, 230, { odd: p.odd }));
        audio.fanfare();
        head.textContent = `${old} is ${/^[AEIOU]/.test(PALS[to].name) ? 'an' : 'a'} ${PALS[to].name} now!`;
        for (const m of r.learn.slice(0, 2)) later.unshift(() => learnt(p, m));
        void was;
        box.replaceChildren(h('p', {}, PALS[to].about), first(btn('Wow', step1)));
      }, 1900);
    },
    head = h('h1', {}, `Something is happening to ${old}!`),
    box = h(
      'div',
      { class: 'row mid' },
      first(btn('Let it happen', yes)),
      btn(
        'Not now',
        () => {
          p.no = p.lv;
          keep();
          step1();
        },
        'go soft',
      ),
    );
  show(panel('small mp-new', head, c, box), {});
  audio.shimmer();
}

/* ---------- walking about, and what is there ---------- */
let stick = null;
const held = new Set(),
  letGo = () => {
    stick = null;
    held.clear();
    if (knob) knob.hidden = true;
  },
  tail = [],
  KEYS = {
    ArrowLeft: [-1, 0],
    KeyA: [-1, 0],
    ArrowRight: [1, 0],
    KeyD: [1, 0],
    ArrowUp: [0, -1],
    KeyW: [0, -1],
    ArrowDown: [0, 1],
    KeyS: [0, 1],
  };
// Everything that she could do something with right here.
const HOW = {
  folk: ['Talk', 158],
  sign: ['Read', 100],
  crate: ['Look', 130],
  chest: ['Open', 84],
  lost: ['Open', 90],
  home: ['Reef', 156],
  camp: ['Tent', 0],
  tide: ['Turn', 128],
  conch: ['Blow', 90],
  gate: ['Look', 128],
  floor: ['Dance', 100],
  mimic: ['Open', 90],
  tempestra: ['Challenge', 230],
  tent: ['Tent', 150],
  fire: ['Light', 168],
  valve: ['Turn', 128],
  ticket: ['Take', 80],
  frozen: ['Look', 160],
  nest: ['Look', 84],
};
function nearest() {
  let best = null,
    bd = 9;
  const s1 = { ...st, first: prog.first };
  for (const q of area().things) {
    const H = HOW[q.t] || (q.t === 'pirate' ? HOW.folk : null);
    if (
      !H ||
      !there(q, s1) ||
      (['chest', 'lost'].includes(q.t) && prog.own.includes(q.key)) ||
      (q.t === 'fire' && st.flags.has(q.id)) ||
      (q.t === 'mimic' && (prog.own.includes(q.key) || st.away.includes('mimiclam')))
    )
      continue;
    const r = q.t === 'camp' ? 1.95 : isPirate(q) || q.t === 'tempestra' ? 2 : q.t === 'gate' && q.need ? 1.6 : 1.38,
      d = Math.hypot(q.cx + 0.5 - pos.x, (q.cy + 0.45 - pos.y) * 0.95) - (q.t === 'camp' ? 0.5 : 0);
    if (d < r && d < bd) {
      bd = d;
      best = {
        ...q,
        icon: isPirate(q) && (rematch(q.id, st.flags) || !st.flags.has(q.id)) ? 'Challenge' : q.to && st.flags.has(q.id) ? 'Go in' : H[0],
        h: (q.h || H[1]) * (['grubb', 'ma', 'garibaldi', 'king', 'rime', 'tock'].includes(q.id) ? 1.3 : 1),
        ...(q.id === 'limpet' ? { at: [640, 660] } : q.t === 'camp' ? { at: [815, 560] } : {}),
      };
    }
  }
  if (!best)
    for (const o of folks.values()) {
      if (o.a !== pos.a || o.busy) continue;
      const d = Math.hypot(o.x - pos.x, o.y - pos.y);
      if (d < 1.05 && d < bd) {
        bd = d;
        best = { t: 'mate', seat: o.seat, name: o.name, icon: 'Hello', at: [o.x * 100, o.y * 100 - 158] };
      }
    }
  for (const [id, a, x, y, n] of marks)
    if (a === pos.a && n < 4 && prog.team.length && Math.hypot(x - pos.x, y - pos.y) < 1.7)
      best = { t: 'join', id, icon: 'Join in', at: [x * 100, y * 100 - 130] };
  return best;
}
let close1 = null;
function act() {
  const q = close1;
  if (!q || !free1()) return;
  audio.wake();
  goal = null;
  pos.m = 0;
  if (q.t === 'join') return up({ t: 'do', do: 'join', id: q.id });
  if (q.t === 'mate') return meet(q);
  if (q.cx + 0.5 < pos.x - 0.2) pos.f = -1;
  else if (q.cx + 0.5 > pos.x + 0.2) pos.f = 1;
  const go = (o) => up({ t: 'do', key: q.key, ...o });
  switch (q.t) {
    case 'tempestra':
      return challenge(q, go);
    case 'pirate':
    case 'folk': {
      const id = q.id,
        look = PIRATES[id]?.look || id;
      if (isPirate(q)) {
        if (rematch(id, st.flags) || !st.flags.has(id)) return challenge(q, go);
        const C1 = CHAT[id]?.find((c) => !c.if || st.flags.has(c.if));
        return talk(C1 ? [[look, pickOf(C1.say)]] : split([look, TAUNT[look]?.[1] || '...']));
      }
      const C1 = (CHAT[id] || []).find((c) => !c.if || st.flags.has(c.if));
      if (!C1) return;
      const n = (chatted[id] = ((chatted[id] ?? -1) + 1) % C1.say.length);
      return talk([[id === 'roe4' ? 'roe' : id, C1.say[n]]]);
    }
    case 'sign':
      return talk([['', q.say]]);
    case 'crate':
      return choose(q.k);
    case 'chest': {
      if (q.item === undefined) return;
      prog.own.push(q.key);
      prog.items[q.item] = (prog.items[q.item] || 0) + q.n;
      keep();
      sfx('chest');
      view.puff(q.cx + 0.5, q.cy + 0.3, '#ffe45e', 10);
      const I = ITEMS[q.item];
      return toast(
        `${q.n > 1 ? `${q.n} × ` : ''}${I.name}. ${I.say}`,
        4600,
        q.item === 'cursed' ? portrait('dubloom', 34, { dark: 1 }) : snackEl(q.item, 34),
      );
    }
    case 'lost': {
      prog.own.push(q.key);
      const k = FIRST.filter((f) => f !== prog.first)[q.n];
      sfx('smash');
      later.push(() => friend(make(k, q.n ? 21 : 9)));
      busy = 1;
      return step1();
    }
    case 'home':
      return menus.open('team');
    case 'camp':
    case 'tent':
      return camp();
    case 'frozen':
      return talk([['', FROZEN[(q.cx + q.cy) % FROZEN.length]]]);
    case 'fire': {
      if (!st.flags.has(q.guard)) return talk([[q.guard, TAUNT[q.guard][0].split(' / ')[0]]]);
      const p = prog.team.find((x) => ['spark', 'glow'].includes(PALS[x.k].t));
      if (!p) return talk([['', 'A big lantern, and it is ice cold. Somebody who sparks or glows could light it.']]);
      toast(`${nameOf(p)} lights the big lantern.`, 3600, portrait(p.k, 40, { odd: p.odd }));
      return go({ has: [PALS[p.k].t] });
    }
    case 'nest': {
      const has = [...new Set(prog.team.map((x) => PALS[x.k].t))];
      if (['spark', 'glow', 'current'].every((x) => has.includes(x))) return go({ has });
      return talk([['', 'A heap of warm ash. Something in there is snoring, and it does not want to wake up.']]);
    }
    case 'valve':
    case 'ticket':
    case 'tide':
      return go({});
    case 'conch':
      return go({});
    case 'gate': {
      if (q.to && st.flags.has(q.id)) return enterAt(...q.to);
      if (q.tickets && !canOpen(q, st.flags)) return talk([['', `${q.say} You have ${tickets(st.flags)}.`]]);
      if (q.need || q.tickets) return canOpen(q, st.flags) ? go({}) : talk([['', q.say]]);
      const p = prog.team.find((x) => PALS[x.k].t === q.type);
      if (!p) return talk([['', ROCKS[q.type][0]]]);
      toast(`${nameOf(p)} ${ROCKS[q.type][1]}.`, 3600, portrait(p.k, 40, { odd: p.odd }));
      return go({ has: [q.type] });
    }
    case 'floor': {
      pose = { n: 'cheer', until: now() + 2.6 };
      busy = 1;
      sfx('sky');
      return void setTimeout(() => {
        busy = 0;
        if (!st.night) return toast('It would be nicer with music.', 2600);
        send(1);
        go({});
      }, 2600);
    }
    case 'mimic': {
      const L = area().things.filter((x) => x.t === 'mimic');
      if (L[st.seed % L.length].key === q.key) return go({});
      prog.own.push(q.key);
      prog.items.chip++;
      keep();
      sfx('chest');
      return toast(`${ITEMS.chip.name}. ${ITEMS.chip.say}`, 4000, snackEl('chip', 34));
    }
    default:
  }
}
// Nobody has to fight a pirate who is just standing around. She sees what is coming, and then she decides.
function challenge(q, go) {
  const id = q.id || 'tempest',
    P1 = PIRATES[id],
    again = st.flags.has(id),
    L =
      id === 'tempest'
        ? []
        : foesFor(id, Math.max(1, [...folks.values()].filter((o) => o.a === pos.a).length + 1), prog.first, again, [prog.team]),
    lv = (l) => {
      const a = l.map((p) => p.lv),
        x = Math.min(...a),
        y = Math.max(...a);
      return x === y ? `level ${x}` : `level ${x} to ${y}`;
    },
    foes = id === 'tempest' ? null : L,
    mine = prog.team,
    hard = foes && Math.max(...foes.map((p) => p.lv)) > Math.max(...mine.map((p) => p.lv)) + 1;
  show(
    panel(
      'small mp-new',
      h(
        'div',
        { class: 'mp-chal' },
        id === 'tempest' ? portrait('tempestra', 150) : mug(P1.look, 150, 'cross'),
        h(
          'div',
          {},
          h('h1', {}, id === 'tempest' ? '???' : P1.name),
          h('p', {}, foes ? `${foes.length} ${foes.length === 1 ? 'pal' : 'pals'}, ${lv(foes)}` : 'Enormous. Upset. Very wet.'),
          h('p', {}, `Your team: ${lv(mine)}`),
          hard ? h('p', { class: 'mp-hint' }, 'This will be hard. It might be good to train a bit first.') : null,
          P1?.trick && prog.told.includes(`trick:${id}`) ? h('p', { class: 'mp-hint' }, `You remember: ${RULES[P1.trick]}`) : null,
        ),
      ),
      h(
        'div',
        { class: 'ways mp-ways' },
        btn(id === 'tempest' ? 'Go closer' : 'Fight!', () => {
          hide();
          go({ do: again ? 'again' : 'battle' });
        }),
        first(btn('Not yet', hide, 'go soft')),
      ),
    ),
    { esc: hide },
  );
}
const chatted = {};
// One of three. She sees what it is like before she takes it.
function choose(k) {
  const p = make(k, 5),
    s = stats(p);
  void s;
  busy = 1;
  const back = () => {
    busy = 0;
    hide();
  };
  show(
    panel(
      'small mp-new',
      h('div', { class: 'mp-shine' }, portrait(k, 210)),
      h('div', { class: 'mp-name' }, badgeEl(PALS[k].t, 34), h('h1', {}, PALS[k].name)),
      h('p', {}, PALS[k].about),
      h(
        'p',
        { class: 'mp-hint' },
        {
          fizzle: 'Very fast, and hits hard. Does not like being hit.',
          swizzle: 'Good at a bit of everything, and looks after others.',
          nook: 'Slow, but very hard to knock over.',
        }[k],
      ),
      h(
        'div',
        { class: 'row mid' },
        first(
          btn('Come with me!', () => {
            prog.first = k;
            later.push(
              () => friend(p),
              () => {
                hide();
                up({ t: 'team', team: prog.team, first: prog.first });
                busy = 0;
                send(1);
                if (hosting() || !st.flags.has('roe1')) up({ t: 'do', do: 'start' });
                if (P.size > 1 && !st.flags.has('roe1')) toast('Now everybody needs one.', 3000);
                step1();
              },
            );
            step1();
          }),
        ),
        btn('Let me look again', back, 'go soft'),
      ),
    ),
    { esc: back },
  );
}
function camp() {
  const back = () => hide();
  show(
    panel(
      'small',
      h('h1', {}, 'The tent'),
      h(
        'div',
        { class: 'ways' },
        first(
          btn(st.night ? 'Sleep until morning' : 'Sleep until it is dark', () => {
            hide();
            fade(() => up({ t: 'do', do: 'sleep' }));
          }),
        ),
        prog.been.length > 1
          ? btn(
              'Ride a current',
              () =>
                menus.travel((a) => {
                  hide();
                  fade(() => {
                    const x =
                        AREAS[a].things.find((q) => q.t === 'exit' && !q.mirror && q.to !== 'ship' && q.to !== 'eye') ||
                        AREAS[a].things.find((q) => q.t === 'exit'),
                      c = AREAS[a],
                      dx = x.cx === 0 ? 1.2 : x.cx >= c.w - 1 ? -1.2 : 0,
                      dy = dx ? 0 : x.cy === 0 ? 1.2 : -1.2;
                    const T = AREAS[a].things.find((q) => q.t === 'tent');
                    if (a === 'camp') pos = { a, x: 10.5, y: 9.5, f: 1, m: 0 };
                    else if (T) pos = { a, ...spot(c, T.cx + 1.5, T.cy + 0.9, st), f: 1, m: 0 };
                    else pos = { a, ...spot(c, x.cx + 0.5 + dx, x.cy + 0.5 + dy, st), f: 1, m: 0 };
                    arrive();
                  });
                }),
              'go soft',
            )
          : null,
      ),
      btn('Back', back, 'linkish'),
    ),
    { esc: back },
  );
}

/* ---------- each other ---------- */
function meet(q) {
  const back = () => hide();
  show(
    panel(
      'small',
      h('h1', {}, q.name),
      h(
        'div',
        { class: 'ways' },
        first(
          btn('Trade', () => {
            hide();
            up({ t: 'ask', to: q.seat, k: 'trade' });
            toast(`Asking ${q.name}...`, 2400);
          }),
        ),
        btn(
          'Friendly battle',
          () => {
            hide();
            up({ t: 'ask', to: q.seat, k: 'duel' });
            toast(`Asking ${q.name}...`, 2400);
          },
          'go soft',
        ),
      ),
      btn('Back', back, 'linkish'),
    ),
    { esc: back },
  );
}
function asked(m) {
  if (!free1() || !prog.team.length) return up({ t: 'nope', to: m.from });
  audio.done();
  const no = () => {
    hide();
    up({ t: 'nope', to: m.from });
  };
  show(
    panel(
      'small',
      h('h1', {}, m.k === 'duel' ? `${m.name} wants a friendly battle` : `${m.name} wants to trade`),
      h(
        'div',
        { class: 'row mid' },
        first(
          btn('Sure!', () => {
            hide();
            up({ t: 'yes', to: m.from, k: m.k });
          }),
        ),
        btn('Not now', no, 'go soft'),
      ),
    ),
    { esc: no },
  );
}
let trading = false;
const closeDeal = () => {
  if (trading) {
    trading = false;
    up({ t: 'nodeal' });
  }
};
function trade(d) {
  if (!d) {
    if (trading) {
      trading = false;
      hide();
    }
    return;
  }
  trading = true;
  const s = seat(),
    o = d.a === s ? d.b : d.a,
    mine = d.off[s],
    his = d.off[o],
    who = P.link?.crew.find((c) => c.seat === o),
    all1 = [...prog.team, ...prog.box],
    box = (p, look) =>
      h(
        'div',
        { class: `mp-offer${d.ok[look === 'me' ? s : o] ? ' ok' : ''}` },
        h('span', { class: 'fc' }, face(look === 'me' ? me().look : who?.look || {})),
        p
          ? [portrait(p.k, 128, { odd: p.odd }), h('b', {}, nameOf(p)), h('span', { class: 'lv' }, String(p.lv))]
          : h('span', { class: 'q' }, '?'),
      ),
    no = () => {
      trading = false;
      hide();
      up({ t: 'nodeal' });
    };
  show(
    panel(
      'wide mp-trade',
      h('div', { class: 'mp-offers' }, box(mine, 'me'), iconEl('trade', 60), box(his, 'you')),
      h(
        'div',
        { class: 'mp-reef' },
        all1.map((p) =>
          h(
            'button',
            {
              type: 'button',
              class: `mp-mini${mine?.id === p.id ? ' on' : ''}`,
              title: nameOf(p),
              'aria-label': nameOf(p),
              onclick: () => {
                audio.pluck();
                up({ t: 'off', pal: p });
              },
            },
            portrait(p.k, 62, { odd: p.odd }),
            h('span', { class: 'lv' }, String(p.lv)),
          ),
        ),
      ),
      h(
        'div',
        { class: 'row mid' },
        h(
          'button',
          {
            type: 'button',
            class: 'go',
            disabled: !mine || !his || !!d.ok[s],
            onclick: () => {
              audio.wake();
              up({ t: 'deal' });
            },
          },
          'Deal!',
        ),
        btn('Never mind', no, 'go soft'),
      ),
    ),
    { esc: no },
  );
}
function swapped(m) {
  trading = false;
  const q = clean(m.pal),
    i = prog.team.findIndex((p) => p.id === m.give),
    j = prog.box.findIndex((p) => p.id === m.give);
  if (!q || (i < 0 && j < 0)) return hide();
  if (i >= 0) prog.team[i] = q;
  else prog.box[j] = q;
  note(prog, q.k, q.odd ? 3 : 2);
  prog.trades = (prog.trades || 0) + 1;
  count1('mertrades', prog.trades);
  count1('merpals', had(prog));
  team();
  audio.fanfare();
  show(
    panel(
      'small mp-new',
      h('h1', {}, `Hello, ${nameOf(q)}!`),
      h('div', { class: 'mp-shine' }, portrait(q.k, 210, { odd: q.odd })),
      h('div', { class: 'row mid' }, first(btn('Welcome!', () => hide()))),
    ),
    { esc: hide },
  );
}

/* ---------- on the screen all the time ---------- */
const actBtn = h('button', { type: 'button', id: 'mp-act', hidden: true, 'aria-label': 'Do it', onclick: () => act() }),
  palBtn = h('button', {
    type: 'button',
    id: 'mp-pals',
    'aria-label': 'My pals',
    onclick: () => {
      audio.wake();
      if (free1()) menus.open();
    },
  }),
  knob0 = (palBtn.hidden = true),
  knob = h('div', { id: 'mp-stick', hidden: true }, h('i'));
stage.append(placeName, P.button, palBtn, actBtn, knob, saying, curtain);
const menus = new Menus({
  prog: () => prog,
  show: (n, o) => show(n, { cls: 'mp-ov', ...o }),
  close: () => hide(),
  changed: () => {
    team();
    lead();
  },
  // A slice of cake, and whatever comes of it.
  cake: (p) => {
    if (!(prog.items.cake > 0) || p.lv >= TOP || busy) return;
    prog.items.cake--;
    const r = treat(p);
    keep();
    audio.fanfare();
    const E = changes(prog, { at: pos.a, night: st.night }).filter((e) => e.q === p);
    // Its page shows the new level, unless there is something bigger to look at first.
    if (!r.learn.length && !E.length) return menus.one(p);
    busy = 1;
    for (const m of r.learn) later.push(() => learnt(p, m));
    for (const e of E) later.push(() => evolve(e.q, e.to));
    later.push(() => {
      busy = 0;
      team();
      menus.one(p);
    });
    step1();
  },
  where: () => [
    { a: pos.a, face: () => face(me().look) },
    ...[...folks.values()].map((o) => ({ a: o.a, face: () => face(P.link?.crew.find((c) => c.seat === o.seat)?.look || {}) })),
  ],
});
let leadKey = '',
  actKey = '';
function lead() {
  const p = prog.team[0],
    k = p ? `${p.k}${p.odd}` : '';
  if (k === leadKey) return;
  leadKey = k;
  palBtn.replaceChildren(...(p ? [portrait(p.k, 46, { odd: p.odd }), h('span', {}, 'Pals')] : []));
  palBtn.hidden = !p;
}
async function dress() {
  const L = (P.link?.crew.length ? P.link.crew : [{ ...me(), seat: 0 }]).map((c) =>
    c.seat === seat() ? { seat: c.seat, look: me().look } : { seat: c.seat, look: c.look },
  );
  view.size();
  await view.crew
    .dress(
      L.filter((c) => c.look),
      view.k * 1.06,
    )
    .catch(() => {});
}
let sized = 0;
addEventListener('resize', () => {
  view.size();
  if (fight.on) fight.layout();
  clearTimeout(sized);
  sized = setTimeout(dress, 250);
});

/* ---------- keys, fingers, controllers ---------- */
addEventListener('keydown', (e) => {
  P.link?.unblock();
  if (e.target.closest?.('input') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === 'Escape') {
    if (!ov.hidden) return menu.esc?.();
    if (fight.on) return void fight.key(e);
    if (free1()) pause();
    return;
  }
  if (lines && ov.hidden) return;
  if (!ov.hidden) return;
  if (fight.on) {
    if (!e.repeat && fight.key(e)) e.preventDefault();
    return;
  }
  if (mode !== 'play') return;
  if (KEYS[e.code]) {
    e.preventDefault();
    held.add(e.code);
    goal = null;
    audio.wake();
    return;
  }
  if (e.repeat) return;
  if (['Space', 'Enter', 'KeyE', 'KeyX', 'KeyZ'].includes(e.code)) {
    e.preventDefault();
    if (e.target.closest?.('button')) e.target.blur?.();
    act();
  }
  if (['KeyB', 'KeyP', 'Tab'].includes(e.code) && free1()) {
    e.preventDefault();
    menus.open();
  }
  if (e.code === 'KeyM' && free1()) menus.open('map');
});
addEventListener('keyup', (e) => held.delete(e.code));
addEventListener('blur', letGo);
// A finger anywhere is a stick. A tap goes there, and does whatever there is to do.
cv.addEventListener('pointerdown', (e) => {
  P.link?.unblock();
  audio.wake();
  if (lines) return;
  if (fight.on) return fight.tap(e.clientX, e.clientY);
  if (!free1() || stick) return;
  e.preventDefault();
  cv.setPointerCapture?.(e.pointerId);
  stick = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: 0, y: 0, t: now(), on: false, touch: e.pointerType !== 'mouse' };
});
cv.addEventListener('pointermove', (e) => {
  if (!stick || e.pointerId !== stick.id) return;
  let x = e.clientX - stick.x0,
    y = e.clientY - stick.y0;
  const d = Math.hypot(x, y);
  if (!stick.on && d < 12) return;
  if (!stick.on) {
    stick.on = true;
    goal = null;
    if (stick.touch) {
      knob.hidden = false;
      const r = stage.getBoundingClientRect();
      knob.style.translate = `${stick.x0 - r.left}px ${stick.y0 - r.top}px`;
    }
  }
  if (d > 62) {
    stick.x0 += x * (1 - 62 / d);
    stick.y0 += y * (1 - 62 / d);
    x *= 62 / d;
    y *= 62 / d;
  }
  stick.x = x / 62;
  stick.y = y / 62;
  knob.firstChild.style.translate = `${x * 0.62}px ${y * 0.62}px`;
});
for (const n of ['pointerup', 'pointercancel'])
  cv.addEventListener(n, (e) => {
    if (!stick || e.pointerId !== stick.id) return;
    const s = stick;
    stick = null;
    knob.hidden = true;
    if (s.on || n !== 'pointerup' || !free1()) return;
    const [x, y] = view.toWorld(e.clientX, e.clientY);
    tapAt(x, y);
  });
function tapAt(x, y) {
  if (close1) {
    const at1 = close1.at ? [close1.at[0] / 100, close1.at[1] / 100 + 0.8] : [close1.cx + 0.5, close1.cy + 0.3];
    if (Math.hypot(at1[0] - x, at1[1] - y) < 1.25) return act();
  }
  goal = path(x, y);
}
// The way there, square by square. If she cannot get there, then to wherever is nearest.
function path(x, y) {
  const a = area(),
    sx = Math.floor(pos.x),
    sy = Math.floor(pos.y),
    tx = Math.floor(x),
    ty = Math.floor(y),
    prev = new Map([[`${sx},${sy}`, null]]),
    Q = [[sx, sy]];
  let best = [sx, sy],
    bd = Math.hypot(sx + 0.5 - x, sy + 0.5 - y);
  for (let i = 0; i < Q.length && i < 900; i++) {
    const [cx, cy] = Q[i],
      d = Math.hypot(cx + 0.5 - x, cy + 0.5 - y);
    if (d < bd) {
      bd = d;
      best = [cx, cy];
    }
    if (cx === tx && cy === ty) break;
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const k = `${cx + dx},${cy + dy}`;
      if (prev.has(k) || !free(a, cx + dx + 0.5, cy + dy + 0.5, { ...st, first: prog.first })) continue;
      prev.set(k, [cx, cy]);
      Q.push([cx + dx, cy + dy]);
    }
  }
  const out = [];
  for (let c = best; c; c = prev.get(`${c[0]},${c[1]}`)) out.unshift({ x: c[0] + 0.5, y: c[1] + 0.5 });
  out.shift();
  if (free(a, x, y, { ...st, first: prog.first }) && best[0] === tx && best[1] === ty) out.push({ x, y });
  return out.length ? { way: out, t: now() } : null;
}
let padA = 0;
function input() {
  let x = 0,
    y = 0;
  for (const c of held)
    if (KEYS[c]) {
      x += KEYS[c][0];
      y += KEYS[c][1];
    }
  if (stick?.on) {
    x = stick.x;
    y = stick.y;
    if (Math.hypot(x, y) < 0.18) x = y = 0;
  }
  for (const g of navigator.getGamepads?.() || []) {
    if (!g?.connected) continue;
    const b = (i) => (g.buttons[i]?.pressed ? 1 : 0),
      gx = (Math.abs(g.axes[0]) > 0.3 ? g.axes[0] : 0) + b(15) - b(14),
      gy = (Math.abs(g.axes[1]) > 0.3 ? g.axes[1] : 0) + b(13) - b(12);
    if (gx || gy) {
      x = gx;
      y = gy;
      goal = null;
    }
    const A = b(0) || b(1) || b(9);
    if (A && !padA) {
      if (lines) next();
      else if (b(9)) free1() && pause();
      else if (!ov.hidden) document.activeElement?.closest?.('#overlay') && document.activeElement.click();
      else act();
    }
    padA = A;
  }
  const n = Math.hypot(x, y);
  return n > 1 ? [x / n, y / n] : [x, y];
}

/* ---------- the clock ---------- */
let last = 0,
  sent = 0,
  told = '',
  stepT = 0,
  said = 0;
function send(force) {
  if (mode !== 'play') return;
  const p = prog.team[0],
    m = {
      t: 'p',
      a: pos.a,
      x: +pos.x.toFixed(2),
      y: +pos.y.toFixed(2),
      f: pos.f,
      m: pos.m,
      b: free1() ? 0 : 1,
      d: pose ? 1 : 0,
      k: p?.k || '',
      o: p?.odd || 0,
    },
    key = JSON.stringify(m),
    t = now();
  if (!force && (t - sent < 0.09 || (key === told && t - said < 1.5))) return;
  sent = t;
  if (key !== told) said = t;
  told = key;
  said = t;
  if (hosting()) {
    if (!W) return;
    const w = W.who.get(0);
    if (w) {
      W.at(0, m);
    }
  } else P.link?.send(m);
}
{
  const old = handle;
  void old;
}
function beat() {
  if ((mode !== 'play' && !(W?.who.size > 0)) || !W || !hosting()) return;
  // Nobody is looking, and nobody else is here: then the world waits.
  if (document.hidden && W.who.size < 2) return void (stepT = 0);
  const t = now(),
    dt = Math.min(0.5, t - (stepT || t));
  stepT = t;
  if (dt <= 0) return;
  W.step(dt);
  drain();
  const pp = [...W.who.values()].map((p) => [
    p.seat,
    p.area,
    p.x,
    p.y,
    p.f || 1,
    p.m || 0,
    p.busy || p.fight ? 1 : 0,
    p.lead || p.team[0]?.k || '',
    p.odd || 0,
  ]);
  for (const p of W.who.values()) {
    const m = { t: 's', l: W.snap(p.area), p: pp };
    if (!p.seat) got(m);
    else P.link?.to(p.seat, m);
  }
}
setInterval(beat, 100);
let glide = null;
function move(dt) {
  const s1 = { ...st, first: prog.first },
    a = area();
  pos.m = 0;
  if (!free1()) {
    return;
  }
  let [x, y] = input();
  // On the ice, she cannot steer. She slides until something stops her.
  if (icy(a, pos)) {
    if (!glide) {
      if (!x && !y && goal) {
        const g = goal.way.at(-1);
        x = g.x - pos.x;
        y = g.y - pos.y;
      }
      goal = null;
      if (Math.hypot(x, y) < 0.2) return void (idle += dt);
      glide = Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)];
    }
    const x0 = pos.x,
      y0 = pos.y,
      on = slide(a, pos, glide, SPEED * 1.75 * dt, s1),
      far = Math.hypot(pos.x - x0, pos.y - y0) > 0.004;
    idle = 0;
    pose = null;
    if (glide[0]) pos.f = glide[0];
    pos.m = far ? 1 : 0;
    if (far && Math.random() < dt * 14) view.puff(pos.x, pos.y + 0.25, '#ffffffcc', 1);
    if (!on) glide = null;
    return;
  }
  glide = null;
  if (x || y) goal = null;
  else if (goal) {
    const g = goal.way[0],
      d = Math.hypot(g.x - pos.x, g.y - pos.y);
    if (d < 0.12) {
      goal.way.shift();
      goal.t = now();
      if (!goal.way.length) goal = null;
    } else {
      x = (g.x - pos.x) / d;
      y = (g.y - pos.y) / d;
      if (now() - goal.t > 1.2) goal = null;
    }
  }
  if (x || y) {
    idle = 0;
    pose = null;
    const v = SPEED * dt,
      c0 = cell(a, Math.floor(pos.x), Math.floor(pos.y)),
      n = walk(a, pos, x * v, y * v, s1);
    if (Math.abs(x) > 0.15) pos.f = x < 0 ? -1 : 1;
    pos.m = n > v * 0.15 ? 1 : 0;
    if (pos.m && Math.random() < dt * 5) view.puff(pos.x, pos.y + 0.25, '#ffffff88', 1);
    if (icy(a, pos)) {
      glide = Math.abs(x) > Math.abs(y) ? [Math.sign(x), 0] : [0, Math.sign(y)];
      goal = null;
      sfx('zip');
    }
    const c = cell(a, Math.floor(pos.x), Math.floor(pos.y)),
      q = a.has[c];
    if (q?.t === 'exit' && c !== c0) leave(q, c, x, y);
  } else idle += dt;
}
let bumped = 0;
function leave(q, c, x, y) {
  const no = !prog.first
    ? 'Pick one of the crates first. You will need a friend out there.'
    : !st.flags.has('roe1') && pos.a === 'camp'
      ? 'Not yet. Something is going on here.'
      : shutBy(pos.a, c, st.flags);
  if (no) {
    pos.x -= Math.sign(x) * 0.5 * Math.abs(x);
    pos.y -= Math.sign(y) * 0.5 * Math.abs(y);
    Object.assign(pos, spot(area(), pos.x, pos.y, st));
    goal = null;
    letGo();
    if (now() - bumped > 2) toast(no, 3600);
    bumped = now();
    return;
  }
  if (q.mirror) {
    const m = area().things.find((o) => o.mirror && o.cx === Math.floor(pos.x) && o.cy === Math.floor(pos.y));
    if (!m) return;
    view.puff(pos.x, pos.y, q.mirror, 10);
    Object.assign(pos, { x: m.x + 0.5, y: m.y + 0.5, tail: null });
    tail.length = 0;
    goal = null;
    letGo();
    view.puff(pos.x, pos.y, q.mirror, 10);
    sfx('sky');
    send(1);
    return up({ t: 'do', do: 'mirror', key: m.key });
  }
  enterAt(q.to, q.x, q.y);
}
function enterAt(to, x, y) {
  pos = { a: to, ...spot(AREAS[to], x + 0.5, y + 0.5, st), f: pos.f, m: 0 };
  arrive();
  stow();
}
// Whoever goes first follows her around.
function follow(o, trail, dt) {
  const L = trail;
  if (!L.length || Math.hypot(L.at(-1).x - o.x, L.at(-1).y - o.y) > 0.12) {
    L.push({ x: o.x, y: o.y });
    if (L.length > 9) L.shift();
  }
  const p = L[0],
    t = (o.tail ||= { x: o.x - o.f * 0.7, y: o.y }),
    d = Math.hypot(o.x - t.x, o.y - t.y);
  if (d > 4) {
    t.x = o.x;
    t.y = o.y;
  }
  if (d > 0.62 + 0.24 * (SIZE[o.lead || prog.team[0]?.k] || 1)) {
    const f = Math.min(1, dt * 7),
      q = L.length > 5 ? p : o;
    if (Math.abs(q.x - t.x) > 0.04) t.f = q.x < t.x ? -1 : 1;
    t.x += (q.x - t.x) * f;
    t.y += (q.y - t.y) * f;
  }
  return t;
}
function frame(ms) {
  const t = ms / 1000,
    dt = Math.min(0.05, t - (last || t));
  if (fight.on && t - (frame.f || 0) < 0.026) return;
  frame.f = t;
  last = t;
  if (document.hidden) return;
  if (!knob.hidden && !(stick?.on && free1())) letGo();
  if (fight.on) {
    if (!ov.hidden && !lines && mode === 'play' && frame.n++ % 3) return;
    return fight.frame(t, dt);
  }
  frame.n = 0;
  if (mode === 'play') move(dt);
  lead();
  send();
  const a = area(),
    list = [],
    mine = {
      seat: seat(),
      me: 1,
      x: pos.x,
      y: pos.y,
      f: pos.f,
      m: pos.m,
      tail: null,
      glows: prog.team[0] && PALS[prog.team[0].k].t === 'glow',
    };
  follow(pos, tail, dt);
  if (prog.team[0]) mine.tail = { ...pos.tail, k: prog.team[0].k, odd: prog.team[0].odd };
  if (pose && pose.until < now()) pose = null;
  mine.pose = pose?.n || (idle > 30 && mode === 'play' && ov.hidden && !lines ? 'dance' : null);
  if (pos.m) {
    pet(mine);
  }
  list.push(mine);
  for (const o of folks.values()) {
    if (o.a !== pos.a) continue;
    const f = Math.min(1, dt * 9);
    if (Math.hypot(o.tx - o.x, o.ty - o.y) > 3) {
      o.x = o.tx;
      o.y = o.ty;
    }
    o.x += (o.tx - o.x) * f;
    o.y += (o.ty - o.y) * f;
    follow(o, o.trail, dt);
    list.push({
      seat: o.seat,
      name: o.name,
      x: o.x,
      y: o.y,
      f: o.f,
      m: o.m,
      busy: o.busy,
      glows: PALS[o.lead]?.t === 'glow',
      tail: o.lead ? { ...o.tail, k: o.lead, odd: o.odd } : null,
    });
  }
  const L = [];
  for (const o of wilds.values()) {
    const f = Math.min(1, dt * 9),
      ox = o.x;
    o.x += (o.tx - o.x) * f;
    o.y += (o.ty - o.y) * f;
    o.mv = Math.abs(o.tx - ox) + Math.abs(o.ty - o.y) > 0.02;
    o.ty2 = o.type;
    L.push({ id: o.id, k: o.k, odd: o.odd, x: o.x, y: o.y, f: o.f, st: o.st, held: o.held, mv: o.mv, ty: o.type || '' });
  }
  swimmers();
  for (const p of pets) {
    p.w -= dt;
    if (p.w < 0) {
      p.gx = p.hx + (Math.random() - 0.5) * 0.7;
      p.gy = p.hy + (Math.random() - 0.5) * 0.3;
      p.w = 2 + Math.random() * 5;
    }
    const dx = p.gx - p.x,
      d = Math.hypot(dx, p.gy - p.y);
    if (d < 0.03) continue;
    p.x += (dx / d) * dt * 0.28;
    p.y += ((p.gy - p.y) / d) * dt * 0.28;
    if (Math.abs(dx) > 0.05) p.f = dx < 0 ? -1 : 1;
  }
  close1 = free1() ? nearest() : null;
  const key = close1?.icon || '';
  if (key !== actKey) {
    actKey = key;
    actBtn.hidden = !key;
    if (key) actBtn.replaceChildren(h('span', {}, key));
  }
  const M = a.things.filter((q) => q.t === 'mimic');
  view.frame(
    {
      a,
      me: pos,
      t,
      folks: list,
      wilds: L,
      flags: st.flags,
      tide: st.tide,
      steam: st.steam,
      night: st.night,
      side: st.side,
      away: st.away,
      first: prog.first,
      own: own(),
      marks: busy ? [] : marks.filter((q) => q[1] === pos.a),
      near: close1,
      gaze: lines?.gaze,
      pets,
      blown: blown && now() - blown.t < 1 ? { key: blown.key, t: t } : null,
      breathing: M.length && !st.away.includes('mimiclam') ? M[st.seed % M.length].key : null,
    },
    dt,
  );
}
const pet = () => {};
let own1 = null,
  ownN = -1;
const own = () => {
  if (prog.own.length !== ownN) {
    ownN = prog.own.length;
    own1 = new Set(prog.own);
  }
  return own1;
};
// Sixty pictures a second only while something is really moving. Whoever stands, talks or reads a page does not need them, and the phone stays cooler.
clock(frame, () => {
  if (document.hidden) return 0;
  if (fight.on) return 60; // it has a pace of its own
  if (mode === 'title') return 30;
  if (!ov.hidden) return 20;
  const moving = pos.m || goal || glide || stick?.on || idle < 1 || [...folks.values()].some((o) => o.a === pos.a && o.m);
  return moving && !lines ? 60 : 30;
});

/* ---------- menus ---------- */
function pause() {
  if (mode !== 'play') return;
  show(
    [
      panel(
        'small',
        h('h1', {}, 'Paused'),
        h(
          'div',
          { class: 'menu' },
          playBtn(hide),
          P.size > 1
            ? btn(
                'Talk to each other',
                () =>
                  P.menu(() => {
                    hide();
                    pause();
                  }),
                'go soft',
              )
            : btn(
                'Play together',
                () =>
                  P.menu(() => {
                    hide();
                    pause();
                  }),
                'go soft',
              ),
        ),
      ),
      ...corners(
        homeward,
        () =>
          settings(() => {
            hide();
            pause();
          }),
        () =>
          show(
            maker({
              heading: 'Change my mermaid',
              needName: true,
              done: () => {
                hide();
                dress();
              },
              back: hide,
            }),
            { esc: hide },
          ),
      ),
    ],
    { esc: hide },
  );
}
function settings(done) {
  show(
    panel(
      '',
      h('h1', {}, 'Settings'),
      sounds(),
      h('h2', {}, 'For parents'),
      h(
        'p',
        {},
        `An adventure with ${KINDS.length} creatures to befriend, alone or for up to four. Nobody gets hurt: tired creatures go home, and a tired team wakes up at the camp. In a party, the story of whoever invited the others is played, and everybody keeps what they find.`,
      ),
      h('h2', {}, 'Keys'),
      h(
        'p',
        {},
        'Arrows or WASD to swim, Space, Enter, E or X to talk and to open things, B or P for the pals, M for the map. In a fight: 1 to 4 for the moves, arrows to choose somebody else, F to make friends, S to swap, R to run away. Or simply tap where you want to go. Controllers work, too.',
      ),
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', done))),
    ),
    { esc: done },
  );
}
$('#menuBtn').onclick = () => {
  audio.wake();
  if (free1()) pause();
};
export const peek = {
  get prog() {
    return prog;
  },
  get W() {
    return W;
  },
  get st() {
    return st;
  },
  get pos() {
    return pos;
  },
  set pos(p) {
    pos = { ...pos, ...p };
  },
  fight,
  view,
  P,
  menus,
  next,
  act,
  get near() {
    return close1;
  },
  get lines() {
    return lines;
  },
  arrive,
  add,
  make,
  evolve,
  learnt,
  later,
  step1,
  got,
  wilds,
  get pets() {
    return pets;
  },
  folks,
  get busy() {
    return busy;
  },
  get mode() {
    return mode;
  },
};
globalThis.__mp = peek;
void knob0;
void theirs;
void tallOf;
void SIZE;
const came = P.begin();
if (!came) {
  title();
  /* the page was gone for a moment: right back to where she was */ if (
    prog.first &&
    save.look &&
    save.name &&
    Date.now() - (prog.live || 0) < 45 * 60000
  )
    enter1();
} else if (came.host) {
  if (save.look && save.name) {
    W = new World(prog);
    got(W.pub());
    if (prog.first) pos = { ...pos, ...prog.at };
    dress();
    enter1();
  } else title();
} else {
  mode = 'title';
  got(new World(prog).pub());
  show(
    panel(
      'small',
      h('h1', {}, 'One moment'),
      h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
      btn(
        'Leave the party',
        () => {
          P.stop(true);
          title();
        },
        'linkish',
      ),
    ),
    { esc: null },
  );
}
