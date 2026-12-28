// The Rainbow Pearl: story player, title, map, Kelp book and tide pool.
import { WHO } from '../js/story.js';
import { QUEST, LEVELS, CUP, CAST, COLORS } from './quest.js';
import { stage } from '../js/stage.js';
import { save, persist } from '../js/store.js';
import { itemSVG, scaleSVG, creature } from '../js/creatures.js';
import { SCENES } from '../js/scenes.js';
import { runAll, KelpError } from './kelp.js';
import { RIVALS, casesOf, locked } from './worlds.js';
import { prog, keep, wipe } from './progress.js';
import { h, btn, codeBlock, setup, open, close, editor } from './bench.js';
import { paint } from './editor.js';
import * as audio from '../js/audio.js';
import { count1 } from '../js/feats.js';
import { home } from '../js/boot.js';
import { sounds, playBtn, corners, chaptersBtn, maker as changer } from '../js/ui.js';

Object.assign(WHO, CAST);
const $ = (s) => document.querySelector(s),
  game = $('#game'),
  ov = $('#overlay'),
  goon = $('#goon');
let run = 0,
  onEsc = null,
  casting = [],
  go1 = null,
  mode = 'title';
const sleep = (ms) => {
  const r = run;
  return new Promise((res) => setTimeout(() => r === run && res(), ms));
};
const name = () => save.name || 'Pearl',
  fill = (t) => t.replaceAll('{name}', name());
const RAINBOW = Object.values(COLORS);

function toast(t, ms = 3000) {
  const n = $('#toast');
  n.textContent = t;
  n.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (n.hidden = true), ms);
}
function drawBow() {
  $('#bow').innerHTML = Object.entries(COLORS)
    .map(([k, c]) => `<span class="${prog.scales.includes(k) ? 'got' : ''}">${scaleSVG(c)}</span>`)
    .join('');
}

/* ---------- story ---------- */
function clearGo() {
  goon.replaceChildren();
  go1 = null;
  stage.bubble.onclick = null;
}
function waitGo(label = 'to go on') {
  return new Promise((res) => {
    const t0 = performance.now();
    clearGo();
    const f = () => {
      if (performance.now() - t0 < 200) return;
      clearGo();
      audio.pop();
      res();
    };
    go1 = f;
    stage.bubble.onclick = f;
    const b = h('button', { class: 'spacebar', type: 'button', onclick: f, html: '<kbd>space</kbd>' });
    b.append(label);
    goon.append(b);
    document.body.dataset.want = 'space';
  });
}
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!ov.hidden) onEsc && onEsc();
    else if (document.activeElement?.tagName !== 'TEXTAREA') pause();
    return;
  }
  if (!ov.hidden || e.repeat || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
  if (goon.querySelector('.picks') && /^[1-3]$/.test(e.key)) {
    goon.querySelectorAll('.pickb')[+e.key - 1]?.click();
    return;
  }
  if (go1 && (e.key === ' ' || e.key === 'Enter')) {
    e.preventDefault();
    go1();
  }
});

