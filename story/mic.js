// The open microphone. She writes anything at all, Auntie Crane says it, and whoever is in the sentence turns up on the stage.
import { h } from '../js/ui.js';
import * as audio from '../js/audio.js';
import { noise, song } from './sound.js';
import { puppet } from './puppets.js';
import * as voice from './voice.js';

const HIGH = { baby: 168, pig: 158, dino: 238, octopus: 196, elephant: 208, robot: 226, mermaid: 268, chicken: 150, turtle: 180 },
  svg = (d) => `<svg viewBox="0 0 40 40" aria-hidden="true">${d}</svg>`;
const PLAY =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.2v15.6c0 1.2 1.3 2 2.4 1.300l12.300-7.800c1-.600 1-2 0-2.600L8.400 2.900C7.300 2.200 6 3 6 4.200Z" fill="currentColor"/></svg>',
  BACK = svg(
    '<path d="M15 9H35V31H15L4 20Z M20 15L30 25M30 15L20 25" stroke="currentColor" stroke-width="4" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
  ),
  DICE = svg(
    '<rect x="6" y="6" width="28" height="28" rx="7" fill="currentColor"/><g fill="#fff"><circle cx="14" cy="14" r="3"/><circle cx="26" cy="14" r="3"/><circle cx="20" cy="20" r="3"/><circle cx="14" cy="26" r="3"/><circle cx="26" cy="26" r="3"/></g>',
  );
