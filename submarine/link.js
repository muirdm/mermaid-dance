// Connects two browsers straight to each other, for the game and for talking. There is no server of ours.
// Public meeting points (see vendor/trystero.js) introduce the two browsers, and everything after that goes directly between them, encrypted.
// Nobody gets in without the room's secret words, and then only if the player who opened the room says yes.
const ADJ = 'purple sleepy wobbly golden tiny fancy salty bouncy grumpy fluffy striped silly brave dizzy frozen giant happy jolly magic noisy orange polite quick royal shiny spotty stripy sunny velvet windy wiggly zippy cozy crunchy curly dancing floating humming itchy jazzy'.split(' ');
const WHO = 'otter pirate walrus penguin turtle lobster puffin dolphin squid crab whale seahorse pelican shrimp narwhal starfish octopus clam gull eel manatee seal urchin limpet mussel oyster stingray sardine salmon herring mermaid captain sailor wizard dragon kitten hamster rabbit badger beaver'.split(' ');
const EAT = 'pancake waffle pickle noodle muffin cupcake biscuit pretzel burrito taco sandwich popcorn pudding cookie dumpling omelet pizza melon mango lemon cherry banana peanut walnut coconut pumpkin turnip carrot radish potato toast bagel cracker jelly honey butter cheese custard sundae lollipop'.split(' ');
const roll = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }, one = (l) => l[roll(l.length)];
export const newCode = () => `${one(ADJ)}-${one(WHO)}-${one(EAT)}-${10 + roll(90)}`;
// Forgiving about spaces, capital letters and dashes.
export const cleanCode = (t) => String(t).toLowerCase().replace(/^.*#/, '').trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const looksRight = (c) => /^[a-z]+-[a-z]+-[a-z]+-\d\d$/.test(c);
export const newToken = () => [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
const secrets = async (code) => { const e = new TextEncoder(), k = await crypto.subtle.importKey('raw', e.encode(code), 'PBKDF2', false, ['deriveBits']), b = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: e.encode('mermaid.dance/submarine/1'), iterations: 250000 }, k, 512)), hex = (x) => [...x].map((v) => v.toString(16).padStart(2, '0')).join(''); return [hex(b.slice(0, 32)), hex(b.slice(32))]; };

