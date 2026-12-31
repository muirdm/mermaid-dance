// Fingers, for every game: following one from the moment it comes down, and where it is.
// Only that one finger counts. A second one, or the side of a hand on the screen, changes nothing.

// Where in a drawing is it? From where the drawing is on the page, and nothing else.
// getScreenCTM() would say so, too, but on an iPad it is wrong for a page inside of a frame (see index.html): every place came out as the upper left corner.
export function spot(svg, x, y) {
  const r = svg.getBoundingClientRect(),
    v = svg.viewBox.baseVal,
    k = Math.min(r.width / v.width, r.height / v.height) || 1;
  return [v.x + (x - r.left - (r.width - v.width * k) / 2) / k, v.y + (y - r.top - (r.height - v.height * k) / 2) / k];
}
// How far across an element, and how far down: 0 to 1.
export function part(el, x, y) {
  const r = el.getBoundingClientRect();
  return [(x - r.left) / r.width, (y - r.top) / r.height];
}

// e: the pointerdown that began it. Everything gets q: x, y where it is now, x0, y0 where it began, moved, touch (a finger, not a mouse),
// and all: every place since the last time, for drawing smooth lines.
// slack: it does not count as moving before it is that far away. up(q) at the end. q.lost: the browser took it away, so it was not let go on purpose.
export function follow(e, { move, up, slack = 0, el = null } = {}) {
  const q = {
    x: e.clientX,
    y: e.clientY,
    x0: e.clientX,
    y0: e.clientY,
    id: e.pointerId,
    touch: e.pointerType !== 'mouse',
    moved: false,
    lost: false,
    all: [],
  };
  const at = (n) => {
      q.x = n.clientX;
      q.y = n.clientY;
    },
    go = (n) => {
      if (n.pointerId !== q.id) return;
      at(n);
      if (!q.moved && Math.hypot(q.x - q.x0, q.y - q.y0) < slack) return;
      q.moved = true;
      const more = n.getCoalescedEvents?.();
      q.all = (more?.length ? more : [n]).map((k) => [k.clientX, k.clientY]);
      move?.(q);
    },
    end = (n) => {
      if (n.pointerId !== q.id) return;
      if (n.type === 'pointerup') at(n);
      q.lost = n.type !== 'pointerup';
      stop();
      up?.(q);
    },
    stop = () => {
      removeEventListener('pointermove', go);
      removeEventListener('pointerup', end);
      removeEventListener('pointercancel', end);
    };
  addEventListener('pointermove', go);
  addEventListener('pointerup', end);
  addEventListener('pointercancel', end);
  // so that it goes on when the mouse leaves the window
  try {
    el?.setPointerCapture(e.pointerId);
  } catch {
    /* only nicer */
  }
  return stop;
}
// The same for an element: down(q, e) when a finger comes down on it. If that says false, then nothing happens.
export function drag(el, { down, move, up, slack = 0 }) {
  let busy = false;
  // a new one takes the place of an old one, for something that is used again and again
  el.onpointerdown = (e) => {
    if (busy || e.button) return;
    if (down?.({ x: e.clientX, y: e.clientY, touch: e.pointerType !== 'mouse' }, e) === false) return;
    e.preventDefault();
    busy = true;
    follow(e, {
      el,
      slack,
      move,
      up: (q) => {
        busy = false;
        up?.(q);
      },
    });
  };
}

// Taking something out of a list that also scrolls. The browser does the scrolling itself, from wherever the finger comes down: an iPhone does not let a page do it by hand.
// Toward a board beside the list, or as soon as the finger is over the board, it is picked up. Browsers stop telling where a finger is by pointer events once they scroll,
// but touch events go on. So those are looked at here, and what is carried gets them as pointer events of a finger with a number of its own.
// what(element under the finger): { lift, tap } or nothing. lift(e): from here on it is carried. tap(): it was only touched. A mouse has a wheel, so there everything is picked up at once.
let carried = -1000;
export function fromList(list, board, what) {
  const held = new Set();
  let rolled = -1000;
  list.addEventListener('scroll', () => (rolled = performance.now()), { passive: true });
  list.addEventListener('pointerdown', (e) => {
    if (e.button || (e.pointerType !== 'mouse' && 'ontouchstart' in window)) return;
    const it = what(e.target);
    it?.lift ? it.lift(e) : it?.tap?.();
  });
  // It has to be there before the finger comes down, or an iPhone ignores it.
  list.addEventListener('touchmove', (e) => held.size && e.cancelable && e.preventDefault(), { passive: false });
  list.addEventListener(
    'touchstart',
    (e) => {
      const el = e.target,
        it = what(el),
        { identifier: id, clientX: x0, clientY: y0 } = e.changedTouches[0],
        still = performance.now() - rolled > 120,
        long = list.scrollHeight > list.clientHeight + 3,
        B = board.getBoundingClientRect(),
        side = B.right <= list.getBoundingClientRect().left + 6;
      if (!it) return;
      let far = 0,
        me = 0;
      const tell = (type, q) =>
          document.body.dispatchEvent(
            new PointerEvent(type, { bubbles: true, pointerId: me, pointerType: 'touch', clientX: q.clientX, clientY: q.clientY }),
          ),
        go = (n) => {
          const q = [...n.changedTouches].find((k) => k.identifier === id);
          if (!q) return;
          if (me) return tell('pointermove', q);
          const { clientX: x, clientY: y } = q,
            dx = Math.abs(x - x0),
            dy = Math.abs(y - y0),
            out = !long || (side && dx > dy * 1.2 && list.scrollTop === top);
          far = Math.max(far, Math.hypot(dx, dy));
          if (!it.lift) return;
          if (out && (far > 4 || !long)) held.add(id);
          else held.delete(id);
          if ((x > B.left && x < B.right && y > B.top && y < B.bottom) || (out && far > 7)) {
            held.add(id);
            me = --carried;
            it.lift({ pointerId: me, pointerType: 'touch', clientX: x, clientY: y, preventDefault() {} });
          }
        },
        end = (n) => {
          const q = [...n.changedTouches].find((k) => k.identifier === id);
          if (!q) return;
          for (const [t, f] of on) el.removeEventListener(t, f);
          held.delete(id);
          if (me) tell(n.type === 'touchend' ? 'pointerup' : 'pointercancel', q);
          else if (n.type === 'touchend' && far < 8 && still) it.tap?.();
        },
        top = list.scrollTop,
        on = [
          ['touchmove', go],
          ['touchend', end],
          ['touchcancel', end],
        ];
      // on the thing itself, because it goes on hearing of the finger even if the list is drawn again in the meantime
      for (const [t, f] of on) el.addEventListener(t, f, { passive: true });
    },
    { passive: true },
  );
}
