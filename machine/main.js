// The Machine Below: put the old parts back, press go, and get the crabs out.
import { hide, menu, show, store, toast } from '../js/frame.js';
import { follow, fromList, spot } from '../js/drag.js';
import { Machine, PARTS, SHELLS, DT, fits } from './sim.js';
import { ROOMS as BIG, NOTE, HALLS as BIGHALLS } from './levels.js';
import { LITTLE } from './little.js';
import { young, tell } from '../js/young.js';
import { U, part, icon, crab, STUFFS, cave, sandy, lift, steel, spout } from './art.js';
import { film, CARVED } from './story.js';
import { $, h, btn, panel, first, sounds, maker, playBtn, corners, chaptersBtn } from '../js/ui.js';
import { save } from '../js/store.js';
import { count1 as earn } from '../js/feats.js';
import { home } from '../js/boot.js';
import * as audio from '../js/audio.js';
import { play } from '../action/sfx.js';
import { face } from '../js/party.js';
import { workshop, WRENCH } from './editor.js';
import * as made from './made.js';

// The little one has rooms of her own.
const small1 = young(),
  ROOMS = small1 ? LITTLE : BIG,
  HALLS = small1 ? [['', LITTLE.length]] : BIGHALLS;
const KEY = small1 ? 'mermaid-young-machine/v1' : 'mermaid-machine/v1',
  fresh = () => ({ v: 1, best: {}, at: 0, films: [], tries: {}, unlockAll: false });
let prog;
try {
  prog = { ...fresh(), ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
} catch {
  prog = fresh();
}
// Some rooms are not what they were. Whoever got through the old one still has the new one ahead, also with a save from before.
for (const r of ROOMS)
  if (r.fresh && !prog.fresh?.includes(r.id)) {
    delete prog.best[r.id];
    delete prog.tries?.[r.id];
  }
const keep = () => store(KEY, prog);
const NS = 'http://www.w3.org/2000/svg',
  el = (tag, at = {}, html = '') => {
    const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]);
    if (html) e.innerHTML = html;
    return e;
  };
const ov = $('#overlay'),
  board = $('#mk-board'),
  tray = $('#mk-tray'),
  top = $('#mk-top'),
  game = $('#game');
const TRI =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.2v15.6c0 1.2 1.300 2 2.400 1.300l12.300-7.800c1-.6 1-2 0-2.600L8.400 2.900C7.300 2.200 6 3 6 4.200Z" fill="currentColor"/></svg>',
  OK1 =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8 21L17 30L33 11" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  SQ = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/></svg>',
  FAST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5 L12 12 L3 19Z M12 5 L21 12 L12 19Z" fill="currentColor"/></svg>',
  BIN =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 11a7 7 0 1 1 2 6M5 5v6h6" stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  BULB =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-4 12.700V18h8v-3.300A7 7 0 0 0 12 2ZM8.500 19.500h7V21a1.500 1.500 0 0 1-1.500 1.500h-4A1.500 1.500 0 0 1 8.500 21Z" fill="currentColor"/></svg>',
  TURN = 'M-9 -4 A10 10 0 1 1 -8 6 M-10 -11 V-3 H-2';
const total = () => ROOMS.reduce((n, r) => n + Math.min(waiting(r), prog.best[r.id] || 0), 0),
  waiting = (r) => r.things.filter((o) => o[0] === 'hatch').reduce((n, o) => n + o[4].n, 0),
  ALL = ROOMS.reduce((n, r) => n + waiting(r), 0),
  open = (i) => prog.unlockAll || i === 0 || !!prog.best[ROOMS[i - 1].id] || !!prog.best[ROOMS[i].id];
let room = null,
  at = 0,
  placed = [],
  m = null,
  running = false,
  fast = false,
  picked = null,
  drag = null,
  left = 0,
  last = 0,
  view = null,
  won = null,
  idle = 0,
  been = new Set(),
  falls = 0,
  hintAt = 0,
  taught = '',
  own = null;

// What she has earned here goes into the same wardrobe as everything else. The adventure keeps the list.
const count1 = (k, n) => small1 || earn(k, n);

/* ---------- cards ---------- */
const CR = () => `<svg viewBox="-26 -32 62 54" aria-hidden="true">${crab(0)}</svg>`,
  count = (n, of) => h('span', { class: 'mk-n', html: `${CR()}<b>${n}${of ? `<i>/${of}</i>` : ''}</b>` });
function title() {
  halt();
  own = null;
  shop.leave();
  game.classList.add('fullstage');
  room = null;
  view = null;
  board.replaceChildren();
  board.append(scene());
  const on = Object.keys(prog.best).length > 0;
  show(
    [
      h('h1', { class: 'wordmark quest' }, h('span', {}, small1 ? 'Machines' : 'The Machine'), small1 ? null : h('span', {}, 'Below')),
      h('p', { class: 'sub' }, on ? count(total(), ALL) : small1 ? '' : 'A whole town is trapped down here.'),
      h(
        'div',
        { class: 'row starts' },
        playBtn(() => (save.look && save.name ? begin() : make())),
        on || prog.unlockAll ? chaptersBtn(rooms) : null,
        !small1 && (on || prog.unlockAll || made.got().length)
          ? h('button', {
              type: 'button',
              class: 'go soft pict',
              html: `${WRENCH}<span>Workshop</span>`,
              onclick: () => {
                audio.wake();
                shop.shelf();
              },
            })
          : null,
      ),
      ...corners(home, () => settings(title), on || (save.look && save.name) ? () => make(title) : null),
    ],
    { cls: 'title light', esc: home },
  );
}
const make = (back) =>
  show(
    maker({
      heading: back ? 'My mermaid' : 'Who is going down there?',
      needName: true,
      start: !back,
      done: back || begin,
      back: back || title,
    }),
    { esc: back || title },
  );
const begin = () =>
  reel('quake', () =>
    enter(
      Math.max(
        0,
        ROOMS.findIndex((r, i) => open(i) && !prog.best[r.id]),
      ),
    ),
  );
function reel(id, then) {
  if (small1 || !id || prog.films.includes(id)) return then();
  halt();
  menu.esc = null;
  film(ov, [id], () => {
    prog.films.push(id);
    keep();
    hide();
    then();
  });
}
// The machine itself: five great wheels. The rooms of a wheel hang under it, and it turns once they are done.
const hallOf = HALLS.map(([name, n], i) => {
    const from = HALLS.slice(0, i).reduce((k, [, q]) => k + q, 0);
    return { name, from, to: from + n };
  }),
  turns = (h1) => ROOMS.slice(h1.from, h1.to).every((r) => prog.best[r.id]);
const great = (on, n = 14) =>
  `<svg viewBox="-60 -60 120 120" aria-hidden="true"><g class="mk-great${on ? ' on' : ''}">${Array.from({ length: n }, (_, i) => `<rect x="-6" y="-57" width="12" height="20" rx="3" transform="rotate(${(i * 360) / n})"/>`).join('')}<circle r="44"/><circle r="29" class="in"/><path d="M0 -36 V36 M-36 0 H36" class="sp"/><circle r="10"/></g></svg>`;
