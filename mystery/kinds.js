// The kinds of detective work. Each one draws itself into the desk, checks itself, and can be solved by a test.
// solve(d) works out the answer from the clues alone (or returns null if there isn't exactly one), and auto(d) says how to click through it.
import { h, btn } from '../js/ui.js';
import * as audio from '../js/audio.js';
import { creature } from '../js/creatures.js';
import { WHO } from '../js/story.js';
import { rng } from '../js/kit.js';
import { OBJ, room } from './objects.js';
const NS = 'http://www.w3.org/2000/svg',
  svg = (vb, inner, cls) => {
    const s = document.createElementNS(NS, 'svg');
    s.setAttribute('viewBox', vb);
    s.innerHTML = inner;
    if (cls) s.setAttribute('class', cls);
    return s;
  };
const perms = (n) => {
  const out = [],
    go = (a, left) =>
      left.length
        ? left.forEach((x, i) =>
            go(
              [...a, x],
              left.filter((_, j) => j !== i),
            ),
          )
        : out.push(a);
  go(
    [],
    Array.from({ length: n }, (_, i) => i),
  );
  return out;
};
const only = (l) => (l.length === 1 ? l[0] : null),
  nm = (w) => WHO[w] || w,
  face = (w) => {
    const f = h('span', { class: 'mug', 'aria-hidden': 'true' });
    f.append(creature(w));
    return f;
  };
const press = (bs, i) => bs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));

/* ---------- search: look around, and work out what matters ---------- */
export const search = {
  solve: (d) => d.things.map((t, i) => (t.clue ? i : -1)).filter((i) => i >= 0),
  mount(host, d, ctx) {
    const need = search.solve(d),
      found = new Set(),
      looked = new Set(),
      pic = svg('0 0 860 430', room(d.room), 'roompic'),
      bag = h('div', { class: 'evidence' });
    const draw = () => {
      bag.replaceChildren(
        h('b', {}, `Clues: ${found.size} of ${need.length}`),
        ...[...found].map((i) => h('span', { class: 'tag' }, svg('0 0 100 100', OBJ[d.things[i].o]), d.things[i].name)),
      );
      gs.forEach((g, i) => {
        const t = d.things[i];
        g.style.display = t.in && !looked.has(d.things.findIndex((x) => x.k === t.in)) ? 'none' : '';
        g.classList.toggle('found', found.has(i));
        g.classList.toggle('looked', looked.has(i));
      });
    };
    let looks = 0;
    const look = (i) => {
      const t = d.things[i];
      looked.add(i);
      if (++looks >= d.things.length + 2) pic.classList.add('glint');
      if (t.clue && !found.has(i)) {
        found.add(i);
        audio.done();
      } else audio.pop();
      draw();
      if (found.size === need.length) {
        ctx.won(`${t.say} That is everything.`);
        return;
      }
      ctx.note(t.name + '. ' + t.say, t.clue ? 'Into the evidence bag it goes.' : '');
    };
    const gs = d.things.map((t, i) => {
      const g = document.createElementNS(NS, 'g'),
        z = (t.s || 90) / 100;
      g.setAttribute('transform', `translate(${t.x} ${t.y}) scale(${z}) ${t.r ? `rotate(${t.r} 50 50)` : ''}`);
      g.setAttribute('class', 'thing');
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('aria-label', t.name);
      g.dataset.i = i;
      g.innerHTML = `<rect width="100" height="100" fill="transparent"/><g class="art">${OBJ[t.o]}</g>`;
      g.addEventListener('click', () => look(i));
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          look(i);
        }
      });
      return g;
    });
    pic.append(...gs);
    host.append(pic, bag);
    draw();
    return {};
  },
  auto: (d) => {
    const o = [];
    d.things.forEach((t, i) => {
      if (t.k && d.things.some((x) => x.in === t.k && x.clue)) o.push(['click', `.thing[data-i="${i}"] .art`]);
    });
    d.things.forEach((t, i) => {
      if (t.clue && !t.k) o.push(['click', `.thing[data-i="${i}"] .art`]);
    });
    return o;
  },
  fixed: true,
};

/* ---------- lie: one of these cannot be true, and one clue proves it ---------- */
export const lie = {
  solve: (d) => [d.lie, d.clue],
  mount(host, d, ctx) {
    let a = null,
      b = null;
    const says = d.says.map((x, i) =>
        h(
          'button',
          {
            class: 'card say',
            type: 'button',
            'data-i': i,
            onclick: () => {
              a = i;
              audio.pop();
              ctx.clear();
              press(says, i);
            },
          },
          face(x.who),
          h('span', {}, h('b', {}, nm(x.who)), h('span', {}, `"${ctx.fill(x.t)}"`)),
        ),
      ),
      clues = d.clues.map((c, i) =>
        h(
          'button',
          {
            class: 'card clue',
            type: 'button',
            'data-i': i,
            onclick: () => {
              b = i;
              audio.pop();
              ctx.clear();
              press(clues, i);
            },
          },
          ctx.fill(c),
        ),
      );
    host.append(
      h(
        'div',
        { class: 'two' },
        h('div', { class: 'col' }, h('h3', {}, 'What they say'), says),
        h('div', { class: 'col' }, h('h3', {}, 'What we know'), clues),
      ),
      h(
        'div',
        { class: 'row mid' },
        btn(
          'That cannot be true!',
          () => {
            if (a === null || b === null) return ctx.oops('You need one thing that somebody said, and one clue that proves it wrong.');
            if (a !== d.lie)
              return ctx.oops(
                `${nm(d.says[a].who)} looks hurt.`,
                d.near?.[a] || 'That could be true. Does any clue say that it is impossible?',
                'shrink',
              );
            if (b !== d.clue)
              return ctx.oops(
                '"So?" says ' + nm(d.says[a].who) + '. "That does not prove anything!"',
                'You have the right story. Which clue makes it impossible?',
              );
            ctx.won();
          },
          'go serve',
        ),
      ),
    );
    return {
      reset: () => {
        a = b = null;
        press(says, -1);
        press(clues, -1);
        ctx.clear();
      },
      reveal: (say) => say(h('p', {}, `Look at what ${nm(d.says[d.lie].who)} said. Which clue could not be there, if that were true?`)),
    };
  },
  auto: (d) => [
    ['click', `.say[data-i="${d.lie}"]`],
    ['click', `.clue[data-i="${d.clue}"]`],
    ['click', '.serve'],
  ],
};

