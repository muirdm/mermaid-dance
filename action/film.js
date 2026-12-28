// Short scenes between the levels: they say, in pictures, what happened to the sea. A tap goes on to the next one, and there is always a way to skip.
import { PICS } from './art.js';
import { creature, CREATURES } from '../js/creatures.js';
import { Merfolk, playerLook } from '../js/rig.js';
import { save } from '../js/store.js';
import { play } from './sfx.js';
import { speak } from '../js/audio.js';

const h = (tag, at = {}, ...kids) => {
  const e = document.createElement(tag);
  for (const k in at)
    if (k === 'html') e.innerHTML = at[k];
    else if (k === 'class') e.className = at[k];
    else if (k === 'onclick') e.onclick = at[k];
    else e.setAttribute(k, at[k]);
  e.append(...kids);
  return e;
};
const NS = 'http://www.w3.org/2000/svg',
  FLOOR = 780,
  clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  sin = Math.sin;
const go = (t, at, len, a = 0, b = 1) => {
  const k = clamp((t - at) / len);
  return a + (b - a) * k * k * (3 - 2 * k);
};
const hop = (t, at, len, up) => {
  const k = (t - at) / len;
  return k > 0 && k < 1 ? -up * 4 * k * (1 - k) : 0;
};
const R = (n) => {
  const x = sin(n * 91.7) * 4375.5;
  return x - Math.floor(x);
};
const hills = (y, a, c, k = 0) => {
  let d = `M0 900 V${y}`;
  for (let i = 0; i < 8; i++) d += ` Q${i * 200 + 100} ${y - a * (0.3 + R(i + k))} ${(i + 1) * 200} ${y - (i % 2) * 14}`;
  return `<path d="${d} V900Z" fill="${c}"/>`;
};
const sky = (id, ...c) =>
  `<defs><linearGradient id="f-${id}" x1="0" y1="0" x2="0" y2="1">${c.map((q, i) => `<stop offset="${i / (c.length - 1)}" stop-color="${q}"/>`).join('')}</linearGradient></defs><rect width="1600" height="900" fill="url(#f-${id})"/>`;
const sand = (c1 = '#f6dfb4', c2 = '#c98a5a', c3 = '#b27346') =>
  `<rect y="${FLOOR - 12}" width="1600" height="140" fill="${c2}"/><rect y="${FLOOR + 62}" width="1600" height="80" fill="${c3}"/><path d="M0 ${FLOOR - 18} H1600 V${FLOOR} ${Array.from({ length: 32 }, (_, i) => `Q${1600 - i * 50 - 25} ${FLOOR + 10 + R(i) * 14} ${1550 - i * 50} ${FLOOR}`).join(' ')}Z" fill="${c1}"/>`;
const weed = (x, k = 1) =>
  `<g transform="translate(${x} ${FLOOR - 6}) scale(${k})" fill="#3c9a78"><path d="M0 0 C-20 -60 24 -90 0 -170 C40 -110 18 -60 22 0Z"/><path d="M34 0 C24 -40 64 -70 48 -120 C80 -70 56 -40 56 0Z" fill="#2f8267"/></g>`;
const pipes = (a, b) =>
  [150, 470, 1010, 1400]
    .map(
      (x, i) =>
        `<path d="M${x} -20 V${200 + i * 90} H${x + 330} V920" stroke="${i % 2 ? a : b}" stroke-width="${i % 2 ? 58 : 84}" fill="none" stroke-linejoin="round"/>`,
    )
    .join('');
const BG = {
  beach:
    sky('beach', '#7fd6da', '#bfe3cf', '#ffe3b8') +
    '<circle cx="1180" cy="230" r="86" fill="#fff4d6"/>' +
    hills(560, 90, '#eec39c', 3) +
    hills(650, 70, '#dfa27e', 8) +
    sand() +
    weed(300) +
    weed(1290, 0.8),
  bed:
    sky('bed', '#4fb7c4', '#8fd9d3') +
    hills(520, 120, '#3f9fb0', 2) +
    `<g transform="translate(0 -60)">${sand()}<rect y="900" width="1600" height="90" fill="#b27346"/></g>`,
  works:
    sky('works', '#6d4a92', '#b87bbd', '#e6b0b4') +
    [260, 560, 860, 1160]
      .map(
        (x) =>
          `<rect x="${x}" y="170" width="170" height="250" rx="85" fill="#ffd9b8" stroke="#8a5fa8" stroke-width="14"/><path d="M${x + 85} 170 V420 M${x} 300 H${x + 170}" stroke="#8a5fa8" stroke-width="14"/>`,
      )
      .join('') +
    sand('#fde4ee', '#b76d99', '#8f5387'),
  road:
    sky('road', '#3f8fc0', '#7cc9d8') +
    hills(560, 160, '#4a9fc4', 5) +
    hills(660, 90, '#3b86ad', 1) +
    sand('#dbe7ef', '#7d88a3', '#5f6a85') +
    Array.from({ length: 9 }, (_, i) => `<rect x="${i * 190 + 20}" y="826" width="100" height="16" rx="8" fill="#ffd45e"/>`).join(''),
  dark:
    sky('dark', '#1b2150', '#39468a') +
    hills(520, 130, '#262e68', 4) +
    hills(660, 70, '#1f2659', 9) +
    sand('#6f7fc0', '#2c3470', '#20275a'),
  pipes: sky('pipes', '#17443c', '#2f7466') + pipes('#276659', '#1f574d') + sand('#9fdac5', '#3f8a82', '#2c6c65'),
  deep:
    '<rect x="-900" y="-900" width="3400" height="1700" fill="#2b2f6b"/><rect x="-900" y="800" width="3400" height="1200" fill="#5d4a8a"/>' +
    sky('deep', '#2b2f6b', '#5d4f9c') +
    hills(560, 120, '#3b3a80', 6) +
    sand('#c9b6e6', '#7a63a8', '#5d4a8a'),
};
BG.night =
  sky('night', '#1d2a63', '#3d5ea8', '#7fa6d8') +
  Array.from(
    { length: 30 },
    (_, i) =>
      `<circle cx="${(R(i) * 1600).toFixed(0)}" cy="${(R(i + 50) * 560).toFixed(0)}" r="${(2 + R(i + 9) * 4).toFixed(1)}" fill="#fff" opacity=".8"/>`,
  ).join('') +
  hills(760, 60, '#ffffff', 3) +
  hills(830, 50, '#dbe6fb', 7);