const WHEELS = 5,
  lamps = (n) => Array.from({ length: 9 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('');
function rooms() {
  halt();
  const card = (r, i) => {
      const of = waiting(r),
        n = Math.min(of, prog.best[r.id] || 0),
        b = h(
          'button',
          {
            type: 'button',
            class: 'mk-room' + (n >= of ? ' full' : ''),
            onclick: () => {
              audio.wake();
              enter(i);
            },
          },
          h('i', {}, String(i + 1)),
          h('b', {}, open(i) ? r.title : ''),
          n ? count(n, of) : h('span', { class: 'mk-n' }),
        );
      b.disabled = !open(i);
      return b;
    },
    now1 = hallOf.findIndex((q) => !turns(q));
  show(
    [
      panel(
        'wide',
        h('h1', {}, 'Chapters'),
        small1
          ? null
          : h('div', {
              class: 'mk-wheels',
              'aria-label': `${hallOf.slice(0, WHEELS).filter(turns).length} of ${WHEELS} wheels are turning`,
              html: hallOf
                .slice(0, WHEELS)
                .map((q) => great(turns(q)))
                .join(''),
            }),
        hallOf.map((q, i) => {
          const far = !small1 && i >= WHEELS,
            shut = !open(q.from);
          if (far && !open(31)) return null;
          return [
            i === WHEELS && far
              ? h(
                  'div',
                  { class: 'mk-nine' },
                  h('h2', {}, 'The nine towns'),
                  h('div', { class: 'mk-lights', 'aria-hidden': 'true', html: lamps(hallOf.slice(WHEELS).filter(turns).length) }),
                )
              : null,
            h(
              'section',
              { class: 'mk-hall' + (shut ? ' shut' : '') },
              h('h2', {}, q.name),
              far && shut
                ? null
                : h(
                    'div',
                    { class: 'mk-rooms' },
                    ROOMS.slice(q.from, q.to).map((r, k) => card(r, q.from + k)),
                  ),
            ),
          ];
        }),
        h('div', { class: 'row' }, btn('Back', room ? back : title, 'linkish')),
      ),
      ...corners(home, () => settings(rooms)),
    ],
    { esc: room ? back : title },
  );
  if (now1 > 0) [...ov.querySelectorAll('.mk-hall')].at(now1)?.scrollIntoView({ block: 'center' });
}
const back = () => hide();
function pause() {
  if (!ov.hidden) return;
  if (running) stop();
  show(
    [
      panel(
        'small',
        h('h1', {}, 'Paused'),
        h(
          'div',
          { class: 'row mid' },
          playBtn(back),
          shop.on
            ? btn('Workshop', shop.shelf, 'go soft')
            : own
              ? btn(own.test ? 'Back to building' : 'Workshop', own.back, 'go soft')
              : chaptersBtn(rooms),
        ),
      ),
      ...corners(
        home,
        () =>
          settings(() => {
            hide();
            pause();
          }),
        () =>
          make(() => {
            hide();
            pause();
          }),
      ),
    ],
    { esc: back },
  );
}
function settings(done) {
  const un = h(
      'button',
      {
        class: 'pill',
        type: 'button',
        'aria-pressed': String(prog.unlockAll),
        onclick: () => {
          prog.unlockAll = !prog.unlockAll;
          keep();
          un.setAttribute('aria-pressed', String(prog.unlockAll));
        },
      },
      'Open every room',
    ),
    wipe = h(
      'div',
      { class: 'row' },
      btn(
        'Start over from the beginning',
        () =>
          wipe.replaceChildren(
            h('b', {}, 'This erases all progress in this game. The other games are not touched.'),
            btn('Yes, erase it', () => {
              prog = fresh();
              keep();
              title();
            }),
            btn('Keep it', () => settings(done), 'go soft'),
          ),
        'linkish',
      ),
    );
  show(
    panel(
      '',
      h('h1', {}, 'Settings'),
      sounds(),
      h('h2', {}, 'For parents'),
      h('p', {}, 'Teaches planning, testing and fixing. Most rooms have more than one solution.'),
      h('h2', {}, 'Progress'),
      h('p', {}, `${total()} of ${ALL} crabs are out. ${Object.keys(prog.best).length} of ${ROOMS.length} rooms are done.`),
      h('div', { class: 'row' }, un),
      wipe,
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', done))),
    ),
    { esc: done },
  );
}

/* ---------- the picture ---------- */
function scene() {
  const s = el('svg', { viewBox: '0 0 960 576', preserveAspectRatio: 'xMidYMid slice', class: 'mk-far' }),
    rows = Array.from({ length: 12 }, (_, y) => (y < 9 ? '.'.repeat(20) : '#'.repeat(20)));
  s.innerHTML =
    cave(rows) +
    [
      [560, 0, 1],
      [640, 1, -1],
      [712, 2, -1],
      [800, 3, -1],
      [880, 4, -1],
    ]
      .map(([x, i, d]) => `<g transform="translate(${x} 414) scale(${1.3 * d} 1.3)">${crab(i)}</g>`)
      .join('');
  return s;
}
const set = (n, k, v) => {
  const q = (n._s ||= {});
  if (q[k] !== v) {
    q[k] = v;
    if (k[0] === '.') n.style[k.slice(1)] = v;
    else n.setAttribute(k, v);
  }
};
class View {
  constructor() {
    // some rooms are bigger than others
    this.w = room.map[0].length;
    this.h = room.map.length;
    game.style.setProperty('--mw', this.w);
    game.style.setProperty('--mh', this.h);
    this.svg = el('svg', { viewBox: `0 0 ${this.w * U} ${this.h * U}`, class: 'mk-svg', role: 'img', 'aria-label': 'The room' });
    this.back = h('canvas', { class: 'mk-back', 'aria-hidden': 'true' });
    this.stuff = h('div', { class: 'mk-stuff', 'aria-hidden': 'true' });
    board.replaceChildren(h('div', { class: 'mk-pic' }, this.back, this.svg, this.stuff));
    this.paint();
    for (const k of ['cables', 'lifts', 'things', 'sand', 'mine', 'fx', 'ghost']) this.svg.append((this[k] = el('g', { class: 'l-' + k })));
    this.nodes = new Map();
    this.hand = null;
    this.wires();
  }
  // Something about the room itself has changed.
  again() {
    this.paint(true);
    this.wires();
    for (const n of this.fx.children) n.remove();
  }
  wires() {
    this.cables.replaceChildren();
    const net = {};
    room.things.forEach((o) => {
      const n = o[4]?.net;
      if (n !== undefined) (net[n] ||= []).push([(o[1] + PARTS[o[0]].size[0] / 2) * U, (o[2] + PARTS[o[0]].size[1] / 2) * U]);
    });
    for (const n in net) {
      const P = net[n].sort((a, b) => a[0] - b[0]);
      let d = '';
      for (let i = 1; i < P.length; i++) {
        const [a, b] = [P[i - 1], P[i]];
        d += `M${a[0]} ${a[1]} H${(a[0] + b[0]) / 2} V${b[1]} H${b[0]}`;
      }
      this.cables.append(el('path', { d, class: 'cab', 'data-net': n }), el('path', { d, class: `cab in c${n}`, 'data-net': n }));
    }
    // A pipe: where it goes in, where it comes out, and the way between them, each in its own color.
    const COL = ['#4fae8f', '#c9823f', '#7a6bd0'];
    let pn = 0;
    const ends = {};
    room.things.forEach((o) => {
      if (o[0] !== 'pipe') return;
      const [x, y, w = 0] = o[4].to,
        key = [x, y].join(),
        c = COL[pn++ % 3],
        A = [(o[1] + 0.5) * U, (o[2] + 0.5) * U],
        B = [(x + 0.5) * U, (y + 0.5) * U],
        mid = Math.min(11.6 * U, Math.max(A[1], B[1]) + (w === 3 ? 34 : 22) + pn * 9),
        d = `M${A[0]} ${A[1]} V${mid} H${B[0]} V${B[1]}`;
      this.cables.append(el('path', { d, class: 'pipe1' }), el('path', { d, class: 'pipe2', stroke: c }));
      if (!ends[key]) {
        ends[key] = 1;
        this.cables.append(el('g', { transform: `translate(${x * U} ${y * U})` }, spout(w, c)));
      }
    });
    room.things.forEach((o) => {
      if (o[0] === 'lifts') {
        const m0 = o[4],
          X = [o[1], m0.x2].map((x) => (x + 1) * U),
          Y = (o[2] - 1.15) * U;
        this.cables.append(
          el('path', { d: `M${X[0]} ${Y} H${X[1]}`, stroke: '#c3cbdd', 'stroke-width': 4 }),
          el('circle', { cx: X[0], cy: Y, r: 15, fill: '#8a95b0', stroke: '#1b2036', 'stroke-width': 5 }),
          el('circle', { cx: X[1], cy: Y, r: 15, fill: '#8a95b0', stroke: '#1b2036', 'stroke-width': 5 }),
        );
      }
    });
  }
  // The cave never changes, so it is painted once, underneath everything else.
  paint(anew = false) {
    const r = this.svg.getBoundingClientRect(),
      d = Math.min(2, devicePixelRatio || 1),
      W1 = Math.round(r.width * d),
      H1 = Math.round(r.height * d);
    this.s1 = r.width / (this.w * U) || 1;
    if (!W1 || (this.back.width === W1 && !anew)) return;
    const i = new Image(),
      turn1 = (this.turn1 = (this.turn1 || 0) + 1);
    i.onload = () => {
      if (turn1 !== this.turn1) return;
      this.back.width = W1;
      this.back.height = H1;
      this.back.getContext('2d').drawImage(i, 0, 0, W1, H1);
    };
    i.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        `<svg xmlns="${NS}" viewBox="0 0 ${this.w * U} ${this.h * U}" width="${W1}" height="${H1}">${cave(room.map)}</svg>`,
      );
    if (anew) return;
    for (const [k, n] of this.nodes || [])
      if (k[0] === 'b') {
        n.remove();
        this.nodes.delete(k);
      }
  }
  node(key, layer, make) {
    let n = this.nodes.get(key);
    if (!n) {
      n = make();
      n._k = key;
      this[layer].append(n);
      this.nodes.set(key, n);
    }
    n._t = this.n;
    return n;
  }
  // Everything as it is right now.
  draw(t) {
    this.n = (this.n || 0) + 1;
    for (const d of m.things) this.thing(d, t);
    let s = '';
    for (const q of m.sand) s += q.x0 + ',' + q.y0 + ';';
    if (s !== this.s) {
      this.s = s;
      this.sand.innerHTML = m.sand.map((q) => sandy(q.x0, q.y0)).join('');
    }
    for (const b of m.bodies) this.body(b, t);
    for (const [k, n] of this.nodes)
      if (n._t !== this.n) {
        n.remove();
        this.nodes.delete(k);
      }
    this.cables.querySelectorAll('.cab').forEach((c) => c.classList.toggle('on', m.on.has(+c.dataset.net) || m.live.has(+c.dataset.net)));
    this.svg.classList.toggle('still', !running);
  }
  thing(d, t) {
    const mine = !d.fixed,
      key = d.key || (d.key = `${mine ? 'p' : 'f'}${d.t}${d.x},${d.y},${d.turn}`),
      layer = SHELLS.includes(d.t) || d.t === 'step' ? 'mine' : mine ? 'mine' : 'things';
    if (d.t === 'lifts') {
      d.shapes.forEach((q, i) => {
        const n = this.node(key + i, 'lifts', () =>
          el('g', {}, `<path class="rope" stroke="#c3cbdd" stroke-width="4"/><g class="deck">${lift(steel)}</g>`),
        );
        set(n.lastChild, 'transform', `translate(${q.x0 * U} ${q.y0 * U})`);
        set(n.firstChild, 'd', `M${(q.x0 + 1) * U} ${(d.y - 1.15) * U} V${(q.y0 - 0.7) * U}`);
      });
      return;
    }
    const n = this.node(key, layer, () => {
        const g = el(
          'g',
          { transform: `translate(${d.x * U} ${d.y * U})`, class: 'pt p-' + d.t + (mine ? ' mine' : '') },
          part(d.t, d.turn, mine) +
            // what it will let go, right where it will let it go
            (d.t === 'vent' && d.kind
              ? `<g class="held"><path d="M12 38 Q2 52 5 66 M36 38 Q46 52 43 66" fill="none" stroke="#8a95b0" stroke-width="6" stroke-linecap="round"/><g transform="translate(24 72)">${STUFFS[d.kind]()}</g></g>`
              : ''),
        );
        g._q = {};
        for (const c of [
          'spin',
          'arm',
          'squash',
          'run',
          'door',
          'pad',
          'mk-gl',
          'lamp',
          'lit',
          'here',
          'wind',
          'pile',
          'eyes',
          'mk-lid.l',
          'mk-lid.r',
          'swing',
          'arms',
          'hand1',
          'slice',
          'held',
        ])
          g._q[c] = g.querySelector('.' + c);
        return g;
      }),
      q = n._q,
      on = m.power(d);
    switch (d.t) {
      case 'fan':
        d.r = (d.r || 0) + (on && running ? 13 : 0);
        set(q.spin, 'transform', `rotate(${d.r} 48 48)`);
        set(q.wind, '.opacity', on && running ? 0.35 + 0.35 * Math.sin(t * 9) : 0.4);
        break;
      case 'lever':
        set(q.arm, 'transform', `translate(0 ${(1.2 - d.s * 0.8) * U}) rotate(${(Math.atan2(d.s * 1.6, 3.8) * 180) / Math.PI})`);
        break;
      case 'spring': {
        const k = d.boing !== undefined ? d.age - d.boing : 9;
        set(
          q.squash,
          'transform',
          `translate(0 47) scale(1 ${k < 0.45 ? 1 + Math.sin(k * 28) * 0.32 * (1 - k / 0.45) : 1}) translate(0 -47)`,
        );
        break;
      }
      case 'belt':
        if (on && running) d.r = (d.r || 0) + (d.turn ? 1.84 : -1.84);
        set(q.run, '.strokeDashoffset', d.r || 0);
        break;
      case 'wheel':
        set(q.spin, 'transform', `rotate(${(d.spin || 0) * -150} 72 72)`);
        break;
      case 'gate':
        set(q.door, 'transform', `translate(0 ${-(d.s || 0) * 134})`);
        set(q.lamp, 'fill', on ? '#7be04e' : '#e8483f');
        break;
      case 'socket':
        set(q['mk-gl'], '.opacity', d.full ? 0.32 + Math.sin(t * 4) * 0.07 : 0);
        set(q.here, '.opacity', d.full ? 0 : running ? 0.35 : 0.55 + Math.sin(t * 4) * 0.35);
        break;
      case 'switch':
        set(q.pad, 'transform', `translate(0 ${d.hit ? 7 : 0})`);
        break;
      case 'magnet':
        set(q['mk-gl'], '.opacity', on && running ? 0.22 + Math.sin(t * 9) * 0.09 : 0);
        break;
      case 'trap': {
        const k = d.open || 0;
        set(q['mk-lid.l'], 'transform', `rotate(${k * 84} 0 4)`);
        set(q['mk-lid.r'], 'transform', `rotate(${-k * 84} 96 4)`);
        break;
      }
      case 'plate':
        set(q.pad, 'transform', `translate(0 ${d.low ? 6 : 0})`);
        break;
      case 'flap': {
        const k = d.swing !== undefined ? Math.max(0, 1 - (m.t - d.swing) / 0.35) : 0;
        set(q.swing, 'transform', `translate(26 0) scale(${1 - k * 0.8} 1) translate(-26 0)`);
        break;
      }
      case 'turner': {
        const k = Math.min(1, d.spin !== undefined ? (m.t - d.spin) / 0.35 : 1),
          side = ((d.n1 || 0) % 2 ? -1 : 1) * (d.spin === undefined ? 1 : -Math.cos(k * 3.14));
        set(q.arms, 'transform', `translate(24 0) scale(${side.toFixed(2)} 1) translate(-24 0)`);
        break;
      }
      case 'clock': {
        const on1 = d.on || 3,
          off1 = d.off || 3,
          all = on1 + off1,
          a = ((d.late ? off1 : 0) / all) * 6.283,
          z = a + (on1 / all) * 6.283,
          P = (r) => `${(48 + Math.sin(r) * 31).toFixed(1)} ${(48 - Math.cos(r) * 31).toFixed(1)}`;
        set(q.slice, 'd', `M48 48 L${P(a)} A31 31 0 ${z - a > 3.1416 ? 1 : 0} 1 ${P(z - 0.001)}Z`);
        set(q.hand1, 'transform', `rotate(${(((d.age % all) / all) * 360).toFixed(1)} 48 48)`);
        set(q['mk-gl'], '.opacity', running && d.lit ? 0.25 : 0);
        break;
      }
      case 'vent':
        set(q.lit, '.opacity', on ? 0.35 + Math.sin(t * 5) * 0.15 : 0);
        if (q.held) set(q.held, '.opacity', d.max && (d.made || 0) >= d.max ? 0 : 1);
        break;
      case 'hatch':
        set(q.eyes, '.opacity', d.left > 0 ? 1 : 0);
        break;
      case 'digger':
      case 'glider':
      case 'bridge':
      case 'climber':
      case 'drill': {
        const left = (d.pile || 1) - (d.took || 0);
        set(n, '.opacity', left > 0 ? 1 : 0.18);
        if (d.pile > 1 && q.pile.dataset.n !== String(left)) {
          q.pile.dataset.n = left;
          q.pile.innerHTML =
            left > 0 ? `<circle cx="42" cy="12" r="11" fill="#1b2036"/><text x="42" y="17" text-anchor="middle">${left}</text>` : '';
        }
        break;
      }
      default:
    }
  }
  body(b, t) {
    const n = this.node('b' + b.id, 'stuff', () => {
      const g = h('div', {
        class: 'bd ' + b.kind,
        html: `<svg viewBox="-40 -44 80 80" width="${80 * this.s1}" height="${80 * this.s1}">${b.kind === 'crab' ? `<g class="cr">${crab(b.id)}</g>` : STUFFS[b.kind]()}</svg>`,
      });
      g._a = g.querySelector('.a');
      g._b = g.querySelector('.b');
      g._r = g.querySelector('.roll');
      return g;
    });
    if (b.kind !== 'crab') {
      this.move(n, b.x * U, b.y * U, 0, b.rider ? 1.25 : 1, 1);
      if (n._r && Math.abs(b.rot - (n._w ?? 9)) > 0.03) {
        n._w = b.rot;
        n._r.setAttribute('transform', `rotate(${(b.rot * 57.3).toFixed(1)})`);
      }
      return;
    }
    const job =
      b.job === 'drill'
        ? 'drill'
        : b.st === 'dig'
          ? 'digger'
          : b.st === 'build'
            ? 'bridge'
            : b.job === 'glider' || b.job === 'climber'
              ? b.job
              : null;
    if (n._j !== job) {
      n._j = job;
      n.querySelector('.cr').innerHTML = crab(b.id, job);
      n._a = n.querySelector('.a');
      n._b = n.querySelector('.b');
    }
    const walking = b.st === 'run' || b.st === 'climb' || (b.ground > 0 && b.st === 'walk'),
      f = Math.floor(t * (b.st === 'run' ? 16 : 9) + b.id) % 2;
    const leg = walking && f;
    if (leg !== n._l) {
      n._l = leg;
      n._a.style.display = leg ? 'none' : '';
      n._b.style.display = leg ? '' : 'none';
    }
    const tilt =
      b.st === 'climb'
        ? -82 * b.dir
        : b.st === 'dig' || b.st === 'bore'
          ? Math.sin(t * 24) * 9
          : b.st === 'build'
            ? Math.sin(t * 14) * 6
            : b.ground > 0 && b.nx
              ? Math.asin(Math.max(-1, Math.min(1, b.nx))) * 57.3
              : b.in || b.held
                ? Math.sin(t * 5 + b.id) * 9
                : Math.max(-16, Math.min(16, b.vy * 2)) * b.dir;
    this.move(n, b.x * U, b.y * U - 2 - (walking ? Math.abs(Math.sin(t * 9 + b.id)) * 2 : 0), tilt, 1, b.dir);
  }
  // Crabs, rocks and bubbles are sheets of their own that only slide about. Nothing has to be painted again for that.
  move(n, x, y, r, s, d) {
    const k = this.s1,
      v = `translate3d(${((x - 40) * k).toFixed(1)}px, ${((y - 44) * k).toFixed(1)}px, 0) rotate(${r.toFixed(1)}deg) scale(${s * d}, ${s})`;
    if (v !== n._v) {
      n._v = v;
      n.style.transform = v;
    }
  }
  puff(x, y, n, c, far = 40) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + x,
        r = far * (0.6 + 0.4 * Math.sin(i * 7.3) ** 2),
        q = el('circle', { cx: x * U, cy: y * U, r: 4 + (i % 3) * 2, fill: c[i % c.length] });
      this.fx.append(q);
      q.animate(
        [
          { transform: 'none', opacity: 1 },
          { transform: `translate(${Math.cos(a) * r}px, ${Math.sin(a) * r}px)`, opacity: 0 },
        ],
        { duration: 480 + (i % 4) * 90, easing: 'cubic-bezier(.2,.7,.4,1)' },
      ).onfinish = () => q.remove();
    }
  }
  word(x, y, s, cls = '') {
    const q = el('text', { x: x * U, y: y * U, class: 'mk-word ' + cls, 'text-anchor': 'middle' });
    q.textContent = s;
    this.fx.append(q);
    q.animate(
      [
        { transform: 'translateY(6px)', opacity: 0 },
        { transform: 'none', opacity: 1, offset: 0.15 },
        { transform: 'translateY(-34px)', opacity: 0 },
      ],
      { duration: 1500, easing: 'ease-out' },
    ).onfinish = () => q.remove();
  }
  rubble() {
    const x = 40 + Math.random() * 880,
      q = el('circle', { cx: x, cy: -6, r: 3 + Math.random() * 6, fill: ['#9a86a0', '#7a6782', '#5b4a63'][Math.floor(Math.random() * 3)] });
    this.fx.append(q);
    q.animate(
      [
        { transform: 'none', opacity: 1 },
        { transform: `translateY(${380 + Math.random() * 180}px)`, opacity: 0.2 },
      ],
      { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.5,0,.9,.6)' },
    ).onfinish = () => q.remove();
  }
  cell(x, y) {
    return spot(this.svg, x, y).map((v) => v / U);
  }
}

