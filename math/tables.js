// Three kinds of puzzle for the times tables. None of them is "what is 7 × 8?" over and over: she needs the answers in order to get somewhere.
import { h, btn } from '../js/ui.js';
import { creature } from '../js/creatures.js';
import * as audio from '../js/audio.js';
const range = (n) => Array.from({ length: n }, (_, i) => i);

/* ---------- stones: cross the pool, treading only on numbers from one times table ---------- */
export const W = 6,
  H = 5;
const near = (i) => {
  const x = i % W,
    y = Math.floor(i / W);
  return [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, y > 0 ? i - W : -1, y < H - 1 ? i + W : -1].filter((j) => j >= 0);
};
const safe = (d, v) => v % d.k === 0 && !(d.not && v % d.not === 0);
// from: the numbers go up to 12 × k. A true path wanders across, and there are a few dead ends that look just as good.
export function pool(r, k, not = 0, more = {}) {
  const good = range(12)
      .map((i) => (i + 1) * k)
      .filter((v) => !(not && v % not === 0)),
    top = 12 * k,
    badOnes = range(top)
      .map((i) => i + 1)
      .filter((v) => !(v % k === 0 && !(not && v % not === 0)) && v > k / 2);
  for (let t = 0; t < 400; t++) {
    let i = r.int(0, H - 1) * W;
    const path = [i],
      used = new Set(path);
    while (i % W < W - 1 && path.length < 16) {
      const o = near(i).filter((j) => !used.has(j) && near(j).filter((q) => used.has(q)).length === 1);
      if (!o.length) break;
      i = r.pick(o);
      path.push(i);
      used.add(i);
    }
    if (i % W < W - 1 || path.length < 8) continue;
    const on = new Set(path);
    for (const j of r.mix(range(W * H))) {
      if (on.size >= path.length + 5) break;
      if (!on.has(j) && near(j).filter((q) => on.has(q)).length <= 1 && j % W < W - 1) on.add(j);
    }
    // Wrong numbers sit close to right ones, so that guessing does not work.
    const close = badOnes.filter((v) => [1, 2].includes(Math.min(v % k, k - (v % k)))),
      cells = range(W * H).map((j) =>
        on.has(j)
          ? r.pick(good)
          : r.pick(not && r.int(0, 1) ? badOnes.filter((v) => v % k === 0).concat(close) : close.length ? close : badOnes),
      );
    const d = { k, not, cells, ...more };
    if (stones.solve(d)?.length >= 8) return d;
  }
  return null;
}
export const stones = {
  solve(d) {
    let q = range(H)
      .map((y) => y * W)
      .filter((i) => safe(d, d.cells[i]))
      .map((i) => [i]);
    const seen = new Set(q.map((p) => p[0]));
    while (q.length) {
      const nq = [];
      for (const p of q) {
        const i = p.at(-1);
        if (i % W === W - 1) return p;
        for (const j of near(i))
          if (!seen.has(j) && safe(d, d.cells[j])) {
            seen.add(j);
            nq.push([...p, j]);
          }
      }
      q = nq;
    }
    return null;
  },
  mount(host, d, ctx) {
    let path = [],
      busy = false;
    const at = () => path.at(-1),
      who = h('i', { class: 'walker' }, creature('biscuit'));
    const cells = d.cells.map((v, i) =>
        h('button', { class: 'stone', type: 'button', 'data-i': i, onclick: () => step(i) }, h('b', {}, String(v))),
      ),
      grid = h('div', { class: 'pond' }, h('span', { class: 'bank' }), h('div', { class: 'stones' }, cells), h('span', { class: 'bank' }));
    const draw = () => {
      cells.forEach((c, i) => {
        c.classList.toggle('trod', path.includes(i));
        c.classList.toggle('next', path.length ? near(at()).includes(i) && !path.includes(i) : i % W === 0);
      });
      if (path.length) cells[at()].append(who);
      else grid.firstChild.append(who);
    };
    const step = (i) => {
      if (busy) return;
      ctx.clear();
      if (path.length > 1 && i === path.at(-2)) {
        path.pop();
        audio.pop();
        return draw();
      }
      if (path.length ? !near(at()).includes(i) || path.includes(i) : i % W !== 0)
        return ctx.oops(
          path.length ? 'That stone is too far away.' : 'Start with a stone on the left side.',
          path.length ? 'You can go left, right, up, or down.' : '',
        );
      const v = d.cells[i];
      if (!safe(d, v)) {
        busy = true;
        cells[i].classList.add('sunk');
        cells[i].append(who);
        setTimeout(() => {
          cells[i].classList.remove('sunk');
          path = [];
          busy = false;
          draw();
        }, 900);
        const lo = Math.floor(v / d.k) * d.k;
        return ctx.oops(
          `Splosh! ${v} sank.`,
          v % d.k === 0
            ? `${v} is in the ${d.k} times table. But it is in the ${d.not} times table too, and those ones are slippery.`
            : `${lo ? `${lo / d.k} × ${d.k} is ${lo}, and ` : ''}${lo / d.k + 1} × ${d.k} is ${lo + d.k}. There is no ${v}.`,
          'float',
        );
      }
      path.push(i);
      audio.pluck();
      draw();
      if (i % W === W - 1) {
        busy = true;
        setTimeout(() => {
          grid.lastChild.append(who);
          ctx.won();
        }, 350);
      }
    };
    host.append(grid);
    draw();
    return {
      reset: () => {
        path = [];
        busy = false;
        ctx.clear();
        draw();
      },
      reveal: (say) =>
        say(
          h(
            'p',
            {},
            `The ${d.k} times table goes ${range(12)
              .map((i) => (i + 1) * d.k)
              .filter((v) => !(d.not && v % d.not === 0))
              .join(', ')}. Find one of those on the left side, and look for another one next to it.`,
          ),
        ),
    };
  },
  auto: (d) => stones.solve(d).map((i) => ['click', `.stone[data-i="${i}"]`]),
};

