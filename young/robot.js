// Telling a robot what to do: first all the steps, and then it goes. The same ideas as in the big coding game, with arrows instead of words.
import { youngGame, h, tell, img, mix, some, int, sleep, call, audio, tick } from './kit.js';
export const DIRS = { r: [1, 0], l: [-1, 0], u: [0, -1], d: [0, 1] },
  NAME = { r: 'right', l: 'left', u: 'up', d: 'down' };
const TURN = { r: 90, d: 180, l: 270, u: 0 };
const ARROW = (d) =>
    `<svg viewBox="0 0 40 40" aria-hidden="true"><path transform="rotate(${TURN[d]} 20 20)" d="M20 5L34 21H25.500V35H14.500V21H6Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>`,
  PLAY =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M12 7L33 20L12 33Z" fill="currentColor" stroke="currentColor" stroke-width="4" stroke-linejoin="round"/></svg>',
  WHOS = ['robot', 'turtle', 'racer', 'duck'],
  GOALS = ['cake', 'star', 'heart', 'banana', 'chest', 'icecream', 'flower', 'pizza', 'fish'],
  arrow = (d, o = {}) =>
    h(o.onclick ? 'button' : 'span', {
      ...(o.onclick ? { type: 'button', 'aria-label': NAME[d] } : {}),
      class: `yg-arrow a-${d} ${o.cls || ''}`,
      html: ARROW(d),
      onclick: o.onclick,
    });
const key = (x, y) => y * 10 + x,
  inside = (b, x, y) => x >= 0 && y >= 0 && x < b.W && y < b.H;
