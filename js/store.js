// All progress goes through this file. Today it is localStorage; to add a server later,
// replace read/write here and nothing else in the game has to change.
const KEY = 'mermaid-dance/v1';

const fresh = () => ({
  v: 1,
  created: Date.now(),
  look: null,
  name: '',
  pace: 'full',
  pos: { ch: 0, i: 0 },
  best: { ch: 0, i: 0 },
  done: false,
  choices: {},
  items: [],
  dances: [],
  unlockAll: false,
  keys: {},
  days: {},
  settings: { sound: true, music: true, speak: false, hands: 'auto', bgm: true, track: 'auto', vol: 0.42 },
});

function read() {
  try {
    return JSON.parse(localStorage.getItem(KEY));
  } catch {
    return null;
  }
}
function write(d) {
  try {
    localStorage.setItem(KEY, JSON.stringify(d));
    return true;
  } catch {
    return false;
  }
}

const saved = read(),
  base = fresh();
export const save =
  saved && saved.v === 1
    ? {
        ...base,
        ...saved,
        settings: { ...base.settings, bgm: saved.settings?.sound !== false && saved.settings?.music !== false, ...saved.settings },
      }
    : base;
export const persist = () => write(save);
export function reset() {
  const f = fresh();
  for (const k of Object.keys(save)) delete save[k];
  Object.assign(save, f);
  persist();
}
export function exportSave() {
  return JSON.stringify(save, null, 2);
}
export function importSave(text) {
  const d = JSON.parse(text);
  if (!d || d.v !== 1 || !d.pos) throw new Error('not a save');
  const f = fresh();
  Object.assign(save, f, d, { settings: { ...f.settings, ...d.settings } });
  persist();
}

// Per-key skill: a running average of accuracy and speed.
export function recordKey(ch, ok, ms) {
  const k = ch.toLowerCase(),
    s = (save.keys[k] ||= { n: 0, miss: 0, acc: 0.8, ms: 900 });
  s.n++;
  if (!ok) s.miss++;
  s.acc = s.acc * 0.92 + (ok ? 0.08 : 0);
  if (ok && ms && ms < 4000) s.ms = s.ms * 0.9 + ms * 0.1;
  const day = new Date().toLocaleDateString('en-CA'),
    d = (save.days[day] ||= { hits: 0, miss: 0, ms: 0 });
  if (ok) {
    d.hits++;
    if (ms && ms < 4000) d.ms += ms;
  } else d.miss++;
}
export const skill = (ch) => save.keys[ch.toLowerCase()];
export const mastered = (ch) => {
  const s = skill(ch);
  return !!s && s.n >= 22 && s.acc > 0.92;
};
export const weakness = (ch) => {
  const s = skill(ch);
  if (!s) return 0.5;
  return Math.min(1, (1 - s.acc) * 2 + Math.max(0, s.ms - 700) / 3000);
};
export const shine = (ch) => {
  const s = skill(ch);
  if (!s) return 0.35;
  return Math.max(0.35, Math.min(1, (Math.min(s.n, 40) / 40) * 0.5 + (s.acc - 0.5)));
};
