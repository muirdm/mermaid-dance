// A small code editor: a see-through textarea on top of colored text.
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const KW = 'fn|shape|return|if|else|for|in|while|and|or|not|true|false|nothing|self';
const RX = new RegExp(
  `(#.*)|("[^"\\n]*"?)|('[^'\\n]'?)|((?<=: |-> |\\[|&)(?:number|text|letter|truth)\\b|\\b[A-Z]\\w*)|\\b(${KW})\\b|\\b(\\d+)\\b|([a-zA-Z_]\\w*)(?=\\()|(&|(?<![\\w)\\]] ?)\\*(?=[a-zA-Z(]))`,
  'g',
);
export const paint = (src) => {
  let out = '',
    at = 0;
  src.replace(RX, (m, c, t, l, y, k, n, f, a, i) => {
    out += esc(src.slice(at, i));
    out += `<i class="${c ? 'c' : t ? 't' : l ? 't' : y ? 'y' : k ? 'k' : n ? 'n' : f ? 'f' : 'a'}">${esc(m)}</i>`;
    at = i + m.length;
    return m;
  });
  return out + esc(src.slice(at));
};
// Every curly bracket that is really a bracket, and not inside text or a note.
export const curlies = (src) => {
  const out = [],
    open = [];
  let line = 0,
    from = 0;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (c === '\n') {
      line++;
      from = i + 1;
    } else if (c === '#') {
      while (i + 1 < src.length && src[i + 1] !== '\n') i++;
    } else if (c === '"' || c === "'") {
      const q = c;
      while (i + 1 < src.length && src[i + 1] !== '\n' && src[i + 1] !== q) i++;
      if (src[i + 1] === q) i++;
    } else if (c === '{' || c === '}') {
      const b = { i, c, line, col: i - from, mate: null };
      if (c === '{') open.push(b);
      else if (open.length) {
        b.mate = open.pop();
        b.mate.mate = b;
      }
      out.push(b);
    }
  }
  return out;
};

