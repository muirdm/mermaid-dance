// One address for everything. The main page is a cove she can walk about in, with a passage to each game. Going through one loads that game right here.
import { TYPING, CODE, ADVENTURE, ACTION, STORY, MACHINE, YOUNG, REEF, TWO, MERPAL, INSIDE, TRADEWIND } from './shells.js';
import { young } from './young.js';
import * as music from './music.js';
import { keepWorn } from './ui.js';
import { begin as watchScrolling } from './more.js';
import { hold } from './backup.js';
import * as voices from './voices.js';
import { save } from './store.js';
const KEY = 'mermaid-place';
// Inside of the page that keeps the sound (index.html), the edges of the screen are known only out there.
const outside = (() => {
  try {
    return window.top !== window.self && window.top.__shell ? window.top : null;
  } catch {
    return null;
  }
})();
if (outside) {
  const rule = document.head.appendChild(document.createElement('style')),
    edges = () => {
      const c = outside.getComputedStyle(outside.document.querySelector('#edge')),
        s = `:root { --st: ${c.paddingTop}; --sr: ${c.paddingRight}; --sb: ${c.paddingBottom}; --sl: ${c.paddingLeft}; }`;
      if (rule.textContent !== s) rule.textContent = s;
    };
  edges();
  for (const t of [300, 1200]) addEventListener('resize', () => setTimeout(edges, t));
}
const PLACES = {
  typing: { html: TYPING, css: [], load: () => import('./main.js'), title: 'Mermaid Dance: typing' },
  code: { html: CODE, css: ['code/code.css'], quest: true, load: () => import('../code/main.js'), title: 'The Rainbow Pearl: coding' },
  math: {
    html: ADVENTURE,
    css: ['css/adventure.css', 'math/math.css'],
    quest: true,
    load: () => import('../math/main.js'),
    title: "Opaline's Potion Shop: math",
  },
  mystery: {
    html: ADVENTURE,
    css: ['css/adventure.css', 'mystery/mystery.css'],
    quest: true,
    load: () => import('../mystery/main.js'),
    title: 'The Crusty Detective Agency: mysteries',
  },
  escape: {
    html: ADVENTURE,
    css: ['css/adventure.css', 'css/party.css', 'submarine/submarine.css'],
    quest: true,
    load: () => import('../submarine/main.js'),
    title: 'The Leaky Submarine: a game for two to four',
  },
  story: {
    html: STORY,
    css: ['css/adventure.css', 'story/story.css'],
    quest: true,
    load: () => import('../story/main.js'),
    title: 'The Silly Story Theater',
  },
  machine: {
    html: MACHINE,
    css: ['css/adventure.css', 'css/party.css', 'machine/machine.css'],
    quest: true,
    load: () => import('../machine/main.js'),
    title: 'The Machine Below',
  },
  reef: {
    html: REEF,
    css: ['css/adventure.css', 'css/party.css', 'reef/reef.css'],
    quest: true,
    load: () => import('../reef/main.js'),
    title: 'The Reef Games: for two to four',
  },
  two: {
    html: TWO,
    css: ['css/adventure.css', 'css/party.css', 'action/action.css', 'two/two.css'],
    quest: true,
    load: () => import('../two/main.js'),
    title: 'The Two of Us: a game for exactly two',
  },
  merpal: {
    html: MERPAL,
    css: ['css/adventure.css', 'css/party.css', 'action/action.css', 'merpal/merpal.css'],
    quest: true,
    load: () => import('../merpal/main.js'),
    title: 'Merpal: an adventure for one to four',
  },
  inside: {
    html: INSIDE,
    css: ['css/adventure.css', 'action/action.css', 'inside/inside.css'],
    quest: true,
    load: () => import('../inside/main.js'),
    title: 'The Inside Story: the body',
  },
  tradewind: {
    html: TRADEWIND,
    css: ['css/adventure.css', 'css/party.css', 'action/action.css', 'tradewind/tradewind.css'],
    quest: true,
    load: () => import('../tradewind/main.js'),
    title: 'Tradewind: a trading game',
  },
  play: {
    html: ACTION,
    css: ['css/adventure.css', 'css/party.css', 'action/action.css'],
    quest: true,
    load: () => import('../action/main.js'),
    title: 'Mermaid Dance',
  },
};
// The same doors, for somebody who does not read yet. A game that is not in here is not there for her at all.
const FOR_YOUNG = {
  typing: {
    html: YOUNG,
    css: ['css/adventure.css', 'young/young.css'],
    quest: true,
    load: () => import('../young/letters.js'),
    title: 'Mermaid Dance: letters',
  },
  math: {
    html: YOUNG,
    css: ['css/adventure.css', 'young/young.css'],
    quest: true,
    load: () => import('../young/math.js'),
    title: 'Mermaid Dance: counting',
  },
  story: {
    html: STORY,
    css: ['css/adventure.css', 'story/story.css', 'young/young.css'],
    quest: true,
    load: () => import('../young/story.js'),
    title: 'Mermaid Dance: silly stories',
  },
  mystery: {
    html: YOUNG,
    css: ['css/adventure.css', 'young/young.css'],
    quest: true,
    load: () => import('../young/cases.js'),
    title: 'Mermaid Dance: mysteries',
  },
  code: {
    html: YOUNG,
    css: ['css/adventure.css', 'young/young.css'],
    quest: true,
    load: () => import('../young/robot.js'),
    title: 'Mermaid Dance: robots',
  },
  play: PLACES.play,
  escape: PLACES.escape,
  reef: PLACES.reef,
  two: PLACES.two,
  merpal: PLACES.merpal,
  machine: PLACES.machine, // only when somebody bigger takes her along
};
// Where she is. A phone may throw the page away while something else is open, and forget even that; so there is a second note, which counts for a while.
const NOTE = 'md-last',
  jot = (p) => {
    try {
      if (p) localStorage.setItem(NOTE, JSON.stringify([p, Date.now()]));
      else localStorage.removeItem(NOTE);
    } catch {
      /* fine without it */
    }
  };
