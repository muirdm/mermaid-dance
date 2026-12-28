// Friends who are there right now. Whoever has been in a party together once is remembered on both sides, and after that nobody needs the secret words again.
// Each device has a key pair of its own. Two friends know each other's public halves, and work out a meeting place from them that nobody else can find. There is no list of anybody anywhere.
import { cleanLook } from './rig.js';
import { cleanName, newToken } from './link.js';
import { h } from './ui.js';
import { save } from './store.js';
import * as audio from './audio.js';
import { young, tell } from './young.js';
const KEY = 'mermaid-pals/v1',
  MOST = 12,
  NEAR = 6,
  CURVE = { name: 'ECDH', namedCurve: 'P-256' };
let S = { v: 1, pub: '', key: null, list: [], off: false };
try {
  const d = JSON.parse(localStorage.getItem(KEY));
  if (d?.v === 1) S = { ...S, ...d };
} catch {
  /* nobody yet */
}
const keep = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    /* only for today */
  }
};
const b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))),
  un64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0)),
  hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const looksLikeKey = (p) => typeof p === 'string' && /^[A-Za-z0-9+/]{87}=$/.test(p);
let making = null;
const mine = () =>
  (making ||= (async () => {
    if (!S.key || !looksLikeKey(S.pub)) {
      const k = await crypto.subtle.generateKey(CURVE, true, ['deriveBits']);
      S.key = await crypto.subtle.exportKey('jwk', k.privateKey);
      S.pub = b64(await crypto.subtle.exportKey('raw', k.publicKey));
      keep();
    }
    return crypto.subtle.importKey('jwk', S.key, CURVE, false, ['deriveBits']);
  })().catch((e) => {
    making = null;
    throw e;
  }));
export const myKey = async () => {
  await mine();
  return S.pub;
};
// Where two of them meet: the same for both, because each has one half of it.
export async function place(pub, priv) {
  const both = await crypto.subtle.deriveBits(
      { name: 'ECDH', public: await crypto.subtle.importKey('raw', un64(pub), CURVE, false, []) },
      priv || (await mine()),
      256,
    ),
    k = await crypto.subtle.importKey('raw', both, 'HKDF', false, ['deriveBits']),
    b = await crypto.subtle.deriveBits(
      { name: 'HKDF', hash: 'SHA-256', salt: new Uint8Array(16), info: new TextEncoder().encode('mermaid.dance/pals/1') },
      k,
      512,
    );
  return [hex(b.slice(0, 32)), hex(b.slice(32))];
}

/* ---------- who she knows ---------- */
const heard = new Set(),
  changed = () => heard.forEach((f) => f());
export const onChange = (f) => heard.add(f);
// Somebody she is in a party with. Comes from the other side, so it is looked at closely.
export async function meet({ pub, name, look }) {
  if (!looksLikeKey(pub) || pub === (await myKey())) return;
  let p = S.list.find((q) => q.pub === pub);
  const n = cleanName(name),
    l = cleanLook(look),
    now = Date.now();
  if (p && p.name === n && JSON.stringify(p.look) === JSON.stringify(l) && now - p.at < 3600e3) return;
  if (!p) S.list.push((p = { pub }));
  Object.assign(p, { name: n, look: l, at: now });
  S.list.sort((a, b) => b.at - a.at).splice(MOST);
  keep();
  changed();
  sync();
}
export const list = () =>
  S.list
    .map((p) => ({ ...p, ...(rooms.get(p.pub)?.there || {}), on: !!rooms.get(p.pub)?.there }))
    .sort((a, b) => b.on - a.on || b.at - a.at);
export function drop(pub) {
  S.list = S.list.filter((p) => p.pub !== pub);
  keep();
  rooms.get(pub)?.leave();
  rooms.delete(pub);
  changed();
}
export const hiding = () => S.off,
  hide = (v) => {
    S.off = v;
    keep();
    sync();
    changed();
  };

