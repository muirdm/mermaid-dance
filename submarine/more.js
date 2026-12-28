// More two-player puzzles. No kind is ever used twice on the voyage, because the fun is in working out HOW to talk about it, and that only happens once.
// So each of these needs a different way of telling each other things: noises, drawings, nods, no numbers, no words at all. See kinds.js for how a kind is built.
import { h, btn } from '../js/ui.js';
import * as audio from '../js/audio.js';
import { save } from '../js/store.js';
import { pic, thing, NAME, THINGS } from './art.js';
const range = (n) => Array.from({ length: n }, (_, i) => i),
  K = '#2a1838',
  bad = (st, msg, tip) => ({ st, bad: [msg, tip] }),
  other = (r) => (r === 'a' ? 'b' : 'a'),
  cap = (s) => s[0].toUpperCase() + s.slice(1),
  two = (f) => ({ a: (host, d, ctx) => f(host, d, ctx, 'a'), b: (host, d, ctx) => f(host, d, ctx, 'b') }),
  both = (...t) => ({ a: t, b: t });
const ink = (w = 4) => `stroke="${K}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`,
  lab = (t) => h('p', { class: 'lab ctr' }, t),
  tap1 = (cls, key, v, label, svg, on, more = {}) =>
    h('button', { type: 'button', class: cls, [`data-${key}`]: v, 'aria-label': label, onclick: on, html: svg, ...more });

/* ---------- sandwich: one torn order, and half of the food each ---------- */
const FOOD = {
  toast: ['Toast', '#e0a75a'],
  lettuce: ['Lettuce', '#7cc95a'],
  jam: ['Jam', '#e0405f'],
  cheese: ['Cheese', '#ffcf4a'],
  fish: ['Fish fingers', '#f09a4a'],
  pickle: ['Pickles', '#4f9a48'],
  seaweed: ['Seaweed', '#2f6f63'],
  cream: ['Whipped cream', '#fff6ea'],
};
const layer = (k, y) => {
  const c = FOOD[k][1],
    q = (d, f = c) => `<path d="${d}" fill="${f}" ${ink(3)}/>`;
  return `<g transform="translate(0 ${y})">${
    {
      toast:
        q('M16 2 H164 Q172 11 164 20 H16 Q8 11 16 2Z') +
        '<path d="M34 9 h.1 M70 13 h.1 M112 8 h.1 M146 13 h.1" stroke="#a8702c" stroke-width="5" stroke-linecap="round"/>',
      lettuce: q(
        'M8 8 Q20 -2 32 7 Q46 -3 60 7 Q74 -3 88 7 Q102 -3 116 7 Q130 -3 144 7 Q160 -3 172 8 Q166 22 150 15 Q136 24 122 15 Q108 24 94 15 Q80 24 66 15 Q52 24 38 15 Q18 22 8 8Z',
      ),
      jam: q('M14 6 H166 Q174 16 160 18 Q150 32 142 18 H96 Q88 36 80 18 H42 Q34 26 28 18 Q8 18 14 6Z'),
      cheese:
        q('M10 5 H170 L150 18 H30Z') + '<circle cx="62" cy="11" r="3.500" fill="#d99a1e"/><circle cx="112" cy="12" r="3" fill="#d99a1e"/>',
      fish: range(4)
        .map((i) => q(`M${14 + i * 39} 4 h33 v14 h-33Z`))
        .join(''),
      pickle: range(5)
        .map(
          (i) =>
            `<ellipse cx="${26 + i * 32}" cy="11" rx="15" ry="8" fill="${c}" ${ink(3)}/><path d="M${20 + i * 32} 11 h.1 M${30 + i * 32} 12 h.1" stroke="#cfe8a0" stroke-width="4" stroke-linecap="round"/>`,
        )
        .join(''),
      seaweed: q('M12 6 L168 6 L160 16 L148 10 L134 18 L118 10 L100 18 L84 10 L66 18 L50 10 L34 18 L22 10Z'),
      cream: q('M12 18 Q4 6 24 6 Q34 -6 50 5 Q66 -8 84 5 Q100 -8 118 5 Q136 -6 148 5 Q176 4 168 18Z'),
    }[k]
  }</g>`;
};
const stack = (list, n) =>
  pic(
    `<ellipse cx="90" cy="${n * 20 + 26}" rx="86" ry="10" fill="#dfe9ee" ${ink(3)}/>${list.map((k, i) => (k ? layer(k, (n - i) * 20 - 2) : k === null ? `<path d="M20 ${(n - i) * 20 + 2} q20 -8 44 2 q30 9 52 -2 q30 -7 46 4 q8 12 -20 13 q-40 6 -70 0 q-60 4 -52 -17Z" fill="#b98a5a" opacity=".8"/><text x="90" y="${(n - i) * 20 + 15}" text-anchor="middle" font-family="Andika" font-weight="700" font-size="14" fill="#fff6ea">gravy</text>` : '')).join('')}`,
    `-4 0 188 ${n * 20 + 42}`,
    'qstack',
  );
export const sandwich = {
  both: true,
  tell: { a: 'An order for one sandwich. There is gravy all over it.', b: 'An order for one sandwich. There is gravy all over it.' },
  hints: both(
    'You are both making the SAME sandwich, from the bottom up. You can each read a different half of the order, and you each have different food.',
    'Say it by number: "Number one is jam. Is that one of yours? I cannot read number two."',
  ),
  make(r, lv) {
    const ks = r.mix(Object.keys(FOOD)),
      n = 6 + lv,
      mine = { a: ks.slice(0, 4), b: ks.slice(4) },
      want = [];
    while (want.length < n) {
      const k = r.pick(ks);
      if (k !== want.at(-1) && want.filter((x) => x === k).length < 2) want.push(k);
    }
    const see = want.map(() => r.int(0, 1));
    return { want, mine, see, n };
  },
  fair: (d) =>
    ['a', 'b'].every((k, i) => {
      const s = d.want.filter((_, j) => d.see[j] === i);
      return s.length >= 3 && s.filter((x) => !d.mine[k].includes(x)).length >= 2;
    }),
  init: () => ({ n: 0 }),
  plan: (d, st) => [d.mine.a.includes(d.want[st.n]) ? 'a' : 'b', { k: d.want[st.n] }],
  tap: (d, a) => [['click', `.qfood[data-k="${a.k}"]`]],
  act(d, st, a, role) {
    if (!d.mine[role].includes(a.k) && !d.solo) return null;
    if (a.k !== d.want[st.n])
      return bad(st, `${FOOD[a.k][0]}? The toaster throws it at the wall.`, `You are up to number ${st.n + 1}. Who can read that one?`);
    return { st: { n: st.n + 1 }, won: st.n + 1 === d.n };
  },
  view: two((host, d, ctx, me) => {
    const plate = h('div', { class: 'qplate' }),
      seen = d.want.map((k, i) => (d.see[i] === (me === 'a' ? 0 : 1) ? k : null));
    host.append(
      h(
        'div',
        { class: 'split' },
        h(
          'div',
          { class: 'page qorder' },
          h('h3', {}, 'The order'),
          h('ol', { reversed: true }, seen.map((k) => h('li', { class: k ? '' : 'qgone' }, k ? FOOD[k][0] : 'gravy')).reverse()),
        ),
        h('div', { class: 'col ctr' }, h('h3', {}, 'The sandwich so far'), plate),
      ),
      h('h3', { class: 'ctr' }, 'Your food'),
      h(
        'div',
        { class: 'row mid' },
        d.mine[me].map((k) =>
          h(
            'button',
            {
              type: 'button',
              class: 'qfood',
              'data-k': k,
              onclick: () => {
                audio.pop();
                ctx.do({ k });
              },
            },
            h('span', { html: pic(layer(k, 6), '0 0 180 34') }),
            FOOD[k][0],
          ),
        ),
      ),
    );
    return (st) => {
      plate.innerHTML = stack(d.want.slice(0, st.n), d.n);
    };
  }),
};