/* ---------- a room ---------- */
// The way to the other towns starts with somebody knocking.
function enter(i) {
  if (i === 31 && !small1 && !prog.films.includes('next')) return reel('next', () => enter(i));
  at = i;
  prog.at = i;
  keep();
  own = null;
  shop.leave();
  load(ROOMS[i]);
}
// how: what happens with a room that is not one of ours. test: she is trying out her own. after(n, parts): somebody got through. back: where to go from here.
function enterOwn(r, how) {
  own = how;
  at = -1;
  taught = r.id;
  load(r);
}
function load(r) {
  halt();
  hide();
  game.classList.remove('fullstage');
  room = r;
  placed = [];
  // She may leave in the middle of a long room, and find everything where she put it.
  if (!own && !r.live && prog.draft?.id === r.id)
    for (const [t, x, y, turn1] of prog.draft.put)
      if (spare(t) > 0 && fits(r, placed, t, x, y)) placed.push({ ...given(t), t, x, y, turn: turn1 });
  picked = null;
  won = null;
  falls = 0;
  hintAt = 0;
  fast = false;
  view = null;
  view = new View();
  reset();
  head();
  trays();
  teach();
  if (small1) tell(room.goal);
}
// After a try that did not work, the place where the part belongs starts to glow.
function glow() {
  view?.svg.querySelector('.mk-place')?.remove();
  if (!small1 || !falls || running || placed.length) return;
  const [t, x, y, turn1 = 0] = room.best[0],
    [a, b] = PARTS[t].size;
  view.svg.append(
    el(
      'g',
      { class: 'mk-place', transform: `translate(${x * U} ${y * U})` },
      `<g opacity=".35">${part(t, turn1, true)}</g><rect x="-5" y="-5" width="${a * U + 10}" height="${b * U + 10}" rx="12"/>`,
    ),
  );
}
const reset = () => {
  m = new Machine(room, placed);
  left = 0;
  won = null;
  idle = 0;
  for (const n of view.fx.children) n.remove();
  view.nodes.forEach((n) => n.remove());
  view.nodes.clear();
  view.s = null;
  view.draw(0);
};
function head() {
  const n = m.home,
    of = waiting(room);
  top.replaceChildren(
    h(
      'div',
      { class: 'mk-t' },
      h('b', {}, own ? room.title || 'A new room' : `${at + 1}. ${room.title}`),
      h('p', {}, own ? (own.test ? 'Can you get them out?' : room.by ? `Built by ${room.by}` : '') : room.goal),
    ),
    h(
      'div',
      { class: 'mk-c' + (n >= room.need ? ' ok' : ''), 'aria-label': `${n} of ${of} crabs are out. ${room.need} are enough.` },
      count(n, of),
      h('i', { style: `--k:${n / of};--need:${room.need / of}` }),
    ),
  );
}
const spare = (t) => (room.tray[t] || 0) - placed.filter((o) => o.t === t).length,
  tries = () => prog.tries[room.id] || 0;
