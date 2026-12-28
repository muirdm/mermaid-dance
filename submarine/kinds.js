// The two-player puzzles. "a" is the engine room and "b" is the map room, and each one only gets half of what they need.
// make(r, lv) invents a puzzle, init(d) is how it starts, act(d, st, a, role, now) is the only way to change it,
// plan(d, st) is the next right move (used by the tests), and tap(d, a) says how to click that move.
import { h, btn } from '../js/ui.js';
import * as audio from '../js/audio.js';
import { creature } from '../js/creatures.js';
import { WHO } from '../js/story.js';
import { val, mul, q, Q, html } from '../math/frac.js';
import { thing, NAME, THINGS, DOODLES, LOOK, PARTS, PART, portrait, PCOL, pipe, LEVER, lever, robot, pic } from './art.js';
import { OBJ } from '../mystery/objects.js';
import { cells, galley, cabin } from './escape.js';
import { sandwich, pump, tiles, sketch, tubes, knot, nod, spot, ping, taboo, cross, mind, noises, jinx, steer } from './more.js';
const range = (n) => Array.from({ length: n }, (_, i) => i),
  ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth'],
  cap = (s) => s[0].toUpperCase() + s.slice(1);
const bad = (st, msg, tip) => ({ st, bad: [msg, tip] }),
  num = (cls, i, label) =>
    h('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', class: cls, 'data-i': i, 'aria-label': label });
const enter = (ins, go) =>
  ins.forEach(
    (n, i) =>
      (n.onkeydown = (e) => {
        if (e.key === 'Enter') ins[i + 1] ? ins[i + 1].focus() : go();
      }),
  );
const raw = (html0, cls = '', tag = 'span') => h(tag, { class: cls, html: html0 }),
  perms = (n) => {
    const out = [],
      go = (a, l) =>
        l.length
          ? l.forEach((x, i) =>
              go(
                [...a, x],
                l.filter((_, j) => j !== i),
              ),
            )
          : out.push(a);
    go([], range(n));
    return out;
  };

/* ---------- pipes: one of them must be pulled, and the book says which ---------- */
const COL = Object.keys(PCOL).slice(0, 5),
  FACES = ['happy', 'grumpy', 'sleepy'];
const RULE = [
  (r, n) => {
    const c = r.pick(COL),
      k = r.int(0, n - 1);
    return { t: `If there are no ${c} pipes at all`, go: `pull the ${ORD[k]} pipe`, f: (p) => !p.some((x) => x.c === c), at: () => k };
  },
  (r) => {
    const c = r.pick(COL);
    return {
      t: `If there is more than one ${c} pipe`,
      go: `pull the last ${c} one`,
      f: (p) => p.filter((x) => x.c === c).length > 1,
      at: (p) => p.map((x) => x.c).lastIndexOf(c),
    };
  },
  (r, n) => {
    const c = r.pick(COL),
      k = r.int(0, n - 2);
    return { t: `If the last pipe is ${c}`, go: `pull the ${ORD[k]} pipe`, f: (p) => p[p.length - 1].c === c, at: () => k };
  },
  (r) => {
    const f = r.pick(FACES);
    return {
      t: `If exactly one pipe looks ${f}`,
      go: `pull the ${f} one`,
      f: (p) => p.filter((x) => x.f === f).length === 1,
      at: (p) => p.findIndex((x) => x.f === f),
    };
  },
  () => ({
    t: 'If exactly one pipe is wearing a hat',
    go: 'pull the one in the hat',
    f: (p) => p.filter((x) => x.h).length === 1,
    at: (p) => p.findIndex((x) => x.h),
  }),
  (r, n) => {
    const a = r.pick(FACES),
      b = r.pick(FACES.filter((x) => x !== a)),
      k = r.int(0, n - 1);
    return {
      t: `If there are more ${a} pipes than ${b} ones`,
      go: `pull the ${ORD[k]} pipe`,
      f: (p) => p.filter((x) => x.f === a).length > p.filter((x) => x.f === b).length,
      at: () => k,
    };
  },
];
export const pipes = {
  tell: { a: 'One of these pipes has to come out.', b: 'There is an old book in the map room. This page has fallen open.' },
  hints: {
    a: [
      'One of these pipes has to be pulled out, and the other player has the instructions. Tell them about the pipes: how many, what colors, what faces.',
      'Start on the left. Say the color, the face, and whether it has a hat.',
    ],
    b: [
      'Ask about the pipes. Then read the rules from the top, and stop at the first one that is true.',
      'If a rule is not true, skip it. Use the first one that IS true, even if a later one is true as well.',
    ],
  },
  make(r, lv) {
    const n = 3 + Math.min(lv, 3),
      p = range(n).map(() => ({ c: r.pick(COL), f: r.pick(FACES), h: r.int(0, 3) === 0 })),
      rules = r
        .mix(RULE)
        .slice(0, 2 + lv)
        .map((f) => f(r, n)),
      k = r.int(0, n - 1);
    rules.push({ t: 'If none of those are true', go: `pull the ${ORD[k]} pipe`, f: () => true, at: () => k });
    return { p, rules, lv, idx: rules.findIndex((x) => x.f(p)) };
  },
  fair: (d) => d.idx > 0 && new Set(d.p.map((x) => x.c)).size > 1 && new Set(d.rules.map((x) => x.at(d.p))).size > 1,
  target: (d) => d.rules[d.idx].at(d.p),
  init: () => ({}),
  plan: (d) => ['a', { i: pipes.target(d) }],
  tap: (d, a) => [['click', `.pp[data-i="${a.i}"]`]],
  act: (d, st, a) =>
    a.i === pipes.target(d)
      ? { st, won: true }
      : bad(st, 'That was a perfectly good pipe. Now it is crying.', 'Go through the rules again, from the top.'),
  view: {
    a: (host, d, ctx) => {
      host.append(
        h(
          'div',
          { class: 'pipes' },
          d.p.map((x, i) =>
            h('button', {
              class: 'pp',
              type: 'button',
              'data-i': i,
              'aria-label': `Pipe ${i + 1}: ${x.c}, ${x.f}${x.h ? ', in a hat' : ''}`,
              onclick: () => ctx.do({ i }),
              html: pipe(x),
            }),
          ),
        ),
      );
    },
    b: (host, d) => {
      host.append(
        page(
          'If a pipe starts to whistle',
          h(
            'ol',
            { class: 'steps1' },
            d.rules.map((x) => h('li', {}, `${x.t}, `, h('b', {}, `${x.go}.`))),
          ),
          h('p', { class: 'lab' }, 'The FIRST true one, mind. Not the second. Remember Barry.'),
        ),
      );
    },
  },
};
const page = (title, ...k) => h('div', { class: 'page' }, h('h3', {}, title), ...k);

/* ---------- dress: one player has the picture, the other has the wardrobe ---------- */
export const dress = {
  tell: { a: 'A very old photo. It says: OUR CAPTAIN, ON A GOOD DAY.', b: 'Somebody has dressed the wax captain all wrong.' },
  hints: {
    a: [
      'This is what the captain is meant to look like. The other player has the wardrobe. Describe EVERYTHING.',
      'Go from the top down: hat, eyes, mouth, color, pattern, and what they are holding.',
    ],
    b: [
      'The other player can see the captain. Ask questions, and make this one match.',
      'Ask about one thing at a time. Hat? How many eyes? What sort of mouth?',
    ],
  },
  make(r, lv) {
    const use = r.mix(PARTS).slice(0, 3 + lv),
      f = Object.fromEntries(
        PARTS.map((k) => [k, use.includes(k) ? r.int(k === 'skin' ? 0 : 1, LOOK[k].length - 1) : k === 'eyes' ? 1 : 0]),
      );
    return { f };
  },
  init: () => ({ f: Object.fromEntries(PARTS.map((k) => [k, k === 'eyes' ? 1 : 0])) }),
  plan(d, st) {
    const k = PARTS.find((x) => st.f[x] !== d.f[x]);
    return ['b', k ? { k, v: d.f[k] } : { go: 1 }];
  },
  tap: (d, a) => (a.go ? [['click', '.serve']] : [['click', `.opt1[data-k="${a.k}"][data-v="${a.v}"]`]]),
  act(d, st, a) {
    if (a.k) return { st: { f: { ...st.f, [a.k]: a.v } } };
    const w = PARTS.filter((k) => st.f[k] !== d.f[k]).length;
    return w
      ? bad(st, w === 1 ? 'So close! Just one thing is wrong.' : `${w} things are not right yet.`, 'Go over it again from the top.')
      : { st, won: true };
  },
  view: {
    a: (host, d) => {
      host.append(h('div', { class: 'frame', html: portrait(d.f) }));
    },
    b: (host, d, ctx) => {
      const doll = h('div', { class: 'frame small' }),
        rows = PARTS.map((k) =>
          h(
            'div',
            { class: 'wrow' },
            h('b', {}, PART[k]),
            h(
              'div',
              { class: 'row' },
              LOOK[k].map(([t], v) =>
                h(
                  'button',
                  { type: 'button', class: 'pill opt1', 'data-k': k, 'data-v': v, onclick: () => ctx.do({ k, v }) },
                  cap(
                    t
                      .replace(/^(a|an|holding|on their head) /, '')
                      .replace(/^a /, '')
                      .replace(' on their head', ''),
                  ),
                ),
              ),
            ),
          ),
        );
      host.append(
        h('div', { class: 'split' }, doll, h('div', { class: 'col' }, rows)),
        h(
          'div',
          { class: 'row mid' },
          btn('That is the captain!', () => ctx.do({ go: 1 }), 'go serve'),
        ),
      );
      return (st) => {
        doll.innerHTML = portrait(st.f);
        host.querySelectorAll('.opt1').forEach((b) => b.setAttribute('aria-pressed', String(st.f[b.dataset.k] === +b.dataset.v)));
      };
    },
  },
};

