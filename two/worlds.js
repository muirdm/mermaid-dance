// All four worlds, floor by floor and room by room.
import { room } from './sim.js';
import { FLOORS as W1 } from './w1.js';
import { FLOORS as W2 } from './w2.js';
import { FLOORS as W3 } from './w3.js';
import { FLOORS as W4 } from './w4.js';
export const WORLDS = [
  { id: 'light', name: 'The Lighthouse', floors: W1 },
  { id: 'attic', name: 'The Attic', floors: W2 },
  { id: 'stars', name: 'The Observatory', floors: W3 },
  { id: 'mount', name: 'The Quiet Mountain', floors: W4 },
];
// Every room there is, in order. swap: from room to room, the two of them trade places, so that both of them get to do everything.
export const ROOMS = WORLDS.flatMap((w, wi) =>
  w.floors.flatMap((f, fi) =>
    f.rooms.map((r, ri) => ({
      id: `${f.id}:${ri + 1}`,
      wi,
      fi,
      ri,
      floor: f,
      world: w,
      def: { id: `${f.id}:${ri + 1}`, sys: f.sys, roles: f.roles, ...r },
      swap: ri % 2,
      last: ri === f.rooms.length - 1,
      end: ri === f.rooms.length - 1 && fi === w.floors.length - 1,
    })),
  ),
);
export const roomAt = (id) => ROOMS.findIndex((r) => r.id === id);
export const build = (id) => {
  const r = ROOMS.find((q) => q.id === id);
  return r && room(r.def);
};
