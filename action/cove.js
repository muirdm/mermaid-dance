// Home. She stands in the middle, at the gate to the big adventure, and every other game has a passage on one side or the other.
// All of it fits on one screen. There is room for more: SPOTS is a list of floors, and it can go up as far as it likes.
import { T } from './sim.js';
import { Builder } from './lowtide.js';
const L0 = ['typing', 'code', 'math', 'machine'], R0 = ['mystery', 'escape', 'story'], FLOOR = 4;
// open: which doors there are, for somebody young. The others close up.
export function cove(tall = false, open = null) {
  const LEFT = L0.filter((d) => !open || open(d)), RIGHT = R0.filter((d) => !open || open(d)), floors = Math.max(LEFT.length, RIGHT.length), W = 61, C = 30, G = floors * FLOOR + 5, off = tall ? 4.2 : 9, b = new Builder(W, G + 9); b.ground(0, W - 1, G);
  const side = (list, d) => { for (let i = 0; i < floors; i++) { const x = C + d * off, y = G - i * FLOOR; if (i && (list[i] || !open)) b.ledge(tall ? Math.round(x) - (d < 0 ? 2 : 1) : x - 2, y, tall ? 4 : 5); if (list[i]) b.put('way', x, y, { to: list[i] }); else if (i && !open) b.put('npc', x, y, { who: 'norman', down: true }).say(x - 3, y, 'norman', 'Something is going to go here. I am keeping it warm.', { w: 330, h: 60, at: [x - (tall ? 1.4 : 0), y - 2.4] }); } };
  side(LEFT, -1); side(RIGHT, 1); b.put('way', C, G, { to: 'plug', gate: true });
  if (!tall) b.deco('post', C - 4.4, G, { text: 'move' }).deco('post', C + 4.4, G, { text: 'jump' }).deco('weed', C - 12, G).deco('weed', C + 12.4, G).deco('weed', C - 17, G).deco('weed', C + 16, G).deco('castle', C + 19, G).deco('boat', C - 20, G);
  const up = Math.max((floors - 1) * FLOOR + 4, 12);
  return { id: 'cove', name: 'Home', tall, home: { x: (C + 0.5) * T, y: G * T, wide: (off * 2 + (tall ? 4.6 : 4.4)) * T, high: (up + (tall ? 2.2 : 0.35)) * T, title: (G - up - (tall ? 0.45 : -2.95)) * T }, big: tall ? 1.35 : 1.6, W: b.W, H: b.H, g: b.g, wet: b.wet, things: b.things, flows: [], marks: b.marks, decor: b.decor, pearls: 0, start: { x: (C + 0.5) * T, y: G * T }, clams: [] };
}
