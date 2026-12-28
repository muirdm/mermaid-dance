// What something does. With a mouse: rest on it. With a finger: hold it. Nothing in Merpal is explained by a picture alone.
import { h } from '../js/ui.js';
const what = new WeakMap(),
  box = h('div', { id: 'mp-tip', role: 'tooltip', hidden: true });
let on = null,
  timer = 0,
  held = 0,
  from = null;
export const tip = (el, f) => {
  if (el) what.set(el, f);
  return el;
};
// A long press shows this; the tap that ends it is not a tap.
export const justHeld = () => performance.now() - held < 700;
const find = (t) => {
  for (let e = t; e && e !== document.body; e = e.parentElement) if (what.has(e)) return e;
  return null;
};
export function hush() {
  clearTimeout(timer);
  on = null;
  box.hidden = true;
}
function show(el) {
  on = el;
  box.replaceChildren(...[].concat(what.get(el)()).flat().filter(Boolean));
  (document.querySelector('#game') || document.body).append(box);
  box.hidden = false;
  box.style.left = box.style.top = '0';
  const r = el.getBoundingClientRect(),
    w = box.offsetWidth,
    k = box.offsetHeight,
    x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)),
    up = r.top - k - 10;
  box.style.left = `${x}px`;
  box.style.top = `${up > 6 ? up : Math.min(innerHeight - k - 6, r.bottom + 10)}px`;
}
addEventListener('pointerover', (e) => {
  if (e.pointerType !== 'mouse') return;
  const el = find(e.target);
  if (el === on) return;
  hush();
  if (el) timer = setTimeout(() => el.isConnected && show(el), 320);
});
addEventListener(
  'pointerdown',
  (e) => {
    hush();
    if (e.pointerType === 'mouse') return;
    const el = find(e.target);
    from = [e.clientX, e.clientY];
    if (el)
      timer = setTimeout(() => {
        if (!el.isConnected) return;
        held = performance.now();
        show(el);
      }, 380);
  },
  true,
);
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' && from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 14) hush();
});
for (const n of ['pointerup', 'pointercancel'])
  addEventListener(
    n,
    (e) => {
      if (e.pointerType === 'mouse') return;
      from = null;
      if (!box.hidden) {
        held = performance.now();
        const b = box;
        clearTimeout(timer);
        setTimeout(() => b === box && on && hush(), 1800);
      } else clearTimeout(timer);
    },
    true,
  );
// The click after a long press goes nowhere.
addEventListener(
  'click',
  (e) => {
    if (justHeld()) {
      held = 0;
      e.stopPropagation();
      e.preventDefault();
    }
  },
  true,
);
addEventListener('contextmenu', (e) => {
  if (find(e.target)) e.preventDefault();
});
addEventListener('keydown', hush, true);
addEventListener('scroll', hush, true);
