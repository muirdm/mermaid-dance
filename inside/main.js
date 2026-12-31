// The Inside Story: she runs a mermaid from the inside. The rules are in sim.js; this is the screen around them.
import { clock } from '../js/clock.js';
import { follow } from '../js/drag.js';
import { hide, me, menu, needMe, show, toast } from '../js/frame.js';
import { arrow, onward, skipper } from '../js/onward.js';
import { $, h, btn, panel, first, sounds, playBtn, corners, maker, chaptersBtn } from '../js/ui.js';
import { home } from '../js/boot.js';
import { count1 } from '../js/feats.js';
import { Merfolk, playerLook } from '../js/rig.js';
import { face } from '../js/party.js';
import * as audio from '../js/audio.js';
import * as music from '../js/music.js';
import { DT, LEVELS } from './sim.js';
import { ORGANS } from './body.js';
import { CELLS, MAKES, MEALS, NIGHT } from './cells.js';
import { MISSIONS, live, RACE } from './missions.js';
import { BOOK, TRY } from './book.js';
import { NODES, SPOTS, tubeAt, kidney, mind } from './days2.js';
import { BEFORE, AFTER, END, STEPS, CALLS, LOST, nameOf } from './story.js';
import { View, BOX } from './view.js';
import { mug } from './parts.js';
import { load, keep, nextDay, nights, chosen, upsFor } from './save.js';
import { paint, dash, DASH } from './scene.js';

const game = $('#game'),
  stage = $('#stage'),
  ov = $('#overlay'),
  cv = $('#world'),
  view = new View(cv, stage.insertBefore(h('canvas', { id: 'in-under', 'aria-hidden': 'true' }), cv)),
  prog = load(),
  phone = matchMedia('(pointer: coarse)').matches;
// ph: title, scene, talk, play, over. paused: she can still give orders. w: the world, m: which day.
let ph = 'title',
  paused = false,
  w = null,
  m = null,
  day = 0,
  sel = null,
  place = 'reef',
  t = 0;

/* ---------- the furniture ---------- */
const PAUSE = '<path d="M10 7h7v26h-7ZM23 7h7v26h-7Z" fill="currentColor"/>',
  GO = '<path d="M11 6L33 20L11 34Z" fill="currentColor"/>';
const out = h('div', { id: 'in-out' }),
  res = h('div', { id: 'in-res' }),
  tip = h('div', { id: 'in-tip', role: 'status', hidden: true }),
  squads = h('div', { id: 'in-squads' }),
  card = h('div', { id: 'in-card' }),
  bar = h('div', { id: 'in-bar' }, squads, card),
  cast = h('div', { id: 'in-cast', 'aria-hidden': 'true' }),
  saying = h('div', { id: 'in-say', hidden: true }),
  hold = h('button', { id: 'in-hold', type: 'button', onclick: () => halt(!paused) }),
  still = h('div', { id: 'in-still', hidden: true }, 'Paused. You can still give orders.');
stage.append(cast, h('div', { id: 'in-top' }, out, res), hold, tip, still, bar, saying);
const chip = (kind, id, word) => {
  const n = h('b', {}, '0'),
    e = h(
      'button',
      {
        type: 'button',
        class: 'in-chip',
        onclick: () => {
          audio.wake();
          if (ov.hidden && !lines) book(id, hide);
        },
      },
      mug(kind, id, 24),
      h('i', {}, word),
      n,
    );
  e.set = (v) => {
    if (n.textContent === String(v)) return;
    // more of them than a moment ago: that should be seen
    if (id === 'red' && v > +n.textContent) e.animate?.([{ scale: 1.22, background: '#c81f36' }, { scale: 1 }], 700);
    n.textContent = v;
  };
  return e;
};
const chips = {
  sugar: chip('thing', 'sugar', 'Sugar'),
  protein: chip('thing', 'protein', 'Protein'),
  reds: chip('cell', 'red', 'Red cells'),
  water: chip('thing', 'water', 'Water'),
  air: chip('thing', 'air', 'Air'),
  calc: chip('thing', 'calc', 'Calcium'),
  keys: chip('thing', 'key', 'Keys'),
  salt: chip('thing', 'salt', 'Salt'),
  waste: chip('thing', 'waste', 'Waste'),
};

/* ---------- how big everything is ---------- */
function fit() {
  const W = stage.clientWidth,
    H = stage.clientHeight,
    L = playerLook(me().look || {}),
    s = getComputedStyle(stage);
  view.look = { skin: L.skin, tail: L.tail, trim: L.trim, hair: L.hair };
  const l = parseFloat(s.getPropertyValue('padding-left')) || 0,
    r = parseFloat(s.getPropertyValue('padding-right')) || 0,
    on = game.classList.contains('on');
  // Decided before anything is measured, because the bar is higher on a tall screen.
  const tall = H > W && (W <= 760 || H - 270 > W * 1.05);
  game.classList.toggle('tall', tall);
  const top = on ? $('#in-top').getBoundingClientRect().bottom - stage.getBoundingClientRect().top + 2 : 10,
    low = on ? H - (bar.getBoundingClientRect().top - stage.getBoundingClientRect().top) + 4 : 10;
  if (!on) {
    // on the first page she makes room for the words
    const up = H > W;
    return view.fit(W, H, up ? { x: 0, y: H * 0.43, w: W, h: H * 0.56 } : { x: W * 0.4, y: 10, w: W * 0.59, h: H - 20 });
  }
  const room = tall ? (w?.board === 'brain' ? 80 : 58) : 0; // for whoever says something
  view.fit(W, H, { x: l, y: top + room, w: W - l - r, h: H - top - low - room });
}
let due = 0;
const refit = () => {
  clearTimeout(due);
  due = setTimeout(fit, 90);
};
addEventListener('resize', refit);
// The stage can change without the window: toolbars come and go.
new ResizeObserver(() => (stage.clientWidth !== view.W || stage.clientHeight !== view.H) && refit()).observe(stage);
document.fonts?.ready.then(() => ph === 'play' && fit());

/* ---------- talking, with everything else standing still ---------- */
let lines = null;
const VOICE = {
  brain: 'norman',
  heart: 'evie',
  gut: 'gary',
  skin: 'biscuit',
  marrow: 'moss',
  tail: 'duncan',
  node: 'owl',
  spine: 'claude',
  dash: 'hook',
  pancreas: 'evie',
  glands: 'evie',
  kidney: 'owl',
  bladder: 'gary',
  breaker: 'duncan',
  builder: 'biscuit',
};
const picture = (who, px, mood) => {
  if (who === 'me' || who === 'dash') {
    const f = face(who === 'me' ? me().look : DASH);
    return h('span', { class: 'in-face', style: `width:${px}px;height:${px}px` }, f);
  }
  return mug(CELLS[who] ? 'cell' : 'organ', who, px, {
    mood: { smile: 'happy', worried: 'sad', surprised: 'wow', smirk: 'cross' }[mood] || mood,
  });
};
function talk(list, then) {
  if (!list?.length) return then?.();
  lines = { list, i: 0, then };
  line();
}
function line() {
  const [who, text, mood] = lines.list[lines.i],
    s = text.replaceAll('{me}', me().name);
  saying.replaceChildren(
    picture(who, Math.min(innerHeight, innerWidth) < 480 ? 62 : 92, mood),
    h('div', {}, h('b', {}, nameOf(who, me().name)), h('p', { 'aria-live': 'polite' }, s)),
    arrow(),
    ...(lines.list.length > 1 ? [skipper(() => done())] : []),
  );
  saying.hidden = false;
  for (const [id, p] of Object.entries(folk)) p.setMood(id === who ? mood || 'smile' : p.rest);
  if (ORGANS[who]) point = { organ: who };
  audio.speak(s, VOICE[who] || who);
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
  point = null;
  audio.hush();
  f?.();
}
onward(() => next(), { once: false, wait: 0, when: () => !!lines && ov.hidden });

