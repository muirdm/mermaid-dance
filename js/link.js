// Connects up to four browsers, for every game that can be played together. There is no server of ours, and nobody can be found without the secret words.
// One player is the host: her browser runs the world, and lets people in one by one. Everybody else talks to her browser directly, encrypted.
import { cleanLook } from './rig.js';
export const SEATS = 4,
  RULES = 3; // RULES goes up whenever two versions of the game could no longer play together
// The secret words.
const ADJ =
  'purple sleepy wobbly golden tiny fancy salty bouncy grumpy fluffy striped silly brave dizzy frozen giant happy jolly magic noisy orange polite quick royal shiny spotty stripy sunny velvet windy wiggly zippy cozy crunchy curly dancing floating humming itchy jazzy'.split(
    ' ',
  );
const WHO =
  'otter pirate walrus penguin turtle lobster puffin dolphin squid crab whale seahorse pelican shrimp narwhal starfish octopus clam gull eel manatee seal urchin limpet mussel oyster stingray sardine salmon herring mermaid captain sailor wizard dragon kitten hamster rabbit badger beaver'.split(
    ' ',
  );
const EAT =
  'pancake waffle pickle noodle muffin cupcake biscuit pretzel burrito taco sandwich popcorn pudding cookie dumpling omelet pizza melon mango lemon cherry banana peanut walnut coconut pumpkin turnip carrot radish potato toast bagel cracker jelly honey butter cheese custard sundae lollipop'.split(
    ' ',
  );
const roll = (n) => {
    const a = new Uint32Array(1);
    crypto.getRandomValues(a);
    return a[0] % n;
  },
  one = (l) => l[roll(l.length)];
