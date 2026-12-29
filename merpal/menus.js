// Everything she can leaf through: her pals, the book, what beats what, and the map. Each page is made from her save (o.prog), and put on the screen with o.show.
import { h, btn, panel, first } from '../js/ui.js';
import * as audio from '../js/audio.js';
import { PALS, KINDS, MOVES, TYPES, COMBOS, RARE, MOODS, ITEMS } from './dex.js';
import { stats, nameOf, need, TOP, NICK } from './grow.js';
import { portrait } from './pals.js';
import { badgeEl } from './view.js';
import { snackEl } from './fight.js';
import { ground } from './places.js';
import { AREAS } from './region.js';
import { had, TEAM } from './save.js';
import { PIECES, WORLDS } from './far.js';
import { PIECE } from './places2.js';
import { tickets } from './world.js';
const TAB = {
  team: '<svg viewBox="0 0 40 40"><path d="M4 22C10 10 24 9 31 19L37 12V31L31 25C24 34 10 33 4 22Z" fill="currentColor"/><circle cx="13" cy="20" r="2.600" fill="#fff6f0"/></svg>',
  book: '<svg viewBox="0 0 40 40"><path d="M20 10C15 6.500 9 6 4.500 7V31.500C9 30.500 15 31 20 34.500C25 31 31 30.500 35.500 31.500V7C31 6 25 6.500 20 10Z" fill="currentColor"/><path d="M20 11V33" stroke="#fff6f0" stroke-width="2.500"/></svg>',
  types:
    '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 10A13 13 0 0 1 33 18M34 25A13 13 0 0 1 12 31M7 27A13 13 0 0 1 8 14"/><path d="M34 11V19H26M20 33H12V25M2 18L8 13L13 19"/></svg>',
  map: '<svg viewBox="0 0 40 40"><path d="M4 9L14 5L26 9L36 5V31L26 35L14 31L4 35Z" fill="currentColor"/><path d="M14 6V30M26 10V34" stroke="#fff6f0" stroke-width="2.500"/></svg>',
};
const PEN = '<svg viewBox="0 0 24 24"><path d="M4 20L5.500 14.500L16.500 3.500L20.500 7.500L9.500 18.500Z" fill="currentColor"/></svg>';
const xpBar = (p) =>
  h('span', { class: 'mp-xp' }, h('i', { style: `width:${p.lv >= TOP ? 100 : Math.round((p.xp / need(p.lv)) * 100)}%` }));
