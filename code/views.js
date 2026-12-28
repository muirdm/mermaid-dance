// Draws and animates the puzzle worlds that are not maps: dancing, painting, sonar, racing and duels.
import { creature } from '../js/creatures.js';
import { Merfolk, playerLook } from '../js/rig.js';
import { save } from '../js/store.js';
import { stage } from '../js/stage.js';
import * as audio from '../js/audio.js';
import { TRACK } from './worlds.js';
const NS = 'http://www.w3.org/2000/svg',
  esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const svg = (vb, inner, cls = '') => {
  const s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', vb);
  s.setAttribute('class', 'board ' + cls);
  s.innerHTML = inner;
  return s;
};
const put = (n, x, y, w, h) => {
  n.setAttribute('x', x);
  n.setAttribute('y', y);
  n.setAttribute('width', w);
  n.setAttribute('height', h);
  return n;
};
const txt = (x, y, s, size = 24, fill = '#2a1838', more = '') =>
  `<text x="${x}" y="${y}" font-family="Andika" font-weight="700" font-size="${size}" fill="${fill}" text-anchor="middle" ${more}>${esc(s)}</text>`;

/* ---------- dancing ---------- */
const ICON = {
  L: '<path d="M78 74 C78 40 52 32 30 44" fill="none" stroke="#f0443e" stroke-width="11" stroke-linecap="round"/><path d="M42 24 L18 48 L48 62Z" fill="#f0443e"/>',
  R: '<path d="M22 74 C22 40 48 32 70 44" fill="none" stroke="#2f8fe0" stroke-width="11" stroke-linecap="round"/><path d="M58 24 L82 48 L52 62Z" fill="#2f8fe0"/>',
  S: '<path d="M36 16 C70 32 30 46 64 58 C84 66 60 84 40 86" fill="none" stroke="#b052d9" stroke-width="11" stroke-linecap="round"/>',
  F: '<path d="M46 60 C24 62 12 48 10 28 C28 30 42 38 48 52 M54 60 C76 62 88 48 90 28 C72 30 58 38 52 52" fill="#ff9330"/><path d="M50 50 V86" stroke="#ff9330" stroke-width="9" stroke-linecap="round"/>',
  P: '<path d="M74 34 A32 32 0 1 0 82 58" fill="none" stroke="#4cb944" stroke-width="11" stroke-linecap="round"/><path d="M58 30 L86 38 L80 10Z" fill="#4cb944"/>',
  '?': '<text x="50" y="72" text-anchor="middle" font-family="\'Sansita Swashed\'" font-weight="800" font-size="62" fill="#b9a2b0">?</text>',
};
const NAMES = { L: 'hop left', R: 'hop right', S: 'sway', F: 'flap', P: 'spin' };
// Moves one actor. dir: which way is "left" for it.
function act(el, m, ms) {
  if (!el) return;
  const o = { duration: Math.max(ms, 160), easing: 'ease-in-out' },
    x = '9cqh',
    up = '-13cqh';
  if (m === 'L')
    el.animate(
      [
        { transform: 'none' },
        { transform: `translate(-${x}, ${up}) rotate(-5deg)`, offset: 0.35 },
        { transform: `translate(-15cqh, 0)`, offset: 0.62 },
        { transform: 'none' },
      ],
      o,
    );
  if (m === 'R')
    el.animate(
      [
        { transform: 'none' },
        { transform: `translate(${x}, ${up}) rotate(5deg)`, offset: 0.35 },
        { transform: `translate(15cqh, 0)`, offset: 0.62 },
        { transform: 'none' },
      ],
      o,
    );
  if (m === 'S')
    el.animate([{ transform: 'none' }, { transform: 'rotate(-7deg)' }, { transform: 'rotate(7deg)' }, { transform: 'none' }], o);
  if (m === 'F')
    el.animate(
      [
        { transform: 'none' },
        { transform: 'translateY(-3cqh) scale(1.05, .97)' },
        { transform: 'none' },
        { transform: 'translateY(-3cqh) scale(1.05, .97)' },
        { transform: 'none' },
      ],
      o,
    );
  if (m === 'P') el.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(-1)' }, { transform: 'scaleX(1)' }], o);
}
export class DanceView {
  constructor(host, sim, spec) {
    this.sim = sim;
    this.s = spec;
    this.actors = true;
    this.steady = true;
    this.back = spec.order === 'reverse';
    const shown = [...(spec.show || spec.routine)];
    this.shown = shown;
    this.n = shown.length;
    const who = (spec.npc || '').replace('!', '');
    this.whoEl = () => document.querySelector(`#${who} > svg`);
    this.me = () => document.querySelector('#player > svg');
    host.innerHTML = `<div class="cards${this.n > 10 ? ' many' : ''}"><b>${spec.partner ? 'Watch closely' : spec.show ? `${who === 'queen' ? 'Her' : 'His'} moves` : 'The routine'}</b><ol>${shown.map((m) => `<li><svg viewBox="0 0 100 100">${ICON[spec.partner ? '?' : m]}</svg><span>${spec.partner ? '' : NAMES[m]}</span></li>`).join('')}</ol></div>`;
    this.cards = [...host.querySelectorAll('li')];
    this.host = host;
    stage.player.setMode('stand');
    let i = 0;
    if (!spec.partner)
      this.idle = setInterval(() => {
        if (document.hidden) return;
        const k = i++ % (this.n + 2);
        this.lit(k < this.n ? k : -1, 'now');
        if (k < this.n) act(this.whoEl(), shown[k], 560);
      }, 640);
  }
  lit(k, cls) {
    this.cards.forEach((c, j) => c.classList.toggle(cls, j === k));
  }
  reveal(k) {
    const c = this.cards[k];
    if (c) {
      c.querySelector('svg').innerHTML = ICON[this.shown[k]];
      c.querySelector('span').textContent = NAMES[this.shown[k]];
    }
  }
  play(e, ms) {
    clearInterval(this.idle);
    this.lit(-1, 'now');
    const k = this.back ? this.n - 1 - e.i : e.i;
    if (e.t === 'peekp') {
      this.lit(k, 'now');
      this.reveal(k);
      return ms * 0.4;
    }
    if (e.t === 'dance') {
      const p = stage.player;
      p.setMode(e.m === 'S' ? 'sway' : e.m === 'F' ? 'flap' : 'stand');
      act(this.me(), e.m, ms * 1.35);
      if (this.shown[k]) act(this.whoEl(), this.shown[k], ms * 1.35);
      if (this.cards[k]) this.cards[k].classList.add(e.ok ? 'yes' : 'no');
      p.setMood(e.ok ? 'happy' : 'oh');
      clearTimeout(this.back2);
      this.back2 = setTimeout(() => p.setMode('stand'), ms * 1.35);
      return ms * 1.5;
    }
    return 0;
  }
  // She won: both of them perform the whole thing, with the band.
  cheer() {
    clearInterval(this.idle);
    const beat = 476,
      p = stage.player;
    let i = 0;
    audio.startDance();
    this.cards.forEach((c) => c.classList.remove('yes', 'no'));
    this.idle = setInterval(() => {
      const k = i++ % this.sim.want.length,
        m = this.sim.want[k],
        s = this.back ? this.n - 1 - k : k;
      p.setMode(m === 'S' ? 'sway' : m === 'F' ? 'flap' : 'stand');
      p.setMood('happy');
      act(this.me(), m, beat * 0.96);
      act(this.whoEl(), this.shown[s], beat * 0.96);
      this.lit(s, 'now');
    }, beat);
  }
  destroy() {
    clearInterval(this.idle);
    clearTimeout(this.back2);
    audio.stopDance();
    this.host.replaceChildren();
  }
}