/* ---------- outside ---------- */
let folk = {};
function people(on) {
  folk = {};
  cast.replaceChildren();
  if (!on) return;
  const a = new Merfolk(playerLook(me().look), { mood: 'happy' }),
    b = dash();
  a.rest = 'smile';
  b.rest = 'smile';
  a.svg.classList.add('in-me');
  b.svg.classList.add('in-dash');
  cast.append(a.svg, b.svg);
  cast.dataset.at = place;
  folk = { me: a, dash: b };
}

/* ---------- the start ---------- */
const homeward = () => home();
function title() {
  stop();
  ph = 'title';
  show(
    [
      h('h1', { class: 'wordmark quest' }, h('span', {}, 'The Inside'), h('span', {}, 'Story')),
      h('p', { class: 'sub' }, 'You are in charge of a mermaid. The inside of one.'),
      h(
        'div',
        { class: 'row starts' },
        playBtn(() => needMe(() => (nextDay(prog) === null ? days() : begin(nextDay(prog))), title)),
        Object.keys(prog.stars).length ? chaptersBtn(days) : null,
      ),
      ...corners(
        homeward,
        () => settings(title),
        () => show(maker({ heading: 'My mermaid', needName: true, done: title, back: title }), { esc: title }),
      ),
    ],
    { cls: 'title in-title', esc: homeward },
  );
}
// Behind the title: somebody who has nothing to do today.
function idle() {
  w = MISSIONS[1].make({ seed: 5, reds: 16, levels: { gut: 2, marrow: 1, tail: 1, fin: 1, node: 1 } });
  w.swims = true;
  m = null;
  game.classList.remove('on');
}
function stop() {
  clearCoach();
  lines = null;
  saying.hidden = true;
  people(false);
  sel = null;
  paused = false;
  still.hidden = true;
  view.box = BOX;
  idle();
  music.at('inside');
  fit();
}
function days() {
  stop();
  ph = 'title';
  const n = nextDay(prog);
  show(
    panel(
      'wide',
      h('h1', {}, 'Days'),
      ...[0, 8].map((from) => [
        h('h2', {}, from ? 'Week two: the way home' : 'Week one: the Great Crossing'),
        h(
          'div',
          { class: from ? 'in-days six' : 'in-days' },
          MISSIONS.slice(from, from ? undefined : 8).map((q, j) => {
            const i = from + j;
            const s = prog.stars[q.id],
              open = s || i === n;
            return h(
              'button',
              {
                type: 'button',
                class: 'in-day' + (open ? '' : ' shut'),
                disabled: !open,
                onclick: () => {
                  audio.wake();
                  needMe(() => begin(i), days);
                },
              },
              mug('organ', q.icon, 64),
              h('span', {}, h('b', {}, `Day ${i + 1}: ${q.name}`), h('i', {}, q.teaches)),
              h('em', { 'aria-label': `${(s || []).filter(Boolean).length} of 3 stars` }, stars(s)),
            );
          }),
        ),
      ]),
      n === null ? h('p', {}, 'She is home again. You can play each of her days again, and get the stars that are missing.') : null,
      h(
        'div',
        { class: 'row', style: 'margin-top:16px' },
        first(btn('Back', title)),
        btn('The body book', () => book(null, days), 'go soft'),
      ),
    ),
    { esc: title },
  );
}
const STAR = 'M12 1.8L15 8.6L22.400 9.300L16.800 14.200L18.500 21.500L12 17.600L5.500 21.500L7.200 14.200L1.600 9.300L9 8.600Z',
  stars = (s) =>
    [0, 1, 2].map((i) =>
      h('span', {
        class: 'in-star' + (s?.[i] ? ' got' : ''),
        html: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${STAR}"/></svg>`,
      }),
    );