const play = {
  async scene(b) {
    stage.uncrowd();
    stage.setScene(b.bg);
    casting = b.cast;
    stage.setCast(casting);
  },
  async cast(b) {
    casting = b.cast;
    stage.setCast(casting);
  },
  async say(b) {
    if (b.only === 'done' && !save.done) return;
    const t = fill(b.text);
    stage.say(b.who, t);
    audio.speak(t, b.who);
    await waitGo();
  },
  async pick(b) {
    const k = await new Promise((res) => {
      clearGo();
      document.body.dataset.want = 'pick';
      goon.append(
        h(
          'div',
          { class: 'picks' },
          ...b.opts.map((o, i) =>
            h(
              'button',
              {
                class: 'pickb',
                type: 'button',
                onclick: () => {
                  clearGo();
                  audio.done();
                  res(i);
                },
              },
              h('b', {}, String(i + 1)),
              fill(o.line),
            ),
          ),
        ),
      );
    });
    await play.say({ who: 'me', text: b.opts[k].line });
    for (const [who, text] of b.opts[k].re) await play.say({ who, text });
  },
  async fx(b) {
    if (b.name === 'shake') {
      stage.shake();
      audio.boom();
      await sleep(500);
    }
    if (b.name === 'boom') {
      stage.flash('#ffb52e');
      stage.shake();
      audio.boom();
      await sleep(900);
    }
    if (b.name === 'glow') {
      stage.flash('#fff6c9');
      audio.shimmer();
      stage.player.setMode('hold');
      stage.confetti();
      await sleep(1500);
      stage.player.setMode('float');
    }
    if (b.name === 'rainbow') {
      stage.hush();
      const d = h('div', { class: 'sweep' });
      stage.fxl.append(d);
      audio.fanfare();
      audio.shimmer();
      stage.confetti();
      await sleep(1900);
      d.remove();
    }
  },
  async gift(b) {
    await show1(itemSVG(b.id), b.title, b.text);
  },
  async scale(b) {
    if (!prog.scales.includes(b.color)) prog.scales.push(b.color);
    keep();
    await show1(scaleSVG(COLORS[b.color]), `The ${b.color} scale`, b.text);
    drawBow();
  },
  async crowd() {
    stage.crowd(['oracle', 'gill', 'queen', 'glimmer', 'lettuce', 'grace', 'inky', 'evie', 'clank', 'glump', 'kevin', 'norman']);
  },
  async dance(b) {
    const t = fill(b.line);
    stage.say('biscuit', t);
    audio.speak(t, 'biscuit');
    stage.mode('dancing');
    stage.resetClock();
    const all = () => [stage.player, ...Object.values(stage.folk)];
    all().forEach((f) => {
      f.setMode('dance');
      f.setMood('happy');
    });
    audio.startDance();
    const r = run,
      party = setInterval(() => {
        if (r !== run) return clearInterval(party);
        stage.burst(Math.random() * stage.el.clientWidth, stage.el.clientHeight * 0.3, 5);
      }, 900);
    await new Promise((res) => {
      clearGo();
      document.body.dataset.want = 'dance';
      const inp = h('input', {
          type: 'text',
          autocomplete: 'off',
          autocapitalize: 'off',
          spellcheck: 'false',
          'aria-label': 'Type stop_dancing()',
        }),
        tip = h('span', { class: 'dtip' }, 'Type ', h('code', {}, 'stop_dancing()'), ' and press Enter');
      goon.append(
        h(
          'form',
          {
            class: 'dancer',
            onsubmit: (e) => {
              e.preventDefault();
              let ok = false;
              try {
                runAll(inp.value, {
                  host: {
                    stop_dancing: {
                      args: [0, 0],
                      run: () => {
                        ok = true;
                      },
                    },
                  },
                });
                if (!ok) tip.textContent = 'Still dancing! Try stop_dancing()';
              } catch (x) {
                tip.textContent = x instanceof KelpError ? `${x.message} ${x.hint}` : 'Still dancing!';
              }
              if (ok) {
                clearGo();
                res();
              } else audio.oops();
            },
          },
          tip,
          inp,
          h('button', { class: 'go', type: 'submit' }, 'Run'),
        ),
      );
      inp.focus({ preventScroll: true });
    });
    clearInterval(party);
    audio.stopDance();
    audio.fanfare();
    stage.confetti();
    stage.hush();
    all().forEach((f) => f.setMode('bow'));
    await sleep(1400);
    all().forEach((f) => f.setMode('float'));
    stage.player.setMood('smile');
    stage.mode('dancing', false);
    await sleep(400);
  },
  async end() {
    prog.done = true;
    keep();
    count1('kelpdone', 1);
  },
  async level(b, ctx) {
    await level(
      b,
      ctx.ch,
      `Puzzle ${LEVELS.filter((l) => l.ch === ctx.ch && l.at <= ctx.i).length} of ${LEVELS.filter((l) => l.ch === ctx.ch).length}`,
    );
    stage.setCast(casting);
    stage.hush();
  },
};
async function show1(svg, title, text) {
  const d = h('div', { class: 'present', html: svg + '<h2></h2><p></p>' });
  d.querySelector('h2').textContent = title;
  d.querySelector('p').textContent = text;
  stage.fxl.append(d);
  stage.hush();
  audio.fanfare();
  stage.confetti();
  await waitGo('to keep it');
  d.remove();
}
function level(b, ch, where) {
  const c = QUEST[ch];
  clearGo();
  document.body.dataset.want = 'level';
  document.body.dataset.level = b.id;
  return new Promise((res) => {
    stage.setScene(currentBg(ch, b));
    open(b, {
      bg: stage.sceneName,
      color: COLORS[c.color] || '#f0443e',
      where: b.cup ? 'The Crab Cup' : `${c.title}. ${where}`,
      onWin: () => {
        close();
        delete document.body.dataset.level;
        res();
      },
    });
  });
}
const currentBg = (ch, b) => {
  let g = QUEST[ch].bg;
  for (const x of QUEST[ch].beats) {
    if (x.t === 'scene') g = x.bg;
    if (x.id === b.id) break;
  }
  return g;
};

