// The Silly Story Theater. She picks the words, the puppets act them out, and somebody always ends up in the toilet.
import { $, h, btn, panel, first, sounds, playBtn, corners, chaptersBtn, maker } from '../js/ui.js';
import { creature } from '../js/creatures.js';
import { home } from '../js/boot.js';
import { count1 } from '../js/feats.js';
import * as audio from '../js/audio.js';
import { Theater } from './theater.js';
import { noise, speak, hush } from './sound.js';
import { openMic } from './mic.js';
import * as voice from './voice.js';
import { puppet } from './puppets.js';
import { PLAYS, STEPS, ORDER, ASKS } from './plays.js';
import { KINDS } from './write.js';
import { audition } from './audition.js';
import { lang } from './lang.js';
import { TONGUES, tongue, setTongue } from '../js/tongue.js';

const KEY = lang.info.id === 'zh' ? 'mermaid-story/v1' : `mermaid-story-${lang.info.id}/v1`,
  fresh = () => ({
    v: 1,
    lang: lang.info.id,
    aud: null,
    lv: 1,
    gloss: false,
    letters: true,
    script: 'hans',
    small: 'new',
    know: {},
    done: {},
    last: null,
    turn: 0,
    count: {},
    open: false,
    shows: 0,
  });
let prog = fresh();
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d && d.v === 1) prog = { ...prog, ...d };
} catch {
  /* a new start */
}
const keep = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(prog));
  } catch {
    /* only for today, then */
  }
};
const NAMES = { cake: 'The Birthday Cake', loo: 'Something in the Toilet', lava: 'Lava Butt', hunt: "The Pirate's Treasure" },
  FACE = { cake: 'cake', loo: 'toilet', lava: 'butt', hunt: 'chest' };
const WHO = {
  pudding: 'Pudding',
  gill: 'Gill',
  queen: 'Queen Wobble',
  norman: 'Norman',
  evie: 'Evie',
  snip: 'Officer Snip',
  grace: 'Admiral Grace',
  otto: 'Otto',
  agatha: 'Dame Agatha',
  bertha: 'Big Bertha',
  haggle: 'Haggle',
};
const BOSS = {
  cake: 'has never laughed. Not once.',
  loo: 'can close the whole theater.',
  lava: 'writes for the newspaper. She hated the last 400 shows.',
  hunt: 'says last time was an accident.',
};
const mix = (l) => {
  const a = l.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

/* ---------- the page ---------- */
const T = new Theater(),
  game = $('#game'),
  ov = $('#overlay'),
  top = $('#st-top'),
  desk = $('#st-desk');
T.clear('party');
const letter = h('div', { class: 'st-letter', hidden: true }),
  sign = h('div', { class: 'st-sign', hidden: true });
T.el.querySelector('.st-frame').append(sign, letter);
top.append(T.el);
const q = new URLSearchParams(location.search).get('fast');
T.rate = +q || 1;
const FF = new FontFace(lang.info.font.name, `url(${lang.info.font.file})`, { display: 'swap' });
document.fonts.add(FF);
FF.load().catch(() => {
  /* the computer's own letters, then */
});
let run = 0,
  mode = 'title',
  onEsc = null,
  keys = null;
const live = (p) => {
    const r = run;
    return new Promise((res) => p.then((v) => r === run && res(v)));
  },
  sleep = (ms) => live(new Promise((r) => setTimeout(r, ms / T.rate)));
const show = (nodes, { cls = '', esc = null } = {}) => {
    tip(null);
    ov.className = cls;
    ov.replaceChildren(...[nodes].flat().filter(Boolean));
    ov.hidden = false;
    onEsc = esc;
    ov.querySelector('[data-first]')?.focus({ preventScroll: true });
    ov.scrollTop = 0;
  },
  hide = () => {
    ov.hidden = true;
    ov.replaceChildren();
    onEsc = null;
  };
function toast(t, ms = 3600) {
  const x = $('#toast');
  x.textContent = t;
  x.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (x.hidden = true), ms);
}

/* ---------- words ---------- */
const plain = (list) => list.map((t, i) => (lang.info.spaced && i && !t.mark && !t.glue ? ' ' : '') + (t.w ? text(t.w) : t.mark)).join('');
const text = (id) => lang.word(id)[prog.script],
  base = (id) => prog.know[id] ?? (lang.word(id).lv <= prog.lv ? 2 : 0),
  known = (id) => base(id) >= 2,
  learn = (id, by) => {
    prog.know[id] = Math.max(0, Math.min(5, base(id) + by));
    keep();
  };
