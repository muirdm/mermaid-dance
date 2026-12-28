// The Leaky Submarine: a game for two, three or four players in different places (or two players sharing one computer).
// The host of the party runs the rules (rules.js) and sends the result to the others. Every browser draws what it is told.
import { WHO } from '../js/story.js';
import { stage } from '../js/stage.js';
import { save, persist } from '../js/store.js';
import { itemSVG, itemNames } from '../js/creatures.js';
import { SCENES } from '../js/scenes.js';
import { $, h, btn, panel, first, sounds, playBtn, corners, maker } from '../js/ui.js';
import { home } from '../js/boot.js';
import { count1 } from '../js/feats.js';
import * as audio from '../js/audio.js';
import { VOYAGE, NAMES } from './voyage.js';
import { BOOK, play, beatAt, lineAt, puzzle, roleOf, matesOf, voiceOf, crewOf, withTeam, roundOf, AIR } from './rules.js';
import { party, face, MIC } from '../js/party.js';
import { deal as share, mayDo } from './share.js';

Object.assign(WHO, NAMES);
stage.hat = 'sailor';
const game = $('#game'),
  ov = $('#overlay'),
  goon = $('#goon'),
  KEY = 'mermaid-submarine/v1',
  ROOM = 'mermaid-submarine-room';
const fresh = () => ({ v: 1, pos: { ch: 0, i: 0 }, best: 0, started: false, done: false, trips: 0, unlockAll: false });
let prog;
try {
  prog = { ...fresh(), ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
} catch {
  prog = fresh();
}
if (prog.book !== BOOK) {
  prog.book = BOOK;
  if (prog.pos.ch !== 1) prog.pos = { ch: prog.pos.ch, i: 0 };
}
const keep = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(prog));
    return true;
  } catch {
    return false;
  }
};
const me = () => ({ name: save.name || 'Pearl', look: save.look }),
  room = {
    get: () => {
      try {
        return JSON.parse(sessionStorage.getItem(ROOM));
      } catch {
        return null;
      }
    },
    set: (r) => {
      try {
        if (r) sessionStorage.setItem(ROOM, JSON.stringify(r));
        else sessionStorage.removeItem(ROOM);
      } catch {
        /* it only helps after a refresh */
      }
    },
  };
