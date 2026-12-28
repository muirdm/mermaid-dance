// The jail break. Three rooms, and the two players are never in the same one.
// Everything can be poked. Things can be picked up, put together, used on other things, and passed through a gap to the other player.
// Trying something never costs anything. try1 is the only place where anything happens: it says what you see, and what changes.
import { h } from '../js/ui.js';
import * as audio from '../js/audio.js';
import { creature } from '../js/creatures.js';
import { pic, thing } from './art.js';
const range = (n) => Array.from({ length: n }, (_, i) => i),
  other = (r) => (r === 'a' ? 'b' : 'a');
const K = '#2a1838',
  p = (d, f = 'none', w = 4, c = K) =>
    `<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
  box = (x, y, w, hh, f, r = 6, s = 4) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${hh}" rx="${r}" fill="${f}" stroke="${K}" stroke-width="${s}"/>`,
  dot = (x, y, r, f, s = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${K}" stroke-width="${s}"/>`;
const txt = (x, y, t, size = 18, f = K, a = 'middle', more = '') =>
  `<text x="${x}" y="${y}" text-anchor="${a}" font-family="Andika, sans-serif" font-weight="700" font-size="${size}" fill="${f}" ${more}>${t}</text>`;

/* ---------- things that fit in a pocket ---------- */
const jar = (c, m) =>
  p('M30 22 H70 V34 H30Z', '#c98a2e') +
  p('M24 34 H76 Q82 44 82 58 V82 Q82 92 72 92 H28 Q18 92 18 82 V58 Q18 44 24 34Z', c) +
  `<g fill="none" stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${m}</g>`;
const JARS = [
  ['The red jar', '#f0604f', '<path d="M36 74 L50 50 L64 74Z"/>'],
  ['The blue jar', '#6aa9ef', '<circle cx="50" cy="64" r="13"/>'],
  ['The green jar', '#6cc274', '<path d="M34 56 q8 -10 16 0 t16 0 M34 74 q8 -10 16 0 t16 0"/>'],
  ['The yellow jar', '#ffd45e', '<path d="M50 48 V80 M35 56 L65 72 M65 56 L35 72"/>'],
  ['The purple jar', '#b48ae0', '<path d="M36 52 H64 V78 H36Z"/>'],
  ['The white jar', '#fff6ea', '<path d="M38 52 L62 76 M62 52 L38 76"/>'],
];
// What is inside. The recipe only ever says what it does, so somebody has to open the jars.
const INSIDE = {
  sneeze: ['You lift the lid. AH... AH... AAAH-CHOO!', 'something that makes you SNEEZE'],
  xmas: ['You lift the lid. It smells exactly like Christmas morning.', 'something that smells of CHRISTMAS'],
  wobble: ['You lift the lid. It wobbles. You did not touch it. It just wobbles.', 'something that WOBBLES'],
  snore: ['You lift the lid. Something in there is snoring, very quietly.', 'something that SNORES'],
  feet: ['You lift the lid. Feet. It smells of feet. Old ones.', 'something that smells of FEET'],
  hum: ['You lift the lid. It hums a little tune, and stops when you look at it.', 'something that HUMS'],
};
const ITEM = {
  thread: [
    'The long thread',
    p('M20 70 C20 30 50 20 60 42 C70 66 38 78 40 56 C42 34 84 30 82 62 C80 84 60 90 50 84', 'none', 6, '#d9534f'),
    'It used to be a blanket. It is very long, and very strong.',
  ],
  magnet: [
    'The fish magnet',
    p('M12 52 C28 24 56 24 70 50 L88 34 V72 L70 56 C56 80 28 80 12 52Z', '#e8483f') +
      p('M70 50 L88 34 V72 L70 56Z', '#dfe6ee') +
      dot(32, 48, 4, K, 1),
    'A fridge magnet shaped like a fish. On the back it says: A PRESENT FROM THE SEASIDE.',
  ],
  line: [
    'The magnet on a thread',
    p('M50 4 V44', 'none', 5, '#d9534f') +
      `<g transform="translate(14 38) scale(.72)">${p('M12 52 C28 24 56 24 70 50 L88 34 V72 L70 56 C56 80 28 80 12 52Z', '#e8483f')}</g>`,
    'A fish on a line. It has come full circle.',
  ],
  key: [
    'The little key',
    p('M30 50 H86 M72 50 V66 M84 50 V62', 'none', 10, '#c98a2e') + dot(26, 50, 15, '#ffd45e', 5) + dot(26, 50, 5, '#fff', 3),
    'Small, and gold, and a bit crabby.',
  ],
  leg: [
    'The spare wooden leg',
    p('M34 10 H66 L60 40 L56 90 H44 L40 40Z', '#c9793a') + p('M36 24 H64', 'none', 5, '#ffd45e'),
    'A label says: SPARE. DO NOT USE FOR STIRRING.',
  ],
  mug: [
    'The big mug',
    p('M70 34 C94 34 94 70 68 68', 'none', 8) +
      p('M18 24 H72 V74 Q72 86 60 86 H30 Q18 86 18 74Z', '#fff') +
      txt(45, 62, 'P', 30, '#e8548f'),
    'It has a P on it. It is the size of a hat.',
  ],
  cocoa: [
    'Hot cocoa',
    p('M70 34 C94 34 94 70 68 68', 'none', 8) +
      p('M18 24 H72 V74 Q72 86 60 86 H30 Q18 86 18 74Z', '#fff') +
      p('M20 26 H70 V36 H20Z', '#8a4b22', 3) +
      p('M34 16 q-6 -8 0 -14 M54 16 q-6 -8 0 -14', 'none', 4, '#8fb4c9'),
    'It smells of sleepy evenings. You must NOT drink it.',
  ],
  bell: [
    'The dinner bell',
    p('M50 12 C28 14 28 44 18 70 H82 C72 44 72 14 50 12Z', '#ffd45e') + dot(50, 80, 9, '#c98a2e'),
    'One tiny wobble, and it goes DING-A-LING-A-LING. It is LOUD.',
  ],
};
JARS.forEach(([n, c, m], i) => (ITEM['jar' + i] = [n, jar(c, m)]));
[
  ['boot', 'An old boot', p('M30 12 H60 V54 Q88 56 88 82 H28Z', '#7a5a3a'), 'Size nine. Left foot. The mystery deepens.'],
  [
    'sock',
    "Somebody's sock",
    p('M34 8 H62 V50 Q64 62 82 68 Q88 88 66 88 Q34 86 34 60Z', '#7fe0c3') + p('M34 22 H62 M34 34 H62', 'none', 5, '#fff'),
    'Damp. Everything is damp. You are under the sea.',
  ],
].forEach(([k, n, a, t]) => (ITEM[k] = [n, a, t]));
const nameOf = (k) => ITEM[k][0],
  low = (t) => t[0].toLowerCase() + t.slice(1),
  aboutOf = (d, k) => (/^jar/.test(k) ? INSIDE[d.jars[+k.slice(3)]][0] : ITEM[k][2]);

/* ---------- how every room works ---------- */
// S is a spot: [id, x, y, w, h, picture, name]. The picture is drawn in a w by h space.
const has = (st, r, k) => st.bag[r].includes(k),
  drop = (st, r, k) => {
    st.bag[r] = st.bag[r].filter((x) => x !== k);
  },
  take = (st, r, k) => {
    if (!has(st, r, k)) st.bag[r].push(k);
  },
  tell = (st, r, t) => {
    st.news = { ...st.news, [r]: [(st.news[r]?.[0] || 0) + 1, t] };
  };
function room(R) {
  const go = (d, st0, r, a) => {
    // { say, st, won, snd }
    const st = structuredClone(st0);
    if (a.m) {
      const [x, y] = a.m;
      if (!has(st, r, x) || !has(st, r, y) || x === y) return null;
      const o = R.mix?.(d, st, r, [x, y].sort().join('+'));
      return o
        ? { snd: 'done', ...o, st: o.st === null ? null : st }
        : { say: `You hold ${low(nameOf(x))} next to ${low(nameOf(y))}. They do not seem to like each other.` };
    }
    if (a.i && !has(st, r, a.i)) return null;
    if (!R.spots(d, st, r).some((s) => s[0] === a.s)) return null;
    if (a.s === 'hole' && a.i) {
      drop(st, r, a.i);
      take(st, other(r), a.i);
      tell(st, other(r), `${nameOf(a.i)} comes through ${R.gap[other(r)]}!`);
      return { st, snd: 'pop', say: `You push ${low(nameOf(a.i))} through ${R.gap[r]}.` };
    }
    const o = R.poke(d, st, r, a.s, a.i || null);
    if (!o) return a.i ? { say: `You try ${low(nameOf(a.i))} on it. Nothing happens. It was worth a go.` } : { say: 'Nothing happens.' };
    return {
      ...o,
      say: o.say || (a.i ? `You try ${low(nameOf(a.i))} on it. Nothing happens. It was worth a go.` : o.say),
      st: o.same ? null : st,
    };
  };
  return {
    free: true,
    spots: R.spots,
    tell: R.tell,
    hint: R.hint,
    make: R.make,
    fair: R.fair,
    plan: R.plan,
    try1: go,
    init: (d) => ({ bag: { a: [], b: [] }, news: {}, ...R.init(d) }),
    act: (d, st, a, r) => {
      const o = go(d, st, r, a);
      return o?.st ? { st: o.st, won: o.won } : null;
    },
    tap: (d, a) =>
      a.m
        ? a.m.map((k) => ['click', `.pk[data-k="${k}"]`])
        : [...(a.i ? [['click', `.pk[data-k="${a.i}"]`]] : []), ['click', `.hs[data-s="${a.s}"]`]],
    view: { a: (host, d, ctx) => look(host, d, ctx, 'a', R, go), b: (host, d, ctx) => look(host, d, ctx, 'b', R, go) },
  };
}
function look(host, d, ctx, me, R, go) {
  let st = null,
    pick = null,
    seen = 0;
  const scene = h('div', { class: 'room1' }),
    say = h('p', { class: 'says1', role: 'status' }, R.first[me]),
    bag = h('div', { class: 'bag1' });
  host.append(scene, say, bag);
  const speak = (t) => {
      say.textContent = t;
      say.classList.remove('new');
      void say.offsetWidth;
      say.classList.add('new');
    },
    doIt = (a) => {
      const o = go(d, st, me, a);
      pick = null;
      if (!o) return pockets();
      speak(o.say);
      if (o.snd) audio[o.snd]?.();
      if (o.st) ctx.do(a);
      pockets();
    };
  const pockets = () => {
    bag.replaceChildren(
      h('b', {}, 'Carrying'),
      ...(st.bag[me].length
        ? st.bag[me].map((k) =>
            h(
              'button',
              {
                type: 'button',
                class: 'pk',
                'data-k': k,
                'aria-pressed': String(pick === k),
                onclick: () => {
                  audio.pop();
                  if (pick && pick !== k) return doIt({ m: [pick, k] });
                  pick = pick === k ? null : k;
                  if (pick) speak(aboutOf(d, k));
                  pockets();
                },
                html: pic(ITEM[k][1]),
              },
              h('span', {}, nameOf(k)),
            ),
          )
        : [h('span', { class: 'none1' }, 'nothing yet')]),
      pick ? h('em', {}, 'Now choose where to use it.') : '',
    );
    scene.classList.toggle('using', !!pick);
  };
  return (s) => {
    st = s;
    const f = document.activeElement?.dataset?.s,
      spots = R.spots(d, st, me);
    scene.innerHTML = `<svg class="back1" viewBox="0 0 800 440" aria-hidden="true">${R.back(d, st, me)}</svg>`;
    scene.append(
      ...spots.map(([id, x, y, w, hh, art, name]) =>
        h('button', {
          type: 'button',
          class: 'hs',
          'data-s': id,
          'aria-label': name,
          title: null,
          style: `left:${x / 8}%;top:${y / 4.4}%;width:${w / 8}%;height:${hh / 4.4}%`,
          onclick: () => doIt({ s: id, i: pick }),
          html: `<svg viewBox="0 0 ${w} ${hh}" aria-hidden="true">${art}</svg>`,
        }),
      ),
    );
    if (f) scene.querySelector(`[data-s="${f}"]`)?.focus({ preventScroll: true });
    if (pick && !st.bag[me].includes(pick)) pick = null;
    pockets();
    const nw = st.news[me];
    if (nw && nw[0] !== seen) {
      if (seen || nw[0] === 1) {
        speak(nw[1]);
        audio.done();
      }
      seen = nw[0];
    }
  };
}
const stone = (c1, c2, c3) =>
  `<rect width="800" height="440" fill="${c1}"/><path d="${range(6)
    .map(
      (r) =>
        `M0 ${r * 62 + 8} H800 ${range(9)
          .map((i) => `M${i * 100 + (r % 2 ? 50 : 0)} ${r * 62 + 8} v62`)
          .join(' ')}`,
    )
    .join(' ')}" stroke="${c2}" stroke-width="4" fill="none"/><rect y="378" width="800" height="62" fill="${c3}"/>`;
const mini = (name) => {
  if (typeof document === 'undefined') return '';
  const e = creature(name);
  return `<svg viewBox="${e.getAttribute('viewBox')}" x="0" y="0" width="100%" height="100%">${e.innerHTML}</svg>`;
};
const hole = (w, hh) =>
  p(
    `M${w * 0.1} ${hh * 0.3} L${w * 0.3} ${hh * 0.06} L${w * 0.72} ${hh * 0.1} L${w * 0.94} ${hh * 0.42} L${w * 0.8} ${hh * 0.9} L${w * 0.3} ${hh * 0.94} L${w * 0.06} ${hh * 0.66}Z`,
    '#1d2438',
    5,
  );

/* ---------- 1: the cells ---------- */
const TILE = [
  ['red', '#f0604f'],
  ['blue', '#4f97ea'],
  ['yellow', '#ffcf4a'],
  ['green', '#5fb866'],
  ['white', '#fff6ea'],
  ['pink', '#ff9fc0'],
];
const SIGN = {
  hat: 'M4 26 H36 M10 26 C10 6 30 6 30 26',
  hook: 'M22 4 V18 C34 20 32 36 20 36 C10 36 8 28 10 24',
  fish: 'M4 20 C12 8 24 8 30 20 L38 12 V28 L30 20 C24 32 12 32 4 20Z',
  star: 'M20 4 L25 16 L38 16 L28 24 L32 37 L20 29 L8 37 L12 24 L2 16 L15 16Z',
};
const sign = (k, x, y, s = 1, c = '#e8edf7', w = 3.6) =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="${SIGN[k]}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const march = (st) => {
  let [at, dir] = st.crab;
  if (at + dir < 0 || at + dir > 5) dir = -dir;
  return [at + dir, dir];
};
export const cells = room({
  gap: { a: 'the hole in the wall', b: 'the hole in the wall' },
  tell: { a: 'Get out of the cell.', b: 'Get out of the cell.' },
  first: {
    a: 'It is dark, it is damp, and the door is locked. You had better have a look around.',
    b: 'It is dark, it is damp, and the door is locked. You had better have a look around.',
  },
  make(r) {
    const ks = r.mix(Object.keys(SIGN)),
      use = ks.slice(0, 3),
      n = Object.fromEntries(ks.map((k) => [k, r.int(2, 6)])),
      all = r.mix(ks.flatMap((k) => range(n[k]).map(() => k)));
    return {
      tiles: r.mix(range(6)),
      start: [r.int(1, 4), r.pick([-1, 1])],
      use,
      n,
      wall: all.map((k, i) => [k, 14 + (i % 7) * 42 + r.int(-5, 5), 14 + Math.floor(i / 7) * 48 + r.int(-5, 5), r.int(-18, 18)]),
    };
  },
  fair: (d) => new Set(d.use.map((k) => d.n[k])).size > 1,
  init: (d) => ({ crab: d.start, cast: null, out: false, dials: [0, 0, 0], junk: ['boot', 'sock'] }),
  back(d, st, r) {
    if (r === 'b' && st.out)
      return (
        stone('#56647f', '#465370', '#3b4663') +
        `<path d="M0 408 H800" stroke="#2c3650" stroke-width="4"/>${box(300, 20, 400, 366, '#6d5038', 10, 6)}<path d="${range(9)
          .map((i) => `M${330 + i * 43} 26 V380`)
          .join(' ')}" stroke="#8f98ab" stroke-width="13"/>${box(330, 30, 340, 236, '#8a6844', 12, 6)}`
      );
    return (
      stone('#4a5876', '#3c4965', '#333e58') +
      (r === 'a'
        ? box(446, 24, 330, 352, '#1d2438', 8, 6) +
          `<path d="${range(7)
            .map((i) => `M${456 + i * 51} 24 V368`)
            .join(' ')}" stroke="#8f98ab" stroke-width="14"/><path d="M446 190 H776" stroke="#8f98ab" stroke-width="14"/>`
        : '')
    );
  },
  spots(d, st, r) {
    if (r === 'a')
      return [
        [
          'wall',
          24,
          26,
          316,
          202,
          `<rect width="316" height="202" rx="12" fill="#3c4965"/>` +
            d.wall.map(([k, x, y, t]) => `<g transform="rotate(${t} ${x + 18} ${y + 18})">${sign(k, x, y, 0.92)}</g>`).join(''),
          'Scratches on the wall',
        ],
        [
          'blanket',
          24,
          268,
          236,
          134,
          box(4, 60, 228, 44, '#7a5a3a') +
            p('M18 104 V130 M218 104 V130', 'none', 11, '#5a3f28') +
            (st.torn
              ? p('M20 46 H90 Q96 62 80 66 H20Z', '#d9534f')
              : p('M14 40 Q60 26 110 40 T222 38 V84 Q180 74 120 86 T14 82Z', '#d9534f') +
                p('M222 84 q14 10 6 26 q-8 12 4 20', 'none', 4, '#d9534f')) +
            p('M20 24 H76 Q84 40 74 52 H20 Q12 38 20 24Z', '#fff'),
          'The bunk',
        ],
        ['hole', 352, 214, 84, 74, hole(84, 74), 'A hole in the wall'],
        [
          'snail',
          292,
          340,
          92,
          68,
          p('M8 60 Q8 46 24 48 H66 Q86 46 84 30 M84 30 l-6 -12 M84 30 l8 -11', 'none', 7, '#ffd9a0') +
            dot(42, 36, 22, '#e8a25a') +
            p('M42 36 m0 -11 a11 11 0 1 1 -11 11 a6 6 0 0 1 11 2', 'none', 4),
          'A snail',
        ],
        [
          'door',
          470,
          70,
          282,
          236,
          p('M116 88 H166 V134 H116Z', '#8a6844', 5) + p('M126 88 V74 Q141 56 156 74 V88', 'none', 7, '#c9ced9'),
          'The door',
        ],
        ...d.tiles.map((c, i) => [
          'gap' + i,
          463 + i * 51,
          384,
          46,
          48,
          `<rect x="1" y="1" width="44" height="46" rx="5" fill="#141a2b"/><rect x="5" y="22" width="36" height="21" rx="3" fill="${TILE[c][1]}"/>` +
            (st.cast === i ? p('M23 2 V26', 'none', 3, '#d9534f') : ''),
          `The gap over the ${TILE[c][0]} tile`,
        ]),
      ];
    if (!st.out) {
      const [at, dir] = st.crab,
        X = (i) => 26 + i * 72;
      return [
        [
          'poster',
          34,
          30,
          196,
          204,
          `<rect x="4" y="4" width="188" height="196" rx="4" fill="#f3e0bd"/>${txt(98, 34, 'JAIL RULES', 20)}${['1. No escaping.', '2. No whistling.', '3. Do not pull', 'the blankets.', '4. Do not tickle', 'the guard.'].map((t, i) => txt(16, 64 + i * 24, t, 16, K, 'start')).join('')}`,
          'A poster',
        ],
        ['hole', 244, 60, 84, 74, hole(84, 74), 'A hole in the wall'],
        [
          'bed',
          24,
          268,
          236,
          134,
          box(4, 60, 228, 44, '#7a5a3a') +
            p('M18 104 V130 M218 104 V130', 'none', 11, '#5a3f28') +
            p(st.bed ? 'M12 58 L200 10 L224 34 L40 84Z' : 'M10 34 H226 V66 H10Z', '#e9e2cf') +
            p(st.bed ? 'M30 60 L200 18' : 'M10 50 H226', 'none', 4, '#b8ad92'),
          'The bunk',
        ],
        [
          'corridor',
          344,
          24,
          436,
          352,
          `<rect x="3" y="3" width="430" height="346" rx="8" fill="#232c44" stroke="${K}" stroke-width="6"/><path d="M6 200 H430" stroke="#182036" stroke-width="5"/>` +
            txt(218, 30, '', 1) +
            d.tiles
              .map(
                (c, i) =>
                  `<rect x="${X(i) - 14}" y="272" width="66" height="46" rx="5" fill="${TILE[c][1]}" stroke="${K}" stroke-width="4"/>`,
              )
              .join('') +
            (st.cast !== null
              ? p(`M${X(st.cast) + 18} 60 V240`, 'none', 4, '#d9534f') +
                `<g transform="translate(${X(st.cast) - 8} 226) scale(.5)">${ITEM.magnet[1]}</g>`
              : '') +
            (st.got
              ? ''
              : `<g transform="translate(${X(at) + 18} 262)"><g transform="scale(${dir > 0 ? 1 : -1} 1)">${p('M-24 0 L-34 14 M-10 6 L-14 18 M10 6 L14 18 M24 0 L34 14', 'none', 5)}${p('M-30 -14 Q-30 -34 0 -34 Q30 -34 30 -14 Q30 8 0 8 Q-30 8 -30 -14Z', '#ff7a5c')}${dot(10, -36, 7, '#fff', 3)}${dot(24, -34, 7, '#fff', 3)}${dot(13, -36, 2, K, 2)}${dot(27, -34, 2, K, 2)}${p('M30 -18 q16 -6 14 -22 q-10 0 -14 8', '#ff7a5c')}</g><g transform="translate(-32 -88) scale(.62)">${ITEM.key[1]}</g></g>`) +
            `<path d="${range(8)
              .map((i) => `M${8 + i * 60} 4 V348`)
              .join(' ')}" stroke="#8f98ab" stroke-width="9" opacity=".85"/>`,
          'The corridor',
        ],
        ['lock', 268, 178, 66, 84, box(4, 4, 58, 76, '#c98a2e', 8, 5) + dot(33, 34, 9, K, 1) + p('M33 34 L26 60 H40Z', K, 1), 'The lock'],
      ];
    }
    return [
      [
        'hole',
        716,
        150,
        76,
        96,
        `<rect x="4" y="4" width="68" height="88" rx="8" fill="#141a2b" stroke="${K}" stroke-width="5"/>` +
          p('M24 4 V92 M52 4 V92', 'none', 6, '#8f98ab'),
        'The bars of the other cell',
      ],
      ...d.use.map((k, i) => [
        'dial' + i,
        352 + i * 104,
        48,
        88,
        202,
        box(4, 4, 80, 66, '#f3e0bd', 8) +
          sign(k, 20, 14, 1.2, K, 4) +
          box(8, 84, 72, 106, '#c98a2e', 14, 5) +
          box(20, 104, 48, 66, '#fff', 6) +
          txt(44, 154, st.dials[i], 46),
        `A dial, with a ${k} above it`,
      ]),
      [
        'crab',
        60,
        300,
        150,
        110,
        `<g transform="translate(75 70) scale(1.5)">${p('M-24 0 L-34 14 M-10 6 L-14 18 M10 6 L14 18 M24 0 L34 14', 'none', 5)}${p('M-30 -14 Q-30 -34 0 -34 Q30 -34 30 -14 Q30 8 0 8 Q-30 8 -30 -14Z', '#ff7a5c')}${dot(-9, -36, 7, '#fff', 3)}${dot(9, -36, 7, '#fff', 3)}${p('M-9 -36 h.1 M9 -36 h.1', 'none', 6)}${p('M-9 -8 Q0 -16 9 -8', 'none', 4)}</g>`,
        'The guard',
      ],
      [
        'stairs',
        30,
        60,
        200,
        210,
        `<rect x="4" y="4" width="192" height="202" rx="10" fill="#232c44" stroke="${K}" stroke-width="6"/>${p('M20 190 H60 V150 H100 V110 H140 V70 H180', 'none', 12, '#8a6844')}`,
        'The stairs',
      ],
    ];
  },
  mix(d, st, r, k) {
    if (k !== 'magnet+thread') return null;
    drop(st, r, 'magnet');
    drop(st, r, 'thread');
    take(st, r, 'line');
    return { say: 'You tie the thread around the magnet. It is a very small fishing rod.' };
  },
  poke(d, st, r, s, i) {
    if (r === 'a') {
      if (s === 'blanket') {
        if (i) return null;
        if (st.torn) return { same: 1, say: 'Not much of a blanket any more. Sorry, blanket.' };
        st.torn = true;
        take(st, r, 'thread');
        return {
          snd: 'done',
          say: 'There is a loose thread. You give it a tug. It keeps coming. It KEEPS coming. Now you have a very long thread, and a very small blanket.',
        };
      }
      if (s === 'wall')
        return {
          same: 1,
          say: i
            ? 'You would rather not scratch it.'
            : 'Somebody was in here for a long time. They scratched little pictures all over the wall. Hats, hooks, fish, stars. Quite a lot of them.',
        };
      if (s === 'snail')
        return {
          same: 1,
          say: i
            ? `The snail looks at ${low(nameOf(i))}. The snail is not impressed.`
            : 'His name is Gerald. It says so on his shell. He has been escaping since 1987. He is nearly at the door.',
        };
      if (s === 'door')
        return {
          same: 1,
          say:
            i === 'key'
              ? 'There is nowhere to put it. This door has no keyhole on your side. How rude.'
              : i
                ? null
                : st.out
                  ? 'You can hear somebody fiddling with the other side of the door.'
                  : 'Locked. There is no keyhole on this side. Down at the bottom, there are six little gaps under the bars.',
        };
      if (/^gap/.test(s)) {
        const g = +s.slice(3),
          c = TILE[d.tiles[g]][0];
        if (!i) return { same: 1, say: `You put your eye to the gap. You can see a bit of ${c} tile, and nothing else.` };
        if (i === 'thread') return { same: 1, say: 'You dangle the thread out. Nothing is going to grab on to a thread.' };
        if (i === 'magnet') return { same: 1, say: 'You would never get it back. It needs something to hold it by.' };
        if (i !== 'line') return { same: 1, say: 'It does not fit.' };
        if (st.got) return { same: 1, say: 'You have fished everything out of there that is worth having.' };
        st.crab = march(st);
        st.cast = g;
        if (st.crab[0] === g) {
          st.got = true;
          st.cast = null;
          take(st, r, 'key');
          tell(st, 'b', 'CLINK! The magnet grabs the key, right off his back! "Oi!" says the crab.');
          return { snd: 'done', say: 'CLINK! Something heavy is on the line. You pull it in. It is a KEY!' };
        }
        tell(st, 'b', `The magnet comes down on the ${c} tile. Splat. The crab scuttles along.`);
        if (st.junk.length && (st.tries = (st.tries || 0) + 1) % 2 === 0) {
          const j = st.junk.shift();
          take(st, r, j);
          return {
            snd: 'pop',
            say: `You swing it out over the ${c} tile. You can feel something! You pull it in. It is ${low(nameOf(j))}.`,
          };
        }
        return { say: `You swing it out over the ${c} tile. Nothing. But you can hear little feet going past.` };
      }
      return null;
    }
    if (s === 'bed') {
      if (i) return null;
      if (st.bed) return { same: 1, say: 'Nothing else under there. Except a smell.' };
      st.bed = true;
      take(st, r, 'magnet');
      return { snd: 'done', say: 'Something is digging in. You lift up the mattress, and there is a magnet under it, shaped like a fish.' };
    }
    if (s === 'poster') return { same: 1, say: 'Rule three is oddly specific.' };
    if (s === 'corridor')
      return {
        same: 1,
        say: i
          ? 'Your arm is not long enough.'
          : st.got
            ? 'The crab is looking for his key. He is looking everywhere except here.'
            : 'The guard is a crab. He marches up and down, one tile at a time. There is a key tied to his back. You can see it, but you cannot get anywhere near it.',
      };
    if (s === 'lock') {
      if (i !== 'key')
        return {
          same: 1,
          say: i ? 'That is not a key. Full marks for trying.' : 'A keyhole! On YOUR side! These pirates did not think this through.',
        };
      drop(st, r, 'key');
      st.out = true;
      tell(st, 'a', 'CLICK! That was the door of the other cell!');
      return { snd: 'fanfare', say: 'CLICK. The door swings open, and you are OUT! You are in the corridor. Now for the other door.' };
    }
    if (/^dial/.test(s)) {
      if (i) return null;
      const k = +s.slice(4);
      st.dials[k] = (st.dials[k] + 1) % 10;
      const won = d.use.every((x, q) => st.dials[q] === d.n[x]);
      return { snd: won ? 'fanfare' : 'pop', won, say: won ? 'CLUNK! The door swings open!' : `Click. The dial goes to ${st.dials[k]}.` };
    }
    if (s === 'crab')
      return { same: 1, say: '"I am not a very good guard," says the crab. "I only wanted the hat. They have not even given me the hat."' };
    if (s === 'stairs') return { same: 1, say: 'Up there is the way out. But not without your friend!' };
    return null;
  },
  plan(d, st) {
    if (!st.got) {
      for (const r of ['a', 'b'])
        if (has(st, r, 'line')) return r === 'a' ? ['a', { s: 'gap' + march(st)[0], i: 'line' }] : ['b', { s: 'hole', i: 'line' }];
      if (!st.torn) return ['a', { s: 'blanket' }];
      if (!st.bed) return ['b', { s: 'bed' }];
      for (const r of ['a', 'b']) if (has(st, r, 'thread') && has(st, r, 'magnet')) return [r, { m: ['thread', 'magnet'] }];
      return has(st, 'b', 'magnet') ? ['b', { s: 'hole', i: 'magnet' }] : ['a', { s: 'hole', i: 'magnet' }];
    }
    if (!st.out) return has(st, 'a', 'key') ? ['a', { s: 'hole', i: 'key' }] : ['b', { s: 'lock', i: 'key' }];
    return ['b', { s: 'dial' + d.use.findIndex((k, q) => st.dials[q] !== d.n[k]) }];
  },
  hint(d, st) {
    if (!st.torn || !st.bed)
      return [
        'look',
        'Have you both poked everything? Beds are for more than sleeping.',
        'One of you should try the blanket, and the other should look under the mattress.',
      ];
    const lined = has(st, 'a', 'line') || has(st, 'b', 'line');
    if (!st.got && !lined)
      return [
        'mix',
        'One of you has something long, and the other has something that sticks to metal. That hole in the wall is big enough for small things.',
        'Pass the magnet or the thread through the hole. Then click one, and click the other, to tie them together.',
      ];
    if (!st.got)
      return [
        'fish',
        'One of you can see the key. The other one can reach under the door. Tell each other what is out there.',
        'Watch what the crab does each time the magnet lands.',
        'He always takes one step before the magnet gets there. So aim for the tile he is ABOUT to be on.',
      ];
    if (!st.out) return ['key', 'Whose door has a keyhole?', 'Pass the key through the hole. The keyhole is in the other cell.'];
    return [
      'dials',
      'There are little pictures over the dials. Has anybody seen those before?',
      'Somebody scratched the same pictures on the wall of the cell. There are a lot of them. But exactly how many?',
      'Count the pictures on the wall. That is the number for each dial.',
    ];
  },
});

