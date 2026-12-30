// The sand strip: reads the keyboard, shows what to type, teaches the next key.
import { onward, skipper } from './onward.js';
import { Keyboard } from './keyboard.js';
import { FCOL } from './keyboard.js';
import { fingerOf, FINGER_NAMES, needsShift, isUpper } from './lessons.js';
import { save, recordKey, mastered } from './store.js';
import * as audio from './audio.js';
import { stage } from './stage.js';

const strip = document.querySelector('#strip');
let handler = null,
  lastInput = 0;
export const session = { hits: 0, miss: 0, ms: 0 };
export const state = { learned: new Set() };

export const setHandler = (fn) => {
  handler = fn;
};
export const kb = new Keyboard(document.querySelector('#kbd'), (c) => feed(c, {}));
stage.onTick = () => kb.tick();

function feed(key, e) {
  audio.wake();
  if (handler) handler(key, e);
}
const toastEl = document.querySelector('#toast');
let tt;
export function toast(msg, ms = 3200) {
  toastEl.textContent = msg;
  toastEl.hidden = false;
  clearTimeout(tt);
  tt = setTimeout(() => (toastEl.hidden = true), ms);
}

addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
  if (!document.querySelector('#overlay').hidden) {
    if (e.key === 'Escape') document.dispatchEvent(new CustomEvent('escape'));
    return;
  }
  const k = e.key;
  if (k === 'Escape') {
    document.dispatchEvent(new CustomEvent('escape'));
    return;
  }
  const printable = k.length === 1;
  if (!printable && !['Enter', 'Backspace'].includes(k)) return;
  if (document.activeElement && document.activeElement.id === 'menuBtn' && (k === 'Enter' || k === ' ')) {
    if (!handler) return;
    document.activeElement.blur();
  }
  e.preventDefault();
  if (e.repeat) return;
  if (printable && /[a-z]/i.test(k) && e.getModifierState && e.getModifierState('CapsLock') && state.learned.has('Shift'))
    toast('Caps Lock is on. Press it once to turn it off.');
  feed(k === '’' ? "'" : k, e);
});

const same = (typed, want) =>
  typed === want || (typed.length === 1 && !state.learned.has('Shift') && !isUpper(want) && typed.toLowerCase() === want);
const keyName = (c) =>
  c === ' '
    ? 'Space'
    : c === ','
      ? 'Comma'
      : c === '.'
        ? 'Period'
        : c === "'"
          ? 'Apostrophe'
          : c === '?'
            ? 'Question mark'
            : c.toUpperCase();

function charSpans(text, cls = 'line') {
  const box = document.createElement('div');
  box.className = cls;
  const chars = [];
  const add = (p, c) => {
    const s = document.createElement('span');
    s.className = 'ch' + (c === ' ' ? ' sp' : '');
    s.textContent = c === ' ' ? '\u00a0' : c;
    p.append(s);
    chars.push(s);
  };
  if (cls === 'bubbles') [...text].forEach((c) => add(box, c));
  else
    text.split(/( )/).forEach((w) => {
      if (!w) return;
      if (w === ' ') {
        add(box, ' ');
        box.append(document.createElement('wbr'));
      } else {
        const g = document.createElement('span');
        g.className = 'w';
        [...w].forEach((c) => add(g, c));
        box.append(g);
      }
    });
  return { box, chars };
}

let guideTimer;
function guide(c, tipEl, force, note) {
  clearTimeout(guideTimer);
  kb.clear();
  document.body.dataset.want = c;
  const show = () => {
    kb.target(c);
    const f = fingerOf(c);
    if (!tipEl) return;
    tipEl.replaceChildren();
    if (f !== undefined) {
      const d = document.createElement('i');
      d.className = 'dot';
      d.style.setProperty('--fc', FCOL[f]);
      tipEl.append(d);
    }
    tipEl.append(
      f === undefined
        ? note || ''
        : `${keyName(c)}: ${FINGER_NAMES[f]}${needsShift(c) ? `, and hold Shift with your ${f <= 3 ? 'right' : 'left'} pinky` : ''}${note ? '. ' + note : ''}`,
    );
  };
  if (tipEl) tipEl.textContent = note || '';
  const h = save.settings.hands;
  if (force || h === 'always' || (h === 'auto' && !mastered(c))) show();
  else if (h === 'auto') guideTimer = setTimeout(show, 1300); // she knows this one, so let her try first
}