const MOON = (x, y, r) =>
  `<g transform="translate(${x.toFixed(1)} ${y}) scale(${r / 100})"><circle r="100" fill="#fff3c4"/><circle cx="-38" cy="-46" r="15" fill="#f0dd9c"/><circle cx="52" cy="-34" r="10" fill="#f0dd9c"/><circle cx="60" cy="44" r="17" fill="#f0dd9c"/><circle cx="-26" cy="-2" r="11" fill="#fff"/><circle cx="26" cy="-2" r="11" fill="#fff"/><circle cx="-24" cy="0" r="6" fill="#2a1838"/><circle cx="28" cy="0" r="6" fill="#2a1838"/><path d="M-22 42 Q0 26 22 42" stroke="#2a1838" stroke-width="7" fill="none" stroke-linecap="round"/></g>`;
const PROP = {
  tap: [
    360,
    420,
    `<path d="M400 60 H170 Q120 60 120 110 V210" stroke="#fff6f0" stroke-width="116" fill="none"/><path d="M420 60 H170 Q120 60 120 110 V200" stroke="#c98a2e" stroke-width="96" fill="none"/><path d="M420 34 H170 Q96 34 92 110" stroke="#f0bd62" stroke-width="16" fill="none"/><rect x="54" y="188" width="132" height="42" rx="12" fill="#8a5a1e" stroke="#fff6f0" stroke-width="10"/>`,
  ],
  wheel: [
    150,
    150,
    '<circle cx="75" cy="75" r="56" fill="none" stroke="#fff6f0" stroke-width="34"/><circle cx="75" cy="75" r="56" fill="none" stroke="#e8483f" stroke-width="20"/><path d="M75 20 V130 M20 75 H130" stroke="#e8483f" stroke-width="18"/><circle cx="75" cy="75" r="17" fill="#a83030"/>',
  ],
  hole: [300, 90, '<ellipse cx="150" cy="45" rx="146" ry="42" fill="#8a5636"/><ellipse cx="150" cy="50" rx="122" ry="32" fill="#2a1838"/>'],
  hatch: [
    360,
    60,
    '<rect x="4" y="6" width="352" height="50" rx="12" fill="#8a5a3a" stroke="#fff6f0" stroke-width="8"/><path d="M100 10 V52 M180 10 V52 M260 10 V52" stroke="#6b4228" stroke-width="7"/><circle cx="310" cy="31" r="11" fill="#ffd45e"/>',
  ],
  mouth: [
    420,
    340,
    '<rect x="96" y="40" width="340" height="260" fill="#fff6f0"/><rect x="96" y="54" width="340" height="232" fill="#5fb0a5"/><rect x="96" y="232" width="340" height="54" fill="#3f8a82"/><rect x="110" y="78" width="320" height="22" rx="11" fill="#ffffff66"/><rect x="24" y="6" width="104" height="328" rx="30" fill="#fff6f0"/><rect x="36" y="18" width="80" height="304" rx="22" fill="#5fb0a5"/><ellipse cx="42" cy="170" rx="30" ry="132" fill="#17332f"/>',
  ],
  ball: [
    220,
    220,
    '<circle cx="110" cy="110" r="102" fill="#dff6fb" opacity=".35"/><circle cx="110" cy="110" r="102" fill="none" stroke="#fff" stroke-width="8" opacity=".85"/><path d="M48 80 Q62 46 96 38" stroke="#fff" stroke-width="11" fill="none" stroke-linecap="round"/>',
  ],
  drip: [40, 56, '<path d="M20 2 C34 26 38 34 38 40 A18 16 0 0 1 2 40 C2 34 6 26 20 2Z" fill="#ff8fc0"/>'],
};

