// The contests. Each one has two sides. play: what a player sees and does, on every device. host: who decides, on one device only.
// c: box, data, me, seats [{seat, name, look, lv}], send(m) to the host, on = (m) => ..., done(), left(ms), say(text). lv: 0 little, 1 kid, 2 grown up.
// H: data, seats(), all(m), to(seat, m), on = (seat, m) => ..., end(scores), after(ms, f), left = (seat) => ...
import { h, btn } from '../js/ui.js';
import { creature, itemSVG, itemNames, CREATURES } from '../js/creatures.js';
import { puppet, names as puppets } from '../story/puppets.js';
import { join } from '../young/cast.js';
import { face } from '../js/party.js';
import { tell } from '../js/young.js';
import * as audio from '../js/audio.js';
import { FACTS, DRAW1, DRAW2 } from './facts.js';
import { bump } from './bump.js';
import { dance } from './dance.js';

export const rng = (s) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const R = Math.random,
  int = (a, b, r = R) => a + Math.floor(r() * (b - a + 1)),
  some = (l, r = R) => l[Math.floor(r() * l.length)],
  mix = (l, r = R) => {
    const a = l.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  },
  sleep = (ms) => new Promise((f) => setTimeout(f, ms)),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  num = (v) => (Number.isFinite(v) ? v : 0);
let P1 = null;
export function pic(n) {
  P1 ||= (join(), new Set(puppets()));
  const id = { 'ice cream': 'icecream', whale: 'bertha', crab: 'racer' }[n] || n,
    s = h('span', { class: 'rf-pic' });
  s.append(
    CREATURES.includes(id) && !P1.has(id)
      ? creature(id)
      : P1.has(id)
        ? puppet(id)
        : itemNames.includes(id)
          ? h('div', { html: itemSVG(id) }).firstChild
          : creature('biscuit'),
  );
  return s;
}
const who = (s, cls = '') =>
    h('span', { class: 'rf-who ' + cls, 'data-seat': s.seat }, h('i', { class: 'face' }, face(s.look)), h('b', {}, s.name)),
  NOTES = [60, 64, 67, 72],
  ding = (i, len = 0.4) => audio.note(NOTES[i], 0, len);
// A row with everybody in it, and what they have so far.
const table = (c, start = '') => {
  const T = new Map(c.seats.map((s) => [s.seat, h('em', {}, String(start))])),
    el = h(
      'div',
      { class: 'rf-table' },
      c.seats.map((s) => {
        const w = who(s, s.seat === c.me.seat ? 'mine' : '');
        w.append(T.get(s.seat));
        return w;
      }),
    );
  return {
    el,
    set: (seat, v, cls) => {
      const e = T.get(seat);
      if (!e) return;
      e.replaceChildren(v instanceof Node ? v : String(v));
      if (cls !== undefined) e.parentNode.className = `rf-who ${seat === c.me.seat ? 'mine' : ''} ${cls}`;
    },
  };
};
const pearls = (n) =>
  h(
    'span',
    { class: 'rf-pearls' },
    [0, 1, 2].map((i) => h('i', { class: i < n ? '' : 'gone' })),
  );

