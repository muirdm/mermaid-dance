// The voice that reads English aloud. It is the same one that tells the Korean stories (Supertonic 3), and it runs in the browser. Until it is here, the device's own voice does the reading.
// Safari only lets websites have the plainest of the device's voices, so that one is second best. The debug menu has others to try (see debug.js). Kokoro (K) sounds a little better, but it is too slow.
// The files of the ones that are only for trying out are on the `voices` branch.
// Whatever has been said once is kept, so the second time it comes at once.
import { save, persist } from './store.js';
import * as audio from './audio.js';
const FROM = globalThis.__voices || 'https://raw.githubusercontent.com/muirdm/mermaid-dance/voices/',
  KO = new URL('../story/lang/ko/voice/', import.meta.url).href,
  WASM = 14848852;
const K = (person, list) => ({
    engine: 'kokoro',
    worker: './voice-kokoro.js',
    rate: 24000,
    load: { from: FROM, list, bytes: WASM + 114260535 + 4700000 },
    ask: (text) => ({ text, from: FROM, person, speed: 0.92 }),
  }),
  S = (who) => ({
    engine: 'super',
    worker: '../story/lang/ko/voice-worker.js',
    rate: 44100,
    load: {
      bytes: WASM + 145000000,
      files: {
        duration_predictor: `${KO}duration.onnx`,
        text_encoder: `${KO}text.onnx`,
        vector_estimator: `${KO}vector.onnx`,
        vocoder: `${KO}vocoder.onnx`,
        letters: `${KO}letters.bin`,
        people: `${KO}people.bin`,
      },
    },
    ask: (text) => ({ text, who, steps: 5, lang: 'en' }),
  });
export const VOICES = {
  device: { name: "The device's own" },
  k3: { name: 'K3 Emma', ...K('bf_emma', 'gb') },
  isabella: { name: 'Isabella', ...K('bf_isabella', 'gb') },
  lily: { name: 'Lily', ...K('bf_lily', 'gb') },
  alice: { name: 'Alice', ...K('bf_alice', 'gb') },
  george: { name: 'George', ...K('bm_george', 'gb') },
  fable: { name: 'Fable', ...K('bm_fable', 'gb') },
  k1: { name: 'K1 Heart', ...K('af_heart', 'us') },
  k2: { name: 'K2 Bella', ...K('af_bella', 'us') },
  ...Object.fromEntries([...'abcdefghij'].map((k, i) => [k, { name: k.toUpperCase(), ...S(i) }])),
};
export const chosen = () => (Object.hasOwn(VOICES, save.settings.voice || '') ? save.settings.voice : 'a'),
  on = () => chosen() !== 'device';
export const state = { part: 0, ready: false, failed: '', took: 0, last: null };
let worker = null,
  loaded = '',
  up = null,
  n = 0,
  turn = 0,
  now = null,
  flying = null,
  split = null;
const waits = new Map(),
  line = [],
  had = new Map();
export function choose(id) {
  save.settings.voice = id;
  persist();
  stop();
  const V = VOICES[id];
  if (!V.engine || `${V.engine}/${V.load.list}` !== loaded) close();
  had.clear();
}
export function close() {
  worker?.terminate();
  worker = null;
  up = null;
  loaded = '';
  flying = null;
  line.length = 0;
  waits.forEach((w) => w.no(new Error('closed')));
  waits.clear();
  Object.assign(state, { part: 0, ready: false, failed: '', took: 0 });
}
export function load(onPart) {
  const V = VOICES[chosen()];
  if (onPart) state.tell = onPart;
  if (!V.engine) return Promise.resolve();
  if (up) return up;
  const t = performance.now();
  loaded = `${V.engine}/${V.load.list}`;
  split ||= import('./english.js');
  return (up = new Promise((ok, no) => {
    const w = (worker = new Worker(new URL(V.worker, import.meta.url), { type: 'module' })),
      fail = (e) => {
        if (worker !== w) return;
        close();
        state.failed = String(e.message || e);
        no(e);
      };
    w.onerror = (e) => fail(new Error(e.message || 'The voice could not start.'));
    w.onmessage = ({ data: d }) => {
      if (worker !== w) return;
      if (d.part !== undefined) {
        state.part = d.part;
        state.tell?.(d.part);
        return;
      }
      if (d.ready) {
        state.ready = true;
        state.took = performance.now() - t;
        ok();
        next();
        return;
      }
      if (d.bad && d.id === undefined) return fail(new Error(d.bad));
      const q = waits.get(d.id);
      waits.delete(d.id);
      flying = null;
      if (d.bad) q?.no(new Error(d.bad));
      else {
        state.last = { ms: d.ms, sec: d.x.length / V.rate };
        q?.ok({ x: d.x, rate: V.rate });
      }
      next();
    };
    w.postMessage({ load: V.load });
  }));
}
const next = () => {
  if (flying || !state.ready) return;
  line.sort((a, b) => a.soon - b.soon);
  flying = line.shift() || null;
  if (flying) {
    waits.set(flying.id, flying);
    worker.postMessage({ id: flying.id, ...flying.ask });
  }
};
/* ---------- said before ---------- */
const BOX = 'mermaid-said-1',
  key = (id, t) => `https://said.invalid/${id}/${encodeURIComponent(t)}`,
  MOST = 400;