/* ---------- painting, and the wall of lamps ---------- */
const HUE = {
  r: '#f0443e',
  o: '#ff9330',
  y: '#ffd21f',
  g: '#4cb944',
  b: '#2f8fe0',
  i: '#5a4fcf',
  v: '#b052d9',
  w: '#ffffff',
  '.': '#b9b2bf',
};
export class PaintView {
  constructor(host, sim, spec) {
    this.host = host;
    this.sim = sim;
    this.steady = true;
    this.lamps = !!spec.screen;
    const { w, h } = sim,
      C = 100,
      tw = 46,
      W = w * C + 70,
      side = w * tw + 60;
    let s = `<rect x="0" y="0" width="${W + 22}" height="${h * C + 86}" rx="26" fill="#fff6f0" opacity=".94"/>`;
    for (let x = 0; x < w; x++) s += txt(70 + x * C + 50, 44, x, 34, '#6b2d73');
    for (let y = 0; y < h; y++) s += txt(38, 60 + y * C + 62, y, 34, '#6b2d73');
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        s += this.lamps
          ? `<circle class="px" data-i="${y * w + x}" cx="${70 + x * C + 50}" cy="${60 + y * C + 50}" r="42" fill="${HUE['.']}"/>${txt(70 + x * C + 50, 60 + y * C + 59, y * w + x, 24, '#2a1838', 'opacity=".55"')}`
          : `<rect class="px" data-i="${y * w + x}" x="${70 + x * C + 3}" y="${60 + y * C + 3}" width="94" height="94" rx="14" fill="${HUE['.']}"/>`;
      }
    const X = W + 62;
    s += `<rect x="${X}" y="0" width="${side}" height="${h * tw + 100}" rx="22" fill="#fff6f0" opacity=".94"/>${txt(X + side / 2, 44, 'Make this', 32, '#6b2d73')}`;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++)
        s += `<rect x="${X + 30 + x * tw + 1.5}" y="${66 + y * tw + 1.5}" width="${tw - 3}" height="${tw - 3}" rx="${this.lamps ? 22 : 7}" fill="${HUE[sim.want[y][x]]}"/>`;
    const v = svg(`-8 -8 ${X + side + 16} ${h * C + 102}`, s, 'paint');
    host.replaceChildren(v);
    this.px = [...v.querySelectorAll('.px')];
  }
  dab(x, y, c) {
    const n = this.px[y * this.sim.w + x];
    if (n.getAttribute('fill') === HUE[c]) return;
    n.setAttribute('fill', HUE[c]);
    n.classList.remove('dab');
    void n.getBoundingClientRect();
    n.classList.add('dab');
  }
  play(e, ms) {
    if (e.t !== 'paint') return 0;
    this.dab(e.x, e.y, e.c);
    return ms * 0.28;
  }
  update(k) {
    if (!this.lamps || !this.sim.look) return;
    this.sim.look(k);
    this.sim.px.forEach((r, y) => r.forEach((c, x) => this.dab(x, y, c)));
  }
  cheer() {
    this.px.forEach((n, i) =>
      setTimeout(() => {
        n.classList.remove('dab');
        void n.getBoundingClientRect();
        n.classList.add('dab');
      }, i * 14),
    );
  }
  destroy() {
    this.host.replaceChildren();
  }
}