/* ---------- order: put it in order, using the clues ---------- */
export const order = {
  // Every order that fits. There must be exactly one.
  solve(d) {
    if (d.read) return d.items.map((_, i) => i);
    return only(perms(d.items.length).filter((p) => d.rules.every((r) => r.f((i) => p.indexOf(i), p))));
  },
  mount(host, d, ctx) {
    const mix = () => {
      const m = rng((d.seed || 7) + d.items.length).mix(d.items.map((_, i) => i)),
        a = order.solve(d);
      return m.every((x, i) => x === a[i]) ? m.reverse() : m;
    };
    let list = mix(),
      pick = null;
    const ol = h('ol', { class: 'strips' + (d.read ? ' torn' : '') });
    const draw = () =>
      ol.replaceChildren(
        ...list.map((it, k) =>
          h(
            'li',
            { class: pick === k ? 'held' : '' },
            h(
              'button',
              {
                class: 'strip',
                type: 'button',
                'data-it': it,
                'aria-pressed': String(pick === k),
                onclick: () => {
                  ctx.clear();
                  audio.pop();
                  if (pick === null) pick = k;
                  else {
                    if (pick !== k) {
                      const [x] = list.splice(pick, 1);
                      list.splice(k, 0, x);
                    }
                    pick = null;
                  }
                  draw();
                },
              },
              ctx.fill(d.items[it]),
            ),
            h(
              'span',
              { class: 'updn' },
              h('button', {
                type: 'button',
                class: 'up',
                'data-it': it,
                'aria-label': 'Move up',
                disabled: k === 0,
                onclick: () => {
                  [list[k - 1], list[k]] = [list[k], list[k - 1]];
                  pick = null;
                  audio.pop();
                  ctx.clear();
                  draw();
                },
                html: '&#9650;',
              }),
              h('button', {
                type: 'button',
                class: 'dn',
                'aria-label': 'Move down',
                disabled: k === list.length - 1,
                onclick: () => {
                  [list[k + 1], list[k]] = [list[k], list[k + 1]];
                  pick = null;
                  audio.pop();
                  ctx.clear();
                  draw();
                },
                html: '&#9660;',
              }),
            ),
          ),
        ),
      );
    host.append(
      h(
        'div',
        { class: d.read ? '' : 'two' },
        d.read
          ? null
          : h(
              'div',
              { class: 'col' },
              h('h3', {}, 'What we know'),
              h(
                'ol',
                { class: 'rules' },
                d.rules.map((r) => h('li', { onclick: (e) => e.currentTarget.classList.toggle('done') }, r.t)),
              ),
            ),
        h(
          'div',
          { class: 'col' },
          h('h3', {}, d.read ? 'Click a piece, then click where it goes. Or use the arrows.' : d.top || 'First thing at the top'),
          ol,
        ),
      ),
      h(
        'div',
        { class: 'row mid' },
        btn(
          d.read ? 'Read it out' : 'That is what happened',
          () => {
            if (d.read) {
              const k = list.findIndex((x, i) => i && x !== list[i - 1] + 1);
              if (list[0] !== 0) return ctx.oops('That is a funny way to start.', 'Which piece sounds like the beginning?');
              if (k > 0)
                return ctx.oops(`"...${d.items[list[k - 1]]} ${d.items[list[k]]}..." Hmm.`, 'Those two pieces do not fit together.');
              return ctx.won();
            }
            const bad = d.rules.findIndex((r) => !r.f((i) => list.indexOf(i), list));
            if (bad >= 0) return ctx.oops(`That does not fit clue ${bad + 1}.`, d.rules[bad].t, 'spin');
            ctx.won();
          },
          'go serve',
        ),
      ),
    );
    draw();
    return {
      reset: () => {
        list = mix();
        pick = null;
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        const a = order.solve(d);
        if (d.read) {
          const k = list.findIndex((x, i) => x !== i);
          return say(
            h(
              'p',
              {},
              k < 0
                ? 'It all fits. Read it out!'
                : k === 0
                  ? `It starts with "${d.items[0]}". What comes next?`
                  : `After "${d.items[k - 1]}" comes "${d.items[k]}". Now read the rest out loud, two pieces at a time.`,
            ),
          );
        }
        say(
          h(
            'p',
            {},
            `The first one is "${d.items[a[0]]}", and the last one is "${d.items[a[a.length - 1]]}". Try each clue on the ones in the middle.`,
          ),
        );
      },
    };
  },
  // Bubble each one up to its place.
  auto(d) {
    const mix = rng((d.seed || 7) + d.items.length).mix(d.items.map((_, i) => i)),
      a = order.solve(d);
    let l = mix.every((x, i) => x === a[i]) ? mix.reverse() : mix;
    const o = [];
    a.forEach((it, k) => {
      while (l.indexOf(it) > k) {
        const j = l.indexOf(it);
        [l[j - 1], l[j]] = [l[j], l[j - 1]];
        o.push(['click', `.up[data-it="${it}"]`]);
      }
    });
    return [...o, ['click', '.serve']];
  },
};