/* ---------- pump: you, me, you, me ---------- */
export const pump = {
  live: true,
  both: true,
  tell: {
    a: 'Two bells, one in each room. She only hears it if you take turns.',
    b: 'Two bells, one in each room. She only hears it if you take turns.',
  },
  hints: both(
    'Ding, then dong, then ding, then dong. One of you rings, and then the other one. Never twice in a row, and never stop.',
    'Say it out loud together, like a clock: "Me, you, me, you." It gets faster!',
  ),
  make: (r, lv) => ({ need: 14 + lv * 4 }),
  init: () => ({ n: 0, who: null, at: 0 }),
  limit: (d, n) => 2400 - (1100 * n) / d.need,
  act(d, st, a, role, now, w = { at: 0, of: 1 }) {
    if (w.of > 1 && st.t?.[role] !== undefined && st.t[role] !== w.at) return { st, nice: 'You two take turns with this bell, as well.' };
    const t = w.of > 1 ? { ...st.t, [role]: (w.at + 1) % w.of } : st.t,
      who = d.solo && (a.as === 'a' || a.as === 'b') ? a.as : role,
      gap = now - st.at,
      back = Math.max(0, st.n - 4);
    if (st.n && who === st.who) return { st: { n: back, who, at: now, t }, nice: 'Twice in a row! She rolls over. Take turns.' };
    if (st.n && gap > pump.limit(d, st.n))
      return { st: { n: back, who, at: now, t }, nice: 'Too slow. She has nodded off again. Keep it going!' };
    return { st: { n: st.n + 1, who, at: now, t }, won: st.n + 1 >= d.need };
  },
  plan: (d, st) => [st.who === 'a' ? 'b' : 'a', {}],
  tap: () => [['click', '.qbell']],
  view: two((host, d, ctx, me) => {
    const eye = h('div', { class: 'qeye' }),
      bell = (as) => {
        const ring = (b) => {
          b.classList.remove('rang');
          void b.offsetWidth;
          b.classList.add('rang');
          audio.note((as || me) === 'a' ? 76 : 69, 0, 0.5);
          ctx.do(d.solo ? { as } : {});
        };
        return h('button', {
          type: 'button',
          class: `qbell${as ? ` q${as}` : ''}`,
          'aria-label': 'Ring the bell',
          onpointerdown: (e) => {
            if (!e.button) ring(e.currentTarget);
          },
          onclick: (e) => {
            if (!e.detail) ring(e.currentTarget);
          },
          html: pic(
            `<path d="M50 14 C24 16 26 50 14 78 H86 C74 50 76 16 50 14Z" fill="${(as || me) === 'a' ? '#ffd45e' : '#ff9d7a'}" ${ink(5)}/><circle cx="50" cy="88" r="9" fill="#c98a2e" ${ink(4)}/><path d="M50 14 V4" ${ink(6)}/><path d="M34 32 Q30 46 27 60" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/>`,
          ),
        });
      },
      bells = d.solo ? [bell('a'), bell('b')] : [bell(null)],
      word = h('p', { class: 'pulled' });
    let was = -1;
    host.append(eye, h('div', { class: 'row mid' }, bells), word);
    return (st) => {
      const k = st.n / d.need,
        open = 6 + k * 62;
      eye.innerHTML = pic(
        `<path d="M0 0 H300 V170 H0Z" fill="#5f7fa8"/><path d="M30 92 Q150 ${92 - open} 270 92 Q150 ${92 + open} 30 92Z" fill="#fff" ${ink(6)}/><clipPath id="qlid"><path d="M30 92 Q150 ${92 - open} 270 92 Q150 ${92 + open} 30 92Z"/></clipPath><g clip-path="url(#qlid)"><circle cx="150" cy="92" r="34" fill="#3f6fb0"/><circle cx="150" cy="92" r="18" fill="${K}"/><circle cx="160" cy="82" r="7" fill="#fff"/></g><path d="M60 30 Q150 ${18 - k * 12} 240 30" fill="none" ${ink(8)}/>`,
        '0 0 300 170',
      );
      if (st.n > was && was >= 0 && st.who !== me && !d.solo) audio.note(me === 'a' ? 69 : 76, 0, 0.35);
      was = st.n;
      const mine = st.who !== me;
      word.textContent = !st.n
        ? 'Somebody has to start.'
        : d.solo
          ? `Now the ${st.who === 'a' ? 'orange' : 'yellow'} one!`
          : mine
            ? 'NOW YOU!'
            : 'Now them...';
      word.classList.toggle('hot', !!st.n && (mine || d.solo));
    };
  }),
};

/* ---------- tiles: a window made of pieces that are all the wrong way around ---------- */
const TILE = [
    '<path d="M0 0 H100 A100 100 0 0 1 0 100Z"/>',
    '<path d="M0 0 H100 L0 100Z"/>',
    '<path d="M0 0 H100 V36 H36 V100 H0Z"/>',
    '<path d="M0 0 H50 A50 50 0 0 1 50 100 H0Z"/>',
  ],
  GLASS = ['#f0604f', '#4f97ea', '#ffcf4a', '#5fb866'];
const glass = (t, r) =>
  pic(
    `<rect width="100" height="100" fill="#fffdf6"/><g transform="rotate(${r * 90} 50 50)" fill="${GLASS[t.c]}">${TILE[t.s]}</g><rect width="100" height="100" fill="none" ${ink(6)}/>`,
  );
export const tiles = {
  tell: {
    a: 'The lid is a little stained glass window. Every piece has been turned.',
    b: 'A postcard. It shows the lid of the box, on a better day.',
  },
  hints: {
    a: [
      'The pieces are all in the right places, but each one is turned the wrong way. Tap a piece to turn it. The other player can see how it should look.',
      'Ask about one piece at a time: "Top left, the red one. Which corner is the point in?"',
    ],
    b: [
      'Their window has the same pieces as yours, but turned. Tell them which way each one goes.',
      'Pick words that you both agree on. Does the round part point up? Which corner is empty?',
    ],
  },
  make(r, lv) {
    const n = 3,
      t = range(n * n).map(() => ({ s: r.int(0, 3), c: r.int(0, 3) }));
    return { n, t, r: t.map(() => r.int(0, 3)), from: t.map(() => r.int(0, 3)), lv };
  },
  fair: (d) => d.r.filter((x, i) => x !== d.from[i]).length >= 7 && new Set(d.t.map((x) => x.s)).size > 2,
  init: (d) => ({ r: d.from.slice() }),
  plan: (d, st) => ['a', { i: st.r.findIndex((x, i) => x !== d.r[i]) }],
  tap: (d, a) => [['click', `.qtile[data-i="${a.i}"]`]],
  act(d, st, a) {
    if (!(a.i in d.t)) return null;
    const r = st.r.map((x, i) => (i === a.i ? (x + 1) % 4 : x));
    return { st: { r }, won: r.every((x, i) => x === d.r[i]) };
  },
  view: {
    a: (host, d, ctx) => {
      const seen = d.from.slice(),
        bs = d.t.map((t, i) =>
          tap1('qtile', 'i', i, `Piece ${i + 1}. Turn it.`, glass(t, d.from[i]), () => {
            audio.pop();
            ctx.do({ i });
          }),
        );
      host.append(h('div', { class: 'qwin' }, bs), lab('Tap a piece to turn it. It opens when they are all right.'));
      return (st) =>
        bs.forEach((b, i) => {
          if (seen[i] !== st.r[i]) {
            seen[i] = st.r[i];
            b.innerHTML = glass(d.t[i], st.r[i]);
            b.classList.remove('pop1');
            void b.offsetWidth;
            b.classList.add('pop1');
          }
        });
    },
    b: (host, d) => {
      host.append(
        h(
          'div',
          { class: 'qcard' },
          h(
            'div',
            { class: 'qwin' },
            d.t.map((t, i) => h('div', { class: 'qtile', html: glass(t, d.r[i]) })),
          ),
          h('p', {}, 'Wish you were here'),
        ),
      );
    },
  },
};

/* ---------- sketch: not one word ---------- */
const WHOM = ['A duck', 'A crab', 'A snail', 'An octopus', 'A cat', 'A ghost', 'A fish'],
  DOES = ['on a bicycle', 'in a bathtub', 'up a ladder', 'under an umbrella', 'with a balloon', 'on top of a cake', 'on skis'];
