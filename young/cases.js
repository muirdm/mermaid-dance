// Mysteries in pictures: somebody took the cake, a string is in a tangle, something is missing. Nobody has to read, but everybody has to look closely and think.
import { youngGame, h, tell, img, mix, some, int, sleep, call, calls, audio } from './kit.js';
const LAND = [
    'pig',
    'dino',
    'baby',
    'robot',
    'elephant',
    'chicken',
    'cat',
    'dog',
    'rabbit',
    'monkey',
    'panda',
    'duck',
    'frog',
    'sheep',
    'king',
    'grandma',
    'pirate',
    'octopus',
  ],
  HAS = ['hat', 'umbrella', 'balloon', 'ball', 'flower', 'book', 'lollipop'],
  LOOT = ['cake', 'pizza', 'icecream', 'banana', 'undies', 'dentures', 'paper', 'money'];
const a = (w) => (/^[aeiou]/.test(w) ? 'an ' : 'a ') + w,
  the = (w) => (['king', 'grandma'].includes(w) && w === 'grandma' ? 'grandma' : `the ${call(w)}`),
  Cap = (t) => t[0].toUpperCase() + t.slice(1),
  thing = (x) => (/s$/.test(call(x)) && !['dress'].includes(x) ? call(x) : a(call(x)));
const suspect = (s) =>
    h(
      'span',
      { class: 'yg-sus' },
      img(s.who),
      h(
        'i',
        {},
        s.has.map((x) => img(x)),
      ),
    ),
  dark = (n) => img(n, 'yg-dark');
