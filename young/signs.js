// The picture for every choice in the picture stories. A picture always shows the real thing: a stinky cake is that cake with a smell, and "ate it" is her eating it.
// Nothing stands for something else, because a five-year-old who cannot read has only the picture to go by.
import { h } from '../js/ui.js';
import { puppet, names } from '../story/puppets.js';
import { join } from './cast.js';
join();
const drawn = new Set(names()),
  EXTRA = {
    eat: ['noodles', 'mouth'],
    fart: ['fart', 'seat'],
    dance: ['note', 'up'],
    head: ['melon', 'head'],
    sing: ['mic', 'side'],
    turn: ['bubbles', 'all'],
    cry: ['tear', 'eyes'],
    kiss: ['lips', 'side'],
    fly: ['bubbles', 'under'],
    throw: ['fish', 'far'],
    sleep: ['moon', 'up'],
    poop: ['poop', 'seat'],
    laugh: ['mouth', 'up'],
    wear: ['undies', 'low'],
    sneeze: ['snot', 'side'],
    burp: ['bubbles', 'side'],
    jump: ['leap', 'floor'],
    spin: ['whirl', 'round'],
    fall: ['bump', 'up'],
    hug: ['chicken', 'hold'],
    wash: ['sock', 'low'],
    ride: ['pig', 'mount'],
    chase: ['chicken', 'ahead'],
    swim: ['waves', 'floor'],
    show: ['bubbles', 'up'],
  };
const svg = (n, box, d) => {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('viewBox', box);
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = d;
    return s;
  },
  K = '#2a1838';