/* ---------- lab: change one thing at a time ---------- */
const same = (a, b) => a.every((x, i) => x === b[i]);
export const lab = {
  all(d) {
    let l = [[]];
    d.factors.forEach((f) => (l = l.flatMap((v) => f.o.map((_, i) => [...v, i]))));
    return l;
  },
  // The things that really matter: changing one of them, and nothing else, can change what happens.
  solve(d) {
    const all = lab.all(d);
    return d.factors
      .map((_, k) => k)
      .filter((k) => all.some((a) => all.some((b) => a.every((x, i) => (i === k ? x !== b[i] : x === b[i])) && d.run(a) !== d.run(b))));
  },
  mount(host, d, ctx) {
    const cur = d.factors.map(() => 0),
      log = [],
      want = lab.solve(d),
      pick = new Set(),
      max = d.tries || 6;
    const picks = d.factors.map((f, k) => {
      const bs = f.o.map((t, i) =>
        h(
          'button',
          {
            class: 'pill',
            type: 'button',
            'data-f': k,
            'data-o': i,
            onclick: () => {
              cur[k] = i;
              audio.pop();
              press(bs, i);
            },
          },
          t,
        ),
      );
      press(bs, 0);
      return h('div', { class: 'fac' }, h('b', {}, f.n), h('div', { class: 'row' }, bs));
    });
    const sets = [...picks],
      out = h('table', { class: 'labtab' }),
      left = h('span', { class: 'lab' }),
      tryb = btn(
        'Try it',
        () => {
          ctx.clear();
          if (log.some((r) => same(r.v, cur))) return ctx.oops('You have already done exactly that one.', 'Change something first.');
          if (log.length >= max) return ctx.oops('You have run out of supplies.', 'Look at your notebook. Or press Start again for more.');
          const y = d.run(cur);
          log.push({ v: cur.slice(), y });
          y ? audio.done() : audio.pluck();
          draw();
        },
        'pill tryit',
      );
    const draw = () => {
      out.replaceChildren(
        h(
          'tr',
          {},
          h('th', {}, ''),
          d.factors.map((f) => h('th', {}, f.n)),
          h('th', {}, 'What happened'),
        ),
        ...log.map((r, i) =>
          h(
            'tr',
            { class: r.y ? 'yes' : '' },
            h('td', {}, String(i + 1)),
            r.v.map((x, k) => h('td', {}, d.factors[k].o[x])),
            h('td', {}, h('b', {}, r.y ? d.yes : d.no)),
          ),
        ),
        log.length
          ? ''
          : h('tr', {}, h('td', { colspan: d.factors.length + 2, class: 'lab' }, 'Your notebook is empty. Set things up, then try it.')),
      );
      left.textContent = `${max - log.length} ${max - log.length === 1 ? 'try' : 'tries'} left`;
      if (out.parentNode) out.parentNode.scrollTop = 9999;
    };
    const ws = d.factors.map((f, k) =>
      h(
        'button',
        {
          class: 'pill why',
          type: 'button',
          'data-k': k,
          'aria-pressed': 'false',
          onclick: (e) => {
            pick.has(k) ? pick.delete(k) : (d.many || pick.clear(), pick.add(k));
            audio.pop();
            ws.forEach((b, i) => b.setAttribute('aria-pressed', String(pick.has(i))));
          },
        },
        f.n,
      ),
    );
    const pair = (k) => log.some((a) => log.some((b) => a.y !== b.y && a.v.every((x, i) => (i === k ? x !== b.v[i] : x === b.v[i]))));
    host.append(
      h('div', { class: 'facs' }, sets, h('div', { class: 'fac' }, tryb, left)),
      h('div', { class: 'labroll' }, out),
      h(
        'div',
        { class: 'row mid' },
        h('b', {}, d.q),
        ws,
        btn(
          'Case proved',
          () => {
            if (!pick.size) return ctx.oops('What do you think it is?', d.many ? 'You can choose more than one.' : 'Choose one.');
            const wrong = [...pick].find((k) => !want.includes(k));
            if (wrong !== undefined) {
              const f = d.factors[wrong].n;
              const p = log.some((a) => log.some((b) => a.y === b.y && a.v.every((x, i) => (i === wrong ? x !== b.v[i] : x === b.v[i]))));
              return ctx.oops(
                `I don't think it's ${f.toLowerCase()}.`,
                p
                  ? `Look in your notebook. When you changed only ${f.toLowerCase()}, the same thing happened.`
                  : `Try two tests where only ${f.toLowerCase()} is different, and see.`,
                'spin',
              );
            }
            if (pick.size < want.length)
              return ctx.oops('That matters. But is it the only thing that does?', 'Try it on its own, with everything else switched off.');
            const un = want.find((k) => !pair(k));
            if (un !== undefined)
              return ctx.oops(
                'You might be right. But how do you KNOW?',
                `Do two tests where only ${d.factors[un].n.toLowerCase()} is different, and everything else stays the same.`,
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
        log.length = 0;
        pick.clear();
        ws.forEach((b) => b.setAttribute('aria-pressed', 'false'));
        ctx.clear();
        draw();
      },
      reveal: (say) =>
        say(
          h(
            'p',
            {},
            `Pick any setup and try it. Then change only ${d.factors[want[0]].n.toLowerCase()}, leave everything else alone, and try it again. If something different happens, you have proved it.`,
          ),
        ),
    };
  },
  auto(d) {
    const want = lab.solve(d),
      base = lab.all(d).find(
        (v) =>
          d.run(v) &&
          want.every((k) => {
            const all = d.factors[k].o.map((_, i) => v.map((x, j) => (j === k ? i : x)));
            return all.some((a) => !d.run(a));
          }),
      ),
      o = [],
      set = (v) => {
        v.forEach((x, k) => o.push(['click', `[data-f="${k}"][data-o="${x}"]`]));
        o.push(['click', '.tryit']);
      };
    set(base);
    want.forEach((k) => set(d.factors[k].o.map((_, i) => base.map((x, j) => (j === k ? i : x))).find((a) => !d.run(a))));
    want.forEach((k) => o.push(['click', `.why[data-k="${k}"]`]));
    return [...o, ['click', '.serve']];
  },
};

/* ---------- accuse: who, how, why, and the proof ---------- */
// An option is [text, true] or [text, 'why it is wrong'].
export const accuse = {
  solve: (d) => d.qs.map((q) => only(q.opts.map((o, i) => (o[1] === true ? i : -1)).filter((i) => i >= 0))),
  mount(host, d, ctx) {
    const got = d.qs.map(() => null),
      pf = new Set(),
      cards = d.proof?.cards.map(([t], i) =>
        h(
          'button',
          {
            class: 'card pf',
            type: 'button',
            'data-i': i,
            'aria-pressed': 'false',
            onclick: () => {
              pf.has(i) ? pf.delete(i) : pf.add(i);
              audio.pop();
              ctx.clear();
              cards[i].setAttribute('aria-pressed', String(pf.has(i)));
            },
          },
          t,
        ),
      );
    const need = d.proof?.cards.filter((c) => c[1] === true).length;
    const rows = d.qs.map((q, k) => {
      const bs = q.opts.map(([t], i) =>
        h(
          'button',
          {
            class: 'card ch',
            type: 'button',
            'data-q': k,
            'data-i': i,
            'aria-pressed': 'false',
            onclick: () => {
              got[k] = i;
              audio.pop();
              ctx.clear();
              press(bs, i);
            },
          },
          t,
        ),
      );
      return h('div', { class: 'q' }, h('h3', {}, q.q), h('div', { class: 'chs n' + q.opts.length }, bs));
    });
    host.append(
      ...rows,
      cards
        ? h(
            'div',
            { class: 'q' },
            h('h3', {}, `${d.proof.q} Choose ${need}.`),
            h('div', { class: 'chs n' + Math.min(3, cards.length) }, cards),
          )
        : '',
      h(
        'div',
        { class: 'row mid' },
        btn(
          d.go || 'Case closed!',
          () => {
            if (got.includes(null))
              return ctx.oops('Everybody is waiting. You have not finished.', `You still have to answer: ${d.qs[got.indexOf(null)].q}`);
            const bad = got.findIndex((g, k) => d.qs[k].opts[g][1] !== true);
            if (bad >= 0) return ctx.oops('Gasps all around. But something is not right.', d.qs[bad].opts[got[bad]][1], 'float');
            if (cards) {
              const w = [...pf].find((i) => d.proof.cards[i][1] !== true);
              if (w !== undefined) return ctx.oops('That does not prove it.', d.proof.cards[w][1]);
              if (pf.size < need) return ctx.oops('Yes! But they want to see the proof.', `Choose ${need} pieces. You have ${pf.size}.`);
            }
            ctx.won();
          },
          'go serve',
        ),
      ),
    );
    return {
      reset: () => {
        got.fill(null);
        pf.clear();
        host.querySelectorAll('.card').forEach((c) => c.setAttribute('aria-pressed', 'false'));
        ctx.clear();
      },
      reveal: (say) => {
        const k = got.findIndex((g, i) => g === null || d.qs[i].opts[g][1] !== true);
        say(
          h(
            'p',
            {},
            k < 0
              ? 'Your story is right. For each piece of proof, ask: would this still be here if my story were wrong?'
              : `Start with this one: ${d.qs[k].q} The answer is "${d.qs[k].opts[accuse.solve(d)[k]][0]}". Does everything else make sense now?`,
          ),
        );
      },
    };
  },
  auto: (d) => [
    ...accuse.solve(d).map((i, k) => ['click', `.ch[data-q="${k}"][data-i="${i}"]`]),
    ...(d.proof ? d.proof.cards.flatMap((c, i) => (c[1] === true ? [['click', `.pf[data-i="${i}"]`]] : [])) : []),
    ['click', '.serve'],
  ],
};

/* ---------- match: whose fin print is it? ---------- */
// A print is [ridges, swirl, dots, scar].
function print([ridges, swirl, dots, scar], smudge) {
  let s = '';
  for (let i = 0; i < ridges; i++) {
    const r = 12 + i * (34 / ridges);
    s += `<path d="M${50 - r} 84 V${50 - i} A${r} ${r * 0.95} 0 0 1 ${50 + r} ${50 - i} V84" fill="none" stroke="#4a2a5a" stroke-width="3.6"/>`;
  }
  s += swirl
    ? '<path d="M50 70 q-9 -2 -7 -11 q3 -8 11 -5 q6 4 2 10" fill="none" stroke="#4a2a5a" stroke-width="3.4" stroke-linecap="round"/>'
    : '<path d="M42 72 L50 58 L58 72" fill="none" stroke="#4a2a5a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>';
  for (let i = 0; i < dots; i++) s += `<circle cx="${50 + (i - (dots - 1) / 2) * 13}" cy="91" r="4" fill="#4a2a5a"/>`;
  const c = [
    [14, 34, 36, 56],
    [64, 56, 88, 36],
    [40, 8, 60, 30],
  ][scar];
  s += `<path d="M${c[0]} ${c[1]} L${c[2]} ${c[3]}" stroke="#fff6f0" stroke-width="8"/><path d="M${c[0]} ${c[1]} L${c[2]} ${c[3]}" stroke="#e8483f" stroke-width="2.6"/>`;
  if (smudge) s += smudge.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e9dcd0"/>`).join('');
  return s;
}
export const match = {
  // Six different prints, and the one that was left behind.
  make(r, who, guilty) {
    const all = [];
    for (const a of [3, 4, 5]) for (const b of [0, 1]) for (const c of [1, 2, 3]) for (const e of [0, 1, 2]) all.push([a, b, c, e]);
    const t = r.pick(all),
      near = r.mix(all.filter((p) => p.filter((x, i) => x !== t[i]).length === 1)).slice(0, who.length - 1),
      list = r.mix(near);
    list.splice(who.indexOf(guilty), 0, t);
    return { who, list, left: t };
  },
  solve: (d) => only(d.list.map((p, i) => (same(p, d.left) ? i : -1)).filter((i) => i >= 0)),
  mount(host, d, ctx) {
    const what = ['ridges', 'the shape in the middle', 'dots at the bottom', 'the scar'];
    const bs = d.list.map((p, i) =>
      h(
        'button',
        {
          class: 'card pr',
          type: 'button',
          'data-i': i,
          onclick: () => {
            if (same(p, d.left)) return ctx.won();
            const k = p.findIndex((x, j) => x !== d.left[j]);
            ctx.oops(`It is not ${nm(d.who[i])}.`, `Very close! But look at ${what[k]}.`, 'shrink');
          },
        },
        svg('0 0 100 100', print(p)),
        h('b', {}, nm(d.who[i])),
      ),
    );
    host.append(
      h(
        'div',
        { class: 'printrow' },
        h('div', { class: 'leftprint' }, h('h3', {}, d.label || 'Left at the scene'), svg('0 0 100 100', print(d.left))),
        h('div', { class: 'prints' }, bs),
      ),
    );
    return {
      reveal: (say) =>
        say(
          h(
            'p',
            {},
            `Count the ridges first: there are ${d.left[0]}. Cross off everybody who has a different number. Then do the same with the shape in the middle, the dots, and the red scar.`,
          ),
        ),
    };
  },
  auto: (d) => [['click', `.pr[data-i="${match.solve(d)}"]`]],
  fixed: true,
};

/* ---------- map: whose story takes too long? ---------- */
const mins = (t) => {
  const [a, b] = t.split(':').map(Number);
  return a * 60 + b;
};
export const map = {
  dist(d, a, b) {
    const D = Object.fromEntries(Object.keys(d.places).map((k) => [k, k === a ? 0 : Infinity]));
    for (let i = 0; i < 9; i++)
      for (const [x, y, m] of d.roads) {
        D[y] = Math.min(D[y], D[x] + m);
        D[x] = Math.min(D[x], D[y] + m);
      }
    return D[b];
  },
  solve: (d) => only(d.says.map((s, i) => (map.dist(d, s.from, s.to) > mins(s.t1) - mins(s.t0) ? i : -1)).filter((i) => i >= 0)),
  mount(host, d, ctx) {
    const pic = svg(
      '0 0 640 330',
      d.roads
        .map(([a, b, m]) => {
          const [x1, y1] = d.places[a],
            [x2, y2] = d.places[b],
            mx = (x1 + x2) / 2,
            my = (y1 + y2) / 2;
          return `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="#c98a5e" stroke-width="9" stroke-dasharray="2 14" stroke-linecap="round"/><circle cx="${mx}" cy="${my}" r="19" fill="#fff6f0" stroke="#c98a5e" stroke-width="3"/><text x="${mx}" y="${my + 7}" text-anchor="middle" class="mm">${m}</text>`;
        })
        .join('') +
        Object.entries(d.places)
          .map(
            ([k, [x, y]]) =>
              `<circle cx="${x}" cy="${y}" r="15" fill="#b3366f" stroke="#fff" stroke-width="4"/><text x="${x}" y="${y + 36}" text-anchor="middle" class="ml">${k}</text>`,
          )
          .join(''),
      'mapic',
    );
    const bs = d.says.map((s, i) =>
      h(
        'button',
        {
          class: 'card say',
          type: 'button',
          'data-i': i,
          onclick: () => {
            const need = map.dist(d, s.from, s.to),
              had = mins(s.t1) - mins(s.t0);
            if (need > had) return ctx.won();
            ctx.oops(`${nm(s.who)} could have done that.`, `It takes ${need} minutes, and there were ${had}.`, 'shrink');
          },
        },
        face(s.who),
        h('span', {}, h('b', {}, nm(s.who)), h('span', {}, `"${s.t}"`)),
      ),
    );
    host.append(
      h(
        'div',
        { class: 'two' },
        h('div', { class: 'col' }, h('p', { class: 'lab' }, 'The number on each path is how many minutes it takes to swim.'), pic),
        h('div', { class: 'col' }, bs),
      ),
    );
    return {
      reveal: (say) => {
        const s = d.says[(map.solve(d) + 1) % d.says.length];
        say(
          h(
            'p',
            {},
            `Do them one at a time. ${nm(s.who)} had ${mins(s.t1) - mins(s.t0)} minutes, and the quickest way takes ${map.dist(d, s.from, s.to)}. So that one is possible. Check the others.`,
          ),
        );
      },
    };
  },
  auto: (d) => [['click', `.say[data-i="${map.solve(d)}"]`]],
  fixed: true,
};

/* ---------- grid: a square for every maybe ---------- */
export const grid = {
  // Every way to fill it in that fits all the clues.
  ways(d) {
    const ps = perms(d.rows.length);
    let l = [[]];
    d.sets.forEach(() => (l = l.flatMap((a) => ps.map((p) => [...a, p]))));
    return l.filter((w) => grid.fit(d, w) < 0);
  },
  view: (d, w) => [
    Object.fromEntries(d.rows.map((r, i) => [r, Object.fromEntries(d.sets.map((s, k) => [s.n, s.of[w[k][i]]]))])),
    (set, v) => {
      const k = d.sets.findIndex((s) => s.n === set);
      return d.rows[w[k].indexOf(d.sets[k].of.indexOf(v))];
    },
  ],
  fit(d, w) {
    const [a, who] = grid.view(d, w);
    return d.rules.findIndex((r) => !r.f(a, who));
  },
  solve: (d) => only(grid.ways(d)),
  mount(host, d, ctx) {
    const st = d.sets.map(() => d.rows.map(() => d.rows.map(() => 0))),
      tabs = d.sets.map((s, k) => h('table', { class: 'lgrid' }));
    const draw = () =>
      tabs.forEach((t, k) => {
        const s = d.sets[k],
          yes = (r, c) => st[k][r].includes(2) || d.rows.some((_, i) => st[k][i][c] === 2);
        t.replaceChildren(
          h(
            'tr',
            {},
            h('th', {}, s.n),
            s.of.map((o) => h('th', {}, o)),
          ),
          ...d.rows.map((r, i) =>
            h(
              'tr',
              {},
              h('th', {}, d.people === false ? r : nm(r)),
              s.of.map((_, c) => {
                const v = st[k][i][c],
                  auto = v !== 2 && yes(i, c);
                return h(
                  'td',
                  {},
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'cell ' + (v === 2 ? 'y' : v === 1 || auto ? 'x' : ''),
                      'data-c': `${k}-${i}-${c}`,
                      'aria-label': `${nm(r)}, ${s.of[c]}: ${v === 2 ? 'yes' : v === 1 || auto ? 'no' : 'maybe'}`,
                      onclick: () => {
                        ctx.clear();
                        st[k][i][c] = v === 0 ? (auto ? 2 : 1) : v === 1 ? 2 : 0;
                        if (st[k][i][c] === 2) {
                          d.rows.forEach((_, z) => {
                            if (z !== i && st[k][z][c] === 2) st[k][z][c] = 0;
                            if (z !== c && st[k][i][z] === 2) st[k][i][z] = 0;
                          });
                          audio.done();
                        } else audio.pop();
                        draw();
                      },
                    },
                    v === 2 ? '✓' : v === 1 || auto ? '✕' : '',
                  ),
                );
              }),
            ),
          ),
        );
      });
    host.append(
      h(
        'div',
        { class: 'two gr' },
        h(
          'div',
          { class: 'col' },
          h('h3', {}, 'What we know'),
          h(
            'ol',
            { class: 'rules' },
            d.rules.map((r) => h('li', { onclick: (e) => e.currentTarget.classList.toggle('done') }, r.t)),
          ),
          h('p', { class: 'lab' }, 'Click a square once for no, and twice for yes. Click a clue to cross it off.'),
        ),
        h('div', { class: 'col' }, tabs),
      ),
      h(
        'div',
        { class: 'row mid' },
        btn(
          'It all fits!',
          () => {
            const w = d.sets.map((_, k) => d.rows.map((_, i) => st[k][i].indexOf(2)));
            if (w.some((x) => x.includes(-1)))
              return ctx.oops('There are still some gaps.', 'Every row needs one green check mark in each table.');
            const bad = grid.fit(d, w);
            if (bad >= 0) return ctx.oops(`That does not fit clue ${bad + 1}.`, d.rules[bad].t, 'spin');
            ctx.won();
          },
          'go serve',
        ),
      ),
    );
    draw();
    return {
      reset: () => {
        st.forEach((s) => s.forEach((r) => r.fill(0)));
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        const w = grid.solve(d);
        say(
          h(
            'p',
            {},
            `Here is one to start you off: ${nm(d.rows[0])} goes with ${d.sets[0].of[w[0][0]]}. Now read the clues again, starting with the ones that say no.`,
          ),
        );
      },
    };
  },
  auto: (d) => {
    const w = grid.solve(d),
      o = [];
    w.forEach((p, k) =>
      p.forEach((c, i) => {
        o.push(['yes', `[data-c="${k}-${i}-${c}"]`]);
      }),
    );
    return [...o, ['click', '.serve']];
  },
};

/* ---------- truth: only some of them are telling the truth ---------- */
export const truth = {
  solve: (d) => only(d.who.map((w, i) => (d.says.filter((s) => s.f(w)).length === d.k ? i : -1)).filter((i) => i >= 0)),
  mount(host, d, ctx) {
    let g = null;
    const bs = d.who.map((w, i) =>
        h(
          'button',
          {
            class: 'pill gu',
            type: 'button',
            'data-i': i,
            'aria-pressed': 'false',
            onclick: () => {
              g = i;
              audio.pop();
              ctx.clear();
              press(bs, i);
            },
          },
          nm(w),
        ),
      ),
      marks = d.says.map(() => 0),
      cs = d.says.map((s, i) =>
        h(
          'button',
          {
            class: 'card say tf',
            type: 'button',
            onclick: () => {
              marks[i] = (marks[i] + 1) % 3;
              cs[i].dataset.m = marks[i];
              audio.pop();
            },
          },
          face(s.who),
          h('span', {}, h('b', {}, nm(s.who)), h('span', {}, `"${s.t}"`)),
        ),
      );
    host.append(
      h('p', { class: 'rulebig' }, d.rule),
      h('div', { class: 'col' }, cs),
      h('p', { class: 'lab' }, 'Click a card to mark it true or false while you think.'),
      h(
        'div',
        { class: 'row mid' },
        h('b', {}, d.q || 'Who did it?'),
        bs,
        btn(
          'I accuse!',
          () => {
            if (g === null) return ctx.oops('Whom do you accuse?', 'Pretend it was one of them. How many of these would be true?');
            const t = d.says.filter((s) => s.f(d.who[g]));
            if (t.length === d.k) return ctx.won();
            ctx.oops(
              `It cannot be ${nm(d.who[g])}.`,
              t.length
                ? `Then ${t.map((s) => nm(s.who)).join(' and ')} would be telling the truth. That is ${t.length}, not ${d.k}.`
                : `Then nobody would be telling the truth. We know that ${d.k === 1 ? 'one of them is' : `${d.k} of them are`}.`,
              'spin',
            );
          },
          'go serve',
        ),
      ),
    );
    return {
      reset: () => {
        g = null;
        press(bs, -1);
        marks.fill(0);
        cs.forEach((c) => delete c.dataset.m);
        ctx.clear();
      },
      reveal: (say) => {
        const w = d.who[(truth.solve(d) + 1) % d.who.length],
          t = d.says.filter((s) => s.f(w));
        say(
          h(
            'p',
            {},
            `Pretend it was ${nm(w)}. Go through what they all said. That would make ${t.length} of them true, and we need exactly ${d.k}. So it was not ${nm(w)}. Now pretend it was somebody else.`,
          ),
        );
      },
    };
  },
  auto: (d) => [
    ['click', `.gu[data-i="${truth.solve(d)}"]`],
    ['click', '.serve'],
  ],
};

/* ---------- cipher: secret writing ---------- */
const GL = [];
{
  const sh = [
      '<circle cx="20" cy="20" r="11"/>',
      '<path d="M20 7 L33 31 H7Z"/>',
      '<rect x="9" y="9" width="22" height="22"/>',
      '<path d="M5 24 Q12 8 20 22 T35 18"/>',
      '<path d="M20 6 L33 20 L20 34 L7 20Z"/>',
      '<path d="M8 32 V14 A12 9 0 0 1 32 14 V32"/>',
    ],
    dec = [
      '',
      '<circle cx="20" cy="22" r="2.6" fill="currentColor"/>',
      '<path d="M6 37 H34"/>',
      '<path d="M20 2 V38"/>',
      '<path d="M4 4 L10 10 M36 4 L30 10"/>',
    ];
  for (const e of dec)
    for (const s of sh)
      GL.push(`<g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round">${s}${e}</g>`);
}
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  turn = (t, k) => t.replace(/[A-Z]/g, (c) => AZ[(AZ.indexOf(c) + k + 26) % 26]);
export const cipher = {
  solve: (d) => (d.shift ? 26 - d.shift : [...new Set(d.text.replace(/[^A-Z]/g, ''))].filter((c) => !(d.given || '').includes(c))),
  mount(host, d, ctx) {
    if (d.shift) {
      let k = 0;
      const code = turn(d.text, d.shift),
        out = h('p', { class: 'letter codeout' }),
        say = h('p', { class: 'readout' }),
        ring = h('div', { class: 'ring' }),
        draw = () => {
          out.textContent = turn(code, k);
          say.textContent = k
            ? `Every letter has moved ${k} ${k === 1 ? 'place' : 'places'} along the alphabet.`
            : 'This is how it was written.';
          ring.replaceChildren(...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => h('span', {}, h('i', {}, AZ[i]), h('b', {}, AZ[(i + k) % 26]))));
        };
      host.append(
        out,
        ring,
        say,
        h(
          'div',
          { class: 'row mid' },
          btn(
            'Turn it back',
            () => {
              k = (k + 25) % 26;
              audio.pop();
              ctx.clear();
              draw();
            },
            'pill',
          ),
          btn(
            'Turn it one more',
            () => {
              k = (k + 1) % 26;
              audio.pop();
              ctx.clear();
              draw();
            },
            'pill turn',
          ),
          btn(
            'I can read it!',
            () =>
              turn(code, k) === d.text
                ? ctx.won()
                : ctx.oops('You read it out loud. It sounds like somebody sneezing.', 'Keep turning until there are real words.'),
            'go serve',
          ),
        ),
      );
      draw();
      return {
        reset: () => {
          k = 0;
          ctx.clear();
          draw();
        },
      };
    }
    const key = rng(d.seed || 5).mix(GL.map((_, i) => i)),
      given = new Set(d.given || ''),
      got = Object.fromEntries([...given].map((c) => [c, c])),
      need = cipher.solve(d);
    let cur = need[0];
    const word = h('div', { class: 'code' }),
      kb = h('div', { class: 'abc' }),
      left = () => need.find((c) => !got[c]);
    const put = (ch) => {
      if (!cur || given.has(cur)) return;
      ctx.clear();
      for (const c of need) if (got[c] === ch && c !== cur) delete got[c];
      got[cur] = ch;
      audio.pop();
      const i = need.indexOf(cur);
      cur = [...need.slice(i + 1), ...need].find((c) => !got[c]) || cur;
      draw();
    };
    const draw = () => {
      word.replaceChildren(
        ...d.text.split(' ').map((w) =>
          h(
            'span',
            { class: 'cw' },
            [...w].map((c) =>
              /[A-Z]/.test(c)
                ? h(
                    'button',
                    {
                      type: 'button',
                      class: 'cl' + (c === cur ? ' on' : '') + (given.has(c) ? ' given' : ''),
                      'data-c': c,
                      'aria-label': `Symbol ${key[AZ.indexOf(c)] + 1}, ${got[c] || 'unknown'}`,
                      onclick: () => {
                        if (given.has(c)) return;
                        cur = c;
                        audio.pop();
                        draw();
                      },
                    },
                    svg('0 0 40 40', GL[key[AZ.indexOf(c)]]),
                    h('b', {}, got[c] || ''),
                  )
                : h('span', { class: 'cl pun' }, c),
            ),
          ),
        ),
      );
      kb.replaceChildren(
        ...[...AZ].map((c) =>
          h(
            'button',
            { type: 'button', class: 'kk' + (Object.values(got).includes(c) ? ' used' : ''), 'data-k': c, onclick: () => put(c) },
            c,
          ),
        ),
      );
    };
    host.tabIndex = -1;
    host.onkeydown = (e) => {
      if (/^[a-z]$/i.test(e.key) && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        put(e.key.toUpperCase());
      }
      if (e.key === 'Backspace' && got[cur] && !given.has(cur)) {
        delete got[cur];
        draw();
      }
    };
    setTimeout(() => host.focus?.({ preventScroll: true }), 60);
    host.append(
      word,
      h('p', { class: 'lab' }, 'Click a symbol, then type the letter you think it is. It fills in everywhere that symbol appears.'),
      kb,
      h(
        'div',
        { class: 'row mid' },
        btn(
          'Read it out',
          () => {
            const miss = left();
            if (miss) {
              cur = miss;
              draw();
              return ctx.oops('There are still some blanks.', 'Look at the short words first. What could they be?');
            }
            const bad = need.filter((c) => got[c] !== c);
            if (bad.length) {
              const w = d.text.split(' ').find((x) => [...x].some((c) => bad.includes(c)));
              return ctx.oops(
                `"${[...w].map((c) => got[c] || c).join('')}" is not a word that anybody says.`,
                `${bad.length === 1 ? 'One letter is' : `${bad.length} letters are`} not right yet.`,
              );
            }
            ctx.won(`It says: "${d.text.toLowerCase()}". ${d.win || ''}`);
          },
          'go serve',
        ),
      ),
    );
    draw();
    return {
      reset: () => {
        need.forEach((c) => delete got[c]);
        cur = need[0];
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        const c = need.find((x) => got[x] !== x);
        got[c] = c;
        draw();
        say(
          h(
            'p',
            {},
            `Here is one for free: that symbol is ${c}. Look for the shortest words now, and for letters that come up a lot. E is the most common one.`,
          ),
        );
      },
    };
  },
  auto: (d) =>
    d.shift
      ? [...Array(26 - d.shift).fill(['click', '.turn']), ['click', '.serve']]
      : [
          ...cipher.solve(d).flatMap((c) => [
            ['click', `.cl[data-c="${c}"] >> nth=0`],
            ['click', `.kk[data-k="${c}"]`],
          ]),
          ['click', '.serve'],
        ],
};