/* ---------- pairs: two cards for every jar gremlin ---------- */
// Which cards for whom. Plenty of pairs look fine, and then leave somebody with nothing.
function assign(cards, foes, used = [], f = 0) {
  if (f === foes.length) return [];
  for (let i = 0; i < cards.length; i++)
    for (let j = i + 1; j < cards.length; j++)
      if (!used.includes(i) && !used.includes(j) && cards[i] * cards[j] === foes[f]) {
        const rest = assign(cards, foes, [...used, i, j], f + 1);
        if (rest) return [[i, j, f], ...rest];
      }
  return null;
}
export function gremlins(r, count, lo, hi, spare = 0) {
  let best = null;
  for (let t = 0; t < 300; t++) {
    const ps = range(count).map(() => [r.int(lo, hi), r.int(lo, hi)]),
      foes = ps.map(([a, b]) => a * b);
    if (new Set(foes).size < count || ps.some(([a, b]) => a === b && a < 4)) continue;
    const cards = r.mix([...ps.flat(), ...range(spare).map(() => r.int(lo, hi))]),
      all = assign(cards, foes);
    if (!all) continue;
    let trap = 0;
    for (let f = 0; f < count; f++)
      for (let i = 0; i < cards.length; i++)
        for (let j = i + 1; j < cards.length; j++)
          if (
            cards[i] * cards[j] === foes[f] &&
            !assign(
              cards,
              foes.filter((_, q) => q !== f),
              [i, j],
            )
          )
            trap++;
    const d = { cards, foes };
    best ||= d;
    if (trap) return d;
  }
  return best;
}
const FACE = ['#8fd36b', '#ffb84d', '#8fb8ff', '#ff9db8', '#c9a6ff'];
const imp = (i) =>
  `<svg viewBox="0 0 100 92"><path d="M20 26 L12 4 L36 16 M80 26 L88 4 L64 16" fill="${FACE[i % 5]}" stroke="#3b3152" stroke-width="5" stroke-linejoin="round"/><path d="M10 54 C10 20 34 12 50 12 C66 12 90 20 90 54 C90 80 74 88 50 88 C26 88 10 80 10 54Z" fill="${FACE[i % 5]}" stroke="#3b3152" stroke-width="5"/><circle cx="35" cy="36" r="8" fill="#fff"/><circle cx="65" cy="36" r="8" fill="#fff"/><circle cx="37" cy="38" r="4.500" fill="#2a1838"/><circle cx="63" cy="38" r="4.500" fill="#2a1838"/><path d="M24 24 L42 29 M76 24 L58 29" stroke="#2a1838" stroke-width="5" stroke-linecap="round"/></svg>`;
