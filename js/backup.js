// Keeping her progress safe, without a server. Five words are the only key. Everything she has is encrypted with them, and then the friends in her party each put a copy away.
// A friend's browser cannot open it, and only knows it by a number that is worked out from the words. Whoever has the words can ask for it back.
import { invent, tidy, check } from './words5.js';
export { check, tidy };
// Who her friends know her as belongs to one device only, so it is not in the file.
const PALS = 'mermaid-pals/v1',
  MINE = 'mermaid-backup/v1',
  KEPT = 'mermaid-kept/v1',
  PRE = 'mermaid-',
  OURS = [MINE, KEPT, 'mermaid-asked/v1'],
  MOST = 20,
  EACH = 3,
  BIG = 600000;
const read = (k, or) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || or;
    } catch {
      return or;
    }
  },
  write = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
      return true;
    } catch {
      return false;
    }
  };
const b64 = (u) => {
    let s = '';
    for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768));
    return btoa(s);
  },
  un64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0)),
  text = new TextEncoder();

/* ---------- everything there is to keep ---------- */
export const all = () =>
  Object.fromEntries(
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PRE) && !OURS.includes(k))
      .sort()
      .map((k) => [k, localStorage.getItem(k)]),
  );
const fine = (d) =>
  d &&
  typeof d === 'object' &&
  Object.keys(d).length > 0 &&
  Object.entries(d).every(
    ([k, v]) =>
      k.startsWith(PRE) &&
      !OURS.includes(k) &&
      typeof v === 'string' &&
      (() => {
        try {
          return typeof JSON.parse(v) === 'object';
        } catch {
          return false;
        }
      })(),
  );
// What is in there, in a few numbers, so that a parent can tell one from the other.
export function about(d) {
  const p = (k) => {
      try {
        return JSON.parse(d[k]) || {};
      } catch {
        return {};
      }
    },
    a = p('mermaid-action/v1'),
    t = p('mermaid-dance/v1');
  return {
    name: t.name || '',
    things: (a.own || a.hats || []).length,
    trips: Object.keys(a.won || {}).length,
    puzzles:
      ['math', 'mystery', 'code'].reduce((n, k) => n + Object.keys(p(`mermaid-${k}/v1`).solved || {}).length, 0) +
      Object.keys(p('mermaid-machine/v1').best || {}).length,
    days: Object.keys(t.days || {}).length,
  };
}
export function putBack(d) {
  if (!fine(d)) throw new Error('not a save');
  for (const k of Object.keys(all())) if (k !== PALS || d[k]) localStorage.removeItem(k);
  for (const [k, v] of Object.entries(d)) localStorage.setItem(k, v);
}

/* ---------- a file ---------- */
// Eight letters that say what it is, a checksum, and then the text, mixed with a stream of numbers that is always the same. That is no secret and no protection. It only keeps the file from being a page of raw text.
const MAGIC = text.encode('MERMAID1');
const mix = (b) => {
  let n = 0x2d5a1e07;
  return b.map((v) => {
    n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d) + 0x9e3779b9;
    return v ^ (n >>> 24);
  });
};
const sum4 = (b) => {
  let n = 0x811c9dc5;
  for (const v of b) n = Math.imul(n ^ v, 0x01000193);
  return [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
};
export function file() {
  const data = Object.fromEntries(Object.entries(all()).filter(([k]) => k !== PALS)),
    b = text.encode(JSON.stringify({ what: 'Mermaid Dance', at: Date.now(), words: state()?.words, data }));
  return new Uint8Array([...MAGIC, ...sum4(b), ...mix(b)]);
}
// Files from before December 30, 2026 are plain JSON. They still work.
export function unfile(bytes) {
  let b = bytes;
  if (MAGIC.every((v, i) => bytes[i] === v)) {
    b = mix(bytes.slice(12));
    if (sum4(b).some((v, i) => v !== bytes[8 + i])) throw new Error('damaged');
  }
  const x = JSON.parse(new TextDecoder().decode(b));
  if (x.what !== 'Mermaid Dance' || !fine(x.data)) throw new Error('not a save');
  return { at: x.at, data: x.data, words: typeof x.words === 'string' && !check(x.words) ? tidy(x.words) : null };
}

/* ---------- encrypting ---------- */
const ABC = 'abcdefghijklmnopqrstuvwxyz234567';
export async function keys(words) {
  const k = await crypto.subtle.importKey('raw', text.encode(tidy(words)), 'PBKDF2', false, ['deriveBits']),
    b = new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: text.encode('mermaid.dance/backup/1'), iterations: 600000 },
        k,
        512,
      ),
    );
  return { id: [...b.slice(0, 24)].map((x) => ABC[x & 31]).join(''), key: b64(b.slice(32)) };
}
const lock = (key) => crypto.subtle.importKey('raw', un64(key), 'AES-GCM', false, ['encrypt', 'decrypt']),
  pipe = async (u, S) => new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(S)).arrayBuffer());
