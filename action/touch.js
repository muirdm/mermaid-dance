// Thumbs. A stick on the left, and three buttons on the right. They go away as soon as somebody uses a keyboard or a controller.
import { h } from '../js/ui.js';
export const on = { l: 0, r: 0, u: 0, d: 0, jump: 0, spin: 0, shot: 0 };
const PIC = {
  // a mermaid leaping up, with an arrow under her; a tail fin, swishing; and a bubble
  jump: '<g fill="currentColor"><circle cx="21" cy="6.500" r="4.300"/><path d="M17.500 4C12.500 5 12 10 13.500 14.500C15 13.500 16.500 12.500 17.500 10.500Z"/><path d="M18.500 10.500C17 13 17.500 15.500 16 18.500C14.500 21.500 11.500 22.300 9.500 20.500C8.500 23 9 25 10.500 26.500C8.500 27 7.500 28.500 7.500 30.500C10.500 30.800 13 29.500 14.500 27C19 24.500 22.500 20 23.800 14C24.200 12 23.500 10.800 22 10.500Z"/><path d="M23 12.500L30.500 4.500" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"/></g><path d="M27 37V23.500M21.500 28.500L27 23L32.500 28.500" fill="none" stroke="currentColor" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/>',
  spin: '<path d="M4 33C11 35 18 31 21 23.500L25.500 26C22 35.500 12 40 4 33Z" fill="currentColor"/><path d="M21.500 25.500C18.500 17 21 8.500 28 3.500C30 9.500 29 15 26.500 19C31 17 35.500 17.500 39 20.500C36.500 27 31 30 24.500 27.500Z" fill="currentColor"/><path d="M4.500 21C5 14 8.500 8.500 14 5.500M10.500 23.500C11 19 13 15.500 16 13" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  shot: '<circle cx="18" cy="22" r="13" fill="none" stroke="currentColor" stroke-width="4"/><path d="M11 20A8 8 0 0 1 17 14" fill="none" stroke="currentColor" stroke-width="3.500" stroke-linecap="round"/><circle cx="34" cy="8" r="4" fill="none" stroke="currentColor" stroke-width="3"/>',
};
const R = 58;
let tap = () => {},
  box = null;
export const touching = () => document.body.classList.contains('thumbs');
export const thumbs = (yes) => {
  if (yes !== touching()) {
    document.body.classList.toggle('thumbs', yes);
    lift();
    dispatchEvent(new Event('resize'));
  }
};
export function lift() {
  for (const k in on) on[k] = 0;
  if (box) {
    box.querySelector('.knob').style.translate = '0 0';
    box.querySelectorAll('.down').forEach((b) => b.classList.remove('down'));
  }
}
export function pad(host, onTap, poke = () => {}) {
  tap = onTap;
  const knob = h('i', { class: 'knob' }),
    base = h('div', { class: 'base' }, knob),
    side = h('div', { class: 'stick', 'aria-hidden': 'true' }, base),
    keys = [
      ['shot', 'Bubble'],
      ['spin', 'Spin'],
      ['jump', 'Jump'],
    ].map(([k, t]) =>
      h('button', {
        type: 'button',
        class: `tb ${k}`,
        'data-k': k,
        tabindex: '-1',
        'aria-label': t,
        html: `<svg viewBox="0 0 40 40" aria-hidden="true">${PIC[k]}</svg>`,
      }),
    ),
    right = h('div', { class: 'tbs' }, keys);
  box = h('div', { id: 'pad' }, side, right);
  host.append(box);
  let id = null,
    cx = 0,
    cy = 0,
    t0 = 0,
    from = [0, 0];
  const move = (e) => {
    let x = e.clientX - cx,
      y = e.clientY - cy;
    const d = Math.hypot(x, y);
    if (d > R) {
      cx += x * (1 - R / d);
      cy += y * (1 - R / d);
      x *= R / d;
      y *= R / d;
    }
    knob.style.translate = `${x}px ${y}px`;
    const was = { ...on };
    on.l = x < -15 && -x > Math.abs(y) * 0.42 ? 1 : 0;
    on.r = x > 15 && x > Math.abs(y) * 0.42 ? 1 : 0;
    on.u = y < -30 && -y > Math.abs(x) * 0.7 ? 1 : 0;
    on.d = y > 30 && y > Math.abs(x) * 0.7 ? 1 : 0;
    for (const k of ['l', 'r', 'u', 'd']) if (on[k] && !was[k]) tap(k);
  };
  // A quick tap without a push was meant for whatever is behind the stick.
  const stop = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (e.type === 'pointerup' && e.timeStamp - t0 < 260 && Math.hypot(e.clientX - from[0], e.clientY - from[1]) < 12) poke(...from);
    base.style.translate = '0 0';
    knob.style.translate = '0 0';
    on.l = on.r = on.u = on.d = 0;
  };
  // The stick comes to wherever her thumb lands.
  side.addEventListener('pointerdown', (e) => {
    if (id !== null) return;
    id = e.pointerId;
    side.setPointerCapture(id);
    t0 = e.timeStamp;
    from = [e.clientX, e.clientY];
    const q = base.getBoundingClientRect(),
      s = side.getBoundingClientRect(),
      x = Math.max(s.left + 50, Math.min(s.right - 50, e.clientX)),
      y = Math.max(s.top + 50, Math.min(s.bottom - 50, e.clientY));
    base.style.translate = `${x - q.left - q.width / 2}px ${y - q.top - q.height / 2}px`;
    /* wherever the thumb lands is the middle: a tap near the edge is not a push */ cx = e.clientX;
    cy = e.clientY;
    move(e);
  });
  side.addEventListener('pointermove', (e) => {
    if (e.pointerId === id) move(e);
  });
  side.addEventListener('pointerup', stop);
  side.addEventListener('pointercancel', stop);
  // A thumb can slide from one button to the next without letting go.
  const at = new Map(),
    press = (e, k) => {
      const old = at.get(e.pointerId);
      if (old === k) return;
      if (old) {
        on[old] = 0;
        box.querySelector(`.${old}`).classList.remove('down');
      }
      if (k) {
        on[k] = 1;
        tap(k);
        box.querySelector(`.${k}`).classList.add('down');
        at.set(e.pointerId, k);
      } else at.delete(e.pointerId);
    };
  right.addEventListener('pointerdown', (e) => {
    const k = e.target.closest?.('.tb')?.dataset.k;
    if (!k) return;
    right.setPointerCapture(e.pointerId);
    press(e, k);
  });
  right.addEventListener('pointermove', (e) => {
    if (!at.has(e.pointerId)) return;
    const k = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.tb')?.dataset.k;
    if (k) press(e, k);
  });
  for (const n of ['pointerup', 'pointercancel']) right.addEventListener(n, (e) => press(e, null));
  box.addEventListener('touchstart', (e) => document.documentElement.classList.contains('toobig') || e.preventDefault(), {
    passive: false,
  });
  box.addEventListener('contextmenu', (e) => e.preventDefault());
}
