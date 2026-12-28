// Draws a map puzzle and animates what happens on it.
import { Merfolk, playerLook } from '../js/rig.js';
import { creature, itemSVG, scaleSVG } from '../js/creatures.js';
import { save } from '../js/store.js';
const NS = 'http://www.w3.org/2000/svg',
  C = 100;
const g = (cls, p) => {
  const n = document.createElementNS(NS, 'g');
  n.setAttribute('class', cls);
  p.append(n);
  return n;
};
const put = (svg, x, y, w, h) => {
  svg.setAttribute('x', x);
  svg.setAttribute('y', y);
  svg.setAttribute('width', w);
  svg.setAttribute('height', h);
  return svg;
};
const ROCK = {
  reef: ['#2b6f86', '#3f8ea5'],
  lagoon: ['#b5764f', '#d29468'],
  party: ['#4d1550', '#6f2b74'],
  kelp: ['#1f5f48', '#327d61'],
  shoals: ['#1a2658', '#2f4187'],
  maze: ['#6f69c9', '#8d88de'],
  grotto: ['#3b1f55', '#573378'],
  deep: ['#0f1638', '#26316b'],
  palace: ['#d98a70', '#eba68e'],
};
const fromHTML = (h) => {
  const d = document.createElement('div');
  d.innerHTML = h;
  return d.firstChild;
};

