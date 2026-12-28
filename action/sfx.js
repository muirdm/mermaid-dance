// Short sounds for a fast game, all made on the spot.
import { save } from '../js/store.js';
import { context, out as room } from '../js/audio.js';
let out = null,
  hiss = null;
const last = {};
const start = () => {
  const ac = context();
  if (!ac || !save.settings.sound) return null;
  if (!out || out.context !== ac) {
    out = ac.createGain();
    out.gain.value = 0.42;
    out.connect(room());
    hiss = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = hiss.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return ac;
};
function tone(f0, f1, len, vol, type = 'triangle', at = 0) {
  const ac = start();
  if (!ac) return;
  const t = ac.currentTime + at,
    o = ac.createOscillator(),
    g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0008, t + len);
  o.connect(g).connect(out);
  o.start(t);
  o.stop(t + len + 0.02);
}
function whoosh(f0, f1, len, vol, q = 1.2, at = 0) {
  const ac = start();
  if (!ac) return;
  const t = ac.currentTime + at,
    s = ac.createBufferSource(),
    b = ac.createBiquadFilter(),
    g = ac.createGain();
  s.buffer = hiss;
  b.type = 'bandpass';
  b.Q.value = q;
  b.frequency.setValueAtTime(f0, t);
  b.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(vol, t + len * 0.2);
  g.gain.exponentialRampToValueAtTime(0.001, t + len);
  s.connect(b).connect(g).connect(out);
  s.start(t, Math.random() * 0.2);
  s.stop(t + len + 0.02);
}
let run = 0,
  runAt = 0;
const SCALE = [72, 74, 76, 79, 81, 84, 86, 88, 91, 93, 96],
  hz = (m) => 440 * 2 ** ((m - 69) / 12);
