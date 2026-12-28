// Kokoro, away from the page. It turns the words into sounds first (see english.js), and then the sounds into speech.
import * as ort from '../vendor/ort/ort.wasm.min.mjs';
import { speller } from './english.js';
const WASM = new URL('../vendor/ort/ort-wasm-simd-threaded.wasm', import.meta.url).href,
  BOX = 'mermaid-voice-en-1';
let run = null,
  ids = null,
  spell = null;
const people = {};
async function get(url, tell = () => {}) {
  let box = null;
  try {
    box = await caches.open(BOX);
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
  const rd = r.body.getReader();
  for (;;) {
    const { done, value } = await rd.read();
    if (done) break;
    parts.push(value);
    n += value.length;
    tell(n);
  }
  const blob = new Blob(parts);
  try {
    await box?.put(url, new Response(blob));
  } catch {
    /* no room */
  }
  return blob.arrayBuffer();
}
async function load({ from, list, bytes }) {
  const got = {},
    tell = (k) => (n) => {
      got[k] = n;
      postMessage({ part: Math.min(1, Object.values(got).reduce((a, b) => a + b, 0) / bytes) });
    };
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmBinary = await get(WASM, tell('w'));
  ids = JSON.parse(new TextDecoder().decode(await get(`${from}tokens.json`)));
  spell = speller(new TextDecoder().decode(await get(`${from}${list}.txt`, tell('l'))));
  let a = await get(`${from}kokoro.onnx.0`, tell('0')),
    b = await get(`${from}kokoro.onnx.1`, tell('1'));
  let m = new Uint8Array(a.byteLength + b.byteLength);
  m.set(new Uint8Array(a));
  m.set(new Uint8Array(b), a.byteLength);
  a = b = null;
  run = await ort.InferenceSession.create(m, { executionProviders: ['wasm'] });
  m = null;
}
async function say({ text, from, person, speed }) {
  const P = (people[person] ||= new Float32Array(await get(`${from}${person}.bin`))),
    s = [...spell(text)]
      .map((c) => ids[c])
      .filter((x) => x !== undefined)
      .slice(0, 253),
    n = s.length + 2,
    k = Math.min(255, s.length);
  const y = (
    await run.run({
      tokens: new ort.Tensor('int64', BigInt64Array.from([0, ...s, 0], BigInt), [1, n]),
      style: new ort.Tensor('float32', P.slice(k * 256, k * 256 + 256), [1, 256]),
      speed: new ort.Tensor('float32', Float32Array.of(speed), [1]),
    })
  )[run.outputNames[0]].data;
  let top = 0;
  for (const v of y) top = Math.max(top, Math.abs(v));
  const lim = top * 0.02;
  let a = 0,
    b = y.length;
  while (a < b && Math.abs(y[a]) < lim) a++;
  while (b > a && Math.abs(y[b - 1]) < lim) b--;
  const x = y.slice(Math.max(0, a - 700), Math.min(y.length, b + 2000));
  for (let i = 0; i < x.length; i++) x[i] *= 0.75 / (top || 1);
  return x;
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
