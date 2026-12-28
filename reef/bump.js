// Bumper bubbles: everybody aims in secret, then all of them shoot at once. The rock gets smaller. Whoever is on it at the end wins.
// Every device works out the same shot from the same numbers, so only the aims have to travel.
import { h } from '../js/ui.js';
import { face } from '../js/party.js';
import { tell } from '../js/young.js';
import * as audio from '../js/audio.js';

const R = Math.random,
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  num = (v) => (Number.isFinite(v) ? v : 0),
  len = (x, y) => Math.sqrt(x * x + y * y);
export const FAST = 680,
  STOP = 560,
  STEP = 1 / 120,
  size = (turn) => Math.max(0, 330 - turn * 34);
const BOT = { 100: 'racer', 101: 'inky' };
// How heavy, and how big. A little one is harder to push away.
export const build = (lv) => (lv === 0 ? { m: 1.35, r: 58 } : lv === 2 ? { m: 0.9, r: 50 } : { m: 1, r: 52 });
// Where the round puffer fish sit that everybody bounces off.
export const POSTS = [
  [],
  [[0, 0, 40]],
  [
    [-95, 0, 34],
    [95, 0, 34],
  ],
];
// B: [{ s, x, y, m, r }]. aims: { s: [x, y] }, each at most 1 long. Goes on until nobody moves. see(B, t) is called for every step.
export function shoot(B, aims, rock, next, posts, see = null) {
  const L = B.map((b) => ({ ...b, vx: num(aims[b.s]?.[0]) * FAST, vy: num(aims[b.s]?.[1]) * FAST, out: 0 }));
  let t = 0,
    hits = [];
  while (t < 6) {
    t += STEP;
    let move = false;
    for (const b of L) {
      if (b.out) continue;
      const v = len(b.vx, b.vy);
      if (!v) continue;
      const w = Math.max(0, v - STOP * STEP);
      b.vx *= w / v;
      b.vy *= w / v;
      b.x += b.vx * STEP;
      b.y += b.vy * STEP;
      if (w) move = true;
      if (len(b.x, b.y) > rock) {
        b.out = t;
        hits.push([t, 'out', b.s]);
      }
    }
    for (let i = 0; i < L.length; i++)
      for (let j = i + 1; j < L.length; j++) {
        const a = L[i],
          b = L[j];
        if (a.out || b.out) continue;
        const dx = b.x - a.x,
          dy = b.y - a.y,
          d = len(dx, dy) || 0.01,
          over = a.r + b.r - d;
        if (over <= 0) continue;
        const nx = dx / d,
          ny = dy / d,
          M = a.m + b.m;
        a.x -= (nx * over * b.m) / M;
        a.y -= (ny * over * b.m) / M;
        b.x += (nx * over * a.m) / M;
        b.y += (ny * over * a.m) / M;
        const v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
        if (v <= 0) continue;
        const q = (1.95 * v) / M;
        a.vx -= q * b.m * nx;
        a.vy -= q * b.m * ny;
        b.vx += q * a.m * nx;
        b.vy += q * a.m * ny;
        move = true;
        if (v > 60) hits.push([t, 'hit', a.s, b.s]);
      }
    for (const a of L)
      for (const [px, py, pr] of posts) {
        if (a.out) continue;
        const dx = a.x - px,
          dy = a.y - py,
          d = len(dx, dy) || 0.01,
          over = a.r + pr - d;
        if (over <= 0) continue;
        const nx = dx / d,
          ny = dy / d,
          v = a.vx * nx + a.vy * ny;
        a.x += nx * over;
        a.y += ny * over;
        if (v < 0) {
          a.vx -= 2.1 * v * nx;
          a.vy -= 2.1 * v * ny;
          move = true;
          if (v < -60) hits.push([t, 'post', a.s]);
        }
      }
    see?.(L, t);
    if (!move) break;
  }
  // The rock crumbles, and whoever sits on the edge goes down with it.
  for (const b of L)
    if (!b.out && len(b.x, b.y) > next) {
      b.out = t + 0.5;
      hits.push([t + 0.5, 'out', b.s]);
    }
  return { L, t, hits };
}
export const places = (seats, turn1 = 0) =>
  seats.map((s, i) => {
    const a = ((i / seats.length) * 2 - 0.5 + turn1) * Math.PI;
    return { ...s, x: Math.round(Math.cos(a) * 190), y: Math.round(Math.sin(a) * 190) };
  });