/* ---------- keypad: doodles nobody has a name for ---------- */
export const keypad = {
  tell: { a: 'Four buttons, and no names on any of them.', b: 'Four lists. Somebody thought they were important.' },
  hints: {
    a: [
      'Four buttons, with no names on them. Describe them to the other player, who knows what order to press them in.',
      'Say what shape the body is, and what is on top of its head.',
    ],
    b: [
      'Only ONE of these lists has all four of their buttons in it. Find it, then tell them the order, from top to bottom.',
      'Ask about one button, and cross off the lists that do not have it. Then ask about the next one.',
    ],
  },
  make(r, lv) {
    const all = r.mix(range(24)),
      col = all.slice(0, 6),
      four = r.mix(col).slice(0, 4),
      n = 3 + Math.min(lv, 3),
      cols = range(n - 1).map(() => {
        const keep = r.mix(four).slice(0, r.int(2, 3));
        return r.mix([...keep, ...r.mix(range(24).filter((x) => !four.includes(x))).slice(0, 6 - keep.length)]);
      });
    const at = r.int(0, n - 1);
    cols.splice(at, 0, col);
    return { four, cols, order: col.filter((x) => four.includes(x)) };
  },
  fair: (d) => d.cols.filter((c) => d.four.every((x) => c.includes(x))).length === 1,
  init: () => ({ n: 0 }),
  plan: (d, st) => ['a', { k: d.order[st.n] }],
  tap: (d, a) => [['click', `.dk[data-k="${a.k}"]`]],
  act(d, st, a) {
    if (d.order.indexOf(a.k) < st.n) return { st };
    if (a.k !== d.order[st.n]) return bad({ n: 0 }, 'BZZZT. All of the buttons pop back out.', 'Start again from the first one.');
    return st.n === 3 ? { st: { n: 4 }, won: true } : { st: { n: st.n + 1 } };
  },
  view: {
    a: (host, d, ctx) => {
      const bs = d.four.map((k) =>
        h('button', {
          type: 'button',
          class: 'dk',
          'data-k': k,
          'aria-label': 'A doodle button',
          onclick: () => ctx.do({ k }),
          html: DOODLES[k].svg,
        }),
      );
      host.append(h('div', { class: 'keys' }, bs), '');
      return (st) => bs.forEach((b, i) => b.classList.toggle('lit', d.order.indexOf(d.four[i]) < st.n));
    },
    b: (host, d) => {
      host.append(
        h(
          'div',
          { class: 'lists' },
          d.cols.map((c, i) =>
            h(
              'button',
              { type: 'button', class: 'list1', onclick: (e) => e.currentTarget.classList.toggle('out') },
              h('b', {}, `List ${i + 1}`),
              c.map((k) => raw(DOODLES[k].svg)),
            ),
          ),
        ),
        h('p', { class: 'lab' }, 'Click a list to cross it off.'),
      );
    },
  },
};

/* ---------- heave: both at the very same moment ---------- */
const LV = Object.keys(LEVER),
  GAP = 2000;
export const heave = {
  live: true,
  tell: {
    a: 'Get the anchor up. Everybody has to pull at the same time.',
    b: 'Get the anchor up. Everybody has to pull at the same time.',
  },
  hints: {
    a: [
      'You have to pull TOGETHER. But the note that says which lever you pull is in the other room. Tell them theirs, find out yours, count to three, and pull!',
      'One of you says "three, two, one, PULL!" Pull on the word PULL.',
    ],
    b: [
      'You have to pull TOGETHER. But the note that says which lever you pull is in the other room. Tell them theirs, find out yours, count to three, and pull!',
      'One of you says "three, two, one, PULL!" Pull on the word PULL.',
    ],
  },
  both: true,
  make: (r, lv) => ({ seq: range(1 + lv).map(() => ({ a: r.pick(LV), b: r.pick(LV) })) }),
  init: () => ({ n: 0 }),
  act(d, st, a, role, now, w = { at: 0, all: 2 }) {
    const want = d.seq[st.n];
    if (a.c !== want[role])
      return bad({ n: st.n }, `CLUNK. The ${a.c} lever was the wrong one.`, 'Each of you has to tell the other which one to pull.'); // Everybody pulls, and all of them at once. With two in a room, both of them have to.
    const mine = role + (w.at || ''),
      pulls = Object.entries(st).filter(([k]) => /^[ab]\d?$/.test(k) && k !== mine),
      first = Math.min(...pulls.map(([, t]) => t));
    if (pulls.length && !d.solo && now - first > GAP)
      return { st: { n: st.n, [mine]: now }, nice: 'Nearly! That was not quite together. Count down out loud, and try again.' };
    if (pulls.length + 1 < w.all) return { st: { ...st, [mine]: now } };
    return st.n + 1 === d.seq.length
      ? { st: { n: st.n + 1 }, won: true }
      : { st: { n: st.n + 1 }, nice: 'HEAVE! That one is done. Here comes the next one.' };
  },
  plan: (d, st) => (!st.a ? ['a', { c: d.seq[st.n].a }] : ['b', { c: d.seq[st.n].b }]),
  tap: (d, a) => [['click', `.lv1[data-c="${a.c}"]`]],
  view: { a: (host, d, ctx) => heaveView(host, d, ctx, 'a'), b: (host, d, ctx) => heaveView(host, d, ctx, 'b') },
};
// The levers are drawn once and only ever change class. Redrawing one while a finger is on it would make the browser forget the click.
function heaveView(host, d, ctx, me) {
  const oth = me === 'a' ? 'b' : 'a',
    note = h('div', { class: 'tellnote' }),
    pips = h('div', { class: 'pips1' }),
    who = h('p', { class: 'pulled', role: 'status' });
  let mine = 0,
    theirs = 0,
    now = false,
    t = 0,
    t2 = 0,
    n = -1;
  const pull = (b, c) => {
    b.classList.add('down');
    clearTimeout(b.t);
    b.t = setTimeout(() => b.classList.remove('down'), 450);
    audio.pluck();
    ctx.do({ c });
  };
  // It counts from the moment the button goes down, not when it comes back up. The click is only for keyboards.
  const bs = LV.map((c) =>
    h('button', {
      type: 'button',
      class: 'lv1',
      'data-c': c,
      'aria-label': `The ${c} lever`,
      onpointerdown: (e) => {
        if (!e.button) pull(e.currentTarget, c);
      },
      onclick: (e) => {
        if (!e.detail) pull(e.currentTarget, c);
      },
      html: lever(c),
    }),
  );
  host.append(note, h('div', { class: 'levers' }, bs), who, pips);
  return (st) => {
    const w = d.seq[Math.min(st.n, d.seq.length - 1)];
    if (st.n !== n) {
      n = st.n;
      bs.forEach((b) => b.classList.remove('held'));
      note.replaceChildren(
        h('span', {}, 'A note says: '),
        h('b', { style: `--c:${LEVER[w[oth]]}` }, `the OTHER room pulls ${w[oth].toUpperCase()}`),
      );
      pips.replaceChildren(...d.seq.map((_, i) => h('i', { class: i < st.n ? 'on' : '' })));
    }
    // Two computers never quite agree on the time, so each one counts down for itself from when it hears about a pull.
    if ((st[me] || 0) !== mine) {
      mine = st[me] || 0;
      clearTimeout(t);
      bs.forEach((b) => b.classList.toggle('held', !!mine && b.dataset.c === w[me]));
      if (mine && !d.solo)
        t = setTimeout(() => {
          bs.forEach((b) => b.classList.remove('held'));
          say();
        }, GAP);
    }
    if ((st[oth] || 0) !== theirs) {
      theirs = st[oth] || 0;
      now = !!theirs;
      clearTimeout(t2);
      if (now && !d.solo)
        t2 = setTimeout(() => {
          now = false;
          say();
        }, GAP);
    }
    say();
    function say() {
      const m = bs.some((b) => b.classList.contains('held')),
        o = now;
      who.textContent = m ? 'You are pulling! Hold on...' : o ? 'The other player is pulling! NOW!' : 'Nobody is pulling.';
      who.classList.toggle('hot', m || o);
    }
  };
}

/* ---------- song: what does the whale want? ---------- */
const MOOD = [
    'It is hungry.',
    'It has lost its mom.',
    'It has a cold.',
    'It is telling a joke.',
    'It is in love with the submarine.',
    'It wants to know what time it is.',
    'It is bored.',
    'It thinks we are its cousin.',
  ],
  NOTE = ['Low', 'Middle', 'High'],
  PITCH = [50, 57, 64];
const wave = (s, cls = 'wv') =>
  pic(
    s
      .map(
        (v, i) =>
          `<path d="M${10 + i * 34} ${78 - v * 30} h22" stroke="#2f6fa8" stroke-width="13" stroke-linecap="round"/>${i ? `<path d="M${10 + i * 34 - 12} ${78 - s[i - 1] * 30} L${10 + i * 34} ${78 - v * 30}" stroke="#2f6fa8" stroke-width="3" opacity=".4"/>` : ''}`,
      )
      .join(''),
    `0 0 ${s.length * 34 + 8} 96`,
    cls,
  );
const sing = (s) => s.forEach((v, i) => audio.note(PITCH[v], i * 0.42, 0.5));
export const song = {
  tell: { a: 'Something is singing at you, and waiting for an answer.', b: 'A book called SONGS OF THE DEEP. It is well thumbed.' },
  hints: {
    a: [
      'Something is singing outside! Tell the other player how the song goes: which notes are low, middle, and high. Then sing back what they tell you.',
      'Say it like this: low, low, high, middle.',
    ],
    b: [
      'The other player can hear a song. Find it in the book, and tell them which notes to sing back.',
      'Ask for the first note. Cross off every song that starts with something else. Then ask for the next.',
    ],
  },
  make(r, lv) {
    const n = 3 + lv,
      m = 4 + Math.min(lv, 3),
      t = range(n).map(() => r.int(0, 2)),
      songs = [t],
      key = (s) => s.join('');
    while (songs.length < m) {
      const s = t.slice();
      range(r.int(1, 2)).forEach(() => (s[r.int(0, n - 1)] = r.int(0, 2)));
      if (!songs.some((x) => key(x) === key(s))) songs.push(s);
    }
    const moods = r.mix(MOOD),
      back = [];
    while (back.length < m) {
      const s = range(2 + lv).map(() => r.int(0, 2));
      if (!back.some((x) => key(x) === key(s))) back.push(s);
    }
    const list = r.mix(songs.map((s, i) => ({ s, say: moods[i], back: back[i] })));
    return { t, list, i: list.findIndex((x) => x.s === t), hide: lv > 2 };
  },
  fair: (d) => new Set(d.t).size > 1,
  init: () => ({ got: [] }),
  plan: (d, st) => ['a', { v: d.list[d.i].back[st.got.length] }],
  tap: (d, a) => [['click', `.nt[data-v="${a.v}"]`]],
  act(d, st, a) {
    const w = d.list[d.i].back,
      got = [...st.got, a.v];
    if (a.v !== w[st.got.length])
      return bad({ got: [] }, 'The song stops. Whatever it is, it sounds offended.', 'Start your answer again, from the first note.');
    return got.length === w.length ? { st: { got }, won: true } : { st: { got } };
  },
  view: {
    a: (host, d, ctx) => {
      const got = h('div', { class: 'row mid gotn' }),
        show = h('div', { class: 'sonar' }),
        play = () => {
          sing(d.t);
          show.innerHTML = wave(d.t, 'wv');
          show.querySelectorAll('path').forEach((p, i) => (p.style.animationDelay = `${Math.floor((i + 1) / 2) * 0.42}s`));
          show.classList.remove('go');
          void show.offsetWidth;
          show.classList.add('go');
          show.classList.toggle('fades', d.hide);
        };
      host.append(
        show,
        h('div', { class: 'row mid' }, btn('Hear the song again', play, 'pill')),
        h('h3', { class: 'ctr' }, 'Sing back'),
        h(
          'div',
          { class: 'sing1' },
          [2, 1, 0].map((v) =>
            h(
              'button',
              {
                type: 'button',
                class: 'nt',
                'data-v': v,
                onclick: () => {
                  audio.note(PITCH[v], 0, 0.4);
                  ctx.do({ v });
                },
              },
              NOTE[v],
            ),
          ),
        ),
        got,
      );
      setTimeout(play, 350);
      return (st) =>
        got.replaceChildren(...d.list[d.i].back.map((_, i) => h('span', { class: 'nn' }, st.got[i] === undefined ? '' : NOTE[st.got[i]])));
    },
    b: (host, d) => {
      host.append(
        page(
          'Songs of the deep',
          h(
            'table',
            { class: 'songs' },
            d.list.map((x) =>
              h(
                'tr',
                { onclick: (e) => e.currentTarget.classList.toggle('out') },
                h('td', { html: wave(x.s) }),
                h('td', {}, x.say),
                h('td', {}, 'Sing back: ', h('b', {}, x.back.map((v) => NOTE[v].toLowerCase()).join(', '))),
              ),
            ),
          ),
        ),
        h('p', { class: 'lab' }, 'Click a song to cross it off.'),
      );
    },
  },
};

