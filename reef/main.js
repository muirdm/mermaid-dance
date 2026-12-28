// The Reef Games: quick contests for two, three or four. Whoever invited the others runs them. Everybody plays on a screen of their own, and at a level of their own.
import { $, h, btn, panel, first, sounds, playBtn, corners, maker } from '../js/ui.js';
import { save, persist } from '../js/store.js';
import { home } from '../js/boot.js';
import { count1 } from '../js/feats.js';
import { party, face } from '../js/party.js';
import { young, tell } from '../js/young.js';
import { creature } from '../js/creatures.js';
import { puppet } from '../story/puppets.js';
import { Merfolk, playerLook } from '../js/rig.js';
import * as audio from '../js/audio.js';
import { EVENTS, pic } from './events.js';

const ov = $('#overlay'),
  game = $('#game'),
  stage = $('#rf-stage'),
  KEY = 'mermaid-reef/v1',
  IDS = Object.keys(EVENTS).filter((k) => !EVENTS[k].hidden),
  ROUNDS = 5,
  PTS = [5, 3, 2, 1];
let prog = { v: 1, lv: null, played: [], wins: 0, n: 0 };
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
  LV = ['Little kid', 'Kid', 'Grown-up'],
  level = () => prog.lv ?? (young() ? 0 : 1);
// G: what everybody knows. The host makes it. phase: lobby, intro, play, res, end. H: the host's side of the contest that is on. c: this player's side.
let G = null,
  H = null,
  c = null,
  onEsc = null,
  mode = 'title',
  P = null,
  lv = {},
  ready = new Set(),
  alone = false,
  drawn = '';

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
  (ov.querySelector('[data-first]') || ov.querySelector('button'))?.focus({ focusVisible: false, preventScroll: true });
}
function hide() {
  ov.hidden = true;
  ov.replaceChildren();
  onEsc = null;
}
const needMe = (go, back = title) =>
    save.look && save.name ? go() : show(maker({ heading: 'Who is playing?', needName: true, done: go, back }), { esc: back }),
  hosting = () => alone || !P.link || P.host,
  crew = () => (alone || !P.link?.crew.length ? [{ seat: 0, ...me() }] : P.link.crew),
  mySeat = () => (alone ? 0 : P.seat);
const people = () =>
    crew().map((q) => ({
      seat: q.seat,
      name: q.seat === mySeat() ? me().name : q.name,
      look: q.seat === mySeat() ? me().look : q.look,
      lv: q.seat === mySeat() ? level() : (lv[q.seat] ?? 1),
    })),
  playing = () => people().filter((q) => G?.in?.includes(q.seat));