/* ---------- 2: the kitchen, and the food cupboard next to it ---------- */
const HOT = (d, st) => st.knobs[0] * d.k[0] + st.knobs[1] * d.k[1];
export const galley = room({
  gap: { a: 'the hatch', b: 'the hatch' },
  tell: { a: 'Get past Polly, without waking up the whole ship.', b: 'Get past Polly, without waking up the whole ship.' },
  first: {
    a: 'You are in the kitchen. There is only one other door, and there is a parrotfish sitting in front of it.',
    b: 'You are in the food cupboard. It is dark, and most of it is onions. There is a little hatch into the kitchen.',
  },
  make(r) {
    const jars = r.mix(Object.keys(INSIDE)),
      k = r.pick([
        [3, 1],
        [1, 3],
        [2, 3],
        [3, 2],
      ]),
      want = [r.int(1, 3), r.int(1, 3)];
    return { jars, need: r.mix(jars).slice(0, 3), k, hot: want[0] * k[0] + want[1] * k[1], max: 3 * (k[0] + k[1]) };
  },
  init: () => ({ pot: [], knobs: [0, 0], shelf: [0, 1, 2, 3, 4, 5], mug: true, leg: true }),
  back: (d, st, r) =>
    r === 'a'
      ? `<rect width="800" height="440" fill="#e8b98a"/><path d="M0 0 H800 V240 H0Z" fill="#f3d2a6"/><path d="${range(9)
          .map((i) => `M${i * 100} 0 V240`)
          .join(
            ' ',
          )} M0 80 H800 M0 160 H800" stroke="#e3bd8c" stroke-width="4"/><rect y="378" width="800" height="62" fill="#a8683f"/>${box(284, 236, 252, 162, '#6b7690', 12, 6)}${box(572, 44, 200, 338, '#8a5a36', 12, 6)}${p('M600 70 V360 M640 70 V360 M700 70 V360 M744 70 V360', 'none', 4, '#6d4128')}`
      : `<rect width="800" height="440" fill="#5b4a6b"/><path d="${range(7)
          .map((i) => `M${i * 130} 0 V440`)
          .join(
            ' ',
          )}" stroke="#4d3e5c" stroke-width="5"/><rect y="390" width="800" height="50" fill="#43354f"/>${box(20, 146, 386, 16, '#a8683f', 4)}${box(20, 304, 386, 16, '#a8683f', 4)}`,
  spots(d, st, r) {
    if (r === 'a') {
      const full = st.pot.length,
        col = ['#6f8fae', '#b0874f', '#96603a', '#7a4526'][full];
      return [
        [
          'card',
          22,
          22,
          244,
          196,
          `<g transform="rotate(-2 122 98)">${box(6, 6, 232, 184, '#fffdf6', 6, 4)}${txt(122, 34, "POLLY'S BEDTIME COCOA", 16)}${d.need
            .map((k, i) => {
              const t = INSIDE[k][1].split(' '),
                m = t.length > 4 ? 4 : t.length,
                a = t.slice(0, m).join(' '),
                b = t.slice(m).join(' ');
              return txt(18, 62 + i * 44, `${i + 1}. ${a}`, 15, K, 'start') + txt(38, 81 + i * 44, b, 16, '#c23a50', 'start');
            })
            .join('')}</g>`,
          'A recipe',
        ],
        ...(st.mug ? [['mug', 292, 26, 78, 78, `<g transform="scale(.78)">${ITEM.mug[1]}</g>`, 'A mug']] : []),
        ['hole', 396, 18, 140, 92, box(4, 4, 132, 84, '#3a2f45', 10, 6) + p('M4 78 H136', 'none', 9, '#c98a2e'), 'A hatch in the wall'],
        [
          'pot',
          316,
          130,
          190,
          118,
          p('M26 40 H164 V88 Q164 112 140 112 H50 Q26 112 26 88Z', '#8f98ab', 5) +
            p('M26 58 H8 V76 H26 M164 58 H182 V76 H164', 'none', 7) +
            `<ellipse cx="95" cy="40" rx="69" ry="16" fill="${st.done ? '#5f3018' : col}" stroke="${K}" stroke-width="5"/>` +
            (full ? dot(76, 38, 6, '#fff6', 2) + dot(110, 42, 5, '#fff6', 2) : ''),
          'The big pot',
        ],
        ...[0, 1].map((i) => [
          'knob' + i,
          318 + i * 108,
          284,
          80,
          80,
          dot(40, 40, 30, '#2a3044', 5) +
            `<g transform="rotate(${-120 + st.knobs[i] * 80} 40 40)">${p('M40 40 V16', 'none', 9, '#ffd45e')}</g>`,
          'A knob on the stove',
        ]),
        ['door', 580, 214, 184, 166, dot(150, 40, 11, '#ffd45e'), 'The door'],
        [
          'polly',
          594,
          52,
          156,
          156,
          st.asleep ? `<g opacity=".95">${mini('polly')}</g>${txt(134, 30, 'z', 30)}${txt(118, 48, 'z', 22)}` : mini('polly'),
          'Polly',
        ],
        [
          'sink',
          24,
          268,
          226,
          126,
          box(4, 50, 218, 72, '#cfd8e6', 10, 5) +
            range(5)
              .map(
                (i) => `<ellipse cx="${60 + (i % 2) * 14}" cy="${50 - i * 9}" rx="44" ry="9" fill="#fff" stroke="${K}" stroke-width="4"/>`,
              )
              .join('') +
            p('M166 50 V18 Q166 6 180 8 Q192 10 190 24', 'none', 8, '#8f98ab'),
          'The sink',
        ],
      ];
    }
    const y = (v) => 296 - (v / d.max) * 236;
    return [
      ...st.shelf.map((i) => [
        'jar' + i,
        34 + (i % 3) * 124,
        i < 3 ? 40 : 198,
        104,
        108,
        `<g transform="translate(2 4) scale(1.02)">${ITEM['jar' + i][1]}</g>`,
        nameOf('jar' + i),
      ]),
      [
        'gauge',
        428,
        22,
        128,
        372,
        p('M50 372 V340 M78 372 V340', 'none', 10, '#c98a2e') +
          box(40, 34, 48, 290, '#fff', 24, 5) +
          dot(64, 326, 32, '#e8483f', 5) +
          `<rect x="52" y="${y(HOT(d, st))}" width="24" height="${330 - y(HOT(d, st))}" fill="#e8483f"/>` +
          p(`M92 ${y(d.hot)} H124 M92 ${y(d.hot)} l11 -8 M92 ${y(d.hot)} l11 8`, 'none', 6, '#ffd45e') +
          p('M14 52 q12 10 0 22 q-12 -4 0 -22Z', '#ff9d2e', 3) +
          p('M14 290 V312 M4 296 L24 306 M24 296 L4 306', 'none', 3.6, '#bfe3ff'),
        'A pipe with a glass tube on it',
      ],
      [
        'stand',
        596,
        206,
        108,
        186,
        (st.leg ? `<g transform="translate(14 0) scale(.9 1.5)">${ITEM.leg[1]}</g>` : '') +
          p('M12 90 H96 L86 180 H22Z', '#4f7a8a', 5) +
          p('M16 116 H92', 'none', 5, '#ffd45e'),
        'An umbrella stand',
      ],
      [
        'hole',
        590,
        34,
        170,
        104,
        box(4, 4, 162, 96, '#f3d2a6', 10, 6) + p('M4 88 H166', 'none', 9, '#c98a2e'),
        'The hatch into the kitchen',
      ],
      [
        'sack',
        716,
        286,
        78,
        108,
        p('M14 30 Q4 100 20 104 H58 Q74 100 64 30 Q50 40 40 28 Q28 40 14 30Z', '#c9a06a') +
          p('M22 18 Q40 34 58 18', 'none', 5) +
          dot(30, 66, 3, K, 1) +
          dot(48, 66, 3, K, 1),
        'A sack',
      ],
    ];
  },
  poke(d, st, r, s, i) {
    if (s === 'hole')
      return {
        same: 1,
        say:
          r === 'a'
            ? "You can see your friend's eyes, and a great many onions."
            : 'You can see the kitchen. Something smells of burnt toast.',
      };
    if (r === 'a') {
      if (s === 'card')
        return { same: 1, say: 'It is in very loopy writing. At the bottom it says: STIR, OR IT GOES LUMPY. SHE HATES LUMPS.' };
      if (s === 'sink') return { same: 1, say: 'That is about a year of dishes. The one at the bottom has a small tree on it.' };
      if (s === 'mug' && !i) {
        st.mug = false;
        take(st, r, 'mug');
        return { snd: 'pop', say: 'You take the mug. It has a P on it. P for Pudding? P for Polly? P for Probably not washed?' };
      }
      if (/^knob/.test(s) && !i) {
        const k = +s.slice(4);
        st.knobs[k] = (st.knobs[k] + 1) % 4;
        tell(st, 'b', 'Glug. The red stuff in the glass tube moves.');
        return {
          snd: 'pop',
          say: st.knobs[k]
            ? 'The knob goes round one click. You can hear something gurgling behind the wall.'
            : 'The knob goes all the way back round to OFF. Something behind the wall goes quiet.',
        };
      }
      if (s === 'pot') {
        if (!i)
          return {
            same: 1,
            say: st.done
              ? 'Hot cocoa. It is perfect. It just needs something to go in.'
              : st.pot.length === 3
                ? 'It is all in there, in one big lump. It needs a stir. Your arm is not long enough.'
                : st.pot.length
                  ? `So far there ${st.pot.length === 1 ? 'is one thing' : 'are two things'} in there.`
                  : 'Warm milk. At least, you hope it is milk.',
          };
        if (/^jar/.test(i)) {
          if (st.pot.length === 3) return { same: 1, say: 'That is enough things. It is about to go over the side.' };
          const k = d.jars[+i.slice(3)];
          drop(st, r, i);
          if (k === d.need[st.pot.length]) {
            st.pot.push(k);
            (st.used ||= []).push(+i.slice(3));
            return { snd: 'done', say: `In it goes. Bloop. The pot looks ${['pleased', 'very pleased', 'thrilled'][st.pot.length - 1]}.` };
          }
          st.shelf = [...st.shelf, +i.slice(3), ...(st.used || [])].sort();
          st.pot = [];
          st.used = [];
          tell(
            st,
            'b',
            'BLORP! Somebody has thrown the empty jars back through the hatch, and they have filled themselves up again. Pirate jars do that.',
          );
          return {
            snd: 'oops',
            say: 'BLORP! It turns green, says a rude word, and climbs out down the sink. The jars roll back into the cupboard. The recipe must go in the right ORDER.',
          };
        }
        if (i === 'leg') {
          if (st.pot.length < 3) return { same: 1, say: 'You give it a stir. There is not enough in there to need one.' };
          if (st.done) return { same: 1, say: 'Stirred. Not one lump.' };
          const t = HOT(d, st);
          if (t < d.hot) return { same: 1, say: 'It is so cold that the leg gets stuck. You pull it out with a pop.' };
          if (t > d.hot) return { same: 1, say: 'OW! It is boiling! It spits at you. That would burn her beak off.' };
          st.done = true;
          return { snd: 'fanfare', say: 'Round and round and round. It goes thick, and dark, and smooth. It is PERFECT.' };
        }
        if (i === 'mug') {
          if (!st.done) return { same: 1, say: st.pot.length === 3 ? 'It is all one lump. It will not pour.' : 'It is not cocoa yet.' };
          drop(st, r, 'mug');
          take(st, r, 'cocoa');
          return { snd: 'done', say: 'You fill the mug, right up to the top.' };
        }
        return null;
      }
      if (s === 'polly') {
        if (st.asleep) return { same: 1, say: 'Zzzz... who is a pretty... zzzz...' };
        if (i === 'cocoa') {
          drop(st, r, 'cocoa');
          st.asleep = true;
          tell(st, 'b', 'It has gone very quiet in the kitchen. You can hear snoring.');
          return { snd: 'fanfare', say: '"COCOA?" says Polly. "FOR ME?" She drinks the whole thing. "I am not... even... slee..." THUMP.' };
        }
        if (i) return { same: 1, say: `"POLLY DOES NOT WANT ${nameOf(i).toUpperCase()}!" says Polly.` };
        st.chat = (st.chat || 0) + 1;
        return {
          say: [
            '"WHO GOES THERE? NOBODY? OH GOOD. I HAVE NOT SLEPT SINCE TUESDAY. NOBODY HAS BROUGHT ME MY COCOA."',
            '"I WOULD SCREAM IF I SAW A PRISONER. YOU ARE NOT A PRISONER, ARE YOU?" You shake your head.',
            '"NO COCOA, NO SLEEP. THAT IS THE RULE. I MADE THE RULE. I REGRET THE RULE."',
          ][(st.chat - 1) % 3],
        };
      }
      if (s === 'door') {
        if (!st.asleep) return { same: 1, say: '"AND WHERE DO YOU THINK YOU ARE GOING?" says Polly. You pretend to be a teapot.' };
        return { won: true, snd: 'fanfare', say: 'You tiptoe past. Well, you tail-tip past.' };
      }
      return null;
    }
    if (/^jar/.test(s) && !i) {
      const k = +s.slice(3);
      st.shelf = st.shelf.filter((x) => x !== k);
      take(st, r, 'jar' + k);
      return { snd: 'pop', say: `${INSIDE[d.jars[k]][0]} You put the lid back on, and take it with you.` };
    }
    if (s === 'gauge')
      return {
        same: 1,
        say: i
          ? null
          : HOT(d, st) === d.hot
            ? 'The red stuff has stopped exactly at the yellow arrow.'
            : 'A pipe comes through the wall from the kitchen. There is red stuff in the glass, with fire at the top, and ice at the bottom. Somebody has painted a yellow arrow on it.',
      };
    if (s === 'stand') {
      if (i) return null;
      if (!st.leg) return { same: 1, say: 'Just an umbrella stand now. No umbrellas. Why would there be umbrellas?' };
      st.leg = false;
      take(st, r, 'leg');
      return { snd: 'pop', say: 'It is not an umbrella. It is a spare wooden leg. It is nice and long.' };
    }
    if (s === 'sack') return { same: 1, say: 'Onions. They have been here so long that they have started to look back.' };
    return null;
  },
  plan(d, st) {
    if (st.asleep) return ['a', { s: 'door' }];
    if (has(st, 'a', 'cocoa')) return ['a', { s: 'polly', i: 'cocoa' }];
    if (has(st, 'b', 'cocoa')) return ['b', { s: 'hole', i: 'cocoa' }];
    if (st.done) return st.mug ? ['a', { s: 'mug' }] : has(st, 'a', 'mug') ? ['a', { s: 'pot', i: 'mug' }] : ['b', { s: 'hole', i: 'mug' }];
    if (st.pot.length < 3) {
      const j = d.jars.indexOf(d.need[st.pot.length]),
        k = 'jar' + j;
      return has(st, 'a', k) ? ['a', { s: 'pot', i: k }] : has(st, 'b', k) ? ['b', { s: 'hole', i: k }] : ['b', { s: k }];
    }
    if (HOT(d, st) !== d.hot) {
      for (const x of range(4))
        for (const y of range(4)) if (x * d.k[0] + y * d.k[1] === d.hot) return ['a', { s: st.knobs[0] !== x ? 'knob0' : 'knob1' }];
    }
    return has(st, 'a', 'leg')
      ? ['a', { s: 'pot', i: 'leg' }]
      : has(st, 'b', 'leg')
        ? ['b', { s: 'hole', i: 'leg' }]
        : ['b', { s: 'stand' }];
  },
  hint(d, st) {
    if (st.asleep) return ['go', 'She is fast asleep. What are you waiting for?'];
    if (st.done)
      return [
        'pour',
        'The cocoa is ready. Polly will not drink it out of a pot.',
        'Fill the mug from the pot, then give the mug to Polly.',
      ];
    if (st.pot.length < 3)
      return [
        'jars',
        'Polly is very tired and very cross. Is there anything in the kitchen about bedtime?',
        'The recipe does not say what to put in. It only says what each thing is LIKE. Who can open the jars?',
        'Open the jars in the cupboard until you find the right three. Pass them through the hatch, and put them in the pot in the same order as the recipe.',
      ];
    if (HOT(d, st) !== d.hot)
      return [
        'heat',
        'Try stirring it, and see what it is like. One of you has the knobs. Does anything move in the other room?',
        'The knobs move the red stuff in the glass tube. It has to stop at the yellow arrow. One of the knobs does more than the other.',
      ];
    return ['stir', 'It needs a stir, with something long.', 'There is something long in the umbrella stand.'];
  },
});

