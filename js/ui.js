// Small building blocks shared by the crossroads and the adventure games.
import { clock } from './clock.js';
import { save, persist } from './store.js';
import {
  Merfolk,
  headView,
  playerLook,
  SKINS,
  HAIRS,
  TAILS,
  HAIRSTYLES,
  PATTERNS,
  FINS,
  finPic,
  EYES,
  DEFAULT_LOOK,
  mixed,
} from './rig.js';
import { mixer } from './mixer.js';
import { THINGS, SLOTS, found, thingSVG, progress } from './wardrobe.js';
import * as audio from './audio.js';
import { fill } from './full.js';
import * as music from './music.js';
import { TRACKS } from '../music/tracks.js';
export const $ = (s) => document.querySelector(s);
export const h = (tag, props = {}, ...kids) => {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (k === 'class') n.className = v;
    else if (k.startsWith('on')) n[k] = v;
    else if (k === 'html') n.innerHTML = v;
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...kids.flat(3).filter((x) => x !== null && x !== undefined && x !== false));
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
export const panel = (cls, ...k) => h('div', { class: 'panelwrap' }, h('div', { class: 'panel ' + cls, role: 'dialog' }, ...k));
export const first = (b) => {
  b.dataset.first = '1';
  return b;
};
// The same three controls in every game: Play in the middle, home in the top left corner, settings in the bottom left one.
const TRI =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.2v15.6c0 1.2 1.3 2 2.4 1.3l12.3-7.8c1-.6 1-2 0-2.6L8.400 2.9C7.300 2.200 6 3 6 4.200Z" fill="currentColor"/></svg>';
const HOUSE =
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 4.500 19.500h5V33c0 1.100.900 2 2 2h6V25h5v10h6c1.100 0 2-.900 2-2V19.500h5Z" fill="currentColor" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"/></svg>';
const GEAR = `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor">${[0, 45, 90, 135].map((a) => `<rect x="16.500" y="3" width="7" height="34" rx="2.500" transform="rotate(${a} 20 20)"/>`).join('')}<circle cx="20" cy="20" r="12.500"/></g><circle cx="20" cy="20" r="5.500" fill="#fff6f0"/></svg>`;
const icon = (cls, label, svg, fn) =>
  h('button', {
    class: cls,
    type: 'button',
    'aria-label': label,
    title: label,
    html: svg,
    onclick: () => {
      audio.wake();
      fn();
    },
  });
export const playBtn = (fn) =>
  first(
    h('button', {
      class: 'go play',
      type: 'button',
      html: TRI + '<span>Play</span>',
      onclick: () => {
        audio.wake();
        fill();
        fn();
      },
    }),
  );
export const corners = (home, gear, me) =>
  [home ? icon('edgebtn house', 'Home', HOUSE, home) : null, icon('edgebtn gear', 'Settings', GEAR, gear), me ? portrait(me) : null].filter(
    Boolean,
  );
// A little picture of her, with whatever she is wearing. It opens the page where she can change. redraw: after she has changed.
export function portrait(fn, label = 'My mermaid') {
  const b = icon('edgebtn mebtn', label, '', fn);
  b.redraw = () => {
    const m = new Merfolk(playerLook(save.look), { mood: 'happy' });
    m.update(0);
    m.svg.setAttribute('viewBox', headView(save.look));
    m.svg.removeAttribute('class');
    b.replaceChildren(m.svg);
  };
  b.redraw();
  return b;
}
const BOOK =
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 10C15 6.500 9 6 4.500 7V31.500C9 30.500 15 31 20 34.500C25 31 31 30.500 35.500 31.500V7C31 6 25 6.500 20 10Z" fill="currentColor"/><path d="M20 11V33M9 14.500C12 14.200 14 14.700 16 15.700M9 21C12 20.700 14 21.200 16 22.200M31 14.500C28 14.200 26 14.700 24 15.700M31 21C28 20.700 26 21.200 24 22.200" stroke="#fff6f0" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>';
export const chaptersBtn = (fn) =>
  h('button', {
    class: 'go soft pict',
    type: 'button',
    html: BOOK + '<span>Chapters</span>',
    onclick: () => {
      audio.wake();
      fn();
    },
  });
