// The sea chart: the real coastlines, with the wind blowing over them. It can be pulled around and made bigger. East and west it goes on forever, like the world.
import { RINGS } from './land.js';
import { PORTS } from './world.js';
import { N, B, along } from './route.js';
import { wind, wrap, CURRENTS, BELTS } from './wind.js';
import { INK as K, TAU, dot, rr, shape } from '../two/look.js';
import { ship } from './scenes.js';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  mk = (w, h) => Object.assign(document.createElement('canvas'), { width: Math.max(1, Math.ceil(w)), height: Math.max(1, Math.ceil(h)) });
export class Chart {
  constructor(cv) {
    this.cv = cv;
    this.g = cv.getContext('2d');
    this.x = -10;
    this.y = 25;
    this.z = 4;
    this.bits = Array.from({ length: 300 }, () => ({ x: 0, y: 0, a: 9, n: 0 }));
    this.pic = null;
  }
  // area: the part that is free of buttons
  fit(W, H, d, area) {
    this.W = W;
    this.H = H;
    this.d = d;
    this.area = area || { x: 0, y: 0, w: W, h: H };
    this.min = Math.max(W / 360, this.area.h / (N - B));
    this.set(this.x, this.y, this.z);
    this.pic = null;
  }
  get max() {
    return this.min * 9;
  }
  set(x, y, z) {
    this.z = clamp(z, this.min, this.max);
    const { h } = this.area,
      v = h / 2 / this.z;
    this.x = wrap(x);
    this.y = clamp(y, Math.min(B + v, (N + B) / 2), Math.max(N - v, (N + B) / 2));
  }
  // Where on the screen is this place? The nearest copy of it.
  at(x, y) {
    const { x: ax, y: ay, w, h } = this.area;
    return [ax + w / 2 + wrap(x - this.x) * this.z, ay + h / 2 - (y - this.y) * this.z];
  }
  back(X, Y) {
    const { x: ax, y: ay, w, h } = this.area;
    return [wrap(this.x + (X - ax - w / 2) / this.z), this.y - (Y - ay - h / 2) / this.z];
  }
  zoom(k, X = this.area.x + this.area.w / 2, Y = this.area.y + this.area.h / 2) {
    const [a, b] = this.back(X, Y),
      z = clamp(this.z * k, this.min, this.max);
    this.z = z;
    // what was under the finger stays there
    this.set(a - (X - this.area.x - this.area.w / 2) / z, b + (Y - this.area.y - this.area.h / 2) / z, z);
  }
  // So that all of these places can be seen.
  show(L, pad = 1.35) {
    const x0 = L[0][0],
      xs = L.map(([x]) => wrap(x - x0)),
      ys = L.map((p) => p[1]),
      a = Math.min(...xs),
      b = Math.max(...xs),
      c = Math.min(...ys),
      d = Math.max(...ys);
    this.set(
      x0 + (a + b) / 2,
      (c + d) / 2,
      Math.min(this.area.w / Math.max(14, (b - a) * pad), this.area.h / Math.max(12, (d - c) * pad), this.min * 5),
    );
  }
  // The land is drawn once, a bit bigger than the screen, and then only moved.
  land() {
    const m = 0.35,
      P = this.pic;
    if (
      P &&
      P.z === this.z &&
      Math.abs(wrap(this.x - P.x)) * this.z < this.W * m * 0.95 &&
      Math.abs(this.y - P.y) * this.z < this.H * m * 0.95
    )
      return P;
    const w = this.W * (1 + 2 * m),
      h = this.H * (1 + 2 * m),
      d = this.d * (this.moving ? 0.6 : 1),
      c = mk(w * d, h * d),
      g = c.getContext('2d'),
      z = this.z,
      X = (x) => w / 2 + (this.area.x + this.area.w / 2 - this.W / 2) + (x - this.x) * z,
      Y = (y) => h / 2 + (this.area.y + this.area.h / 2 - this.H / 2) - (y - this.y) * z;
    g.scale(d, d);
    g.lineJoin = 'round';
    const paths = [];
    for (const o of [-360, 0, 360]) {
      if (X(180 + o) < 0 || X(-180 + o) > w) continue;
      const p = new Path2D();
      for (const R of RINGS) {
        for (let i = 0; i < R.length; i++) {
          const a = X(R[i][0] + o),
            b = Y(R[i][1]);
          if (i) p.lineTo(a, b);
          else p.moveTo(a, b);
        }
        p.closePath();
      }
      paths.push(p);
    }
    // shallow water around the coasts
    for (const [q, s] of [
      [Math.max(9, z * 2.6), '#3aa3ad'],
      [Math.max(4, z * 1.1), '#58bfc0'],
    ])
      for (const p of paths) {
        g.strokeStyle = s;
        g.lineWidth = q;
        g.stroke(p);
      }
    for (const p of paths) {
      g.fillStyle = '#f4d18c';
      g.fill(p, 'evenodd');
      g.strokeStyle = K;
      g.lineWidth = Math.min(2.6, 1 + z * 0.12);
      g.stroke(p);
    }
    // green where it rains a lot, white where it is cold
    g.globalCompositeOperation = 'source-atop';
    const G = g.createLinearGradient(0, Y(75), 0, Y(-62));
    for (const [y, s] of [
      [75, 'rgba(255,255,255,.85)'],
      [62, 'rgba(236,244,240,.55)'],
      [50, 'rgba(140,190,110,.5)'],
      [36, 'rgba(190,190,100,.25)'],
      [24, 'rgba(240,190,110,.1)'],
      [8, 'rgba(110,180,90,.55)'],
      [-8, 'rgba(110,180,90,.55)'],
      [-24, 'rgba(230,180,100,.15)'],
      [-40, 'rgba(150,190,110,.45)'],
      [-60, 'rgba(255,255,255,.8)'],
    ])
      G.addColorStop(clamp((75 - y) / 137, 0, 1), s);
    g.fillStyle = G;
    for (const p of paths) g.fill(p, 'evenodd');
    g.globalCompositeOperation = 'source-over';
    return (this.pic = { c, x: this.x, y: this.y, z, w, h });
  }
  // o: { day, c, sel, T, stops, pull, ship: {x, y, dx, dy, n, held}, marks: {port: color}, t, dt, friends, calm }
  draw(o) {
    const g = this.g,
      { W, H, d, z } = this;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.lineCap = g.lineJoin = 'round';
    const top = this.at(0, N)[1],
      low = this.at(0, B)[1],
      sea = g.createLinearGradient(0, top, 0, low);
    for (const [k, s] of [
      [0, '#4a7f9f'],
      [0.25, '#2f8a9c'],
      [0.5, '#23909a'],
      [0.78, '#2a7f96'],
      [1, '#3f6f94'],
    ])
      sea.addColorStop(k, s);
    g.fillStyle = sea;
    g.fillRect(0, 0, W, H);
    // the lines: every 30 degrees, and the equator
    g.strokeStyle = '#ffffff1f';
    g.lineWidth = 1;
    g.beginPath();
    for (let x = -180; x < 180; x += 30) {
      const X = this.at(x, 0)[0];
      g.moveTo(X, 0);
      g.lineTo(X, H);
    }
    for (let y = -60; y <= 60; y += 30) {
      const Y = this.at(0, y)[1];
      g.moveTo(0, Y);
      g.lineTo(W, Y);
    }
    g.stroke();
    g.setLineDash([8, 8]);
    g.strokeStyle = '#ffe9a866';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, this.at(0, 0)[1]);
    g.lineTo(W, this.at(0, 0)[1]);
    g.stroke();
    g.setLineDash([]);
    this.numbers(o);
    if (o.calm !== true) this.streams(o);
    const P = this.land();
    g.drawImage(P.c, W / 2 - P.w / 2 + wrap(P.x - this.x) * z, H / 2 - P.h / 2 - (P.y - this.y) * z, P.w, P.h);
    if (o.calm !== true) this.winds(o);
    if (o.T) this.way(o);
    this.harbors(o);
    if (!o.plain) for (const [s, X, Y] of this.marks) this.text(s, X, Y, 12.5, '#ffffffd8', '#1b4a62c0');
    if (o.ship) this.boat(o);
  }
  // How many degrees each line stands for: north and south along the left side, east and west along the bottom.
  numbers(o) {
    const { x, y, w, h } = this.area,
      g = this.g,
      step = this.z > 9 ? 10 : 30,
      put = (n, a, b) => `${Math.abs(n)}°${n ? ` ${n > 0 ? a : b}` : ''}`;
    if (o.plain) return;
    if (step < 30) {
      g.strokeStyle = '#ffffff14';
      g.lineWidth = 1;
      g.beginPath();
      for (let k = -170; k <= 180; k += 10) {
        const X = this.at(k, 0)[0];
        g.moveTo(X, 0);
        g.lineTo(X, this.H);
      }
      for (let k = -60; k <= 70; k += 10) {
        const Y = this.at(0, k)[1];
        g.moveTo(0, Y);
        g.lineTo(this.W, Y);
      }
      g.stroke();
    }
    this.marks = [];
    for (let k = -60; k <= 70; k += step) {
      const Y = this.at(0, k)[1];
      if (Y > y + 12 && Y < y + h - 34) this.marks.push([put(k, 'N', 'S'), x + 25, Y]);
    }
    for (let k = -180 + step; k <= 180; k += step) {
      const X = this.at(k, 0)[0];
      if (X > x + 60 && X < x + w - 26) this.marks.push([put(k, 'E', 'W'), X, y + h - 12]);
    }
  }
  text(s, X, Y, size, color, line = null, it = '') {
    const g = this.g;
    g.font = `${it} ${it ? 400 : 700} ${size}px Andika, sans-serif`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = Math.max(3, size * 0.28);
      g.strokeText(s, X, Y);
    }
    g.fillStyle = color;
    g.fillText(s, X, Y);
  }
  // Rivers in the sea, and what the winds are called.
  streams(o) {
    const g = this.g,
      z = this.z;
    for (const [name, k, , P] of CURRENTS) {
      const Q = P.map((p) => this.at(...p));
      if (Q.some((q, i) => i && Math.abs(q[0] - Q[i - 1][0]) > this.W * 0.7) || Q.every((q) => q[0] < -60 || q[0] > this.W + 60)) continue;
      g.strokeStyle = name === 'Gulf Stream' || name === 'Kuroshio' || name[0] === 'A' || name[0] === 'B' ? '#ffb48a5c' : '#a8d8ff55';
      if (name === 'Benguela Current') g.strokeStyle = '#a8d8ff55';
      g.lineWidth = Math.max(4, z * 0.9 * k);
      g.setLineDash([z * 2.4, z * 1.6]);
      g.lineDashOffset = -o.t * 9 * k;
      g.beginPath();
      Q.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q)));
      g.stroke();
      g.setLineDash([]);
      if (z > 6) {
        const m = Q[Math.floor(Q.length / 2)];
        this.text(name, m[0], m[1] + z * 1.8, 13, '#ffffffb0', null, 'italic');
      }
    }
    if (z > 2.6)
      for (const [name, x, y] of BELTS) {
        const [X, Y] = this.at(x, y);
        this.text(name, X, Y, clamp(z * 2.6, 11, 19), '#ffffff80', null, 'italic');
      }
  }
  winds(o) {
    const g = this.g,
      { x: ax, y: ay, w, h } = { x: 0, y: 0, w: this.W, h: this.H },
      n = Math.min(this.bits.length, Math.round((w * h) / 2600));
    for (const pass of [0, 1]) {
      g.strokeStyle = pass ? '#ffffffa8' : '#ffffff55';
      g.lineWidth = pass ? 2 : 1.4;
      g.beginPath();
      for (let i = pass; i < n; i += 2) {
        const b = this.bits[i];
        b.a += o.dt * 0.55;
        let [X, Y] = this.at(b.x, b.y);
        if (b.a > 1 || X < ax - 20 || X > ax + w + 20 || Y < ay - 20 || Y > ay + h + 20) {
          [b.x, b.y] = this.back(ax + Math.random() * w, ay + Math.random() * h);
          b.a = Math.random() * 0.4;
          [X, Y] = this.at(b.x, b.y);
        }
        const [u, v] = wind(b.x, b.y, o.day),
          k = Math.min(1, b.a * 5, (1 - b.a) * 5);
        b.x += (u * o.dt * 0.62 * 4) / this.z;
        b.y += (v * o.dt * 0.62 * 4) / this.z;
        g.moveTo(X, Y);
        g.lineTo(X - u * 1.25 * k, Y + v * 1.25 * k);
      }
      g.stroke();
    }
  }
  way(o) {
    const g = this.g,
      T = o.T,
      done = o.gone || 0;
    const line = (from, to, c, w, dash) => {
      g.beginPath();
      let was = null;
      for (const p of T) {
        if (p.d < from - 40 || p.d > to + 40) continue;
        const q = this.at(p.x, p.y);
        if (was && Math.abs(q[0] - was[0]) < this.W * 0.6) g.lineTo(...q);
        else g.moveTo(...q);
        was = q;
      }
      g.strokeStyle = c;
      g.lineWidth = w;
      g.setLineDash(dash || []);
      g.stroke();
      g.setLineDash([]);
    };
    line(done, 1e9, K, 7);
    line(done, 1e9, '#ffe45e', 3.6, [9, 8]);
    if (done) line(0, done, '#ffffff90', 3);
    if (o.pull) {
      // while a finger bends it
      g.strokeStyle = '#fff';
      g.lineWidth = 3;
      g.setLineDash([5, 7]);
      g.beginPath();
      g.moveTo(...o.pull.a);
      g.lineTo(o.pull.X, o.pull.Y);
      g.lineTo(...o.pull.b);
      g.stroke();
      g.setLineDash([]);
      dot(g, o.pull.X, o.pull.Y, 13, '#fff', K, 3);
    }
    if (o.bend) {
      for (const s of o.stops || []) {
        const [X, Y] = this.at(...s);
        dot(g, X, Y, 11, '#ffe45e', K, 3);
      }
      // handles to pull at: in the middle of each piece
      this.grips = this.legs(T, o.stops || []).map((L) => {
        const a = along(T, (L[0] + L[1]) / 2),
          [X, Y] = this.at(a.x, a.y);
        dot(g, X, Y, 10, '#ffffff', K, 3);
        shape(g, `M${X - 4} ${Y}H${X + 4}M${X} ${Y - 4}V${Y + 4}`, null, K, 2.4);
        return { X, Y, i: L[2] };
      });
    }
  }
  // The pieces of the way between two stops: [from, to, number], in miles.
  legs(T, stops) {
    const out = [];
    let a = 0,
      k = 0;
    stops.forEach((s, i) => {
      let best = 1e9,
        at = a;
      for (; k < T.length; k++) {
        const e = Math.hypot(wrap(T[k].x - s[0]), T[k].y - s[1]);
        if (e < best) [best, at] = [e, T[k].d];
        if (e > best + 25) break;
      }
      k = T.findIndex((p) => p.d >= at);
      out.push([a, at, i]);
      a = at;
    });
    out.push([a, T.at(-1).d, stops.length]);
    return out.filter((L) => L[1] - L[0] > 260 || !stops.length);
  }
  harbors(o) {
    const g = this.g,
      z = this.z,
      r = clamp(z * 0.95, 4.5, 9),
      names = [];
    this.pins = [];
    for (const k in PORTS) {
      const p = PORTS[k],
        [X, Y] = this.at(...p.at);
      if (p.hidden && !o.secret && !o.c?.been[k]) continue;
      if (X < -80 || X > this.W + 80 || Y < -30 || Y > this.H + 30) continue;
      const been = o.c?.been[k],
        on = o.sel === k,
        here = o.c?.at === k && !o.ship;
      this.pins.push({ k, X, Y });
      if (on || here) {
        g.beginPath();
        g.arc(X, Y, r + 6 + 1.6 * Math.sin(o.t * 5), 0, TAU);
        g.strokeStyle = on ? '#ffe45e' : '#fff';
        g.lineWidth = 3.4;
        g.stroke();
      }
      dot(g, X, Y, r, o.marks?.[k] || (been ? '#ff6f59' : '#fff6ee'), K, 2.4);
      if (o.c?.home === k) shape(g, `M${X - 4} ${Y + 3}V${Y - 1}L${X} ${Y - 5}L${X + 4} ${Y - 1}V${Y + 3}Z`, '#fff', K, 1.4);
      names.push([k, X, Y, on || here ? 3 : o.marks?.[k] ? 2 : been ? 1 : 0]);
    }
    // names, the important ones first, and none on top of another
    const taken = names.map(([, X, Y]) => [X - r, Y - r, X + r, Y + r]),
      size = clamp(z * 2.3, 12, 17);
    for (const [k, X, Y, w] of names.sort((a, b) => b[3] - a[3])) {
      if (!w && z < this.min * 2.4 && z < 7) continue;
      const s = PORTS[k].name;
      g.font = `700 ${size}px Andika, sans-serif`;
      const tw = g.measureText(s).width;
      for (const [dx, dy] of [
        [0, r + size * 0.72],
        [0, -r - size * 0.72],
        [r + tw / 2 + 5, 0],
        [-r - tw / 2 - 5, 0],
      ]) {
        const b = [X + dx - tw / 2, Y + dy - size * 0.5, X + dx + tw / 2, Y + dy + size * 0.5];
        if (w < 3 && taken.some((q) => q[0] < b[2] && q[2] > b[0] && q[1] < b[3] && q[3] > b[1] && !(q[0] === X - r && q[1] === Y - r)))
          continue;
        taken.push(b);
        this.text(s, X + dx, Y + dy, size, w ? '#fff' : '#ffffffc8', w === 3 ? K : '#2a1838b0');
        break;
      }
    }
    for (const f of o.friends || []) {
      const p = PORTS[f.at];
      if (!p) continue;
      const [X, Y] = this.at(...p.at);
      shape(g, `M${X + 8} ${Y - 6}V${Y - 30}L${X + 28} ${Y - 23}L${X + 8} ${Y - 16}`, '#7fe0c3', K, 2.6);
      if (z > 3) this.text(f.name, X + 22, Y - 39, 12, '#d9fff2', K);
    }
  }
  boat(o) {
    const s = o.ship,
      [X, Y] = this.at(s.x, s.y),
      k = 0.34 + s.n * 0.03;
    this.g.save();
    ship(this.g, X, Y + 5, k, s.n, { t: o.t, flip: s.dx < 0, rot: Math.sin(o.t * 1.6) * 0.06, sails: s.held ? 0.35 : 1, flag: s.flag });
    this.g.restore();
  }
  // What is under this finger: a harbor, a handle, a stop, or the line itself.
  hit(X, Y, touch, o) {
    const near = (L, r) => {
      let b = null,
        d = r;
      for (const p of L) {
        const e = Math.hypot(p.X - X, p.Y - Y);
        if (e < d) [d, b] = [e, p];
      }
      return b;
    };
    const R = touch ? 26 : 15;
    if (o?.bend) {
      const st = near(
        (o.stops || []).map((s, i) => {
          const [a, b] = this.at(...s);
          return { X: a, Y: b, stop: i };
        }),
        R,
      );
      if (st) return st;
      const gr = near(this.grips || [], R);
      if (gr) return { ...gr, grip: true };
    }
    return near(this.pins || [], touch ? 30 : 18);
  }
}