const clip = (id) => (lang.word(id).say ? speak(lang.wordClip(id)) : Promise.resolve());
// The little sign over a word. A new word says what it means. One that she knows only says how it sounds, until she asks.
const tipEl = h('div', { class: 'st-tip', role: 'tooltip', hidden: true });
document.body.append(tipEl);
let tipFor = null;
function tip(el, id, more) {
  tipFor?.classList.remove('st-lit');
  tipFor = el;
  if (!el || !el.isConnected) {
    tipEl.hidden = true;
    return;
  }
  el.classList.add('st-lit');
  const w = lang.word(id);
  tipEl.replaceChildren(h('b', {}, w.say), more || !known(id) || prog.gloss ? h('span', {}, w.en) : '');
  tipEl.hidden = false;
  const r = el.getBoundingClientRect(),
    t = tipEl.getBoundingClientRect();
  tipEl.style.left = `${Math.max(6, Math.min(innerWidth - t.width - 6, r.left + r.width / 2 - t.width / 2))}px`;
  tipEl.style.top = `${r.top - t.height - 8 < 4 ? r.bottom + 8 : r.top - t.height - 8}px`;
}
new MutationObserver(() => tipFor && !tipFor.isConnected && tip(null)).observe(game, { childList: true, subtree: true });
addEventListener(
  'pointerdown',
  (e) => {
    if (!e.target.closest?.('.st-w')) tip(null);
  },
  true,
);
addEventListener('scroll', () => tip(null), true);
// A word she can point at. quiet: inside a card, where a tap picks the card.
function wordEl(id, { quiet = false, small = false } = {}) {
  const fresh1 = !known(id),
    up = small && (prog.small === 'all' || (prog.small === 'new' && fresh1 && !prog.letters)),
    el = h(
      'span',
      { class: `st-w${fresh1 ? ' st-new' : ''}`, lang: lang.info.tag[prog.script], 'data-w': id },
      up ? h('ruby', {}, text(id), h('rt', {}, lang.word(id).say)) : text(id),
    );
  let hold = 0,
    seen = false;
  el.onpointerenter = (e) => {
    if (lang.word(id).say) voice.make(lang.wordClip(id), true).catch(() => {});
    if (e.pointerType === 'mouse') tip(el, id);
  };
  el.onpointerleave = (e) => {
    clearTimeout(hold);
    if (e.pointerType === 'mouse') {
      tip(null);
      seen = false;
    }
  };
  if (quiet) {
    el.onpointerdown = (e) => {
      if (e.pointerType !== 'mouse')
        hold = setTimeout(() => {
          el.dataset.held = '1';
          tip(el, id);
          clip(id);
        }, 420);
    };
    el.onpointerup = el.onpointercancel = () => clearTimeout(hold);
    el.oncontextmenu = (e) => e.preventDefault();
    return el;
  }
  el.onclick = (e) => {
    e.stopPropagation();
    const again = seen && tipFor === el;
    tip(el, id, again || e.detail === 0 || matchMedia('(pointer: fine)').matches);
    if (known(id) && !seen) learn(id, -0.4);
    seen = true;
    audio.wake();
    clip(id);
  };
  return el;
}
const words = (list, o) => {
  // a comma never starts a line, and neither does the end of a quotation
  const out = [];
  let open1 = null;
  for (const t of list) {
    const el = t.w
      ? wordEl(t.w, o)
      : t.gap
        ? h('span', { class: `st-gap${o.at === t.gap ? ' st-here' : ''}`, 'data-gap': t.gap }, '\u2003\u2003')
        : h('span', { class: 'st-mark' }, t.mark);
    el._t = t;
    if (t.mark === '“') {
      open1 = el;
      continue;
    }
    if ((t.mark || t.glue) && out.length) out[out.length - 1].append(el);
    else {
      out.push(h('span', { class: 'st-tight' }, open1, el));
      open1 = null;
    }
  }
  return lang.info.spaced ? out.flatMap((e, i) => (i ? [' ', e] : [e])) : out;
};
const WAVES =
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 15H12L21 7V33L12 25H5Z" fill="currentColor"/><path d="M26 14C29 17 29 23 26 26M31 9C37 15 37 25 31 31" stroke="currentColor" stroke-width="3.500" fill="none" stroke-linecap="round"/></svg>';
const ear = (fn, label = 'Listen') =>
  h('button', {
    class: 'st-ear',
    type: 'button',
    'aria-label': label,
    title: label,
    html: WAVES,
    onclick: () => {
      audio.wake();
      fn();
    },
  });
// The storyteller whose turn it is. A tap makes them say it again.
const teller = (play, i, fn) => {
  const m = lang.reader(play, i) === 'm',
    b = h(
      'button',
      {
        class: 'st-teller',
        type: 'button',
        'aria-label': `${m ? 'Grandpa Turtle' : 'Auntie Crane'}: say it again`,
        title: 'Say it again',
        onclick: () => {
          audio.wake();
          fn();
        },
      },
      puppet(m ? 'turtle' : 'crane'),
    );
  b.append(h('i', { html: WAVES }));
  return b;
};
// Read a sentence aloud, and light up each word as it goes by.
async function read(from, el) {
  let timers = [];
  const ws = [...el.querySelectorAll('.st-w, .st-mark')],
    len = (x) => (x.classList.contains('st-mark') ? 0.8 : [...text(x.dataset.w)].length),
    all = ws.reduce((n, x) => n + len(x), 0);
  await speak(from, (secs) => {
    let t = 60;
    for (const x of ws) {
      const ms = (secs * 1000 * len(x)) / all;
      if (x.dataset.w)
        timers.push(
          setTimeout(() => {
            ws.forEach((y) => y.classList.remove('st-now'));
            x.classList.add('st-now');
          }, t),
        );
      t += ms;
    }
  });
  timers.forEach(clearTimeout);
  ws.forEach((x) => x.classList.remove('st-now'));
}
const idsIn = (l) => l.filter((t) => t.w).map((t) => t.w);

