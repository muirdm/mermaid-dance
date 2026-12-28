// The Two of Us. For exactly two: each on her own screen, or side by side at one keyboard. Whoever invited the other one runs it.
import { $, h, btn, panel, first, sounds, playBtn, corners, maker } from '../js/ui.js';
import { save } from '../js/store.js';
import { home } from '../js/boot.js';
import { count1 } from '../js/feats.js';
import { party, face } from '../js/party.js';
import { young, tell } from '../js/young.js';
import { pad, on as thumb, thumbs, touching, lift } from '../action/touch.js';
import * as audio from '../js/audio.js';
import { DT, NONE, T, World } from './sim.js';
import { trim } from './s2.js';
import { WORLDS, ROOMS, build } from './worlds.js';
import { CONTESTS, contest } from './games.js';
import { Host, Guest } from './net.js';
import { Art, icon, WHO } from './draw.js';
import { HOW } from './props.js';
import { STORY, TALK, CAST } from './say.js';
import { paint, helloSize } from './scene.js';
import { sound } from './sound.js';

const ov = $('#overlay'),
  game = $('#game'),
  cv = $('#world'),
  host = $('#stage'),
  art = new Art(cv),
  KEY = 'mermaid-two/v1';
let prog = { v: 1, done: [], tix: [], wins: [], worlds: [], n: 0 };
try {
  prog = { ...prog, ...JSON.parse(localStorage.getItem(KEY)) };
} catch {
  /* the first time */
}
const keep = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(prog));
  } catch {
    /* only for today */
  }
};
const me = () => ({ name: save.name || 'Pearl', look: save.look }),
  SECOND = { name: 'Player 2', look: { hair: 'curly', skin: 4, tail: 'teal', color: 'black' } };
// G: what both of them know. The host makes it. ph: map, scene, room, card (what a contest is about), res (who won). sim: the room itself, on this side.
let G = null,
  sim = null,
  both = false,
  P = null,
  mode = 'title',
  onEsc = null,
  held1 = false,
  ready = new Set(),
  then = null,
  run = 0,
  full = false,
  over = 0,
  shown = 0,
  ink = null,
  stroke = null,
  view = null;

/* ---------- little helpers ---------- */
function toast(t, ms = 3400) {
  const x = $('#toast');
  x.textContent = t;
  x.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (x.hidden = true), ms);
}
function show(node, { cls = '', esc = null } = {}) {
  ov.className = cls;
  ov.replaceChildren(...[].concat(node).filter(Boolean));
  ov.hidden = false;
  onEsc = esc;
  ov.scrollTop = 0;
  lift();
  (ov.querySelector('[data-first]') || ov.querySelector('button'))?.focus({ focusVisible: false, preventScroll: true });
}
function hide() {
  ov.hidden = true;
  ov.replaceChildren();
  onEsc = null;
}
const needMe = (go) =>
  save.look && save.name ? go() : show(maker({ heading: 'Who is playing?', needName: true, done: go, back: title }), { esc: title });
const hosting = () => both || !P.link || P.host,
  mate = () => (both ? SECOND : P.others()[0] || null),
  mateSeat = () => (hosting() ? P.others()[0]?.seat : 0),
  extra = () => !hosting() && P.seat > 1;
// Person 0 is the host, and person 1 is the other one. From room to room they trade places in the picture.
const self = () => (hosting() ? 0 : 1),
  swap = () => (G?.ph === 'room' && !G.c ? ROOMS[G.i].swap : 0),
  people = () => {
    const a = me(),
      b = mate() || SECOND;
    return hosting() ? [a, b] : [b, a];
  },
  seat = () => (both ? -1 : self() ^ swap());
const say = (m) => {
    if (both || !P.link) return;
    if (hosting()) {
      const s = mateSeat();
      if (s) P.link.to(s, m);
    } else P.link.send(m);
  },
  apart = () => !both && P.size < 2;
const icons = (roles, k = 34) =>
  h(
    'span',
    { class: 'tw-icons' },
    roles.map((r, i) => icon(r, k, i)),
  );