export const GROUPS = {
  animals: {
    of: ['cat', 'dog', 'rabbit', 'monkey', 'panda', 'duck', 'frog', 'cow', 'sheep', 'horse', 'bird', 'pig', 'elephant', 'chicken'],
    no: (w) => `${Cap(a(w))} is not an animal!`,
  },
  food: {
    of: ['cake', 'pizza', 'banana', 'bread', 'melon', 'icecream', 'chili', 'egg', 'broccoli', 'noodles', 'lollipop'],
    no: (w) => `You cannot eat ${a(w)}!`,
  },
  rides: { of: ['car', 'train', 'plane', 'rocket'], no: (w) => `You cannot ride in ${a(w)}!` },
  sky: { of: ['sun', 'moon', 'star', 'cloud', 'rainbow', 'rain'], no: (w) => `${Cap(a(w))} does not belong in the sky!` },
  clothes: { of: ['hat', 'skirt', 'sock', 'raincoat', 'undies'], no: (w) => `You cannot wear ${a(w)}!` },
  body: { of: ['hand', 'ear', 'foot', 'mouth', 'eye1'], no: (w) => `${Cap(a(w))} is not a part of you!` },
};
export const ORDERS = [
  {
    say: 'The little bird hatches, and then it grows.',
    L: [
      ['egg', 0.6],
      ['bird', 0.45],
      ['bird', 1],
    ],
  },
  {
    say: 'First clouds, then rain, and then a rainbow.',
    L: [
      ['cloud', 1],
      ['rain', 1],
      ['rainbow', 1],
    ],
  },
  {
    say: 'The balloon gets bigger and bigger. Bang!',
    L: [
      ['balloon', 0.4],
      ['balloon', 1],
      ['fireworks', 0.8],
    ],
  },
  ...['cake', 'pizza', 'bread', 'melon', 'banana'].map((f) => ({
    say: 'Munch, munch, and it is almost gone.',
    L: [
      [f, 1],
      [f, 1, 2],
      [f, 1, 3],
    ],
  })),
  {
    say: 'The tree starts small, and gets very tall.',
    L: [
      ['tree', 0.35],
      ['tree', 0.65],
      ['tree', 1],
    ],
  },
];
const bitten = ([n, k = 1, b = 0]) => h('span', { class: `yg-part b${b}`, style: `--k:${k}` }, img(n));
// Colored strings on top of each other. order: which end every string comes out at.
function tangle(n, twists, same) {
  const NS = 'http://www.w3.org/2000/svg',
    S = document.createElementNS(NS, 'svg'),
    W = 1000,
    H = 400,
    X = (i) => ((i + 0.5) * W) / n,
    rows = [Array.from({ length: n }, (_, i) => i)];
  for (let r = 0; r < twists; r++) {
    let q = rows.at(-1);
    while (q.every((v, i) => v === rows.at(-1)[i])) q = mix(rows.at(-1));
    rows.push(q);
  }
  const at = (r, s) => X(rows[r].indexOf(s)),
    step = H / twists,
    col = ['#e8608a', '#2f8fd6', '#58a83e', '#f0a020', '#8a5fc0'],
    P = rows[0].map((s) => {
      let d = `M${at(0, s)} 0`;
      for (let r = 1; r <= twists; r++)
        d += ` C${at(r - 1, s)} ${(r - 0.45) * step} ${at(r, s)} ${(r - 0.55) * step} ${at(r, s)} ${r * step}`;
      return d;
    });
  S.setAttribute('viewBox', `0 0 ${W} ${H}`);
  S.setAttribute('preserveAspectRatio', 'none');
  S.setAttribute('class', 'yg-tangle');
  S.innerHTML = P.map(
    (d, i) => `<path d="${d}" class="edge1"/><path d="${d}" data-s="${i}" style="stroke:${same ? '#8a5a36' : col[i]}"/>`,
  ).join('');
  return { S, end: rows.at(-1) };
}
export const KINDS = {
  // One clue after the other. Whoever does not fit may go home, until there is only one left.
  thief: {
    host: ['agatha', 'biscuit', 'teacher'],
    async play(c) {
      c.mat.classList.add('tall');
      const N = [3, 4, 6, 6][c.lv - 1],
        loot = some(LOOT),
        who = mix(LAND).slice(0, N),
        acc = mix(HAS).slice(0, c.lv > 2 ? 4 : 3),
        size = c.lv === 1 ? 1 : 2;
      let L, clues;
      for (;;) {
        L = who.map((w) => ({ who: w, has: mix(acc).slice(0, c.lv === 1 ? 1 : int(1, size)) }));
        const t = L[0];
        clues = [];
        let left = L;
        const facts = mix(acc.map((x) => ({ x, yes: t.has.includes(x) }))).sort((p, q) => (c.lv === 1 ? q.yes - p.yes : 0));
        for (const f of facts) {
          const go = left.filter((s) => s.has.includes(f.x) !== f.yes);
          if (go.length && left.length - go.length >= 1) {
            clues.push({ ...f, go });
            left = left.filter((s) => !go.includes(s));
          }
          if (left.length === 1) break;
        }
        if (left.length === 1 && clues.length === Math.min([1, 2, 3, 3][c.lv - 1], N - 1) && (c.lv < 3 || clues.some((q) => !q.yes))) break;
      }
      const t = L[0],
        B = new Map(
          mix(L).map((s) => [h('button', { type: 'button', class: 'yg-card yg-sus1', 'aria-label': call(s.who) }, suspect(s)), s]),
        ),
        room = h('div', { class: 'yg-lineup n' + N }, [...B.keys()]);
      c.mat.replaceChildren(room);
      await c.ask(`Somebody took the ${call(loot)}! Let's find out who it was.`);
      if (!c.live()) return false;
      for (const q of clues) {
        const line = `The thief ${q.yes ? 'has' : 'does not have'} ${a(call(q.x))}. Who ${q.yes ? 'does not have one' : 'has one'}? Send them home.`;
        c.ask(line);
        let k = q.go.length;
        await new Promise((res) =>
          B.forEach(
            (s, b) =>
              (b.onclick = () => {
                audio.wake();
                if (b.classList.contains('home1')) return;
                if (!q.go.includes(s)) {
                  c.oops();
                  return void c.talk(
                    q.yes
                      ? `Look, ${the(s.who)} has ${a(call(q.x))}. It could be ${the(s.who)}!`
                      : `${Cap(the(s.who))} has no ${call(q.x)}. It could be ${the(s.who)}!`,
                  );
                }
                b.classList.add('home1');
                audio.pop();
                const r = tell(`Not ${the(s.who)}.`);
                if (!--k) r.then(res);
              }),
          ),
        );
        if (!c.live()) return false;
      }
      const last = [...B.keys()].find((b) => B.get(b) === t);
      last.classList.add('right');
      last.append(h('span', { class: 'yg-loot' }, img(loot)));
      c.yes();
      await c.talk(
        `It was ${the(t.who)}! ${some(['Oops, says the thief. I was hungry.', 'Sorry! says the thief.', 'Case closed!', 'Well done, detective!'])}`,
      );
      await sleep(300);
    },
  },
  // Who does the shadow belong to?
  shadow: {
    host: ['moss', 'inky', 'crane'],
    async play(c) {
      const P =
          c.lv > 2
            ? mix([
                ['cat', 'dog', 'rabbit', 'panda', 'monkey', 'frog'],
                ['cow', 'sheep', 'horse', 'pig', 'elephant', 'dino'],
                ['chicken', 'duck', 'bird', 'crane'],
                ['king', 'grandma', 'pirate', 'princess', 'doctor', 'teacher'],
              ])[0]
            : [...LAND, 'car', 'train', 'tree', 'umbrella', 'plane'],
        L = mix(P).slice(0, c.lv > 1 ? 4 : 3),
        t = L[0],
        back = c.lv > 1 && Math.random() < 0.5;
      if (back) {
        c.mat.replaceChildren(h('div', { class: 'yg-show' }, img(t)));
        c.ask(`Which shadow belongs to ${the(t)}?`);
        await c.cards(
          mix(L).map((n) => ({ say: call(n), ok: n === t, n, node: dark(n) })),
          { wrong: (x) => `That is the shadow of ${the(x.n)}.` },
        );
      } else {
        const s = h('div', { class: 'yg-show' + (c.lv > 3 ? ' tipped' : '') }, dark(t));
        c.mat.replaceChildren(s);
        c.ask('Whose shadow is this?');
        await c.cards(
          mix(L).map((n) => ({ say: call(n), ok: n === t, n, pic: n })),
          { wrong: (x) => `${Cap(the(x.n))} looks different. Look at the edges.` },
        );
        s.classList.add('light');
      }
      await c.talk(`${Cap(the(t))}!`);
    },
  },
  // Follow the string.
  string: {
    host: ['goldie', 'monkey', 'baby'],
    async play(c) {
      c.mat.classList.add('tall');
      const n = [3, 3, 4, 5][c.lv - 1],
        T = tangle(n, [1, 2, 3, 4][c.lv - 1], c.lv > 1),
        who = mix(LAND).slice(0, n),
        t = int(0, n - 1),
        x = some(['balloon', 'cloud', 'fish', 'plane', 'bird']),
        top = h(
          'div',
          { class: 'yg-ends' },
          who.map((_, i) => {
            const e = img(x);
            if (i === t) e.classList.add('poke', 'mark1');
            else e.classList.add('dim1');
            return e;
          }),
        ),
        B = T.end.map((s, i) => h('button', { type: 'button', class: 'yg-holder', 'aria-label': call(who[i]) }, img(who[i])));
      c.mat.replaceChildren(h('div', { class: 'yg-tanglebox', style: `--n:${n}` }, top, T.S, h('div', { class: 'yg-ends low' }, B)));
      c.ask(`Who is holding the bright ${call(x)}? Follow the string.`);
      const lit = (s) => {
        const p = T.S.querySelector(`[data-s="${s}"]`);
        p.parentNode.append(p);
        p.classList.add('lit1');
      };
      await new Promise((res) =>
        B.forEach(
          (b, i) =>
            (b.onclick = async () => {
              audio.wake();
              if (b.classList.contains('gone')) return;
              if (T.end[i] !== t) {
                b.classList.add('gone');
                c.oops();
                return void c.talk(`Not ${the(who[i])}. Follow it slowly with your finger.`);
              }
              B.forEach((q) => (q.onclick = null));
              lit(t);
              res(i);
            }),
        ),
      ).then(async (i) => {
        c.yes();
        await c.talk(`${Cap(the(who[i]))}!`);
      });
    },
  },
  // Something has gone.
  gone: {
    host: ['pirate', 'pudding', 'polly'],
    async play(c) {
      const n = [3, 4, 6, 8][c.lv - 1],
        all = mix([...HAS, 'car', 'sock', 'fish', 'star', 'egg', 'cake', 'tree', 'moon', 'heart', 'melon', 'brush', 'robot']),
        L = all.slice(0, n),
        t = some(L),
        P = h(
          'div',
          { class: 'yg-table n' + n },
          L.map((x) => img(x)),
        );
      c.mat.replaceChildren(P);
      await c.ask('Look closely at all of these. Then tap the table.');
      if (!c.live()) return false;
      await new Promise((res) => {
        P.classList.add('poke2');
        P.onclick = () => {
          audio.wake();
          audio.pluck();
          P.onclick = null;
          res();
        };
      });
      P.classList.add('covered');
      await c.talk('Close your eyes!');
      await sleep(500);
      if (!c.live()) return false;
      const rest = L.filter((x) => x !== t);
      P.replaceChildren(...(c.lv > 2 ? mix(rest) : rest).map((x) => img(x)));
      await sleep(300);
      P.classList.remove('covered');
      c.ask('Something is gone! What was it?');
      await c.cards(
        mix([t, ...all.slice(n, n + (c.lv > 1 ? 3 : 2))]).map((x) => ({ say: call(x), ok: x === t, pic: x, x })),
        { wrong: (x) => `${Cap(thing(x.x))}? That was never there.` },
      );
      P.append(img(t, 'late1'));
      await c.talk(`${Cap(/s$/.test(call(t)) ? call(t) : 'the ' + call(t))}! There it is again.`);
    },
  },
  odd: {
    host: ['teacher', 'agatha', 'clarence'],
    async play(c) {
      const [g, o] = mix(Object.keys(GROUPS)),
        clash = (x) =>
          GROUPS[g].of.includes(x) ||
          (g === 'sky' && ['bird', 'plane', 'rocket'].includes(x)) ||
          (g === 'rides' && ['horse', 'elephant', 'cow'].includes(x)) ||
          (g === 'animals' && o === 'body') ||
          (g === 'food' && ['chicken', 'cow', 'pig', 'duck', 'sheep'].includes(x)),
        pick = mix(GROUPS[o].of).find((x) => !clash(x));
      if (!pick) return this.play(c);
      const L = mix(GROUPS[g].of).slice(0, c.lv > 1 ? 4 : 3);
      c.ask('One of these does not belong with the others. Which one?');
      await c.cards(
        mix([pick, ...L]).map((x) => ({ say: call(x), ok: x === pick, pic: x, x })),
        { wrong: (x) => `${Cap(thing(x.x))} fits with the others.` },
      );
      await c.talk(/s$/.test(call(pick)) && g !== 'clothes' ? 'That one is different!' : GROUPS[g].no(call(pick)));
    },
  },
  // Two pictures. Almost the same.
  diff: {
    host: ['gill', 'puck', 'agatha'],
    async play(c) {
      c.mat.classList.add('tall');
      const n = [4, 6, 8, 9][c.lv - 1],
        k = [1, 2, 3, 3][c.lv - 1],
        all = mix([...LAND, ...HAS, 'car', 'tree', 'sun', 'cloud', 'cake', 'star', 'fish', 'sock']),
        L = all.slice(0, n),
        W = mix(L.map((_, i) => i)).slice(0, k),
        at = L.map((_, i) => `rotate(${int(-9, 9)}deg)`),
        box = (l, live) =>
          h(
            'div',
            { class: `yg-shelf n${n}` },
            l.map((x, i) => {
              const b = h(
                live ? 'button' : 'span',
                { ...(live ? { type: 'button', 'aria-label': call(x) } : {}), class: 'yg-cell1', style: `transform:${at[i]}` },
                img(x),
              );
              return b;
            }),
          ),
        A = box(L),
        R = L.map((x, i) => (W.includes(i) ? all[n + i] : x)),
        D = box(R, true);
      c.mat.replaceChildren(h('div', { class: 'yg-duo1' }, A, D));
      c.ask(k === 1 ? 'Something is different over here! Tap it.' : `${k} things are different in the second picture. Find them!`);
      let left = k;
      await new Promise((res) =>
        [...D.children].forEach(
          (b, i) =>
            (b.onclick = () => {
              audio.wake();
              if (b.classList.contains('found1')) return;
              if (!W.includes(i)) {
                c.oops();
                return void c.talk(`${Cap(thing(R[i]))}. That is the same over there.`);
              }
              b.classList.add('found1');
              A.children[i].classList.add('found1');
              audio.done();
              const t = tell(--left ? `Yes! ${left} more.` : 'Yes!');
              if (!left) t.then(res);
            }),
        ),
      );
      c.yes();
      await c.talk('You have eyes like a detective!');
    },
  },
  // On, under, behind, next to.
  spot: {
    host: ['duncan', 'cat', 'panda'],
    async play(c) {
      c.mat.classList.add('tall');
      const w = some(['cat', 'dog', 'rabbit', 'monkey', 'frog', 'duck', 'pig']),
        o = some(['bed', 'chest', 'car']),
        P = ['on', 'under', 'next to', 'behind'],
        n = c.lv > 1 ? 4 : 3,
        L = mix(P).slice(0, n),
        t = L[0],
        B = mix(L).map((p) =>
          h(
            'button',
            { type: 'button', class: `yg-scene1 at-${p.replace(' ', '-')}`, 'aria-label': p, 'data-p': p },
            img(w, 'who1'),
            img(o, 'what1'),
          ),
        );
      c.mat.replaceChildren(h('div', { class: 'yg-scenes n' + n }, B));
      const say = (p) => `${p} the ${call(o)}`;
      c.ask(`Where is the ${call(w)} hiding? It is ${say(t)}!`);
      await new Promise((res) =>
        B.forEach(
          (b) =>
            (b.onclick = () => {
              audio.wake();
              if (b.classList.contains('gone')) return;
              if (b.dataset.p !== t) {
                b.classList.add('gone');
                c.oops();
                return void c.talk(`That one is ${say(b.dataset.p)}. We need the one ${say(t)}.`);
              }
              b.classList.add('right');
              res();
            }),
        ),
      );
      c.yes();
      await c.talk(`There you are! ${Cap(say(t))}.`);
    },
  },
  next: {
    host: ['racer', 'jelly', 'octopus'],
    async play(c) {
      const W = some([['AB'], ['AB', 'AAB', 'ABB'], ['ABC', 'AABB', 'ABAC'], ['ABCB', 'AABC', 'ABBC']][c.lv - 1]),
        T = mix(['star', 'moon', 'sock', 'fish', 'heart', 'flower', 'egg', 'ball', 'hat', 'melon', 'racer', 'balloon']),
        M = { A: T[0], B: T[1], C: T[2] },
        len = W.length * (W.length > 3 ? 1 : 2) + int(1, W.length > 3 ? 3 : W.length - 1),
        seq = Array.from({ length: len + 1 }, (_, i) => M[W[i % W.length]]),
        t = seq.at(-1),
        q = h('span', { class: 'yg-q' }, '?'),
        R = h(
          'div',
          { class: 'yg-chain' },
          seq.slice(0, -1).map((x) => img(x)),
          q,
        );
      c.mat.replaceChildren(R);
      c.ask('What comes next?', `${seq.slice(0, -1).map(call).join(', ')}. What comes next?`);
      const o = [...new Set([...Object.values(M), T[3]])].filter((x) => x !== t).slice(0, c.lv > 1 ? 3 : 2);
      await c.cards(
        mix([t, ...o]).map((x) => ({ say: call(x), ok: x === t, pic: x })),
        { wrong: () => `Say it out loud: ${seq.slice(0, -1).map(call).join(', ')}.` },
      );
      q.replaceWith(img(t, 'late1'));
      await c.talk(`${Cap(call(t))}! And so on, and so on.`);
    },
  },
  // Only a little bit of it can be seen.
  keyhole: {
    host: ['inky', 'glimmer', 'agatha'],
    async play(c) {
      const L = mix([...LAND, 'cow', 'horse', 'bird', 'car', 'train', 'tree', 'cake', 'turtle']).slice(0, c.lv > 1 ? 4 : 3),
        t = L[0],
        z = [2.2, 2.8, 3.4, 4][c.lv - 1],
        v = img(t),
        K = h('div', { class: 'yg-hole' }, v);
      let k = z;
      const zoom = () => {
        v.style.transform = `translate(${v.dataset.x}%, ${v.dataset.y}%) scale(${k})`;
      };
      v.dataset.x = String(int(-14, 14));
      v.dataset.y = String(int(-6, 34));
      zoom();
      c.mat.replaceChildren(K);
      c.ask('Look through the keyhole. Who or what is in there?');
      await c.cards(
        mix(L).map((x) => ({ say: call(x), ok: x === t, pic: x, x })),
        {
          wrong: (x) => {
            k = Math.max(1.3, k - 0.7);
            zoom();
            return `Not ${the(x.x)}. Look again!`;
          },
        },
      );
      K.classList.add('wide1');
      v.style.transform = '';
      await c.talk(`It is ${the(t)}! Peekaboo.`);
    },
  },
  // Two of them say what is true. One does not.
  fib: {
    host: ['haggle', 'king', 'teacher'],
    async play(c) {
      const n = c.lv > 1 ? 4 : 3,
        who = mix(LAND).slice(0, n),
        X = mix(HAS),
        S = who.map((w, i) => ({ who: w, has: [X[i]], says: `I have ${a(call(X[i]))}.` })),
        f = int(0, n - 1);
      if (c.lv > 2 && Math.random() < 0.6)
        S.forEach((s, i) => {
          const z = X[(i + 1) % n];
          s.says = i === f ? `I do not have ${a(call(s.has[0]))}.` : `I do not have ${a(call(z))}.`;
        });
      else S[f].says = `I have ${a(call(X[n]))}.`;
      const lines = S.map((s) => `${Cap(the(s.who))} says: ${s.says}`);
      c.ask('One of them is fibbing! Listen. Who is it?', `One of them is fibbing. ${lines.join(' ')} Who is fibbing?`);
      await c.cards(
        S.map((s, i) => ({ say: `${Cap(the(s.who))} said: ${s.says}`, ok: i === f, s, node: suspect(s) })),
        { cls: 'sus2', wrong: (x) => `${x.say} And that is true!` },
      );
      await c.talk('That is not true! Caught!');
    },
  },
  // Two of everything, face down.
  twins: {
    host: ['clarence', 'gladys', 'bertha'],
    async play(c) {
      c.mat.classList.add('tall');
      const n = [3, 4, 6, 8][c.lv - 1],
        L = mix([...LAND, ...HAS]).slice(0, n),
        D = mix([...L, ...L]).map((x) =>
          h('button', { type: 'button', class: 'yg-door2', 'aria-label': 'A door', 'data-x': x }, h('span', {}, img(x))),
        );
      c.mat.replaceChildren(h('div', { class: 'yg-doors n' + n }, D));
      c.ask('There are two of everybody. Find them behind the doors!');
      let up = [],
        k = 0;
      await new Promise((res) =>
        D.forEach(
          (b) =>
            (b.onclick = async () => {
              audio.wake();
              if (up.length > 1 || b.classList.contains('open')) return;
              b.classList.add('open');
              audio.pluck();
              tell(call(b.dataset.x));
              up.push(b);
              if (up.length < 2) return;
              const [p, q] = up;
              if (p.dataset.x === q.dataset.x) {
                up = [];
                audio.done();
                p.classList.add('got');
                q.classList.add('got');
                if (++k === n) setTimeout(res, 900);
                return;
              }
              await sleep(1100);
              p.classList.remove('open');
              q.classList.remove('open');
              up = [];
            }),
        ),
      );
      c.yes();
      await c.talk('You found them all!');
    },
  },
  // What was first?
  order: {
    host: ['norman', 'grandma', 'moss'],
    async play(c) {
      const o = some(ORDERS),
        L = o.L.map((x, i) => ({ x, i })),
        M = mix(L),
        slots = L.map(() => h('span', { class: 'yg-step' })),
        B = M.map((q) => h('button', { type: 'button', class: 'yg-card', 'aria-label': 'A picture' }, bitten(q.x)));
      if (M.every((q, i) => q.i === i)) {
        M.reverse();
        B.reverse();
      }
      c.mat.replaceChildren(h('div', { class: 'yg-steps' }, slots));
      c.row.className = 'yg-row';
      c.row.replaceChildren(...B);
      c.ask('What came first? And then? Tap them in order.');
      let k = 0;
      await new Promise((res) =>
        B.forEach(
          (b, j) =>
            (b.onclick = () => {
              audio.wake();
              if (b.classList.contains('gone')) return;
              if (M[j].i !== k) {
                c.oops();
                return void c.talk(k ? 'Not yet. Something else comes before that.' : 'Hmm, what was at the very beginning?');
              }
              slots[k].append(bitten(M[j].x));
              b.classList.add('gone');
              audio.pop();
              tell(['First', 'and then', 'and then'][k]);
              if (++k === 3) setTimeout(res, 700);
            }),
        ),
      );
      c.yes();
      await c.talk(o.say);
    },
  },
};
const ORDER = Object.keys(KINDS);
export const start = () =>
  youngGame({
    key: 'cases',
    title: ['Mysteries'],
    line: "Let's find out!",
    levels: ['Easy', 'Medium', 'Tricky', 'Very tricky'],
    face: ['agatha', 'cat', 'snip', 'pirate', 'biscuit', 'inky'],
    kinds: KINDS,
    order: () => ORDER,
    bg: '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="yc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb4e8"/><stop offset="1" stop-color="#d6ddf7"/></linearGradient></defs><rect width="1600" height="900" fill="url(#yc)"/><circle cx="1280" cy="190" r="80" fill="#fff6d8"/><path d="M0 660 H180 V560 H330 V620 H470 V520 H560 L620 460 L680 520 V640 H900 V580 H1040 V660 H1220 V540 H1370 V610 H1600 V900 H0Z" fill="#a9b6e6"/><path d="M0 770 Q300 730 620 775 T1240 760 T1600 780 V900 H0Z" fill="#7f8fd0"/></svg>',
  });
start();
