// The kinds of math puzzle. Each one: mount(host, d, ctx) draws it, solve(d) works out an answer for the tests,
// and auto(d) says how to click through it.
import { Q, q, add, sub, mul, div, cmp, eq, val, parse, str, html, pile, lcm, money, rich } from './frac.js';
import { h, btn } from '../js/ui.js';
import { stones, pairs, split } from './tables.js';
import * as audio from '../js/audio.js';
const NS = 'http://www.w3.org/2000/svg';
const svg = (vb, inner, cls = '') => {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', vb);
  s.setAttribute('class', cls);
  s.innerHTML = inner;
  return s;
};
const T = (x, y, t, size = 24, more = '') =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-family="Andika" font-weight="700" font-size="${size}" fill="#2a1838" ${more}>${t}</text>`;
const raw = (x) => (typeof x === 'string' ? parse(x) : Array.isArray(x) ? Q(x[0], x[1]) : q(x));
const any = (l, seed) => l[seed % l.length];
const tooMuch = [
    'It fizzes over. The ceiling is now asleep.',
    'Boom. Everybody in the shop has a mustache.',
    'It comes out bright green, and it is humming.',
    'The cauldron burps. It is a very long burp.',
  ],
  tooLittle = [
    'Nothing happens. The customer yawns.',
    'It is mostly water. A fish swims past in it.',
    'It goes plip.',
    'It smells of socks, and it does nothing.',
  ];

const parts = (d) =>
  ({ 2: 'halves', 3: 'thirds', 4: 'quarters', 5: 'fifths', 6: 'sixths', 8: 'eighths', 10: 'tenths', 12: 'twelfths' })[d] ||
  `${d} equal parts`;

/* ---------- pour: fill the cauldron to exactly the right mark ---------- */
const POT = { x: 60, y: 40, w: 300, h: 300 };
function potArt(max, lines) {
  const { x, y, w, h: H } = POT;
  return `<path d="M${x - 26} ${y - 6} H${x + w + 26} V${y + 18} H${x + w + 8} C${x + w + 34} ${y + 170} ${x + w - 10} ${y + H + 36} ${x + w / 2} ${y + H + 36} C${x + 10} ${y + H + 36} ${x - 34} ${y + 170} ${x - 8} ${y + 18} H${x - 26}Z" fill="#3b3152"/><rect x="${x}" y="${y}" width="${w}" height="${H}" rx="16" fill="#efe6ff"/><rect class="juice" x="${x}" y="${y + H}" width="${w}" height="0" fill="#e8548f"/>${lines}<rect x="${x}" y="${y}" width="${w}" height="${H}" rx="16" fill="none" stroke="#3b3152" stroke-width="8"/>`;
}
export const pour = {
  // Every way to reach the target, shortest first.
  solve(d) {
    const t = raw(d.target),
      cap = raw(d.max || 1),
      js = d.jugs.map(raw),
      start = d.start ? raw(d.start) : Q(0),
      want = d.pours;
    let layer = [{ v: start, path: [] }];
    const seen = new Set();
    for (let k = 0; k <= (want || 9); k++) {
      for (const s of layer) if (eq(s.v, t) && (want ? k === want : k > 0)) return s.path;
      const next = [];
      for (const s of layer)
        js.forEach((j, i) => {
          if (d.once && s.path.includes(i)) return;
          const v = d.take ? sub(s.v, j) : add(s.v, j);
          if (v.n < 0 || cmp(v, cap) > 0) return;
          const key = `${k}|${v.n}/${v.d}|${d.once ? [...s.path, i].sort() : ''}`;
          if (seen.has(key)) return;
          seen.add(key);
          next.push({ v, path: [...s.path, i] });
        });
      layer = next;
    }
    return null;
  },
  mount(host, d, ctx) {
    const t = raw(d.target),
      cap = raw(d.max || 1),
      start = d.start ? raw(d.start) : Q(0);
    let v = start,
      used = [];
    const { y, h: H, x, w } = POT,
      Y = (a) => y + H - (val(a) / val(cap)) * H;
    const marks = (den) => {
      let s = '';
      for (let i = 1; i < den * val(cap); i++)
        s += `<path d="M${x} ${Y(Q(i, den))} h${i % den === 0 || i * 2 === den ? 70 : 38}" stroke="#3b3152" stroke-width="4"/>`;
      return s;
    };
    const pot = svg('0 0 420 390', potArt(cap, `<g class="marks">${d.marks ? marks(d.marks) : ''}</g>`), 'pot'),
      juice = pot.querySelector('.juice'),
      read = h('div', { class: 'readout' }),
      draw = () => {
        juice.setAttribute('y', Y(v));
        juice.setAttribute('height', y + H - Y(v));
        read.innerHTML = `Poured ${used.length} ${used.length === 1 ? 'time' : 'times'}${d.pours ? ` of ${d.pours}` : ''}`;
        jugs.forEach((b, i) => (b.disabled = !!d.once && used.includes(i)));
      };
    const go = (i) => {
      ctx.clear();
      const j = raw(d.jugs[i]),
        nx = d.take ? sub(v, j) : add(v, j);
      if (nx.n < 0) return ctx.oops('There is not that much in there to take out.', 'Try a smaller scoop.');
      if (cmp(nx, cap) > 0) {
        v = start;
        used = [];
        draw();
        return ctx.oops(
          'Splosh! It went all over the floor.',
          'The cauldron only holds ' + str(cap) + '. It has been set back to how it was.',
          'float',
        );
      }
      v = nx;
      used.push(i);
      audio.pluck();
      draw();
    };
    const jugs = d.jugs.map((j, i) =>
      h('button', {
        class: 'jug',
        type: 'button',
        'data-i': i,
        onclick: () => go(i),
        html: `<svg viewBox="0 0 80 96"><path d="M12 8 H60 L66 84 C66 92 60 94 54 94 H18 C12 94 6 92 6 84Z" fill="#d6f3ff" stroke="#3b3152" stroke-width="5"/><rect x="11" y="${92 - 78 * Math.min(1, val(raw(j)))}" width="50" height="${78 * Math.min(1, val(raw(j)))}" fill="#ff8fb5"/><path d="M62 30 q18 2 16 20 q-2 14 -14 14" fill="none" stroke="#3b3152" stroke-width="5"/></svg><b>${html(j)}</b>`,
      }),
    );
    host.append(
      h(
        'div',
        { class: 'potrow' },
        h('div', { class: 'potbox' }, pot, read),
        h(
          'div',
          { class: 'jugs' },
          h(
            'div',
            { class: 'order' },
            d.take ? 'Leave this much ' : 'The order ',
            h('b', { class: 'big', html: d.show || html(d.target) }),
          ),
          h('p', { class: 'lab' }, d.take ? 'Scoop some out with' : 'Pour in a jug of'),
          h('div', { class: 'juglist n' + jugs.length }, jugs),
          h(
            'div',
            { class: 'row' },
            btn(
              'Serve it',
              () => {
                if (!used.length)
                  return ctx.oops(
                    d.take ? 'You have not taken any out yet.' : 'The cauldron is empty.',
                    d.take ? '' : 'Pour something in first.',
                  );
                if (!eq(v, t)) {
                  const over = cmp(v, t) > 0;
                  return ctx.oops(
                    over ? `Too much! ${any(tooMuch, v.n + v.d)}` : `Not enough! ${any(tooLittle, v.n + v.d)}`,
                    `That is ${str(v)}. The order was for ${str(t)}.`,
                    over ? 'grow' : 'shrink',
                  );
                }
                if (d.pours && used.length !== d.pours)
                  return ctx.oops(
                    `Just the right amount! But it has to be exactly ${d.pours} pours, and you used ${used.length}.`,
                    used.length > d.pours
                      ? 'Which bigger jug could do the job of two smaller ones?'
                      : 'Which jug could you swap for two smaller ones?',
                    'good',
                  );
                ctx.won();
              },
              'go serve',
            ),
          ),
        ),
      ),
    );
    draw();
    return {
      reset: () => {
        v = start;
        used = [];
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        const den = d.jugs
          .map((j) => raw(j).d)
          .concat(t.d)
          .reduce(lcm);
        pot.querySelector('.marks').innerHTML = marks(den);
        say(
          h('p', {
            html: `Cut everything into ${parts(den)}. The order is ${html([val(t) * den, den])}. ${d.jugs.map((j) => `${html(j)} is ${html([val(raw(j)) * den, den])}`).join(', ')}.`,
          }),
        );
      },
    };
  },
  auto: (d) => [...pour.solve(d).map((i) => ['click', `.jug[data-i="${i}"]`]), ['click', '.serve']],
};

/* ---------- line: put the marker in the right place ---------- */
export const line = {
  solve: (d) => raw(d.mark),
  mount(host, d, ctx) {
    const lo = d.from || 0,
      hi = d.to || 1,
      tk = d.ticks,
      W = 900,
      X = (v) => 60 + ((v - lo) / (hi - lo)) * (W - 120);
    let at = null,
      s = `<rect x="30" y="106" width="${W - 60}" height="46" rx="23" fill="#d8c7f5"/><path d="M60 129 H${W - 60}" stroke="#3b3152" stroke-width="7" stroke-linecap="round"/>`;
    for (let i = lo * tk; i <= hi * tk; i++) {
      const big = i % tk === 0,
        lab = (d.labels || {})[i];
      s += `<path d="M${X(i / tk)} ${big ? 92 : 108} V${big ? 166 : 150}" stroke="#3b3152" stroke-width="${big ? 7 : 4}"/>${big ? T(X(i / tk), 204, i / tk, 34) : lab ? T(X(i / tk), 200, lab, 27) : ''}`;
    }
    const pic = svg(
        `0 0 ${W} 220`,
        s +
          '<g class="pin" style="display:none"><path d="M0 0 L-24 -40 A28 28 0 1 1 24 -40Z" fill="#e8548f" stroke="#fff" stroke-width="5"/><circle cx="0" cy="-54" r="11" fill="#fff"/></g>',
        'nline',
      ),
      pin = pic.querySelector('.pin');
    const put = (i) => {
      at = Math.max(lo * tk, Math.min(hi * tk, i));
      pin.style.display = '';
      pin.setAttribute('transform', `translate(${X(at / tk)} 104)`);
      ctx.clear();
      audio.pluck();
    };
    for (let i = lo * tk; i <= hi * tk; i++) {
      const z = document.createElementNS(NS, 'rect');
      z.setAttribute('x', X(i / tk) - (W - 120) / (hi - lo) / tk / 2);
      z.setAttribute('y', 40);
      z.setAttribute('width', (W - 120) / (hi - lo) / tk);
      z.setAttribute('height', 150);
      z.setAttribute('fill', 'transparent');
      z.setAttribute('class', 'hit');
      z.dataset.i = i;
      z.style.cursor = 'pointer';
      z.addEventListener('click', () => put(i));
      pic.append(z);
    }
    pic.tabIndex = 0;
    pic.setAttribute('role', 'slider');
    pic.setAttribute('aria-label', 'Number line. Use the arrow keys.');
    pic.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        put((at ?? lo * tk) + (e.key === 'ArrowRight' ? 1 : -1));
      }
      if (e.key === 'Enter') check();
    });
    const check = () => {
      if (at === null) return ctx.oops('Put the marker on the line first.', 'Click where you think it goes.');
      const v = Q(at, tk),
        t = raw(d.mark);
      if (eq(v, t)) return ctx.won();
      ctx.oops(
        cmp(v, t) > 0 ? `Too far along! ${any(tooMuch, at)}` : `Not far enough! ${any(tooLittle, at)}`,
        d.decimal ? `Your marker is at ${val(v)}.` : `Your marker is at ${str(v)}. There are ${tk} spaces between 0 and 1.`,
        cmp(v, t) > 0 ? 'float' : 'sleep',
      );
    };
    ctx.job(h('p', { html: d.show || `Put the marker at ${html(d.mark)}` }));
    host.append(pic, h('div', { class: 'row mid' }, btn('Set the strength', check, 'go serve')));
    return {
      reset: () => {
        at = null;
        pin.style.display = 'none';
        ctx.clear();
      },
      reveal: (say) =>
        say(
          h('p', {
            html: d.decimal
              ? `Each space is ${1 / tk}. That makes ${val(raw(d.mark))} exactly ${Math.round(val(raw(d.mark)) * tk)} spaces from 0.`
              : `Each space is ${html([1, tk])}. So ${html(d.mark)} is ${val(raw(d.mark)) * tk} spaces from 0.`,
          }),
        ),
    };
  },
  auto: (d) => [
    ['click', `.hit[data-i="${val(raw(d.mark)) * d.ticks}"]`],
    ['click', '.serve'],
  ],
};

/* ---------- order: weakest to strongest ---------- */
export const order = {
  solve: (d) => d.items.map((x, i) => i).sort((a, b) => cmp(raw(d.items[a]), raw(d.items[b]))),
  mount(host, d, ctx) {
    let got = [];
    const n = d.items.length,
      lab = (x) => (d.decimal ? (typeof x === 'number' ? String(x) : x) : html(x)),
      shelf = h('div', { class: 'shelf' }),
      rack = h('div', { class: 'rack' });
    const bottle = (i, on) =>
      h('button', {
        class: 'bottle',
        type: 'button',
        'data-i': i,
        onclick: on,
        html: `<svg viewBox="0 0 70 96"><path d="M24 6 H46 V28 L62 60 V84 C62 92 56 94 50 94 H20 C14 94 8 92 8 84 V60 L24 28Z" fill="${['#ff8fab', '#ffd45e', '#7fe0c3', '#8fd3ff', '#c9a6ff', '#ff9d7a'][i % 6]}" stroke="#3b3152" stroke-width="5"/></svg><b>${lab(d.items[i])}</b>`,
      });
    const draw = () => {
      rack.replaceChildren(
        ...d.items.map((_, i) =>
          got.includes(i)
            ? h('span', { class: 'bottle gap' })
            : bottle(i, () => {
                got.push(i);
                audio.pluck();
                ctx.clear();
                draw();
              }),
        ),
      );
      shelf.replaceChildren(
        h('span', { class: 'end' }, d.ends?.[0] || 'Weakest'),
        ...Array.from({ length: n }, (_, k) =>
          got[k] !== undefined
            ? bottle(got[k], () => {
                got.splice(k, 1);
                ctx.clear();
                draw();
              })
            : h('span', { class: 'bottle slot' }),
        ),
        h('span', { class: 'end' }, d.ends?.[1] || 'Strongest'),
      );
      if (!got.length) {
        host.style.removeProperty('--bw');
        const all = [...rack.children].map((b) => b.getBoundingClientRect()),
          z = Math.max(...all.map((r) => r.height));
        if (z) {
          host.style.setProperty('--bw', `${Math.ceil(Math.max(...all.map((r) => r.width)))}px`);
          host.style.setProperty('--bh', `${Math.ceil(z)}px`);
        }
      }
    };
    host.append(
      h('p', { class: 'lab' }, 'Click the bottles in order. Click one on the shelf to take it back.'),
      rack,
      shelf,
      h(
        'div',
        { class: 'row mid' },
        btn(
          'Lock the shelf',
          () => {
            if (got.length < n) return ctx.oops('There are still gaps on the shelf.');
            for (let k = 1; k < n; k++) {
              const a = raw(d.items[got[k - 1]]),
                b = raw(d.items[got[k]]);
              if (cmp(a, b) > 0)
                return ctx.oops(
                  `Clink. ${typeof d.items[got[k - 1]] === 'string' ? d.items[got[k - 1]] : str(a)} is bigger than ${typeof d.items[got[k]] === 'string' ? d.items[got[k]] : str(b)}, but it comes first.`,
                  d.tip || 'Picture how full each one would be.',
                  'stripe',
                );
            }
            ctx.won();
          },
          'go serve',
        ),
      ),
    );
    draw();
    return {
      reset: () => {
        got = [];
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        if (d.mixed)
          return say(
            h('p', {
              html:
                'Write them all as decimals. ' +
                d.items
                  .map((x) => (/\//.test(x) ? `${html(x)} is ${val(raw(x)).toFixed(2)}` : `${x} is ${Number(x).toFixed(2)}`))
                  .join(', ') +
                '.',
            }),
          );
        if (d.decimal)
          return say(
            h(
              'p',
              {},
              'Give them all the same number of places. ' + d.items.map((x) => `${x} is ${Number(x).toFixed(2)}`).join(', ') + '.',
            ),
          );
        const den = d.items.map((x) => raw(x).d).reduce(lcm);
        say(
          h('p', {
            html: `Cut them all into ${parts(den)}: ${d.items.map((x) => `${html(x)} is ${html([val(raw(x)) * den, den])}`).join(', ')}.`,
          }),
        );
      },
    };
  },
  auto: (d) => [...order.solve(d).map((i) => ['click', `.rack .bottle[data-i="${i}"]`]), ['click', '.serve']],
};

/* ---------- scale: keep it balanced to find the mystery weight ---------- */
export const scale = {
  solve: (d) => (d.r - d.l) / (d.a - (d.b || 0)),
  // a boxes + l pebbles balance b boxes + r pebbles
  mount(host, d, ctx) {
    let a = d.a,
      l = d.l,
      b = d.b || 0,
      r = d.r;
    const X = scale.solve(d),
      log = h('ol', { class: 'eqlog' }),
      pic = h('div', { class: 'balance' }),
      side = (k, x, p) =>
        `${k ? `<div class="boxes">${'<span class="mbx">?</span>'.repeat(k)}</div>` : ''}${p ? `<div class="pebs">${p <= 30 ? '<i></i>'.repeat(p) : `<b class="sack">${p}</b>`}</div>` : ''}${!k && !p ? '<em>nothing</em>' : ''}<small>${eqs(k, p)}</small>`;
    const eqs = (k, p) => [k ? (k === 1 ? 'x' : `${k}x`) : '', p || !k ? String(p) : ''].filter(Boolean).join(' + '),
      eqn = () => `${eqs(a, l)} = ${eqs(b, r)}`;
    const put = () => log.append(h('li', {}, eqn())),
      draw = () => {
        pic.innerHTML = `<div class="pan">${side(a, 'l', l)}</div><div class="pan">${side(b, 'r', r)}</div>`;
      };
    const how = h('input', { type: 'text', inputmode: 'numeric', value: '1', class: 'nudge', 'aria-label': 'How many pebbles' }),
      ans = h('input', { type: 'text', inputmode: 'numeric', class: 'ans', 'aria-label': 'What is in one box?' });
    const step = (f) => {
      ctx.clear();
      if (f()) {
        audio.pluck();
        draw();
        put();
      }
    };
    const pebbles = () =>
      step(() => {
        const k = +how.value;
        if (!Number.isInteger(k) || k < 1) {
          ctx.oops('How many pebbles? Type a whole number.');
          return false;
        }
        if (k > l || k > r) {
          ctx.oops(
            `There are not ${k} pebbles on both sides.`,
            `The left has ${l} and the right has ${r}. Whatever you do, do it to both.`,
          );
          return false;
        }
        l -= k;
        r -= k;
        return true;
      });
    const box = () =>
      step(() => {
        if (!a || !b) {
          ctx.oops('There is no mystery box on both sides to take off.');
          return false;
        }
        a--;
        b--;
        return true;
      });
    const split = () =>
      step(() => {
        if (l || b) {
          ctx.oops('It is too soon to share it out.', 'First get the mystery boxes alone on one side.');
          return false;
        }
        if (a < 2) {
          ctx.oops('There is only one box left. You are done! What is in it?');
          return false;
        }
        r /= a;
        a = 1;
        return true;
      });
    const check = () => {
      const v = parse(ans.value);
      if (!v) return ctx.oops('What does one box weigh? Type a number.');
      if (v.d === 1 && v.n === X) return ctx.won();
      const L = d.a * val(v) + d.l,
        R = (d.b || 0) * val(v) + d.r;
      ctx.oops(
        `Clonk. If a box weighs ${str(v)}, the left side is ${L} and the right side is ${R}.`,
        L > R ? 'The left side crashes down. Try something lighter.' : 'The right side crashes down. Try something heavier.',
        'spin',
      );
    };
    ans.onkeydown = (e) => {
      if (e.key === 'Enter') check();
    };
    host.append(
      pic,
      h(
        'div',
        { class: 'moves' },
        h(
          'div',
          { class: 'row' },
          h('span', {}, 'Take'),
          how,
          btn('pebbles off both sides', pebbles, 'pill peb'),
          d.b ? btn('Take a box off both sides', box, 'pill bx') : null,
          d.a - (d.b || 0) > 1 ? btn('Share it out equally between the boxes', split, 'pill sp') : null,
        ),
        log,
      ),
      h('div', { class: 'row mid' }, h('b', { class: 'big' }, 'x = '), ans, btn('Weigh it', check, 'go serve')),
    );
    draw();
    put();
    return {
      reset: () => {
        a = d.a;
        l = d.l;
        b = d.b || 0;
        r = d.r;
        log.replaceChildren();
        draw();
        put();
        ctx.clear();
        ans.value = '';
      },
      reveal: (say) => {
        const st = [];
        if (d.l) st.push(`take ${d.l} off both sides`);
        if (d.b) st.push(`take ${d.b === 1 ? 'a box' : d.b + ' boxes'} off both sides`);
        const k = d.a - (d.b || 0);
        if (k > 1) st.push(`share what is left between ${k} boxes`);
        say(h('p', {}, `To get one box alone: ${st.join(', then ')}. What is left on the other side?`));
      },
    };
  },
  auto(d) {
    const o = [];
    const c = Math.min(d.l, d.r);
    if (c) o.push(['type', '.nudge', String(c)], ['click', '.peb']);
    for (let i = 0; i < (d.b || 0); i++) o.push(['click', '.bx']);
    if (d.a - (d.b || 0) > 1) o.push(['click', '.sp']);
    return [...o, ['type', '.ans', String(scale.solve(d))], ['click', '.serve']];
  },
};

/* ---------- table: make the recipe bigger or smaller ---------- */
export const table = {
  solve: (d) => d.rows.map((r) => mul(raw(r.v), div(q(d.to), q(d.from)))),
  mount(host, d, ctx) {
    const want = table.solve(d),
      ins = d.rows.map((r, i) => h('input', { type: 'text', class: 'cell', 'data-i': i, 'aria-label': `${r.name} for ${d.to}` })),
      check = () => {
        let bad = -1;
        ins.forEach((n, i) => {
          const v = parse(n.value),
            ok = v && eq(v, want[i]);
          n.classList.toggle('right', !!ok);
          n.classList.toggle('wrong', !ok);
          if (!ok && bad < 0) bad = i;
        });
        if (bad < 0) return ctx.won();
        const v = parse(ins[bad].value);
        ctx.oops(
          !v
            ? `How much ${d.rows[bad].name}?`
            : `${d.rows[bad].name}: ${str(v)} is ${cmp(v, want[bad]) > 0 ? 'too much. ' + any(tooMuch, bad + v.n) : 'not enough. ' + any(tooLittle, bad + v.n)}`,
          `${d.to > d.from ? `How many times bigger is ${d.to} than ${d.from}?` : `What do you divide ${d.from} by to get ${d.to}?`} Do the same thing to every line.`,
          v && cmp(v, want[bad]) > 0 ? 'green' : 'sleep',
        );
      };
    ins.forEach(
      (n, i) =>
        (n.onkeydown = (e) => {
          if (e.key === 'Enter') ins[i + 1] ? ins[i + 1].focus() : check();
        }),
    );
    host.append(
      h(
        'table',
        { class: 'recipe' },
        h('tr', {}, h('th', {}, d.name || 'Recipe'), h('th', {}, `For ${d.from}`), h('th', {}, `For ${d.to}`)),
        ...d.rows.map((r, i) =>
          h('tr', {}, h('td', {}, r.name), h('td', { html: `${html(r.v)} ${r.unit || ''}` }), h('td', {}, ins[i], ` ${r.unit || ''}`)),
        ),
      ),
      h('p', { class: 'lab' }, 'You can type fractions like 1/2 or 1 1/2.'),
      h('div', { class: 'row mid' }, btn('Brew it', check, 'go serve')),
    );
    if (matchMedia('(pointer: fine)').matches) ins[0].focus({ preventScroll: true });
    return {
      reset: () => {
        ins.forEach((n) => {
          n.value = '';
          n.classList.remove('right', 'wrong');
        });
        ctx.clear();
      },
      reveal: (say) => {
        const k = div(q(d.to), q(d.from));
        say(
          h('p', {
            html: `${d.to} is ${html(k)} times ${d.from}. So ${d.rows[0].name} goes from ${html(d.rows[0].v)} to ${html(want[0])}. Now do the rest the same way.`,
          }),
        );
      },
    };
  },
  auto: (d) => [...table.solve(d).map((v, i) => ['type', `.cell[data-i="${i}"]`, str(v)]), ['click', '.serve']],
};

/* ---------- coins ---------- */
const COINS = [100, 25, 10, 5, 1];
export const coins = {
  solve(d) {
    let t = d.total;
    const o = [];
    for (const c of COINS)
      while (t >= c) {
        o.push(c);
        t -= c;
      }
    return o;
  },
  mount(host, d, ctx) {
    let got = [];
    const sum = () => got.reduce((a, b) => a + b, 0),
      tray = h('div', { class: 'tray' }),
      tot = h('div', { class: 'readout' }),
      coin = (c, on) =>
        h(
          'button',
          { class: `coin c${c}`, type: 'button', 'data-c': c, onclick: on, 'aria-label': c === 100 ? 'one dollar' : `${c} cents` },
          c === 100 ? '$1' : `${c}\u00a2`,
        );
    const draw = () => {
      tray.replaceChildren(
        ...got.map((c, i) =>
          coin(c, () => {
            got.splice(i, 1);
            draw();
          }),
        ),
      );
      if (!got.length) tray.append(h('span', { class: 'lab' }, 'Click coins to put them on the counter.'));
      tot.textContent = `${got.length} ${got.length === 1 ? 'coin' : 'coins'} on the counter`;
    };
    host.append(
      h(
        'div',
        { class: 'till' },
        ...COINS.map((c) =>
          coin(c, () => {
            got.push(c);
            got.sort((a, b) => b - a);
            audio.pluck();
            ctx.clear();
            draw();
          }),
        ),
      ),
      tray,
      tot,
      h(
        'div',
        { class: 'row mid' },
        btn(
          'Hand it over',
          () => {
            const s = sum();
            if (s !== d.total)
              return ctx.oops(
                `That is ${money(Q(s, 100))}. ${s > d.total ? 'The customer grins and starts edging toward the door.' : 'The customer holds out a fin and waits.'}`,
                s > d.total ? 'That is too much.' : 'That is not enough.',
                s > d.total ? 'float' : 'bad',
              );
            const best = coins.solve(d).length;
            if (d.fewest && got.length > best)
              return ctx.oops(
                `Right amount! But that is ${got.length} coins, and it can be done with ${best}.`,
                'Start with the biggest coin that fits.',
                'good',
              );
            ctx.won();
          },
          'go serve',
        ),
      ),
    );
    draw();
    return {
      reset: () => {
        got = [];
        ctx.clear();
        draw();
      },
      reveal: (say) => say(h('p', {}, `Count up from the price to what they paid. You need ${money(Q(d.total, 100))} in all.`)),
    };
  },
  auto: (d) => [...coins.solve(d).map((c) => ['click', `.till .c${c}`]), ['click', '.serve']],
};

/* ---------- machine: what is the rule? ---------- */
export const machine = {
  solve: (d) => d.quiz.map((a) => (a.back ? (a.back - d.c) / d.m : a.x * d.m + d.c)),
  mount(host, d, ctx) {
    const f = (x) => x * d.m + d.c,
      tried = new Map(),
      rows = h('div', { class: 'mlog' }),
      left = h('p', { class: 'lab' }),
      want = machine.solve(d),
      ins = d.quiz.map((a, i) =>
        h('input', {
          type: 'text',
          inputmode: 'numeric',
          class: 'cell',
          'data-i': i,
          'aria-label': a.back ? `What went in to get ${a.back}?` : `What comes out for ${a.x}?`,
        }),
      ),
      max = d.tries || 5;
    const art = svg(
      '0 0 420 170',
      `<rect x="130" y="34" width="160" height="112" rx="22" fill="#7a5bd6"/><rect x="152" y="58" width="116" height="40" rx="10" fill="#2a1838"/><g class="lights"><circle cx="172" cy="78" r="9" fill="#ffd45e"/><circle cx="210" cy="78" r="9" fill="#7fe0c3"/><circle cx="248" cy="78" r="9" fill="#ff8fab"/></g><path d="M158 118 Q210 136 262 118" stroke="#2a1838" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M40 90 H122 M298 90 H380" stroke="#3b3152" stroke-width="16"/><path d="M196 34 V12 H224 V34" fill="#c98a2e"/>${T(68, 60, '', 40, 'class="min"')}${T(352, 60, '', 40, 'class="mout"')}`,
      'mach',
    );
    const draw = () => {
      rows.replaceChildren(
        ...(tried.size ? [] : [h('p', { class: 'lab' }, 'Whatever goes in and comes out gets written down here.')]),
        ...[...tried]
          .sort((a, b) => a[0] - b[0])
          .map(([x, y]) => h('span', { class: 'mrow' }, h('b', {}, String(x)), ' goes in, ', h('b', {}, String(y)), ' comes out')),
      );
      left.textContent = tried.size < max ? `Feed it a number. ${max - tried.size} left.` : 'It is full. You have all you need!';
      keys.forEach((k, i) => (k.disabled = tried.has(i) || tried.size >= max));
    };
    const keys = Array.from({ length: 11 }, (_, x) =>
      h(
        'button',
        {
          class: 'feed',
          type: 'button',
          'data-x': x,
          onclick: () => {
            tried.set(x, f(x));
            art.querySelector('.min').textContent = x;
            art.querySelector('.mout').textContent = f(x);
            art.classList.remove('chug');
            void art.getBoundingClientRect();
            art.classList.add('chug');
            audio.pluck();
            ctx.clear();
            draw();
          },
        },
        String(x),
      ),
    );
    const check = () => {
      for (let i = 0; i < ins.length; i++) {
        const v = parse(ins[i].value);
        if (!v || v.n !== want[i] || v.d !== 1) {
          ins[i].classList.add('wrong');
          return ctx.oops(
            v ? `The machine says "nope". ${str(v)} is not right for that one.` : 'Fill in all the gaps.',
            tried.size < 3
              ? 'Feed it a few more numbers first. Try 0, 1 and 2.'
              : 'How much does the answer go up each time the number goes up by 1?',
            'spin',
          );
        }
        ins[i].classList.remove('wrong');
      }
      ctx.won();
    };
    ins.forEach(
      (n, i) =>
        (n.onkeydown = (e) => {
          if (e.key === 'Enter') ins[i + 1] ? ins[i + 1].focus() : check();
        }),
    );
    host.append(
      h('div', { class: 'machrow' }, h('div', {}, art, h('div', { class: 'feeds' }, keys), left), rows),
      h(
        'div',
        { class: 'asks' },
        d.quiz.map((a, i) =>
          h(
            'label',
            {},
            a.back ? [`Something goes in, and ${a.back} comes out. What went in? `] : [`If ${a.x} goes in, what comes out? `],
            ins[i],
          ),
        ),
      ),
      h('div', { class: 'row mid' }, btn('Tell the machine', check, 'go serve')),
    );
    draw();
    return {
      reset: () => {
        tried.clear();
        ins.forEach((n) => {
          n.value = '';
          n.classList.remove('wrong');
        });
        ctx.clear();
        draw();
      },
      reveal: (say) =>
        say(
          h(
            'p',
            {},
            `When 0 goes in, ${f(0)} comes out. Each time the number goes up by 1, the answer goes up by ${d.m}. So the rule is: ${d.m === 1 ? '' : `times ${d.m}`}${d.m !== 1 && d.c ? ', then ' : ''}${d.c ? `add ${d.c}` : ''}.`,
          ),
        ),
    };
  },
  auto: (d) => [
    ['click', '.feed[data-x="0"]'],
    ['click', '.feed[data-x="1"]'],
    ['click', '.feed[data-x="2"]'],
    ...machine.solve(d).map((v, i) => ['type', `.cell[data-i="${i}"]`, String(v)]),
    ['click', '.serve'],
  ],
};

