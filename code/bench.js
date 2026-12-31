// The workbench: brief, editor, buttons, output, memory. Runs programs step by step.
import { Editor, paint } from './editor.js';
import { MemView } from './memview.js';
import { Board } from './board.js';
import { DanceView, PaintView, SonarView, RaceView, DuelView } from './views.js';
import { makeSim, Session, casesOf, locked, styleProblem } from './worlds.js';
import { runAll, KelpError } from './kelp.js';
import { prog, keep } from './progress.js';
import { meaning } from './words.js';
import { stage } from '../js/stage.js';
import { creature } from '../js/creatures.js';
import * as audio from '../js/audio.js';
import { count1 } from '../js/feats.js';

const $ = (s) => document.querySelector(s);
export const h = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n[k] = v;
    else if (k === 'html') n.innerHTML = v;
    else n.setAttribute(k, v);
  }
  n.append(...kids.flat().filter((x) => x !== null && x !== undefined));
  return n;
};
export const btn = (text, fn, cls = 'go') =>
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
export const codeBlock = (src) => h('pre', { class: 'sample', html: paint(src) });
const SPEED = { slow: 750, normal: 330, fast: 90 };
const MOVES = { duck: 'aduck', hop: 'ahop', hide: 'ahide', tickle: 'alunge', bonk: 'alunge', charge: 'acharge', blast: 'alunge' };
const SAY = {
  spit: 'getting ready to spit',
  giggle: 'trying not to giggle',
  stomp: 'lifting his foot to stomp',
  snap: 'opening his claws to snap',
  rust: 'stuck, with a bit of rust',
  slime: 'gurgling up some slime',
  chomp: 'opening wide for a chomp',
  gloat: 'busy gloating',
};

let ed,
  mem,
  board = null,
  level = null,
  bg = 'reef',
  color = '#f0443e',
  token = 0,
  stepGo = null,
  stepping = false,
  onWin = null,
  count = 0,
  caseNow = 0,
  asker = null;
export const editor = () => ed;

export function setup() {
  ed = new Editor($('#edhost'), {
    onRun: () => run(false),
    onChange: (v) => {
      if (!level) return;
      if (dirty && !level.sandbox) {
        rewind();
        rest();
      }
      if (level.sandbox) level.onChange(v);
      else {
        prog.drafts[level.id] = v;
        keep();
      }
    },
  });
  mem = new MemView($('#mem'));
  let wide = innerWidth;
  addEventListener('resize', () => {
    if (!level) return;
    if (last) drawMem(true);
    // a keyboard that comes or goes is no reason to move things
    if (innerWidth !== wide) hold(true);
    wide = innerWidth;
  });
}
const stopAll = () => {
  token++;
  stepGo = null;
  stepping = false;
  asker = null;
};
export function close() {
  stopAll();
  frozen = false;
  dirty = false;
  level = null;
  board?.destroy();
  board = null;
  $('#hud').hidden = true;
  $('#game').classList.remove('puzzle', 'nomem', 'boarded', 'bigmem', 'predicting', 'sandbox', 'widesaid');
  stage.el.classList.remove('fighting');
  last = null;
  $('#toast').hidden = true;
  $('#foot').replaceChildren();
}

// Put the puzzle back to how it was before Run: the mermaid at the start, pearls back, output empty.
function rewind() {
  dirty = false;
  caseNow = 0;
  frozen = false;
  world(0);
  said([]);
  last = null;
  mem.clear(level.mem ? 'Names and their values show up here when your program runs.' : '');
  if (hasTop(level)) peekGivens();
}
const hasTop = (lv) => !!locked({ ...lv, ...casesOf(lv)[0] });