/* ---------- leaks: the map knows where they are, but not what to call it ---------- */
const GW = 7,
  GH = 5;
export const leaks = {
  tell: { a: 'There are leaks behind this wall. Somewhere.', b: 'A chart of the wall in the engine room.' },
  hints: {
    a: [
      'There are leaks behind these squares, but you cannot see them. The other player can. Find out which squares to patch.',
      'Ask which thing it is close to. Then: above, below, left, or right? How many squares?',
    ],
    b: [
      'You can see the leaks. The other player cannot. Use the things on the map to tell them where to look.',
      'Say something like: go to the duck, then two squares to the right, then one up.',
    ],
  },
  make(r, lv) {
    const cells = r.mix(range(GW * GH)),
      n = 4 + Math.min(lv, 2),
      marks = r
        .mix(THINGS)
        .slice(0, n)
        .map((k, i) => ({ k, at: cells[i] }));
    const rest = cells.slice(n),
      near = (c) => marks.some((m) => Math.abs((m.at % GW) - (c % GW)) + Math.abs(Math.floor(m.at / GW) - Math.floor(c / GW)) === 1);
    return { marks, bad: (lv === 1 ? [...rest.filter(near), ...rest] : rest).slice(0, 2 + lv), turn: lv > 2 };
  },
  fair: (d) => new Set(d.bad).size === d.bad.length,
  init: () => ({ ok: [] }),
  plan: (d, st) => ['a', { c: d.bad.find((x) => !st.ok.includes(x)) }],
  tap: (d, a) => [['click', `.gc[data-c="${a.c}"]`]],
  act(d, st, a) {
    if (st.ok.includes(a.c)) return { st };
    if (!d.bad.includes(a.c))
      return bad(
        st,
        'There was no leak there. There is now.',
        d.turn ? 'Are you both holding your maps the same way up?' : 'Start from something you can both see, and count the squares.',
      );
    const ok = [...st.ok, a.c];
    return ok.length === d.bad.length ? { st: { ok }, won: true } : { st: { ok }, nice: `Patched! ${d.bad.length - ok.length} to go.` };
  },
  view: { a: (host, d, ctx) => leakGrid(host, d, ctx, false), b: (host, d, ctx) => leakGrid(host, d, ctx, true) },
};
function leakGrid(host, d, ctx, see) {
  const ids = range(GW * GH),
    order = !see && d.turn ? ids.slice().reverse() : ids,
    cs = order.map((c) => {
      const m = d.marks.find((x) => x.at === c);
      return h(see ? 'div' : 'button', {
        class: 'gc' + (see && d.bad.includes(c) ? ' drip' : ''),
        'data-c': c,
        type: see ? null : 'button',
        'aria-label': m ? NAME[m.k] : 'Empty square',
        onclick: see || m ? null : () => ctx.do({ c }),
        html: m ? thing(m.k) : see && d.bad.includes(c) ? '<i class="lk"></i><i class="lk"></i><i class="lk"></i>' : '',
      });
    });
  host.append(
    h('div', { class: 'lgridw' + (see ? ' chart1' : '') }, cs),
    h(
      'p',
      { class: 'lab' },
      see
        ? 'The bubbling squares are the leaks.'
        : d.turn
          ? 'Click a square to patch it. This panel might be upside down. Nobody is sure.'
          : 'Click a square to patch it.',
    ),
  );
  return (st) => cs.forEach((x) => x.classList.toggle('patched', st.ok.includes(+x.dataset.c)));
}

/* ---------- dials: a big table of numbers ---------- */
const MACH = [
    [
      'the kettle',
      '<path d="M22 40 H70 L78 86 H14Z" fill="#8fb4c9"/><path d="M70 50 L92 38 L76 66" fill="#8fb4c9"/><path d="M28 40 Q46 6 64 40" fill="none"/>',
    ],
    ['the tuba', '<path d="M20 14 H76 L58 40 V66 Q58 88 38 88 Q18 88 18 68 V54" fill="#ffd45e"/>'],
    [
      'the big cog',
      '<path d="M42 8 h16 l3 13 l12 5 l11 -7 l10 13 l-8 11 l3 12 l11 5 l-4 15 l-13 1 l-9 9 l1 13 l-16 3 l-7 -11 h-12 l-8 10 l-14 -7 l3 -13 l-7 -10 l-13 -3 l1 -16 l13 -3 l6 -11 l-5 -12 l13 -9 l10 8z" fill="#c9a6ff"/><circle cx="50" cy="52" r="15" fill="#fff"/>',
    ],
    [
      'the bathtub',
      '<path d="M8 50 H92 Q92 86 68 86 H32 Q8 86 8 50Z" fill="#fff"/><path d="M20 50 V24 Q20 14 32 16" fill="none"/><path d="M28 86 l-5 8 M72 86 l5 8"/>',
    ],
    [
      'the toaster',
      '<rect x="12" y="38" width="76" height="46" rx="12" fill="#ff9d7a"/><path d="M28 38 V22 Q50 10 72 22 V38" fill="#e0b070"/><path d="M80 52 V68"/>',
    ],
    [
      'the jelly jar',
      '<path d="M30 10 H70 V24 H30Z" fill="#c98a2e"/><path d="M26 24 H74 Q82 40 82 60 V84 Q82 92 74 92 H26 Q18 92 18 84 V60 Q18 40 26 24Z" fill="#ff9fc0"/>',
    ],
  ].map(([n, s]) => [n, `<g stroke="#2a1838" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">${s}</g>`]),
  LAMP = { red: '#f0604f', yellow: '#ffcf4a', green: '#5fb866', blue: '#4f97ea' };
export const dials = {
  tell: { a: 'Everything needs setting up, and every machine wants a number.', b: 'A page of settings, with a coffee stain on it.' },
  hints: {
    a: [
      'Every machine has a light on it. Tell the other player which machine, and what color. They have the numbers.',
      'Do one machine at a time. What is it, what color is the light, and how many bolts?',
    ],
    b: [
      'Ask which machines they have, and what color each light is. Then look it up.',
      'Find the machine on the left, and slide along to the color. Do not forget the note at the bottom!',
    ],
  },
  make(r, lv) {
    const all = r.mix(range(MACH.length)),
      cols = Object.keys(LAMP),
      tab = {};
    all.forEach((m) => (tab[m] = Object.fromEntries(cols.map((c) => [c, r.int(2, 9)]))));
    const on = all.slice(0, 2 + Math.min(lv, 2)).map((m) => ({ m, c: r.pick(cols), b: r.int(2, 6) }));
    return { all: all.slice(0, 5 + (lv > 1)), tab, on, rule: lv === 1 ? 0 : lv === 2 ? 1 : 2, plus: r.int(3, 9), red: r.pick(cols) };
  },
  want: (d) =>
    d.on.map((x) => {
      const v = d.tab[x.m][x.c];
      return d.rule === 0 ? v : d.rule === 1 ? v + x.b : x.c === d.red ? v * x.b - d.plus : v * x.b;
    }),
  fair: (d) => dials.want(d).every((v) => v > 0) && (d.rule < 2 || d.on.some((x) => x.c === d.red)),
  init: () => ({}),
  plan: (d) => ['a', { v: dials.want(d) }],
  tap: (d, a) => [...a.v.map((v, i) => ['type', `.dv[data-i="${i}"]`, String(v)]), ['click', '.serve']],
  act(d, st, a) {
    const w = dials.want(d),
      k = w.findIndex((v, i) => a.v[i] !== v);
    return k < 0
      ? { st, won: true }
      : bad(
          st,
          `${cap(MACH[d.on[k].m][0])} makes a rude noise. ${a.v[k] || 'Nothing'} is not right.`,
          d.rule ? 'Did you do what the note at the bottom of the table says?' : 'Check the color of the light, and look it up again.',
        );
  },
  view: {
    a: (host, d, ctx) => {
      const ins = d.on.map((x, i) => num('dv', i, `Number for ${MACH[x.m][0]}`)),
        go = () => {
          const v = ins.map((n) => parseInt(n.value, 10) || 0);
          ctx.do({ v });
        };
      enter(ins, go);
      host.append(
        h(
          'div',
          { class: 'machs' },
          d.on.map((x, i) =>
            h(
              'div',
              { class: 'mch' },
              h('b', {}, cap(MACH[x.m][0])),
              raw(pic(MACH[x.m][1])),
              h('span', { class: 'bulb', style: `--c:${LAMP[x.c]}` }, `${x.c} light`),
              d.rule
                ? h(
                    'span',
                    { class: 'bolts', 'aria-label': `${x.b} bolts` },
                    range(x.b).map(() => h('i')),
                  )
                : null,
              ins[i],
            ),
          ),
        ),
        h('div', { class: 'row mid' }, btn('Turn them on', go, 'go serve')),
      );
    },
    b: (host, d) => {
      const cols = Object.keys(LAMP);
      host.append(
        page(
          'Settings',
          h(
            'table',
            { class: 'sett' },
            h(
              'tr',
              {},
              h('th', {}, ''),
              cols.map((c) => h('th', {}, h('span', { class: 'dotc', style: `--c:${LAMP[c]}` }), c)),
            ),
            d.all.map((m) =>
              h(
                'tr',
                {},
                h('th', {}, cap(MACH[m][0])),
                cols.map((c) => h('td', {}, String(d.tab[m][c]))),
              ),
            ),
          ),
          d.rule
            ? h(
                'p',
                { class: 'fine' },
                d.rule === 1
                  ? 'NOTE: every machine has some gold bolts under the light. Count them, and ADD them to the number.'
                  : `NOTE: every machine has some gold bolts under the light. MULTIPLY the number by how many bolts there are. If the light is ${d.red}, take away ${d.plus} after that.`,
              )
            : null,
        ),
      );
    },
  },
};

/* ---------- maze: one can drive, and the other can see ---------- */
const MZ = 6,
  DIR = { up: -MZ, down: MZ, left: -1, right: 1 },
  BACK = { up: 'down', down: 'up', left: 'right', right: 'left' };