export const sketch = {
  tell: {
    a: 'Everybody is asleep. NO TALKING, until you have both had a turn. You can only draw.',
    b: 'Everybody is asleep. NO TALKING, until you have both had a turn. You can only draw.',
  },
  both: true,
  hints: both(
    'One of you gets a secret picture to draw. The other one looks at the drawing, and picks what it is. Then you trade. Do not say a word!',
    'It does not have to be good. It only has to be different from the other eight.',
  ),
  make(r) {
    const one = () => {
      const w = r.mix(WHOM).slice(0, 3),
        t = r.mix(DOES).slice(0, 3),
        cards = r.mix(w.flatMap((x) => t.map((y) => `${x} ${y}`)));
      return { cards, i: r.int(0, 8) };
    };
    return { b: one(), a: one() };
  },
  init: () => ({ turn: 0, ink: [] }),
  who: (st) => (st.turn ? 'a' : 'b'),
  plan: (d, st) => {
    const w = sketch.who(st);
    return st.ink.length ? [other(w), { i: d[w].i }] : [w, { ink: [20, 20, 80, 30, 50, 80] }];
  },
  tap: (d, a) => [a.ink ? ['draw', '.qpad'] : ['click', `.qguess[data-i="${a.i}"]`]],
  act(d, st, a, role) {
    const w = sketch.who(st);
    if (role === w) {
      if (a.wipe) return { st: { ...st, ink: [] } };
      if (a.undo) return { st: { ...st, ink: st.ink.slice(0, -1) } };
      if (!Array.isArray(a.ink) || a.ink.length < 4 || a.ink.length > 160 || a.ink.some((v) => !Number.isInteger(v) || v < 0 || v > 100))
        return null;
      if (st.ink.reduce((s, x) => s + x.length, 0) + a.ink.length > 1700)
        return { st, nice: 'The pencil is all used up! Rub something out.' };
      return { st: { ...st, ink: [...st.ink, a.ink] } };
    }
    if (!Number.isInteger(a.i)) return null;
    if (a.i !== d[w].i)
      return bad(st, `${d[w].cards[a.i] || 'That'}? No.`, 'Still no talking. The one who is drawing could add something.');
    return st.turn
      ? { st: { ...st }, won: true }
      : { st: { turn: 1, ink: [] }, nice: `Yes! ${d[w].cards[a.i]}. Now trade: the other one draws.` };
  },
  view: two((host, d, ctx, me) => {
    let turn = -1,
      paper = null;
    const line = (p) =>
      `<path d="M${p.reduce((s, v, i) => s + (i % 2 ? ` ${+v}` : `${i ? ' L' : ''}${+v}`), '')}" fill="none" stroke="#3a2a6a" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`;
    const build = (st) => {
      turn = st.turn;
      const w = sketch.who(st),
        q = d[w];
      paper = h('div', { class: 'qpad' });
      if (me !== w)
        return host.replaceChildren(
          h(
            'div',
            { class: 'split' },
            h('div', { class: 'col ctr' }, h('h3', {}, 'They are drawing'), paper),
            h(
              'div',
              { class: 'col' },
              h('h3', {}, 'What is it?'),
              h(
                'div',
                { class: 'qguesses' },
                q.cards.map((t, i) => h('button', { type: 'button', class: 'qguess', 'data-i': i, onclick: () => ctx.do({ i }) }, t)),
              ),
            ),
          ),
        );
      let cur = null;
      const at = (e) => {
          const b = paper.getBoundingClientRect(),
            f = (v) => Math.max(0, Math.min(100, Math.round(v)));
          return [f(((e.clientX - b.left) / b.width) * 100), f(((e.clientY - b.top) / b.height) * 100)];
        },
        live = () => {
          let g = paper.querySelector('.qlive');
          if (!g) {
            g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
            g.setAttribute('class', 'qlive');
            paper.querySelector('svg').append(g);
          }
          g.innerHTML = cur ? line(cur) : '';
        },
        end = () => {
          if (!cur) return;
          let p = cur;
          cur = null;
          if (p.length < 4) p = [...p, p[0] + (p[0] < 100 ? 1 : -1), p[1]];
          ctx.do({ ink: p });
        };
      paper.classList.add('mine');
      paper.onpointerdown = (e) => {
        e.preventDefault();
        try {
          paper.setPointerCapture(e.pointerId);
        } catch {
          /* fine */
        }
        cur = at(e);
      };
      paper.onpointermove = (e) => {
        if (!cur) return;
        const p = at(e);
        if (Math.hypot(p[0] - cur.at(-2), p[1] - cur.at(-1)) < 1.8) return;
        cur.push(...p);
        live();
        if (cur.length >= 156) {
          const t = cur.slice(-2);
          end();
          cur = t;
        }
      };
      paper.onpointerup = paper.onpointercancel = end;
      host.replaceChildren(
        h(
          'div',
          { class: 'ctr col' },
          h('p', { class: 'tellnote' }, 'Draw this: ', h('b', { style: '--c:#ffe9a8' }, q.cards[q.i])),
          paper,
          h(
            'div',
            { class: 'row mid' },
            btn('Undo', () => ctx.do({ undo: 1 }), 'pill'),
            btn('Rub it all out', () => ctx.do({ wipe: 1 }), 'pill'),
          ),
        ),
      );
    };
    return (st) => {
      if (st.turn !== turn) build(st);
      paper.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${st.ink.map(line).join('')}</svg>`;
    };
  }),
};

/* ---------- tubes: in and out of the wall ---------- */
const TW = 330,
  TH = 372,
  holeY = (i) => 20 + i * 30.2;
const hose = (d) =>
  `<path d="${d}" fill="none" stroke="${K}" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#e8a0b8" stroke-width="9" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".55"/>`;
const WET = ['the bathtub', 'the kettle', 'the plant', "the toaster's hat"],
  WETP = [
    '<path d="M8 50 H92 Q92 86 68 86 H32 Q8 86 8 50Z" fill="#fff"/><path d="M20 50 V24 Q20 14 32 16" fill="none"/>',
    '<path d="M22 40 H70 L78 86 H14Z" fill="#8fb4c9"/><path d="M70 50 L92 38 L76 66" fill="#8fb4c9"/><path d="M28 40 Q46 6 64 40" fill="none"/>',
    '<path d="M50 56 C30 50 24 30 30 16 C44 22 50 36 50 56 C54 34 64 22 80 22 C80 42 68 54 50 56Z" fill="#5fb866"/><path d="M26 58 H74 L68 92 H32Z" fill="#c9793a"/>',
    '<path d="M14 74 H86 V84 H14Z" fill="#ff9d7a"/><path d="M28 74 L34 26 H66 L72 74Z" fill="#ff8fab"/>',
  ];
export const tubes = {
  tell: {
    a: 'Four taps. The hoses go in and out of the wall, and somebody has squeezed them into a knot.',
    b: 'The other side of the wall. Something here needs water.',
  },
  hints: {
    a: [
      'Every hose goes through the wall, turns around in the other room, and comes back again. Follow it together, and take turns.',
      'They tell you a hole. You find the hose in that hole, and see where YOUR end of it goes. Then tell them.',
    ],
    b: [
      'Start from the thing that needs water. Follow its hose to the wall, and tell the other player what picture is on the hole.',
      'They will follow it on their side, and give you another hole. Then you follow that one.',
    ],
  },
  make(r) {
    const hs = r.mix(range(12)),
      t = r.mix(range(4));
    return {
      pic: r.mix(THINGS),
      p: range(4).map((i) => ({ tap: i, h: hs.slice(i * 3, i * 3 + 3), out: t[i] })),
      ask: r.mix(range(4)).slice(0, 2),
      bend: range(16).map(() => r.int(70, 225)),
      za: r.mix(range(8)),
      zb: r.mix(range(8)),
    };
  },
  fair: (d) => d.p.every((p) => Math.abs(p.h[0] - p.h[1]) > 1 && Math.abs(p.h[1] - p.h[2]) > 1),
  init: () => ({ n: 0 }),
  plan: (d, st) => ['a', { i: d.p.findIndex((p) => p.out === d.ask[st.n]) }],
  tap: (d, a) => [['click', `.qtap[data-i="${a.i}"]`]],
  act(d, st, a) {
    const p = d.p[a.i];
    if (!p) return null;
    if (p.out !== d.ask[st.n])
      return bad(st, `Splosh! That was ${WET[p.out]}.`, 'Go back to the start of the hose, and follow it again. Take turns.');
    return st.n + 1 === d.ask.length
      ? { st: { n: st.n + 1 }, won: true }
      : { st: { n: st.n + 1 }, nice: `Glug glug! ${cap(WET[p.out])} is happy. Something else is thirsty now.` };
  },
  view: {
    a: (host, d, ctx) => {
      const y = (i) => 62 + i * 82,
        L = [
          ...d.p.map(
            (p, i) => `M46 ${y(i)} C${d.bend[i]} ${y(i)} ${TW - 40 - d.bend[i + 4] * 0.6} ${holeY(p.h[0])} ${TW - 46} ${holeY(p.h[0])}`,
          ),
          ...d.p.map((p, i) => loop(TW - 46, p.h[1], p.h[2], -d.bend[i + 8])),
        ];
      host.append(
        wallOf(
          d,
          d.za.map((k) => hose(L[k])).join(''),
          true,
          d.p.map((p, i) =>
            tap1(
              'qtap',
              'i',
              i,
              `Tap ${i + 1}`,
              pic(
                `<path d="M50 40 V20 M24 18 H76" ${ink(12)}/><path d="M8 42 H70 Q92 42 92 66 V82 H70 V66 H8Z" fill="#c98a2e" ${ink(5)}/>`,
              ),
              () => {
                audio.pop();
                ctx.do({ i });
              },
              { style: `top:${((y(i) - 32) / TH) * 100}%` },
            ),
          ),
        ),
        lab('Tap a tap to turn it on.'),
      );
    },
    b: (host, d) => {
      const y = (i) => 62 + i * 82,
        L = [
          ...d.p.map((p, i) => loop(46, p.h[0], p.h[1], d.bend[i])),
          ...d.p.map(
            (p, i) =>
              `M46 ${holeY(p.h[2])} C${60 + d.bend[i + 12] * 0.6} ${holeY(p.h[2])} ${TW - d.bend[i + 4]} ${y(p.out)} ${TW - 58} ${y(p.out)}`,
          ),
        ],
        outs = WETP.map((s, i) =>
          h('span', { class: 'qout', style: `top:${((y(i) - 36) / TH) * 100}%`, html: pic(`<g ${ink(5)}>${s}</g>`) }),
        ),
        word = h('p', { class: 'tellnote' });
      host.append(word, wallOf(d, d.zb.map((k) => hose(L[k])).join(''), false, outs));
      return (st) => {
        const k = d.ask[Math.min(st.n, 1)];
        outs.forEach((o, i) => o.classList.toggle('want', i === k));
        word.replaceChildren(h('b', { style: '--c:#a9dcff' }, `${cap(WET[k])} needs water!`));
      };
    },
  },
};
const loop = (x, i, j, out) => `M${x} ${holeY(i)} C${x + out * 1.25} ${holeY(i)} ${x + out * 1.25} ${holeY(j)} ${x} ${holeY(j)}`;
function wallOf(d, hoses, left, extra) {
  const x = left ? TW - 46 : 0;
  return h(
    'div',
    { class: 'qwall' },
    h('div', { html: pic(`${hoses}<rect x="${x}" y="0" width="46" height="${TH}" fill="#8b6a4a" ${ink(4)}/>`, `0 0 ${TW} ${TH}`) }),
    d.pic.map((k, i) =>
      h('span', { class: 'qhole', style: `top:${((holeY(i) - 14) / TH) * 100}%;left:${((x + 8) / TW) * 100}%`, html: thing(k) }),
    ),
    extra,
  );
}

/* ---------- knot: ten arms, in a pile ---------- */
const SOCK = {
  red: '#f0604f',
  blue: '#4f97ea',
  yellow: '#ffcf4a',
  green: '#5fb866',
  white: '#fff6ea',
  purple: '#a77be0',
  orange: '#ff9a4a',
  black: '#5a5068',
};
const onRim = (t) => [200 + 178 * Math.cos((t / 16) * Math.PI * 2 + 0.2), 170 + 146 * Math.sin((t / 16) * Math.PI * 2 + 0.2)],
  crossed = (p, q) => {
    const [a, b] = p[0] < p[1] ? p : [p[1], p[0]];
    return (q[0] > a && q[0] < b) !== (q[1] > a && q[1] < b);
  };
export const knot = {
  tell: {
    a: 'A big heap of arms. You can only tickle one that has nothing on top of it.',
    b: 'A big heap of arms. You can only tickle one that has nothing on top of it.',
  },
  both: true,
  hints: both(
    'You each see a different bit of the same heap. An arm lets go if you tickle it, but only if nothing is lying on top of it, in EITHER room.',
    'Find one that looks free on your screen. Ask: "Is anything on top of the blue one over there?"',
  ),
  make(r, lv) {
    const ks = r.mix(Object.keys(SOCK)).slice(0, 5 + lv),
      room = () => {
        const s = r.mix(range(16));
        return Object.fromEntries(ks.map((k, i) => [k, [s[i * 2], s[i * 2 + 1]]]));
      };
    return { ks, a: room(), b: room() };
  }, // ks: from the bottom of the heap to the top
  over: (d, room, k, left) => left.filter((q) => d.ks.indexOf(q) > d.ks.indexOf(k) && crossed(d[room][k], d[room][q])),
  loose: (d, left) => left.filter((k) => !knot.over(d, 'a', k, left).length && !knot.over(d, 'b', k, left).length),
  fair(d) {
    let left = d.ks.slice(),
      ta = 0,
      tb = 0;
    while (left.length > 1) {
      const f = knot.loose(d, left);
      if (left.some((k) => !knot.over(d, 'a', k, left).length && !f.includes(k))) ta++;
      if (left.some((k) => !knot.over(d, 'b', k, left).length && !f.includes(k))) tb++;
      left = left.filter((k) => k !== f[0]);
    }
    return ta >= 3 && tb >= 3;
  },
  init: () => ({ off: [] }),
  plan: (d, st) => [
    st.off.length % 2 ? 'a' : 'b',
    {
      k: knot.loose(
        d,
        d.ks.filter((k) => !st.off.includes(k)),
      )[0],
    },
  ],
  tap: (d, a) => [['click', `.qsock[data-k="${a.k}"]`]],
  act(d, st, a, role) {
    const left = d.ks.filter((k) => !st.off.includes(k));
    if (!left.includes(a.k)) return null;
    for (const room of [role, other(role)])
      if (knot.over(d, room, a.k, left).length)
        return bad(
          st,
          `SQUEEZE! The ${a.k} arm is stuck.`,
          room === role
            ? 'Look closely. There is something lying on top of it, right there.'
            : 'Something is lying on top of it in the OTHER room.',
        );
    const off = [...st.off, a.k];
    return off.length === d.ks.length ? { st: { off }, won: true } : { st: { off } };
  },
  view: two((host, d, ctx, me) => {
    const heap = h('div', { class: 'qheap' }),
      bs = Object.fromEntries(
        Object.keys(SOCK)
          .filter((k) => d.ks.includes(k))
          .map((k) => [
            k,
            h(
              'button',
              {
                type: 'button',
                class: 'qsock',
                'data-k': k,
                style: `--c:${SOCK[k]}`,
                onclick: () => {
                  audio.pop();
                  ctx.do({ k });
                },
              },
              cap(k),
            ),
          ]),
      );
    host.append(
      h(
        'div',
        { class: 'split' },
        heap,
        h('div', { class: 'col' }, h('h3', {}, 'Tickle'), h('div', { class: 'qsocks' }, Object.values(bs))),
      ),
    );
    return (st) => {
      const left = d.ks.filter((k) => !st.off.includes(k));
      for (const k in bs) bs[k].disabled = !left.includes(k);
      heap.innerHTML = pic(
        left
          .map((k) => {
            const [p, q] = d[me][k].map(onRim),
              m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2],
              path = `M${p} L${m} L${q}`;
            return `<path d="${path}" fill="none" stroke="${K}" stroke-width="38" stroke-linecap="round"/><path d="${path}" fill="none" stroke="${SOCK[k]}" stroke-width="30" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#fff" stroke-width="7" stroke-dasharray="1 24" stroke-linecap="round" opacity=".85"/>`;
          })
          .join(''),
        '0 0 400 340',
      );
    };
  }),
};

/* ---------- nod: it only knows yes and no ---------- */
const GIFT = [
    [
      'hat',
      (c, p) =>
        `<path d="M8 74 Q50 58 92 74 Q50 94 8 74Z" fill="${c}"/><path d="M26 70 L32 26 H68 L74 70 Q50 80 26 70Z" fill="${c}"/>${p ? '<g fill="#fff" stroke="none"><circle cx="42" cy="40" r="5"/><circle cx="58" cy="48" r="5"/><circle cx="42" cy="60" r="5"/></g>' : ''}`,
    ],
    [
      'boat',
      (c, p) =>
        `<path d="M8 58 H92 L78 86 H24Z" fill="${c}"/><path d="M50 58 V12 L82 50 H50" fill="#fff"/>${p ? '<g fill="#fff" stroke="none"><circle cx="34" cy="71" r="5"/><circle cx="50" cy="71" r="5"/><circle cx="66" cy="71" r="5"/></g>' : ''}`,
    ],
    [
      'kite',
      (c, p) =>
        `<path d="M50 6 L80 42 L50 78 L20 42Z" fill="${c}"/><path d="M50 78 q12 8 0 16" fill="none"/>${p ? '<g fill="#fff" stroke="none"><circle cx="50" cy="28" r="5"/><circle cx="38" cy="44" r="5"/><circle cx="62" cy="44" r="5"/><circle cx="50" cy="58" r="5"/></g>' : '<path d="M50 6 V78 M20 42 H80" fill="none"/>'}`,
    ],
    [
      'cake',
      (c, p) =>
        `<path d="M14 48 H86 V86 H14Z" fill="${c}"/><path d="M14 48 Q50 30 86 48 Q78 62 68 52 Q58 66 50 52 Q40 66 32 52 Q22 62 14 48Z" fill="#fff"/><path d="M50 38 V22" /><circle cx="50" cy="17" r="5" fill="#ffd45e"/>${p ? '<g fill="#fff" stroke="none"><circle cx="30" cy="74" r="5"/><circle cx="50" cy="76" r="5"/><circle cx="70" cy="74" r="5"/></g>' : ''}`,
    ],
  ],
  GCOL = [
    ['red', '#f0604f'],
    ['blue', '#4f97ea'],
    ['yellow', '#ffcf4a'],
  ];
const present = (v) => {
    const [i, c, p] = [v % 4, Math.floor(v / 4) % 3, v >= 12 ? 1 : 0];
    return pic(`<g ${ink(4.5)}>${GIFT[i][1](GCOL[c][1], p)}</g>`);
  },
  pname = (v) => `A ${GCOL[Math.floor(v / 4) % 3][0]} ${GIFT[v % 4][0]}${v >= 12 ? ' with spots' : ''}`;
const pink = (mood) =>
  pic(
    `<g class="${mood ? `q${mood}` : ''}" style="transform-origin:100px 150px"><path d="M40 150 C20 60 60 14 100 14 C140 14 180 60 160 150 Q130 176 100 164 Q70 176 40 150Z" fill="#ff9fc0" ${ink(5)}/><circle cx="74" cy="92" r="21" fill="#fff" ${ink(4)}/><circle cx="126" cy="92" r="21" fill="#fff" ${ink(4)}/><circle cx="76" cy="96" r="10" fill="${K}"/><circle cx="124" cy="96" r="10" fill="${K}"/><path d="M84 132 Q100 144 116 132" fill="none" ${ink(5)}/></g>`,
    '10 4 180 176',
  );
export const nod = {
  tell: {
    a: 'You can see what it wants. But it does not talk, so neither can you: only nod, or shake its head.',
    b: 'It wants one of these. It only understands questions with a yes or a no.',
  },
  hints: {
    a: [
      'You are the squid now! The other player asks questions. Do not say anything. Press the button for yes or for no.',
      'If they ask something that is not a yes or no question, just look sad.',
    ],
    b: [
      'Ask questions out loud. The other player can only nod or shake. Tap a present to cross it off.',
      'Good questions cross off a lot at once. What are they all like? Color, spots, shape.',
    ],
  },
  make: (r) => ({ list: r.mix(range(24)), i: r.int(0, 23) }),
  init: () => ({ n: 0, yes: 0 }),
  plan: (d, st) => (st.n < 1 ? ['a', { y: 1 }] : ['b', { v: d.i }]),
  tap: (d, a) =>
    a.y !== undefined
      ? [['click', a.y ? '.qyes' : '.qno']]
      : [...d.list.filter((v) => v !== a.v).map((v) => ['click', `.qgift[data-v="${v}"]`]), ['click', '.serve']],
  act(d, st, a, role) {
    if (a.y !== undefined) return role === 'a' ? { st: { n: st.n + 1, yes: a.y ? 1 : 0 } } : null;
    if (!Number.isInteger(a.v) || role === 'a') return null;
    return a.v === d.i
      ? { st, won: true }
      : bad(st, `${pname(a.v)}? It hides behind its own arms.`, 'Ask again about something that you were not sure of.');
  },
  view: {
    a: (host, d, ctx) => {
      host.append(
        h(
          'div',
          { class: 'split' },
          h('div', { class: 'qface', html: pink('') }),
          h('div', { class: 'qthink', 'aria-label': pname(d.i), html: present(d.i) }),
        ),
        h(
          'div',
          { class: 'row mid' },
          btn('Nod', () => ctx.do({ y: 1 }), 'go qyes'),
          btn('Shake', () => ctx.do({ y: 0 }), 'go qno'),
        ),
        lab('No talking! You are a squid.'),
      );
      const f = host.querySelector('.qface');
      let n = -1;
      return (st) => {
        if (n >= 0 && st.n > n) f.innerHTML = pink(st.yes ? 'nods' : 'shakes');
        n = st.n;
      };
    },
    b: (host, d, ctx) => {
      const face = h('div', { class: 'qface small', html: pink('') }),
        word = h('p', { class: 'pulled' }, 'Ask it something.'),
        left = () => bs.filter((b) => !b.classList.contains('out') && !b.classList.contains('notmine')),
        give = btn(
          'Give it this one',
          () => {
            const l = left();
            if (l.length === 1) ctx.do({ v: +l[0].dataset.v });
          },
          'go serve',
        ),
        chk = () => {
          give.disabled = left().length !== 1;
        },
        bs = d.list.map((v) =>
          tap1('qgift', 'v', v, pname(v), present(v), (e) => {
            e.currentTarget.classList.toggle('out');
            audio.pop();
            chk();
          }),
        );
      chk();
      host.append(
        h('div', { class: 'split' }, h('div', { class: 'col ctr' }, face, word), h('div', { class: 'qgifts' }, bs)),
        h('div', { class: 'row mid' }, give),
        lab('Tap a present to cross it off. When there is only one left, give it to the squid.'),
      );
      let n = -1;
      return (st) => {
        if (n >= 0 && st.n > n) {
          face.innerHTML = pink(st.yes ? 'nods' : 'shakes');
          word.textContent = st.yes ? 'It nods!' : 'It shakes its head.';
          audio.note(st.yes ? 76 : 57, 0, 0.3);
        }
        n = st.n;
        setTimeout(chk, 0);
      };
    },
  },
};

/* ---------- spot: the same shelves, nearly ---------- */
export const spot = {
  tell: { a: 'This is the storeroom right now.', b: 'This is a photo of the storeroom from yesterday.' },
  both: true,
  hints: both(
    'You are both looking at the same shelves, but some things have been moved around since the photo. Find every difference, and tap it.',
    'Go along one shelf at a time. "Top shelf: a bell, a duck, a coin..." Is anything upside down?',
  ),
  make(r, lv) {
    const n = 15,
      a = range(n).map(() => ({ k: r.pick(THINGS), up: 1 })),
      b = a.map((x) => ({ ...x })),
      odd = r.mix(range(n)).slice(0, 3 + lv);
    odd.forEach((i, j) => {
      if (j % 3 === 0) b[i].k = r.pick(THINGS.filter((k) => k !== a[i].k));
      else if (j % 3 === 1) (r.int(0, 1) ? a : b)[i].up = 0;
      else (r.int(0, 1) ? a : b)[i].k = null;
    });
    return { a, b, odd };
  },
  init: () => ({ ok: [] }),
  plan: (d, st) => [st.ok.length % 2 ? 'b' : 'a', { i: d.odd.find((i) => !st.ok.includes(i)) }],
  tap: (d, a) => [['click', `.qshelf[data-i="${a.i}"]`]],
  act(d, st, a) {
    if (!Number.isInteger(a.i) || st.ok.includes(a.i)) return null;
    if (!d.odd.includes(a.i)) return bad(st, 'That one is exactly the same.', 'Say what you see, and where it is, before you tap.');
    const ok = [...st.ok, a.i];
    return ok.length === d.odd.length ? { st: { ok }, won: true } : { st: { ok }, nice: `Yes! ${d.odd.length - ok.length} more.` };
  },
  view: two((host, d, ctx, me) => {
    const bs = d[me].map((x, i) =>
      tap1(`qshelf${x.up ? '' : ' flip1'}`, 'i', i, x.k ? NAME[x.k] : 'An empty place', x.k ? thing(x.k) : '', () => ctx.do({ i })),
    );
    host.append(h('div', { class: `qroom${me === 'b' ? ' old1' : ''}` }, bs), lab(`${d.odd.length} things are different.`));
    return (st) => bs.forEach((b, i) => b.classList.toggle('found1', st.ok.includes(i)));
  }),
};

/* ---------- ping: one throws, the other hears how far ---------- */
const PG = 7;
const steps = (a, b) => Math.abs((a % PG) - (b % PG)) + Math.abs(Math.floor(a / PG) - Math.floor(b / PG));
export const ping = {
  tell: {
    a: 'The screwdriver is under one of these floorboards. The detector is in the other room.',
    b: 'A detector. It counts how many steps away it is: up, down, left, and right. Never corner to corner.',
  },
  hints: {
    a: [
      'Tap a board to knock on it. The detector in the other room says how many steps away the screwdriver is.',
      'If it says 3, it is one of the boards exactly 3 steps from there. Knock somewhere else, and see which boards fit BOTH numbers.',
    ],
    b: [
      'Every time the other player knocks, tell them the number. It is how many steps away they are.',
      'Tell them how it counts! Two along and one down is three steps.',
    ],
  },
  make: (r) => ({ at: r.int(0, PG * PG - 1) }),
  fair: (d) => d.at % PG > 0 && d.at % PG < 6 && d.at > 7 && d.at < 42 && d.at !== 24,
  init: () => ({ p: [] }),
  most: 7,
  plan: (d, st) => ['a', { c: st.p.length < 2 ? [0, 6][st.p.length] : d.at }],
  tap: (d, a) => [['click', `.qboard[data-c="${a.c}"]`]],
  act(d, st, a) {
    if (!Number.isInteger(a.c) || a.c < 0 || a.c >= PG * PG || st.p.includes(a.c)) return null;
    const p = [...st.p, a.c];
    if (a.c === d.at) return { st: { p }, won: true };
    return p.length >= ping.most
      ? bad(
          { p: [] },
          'The battery goes flat. Now the detector has forgotten everything.',
          'Think about which boards fit ALL of the numbers before you knock again.',
        )
      : { st: { p } };
  },
  view: {
    a: (host, d, ctx) => {
      const bs = range(PG * PG).map((c) =>
          h('button', {
            type: 'button',
            class: 'qboard',
            'data-c': c,
            'aria-label': `Row ${Math.floor(c / PG) + 1}, board ${(c % PG) + 1}`,
            onclick: () => {
              audio.note(45, 0, 0.18);
              ctx.do({ c });
            },
          }),
        ),
        left = lab('');
      host.append(h('div', { class: 'qfloor' }, bs), left);
      return (st) => {
        bs.forEach((b, c) => {
          const k = st.p.indexOf(c);
          b.textContent = k < 0 ? '' : c === d.at ? '!' : 'ABCDEFG'[k];
          b.classList.toggle('hit1', k >= 0);
        });
        left.textContent = `${ping.most - st.p.length} knocks left. You are looking for the board itself.`;
      };
    },
    b: (host, d) => {
      const big = h('div', { class: 'qbeep' }),
        list = h('div', { class: 'row mid' });
      let n = -1;
      host.append(big, list);
      return (st) => {
        const v = st.p.map((c) => steps(c, d.at));
        big.replaceChildren(
          h('b', {}, v.length ? String(v.at(-1)) : '...'),
          h('span', {}, v.length ? `step${v.at(-1) === 1 ? '' : 's'} away` : 'Waiting for a knock'),
        );
        if (n >= 0 && v.length > n) audio.note(84 - v.at(-1) * 3, 0, 0.25);
        n = v.length;
        list.replaceChildren(...v.map((x, i) => h('span', { class: 'qold' }, h('b', {}, `Knock ${'ABCDEFG'[i]}`), String(x))));
      };
    },
  },
};

/* ---------- taboo: some words set off the alarm ---------- */
const SAYNOT = [
    ['pirate', 'ship', 'hook', 'parrot'],
    ['toothbrush', 'teeth', 'brush', 'morning'],
    ['umbrella', 'rain', 'wet', 'hold'],
    ['pancake', 'breakfast', 'flat', 'syrup'],
    ['octopus', 'eight', 'arms', 'sea'],
    ['snowman', 'winter', 'carrot', 'build'],
    ['library', 'books', 'quiet', 'read'],
    ['dentist', 'teeth', 'mouth', 'doctor'],
    ['ladder', 'climb', 'up', 'steps'],
    ['popcorn', 'movie', 'eat', 'butter'],
    ['bathtub', 'wash', 'water', 'bubbles'],
    ['dragon', 'fire', 'fly', 'castle'],
    ['homework', 'school', 'teacher', 'do'],
    ['pillow', 'bed', 'head', 'soft'],
    ['banana', 'yellow', 'monkey', 'fruit'],
    ['spider', 'web', 'legs', 'bug'],
    ['mirror', 'look', 'face', 'see'],
    ['balloon', 'pop', 'air', 'party'],
    ['penguin', 'bird', 'ice', 'black'],
    ['sandwich', 'bread', 'lunch', 'eat'],
    ['haircut', 'scissors', 'short', 'head'],
    ['volcano', 'lava', 'hot', 'mountain'],
    ['giraffe', 'neck', 'tall', 'animal'],
    ['elevator', 'up', 'button', 'floor'],
    ['mermaid', 'tail', 'swim', 'fish'],
    ['robot', 'metal', 'machine', 'beep'],
    ['pocket', 'pants', 'hands', 'put'],
    ['sneeze', 'nose', 'cold', 'bless'],
    ['ghost', 'boo', 'white', 'scary'],
    ['vampire', 'blood', 'bat', 'night'],
  ],
  plainly = (w) =>
    String(w)
      .toLowerCase()
      .replace(/[^a-z]/g, '')
      .replace(/s$/, '');
export const taboo = {
  free: true,
  both: true,
  tell: {
    a: 'Gladys is listening. If she hears one of the crossed out words, she locks the door.',
    b: 'Gladys is listening. If she hears one of the crossed out words, she locks the door.',
  },
  hints: both(
    'One of you has a secret word. Get the other one to say it, without using any of the words on the card. Then trade.',
    'You can act surprised, tell a tiny story, or say what it is NOT. If you say a crossed out word by accident, press "Oops".',
  ),
  make: (r) => ({ cards: r.mix(range(SAYNOT.length)).slice(0, 16) }),
  init: () => ({ n: 0, k: 0, last: '' }),
  need: 4,
  who: (st) => (st.n % 2 ? 'b' : 'a'),
  plan: (d, st) => [other(taboo.who(st)), { w: SAYNOT[d.cards[st.k]][0] }],
  tap: (d, a) => [
    ['type', '.qword', a.w],
    ['click', '.serve'],
  ],
  act(d, st, a, role) {
    const w = taboo.who(st),
      c = SAYNOT[d.cards[st.k]][0],
      next = (st.k + 1) % d.cards.length;
    if (role === w && a.oops)
      return { st: { ...st, k: next, last: '' }, nice: `CLUNK. The door locks. (The word was "${c}".) Here is another one.` };
    if (role === w || typeof a.w !== 'string') return null;
    const g = plainly(a.w);
    if (!g) return null;
    if (g !== plainly(c)) return { st: { ...st, last: a.w.trim().slice(0, 20) } };
    const n = st.n + 1;
    return n === taboo.need
      ? { st: { ...st, n }, won: true }
      : { st: { n, k: next, last: '' }, nice: `Yes, "${c}"! ${taboo.need - n} to go. Now trade.` };
  },
  view: two((host, d, ctx, me) => {
    let key = '';
    const tried = h('p', { class: 'pulled' });
    const build = (st) => {
      const mine = taboo.who(st) === me,
        c = SAYNOT[d.cards[st.k]],
        pips = h(
          'div',
          { class: 'pips1' },
          range(taboo.need).map((i) => h('i', { class: i < st.n ? 'on' : '' })),
        );
      if (mine)
        return host.replaceChildren(
          h(
            'div',
            { class: 'qsecret' },
            h('span', {}, 'Make them say'),
            h('b', {}, c[0]),
            h('span', {}, 'without saying'),
            h(
              'div',
              {},
              c.slice(1).map((w) => h('s', {}, w)),
            ),
          ),
          tried,
          h(
            'div',
            { class: 'row mid' },
            btn('Oops, I said one', () => ctx.do({ oops: 1 }), 'pill'),
          ),
          pips,
        );
      const inp = h('input', {
          type: 'text',
          class: 'qword',
          autocomplete: 'off',
          autocapitalize: 'off',
          spellcheck: 'false',
          'aria-label': 'Your guess',
        }),
        go = () => {
          if (inp.value.trim()) ctx.do({ w: inp.value });
          inp.select();
        };
      inp.onkeydown = (e) => {
        if (e.key === 'Enter') go();
      };
      host.replaceChildren(
        h('h3', { class: 'ctr' }, 'What are they talking about?'),
        h('div', { class: 'row mid' }, inp, btn('That is it!', go, 'go serve')),
        tried,
        pips,
      );
      inp.focus({ preventScroll: true });
    };
    return (st) => {
      const k = `${st.n}|${st.k}`;
      if (k !== key) {
        key = k;
        build(st);
      }
      tried.textContent = st.last ? (taboo.who(st) === me ? `They said "${st.last}". Not yet!` : `Not "${st.last}".`) : '';
    };
  }),
};

/* ---------- cross: one crossword, and half of the clues each ---------- */
const CW = [
  ['SOAP', 'It gets smaller every time you use it.'],
  ['TOAST', 'Bread that got too close to something hot.'],
  ['ANCHOR', 'A ship drops it on purpose.'],
  ['ECHO', 'It always has the last word.'],
  ['SHADOW', 'It follows you all day, and goes home at night.'],
  ['SNAIL', 'It never has to pack. Its house is already here.'],
  ['PIRATE', 'He says that it was his treasure all along.'],
  ['TEAPOT', 'Short and stout, in the song.'],
  ['OCEAN', 'The biggest bath in the world.'],
  ['PEARL', 'An oyster makes one because it is annoyed.'],
  ['SPOON', 'You could eat soup without it, but not politely.'],
  ['NIGHT', 'It falls every day and never gets hurt.'],
  ['CLOCK', 'It has hands but it cannot clap.'],
  ['WHALE', 'It sings, and it is not a small singer.'],
  ['ISLAND', 'Water all the way around.'],
  ['RAINBOW', 'You only get one after bad weather.'],
  ['TICKLE', 'You cannot do this to yourself.'],
  ['HICCUP', 'It surprises you, over and over.'],
  ['LETTER', 'It has a stamp, but it does not stamp.'],
  ['CASTLE', 'You can build one with a bucket.'],
  ['PILLOW', 'It knows all of your dreams.'],
  ['ROBOT', 'It is scared of soup.'],
  ['CRAB', 'It goes sideways, and thinks that YOU are odd.'],
  ['TREASURE', 'X marks the spot.'],
  ['LANTERN', 'You carry it into dark places.'],
  ['PARROT', 'It says what you say. It says what you say.'],
  ['STORM', 'Loud weather.'],
  ['CORAL', 'It looks like a plant, but it is made by tiny animals.'],
  ['ENGINE', 'The part that goes VROOM.'],
  ['HAMMER', 'It only ever hits things on the head.'],
  ['OYSTER', 'It is hard to make it open up.'],
  ['NEEDLE', 'It has one eye and cannot see.'],
  ['ELBOW', 'You cannot lick your own.'],
  ['SECRET', 'Once you share it, it is gone.'],
];
function weave(r) {
  const words = r.mix(CW),
    at = {},
    list = [],
    key = (x, y) => `${x},${y}`,
    ok = (w, x, y, dn) => {
      const cell = (i) => (dn ? [x, y + i] : [x + i, y]);
      let cross = 0;
      if (at[key(...cell(-1))] || at[key(...cell(w.length))]) return 0;
      for (let i = 0; i < w.length; i++) {
        const [cx, cy] = cell(i),
          c = at[key(cx, cy)];
        if (c) {
          if (c !== w[i]) return 0;
          cross++;
        } else if (dn ? at[key(cx - 1, cy)] || at[key(cx + 1, cy)] : at[key(cx, cy - 1)] || at[key(cx, cy + 1)]) return 0;
      }
      const xs = [...Object.keys(at).map((k) => +k.split(',')[0]), x, x + (dn ? 0 : w.length - 1)],
        ys = [...Object.keys(at).map((k) => +k.split(',')[1]), y, y + (dn ? w.length - 1 : 0)];
      return Math.max(...xs) - Math.min(...xs) < 11 && Math.max(...ys) - Math.min(...ys) < 8 && cross < w.length ? cross : 0;
    },
    put = (w, clue, x, y, dn) => {
      [...w].forEach((c, i) => (at[key(x + (dn ? 0 : i), y + (dn ? i : 0))] = c));
      list.push({ w, clue, x, y, dn });
    };
  put(words[0][0], words[0][1], 0, 0, false);
  for (const [w, clue] of words.slice(1)) {
    if (list.length >= 7) break;
    const dn = list.filter((q) => q.dn).length <= list.filter((q) => !q.dn).length;
    let best = null;
    for (const d of [dn])
      for (const [k, c] of Object.entries(at))
        [...w].forEach((l, i) => {
          if (l !== c) return;
          const [cx, cy] = k.split(',').map(Number),
            x = d ? cx : cx - i,
            y = d ? cy - i : cy,
            n = ok(w, x, y, d);
          if (n && (!best || n > best.n)) best = { n, x, y, d };
        });
    if (best) put(w, clue, best.x, best.y, best.d);
  }
  const X = Math.min(...Object.keys(at).map((k) => +k.split(',')[0])),
    Y = Math.min(...Object.keys(at).map((k) => +k.split(',')[1]));
  list.forEach((q) => {
    q.x -= X;
    q.y -= Y;
  });
  const cells = Object.fromEntries(
      Object.entries(at).map(([k, c]) => {
        const [x, y] = k.split(',').map(Number);
        return [`${x - X},${y - Y}`, c];
      }),
    ),
    W = Math.max(...Object.keys(cells).map((k) => +k.split(',')[0])) + 1,
    H = Math.max(...Object.keys(cells).map((k) => +k.split(',')[1])) + 1,
    starts = [...new Set(list.map((q) => q.y * 100 + q.x))].sort((a, b) => a - b);
  list.forEach((q) => (q.n = starts.indexOf(q.y * 100 + q.x) + 1));
  return {
    W,
    H,
    cells: Object.fromEntries(
      Object.entries(cells).map(([k, c]) => {
        const [x, y] = k.split(',').map(Number);
        return [y * W + x, c];
      }),
    ),
    list: list.sort((a, b) => a.n - b.n),
  };
}
export const cross = {
  free: true,
  both: true,
  tell: {
    a: 'The last door has a crossword on it. You only have the clues that go ACROSS.',
    b: 'The last door has a crossword on it. You only have the clues that go DOWN.',
  },
  hints: {
    a: [
      'You share the crossword, but you each have half of the clues. If you type a letter, the other player sees it.',
      'Stuck on one? Ask the other player for a word that crosses it. Its letters will help you.',
    ],
    b: [
      'You share the crossword, but you each have half of the clues. If you type a letter, the other player sees it.',
      'Stuck on one? Ask the other player for a word that crosses it. Its letters will help you.',
    ],
  },
  make: (r) => weave(r),
  fair: (d) =>
    d.list.length === 7 && d.list.filter((q) => q.dn).length >= 3 && d.list.filter((q) => !q.dn).length >= 3 && d.W <= 11 && d.H <= 8,
  init: () => ({ g: {} }),
  plan(d, st) {
    const c = Object.keys(d.cells).find((k) => st.g[k] !== d.cells[k]);
    return ['a', { c: +c, l: d.cells[c] }];
  },
  tap: (d, a) => [['type', `.qcell[data-c="${a.c}"]`, a.l]],
  act(d, st, a) {
    if (!(a.c in d.cells) || typeof a.l !== 'string' || !/^[A-Z]?$/.test(a.l)) return null;
    const g = { ...st.g, [a.c]: a.l },
      all = Object.keys(d.cells),
      right = all.every((k) => g[k] === d.cells[k]);
    return {
      st: { g },
      won: right,
      nice: !right && all.every((k) => g[k]) && !all.every((k) => st.g[k]) ? 'Every square is full, but something is not right yet.' : null,
    };
  },
  view: two((host, d, ctx, me) => {
    const ins = {},
      num = {};
    d.list.forEach((q) => (num[q.y * d.W + q.x] = q.n));
    let down = me === 'b';
    const cells = range(d.W * d.H).map((c) => {
      if (!(c in d.cells)) return h('i');
      const n = h('input', {
          type: 'text',
          maxlength: '1',
          class: 'qcell',
          'data-c': c,
          autocomplete: 'off',
          autocapitalize: 'characters',
          spellcheck: 'false',
          'aria-label': `Column ${(c % d.W) + 1}, row ${Math.floor(c / d.W) + 1}`,
        }),
        move = (s) => {
          const nx = c + (down ? d.W : 1) * s;
          if (ins[nx] && (down || Math.floor(nx / d.W) === Math.floor(c / d.W))) ins[nx].focus();
        };
      n.oninput = () => {
        const l = n.value
          .toUpperCase()
          .replace(/[^A-Z]/g, '')
          .slice(-1);
        n.value = l;
        ctx.do({ c, l });
        if (l) move(1);
      };
      n.onfocus = () => n.select();
      n.onkeydown = (e) => {
        const k = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -d.W, ArrowDown: d.W }[e.key];
        if (k) {
          e.preventDefault();
          ins[c + k]?.focus();
        }
        if (e.key === 'Backspace' && !n.value) {
          e.preventDefault();
          move(-1);
        }
      };
      ins[c] = n;
      return h('span', {}, num[c] ? h('b', {}, String(num[c])) : null, n);
    });
    const mine = d.list.filter((q) => q.dn === (me === 'b'));
    host.append(
      h(
        'div',
        { class: 'split' },
        h('div', { class: 'qgrid', style: `--w:${d.W};--n:${d.H}` }, cells),
        h(
          'div',
          { class: 'page qclues' },
          h('h3', {}, me === 'a' ? 'Across' : 'Down'),
          mine.map((q) =>
            h(
              'p',
              {
                onclick: () => {
                  ins[q.y * d.W + q.x].focus();
                },
              },
              h('b', {}, `${q.n} `),
              `${q.clue} (${q.w.length})`,
            ),
          ),
        ),
      ),
    );
    return (st) => {
      for (const c in ins) {
        const v = st.g[c] || '';
        if (ins[c].value !== v) ins[c].value = v;
      }
    };
  }),
};

/* ---------- mind: no numbers allowed ---------- */
export const mind = {
  both: true,
  tell: {
    a: 'Put all of the fuses back, from the lowest number to the highest. The fuse box faints if it hears a number.',
    b: 'Put all of the fuses back, from the lowest number to the highest. The fuse box faints if it hears a number.',
  },
  hints: both(
    'You each have some of the fuses. The lowest one has to go in first, whoever has it. But nobody is allowed to say a number out loud!',
    'Find another way to say it. "As many as the legs on a spider." "Older than Grandma." "The number of days in a month."',
  ),
  make(r, lv) {
    const n = 6 + (lv > 1 ? 2 : 0),
      all = [];
    while (all.length < n) {
      const v = r.pick([r.int(1, 12), r.int(13, 40), r.int(41, 70), r.int(71, 100)]);
      if (!all.some((x) => Math.abs(x - v) < 3)) all.push(v);
    }
    return { a: all.slice(0, n / 2).sort((x, y) => x - y), b: all.slice(n / 2).sort((x, y) => x - y) };
  },
  line: (d) => [...d.a, ...d.b].sort((x, y) => x - y),
  fair: (d) => {
    const l = mind.line(d).map((v) => +d.a.includes(v));
    return l.filter((v, i) => i && v !== l[i - 1]).length >= 3;
  },
  init: () => ({ n: 0 }),
  plan: (d, st) => {
    const v = mind.line(d)[st.n];
    return [d.a.includes(v) ? 'a' : 'b', { v }];
  },
  tap: (d, a) => [['click', `.qfuse[data-v="${a.v}"]`]],
  act(d, st, a, role) {
    const l = mind.line(d);
    if (!d[role].includes(a.v) || l.indexOf(a.v) < st.n) return null;
    if (a.v !== l[st.n])
      return bad(
        st,
        'FZZZT! There is a lower one than that.',
        d[role].includes(l[st.n]) ? 'Look at your own fuses again.' : 'Somebody else has it. Did you describe yours to each other?',
      );
    return { st: { n: st.n + 1 }, won: st.n + 1 === l.length };
  },
  view: two((host, d, ctx, me) => {
    const l = mind.line(d),
      bs = d[me].map((v) =>
        h(
          'button',
          {
            type: 'button',
            class: 'qfuse',
            'data-v': v,
            onclick: () => {
              audio.pop();
              ctx.do({ v });
            },
          },
          String(v),
        ),
      ),
      box = h('div', { class: 'qbox' });
    host.append(
      h('h3', { class: 'ctr' }, 'The fuse box'),
      box,
      h('h3', { class: 'ctr' }, 'Your fuses. Shhh!'),
      h('div', { class: 'row mid' }, bs),
      lab('Tap a fuse to put it in.'),
    );
    return (st) => {
      box.replaceChildren(...l.map((v, i) => h('span', { class: i < st.n ? 'on' : '' }, i < st.n ? String(v) : '')));
      bs.forEach((b) => (b.disabled = l.indexOf(+b.dataset.v) < st.n));
    };
  }),
};

/* ---------- noises: say it like you hear it ---------- */
const SQ = [
  'M8 50 q10 -40 20 0 t20 0 t20 0 t20 0',
  'M10 30 H46 V70 H10Z M54 30 H90 V70 H54Z',
  'M8 80 L30 20 L34 80 L56 20 L60 80 L82 20',
  'M10 50 l6 -10 l6 20 l6 -20 l6 20 l6 -20 l6 20 l6 -20 l6 20 l6 -20 l6 20 l6 -10',
  'M20 36 h20 M60 62 h20',
  'M10 40 Q50 90 90 44 M14 60 h.1 M34 74 h.1 M60 76 h.1 M82 62 h.1',
  'M10 84 C40 84 60 60 90 14',
  'M18 60 h.1 M50 60 h.1 M82 60 h.1',
  'M10 16 C40 20 60 50 80 84 M66 88 h28',
  'M12 30 v40 M30 40 v20 M48 30 v40 M66 40 v20 M84 30 v40',
];
const squig = (k) => pic(`<path d="${SQ[k]}" fill="none" ${ink(7)}/>`, '0 0 100 100', 'qsq'),
  quiet = () => save.settings.sound === false;
export const noises = {
  tell: {
    a: 'A row of shells. Each one makes a noise, and nobody has ever written down which is which.',
    b: 'You can hear what Sheldon likes. Somebody has to play it for him.',
  },
  hints: {
    a: [
      'The other player can hear three noises. Find the shells that make them, and blow them in the right order.',
      'Tap a shell to hear it. Then ask: "Does it go like THIS?" and do the noise.',
    ],
    b: [
      'Listen to the three noises, and make them out loud for the other player. Really do it! Nobody is watching.',
      'It helps to say what it is like, too. Is it a silly noise? Is it an animal? Is it Grandpa?',
    ],
  },
  make(r, lv) {
    const ks = r.mix(range(SQ.length)).slice(0, 5 + Math.min(lv, 3));
    return { ks, want: r.mix(ks).slice(0, 3) };
  },
  init: () => ({ n: 0 }),
  plan: (d, st) => ['a', { k: d.want[st.n] }],
  tap: (d, a) => [
    ['click', `.qshell[data-k="${a.k}"]`],
    ['click', '.serve'],
  ],
  act(d, st, a) {
    if (!d.ks.includes(a.k)) return null;
    if (a.k !== d.want[st.n])
      return bad(st, 'You blow it into the dark. Far away, somebody says "Ew."', 'Do the noise again, louder. What does it start with?');
    return {
      st: { n: st.n + 1 },
      won: st.n + 1 === d.want.length,
      nice: st.n + 1 < d.want.length ? 'Something out there wiggles! That was the right one. Next!' : null,
    };
  },
  view: {
    a: (host, d, ctx) => {
      let pick = null;
      const bs = d.ks.map((k) =>
          tap1(
            'qshell',
            'k',
            k,
            'A shell. Tap to hear it.',
            pic(
              `<path d="M50 12 C82 12 94 44 84 66 C76 86 30 92 18 72 C8 54 22 40 38 46 C52 52 50 68 38 66" fill="#ffd1dc" ${ink(5)}/><path d="M50 12 C66 30 72 50 66 76 M70 20 C84 36 86 50 80 70" fill="none" ${ink(3)}/>`,
            ) + (quiet() ? squig(k) : ''),
            () => {
              audio.wake();
              audio.silly(k);
              pick = k;
              bs.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.k === k)));
              go.disabled = false;
            },
          ),
        ),
        go = btn('Blow this one', () => pick !== null && ctx.do({ k: pick }), 'go serve'),
        pips = h('div', { class: 'pips1' });
      go.disabled = true;
      host.append(
        h('div', { class: 'qshells' }, bs),
        h('div', { class: 'row mid' }, go),
        pips,
        lab('Tap a shell to hear it. That does not count yet.'),
      );
      return (st) => pips.replaceChildren(...d.want.map((_, i) => h('i', { class: i < st.n ? 'on' : '' })));
    },
    b: (host, d) => {
      const bs = d.want.map((k, i) =>
        h(
          'button',
          {
            type: 'button',
            class: 'qhear',
            onclick: () => {
              audio.wake();
              audio.silly(k);
            },
          },
          h('b', {}, String(i + 1)),
          h('span', {
            html: quiet()
              ? squig(k)
              : pic(
                  `<path d="M14 38 H34 L58 18 V82 L34 62 H14Z" fill="#ffd45e" ${ink(5)}/><path d="M70 36 Q80 50 70 64 M80 24 Q98 50 80 76" fill="none" ${ink(6)}/>`,
                ),
          }),
        ),
      );
      host.append(h('div', { class: 'row mid' }, bs), lab('Tap to listen. Then do the noise for the other player.'));
      return (st) =>
        bs.forEach((b, i) => {
          b.classList.toggle('done1', i < st.n);
          b.classList.toggle('now1', i === st.n);
        });
    },
  },
};

