// The paper theater. Everything happens on a board 1000 wide and 520 tall, whatever size the screen is.
import { h } from '../js/ui.js';
import { puppet, size } from './puppets.js';
import { noise } from './sound.js';
export const WIDE = 1000,
  TALL = 520,
  FLOOR = 62;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const BACK = {
  party: [
    '#ffd9e6',
    '#f6a8c4',
    '#c9876a',
    () =>
      Array.from(
        { length: 13 },
        (_, i) =>
          `<path d="M${i * 80} ${26 + 22 * Math.sin(i * 0.52 + 0.4)} l24 44 l24 -44Z" fill="${['#ff6f59', '#ffc23d', '#5bc0a8', '#7a5bd6'][i % 4]}"/>`,
      ).join(''),
  ],
  night: [
    '#2f3f78',
    '#5a67a8',
    '#4a5a78',
    () =>
      '<rect x="80" y="60" width="150" height="150" rx="14" fill="#1b2452" stroke="#8a97cf" stroke-width="10"/><circle cx="170" cy="118" r="30" fill="#fff1b8"/><path d="M155 60 V210 M80 135 H230" stroke="#8a97cf" stroke-width="8"/>' +
      Array.from(
        { length: 26 },
        (_, i) =>
          `<rect x="${i * 40 + 2}" y="300" width="36" height="36" fill="#6f7dbd"/><rect x="${i * 40 + 2}" y="340" width="36" height="36" fill="#6472b0"/>`,
      ).join(''),
  ],
  street: [
    '#8fd9e8',
    '#dff3e4',
    '#d2b48a',
    () =>
      '<circle cx="860" cy="90" r="46" fill="#ffe27a"/><path d="M0 460 V260 H130 V220 H250 V460Z M700 460 V240 H840 V280 H1000 V460Z" fill="#b9dfd8"/><path d="M40 300 h30 v34 h-30Z M90 300 h30 v34 h-30Z M170 260 h30 v34 h-30Z M740 280 h30 v34 h-30Z M790 280 h30 v34 h-30Z M890 320 h30 v34 h-30Z" fill="#e6f6ee"/>',
  ],
  beach: [
    '#8fe3f5',
    '#fff0cf',
    '#ecc98d',
    () =>
      '<circle cx="140" cy="90" r="46" fill="#ffd45e"/><path d="M0 330 H1000 V460 H0Z" fill="#4fb6d0"/><path d="M0 352 Q60 338 120 352 T240 352 T360 352 T480 352 T600 352 T720 352 T840 352 T960 352 T1080 352" stroke="#a9e6ef" stroke-width="7" fill="none"/>',
  ],
  space: [
    '#1b2050',
    '#3a3f86',
    '#ecd78c',
    () =>
      Array.from({ length: 34 }, (_, i) => `<circle cx="${(i * 137) % 1000}" cy="${(i * 71) % 380}" r="${2 + (i % 3)}" fill="#fff"/>`).join(
        '',
      ) +
      '<circle cx="820" cy="110" r="52" fill="#6fc3e0"/><path d="M790 96 q22 -20 40 0 q-14 26 -40 0 M830 130 q18 -10 26 6" fill="#6fc26b"/>',
  ],
};
class Actor {
  constructor(T, name, o) {
    this.T = T;
    this.name = name;
    const [w, H] = size(name);
    this.h = o.h || H;
    this.w = (w / H) * this.h;
    Object.assign(this, { x: 500, y: 0, r: 0, sx: 1, sy: 1, flip: 1, o: 1 }, o);
    this.art = puppet(name);
    this.el = h('div', { class: 'st-actor' }, (this.stick = o.stick ? h('i', { class: 'st-stick' }) : null), this.art);
    this.el.style.cssText = `width:${this.w}px;height:${this.h}px;z-index:${o.z ?? 5}`;
    this.set();
    T.board.append(this.el);
  }
  css(q = this) {
    return `translate(${q.x - this.w / 2}px, ${TALL - FLOOR - q.y - this.h}px) rotate(${q.r}deg) scale(${q.sx * q.flip}, ${q.sy})`;
  }
  set(o = {}) {
    Object.assign(this, o);
    this.el.style.transform = this.css();
    this.el.style.opacity = this.o;
    return this;
  }
  // Go somewhere. via: how high it swings on the way there.
  async to(o, ms = 500, ease = 'cubic-bezier(.35,.1,.3,1)', via = 0) {
    const a = { x: this.x, y: this.y, r: this.r, sx: this.sx, sy: this.sy, flip: this.flip, o: this.o },
      b = { ...a, ...o },
      n = via ? 14 : 1,
      F = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n,
        q = {};
      for (const p in a) q[p] = a[p] + (b[p] - a[p]) * k;
      q.y += via * 4 * k * (1 - k);
      q.flip = k < 1 ? a.flip : b.flip;
      F.push({ transform: this.css(q), opacity: q.o });
    }
    Object.assign(this, o);
    return this.T.play(this.el, F, ms, via ? 'linear' : ease).then(() => this.set());
  }
  async hop(n = 1, high = 46, ms = 300) {
    for (let i = 0; i < n; i++) {
      noise('step');
      await this.to({}, ms, 'linear', high);
    }
  }
  async shake(ms = 600, by = 9) {
    const n = Math.round(ms / 60),
      F = Array.from({ length: n + 1 }, (_, i) => ({
        transform: this.css({ ...this, x: this.x + (i % n ? (i % 2 ? by : -by) : 0), r: this.r + (i % n ? (i % 2 ? 2 : -2) : 0) }),
      }));
    return this.T.play(this.el, F, ms, 'linear');
  }
  async walk(x, ms = 900) {
    const n = Math.max(2, Math.round(Math.abs(x - this.x) / 90));
    const d = (x - this.x) / n;
    for (let i = 0; i < n; i++) {
      noise('step');
      await this.to({ x: this.x + d, r: i % 2 ? 4 : -4 }, ms / n, 'linear', 16);
    }
    this.set({ r: 0 });
  }
  // Colors, for when somebody feels unwell.
  tint(f) {
    this.art.style.filter = f || '';
    this.art.style.transition = 'filter .4s';
    return this;
  }
  gone() {
    this.el.remove();
    this.T.cast.delete(this);
  }
  get mouth() {
    return [this.x + this.flip * this.w * 0.12, this.y + this.h * 0.5];
  }
  get seat() {
    return [this.x - this.flip * this.w * 0.34, this.y + this.h * 0.16];
  }
  get top() {
    return this.y + this.h * this.sy;
  }
}
export class Theater {
  constructor() {
    this.board = h('div', { class: 'st-board' });
    this.el = h(
      'div',
      { class: 'st-theater' },
      h(
        'div',
        { class: 'st-frame' },
        this.board,
        h('i', { class: 'st-curtain l' }),
        h('i', { class: 'st-curtain r' }),
        h('i', { class: 'st-pelmet' }),
      ),
    );
    this.cast = new Set();
    this.rate = 1;
    this.run = 0;
    this.live = new Set();
    this.ro = new ResizeObserver(() => this.fit());
    this.ro.observe(this.el);
  }
  fit() {
    const r = this.el.getBoundingClientRect(),
      front = this.el.closest('.st-front'),
      k = front ? Math.max(r.width / WIDE, (r.height * 0.62) / TALL) : Math.min(r.width / WIDE, r.height / TALL);
    this.el.style.setProperty('--k', k || 0.3);
  }
  clear(bg) {
    this.run++;
    this.live.forEach((a) => a.cancel());
    this.live.clear();
    this.cast.clear();
    this.board.replaceChildren();
    this.back(bg || this.bg || 'party');
    return this;
  }
  back(n) {
    this.bg = n;
    const [a, b, floor, art] = BACK[n];
    this.board.querySelector('.st-back')?.remove();
    this.board.prepend(
      h('div', {
        class: 'st-back',
        html: `<svg viewBox="0 0 ${WIDE} ${TALL}" preserveAspectRatio="none"><defs><linearGradient id="stg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${WIDE}" height="${TALL}" fill="url(#stg)"/>${art()}<path d="M0 ${TALL - FLOOR - 14} Q250 ${TALL - FLOOR - 26} 500 ${TALL - FLOOR - 14} T1000 ${TALL - FLOOR - 14} V${TALL} H0Z" fill="${floor}"/></svg>`,
      }),
    );
  }
  open(yes) {
    this.el.classList.toggle('st-open', yes);
  }
  put(name, o = {}) {
    const a = new Actor(this, name, o);
    this.cast.add(a);
    return a;
  }
  play(el, frames, ms, easing = 'ease') {
    const run = this.run;
    return new Promise((res) => {
      if (!el.animate || ms <= 0) return res();
      const a = el.animate(frames, { duration: (calm ? Math.min(ms, 220) : ms) / this.rate, easing, fill: 'none' });
      this.live.add(a);
      const end = () => {
        this.live.delete(a);
        if (run === this.run) res();
      };
      a.onfinish = end;
      a.oncancel = () => this.live.delete(a);
    });
  }
  wait(ms) {
    const run = this.run;
    return new Promise((r) => setTimeout(() => run === this.run && r(), ms / this.rate));
  }
  all(...p) {
    return Promise.all(p);
  }