const remember = (p) => {
  try {
    if (p) sessionStorage.setItem(KEY, p);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* fine without it */
  }
  jot(p);
};
const where = () => {
  try {
    const p = sessionStorage.getItem(KEY);
    if (p) return p;
    if (sessionStorage.getItem('mermaid-from') !== null) return null;
    const [q, t] = JSON.parse(localStorage.getItem(NOTE)) || [];
    if (q && Object.hasOwn(PLACES, q) && Date.now() - t < 45 * 60000) {
      sessionStorage.setItem(KEY, q);
      return q;
    }
  } catch {
    /* home, then */
  }
  return null;
};
for (const e of ['pagehide', 'visibilitychange'])
  addEventListener(
    e,
    () => {
      if (e === 'pagehide' || document.hidden) jot(sessionStorage.getItem(KEY));
    },
    true,
  );
const css = (href) =>
  new Promise((res) => {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = globalThis.__styles?.[href] ? `${href}?v=${globalThis.__styles[href]}` : href;
    l.onload = l.onerror = res;
    document.head.append(l);
  });

// The page waits for its fonts, but not for long. Otherwise the title is drawn once in a borrowed font, and jumps when its own one comes.
const letters = () =>
  Promise.race([
    Promise.all(
      ["800 60px 'Sansita Swashed'", "600 26px 'Sansita Swashed'", '700 18px Andika', '400 18px Andika'].map((f) => document.fonts.load(f)),
    ),
    new Promise((ok) => setTimeout(ok, 2500)),
  ]).catch(() => {});