// The parts that are left, and the big button.
// The parts that are left. Always the same element, so that it stays where she has scrolled it to.
const list = h('div', { class: 'mk-slots' });
fromList(list, $('#mk-board'), (el) => {
  const b = el.closest('.mk-slot'),
    t = b?.dataset.t;
  if (!b || b.getAttribute('aria-disabled') === 'true') return null;
  if (room.live && !running) return { tap: () => say(`${NOTE[t]} ${RUSH}`, true) };
  return {
    lift: (q) => {
      lift1(q, t);
      // the finger has come a long way already, so letting go now is no tap
      if (!(q instanceof Event)) move({ x: q.clientX, y: q.clientY });
    },
    tap: () => pick(t),
  };
});
function trays() {
  glow();
  const locked = room.live ? !running : running,
    can = room.live && running,
    soon = room.live && !running;
  const slots = Object.keys(room.tray).map((t) => {
    const n = spare(t),
      b = h('button', {
        type: 'button',
        class: 'mk-slot' + (picked === t ? ' on' : '') + (room.new === t && !placed.length && !tries() ? ' fresh' : ''),
        'aria-label': `${NOTE[t]} ${n} left.`,
        html: `${icon(t, PARTS[t].size)}<i>${partName(t)}</i><b>${n}</b>`,
      });
    b.dataset.t = t;
    // Not disabled: an iPhone lets nobody scroll from a button that is.
    const off = n < 1 || (locked && !soon);
    b.setAttribute('aria-disabled', off);
    b.onclick = (e) => {
      if (e.detail === 0 && !off) soon ? say(`${NOTE[t]} ${RUSH}`, true) : pick(t);
    };
    return b;
  });
  const go = h('button', {
    type: 'button',
    class: 'mk-go' + (running && won ? ' fresh' : running ? ' stop' : room.live ? ' fresh' : ''),
    'aria-label': running && won ? 'That will do' : running ? 'Stop, and put everything back' : 'Go',
    html: running && won ? OK1 : running ? SQ : TRI,
    onclick: () => {
      audio.wake();
      running ? stop() : run();
    },
  });
  const small = (html, label, fn, cls = '') =>
    h('button', {
      type: 'button',
      class: 'mk-s ' + cls,
      'aria-label': label,
      title: label,
      html,
      onclick: () => {
        audio.wake();
        fn();
      },
    });
  const f = small(
    FAST,
    'Faster',
    () => {
      fast = !fast;
      f.setAttribute('aria-pressed', String(fast));
    },
    'ff',
  );
  f.setAttribute('aria-pressed', String(fast));
  f.disabled = !running;
  const r = small(BIN, 'Take all my parts out', () => {
    placed = [];
    picked = null;
    draft();
    reset();
    trays();
  });
  r.disabled = running || !placed.length;
  const q = small(BULB, 'Hint', hint, 'bulb');
  q.style.visibility = !own && (falls >= 2 || tries() >= 4) ? '' : 'hidden';
  tray.classList.toggle('many', slots.length > 6);
  const far = list.scrollTop;
  list.classList.toggle('soon', !!soon);
  list.classList.toggle('off', !soon && locked && !can);
  list.replaceChildren(...slots);
  tray.replaceChildren(list, h('div', { class: 'mk-btns' }, h('div', { class: 'mk-row' }, r, q, f), go));
  if (list.scrollTop !== far) list.scrollTop = far;
}
const RUSH = 'Press go first, then put it in while they walk.',
  // “Bridge shell. The first crab ...” is called a bridge shell.
  partName = (t) => NOTE[t].split('. ')[0];