/* ---------- choosing ---------- */
const dots = (play, at, pick, jump) =>
  h(
    'div',
    { class: 'st-dots' },
    STEPS[play].map((e, i) =>
      h(jump && pick[e.slot] && i !== at ? 'button' : 'i', {
        class: i === at ? 'now' : pick[e.slot] ? 'on' : '',
        type: jump ? 'button' : null,
        'aria-label': jump ? `Line ${i + 1}` : null,
        onclick: jump && pick[e.slot] ? () => jump(i) : null,
      }),
    ),
  );
// Which cards to deal. At first only a few, and not too many of them new.
function deal(play, slot, n, must = []) {
  const ids = mix(PLAY_IDS(play, slot));
  if (n >= ids.length) return ids;
  const news = (id) => idsIn(lang.option(play, slot, id)).filter((w) => !known(w)).length,
    easy = ids.filter((id) => !news(id)),
    hard = ids.filter((id) => news(id)).sort((a, b) => news(a) - news(b)),
    want = Math.min(hard.length, Math.max(1, n - easy.length, 2));
  return mix([...new Set([...must, ...hard.slice(0, want), ...easy, ...hard])].slice(0, n));
}
const PLAY_IDS = (play, slot) => lang.options(play, slot);
// One line with a hole in it, and the cards that would fit. Comes back with a card's name, or with {to} when she wants another line.
function choose(play, i, pick, { cards, hint, jump } = {}) {
  const { slot, line: at } = STEPS[play][i];
  let chosen = pick[slot] && cards.includes(pick[slot]) ? pick[slot] : null;
  mode = 'play';
  return live(
    new Promise((res) => {
      const lineEl = h('p', { class: 'st-line' }),
        goB = h('button', {
          class: 'go play st-go',
          type: 'button',
          'aria-label': 'Go',
          title: 'Go',
          html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.2v15.6c0 1.2 1.3 2 2.4 1.300l12.300-7.800c1-.600 1-2 0-2.600L8.400 2.900C7.300 2.200 6 3 6 4.200Z" fill="currentColor"/></svg>',
          disabled: true,
          onclick: () => chosen && (audio.pop(), end(chosen)),
        });
      const end = (v) => {
        keys = null;
        tip(null);
        res(v);
      };
      const draw = () => {
        const p = { ...pick };
        if (chosen) p[slot] = chosen;
        else delete p[slot];
        lineEl.replaceChildren(...words(lang.line(play, at, p), { small: true, at: slot }));
        if (chosen) lineEl.querySelectorAll('.st-w').forEach((el) => el._t.from === slot && el.classList.add('st-mine'));
        goB.disabled = !chosen;
        bs.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === chosen)));
      };
      const bs = cards.map((id) =>
        h(
          'button',
          {
            class: 'st-card',
            type: 'button',
            'data-id': id,
            onclick: (e) => {
              const held = e.currentTarget.querySelector('[data-held]');
              if (held) return delete held.dataset.held;
              audio.wake();
              audio.pluck();
              chosen = id;
              draw();
              {
                const full = lang.lineClip(play, at, { ...pick, [slot]: id });
                if (full.words.every((x) => !x.gap)) voice.make(full, true).catch(() => {});
              }
            },
            ondblclick: () => end(id),
          },
          words(lang.option(play, slot, id), { quiet: true }),
        ),
      );
      keys = (e) => {
        const n = +e.key;
        if (n && bs[n - 1]) {
          bs[n - 1].click();
          return true;
        }
        if ((e.key === 'Enter' || e.key === ' ') && chosen) {
          end(chosen);
          return true;
        }
        return false;
      };
      desk.replaceChildren(
        dots(play, i, pick, jump && ((k) => end({ to: k }))),
        h('div', { class: 'st-say' }, lineEl, goB),
        h('div', { class: 'st-cards' }, bs),
        hint ? h('p', { class: 'st-note' }, hint) : '',
      );
      draw();
      desk.scrollTop = 0;
      window.__st = { at: 'choose', play, slot, cards };
    }),
  );
}
/* ---------- writing ---------- */
const KIND = lang.info.kinds || ['type', 'pop', 'build', 'trace'],
  NK = KIND.length;
