// Thumbs. A stick on the left, and three buttons on the right. They go away as soon as somebody uses a keyboard or a controller.
import { h } from '../js/ui.js';
export const on = { l: 0, r: 0, u: 0, d: 0, jump: 0, spin: 0, shot: 0 };
const R = 58; let tap = () => {}, box = null;
export const touching = () => document.body.classList.contains('thumbs');
export const thumbs = (yes) => { if (yes !== touching()) { document.body.classList.toggle('thumbs', yes); lift(); dispatchEvent(new Event('resize')); } };
export function lift() { for (const k in on) on[k] = 0; if (box) { box.querySelector('.knob').style.translate = '0 0'; box.querySelectorAll('.down').forEach((b) => b.classList.remove('down')); } }
export function pad(host, onTap) {
  tap = onTap; const knob = h('i', { class: 'knob' }), base = h('div', { class: 'base' }, knob), side = h('div', { class: 'stick', 'aria-hidden': 'true' }, base), keys = [['shot', 'Bubble'], ['spin', 'Spin'], ['jump', 'Jump']].map(([k, t]) => h('button', { type: 'button', class: `tb ${k}`, 'data-k': k, tabindex: '-1' }, t)), right = h('div', { class: 'tbs' }, keys); box = h('div', { id: 'pad' }, side, right); host.append(box);
  let id = null, cx = 0, cy = 0; const move = (e) => { let x = e.clientX - cx, y = e.clientY - cy; const d = Math.hypot(x, y); if (d > R) { cx += x * (1 - R / d); cy += y * (1 - R / d); x *= R / d; y *= R / d; } knob.style.translate = `${x}px ${y}px`; const was = { ...on }; on.l = x < -15 && -x > Math.abs(y) * 0.42 ? 1 : 0; on.r = x > 15 && x > Math.abs(y) * 0.42 ? 1 : 0; on.u = y < -30 && -y > Math.abs(x) * 0.7 ? 1 : 0; on.d = y > 30 && y > Math.abs(x) * 0.7 ? 1 : 0; for (const k of ['l', 'r', 'u', 'd']) if (on[k] && !was[k]) tap(k); };
  const stop = (e) => { if (e.pointerId !== id) return; id = null; base.style.translate = '0 0'; knob.style.translate = '0 0'; on.l = on.r = on.u = on.d = 0; };
  // The stick comes to wherever her thumb lands.
  side.addEventListener('pointerdown', (e) => { if (id !== null) return; id = e.pointerId; side.setPointerCapture(id); const q = base.getBoundingClientRect(), s = side.getBoundingClientRect(), x = Math.max(s.left + 50, Math.min(s.right - 50, e.clientX)), y = Math.max(s.top + 50, Math.min(s.bottom - 50, e.clientY)); base.style.translate = `${x - q.left - q.width / 2}px ${y - q.top - q.height / 2}px`; cx = x; cy = y; move(e); }); side.addEventListener('pointermove', (e) => { if (e.pointerId === id) move(e); }); side.addEventListener('pointerup', stop); side.addEventListener('pointercancel', stop);
  // A thumb can slide from one button to the next without letting go.
  const at = new Map(), press = (e, k) => { const old = at.get(e.pointerId); if (old === k) return; if (old) { on[old] = 0; box.querySelector(`.${old}`).classList.remove('down'); } if (k) { on[k] = 1; tap(k); box.querySelector(`.${k}`).classList.add('down'); at.set(e.pointerId, k); } else at.delete(e.pointerId); };
  right.addEventListener('pointerdown', (e) => { const k = e.target.closest('.tb')?.dataset.k; if (!k) return; right.setPointerCapture(e.pointerId); press(e, k); }); right.addEventListener('pointermove', (e) => { if (!at.has(e.pointerId)) return; const k = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.tb')?.dataset.k; if (k) press(e, k); }); for (const n of ['pointerup', 'pointercancel']) right.addEventListener(n, (e) => press(e, null));
  box.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false }); box.addEventListener('contextmenu', (e) => e.preventDefault());
}
