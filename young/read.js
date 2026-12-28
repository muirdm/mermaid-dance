// Two games with the storyteller: one for listening closely, and one for reading her first characters. No clock, nothing to lose, and a wrong card only steps aside.
import { h } from '../js/ui.js';
import * as audio from '../js/audio.js';
import { noise } from '../story/sound.js';
import { lend } from '../story/puppets.js';
import { act as play, SPOT, tallOf } from './act.js';
import { pic, doing } from './signs.js';
import { WHO, WHERE, THING, DOES, NAMES, LINES, phrase } from './words.js';
import { ZI, ALL, TRIO, TWO, READS, sound, taught, RIDDLES, WHICH, FONT, parts, join, acts, size, tag } from './zi.js';

let font = null;
export const letters = () =>
  (font ||= (async () => {
    try {
      const f = new FontFace('First Hanzi', `url(${FONT})`);
      await f.load();
      document.fonts.add(f);
    } catch {
      /* the computer's own letters, then */
    }
  })());
export const zi = (t, cls = '') =>
  h('span', { class: `yg-zi ${cls}`, lang: tag }, h('i', { class: tag === 'ko' ? `l${t.length}` : '' }, t));
// A board on a stick with something to read on it.
const NS = 'http://www.w3.org/2000/svg',
  boards = new Set();
export function board(t) {
  const n = `zi:${t}`,
    w = 34 + 92 * [...t].reduce((n, c) => n + (c === ' ' ? 0.35 : 1), 0);
  if (!boards.has(n)) {
    boards.add(n);
    lend(
      n,
      () => {
        const s = document.createElementNS(NS, 'svg');
        s.setAttribute('viewBox', `0 0 ${w} 190`);
        s.innerHTML = `<rect x="${w / 2 - 6}" y="116" width="12" height="74" fill="#a5663a"/><rect x="5" y="5" width="${w - 10}" height="116" rx="20" fill="#fffaf0" stroke="#a5663a" stroke-width="8"/><text x="${w / 2}" y="93" font-size="88" text-anchor="middle" font-family="'First Hanzi', 'PingFang SC', 'Noto Sans SC', sans-serif" fill="#2a1838">${t}</text>`;
        return s;
      },
      w,
      190,
    );
  }
  return n;
}