/* ---------- sonar ---------- */
export class SonarView {
  constructor(host, sim) {
    this.host = host;
    this.sim = sim;
    this.steady = true;
    this.lo = 0;
    this.hi = sim.deep + 1;
    const D = sim.deep,
      top = 118,
      H = 500;
    this.y = (d) => top + ((d - 0.5) / D) * H;
    const step = D > 20 ? 10 : 1;
    let s = `<rect x="0" y="0" width="900" height="650" rx="28" fill="#0f2b52" opacity=".55"/><rect x="250" y="${top}" width="400" height="${H}" fill="#2f8fe0" opacity=".45"/><rect class="shutT" x="250" y="${top}" width="400" height="0" fill="#0b1033" opacity=".72"/><rect class="shutB" x="250" y="${top + H}" width="400" height="0" fill="#0b1033" opacity=".72"/>`;
    for (let d = step === 1 ? 1 : 10; d <= D; d += step)
      s += `<path d="M236 ${this.y(d)} h28" stroke="#fff" stroke-width="4"/>${txt(204, this.y(d) + 9, d, 26, '#fff')}`;
    s += `<path d="M224 ${top} q50 -18 100 0 t100 0 t100 0 t100 0 t60 0" fill="none" stroke="#fff" stroke-width="6" opacity=".8"/><g class="beam"></g><g class="marks"></g><g class="batt">${Array.from({ length: sim.pings }, (_, i) => `<rect x="${712 + (i % 5) * 32}" y="${136 + Math.floor(i / 5) * 42}" width="25" height="34" rx="6" fill="#ffd21f"/>`).join('')}</g>${txt(788, 110, 'pings left', 28, '#fff')}`;
    const v = svg('-6 -6 912 662', s, 'sonar');
    this.doll = new Merfolk(playerLook(save.look, true));
    v.append(put(this.doll.svg, 396, -22, 108, 164));
    host.replaceChildren(v);
    this.v = v;
    this.q = (c) => v.querySelector(c);
    this.alive = true;
    const t0 = performance.now(),
      loop = (n) => {
        if (!this.alive) return;
        this.doll.update(Math.max(0, n - t0) / 1000);
        requestAnimationFrame(loop);
      };
    requestAnimationFrame(loop);
    this.top = top;
    this.H = H;
  }
  play(e, ms) {
    if (e.t !== 'ping') return 300;
    const y = this.y(e.n);
    [...this.q('.batt').children].forEach((n, i) => n.setAttribute('fill', i < e.left ? '#ffd21f' : '#4a5a80'));
    this.q('.beam').innerHTML =
      `<path d="M450 120 V${y}" stroke="#8df5d6" stroke-width="5" stroke-dasharray="12 9"/><circle class="ring" cx="450" cy="${y}" r="16" fill="none" stroke="#8df5d6" stroke-width="8"/><circle cx="450" cy="${y}" r="9" fill="#8df5d6"/>`;
    const ab = y < this.top + 60 ? 34 : -16;
    this.q('.marks').innerHTML =
      `<rect x="672" y="${Math.min(y - 30, 570)}" width="214" height="58" rx="18" fill="#fff6f0"/>${txt(779, Math.min(y - 30, 570) + 38, `${e.n}: ${e.a}`, 27, '#6b2d73')}`;
    void ab;
    if (e.a === 'deeper') this.lo = Math.max(this.lo, e.n);
    if (e.a === 'shallower') this.hi = Math.min(this.hi, e.n);
    const px = this.H / this.sim.deep;
    this.q('.shutT').setAttribute('height', this.lo * px);
    this.q('.shutB').setAttribute('y', this.top + (this.hi - 1) * px);
    this.q('.shutB').setAttribute('height', Math.max(0, (this.sim.deep - this.hi + 1) * px));
    if (e.a === 'found') {
      this.q('.beam').innerHTML +=
        `<g class="chalk"><rect x="414" y="${y - 13}" width="72" height="26" rx="9" fill="#fff" transform="rotate(-14 450 ${y})"/></g>`;
      this.doll.setMood('happy');
    }
    return ms * 1.3;
  }
  cheer() {
    this.doll.setMode('cheer');
  }
  destroy() {
    this.alive = false;
    this.host.replaceChildren();
  }
}

