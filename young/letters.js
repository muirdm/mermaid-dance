// First reading and writing: what words start with, what rhymes, letters to trace, and little words to build and to read.
import { spot } from '../js/spot.js';
import { youngGame, h, tell, img, mix, some, int, sleep, call, audio, tick } from './kit.js';
import { save } from '../js/store.js';
// A word, and what is in its picture. Whatever is not in PIC is simply called the same.
const PIC = { hen: 'chicken', crab: 'racer', whale: 'bertha' },
  of = (w) => PIC[w] || w,
  article = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w;
export const START = {
  b: 'ball bed bird book bun balloon banana',
  c: 'cat cow cake car cloud',
  d: 'dog duck dragon doctor',
  e: 'egg elephant',
  f: 'fish frog foot flower',
  g: 'grandma grass',
  h: 'hat hen horse hand heart',
  j: 'jellyfish',
  k: 'king',
  l: 'lobster lollipop lips',
  m: 'moon monkey man mermaid',
  n: 'noodles note',
  o: 'octopus',
  p: 'pig panda pizza pirate',
  r: 'robot rabbit rocket rain',
  s: 'sun sock star spider',
  t: 'tree turtle train',
  u: 'umbrella',
  v: 'volcano',
  w: 'whale',
};
for (const k in START) START[k] = START[k].split(' ');
const FIRST = 'bcdfhmprst'.split(''),
  ALL = Object.keys(START),
  AZ = 'abcdefghijklmnopqrstuvwxyz'.split(''),
  CLASH = [
    ['c', 'k', 'q'],
    ['g', 'j'],
    ['u', 'w', 'o'],
    ['i', 'e'],
  ],
  apart = (a, b) => a !== b && !CLASH.some((l) => l.includes(a) && l.includes(b)),
  TWINS = {
    b: 'd',
    d: 'b',
    p: 'q',
    q: 'p',
    n: 'm',
    m: 'n',
    u: 'n',
    i: 'j',
    l: 'i',
    t: 'f',
    f: 't',
    v: 'w',
    w: 'v',
    e: 'c',
    c: 'e',
    h: 'n',
  };
export const RHYME = [
  'cat hat',
  'bun sun',
  'car star',
  'bed bread',
  'tree tea sea',
  'rain train plane',
  'moon balloon',
  'dog frog',
  'ear tear',
].map((l) => l.split(' '));
export const WORDS = [
  'cat dog pig hat sun bed egg bun cow man car tea sea ear hen',
  'cat dog pig hat sun bed egg bun cow man car tea sea ear hen',
  'fish duck frog star moon tree ball king bird cake rain hand foot book crab sock',
  'train plane horse sheep shark whale bread heart cloud robot panda pizza money',
].map((l) => l.split(' '));
export const SWAP = [
  ['cat', 'hat', 0],
  ['hat', 'cat', 0],
  ['bun', 'sun', 0],
  ['sun', 'bun', 0],
  ['cat', 'car', 2],
  ['car', 'cat', 2],
  ['ear', 'tear', 0],
  ['rain', 'train', 0],
  ['tea', 'tear', 3],
];
export const CLAPS = {
  pig: 1,
  cat: 1,
  moon: 1,
  king: 1,
  robot: 2,
  turtle: 2,
  rabbit: 2,
  monkey: 2,
  pirate: 2,
  pizza: 2,
  princess: 2,
  mermaid: 2,
  dragon: 2,
  banana: 3,
  umbrella: 3,
  elephant: 3,
  octopus: 3,
  volcano: 3,
  dino: 3,
  melon: 4,
};
const SIGHT = [
  'the',
  'is',
  'and',
  'me',
  'you',
  'go',
  'up',
  'in',
  'on',
  'my',
  'we',
  'see',
  'no',
  'yes',
  'mom',
  'dad',
  'can',
  'big',
  'look',
  'love',
];
const letter = (t, cls = '') => h('span', { class: 'yg-abc ' + cls }, t),
  saying = (l) => `The letter ${l.toUpperCase()}.`,
  isL = (l) => `${l.toUpperCase()}`;