/* ---------- the party ---------- */
P = party({
  place: 'two',
  show: (n, o) => show(n, o),
  resume: () => (mode === 'title' ? (P.on ? lobby() : title()) : mode === 'lobby' ? lobby() : (hide(), G && G.ph !== 'room' && take(G))),
  toast,
  playing: () => true,
  dressed: () => dress(),
  came: () => {
    if (!hosting()) return;
    both = false;
    if (P.size > 2) return;
    P.away();
    setTimeout(() => {
      if (G) {
        held1 = false;
        again1();
      } else map();
    }, 0);
  },
  left: () =>
    setTimeout(() => {
      if (!hosting() || both) return;
      if (P.size < 2 && G) hold();
      else if (mode === 'lobby') lobby();
    }, 0),
  crew: () => {
    dress();
    if (mode === 'lobby' && !P.busy()) lobby();
  },
  entered: () => {
    mode = 'lobby';
    P.link.send({ t: 'prog', done: prog.done, tix: prog.tix });
    if (!G) lobby();
  },
  stopped: () => {},
  lost: (bye) => {
    audio.oops();
    G = null;
    clear();
    mode = 'title';
    show(
      panel(
        'small',
        h('h1', {}, bye ? 'The party is over' : 'You lost each other'),
        h('p', {}, bye ? 'See you next time!' : 'As soon as you are connected again, you go on where you were.'),
        h(
          'div',
          { class: 'row mid' },
          first(
            btn('Back to the start', () => {
              if (!bye) P.stop(true);
              title();
            }),
          ),
        ),
      ),
      { esc: title },
    );
  },
  leave: () => title(),
  msg: (from, m) => {
    if (hosting()) {
      if (from !== mateSeat()) return;
      if (m.t === 'i' && sim && m.r === G?.run) return sim.take(m);
      if (m.t === 'prog') {
        prog2(m);
        if (G?.ph === 'map') map();
        else if (G) again1();
        return;
      }
      if (m.t === 'tap') return tapped(1, m);
      if (m.t === 'pick' && G?.ph === 'map') return m.c ? card(String(m.c)) : pick(m.i | 0);
      if (m.t === 'again' && G?.ph === 'room') return G.c ? card(G.c) : room(G.i);
      if (m.t === 'map' && G) return map();
      return;
    }
    if (m.t === 's' && sim && m.r === G?.run) return sim.take(m);
    if (m.t === 'g' && m.G && typeof m.G === 'object') take(m.G);
  },
});
document.body.append(P.slip); // Somebody is back. She gets everything there is to know, and it goes on.
function again1() {
  full = true;
  say({ t: 'g', G });
  if (!ov.hidden && G.ph === 'room') hide();
  else if (G.ph !== 'room') take(G);
}
let theirs = { done: [], tix: [] };
const strings = (l) => (Array.isArray(l) ? l.filter((s) => typeof s === 'string').slice(0, 200) : []),
  prog2 = (m) => (theirs = { done: strings(m.done), tix: strings(m.tix) });

/* ---------- start, and getting together ---------- */
function title() {
  G = null;
  both = false;
  clear();
  mode = 'title';
  view = { at: 'title', on: [], say: [] };
  game.classList.remove('on');
  show(
    [
      h('h1', { class: 'wordmark quest' }, h('span', {}, 'The Two'), h('span', {}, 'of Us')),
      h('p', { class: 'sub' }, 'For exactly two. Nobody can do it alone.'),
      h(
        'div',
        { class: 'row starts' },
        playBtn(() => needMe(together)),
      ),
      ...corners(
        homeward,
        () => settings(title),
        () => show(maker({ heading: 'Change my mermaid', needName: true, done: title, back: title }), { esc: title }),
      ),
    ],
    { cls: 'title tw-title', esc: homeward },
  );
  dress();
}
const homeward = () => {
  if (P.guest) P.stop(true);
  if (P.size > 1) {
    try {
      sessionStorage.setItem('mermaid-from', 'two');
    } catch {
      /* the middle will do */
    }
    return P.travel(null);
  }
  home();
};
const together = () =>
  P.size === 2 && hosting()
    ? map()
    : P.on || P.room
      ? lobby()
      : show(
          panel(
            'small',
            h('h1', {}, 'Who is the other one?'),
            h(
              'div',
              { class: 'ways' },
              first(
                btn('Invite a friend', () => {
                  mode = 'lobby';
                  P.invite();
                }),
              ),
              btn(
                'I have the secret words',
                () => {
                  mode = 'lobby';
                  P.words(title);
                },
                'go soft',
              ),
              matchMedia('(pointer: coarse)').matches
                ? null
                : btn(
                    'Both of us at this computer',
                    () => {
                      both = true;
                      map();
                    },
                    'go soft',
                  ),
            ),
            btn('Back', title, 'linkish'),
          ),
          { esc: title },
        );
