// What all the games for a five-year-old share: somebody who asks out loud, big pictures to tap, and stickers.
import { $, h, corners, playBtn, panel, sounds, first, btn, maker } from '../js/ui.js';
import { creature, itemSVG, itemNames, CREATURES } from '../js/creatures.js';
import { puppet, names as puppets } from '../story/puppets.js';
import { Merfolk, playerLook } from '../js/rig.js';
import { save } from '../js/store.js';
import { join } from './cast.js';
import { home } from '../js/boot.js';
import { count1 } from '../js/feats.js';
import { tell, hush, setYoung } from '../js/young.js';
import * as audio from '../js/audio.js';
export { h, tell, hush, audio };

export const mix = (l) => {
    const a = l.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  some = (l) => l[Math.floor(Math.random() * l.length)],
  int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  sleep = (ms) => new Promise((r) => setTimeout(r, ms * (sleep.k ?? 1)));
// What things are called when somebody says them.
const CALL = {
  king: 'king',
  dino: 'dinosaur',
  undies: 'underpants',
  dentures: 'false teeth',
  paper: 'toilet paper',
  cake: 'cake',
  bun: 'bun',
  chili: 'chili pepper',
  melon: 'watermelon',
  tea: 'cup of tea',
  icepants: 'icy pants',
  raincoat: 'raincoat',
  chest: 'treasure chest',
  goldloo: 'golden toilet',
  mic: 'microphone',
  lens: 'magnifying glass',
  yarn: 'ball of yarn',
  note: 'music note',
  otto: 'octopus',
  norman: 'starfish',
  biscuit: 'dolphin',
  moss: 'turtle',
  gill: 'clownfish',
  pinch: 'hermit crab',
  duncan: 'shark',
  glimmer: 'anglerfish',
  puck: 'puffer fish',
  racer: 'crab',
  jelly: 'jellyfish',
  bertha: 'whale',
  goldie: 'goldfish',
  grace: 'seahorse',
  zaza: 'manta ray',
  snip: 'lobster',
  sheldon: 'squid',
  kevin: 'Kevin',
  clarence: 'clam',
  bookworm: 'bookworm',
  polly: 'parrotfish',
  icecream: 'ice cream',
  man: 'man',
  brush: 'toothbrush',
  egg: 'egg',
  lettuce: 'sea slug',
  evie: 'eel',
  plate: 'pudding',
};
export const call = (n) => CALL[n] || n;
const MANY = {
  fish: 'fish',
  sheep: 'sheep',
  octopus: 'octopuses',
  undies: 'underpants',
  jelly: 'jellyfish',
  goldie: 'goldfish',
  puck: 'puffer fish',
  gill: 'clownfish',
  foot: 'feet',
  scissors: 'scissors',
  norman: 'starfish',
  bread: 'loaves of bread',
  tooth: 'teeth',
};
export const calls = (n, k = 2) => (k === 1 ? call(n) : MANY[n] || (/(s|x|sh|ch)$/.test(call(n)) ? call(n) + 'es' : call(n) + 's'));
export function pic(n) {
  if (n === 'me') {
    const m = new Merfolk(playerLook(save.look, false), { mood: 'happy' });
    m.update(0);
    m.svg.removeAttribute('class');
    return m.svg;
  }
  const P = (pic.names ||= (join(), new Set(puppets())));
  if (P.has(n)) return puppet(n);
  if (CREATURES.includes(n)) return creature(n);
  if (itemNames.includes(n)) {
    const d = document.createElement('div');
    d.innerHTML = itemSVG(n);
    return d.firstChild;
  }
  throw new Error('no picture of ' + n);
}
export const img = (n, cls = '') => {
  const s = h('span', { class: 'yg-pic ' + cls });
  s.append(pic(n));
  return s;
};
const EAR =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M5 15H12L21 7V33L12 25H5Z" fill="currentColor"/><path d="M26 14C29 17 29 23 26 26M31 9C37 15 37 25 31 31" stroke="currentColor" stroke-width="3.500" fill="none" stroke-linecap="round"/></svg>',
  TICK =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 21L17 30L33 11" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const tick = (fn, label = 'Done') =>
  h('button', {
    type: 'button',
    class: 'yg-tick',
    'aria-label': label,
    html: TICK,
    onclick: () => {
      audio.wake();
      fn();
    },
  });
// Dots, the way they are on a die, so that a number can be seen as well as heard.
export const dots = (n) =>
  h(
    'span',
    { class: 'yg-dots' },
    Array.from({ length: n }, () => h('i')),
  );

export function youngGame({ key, title: T, line, bg, face, kinds, order, before, levels = ['To 5', 'To 10', 'Harder', 'To 20'] }) {
  const ov = $('#overlay'),
    game = $('#game'),
    scene = $('#yg-scene'),
    play = $('#yg-play'),
    KEY = `mermaid-young-${key}/v1`;
  let prog = { v: 1, lv: 1, streak: 0, n: 0, stickers: [], pos: {} };
  try {
    prog = { ...prog, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    /* the first time */
  }
  const keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(prog));
    } catch {
      /* only for today */
    }
  };
  let run = 0,
    onEsc = null;
  scene.innerHTML = bg;
  game.dataset.yg = key;
  const show = (nodes, { cls = '', esc = null } = {}) => {
      ov.className = cls;
      ov.replaceChildren(...[nodes].flat().filter(Boolean));
      ov.hidden = false;
      onEsc = esc;
    },
    hide = () => {
      ov.hidden = true;
      ov.replaceChildren();
      onEsc = null;
    };
  function title() {
    run++;
    hush();
    play.replaceChildren(
      h(
        'div',
        { class: 'yg-gang' },
        face.map((n) => img(n)),
      ),
    );
    game.classList.add('yg-front');
    show(
      [
        h(
          'h1',
          { class: 'wordmark quest' },
          T.map((t) => h('span', {}, t)),
        ),
        h(
          'div',
          { class: 'row starts' },
          playBtn(() => {
            audio.wake();
            tell(line);
            hide();
            game.classList.remove('yg-front');
            loop();
          }),
          prog.stickers.length
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'go soft yg-book',
                  'aria-label': 'My stickers',
                  onclick: () => {
                    audio.wake();
                    hide();
                    game.classList.remove('yg-front');
                    beach(null).then(title);
                  },
                },
                img(prog.stickers.at(-1)),
              )
            : null,
        ),
        ...corners(
          home,
          () => settings(title),
          () => show(maker({ heading: '', needName: false, done: title, back: title }), { esc: title }),
        ),
      ],
      { cls: 'title', esc: home },
    );
  }
  function settings(back) {
    const off = h(
        'button',
        {
          type: 'button',
          class: 'pill',
          'aria-pressed': 'true',
          onclick: () => {
            setYoung(false);
            home();
          },
        },
        'Young mode',
      ),
      lv = [1, 2, 3, 4].map((n) =>
        h(
          'button',
          {
            type: 'button',
            class: 'pill',
            'aria-pressed': String(prog.lv === n),
            onclick: () => {
              prog.lv = n;
              prog.streak = 0;
              keep();
              settings(back);
            },
          },
          levels[n - 1],
        ),
      );
    show(
      panel(
        '',
        h('h1', {}, 'Settings'),
        h('h2', {}, 'For parents'),
        h(
          'p',
          {},
          'Everything is read aloud, with the voice of this device. If you hear nothing, check that it is not muted. It gets a little harder by itself when she gets things right.',
        ),
        h('div', { class: 'row' }, lv),
        h('h2', {}, 'Young mode'),
        h('p', {}, 'For a child who does not read yet. Turn it off to see the other games.'),
        h('div', { class: 'row' }, off),
        sounds(),
        h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', back))),
      ),
      { esc: back },
    );
  }
  const pause = () => {
    if (!ov.hidden) return;
    hush();
    show(
      [
        panel('small', h('div', { class: 'row mid' }, playBtn(hide))),
        ...corners(home, () =>
          settings(() => {
            hide();
            pause();
          }),
        ),
      ],
      { esc: hide },
    );
  };
  $('#menuBtn').onclick = pause;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (ov.hidden) pause();
      else onEsc?.();
    }
  });

  // One question. It is over when the kind says so.
  const pips = h('div', { class: 'yg-pips', 'aria-hidden': 'true' }),
    drawPips = () => pips.replaceChildren(...Array.from({ length: 5 }, (_, i) => h('i', { class: i < prog.n % 5 ? 'on' : '' })));
  function table(host) {
    const said = h('p', { 'aria-live': 'polite' }),
      bubble = h('button', {
        type: 'button',
        class: 'yg-ask',
        'aria-label': 'Say it again',
        html: EAR,
        onclick: () => {
          audio.wake();
          talk(said.textContent);
        },
      }),
      who = img(host, 'yg-host'),
      mat = h('div', { class: 'yg-mat' }),
      row = h('div', { class: 'yg-row' });
    bubble.append(said);
    play.replaceChildren(h('div', { class: 'yg-top' }, who, bubble, pips), mat, row);
    drawPips();
    const talk = async (t) => {
      who.classList.add('talk');
      const r = await tell(t);
      who.classList.remove('talk');
      return r;
    };
    const c = {
      mat,
      row,
      who,
      lv: prog.lv,
      miss: 0,
      talk,
      ask: (t, say = t) => {
        said.textContent = t;
        return talk(say);
      },
      oops: () => {
        c.miss++;
        audio.oops();
        who.classList.remove('no');
        void who.offsetWidth;
        who.classList.add('no');
      },
      yes: () => {
        audio.done();
        who.classList.remove('yes');
        void who.offsetWidth;
        who.classList.add('yes');
      },
      live: () => c.my === run,
      my: run,
      // Big cards. One tap says what it is and takes it. A wrong one costs nothing, so listening to them all is fine. wrong(item): what to say then. It comes back with the right one.
      cards: (items, { wrong, cls = '' } = {}) =>
        new Promise((res) => {
          audio.ahead(items.map((x) => x.say));
          const bs = items.map((x) => {
            const b = h('button', { type: 'button', class: 'yg-card ' + (x.cls || ''), 'aria-label': x.say }, x.node || img(x.pic));
            b.onclick = async () => {
              audio.wake();
              if (b.classList.contains('gone') || row.dataset.over) return;
              if (x.ok) {
                row.dataset.over = '1';
                b.classList.add('right');
                c.yes();
                await tell(x.say);
                return res(x);
              }
              b.classList.add('gone');
              c.oops();
              talk(wrong ? wrong(x) : `${x.say}. No, not that one.`);
            };
            return b;
          });
          delete row.dataset.over;
          row.className = 'yg-row ' + cls;
          row.replaceChildren(...bs);
        }),
      // Numbers to pick from. The dots under them help while she is new to this, and again after a miss.
      number: (n, { from = 1, to = 10, wrong } = {}) => {
        const near = mix(
          [n - 3, n - 2, n - 1, n + 1, n + 2, n + 3, ...(n > 11 ? [n - 10] : [])]
            .filter((q) => q >= Math.min(from, n) && q <= Math.max(to, n + 1) && q >= 0)
            .sort((a, b) => Math.abs(a - n) - Math.abs(b - n))
            .slice(0, prog.lv > 2 ? 5 : 3),
        ).slice(0, prog.lv > 2 ? 3 : 2);
        row.classList.toggle('help', prog.lv === 1);
        return c.cards(
          [n, ...near]
            .sort((a, b) => a - b)
            .map((q) => ({
              say: String(q),
              n: q,
              ok: q === n,
              cls: 'num',
              node: h('span', { class: 'yg-num' }, h('b', {}, String(q)), dots(q)),
            })),
          {
            cls: prog.lv === 1 ? 'help' : '',
            wrong: (x) => {
              row.classList.add('help');
              return (wrong || ((y) => `${y.n}. Hmm. Try it once more.`))(x);
            },
          },
        );
      },
      // Something that wants to be tapped before it goes on.
      tap: (el) =>
        new Promise((res) => {
          el.classList.add('poke');
          el.onclick = () => {
            audio.wake();
            audio.pluck();
            el.classList.remove('poke');
            el.onclick = null;
            res();
          };
        }),
      // Things that she can count by touching them.
      count: (list) => {
        let k = 0;
        list.forEach((e) => {
          e.onclick = () => {
            audio.wake();
            if (e.classList.contains('told')) {
              if (k === list.length) {
                k = 0;
                list.forEach((q) => q.classList.remove('told'));
              } else return;
            }
            k++;
            e.classList.add('told');
            audio.pop();
            tell(String(k));
          };
        });
      },
    };
    return c;
  }
  async function loop() {
    const my = ++run;
    let last = null,
      seen = [];
    while (my === run) {
      // Never the same kind twice in a row, and every kind has its turn before any comes back.
      let list = order(prog.lv).filter((k) => !seen.includes(k));
      if (!list.length) {
        seen = [last];
        list = order(prog.lv).filter((k) => k !== last);
      }
      const kind = list[0] === undefined ? last : some(list);
      last = kind;
      seen.push(kind);
      const K = kinds[kind],
        c = table(K.host ? some([K.host].flat()) : some(face));
      window.__yg = { kind, c };
      const ok = await K.play(c);
      if (my !== run || ok === false) return;
      prog.n++;
      prog.streak = c.miss ? Math.max(0, prog.streak - 2) : prog.streak + 1;
      if (prog.streak >= 6 && prog.lv < 4) {
        prog.lv++;
        prog.streak = 0;
      }
      if (c.miss > 2 && prog.lv > 1 && !prog.streak) prog.lv--;
      keep();
      drawPips();
      await sleep(700);
      if (my !== run) return;
      if (prog.n % 5 === 0) {
        await sticker();
        if (my !== run) return;
      }
    }
  }
  /* ---------- stickers ---------- */
  const POOL = [
    'king',
    'grandma',
    'princess',
    'pirate',
    'baby',
    'pig',
    'dino',
    'octopus',
    'elephant',
    'robot',
    'chicken',
    'dragon',
    'poop',
    'cake',
    'rocket',
    'car',
    'train',
    'plane',
    'volcano',
    'rainbow',
    'moon',
    'tree',
    'flower',
    'chest',
    'toilet',
    'bed',
    'melon',
    'undies',
    'bath',
    'school',
    'heart',
    'fireworks',
    'biscuit',
    'otto',
    'norman',
    'moss',
    'bertha',
    'jelly',
    'racer',
    'duncan',
    'grace',
    'gladys',
    'goldie',
    'puck',
    'boing',
    'dentures',
    'sock',
    'crane',
    'turtle',
    'butt',
    'mermaid',
  ];
  async function sticker() {
    const my = run,
      left = POOL.filter((n) => !prog.stickers.includes(n)),
      three = mix(left.length >= 3 ? left : POOL).slice(0, 3);
    play.replaceChildren();
    const c = table('me');
    audio.fanfare();
    c.mat.append(
      h(
        'div',
        { class: 'yg-stars' },
        Array.from({ length: 5 }, () => img('star')),
      ),
    );
    c.ask('You get a sticker! Which one?');
    const got = await c.cards(
      three.map((n) => ({ pic: n, say: call(n), ok: true })),
      { cls: 'three' },
    );
    if (my !== run) return;
    prog.stickers.push(got.pic);
    keep();
    count1('stickers', prog.stickers.length);
    await sleep(500);
    await beach(got.pic);
  }
  // Her own page. Every sticker can be put wherever she likes.
  function beach(fresh) {
    return new Promise((res) => {
      const pad = h('div', { class: 'yg-beach' });
      play.replaceChildren(
        pad,
        h(
          'div',
          { class: 'yg-corner' },
          tick(() => {
            hush();
            res();
          }),
        ),
      );
      prog.stickers.forEach((n, i) => {
        const at = prog.pos[i] || [12 + ((i * 37) % 76), 18 + ((i * 23) % 60)],
          s = img(n, 'yg-stick' + (fresh && i === prog.stickers.length - 1 ? ' new' : ''));
        s.style.left = at[0] + '%';
        s.style.top = at[1] + '%';
        pad.append(s);
        let on = null;
        s.onpointerdown = (e) => {
          audio.wake();
          s.setPointerCapture(e.pointerId);
          on = [e.clientX, e.clientY];
          pad.append(s);
          s.classList.add('held');
          tell(call(n));
        };
        s.onpointermove = (e) => {
          if (!on) return;
          const r = pad.getBoundingClientRect();
          prog.pos[i] = [
            Math.max(3, Math.min(97, ((e.clientX - r.left) / r.width) * 100)),
            Math.max(5, Math.min(95, ((e.clientY - r.top) / r.height) * 100)),
          ].map((v) => +v.toFixed(1));
          s.style.left = prog.pos[i][0] + '%';
          s.style.top = prog.pos[i][1] + '%';
        };
        s.onpointerup = s.onpointercancel = () => {
          on = null;
          s.classList.remove('held');
          keep();
          audio.pop();
        };
      });
      if (fresh) tell(`A ${call(fresh)}! Put it wherever you like.`);
    });
  }
  before?.({ prog, keep });
  title();
  window.__young = {
    get prog() {
      return prog;
    },
    set(o) {
      Object.assign(prog, o);
      keep();
    },
    kinds,
    one: async (k, lv) => {
      run++;
      hide();
      game.classList.remove('yg-front');
      if (lv) prog.lv = lv;
      const c = table(kinds[k].host ? some([kinds[k].host].flat()) : some(face));
      window.__yg = { kind: k, c };
      await kinds[k].play(c);
      return 'over';
    },
    beach,
    sticker,
  };
  return { title };
}
