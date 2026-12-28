import { save } from './store.js';
import * as voices from './voices.js';
// All sound is made in the browser; there are no audio files.
// On an iPhone, the page around this one keeps the sound, so that it goes on from one game to the next.
const around = (() => {
  try {
    return window.top !== window.self && window.top.__sound ? window.top.__sound : null;
  } catch {
    return null;
  }
})();
let ac,
  room,
  master,
  musicBus,
  timer,
  doubt = false,
  looking = 0;
const again = [];
// Whoever holds on to parts of the old sound has to hear about a new one.
export const onNew = (f) => again.push(f);
// An iPhone takes the sound away while something else is open, and does not always give it back: it may say 'interrupted', or say that all is well while nothing comes out. So after every return, with the first touch, this looks whether time goes by in there. If not, it starts all over.
function look() {
  if (looking || !ac) return;
  const t = ac.currentTime,
    old = ac;
  looking = setTimeout(() => {
    looking = 0;
    if (ac !== old) return;
    if (ac.state === 'running' && ac.currentTime > t) {
      doubt = false;
      return;
    }
    try {
      old.close();
    } catch {
      /* it is gone anyway */
    }
    ac = null;
    if (around) around.ac = null;
    doubt = false;
    wake();
    for (const f of again) f();
  }, 400);
}
const back = () => {
  if (!ac) return;
  doubt = true;
  if (ac.state !== 'running') ac.resume()?.catch?.(() => {});
};
if (globalThis.document?.addEventListener) {
  document.addEventListener('visibilitychange', () => {
    if (!ac) return;
    if (document.hidden) around || ac.suspend?.()?.catch?.(() => {});
    else back();
  });
  addEventListener('pageshow', back);
  addEventListener('focus', back);
  if (around) addEventListener('pagehide', () => room && around.leave(room));
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => ac && wake(), { capture: true, passive: true });
}
export function wake() {
  if (!ac || ac.state === 'closed') {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return;
    ac = around ? (around.ac && around.ac.state !== 'closed' ? around.ac : around.make()) : new C();
    if (!ac) return;
    room = ac.createGain();
    room.connect(ac.destination);
    master = ac.createGain();
    master.gain.value = 0.5;
    master.connect(room);
    musicBus = ac.createGain();
    musicBus.gain.value = 0.5;
    musicBus.connect(master);
  }
  if (ac.state !== 'running') ac.resume()?.catch?.(() => {});
  if (doubt) look();
}
export const context = () => ac,
  out = () => room;