export class Editor {
  constructor(host, { onRun = () => {}, onChange = () => {} } = {}) {
    host.innerHTML =
      '<div class="ed"><div class="gut" aria-hidden="true"></div><div class="pad"><div class="mark" hidden></div><i class="mate" hidden></i><i class="mate" hidden></i><pre class="fixed" role="note" hidden></pre><span class="pin" aria-hidden="true" hidden><svg viewBox="0 0 20 22"><path d="M6 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="3" y="9.5" width="14" height="10.5" rx="3" fill="currentColor"/></svg>locked</span><pre class="hers" aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Your program"></textarea></div></div>';
    this.box = host.querySelector('.ed');
    this.gut = host.querySelector('.gut');
    this.pre = host.querySelector('.hers');
    this.fix = host.querySelector('.fixed');
    this.pin = host.querySelector('.pin');
    this.top = 0;
    this.ta = host.querySelector('textarea');
    this.bar = host.querySelector('.mark');
    this.onChange = onChange;
    this.ta.addEventListener('input', () => {
      this.outdent();
      this.draw();
      this.unmark();
      onChange(this.value);
    });
    this.pair = [...host.querySelectorAll('.mate')];
    document.addEventListener('selectionchange', () => {
      if (document.activeElement === this.ta) this.mates();
    });
    this.ta.addEventListener('blur', () => this.mates());
    for (const x of [this.fix, this.pin])
      x.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (!this.ta.readOnly) this.ta.focus();
        this.pin.classList.remove('no');
        void this.pin.offsetWidth;
        this.pin.classList.add('no');
      });
    this.ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        onRun();
        return;
      }
      if (this.ta.readOnly || e.isComposing) return;
      if (e.key === 'Tab' && !e.shiftKey) {
        e.preventDefault();
        this.type('  ');
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        this.enter();
      }
      if (e.key === '}' && this.stepOver()) e.preventDefault();
      if (e.key === 'Escape') this.ta.blur();
    });
  }
  // Lines that belong to the puzzle sit above hers. They count as lines of the program, but the cursor never goes there.
  fixed(src, flash) {
    const was = this.fix.textContent;
    this.top = src ? src.split('\n').length : 0;
    this.fix.innerHTML = paint(src);
    this.fix.hidden = this.pin.hidden = !src;
    this.fix.title = this.pin.title = 'These lines are part of the puzzle. Your code goes underneath.';
    this.box.style.setProperty('--top', this.top);
    this.box.classList.toggle('topped', !!src);
    this.draw();
    this.fix.classList.remove('new');
    if (flash && was !== src) {
      void this.fix.offsetWidth;
      this.fix.classList.add('new');
    }
  }
  get value() {
    return this.ta.value;
  }
  set value(v) {
    this.ta.value = v;
    this.draw();
    this.unmark();
  }
  type(s) {
    this.ta.focus();
    if (!document.execCommand('insertText', false, s)) {
      this.ta.setRangeText(s, this.ta.selectionStart, this.ta.selectionEnd, 'end');
      this.ta.dispatchEvent(new Event('input'));
    }
  }
  lineAt() {
    const v = this.ta.value,
      p = this.ta.selectionStart,
      a = v.lastIndexOf('\n', p - 1) + 1;
    let b = v.indexOf('\n', p);
    if (b < 0) b = v.length;
    return { a, b, text: v.slice(a, b), before: v.slice(a, p) };
  }
  // Enter after a { steps in, and puts the } in place if it is still missing.
  enter() {
    const l = this.lineAt(),
      ind = /^\s*/.exec(l.text)[0],
      v = this.ta.value,
      p = this.ta.selectionStart,
      after = v.slice(p, l.b);
    if (!/\{\s*(#.*)?$/.test(l.before)) return this.type('\n' + ind);
    const all = curlies(v),
      open = all.filter((b) => b.c === '{' && b.i < p).pop();
    if (
      /^\s*\}/.test(after) ||
      (open && !open.mate && !after.trim()) ||
      (open && open.mate && /^\s*/.exec(v.split('\n')[open.mate.line])[0].length < ind.length)
    ) {
      this.type('\n' + ind + '  \n' + ind + (after.trim() ? '' : '}'));
      const at = p + 1 + ind.length + 2;
      this.ta.setSelectionRange(at, at);
      this.mates();
    } else this.type('\n' + ind + '  ');
  }
  // Typing the } that is already waiting on the next line just steps past it.
  stepOver() {
    const l = this.lineAt(),
      v = this.ta.value;
    if (l.text.trim() || this.ta.selectionStart !== this.ta.selectionEnd || curlies(v).some((b) => !b.mate)) return false;
    const n = /^\n[ ]*\}/.exec(v.slice(l.b));
    if (!n) return false;
    const from = Math.max(0, l.a - 1);
    this.ta.setSelectionRange(from, l.b + n[0].length);
    this.type(n[0]);
    return true;
  }
  // Typing a } lines it up with the { it belongs to.
  outdent() {
    const l = this.lineAt();
    if (l.before !== l.text || !/^ +\}$/.test(l.text)) return;
    const b = curlies(this.ta.value).find((x) => x.i === l.b - 1);
    if (!b?.mate) return;
    const w = /^\s*/.exec(this.ta.value.split('\n')[b.mate.line])[0];
    if (w.length < l.text.length - 1) this.ta.setRangeText(w + '}', l.a, l.b, 'end');
  }
  // Shows which { goes with which }.
  mates() {
    const p = this.ta.selectionStart,
      on = document.activeElement === this.ta && !this.ta.readOnly,
      all = on ? curlies(this.ta.value) : [],
      b = all.find((x) => x.i === p - 1) || all.find((x) => x.i === p);
    this.pair.forEach((el, k) => {
      const x = k ? b?.mate : b;
      el.hidden = !x;
      if (x) {
        el.style.top = `calc(8px + ${x.line + this.top} * var(--lh))`;
        el.style.left = `calc(6px + ${x.col}ch)`;
        el.classList.toggle('alone', !b.mate);
      }
    });
  }
  draw() {
    const v = this.ta.value,
      n = v.split('\n').length,
      all = n + this.top;
    this.pre.innerHTML = paint(v) + '\n';
    this.gut.innerHTML = Array.from({ length: Math.max(all, 1) }, (_, i) => `<b data-l="${i + 1}">${i + 1}</b>`).join('');
    const w = Math.max(...v.split('\n').map((l) => l.length));
    this.ta.style.height = `calc(${n} * var(--lh) + 6px)`;
    this.ta.style.width = `max(100% - 16px, ${w + 3}ch)`;
    this.ta.parentNode.style.minWidth = `calc(${w + 3}ch + 16px)`;
  }
  lock(on) {
    this.ta.readOnly = on;
    this.box.classList.toggle('locked', on);
  }
  mark(line, cls = 'now') {
    if (!line) return this.unmark();
    this.bar.hidden = false;
    this.bar.className = 'mark ' + cls;
    this.bar.style.top = `calc(${line - 1} * var(--lh) + 8px)`;
    this.gut.querySelector('.on')?.classList.remove('on');
    const g = this.gut.querySelector(`[data-l="${line}"]`);
    if (g) {
      g.classList.add('on');
      const top = g.offsetTop,
        h = g.offsetHeight,
        b = this.box;
      if (top < b.scrollTop + 4) b.scrollTop = top - 8;
      else if (top + h > b.scrollTop + b.clientHeight - 6) b.scrollTop = top + h - b.clientHeight + 10;
    }
  }
  unmark() {
    this.bar.hidden = true;
    this.gut.querySelector('.on')?.classList.remove('on');
  }
}