/* ---------- 3: the captain's cabin, and the steering room above it ---------- */
// The plan of the ship. Pirates are a bit deaf: they only hear a bell in the room they are in, or the one next door.
export const PLAN = [
    ['Bunks', 18, 18],
    ['Hall', 174, 18],
    ['Baths', 330, 18],
    ['Store', 18, 116],
    ['Stairs', 174, 116],
    ['Laundry', 330, 116],
    ['Engine', 18, 214],
    ['Jail', 174, 214],
    ['Cannons', 330, 214],
  ],
  DOORS = [
    [0, 1],
    [1, 2],
    [0, 3],
    [1, 4],
    [2, 5],
    [3, 6],
    [4, 5],
    [6, 7],
    [5, 8],
    [7, 8],
  ],
  JAIL = 7;
export const near = (a, b) => a === b || DOORS.some(([x, y]) => (x === a && y === b) || (x === b && y === a)),
  ring = (who, at) => who.map((x) => (near(x, at) ? at : x));
export const herd = (d, from) => {
  const seen = new Map([[from.join(), []]]),
    q = [from];
  while (q.length) {
    const w = q.shift(),
      path = seen.get(w.join());
    if (w.every((x) => x === JAIL)) return path;
    d.tubes.forEach((at, i) => {
      const n = ring(w, at);
      if (!seen.has(n.join())) {
        seen.set(n.join(), [...path, i]);
        q.push(n);
      }
    });
  }
  return null;
};
// However much they mess about, there must always be a way back. So check every place that the pirates could end up in.
export const always = (d) => {
  const seen = new Set([d.start.join()]),
    q = [d.start];
  while (q.length) {
    const w = q.shift();
    if (!herd(d, w)) return false;
    for (const at of d.tubes) {
      const n = ring(w, at);
      if (!seen.has(n.join())) {
        seen.add(n.join());
        q.push(n);
      }
    }
  }
  return true;
};
const FAMILY = [
    ['the big hat', 'Granny Pudding. Never took her hat off. Not even in the bath.'],
    ['the eye patch', 'Aunt Trifle. The patch is just for show. She has three spares.'],
    ['the beard', 'Uncle Crumble. It is ALL beard. There is no uncle left.'],
    ['the glasses', 'Cousin Custard. Reads a book every day. The same one.'],
  ],
  ARROW = {
    up: 'M40 14 L64 44 H50 V66 H30 V44 H16Z',
    down: 'M40 66 L64 36 H50 V14 H30 V36 H16Z',
    left: 'M14 40 L44 16 V30 H66 V50 H44 V64Z',
    right: 'M66 40 L36 16 V30 H14 V50 H36 V64Z',
  },
  LOOKS = { up: [0, -7], down: [0, 7], left: [-8, 0], right: [8, 0] };