/* ---------- a day ---------- */
function begin(i, again) {
  // Somebody who finished the first week before there was a second one still has a night to choose.
  if (!again && i && prog.stars[MISSIONS[i - 1].id] && !chosen(prog, i - 1)) {
    day = i - 1;
    m = MISSIONS[day];
    return night(() => begin(i));
  }
  day = i;
  m = MISSIONS[i];
  hide();
  clearCoach();
  game.classList.remove('on');
  sel = null;
  if (again) return meals();
  const B = BEFORE[m.id];
  ph = 'scene';
  place = B.at;
  people(true);
  music.at('inside');
  talk(B.lines, () => {
    people(false);
    meals();
  });
}
const BREAKFAST = ['fruit', 'noodle', 'clam', 'soup'];
// Before the race she chooses what is for breakfast.
function meals() {
  if (!m.meals) return enter();
  ph = 'scene';
  const got = new Set();
  const go = first(btn('Eat them', () => (hide(), enter([...got])))),
    list = BREAKFAST.map((k) =>
      h(
        'button',
        {
          type: 'button',
          class: 'in-meal',
          'aria-pressed': 'false',
          onclick: () => {
            audio.pop();
            if (got.has(k)) got.delete(k);
            else {
              if (got.size >= m.meals) got.delete([...got][0]);
              got.add(k);
            }
            draw();
          },
        },
        dish(k),
      ),
    );
  const draw = () => {
    BREAKFAST.forEach((k, j) => list[j].setAttribute('aria-pressed', got.has(k)));
    go.disabled = got.size < m.meals;
  };
  draw();
  show(
    panel(
      '',
      h('h1', {}, `What does she eat before the ${m.id === 'race' ? 'race' : 'Crossing'}?`),
      h('p', {}, 'Pick two. It has to last until the end.'),
      h('div', { class: 'in-meals' }, list),
      h('div', { class: 'row mid' }, go),
    ),
    { esc: title },
  );
}
const FOOD = {
  broth:
    '<path d="M18 40H76V70C76 84 66 90 47 90S18 84 18 70Z" fill="#fff6f0" stroke="#2a1838" stroke-width="5"/><path d="M76 48C94 46 94 72 76 70" fill="none" stroke="#2a1838" stroke-width="6"/><ellipse cx="47" cy="40" rx="29" ry="9" fill="#ffd98a" stroke="#2a1838" stroke-width="5"/><path d="M36 26C30 19 42 15 36 7M56 26C50 19 62 15 56 7" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
  kelp: '<g fill="#4fae5c" stroke="#2a1838" stroke-width="5" stroke-linejoin="round"><path d="M50 92C34 74 60 62 44 44C34 32 44 18 50 8C62 22 62 34 58 44C54 60 72 72 50 92Z"/><path d="M34 90C14 76 26 60 16 46C34 46 44 66 34 90ZM66 90C88 78 74 60 86 46C68 46 56 66 66 90Z"/></g>',
  fruit:
    '<path d="M50 14V30" stroke="#2f7a4a" stroke-width="6"/><g fill="#7a5bd6" stroke="#2a1838" stroke-width="4"><circle cx="34" cy="40" r="13"/><circle cx="60" cy="38" r="13"/><circle cx="24" cy="60" r="13"/><circle cx="48" cy="58" r="13"/><circle cx="72" cy="58" r="13"/><circle cx="37" cy="78" r="13"/><circle cx="61" cy="78" r="13"/></g>',
  noodle:
    '<path d="M10 48H90C90 76 72 90 50 90S10 76 10 48Z" fill="#ff7a5c" stroke="#2a1838" stroke-width="5"/><path d="M18 46C18 28 34 30 34 44C34 24 52 26 52 44C54 26 70 28 70 44C74 34 84 36 82 46" fill="none" stroke="#2a1838" stroke-width="13" stroke-linecap="round"/><path d="M18 46C18 28 34 30 34 44C34 24 52 26 52 44C54 26 70 28 70 44C74 34 84 36 82 46" fill="none" stroke="#7bc65a" stroke-width="7" stroke-linecap="round"/>',
  clam: '<path d="M10 56C10 26 30 14 50 14S90 26 90 56C76 66 24 66 10 56Z" fill="#ffd9bf" stroke="#2a1838" stroke-width="5"/><path d="M50 16V60M30 22L38 60M70 22L62 60" stroke="#c98a6a" stroke-width="4"/><path d="M12 60C24 88 76 88 88 60C74 70 26 70 12 60Z" fill="#ff9ec6" stroke="#2a1838" stroke-width="5"/>',
  sard: '<g stroke="#2a1838" stroke-width="4.500" stroke-linejoin="round"><path d="M12 30C26 14 54 14 68 30L86 18V42L68 30C54 46 26 46 12 30Z" fill="#b9d3e6"/><path d="M12 60C26 44 54 44 68 60L86 48V72L68 60C54 76 26 76 12 60Z" fill="#9fc0dc"/></g><path d="M30 30H58M36 24V36M44 23V37M52 24V36M30 60H58M36 54V66M44 53V67M52 54V66" stroke="#fff6f0" stroke-width="3"/><circle cx="22" cy="28" r="3" fill="#2a1838"/><circle cx="22" cy="58" r="3" fill="#2a1838"/>',
  greens:
    '<g fill="#7bc65a" stroke="#2a1838" stroke-width="5" stroke-linejoin="round"><path d="M50 90C20 84 10 58 22 34C44 38 52 60 50 90Z"/><path d="M50 90C80 84 90 58 78 34C56 38 48 60 50 90Z"/><path d="M50 88C34 62 36 32 50 12C64 32 66 62 50 88Z" fill="#9bdc72"/></g><path d="M50 26V84" stroke="#4d8f3a" stroke-width="4"/>',
  candy:
    '<path d="M50 52V94" stroke="#2a1838" stroke-width="11"/><path d="M50 52V92" stroke="#fff6f0" stroke-width="5"/><circle cx="50" cy="38" r="29" fill="#ff8fb0" stroke="#2a1838" stroke-width="5"/><path d="M50 38C50 30 62 32 60 42C58 54 38 52 38 38C38 20 66 18 70 38" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
  spring:
    '<path d="M26 20H74L68 88H32Z" fill="#e6f7ff" stroke="#2a1838" stroke-width="5" stroke-linejoin="round"/><path d="M29 42H71L67 85H33Z" fill="#5cc8f5"/><circle cx="44" cy="58" r="4" fill="#fff"/><circle cx="56" cy="70" r="3" fill="#fff"/>',
  ray: '<path d="M12 50C12 24 32 14 50 14S88 24 88 50C74 60 26 60 12 50Z" fill="#ffd9bf" stroke="#2a1838" stroke-width="5"/><path d="M50 16V54M32 22L38 54M68 22L62 54" stroke="#c98a6a" stroke-width="4"/><path d="M14 58C30 48 40 70 52 58C64 48 76 68 88 56C82 86 20 88 14 58Z" fill="#7bc65a" stroke="#2a1838" stroke-width="5"/>',
  brine:
    '<path d="M10 48H90C90 76 72 90 50 90S10 76 10 48Z" fill="#8fb8e0" stroke="#2a1838" stroke-width="5"/><path d="M18 46C18 28 34 30 34 44C34 24 52 26 52 44C54 26 70 28 70 44C74 34 84 36 82 46" fill="none" stroke="#2a1838" stroke-width="13" stroke-linecap="round"/><path d="M18 46C18 28 34 30 34 44C34 24 52 26 52 44C54 26 70 28 70 44C74 34 84 36 82 46" fill="none" stroke="#ffe08a" stroke-width="7" stroke-linecap="round"/><g fill="#fff"><circle cx="36" cy="14" r="3.500"/><circle cx="50" cy="8" r="3.500"/><circle cx="62" cy="16" r="3.500"/></g>',
  soup: '<path d="M8 46H92C92 76 74 90 50 90S8 76 8 46Z" fill="#4aa3e0" stroke="#2a1838" stroke-width="5"/><ellipse cx="50" cy="46" rx="42" ry="13" fill="#ffc93d" stroke="#2a1838" stroke-width="5"/><path d="M32 46C40 38 52 38 60 46L70 39V53L60 46C52 54 40 54 32 46Z" fill="#ff7f5c" stroke="#2a1838" stroke-width="3.500"/><path d="M36 24C32 18 40 14 36 8M58 24C54 18 62 14 58 8" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>',
};
const drops = (v, id) =>
  h(
    'span',
    { class: 'in-drops' },
    v > 0.5 ? Array.from({ length: Math.min(6, Math.round(v)) }, () => mug('thing', id, 18)) : h('small', {}, 'none'),
  );
function dish(k) {
  const f = MEALS[k];
  return [
    h('span', { class: 'in-dish', html: `<svg viewBox="0 0 100 100" aria-hidden="true">${FOOD[k]}</svg>` }),
    h('b', {}, f.name),
    h('i', {}, f.say),
    ...(m?.id === 'crack'
      ? ['sugar', 'protein', 'calc']
      : m?.id === 'salt'
        ? ['sugar', 'water', 'salt', 'waste']
        : m?.id === 'clam'
          ? ['sugar', 'water']
          : ['sugar', 'protein']
    ).map((q) =>
      h(
        'span',
        { class: 'in-has' },
        { sugar: 'Sugar', protein: 'Protein', water: 'Water', calc: 'Calcium', salt: 'Salt', waste: 'Waste' }[q],
        drops(((f[q] ?? f.has?.[q] ?? 0) * f.bites) / { sugar: 11, protein: 9, water: 6, calc: 4, salt: 5, waste: 6 }[q], q),
      ),
    ),
  ];
}
let food = null,
  brush = 'water';
function enter(f) {
  if (f) food = f;
  people(false);
  w = m.make({ ups: upsFor(prog, day), seed: (Math.random() * 1e6) | 0, ...(m.meals ? { food } : {}) });
  m.begin(w);
  ph = 'talk';
  game.classList.add('on');
  halt(false);
  sel = null;
  coach = { steps: [...(STEPS[m.id] || [])], said: new Set(), now: null, queue: [] };
  brush = 'water';
  w.board = m.board?.(w) ?? null;
  view.box = m.boxes?.[w.board] || m.box || BOX;
  res.replaceChildren(...(m.chips || ['sugar', 'protein', 'reds']).map((k) => chips[k]));
  outside();
  build();
  tick();
  fit();
  music.at(m.song || 'inside');
  talk(BEFORE[m.id].inside, () => {
    ph = 'play';
  });
}
function halt(on) {
  paused = on;
  still.hidden = !on;
  hold.innerHTML = `<svg viewBox="0 0 40 40" aria-hidden="true">${on ? GO : PAUSE}</svg><span>${on ? 'Go on' : 'Pause'}</span>`;
}

/* ---------- somebody has something to say while it goes on ---------- */
let coach = null,
  point = null;
function clearCoach() {
  coach = null;
  point = null;
  tip.hidden = true;
}
function call(id) {
  const c = CALLS[id];
  if (!c || !coach) return;
  // This one cannot wait, and it can happen again.
  if (c.urgent) {
    const now = coach.now;
    if (now?.id === id) return;
    if (now?.until) coach.steps.unshift(now);
    coach.queue = coach.queue.filter((q) => q.id !== id);
    return say1({ ...c, id });
  }
  if (coach.said.has(id)) return;
  coach.said.add(id);
  coach.queue.push({ ...c, id });
}
function say1(c) {
  coach.now = { ...c, t: 0 };
  tip.replaceChildren(
    picture(c.who, 46, ''),
    h('p', {}, h('b', {}, nameOf(c.who, me().name) + ': '), c.text),
    ...(c.id === 'told' ? [h('button', { type: 'button', class: 'in-do', onclick: () => pull() }, 'Pull it back!')] : []),
    ...(c.id === 'grapes' ? [h('button', { type: 'button', class: 'in-do', onclick: grab }, 'Grab them!')] : []),
  );
  tip.hidden = false;
  audio.note(67, 0, 0.09);
  audio.note(72, 0.08, 0.12);
  audio.speak(c.text, VOICE[c.who] || c.who);
}
function pull() {
  if (w?.pull()) audio.pop();
}
function grab() {
  if (!w?.grab()) return;
  audio.pop();
  if (w.organs.gut.lvl < 2) call('digest');
}
function coaching(dt) {
  if (!coach) return;
  const c = coach.now;
  if (c) {
    if (!paused) c.t += dt;
    const over = c.until ? c.until(w) || (c.time && c.t > c.time) : c.t > (c.time || 7);
    if (over) {
      coach.now = null;
      tip.hidden = true;
    }
  }
  if (!coach.now) {
    const s = coach.steps[0];
    if (coach.queue.length) say1(coach.queue.shift());
    else if (s && (!s.when || s.when(w))) {
      coach.steps.shift();
      if (!s.until || !s.until(w)) say1(s);
    }
  }
  if (w.race) w.race.held = !!coach.now?.hold || !!coach.steps[0]?.hold;
  point = coach.now?.point?.(w) || null;
}

