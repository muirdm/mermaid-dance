// A small synthesizer. It writes a whole looping track into memory, so there are no audio files to download.
// Everything wraps: a note that rings past the end carries on at the beginning, which makes the loop seamless.
export const SR = 32000;
const TAU = Math.PI * 2,
  hz = (m) => 440 * 2 ** ((m - 69) / 12);
const NAMES = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
export const midi = (n) => (typeof n === 'number' ? n : NAMES[n[0]] + (n[1] === '#' ? 1 : 0) + 12 * (+n.at(-1) + 1));
export function dice(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- instruments: (frequency, seconds) to samples ---------- */
// A struck thing: a stack of pure tones that each fade at their own speed.
const struck =
  (parts, { attack = 0.003, bend = 0 } = {}) =>
  (f) => {
    const ring = Math.max(...parts.map((p) => p[2])) * 6.2,
      out = new Float32Array(Math.ceil(ring * SR));
    for (const [ratio, amp, fade] of parts) {
      if (f * ratio > SR * 0.42) continue;
      const n = Math.min(out.length, Math.ceil(fade * 6.2 * SR)),
        k = Math.exp(-1 / (fade * SR));
      let e = amp,
        p = 0;
      const w = (TAU * f * ratio) / SR;
      for (let i = 0; i < n; i++) {
        out[i] += Math.sin(p) * e;
        e *= k;
        p += bend ? w * (1 + bend * Math.exp(-i / (0.03 * SR))) : w;
      }
    }
    const a = attack * SR;
    for (let i = 0; i < a; i++) out[i] *= i / a;
    return out;
  };
// A held thing: any mix of harmonics, with a swell at the front and a fade at the back.
const held =
  (harm, { attack = 0.01, release = 0.08, decay = 0, sustain = 1, wob = 0, rate = 5, wait = 0.2, top = 9000 } = {}) =>
  (f, secs) => {
    const T = 2048,
      tab = new Float32Array(T + 1);
    harm.forEach((a, i) => {
      const n = i + 1;
      if (a && f * n < Math.min(top, SR * 0.45)) for (let j = 0; j <= T; j++) tab[j] += a * Math.sin((TAU * n * j) / T);
    });
    const hold = secs * SR,
      n = Math.ceil(hold + release * SR * 4),
      out = new Float32Array(n),
      at = attack * SR,
      rl = Math.exp(-1 / (release * SR));
    let p = 0,
      tail = 1;
    for (let i = 0; i < n; i++) {
      const v = wob ? 1 + wob * Math.sin((TAU * rate * i) / SR) * Math.min(1, Math.max(0, (i / SR - wait) * 3)) : 1;
      p += (T * f * v) / SR;
      while (p >= T) p -= T;
      const j = p | 0;
      let e = i < at ? i / at : 1;
      if (decay) e *= sustain + (1 - sustain) * Math.exp(-i / (decay * SR));
      if (i > hold) {
        tail *= rl;
        e *= tail;
      }
      out[i] = (tab[j] + (tab[j + 1] - tab[j]) * (p - j)) * e;
    }
    return out;
  };
const pulse = (duty, n = 40) => Array.from({ length: n }, (_, i) => (2 / ((i + 1) * Math.PI)) * Math.sin(Math.PI * (i + 1) * duty));
const roll = (pow, n = 24, odd = false) => Array.from({ length: n }, (_, i) => (odd && i % 2 ? 0 : 1 / (i + 1) ** pow));
const wide = (inst, cents) => (f, s) => {
  const d = 2 ** (cents / 1200),
    a = inst(f * d, s),
    b = inst(f / d, s),
    c = inst(f, s),
    n = Math.min(a.length, b.length, c.length),
    L = new Float32Array(n),
    R = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    L[i] = a[i] * 0.7 + c[i] * 0.45;
    R[i] = b[i] * 0.7 + c[i] * 0.45;
  }
  return [L, R];
};
const keys = (f, secs) => {
  // an electric piano with soft hammers
  const n = Math.ceil((secs + 0.5) * SR),
    out = new Float32Array(n),
    w = (TAU * f) / SR,
    hold = secs * SR;
  for (let i = 0; i < n; i++) {
    const t = i / SR,
      e =
        Math.min(1, i / 90) *
        (0.35 * Math.exp(-t * 3.5) + 0.65 * Math.exp(-t * 0.85)) *
        (i > hold ? Math.exp(-(i - hold) / (0.11 * SR)) : 1);
    out[i] = e * (Math.sin(w * i + (0.25 + 1.1 * Math.exp(-t * 5)) * Math.sin(w * i)) + 0.05 * Math.exp(-t * 16) * Math.sin(w * 7 * i));
  }
  return out;
};
export const INST = {
  beep: held(pulse(0.25), { attack: 0.004, release: 0.03, decay: 0.16, sustain: 0.5, wob: 0.006, rate: 5.5, top: 6500 }),
  boop: held(pulse(0.5), { attack: 0.004, release: 0.03, decay: 0.12, sustain: 0.45, wob: 0.006, top: 5500 }),
  blip: held(pulse(0.125), { attack: 0.003, release: 0.02, decay: 0.07, sustain: 0.12, top: 6000 }),
  chipbass: held(
    roll(2, 15, true).map((a, i) => (i % 4 === 2 ? -a : a)),
    { attack: 0.004, release: 0.02, decay: 0.3, sustain: 0.6 },
  ),
  box: struck(
    [
      [1, 1, 0.55],
      [2, 0.18, 0.4],
      [3, 0.1, 0.22],
      [5.4, 0.12, 0.09],
      [8.9, 0.05, 0.04],
    ],
    { attack: 0.0015 },
  ),
  bell: struck(
    [
      [1, 1, 0.9],
      [2.003, 0.3, 0.6],
      [3.01, 0.12, 0.35],
      [4.2, 0.06, 0.2],
    ],
    { attack: 0.012 },
  ),
  vibes: struck(
    [
      [1, 1, 0.75],
      [4, 0.16, 0.16],
      [9.2, 0.03, 0.04],
    ],
    { attack: 0.004 },
  ),
  marimba: struck(
    [
      [1, 1, 0.17],
      [3.93, 0.2, 0.05],
      [9.2, 0.05, 0.018],
    ],
    { attack: 0.002 },
  ),
  pan: struck(
    [
      [1, 1, 0.3],
      [2.004, 0.62, 0.2],
      [2.99, 0.2, 0.11],
      [4.02, 0.16, 0.07],
      [6.1, 0.05, 0.03],
    ],
    { attack: 0.004, bend: 0.006 },
  ),
  pizz: struck(
    [
      [1, 1, 0.13],
      [2, 0.5, 0.09],
      [3, 0.26, 0.06],
      [4, 0.13, 0.045],
      [5, 0.07, 0.03],
    ],
    { attack: 0.002, bend: 0.008 },
  ),
  harp: struck(
    [
      [1, 1, 0.42],
      [2, 0.36, 0.26],
      [3, 0.16, 0.16],
      [4, 0.07, 0.1],
    ],
    { attack: 0.002 },
  ),
  pluck: struck(
    [
      [1, 1, 0.16],
      [2, 0.5, 0.1],
      [3, 0.3, 0.07],
      [4, 0.2, 0.05],
      [5, 0.12, 0.035],
      [6, 0.08, 0.025],
    ],
    { attack: 0.002 },
  ),
  reed: held(roll(1.35, 16, true), { attack: 0.018, release: 0.03, decay: 0.2, sustain: 0.7, wob: 0.004, top: 3600 }),
  flute: held([1, 0.24, 0.1, 0.03], { attack: 0.05, release: 0.09, wob: 0.006, rate: 4.8 }),
  pad: wide(held(roll(1.7, 18), { attack: 1.4, release: 0.7, top: 2400 }), 7),
  warm: wide(held(roll(1.5, 16), { attack: 0.12, release: 0.16, top: 2200 }), 8),
  deep: held([1, 0.5, 0.2, 0.08, 0.03], { attack: 1.2, release: 0.6 }),
  bass: held([1, 0.42, 0.18, 0.06], { attack: 0.008, release: 0.05, decay: 0.5, sustain: 0.55 }),
  keys,
};
/* noises and drums */
const hiss = (n, seed, low, high) => {
  const r = dice(seed),
    o = new Float32Array(n),
    a = 1 - Math.exp((-TAU * high) / SR),
    b = 1 - Math.exp((-TAU * low) / SR);
  let x = 0,
    y = 0;
  for (let i = 0; i < n; i++) {
    x += a * (r() * 2 - 1 - x);
    y += b * (x - y);
    o[i] = x - y;
  }
  return o;
};
const shape = (o, fade, attack = 0.001) => {
  for (let i = 0; i < o.length; i++) o[i] *= Math.min(1, i / (attack * SR)) * Math.exp(-i / (fade * SR));
  return o;
};
const sweep = (from, to, slide, fade, secs) => {
  const o = new Float32Array(Math.ceil(secs * SR));
  let p = 0;
  for (let i = 0; i < o.length; i++) {
    const t = i / SR;
    p += (TAU * (to + (from - to) * Math.exp(-t / slide))) / SR;
    o[i] = Math.sin(p) * Math.exp(-t / fade) * Math.min(1, i / 60);
  }
  return o;
};
const add = (a, b, k = 1) => {
  for (let i = 0; i < Math.min(a.length, b.length); i++) a[i] += b[i] * k;
  return a;
};
export const HIT = {
  kick: () => sweep(120, 46, 0.03, 0.12, 0.6),
  thump: () => sweep(92, 50, 0.025, 0.09, 0.45),
  hat: () => shape(hiss(2600, 5, 6000, 14000), 0.018),
  shaker: () => shape(hiss(2600, 9, 4200, 11000), 0.022, 0.012),
  brush: () => shape(hiss(7000, 3, 1200, 7000), 0.055, 0.004),
  rim: () => add(shape(hiss(1600, 7, 1500, 6000), 0.008), sweep(1700, 1500, 0.01, 0.012, 0.05), 0.5),
  snap: () => add(shape(hiss(4000, 11, 1400, 4200), 0.02), shape(hiss(9000, 12, 1800, 5000), 0.06), 0.25),
  snare: () => add(shape(hiss(6000, 13, 900, 8000), 0.05), sweep(230, 175, 0.02, 0.05, 0.2), 0.6),
  conga: () => sweep(300, 215, 0.012, 0.09, 0.5),
  congalow: () => sweep(210, 150, 0.014, 0.12, 0.6),
};
// The house instrument. A bubble is a small tone that slides up as it shrinks.
const bubble = (f, big = 1) => {
  const o = new Float32Array(Math.ceil(0.22 * big * SR));
  let p = 0;
  for (let i = 0; i < o.length; i++) {
    const t = i / SR / big;
    p += (TAU * f * (1 + 0.75 * (1 - Math.exp(-t / 0.045)))) / SR;
    o[i] = Math.sin(p) * Math.exp(-t / 0.036) * Math.min(1, i / 70);
  }
  return o;
};
const whale = (from, to, secs) => {
  const o = new Float32Array(Math.ceil(secs * SR));
  let p = 0;
  for (let i = 0; i < o.length; i++) {
    const u = i / o.length,
      g = u * u * (3 - 2 * u),
      f = hz(from + (to - from) * g) * (1 + 0.012 * Math.sin((TAU * 4.3 * i) / SR) * u);
    p += (TAU * f) / SR;
    const e = Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 1.3;
    o[i] = e * (Math.sin(p) + 0.3 * Math.sin(2 * p) + 0.12 * Math.sin(3 * p));
  }
  return o;
};

