// Title screen, menus, mermaid maker and the grown-ups page.
import { save, persist, reset, skill } from './store.js';
import { STORY } from './story.js';
import { SCENES } from './scenes.js';
import { stage } from './stage.js';
import { Keyboard } from './keyboard.js';
import { session, toast } from './typing.js';
import { playChapter, playPractice, stop } from './game.js';
import * as audio from './audio.js';
import { home } from './boot.js';
import { count1 } from './feats.js';
import { sounds, playBtn, corners, chaptersBtn, maker as changer } from './ui.js';

const game = document.querySelector('#game'),
  ov = document.querySelector('#overlay'),
  app = document.querySelector('#stage');
let onEsc = null,
  resume = null;

const h = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n[k] = v;
    else if (k === 'html') n.innerHTML = v;
    else if (k === 'style') n.style.cssText = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.filter((x) => x !== null && x !== undefined));
  return n;
};
const btn = (text, fn, cls = 'go') =>
  h(
    'button',
    {
      class: cls,
      type: 'button',
      onclick: () => {
        audio.wake();
        fn();
      },
    },
    text,
  );
function show(node, { title = false, esc = null } = {}) {
  ov.className = title ? 'title' : '';
  ov.replaceChildren(...[].concat(node));
  ov.hidden = false;
  onEsc = esc;
  ov.scrollTop = 0;
  const f = ov.querySelector('[data-first]') || ov.querySelector('button');
  f && f.focus({ focusVisible: false, preventScroll: true });
}
function hide() {
  ov.hidden = true;
  ov.replaceChildren();
  onEsc = null;
  document.activeElement?.blur();
}
const panel = (cls, ...kids) => h('div', { class: 'panelwrap' }, h('div', { class: 'panel ' + cls, role: 'dialog' }, ...kids));
document.addEventListener('escape', () => (ov.hidden ? pause() : onEsc && onEsc()));
document.querySelector('#menuBtn').onclick = () => pause();
const applySettings = () => document.body.classList.toggle('nohands', save.settings.hands === 'off');

const started = () => save.pos.ch > 0 || save.pos.i > 0;
export function title() {
  stop();
  resume = null;
  stage.uncrowd();
  stage.clearModes();
  stage.setCast([]);
  game.classList.add('fullstage');
  stage.setScene(save.done ? 'palace' : 'lagoon');
  stage.setLook(save.best.ch > 9);
  stage.resetClock();
  stage.player.setMode('dance');
  stage.player.setMood('happy');
  show(
    [
      h('h1', { class: 'wordmark' }, h('span', {}, 'Mermaid'), h('span', {}, 'Dance')),
      h(
        'p',
        { class: 'sub' },
        started() && !save.done
          ? `Chapter ${save.pos.ch + 1}: ${STORY[save.pos.ch].title}`
          : save.done
            ? `Welcome back, Princess ${save.name}.`
            : 'A typing adventure under the sea.',
      ),
      h(
        'div',
        { class: 'row starts' },
        playBtn(() => (save.done ? chapters(title) : started() ? go(save.pos.ch, save.pos.i) : maker(true))),
        started() || save.unlockAll ? chaptersBtn(() => chapters(title)) : null,
      ),
      ...corners(home, () => grownups(title), started() ? () => maker(false, title) : null),
    ],
    { title: true, esc: home },
  );
}

async function go(ch, i = 0, replay = false) {
  hide();
  game.classList.remove('fullstage');
  resume = () => {};
  await playChapter(ch, i, replay);
  chapterDone(ch, replay);
}
async function practice() {
  hide();
  game.classList.remove('fullstage');
  await playPractice();
  summary('Lovely typing!', 'Every bit of practice makes your pearls shine brighter.', [
    ['Practice again', practice],
    ['Back to the start', title],
  ]);
}