// One frame of a scene. Whatever is not asked for again is put away.
class Frame {
  constructor(box) {
    this.box = box;
    this.svg = document.createElementNS(NS, 'svg');
    this.svg.setAttribute('viewBox', '0 0 1600 900');
    this.svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    this.svg.setAttribute('aria-hidden', 'true');
    this.all = this.g();
    this.svg.append(this.all);
    this.back = this.g();
    this.mid = this.g();
    this.front = this.g();
    this.all.append(this.back, this.mid, this.front);
    box.append(this.svg);
    this.clear();
  }
  g(html = '') {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = html;
    return g;
  }
  clear() {
    this.items = {};
    this.mid.replaceChildren();
    this.front.replaceChildren();
    this.done = new Set();
    this.read = new Set();
    this.heard = new Set();
    this.box.querySelectorAll('.fsay, .fbig').forEach((n) => n.remove());
    this.says = {};
    this.all.removeAttribute('transform');
    this.girl = null;
  }
  start(bg) {
    this.clear();
    this.back.innerHTML = BG[bg];
  }
  begin(t) {
    this.t = t;
    this.now = null;
    for (const k in this.items) this.items[k].used = false;
    for (const k in this.says) this.says[k].used = false;
  }
  end() {
    for (const k in this.items) {
      const o = this.items[k];
      if (o.used !== !o.off) {
        o.off = !o.used;
        o.g.style.display = o.used ? '' : 'none';
      }
    }
    for (const k in this.says) {
      const o = this.says[k];
      o.el.hidden = !o.used;
    }
  }
  make(kind) {
    let node, w, hh;
    if (kind === 'her') {
      this.girl = new Merfolk(playerLook(save.look, false));
      node = this.girl.svg;
      [, , w, hh] = node.getAttribute('viewBox').split(/[ ,]+/).map(Number);
    } else if (CREATURES.includes(kind)) {
      node = creature(kind);
      [, , w, hh] = node.getAttribute('viewBox').split(' ').map(Number);
    } else {
      const q = PROP[kind] || [PICS[kind][0], PICS[kind][1], PICS[kind][3]];
      [w, hh] = q;
      node = document.createElementNS(NS, 'svg');
      node.setAttribute('viewBox', `0 0 ${w} ${hh}`);
      node.innerHTML = q[2];
      node.setAttribute('overflow', 'visible');
    }
    node.setAttribute('width', w / hh);
    node.setAttribute('height', 1);
    node.setAttribute('x', -w / hh / 2);
    node.setAttribute('y', -1);
    return node;
  }
  // Somebody, standing with the middle of their feet at x, y, and this tall.
  at(id, x, y, tall, { flip = false, r = 0, sx = 1, sy = 1, a = 1, kind = id, front = false } = {}) {
    let o = this.items[id];
    if (!o) {
      o = this.items[id] = { g: this.g() };
      o.g.append(this.make(kind));
      (front ? this.front : this.mid).append(o.g);
    }
    o.used = true;
    Object.assign(o, { x, y, tall });
    o.g.setAttribute(
      'transform',
      `translate(${x.toFixed(1)} ${y.toFixed(1)}) ${r ? `rotate(${r.toFixed(1)} 0 ${(-tall / 2).toFixed(1)})` : ''} scale(${(tall * sx * (flip ? -1 : 1)).toFixed(2)} ${(tall * sy).toFixed(2)})`,
    );
    o.g.style.opacity = a < 1 ? a : '';
  }
  pool(top, c1 = '#5cc8d8', c2 = '#2f9cc0', id = 'pool') {
    let o = this.items[id];
    if (!o) {
      o = this.items[id] = {
        g: this.g('<path class="a" opacity=".2"/><path class="b" fill="none" stroke="#fff" stroke-width="7" opacity=".7"/>'),
      };
      this.front.append(o.g);
    }
    o.used = true;
    let q = this.items[id + 'b'];
    if (!q) {
      q = this.items[id + 'b'] = { g: this.g('<path opacity=".42"/>') };
      this.mid.prepend(q.g);
    }
    q.used = true;
    let d = '';
    for (let x = 0; x <= 1600; x += 40) d += `${x ? 'L' : 'M'}${x} ${(top + sin(x * 0.012 + this.t * 2.4) * 9).toFixed(1)}`;
    const [a, b] = o.g.children;
    a.setAttribute('d', `${d} V900 H0Z`);
    a.setAttribute('fill', top > 0 ? c1 : c2);
    q.g.firstChild.setAttribute('d', `${d} V900 H0Z`);
    q.g.firstChild.setAttribute('fill', top > 0 ? c1 : c2);
    b.setAttribute('d', d);
  }
  veil(k, c = '#07041a') {
    let o = this.items.veil;
    if (!o) {
      o = this.items.veil = { g: this.g(`<rect width="1600" height="900" fill="${c}"/>`) };
      this.front.append(o.g);
    }
    o.used = true;
    o.g.style.opacity = k;
  }
  draw(id, html, front) {
    let o = this.items[id];
    if (!o) {
      o = this.items[id] = { g: this.g() };
      (front ? this.front : this.mid).append(o.g);
    }
    o.used = true;
    if (o.html !== html) {
      o.html = html;
      o.g.innerHTML = html;
    }
  }
  once(at, f) {
    if (this.t >= at && !this.done.has(at)) {
      this.done.add(at);
      typeof f === 'string' ? play({ e: f, big: true, n: 1 }) : f();
    }
  }
  shake(at, len = 0.5, k = 14) {
    const q = 1 - (this.t - at) / len;
    this.svg.style.transform = q > 0 && q <= 1 ? `translate(${sin(this.t * 70) * k * q}px, ${sin(this.t * 91) * k * q}px)` : '';
  }
  // Somebody is talking, or there is something to read. It stays until she has read it.
  line(from, to, text, id) {
    if (this.t < from || this.t > to || this.read.has(text)) return;
    if (!this.now || to < this.now.to) this.now = { from, to, text };
    if (!this.heard.has(text)) {
      this.heard.add(text);
      speak(text, id);
    }
  }
  // Where a point in the picture is on the screen.
  spot(x, y) {
    const W = this.box.clientWidth,
      H = this.box.clientHeight,
      s = Math.max(W / 1600, H / 900);
    return [(W - 1600 * s) / 2 + x * s, (H - 900 * s) / 2 + y * s];
  }
  say(from, to, id, text, { up = 0 } = {}) {
    if (this.t < from || this.t > to) return;
    const o = this.items[id];
    if (!o) return;
    this.line(from, to, text, id);
    let q = this.says[text];
    if (!q) {
      const p = h('p', {}, text),
        i = h('i');
      q = this.says[text] = { el: h('div', { class: 'fsay', 'aria-live': 'polite' }, p, i), i };
      this.box.append(q.el);
    }
    q.used = true;
    q.el.hidden = false;
    const W = this.box.clientWidth,
      [x, y] = this.spot(o.x, o.y - o.tall - 12 - up),
      w = q.el.offsetWidth,
      hh = q.el.offsetHeight,
      l = clamp(x - w / 2, 10, Math.max(10, W - w - 10)),
      top = Math.max(W < 700 ? 8 : 14, y - hh - 20);
    q.el.style.transform = `translate(${l.toFixed(1)}px, ${top.toFixed(1)}px)`;
    q.i.style.left = `${clamp(x - l, 26, w - 26)}px`;
  }
  // A line of its own under the picture.
  cap(from, to, text) {
    if (this.t < from || this.t > to) return;
    this.line(from, to, text, 'n');
    let q = this.says['cap' + text];
    if (!q) {
      q = this.says['cap' + text] = { el: h('p', { class: 'fsay fcap', 'aria-live': 'polite' }, text) };
      this.box.append(q.el);
    }
    q.used = true;
    q.el.hidden = false;
  }
  big(from, to, text, x, y, r = -6) {
    if (this.t < from || this.t > to) return;
    let q = this.says[text + from];
    if (!q) {
      q = this.says[text + from] = { el: h('b', { class: 'fbig' }, text) };
      this.box.append(q.el);
    }
    q.used = true;
    q.el.hidden = false;
    const [a, b] = this.spot(x, y),
      k = 1 + 0.25 * Math.max(0, 1 - (this.t - from) * 6);
    q.el.style.transform = `translate(${a}px, ${b}px) translate(-50%, -50%) rotate(${r}deg) scale(${k})`;
  }
}