export const newCode = () => `${one(ADJ)}-${one(WHO)}-${one(EAT)}-${10 + roll(90)}`;
// Forgiving about spaces, capital letters and dashes.
export const cleanCode = (t) =>
  String(t)
    .toLowerCase()
    .replace(/^.*#/, '')
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
export const looksRight = (c) => /^[a-z]+-[a-z]+-[a-z]+-\d\d$/.test(c);
export const newToken = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
const secrets = async (code) => {
  const e = new TextEncoder(),
    k = await crypto.subtle.importKey('raw', e.encode(code), 'PBKDF2', false, ['deriveBits']),
    b = new Uint8Array(
      await crypto.subtle.deriveBits(
        { name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('mermaid.dance/adventure/1'), iterations: 250000 },
        k,
        512,
      ),
    ),
    hex = (x) => [...x].map((v) => v.toString(16).padStart(2, '0')).join('');
  return [hex(b.slice(0, 32)), hex(b.slice(32))];
};
export const cleanName = (n) =>
  String(n || '')
    .replace(/[^\p{L}\p{M} '\-]/gu, '')
    .trim()
    .slice(0, 14) || 'A friend';

// on(event, data). For the host: knock {id, name, look}, unknock {id}, came {seat}, left {seat}. For everybody else: door {name}, in {seat}, no, full, old, lost, bye.
// For everybody: crew [{seat, name, look}], msg {from, m}, blocked, voice.
export async function connect({ code, host, me, token, known = [], on }) {
  const [{ joinRoom }, [roomId, password]] = await Promise.all([import('../vendor/trystero.js'), secrets(code)]);
  const room = joinRoom(
      {
        appId: 'mermaid.dance/adventure',
        password,
        identity: 'none',
        ...(globalThis.__relays ? { relayConfig: { urls: globalThis.__relays } } : {}),
      },
      roomId,
    ),
    wire = room.makeAction('a');
  const friends = new Set(known),
    seats = new Map(),
    waiting = new Map(),
    idOf = (p) => (typeof p === 'string' ? p : p.peerId);
  let closed = false,
    boss = null,
    seat = host ? 0 : -1,
    crew = [],
    mic = null,
    muted = false,
    turn = 0,
    seen = -1;
  const sounds = new Map(),
    speaking = new Map();
  let ac = null,
    mine = null;
  const tell = (to, m) => {
      if (!closed && to) return wire.send(m, { target: to }).catch(() => {});
    },
    seatOf = (id) => [...seats].find(([, p]) => p.id === id)?.[0];
  const hi = (to) => tell(to, { t: 'hi', v: RULES, name: me.name, look: me.look, token });
  // The host keeps the list of who is where. Everybody gets the whole of it whenever it changes.
  const roll = () => {
    crew = [
      { seat: 0, name: me.name, look: me.look, id: 'host' },
      ...[...seats].map(([s, p]) => ({ seat: s, name: p.name, look: p.look, id: p.id })),
    ];
    const names = {};
    for (const c of crew) {
      names[c.name] = (names[c.name] || 0) + 1;
      if (names[c.name] > 1) c.name = `${c.name} ${names[c.name]}`;
    }
    turn++;
    for (const [, p] of seats) tell(p.id, { t: 'crew', n: turn, crew });
    on('crew', crew);
    talkTo();
  };
  const let_in = (id, d) => {
    waiting.delete(id);
    const again = friends.has(d.token);
    friends.add(d.token);
    for (const [s, p] of seats)
      if (p.token === d.token) {
        seats.delete(s);
        on('left', { seat: s, again: true });
      }
    let s = 1;
    while (seats.has(s)) s++;
    if (s >= SEATS) return tell(id, { t: 'full' });
    seats.set(s, { id, ...d });
    tell(id, { t: 'in', seat: s });
    on('came', { seat: s, token: d.token, again });
    roll();
  };
  /* ---------- voices ---------- */
  // Everybody hears everybody, straight from one browser to the next. Nothing is recorded, and nobody who was not let in gets any of it.
  const meter = (stream) => {
      try {
        ac ||= new (window.AudioContext || window.webkitAudioContext)();
        ac.resume?.();
        const src = ac.createMediaStreamSource(stream),
          an = ac.createAnalyser();
        an.fftSize = 256;
        src.connect(an);
        return { src, an, buf: new Uint8Array(256) };
      } catch {
        return null;
      }
    },
    loud = (m) => {
      if (!m) return false;
      m.an.getByteTimeDomainData(m.buf);
      let s = 0;
      for (const v of m.buf) s += (v - 128) ** 2;
      return Math.sqrt(s / 256) / 128 > 0.035;
    };
  const others = () =>
      host ? [...seats].map(([, p]) => p.id) : crew.filter((c) => c.seat !== seat).map((c) => (c.id === 'host' ? boss : c.id)),
    sent = new Set();
  function talkTo() {
    const ids = new Set(others());
    if (mic)
      for (const id of ids)
        if (id && !sent.has(id)) {
          sent.add(id);
          try {
            room.addStream(mic, { target: id });
          } catch {
            sent.delete(id);
          }
        }
    for (const id of sent) if (!ids.has(id)) sent.delete(id);
    for (const [id, s] of sounds) {
      const ok = ids.has(id);
      if (ok && !s.on) {
        s.on = true;
        s.el.srcObject = s.stream;
        s.el.play?.().catch(() => {});
        s.m = meter(s.stream);
      }
      if (!ok && s.on) {
        s.on = false;
        s.el.srcObject = null;
      }
    }
  }
  room.onPeerStream((stream, d) => {
    const id = idOf(d);
    sounds.get(id)?.el.pause?.();
    const el = new Audio();
    el.autoplay = true;
    el.setAttribute('playsinline', '');
    sounds.set(id, { stream, el, on: false });
    talkTo();
  });

  // A phone that somebody has locked or put away: whatever plays or listens would keep all of it awake. So nobody is heard, and after a moment the microphone is off, too. When she comes back, so does the talk.
  let nap = 0,
    spoke = false;
  const doze = () => {
    clearTimeout(nap);
    if (document.hidden) {
      spoke ||= !!mic && !muted;
      mic?.getAudioTracks().forEach((t) => (t.enabled = false));
      for (const [, s] of sounds) s.el.pause?.();
      ac?.suspend?.()?.catch?.(() => {});
      nap = setTimeout(() => {
        if (!mic) return;
        mic.getTracks().forEach((t) => t.stop());
        for (const id of sent)
          try {
            room.removeStream(mic, { target: id });
          } catch {
            /* gone already */
          }
        sent.clear();
        mic = mine = null;
        on('voice');
      }, 4000);
      return;
    }
    ac?.resume?.()?.catch?.(() => {});
    for (const [, s] of sounds) if (s.on) s.el.play?.()?.catch?.(() => {});
    if (spoke) {
      spoke = false;
      api.talk().catch(() => on('voice'));
    }
  };
  if (globalThis.matchMedia?.('(pointer: coarse)').matches) document.addEventListener('visibilitychange', doze);

  room.onPeerJoin((p) => {
    if (!host) hi(idOf(p));
  });
  room.onPeerLeave((p) => {
    const id = idOf(p);
    sounds.delete(id);
    sent.delete(id);
    if (closed) return;
    if (host) {
      if (waiting.delete(id)) on('unknock', { id });
      const s = seatOf(id);
      if (s) {
        seats.delete(s);
        on('left', { seat: s });
        roll();
      }
    } else if (id === boss) {
      boss = null;
      if (seat > 0) {
        seat = -1;
        crew = [];
        on('lost');
      }
    }
  });
  room.onError((e) => {
    if (e.code === 'peer-connect-failed') on('blocked');
  });
  wire.onMessage((m, d) => {
    const id = idOf(d);
    if (closed || !m || typeof m !== 'object') return;
    if (host) {
      if (m.t === 'hi') {
        if (m.v !== RULES) return tell(id, { t: 'old' });
        const q = { name: cleanName(m.name), look: cleanLook(m.look), token: String(m.token || '').slice(0, 40) };
        if (friends.has(q.token)) return let_in(id, q);
        if (seats.size + waiting.size >= SEATS - 1) return tell(id, { t: 'full' });
        tell(id, { t: 'door', name: me.name, look: me.look });
        waiting.set(id, q);
        return on('knock', { id, name: q.name, look: q.look });
      }
      const s = seatOf(id);
      if (!s) return;
      if (m.t === 'look') {
        const p = seats.get(s);
        if (!(m.n > (p.n || 0))) return;
        p.n = m.n;
        const was = JSON.stringify([p.name, p.look]);
        p.name = cleanName(m.name);
        p.look = cleanLook(m.look);
        return was === JSON.stringify([p.name, p.look]) ? undefined : roll();
      }
      if (m.t === 'bye') {
        friends.delete(seats.get(s).token);
        seats.delete(s);
        on('left', { seat: s, bye: true });
        return roll();
      }
      return on('msg', { from: s, m });
    }
    if (m.t === 'old') return on('old');
    if (m.t === 'door' && !boss) return on('door', { name: cleanName(m.name), look: cleanLook(m.look) });
    if (m.t === 'no' || m.t === 'full') return seat < 0 && on(m.t);
    if (m.t === 'in' && (seat < 0 || id === boss) && Number.isInteger(m.seat) && m.seat > 0 && m.seat < SEATS) {
      boss = id;
      seat = m.seat;
      seen = -1;
      return on('in', { seat });
    }
    if (id !== boss) return;
    if (m.t === 'crew' && Array.isArray(m.crew)) {
      if (!(m.n > seen)) return;
      seen = m.n;
      crew = m.crew
        .slice(0, SEATS)
        .filter((c) => Number.isInteger(c?.seat))
        .map((c) => ({ seat: c.seat, id: String(c.id), name: cleanName(c.name).slice(0, 14), look: cleanLook(c.look) }));
      on('crew', crew);
      return talkTo();
    }
    if (m.t === 'bye') {
      boss = null;
      seat = -1;
      crew = [];
      return on('bye');
    }
    on('msg', { from: 0, m });
  });
  const api = {
    // Somebody who was invited by name does not have to knock.
    expect(t) {
      if (host) friends.add(t);
    },
    host,
    code,
    get seat() {
      return seat;
    },
    get crew() {
      return crew;
    },
    get friends() {
      return [...friends];
    },
    get waiting() {
      return [...waiting].map(([id, d]) => ({ id, ...d }));
    },
    send: (m) => tell(boss, m),
    to: (s, m) => tell(seats.get(s)?.id, m),
    all: (m) => Promise.all([...seats].map(([, p]) => tell(p.id, m))),
    admit(id, yes) {
      const d = waiting.get(id);
      if (!d) return;
      if (yes) return let_in(id, d);
      waiting.delete(id);
      tell(id, { t: 'no' });
    },
    // Nothing from the host for a while (this screen was asleep, say): knock again. She is known, so the door opens by itself.
    again() {
      if (!host && boss) hi(boss);
    },
    kick(s) {
      const p = seats.get(s);
      if (!p) return;
      seats.delete(s);
      on('left', { seat: s });
      roll();
    },
    look(next) {
      Object.assign(me, next);
      if (host) roll();
      else tell(boss, { t: 'look', n: ++turn, ...me });
    },
    tellAll() {
      if (host && seats.size) roll();
    },
    get mic() {
      return mic ? (muted ? 'muted' : 'on') : 'off';
    },
    get talking() {
      mine ||= mic && meter(mic);
      const o = {};
      if (mic && !muted && loud(mine)) o[seat] = true;
      for (const [id, s] of sounds)
        if (s.on && loud(s.m)) {
          const c = crew.find((q) => (q.id === 'host' ? boss : q.id) === id);
          if (c) o[c.seat] = true;
        }
      return o;
    },
    async talk() {
      if (!mic) {
        mic = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
        });
        if (closed) return mic.getTracks().forEach((t) => t.stop());
        talkTo();
      }
      muted = false;
      mic.getAudioTracks().forEach((t) => (t.enabled = true));
      on('voice');
    },
    mute() {
      muted = true;
      mic?.getAudioTracks().forEach((t) => (t.enabled = false));
      on('voice');
    },
    unblock() {
      for (const [, s] of sounds) if (s.on && s.el.paused) s.el.play?.().catch(() => {});
    },
    async close(bye) {
      if (bye) await (host ? this.all({ t: 'bye' }) : tell(boss, { t: 'bye' }));
      closed = true;
      clearTimeout(nap);
      globalThis.document?.removeEventListener?.('visibilitychange', doze);
      mic?.getTracks().forEach((t) => t.stop());
      for (const [, s] of sounds) s.el.srcObject = null;
      ac?.close?.();
      await new Promise((r) => setTimeout(r, bye ? 150 : 0));
      room.leave();
    },
  };
  return api;
}
