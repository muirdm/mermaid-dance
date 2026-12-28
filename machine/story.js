// What happened, and what the machine is for. Told in pictures, with the same little films as the adventure.
import { scenes, backdrops, props, film } from '../action/film.js';
import { crab, STUFFS } from './art.js';
const K = '#1b2036',
  sin = Math.sin,
  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  go = (t, at, len, a = 0, b = 1) => {
    const k = clamp((t - at) / len);
    return a + (b - a) * k * k * (3 - 2 * k);
  };
const R = (n) => {
    const x = sin(n * 91.7) * 4375.5;
    return x - Math.floor(x);
  },
  FLOOR = 780;
const wheel = (x, y, r, n, c, hole) =>
  `<g transform="translate(${x} ${y})"><g class="turn" fill="${c}">${Array.from({ length: n }, (_, i) => `<rect x="${-r * 0.12}" y="${-r * 1.17}" width="${r * 0.24}" height="${r * 0.4}" rx="8" transform="rotate(${(i * 360) / n})"/>`).join('')}<circle r="${r}"/><circle r="${r * 0.64}" fill="${hole}"/><path d="M0 ${-r * 0.8} V${r * 0.8} M${-r * 0.8} 0 H${r * 0.8}" stroke="${c}" stroke-width="${r * 0.18}"/><circle r="${r * 0.2}"/></g></g>`;
const house = (x, k, c) =>
  `<g transform="translate(${x} ${FLOOR}) scale(${k})"><path d="M-70 0 C-84 -70 -40 -128 14 -120 C70 -112 86 -54 66 0Z" fill="${c}"/><path d="M34 -30 C48 -76 20 -98 -10 -92 C-40 -86 -40 -46 -14 -46 C6 -46 10 -66 -4 -70" fill="none" stroke="#2a183855" stroke-width="10" stroke-linecap="round"/><path d="M-34 0 V-26 a16 16 0 0 1 32 0 V0Z" fill="#2a1838"/><circle cx="38" cy="-20" r="10" fill="#ffe28a"/></g>`;
const grad = (id, ...c) =>
  `<defs><linearGradient id="g-${id}" x1="0" y1="0" x2="0" y2="1">${c.map((q, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${q}"/>`).join('')}</linearGradient></defs><rect width="1600" height="900" fill="url(#g-${id})"/>`;
backdrops.town = `${grad('town', '#4fb7c4', '#8fd9d3')}<path d="M0 640 Q200 560 420 630 T860 610 T1240 640 T1600 600 V900 H0Z" fill="#3f9fb0"/><rect y="768" width="1600" height="140" fill="#c98a5a"/><path d="M0 762 H1600 V780 ${Array.from({ length: 32 }, (_, i) => `Q${1575 - i * 50} ${792 + R(i) * 12} ${1550 - i * 50} 780`).join(' ')}Z" fill="#f6dfb4"/>`;
const deep = `${grad('hall', '#22344f', '#141c33')}${wheel(330, 330, 250, 16, '#2f4668', '#1c2b48')}${wheel(820, 520, 190, 13, '#2a3f60', '#1b2947')}${wheel(1290, 300, 290, 18, '#2d4365', '#1c2a47')}<path d="M0 60 H1600 M0 110 H1600" stroke="#29405f" stroke-width="26"/><rect y="768" width="1600" height="140" fill="#5b4a63"/><path d="M0 762 H1600 V782 H0Z" fill="#9a86a0"/>`;
backdrops.hall = deep;
backdrops.slab = `${grad('slab', '#2a3350', '#1a2138')}<path d="M210 90 L1380 60 L1430 800 L170 830Z" fill="#3b3148"/><path d="M230 110 L1360 82 L1406 780 L194 808Z" fill="#a894a8"/><path d="M230 110 L1360 82 L1362 104 L232 134Z" fill="#cbb9cc"/><path d="M1190 90 l30 120 l-34 60 M260 640 l90 -30 l40 40" fill="none" stroke="#7d6a80" stroke-width="7"/>`;
for (let i = 0; i < 5; i++) props['cb' + i] = [64, 60, `<g transform="translate(28 40)">${crab(i)}</g>`];
props.beam = [700, 900, '<path d="M250 0 H450 L700 900 H0Z" fill="#dff6fb" opacity=".22"/>'];
props.boulder = [60, 56, `<g transform="translate(30 28)">${STUFFS.rock()}</g>`];
const etch = (d, w = 11) =>
    `<path d="${d}" fill="none" stroke="#54415c" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
  hut = (x, y, r) =>
    `<g transform="translate(${x} ${y}) rotate(${r})">${etch('M-50 0 C-60 -52 -28 -92 10 -86 C50 -80 62 -38 48 0Z M22 -26 C32 -56 12 -68 -8 -64 C-28 -60 -26 -34 -8 -34')}</g>`;
