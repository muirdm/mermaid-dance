// Speaks, away from the page, so that nothing on the stage stops moving while it thinks.
import * as ort from '../vendor/ort/ort.wasm.min.mjs';
const WASM = new URL('../vendor/ort/ort-wasm-simd-threaded.wasm', import.meta.url).href; let run = null, M = null;
// Fetched once, and then kept by the browser.
async function get(url, tell) {
  let box = null; try { box = await caches.open('mermaid-voice-1'); const hit = await box.match(url); if (hit) { const b = await hit.arrayBuffer(); tell(b.byteLength); return b; } } catch { box = null; }
  const r = await fetch(url); if (!r.ok) throw new Error(`${r.status}`); const parts = []; let n = 0; if (r.body) { const rd = r.body.getReader(); for (;;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; tell(n); } } else { const b = new Uint8Array(await r.arrayBuffer()); parts.push(b); tell(b.length); }
  const blob = new Blob(parts); try { await box?.put(url, new Response(blob)); } catch { /* no room to keep it. It still works today. */ } return blob.arrayBuffer();
}
onmessage = async ({ data: d }) => {
  try {
    if (d.load) { M = d.load; const got = [0, 0], all = M.bytes + 14848852, tell = (i) => (n) => { got[i] = n; postMessage({ part: Math.min(1, (got[0] + got[1]) / all) }); }; const [w, m] = await Promise.all([get(WASM, tell(0)), get(M.file, tell(1))]); ort.env.wasm.numThreads = 1; ort.env.wasm.wasmBinary = w; run = await ort.InferenceSession.create(new Uint8Array(m), { executionProviders: ['wasm'] }); postMessage({ ready: true }); return; }
    const t = performance.now(), n = d.ids.length, o = await run.run({ input: new ort.Tensor('int64', BigInt64Array.from(d.ids, BigInt), [1, n]), input_lengths: new ort.Tensor('int64', BigInt64Array.of(BigInt(n)), [1]), scales: new ort.Tensor('float32', Float32Array.from(M.scales), [3]) }), x = Float32Array.from(Object.values(o)[0].data); let top = 0; for (const v of x) top = Math.max(top, Math.abs(v)); for (let i = 0; i < x.length; i++) x[i] *= 0.75 / (top || 1); postMessage({ id: d.id, x, ms: performance.now() - t }, [x.buffer]);
  } catch (e) { postMessage({ id: d.id, bad: String(e?.message || e) }); }
};
