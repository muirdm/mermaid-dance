// As much of a phone's screen as the browser will give away. Android can go full screen when she taps Play.
// An iPhone cannot, but Safari tucks its address bar away when a page scrolls. So there the page is a little too long, and the game stays put on top of it.
const page = typeof document !== 'undefined',
  root = page ? document.documentElement : {},
  touch = page && matchMedia('(pointer: coarse)').matches,
  small = page && Math.min(screen.width, screen.height) < 600,
  app = page && (matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone),
  can = !!root.requestFullscreen;
export function fill() {
  if (touch && small && !app && can && !document.fullscreenElement)
    root.requestFullscreen({ navigationUI: 'hide' }).catch(() => {
      /* it is only nicer */
    });
}
// The front screen of an iPhone Duo. Safari keeps a strip down the right side for its own buttons, and stops the page short of it. The usual ways of asking for that strip do nothing there.
// But a page that is wider than its window is still painted in it. So there the page is laid out over the whole screen: scenery goes under the buttons, and everything that matters stays clear of them.
export const rim = { x: 0, y: 0 };
// Inside of the page that keeps the sound (index.html), all of that happens to the page around, and here it is only looked up. The frame goes under the buttons, too, but not while there is a desk to work at.
const outside = (() => {
    try {
      return page && window.top !== window.self && window.top.__shell ? window.top.document.documentElement : null;
    } catch {
      return null;
    }
  })(),
  px = (k) => parseFloat(outside.style.getPropertyValue(k)) || 0;