const cog = (x, y, r, n, a = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${a.toFixed(1)})">${etch(`M0 ${-r} A${r} ${r} 0 1 1 -0.1 ${-r}Z M0 ${-r} V${r} M${-r} 0 H${r}`)}${Array.from({ length: n }, (_, i) => `<path d="M0 ${-r} V${-r - 24}" stroke="#54415c" stroke-width="16" transform="rotate(${(i * 360) / n})"/>`).join('')}</g>`;
const builder = (x, y) =>
  etch(
    `M${x - 26} ${y} C${x - 34} ${y - 34} ${x} ${y - 54} ${x + 18} ${y - 34} C${x + 30} ${y - 20} ${x + 24} ${y} ${x + 24} ${y}Z M${x - 20} ${y + 4} l-10 16 M${x} ${y + 4} v18 M${x + 18} ${y + 4} l12 16 M${x + 26} ${y - 12} l22 -14`,
    8,
  );
const caption = (f, len, text) => f.cap(0.5, len, text),
  gang = (f, t, y, list) =>
    list.forEach(([x, k, flip], i) => f.at('g' + i, x, y + Math.abs(sin(t * 9 + i * 2)) * -(k || 0), 92, { kind: 'cb' + (i % 5), flip }));
Object.assign(scenes, {
  quake: [
    {
      len: 7,
      bg: 'town',
      draw(f, t) {
        const sh = t > 3 ? sin(t * 60) * 7 : 0,
          fall = go(t, 4.6, 1.6),
          drop = (i) => go(t, 4.6 + i * 0.12, 1.1) ** 2 * 900;
        f.draw(
          'crack',
          t > 3.4
            ? `<path d="M${800 - go(t, 3.4, 1.6) * 520} 768 L${800 - go(t, 3.4, 1.6) * 440} 920 H${800 + go(t, 3.4, 1.6) * 470} L${800 + go(t, 3.4, 1.6) * 540} 768 L${800 + go(t, 3.4, 1.6) * 250} 790 L800 772 L${800 - go(t, 3.4, 1.6) * 260} 792Z" fill="#141c33"/>`
            : '',
        );
        f.draw(
          'huts',
          [
            [420, 1, '#ff9a6b'],
            [660, 1.3, '#f2c14e'],
            [930, 1.1, '#7fd0c4'],
            [1160, 1.2, '#c79bf0'],
          ]
            .map(
              ([x, k, c], i) =>
                `<g transform="translate(${sh * (i % 2 ? 1 : -1)} ${drop(i)}) rotate(${(fall * (i % 2 ? 22 : -18)).toFixed(1)} ${x} 700)">${house(x, k, c)}</g>`,
            )
            .join(''),
        );
        [
          [540, 0],
          [800, 1],
          [1040, 2],
          [1260, 3],
        ].forEach(([x, i]) => f.at('c' + i, x + sh, FLOOR + drop(i + 0.5), 96, { kind: 'cb' + i, r: fall * 200, flip: i > 1 }));
        f.say(0.4, 2.8, 'c1', 'Did you feel that?');
        f.once(3, 'grumble');
        f.once(3.4, 'opened');
        f.once(4.6, 'opened');
        f.once(5.2, 'smash');
        f.shake(3, 4, 16);
      },
    },
    {
      len: 8.6,
      bg: 'hall',
      draw(f, t) {
        f.at('beam', 820, 900, 900, { a: go(t, 0.6, 1) });
        f.veil(go(t, 0.6, 1.4, 0.95, 0.3));
        f.at('her', 820, 560 + sin(t * 2) * 9, 300, { front: true, a: go(t, 0.8, 0.8) });
        f.girl?.setMood(t > 4 ? 'oh' : 'smile');
        gang(f, t, FLOOR, [
          [470, t > 3.6 ? 10 : 0],
          [610, t > 3.6 ? 14 : 0],
          [1010, t > 3.6 ? 12 : 0, true],
          [1140, t > 3.6 ? 9 : 0, true],
        ]);
        f.say(1.4, 3.6, 'her', 'Is anybody down there?');
        f.say(3.9, 6, 'g1', 'We are! The whole town is!');
        f.say(6.2, 8.6, 'g2', 'And it is much too high to climb.');
      },
    },
    {
      len: 9,
      bg: 'hall',
      draw(f, t) {
        f.veil(go(t, 0.6, 2.2, 0.62, 0));
        gang(f, t, FLOOR, [
          [430, 0, true],
          [560, 0],
          [690, 0],
        ]);
        f.at('her', 1010, 720 + sin(t * 2) * 9, 320, { flip: true });
        f.back
          .querySelectorAll('.turn')
          .forEach((g, i) => g.setAttribute('transform', `rotate(${(go(t, 0.8, 1.2) * (i % 2 ? -7 : 6)).toFixed(1)})`));
        f.once(0.8, 'creak');
        f.say(1.6, 4.3, 'g2', 'There are wheels down here. Bigger than houses.');
        f.say(4.5, 6.8, 'her', 'It is a machine. Somebody built all of this.');
        f.say(7, 9, 'her', 'If I can fix it, it can lift you out.');
      },
    },
  ],
  carve1: [
    {
      len: 7.4,
      bg: 'slab',
      draw(f, t) {
        const s = sin(t * 13) * 5;
        f.draw(
          'e',
          `<g transform="translate(${s.toFixed(1)} 0)">${hut(480, 560, -20)}${hut(760, 590, 14)}${hut(1060, 550, 32)}${etch('M310 620 q60 -50 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t100 0')}${etch('M420 330 l30 60 l-26 20 l34 60 M1010 300 l-26 60 l28 22 l-30 56')}</g>`,
        );
        f.once(0.2, 'grumble');
        caption(f, 7.4, 'A carving on the wall. The ground used to shake every year.');
      },
    },
  ],
  carve2: [
    {
      len: 7.4,
      bg: 'slab',
      draw(f, t) {
        f.draw(
          'e',
          cog(620, 390, 170, 12, t * 9) +
            cog(960, 440, 110, 9, -t * 14) +
            builder(430, 660) +
            builder(620, 670) +
            builder(830, 660) +
            builder(1060, 664) +
            etch('M330 700 H1280'),
        );
        caption(f, 7.4, 'So everybody together built a machine, as big as a mountain.');
      },
    },
  ],
  carve3: [
    {
      len: 8.6,
      bg: 'slab',
      draw(f, t) {
        const a = sin(t * 2.6) * 60;
        f.draw(
          'e',
          `<g transform="translate(${a.toFixed(1)} 0)">${etch('M330 660 q60 -34 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t100 0')}</g>${etch('M800 170 V240')}<g transform="translate(${(-a * 1.5).toFixed(1)} 0)">${etch('M620 240 H980 V430 H620Z M620 300 H980 M620 366 H980')}</g>${hut(520, 600, 0)}${hut(800, 600, 0)}${hut(1080, 600, 0)}`,
        );
        caption(f, 8.6, 'The ground pushed one way. The machine pushed the other way.');
      },
    },
  ],
  carve4: [
    {
      len: 7.8,
      bg: 'slab',
      draw(f, t) {
        f.draw(
          'e',
          cog(560, 420, 170, 12) +
            cog(900, 470, 110, 9) +
            [0, 1, 2, 3].map((i) => builder(860 + i * 120 + t * 16, 690)).join('') +
            etch('M330 730 H1280'),
        );
        caption(f, 7.8, 'It worked so well that everybody forgot about it. And it stopped.');
      },
    },
    {
      len: 9.4,
      bg: 'hall',
      draw(f, t) {
        gang(f, t, FLOOR, [
          [430, 0],
          [560, 0],
          [690, t > 5.6 ? 14 : 0],
        ]);
        f.at('her', 1010, 720 + sin(t * 2) * 9, 320, { flip: true });
        f.back.querySelectorAll('.turn').forEach((g, i) => {
          if (!i) g.setAttribute('transform', `rotate(${(go(t, 5.8, 3.4) * 80).toFixed(1)})`);
        });
        f.say(0.4, 2.9, 'g1', 'So that is why the ground shook again.');
        f.say(3.1, 5.6, 'her', 'Then we do not only climb out. We start it up again.');
        f.once(5.8, 'opened');
        f.once(6.6, 'hum');
        f.shake(5.8, 0.8, 7);
        f.say(6.4, 9.4, 'g2', 'One wheel is turning. How many are there?');
      },
    },
  ],
});
// The rest of what the walls say, and the five great wheels coming back to life.
const spinning = (f, t, on, slow = 1) =>
    f.back
      .querySelectorAll('.turn')
      .forEach((g, i) => i < on && g.setAttribute('transform', `rotate(${(t * 40 * slow * (i % 2 ? -1 : 1)).toFixed(1)})`)),
  her = (f, t, x = 1010, o = {}) => f.at('her', x, 720 + sin(t * 2) * 9, 320, { flip: true, ...o });
