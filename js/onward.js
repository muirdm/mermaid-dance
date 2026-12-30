// How a story goes on. The same everywhere: a tap anywhere, or Space, Enter or the right arrow, and a round arrow on the corner of whatever is speaking.
// Every game that tells something uses this, so that nobody has to find out how it works a second time.
const node = (tag, cls, svg, more = {}) => {
  const e = document.createElement(tag);
  e.className = cls;
  e.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${svg}" fill="currentColor"/></svg>`;
  for (const k in more) e.setAttribute(k, more[k]);
  return e;
};
// It looks like a button, so it is one. What a press on it does is up to onward().
export const arrow = () => {
  const b = node('button', 'onarrow', 'M7 4L20 12L7 20Z', { type: 'button', tabindex: '-1', 'aria-label': 'Go on' });
  b.addEventListener('mousedown', (e) => e.preventDefault()); // whatever she types into stays the one that listens
  return b;
};
export function skipper(skip) {
  const b = node('button', 'onskip', 'M3 4L12 12L3 20ZM12 4L21 12L12 20Z', {
    type: 'button',
    'aria-label': 'Skip the story',
    title: 'Skip the story',
  });
  b.onclick = (e) => {
    e.stopPropagation();
    skip();
  };
  return b;
}
export const isOn = (e) => ['Space', 'Enter', 'NumpadEnter', 'ArrowRight'].includes(e.code) && !e.ctrlKey && !e.metaKey && !e.altKey;
const CONTROL = 'button, a, input, textarea, select, label, [role="slider"], .panelwrap';

// Calls go() each time she wants to go on, until the function that comes back is called.
// at: what is speaking. It gets the arrow. when: whether anything is being told at the moment. once: only the first time. keys: false if somebody else listens to them.
export function onward(go, { at = null, when = () => true, once = true, wait = 200, keys = true } = {}) {
  const t0 = performance.now(),
    mark = at && arrow();
  let from = null,
    touch = null,
    live = true;
  const stop = () => {
      live = false;
      mark?.remove();
      for (const [n, f] of L) removeEventListener(n, f, true);
    },
    on = () => {
      if (!live || performance.now() - t0 < wait) return;
      if (once) stop();
      go();
    };
  // An iPad does not always tell of a tap in the same way. So there are three ways to hear of one, and whichever comes first is the one that counts.
  const free = (e) => !e.target.closest?.(CONTROL);
  const L = [
    [
      'click',
      (e) => {
        if (!e.target.closest?.('.onarrow') || !when()) return;
        e.stopPropagation();
        on();
      },
    ],
    [
      'touchstart',
      (e) =>
        (touch = when() && e.touches.length === 1 && free(e) ? { x: e.touches[0].clientX, y: e.touches[0].clientY, heard: false } : null),
    ],
    [
      'touchend',
      (e) => {
        const f = touch,
          c = e.changedTouches[0];
        touch = null;
        if (f && !f.heard && when() && Math.hypot(c.clientX - f.x, c.clientY - f.y) < 24) on();
      },
    ],
    ['touchcancel', () => (touch = null)],
    ['pointerdown', (e) => (from = when() && !e.button && free(e) ? { id: e.pointerId, x: e.clientX, y: e.clientY } : null)],
    [
      'pointerup',
      (e) => {
        const f = from;
        from = null;
        if (f && f.id === e.pointerId && when() && Math.hypot(e.clientX - f.x, e.clientY - f.y) < 24) {
          if (touch) touch.heard = true;
          on();
        }
      },
    ],
    ['pointercancel', () => (from = null)],
    [
      'keydown',
      (e) => {
        if (!keys || !isOn(e) || !when() || /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) return;
        if (document.activeElement?.classList.contains('onskip') && e.code !== 'ArrowRight') return;
        e.preventDefault();
        if (!e.repeat) on();
      },
    ],
  ];
  for (const [n, f] of L) addEventListener(n, f, true);
  if (mark) at.append(mark);
  return stop;
}