/* ---------- what happens in there, for the eyes and the ears ---------- */
let last = {};
const sfx = (k, gap, f) => {
  if (t - (last[k] || -9) < gap) return;
  last[k] = t;
  f();
};
function meet(id) {
  if (!BOOK[id] || prog.met.includes(id)) return;
  prog.met.push(id);
  keep(prog);
}
function news() {
  for (const e of w.news) {
    const x = e.x,
      y = e.y;
    if (e.k === 'ate') {
      view.add('pop', x, y, { c: e.germ === 'slick' ? '#c98aff' : '#8be04e' });
      sfx('ate', 0.09, () => audio.note(76 + ((Math.random() * 3) | 0) * 2, 0, 0.07));
      meet(e.germ);
    } else if (e.k === 'spent') view.add('pop', x, y, { c: '#fff6d2' });
    else if (e.k === 'fell') {
      view.add('pop', x, y, { c: '#d8c4ff' });
      sfx('fell', 0.4, () => audio.note(50, 0, 0.12));
    } else if (e.k === 'plug') {
      view.add('pop', x, y, { c: '#ffd24a' });
      sfx('plug', 0.1, () => audio.note(60 + ((Math.random() * 4) | 0), 0, 0.06));
    } else if (e.k === 'shut') audio.done();
    else if (e.k === 'born') {
      const M = MAKES[e.what];
      view.add('word', ...bed(M.at), { text: e.what === 'relay' ? 'Mended!' : count(e.what), size: 15 });
      audio.note(72, 0, 0.1);
      audio.note(79, 0.09, 0.16);
      meet(e.what === 'relay' ? 'spine' : e.what);
      if (e.what === 'bcell' || e.what === 'tcell') call(e.what);
      if (e.what === 'red') call('more');
    } else if (e.k === 'bled') {
      view.add('word', x, y, { text: 'One red cell lost', c: '#ffb3bd', size: 13 });
      call('bled');
    } else if (e.k === 'slip') {
      view.add('word', x, y, { text: 'Slips off', size: 12 });
      call(w.known.has('slick') ? 'again' : 'slip');
      meet('slick');
    } else if (e.k === 'stuck') view.add('pop', x, y, { c: '#ffe45e' });
    else if (e.k === 'burn') {
      audio.boom();
      view.add('word', x, y, { text: 'Hot!', c: '#ff9330', size: 20 });
      call('burn');
    } else if (e.k === 'hot') sfx('hot', 1, () => audio.note(58, 0, 0.5));
    else if (e.k === 'pulled') audio.shimmer();
    else if (e.k === 'nerve') {
      audio.fanfare();
      call('nerve');
    } else if (e.k === 'sprint') audio.shimmer();
    else if (e.k === 'known') {
      audio.fanfare();
      call('known');
      meet('node');
    } else if (e.k === 'wound') meet('skin');
    else if (e.k === 'won' || e.k === 'lost') return void setTimeout(() => over(e.k), 900);
    else {
      more(e);
      call(e.k);
    }
  }
  w.news.length = 0;
  if (w.race && w.race.t > 0 && w.sugar < 6) call('low');
  if (w.germs.length > 22) call('many');
  if (m.id === 'numb' && !coach.said.has('nests') && w.germs.some((g) => g.k === 'nest' && w.lit(g))) {
    call('nests');
    meet('nest');
  }
}
// What happens only on some days.
function more({ k, x, y, organ, n }) {
  if (k === 'found') {
    view.add('pop', x, y, { c: '#ff8fb0' });
    view.add('word', x, y, { text: 'Got one!', size: 14 });
    sfx('found', 0.2, () => (audio.note(79, 0, 0.08), audio.note(84, 0.08, 0.12)));
  } else if (k === 'hatch') {
    for (let i = 0; i < 3; i++) view.add('pop', x + i * 9, y - i * 5, { c: '#b6e22e' });
    sfx('hatch', 0.3, () => audio.note(47, 0, 0.18));
    meet('sniff');
  } else if (k === 'sneeze') {
    audio.boom();
    view.add('word', 1690, 250, { text: n ? 'Hatchoo!' : 'Choo', size: 24, c: '#cfe8ff' });
    for (let i = 0; i < 12; i++) view.add('pop', 1620 + ((i * 53) % 280), 270 + ((i * 37) % 200), { c: '#cfe8ff' });
  } else if (k === 'sniffs') meet('sniff');
  else if (k === 'sat') {
    view.add('pop', x, y, { c: '#a24ad0' });
    sfx('sat', 0.3, () => audio.note(49, 0, 0.1));
    meet('cramp');
  } else if (k === 'grew') {
    view.add('pop', x, y, { c: '#57c9b0' });
    sfx('grew', 0.2, () => audio.note(74, 0, 0.08));
    meet('pal');
  } else if (k === 'starved') view.add('pop', x, y, { c: '#d6ff8f' });
  else if (k === 'up') {
    audio.boom();
    view.add('word', ...bed('stomach'), { text: 'Blaaargh!', size: 22, c: '#d6ff8f' });
    meet('acid');
  } else if (k === 'flush') {
    audio.shimmer();
    view.add('word', ...bed('gut'), { text: 'Whoooosh!', size: 24, c: '#8fdcff' });
    for (let i = 0; i < 14; i++) view.add('pop', 850 + ((i * 47) % 230), 420 + ((i * 31) % 160), { c: '#8fdcff' });
  } else if (k === 'ring') {
    view.add('word', x, y, { text: 'Alarm!', size: 15, c: '#ffb3a8' });
    sfx('ring', 0.25, () => (audio.note(82, 0, 0.07), audio.note(77, 0.08, 0.07), audio.note(82, 0.16, 0.07)));
    meet('alarm');
  } else if (k === 'hush') {
    view.add('word', x, y, { text: 'Shhh', size: 13, c: '#b9f0d0' });
    sfx('hush', 0.3, () => audio.note(64, 0, 0.16));
  } else if (k === 'dust') meet('dust');
  else if (k === 'adren') {
    audio.fanfare();
    meet('adren');
  } else if (k === 'squeezed') {
    audio.shimmer();
    meet('spleen');
  } else if (k === 'nap') {
    view.add('word', ...bed(organ), { text: 'Fell asleep', size: 15, c: '#cfe8ff' });
    audio.note(52, 0, 0.3);
  } else if (k === 'air') audio.fanfare();
}
const bed = (id) => [ORGANS[id].x, ORGANS[id].y - 40];

/* ---------- the bar at the bottom ---------- */
const FIGHTS = (k) => !!(CELLS[k].bite || CELLS[k].shoots);
let cards = new Map(),
  everyone = null,
  dials = null;