/* ---------- crab racing ---------- */
const WORD = { sprint: 'sprint!', run: 'run', rest: 'zzz', bump: 'BUMP!', dizzy: 'dizzy', flop: 'too tired!' };
export class RaceView {
  constructor(host, sim) {
    this.host = host;
    this.sim = sim;
    this.steady = true;
    this.X = (x) => 40 + (Math.min(x, TRACK + 3) / TRACK) * 1090;
    let s =
      '<rect x="0" y="0" width="1400" height="640" rx="30" fill="#f6cf8f"/><path d="M0 320 H1400" stroke="#dba965" stroke-width="8" stroke-dasharray="30 22"/>';
    for (let i = 0; i <= 7; i++)
      s += `<path d="M${this.X(i * 10) + 150} 70 V590" stroke="#e9b877" stroke-width="5"/>${txt(this.X(i * 10) + 150, 626, i * 10, 28, '#7a4a1e')}`;
    const fx = this.X(TRACK) + 150;
    for (let i = 0; i < 13; i++)
      s += `<rect x="${fx}" y="${70 + i * 40}" width="20" height="40" fill="${i % 2 ? '#fff' : '#2a1838'}"/><rect x="${fx + 20}" y="${70 + i * 40}" width="20" height="40" fill="${i % 2 ? '#2a1838' : '#fff'}"/>`;
    const lane = (y, n) => `${txt(24, y + 34, n, 32, '#6b2d73', 'style="text-anchor:start"')}<g class="pips"></g>`;
    s += `<g class="l0">${lane(30, 'Your crab')}</g><g class="l1">${lane(330, sim.rival.name)}</g>`;
    const v = svg('-6 -6 1412 652', s, 'race');
    this.c = [creature('racer', '#ff7a5c', '#c2412c'), creature('racer', '#3cb8b0', '#1f7a80')].map((cr, i) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'crab');
      g.append(put(cr, 0, [100, 400][i], 200, 150));
      const t = document.createElementNS(NS, 'g');
      t.setAttribute('class', 'shout');
      g.append(t);
      v.append(g);
      return { g, t, y: [100, 400][i], cr };
    });
    host.replaceChildren(v);
    this.pips = [v.querySelector('.l0 .pips'), v.querySelector('.l1 .pips')];
    this.set(0, sim.me, 0);
    this.set(1, sim.it, 0);
  }
  set(i, c, ms) {
    this.c[i].g.style.transition = `transform ${ms}ms ease-in-out`;
    this.c[i].g.style.transform = `translateX(${this.X(c.x)}px)`;
    const y = [44, 344][i];
    this.pips[i].innerHTML =
      Array.from(
        { length: 10 },
        (_, k) =>
          `<rect x="${250 + k * 26}" y="${y}" width="20" height="24" rx="5" fill="${k < c.e ? (c.e < 4 ? '#f0443e' : '#4cb944') : '#e9b877'}"/>`,
      ).join('') + txt(545, y + 21, 'energy', 24, '#7a4a1e');
  }
  play(e, ms) {
    if (e.t !== 'race') return 0;
    [
      [e.me, e.a],
      [e.it, e.b],
    ].forEach(([c, m], i) => {
      this.set(i, c, ms * 0.8);
      const K = this.c[i];
      K.t.innerHTML = txt(100, K.y - 8, WORD[m], 34, m === 'bump' ? '#c2185b' : m === 'sprint' ? '#1a7a3d' : '#6b2d73');
      K.g.classList.toggle('dizzy', m === 'dizzy' || m === 'flop');
      K.g.classList.toggle('asleep', m === 'rest');
    });
    if ((e.a === 'bump' || e.b === 'bump') && e.near) audio.pop();
    return ms;
  }
  cheer() {
    this.c[0].t.innerHTML = txt(100, this.c[0].y - 8, 'WINNER!', 38, '#c2185b');
    this.c[0].g.classList.add('won');
  }
  destroy() {
    this.host.replaceChildren();
  }
}

