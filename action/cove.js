// Home. She stands in the middle, at the gate to the big adventure, and every other game has a passage on one side or the other.
// All of it fits on one screen. There is room for more: SPOTS is a list of floors, and it can go up as far as it likes.
import { T } from './sim.js';
import { Builder } from './lowtide.js';
const L0 = ['typing', 'code', 'math', 'machine'], R0 = ['mystery', 'escape', 'story', 'reef'], FLOOR = 4;
// open: which doors there are, for somebody young. The others close up.
export function cove(tall = false, open = null) {
  // Two doors side by side on every floor, the first one nearer to the gate.
  const LEFT = L0.filter((d) => !open || open(d)), RIGHT = R0.filter((d) => !open || open(d)), floors = Math.ceil(Math.max(LEFT.length, RIGHT.length) / 2), W = 61, C = 30, G = Math.max(floors, 2) * FLOOR + 9, at = tall ? [3.45, 5.9] : [7.3, 11.3], off = at[1], b = new Builder(W, G + 9); b.ground(0, W - 1, G);
  const side = (list, d) => { for (let i = 0; i < floors; i++) { const y = G - i * FLOOR, two = [0, 1].map((k) => list[i * 2 + k]); if (i && (two.some(Boolean) || !open)) { const xs = at.map((q) => C + 0.5 + d * q), l = Math.min(...xs) - (tall ? 1.3 : 1.9), r = Math.max(...xs) + (tall ? 1.3 : 1.9); b.ledge(Math.round(l), y, Math.round(r) - Math.round(l)); }
    two.forEach((t, k) => { const x = C + d * at[k]; if (t) b.put('way', x, y, { to: t }); else if (i && !open) b.put('npc', x, y, { who: 'norman', down: true }).say(x - 3, y, 'norman', 'Something is going to go here. I am keeping it warm.', { w: 330, h: 60, at: [x - (tall ? 1.4 : 0), y - 2.4] }); }); } };
  side(LEFT, -1); side(RIGHT, 1); b.put('way', C, G, { to: 'plug', gate: true });
  if (!tall) b.deco('post', C - 4.4, G, { text: 'move' }).deco('post', C + 4.4, G, { text: 'jump' }).deco('weed', C - 9.3, G).deco('weed', C + 9.3, G).deco('weed', C - 17, G).deco('weed', C + 16, G).deco('castle', C + 19, G).deco('boat', C - 20, G);
  const up = Math.max((floors - 1) * FLOOR + 4, tall ? 9.6 : 11.4);
  return { id: 'cove', name: 'Home', tall, home: { at: at.map((q) => q * T), x: (C + 0.5) * T, y: G * T, wide: (off * 2 + (tall ? 2.7 : 3.4)) * T, high: (up + (tall ? 2.2 : 0.35)) * T, title: (G - up - (tall ? 0.45 : -2.95)) * T }, big: tall ? 1.35 : 1.6, W: b.W, H: b.H, g: b.g, wet: b.wet, things: b.things, flows: [], marks: b.marks, decor: b.decor, pearls: 0, start: { x: (C + 0.5) * T, y: G * T }, clams: [] };
}