/* ---------- garden: a rectangle with the right space and the right fence ---------- */
export const garden = {
  solve(d) {
    for (let w = 1; w <= 12; w++)
      for (let t = 1; t <= 8; t++) if ((!d.area || w * t === d.area) && (!d.fence || 2 * (w + t) === d.fence)) return [w, t];
    return null;
  },
  mount(host, d, ctx) {
    let w = 0,
      t = 0;
    const C = 52,
      cells = [],
      pic = svg(`-6 -6 ${12 * C + 12} ${8 * C + 12}`, '', 'plot');
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 12; x++) {
        const r = document.createElementNS(NS, 'rect');
        r.setAttribute('x', x * C + 2);
        r.setAttribute('y', y * C + 2);
        r.setAttribute('width', C - 4);
        r.setAttribute('height', C - 4);
        r.setAttribute('rx', 8);
        r.dataset.x = x + 1;
        r.dataset.y = y + 1;
        r.addEventListener('click', () => {
          w = x + 1;
          t = y + 1;
          audio.pluck();
          ctx.clear();
          draw();
        });
        pic.append(r);
        cells.push(r);
      }
    const fence = document.createElementNS(NS, 'rect');
    fence.setAttribute('class', 'fence');
    pic.append(fence);
    const read = h('div', { class: 'readout' }),
      draw = () => {
        cells.forEach((r) => r.classList.toggle('in', +r.dataset.x <= w && +r.dataset.y <= t));
        fence.setAttribute('width', w * C);
        fence.setAttribute('height', t * C);
        read.textContent = w ? `${w} squares wide, ${t} squares tall` : 'Click a square to stretch the garden out to it.';
      };
    host.append(
      pic,
      read,
      h(
        'div',
        { class: 'row mid' },
        btn(
          'Plant it',
          () => {
            if (!w) return ctx.oops('Click a square to make a garden first.');
            if (d.area && w * t !== d.area)
              return ctx.oops(
                `That garden has room for ${w * t} plants. We need room for ${d.area}.`,
                'Area is how many squares are inside. Count one row, then multiply it by the number of rows.',
              );
            if (d.fence && 2 * (w + t) !== d.fence)
              return ctx.oops(
                `Room for ${w * t} plants, but the fence would be ${2 * (w + t)} long. We have exactly ${d.fence}.`,
                'The fence goes all the way around: along the top, down the side, along the bottom, and back up. What other shapes hold the same number of plants?',
              );
            ctx.won();
          },
          'go serve',
        ),
      ),
    );
    draw();
    return {
      reset: () => {
        w = t = 0;
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        const L = [];
        for (let a = 1; a <= 12; a++)
          if (d.area % a === 0 && d.area / a <= 8) L.push(`${a} by ${d.area / a} has a fence of ${2 * (a + d.area / a)}`);
        say(h('p', {}, L.join('. ') + '.'));
      },
    };
  },
  auto: (d) => {
    const [w, t] = garden.solve(d);
    return [
      ['click', `.plot rect[data-x="${w}"][data-y="${t}"]`],
      ['click', '.serve'],
    ];
  },
};

