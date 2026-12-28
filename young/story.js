// Silly stories for somebody who does not read yet. She picks pictures, the storyteller says them, and the puppets do whatever she said.
// Two ways to play: a book of her own, made of whatever she likes, and the four stories from the big theater with a picture for every choice.
import { $, h, corners, playBtn, panel, sounds, first, btn, maker } from '../js/ui.js';
import { home } from '../js/boot.js';
import { setYoung } from '../js/young.js';
import * as audio from '../js/audio.js';
import { Theater } from '../story/theater.js';
import { noise, speak, hush } from '../story/sound.js';
import { act, place, tallOf, SPOT } from './act.js';
import * as voice from '../story/voice.js';
import { puppet } from '../story/puppets.js';
import { pic, doing, sign, taleSign } from './signs.js';
import { makeGames, letters, zi } from './read.js';
import { TALES, choices, fill } from './tales.js';
import { PLAYS, STEPS, ORDER } from '../story/plays.js';
import { lang } from '../story/lang.js';
import { TONGUES, tongue, setTongue } from '../js/tongue.js';
import { phrase, WHO, WHERE, THING, SETS, ASK, LINES, sentence, needs, quiz, about } from './words.js';

const line = (t, who = 'f') => {
  const words = Array.isArray(t) ? t : phrase(t);
  return words.length === 1 && words[0].w ? lang.wordClip(words[0].w) : { words, who };
};