async function write(play, slot, id) {
  const list = idsIn(lang.option(play, slot, id)).filter(lang.writable);
  if (!list.length) return false;
  const w = lang.word(list.sort((a, b) => base(a) - base(b))[0]);
  const mine = new Set(lang.allWords().flatMap((x) => [...x[prog.script]])),
    c = {
      script: prog.script,
      newAt: prog.letters,
      rate: T.rate > 4 ? 3 : 1,
      parts: Object.fromEntries(Object.entries(lang.pieces).filter(([ch]) => mine.has(ch))),
      means: lang.means,
      notes: lang.notes,
      strokes: lang.strokes,
      hangul: lang.hangul,
      tag: lang.info.tag[prog.script],
      count: prog.count,
      hear: (x) => ear(() => clip(x.id)),
      say: (x) => clip(x.id),
      near: (x) =>
        mix(lang.allWords().filter((y) => lang.writable(y.id) && y.id !== x.id && y.hans.length === x.hans.length))
          .slice(0, 4)
          .map((y) => y[prog.script]),
    };
  let k = 0;
  while (k < NK && !KINDS[KIND[(prog.turn + k) % NK]].can(w, c)) k++;
  const kind = KIND[(prog.turn + k) % NK];
  prog.turn = (prog.turn + k + 1) % NK;
  keep();
  mode = 'write';
  const helped = await live(
    new Promise((res) => {
      c.done = res;
      const box = h('div', { class: 'st-work' });
      desk.replaceChildren(box);
      desk.scrollTop = 0;
      window.__st = { at: 'write', kind, w, c };
      KINDS[kind](box, w, c);
    }),
  );
  learn(w.id, helped ? 0.5 : 1.5);
  return true;
}
/* ---------- the show ---------- */
async function perform(play, i, pick, { next = true } = {}) {
  const ev = PLAYS[play].events[i],
    url = lang.lineClip(play, ev.slot, pick),
    lineEl = h('p', { class: 'st-line' }, words(lang.line(play, ev.slot, pick), { small: true })),
    foot = h('div', { class: 'row mid st-foot' });
  voice.make(url, true).catch(() => {});
  mode = 'show';
  window.__st = { at: 'show', play, slot: ev.slot };
  desk.replaceChildren(
    dots(
      play,
      STEPS[play].findIndex((x) => x.slot === ev.slot),
      pick,
    ),
    h(
      'div',
      { class: 'st-say' },
      teller(play, i, () => read(url, lineEl)),
      lineEl,
    ),
    foot,
  );
  T.open(false);
  noise('whoosh');
  await sleep(420);
  T.clear(PLAYS[play].bg);
  T.open(true);
  await sleep(160);
  const act = () => live(ev.show(T, pick)),
    skip = new Promise((r) => {
      if (next) foot.append(h('button', { class: 'linkish', type: 'button', onclick: () => r() }, 'Skip'));
    });
  await live(Promise.race([skip, Promise.all([act(), T.rate > 4 ? 0 : read(url, lineEl)])]));
  if (next) {
    await live(
      new Promise((res) => {
        const again = h('button', {
            class: 'go soft pict',
            type: 'button',
            'aria-label': 'Again',
            title: 'Again',
            html: '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M32 20A12 12 0 1 1 27 10.300" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M25 2L35 11L23 16Z" fill="currentColor"/></svg>',
            onclick: () => {
              T.clear(PLAYS[play].bg);
              ev.show(T, pick);
              read(url, lineEl);
            },
          }),
          go = btn('Next', () => {
            hush();
            keys = null;
            res();
          });
        keys = (e) => (e.key === ' ' || e.key === 'Enter' ? (go.click(), true) : false);
        foot.replaceChildren(again, go);
        go.focus({ preventScroll: true });
      }),
    );
  } else await sleep(350);
  idsIn(lang.line(play, ev.slot, pick)).forEach((w) => {
    if ((prog.know[w] ?? 0) < 1.9 || known(w)) learn(w, known(w) ? 0.05 : 0.25);
  });
}
async function opening(play) {
  letter.hidden = true;
  T.open(false);
  sign.replaceChildren(h('b', { class: 'st-hz', lang: lang.info.tag[prog.script] }, plain(lang.title(play))), h('span', {}, NAMES[play]));
  sign.hidden = false;
  desk.replaceChildren(h('div', { class: 'st-hush' }, h('span', {}, puppet('turtle')), h('span', {}, puppet('crane'))));
  noise('pop');
  await live(speak(lang.sayClip('begin')));
  await sleep(700);
  sign.hidden = true;
}
function halt() {
  run++;
  keys = null;
  hush();
  tip(null);
  letter.hidden = true;
  sign.hidden = true;
  T.clear('party');
  T.open(false);
  desk.replaceChildren();
}
const stepsDone = (p) => prog.done[p] || 0,
  isOpen = (p) => prog.open || ORDER.indexOf(p) === 0 || stepsDone(ORDER[ORDER.indexOf(p) - 1]) >= 2,
  nextUp = () => {
    for (const p of ORDER) if (stepsDone(p) < 4) return [p, stepsDone(p)];
    return null;
  };
const finished = (play, step) => {
  if (stepsDone(play) === step) prog.done[play] = step + 1;
  prog.shows++;
  keep();
  count1('stories', ORDER.filter((p) => stepsDone(p) >= 4).length);
  count1('words', Object.values(prog.know).filter((v) => v >= 2).length);
};