export async function seal({ id, key }, data, at = Date.now()) {
  let u = text.encode(JSON.stringify(data)),
    z = 0;
  if (globalThis.CompressionStream) {
    u = await pipe(u, new CompressionStream('gzip'));
    z = 1;
  }
  const iv = crypto.getRandomValues(new Uint8Array(12)),
    c = new Uint8Array(
      await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: text.encode(`${id}|${at}|${z}`) }, await lock(key), u),
    ),
    d = new Uint8Array(12 + c.length);
  d.set(iv);
  d.set(c, 12);
  return { id, at, z, d: b64(d) };
}
// Comes back with nothing if it is not hers, or if anybody has touched it.
export async function open({ id, key }, e) {
  try {
    const d = un64(e.d);
    let u = new Uint8Array(
      await crypto.subtle.decrypt(
        { name: 'AES-GCM', iv: d.slice(0, 12), additionalData: text.encode(`${id}|${e.at}|${e.z}`) },
        await lock(key),
        d.slice(12),
      ),
    );
    if (e.z) u = await pipe(u, new DecompressionStream('gzip'));
    const x = JSON.parse(new TextDecoder().decode(u));
    return fine(x) ? x : null;
  } catch {
    return null;
  }
}

/* ---------- what she keeps for others ---------- */
const proper = (e) =>
  e &&
  /^[a-z2-7]{24}$/.test(e.id) &&
  Number.isFinite(e.at) &&
  (e.z === 0 || e.z === 1) &&
  typeof e.d === 'string' &&
  e.d.length < BIG &&
  /^[A-Za-z0-9+/=]+$/.test(e.d);
// The newest few of everybody. More than one, so that a broken copy never pushes out the last good one.
export function keep(e) {
  if (!proper(e)) return false;
  const K = read(KEPT, {}),
    l = (K[e.id] ||= []);
  if (l.some((x) => x.at === e.at && x.d === e.d)) return true;
  l.push({ id: e.id, at: Math.min(e.at, Date.now() + 60000) === e.at ? e.at : Date.now(), z: e.z, d: e.d, got: Date.now() });
  l.sort((a, b) => b.at - a.at).splice(EACH);
  const ids = Object.keys(K).sort((a, b) => K[b][0].got - K[a][0].got);
  ids.slice(MOST).forEach((k) => delete K[k]);
  if (write(KEPT, K)) return true;
  for (const k of Object.keys(K)) K[k].splice(1);
  return write(KEPT, K);
}
export const kept = (id) => (Object.hasOwn(read(KEPT, {}), id) ? read(KEPT, {})[id] : []);

/* ---------- her own ---------- */
export const state = () => read(MINE, null);
export async function turnOn(words = invent()) {
  const k = await keys(words),
    s = { words: tidy(words), ...k, sent: 0, who: [] };
  write(MINE, s);
  return s;
}
export const turnOff = () => localStorage.removeItem(MINE);
let last = '';
// A fresh copy for everybody in the party, if anything has changed since the last one. names: who gets it.
export async function copy(names, force) {
  const s = state();
  if (!s) return null;
  const data = all(),
    now = JSON.stringify(data) + names.join();
  if (now === last && !force) return null;
  const e = await seal(s, data);
  last = now;
  write(MINE, { ...s, sent: e.at, who: names });
  return e;
}
// Looks through some copies for the newest that opens.
export async function find(k, list) {
  for (const e of list.slice().sort((a, b) => b.at - a.at)) {
    const d = await open(k, e);
    if (d) return { at: e.at, data: d };
  }
  return null;
}
// Asks the browser to hold on to it all. Firefox would put up a question, so it is left alone.
export const hold = () => {
  try {
    if (!/Firefox/.test(navigator.userAgent)) navigator.storage?.persist?.().catch(() => {});
  } catch {
    /* it was only a request */
  }
};
