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
if (outside) {
  root.classList.add('framed');
  look();
  addEventListener('resize', look);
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
  measure();
  addEventListener('resize', measure);
  addEventListener(
    'scroll',
    () => {
      if (rim.x && (scrollX || (scrollY && !document.querySelector('#game:is(.work, .puzzle)')))) scrollTo(0, 0);
    },
    { passive: true },
  );
}