function build() {
  cards = new Map();
  squads.replaceChildren();
  everyone = h(
    'button',
    { type: 'button', class: 'in-sq all', hidden: true, onclick: () => pick(sel?.all ? null : { all: true }) },
    h('span', { class: 'in-allpic' }, mug('cell', 'macro', 26), mug('cell', 'neutro', 22)),
    h('i', {}, 'All fighters'),
  );
  squads.append(everyone);
  choose(null);
}
function rows() {
  const live1 = new Set();
  for (const s of w.squads) {
    live1.add(s.id);
    let c = cards.get(s.id);
    if (!c) {
      const n = h('b', {}, ''),
        b = h(
          'button',
          { type: 'button', class: 'in-sq', onclick: () => pick(sel?.squad === s.id ? null : { squad: s.id }) },
          mug('cell', s.k, 38),
          h('i', {}, CELLS[s.k].name),
          n,
        );
      c = { b, n };
      cards.set(s.id, c);
      squads.insertBefore(b, everyone);
    }
    const n = w.units.filter((u) => u.sq === s.id).length,
      tag = w.units.some((u) => u.sq === s.id && u.tag);
    if (c.n.textContent !== String(n)) c.n.textContent = n;
    c.b.classList.toggle('on', sel?.squad === s.id || !!(sel?.all && FIGHTS(s.k)));
    c.b.classList.toggle('tag', tag);
    c.b.classList.toggle('ask', point?.squad === s.k && !sel);
  }
  for (const [id, c] of cards)
    if (!live1.has(id)) {
      c.b.remove();
      cards.delete(id);
    }
  everyone.hidden = w.squads.filter((s) => FIGHTS(s.k)).length < 2;
  everyone.classList.toggle('on', !!sel?.all);
  if ((sel?.squad && !live1.has(sel.squad)) || (sel?.all && everyone.hidden)) pick(null);
}
function pick(s) {
  audio.wake();
  if (s) audio.pop();
  choose(s);
}
function choose(s) {
  sel = s;
  dials = null;
  card.classList.toggle('none', !s);
  game.classList.toggle('boarded', !!w?.board && w.board !== 'bone');
  if (!s && w?.board && w.board !== 'bone' && m) return void board();
  if (!s) return void card.replaceChildren(h('p', { class: 'in-hint' }, m ? `${m.goal} Tap an organ, or a squad.` : ''));
  if (s.squad || s.all) {
    const q = w.squads.find((z) => z.id === s.squad),
      k = q?.k;
    card.replaceChildren(
      h(
        'div',
        { class: 'in-who' },
        s.all ? null : mug('cell', k, 46),
        h('div', { class: 'long' }, h('b', {}, s.all ? 'All fighters' : CELLS[k].name), h('p', {}, 'Tap where they should go.')),
      ),
      s.all ? null : about(k),
    );
    rows();
    return;
  }
  const id = s.organ,
    o = w.organs[id],
    makes = Object.keys(MAKES).filter((k) => MAKES[k].at === id && w.can.has(k)),
    list = [];
  meet(id);
  const made = h('div', { class: 'in-makes' }),
    parts = [
      h('div', { class: 'in-who' }, mug('organ', id, 46, id === 'gut' ? { mood: 'ok' } : {}), h('div', {}, h('b', {}, ORGANS[id].name))),
    ];
  if (o && id !== 'brain') {
    const pips = [1, 2, 3].map(() => h('u')),
      word = h('span', { class: 'in-lvl' }),
      less = h('button', { type: 'button', class: 'in-pm', 'aria-label': 'Less blood', onclick: () => pour(-1) }, '−'),
      more = h('button', { type: 'button', class: 'in-pm', 'aria-label': 'More blood', onclick: () => pour(1) }, '+'),
      pour = (d) => {
        audio.wake();
        if (o.lvl + d < 0 || o.lvl + d > 3) return;
        w.blood(id, o.lvl + d);
        audio.note(56 + o.lvl * 5, 0, 0.12);
        tick();
      };
    parts.push(
      h(
        'div',
        { class: 'in-blood' },
        h('span', { class: 'in-cap' }, 'Blood'),
        h('div', {}, less, h('span', { class: 'in-pips' }, pips, word), more),
      ),
    );
    list.push(() => {
      pips.forEach((p, i) => p.classList.toggle('on', i < o.lvl));
      if (word.textContent !== LEVELS[o.lvl]) word.textContent = LEVELS[o.lvl];
      less.disabled = o.lvl === 0;
      more.disabled = o.lvl === 3;
      more.classList.toggle('ask', point?.organ === id && coach?.now?.until && !makes.length && o.lvl < 3);
    });
  }
  for (const k of makes) {
    const M = MAKES[k],
      n = h('u'),
      fill = h('s'),
      b = h(
        'button',
        {
          type: 'button',
          class: 'in-make',
          onclick: () => {
            audio.wake();
            const no = w.not(k);
            if (no) return refuse(k, no);
            w.make(k);
            audio.pop();
            tick();
          },
        },
        h(
          'span',
          { class: 'in-cost' },
          k === 'relay' ? mug('organ', 'spine', 34, { mood: 'happy' }) : mug('cell', k, 34),
          mug('thing', 'sugar', 17),
          String(M.sugar),
          mug('thing', 'protein', 17),
          String(M.protein),
        ),
        h('b', {}, k === 'relay' ? 'Mend the wires' : count(k)),
        h('i', {}, M.for),
        n,
        fill,
      );
    made.append(b);
    list.push(() => {
      const Q = o.queue.filter((z) => z.k === k),
        no = w.not(k),
        first1 = o.queue[0]?.k === k ? o.queue[0] : null;
      b.classList.toggle('no', !!no);
      n.textContent = Q.length ? Q.length : '';
      n.hidden = !Q.length;
      fill.style.width = first1 ? `${100 - (first1.left / first1.of) * 100}%` : '0';
      b.classList.toggle('ask', point?.organ === id && WANT[coach?.now?.who]?.includes(k) && !Q.length && wanted(k));
    });
  }
  const extra = (label, sub, fn, state) => {
    const s1 = h('small', {}, sub),
      b = h('button', { type: 'button', class: 'in-make act1', onclick: fn }, h('b', {}, label), s1);
    made.append(b);
    list.push(() => state(b, s1));
  };
  if (id === 'brain')
    extra(
      'Fever',
      '',
      () => {
        audio.wake();
        if (!w.fever && w.sugar < 6) return refuse('fever', 'sugar');
        w.fever = !w.fever;
        audio.note(w.fever ? 70 : 58, 0, 0.3);
        meet('fever');
        tick();
      },
      (b, s1) => {
        b.classList.toggle('lit', w.fever);
        b.querySelector('b').textContent = w.fever ? 'Stop the fever' : 'Start a fever';
        s1.textContent = w.fever ? 'It is using up sugar' : 'Germs double more slowly. Costs sugar all the time';
      },
    );
  if (id === 'tail')
    extra(
      'Sprint',
      '',
      () => {
        audio.wake();
        if (!w.swims) return note1('She is not swimming yet.');
        if (w.burst || w.tired) return;
        if (!w.sprint()) refuse('sprint', 'sugar');
        tick();
      },
      (b, s1) => {
        b.classList.toggle('lit', w.burst > 0);
        b.classList.toggle('no', !w.swims || w.tired > 0 || w.sugar < 12);
        const x = w.burst > 0 ? 'Going!' : w.tired > 0 ? `Resting: ${Math.ceil(w.tired)}` : 'Needs no oxygen. Costs 12 sugar';
        if (s1.textContent !== x) s1.textContent = x;
      },
    );
  // what only this day has
  for (const a of w.acts.filter((q) => q.at === id)) {
    const [b, f] = actBtn(a, id);
    made.append(b);
    list.push(f);
  }
  if (made.firstChild) parts.push(made);
  const say2 = { heart: 'It beats by itself, and faster when she works hard.', lungs: 'Every red cell stops here to pick up oxygen.' }[id];
  if (say2 && !w.acts.some((a) => a.at === id)) parts.push(h('p', { class: 'in-line' }, say2));
  if ((id === 'liver' && !w.acts.some((a) => a.at === id)) || id === 'stomach') {
    const p = h('p', { class: 'in-line' });
    parts.push(p);
    list.push(() => {
      const n = w.stomach.length + w.inGut.length,
        x =
          id === 'liver'
            ? `It is keeping ${Math.floor(w.sugar)} sugar and ${Math.floor(w.protein)} protein. There is room for ${w.most} of each.`
            : n
              ? `${n} bites are still on their way through.`
              : 'Empty.';
      if (p.textContent !== x) p.textContent = x;
    });
  }
  if (id === 'gut') {
    const p = h('p', { class: 'in-line' });
    parts.push(p);
    list.push(() => {
      const n = w.stomach.length + w.inGut.length + (w.tube?.length || 0),
        x = n ? `${n} bites to go. More blood, faster sugar.` : 'Nothing to do. There is no food.';
      if (p.textContent !== x) p.textContent = x;
    });
  }
  if (id === 'node') {
    const p = h('p', { class: 'in-line' });
    parts.push(p);
    list.push(() => {
      const x = w.study
        ? `Looking for something that sticks: ${Math.round((w.study.done / w.study.of) * 100)}%`
        : w.known.size
          ? ''
          : 'It is waiting for a piece of a germ.';
      if (p.textContent !== x) p.textContent = x;
    });
  }
  parts.push(about(id));
  card.replaceChildren(...parts);
  dials = () => list.forEach((f) => f());
  dials();
}
// A button for something that only this day has, and what keeps it up to date.
function actBtn(a, id) {
  const s1 = h('small', {}, ''),
    b = h(
      'button',
      {
        type: 'button',
        class: 'in-make act1',
        onclick: () => {
          audio.wake();
          const no = w.bars(a.id);
          if (no) return no === 'rest' ? null : refuse(a.id, no);
          w.act(a.id);
          audio.pop();
          tick();
        },
      },
      h('b', {}, a.name),
      s1,
    );
  return [
    b,
    () => {
      const on = !!a.lit?.(w),
        no = w.bars(a.id),
        x = no === 'rest' ? `Ready in ${Math.ceil(w.rest[a.id])}` : on ? a.now : a.say,
        name = on ? a.off : a.name;
      b.classList.toggle('lit', on);
      b.classList.toggle('no', !!no);
      b.classList.toggle('ask', !on && !no && (point?.act ? point.act === a.id : !!id && point?.organ === id));
      if (b.firstChild.textContent !== name) b.firstChild.textContent = name;
      if (s1.textContent !== x) s1.textContent = x;
    },
  ];
}
// The tube of the kidneys and the brain at night fill the picture, so what can be done there is always in the bar.
function board() {
  const made = h('div', { class: 'in-makes' }),
    list = [];
  if (w.board === 'tube')
    for (const [k, name, say] of [
      ['water', 'Water door', 'Works better next to a salt pump'],
      ['salt', 'Salt pump', 'Takes salt back'],
      ['sugar', 'Sugar pump', 'Takes sugar back'],
    ]) {
      const b = h(
        'button',
        {
          type: 'button',
          class: 'in-make act1 tool',
          onclick: () => {
            audio.wake();
            audio.pop();
            brush = k;
            tick();
          },
        },
        mug('thing', k, 30),
        h('b', {}, name),
        h('small', {}, say),
      );
      made.append(b);
      list.push(() => {
        b.classList.toggle('lit', brush === k);
        b.setAttribute('aria-pressed', brush === k);
        b.classList.toggle('ask', point?.tool === k && brush !== k);
      });
    }
  for (const a of w.acts.filter((q) => q.at === 'board')) {
    const [b, f] = actBtn(a);
    made.append(b);
    list.push(f);
  }
  card.replaceChildren(
    h(
      'p',
      { class: 'in-hint' },
      {
        tube: 'Choose a pump, then tap a place in the tube.',
        brain: 'Draw a line from a flashing picture, from cell to cell, to the same picture on the other side.',
      }[w.board],
    ),
    made,
  );
  card.classList.remove('none');
  dials = () => list.forEach((f) => f());
  dials();
}
// 3 red cells, 3 B cells
const count = (k) => `${MAKES[k].n} ${MAKES[k].name.replace(/^[A-Z][a-z]/, (x) => x.toLowerCase())}`;
const WANT = { marrow: ['red', 'plate', 'neutro', 'mender', 'breaker', 'builder'], node: ['bcell', 'tcell', 'calmer'], spine: ['relay'] };
// The one that whoever is talking right now means.
const wanted = (k) => {
  const x = coach?.now?.text || '';
  return {
    red: /[Rr]ed cell/,
    plate: /Platelets/,
    neutro: /Neutrophils/,
    mender: /menders/,
    breaker: /breakers/,
    builder: /builders/,
    bcell: /./,
    tcell: /./,
    calmer: /./,
    relay: /./,
  }[k].test(x);
};
const about = (id) =>
  h(
    'button',
    {
      type: 'button',
      class: 'in-about',
      onclick: () => {
        audio.wake();
        book(id, hide);
      },
    },
    h('b', {}, '?'),
    h('i', {}, 'Who is that?'),
  );