/* ---------- pictures for the cards ---------- */
const svg = (d) => `<svg viewBox="0 0 40 40" aria-hidden="true">${d}</svg>`,
  ICON = {
    tick: svg(
      '<path d="M8 21L17 30L33 11" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    ),
    again: svg(
      '<path d="M32 20A12 12 0 1 1 27 10.300" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M20 4L31 9L23 18Z" fill="currentColor"/>',
    ),
    more: svg(
      '<path d="M9 4H25L32 11V36H9Z" fill="#fff" stroke="currentColor" stroke-width="3.500" stroke-linejoin="round"/><path d="M20.500 15V29M13.500 22H27.500" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/>',
    ),
    book: svg(
      '<path d="M20 10C15 6.500 9 6 4.500 7V31.500C9 30.500 15 31 20 34.500C25 31 31 30.500 35.500 31.500V7C31 6 25 6.500 20 10Z" fill="currentColor"/><path d="M20 11V33" stroke="#fff6f0" stroke-width="2.500"/>',
    ),
    dice: svg(
      '<rect x="6" y="6" width="28" height="28" rx="7" fill="currentColor"/><g fill="#fff"><circle cx="14" cy="14" r="3"/><circle cx="26" cy="14" r="3"/><circle cx="20" cy="20" r="3"/><circle cx="14" cy="26" r="3"/><circle cx="26" cy="26" r="3"/></g>',
    ),
    back: svg(
      '<path d="M24 8L12 20L24 32" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    ),
  };
const round = (kind, fn, label, cls = '') =>
  h('button', {
    type: 'button',
    class: `yg-round ${cls}`,
    'aria-label': label,
    html: ICON[kind],
    onclick: () => {
      audio.wake();
      fn();
    },
  });

/* ---------- the page ---------- */
function start() {
  const KEY = tongue() === 'zh' ? 'mermaid-young-story/v1' : `mermaid-young-story-${tongue()}/v1`;
  let prog = { v: 1, books: [] };
  try {
    prog = { ...prog, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    /* the first one */
  }
  const keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(prog));
    } catch {
      /* only for today */
    }
  };
  const T = new Theater(),
    game = $('#game'),
    ov = $('#overlay'),
    desk = $('#st-desk');
  $('#st-top').append(T.el);
  game.classList.add('yg-story');
  T.clear('party');
  let run = 0,
    onEsc = null;
  const live = (p) => {
      const r = run;
      return new Promise((res) =>
        Promise.resolve(p).then(
          (v) => r === run && res(v),
          () => r === run && res(null),
        ),
      );
    },
    mix = (l) => {
      const a = l.slice();
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    };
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
    },
    tell = (t, who) => speak(Array.isArray(t) || typeof t === 'string' ? line(t, who) : t),
    soon = (t) => voice.make(line(t), true).catch(() => {});
  const halt = () => {
    run++;
    hush();
    T.clear('party');
    T.open(false);
    desk.replaceChildren();
  };

  function title() {
    halt();
    T.open(true);
    game.classList.add('st-front');
    [
      ['pig', 150, 160],
      ['king', 330, 210],
      ['toilet', 520, 180],
      ['dino', 720, 220],
      ['poop', 880, 130],
    ].forEach(([n, x, H], i) => {
      const a = T.put(n, { x, h: H, stick: n !== 'toilet', flip: x > 520 ? -1 : 1 });
      if (n !== 'toilet') setTimeout(() => a.hop(400, 26 + i * 5, 460), i * 160);
    });
    show(
      [
        h('h1', { class: 'wordmark quest' }, h('span', {}, 'Silly'), h('span', {}, 'Stories')),
        h(
          'div',
          { class: 'row starts' },
          playBtn(() => {
            hide();
            game.classList.remove('st-front');
            shelf();
          }),
        ),
        ...corners(
          home,
          () => settings(title),
          () => show(maker({ heading: '', needName: false, done: title, back: title }), { esc: title }),
        ),
      ],
      { cls: 'title st-title', esc: home },
    );
  }
  function settings(back) {
    show(
      panel(
        '',
        h('h1', {}, 'Settings'),
        h('h2', {}, 'For parents'),
        h(
          'p',
          {},
          `Everything is in ${lang.info.name}, and nothing has to be read. A tap on a picture says it. A moment later the story goes on with that one, unless she taps another. The storyteller is a computer voice that runs on this device. It is about ${tongue() === 'zh' ? 47 : 160} MB, and comes down only once.`,
        ),
        h('h2', {}, 'Language'),
        h(
          'div',
          { class: 'row' },
          ...TONGUES.map(([id, t]) =>
            h(
              'button',
              {
                type: 'button',
                class: 'pill',
                'aria-pressed': String(tongue() === id),
                onclick: () => {
                  if (tongue() !== id) {
                    setTongue(id);
                    location.reload();
                  }
                },
              },
              t,
            ),
          ),
        ),
        h('h2', {}, 'Young mode'),
        h('p', {}, 'For a child who does not read yet. Turn it off to see the other games.'),
        h(
          'div',
          { class: 'row' },
          h(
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
        ),
        sounds(),
        h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', back))),
      ),
      { esc: back },
    );
  }
  const pause = () => {
    if (!ov.hidden) return;
    hush();
    T.live.forEach((x) => x.pause());
    const on = () => {
      T.live.forEach((x) => x.play());
      hide();
    };
    show(
      [
        panel(
          'small',
          h(
            'div',
            { class: 'row mid' },
            playBtn(on),
            round(
              'back',
              () => {
                hide();
                shelf();
              },
              'Choose a story',
              'soft',
            ),
          ),
        ),
        ...corners(home, () =>
          settings(() => {
            hide();
            pause();
          }),
        ),
      ],
      { esc: on },
    );
  };
  $('#menuBtn').onclick = pause;
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (ov.hidden) pause();
      else onEsc?.();
    }
  });
  // The voice may still be on its way. Somebody is looking for it, and the bar shows how it is going.
  async function voiced() {
    if (voice.state.ready) return;
    const bar = h('i'),
      up = voice.load(lang, (k) => (bar.style.width = `${k * 100}%`));
    bar.style.width = `${voice.state.part * 100}%`;
    T.clear('party');
    T.open(true);
    const c = T.put('crane', { x: 500, h: 260 });
    c.shake(60000, 4);
    desk.replaceChildren(h('div', { class: 'st-bar yg-bar' }, bar));
    await live(
      up.catch(
        () =>
          new Promise((res) => {
            desk.replaceChildren(
              h('p', { class: 'yg-small' }, 'The voice could not be loaded. It needs the internet the first time.'),
              round('again', () => voiced().then(res), 'Try again'),
            );
          }),
      ),
    );
    T.clear('party');
  }

  // Pictures to pick from. One tap says it and tries it on, and then it goes on by itself. Until then she can still tap another one. Comes back with its name.
  function cards(list, { draw, say, look, one, more, side, ready, text } = {}) {
    if (text && lang.info.slow) list.forEach((id) => soon(text(id))); // A voice that takes its time gets started on all of them.
    return live(
      new Promise((res) => {
        let up = null,
          turn = 0;
        const bs = list.map((id) =>
          h(
            'button',
            {
              type: 'button',
              class: 'yg-card',
              'data-id': id,
              'aria-label': id,
              onclick: () => {
                audio.wake();
                if (up === id) return res(id);
                up = id;
                bs.forEach((b) => b.classList.toggle('up', b.dataset.id === id));
                audio.pluck();
                look?.(id);
                const mine = ++turn,
                  r = run;
                bs.forEach((b) => b.classList.remove('soon'));
                ready?.(id);
                Promise.race([say(id), new Promise((q) => setTimeout(q, 2600))]).then(() => {
                  if (mine !== turn || r !== run) return;
                  bs[list.indexOf(id)].classList.add('soon');
                  setTimeout(() => mine === turn && r === run && res(id), 1000);
                });
              },
            },
            draw(id),
            h('span', { class: 'yg-ok', html: ICON.tick, 'aria-hidden': 'true' }),
          ),
        );
        desk.replaceChildren(
          ...[
            side,
            h(
              'div',
              { class: `yg-row yg-many${one ? ' ' + one : list.length === 6 ? ' six' : ''}` },
              bs,
              more
                ? h('button', {
                    type: 'button',
                    class: 'yg-card yg-dice',
                    'aria-label': 'Other pictures',
                    html: ICON.dice,
                    onclick: () => {
                      audio.wake();
                      audio.pluck();
                      res({ more: true });
                    },
                  })
                : null,
            ),
          ].filter(Boolean),
        );
        desk.scrollTop = 0;
        window.__yg = { at: 'cards', list };
      }),
    );
  }
  /* ---------- the shelf ---------- */
  async function shelf() {
    halt();
    T.open(true);
    await voiced();
    T.clear('party');
    T.put('turtle', { x: 260, h: 190 });
    T.put('crane', { x: 740, h: 260, flip: -1 }).hop(2, 26);
    const mine = prog.books.slice(-3).reverse(),
      all = [...ORDER, ...TALES.map((t) => t.id)],
      face = { cake: 'cake', loo: 'toilet', lava: 'butt', hunt: 'chest' },
      tale = (id) => TALES.find((t) => t.id === id);
    const words = (id) =>
      id === 'new'
        ? LINES.mine
        : id === 'read'
          ? LINES.read
          : id === 'ear'
            ? LINES.ear
            : id[0] === 'b' && mine[+id.slice(1)]
              ? sentence(mine[+id.slice(1)][0], 0)
              : tale(id)?.title || lang.title(id);
    letters();
    speak(line(LINES.choose));
    const got = await cards(['new', 'read', 'ear', ...all, ...mine.map((_, i) => `b${i}`)], {
      one: 'shelf',
      draw: (id) => {
        if (id === 'read') return h('span', { class: 'yg-pic yg-new' }, zi(LINES.letter));
        if (id === 'ear') return pic('ear');
        if (id === 'new') return h('span', { class: 'yg-pic yg-new' }, puppet('book'), h('span', { class: 'yg-star' }, puppet('mermaid')));
        if (face[id]) return pic(face[id]);
        if (tale(id)) return tale(id).cover();
        const p = mine[+id.slice(1)][0];
        return h('span', { class: 'yg-cover' }, pic(p.who), sign('', '', p.thing || p.where));
      },
      say: (id) => tell(words(id)),
    });
    if (got === 'new') return book([]);
    if (got === 'read') return games.read();
    if (got === 'ear') return games.ear();
    if (PLAYS[got]) return story(got);
    if (tale(got)) return telling(tale(got));
    return watch(mine[+got.slice(1)], true);
  }
  /* ---------- a book of her own ---------- */
  const strip = (p, at) =>
    h(
      'div',
      { class: 'yg-strip', 'aria-hidden': 'true' },
      ['who', 'friend', 'where', 'does', 'thing']
        .filter((s) => (s === 'thing' ? !p.does || needs(p.does) : s !== 'friend' || p.friend || at === 'friend'))
        .map((s) =>
          h(
            'span',
            { class: `yg-slot${s === at ? ' now' : ''}` },
            p[s] ? (s === 'does' ? doing(p[s], p.who, p.thing) : sign('', s, p[s])) : null,
          ),
        ),
    );
  // Tries it on, right there on the stage.
  function preview(p) {
    const at = place(T, p.where);
    if (p.who) {
      const a = T.put(p.who, { x: at.x, y: at.y, h: tallOf(p.who) * (at.y > 120 ? 0.74 : 0.92), z: 5 });
      a.hop(1, 30, 260);
      if (p.friend && p.friend !== 'none')
        T.put(p.friend, { x: Math.min(900, at.x + 250), h: tallOf(p.friend) * 0.8, z: 5, flip: -1 }).hop(1, 30, 260);
      if (p.thing) T.put(p.thing, { x: Math.min(900, at.x + 250), h: 120, z: 6 }).hop(1, 40, 260);
    }
  }
  async function book(pages) {
    halt();
    await voiced();
    T.open(true);
    const p = {},
      i = pages.length,
      deals = {};
    for (const slot of i % 2 ? ['who', 'friend', 'where', 'does', 'thing'] : ['who', 'where', 'does', 'thing']) {
      // On every second page somebody can come along.
      if (slot === 'thing' && !needs(p.does)) continue;
      const all = Object.keys(SETS[slot]).filter((id) => slot !== 'friend' || (id !== p.who && id !== 'none')),
        n = innerWidth < 600 ? 7 : innerHeight < 500 ? 7 : 9;
      tell(ASK[slot]);
      while (true) {
        const rest = (deals[slot] ||= mix(all));
        let some = rest.splice(0, n);
        if (some.length < 5) {
          deals[slot] = mix(all);
          some = deals[slot].splice(0, n);
        }
        if (slot === 'who' && i && !some.includes(pages.at(-1).who)) some[0] = pages.at(-1).who;
        if (slot === 'friend') some[some.length - 1] = 'none';
        const got = await cards(some, {
          side: strip(p, slot),
          more: true,
          draw: (id) => (slot === 'does' ? doing(id, p.who) : id === 'none' ? pic(p.who) : sign('', slot, id)),
          text: (id) => SETS[slot][id],
          say: (id) => tell(SETS[slot][id]),
          look: (id) => {
            if (slot !== 'does') preview({ ...p, [slot]: id });
            else preview(p);
          },
        });
        if (typeof got === 'string') {
          if (got !== 'none') p[slot] = got;
          break;
        }
      }
    }
    pages.push(p);
    const at = prog.books.indexOf(pages);
    if (at < 0) prog.books.push(pages);
    while (prog.books.length > 12) prog.books.shift();
    keep();
    await page(p, i, pages);
    await after(pages, p, i);
  }
  async function page(p, i, pages) {
    const words = sentence(p, i),
      clip = { words, who: i % 2 ? 'm' : 'f' };
    voice.make(clip, true).catch(() => {});
    const read = along(words, [WHO[p.who], WHO[p.friend], WHERE[p.where], THING[p.thing]].filter(Boolean));
    desk.replaceChildren(read.box, dotsOf(pages, i));
    T.open(false);
    noise('whoosh');
    await live(T.wait(420));
    T.clear(SPOT[p.where]?.[0]);
    T.open(true);
    window.__yg = { at: 'page', words };
    await live(act(T, p, speak(clip, read.go)));
    await live(T.wait(450));
  }
  // The words of the page, in big letters. They light up as they are said, and whatever she picked herself has its own color.
  function along(words, mine = []) {
    const flat = words.map((w, i) =>
        w.mark ? { t: w.mark, n: 1.2 } : { t: w.hans || lang.word(w.w).hans, n: 0, space: i && lang.info.spaced && !w.glue },
      ),
      her = new Set(mine.flatMap((t) => phrase(t)).map((w) => w.hans || w.w)),
      spans = [];
    const box = h(
      'p',
      { class: 'yg-along', lang: lang.info.tag.hans, 'aria-hidden': 'true' },
      flat.flatMap((w) => {
        if (/[“”]/.test(w.t)) return [];
        const s = h('span', { class: her.has(w.t) ? 'hers' : '' }, w.t);
        spans.push([s, w.n || [...w.t].length]);
        return w.space ? [' ', s] : [s];
      }),
    );
    letters();
    return {
      box,
      go: (sec) => {
        const all = spans.reduce((a, x) => a + x[1], 0);
        let at = 0;
        for (const [s, n] of spans) {
          setTimeout(
            () => {
              box.querySelector('.now')?.classList.remove('now');
              s.classList.add('was', 'now');
            },
            (at / all) * sec * 1000,
          );
          at += n;
        }
      },
    };
  }
  const dotsOf = (pages, i) =>
    h(
      'div',
      { class: 'yg-leaves', 'aria-hidden': 'true' },
      pages.map((_, k) => h('i', { class: k === i ? 'on' : '' })),
    );
  // Once more, one more page, or the whole book from the beginning.
  async function after(pages, p, i) {
    await live(
      new Promise((res) => {
        desk.replaceChildren(
          strip(p),
          h(
            'div',
            { class: 'yg-row' },
            round(
              'again',
              async () => {
                await page(p, i, pages);
                after(pages, p, i);
                res();
              },
              'Watch it again',
              'soft',
            ),
            pages.length < 6
              ? round(
                  'more',
                  () => {
                    res();
                    book(pages);
                  },
                  'One more page',
                  'big',
                )
              : null,
            round(
              'book',
              () => {
                res();
                watch(pages);
              },
              'The whole book',
              pages.length < 6 ? 'soft' : 'big',
            ),
          ),
        );
        window.__yg = { at: 'after', pages };
      }),
    );
  }
  async function watch(pages, old) {
    halt();
    await voiced();
    for (let i = 0; i < pages.length; i++) await page(pages[i], i, pages);
    T.open(false);
    await live(T.wait(300));
    if (!old && pages.length > 1) await recall(asks(pages), 'party');
    bow([...new Set(pages.flatMap((p) => [p.who, p.friend]).filter(Boolean))].slice(0, 5));
    speak(lang.sayClip('end'));
    done(() => watch(pages, old), old && pages.length < 6 ? () => book(pages) : null);
  }
  // Who did that? Only things that one page alone has can be asked.
  function asks(pages) {
    return mix(pages.filter((p, i) => pages.every((q, k) => k === i || q.does !== p.does) && !p.friend))
      .slice(0, 2)
      .map((p) => ({
        ask: about(p),
        right: p.who,
        list: few([...new Set([...pages.map((q) => q.who), ...mix(Object.keys(SETS.who)).slice(0, 3)])], p.who, 3),
        draw: (id) => pic(id),
        say: () => tell(SETS.who[p.who]),
      }));
  }
  const done = (again, more) => {
    desk.replaceChildren(
      h(
        'div',
        { class: 'yg-row' },
        round('again', again, 'Watch it again', 'soft'),
        more ? round('more', more, 'One more page', 'soft') : null,
        round('tick', shelf, 'Choose a story', 'big'),
      ),
    );
    window.__yg = { at: 'done' };
  };
  /* ---------- what happened again? ---------- */
  // Two or three questions about the story that she just heard. A wrong one only steps aside. right: the answer. show: what happens on the stage when she has it.
  async function recall(qs, bg) {
    for (const q of qs) {
      T.clear(bg);
      T.open(true);
      const c = T.put('crane', { x: 500, h: 250 });
      c.hop(1, 24);
      await live(T.wait(200));
      const asked = speak({ words: q.ask, who: 'f' });
      await answer(q.list, { ...q, before: asked, host: c });
      await q.show?.();
      await live(T.wait(350));
    }
  }
  function answer(list, { right, draw, say, one, side, host, wrong }) {
    return live(
      new Promise((res) => {
        let miss = 0,
          over = false;
        const r = run;
        const bs = list.map((id) =>
          h(
            'button',
            {
              type: 'button',
              class: 'yg-card',
              'data-id': id,
              'aria-label': String(id),
              onclick: async () => {
                const b = bs[list.indexOf(id)];
                if (over || b.classList.contains('off')) return;
                audio.wake();
                if (id !== right) {
                  miss++;
                  b.classList.add('off');
                  noise('sad');
                  host?.shake(400, 6);
                  wrong?.(id);
                  return;
                }
                over = true;
                b.classList.add('up', 'soon');
                bs.forEach((x) => x !== b && x.classList.add('off'));
                audio.chime?.();
                noise('pop');
                host?.hop(2, 40, 240);
                const t = say(id);
                await Promise.race([t, new Promise((q) => setTimeout(q, 2600))]);
                if (r === run) setTimeout(() => res(miss), 350);
              },
            },
            draw(id),
            h('span', { class: 'yg-ok', html: ICON.tick, 'aria-hidden': 'true' }),
          ),
        );
        desk.replaceChildren(...[side, h('div', { class: `yg-row yg-many ${one || 'big few'}` }, bs)].filter(Boolean));
        desk.scrollTop = 0;
        window.__yg = { at: 'answer', list, right };
      }),
    );
  }
  const few = (l, right, n) => mix([right, ...mix(l.filter((x) => x !== right)).slice(0, n - 1)]);
  /* ---------- the ready-made tales ---------- */
  async function telling(tale) {
    halt();
    await voiced();
    T.open(true);
    T.clear('street');
    const p = {},
      G = tale.pages;
    voice.make(lang.sayClip('end'), true).catch(() => {});
    voice.make({ words: fill(G[0].ask, tale, p), who: 'f' }, true).catch(() => {});
    await live(Promise.race([tell(tale.title), T.wait(3500)]));
    for (const g of G) {
      const set = choices(g, p),
        ids = mix(Object.keys(set)).slice(0, 8);
      speak({ words: fill(g.ask, tale, p), who: 'f' });
      p[g.slot] = await cards(ids, {
        draw: (id) => taleSign(g, id, p),
        text: (id) => set[id],
        say: (id) => tell(set[id]),
        ready: (id) => {
          voice.make({ words: fill(g.say, tale, { ...p, [g.slot]: id }), who: 'f' }).catch(() => {});
        },
        look: (id) => {
          if (g === G[0]) {
            T.clear('street');
            const a = g.act({ ...p, [g.slot]: id });
            T.put(a.who, { x: 500, h: tallOf(a.who) }).hop(1, 40);
          }
        },
        side: leaves(G, G.indexOf(g)),
      });
      await turn(tale, g, p);
    }
    await recall(
      mix(G.filter((g) => Object.keys(choices(g, p)).length > 3))
        .slice(0, 2)
        .sort((a, b) => G.indexOf(a) - G.indexOf(b))
        .map((g) => {
          const set = choices(g, p);
          return {
            ask: fill(g.ask, tale, p),
            right: p[g.slot],
            list: few(Object.keys(set), p[g.slot], 3),
            draw: (id) => taleSign(g, id, p),
            say: () => tell(set[p[g.slot]]),
          };
        }),
      'party',
    );
    const all = async () => {
      halt();
      T.open(true);
      for (const g of G) await turn(tale, g, p);
      audio.fanfare();
      done(all);
    };
    bow(
      [
        ...new Set(
          G.map((g) => g.act(p))
            .flatMap((a) => [a.who, a.friend])
            .filter(Boolean),
        ),
      ].slice(0, 5),
    );
    done(all);
    speak(lang.sayClip('end'));
  }
  async function turn(tale, g, p) {
    const a = g.act(p),
      clip = { words: fill(g.say, tale, p), who: 'f' };
    voice.make(clip, true).catch(() => {});
    const read = along(
      clip.words,
      tale.pages.filter((q) => p[q.slot]).map((q) => choices(q, p)[p[q.slot]]),
    );
    desk.replaceChildren(read.box);
    T.open(false);
    noise('whoosh');
    await live(T.wait(420));
    T.clear(SPOT[a.where]?.[0] || (tale.pages.indexOf(g) % 2 ? 'party' : 'street'));
    T.open(true);
    window.__yg = { at: 'scene', words: clip.words };
    await live(act(T, a, speak(clip, read.go)));
    await live(T.wait(450));
  }
  const bow = (cast) => {
    T.clear('party');
    T.open(true);
    audio.fanfare();
    cast.forEach((n, i) => {
      const a = T.put(n, { x: 500 + (i - (cast.length - 1) / 2) * 180, h: tallOf(n) });
      a.hop(5, 40, 330);
    });
  };
  /* ---------- the four stories ---------- */
  async function story(play) {
    halt();
    await voiced();
    T.open(true);
    T.clear(PLAYS[play].bg);
    const pick = {},
      S = STEPS[play];
    voice.make(line(lang.title(play))).catch(() => {});
    voice.make(lang.sayClip('end'), true).catch(() => {});
    voice.make({ words: quiz(play, S[0].slot, pick), who: 'f' }, true).catch(() => {});
    await live(Promise.race([tell(lang.title(play)), T.wait(3500)]));
    for (const s of S) {
      const ids = mix(lang.options(play, s.slot));
      speak({ words: quiz(play, s.slot, pick), who: 'f' });
      pick[s.slot] = await cards(ids, {
        draw: (id) => sign(play, s.slot, id, pick),
        text: (id) => lang.option(play, s.slot, id),
        say: (id) => tell(lang.option(play, s.slot, id)),
        ready: (id) => {
          const e = PLAYS[play].events[s.i];
          if (S[S.indexOf(s) + 1]?.i !== s.i) voice.make(lang.lineClip(play, e.slot, { ...pick, [s.slot]: id })).catch(() => {});
        },
        look: (id) => {
          if (s.slot === 'who') {
            T.clear(PLAYS[play].bg);
            T.put(id, { x: 500, h: tallOf(id) }).hop(1, 40);
          }
        },
        side: leaves(S, S.indexOf(s)),
      });
      if (S[S.indexOf(s) + 1]?.i === s.i) continue;
      await scene(play, s.i, pick);
    }
    const all = async () => {
      halt();
      T.open(true);
      for (let i = 0; i < PLAYS[play].events.length; i++) await scene(play, i, pick);
      audio.fanfare();
      done(all);
    };
    await recall(
      mix(S.filter((s) => !/adj|best|who|keep/.test(s.slot)))
        .slice(0, 2)
        .map((s) => ({
          ask: quiz(play, s.slot, pick),
          right: pick[s.slot],
          list: few(lang.options(play, s.slot), pick[s.slot], 3),
          draw: (id) => sign(play, s.slot, id, pick),
          say: (id) => tell(lang.option(play, s.slot, id)),
        })),
      PLAYS[play].bg,
    );
    bow([pick.who]);
    done(all);
    speak(lang.sayClip('end'));
  }
  const leaves = (S, i) =>
    h(
      'div',
      { class: 'yg-leaves', 'aria-hidden': 'true' },
      S.map((_, k) => h('i', { class: k === i ? 'on' : k < i ? 'was' : '' })),
    );
  async function scene(play, i, pick) {
    const ev = PLAYS[play].events[i],
      clip = lang.lineClip(play, ev.slot, pick);
    voice.make(clip, true).catch(() => {});
    const read = along(clip.words);
    desk.replaceChildren(read.box);
    T.open(false);
    noise('whoosh');
    await live(T.wait(420));
    T.clear(PLAYS[play].bg);
    T.open(true);
    window.__yg = { at: 'scene' };
    await live(Promise.all([ev.show(T, pick), speak(clip, read.go)]));
    await live(T.wait(500));
  }

  const games = makeGames({ T, live, cards, answer, few, mix, desk, speak, leaves, halt, voiced, shelf, done, round, bow, prog, keep });
  T.fit();
  title();
  voice
    .load(lang)
    .then(() => {
      [...Object.values(ASK)].forEach(soon);
    })
    .catch(() => {});
  window.__young = {
    T,
    games,
    book,
    watch,
    story,
    shelf,
    title,
    get prog() {
      return prog;
    },
    sentence,
  };
}
start();