function restore(beats, i) {
  stage.uncrowd();
  stage.clearModes();
  let sc = null,
    cs = [],
    crowd = false;
  beats.slice(0, i).forEach((b) => {
    if (b.t === 'scene') {
      sc = b.bg;
      cs = b.cast;
      crowd = false;
    }
    if (b.t === 'cast') cs = b.cast;
    if (b.t === 'crowd') crowd = true;
  });
  if (sc) stage.setScene(sc);
  casting = cs;
  stage.setCast(cs);
  stage.setLook(true);
  if (crowd) play.crowd();
}
const after = (a, b) => a.ch > b.ch || (a.ch === b.ch && a.i > b.i);
function halt() {
  run++;
  close();
  clearGo();
  audio.stopDance();
  audio.hush();
  stage.clearModes();
  stage.uncrowd();
  delete document.body.dataset.want;
}
function enter() {
  hide();
  game.classList.remove('fullstage');
  mode = 'play';
  save.princess = true;
  drawBow();
}
async function chapter(ch, from = 0, replay = false) {
  halt();
  enter();
  const r = run,
    beats = QUEST[ch].beats;
  restore(beats, from);
  prog.started = true;
  for (let i = from; i < beats.length; i++) {
    if (!replay) {
      prog.pos = { ch, i };
      if (after(prog.pos, prog.best)) prog.best = { ch, i };
      keep();
    }
    audio.ahead(
      beats
        .slice(i + 1, i + 4)
        .filter((b) => b.t === 'say')
        .map((b) => fill(b.text)),
    );
    await play[beats[i].t](beats[i], { ch, i });
    if (r !== run) return;
  }
  if (!replay && ch + 1 < QUEST.length) {
    prog.pos = { ch: ch + 1, i: 0 };
    if (after(prog.pos, prog.best)) prog.best = { ...prog.pos };
    keep();
  }
  clearGo();
  if (ch === QUEST.length - 1)
    return card(
      'The end',
      `And that is how Princess ${name()}, Sorceress of the First Line, saved Merlandia. You learned a whole programming language, right down to where every value lives. Now make something of your own.`,
      ['Open the tide pool', pool],
      ['Back to the start', title],
    );
  if (replay) return map();
  card(
    'End of the chapter',
    `Next up: ${QUEST[ch + 1].title}. ${QUEST[ch + 1].idea}. This is a good place to stop for today. Your place is saved.`,
    ['Next chapter', () => chapter(ch + 1)],
    ['Stop for today', title],
  );
}
async function one(l) {
  if (l.cup)
    l.task = `Find a brain that beats ${l.title}.\n${RIVALS[l.race].about} Your crab still knows "sprint", "run", "rest" and "bump".`;
  halt();
  enter();
  const r = run;
  stage.setLook(true);
  stage.setCast([]);
  await level(l, l.ch, 'Trying it again');
  if (r === run) map();
}