function hint() {
  // In a long room words run out. After them, one place after the other lights up.
  if (hintAt >= room.hints.length && room.best.length > 4) {
    const b = room.best.find(([t, x, y, u = 0]) => !placed.some((o) => o.t === t && o.x === x && o.y === y && o.turn === u));
    view.svg.querySelector('.mk-place')?.remove();
    if (b && !running) {
      const [t, x, y, u = 0] = b,
        [w, h1] = PARTS[t].size;
      view.svg.append(
        el(
          'g',
          { class: 'mk-place', transform: `translate(${x * U} ${y * U})` },
          `<g opacity=".45">${part(t, u, true)}</g><rect x="-5" y="-5" width="${w * U + 10}" height="${h1 * U + 10}" rx="12"/>`,
        ),
      );
      return say('This is one way to do it.', true);
    }
  }
  const t = room.hints[Math.min(hintAt, room.hints.length - 1)];
  hintAt++;
  say(t, true);
}
// One line at the bottom of the picture: what a part is, or a hint.
function say(t, idea) {
  if (small1 && t) tell(t);
  let x = board.querySelector('.mk-say');
  if (!t) return x?.remove();
  if (!x) board.append((x = h('p', { class: 'mk-say', 'aria-live': 'polite' })));
  x.className = 'mk-say' + (idea ? ' idea' : '');
  x.textContent = t;
  clearTimeout(say.t);
  say.t = setTimeout(() => x.remove(), idea ? 12000 : 5000);
}
// In the first room, a hand shows how it goes: carry a part in, tap it, press the button. In the others a new part says its name once.
function teach() {
  game.querySelector('.mk-hand')?.remove();
  if (own || Object.keys(prog.best).length || at || running) {
    if (!own && room.new && !running && taught !== room.id) {
      taught = room.id;
      say(room.live ? RUSH : NOTE[room.new], room.live);
    }
    return;
  }
  const step = !placed.length ? 'carry' : !placed.some((o) => o.turn) && !taught ? 'tap' : tries() ? null : 'go';
  if (!step) return;
  const G = game.getBoundingClientRect(),
    mid = (r) => [r.left + r.width / 2 - G.left, r.top + r.height / 2 - G.top],
    S = view.svg.getBoundingClientRect(),
    slot = tray.querySelector('.mk-slot'),
    goB = tray.querySelector('.mk-go'),
    hd = h('div', {
      class: 'mk-hand',
      'aria-hidden': 'true',
      html: '<svg viewBox="0 0 60 70"><path d="M22 34 V9 a6 6 0 0 1 12 0 V28 l14 4 q7 2 6 10 l-3 14 q-2 9 -11 9 H28 q-7 0 -11 -6 L5 42 q-3 -6 3 -8 q4 -1 8 4Z" fill="#fff" stroke="#1b2036" stroke-width="4" stroke-linejoin="round"/></svg>',
    });
  const from =
      step === 'carry'
        ? mid(slot.getBoundingClientRect())
        : step === 'go'
          ? mid(goB.getBoundingClientRect())
          : [
              S.left - G.left + ((placed[0].x + PARTS[placed[0].t].size[0] / 2) / view.w) * S.width,
              S.top - G.top + ((placed[0].y + 0.5) / view.h) * S.height,
            ],
    to = step === 'carry' ? [S.left - G.left + S.width * 0.24, S.top - G.top + S.height * 0.42] : from;
  game.append(hd);
  const p = ([x, y], k = 1) => `translate(${x - 18}px, ${y - 4}px) scale(${k})`;
  hd.animate(
    step === 'carry'
      ? [
          { transform: p(from), opacity: 0 },
          { transform: p(from, 0.86), opacity: 1, offset: 0.18 },
          { transform: p(to, 0.86), opacity: 1, offset: 0.75 },
          { transform: p(to), opacity: 0 },
        ]
      : [
          { transform: p(from), opacity: 1 },
          { transform: p(from, 0.8), opacity: 1, offset: 0.5 },
          { transform: p(from), opacity: 1 },
        ],
    { duration: step === 'carry' ? 2400 : 900, iterations: Infinity, easing: 'ease-in-out' },
  );
}

