// The workshop: she builds rooms of her own. A room can go to a friend once she has shown that there is a way through it.
import { PARTS, W, H, fits } from './sim.js';
import { NOTE } from './levels.js';
import { U, part, icon, STUFFS, crab, sandy, spout, lift } from './art.js';
import {
  STAND,
  SOURCE,
  SINK,
  LOOSE,
  GIVE,
  NETC,
  empty,
  lacks,
  needs,
  clean,
  room1,
  store,
  drop,
  mine,
  got,
  save1,
  parcel,
  fresh1,
} from './made.js';
import { h, btn, panel, first, playBtn } from '../js/ui.js';
import { save } from '../js/store.js';
import * as audio from '../js/audio.js';
import * as pals from '../js/online.js';
void lift;
const SV = (d, o = '') =>
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" ${o}/></svg>`,
  TURN = SV('M4 12a8 8 0 1 0 3-6.200M4 4v5h5'),
  BIN = SV('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5'),
  UNDO = SV('M8 5L3 10l5 5M3 10h10a6 6 0 0 1 0 12h-3'),
  RUB = SV('M4 15L13 5l7 6-8 9H8zM9 10l7 6'),
  PLUS = SV('M12 5v14M5 12h14'),
  MINUS = SV('M5 12h14'),
  SEND = SV('M3 11L21 3l-6 18-4-8zM11 13L21 3'),
  PEN = SV('M4 20l1-5L16 4l4 4L9 19zM14 6l4 4'),
  COG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14.700 6.300a4.500 4.500 0 0 0-6 5.700L3 17.700 6.300 21l5.700-5.700a4.500 4.500 0 0 0 5.700-6l-2.900 2.900-2.900-.8-.8-2.900z" fill="currentColor"/></svg>',
  TRI =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.200v15.600c0 1.200 1.300 2 2.400 1.300l12.300-7.800c1-.6 1-2 0-2.600L8.400 2.900C7.300 2.200 6 3 6 4.200Z" fill="currentColor"/></svg>';
export const WRENCH = COG;
const NAMES = {
  hatch: 'The crabs come out here.',
  door: 'The way out.',
  socket: 'Socket. A core in it gives power for good.',
  switch: 'Switch. Something heavy presses it, and it gives power for good.',
  plate: 'Plate. It gives power while something stands on it.',
  wheel: 'Wheel. A crab runs in it for a while, and gives power.',
  clock: 'Clock. Power on, power off, over and over.',
  gate: 'Gate. It opens with power.',
  trap: 'Trapdoor. It opens with power.',
  vent: 'Vent. Bubbles come out, or rocks.',
  pipe: 'Pipe. In at one end, out at the other.',
  core: 'Core. It belongs in a socket.',
  rock: 'Rock. Very heavy.',
  crate: 'Crate. Heavy, and it does not roll.',
};
const about = (t) => NOTE[t] || NAMES[t];
// A small picture of a whole room.
export const thumb = (r) =>
  `<svg viewBox="0 0 960 576" aria-hidden="true"><rect width="960" height="576" fill="#24395a"/>${r.map.map((l, y) => [...l].map((c, x) => (c === '#' ? `<rect x="${x * U}" y="${y * U}" width="${U + 1}" height="${U + 1}" fill="#7a6782"/>` : c === 's' ? `<rect x="${x * U}" y="${y * U}" width="${U + 1}" height="${U + 1}" fill="#d9ac62"/>` : '')).join('')).join('')}${r.things.map(([t, x, y, turn]) => `<g transform="translate(${x * U} ${y * U})">${part(t, turn, false)}</g>`).join('')}${r.stuff.map(([k, x, y]) => `<g transform="translate(${x * U} ${y * U})">${STUFFS[k]()}</g>`).join('')}</svg>`;
const pict = (html, label, fn, cls = '') =>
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