/* ---------- the mixing desk ---------- */
export class Desk {
  constructor({ bpm, beats = 4, bars, swing = 0, seed = 1 }) {
    this.beat = (60 / bpm) * SR;
    this.per = beats;
    this.bars = bars;
    this.N = Math.round(this.beat * beats * bars);
    this.swing = swing;
    this.r = dice(seed);
    this.buses = {};
    this.wet = [new Float32Array(this.N), new Float32Array(this.N)];
    this.memo = new Map();
    this.played = [];
  }
  bus(n) {
    return (this.buses[n] ??= [new Float32Array(this.N), new Float32Array(this.N)]);
  }
  when(b) {
    const f = b - Math.floor(b),
      s = this.swing;
    return Math.round((Math.floor(b) + (s ? (f < 0.5 ? f * (1 + 2 * s) : 0.5 + s + (f - 0.5) * (1 - 2 * s)) : f)) * this.beat);
  }
  put(x, beat, { vol = 0.2, pan = 0, send = 0.15, to = 'main', late = 0 } = {}) {
    const N = this.N,
      [l, r] = Array.isArray(x) ? x : [x, x],
      [L, R] = this.bus(to),
      [WL, WR] = this.wet,
      gl = vol * Math.cos(((pan + 1) * Math.PI) / 4) * 1.414,
      gr = vol * Math.sin(((pan + 1) * Math.PI) / 4) * 1.414;
    let j = (this.when(beat) + Math.round(late * SR)) % N;
    if (j < 0) j += N;
    for (let i = 0; i < l.length; i++) {
      const a = l[i] * gl,
        b = r[i] * gr;
      L[j] += a;
      R[j] += b;
      WL[j] += a * send;
      WR[j] += b * send;
      if (++j === N) j = 0;
    }
  }
  note(inst, n, beat, len = 1, o = {}) {
    const m = midi(n),
      key = `${inst} ${m} ${len}`;
    if (!this.memo.has(key)) this.memo.set(key, INST[inst](hz(m), (len * this.beat) / SR));
    this.played.push({ inst, m, beat, len });
    this.put(this.memo.get(key), beat, o);
    if (o.echo)
      for (let i = 1, v = o.vol ?? 0.2, p = o.pan || 0; i <= (o.times || 3); i++) {
        v *= o.echo;
        p = -(p || 0.4);
        this.put(this.memo.get(key), beat + i * (o.gap || 0.75), { ...o, vol: v, pan: p });
      }
  }
  hit(name, beat, o = {}) {
    if (!this.memo.has(name)) this.memo.set(name, HIT[name]());
    this.put(this.memo.get(name), beat, { send: 0.05, ...o });
  }
  bubble(n, beat, o = {}) {
    const m = midi(n),
      key = `bubble ${m} ${o.big || 1}`;
    if (!this.memo.has(key)) this.memo.set(key, bubble(hz(m), o.big));
    this.put(this.memo.get(key), beat, { vol: 0.1, send: 0.3, ...o });
  }
  whale(a, b, beat, secs, o) {
    this.put(whale(midi(a), midi(b), secs), beat, { send: 0.9, ...o });
  }
  // Written music: one mark per step. A note name starts a note, - holds it, . is a rest, | is only for reading.
  line(inst, text, { from = 0, step = 0.5, up = 0, short = 1, ...o } = {}) {
    const t = text.replace(/\|/g, ' ').trim().split(/\s+/);
    t.forEach((x, i) => {
      if (x === '.' || x === '-') return;
      let n = 1;
      while (t[i + n] === '-') n++;
      const accent = (i * step) % 1 === 0 ? 1 : 0.86;
      this.note(inst, midi(x) + up, from + i * step, n * step * short, { ...o, vol: (o.vol ?? 0.2) * accent * (0.93 + this.r() * 0.14) });
    });
    return t.length * step;
  }
  // Rolling surf: hiss that swells and sinks a whole number of times in each loop.
  surf(times, { vol = 0.02, low = 150, high = 900 } = {}) {
    const N = this.N;
    for (const ch of [0, 1]) {
      const x = loopFilter(hiss(N, 40 + ch, 20, 9000), high),
        y = loopFilter(x, low),
        B = this.bus('main')[ch];
      for (let i = 0; i < N; i++) {
        const s = 0.5 - 0.5 * Math.cos((TAU * times * i) / N - ch * 0.5);
        B[i] += (x[i] - y[i]) * vol * 6 * (0.25 + 0.75 * s * s);
      }
    }
  }
  finish({ size = 0.8, room = 1, bright = 9000, pump, wobble = 0, thin = 0.55 } = {}) {
    const N = this.N,
      out = [new Float32Array(N), new Float32Array(N)];
    for (const [name, b] of Object.entries(this.buses))
      for (const c of [0, 1])
        for (let i = 0; i < N; i++)
          out[c][i] += b[c][i] * (pump && name === 'pump' ? 1 - pump * Math.exp(-(i % this.beat) / (0.11 * SR)) : 1);
    for (const c of [0, 1]) add(out[c], reverb(this.wet[c], size, c * 17), room);
    for (const c of [0, 1]) {
      let x = loopFilter(out[c], bright);
      const low = loopFilter(x, 38),
        warm = loopFilter(x, 210);
      for (let i = 0; i < N; i++) x[i] -= low[i] + warm[i] * thin;
      if (wobble) {
        const y = new Float32Array(N),
          slow = Math.round((N / SR) * 0.45),
          fast = Math.round((N / SR) * 5.2);
        for (let i = 0; i < N; i++) {
          const d = i - wobble * (1 + Math.sin((TAU * slow * i) / N)) - wobble * 0.04 * Math.sin((TAU * fast * i) / N) + N,
            j = Math.floor(d),
            k = d - j;
          y[i] = x[j % N] * (1 - k) + x[(j + 1) % N] * k;
        }
        x = y;
      }
      out[c] = x;
    }
    // Same loudness for every track, measured roughly the way ears hear it (low notes count for less).
    let sum = 0;
    for (const c of [0, 1]) {
      const low = loopFilter(out[c], 180);
      for (let i = 0; i < N; i++) sum += (out[c][i] - low[i] * 0.75) ** 2;
    }
    const g = 0.085 / Math.sqrt(sum / (2 * N));
    for (const c of [0, 1])
      for (let i = 0; i < N; i++) {
        const x = out[c][i] * g,
          a = Math.abs(x);
        out[c][i] = a < 0.6 ? x : Math.sign(x) * (0.6 + 0.38 * Math.tanh((a - 0.6) / 0.38));
      }
    return out;
  }
}
// Filters and echoes go round the loop twice, so the start already remembers the end.
function loopFilter(x, f) {
  const N = x.length,
    a = 1 - Math.exp((-TAU * f) / SR),
    y = new Float32Array(N);
  let s = 0;
  for (let i = Math.max(0, N - SR); i < N; i++) s += a * (x[i] - s);
  for (let i = 0; i < N; i++) {
    s += a * (x[i] - s);
    y[i] = s;
  }
  return y;
}
function reverb(x, size, shift) {
  const N = x.length,
    y = new Float32Array(N),
    combs = [1116, 1188, 1277, 1356, 1422, 1491].map((n) => ({ b: new Float32Array(Math.round((n * SR) / 44100) + shift), i: 0, s: 0 })),
    pass = [556, 441, 341].map((n) => ({ b: new Float32Array(Math.round((n * SR) / 44100) + shift), i: 0 })),
    fb = 0.7 + 0.26 * size;
  const run = (i, keep) => {
    let o = 0;
    const v = x[i] * 0.05;
    for (const c of combs) {
      const z = c.b[c.i];
      c.s += 0.62 * (z - c.s);
      c.b[c.i] = v + c.s * fb;
      if (++c.i === c.b.length) c.i = 0;
      o += z;
    }
    for (const p of pass) {
      const z = p.b[p.i],
        w = o + z * 0.5;
      p.b[p.i] = w;
      if (++p.i === p.b.length) p.i = 0;
      o = z - w * 0.5;
    }
    if (keep) y[i] = o;
  };
  for (let i = Math.max(0, N - 5 * SR); i < N; i++) run(i, false);
  for (let i = 0; i < N; i++) run(i, true);
  return y;
}