const step = (c, m) => {
  const x = c % MZ,
    y = Math.floor(c / MZ);
  if ((m === 'left' && !x) || (m === 'right' && x === MZ - 1) || (m === 'up' && !y) || (m === 'down' && y === MZ - 1)) return -1;
  return c + DIR[m];
};
function dig(r) {
  const open = range(MZ * MZ).map(() => []),
    seen = new Set([0]),
    stack = [0];
  while (stack.length) {
    const c = stack[stack.length - 1],
      ms = Object.keys(DIR).filter((m) => step(c, m) >= 0 && !seen.has(step(c, m)));
    if (!ms.length) {
      stack.pop();
      continue;
    }
    const m = r.pick(ms),
      n = step(c, m);
    open[c].push(m);
    open[n].push(BACK[m]);
    seen.add(n);
    stack.push(n);
  }
  range(4).forEach(() => {
    const c = r.int(0, MZ * MZ - 1),
      m = r.pick(Object.keys(DIR)),
      n = step(c, m);
    if (n >= 0 && !open[c].includes(m)) {
      open[c].push(m);
      open[n].push(BACK[m]);
    }
  });
  return open;
}
function path(open, a, b) {
  const from = { [a]: null },
    qu = [a];
  while (qu.length) {
    const c = qu.shift();
    if (c === b) break;
    for (const m of open[c]) {
      const n = step(c, m);
      if (!(n in from)) {
        from[n] = [c, m];
        qu.push(n);
      }
    }
  }
  const out = [];
  for (let c = b; from[c]; c = from[c][0]) out.unshift(from[c][1]);
  return out;
}

export const maze = {
  tell: { a: 'Get the robot to the flag. He keeps bumping into things that you cannot see.', b: 'A map of the plumbing.' },
  hints: {
    a: [
      'Drive the crab robot to the flag. There are walls everywhere, but you cannot see any of them. The other player can.',
      'Tell them which square you are in, like B3, and which square the flag is in. Go one step at a time.',
    ],
    b: [
      'You can see the walls. You cannot see the robot, or the flag. Ask where they are, and give directions.',
      'Put your finger on their square. Find a way through with no walls in it, and read it out one step at a time.',
    ],
  },
  make(r, lv) {
    const n = lv === 1 ? 1 : lv === 2 ? 2 : 3,
      maps = range(n).map(() => dig(r)),
      i = r.int(0, n - 1),
      dood = r.mix(range(24)).slice(0, n),
      cs = r.mix(range(MZ * MZ));
    return { maps, i, dood, from: cs[0], flag: cs[1], key: lv > 2 ? cs[2] : -1 };
  },
  fair: (d) => {
    const p = path(d.maps[d.i], d.from, d.flag).length;
    return p >= 6 && p <= 13 && (d.key < 0 || path(d.maps[d.i], d.from, d.key).length + path(d.maps[d.i], d.key, d.flag).length < 20);
  },
  init: (d) => ({ at: d.from, key: d.key < 0, hit: [] }),
  plan: (d, st) => ['a', { m: path(d.maps[d.i], st.at, st.key ? d.flag : d.key)[0] }],
  tap: (d, a) => [['click', `.dr[data-m="${a.m}"]`]],
  act(d, st, a) {
    const n = step(st.at, a.m);
    if (n < 0) return { st };
    if (!d.maps[d.i][st.at].includes(a.m))
      return bad(
        { ...st, hit: [...st.hit, `${st.at}${a.m}`] },
        'BONK! There is a wall there.',
        d.maps.length > 1
          ? 'Are you both on the same map? Check the doodle in the corner.'
          : 'Tell each other which square the robot is in.',
      );
    const key = st.key || n === d.key,
      nx = { ...st, at: n, key };
    return n === d.flag && key
      ? { st: nx, won: true }
      : {
          st: nx,
          nice:
            key && !st.key ? 'You have got the key! Now for the flag.' : n === d.flag ? 'The flag is locked. Find the key first!' : null,
        };
  },
  view: {
    a: (host, d, ctx) => {
      const S = 56,
        g = h('div', {
          class: 'mz',
          html: pic(
            mazeBase(S) + '<g class="hits"></g><g class="flag"></g><g class="keyy"></g><g class="bot"></g>',
            `-34 -34 ${MZ * S + 44} ${MZ * S + 44}`,
          ),
        }),
        put = (sel, c, s) => {
          g.querySelector(sel).innerHTML =
            c < 0 ? '' : `<g transform="translate(${(c % MZ) * S + 5} ${Math.floor(c / MZ) * S + 5}) scale(.46)">${s}</g>`;
        };
      const pad = h(
        'div',
        { class: 'dpad' },
        ['up', 'left', 'right', 'down'].map((m) =>
          h('button', {
            type: 'button',
            class: 'dr go-' + m,
            'data-m': m,
            'aria-label': `Go ${m}`,
            onclick: () => ctx.do({ m }),
            html: { up: '&#9650;', down: '&#9660;', left: '&#9664;', right: '&#9654;' }[m],
          }),
        ),
      );
      ctx.keys((e) => {
        const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' }[e.key];
        if (m) {
          e.preventDefault();
          ctx.do({ m });
        }
      });
      host.append(
        h(
          'div',
          { class: 'split mzs' },
          g,
          h(
            'div',
            { class: 'col ctr' },
            d.maps.length > 1 ? h('div', { class: 'corner' }, h('span', {}, 'Doodle in the corner'), raw(DOODLES[d.dood[d.i]].svg)) : null,
            pad,
            h('p', { class: 'lab' }, 'Or use the arrow keys.'),
          ),
        ),
      );
      put(
        '.flag',
        d.flag,
        '<path d="M30 94 V8" stroke="#2a1838" stroke-width="8" stroke-linecap="round"/><path d="M34 10 L86 28 L34 48Z" fill="#e8483f" stroke="#2a1838" stroke-width="5" stroke-linejoin="round"/>',
      );
      return (st) => {
        put('.bot', st.at, robot);
        put('.keyy', st.key ? -1 : d.key, OBJ.key);
        g.querySelector('.hits').innerHTML = st.hit
          .map((x) => {
            const c = parseInt(x, 10),
              m = x.replace(/^\d+/, ''),
              X = (c % MZ) * S,
              Y = Math.floor(c / MZ) * S;
            return `<path d="${{ up: `M${X} ${Y} h${S}`, down: `M${X} ${Y + S} h${S}`, left: `M${X} ${Y} v${S}`, right: `M${X + S} ${Y} v${S}` }[m]}" stroke="#e8483f" stroke-width="8" stroke-linecap="round"/>`;
          })
          .join('');
      };
    },
    b: (host, d) => {
      const S = 56;
      host.append(
        h(
          'div',
          { class: 'maps n' + d.maps.length },
          d.maps.map((open, i) =>
            h(
              'button',
              { type: 'button', class: 'mapb', onclick: (e) => d.maps.length > 1 && e.currentTarget.classList.toggle('out') },
              d.maps.length > 1 ? h('span', { class: 'corner' }, raw(DOODLES[d.dood[i]].svg)) : null,
              raw(
                pic(
                  mazeBase(S) +
                    open
                      .map((o, c) => {
                        const X = (c % MZ) * S,
                          Y = Math.floor(c / MZ) * S;
                        return `${o.includes('right') ? '' : `<path d="M${X + S} ${Y} v${S}"/>`}${o.includes('down') ? '' : `<path d="M${X} ${Y + S} h${S}"/>`}${X ? '' : `<path d="M${X} ${Y} v${S}"/>`}${Y ? '' : `<path d="M${X} ${Y} h${S}"/>`}`;
                      })
                      .join('')
                      .replace(/<path/g, '<path stroke="#1d3a63" stroke-width="8" stroke-linecap="round"'),
                  `-34 -34 ${MZ * S + 44} ${MZ * S + 44}`,
                ),
              ),
            ),
          ),
        ),
        h(
          'p',
          { class: 'lab' },
          d.maps.length > 1
            ? 'Only one of these maps is right. Ask which doodle is in the corner. Click a map to cross it off.'
            : 'The thick lines are walls.',
        ),
      );
    },
  },
};
const mazeBase = (S) =>
  `${range(MZ * MZ)
    .map(
      (c) => `<rect x="${(c % MZ) * S + 2}" y="${Math.floor(c / MZ) * S + 2}" width="${S - 4}" height="${S - 4}" rx="7" fill="#fffdf6"/>`,
    )
    .join('')}${range(MZ)
    .map(
      (i) =>
        `<text x="${i * S + S / 2}" y="-10" text-anchor="middle" class="mzt">${'ABCDEF'[i]}</text><text x="-18" y="${i * S + S / 2 + 7}" text-anchor="middle" class="mzt">${i + 1}</text>`,
    )
    .join('')}`;

/* ---------- cargo: half of the sums each ---------- */
export const cargo = {
  tell: { a: 'How heavy is everything?', b: 'How heavy is everything?' },
  hints: {
    a: [
      'How heavy is each thing? You have some of the scales, and the other player has the rest. Work it out together.',
      'Is there a scale with only one kind of thing on it? Start with that one, whoever has it.',
    ],
    b: [
      'You have some of the scales, and the other player has the rest. Work out how heavy each thing is, and tell them.',
      'Once you both know what one thing weighs, look for a scale that has it, and just one other thing.',
    ],
  },
  make(r, lv) {
    const n = lv > 2 ? 4 : 3,
      it = r.mix(THINGS).slice(0, n),
      v = it.map(() => r.int(2, 6 + lv * 2)),
      eqs = [
        [[0, 2 + (lv > 1 ? r.int(0, 1) : 0)]],
        [
          [0, 1],
          [1, lv > 1 ? 2 : 1],
        ],
        [[1, 1], [2, lv > 1 ? 2 : 1], ...(lv > 1 ? [[0, 1]] : [])],
      ];
    if (n > 3)
      eqs.push([
        [2, 1],
        [3, 3],
      ]);
    const rows = eqs.map((e) => ({ e, sum: e.reduce((s, [i, k]) => s + v[i] * k, 0) }));
    return { it, v, a: rows.filter((_, i) => i % 2 === 1), b: rows.filter((_, i) => i % 2 === 0), show: r.mix(range(n)) };
  },
  fair: (d) => new Set(d.v).size === d.v.length && cargo.ways(d, d.a).length > 1 && cargo.ways(d, d.b).length > 1,
  ways(d, rows) {
    let l = [[]];
    d.v.forEach(() => (l = l.flatMap((x) => range(14).map((k) => [...x, k + 1]))));
    return l.filter((x) => rows.every((r) => r.e.reduce((s, [i, k]) => s + x[i] * k, 0) === r.sum));
  },
  init: () => ({}),
  plan: (d) => ['a', { v: d.v }],
  tap: (d, a) => [...a.v.map((v, i) => ['type', `.cv[data-i="${i}"]`, String(v)]), ['click', '.serve']],
  act(d, st, a) {
    const k = d.show.find((i) => a.v[i] !== d.v[i]);
    return k === undefined
      ? { st, won: true }
      : bad(
          st,
          `The ${NAME[d.it[k]]} does not weigh ${a.v[k] || 'nothing'}.`,
          'Put your numbers back into the scales. Do they all add up, in both rooms?',
        );
  },
  view: {
    a: (host, d, ctx) => {
      const ins = [];
      const cells = d.show.map((i) => {
          const n = num('cv', i, `How heavy is the ${NAME[d.it[i]]}?`);
          ins.push(n);
          return h('label', { class: 'wt' }, raw(thing(d.it[i])), n);
        }),
        go = () => {
          const v = [];
          ins.forEach((n) => (v[+n.dataset.i] = parseInt(n.value, 10) || 0));
          ctx.do({ v });
        };
      enter(ins, go);
      host.append(
        scales(d, d.a),
        h('h3', { class: 'ctr' }, 'How heavy is each one?'),
        h('div', { class: 'row mid' }, cells),
        h('div', { class: 'row mid' }, btn('Load them up', go, 'go serve')),
      );
    },
    b: (host, d) => {
      host.append(scales(d, d.b));
    },
  },
};
const scales = (d, rows) =>
  h(
    'div',
    { class: 'scs' },
    rows.map((r) =>
      h(
        'div',
        { class: 'sc1' },
        h(
          'div',
          { class: 'pan1' },
          r.e.flatMap(([i, k]) => range(k).map(() => raw(thing(d.it[i])))),
        ),
        h('b', {}, String(r.sum)),
      ),
    ),
  );