const five = (t, lit) =>
  Array.from({ length: 5 }, (_, i) => {
    const x = 330 + i * 235,
      y = i % 2 ? 330 : 440;
    return (
      (i < lit ? `<circle cx="${x}" cy="${y}" r="128" fill="#ffe28a" opacity="${(0.35 + 0.15 * sin(t * 3 + i)).toFixed(2)}"/>` : '') +
      cog(x, y, 92, 10, i < lit ? t * 20 * (i % 2 ? -1 : 1) : i * 13)
    );
  }).join('');
Object.assign(scenes, {
  carve5: [
    {
      len: 9,
      bg: 'slab',
      draw(f, t) {
        f.draw('e', five(t, 1) + etch('M300 640 q60 -34 120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0 t120 0'));
        caption(f, 9, 'Five great wheels. When all of them turn, the machine can feel the ground move.');
      },
    },
  ],
  wheel2: [
    {
      len: 8.4,
      bg: 'hall',
      draw(f, t) {
        spinning(f, t, 2);
        gang(f, t, FLOOR, [
          [430, t < 3 ? 13 : 0],
          [560, t < 3 ? 9 : 0],
          [690, 0],
        ]);
        her(f, t);
        f.once(0.2, 'hum');
        f.say(0.6, 3, 'g0', 'Two wheels! Look how big they are!');
        f.once(3.6, 'grumble');
        f.shake(3.6, 2, 13);
        f.say(4.6, 6.3, 'g1', 'What was that?');
        f.say(6.5, 8.4, 'her', 'Another earthquake. A small one.');
      },
    },
    {
      len: 5.4,
      bg: 'hall',
      draw(f, t) {
        spinning(f, t, 2);
        gang(f, t, FLOOR, [
          [430, 0],
          [560, 0],
          [690, 0],
        ]);
        her(f, t);
        f.say(0.3, 2.8, 'g2', 'After a small one, there is often a big one.');
        f.say(3, 5.4, 'her', 'Then we had better hurry.');
      },
    },
  ],
  carve6: [
    {
      len: 8,
      bg: 'slab',
      draw(f, t) {
        f.draw(
          'e',
          [0, 1, 2, 3, 4, 5]
            .map((i) => {
              const x = 330 + (i % 3) * 330,
                y = 250 + Math.floor(i / 3) * 260;
              return (
                cog(x, y, 58, 8, i * 20) +
                builder(x + 130, y + 46) +
                etch(`M${x - 70} ${y + 100} h${120 + R(i) * 90} M${x - 70} ${y + 128} h${70 + R(i + 9) * 90}`, 7)
              );
            })
            .join(''),
        );
        caption(f, 8, 'Every family looked after one part of the machine. They wrote their names under it.');
      },
    },
    {
      len: 7.6,
      bg: 'hall',
      draw(f, t) {
        spinning(f, t, 2, 0.6);
        gang(f, t, FLOOR, [
          [430, 0],
          [600, t > 2.8 ? 15 : 0],
          [720, 0],
        ]);
        her(f, t);
        f.say(0.4, 2.7, 'g1', 'Wait. I know that name.');
        f.say(2.9, 5, 'g1', 'That is my great-great-grandmother!');
        f.say(5.2, 7.6, 'her', 'Then this machine belongs to you.');
      },
    },
  ],
  wheel3: [
    {
      len: 10.6,
      bg: 'hall',
      draw(f, t) {
        spinning(f, t, 3, 0.8);
        const c = go(t, 1.6, 1.8);
        gang(f, t, FLOOR, [
          [-90 + c * 380, c < 1 ? 12 : 0],
          [-220 + c * 640, c < 1 ? 12 : 0],
          [-330 + c * 890, c < 1 ? 12 : 0],
          [-440 + c * 1130, c < 1 ? 12 : 0],
        ]);
        her(f, t, 1130);
        f.once(0.2, 'hum');
        f.say(3.6, 5.8, 'her', 'You were already out! Why did you come back?');
        f.say(6, 8.2, 'g2', 'It is our machine. We want to help.');
        f.say(8.4, 10.6, 'g0', 'And I left my hat here.');
      },
    },
  ],
  carve7: [
    {
      len: 9.4,
      bg: 'slab',
      draw(f, t) {
        const a = sin(t * 2.2) * 9;
        f.draw(
          'e',
          `<g transform="rotate(${a.toFixed(1)} 800 130)">${etch('M800 130 V430', 15)}<circle cx="800" cy="510" r="96" fill="none" stroke="#54415c" stroke-width="15"/>${etch('M752 480 q48 -34 96 0 M752 540 q48 34 96 0')}</g><g transform="translate(${(-a * 7).toFixed(1)} 0)">${etch('M430 690 V210 H1170 V690')}${hut(520, 700, 0)}${hut(1090, 700, 0)}</g>${etch('M640 130 H960')}`,
        );
        caption(f, 9.4, 'In the heart hangs a stone as heavy as a hill. When the ground goes left, the stone swings right.');
      },
    },
  ],
  wheel4: [
    {
      len: 9.8,
      bg: 'hall',
      draw(f, t) {
        spinning(f, t, 3, 1.4);
        gang(f, t, FLOOR, [
          [430, t > 1 ? 9 : 0],
          [560, t > 1 ? 12 : 0],
          [690, t > 1 ? 7 : 0],
        ]);
        her(f, t);
        f.once(0.8, 'grumble');
        f.shake(0.8, 9, 9);
        f.say(1.4, 3.2, 'g1', 'It is starting again!');
        f.say(3.4, 5.4, 'g2', 'And this is the big one!');
        f.say(5.6, 7.6, 'her', 'Four wheels are turning. Only the heart is left.');
        f.say(7.8, 9.8, 'her', 'Hold on to something!');
      },
    },
  ],
  awake: [
    {
      len: 6.4,
      bg: 'hall',
      draw(f, t) {
        spinning(f, t, 3, 0.4 + t * 0.5);
        f.draw('glow', `<rect width="1600" height="900" fill="#7ff3e4" opacity="${(go(t, 0.4, 2) * 0.16).toFixed(2)}"/>`, true);
        gang(f, t, FLOOR, [
          [430, 12],
          [560, 14],
          [690, 10],
        ]);
        her(f, t, 1010, { sy: 1 });
        f.once(0.3, 'hum');
        f.once(1.4, 'opened');
        f.shake(0.4, 5, 8);
        f.big(1.6, 4.4, 'Five wheels!', 800, 240);
        f.say(4.6, 6.4, 'her', 'It is awake!');
      },
    },
    {
      len: 9.6,
      bg: 'town',
      draw(f, t) {
        const g = t > 0.6 && t < 6 ? sin(t * 17) * 26 * Math.min(1, (t - 0.6) * 2) * Math.min(1, 6 - t) : 0;
        f.back.setAttribute('transform', `translate(${g.toFixed(1)} 0)`);
        f.draw(
          'huts',
          [
            [420, 1, '#ff9a6b'],
            [660, 1.3, '#f2c14e'],
            [930, 1.1, '#7fd0c4'],
            [1160, 1.2, '#c79bf0'],
          ]
            .map(([x, k, c]) => house(x, k, c))
            .join(''),
        );
        [
          [540, 0],
          [800, 1],
          [1040, 2],
          [1260, 3],
        ].forEach(([x, i]) => f.at('c' + i, x, FLOOR, 96, { kind: 'cb' + i, flip: i > 1 }));
        f.once(0.6, 'grumble');
        f.once(2.4, 'grumble');
        f.once(4, 'grumble');
        f.say(6.4, 8, 'c1', 'Did you feel that?');
        f.say(8.1, 9.6, 'c2', 'Feel what?');
      },
    },
    {
      len: 11,
      bg: 'slab',
      draw(f, t) {
        const k = (i) => go(t, 0.5 + i * 0.5, 0.6);
        f.draw('e', five(t, 5).replaceAll('stroke-width="16"', 'stroke-width="13"'));
        f.draw(
          'b',
          [0, 1, 2, 3, 4].map((i) => `<g opacity="${k(i).toFixed(2)}">${builder(360 + i * 150, 690)}</g>`).join('') +
            `<g opacity="${k(5).toFixed(2)}">${etch('M1190 560 a34 34 0 1 1 0.1 0 M1160 545 c-30 50 -10 90 -30 120 M1220 545 c26 40 14 70 24 100 M1172 566 v52 c0 50 60 60 44 110 M1208 566 v52 c0 40 -10 60 8 110 M1194 730 l22 -14 l26 12', 9)}</g>`,
        );
        caption(f, 11, 'There is a new carving on the wall now, next to the old ones. Nobody will forget it again.');
      },
    },
  ],
});
// The second half. Other towns have machines, too, and they are all standing still.
const SPOT = [
    [330, 560],
    [450, 420],
    [585, 520],
    [700, 360],
    [830, 480],
    [945, 330],
    [1075, 440],
    [1190, 290],
    [1290, 410],
  ],
  lights = (t, lit, fresh = 0) =>
    etch(`M230 640 ${SPOT.map(([x, y], i) => `L${x} ${y} L${x + 34} ${y + (i % 2 ? 70 : -60)}`).join(' ')} L1370 330`, 5) +
    SPOT.map(([x, y], i) => {
      const a = i < lit ? (i === lit - 1 && fresh ? go(t, fresh, 0.8) : 1) : 0;
      return `<circle cx="${x}" cy="${y}" r="78" fill="#ffd45e" opacity="${(a * (0.42 + 0.12 * sin(t * 3 + i))).toFixed(2)}"/>${cog(x, y, 36, 8, a ? t * 26 * (i % 2 ? -1 : 1) : i * 17)}<circle cx="${x}" cy="${y}" r="17" fill="${a > 0.5 ? '#fff3c4' : '#8c7690'}" stroke="#54415c" stroke-width="7"/>`;
    }).join('');