const note1 = (s) => {
  audio.oops();
  toast(s, 3200);
};
function refuse(k, why) {
  note1(
    {
      sugar: 'Not enough sugar.' + (w.stomach.length + w.inGut.length ? ' Give the gut more blood.' : ''),
      protein: 'Not enough protein. That comes out of food, too.',
      full: 'Five at a time is enough.',
      known: 'The lymph node needs a piece of a germ first.',
      empty: 'There is nothing in the stomach.',
      once: 'The spleen is empty now.',
      done: 'That is mended already.',
      water: 'She has too little water for that.',
      keys: 'No keys left. The pancreas is making new ones.',
      shy: 'Not now! Everybody is looking.',
      bag: 'There is hardly anything in there.',
      deep: 'That only works in deep sleep.',
      calmnow: 'There is nothing to be afraid of right now.',
    }[why] || 'Not now.',
  );
}

/* ---------- the window to the outside ---------- */
let outs = null;
function outside() {
  out.className = 'in-' + m.id;
  const text = h('p'),
    act = h('button', { type: 'button', class: 'in-do', hidden: true, onclick: () => lunch() }, 'Feed her');
  const write = () => {
    const x = m.line(w);
    if (text.textContent !== x) text.textContent = x;
    act.hidden = !w.hungry;
  };
  if (!m.track) {
    out.replaceChildren(h('span', { class: 'in-head mine' }, face(me().look)), text, act);
    outs = write;
    return;
  }
  // She is on her way somewhere.
  const a = h('span', { class: 'in-head mine' }, face(me().look)),
    race = m.id === 'race',
    b = race && h('span', { class: 'in-head' }, face(DASH)),
    grapes =
      race &&
      h('span', {
        class: 'in-grapes',
        style: `left:${RACE.grapes * 100}%`,
        html: `<svg viewBox="0 0 100 100" aria-hidden="true">${FOOD.fruit}</svg>`,
      });
  out.classList.add('way');
  let from = 0;
  const zones = (m.zones || []).map((z) => {
    const n = h('span', {
      class: 'in-zone' + (z.k > 0 ? ' with' : z.k < 0 ? ' against' : ''),
      style: `left:${from * 100}%;width:${(z.to - from) * 100}%`,
    });
    from = z.to;
    return n;
  });
  out.replaceChildren(
    ...[
      h(
        'div',
        { class: 'in-track' },
        ...[
          ...zones,
          grapes,
          b,
          a,
          h('span', {
            class: 'in-buoy',
            html: '<svg viewBox="0 0 30 40" aria-hidden="true"><path d="M15 6V38" stroke="#2a1838" stroke-width="3"/><path d="M4 26C4 14 10 8 15 8S26 14 26 26Z" fill="#ff6f59" stroke="#2a1838" stroke-width="3"/></svg>',
          }),
        ].filter(Boolean),
      ),
      text,
      act,
    ],
  );
  outs = () => {
    write();
    a.style.left = `${(race ? w.race.mine || 0 : w.way || 0) * 100}%`;
    if (!race) return;
    grapes.hidden = !(w.snack ?? true);
    b.style.left = `${Math.min(1, w.race.rival) * 100}%`;
  };
}
function lunch() {
  if (!w?.hungry) return;
  const eat = (k) => {
    w.hungry = false;
    w.eat(k);
    audio.pop();
    hide();
    tick();
  };
  show(
    panel(
      '',
      h('h1', {}, 'What should she eat?'),
      h(
        'div',
        { class: 'in-meals three' },
        (m.menu || ['noodle', 'clam', 'soup']).map((k) =>
          h('button', { type: 'button', class: 'in-meal', onclick: () => eat(k) }, dish(k)),
        ),
      ),
    ),
    { esc: hide },
  );
}
// Everything written, a few times a second.
function tick() {
  if (!w || !game.classList.contains('on')) return;
  chips.sugar.set(Math.floor(w.sugar));
  chips.protein.set(Math.floor(w.protein));
  chips.reds.set(w.reds.length);
  chips.water.set(Math.ceil(w.water || 0));
  chips.air.set(w.air === null ? 100 : Math.ceil((w.air / w.room) * 100));
  chips.calc.set(Math.floor(w.calc || 0));
  chips.keys.set(Math.floor(w.keys || 0));
  chips.salt.set(Math.round(w.salt || 0));
  chips.waste.set(Math.round(w.waste || 0));
  chips.calc.classList.toggle('low', w.calc < 5);
  chips.salt.classList.toggle('low', w.salt > 68 || w.salt < 26);
  chips.waste.classList.toggle('low', w.waste > 55);
  chips.sugar.classList.toggle('low', w.sugar < 6 || (!!w.sweets && w.sugar > 40));
  chips.water.classList.toggle('low', w.water < 25);
  chips.air.classList.toggle('low', w.air !== null && w.air < w.room * 0.3);
  for (const e of [squads, card, card.querySelector('.in-makes')].filter(Boolean))
    e.classList.toggle('more', e.scrollWidth - e.clientWidth - e.scrollLeft > 10);
  outs?.();
  w.gauge = m?.gauge?.(w);
  // another part of her, or something else altogether, fills the picture now
  const b = m?.board?.(w) ?? null;
  if (b !== w.board) {
    w.board = b;
    view.box = m.boxes?.[b] || m.box || BOX;
    choose(null);
    fit();
  }
  game.classList.toggle('asleep', !!m?.dark?.(w));
  rows();
  dials?.();
}

