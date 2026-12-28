// Background music: picks the track, loops it, and gets out of the way when something else needs to be heard.
import { save, persist } from './store.js';
import * as audio from './audio.js';
import { TRACKS, PLACE } from '../music/tracks.js';
const s = save.settings,
  made = new Map(),
  asked = new Map();
let place = 'play',
  worker = null,
  bus = null,
  now = null,
  level = -1,
  woken = false,
  pressed = null;
export const nowPlaying = () => (TRACKS.some((t) => t.id === s.track) ? s.track : PLACE[place] || PLACE.play);
const nameOf = (id) => TRACKS.find((t) => t.id === id).name;

function compose(id) {
  // written in the background, so nothing stutters
  if (asked.has(id)) return asked.get(id);
  const p = new Promise((res) => {
    const here = () =>
      import('../music/tracks.js').then((m) => {
        const { L, R } = m.render(id);
        res({ L, R, sr: 32000 });
      });
    try {
      worker ??= new Worker(new URL('../music/worker.js', import.meta.url), { type: 'module' });
      const got = (e) => {
          if (e.data.id !== id) return;
          off();
          res(e.data);
        },
        bad = () => {
          off();
          worker = null;
          here();
        },
        off = () => {
          worker?.removeEventListener('message', got);
          worker?.removeEventListener('error', bad);
        };
      worker.addEventListener('message', got);
      worker.addEventListener('error', bad);
      worker.postMessage(id);
    } catch {
      here();
    }
  });
  asked.set(id, p);
  while (asked.size > 3) {
    const old = [...asked.keys()].find((k) => k !== id && k !== now?.id);
    asked.delete(old);
    made.delete(old);
  }
  return p;
}
// The sound had to start over: the music comes along.
audio.onNew(() => {
  bus = null;
  now = null;
  if (woken) play();
});
async function play() {
  if (!s.bgm) return stop();
  const id = nowPlaying(),
    raw = await compose(id);
  if (!woken || !s.bgm || id !== nowPlaying() || now?.id === id) return;
  const ac = audio.context();
  if (!ac) return;
  if (!bus) {
    bus = ac.createGain();
    bus.gain.value = 0;
    bus.connect(audio.out());
    level = 0;
  }
  if (!made.has(id)) {
    const b = ac.createBuffer(2, raw.L.length, raw.sr);
    b.getChannelData(0).set(raw.L);
    b.getChannelData(1).set(raw.R);
    made.set(id, b);
  }
  const g = ac.createGain(),
    src = ac.createBufferSource(),
    t = ac.currentTime + (now ? 0.4 : 0.05);
  stop();
  src.buffer = made.get(id);
  src.loop = true;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(1, t + 1.1);
  src.connect(g).connect(bus);
  src.start(t);
  now = { id, src, g };
  mix();
}
function stop() {
  if (!now) return;
  const { src, g } = now,
    t = audio.context().currentTime;
  now = null;
  g.gain.cancelScheduledValues(t);
  g.gain.setTargetAtTime(0, t, 0.25);
  src.stop(t + 1.5);
}
// Quiet for dances and tune puzzles, softer while anybody is talking, silent in a hidden tab.
function mix() {
  if (!bus) return;
  const b = audio.busy,
    t = audio.context().currentTime;
  const want =
    !s.bgm || document.hidden || b.dance || performance.now() < b.tune
      ? 0
      : s.vol ** 1.5 * 1.05 * (b.voice || window.speechSynthesis?.speaking ? 0.35 : 1);
  if (Math.abs(want - level) < 0.001) return;
  bus.gain.cancelScheduledValues(t);
  bus.gain.setTargetAtTime(want, t, want < level ? 0.12 : 0.6);
  level = want;
}
// Browsers only allow sound after a click or a key.
const wake = () => {
  if (!s.bgm) return;
  audio.wake();
  if (woken) return;
  woken = true;
  play();
};
export function begin() {
  setInterval(mix, 150);
  document.addEventListener('visibilitychange', mix);
  for (const e of ['pointerup', 'click', 'keydown', 'touchend']) addEventListener(e, wake, { capture: true, passive: true });
  if (s.bgm && audio.going()) woken = true;
}

export function at(p) {
  place = p;
  if (s.bgm) setTimeout(() => (woken ? play() : compose(nowPlaying())), 300);
}
export function setMusic(on) {
  s.bgm = on;
  persist();
  if (on) {
    woken = true;
    audio.wake();
    play();
  } else stop();
  mix();
  paint();
}
export function setTrack(id) {
  s.track = id;
  setMusic(true);
}
export function setVolume(v) {
  s.vol = v;
  persist();
  mix();
}
export const state = () => ({ on: s.bgm, track: now?.id || null, level });
const paint = () => {
  if (!pressed) return;
  pressed.classList.toggle('off', !s.bgm);
  pressed.setAttribute('aria-label', s.bgm ? 'Music is on. Turn it off' : 'Music is off. Turn it on');
  pressed.title = s.bgm ? `Music: ${nameOf(nowPlaying())}` : 'Music is off';
};
// One tap for off, one tap for on, in every game.
export function button(host) {
  pressed = document.createElement('button');
  pressed.id = 'noteBtn';
  pressed.type = 'button';
  pressed.innerHTML =
    '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M16 28V11L30 8V25" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linejoin="round"/><ellipse cx="12.4" cy="28" rx="5" ry="4" fill="currentColor"/><ellipse cx="26.4" cy="25" rx="5" ry="4" fill="currentColor"/><path class="slash" d="M7 7L33 34" stroke-width="4" stroke-linecap="round"/></svg>';
  let last = 0;
  pressed.onclick = () => {
    setMusic(!s.bgm);
    pressed.blur();
    host.querySelector('.nowp')?.remove();
    const tag = document.createElement('span');
    tag.className = 'nowp';
    tag.setAttribute('role', 'status');
    tag.textContent = s.bgm ? nameOf(nowPlaying()) : 'Music off';
    host.append(tag);
    clearTimeout(last);
    last = setTimeout(() => tag.remove(), 2200);
  };
  host.append(pressed);
  paint();
}
