// Rooms that somebody has made herself, and rooms that friends have sent. A room from another device is looked at closely: only what the machine knows gets in, and nothing else.
import { PARTS, SHELLS, W, H, fits } from './sim.js';
const KEY = 'mermaid-machine-made/v1';
let S = { v: 1, mine: [], got: [] };
const read = () => {
  try {
    const d = JSON.parse(localStorage.getItem(KEY));
    if (d?.v === 1)
      S = {
        v: 1,
        mine: (d.mine || []).map((r) => clean(r, true)).filter(Boolean),
        got: (d.got || []).map((r) => clean(r, true)).filter(Boolean),
      };
  } catch {
    /* nothing yet */
  }
};
const keep = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch {
    /* only for today */
  }
};
export const MOST = { mine: 60, got: 60 },
  NETS = [1, 2, 3],
  NETC = ['', '#7ff3e4', '#ffb84d', '#d79bff'];
// What can stand in a room, and what it can do. source: gives power. sink: needs it.
export const STAND = [
    'hatch',
    'door',
    'socket',
    'switch',
    'plate',
    'wheel',
    'clock',
    'gate',
    'fan',
    'belt',
    'magnet',
    'trap',
    'vent',
    'pipe',
    'girder',
    'spring',
    'launcher',
    'lever',
    'post',
    'spike',
    'flap',
    'turner',
  ],
  SOURCE = ['socket', 'switch', 'plate', 'wheel', 'clock'],
  SINK = ['gate', 'fan', 'belt', 'magnet', 'trap', 'vent'];
export const LOOSE = ['core', 'rock', 'crate'],
  GIVE = [
    'girder',
    'spring',
    'post',
    'launcher',
    'fan',
    'lever',
    'spike',
    'belt',
    'magnet',
    'flap',
    'turner',
    'digger',
    'drill',
    'bridge',
    'climber',
    'glider',
  ];
const whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b,
  words = (t, n) =>
    String(t || '')
      .replace(/[^\p{L}\p{N} .,!?'\-]/gu, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, n);
export const waits = (r) => r.things.filter((o) => o[0] === 'hatch').reduce((k, o) => k + (o[4]?.n || 0), 0);
export const needs = (r) => {
  const n = waits(r);
  return n > 3 ? n - 1 : n;
};
export function clean(r, kept = false) {
  if (
    !r ||
    typeof r !== 'object' ||
    !Array.isArray(r.map) ||
    r.map.length !== H ||
    !r.map.every((l) => typeof l === 'string' && l.length === W && /^[#s.]+$/.test(l)) ||
    !Array.isArray(r.things) ||
    r.things.length > 60
  )
    return null;
  const things = [];
  for (const o of r.things) {
    if (!Array.isArray(o) || !STAND.includes(o[0]) || !whole(o[1], 0, W - 1) || !whole(o[2], 0, H - 1)) return null;
    const [t, x, y] = o,
      a = o[4] || {},
      m = {};
    if (whole(a.net, 1, 3) && (SOURCE.includes(t) || SINK.includes(t))) m.net = a.net;
    if (t === 'hatch') m.n = whole(a.n, 1, 12) ? a.n : 6;
    if (t === 'pipe') {
      if (!Array.isArray(a.to) || !whole(a.to[0], 0, W - 1) || !whole(a.to[1], 0, H - 1)) return null;
      m.to = [a.to[0], a.to[1], whole(a.to[2], 0, 3) ? a.to[2] : 0];
    }
    if (t === 'vent' && (a.kind === 'rock' || a.kind === 'core')) {
      m.kind = a.kind;
      m.gap = 3;
      m.max = 7;
    }
    if (t === 'clock') {
      m.on = whole(a.on, 1, 9) ? a.on : 3;
      m.off = whole(a.off, 1, 9) ? a.off : 3;
    }
    things.push([t, x, y, whole(o[3], 0, PARTS[t].turns - 1) ? o[3] : 0, m]);
  }
  const stuff = (Array.isArray(r.stuff) ? r.stuff : [])
      .filter(
        (o) =>
          Array.isArray(o) &&
          LOOSE.includes(o[0]) &&
          Number.isFinite(o[1]) &&
          Number.isFinite(o[2]) &&
          o[1] > 0 &&
          o[1] < W &&
          o[2] > 0 &&
          o[2] < H,
      )
      .slice(0, 8)
      .map((o) => [o[0], Math.round(o[1] * 2) / 2, Math.round(o[2] * 10) / 10]),
    tray = {};
  for (const t of GIVE) if (whole(r.tray?.[t], 1, 9)) tray[t] = r.tray[t];
  const out = {
    id: /^[a-z0-9]{6,20}$/.test(r.id) ? r.id : fresh1(),
    title: words(r.title, 28),
    by: words(r.by, 14),
    map: r.map.slice(),
    things,
    stuff,
    tray,
    with: {},
  };
  for (const t in tray) {
    if (t === 'climber' || t === 'glider') out.with[t] = { pile: 12 };
    if (t === 'belt' || t === 'magnet') {
      const s = things.find((o) => ['wheel', 'clock'].includes(o[0]) && o[4].net) || things.find((o) => SOURCE.includes(o[0]) && o[4].net);
      if (s) out.with[t] = { net: s[4].net };
    }
  }
  out.need = needs(out);
  if (
    Array.isArray(r.best) &&
    r.best.length < 40 &&
    r.best.every((b) => Array.isArray(b) && PARTS[b[0]] && whole(b[1], 0, W - 1) && whole(b[2], 0, H - 1) && whole(b[3] || 0, 0, 3))
  )
    out.best = r.best.map((b) => [b[0], b[1], b[2], b[3] || 0]);
  if (kept) {
    if (whole(r.done, 1, 99)) out.done = r.done;
    if (r.from) out.from = words(r.from, 14);
    if (r.new) out.new = true;
  }
  return out;
}
export const fresh1 = () => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => (b % 36).toString(36)).join('');
export const empty = (by) => ({
  id: fresh1(),
  title: '',
  by,
  map: Array.from({ length: H }, (_, y) => (y === H - 1 ? '#' : '.').repeat(W)),
  things: [
    ['hatch', 0, 9, 0, { n: 6 }],
    ['door', 18, 9, 0, {}],
  ],
  stuff: [],
  tray: { girder: 2 },
  with: {},
  need: 5,
});
// Can this thing stand here? Everything needs its own squares, and so does the end of a pipe.
export const room1 = (r, t, x, y, but) => fits({ ...r, things: r.things.filter((o) => o !== but) }, [], t, x, y);
// What is still missing before anybody can play it.
export function lacks(r) {
  if (!r.things.some((o) => o[0] === 'hatch')) return 'It needs a way in for the crabs.';
  if (!r.things.some((o) => o[0] === 'door')) return 'It needs a way out.';
  return null;
}
export const mine = () => S.mine,
  got = () => S.got,
  find = (id) => S.mine.find((r) => r.id === id) || S.got.find((r) => r.id === id);
export function store(r) {
  const i = S.mine.findIndex((q) => q.id === r.id);
  if (i >= 0) S.mine[i] = r;
  else S.mine.unshift(r);
  S.mine.splice(MOST.mine);
  keep();
}
export function drop(id) {
  S.mine = S.mine.filter((r) => r.id !== id);
  S.got = S.got.filter((r) => r.id !== id);
  keep();
}
export const save1 = keep;
// Something has arrived. The same room again takes the place of the old one.
export function receive(raw, from) {
  read();
  const r = clean(raw);
  if (!r || !r.best || lacks(r)) return null;
  r.from = words(from, 14);
  r.new = true;
  S.got = [r, ...S.got.filter((q) => q.id !== r.id)].slice(0, MOST.got);
  keep();
  return r;
}
// What goes to a friend. Her way through it stays here.
export const parcel = (r) => ({
  id: r.id,
  title: r.title,
  by: r.by,
  map: r.map,
  things: r.things,
  stuff: r.stuff,
  tray: r.tray,
  best: r.best,
});
read();
void SHELLS;
