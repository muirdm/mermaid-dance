// Draws the sea floor: the program's own boxes, the reef (new boxes), and arrows for every address.
import { STACK, REEF, REEF_END, SHELF } from './kelp.js';
const TINT = ['#e8548f', '#2f8fe0', '#2f9e4a', '#c9730a', '#7a5bd6', '#0f8f8a'];
const el = (c, t) => { const d = document.createElement('div'); d.className = c; if (t !== undefined) d.textContent = t; return d; };

export class MemView {
  constructor(host) { this.host = host; this.svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); this.svg.setAttribute('class', 'arrows'); this.svg.setAttribute('aria-hidden', 'true'); }
  clear(note = '') { this.host.replaceChildren(el('memnote', note)); }
  // mode "names" hides addresses until the story reveals them; "full" shows everything.
  render(k, mode, shelf = false) {
    this.k = k; const full = mode === 'full', h = this.host; h.replaceChildren(); h.classList.toggle('full', full); const at = new Map();
    const box = (a, v, { name = '', cls = '', small = '' } = {}) => {
      const b = el('mbox ' + cls); if (name) b.append(el('tag', name)); const val = el('val'); let t = k.show(v);
      if (v !== null && typeof v === 'object' && v.k === 'addr') { if (full && (shelf || v.as !== 'text')) { t = '@' + v.a; val.classList.add('ptr'); if (v.as === 'text') small = `"${k.str(v)}"`; } else if (v.as === 'text') t = `"${k.str(v)}"`; } else if (v !== null && typeof v === 'object' && v.k === 'letter') t = v.c === ' ' ? '\u2423' : v.c;
      if (t.length > 6) val.classList.add('long'); val.textContent = t; if (small) val.append(el('under', small.length > 14 ? small.slice(0, 13) + '\u2026' : small)); b.append(val); if (full) b.append(el('num', String(a))); if (k.touched.has(a)) b.classList.add('new'); at.set(a, b); return b;
    };
    const area = (title, cls) => { const s = el('area ' + cls); if (title) s.append(el('atitle', title)); const r = el('rowm'); s.append(r); h.append(s); return r; };
    k.frames.forEach((f, i) => { const r = area(i ? `inside ${f.name}` : full ? 'your boxes' : '', i ? 'inner' : 'main'); if (i && full) r.append(box(f.base, k.mem.get(f.base), { cls: 'back' })); const vars = [...f.vars.entries()]; vars.forEach(([n, a]) => r.append(box(a, k.mem.get(a), { name: n }))); if (!vars.length && !i) r.append(el('memnote', 'No boxes yet.')); });
    if (full) {
      const used = k.blocks.reduce((a, b) => a + b.n + 1, 0), dense = used > 70;
      if (k.blocks.length) {
        const r = area('the reef', 'reef' + (dense ? ' dense' : ''));
        if (dense) { const bar = el('fillbar'); const f = el('fill'); f.style.width = `${(100 * used) / (REEF_END - REEF)}%`; bar.append(f); r.before(bar); bar.before(el('memnote', `${used} of ${REEF_END - REEF} boxes in use`)); for (const b of k.blocks) for (let a = b.at; a <= b.at + b.n; a++) r.append(el('dot1' + (a === b.at ? ' head' : ''))); }
        else k.blocks.forEach((b) => { const g = el('blk'); g.append(box(b.at, k.mem.get(b.at), { name: b.shape ? b.shape.name : 'size', cls: 'head' })); for (let i = 1; i <= b.n; i++) g.append(box(b.at + i, k.mem.get(b.at + i), { name: b.shape ? b.shape.fields[i - 1].name : `[${i - 1}]`, cls: 'cell' })); r.append(g); });
      }
      const shown = new Set(); for (const f of k.frames) for (const a of f.vars.values()) { const v = k.mem.get(a); if (v && v.k === 'addr' && v.as === 'text' && v.a >= SHELF && k.len(v) <= 9) shown.add(v.a); }
      if (shelf && shown.size && shown.size < 3 && !dense) { const r = area('carved in stone', 'shelf'); for (const s of shown) { const g = el('blk'); g.append(box(s - 1, k.mem.get(s - 1), { name: 'size', cls: 'head' })); for (let i = 0; i < k.mem.get(s - 1); i++) g.append(box(s + i, k.mem.get(s + i), { name: `[${i}]`, cls: 'cell' })); r.append(g); } }
      h.append(this.svg); this.arrows(at);
    }
    k.touched.clear(); const nu = h.querySelector('.new'); if (nu && h.scrollHeight > h.clientHeight) { const y = nu.offsetTop; if (y < h.scrollTop || y > h.scrollTop + h.clientHeight - 70) h.scrollTop = y - 50; }
  }
  arrows(at) {
    const h = this.host, o = h.getBoundingClientRect(), pos = (n) => { const r = n.querySelector('.val').getBoundingClientRect(); return { x: r.left - o.left + h.scrollLeft, y: r.top - o.top + h.scrollTop, w: r.width, h: r.height }; };
    let s = '', c = 0; const w = h.scrollWidth, hh = h.scrollHeight; this.svg.setAttribute('width', w); this.svg.setAttribute('height', hh); this.svg.setAttribute('viewBox', `0 0 ${w} ${hh}`);
    for (const [a, node] of at) {
      const v = this.k.mem.get(a); if (!v || typeof v !== 'object' || v.k !== 'addr' || !at.has(v.a)) continue; const col = TINT[c++ % TINT.length], p = pos(node), q = pos(at.get(v.a)); node.querySelector('.val').style.color = col;
      let d, tip; const same = Math.abs(p.y - q.y) < 12;
      if (same) { const x1 = p.x + p.w / 2, x2 = q.x + q.w / 2 + (x1 < q.x ? -8 : 8), y = p.y + p.h, dip = 20 + Math.min(16, Math.abs(x1 - x2) / 14); d = `M${x1} ${y - 3} C${x1} ${y + dip} ${x2} ${y + dip} ${x2} ${q.y + q.h + 4}`; tip = `M${x2 - 6} ${q.y + q.h + 10} L${x2} ${q.y + q.h + 1} L${x2 + 6} ${q.y + q.h + 10}Z`; }
      else { const down = q.y > p.y, x1 = p.x + p.w / 2, y1 = down ? p.y + p.h - 2 : p.y + 2, x2 = q.x + q.w / 2, y2 = down ? q.y - 3 : q.y + q.h + 3, m = (y1 + y2) / 2; d = `M${x1} ${y1} C${x1} ${m + (down ? 8 : -8)} ${x2} ${m - (down ? 8 : -8)} ${x2} ${y2 + (down ? -6 : 6)}`; tip = down ? `M${x2 - 6} ${y2 - 9} L${x2} ${y2} L${x2 + 6} ${y2 - 9}Z` : `M${x2 - 6} ${y2 + 9} L${x2} ${y2} L${x2 + 6} ${y2 + 9}Z`; }
      s += `<path d="${d}" fill="none" stroke="#fff6f0" stroke-width="6" opacity=".75"/><path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linecap="round"/><path d="${tip}" fill="${col}"/>`;
    }
    this.svg.innerHTML = s;
  }
}
