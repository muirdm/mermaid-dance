// The Korean voice (Supertonic 3), away from the page. It starts with noise and clears it up a little at a time until there is speech in it.
import * as ort from '../../../vendor/ort/ort.wasm.min.mjs';
const WASM = new URL('../../../vendor/ort/ort-wasm-simd-threaded.wasm', import.meta.url).href,
  T = (d, s, t = 'float32') => new ort.Tensor(t, d, s),
  S = {};
let U = null,
  P = null;
async function get(url, tell) {
  let box = null;
  try {
    box = await caches.open('mermaid-voice-ko-1');
    const hit = await box.match(url);
    if (hit) {
      const b = await hit.arrayBuffer();
      tell(b.byteLength);
      return b;
    }
  } catch {
    box = null;
  }
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status}`);
  const parts = [];
  let n = 0;
  if (r.body) {
    const rd = r.body.getReader();
    for (;;) {
      const { done, value } = await rd.read();
      if (done) break;
      parts.push(value);
      n += value.length;
      tell(n);
    }
  } else {
    const b = new Uint8Array(await r.arrayBuffer());
    parts.push(b);
    tell(b.length);
  }
  const blob = new Blob(parts);
  try {
    await box?.put(url, new Response(blob));
  } catch {
    /* no room to keep it. It still works today. */
  }
  return blob.arrayBuffer();
}
async function load(M) {
  const got = {},
    all = M.bytes + 14848852,
    tell = (k) => (n) => {
      got[k] = n;
      postMessage({ part: Math.min(1, Object.values(got).reduce((a, b) => a + b, 0) / all) });
    };
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmBinary = await get(WASM, tell('wasm'));
  // One after the other, so that only one of them is in the memory twice.
  for (const k of ['duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder'])
    S[k] = await ort.InferenceSession.create(new Uint8Array(await get(M.files[k], tell(k))), { executionProviders: ['wasm'] });
  U = new Int32Array(await get(M.files.letters, tell('letters')));
  P = new Float32Array(await get(M.files.people, tell('people')));
}
async function say({ text, who, steps, lang = 'ko' }) {
  const ids = BigInt64Array.from(
      [...`<${lang}>${text.normalize('NFKD')}</${lang}>`].map((c) => U[c.codePointAt(0)]).filter((i) => i >= 0),
      BigInt,
    ),
    n = ids.length,
    I = T(ids, [1, n], 'int64'),
    M = T(new Float32Array(n).fill(1), [1, 1, n]),
    at = who * 12928,
    style = T(P.slice(at, at + 12800), [1, 50, 256]);
  const dur = (await S.duration_predictor.run({ text_ids: I, style_dp: T(P.slice(at + 12800, at + 12928), [1, 8, 16]), text_mask: M }))
      .duration.data[0],
    emb = (await S.text_encoder.run({ text_ids: I, style_ttl: style, text_mask: M })).text_emb,
    L = Math.ceil((dur * 44100) / 3072),
    lm = T(new Float32Array(L).fill(1), [1, 1, L]);
  let x = new Float32Array(144 * L);
  for (let i = 0; i < x.length; i++) x[i] = Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  for (let s = 0; s < steps; s++)
    x = (
      await S.vector_estimator.run({
        noisy_latent: T(x, [1, 144, L]),
        text_emb: emb,
        style_ttl: style,
        latent_mask: lm,
        text_mask: M,
        current_step: T(Float32Array.of(s), [1]),
        total_step: T(Float32Array.of(steps), [1]),
      })
    ).denoised_latent.data;
  let y = (await S.vocoder.run({ latent: T(x, [1, 144, L]) })).wav_tts.data;
  y = y.slice(0, Math.floor(dur * 44100));
  // No waiting around before the first word and after the last one.
  let top = 0;
  for (const v of y) top = Math.max(top, Math.abs(v));
  const lim = top * 0.03;
  let a = 0,
    b = y.length;
  while (a < b && Math.abs(y[a]) < lim) a++;
  while (b > a && Math.abs(y[b - 1]) < lim) b--;
  y = y.slice(Math.max(0, a - 1800), Math.min(y.length, b + 3500));
  for (let i = 0; i < y.length; i++) y[i] *= 0.75 / (top || 1);
  return y;
}
onmessage = async ({ data: d }) => {
  try {
    if (d.load) {
      await load(d.load);
      postMessage({ ready: true });
      return;
    }
    const t = performance.now(),
      x = await say(d);
    postMessage({ id: d.id, x, ms: performance.now() - t }, [x.buffer]);
  } catch (e) {
    postMessage({ id: d.id, bad: String(e?.message || e) });
  }
};