/* ---------- the scenes ---------- */
const bob = (t, k = 0, a = 9) => sin(t * 2 + k) * a,
  afloat = (top, up, k, t) => Math.min(FLOOR, top + up) + (top + up < FLOOR ? bob(t, k) : 0);
const biscuit = (f, t, x, y, o = {}) => {
  f.at('ball', x, y + 40, 190, { front: true });
  f.at('biscuit', x, y - 12, 84, { front: true, ...o });
};
const knock = (f, at, x, y) => {
  for (const [i, d] of [0, 0.34].entries()) {
    f.once(at + d, 'door');
    f.big(at + d, at + 1.25, 'KNOCK', x + (i ? 250 : -40), y - (i ? 0 : 70), i ? 7 : -9);
  }
};
const FILMS = {
  // Where the water went.
  '1-1': [
    {
      len: 5,
      bg: 'beach',
      draw(f, t) {
        f.at('otto', 950, 640 + bob(t, 1), 300);
        f.at('her', 590, 680 + bob(t), 340);
        f.at('kevin', 1220, 770, 150, { flip: false });
        f.at('biscuit', 280 + t * 46, 330 + bob(t, 2), 130);
        f.pool(150);
        f.say(0.5, 5, 'otto', 'High tide! It is the best time of the day.');
      },
    },
    {
      len: 7.4,
      bg: 'bed',
      draw(f, t) {
        const jig = [0.7, 1.04, 2.4, 2.74].reduce((s, a) => s + hop(t, a, 0.2, 26), 0),
          off = t > 5.8;
        knock(f, 0.7, 640, 430);
        knock(f, 2.4, 640, 430);
        f.at('hole', 800, 766, 100);
        if (!off) f.at('plug', 800, 744 + jig, 170);
        else {
          f.at('plug', 800 + (t - 5.8) * 160, 744 - (t - 5.8) * 1500 + (t - 5.8) ** 2 * 500, 170, { r: (t - 5.8) * 500 });
          f.draw(
            'swirl',
            [0, 1, 2]
              .map(
                (i) =>
                  `<ellipse cx="800" cy="${716 - i * 60}" rx="${120 + i * 74}" ry="${24 + i * 12}" fill="none" stroke="#fff" stroke-width="9" opacity=".7" stroke-dasharray="${150 + i * 60} ${90 + i * 20}" stroke-dashoffset="${(-t * 900).toFixed(0)}"/>`,
              )
              .join(''),
          );
        }
        f.at('kevin', go(t, 3, 0.9, 1750, 1110) + go(t, 5.8, 0.5, 0, 130), 744 + hop(t, 5.8, 0.6, 150), 230, {
          r: go(t, 5.8, 0.6, 0, 360),
        });
        f.pool(-60);
        f.say(3.7, 5.8, 'kevin', 'Hello? Is anybody in there?');
        f.once(5.8, 'pop');
        f.once(5.82, 'slurp');
        f.big(5.8, 7.4, 'POP!', 520, 330);
        f.shake(5.8, 0.7);
      },
    },
    {
      len: 4.8,
      bg: 'beach',
      draw(f, t) {
        const top = go(t, 0.3, 2.9, 150, 900),
          G = (k, up, x, tall, o = {}) => {
            const y = afloat(top, up, k.length, t);
            f.at(k, x, y, tall, { ...o, sy: y >= FLOOR ? 1 - 0.18 * Math.max(0, sin(clamp((t - 2.2) * 3) * Math.PI)) : 1 });
          };
        G('otto', 490, 950, 300);
        G('her', 530, 590, 340);
        G('kevin', 620, 1220, 150);
        G('biscuit', 180, 420, 130);
        if (top < 890) f.pool(top);
        f.girl?.setMood('oh');
        f.once(0.3, 'slurp');
        f.once(1.3, 'slurp');
        f.once(2.3, 'thud');
        f.once(2.9, 'flop');
        f.shake(2.3, 0.5, 10);
      },
    },
    {
      len: 8.6,
      bg: 'beach',
      draw(f, t) {
        f.at('otto', 950, FLOOR, 300, { flip: t > 2.9 });
        f.at('her', 590, FLOOR, 340);
        f.at('kevin', 1220, FLOOR, 150);
        biscuit(f, t, 420, 400 + bob(t));
        f.girl?.setMood(t > 6 ? 'happy' : 'oh');
        f.say(0.4, 2.6, 'kevin', 'It was NOT me.');
        f.say(2.9, 5.7, 'otto', 'The whole sea has gone down the drain!');
        f.say(6, 8.6, 'ball', 'Good thing I brought some with me.');
        f.once(6, 'pop');
      },
    },
    {
      len: 6.1,
      bg: 'beach',
      draw(f, t) {
        const x = 640 + go(t, 3.8, 1.7, 0, 1100);
        f.at('otto', 760, FLOOR, 300);
        f.at('kevin', 470, FLOOR, 150, { flip: true });
        f.at('her', x + 300, FLOOR + hop(t, 3.8, 0.6, 130), 340);
        biscuit(f, t, x + 500, 420 + bob(t));
        f.girl?.setMood('happy');
        f.say(0.3, 3.4, 'otto', 'Could you fetch it back for us, please?');
        f.once(3.8, 'jump');
        f.say(3.6, 6.1, 'her', 'On my way!');
      },
    },
  ],
  // Who left the tap on.
  '2-1': [
    {
      len: 6.8,
      bg: 'works',
      draw(f, t) {
        const s = t > 4.4 && t < 5.7 ? sin(t * 60) * 5 : 0;
        f.at('tap', 1130 + s, 420, 420);
        f.at('wheel', 1096 + s, 110, 130, { r: go(t, 5.2, 1.4, 0, 500) });
        f.at('jars', 1210, FLOOR, 190);
        f.at('fizzwick', 640 - go(t, 3, 1.3, 0, 900), FLOOR + (t > 3 && t < 4.4 ? hop(t % 0.4, 0, 0.4, 24) : 0), 320, { flip: t > 2.8 });
        f.say(0.4, 2.9, 'fizzwick', 'Lunch time! Nobody make any jelly, please.');
        knock(f, 4.4, 640, 480);
        f.once(5.2, 'creak');
        if (t > 6) f.at('drip', 1010, 440 + (t - 6) ** 2 * 1500, 60);
      },
    },
    {
      len: 8.8,
      bg: 'works',
      draw(f, t) {
        const top = go(t, 0.6, 6.6, 900, 430),
          k = go(t, 0.8, 6.4, 70, 560);
        f.draw('stream', `<rect x="${975 + sin(t * 20) * 3}" y="400" width="70" height="520" rx="30" fill="#ff8fc0"/>`);
        f.at('tap', 1130, 420, 420);
        f.at('wheel', 1096, 110, 130);
        for (let i = 0; i < 5; i++) {
          const x = [450, 560, 1180, 1090, 380][i];
          if (t > 1.4 + i * 0.8) f.at('blob' + i, x, top + 40 + bob(t * 1.6, i * 2, 16), 90, { kind: 'blob' });
        }
        f.at('gary', 740, Math.min(860, top + k * 0.55), k, { sx: 1 + sin(t * 5) * 0.03, sy: 1 - sin(t * 5) * 0.03 });
        f.at(t < 5.8 ? 'garyhappy' : 'garyface', 740, Math.min(860, top + k * 0.55) - k * 0.36, k * 0.42, {});
        f.pool(top, '#ff8fc0');
        f.big(0.5, 2.6, 'DAY ONE', 560, 160, -4);
        f.big(2.8, 5, 'DAY FOUR', 560, 160, 3);
        f.big(5.2, 6.7, 'DAY NINE', 560, 160, -5);
        f.once(0.6, 'slurp');
        f.once(2.8, 'boing');
        f.once(5.2, 'boing');
        f.once(6.8, 'grumble');
        f.say(6.8, 8.8, 'gary', 'I am SO much jelly.');
      },
    },
  ],
  // The rest of the sea is in a hurry.
  '3-1': [
    {
      len: 7,
      bg: 'road',
      draw(f, t) {
        for (let i = 0; i < 7; i++) {
          const v = 620 + R(i) * 380,
            x = ((t * v + R(i + 9) * 2600) % 2600) - 400;
          f.at('q' + i, x, 330 + i * 72, 100, { kind: i % 2 ? 'dart' : 'cab', r: sin(t * 9 + i) * 2 });
        }
        f.draw(
          'lines',
          Array.from({ length: 9 }, (_, i) => {
            const x = ((t * 1500 + i * 377) % 2300) - 400;
            return `<path d="M${x.toFixed(0)} ${230 + i * 62} h220" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".45"/>`;
          }).join(''),
        );
        f.at('otto', 690, FLOOR, 330, { front: true, r: 4 + sin(t * 8) * 2 });
        f.pool(90);
        f.say(0.5, 6.8, 'otto', 'This is all the water that is left. It is rushing to the drain, and so is everybody else!');
        f.once(1.2, 'honk');
        f.once(3.6, 'honk');
      },
    },
    {
      len: 6,
      bg: 'road',
      draw(f, t) {
        const x = go(t, 0.4, 3.2, -300, 3400);
        f.at('her', 700, FLOOR, 340, { r: t > 1.2 && t < 3.3 ? 7 : 0 });
        biscuit(f, t, 900, 420 + bob(t));
        for (let i = 0; i < 6; i++) f.at('car' + i, x - 330 - i * 306, 800, 230, { kind: i === 5 ? 'eeltail' : 'eelcar', front: true });
        f.at('eelhead', x, 806, 250, { front: true });
        f.pool(90);
        f.big(0.7, 1.7, 'LATE!', 520, 260);
        f.big(1.5, 2.5, 'LATE!', 840, 220, 5);
        f.big(2.3, 3.3, 'LATE!', 1090, 270);
        f.once(0.4, 'whistle');
        f.once(0.8, 'dash');
        f.shake(0.9, 2.2, 7);
        f.girl?.setMood(t < 3.6 ? 'oh' : 'happy');
        f.say(3.9, 6, 'her', 'Follow that train!');
      },
    },
  ],
  // Who ate the lights.
  '4-1': [
    {
      len: 9.6,
      bg: 'dark',
      draw(f, t) {
        const L = [1180, 990, 800, 610, 420],
          eaten = L.map((_, i) => t > 1.9 + i * 0.95),
          n = eaten.filter(Boolean).length,
          x = t < 1.9 ? go(t, 0.5, 1.4, 1900, 1330) : 1330 - go(t, 1.9, 4.2, 0, 760),
          bite = L.some((_, i) => Math.abs(t - 1.9 - i * 0.95) < 0.2);
        L.forEach((q, i) => {
          if (!eaten[i]) f.draw('glow' + i, `<circle cx="${q}" cy="640" r="${150 + sin(t * 3 + i) * 8}" fill="#ffe28a" opacity=".28"/>`);
          f.at('l' + i, q, FLOOR, 220, { kind: 'lamp1', a: eaten[i] ? 0 : 1 });
          if (eaten[i]) f.at('o' + i, q, FLOOR, 220, { kind: 'lamp0' });
          f.once(1.9 + i * 0.95, 'gulp');
        });
        f.at('bern', x, 730 + bob(t), 400);
        f.veil([0, 0.12, 0.24, 0.38, 0.55, 0.93][n]);
        f.at(bite ? 'bernbite' : 'bernface', x - 44, 690 + bob(t), 200, { front: true });
        f.say(7, 9.6, 'bernface', 'Why is it so DARK in here?', { up: 20 });
      },
    },
  ],
  // Only looking.
  '5-1': [
    {
      len: 9,
      bg: 'pipes',
      draw(f, t) {
        const pull = (at, x0, y0) => {
            const k = clamp((t - at) / 0.75) ** 2.2;
            return { x: x0 + (1040 - x0) * k, y: y0 + (660 - y0) * k, k };
          },
          K1 = pull(3, 780, FLOOR),
          H1 = pull(7.4, 520, FLOOR),
          B1 = pull(7.7, 690, 330);
        f.at('mouth', 1200, 800, 420);
        if (K1.k < 1) f.at('kevin', K1.x, K1.y, 190 * (1 - K1.k * 0.8), { flip: true, sx: 1 + K1.k, r: K1.k * 40 });
        if (H1.k < 1) f.at('her', H1.x, H1.y, 340 * (1 - H1.k * 0.8), { r: H1.k * 70, sx: 1 + K1.k * 0 });
        if (B1.k < 1) biscuit(f, t, B1.x, B1.y + bob(t) * (1 - B1.k));
        f.girl?.setMood(t > 3 ? 'oh' : 'smile');
        if ((t > 2.7 && t < 3.9) || t > 7.1)
          f.draw(
            'suck',
            Array.from({ length: 6 }, (_, i) => {
              const q = (t * 2.2 + i / 6) % 1;
              return `<path d="M${(560 + q * 420).toFixed(0)} ${(420 + i * 62 + (600 - 420 - i * 62) * q).toFixed(0)} h${(90 * (1 - q * 0.5)).toFixed(0)}" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".6"/>`;
            }).join(''),
          );
        f.say(0.4, 2.8, 'kevin', 'I am only LOOKING at it.');
        f.once(3, 'slurp');
        f.say(4.6, 7, 'ball', 'He looked at it too hard.');
        f.once(7.4, 'slurp');
      },
    },
  ],
  // The door in the floor.
  '6-1': [
    {
      len: 9.4,
      bg: 'deep',
      draw(f, t) {
        const jig = [0.6, 0.94, 5, 5.34].reduce((s, a) => s + hop(t, a, 0.2, 22), 0),
          open = go(t, 6.4, 0.5),
          fall = go(t, 7, 1.5);
        knock(f, 0.6, 700, 420);
        knock(f, 5, 700, 420);
        f.at('hole', 870, 830, 120);
        if (open) f.draw('light', `<path d="M750 790 L560 0 H1180 L990 790Z" fill="#bfeaf8" opacity="${(open * 0.7).toFixed(2)}"/>`);
        f.at('hatch', 870 + open * 190, 800 + jig, 70, { r: open * -115 });
        f.at('her', 640 + fall * 230, FLOOR + hop(t, 7, 1.5, 190) + fall * 260, 330, { r: fall * 180 });
        biscuit(f, t, 1100 - fall * 230, 420 + bob(t) + fall * 500);
        f.girl?.setMood(t > 6.4 ? 'oh' : 'smile');
        f.say(2.1, 4.7, 'ball', 'There is somebody under the floor.');
        f.say(5.7, 7, 'her', 'Come in!');
        f.once(6.4, 'opened');
        f.once(7.1, 'float');
        const a = go(t, 7.2, 1.9, 0, 180);
        f.all.setAttribute(
          'transform',
          a
            ? `translate(800 450) rotate(${a.toFixed(1)}) scale(${(1 + 0.25 * sin((a / 180) * Math.PI)).toFixed(3)}) translate(-800 -450)`
            : '',
        );
      },
    },
    {
      len: 5.4,
      bg: 'deep',
      draw(f, t) {
        f.all.setAttribute('transform', 'rotate(180 800 450)');
        f.pool(-60, '#4a9fdc', '#4a9fdc');
        f.at('her', 660, 640 + bob(t), 340, { r: go(t, 0.3, 1, 0, 180) });
        f.at('ball', 960, 560 + bob(t, 2), 190, { front: true });
        f.at('biscuit', 960, 510 + bob(t, 2), 84, { front: true, r: go(t, 0.6, 1, 0, 180) });
        f.once(0.1, 'splash');
        f.girl?.setMood('happy');
        f.big(1.2, 5.4, 'So THIS is where it went!', 800, 210, -3);
      },
    },
  ],
  // The tide comes in.
  end: [
    {
      len: 5.4,
      bg: 'beach',
      draw(f, t) {
        f.at('otto', 900, FLOOR, 300);
        f.at('kevin', 1200, FLOOR, 150);
        f.at('norman', 560, FLOOR, 170);
        f.shake(2.6, 3, 6);
        f.once(2.6, 'opened');
        f.say(0.4, 2.7, 'kevin', 'I am not touching ANYTHING.');
        f.say(3, 5.4, 'otto', 'Can you hear that?');
      },
    },
    {
      len: 8.4,
      bg: 'beach',
      draw(f, t) {
        const top = go(t, 0.3, 3, 900, 150),
          U = (k, up, x, tall, kind = k) =>
            f.at(k, x, afloat(top, up, x, t), tall, { kind, r: top + up < FLOOR ? sin(t * 1.7 + x) * 5 : 0 });
        U('otto', 470, 1030, 300);
        U('kevin', 330, 1210, 150);
        U('norman', 250, 470, 170);
        if (t > 3) {
          f.at('her', 740, 1150 - go(t, 3, 1, 0, 500) + bob(t), 340);
          f.girl.setMood('happy');
          f.at('biscuit', 540 + go(t, 3.3, 2, -500, 60), 640 + bob(t, 3), 130);
        }
        f.pool(top);
        f.once(0.3, 'splash');
        f.once(1.2, 'splash');
        f.once(3, 'won');
        f.say(1.9, 3.6, 'norman', 'Up?');
        f.say(4.2, 8.4, 'otto', 'HIGH TIDE! It is the best time of the day!');
      },
    },
  ],
  // The second story: it has been high tide for three days. Kevin has nothing to say about it.
  '7-1': [
    {
      len: 13.6,
      bg: 'beach',
      draw(f, t) {
        const top = 190,
          U = (k, up, x, tall) => f.at(k, x, afloat(top, up, x, t), tall, { r: sin(t * 1.5 + x) * 4 });
        f.draw('line', `<path d="M1262 ${(428 + sin(t * 2) * 6).toFixed(0)} L1330 -20" stroke="#fff" stroke-width="4"/>`);
        U('otto', 470, 420, 300);
        U('norman', 250, 760, 170);
        U('kevin', 330, 1210, 150);
        f.pool(top);
        f.once(0.2, 'splash');
        f.say(0.4, 3.6, 'otto', 'High tide! It is the best time of the day!');
        f.say(3.8, 6.8, 'norman', 'It has been that time for three days.');
        f.say(7, 9.8, 'otto', 'My house is wet. On the INSIDE.');
        f.say(10, 13.6, 'kevin', 'I am not doing anything. I am just sitting here.');
      },
    },
    {
      len: 13.2,
      bg: 'night',
      draw(f, t) {
        const jig = sin(t * 5) * 5;
        f.draw('moon', MOON(1130 + jig, 250, 130));
        f.draw('line', `<path d="M${1090 + jig} 380 L1010 920" stroke="#fff" stroke-width="4"/>`, true);
        f.at('her', 560, 700 + bob(t), 340);
        biscuit(f, t, 820, 560 + bob(t, 3));
        f.girl?.setMood(t > 6 ? 'oh' : 'smile');
        f.say(0.5, 5, 'her', 'The moon pulls the sea in and out. But it is not moving at all.');
        f.say(5.2, 7, 'ball', 'What is that line?');
        f.say(7.2, 9.9, 'her', 'Kevin? Is there a line on the moon?');
        f.say(10.1, 13.2, 'ball', 'He says "What line?" He said it very fast.');
      },
    },
    {
      len: 6.6,
      bg: 'beach',
      draw(f, t) {
        const up = go(t, 2.6, 3.6, 0, 1100);
        f.at('norman', 640, 700 - up + bob(t), 180);
        f.at('her', 860, 740 - up + bob(t, 2), 330);
        biscuit(f, t, 1100, 560 - up + bob(t, 3));
        f.pool(190 + up * 0.9);
        f.say(0.4, 1.5, 'norman', 'Up?');
        f.say(1.7, 2.8, 'her', 'Up.');
        f.once(2.6, 'float');
        f.once(2.7, 'splash');
      },
    },
  ],
  '8-1': [
    {
      len: 10.6,
      bg: 'night',
      draw(f, t) {
        f.draw('moon', MOON(1180 + sin(t * 5) * 4, 200, 110));
        f.draw('line', '<path d="M1140 310 L1040 920" stroke="#fff" stroke-width="4"/>', true);
        f.draw(
          'stars',
          [0, 1, 2, 3, 4]
            .map(
              (i) =>
                `<path transform="translate(${260 + i * 130} ${330 + (i % 2) * 90}) scale(${1.3 + 0.1 * sin(t * 3 + i)})" d="M0 -26 L8 -8 L27 -7 L12 5 L18 24 L0 14 L-18 24 L-12 5 L-27 -7 L-8 -8Z" fill="${i < 2 ? '#ffd45e' : '#6f78c8'}"/>`,
            )
            .join(''),
        );
        f.at('glimmer', 420, FLOOR, 210);
        f.at('her', 860, 730 + bob(t), 320, { flip: true });
        biscuit(f, t, 1100, 560 + bob(t, 3));
        f.say(0.4, 4.6, 'glimmer', 'We hang up the stars, and when the moon goes down, we go home.');
        f.say(4.8, 7.8, 'glimmer', 'It has not gone down for three days!');
        f.say(8, 10.6, 'her', 'We are working on it.');
      },
    },
  ],
  '9-1': [
    {
      len: 10.4,
      bg: 'night',
      draw(f, t) {
        const y = go(t, 0.2, 9, 0, 160);
        f.draw('moon', MOON(1010 + sin(t * 9) * 5, 120 + y, 210 + y * 0.8));
        f.draw('line', `<path d="M960 ${330 + y * 1.9} L760 920" stroke="#fff" stroke-width="6"/>`, true);
        f.at('her', 420, 700 + bob(t), 320);
        biscuit(f, t, 640, 520 + bob(t, 3));
        f.girl?.setMood(t > 5 ? 'oh' : 'smile');
        f.once(4.4, 'grumble');
        f.shake(4.4, 0.8, 8);
        f.say(0.5, 4, 'ball', 'It goes three times around the moon. And there is a knot.');
        f.say(5.2, 7.4, 'her', 'And somebody is pulling on it!');
        f.say(7.6, 10.4, 'ball', 'Who would want to pull the MOON?');
      },
    },
  ],
  // Whoever is on the other end.
  end2: [
    {
      len: 15,
      bg: 'beach',
      draw(f, t) {
        const top = 190,
          U = (k, up, x, tall) => f.at(k, x, afloat(top, up, x, t), tall, { r: sin(t * 1.5 + x) * 4 });
        f.draw('line', `<path d="M1002 ${(420 + sin(t * 2) * 6).toFixed(0)} L1090 -20" stroke="#fff" stroke-width="5"/>`);
        U('otto', 470, 340, 300);
        U('norman', 250, 640, 170);
        U('kevin', 330, 950, 150);
        f.at('her', 1260, 700 + bob(t), 330, { flip: true });
        f.pool(top);
        f.say(0.4, 3.4, 'kevin', 'I caught something big. On the very first day.');
        f.say(3.6, 7.8, 'kevin', 'It was the moon. I thought that everybody would be cross with me.');
        f.say(8, 9.9, 'otto', 'So it WAS you!');
        f.say(10.1, 11.7, 'kevin', 'It was me.');
        f.say(11.9, 15, 'her', 'Thank you for telling us. Now let go.');
      },
    },
    {
      len: 5.6,
      bg: 'night',
      draw(f, t) {
        const up = go(t, 1, 4, 0, 460);
        f.draw('moon', MOON(560 + up * 1.4, 430 - up * 0.5, 150).replace('M-22 42 Q0 26 22 42', 'M-26 30 Q0 56 26 30'));
        f.draw(
          'line',
          `<path d="M${540 - go(t, 1, 1.4, 0, 200)} ${560 + go(t, 1, 1.6, 0, 700)} q-30 90 20 180 t-40 220" stroke="#fff" stroke-width="5" fill="none"/>`,
        );
        f.once(0.9, 'zip');
        f.once(1.6, 'won');
        f.big(1.6, 5.4, 'Off it goes!', 980, 640, -4);
      },
    },
    {
      len: 9.4,
      bg: 'beach',
      draw(f, t) {
        const top = go(t, 0.3, 3.4, 190, 900),
          U = (k, up, x, tall) => f.at(k, x, afloat(top, up, x, t), tall, { r: top + up < FLOOR ? sin(t * 1.7 + x) * 5 : 0 });
        U('otto', 470, 480, 300);
        U('norman', 250, 800, 170);
        U('kevin', 330, 1150, 150);
        f.pool(top);
        f.once(0.3, 'splash');
        f.once(1.4, 'splash');
        f.say(2.6, 4, 'norman', 'Down.');
        f.say(4.6, 8.4, 'otto', 'LOW TIDE! It is the best time of the day!');
      },
    },
  ],
};
export const films = Object.keys(FILMS),
  scenes = FILMS,
  backdrops = BG,
  props = PROP;