const S = {
  wish: () => [0, 7, 12].forEach((m, i) => tone(hz(79 + m), hz(79 + m), 0.5, 0.12, 'sine', i * 0.05)),
  dim: () => tone(700, 420, 0.25, 0.1, 'sine'),
  sky: () => [0, 4, 7, 11, 14, 19].forEach((m, i) => tone(hz(67 + m), hz(67 + m), 0.8, 0.12, 'sine', i * 0.09)),
  lullaby: () => [7, 4, 7, 7, 4, 7, 4, 7, 12, 11, 9, 9, 7].forEach((m, i) => tone(hz(72 + m), hz(72 + m), 0.4, 0.12, 'sine', i * 0.16)),
  snore: () => {
    tone(90, 130, 0.5, 0.2, 'sawtooth');
    tone(300, 180, 0.4, 0.08, 'sine', 0.5);
  },
  huh: () => {
    tone(300, 700, 0.14, 0.2, 'square');
    tone(700, 500, 0.1, 0.14, 'square', 0.13);
  },
  hoot: () => {
    tone(420, 380, 0.16, 0.24, 'triangle');
    tone(420, 330, 0.34, 0.26, 'triangle', 0.22);
  },
  flap: () => [0, 0.2, 0.4].forEach((t) => whoosh(300, 900, 0.18, 0.35, 0.6, t)),
  streak: () => whoosh(3000, 900, 0.35, 0.07, 1.4),
  zip: () => whoosh(900, 2600, 0.3, 0.2, 2),
  rumble: () => {
    tone(55, 38, 0.9, 0.5, 'sawtooth');
    whoosh(200, 90, 0.9, 0.35, 0.5);
  },
  slam2: () => {
    tone(900, 700, 0.3, 0.16, 'square');
    tone(110, 46, 0.3, 0.5, 'sine');
  },
  baa: () => {
    tone(330, 300, 0.1, 0.16, 'sawtooth');
    tone(300, 340, 0.1, 0.14, 'sawtooth', 0.09);
    tone(330, 260, 0.2, 0.13, 'sawtooth', 0.18);
  },
  poof: () => whoosh(900, 300, 0.25, 0.2, 0.6),
  fluff: () => whoosh(300, 900, 0.2, 0.08, 0.6),
  zap: () => {
    whoosh(5200, 900, 0.18, 0.4, 0.4);
    tone(1500, 90, 0.2, 0.3, 'sawtooth');
    tone(70, 38, 0.6, 0.35, 'sine', 0.05);
  },
  sneeze: () => {
    whoosh(400, 1600, 0.3, 0.25, 0.8);
    whoosh(3000, 500, 0.4, 0.5, 0.5, 0.3);
  },
  jump: () => {
    tone(300, 620, 0.13, 0.22, 'sine');
    whoosh(900, 2200, 0.09, 0.06);
  },
  double: () => {
    tone(440, 990, 0.16, 0.22, 'sine');
    whoosh(1400, 3600, 0.16, 0.14);
  },
  spin: () => {
    whoosh(700, 3000, 0.22, 0.34, 1.6);
    tone(190, 340, 0.12, 0.08);
  },
  dive: () => whoosh(2600, 500, 0.3, 0.22),
  thud: () => {
    tone(130, 46, 0.24, 0.5, 'sine');
    whoosh(500, 160, 0.2, 0.4, 0.7);
  },
  land: () => tone(150, 85, 0.06, 0.12, 'sine'),
  beat: () => {
    tone(560, 210, 0.13, 0.26, 'square');
    tone(900, 1700, 0.12, 0.14, 'sine', 0.03);
    whoosh(1800, 600, 0.12, 0.22);
  },
  boing: () => tone(260, 760, 0.17, 0.22),
  sponge: () => {
    tone(150, 640, 0.3, 0.3, 'sine');
    tone(300, 1280, 0.3, 0.08);
  },
  blow: () => tone(520, 1100, 0.12, 0.13, 'sine'),
  pop: () => tone(900, 2000, 0.06, 0.12, 'sine'),
  caught: () => {
    tone(500, 1100, 0.18, 0.16, 'sine');
    tone(750, 1500, 0.18, 0.08, 'sine', 0.05);
  },
  knock: () => {
    tone(1200, 700, 0.09, 0.26, 'square');
    whoosh(3200, 900, 0.1, 0.2);
  },
  smash: () => {
    whoosh(800, 220, 0.16, 0.34, 0.6);
    tone(190, 80, 0.11, 0.2);
  },
  clink: () => {
    tone(2100, 1900, 0.1, 0.12, 'square');
    tone(2900, 2700, 0.08, 0.06, 'square');
  },
  squawk: () => {
    tone(900, 1350, 0.1, 0.13, 'sawtooth');
    tone(1300, 760, 0.18, 0.11, 'sawtooth', 0.1);
  },
  gulp: () => tone(200, 380, 0.14, 0.15, 'sine'),
  spit: () => whoosh(1000, 400, 0.12, 0.2),
  boop: () => {
    tone(300, 520, 0.12, 0.2, 'sine');
    tone(520, 260, 0.16, 0.16, 'sine', 0.1);
  },
  ouch: () => {
    tone(420, 150, 0.26, 0.32, 'square');
    whoosh(900, 300, 0.2, 0.2);
  },
  float: () => tone(300, 700, 0.5, 0.12, 'sine'),
  splash: (e) => whoosh(e.big ? 1500 : 900, 300, e.big ? 0.36 : 0.2, e.big ? 0.4 : 0.2, 0.5),
  kick: () => whoosh(500, 1300, 0.16, 0.16, 0.9),
  saved: () => [0, 4, 7, 12].forEach((m, i) => tone(hz(67 + m), hz(67 + m), 0.4, 0.15, 'triangle', i * 0.08)),
  chest: () => [0, 4, 7, 11, 12, 16].forEach((m, i) => tone(hz(65 + m), hz(65 + m), 0.4, 0.15, 'triangle', i * 0.09)),
  got: (e) => {
    if (e.t === 'pearl') return [0, 5, 9, 12, 17].forEach((m, i) => tone(hz(72 + m), hz(72 + m), 0.4, 0.12, 'sine', i * 0.06));
    if (e.t === 'heart') return tone(500, 1000, 0.25, 0.2, 'sine');
    const n = performance.now();
    run = n - runAt < 550 ? Math.min(run + 1, SCALE.length - 1) : 0;
    runAt = n;
    tone(hz(SCALE[run]), hz(SCALE[run]), 0.16, 0.13, 'triangle');
    tone(hz(SCALE[run] + 12), hz(SCALE[run] + 12), 0.1, 0.05, 'sine');
  },
  boss: () => {
    tone(90, 50, 0.9, 0.4, 'sawtooth');
    tone(135, 75, 0.9, 0.2, 'sawtooth', 0.05);
  },
  tell: (e) => (e.st === 'slam' ? tone(200, 520, 0.4, 0.16, 'sawtooth') : tone(320, 220, 0.25, 0.14, 'sawtooth')),
  light: (e) => {
    tone(e.stop ? 500 : 420, e.stop ? 380 : 640, 0.12, 0.3, 'square');
    tone(e.stop ? 330 : 840, e.stop ? 250 : 840, 0.16, 0.2, 'triangle', 0.1);
  },
  tick: () => tone(900, 860, 0.04, 0.14, 'square'),
  honk: () => {
    tone(330, 320, 0.22, 0.24, 'sawtooth');
    tone(262, 255, 0.22, 0.2, 'sawtooth');
  },
  bell: (e) =>
    [0, 0.16, 0.32, 0.48].forEach((t, i) =>
      tone(e.stop ? 700 : i % 2 ? 1180 : 1480, e.stop ? 690 : i % 2 ? 1170 : 1470, 0.18, 0.2, 'triangle', t),
    ),
  dash: () => {
    whoosh(300, 1500, 0.9, 0.42, 0.6);
    tone(110, 190, 0.8, 0.2, 'sawtooth');
  },
  whistle: () => {
    tone(620, 640, 0.42, 0.2, 'square');
    tone(780, 800, 0.42, 0.16, 'square');
  },
  puff: () => [0, 0.2, 0.42].forEach((t) => whoosh(1400, 400, 0.18, 0.3, 0.8, t)),
  lamp: (e) => {
    tone(e.on ? 520 : 440, e.on ? 780 : 260, 0.1, 0.24, 'triangle');
    if (e.on) tone(1040, 1050, 0.4, 0.1, 'sine', 0.06);
  },
  blink: () => {},
  mirror: () => {
    tone(880, 1320, 0.12, 0.2, 'triangle');
    tone(1760, 1750, 0.3, 0.08, 'sine', 0.08);
  },
  bloom: () => [0, 4, 7, 11, 14].forEach((m, i) => tone(hz(67 + m), hz(67 + m), 0.6, 0.15, 'triangle', i * 0.11)),
  spark: () => [0, 7, 12, 16].forEach((m, i) => tone(hz(76 + m), hz(76 + m), 0.24, 0.13, 'sine', i * 0.05)),
  boo: () => tone(150, 90, 0.5, 0.12, 'sine'),
  flop: () => {
    tone(120, 45, 0.3, 0.45, 'sine');
    whoosh(600, 140, 0.25, 0.35);
  },
  gasp: () => whoosh(500, 1800, 0.35, 0.22, 1.4),
  chomp: () => {
    tone(240, 70, 0.16, 0.45, 'square');
    whoosh(1500, 200, 0.2, 0.4);
  },
  hic: () => {
    tone(300, 760, 0.09, 0.3, 'square');
    tone(760, 500, 0.06, 0.16, 'square', 0.09);
  },
  flicker: () => [0, 0.1, 0.24].forEach((t) => tone(900, 880, 0.05, 0.14, 'square', t)),
  slurp: () => {
    whoosh(300, 2200, 0.4, 0.45, 1.8);
    tone(200, 700, 0.3, 0.18, 'sine');
  },
  clonk: () => tone(300 + Math.random() * 160, 220, 0.07, 0.16, 'triangle'),
  spat: () => {
    tone(260, 90, 0.2, 0.4, 'sine');
    whoosh(1800, 300, 0.28, 0.42);
  },
  drip: () => tone(900, 420, 0.09, 0.08, 'sine'),
  rattle: () => [0, 0.09, 0.18, 0.27, 0.4, 0.5].forEach((t) => tone(200 + Math.random() * 90, 150, 0.05, 0.24, 'square', t)),
  duck: () => {
    tone(700, 900, 0.09, 0.26, 'sawtooth', 0.05);
    tone(820, 560, 0.14, 0.26, 'sawtooth', 0.16);
  },
  lash: () => {
    whoosh(400, 1900, 0.2, 0.4);
    tone(130, 60, 0.2, 0.3, 'sine', 0.05);
  },
  stuckin: () => tone(180, 420, 0.16, 0.24, 'triangle'),
  flip: (e) => {
    tone(e.up ? 260 : 620, e.up ? 780 : 210, 0.32, 0.24, 'triangle');
    whoosh(e.up ? 300 : 1900, e.up ? 1900 : 300, 0.3, 0.26);
  },
  ding: () => {
    tone(1320, 1310, 0.9, 0.22, 'sine');
    tone(1980, 1970, 0.6, 0.1, 'sine');
  },
  tock: () => tone(170, 120, 0.12, 0.34, 'square'),
  pull: () => {
    whoosh(200, 1300, 2.4, 0.4, 0.5);
    tone(60, 95, 2.2, 0.24, 'sawtooth');
  },
  plugged: () => {
    tone(420, 70, 0.24, 0.5, 'square');
    tone(110, 70, 0.6, 0.3, 'sine', 0.1);
  },
  sigh: () => whoosh(1200, 300, 0.5, 0.24),
  stamp: () => {
    tone(140, 44, 0.24, 0.42, 'square');
    whoosh(900, 160, 0.18, 0.3);
  },
  wobble: (e) => {
    tone(e.big ? 120 : 170, e.big ? 640 : 330, e.big ? 0.4 : 0.22, 0.3, 'triangle');
    tone(e.big ? 240 : 260, e.big ? 900 : 420, 0.2, 0.12, 'sine', 0.05);
  },
  valve: () => {
    tone(300, 260, 0.08, 0.2, 'square');
    tone(260, 220, 0.08, 0.2, 'square', 0.1);
    whoosh(500, 2600, 0.7, 0.3, 0.6, 0.12);
  },
  plunk: (e) => {
    tone(420, 110, 0.2, 0.32, 'sine');
    tone(180 + e.n * 60, 240 + e.n * 70, 0.3, 0.14, 'triangle', 0.14);
  },
  plop: () => tone(500, 180, 0.12, 0.16, 'sine'),
  burst: () => {
    tone(90, 420, 0.3, 0.5, 'triangle');
    whoosh(300, 1500, 0.3, 0.4);
  },
  rap: () => tone(700, 420, 0.07, 0.3, 'square'),
  appear: () => [0, 4, 7, 12].forEach((m, i) => tone(hz(72 + m), hz(72 + m), 0.4, 0.14, 'triangle', i * 0.08)),
  yawn: () => tone(420, 170, 0.6, 0.16, 'sine'),
  slam: () => {
    tone(110, 32, 0.45, 0.6, 'sine');
    whoosh(600, 110, 0.4, 0.5, 0.5);
  },
  bonk: () => {
    tone(170, 60, 0.22, 0.4, 'sine');
    whoosh(700, 200, 0.14, 0.3);
  },
  roll: () => whoosh(200, 900, 0.5, 0.3, 0.8),
  throw: () => whoosh(400, 1200, 0.18, 0.2),
  bosshit: () => {
    tone(300, 110, 0.18, 0.4, 'square');
    whoosh(2000, 500, 0.16, 0.34);
  },
  crack: () => {
    whoosh(2400, 200, 0.5, 0.6, 0.5);
    tone(160, 50, 0.4, 0.4, 'sawtooth');
  },
  shove: () => whoosh(300, 1500, 0.2, 0.3),
  call: () => [500, 700, 500].forEach((f, i) => tone(f, f * 1.2, 0.1, 0.13, 'square', i * 0.12)),
  wake: (e) =>
    [0, 7].forEach((m, i) => tone(hz(67 + [0, 0, 4, 7, 12][e.n] + m), hz(67 + [0, 0, 4, 7, 12][e.n] + m), 0.5, 0.16, 'triangle', i * 0.07)),
  grumble: () => {
    tone(150, 90, 0.4, 0.22, 'sawtooth');
    tone(190, 70, 0.5, 0.12, 'triangle', 0.1);
  },
  opened: () => {
    tone(80, 40, 0.8, 0.5, 'sawtooth');
    whoosh(300, 120, 0.8, 0.4, 0.5);
  },
  lever: (e) => {
    tone(420, 190, 0.09, 0.3, 'square');
    whoosh(e.high ? 300 : 1100, e.high ? 1100 : 260, 1.4, 0.42, 0.5, 0.1);
  },
  hum: () => {
    tone(110, 220, 0.9, 0.3, 'triangle');
    tone(220, 440, 0.9, 0.16, 'sine', 0.1);
  },
  spark2: () => tone(700, 1500, 0.09, 0.14, 'triangle'),
  won: () => [0, 4, 7, 12, 7, 12, 16, 19].forEach((m, i) => tone(hz(60 + m), hz(60 + m), 0.5, 0.18, 'triangle', 0.35 + i * 0.12)),
  finish: () => [0, 4, 7, 12, 16].forEach((m, i) => tone(hz(67 + m), hz(67 + m), 0.6, 0.16, 'triangle', i * 0.1)),
  enter: () => {
    whoosh(400, 1500, 0.5, 0.2);
    [0, 4, 7].forEach((m, i) => tone(hz(72 + m), hz(72 + m), 0.4, 0.1, 'sine', i * 0.08));
  },
  shut: () => {
    tone(120, 48, 0.3, 0.55, 'sine');
    whoosh(500, 140, 0.25, 0.4, 0.6);
  },
  creak: () => {
    tone(170, 260, 0.35, 0.09, 'sawtooth');
    whoosh(300, 700, 0.4, 0.14);
  },
  empty: () => tone(330, 240, 0.07, 0.07, 'sine'),
  door: () =>
    [0, 0.32].forEach((a) => {
      tone(105, 62, 0.13, 0.5, 'sine', a);
      whoosh(420, 180, 0.07, 0.2, 1, a);
    }),
};
export function play(e) {
  const f = S[e.e];
  if (!f) return;
  const n = performance.now();
  if (n - (last[e.e] || 0) < 35) return;
  last[e.e] = n;
  f(e);
}
