// A small code editor: a see-through textarea on top of colored text.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const KW = 'def|shape|return|end|if|else|repeat|as|while|and|or|not|true|false|nothing';
const RX = new RegExp(`(#.*)|("[^"\\n]*"?)|('[^'\\n]'?)|((?<=[\\w)] |\\[|@)(?:number|text|letter|truth)\\b(?! =)|\\b[A-Z]\\w*)|\\b(${KW})\\b|\\b(\\d+)\\b|([a-zA-Z_]\\w*)(?=\\()|(@)`, 'g');
export const paint = (src) => { let out = '', at = 0; src.replace(RX, (m, c, t, l, y, k, n, f, a, i) => { out += esc(src.slice(at, i)); out += `<i class="${c ? 'c' : t ? 't' : l ? 't' : y ? 'y' : k ? 'k' : n ? 'n' : f ? 'f' : 'a'}">${esc(m)}</i>`; at = i + m.length; return m; }); return out + esc(src.slice(at)); };
const OPENER = /^\s*(def|shape|if|else|repeat|while)\b/;

export class Editor {
  constructor(host, { onRun = () => {}, onChange = () => {} } = {}) {
    host.innerHTML = '<div class="ed"><div class="gut" aria-hidden="true"></div><div class="pad"><div class="mark" hidden></div><pre class="fixed" role="note" hidden></pre><span class="pin" aria-hidden="true" hidden><svg viewBox="0 0 20 22"><path d="M6 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="3" y="9.5" width="14" height="10.5" rx="3" fill="currentColor"/></svg>locked</span><pre class="hers" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Your program"></textarea></div></div>';
    this.box = host.querySelector('.ed'); this.gut = host.querySelector('.gut'); this.pre = host.querySelector('.hers'); this.fix = host.querySelector('.fixed'); this.pin = host.querySelector('.pin'); this.top = 0; this.ta = host.querySelector('textarea'); this.bar = host.querySelector('.mark'); this.onChange = onChange;
    this.ta.addEventListener('input', () => { this.outdent(); this.draw(); this.unmark(); onChange(this.value); });
    for (const x of [this.fix, this.pin]) x.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!this.ta.readOnly) this.ta.focus(); this.pin.classList.remove('no'); void this.pin.offsetWidth; this.pin.classList.add('no'); });
    this.ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); onRun(); return; }
      if (this.ta.readOnly || e.isComposing) return;
      if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); this.type('  '); }
      if (e.key === 'Enter') { e.preventDefault(); const l = this.lineAt(), ind = /^\s*/.exec(l.text)[0]; this.type('\n' + ind + (OPENER.test(l.before) ? '  ' : '')); }
      if (e.key === 'Escape') this.ta.blur();
    });
  }
  // Lines that belong to the puzzle sit above hers. They count as lines of the program, but the cursor never goes there.
  fixed(src, flash) {
    const was = this.fix.textContent; this.top = src ? src.split('\n').length : 0; this.fix.innerHTML = paint(src); this.fix.hidden = this.pin.hidden = !src; this.fix.title = this.pin.title = 'These lines are part of the puzzle. Your code goes underneath.'; this.box.style.setProperty('--top', this.top); this.box.classList.toggle('topped', !!src); this.draw();
    this.fix.classList.remove('new'); if (flash && was !== src) { void this.fix.offsetWidth; this.fix.classList.add('new'); }
  }
  get value() { return this.ta.value; }
  set value(v) { this.ta.value = v; this.draw(); this.unmark(); }
  type(s) { this.ta.focus(); if (!document.execCommand('insertText', false, s)) { this.ta.setRangeText(s, this.ta.selectionStart, this.ta.selectionEnd, 'end'); this.ta.dispatchEvent(new Event('input')); } }
  lineAt() { const v = this.ta.value, p = this.ta.selectionStart, a = v.lastIndexOf('\n', p - 1) + 1; let b = v.indexOf('\n', p); if (b < 0) b = v.length; return { a, b, text: v.slice(a, b), before: v.slice(a, p) }; }
  // Typing end or else lines it up with the thing it belongs to.
  outdent() {
    const l = this.lineAt(); if (l.before !== l.text || !/^ +(end|else)$/.test(l.text)) return; const up = this.ta.value.slice(0, l.a).split('\n').slice(0, -1); let depth = 0;
    for (let i = up.length - 1; i >= 0; i--) { const t = up[i].replace(/#.*/, ''); if (/^\s*end\b/.test(t)) depth++; else if (/^\s*(def|shape|if|repeat|while)\b/.test(t)) { if (!depth) { const w = /^\s*/.exec(t)[0], word = l.text.trim(); if (w.length < l.text.length - word.length) this.ta.setRangeText(w + word, l.a, l.b, 'end'); return; } depth--; } }
  }
  draw() { const v = this.ta.value, n = v.split('\n').length, all = n + this.top; this.pre.innerHTML = paint(v) + '\n'; this.gut.innerHTML = Array.from({ length: Math.max(all, 1) }, (_, i) => `<b data-l="${i + 1}">${i + 1}</b>`).join(''); const w = Math.max(...v.split('\n').map((l) => l.length)); this.ta.style.height = `calc(${n} * var(--lh) + 6px)`; this.ta.style.width = `max(100% - 16px, ${w + 3}ch)`; this.ta.parentNode.style.minWidth = `calc(${w + 3}ch + 16px)`; }
  lock(on) { this.ta.readOnly = on; this.box.classList.toggle('locked', on); }
  mark(line, cls = 'now') { if (!line) return this.unmark(); this.bar.hidden = false; this.bar.className = 'mark ' + cls; this.bar.style.top = `calc(${line - 1} * var(--lh) + 8px)`; this.gut.querySelector('.on')?.classList.remove('on'); const g = this.gut.querySelector(`[data-l="${line}"]`); if (g) { g.classList.add('on'); const top = g.offsetTop, h = g.offsetHeight, b = this.box; if (top < b.scrollTop + 4) b.scrollTop = top - 8; else if (top + h > b.scrollTop + b.clientHeight - 6) b.scrollTop = top + h - b.clientHeight + 10; } }
  unmark() { this.bar.hidden = true; this.gut.querySelector('.on')?.classList.remove('on'); }
}