/* ---------- pick: choose the picture that fits ---------- */
export const barPic = (n, d, c = '#e8548f') =>
  `<svg viewBox="0 0 220 70" class="barpic">${Array.from({ length: d }, (_, i) => `<rect x="${6 + (i * 208) / d}" y="8" width="${208 / d}" height="54" fill="${i < n ? c : '#fff'}" stroke="#3b3152" stroke-width="4"/>`).join('')}</svg>`;
export const choose = {
  solve: (d) => d.opts.findIndex((o) => o.ok),
  mount(host, d, ctx) {
    host.append(
      h(
        'div',
        { class: 'opts' + (d.tall ? ' tall' : '') },
        ...d.opts.map((o, i) => {
          const b = h('button', {
            class: 'card opt',
            type: 'button',
            'data-i': i,
            html: o.html,
            onclick: () => {
              if (o.ok) {
                b.classList.add('right');
                ctx.won();
              } else {
                b.disabled = true;
                b.classList.add('wrong');
                ctx.oops(o.why, d.tip || '', o.effect);
              }
            },
          });
          return b;
        }),
      ),
    );
    return { reset: null };
  },
  auto: (d) => [['click', `.opt[data-i="${choose.solve(d)}"]`]],
  fixed: true,
};

/* ---------- ask: one typed answer ---------- */
export const ask = {
  solve: (d) => q(d.answer),
  mount(host, d, ctx) {
    const inp = h('input', { type: 'text', class: 'ans', 'aria-label': 'Your answer', autocomplete: 'off' }),
      go = () => {
        const v = parse(inp.value);
        if (!v) return ctx.oops('Type a number.');
        if (eq(v, q(d.answer))) return ctx.won();
        const sp = (d.traps || []).find((t) => eq(v, q(t[0])));
        ctx.oops(
          sp
            ? sp[1]
            : cmp(v, q(d.answer)) > 0
              ? `${str(v)} is too many. ${any(tooMuch, v.n)}`
              : `${str(v)} is not enough. ${any(tooLittle, v.n)}`,
          sp ? sp[2] || '' : d.tip || '',
          cmp(v, q(d.answer)) > 0 ? 'grow' : 'shrink',
        );
      };
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') go();
    };
    host.append(
      ...[d.pic ? h('div', { class: 'askpic', html: d.pic }) : ''],
      h(
        'div',
        { class: 'row mid' },
        d.pre ? h('b', { class: 'big' }, d.pre) : null,
        inp,
        d.unit ? h('span', { class: 'big' }, d.unit) : null,
        btn('That is my answer', go, 'go serve'),
      ),
    );
    if (matchMedia('(pointer: fine)').matches) inp.focus({ preventScroll: true });
    return { reveal: d.how ? (say) => say(h('p', { html: d.how })) : null };
  },
  auto: (d) => [
    ['type', '.ans', str(q(d.answer))],
    ['click', '.serve'],
  ],
};