// The shortest way, if there is one.
export function way(b, from, to) {
  const Q = [[from, '']],
    seen = new Set([key(...from)]);
  while (Q.length) {
    const [[x, y], p] = Q.shift();
    if (x === to[0] && y === to[1]) return p;
    for (const d of 'rldu') {
      const X = x + DIRS[d][0],
        Y = y + DIRS[d][1];
      if (!inside(b, X, Y) || b.rocks.has(key(X, Y)) || seen.has(key(X, Y))) continue;
      seen.add(key(X, Y));
      Q.push([[X, Y], p + d]);
    }
  }
  return null;
}
// A board on which the way has the right length and enough corners.
export function board(lv, { steps, corners = 0, via = false } = {}) {
  const [W, H] = [
    [4, 3],
    [5, 3],
    [5, 4],
    [6, 4],
  ][lv - 1];
  for (let n = 0; ; n++) {
    const b = { W, H, rocks: new Set() },
      cell = () => [int(0, W - 1), int(0, H - 1)];
    b.at = cell();
    b.to = cell();
    const R = [0, 2, 5, 8][lv - 1];
    while (b.rocks.size < R) b.rocks.add(key(...cell()));
    if (b.rocks.has(key(...b.at)) || b.rocks.has(key(...b.to)) || key(...b.at) === key(...b.to)) continue;
    let p;
    if (via) {
      b.via = cell();
      if (b.rocks.has(key(...b.via)) || [b.at, b.to].some((q) => key(...q) === key(...b.via))) continue;
      const p1 = way(b, b.at, b.via),
        p2 = p1 !== null && way(b, b.via, b.to);
      if (!p1 || !p2) continue;
      if (way(b, b.at, b.to)?.length === p1.length + p2.length && n < 300 && lv > 1) continue;
      p = p1 + p2;
    } else p = way(b, b.at, b.to);
    if (!p || p.length < steps[0] || p.length > steps[1]) continue;
    if ([...p].filter((d, i) => i && d !== p[i - 1]).length < corners && n < 400) continue;
    b.way = p;
    return b;
  }
}
// Draws a board, and walks on it.
function field(b, who, goal, extra = {}) {
  const cells = Array.from({ length: b.W * b.H }, (_, i) => {
      const x = i % b.W,
        y = Math.floor(i / b.W);
      return h(
        extra.pick ? 'button' : 'span',
        {
          ...(extra.pick ? { type: 'button', 'aria-label': `place ${i + 1}`, onclick: () => extra.pick(x, y, cells[i]) } : {}),
          class: `yg-sq${(x + y) % 2 ? ' odd' : ''}`,
        },
        b.rocks.has(key(x, y)) ? img('tree') : null,
        goal && b.to && x === b.to[0] && y === b.to[1] ? img(goal, 'goal1') : null,
        b.via && x === b.via[0] && y === b.via[1] ? img(extra.thing, 'via1') : null,
      );
    }),
    me = img(who, 'yg-bot'),
    F = h('div', { class: 'yg-field', style: `--w:${b.W};--h:${b.H}` }, cells, me);
  let at = b.at.slice();
  const put = () => {
    me.style.left = `${(at[0] * 100) / b.W}%`;
    me.style.top = `${(at[1] * 100) / b.H}%`;
  };
  put();
  return {
    F,
    cells,
    me,
    at: () => at,
    home: () => {
      at = b.at.slice();
      put();
      F.querySelectorAll('.taken').forEach((e) => e.classList.remove('taken'));
    },
    cell: (x, y) => cells[y * b.W + x],
    // One step. Comes back with what happened.
    async go(d) {
      const X = at[0] + DIRS[d][0],
        Y = at[1] + DIRS[d][1];
      if (!inside(b, X, Y) || b.rocks.has(key(X, Y))) {
        me.style.setProperty('--bx', DIRS[d][0]);
        me.style.setProperty('--by', DIRS[d][1]);
        me.classList.remove('bump');
        void me.offsetWidth;
        me.classList.add('bump');
        audio.oops();
        await sleep(420);
        return 'bump';
      }
      at = [X, Y];
      put();
      audio.pop();
      await sleep(430);
      if (b.via && X === b.via[0] && Y === b.via[1]) {
        this.cell(X, Y).querySelector('.via1')?.classList.add('taken');
        audio.pluck();
      }
      return 'ok';
    },
  };
}
// The plan: arrows in a row. A tap on one takes it out again.
function planner(c, f, b, { most = 12, goal, thing, done }) {
  c.key = b.way;
  let plan = [],
    busy = false;
  const line = h('div', { class: 'yg-plan' }),
    draw = () =>
      line.replaceChildren(
        ...plan.map((d, i) =>
          arrow(d, {
            onclick: () => {
              if (busy) return;
              audio.wake();
              audio.pop();
              plan.splice(i, 1);
              draw();
            },
          }),
        ),
        ...(plan.length < most ? [h('i', { class: 'yg-next1' })] : []),
      ),
    pad = h(
      'div',
      { class: 'yg-arrows' },
      ['l', 'u', 'd', 'r'].map((d) =>
        arrow(d, {
          cls: 'big1',
          onclick: () => {
            audio.wake();
            if (busy || plan.length >= most) return;
            plan.push(d);
            audio.pluck();
            tell(NAME[d]);
            draw();
          },
        }),
      ),
    ),
    go = h('button', { type: 'button', class: 'yg-tick go1', 'aria-label': 'Go', html: PLAY });
  draw();
  go.onclick = async () => {
    audio.wake();
    if (busy) return;
    if (!plan.length) return void c.talk('Tell it where to go first. Tap the arrows.');
    busy = true;
    let end = '',
      took = false;
    for (let i = 0; i < plan.length; i++) {
      [...line.children].forEach((q, j) => q.classList.toggle('now', j === i));
      end = await f.go(plan[i]);
      if (!c.live()) return;
      const [x, y] = f.at();
      if (b.via && x === b.via[0] && y === b.via[1]) took = true;
      if (end === 'bump') break;
      if (x === b.to[0] && y === b.to[1] && (!b.via || took) && i === plan.length - 1) {
        return done();
      }
    }
    c.miss += 0.5;
    await c.talk(
      end === 'bump'
        ? 'Bonk! It cannot go there.'
        : b.via && !took
          ? `It has to get the ${call(thing)} first.`
          : `It is not at the ${call(goal)} yet.`,
    );
    f.home();
    [...line.children].forEach((q) => q.classList.remove('now'));
    busy = false;
  };
  c.row.className = 'yg-row plan1';
  c.row.replaceChildren(line, h('div', { class: 'yg-ctl' }, pad, go));
  return {
    set: (p) => {
      plan = [...p];
      draw();
    },
    line,
  };
}
const NOTES = [60, 64, 67, 72, 76, 79],
  ding = (i) => audio.note(NOTES[i], 0, 0.45);
