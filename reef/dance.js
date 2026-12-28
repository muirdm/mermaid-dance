// The dance-off: arrows come down with the music. Tap on the beat, and the mermaid dances. Everybody has steps for their own age, and what counts is how many of them were right.
import { h } from '../js/ui.js';
import { Merfolk, playerLook } from '../js/rig.js';
import { tell } from '../js/young.js';
import * as audio from '../js/audio.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  num = (v) => (Number.isFinite(v) ? v : 0);
export const BEATS = 80,
  BPS = 2.1,
  LEAD = 8,
  LANES = [2, 3, 4],
  WIN = [
    [0.17, 0.3],
    [0.09, 0.18],
    [0.065, 0.13],
  ];
// The steps: [beat, lane]. They come in groups of eight beats, and a group comes twice, so that she can get it the second time. It gets thicker toward the end.
export function steps(lv, r) {
  const N = LANES[lv],
    L = [],
    int = (a, b) => a + Math.floor(r() * (b - a + 1));
  let last = -1;
  const lane = () => {
    let l;
    do l = int(0, N - 1);
    while (l === last && r() < 0.7);
    return (last = l);
  };
  for (let g = 0; g * 16 < BEATS; g++) {
    const one = [],
      hard = g / (BEATS / 16 - 1);
    for (let b = 0; b < 8; b++) {
      if (lv === 0) {
        if (b % 2 === 0 || (hard > 0.6 && b === 5)) one.push([b, g < 1 ? 0 : g < 2 ? 1 : lane()]);
        continue;
      }
      if (b === 7 && lv === 1) continue;
      if (r() < (lv === 1 ? 0.62 : 0.8) + hard * 0.25 || b === 0) {
        const l = lane();
        one.push([b, l]);
        if (lv === 2 && hard > 0.4 && r() < 0.16) one.push([b, (l + int(1, N - 1)) % N]);
      }
      if (r() < (lv === 1 ? hard * 0.22 : 0.12 + hard * 0.4)) one.push([b + 0.5, lane()]);
    }
    for (const [b, l] of one) L.push([g * 16 + b, l]);
    for (const [b, l] of one) L.push([g * 16 + 8 + b, g % 2 && lv ? N - 1 - l : l]);
  }
  return L.filter(([b]) => b < BEATS - 1).sort((a, b) => a[0] - b[0]);
}
// What the band plays, half a beat at a time.
const TUNE = [
    [76, 0, 79, 76, 74, 0, 72, 0, 74, 76, 74, 72, 69, 0, 67, 0],
    [76, 0, 79, 81, 79, 0, 76, 0, 74, 72, 74, 76, 72, 0, 0, 0],
    [81, 81, 0, 79, 76, 0, 79, 0, 77, 77, 0, 76, 74, 0, 71, 0],
    [72, 76, 79, 84, 0, 83, 79, 0, 81, 79, 77, 74, 72, 0, 72, 0],
    [84, 0, 83, 84, 0, 79, 76, 0, 77, 79, 81, 77, 79, 0, 0, 0],
  ],
  BASS = [48, 55, 53, 55, 48, 55, 50, 55],
  ARROW = [
    [180, 0],
    [180, 90, 0],
    [180, 90, -90, 0],
  ],
  COLOR = ['#e8608a', '#ffb81f', '#58b84e', '#4aa3e0'],
  KEYS = [
    ['ArrowLeft', 'ArrowRight'],
    ['ArrowLeft', 'ArrowDown', 'ArrowRight'],
    ['ArrowLeft', 'ArrowDown', 'ArrowUp', 'ArrowRight'],
  ],
  ALSO = ['fj', 'fgj', 'dfjk'];
const art = (d) =>
  `<svg viewBox="-50 -50 100 100"><path transform="rotate(${d})" d="M36 0L4 -32V-14H-34V14H4V32Z" fill="#fff" stroke="#fff" stroke-width="8" stroke-linejoin="round"/></svg>`;
