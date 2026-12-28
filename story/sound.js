// Noises. All of them are made here. The storytellers' voice is in voice.js.
import * as audio from '../js/audio.js';
import { save } from '../js/store.js';
import { make, state } from './voice.js';
const on = () => (save.settings.sound ? audio.context() : null);
function hum(ac, type, f0, f1, len, vol, at = 0, wob = 0, rate = 30) {
  const t = ac.currentTime + at,
    o = ac.createOscillator(),
    g = ac.createGain(),
    lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 900;
  o.type = type;
  o.frequency.setValueAtTime(f0, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + len);
  if (wob) {
    const l = ac.createOscillator(),
      m = ac.createGain();
    l.frequency.setValueAtTime(rate, t);
    l.frequency.linearRampToValueAtTime(rate * 0.6, t + len);
    m.gain.value = wob;
    l.connect(m).connect(o.frequency);
    l.start(t);
    l.stop(t + len);
  }
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
  g.gain.setValueAtTime(vol, t + len * 0.7);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(lp).connect(g).connect(audio.out());
  o.start(t);
  o.stop(t + len + 0.02);
}
function hiss(ac, f0, f1, len, vol, at = 0, q = 1) {
  const t = ac.currentTime + at,
    n = ac.createBufferSource(),
    b = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate),
    d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  n.buffer = b;
  const f = ac.createBiquadFilter(),
    g = ac.createGain();
  f.type = 'bandpass';
  f.Q.value = q;
  f.frequency.setValueAtTime(f0, t);
  f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  n.connect(f).connect(g).connect(audio.out());
  n.start(t);
}
const S = {
  fart: (a, k = 1) => {
    const p = 70 + Math.random() * 50;
    hum(a, 'sawtooth', p * 1.3, p * 0.6, 0.5 * k, 0.32, 0, 26, 34);
    hum(a, 'square', p * 0.8, p * 0.5, 0.42 * k, 0.12, 0.03, 18, 27);
    if (k > 1.2) hum(a, 'sawtooth', p * 1.1, p * 1.5, 0.16, 0.24, 0.5 * k + 0.05, 20, 40);
  },
  toot: (a) => hum(a, 'sawtooth', 190, 260, 0.2, 0.2, 0, 24, 44),
  plop: (a) => {
    hum(a, 'sine', 520, 130, 0.14, 0.35);
    hiss(a, 900, 300, 0.16, 0.12, 0.07);
  },
  burp: (a) => hum(a, 'sawtooth', 105, 62, 0.42, 0.3, 0, 16, 24),
  boom: (a) => {
    hum(a, 'sine', 120, 34, 0.6, 0.6);
    hiss(a, 900, 90, 0.7, 0.5, 0, 0.6);
  },
  whoosh: (a) => hiss(a, 400, 2600, 0.42, 0.24, 0, 1.4),
  fall: (a) => hum(a, 'sine', 900, 180, 0.55, 0.16),
  boing: (a) => hum(a, 'triangle', 160, 420, 0.26, 0.26, 0, 40, 18),
  munch: (a) => [0, 0.14, 0.28].forEach((t) => hiss(a, 1500, 500, 0.09, 0.3, t, 2)),
  slurp: (a) => hiss(a, 500, 3200, 0.5, 0.2, 0, 6),
  flush: (a) => {
    hiss(a, 700, 260, 1.4, 0.42, 0, 0.7);
    hum(a, 'sine', 300, 90, 0.5, 0.2, 0.9, 40, 9);
  },
  splash: (a) => hiss(a, 1800, 400, 0.5, 0.35, 0, 0.6),
  pop: (a) => hum(a, 'sine', 380, 900, 0.09, 0.24),
  sad: (a) => {
    hum(a, 'triangle', 620, 420, 0.3, 0.16, 0, 14, 7);
    hum(a, 'triangle', 560, 360, 0.4, 0.16, 0.34, 14, 7);
  },
  step: (a) => hum(a, 'triangle', 220, 150, 0.06, 0.12),
};
export const noise = (n, k) => {
  const a = on();
  if (a && S[n]) S[n](a, k);
};
export const song = () => {
  const a = on();
  if (a) [72, 74, 76, 79, 76, 74, 79, 81].forEach((m, i) => audio.note(m, i * 0.14, 0.2));
};

/* ---------- the storytellers ---------- */
let now = null;
let turn = 0;
export function hush() {
  turn++;
  if (now) {
    const n = now;
    now = null;
    try {
      n.src.stop();
    } catch {
      /* it had finished */
    }
    n.end();
  }
  audio.busy.voice = false;
}
// Says it, and is done when it has been said. started: told how long it is, as it begins. Without a voice, the words still go by.
export async function speak(line, started) {
  hush();
  audio.wake();
  const mine = ++turn;
  let a = null;
  if (state.ready)
    try {
      a = await make(line);
    } catch {
      a = null;
    }
  if (mine !== turn) return;
  if (!a) {
    const ms = 500 + 260 * line.words.length;
    started?.(ms / 1000);
    return new Promise((r) => setTimeout(r, ms));
  }
  const b = audio.context().createBuffer(1, a.x.length, Math.round(a.rate));
  b.copyToChannel(a.x, 0);
  return play(b, started);
}
function play(buf, started) {
  const ac = audio.context(),
    src = ac.createBufferSource(),
    g = ac.createGain();
  g.gain.value = 1.05;
  src.buffer = buf;
  src.connect(g).connect(audio.out());
  audio.busy.voice = true;
  started?.(buf.duration);
  return new Promise((end) => {
    const me = { src, end };
    now = me;
    const fin = () => {
      if (now === me) {
        now = null;
        audio.busy.voice = false;
      }
      end();
    };
    src.onended = fin;
    setTimeout(fin, buf.duration * 1000 + 700);
    src.start();
  });
}