/* ---------- moving parts about ---------- */
const given = (t) => room.with?.[t] || {};
function ghost(t, turn, x, y, ok) {
  view.ghost.innerHTML = t
    ? `<g transform="translate(${x * U} ${y * U})" class="gh ${ok ? '' : 'no'}">${part(t, turn, true)}${(() => {
        const [a, b] = PARTS[t].size;
        return `<rect x="-3" y="-3" width="${a * U + 6}" height="${b * U + 6}" rx="9" class="gb"/>`;
      })()}</g>`
    : '';
  view.svg.classList.toggle('grid', !!t);
}
// For the little one a part already faces the right way (but for the rooms about turning it), and small fingers may miss by a little.
const start0 = () => (small1 && !room.turn ? room.best[0][3] || 0 : 0);
const snap = (t, [x, y]) => {
  const [a, b] = PARTS[t].size;
  if (small1) {
    const [, bx, by] = room.best[0];
    if (Math.hypot(x - a / 2 - bx, y - b / 2 - by) < 1.6) return [bx, by];
  }
  return [Math.max(0, Math.min(view.w - a, Math.round(x - a / 2))), Math.max(0, Math.min(view.h - b, Math.round(y - b / 2)))];
};
const inside = ([x, y]) => x > -0.4 && y > -0.4 && x < view.w + 0.4 && y < view.h + 0.4;
function lift1(e, t, o = null) {
  if (drag) return;
  e.preventDefault();
  audio.wake();
  drag = { t, o, turn: o ? o.turn : start0(), touch: e.pointerType !== 'mouse', dx: 0, dy: 0 };
  if (o) {
    const c = view.cell(e.clientX, e.clientY),
      [a, b] = PARTS[t].size;
    drag.dx = o.x + a / 2 - c[0];
    drag.dy = o.y + b / 2 - c[1];
  }
  follow(e, { slack: 7, move, up: drop });
}
// On a touch screen the part floats a little above the finger, so that she can see it.
const where = (q) => {
  const c = view.cell(q.x, q.y);
  return [c[0] + drag.dx, c[1] + drag.dy - (drag.touch && !drag.o ? 1.3 : 0)];
};
function move(q) {
  if (!drag) return;
  if (!drag.moved) {
    drag.moved = true;
    picked = null;
    say('');
    game.querySelector('.mk-hand')?.remove();
    game.classList.add('carrying');
    if (drag.o) {
      const n = [...view.nodes.values()].find((q) => q._k === `p${drag.o.t}${drag.o.x},${drag.o.y},${drag.o.turn}`);
      if (n) n.style.opacity = 0.25;
    }
  }
  const c = where(q);
  if (!inside(c)) {
    drag.at = null;
    ghost(null);
    return;
  }
  const [x, y] = snap(drag.t, c);
  drag.at = [x, y];
  ghost(drag.t, drag.turn, x, y, fits(room, others(drag.o), drag.t, x, y));
}
const others = (o) => placed.filter((q) => q !== o);
function done1() {
  game.classList.remove('carrying');
  ghost(null);
  drag = null;
}
function cancel() {
  if (drag) {
    done1();
    redraw();
  }
}
function drop(q) {
  if (!drag) return;
  if (q.lost) return cancel();
  const d = drag;
  done1();
  if (!d.moved) {
    if (d.o) turn(d.o);
    else pick(d.t);
    return;
  }
  if (!d.at) {
    if (d.o && !running) {
      placed = others(d.o);
      play({ e: 'gulp' });
    }
  } else if (fits(room, others(d.o), d.t, ...d.at)) put(d.t, d.at[0], d.at[1], d.turn, d.o);
  else play({ e: 'empty' });
  redraw();
}
function put(t, x, y, turn0, o) {
  const q = { ...given(t), t, x, y, turn: turn0 };
  if (running && room.live) {
    placed.push(q);
    m.things.push(m.make(q, false));
  } else {
    if (o) placed = others(o);
    placed.push(q);
  }
  play({ e: 'knock' });
}
function draft() {
  if (own || small1 || room.live) return;
  prog.draft = { id: room.id, put: placed.map((o) => [o.t, o.x, o.y, o.turn]) };
  keep();
}
function redraw() {
  if (!running) reset();
  draft();
  trays();
  teach();
}
function turn(o) {
  if (running && !room.live) return;
  const n = PARTS[o.t].turns;
  if (n > 1) {
    // where parts go in while they walk, they turn while they walk
    if (running) m.turn(o, (o.turn + 1) % n);
    o.turn = (o.turn + 1) % n;
    play({ e: 'lever' });
    if (!at && !own) taught = 'tap';
  } else play({ e: 'clink' });
  say(NOTE[o.t]);
  // not on top of the part itself
  board.querySelector('.mk-say')?.classList.toggle('up1', o.y > view.h * 0.6);
  redraw();
}
function pick(t) {
  picked = picked === t ? null : t;
  say(picked ? NOTE[t] : '');
  view.svg.classList.toggle('grid', !!picked);
  trays();
}
board.addEventListener('pointerdown', (e) => {
  if (!e.target.closest('.mk-tool')) say('');
  if (shop.on) return shop.down(e);
  if (!room || !view || e.target.closest('.mk-say')) return;
  const c = view.cell(e.clientX, e.clientY),
    [x, y] = c;
  if (!running || room.live) {
    // a fingertip is about as big as this many squares
    const tip = 40 / (U * view.s1),
      away = (o) => {
        const [a, b] = PARTS[o.t].size,
          p = Math.max(0.15, (tip - a) / 2),
          q = Math.max(0.22, (tip - b) / 2);
        if (x < o.x - p || x > o.x + a + p || y < o.y - q || y > o.y + b + q) return 99;
        // how far outside of it, and then how far from its middle
        return Math.max(0, o.x - x, x - o.x - a, o.y - y, y - o.y - b) * 10 + Math.hypot(x - o.x - a / 2, y - o.y - b / 2) / Math.max(a, b);
      },
      o =
        placed.map((q) => [away(q), q]).sort((a, b) => a[0] - b[0])[0]?.[0] < 99
          ? placed.reduce((a, b) => (away(b) < away(a) ? b : a))
          : undefined;
    if (o && running) return follow(e, { slack: 12, move() {}, up: (q) => q.lost || q.moved || !placed.includes(o) || turn(o) });
    if (o) return lift1(e, o.t, o);
  }
  if (picked && (!running || room.live) && spare(picked) > 0 && inside(c)) {
    const [a, b] = snap(picked, c),
      t = picked;
    if (fits(room, placed, t, a, b)) {
      picked = null;
      put(t, a, b, start0());
      view.svg.classList.remove('grid');
      redraw();
    } else play({ e: 'empty' });
  }
});