function lobby() {
  mode = 'lobby';
  clear();
  const L = P.link?.crew.length ? P.link.crew : [{ ...me(), seat: 0 }];
  show(
    panel(
      'small',
      h('h1', {}, extra() ? 'This one is for two' : P.guest ? 'Here we go' : P.size > 1 ? 'Ready?' : 'Waiting for your friend'),
      h(
        'div',
        { class: 'seats' },
        [0, 1].map((i) =>
          h('figure', { class: L[i] ? '' : 'empty' }, h('span', {}, L[i] ? face(L[i].look) : '+'), h('figcaption', {}, L[i]?.name || '')),
        ),
      ),
      extra()
        ? h('p', { class: 'ctr' }, 'The other two are playing already.')
        : P.size > 1
          ? null
          : h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
      h(
        'div',
        { class: 'row mid' },
        P.host && P.size > 1 ? first(playBtn(map)) : null,
        P.host && P.on && L.length < 2 ? btn('Invite', () => P.menu(lobby), 'go soft') : null,
      ),
      btn(
        P.guest ? 'Leave the party' : 'Stop',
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
const hold = () => {
  held1 = true;
  audio.oops();
  show(
    panel(
      'small',
      h('h1', {}, 'Where did your friend go?'),
      h('p', {}, 'As soon as your friend is back, you go on right here.'),
      h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
      h(
        'div',
        { class: 'row mid' },
        btn(
          'Stop',
          () => {
            held1 = false;
            G = null;
            lobby();
          },
          'go soft',
        ),
      ),
    ),
    { esc: null },
  );
};

/* ---------- what happens next (host) ---------- */
const share = (g) => {
    G = { ...g, n: (G?.n || 0) + 1 };
    say({ t: 'g', G });
    take(G);
  },
  all = (k) => [...new Set([...prog[k], ...theirs[k]])];
const map = () => {
  then = null;
  share({ ph: 'map', done: all('done'), tix: all('tix') });
};
// To a room. Before the first one of a floor, there is a piece of the story.
const pick = (i) => {
    const r = ROOMS[i];
    if (!r || !open(r.world, r.fi, G?.done || all('done'))) return;
    go(i);
  },
  go = (i) => {
    const r = ROOMS[i];
    r.ri ? room(i) : scene(r.world.id, r.fi ? r.floor.id : 'start', () => room(i));
  };
const room = (i) => share({ ph: 'room', i, run: ++run }),
  scene = (w, f, next) => {
    if (!STORY[w]?.[f]) return next();
    then = next;
    share({ ph: 'scene', w, f, k: 0, l: 0 });
  },
  card = (c, next = map) => {
    if (!CONTESTS.some((q) => q.id === c)) return;
    then = next;
    ready = new Set();
    share({ ph: 'card', c });
  };
// Somebody tapped. from: 0 the host, 1 the other one.
function tapped(from, m) {
  if (!G) return;
  if (G.ph === 'scene' && m.k === G.k && m.l === G.l) {
    const S = STORY[G.w][G.f];
    if (m.skip || (G.l + 1 >= S[G.k].say.length && G.k + 1 >= S.length)) {
      const f = then;
      then = null;
      return (f || map)();
    }
    return share(G.l + 1 < S[G.k].say.length ? { ...G, l: G.l + 1 } : { ...G, k: G.k + 1, l: 0 });
  }
  if (G.ph === 'card') {
    ready.add(from);
    if (both || ready.size > 1) share({ ph: 'room', c: G.c, i: 0, run: ++run });
    else {
      say({ t: 'g', G: (G = { ...G, on: [...ready] }) });
      dots();
    }
    return;
  }
  if (G.ph === 'res') {
    if (m.more) return card(G.c, then || map);
    const f = then;
    then = null;
    (f || map)();
  }
}
const tap = (o = {}) => {
  if (!G) return;
  audio.wake();
  const m = { t: 'tap', k: G.k, l: G.l, ...o };
  hosting() ? tapped(0, m) : say(m);
};
const ticketOf = (r) => {
  const L = ROOMS.filter((q) => q.wi === r.wi && q.def.tix),
    k = L.indexOf(r);
  return k < 0 ? null : CONTESTS.filter((c) => c.world === r.wi)[k]?.id;
};
function finished() {
  const w = sim.w,
    S = w.S;
  if (G.c) {
    const x = S.x[G.c];
    return share({ ph: 'res', c: G.c, s: x.s, win: x.win });
  }
  const r = ROOMS[G.i],
    t = S.ticket && ticketOf(r),
    on = () => (r.end ? scene(r.world.id, 'end', map) : go(G2 + 1)),
    G2 = G.i;
  if (t && !all('tix').includes(t)) card(t, on);
  else on();
}

/* ---------- what everybody sees ---------- */
const clear = () => {
  sim = null;
  view = null;
  hud.replaceChildren();
  saying.hidden = true;
  game.classList.remove('drawing', 'on', 'scene');
  how(null);
  hide();
};
const hud = h('div', { id: 'tw-hud' }),
  saying = h('div', { id: 'tw-say', hidden: true }),
  howBox = h('div', { id: 'tw-how', hidden: true });
host.append(hud, saying, howBox);
const open = (w, fi, done) => fi === 0 || w.floors[fi - 1].rooms.every((_, k) => done.includes(`${w.floors[fi - 1].id}:${k + 1}`)),
  whole = (f, done) => f.rooms.every((_, k) => done.includes(`${f.id}:${k + 1}`));
let world1 = null,
  ph0 = '';
function take(g) {
  if (extra()) return lobby();
  if (!g || !['map', 'scene', 'room', 'card', 'res'].includes(g.ph)) return;
  const was = ph0;
  ph0 = g.ph;
  G = g;
  mode = 'play';
  if (g.ph === 'map') {
    clear();
    mode = 'play';
    view = { at: 'rock2', on: [], say: [] };
    return worlds();
  }
  if (g.ph === 'scene') {
    const S = STORY[g.w]?.[g.f];
    if (!S?.[g.k]?.say[g.l]) return;
    if (was !== 'scene' || !saying.childElementCount) {
      clear();
      game.classList.add('scene');
    }
    hide();
    view = S[g.k];
    dress();
    const [who, text, m] = view.say[g.l];
    view = { ...view, on: view.on.map((o) => (o[0] === who && m ? [o[0], o[1], m] : o)), who };
    saying.hidden = false;
    saying.replaceChildren(
      h('b', {}, CAST[who]),
      h('p', { 'aria-live': 'polite' }, text),
      h('i', { class: 'go1', html: '<svg viewBox="0 0 24 24"><path d="M6 4L20 12L6 20Z" fill="currentColor"/></svg>' }),
      h('button', {
        type: 'button',
        class: 'skip1',
        'aria-label': 'Skip the story',
        title: 'Skip the story',
        html: '<svg viewBox="0 0 24 24"><path d="M3 5L12 12L3 19ZM12 5L21 12L12 19Z" fill="currentColor"/></svg>',
        onclick: (e) => {
          e.stopPropagation();
          tap({ skip: 1 });
        },
      }),
    );
    if (young()) tell(text);
    else audio.speak(text, who);
    if (g.f === 'end' && g.k === 0 && g.l === 0 && !prog.worlds.includes(g.w)) {
      prog.worlds.push(g.w);
      keep();
      count1('twoworlds', prog.worlds.length);
    }
    return;
  }
  if (g.ph === 'card') {
    clear();
    mode = 'play';
    const c = CONTESTS.find((q) => q.id === g.c);
    if (!prog.tix.includes(g.c)) {
      prog.tix.push(g.c);
      keep();
      count1('tickets', prog.tix.length);
    }
    view = { room: contest(g.c), theme: c.world };
    art.room(view.room, c.world, 'c');
    view.w = new World(view.room);
    view.w.S.x[g.c].go = 0;
    audio.shimmer();
    show(
      panel(
        'small tw-card',
        h('div', { class: 'tw-tix' }, TIX),
        h('h1', {}, c.name),
        h('p', {}, c.rule),
        h(
          'div',
          { class: 'seats' },
          people().map((q, i) => h('figure', { class: 'w' + i }, h('span', {}, face(q.look)), h('figcaption', {}, q.name))),
        ),
        first(
          playBtn(() => {
            ov.querySelector('.play').disabled = true;
            tap();
          }),
        ),
        btn('Not now', () => (hosting() ? map() : say({ t: 'map' })), 'linkish'),
      ),
      { esc: null },
    );
    dots();
    dress();
    if (young()) tell(`${c.name}! ${c.rule}`);
    return;
  }
  if (g.ph === 'res') {
    const c = CONTESTS.find((q) => q.id === g.c),
      a = people(),
      w = g.win;
    sim = null;
    how(null);
    if (!both && w === self() && !prog.wins.includes(g.c)) {
      prog.wins.push(g.c);
      keep();
      count1('duels', prog.wins.length);
    }
    !both && w === 1 - self() ? audio.done() : audio.fanfare();
    show(
      panel(
        'small tw-card',
        h('h1', {}, w === 2 ? 'A tie!' : `${a[w].name} wins!`),
        h(
          'div',
          { class: 'seats' },
          a.map((q, i) =>
            h(
              'figure',
              { class: 'w' + i },
              h('span', {}, face(q.look)),
              h('figcaption', {}, q.name),
              h('b', { class: 'pts' }, String(g.s[i])),
            ),
          ),
        ),
        h(
          'div',
          { class: 'row mid' },
          first(btn('Go on', () => tap())),
          btn('Again', () => tap({ more: 1 }), 'go soft'),
        ),
      ),
      { esc: null },
    );
    void c;
    return;
  }
  start(g);
}
const dots = () => ov.querySelectorAll('.tw-card .seats figure').forEach((e, i) => e.classList.toggle('ready', !!G?.on?.includes(i)));
// All four worlds. A tap on one shows its floors.
function worlds() {
  const D = G.done,
    next = ROOMS.find((r) => !D.includes(r.id));
  show(
    panel(
      'wide tw-map',
      h('h1', {}, 'Where to?'),
      h(
        'div',
        { class: 'tw-worlds' },
        WORLDS.map((w, i) => {
          const c = h('canvas', { width: 400, height: 225 }),
            full1 = w.floors.every((f) => whole(f, D)),
            b = h(
              'button',
              {
                type: 'button',
                class: `tw-world${next?.wi === i ? ' next' : ''}`,
                onclick: () => {
                  audio.wake();
                  audio.pluck();
                  world1 = i;
                  floors();
                },
              },
              c,
              h('b', {}, w.name),
              full1 ? h('i', { class: 'star1' }, '★') : null,
            );
          if (next?.wi === i) first(b);
          setTimeout(() => paint(c, { ...STORY[w.id].start[0], on: [] }, 1.2));
          return b;
        }),
      ),
      h('div', { class: 'row mid' }, btn('Home', homeward, 'linkish')),
    ),
    { esc: null },
  );
  if (world1 !== null) {
    world1 = null;
  }
}
function floors() {
  const w = WORLDS[world1],
    D = G.done,
    send = (o) => (hosting() ? (o.c ? card(o.c) : pick(o.i)) : say({ t: 'pick', ...o })),
    at1 = (f) => {
      const L = ROOMS.filter((r) => r.floor === f),
        r = L.find((q) => !D.includes(q.id)) || L[0];
      return ROOMS.indexOf(r);
    };
  let now = null;
  show(
    panel(
      'wide tw-map',
      h('h1', {}, w.name),
      h(
        'div',
        { class: 'tw-floors' },
        w.floors.map((f, i) => {
          const o = open(w, i, D),
            done = whole(f, D),
            b = h(
              'button',
              {
                type: 'button',
                class: `tw-floor${done ? ' done' : ''}`,
                disabled: !o,
                onclick: () => {
                  audio.wake();
                  send({ i: at1(f) });
                },
              },
              icons(f.roles, 38),
              h('b', {}, o ? f.name : '?'),
              h(
                'span',
                { class: 'pips' },
                f.rooms.map((_, k) => h('i', { class: D.includes(`${f.id}:${k + 1}`) ? 'on' : '' })),
              ),
            );
          if (o && !done && !now) {
            now = b;
            first(b);
            b.classList.add('next');
          }
          return b;
        }),
      ),
      h(
        'div',
        { class: 'tw-tixrow' },
        CONTESTS.filter((c) => c.world === world1).map((c) => {
          const o = G.tix.includes(c.id);
          return h(
            'button',
            {
              type: 'button',
              class: 'tw-tk',
              disabled: !o,
              onclick: () => {
                audio.wake();
                send({ c: c.id });
              },
            },
            TIX.cloneNode(true),
            h('b', {}, o ? c.name : 'A hidden ticket'),
          );
        }),
      ),
      btn('Back', worlds, 'linkish'),
    ),
    { esc: worlds },
  );
}
const TIX = h('span', {
  class: 'tix',
  html: '<svg viewBox="-26 -18 52 36"><path d="M-22-13H22V-6A6 6 0 0 0 22 6V13H-22V6A6 6 0 0 0-22-6Z" fill="#ffd21f" stroke="#2a1838" stroke-width="3" stroke-linejoin="round"/><path d="M0-9L2.600-3L9-2.500L4 1.500L5.600 8L0 4.500L-5.600 8L-4 1.500L-9-2.500L-2.600-3Z" fill="#fff" stroke="#2a1838" stroke-width="1.500"/></svg>',
});

/* ---------- a room ---------- */
let acc = 0,
  last = 0,
  count = 0;
function start(g) {
  const r = g.c ? null : ROOMS[g.i],
    L = g.c ? contest(g.c) : build(r.id),
    th = g.c ? CONTESTS.find((q) => q.id === g.c).world : r.wi;
  if (sim && sim.run === g.run) {
    hide();
    return;
  }
  clear();
  game.classList.add('on');
  const i = seat();
  sim = both ? { w: new World(L) } : hosting() ? new Host(L, i) : new Guest(L, i);
  sim.run = g.run;
  full = true;
  over = 0;
  count = 0;
  acc = 0;
  ink = stroke = null;
  art.room(L, th, g.c ? 'c' : r.floor.id);
  art.speech = L.boss ? { text: TALK[L.boss.who][0], until: performance.now() / 1000 + 5.5 } : null;
  if (young() && L.boss) tell(TALK[L.boss.who][0]);
  dress();
  const say1 = r && (r.ri === 0 || r.def.boss?.roles || true);
  if (say1) abilities();
  hud.replaceChildren();
  if (r)
    hud.append(
      h(
        'div',
        { class: 'tw-pips', 'aria-label': `${r.floor.name}, room ${r.ri + 1} of ${r.floor.rooms.length}` },
        r.floor.rooms.map((_, k) => h('i', { class: k < r.ri ? 'was' : k === r.ri ? 'now' : '' })),
      ),
    );
}
// What she can do in here. It goes away by itself once she has done it.
const words = (t, k) => {
    const K = touching()
      ? { act: () => icon(k, 26), up: 'Up', down: 'Down', side: 'Left and right', jump: 'Jump' }
      : both
        ? { act: null, up: null, down: null, side: null, jump: null }
        : usedPad
          ? { act: 'X', up: '↑', down: '↓', side: '← →', jump: 'A' }
          : { act: 'X', up: '↑', down: '↓', side: '← →', jump: 'Space' };
    return t.split(/(\{\w+\})/).map((q) => {
      const m = /^\{(\w+)\}$/.exec(q);
      if (!m) return q;
      const v = K[m[1]];
      return typeof v === 'function' ? v() : h('kbd', {}, v);
    });
  },
  TWOKEYS = [
    { act: 'E', up: 'W', down: 'S', side: 'A D', jump: 'Space' },
    { act: '.', up: '↑', down: '↓', side: '← →', jump: '/' },
  ];
let usedPad = false,
  howFor = '';
function abilities() {
  const w = sim?.w;
  if (!w) return;
  if (G.c) {
    game.classList.toggle('noact', !w.L.act);
    return how(null);
  }
  const key = w.S.p.map((p) => p.k).join();
  howFor = key;
  const one = (i, K) => {
    const k = w.S.p[i].k,
      H = HOW[k === 'plain' && [].concat(w.L.sys || []).includes('shadow') ? 'shade' : k];
    if (!H) return null;
    return h(
      'div',
      { class: 'tw-chip', style: `--c:${WHO[i]}` },
      icon(k, 44, i),
      h(
        'p',
        {},
        ...(K
          ? H[1].split(/(\{\w+\})/).map((q) => {
              const m = /^\{(\w+)\}$/.exec(q);
              return m ? h('kbd', {}, K[m[1]]) : q;
            })
          : words(H[1], k)),
      ),
    );
  };
  how(both ? [0, 1].map((q) => one(q ^ swap(), TWOKEYS[q])) : [one(seat())]);
  const b = document.querySelector('#pad .spin');
  if (b && !both) b.replaceChildren(icon(w.S.p[seat()].k, 42, seat()));
  game.classList.toggle('drawing', both ? w.S.p.some((p) => p.k === 'draw') : w.S.p[seat()].k === 'draw');
  game.classList.toggle('noact', !both && ['plain', 'small'].includes(w.S.p[seat()].k) && !w.L.act);
  if (young() && !both)
    tell(
      HOW[w.S.p[seat()].k]?.[1].replace(
        /\{(\w+)\}/g,
        (_, k) => ({ act: 'the button', up: 'up', down: 'down', side: 'left and right', jump: 'jump' })[k],
      ) || '',
    );
}
let howT = 0;
function how(list) {
  clearTimeout(howT);
  if (!list) {
    howBox.hidden = true;
    return;
  }
  howBox.replaceChildren(...list.filter(Boolean));
  howBox.hidden = !howBox.childElementCount;
  howT = setTimeout(
    () => (howBox.hidden = true),
    G?.ph === 'room' && sim?.w.L.g2 ? 16000 : G?.ph === 'room' && ROOMS[G.i]?.ri > 0 ? 7000 : 12000,
  );
}
const bulb = h('button', {
  type: 'button',
  id: 'tw-bulb',
  'aria-label': 'A hint',
  title: 'A hint',
  html: '<svg viewBox="0 0 40 40"><path d="M20 4A12 12 0 0 1 27 25.500V29H13V25.500A12 12 0 0 1 20 4Z" fill="#ffe45e" stroke="#2a1838" stroke-width="2.500" stroke-linejoin="round"/><path d="M14 33H26M16.500 36.500H23.500" stroke="#2a1838" stroke-width="2.800" stroke-linecap="round"/></svg>',
  onclick: () => {
    const t = sim?.w.L.hint;
    if (!t) return;
    audio.wake();
    bulb.classList.remove('new');
    toast(t, 9000);
    if (young()) tell(t);
    else audio.speak(t);
  },
});
// The two of them, dressed the way they are today, in the order of the picture.
async function dress() {
  const a = people(),
    s = swap(),
    L = [a[s], a[1 - s]].map((q) => q.look);
  art.size();
  if (mode === 'title') await art.greet(L, helloSize(cv)).catch(() => {});
  else art.parted();
  await art.looks(L).catch(() => {});
}
addEventListener('resize', () => {
  art.size();
  dress();
});

/* ---------- keys, thumbs, controllers ---------- */
const MAP = {
    ArrowLeft: 'l',
    KeyA: 'l',
    ArrowRight: 'r',
    KeyD: 'r',
    ArrowUp: 'u',
    KeyW: 'u',
    ArrowDown: 'd',
    KeyS: 'd',
    Space: 'jump',
    KeyZ: 'jump',
    KeyX: 'act',
    KeyJ: 'act',
    KeyC: 'act',
    KeyK: 'act',
    KeyE: 'act',
    ShiftLeft: 'act',
    ShiftRight: 'act',
  },
  LEFT = { KeyA: 'l', KeyD: 'r', KeyW: 'u', KeyS: 'd', Space: 'jump', KeyF: 'jump', KeyE: 'act', KeyQ: 'act', KeyG: 'act' },
  RIGHT = {
    ArrowLeft: 'l',
    ArrowRight: 'r',
    ArrowUp: 'u',
    ArrowDown: 'd',
    Slash: 'jump',
    Enter: 'jump',
    NumpadEnter: 'jump',
    Numpad0: 'jump',
    Period: 'act',
    ShiftRight: 'act',
    NumpadDecimal: 'act',
  };
const held = new Set(),
  quick = new Set();
const playing = () => G?.ph === 'room' && sim && ov.hidden;
addEventListener('keydown', (e) => {
  P.link?.unblock();
  if (e.target.closest?.('input')) return;
  if (e.key === 'Escape') {
    if (!ov.hidden) onEsc?.();
    else if (G?.ph === 'room') pause();
    return;
  }
  if (G?.ph === 'scene' && ov.hidden && [' ', 'Enter', 'ArrowRight'].includes(e.key) && !e.repeat) {
    e.preventDefault();
    return tap();
  }
  if (!playing() || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.('button')) e.target.blur?.();
  if (!(MAP[e.code] || LEFT[e.code] || RIGHT[e.code])) return;
  e.preventDefault();
  if (!e.repeat) {
    held.add(e.code);
    quick.add(e.code);
    usedPad = false;
    thumbs(false);
    audio.wake();
  }
});
addEventListener('keyup', (e) => held.delete(e.code));
addEventListener('blur', () => {
  held.clear();
  lift();
});
addEventListener(
  'pointerdown',
  (e) => {
    P.link?.unblock();
    if (e.pointerType === 'touch' && !both) {
      const was = touching();
      thumbs(true);
      if (!was && playing() && !howBox.hidden) abilities();
    }
  },
  true,
);
const keys = (M) => {
    const o = { ...NONE };
    for (const c of held) if (M[c]) o[M[c]] = 1;
    for (const c of quick) if (M[c]) o[M[c]] = 1;
    return o;
  },
  gp = () => [...(navigator.getGamepads?.() || [])].filter((g) => g?.connected),
  read1 = (g) => {
    const b = (i) => (g.buttons[i]?.pressed ? 1 : 0),
      x = g.axes[0] || 0,
      y = g.axes[1] || 0;
    return {
      l: x < -0.35 || b(14) ? 1 : 0,
      r: x > 0.35 || b(15) ? 1 : 0,
      u: y < -0.5 || b(12) ? 1 : 0,
      d: y > 0.5 || b(13) ? 1 : 0,
      jump: b(0),
      act: b(2) || b(1) || b(3) || b(5) || b(7),
      menu: b(9),
    };
  },
  or = (a, b) => {
    for (const k in NONE) if (b[k]) a[k] = 1;
    return a;
  };
let menu = 0,
  robot = null;
function inputs() {
  if (robot && playing()) return robot(sim.w);
  const pads = gp().map(read1),
    go = playing();
  if (pads.some((q) => q.menu)) {
    if (!menu && go) pause();
    menu = 1;
  } else menu = 0;
  let out;
  if (both) {
    out = [keys(LEFT), keys(RIGHT)];
    if (pads.length > 1) {
      or(out[0], pads[0]);
      or(out[1], pads[1]);
    } else if (pads[0]) or(out[1], pads[0]);
    if (swap()) out.reverse();
  } else {
    const o = keys(MAP);
    for (const q of pads) {
      if (Object.values(q).some(Boolean) && !usedPad) {
        usedPad = true;
        thumbs(false);
      }
      or(o, q);
    }
    if (touching()) or(o, { l: thumb.l, r: thumb.r, u: thumb.u, d: thumb.d, jump: thumb.jump, act: thumb.spin });
    out = [o, o];
  }
  quick.clear();
  if (!go) out = [{ ...NONE }, { ...NONE }];
  if (ink && go) {
    const w = sim.w,
      k = both ? w.S.p.findIndex((p) => p.k === 'draw') : 0;
    if (k >= 0) out[k] = { ...out[k], ink };
    ink = null;
  }
  return out;
}
pad(host, () => audio.wake());
// Drawing with a finger, or the mouse.
cv.addEventListener('pointerdown', (e) => {
  if (G?.ph === 'scene') return;
  if (!playing() || !game.classList.contains('drawing') || stroke) return;
  e.preventDefault();
  cv.setPointerCapture?.(e.pointerId);
  stroke = { id: e.pointerId, p: art.toRoom(e.clientX, e.clientY) };
});
cv.addEventListener('pointermove', (e) => {
  if (!stroke || e.pointerId !== stroke.id) return;
  for (const q of e.getCoalescedEvents?.() || [e]) {
    const [x, y] = art.toRoom(q.clientX, q.clientY);
    if (Math.hypot(x - stroke.p.at(-2), y - stroke.p.at(-1)) > 9 && stroke.p.length < 780) stroke.p.push(Math.round(x), Math.round(y));
  }
});
for (const n of ['pointerup', 'pointercancel'])
  cv.addEventListener(n, (e) => {
    if (!stroke || e.pointerId !== stroke.id) return;
    if (stroke.p.length >= 6) ink = stroke.p.map(Math.round);
    stroke = null;
  });
host.addEventListener('click', (e) => {
  if (G?.ph === 'scene' && ov.hidden && !e.target.closest('button')) tap();
});

/* ---------- the clock ---------- */
const heard = (ev) => {
  for (const e of ev) {
    sound(e, sim?.w.L.song ? 1 : 0);
    art.event(e, sim?.w);
    if (e.e === 'bosswon' && sim) {
      const t = TALK[sim.w.L.boss.who][1];
      art.speech = { text: t, until: performance.now() / 1000 + 9 };
      if (young()) tell(t);
    }
    if (e.e === 'round' && sim?.w.L.boss?.roles) setTimeout(abilities, 0);
    if (e.e === 'ticket') toast('A golden ticket!', 3000);
  }
};
function tick() {
  if (!sim || G?.ph !== 'room' || held1) return;
  const I = inputs();
  count++;
  let ev;
  if (both) {
    sim.w.step(I);
    ev = sim.w.ev;
    sim.w.ev = [];
  } else if (hosting()) {
    ev = sim.tick(I[0]);
    if (count % 3 === 0 || full) {
      say({ t: 's', r: G.run, ...sim.snapshot(full) });
      full = false;
    }
  } else {
    ev = sim.tick(I[0]);
    if (count % 2 === 0) {
      const m = sim.flush();
      if (m) say({ t: 'i', r: G.run, ...m });
    }
  }
  heard(ev);
  const S = sim.w.S;
  if (S.p.map((p) => p.k).join() !== howFor && howFor) abilities();
  if (S.done) {
    if (++over === 1 && !G.c) {
      const id = ROOMS[G.i].id;
      if (!prog.done.includes(id)) {
        prog.done.push(id);
        keep();
      }
      if (S.b && !(S.pops > 0) && !(prog.clean ||= []).includes(id)) {
        prog.clean.push(id);
        keep();
        count1('unpopped', prog.clean.length);
      }
    }
    if (over === (G.c ? 70 : S.b ? 150 : 95) && hosting()) finished();
  } else if (count === 60 * 40 && sim.w.L.hint && !G.c) {
    hud.append(bulb);
    bulb.classList.add('new');
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - (last || now)) / 1000);
  last = now;
  if (document.hidden) return;
  if (G?.ph === 'room' && sim) {
    acc += dt;
    let n = 0;
    while (acc >= DT && n++ < 6 && sim) {
      acc -= DT;
      tick();
    }
    if (!sim) return;
    const w = sim.w,
      i = seat(),
      s = swap(),
      a = people(),
      names = [a[s].name, a[1 - s].name],
      side = both && w.L.g2;
    if (side) {
      art.frame(w, { me: s, plane: s, box: [0, Math.floor(cv.width / 2) - 3], names, you: false });
      art.frame(w, { me: 1 - s, plane: 1 - s, box: [Math.floor(cv.width / 2) + 3, Math.floor(cv.width / 2) - 3], names, you: false });
    } else art.frame(w, { me: i, off: sim.off, names });
    if (stroke) {
      const L = trim(w, stroke.p, (w.L.ink ?? 10) * T);
      art.sketch(L, 1);
    }
    return;
  }
  if (view?.w) return art.frame(view.w, {});
  if (view && now - shown > (mode === 'title' ? 12 : 30)) {
    shown = now;
    art.size();
    const s = 0;
    paint(
      cv,
      view,
      now / 1000,
      view.who || (mode === 'title' ? 'title' : ''),
      G?.ph === 'map' || mode === 'lobby' ? [] : mode === 'title' ? art.hi || [] : [art.her[s], art.her[1 - s]],
    );
  }
}
requestAnimationFrame(frame);

/* ---------- menus ---------- */
const again = () => {
  hide();
  hosting() ? (G.c ? card(G.c) : room(G.i)) : say({ t: 'again' });
};
function pause() {
  if (!ov.hidden || G?.ph !== 'room') return;
  show(
    [
      panel(
        'small',
        h('h1', {}, G.c ? 'Paused' : ROOMS[G.i].floor.name),
        h(
          'div',
          { class: 'menu' },
          playBtn(() => {
            hide();
            if (!G.c) abilities();
          }),
          btn('Start this room again', again, 'go soft'),
          !both && P.on
            ? btn(
                'Talk to each other',
                () =>
                  P.menu(() => {
                    hide();
                    pause();
                  }),
                'go soft',
              )
            : null,
          btn(
            'Back to the map',
            () => {
              hide();
              hosting() ? map() : say({ t: 'map' });
            },
            'go soft',
          ),
        ),
      ),
      ...corners(homeward, () =>
        settings(() => {
          hide();
          pause();
        }),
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
        'Four worlds, each with a story of its own, and two abilities on every floor: one for each of you. You trade them from room to room. There are no lives. Whoever falls is back where she last stood, and a hint shows up after a while.',
      ),
      h('h2', {}, 'Keys'),
      h(
        'p',
        {},
        'Alone at a keyboard: arrows or WASD, Space or Z to jump, and X, C or J for what you can do. Two at one keyboard: WASD, Space and E on the left; the arrows, / and . on the right. Controllers work, too.',
      ),
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', done))),
    ),
    { esc: done },
  );
}
$('#menuBtn').onclick = pause;
if (matchMedia('(pointer: coarse)').matches) thumbs(true);
export const peek = {
  set robot(f) {
    robot = f;
  },
  get G() {
    return G;
  },
  get sim() {
    return sim;
  },
  get P() {
    return P;
  },
  art,
  room: (id) => room(ROOMS.findIndex((r) => r.id === id)),
  scene: (w, f) => scene(w, f, map),
  card,
  map,
  solo: () => {
    both = true;
  },
  prog,
  tap,
};
globalThis.__two = peek;
const came = P.begin();
if (!came) title();
else {
  mode = 'lobby';
  view = { at: 'rock2', on: [], say: [] };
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
  if (came.host)
    setTimeout(() => {
      if (!G) lobby();
    }, 900);
}