/* ---------- opening a puzzle ---------- */
export function open(lv, o) {
  close();
  level = lv;
  bg = o.bg;
  color = o.color;
  onWin = o.onWin;
  count = 0;
  caseNow = 0;
  const game = $('#game'),
    c = game.classList;
  c.add('puzzle');
  c.toggle('nomem', !lv.mem);
  c.toggle('bigmem', lv.mem === 'full');
  c.toggle('predicting', !!lv.predict);
  c.toggle('sandbox', !!lv.sandbox);
  c.toggle('widesaid', !!lv.wide);
  world(0);
  brief(o);
  foot();
  rest();
  hold(true);
  ed.lock(!!lv.predict);
  ed.value = lv.predict ? lv.start : lv.sandbox ? lv.start : (prog.drafts[lv.id] ?? carried(lv));
  said([]);
  mem.clear(lv.mem ? 'Names and their values show up here when your program runs.' : '');
  if (hasTop(lv)) peekGivens();
  if (!lv.predict && matchMedia('(pointer: fine)').matches) {
    ed.ta.focus({ preventScroll: true });
    const q = ed.value.indexOf('""');
    if (q >= 0) ed.ta.setSelectionRange(q + 1, q + 1);
    else ed.ta.setSelectionRange(ed.value.length, ed.value.length);
  }
}
// Show what the locked lines will set, before she runs anything.
function peekGivens() {
  try {
    const s = new Session({ ...level, check: undefined }, 0, '');
    while (!s.step().done);
    last = s.kelp;
    s.kelp.touched.clear();
    drawMem(true);
    last = null;
  } catch {
    /* nothing to show */
  }
}

function world(i) {
  const spec = { ...level, ...casesOf(level)[i] };
  ed.fixed(locked(spec), i > 0);
  board?.destroy();
  board = null;
  $('#hud').hidden = true;
  stage.el.classList.remove('fighting');
  stage.player.setMode('float');
  stage.player.setMood('smile');
  const kind = spec.map
      ? 'map'
      : spec.rounds
        ? 'duel'
        : spec.routine
          ? 'dance'
          : spec.race
            ? 'race'
            : spec.deep
              ? 'sonar'
              : spec.picture
                ? 'paint'
                : null,
    V = { duel: DuelView, dance: DanceView, race: RaceView, sonar: SonarView, paint: PaintView }[kind];
  stage.el.dataset.kind = kind || '';
  $('#game').classList.toggle('boarded', !!kind && kind !== 'duel' && kind !== 'dance');
  if (kind === 'map') {
    stage.setCast([]);
    stage.hush();
    board = new Board($('#board'), makeSim(spec), { bg, color });
  } else if (V) {
    const sim = makeSim(spec);
    if (kind === 'dance') {
      stage.setCast([spec.npc]);
      if (spec.boss) stage.hush();
      else stage.say(spec.npc.replace('!', ''), spec.ask);
    } else if (kind === 'duel') {
      stage.hush();
      stage.setCast([spec.foe]);
    } else {
      stage.setCast([]);
      stage.hush();
    }
    if (spec.boss) {
      stage.el.classList.add('fighting');
      hud({ hp: sim.hp, max: sim.max, hearts: sim.hearts, power: 0, s: spec });
    }
    board = new V($('#board'), sim, spec);
  } else if (spec.foe) {
    stage.hush();
    stage.setCast([spec.foe + (spec.foeDrab ? '!' : '')]);
    stage.el.classList.add('fighting');
    hud({ hp: spec.hp, max: spec.hp, hearts: 3, power: 0, s: spec });
  } else if (spec.npc) {
    stage.setCast(spec.npc === 'biscuit' ? [] : [spec.npc]);
    stage.say(spec.npc.replace('!', ''), spec.ask);
  }
}
function hud(b, move) {
  const n = $('#hud');
  n.hidden = false;
  n.replaceChildren(
    h(
      'div',
      { class: 'mine' },
      h('b', {}, 'You'),
      h(
        'span',
        { class: 'hearts', 'aria-label': `${b.hearts} hearts` },
        ...[0, 1, 2].map((i) => h('i', { class: i < b.hearts ? 'full' : '' })),
      ),
      b.s.power ? h('span', { class: 'power' }, 'power ', ...[0, 1, 2].map((i) => h('i', { class: i < b.power ? 'full' : '' }))) : null,
    ),
    h(
      'div',
      { class: 'theirs' },
      h('b', {}, b.s.foeName),
      h('span', { class: 'bar' }, h('i', { style: `width:${(100 * b.hp) / b.max}%` })),
      h('em', {}, move ? `is ${SAY[move] || move}` : '\u00a0'),
    ),
  );
}