const label = (t) => {
  const d = document.createElement('div');
  d.className = 'label';
  d.textContent = t;
  return d;
};
const tipBox = () => {
  const d = document.createElement('div');
  d.className = 'tip';
  return d;
};
let quit = null;
export function clearStrip() {
  quit?.();
  quit = null;
  clearTimeout(guideTimer);
  kb.clear();
  strip.replaceChildren();
  handler = null;
  delete document.body.dataset.want;
}

function account(want, ok) {
  const now = performance.now(),
    ms = lastInput ? now - lastInput : 0;
  if (ok) lastInput = now;
  recordKey(want, ok, ms);
  if (ok) {
    session.hits++;
    if (ms < 4000) session.ms += ms;
  } else session.miss++;
}

// Type one line. Wrong keys never move on, and never cost anything.
export function typeLine(text, { mode = 'line', title = '', note = '', onChar } = {}) {
  return new Promise((res) => {
    clearStrip();
    lastInput = 0;
    let i = 0,
      bad = 0;
    const missed = {};
    const { box, chars } = charSpans(text, mode === 'bubbles' ? 'bubbles' : 'line'),
      tip = tipBox();
    if (mode !== 'bubbles')
      box.style.setProperty(
        '--fs',
        text.length > 46 ? 'clamp(23px, 4.4vh, 38px)' : text.length > 30 ? 'clamp(26px, 5vh, 44px)' : 'clamp(32px, 6.6vh, 58px)',
      );
    strip.append(label(title), box, tip);
    chars[0].classList.add('cur');
    guide(text[0], tip, false, note);
    handler = (k) => {
      if (k.length !== 1) return;
      const want = text[i];
      if (same(k, want)) {
        kb.press(want, true);
        audio.pluck();
        if (mode === 'bubbles') audio.pop();
        account(want, true);
        bad = 0;
        chars[i].classList.remove('cur', 'no');
        chars[i].classList.add('ok');
        const at = i++;
        onChar && onChar(at, want);
        if (i >= text.length) {
          clearTimeout(guideTimer);
          kb.clear();
          handler = null;
          delete document.body.dataset.want;
          res({ missed, total: text.length });
          return;
        }
        chars[i].classList.add('cur');
        guide(text[i], tip, false, note);
      } else {
        kb.press(k, false);
        audio.oops();
        if (!bad) {
          account(want, false);
          missed[want] = (missed[want] || 0) + 1;
        }
        bad++;
        const c = chars[i];
        c.classList.remove('no');
        void c.offsetWidth;
        c.classList.add('no');
        guide(
          want,
          tip,
          (bad > 0 && save.settings.hands !== 'off') || bad > 2,
          isUpper(want) && k.toUpperCase() === want ? 'Almost! It needs to be a big letter' : '',
        );
      }
    };
  });
}