/* ---------- table: cross them off ---------- */
export const table = {
  // no: for each row that cannot be right, which clue rules it out.
  solve: (d) => only(d.rows.map((r, i) => (d.rules.every((x) => x.f(r)) ? i : -1)).filter((i) => i >= 0)),
  mount(host, d, ctx) {
    const out = new Set(),
      tb = h('table', { class: 'fact' }),
      draw = () =>
        tb.replaceChildren(
          h(
            'tr',
            {},
            d.cols.map((c) => h('th', {}, c)),
            h('th', {}, ''),
          ),
          ...d.rows.map((r, i) =>
            h(
              'tr',
              { class: out.has(i) ? 'struck' : '' },
              r.map((c, k) => h(k ? 'td' : 'th', { class: c === true ? 'y' : '' }, c === true ? '✓' : c === false ? '' : String(c))),
              h(
                'td',
                { class: 'acts' },
                btn(
                  out.has(i) ? 'Put back' : 'Cross off',
                  () => {
                    out.has(i) ? out.delete(i) : out.add(i);
                    audio.pop();
                    draw();
                  },
                  'linkish',
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'pill th',
                    'data-i': i,
                    onclick: () => {
                      const bad = d.rules.findIndex((x) => !x.f(r));
                      if (bad < 0) return ctx.won();
                      ctx.oops(`It cannot be ${r[0]}.`, d.rules[bad].t, 'shrink');
                      out.add(i);
                      draw();
                    },
                  },
                  d.pickLabel || 'This one!',
                ),
              ),
            ),
          ),
        );
    host.append(
      h(
        'div',
        { class: 'col' },
        h('h3', {}, 'What we know'),
        h(
          'ol',
          { class: 'rules' },
          d.rules.map((r) => h('li', { onclick: (e) => e.currentTarget.classList.toggle('done') }, r.t)),
        ),
      ),
      h('div', { class: 'scrollx' }, tb),
    );
    draw();
    return {
      reset: () => {
        out.clear();
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        if (d.rules.length === 1) {
          const i = d.rows.findIndex((r, k) => !d.rules[0].f(r) && !out.has(k)),
            r = d.rows[i < 0 ? 0 : i];
          if (i >= 0) out.add(i);
          draw();
          return say(
            h(
              'p',
              {},
              `Here is ${r[0]}: ${r[1]} plus ${r[2]} is ${r[1] + r[2]}. Take away ${r[3]}, and that is ${r[1] + r[2] - r[3]}. It matches, so cross it off. Now do the others the same way.`,
            ),
          );
        }
        d.rows.forEach((r, i) => {
          if (!d.rules[0].f(r)) out.add(i);
        });
        draw();
        say(
          h(
            'p',
            {},
            `Take the clues one at a time. The first one says: ${d.rules[0].t} That lets you cross these off. Now do the next clue.`,
          ),
        );
      },
    };
  },
  auto: (d) => [['click', `.th[data-i="${table.solve(d)}"]`]],
};

