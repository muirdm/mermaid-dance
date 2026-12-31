// Wherever something can be scrolled, a small arrow at the bottom says so, for as long as there is more below. A tap on it goes there.
const WHERE = '#overlay, .looks, #deskbody, #st-desk, .mk-slots',
  knobs = new Map();
let due = 0;
const DOWN =
  '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 14L20 26L31 14" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function look() {
  due = 0;
  const now = new Set();
  let inner = false;
  for (const e of [...document.querySelectorAll(WHERE)].reverse()) {
    if (
      e.hidden ||
      !e.clientHeight ||
      !/auto|scroll/.test(getComputedStyle(e).overflowY) ||
      e.scrollHeight - e.clientHeight - e.scrollTop < 22
    ) {
      e.classList.remove('moredown');
      continue;
    }
    if (e.id === 'overlay' && (inner || e.classList.contains('film'))) continue;
    if (e.closest('#overlay') && e.id !== 'overlay') inner = true;
    if (e.id !== 'overlay' && !e.closest('#overlay') && document.querySelector('#overlay:not([hidden])')) continue;
    now.add(e);
    if (e.id !== 'overlay') e.classList.add('moredown');
    let k = knobs.get(e);
    if (!k) {
      k = document.createElement('button');
      k.type = 'button';
      k.className = 'moreknob' + (e.matches('.mk-slots') ? ' thin' : '');
      k.setAttribute('aria-label', 'There is more below');
      k.innerHTML = DOWN;
      k.onclick = () => e.scrollBy({ top: e.clientHeight * 0.7, behavior: 'smooth' });
      document.body.append(k);
      knobs.set(e, k);
    }
    const r = e.getBoundingClientRect();
    k.style.left = `${Math.round(r.left + r.width / 2)}px`;
    k.style.top = `${Math.round(Math.min(r.bottom, innerHeight) - (k.classList.contains('thin') ? 14 : 25))}px`;
  }
  for (const [e, k] of knobs)
    if (!now.has(e)) {
      k.remove();
      knobs.delete(e);
    }
}
const soon = () => {
  if (!due) due = requestAnimationFrame(look);
};
export function begin() {
  addEventListener('scroll', soon, { capture: true, passive: true });
  addEventListener('resize', soon);
  new MutationObserver((l) => l.some((m) => !m.target.classList?.contains('moreknob')) && soon()).observe(document.body, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['hidden'],
  });
  setInterval(soon, 1500);
}