export const dance = (pic, rng) => ({
  name: 'Dance-off',
  rule: 'Tap every arrow when it is on the ring. Stay in time, and your mermaid dances!',
  icon: () =>
    h('span', {
      class: 'rf-pic',
      html: '<svg viewBox="0 0 100 100"><circle cx="50" cy="46" r="34" fill="#c9a6ff" stroke="#fff6f0" stroke-width="5"/><g stroke="#fff6f0" stroke-width="3" fill="none"><path d="M17 46H83M22 28H78M22 64H78M50 12V80M34 15C24 34 24 58 34 77M66 15C76 34 76 58 66 77"/></g><path d="M50 0V12M12 88L26 72M88 88L74 72M50 98V84" stroke="#ffc93d" stroke-width="6" stroke-linecap="round"/><path d="M78 6l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" fill="#ffc93d"/></svg>',
    }),
  color: '#7a3fb0',
  data: () => ({ seed: Math.floor(Math.random() * 1e9) }),
  play(c) {
    const lv = c.me.lv,
      N = LANES[lv],
      L = steps(lv, rng(c.data.seed + lv)).map(([b, l]) => ({ t: b / BPS, l, d: 0, e: null })),
      [FINE, OK] = WIN[lv],
      fall = [3, 2.1, 1.6][lv];
    const figs = new Map(),
      floor = h('div', { class: 'da-floor' }),
      pads = Array.from({ length: N }, (_, i) =>
        h('button', {
          type: 'button',
          class: 'da-pad',
          'aria-label': `step ${i + 1}`,
          style: `--c:${COLOR[N === 2 ? i * 3 : i]}`,
          html: art(ARROW[lv][i]),
        }),
      ),
      way = h('div', { class: 'da-way' }),
      word = h('b', { class: 'da-word' }),
      lanes = h('div', { class: 'da-lanes', style: `--n:${N}` }, way, h('div', { class: 'da-pads' }, pads), word);
    c.box.append(floor, lanes);
    for (const s of c.seats) {
      const m = new Merfolk(playerLook(s.look), { mood: 'happy' });
      m.phase = 0;
      m.setMode('stand');
      const v = h('em', {}, '0');
      floor.append(
        h(
          'figure',
          { class: s.seat === c.me.seat ? 'me' : '' },
          h('div', { class: 'doll' }, m.svg),
          h('span', { class: 'rf-who' + (s.seat === c.me.seat ? ' mine' : '') }, h('b', {}, s.name), v),
        ),
      );
      figs.set(s.seat, { m, v, off: 0, go: false });
    }
    let pts = 0,
      row = 0,
      best = 0,
      k0 = 0,
      over = false,
      n = 0,
      sent = 0,
      H1 = 0,
      bell = 0;
    audio.wake();
    const ac = audio.context(),
      start = performance.now() + (LEAD / BPS) * 1000,
      sound = ac && ac.state === 'running' ? ac.currentTime + LEAD / BPS + 0.02 : 0,
      late = ac ? Math.min(0.25, ac.outputLatency || ac.baseLatency || 0) : 0,
      time = () => (performance.now() - start) / 1000 - late;
    const all = L.length,
      score = () => Math.round((pts / all) * 100),
      me = figs.get(c.me.seat),
      send = (end) => c.send({ k: 'st', v: score(), go: me.off < performance.now(), end: !!end });
    const wow = (t, cls) => {
        word.textContent = t;
        word.className = 'da-word';
        void word.offsetWidth;
        word.className = `da-word da-go ${cls}`;
      },
      miss = () => {
        row = 0;
        me.off = performance.now() + 700;
      };
    // What the band plays is planned a little ahead, so that it never stumbles.
    const band = () => {
      if (!lanes.isConnected || over) return clearInterval(bell);
      if (!sound) return;
      while (n < BEATS * 2 && sound + n / BPS / 2 < ac.currentTime + 0.3) {
        const at = Math.max(0, sound + n / BPS / 2 - ac.currentTime),
          part = Math.floor(n / 32) % TUNE.length,
          m = TUNE[(part + (n % 32 >= 16 ? 1 : 0)) % TUNE.length][n % 16];
        if (m) audio.beat('sing', m, at);
        if (n % 2 === 0) {
          audio.beat('bass', BASS[(n / 2) % 8] + (part === 2 ? -7 : 0), at);
          audio.beat('drum', 40, at);
        } else audio.beat('hat', 98, at);
        n++;
      }
    };
    bell = setInterval(band, 90);
    for (let i = 0; i < 4; i++) audio.note(72, (LEAD - 4 + i) / BPS, 0.1);
    band();
    const hit = (l) => {
      const t = time();
      if (over) return;
      pads[l].classList.add('on');
      setTimeout(() => pads[l].classList.remove('on'), 110);
      let q = null;
      for (const s of L) if (s.l === l && !s.d && Math.abs(s.t - t) < OK && (!q || Math.abs(s.t - t) < Math.abs(q.t - t))) q = s;
      if (!q) return;
      const fine = Math.abs(q.t - t) < FINE;
      q.d = 1;
      pts += fine ? 1 : 0.6;
      row++;
      best = Math.max(best, row);
      q.e?.classList.add('got');
      const e = q.e;
      setTimeout(() => e?.remove(), 220);
      q.e = null;
      if (row > 0 && row % 10 === 0) {
        wow(`${row}!`, 'big');
        audio.shimmer();
      } else wow(fine ? 'Perfect' : 'Good', fine ? 'fine' : '');
      me.off = 0;
    };
    pads.forEach(
      (b, i) =>
        (b.onpointerdown = (e) => {
          e.preventDefault();
          e.stopPropagation();
          hit(i);
        }),
    );
    lanes.onpointerdown = (e) => {
      e.preventDefault();
      const q = lanes.getBoundingClientRect();
      hit(clamp(Math.floor(((e.clientX - q.left) / q.width) * N), 0, N - 1));
    };
    c.keys = (e) => {
      if (e.repeat) return;
      let i = KEYS[lv].indexOf(e.key);
      if (i < 0) i = ALSO[lv].indexOf(e.key.toLowerCase());
      if (i < 0) return;
      e.preventDefault();
      hit(i);
    };
    c.on = (m) => {
      if (m.k !== 'st') return;
      const f = figs.get(m.s);
      if (!f) return;
      f.v.textContent = num(m.v);
      if (m.s !== c.me.seat) f.off = m.go ? 0 : performance.now() + 900;
      f.go = true;
    };
    let half = false;
    const frame = (now) => {
      if (!lanes.isConnected) return;
      requestAnimationFrame(frame);
      const t = time();
      H1 = pads[0].parentNode.offsetTop + pads[0].offsetTop + pads[0].offsetHeight / 2 || H1;
      half = !half;
      while (k0 < L.length && L[k0].t - t < fall) {
        const s = L[k0++],
          e = h('i', {
            class: 'da-step',
            style: `--c:${COLOR[N === 2 ? s.l * 3 : s.l]};left:${((s.l + 0.5) / N) * 100}%`,
            html: art(ARROW[lv][s.l]),
          });
        way.append(e);
        s.e = e;
      }
      for (const s of L) {
        if (!s.e) continue;
        const y = H1 * (1 - (s.t - t) / fall);
        s.e.style.transform = `translate3d(-50%, ${y.toFixed(1)}px, 0) translateY(-50%)`;
        if (!s.d && t - s.t > OK) {
          s.d = -1;
          const e = s.e;
          s.e = null;
          e.classList.add('lost');
          setTimeout(() => e.remove(), 300);
          miss();
        }
      }
      if (half)
        for (const [, f] of figs) {
          const on = t > -0.3 && !over,
            bad = f.off > now;
          f.m.setMode(over ? 'cheer' : !on ? 'stand' : bad ? 'sway' : 'dance');
          f.m.setMood(bad && on ? 'oh' : 'happy');
          f.m.update(on && !bad ? Math.max(0, t) : now / 1000);
        }
      if (now - sent > 600 && t > 0 && !over) {
        sent = now;
        send();
      }
      if (t > BEATS / BPS + 0.3 && !over) {
        over = true;
        clearInterval(bell);
        send(true);
        wow(best > 9 ? `${best} in a row!` : 'Ta-da!', 'big');
        audio.fanfare();
      }
    };
    requestAnimationFrame(frame);
    wow('Get ready', 'big');
    if (lv === 0) setTimeout(() => tell('Tap the arrow when it is on the ring!'), 100);
  },
  host(H) {
    const v = {},
      end = {};
    let over = false;
    const fin = () => {
        if (!over) {
          over = true;
          H.end(Object.fromEntries(H.seats().map((s) => [s, v[s] || 0])), 2200);
        }
      },
      check = () => H.seats().every((s) => end[s]) && fin();
    H.on = (s, m) => {
      if (m.k !== 'st') return;
      v[s] = clamp(num(m.v), 0, 100);
      if (m.end) end[s] = true;
      H.all({ k: 'st', s, v: v[s], go: !!m.go });
      check();
    };
    H.left = check;
    H.clock(((LEAD + BEATS) / BPS) * 1000 + 9000, fin);
  },
});
