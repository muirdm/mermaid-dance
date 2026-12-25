// As much of a phone's screen as the browser will give away. Android can go full screen when she taps Play.
// An iPhone cannot, but Safari tucks its address bar away when a page scrolls. So there the page is a little too long, and the game stays put on top of it.
const page = typeof document !== 'undefined', root = page ? document.documentElement : {}, touch = page && matchMedia('(pointer: coarse)').matches, small = page && Math.min(screen.width, screen.height) < 600, app = page && (matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || navigator.standalone), can = !!root.requestFullscreen;
export function fill() { if (touch && small && !app && can && !document.fullscreenElement) root.requestFullscreen({ navigationUI: 'hide' }).catch(() => { /* it is only nicer */ }); }
if (touch && small && !app && !can) root.classList.add('longpage');
