import { save } from './store.js';
// All sound is made in the browser; there are no audio files.
let ac, master, musicBus, timer;
export function wake() {
  if (!ac) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    musicBus = ac.createGain(); musicBus.gain.value = 0.5; musicBus.connect(master);
  }
  if (ac.state === 'suspended') ac.resume();
}
export const context = () => ac;
// What the background music has to make room for.
export const busy = { dance: false, voice: false, tune: 0 };
const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
function tone(m, { at = 0, len = 0.25, vol = 0.2, type = 'sine', slide = 0, bus = master } = {}) {
  if (!ac || !save.settings.sound) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(hz(m), t); if (slide) o.frequency.exponentialRampToValueAtTime(hz(m + slide), t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.03);
}
// Every correct key plays the next note of a tune, so steady typing sounds like a song.
const TUNE = [72, 74, 76, 79, 76, 74, 72, 69, 72, 76, 79, 81, 79, 76, 74, 76, 72, 69, 67, 69, 72, 74, 76, 74];
let ti = 0;
export const pluck = () => { const m = TUNE[ti++ % TUNE.length]; tone(m, { len: 0.32, vol: 0.2, type: 'triangle' }); tone(m + 12, { len: 0.16, vol: 0.05 }); };
export const oops = () => tone(50, { len: 0.16, vol: 0.14, type: 'triangle', slide: -4 });
export const pop = () => tone(84, { len: 0.09, vol: 0.1, slide: 9 });
export const done = () => [72, 76, 79, 84].forEach((m, i) => tone(m, { at: i * 0.07, len: 0.35, vol: 0.14, type: 'triangle' }));
export const fanfare = () => [67, 72, 76, 79, 76, 79, 84].forEach((m, i) => tone(m, { at: i * 0.11, len: 0.5, vol: 0.16, type: 'triangle' }));
export const boom = () => { tone(36, { len: 1.1, vol: 0.5, type: 'sawtooth', slide: -14 }); tone(43, { len: 0.7, vol: 0.3, type: 'square', slide: -20 }); };
export const shimmer = () => [84, 88, 91, 96, 100, 103].forEach((m, i) => tone(m, { at: i * 0.06, len: 0.7, vol: 0.07 }));

// The mermaid dance band. One beat = one hop of the puppet.
const BPS = 2.1;
export function startDance() {
  stopDance(); if (!ac || !save.settings.music || !save.settings.sound) return;
  busy.dance = true; const beat = 1 / BPS, t0 = ac.currentTime + 0.05; let n = 0;
  const mel = [76, null, 79, 76, 74, null, 72, null, 74, 76, 74, 72, 69, null, 67, null, 76, null, 79, 81, 79, null, 76, null, 74, 72, 74, 76, 72, null, null, null];
  const bass = [48, 55, 53, 55, 48, 55, 50, 55];
  const tick = () => {
    while (t0 + n * beat / 2 < ac.currentTime + 0.25) {
      const at = Math.max(0, t0 + n * beat / 2 - ac.currentTime), m = mel[n % mel.length];
      if (m) tone(m, { at, len: 0.22, vol: 0.13, type: 'square', bus: musicBus });
      if (n % 2 === 0) tone(bass[(n / 2) % 8], { at, len: 0.24, vol: 0.32, type: 'triangle', bus: musicBus });
      else tone(98, { at, len: 0.04, vol: 0.07, type: 'square', bus: musicBus });
      n++;
    }
  };
  tick(); timer = setInterval(tick, 80);
}
export function stopDance() { clearInterval(timer); timer = null; busy.dance = false; }

export function speak(text, who) {
  if (!save.settings.speak || !window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = { biscuit: [1.05, 1.5], triton: [0.9, 0.6], dragon: [0.85, 0.4], duncan: [0.95, 0.7], moss: [0.8, 0.9], me: [1, 1.4], norman: [0.75, 0.8], evie: [1.2, 1.6], glimmer: [1, 1.8], pinch: [1, 0.7] }[who] || [0.95, 1.1];
  [u.rate, u.pitch] = v; speechSynthesis.speak(u);
}
export const hush = () => window.speechSynthesis && speechSynthesis.cancel();
// One note, for puzzles with tunes in them.
export const note = (m, at = 0, len = 0.4) => { busy.tune = Math.max(busy.tune, performance.now() + (at + len + 2.5) * 1000); tone(m, { at, len, vol: 0.22, type: 'triangle' }); };