/* ---------- who is there ---------- */
// status: 0 free, 1 with friends and one more fits in, 2 busy.
let join = null,
  status = () => 0,
  awake = false;
const rooms = new Map(),
  me = () => ({ t: 'hi', name: save.name || 'Pearl', look: save.look, st: status() });
export const setStatus = (f) => (status = f);
async function sync() {
  const want = awake && !S.off ? S.list.slice(0, NEAR) : [];
  for (const [pub, r] of rooms)
    if (!want.some((p) => p.pub === pub)) {
      r.leave();
      rooms.delete(pub);
      changed();
    }
  if (!want.length) return;
  join ||= (await import('../vendor/trystero.js')).joinRoom;
  for (const p of want) {
    if (rooms.has(p.pub)) continue;
    const r = {
      there: null,
      leave() {
        r.over = true;
        r.room?.leave();
      },
      tell: () => {},
    };
    rooms.set(p.pub, r);
    const [id, password] = await place(p.pub).catch(() => []);
    if (!id || r.over) continue;
    const room = (r.room = join(
        {
          appId: 'mermaid.dance/pals',
          password,
          identity: 'none',
          ...(globalThis.__relays ? { relayConfig: { urls: globalThis.__relays } } : {}),
        },
        id,
      )),
      wire = room.makeAction('p'),
      who = (q) => (typeof q === 'string' ? q : q.peerId);
    let peer = null;
    r.tell = (m) => peer && wire.send(m, { target: peer }).catch(() => {});
    room.onPeerJoin((q) => {
      wire.send(me(), { target: who(q) }).catch(() => {});
    });
    room.onPeerLeave((q) => {
      if (who(q) !== peer) return;
      peer = null;
      r.there = null;
      if (asking === p.pub) quiet();
      changed();
    });
    wire.onMessage((m, d) => {
      if (r.over || !m || typeof m !== 'object') return;
      const from = who(d);
      if (m.t === 'hi') {
        peer = from;
        const n = cleanName(m.name),
          l = cleanLook(m.look);
        r.there = { name: n, look: l, st: [0, 1, 2].includes(m.st) ? m.st : 2 };
        const q = S.list.find((x) => x.pub === p.pub);
        if (q && (q.name !== n || JSON.stringify(q.look) !== JSON.stringify(l))) {
          Object.assign(q, { name: n, look: l });
          keep();
        }
        return changed();
      }
      if (from !== peer || !r.there) return;
      if (m.t === 'invite' && /^[a-z]+-[a-z]+-[a-z]+-\d\d$/.test(m.code) && /^[a-f0-9]{24}$/.test(m.pass)) {
        if (Date.now() - (asked.get(p.pub) || 0) < 60000) {
          asked.delete(p.pub);
          return answer ? answer('invite', p.pub, m) : leaveFor(m);
        }
        return slip(p.pub, 'invite', m);
      }
      if (m.t === 'ask' && status() === 1) return slip(p.pub, 'ask', m);
      if (m.t === 'gift') return gift1(p.pub, m);
      if (m.t === 'got') return thanks.forEach((f) => f(p.pub));
      if (m.t === 'no') no.forEach((f) => f(p.pub, r.there.name));
    });
  }
}
// A room for the machine, made by a friend (see machine/made.js). It is kept either way. The slip only asks whether she wants to play it now.
const thanks = new Set(),
  also = (set) => (f) => {
    set.add(f);
    return () => set.delete(f);
  };
export const onGot = also(thanks),
  onChange2 = also(heard);