export class Menus {
  constructor(o) {
    Object.assign(this, o);
    this.tab = 'team';
  }
  open(tab = this.tab) {
    this.tab = tab;
    const P = this.prog(),
      body = { team: () => this.team(P), book: () => this.book(P), types: () => this.types(P), map: () => this.map(P) }[tab]();
    this.page(
      h(
        'div',
        { class: 'mp-tabs', role: 'tablist' },
        Object.keys(TAB).map((k) =>
          h(
            'button',
            {
              type: 'button',
              role: 'tab',
              'aria-selected': String(k === tab),
              'aria-label': { team: 'My pals', book: 'The book', types: 'What beats what', map: 'The map' }[k],
              onclick: () => {
                audio.pluck();
                this.open(k);
              },
            },
            h('i', { html: TAB[k] }),
            h('span', {}, { team: 'Pals', book: 'Book', types: 'Types', map: 'Map' }[k]),
          ),
        ),
      ),
      h('div', { class: 'mp-body' }, body),
    );
    // The map begins with the world that she is in.
    if (tab === 'map') document.querySelector('.mp-book h2.here')?.scrollIntoView({ block: 'start' });
  }
  page(...k) {
    this.show(
      h(
        'div',
        { class: 'panelwrap' },
        h(
          'div',
          { class: 'panel mp-book', role: 'dialog' },
          h('button', {
            type: 'button',
            class: 'mp-x',
            'aria-label': 'Close',
            html: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>',
            onclick: () => this.close(),
          }),
          ...k,
        ),
      ),
      { esc: () => this.close() },
    );
  }
  card(p, fn, cls = '') {
    return h(
      'button',
      {
        type: 'button',
        class: `mp-card ${cls}`,
        style: `--c:${TYPES[PALS[p.k].t].color}`,
        onclick: () => {
          audio.pluck();
          fn(p);
        },
      },
      portrait(p.k, 84, { odd: p.odd }),
      h('b', {}, nameOf(p)),
      h('span', { class: 'lv' }, String(p.lv)),
      badgeEl(PALS[p.k].t, 26),
      xpBar(p),
    );
  }
  team(P) {
    const snacks = Object.entries(P.items).filter(([, n]) => n > 0),
      // Things that belong to the story: what the clock needs, until it goes, and tickets, until they are used.
      own = P.flags.includes('clock') ? [] : Object.keys(PIECES).filter((k) => P.flags.includes(k)),
      n1 = P.flags.includes('top') ? 0 : tickets(P.flags),
      piece = (k) => {
        const c = h('canvas', { width: 88, height: 88, style: 'width:44px;height:44px' }),
          g = c.getContext('2d');
        g.translate(44, k === 'garibaldi' ? 42 : 64);
        PIECE[k](g, 0, 0.72);
        return c;
      };
    return [
      h(
        'div',
        { class: 'mp-team' },
        P.team.map((p) => this.card(p, () => this.one(p))),
        Array.from({ length: TEAM - P.team.length }, () => h('span', { class: 'mp-card none' })),
      ),
      snacks.length || own.length || n1
        ? [
            h('h2', {}, 'In your bag'),
            h(
              'div',
              { class: 'mp-bag' },
              own.map((k) => h('div', {}, piece(k), h('span', {}, h('b', {}, PIECES[k].name), h('small', {}, PIECES[k].say)))),
              n1
                ? h(
                    'div',
                    {},
                    snackEl('ticket', 44),
                    h('span', {}, h('b', {}, `Tickets × ${n1}`), h('small', {}, 'Twelve of them get you into the Big Top.')),
                  )
                : null,
              snacks.map(([k, n]) =>
                h('div', {}, snackEl(k, 44), h('span', {}, h('b', {}, `${ITEMS[k].name} × ${n}`), h('small', {}, ITEMS[k].say))),
              ),
            ),
          ]
        : null,
      P.box.length ? h('h2', {}, 'At home in the reef') : null,
      h(
        'div',
        { class: 'mp-reef' },
        P.box.map((p) =>
          h(
            'button',
            {
              type: 'button',
              class: 'mp-mini',
              'aria-label': `${nameOf(p)}, level ${p.lv}`,
              title: nameOf(p),
              onclick: () => {
                audio.pluck();
                this.one(p);
              },
            },
            portrait(p.k, 62, { odd: p.odd }),
            h('span', { class: 'lv' }, String(p.lv)),
          ),
        ),
      ),
    ];
  }
  // One of them, up close.
  one(p, ask) {
    const P = this.prog(),
      d = PALS[p.k],
      s = stats(p),
      i = P.team.indexOf(p),
      top = { max: 330, atk: 185, def: 185, spd: 185 },
      name = h('b', {}, nameOf(p)),
      pen = h('button', {
        type: 'button',
        class: 'mp-pen',
        'aria-label': 'Give it another name',
        title: 'Give it another name',
        html: PEN,
        onclick: () => {
          const inp = h('input', {
              type: 'text',
              maxlength: String(NICK),
              value: p.nick || '',
              placeholder: d.name,
              'aria-label': 'Its name',
              autocomplete: 'off',
              spellcheck: 'false',
            }),
            done = () => {
              const t = inp.value
                .replace(/[^\p{L}\p{N} .'!?-]/gu, '')
                .trim()
                .slice(0, NICK);
              if (t && t !== d.name) p.nick = t;
              else delete p.nick;
              this.changed();
              this.one(p);
            };
          inp.onkeydown = (e) => {
            e.stopPropagation();
            if (e.key === 'Enter') done();
            if (e.key === 'Escape') this.one(p);
          };
          inp.onblur = done;
          name.replaceWith(inp);
          pen.remove();
          inp.focus();
        },
      });
    const move = () => {
      if (i >= 0) {
        if (P.team.length < 2) return null;
        return [
          i
            ? btn('Go first', () => {
                P.team.splice(i, 1);
                P.team.unshift(p);
                this.changed();
                this.open('team');
              })
            : null,
          btn(
            'Stay at home',
            () => {
              P.team.splice(i, 1);
              P.box.push(p);
              this.changed();
              this.open('team');
            },
            'go soft',
          ),
        ];
      }
      return btn('Take along', () => {
        if (P.team.length < TEAM) {
          P.box.splice(P.box.indexOf(p), 1);
          P.team.push(p);
          this.changed();
          return this.open('team');
        }
        this.one(p, true);
      });
    };
    this.page(
      h(
        'div',
        { class: 'mp-body mp-one', style: `--c:${TYPES[d.t].color}` },
        h(
          'div',
          { class: 'mp-big' },
          portrait(p.k, 190, { odd: p.odd }),
          h('div', { class: 'mp-name' }, badgeEl(d.t, 30), name, pen, h('span', { class: 'lv' }, String(p.lv))),
          xpBar(p),
          h('p', {}, d.about),
          ...(d.be || [])
            .filter(() => p.lv < TOP)
            .slice(0, 1)
            .map(([, , hint]) => h('p', { class: 'mp-hint' }, hint)),
        ),
        h(
          'div',
          {},
          ask
            ? [
                h('h2', {}, 'Who stays at home instead?'),
                h(
                  'div',
                  { class: 'mp-reef' },
                  P.team.map((q, j) =>
                    h(
                      'button',
                      {
                        type: 'button',
                        class: 'mp-mini',
                        'aria-label': nameOf(q),
                        title: nameOf(q),
                        onclick: () => {
                          P.box.splice(P.box.indexOf(p), 1, q);
                          P.team[j] = p;
                          this.changed();
                          this.open('team');
                        },
                      },
                      portrait(q.k, 72, { odd: q.odd }),
                      h('span', { class: 'lv' }, String(q.lv)),
                    ),
                  ),
                ),
              ]
            : [
                h(
                  'div',
                  { class: 'mp-stats' },
                  [
                    ['max', 'Health'],
                    ['atk', 'Power'],
                    ['def', 'Armor'],
                    ['spd', 'Speed'],
                  ].map(([k, n]) => [
                    h('span', {}, n),
                    h('span', { class: 'st' }, h('i', { style: `width:${Math.min(100, (s[k] / top[k]) ** 0.7 * 100)}%` })),
                    h('b', {}, String(s[k])),
                  ]),
                ),
                h(
                  'div',
                  { class: 'mp-learnt' },
                  p.mv.map((m) => this.moveCard(m)),
                ),
                h(
                  'div',
                  { class: 'row mid' },
                  move(),
                  P.items.cake > 0 && p.lv < TOP ? btn(`Give it cake (${P.items.cake})`, () => this.cake(p), 'go soft') : null,
                  btn('Back', () => this.open('team'), 'linkish'),
                ),
              ],
        ),
      ),
    );
  }
  moveCard(m, fn) {
    const q = MOVES[m];
    return h(
      fn ? 'button' : 'div',
      { ...(fn ? { type: 'button', onclick: fn } : {}), class: 'mp-mc', style: `--c:${TYPES[q.type]?.color || '#b9a8c4'}` },
      badgeEl(q.type, 30),
      h('b', {}, q.name),
      h(
        'span',
        { class: 'cost' },
        Array.from({ length: q.c }, () => h('i')),
      ),
      h('small', {}, q.say),
    );
  }
  book(P) {
    return [
      h('h2', { class: 'mp-count' }, `${had(P)} of ${KINDS.length}`),
      h(
        'div',
        { class: 'mp-dex' },
        KINDS.map((k) => {
          const n = P.book[k] || 0;
          return h(
            'button',
            {
              type: 'button',
              class: `mp-mini b${Math.min(2, n)}`,
              disabled: !n,
              'aria-label': n ? PALS[k].name : 'Nobody has seen this one yet',
              title: n ? PALS[k].name : '?',
              onclick: () => {
                audio.pluck();
                this.entry(k);
              },
            },
            n ? portrait(k, 62, { dark: n < 2, odd: n > 2 }) : h('span', { class: 'q' }, '?'),
          );
        }),
      ),
    ];
  }
  entry(k) {
    const P = this.prog(),
      d = PALS[k],
      n = P.book[k] || 0,
      own = n > 1;
    this.page(
      h(
        'div',
        { class: 'mp-body mp-one', style: `--c:${TYPES[d.t].color}` },
        h(
          'div',
          { class: 'mp-big' },
          portrait(k, 200, { dark: !own, odd: n > 2 }),
          h('div', { class: 'mp-name' }, badgeEl(d.t, 30), h('b', {}, d.name)),
        ),
        h(
          'div',
          {},
          h('p', { class: 'mp-rare' }, d.from ? null : RARE[d.rare]),
          h('p', {}, own ? d.about : 'You have met it, but it has never been your friend.'),
          d.mood ? h('p', { class: 'mp-hint' }, `${MOODS[d.mood].name}. ${MOODS[d.mood].hint}`) : null,
          own
            ? (d.be || []).map(([to, , hint]) =>
                h('div', { class: 'mp-next' }, portrait(to, 74, { dark: !(P.book[to] > 1) }), h('p', {}, hint)),
              )
            : null,
          h('div', { class: 'row mid' }, first(btn('Back', () => this.open('book'), 'linkish'))),
        ),
      ),
    );
  }
  // The ring: each pair beats the next one. And below it, every combination that she has found so far.
  types(P) {
    const R = [
        ['spark', 'kelp'],
        ['current', 'glow'],
        ['shell', 'ink'],
      ],
      arrow = () =>
        h('i', {
          class: 'ar',
          html: '<svg viewBox="0 0 40 24"><path d="M3 12H32M23 3L34 12L23 21" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        }),
      pair = (p) =>
        h(
          'span',
          { class: 'pr' },
          p.map((t) => h('span', {}, badgeEl(t, 50), h('b', {}, TYPES[t].name))),
        );
    return [
      h('div', { class: 'mp-ring' }, pair(R[0]), arrow(), pair(R[1]), arrow(), pair(R[2]), arrow(), pair(R[0])),
      h('h2', {}, 'Two moves in a row on the same enemy'),
      h(
        'div',
        { class: 'mp-combos' },
        Object.entries(COMBOS).map(([k, c]) => {
          const [a, b] = k.split('+'),
            on = P.combos.includes(c.name);
          return h(
            'div',
            { class: `mp-cb${on ? '' : ' off'}` },
            badgeEl(on ? a : null, 34),
            badgeEl(on ? b : null, 34),
            h('span', {}, h('b', {}, on ? c.name : '?'), on ? h('small', {}, c.does) : null),
          );
        }),
      ),
    ];
  }
  // go: at the tent, she can ride a current to any place that she has been to.
  map(P, go = null) {
    // One world after the other. A world where she has never been is only a name with a question mark.
    const O = Object.values(AREAS),
      here = this.where(),
      known = WORLDS.filter((w) => w.id === 1 || O.some((a) => a.world === w.id && P.been.includes(a.id)));
    return known.map((w) => [
      known.length > 1 ? h('h2', { class: here.some((q) => AREAS[q.a]?.world === w.id) ? 'here' : '' }, w.name) : null,
      this.maps(
        P,
        O.filter((a) => a.world === w.id).map((a) => a.id),
        here,
        go,
      ),
    ]);
  }
  maps(P, ids, here, go) {
    return h(
      'div',
      { class: 'mp-map' },
      ids.map((id) => {
        const been = P.been.includes(id),
          a = AREAS[id],
          c = h('canvas', { class: 'mp-mapc' });
        if (been)
          setTimeout(() => {
            const k = 300 / (a.w * 100),
              g = ground(a, k * 2, 0);
            c.width = g.width;
            c.height = g.height;
            const q = c.getContext('2d'),
              u = 100 * k * 2;
            q.drawImage(g, 0, 0);
            a.rows.forEach((r, y) =>
              [...r].forEach((t, x) => {
                const f = { T: '#3f8f45', ',': '#0002', ';': '#0003' }[t];
                if (!f) return;
                q.fillStyle = f;
                q.beginPath();
                q.arc((x + 0.5) * u, (y + 0.5) * u, u * 0.62, 0, 7);
                q.fill();
              }),
            );
          });
        return h(
          go && been ? 'button' : 'div',
          { ...(go && been ? { type: 'button', onclick: () => go(id) } : {}), class: `mp-pl${been ? '' : ' off'}` },
          been ? c : h('span', { class: 'q' }, '?'),
          h('b', {}, been ? a.name : ''),
          h(
            'span',
            { class: 'who' },
            here.filter((w) => w.a === id).map((w) => w.face()),
          ),
        );
      }),
    );
  }
  travel(go) {
    this.page(h('div', { class: 'mp-body' }, h('h2', {}, 'Where should the current take you?'), this.map(this.prog(), go)));
  }
}
export { panel };
