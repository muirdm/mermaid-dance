// Draws the sea floor: the program's own values, the reef (lists, and shapes made with &), and arrows for every address.
import { REEF, REEF_END } from './kelp.js';
const TINT = ['#e8548f', '#2f8fe0', '#2f9e4a', '#c9730a', '#7a5bd6', '#0f8f8a'];
const el = (c, t) => {
  const d = document.createElement('div');
  d.className = c;
  if (t !== undefined) d.textContent = t;
  return d;
};

export class MemView {
  constructor(host) {
    this.leaving = [];
    this.movers = new WeakMap();
    this.host = host;
    this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    this.svg.setAttribute('class', 'arrows');
    this.svg.setAttribute('aria-hidden', 'true');
  }
  clear(note = '') {
    this.leaving = [];
    this.movers = new WeakMap();
    this.host.replaceChildren(el('memnote', note));
  }
  // mode "names" hides addresses until the story reveals them; "full" shows everything.
  render(k, mode, shelf = false) {
    this.k = k;
    const full = mode === 'full',
      h = this.host;
    h.replaceChildren();
    h.classList.toggle('full', full);
    const at = new Map(),
      heads = new Map();
    const box = (a, v, { name = '', cls = '', ghost = false } = {}) => {
      const b = el('mbox ' + cls);
      if (name) b.append(el('tag', name));
      const val = el('val');
      let t = v === undefined ? '' : k.show(v),
        small = '';
      if (v !== null && typeof v === 'object' && v.k === 'addr') {
        const text = v.as && k.isText(v);
        if (full && (shelf || !v.as || !v.blk.stone)) {
          t = '&' + v.a;
          val.classList.add('ptr');
          if (text) small = `"${k.str(v)}"`;
        } else if (text) t = `"${k.str(v)}"`;
      } else if (v !== null && typeof v === 'object' && v.k === 'letter') t = v.c === ' ' ? '\u2423' : v.c;
      if (t.length > 6) val.classList.add('long');
      val.textContent = t;
      if (small) val.append(el('under', small.length > 14 ? small.slice(0, 13) + '\u2026' : small));
      b.append(val);
      if (full) b.append(el('num', String(a)));
      if (!ghost) {
        if (k.touched.has(a)) b.classList.add('new');
        at.set(a, b);
      }
      return b;
    };
    // The names of a shape's fields, in order. A shape inside a shape gets both names.
    const names = (sh) => [...k.parts(sh).at].flatMap(([n, f]) => (f.sh ? names(f.sh).map((x) => `${n}.${x}`) : [n]));
    const shape = (a, sh, title, get = (i) => k.mem.get(a + i), o = {}) => {
      const g = el('blk shp'),
        r = el('cells');
      if (title) g.append(el('tag', title));
      names(sh).forEach((n, i) => r.append(box(a + i, get(i), { name: n, cls: 'cell', ...o })));
      g.append(r);
      return g;
    };
    const area = (title, cls) => {
      const s = el('area ' + cls);
      if (title) s.append(el('atitle', title));
      const r = el('rowm');
      s.append(r);
      h.append(s);
      return r;
    };
    const held = (b) => {
      const c = el('held', String(b.count));
      c.title = b.count === 1 ? 'One thing holds this address' : `${b.count} things hold this address`;
      return c;
    };
    const row = (b, get = (i) => k.mem.get(b.at + i), o = {}) => {
      const g = el('blk ' + (b.kind === 'shape' ? 'one' : 'list'));
      let r;
      if (b.kind === 'shape') {
        g.append(...shape(b.at, b.sh, b.sh, get, o).childNodes);
        r = g.querySelector('.cells');
      } else {
        r = el('cells');
        const head = box(b.at, get(0), { name: 'size', cls: 'head', ...o });
        r.append(head);
        heads.set(b, head);
        for (let i = 0; i < b.n; i++) {
          if (b.sh) r.append(shape(b.at + 1 + i * b.stride, b.sh, `[${i}]`, (j) => get(1 + i * b.stride + j), o));
          else r.append(box(b.at + 1 + i, get(1 + i), { name: `[${i}]`, cls: 'cell', ...o }));
        }
        const spare = b.boxes - 1 - b.n * b.stride;
        if (spare > 0 && !b.stone) {
          const s = el('spare', `room for ${b.room - b.n}`);
          r.append(s);
        }
        g.append(r);
      }
      return g;
    };
    k.frames.forEach((f, i) => {
      const r = area(i ? `inside ${f.name}` : full ? 'your names' : '', i ? 'inner' : 'main');
      if (i && full) r.append(box(f.base, k.mem.get(f.base), { cls: 'back' }));
      const vars = [...f.vars.entries()];
      vars.forEach(([n, b]) => r.append(b.sh ? shape(b.a, b.sh, n) : box(b.a, k.mem.get(b.a), { name: n })));
      if (!vars.length && !i) r.append(el('memnote', 'No names yet.'));
    });
    const now = performance.now();
    for (const b of k.gone) if (b.n) this.leaving.push([b, now]);
    for (const b of k.moved) this.movers.set(b, now);
    this.leaving = this.leaving.filter(([, t]) => now - t < 1400).slice(-2);
    if (full) {
      const used = k.blocks.reduce((a, b) => a + b.boxes, 0),
        dense = used > 70;
      if (k.blocks.length || this.leaving.length) {
        const r = area('the reef', 'reef' + (dense ? ' dense' : ''));
        if (dense) {
          const bar = el('fillbar');
          const f = el('fill');
          f.style.width = `${(100 * used) / (REEF_END - REEF)}%`;
          bar.append(f);
          r.before(bar);
          bar.before(el('memnote', `${used} of ${REEF_END - REEF} spots in use`));
          for (const b of k.blocks) for (let i = 0; i < b.boxes; i++) r.append(el('dot1' + (i ? '' : ' head')));
        } else {
          // rows that have just been let go fade away where they stood
          const all = [...k.blocks.map((b) => [b, false]), ...this.leaving.map(([b, t]) => [b, t])].sort(
            (a, b) => a[0].at - b[0].at || (a[1] ? -1 : 1),
          );
          for (const [b, gone] of all) {
            const g = gone ? row(b, (i) => b.was[i], { ghost: true }) : row(b);
            if (gone) {
              g.classList.add('ghost');
              g.style.animationDelay = `${gone - now}ms`;
              g.append(el('bye', 'nobody holds this'));
            } else {
              g.append(held(b));
              if (now - this.movers.get(b) < 1400) {
                g.classList.add('moved');
                g.append(el('bye', 'moved to a bigger spot'));
              }
            }
            r.append(g);
          }
        }
      }
      const shown = new Set();
      for (const f of k.frames)
        for (const x of f.vars.values()) {
          const v = k.mem.get(x.a);
          if (v && v.k === 'addr' && v.blk?.stone && k.len(v) <= 9) shown.add(v.blk);
        }
      if (shelf && shown.size && shown.size < 3 && !dense) {
        const r = area('carved in stone', 'shelf');
        for (const b of shown) r.append(row({ ...b, kind: 'list', boxes: b.n + 1, room: b.n }));
      }
      h.append(this.svg);
      this.arrows(at, heads);
    }
    k.gone.length = 0;
    k.moved.clear();
    k.touched.clear();
    const nu = h.querySelector('.new');
    if (nu && h.scrollHeight > h.clientHeight) {
      const y = nu.offsetTop;
      if (y < h.scrollTop || y > h.scrollTop + h.clientHeight - 70) h.scrollTop = y - 50;
    }
  }
  arrows(at, heads) {
    const h = this.host,
      o = h.getBoundingClientRect(),
      pos = (n) => {
        const r = n.querySelector('.val').getBoundingClientRect();
        return { x: r.left - o.left + h.scrollLeft, y: r.top - o.top + h.scrollTop, w: r.width, h: r.height };
      };
    let s = '',
      c = 0;
    const w = h.scrollWidth,
      hh = h.scrollHeight;
    this.svg.setAttribute('width', w);
    this.svg.setAttribute('height', hh);
    this.svg.setAttribute('viewBox', `0 0 ${w} ${hh}`);
    for (const [a, node] of at) {
      const v = this.k.mem.get(a);
      if (!v || typeof v !== 'object' || v.k !== 'addr') continue;
      const to = v.as && !v.blk.n ? heads.get(v.blk) : at.get(v.a);
      if (!to || (v.blk?.stone && !this.svg.previousSibling?.classList.contains('shelf'))) continue;
      const col = TINT[c++ % TINT.length],
        p = pos(node),
        q = pos(to);
      node.querySelector('.val').style.color = col;
      let d, tip;
      const same = Math.abs(p.y - q.y) < 12;
      if (same) {
        const x1 = p.x + p.w / 2,
          x2 = q.x + q.w / 2 + (x1 < q.x ? -8 : 8),
          y = p.y + p.h,
          dip = 20 + Math.min(16, Math.abs(x1 - x2) / 14);
        d = `M${x1} ${y - 3} C${x1} ${y + dip} ${x2} ${y + dip} ${x2} ${q.y + q.h + 4}`;
        tip = `M${x2 - 6} ${q.y + q.h + 10} L${x2} ${q.y + q.h + 1} L${x2 + 6} ${q.y + q.h + 10}Z`;
      } else {
        const down = q.y > p.y,
          x1 = p.x + p.w / 2,
          y1 = down ? p.y + p.h - 2 : p.y + 2,
          x2 = q.x + q.w / 2,
          y2 = down ? q.y - 3 : q.y + q.h + 3,
          m = (y1 + y2) / 2;
        d = `M${x1} ${y1} C${x1} ${m + (down ? 8 : -8)} ${x2} ${m - (down ? 8 : -8)} ${x2} ${y2 + (down ? -6 : 6)}`;
        tip = down ? `M${x2 - 6} ${y2 - 9} L${x2} ${y2} L${x2 + 6} ${y2 - 9}Z` : `M${x2 - 6} ${y2 + 9} L${x2} ${y2} L${x2 + 6} ${y2 + 9}Z`;
      }
      s += `<path d="${d}" fill="none" stroke="#fff6f0" stroke-width="6" opacity=".75"/><path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/><path d="${tip}" fill="${col}"/>`;
    }
    this.svg.innerHTML = s;
  }
}