// Shows some of them, one after another, and says when it is over.
export function film(ov, ids, over) {
  const shots = ids.flatMap((id) => FILMS[id] || []);
  let i = -1,
    t = 0,
    last = 0,
    f = null,
    live = true,
    held = 0,
    rush = false;
  if (!shots.length) return over();
  const box = h('div', { class: 'reel' }),
    next = () => {
      if (!live) return;
      if (++i >= shots.length) return stop();
      t = held = 0;
      rush = false;
      f.start(shots[i].bg);
    },
    stop = () => {
      if (!live) return;
      live = false;
      removeEventListener('keydown', keys, true);
      over();
    };
  const skip = h('button', {
    type: 'button',
    class: 'fskip',
    'aria-label': 'Skip',
    html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4 L12 12 L3 20Z M12 4 L21 12 L12 20Z" fill="currentColor"/></svg>',
    onclick: (e) => {
      e.stopPropagation();
      stop();
    },
  });
  // Nothing goes on by itself while there is something to read. A tap is for the next line, and it hurries along what comes in between.
  const more = h('i', { class: 'fmore', 'aria-hidden': 'true' }),
    tap = () => {
      if (!live) return;
      const n = f.now;
      if (n && t - n.from > 0.25) {
        f.read.add(n.text);
        f.now = null;
        t = Math.max(t, Math.min(n.to, shots[i].len));
        held = 0;
      } else rush = true;
    };
  const keys = (e) => {
    if (!['Space', 'Enter', 'Escape', 'ArrowRight'].includes(e.code)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (e.repeat) return;
    if (e.code === 'Escape' || document.activeElement === skip) stop();
    else tap();
  };
  ov.className = 'film';
  ov.replaceChildren(box, more, skip);
  ov.hidden = false;
  more.hidden = true;
  box.onclick = tap;
  addEventListener('keydown', keys, true);
  f = new Frame(box);
  next();
  const tick = (now) => {
    if (!live) return;
    requestAnimationFrame(tick);
    if (now - last < 12) return;
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    const n = f.now,
      stop1 = n && Math.min(n.to, shots[i].len) - 0.05;
    if (n) rush = false;
    if (n && t + dt >= stop1 && !film.speed) {
      t = stop1;
      held += dt;
    } else {
      held = 0;
      t += dt * (film.speed || (rush ? 5 : 1));
    }
    if (more.hidden !== !held) more.hidden = !held;
    if (t >= shots[i].len) {
      next();
      if (!live) return;
    }
    const u = held ? Math.max(n.from + 0.3, t - 0.3 * (1 - Math.cos(held * 2))) : t;
    f.svg.style.transform = '';
    f.begin(u);
    shots[i].draw(f, u);
    f.girl?.update(now / 1000);
    f.end();
  };
  requestAnimationFrame(tick);
  film.jump = (n, at) => {
    i = n - 1;
    next();
    t = at;
    f.now = null;
  };
  return () => {
    live = false;
    removeEventListener('keydown', keys, true);
  };
}
