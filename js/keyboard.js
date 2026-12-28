// The on-screen keyboard and hands. Fingers really travel from the home row to the key.
import { fingerOf, needsShift } from './lessons.js';
const U = 48,
  K = 43;
export const FCOL = ['#ff7d9c', '#ffab3d', '#53c06f', '#3fb0ea', '#9a7bf0', '#53c06f', '#ffab3d', '#ff7d9c', '#b79aa8'];
const KEYS = [];
const row = (y, x, s) => [...s].forEach((c, i) => KEYS.push({ c, x: x + i * U, y, w: K }));
KEYS.push({ c: 'Tab', x: 0, y: 0, w: U * 1.5 - 5, t: 'tab' });
row(0, U * 1.5, 'qwertyuiop[]');
KEYS.push({ c: '\\', x: U * 13.5, y: 0, w: U * 1.5 - 5 });
KEYS.push({ c: 'Caps', x: 0, y: U, w: U * 1.75 - 5, t: 'caps' });
row(U, U * 1.75, "asdfghjkl;'");
KEYS.push({ c: 'Enter', x: U * 12.75, y: U, w: U * 2.25 - 5, t: 'enter' });
KEYS.push({ c: 'ShiftL', x: 0, y: U * 2, w: U * 2.25 - 5, t: 'shift' });
row(U * 2, U * 2.25, 'zxcvbnm,./');
KEYS.push({ c: 'ShiftR', x: U * 12.25, y: U * 2, w: U * 2.75 - 5, t: 'shift' });
KEYS.push({ c: ' ', x: U * 3.75, y: U * 3, w: U * 6.25 - 5, t: 'space' });
const at = Object.fromEntries(KEYS.map((k) => [k.c, k]));
const mid = (c) => {
  const k = at[c];
  return [k.x + k.w / 2, k.y + K - 9];
};
const HOME = ['a', 's', 'd', 'f', 'j', 'k', 'l', ';'].map(mid);
const base = (c) => (c === '?' ? '/' : c.length === 1 ? c.toLowerCase() : c);