const tiles = (w, cls = '') =>
  h(
    'div',
    { class: 'yg-word ' + cls },
    w.split('').map((l) => h('span', { class: 'yg-gap' }, h('b', {}, l))),
  );
const others = (l, n, from = ALL) => mix(from.filter((q) => apart(q, l))).slice(0, n),
  pool = (lv) => (lv === 1 ? FIRST : ALL),
  wordOf = (l) => some(START[l]);
// Tap the letters in the right order, until the word is there.
function spell(c, w, { shown = false, extra = 0 } = {}) {
  const L = w.split(''),
    T = tiles(w, shown ? 'ghost' : 'blank'),
    G = [...T.children],
    bank = mix([...L, ...mix(AZ.filter((q) => !L.includes(q))).slice(0, extra)]),
    keys = bank.map((l) => h('button', { type: 'button', class: 'yg-key', 'aria-label': l }, l));
  if (L.length > 1 && bank.length === L.length && bank.join('') === w) keys.reverse();
  let i = 0;
  G[0].classList.add('now');
  c.row.className = 'yg-row keys1';
  c.row.replaceChildren(...keys);
  return {
    T,
    done: new Promise((res) =>
      keys.forEach(
        (b) =>
          (b.onclick = () => {
            audio.wake();
            if (b.classList.contains('used') || i >= L.length) return;
            const l = b.getAttribute('aria-label');
            if (l !== L[i]) {
              c.oops();
              return void c.talk(`${isL(l)}. Not yet. ${c.miss > 1 ? `Look for ${isL(L[i])}.` : ''}`);
            }
            b.classList.add('used');
            audio.pop();
            G[i].classList.add('got');
            G[i].classList.remove('now');
            i++;
            G[i]?.classList.add('now');
            const t = tell(isL(l));
            if (i === L.length) t.then(res);
          }),
      ),
    ),
  };
}
/* ---------- letters to trace ---------- */
// Every letter is one line or a few, in the order in which they are written. A square of 100, with room above and below.
const O = 'M74 62A26 26 0 1 0 74 88';
export const LINES = {
  a: [O, 'M76 50V100'],
  b: ['M26 8V100', 'M26 62A26 26 0 1 1 26 88'],
  c: [O],
  d: [O, 'M76 8V100'],
  e: ['M25 74H76A26 26 0 1 0 70 92'],
  f: ['M70 20A15 15 0 0 0 42 26V100', 'M26 52H62'],
  g: [O, 'M76 50V112A24 22 0 0 1 30 120'],
  h: ['M28 8V100', 'M28 72A23 22 0 0 1 74 72V100'],
  i: ['M50 50V100', 'M50 26V27'],
  j: ['M58 50V112A19 19 0 0 1 24 120', 'M58 26V27'],
  k: ['M30 8V100', 'M70 50L31 79', 'M44 69L74 100'],
  l: ['M50 8V100'],
  m: ['M16 50V100', 'M16 68A17 18 0 0 1 50 68V100', 'M50 68A17 18 0 0 1 84 68V100'],
  n: ['M28 50V100', 'M28 72A23 22 0 0 1 74 72V100'],
  o: ['M52 49A26 26 0 1 0 54 49.200'],
  p: ['M26 50V136', 'M26 62A26 26 0 1 1 26 88'],
  q: [O, 'M76 50V136'],
  r: ['M34 50V100', 'M34 72A22 22 0 0 1 70 56'],
  s: ['M71 58C64 47 32 46 31 61C30 76 72 73 71 88C70 104 36 103 28 91'],
  t: ['M46 22V84A14 14 0 0 0 72 94', 'M28 50H68'],
  u: ['M27 50V77A23 23 0 0 0 73 77', 'M74 50V100'],
  v: ['M24 50L50 100L76 50'],
  w: ['M12 50L31 100L50 54L69 100L88 50'],
  x: ['M26 50L74 100', 'M74 50L26 100'],
  y: ['M26 50L51 99', 'M77 50L38 136'],
  z: ['M28 50H73L27 100H75'],
};
function traced(l, onpart) {
  const NS = 'http://www.w3.org/2000/svg',
    S = document.createElementNS(NS, 'svg'),
    mk = (d, cls) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d);
      p.setAttribute('class', cls);
      S.append(p);
      return p;
    };
  S.setAttribute('viewBox', '-6 -6 112 156');
  S.setAttribute('class', 'yg-trace');
  S.innerHTML = '<path d="M-6 50H106M-6 100H106" class="rule1"/>';
  const base = LINES[l].map((d) => mk(d, 'under')),
    ink = LINES[l].map((d) => mk(d, 'ink')),
    dot = document.createElementNS(NS, 'g');
  dot.innerHTML = '<circle r="10"/><path d="M-3 -5L5 0L-3 5Z"/>';
  dot.setAttribute('class', 'lead1');
  S.append(dot);
  let k = 0,
    at = 0,
    on = false;
  const len = base.map((p) => p.getTotalLength()),
    put = () => {
      if (k >= base.length) {
        dot.remove();
        return;
      }
      const p = base[k].getPointAtLength(at),
        q = base[k].getPointAtLength(Math.min(len[k], at + 3)),
        a = len[k] < 4 ? 0 : (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      dot.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${a})`);
      ink.forEach((p2, i) => {
        p2.style.strokeDasharray = `${i < k ? 999 : i > k ? 0 : at} 999`;
        p2.style.visibility = i > k || (i === k && !at) ? 'hidden' : '';
      });
    };
  const here = (e) => {
      const [x, y] = spot(S, e.clientX, e.clientY);
      return { x, y };
    },
    near = (p, a) => {
      const q = base[k].getPointAtLength(a);
      return Math.hypot(p.x - q.x, p.y - q.y);
    };
  return {
    S,
    k: () => k,
    done: new Promise((res) => {
      const step = (e) => {
        if (!on || k >= base.length) return;
        const p = here(e);
        let moved = false;
        for (let a = Math.min(len[k], at + 24); a > at; a -= 2)
          if (near(p, a) < 17) {
            at = a;
            moved = true;
            break;
          }
        if (len[k] < 4 && near(p, 0) < 20) {
          at = len[k];
          moved = true;
        }
        if (moved) {
          if (at >= len[k] - 5) {
            k++;
            at = 0;
            on = k < base.length && near(p, 0) < 20;
            audio.pop();
            onpart?.(k);
            if (k >= base.length) {
              put();
              return res();
            }
          }
          put();
        }
      };
      S.onpointerdown = (e) => {
        audio.wake();
        if (k >= base.length) return;
        try {
          S.setPointerCapture(e.pointerId);
        } catch {
          /* fine */
        }
        if (near(here(e), at) < 26) {
          on = true;
          step(e);
        } else {
          dot.classList.remove('here1');
          void dot.getBBox();
          dot.classList.add('here1');
        }
      };
      S.onpointermove = step;
      S.onpointerup = S.onpointercancel = () => (on = false);
      put();
    }),
  };
}

export const KINDS = {
  // What does it start with?
  first: {
    async play(c) {
      const l = some(pool(c.lv)),
        w = wordOf(l),
        o =
          c.lv > 2 && TWINS[l] && START[l]
            ? [
                TWINS[l],
                ...others(
                  l,
                  2,
                  AZ.filter((q) => q !== TWINS[l]),
                ),
              ]
            : others(l, c.lv > 1 ? 3 : 2, pool(c.lv));
      c.mat.replaceChildren(h('div', { class: 'yg-show' }, img(of(w))));
      c.ask(`${w[0].toUpperCase() + w.slice(1)}. What letter does ${w} start with?`);
      await c.cards(
        mix([l, ...o]).map((q) => ({ say: saying(q), l: q, ok: q === l, node: letter(q) })),
        {
          wrong: (x) =>
            START[x.l]
              ? `That is ${isL(x.l)}, like in ${START[x.l][0]}. We need one for ${w}.`
              : `That is ${isL(x.l)}. We need one for ${w}.`,
        },
      );
      c.mat.append(tiles(w, 'lit'));
      await c.talk(`${isL(l)}, ${w}!`);
    },
  },
  // And the other way around.
  which: {
    async play(c) {
      const l = some(pool(c.lv)),
        w = wordOf(l),
        o = others(l, c.lv > 1 ? 3 : 2, pool(c.lv)).map(wordOf);
      c.mat.replaceChildren(letter(l, 'big1'));
      c.ask(`This is ${isL(l)}. Which one starts with ${isL(l)}?`);
      await c.cards(
        mix([w, ...o]).map((q) => ({ say: q, ok: q === w, pic: of(q), w: q })),
        { wrong: (x) => `${x.w} starts with ${isL(x.w[0])}.` },
      );
      await c.talk(`Yes! ${w} starts with ${isL(l)}.`);
    },
  },
  // Big letters and small letters belong together.
  pairs: {
    host: ['duck', 'elephant', 'cat'],
    async play(c) {
      c.mat.classList.add('tall');
      const L = mix(c.lv === 1 ? 'cosmpkt'.split('') : c.lv === 2 ? 'abdefhnr'.split('') : 'abdeghqrnt'.split('')).slice(
          0,
          c.lv > 1 ? 4 : 3,
        ),
        card = (l, up) =>
          h(
            'button',
            { type: 'button', class: 'yg-key pair1', 'data-l': l, 'aria-label': `${up ? 'big' : 'small'} ${l}` },
            up ? l.toUpperCase() : l,
          ),
        A = mix(L).map((l) => card(l, true)),
        B = mix(L).map((l) => card(l, false));
      c.mat.replaceChildren(h('div', { class: 'yg-twolines' }, h('div', { class: 'yg-line1' }, A), h('div', { class: 'yg-line1' }, B)));
      c.ask('Every big letter has a little one. Find the pairs!');
      let up = null,
        k = 0;
      await new Promise((res) =>
        [...A, ...B].forEach(
          (b) =>
            (b.onclick = () => {
              audio.wake();
              if (b.classList.contains('got')) return;
              const top = A.includes(b);
              if (!up || A.includes(up) === top) {
                up?.classList.remove('up');
                up = b;
                b.classList.add('up');
                audio.pluck();
                return void tell(isL(b.dataset.l));
              }
              if (up.dataset.l === b.dataset.l) {
                for (const q of [up, b]) {
                  q.classList.remove('up');
                  q.classList.add('got');
                }
                up = null;
                audio.done();
                const t = tell(`${top ? 'Little' : 'Big'} ${isL(b.dataset.l)}!`);
                if (++k === L.length) t.then(res);
              } else {
                c.oops();
                c.talk(`That is ${isL(b.dataset.l)}. We need ${isL(up.dataset.l)}.`);
              }
            }),
        ),
      );
      c.yes();
      await c.talk('All together again!');
    },
  },
  // With a finger.
  trace: {
    host: 'me',
    async play(c) {
      c.mat.classList.add('tall');
      const l = some(c.lv === 1 ? 'lioctvxu'.split('') : c.lv === 2 ? 'abdhnmpr'.split('') : AZ),
        w = START[l] ? wordOf(l) : null,
        t = traced(l);
      c.mat.replaceChildren(t.S, w ? h('div', { class: 'yg-show small1' }, img(of(w))) : '');
      c.ask(`Let's write ${isL(l)}. Put your finger on the dot, and follow the line.`);
      await t.done;
      if (!c.live()) return false;
      c.yes();
      t.S.classList.add('glow1');
      await c.talk(w ? `${isL(l)}! ${isL(l)} is for ${w}.` : `That is a beautiful ${isL(l)}!`);
    },
  },
  // Pop all of one kind. Later they are whole words.
  bubbles: {
    host: ['puck', 'goldie', 'gill'],
    async play(c) {
      c.mat.classList.add('tall');
      const words = c.lv > 2 || (c.lv > 1 && Math.random() < 0.5),
        it = words ? some(SIGHT) : some(c.lv > 1 ? AZ : FIRST),
        k = int(3, 4),
        rest = words ? mix(SIGHT.filter((q) => q !== it)) : [TWINS[it], ...mix(AZ)].filter((q) => q && q !== it),
        L = mix([...Array(k).fill(it), ...rest.slice(0, 8 - k)]),
        sky = h('div', { class: 'yg-sky' + (words ? ' words1' : '') }),
        up = !words && c.lv > 1;
      c.mat.replaceChildren(sky);
      L.forEach((t, i) => {
        const b = h(
          'button',
          { type: 'button', class: 'yg-bub', 'aria-label': t },
          h('b', {}, up && t === it && i % 2 ? t.toUpperCase() : t),
        );
        b.style.setProperty('--x', `${3 + (i % 4) * 23.5 + int(-1, 2)}%`);
        b.style.setProperty('--y', `${i < 4 ? int(2, 9) : int(52, 58)}%`);
        b.style.animationDelay = `${-i * 0.7}s`;
        sky.append(b);
      });
      c.ask(
        words ? `Pop every bubble that says ${it}.` : `Pop every ${isL(it)}.`,
        words ? `Pop every bubble that says: ${it}.` : `Pop every letter ${isL(it)}.`,
      );
      let n = 0;
      await new Promise((res) =>
        [...sky.children].forEach(
          (b) =>
            (b.onclick = () => {
              audio.wake();
              if (b.classList.contains('pop')) return;
              const t = b.getAttribute('aria-label');
              if (t !== it) {
                c.oops();
                return void c.talk(words ? `That says: ${t}.` : `That is ${isL(t)}.`);
              }
              b.classList.add('pop');
              audio.pop();
              const s = tell(words ? it : isL(it));
              if (++n === k) s.then(res);
            }),
        ),
      );
      c.yes();
      await c.talk('Pop, pop, pop!');
    },
  },
  rhyme: {
    host: ['frog', 'crane', 'queen'],
    async play(c) {
      const g = some(RHYME),
        [a, b] = mix(g),
        o = mix(RHYME.filter((q) => q !== g).flat())
          .filter((w, i, l) => l.findIndex((v) => RHYME.find((r) => r.includes(v)) === RHYME.find((r) => r.includes(w))) === i)
          .slice(0, c.lv > 1 ? 3 : 2);
      c.mat.replaceChildren(h('div', { class: 'yg-show' }, img(of(a))));
      c.ask(`${a[0].toUpperCase() + a.slice(1)}. What sounds like ${a}?`);
      await c.cards(
        mix([b, ...o]).map((q) => ({ say: q, ok: q === b, pic: of(q), w: q })),
        { wrong: (x) => `${a}, ${x.w}. No, those do not rhyme.` },
      );
      await c.talk(`${a}, ${b}! They rhyme.`);
    },
  },
  claps: {
    host: ['jelly', 'baby', 'monkey'],
    async play(c) {
      const w = some(Object.keys(CLAPS).filter((k) => c.lv > 1 || CLAPS[k] < 4)),
        n = CLAPS[w],
        name = call(w);
      c.mat.replaceChildren(h('div', { class: 'yg-show' }, img(w)));
      c.ask(`Say it, and clap along: ${name}! How many claps?`);
      await c.cards(
        [1, 2, 3, ...(c.lv > 1 ? [4] : [])].map((q) => ({
          say: `${q}`,
          q,
          ok: q === n,
          cls: 'num',
          node: h(
            'span',
            { class: 'yg-hands' },
            Array.from({ length: q }, () => img('hand')),
          ),
        })),
        { wrong: () => `Say it slowly, and clap: ${name}.` },
      );
      await c.talk(`${name}! ${n} ${n === 1 ? 'clap' : 'claps'}.`);
    },
  },
  // The letters are all there. They only have to get in line.
  build: {
    async play(c) {
      const w = some(WORDS[c.lv - 1]),
        s = spell(c, w, { shown: c.lv === 1, extra: Math.max(0, c.lv - 1) });
      c.mat.replaceChildren(h('div', { class: 'yg-show' }, img(of(w))), s.T);
      c.ask(c.lv === 1 ? `This says ${w}. Put the letters on it, one after the other.` : `Can you build the word ${w}?`);
      await s.done;
      c.yes();
      s.T.classList.add('lit');
      await c.talk(`${w.split('').map(isL).join(', ')}. ${w}!`);
    },
  },
  // One letter has fallen off.
  gap: {
    host: ['crab', 'snip', 'pirate'],
    async play(c) {
      const w = some(WORDS[Math.min(2, c.lv - 1)]),
        i = c.lv === 1 ? 0 : some(c.lv === 2 ? [0, w.length - 1] : w.split('').map((_, k) => k)),
        T = tiles(w, 'lit');
      T.children[i].className = 'yg-gap now lost1';
      c.mat.replaceChildren(h('div', { class: 'yg-show' }, img(of(w))), T);
      c.ask(`This should say ${w}, but one letter fell off. Which one?`);
      await c.cards(
        mix([
          w[i],
          ...others(w[i], c.lv > 1 ? 3 : 2, c.lv > 1 ? AZ.filter((q) => !w.includes(q)) : FIRST.filter((q) => !w.includes(q))),
        ]).map((q) => ({ say: isL(q), l: q, ok: q === w[i], node: letter(q) })),
        { wrong: (x) => `${isL(x.l)}? Listen again: ${w}.` },
      );
      T.children[i].className = 'yg-gap got';
      await c.talk(`${w}! Good as new.`);
    },
  },
  // Here is a word. Nobody says it for her until she has found out.
  read: {
    host: ['bookworm', 'teacher', 'otto'],
    async play(c) {
      const set = WORDS[c.lv - 1],
        w = some(set),
        near = mix(set.filter((q) => q !== w))
          .sort((a, b) => (b[0] === w[0]) - (a[0] === w[0]))
          .slice(0, c.lv > 1 ? 3 : 2),
        T = tiles(w, 'big1 lit');
      [...T.children].forEach(
        (g, i) =>
          (g.onclick = () => {
            audio.wake();
            g.classList.remove('hop');
            void g.offsetWidth;
            g.classList.add('hop');
            tell(isL(w[i]));
          }),
      );
      c.mat.replaceChildren(T);
      c.ask('What does this say? Find the picture.');
      await c.cards(
        mix([w, ...near]).map((q) => ({ say: q, ok: q === w, pic: of(q), w: q })),
        {
          wrong: (x) =>
            x.w[0] === w[0]
              ? `${x.w} starts the same way. Look at the end of the word.`
              : `${x.w} starts with ${isL(x.w[0])}. This one starts with ${isL(w[0])}.`,
        },
      );
      await c.talk(`Yes, it says ${w}! You read it.`);
    },
  },
  // One letter changes everything.
  swap: {
    host: ['queen', 'princess', 'agatha'],
    async play(c) {
      const [a, b, i] = some(SWAP),
        more = b.length > a.length,
        T = tiles(more ? (i ? a + ' ' : ' ' + a) : a, 'lit'),
        at = T.children[i],
        P = h('div', { class: 'yg-show' }, img(of(a)));
      at.className = 'yg-gap now' + (more ? ' lost1' : '');
      c.mat.replaceChildren(P, T);
      c.ask(`This says ${a}. ${more ? 'Add' : 'Change'} one letter, and make it ${b}!`);
      const o = mix(AZ.filter((q) => q !== b[i] && !a.includes(q) && !['aeiou'].some((v) => v.includes(q)))).slice(0, c.lv > 2 ? 3 : 2);
      await c.cards(
        mix([b[i], ...o]).map((q) => ({ say: isL(q), l: q, ok: q === b[i], node: letter(q) })),
        { wrong: (x) => `${isL(x.l)}? Say it slowly: ${b}.` },
      );
      at.className = 'yg-gap got';
      at.firstChild.textContent = b[i];
      audio.pop();
      P.replaceChildren(img(of(b)));
      P.classList.add('hop');
      await c.talk(`Whoosh! ${a} is ${b} now.`);
    },
  },
  // Her own name, the most important word there is.
  name: {
    host: 'me',
    async play(c) {
      const w = String(save.name || '').trim(),
        s = spell(c, w, { shown: c.lv < 3 });
      c.mat.replaceChildren(h('div', { class: 'yg-show' }, img('me')), s.T);
      c.ask('This is you! Write your name.');
      await s.done;
      c.yes();
      s.T.classList.add('lit');
      await c.talk(`${w}! That is you!`);
    },
  },
  // A whole sentence. Every word can be tapped to hear it.
  tells: {
    host: ['bookworm', 'grandma', 'crane'],
    async play(c) {
      const who = mix(['cat', 'dog', 'pig', 'duck', 'frog', 'king', 'robot', 'baby']).slice(0, 2),
        on = mix(['bed', 'car', 'cake', 'book', 'horse', 'sheep']).slice(0, 2),
        way = (a, b) => `The ${a} is on the ${b}.`,
        both = (a, b) => h('span', { class: 'yg-on2' }, img(b), img(a)),
        A = [who[0], on[0]],
        L = [A, [who[1], on[0]], [who[0], on[1]]],
        S = h(
          'div',
          { class: 'yg-line2' },
          way(...A)
            .split(' ')
            .map((w) =>
              h(
                'button',
                {
                  type: 'button',
                  class: 'yg-say1',
                  onclick: (e) => {
                    audio.wake();
                    e.currentTarget.classList.add('told');
                    tell(w.replace('.', ''));
                  },
                },
                w,
              ),
            ),
        );
      c.mat.replaceChildren(S);
      c.ask('Which picture is right? Tap a word to hear it.');
      await c.cards(
        mix(L).map(([a, b]) => ({ say: way(a, b), ok: a === A[0] && b === A[1], node: both(a, b) })),
        { wrong: (x) => `That would be: ${x.say}` },
      );
      await c.talk(way(...A));
    },
  },
};
const ok = () => /^[A-Za-z]{2,9}$/.test(String(save.name || '').trim()),
  ORDER = [
    ['first', 'which', 'pairs', 'trace', 'bubbles', 'rhyme', 'claps', 'build', 'gap'],
    ['first', 'which', 'pairs', 'trace', 'bubbles', 'rhyme', 'claps', 'build', 'gap', 'read', 'swap'],
    ['first', 'pairs', 'trace', 'bubbles', 'rhyme', 'claps', 'build', 'gap', 'read', 'swap', 'tells'],
    ['pairs', 'trace', 'bubbles', 'rhyme', 'build', 'gap', 'read', 'swap', 'tells'],
  ];
export const start = () =>
  youngGame({
    key: 'letters',
    title: ['Letters'],
    line: "Let's read!",
    levels: ['First letters', 'Short words', 'More words', 'Sentences'],
    face: ['bookworm', 'otto', 'cat', 'crane', 'duck', 'gladys'],
    kinds: KINDS,
    order: (lv) => (ok() ? [...ORDER[lv - 1], 'name'] : ORDER[lv - 1]),
    bg: '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="yl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd9c2"/><stop offset="1" stop-color="#fff3d6"/></linearGradient></defs><rect width="1600" height="900" fill="url(#yl)"/><path d="M0 640 Q200 560 430 640 T900 620 T1330 640 T1600 610 V900 H0Z" fill="#ffc0a6"/><path d="M120 660 V520 M120 560 Q80 540 84 500 M120 590 Q160 570 156 530 M1480 640 V470 M1480 520 Q1430 500 1436 450 M1480 560 Q1526 540 1520 490" stroke="#e98a78" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M0 770 Q300 720 620 775 T1240 760 T1600 780 V900 H0Z" fill="#f2a98c"/></svg>',
  });
start();