export const face = (k, dir) => {
  const [x, y] = LOOKS[dir];
  return (
    `<rect x="4" y="4" width="112" height="140" rx="6" fill="#ffd45e" stroke="${K}" stroke-width="5"/><rect x="15" y="15" width="90" height="118" fill="${['#7fc4c9', '#c9a6e0', '#f0a07a', '#a6c98a'][k]}" stroke="${K}" stroke-width="3"/>` +
    p('M22 132 Q24 104 60 104 Q96 104 98 132Z', ['#8a3a6b', '#3a5a9a', '#5a7a3a', '#b5562f'][k], 4) +
    `<ellipse cx="60" cy="74" rx="28" ry="32" fill="#ffc9a3" stroke="${K}" stroke-width="4"/>` +
    (k === 2 ? p('M32 74 Q30 124 60 126 Q90 124 88 74 Q74 90 60 86 Q46 90 32 74Z', '#7a4a2a') : p('M50 92 Q60 98 70 92', 'none', 4)) +
    [48, 72]
      .map((cx, i) =>
        k === 1 && !i
          ? dot(cx, 66, 10, K, 2) + p('M34 52 L84 58', 'none', 3)
          : dot(cx, 66, 10, '#fff', 3) +
            `<circle cx="${cx + x * 0.62}" cy="${66 + y * 0.62}" r="4.6" fill="${K}"/>` +
            (k === 3 ? `<circle cx="${cx}" cy="66" r="13" fill="none" stroke="#c23a50" stroke-width="4"/>` : ''),
      )
      .join('') +
    (k === 0
      ? p('M20 48 Q60 30 100 48 L92 22 Q60 6 28 22Z', '#23264f') + dot(60, 28, 5, '#fff', 2)
      : k === 3
        ? p('M34 52 Q60 30 86 52', 'none', 7, '#e9a93a')
        : '')
  );
};
export const cabin = room({
  gap: { a: 'the basket on the rope', b: 'the basket on the rope' },
  tell: { a: 'Take the ship back.', b: 'Take the ship back.' },
  first: {
    a: "You are hiding in the captain's cabin. There is a basket on a rope, going up through the ceiling.",
    b: 'You are in the steering room, right above the cabin. A basket hangs down on a rope. On the wall is a plan of the whole ship, with some little colored lights on it.',
  },
  make(r) {
    const born = r.mix([1802, 1815, 1829, 1844]),
      look1 = range(4).map(() => r.pick(Object.keys(LOOKS))),
      o = { born, look1, hang: r.mix(range(4)), book: r.mix(range(4)) };
    for (let t = 0; t < 300; t++) {
      o.tubes = r.mix([JAIL, ...r.mix(range(9).filter((x) => x !== JAIL)).slice(0, 4)]);
      o.start = [r.int(0, 5), r.int(0, 8)];
      const n = herd(o, o.start)?.length;
      if (o.start[0] !== o.start[1] && !o.start.includes(JAIL) && n >= 4 && n <= 7 && always(o)) break;
    }
    return o;
  },
  fair: (d) => {
    const s = herd(d, d.start);
    return d.start[0] !== d.start[1] && s && s.length >= 4 && s.length <= 7 && always(d) && new Set(d.look1).size > 2;
  },
  init: (d) => ({ who: d.start, code: [], rang: null }),
  back: (d, st, r) =>
    r === 'a'
      ? `<rect width="800" height="440" fill="#7a3f55"/><path d="${range(17)
          .map((i) => `M${i * 50} 0 V378`)
          .join(
            ' ',
          )}" stroke="#6b3449" stroke-width="7"/><rect y="378" width="800" height="62" fill="#4a2a38"/>${p('M686 0 V60', 'none', 6, '#e0c08a')}`
      : `<rect width="800" height="440" fill="#2f5f74"/><path d="M0 330 H800" stroke="#244c5e" stroke-width="6"/><rect y="384" width="800" height="56" fill="#1f4253"/>`,
  spots(d, st, r) {
    if (r === 'a')
      return [
        ...d.hang.map((k, i) => [
          'face' + k,
          22 + i * 136,
          20,
          120,
          148,
          face(k, d.look1[k]),
          `A painting of somebody with ${FAMILY[k][0]}`,
        ]),
        ...range(5).map((i) => [
          'tube' + i,
          24 + i * 106,
          208,
          96,
          168,
          p('M48 168 V84', 'none', 26) +
            p('M48 168 V84', 'none', 17, '#c98a2e') +
            p('M4 12 Q48 -4 92 12 Q80 60 60 84 H36 Q16 60 4 12Z', '#ffd45e', 5) +
            `<ellipse cx="48" cy="14" rx="40" ry="10" fill="${K}"/>`,
          `Brass horn number ${i + 1}`,
        ]),
        [
          'hole',
          612,
          50,
          150,
          118,
          p('M20 40 Q75 -10 130 40', 'none', 6, '#e0c08a') +
            p('M12 40 H138 L122 110 H28Z', '#c9935a', 5) +
            p('M18 62 H132 M24 86 H126 M52 42 L58 108 M98 42 L92 108', 'none', 4, '#8a5a36'),
          'A basket on a rope',
        ],
        [
          'desk',
          572,
          214,
          214,
          178,
          box(6, 60, 202, 24, '#a8683f') +
            box(18, 84, 74, 90, '#8a5030') +
            box(122, 84, 74, 90, '#8a5030') +
            p('M56 56 L120 44 L176 58 L112 66Z', '#fffdf6') +
            p('M176 40 q-10 -30 14 -36 q-2 22 -14 36Z', '#7fc4f0'),
          "The captain's desk",
        ],
      ];
    const lit = st.rang;
    return [
      [
        'book',
        20,
        18,
        280,
        206,
        `<g>${box(4, 4, 272, 198, '#fffdf6', 6, 5)}${txt(140, 30, 'MY SCARY FAMILY', 17)}${d.book
          .map((k, i) => {
            const w = FAMILY[k][1].split(' '),
              ls = [];
            for (const x of w) ls.at(-1)?.length + x.length < 31 ? (ls[ls.length - 1] += ` ${x}`) : ls.push(x);
            return (
              txt(14, 53 + i * 38, `${d.born[k]}: ${ls[0]}`, 13, K, 'start') +
              ls
                .slice(1)
                .map((t, q) => txt(52, 68 + i * 38 + q * 13, t, 13, '#5a4a5f', 'start'))
                .join('')
            );
          })
          .join('')}</g>`,
        'A notebook',
      ],
      [
        'safe',
        20,
        240,
        280,
        62,
        box(4, 4, 272, 54, '#6b7690', 10, 5) +
          (st.open
            ? txt(140, 38, 'OPEN', 20, '#bff0a8')
            : txt(66, 37, 'OLDEST FIRST', 14, '#fff') +
              range(4)
                .map((i) => dot(152 + i * 32, 31, 11, i < st.code.length ? '#ffd45e' : '#2a3044', 4))
                .join('')),
        'A safe',
      ],
      ...(st.open
        ? []
        : Object.keys(ARROW).map((k, i) => [
            'go' + k,
            22 + i * 70,
            308,
            66,
            66,
            box(3, 3, 60, 60, '#f3e0bd', 12, 5) + `<g transform="scale(.82)">${p(ARROW[k], '#c23a50', 3)}</g>`,
            `The ${k} button`,
          ])),
      [
        'plan',
        316,
        18,
        468,
        316,
        `<rect x="3" y="3" width="462" height="310" rx="10" fill="#123244" stroke="${K}" stroke-width="6"/>` +
          DOORS.map(([a, b]) => {
            const [, x, y] = PLAN[a],
              [, u, v] = PLAN[b];
            return `<path d="M${x + 60} ${y + 37} L${u + 60} ${v + 37}" stroke="#8fd3e6" stroke-width="15"/>`;
          }).join('') +
          PLAN.map(
            ([n, x, y], i) =>
              `<rect x="${x}" y="${y}" width="120" height="74" rx="9" fill="${lit === i ? '#ffe9a0' : i === JAIL ? '#7a4a5a' : '#2f6f88'}" stroke="#8fd3e6" stroke-width="4"/>${txt(x + 60, y + 21, n, 15, lit === i ? K : '#e9fdff')}`,
          ).join('') +
          st.who
            .map((at, i) => {
              const [, x, y] = PLAN[at];
              return i
                ? `<g transform="translate(${x + 82} ${y + 48})">${dot(0, 0, 14, '#ff8fb8', 4)}${p('M-17 -9 H17 M-11 -10 Q0 -26 11 -10Z', K, 3)}</g>`
                : `<g transform="translate(${x + 32} ${y + 48})">${[
                    [-11, 4],
                    [11, 4],
                    [0, -7],
                  ]
                    .map(([a, b]) => dot(a, b, 8.5, '#8be08f', 3))
                    .join('')}</g>`;
            })
            .join(''),
        'The plan of the ship',
      ],
      [
        'slam',
        316,
        344,
        150,
        82,
        box(6, 6, 138, 70, '#c23a50', 14, 6) + txt(75, 36, 'JAIL', 20, '#fff') + txt(75, 60, 'DOOR', 20, '#fff'),
        'A big red button',
      ],
      [
        'hole',
        500,
        340,
        120,
        92,
        p('M16 32 Q60 -10 104 32', 'none', 6, '#e0c08a') +
          p('M10 32 H110 L98 86 H22Z', '#c9935a', 5) +
          p('M14 50 H106 M20 68 H100', 'none', 4, '#8a5a36'),
        'A basket on a rope',
      ],
      [
        'wheel',
        668,
        340,
        100,
        94,
        range(8)
          .map(
            (i) =>
              `<path d="M50 47 L${50 + Math.cos(i * 0.785) * 44} ${47 + Math.sin(i * 0.785) * 44}" stroke="${K}" stroke-width="8" stroke-linecap="round"/>`,
          )
          .join('') +
          `<circle cx="50" cy="47" r="28" fill="none" stroke="#c9793a" stroke-width="11"/>` +
          dot(50, 47, 9, '#ffd45e'),
        "The ship's wheel",
      ],
    ];
  },
  poke(d, st, r, s, i) {
    if (r === 'a') {
      if (/^face/.test(s)) {
        const k = +s.slice(4);
        return {
          same: 1,
          say: i
            ? 'You are not going to throw things at a painting.'
            : [
                'A lady in a very big hat. She is not looking at you. She is looking at something else.',
                'Somebody with an eye patch. The other eye is looking off to one side of things.',
                'Somewhere in that beard there is a person. The eyes are pointing at something.',
                'Somebody in glasses. It is a bit creepy, how the eyes never move.',
              ][k],
        };
      }
      if (/^tube/.test(s)) {
        const k = +s.slice(4);
        if (!i)
          return {
            same: 1,
            say: 'You shout "HELLO?" into the horn. It goes off down a pipe, somewhere into the ship, and gets smaller, and smaller, and is gone. You need something much LOUDER.',
          };
        if (i !== 'bell') return { same: 1, say: 'It would get stuck.' };
        const at = d.tubes[k],
          was = st.who.join();
        st.rang = at;
        st.who = ring(st.who, at);
        tell(
          st,
          'b',
          was === st.who.join()
            ? `DING-A-LING! A light comes on in ${PLAN[at][0] === 'Bunks' || PLAN[at][0] === 'Baths' || PLAN[at][0] === 'Cannons' || PLAN[at][0] === 'Stairs' ? 'the' : 'the'} ${low(PLAN[at][0])}. Nobody comes.`
            : `DING-A-LING! A light comes on in the ${low(PLAN[at][0])}. Somebody shouts "DINNER!" and there is a lot of running.`,
        );
        return {
          snd: 'done',
          say:
            was === st.who.join()
              ? 'DING-A-LING-A-LING! It goes echoing off down the pipe. You wait. Nothing.'
              : 'DING-A-LING-A-LING! It goes echoing off down the pipe. Far away, somebody shouts "DINNER!" You hear running.',
        };
      }
      if (s === 'desk')
        return {
          same: 1,
          say: 'His diary is open. "Day 1: stole a submarine. Day 2: the crew only ever listen to one thing, and it is DINNER. They are far too lazy to go any further than the next room for it, though."',
        };
      if (s === 'hole') return { same: 1, say: 'You give the rope a tug. Somebody upstairs tugs back.' };
      return null;
    }
    if (s === 'book')
      return {
        same: 1,
        say: 'It belongs to the captain. His whole family is in there, and when they were all born. He has put them in no order at all.',
      };
    if (s === 'safe')
      return {
        same: 1,
        say: st.open
          ? 'Empty, apart from some crumbs.'
          : 'It has no numbers. Just four arrows. Four little lights. And a label: OLDEST FIRST.',
      };
    if (/^go/.test(s) && !i) {
      const k = s.slice(2);
      st.code.push(k);
      if (st.code.length < 4)
        return { snd: 'pop', say: `Beep. ${['One', 'Two', 'Three'][st.code.length - 1]} light${st.code.length > 1 ? 's' : ''} on.` };
      const want = range(4)
        .sort((x, y) => d.born[x] - d.born[y])
        .map((x) => d.look1[x]);
      if (want.join() === st.code.join()) {
        st.open = true;
        take(st, r, 'bell');
        return {
          snd: 'fanfare',
          say: 'CLUNK. The safe swings open. Inside, on a velvet cushion, is a DINNER BELL. It must be the most precious thing he has.',
        };
      }
      st.code = [];
      return { snd: 'oops', say: 'Blup-blup-blup. All four lights go out. That was not it.' };
    }
    if (s === 'plan')
      return {
        same: 1,
        say:
          st.rang === null
            ? 'It is the whole ship. The green lights are pirates. The pink one in the hat must be Captain Pudding.'
            : 'The green lights are pirates. The pink one in the hat is Captain Pudding. The room that lit up is where the bell came out.',
      };
    if (s === 'slam') {
      if (i) return null;
      const n = st.who.filter((x) => x === JAIL).length;
      if (n === 2) return { won: true, snd: 'fanfare', say: 'CLAAANG!' };
      return {
        same: 1,
        say: n
          ? 'You nearly press it. But one lot of them is still running around loose!'
          : 'CLANG. The jail door slams shut, and opens again. There was nobody in there.',
      };
    }
    if (s === 'wheel') return { same: 1, say: 'You could steer. But not with a ship full of pirates.' };
    if (s === 'hole') return { same: 1, say: 'You give the rope a tug. Somebody downstairs tugs back.' };
    return null;
  },
  plan(d, st) {
    if (!st.open) {
      const want = range(4)
          .sort((x, y) => d.born[x] - d.born[y])
          .map((x) => d.look1[x]),
        ok = st.code.every((c, i) => c === want[i]);
      return ['b', { s: 'go' + (ok ? want[st.code.length] : 'up') }];
    }
    if (st.who.every((x) => x === JAIL)) return ['b', { s: 'slam' }];
    if (has(st, 'b', 'bell')) return ['b', { s: 'hole', i: 'bell' }];
    return ['a', { s: 'tube' + herd(d, st.who)[0], i: 'bell' }];
  },
  hint(d, st) {
    if (!st.open)
      return [
        'safe',
        'The safe only has arrows on it. Is anything in the other room pointing somewhere?',
        'Look very closely at the paintings. Where are they all looking?',
        'The notebook says who is the oldest, and what they look like. The paintings show which way each of them is looking. Press the arrows in that order, oldest first.',
      ];
    if (st.who.every((x) => x === JAIL)) return ['slam', 'They are all in the jail! Quick! What does that big red button do?'];
    if (has(st, 'b', 'bell'))
      return [
        'bell',
        'That bell is very loud. Who has got something to ring it into?',
        'Put the bell in the basket, and send it down. Then try ringing it into one of the horns.',
      ];
    return [
      'herd',
      'Ring the bell into a horn, and ask what happens on the plan. Then try another one.',
      'Each horn comes out in a different room. Pirates will run to the bell, but only if they are in the room next door. Work out which horn is which.',
      'Lead them to the jail, one room at a time. The green ones and the captain do not have to go together.',
    ];
  },
});