/* ---------- steps: word problems, one step at a time ---------- */
const OPS = { '+': add, '-': sub, x: mul, '/': div },
  SIGN = { '+': '+', '-': '\u2212', x: '\u00d7', '/': '\u00f7' };
export const steps = {
  // Not fair if the answer is already sitting in the story, or turns up before the last step.
  fair: (d) => {
    const v = steps.solve(d),
      g = v[v.length - 1];
    return v.every((x) => x && x.n >= 0) && !v.slice(0, -1).some((x) => eq(x, g));
  },
  // path: [[a, op, b], ...] where a and b are number positions; results are numbered after the story's own numbers.
  solve(d) {
    const v = d.nums.map((n) => q(n.v));
    for (const [a, o, b] of d.path) v.push(OPS[o](v[a], v[b]));
    return v;
  },
  mount(host, d, ctx) {
    const base = d.nums.map((x) => ({ v: q(x.v), t: x.t ?? (d.money && x.money ? money(q(x.v)) : html(x.v)), of: x.of }));
    let tiles = base.slice(),
      a = null,
      b = null,
      op = null,
      slot = 0;
    const all = steps.solve(d),
      goal = all[all.length - 1],
      show = (t) => (d.money && t.money !== false && t.cash ? money(t.v) : t.t || html(t.v));
    const story = h('p', { class: 'tale' }),
      bench = h('div', { class: 'sbench' }),
      made = h('div', { class: 'made' }),
      inp = h('input', { type: 'text', class: 'res', 'aria-label': 'What does it come to?', autocomplete: 'off' });
    const chip = (i, cls = '') =>
      h('button', {
        type: 'button',
        class: 'num ' + cls + (a === i || b === i ? ' used' : ''),
        'data-n': i,
        onclick: () => {
          ctx.clear();
          if (a !== null && b !== null && op) {
            inp.focus();
            return;
          }
          if (a === null) a = i;
          else if (b === null) b = i;
          else {
            a = i;
            b = null;
          }
          audio.pop();
          draw();
        },
        html: show(tiles[i]),
      });
    const draw = () => {
      story.replaceChildren();
      ctx
        .fill(d.story)
        .split(/(\{\d+\})/)
        .forEach((p) => {
          const m = /^\{(\d+)\}$/.exec(p);
          if (m) story.append(chip(+m[1]));
          else story.append(p);
        });
      const hole = (i, k) =>
        h('button', {
          type: 'button',
          class: 'hole' + (i === null ? '' : ' full'),
          'data-h': k,
          onclick: () => {
            if (k) b = null;
            else a = null;
            draw();
          },
          html: i === null ? '?' : show(tiles[i]),
        });
      const typed = inp.value;
      bench.replaceChildren(
        hole(a, 0),
        h(
          'div',
          { class: 'ops', role: 'group', 'aria-label': 'Plus, minus, times or divide' },
          ...Object.keys(OPS).map((o) =>
            h(
              'button',
              {
                type: 'button',
                class: 'op',
                'data-op': o,
                'aria-pressed': String(op === o),
                onclick: () => {
                  op = o;
                  audio.pop();
                  draw();
                },
              },
              SIGN[o],
            ),
          ),
        ),
        hole(b, 1),
        h('b', { class: 'big' }, '='),
        inp,
        btn('Work it out', work, 'pill sumgo'),
      );
      inp.value = typed;
      if (a !== null && b !== null && op) inp.focus({ preventScroll: true });
      made.replaceChildren(
        ...(tiles.length > base.length
          ? [
              h('p', { class: 'lab' }, 'What you have worked out. Use these in the next step, or hand one over as your answer.'),
              ...tiles.slice(base.length).map((t, k) => {
                const i = base.length + k;
                return h(
                  'span',
                  { class: 'mk' },
                  h('span', { html: t.how + ' = ' }),
                  chip(i, 'new'),
                  btn('This is my answer', () => hand(i), 'linkish hand'),
                );
              }),
            ]
          : [
              h(
                'p',
                { class: 'lab' },
                'Click a number in the story, then + \u2212 \u00d7 or \u00f7, then another number. Do as many steps as you need.',
              ),
            ]),
      );
    };
    const work = () => {
      if (a === null || b === null || !op) return ctx.oops('That one has a gap in it.', 'Pick two numbers and what to do with them.');
      const r = OPS[op](tiles[a].v, tiles[b].v);
      if (!r || r.n < 0)
        return ctx.oops(
          r ? 'That goes below zero.' : 'You cannot share things between zero friends.',
          r ? 'Try the numbers the other way around.' : '',
        );
      const v = parse(inp.value);
      if (!v) return ctx.oops('What does it come to?', 'Type it in the box. Scrap paper is allowed!');
      if (!eq(v, r))
        return ctx.oops(
          `${str(tiles[a].v)} ${SIGN[op]} ${str(tiles[b].v)} is not ${str(v)}.`,
          op === 'x'
            ? 'Split the bigger number into easy pieces, and multiply each one.'
            : op === '/'
              ? 'How many times does it fit? Check it by multiplying back.'
              : 'Line them up and check the carrying.',
          'bad',
        );
      tiles.push({
        v: r,
        t: d.money && (tiles[a].cash || tiles[b].cash) && !(op === '/' && tiles[a].cash && tiles[b].cash) ? money(r) : html(r),
        cash: d.money && (tiles[a].cash || tiles[b].cash),
        how: `${show(tiles[a])} ${SIGN[op]} ${show(tiles[b])}`,
      });
      a = b = op = null;
      inp.value = '';
      audio.done();
      ctx.clear();
      draw();
    };
    const hand = (i) => {
      if (eq(tiles[i].v, goal)) return ctx.won();
      const k = all.findIndex((x, j) => j >= base.length && eq(x, tiles[i].v));
      ctx.oops(
        k >= 0 ? 'You are on the right track, but there is another step to go.' : `${str(tiles[i].v)} is not what they asked for.`,
        k >= 0
          ? `Read the last line of the story again. What do they want to know?`
          : d.plan || '' || 'What does each number in the story mean? You might not need all of them.',
        'bad',
      );
    };
    base.forEach((t, i) => {
      t.cash = !!d.nums[i].money;
      if (t.cash) t.t = money(t.v);
    });
    inp.onkeydown = (e) => {
      if (e.key === 'Enter') work();
    };
    ctx.job(story);
    host.append(bench, made);
    draw();
    return {
      reset: () => {
        tiles = base.slice();
        a = b = op = null;
        inp.value = '';
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        const v = all,
          cash = d.nums.map((x) => !!x.money);
        d.path.forEach(([x, o, y]) => cash.push(!!d.money && (cash[x] || cash[y]) && !(o === '/' && cash[x] && cash[y])));
        const nm = (i) => (cash[i] ? money(v[i]) : html(v[i]));
        say(
          h(
            'div',
            {},
            h('p', {}, d.plan || ''),
            h(
              'ol',
              {},
              ...d.path.map(([x, o, y], k) =>
                h('li', { html: `${nm(x)} ${SIGN[o]} ${nm(y)}${k < d.path.length - 1 ? '' : ', and that is the answer.'}` }),
              ),
            ),
          ),
        );
      },
    };
  },
  auto(d) {
    const v = steps.solve(d),
      o = [],
      sel = (i) => (i < d.nums.length ? `.tale .num[data-n="${i}"]` : `.made .num[data-n="${i}"]`);
    d.path.forEach(([a, op, b], k) => {
      o.push(
        ['click', sel(a)],
        ['click', `.op[data-op="${op}"]`],
        ['click', sel(b)],
        ['type', '.res', str(v[d.nums.length + k])],
        ['click', '.sumgo'],
      );
    });
    return [...o, ['click', '.made .mk:last-child .hand']];
  },
};
export const KINDS = { stones, pairs, split, pour, line, order, scale, table, coins, machine, garden, choose, ask, steps };