async function open(place) {
  const all = young() ? FOR_YOUNG : PLACES;
  if (!Object.hasOwn(all, place)) place = 'play';
  const p = all[place];
  document.title = p.title;
  try {
    if (outside) outside.document.title = p.title;
  } catch {
    /* only a name */
  }
  if (p.quest) document.body.dataset.quest = '1';
  document.body.dataset.place = place;
  await Promise.all([...p.css.map(css), letters()]);
  document.querySelector('#root').innerHTML = p.html;
  music.at(place);
  await p.load();
  outside?.__up?.();
}
// Each game keeps its own clocks and drawings running, so every trip starts with a clean page. Same address, though.
export function go(place) {
  remember(place);
  history.pushState({ place }, '');
  location.reload();
}
// Back to the cove, right outside the door she went in by.
export function home() {
  try {
    sessionStorage.setItem('mermaid-from', where() || '');
  } catch {
    /* the middle will do */
  }
  go(null);
}
window.addEventListener('popstate', (e) => {
  remember(e.state && e.state.place);
  location.reload();
});
if (window.history.state === null) history.replaceState({ place: where() }, '');
// One tap is one tap. An iPhone sometimes spends the first one on "hovering", and it loses a tap if the button was drawn again in the meantime. So a tap on a button counts as soon as the finger comes up.
// Each finger for itself: whoever holds a tablet often has a thumb resting on the edge of the screen.
const fingers = new Map();
let rolled = 0;
addEventListener('scroll', () => (rolled = performance.now()), { capture: true, passive: true });
const said = (b) => b.getAttribute('aria-label') || b.textContent;
addEventListener(
  'touchstart',
  (e) => {
    const down = new Set([...e.touches].map((q) => q.identifier)),
      t = performance.now();
    for (const id of fingers.keys()) if (!down.has(id)) fingers.delete(id);
    const b = e.target.closest?.('button');
    if (!b || b.closest('#pad') || t - rolled < 150) return;
    for (const c of e.changedTouches) fingers.set(c.identifier, { b, t, name: said(b), x: c.clientX, y: c.clientY });
  },
  { capture: true, passive: true },
);
addEventListener(
  'touchmove',
  (e) => {
    for (const c of e.changedTouches) {
      const f = fingers.get(c.identifier);
      if (f && Math.hypot(c.clientX - f.x, c.clientY - f.y) > 14) fingers.delete(c.identifier);
    }
  },
  { capture: true, passive: true },
);
addEventListener('touchcancel', () => fingers.clear(), { capture: true, passive: true });
addEventListener(
  'touchend',
  (e) => {
    for (const c of e.changedTouches) {
      const f = fingers.get(c.identifier);
      fingers.delete(c.identifier);
      if (!f || e.defaultPrevented || !e.cancelable || performance.now() - f.t > 1200) continue;
      const at = document.elementFromPoint(f.x, f.y)?.closest('button'),
        b = at === f.b || (at && !f.b.isConnected && said(at) === f.name) ? at : null;
      if (!b || b.disabled) continue;
      e.preventDefault();
      b.dispatchEvent(
        new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, view: window, detail: 1, clientX: f.x, clientY: f.y }),
      );
      return;
    }
  },
  { passive: false },
);
// Who gets around with the keyboard sees where it is. Everybody else is spared the ring.
addEventListener(
  'keydown',
  (e) => {
    if (e.key === 'Tab' || (/^Arrow/.test(e.key) && !/INPUT|TEXTAREA/.test(e.target.tagName)))
      document.documentElement.classList.add('tabbing');
  },
  true,
);
for (const t of ['pointerdown', 'touchstart'])
  addEventListener(t, () => document.documentElement.classList.remove('tabbing'), { capture: true, passive: true });
// A tap on the dark part around a menu closes it, the same as Escape.
let began = null;
addEventListener('pointerdown', (e) => (began = e.target), true);
document.addEventListener('click', (e) => {
  const t = e.target;
  if (t !== began || !t.classList?.contains('panelwrap')) return;
  t.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
});
keepWorn();
watchScrolling();
music.begin();
hold();
open(where()).catch((e) => (globalThis.__heal ? globalThis.__heal(e) : console.error(e)));
// Friends who are there right now. Only if she has any.
setTimeout(() => {
  try {
    if (
      JSON.parse(localStorage.getItem('mermaid-pals/v1'))?.list?.length ||
      ['play', 'escape', 'reef', 'two', 'merpal'].includes(document.body.dataset.place)
    )
      import('./online.js').then((m) => m.begin());
  } catch {
    /* another time */
  }
}, 2500);
// The voice for reading aloud gets ready while nothing else is going on, but only where something is read aloud.
if (voices.on() && !save.settings.hush && (save.settings.speak || young()))
  setTimeout(
    () =>
      document.body.dataset.place !== 'story' &&
      voices.load().then(
        () => young() && voices.ahead(Array.from({ length: 20 }, (_, i) => String(i + 1))),
        () => {},
      ),
    1500,
  );