/* ---------- screens ---------- */
function show(node, { cls = '', esc = null } = {}) {
  ov.className = cls;
  ov.replaceChildren(...[].concat(node));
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
const panel = (cls, ...k) => h('div', { class: 'panelwrap' }, h('div', { class: 'panel ' + cls, role: 'dialog' }, ...k)),
  first = (b) => {
    b.dataset.first = '1';
    return b;
  };
const card = (t, text, a, b) =>
  show(panel('small', h('h1', {}, t), h('p', {}, text), h('div', { class: 'row mid' }, first(btn(...a)), btn(b[0], b[1], 'go soft'))), {
    esc: title,
  });

function title() {
  halt();
  mode = 'title';
  if (prog.done) count1('kelpdone', 1);
  game.classList.add('fullstage');
  stage.setCast([]);
  stage.setScene(prog.done ? 'palace' : 'reef');
  stage.setLook(true);
  stage.resetClock();
  stage.player.setMode('dance');
  stage.player.setMood('happy');
  const on = prog.started;
  show(
    [
      h('h1', { class: 'wordmark quest' }, h('span', {}, 'The Rainbow'), h('span', {}, 'Pearl')),
      h(
        'p',
        { class: 'sub' },
        prog.done
          ? `Welcome back, Sorceress ${name()}.`
          : on
            ? `Chapter ${prog.pos.ch + 1}: ${QUEST[prog.pos.ch].title}`
            : 'Save Merlandia by learning to code.',
      ),
      h(
        'div',
        { class: 'row starts' },
        playBtn(() => (prog.done ? map() : on ? chapter(prog.pos.ch, prog.pos.i) : save.look && save.name ? chapter(0) : maker())),
        on || prog.unlockAll ? chaptersBtn(map) : null,
      ),
      ...corners(home, () => grownups(title), on ? () => maker(title) : null),
    ],
    { cls: 'title', esc: home },
  );
}

function maker(back) {
  show(
    changer({
      heading: back ? 'Change my mermaid' : 'Who is going on this quest?',
      princess: true,
      needName: true,
      start: !back,
      change: () => stage.setLook(true),
      done: () => (back ? back() : chapter(0)),
      back: back || title,
    }),
    { esc: back || title },
  );
}

function map() {
  halt();
  mode = 'title';
  game.classList.add('fullstage');
  const openTo = prog.unlockAll ? { ch: 99, i: 0 } : prog.best;
  const cupOn = prog.solved.derby || prog.unlockAll,
    cupLi = h(
      'li',
      { class: cupOn ? '' : 'shut' },
      h('div', { class: 'pic', style: 'background:linear-gradient(#ffe9a8, #ff9330)' }, h('span', { html: '' })),
      h(
        'div',
        { class: 'info' },
        h('b', {}, 'The Crab Cup'),
        h('span', {}, cupOn ? 'Extra races, each one tougher' : 'Win the Library Derby to enter'),
        cupOn
          ? h(
              'div',
              { class: 'dots' },
              ...CUP.map((l, k) => {
                const b = h(
                  'button',
                  {
                    type: 'button',
                    class: 'lv boss' + (prog.solved[l.id] ? ' won' : ''),
                    title: l.title,
                    'aria-label': `Crab Cup: ${l.title}${prog.solved[l.id] ? ', won' : ''}`,
                    onclick: () => one(l),
                  },
                  String(k + 1),
                );
                b.disabled = !(k === 0 || prog.solved[CUP[k - 1].id] || prog.unlockAll);
                return b;
              }),
            )
          : null,
      ),
    );
  {
    const c = creature('racer');
    c.setAttribute('width', 58);
    c.style.animation = 'none';
    cupLi.querySelector('.pic span').append(c);
  }
  show(
    panel(
      'wide',
      h('h1', {}, 'Chapters'),
      h(
        'ol',
        { class: 'chart' },
        ...QUEST.map((c, ci) => {
          const on = ci <= openTo.ch,
            S = SCENES[c.bg],
            ls = LEVELS.filter((l) => l.ch === ci);
          return h(
            'li',
            { class: on ? '' : 'shut' },
            h(
              'div',
              { class: 'pic', style: `background:linear-gradient(${S.water[0]}, ${S.water[1]})` },
              h('span', { html: c.color === 'rainbow' ? itemSVG('rainbow') : c.color ? scaleSVG(COLORS[c.color]) : itemSVG('book') }),
            ),
            h(
              'div',
              { class: 'info' },
              h('b', {}, on ? c.title : 'Not found yet'),
              h('span', {}, on ? c.idea : ''),
              on
                ? h(
                    'div',
                    { class: 'dots' },
                    ...ls.map((l, k) => {
                      const ok = ci < openTo.ch || l.at <= openTo.i,
                        b = h(
                          'button',
                          {
                            type: 'button',
                            class: 'lv' + (prog.solved[l.id] ? ' won' : '') + (l.boss ? ' boss' : ''),
                            title: l.title,
                            'aria-label': `${l.title}${prog.solved[l.id] ? ', solved' : ''}`,
                            onclick: () => one(l),
                          },
                          String(k + 1),
                        );
                      b.disabled = !ok;
                      return b;
                    }),
                  )
                : null,
            ),
            on
              ? btn(
                  ci === prog.pos.ch && !prog.done ? 'Keep going' : 'Read the story',
                  () => (ci === prog.pos.ch && !prog.done ? chapter(ci, prog.pos.i) : chapter(ci, 0, true)),
                  'go soft',
                )
              : null,
          );
        }),
        cupLi,
      ),
      h(
        'div',
        { class: 'row' },
        first(btn('Back', title)),
        prog.started ? btn('Tide pool', pool, 'go soft') : null,
        prog.started ? btn('Kelp book', () => book(map), 'go soft') : null,
      ),
    ),
    { esc: title },
  );
}

const WORDS = [
  ['say(a, b)', 'Says things out loud, side by side.'],
  ['x = 5', 'Gives a value a name.'],
  ['+ - * / %', 'Sums. / is how many times it fits, % is what is left over.'],
  ['== != < > <= >=', 'Questions. The answer is true or false.'],
  ['and or not', 'Joins questions together.'],
  ['if x > 3 { }', 'Does what is inside when the answer is true. } else if and } else { give it more choices.'],
  ['for 0..3 { }', 'Does what is inside 3 times.'],
  ['for i in 0..5 { }', 'i counts 0, 1, 2, 3, 4. A range stops before its last number.'],
  ['for pet in pets { }', 'Goes through a list. pet is a copy of each thing.'],
  ['for &pet in pets { }', 'Goes through a list. pet is the address of each real thing.'],
  ['while x > 0 { }', 'Keeps going for as long as the answer is true.'],
  ['number text letter truth', 'The types. Whole numbers, words, one letter, and true or false.'],
  ['fn twirl(n: number) { }', 'Teaches the sea a new spell. A type goes after each name.'],
  ['fn double(n: number) -> number { }', 'A spell that gives back a number, with return.'],
  ['shape Pet { }', 'A value made of fields, like name: text. Spells can go in there too, and self is the one you called it on.'],
  ['Pet{name: "Ned", legs: 8}', 'Makes a Pet. Every part needs something in it.'],
  ['ned.name', 'One part of a shape. The dot works on an address too.'],
  ['[1, 2, 3]', 'A list: values in a row, all one type. [] is an empty one.'],
  ['list[0]', 'The first item in a list.'],
  ['list.size()', 'How many things are in it. It works on text too.'],
  ['list.add(5)', 'Puts one more on the end.'],
  ['&x', 'The address of x: where its value lives.'],
  ['*p', 'The value that p points at.'],
  ['&Pet{name: "Ned"}', 'Makes a Pet out on the reef, and gives you its address. It goes away when nobody holds that address.'],
  ['[number] and &number', 'The types of a list of numbers, and the address of a number.'],
  ['"text" and \'a\'', 'Words, and one single letter.'],
  ["'a'.to_number() and 97.to_letter()", 'The number behind a letter, and the letter for a number.'],
  ['true, false, nothing', "Yes, no, and there isn't one."],
  ['random(1, 6)', 'A surprise number from 1 to 6.'],
  ['ask("Name?")', 'Asks a question and gives back text.'],
  ['ask_number("Age?")', 'Asks a question and gives back a number.'],
  ['# note', 'A note for people. Kelp skips it.'],
];
function book(back) {
  const pages = LEVELS.filter((l) => l.teach && (prog.seen.includes(l.id) || prog.unlockAll));
  show(
    panel(
      '',
      h('h1', {}, 'The Kelp Book'),
      h('p', {}, 'Rule one: the sea does exactly what you say, not what you mean.'),
      pages.length
        ? h(
            'div',
            { class: 'pages' },
            ...pages.map((l) =>
              h('section', {}, h('h2', {}, l.teach.title), h('p', {}, l.teach.text), l.teach.code ? codeBlock(l.teach.code) : null),
            ),
          )
        : h('p', {}, 'The pages fill in as you learn things on your quest.'),
      prog.done || prog.unlockAll || prog.best.ch > 7
        ? h(
            'section',
            {},
            h('h2', {}, 'All of Kelp on one page'),
            h('dl', { class: 'gloss' }, ...WORDS.flatMap(([a, b]) => [h('dt', { html: paint(a) }), h('dd', {}, b)])),
          )
        : null,
      first(btn('Close the book', back)),
    ),
    { esc: back },
  );
}

/* ---------- tide pool: make anything ---------- */
const SAMPLES = {
  'Guess my number':
    '# the computer thinks of a number, and you guess it\nsecret = random(1, 20)\ntries = 1\nguess = ask_number("I am thinking of a number from 1 to 20. What is it?")\n\nwhile guess != secret {\n  if guess < secret {\n    say("Bigger!")\n  } else {\n    say("Smaller!")\n  }\n  guess = ask_number("Guess again")\n  tries = tries + 1\n}\n\nsay("You got it in ", tries, " tries!")',
  'Rock, pearl, seaweed':
    '# 0 is rock, 1 is pearl, 2 is seaweed\nnames = ["rock", "pearl", "seaweed"]\nme = random(0, 2)\nyou = ask_number("0 for rock, 1 for pearl, 2 for seaweed")\nsay("You picked ", names[you], " and I picked ", names[me])\n\nif you == me {\n  say("Same! How awkward.")\n} else if (you - me) % 3 == 1 {\n  say("You win!")\n} else {\n  say("I win!")\n}',
  'Secret values':
    '# press Step, and watch the arrows\ngold = 5\np = &gold\n*p = 50\n\nloot = [3, 1, 4]\nalso = loot\nalso[0] = 99\nalso.add(7)\nsay(gold)\nsay(loot)\n\nloot = [1]\nalso = loot   # who holds the old list now?',
  'My pets':
    'shape Pet {\n  name: text\n  legs: number\n\n  fn describe() {\n    say(self.name, " has ", self.legs, " legs")\n  }\n}\n\npets = [\n  Pet{name: "Ned", legs: 8},\n  Pet{name: "Sheila", legs: 5}\n]\npets.add(Pet{name: "Bob", legs: 0})\n\nfor pet in pets {\n  pet.describe()\n}',
  'Times table': 'n = 7\nfor i in 1..11 {\n  say(i, " times ", n, " is ", i * n)\n}',
};
const OPEN_SEA = ['M..*.....', '...#..*..', '.*.#.....', '...##..*.', '.....*...'];
function pool() {
  halt();
  enter();
  stage.setScene('lagoon');
  stage.setLook(true);
  stage.setCast([]);
  prog.started = true;
  if (!Object.keys(prog.programs).length) prog.programs = { 'My first spell': { src: 'say("Hello, sea!")\n', sea: false } };
  let cur = prog.open && prog.programs[prog.open] ? prog.open : Object.keys(prog.programs)[0];
  const load = () => {
    prog.open = cur;
    keep();
    const P = prog.programs[cur];
    const sel = h(
      'select',
      {
        'aria-label': 'Which program',
        onchange: (e) => {
          const v = e.target.value;
          if (v.startsWith('+')) {
            const k = v.slice(1);
            add(k, SAMPLES[k]);
          } else {
            cur = v;
            load();
          }
        },
      },
      h(
        'optgroup',
        { label: 'Mine' },
        ...Object.keys(prog.programs).map((k) => {
          const o = h('option', { value: k }, k);
          if (k === cur) o.selected = true;
          return o;
        }),
      ),
      h('optgroup', { label: 'Copy one of these' }, ...Object.keys(SAMPLES).map((k) => h('option', { value: '+' + k }, k))),
    );
    const nm = h('input', {
      type: 'text',
      value: cur,
      maxlength: '30',
      'aria-label': 'Name of this program',
      onchange: () => {
        const v = nm.value.trim();
        if (!v || (prog.programs[v] && v !== cur)) {
          toast(v ? 'There is already one with that name.' : 'It needs a name.');
          nm.value = cur;
          return;
        }
        prog.programs = Object.fromEntries(Object.entries(prog.programs).map(([k, x]) => [k === cur ? v : k, x]));
        cur = v;
        load();
      },
    });
    const del = btn(
      'Throw away',
      () => {
        del.replaceWith(
          h(
            'span',
            { class: 'row' },
            btn(
              'Yes, throw it away',
              () => {
                delete prog.programs[cur];
                if (!Object.keys(prog.programs).length) prog.programs['My first spell'] = { src: '', sea: false };
                cur = Object.keys(prog.programs)[0];
                load();
              },
              'linkish',
            ),
            btn('Keep it', load, 'linkish'),
          ),
        );
      },
      'linkish',
    );
    open(
      {
        sandbox: true,
        id: 'pool',
        title: 'The tide pool',
        task: P.sea
          ? 'Make anything you like. Nobody is checking.\nOut in the open sea you can swim, grab, look and sing, as well as everything else.'
          : 'Make anything you like. Nobody is checking.',
        mem: 'full',
        start: P.src,
        map: P.sea ? OPEN_SEA : undefined,
        words: P.sea
          ? ['right(1)', 'left(1)', 'up(1)', 'down(1)', 'grab()', 'look("right")', 'for 0..3 {', 'while look("right") == "open" {']
          : [
              'say("hi")',
              'ask("Name?")',
              'ask_number("Age?")',
              'random(1, 6)',
              'for i in 0..5 {',
              'while x > 0 {',
              'if x == 1 {',
              '} else {',
              'fn twirl(n: number) {',
              'list = []',
              'list.add(5)',
            ],
        onChange: (v) => {
          P.src = v;
          keep();
        },
        extra: del,
      },
      { bg: 'lagoon', color: COLORS.violet, where: '' },
    );
    $('#brief').prepend(
      h(
        'div',
        { class: 'poolbar' },
        sel,
        nm,
        btn('New', () => add('New spell', ''), 'pill'),
        h(
          'button',
          {
            class: 'pill',
            type: 'button',
            'aria-pressed': String(!!P.sea),
            onclick: () => {
              P.sea = !P.sea;
              load();
            },
          },
          'Open sea',
        ),
        btn('Kelp book', () => book(hide), 'pill'),
      ),
    );
    if (!P.sea) stage.hush();
  };
  const add = (n, src) => {
    let k = n,
      i = 2;
    while (prog.programs[k]) k = `${n} ${i++}`;
    prog.programs[k] = { src, sea: false };
    cur = k;
    load();
  };
  load();
  mode = 'pool';
  document.body.dataset.want = 'pool';
}

function toggle(label, get, set) {
  const b = h('button', { class: 'pill', type: 'button' }, label),
    d = () => b.setAttribute('aria-pressed', String(!!get()));
  b.onclick = () => {
    set(!get());
    persist();
    keep();
    d();
  };
  d();
  return b;
}
function pause() {
  if (mode === 'title' || !ov.hidden) return;
  audio.hush();
  show(
    [
      panel(
        'small',
        h('h1', {}, 'Paused'),
        h(
          'div',
          { class: 'menu' },
          playBtn(hide),
          chaptersBtn(map),
          btn('Kelp book', () => book(pauseAgain), 'go soft'),
        ),
      ),
      ...corners(home, () => grownups(pauseAgain)),
    ],
    { esc: hide },
  );
}
const pauseAgain = () => {
  hide();
  pause();
};

function grownups(back) {
  const again = () => grownups(back),
    done = LEVELS.filter((l) => prog.solved[l.id]).length;
  const wipeRow = h(
    'div',
    { class: 'row' },
    btn(
      'Start the quest over',
      () =>
        wipeRow.replaceChildren(
          h('b', {}, 'This erases the quest and everything in the tide pool. The typing game is not touched.'),
          btn('Yes, erase it', () => {
            wipe();
            title();
          }),
          btn('Keep it', again, 'go soft'),
        ),
      'linkish',
    ),
  );
  const mine = LEVELS.filter((l) => typeof prog.solved[l.id] === 'string')
    .slice(-6)
    .reverse();
  show(
    panel(
      '',
      h('h1', {}, 'Settings'),
      sounds(),
      h('h2', {}, 'For parents'),
      h(
        'p',
        {},
        'This game teaches real programming with a small language made for it, called Kelp. It looks a lot like Go and Rust, but there is just one way to do each thing, types are checked before anything runs, and the memory is right there on screen. By the end she has written loops, functions, recursion, pointers, growing lists, records with methods, linked lists and a sorting routine.',
      ),
      h(
        'p',
        {},
        'She will need to be comfortable reading, and to know her way around a keyboard. The typing game is good practice for that. Later chapters are truly tricky, so sitting together is part of the fun. Every puzzle has hints, and an answer after the last hint.',
      ),
      h('h2', {}, 'Progress'),
      h('p', {}, `${done} of ${LEVELS.length} puzzles solved, and ${prog.scales.length} of 7 scales found.`),
      mine.length
        ? h(
            'div',
            { class: 'pages' },
            ...mine.map((l) =>
              h(
                'section',
                {},
                h('h3', {}, l.title),
                codeBlock([locked({ ...l, ...casesOf(l)[0] }), prog.solved[l.id]].filter(Boolean).join('\n')),
              ),
            ),
          )
        : null,
      h('h2', {}, 'Chapters'),
      h(
        'div',
        { class: 'row' },
        toggle(
          'Unlock every puzzle',
          () => prog.unlockAll,
          (v) => (prog.unlockAll = v),
        ),
      ),
      h('h2', {}, 'Keep progress safe'),
      h(
        'p',
        {},
        'Progress is saved in this browser. In the settings on the home screen, you can back up every game at once, or move everything to another device.',
      ),
      wipeRow,
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', back))),
    ),
    { esc: back },
  );
}

$('#menuBtn').onclick = pause;
setup();
if (!keep()) toast('This browser is blocking saved data, so progress will be lost when the page closes.', 8000);
addEventListener('resize', () => stage.panTo(stage.pan));
title();