export const KINDS = {
  // Plan the way, and then watch.
  go: {
    async play(c) {
      c.mat.classList.add('tall');
      const b = board(c.lv, {
          steps: [
            [2, 3],
            [3, 5],
            [4, 7],
            [6, 10],
          ][c.lv - 1],
          corners: [0, 1, 1, 2][c.lv - 1],
        }),
        who = some(WHOS),
        goal = some(GOALS),
        f = field(b, who, goal);
      c.mat.replaceChildren(f.F);
      c.ask(`Help the ${call(who)} get to the ${call(goal)}. Tap the arrows, and then go!`);
      await new Promise((res) => planner(c, f, b, { goal, done: res }));
      c.yes();
      f.F.querySelector('.goal1')?.classList.add('won1');
      await c.talk(some(['It did just what you said!', 'Hooray! What a good plan.', 'You are a real programmer!']));
    },
  },
  // There is something to pick up on the way.
  fetch: {
    async play(c) {
      c.mat.classList.add('tall');
      const b = board(c.lv, {
          steps: [
            [3, 5],
            [4, 6],
            [5, 8],
            [7, 11],
          ][c.lv - 1],
          via: true,
        }),
        who = some(WHOS),
        goal = some(['chest', 'castle', 'bed', 'car']),
        thing = some(['star', 'heart', 'flower', 'egg', 'ball']),
        f = field(b, who, goal, { thing });
      c.mat.replaceChildren(f.F);
      c.ask(`First get the ${call(thing)}, and then bring it to the ${call(goal)}.`);
      await new Promise((res) => planner(c, f, b, { goal, thing, done: res }));
      c.yes();
      await c.talk('Special delivery! Well done.');
    },
  },
  // One arrow is wrong. She has to find out which, and turn it.
  fix: {
    host: ['agatha', 'robot', 'snip'],
    async play(c) {
      c.mat.classList.add('tall');
      const b = board(c.lv, {
          steps: [
            [2, 3],
            [3, 5],
            [4, 6],
            [5, 8],
          ][c.lv - 1],
          corners: c.lv > 1 ? 1 : 0,
        }),
        who = some(WHOS),
        goal = some(GOALS),
        f = field(b, who, goal),
        good = b.way,
        i = int(0, good.length - 1),
        bad = some('rldu'.split('').filter((d) => d !== good[i])),
        plan = [...good];
      plan[i] = bad;
      c.key = good;
      c.mat.replaceChildren(f.F);
      const line = h('div', { class: 'yg-plan' }),
        go = h('button', { type: 'button', class: 'yg-tick go1', 'aria-label': 'Go', html: PLAY });
      let busy = false;
      c.ask(`This plan has a mistake! Tap an arrow to turn it, until the ${call(who)} gets to the ${call(goal)}.`);
      await new Promise((res) => {
        const draw = () =>
          line.replaceChildren(
            ...plan.map((d, j) =>
              arrow(d, {
                cls: 'big1',
                onclick: () => {
                  if (busy) return;
                  audio.wake();
                  audio.pluck();
                  plan[j] = { r: 'd', d: 'l', l: 'u', u: 'r' }[d];
                  tell(NAME[plan[j]]);
                  draw();
                },
              }),
            ),
          );
        draw();
        go.onclick = async () => {
          audio.wake();
          if (busy) return;
          busy = true;
          let end;
          for (let j = 0; j < plan.length; j++) {
            [...line.children].forEach((q, k) => q.classList.toggle('now', k === j));
            end = await f.go(plan[j]);
            if (!c.live()) return;
            if (end === 'bump') break;
          }
          const [x, y] = f.at();
          if (end !== 'bump' && x === b.to[0] && y === b.to[1]) return res();
          c.miss += 0.5;
          await c.talk(end === 'bump' ? 'Bonk! Something is wrong there.' : 'Not there yet. Watch where it goes wrong.');
          f.home();
          [...line.children].forEach((q) => q.classList.remove('now'));
          busy = false;
        };
        c.row.className = 'yg-row plan1';
        c.row.replaceChildren(line, h('div', { class: 'yg-ctl' }, go));
      });
      c.yes();
      await c.talk('You fixed it! That is called debugging.');
    },
  },
  // Being the robot herself: where will it end up?
  where: {
    host: ['crane', 'moss', 'octopus'],
    async play(c) {
      c.mat.classList.add('tall');
      const b = board(c.lv, {
          steps: [
            [2, 2],
            [3, 4],
            [4, 5],
            [5, 7],
          ][c.lv - 1],
          corners: c.lv > 1 ? 1 : 0,
        }),
        who = some(WHOS);
      let over;
      const end = new Promise((res) => (over = res)),
        f = field(b, who, null, {
          pick: (x, y, e) => {
            audio.wake();
            if (f.busy || e.classList.contains('no1') || b.rocks.has(key(x, y))) return;
            if (x !== b.to[0] || y !== b.to[1]) {
              e.classList.add('no1');
              c.oops();
              return void c.talk('Not there. Follow the arrows with your finger.');
            }
            f.busy = true;
            e.classList.add('yes1');
            over();
          },
        }),
        line = h(
          'div',
          { class: 'yg-plan' },
          [...b.way].map((d) => arrow(d, { cls: 'big1' })),
        );
      c.mat.replaceChildren(f.F);
      c.row.className = 'yg-row plan1';
      c.row.replaceChildren(line);
      c.ask(
        `The ${call(who)} is going to do all of this. Where will it stop? Tap the place!`,
        `The ${call(who)} is going to do this: ${[...b.way].map((d) => NAME[d]).join(', ')}. Where will it stop? Tap the place!`,
      );
      await end;
      c.yes();
      for (let i = 0; i < b.way.length; i++) {
        [...line.children].forEach((q, k) => q.classList.toggle('now', k === i));
        await f.go(b.way[i]);
        if (!c.live()) return false;
      }
      await c.talk('Exactly there! You think like a robot.');
    },
  },
  // The same steps, again and again: how often?
  again: {
    host: ['jelly', 'monkey', 'robot'],
    async play(c) {
      c.mat.classList.add('tall');
      const two = c.lv > 2,
        n = int(2, c.lv > 1 ? 4 : 3),
        W = two ? n + 1 : Math.max(4, n + 1) + (c.lv > 1 ? 1 : 0),
        H = two ? n + 1 : 3,
        k = c.lv === 2 && n < 3 ? 2 : 1,
        block = two ? some(['ur', 'ru', 'dr', 'rd']) : 'r'.repeat(k),
        up = block.includes('u'),
        b = { W, H, rocks: new Set(), at: [0, two ? (up ? H - 1 : 0) : 1], way: block.repeat(n) };
      b.to = [...b.way].reduce(([x, y], d) => [x + DIRS[d][0], y + DIRS[d][1]], b.at);
      const who = some(WHOS),
        goal = some(GOALS),
        f = field(b, who, goal),
        box = h(
          'div',
          { class: 'yg-loop' },
          [...block].map((d) => arrow(d, { cls: 'big1' })),
          h('b', {}, '?'),
        );
      c.mat.replaceChildren(f.F, box);
      c.ask(
        `The ${call(who)} does ${block.length > 1 ? 'these steps' : 'this step'} again and again. How many times, to get to the ${call(goal)}?`,
      );
      let busy = false;
      await new Promise((res) => {
        const B = [1, 2, 3, 4, 5].map((q) =>
          h(
            'button',
            { type: 'button', class: 'yg-card num', 'aria-label': String(q) },
            h('span', { class: 'yg-num' }, h('b', {}, String(q))),
          ),
        );
        B.forEach(
          (e, i) =>
            (e.onclick = async () => {
              audio.wake();
              if (busy || e.classList.contains('gone')) return;
              busy = true;
              const q = i + 1;
              box.lastChild.textContent = `${q}×`;
              tell(q === 1 ? 'once' : `${q} times`);
              let end;
              for (let j = 0; j < q && end !== 'bump'; j++)
                for (const d of block) {
                  end = await f.go(d);
                  if (!c.live()) return;
                  if (end === 'bump') break;
                }
              if (q === n) return res();
              e.classList.add('gone');
              c.oops();
              await c.talk(q < n ? 'Not far enough!' : 'Too far!');
              f.home();
              box.lastChild.textContent = '?';
              busy = false;
            }),
        );
        c.row.className = 'yg-row';
        c.row.replaceChildren(...B);
      });
      c.yes();
      await c.talk(`${n} times! That is a loop.`);
    },
  },
  // Shells that play a tune. It gets longer.
  echo: {
    host: ['crane', 'polly', 'otto'],
    async play(c) {
      c.mat.classList.add('tall');
      const n = [3, 4, 5, 6][c.lv - 1],
        len = [3, 4, 5, 6][c.lv - 1],
        B = Array.from({ length: n }, (_, i) =>
          h('button', { type: 'button', class: `yg-note n${i}`, 'aria-label': `shell ${i + 1}` }, img('shell')),
        ),
        T = (c.key = Array.from({ length: len }, () => int(0, n - 1)));
      c.mat.replaceChildren(h('div', { class: 'yg-notes' }, B));
      const hit = async (i, ms = 380) => {
        B[i].classList.add('on');
        ding(i);
        await sleep(ms);
        B[i].classList.remove('on');
        await sleep(110);
      };
      await c.ask('Listen and watch. Then play the same.');
      if (!c.live()) return false;
      let my = false,
        at = 0,
        k = 2,
        over;
      const end = new Promise((r) => (over = r)),
        show = async () => {
          my = false;
          await sleep(400);
          for (let i = 0; i < k; i++) {
            if (!c.live()) return;
            await hit(T[i]);
          }
          at = 0;
          my = true;
        };
      B.forEach(
        (b, i) =>
          (b.onclick = async () => {
            audio.wake();
            if (!my) return;
            hit(i, 200);
            if (i !== T[at]) {
              my = false;
              c.oops();
              await sleep(300);
              await c.talk('Almost! Once more.');
              return show();
            }
            if (++at < k) return;
            my = false;
            await sleep(450);
            if (k === len) return over();
            audio.done();
            k++;
            await sleep(350);
            show();
          }),
      );
      show();
      await end;
      c.yes();
      await c.talk('What a beautiful tune!');
    },
  },
  // If it is something to eat, it goes left. If not, it goes right.
  sort: {
    host: ['toasty', 'racer', 'teacher'],
    async play(c) {
      c.mat.classList.add('tall');
      const RULE = {
          eat: {
            ok: ['cake', 'pizza', 'banana', 'bread', 'melon', 'icecream', 'egg', 'broccoli', 'noodles'],
            no: ['sock', 'hat', 'car', 'ball', 'umbrella', 'book', 'bed', 'moon', 'brush'],
            t: 'something to eat',
            sign: 'pizza',
          },
          live: {
            ok: ['cat', 'dog', 'duck', 'frog', 'cow', 'panda', 'bird', 'sheep'],
            no: ['car', 'hat', 'cake', 'bed', 'umbrella', 'rocket', 'sock', 'cloud'],
            t: 'an animal',
            sign: 'cat',
          },
          fly: {
            ok: ['bird', 'plane', 'rocket', 'balloon'],
            no: ['pig', 'bed', 'elephant', 'car', 'cow', 'cake', 'tree', 'king'],
            t: 'something that can fly',
            sign: 'plane',
          },
          wear: {
            ok: ['hat', 'sock', 'raincoat', 'skirt', 'undies', 'robe'],
            no: ['cake', 'cat', 'moon', 'car', 'egg', 'tree', 'ball'],
            t: 'something to wear',
            sign: 'hat',
          },
        },
        R = RULE[some(Object.keys(RULE))],
        not = c.lv > 2 && Math.random() < 0.5,
        k = [4, 5, 6, 7][c.lv - 1],
        n = Math.min(R.ok.length, Math.ceil(k / 2)),
        L = mix([
          ...mix(R.ok)
            .slice(0, n)
            .map((x) => [x, true]),
          ...mix(R.no)
            .slice(0, k - n)
            .map((x) => [x, false]),
        ]),
        bin = (side) =>
          h(
            'button',
            { type: 'button', class: `yg-bin bin${side[0]}`, 'aria-label': side },
            h('span', { class: 'yg-sign' }, (side === 'left') !== not ? img(R.sign) : h('span', { class: 'yg-not' }, img(R.sign))),
            h('span', { class: 'yg-got' }),
          ),
        A = bin('left'),
        Z = bin('right'),
        spot = h('div', { class: 'yg-belt' });
      c.mat.replaceChildren(A, spot, Z);
      const rule = `If it is ${not ? 'NOT ' : ''}${R.t}, it goes left. If ${not ? 'it is' : 'not'}, it goes right.`;
      c.ask(rule, rule.replace('NOT', 'not'));
      let i = 0,
        busy = false;
      const next = () => {
        spot.replaceChildren(img(L[i][0], 'late1'));
      };
      next();
      await new Promise((res) =>
        [A, Z].forEach(
          (b) =>
            (b.onclick = async () => {
              audio.wake();
              if (busy) return;
              const left = b === A,
                want = L[i][1] !== not;
              if (left !== want) {
                c.oops();
                return void c.talk(`Hmm. ${call(L[i][0])[0].toUpperCase() + call(L[i][0]).slice(1)}: is that ${R.t}?`);
              }
              busy = true;
              b.querySelector('.yg-got').append(img(L[i][0]));
              audio.pop();
              spot.replaceChildren();
              tell(call(L[i][0]));
              await sleep(420);
              if (++i === L.length) return res();
              next();
              busy = false;
            }),
        ),
      );
      c.yes();
      await c.talk('Everything is where it should be. If this, then that!');
    },
  },
  // Copy a picture, square by square. Later it is the other half.
  paint: {
    host: ['princess', 'octopus', 'baby'],
    async play(c) {
      c.mat.classList.add('tall');
      const n = [3, 4, 5, 6][c.lv - 1],
        flip = c.lv > 2 && Math.random() < 0.6,
        cols = c.lv > 1 ? 2 : 1,
        half = Math.ceil(n / 2),
        G = [];
      do {
        G.length = 0;
        for (let y = 0; y < n; y++)
          for (let x = 0; x < half; x++) {
            const v = Math.random() < 0.48 ? int(1, cols) : 0;
            G[y * n + x] = v;
            G[y * n + n - 1 - x] = v;
          }
      } while (G.filter(Boolean).length < n || (cols > 1 && new Set(G).size < 3));
      const cell = (v, live) =>
          h(live ? 'button' : 'span', { ...(live ? { type: 'button', 'aria-label': 'square' } : {}), class: `yg-px p${v}` }),
        given = (i) => flip && i % n < half,
        mine = G.map((v, i) => (given(i) ? v : 0)),
        B = G.map((_, i) => cell(mine[i], !given(i))),
        model = h(
          'div',
          { class: 'yg-grid1', style: `--n:${n}` },
          G.map((v) => cell(v)),
        ),
        area = h('div', { class: 'yg-grid1 mine1', style: `--n:${n}` }, B);
      c.mat.replaceChildren(...(flip ? [area] : [model, area]));
      c.key = G;
      c.ask(flip ? 'Finish the picture. Both sides are the same, like a butterfly.' : 'Can you make the same picture? Tap the squares.');
      await new Promise((res) =>
        B.forEach((b, i) => {
          if (given(i)) return;
          b.onclick = () => {
            audio.wake();
            audio.pop();
            mine[i] = (mine[i] + 1) % (cols + 1);
            b.className = `yg-px p${mine[i]}`;
            if (mine.every((v, j) => v === G[j])) res();
          };
        }),
      );
      c.yes();
      area.classList.add('won1');
      await c.talk('Perfect! It is the same.');
    },
  },
};
const ORDER = Object.keys(KINDS);
export const start = () =>
  youngGame({
    key: 'robot',
    title: ['Robots'],
    line: 'Tell it what to do!',
    levels: ['Easy', 'Medium', 'Tricky', 'Very tricky'],
    face: ['robot', 'turtle', 'racer', 'clank', 'duck', 'octopus'],
    kinds: KINDS,
    order: () => ORDER,
    bg: '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="yr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9ecc4"/><stop offset="1" stop-color="#f4f6cf"/></linearGradient></defs><rect width="1600" height="900" fill="url(#yr)"/><circle cx="330" cy="210" r="76" fill="#fff6d8"/><path d="M0 650 Q200 540 470 640 T980 610 T1600 640 V900 H0Z" fill="#a9d99a"/><path d="M0 770 Q300 720 620 775 T1240 760 T1600 780 V900 H0Z" fill="#86c37e"/></svg>',
  });
start();