// What the crab and the octopus do: shove the nearest one toward the edge, or get away from it.
export function botAim(b, B, next, r = R) {
  const o = B.filter((q) => q !== b)
      .map((q) => [len(q.x - b.x, q.y - b.y), q])
      .sort((x, y) => x[0] - y[0])[0]?.[1],
    far = len(b.x, b.y),
    home = !o || (far > next - 40 && r() < 0.75),
    [tx, ty] = home ? [0, 0] : [o.x, o.y],
    d = len(tx - b.x, ty - b.y) || 1,
    a = (r() - 0.5) * 0.5,
    k = home ? clamp(Math.sqrt(d / 630), 0.3, 0.8) : 0.6 + r() * 0.3,
    x = (tx - b.x) / d,
    y = (ty - b.y) / d;
  return [x * Math.cos(a) * k - y * Math.sin(a) * k, x * Math.sin(a) * k + y * Math.cos(a) * k];
}

const U = 730,
  FISH =
    '<svg viewBox="-50 -50 100 100"><circle r="42" fill="#ffc93d" stroke="#fff6f0" stroke-width="5"/><g stroke="#e0951f" stroke-width="5" stroke-linecap="round"><path d="M0 -42V-49M30 -30L36 -36M42 0H49M30 30L36 36M0 42V49M-30 30L-36 36M-42 0H-49M-30 -30L-36 -36"/></g><circle cx="-14" cy="-7" r="10" fill="#fff"/><circle cx="14" cy="-7" r="10" fill="#fff"/><circle cx="-12" cy="-6" r="5" fill="#2a1838"/><circle cx="12" cy="-6" r="5" fill="#2a1838"/><ellipse cy="15" rx="8" ry="6" fill="#c9693f"/></svg>';
