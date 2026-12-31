// The picture: her body, cut open, on one screen. It lies on its side on a wide screen, and stands up on a tall one.
import { ORGANS, ROADS, HEAD, ARM, MID, NERVE, FAR, half, notch } from './body.js';
import { CELLS, GERMS } from './cells.js';
import { below, above, EXTRA, ROOMS } from './extra.js';
import { above2, EXTRA2 } from './extra2.js';
import { ORGAN, CELL, GERM, sugar, protein, INK, TAU, dot, rr, seg, shape } from './parts.js';

const mk = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
};
const S = Math.sin;
// These only show on days that need them.
const SOMETIMES = ['skin', 'pancreas', 'glands', 'kidney', 'bladder'],
  RARE = new Set(['spine', 'fin', 'arms', ...SOMETIMES]);
// How much room she needs, a little more than she is.
export const BOX = { x0: 20, x1: 2030, y0: 34, y1: 706 };
export class View {
  // under: a second canvas behind the first one, for everything that never moves. It is only drawn when the size changes.
  constructor(cv, under) {
    this.cv = cv;
    this.under = under;
    this.g = cv.getContext('2d');
    this.fx = [];
    this.box = BOX;
    this.look = { skin: '#f2b98c', tail: '#19a7a0', trim: '#7fe0c3', hair: '#4b2a63' };
    this.sel = null;
    this.ping = null;
    this.edge = null;
    this.names = true;
  }
  // area: the part of the canvas that is free, in CSS pixels.
  fit(W, H, area, look = this.look) {
    this.look = look;
    const d = Math.min(2, devicePixelRatio || 1);
    this.d = d;
    this.W = W;
    this.H = H;
    this.cv.width = Math.round(W * d);
    this.cv.height = Math.round(H * d);
    // Both layers get exactly this size, whatever else a style sheet has in mind for one of them. Otherwise the organs do not fit the body.
    for (const c of [this.cv, this.under]) {
      c.style.width = W + 'px';
      c.style.height = H + 'px';
    }
    this.low = area.y + area.h; // nothing below this can be seen
    this.tall = area.h > area.w * 1.05;
    const long = this.tall ? area.h : area.w,
      wide = this.tall ? area.w : area.h,
      a = long / (this.box.x1 - this.box.x0),
      b = wide / (this.box.y1 - this.box.y0);
    this.ku = Math.min(a, b * 1.5);
    this.kv = Math.min(b, a * 1.5);
    this.k = Math.min(this.ku, this.kv) * (0.6 + 0.4 * Math.min(1.35, Math.max(this.ku, this.kv) / Math.min(this.ku, this.kv)));
    this.big = Math.max(1, Math.min(1.45, 0.56 / this.k)); // small screens: bigger cells
    const u = (this.box.x1 - this.box.x0) * this.ku,
      v = (this.box.y1 - this.box.y0) * this.kv;
    this.ox = area.x + (area.w - (this.tall ? v : u)) / 2;
    this.oy = area.y + (area.h - (this.tall ? u : v)) / 2;
    this.still();
    this.sprites();
  }
  at(x, y) {
    return this.tall
      ? [this.ox + (y - this.box.y0) * this.kv, this.oy + (this.box.x1 - x) * this.ku]
      : [this.ox + (x - this.box.x0) * this.ku, this.oy + (y - this.box.y0) * this.kv];
  }
  back(X, Y) {
    return this.tall
      ? [this.box.x1 - (Y - this.oy) / this.ku, this.box.y0 + (X - this.ox) / this.kv]
      : [this.box.x0 + (X - this.ox) / this.ku, this.box.y0 + (Y - this.oy) / this.kv];
  }
  line(P, g = null) {
    const p = g || new Path2D();
    P.forEach(([x, y], i) => {
      const q = this.at(x, y);
      if (i) p.lineTo(...q);
      else p.moveTo(...q);
    });
    return p;
  }
  // The edge of her, all the way around.
  outline() {
    const top = [],
      low = [];
    top.push([46, MID - 118], [28, MID - 190], [26, MID - 256], [38, MID - 292]);
    for (let x = 56; x <= 1650; x += 12) top.push([x, MID - half(x)]);
    const a0 = Math.asin(74 / HEAD.r);
    for (let a = -Math.PI + a0; a <= Math.PI - a0; a += 0.06) top.push([HEAD.x + Math.cos(a) * HEAD.r, HEAD.y + S(a) * HEAD.r]);
    for (let x = 1650; x >= 56; x -= 12) low.push([x, MID + half(x)]);
    low.push([38, MID + 292], [26, MID + 256], [28, MID + 190], [46, MID + 118]);
    for (let x = 50; x <= 118; x += 8) low.push([x, MID + notch(x)]);
    for (let x = 116; x >= 50; x -= 8) low.push([x, MID - notch(x)]);
    return [...top, ...low];
  }
  // Everything that never moves, drawn once.
  still() {
    const c = this.under,
      g = c.getContext('2d'),
      k = this.k,
      L = this.look;
    c.width = Math.round(this.W * this.d);
    c.height = Math.round(this.H * this.d);
    g.scale(this.d, this.d);
    g.lineJoin = g.lineCap = 'round';
    const P = this.outline(),
      body = this.line(P);
    body.closePath();
    this.body = body;
    const stroke = (p, c1, w) => {
      g.strokeStyle = c1;
      g.lineWidth = w;
      g.stroke(p);
    };
    // hair
    g.fillStyle = L.hair;
    g.strokeStyle = INK;
    g.lineWidth = 5 * k;
    const hair = new Path2D();
    const HP = [
      [1700, 190],
      [1640, 150],
      [1560, 168],
      [1510, 118],
      [1600, 70],
      [1740, 96],
      [1880, 120],
      [1976, 210],
      [2016, 330],
      [2016, 420],
      [1970, 540],
      [1880, 622],
      [1740, 646],
      [1600, 670],
      [1510, 622],
      [1560, 572],
      [1640, 590],
      [1700, 550],
    ].map(([x, y]) => this.at(x, y));
    HP.forEach((p, i) => {
      const q = HP[(i + 1) % HP.length],
        m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (!i) hair.moveTo((HP.at(-1)[0] + p[0]) / 2, (HP.at(-1)[1] + p[1]) / 2);
      hair.quadraticCurveTo(p[0], p[1], m[0], m[1]);
    });
    g.fill(hair);
    g.stroke(hair);
    // arms
    for (const s of [1, -1]) {
      const A = ARM.map(([x, y]) => [x, MID + (y - MID) * s]),
        p = new Path2D(),
        q = A.map(([x, y]) => this.at(x, y));
      p.moveTo(...q[0]);
      p.quadraticCurveTo(...q[1], ...q[2]);
      p.lineTo(...q[3]);
      p.lineTo(...q[4]);
      stroke(p, INK, 98 * k);
      stroke(p, L.skin, 88 * k);
      stroke(p, '#7f3358', 62 * k);
      const hand = this.at(1068, MID - 308 * s);
      dot(g, ...hand, 34 * k, L.skin, INK, 5 * k);
    }
    // the body: skin on the outside, and inside of it all that room
    stroke(body, INK, 12 * k);
    const a = this.at(0, 0),
      b = this.at(2000, 0),
      sk = g.createLinearGradient(a[0], a[1], b[0], a[1] === b[1] ? a[1] : b[1]);
    if (this.tall) sk.addColorStop(0, L.tail);
    else sk.addColorStop(0, L.tail);
    sk.addColorStop(0.452, L.tail);
    sk.addColorStop(0.456, L.trim);
    sk.addColorStop(0.468, L.trim);
    sk.addColorStop(0.472, L.skin);
    sk.addColorStop(1, L.skin);
    const inn = g.createLinearGradient(a[0], a[1], b[0], a[1] === b[1] ? a[1] : b[1]);
    inn.addColorStop(0, '#6d2f5c');
    inn.addColorStop(0.5, '#8a3a5e');
    inn.addColorStop(1, '#7f3358');
    g.fillStyle = inn;
    g.fill(body);
    g.save();
    g.clip(body);
    // softer spots, so that it is not one flat color
    for (let i = 0; i < 90; i++) {
      const x = (i * 397) % 1960,
        y = 60 + ((i * 211) % 620),
        q = this.at(x, y);
      g.globalAlpha = 0.1;
      dot(g, q[0], q[1], (16 + ((i * 37) % 34)) * k, i % 3 ? '#c65f7c' : '#4d1d45');
    }
    g.globalAlpha = 1;
    // ribs and hips
    for (const s of [1, -1])
      for (const x of [1330, 1400, 1470, 1540]) {
        const p = new Path2D(),
          q = [
            [x + 26, NERVE],
            [x + 6, MID - s * (half(x) - 60) * 0.7],
            [x - 24, MID - s * (half(x - 24) - 30)],
          ].map((r) => this.at(...r));
        p.moveTo(...q[0]);
        p.quadraticCurveTo(...q[1], ...q[2]);
        g.globalAlpha = 0.24;
        stroke(p, '#fff0d6', 15 * k);
        g.globalAlpha = 1;
      }
    stroke(body, sk, 34 * k);
    stroke(body, INK, 4 * k);
    g.restore();
    // the spine, with the big nerve in it
    for (let x = 640; x < 1660; x += 34) {
      const [X, Y] = this.at(x, NERVE);
      g.globalAlpha = 0.55;
      if (this.tall) rr(g, X - 13 * k, Y - 12 * k, 26 * k, 24 * k, 6 * k, '#fff0d6');
      else rr(g, X - 12 * k, Y - 13 * k, 24 * k, 26 * k, 6 * k, '#fff0d6');
      g.globalAlpha = 1;
    }
    const nerve = this.line([
      [1720, 340],
      [1660, 306],
      [1600, NERVE],
      [FAR, NERVE],
    ]);
    stroke(nerve, '#7a4a1a', 9 * k);
    stroke(nerve, '#ffd45e', 5.5 * k);
    // roads: everything dark first, so that they join up
    const all = [...Object.values(ROADS.out), ...Object.values(ROADS.back), ...ROADS.lungs],
      path = new Map(all.map((r) => [r, this.line(r.pts)])),
      tint = { out: '#d8283f', back: '#5a55c8', door: '#8d5ab8' };
    const lymph = Object.values(ROADS.lymph).map((r) => this.line(r.pts));
    for (const p of lymph) {
      g.setLineDash([2 * k, 13 * k]);
      stroke(p, '#b6e08a', 7 * k);
      g.setLineDash([]);
    }
    const w = 17;
    for (const r of all) stroke(path.get(r), INK, (w + 9) * k);
    for (const r of Object.values(ROADS.back)) stroke(path.get(r), tint[r.kind], w * k);
    for (const r of ROADS.lungs) stroke(path.get(r), '#a04aa8', w * k);
    for (const r of Object.values(ROADS.out)) stroke(path.get(r), tint.out, w * k);
  }
  // One picture for each of them, and then they only have to be copied. Two poses, so that they wriggle.
  sprites() {
    const d = this.d;
    this.sp = {};
    const make = (id, f, r, scale) => {
      const px = r * scale * d,
        c = mk(px * 2 + 4, px * 2 + 4),
        g = c.getContext('2d');
      g.translate(c.width / 2, c.height / 2);
      g.scale(scale * d, scale * d);
      f(g);
      this.sp[id] = { c, w: c.width / d, h: c.height / d };
    };
    const k = this.k,
      b = k * this.big;
    for (const [id, f, r] of [
      ['macro', CELL.macro, 32],
      ['neutro', CELL.neutro, 19],
      ['plate', CELL.plate, 14],
      ['bcell', CELL.bcell, 30],
      ['mender', CELL.mender, 22],
      ['rod', GERM.rod, 20],
      ['slick', GERM.slick, 24],
      ['nest', GERM.nest, 38],
      ...EXTRA,
      ...EXTRA2,
    ])
      for (let i = 0; i < 4; i++) make(id + i, (g) => f(g, 0.7 + i * 1.57), r, b);
    for (const [id, f, r] of ROOMS) for (let i = 0; i < 2; i++) make(id + i, (g) => f(g, 0.7 + i * 1.57), r, b);
    make('red', (g) => CELL.red(g, 0, true), 13, b);
    make('blue', (g) => CELL.red(g, 0, false), 13, b);
    make('sugar', sugar, 11, b);
    make('protein', protein, 14, b);
    const R = {
      brain: 120,
      heart: 84,
      lungs: 70,
      liver: 72,
      stomach: 70,
      gut: 90,
      marrow: 84,
      node: 46,
      spine: 48,
      tail: 180,
      fin: 66,
      arms: 62,
      skin: 62,
      pancreas: 66,
      kidney: 60,
      glands: 66,
      bladder: 56,
    };
    this.R = R;
    this.moods = {};
    this.organ = (id, m) => {
      const key = id + '/' + m;
      if (!this.sp[key]) make(key, (g) => ORGAN[id](g, 1.3, m), R[id], id === 'tail' ? k * 0.92 : k);
      return this.sp[key];
    };
  }
  put(s, X, Y, rot = 0, sx = 1, sy = sx) {
    const g = this.g;
    if (!s) return;
    if (!rot && sx === 1 && sy === 1) return g.drawImage(s.c, X - s.w / 2, Y - s.h / 2, s.w, s.h);
    g.save();
    g.translate(X, Y);
    if (rot) g.rotate(rot);
    g.scale(sx, sy);
    g.drawImage(s.c, -s.w / 2, -s.h / 2, s.w, s.h);
    g.restore();
  }
  // What just happened, for a moment.
  add(k, x, y, o = {}) {
    if (this.fx.length < 70) this.fx.push({ k, x, y, t: 0, ...o });
  }
  words(text, X, Y, size, color = '#fff6f0') {
    const g = this.g;
    g.font = `700 ${size}px Andika, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineJoin = 'round';
    g.strokeStyle = INK;
    g.lineWidth = Math.max(3, size * 0.3);
    g.strokeText(text, X, Y);
    g.fillStyle = color;
    g.fillText(text, X, Y);
  }
  // w: the world. a: how far it is on its way to the next step, 0 to 1. t: seconds. ui: { sel, usable, point }
  draw(w, a, t, dt, ui) {
    const g = this.g,
      k = this.k,
      b = this.big;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, this.cv.width, this.cv.height);
    g.setTransform(this.d, 0, 0, this.d, 0, 0);
    g.lineCap = g.lineJoin = 'round';
    const mid = (u) => this.at((u.px ?? u.x) + (u.x - (u.px ?? u.x)) * a, (u.py ?? u.y) + (u.y - (u.py ?? u.y)) * a);
    if (ui.only?.size === 0) return void (above2(this, w, t), this.effects(dt, w));
    this.nerves(w, t);
    // places where somebody could be sent, and the hole in her skin
    for (const h of w.wounds) this.wound(h, t);
    below(this, w);
    // organs
    const ache = w.germs.length > 40;
    const seen = ui.usable;
    this.usable = seen;
    this.only = ui.only;
    for (const id of [
      'fin',
      'arms',
      'tail',
      'liver',
      'stomach',
      'gut',
      'marrow',
      'node',
      'spine',
      'lungs',
      'heart',
      'brain',
      ...SOMETIMES,
    ]) {
      if (((ui.only && !ui.only.has(id)) || RARE.has(id)) && !seen.has(id)) continue;
      const o = ORGANS[id],
        s = this.R[id];
      let z = 1,
        m = 'ok',
        z2 = 1;
      if (id === 'heart') {
        const p = (w.beat * 1.15) % 1;
        z = 1 + 0.11 * Math.exp(-p * 7) + 0.06 * Math.exp(-Math.abs(p - 0.28) * 14);
        m = ache ? 'sad' : 'wow';
      } else if (id === 'lungs') {
        z = 1 + 0.045 * S(w.beat * 1.7);
        m = 'happy';
      } else if (id === 'gut') {
        m = w.seats ? (w.seats.some((q) => q.who === 'cramp') ? 'sad' : 'happy') : w.inGut.length ? 'happy' : 'sad';
        if (w.seats) z = 0.8;
        z2 = 1 + (w.inGut.length && w.organs.gut.o2 > 0 ? 0.03 * S(t * 5) : 0);
      } else if (id === 'stomach') {
        m = w.stomach.length ? 'happy' : 'ok';
        z2 = 1 + (w.stomach.length ? 0.04 * S(t * 4) : 0);
      } else if (id === 'marrow') m = w.organs.marrow.queue.length ? 'happy' : 'sleep';
      else if (id === 'node') m = 'ok';
      else if (id === 'spine') m = w.relay ? 'happy' : 'sleep';
      else if (id === 'brain') m = w.fever ? 'dizzy' : ache ? 'wow' : 'cross';
      else if (id === 'liver') m = w.call ? 'happy' : 'sleep';
      else if (id === 'pancreas' || id === 'glands') m = w.sugar > 40 || w.sugar < 6 ? 'wow' : 'happy';
      else if (id === 'bladder') {
        m = w.bag > w.full * 0.75 ? 'wow' : 'ok';
        z = 0.78 + 0.4 * Math.min(1, w.bag / w.full);
      } else if (id === 'kidney') m = 'happy';
      else if (id === 'skin') m = w.core < w.want - 0.8 || w.core > w.want + 0.8 ? 'wow' : 'happy';
      else if (id === 'fin' || id === 'arms') m = w.nap?.[id]?.out ? 'sleep' : 'ok';
      else if (id === 'tail') {
        m = w.burst > 0 ? 'cross' : 'ok';
        z2 = 1 + Math.min(0.09, (w.pace || 0) * 0.02) * S(t * (4 + (w.pace || 0)));
        if (w.shake) z2 = 1 + 0.05 * S(t * 45);
      }
      const spots = o.twin ? [[o.x, o.y], o.twin] : [[o.x, o.y]];
      spots.forEach(([x, y], i) => {
        const [X, Y] = this.at(x, y),
          on = ui.sel?.organ === id;
        if (on || ui.point?.organ === id) {
          g.globalAlpha = on ? 1 : 0.55 + 0.45 * S(t * 6);
          this.ring(X, Y, (id === 'tail' ? 110 : o.r + 16) * k, on ? '#fff' : '#ffe45e', id === 'tail');
          g.globalAlpha = 1;
        }
        const rot = id === 'tail' && this.tall ? -Math.PI / 2 : 0;
        this.put(this.organ(id, m), X, Y, rot, z * (i ? -1 : 1), z * z2);
      });
      if (seen.has(id) && !ui.quiet) this.tag(id, w, o, ui);
    }
    // roads again, only the cells in them
    for (const c of w.reds) {
      if (c.leg === 'wait') continue;
      const [X, Y] = mid(c),
        q = c.off * 4.5 * k;
      if (c.fresh) dot(g, X + (this.tall ? q : 0), Y + (this.tall ? 0 : q), 17 * k * b, '#ffe45e88');
      this.put(this.sp[c.o2 ? 'red' : 'blue'], X + (this.tall ? q : 0), Y + (this.tall ? 0 : q));
    }
    for (const s of w.shots) {
      const [X, Y] = this.at(s.x ?? 960, s.y ?? 446);
      if (s.k === 'food') this.put(this.sp[s.sugar >= s.protein ? 'sugar' : 'protein'], X, Y);
      else {
        g.strokeStyle = INK;
        g.lineWidth = 6 * k * b;
        this.ygrec(X, Y, 11 * k * b, t * 5 + s.x);
        g.strokeStyle = '#ffe45e';
        g.lineWidth = 3.2 * k * b;
        this.ygrec(X, Y, 11 * k * b, t * 5 + s.x);
      }
    }
    above(this, w, t);
    above2(this, w, t);
    // germs
    for (const G of w.germs) {
      if (!w.lit(G)) continue;
      const [X, Y] = mid(G),
        r = GERMS[G.k].r * k * b,
        i = Math.floor(t * 3 + G.seed * 4) % 4;
      this.put(this.sp[G.k + i], X, Y, G.k === 'nest' ? 0 : S(t * 2 + G.seed * 9) * 0.5, G.held ? 0.92 : 1);
      if (G.stuck)
        for (let j = 0; j < 4; j++) {
          const q = j * 1.57 + G.seed * 6;
          g.strokeStyle = '#ffe45e';
          g.lineWidth = 3 * k * b;
          g.beginPath();
          g.moveTo(X + Math.cos(q) * r, Y + S(q) * r);
          g.lineTo(X + Math.cos(q) * r * 1.6, Y + S(q) * r * 1.6);
          g.stroke();
        }
      if (G.k === 'nest' && G.hp < GERMS.nest.hp) this.bar(X, Y - r * 1.35, r * 1.7, G.hp / GERMS.nest.hp, '#ff6f59');
    }
    // hers
    const mine = new Map();
    for (const u of w.units) {
      const [X, Y] = mid(u),
        i = Math.floor(t * 3 + u.seed * 4) % 4,
        m = mine.get(u.sq) || { n: 0, x: 0, y: 0, tag: null };
      m.n++;
      m.x += X;
      m.y += Y;
      m.tag ||= u.tag;
      mine.set(u.sq, m);
      if (ui.sel?.squad === u.sq || (ui.sel?.all && (CELLS[u.k].bite || CELLS[u.k].shoots)))
        dot(g, X, Y, (CELLS[u.k].r + 6) * k * b, '#ffffff66', '#fff', 2);
      this.put(this.sp[u.k + i], X, Y, 0, (u.dir || 1) * (u.road ? 0.86 : 1) * (u.bites ? 1.12 : 1), u.road ? 0.86 : u.bites ? 0.92 : 1);
      if (u.mending && Math.random() < 0.1) this.add('spark', u.x, u.y - 8, { c: '#ffd45e' });
    }
    if (w.nerve < 1) this.fog(w, t);
    // little flags over the squads, so that a finger finds them
    this.flags = [];
    for (const s of w.squads) {
      const m = mine.get(s.id);
      if (!m) continue;
      let X = m.x / m.n,
        Y = m.y / m.n - (CELLS[s.k].r + 20) * k * b;
      // flags do not hide each other
      for (const f of this.flags)
        if (Math.abs(f.X - X) < 26 && Math.abs(f.Y - Y) < 20) {
          X = f.X + 28;
          Y = f.Y;
        }
      const on = ui.sel?.squad === s.id,
        ask = ui.point?.squad === s.k;
      this.flags.push({ id: s.id, X, Y, cx: m.x / m.n, cy: m.y / m.n });
      if (on) {
        const [tx, ty] = this.at(s.x, s.y);
        if (Math.hypot(tx - m.x / m.n, ty - m.y / m.n) > 30) {
          g.setLineDash([5, 7]);
          g.strokeStyle = '#ffffffaa';
          g.lineWidth = 2.5;
          g.beginPath();
          g.moveTo(m.x / m.n, m.y / m.n);
          g.lineTo(tx, ty);
          g.stroke();
          g.setLineDash([]);
        }
      }
      const c = {
        macro: '#d8c4ff',
        neutro: '#fff6d2',
        plate: '#ffd24a',
        bcell: '#8fd0ff',
        mender: '#6fe0c0',
        tcell: '#ff8fb0',
        calmer: '#b9f0d0',
        breaker: '#ff9f5a',
        builder: '#8fd0ff',
      }[s.k];
      if (ask) {
        g.globalAlpha = 0.55 + 0.45 * S(t * 6);
        this.ring(X, Y, 19, '#ffe45e');
        g.globalAlpha = 1;
      }
      rr(g, X - 13, Y - 10, 26, 20, 8, on ? '#fff' : c, INK, on ? 3.5 : 2.5);
      g.font = '700 13px Andika, sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = INK;
      g.fillText(m.n, X, Y + 1);
      if (m.tag) {
        dot(g, X + 14, Y - 10, 8, '#b04ad8', '#fff', 2);
        g.fillStyle = '#fff';
        g.font = '700 12px Andika, sans-serif';
        g.fillText('!', X + 14, Y - 9.5);
      }
    }
    // a finger is pulling a squad somewhere
    if (this.pull) {
      const f = this.flags.find((q) => q.id === this.pull.id);
      if (f) {
        g.setLineDash([6, 8]);
        g.strokeStyle = '#fff';
        g.lineWidth = 4;
        g.beginPath();
        g.moveTo(f.cx, f.cy);
        g.lineTo(this.pull.X, this.pull.Y);
        g.stroke();
        g.setLineDash([]);
        this.ring(this.pull.X, this.pull.Y, 20, '#fff');
      }
    }
    if (ui.point?.at) {
      const [X, Y] = this.at(...ui.point.at);
      g.globalAlpha = 0.55 + 0.45 * S(t * 6);
      this.ring(X, Y, 60 * k, '#ffe45e');
      g.globalAlpha = 1;
    }
    this.effects(dt, w);
  }
  ring(X, Y, r, c, wide) {
    const g = this.g;
    g.beginPath();
    if (wide) g.ellipse(X, Y, this.tall ? r : r * 1.65, this.tall ? r * 1.65 : r, 0, 0, TAU);
    else g.arc(X, Y, r, 0, TAU);
    g.strokeStyle = INK;
    g.lineWidth = 8;
    g.stroke();
    g.strokeStyle = c;
    g.lineWidth = 4;
    g.stroke();
  }
  ygrec(X, Y, r, a) {
    const g = this.g,
      p = (q, m) => [X + Math.cos(a + q) * m, Y + S(a + q) * m];
    g.beginPath();
    g.moveTo(...p(Math.PI, r));
    g.lineTo(X, Y);
    g.lineTo(...p(0.7, r * 0.9));
    g.moveTo(X, Y);
    g.lineTo(...p(-0.7, r * 0.9));
    g.stroke();
  }
  bar(X, Y, w, v, c) {
    const g = this.g;
    rr(g, X - w / 2, Y - 3.5, w, 7, 3.5, '#2a1838cc');
    if (v > 0.02) rr(g, X - w / 2 + 1, Y - 2.5, (w - 2) * Math.min(1, v), 5, 2.5, c);
  }
  // Its name, how much blood it gets, and how far it is with what it makes.
  tag(id, w, o, ui) {
    const size = Math.max(11, Math.min(17, 22 * this.k)),
      dy =
        (id === 'gut' && w.seats
          ? 2
          : {
              tail: 0,
              brain: 62,
              gut: 74,
              marrow: 44,
              node: 42,
              spine: -44,
              heart: 66,
              lungs: 0,
              liver: 60,
              stomach: 60,
              fin: 34,
              arms: 20,
              skin: 56,
              pancreas: 44,
              kidney: 66,
              glands: 58,
              bladder: -66,
            }[id]) * this.k,
      // on a tall screen the names stand next to each other the other way
      [X, Y] = this.at(o.x, o.y),
      y = Y + dy + (id === 'spine' ? -size * 0.5 : size * 0.55),
      q = w.organs[id],
      g = this.g;
    if (id !== 'tail') this.words(o.name, X, y, size);
    if (!q || id === 'brain') return;
    const Yp = id === 'tail' ? Y : y + size * (id === 'spine' ? -1 : 0.98),
      r = Math.max(3.2, 5.6 * this.k),
      idle = !w.works(id) && q.o2 < 1;
    if (id === 'tail') this.words(o.name, X, Y - size * 0.7, size);
    for (let i = 0; i < 3; i++)
      dot(
        g,
        X + (i - 1) * r * 2.9,
        Yp + (id === 'tail' ? size * 0.55 : 0),
        r,
        i < q.lvl ? (idle ? '#c98a96' : '#ff3f4f') : '#4a1f45',
        INK,
        2,
      );
    const j = q.queue[0] || (id === 'node' && w.study && { left: w.study.of - w.study.done, of: w.study.of });
    if (j) this.bar(X, Y - (o.r + 12) * this.k, 70 * Math.max(0.6, this.k), 1 - j.left / j.of, '#ffe45e');
  }
  // A tear in the skin, with the sea coming in. The scab grows in from both ends.
  wound(h, t) {
    const g = this.g,
      k = this.k,
      s = h.y < MID ? -1 : 1,
      edge = (x) => this.at(x, MID + s * (half(x) - 8)),
      [X, Y] = edge(h.x),
      [ax, ay] = edge(h.x - 16),
      [bx, by] = edge(h.x + 16),
      q = h.open / h.size,
      [ix, iy] = this.at(h.x + 30, h.y - s * 60),
      r = 62 * k,
      into = Math.atan2(iy - Y, ix - X);
    g.save();
    g.translate(X, Y);
    g.save();
    g.rotate(Math.atan2(by - ay, bx - ax));
    g.beginPath();
    for (let i = 0; i <= 16; i++) {
      const u = -1 + i / 8;
      g.lineTo(u * r, -(1 - u * u) * 30 * k - (i % 2 ? 7 : 0) * k);
    }
    for (let i = 16; i >= 0; i--) {
      const u = -1 + i / 8;
      g.lineTo(u * r, (1 - u * u) * 30 * k + (i % 2 ? 7 : 0) * k);
    }
    g.closePath();
    g.fillStyle = '#c3203c';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 4 * k;
    g.stroke();
    if (q > 0) {
      g.beginPath();
      g.ellipse(0, 0, r * 0.82 * (0.25 + 0.75 * q), 17 * k * (0.4 + 0.6 * q), 0, 0, TAU);
      g.fillStyle = '#2f9ab0';
      g.fill();
      g.strokeStyle = '#7a1030';
      g.lineWidth = 3 * k;
      g.stroke();
    }
    const n = Math.round((1 - q) * 14);
    for (let i = 0; i < n; i++) {
      const d = i % 2 ? 1 : -1,
        u = 1 - (Math.floor(i / 2) + 0.4) / 7;
      dot(g, d * u * r * 0.86, S(i * 2.3) * 9 * k, 12 * k, i % 3 ? '#d98a2a' : '#b86a1e', INK, 2.5 * k);
    }
    g.restore();
    if (q > 0)
      for (let i = 0; i < 5; i++) {
        const u = (t * 0.7 + i / 5) % 1;
        g.globalAlpha = (1 - u) * 0.9;
        dot(g, Math.cos(into + (i - 2) * 0.28) * u * 90 * k, S(into + (i - 2) * 0.28) * u * 90 * k, (4 + (i % 3) * 2) * k, '#9fe6f0');
        g.globalAlpha = 1;
      }
    g.restore();
    if (q > 0) this.bar(X, Y + 52 * k, 74 * Math.max(0.55, k), 1 - q, '#ffd24a');
  }
  nerves(w, t) {
    const g = this.g,
      k = this.k,
      whole = (P) => {
        const p = this.line(P);
        g.strokeStyle = '#7a4a1a';
        g.lineWidth = 9 * k;
        g.stroke(p);
        g.strokeStyle = '#ffd45e';
        g.lineWidth = 5.5 * k;
        g.stroke(p);
      },
      Y = (x) => (x > 480 ? NERVE + ((FAR - x) / 132) * 18 : NERVE + 18 + ((480 - x) / 310) * 16),
      cut = Math.max(170, w.edge()),
      P = [];
    for (let x = FAR; x > cut; x -= 20) P.push([x, Y(x)]);
    P.push([cut, Y(cut)]);
    if (w.nerve < 1) {
      const p = this.line(
        Array.from({ length: 24 }, (_, i) => {
          const x = cut - ((cut - 170) * i) / 23;
          return [x, Y(x) + (i % 2 ? 5 : -5)];
        }),
      );
      g.setLineDash([6 * k, 12 * k]);
      g.strokeStyle = '#c9a7b8';
      g.lineWidth = 4 * k;
      g.stroke(p);
      g.setLineDash([]);
    }
    if (P.length > 1) whole(P);
    if (w.nerve < 1) {
      const [X, Z] = this.at(cut, Y(cut));
      dot(g, X, Z, (7 + 3 * S(t * 7)) * k, '#fff6a0');
    }
    for (const m of w.msgs) {
      const [X, Z] = this.at(m.x, m.x > FAR ? NERVE : Y(m.x)),
        c = { ouch: '#ff5a4a', pull: '#7fe0ff', reflex: '#9bff8a' }[m.k];
      dot(g, X, Z, 26 * k, c + '55');
      dot(g, X, Z, 14 * k, c, '#fff', 3);
    }
  }
  // It is dark where she feels nothing.
  fog(w, t) {
    const q = 5,
      c = (this.dim ||= mk(1, 1));
    // only as much of the screen as is dark
    const e = Math.max(60, w.edge()),
      [ax, ay] = this.at(this.box.x0, this.box.y0),
      [bx, by] = this.at(e + 12, this.box.y1),
      X0 = Math.max(0, Math.floor(Math.min(ax, bx) / q)),
      Y0 = Math.max(0, Math.floor(Math.min(ay, by) / q)),
      W = Math.ceil(Math.max(ax, bx) / q) - X0 + 1,
      H = Math.ceil(Math.max(ay, by) / q) - Y0 + 1;
    if (c.width < W || c.height < H) {
      c.width = W;
      c.height = H;
    }
    const g = c.getContext('2d');
    // the dark changes slowly
    if (t - (this.dimmed || -9) > 0.07 || t < this.dimmed) {
      this.dimmed = t;
      g.globalCompositeOperation = 'source-over';
      g.clearRect(0, 0, W, H);
      g.save();
      g.scale(1 / q, 1 / q);
      g.translate(-X0 * q, -Y0 * q);
      const a = this.at(e - 50, 0),
        b = this.at(e + 10, 0),
        f = g.createLinearGradient(a[0], this.tall ? a[1] : 0, b[0], this.tall ? b[1] : 0);
      if (this.tall) {
        f.addColorStop(0, 'rgba(22,8,44,.9)');
        f.addColorStop(1, 'rgba(22,8,44,0)');
      } else {
        f.addColorStop(0, 'rgba(22,8,44,.9)');
        f.addColorStop(1, 'rgba(22,8,44,0)');
      }
      g.fillStyle = f;
      g.fill(this.body);
      g.globalCompositeOperation = 'destination-out';
      for (const u of w.units) {
        if (u.road || u.x > e + 60) continue;
        const [X, Y] = this.at(u.x, u.y),
          r = 130 * this.k,
          z = g.createRadialGradient(X, Y, r * 0.35, X, Y, r);
        z.addColorStop(0, 'rgba(0,0,0,.95)');
        z.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = z;
        g.fillRect(X - r, Y - r, r * 2, r * 2);
      }
      g.restore();
    }
    this.g.drawImage(c, 0, 0, W, H, X0 * q, Y0 * q, W * q, H * q);
    // pins and needles
    for (let i = 0; i < 9; i++) {
      const x = 90 + ((i * 173) % Math.max(60, e - 110)),
        y = 250 + ((i * 97 + Math.floor(t * 1.3 + i * 0.4) * 61) % 240),
        z = (t * 1.3 + i * 0.4) % 1;
      if (z > 0.35 || x > e - 40) continue;
      const [X, Y] = this.at(x, y);
      this.g.globalAlpha = 1 - z / 0.35;
      seg(this.g, X - 5, Y, X + 5, Y, '#fff', 1.6);
      seg(this.g, X, Y - 5, X, Y + 5, '#fff', 1.6);
      this.g.globalAlpha = 1;
    }
  }
  effects(dt) {
    const g = this.g,
      k = this.k * this.big;
    for (const f of this.fx) {
      f.t += dt;
      const [X, Y] = this.at(f.x, f.y),
        life = { go: 0.6, word: 1.6 }[f.k] || 0.55,
        u = f.t / life;
      if (u >= 1) {
        f.over = true;
        continue;
      }
      g.globalAlpha = 1 - u;
      if (f.k === 'pop')
        for (let i = 0; i < 6; i++) {
          const a = i * 1.047 + f.x;
          dot(g, X + Math.cos(a) * u * 26 * k, Y + S(a) * u * 26 * k, 5 * k * (1 - u), f.c);
        }
      else if (f.k === 'go') {
        g.strokeStyle = '#fff';
        g.lineWidth = 3;
        g.beginPath();
        g.arc(X, Y, 8 + u * 22, 0, TAU);
        g.stroke();
      } else if (f.k === 'spark') dot(g, X + S(f.x + f.t * 20) * 8 * k, Y - u * 22 * k, 3.4 * k, f.c);
      else if (f.k === 'word') this.words(f.text, X, Y - u * 26, f.size || 15, f.c || '#fff6f0');
      g.globalAlpha = 1;
    }
    this.fx = this.fx.filter((f) => !f.over);
  }
  // What is under this finger? First the little flags, then the organs, and then whoever stands around. ordering: a squad is waiting for an order, so only a flag counts.
  hit(X, Y, touch, ordering) {
    const close = (at, r) => {
      let best = null,
        d = r;
      for (const f of this.flags || []) {
        const q = at(f);
        if (q < d) [d, best] = [q, { squad: f.id }];
      }
      return best;
    };
    return (
      close((f) => Math.hypot(f.X - X, f.Y - Y), touch ? 17 : 14) ||
      (ordering ? null : this.organAt(X, Y, 0.85) || close((f) => Math.hypot(f.cx - X, f.cy - Y), touch ? 32 : 22) || this.organAt(X, Y))
    );
  }
  organAt(X, Y, k = 0) {
    for (const id of [
      ...SOMETIMES,
      'spine',
      'node',
      'fin',
      'arms',
      'heart',
      'marrow',
      'stomach',
      'liver',
      'gut',
      'lungs',
      'brain',
      'tail',
    ]) {
      if (((this.only && !this.only.has(id)) || RARE.has(id)) && this.usable && !this.usable.has(id)) continue;
      const o = ORGANS[id];
      for (const [x, y] of o.twin ? [[o.x, o.y], o.twin] : [[o.x, o.y]]) {
        const [a, b] = this.at(x, y),
          r = k ? o.r * k * this.k : Math.max(24, (o.r + 10) * this.k),
          long = id === 'tail' ? 1.6 : 1,
          dx = (X - a) / (this.tall ? 1 : long),
          dy = (Y - b) / (this.tall ? long : 1);
        if (Math.hypot(dx, dy) < r) return { organ: id };
      }
    }
    return null;
  }
}