/* ---------- jinx: think the same thing ---------- */
const JX = [
  'What would you take into the bathtub?',
  'Which one would make the worst hat?',
  'What would you give to a giant squid?',
  'What is the worst thing to find in your bed?',
  'Which one is secretly the captain?',
  'What would you throw at a toaster?',
  'Which one would win a race?',
  'Which one would you never, ever eat?',
  'What does a ghost need the most?',
  'Which one is the loudest?',
  'What would you wear to a wedding?',
  'Which one is lying?',
  'What would you take to the moon?',
  'Which one has a best friend?',
  'What would you hide from a pirate?',
  'Which one tells the best jokes?',
];
export const jinx = {
  free: true,
  both: true,
  tell: {
    a: 'It can only be stopped by people who think the SAME thing. No talking until everybody has picked!',
    b: 'It can only be stopped by people who think the SAME thing. No talking until everybody has picked!',
  },
  hints: both(
    'Read the question, and pick a picture. If you both pick the same one, without a word, it counts.',
    'Do not pick what YOU would pick. Pick what THEY would pick. But they are doing that too!',
  ),
  make: (r) => ({ q: r.mix(range(JX.length)), p: range(JX.length).map(() => r.mix(THINGS).slice(0, 5)) }),
  init: () => ({ n: 0, k: 0 }),
  need: (d) => (d.solo ? 2 : 3),
  plan: (d, st) => [st.a === undefined ? 'a' : 'b', { i: 0 }],
  tap: (d, a) => [['click', `.qthing[data-i="${a.i}"]`]],
  act(d, st, a, role, now, w = { at: 0, all: 2 }) {
    if (!Number.isInteger(a.i) || a.i < 0 || a.i > 4) return null;
    const s = { ...st, [role + (w.at || '')]: a.i };
    // With three or four, it counts when all of them but one think the same.
    if (w.all > 2) {
      const got = Object.entries(s)
        .filter(([k]) => /^[ab]\d?$/.test(k))
        .map(([, v]) => v);
      if (got.length < w.all) return { st: s };
      const p = d.p[st.k],
        best = got.reduce((m, v) => (got.filter((x) => x === v).length > got.filter((x) => x === m).length ? v : m), got[0]),
        same = got.filter((x) => x === best).length,
        next = { n: st.n, k: (st.k + 1) % d.q.length };
      if (same < w.all - 1)
        return { st: next, nice: `${got.map((i) => NAME[p[i]]).join(', ')}. WHAT were you all thinking? Discuss. Then try another one.` };
      next.n++;
      const t = `JINX! ${same === w.all ? 'ALL' : same === 2 ? 'Two' : 'Three'} of you said ${NAME[p[best]]}!`;
      return next.n >= jinx.need(d) ? { st: next, won: true } : { st: next, nice: t };
    }
    if (s.a === undefined || s.b === undefined) return { st: s };
    const p = d.p[st.k],
      next = { n: st.n, k: (st.k + 1) % d.q.length };
    if (s.a !== s.b)
      return {
        st: next,
        nice: `One of you said ${NAME[p[s.a]]}, and the other one said ${NAME[p[s.b]]}. WHY? Discuss. Then try another one.`,
      };
    next.n++;
    return next.n >= jinx.need(d) ? { st: next, won: true } : { st: next, nice: `JINX! You both said ${NAME[p[s.a]]}!` };
  },
  view: two((host, d, ctx, me) => {
    let k = -1;
    const q = h('h3', { class: 'ctr qask' }),
      box = h('div', { class: 'qthings' }),
      word = h('p', { class: 'pulled' }),
      pips = h('div', { class: 'pips1' });
    host.append(q, box, word, pips);
    return (st) => {
      if (st.k !== k) {
        k = st.k;
        q.textContent = JX[d.q[k]];
        box.replaceChildren(
          ...d.p[k].map((t, i) =>
            tap1('qthing', 'i', i, NAME[t], thing(t), () => {
              audio.pop();
              ctx.do({ i });
            }),
          ),
        );
      }
      const my = me + (ctx.at || '');
      box.querySelectorAll('.qthing').forEach((b) => b.setAttribute('aria-pressed', String(st[my] === +b.dataset.i)));
      word.textContent =
        st[my] !== undefined
          ? 'You have picked. Do not say a word!'
          : Object.keys(st).some((k) => /^[ab]\d?$/.test(k))
            ? 'They have picked something. What would THEY pick?'
            : '';
      pips.replaceChildren(...range(jinx.need(d)).map((i) => h('i', { class: i < st.n ? 'on' : '' })));
    };
  }),
};