/* ---------- link: tie the clues together with string ---------- */
export const link = {
  solve: (d) => d.pairs.map((_, i) => i),
  mount(host, d, ctx) {
    const right = rng(d.seed || 11).mix(d.pairs.map((_, i) => i)),
      tied = {};
    let cur = null;
    const cols = ['#e8483f', '#2f7fd0', '#e8a91c', '#4a9a5a', '#b3366f', '#7a5bd6', '#1aa39a'],
      L = d.pairs.map((p, i) =>
        h(
          'button',
          {
            class: 'card ln l',
            type: 'button',
            'data-i': i,
            onclick: () => {
              cur = i;
              delete tied[i];
              audio.pop();
              ctx.clear();
              draw();
            },
          },
          h('i', { class: 'pinhead' }),
          p[0],
        ),
      ),
      R = right.map((j) =>
        h(
          'button',
          {
            class: 'card ln r',
            type: 'button',
            'data-i': j,
            onclick: () => {
              if (cur === null)
                return ctx.oops('Start on the left side.', 'Click a clue on the left, then what it goes with on the right.');
              for (const k in tied) if (tied[k] === j) delete tied[k];
              tied[cur] = j;
              cur = d.pairs.findIndex((_, i) => tied[i] === undefined);
              if (cur < 0) cur = null;
              audio.pluck();
              ctx.clear();
              draw();
            },
          },
          h('i', { class: 'pinhead' }),
          d.pairs[j][1],
        ),
      );
    const strings = svg('0 0 100 100', '', 'strings');
    strings.setAttribute('preserveAspectRatio', 'none');
    const board = h('div', { class: 'cork' }, h('div', { class: 'col' }, L), strings, h('div', { class: 'col' }, R));
    const draw = () => {
      L.forEach((b, i) => {
        b.setAttribute('aria-pressed', String(cur === i));
        b.style.setProperty('--pin', tied[i] === undefined ? '#cbb6a0' : cols[i % 7]);
      });
      R.forEach((b) => {
        const k = Object.keys(tied).find((x) => tied[x] === +b.dataset.i);
        b.style.setProperty('--pin', k === undefined ? '#cbb6a0' : cols[k % 7]);
      });
      requestAnimationFrame(() => {
        const box = strings.getBoundingClientRect();
        if (!box.height) return;
        const y = (b) => {
          const r = b.getBoundingClientRect();
          return ((r.top + r.height / 2 - box.top) / box.height) * 100;
        };
        strings.innerHTML = Object.entries(tied)
          .map(([a, b]) => {
            const y1 = y(L[a]),
              y2 = y(R.find((x) => +x.dataset.i === b));
            return `<path d="M0 ${y1} C40 ${y1 + 6} 60 ${y2 + 6} 100 ${y2}" fill="none" stroke="${cols[a % 7]}" stroke-width="4" vector-effect="non-scaling-stroke"/>`;
          })
          .join('');
      });
    };
    host.append(
      board,
      h(
        'div',
        { class: 'row mid' },
        btn(
          'It all ties up!',
          () => {
            const n = Object.keys(tied).length;
            if (n < d.pairs.length) return ctx.oops('There are some loose ends.', `You have tied up ${n} of ${d.pairs.length}.`);
            const bad = d.pairs.map((_, i) => i).filter((i) => tied[i] !== i);
            if (bad.length)
              return ctx.oops(
                `${bad.length} of these strings do not make sense.`,
                d.pairs[bad[0]][2] || `Look at "${d.pairs[bad[0]][0]}" again.`,
                'spin',
              );
            ctx.won();
          },
          'go serve',
        ),
      ),
    );
    draw();
    cur = 0;
    draw();
    return {
      reset: () => {
        for (const k in tied) delete tied[k];
        cur = 0;
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        const i = d.pairs.findIndex((_, k) => tied[k] !== k);
        if (i >= 0) {
          for (const k in tied) if (tied[k] === i) delete tied[k];
          tied[i] = i;
          draw();
          say(h('p', {}, `"${d.pairs[i][0]}" goes with "${d.pairs[i][1]}". ${d.pairs[i][2] || ''}`));
        }
      },
    };
  },
  auto: (d) => [
    ...d.pairs.flatMap((_, i) => [
      ['click', `.ln.l[data-i="${i}"]`],
      ['click', `.ln.r[data-i="${i}"]`],
    ]),
    ['click', '.serve'],
  ],
};