// Pick a line of dialogue by typing it. The first letter picks the card; Backspace changes your mind.
export function typeChoice(opts, { note = 'Type the one you want to say.' } = {}) {
  return new Promise((res) => {
    clearStrip();
    lastInput = 0;
    const grid = document.createElement('div');
    grid.className = 'choices';
    const tip = tipBox();
    const cards = opts.map((o) => {
      const c = document.createElement('div');
      c.className = 'choice';
      const { box, chars } = charSpans(o.type);
      c.append(box);
      if (o.type.length > 18) box.style.setProperty('--fs', 'clamp(18px, 3.2vh, 28px)');
      if (o.line && o.line !== o.type) {
        const m = document.createElement('div');
        m.className = 'means';
        m.textContent = o.line;
        c.append(m);
      }
      chars[0].classList.add('first');
      grid.append(c);
      return { c, chars, text: o.type };
    });
    strip.append(grid, tip);
    let sel = -1,
      i = 0,
      bad = 0;
    const idle = () => {
      sel = -1;
      i = 0;
      grid.classList.remove('picking');
      cards.forEach((k) => {
        k.c.classList.remove('on');
        k.chars.forEach((s) => s.classList.remove('ok', 'cur', 'no'));
      });
      clearTimeout(guideTimer);
      kb.hint(opts.map((o) => o.type[0]));
      tip.textContent = note;
      document.body.dataset.want = opts.map((o) => o.type[0]).join('|');
    };
    idle();
    handler = (k) => {
      if (k === 'Backspace') {
        if (sel >= 0) idle();
        return;
      }
      if (k.length !== 1) return;
      if (sel < 0) {
        const j = cards.findIndex((c) => same(k, c.text[0]));
        if (j < 0) {
          kb.press(k, false);
          audio.oops();
          if (cards.some((c) => c.text[0].toLowerCase() === k.toLowerCase()))
            tip.textContent = 'Almost! It starts with a big letter, so hold Shift.';
          return;
        }
        sel = j;
        grid.classList.add('picking');
        cards[j].c.classList.add('on');
      }
      const c = cards[sel],
        want = c.text[i];
      if (same(k, want)) {
        kb.press(want, true);
        audio.pluck();
        account(want, true);
        bad = 0;
        c.chars[i].classList.remove('cur', 'no');
        c.chars[i].classList.add('ok');
        i++;
        if (i >= c.text.length) {
          clearTimeout(guideTimer);
          kb.clear();
          handler = null;
          delete document.body.dataset.want;
          audio.done();
          setTimeout(() => res(sel), 260);
          return;
        }
        c.chars[i].classList.add('cur');
        guide(c.text[i], tip, false, i < 3 ? 'Backspace to pick another' : '');
      } else {
        kb.press(k, false);
        audio.oops();
        if (!bad) account(want, false);
        bad++;
        const s = c.chars[i];
        s.classList.remove('no');
        void s.offsetWidth;
        s.classList.add('no');
        guide(want, tip, true, 'Backspace to pick another');
      }
    };
  });
}

// "Press space to go on": thumb practice, all game long.
// It says true if she would rather skip the rest.
export function waitSpace(text = 'to go on', skips = false) {
  return new Promise((res) => {
    clearStrip();
    const b = document.createElement('button');
    b.className = 'spacebar';
    b.type = 'button';
    b.innerHTML = '<kbd>space</kbd>';
    b.append(text);
    strip.append(b);
    kb.target(' ');
    document.body.dataset.want = ' ';
    const t0 = performance.now();
    const go = () => {
      if (performance.now() - t0 < 220) return;
      clearStrip();
      audio.pop();
      res(false);
    };
    b.onclick = go;
    quit = onward(go, { at: stage.bubble, keys: false, wait: 220, when: () => document.querySelector('#overlay').hidden });
    if (skips) {
      const off = quit,
        s = skipper(() => {
          clearStrip();
          audio.hush();
          res(true);
        });
      stage.bubble.append(s);
      quit = () => {
        off();
        s.remove();
      };
    }
    handler = (k) => {
      if (k === ' ' || k === 'Enter') {
        kb.press(' ', true);
        go();
      }
    };
  });
}

export function typeName() {
  return new Promise((res) => {
    clearStrip();
    let v = save.name || '';
    const l = document.createElement('div');
    l.className = 'nameline';
    const tip = tipBox();
    const row = document.createElement('div');
    row.className = 'row mid';
    const ok = document.createElement('button');
    ok.className = 'go';
    ok.type = 'button';
    ok.textContent = "That's my name";
    const er = document.createElement('button');
    er.className = 'linkish';
    er.type = 'button';
    er.textContent = 'Erase a letter';
    row.append(ok, er);
    strip.append(label('Type your name, then press Enter'), l, row);
    const draw = () => {
      l.textContent = v;
      l.append(document.createElement('i'));
    };
    draw();
    document.body.dataset.want = 'NAME';
    const fin = () => {
      const n = v.trim();
      if (!n) {
        toast('Type at least one letter.');
        return;
      }
      clearStrip();
      audio.fanfare();
      res(n);
    };
    const back = () => {
      v = v.slice(0, -1);
      draw();
    };
    ok.onclick = fin;
    er.onclick = back;
    handler = (k) => {
      if (k === 'Enter') return fin();
      if (k === 'Backspace') return back();
      if (!/^[a-zA-Z '\-]$/.test(k) || v.length >= 14) return audio.oops();
      if (!v && !/[a-zA-Z]/.test(k)) return;
      v += v ? k : k.toUpperCase();
      audio.pluck();
      kb.press(k, true);
      draw();
    };
  });
}