function look() {
  const duo = outside.classList.contains('duo');
  rim.x = px('--rim');
  rim.y = px('--drop');
  root.classList.toggle('duo', duo);
  root.classList.toggle('longpage', outside.classList.contains('longpage'));
  root.style.setProperty('--rim', `${rim.x}px`);
  root.style.setProperty('--drop', `${rim.y}px`);
  desk();
}
function desk() {
  const g = document.querySelector('#game');
  outside.classList.toggle('flat', !!g && (g.classList.contains('work') || g.classList.contains('puzzle')));
}
function measure() {
  const wide = innerWidth > innerHeight,
    long = Math.max(screen.width, screen.height),
    short = Math.min(screen.width, screen.height),
    gap = (wide ? long : short) - root.clientWidth,
    duo = touch && !app && /iPhone/.test(navigator.userAgent) && gap >= 40 && gap <= 200 && short < 540 && long < short * 1.6; // other iPhones are longer, and may only be zoomed in
  rim.x = duo ? gap : 0;
  rim.y = duo ? Math.max(0, Math.min(130, (wide ? short : long) - root.clientHeight)) : 0;
  root.classList.toggle('duo', duo);
  root.classList.toggle('longpage', !duo && touch && small && !app && !can);
  root.style.setProperty('--rim', `${rim.x}px`);
  root.style.setProperty('--drop', `${rim.y}px`);
}
// Safari may stop painting a frame at the edge of the window, even where the frame is longer than that. So the outer page itself has two pieces of scenery behind the frame, one down the side and one along the bottom, and in here they are kept filled with whatever is next to them.
function strips() {
  const [side, foot] = ['rimside', 'rimfoot'].map((k) => window.top.document.getElementById(k));
  if (!side) return;
  const W = innerWidth - rim.x,
    H = innerHeight - rim.y,
    cvs = [...document.querySelectorAll('#in-under, #world, .tw-view')].filter((c) => {
      const q = c.offsetWidth && c.getBoundingClientRect();
      return q && q.right > W + rim.x - 3 && q.left < 3 && q.bottom > H - 3;
    }),
    ov = document.querySelector('#overlay:not([hidden])'),
    dims = ov
      ? [ov, ov.querySelector('.panelwrap')].map((n) => n && getComputedStyle(n).backgroundColor).filter((c) => c && !/, 0\)$/.test(c))
      : [];
  for (const [e, x, y, w, l] of [
    [side, W, 0, rim.x, H],
    [foot, 0, H, W + rim.x, rim.y],
  ]) {
    const c = e.firstChild;
    c.style.display = cvs.length ? '' : 'none';
    if (!cvs.length) {
      for (const n of document.elementsFromPoint(e === side ? W - 2 : W / 2, e === side ? H / 3 : H - 2)) {
        const q = getComputedStyle(n),
          shape = n.ownerSVGElement,
          b = shape
            ? /^rgb\(/.test(q.fill) && q.fill
            : q.backgroundImage.includes('gradient')
              ? q.backgroundImage
              : /^rgb\(/.test(q.backgroundColor) && q.backgroundColor;
        if (!b) continue;
        if (e.dataset.b !== b) {
          e.dataset.b = b;
          e.style.background = b;
        }
        break;
      }
      continue;
    }
    const cw = Math.round((w * cvs[0].width) / cvs[0].offsetWidth),
      cl = Math.round((l * cvs[0].width) / cvs[0].offsetWidth);
    if (!cw || !cl) continue;
    if (c.width !== cw || c.height !== cl) {
      c.width = cw;
      c.height = cl;
    }
    const g = c.getContext('2d');
    for (const v of cvs) {
      const q = v.getBoundingClientRect(),
        kx = v.width / q.width,
        ky = v.height / q.height,
        there = Math.max(0, Math.min(l, q.bottom - y));
      if (there) g.drawImage(v, (x - q.left) * kx, (y - q.top) * ky, w * kx, there * ky, 0, 0, cw, (cl * there) / l);
      // where it ends, its last row goes on
      if (there < l) g.drawImage(v, (x - q.left) * kx, v.height - 2, w * kx, 1, 0, (cl * there) / l, cw, cl * (1 - there / l));
    }
    for (const d of dims) {
      g.fillStyle = d;
      g.fillRect(0, 0, cw, cl);
    }
  }
}
if (outside) {
  root.classList.add('framed');
  look();
  addEventListener('resize', look);
  // Last in line, so that the picture of this very moment is there already.
  let was = 0;
  const go = (now) => {
    if (!document.hidden && root.classList.contains('duo') && !outside.classList.contains('flat')) {
      const lively = !document.querySelector('#overlay:not([hidden])');
      if (now - was > (lively ? 12 : 90)) {
        was = now;
        strips();
      }
      setTimeout(() => requestAnimationFrame(go));
    } else setTimeout(() => requestAnimationFrame(go), 500);
  };
  requestAnimationFrame(go);
  new MutationObserver(look).observe(outside, { attributes: true, attributeFilter: ['class', 'style'] });
  let g = null;
  const seen = new MutationObserver(desk),
    find = () => {
      const q = document.querySelector('#game');
      if (q !== g) {
        g = q;
        seen.disconnect();
        if (g) seen.observe(g, { attributes: true, attributeFilter: ['class'] });
      }
      desk();
    },
    at = () => {
      new MutationObserver(find).observe(document.querySelector('#root'), { childList: true });
      find();
    };
  if (document.querySelector('#root')) at();
  else addEventListener('DOMContentLoaded', at);
} else if (page) {
  if (window.__shell)
    for (const id of ['rimside', 'rimfoot']) {
      const e = document.createElement('div');
      e.id = id;
      e.append(document.createElement('canvas'));
      document.querySelector('#in').before(e);
    }
  measure();
  // When the phone is folded or opened, the sizes may arrive a little later than the news.
  const soon = () => {
    measure();
    for (const t of [120, 500, 1500]) setTimeout(measure, t);
  };
  for (const n of ['resize', 'orientationchange', 'pageshow']) addEventListener(n, soon);
  window.visualViewport?.addEventListener('resize', soon);
  document.addEventListener('visibilitychange', soon);
  addEventListener(
    'scroll',
    () => {
      if (rim.x && (scrollX || (scrollY && !document.querySelector('#game:is(.work, .puzzle)')))) scrollTo(0, 0);
    },
    { passive: true },
  );
}