/* ---------- running ---------- */
function run() {
  if (running) return;
  picked = null;
  say('');
  view.svg.classList.remove('grid');
  if (room.live) placed = [];
  reset();
  running = true;
  if (!own) {
    prog.tries[room.id] = tries() + 1;
    keep();
  }
  play({ e: 'lever', high: true });
  game.classList.add('running');
  trays();
  teach();
}
function halt() {
  running = false;
  game.classList.remove('running');
  game.querySelector('.mk-hand')?.remove();
}
function stop() {
  const was = won;
  halt();
  if (!was) {
    falls++;
    if (small1) tell('Not yet! Try it in another place.');
  }
  if (room.live) placed = [];
  reset();
  head();
  trays();
  if (was) finish(was);
}
const SND = {
  hello: () => play({ e: 'pop' }),
  boing: () => play({ e: 'sponge' }),
  knock: (e) => play({ e: e.v > 5 ? 'thud' : 'land' }),
  clack: () => play({ e: 'clink' }),
  fling: () => play({ e: 'dash' }),
  power: () => play({ e: 'hum' }),
  press: () => play({ e: 'lever' }),
  snap: () => play({ e: 'shut' }),
  ptoo: () => play({ e: 'puff' }),
  gulp: () => play({ e: 'gulp' }),
  squeak: () => play({ e: 'creak' }),
  shell: () => play({ e: 'got', t: 'pearl' }),
  dig: () => play({ e: 'smash' }),
  tap: () => play({ e: 'knock' }),
  blub: () => play({ e: 'blow' }),
  pop: () => play({ e: 'pop' }),
  hop: () => play({ e: 'float' }),
  plop: () => play({ e: 'land' }),
  lost: () => play({ e: 'ouch' }),
  home: () => play({ e: 'got', t: 'heart' }),
  kick: () => play({ e: 'land' }),
};
function hear(e) {
  SND[e.e]?.(e);
  switch (e.e) {
    case 'home':
      view.puff(e.x, e.y, 9, ['#ffe28a', '#fff', '#7be04e']);
      head();
      idle = 0;
      break;
    case 'lost':
      view.puff(e.x, Math.min(e.y, 11.5), 10, ['#ff7a5c', '#fff3dc']);
      view.word(e.x, Math.min(e.y, 11) - 0.8, e.why === 'far' ? 'Too high!' : 'Ouch!');
      head();
      break;
    case 'power':
      view.puff(e.x + 1, e.y + 1, 14, ['#7ff3e4', '#fff'], 70);
      break;
    case 'dig':
      view.puff(e.x, e.y, 9, ['#d9ac62', '#f0cf8e', '#b98a44']);
      break;
    case 'pop':
      view.puff(e.x, e.y, 8, ['#fff', '#dff6fb'], 30);
      break;
    case 'boing':
    case 'snap':
    case 'ptoo':
      view.puff(e.x, e.y + 0.3, 5, ['#fff3dc'], 26);
      break;
    case 'knock':
      if (e.v > 5) view.puff(e.x, e.y + 0.4, 5, ['#cbb9cc'], 24);
      break;
    case 'won':
      won = m.home;
      play({ e: 'won' });
      view.puff(10, 5, 26, ['#ffe28a', '#7ff3e4', '#ff9a6b', '#fff'], 260);
      game.classList.add('enough');
      idle = 0;
      been = new Set();
      trays();
      break;
    default:
  }
}
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < (running ? 12 : 62) || (!ov.hidden && room)) return;
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  if (!room || !view || !ov.hidden) return;
  if (running) {
    left += dt * (fast ? 3 : 1);
    let n = 0;
    while (left >= DT && n++ < 60) {
      left -= DT;
      m.step();
    }
    if (n >= 60) left = 0;
    for (const e of m.events.splice(0)) hear(e);
    idle += dt * (fast ? 3 : 1);
    if (won) {
      won = m.home;
      // Nobody is left behind who is still on the way. It is over when they are all out, when nothing moves anymore, or when the last ones have only gone around in circles for a good while. The check mark ends it sooner.
      for (const b of m.bodies)
        if (b.kind === 'crab' && !b.dead) {
          const k = `${b.id}:${Math.round(b.x * 1.5)}:${Math.round(b.y * 1.5)}`;
          if (!been.has(k)) {
            been.add(k);
            idle = 0;
          }
        }
      if (m.over() || (m.still() && idle > 2.5) || idle > 25) {
        game.classList.remove('enough');
        return stop();
      }
    } else {
      const hopeless = m.due - m.lost < room.need || (m.still() && m.t > 3);
      game.classList.toggle('stuck', hopeless || m.t > (room.best?.length > 5 ? 100 : 45));
    }
  }
  // A room that is falling down looks like it.
  if (room.live && running) {
    const q = Math.sin(now / 38) * (Math.sin(now / 700) > 0.55 ? 2.5 : 0);
    view.svg.parentNode.style.transform = q ? `translateX(${q.toFixed(1)}px)` : '';
    if (Math.random() < 0.09) view.rubble();
  }
  view.draw(now / 1000);
}
function finish(n) {
  if (own) return finishOwn(n);
  const of = waiting(room),
    was = prog.best[room.id] || 0;
  prog.best[room.id] = Math.max(was, n);
  if (room.fresh) prog.fresh = [...new Set([...(prog.fresh || []), room.id])];
  delete prog.draft;
  keep();
  count1('allout', ROOMS.filter((r) => (prog.best[r.id] || 0) >= waiting(r)).length);
  if (room.live && n >= of) count1('notime', 1);
  if (!small1 && at === 30) count1('awake', 1);
  if (!small1) count1('towns', hallOf.slice(WHEELS).filter(turns).length);
  game.classList.remove('stuck', 'enough');
  if (small1) tell(n >= of ? 'Everybody is out! Hooray!' : 'You did it!');
  // past the rooms that she has done already, unless she is playing old ones again
  const later = was ? -1 : ROOMS.findIndex((r, i) => i > at && !prog.best[r.id]),
    next = later > 0 ? later : at + 1,
    go = () => reel(CARVED[at + 1], () => (next < ROOMS.length ? enter(next) : ending()));
  show(
    panel(
      'small mk-done',
      h('h1', {}, n >= of ? 'Everybody is out!' : `${n} are out!`),
      h('div', {
        class: 'mk-gang',
        html: Array.from({ length: of }, (_, i) => `<svg viewBox="-26 -32 62 54" class="${i < n ? '' : 'no'}">${crab(i)}</svg>`).join(''),
      }),
      small1 ? null : h('div', { class: 'mk-sum' }, count(total(), ALL)),
      h(
        'div',
        { class: 'row mid' },
        first(btn('Next', go)),
        btn(
          n >= of ? 'Again' : 'Try for all of them',
          () => {
            hide();
            redraw();
          },
          'go soft',
        ),
      ),
    ),
    { esc: go },
  );
}
// A room that somebody built herself.
function finishOwn(n) {
  game.classList.remove('stuck', 'enough');
  const of = waiting(room),
    h1 = own,
    then = h1.after?.(
      n,
      placed.map((o) => [o.t, o.x, o.y, o.turn]),
    );
  if (h1.test && then) return then();
  audio.fanfare();
  show(
    panel(
      'small mk-done',
      h('h1', {}, n >= of ? 'Everybody is out!' : `${n} are out!`),
      h('div', {
        class: 'mk-gang',
        html: Array.from({ length: of }, (_, i) => `<svg viewBox="-26 -32 62 54" class="${i < n ? '' : 'no'}">${crab(i)}</svg>`).join(''),
      }),
      room.by && !made.mine().includes(room) ? h('p', {}, `${room.by} built this one. Nice work, both of you!`) : null,
      h(
        'div',
        { class: 'row mid' },
        first(btn('Done', h1.back)),
        btn(
          'Again',
          () => {
            hide();
            redraw();
          },
          'go soft',
        ),
      ),
    ),
    { esc: h1.back },
  );
}
function ending() {
  audio.fanfare();
  if (small1) {
    tell('You helped all of them!');
    return title();
  }
  show(
    [
      panel(
        'small',
        h('h1', {}, 'All nine lights are on'),
        h('div', { class: 'mk-lights', html: lamps(9) }),
        h(
          'p',
          {},
          total() >= ALL
            ? 'Everybody is out, in every town, and the ground can shake as much as it likes.'
            : `${total()} of ${ALL} crabs are out. The others are in no hurry anymore, but they would like to go home, too.`,
        ),
        h('div', { class: 'row mid' }, first(btn('Home', home)), btn('Chapters', rooms, 'go soft')),
      ),
    ],
    { esc: title },
  );
}