export const pairs = {
  solve: (d) => assign(d.cards, d.foes),
  mount(host, d, ctx) {
    let hand = [],
      caught = d.foes.map(() => null);
    const used = () => caught.filter(Boolean).flat(),
      foes = h('div', { class: 'imps' }),
      cards = h('div', { class: 'deal' }),
      sum = h('div', { class: 'readout' });
    const give = (f) => {
      ctx.clear();
      if (caught[f]) {
        caught[f] = null;
        audio.pop();
        return draw();
      }
      if (hand.length < 2) return ctx.oops('Pick two cards first, and then a gremlin.');
      const [a, b] = hand.map((i) => d.cards[i]);
      if (a * b !== d.foes[f]) {
        hand = [];
        draw();
        return ctx.oops(
          `${a} × ${b} is ${a * b}. This one wants ${d.foes[f]}, and sticks out its tongue.`,
          'Which two numbers multiply to make it?',
          'spin',
        );
      }
      caught[f] = hand;
      hand = [];
      audio.done();
      draw();
      if (caught.every(Boolean)) return setTimeout(ctx.won, 450);
      if (
        !assign(
          d.cards,
          d.foes.filter((_, q) => !caught[q]),
          used(),
        )
      )
        ctx.oops(
          'In it goes! But now there are no cards left that will work for somebody.',
          'Tap a gremlin in a jar to let it out again, and try it with different cards.',
          'good',
        );
    };
    const draw = () => {
      foes.replaceChildren(
        ...d.foes.map((v, f) =>
          h(
            'button',
            {
              class: 'imp' + (caught[f] ? ' jarred' : ''),
              type: 'button',
              'data-f': f,
              onclick: () => give(f),
              'aria-label': caught[f] ? `${v}, in a jar` : `A gremlin that wants ${v}`,
            },
            h('i', { html: imp(f) }),
            h('b', {}, String(v)),
            caught[f] ? h('small', {}, caught[f].map((i) => d.cards[i]).join(' × ')) : null,
          ),
        ),
      );
      const gone = used();
      cards.replaceChildren(
        ...d.cards.map((v, i) => {
          const b = h(
            'button',
            {
              class: 'tcard',
              type: 'button',
              'data-i': i,
              'aria-pressed': String(hand.includes(i)),
              onclick: () => {
                ctx.clear();
                hand = hand.includes(i) ? hand.filter((x) => x !== i) : [...hand.slice(-1), i];
                audio.pluck();
                draw();
              },
            },
            String(v),
          );
          b.disabled = gone.includes(i);
          return b;
        }),
      );
      sum.textContent = hand.length ? `${d.cards[hand[0]]} × ${hand.length > 1 ? d.cards[hand[1]] : '?'}` : ' ';
    };
    host.append(foes, sum, cards);
    draw();
    return {
      reset: () => {
        hand = [];
        caught = d.foes.map(() => null);
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        const all = pairs.solve(d),
          v = d.foes
            .map((x, f) => {
              const c = [];
              for (let i = 0; i < d.cards.length; i++)
                for (let j = i + 1; j < d.cards.length; j++) if (d.cards[i] * d.cards[j] === x) c.push(`${d.cards[i]} × ${d.cards[j]}`);
              return [f, [...new Set(c)]];
            })
            .sort((a, b) => a[1].length - b[1].length)[0],
          one = all.find((q) => q[2] === v[0]);
        say(
          h(
            'p',
            {},
            `Start with the one that has the fewest ways. ${d.foes[v[0]]} can be ${v[1].join(' or ')}. ${v[1].length > 1 ? `Here, ${d.cards[one[0]]} × ${d.cards[one[1]]} works out best.` : 'So those cards have to go there.'}`,
          ),
        );
      },
    };
  },
  auto: (d) =>
    pairs.solve(d).flatMap(([a, b, f]) => [
      ['click', `.tcard[data-i="${a}"]`],
      ['click', `.tcard[data-i="${b}"]`],
      ['click', `.imp[data-f="${f}"]`],
    ]),
};