// Somebody has tapped in the game before this one, and the sound is still on.
export const going = () => {
  if (around?.ac?.state !== 'running') return false;
  wake();
  return true;
};
// What the background music has to make room for.
export const busy = { dance: false, voice: false, tune: 0 };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function tone(m, { at = 0, len = 0.25, vol = 0.2, type = 'sine', slide = 0, bus = master } = {}) {
  if (!ac || !save.settings.sound) return;
  const t = ac.currentTime + at,
    o = ac.createOscillator(),
    g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(hz(m), t);
  if (slide) o.frequency.exponentialRampToValueAtTime(hz(m + slide), t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(bus);
  o.start(t);
  o.stop(t + len + 0.03);
}
// Every correct key plays the next note of a tune, so steady typing sounds like a song.
const TUNE = [72, 74, 76, 79, 76, 74, 72, 69, 72, 76, 79, 81, 79, 76, 74, 76, 72, 69, 67, 69, 72, 74, 76, 74];
let ti = 0;
export const pluck = () => {
  const m = TUNE[ti++ % TUNE.length];
  tone(m, { len: 0.32, vol: 0.2, type: 'triangle' });
  tone(m + 12, { len: 0.16, vol: 0.05 });
};
export const oops = () => tone(50, { len: 0.16, vol: 0.14, type: 'triangle', slide: -4 });
export const pop = () => tone(84, { len: 0.09, vol: 0.1, slide: 9 });
export const done = () => [72, 76, 79, 84].forEach((m, i) => tone(m, { at: i * 0.07, len: 0.35, vol: 0.14, type: 'triangle' }));
export const fanfare = () =>
  [67, 72, 76, 79, 76, 79, 84].forEach((m, i) => tone(m, { at: i * 0.11, len: 0.5, vol: 0.16, type: 'triangle' }));
export const boom = () => {
  tone(36, { len: 1.1, vol: 0.5, type: 'sawtooth', slide: -14 });
  tone(43, { len: 0.7, vol: 0.3, type: 'square', slide: -20 });
};
export const shimmer = () => [84, 88, 91, 96, 100, 103].forEach((m, i) => tone(m, { at: i * 0.06, len: 0.7, vol: 0.07 }));

// The mermaid dance band. One beat = one hop of the puppet.
const BPS = 2.1;
export function startDance() {
  stopDance();
  if (!ac || !save.settings.music || !save.settings.sound) return;
  busy.dance = true;
  const beat = 1 / BPS,
    t0 = ac.currentTime + 0.05;
  let n = 0;
  const mel = [
    76,
    null,
    79,
    76,
    74,
    null,
    72,
    null,
    74,
    76,
    74,
    72,
    69,
    null,
    67,
    null,
    76,
    null,
    79,
    81,
    79,
    null,
    76,
    null,
    74,
    72,
    74,
    76,
    72,
    null,
    null,
    null,
  ];
  const bass = [48, 55, 53, 55, 48, 55, 50, 55];
  const tick = () => {
    while (t0 + (n * beat) / 2 < ac.currentTime + 0.25) {
      const at = Math.max(0, t0 + (n * beat) / 2 - ac.currentTime),
        m = mel[n % mel.length];
      if (m) tone(m, { at, len: 0.22, vol: 0.13, type: 'square', bus: musicBus });
      if (n % 2 === 0) tone(bass[(n / 2) % 8], { at, len: 0.24, vol: 0.32, type: 'triangle', bus: musicBus });
      else tone(98, { at, len: 0.04, vol: 0.07, type: 'square', bus: musicBus });
      n++;
    }
  };
  tick();
  timer = setInterval(tick, 80);
}
export function stopDance() {
  clearInterval(timer);
  timer = null;
  busy.dance = false;
}

export function speak(text, who) {
  if (!(save.settings.speak || save.settings.young)) return;
  const my = ++asked;
  if (voices.on())
    return void voices
      .say(text, { speed: 1 + ((PITCH[who]?.[1] ?? 1.1) - 1.1) * 0.2 })
      .then((r) => r === null && my === asked && device(text, who));
  device(text, who);
}
// How fast and how high everybody talks.
const PITCH = {
  biscuit: [1.05, 1.5],
  triton: [0.9, 0.6],
  dragon: [0.85, 0.4],
  duncan: [0.95, 0.7],
  moss: [0.8, 0.9],
  me: [1, 1.4],
  norman: [0.75, 0.8],
  evie: [1.2, 1.6],
  glimmer: [1, 1.8],
  pinch: [1, 0.7],
  claude: [0.9, 0.6],
  gary: [0.9, 0.8],
  hair: [0.95, 0.7],
  under: [0.85, 0.4],
  storm: [0.9, 0.6],
  owl: [0.85, 0.7],
  hook: [1.05, 1.3],
  moonhill: [0.8, 0.6],
};
let asked = 0;
function device(text, who) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = PITCH[who] || [0.95, 1.1];
  [u.rate, u.pitch] = v;
  speechSynthesis.speak(u);
}
// What will be said next. Then it is ready by the time she gets there.
export const ahead = (list) => {
  if (save.settings.speak || save.settings.young) voices.ahead(list);
};
export const hush = () => {
  asked++;
  voices.stop();
  window.speechSynthesis?.cancel();
};
// One note, for puzzles with tunes in them.
export const note = (m, at = 0, len = 0.4) => {
  busy.tune = Math.max(busy.tune, performance.now() + (at + len + 2.5) * 1000);
  tone(m, { at, len, vol: 0.22, type: 'triangle' });
};
// The band of the dance-off. It is heard even when the music is off, since she has to follow it.
const BAND = {
  sing: { len: 0.2, vol: 0.13, type: 'square' },
  bass: { len: 0.24, vol: 0.32, type: 'triangle' },
  drum: { len: 0.13, vol: 0.5, slide: -14 },
  hat: { len: 0.04, vol: 0.06, type: 'square' },
};
export const beat = (k, m, at) => {
  busy.tune = Math.max(busy.tune, performance.now() + 2500);
  tone(m, { ...BAND[k], at });
};
// Ten silly noises, for two people to do for each other out loud.
const SILLY = [
  () => {
    tone(45, { len: 0.2, vol: 0.34, type: 'triangle', slide: 19 });
    [0.18, 0.34, 0.48, 0.6].forEach((at, i) =>
      tone(62 - i, { at, len: 0.13, vol: 0.24 - i * 0.05, type: 'triangle', slide: i % 2 ? 5 : -7 }),
    );
  },
  () =>
    [0, 0.4].forEach((at) => {
      tone(50, { at, len: 0.3, vol: 0.16, type: 'square' });
      tone(54, { at, len: 0.3, vol: 0.13, type: 'square' });
    }),
  () => [0, 0.42, 0.84].forEach((at) => tone(58, { at, len: 0.4, vol: 0.2, type: 'sine', slide: 24 })),
  () =>
    Array.from({ length: 13 }, (_, i) =>
      tone(46 + (i % 3) * 3, { at: i * 0.085, len: 0.09, vol: 0.26, type: 'sawtooth', slide: i % 2 ? 9 : -4 }),
    ),
  () => {
    tone(79, { len: 0.28, vol: 0.24 });
    tone(75, { at: 0.34, len: 0.45, vol: 0.24 });
  },
  () =>
    Array.from({ length: 20 }, (_, i) =>
      tone(36 - i * 0.35, { at: i * 0.045, len: 0.055, vol: 0.3 - i * 0.008, type: 'square', slide: -3 }),
    ),
  () => {
    tone(64, { len: 0.9, vol: 0.1, type: 'sawtooth', slide: 17 });
    tone(64.4, { len: 0.9, vol: 0.09, type: 'square', slide: 16 });
  },
  () => [0, 0.2, 0.4].forEach((at) => tone(80, { at, len: 0.08, vol: 0.3, slide: 14 })),
  () => {
    tone(98, { len: 1.1, vol: 0.18, slide: -36 });
    tone(34, { at: 1.12, len: 0.4, vol: 0.5, type: 'triangle', slide: -8 });
  },
  () => Array.from({ length: 6 }, (_, i) => tone(i % 2 ? 84 : 91, { at: i * 0.24, len: 0.05, vol: 0.26, type: 'square' })),
];
export const silly = (k) => {
  busy.tune = Math.max(busy.tune, performance.now() + 2600);
  SILLY[k]?.();
};