export const EVENTS = {
  dance: dance(pic, rng),
  bump: bump(pic),
  /* ---------- the race ---------- */
  race: {
    name: 'Seahorse race',
    rule: 'Tap up or down to change lanes. Take the stars, and stay out of the seaweed.',
    icon: () => pic('grace'),
    color: '#1f9fb5',
    data: () => ({ seed: int(1, 1e9), len: 8200 }),
    play(c) {
      const r = rng(c.data.seed),
        LEN = c.data.len,
        LN = 4,
        lv = c.me.lv,
        O = [];
      for (let x = 900; x < LEN - 500; x += int(210, 330, r)) {
        const rows = mix([0, 1, 2, 3], r),
          n = r() < 0.3 ? 2 : 1;
        for (let i = 0; i < n; i++) O.push({ x: x + int(-40, 40, r), l: rows[i], k: r() < 0.62 ? 'weed' : 'urchin' });
        if (r() < 0.5) O.push({ x, l: rows[3], k: r() < 0.55 ? 'star' : 'peel' });
      }
      const track = h('div', { class: 'rf-track' }),
        far = h('div', { class: 'rf-far' }),
        item = h('button', { type: 'button', class: 'rf-item', 'aria-label': 'Drop a banana peel', disabled: true }, pic('banana')),
        map = h('div', { class: 'rf-map' }),
        view = h('div', { class: 'rf-race' }, far, track, map, item, h('div', { class: 'rf-go' }, '3')),
        S = new Map();
      const mine = { x: 0, l: c.seats.findIndex((s) => s.seat === c.me.seat) % LN, y: 0, slow: 0, fast: 0, hit: 0, peel: 0, t: 0 };
      mine.y = mine.l;
      for (const [i, s] of c.seats.entries()) {
        const e = h(
            'div',
            { class: 'rf-rider' + (s.seat === c.me.seat ? ' me' : '') },
            pic('grace'),
            h('i', { class: 'face' }, face(s.look)),
          ),
          d = h('i', { class: 'face' }, face(s.look));
        track.append(e);
        map.append(d);
        S.set(s.seat, { e, d, x: 0, y: i % LN, l: i % LN, vx: 0, at: 0, fin: 0, st: '' });
      }
      const put = (o) => {
        const e = h(
          'div',
          { class: 'rf-ob ' + o.k },
          o.k === 'star'
            ? pic('star')
            : o.k === 'peel'
              ? pic('banana')
              : o.k === 'mine'
                ? h('span', {
                    class: 'rf-peel',
                    html: '<svg viewBox="0 0 60 60"><path d="M30 8 C34 20 34 26 32 34 C44 34 54 40 56 52 C46 46 38 44 31 44 C24 44 14 46 5 53 C6 41 15 34 27 34 C24 26 25 18 26 9Z" fill="#ffd23d" stroke="#fff6f0" stroke-width="4" stroke-linejoin="round"/></svg>',
                  })
                : h('span', {
                    html:
                      o.k === 'weed'
                        ? '<svg viewBox="0 0 60 80"><path d="M20 78 C6 60 30 48 18 30 C12 20 18 10 22 4 C22 16 32 22 30 34 C28 48 22 58 32 78Z M40 78 C52 62 34 52 44 36 C48 28 46 20 44 14 C54 26 58 36 52 48 C48 58 48 66 50 78Z" fill="#2f9d5a" stroke="#fff6f0" stroke-width="4" stroke-linejoin="round"/></svg>'
                        : '<svg viewBox="0 0 60 60"><path d="M30 2 L35 17 L48 7 L45 22 L59 24 L47 33 L56 45 L41 43 L40 58 L30 47 L19 58 L18 43 L3 45 L13 33 L1 24 L15 22 L12 7 L25 17Z" fill="#4b2a63" stroke="#fff6f0" stroke-width="4" stroke-linejoin="round"/><circle cx="23" cy="29" r="4" fill="#fff"/><circle cx="37" cy="29" r="4" fill="#fff"/></svg>',
                  }),
        );
        e.style.left = `${o.x}px`;
        e.style.top = `${(o.l + 0.5) * 25}%`;
        track.append(e);
        o.e = e;
        return o;
      };
      if (lv === 0) {
        const q = rng(c.data.seed + 7);
        for (let i = O.length - 1; i >= 0; i--) if ((O[i].k === 'weed' || O[i].k === 'urchin') && q() < 0.45) O.splice(i, 1);
      }
      O.forEach(put);
      track.append(h('div', { class: 'rf-finish', style: `left:${LEN}px` }));
      c.box.append(view);
      let on = false,
        last = 0,
        sent = 0,
        over = false;
      const steer = (d) => {
          if (!on || over || mine.hit > 0) return;
          const l = clamp(mine.l + d, 0, LN - 1);
          if (l !== mine.l) {
            mine.l = l;
            audio.pluck();
          }
        },
        drop = () => {
          if (!mine.peel || !on) return;
          mine.peel = 0;
          item.disabled = true;
          item.classList.remove('on');
          c.send({ k: 'peel', x: Math.round(mine.x - 90), l: mine.l });
        };
      view.onpointerdown = (e) => {
        if (e.target.closest('.rf-item')) return;
        const q = view.getBoundingClientRect();
        steer(e.clientY < q.top + q.height / 2 ? -1 : 1);
      };
      item.onclick = () => {
        audio.wake();
        drop();
      };
      c.keys = (e) => {
        if (e.key === 'ArrowUp') steer(-1);
        else if (e.key === 'ArrowDown') steer(1);
        else if (e.key === ' ' || e.key === 'ArrowLeft') drop();
        else return;
        e.preventDefault();
      };
      c.on = (m) => {
        if (m.k === 'at') {
          const q = S.get(m.s);
          if (q && m.s !== c.me.seat)
            Object.assign(q, { x1: num(m.x), l: clamp(num(m.l), 0, 3), st: m.st || '', at: performance.now(), vx: num(m.v) });
        }
        if (m.k === 'peel') {
          O.push(put({ x: num(m.x), l: clamp(num(m.l), 0, 3), k: 'mine', by: m.s, born: performance.now() }));
          audio.pop();
        }
        if (m.k === 'fin') {
          const q = S.get(m.s);
          if (q) {
            q.fin = m.n;
            q.x1 = LEN + 160 - m.n * 40;
            const f = h('b', { class: 'rf-place' }, ['1st', '2nd', '3rd', '4th'][m.n - 1]);
            q.e.append(f);
          }
        }
      };
      (async () => {
        const g = view.querySelector('.rf-go');
        for (const t of ['3', '2', '1']) {
          g.textContent = t;
          audio.pluck();
          await sleep(750);
        }
        g.textContent = 'Go!';
        audio.done();
        on = true;
        last = performance.now();
        setTimeout(() => g.remove(), 700);
      })();
      const frame = (now) => {
        if (!view.isConnected) return;
        requestAnimationFrame(frame);
        const dt = on ? Math.min(0.06, (now - last) / 1000) : 0;
        last = now;
        const W = view.clientWidth,
          z = W < 620 ? 0.72 : 1;
        if (on && !over) {
          mine.t += dt;
          mine.slow = Math.max(0, mine.slow - dt);
          mine.fast = Math.max(0, mine.fast - dt);
          mine.hit = Math.max(0, mine.hit - dt);
          const lead = Math.max(...[...S.values()].map((q) => q.x), mine.x),
            behind = lead - mine.x > 260 ? 1.09 : 1,
            goal = mine.hit ? 0 : 252 * (mine.slow ? 0.45 : 1) * (mine.fast ? 1.6 : 1) * behind * (lv === 0 ? 1.05 : 1);
          mine.v = (mine.v || 0) + (goal - (mine.v || 0)) * Math.min(1, dt * 5);
          mine.x += mine.v * dt;
          for (const o of O) {
            if (o.off || Math.abs(o.x - mine.x) > 34 || Math.abs(o.l - mine.y) > 0.45) continue;
            if (o.k === 'mine' && o.by === c.me.seat && now - o.born < 1200) continue;
            o.off = true;
            o.e.classList.add('took');
            if (o.k === 'star') {
              mine.fast = 1.4;
              audio.shimmer();
            } else if (o.k === 'peel') {
              if (!mine.peel) {
                mine.peel = 1;
                item.disabled = false;
                item.classList.add('on');
              }
              audio.pop();
            } else if (o.k === 'weed') {
              mine.slow = lv === 0 ? 0.6 : 1.1;
              audio.oops();
            } else {
              mine.hit = lv === 0 ? 0.5 : 0.9;
              mine.fast = 0;
              audio.oops();
            }
          }
          if (now - sent > 70) {
            sent = now;
            c.send({ k: 'at', x: Math.round(mine.x), l: mine.l, v: Math.round(mine.v), st: mine.hit ? 'hit' : mine.fast ? 'fast' : '' });
          }
          if (mine.x >= LEN) {
            over = true;
            c.send({ k: 'fin', t: Math.round(mine.t * 1000) });
            audio.fanfare();
          }
        }
        mine.y += (mine.l - mine.y) * Math.min(1, (dt || 0.016) * 11);
        const cam = clamp(mine.x - (W / z) * 0.24, -200, LEN - (W / z) * 0.62);
        track.style.transform = `scale(${z}) translate3d(${-cam}px,0,0)`;
        far.style.backgroundPositionX = `${(-cam * 0.35).toFixed(1)}px`;
        for (const [seat, q] of S) {
          if (seat === c.me.seat) {
            q.x = mine.x;
            q.y = mine.y;
            q.st = mine.hit ? 'hit' : mine.fast ? 'fast' : '';
            if (over && q.x1) q.x = q.x1;
          } else {
            const want = (q.x1 ?? 0) + (q.fin ? 0 : (q.vx * (now - q.at)) / 1000);
            q.x += (want - q.x) * Math.min(1, dt * 9 || 0.1);
            q.y += (q.l - q.y) * Math.min(1, dt * 9 || 0.1);
          }
          q.e.style.transform = `translate3d(${q.x}px,0,0)`;
          q.e.style.top = `${(q.y + 0.5) * 25}%`;
          q.e.classList.toggle('hit', q.st === 'hit');
          q.e.classList.toggle('fast', q.st === 'fast');
          q.d.style.left = `${clamp(q.x / LEN, 0, 1) * 100}%`;
        }
      };
      requestAnimationFrame(frame);
    },
    host(H) {
      const at = {},
        fin = [];
      let last = 0;
      const end = () => {
        const s = {};
        for (const q of H.seats()) {
          const i = fin.indexOf(q);
          s[q] = i >= 0 ? 1e6 - i : at[q] || 0;
        }
        H.end(s, 1600);
      };
      H.on = (s, m) => {
        if (m.k === 'at') {
          at[s] = num(m.x);
          H.all({ k: 'at', s, x: m.x, l: m.l, v: m.v, st: m.st }, s);
        } else if (m.k === 'peel') H.all({ k: 'peel', s, x: m.x, l: m.l });
        else if (m.k === 'fin' && !fin.includes(s)) {
          fin.push(s);
          H.all({ k: 'fin', s, n: fin.length });
          if (fin.length === 1)
            H.after(14000, () => {
              if (!last++) end();
            });
          check();
        }
      };
      const check = () => {
        if (H.seats().every((s) => fin.includes(s)) && !last++) end();
      };
      H.left = check;
      H.after(95000, () => {
        if (!last++) end();
      });
    },
  },

  /* ---------- the tune ---------- */
  tune: {
    name: 'Copy that tune',
    rule: 'One of you adds a note. Then everybody plays the whole tune. A mistake costs a pearl.',
    icon: () => pic('note'),
    color: '#8a5fc0',
    data: () => ({}),
    play(c) {
      const T = table(c, ''),
        msg = h('p', { class: 'rf-msg' }),
        B = [0, 1, 2, 3].map((i) => h('button', { type: 'button', class: `rf-shell s${i}`, 'aria-label': `shell ${i + 1}` }, pic('shell'))),
        box = h('div', { class: 'rf-shells off' }, B);
      c.box.append(T.el, msg, box);
      c.seats.forEach((s) => T.set(s.seat, pearls(3)));
      let mode = '',
        need = [],
        at = 0,
        turn = 0;
      const lit = async (i, ms) => {
          B[i].classList.add('on');
          ding(i);
          await sleep(ms);
          B[i].classList.remove('on');
        },
        set = (m) => {
          mode = m;
          box.classList.toggle('off', !m);
        },
        hit = (i) => {
          if (!mode) return;
          lit(i, 160);
          if (mode === 'add') {
            set('');
            return c.send({ k: 'add', i });
          }
          if (i !== need[at]) {
            set('');
            audio.oops();
            msg.textContent = 'Oh no!';
            box.classList.add('bad');
            return c.send({ k: 'copy', n: turn, ok: false });
          }
          if (++at === need.length) {
            set('');
            msg.textContent = 'Got it!';
            audio.done();
            c.send({ k: 'copy', n: turn, ok: true });
          }
        };
      B.forEach(
        (b, i) =>
          (b.onpointerdown = (e) => {
            e.preventDefault();
            audio.wake();
            hit(i);
          }),
      );
      c.keys = (e) => {
        const i = '1234'.indexOf(e.key);
        if (i >= 0) hit(i);
      };
      c.on = async (m) => {
        if (m.k === 'who') {
          box.classList.remove('bad');
          const w = c.seats.find((s) => s.seat === m.s);
          T.el.querySelectorAll('.rf-who').forEach((e) => e.classList.toggle('turn', +e.dataset.seat === m.s));
          if (m.s === c.me.seat) {
            msg.textContent = 'Your turn! Add a note.';
            if (c.me.lv === 0) tell('Your turn! Tap a shell.');
            set('add');
          } else {
            msg.textContent = `${w?.name || 'Somebody'} adds a note.`;
            set('');
          }
        }
        if (m.k === 'tune') {
          set('');
          turn = m.n;
          need = c.me.lv === 0 ? m.t.slice(-3) : m.t;
          at = 0;
          msg.textContent = 'Listen.';
          await sleep(450);
          const ms = clamp(430 - m.t.length * 14, 250, 430);
          for (const i of need) {
            if (turn !== m.n || !box.isConnected) return;
            await lit(i, ms);
            await sleep(90);
          }
          if (turn !== m.n) return;
          msg.textContent = 'Now you!';
          if (c.me.lv === 0) tell('Now you!');
          set('copy');
        }
        if (m.k === 'pearls') for (const s in m.p) T.set(+s, m.p[s] > 0 ? pearls(m.p[s]) : 'out', m.p[s] > 0 ? '' : 'gone1');
      };
    },
    host(H) {
      const p = {},
        best = {};
      for (const s of H.seats()) {
        p[s] = 3;
        best[s] = 0;
      }
      const t = [int(0, 3), int(0, 3)];
      let k = 0,
        n = 0,
        got = {},
        stage = '',
        wait = 0;
      const alive = () => H.seats().filter((s) => p[s] > 0),
        fin = () => H.end(Object.fromEntries(H.seats().map((s) => [s, p[s] * 100 + best[s]])), 1000);
      const add = () => {
          const A = alive(),
            all = H.seats();
          if (n >= 10 || (all.length > 1 ? A.length < 2 : !A.length)) return fin();
          stage = 'add';
          const s = A[k++ % A.length];
          add.s = s;
          H.all({ k: 'who', s });
          const my = ++wait;
          H.after(9000, () => my === wait && note(int(0, 3)));
        },
        note = (i) => {
          stage = 'copy';
          t.push(i);
          n++;
          got = {};
          H.all({ k: 'tune', t, n });
          const my = ++wait;
          H.after(4500 + t.length * 1500, () => my === wait && judge());
        },
        judge = () => {
          wait++;
          for (const s of H.seats())
            if (got[s]) best[s] = n;
            else if (p[s] > 0) p[s]--;
          H.all({ k: 'pearls', p });
          H.after(1300, add);
        };
      H.on = (s, m) => {
        if (m.k === 'add' && stage === 'add' && s === add.s) note(clamp(Math.round(num(m.i)), 0, 3));
        if (m.k === 'copy' && stage === 'copy' && m.n === n && !(s in got)) {
          got[s] = !!m.ok;
          if (H.seats().every((q) => q in got)) {
            stage = '';
            judge();
          }
        }
      };
      H.left = (s) => {
        if (stage === 'add' && s === add.s) note(int(0, 3));
        else if (stage === 'copy' && H.seats().every((q) => q in got)) {
          stage = '';
          judge();
        }
      };
      H.after(600, add);
    },
  },

  /* ---------- Yachtsea ---------- */
  dice: {
    name: 'Yachtsea',
    rule: 'Three rolls for every hand. Keep the good ones, and roll the others again. Four hands.',
    icon: () =>
      h('span', {
        class: 'rf-pic',
        html: '<svg viewBox="0 0 100 100"><path d="M8 66 H92 L80 88 H22Z" fill="#c9693f" stroke="#fff6f0" stroke-width="5" stroke-linejoin="round"/><rect x="30" y="16" width="42" height="42" rx="9" fill="#fff" stroke="#4b2a63" stroke-width="5" transform="rotate(-8 50 38)"/><g fill="#e8483f"><circle cx="41" cy="29" r="5"/><circle cx="60" cy="46" r="5"/><circle cx="51" cy="37" r="5"/></g></svg>',
      }),
    color: '#2f7fd6',
    data: () => ({}),
    play(c) {
      let D = [],
        keep = [],
        rolls = 0,
        hand = 0,
        total = 0;
      const used = {},
        T = table(c, 0),
        dice = h('div', { class: 'rf-dice' }),
        roll = btn('Roll', () => {
          audio.wake();
          go();
        }),
        sheet = h('div', { class: 'rf-boxes' }),
        msg = h('p', { class: 'rf-msg' });
      c.box.append(T.el, dice, h('div', { class: 'row mid' }, roll), msg, sheet);
      const spots = {
          1: [[50, 50]],
          2: [
            [28, 28],
            [72, 72],
          ],
          3: [
            [26, 26],
            [50, 50],
            [74, 74],
          ],
          4: [
            [28, 28],
            [72, 28],
            [28, 72],
            [72, 72],
          ],
          5: [
            [26, 26],
            [74, 26],
            [50, 50],
            [26, 74],
            [74, 74],
          ],
          6: [
            [28, 24],
            [72, 24],
            [28, 50],
            [72, 50],
            [28, 76],
            [72, 76],
          ],
        },
        pip = (n) => `<svg viewBox="0 0 100 100">${spots[n].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="10"/>`).join('')}</svg>`;
      function draw(spin) {
        dice.replaceChildren(
          ...[0, 1, 2, 3, 4].map((i) => {
            const b = h('button', {
              type: 'button',
              class: 'rf-die' + (keep[i] ? ' kept' : '') + (spin && !keep[i] ? ' spin' : '') + (D[i] ? '' : ' blank'),
              'aria-label': D[i] ? `${D[i]}${keep[i] ? ', kept' : ''}` : 'not rolled yet',
              'aria-pressed': String(!!keep[i]),
              html: D[i] ? pip(D[i]) : '',
              onclick: () => {
                if (!rolls || rolls > 2) return;
                audio.wake();
                audio.pluck();
                keep[i] = !keep[i];
                draw();
              },
            });
            return b;
          }),
        );
        roll.disabled = rolls > 2;
        roll.textContent = ['Roll', 'Roll again', 'Last roll', 'No more rolls'][rolls];
        msg.textContent = !rolls ? `Hand ${hand + 1} of 4` : rolls < 3 ? 'Tap the dice you want to keep, or pick a box.' : 'Pick a box.';
        const V = Object.fromEntries(BOXES.map(([k, , f]) => [k, rolls && !(k in used) ? f(D) : 0])),
          top = Math.max(...Object.values(V));
        sheet.replaceChildren(
          ...BOXES.map(([k, n]) => {
            const b = h(
              'button',
              {
                type: 'button',
                class: `rf-box${k in used ? ' used' : ''}${rolls && top && V[k] === top && c.me.lv === 0 ? ' best' : ''}`,
                disabled: !rolls || k in used,
                onclick: () => {
                  audio.wake();
                  take(k, V[k]);
                },
              },
              h('span', {}, n),
              h('b', {}, k in used ? used[k] : rolls ? V[k] : ''),
            );
            return b;
          }),
        );
      }
      function go() {
        if (rolls > 2) return;
        if (rolls && keep.filter(Boolean).length === 5) return;
        rolls++;
        for (let i = 0; i < 5; i++) if (!keep[i]) D[i] = int(1, 6);
        audio.pop();
        draw(true);
        if (rolls === 3) keep = [1, 1, 1, 1, 1];
      }
      function take(k, v) {
        used[k] = v;
        total += v;
        v >= 40 ? audio.fanfare() : v ? audio.done() : audio.oops();
        c.send({ k: 'sum', v: total, n: ++hand });
        D = [];
        keep = [];
        rolls = 0;
        if (hand === 4) {
          draw();
          roll.disabled = true;
          roll.textContent = 'Done!';
          msg.textContent = 'Waiting for the others.';
          sheet.querySelectorAll('button').forEach((b) => (b.disabled = true));
        } else draw();
      }
      c.on = (m) => {
        if (m.k === 'sum') T.set(m.s, m.v, m.n > 3 ? 'ready' : '');
      };
      draw();
    },
    host(H) {
      const v = {},
        n = {};
      const check = () => H.seats().every((s) => n[s] >= 4) && H.end(Object.fromEntries(H.seats().map((s) => [s, v[s] || 0])), 1500);
      H.on = (s, m) => {
        if (m.k !== 'sum') return;
        v[s] = clamp(num(m.v), 0, 300);
        n[s] = num(m.n);
        H.all({ k: 'sum', s, v: v[s], n: n[s] });
        check();
      };
      H.left = check;
      H.clock(130000, () => H.end(Object.fromEntries(H.seats().map((s) => [s, v[s] || 0])), 600));
    },
  },

  /* ---------- battle of wits ---------- */
  wits: {
    name: 'Strange but true',
    rule: 'A word is missing. Make up an answer that the others will believe, and then find the real one.',
    icon: () => pic('bookworm'),
    color: '#c9693f',
    data: () => ({}),
    play(c) {
      const T = table(c, 0),
        q = h('p', { class: 'rf-fact' }),
        area = h('div', { class: 'rf-area' });
      c.box.append(T.el, q, area);
      let n = 0;
      const wait = (t) => area.replaceChildren(h('p', { class: 'rf-msg' }, t), h('div', { class: 'dots1' }, h('i'), h('i'), h('i'))),
        gap = (t, a = '') => {
          const [x, y] = t.split('___');
          q.replaceChildren(x, h('u', { class: a ? 'full' : '' }, a || '\u2003\u2003\u2003'), y);
        };
      c.on = (m) => {
        if (m.k === 'q') {
          n = m.n;
          gap(m.q);
          const send = (a) => {
            audio.done();
            c.send({ k: 'fake', n, a });
            wait('Now the others.');
          };
          if (c.me.lv === 0) {
            tell(`${m.q.replace('___', 'hmm')} Which silly answer do you want to give?`);
            area.replaceChildren(
              h('p', { class: 'rf-msg' }, 'Pick a silly answer.'),
              h(
                'div',
                { class: 'rf-picks' },
                m.f.map((f) =>
                  h(
                    'button',
                    {
                      type: 'button',
                      class: 'rf-pick',
                      onclick: () => {
                        audio.wake();
                        tell(f);
                        send(f);
                      },
                    },
                    f,
                  ),
                ),
              ),
            );
            return;
          }
          const inp = h('input', {
              class: 'namebox',
              type: 'text',
              maxlength: '26',
              placeholder: 'Your answer',
              'aria-label': 'Your made-up answer',
              autocomplete: 'off',
              autocapitalize: 'off',
            }),
            go = () => {
              const v = inp.value.replace(/[^\p{L}\p{N} ,'\-]/gu, '').trim();
              if (v.length < 1) return inp.focus();
              if (v.toLowerCase() === m.a.toLowerCase()) {
                area.querySelector('.rf-msg').textContent = 'Ha! That is the real answer. Now make up a wrong one.';
                inp.value = '';
                return inp.focus();
              }
              send(v);
            };
          inp.onkeydown = (e) => {
            e.stopPropagation();
            if (e.key === 'Enter') go();
          };
          area.replaceChildren(
            h('p', { class: 'rf-msg' }, 'Make something up that sounds true.'),
            inp,
            h(
              'div',
              { class: 'row mid' },
              btn('That sounds true', go),
              btn(
                'Help me',
                () => {
                  inp.value = some(m.f);
                },
                'linkish',
              ),
            ),
          );
          inp.focus({ preventScroll: true });
        }
        if (m.k === 'vote') {
          const L = m.l;
          if (c.me.lv === 0) tell(`Which one is true? ${L.map((x) => x.t).join('? ')}?`);
          area.replaceChildren(
            h('p', { class: 'rf-msg' }, 'Which one is true?'),
            h(
              'div',
              { class: 'rf-picks' },
              L.map((x) => {
                const b = h(
                  'button',
                  {
                    type: 'button',
                    class: 'rf-pick',
                    disabled: x.by === c.me.seat,
                    title: x.by === c.me.seat ? 'That one is yours' : null,
                    onclick: () => {
                      audio.wake();
                      audio.pluck();
                      area.querySelectorAll('.rf-pick').forEach((e) => {
                        e.disabled = true;
                        e.classList.toggle('mine1', e === b);
                      });
                      if (c.me.lv === 0) tell(x.t);
                      c.send({ k: 'vote', n: m.n, i: x.i });
                    },
                  },
                  x.t,
                );
                b.dataset.i = x.i;
                if (x.by === c.me.seat) b.classList.add('own');
                return b;
              }),
            ),
          );
        }
        if (m.k === 'truth') {
          area.querySelectorAll('.rf-pick').forEach((b) => {
            const x = m.l.find((y) => y.i === +b.dataset.i);
            b.disabled = true;
            b.classList.toggle('true1', !!x.true1);
            b.classList.remove('own');
            const by = c.seats.find((s) => s.seat === x.by);
            const who1 = m.v
              .filter((v) => v.i === x.i)
              .map((v) => c.seats.find((s) => s.seat === v.s))
              .filter(Boolean);
            if (by || who1.length)
              b.append(
                h(
                  'span',
                  { class: 'rf-by' },
                  by ? `${by.name} made it up` : null,
                  who1.map((s) => h('i', { class: 'face' }, face(s.look))),
                ),
              );
          });
          gap(m.q, m.a);
          audio.fanfare();
          area.querySelector('.rf-msg').textContent = 'It is true!';
          for (const s in m.p) T.set(+s, m.p[s]);
          if (c.me.lv === 0) tell(`It is true! ${m.q.replace('___', m.a)}`);
        }
      };
    },
    host(H) {
      const p = Object.fromEntries(H.seats().map((s) => [s, 0])),
        L = mix(FACTS).slice(0, 3),
        N = H.seats().length > 3 ? 2 : 3;
      let n = -1,
        fakes = {},
        votes = [],
        opts = [],
        stage = '',
        wait = 0;
      const ask = () => {
          if (++n >= N) return H.end(p, 300);
          fakes = {};
          stage = 'fake';
          const f = L[n];
          H.all({ k: 'q', n, q: f.q, a: f.a, f: f.f });
          const my = ++wait;
          H.after(75000, () => my === wait && poll());
        },
        poll = () => {
          stage = 'vote';
          wait++;
          votes = [];
          const f = L[n],
            seen = new Set([f.a.toLowerCase()]);
          opts = [{ t: f.a, true1: true }];
          for (const s in fakes) {
            const t = fakes[s];
            if (seen.has(t.toLowerCase())) continue;
            seen.add(t.toLowerCase());
            opts.push({ t, by: +s });
          }
          for (const t of mix(f.f))
            if (opts.length < Math.max(4, H.seats().length + 1) && !seen.has(t.toLowerCase())) {
              seen.add(t.toLowerCase());
              opts.push({ t });
            }
          opts = mix(opts).map((o, i) => ({ ...o, i }));
          H.all({ k: 'vote', n, l: opts.map(({ t, i, by }) => ({ t, i, by })) });
          const my = ++wait;
          H.after(45000, () => my === wait && show());
        },
        show = () => {
          stage = '';
          wait++;
          for (const v of votes) {
            const o = opts[v.i];
            if (o.true1) p[v.s] += 2;
            else if (o.by !== undefined && o.by in p) p[o.by] += 1;
          }
          H.all({ k: 'truth', q: L[n].q, a: L[n].a, l: opts, v: votes, p });
          H.after(9000, ask);
        };
      const all = () => {
        if (stage === 'fake' && H.seats().every((s) => s in fakes)) poll();
        else if (stage === 'vote' && H.seats().every((s) => votes.some((v) => v.s === s))) show();
      };
      H.on = (s, m) => {
        if (m.k === 'fake' && stage === 'fake' && m.n === n) {
          fakes[s] =
            String(m.a || '')
              .replace(/[^\p{L}\p{N} ,'\-]/gu, '')
              .trim()
              .slice(0, 26) || some(L[n].f);
          all();
        }
        if (m.k === 'vote' && stage === 'vote' && m.n === n && opts[m.i] && opts[m.i].by !== s && !votes.some((v) => v.s === s)) {
          votes.push({ s, i: m.i });
          all();
        }
      };
      H.left = all;
      H.after(300, ask);
    },
  },

  /* ---------- drawing ---------- */
  draw: {
    name: 'What is that?',
    rule: 'One of you draws. Everybody else guesses, as fast as they can.',
    solo: 'Draw it as fast as you can. Four drawings, and every second that is left is a point.',
    icon: () => pic('inky'),
    color: '#e8608a',
    data: () => ({}),
    play(c) {
      const T = table(c, 0),
        msg = h('p', { class: 'rf-msg' }),
        cv = h('canvas', { class: 'rf-paper', width: 1000, height: 700 }),
        x = cv.getContext('2d'),
        low = h('div', { class: 'rf-low' }),
        bar = h('i'),
        clock = h('div', { class: 'rf-clock' }, bar);
      c.box.append(T.el, msg, h('div', { class: 'rf-sheet' }, cv, clock), low);
      x.lineCap = x.lineJoin = 'round';
      let mine = false,
        color = '#2a1838',
        size = 9,
        on = false,
        last = null,
        buf = [],
        turn = -1,
        drawn = 0;
      const COL = ['#2a1838', '#e8483f', '#ffb81f', '#58b84e', '#2f8fd6', '#a05fc8', '#8a5a36', '#fffdf8'];
      const clean = () => {
          x.fillStyle = '#fffdf8';
          x.fillRect(0, 0, 1000, 700);
        },
        line = (p, col, w) => {
          x.strokeStyle = col;
          x.fillStyle = col;
          x.lineWidth = w;
          if (p.length === 2) {
            x.beginPath();
            x.arc(p[0], p[1], w / 2, 0, 7);
            x.fill();
            return;
          }
          x.beginPath();
          x.moveTo(p[0], p[1]);
          for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]);
          x.stroke();
        },
        flush = () => {
          if (buf.length < 2) return;
          c.send({ k: 'ink', p: buf, c: color, w: size });
          buf = buf.slice(-2);
          flush.fresh = false;
        },
        at = (e) => {
          const r = cv.getBoundingClientRect();
          return [Math.round(((e.clientX - r.left) / r.width) * 1000), Math.round(((e.clientY - r.top) / r.height) * 700)];
        };
      clean();
      cv.onpointerdown = (e) => {
        if (!mine) return;
        e.preventDefault();
        audio.wake();
        cv.setPointerCapture(e.pointerId);
        on = true;
        last = at(e);
        drawn++;
        buf = [...last];
        line(last, color, size);
        flush();
      };
      cv.onpointermove = (e) => {
        if (!on) return;
        const all = e.getCoalescedEvents?.();
        for (const q of all?.length ? all : [e]) {
          const p = at(q);
          if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 3) continue;
          line([...last, ...p], color, size);
          buf.push(...p);
          last = p;
        }
        if (performance.now() - (flush.t || 0) > 70) {
          flush.t = performance.now();
          flush();
        }
      };
      cv.onpointerup = cv.onpointercancel = () => {
        if (on) flush();
        on = false;
      };
      const tick = () => {
        if (!cv.isConnected) return;
        requestAnimationFrame(tick);
        bar.style.width = `${clamp(((tick.end || 0) - performance.now()) / (tick.len || 1), 0, 1) * 100}%`;
      };
      tick();
      c.on = (m) => {
        if (m.k === 'pick') {
          clean();
          drawn = 0;
          mine = false;
          turn = m.s;
          low.replaceChildren();
          T.el.querySelectorAll('.rf-who').forEach((e) => e.classList.toggle('turn', +e.dataset.seat === m.s));
          const w = c.seats.find((s) => s.seat === m.s);
          tick.end = 0;
          if (m.s !== c.me.seat) {
            msg.textContent = `${w?.name || 'Somebody'} is choosing what to draw.`;
            return;
          }
          msg.textContent = 'What do you want to draw?';
          if (c.me.lv === 0) tell('What do you want to draw?');
          low.replaceChildren(
            h(
              'div',
              { class: 'rf-picks' },
              m.w.map((t, i) =>
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'rf-pick',
                    onclick: () => {
                      audio.wake();
                      c.send({ k: 'word', i });
                    },
                  },
                  m.pics ? pic(t) : null,
                  t,
                ),
              ),
            ),
          );
        }
        if (m.k === 'draw') {
          tick.len = m.ms;
          tick.end = performance.now() + m.ms;
          mine = turn === c.me.seat;
          if (mine) {
            msg.textContent = `Draw: ${m.word}`;
            low.replaceChildren(
              h(
                'div',
                { class: 'rf-inks' },
                COL.map((q) =>
                  h('button', {
                    type: 'button',
                    class: 'rf-ink',
                    style: `--c:${q}`,
                    'aria-label': q === '#fffdf8' ? 'eraser' : 'color',
                    'aria-pressed': String(q === color),
                    onclick: (e) => {
                      color = q;
                      size = q === '#fffdf8' ? 44 : 9;
                      low.querySelectorAll('.rf-ink').forEach((b) => b.setAttribute('aria-pressed', String(b === e.currentTarget)));
                    },
                  }),
                ),
                btn(
                  'Clear',
                  () => {
                    clean();
                    c.send({ k: 'clear' });
                  },
                  'linkish',
                ),
                m.solo
                  ? btn('Done!', () => {
                      if (!drawn) return audio.oops();
                      audio.wake();
                      c.send({ k: 'done' });
                    })
                  : null,
              ),
            );
            return;
          }
          msg.textContent = 'What is it?';
          if (c.me.lv === 0) {
            tell('What is it? Tap the right picture.');
            low.replaceChildren(
              h(
                'div',
                { class: 'rf-picks small' },
                m.opts.map((t) => {
                  const b = h(
                    'button',
                    {
                      type: 'button',
                      class: 'rf-pick',
                      'aria-label': t,
                      onclick: () => {
                        audio.wake();
                        tell(t);
                        b.disabled = true;
                        c.send({ k: 'guess', g: t });
                      },
                    },
                    m.pics ? pic(t) : t,
                  );
                  return b;
                }),
              ),
            );
            return;
          }
          const inp = h('input', {
              class: 'namebox',
              type: 'text',
              maxlength: '24',
              placeholder: 'Your guess',
              'aria-label': 'Your guess',
              autocomplete: 'off',
              autocapitalize: 'off',
              spellcheck: 'false',
            }),
            go = () => {
              const v = inp.value.trim();
              if (v) c.send({ k: 'guess', g: v.slice(0, 24) });
              inp.value = '';
              inp.focus();
            };
          inp.onkeydown = (e) => {
            e.stopPropagation();
            if (e.key === 'Enter') go();
          };
          low.replaceChildren(h('div', { class: 'row mid rf-guess' }, inp, btn('Guess', go)), h('p', { class: 'rf-hint' }, m.blank));
          inp.focus({ preventScroll: true });
        }
        if (m.k === 'ink' && !mine && Array.isArray(m.p) && m.p.length < 900 && m.p.every(Number.isFinite))
          line(m.p, COL.includes(m.c) ? m.c : COL[0], m.w > 20 ? 44 : 9);
        if (m.k === 'clear' && !mine) clean();
        if (m.k === 'no') {
          if (m.s === c.me.seat) audio.oops();
          T.set(m.s, h('small', {}, m.g));
        }
        if (m.k === 'yes') {
          T.set(m.s, 'Got it!', 'ready');
          audio.done();
          if (m.s === c.me.seat) {
            msg.textContent = 'You got it!';
            low.replaceChildren();
          }
        }
        if (m.k === 'was') {
          mine = on = false;
          tick.end = 0;
          low.replaceChildren();
          msg.textContent = m.left === undefined ? `It was: ${m.word}` : m.left ? `${m.left} seconds left!` : 'Time is up!';
          if (c.me.lv === 0) tell(msg.textContent);
          if (m.left) audio.done();
          for (const s in m.p) T.set(+s, m.p[s], '');
        }
      };
    },
    host(H) {
      const p = Object.fromEntries(H.seats().map((s) => [s, 0])),
        solo = H.seats().length === 1,
        order = solo ? Array(4).fill(H.seats()[0]) : mix(H.seats()),
        used = new Set();
      let k = -1,
        words = [],
        word = '',
        who1 = null,
        right = [],
        stage = '',
        wait = 0,
        ends = 0;
      const little = () => H.players().some((s) => s.lv === 0),
        norm = (t) =>
          String(t)
            .toLowerCase()
            .replace(/[^a-z]/g, '')
            .replace(/^(a|an|the)(?=.{3})/, '')
            .replace(/s$/, '');
      const next = () => {
          k++;
          if (k >= order.length) return H.end(p, 300);
          who1 = order[k];
          if (!H.seats().includes(who1)) return next();
          const lvl = H.players().find((s) => s.seat === who1).lv,
            from = little() || lvl === 0 ? DRAW1 : lvl === 1 ? [...DRAW1, ...DRAW2] : DRAW2;
          words = mix(from.filter((w) => !used.has(w))).slice(0, 3);
          stage = 'pick';
          H.all({ k: 'pick', s: who1, w: words, pics: words.every((w) => DRAW1.includes(w)) });
          const my = ++wait;
          if (solo) return begin(0);
          H.after(15000, () => my === wait && begin(0));
        },
        begin = (i) => {
          word = words[i];
          used.add(word);
          right = [];
          stage = 'draw';
          const ms = solo ? [45000, 35000, 25000][H.players()[0].lv] : 50000,
            opts = mix([word, ...mix(DRAW1.filter((w) => w !== word)).slice(0, 5)]);
          for (const s of H.seats())
            H.to(s, {
              k: 'draw',
              ms,
              solo,
              word: s === who1 ? word : '',
              opts,
              pics: DRAW1.includes(word),
              blank: [...word].map((q) => (q === ' ' ? '\u2003' : '_')).join(' '),
            });
          ends = Date.now() + ms;
          const my = ++wait;
          H.after(ms, () => my === wait && over());
        },
        over = () => {
          stage = '';
          wait++;
          const left = solo ? Math.max(0, Math.round((ends - Date.now()) / 1000)) : undefined;
          if (solo) p[who1] += left;
          H.all({ k: 'was', word, p, ...(solo ? { left } : {}) });
          H.after(solo ? 2300 : 3400, next);
        },
        all = () =>
          stage === 'draw' &&
          H.seats().filter((s) => s !== who1).length > 0 &&
          H.seats().every((s) => s === who1 || right.includes(s)) &&
          over();
      H.on = (s, m) => {
        if (stage === 'pick' && s === who1 && m.k === 'word') begin(clamp(Math.round(num(m.i)), 0, 2));
        if (stage !== 'draw') return;
        if (solo && m.k === 'done') return over();
        if (s === who1 && (m.k === 'ink' || m.k === 'clear')) H.all(m, s);
        if (s !== who1 && m.k === 'guess' && !right.includes(s)) {
          if (norm(m.g) === norm(word)) {
            p[s] += Math.max(1, 3 - right.length);
            p[who1] = (p[who1] || 0) + 2;
            right.push(s);
            H.all({ k: 'yes', s });
            all();
          } else H.all({ k: 'no', s, g: String(m.g).slice(0, 24) });
        }
      };
      H.left = (s) => (s === who1 && stage ? over() : all());
      H.after(300, next);
    },
  },

  /* ---------- crab grab ---------- */
  grab: {
    name: 'Crab grab',
    rule: 'Everybody has their own question. Whoever taps the right answer first gets the crab.',
    icon: () => pic('racer'),
    color: '#e2543f',
    data: () => ({ seed: int(1, 1e9) }),
    play(c) {
      const T = table(c, 0),
        q = h('p', { class: 'rf-fact' }),
        g = h('div', { class: 'rf-grid' });
      c.box.append(T.el, q, g);
      let t0 = 0,
        n = -1,
        cold = false;
      const say = (t) => (q.textContent = t);
      c.on = async (m) => {
        if (m.k === 'round') {
          n = m.n;
          g.className = 'rf-grid';
          g.replaceChildren();
          say('Ready?');
          await sleep(m.wait);
          if (n !== m.n || !g.isConnected) return;
          const Q = question(c.me.lv, rng(c.data.seed + n * 97 + c.me.seat * 13));
          say(Q.ask);
          if (c.me.lv === 0) tell(Q.say || Q.ask);
          t0 = performance.now();
          g.replaceChildren(
            ...Q.items.map((it) => {
              const b = h('button', { type: 'button', class: 'rf-cell' }, it.node ? it.node() : it.t);
              b.onpointerdown = (e) => {
                e.preventDefault();
                audio.wake();
                if (cold || g.classList.contains('shut')) return;
                if (it.ok) {
                  b.classList.add('right');
                  g.classList.add('shut');
                  audio.done();
                  c.send({ k: 'got', n, ms: Math.round((performance.now() - t0) * [0.6, 1, 1.15][c.me.lv]) });
                } else {
                  b.classList.add('wrong');
                  audio.oops();
                  cold = true;
                  g.classList.add('cold');
                  setTimeout(() => {
                    cold = false;
                    g.classList.remove('cold');
                  }, 900);
                }
              };
              return b;
            }),
          );
        }
        if (m.k === 'won') {
          g.classList.add('shut');
          const w = c.seats.find((s) => s.seat === m.s);
          say(w ? `${w.name} got the crab!` : 'Nobody got it!');
          if (w) {
            T.set(m.s, m.v, 'ready');
            setTimeout(() => T.set(m.s, m.v, ''), 1200);
            if (m.s === c.me.seat) audio.fanfare();
          }
        }
      };
    },
    host(H) {
      const p = Object.fromEntries(H.seats().map((s) => [s, 0]));
      let n = 0,
        got = [],
        open = false;
      const next = () => {
          if (++n > 8) return H.end(p, 300);
          got = [];
          open = true;
          const wait = int(700, 1900);
          H.all({ k: 'round', n, wait });
          const my = n;
          H.after(wait + 15000, () => my === n && open && judge());
        },
        judge = () => {
          open = false;
          const b = got.sort((a, z) => a.ms - z.ms)[0];
          if (b) p[b.s]++;
          H.all({ k: 'won', s: b ? b.s : null, v: b ? p[b.s] : 0 });
          H.after(1900, next);
        };
      H.on = (s, m) => {
        if (m.k !== 'got' || m.n !== n || !open || got.some((q) => q.s === s)) return;
        got.push({ s, ms: Math.max(120, num(m.ms)) });
        if (got.length === 1) H.after(420, () => open && judge());
      };
      H.after(500, next);
    },
  },

  /* ---------- the bubble ---------- */
  bubble: {
    name: 'Big, bigger, bang',
    rule: 'Hold the button to blow a bubble. Let go before it pops! Three bubbles.',
    icon: () => pic('puck'),
    color: '#19a7a0',
    data: () => ({ lim: [0, 1, 2].map(() => 1.6 + R() * 4.2) }),
    play(c) {
      const T = table(c, 0),
        msg = h('p', { class: 'rf-msg' }, 'Hold it, and let go in time.'),
        b = h('button', { type: 'button', class: 'rf-blow', 'aria-label': 'Hold to blow' }, pic('puck')),
        bub = h('div', { class: 'rf-bubble' }),
        tally = h('b', { class: 'rf-size' }, '');
      c.box.append(T.el, msg, h('div', { class: 'rf-pool' }, bub, tally), b);
      let k = 0,
        t = 0,
        on = false,
        last = 0,
        sum = 0,
        busy = false;
      const lim = c.data.lim.map((v) => v * (c.me.lv === 0 ? 1.15 : 1)),
        val = () => Math.round(t * t * 6 + t * 10),
        size = () => 40 + t * 62;
      const down = (e) => {
          e?.preventDefault?.();
          audio.wake();
          if (busy || k > 2 || on) return;
          on = true;
          last = performance.now();
        },
        up = () => {
          if (!on) return;
          on = false;
          if (t < 0.25) {
            t = 0;
            return;
          }
          end(val());
        },
        end = (v) => {
          busy = true;
          k++;
          sum += v;
          if (v) {
            audio.done();
            msg.textContent = `${v} points!`;
            bub.classList.add('away');
          } else {
            audio.boom();
            msg.textContent = 'BANG!';
            bub.classList.add('bang');
          }
          c.send({ k: 'sum', v: sum, n: k });
          setTimeout(() => {
            t = 0;
            bub.className = 'rf-bubble';
            tally.textContent = '';
            busy = false;
            if (k > 2) {
              msg.textContent = 'Waiting for the others.';
              b.disabled = true;
            } else msg.textContent = `Bubble ${k + 1} of 3`;
          }, 1300);
        };
      b.onpointerdown = (e) => {
        try {
          b.setPointerCapture(e.pointerId);
        } catch {
          /* fine */
        }
        down(e);
      };
      b.onpointerup = b.onpointercancel = up;
      c.keys = (e) => {
        if (e.key === ' ' && !e.repeat) down(e);
      };
      c.keysUp = (e) => e.key === ' ' && up();
      const frame = (now) => {
        if (!bub.isConnected) return;
        requestAnimationFrame(frame);
        if (on) {
          t += Math.min(0.05, (now - last) / 1000);
          last = now;
          tally.textContent = val();
          if (t >= lim[k]) {
            on = false;
            end(0);
          }
        }
        if (!busy) {
          const near = clamp((t - lim[k] * 0.55) / (lim[k] * 0.45), 0, 1),
            w = Math.sin(now / 34) * near * 7;
          bub.style.transform = `translate(-50%, -50%) scale(${(size() / 100 + w / 260).toFixed(3)}, ${(size() / 100 - w / 260).toFixed(3)})`;
          bub.style.opacity = t ? 1 : 0;
        }
      };
      requestAnimationFrame(frame);
      c.on = (m) => {
        if (m.k === 'sum') T.set(m.s, m.v, m.n > 2 ? 'ready' : '');
      };
    },
    host: (H) => EVENTS.count.host(H, 3, 60000),
  },

  /* ---------- how many ---------- */
  count: {
    name: 'How many was that?',
    rule: 'Watch them swim by. Then say how many there were.',
    icon: () => pic('goldie'),
    color: '#f0912c',
    data: () => ({ seed: int(1, 1e9) }),
    play(c) {
      const T = table(c, 0),
        msg = h('p', { class: 'rf-msg' }),
        sea = h('div', { class: 'rf-sea' }),
        low = h('div', { class: 'rf-low' }),
        KIND = ['goldie', 'gill', 'puck', 'fish', 'jelly', 'racer', 'duncan', 'grace'];
      c.box.append(T.el, msg, sea, low);
      let sum = 0;
      c.on = (m) => {
        if (m.k === 'sum') T.set(m.s, m.v, m.n > 2 ? 'ready' : '');
      };
      const NAME = {
        goldie: 'goldfish',
        gill: 'clownfish',
        puck: 'puffer fish',
        fish: 'blue fish',
        jelly: 'jellyfish',
        racer: 'crabs',
        duncan: 'sharks',
        grace: 'seahorses',
      };
      (async () => {
        const r = rng(c.data.seed + c.me.lv * 1000);
        for (let k = 0; k < 3; k++) {
          const kinds = mix(KIND, r).slice(0, c.me.lv === 0 ? 2 : 3),
            n0 = c.me.lv === 0 ? int(2, 6, r) : c.me.lv === 1 ? int(6, 13, r) : int(9, 19, r),
            L = [
              ...Array(n0).fill(kinds[0]),
              ...Array(c.me.lv === 0 ? int(1, 3, r) : int(4, 9, r))
                .fill(0)
                .map(() => kinds[1 + int(0, kinds.length - 2, r)]),
            ];
          msg.textContent = `Count the ${NAME[kinds[0]]}!`;
          if (c.me.lv === 0) tell(`Count the ${NAME[kinds[0]]}!`);
          sea.replaceChildren();
          low.replaceChildren(pic(kinds[0]));
          low.className = 'rf-low what';
          await sleep(1700);
          if (!sea.isConnected) return;
          const long = c.me.lv === 0 ? 7000 : 6500,
            one = c.me.lv === 0 ? 4200 : 2600 - k * 250;
          mix(L, r).forEach((f, i, a) => {
            const e = pic(f),
              left = r() < 0.5;
            e.classList.add('rf-swim');
            e.style.top = `${int(4, 78, r)}%`;
            sea.append(e);
            e.animate(
              [
                { transform: `translateX(${left ? '-140px' : 'calc(100cqw + 40px)'}) scaleX(${left ? -1 : 1})` },
                { transform: `translateX(${left ? 'calc(100cqw + 40px)' : '-140px'}) scaleX(${left ? -1 : 1})` },
              ],
              { duration: one + int(0, 900, r), delay: (i / a.length) * (long - one), fill: 'both' },
            );
          });
          await sleep(long + 500);
          if (!sea.isConnected) return;
          sea.replaceChildren(h('div', { class: 'rf-ask1' }, pic(kinds[0]), h('b', {}, '?')));
          msg.textContent = `How many ${NAME[kinds[0]]}?`;
          if (c.me.lv === 0) tell(`How many ${NAME[kinds[0]]} were there?`);
          low.className = 'rf-low';
          const from = Math.max(0, n0 - int(2, 5, r)),
            nums = Array.from({ length: c.me.lv === 0 ? 5 : 9 }, (_, i) => from + i),
            g = await new Promise((res) => {
              const T1 = setTimeout(() => res(null), 14000);
              low.replaceChildren(
                h(
                  'div',
                  { class: 'rf-picks small' },
                  nums.map((v) =>
                    h(
                      'button',
                      {
                        type: 'button',
                        class: 'rf-pick',
                        onclick: () => {
                          audio.wake();
                          clearTimeout(T1);
                          res(v);
                        },
                      },
                      String(v),
                    ),
                  ),
                ),
              );
            });
          if (!sea.isConnected) return;
          const off = g === null ? 9 : Math.abs(g - n0),
            pts = [10, 6, 3, 1][off] || 0;
          sum += pts;
          sea.querySelector('b').textContent = String(n0);
          msg.textContent = off ? `There were ${n0}. ${pts ? `${pts} points!` : ''}` : `Exactly ${n0}! 10 points!`;
          off ? audio.oops() : audio.done();
          low.replaceChildren();
          c.send({ k: 'sum', v: sum, n: k + 1 });
          await sleep(2300);
          if (!sea.isConnected) return;
        }
        msg.textContent = 'Waiting for the others.';
      })();
    },
    host(H, N = 3, ms = 90000) {
      const v = {},
        n = {};
      let over = false;
      const end = (w) => {
          if (!over) {
            over = true;
            H.end(Object.fromEntries(H.seats().map((s) => [s, v[s] || 0])), w);
          }
        },
        check = () => H.seats().every((s) => n[s] >= N) && end(1700);
      H.on = (s, m) => {
        if (m.k !== 'sum') return;
        v[s] = clamp(num(m.v), 0, 2000);
        n[s] = num(m.n);
        H.all({ k: 'sum', s, v: v[s], n: n[s] });
        check();
      };
      H.left = check;
      H.clock(ms, () => end(500));
    },
  },

  /* ---------- typing ---------- */
  type: {
    hidden: true,
    name: 'Message in a bottle',
    rule: 'Type every word. Whoever is through first wins.',
    icon: () => pic('letter'),
    color: '#58a83e',
    data: () => ({ seed: int(1, 1e9) }),
    play(c) {
      const r = rng(c.data.seed),
        W = [
          null,
          'crab wave boat shell pearl ocean pirate anchor island dolphin octopus treasure seaweed mermaid captain whisper lantern rainbow'.split(
            ' ',
          ),
          'barnacle lighthouse submarine whirlpool jellyfish shipwreck adventure horizon saltwater starfish hurricane mysterious navigator turquoise underwater'.split(
            ' ',
          ),
        ][c.me.lv],
        L = W ? mix(W, r).slice(0, 10) : Array.from({ length: 10 }, () => some('abcdefghiklmnoprstuw'.split(''), r)),
        T = table(c, 0),
        word = h('div', { class: 'rf-word' }),
        low = h('div', { class: 'rf-low' });
      c.box.append(T.el, word, low);
      let i = 0;
      c.on = (m) => {
        if (m.k === 'sum') T.set(m.s, m.n >= 10 ? 'Done!' : `${m.n}/10`, m.n >= 10 ? 'ready' : '');
      };
      c.seats.forEach((s) => T.set(s.seat, '0/10'));
      const step = () => {
        audio.done();
        i++;
        c.send({ k: 'sum', n: i });
        if (i === 10) {
          word.textContent = 'Done!';
          low.replaceChildren();
          audio.fanfare();
        } else draw();
      };
      let inp = null;
      if (W) {
        inp = h('input', {
          class: 'namebox rf-type',
          type: 'text',
          autocomplete: 'off',
          autocapitalize: 'off',
          autocorrect: 'off',
          spellcheck: 'false',
          'aria-label': 'Type the word',
        });
        inp.onkeydown = (e) => e.stopPropagation();
        inp.oninput = () => {
          const v = inp.value.toLowerCase().trim(),
            w = L[i];
          let k = 0;
          while (k < v.length && v[k] === w[k]) k++;
          word.replaceChildren(...[...w].map((q, j) => h('span', { class: j < k ? 'ok' : j < v.length ? 'no' : '' }, q)));
          if (v === w) {
            inp.value = '';
            step();
          }
        };
        low.append(inp);
      }
      function draw() {
        word.replaceChildren(...[...L[i]].map((q) => h('span', {}, q)));
        if (W) return inp.focus({ preventScroll: true });
        tell(`Find the letter ${L[i].toUpperCase()}.`);
        low.replaceChildren(
          h(
            'div',
            { class: 'rf-picks small' },
            mix([L[i], ...mix('abcdefghiklmnoprstuw'.split('').filter((q) => q !== L[i])).slice(0, 3)]).map((q) =>
              h(
                'button',
                {
                  type: 'button',
                  class: 'rf-pick abc',
                  onclick: (e) => {
                    audio.wake();
                    if (q === L[i]) step();
                    else {
                      audio.oops();
                      e.currentTarget.disabled = true;
                    }
                  },
                },
                q.toUpperCase(),
              ),
            ),
          ),
        );
      }
      draw();
    },
    host(H) {
      const n = {},
        at = {};
      let over = false,
        k = 0;
      const end = () => {
          if (!over) {
            over = true;
            H.end(Object.fromEntries(H.seats().map((s) => [s, (n[s] || 0) * 100 + (at[s] ? 50 - at[s] : 0)])), 1500);
          }
        },
        check = () => H.seats().every((s) => n[s] >= 10) && end();
      H.on = (s, m) => {
        if (m.k !== 'sum') return;
        n[s] = clamp(num(m.n), 0, 10);
        if (n[s] >= 10 && !at[s]) {
          at[s] = ++k;
          if (k === 1) H.after(15000, end);
        }
        H.all({ k: 'sum', s, n: n[s] });
        check();
      };
      H.left = check;
      H.clock(100000, end);
    },
  },
};
const sum = (d) => d.reduce((a, b) => a + b, 0),
  most = (d) => Math.max(...[1, 2, 3, 4, 5, 6].map((n) => d.filter((x) => x === n).length)),
  run = (d) => {
    const s = new Set(d);
    let b = 0;
    for (let i = 1; i < 7; i++) {
      let k = 0;
      while (s.has(i + k)) k++;
      b = Math.max(b, k);
    }
    return b;
  };
export const BOXES = [
  ['three', 'Three the same', (d) => (most(d) >= 3 ? sum(d) : 0)],
  ['four', 'Four the same', (d) => (most(d) >= 4 ? sum(d) + 10 : 0)],
  ['house', 'Full house', (d) => (new Set(d).size === 2 && most(d) === 3 ? 25 : 0)],
  ['small', 'Four in a row', (d) => (run(d) >= 4 ? 30 : 0)],
  ['large', 'Five in a row', (d) => (run(d) >= 5 ? 40 : 0)],
  ['yacht', 'Yachtsea!', (d) => (most(d) === 5 ? 50 : 0)],
  ['any', 'Anything', (d) => sum(d)],
];
// One question with one right answer, for whoever is asked. ask: what it says. say: how it is read aloud.
const COLORS = { red: '#e8483f', blue: '#2f8fd6', green: '#58b84e', yellow: '#ffc93d', purple: '#8a5fc0', pink: '#ff8fb8' },
  blob = (c) => () => h('span', { class: 'rf-blob', style: `--c:${c}` });
export function question(lv, r = R) {
  const cards = (ok, others, make) => mix([{ v: ok, ok: true }, ...others.map((v) => ({ v }))], r).map((x) => ({ ...x, ...make(x.v) })),
    pics = [
      'cat',
      'dog',
      'pig',
      'duck',
      'frog',
      'cake',
      'car',
      'tree',
      'star',
      'hat',
      'ball',
      'egg',
      'fish',
      'sock',
      'moon',
      'king',
      'robot',
      'book',
    ];
  if (lv === 0) {
    const k = int(0, 3, r);
    if (k === 0) {
      const [a, ...o] = mix(pics, r).slice(0, 6);
      return { ask: `Grab the ${a}!`, items: cards(a, o, (v) => ({ node: () => pic(v) })) };
    }
    if (k === 1) {
      const [a, ...o] = mix(Object.keys(COLORS), r);
      return { ask: `Grab the ${a} one!`, items: cards(a, o, (v) => ({ node: blob(COLORS[v]) })) };
    }
    if (k === 2) {
      const [a, ...o] = mix([1, 2, 3, 4, 5, 6, 7, 8, 9], r).slice(0, 6);
      return { ask: `Grab the number ${a}!`, items: cards(a, o, (v) => ({ t: String(v) })) };
    }
    const [a, ...o] = mix('ABCDEFGHKLMNOPRSTUW'.split(''), r).slice(0, 6);
    return { ask: `Grab the letter ${a}!`, items: cards(a, o, (v) => ({ t: v })) };
  }
  const k = int(0, 5, r),
    near = (n, m) => {
      const s = new Set();
      while (s.size < m) {
        const q = n + int(-12, 12, r);
        if (q !== n && q > 0) s.add(q);
      }
      return [...s];
    };
  if (k === 0) {
    const a = lv > 1 ? int(6, 12, r) : int(3, 9, r),
      b = lv > 1 ? int(6, 14, r) : int(3, 9, r),
      o = new Set([a * (b + 1), a * (b - 1), (a + 1) * b, a * b + 10, (a - 1) * b, ...near(a * b, 4)]);
    o.delete(a * b);
    return { ask: `${a} × ${b}`, items: cards(a * b, [...o].slice(0, 8), (v) => ({ t: String(v) })) };
  }
  if (k === 1) {
    const a = int(14, lv > 1 ? 88 : 48, r),
      b = int(12, lv > 1 ? 79 : 39, r),
      p = r() < 0.5 || b >= a,
      n = p ? a + b : a - b;
    return {
      ask: `${a} ${p ? '+' : '−'} ${b}`,
      items: cards(
        n,
        [...new Set([n + 10, n - 10 > 0 ? n - 10 : n + 20, n + 1, n + 2, ...near(n, 5)])].filter((q) => q !== n).slice(0, 8),
        (v) => ({ t: String(v) }),
      ),
    };
  }
  // What it says, or what color it is?
  if (k === 2) {
    const N = Object.keys(COLORS),
      a = some(N, r),
      says = r() < 0.5,
      o = [];
    while (o.length < 8) {
      const w = some(N, r),
        c = some(N, r);
      if ((says ? w : c) === a || w === c) continue;
      o.push([w, c]);
    }
    let good;
    do good = says ? [a, some(N, r)] : [some(N, r), a];
    while (good[0] === good[1]);
    return {
      ask: says ? `The WORD is ${a}` : `The COLOR is ${a}`,
      items: cards(good, o, ([w, c]) => ({ node: () => h('b', { class: 'rf-ink1', style: `color:${COLORS[c]}` }, w) })),
    };
  }
  if (k === 3) {
    const G = [
        ['animals', 'cat dog pig duck frog robot'.split(' ').slice(0, 5)],
        ['food', 'cake egg pizza banana noodles'.split(' ')],
        ['things in the sky', 'moon star sun cloud rainbow'.split(' ')],
      ],
      [g, o] = mix(G, r);
    return {
      ask: `Which is NOT one of the ${g[0]}?`.replace('one of the food', 'food').replace('one of the things', 'one of the things'),
      items: cards(some(o[1], r), [...g[1], ...g[1].slice(0, 3)], (v) => ({ node: () => pic(v) })),
    };
  }
  if (k === 4) {
    const W = mix(
      lv > 1
        ? [
            ['necessary', 'neccessary', 'necesary', 'neccesary'],
            ['separate', 'seperate', 'separete', 'seprate'],
            ['rhythm', 'rythm', 'rhythem', 'rythem'],
            ['definitely', 'definately', 'definitly', 'defiantely'],
            ['tomorrow', 'tommorow', 'tomorow', 'tommorrow'],
            ['embarrass', 'embarass', 'embaras', 'emberrass'],
          ]
        : [
            ['because', 'becuase', 'becouse', 'becase'],
            ['friend', 'freind', 'frend', 'friand'],
            ['beautiful', 'beutiful', 'beautifull', 'beatiful'],
            ['believe', 'beleive', 'belive', 'beleeve'],
            ['surprise', 'suprise', 'surprize', 'serprise'],
            ['island', 'iland', 'ailand', 'isleand'],
            ['treasure', 'tresure', 'treasur', 'tresher'],
          ],
      r,
    )[0];
    return { ask: 'Which one is spelled right?', items: cards(W[0], W.slice(1), (v) => ({ t: v })), wide: true };
  }
  const [a, b] = [int(2, 9, r), int(2, 9, r)],
    n = Math.max(a, b) * 100 + int(1, 99, r),
    L = Array.from({ length: 8 }, () => int(100, n - 1, r));
  return { ask: 'Grab the biggest number', items: cards(n, [...new Set(L)], (v) => ({ t: String(v) })) };
}
export { who, sleep, mix, int, some };