export const toggle = (label, get, set) => {
  const b = h('button', { class: 'pill', type: 'button' }, label),
    d = () => b.setAttribute('aria-pressed', String(!!get()));
  b.onclick = () => {
    set(!get());
    persist();
    d();
  };
  d();
  return b;
};
// Everything about sound, for every menu. The list of tracks stays folded up unless asked for.
export const sounds = ({ list = false } = {}) => {
  const s = save.settings,
    rows = [],
    on = h(
      'button',
      {
        class: 'pill',
        type: 'button',
        onclick: () => {
          music.setMusic(!s.bgm);
          draw();
        },
      },
      'Music',
    ),
    vol = h('input', {
      type: 'range',
      min: '5',
      max: '100',
      step: '1',
      value: String(Math.round(s.vol * 100)),
      'aria-label': 'Music volume',
      oninput: () => music.setVolume(vol.value / 100),
    });
  const track = (id, name, about) => {
    const b = h(
      'button',
      {
        class: 'track',
        type: 'button',
        onclick: () => {
          music.setTrack(id);
          draw();
        },
      },
      h('b', {}, name),
      h('span', {}, about),
    );
    rows.push([id, b]);
    return b;
  };
  const all = h(
    'div',
    { class: 'tracks', hidden: !list },
    track('auto', 'A different one in each place', 'The music changes when you swim somewhere new'),
    ...TRACKS.map((t) => track(t.id, t.name, t.about)),
  );
  const pick = h('button', {
    class: 'linkish',
    type: 'button',
    onclick: () => {
      all.hidden = !all.hidden;
      draw();
    },
  });
  const draw = () => {
    on.setAttribute('aria-pressed', String(!!s.bgm));
    pick.textContent = all.hidden ? 'Choose the music' : 'Hide the list';
    vol.disabled = !s.bgm;
    rows.forEach(([id, b]) => b.setAttribute('aria-pressed', String(!!s.bgm && s.track === id)));
  };
  draw();
  return h(
    'div',
    { class: 'soundbox' },
    h('h2', {}, 'Music'),
    h('div', { class: 'row' }, on, h('label', { class: 'vol' }, 'Quiet', vol, 'Loud'), list ? null : pick),
    all,
    h('h2', {}, 'Sounds'),
    h(
      'div',
      { class: 'row' },
      toggle(
        'Sound effects',
        () => s.sound,
        (v) => {
          s.sound = v;
          if (!v) audio.stopDance();
        },
      ),
      toggle(
        'Dance music',
        () => s.music,
        (v) => {
          s.music = v;
          if (!v) audio.stopDance();
        },
      ),
      toggle(
        'Read the story aloud',
        () => s.speak,
        (v) => (s.speak = v),
      ),
    ),
  );
};

// One picture to pick. Something she has not found yet is there too, in gray, with a clue. tell: puts words in the line at the bottom.
const picture = (art, label, { on, off, pick, tell, cls = '' }) => {
  const t = off || label,
    b = h('button', {
      class: `card pic1 ${cls}${off ? ' notyet' : ''}`,
      type: 'button',
      title: t,
      'aria-label': t,
      'aria-disabled': off ? 'true' : null,
      'aria-pressed': off ? null : String(!!on),
      onpointerenter: () => tell(t),
      onpointerleave: (e) => e.pointerType === 'mouse' && tell(''),
      onfocus: () => tell(t),
      onclick: () => {
        tell(t);
        if (!off) pick();
      },
    });
  b.append(art);
  return b;
};
const locked = (k, have) => (THINGS[k] && !have.includes(k) ? `${THINGS[k].name}. Not found yet. ${THINGS[k].where}${progress(k)}` : null),
  markup = (t) => h('i', { html: t });