// Free play: whatever she likes.
async function free(play) {
  halt();
  hide();
  mode = 'play';
  const pick = {},
    many = stepsDone(play) > 0,
    wr = new Set(mix([1, 2, 3, 4, 5]).slice(0, 3));
  await voiced();
  await opening(play);
  const S = STEPS[play];
  for (let k = 0; k < S.length; k++) {
    const { slot, i } = S[k];
    pick[slot] = await choose(play, k, pick, {
      cards: many ? PLAY_IDS(play, slot) : deal(play, slot, 4),
      hint:
        !prog.shows && k < 2
          ? k
            ? 'You can hear any word in the sentence. Tap it.'
            : 'Pick one. New words are yellow. Point at one, or hold it, to see what it means.'
          : null,
    });
    if (S[k + 1]?.i === i) continue;
    if (wr.has(i)) await write(play, slot, pick[slot]);
    await perform(play, i, pick);
  }
  finished(play, 0);
  prog.last = { play, pick };
  keep();
  await ending(play, pick, () => (stepsDone(play) < 4 ? request(play, stepsDone(play)) : free(play)));
}
// The voice comes down by itself, in the background, from the moment the page opens. If somebody is faster than that, they get to see how far along it is.
const voiceSoon = () => voice.load(lang).catch(() => {});
let mute = false;
async function voiced() {
  if (voice.state.ready || mute) return;
  voiceSoon();
  const bar = h('i', { style: `width:${voice.state.part * 100}%` }),
    slow = sleep(350).then(() => true),
    up = voice.load(lang, (k) => (bar.style.width = `${k * 100}%`));
  if (
    !(await live(
      Promise.race([
        slow,
        up.then(
          () => false,
          () => true,
        ),
      ]),
    ))
  )
    return;
  await live(
    new Promise((go) => {
      const wait = () =>
          desk.replaceChildren(h('p', { class: 'st-big' }, 'Auntie Crane is looking for her voice.'), h('div', { class: 'st-bar' }, bar)),
        try1 = () =>
          voice
            .load(lang, (k) => (bar.style.width = `${k * 100}%`))
            .then(go, () =>
              desk.replaceChildren(
                h('p', { class: 'st-big' }, 'She cannot find her voice. Is the internet on?'),
                h(
                  'div',
                  { class: 'row mid' },
                  first(
                    btn('Look again', () => {
                      wait();
                      try1();
                    }),
                  ),
                  btn(
                    'Go on without it',
                    () => {
                      mute = true;
                      go();
                    },
                    'go soft',
                  ),
                ),
              ),
            );
      wait();
      try1();
    }),
  );
}
async function mic() {
  halt();
  hide();
  game.classList.remove('st-front');
  mode = 'mic';
  T.open(true);
  await voiced();
  await openMic({ T, desk, lang, live, prog, keep, wordEl, words, read, ear, look: text, onKeys: (f) => (keys = f) });
}
async function whole(play, pick, only) {
  for (let i = 0; i < PLAYS[play].events.length; i++)
    if (!only || lang.slotsIn(play, PLAYS[play].events[i].slot).some((x) => only.has(x))) await perform(play, i, pick, { next: false });
}
// The end of a show: the whole story on one page.
async function ending(play, pick, on) {
  mode = 'end';
  audio.fanfare();
  const E = PLAYS[play].events,
    rows = E.map((e, i) => {
      const l = h('p', { class: 'st-line' }, words(lang.line(play, e.slot, pick), {})),
        url = lang.lineClip(play, e.slot, pick);
      return h(
        'div',
        { class: 'st-row' },
        ear(() => read(url, l)),
        l,
      );
    });
  await live(
    new Promise((res) => {
      desk.replaceChildren(
        h('div', { class: 'st-story' }, rows),
        h(
          'div',
          { class: 'row mid st-foot' },
          btn(
            'Watch it all',
            async () => {
              await whole(play, pick);
              ending(play, pick, on);
            },
            'go soft',
          ),
          first(btn('Next', res)),
        ),
      );
      desk.querySelector('[data-first]').focus({ preventScroll: true });
      desk.scrollTop = 0;
      window.__st = { at: 'end', play };
    }),
  );
  on();
}
/* ---------- requests ---------- */
// Somebody in the audience wants something. It is written down, and she has to read it.
async function request(play, r, before = {}) {
  halt();
  hide();
  mode = 'play';
  const A = ASKS[play][r - 1],
    lines = lang.asks(play, r - 1);
  if (!A) return title();
  let pick = { ...before },
    tries = 0,
    redo = null,
    marks = null;
  const note = (verdict, aloud) => {
    const face = h('span', { class: 'st-face' });
    face.append(creature(A.from));
    letter.replaceChildren(
      h(
        'div',
        { class: 'st-note1' + (A.boss ? ' st-boss' : '') },
        face,
        h(
          'div',
          {},
          h('b', { class: 'st-from' }, WHO[A.from], A.boss ? h('i', {}, BOSS[play]) : null),
          lines.map((l, i) =>
            h(
              'p',
              { class: `st-line ${verdict ? (verdict[i] === undefined ? '' : verdict[i] ? 'st-ok' : 'st-bad') : ''}` },
              aloud
                ? ear(() => {
                    const el = letter.querySelectorAll('.st-line')[i];
                    read(lang.askClip(play, r - 1, i), el);
                  })
                : null,
              words(l, {}),
            ),
          ),
        ),
      ),
    );
    letter.hidden = false;
    return face;
  };
  await voiced();
  note();
  noise('pop');
  if (A.boss) noise('boom');
  const order = STEPS[play].map((e) => e.slot),
    wr = Math.floor(Math.random() * 5) + 1;
  const boards = Object.fromEntries(order.map((s) => [s, PLAY_IDS(play, s)]));
  while (true) {
    let i = 0;
    const todo = redo ? order.filter((s) => redo.has(s)) : order;
    while (i < todo.length) {
      note(marks, tries > 0);
      const slot = todo[i],
        at = order.indexOf(slot),
        v = await choose(play, at, pick, { cards: boards[slot], jump: (k) => k, hint: null });
      if (typeof v === 'object') {
        const k = todo.indexOf(order[v.to]);
        if (k >= 0) i = k;
        else {
          const w = await choose(play, v.to, pick, { cards: boards[order[v.to]], jump: (k) => k });
          if (typeof w === 'string') {
            pick[order[v.to]] = w;
            (redo ||= new Set()).add(order[v.to]);
          }
        }
        continue;
      }
      pick[slot] = v;
      if (!redo && at === wr) await write(play, slot, v);
      i++;
    }
    letter.hidden = true;
    await whole(play, pick, redo && tries ? new Set([...redo]) : null);
    // What did they think?
    mode = 'end';
    const ok = A.want.map((w) => w.ok(pick)),
      out = [];
    note(out, tries > 0);
    T.open(false);
    desk.replaceChildren(h('div', { class: 'st-hush' }, h('span', {}, puppet('turtle')), h('span', {}, puppet('crane'))));
    for (let k = 0; k < ok.length; k++) {
      await sleep(650);
      const p = letter.querySelectorAll('.st-line')[k];
      p.classList.add(ok[k] ? 'st-ok' : 'st-bad');
      if (ok[k]) audio.pluck();
      else {
        noise('sad');
      }
    }
    await sleep(500);
    ok.forEach((good, k) => {
      if (good) idsIn(lines[k]).forEach((w) => learn(w, tries ? 0.3 : 0.7));
      else idsIn(lines[k]).forEach((w) => learn(w, -0.3));
    });
    if (ok.every(Boolean)) {
      finished(play, r);
      prog.last = { play, pick };
      keep();
      letter.querySelector('.st-face').classList.add('st-joy');
      audio.fanfare();
      speak(lang.sayClip('good'));
      const more = nextUp();
      await live(
        new Promise((res) => {
          desk.replaceChildren(
            h(
              'p',
              { class: 'st-big' },
              A.boss
                ? {
                    cake: 'She laughed! There was a snort in it, too.',
                    loo: 'Officer Snip is wiping his eyes. The theater stays open.',
                    lava: 'Tomorrow the newspaper will say: "Butt. Brilliant."',
                    hunt: 'She laughed so hard that a little toot came out. Nobody say anything.',
                  }[play]
                : ['Exactly what they wanted!', 'They want to see it again.', 'Loud clapping, and one burp.'][prog.shows % 3],
            ),
            h(
              'div',
              { class: 'row mid st-foot' },
              btn(
                'Watch it again',
                async () => {
                  letter.hidden = true;
                  await whole(play, pick);
                  note(ok);
                  desk.replaceChildren(h('div', { class: 'row mid st-foot' }, first(btn('Next', res))));
                },
                'go soft',
              ),
              first(btn('Next', res)),
            ),
          );
          desk.querySelector('[data-first]').focus({ preventScroll: true });
          window.__st = { at: 'won', play, r };
        }),
      );
      letter.hidden = true;
      return more ? (more[1] ? request(...more) : free(more[0])) : theEnd();
    }
    tries++;
    marks = ok;
    redo = new Set(A.want.filter((_, k) => !ok[k]).flatMap((w) => w.need));
    note(marks, true);
    await live(
      new Promise((res) => {
        const face2 = letter.querySelector('.st-face');
        face2.classList.add('st-grump');
        desk.replaceChildren(
          h('p', { class: 'st-big' }, 'That is not what they asked for.'),
          h('p', {}, 'Read the red line again. You can listen to it now.'),
          h('div', { class: 'row mid st-foot' }, first(btn('Fix it', res))),
        );
        desk.querySelector('[data-first]').focus({ preventScroll: true });
        window.__st = { at: 'miss', play, r };
      }),
    );
  }
}
function theEnd() {
  halt();
  T.open(true);
  T.clear('party');
  [
    ['crane', 160, 240],
    ['king', 330, 220],
    ['poop', 500, 150],
    ['elephant', 660, 210],
    ['turtle', 850, 180],
  ].forEach(([n, x, H], i) => {
    const a = T.put(n, { x, h: H, stick: true, flip: x > 500 ? -1 : 1 });
    setTimeout(() => a.hop(30, 30 + i * 6, 320), i * 120);
  });
  audio.fanfare();
  desk.replaceChildren(
    h('p', { class: 'st-big' }, 'Everybody laughed. The whole theater smells terrible.'),
    h('p', {}, 'All four stories are yours now, with every word in them. Make them worse.'),
    h('div', { class: 'row mid st-foot' }, first(btn('Choose a story', shelf))),
  );
  mode = 'end';
}

