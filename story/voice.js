// The live voice. It lives in a worker, comes down once (about 47 MB with its engine), and can say anything.
let worker = null, up = null, n = 0; const waits = new Map(), heard = new Set();
export const state = { part: 0, ready: false };
export function load(model, onPart) {
  if (onPart) heard.add(onPart); if (up) return up; state.model = model;
  up = new Promise((ok, no) => { worker = new Worker(new URL('./voice-worker.js', import.meta.url), { type: 'module' }); worker.onerror = (e) => fail(new Error(e.message || 'worker')); const fail = (e) => { up = null; worker?.terminate(); worker = null; heard.clear(); waits.forEach((w) => w.no(e)); waits.clear(); no(e); };
    worker.onmessage = ({ data: d }) => { if (d.part !== undefined) { state.part = d.part; heard.forEach((f) => f(d.part)); return; } if (d.ready) { state.ready = true; heard.clear(); ok(); return; } if (d.bad && d.id === undefined) return fail(new Error(d.bad)); const w = waits.get(d.id); waits.delete(d.id); if (d.bad) w?.no(new Error(d.bad)); else { state.ms = d.ms; w?.ok(d.x); } }; worker.postMessage({ load: model }); });
  return up;
}
// Is it here already, from another day?
export async function here(model) { if (state.ready) return true; try { return !!(await (await caches.open('mermaid-voice-1')).match(model.file)); } catch { return false; } }
export async function make(ids) { await up; const id = ++n; return new Promise((ok, no) => { waits.set(id, { ok, no }); worker.postMessage({ id, ids }); }); }
