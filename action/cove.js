// Home. A little cove with a passage to every game, and nobody in it who bites.
import { T } from './sim.js';
import { Builder } from './lowtide.js';
export function cove() {
  const b = new Builder(82, 28), G = 20;
  b.ground(0, 81, G).rock(0, 1, 0, G).rock(80, 81, 0, G);
  /* left: the detective agency, and the lagoon */
  b.rock(2, 13, G - 3, G).rock(14, 15, G - 1, G); b.put('way', 7, G - 3, { to: 'mystery' }).deco('weed', 12, G - 3).ledge(12, G - 7, 3); b.put('way', 20, G, { to: 'typing' }).deco('weed', 24, G).deco('star', 17, G + 1.3);
  /* the middle, where she starts: a pool to splash in */
  b.fill(27, 32, G, G + 3, 0).water(27, 32, G + 1, G + 3).rock(27, 32, G + 4, G + 7); b.deco('post', 35.2, G, { text: 'west' }).deco('post', 41, G, { text: 'east' });
  b.ledge(28, G - 4, 4).ledge(34, G - 7, 3).ledge(22, G - 7, 3); b.put('npc', 29.4, G - 4, { who: 'norman', down: true }).say(26, G - 4, 'norman', 'Down is the best way. But you may go where you like.', { w: 330, h: 60, at: [29.4, G - 6.4] });
  /* right: the rainbow, the potion shop, the dock, and the way out to the big adventure */
  b.rock(43, 58, G - 2, G); b.put('way', 47, G - 2, { to: 'code' }).put('way', 54, G - 2, { to: 'math' }).deco('weed', 50.4, G - 2);
  b.fill(62, 68, G, G + 3, 0).water(62, 68, G + 1, G + 3).rock(62, 68, G + 4, G + 7).ledge(62, G, 7); b.put('way', 65, G, { to: 'escape' }).put('sponge', 60, G); b.put('npc', 70.6, G, { who: 'otto', flip: true }).say(68, G, 'otto', 'Somebody has let ALL of the sea out! My soup is just CARROTS now!', { w: 260, at: [70.6, G - 2] });
  b.put('way', 76, G, { to: 'plug', gate: true });
  return { id: 'cove', name: 'The cove', eye: 0.74, W: b.W, H: b.H, g: b.g, wet: b.wet, things: b.things, flows: [], marks: b.marks, decor: b.decor, pearls: 0, start: { x: 38.6 * T, y: G * T }, clams: [] };
}