/* ---------- start screen and menus ---------- */
const go = (play, step) => (step ? request(play, step) : free(play)),
  start = async () => {
    if (!prog.aud) return tryout();
    const n = nextUp();
    return n ? go(...n) : shelf();
  };
async function tryout() {
  halt();
  hide();
  mode = 'play';
  await voiced();
  const a = await audition({ T, desk, lang, live, text, ear, words });
  prog.aud = { ears: a.ears, heard: a.heard, lv: a.lv, typed: a.typed, day: new Date().toISOString().slice(0, 10) };
  prog.lv = a.lv;
  prog.gloss = a.ears + a.heard < 5;
  prog.letters = !a.typed;
  keep();
  const n = nextUp();
  return n ? go(...n) : title();
}
function title() {
  halt();
  mode = 'title';
  T.open(true);
  T.clear('party');
  const p = T.put('pig', { x: 700, h: 170, stick: true, flip: -1 });
  T.put('toilet', { x: 870, h: 190 });
  (async () => {
    const r = run;
    while (r === run && mode === 'title') {
      await T.wait(1700);
      await p.hop(2, 40);
      await T.wait(900);
      await T.puff(...p.seat, 'fart', 3, { dir: 0 });
    }
  })();
  const on = !!prog.aud;
  game.classList.add('st-front');
  show(
    [
      h('h1', { class: 'wordmark quest' }, h('span', {}, 'The Silly'), h('span', {}, 'Story Theater')),
      h(
        'div',
        { class: 'row starts' },
        playBtn(() => {
          game.classList.remove('st-front');
          start();
        }),
        on || prog.open ? chaptersBtn(shelf) : null,
      ),
      ...corners(
        home,
        () => settings(title),
        () => looks(),
      ),
    ],
    { cls: 'title st-title', esc: home },
  );
}
function looks() {
  show(maker({ heading: 'My mermaid', needName: true, done: title, back: title }), { esc: title });
}
function shelf() {
  if (mode !== 'title') halt();
  mode = 'title';
  game.classList.add('st-front');
  const back = title,
    up = nextUp(),
    face = (who, i, play) => {
      const has = stepsDone(play),
        ok = isOpen(play) && (prog.open || has > i || has === i);
      const b = h('button', {
        class: `st-cust${has > i ? ' won' : ''}${i === 3 ? ' boss' : ''}`,
        type: 'button',
        disabled: !ok,
        'aria-label': `${WHO[who]}'s request`,
        title: WHO[who],
        onclick: () => {
          game.classList.remove('st-front');
          request(play, i);
        },
      });
      b.append(creature(who));
      return b;
    };
  show(
    [
      panel(
        'wide st-shelf',
        h(
          'ul',
          {},
          ORDER.map((p) =>
            h(
              'li',
              { class: isOpen(p) ? '' : 'shut' },
              h('span', { class: 'st-pic1' }, puppet(FACE[p])),
              h('div', {}, h('b', { class: 'st-hz', lang: lang.info.tag[prog.script] }, plain(lang.title(p))), h('span', {}, NAMES[p])),
              h(
                'div',
                { class: 'row' },
                h('button', {
                  class: 'go st-go',
                  type: 'button',
                  disabled: !isOpen(p),
                  'aria-label': 'Play',
                  title: 'Make your own',
                  'data-first': up && up[0] === p ? '1' : null,
                  html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.2v15.6c0 1.2 1.3 2 2.4 1.300l12.300-7.800c1-.600 1-2 0-2.600L8.400 2.900C7.300 2.200 6 3 6 4.200Z" fill="currentColor"/></svg>',
                  onclick: () => {
                    game.classList.remove('st-front');
                    free(p);
                  },
                }),
                ASKS[p].map((a, i) => face(a.from, i + 1, p)),
              ),
            ),
          ),
          lang.more
            ? h(
                'li',
                {},
                h('span', { class: 'st-pic1' }, puppet('mic')),
                h(
                  'div',
                  {},
                  h('b', { class: 'st-hz', lang: lang.info.tag[prog.script] }, lang.micTitle[prog.script]),
                  h('span', {}, 'Say Anything'),
                ),
                h(
                  'div',
                  { class: 'row' },
                  h('button', {
                    class: 'go st-go',
                    type: 'button',
                    'aria-label': 'Say anything',
                    title: 'Write your own',
                    html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.2v15.6c0 1.2 1.3 2 2.4 1.300l12.300-7.800c1-.600 1-2 0-2.600L8.400 2.900C7.300 2.200 6 3 6 4.200Z" fill="currentColor"/></svg>',
                    onclick: mic,
                  }),
                ),
              )
            : null,
        ),
        h(
          'div',
          { class: 'row' },
          btn('My words', () => list(shelf), 'go soft'),
          prog.last
            ? btn(
                'Last show',
                async () => {
                  game.classList.remove('st-front');
                  halt();
                  hide();
                  await whole(prog.last.play, prog.last.pick);
                  ending(prog.last.play, prog.last.pick, shelf);
                },
                'go soft',
              )
            : null,
          btn('Back', back, 'linkish'),
        ),
      ),
      ...corners(home, () => settings(shelf)),
    ],
    { esc: back },
  );
}
// Every word she has met, the new ones first.
function list(back) {
  const met = lang
    .allWords()
    .filter((w) => prog.know[w.id] !== undefined)
    .sort((a, b) => base(a.id) - base(b.id));
  show(
    [
      panel(
        'wide',
        h('h1', {}, 'My words'),
        h('p', {}, met.length ? 'Yellow ones are still new. Tap one to hear it.' : 'Words from your stories will be kept here.'),
        h(
          'div',
          { class: 'st-words' },
          met.map((w) => wordEl(w.id)),
        ),
        h('div', { class: 'row', style: 'margin-top:18px' }, first(btn('Back', back))),
      ),
    ],
    { esc: back },
  );
}
const choice = (list1, get, set) => {
  const bs = list1.map(([v, t]) =>
      h(
        'button',
        {
          class: 'pill',
          type: 'button',
          onclick: () => {
            set(v);
            keep();
            draw();
          },
        },
        t,
      ),
    ),
    draw = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', String(get() === list1[i][0])));
  draw();
  return h('div', { class: 'row' }, bs);
};
function settings(back) {
  show(
    [
      panel(
        '',
        h('h1', {}, 'Settings'),
        h('h2', {}, 'Language'),
        choice(TONGUES, tongue, (v) => {
          if (v === tongue()) return;
          setTongue(v);
          location.reload();
        }),
        ...(lang.info.scripts.length > 1
          ? [
              h('h2', {}, 'Characters'),
              choice(
                lang.info.scripts,
                () => prog.script,
                (v) => (prog.script = v),
              ),
            ]
          : []),
        h('h2', {}, `Small ${lang.info.spell} above words`),
        choice(
          [
            ['new', 'New words'],
            ['all', 'All words'],
            ['off', 'Never'],
          ],
          () => prog.small,
          (v) => (prog.small = v),
        ),
        sounds(),
        h(
          'div',
          { class: 'row', style: 'margin-top:20px' },
          first(btn('Done', back)),
          btn('For parents', () => parents(() => settings(back)), 'linkish'),
        ),
      ),
    ],
    { esc: back },
  );
}
function parents(back) {
  const a = prog.aud,
    met = Object.keys(prog.know),
    nk = met.filter(known).length,
    LV = [
      'a few characters, or none yet',
      'very common characters',
      'characters from the first two years',
      'many everyday characters',
      'nearly everything in these stories',
    ];
  const sure = (t, fn) => {
    const b = btn(
      t,
      () => {
        if (b.dataset.sure) return fn();
        b.dataset.sure = '1';
        b.textContent = 'Really? Press again';
      },
      'go soft',
    );
    return b;
  };
  show(
    [
      panel(
        '',
        h('h1', {}, 'For parents'),
        h(
          'p',
          {},
          `${lang.info.name} reading, ${lang.info.id === 'zh' ? 'for a child who already understands it by ear' : 'from the very first letters. Every word can be heard, and every new one says what it means'}. She picks words for a story, the puppets do whatever the sentence says, and then the audience asks for things in writing. The writing has to be understood to get it right.`,
        ),
        a
          ? h(
              'p',
              {},
              `The audition on ${a.day}: understood ${a.ears} of 4 sentences and ${a.heard} of 4 words by ear, could read ${lang.info.spaced ? LV[a.lv].replace('characters', 'words').replace('characters', 'words') : LV[a.lv]}${lang.audition.type ? `, and ${a.typed ? 'could' : 'could not yet'} type with ${lang.info.spell}` : ''}.`,
            )
          : null,
        h('p', {}, met.length ? `Words met so far: ${met.length}. She seems sure of ${nk}.` : 'No words yet.'),
        h(
          'p',
          {},
          'New words are yellow and show what they mean. A word counts as known after she has used it, written it or understood it a few times. Clicking a known word for its meaning makes it a little less known again.',
        ),
        h(
          'p',
          {},
          `The storytellers are a computer voice. It comes down once (about ${lang.info.id === 'zh' ? 47 : 160} MB) and then speaks on this device. Nothing she writes is sent anywhere. If it says something wrong, please tell us.`,
        ),
        h(
          'div',
          { class: 'row' },
          a
            ? btn(
                'Audition again',
                () => {
                  game.classList.remove('st-front');
                  tryout();
                },
                'go soft',
              )
            : null,
          btn(
            'Open every story',
            () => {
              prog.open = true;
              keep();
              toast('All open.');
            },
            'go soft',
          ),
          sure('Start over', () => {
            prog = fresh();
            keep();
            title();
          }),
        ),
        h('div', { class: 'row', style: 'margin-top:18px' }, first(btn('Back', back))),
      ),
    ],
    { esc: back },
  );
}
function pause() {
  if (mode === 'title' || !ov.hidden) return;
  hush();
  T.live.forEach((x) => x.pause());
  const on = () => {
    T.live.forEach((x) => x.play());
    hide();
  };
  show(
    [
      panel('small', h('h1', {}, 'Paused'), h('div', { class: 'menu' }, playBtn(on), chaptersBtn(shelf))),
      ...corners(home, () =>
        settings(() => {
          hide();
          pause();
        }),
      ),
    ],
    { esc: on },
  );
}
$('#menuBtn').onclick = pause;
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!ov.hidden) onEsc?.();
    else pause();
    return;
  }
  if (!ov.hidden || e.repeat || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return;
  if (keys?.(e)) e.preventDefault();
});
T.fit();
title();
voiceSoon();
export const peek = (window.__peek = {
  mic,
  T,
  get prog() {
    return prog;
  },
  set(o) {
    Object.assign(prog, o);
    keep();
  },
  free,
  request,
  tryout,
  title,
  shelf,
  lang,
  ASKS,
});
