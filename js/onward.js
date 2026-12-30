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
// The rest of what is being told is left out: a press on Skip, or Escape.
export function skipper(skip) {
  const b = document.createElement('button');
  b.className = 'onskip';
  b.type = 'button';
  b.textContent = 'Skip';
  b.addEventListener('mousedown', (e) => e.preventDefault());
  b.onclick = (e) => {
    e.stopPropagation();
    skip();
  };
  return b;
}
globalThis.addEventListener?.(
  'keydown',
  (e) => {
    if (e.code !== 'Escape') return;
    const b = [...document.querySelectorAll('.onskip')].find((q) => q.offsetWidth);
    // not while a menu lies on top of it
    if (!b || (!b.closest('#overlay') && document.querySelector('#overlay:not([hidden])'))) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) b.click();
  },
  true,
);
export const isOn = (e) => ['Space', 'Enter', 'NumpadEnter', 'ArrowRight'].includes(e.code) && !e.ctrlKey && !e.metaKey && !e.altKey;
const CONTROL = 'button, a, input, textarea, select, label, [role="slider"], .panelwrap';

// Calls go() each time she wants to go on, until the function that comes back is called.
// at: what is speaking. It gets the arrow. when: whether anything is being told at the moment. once: only the first time. keys: false if somebody else listens to them.
export function onward(go, { at = null, when = () => true, once = true, wait = 200, keys = true } = {}) {
  const t0 = performance.now(),
    mark = at && arrow();
  let from = null,
    touch = null,
    did = 0,
    live = true;
  const stop = () => {
      live = false;
      mark?.remove();
      for (const [n, f] of L) removeEventListener(n, f, true);
    },
    on = () => {
      const t = performance.now();
      if (!live || t - t0 < wait || t - did < 60) return;
      did = t;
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
      (e) => {
        // the newest finger counts, even with a thumb resting on the edge of the screen
        const c = e.changedTouches[0];
        touch = when() && free(e) ? { id: c.identifier, x: c.clientX, y: c.clientY, heard: false } : null;
      },
    ],
    [
      'touchend',
      (e) => {
        const f = touch,
          c = f && [...e.changedTouches].find((q) => q.identifier === f.id);
        if (!c) return;
        touch = null;
        if (!f.heard && when() && Math.hypot(c.clientX - f.x, c.clientY - f.y) < 24) on();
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