function score() {
  const wpm = session.ms > 3000 ? Math.round(session.hits / 5 / (session.ms / 60000)) : null,
    acc = session.hits ? Math.round((100 * session.hits) / (session.hits + session.miss)) : 100;
  if (session.hits >= 120) {
    count1('steady', acc);
    if (wpm) count1('wpm', wpm);
  }
  return h(
    'div',
    { class: 'score' },
    h('div', {}, h('b', {}, acc + '%'), 'first-try keys'),
    wpm ? h('div', {}, h('b', {}, String(wpm)), 'words a minute') : null,
    h('div', {}, h('b', {}, String(session.hits)), 'keys typed'),
  );
}
function summary(head, text, buttons) {
  const [a, b] = buttons;
  const first = btn(a[0], a[1]);
  first.dataset.first = '1';
  show(
    panel(
      'small',
      h('h1', {}, head),
      h('p', {}, text),
      score(),
      h('div', { class: 'row mid' }, first, b ? btn(b[0], b[1], 'go soft') : null),
    ),
    { esc: title },
  );
}
function chapterDone(ch, replay) {
  if (ch === STORY.length - 1)
    return summary(
      'The end',
      `And that is the story of Princess ${save.name}, who learned to type and never stopped dancing. The sea is all yours now: practice, or visit any chapter again.`,
      [
        ['Practice', practice],
        ['Back to the start', title],
      ],
    );
  if (replay)
    return summary('What a good chapter', STORY[ch].title, [
      ['Back to chapters', () => chapters(title)],
      ['Back to the start', title],
    ]);
  summary(
    'End of the chapter',
    `Next up: ${STORY[ch + 1].title}. This is a good place to stretch your fingers, or to stop for today. Your place is saved.`,
    [
      ['Next chapter', () => go(ch + 1)],
      ['Stop for today', title],
    ],
  );
}

function pause() {
  if (game.classList.contains('fullstage') || !ov.hidden) return;
  audio.hush();
  const back = () => hide();
  show(
    [
      panel(
        'small',
        h('h1', {}, 'Paused'),
        h(
          'div',
          { class: 'menu' },
          playBtn(back),
          chaptersBtn(() => {
            stop();
            chapters(title);
          }),
        ),
      ),
      ...corners(home, () =>
        grownups(() => {
          hide();
          pause();
        }),
      ),
    ],
    { esc: back },
  );
}

function toggle(label, get, set) {
  const b = h('button', { class: 'pill', type: 'button' }, label);
  const d = () => b.setAttribute('aria-pressed', String(!!get()));
  b.onclick = () => {
    set(!get());
    persist();
    d();
  };
  d();
  return b;
}
function radio(opts, get, set) {
  const bs = opts.map(([v, l]) =>
    h(
      'button',
      {
        class: 'pill',
        type: 'button',
        onclick: () => {
          set(v);
          persist();
          d();
        },
      },
      l,
    ),
  );
  const d = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', String(get() === opts[i][0])));
  d();
  return h('div', { class: 'row' }, ...bs);
}
function settings() {
  const s = save.settings;
  return h(
    'div',
    { style: 'text-align:left' },
    sounds(),
    h('h2', {}, 'Show the helping hands'),
    radio(
      [
        ['auto', 'When I need them'],
        ['always', 'Always'],
        ['off', 'Never'],
      ],
      () => s.hands,
      (v) => {
        s.hands = v;
        applySettings();
      },
    ),
  );
}

function maker(first, back = title) {
  const royal = () => save.best.ch > 9,
    extra = first
      ? h(
          'div',
          {},
          h('h2', {}, 'How much typing have you done?'),
          radio(
            [
              ['full', "I'm new to it"],
              ['short', 'I know some already'],
            ],
            () => save.pace,
            (v) => (save.pace = v),
          ),
          h(
            'div',
            { class: 'row', style: 'margin-top:10px' },
            toggle(
              'Read the story aloud to me',
              () => save.settings.speak,
              (v) => (save.settings.speak = v),
            ),
          ),
        )
      : null;
  show(
    changer({
      heading: first ? 'Which mermaid are you?' : 'Change my mermaid',
      princess: royal(),
      extra,
      start: first,
      change: () => stage.setLook(royal()),
      done: () => (first ? go(0, 0) : back()),
      back,
    }),
    { esc: back },
  );
}