export function makeGames({ T, live, cards, answer, few, mix, desk, speak, leaves, halt, voiced, shelf, done, round, bow, prog, keep }) {
  const some = (l) => l[Math.floor(Math.random() * l.length)],
    say = (t, who = 'f') => speak({ words: phrase(t), who }),
    pause = (ms) => live(T.wait(ms)),
    open = (bg) => {
      T.clear(bg);
      T.open(true);
    };
  // The stage is cleared when somebody new walks on, so the board comes out after that.
  const act = (T, p, talking) => {
    const q = play(T, p, talking);
    if (p.board) T.put(board(p.board), { x: 160, h: 160, z: 2 }).hop(1, 30);
    return q;
  };
  const host = (o = {}) => T.put('crane', { x: 500, h: 250, ...o });
  // Never the same kind twice in a row.
  const weave = (kinds, n) => {
    const out = [];
    let bag = [];
    while (out.length < n) {
      if (!bag.length) bag = mix(kinds);
      const i = bag.findIndex((k) => k !== out.at(-1));
      out.push(bag.splice(Math.max(0, i), 1)[0]);
    }
    return out;
  };

  /* ---------- listening ---------- */
  const EAR = {
    async riddle(side) {
      const id = fresh('riddles', Object.keys(RIDDLES));
      open('party');
      const c = host(),
        more = mix(Object.keys(RIDDLES).filter((x) => x !== id)).slice(0, 3);
      const b = say(LINES.riddle(RIDDLES[id]));
      await answer(mix([id, ...more]), {
        right: id,
        side,
        host: c,
        draw: (x) => pic(x),
        say: () => say(WHO[id] || THING[id] || NAMES[id]),
        before: b,
      });
      T.clear('party');
      const a = T.put(id, { x: 500, h: Math.max(190, tallOf(id)) });
      noise('pop');
      await live(a.hop(3, 50, 260));
    },
    async which(side) {
      const w =
          WHICH[
            fresh(
              'which',
              WHICH.map((_, i) => String(i)),
            )
          ],
        id = some(w.yes.split(' '));
      open('street');
      const c = host();
      say(w.q);
      await answer(mix([id, ...mix(w.no.split(' ')).slice(0, 3)]), {
        right: id,
        side,
        host: c,
        draw: (x) => pic(x),
        say: () => say(WHO[id] || THING[id] || NAMES[id]),
      });
      T.put(id, { x: 780, h: 150 }).hop(2, 40, 260);
      await pause(700);
    },
    // Two things have to be right: who it is, and what it is about.
    async both(side) {
      const [a, b] = mix(['pig', 'cat', 'king', 'dog', 'monkey', 'grandma', 'dino', 'rabbit', 'baby', 'robot']),
        d = some(['eat', 'head', 'throw', 'ride', 'hug']),
        e = some(['eat', 'head', 'throw', 'ride', 'hug'].filter((x) => x !== d)),
        [t, u] = mix(['melon', 'banana', 'cake', 'sock', 'balloon', 'egg', 'ball', 'fish', 'icecream', 'toilet']),
        all = [
          [a, d, t],
          [b, d, t],
          [a, d, u],
          [a, e, t],
        ];
      open('party');
      const c = host();
      say(LINES.both(WHO[a], DOES[d][0].replace('{x}', THING[t])));
      await answer(mix([0, 1, 2, 3]), { right: 0, side, host: c, draw: (i) => doing(all[i][1], all[i][0], all[i][2]), say: () => null });
      T.clear('party');
      await live(act(T, { who: a, does: d, thing: t }, say(LINES.did(WHO[a], DOES[d][0].replace('{x}', THING[t])))));
    },
    // Everybody sits somewhere on the stage. Who is it?
    async where(side) {
      const at = mix(['toilet', 'bath', 'bed', 'tree', 'fridge', 'castle', 'cake', 'car', 'slide']).slice(0, 3),
        who = mix(['pig', 'cat', 'king', 'dog', 'monkey', 'panda', 'dino', 'rabbit', 'baby', 'frog', 'duck']).slice(0, 3),
        i = Math.floor(Math.random() * 3);
      open('street');
      at.forEach((w, k) => {
        const [, prop, H, , y] = SPOT[w],
          x = 190 + k * 310,
          f = 0.86;
        T.put(prop, { x, h: H * f, z: ['toilet', 'bath', 'bed', 'fridge'].includes(w) ? 7 : 3 });
        T.put(who[k], { x, y: y * f, h: tallOf(who[k]) * 0.62, z: 5 });
      });
      say(LINES.where(WHERE[at[i]]));
      const cast = [...T.cast];
      await answer(mix(who), {
        right: who[i],
        side,
        draw: (x) => pic(x),
        say: () => say(LINES.there(WHO[who[i]], WHERE[at[i]])),
        wrong: (x) => cast.find((a) => a.name === x)?.shake(400, 6),
      });
      await live(cast.find((a) => a.name === who[i]).hop(3, 44, 240));
    },
  };
  // Everything has its turn before anything comes back.
  const fresh = (key, all) => {
    const seen = (prog.seen ||= {});
    let left = all.filter((x) => !(seen[key] ||= []).includes(x));
    if (!left.length) {
      seen[key] = seen[key].slice(-2);
      left = all.filter((x) => !seen[key].includes(x));
    }
    const got = some(left);
    seen[key].push(got);
    keep();
    return got;
  };
  async function ear() {
    halt();
    await voiced();
    const S = weave(Object.keys(EAR), 7);
    for (let i = 0; i < S.length; i++) await EAR[S[i]](leaves(S, i));
    bow(mix(['cat', 'dino', 'king', 'frog', 'pig', 'octopus', 'panda']).slice(0, 5));
    say(LINES.heard);
    done(ear);
  }

  /* ---------- reading ---------- */
  const mine = () => (prog.zi ||= {}),
    known = () => ALL.filter((c) => c in mine()),
    strong = (c, miss) => {
      mine()[c] = Math.max(0, Math.min(6, (mine()[c] || 0) + (miss ? -1 : 1)));
      keep();
    };
  const others = (c, n) => {
      const k = known().filter((x) => x !== c);
      return mix([c, ...mix(k.length >= n - 1 ? k : [...k, ...ALL.slice(0, 9).filter((x) => x !== c && !k.includes(x))]).slice(0, n - 1)]);
    },
    face = (c) => zi(c),
    shown = (c) => ZI[c].pic();
  // The one she is least sure of, but not the one that just was.
  let last = '';
  const next = (l = known()) => {
    const m = mine(),
      q = mix(l.filter((c) => c !== last)).sort((a, b) => m[a] - m[b]);
    return (last = q[Math.floor(Math.random() * Math.min(3, q.length))]);
  };
  const appear = (c, o = {}) => (ZI[c].does || ZI[c].who ? T.put(ZI[c].who || 'cat', { h: 200, ...o }) : null),
    playOut = async (c) => {
      const z = ZI[c];
      T.clear('party');
      if (z.does) return live(act(T, { who: 'cat', does: z.does, board: c }));
      T.put(board(c), { x: 760, h: 190 }).hop(1, 40);
      if (z.who) {
        const a = T.put(z.who, { x: 420, h: tallOf(z.who) });
        return live(a.hop(2, 50, 260));
      }
      return pause(500);
    };
  const card = (c) => h('div', { class: 'yg-big' }, shown(c), zi(c));
  const READ = {
    // First its picture, then what it looks like when it is written.
    async meet(side, c) {
      T.open(true);
      T.clear('party');
      const a = host({ x: 330, h: 240 }),
        b = T.put(board(c), { x: 660, h: 240 });
      a.hop(1, 26);
      b.hop(2, 40, 280);
      desk.replaceChildren(side, card(c));
      if (!(c in mine())) {
        mine()[c] = 0;
        keep();
      }
      window.__yg = { at: 'meet', c };
      await live(Promise.race([say(taught(c)), T.wait(6000)]));
      await pause(500);
      const miss = await (async () => {
        say(READS.which(c));
        T.clear('party');
        const g = host();
        return answer(others(c, known().length < 4 ? 2 : 3), { right: c, side, host: g, draw: face, say: () => say(sound(c)) });
      })();
      strong(c, miss);
      await playOut(c);
    },
    async hear(side) {
      const c = next();
      open('party');
      const g = host();
      say(READS.which(c));
      strong(c, await answer(others(c, known().length > 8 ? 4 : 3), { right: c, side, host: g, draw: face, say: () => say(sound(c)) }));
      await playOut(c);
    },
    async look(side) {
      const c = next();
      open('street');
      const g = T.put(some(['king', 'grandma', 'pirate', 'panda', 'robot', 'mermaid']), { x: 380, h: 220 }),
        b = T.put(board(c), { x: 640, h: 230 });
      b.hop(1, 30);
      say(READS.what());
      strong(c, await answer(others(c, known().length > 8 ? 4 : 3), { right: c, side, host: b, draw: shown, say: () => say(taught(c)) }));
      await live(T.all(g.hop(2, 40, 240), b.hop(2, 40, 240)));
    },
    async pairs(side) {
      const l = mix(known()).slice(0, known().length > 8 ? 4 : 3);
      open('party');
      T.put('turtle', { x: 340, h: 180 });
      T.put('crane', { x: 660, h: 240, flip: -1 }).hop(1, 24);
      say(READS.pairs());
      await memory(l, side);
    },
    async two(side) {
      const w = fresh(
          'two',
          Object.keys(TWO).filter((x) => parts(x).every((c) => c in mine())),
        ),
        cs = parts(w);
      open('street');
      const put = h(
          'div',
          { class: 'yg-strip yg-spell' },
          cs.map(() => h('span', { class: 'yg-slot' })),
        ),
        top = h('div', { class: 'yg-ahead' }, h('span', { class: 'yg-shown' }, TWO[w][1]()), put),
        g = host();
      say(READS.two(w));
      const pool = mix([...cs, ...mix(known().filter((c) => !cs.includes(c))).slice(0, 3)]);
      let left = pool;
      for (let i = 0; i < 2; i++) {
        put.children[i].classList.add('now');
        const miss = await answer(left, { right: cs[i], side: top, host: g, draw: face, say: () => say(sound(cs[i])) });
        strong(cs[i], miss);
        put.children[i].classList.remove('now');
        put.children[i].replaceChildren(zi(cs[i]));
        left = left.filter((c) => c !== cs[i]);
      }
      T.clear('street');
      T.put(board(w), { x: 500, h: 250 }).hop(3, 46, 260);
      desk.replaceChildren(top);
      await live(Promise.race([say(READS.whole(w)), T.wait(2600)]));
      await pause(300);
    },
    // She writes the play herself: somebody, how they are, and what they do.
    async make(side) {
      const k = known(),
        W = k.filter((c) => ZI[c].who),
        D = k.filter((c) => ZI[c].does),
        I = k.filter((c) => c in size);
      open('street');
      host().hop(1, 24);
      const got = [];
      const strip = () =>
        h(
          'div',
          { class: 'yg-strip yg-spell' },
          [0, 1, 2].map((i) => h('span', { class: `yg-slot${i === got.length ? ' now' : ''}` }, got[i] ? zi(got[i]) : null)),
        );
      for (const [i, l] of [I, W, D].entries()) {
        say(READS.make(i));
        got.push(await cards(mix(l).slice(0, 5), { one: 'big', side: strip(), draw: face, say: (c) => say(sound(c)) }));
      }
      const [is, w, d] = got,
        text = acts(w, d, is);
      desk.replaceChildren(strip());
      await live(act(T, { board: join(...got), who: ZI[w].who, does: ZI[d].does, k: size[is] }, say(text)));
      await pause(400);
    },
    // The board says something, and nobody reads it to her.
    async show(side) {
      const k = known(),
        W = mix(k.filter((c) => ZI[c].who)),
        D = mix(k.filter((c) => ZI[c].does)),
        [a, b] = W,
        [d, e] = D,
        all = [
          [a, d],
          [b, d],
          [a, e],
          [b, e],
        ]
          .slice(0, W.length > 1 ? 4 : 3)
          .filter(([x]) => x);
      open('party');
      const s = T.put(board(join(a, d)), { x: 500, h: 250 });
      s.hop(1, 30);
      say(READS.show());
      const miss = await answer(mix(all.map((_, i) => i)), {
        right: 0,
        side,
        host: s,
        draw: (i) => doing(ZI[all[i][1]].does, ZI[all[i][0]].who),
        say: () => null,
      });
      strong(a, miss);
      strong(d, miss);
      await live(act(T, { board: join(a, d), who: ZI[a].who, does: ZI[d].does }, say(acts(a, d))));
    },
  };
  // Cards face down. Two that belong together stay up.
  function memory(l, side) {
    return live(
      new Promise((res) => {
        const deck = mix(
          l.flatMap((c) => [
            [c, 0],
            [c, 1],
          ]),
        );
        let up = [],
          left = l.length,
          busy = false;
        const bs = deck.map(([c, k]) =>
          h(
            'button',
            {
              type: 'button',
              class: 'yg-card yg-flip',
              'data-id': `${c}${k}`,
              'aria-label': 'A card',
              onclick: async (e) => {
                const b = e.currentTarget;
                if (busy || b.classList.contains('up') || b.classList.contains('got')) return;
                audio.wake();
                audio.pluck();
                b.classList.add('up');
                up.push([c, k, b]);
                const t = say(sound(c));
                if (up.length < 2) return;
                busy = true;
                const [x, y] = up;
                up = [];
                await Promise.race([t, T.wait(1300)]);
                if (x[0] === y[0]) {
                  noise('pop');
                  [x, y].forEach((q) => q[2].classList.replace('up', 'got'));
                  [...T.cast].forEach((a) => a.hop(1, 40, 240));
                  if (!--left) {
                    audio.fanfare();
                    setTimeout(res, 900);
                  }
                } else [x, y].forEach((q) => q[2].classList.remove('up'));
                busy = false;
              },
            },
            h('span', { class: 'yg-back' }, pic('star')),
            h('span', { class: 'yg-front1' }, k ? shown(c) : zi(c)),
          ),
        );
        desk.replaceChildren(side, h('div', { class: `yg-row yg-many ${l.length > 3 ? 'eight' : 'big six'}` }, bs));
        window.__yg = { at: 'pairs', deck: deck.map((x) => x.join('')) };
      }),
    );
  }
  async function read() {
    halt();
    await Promise.all([voiced(), letters()]);
    const m = mine(),
      k = known(),
      shaky = k.filter((c) => m[c] < 1).length,
      fresh3 = shaky > 2 ? [] : ALL.slice(k.length, k.length + TRIO),
      plan = [];
    const able = () => {
      const n = [...k, ...fresh3],
        W = n.filter((c) => ZI[c].who).length,
        D = n.filter((c) => ZI[c].does).length;
      return [
        'hear',
        'look',
        'pairs',
        ...(Object.keys(TWO).some((w) => parts(w).every((c) => n.includes(c))) ? ['two'] : []),
        ...(W > 1 && D > 1 ? ['make', 'show'] : []),
      ];
    };
    const games = weave(able(), k.length ? (fresh3.length ? 5 : 7) : 3);
    fresh3.forEach((c, i) => {
      plan.push(['meet', c]);
      if (i === 1) plan.push([games.find((g) => g === 'hear' || g === 'look') || 'hear']);
    });
    games.forEach((g) => plan.push([g]));
    for (let i = 0; i < plan.length; i++) await READ[plan[i][0]](leaves(plan, i), plan[i][1]);
    T.clear('party');
    T.open(true);
    audio.fanfare();
    (fresh3.length ? fresh3 : mix(known()).slice(0, 3)).forEach((c, i) => T.put(board(c), { x: 230 + i * 270, h: 240 }).hop(3, 40, 280));
    say(LINES.great);
    album(fresh3);
  }
  // Everything she can read. A tap says it, and shows what it is.
  function album(fresh3 = []) {
    const l = known();
    desk.replaceChildren(
      h(
        'div',
        { class: 'yg-album' },
        l.map((c) =>
          h(
            'button',
            {
              type: 'button',
              class: `yg-card yg-tile${fresh3.includes(c) ? ' new' : ''}`,
              'aria-label': c,
              onclick: () => {
                audio.wake();
                say(taught(c));
                const z = ZI[c];
                if (z.does) return act(T, { who: 'cat', does: z.does, board: c });
                T.clear('party');
                T.put(board(c), { x: 640, h: 230 }).hop(1, 30);
                T.el.querySelector('.st-board').append(h('div', { class: 'yg-onstage' }, shown(c)));
              },
            },
            zi(c),
          ),
        ),
      ),
      h('div', { class: 'yg-row' }, round('again', read, 'Play again', 'soft'), round('tick', shelf, 'Choose a story', 'big')),
    );
    window.__yg = { at: 'done' };
  }
  return { ear, read, album, READ, EAR };
}