// A: what the game lends her. show, hide, toast, title, view(), load(room), look(room), play(room, how), board, tray, top, game, say, ghost, snap, sfx.
export function workshop(A) {
  let d = null,
    tab = 'room',
    tool = null,
    sel = null,
    act = null,
    past = [],
    tm = 0;
  /* ---------- the shelf ---------- */
  function shelf() {
    leave();
    A.idle();
    const card = (r, theirs) =>
        h(
          'button',
          {
            type: 'button',
            class: `mk-room made${r.new ? ' new1' : ''}`,
            onclick: () => {
              audio.wake();
              if (r.new) {
                delete r.new;
                save1();
              }
              theirs ? open1(r, true) : open1(r);
            },
          },
          h('span', { class: 'mk-th', html: thumb(r) }),
          h('b', {}, r.title || 'No name yet'),
          h('span', { class: 'mk-by' }, theirs ? `from ${r.from || r.by}` : r.best ? 'Ready to send' : 'Not finished'),
        ),
      M = mine(),
      G = got();
    A.show(
      [
        panel(
          'wide',
          h('h1', {}, 'Workshop'),
          h(
            'div',
            { class: 'mk-rooms' },
            h(
              'button',
              {
                type: 'button',
                class: 'mk-room made plus1',
                onclick: () => {
                  audio.wake();
                  edit(empty(save.name || ''));
                },
              },
              h('span', { class: 'mk-th', html: PLUS }),
              h('b', {}, 'New room'),
            ),
            M.map((r) => card(r)),
          ),
          ...(G.length
            ? [
                h('h2', {}, 'From friends'),
                h(
                  'div',
                  { class: 'mk-rooms' },
                  G.map((r) => card(r, true)),
                ),
              ]
            : []),
          h('div', { class: 'row' }, btn('Back', A.title, 'linkish')),
        ),
      ],
      { esc: A.title },
    );
  }
  function open1(r, theirs = false, sure = false) {
    const del = sure
      ? h(
          'div',
          { class: 'row mid' },
          h('b', {}, 'Throw it away?'),
          btn('Yes', () => {
            drop(r.id);
            shelf();
          }),
          btn('Keep it', () => open1(r, theirs), 'go soft'),
        )
      : null;
    A.show(
      [
        panel(
          'small',
          h('h1', {}, r.title || 'No name yet'),
          h('div', { class: 'mk-th big1', html: thumb(r) }),
          del ||
            h(
              'div',
              { class: 'row mid' },
              first(playBtn(() => A.play(r, { back: shelf, after: () => theirs || open1(r) }))),
              h('button', {
                type: 'button',
                class: 'go soft pict',
                html: `${PEN}<span>${theirs ? 'Make my own version' : 'Change'}</span>`,
                onclick: () => {
                  audio.wake();
                  if (theirs) {
                    const c = clean({ ...r, id: fresh1(), by: save.name || '' });
                    return edit(c);
                  }
                  edit(r);
                },
              }),
              theirs
                ? null
                : h('button', {
                    type: 'button',
                    class: 'go soft pict',
                    html: `${SEND}<span>Send</span>`,
                    onclick: () => {
                      audio.wake();
                      r.best ? send(r, () => open1(r)) : unsure(r);
                    },
                  }),
            ),
          h(
            'div',
            { class: 'row mid' },
            sure ? null : btn('Throw away', () => open1(r, theirs, true), 'linkish'),
            btn('Back', shelf, 'linkish'),
          ),
        ),
      ],
      { esc: shelf },
    );
  }
  const unsure = (r) =>
    A.show(
      panel(
        'small',
        h('h1', {}, 'Is there a way through?'),
        h('p', {}, 'Solve your room yourself first. Then you can send it, and your friends know that it can be done.'),
        h(
          'div',
          { class: 'row mid' },
          first(playBtn(() => trying(r))),
          btn('Back', () => open1(r), 'linkish'),
        ),
      ),
      { esc: () => open1(r) },
    );
  // Friends who are there right now get it at once.
  function send(r, back) {
    const paint = () => {
        const l = pals.list(),
          here = l.filter((f) => f.on);
        A.show(
          panel(
            'small',
            h('h1', {}, 'Send it to a friend'),
            l.length
              ? h(
                  'div',
                  { class: 'seats knows' },
                  l.slice(0, 8).map((f) =>
                    h(
                      'figure',
                      { class: f.on ? (sent.has(f.pub) ? 'here asked1' : 'here') : 'away' },
                      h(
                        'button',
                        {
                          type: 'button',
                          disabled: !f.on,
                          'aria-label': f.on ? `Send it to ${f.name}` : `${f.name} is not here`,
                          onclick: () => {
                            audio.wake();
                            audio.pluck();
                            pals.gift(f.pub, parcel(r));
                          },
                        },
                        A.face(f.look),
                      ),
                      h('figcaption', {}, f.name),
                    ),
                  ),
                )
              : null,
            h(
              'p',
              {},
              !l.length
                ? 'Play together with somebody once. After that you can send them rooms whenever they are online.'
                : here.length
                  ? 'Tap a friend. They can play it right away.'
                  : 'Nobody is online right now. They have to have the game open.',
            ),
            h(
              'div',
              { class: 'row mid' },
              btn(
                'Done',
                () => {
                  off();
                  back();
                },
                'go soft',
              ),
            ),
          ),
          {
            esc: () => {
              off();
              back();
            },
          },
        );
      },
      sent = new Set(),
      o1 = pals.onChange2(() => paint()),
      o2 = pals.onGot((pub) => {
        sent.add(pub);
        audio.done();
        paint();
      }),
      off = () => {
        o1();
        o2();
      };
    paint();
  }
  /* ---------- building ---------- */
  function edit(r) {
    d = r;
    past = [];
    sel = null;
    tool = null;
    tab = 'room';
    A.hide();
    A.game.classList.add('building');
    store(d);
    draw(true);
  }
  function leave() {
    if (!d) return;
    d = null;
    act = null;
    A.ghost(null);
    A.game.classList.remove('building');
  }
  const memo = () => {
    past.push(JSON.stringify([d.map, d.things, d.stuff, d.tray]));
    if (past.length > 60) past.shift();
  };
  // Something is different now, so nobody knows whether there is still a way.
  function changed() {
    delete d.best;
    const c = clean(d);
    d.with = c.with;
    d.need = needs(d);
    store(d);
    draw(true);
  }
  function undo() {
    if (!past.length) return;
    [d.map, d.things, d.stuff, d.tray] = JSON.parse(past.pop());
    sel = null;
    changed();
  }
  function draw(all) {
    if (all) A.look(d);
    top();
    tray();
    tools();
  }
  function top() {
    if (A.top.querySelector('.mk-name') && A.top._d === d) {
      A.top.querySelector('.mk-share').classList.toggle('ok', !!d.best);
      return;
    }
    A.top._d = d;
    const nm = h('input', {
      class: 'namebox mk-name',
      type: 'text',
      maxlength: '28',
      value: d.title,
      placeholder: 'Name of the room',
      'aria-label': 'Name of the room',
      autocomplete: 'off',
    });
    nm.oninput = () => {
      d.title = nm.value;
      clearTimeout(tm);
      tm = setTimeout(() => {
        const c = d && clean(d);
        if (c) {
          d.title = c.title;
          save1();
        }
      }, 400);
    };
    nm.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') nm.blur();
    };
    nm.onblur = () => {
      const c = d && clean(d);
      if (c) {
        d.title = c.title;
        store(d);
      }
    };
    A.top.replaceChildren(
      nm,
      h('button', {
        type: 'button',
        class: 'mk-share' + (d.best ? ' ok' : ''),
        'aria-label': 'Send it to a friend',
        title: 'Send it to a friend',
        html: SEND,
        onclick: () => {
          audio.wake();
          const r = d;
          if (!r.best) return A.say('Press the green button and solve it yourself first. Then you can send it.', true);
          send(r, () => edit(r));
        },
      }),
    );
  }
  const cellIcon = (k) =>
    `<svg viewBox="0 0 48 48" aria-hidden="true">${k === '#' ? '<rect x="3" y="3" width="42" height="42" rx="7" fill="#7a6782"/><rect x="3" y="3" width="42" height="11" rx="5" fill="#cbb9cc"/>' : sandy(0, 0)}</svg>`;
  function tray() {
    const y = A.tray.querySelector('.mk-slots')?.scrollTop || 0,
      slot = (key, html, label, on) => {
        const b = h('button', { type: 'button', class: 'mk-slot' + (on ? ' on' : ''), 'aria-label': label, title: label, html });
        return b;
      };
    let kids;
    if (tab === 'room') {
      const paint = (k, html, label) => {
        const b = slot(k, html, label, tool === k);
        b.onclick = () => {
          audio.wake();
          tool = tool === k ? null : k;
          sel = null;
          A.say(tool ? label : '');
          tray();
          tools();
        };
        return b;
      };
      kids = [
        paint('#', cellIcon('#'), 'Rock. Draw it with your finger.'),
        paint('s', cellIcon('s'), 'Sand. Digging shells go through it.'),
        paint('.', RUB, 'Rub out rock and sand.'),
        ...[...STAND, ...LOOSE].map((t) => {
          const b = slot(
            t,
            LOOSE.includes(t) ? `<svg viewBox="-40 -40 80 80" aria-hidden="true">${STUFFS[t]()}</svg>` : icon(t, PARTS[t].size, false),
            about(t),
            tool === t,
          );
          b.onpointerdown = (e) => carry(e, { t });
          b.onclick = (e) => {
            if (e.detail === 0) pick(t);
          };
          return b;
        }),
      ];
    } else
      kids = GIVE.map((t) => {
        const n = d.tray[t] || 0,
          set = (v) => {
            if (v < 0 || v > 9) return;
            memo();
            if (v) d.tray[t] = v;
            else delete d.tray[t];
            audio.pop();
            changed();
          },
          b = h(
            'div',
            { class: 'mk-slot give' + (n ? '' : ' none') },
            h('button', {
              type: 'button',
              class: 'mk-add',
              'aria-label': `${about(t)} One more.`,
              title: about(t),
              html: `${icon(t, PARTS[t].size)}<b>${n || ''}</b>`,
              onclick: () => {
                audio.wake();
                set(n + 1);
                A.say(about(t));
              },
            }),
            n
              ? h('button', {
                  type: 'button',
                  class: 'mk-less',
                  'aria-label': 'One less',
                  html: MINUS,
                  onclick: () => {
                    audio.wake();
                    set(n - 1);
                  },
                })
              : null,
          );
        return b;
      });
    const tb = (k, html, label) =>
        h('button', {
          type: 'button',
          class: 'mk-tab' + (tab === k ? ' on' : ''),
          'aria-label': label,
          title: label,
          html,
          onclick: () => {
            audio.wake();
            tab = k;
            tool = null;
            sel = null;
            draw();
            A.tray.querySelector('.mk-slots').scrollTop = 0;
          },
        }),
      n = Object.values(d.tray).reduce((a, b) => a + b, 0);
    const u = pict(UNDO, 'Undo', undo);
    u.disabled = !past.length;
    const slots = h('div', { class: 'mk-slots two' }, kids);
    A.tray.replaceChildren(
      h('div', { class: 'mk-tabs' }, tb('room', 'Room', 'What is in the room'), tb('box', `Parts<b>${n}</b>`, 'What the player gets')),
      slots,
      h(
        'div',
        { class: 'mk-btns' },
        h('div', { class: 'mk-row one' }, u),
        h('button', {
          type: 'button',
          class: 'mk-go',
          'aria-label': 'Try it',
          html: TRI,
          onclick: () => {
            audio.wake();
            trying(d);
          },
        }),
      ),
    );
    slots.scrollTop = y;
  }
  // What can be changed about the thing she has tapped.
  // It waits until the finger is gone, so that the same tap does not press one of its buttons as well.
  let held = false,
    wait = 0;
  addEventListener('pointerdown', () => (held = true), true);
  for (const e of ['pointerup', 'pointercancel'])
    addEventListener(
      e,
      () => {
        held = false;
        clearTimeout(wait);
        wait = setTimeout(() => sel && d && !A.board.querySelector('.mk-tool') && tools(), 110);
        lifted = performance.now();
      },
      true,
    );
  let lifted = -999;
  function tools() {
    A.board.querySelector('.mk-tool')?.remove();
    if (!sel || !d || held || performance.now() - lifted < 100) return;
    const { o, loose } = sel,
      K = [],
      redo = (f) => () => {
        memo();
        f();
        changed();
      };
    const num = (v, a, b, f, face) =>
      h(
        'span',
        { class: 'mk-num' },
        pict(
          MINUS,
          'Less',
          redo(() => f(Math.max(a, v - 1))),
        ),
        h('b', { html: `${face || ''}${v}` }),
        pict(
          PLUS,
          'More',
          redo(() => f(Math.min(b, v + 1))),
        ),
      );
    if (!loose) {
      const t = o[0],
        more = (o[4] ||= {});
      if (t !== 'pipe' && PARTS[t].turns > 1)
        K.push(
          pict(
            TURN,
            'Turn it',
            redo(() => (o[3] = ((o[3] || 0) + 1) % PARTS[t].turns)),
          ),
        );
      if (t === 'pipe')
        K.push(
          pict(
            TURN,
            'Turn the end',
            redo(() => (more.to[2] = [3, 2, 0, 1][more.to[2] || 0])),
          ),
        );
      if (t === 'hatch') K.push(num(more.n, 1, 12, (v) => (more.n = v), `<svg viewBox="-26 -32 62 54">${crab(0)}</svg>`));
      if (t === 'clock')
        K.push(
          num(more.on, 1, 9, (v) => (more.on = v), '<i class="lit1"></i>'),
          num(more.off, 1, 9, (v) => (more.off = v), '<i></i>'),
        );
      if (t === 'vent')
        K.push(
          ...['bubble', 'rock', 'core'].map((k) =>
            h('button', {
              type: 'button',
              class: 'mk-s' + ((more.kind || 'bubble') === k ? ' on' : ''),
              'aria-label': k,
              html: `<svg viewBox="-34 -34 68 68">${STUFFS[k]()}</svg>`,
              onclick: redo(() => {
                if (k === 'bubble') delete more.kind;
                else more.kind = k;
              }),
            }),
          ),
        );
      if (SOURCE.includes(t) || SINK.includes(t))
        K.push(
          h(
            'span',
            { class: 'mk-wire', role: 'group', 'aria-label': 'Cable' },
            (SINK.includes(t) && t !== 'gate' && t !== 'trap' ? [0, 1, 2, 3] : [1, 2, 3]).map((k) =>
              h('button', {
                type: 'button',
                class: 'mk-dot',
                style: `--c:${NETC[k] || 'transparent'}`,
                'aria-label': k ? `Cable ${k}` : 'No cable: always on',
                'aria-pressed': String((more.net || 0) === k),
                onclick: redo(() => {
                  if (k) more.net = k;
                  else delete more.net;
                }),
              }),
            ),
          ),
        );
    }
    K.push(
      pict(
        BIN,
        'Throw it away',
        redo(() => {
          if (loose) d.stuff = d.stuff.filter((q) => q !== o);
          else d.things = d.things.filter((q) => q !== o);
          sel = null;
        }),
      ),
    );
    A.board.append(h('div', { class: 'mk-tool' + ((loose ? o[2] : o[2] + PARTS[o[0]].size[1] / 2) > 6.5 ? ' up1' : '') }, K));
    A.say('');
  }
  const pick = (t) => {
    tool = tool === t ? null : t;
    sel = null;
    A.say(tool ? about(t) : '');
    tray();
    tools();
  };
  function trying(r) {
    const l = lacks(r);
    if (l) return A.toast(l, 3600);
    const back = () => edit(r);
    leave();
    A.play(r, {
      test: true,
      back,
      after: (n, list) => {
        r.best = list;
        r.done = n;
        store(r);
        return () => {
          A.show(
            panel(
              'small mk-done',
              h('h1', {}, 'There is a way!'),
              h('p', {}, 'Your room works. Now you can send it to a friend.'),
              h(
                'div',
                { class: 'row mid' },
                first(
                  h('button', {
                    type: 'button',
                    class: 'go pict',
                    html: `${SEND}<span>Send</span>`,
                    onclick: () => {
                      audio.wake();
                      send(r, back);
                    },
                  }),
                ),
                btn('Keep building', back, 'go soft'),
              ),
            ),
            { esc: back },
          );
        };
      },
    });
  }
  /* ---------- fingers ---------- */
  const DEF = {
      hatch: () => ({ n: 6 }),
      clock: () => ({ net: 2, on: 3, off: 3 }),
      socket: () => ({ net: 1 }),
      switch: () => ({ net: 1 }),
      plate: () => ({ net: 1 }),
      wheel: () => ({ net: 2 }),
      gate: () => ({ net: 1 }),
      trap: () => ({ net: 1 }),
      belt: () => ({ net: 2 }),
      magnet: () => ({ net: 2 }),
    },
    near =
      (c) =>
      ([x, y]) =>
        c[0] >= x && c[0] < x + 1 && c[1] >= y && c[1] < y + 1;
  const hit = (c) => {
    const [x, y] = c,
      s = d.stuff.findLast((o) => Math.hypot(o[1] - x, o[2] - y) < 0.55);
    if (s) return { o: s, loose: true };
    const e = d.things.find((o) => o[0] === 'pipe' && near(c)(o[4].to));
    if (e) return { o: e, end: true };
    const t = d.things.findLast((o) => {
      const [a, b] = PARTS[o[0]].size;
      return x > o[1] - 0.1 && x < o[1] + a + 0.1 && y > o[2] - 0.15 && y < o[2] + b + 0.1;
    });
    return t ? { o: t } : null;
  };
  const free = (t, x, y, but) => (LOOSE.includes(t) ? d.map[y]?.[x] === '.' : room1(d, t, x, y, but));
  const at = (t, c) =>
    LOOSE.includes(t) || t === 'end'
      ? [Math.max(0, Math.min(W - 1, Math.floor(c[0]))), Math.max(0, Math.min(H - 1, Math.floor(c[1])))]
      : A.snap(t, c);
  function carry(e, what) {
    if (act) return;
    e.preventDefault();
    audio.wake();
    act = { ...what, x0: e.clientX, y0: e.clientY, id: e.pointerId, touch: e.pointerType !== 'mouse', moved: false };
    addEventListener('pointermove', move);
    addEventListener('pointerup', up);
    addEventListener('pointercancel', stop);
  }
  const inside = (c) => c[0] > -0.4 && c[1] > -0.4 && c[0] < W + 0.4 && c[1] < H + 0.4;
  const place = (e) => {
    const c = A.view().cell(e);
    return [c[0] + (act.dx || 0), c[1] + (act.dy || 0) - (act.touch && !act.o ? 1.2 : 0)];
  };
  function move(e) {
    if (!act || e.pointerId !== act.id) return;
    if (act.paint) return brush(e);
    if (!act.moved && Math.hypot(e.clientX - act.x0, e.clientY - act.y0) < 7) return;
    act.moved = true;
    if (tool) {
      tool = null;
      tray();
    }
    sel = null;
    tools();
    A.say('');
    const c = place(e);
    if (!inside(c)) {
      act.at = null;
      return A.ghost(null);
    }
    const t = act.end ? 'end' : act.t || act.o[0],
      [x, y] = at(t, c);
    act.at = [x, y];
    if (act.end) {
      act.ok = d.map[y][x] === '.';
      A.ghost('end', act.o[4].to[2] || 0, x, y, act.ok);
    } else {
      act.ok = free(t, x, y, act.o);
      A.ghost(t, act.o && !act.loose ? act.o[3] || 0 : 0, x, y, act.ok);
    }
  }
  function off() {
    removeEventListener('pointermove', move);
    removeEventListener('pointerup', up);
    removeEventListener('pointercancel', stop);
    A.ghost(null);
    const a = act;
    act = null;
    return a;
  }
  const stop = () => {
    const a = off();
    if (a?.paint && a.any) changed();
  };
  function up(e) {
    if (!act || e.pointerId !== act.id) return;
    const a = off();
    if (!d) return;
    if (a.paint) {
      if (a.any) changed();
      return;
    }
    if (!a.moved) {
      if (a.o) {
        sel = { o: a.o, loose: a.loose };
        tools();
        A.say('');
      } else pick(a.t);
      return;
    }
    if (!a.at) {
      if (a.o && !a.end) {
        memo();
        if (a.loose) d.stuff = d.stuff.filter((q) => q !== a.o);
        else d.things = d.things.filter((q) => q !== a.o);
        A.sfx('gulp');
        changed();
      }
      return;
    }
    if (!a.ok) return A.sfx('empty');
    const [x, y] = a.at;
    memo();
    if (a.end) {
      a.o[4].to[0] = x;
      a.o[4].to[1] = y;
    } else if (a.loose) {
      a.o[1] = x + 0.5;
      a.o[2] = y + 0.6;
    } else if (a.o) {
      a.o[1] = x;
      a.o[2] = y;
    } else if (!add(a.t, x, y)) return;
    A.sfx('knock');
    changed();
  }
  function add(t, x, y) {
    if (LOOSE.includes(t)) {
      if (d.stuff.length >= 8) {
        past.pop();
        A.toast('Eight of these are enough for one room.');
        return false;
      }
      d.stuff.push([t, x + 0.5, y + 0.6]);
      return true;
    }
    if (d.things.length >= 50) {
      past.pop();
      A.toast('This room is full.');
      return false;
    }
    const o = [t, x, y, 0, DEF[t]?.() || {}];
    if (t === 'pipe') {
      let e = null;
      for (let i = 0; i < W * H && !e; i++) {
        const X = (x + 4 + i) % W,
          Y = (Math.max(0, y - 3) + Math.floor(i / W)) % H;
        if (d.map[Y][X] === '.' && fits({ ...d, things: [...d.things, ['post', x, y, 0, {}]] }, [], 'spike', X, Y)) e = [X, Y, 0];
      }
      o[4].to = e || [0, 0, 0];
    }
    d.things.push(o);
    sel = { o };
    return true;
  }
  function brush(e) {
    const c = A.view().cell(e),
      x = Math.floor(c[0]),
      y = Math.floor(c[1]);
    if (x < 0 || y < 0 || x >= W || y >= H || act.last === `${x},${y}`) return;
    act.last = `${x},${y}`;
    const put = act.paint;
    if (d.map[y][x] === put) return;
    if (put !== '.' && !fits({ map: Array(H).fill('.'.repeat(W)), things: d.things }, [], 'spike', x, y)) return;
    if (!act.any) memo();
    act.any = true;
    d.map[y] = d.map[y].slice(0, x) + put + d.map[y].slice(x + 1);
    A.look(d);
  }
  function down(e) {
    if (!d || e.target.closest('.mk-tool, .mk-say')) return;
    const c = A.view().cell(e);
    if (tool && '#s.'.includes(tool)) {
      const x = Math.floor(c[0]),
        y = Math.floor(c[1]),
        same = d.map[y]?.[x] === tool;
      carry(e, { paint: same ? '.' : tool });
      return brush(e);
    }
    if (tool) {
      const t = tool,
        [x, y] = at(t, c);
      if (!inside(c)) return;
      if (!free(t, x, y)) return A.sfx('empty');
      memo();
      if (add(t, x, y)) {
        tool = null;
        A.sfx('knock');
        changed();
      }
      return;
    }
    const q = hit(c);
    if (!q) {
      sel = null;
      tools();
      return;
    }
    const o = q.o,
      [a, b] = q.loose ? [0, 0] : q.end ? [1, 1] : PARTS[o[0]].size,
      from = q.end ? o[4].to : [o[1], o[2]];
    carry(e, { ...q, dx: from[0] + a / 2 - c[0], dy: from[1] + b / 2 - c[1] });
  }
  return {
    shelf,
    down,
    get on() {
      return !!d;
    },
    get draft() {
      return d;
    },
    draw,
    edit,
    leave,
    spout,
  };
}
