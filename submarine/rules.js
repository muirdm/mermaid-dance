// What happens next, with no screen and no network, so the tests can play the whole voyage. One player's browser runs this and sends the
// result (S) to the others. S is everything the players share, and it is small enough to send whole every time.
import { draw } from '../js/kit.js';
import { KINDS } from './kinds.js';
import { VOYAGE } from './voyage.js';
export const AIR = 3,
  BOOK = 2; // BOOK goes up whenever the voyage changes, so that nobody carries on from a place that has moved
const QUIET = ['scene', 'cast', 'fx', 'crowd'];
export const beatAt = (S) => VOYAGE[S.ch]?.beats[S.i];
export const roundOf = (S) => {
  const b = beatAt(S);
  return b.rounds ? b.rounds[S.lvl.round] : b;
};
// Who is on board: S.team is a list of seats, and everywhere else in here a player is her place in that list, from 0.
export const crewOf = (S) => S.team?.length || 2;
const puzzles = (S) => VOYAGE[S.ch].beats.slice(0, S.i).filter((b) => b.t === 'level').length + (S.lvl?.round || 0);
// Which half does this player get? They trade places every time. With more than two, some share a half, and not always with the same one.
export const roleOf = (S, at) => {
  const n = crewOf(S),
    k = puzzles(S),
    q = (at + k) % n;
  return n === 4 && k % 4 > 1 ? (q > 1 ? 'b' : 'a') : q % 2 ? 'b' : 'a';
};
// Everybody who has the same half, in order.
export const matesOf = (S, at) => Array.from({ length: crewOf(S) }, (_, i) => i).filter((i) => roleOf(S, i) === roleOf(S, at));
// Two of them do the talking, and it is somebody else's turn after every puzzle.
export const voiceOf = (S, who) => {
  const n = crewOf(S);
  return n < 3
    ? who === 'two'
      ? 1
      : 0
    : (VOYAGE[S.ch].beats.slice(0, S.i).filter((b) => b.t === 'level').length * 2 + (who === 'two' ? 1 : 0)) % n;
};
// Somebody came or went.
export const withTeam = (S0, team) => {
  const S = structuredClone(S0);
  S.team = team;
  S.ready = null;
  S.v++;
  return S;
};
const cache = {};
export function puzzle(S, solo) {
  const src = roundOf(S),
    K = KINDS[src.kind || beatAt(S).kind],
    id = `${S.ch}|${S.i}|${S.lvl.round}|${S.lvl.seed}|${!!solo}`;
  if (cache.id !== id) {
    cache.id = id;
    cache.d = { ...draw({ make: (r) => K.make(r, src.lv || 1, src) }, S.lvl.seed, K), solo: !!solo };
    cache.K = K;
  }
  return cache;
}
export const begin = (ch = 0, i = 0, team = [0, 1]) =>
  land({ book: BOOK, team, v: 1, key: 1, ch, i, q: [], fx: [0, []], lvl: null, done: false, card: false });
function setup(S, round = 0, air = AIR) {
  S.lvl = { round, seed: Math.floor(Math.random() * 1e6), st: null, air, miss: 0, asked: 0, bad: [0, '', ''], nice: [0, ''], won: null };
  S.lvl.st = puzzle(S).K.init(puzzle(S).d);
}
// Skip along to the next thing that somebody has to look at.
function land(S) {
  S.key++;
  S.ready = null;
  const names = [];
  S.lvl = null;
  if (S.q.length) return S;
  let b;
  while ((b = beatAt(S)) && QUIET.includes(b.t)) {
    if (b.t === 'fx') names.push(b.name);
    S.i++;
  }
  if (names.length) S.fx = [S.fx[0] + 1, names];
  if (!b) {
    S.card = true;
    return S;
  }
  if (b.t === 'end') {
    S.done = true;
    S.card = true;
    return S;
  }
  if (b.t === 'level') setup(S);
  return S;
}
const next = (S) => {
  if (S.q.length) {
    S.q.shift();
    if (!S.q.length) S.i++;
  } else S.i++;
  return land(S);
};

