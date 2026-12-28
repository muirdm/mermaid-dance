// The voice. There is only one, and it lives in a worker. It comes down once, in the background, when the theater opens (about 47 MB with its engine). Then it can say anything.
let worker = null,
  up = null,
  n = 0,
  live = null,
  flying = null;
const waits = new Map(),
  heard = new Set(),
  done = new Map(),
  first = [],
  later = [];
export const state = { part: 0, ready: false, failed: false };
export function load(lang, onPart) {
  live = lang.live;
  if (onPart) heard.add(onPart);
  if (up) return up;
  state.failed = false;
  up = new Promise((ok, no) => {
    const fail = (e) => {
      up = null;
      state.failed = true;
      worker?.terminate();
      worker = null;
      heard.clear();
      waits.forEach((w) => w.no(e));
      waits.clear();
      done.clear();
      flying = null;
      first.length = later.length = 0;
      no(e);
    };
    try {
      worker = new Worker(live.model.worker || new URL('./voice-worker.js', import.meta.url), { type: 'module' });
    } catch (e) {
      return fail(e);
    }
    worker.onerror = (e) => fail(new Error(e.message || 'worker'));
    worker.onmessage = ({ data: d }) => {
      if (d.part !== undefined) {
        state.part = d.part;
        heard.forEach((f) => f(d.part));
        return;
      }
      if (d.ready) {
        state.ready = true;
        heard.clear();
        ok();
        next();
        return;
      }
      if (d.bad && d.id === undefined) return fail(new Error(d.bad));
      const w = waits.get(d.id);
      waits.delete(d.id);
      flying = null;
      if (d.bad) w?.no(new Error(d.bad));
      else {
        state.ms = d.ms;
        w?.ok({ x: d.x, rate: w.rate });
      }
      next();
    };
    worker.postMessage({ load: live.model });
  });
  up.catch(() => {});
  return up;
}
const next = () => {
  if (flying || !state.ready) return;
  const j = first.shift() || later.shift();
  if (!j) return;
  flying = j;
  waits.set(j.id, j);
  worker.postMessage(j.ask);
};
// line: { words, who, alone }. soon: she will probably need it in a moment, so make it while nothing else is going on.
export function make(line, soon) {
  const key = JSON.stringify(line),
    had = done.get(key);
  if (had) {
    const k = later.findIndex((j) => j.key === key);
    if (!soon && k >= 0) first.push(...later.splice(k, 1));
    return had;
  }
  const id = ++n,
    p = new Promise((ok, no) => {
      const { rate, ...a } = live.ask(line);
      (soon ? later : first).push({ id, key, rate, ok, no, ask: { id, ...a } });
    });
  done.set(key, p);
  p.catch(() => done.delete(key));
  while (done.size > 90) done.delete(done.keys().next().value);
  while (later.length > 14) {
    const j = later.shift();
    done.delete(j.key);
  }
  next();
  return p;
}