// Instructions are written as lines: the goal first, then steps ("1. " or "- "), then any small print. `code` is code, and "words" are words to say.
const words = (t) =>
  t
    .split(/(`[^`]+`|"[^"]+")/)
    .filter(Boolean)
    .map((x) => (x[0] === '`' ? h('code', {}, x.slice(1, -1)) : x[0] === '"' ? h('q', {}, x.slice(1, -1)) : x));
export function job(task) {
  const [goal, ...rest] = task.split('\n'),
    out = [h('p', { class: 'goal' }, words(goal))];
  let list = null;
  for (const l of rest) {
    const m = /^(1\.|-) (.*)$/.exec(l);
    if (!m) {
      list = null;
      out.push(h('p', { class: 'small' }, words(l)));
      continue;
    }
    if (!list) {
      list = h(m[1] === '-' ? 'ul' : 'ol', {});
      out.push(list);
    }
    list.append(h('li', {}, words(m[2])));
  }
  return h('section', { class: 'job', 'aria-label': 'What to do' }, out);
}
// The job and the code are one block, and they are what matters. Everything that helps comes and goes in one quiet place, under the Run button.
function brief(o) {
  $('#brief').replaceChildren(h('div', { class: 'where' }, h('h2', {}, level.title), h('span', {}, o.where || '')), job(level.task));
  if (level.teach && !prog.seen.includes(level.id)) {
    prog.seen.push(level.id);
    keep();
  }
}
function idea() {
  const t = level.teach;
  result('idea', `New idea: ${t.title}`, t.text, t.code ? codeBlock(t.code) : null);
}
// What the help space shows when nothing else is going on.
const rest = () => {
  if (level?.teach && !prog.solved[level.id]) idea();
  else clearResult();
};
// The first hint is a reminder of the words. Words that are already in the code, or that say nothing on their own, would not be a hint.
const reminders = () => {
  const have = (level.start || '').split('\n').map((l) => l.trim()),
    w = (level.words || []).filter((x) => !(have.includes(x) && /^fn /.test(x)));
  return level.predict || !w.some((x) => !/^\} else \{$/.test(x)) ? [] : w;
};
const glossary = (w) =>
  h(
    'dl',
    { class: 'gloss2' },
    w.map((x) => h('div', {}, h('dt', { html: paint(x) }), h('dd', {}, meaning(x)))),
  );
const hintList = () => [...(reminders().length ? [null] : []), ...(level.hints || [])];

function foot(running = false) {
  const f = $('#foot');
  const speed = h(
    'div',
    { class: 'speed', role: 'group', 'aria-label': 'Speed' },
    ...['slow', 'normal', 'fast'].map((s) =>
      h(
        'button',
        {
          type: 'button',
          class: 'pill',
          'aria-pressed': String(prog.speed === s),
          onclick: (e) => {
            prog.speed = s;
            keep();
            [...e.target.parentNode.children].forEach((b) => b.setAttribute('aria-pressed', String(b === e.target)));
          },
        },
        s[0].toUpperCase() + s.slice(1),
      ),
    ),
  );
  let row;
  if (level.predict && !running) {
    const box = h('textarea', {
      id: 'guess',
      rows: '2',
      placeholder: 'It will say...',
      'aria-label': 'What will it say?',
      spellcheck: 'false',
    });
    if (f.querySelector('#guess')) box.value = f.querySelector('#guess').value;
    box.onkeydown = (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        guess();
      }
    };
    row = h('div', { class: 'guessrow' }, box, btn('Check my guess', guess, 'go run'));
  } else
    row = running
      ? h(
          'div',
          { class: 'row' },
          btn('Stop', () => halt(), 'go run stop'),
          h(
            'button',
            { class: 'go soft stepb', type: 'button', disabled: stepping ? null : '', onclick: () => stepGo && stepGo() },
            'Step',
          ),
          speed,
        )
      : h(
          'div',
          { class: 'row' },
          btn('Run', () => run(false), 'go run'),
          btn('Step', () => run(true), 'go soft stepb'),
          speed,
        );
  const more = running
    ? null
    : h(
        'div',
        { class: 'row more' },
        level.hints ? btn(hintLabel(), hint, 'linkish') : null,
        level.sandbox && level.words
          ? btn('Words you can use', () => result('hint', 'Words you can use', '', glossary(level.words)), 'linkish')
          : null,
        level.teach ? btn('New idea', idea, 'linkish ideab') : null,
        !level.predict && !level.sandbox
          ? btn(
              'Start again',
              () => {
                ed.value = carried(level);
                delete prog.drafts[level.id];
                keep();
                rewind();
                rest();
              },
              'linkish',
            )
          : null,
        level.extra || null,
      );
  const old = f.querySelector('.result'),
    onStep = document.activeElement?.matches('#foot .stepb');
  f.replaceChildren(
    row,
    h('div', { class: 'slot' }, old && running === false ? old : h('div', { class: 'result', hidden: '' })),
    ...(more ? [more] : []),
  );
  if (onStep) f.querySelector('.stepb')?.focus({ preventScroll: true });
  hold();
}
// Nothing under the code may push it up and let it down again. So this part never gets smaller while she is at one puzzle.
let held = 0;
function hold(anew) {
  const f = $('#foot');
  if (anew) {
    held = 0;
    f.style.minHeight = '';
  }
  const now = Math.ceil(f.getBoundingClientRect().height);
  if (now <= held) return;
  held = now;
  f.style.minHeight = `${now}px`;
}
const hintLabel = () => {
  const n = hintList().length;
  return count === 0 ? 'Give me a hint' : count < n ? 'Another hint' : level.predict ? 'Read the hints again' : 'Show me one answer';
};
function hint() {
  const list = hintList();
  if (count < list.length) {
    const t = list[count],
      of = `Hint ${count + 1} of ${list.length}`;
    if (t === null) result('hint', `${of}: words you will need`, '', glossary(reminders()));
    else result('hint', of, t);
    count++;
  } else if (level.predict) {
    count = 0;
    hint();
    return;
  } else
    result(
      'hint',
      'Here is one way to do it. There are always others. Try typing it in yourself, and work out what each line is for.',
      '',
      codeBlock(level.solution),
    );
  foot();
}
function result(kind, msg, hintText, extra) {
  const r = $('#foot .result');
  r.hidden = false;
  r.className = 'result ' + kind;
  const face = kind === 'idea' ? '' : h('span', { class: 'face', 'aria-hidden': 'true' });
  if (face) face.append(creature('biscuit'));
  r.replaceChildren(face, h('div', { role: 'status' }, h('b', {}, msg), hintText ? h('p', {}, hintText) : null, extra || null));
  hold();
}
const clearResult = () => {
  const r = $('#foot .result');
  if (r) {
    r.hidden = true;
    r.replaceChildren();
  }
};