let last1 = 0;
export const gift = (pub, room) => rooms.get(pub)?.tell({ t: 'gift', room });
async function gift1(pub, m) {
  if (Date.now() - last1 < 1200 || JSON.stringify(m.room || '').length > 20000) return;
  last1 = Date.now();
  const r = (await import('../machine/made.js')).receive(m.room, rooms.get(pub)?.there?.name);
  if (!r) return;
  rooms.get(pub)?.tell({ t: 'got' });
  if (young()) return;
  slip(pub, 'gift', r);
}
const no = new Set();
export const onNo = (f) => no.add(f);
export const invite = (pub, code) => {
    const pass = newToken();
    rooms.get(pub)?.tell({ t: 'invite', code, pass });
    return pass;
  },
  ask = (pub) => {
    asked.set(pub, Date.now());
    rooms.get(pub)?.tell({ t: 'ask' });
  };
const asked = new Map();

/* ---------- somebody is calling ---------- */
// The same slip in every game: a face, and yes or no. It goes away by itself.
const YES =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5.500 5.500L20 6.500" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  NO =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></svg>';
let el = null,
  asking = null,
  timer = 0,
  answer = null;
export const onAnswer = (f) => (answer = f);
const quiet = () => {
  clearTimeout(timer);
  asking = null;
  if (el) el.hidden = true;
};
async function slip(pub, kind, m) {
  if (asking) return;
  asking = pub;
  const { face } = await import('./party.js'),
    t = rooms.get(pub)?.there;
  if (!t) return quiet();
  if (!el) {
    const l = h('link', { rel: 'stylesheet', href: 'css/online.css' });
    document.head.append(l);
    el = h('div', { id: 'calling', role: 'status', hidden: true });
    document.body.append(el);
    await new Promise((r) => {
      l.onload = l.onerror = r;
      setTimeout(r, 1500);
    });
  }
  const b = (cls, label, svg, yes) =>
    h('button', {
      type: 'button',
      class: cls,
      'aria-label': label,
      title: label,
      html: svg,
      onclick: async () => {
        audio.wake();
        quiet();
        if (kind === 'gift') {
          if (!yes) return;
          try {
            sessionStorage.setItem('mermaid-gift', m.id);
          } catch {
            return;
          }
          return (await import('./boot.js')).go('machine');
        }
        if (!yes) return rooms.get(pub)?.tell({ t: 'no' });
        if (kind === 'ask') return answer?.(kind, pub, m);
        if (answer) return answer(kind, pub, m);
        leaveFor(m);
      },
    });
  el.replaceChildren(
    h('span', { class: 'face' }, face(t.look)),
    h(
      'span',
      {},
      h('b', {}, t.name),
      kind === 'ask'
        ? ' wants to come along.'
        : kind === 'gift'
          ? ` built a machine room for you${m.title ? `: ${m.title}` : ''}. Play it now?`
          : ' wants to play with you!',
    ),
    b('yes', 'Yes', YES, true),
    b('no', 'Not now', NO, false),
  );
  el.hidden = false;
  audio.done();
  if (young()) tell(`${t.name} ${kind === 'ask' ? 'wants to come along' : 'wants to play with you'}!`);
  clearTimeout(timer);
  timer = setTimeout(quiet, 45000);
}
// Off to a friend, from any game. The home page finds the note.
export async function leaveFor({ code, pass }) {
  try {
    sessionStorage.setItem('mermaid-play-join', `${code}|${pass}`);
    sessionStorage.removeItem('mermaid-friends');
  } catch {
    return;
  }
  (await import('./boot.js')).go(null);
}

/* ---------- on and off ---------- */
let nap = 0,
  last = '';
export function begin() {
  if (awake) return;
  awake = true;
  sync().catch(() => {});
  setInterval(() => {
    const m = me(),
      now = JSON.stringify(m);
    if (now === last) return;
    last = now;
    for (const r of rooms.values()) r.tell(m);
  }, 1500);
  document.addEventListener('visibilitychange', () => {
    clearTimeout(nap);
    if (document.hidden)
      nap = setTimeout(() => {
        awake = false;
        sync();
      }, 60000);
    else if (!awake) {
      awake = true;
      sync().catch(() => {});
    }
  });
}