const reef = () =>
  `<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="rfg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#53d0d8"/><stop offset="1" stop-color="#127a97"/></linearGradient></defs><rect width="1600" height="900" fill="url(#rfg)"/><path d="M160 0 L60 900 H330 L300 0Z M700 0 L640 900 H960 L860 0Z M1260 0 L1310 900 H1560 L1420 0Z" fill="#fff" opacity=".07"/><path d="M0 120 Q200 210 400 130 T800 130 T1200 130 T1600 120" fill="none" stroke="#fff6f0" stroke-width="5"/>${Array.from(
    { length: 20 },
    (_, i) => {
      const x = 40 + i * 80,
        y = 128 + Math.sin((x / 200) * Math.PI) * 34;
      return `<path d="M${x - 22} ${y} L${x + 22} ${y} L${x} ${y + 46}Z" fill="${['#ff7a5c', '#ffc93d', '#8a5fc0', '#58b84e', '#ff8fb8'][i % 5]}"/>`;
    },
  ).join(
    '',
  )}<path d="M0 640 Q160 560 330 620 T700 600 T1100 610 T1600 590 V900 H0Z" fill="#e8718f"/><path d="M0 700 Q200 640 420 690 T860 670 T1300 690 T1600 660 V900 H0Z" fill="#c9527a"/>${Array.from(
    { length: 26 },
    (_, i) => {
      const x = 30 + i * 62,
        y = 640 + Math.sin(i * 1.7) * 14 + (i % 2) * 34;
      return `<g transform="translate(${x} ${y})"><circle r="21" fill="${['#ffb84d', '#7fe0c3', '#c9a6ff', '#8fd3ff', '#ffb3cf'][(i * 3) % 5]}"/><circle cx="-7" cy="-4" r="5" fill="#fff"/><circle cx="8" cy="-4" r="5" fill="#fff"/><circle cx="-6" cy="-3" r="2.500" fill="#2a1838"/><circle cx="9" cy="-3" r="2.500" fill="#2a1838"/><path d="M-6 7 Q1 13 8 7" stroke="#2a1838" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
    },
  ).join('')}<path d="M0 790 Q300 740 640 785 T1240 775 T1600 790 V900 H0Z" fill="#f3d9a4"/></svg>`;
const back1 = h('div', { class: 'rf-reef', html: reef() }),
  box = h('div', { class: 'rf-box1' }),
  hud = h('div', { class: 'rf-hud' });
stage.append(back1, box, hud);

// While a keyboard is open there is only half a screen. Everything moves into that half, so that she can see the drawing and what she types.
const vv = (() => {
    try {
      return window.top.visualViewport || globalThis.visualViewport;
    } catch {
      return globalThis.visualViewport;
    }
  })(),
  fitKeys = () => {
    const open = vv.height < innerHeight - 120 && document.activeElement?.tagName === 'INPUT';
    box.style.cssText = open ? `top:${Math.round(vv.offsetTop)}px;bottom:auto;height:${Math.round(vv.height)}px` : '';
    game.classList.toggle('keys1', open);
  };
if (vv) for (const e of ['resize', 'scroll']) vv.addEventListener(e, fitKeys);

/* ---------- the party ---------- */
P = party({
  place: 'reef',
  show: (n, o) => show(n, o),
  resume: () => (['title', 'lobby'].includes(mode) ? (P.on ? lobby() : title()) : hide()),
  toast,
  playing: () => true,
  dressed: () => {},
  came: (seat) => {
    tellLv(seat);
    if (G?.held) {
      G.held = false;
      if (['res', 'end'].includes(G.phase)) {
        G.in = crew().map((q) => q.seat);
        share();
        take(G);
      } else intro();
    } else if (G) P.link.to(seat, { t: 'g', G });
    else if (mode === 'lobby') lobby();
  },
  left: (seat) =>
    setTimeout(() => {
      if (!hosting() || alone) return;
      if (G) {
        G.in = G.in.filter((s) => s !== seat);
        if (P.size < 2) return holdOn();
        share();
        H?.left?.(seat);
        ready.delete(seat);
        if (G.phase === 'intro') everyone();
      } else if (mode === 'lobby') lobby();
    }, 0),
  crew: () => {
    if (mode === 'lobby' && !P.busy() && looks() !== drawn && ov.querySelector('.lobby1')) lobby();
  },
  entered: () => {
    P.link.send({ t: 'lv', lv: level() });
    if (!G) lobby();
  },
  stopped: () => {
    lv = {};
  },
  lost: (bye) => {
    audio.oops();
    G = null;
    close();
    mode = 'title';
    show(
      panel(
        'small',
        h('h1', {}, bye ? 'The party is over' : 'You lost each other'),
        h('p', {}, bye ? 'See you next time!' : 'As soon as you are connected again, you are back in the game.'),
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
      if (m.t === 'lv') {
        lv[from] = [0, 1, 2].includes(m.lv) ? m.lv : 1;
        P.link.all({ t: 'lvs', lv: { ...lv, 0: level() } });
        if (mode === 'lobby' && ov.querySelector('.lobby1')) lobby();
      }
      if (!G) return;
      if (m.t === 'rdy' && G.phase === 'intro' && m.i === G.i) {
        ready.add(from);
        everyone();
      }
      if (m.t === 'e' && H && m.i === G.i && G.in.includes(from) && m.m && typeof m.m === 'object') H.on?.(from, m.m);
      return;
    }
    if (m.t === 'lvs' && m.lv) {
      lv = m.lv;
      if (mode === 'lobby' && ov.querySelector('.lobby1')) lobby();
    }
    if (m.t === 'g') take(m.G);
    if (m.t === 'e' && c && G && m.i === G.i) c.on?.(m.m);
    if (m.t === 'rdys' && G?.phase === 'intro') dots(m.l);
    if (m.t === 'lobby') {
      G = null;
      close();
      lobby();
    }
  },
});
document.body.append(P.slip);
const tellLv = () => P.link?.all({ t: 'lvs', lv: { ...lv, 0: level() } });
function setLv(v) {
  prog.lv = v;
  keep();
  if (P.guest) P.link.send({ t: 'lv', lv: v });
  else tellLv();
}

/* ---------- start, and getting together ---------- */
function title() {
  G = null;
  alone = false;
  close();
  mode = 'title';
  box.replaceChildren(
    h(
      'div',
      { class: 'rf-gang' },
      ['grace', 'inky', 'puck', 'racer', 'bookworm', 'biscuit'].map((n) => pic(n)),
    ),
  );
  show(
    [
      h('h1', { class: 'wordmark quest' }, h('span', {}, 'The Reef'), h('span', {}, 'Games')),
      h('p', { class: 'sub' }, 'Quick contests for two, three or four.'),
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
    { cls: 'title light', esc: homeward },
  );
}
const homeward = () => {
  if (P.guest) P.stop(true);
  if (P.size > 1) {
    try {
      sessionStorage.setItem('mermaid-from', 'reef');
    } catch {
      /* the middle will do */
    }
    return P.travel(null);
  }
  home();
};
const together = () =>
  P.on || P.room
    ? lobby()
    : show(
        panel(
          'small',
          h('h1', {}, 'Who is playing with you?'),
          h(
            'div',
            { class: 'ways' },
            first(
              btn('Invite friends', () => {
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
            btn('Practice alone', practice, 'go soft'),
          ),
          btn('Back', title, 'linkish'),
        ),
        { esc: title },
      );
const looks = () => JSON.stringify([P.link?.crew, P.host, P.guest, P.on, lv, prog.lv]);
function lobby() {
  mode = 'lobby';
  close();
  box.replaceChildren();
  drawn = looks();
  const L = P.link?.crew.length ? P.link.crew : [{ ...me(), seat: 0 }],
    enough = P.size > 1,
    mine = mySeat();
  show(
    panel(
      'small lobby1',
      h('h1', {}, enough ? 'Ready for the games?' : 'Waiting for your friends'),
      h(
        'div',
        { class: 'seats rf-seats' },
        Array.from({ length: 4 }, (_, i) => {
          const q = L[i],
            v = q && (q.seat === mine ? level() : (lv[q.seat] ?? 1));
          return h(
            'figure',
            { class: q ? '' : 'empty' },
            h('span', {}, q ? face(q.look) : '+'),
            h('figcaption', {}, q ? q.name : ''),
            q
              ? q.seat === mine
                ? h(
                    'button',
                    {
                      type: 'button',
                      class: 'rf-lv',
                      'aria-label': `I am a ${LV[v]}. Change it.`,
                      onclick: () => {
                        audio.wake();
                        audio.pluck();
                        setLv((level() + 1) % 3);
                        lobby();
                      },
                    },
                    LV[v],
                  )
                : h('small', {}, LV[v])
              : null,
          );
        }),
      ),
      h(
        'p',
        { class: 'ctr' },
        enough ? 'Everybody gets questions for their own age. Tap yours to change it.' : 'Tap your age to change it.',
      ),
      enough && !P.host
        ? h('p', { class: 'ctr' }, h('b', {}, `${P.hostName} starts the games.`))
        : enough
          ? null
          : h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
      h(
        'div',
        { class: 'row mid' },
        P.host && enough ? first(playBtn(() => begin())) : null,
        P.host && P.on && L.length < 4 ? btn('Invite', () => P.menu(lobby), 'go soft') : null,
      ),
      btn(
        P.guest ? 'Leave the party' : enough ? 'Home' : 'Stop',
        () => {
          if (P.guest || !enough) {
            P.stop(true);
            return title();
          }
          homeward();
        },
        'linkish',
      ),
    ),
    { esc: null },
  );
}
// All by herself, one contest at a time.
function practice() {
  alone = true;
  mode = 'lobby';
  box.replaceChildren();
  show(
    [
      panel(
        'wide',
        h('h1', {}, 'Practice'),
        h(
          'div',
          { class: 'rf-list' },
          IDS.map((k) =>
            h(
              'button',
              {
                type: 'button',
                class: 'rf-ev',
                style: `--c:${EVENTS[k].color}`,
                onclick: () => {
                  audio.wake();
                  alone = true;
                  begin([k]);
                },
              },
              EVENTS[k].icon(),
              h('b', {}, EVENTS[k].name),
            ),
          ),
        ),
        h(
          'div',
          { class: 'row' },
          ...LV.map((t, i) =>
            h(
              'button',
              {
                type: 'button',
                class: 'pill',
                'aria-pressed': String(level() === i),
                onclick: () => {
                  setLv(i);
                  practice();
                },
              },
              t,
            ),
          ),
          btn('Back', title, 'linkish'),
        ),
      ),
    ],
    { esc: title },
  );
}

/* ---------- running the games (host) ---------- */
const all = (m, but) => {
    if (!alone && P.link?.host) for (const q of P.others()) if (q.seat !== but) P.link.to(q.seat, m);
  },
  share = () => {
    all({ t: 'g', G });
  };
let timers = new Set();
const after = (ms, f) => {
    const id = setTimeout(() => {
      timers.delete(id);
      f();
    }, ms);
    timers.add(id);
    return id;
  },
  quietly = () => {
    for (const t of timers) clearTimeout(t);
    timers = new Set();
    H = null;
  };
// The ones that came up least so far go first, so that every party is a different one.
function begin(list = null) {
  const seen = (prog.played || []).filter((k) => IDS.includes(k));
  if (!list) {
    const L = IDS.map((k) => [k, seen.filter((s) => s === k).length + Math.random() * 0.9])
      .sort((a, b) => a[1] - b[1])
      .map(([k]) => k);
    list = L.slice(0, ROUNDS);
    const r = list.indexOf('race');
    if (r > 0 && Math.random() < 0.5) list.unshift(list.splice(r, 1)[0]);
  }
  prog.played = [...seen, ...list].slice(-60);
  keep();
  G = {
    n: 0,
    i: 0,
    list,
    phase: 'intro',
    in: crew().map((q) => q.seat),
    pts: Object.fromEntries(crew().map((q) => [q.seat, 0])),
    last: null,
  };
  intro();
}
function intro() {
  quietly();
  ready = new Set();
  G.phase = 'intro';
  G.in = crew().map((q) => q.seat);
  for (const s of G.in) G.pts[s] ??= 0;
  G.data = EVENTS[G.list[G.i]].data();
  G.n++;
  share();
  take(G);
  if (!alone) after(25000, () => G?.phase === 'intro' && start());
}
function everyone() {
  all({ t: 'rdys', l: [...ready] });
  dots([...ready]);
  if (G.in.every((s) => ready.has(s))) start();
}
function start() {
  quietly();
  G.phase = 'play';
  G.n++;
  const i = G.i,
    E = EVENTS[G.list[i]],
    inn = () => G?.in || [];
  share();
  take(G);
  const say = (s, m) => {
    const w = { t: 'e', i, m };
    if (s === mySeat()) setTimeout(() => G?.i === i && G.phase === 'play' && c?.on?.(m), 0);
    else P.link?.to(s, w);
  };
  let over = false;
  H = {
    data: G.data,
    seats: inn,
    players: playing,
    all: (m, but) => {
      for (const s of inn()) if (s !== but) say(s, m);
    },
    to: say,
    after,
    clock: after,
    on: null,
    left: null,
    end: (scores, wait = 800) => {
      if (over) return;
      over = true;
      after(wait, () => finish(scores));
    },
  };
  E.host(H);
}
function finish(scores) {
  quietly();
  const L = G.in.map((s) => ({ s, v: scores[s] || 0 })).sort((a, b) => b.v - a.v);
  L.forEach((q) => {
    q.r = L.findIndex((z) => z.v === q.v);
    q.p = L.length > 1 ? PTS[q.r] : 0;
    G.pts[q.s] = (G.pts[q.s] || 0) + q.p;
  });
  G.last = L;
  G.phase = 'res';
  G.n++;
  share();
  take(G);
}
// Nobody else is there. It goes on as soon as one of them is back.
function holdOn() {
  quietly();
  G.held = true;
  c = null;
  audio.oops();
  show(
    panel(
      'small',
      h('h1', {}, 'Where did everybody go?'),
      h('p', {}, 'As soon as somebody is back, the games go on.'),
      h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
      h(
        'div',
        { class: 'row mid' },
        btn(
          'Stop the games',
          () => {
            stopGame();
            lobby();
          },
          'go soft',
        ),
      ),
    ),
    { esc: null },
  );
}
function onward() {
  if (!hosting() || !G) return;
  if (++G.i < G.list.length) return intro();
  if (alone) {
    G = null;
    return practice();
  }
  G.i--;
  G.phase = 'end';
  G.n++;
  share();
  take(G);
}
function stopGame() {
  quietly();
  G = null;
  if (!alone) all({ t: 'lobby' });
  close();
}

/* ---------- what everybody sees ---------- */
const close = () => {
  c = null;
  hud.replaceChildren();
  box.replaceChildren();
  game.classList.remove('on');
  hide();
};
function take(g) {
  if (!g || !Array.isArray(g.list) || !EVENTS[g.list[g.i]] || !Array.isArray(g.in)) return;
  G = g;
  mode = 'play';
  const E = EVENTS[g.list[g.i]],
    mine = mySeat();
  game.style.setProperty('--ev', E.color);
  c = null;
  const top = () =>
    hud.replaceChildren(
      h(
        'div',
        { class: 'rf-steps', 'aria-label': `Contest ${g.i + 1} of ${g.list.length}` },
        g.list.map((k, i) => h('i', { class: i < g.i ? 'was' : i === g.i ? 'now' : '' })),
      ),
    );
  if (g.phase === 'intro') {
    game.classList.add('on');
    hide();
    top();
    box.replaceChildren(
      h(
        'div',
        { class: 'rf-intro' },
        h('div', { class: 'rf-big' }, E.icon()),
        h('h1', {}, E.name),
        h('p', {}, (alone && E.solo) || E.rule),
        h(
          'div',
          { class: 'rf-ready' },
          alone
            ? null
            : playing().map((q) =>
                h('span', { class: 'rf-who', 'data-seat': q.seat }, h('i', { class: 'face' }, face(q.look)), h('b', {}, q.name)),
              ),
        ),
        g.in.includes(mine)
          ? first(
              playBtn(() => {
                audio.wake();
                const b = box.querySelector('.rf-intro .go');
                if (b) b.disabled = true;
                if (hosting()) {
                  ready.add(mine);
                  everyone();
                } else P.link.send({ t: 'rdy', i: g.i });
              }),
            )
          : null,
      ),
    );
    audio.shimmer();
    if (level() === 0) tell(`${E.name}! ${(alone && E.solo) || E.rule}`);
    return;
  }
  if (g.phase === 'play') {
    hide();
    top();
    game.classList.add('on');
    box.replaceChildren();
    if (!g.in.includes(mine))
      return void box.append(
        h('p', { class: 'rf-msg' }, 'They are in the middle of one. You are in the next one!'),
        h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
      );
    const L = playing(),
      i = g.i,
      room = h('div', { class: `rf-game g-${g.list[g.i]}` });
    box.append(room);
    c = {
      box: room,
      data: g.data,
      seats: L,
      me: L.find((q) => q.seat === mine),
      on: null,
      send: (m) => {
        if (hosting()) setTimeout(() => G?.i === i && H?.on?.(mine, m), 0);
        else P.link?.send({ t: 'e', i, m });
      },
    };
    E.play(c);
    return;
  }
  if (g.phase === 'res') {
    top();
    const L = g.last || [],
      who = (s) => people().find((q) => q.seat === s) || { name: 'Somebody', look: {} },
      most = Math.max(1, ...Object.values(g.pts)),
      won = L.filter((q) => q.r === 0).some((q) => q.s === mine) && L.length > 1;
    if (won && !alone) {
      prog.beat = [...new Set([...(prog.beat || []), g.list[g.i]])].filter((k) => IDS.includes(k));
      keep();
      count1('reefwin', prog.beat.length);
    }
    won ? audio.fanfare() : audio.done();
    const order = Object.entries(g.pts)
      .filter(([s]) => g.in.includes(+s))
      .sort((a, b) => b[1] - a[1]);
    show(
      panel(
        'small rf-res',
        h('h1', {}, alone ? 'Well played!' : L.filter((q) => q.r === 0).length > 1 ? 'A tie!' : `${who(L[0]?.s).name} wins!`),
        alone
          ? h('p', { class: 'ctr' }, h('b', { class: 'rf-score' }, String(Math.round(L[0]?.v || 0))))
          : h(
              'div',
              { class: 'rf-sums' },
              order.map(([s, v]) => {
                const q = L.find((z) => z.s === +s);
                return h(
                  'div',
                  { class: 'rf-sum' },
                  h('i', { class: 'face' }, face(who(+s).look)),
                  h('b', {}, who(+s).name),
                  h('span', { class: 'bar1' }, h('i', { style: `--k:${v / most}` })),
                  h('em', {}, String(v)),
                  h('small', {}, q ? `+${q.p}` : ''),
                );
              }),
            ),
        h(
          'div',
          { class: 'row mid' },
          hosting()
            ? first(btn(g.i + 1 < g.list.length ? 'Next' : alone ? 'Done' : 'Who won?', onward))
            : h('p', { class: 'ctr' }, `${P.hostName} goes on.`),
          alone ? btn('Again', () => begin([g.list[0]]), 'go soft') : null,
        ),
      ),
      { esc: null },
    );
    if (level() === 0 && !alone) tell(won ? 'You won!' : `${who(L[0]?.s).name} wins!`);
    return;
  }
  if (g.phase === 'end') podium(g);
}
function dots(l) {
  box.querySelectorAll('.rf-ready .rf-who').forEach((e) => e.classList.toggle('ready', l.includes(+e.dataset.seat)));
}
// Who gets to wear the crown? Until the next games, everybody can see it, at home and everywhere else.
function podium(g) {
  hud.replaceChildren();
  const L = people()
      .filter((q) => g.in.includes(q.seat))
      .map((q) => ({ ...q, p: g.pts[q.seat] || 0 }))
      .sort((a, b) => b.p - a.p),
    top = L[0]?.p,
    kings = L.filter((q) => q.p === top),
    mine = kings.some((q) => q.seat === mySeat());
  prog.n++;
  if (mine && L.length > 1) prog.wins++;
  keep();
  count1('crowns', prog.wins);
  if (mine) save.look = { ...save.look, champ: true };
  else if (save.look?.champ) {
    save.look = { ...save.look };
    delete save.look.champ;
  }
  persist();
  P.dressed?.();
  audio.fanfare();
  const doll = (q) => {
      const m = new Merfolk({ ...playerLook({ ...q.look, champ: q.p === top }) }, { mood: 'happy' });
      m.setMode('dance');
      return m;
    },
    figs = L.map((q) => ({ q, m: doll(q), r: L.findIndex((z) => z.p === q.p) })),
    order = [figs[3], figs[1], figs[0], figs[2]].filter(Boolean);
  box.replaceChildren(
    h(
      'div',
      { class: 'rf-podium' },
      order.map(({ q, m, r }) =>
        h(
          'figure',
          { class: `r${r}` },
          h('div', { class: 'doll' }, m.svg),
          h('div', { class: 'block' }, h('b', {}, q.name), h('em', {}, String(q.p))),
        ),
      ),
    ),
  );
  const t0 = performance.now();
  (function tick(t) {
    if (!box.querySelector('.rf-podium')) return;
    figs.forEach(({ m }) => m.update(Math.max(0, t - t0) / 1000));
    requestAnimationFrame(tick);
  })(t0);
  show(
    h(
      'div',
      { class: 'rf-end' },
      h('h1', {}, kings.length > 1 ? 'You share the crown!' : `${kings[0].name} wears the crown!`),
      h(
        'div',
        { class: 'row mid' },
        hosting()
          ? first(
              btn('Play again', () => {
                stopGame();
                lobby();
              }),
            )
          : null,
        btn(
          hosting() ? 'Home' : 'Leave',
          () => {
            if (hosting()) stopGame();
            homeward();
          },
          'go soft',
        ),
      ),
    ),
    { cls: 'rf-over', esc: null },
  );
  if (level() === 0) tell(kings.length > 1 ? 'You share the crown!' : `${kings[0].name} wears the crown!`);
}

/* ---------- menus ---------- */
function pause() {
  if (!ov.hidden) return;
  const back = hide;
  show(
    [
      panel(
        'small',
        h('h1', {}, 'Paused'),
        alone ? null : h('p', {}, 'The others are still playing.'),
        h(
          'div',
          { class: 'menu' },
          playBtn(back),
          hosting()
            ? btn(
                alone ? 'Stop' : 'Stop the games',
                () => {
                  if (alone) {
                    quietly();
                    G = null;
                    close();
                    return practice();
                  }
                  stopGame();
                  lobby();
                },
                'go soft',
              )
            : btn(
                'Leave the party',
                () => {
                  P.stop(true);
                  title();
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
    { esc: back },
  );
}
function settings(done) {
  show(
    panel(
      '',
      h('h1', {}, 'Settings'),
      sounds(),
      h('h2', {}, 'How old am I?'),
      h(
        'div',
        { class: 'row' },
        LV.map((t, i) =>
          h(
            'button',
            {
              type: 'button',
              class: 'pill',
              'aria-pressed': String(level() === i),
              onclick: () => {
                setLv(i);
                settings(done);
              },
            },
            t,
          ),
        ),
      ),
      h('h2', {}, 'For parents'),
      h(
        'p',
        {},
        'Five short contests, then a crown. Everybody gets questions that fit their age, so a little sister can really win. For little kids, everything is read aloud, and they never have to type.',
      ),
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', done))),
    ),
    { esc: done },
  );
}
addEventListener('keydown', (e) => {
  P.link?.unblock();
  if (e.key === 'Escape') {
    if (!ov.hidden) onEsc?.();
    else pause();
    return;
  }
  if (ov.hidden && !e.target.closest?.('input')) c?.keys?.(e);
});
addEventListener('keyup', (e) => {
  if (ov.hidden) c?.keysUp?.(e);
});
addEventListener('pointerdown', () => P.link?.unblock());
$('#menuBtn').onclick = pause;
void creature;
void puppet;
export const peek = {
  get G() {
    return G;
  },
  get c() {
    return c;
  },
  get H() {
    return H;
  },
  begin,
  practice: (k, v) => {
    if (v !== undefined) prog.lv = v;
    alone = true;
    begin([k]);
  },
  get P() {
    return P;
  },
  onward,
};
globalThis.__reef = peek;
const came = P.begin();
if (!came) title();
else {
  mode = 'lobby';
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
    }, 600);
}