// Some looks used to be free and now have to be earned. Whatever she has on already is hers to keep. And tails have moved from her back to her waist.
export function keepWorn() {
  const k = save.look;
  if (!k || k.kept) return;
  if (THINGS[k.back]?.slot === 'waist') {
    k.waist ||= k.back;
    k.back = null;
  }
  k.kept = true;
  persist();
  try {
    const p = JSON.parse(localStorage.getItem('mermaid-action/v1')) || {},
      own = (p.own ||= []);
    for (const id of [HAIRSTYLES[k.style], PATTERNS[k.pattern], FINS[k.fin]]) if (THINGS[id] && !own.includes(id)) own.push(id);
    localStorage.setItem('mermaid-action/v1', JSON.stringify(p));
  } catch {
    /* then she can earn it */
  }
}
// Who is she? The one page for changing her, shared by every game.
// hat: what this game gives her to wear. Something she found herself goes on instead. extra: anything else a game wants to ask.
export function maker({ heading, hat, princess = false, needName, done, back, change, extra, start }) {
  const look = { ...DEFAULT_LOOK, ...save.look },
    dress = () => {
      const L = playerLook(look, princess);
      return hat ? { ...L, crown: hat } : L;
    },
    d = new Merfolk(dress(), { mood: 'happy' });
  d.setMode('dance');
  const upd = () => {
    d.setLook(dress());
    save.look = { ...look };
    persist();
    change?.();
  };
  // The last one of the colors is her own to mix. It starts from whatever she has on, and look.mine remembers it.
  let mixing = null;
  const sw = (key, cols, n) => {
    const two = key === 'tail',
      now = () => (mixed(key, look[key]) ? look[key] : cols[look[key] || 0] || cols[0]),
      ways = (c) => (two ? `linear-gradient(135deg, ${c[0]} 55%, ${c[1]} 55%)` : c),
      set = (v) => {
        look[key] = v;
        if (mixed(key, v)) look.mine = { ...look.mine, [key]: v };
      },
      own = mixed(key, look.mine?.[key]) ? look.mine[key] : null,
      on = mixed(key, look[key]),
      open = on && mixing === key;
    const bs = cols.map((c, i) =>
      h('button', {
        class: 'sw',
        type: 'button',
        style: `--c:${ways(c)}`,
        'aria-label': `${n} ${i + 1}`,
        'aria-pressed': String(!on && (look[key] || 0) === i),
        onclick: () => {
          set(i);
          mixing = null;
          upd();
          again();
        },
      }),
    );
    const mine = h('button', {
      class: `sw swmix${own ? '' : ' none'}`,
      type: 'button',
      style: own ? `--c:${ways(own)}` : '',
      title: 'Mix a color',
      'aria-label': 'Mix my own color',
      'aria-pressed': String(on),
      onclick: () => {
        if (open) mixing = null;
        else {
          if (!on) set(own || now());
          mixing = key;
        }
        upd();
        again();
        if (mixing) body.querySelector('.mixer')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      },
    });
    const c = now();
    return h(
      'div',
      {},
      h('div', { class: 'row' }, ...bs, mine),
      open
        ? mixer(
            two
              ? [
                  ['Tail', c[0]],
                  ['Fins', c[1]],
                ]
              : [['', c]],
            (i, v) => {
              set(two ? (i ? [look[key][0], v] : [v, look[key][1]]) : v);
              d.setLook(dress());
              mine.style.setProperty('--c', ways(look[key]));
            },
            () => {
              upd();
              if (body.querySelector('.pics')) fresh();
            },
          )
        : null,
    );
  };
  // A piece of her own self, in her own colors, for the pictures.
  const bit = (o, box) => {
    const f = new Merfolk({ skin: '#fff' });
    f.phase = 0;
    f.svg.setAttribute('viewBox', box);
    f.svg.removeAttribute('class');
    f.setLook({
      ...playerLook({ ...look, hat: null, face: null, back: null, ears: null, waist: null, hands: null, ...o }),
      necklace: false,
    });
    f.update(0);
    return f.svg;
  };
  const NAMES = {
      waves: 'Long waves',
      ponytail: 'Ponytail',
      bob: 'Short bob',
      scales: 'Scales',
      plain: 'Plain',
      classic: 'Classic',
      round: 'Round',
    },
    say = h('p', { class: 'tells', 'aria-live': 'polite' }),
    tell = (t) => (say.textContent = t);
  // The ones that everybody has come first, and then the ones to find.
  const grid = (key, list, box, big) => {
    const have = found(),
      all = list.map((k, i) => [k, i]).sort((a, b) => !!THINGS[a[0]] - !!THINGS[b[0]] || !!THINGS[a[0]]?.world - !!THINGS[b[0]]?.world);
    return h(
      'div',
      { class: 'pics' + (big ? ' big1' : '') },
      all.map(([k, i]) =>
        picture(key === 'fin' ? markup(finPic(k, playerLook(look))) : bit({ [key]: i }, box), THINGS[k]?.name || NAMES[k], {
          tell,
          off: locked(k, have),
          on: (look[key] || 0) === i,
          pick: () => {
            look[key] = i;
            upd();
            again();
          },
        }),
      ),
    );
  };
  const worn = () => {
    const have = found(),
      L = playerLook(look);
    return Object.entries(SLOTS)
      .filter(([x]) => ['hat', 'face', 'ears', 'back', 'waist', 'hands'].includes(x))
      .map(([slot, title]) => [
        h('h2', {}, title),
        h(
          'div',
          { class: 'pics' },
          picture(
            markup(
              '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" stroke-width="4"/><path d="M11 29L29 11" stroke="currentColor" stroke-width="4"/></svg>',
            ),
            'Nothing',
            {
              tell,
              on: !look[slot],
              pick: () => {
                look[slot] = null;
                upd();
                again();
              },
            },
          ),
          Object.entries(THINGS)
            .filter(([, x]) => x.slot === slot)
            .sort((a, b) => !!a[1].world - !!b[1].world)
            .map(([k, x]) =>
              picture(markup(thingSVG(k, L)), `${x.name}. ${x.perk}.`, {
                tell,
                off: locked(k, have),
                on: look[slot] === k,
                pick: () => {
                  look[slot] = k;
                  upd();
                  again();
                },
              }),
            ),
        ),
      ])
      .flat();
  };
  const flip = (label, key) => {
    const b = h(
        'button',
        {
          class: 'pill',
          type: 'button',
          onclick: () => {
            look[key] = !look[key];
            m();
            upd();
          },
        },
        label,
      ),
      m = () => b.setAttribute('aria-pressed', String(!!look[key]));
    m();
    return b;
  };
  const pages = [
    [
      'Tail',
      () => [
        h('h2', {}, 'Color'),
        sw('tail', TAILS, 'Tail color'),
        h('h2', {}, 'Pattern'),
        grid('pattern', PATTERNS, '-64 -140 88 88'),
        h('h2', {}, 'Fin'),
        grid('fin', FINS),
      ],
    ],
    [
      'Hair',
      () => [
        h('h2', {}, 'Style'),
        grid('style', HAIRSTYLES, '-104 -386 208 208', true),
        h('h2', {}, 'Color'),
        sw('hair', HAIRS, 'Hair color'),
      ],
    ],
    [
      'Face',
      () => [
        h('h2', {}, 'Skin'),
        sw('skin', SKINS, 'Skin'),
        h('h2', {}, 'Eyes'),
        sw('eyes', EYES, 'Eye color'),
        h('h2', {}, 'And'),
        h('div', { class: 'row' }, flip('Freckles', 'freckles'), flip('Long lashes', 'lashes'), flip('Glasses', 'glasses')),
      ],
    ],
    ['Accessories', worn],
  ];
  // New colors in the little pictures, without taking the mixer away from under her finger.
  const fresh = () => {
    const n = h('div', {}, ...pages[at][1]()).querySelectorAll('.pics');
    body.querySelectorAll('.pics').forEach((e, i) => n[i] && e.replaceWith(n[i]));
  };
  let at = 0;
  const again = () => turn(at, true),
    body = h('div', { class: 'looks' }),
    tabs = pages.map(([n, make], i) => h('button', { class: 'tab', type: 'button', onclick: () => turn(i) }, n)),
    turn = (i, keep) => {
      at = i;
      const y = body.scrollTop;
      body.replaceChildren(...pages[i][1]());
      body.scrollTop = keep ? y : 0;
      if (!keep) {
        tell('');
        mixing = null;
      }
      tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    };
  turn(0);
  const nm = h('input', {
    class: 'namebox',
    type: 'text',
    maxlength: '14',
    value: save.name || '',
    placeholder: 'Make up a name',
    'aria-label': 'Mermaid name',
    autocomplete: 'off',
  });
  const fin = () => {
    if (needName) {
      const v = nm.value.replace(/[^a-zA-Z '\-]/g, '').trim();
      if (!v) {
        nm.focus();
        nm.placeholder = 'First, a name';
        return;
      }
      save.name = v;
    }
    upd();
    done();
  };
  nm.onkeydown = (e) => {
    if (e.key === 'Enter') fin();
  };
  const node = panel(
    extra ? 'change more' : 'change',
    h(
      'div',
      { class: 'who' },
      h('h1', {}, heading),
      needName ? nm : null,
      needName && !save.name ? h('p', { class: 'madeup' }, 'Friends can see it, so make one up.') : null,
    ),
    h('div', { class: 'maker' }, h('div', { class: 'doll' }, d.svg), h('div', {}, h('div', { class: 'tabs' }, ...tabs), body, say)),
    extra || null,
    h(
      'div',
      { class: 'row', style: 'margin-top:20px' },
      start || (needName && !save.name) ? playBtn(fin) : first(btn('Done', fin)),
      btn('Back', back, 'linkish'),
    ),
  );
  const t0 = performance.now();
  clock((t) => {
    if (!node.isConnected && t > t0 + 500) return false;
    d.update(Math.max(0, t - t0) / 1000);
  });
  return node;
}