/* ---------- fingers ---------- */
const inside = () => ph === 'play' && w.ph === 'play' && ov.hidden && !lines;
function order(ids, X, Y) {
  let [x, y] = view.back(X, Y);
  const o = view.organAt(X, Y)?.organ;
  if (o === 'node') [x, y] = [ORGANS.node.x, ORGANS.node.y - 34];
  ids.forEach((id, i) => {
    const a = i * 2.4,
      d = Math.sqrt(i) * 46;
    w.send(id, x + Math.cos(a) * d, y + Math.sin(a) * d);
  });
  view.add('go', x, y);
  audio.note(74, 0, 0.07);
  audio.note(69, 0.06, 0.08);
}
// A tap on a place in the tube puts the chosen pump there.
function pumpAt(X, Y) {
  let best = -1,
    d = 38;
  for (let i = 0; i < SPOTS; i++) {
    const [a, b] = view.at(...tubeAt(i + 1)),
      q = Math.hypot(a - X, b - Y);
    if (q < d) [d, best] = [q, i];
  }
  if (best < 0) return false;
  kidney.pump(w, best, brush);
  audio.note(w.pumps[best].k ? 72 : 60, 0, 0.09);
  return true;
}
// A finger draws a thought from cell to cell.
function think(e, at, X, Y) {
  const near = (x, y, r) => {
    let best = null,
      d = r;
    for (const n of NODES) {
      const [a, b] = view.at(n.x, n.y),
        q = Math.hypot(a - x, b - y);
      if (q < d) [d, best] = [q, n.id];
    }
    return best;
  };
  const r = Math.max(24, 27 * view.k),
    a = near(X, Y, r * 1.3);
  if (a === null || !mind.touch(w, a)) return;
  view.finger = [X, Y];
  audio.note(67, 0, 0.08);
  follow(e, {
    slack: 0,
    move: (q) => {
      const p = at(q);
      view.finger = p;
      const n = near(...p, r);
      if (n !== null && mind.over(w, n)) audio.note(67 + w.trace.length * 2, 0, 0.07);
    },
    up: () => {
      view.finger = null;
      if (inside()) mind.drop(w) ? audio.pop() : null;
      w.trace = null;
    },
  });
}
const mine = () => (sel?.all ? w.squads.filter((s) => FIGHTS(s.k)).map((s) => s.id) : sel?.squad ? [sel.squad] : []);
cv.addEventListener('pointerdown', (e) => {
  if (!inside() || (e.button && e.button !== 2)) return;
  e.preventDefault();
  audio.wake();
  const b = cv.getBoundingClientRect(),
    at = (q) => [q.x - b.left, q.y - b.top],
    touch = e.pointerType !== 'mouse',
    X = e.clientX - b.left,
    Y = e.clientY - b.top,
    hit = view.hit(X, Y, touch, mine().length > 0);
  if (w.board === 'tube' && pumpAt(X, Y)) return;
  if (w.board === 'brain') return think(e, at, X, Y);
  if (e.button === 2) {
    if (mine().length) order(mine(), X, Y);
    return;
  }
  follow(e, {
    slack: 14,
    move: (q) => {
      if (hit?.squad) view.pull = { id: hit.squad, X: at(q)[0], Y: at(q)[1] };
    },
    up: (q) => {
      view.pull = null;
      if (!inside() || q.lost) return;
      if (q.moved && hit?.squad) return order([hit.squad], ...at(q));
      if (q.moved) return;
      if (mine().length && !(hit?.squad && hit.squad !== sel.squad)) {
        if (hit?.squad && hit.squad === sel.squad) return pick(null);
        order(mine(), X, Y);
        return (choose(null), rows());
      }
      pick(hit || null);
      rows();
    },
  });
});
cv.addEventListener('contextmenu', (e) => e.preventDefault());
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !ov.hidden) return menu.esc?.();
  if (e.key === 'Escape' && ph === 'play') return sel ? pick(null) : pause();
  if (!inside() || e.ctrlKey || e.metaKey || e.altKey) return;
  if ((e.code === 'Space' || e.key === 'p') && document.activeElement?.tagName !== 'BUTTON') {
    e.preventDefault();
    return halt(!paused);
  }
  const n = +e.key;
  if (n >= 1 && w.squads[n - 1]) pick({ squad: w.squads[n - 1].id });
  if (e.key === '0') !everyone.hidden && pick({ all: true });
});
// A button that was just used does not keep the space bar for itself.
bar.addEventListener('click', () => document.activeElement?.blur?.());
hold.addEventListener('click', () => hold.blur());