// S is copied, never changed in place. Returns null when nothing happens.
export function play(S0, act, seat, now = Date.now(), solo = false) {
  if (act.t === 'go') {
    if (!VOYAGE[act.ch]) return null;
    const S = begin(act.ch, act.i || 0, act.team || S0.team);
    S.v = S0.v + 1;
    S.key = S0.key + 1;
    S.fx[0] = S0.fx[0] + 1;
    return S;
  }
  if (act.key !== S0.key) return null;
  const S = structuredClone(S0);
  S.v++;
  const b = beatAt(S);
  if (act.t === 'next') {
    if (S.card) {
      if (S.done) return null;
      S.card = false;
      S.ch++;
      S.i = 0;
      return land(S);
    }
    if (S.lvl) {
      if (!S.lvl.won) return null;
      const rs = b.rounds;
      if (rs && S.lvl.round < rs.length - 1) {
        const air = Math.min(AIR, S.lvl.air + 1);
        S.key++;
        setup(S, S.lvl.round + 1, air);
        return S;
      }
      return next(S);
    }
    if (['pick', 'dance'].includes(b.t) && !S.q.length) return null;
    if (!solo) {
      S.ready = S.ready || Array(crewOf(S)).fill(0);
      if (S.ready[seat]) return null;
      S.ready[seat] = 1;
      if (S.ready.includes(0)) return S;
    }
    return next(S);
  }
  if (act.t === 'pick' && b.t === 'pick' && !S.q.length) {
    const o = b.opts[act.k];
    if (!o) return null;
    S.q = [{ who: `p${seat}`, text: o.line }, ...o.re.map(([who, text]) => ({ who, text }))];
    S.key++;
    return S;
  }
  if (act.t === 'word' && b.t === 'dance') {
    if (
      String(act.w)
        .trim()
        .toLowerCase()
        .replace(/[^a-z]/g, '') === b.answer
    )
      return next(S);
    S.oops = [(S.oops?.[0] || 0) + 1];
    return S;
  }
  if (!S.lvl || S.lvl.won) return null;
  const { d, K } = puzzle(S, solo),
    L = S.lvl;
  if (act.t === 'again') {
    L.st = K.init(d);
    S.key++;
    return S;
  }
  if (act.t === 'asked') {
    L.asked++;
    return S;
  }
  if (act.t === 'skip') {
    if (L.miss < 4 && L.asked < 6) return null;
    L.won = 'Never mind. Biscuit has hit it with a spoon, and it seems to be working now.';
    return S;
  }
  if (act.t !== 'move') return null;
  const role = roleOf(S, seat),
    mates = matesOf(S, seat),
    r = K.act(d, L.st, act.a, role, now, { at: mates.indexOf(seat), of: mates.length, all: crewOf(S) });
  if (!r) return null;
  L.st = r.st;
  if (r.nice) L.nice = [L.nice[0] + 1, r.nice];
  if (r.won) L.won = roundOf(S).win || b.win;
  if (r.bad) {
    L.miss++;
    L.air--;
    L.bad = [L.bad[0] + 1, ...r.bad];
    if (L.air <= 0) {
      L.air = AIR;
      L.seed = (L.seed * 31 + 17) % 1e6;
      L.st = puzzle(S, solo).K.init(puzzle(S, solo).d);
      L.bad = [
        L.bad[0],
        'Fwoomp! That was the last of the water. Your hair is completely flat.',
        'Biscuit has filled the submarine up again. Here is a fresh one, with new numbers.',
      ];
      S.key++;
    }
  }
  return S;
}
export const lineAt = (S) => (S.q.length ? S.q[0] : beatAt(S)?.t === 'say' ? beatAt(S) : null);