/* ---------- lineup: somebody on board should not be ---------- */
const hatName = (v) => LOOK.hat[v][0].replace('a bucket on their head', 'a bucket');
const says = (k, v) => {
  const t = LOOK[k][v][0];
  if (k === 'hat') return v ? `was wearing ${hatName(v)}` : 'was not wearing a hat';
  if (k === 'skin') return `was ${t}`;
  if (k === 'holds') return v ? `was ${t}` : 'was not holding anything';
  return `had ${t}`;
};
const nope = (k, v) => {
  const t = LOOK[k][v][0];
  if (k === 'hat') return `was NOT wearing ${hatName(v)}`;
  if (k === 'skin' || k === 'holds') return `was NOT ${t}`;
  return `did NOT have ${t}`;
};
const fits = (f, c) => (c.not ? f[c.k] !== c.v : f[c.k] === c.v);
export const lineup = {
  tell: {
    a: 'One of these is a stowaway. You both have to point at the same one.',
    b: 'One of these is a stowaway. You both have to point at the same one.',
  },
  hints: {
    a: [
      'One of these is a stowaway. You each saw some of what happened. Work out who it is, then BOTH point at the same one. Careful: they are standing in a different order on the other screen.',
      'Read your clues out loud. Click on "Not them" to cross somebody off.',
    ],
    b: [
      'One of these is a stowaway. You each saw some of what happened. Work out who it is, then BOTH point at the same one. Careful: they are standing in a different order on the other screen.',
      'Read your clues out loud. Click on "Not them" to cross somebody off.',
    ],
  },
  both: true,
  make(r, lv, o = {}) {
    const n = 6 + lv * 2,
      rnd = () => Object.fromEntries(PARTS.map((k) => [k, r.int(0, LOOK[k].length - 1)])),
      t = rnd(),
      all = [t],
      key = (f) => PARTS.map((k) => f[k]).join('');
    while (all.length < n) {
      const f = { ...t };
      r.mix(PARTS)
        .slice(0, r.int(1, 3))
        .forEach((k) => (f[k] = r.int(0, LOOK[k].length - 1)));
      if (!all.some((x) => key(x) === key(f))) all.push(f);
    }
    const list = r.mix(all),
      who = list.indexOf(t),
      pool = r.mix([
        ...PARTS.map((k) => ({ k, v: t[k], t: says(k, t[k]) })),
        ...PARTS.flatMap((k) =>
          range(LOOK[k].length)
            .filter((v) => v !== t[k] && (v || k === 'skin' || k === 'eyes' || k === 'mouth'))
            .map((v) => ({ k, v, not: true, t: nope(k, v) })),
        ),
      ]),
      cl = [];
    let left = list;
    for (const c of pool) {
      const nx = left.filter((f) => fits(f, c));
      if (nx.length < left.length && (nx.length > 1 || cl.length >= 2)) {
        cl.push(c);
        left = nx;
      }
      if (left.length === 1) break;
    }
    return {
      list,
      who,
      cl,
      name: o.name || 'the stowaway',
      a: cl.filter((_, i) => i % 2 === 0),
      b: cl.filter((_, i) => i % 2),
      oa: r.mix(range(n)),
      ob: r.mix(range(n)),
    };
  },
  fair(d) {
    const left = (cs) => d.list.filter((f) => cs.every((c) => fits(f, c))).length;
    return left(d.cl) === 1 && left(d.a) > 1 && left(d.b) > 1 && d.cl.length >= 3;
  },
  init: () => ({}),
  plan: (d, st) => (st.a === undefined ? ['a', { i: d.who }] : ['b', { i: d.who }]),
  tap: (d, a) => [['click', `.sus[data-i="${a.i}"] .port1`]],
  act(d, st, a, role) {
    const nx = { ...st, [role]: a.i };
    if (nx.a === undefined || nx.b === undefined) return { st: nx };
    if (nx.a !== nx.b)
      return bad(
        {},
        'You are pointing at two different people. Neither of them looks pleased.',
        'Describe the one that you mean, before you point.',
      );
    return nx.a === d.who
      ? { st: nx, won: true }
      : bad({}, 'It was not that one. They would like an apology.', 'Read all of your clues to each other again.');
  },
  view: { a: (host, d, ctx) => lineView(host, d, ctx, 'a'), b: (host, d, ctx) => lineView(host, d, ctx, 'b') },
};
function lineView(host, d, ctx, me) {
  const state = h('p', { class: 'lab ctr' }),
    cards = d['o' + me].map((i) => {
      const c = h(
        'div',
        { class: 'sus', 'data-i': i },
        h('button', {
          type: 'button',
          class: 'pt',
          'aria-label': `Point at this one: ${PARTS.map((k) => LOOK[k][d.list[i][k]][0]).join(', ')}`,
          onclick: () => ctx.do({ i }),
          html: portrait(d.list[i]),
        }),
        h('button', { type: 'button', class: 'nox', onclick: () => c.classList.toggle('out') }, 'Not them'),
      );
      return c;
    });
  host.append(
    h(
      'div',
      { class: 'myclues' },
      h('b', {}, `You saw that ${d.name}`),
      h(
        'ul',
        {},
        d[me].map((c) => h('li', {}, c.t)),
      ),
    ),
    h('div', { class: 'line1 n' + d.list.length }, cards),
    state,
  );
  const oth = me === 'a' ? 'b' : 'a';
  return (st) => {
    cards.forEach((c) => c.classList.toggle('mine', st[me] === +c.dataset.i));
    state.textContent =
      st[me] !== undefined && st[oth] === undefined
        ? 'You are pointing. Now the other player has to point at the same one.'
        : st[oth] !== undefined
          ? 'The other player is pointing at somebody. Who?'
          : `When you are both sure, click on ${d.name}.`;
  };
}

/* ---------- bunks: half of the clues each, and one set of beds ---------- */
export const bunks = {
  tell: {
    a: 'Everybody needs a bed, and everybody is being fussy about it.',
    b: 'Everybody needs a bed, and everybody is being fussy about it.',
  },
  hints: {
    a: [
      'Who sleeps where? You each have half of the clues, but you share the same beds. If you move somebody, the other player sees it.',
      'Read your clues out loud. Which one tells you the most?',
    ],
    b: [
      'Who sleeps where? You each have half of the clues, but you share the same beds. If you move somebody, the other player sees it.',
      'Read your clues out loud. Which one tells you the most?',
    ],
  },
  both: true,
  make(r, lv, o = {}) {
    const n = 4 + (lv > 1),
      who = r.mix(['kevin', 'norman', 'boing', 'lettuce', 'otto', 'pinch', 'goldie', 'evie']).slice(0, n),
      at = r.mix(range(n)),
      W = who.map((w) => WHO[w] || cap(w)),
      pool = [];
    for (const i of range(n)) {
      if (at[i] === 0 || at[i] === n - 1)
        pool.push({ t: `${W[i]} ${o.boat ? 'sits' : 'sleeps'} at one end.`, f: (p) => p[i] === 0 || p[i] === n - 1 });
      else pool.push({ t: `${W[i]} does not ${o.boat ? 'sit' : 'sleep'} at either end.`, f: (p) => p[i] !== 0 && p[i] !== n - 1 });
      for (const j of range(n))
        if (i !== j) {
          if (at[i] < at[j]) pool.push({ t: `${W[i]} is somewhere to the left of ${W[j]}.`, f: (p) => p[i] < p[j] });
          if (at[j] === at[i] + 1) pool.push({ t: `${W[j]} is right next to ${W[i]}.`, f: (p) => Math.abs(p[i] - p[j]) === 1 });
          if (i < j && Math.abs(at[i] - at[j]) > 1)
            pool.push({ t: `${W[i]} and ${W[j]} are not next to each other.`, f: (p) => Math.abs(p[i] - p[j]) > 1 });
          if (i < j && Math.abs(at[i] - at[j]) === 2)
            pool.push({
              t: `There is exactly one ${o.boat ? 'seat' : 'bed'} between ${W[i]} and ${W[j]}.`,
              f: (p) => Math.abs(p[i] - p[j]) === 2,
            });
        }
    }
    const cl = [];
    let left = perms(n);
    for (const c of r.mix(pool)) {
      const nx = left.filter(c.f);
      if (nx.length < left.length) {
        cl.push(c);
        left = nx;
      }
      if (left.length === 1) break;
    }
    for (const c of cl.slice()) {
      const o = cl.filter((x) => x !== c);
      if (perms(n).filter((p) => o.every((x) => x.f(p))).length === 1) cl.splice(cl.indexOf(c), 1);
    }
    return { who, at, boat: !!o.boat, a: cl.filter((_, i) => i % 2 === 0), b: cl.filter((_, i) => i % 2) };
  },
  ways: (d, cs) => perms(d.who.length).filter((p) => cs.every((c) => c.f(p))).length,
  fair: (d) =>
    bunks.ways(d, [...d.a, ...d.b]) === 1 && d.a.length > 1 && d.b.length > 0 && bunks.ways(d, d.a) > 1 && bunks.ways(d, d.b) > 1,
  init: (d) => ({ bed: d.who.map(() => null) }),
  plan(d, st) {
    const i = d.at.findIndex((s, k) => st.bed[s] !== k);
    return i < 0 ? ['a', { go: 1 }] : [i % 2 ? 'a' : 'b', { i, s: d.at[i] }];
  },
  tap: (d, a) =>
    a.go
      ? [['click', '.serve']]
      : [
          ['click', `.crew1[data-i="${a.i}"]`],
          ['click', `.bed1[data-s="${a.s}"]`],
        ],
  act(d, st, a, role) {
    if (a.go) {
      if (st.bed.includes(null))
        return bad(
          st,
          d.boat ? 'Somebody is still standing up.' : 'Somebody still has nowhere to sleep.',
          d.boat ? 'Give everybody a seat first.' : 'Give everybody a bed first.',
        );
      const p = d.who.map((_, i) => st.bed.indexOf(i)),
        w = ['a', 'b'].find((k) => d[k].some((c) => !c.f(p)));
      return w
        ? bad(
            st,
            'Somebody is standing up and complaining.',
            `Check the clues again in the ${w === 'a' ? 'engine room' : 'map room'}. One of them does not fit.`,
          )
        : { st, won: true };
    }
    const bed = st.bed.map((x) => (x === a.i ? null : x));
    if (a.s !== undefined && a.s >= 0) {
      const old = bed[a.s],
        was = st.bed.indexOf(a.i);
      if (old !== null && was >= 0) bed[was] = old;
      bed[a.s] = a.i;
    }
    return { st: { bed } };
  },
  view: { a: (host, d, ctx) => bunkView(host, d, ctx, 'a'), b: (host, d, ctx) => bunkView(host, d, ctx, 'b') },
};
function bunkView(host, d, ctx, me) {
  let pick = null,
    st0 = null;
  const beds = h('div', { class: 'beds' }),
    wait = h('div', { class: 'waiting' }),
    face = (i) => {
      const b = h('button', {
        type: 'button',
        class: 'crew1' + (pick === i ? ' held' : ''),
        'data-i': i,
        onclick: (e) => {
          e.stopPropagation();
          audio.pop();
          if (pick !== null && pick !== i && st0.bed.includes(i)) {
            const s = st0.bed.indexOf(i),
              p = pick;
            pick = null;
            return ctx.do({ i: p, s });
          }
          pick = pick === i ? null : i;
          draw(st0);
        },
      });
      b.append(creature(d.who[i]), h('b', {}, WHO[d.who[i]] || cap(d.who[i])));
      return b;
    };
  const draw = (st) => {
    st0 = st;
    beds.replaceChildren(
      ...st.bed.map((w, s) =>
        h(
          'div',
          {
            class: 'bed1',
            'data-s': s,
            onclick: () => {
              if (pick === null) return;
              const i = pick;
              pick = null;
              ctx.do({ i, s });
            },
          },
          w === null ? h('span', { class: 'num1' }, String(s + 1)) : face(w),
        ),
      ),
    );
    const left = d.who.map((_, i) => i).filter((i) => !st.bed.includes(i));
    wait.replaceChildren(...left.map(face));
    wait.hidden = !left.length;
  };
  host.append(
    h(
      'div',
      { class: 'myclues' },
      h('b', {}, 'Your clues'),
      h(
        'ul',
        {},
        d[me].map((c) => h('li', {}, c.t)),
      ),
    ),
    wait,
    h('div', { class: 'bedrow' }, h('span', {}, 'Left'), beds, h('span', {}, 'Right')),
    h('p', { class: 'lab ctr' }, d.boat ? 'Click somebody, then click a seat.' : 'Click somebody, then click a bed.'),
    h(
      'div',
      { class: 'row mid' },
      btn(d.boat ? 'Everybody in!' : 'Good night, everybody', () => ctx.do({ go: 1 }), 'go serve'),
    ),
  );
  return draw;
}