const rock = Array.from({ length: 40 }, (_, i) => {
  const a = (i / 40) * Math.PI * 2,
    r = 100 + (i % 2 ? 2.2 : -0.6) + Math.sin(i * 2.3) * 1.2;
  return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r).toFixed(1)}`;
}).join('L');
export const bump = (pic) => ({
  name: 'Bumper bubbles',
  rule: 'Aim in secret. Then everybody shoots at once! Stay on the rock, and push the others off.',
  icon: () =>
    h('span', {
      class: 'rf-pic',
      html: '<svg viewBox="0 0 100 100"><ellipse cx="50" cy="78" rx="44" ry="15" fill="#e8718f" stroke="#fff6f0" stroke-width="5"/><g stroke="#fff" stroke-width="5"><circle cx="31" cy="50" r="22" fill="#8fe3e0"/><circle cx="72" cy="42" r="22" fill="#ffc93d"/></g><path d="M50 14V26M38 18L43 28M62 16L57 26" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>',
    }),
  color: '#3b6fc4',
  data: () => ({}),
  play(c) {
    const T = new Map(),
      row = h('div', { class: 'rf-table' }),
      msg = h('p', { class: 'rf-msg' }),
      land = h('div', {
        class: 'bu-rock',
        html: `<svg viewBox="-104 -104 208 208"><path d="M${rock}Z" fill="#a83e63" transform="translate(0 4)"/><path d="M${rock}Z" fill="#e8718f"/><circle r="84" fill="#f08ba4"/><g fill="#e8718f"><circle cx="-40" cy="-30" r="8"/><circle cx="46" cy="22" r="11"/><circle cx="14" cy="-58" r="6"/><circle cx="-22" cy="52" r="7"/><circle cx="-60" cy="18" r="5"/></g></svg>`,
      }),
      ring = h('div', { class: 'bu-ring' }),
      arrow = h('div', {
        class: 'bu-arrow',
        hidden: true,
        html: '<svg viewBox="0 0 100 40" preserveAspectRatio="none"><path d="M2 14H70V2L98 20L70 38V26H2Z" fill="#ffc93d" stroke="#2a1838" stroke-width="3" stroke-linejoin="round"/></svg>',
      }),
      posts = h('div'),
      sea = h('div', { class: 'bu-sea' }, land, ring, posts, arrow);
    c.box.append(row, msg, h('div', { class: 'bu-wrap' }, sea));
    let B = [],
      S = null,
      k = 1,
      aim = null,
      held = false,
      shot = null,
      n = -1;
    const E = new Map(),
      at = (e, x, y, s = 1) => (e.style.transform = `translate(${x * k}px, ${y * k}px) scale(${s})`),
      mine = () => B.find((b) => b.s === c.me.seat);
    const who1 = (s) => c.seats.find((q) => q.seat === s),
      pictures = (s) => (who1(s) ? h('i', { class: 'face' }, face(who1(s).look)) : pic(BOT[s] || 'racer')),
      fit = () => {
        k = sea.clientWidth / U;
        land.style.width = land.style.height = ring.style.width = ring.style.height = `${2 * k * 100}px`;
        if (S) scene();
      };
    function scene() {
      land.classList.remove('low');
      at(land, 0, 0, size(S.turn) / 100);
      at(ring, 0, 0, size(S.turn + 1) / 100);
      ring.style.setProperty('--w', `${(5 * 100) / Math.max(40, size(S.turn + 1))}px`);
      posts.replaceChildren(
        ...POSTS[S.rd % 3].map(([x, y, r]) => {
          const e = h('div', { class: 'bu-b post', html: FISH });
          e.style.width = e.style.height = `${2 * r * k}px`;
          at(e, x, y);
          return e;
        }),
      );
      for (const [s, e] of E)
        if (!B.some((b) => b.s === s)) {
          e.remove();
          E.delete(s);
        }
      for (const b of B) {
        let e = E.get(b.s);
        if (!e) {
          e = h('div', { class: 'bu-b' + (b.s === c.me.seat ? ' me' : '') }, pictures(b.s));
          sea.append(e);
          E.set(b.s, e);
        }
        e.style.width = e.style.height = `${2 * b.r * k}px`;
        at(e, b.x, b.y);
      }
      point();
    }
    function point() {
      const b = mine();
      arrow.hidden = !aim || !b || !!shot;
      if (arrow.hidden) return;
      const l = len(...aim);
      arrow.style.width = `${(60 + l * 190) * k}px`;
      arrow.style.height = `${46 * k}px`;
      arrow.style.transform = `translate(${b.x * k}px, ${b.y * k}px) rotate(${Math.atan2(aim[1], aim[0])}rad) translate(${b.r * 0.7 * k}px, -50%)`;
    }
    const drag = (e) => {
        const b = mine();
        if (!b) return;
        const q = sea.getBoundingClientRect(),
          x = (e.clientX - q.left - q.width / 2) / k - b.x,
          y = (e.clientY - q.top - q.height / 2) / k - b.y,
          d = len(x, y),
          l = clamp((d - 30) / 230, 0, 1);
        aim = d < 34 ? null : [(x / d) * Math.max(0.12, l), (y / d) * Math.max(0.12, l)];
        point();
      },
      send = () => {
        if (aim) {
          audio.pluck();
          c.send({ k: 'aim', n, a: aim.map((v) => +v.toFixed(4)) });
        }
      };
    const wrap = sea.parentNode;
    wrap.onpointerdown = (e) => {
      audio.wake();
      if (shot || !mine() || n < 0) return;
      e.preventDefault();
      try {
        wrap.setPointerCapture(e.pointerId);
      } catch {
        /* fine */
      }
      held = true;
      drag(e);
    };
    wrap.onpointermove = (e) => held && !shot && drag(e);
    wrap.onpointerup = wrap.onpointercancel = () => {
      if (held && !shot) send();
      held = false;
    };
    let turn1 = 0,
      power = 0.7;
    c.keys = (e) => {
      if (shot || !mine() || n < 0) return;
      const b = mine();
      if (!aim) {
        turn1 = Math.atan2(-b.y, -b.x);
        power = 0.6;
      } else {
        turn1 = Math.atan2(aim[1], aim[0]);
        power = len(...aim);
      }
      if (e.key === 'ArrowLeft') turn1 -= 0.09;
      else if (e.key === 'ArrowRight') turn1 += 0.09;
      else if (e.key === 'ArrowUp') power = Math.min(1, power + 0.06);
      else if (e.key === 'ArrowDown') power = Math.max(0.12, power - 0.06);
      else if (e.key !== ' ' && e.key !== 'Enter') return;
      e.preventDefault();
      aim = [Math.cos(turn1) * power, Math.sin(turn1) * power];
      point();
      if (e.key === ' ' || e.key === 'Enter') send();
    };
    c.seats.forEach((s) => {
      const e = h(
        'span',
        { class: 'rf-who' + (s.seat === c.me.seat ? ' mine' : '') },
        h('i', { class: 'face' }, face(s.look)),
        h('b', {}, s.name),
        h('em', {}, '0'),
      );
      T.set(s.seat, e);
      row.append(e);
    });
    c.on = (m) => {
      if (m.k === 'turn') {
        if (!Array.isArray(m.B)) return;
        shot = null;
        held = false;
        aim = null;
        n = m.n;
        B = m.B;
        S = { turn: m.turn, rd: m.rd };
        if (!m.turn) {
          for (const e of E.values()) e.remove();
          E.clear();
        }
        for (const [s, e] of T) {
          e.classList.remove('ready');
          e.classList.toggle('gone1', !B.some((b) => b.s === s));
          e.lastChild.textContent = m.p[s] ?? 0;
        }
        fit();
        sea.classList.toggle('aiming', !!mine());
        msg.textContent = !mine() ? 'You are out. Who will stay on?' : n ? 'Where to?' : 'Drag from your bubble to aim.';
        if (c.me.lv === 0 && mine()) tell(n ? 'Where to?' : 'Drag from your bubble to aim!');
      }
      if (m.k === 'set') T.get(m.s)?.classList.add('ready');
      if (m.k === 'go') {
        const F = [],
          W = shoot(m.B, m.aims, size(m.turn), size(m.turn + 1), POSTS[m.rd % 3], (L) => F.push(L.map((b) => [b.x, b.y, b.out])));
        arrow.hidden = true;
        sea.classList.remove('aiming');
        msg.textContent = 'Whoosh!';
        audio.pop();
        shot = { F, W, B: m.B, t0: performance.now(), h: 0, turn: m.turn };
        requestAnimationFrame(frame);
      }
      if (m.k === 'won') {
        msg.textContent =
          m.w === null
            ? 'Splash! Nobody is left.'
            : `${who1(m.w)?.name || (m.w === 101 ? 'Inky the octopus' : 'Racer the crab')} stays on the rock!`;
        for (const s in m.p) {
          const e = T.get(+s);
          if (e) e.lastChild.textContent = m.p[s];
        }
        m.w === c.me.seat ? audio.fanfare() : audio.done();
        if (c.me.lv === 0) tell(msg.textContent);
      }
    };
    function frame(now) {
      if (!sea.isConnected || !shot) return;
      const q = shot,
        t = (now - q.t0) / 1000,
        f = q.F[clamp(Math.floor(t / STEP), 0, q.F.length - 1)];
      q.B.forEach((b, i) => {
        const e = E.get(b.s);
        if (!e || e._gone) return;
        const out = q.W.L[i].out;
        if (out && t >= out) {
          e._gone = true;
          at(e, q.W.L[i].x * 1.06, q.W.L[i].y * 1.06, 0.1);
          e.classList.add('gone');
        } else at(e, f[i][0], f[i][1]);
      });
      while (q.h < q.W.hits.length && q.W.hits[q.h][0] <= t) {
        const [, w, s, s2] = q.W.hits[q.h++];
        if (w === 'out') audio.oops();
        else audio.note(w === 'post' ? 84 : 60 + ((q.h * 5) % 13), 0, 0.12);
        for (const z of [s, s2]) {
          const e = E.get(z)?.firstChild;
          e?.animate?.([{ scale: '1.25 .8' }, { scale: '1' }], { duration: 170 });
        }
      }
      if (t > q.W.t + 0.1 && !q.low) {
        q.low = true;
        land.classList.add('low');
        at(land, 0, 0, size(q.turn + 1) / 100);
      }
      if (t < q.W.t + 0.8) requestAnimationFrame(frame);
    }
    const ro = new ResizeObserver(() => (sea.isConnected ? !shot && fit() : ro.disconnect()));
    ro.observe(sea);
  },
  host(H) {
    const p = Object.fromEntries(H.seats().map((s) => [s, 0])),
      RD = H.seats().length > 2 ? 2 : 3;
    let rd = -1,
      turn = 0,
      n = -1,
      B = [],
      aims = {},
      wait = 0,
      open = false,
      over = false;
    const fin = () => {
        if (over) return;
        over = true;
        H.end(p, 300);
      },
      plain = () => B.map(({ s, x, y, m, r }) => ({ s, x, y, m, r }));
    // With fewer than three, the crab and the octopus join in.
    const round = () => {
      if (++rd >= RD) return fin();
      turn = 0;
      const L = H.players().map((q) => ({ s: q.seat, ...build(q.lv) }));
      for (const b of [100, 101]) if (L.length < 3) L.push({ s: b, ...build(1) });
      B = places(L, rd * 0.37);
      next();
    };
    const next = () => {
      n++;
      aims = {};
      open = true;
      H.all({ k: 'turn', n, rd, turn, B: plain(), p });
      const my = ++wait,
        all = B.every((b) => b.s >= 100);
      H.after(all ? 900 : turn || rd ? 11000 : 16000, () => my === wait && go());
    };
    const go = () => {
      if (!open) return;
      open = false;
      wait++;
      for (const b of B) if (b.s >= 100) aims[b.s] = botAim(b, B, size(turn + 1));
      const start = plain(),
        W = shoot(B, aims, size(turn), size(turn + 1), POSTS[rd % 3]),
        out = W.L.filter((b) => b.out),
        left = W.L.filter((b) => !b.out),
        here = H.seats();
      H.all({ k: 'go', B: start, aims, turn, rd });
      // One point for everybody who is gone before you, and two more for being the last.
      for (const b of left) if (here.includes(b.s)) p[b.s] = (p[b.s] || 0) + out.length;
      B = left.map(({ s, x, y, m, r }) => ({ s, x, y, m, r }));
      turn++;
      H.after(W.t * 1000 + 1100, () => {
        if (left.length > 1 && left.some((b) => here.includes(b.s))) return next();
        const w = left.length === 1 ? left[0].s : null;
        if (w !== null && w in p) p[w] += 2;
        if (left.length > 1) for (const b of left) if (b.s in p) p[b.s] += 1;
        H.all({ k: 'won', w: left.length > 1 ? left[0].s : w, p });
        H.after(2600, round);
      });
    };
    const check = () => {
      if (open && B.filter((b) => b.s < 100).every((b) => aims[b.s])) {
        const my = ++wait;
        H.after(500, () => my === wait && go());
      }
    };
    H.on = (s, m) => {
      if (m.k !== 'aim' || !open || m.n !== n || !Array.isArray(m.a) || !B.some((b) => b.s === s)) return;
      const x = num(m.a[0]),
        y = num(m.a[1]),
        l = Math.max(1, len(x, y)),
        had = aims[s];
      aims[s] = [x / l, y / l];
      if (!had) H.all({ k: 'set', s });
      check();
    };
    H.left = (s) => {
      B = B.filter((b) => b.s !== s);
      check();
    };
    H.after(400, round);
    H.clock(240000, fin);
  },
});