/* ---------- steer: one can see the rocks, one can see the jellyfish, and one has the wheel ---------- */
const LN = 5,
  SEE = 5,
  RH = 62,
  LWD = 64;
export const steer = {
  live: true,
  tell: {
    a: 'You have the wheel! You can see the magnets. The other player can see the scrap heaps.',
    b: 'You have the lookout! You can see the scrap heaps. The other player can see the magnets.',
  },
  hints: {
    a: [
      'Steer left and right. You cannot see everything that is out there, so listen. Tell the other player where the magnets are, too.',
      'Look two rows ahead, not one. Decide together: "Go to the left side!"',
    ],
    b: [
      'You can see the scrap heaps, and the other player cannot. Shout out where it is safe to go.',
      'Say it early! "In two rows, only the middle is open."',
    ],
  },
  make(r, lv) {
    const n = 14 + lv * 3,
      path = [2];
    while (path.length <= n) path.push(Math.max(0, Math.min(LN - 1, path.at(-1) + (path.length < 3 ? 0 : r.pick([-1, -1, 0, 1, 1])))));
    const rows = path.map((p, y) =>
      y < 3
        ? []
        : range(LN)
            .filter((x) => x !== p && x !== path[Math.min(n, y + 1)] && r.int(0, 99) < 74)
            .map((x) => ({ x, j: r.int(0, 1) })),
    );
    return { n, path, rows };
  },
  fair: (d) =>
    d.rows.filter((r) => r.length > 1).length > d.n * 0.55 &&
    ['0', '1'].every((j) => d.rows.flat().filter((o) => String(o.j) === j).length > d.n * 0.7) &&
    new Set(d.path).size > 3,
  init: () => ({ y: 0, x: 2, on: 0 }),
  hit: (d, y, x) => (d.rows[y] || []).find((o) => o.x === x),
  plan: (d, st) =>
    !st.on ? ['a', { go: 1 }] : st.x !== d.path[st.y + 1] ? ['a', { m: Math.sign(d.path[st.y + 1] - st.x) }] : ['a', { tick: st.y }],
  tap: (d, a) => (a.go ? [['click', '.serve']] : a.m ? [['click', `.qturn[data-m="${a.m}"]`]] : [['tick', '.qturn', a.tick]]),
  act(d, st, a, role) {
    if (role !== 'a') return null;
    if (a.go) return { st: { ...st, on: 1 } };
    if (!st.on) return null;
    const crash = (y, o) => {
      const back = Math.max(0, y - 4);
      return bad(
        { y: back, x: d.path[back], on: 0 },
        o.j ? 'CLANG! A magnet has got you by the nose.' : 'CRUNCH! That was a heap of old bicycles.',
        o.j ? 'Magnets: only the one at the wheel can see those.' : 'Scrap heaps: only the lookout can see those.',
      );
    };
    let x = st.x,
      y = st.y;
    if (a.m === 1 || a.m === -1) {
      x += a.m;
      if (x < 0 || x >= LN) return null;
      const o = steer.hit(d, y, x);
      if (o) return crash(y, o);
      if (!d.solo) return { st: { ...st, x } };
    } else if (a.tick !== y && !(d.solo && a.m === 0)) return null;
    y++;
    const o = steer.hit(d, y, x);
    if (o) return crash(y, o);
    return y >= d.n ? { st: { y, x, on: 1 }, won: true } : { st: { y, x, on: 1 } };
  },
  view: two((host, d, ctx, me) => {
    const j = me === 'a' ? 1 : 0,
      H = SEE * RH + 40,
      W = LN * LWD,
      art = (o, y) =>
        `<g transform="translate(${o.x * LWD + 32} ${-y * RH})">${o.j ? `<path d="M-20 16 V-6 A20 20 0 0 1 20 -6 V16 H8 V-6 A8 8 0 0 0 -8 -6 V16Z" fill="#f0604f" ${ink(4)}/><path d="M-20 8 h12 M8 8 h12" stroke="#fff" stroke-width="8"/>` : `<path d="M-28 18 L-20 -8 L-8 2 L2 -20 L12 0 L22 -10 L28 18Z" fill="#8d8577" ${ink(4)}/><circle cx="-8" cy="8" r="7" fill="none" ${ink(3)}/><circle cx="12" cy="9" r="6" fill="none" ${ink(3)}/>`}</g>`;
    const sea = h('div', {
        class: 'qsea',
        html: `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect width="${W}" height="${H}" fill="#2a8fa0"/><path d="${range(LN - 1)
          .map((i) => `M${(i + 1) * LWD} 0 V${H}`)
          .join(' ')}" stroke="#fff" stroke-width="2" stroke-dasharray="4 14" opacity=".35"/><g class="qroll">${d.rows
          .map((r, y) =>
            r
              .filter((o) => o.j === j)
              .map((o) => art(o, y))
              .join(''),
          )
          .join(
            '',
          )}<g transform="translate(0 ${-d.n * RH - 30})"><rect width="${W}" height="16" fill="#ffd45e"/><path d="M0 8 H${W}" stroke="${K}" stroke-width="16" stroke-dasharray="16 16"/></g></g><g class="qship"><g><path d="M-22 0 C-22 -26 -10 -34 0 -34 C10 -34 22 -26 22 0 C22 18 12 26 0 26 C-12 26 -22 18 -22 0Z" fill="#4fa88f" ${ink(4)}/><circle cy="-10" r="9" fill="#ffe9a8" ${ink(3)}/></g></g></svg>`,
      }),
      roll = sea.querySelector('.qroll'),
      ship = sea.querySelector('.qship'),
      word = h('p', { class: 'pulled' });
    const turn = (m, label, s) =>
        h('button', {
          type: 'button',
          class: 'qturn',
          'data-m': m,
          'aria-label': label,
          onpointerdown: (e) => {
            if (!e.button) ctx.do({ m });
          },
          onclick: (e) => {
            if (!e.detail) ctx.do({ m });
          },
          html: s,
        }),
      go = btn('Full speed ahead!', () => ctx.do({ go: 1 }), 'go serve'),
      pad =
        me === 'a'
          ? h(
              'div',
              { class: 'row mid qpadl' },
              turn(-1, 'Left', '&#9664;'),
              d.solo ? turn(0, 'Straight on', '&#9650;') : null,
              turn(1, 'Right', '&#9654;'),
            )
          : null;
    let st0 = null;
    host.append(h('div', { class: 'split' }, sea, h('div', { class: 'col ctr' }, word, me === 'a' ? go : null, pad)));
    if (me === 'a') {
      ctx.keys((e) => {
        const m = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (m && st0?.on) {
          e.preventDefault();
          ctx.do({ m });
        }
      });
      if (!d.solo) {
        let t = 0;
        (function beat() {
          if (!sea.isConnected) return;
          const now = performance.now();
          if (st0?.on && !globalThis.__still) {
            t ||= now;
            if (now - t > (st0.y < 2 ? 1900 : 1550)) {
              t = now;
              ctx.do({ tick: st0.y });
            }
          } else t = 0;
          setTimeout(beat, 60);
        })();
      }
    }
    return (st) => {
      st0 = st;
      const y = H - 44;
      roll.style.transform = `translateY(${y + st.y * RH}px)`;
      ship.style.transform = `translate(${st.x * LWD + 32}px, ${y}px)`;
      go.hidden = !!st.on;
      if (pad) pad.hidden = !st.on;
      word.textContent = st.on
        ? `${d.n - st.y} to go!`
        : me === 'a'
          ? 'Ready? Look at what is coming first. Tell each other what you see.'
          : 'Look at what is coming. Tell each other what you see.';
    };
  }),
};