const knock = (f, at) => [0, 0.22, 0.44].forEach((d) => f.once(at + d, 'creak'));
// After every town: one more light, and somebody new who comes along. talk: who says what, and from when to when.
const town = (n, talk, shake = 0) => [
  {
    len: 4.6,
    bg: 'slab',
    draw(f, t) {
      f.draw('e', lights(t, n, 1.2));
      f.once(1.2, 'hum');
      f.once(1.4, 'opened');
    },
  },
  {
    len: talk.at(-1)[1] + 0.2,
    bg: 'hall',
    draw(f, t) {
      spinning(f, t, 3, 0.8);
      if (shake) {
        f.once(shake, 'grumble');
        f.shake(shake, 2, 10);
      }
      const N = [4, 4, 5, 5, 6, 6, 6, 6][n - 1];
      gang(
        f,
        t,
        FLOOR,
        Array.from({ length: N }, (_, i) => [150 + i * 118, (i + n) % 3 ? 0 : 9, false]),
      );
      her(f, t, 1130);
      talk.forEach(([a, b, who, text]) => f.say(a, b, who, text));
    },
  },
];
Object.assign(scenes, {
  next: [
    {
      len: 9.2,
      bg: 'hall',
      draw(f, t) {
        spinning(f, t, 3, 0.6);
        gang(f, t, FLOOR, [
          [430, 0],
          [560, 0],
          [690, t > 5 ? 12 : 0],
        ]);
        her(f, t);
        f.say(0.4, 2.4, 'g0', 'It is so quiet now.');
        knock(f, 2.7);
        f.shake(2.7, 0.7, 4);
        f.say(3.6, 5.8, 'g1', 'That is not the ground. Somebody is knocking!');
        f.say(6, 9.2, 'her', 'It comes from the long pipe. From very far away.');
      },
    },
    {
      len: 9,
      bg: 'slab',
      draw(f, t) {
        f.draw('e', lights(t, 0));
        caption(f, 9, 'Behind the wheels, there is one more carving. Nine lights for nine towns, and each of them has a machine.');
      },
    },
    {
      len: 11,
      bg: 'hall',
      draw(f, t) {
        spinning(f, t, 3, 0.6);
        gang(f, t, FLOOR, [
          [430, 0],
          [560, 0],
          [690, 0],
        ]);
        her(f, t);
        f.say(0.3, 3.2, 'g2', 'All nine lights are out. Their machines are standing still.');
        f.say(3.4, 6.6, 'g1', 'We push the ground away from us. And then it shakes over there!');
        f.say(6.8, 9, 'her', 'Then we go and wake up the others.');
        f.say(9.2, 11, 'g0', 'All nine?');
      },
    },
  ],
  town1: town(1, [
    [0.3, 2.6, 'g3', 'We thought we were the only ones down here!'],
    [2.8, 4.4, 'g0', 'So did we.'],
    [4.6, 7.4, 'g3', 'We knocked on that pipe for two weeks. We are coming with you.'],
  ]),
  town2: town(2, [
    [0.3, 2.9, 'g3', 'When your machine woke up, all our cups fell off the shelf.'],
    [3.1, 4.6, 'her', 'Oh. Sorry about that.'],
    [4.8, 7.4, 'g3', 'Now it is awake here, too. And the cups are staying where they are.'],
  ]),
  town3: town(3, [
    [0.3, 3, 'g4', 'There is a rope from our machine to the next one. As thick as a house.'],
    [3.2, 5.4, 'her', 'So they were always meant to pull together.'],
    [5.6, 7.8, 'g1', 'One alone is only pushing the trouble next door.'],
  ]),
  town4: town(
    4,
    [
      [1.4, 3, 'g2', 'Hold on! There it is again!'],
      [3.2, 5, 'g4', 'It is already over.'],
      [5.2, 8, 'her', 'Four machines pushed back, all at the same time. Did you feel how short it was?'],
    ],
    0.3,
  ),
  town5: town(5, [
    [0.3, 3, 'g5', 'My grandmother always said that there were nine. Everybody laughed at her.'],
    [3.2, 5, 'her', 'Your grandmother was right.'],
    [5.2, 7.6, 'g5', 'I know. She told me every single day.'],
  ]),
  town6: town(6, [
    [0.3, 2.8, 'g5', 'We have a map of all the tunnels! It is very old.'],
    [3, 5, 'g1', 'You are holding it upside down.'],
    [5.2, 8.2, 'g5', 'We have been holding it like that for a hundred years.'],
  ]),
  town7: town(7, [
    [0.3, 3, 'g4', 'Nobody ever comes to visit us. They say that it is too deep.'],
    [3.2, 5, 'g0', 'We are here now. All of us.'],
    [5.2, 7.4, 'g4', 'I have only two chairs.'],
  ]),
  town8: town(
    8,
    [
      [1.6, 3.6, 'g2', 'That was a big one. The biggest so far.'],
      [3.8, 6, 'her', 'It wants to get out, and there is one gap left.'],
      [6.2, 8.4, 'g5', 'The last light. At the end of the pipe.'],
    ],
    0.2,
  ),
  nine: [
    {
      len: 6,
      bg: 'slab',
      draw(f, t) {
        f.draw('e', lights(t, 9, 1.4));
        f.once(1.4, 'hum');
        f.once(1.6, 'opened');
        f.big(2.2, 5.6, 'All nine!', 800, 190);
      },
    },
    {
      len: 10,
      bg: 'slab',
      draw(f, t) {
        const w = ((t * 230) % 1900) - 200;
        f.draw(
          'e',
          lights(t, 9) + etch(`M${w - 90} 690 q45 -${60 * Math.max(0.1, 1 - t / 8)} 90 0 q45 ${60 * Math.max(0.1, 1 - t / 8)} 90 0`, 14),
        );
        f.once(0.2, 'grumble');
        caption(
          f,
          10,
          'The biggest wave of all came in on one side. Nine towns pushed back, one after the other. On the other side, nothing came out.',
        );
      },
    },
    {
      len: 10.6,
      bg: 'hall',
      draw(f, t) {
        spinning(f, t, 3, 1);
        gang(
          f,
          t,
          FLOOR,
          Array.from({ length: 6 }, (_, i) => [130 + i * 122, i % 2 ? 10 : 6]),
        );
        her(f, t, 1130);
        f.say(0.4, 2.4, 'g3', 'And now it is quiet everywhere.');
        knock(f, 2.8);
        f.shake(2.8, 0.7, 4);
        f.say(3.8, 5.6, 'g0', 'Oh no. Who is that?');
        f.say(5.8, 8, 'g4', 'It is Whistle Rock.');
        f.say(8.2, 10.6, 'g4', 'They want to know if we would like some cake.');
      },
    },
  ],
});
export const CARVED = {
  3: 'carve1',
  6: 'carve2',
  9: 'carve3',
  12: 'carve4',
  15: 'carve5',
  18: 'wheel2',
  21: 'carve6',
  24: 'wheel3',
  27: 'carve7',
  30: 'wheel4',
  31: 'awake',
  39: 'town1',
  47: 'town2',
  55: 'town3',
  63: 'town4',
  71: 'town5',
  79: 'town6',
  87: 'town7',
  95: 'town8',
  103: 'nine',
};
export { film };