  /* ---------- things that anybody can do ---------- */
  async puff(x, y, name = 'fart', n = 3, o = {}) {
    await Promise.all(
      Array.from({ length: n }, async (_, i) => {
        await this.wait(i * 90);
        const c = this.put(name, { x, y, h: o.h || 60, z: 9, sx: 0.3, sy: 0.3, o: 0.95 });
        const a = (o.dir ?? 180) + (i - (n - 1) / 2) * 24,
          d = o.far || 130;
        await c.to(
          {
            x: x + Math.cos((a * Math.PI) / 180) * d,
            y: y + 26 + Math.abs(Math.sin((a * Math.PI) / 180)) * d * 0.6 + i * 12,
            sx: 1.25,
            sy: 1.25,
            o: 0,
            r: (i - 1) * 20,
          },
          950,
          'ease-out',
        );
        c.gone();
      }),
    );
  }
  async fart(a, k = 1) {
    noise('fart', k);
    const [x, y] = a.seat;
    this.puff(x, y, 'fart', Math.round(3 * k), { dir: a.flip > 0 ? 180 : 0, h: 62 * k, far: 130 * k });
    await a.to({ x: a.x + a.flip * 26 * k, y: a.y + 34 * k, r: a.flip * 8 }, 170);
    await a.to({ y: a.y - 34 * k, r: 0 }, 300, 'cubic-bezier(.5,0,.7,1)');
    await this.wait(420);
  }
  async poof(x, y) {
    noise('boom');
    const f = h('i', { class: 'st-flash' });
    this.board.append(f);
    this.play(f, [{ opacity: 0.9 }, { opacity: 0 }], 380).then(() => f.remove());
    this.puff(x, y, 'bubbles', 5, { dir: 90, far: 170, h: 90 });
  }
  async rain(name, n = 16, o = {}) {
    await Promise.all(
      Array.from({ length: n }, async (_, i) => {
        await this.wait(i * (o.gap || 110));
        const x = o.at ? o.at[0] + (((i * 83) % 100) - 50) * 2.4 : 40 + ((i * 277) % 920),
          s = this.put(name, { x, y: 480, h: o.h || 62, z: 8, r: (i * 53) % 360 });
        await s.to({ y: o.to || 0, r: s.r + 120 }, 620, 'cubic-bezier(.5,0,.9,.6)');
        noise(i % 3 ? 'step' : 'plop');
        await s.to({ y: 26, r: s.r + 20 }, 120, 'ease-out');
        await s.to({ y: 0, o: 0.0 }, 260);
        s.gone();
      }),
    );
  }
  async eat(a, name, n = 1, h1 = 74) {
    for (let i = 0; i < n; i++) {
      const [mx, my] = a.mouth,
        f = this.put(name, { x: mx + a.flip * 190, y: 60 + i * 8, h: h1, z: 9 });
      await f.to({ x: mx, y: my, sx: 0.25, sy: 0.25 }, 380, 'linear', 70);
      f.gone();
      noise('munch');
      a.to({ sy: 0.93, sx: 1.06 }, 90).then(() => a.to({ sy: 1, sx: 1 }, 110));
    }
    await this.wait(300);
  }
  async notes(a, n = 6) {
    await Promise.all(
      Array.from({ length: n }, async (_, i) => {
        await this.wait(i * 150);
        const m = this.put('note', { x: a.x + a.flip * 40, y: a.top * 0.72, h: 52, z: 9, sx: 0.4, sy: 0.4 });
        await m.to(
          { x: a.x + a.flip * (90 + (i % 3) * 60), y: a.top + 60 + (i % 2) * 50, sx: 1, sy: 1, o: 0, r: i % 2 ? 18 : -18 },
          1100,
          'ease-out',
        );
        m.gone();
      }),
    );
  }
  async hearts(x, y, n = 5) {
    await Promise.all(
      Array.from({ length: n }, async (_, i) => {
        await this.wait(i * 110);
        const m = this.put('heart', { x, y, h: 40, z: 9, sx: 0.4, sy: 0.4 });
        await m.to({ x: x + (i - (n - 1) / 2) * 46, y: y + 130 + (i % 2) * 30, sx: 1, sy: 1, o: 0 }, 1000, 'ease-out');
        m.gone();
      }),
    );
  }
  async dance(a, n = 2) {
    for (let i = 0; i < n; i++) {
      noise('step');
      await a.to({ r: 12, x: a.x + 26 }, 170, 'linear', 26);
      await a.to({ r: -12, x: a.x - 52, flip: -a.flip }, 240, 'linear', 34);
      await a.to({ r: 0, x: a.x + 26, flip: -a.flip }, 170, 'linear', 26);
    }
  }
  // A thought or a wish, with a picture in it.
  bubble(a, name, side = a.flip) {
    const b = h('div', { class: 'st-bub' }, puppet(name));
    b.style.cssText = `left:${Math.max(10, Math.min(WIDE - 190, a.x + side * (a.w * 0.4) + (side < 0 ? -170 : 0)))}px;top:${Math.max(50, TALL - FLOOR - a.top - 110)}px`;
    this.board.append(b);
    this.play(b, [{ transform: 'scale(.2)' }, { transform: 'scale(1.1)' }, { transform: 'scale(1)' }], 260);
    noise('pop');
    return b;
  }
}