export class Board {
  constructor(host, sim, { bg = 'reef', color = '#f0443e' } = {}) {
    this.host = host;
    this.sim = sim;
    const W = sim.w,
      H = sim.h,
      [dark, light] = ROCK[bg] || ROCK.reef;
    this.dir = 1;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `-14 -14 ${W * C + 28} ${H * C + 28}`);
    svg.setAttribute('class', 'board');
    host.replaceChildren(svg);
    this.svg = svg;
    let s = `<rect x="-10" y="-10" width="${W * C + 20}" height="${H * C + 20}" rx="30" fill="#eafffb" opacity=".3"/>`,
      rocks = '',
      tops = '';
    const rk = (x, y) => sim.at(x, y) === '#' && x >= 0 && y >= 0 && x < W && y < H;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        if (!rk(x, y)) {
          s += `<rect x="${x * C + 5}" y="${y * C + 5}" width="90" height="90" rx="22" fill="#fff" opacity=".17"/><circle cx="${x * C + 50}" cy="${y * C + 50}" r="5" fill="#fff" opacity=".65"/>`;
          continue;
        }
        rocks += `<rect x="${x * C + 3}" y="${y * C + 3}" width="94" height="94" rx="28"/>`;
        if (rk(x + 1, y)) rocks += `<rect x="${x * C + 40}" y="${y * C + 3}" width="120" height="94"/>`;
        if (rk(x, y + 1)) rocks += `<rect x="${x * C + 3}" y="${y * C + 40}" width="94" height="120"/>`;
        if (rk(x + 1, y) && rk(x, y + 1) && rk(x + 1, y + 1)) rocks += `<rect x="${x * C + 60}" y="${y * C + 60}" width="80" height="80"/>`;
        if (!rk(x, y - 1))
          tops += `<path d="M${x * C + 22} ${y * C + 20} q28 -11 ${40 + ((x * 7 + y * 5) % 3) * 6} 0" stroke="${light}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
        if ((x * 3 + y * 7) % 4 === 0) tops += `<circle cx="${x * C + 62}" cy="${y * C + 64}" r="8" fill="${light}"/>`;
      }
    svg.innerHTML = `${s}<g fill="#0b1033" opacity=".2" transform="translate(0 7)">${rocks}</g><g fill="${dark}">${rocks}</g>${tops}`;
    this.things = new Map();
    const L = g('things', svg);
    let sign = 0;
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const c = sim.at(x, y),
          X = x * C,
          Y = y * C;
        if ('.#'.includes(c)) continue;
        const n = g('thing t-' + (c === '*' ? 'pearl' : c), L);
        this.things.set(x + ',' + y, n);
        if (c === 'X')
          n.innerHTML = `<g class="spin" style="transform-origin:${X + 50}px ${Y + 50}px"><circle cx="${X + 50}" cy="${Y + 50}" r="42" fill="#fff" opacity=".45"/><path d="M${X + 50} ${Y + 50} c10 -14 30 0 18 17 c-14 18 -46 8 -44 -18 c2 -30 44 -40 60 -12 c8 16 4 34 -8 44" fill="none" stroke="#6b2d73" stroke-width="8" stroke-linecap="round"/></g>`;
        if (c === '*')
          n.innerHTML = `<circle cx="${X + 50}" cy="${Y + 50}" r="33" fill="#fff3a8" opacity=".55"/><circle cx="${X + 50}" cy="${Y + 50}" r="22" fill="#fff6fb" stroke="#f0a3c4" stroke-width="4"/><path d="M${X + 39} ${Y + 46} a13 13 0 0 1 9 -9" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${X + 62} ${Y + 58} a15 15 0 0 1 -12 9" stroke="#f0a3c4" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/>`;
        if (c === 'J') n.append(put(creature('jelly'), X + 8, Y + 4, 84, 92));
        if (c === 'P') n.append(put(creature('puck'), X + 10, Y + 12, 80, 76));
        if (c === 'S') {
          n.append(put(creature('gill'), X + 4, Y + 14, 92, 74));
          n.classList.add('drab');
        }
        if (c === 'R') n.append(put(fromHTML(scaleSVG(color)), X + 12, Y + 10, 76, 80));
        if (c === 'n')
          n.innerHTML = `<rect x="${X + 45}" y="${Y + 54}" width="10" height="42" fill="#8a4b22"/><rect x="${X + 14}" y="${Y + 14}" width="72" height="48" rx="10" fill="#c98a2e"/><rect x="${X + 20}" y="${Y + 20}" width="60" height="36" rx="6" fill="#fff1d6"/><text x="${X + 50}" y="${Y + 49}" text-anchor="middle" font-family="'Sansita Swashed'" font-weight="800" font-size="32" fill="#6b2d73">${sim.signs[sign++]}</text>`;
      }
    // Where she starts, so it is easy to count from after she has swum off.
    {
      const X = sim.x * C + 50,
        Y = sim.y * C + 50,
        n = g('home', svg);
      n.innerHTML = `<circle cx="${X}" cy="${Y}" r="40" fill="none" stroke="#fff" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/>`;
    }
    this.me = g('swimmer', svg);
    this.inner = g('innerm', this.me);
    this.doll = new Merfolk(playerLook(save.look, true));
    this.doll.setMode('float');
    this.inner.append(put(this.doll.svg, -56, -96, 112, 170));
    this.eyeG = g('eyes', svg);
    this.place(sim.x, sim.y, 0);
    this.alive = true;
    const t0 = performance.now();
    const loop = (now) => {
      if (!this.alive) return;
      this.doll.update(Math.max(0, now - t0) / 1000);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }
  destroy() {
    this.alive = false;
    this.host.replaceChildren();
  }
  place(x, y, ms) {
    this.me.style.transition = `transform ${ms}ms linear`;
    this.me.style.transform = `translate(${x * C + 50}px, ${y * C + 50}px)`;
  }
  face(d) {
    if (d === 'left') this.dir = -1;
    if (d === 'right') this.dir = 1;
    this.inner.style.transform = `scale(${this.dir}, 1)`;
  }
  // Plays one event and says how long it wants.
  play(e, ms) {
    const T = (x, y) => this.things.get(x + ',' + y);
    if (e.t === 'move') {
      this.face(e.d);
      this.doll.setMode('swim');
      this.place(e.x, e.y, ms);
      return ms;
    }
    this.doll.setMode('float');
    if (e.t === 'bump' || e.t === 'zap') {
      if (e.d) this.face(e.d);
      this.doll.setMood('oh');
      this.me.classList.add(e.t === 'zap' ? 'zapped' : 'bumped');
      setTimeout(() => this.me.classList.remove('zapped', 'bumped'), 700);
      return 420;
    }
    if (e.t === 'grab') {
      T(e.x, e.y)?.classList.add('gone');
      this.doll.setMood('happy');
      return ms;
    }
    if (e.t === 'sing') {
      const n = T(e.x, e.y);
      n?.classList.remove('drab');
      n?.classList.add('freed');
      this.doll.setMood('happy');
      return ms * 1.6;
    }
    if (e.t === 'look') {
      const [x, y] = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1], here: [0, 0] }[e.d],
        X = (this.sim.x + x) * C + 50,
        Y = (this.sim.y + y) * C + 50;
      this.eyeG.innerHTML = `<circle class="peek" cx="${X}" cy="${Y}" r="40" fill="none" stroke="#ffd21f" stroke-width="7" stroke-dasharray="14 10"/>`;
      return ms * 0.8;
    }
    if (e.t === 'read') {
      T(this.sim.x, this.sim.y)?.classList.add('ping');
      return ms;
    }
    return 0;
  }
  cheer() {
    this.doll.setMode('dance');
    this.doll.setMood('happy');
  }
}