/* ---------- lock: half of the wrong guesses each ---------- */
const hits = (a, b) => [[...a].filter((c) => b.includes(c)).length, [...a].filter((c, i) => c === b[i]).length],
  CODES = range(1000)
    .map((i) => String(i).padStart(3, '0'))
    .filter((s) => new Set(s).size === 3),
  WORD = ['None', 'One', 'Two'];
const okCode = (tries, secret, c) =>
  tries.every((t) => {
    const x = hits(t, c),
      y = hits(t, secret);
    return x[0] === y[0] && x[1] === y[1];
  });
export const lock = {
  tell: {
    a: 'The door wants three different numbers. Somebody has been guessing.',
    b: 'The door wants three different numbers. Somebody has been guessing.',
  },
  hints: {
    a: [
      'The door has a code: three different numbers. You both found some wrong guesses. Put them together, and work it out.',
      'Does either of you have a guess with NO right numbers in it? Cross those numbers off everywhere.',
    ],
    b: [
      'The door has a code: three different numbers. You both found some wrong guesses. Put them together, and work it out.',
      'Does either of you have a guess with NO right numbers in it? Cross those numbers off everywhere.',
    ],
  },
  both: true,
  make(r) {
    const secret = r.pick(CODES),
      tries = [];
    let left = CODES;
    for (let t = 0; t < 500 && left.length > 1 && tries.length < 6; t++) {
      const g = r.pick(CODES),
        x = hits(g, secret);
      if (x[0] === 3 || tries.includes(g) || (x[0] === 0 && tries.some((y) => hits(y, secret)[0] === 0))) continue;
      const nx = left.filter((c) => {
        const z = hits(g, c);
        return z[0] === x[0] && z[1] === x[1];
      });
      if (nx.length === left.length || (nx.length > left.length * 0.45 && left.length > 3)) continue;
      left = nx;
      tries.push(g);
    }
    const m = r.mix(tries);
    return { secret, a: m.filter((_, i) => i % 2 === 0), b: m.filter((_, i) => i % 2) };
  },
  ways: (d, t) => CODES.filter((c) => okCode(t, d.secret, c)).length,
  fair: (d) => {
    const all = [...d.a, ...d.b];
    return (
      all.length >= 4 &&
      lock.ways(d, all) === 1 &&
      lock.ways(d, d.a) > 1 &&
      lock.ways(d, d.b) > 1 &&
      all.some((t) => hits(t, d.secret)[0] === 0)
    );
  },
  init: () => ({ v: [0, 0, 0] }),
  plan(d, st) {
    const k = st.v.findIndex((x, i) => x !== +d.secret[i]);
    return ['a', k < 0 ? { go: 1 } : { k, by: (+d.secret[k] - st.v[k] + 10) % 10 <= 5 ? 1 : 9 }];
  },
  tap: (d, a) => [['click', a.go ? '.serve' : `.w1[data-k="${a.k}"][data-by="${a.by}"]`]],
  act(d, st, a) {
    if (!a.go) return { st: { v: st.v.map((x, i) => (i === a.k ? (x + a.by) % 10 : x)) } };
    const c = st.v.join('');
    if (c === d.secret) return { st, won: true };
    const w = ['a', 'b'].find((k) => !okCode(d[k], d.secret, c));
    return bad(
      st,
      'Clunk. It stays shut.',
      w
        ? `If it were ${c}, one of the notes in the ${w === 'a' ? 'engine room' : 'map room'} would be wrong.`
        : 'All three numbers have to be different.',
    );
  },
  view: { a: (host, d, ctx) => lockView(host, d, ctx, 'a'), b: (host, d, ctx) => lockView(host, d, ctx, 'b') },
};
function lockView(host, d, ctx, me) {
  const ds = [0, 1, 2].map((k) =>
    h(
      'div',
      { class: 'wheel1' },
      h('button', {
        type: 'button',
        class: 'w1',
        'data-k': k,
        'data-by': 1,
        'aria-label': `Number ${k + 1} up`,
        onclick: () => ctx.do({ k, by: 1 }),
        html: '&#9650;',
      }),
      h('b', {}, '0'),
      h('button', {
        type: 'button',
        class: 'w1',
        'data-k': k,
        'data-by': 9,
        'aria-label': `Number ${k + 1} down`,
        onclick: () => ctx.do({ k, by: 9 }),
        html: '&#9660;',
      }),
    ),
  );
  host.append(
    h(
      'div',
      { class: 'split' },
      h(
        'div',
        { class: 'col' },
        h('h3', {}, 'Guesses that did not work'),
        d[me].map((t) => {
          const [n, p] = hits(t, d.secret);
          return h(
            'div',
            { class: 'try1', onclick: (e) => e.currentTarget.classList.toggle('out') },
            h(
              'span',
              {},
              [...t].map((c) => h('i', {}, c)),
            ),
            h(
              'p',
              {},
              n
                ? `${WORD[n]} of these numbers ${n === 1 ? 'is' : 'are'} in the code, ${p === 0 ? 'but in the wrong place' : p === n ? 'and in the right place' : 'and one of them is in the right place'}.`
                : 'None of these numbers are in the code.',
            ),
          );
        }),
      ),
      h(
        'div',
        { class: 'col ctr door1' },
        h('div', { class: 'wheels1' }, ds),
        btn('Try the door', () => ctx.do({ go: 1 }), 'go serve'),
        h('p', { class: 'lab' }, 'You share these wheels.'),
      ),
    ),
  );
  return (st) => ds.forEach((w, k) => (w.querySelector('b').textContent = st.v[k]));
}

/* ---------- code: one has the message, the other has the key ---------- */
const SAY = [
  ['HELLO', 'WHO ARE YOU', 'NICE HAT', 'LOVELY SHIP', 'IS IT TEA TIME'],
  ['PLEASE DO NOT GO', 'I HAVE TEN ARMS', 'WHY IS IT SO DARK', 'I MADE YOU A CAKE', 'DO YOU LIKE HUGS'],
  ['I ONLY WANTED A HUG', 'WILL YOU BE MY FRIEND', 'I HAVE BEEN SO LONELY', 'THE DUCK IS THE BOSS'],
];
// The squid does not write. It waves: two arms up, and each letter is a different pair of directions.
const WAVE = range(8).flatMap((i) =>
    range(8)
      .filter((j) => j > i)
      .map((j) => [i, j]),
  ),
  wavy = (k) => {
    const arm = (q) => {
      const t = (q * Math.PI) / 4 - Math.PI / 2,
        x = Math.cos(t),
        y = Math.sin(t),
        p = (r, o) => `${(50 + x * r - y * o).toFixed(1)} ${(50 + y * r + x * o).toFixed(1)}`;
      return `<path d="M${p(12, 0)} Q${p(26, 6)} ${p(42, 0)}" fill="none" stroke="#2a1838" stroke-width="15" stroke-linecap="round"/><path d="M${p(12, 0)} Q${p(26, 6)} ${p(42, 0)}" fill="none" stroke="#ff9fc0" stroke-width="9" stroke-linecap="round"/>`;
    };
    return pic(
      `${WAVE[k].map(arm).join('')}<circle cx="50" cy="50" r="18" fill="#ff9fc0" stroke="#2a1838" stroke-width="4"/><circle cx="43" cy="48" r="4.500" fill="#2a1838"/><circle cx="57" cy="48" r="4.500" fill="#2a1838"/><path d="M45 58 Q50 62 55 58" fill="none" stroke="#2a1838" stroke-width="3" stroke-linecap="round"/>`,
      '3 3 94 94',
      'dood',
    );
  };