// Faces, for how a birthday was.
const face = (skin, more) => svg('f', '-54 -54 108 108', `<circle r="48" fill="${skin}" stroke="#fffaf4" stroke-width="7"/>${more}`),
  eye = (x, y = -12, r = 7) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${K}"/>`,
  line = (d, w = 6, c = K) =>
    `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const FACES = {
  good: () => face('#ffd45e', eye(-17) + eye(17) + line('M-22 12 Q0 34 22 12')),
  happy: () =>
    face(
      '#ffd45e',
      line('M-27 -10 Q-18 -22 -9 -10 M9 -10 Q18 -22 27 -10') +
        `<path d="M-26 6 H26 Q22 36 0 36 Q-22 36 -26 6Z" fill="${K}"/><path d="M-13 27 Q0 16 13 27 Q8 35 0 35 Q-8 35 -13 27Z" fill="#ff5d7e"/>`,
    ),
  funny: () =>
    face(
      '#ffd45e',
      line('M-29 -17 L-13 -9 L-29 -1 M29 -17 L13 -9 L29 -1') +
        `<path d="M-24 8 H24 Q20 38 0 38 Q-20 38 -24 8Z" fill="${K}"/><path d="M-20 9 H20 V16 H-20Z" fill="#fff"/><path d="M-42 -6 q-9 14 0 18 q9 -4 0 -18Z M42 -6 q-9 14 0 18 q9 -4 0 -18Z" fill="#5bbdf0"/>`,
    ),
  weird: () =>
    face(
      '#c9a6ff',
      `<circle cx="-17" cy="-11" r="14" fill="#fff"/><circle cx="17" cy="-9" r="9" fill="#fff"/>${eye(-13, -8, 6)}${eye(14, -11, 4)}` +
        line('M-20 20 Q-10 8 0 20 T20 18') +
        line('M-30 -32 L-10 -34 M8 -26 L28 -34', 5),
    ),
  gross: () =>
    face(
      '#a9d65f',
      line('M-27 -16 L-12 -9 M27 -16 L12 -9') +
        eye(-18, -5, 5) +
        eye(18, -5, 5) +
        line('M-20 14 Q0 4 20 14') +
        '<path d="M-8 11 H10 V30 Q1 42 -8 30Z" fill="#ff7f9c"/>',
    ),
  stinky: () =>
    face(
      '#ffd45e',
      line('M-26 -14 L-12 -8 L-26 -2 M26 -14 L12 -8 L26 -2') +
        line('M-14 22 Q0 12 14 22') +
        `<path d="M-9 -2 H9 V14 H-9Z" fill="#8fc9e8" stroke="${K}" stroke-width="4"/>` +
        line('M-46 34 q-9 -9 0 -18 M46 34 q9 -9 0 -18', 5, '#7fae3a'),
    ),
};
const RAYS = () =>
    svg(
      'r',
      '0 0 100 100',
      Array.from({ length: 12 }, (_, i) => `<path d="M50 2 L54 17 H46Z" fill="#ffc23d" transform="rotate(${i * 30} 50 50)"/>`).join(''),
    ),
  ITCH = () =>
    svg(
      'i',
      '0 0 100 100',
      `${line('M14 26 l12 8 l-12 8 l12 8 M86 26 l-12 8 l12 8 l-12 8', 6, '#e8483f')}${[
        [36, 40],
        [60, 52],
        [44, 66],
        [66, 34],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#e8483f"/>`)
        .join('')}`,
    ),
  UP = () => svg('u', '0 0 40 100', line('M20 92 V12 M7 26 L20 10 L33 26 M7 78 L20 94 L33 78', 7, '#7a3aa0'));
// The marks that a cartoon makes when somebody moves.
const LEAP = () =>
    svg(
      'l',
      '0 0 100 40',
      `<ellipse cx="50" cy="32" rx="34" ry="6" fill="#2a183830"/>${line('M22 18 V4 M50 20 V2 M78 18 V4', 7, '#7a3aa0')}`,
    ),
  WHIRL = () =>
    svg(
      'w',
      '0 0 100 100',
      line('M10 62 C6 84 40 96 66 88 C96 80 100 60 84 52 M84 52 l-4 18 M84 52 l16 10', 7, '#7a3aa0') +
        line('M88 30 C80 12 40 6 18 22', 7, '#7a3aa0'),
    ),
  BUMP = () =>
    svg(
      'b',
      '0 0 100 100',
      '<path d="M50 4 L60 32 L92 20 L74 48 L98 66 L66 66 L58 96 L42 68 L10 82 L26 54 L2 36 L36 34Z" fill="#ffc23d" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>',
    ),
  WAVES = () =>
    svg(
      'v',
      '0 0 100 44',
      '<path d="M0 16 Q12 2 25 16 T50 16 T75 16 T100 16 V44 H0Z" fill="#4aa3e0"/>' +
        line('M6 30 Q14 22 22 30 T38 30 M58 32 Q66 24 74 32 T90 32', 5, '#d9f0ff'),
    );
const MADE = { leap: LEAP, whirl: WHIRL, bump: BUMP, waves: WAVES, rays: RAYS, itch: ITCH, up: UP },
  art = (n) => (MADE[n] ? MADE[n]() : puppet(drawn.has(n) ? n : 'poop'));
export const pic = (n) => {
  const s = h('span', { class: 'yg-pic' });
  s.append(art(n));
  return s;
};
// Somebody or something, and one more thing that goes with it.
const duo = (a, b, at, look = '', style = '') => {
  const s = h(
    'span',
    { class: `yg-pic yg-do yg-do-${look}` },
    h('span', { class: 'yg-doer', style }),
    b ? h('span', { class: `yg-extra yg-x-${at}` }) : null,
  );
  s.firstChild.append(art(a));
  if (b) s.lastChild.append(art(b));
  return s;
};
const ALONE = ['dance', 'sing', 'cry', 'fly', 'sneeze', 'burp', 'jump', 'spin', 'fall', 'swim', 'sleep', 'fart', 'poop'];
export const doing = (k, who, thing) => {
  if (k === 'laugh') {
    const s = duo(who, 'poop', 'up', k);
    s.lastChild.replaceChildren(FACES.funny());
    return s;
  }
  const s = did(k, who, thing);
  if (k === 'wash') s.append(h('span', { class: 'yg-extra yg-x-suds' }, puppet('bubbles')));
  if (k === 'kiss' && thing) s.append(h('span', { class: 'yg-extra yg-x-peck' }, puppet('lips')));
  return s;
};
const did = (k, who, thing) => duo(who, !ALONE.includes(k) && thing ? thing : EXTRA[k][0], EXTRA[k][1], k);
const like = {
  // how something is: always that very thing
  big: (n) => duo(n, null, '', '', 'inset:-7% -7% -7% -7%'),
  small: (n) => duo(n, null, '', '', 'inset:46% 26% 2% 26%'),
  stinky: (n) => duo(n, 'fart', 'seat', 'smelly'),
  yummy: (n) => duo(n, 'flower', 'up'),
  tall: (n) => duo(n, 'up', 'pole', '', 'inset:0 22% 0 10%;transform:scale(.8,1.3)'),
  ugly: (n) => duo(n, 'booger', 'up', '', 'inset:12% 6% 0;filter:hue-rotate(70deg) saturate(.7) brightness(.85);transform:rotate(-9deg)'),
  hot: (n) => duo(n, 'fire', 'fire'),
  red: (n) => {
    const s = duo(n),
      q = s.querySelector('svg');
    q.innerHTML = q.innerHTML.replaceAll('#ffcdb0', '#f0443e').replaceAll('#e09a78', '#a81f28').replaceAll('#ff9d8f', '#ff8a80');
    return s;
  },
  bright: (n) => duo(n, 'rays', 'back', '', 'inset:20%;filter:brightness(1.12)'),
  itchy: (n) => duo(n, 'itch', 'all'),
};
const SIGN = {
  'cake adj': (id) => like[id]('cake'),
  'lava adj': (id) => like[id]('butt'),
  'cake best': (id) => {
    const s = h('span', { class: 'yg-pic' });
    s.append(FACES[id]());
    return s;
  },
  'cake react': (id, p) => (id === 'runs' ? duo(p.who, 'toilet', 'sit') : id === 'poop' ? duo(p.who, 'poop', 'big') : doing(id, p.who)),
  'loo act': (id, p) =>
    ({
      fart: () => doing('fart', p.who),
      sing: () => doing('sing', p.who),
      poop: () => doing('poop', p.who),
      tea: () => duo(p.who, 'tea', 'side'),
      flush: () => duo('toilet', 'water', 'up'),
      tofu: () => duo(p.who, 'tofu', 'far', 'throw'),
    })[id](),
  'lava use': (id) =>
    ({
      bread: () => duo('butt', 'bread', 'head'),
      noodles: () => duo('butt', 'noodles', 'head'),
      fireworks: () => duo('butt', 'fireworks', 'head'),
      bath: () => pic('bath'),
      read: () => pic('book'),
      rocket: () => duo('butt', 'rocket', 'head'),
    })[id](),
  'hunt task': (id, p) =>
    ({
      booger: () => doing('eat', p.who, 'booger'),
      kiss: () => duo('butt', 'lips', 'up'),
      undies: () => duo('undies', 'bubbles', 'up'),
      sing: () => doing('sing', p.who),
      nails: () => duo('foot', 'scissors', 'side'),
      dance: () => doing('dance', p.who),
    })[id](),
  'hunt smell': (id) => ({ feet: () => pic('foot'), dinofart: () => duo('dino', 'fart', 'seat') })[id]?.() || pic(id),
  'hunt loot': (id) => pic({ farts: 'fart' }[id] || id),
  'hunt keep': (id, p) => {
    const l = { farts: 'fart' }[p.loot] || p.loot;
    return {
      head: () => doing('head', p.who, l),
      ate: () => doing('eat', p.who, l),
      mom: () => duo('mom', l, 'side'),
      school: () => duo('school', l, 'low'),
      bed: () => duo('bed', l, 'head'),
      wear: () => doing('wear', p.who, l),
    }[id]();
  },
  'cake place': (id) => pic({ gramhead: 'grandma' }[id] || id),
  'lava out': (id) => pic({ buns: 'bun' }[id] || id),
  'lava wear': (id) => pic({ ice: 'icepants' }[id] || id),
};
// play, slot and choice, and what she has picked so far.
const STANDS = { gramhead: 'grandma', bigfoot: 'elephant' }; // on somebody's head, on somebody's back
export const sign = (play, slot, id, pick) => (SIGN[`${play} ${slot}`] ? SIGN[`${play} ${slot}`](id, pick) : pic(STANDS[id] || id));

// For the ready-made tales: if she is choosing what somebody does, then the picture is that somebody doing it.
export const taleSign = (g, id, p) => {
  const a = g.act({ ...p, [g.slot]: id });
  return a.does === id ? doing(id, a.who, a.thing) : pic(STANDS[id] || id);
};
export const big = (n) => like.big(n),
  small = (n) => like.small(n),
  dyed = (n, ...c) => {
    const s = pic(n),
      q = s.querySelector('svg');
    for (let i = 0; i < c.length; i += 2) q.innerHTML = q.innerHTML.replaceAll(c[i], c[i + 1]);
    return s;
  };