/* ---------- output ---------- */
let dirty = false; // true once a run has moved things, until everything is put back
let lines = [],
  last = null,
  memDue = false,
  frozen = false; // frozen while the game tries out her spell, so she only sees her own boxes
function said(l) {
  lines = l;
  const s = $('#said');
  s.replaceChildren(
    h('b', {}, 'It said'),
    l.length
      ? h('ol', {}, ...l.slice(-60).map((x) => h('li', {}, x === '' ? '\u00a0' : x)))
      : h('span', { class: 'memnote' }, 'Nothing yet.'),
  );
  s.scrollTop = s.scrollHeight;
  if (s.lastChild) s.lastChild.scrollLeft = s.lastChild.scrollWidth;
}
function drawMem(now) {
  if (!level?.mem || !last || frozen) return;
  if (now) {
    memDue = false;
    mem.render(last, level.mem, level.shelf || level.sandbox);
    return;
  }
  if (memDue) return;
  memDue = true;
  requestAnimationFrame(() => {
    if (memDue && last && level) {
      memDue = false;
      mem.render(last, level.mem, level.shelf || level.sandbox);
    }
  });
}

/* ---------- running ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let ticks = 0; // long programs speed up as they go
const steady = () => SPEED[prog.speed] * (caseNow ? 0.6 : 1); // for things worth watching, however long the program
const base = () => {
  const k = ticks < 40 ? 1 : Math.max(0, 1 - (ticks - 40) / 110);
  return SPEED[prog.speed] * k * (caseNow ? 0.45 : 1);
};
async function wait(ms, my) {
  if (ms > 5) await sleep(ms);
  else if (ticks % (ticks > 600 ? 500 : 30) === 0) await new Promise((r) => requestAnimationFrame(r));
  return my === token;
}

async function world1(events, my, ses) {
  for (const e of events) {
    const b = Math.max(base(), 0);
    if (board) {
      const d = board.play(e, board.steady ? steady() : Math.max(b * 0.8, 40));
      if (ses.spec.boss) hud({ ...ses.sim, max: ses.sim.max, hp: ses.sim.hp, hearts: ses.sim.hearts, s: ses.spec }, null);
      if (e.t === 'dance' || e.t === 'duel') {
        if (e.ok) audio.pluck();
        else audio.oops();
        if (e.t === 'duel' && e.ok) audio.done();
      }
      if (e.t === 'paint') audio.pluck();
      if (e.t === 'ping') {
        audio.pop();
        if (e.a === 'found') audio.done();
      }
      if (e.t === 'move') audio.pluck();
      if (e.t === 'grab') audio.done();
      if (e.t === 'sing') audio.shimmer();
      if (e.t === 'bump' || e.t === 'zap') audio.oops();
      if (!(await wait(d, my))) return false;
    } else if (e.t === 'watch') {
      hud({ ...ses.sim, s: ses.spec }, e.move);
      if (!(await wait(b * 0.6, my))) return false;
    } else if (e.t === 'act') {
      const me = $('#player'),
        foe = $('#' + ses.spec.foe),
        cls = MOVES[e.name] || 'alunge';
      if (b > 5) {
        me.classList.remove(...Object.values(MOVES));
        void me.offsetWidth;
        me.classList.add(cls);
        if (['spit', 'stomp', 'snap', 'slime', 'chomp'].includes(e.move)) {
          foe.classList.remove('attack');
          void foe.offsetWidth;
          foe.classList.add('attack');
        }
      }
      if (e.ok) {
        if (ses.spec.hits.includes(e.name)) {
          foe.classList.remove('ouch');
          void foe.offsetWidth;
          foe.classList.add('ouch');
          audio.pop();
          audio.done();
          const r = foe.getBoundingClientRect(),
            s = stage.el.getBoundingClientRect();
          stage.burst(r.left - s.left + r.width / 2, r.top - s.top + r.height / 2, 12, [
            '#f0443e',
            '#ff9330',
            '#ffd21f',
            '#4cb944',
            '#2f8fe0',
            '#b052d9',
          ]);
        } else audio.pluck();
      } else {
        audio.oops();
        stage.shake();
        stage.player.setMood('oh');
      }
      hud({ ...ses.sim, max: ses.sim.max, hp: e.hp, hearts: e.hearts, power: e.power, s: ses.spec }, null);
      if (!(await wait(b * 1.5, my))) return false;
      stage.player.setMood('smile');
    }
  }
  return true;
}

// Crab brains carry over from the last race.
const carried = (lv) => (lv.startFrom && typeof prog.solved[lv.startFrom] === 'string' ? prog.solved[lv.startFrom] : lv.start);

export function halt() {
  stopAll();
  rewind();
  ed.unmark();
  ed.lock(!!level.predict);
  $('#asker')?.remove();
  foot();
  result('hint', 'Stopped.', '');
}

async function run(step) {
  if (!level) return;
  audio.wake();
  audio.hush();
  stopAll();
  const my = token,
    src = ed.value,
    lv = level;
  stepping = step;
  ticks = 0;
  caseNow = 0;
  clearResult();
  foot(true);
  ed.lock(true);
  $('#edhost').scrollIntoView?.({ block: 'nearest' });
  const total = casesOf(lv).length;
  let bad = null;
  if (lv.sandbox) lv.seed = 1 + Math.floor(Math.random() * 2e9);
  for (let i = 0; i < total && !bad; i++) {
    dirty = true;
    caseNow = i;
    frozen = false;
    world(i);
    said([]);
    if (i) {
      note(`Now with different ${lv.vary || (lv.cases[0].map ? 'squares' : lv.foe ? 'moves' : 'numbers')} (${i + 1} of ${total})`);
      if (!(await wait(650, my))) return;
    }
    let ses = null;
    try {
      ses = new Session(lv, i, src);
      if (board) board.sim = ses.sim;
      last = ses.kelp;
      drawMem(true);
      let ans, r;
      for (;;) {
        r = ses.step(ans);
        ans = undefined;
        ticks++;
        if (!(await world1(r.events, my, ses))) return;
        if (r.done) break;
        const e = r.ev;
        if (e.t === 'line') {
          const mine = e.line <= ses.lines,
            dull = e.line <= ses.top && ticks > ses.top * 2;
          if (dull) continue; // a locked loop has made its point after one turn
          if (!mine && ses.kelp.frames.length === 1 && !frozen) {
            drawMem(true);
            frozen = true;
          }
          if (!mine) {
            ed.unmark();
            note('Trying your spell out...');
          } else ed.mark(e.line);
          drawMem(base() > 5);
          board?.update?.(ses.kelp);
          if (step && mine && !i) {
            const go = await new Promise((res) => {
              stepGo = () => res(true);
            });
            stepGo = null;
            if (!go || my !== token) return;
          } else if (!(await wait(base() * (board ? 0.35 : 1), my))) return;
        } else if (e.t === 'say') {
          lines.push(e.text);
          if (ticks < 400 || ticks % 40 === 0) said(lines);
          if (!board && !lv.foe && base() > 5) {
            stage.say('me', e.text);
            stage.player.setMood('happy');
          }
          audio.pluck();
          if (!(await wait(base() * 0.8, my))) return;
        } else if (e.t === 'set') {
          drawMem(base() > 5);
          board?.update?.(ses.kelp);
          if (lv.screen && !mineNow(ses, e) && !(await wait(steady() * 0.12, my))) return;
        } else if (e.t === 'ask') {
          drawMem(true);
          ans = await askHer(e.text);
          if (my !== token) return;
          lines.push(`${e.text} ${ans}`);
          said(lines);
        }
      }
      said(lines);
      drawMem(true);
      board?.update?.(ses.kelp);
      bad = lv.sandbox ? null : ses.verdict();
      if (bad && total > 1 && i)
        bad = {
          ...bad,
          hint: `${bad.hint ? bad.hint + ' ' : ''}It worked before, but not with these ${lv.vary || (lv.cases[0].map ? 'squares' : lv.foe ? 'moves' : 'numbers')}.`,
        };
    } catch (e) {
      if (my !== token) return;
      if (ses?.sim) {
        if (!(await world1(ses.sim.events.splice(0), my, ses))) return;
      }
      said(lines);
      if (ses) drawMem(true);
      bad = ses
        ? ses.explain(e)
        : e instanceof KelpError
          ? { msg: e.message, hint: e.hint, line: e.line }
          : { msg: 'Something went wrong inside the game. Try again?', hint: String(e.message) };
      if (!(e instanceof KelpError)) console.error(e);
    }
    if (my !== token) return;
  }
  $('#toast').hidden = true;
  stopAll();
  ed.lock(false);
  foot();
  if (!lv.sandbox) bad ||= styleProblem(lv, src);
  if (bad) {
    (prog.tripped ||= {})[lv.id] = true;
    keep();
    if (bad.line) ed.mark(bad.line, 'bad');
    else ed.unmark();
    result('oops', (bad.line ? `Line ${bad.line}. ` : '') + bad.msg, bad.hint);
    if (!board) audio.oops();
    return;
  }
  ed.unmark();
  if (lv.sandbox) {
    result('good', 'Finished!', '');
    return;
  }
  win(src);
}
const mineNow = (ses, e) => e.line <= ses.lines && ses.kelp.frames.length === 1;
function note(t) {
  const n = $('#toast');
  n.textContent = t;
  n.hidden = false;
}

function askHer(q) {
  return new Promise((res) => {
    const inp = h('input', { type: 'text', 'aria-label': q, autocomplete: 'off' });
    const f = h(
      'form',
      {
        id: 'asker',
        onsubmit: (e) => {
          e.preventDefault();
          const v = inp.value;
          f.remove();
          res(v);
        },
      },
      h('b', {}, q),
      inp,
      h('button', { class: 'go', type: 'submit' }, 'Answer'),
    );
    $('#said').prepend(f);
    $('#said').scrollTop = 0;
    inp.focus();
  });
}

async function guess() {
  const want = runAll(level.start).out,
    tidy = (s) => s.toLowerCase().replace(/["'\s]/g, ''),
    box = $('#guess'),
    mine = box.value;
  if (!mine.trim()) {
    result('hint', 'Have a guess first! Wrong guesses are free.', '');
    return;
  }
  const ok = tidy(mine.replace(/,(?!\d*\])/g, want.length > 1 ? '' : ',')) === tidy(want.join(''));
  audio.wake();
  stopAll();
  const my = token,
    val = mine;
  ticks = 0;
  caseNow = 0;
  clearResult();
  foot(true);
  stage.hush();
  lines = [];
  said([]);
  if (!ok) {
    foot();
    $('#guess').value = val;
    audio.oops();
    result(
      'oops',
      'Not quite. Go through it one line at a time.',
      want.length > 1 ? `It says ${want.length} things, one on each line.` : 'It says just one thing.',
    );
    return;
  }
  const ses = new Session(level, 0, level.start);
  last = ses.kelp;
  frozen = false;
  for (;;) {
    const r = ses.step();
    ticks++;
    if (r.done) break;
    if (r.ev.t === 'line') {
      ed.mark(r.ev.line);
      drawMem(true);
      if (!(await wait(base(), my))) return;
    }
    if (r.ev.t === 'say') {
      lines.push(r.ev.text);
      said(lines);
      audio.pluck();
      if (!(await wait(base() * 0.6, my))) return;
    }
  }
  drawMem(true);
  ed.unmark();
  stopAll();
  foot();
  $('#guess').value = val;
  win(level.start);
}

function win(src) {
  const lv = level;
  if (!lv.predict && !prog.solved[lv.id] && !prog.tripped?.[lv.id]) count1('firstrun', (prog.first = (prog.first || 0) + 1));
  if (!lv.predict) prog.solved[lv.id] = src;
  else prog.solved[lv.id] = true;
  keep();
  audio.fanfare();
  stage.confetti();
  if (board) board.cheer();
  if (!board || lv.rounds || lv.cases?.[0].rounds) {
    stage.player.setMode('cheer');
    stage.player.setMood('happy');
    setTimeout(() => {
      if (level === lv) stage.player.setMode('float');
    }, 1600);
  }
  if (lv.foeDrab) $('#' + lv.foe)?.classList.remove('drab');
  if (lv.cures) $('#' + lv.npc.replace('!', ''))?.classList.remove('drab');
  const next = btn('Next', () => onWin());
  result('good', lv.win, '');
  $('#foot .result').append(next);
  hold();
  next.focus({ preventScroll: true });
}