/* ---------- split: too big to know by heart, so cut it in two ---------- */
export const split = {
  // rows × across. Any cut will do. The clever ones make it easy.
  solve(d) {
    const c = d.across > 10 ? 10 : d.across > 5 ? 5 : 2;
    return [c, d.rows * c, d.rows * (d.across - c), d.rows * d.across];
  },
  mount(host, d, ctx) {
    let cut = 0;
    const cols = range(d.across).map((c) =>
        h(
          'span',
          { class: 'jcol' },
          range(d.rows).map(() => h('i')),
        ),
      ),
      snips = range(d.across - 1).map((c) =>
        h('button', {
          class: 'snip1',
          type: 'button',
          'data-c': c + 1,
          'aria-label': `Cut after ${c + 1}`,
          onclick: () => {
            cut = c + 1;
            [a, b, t].forEach((n) => {
              n.value = '';
            });
            ctx.clear();
            audio.pop();
            draw();
          },
        }),
      ),
      field = (cls, label) =>
        h('input', { type: 'text', inputmode: 'numeric', class: `cell ${cls}`, 'aria-label': label, autocomplete: 'off' }),
      a = field('sp1', 'the first piece'),
      b = field('sp2', 'the second piece'),
      t = field('sp3', 'all of it'),
      form = h('div', { class: 'sums' });
    const shelf = h(
        'div',
        { class: 'jars1', style: `--rows:${d.rows}` },
        cols.flatMap((c, i) => (i ? [snips[i - 1], c] : [c])),
      ),
      draw = () => {
        cols.forEach((c, i) => {
          c.classList.toggle('left1', !!cut && i < cut);
          c.classList.toggle('right1', !!cut && i >= cut);
        });
        snips.forEach((s, i) => s.classList.toggle('here', i + 1 === cut));
        form.replaceChildren(
          ...(cut
            ? [
                h('label', {}, `${d.rows} × ${cut} = `, a),
                h('label', {}, `${d.rows} × ${d.across - cut} = `, b),
                h('label', { class: 'all1' }, `${d.rows} × ${d.across} = `, t),
              ]
            : [h('p', { class: 'lab' }, 'Tap between two columns to cut the shelf there.')]),
        );
      };
    const check = () => {
      if (!cut) return ctx.oops('Cut the shelf in two first.', 'Where would the pieces be easy? Fives and tens are friendly.');
      const n = [a, b, t].map((x) => (x.value.trim() === '' ? NaN : +x.value)),
        w = [d.rows * cut, d.rows * (d.across - cut), d.rows * d.across];
      const i = n.findIndex((v, k) => v !== w[k]);
      [a, b, t].forEach((x, k) => {
        x.classList.toggle('right', n[k] === w[k]);
        x.classList.toggle('wrong', n[k] !== w[k]);
      });
      if (i < 0) return ctx.won();
      ctx.oops(
        Number.isNaN(n[i])
          ? 'There is a gap left to fill in.'
          : i < 2
            ? `${d.rows} × ${i ? d.across - cut : cut} is not ${n[i]}.`
            : `The two pieces do not add up to ${n[i]}.`,
        i < 2 ? 'If that piece is hard, cut the shelf somewhere else!' : 'Add the first piece and the second piece together.',
        'spin',
      );
    };
    [a, b, t].forEach(
      (x, k, l) =>
        (x.onkeydown = (e) => {
          if (e.key === 'Enter') l[k + 1] ? l[k + 1].focus() : check();
        }),
    );
    host.append(shelf, form, h('div', { class: 'row mid' }, btn('Count them', check, 'go serve')));
    draw();
    return {
      reset: () => {
        cut = 0;
        [a, b, t].forEach((x) => {
          x.value = '';
          x.classList.remove('right', 'wrong');
        });
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        const [c, x, y, z] = split.solve(d);
        say(h('p', {}, `Cut it after ${c}. ${d.rows} × ${c} is ${x}, and ${d.rows} × ${d.across - c} is ${y}. Together that is ${z}.`));
      },
    };
  },
  auto(d) {
    const [c, x, y, z] = split.solve(d);
    return [
      ['click', `.snip1[data-c="${c}"]`],
      ['type', '.sp1', String(x)],
      ['type', '.sp2', String(y)],
      ['type', '.sp3', String(z)],
      ['click', '.serve'],
    ];
  },
};