const bgOf = (c) => {
  const b = c.beats.filter((x) => x.t === 'scene').map((x) => x.bg),
    i = b.find((x) => x !== 'grotto') || b[0];
  return SCENES[i];
};
function chapters(back) {
  show(
    panel(
      '',
      h('h1', {}, 'Chapters'),
      h(
        'ul',
        { class: 'chapters' },
        ...STORY.map((c, i) => {
          const open = save.unlockAll || i <= save.best.ch,
            S = bgOf(c);
          const b = h(
            'button',
            { type: 'button', onclick: () => go(i, 0, !(i === save.pos.ch && !save.unlockAll)) },
            h('i', { class: 'pic', style: `background:linear-gradient(${S.water[0]}, ${S.water[1]})` }),
            h('span', {}, open ? c.title : 'Not found yet'),
          );
          b.disabled = !open;
          return h('li', {}, b);
        }),
      ),
      h('div', { class: 'row' }, btn('Back', back), started() ? btn('Practice', practice, 'go soft') : null),
    ),
    { esc: back },
  );
}

function grownups(back) {
  const again = () => grownups(back);
  const heat = h('div', { class: 'heat' });
  const kb = new Keyboard(heat, () => {});
  kb.heat((c) => {
    const s = skill(c === '/' ? '?' : c);
    if (!s || s.n < 5) return null;
    return s.acc > 0.95 ? '#8fdcae' : s.acc > 0.85 ? '#ffe08a' : '#ffb0a0';
  });
  const days = Object.entries(save.days).sort().reverse().slice(0, 10);
  const wipe = h(
    'div',
    { class: 'row' },
    btn(
      'Start over from the beginning',
      () =>
        wipe.replaceChildren(
          h('b', {}, 'This erases all progress in this browser.'),
          btn('Yes, erase it', () => {
            reset();
            applySettings();
            title();
          }),
          btn('Keep it', again, 'go soft'),
        ),
      'linkish',
    ),
  );
  show(
    panel(
      '',
      h('h1', {}, 'Settings'),
      settings(),
      h('h2', {}, 'For parents'),
      h(
        'p',
        {},
        'Mermaid Dance teaches touch typing two keys at a time, starting from the home row. Every line she types uses only keys she has already learned, and practice words lean towards the keys she finds hardest. Accuracy comes first: a wrong key never moves on and never costs anything. Ten to fifteen minutes a day works better than one long session.',
      ),
      h('h2', {}, 'How each key is going'),
      heat,
      h('p', {}, 'Green keys are solid, yellow ones are getting there, and pink ones need more practice.'),
      h('h2', {}, 'Recent days'),
      days.length
        ? h(
            'table',
            {},
            h('tr', {}, ...['Day', 'Keys typed', 'Right first time', 'Words a minute'].map((t) => h('th', {}, t))),
            ...days.map(([d, v]) =>
              h(
                'tr',
                {},
                ...[
                  d,
                  v.hits,
                  Math.round((100 * v.hits) / Math.max(1, v.hits + v.miss)) + '%',
                  v.ms > 5000 ? Math.round(v.hits / 5 / (v.ms / 60000)) : '',
                ].map((t) => h('td', {}, String(t))),
              ),
            ),
          )
        : h('p', {}, 'Nothing yet. Numbers show up here after the first lesson.'),
      h('h2', {}, 'Lesson length'),
      radio(
        [
          ['full', 'Full'],
          ['short', 'Short'],
        ],
        () => save.pace,
        (v) => (save.pace = v),
      ),
      h('h2', {}, 'Chapters'),
      h(
        'div',
        { class: 'row' },
        toggle(
          'Unlock every chapter',
          () => save.unlockAll,
          (v) => (save.unlockAll = v),
        ),
      ),
      h('h2', {}, 'Keep progress safe'),
      h(
        'p',
        {},
        'Progress is saved in this browser. In the settings on the home screen, you can back up every game at once, or move everything to another device.',
      ),
      wipe,
      h('div', { class: 'row', style: 'margin-top:16px' }, btn('Done', back)),
    ),
    { esc: back },
  );
}

applySettings();
if (!persist()) toast('This browser is blocking saved data, so progress will be lost when the page closes.', 8000);
addEventListener('resize', () => stage.panTo(stage.pan));
title();