addEventListener('keydown', (e) => {
  if (ov.classList.contains('film') && !ov.hidden) return;
  if (e.code === 'Escape') {
    if (!ov.hidden) menu.esc?.();
    else pause();
    return;
  }
  if (!ov.hidden || !room || e.repeat || shop.on) return;
  if (e.code === 'Space' && !e.target.closest?.('.mk-slot, .mk-s')) {
    e.preventDefault();
    running ? stop() : run();
  }
  if (e.code === 'KeyF') fast = !fast;
});
$('#menuBtn').onclick = pause;
addEventListener('resize', () => {
  if (!room) return;
  view?.paint();
  if (!running && !shop.on) teach();
});
// The workshop draws with the same brush: it shows a room in which nothing is moving yet.
const shop = workshop({
  board,
  tray,
  top,
  game,
  show,
  hide,
  toast,
  say,
  snap,
  face,
  title: () => title(),
  view: () => view,
  sfx: (e) => play({ e }),
  play: enterOwn,
  idle: () => {
    halt();
    own = null;
  },
  look(r) {
    if (room !== r || !view || own) {
      halt();
      own = null;
      game.classList.remove('fullstage');
      room = r;
      placed = [];
      picked = null;
      view = new View();
    } else view.again();
    reset();
  },
  ghost(t, turn1, x, y, ok) {
    if (!view) return;
    if (t && (t === 'end' || made.LOOSE.includes(t))) {
      view.ghost.innerHTML = `<g transform="translate(${x * U} ${y * U})" class="gh ${ok ? '' : 'no'}">${t === 'end' ? spout(turn1, '#4fae8f') : `<g transform="translate(24 29)">${STUFFS[t]()}</g>`}<rect x="-3" y="-3" width="${U + 6}" height="${U + 6}" rx="9" class="gb"/></g>`;
      view.svg.classList.add('grid');
    } else ghost(t, turn1, x, y, ok);
  },
});
export const peek = {
  shop,
  enterOwn,
  get m() {
    return m;
  },
  get placed() {
    return placed;
  },
  set(list) {
    placed = list.map(([t, x, y, turn1 = 0]) => ({ ...given(t), t, x, y, turn: turn1 }));
    redraw();
  },
  enter,
  run,
  stop,
  get running() {
    return running;
  },
  prog,
};
{
  let g1 = null;
  try {
    g1 = sessionStorage.getItem('mermaid-gift');
    sessionStorage.removeItem('mermaid-gift');
  } catch {
    /* no matter */
  }
  const r = g1 && made.find(g1);
  if (r) {
    delete r.new;
    made.save1();
    enterOwn(r, { back: shop.shelf });
  } else title();
}
requestAnimationFrame(frame);