/* ---------- when it is over ---------- */
function over(how) {
  if (!w || ph !== 'play') return;
  ph = 'over';
  clearCoach();
  if (how === 'lost') {
    audio.oops();
    const [a, b] = LOST[w.why] || LOST.germs;
    return show(
      panel(
        'small',
        h('h1', {}, a),
        h('p', {}, b),
        h('div', { class: 'row mid' }, first(btn('Try again', () => begin(day, true))), btn('Days', days, 'go soft')),
      ),
      { esc: days },
    );
  }
  audio.fanfare();
  const got = m.stars.map((s) => !!s[1](w)),
    old = prog.stars[m.id] || [];
  prog.stars[m.id] = got.map((g, i) => g || !!old[i]);
  keep(prog);
  count1('insides', Object.values(prog.stars).flat().filter(Boolean).length);
  show(
    panel(
      'small',
      h('h1', {}, m.won),
      h(
        'ul',
        { class: 'in-goals' },
        m.stars.map((s, i) => h('li', { class: got[i] ? 'got' : '' }, stars(got.map((g, j) => j === i && g))[i], s[0])),
      ),
      m.sum(w).map((s) => h('p', {}, s)),
      h('div', { class: 'row mid' }, first(btn('Go on', () => (hide(), after())))),
    ),
    { esc: () => (hide(), after()) },
  );
}
function after() {
  ph = 'talk';
  talk(AFTER[m.id], () => (END[m.id] ? finale() : chosen(prog, day) ? tries() : night()));
}
// What everybody outside sees of it.
function finale() {
  game.classList.remove('on');
  view.box = BOX;
  ph = 'scene';
  place = END[m.id].at;
  people(true);
  music.at('inside');
  talk(END[m.id].lines, () => {
    people(false);
    tries();
  });
}
function night(then = tries) {
  show(
    panel(
      '',
      h('h1', {}, 'While she sleeps'),
      h('p', {}, 'Her body mends what she used today, and makes it a little better than before. Choose one.'),
      h(
        'div',
        { class: 'in-meals three' },
        nights(prog, day).map((k) =>
          h(
            'button',
            {
              type: 'button',
              class: 'in-meal',
              onclick: () => {
                prog.ups.push(k);
                keep(prog);
                audio.fanfare();
                then();
              },
            },
            mug(...NIGHT[k].pic),
            h('b', {}, NIGHT[k].name),
            h('i', {}, NIGHT[k].say),
          ),
        ),
      ),
    ),
    { esc: null },
  );
}
// Something for the real world, and then on to the next day.
function tries() {
  const T = TRY[m.id],
    on = () => {
      const n = nextDay(prog);
      hide();
      if (n !== null && n === day + 1) begin(n);
      else days();
    };
  if (prog.tried.includes(m.id)) return on();
  prog.tried.push(m.id);
  keep(prog);
  show(
    panel(
      '',
      h('h1', {}, T.name),
      h('p', {}, 'If you like, try this on yourself. You have all of these, too.'),
      h(
        'ol',
        { class: 'in-try' },
        T.lines.map((s) => h('li', {}, s)),
      ),
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Next', on))),
    ),
    { esc: on },
  );
}

/* ---------- the body book ---------- */
function book(id, back) {
  if (id && !BOOK[id]) id = null;
  if (id) meet(id);
  const pic = (k, px) => mug(BOOK[k].kind, BOOK[k].pic || k, px, k === 'fever' ? { mood: 'dizzy' } : {});
  if (id) {
    const b = BOOK[id];
    return show(
      panel(
        '',
        h('div', { class: 'in-page' }, pic(id, 116), h('div', {}, h('h1', {}, b.name), h('p', {}, b.game))),
        h('h2', {}, 'In your own body'),
        h('p', {}, b.real),
        h(
          'div',
          { class: 'row', style: 'margin-top:14px' },
          first(btn('Back', back)),
          btn('The whole book', () => book(null, back), 'go soft'),
        ),
      ),
      { esc: back },
    );
  }
  const groups = [...new Set(Object.values(BOOK).map((b) => b.group))];
  show(
    panel(
      'wide',
      h('h1', {}, 'The body book'),
      groups.map((g) => [
        h('h2', {}, g),
        h(
          'div',
          { class: 'in-book' },
          Object.keys(BOOK)
            .filter((k) => BOOK[k].group === g)
            .map((k) => {
              const known = prog.met.includes(k) || !['cell', 'germ'].includes(BOOK[k].kind);
              return h(
                'button',
                {
                  type: 'button',
                  class: known ? '' : 'shut',
                  disabled: !known,
                  onclick: () => {
                    audio.wake();
                    book(k, () => book(null, back));
                  },
                },
                pic(k, 62),
                h('b', {}, known ? BOOK[k].name : 'Not met yet'),
              );
            }),
        ),
      ]),
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Back', back))),
    ),
    { esc: back },
  );
}

/* ---------- menus ---------- */
function pause() {
  if (ph === 'title') return title();
  const back = () => hide();
  show(
    [
      panel(
        'small',
        h('h1', {}, m ? `Day ${day + 1}: ${m.name}` : 'The Inside Story'),
        ph === 'play' ? h('p', {}, m.goal) : null,
        h(
          'div',
          { class: 'menu' },
          first(btn('Keep going', back)),
          btn('The body book', () => book(null, pause), 'go soft'),
          game.classList.contains('on') ? btn('Start this day over', () => begin(day, true), 'go soft') : null,
          btn('Days', days, 'go soft'),
        ),
      ),
      ...corners(homeward, () => settings(pause)),
    ],
    { esc: back },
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
        'A strategy game about the body: blood, breathing, digestion, muscles, skin, immune system and nerves. The book in the game says what is real and what is simplified.',
      ),
      h('h2', {}, 'Keys'),
      h(
        'p',
        {},
        'Space or P pauses. 1 to 9 choose a squad, and 0 chooses all fighters. A click or a right-click sends them. Escape opens the menu.',
      ),
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', back))),
    ),
    { esc: back },
  );
}
$('#menuBtn').onclick = pause;

/* ---------- the clock ---------- */
let acc = 0,
  was = 0,
  told = 0;
const ui = { sel: null, usable: new Set(), point: null },
  SHOWN = ['heart', 'lungs', 'liver', 'stomach', 'brain', 'gut', 'marrow', 'node', 'tail'];
clock(
  (now) => {
    const dt = Math.min(0.1, (now - was) / 1000 || 0);
    was = now;
    t += dt;
    if (ph === 'scene') {
      for (const p of Object.values(folk)) p.update(t);
      const g = view.g;
      g.setTransform(view.d, 0, 0, view.d, 0, 0);
      paint(g, view.W, view.H, place, t);
      return;
    }
    const runs = ov.hidden && !paused && !lines && !document.hidden;
    if (ph === 'play' && runs) {
      acc += dt;
      while (acc >= DT && w.ph === 'play') {
        acc -= DT;
        live(m, w, DT);
        if (w.ph !== 'play') break;
      }
      coaching(dt);
      news();
    } else if (ph === 'title' || (ph === 'talk' && !document.hidden)) {
      // only the blood goes around
      acc += dt;
      while (acc >= DT) {
        acc -= DT;
        for (const c of w.reds) {
          c.px = c.x;
          c.py = c.y;
        }
        w.rolls(DT);
        w.beat += DT * w.busy;
      }
    } else if (ph === 'play' && ov.hidden) coaching(0);
    if (now - told > 140) {
      told = now;
      tick();
    }
    ui.sel = sel?.all ? { all: true } : sel;
    ui.point = point;
    ui.quiet = ph === 'title';
    const only = m?.shows?.(w) || null;
    ui.only = only && new Set(only);
    ui.usable = only ? ui.only : new Set([...SHOWN, ...(m?.sees || [])]);
    view.draw(w, Math.min(1, acc / DT), t, runs ? dt : 0, ui);
  },
  () => (document.hidden ? 0 : ph === 'play' && ov.hidden ? (paused ? 20 : 60) : !ov.hidden && ph !== 'title' ? 8 : 30),
);
menu.on = (open) => {
  if (!open) return;
  view.pull = null;
};
globalThis.__inside = {
  get w() {
    return w;
  },
  get ph() {
    return ph;
  },
  get sel() {
    return sel;
  },
  get coach() {
    return coach;
  },
  view,
  prog,
  begin,
  enter: (i, f) => {
    day = i;
    m = MISSIONS[i];
    hide();
    enter(f);
  },
  over,
  night: (i) => {
    day = i;
    m = MISSIONS[i];
    night();
  },
  book,
  title,
  RACE,
};
title();