// How long she thinks of a word that is not in the stories: what it is called, and what it means.
export function finder(all) {
  const plain = (t) =>
      t
        .toLowerCase()
        .normalize('NFD')
        .replace(/u\u0308/g, 'v')
        .replace(/[^a-z ]/g, ''),
    first1 = (w) =>
      plain(w.en)
        .replace(/^(to|a|the) /, '')
        .split(/ +/);
  return (typed, n = 8) => {
    const q = plain(typed).trim(),
      k = q.replace(/ /g, '');
    if (!k) return [];
    const a = [],
      b = [],
      c = [],
      d = [];
    for (const w of all()) {
      const i = w.type;
      if (i === k) a.push(w);
      else {
        const en = w.en
          .toLowerCase()
          .split(/[,;(]/)
          .map((x) =>
            plain(x)
              .trim()
              .replace(/^(to|a|the) /, ''),
          );
        if (en.includes(q)) b.push(w);
        else if (i.startsWith(k) && k.length > 1) c.push(w);
        else if (q.length > 2 && first1(w).some((x) => x.startsWith(q))) d.push(w);
      }
    }
    const seen = new Set(),
      few = a.length > n - 2 && b.length ? n - Math.min(2, b.length) : n;
    return [...a.slice(0, few), ...b.slice(0, 4), ...a.slice(few), ...c, ...d].filter((w) => !seen.has(w.id) && seen.add(w.id)).slice(0, n);
  };
}
// Who is in the sentence, and what they do.
export function script(ids, lang) {
  const S = lang.stage,
    who = [],
    what = [],
    does = [];
  for (const id of ids) {
    const w = lang.word(id)?.hans || id,
      look = (M) => M[w] || [...w].map((c) => M[c]).find(Boolean);
    const p = look(S.who),
      t = look(S.what),
      d = look(S.does);
    if (p && !who.includes(p)) who.push(p);
    if (t && !what.includes(t)) what.push(t);
    if (d && !does.includes(d)) does.push(d);
  }
  return { who: who.slice(0, 3), what: what.slice(0, 3), does: does.slice(0, 3) };
}
async function act(T, s, talking) {
  const crane = T.put('crane', { x: 150, h: 240, z: 6 });
  T.put('mic', { x: 262, h: 172, z: 7 });
  let on = true;
  talking.then(() => (on = false));
  (async () => {
    while (on) {
      await crane.to({ sy: 0.965, sx: 1.02 }, 120);
      await crane.to({ sy: 1, sx: 1 }, 130);
    }
  })();
  const n = s.who.length,
    A = s.who.map((p, i) => T.put(p, { x: 1140 + i * 60, h: HIGH[p] || 230, stick: true, flip: -1 })),
    P = s.what.map((p, i) => T.put(p, { x: 0, y: 520, h: 118, z: 4 })),
    spots = n === 1 ? [540] : n === 2 ? [470, 690] : [440, 600, 760];
  await T.wait(150);
  await Promise.all([
    ...A.map((a, i) => a.walk(spots[i], 620 + i * 90)),
    ...P.map(async (p, i) => {
      await T.wait(380 + i * 170);
      p.set({ x: 900 - i * 120, y: 480 });
      await p.to({ y: 0 }, 420, 'cubic-bezier(.5,0,.9,.6)');
      noise(['poop', 'booger', 'snot', 'water', 'fish'].includes(s.what[i]) ? 'plop' : 'step');
      await p.to({ sy: 0.8, sx: 1.12 }, 80);
      await p.to({ sy: 1, sx: 1 }, 110);
    }),
  ]);
  const a = A[0] || crane,
    rest = A.slice(1);
  if (!s.does.length) {
    if (A.length) await Promise.all(A.map((q) => q.hop(2, 34)));
    else if (P.length) await P[0].shake(500);
  }
  for (const d of s.does) {
    if (d === 'dance') {
      song();
      await Promise.all([a, ...rest].map((q) => T.dance(q, 2)));
    } else if (d === 'fart') {
      await T.fart(a, 1.4);
      P.forEach((p) => p.shake(300));
      rest.forEach((q) => q.shake(400));
    } else if (d === 'fly') {
      noise('whoosh');
      const x = a.x;
      await a.to({ y: 210, r: -10 }, 520);
      await a.to({ x: x + 160 }, 420);
      await a.to({ x, y: 0, r: 0 }, 620);
    } else if (d === 'cry') {
      noise('sad');
      T.puff(a.x, a.h * 0.7, 'tear', 5, { dir: 0, h: 34 });
      await a.shake(700, 4);
    } else if (d === 'sing') {
      song();
      await Promise.all([T.notes(a), a.hop(4, 18, 260)]);
    } else if (d === 'love') await T.hearts(a.x, a.h * 0.8);
    else if (d === 'angry') {
      a.tint('hue-rotate(-25deg) saturate(2)');
      await a.shake(800, 10);
      a.tint('');
    } else if (d === 'sleep') {
      await a.to({ r: 84 }, 500);
      await T.wait(700);
      await a.to({ r: 0 }, 300);
    } else if (d === 'burp') {
      noise('burp');
      T.puff(a.x - 40, a.h * 0.6, 'bubbles', 3, { dir: 180 });
      await a.shake(400, 6);
    } else if (d === 'eat') {
      const f = s.what.at(-1);
      if (f && P.length) P.at(-1).gone();
      await T.eat(a, f || 'bun', 3);
    } else if (d === 'fall') {
      noise('fall');
      await a.to({ r: 90 }, 260);
      noise('plop');
      await T.wait(300);
      await a.to({ r: 0 }, 260);
    } else if (d === 'laugh') await Promise.all([a, ...rest].map((q) => q.hop(4, 14, 130)));
  }
  await talking;
  return a;
}
/* ---------- the page ---------- */
export async function openMic({ T, desk, lang, live, prog, keep, wordEl, words, read, ear, look, onKeys }) {
  T.clear('party');
  T.open(true);
  const stand = () => {
    T.clear('party');
    T.put('crane', { x: 150, h: 240 });
    T.put('mic', { x: 262, h: 172, z: 7 });
  };
  stand();
  desk.replaceChildren(h('p', { class: 'st-note' }, '…'));
  await live(lang.more());
  const find = finder(lang.everything),
    lines = (prog.mic ||= []);
  let list = [],
    got = [],
    busy = false;
  const line = h('p', { class: 'st-line' }),
    goB = h('button', {
      class: 'go play st-go',
      type: 'button',
      'aria-label': 'Say it',
      title: 'Say it',
      html: PLAY,
      onclick: () => say(),
    }),
    box = h('input', {
      class: 'st-find',
      type: 'text',
      'aria-label': `Type a word, in ${lang.info.spell} or in English`,
      placeholder: `${lang.info.spell} or English`,
      autocomplete: 'off',
      autocapitalize: 'off',
      autocorrect: 'off',
      spellcheck: 'false',
      enterkeyhint: 'done',
    }),
    cards = h('div', { class: 'st-picks' }),
    old = h('div', { class: 'st-olds' });
  const pic = (html, label, fn) => h('button', { class: 'st-knob', type: 'button', 'aria-label': label, title: label, html, onclick: fn }),
    marks = ['，', '？', '！'].map((m) =>
      pic(`<b lang="zh">${m}</b>`, { '，': 'A pause', '？': 'A question', '！': 'Loud' }[m], () => {
        if (list.length && !list.at(-1).mark) {
          list.push({ mark: m });
          audio.pluck();
          draw();
        }
      }),
    ),
    undo = pic(BACK, 'Take the last word away', () => {
      list.pop();
      audio.pluck();
      draw();
    }),
    dice = pic(DICE, 'Other words', () => {
      deal();
      audio.pluck();
    });
  let some = [];
  const deal = () => {
    const mine = lang.allWords().filter((w) => !lang.dull.includes(w.id)),
      a = mine.filter((w) => script([w.id], lang).who.length),
      b = mine.filter((w) => script([w.id], lang).does.length),
      c = mine.filter((w) => script([w.id], lang).what.length),
      take = (l, n) =>
        l
          .map((x) => [Math.random(), x])
          .sort((x, y) => x[0] - y[0])
          .slice(0, n)
          .map((x) => x[1]);
    some = [...new Set([...take(a, 3), ...take(b, 3), ...take(c, 2), ...take(mine, 2)])].slice(0, 8);
    offer();
  };
  const add = (w) => {
    list.push({ w: w.id });
    box.value = '';
    audio.pluck();
    draw();
    if (matchMedia('(pointer: fine)').matches) box.focus({ preventScroll: true });
  };
  function offer() {
    got = box.value.trim() ? find(box.value) : some;
    cards.replaceChildren(
      ...got.map((w) =>
        h(
          'button',
          {
            class: 'st-pick',
            type: 'button',
            onclick: (e) => {
              const held = e.currentTarget.querySelector('[data-held]');
              if (held) return delete held.dataset.held;
              audio.wake();
              add(w);
            },
          },
          wordEl(w.id, { quiet: true }),
          h('i', {}, w.say.replace(/ /g, '')),
        ),
      ),
    );
    if (!got.length) cards.append(h('p', { class: 'st-note' }, 'No word like that. Try another way to spell it.'));
  }
  const draw = () => {
    line.replaceChildren(...words(list, { small: true }));
    line.classList.toggle('st-empty', !list.length);
    goB.disabled = !list.length || busy;
    undo.disabled = !list.length;
    offer();
    old.hidden = !!list.length || !!box.value || !lines.length;
    old.replaceChildren(
      ...lines.slice(0, 3).map((l) =>
        h(
          'button',
          {
            class: 'st-old',
            type: 'button',
            lang: lang.info.tag[prog.script],
            onclick: () => {
              list = l.map((x) => ({ ...x }));
              draw();
              say();
            },
          },
          l.map((x) => (x.w ? look(x.w) : x.mark)).join(''),
        ),
      ),
    );
  };
  // Somebody with a Chinese keyboard can write characters straight into the box.
  box.oninput = () => {
    const t = [...box.value];
    if (t.some((c) => /[\u4e00-\u9fff]/.test(c)) && !box.composing) {
      let i = 0;
      while (i < t.length) {
        let k = Math.min(4, t.length - i),
          w = null;
        for (; k > 0 && !w; k--) w = lang.spot(t.slice(i, i + k).join(''));
        if (w) {
          list.push({ w: w.id });
          i += k + 1;
        } else i++;
      }
      box.value = '';
      draw();
      return;
    }
    offer();
    old.hidden = !!list.length || !!box.value || !lines.length;
  };
  box.addEventListener('compositionstart', () => (box.composing = true));
  box.addEventListener('compositionend', () => {
    box.composing = false;
    box.oninput();
  });
  box.onkeydown = (e) => {
    if (e.isComposing) return;
    const n = +e.key;
    if (n >= 1 && got[n - 1] && e.key !== ' ') {
      e.preventDefault();
      add(got[n - 1]);
    } else if (e.key === 'Enter' || e.key === ' ') {
      if (box.value.trim() && got[0]) {
        if (e.key === ' ' && !/[a-z]$/i.test(box.value)) return;
        const q = box.value.trim().toLowerCase();
        if (e.key === ' ' && got[0].type !== q.replace(/ /g, '')) return;
        e.preventDefault();
        add(got[0]);
      } else if (e.key === 'Enter' && list.length) {
        e.preventDefault();
        say();
      } else if (e.key === ' ') e.preventDefault();
    } else if (e.key === 'Backspace' && !box.value && list.length) {
      list.pop();
      draw();
    } else if (e.key === 'Escape') box.blur();
  };
  async function say() {
    if (busy || !list.length) return;
    busy = true;
    goB.classList.add('st-wait');
    goB.disabled = true;
    audio.wake();
    const mine = list.map((x) => ({ ...x })),
      spoken = { words: mine, who: 'f' };
    try {
      await live(voice.make(spoken));
      goB.classList.remove('st-wait');
      T.clear('party');
      const talking = read(spoken, line);
      await live(
        act(
          T,
          script(
            mine.filter((x) => x.w).map((x) => x.w),
            lang,
          ),
          talking,
        ),
      );
      const same = JSON.stringify(mine),
        at = lines.findIndex((l) => JSON.stringify(l) === same);
      if (at >= 0) lines.splice(at, 1);
      lines.unshift(mine);
      lines.length = Math.min(lines.length, 12);
      keep();
    } catch {
      goB.classList.remove('st-wait');
      noise('sad');
    }
    busy = false;
    goB.disabled = !list.length;
  }
  desk.replaceChildren(h('div', { class: 'st-say' }, line, goB), h('div', { class: 'st-bench' }, box, ...marks, undo, dice), cards, old);
  deal();
  draw();
  desk.scrollTop = 0;
  onKeys((e) => {
    if (e.key === 'Enter' && list.length) {
      say();
      return true;
    }
    if (/^[a-z]$/i.test(e.key)) {
      box.focus();
      return false;
    }
    return false;
  });
  window.__st = {
    at: 'mic',
    add: (t) => {
      const w = lang.spot(t);
      if (w) add(w);
      return !!w;
    },
    say,
    get list() {
      return list;
    },
    get busy() {
      return busy;
    },
  };
  if (matchMedia('(pointer: fine)').matches) box.focus({ preventScroll: true });
}