export class Keyboard {
  constructor(host, onTouchKey) {
    this.host = host;
    this.touchShift = false;
    const key = (k) => {
      const f = k.c === 'ShiftL' ? 0 : k.c === 'ShiftR' ? 7 : fingerOf(k.c);
      const plain = k.t && k.t !== 'space' && k.t !== 'shift';
      const lab = k.t === 'space' ? '' : k.t || (k.c.length === 1 && /[a-z]/.test(k.c) ? k.c.toUpperCase() : k.c === '/' ? '?' : k.c);
      return `<g class="key ${plain ? 'plain' : ''} ${k.t || ''}" data-c="${k.c === '"' ? '&quot;' : k.c}" style="--fc:${FCOL[f] || '#c9bfd6'}"><rect class="side" x="${k.x}" y="${k.y + 4}" width="${k.w}" height="${K}" rx="9"/><g class="cap"><rect class="face" x="${k.x}" y="${k.y}" width="${k.w}" height="${K}" rx="9"/><text x="${k.x + k.w / 2}" y="${k.y + (k.t ? 26 : 21)}" class="${k.t ? 'small' : ''}">${lab}</text>${'fj'.includes(k.c) ? `<rect class="bump" x="${k.x + 14}" y="${k.y + 24}" width="15" height="3" rx="1.5"/>` : ''}</g></g>`;
    };
    host.innerHTML = `<svg viewBox="-34 -6 788 236" class="kb" aria-hidden="true"><g class="keys">${KEYS.map(key).join('')}</g><g class="hands"><g class="hand"><path class="skin" data-hand="0"/></g><g class="hand"><path class="skin" data-hand="1"/></g>${FCOL.map((c, i) => `<circle class="tip" data-f="${i}" r="7" fill="${c}"/>`).join('')}<circle class="tip" data-f="9" r="7" fill="${FCOL[8]}"/></g></svg>`;
    this.svg = host.firstChild;
    const little = matchMedia('(pointer: coarse) and (max-width: 600px), (pointer: coarse) and (max-height: 500px)'),
      fit = () => {
        this.svg.classList.toggle('little', little.matches);
        this.svg.setAttribute('preserveAspectRatio', little.matches ? 'none' : 'xMidYMid meet');
        this.svg.setAttribute('viewBox', little.matches ? '50 -4 582 198' : '-34 -6 788 236');
      };
    fit();
    little.addEventListener?.('change', fit);
    this.keys = {};
    this.tips = [];
    this.svg.querySelectorAll('.key').forEach((g) => {
      this.keys[g.dataset.c] = g;
    });
    this.svg.querySelectorAll('.tip').forEach((t) => (this.tips[+t.dataset.f] = t));
    this.skin = [...this.svg.querySelectorAll('.skin')];
    this.cur = this.rest().map((p) => p.slice());
    this.goal = this.rest();
    this.svg.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      const g = e.target.closest('.key');
      if (!g) return;
      e.preventDefault();
      let c = g.dataset.c;
      if (c.startsWith('Shift')) {
        this.touchShift = !this.touchShift;
        g.classList.toggle('held', this.touchShift);
        return;
      }
      if (this.touchShift && c.length === 1) {
        c = c === '/' ? '?' : c.toUpperCase();
        this.touchShift = false;
        this.svg.querySelectorAll('.held').forEach((n) => n.classList.remove('held'));
      }
      onTouchKey(c);
    });
    this.drawHands();
  }
  rest() {
    return [...HOME.map((p) => p.slice()), [U * 6.2, U * 3 + 20], [U * 7.6, U * 3 + 20]];
  }

  // learned: Set of keys to show in colour.
  setLearned(set) {
    for (const [c, g] of Object.entries(this.keys)) {
      const on = c === ' ' || set.has(c) || (c.startsWith('Shift') && set.has('Shift')) || (c === '/' && set.has('?'));
      g.classList.toggle('known', on);
    }
  }
  heat(fn) {
    for (const [c, g] of Object.entries(this.keys)) {
      const v = c.length === 1 ? fn(c) : null;
      g.classList.toggle('known', v !== null);
      if (v !== null) g.querySelector('.face').style.fill = v;
    }
  }

  clear() {
    this.svg.querySelectorAll('.want').forEach((n) => n.classList.remove('want'));
    this.tips.forEach((t) => t.classList.remove('on'));
    this.goal = this.rest();
  }
  // Show the way to one key.
  target(ch) {
    this.clear();
    const b = base(ch),
      k = this.keys[b];
    if (!k) return null;
    k.classList.add('want');
    let f = fingerOf(ch);
    if (b === ' ') f = 9;
    if (f === undefined) return null;
    this.goal[f] = mid(b);
    if (b === ' ') this.goal[9] = [U * 7.6, U * 3 + 14];
    this.tips[f].classList.add('on');
    if (needsShift(ch)) {
      const right = f <= 3,
        s = right ? 'ShiftR' : 'ShiftL',
        sf = right ? 7 : 0;
      this.keys[s].classList.add('want');
      const p = mid(s);
      this.goal[sf] = right ? [at.ShiftR.x + 30, p[1]] : [at.ShiftL.x + at.ShiftL.w - 30, p[1]];
      this.tips[sf].classList.add('on');
    }
    return f;
  }
  hint(chars) {
    this.clear();
    chars.forEach((c) => this.keys[base(c)]?.classList.add('want'));
  }
  press(ch, ok) {
    const g = this.keys[base(ch)];
    if (!g) return;
    const c = ok ? 'hit' : 'miss';
    g.classList.remove('hit', 'miss');
    void g.getBoundingClientRect();
    g.classList.add(c);
    setTimeout(() => g.classList.remove(c), 220);
  }

  tick() {
    let moved = false;
    this.cur.forEach((p, i) => {
      for (const a of [0, 1]) {
        const d = this.goal[i][a] - p[a];
        if (Math.abs(d) > 0.3) {
          p[a] += d * 0.28;
          moved = true;
        }
      }
    });
    if (moved) this.drawHands();
  }
  drawHands() {
    const hand = (tips, thumb, px, dir) => {
      const fingers = tips
        .map((t, i) => {
          const kx = px + dir * (i - 1.5) * 25,
            ky = 200 + Math.abs(i - 1.4) * 5;
          const mx = (t[0] + kx) / 2 + dir * (i - 1.5) * 4,
            my = (t[1] + ky) / 2 - 6;
          return `M${kx.toFixed(1)} ${ky.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${t[0].toFixed(1)} ${t[1].toFixed(1)}`;
        })
        .join('');
      const tb = `M${px + dir * 20} 228 Q${px + dir * 62} 222 ${thumb[0].toFixed(1)} ${thumb[1].toFixed(1)}`;
      return `${fingers}${tb}M${px - 34} 220L${px + 34} 220M${px - 30} 240L${px + 30} 240`;
    };
    const c = this.cur;
    this.skin[0].setAttribute('d', hand(c.slice(0, 4), c[8], 190, 1));
    this.skin[1].setAttribute('d', hand([c[7], c[6], c[5], c[4]], c[9], 486, -1));
    this.tips.forEach((t, i) => {
      t.setAttribute('cx', c[i][0].toFixed(1));
      t.setAttribute('cy', c[i][1].toFixed(1));
    });
  }
}