export const code = {
  tell: { a: 'A message, and not one word of it in letters.', b: 'A very old chart: HOW TO TALK TO A SQUID.' },
  hints: {
    a: [
      'It is a message, and the squid is waving it! The other player knows which letter each wave stands for. Describe the arms, and type the letters.',
      'Do the ones that come up more than once first. They are always the same letter.',
    ],
    b: [
      'The other player has a message made of waving arms. Tell them which letter each wave stands for.',
      'Ask where the arms point. You could use a clock: "One at twelve, one at three." Or do it with your own arms!',
    ],
  },
  make(r, lv, o = {}) {
    const text = o.text || r.pick(SAY[Math.min(lv, 3) - 1]),
      used = [...new Set(text.replace(/ /g, ''))],
      extra = r.mix([...'ABCDEFGHIJKLMNOPRSTUVWY'].filter((c) => !used.includes(c))).slice(0, 5),
      ds = r.mix(range(24)),
      key = Object.fromEntries([...used, ...extra].map((c, i) => [c, ds[i]]));
    return { text, key, book: r.mix(Object.keys(key)) };
  },
  fair: (d) => Object.keys(d.key).length <= 24,
  init: () => ({}),
  plan: (d) => ['a', { text: d.text }],
  tap: (d, a) =>
    [...new Set(a.text.replace(/ /g, ''))].map((c) => ['type', `.ci[data-c="${c}"] >> nth=0`, c]).concat([['click', '.serve']]),
  act(d, st, a) {
    const w = [...d.text].filter((c, i) => c !== ' ' && a.text[i] !== c).length;
    return w
      ? bad(
          st,
          `"${a.text.toLowerCase().replace(/[^a-z ]/g, '_')}" That does not sound right.`,
          w === 1 ? 'Just one letter is wrong.' : `${w} letters are wrong or missing.`,
        )
      : { st, won: true };
  },
  view: {
    a: (host, d, ctx) => {
      const got = {},
        ins = [];
      const words = d.text.split(' ').map((w) =>
          h(
            'span',
            { class: 'cw1' },
            [...w].map((c) => {
              const n = h('input', {
                type: 'text',
                maxlength: '1',
                class: 'ci',
                'data-c': c,
                autocomplete: 'off',
                autocapitalize: 'characters',
                'aria-label': 'Letter for this wave',
                oninput: () => {
                  const v = n.value
                    .toUpperCase()
                    .replace(/[^A-Z]/g, '')
                    .slice(-1);
                  got[c] = v;
                  ins.forEach((x) => {
                    if (x.dataset.c === c) x.value = v;
                  });
                  if (v) {
                    const k = ins.indexOf(n),
                      nx = [...ins.slice(k + 1), ...ins].find((x) => !x.value);
                    nx?.focus();
                  }
                },
              });
              ins.push(n);
              return h('span', { class: 'cc' }, raw(wavy(d.key[c])), n);
            }),
          ),
        ),
        go = () => ctx.do({ text: [...d.text].map((c) => (c === ' ' ? ' ' : got[c] || '_')).join('') });
      ins.forEach(
        (n) =>
          (n.onkeydown = (e) => {
            if (e.key === 'Enter') go();
            if (e.key === 'Backspace' && !n.value) {
              ins[Math.max(0, ins.indexOf(n) - 1)].focus();
            }
          }),
      );
      host.append(h('div', { class: 'msg1' }, words), h('div', { class: 'row mid' }, btn('Read it out', go, 'go serve')));
    },
    b: (host, d) => {
      host.append(
        page(
          'How to talk to a squid',
          h(
            'div',
            { class: 'abc1' },
            d.book.map((c) => h('span', {}, raw(wavy(d.key[c])), h('b', {}, c))),
          ),
        ),
      );
    },
  },
};

/* ---------- fuel: one has the tank, the other has the recipe ---------- */
const FUEL = ['Pickle juice', 'Raspberry jam', 'Fizzy water', 'Old soup'],
  MIX = [
    [
      [
        [1, 2],
        [1, 4],
        [1, 4],
      ],
      [
        [1, 2],
        [1, 3],
        [1, 6],
      ],
    ],
    [
      [
        [1, 3],
        [1, 4],
        [5, 12],
      ],
      [
        [2, 5],
        [1, 2],
        [1, 10],
      ],
      [
        [3, 8],
        [1, 2],
        [1, 8],
      ],
    ],
    [
      [
        [2, 3],
        [1, 4],
        [1, 12],
      ],
      [
        [3, 10],
        [2, 5],
        [3, 10],
      ],
      [
        [5, 8],
        [1, 4],
        [1, 8],
      ],
    ],
  ];
export const fuel = {
  tell: { a: 'The engine is hungry.', b: 'A recipe for submarine fuel. It has been in the family for years.' },
  hints: {
    a: [
      'The engine will not start until it gets the right fuel. You can see how big the tank is. The other player has the recipe.',
      'Tell them how many cups fill the whole tank. In the end, your cups have to add up to that.',
    ],
    b: [
      'You have the recipe, but it is all in fractions. Ask how big the tank is, and work out how many cups of each.',
      'To find a quarter of 24, share 24 into 4 parts. For three quarters, take three of those parts.',
    ],
  },
  make(r, lv) {
    const m = r.mix(r.pick(MIX[Math.min(lv, 3) - 1])),
      l = m
        .map((x) => x[1])
        .reduce((a, b) => {
          let k = a;
          while (k % b) k += a;
          return k;
        }),
      cups = l * r.int(Math.ceil(12 / l), Math.floor((24 + lv * 12) / l));
    return { m, cups, names: r.mix(FUEL).slice(0, 3), last: lv > 1 };
  },
  want: (d) => d.m.map((f) => val(mul(q(f), Q(d.cups)))),
  fair: (d) => fuel.want(d).every((v) => Number.isInteger(v) && v > 0) && fuel.want(d).reduce((a, b) => a + b, 0) === d.cups,
  init: () => ({}),
  plan: (d) => ['a', { v: fuel.want(d) }],
  tap: (d, a) => [...a.v.map((v, i) => ['type', `.fv[data-i="${i}"]`, String(v)]), ['click', '.serve']],
  act(d, st, a) {
    const w = fuel.want(d),
      s = a.v.reduce((x, y) => x + y, 0),
      k = w.findIndex((v, i) => v !== a.v[i]);
    if (k < 0) return { st, won: true };
    if (s > d.cups) return bad(st, 'It overflows. Everybody is wearing jam now.', `That is ${s} cups, and the tank only holds ${d.cups}.`);
    if (s < d.cups) return bad(st, 'The engine coughs. The tank is not full.', `That is ${s} cups, and the tank holds ${d.cups}.`);
    return bad(st, 'The engine burps, and goes back to sleep.', `It is full, but the ${d.names[k].toLowerCase()} is not right.`);
  },
  view: {
    a: (host, d, ctx) => {
      const ins = d.names.map((n, i) => num('fv', i, `Cups of ${n}`)),
        go = () => ctx.do({ v: ins.map((n) => parseInt(n.value, 10) || 0) });
      enter(ins, go);
      host.append(
        h(
          'div',
          { class: 'split' },
          raw(
            pic(
              `<rect x="24" y="20" width="152" height="196" rx="26" fill="#e6f1fb" stroke="#2a1838" stroke-width="7"/><path d="M60 20 V4 H140 V20" fill="#c98a2e" stroke="#2a1838" stroke-width="6"/>${range(
                5,
              )
                .map((i) => `<path d="M24 ${56 + i * 32} h28" stroke="#2a1838" stroke-width="5"/>`)
                .join(
                  '',
                )}<text x="112" y="112" text-anchor="middle" class="tk">${d.cups}</text><text x="112" y="148" text-anchor="middle" class="tk2">cups</text>`,
              '10 -4 180 232',
            ),
            'tank',
          ),
          h(
            'div',
            { class: 'col' },
            d.names.map((n, i) => h('label', { class: 'fl' }, h('b', {}, n), ins[i], ' cups')),
          ),
        ),
        h('div', { class: 'row mid' }, btn('Fill it up', go, 'go serve')),
      );
    },
    b: (host, d) => {
      host.append(
        page(
          'Fuel, for one engine',
          h(
            'ul',
            { class: 'rec' },
            d.names.map((n, i) =>
              h(
                'li',
                {},
                d.last && i === 2 ? raw('All the <b>rest</b> of the tank') : raw(html(d.m[i])),
                d.last && i === 2 ? ` is ${n.toLowerCase()}` : ` of the tank is ${n.toLowerCase()}`,
              ),
            ),
          ),
          h('p', { class: 'lab' }, 'Stir with an old boot. Not a new one.'),
        ),
      );
    },
  },
};

/* ---------- lights: copy a pattern you cannot see ---------- */
export const lights = {
  tell: { a: 'The lights are all wrong.', b: 'The lights are all wrong.' },
  hints: {
    a: [
      'You can see how THEIR lights should look, and they can see how YOURS should look. Get both of them right.',
      'Take turns. Go one row at a time: top row, left to right, on, off, on.',
    ],
    b: [
      'You can see how THEIR lights should look, and they can see how YOURS should look. Get both of them right.',
      'Take turns. Go one row at a time: top row, left to right, on, off, on.',
    ],
  },
  both: true,
  make(r, lv) {
    const n = lv > 1 ? 4 : 3,
      one = () => range(n * n).map(() => r.int(0, 1));
    return { n, a: one(), b: one() };
  },
  fair: (d) =>
    ['a', 'b'].every((k) => {
      const s = d[k].reduce((x, y) => x + y, 0);
      return s > d.n && s < d.n * d.n - d.n + 1;
    }),
  init: (d) => ({ a: d.a.map(() => 0), b: d.b.map(() => 0) }),
  plan(d, st) {
    const k = st.a.some((x, i) => x !== d.a[i]) ? 'a' : 'b';
    return [k, { i: st[k].findIndex((x, i) => x !== d[k][i]) }];
  },
  tap: (d, a) => [['click', `.lt[data-i="${a.i}"]`]],
  act(d, st, a, role) {
    const nx = { ...st, [role]: st[role].map((x, i) => (i === a.i ? 1 - x : x)) },
      ok = (k) => nx[k].every((x, i) => x === d[k][i]);
    return ok('a') && ok('b')
      ? { st: nx, won: true }
      : {
          st: nx,
          nice: ok(role) && !st[role].every((x, i) => x === d[role][i]) ? 'One set of lights is perfect! Now the other one.' : null,
        };
  },
  view: { a: (host, d, ctx) => lightView(host, d, ctx, 'a'), b: (host, d, ctx) => lightView(host, d, ctx, 'b') },
};
function lightView(host, d, ctx, me) {
  const oth = me === 'a' ? 'b' : 'a',
    mine = d[me].map((_, i) =>
      h('button', {
        type: 'button',
        class: 'lt',
        'data-i': i,
        onclick: () => {
          audio.pop();
          ctx.do({ i });
        },
      }),
    ),
    badge = h('p', { class: 'lab ctr' });
  host.append(
    h(
      'div',
      { class: 'split' },
      h('div', { class: 'col ctr' }, h('h3', {}, 'Your lights'), h('div', { class: 'lamps n' + d.n }, mine), badge),
      h(
        'div',
        { class: 'col ctr' },
        h('h3', {}, 'Theirs should look like this'),
        h(
          'div',
          { class: 'lamps look n' + d.n },
          d[oth].map((v) => h('i', { class: 'lt' + (v ? ' on' : '') })),
        ),
      ),
    ),
  );
  return (st) => {
    mine.forEach((b, i) => {
      b.classList.toggle('on', !!st[me][i]);
      b.setAttribute('aria-label', `Light ${i + 1}, ${st[me][i] ? 'on' : 'off'}`);
    });
    const ok = st[me].every((x, i) => x === d[me][i]);
    badge.textContent = ok ? 'Yours are perfect!' : 'Click a light to turn it on or off.';
    host.classList.toggle('mineok', ok);
  };
}

