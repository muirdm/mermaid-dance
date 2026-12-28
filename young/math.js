// Counting, adding and taking away. She helps out around the harbor, and everything can be touched.
// The answer is never simply lying there: whatever is asked about is in a box, on the bus or still to come, and afterward she can open it and look.
import { youngGame, h, tell, img, mix, some, int, sleep, call, calls, audio, tick, dots } from './kit.js';
const THINGS = [
    'shell',
    'fish',
    'cupcake',
    'star',
    'flower',
    'sock',
    'melon',
    'bun',
    'racer',
    'chili',
    'heart',
    'jelly',
    'egg',
    'banana',
    'icecream',
    'balloon',
    'ball',
    'spider',
  ],
  FOOD = ['cupcake', 'bun', 'melon', 'cake', 'chili', 'fish', 'banana', 'icecream', 'pizza', 'sock'],
  NUM = [
    'zero',
    'one',
    'two',
    'three',
    'four',
    'five',
    'six',
    'seven',
    'eight',
    'nine',
    'ten',
    'eleven',
    'twelve',
    'thirteen',
    'fourteen',
    'fifteen',
    'sixteen',
    'seventeen',
    'eighteen',
    'nineteen',
    'twenty',
  ];
const LAND = ['pig', 'dino', 'baby', 'robot', 'elephant', 'chicken', 'cat', 'dog', 'rabbit', 'monkey', 'panda', 'duck', 'frog', 'sheep'];
const heap = (n, x, cls = '') =>
    Array.from({ length: n }, () => {
      const b = h('button', { type: 'button', class: 'yg-thing ' + cls, 'aria-label': call(x) });
      b.append(img(x));
      return b;
    }),
  top = (lv) => [5, 10, 14, 20][lv - 1],
  one = (n) => (n === 1 ? 'is' : 'are'),
  pile = (kids, cls = '') => h('div', { class: 'yg-pile ' + cls }, kids),
  art = (cls, box, d) => h('span', { class: cls, 'aria-hidden': 'true', html: `<svg viewBox="${box}">${d}</svg>` });
const any = some,
  list = (a, b, step = 1) => {
    const l = [];
    for (let i = a; step > 0 ? i <= b : i >= b; i += step) l.push(i);
    return l;
  };
// A box with a lid. Shut, only its number shows, if it has one.
function crate(kids, { tag = null, shut = false } = {}) {
  const p = pile(kids, 'in'),
    lid = h('span', { class: 'yg-lid' }, tag === null ? null : h('b', {}, String(tag))),
    el = h('button', { type: 'button', class: `yg-crate${shut ? ' closed' : ''}`, 'aria-label': 'A box' }, p, lid);
  return { el, p, lid, shut: (on) => el.classList.toggle('closed', on) };
}
const look = async (c, box, n, x) => {
  box.shut(false);
  audio.pop();
  [...box.p.children].forEach((q, i) => {
    q.style.animationDelay = `${i * 60}ms`;
    q.classList.add('hop');
  });
  await sleep(500);
};