/* ---------- duels ---------- */
export class DuelView {
  constructor(host, sim, spec) {
    this.host = host;
    this.s = spec;
    this.actors = true;
    this.steady = true;
    host.innerHTML = '<div class="slip"><p></p><b></b></div>';
    this.p = host.querySelector('p');
    this.b = host.querySelector('b');
    this.p.textContent = spec.listen
      ? spec.rounds[0].show
      : spec.foe === 'inky'
        ? spec.rounds[0].show
        : `${spec.foeName} is waiting for your spell.`;
  }
  play(e, ms) {
    if (e.t === 'listen') {
      this.p.textContent = e.show;
      this.b.textContent = '';
      return ms * 1.3;
    }
    if (e.t === 'duel') {
      this.p.textContent = e.show;
      this.b.textContent = e.said;
      this.b.className = e.ok ? 'yes' : 'no';
      const foe = document.querySelector(`#${this.s.foe}`),
        me = document.querySelector('#player');
      if (foe) {
        foe.classList.remove('ouch', 'attack');
        void foe.offsetWidth;
        foe.classList.add(e.ok ? 'ouch' : 'attack');
      }
      if (me && e.ok) {
        me.classList.remove('alunge');
        void me.offsetWidth;
        me.classList.add('alunge');
      }
      return ms * (this.s.foe === 'inky' ? 4.5 : 2.6);
    }
    return 0;
  }
  cheer() {}
  destroy() {
    this.host.replaceChildren();
  }
}