const recall = async (id, t) => {
  try {
    const r = await (await caches.open(BOX)).match(key(id, t));
    if (!r) return null;
    const b = new Int16Array(await r.arrayBuffer()),
      x = new Float32Array(b.length);
    for (let i = 0; i < b.length; i++) x[i] = b[i] / 32767;
    return { x, rate: VOICES[id].rate };
  } catch {
    return null;
  }
};
const store = async (id, t, x) => {
  try {
    const b = Int16Array.from(x, (v) => Math.max(-1, Math.min(1, v)) * 32767),
      box = await caches.open(BOX);
    await box.put(key(id, t), new Response(b.buffer));
    if (Math.random() < 0.05) {
      const all = await box.keys();
      for (const k of all.slice(0, Math.max(0, all.length - MOST))) await box.delete(k);
    }
  } catch {
    /* it can be made again */
  }
};
export const forget = async () => {
  close();
  had.clear();
  try {
    for (const k of [BOX, 'mermaid-voice-en-1']) await caches.delete(k);
  } catch {
    /* nothing there */
  }
};
// One sentence. Comes back with nothing if it has never been said and the voice is not here yet. soon: not needed this very moment.
function make(t, soon, again) {
  const id = chosen(),
    k = `${id}|${t}`;
  if (had.has(k) && !again) {
    if (!soon) {
      const j = line.find((q) => q.k === k);
      if (j) j.soon = 0;
    }
    return had.get(k);
  }
  const p = (async () => {
    const old = again ? null : await recall(id, t);
    if (old) return old;
    if (!state.ready) return null;
    const q = await new Promise((ok, no) => {
      line.push({ id: ++n, k, soon: soon ? 1 : 0, ok, no, ask: VOICES[id].ask(t) });
      next();
    });
    store(id, t, q.x);
    return q;
  })()
    .catch(() => null)
    .then((r) => {
      if (!r) had.delete(k);
      return r;
    });
  had.set(k, p);
  while (had.size > 80) had.delete(had.keys().next().value);
  return p;
}
export const ahead = async (list) => {
  if (!on() || !state.ready) return;
  const E = await split;
  for (const t of list) for (const s of E.sentences(t)) make(s, true);
};
/* ---------- out loud ---------- */
export function stop() {
  turn++;
  if (now) {
    const q = now;
    now = null;
    try {
      q.src.stop();
    } catch {
      /* over already */
    }
    q.end();
  }
}
const play = (b, speed) =>
  new Promise((end) => {
    const ac = audio.context();
    if (!ac) return end();
    const buf = ac.createBuffer(1, b.x.length, b.rate);
    buf.copyToChannel(b.x, 0);
    const src = ac.createBufferSource(),
      g = ac.createGain();
    g.gain.value = 1.05;
    src.playbackRate.value = speed;
    src.buffer = buf;
    src.connect(g).connect(audio.out());
    const me = { src, end };
    now = me;
    const fin = () => {
      if (now === me) now = null;
      end();
    };
    src.onended = fin;
    setTimeout(fin, (buf.duration / speed) * 1000 + 700);
    src.start();
  });
// true: said to the end. false: somebody interrupted. null: this voice cannot say it now, so the device should.
export async function say(text, { speed = 1, fresh = false } = {}) {
  if (!on()) return null;
  stop();
  const my = turn;
  split ||= import('./english.js');
  const all = (await split).sentences(text);
  if (!all.length) return true;
  audio.wake();
  load().catch(() => {});
  const made = all.map((s) => make(s, false, fresh));
  const a = await made[0];
  if (my !== turn) return false;
  if (!a) return null;
  audio.busy.voice = true;
  for (const m of made) {
    const b = await m;
    if (my !== turn) return false;
    if (b) await play(b, speed);
    if (my !== turn) return false;
  }
  audio.busy.voice = false;
  return true;
}