export const KINDS = {
  // "Three shells, please."  Later: two more than five, or two kinds of things.
  give: {
    async play(c) {
      const [x, y] = mix(THINGS),
        lv = c.lv,
        two = lv > 2 && Math.random() < 0.5,
        a = lv === 1 ? int(2, 5) : lv === 2 ? int(4, 7) : int(4, lv > 3 ? 9 : 7),
        b = lv > 1 && !two && Math.random() < 0.7 ? int(1, 3) : 0,
        n = a + b,
        m = two ? int(2, 5) : 0,
        plate = pile([], 'plate'),
        box = pile(mix([...heap(n + int(2, 3), x), ...(m ? heap(m + 2, y) : [])]), 'box');
      box.querySelectorAll('.yg-thing').forEach((q) => (q.dataset.x = q.getAttribute('aria-label')));
      c.mat.replaceChildren(plate, box);
      const say = two
        ? `${a} ${calls(x, a)} and ${m} ${calls(y, m)}, please!`
        : b
          ? `Yesterday I had ${a} ${calls(x, a)}. Today I want ${b} more than that!`
          : `${n} ${calls(x, n)}, please!`;
      c.ask(say);
      const got = (q) => plate.querySelectorAll(`[data-x="${call(q)}"]`).length;
      return new Promise((res) => {
        const all = [...box.children];
        all.forEach(
          (q) =>
            (q.onclick = () => {
              audio.wake();
              audio.pop();
              (q.parentNode === box ? plate : box).append(q);
              const k = got(q.dataset.x === call(x) ? x : y);
              tell(k ? String(k) : 'none');
              done.classList.toggle('ready', plate.children.length > 0);
            }),
        );
        const done = tick(async () => {
          const k = got(x),
            j = m ? got(y) : 0;
          if (!plate.children.length) return c.talk(say);
          if (k === n && j === m) {
            done.remove();
            all.forEach((q) => (q.onclick = null));
            c.yes();
            [...plate.children].forEach((q, i) => {
              q.style.animationDelay = `${i * 80}ms`;
              q.classList.add('eat');
            });
            await c.talk(b ? `${n}! That is ${b} more than ${a}.` : some(['Thank you!', 'Exactly right!', 'Just what I wanted!']));
            return res();
          }
          c.oops();
          await sleep(250);
          c.talk(
            m
              ? `You gave me ${k} ${calls(x, k)} and ${j} ${calls(y, j)}. I want ${a} and ${m}.`
              : `That is ${k}. ${k > n ? 'Too many!' : 'Not enough!'} ${b ? `I want ${b} more than ${a}.` : `I want ${n}.`}`,
          );
        });
        c.row.className = 'yg-row';
        c.row.replaceChildren(done);
      });
    },
  },
  // Some are in the box already, and more come along. She has to go on from there.
  plus: {
    async play(c) {
      const x = some(THINGS),
        t = top(c.lv),
        b = int(1, Math.min([2, 4, 6, 8][c.lv - 1], t - 2)),
        a = int(c.lv > 1 ? 3 : 1, t - b),
        box = crate(heap(a, x), { tag: a }),
        B = heap(b, x, 'late');
      c.mat.replaceChildren(box.el, pile(B, 'here'));
      await c.ask(`There ${one(a)} ${a} ${calls(x, a)} in this box.`);
      if (!c.live()) return false;
      await sleep(250);
      box.shut(true);
      audio.pop();
      c.count(B);
      const q = `${a} in the box, and ${b} more. How many are there together?`;
      c.ask(q);
      await c.number(a + b, {
        to: t,
        wrong: () => `The box has ${a}. Go on from there: ${list(a + 1, Math.min(a + b, a + 2)).join(', ')}, and so on.`,
      });
      await look(c, box);
      B.forEach((q2) => box.p.append(q2));
      await c.talk(`${a} and ${b} make ${a + b}!`);
    },
  },
  // Somebody takes some out of the box. What is left stays in there until she knows.
  minus: {
    host: ['pig', 'dino', 'duncan', 'elephant', 'monkey', 'pirate'],
    async play(c) {
      const x = some(FOOD),
        t = top(c.lv),
        n = int(c.lv > 1 ? 5 : 3, t),
        k = int(1, Math.min([2, 4, 6, 8][c.lv - 1], n - (c.lv > 1 ? 0 : 1))),
        L = heap(n, x),
        box = crate(L, { tag: n }),
        out = pile([], 'here');
      c.mat.replaceChildren(box.el, out);
      c.count(L);
      await c.ask(`${n} ${calls(x, n)}! Tap the box to close it.`);
      if (!c.live()) return false;
      await c.tap(box.el);
      L.forEach((q) => (q.onclick = null));
      box.shut(true);
      await c.ask(`Now I am taking out ${k}.`);
      if (!c.live()) return false;
      for (let i = 0; i < k; i++) {
        const q = L.pop();
        q.className = 'yg-thing late now';
        out.append(q);
        audio.pop();
        await sleep(560);
        if (!c.live()) return false;
      }
      await sleep(300);
      [...out.children].forEach((q) => q.classList.add('eat'));
      await sleep(600);
      out.remove();
      c.ask(`There were ${n}. I ate ${k}. How many are in the box now?`);
      await c.number(n - k, {
        from: 0,
        to: t,
        wrong: () => `Start at ${n}, and go back ${k}. ${list(n - 1, Math.max(n - k, n - 2), -1).join(', ')}${k > 2 ? ', and so on' : ''}.`,
      });
      if (n === k) {
        box.shut(false);
        await c.talk(`Nothing left! I ate them all. ${n} take away ${k} is zero.`);
      } else {
        await look(c, box);
        await c.talk(`${n - k} left! ${n} take away ${k} is ${n - k}.`);
      }
    },
  },
  // People get on, people get off, and nobody can see inside.
  bus: {
    host: ['grace', 'crane', 'robot'],
    async play(c) {
      const t = top(c.lv),
        stops = [2, 2, 3, 4][c.lv - 1],
        most = [3, 4, 5, 7][c.lv - 1],
        S = [];
      let n = 0;
      for (let i = 0; i < stops; i++) {
        const off = i > 0 && n > 1 && (i === stops - 1 ? Math.random() < 0.75 : Math.random() < 0.35),
          k = off ? int(1, Math.min(most, n - (c.lv > 1 ? 0 : 1))) : int(1, Math.max(1, Math.min(most, t - n)));
        S.push(off ? -k : k);
        n += off ? -k : k;
      }
      const door = h('span', { class: 'yg-door' }),
        bus = h(
          'button',
          { type: 'button', class: 'yg-bus', 'aria-label': 'The bus' },
          art(
            'yg-pic',
            '0 0 420 220',
            '<rect x="10" y="20" width="394" height="160" rx="34" fill="#ffb81f"/><path d="M10 124 H404 V146 H10Z" fill="#fffaf0"/><rect x="34" y="46" width="70" height="60" rx="12" fill="#4b2a63"/><rect x="116" y="46" width="70" height="60" rx="12" fill="#4b2a63"/><rect x="198" y="46" width="70" height="60" rx="12" fill="#4b2a63"/><rect x="292" y="46" width="66" height="128" rx="10" fill="#8a5fc0"/><path d="M325 46 V174" stroke="#4b2a63" stroke-width="6"/><path d="M44 58 h50 M126 58 h50 M208 58 h50" stroke="#8a5fc0" stroke-width="9" stroke-linecap="round"/><circle cx="98" cy="182" r="32" fill="#2a1838"/><circle cx="98" cy="182" r="13" fill="#c9b6e6"/><circle cx="318" cy="186" r="30" fill="#2a1838"/><circle cx="318" cy="186" r="12" fill="#c9b6e6"/><circle cx="394" cy="140" r="11" fill="#fff3c9"/>',
          ),
          door,
        ),
        stop = pile([], 'here stop'),
        road = h('div', { class: 'yg-road' }, bus, stop);
      c.mat.replaceChildren(road);
      const inside = [];
      let told = [];
      for (let i = 0; i < S.length; i++) {
        const k = Math.abs(S[i]),
          on = S[i] > 0;
        if (on) {
          const l = mix([...LAND, ...LAND])
            .slice(0, k)
            .map((w) => h('span', { class: 'yg-thing late now' }, img(w)));
          stop.replaceChildren(...l);
          told.push(`${k} got on`);
          await c.ask(`${i ? '' : 'The bus is empty. '}${k} ${k === 1 ? 'gets' : 'get'} on.`);
          if (!c.live()) return false;
          for (const q of l) {
            q.className = 'yg-thing aboard';
            audio.pop();
            await sleep(420);
          }
          stop.replaceChildren();
          inside.push(...l);
        } else {
          told.push(`${k} got off`);
          c.ask(`${k} ${k === 1 ? 'gets' : 'get'} off.`);
          for (const q of mix(inside).slice(0, k)) {
            inside.splice(inside.indexOf(q), 1);
            q.className = 'yg-thing off';
            stop.append(q);
            audio.pop();
            await sleep(520);
            if (!c.live()) return false;
          }
          await sleep(900);
          [...stop.children].forEach((q) => q.classList.add('eat'));
          await sleep(450);
          stop.replaceChildren();
        }
        if (i < S.length - 1) {
          await c.ask('Tap the bus to drive on!');
          if (!c.live()) return false;
          await c.tap(bus);
          bus.classList.add('drive');
          await sleep(1000);
          bus.classList.remove('drive');
          if (!c.live()) return false;
        }
      }
      c.ask(`${told.join(', ')}. How many are in the bus now?`);
      await c.number(n, { from: 0, to: t, wrong: () => `Listen again. First ${told.join(', then ')}.` });
      for (const q of inside) q.className = 'yg-thing off';
      stop.replaceChildren(...inside);
      await c.talk(n ? `${n}! Everybody out!` : 'Nobody! It is empty.');
    },
  },
  // Hop along the numbers. Later the tide has washed most of them off.
  hop: {
    host: 'me',
    async play(c) {
      c.mat.classList.add('tall');
      const N = c.lv > 1 ? 10 : 6,
        off = c.lv > 3 ? 10 : 0,
        back = c.lv > 1 && Math.random() < 0.5,
        k = int(1, [2, 3, 4, 5][c.lv - 1]),
        s = back ? int(k + 1, N) : int(1, N - k),
        goal = back ? s - k : s + k,
        me = img('me', 'yg-me'),
        bare = c.lv > 2,
        S = Array.from({ length: N }, (_, i) =>
          h(
            'button',
            { type: 'button', class: 'yg-stone', 'aria-label': String(i + 1 + off) },
            h('b', {}, bare && i + 1 !== s && i !== 0 && i !== N - 1 ? '' : String(i + 1 + off)),
          ),
        );
      c.mat.replaceChildren(h('div', { class: 'yg-stones' }, S));
      S[s - 1].append(me);
      c.ask(`You are on ${s + off}. Hop ${k} ${back ? 'back' : 'more'}. Where do you land?`);
      await new Promise((res) =>
        S.forEach(
          (b, i) =>
            (b.onclick = async () => {
              audio.wake();
              if (b.classList.contains('gone')) return;
              if (i + 1 !== goal) {
                c.oops();
                b.classList.add('gone');
                return void c.talk(`${i + 1 + off}? Hop ${k} ${back ? 'back' : 'more'} from ${s + off}.`);
              }
              S.forEach((q) => (q.onclick = null));
              for (let j = 1; j <= k; j++) {
                S[s - 1 + (back ? -j : j)].append(me);
                me.classList.remove('jump');
                void me.offsetWidth;
                me.classList.add('jump');
                audio.pop();
                await tell(String(j));
              }
              S[goal - 1].querySelector('b').textContent = String(goal + off);
              res();
            }),
        ),
      );
      c.yes();
      await c.talk(`You are on ${goal + off}! ${s + off} ${back ? 'take away' : 'and'} ${k} is ${goal + off}.`);
    },
  },
  // It has to be fair.
  share: {
    host: ['otto', 'grandma', 'crane'],
    async play(c) {
      c.mat.classList.add('tall');
      const x = some(['cupcake', 'bun', 'melon', 'star', 'shell', 'icecream', 'banana', 'balloon']),
        each = int(c.lv > 1 ? 2 : 1, c.lv > 1 ? 4 : 3),
        who = mix(LAND).slice(0, c.lv > 2 ? 3 : 2),
        n = each * who.length;
      if (c.lv > 1 && Math.random() < 0.5) {
        // First she thinks, and then they share.
        const box = pile(heap(n, x), 'box'),
          P = who.map((w) => h('div', { class: 'yg-friend' }, img(w), pile([], 'plate')));
        c.mat.replaceChildren(h('div', { class: 'yg-friends' }, P), box);
        c.count([...box.children]);
        c.ask(`${n} ${calls(x, n)} for ${who.length} friends, and everybody gets the same. How many does each one get?`);
        await c.number(each, { to: 6, wrong: () => 'Give everybody one. Then one more, until the box is empty.' });
        for (let i = 0; i < n; i++) {
          P[i % who.length].querySelector('.yg-pile').append(box.lastChild);
          audio.pop();
          await sleep(230);
        }
        P.forEach((b) => b.classList.add('glad'));
        return void (await c.talk(`${each} for everybody. That is fair!`));
      }
      const pot = pile(heap(n, x), 'box'),
        P = who.map((w) => h('button', { type: 'button', class: 'yg-friend', 'aria-label': call(w) }, img(w), pile([], 'plate')));
      c.mat.replaceChildren(h('div', { class: 'yg-friends' }, P), pot);
      c.ask(`Share the ${calls(x)}, so that it is fair. Tap a friend to give one.`);
      await new Promise((res) =>
        P.forEach((b) => {
          const plate = b.querySelector('.yg-pile');
          b.onclick = async (e) => {
            audio.wake();
            const got = e.target.closest('.yg-thing');
            if (got && plate.contains(got)) {
              pot.append(got);
              audio.pop();
              return;
            }
            if (!pot.children.length) return;
            plate.append(pot.lastChild);
            audio.pop();
            tell(String(plate.children.length));
            if (pot.children.length) return;
            const k = P.map((q) => q.querySelector('.yg-pile').children.length);
            await sleep(500);
            if (k.every((q) => q === each)) {
              P.forEach((q) => (q.onclick = null));
              return res();
            }
            c.oops();
            c.talk(`Oh dear. The ${call(who[k.indexOf(Math.max(...k))])} got more. Tap one to take it back.`);
          };
        }),
      );
      c.yes();
      P.forEach((b) => b.classList.add('glad'));
      await c.talk(`${each} for everybody. That is fair!`);
    },
  },
  // Everybody wants the same: how many is that together?
  feed: {
    host: ['otto', 'grandma', 'pudding'],
    async play(c) {
      const x = some(FOOD.filter((q) => q !== 'cake')),
        each = int(c.lv > 1 ? 2 : 1, c.lv > 2 ? 4 : 2),
        who = mix(LAND).slice(0, c.lv > 2 ? 4 : c.lv > 1 ? 3 : 2),
        n = each * who.length,
        plate = pile([], 'plate'),
        box = pile(heap(Math.min(18, n + 4), x), n > 8 ? 'box lots' : 'box'),
        P = who.map((w) =>
          h(
            'span',
            { class: 'yg-guest' },
            img(w),
            h(
              'i',
              {},
              Array.from({ length: each }, () => img(x)),
            ),
          ),
        );
      c.mat.replaceChildren(h('div', { class: 'yg-guests' }, P), h('div', { class: 'yg-serve' }, plate, box));
      const say = `Everybody wants ${each} ${calls(x, each)}. Put enough for all of them on the plate.`;
      c.ask(say);
      await new Promise((res) => {
        [...box.children].forEach(
          (q) =>
            (q.onclick = () => {
              audio.wake();
              audio.pop();
              (q.parentNode === box ? plate : box).append(q);
              tell(String(plate.children.length));
              done.classList.toggle('ready', plate.children.length > 0);
            }),
        );
        const done = tick(() => {
          const k = plate.children.length;
          if (!k) return c.talk(say);
          if (k === n) {
            done.remove();
            return res();
          }
          c.oops();
          c.talk(k < n ? `That is ${k}. Not everybody gets ${each}.` : `That is ${k}. Then some would be left over.`);
        });
        c.row.className = 'yg-row';
        c.row.replaceChildren(done);
      });
      c.yes();
      P.forEach((q, i) => {
        q.classList.add('glad');
        q.style.animationDelay = `${i * 120}ms`;
      });
      await c.talk(`${n}! ${Array(who.length).fill(each).join(' and ')} make ${n}.`);
    },
  },
  // The scale tells her by itself. Later there are weights with numbers on them.
  scale: {
    async play(c) {
      c.mat.classList.add('tall');
      if (c.lv > 1 && Math.random() < 0.6) return heavy(c);
      const x = some(['shell', 'star', 'melon', 'bun', 'cupcake']),
        n = int(c.lv > 1 ? 5 : 2, c.lv > 1 ? 9 : 5),
        k0 = c.lv > 1 ? int(1, n - 2) : 0,
        L = pile(heap(n, x), 'pan'),
        R0 = pile(heap(k0, x), 'pan'),
        beam = h('div', { class: 'yg-beam' }, h('div', { class: 'yg-arm' }, L), h('div', { class: 'yg-arm' }, R0)),
        box = pile(heap(n + 3, x), 'box');
      c.mat.replaceChildren(h('div', { class: 'yg-scale' }, beam, h('i')), box);
      const tilt = () => {
        const d = R0.children.length - n;
        beam.style.setProperty('--t', `${Math.max(-13, Math.min(13, d * 5))}deg`);
        return d;
      };
      tilt();
      c.ask('Make both sides the same.');
      await new Promise((res) => {
        let wait = 0;
        [...box.children, ...R0.children].forEach(
          (b) =>
            (b.onclick = () => {
              audio.wake();
              audio.pop();
              if (b.parentNode === box) R0.append(b);
              else box.append(b);
              tell(String(R0.children.length));
              clearTimeout(wait);
              if (tilt() === 0) wait = setTimeout(res, 900);
              else if (tilt() > 0) wait = setTimeout(() => c.talk('Too heavy! Take one off.'), 1300);
            }),
        );
        c.count([...L.children]);
      });
      c.yes();
      await c.talk(`${n} and ${n}. They are the same!`);
    },
  },
  // Some went into the chest.
  hide: {
    host: ['pirate', 'pudding'],
    async play(c) {
      const x = some(['racer', 'fish', 'jelly', 'star', 'shell', 'spider', 'egg']),
        t = [5, 9, 12, 15][c.lv - 1],
        n = int(c.lv > 1 ? 5 : 3, t),
        k = int(1, Math.min(c.lv + 3, n - 1)),
        L = heap(n, x),
        chest = h('div', { class: 'yg-chest' }, img('chest'));
      c.mat.replaceChildren(pile(L, 'here'), chest);
      await c.ask(`Here ${one(n)} ${n} ${calls(x, n)}. Close your eyes!`);
      if (!c.live()) return false;
      const shade = h('div', { class: 'yg-shade' });
      c.mat.append(shade);
      await sleep(700);
      L.slice(-k).forEach((q) => q.remove());
      audio.pop();
      await sleep(700);
      if (!c.live()) return false;
      shade.remove();
      c.count(L.slice(0, n - k));
      c.ask(`There were ${n}. Now some are in the chest. How many?`);
      await c.number(k, { to: t, wrong: () => `You can still see ${n - k}. How many more to get to ${n}?` });
      chest.classList.add('open');
      chest.append(pile(heap(k, x), 'pops'));
      await c.talk(`${k}! ${n - k} and ${k} make ${n}.`);
    },
  },
  // Who has more? They are not lined up, so she has to count or look closely.
  more: {
    host: ['queen', 'king'],
    async play(c) {
      const x = some(THINGS),
        t = [6, 9, 12, 15][c.lv - 1],
        a = int(2, t),
        b = (() => {
          let q = a;
          while (q === a) q = Math.max(1, Math.min(t, a + int(c.lv > 1 ? -2 : -3, c.lv > 1 ? 2 : 3)));
          return q;
        })(),
        W = mix(LAND).slice(0, 2),
        much = c.lv > 1 && Math.random() < 0.5,
        less = c.lv > 1 && Math.random() < 0.4,
        D = Math.abs(a - b),
        who = (n, w) =>
          h(
            'span',
            { class: 'yg-has' },
            img(w),
            pile(
              Array.from({ length: n }, () => img(x)),
              'small',
            ),
          );
      if (much) {
        c.mat.replaceChildren(h('div', { class: 'yg-duel' }, who(a, W[0]), who(b, W[1])));
        c.ask(`The ${call(W[a > b ? 0 : 1])} has more ${calls(x)} than the ${call(W[a > b ? 1 : 0])}. How many more?`);
        await c.number(D, { to: 6, wrong: () => `One has ${Math.max(a, b)}. The other has ${Math.min(a, b)}.` });
        return void (await c.talk(`${D} more! ${Math.min(a, b)} and ${D} make ${Math.max(a, b)}.`));
      }
      c.ask(`Who has ${less ? 'fewer' : 'more'} ${calls(x)}?`);
      const it = await c.cards(
        [a, b].map((n, i) => ({
          say: call(W[i]),
          ok: less ? n === Math.min(a, b) : n === Math.max(a, b),
          n,
          w: W[i],
          cls: 'wide',
          node: who(n, W[i]),
        })),
        { wrong: (q) => `The ${call(q.w)} has ${q.n}. Count the other one, too.`, cls: 'two' },
      );
      await c.talk(`${it.n} is ${less ? 'fewer' : 'more'} than ${it.n === a ? b : a}!`);
    },
  },
  // Which number is it?
  hear: {
    host: ['norman', 'clarence', 'gladys'],
    async play(c) {
      const t = [6, 10, 20, 20][c.lv - 1],
        n = int(1, t);
      c.ask(`Find the number ${NUM[n]}.`);
      const others = mix(list(1, t).filter((q) => q !== n)).slice(0, c.lv > 1 ? 4 : 2);
      await c.cards(
        mix([n, ...others]).map((q) => ({
          say: String(q),
          n: q,
          ok: q === n,
          cls: 'num',
          node: h('span', { class: 'yg-num' }, h('b', {}, String(q)), dots(q)),
        })),
        { cls: c.lv > 1 ? '' : 'help', wrong: (q) => `That is ${q.n}. We want ${n}.` },
      );
      await c.talk(some(['That is it!', 'You found it!', 'Yes!']));
    },
  },
  // The shutter opens for a moment. She can have another look whenever she likes.
  peek: {
    host: ['duncan', 'clarence', 'lettuce'],
    async play(c) {
      const x = some(THINGS),
        n = [() => int(1, 4), () => int(3, 6), () => int(5, 8), () => int(6, 10)][c.lv - 1](),
        a = n > 5 ? 5 : n,
        G = [a, n - a].filter(Boolean).map((k) =>
          pile(
            Array.from({ length: k }, () => img(x)),
            `dice d${k}`,
          ),
        ),
        port = h(
          'button',
          { type: 'button', class: 'yg-port', 'aria-label': 'Look again' },
          h('span', { class: 'yg-inside' }, G),
          h('span', { class: 'yg-shut' }),
        );
      c.mat.replaceChildren(port);
      await c.ask('Look quickly! Tap the window.');
      if (!c.live()) return false;
      await c.tap(port);
      const open = async () => {
        port.classList.add('open');
        await sleep(1500 + n * 110);
        port.classList.remove('open');
      };
      await open();
      if (!c.live()) return false;
      port.onclick = () => {
        audio.wake();
        if (!port.classList.contains('open')) open();
      };
      c.ask(`How many ${calls(x)} did you see?`);
      await c.number(n, {
        to: 10,
        wrong: () => {
          open();
          return 'Have another look!';
        },
      });
      port.classList.add('open');
      await c.talk(`${n}! ${n > 5 ? `Five and ${n - 5}.` : ''}`);
    },
  },
  // Bubbles with numbers, in the right order. Forward, backward, and later by twos.
  pop: {
    host: ['puck', 'goldie', 'gill'],
    async play(c) {
      c.mat.classList.add('tall');
      const how = any(
          c.lv === 1 ? ['up', 'up', 'down'] : c.lv === 2 ? ['up', 'down', 'mid'] : ['down', 'twos', c.lv > 3 ? 'tens' : 'twos', 'mid'],
        ),
        base = c.lv > 3 ? int(3, 12) : int(2, 5),
        L = {
          up: () => list(1, c.lv === 1 ? 5 : 8),
          down: () => list(c.lv > 2 ? 10 : 5, c.lv > 2 ? 3 : 1, -1),
          mid: () => list(base, base + 6),
          twos: () => list(2, 12, 2),
          tens: () => list(10, 70, 10),
        }[how](),
        sky = h('div', { class: 'yg-sky' });
      c.mat.replaceChildren(sky);
      const at = mix(list(0, 7));
      L.forEach((n, i) => {
        const b = h('button', { type: 'button', class: 'yg-bub', 'aria-label': String(n) }, h('b', {}, String(n)));
        b.style.setProperty('--x', `${4 + (at[i] % 4) * 23.5 + int(-2, 2)}%`);
        b.style.setProperty('--y', `${at[i] < 4 ? int(2, 10) : int(52, 58)}%`);
        b.style.animationDelay = `${-i * 0.7}s`;
        b.n = n;
        sky.append(b);
      });
      const S = {
        up: 'Pop the bubbles. Start with 1, then 2, and so on.',
        down: `Pop them backward! Start with ${L[0]}.`,
        mid: `Pop the bubbles in order. Start with ${L[0]}.`,
        twos: 'Pop them by twos! 2, 4, and then?',
        tens: 'Pop them by tens! 10, 20, and then?',
      }[how];
      c.ask(S);
      let i = 0;
      await new Promise((res) =>
        [...sky.children].forEach(
          (b) =>
            (b.onclick = () => {
              audio.wake();
              if (b.classList.contains('pop')) return;
              if (b.n !== L[i]) {
                c.oops();
                return void c.talk(i ? `After ${L[i - 1]} comes a different one.` : `Start with ${L[0]}.`);
              }
              i++;
              b.classList.add('pop');
              audio.pop();
              const t = tell(String(b.n));
              if (i === L.length) t.then(res);
            }),
        ),
      );
      c.yes();
      await c.talk(some(['All of them!', 'Pop, pop, pop!']));
    },
  },
  // One of the wagons has lost its number.
  train: {
    host: ['robot', 'crane', 'grace'],
    async play(c) {
      const by = c.lv > 3 ? some([2, 5, 10, 1]) : c.lv > 2 ? some([1, 2]) : 1,
        back = by === 1 && c.lv > 1 && Math.random() < 0.4,
        s = by === 1 ? int(c.lv > 1 ? 3 : 1, [2, 6, 14, 16][c.lv - 1]) : by * int(1, 2),
        L = list(0, 4).map((i) => s + by * i);
      if (back) L.reverse();
      const gap = c.lv > 1 ? int(1, 4) : int(2, 4),
        W = L.map((n, i) =>
          h(
            'span',
            { class: 'yg-wagon', style: `--c:${['#e8608a', '#58b84e', '#4aa3e0', '#ffb81f', '#a57be0'][i]}` },
            h('b', {}, i === gap ? '' : String(n)),
          ),
        ),
        T = h('div', { class: 'yg-train' }, h('span', { class: 'yg-loco' }, img('train')), W);
      c.mat.replaceChildren(T);
      W[gap].classList.add('lost');
      c.ask(`${L.map((n, i) => (i === gap ? 'hmm' : n)).join(', ')}. Which number is missing?`);
      const near = by > 1 ? { cards: mix([L[gap], L[gap] + 1, L[gap] - by - (by > 2 ? 3 : 1)].map((q) => Math.max(1, q))) } : null;
      if (near)
        await c.cards(
          [...new Set(near.cards)]
            .sort((a, b) => a - b)
            .map((q) => ({
              say: String(q),
              n: q,
              ok: q === L[gap],
              cls: 'num',
              node: h('span', { class: 'yg-num' }, h('b', {}, String(q))),
            })),
          { wrong: () => `It goes up by ${by} every time.` },
        );
      else await c.number(L[gap], { to: 22, wrong: (q) => `${q.n}? Say them in order: ${L.slice(0, gap).join(', ')}, and then?` });
      W[gap].classList.remove('lost');
      W[gap].firstChild.textContent = String(L[gap]);
      T.classList.add('go');
      await c.talk(`${L.join(', ')}! Choo choo!`);
    },
  },
  // Paying with coins.
  pay: {
    host: ['snip', 'racer', 'queen'],
    async play(c) {
      c.mat.classList.add('tall');
      const x = some(['cake', 'balloon', 'hat', 'umbrella', 'pizza', 'ball', 'icecream', 'rocket', 'undies', 'lollipop']),
        n = c.lv === 1 ? int(2, 5) : c.lv === 2 ? int(4, 9) : c.lv === 3 ? int(6, 13) : int(11, 19),
        purse =
          c.lv === 1 ? [2, 1, 1, 1, 1, 1] : c.lv === 2 ? [5, 2, 2, 1, 1, 1] : c.lv === 3 ? [5, 5, 2, 2, 1, 1] : [10, 5, 5, 2, 2, 1, 1],
        coin = (v) => h('button', { type: 'button', class: `yg-coin v${v}`, 'aria-label': String(v) }, h('b', {}, String(v))),
        plate = pile([], 'plate'),
        P = pile(purse.map(coin), 'box'),
        sum = () => [...plate.children].reduce((a, b) => a + +b.getAttribute('aria-label'), 0);
      c.mat.replaceChildren(h('div', { class: 'yg-ware' }, img(x), h('b', {}, String(n))), plate, P);
      c.ask(`This costs ${n}. Pay with the coins.`);
      await new Promise((res) => {
        let wait = 0;
        [...P.children].forEach(
          (b) =>
            (b.onclick = () => {
              audio.wake();
              audio.pluck();
              (b.parentNode === P ? plate : P).append(b);
              clearTimeout(wait);
              const k = sum();
              if (k === n) {
                [...P.children, ...plate.children].forEach((q) => (q.onclick = null));
                return void tell(String(k)).then(res);
              }
              if (k > n) {
                c.oops();
                return void c.talk(`${k}. That is too much! Take one back.`);
              }
              tell(c.lv > 2 ? b.getAttribute('aria-label') : String(k));
            }),
        );
      });
      c.yes();
      await c.talk(`${n}! Thank you, and here you are.`);
    },
  },
  // How many more until it is full?
  ten: {
    host: ['chicken', 'gladys', 'grandma'],
    async play(c) {
      const N = [5, 10, 10, 20][c.lv - 1],
        n = c.lv > 3 ? int(11, 18) : int(1, N - 1),
        x = some(['egg', 'egg', 'cupcake', 'bun', 'ball']),
        T = h(
          'div',
          { class: `yg-tray t${N}` },
          Array.from({ length: N }, (_, i) => h('span', {}, i < n ? img(x) : null)),
        ),
        blind = c.lv > 2;
      c.mat.replaceChildren(T);
      if (blind) {
        await c.ask(`This box is for ${N}. ${n} ${one(n)} in it.`);
        if (!c.live()) return false;
        await sleep(900);
        T.classList.add('closed');
        T.dataset.n = n;
      }
      c.ask(
        blind
          ? `There ${one(n)} ${n} in it, and it is for ${N}. How many more fit in?`
          : `This box is for ${N} ${calls(x, N)}. How many more until it is full?`,
      );
      await c.number(N - n, {
        to: N,
        wrong: () => {
          T.classList.remove('closed');
          return 'Count the empty places.';
        },
      });
      T.classList.remove('closed');
      for (const s of [...T.children].slice(n)) {
        s.append(img(x));
        audio.pop();
        await sleep(170);
      }
      await c.talk(`Full! ${n} and ${N - n} make ${N}.`);
    },
  },
  // Before, after, and in two years.
  birthday: {
    host: ['pig', 'baby', 'dino', 'princess', 'monkey', 'panda', 'robot'],
    async play(c) {
      const a = c.lv === 1 ? int(2, 4) : int(4, [0, 8, 11, 16][c.lv - 1]),
        d = c.lv === 1 ? 1 : some(c.lv > 2 ? [-3, -2, 2, 3, 4] : [-1, -2, 1, 2]),
        n = a + d,
        cake = h(
          'div',
          { class: 'yg-cake' },
          h('span', { class: 'yg-candles' }),
          art(
            'yg-pic',
            '0 0 300 190',
            '<path d="M22 176 V104 Q22 84 44 84 H256 Q278 84 278 104 V176Z" fill="#ffd9a0"/><path d="M52 92 V34 Q52 14 74 14 H226 Q248 14 248 34 V92Z" fill="#fff0d8"/><path d="M52 44 V34 Q52 14 74 14 H226 Q248 14 248 34 V44 Q236 62 224 46 Q210 66 194 46 Q180 64 164 46 Q150 66 134 46 Q120 64 104 46 Q90 64 76 46 Q64 60 52 44Z" fill="#ff8fb5"/><path d="M22 114 V104 Q22 84 44 84 H256 Q278 84 278 104 V114 Q262 134 246 116 Q230 136 212 116 Q194 136 176 116 Q158 136 140 116 Q122 136 104 116 Q86 136 68 116 Q46 134 22 114Z" fill="#ff8fb5"/><rect x="6" y="172" width="288" height="14" rx="7" fill="#fffdf8"/>',
          ),
        );
      c.mat.replaceChildren(cake);
      const when = { 1: 'next year', '-1': 'last year' }[d] || (d > 0 ? `in ${d} years` : `${-d} years ago`);
      c.ask(`I am ${a} today! How old ${d > 0 ? 'will I be' : 'was I'} ${when}?`);
      await c.number(n, {
        to: 20,
        wrong: () => `I am ${a} now. ${d > 0 ? 'Every year it is one more.' : 'Every year before, it was one less.'}`,
      });
      const C = cake.firstChild;
      for (let i = 0; i < n; i++) {
        C.append(h('i'));
        audio.pop();
        await sleep(Math.max(70, 700 / n));
      }
      await c.talk(`${n}! ${n} candles. ${any(['Whoosh!', 'Pfffff!'])}`);
      C.classList.add('out');
      await sleep(600);
    },
  },
  // They are behind the fence, and only their heads can be seen.
  legs: {
    host: ['crane', 'grandma', 'turtle'],
    async play(c) {
      const F = { chicken: 2, duck: 2, crane: 2, bird: 2, cat: 4, dog: 4, cow: 4, sheep: 4, horse: 4, octopus: 8, spider: 8 },
        pool = Object.keys(F).filter((k) => (c.lv < 3 ? F[k] < 5 : true)),
        w = c.lv === 1 ? some(['chicken', 'duck', 'bird']) : some(pool),
        n = c.lv === 1 ? int(1, 2) : F[w] === 8 ? int(1, 2) : F[w] === 4 ? int(1, c.lv > 2 ? 4 : 2) : int(2, c.lv > 2 ? 6 : 4),
        all = n * F[w],
        word = F[w] === 2 ? 'feet' : 'legs',
        yard = h(
          'div',
          { class: 'yg-yard', style: `--n:${n}` },
          h(
            'div',
            { class: 'yg-herd' },
            Array.from({ length: n }, () => {
              const s = img(w);
              s.firstChild.setAttribute('preserveAspectRatio', 'xMidYMax meet');
              return s;
            }),
          ),
          h('div', { class: 'yg-fence' }),
        );
      c.mat.replaceChildren(yard);
      c.ask(
        n === 1
          ? `Somebody is hiding behind the fence. It is a ${call(w)}! How many ${word} does it have?`
          : `${n} ${calls(w, n)} are hiding behind the fence. How many ${word} do they have all together?`,
      );
      await c.number(all, {
        to: all + 3,
        wrong: () => `One ${call(w)} has ${F[w]} ${word}. ${n > 1 ? `And another ${F[w]}${n > 2 ? ', and so on' : ''}.` : ''}`,
      });
      yard.classList.add('open');
      await c.talk(`${all} ${word}! ${n > 1 ? `${Array(n).fill(F[w]).join(' and ')}.` : ''}`);
    },
  },
  // Somebody has a number in mind. Every guess makes it easier, so a guess is never wrong.
  think: {
    host: ['plate', 'glimmer', 'octopus', 'queen'],
    async play(c) {
      c.mat.classList.add('tall');
      const N = c.lv > 2 ? 20 : c.lv > 1 ? 10 : 6,
        n = int(1, N),
        B = list(1, N).map((q) => h('button', { type: 'button', class: 'yg-pick', 'aria-label': String(q) }, h('b', {}, String(q))));
      c.mat.replaceChildren(h('div', { class: `yg-picks p${N}` }, B));
      c.ask(`I am thinking of a number from 1 to ${N}. Guess!`);
      let k = 0;
      await new Promise((res) =>
        B.forEach(
          (b, i) =>
            (b.onclick = async () => {
              audio.wake();
              if (b.classList.contains('gone')) return;
              k++;
              const q = i + 1;
              if (q === n) {
                b.classList.add('hit');
                B.forEach((z) => (z.onclick = null));
                return res();
              }
              audio.pop();
              B.forEach((z, j) => z.classList.toggle('gone', z.classList.contains('gone') || (q < n ? j <= i : j >= i)));
              c.talk(`${q}? No, my number is ${q < n ? 'bigger' : 'smaller'}.`);
            }),
        ),
      );
      c.yes();
      await c.talk(`${n}! You got it${k < 3 ? ', and so quickly' : ''}!`);
    },
  },
  // What comes next?
  next: {
    host: ['otto', 'zaza', 'robot'],
    async play(c) {
      const [a, b, d] = mix(THINGS),
        P =
          c.lv === 1
            ? some([
                [a, b],
                [a, a, b],
              ])
            : c.lv === 2
              ? some([
                  [a, a, b],
                  [a, b, b],
                  [a, b, d],
                ])
              : some([
                  [a, a, b, d],
                  [a, b, b, a],
                  [a, b, d, b],
                ]),
        len = c.lv > 2 ? 9 : 7,
        cut = c.lv > 1 ? int(4, len - 1) : len - 1,
        L = list(0, len - 1).map((i) => P[i % P.length]),
        S = L.map((x, i) => h('span', { class: i === cut ? 'lost' : '' }, i === cut ? null : img(x)));
      c.mat.replaceChildren(h('div', { class: 'yg-line' }, S));
      c.ask(cut === len - 1 ? 'What comes next?' : 'One is missing. Which one?');
      const say = (l) => l.map((x) => call(x)).join(', ');
      await c.cards(
        mix([...new Set([a, b, d])]).map((x) => ({ pic: x, say: call(x), ok: x === L[cut] })),
        { wrong: () => `Say it with me. ${say(L.slice(0, cut))}, and then?` },
      );
      S[cut].append(img(L[cut]));
      S[cut].className = 'found';
      await c.talk(`${say(L.slice(0, cut + 1))}!`);
    },
  },
};
// The scale again, with weights: a five and a two are as heavy as seven.
async function heavy(c) {
  const W = c.lv > 2 ? [8, 5, 4, 3, 2, 1] : [5, 4, 3, 2, 1],
    pick = mix(W).slice(0, c.lv > 2 ? 3 : 2),
    n = pick.reduce((a, b) => a + b, 0),
    wt = (v) =>
      h('button', { type: 'button', class: 'yg-weight', style: `--s:${0.7 + v * 0.05}`, 'aria-label': String(v) }, h('b', {}, String(v))),
    who = some(['pig', 'cat', 'elephant', 'dino', 'baby']),
    L = h('div', { class: 'yg-pile pan big' }, img(who), h('b', { class: 'yg-label' }, String(n))),
    R = pile([], 'pan'),
    beam = h('div', { class: 'yg-beam' }, h('div', { class: 'yg-arm' }, L), h('div', { class: 'yg-arm' }, R)),
    box = pile(W.map(wt), 'box'),
    sum = () => [...R.children].reduce((a, b) => a + +b.getAttribute('aria-label'), 0),
    tilt = () => {
      const d = sum() - n;
      beam.style.setProperty('--t', `${Math.max(-13, Math.min(13, d * 2.5))}deg`);
      return d;
    };
  c.mat.replaceChildren(h('div', { class: 'yg-scale' }, beam, h('i')), box);
  tilt();
  c.ask(`The ${call(who)} weighs ${n}. Which weights make ${n}?`);
  await new Promise((res) => {
    let wait = 0;
    [...box.children].forEach(
      (b) =>
        (b.onclick = () => {
          audio.wake();
          audio.pluck();
          (b.parentNode === box ? R : box).append(b);
          clearTimeout(wait);
          const d = tilt();
          tell(b.getAttribute('aria-label'));
          if (!d) wait = setTimeout(res, 900);
          else if (d > 0) wait = setTimeout(() => c.talk(`That is ${sum()}. Too heavy! Take one off.`), 1300);
        }),
    );
  });
  c.yes();
  await c.talk(`${[...R.children].map((b) => b.getAttribute('aria-label')).join(' and ')} make ${n}!`);
}
const ORDER = [
  [
    'give',
    'plus',
    'minus',
    'bus',
    'hop',
    'share',
    'feed',
    'scale',
    'peek',
    'pop',
    'train',
    'pay',
    'ten',
    'more',
    'hear',
    'think',
    'next',
    'birthday',
    'hide',
    'legs',
  ],
  [
    'give',
    'plus',
    'minus',
    'bus',
    'hop',
    'share',
    'feed',
    'scale',
    'peek',
    'pop',
    'train',
    'pay',
    'ten',
    'more',
    'think',
    'next',
    'birthday',
    'hide',
    'legs',
  ],
];
export const start = () =>
  youngGame({
    key: 'math',
    title: ['Counting'],
    line: "Let's count!",
    face: ['otto', 'pig', 'queen', 'dino', 'racer', 'bertha'],
    kinds: KINDS,
    order: (lv) => ORDER[lv === 1 ? 0 : 1],
    before: ({ prog, keep }) => {
      if (!prog.deep) {
        prog.deep = 1;
        if (prog.n > 9) prog.lv = Math.max(2, prog.lv);
        keep();
      }
    },
    bg: '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="yb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8e6e2"/><stop offset="1" stop-color="#ffeec9"/></linearGradient></defs><rect width="1600" height="900" fill="url(#yb)"/><circle cx="1010" cy="250" r="90" fill="#fff6d8"/><path d="M0 690 Q240 600 520 680 T1080 660 T1600 670 V900 H0Z" fill="#f3cfa0"/><path d="M0 770 Q300 720 620 775 T1240 760 T1600 780 V900 H0Z" fill="#e8b787"/></svg>',
  });
start();