// on(event, data): looking, knock {name}, waiting {name}, joined {name, look, again}, lost, gone, full, no, blocked, msg, voice {mine, theirs}
export async function connect({ code, host, me, token, friend = null, on }) {
  const [{ joinRoom }, [roomId, password]] = await Promise.all([import('../vendor/trystero.js'), secrets(code)]);
  let peer = null, knocking = null, closed = false, mic = null, muted = false, theirs = false, known = friend; const early = new Map(), audio = new Audio(); audio.autoplay = true; audio.setAttribute('playsinline', '');
  const room = joinRoom({ appId: 'mermaid.dance/submarine', password, identity: 'none', ...(globalThis.__relays ? { relayConfig: { urls: globalThis.__relays } } : {}) }, roomId), wire = room.makeAction('m'), tell = (to, m) => wire.send(m, { target: to }).catch(() => {});
  const hi = (to) => tell(to, { t: 'hi', host, name: me.name, look: me.look, token, back: known });
  const meters = {}; let ac = null;
  function meter(k, stream) { try { ac ||= new (window.AudioContext || window.webkitAudioContext)(); ac.resume?.(); meters[k]?.src.disconnect(); if (!stream) { delete meters[k]; return; } const src = ac.createMediaStreamSource(stream), an = ac.createAnalyser(); an.fftSize = 256; src.connect(an); meters[k] = { src, an, buf: new Uint8Array(an.fftSize) }; } catch { /* the glow is only a nicety */ } }
  const level = (k) => { const m = meters[k]; if (!m) return 0; m.an.getByteTimeDomainData(m.buf); let s = 0; for (const v of m.buf) s += (v - 128) ** 2; return Math.sqrt(s / m.buf.length) / 128; };
  const voice = () => on('voice', { mine: mic ? (muted ? 'muted' : 'on') : 'off', theirs });
  function let_in(id, d) { const again = known === d.token; peer = id; known = d.token; knocking = null; if (host) tell(id, { t: 'welcome' }); if (mic) room.addStream(mic, { target: id }); tell(id, { t: 'mic', on: !!mic && !muted }); on('joined', { name: d.name, look: d.look, token: d.token, again }); const s = early.get(id); if (s) hear(s); }
  function hear(stream) { audio.srcObject = stream; audio.play?.().catch(() => on('tap')); meter('theirs', stream); }
  room.onPeerJoin((id) => { const p = typeof id === 'string' ? id : id.peerId; hi(p); });
  room.onPeerLeave((id) => { const p = typeof id === 'string' ? id : id.peerId; early.delete(p); if (knocking?.id === p) { knocking = null; on('looking'); } if (p === peer) { peer = null; theirs = false; audio.srcObject = null; meter('theirs', null); voice(); if (!closed) on('lost'); } });
  room.onPeerStream((stream, { peerId }) => { early.set(peerId, stream); if (peerId === peer) hear(stream); });
  room.onError((e) => { if (e.code === 'peer-connect-failed') on('blocked'); });
  wire.onMessage((m, { peerId: id }) => {
    if (closed || !m || typeof m !== 'object') return;
    if (m.t === 'hi') {
      const d = { name: String(m.name || 'A friend').replace(/[^a-zA-Z '\-]/g, '').slice(0, 14) || 'A friend', look: safeLook(m.look), token: String(m.token || '').slice(0, 40) }; if (m.host === host) return;
      if (known && d.token === known) return host ? let_in(id, d) : (knocking = { id, d }, on('waiting', { name: d.name })); if (peer || (host && known) || knocking) return host ? tell(id, { t: 'full' }) : undefined; knocking = { id, d }; on(host ? 'knock' : 'waiting', { name: d.name }); return;
    }
    if (!host && knocking?.id === id) { if (m.t === 'welcome') return let_in(id, knocking.d); if (m.t === 'no') { knocking = null; return on('no'); } }
    if (!host && m.t === 'full') return on('full'); if (id !== peer) return;
    if (m.t === 'mic') { theirs = !!m.on; return voice(); } if (m.t === 'bye') { peer = null; known = null; return on('gone'); } on('msg', m);
  });
  on('looking');
  return {
    get here() { return !!peer; }, send: (m) => { if (peer) tell(peer, m); }, level, get talking() { return { mine: !muted && level('mine') > 0.035, theirs: level('theirs') > 0.035 }; },
    admit(yes) { if (!knocking) return; const { id, d } = knocking; if (yes) return let_in(id, d); tell(id, { t: 'no' }); knocking = null; on('looking'); },
    // Nothing is recorded or stored: the microphone goes only to the friend, and only while this is on.
    async talk() { if (!mic) { mic = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }); if (closed) { mic.getTracks().forEach((t) => t.stop()); return; } meter('mine', mic); if (peer) room.addStream(mic, { target: peer }); mic.getAudioTracks()[0].onended = () => { mic = null; voice(); }; } muted = false; mic.getAudioTracks().forEach((t) => (t.enabled = true)); if (peer) tell(peer, { t: 'mic', on: true }); voice(); },
    mute() { if (!mic) return; muted = true; mic.getAudioTracks().forEach((t) => (t.enabled = false)); if (peer) tell(peer, { t: 'mic', on: false }); voice(); },
    unblock: () => audio.play?.().catch(() => {}),
    async close(bye) { closed = true; if (bye && peer) await tell(peer, { t: 'bye' }); mic?.getTracks().forEach((t) => t.stop()); mic = null; audio.srcObject = null; ac?.close?.(); room.leave(); },
  };
}
const safeLook = (l) => Object.fromEntries([['skin', 5], ['hair', 6], ['tail', 6], ['style', 3]].map(([k, n]) => [k, Number.isInteger(l?.[k]) && l[k] >= 0 && l[k] < n ? l[k] : 0]));