/* ---------- panel: every lever does something, but not in the room it is in ---------- */
const GADGET = {
  fan: [
    'fan',
    'Whirr',
    (on) =>
      `<g class="${on ? 'spin1' : ''}" style="transform-origin:50px 50px">${range(3)
        .map(
          (i) =>
            `<path transform="rotate(${i * 120} 50 50)" d="M50 50 C36 34 40 10 54 10 C68 12 66 36 50 50Z" fill="#7fc4f0" stroke="#2a1838" stroke-width="4"/>`,
        )
        .join(
          '',
        )}</g><circle cx="50" cy="50" r="8" fill="#ffd45e" stroke="#2a1838" stroke-width="4"/>${on ? '<path d="M8 34 Q14 14 32 6 M92 66 Q86 86 68 94 M4 58 Q4 50 5 44 M96 42 Q96 50 95 56" fill="none" stroke="#2f8fe0" stroke-width="5" stroke-linecap="round"/>' : ''}`,
  ],
  lamp: [
    'lamp',
    'Click',
    (on) =>
      `<path d="M50 6 V22" stroke="#2a1838" stroke-width="5"/><path d="M22 54 Q24 22 50 22 Q76 22 78 54Z" fill="#c23a50" stroke="#2a1838" stroke-width="4"/><circle cx="50" cy="60" r="12" fill="${on ? '#fff3a8' : '#6b6478'}" stroke="#2a1838" stroke-width="4"/>${on ? '<path d="M50 80 V94 M26 74 L16 84 M74 74 L84 84" stroke="#ffc23d" stroke-width="6" stroke-linecap="round"/>' : ''}`,
  ],
  flag: [
    'flag',
    'Swish',
    (on) =>
      `<path d="M26 94 V8" stroke="#8a5a3a" stroke-width="7" stroke-linecap="round"/><path transform="translate(0 ${on ? 0 : 50})" d="M28 10 H82 L70 25 L82 40 H28Z" fill="#ff8fab" stroke="#2a1838" stroke-width="4" stroke-linejoin="round"/>`,
  ],
  duck: [
    'duck',
    'Quack',
    (on) =>
      `<path d="M8 74 Q20 66 32 74 T56 74 T80 74 T96 74 V94 H8Z" fill="#6aa9ef"/><g transform="translate(0 ${on ? -8 : 22})"><path d="M22 52 C22 78 78 80 82 46 C72 54 64 50 58 46 C62 30 54 18 42 18 C30 18 24 28 28 38 C24 42 22 46 22 52Z" fill="#ffd45e" stroke="#2a1838" stroke-width="4"/><path d="M28 30 L12 34 L28 40Z" fill="#ff9d2e" stroke="#2a1838" stroke-width="3"/><circle cx="40" cy="30" r="4" fill="#2a1838"/></g>`,
  ],
  door: [
    'hatch',
    'Creak',
    (on) =>
      `<rect x="18" y="10" width="64" height="82" rx="30" fill="#2a3044" stroke="#2a1838" stroke-width="5"/>${on ? '<path d="M18 40 L2 30 V84 L18 92Z" fill="#c98a2e" stroke="#2a1838" stroke-width="4"/><circle cx="50" cy="46" r="5" fill="#fff"/><circle cx="62" cy="46" r="5" fill="#fff"/>' : '<rect x="24" y="16" width="52" height="70" rx="24" fill="#c98a2e" stroke="#2a1838" stroke-width="3"/><circle cx="64" cy="54" r="5" fill="#ffd45e" stroke="#2a1838" stroke-width="3"/>'}`,
  ],
  toast: [
    'toast',
    'Ding',
    (on) =>
      `<g transform="translate(0 ${on ? -20 : 8})"><path d="M26 34 Q26 22 38 22 H62 Q74 22 74 34 V66 H26Z" fill="#e0a860" stroke="#2a1838" stroke-width="4"/></g><rect x="12" y="50" width="76" height="40" rx="11" fill="#ff9d7a" stroke="#2a1838" stroke-width="4"/>`,
  ],
};
// Each lever flips one or two things, nearly always in the OTHER room. Nobody says so: they find out when something behind them goes quack.
export const panel = {
  free: true,
  tell: { a: 'Make your room look like the picture.', b: 'Make your room look like the picture.' },
  hint: (d, st) =>
    !st.n
      ? ['try', 'Those levers must do SOMETHING. Pull one, and see what your friend says.']
      : [
          'panel',
          'Your levers do not seem to do much in here. What about in the other room?',
          'Tell each other every time that something changes. Work out what each lever does, one at a time.',
          'Some levers move two things at once. Pull one of those first, then fix whatever it got wrong with another one.',
        ],
  make(r, lv) {
    const n = lv + 2,
      names = r.mix(Object.keys(GADGET)),
      g = { a: names.slice(0, 3), b: lv > 1 ? names.slice(3, 6) : names.slice(3, 5) },
      all = [...g.a.map((_, i) => ['a', i]), ...g.b.map((_, i) => ['b', i])],
      lev = { a: [], b: [] };
    for (const [who, i] of r.mix(all)) {
      const o = who === 'a' ? 'b' : 'a',
        to = lev[o].length < 3 ? o : who;
      lev[to].push([[who, i]]);
    }
    const flat = [...lev.a, ...lev.b];
    for (let k = 0; k < n - 1; k++) {
      const x = r.pick(flat),
        y = r.pick(all);
      if (x.length < 2 && !x.some(([w, i]) => w === y[0] && i === y[1])) x.push(y);
    }
    const want = { a: g.a.map(() => r.int(0, 1)), b: g.b.map(() => r.int(0, 1)) },
      start = structuredClone(want);
    const s = r.mix(range(flat.length)).slice(0, lv + 2);
    for (const k of s) for (const [w, i] of flat[k]) start[w][i] ^= 1;
    return { g, lev, want, start };
  },
  // Can it still be done, and what is the shortest way? Order never matters, so just try every set of levers.
  solve(d, on) {
    const L0 = ['a', 'b'].flatMap((w) => d.lev[w].map((x, i) => [w, i, x]));
    let best = null;
    for (let m = 0; m < 2 ** L0.length; m++) {
      const c = structuredClone(on),
        use = L0.filter((_, i) => m & (1 << i));
      if (best && use.length >= best.length) continue;
      use.forEach(([, , x]) => x.forEach(([w, i]) => (c[w][i] ^= 1)));
      if (['a', 'b'].every((w) => c[w].every((v, i) => v === d.want[w][i]))) best = use;
    }
    return best;
  },
  fair: (d) => {
    const s = panel.solve(d, d.start);
    return (
      !!s &&
      s.length >= 3 &&
      s.some((x) => x[0] === 'a') &&
      s.some((x) => x[0] === 'b') &&
      ['a', 'b'].every((w) => d.start[w].some((v, i) => v !== d.want[w][i]))
    );
  },
  init: (d) => ({ on: d.start, n: 0 }),
  plan: (d, st) => {
    const [w, i] = panel.solve(d, st.on)[0];
    return [w, { i }];
  },
  tap: (d, a) => [['click', `.pl1[data-i="${a.i}"]`]],
  act(d, st0, a, role) {
    const x = d.lev[role][a.i];
    if (!x) return null;
    const st = structuredClone(st0);
    st.n++;
    x.forEach(([w, i]) => (st.on[w][i] ^= 1));
    return { st, won: ['a', 'b'].every((w) => st.on[w].every((v, i) => v === d.want[w][i])) };
  },
  view: { a: (host, d, ctx) => panelView(host, d, ctx, 'a'), b: (host, d, ctx) => panelView(host, d, ctx, 'b') },
};
function panelView(host, d, ctx, me) {
  const show = (k, on) => pic(GADGET[k][2](on), '0 -6 100 106', 'gad'),
    mine = d.g[me].map(() => h('div', { class: 'gd' })),
    say = h('p', { class: 'says1', role: 'status' }, 'It all looks a bit wrong in here.');
  let was = null;
  host.append(
    h(
      'div',
      { class: 'panel1' },
      h(
        'figure',
        { class: 'wantp' },
        h('figcaption', {}, 'How it should look'),
        h(
          'div',
          { class: 'gds' },
          d.g[me].map((k, i) => h('div', { class: 'gd', html: show(k, d.want[me][i]) })),
        ),
      ),
      h('div', { class: 'nowp1' }, h('b', {}, 'Your room'), h('div', { class: 'gds' }, mine)),
    ),
    h(
      'div',
      { class: 'levers' },
      d.lev[me].map((_, i) =>
        h('button', {
          type: 'button',
          class: 'pl1',
          'data-i': i,
          'aria-label': `Lever ${i + 1}`,
          onclick: (e) => {
            e.currentTarget.classList.toggle('down');
            audio.pluck();
            say.textContent = 'Clunk.';
            ctx.do({ i });
          },
          html: lever(['red', 'blue', 'yellow'][i]),
        }),
      ),
    ),
    say,
  );
  return (st) => {
    d.g[me].forEach((k, i) => {
      if (was && was[i] === st.on[me][i]) return;
      mine[i].innerHTML = show(k, st.on[me][i]);
      mine[i].classList.toggle('good1', st.on[me][i] === d.want[me][i]);
      if (was) {
        mine[i].classList.remove('pop1');
        void mine[i].offsetWidth;
        mine[i].classList.add('pop1');
        say.textContent = `${GADGET[k][1]}! The ${GADGET[k][0]} moved.`;
        audio.pop();
      }
    });
    was = [...st.on[me]];
  };
}

export const KINDS = {
  panel,
  cells,
  galley,
  cabin,
  pipes,
  dress,
  keypad,
  heave,
  song,
  leaks,
  dials,
  maze,
  cargo,
  lineup,
  bunks,
  lock,
  code,
  fuel,
  lights,
  sandwich,
  pump,
  tiles,
  sketch,
  tubes,
  knot,
  nod,
  spot,
  ping,
  taboo,
  cross,
  mind,
  noises,
  jinx,
  steer,
};
