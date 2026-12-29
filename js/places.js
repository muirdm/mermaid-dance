import { tongueName } from './tongue.js';
import { young, GAMES } from './young.js';
// Every game there is, and what its passage at home says. The first one is the adventure in the middle. most: how many can go in together.
export const PLACES = [
  { id: 'plug', name: 'Who Pulled the Plug?', kind: 'Adventure', most: 4 },
  { id: 'typing', name: 'The Quiet Lagoon', kind: 'Typing' },
  { id: 'code', name: 'The Rainbow Pearl', kind: 'Coding' },
  { id: 'mystery', name: 'The Detective Agency', kind: 'Mysteries' },
  {
    id: 'story',
    name: 'The Silly Story Theater',
    get kind() {
      return tongueName();
    },
  },
  { id: 'math', name: "Opaline's Potion Shop", kind: 'Math' },
  { id: 'machine', name: 'The Machine Below', kind: 'Machines' },
  { id: 'escape', name: 'The Leaky Submarine', kind: 'Escape', most: 4 },
  { id: 'reef', name: 'The Reef Games', kind: 'Reef Games', most: 4 },
  { id: 'two', name: 'The Two of Us', kind: 'For two', most: 2 },
  { id: 'inside', name: 'The Inside Story', kind: 'The body' },
  { id: 'tradewind', name: 'Tradewind', kind: 'Trading', most: 4 },
  { id: 'merpal', name: 'Merpal', kind: 'Merpal', most: 4 },
];
// The little one's games behind the same doors have names of their own.
if (young()) for (const p of PLACES) if (GAMES[p.id] && p.id !== 'story') p.kind = GAMES[p.id];
// Can this many go through that door?
export const fits = (id, n) => n <= (PLACES.find((p) => p.id === id)?.most || 1);