// solo: two players on this computer, and seat says whose turn it is to look. friend: who the other one is, then.
let S = null,
  seat = 0,
  solo = false,
  friend = null,
  mode = 'title',
  onEsc = null,
  view = null,
  lastBad = 0,
  lastNice = 0,
  lastFx = 0,
  lastOops = 0,
  hinted = { at: '', n: 0 },
  keyer = null,
  P = null;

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
// Everybody has a place in the team, from 0. at(): which one is she? pal(i): who is that? others(): everybody else, in order.
const at = () => (solo ? seat : Math.max(0, (S?.team || P.seats).indexOf(P.seat))),
  size = () => (solo ? 2 : S ? crewOf(S) : P.size),
  pal = (i) =>
    i === at() ? me() : solo ? friend : P.link?.crew.find((c) => c.seat === (S?.team || P.seats)[i]) || { name: 'Your friend', look: {} },
  others = () => Array.from({ length: size() }, (_, i) => i).filter((i) => i !== at()),
  listed = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`),
  theirs = (l = others()) => listed(l.map((i) => pal(i).name));
const fill = (t) =>
  t
    .replaceAll('{one}', pal(S ? voiceOf(S, 'one') : 0).name)
    .replaceAll('{two}', pal(S ? voiceOf(S, 'two') : 1).name)
    .replaceAll('{all}', listed(Array.from({ length: size() }, (_, i) => pal(i).name)));
// Which figure on the stage is that? friend, friend2 and friend3 are the others.
const figure = (i) => (i === at() ? 'me' : ['friend', 'friend2', 'friend3'][others().indexOf(i)] || 'friend'),
  speaker = (w) => (w === 'one' || w === 'two' ? figure(voiceOf(S, w)) : /^p\d$/.test(w) ? figure(+w[1]) : w);
const ROLE = { a: 'the engine room', b: 'the map room' },
  ROOMS = {
    cells: { a: 'cell one', b: 'cell two' },
    galley: { a: 'the kitchen', b: 'the food cupboard' },
    cabin: { a: "the captain's cabin", b: 'the steering room' },
  },
  role = () => roleOf(S, at()),
  roomOf = (r) => ((S?.lvl && ROOMS[roundOf(S).kind || beatAt(S).kind]) || ROLE)[r];
const needMe = (go, back = title) =>
  save.look && save.name
    ? go()
    : show(maker({ heading: 'Who is coming aboard?', hat: 'sailor', needName: true, done: go, back }), { esc: back });

/* ---------- sending and receiving ---------- */
// Everything anybody does goes through here. The host's browser decides what comes of it.
function act(a) {
  a = { key: S?.key, ...a };
  if (solo || P.host) return host(a, at());
  if (!P.guest) return toast('Waiting for the others to come back.');
  P.link.send({ t: 'act', a });
}
function host(a, who) {
  const X = play(S || { v: 0, key: 0, fx: [0, []], team: solo ? [0, 1] : P.seats }, a, who, Date.now(), solo);
  if (!X) return;
  S = X;
  tellAll();
  stash();
  draw();
}
const tellAll = () => {
  if (!solo && P.link?.host) P.link.all({ t: 's', S });
};
function stash() {
  if (!solo) room.set({ S, code: P.room?.code });
  if (S.done) {
    prog.done = true;
    prog.pos = { ch: 0, i: 0 };
  } else if (S.card) prog.pos = { ch: S.ch + 1, i: 0 };
  else prog.pos = { ch: S.ch, i: S.i };
  prog.best = Math.max(prog.best, prog.pos.ch);
  prog.started = true;
  keep();
}
const sane = (x) =>
  x &&
  typeof x === 'object' &&
  x.book === BOOK &&
  Number.isInteger(x.v) &&
  Number.isInteger(x.key) &&
  VOYAGE[x.ch] &&
  Array.isArray(x.q) &&
  Array.isArray(x.fx) &&
  Array.isArray(x.team) &&
  x.team.length > 1;
// Somebody came or went. The host deals everybody in again, and the puzzle goes on.
function deal() {
  if (!S || solo || !P.host) return;
  const t = P.seats;
  if (t.length < 2) return;
  if (t.join() !== S.team.join()) S = withTeam(S, t);
  tellAll();
  stash();
  draw(true);
}
P = party({
  place: 'escape',
  show: (n, o) => show(n, o),
  resume: () => (mode === 'play' ? hide() : P.on ? aboard() : title()),
  toast,
  playing: () => true,
  dressed: () => {},
  came: () => {
    if (S) deal();
    else if (mode === 'aboard' && lobby()) aboard();
  },
  left: () =>
    setTimeout(() => {
      if (!S || solo) {
        if (mode === 'aboard' && (lobby() || P.size < 2)) aboard();
      } else if (P.size > 1) deal();
      else lostCard();
    }, 0),
  crew: () => {
    if (solo) return;
    casts();
    crew();
    if (mode === 'aboard' && !P.busy() && lobby()) aboard();
  },
  entered: () => {
    P.link.send({ t: 'have', S: S && sane(S) ? S : null });
    if (!S) aboard();
  },
  stopped: () => {},
  lost: (bye) => {
    audio.oops();
    if (bye) {
      S = null;
      room.set(null);
      mode = 'title';
      return show(
        panel(
          'small',
          h('h1', {}, 'The party is over'),
          h('p', {}, 'Your place is saved, so you can carry on together another day.'),
          h('div', { class: 'row mid' }, first(btn('Back to the start', title))),
        ),
        { esc: title },
      );
    }
    if (mode === 'play') lostCard();
    else aboard();
  },
  leave: () => title(),
  msg: (from, m) => {
    if (m.t === 'sig' && SIGNALS[m.k]) {
      const seat1 = P.link.host ? from : m.from;
      if (P.link.host) for (const c of P.others()) if (c.seat !== from) P.link.to(c.seat, { t: 'sig', k: m.k, from });
      return signal(
        m.k,
        P.link.crew.find((c) => c.seat === seat1),
      );
    }
    if (m.t === 'type') {
      if (P.link.host) for (const c of P.others()) if (c.seat !== from) P.link.to(c.seat, m);
      return typed(m);
    }
    if (P.link.host) {
      if (m.t === 'act' && m.a && typeof m.a === 'object' && S) {
        const i = S.team.indexOf(from);
        if (i >= 0) host(m.a, i);
      }
      if (m.t === 'have') {
        if (sane(m.S) && (!S || m.S.v > S.v) && m.S.v > 0 && mode !== 'title') {
          S = m.S;
        }
        if (S) deal();
      }
      return;
    }
    if (m.t === 's' && sane(m.S)) {
      const again = !S || lost || mode !== 'play' || m.S.team.join() !== S.team.join();
      lost = false;
      S = m.S;
      stash();
      draw(again);
    }
    if (m.t === 'lobby') {
      S = null;
      room.set(null);
      aboard();
    }
  },
});
document.body.append(P.slip);
// The friends on the stage, and what they are called when they speak.
function casts() {
  const o = S || solo ? others() : [],
    hat = 'sailor';
  ['friend', 'friend2', 'friend3'].forEach((id, k) => {
    if (o[k] !== undefined) WHO[id] = pal(o[k]).name;
  });
  if (mode === 'play' || solo)
    stage.buddies(
      o.map((i) => pal(i).look),
      hat,
    );
}

/* ---------- title, and getting everybody into one submarine ---------- */
function title() {
  S = null;
  room.set(null);
  solo = false;
  seat = 0;
  mode = 'title';
  clear();
  crew();
  game.className = 'fullstage';
  stage.uncrowd();
  stage.clearModes();
  stage.el.classList.remove('lightsout');
  stage.buddies([]);
  stage.setCast([]);
  stage.setScene('sub');
  stage.setLook(false);
  stage.resetClock();
  stage.player.setMode('dance');
  stage.player.setMood('happy');
  show(
    [
      h('h1', { class: 'wordmark quest' }, h('span', {}, 'The Leaky'), h('span', {}, 'Submarine')),
      h(
        'p',
        { class: 'sub' },
        prog.started && !prog.done
          ? `Chapter ${prog.pos.ch + 1}: ${VOYAGE[Math.min(prog.pos.ch, VOYAGE.length - 1)].title}`
          : 'A game for two, three or four. Each of you sees only a part of the problem, so you have to talk.',
      ),
      h(
        'div',
        { class: 'row starts' },
        playBtn(() => needMe(together)),
      ),
      ...corners(
        homeward,
        () => grownups(title),
        prog.started
          ? () => show(maker({ heading: 'Change my mermaid', hat: 'sailor', needName: true, done: title, back: title }), { esc: title })
          : null,
      ),
    ],
    { cls: 'title light', esc: homeward },
  );
}
// Going home. If she invited everybody, they all come along.
const homeward = () => {
  if (P.guest) P.stop(true);
  room.set(null);
  if (P.size > 1) {
    try {
      sessionStorage.setItem('mermaid-from', 'escape');
    } catch {
      /* the middle will do */
    }
    return P.travel(null);
  }
  home();
};
// It takes two or more. How will the others get in?
const together = () =>
  P.on || P.room
    ? aboard()
    : show(
        panel(
          'small',
          h('h1', {}, 'Who is coming with you?'),
          h(
            'div',
            { class: 'ways' },
            first(
              btn('Invite friends', () => {
                mode = 'aboard';
                P.invite();
              }),
            ),
            btn(
              'I have the secret words',
              () => {
                mode = 'aboard';
                P.words(title);
              },
              'go soft',
            ),
            btn('Share one computer', sharing, 'go soft'),
          ),
          btn('Back', title, 'linkish'),
        ),
        { esc: title },
      );
// Is the lobby itself on the screen, and has anything in it changed? Everybody is heard from all the time. That must not take away the chapter list, the settings, or a button that somebody is just pressing.
let drawn = '';
const looks = () => JSON.stringify([P.link?.crew, P.host, P.guest, P.link?.mic, P.on]),
  lobby = () => !!ov.querySelector('.lobby1') && looks() !== drawn;
// Everybody who is here. The host picks where to start.
function aboard() {
  if (solo) return;
  mode = 'aboard';
  clear();
  crew();
  game.className = 'fullstage';
  stage.buddies([]);
  const seated = P.link?.crew.length ? P.link.crew : [{ ...me(), seat: 0 }],
    enough = P.size > 1,
    can = !!navigator.mediaDevices?.getUserMedia && enough,
    on = P.link?.mic === 'on',
    mic =
      can &&
      btn(
        on ? 'Your microphone is on' : 'Turn on my microphone',
        async () => {
          if (!on) await talk();
        },
        on ? 'go soft' : 'go soft',
      ),
    in1 = P.host || P.guest;
  drawn = looks();
  show(
    panel(
      'small lobby1',
      h('h1', {}, enough ? 'All aboard!' : 'Waiting for your friends'),
      h(
        'div',
        { class: 'seats' },
        Array.from({ length: 4 }, (_, i) => {
          const c = seated[i];
          return h('figure', { class: c ? '' : 'empty' }, h('span', {}, c ? face(c.look) : '+'), h('figcaption', {}, c ? c.name : ''));
        }),
      ),
      enough
        ? h(
            'p',
            { class: 'ctr' },
            P.host ? 'You will need to talk to each other.' : h('b', {}, `${P.hostName} is choosing where to start.`),
          )
        : h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
      h(
        'div',
        { class: 'row mid' },
        P.host && enough
          ? first(
              btn(prog.started ? 'Pick where to start' : 'Set sail', () =>
                prog.started ? chart() : host({ t: 'go', ch: 0, team: P.seats }, 0),
              ),
            )
          : null,
        mic || null,
        P.host && P.on ? btn('Invite', () => P.menu(aboard), 'go soft') : null,
      ),
      btn(
        P.guest || !in1 ? 'Leave the party' : enough ? 'Home' : 'Stop',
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
async function talk() {
  try {
    await P.link.talk();
    return true;
  } catch (e) {
    toast(
      e?.name === 'NotAllowedError'
        ? 'The browser said no to the microphone. Click the little icon next to the web address to change that.'
        : 'No microphone was found.',
      7000,
    );
    return false;
  }
}
function sharing() {
  const nm = h('input', { type: 'text', class: 'namebox', maxlength: '14', value: 'Mia', 'aria-label': "The other player's name" });
  show(
    panel(
      'small',
      h('h1', {}, 'Share one computer'),
      h('p', {}, 'Sit back to back, or take turns looking. A button swaps between the engine room and the map room. No peeking!'),
      h('h2', {}, `Who is playing with ${me().name}?`),
      nm,
      h(
        'div',
        { class: 'row mid', style: 'margin-top:16px' },
        btn('Come aboard', () => {
          const v = nm.value.replace(/[^a-zA-Z '\-]/g, '').trim() || 'Mia',
            l = save.look || {};
          friend = {
            name: v,
            look: {
              skin: ((l.skin || 0) + 2) % 5,
              hair: ((l.hair || 0) + 3) % 6,
              tail: ((l.tail || 0) + 2) % 6,
              style: ((l.style || 0) + 1) % 3,
            },
          };
          solo = true;
          S = null;
          seat = 0;
          mode = 'solo';
          if (prog.started) chart();
          else host({ t: 'go', ch: 0, team: [0, 1] }, 0);
        }),
        btn('Back', title, 'linkish'),
      ),
    ),
    { esc: title },
  );
}
function chart() {
  const top = prog.unlockAll || prog.done ? 99 : prog.best;
  show(
    panel(
      'wide',
      h('h1', {}, 'Where to?'),
      h(
        'ol',
        { class: 'chart' },
        VOYAGE.map((c, i) => {
          const on = i <= top,
            W = SCENES[i % 2 ? 'deep' : 'sub'].water,
            here = i === prog.pos.ch && !prog.done && prog.pos.i > 0;
          return h(
            'li',
            { class: on ? '' : 'shut' },
            h(
              'div',
              { class: 'pic', style: `background:linear-gradient(${W[0]}, ${W[1]})` },
              h('span', { html: itemNames.includes(c.icon) ? itemSVG(c.icon) : '' }),
            ),
            h('div', { class: 'info' }, h('b', {}, on ? c.title : 'Not found yet'), h('span', {}, on ? c.idea : '')),
            on
              ? h(
                  'div',
                  { class: 'row' },
                  here ? first(btn('Keep going', () => host({ t: 'go', ch: i, i: prog.pos.i, team: solo ? [0, 1] : P.seats }, 0))) : null,
                  btn('Start here', () => host({ t: 'go', ch: i, team: solo ? [0, 1] : P.seats }, 0), 'go soft'),
                )
              : null,
          );
        }),
      ),
      h(
        'div',
        { class: 'row' },
        btn('Back', () => (solo ? title() : aboard()), 'linkish'),
      ),
    ),
    { esc: () => (solo ? title() : aboard()) },
  );
}

/* ---------- drawing whatever S says ---------- */
function clear() {
  goon.replaceChildren();
  stage.bubble.onclick = null;
  $('#deskhead').replaceChildren();
  $('#deskbody').replaceChildren();
  $('#deskfoot').replaceChildren();
  $('#hud').hidden = true;
  keyer = null;
  view = null;
  stage.hush();
  audio.stopDance();
  clearInterval(clear.party);
  delete document.body.dataset.want;
  delete document.body.dataset.level;
}
const FX = {
  shake() {
    stage.shake();
    audio.boom();
  },
  boom() {
    stage.flash('#ffb52e');
    stage.shake();
    audio.boom();
  },
  dark() {
    stage.el.classList.add('lightsout');
  },
  light() {
    stage.el.classList.remove('lightsout');
    stage.flash('#fff6c9');
    audio.shimmer();
    stage.confetti();
  },
  glow() {
    stage.flash('#fff6c9');
    audio.shimmer();
  },
};
// Work out the scenery from the start of the chapter, so that it is right after a refresh too.
function scenery() {
  let bg = VOYAGE[S.ch].bg,
    cs = [],
    crowd = null,
    dark = false,
    caged = false;
  const set = (b) => {
    if (b?.cast) {
      cs = b.cast;
      caged = !!b.jail;
    }
  };
  VOYAGE[S.ch].beats.slice(0, S.i).forEach((b) => {
    set(b);
    if (b.t === 'scene') {
      bg = b.bg;
      cs = b.cast;
      crowd = null;
    }
    if (b.t === 'crowd') crowd = b.who;
    if (b.t === 'fx' && b.name === 'dark') dark = true;
    if (b.t === 'fx' && b.name === 'light') dark = false;
    if (b.t === 'say' && !crowd && !['n', 'one', 'two', 'biscuit'].includes(b.who) && !cs.includes(b.who)) cs = [...cs.slice(-1), b.who];
  });
  set(VOYAGE[S.ch].beats[S.i]);
  return { bg, cs, crowd, dark, caged };
}
function draw(force) {
  if (!S) return;
  if (mode !== 'play') {
    mode = 'play';
    stage.setLook(false);
    stage.clearModes();
    hide();
    draw.key = null;
  }
  casts();
  crew();
  const line = lineAt(S),
    b = beatAt(S),
    id = S.key,
    same = draw.key === id && !force;
  draw.key = id;
  if (S.fx[0] !== lastFx) {
    lastFx = S.fx[0];
    if (draw.live) S.fx[1].forEach((n, i) => setTimeout(() => FX[n]?.(), i * 500));
  }
  draw.live = true;
  if (same) {
    waiting();
    if (S.lvl) return level(b, true);
    if (b?.t === 'dance' && S.oops && S.oops[0] !== lastOops) {
      lastOops = S.oops[0];
      audio.oops();
      toast('Still dancing! That is not the word.');
    }
    return;
  }
  hide();
  clear();
  stage.clearModes();
  const sc = scenery(),
    locked = !S.lvl && sc.caged;
  if (!S.lvl && !locked) stage.cell(null);
  stage.el.classList.toggle('caged', locked);
  if (locked) stage.cell('shut', true);
  stage.setScene(sc.bg);
  if (!!sc.crowd !== stage.el.classList.contains('crowd')) {
    stage.uncrowd();
    if (sc.crowd) stage.crowd(sc.crowd);
  }
  if (!sc.dark || S.lvl) stage.el.classList.remove('lightsout');
  if (sc.dark && !S.lvl) stage.el.classList.add('lightsout');
  game.className = S.lvl ? `work wide duo${b.rounds ? ' bossy' : ''}${phone() ? ' slim' : ''}` : 'duo';
  if (S.i === 0 && !S.lvl && !S.card && prog.asked?.includes(S.ch)) {
    prog.asked = prog.asked.filter((c) => c !== S.ch);
    keep();
  }
  if (S.card) return card();
  if (S.lvl) {
    return level(b, false);
  }
  let cs = sc.cs;
  if (line) {
    const w = line.who;
    if (!sc.crowd && !/^(n|one|two|p\d|biscuit|me|friend\d?)$/.test(w) && !cs.includes(w)) cs = [...cs.slice(-1), w];
  }
  stage.setCast(cs);
  if (line) {
    const who = speaker(line.who),
      t = fill(line.text);
    WHO.me = me().name;
    stage.say(who, t);
    audio.speak(t, who);
    return waitGo();
  }
  if (b.t === 'pick') {
    document.body.dataset.want = 'pick';
    goon.append(
      h(
        'div',
        { class: 'picks' },
        b.opts.map((o, k) =>
          h('button', { class: 'pickb', type: 'button', onclick: () => act({ t: 'pick', k }) }, h('b', {}, String(k + 1)), fill(o.line)),
        ),
      ),
    );
    return;
  }
  if (b.t === 'gift') {
    const d = h('div', { class: 'present', html: itemSVG(b.id) + '<h2></h2><p></p>' });
    d.querySelector('h2').textContent = fill(b.title);
    d.querySelector('p').textContent = fill(b.text);
    stage.fxl.replaceChildren(d);
    audio.fanfare();
    stage.confetti();
    return waitGo('to keep it');
  }
  if (b.t === 'dance') return dancing(b);
}
function waitGo(label = 'to go on') {
  const t0 = performance.now(),
    go = () => {
      if (performance.now() - t0 > 180) act({ t: 'next' });
    },
    b = h('button', { class: 'spacebar', type: 'button', onclick: go, html: '<kbd>space</kbd>' });
  b.append(label);
  goon.append(b);
  stage.bubble.onclick = go;
  waitGo.go = go;
  document.body.dataset.want = 'space';
  waiting();
}
// Nobody gets rushed: the story only moves on when both of them have finished reading.
function waiting() {
  const b = goon.querySelector('.spacebar'),
    r = S.ready;
  if (!b || solo || !r) return;
  const mine = r[at()],
    slow = others().filter((i) => !r[i]),
    fast = others().filter((i) => r[i]);
  b.classList.toggle('sent', !!mine);
  if (mine) b.replaceChildren(`Waiting for ${theirs(slow)} to finish reading`);
  else if (fast.length) {
    b.querySelector('em')?.remove();
    b.append(h('em', {}, `${theirs(fast)} ${fast.length > 1 ? 'are' : 'is'} ready`));
  }
}
function dancing(b) {
  const all = [stage.player, ...Object.values(stage.folk)];
  stage.say('biscuit', fill(b.line));
  audio.speak(b.line, 'biscuit');
  stage.mode('dancing');
  all.forEach((f) => {
    f.setMode('dance');
    f.setMood('happy');
  });
  audio.startDance();
  clear.party = setInterval(() => stage.burst(Math.random() * stage.el.clientWidth, stage.el.clientHeight * 0.3, 5), 900);
  document.body.dataset.want = 'dance';
  const n1 = size(),
    k1 = at(),
    word = b.a + b.b,
    cut = (k) => Math.round((word.length * k) / n1),
    part = n1 < 3 ? [b.a, b.b][k1] : word.slice(cut(k1), cut(k1 + 1)),
    half = solo ? `${b.a} + ${b.b}` : `${k1 ? '...' : ''}${part}${k1 < n1 - 1 ? '...' : ''}`,
    inp = h('input', { type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'The whole word' });
  goon.append(
    h(
      'form',
      {
        class: 'dancer',
        onsubmit: (e) => {
          e.preventDefault();
          act({ t: 'word', w: inp.value });
          inp.select();
        },
      },
      h(
        'span',
        { class: 'dtip' },
        `${b.clue} ${solo ? 'The word is' : `You have the ${!k1 ? 'start' : k1 === n1 - 1 ? 'end' : n1 === 4 ? ['', 'second part', 'third part'][k1] : 'middle'} of the word:`} `,
        h('b', { class: 'half' }, half),
      ),
      inp,
      h('button', { class: 'go', type: 'submit' }, 'Stop!'),
    ),
  );
  inp.focus({ preventScroll: true });
}
function card() {
  audio.fanfare();
  stage.confetti();
  const c = VOYAGE[S.ch],
    nx = VOYAGE[S.ch + 1];
  document.body.dataset.want = 'card';
  if (!solo && !(prog.asked || []).includes(S.ch)) {
    prog.brave = [...new Set([...(prog.brave || []), S.ch])];
    keep();
    count1('nohint', prog.brave.length);
  }
  if (S.done) {
    count1('voyage', 1);
    show(
      panel(
        'small',
        h('h1', {}, 'The end'),
        h(
          'p',
          {},
          fill(
            'And that is how {all} saved a submarine, by telling each other things. The café is open every day. Sheldon does the washing up.',
          ),
        ),
        h('div', { class: 'row mid' }, first(btn('Back to the start', stopAll)), btn('All games', homeward, 'go soft')),
      ),
    );
    return;
  }
  show(
    panel(
      'small',
      h('h1', {}, 'End of the chapter'),
      h(
        'p',
        {},
        `You finished "${c.title}". Next up: ${nx.title}. This is a good place to stop for today. Your place is saved for everybody.`,
      ),
      h('div', { class: 'row mid' }, first(btn('Next chapter', () => act({ t: 'next' }))), btn('Stop for today', stopAll, 'go soft')),
    ),
  );
}
// Enough for now. The host brings everybody back to the hatch. Anybody else leaves the party.
function stopAll() {
  if (solo) return title();
  if (P.guest) {
    P.stop(true);
    return title();
  }
  S = null;
  room.set(null);
  P.link?.all({ t: 'lobby' });
  if (P.on) aboard();
  else title();
}

/* ---------- the puzzle desk ---------- */
// On a phone the puzzle takes over the screen, and everything in it grows until it just fits.
const phone = () => Math.min(innerWidth, innerHeight) < 560,
  wide1 = () => {
    const d = $('#deskbody'),
      r = d.getBoundingClientRect();
    return (
      d.scrollWidth <= d.clientWidth + 1 &&
      [...d.children].every((e) => {
        const q = e.getBoundingClientRect();
        return q.right <= r.right + 2 && q.left >= r.left - 2;
      })
    );
  };
function fit() {
  const desk = $('#desk'),
    body = $('#deskbody');
  if (!game.classList.contains('work')) return;
  game.classList.toggle('slim', phone());
  if (!phone()) return desk.style.removeProperty('--vh');
  const at = (v) => {
    desk.style.setProperty('--vh', `${v.toFixed(2)}px`);
    return body.scrollHeight <= body.clientHeight + 1 && wide1();
  };
  let lo = innerHeight * 0.0045,
    hi = innerHeight * 0.024;
  if (!at(lo)) return;
  for (let i = 0; i < 7; i++) {
    const m = (lo + hi) / 2;
    if (at(m)) lo = m;
    else hi = m;
  }
  at(lo);
}
// Safari jumps back to the top when a picture is swapped for a new one, so remember how far down she was.
const ROLLS = () =>
  [document.scrollingElement, document.body, $('#desk'), $('#deskbody'), ...$('#deskbody').querySelectorAll('.split, .col')]
    .map((e) => [e, e.scrollTop, e.scrollLeft])
    .filter((x) => x[1] || x[2]);
function still(f) {
  const at = ROLLS();
  f();
  if (!at.length) return;
  const back = () => {
    void document.body.offsetHeight;
    for (const [e, y, x] of at) if (e.isConnected && e.scrollTop !== y) e.scrollTo({ top: y, left: x, behavior: 'instant' });
  };
  back();
  requestAnimationFrame(back);
}
let refit = 0;
const later1 = (ms) => {
  clearTimeout(refit);
  refit = setTimeout(() => still(fit), ms);
};
addEventListener('resize', () => later1(120));
// Something grew after all, a drawing or an answer: make room for it.
const grew = new ResizeObserver(() => {
  const b = $('#deskbody');
  if (phone() && game.classList.contains('work') && b.scrollHeight > b.clientHeight + 3 && !(grew.n > 8)) {
    grew.n = (grew.n || 0) + 1;
    later1(60);
  }
});
function level(b, same) {
  const { d, K } = puzzle(S, solo),
    src = roundOf(S),
    me1 = role(),
    L = S.lvl,
    foot = $('#deskfoot'),
    body = $('#deskbody'),
    rs = b.rounds;
  if (!same) {
    const p = src.npc || b.npc;
    game.classList.toggle('pup', !p || p === 'biscuit');
    stage.setCast(p && p !== 'biscuit' ? [p] : []);
    const say = src.ask || (rs && L.round && !src.npc ? '' : b.ask);
    if (say) {
      stage.say(p || 'biscuit', fill(say));
      audio.speak(say, p);
    } else stage.hush();
    document.body.dataset.want = 'level';
    document.body.dataset.level = b.id;
    document.body.dataset.role = me1;
    const n = VOYAGE[S.ch].beats.filter((x) => x.t === 'level'),
      k = n.indexOf(b) + 1;
    hinted = { at: '', n: 0 };
    $('#desk').dataset.role = me1;
    $('#deskhead').replaceChildren(
      h(
        'div',
        { class: 'headrow' },
        h(
          'div',
          {},
          h('div', { class: 'where' }, `${VOYAGE[S.ch].title}. ${k} of ${n.length}${rs ? `. Round ${L.round + 1} of ${rs.length}` : ''}`),
          h('h2', {}, fill(b.title)),
        ),
        h('div', { class: 'seat' }, h('span', {}, 'You are in'), h('b', {}, roomOf(me1))),
        solo ? btn('Swap seats', swap, 'go soft swap') : null,
      ),
      h('p', { class: 'task' }, src.tell || K.tell[me1]),
    );
    body.className = `k-${src.kind || b.kind} r-${me1}`;
    body.replaceChildren();
    const t0 = S.key,
      kind1 = src.kind || b.kind,
      mates = solo ? [at()] : matesOf(S, at()),
      place = mates.indexOf(at()),
      ctx = {
        at: place,
        do: (a) => {
          if (S.key === t0 && !S.lvl.won && mayDo(kind1, a, place, mates.length)) act({ t: 'move', a });
        },
        keys: (f) => (keyer = f),
      };
    view = K.view[me1](body, d, ctx) || (() => {});
    lastBad = L.bad[0];
    lastNice = L.nice[0];
    window.__duo = { kind: src.kind || b.kind };
    foot.replaceChildren();
    tools(K, me1);
    shared = mates.length > 1 && !b.free ? { kind: kind1, role: me1, names: mates.map((i) => pal(i).name), at: place } : null;
    if (/^Fwoomp/.test(L.bad[1])) {
      note('oops', L.bad[1], L.bad[2]);
      tools(K, me1);
    }
  }
  if (L.asked >= 6 && !L.won && !foot.querySelector('.tools')?.textContent.includes('Skip')) tools(K, me1);
  stage.cell(b.kind === 'cells' ? (L.won || (me1 === 'a' && L.st.out) ? 'open' : 'shut') : null);
  if (b.kind === 'galley' && L.st.asleep && stage.cast.length) {
    stage.setCast([]);
    stage.hush();
  }
  hud(b);
  if (pressing && !K.live)
    later = () => {
      if (S?.key === draw.key && S.lvl) still(() => view(S.lvl.st));
    };
  else if (same) still(() => view(L.st));
  else view(L.st);
  if (!same) {
    fit();
    grew.disconnect();
    grew.n = 0;
    [body, foot, ...body.children].forEach((e) => grew.observe(e));
  } else if (phone() && body.scrollHeight > body.clientHeight + 3) still(fit);
  dealt();
  if (L.bad[0] !== lastBad) {
    lastBad = L.bad[0];
    audio.oops();
    stage.shake();
    note('oops', L.bad[1], L.bad[2]);
    tools(K, me1);
  }
  if (L.nice[0] !== lastNice) {
    lastNice = L.nice[0];
    audio.done();
    note('hint', L.nice[1]);
  }
  if (L.won && !foot.querySelector('.good')) {
    body.classList.add('over');
    keyer = null;
    audio.fanfare();
    stage.confetti();
    foot.querySelector('.tools')?.remove();
    note(
      'good',
      L.won,
      '',
      btn('Next', () => act({ t: 'next' })),
    );
  }
}
// Whoever shares a room with her has the other part of it. Anything that is not hers is marked, again and again, because the puzzles redraw themselves.
let shared = null;
const mateline = h('p', { class: 'mateline' });
function dealt() {
  if (!S?.lvl) shared = null;
  const t = shared ? share($('#deskbody'), shared.kind, shared.role, S.lvl.st, shared.names, shared.at) : '';
  mateline.textContent = t;
  if (t && !mateline.isConnected) $('#deskhead').append(mateline);
  if (!t) mateline.remove();
}
new MutationObserver(() => {
  if (shared && S?.lvl) dealt();
}).observe($('#deskbody'), { childList: true, subtree: true });
for (const e of ['pointerdown', 'click', 'keydown', 'focusin'])
  $('#deskbody').addEventListener(
    e,
    (x) => {
      const q = x.target.closest?.('.notmine');
      if (!q || !shared) return;
      x.stopPropagation();
      if (e !== 'focusin') x.preventDefault();
      else x.target.blur?.();
      if (e === 'click') {
        audio.pluck();
        toast(`${q.dataset.own} has that one.`, 1800);
      }
    },
    true,
  );
// A click only counts if the button is still there when the finger comes up, so hold any redrawing until then.
let pressing = false,
  later = null;
addEventListener('pointerdown', () => (pressing = true), true);
for (const e of ['pointerup', 'pointercancel', 'blur'])
  addEventListener(
    e,
    () => {
      pressing = false;
      const f = later;
      later = null;
      if (f) setTimeout(f, 0);
    },
    true,
  );
function note(cls, msg, extra, next) {
  const foot = $('#deskfoot');
  foot.querySelector('.result')?.remove();
  const r = h(
    'div',
    { class: 'result ' + cls },
    h('div', { role: 'status' }, h('b', {}, fill(msg)), extra ? h('p', {}, extra) : null),
    next || null,
  );
  foot.prepend(r);
  next?.focus({ preventScroll: true });
}
// Hints start vague, and get plainer each time she asks. In a jail break they are about whatever the two of them are stuck on right now.
function tools(K, r) {
  const foot = $('#deskfoot'),
    L = S.lvl;
  foot.querySelector('.tools')?.remove();
  const ask = () => {
      const list = K.hint ? K.hint(puzzle(S, solo).d, L0().st, r) : ['same', ...K.hints[r]],
        at = list[0],
        t = list.slice(1);
      if (hinted.at !== at) hinted = { at, n: 0 };
      const words = t[Math.min(hinted.n, t.length - 1)],
        strip = $('#deskbody .says1');
      if (strip) strip.replaceChildren(h('span', {}, h('b', {}, 'Biscuit whispers: '), words));
      else note('hint', words);
      hinted.n++;
      prog.asked = [...new Set([...(prog.asked || []), S.ch])];
      keep();
      act({ t: 'asked' });
      b.textContent = hinted.n < t.length ? 'Give me a bigger hint' : 'Say that again';
    },
    L0 = () => S.lvl,
    b = btn(hinted.n ? 'Another hint' : 'Give me a hint', ask, 'linkish');
  foot.append(
    h(
      'div',
      { class: 'row tools' },
      b,
      ['dress', 'keypad', 'song', 'maze', 'lights', 'bunks', 'lock', 'cross'].includes(window.__duo.kind)
        ? btn('Start again', () => act({ t: 'again' }), 'linkish')
        : null,
      L.miss >= 4 || L.asked >= 6 ? btn('This one is too hard. Skip it', () => act({ t: 'skip' }), 'linkish') : null,
    ),
  );
}
function hud(b) {
  const x = $('#hud'),
    L = S.lvl,
    rs = b.rounds;
  x.hidden = !rs && !!puzzle(S, solo).K.free;
  const drops = puzzle(S, solo).K.free
    ? ''
    : h(
        'div',
        { class: 'water', role: 'img', 'aria-label': `Water: ${L.air} of ${AIR}` },
        h('b', {}, 'Water'),
        Array.from({ length: AIR }, (_, i) => h('i', { class: i < L.air ? '' : 'dry' })),
      );
  const left = rs ? rs.length - L.round - (L.won ? 1 : 0) : 0;
  x.replaceChildren(
    rs
      ? h(
          'div',
          { class: 'theirs' },
          h('b', {}, b.foeName || WHO[b.npc] || b.title),
          h('span', { class: 'bar' }, h('i', { style: `width:${(100 * left) / rs.length}%` })),
          h('em', {}, left ? `${left} to go` : 'Beaten!'),
        )
      : '',
    drops,
  );
}
function swap() {
  const other = 1 - seat;
  show(
    panel(
      'small',
      h('h1', {}, 'Swap seats'),
      h('p', {}, `Pass the computer over. Next up is ${roomOf(roleOf(S, other))}. No peeking!`),
      h(
        'div',
        { class: 'row mid' },
        first(
          btn('I am ready', () => {
            hide();
            seat = other;
            WHO.me = me().name;
            draw(true);
          }),
        ),
      ),
    ),
    { cls: 'solid' },
  );
}

/* ---------- the crew bar: talking, muting, and quick signals ---------- */
const SIGNALS = ['Say that again?', 'Slow down!', 'Got it!', 'Uh oh.', 'Ha ha!', 'Are you ready?'],
  bar = h('div', { id: 'crew', hidden: true });
stage.el.append(bar);
// The names may need a second row. Whatever is above them moves up.
new ResizeObserver(() => stage.el.style.setProperty('--crewh', `${Math.max(42, bar.offsetHeight)}px`)).observe(bar);
function crew() {
  bar.hidden = !(mode === 'play' && !solo && P.on);
  if (bar.hidden) return;
  const on = P.link.mic === 'on',
    sig = h(
      'button',
      {
        type: 'button',
        class: 'cbtn',
        'aria-expanded': 'false',
        onclick: () => {
          const m = bar.querySelector('.sigs');
          m.hidden = !m.hidden;
          sig.setAttribute('aria-expanded', String(!m.hidden));
        },
      },
      'Signals',
    );
  const mic = h('button', {
    type: 'button',
    class: 'cbtn mic' + (on ? ' on' : ''),
    'aria-label': on ? 'Mute my microphone' : 'Turn on my microphone',
    onclick: () => (on ? P.link.mute() : talk()),
  });
  mic.innerHTML = MIC(!on);
  mic.append(on ? 'Mute' : 'Talk');
  bar.replaceChildren(
    h(
      'div',
      { class: 'sigs', hidden: true },
      SIGNALS.map((t, k) =>
        h(
          'button',
          {
            type: 'button',
            class: 'pill',
            onclick: () => {
              const m = { t: 'sig', k };
              if (P.link?.host) P.link.all({ ...m, from: 0 });
              else P.link?.send(m);
              signal(k, null);
              bar.querySelector('.sigs').hidden = true;
            },
          },
          t,
        ),
      ),
    ),
    mic,
    sig,
    ...P.others().map((c) => h('span', { class: 'pal', 'data-seat': c.seat }, c.name)),
  );
}
// who: whoever sent it, or nobody if she did.
function signal(k, who) {
  stage.el.querySelectorAll('.sig1').forEach((x) => x.remove());
  const x = h('div', { class: 'sig1 ' + (who ? 'theirs' : 'mine') }, h('b', {}, (who || me()).name), SIGNALS[k]);
  stage.el.append(x);
  if (who) audio.pop();
  setTimeout(() => x.remove(), 3600);
}
setInterval(() => {
  if (!P.on || solo) {
    audio.busy.voice = false;
    return;
  }
  const t = P.talking;
  audio.busy.voice = Object.keys(t).length > 0 || P.link.mic === 'on';
  if (bar.hidden) return;
  bar.querySelector('.mic')?.classList.toggle('loud', !!t[P.seat]);
  bar.querySelectorAll('.pal').forEach((x) => x.classList.toggle('loud', !!t[x.dataset.seat]));
  if (S)
    others().forEach((i, k) => {
      const f = stage.folk[['friend', 'friend2', 'friend3'][k]];
      if (f) f.talking = !!t[S.team[i]] || f.talking;
    });
  if (mode === 'play') stage.player.talking = !!t[P.seat] || stage.player.talking;
}, 140);
let lost = false;
function lostCard() {
  lost = true;
  audio.oops();
  crew();
  show(
    panel(
      'small',
      h('h1', {}, 'The signal is all bubbles'),
      h(
        'p',
        {},
        P.host
          ? 'Everybody else has dropped out. As soon as one of them is back, you will carry on from right here.'
          : `${P.hostName} has dropped out. You will carry on from right here as soon as you find each other.`,
      ),
      h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
      h(
        'div',
        { class: 'row mid' },
        btn(
          'Stop playing',
          () => {
            P.stop(true);
            title();
          },
          'go soft',
        ),
      ),
    ),
  );
}
// Two who share a room type into the same boxes.
let typing = false;
$('#deskbody').addEventListener('input', (e) => {
  if (typing || solo || !S?.lvl || !P.on) return;
  const i = [...$('#deskbody').querySelectorAll('input')].indexOf(e.target);
  if (i < 0 || matesOf(S, at()).length < 2) return;
  const m = { t: 'type', key: S.key, r: role(), i, v: e.target.value.slice(0, 30) };
  if (P.link.host) P.link.all(m);
  else P.link.send(m);
});
function typed(m) {
  if (!S?.lvl || m.key !== S.key || m.r !== role()) return;
  const n = $('#deskbody').querySelectorAll('input')[m.i];
  if (!n || n.value === m.v) return;
  typing = true;
  n.value = String(m.v).slice(0, 30);
  n.dispatchEvent(new Event('input', { bubbles: true }));
  typing = false;
}

/* ---------- menus ---------- */
function pause() {
  if (mode !== 'play' || !ov.hidden) return;
  audio.hush();
  show(
    [
      panel(
        'small',
        h('h1', {}, 'Paused'),
        solo ? null : h('p', {}, `${theirs()} ${others().length > 1 ? 'are' : 'is'} still playing.`),
        h(
          'div',
          { class: 'menu' },
          playBtn(hide),
          solo
            ? null
            : btn(
                'Friends',
                () =>
                  P.menu(() => {
                    hide();
                    pause();
                  }),
                'go soft',
              ),
          btn(P.guest ? 'Leave the party' : 'Stop playing', stopAll, 'go soft'),
        ),
      ),
      ...corners(homeward, () =>
        grownups(() => {
          hide();
          pause();
        }),
      ),
    ],
    { esc: hide },
  );
}
function grownups(back) {
  const p = (t) => h('p', {}, t);
  show(
    panel(
      '',
      h('h1', {}, 'Settings'),
      sounds(),
      h('h2', {}, 'For parents'),
      p(
        'Two to four players each see a part of a puzzle, and have to describe it to each other. It practices clear explaining, careful listening, and asking good questions, along with some logic, fractions, and maps. They trade places after every puzzle, so different ages can play together.',
      ),
      h('h2', {}, 'Who can join'),
      p(
        'Only somebody with the secret words, and only after the player who opened the room says yes. It holds four people. There is no list of rooms, no matching with strangers, and nowhere to type a message. The words are new every time. Please share them only with people you know.',
      ),
      h('h2', {}, 'Talking'),
      p(
        'The microphone is off until each player turns it on, and the browser asks first. Sound goes straight from one device to the next, encrypted. It is never recorded, and it does not pass through us. Headphones help if there is an echo.',
      ),
      h('h2', {}, 'How it connects'),
      p(
        'There is no game server. Public meeting points run by volunteers introduce the devices to each other, and then they connect directly. That means each device can see the internet address of the others, as in most video calls. Some school, office, and phone networks block this kind of connection. Sharing one computer always works.',
      ),
      h('h2', {}, 'Chapters'),
      h(
        'div',
        { class: 'row' },
        (() => {
          const b = h(
            'button',
            {
              class: 'pill',
              type: 'button',
              'aria-pressed': String(prog.unlockAll),
              onclick: () => {
                prog.unlockAll = !prog.unlockAll;
                keep();
                b.setAttribute('aria-pressed', String(prog.unlockAll));
              },
            },
            'Unlock everything',
          );
          return b;
        })(),
        btn(
          'Start over from the beginning',
          () => {
            prog = fresh();
            keep();
            toast('Back to the beginning.');
          },
          'linkish',
        ),
      ),
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', back))),
    ),
    { esc: back },
  );
}

addEventListener('keydown', (e) => {
  P.link?.unblock();
  if (e.key === 'Escape') {
    if (!ov.hidden) onEsc && onEsc();
    else pause();
    return;
  }
  if (!ov.hidden || e.repeat || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
  const w = document.body.dataset.want;
  if (w === 'level' && keyer) keyer(e);
  if (w === 'pick' && /^[1-3]$/.test(e.key)) goon.querySelectorAll('.pickb')[+e.key - 1]?.click();
  if (w === 'space' && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    waitGo.go?.();
  }
});
addEventListener('pointerdown', () => P.link?.unblock());
$('#menuBtn').onclick = pause;
if (!keep()) toast('This browser is blocking saved data, so progress will be lost when the page closes.', 8000);
window.__sub = {
  get S() {
    return S;
  },
  get role() {
    return S?.lvl ? role() : null;
  },
  get at() {
    return at();
  },
  get P() {
    return P;
  },
  solo: () => solo,
};
// Came through the door with friends, or loaded the page again in the middle of a game?
{
  const had = room.get();
  title();
  const old = P.begin(null);
  if (old) {
    if (had?.S && had.code === old.code && sane(had.S) && old.host) {
      S = had.S;
      room.set(had);
      mode = 'play';
      lostCard();
    } else {
      mode = 'aboard';
      aboard();
    }
  }
}