/* ---------- safe: work out the numbers from the wrong guesses ---------- */
const hits = (a, b) => {
  const place = [...a].filter((c, i) => c === b[i]).length,
    right = [...'0123456789'].reduce((s, c) => s + Math.min([...a].filter((x) => x === c).length, [...b].filter((x) => x === c).length), 0);
  return [right, place];
};
const NUM = ['None', 'One', 'Two', 'Three'];
export const safe = {
  words: ([r, p]) =>
    r === 0
      ? 'None of these numbers are in it.'
      : `${NUM[r]} of these numbers ${r === 1 ? 'is' : 'are'} in it, ${p === 0 ? `but in the wrong place` : p === r ? `and in the right place` : `and ${NUM[p].toLowerCase()} ${p === 1 ? 'is' : 'are'} in the right place`}.`,
  codes: () => {
    const l = [];
    for (let i = 0; i < 1000; i++) {
      const s = String(i).padStart(3, '0');
      if (new Set(s).size === 3) l.push(s);
    }
    return l;
  },
  // Start with a secret and add wrong guesses until only one code is left.
  make(r) {
    const all = safe.codes(),
      secret = r.pick(all);
    let left = all,
      tries = [],
      used = new Set();
    for (let t = 0; t < 400 && left.length > 1 && tries.length < 6; t++) {
      const g = r.pick(all),
        hh = hits(g, secret);
      if (used.has(g) || hh[0] === 3 || (hh[0] === 0 && tries.some((x) => hits(x, secret)[0] === 0))) continue;
      const nx = left.filter((c) => {
        const z = hits(g, c);
        return z[0] === hh[0] && z[1] === hh[1];
      });
      if (nx.length > left.length * 0.45 && left.length > 3) continue;
      if (nx.length === left.length) continue;
      left = nx;
      used.add(g);
      tries.push(g);
    }
    return { secret, tries };
  },
  fair: (d) => safe.solve(d) === d.secret && d.tries.length <= 5 && d.tries.some((t) => hits(t, d.secret)[0] === 0),
  solve: (d) =>
    only(
      safe.codes().filter((c) =>
        d.tries.every((t) => {
          const a = hits(t, c),
            b = hits(t, d.secret);
          return a[0] === b[0] && a[1] === b[1];
        }),
      ),
    ),
  mount(host, d, ctx) {
    const v = [0, 0, 0],
      ds = [0, 1, 2].map((k) =>
        h(
          'div',
          { class: 'wheel' },
          h('button', {
            type: 'button',
            class: 'wu',
            'data-w': k,
            'aria-label': `Number ${k + 1} up`,
            onclick: () => {
              v[k] = (v[k] + 1) % 10;
              tick();
            },
            html: '&#9650;',
          }),
          h('b', {}, '0'),
          h('button', {
            type: 'button',
            'aria-label': `Number ${k + 1} down`,
            onclick: () => {
              v[k] = (v[k] + 9) % 10;
              tick();
            },
            html: '&#9660;',
          }),
        ),
      ),
      tick = () => {
        audio.pop();
        ctx.clear();
        draw();
      },
      draw = () => ds.forEach((w, k) => (w.querySelector('b').textContent = v[k]));
    host.append(
      h(
        'div',
        { class: 'two' },
        h(
          'div',
          { class: 'col' },
          h('h3', {}, 'Codes that did not work'),
          h(
            'ul',
            { class: 'tries' },
            d.tries.map((t) =>
              h(
                'li',
                { onclick: (e) => e.currentTarget.classList.toggle('done') },
                h(
                  'b',
                  {},
                  [...t].map((c) => h('i', {}, c)),
                ),
                h('span', {}, safe.words(hits(t, d.secret))),
              ),
            ),
          ),
        ),
        h(
          'div',
          { class: 'col safebox' },
          h('div', { class: 'wheels' }, ds),
          btn(
            'Pull the handle',
            () => {
              const c = v.join('');
              if (c === d.secret) return ctx.won();
              const k = d.tries.findIndex((t) => {
                const a = hits(t, c),
                  b = hits(t, d.secret);
                return a[0] !== b[0] || a[1] !== b[1];
              });
              ctx.oops(
                'Clunk. It stays shut.',
                k < 0
                  ? 'All three numbers have to be different.'
                  : `If it were ${c}, then what it says about ${d.tries[k]} would be wrong.`,
                'spin',
              );
            },
            'go serve',
          ),
        ),
      ),
    );
    return {
      reset: () => {
        v.fill(0);
        ctx.clear();
        draw();
      },
      reveal: (say) => {
        const z = d.tries.find((t) => hits(t, d.secret)[0] === 0);
        say(
          h(
            'p',
            {},
            z
              ? `Start with ${z}. None of those numbers are in it, so cross ${[...z].join(', ')} out everywhere else. What is left?`
              : 'Pretend that the first number is right, and see if every line still makes sense.',
          ),
        );
      },
    };
  },
  auto: (d) => [...[...d.secret].flatMap((c, k) => Array(+c).fill(['click', `.wu[data-w="${k}"]`])), ['click', '.serve']],
};
for (const k of [search, grid, link, accuse, lie, map, table, order, truth, lab]) k.wide = true;
export const KINDS = { search, lie, order, lab, accuse, match, map, grid, truth, cipher, table, link, safe };
