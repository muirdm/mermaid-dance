// Any color she likes. Across: which color. Up and down: light or dark. The strip underneath: gray or bright. No numbers, and her mermaid changes along with her finger.
import { h } from './ui.js';
const hex = (n) =>
    Math.round(Math.max(0, Math.min(255, n)))
      .toString(16)
      .padStart(2, '0'),
  clamp = (v) => Math.max(0, Math.min(1, v)),
  LOW = 0.08,
  HIGH = 0.97;
export function toHex(H, S, L) {
  const a = S * Math.min(L, 1 - L),
    f = (n) => {
      const k = (n + H * 12) % 12;
      return L - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    };
  return `#${hex(f(0) * 255)}${hex(f(8) * 255)}${hex(f(4) * 255)}`;
}
export function toHsl(c) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255),
    M = Math.max(r, g, b),
    m = Math.min(r, g, b),
    d = M - m,
    L = (M + m) / 2;
  if (!d) return [0, 0, L];
  const S = d / (1 - Math.abs(2 * L - 1)),
    q = M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [q / 6, clamp(S), L];
}
// parts: [[name, color]], one or two of them. change(i, color): while she is mixing. done(): she has let go.
export function mixer(parts, change, done) {
  let at = 0;
  const hsl = parts.map(([, c]) => toHsl(c)),
    dot = h('i', { class: 'mixdot' }),
    knob = h('i', { class: 'mixdot' }),
    pad = h(
      'div',
      {
        class: 'mixpad',
        role: 'slider',
        tabindex: '0',
        'aria-label': 'Color. Left and right for the color, up and down for lighter and darker.',
      },
      dot,
    ),
    strip = h('div', { class: 'mixstrip', role: 'slider', tabindex: '0', 'aria-label': 'Gray or bright' }, knob);
  const chips =
    parts.length > 1
      ? parts.map(([n], i) =>
          h(
            'button',
            {
              type: 'button',
              class: 'mixchip',
              onclick: () => {
                at = i;
                paint();
              },
            },
            h('i'),
            n,
          ),
        )
      : [];
  function paint() {
    const [H, S, L] = hsl[at],
      c = toHex(H, S, L);
    pad.style.setProperty('--gray', String(1 - S));
    dot.style.cssText = `left:${H * 100}%;top:${clamp((HIGH - L) / (HIGH - LOW)) * 100}%;background:${c}`;
    knob.style.cssText = `left:${S * 100}%;top:50%;background:${c}`;
    const mid = Math.max(0.3, Math.min(0.75, L));
    strip.style.background = `linear-gradient(90deg, ${toHex(H, 0, mid)}, ${toHex(H, 1, mid)})`;
    pad.setAttribute('aria-valuetext', c);
    chips.forEach((b, i) => {
      b.setAttribute('aria-pressed', String(i === at));
      b.firstChild.style.background = toHex(...hsl[i]);
    });
  }
  let due = 0;
  const tell = () => {
    paint();
    due ||= requestAnimationFrame(() => {
      due = 0;
      change(at, toHex(...hsl[at]));
    });
  };
  const drag = (el, f) => {
    const go = (e) => {
      const r = el.getBoundingClientRect();
      f(clamp((e.clientX - r.left) / r.width), clamp((e.clientY - r.top) / r.height));
      tell();
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault();
      el.focus({ preventScroll: true });
      el.setPointerCapture(e.pointerId);
      go(e);
      el.onpointermove = go;
    });
    for (const n of ['pointerup', 'pointercancel'])
      el.addEventListener(n, () => {
        if (!el.onpointermove) return;
        el.onpointermove = null;
        setTimeout(done, 30);
      });
  };
  drag(pad, (x, y) => {
    const v = hsl[at];
    v[0] = Math.min(x, 0.9999);
    v[2] = HIGH - y * (HIGH - LOW);
  });
  drag(strip, (x) => (hsl[at][1] = x));
  const keys = (f) => (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    f(...d);
    tell();
  };
  pad.onkeydown = keys((x, y) => {
    const v = hsl[at];
    v[0] = (v[0] + x * 0.02 + 1) % 1;
    v[2] = Math.max(LOW, Math.min(HIGH, v[2] + y * 0.03));
  });
  strip.onkeydown = keys((x, y) => (hsl[at][1] = clamp(hsl[at][1] + (x + y) * 0.05)));
  paint();
  return h('div', { class: 'mixer' }, chips.length ? h('div', { class: 'row' }, chips) : null, pad, strip);
}
