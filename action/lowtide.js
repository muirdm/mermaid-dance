// World 1, level 1. Each stretch shows one new thing somewhere safe, then asks for it somewhere less safe.
import { T, AIR, ROCK, LEDGE, CORAL, SAND, CRACK, DOOR } from './sim.js';
export class Builder {
  constructor(W, H) {
    this.W = W;
    this.H = H;
    this.g = new Uint8Array(W * H);
    this.wet = new Uint8Array(W * H);
    this.things = [];
    this.flows = [];
    this.marks = [];
    this.decor = [];
    this.pearls = 0;
    this.o = 0;
    this.covers = [];
    this.skies = [];
  }
  // Everything after this is built further along, so a new room can go in the middle.
  shift(n) {
    this.o += n;
    return this;
  }
  fill(x0, x1, y0, y1, v) {
    x0 += this.o;
    x1 += this.o;
    for (let y = Math.max(0, y0); y <= Math.min(this.H - 1, y1); y++)
      for (let x = Math.max(0, x0); x <= Math.min(this.W - 1, x1); x++) this.g[y * this.W + x] = v;
    return this;
  }
  ground(x0, x1, y) {
    return this.fill(x0, x1, y, this.H - 1, ROCK);
  }
  rock(x0, x1, y0, y1) {
    return this.fill(x0, x1, y0, y1, ROCK);
  }
  hole(x0, x1, y0, y1) {
    return this.fill(x0, x1, y0, y1, AIR);
  }
  ledge(x, y, w = 3) {
    return this.fill(x, x + w - 1, y, y, LEDGE);
  }
  coral(x0, x1, y) {
    return this.fill(x0, x1, y, y, CORAL);
  }
  sand(x0, x1, y0, y1) {
    return this.fill(x0, x1, y0, y1, SAND);
  }
  crack(x0, x1, y0, y1) {
    return this.fill(x0, x1, y0, y1, CRACK);
  }
  water(x0, x1, y0, y1) {
    x0 += this.o;
    x1 += this.o;
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.wet[y * this.W + x] = 1;
    return this;
  }
  // Painted over like solid ground, until she is standing in it.
  cover(x0, x1, y0, y1) {
    this.covers.push({ x0: x0 + this.o, x1: x1 + this.o, y0, y1, a: 1 });
    return this;
  }
  // Daylight under something that hangs from above. Otherwise it would look like the inside of a cave.
  sky(x0, x1, y0, y1) {
    this.skies.push([x0 + this.o, x1 + this.o, y0, y1]);
    return this;
  }
  // x and y count tiles; a thing stands on the top edge of row y
  put(t, x, y, o = {}) {
    x += this.o;
    this.things.push({ t, x: (x + 0.5) * T, y: y * T, ...o });
    return this;
  }
  shells(...at) {
    for (const [x, y] of at) this.put('shell', x, y);
    return this;
  }
  row(x0, x1, y) {
    for (let x = x0; x <= x1; x++) this.put('shell', x, y);
    return this;
  }
  arc(x0, x1, y, up) {
    const n = x1 - x0;
    for (let i = 0; i <= n; i++) this.put('shell', x0 + i, y - up * Math.sin((Math.PI * i) / n));
    return this;
  }
  pearl(x, y) {
    return this.put('pearl', x, y, { n: this.pearls++ });
  }
  say(x, y, who, text, o = {}) {
    x += this.o;
    if (o.at) o = { ...o, at: [o.at[0] + this.o, o.at[1]] };
    this.marks.push({ id: this.marks.length, x: x * T, y: y * T, who, text, ...o });
    return this;
  }
  deco(k, x, y, o = {}) {
    x += this.o;
    this.decor.push({ k, x: (x + 0.5) * T, y: y * T, ...o });
    return this;
  }
}

export function build() {
  const b = new Builder(318 + 36 + 40, 28),
    G = 19;
  /* 1. The beach. Run, hop, and meet everybody who is blaming Kevin. */
  b.ground(0, 27, G).rock(0, 1, 0, G);
  b.put('npc', 8, G, { who: 'otto', flip: true }).put('npc', 11, G, { who: 'kevin' });
  b.say(4, G, 'otto', 'Kevin! What did you DO?', { w: 260, at: [8, G - 2] }).say(
    9,
    G,
    'kevin',
    'I only sat down! And then the sea went away!',
    { w: 240, at: [11, G - 2] },
  );
  b.rock(16, 18, G - 1, G)
    .rock(19, 22, G - 2, G)
    .row(16, 18, G - 2)
    .row(19, 22, G - 3);
  b.deco('boat', 24, G)
    .deco('post', 2.6, G, { text: 'move' })
    .deco('post', 14, G, { text: 'jump' })
    .deco('weed', 6, G)
    .deco('star', 13, G + 1.4)
    .deco('weed', 22, G - 2);
  /* 2. A small gap with a puddle at the bottom, so the first miss costs nothing. */
  b.ground(28, 31, G + 3)
    .water(28, 31, G + 1, G + 2)
    .arc(28, 31, G - 1, 1.2);
  b.ground(32, 58, G);
  b.fill(28, 28, G + 1, G + 2, AIR);
  // A little cave under the boat, for anybody who looks before they leap.
  b.hole(23, 27, G + 1, G + 2)
    .water(23, 27, G + 1, G + 2)
    .put('chest', 23.6, G + 3, { gives: 'bunny' });
  b.deco('post', 34, G, { text: 'bop' })
    .deco('post', 41, G, { text: 'spin' })
    .put('crab', 38, G, { hint: true, speed: 50 })
    .row(36, 37, G - 0.2);
  b.sand(43, 44, G - 4, G - 1)
    .put('crab', 50, G, { speed: 90 })
    .put('crab', 53, G, { speed: 64 });
  b.row(46, 48, G - 0.2);
  b.deco('castle', 47, G).deco('weed', 56, G);
  /* 3. A wall only a double jump can climb. A ledge halfway catches anybody who misses. */
  b.deco('post', 55, G, { text: 'double' }).ground(59, 84, G - 5);
  b.shells([57, G - 2], [57.4, G - 3.4], [57.8, G - 4.8], [58.4, G - 6]);
  // One bit of this cliff is only sand.
  b.hole(59, 66, G - 2, G - 1)
    .sand(59, 59, G - 2, G - 1)
    .cover(60, 66, G - 2, G - 1)
    .put('chest', 64.5, G, { gives: 'octohat' });
  b.put('crab', 66, G - 5)
    .put('urchin', 72, G - 5)
    .say(67, G - 5, 'biscuit', "Don't land on the spiky ones! Spin at them.", { w: 200 });
  b.row(68, 70, G - 5.2).arc(70, 74, G - 6.2, 1.6);
  b.deco('ribs', 63, G - 5)
    .deco('weed', 76, G - 5)
    .deco('bucketsign', 79, G - 5);
  b.put('clam', 81, G - 5);
  b.ledge(63, G - 8, 4)
    .ledge(68, G - 11, 3)
    .pearl(69, G - 12);
  /* The sleeping statues. The door only opens when they are all awake, and the order is painted on the wall, higher up than she can see from the floor. After a while with no luck, a rainbow arrow starts to show the way. */
  b.ground(85, 120, G - 5)
    .rock(84, 87, 1, G - 14)
    .rock(119, 120, 0, G - 10)
    .fill(119, 120, G - 9, G - 6, DOOR);
  b.put('statue', 91, G - 5, { k: 0 })
    .ledge(95, G - 9, 4)
    .put('statue', 96.5, G - 9, { k: 1 })
    .put('statue', 102, G - 5, { k: 2 })
    .ledge(106, G - 9, 4)
    .put('statue', 107.5, G - 9, { k: 3 });
  b.ledge(100, G - 12, 5)
    .ledge(93, G - 15, 5)
    .ledge(107, G - 15, 5)
    .deco('mural', 102, G - 15.4)
    .deco('nudge', 102, G - 6.6)
    .deco('weed', 88, G - 5)
    .deco('weed', 114, G - 5)
    .row(94, 96, G - 15.2)
    .row(108, 110, G - 15.2);
  // The rock that hangs in the air. Nobody ever looks on top of it.
  b.put('chest', 85, 1, { gives: 'swirl' });
  // Put them all back to bed, and somebody leaves a thank-you.
  b.put('chest', 112, G - 5, { gives: 'nightcap', when: 'night' });
  b.say(86, G - 5, 'biscuit', 'They are fast asleep. Do you think they want a tap?', { w: 260 });
  b.shift(36);
  /* 4. Real gaps now, with ledges to cross. */
  b.ledge(88, G - 5, 3)
    .ledge(94, G - 7, 3)
    .arc(85, 88, G - 6, 1.2)
    .arc(90, 94, G - 7.4, 1.4);
  b.ground(100, 112, G - 6);
  b.shells([97.5, G - 9], [98.6, G - 9]);
  // The cliff she lands on has a hollow under its lip.
  b.hole(100, 104, G - 4, G - 3)
    .cover(101, 104, G - 4, G - 3)
    .put('chest', 103.4, G - 2, { gives: 'snail' });
  b.put('barnacle', 110, G - 6)
    .deco('post', 102, G - 6, { text: 'knock' })
    .deco('weed', 104, G - 6);
  b.row(105, 108, G - 6.2);
  /* 5. The tide pool: a long way down, and swimming. */
  b.ground(113, 160, 27).water(113, 150, G - 3, 26);
  b.rock(113, 114, G - 3, 27);
  b.rock(120, 127, G - 3, G)
    .rock(132, 141, G - 3, G + 1)
    .rock(126, 134, G + 5, 26)
    .rock(141, 144, G + 4, G + 4);
  b.hole(115, 119, G - 6, G - 4);
  b.shells([117, G - 2], [117, G], [117, G + 2], [119, G + 3.4], [121, G + 4], [123, G + 4]);
  b.put('puffer', 123, G + 3.4, { up: 40 })
    .put('puffer', 130, G + 2.6, { up: 60 })
    .put('puffer', 138, G + 4.6, { up: 34, dx: 40 });
  b.row(127, 131, G + 1.6).row(135, 139, G + 5.4);
  b.pearl(122, 26.4).coral(116, 118, 26).coral(135, 140, 26);
  b.deco('post', 111.4, G - 6, { text: 'swim' });
  // The first locked road: a current too strong to swim against, with treasure in plain sight behind it.
  b.rock(145, 160, G + 1, G + 4)
    .rock(145, 160, 27, 27)
    .water(145, 158, G + 5, 26)
    .rock(159, 160, G + 1, 27);
  b.flows.push({ x: (142 + b.o) * T, y: (G + 5) * T, w: 14 * T, h: 3 * T, vx: -2600, strong: true, stop: 340 });
  b.put('chest', 157, 27, { gives: 'fox', far: true });
  b.say(143, 26, 'biscuit', "Too strong! We'll need a faster tail for that one.", { w: 260, h: 130 });
  b.shells([143, G + 2], [145, G], [147, G - 1.4]);
  b.ground(151, 182, G - 3)
    .hole(145, 158, G + 5, 26)
    .water(145, 158, G + 5, 26);
  /* 6. The wreck: up through the ribs, with gulls about. */
  b.put('clam', 153, G - 3).deco('wreck', 166, G - 3);
  b.put('gull', 161, G - 9);
  b.ledge(158, G - 6, 4)
    .ledge(164, G - 9, 4)
    .ledge(170, G - 6, 3)
    .ledge(171, G - 12, 5)
    .ledge(164, G - 14, 4);
  b.row(158, 161, G - 6.2)
    .row(164, 167, G - 9.2)
    .shells([170, G - 7], [171.4, G - 7]);
  b.pearl(165, G - 15);
  b.put('crab', 173, G - 12, { speed: 60 }).put('gull', 177, G - 14);
  b.put('crab', 160, G - 3).put('urchin', 168, G - 3, { roll: 70 });
  // Above the wreck, out of sight: three small steps into the sky.
  b.ledge(178, 3, 2).ledge(183, 2, 1).ledge(188, 1, 3).put('chest', 189, 1, { gives: 'wings' });
  // Norman has been pointing at the floor for years. He's right about this one too.
  b.put('npc', 176, G - 3, { who: 'norman', down: true }).say(174, G - 3, 'norman', 'Down. It is always down. Nobody ever asks.', {
    w: 240,
    h: 200,
    at: [176, G - 5],
  });
  b.crack(179, 181, G - 3, G - 3)
    .hole(176, 184, G - 1, G + 1)
    .hole(179, 181, G - 2, G - 2)
    .fill(179, 181, G - 2, G - 2, CRACK);
  b.rock(174, 186, G + 2, 27).ledge(182, G, 2);
  b.put('chest', 177, G + 2, { gives: 'bucket' })
    .row(180, 183, G + 1.8)
    .deco('post', 178, G - 3, { text: 'dive' });
  b.say(176, G + 2, 'knock', '(knock, knock)', { w: 420, h: 100 });
  /* 7. Sponges over coral, and lifts made of old crates. */
  b.ground(183, 188, G - 3);
  b.hole(183, 184, G - 1, G + 1);
  b.ground(189, 214, G + 4).coral(189, 214, G + 3);
  b.put('sponge', 191, G + 1)
    .rock(190, 192, G + 1, G + 3)
    .arc(189, 194, G - 3, 2.4);
  b.rock(197, 199, G, G + 3)
    .put('sponge', 198, G)
    .ledge(203, G - 5, 3)
    .arc(199, 203, G - 5, 1.6);
  b.put('puffer', 201, G - 1, { up: 70 });
  b.shells([204, G - 5.4], [204, G - 6.4]);
  b.put('lift', 208.6, G - 3, { dx: 96, speed: 1.1 }).put('lift', 213.5, G - 6, { up: 96, speed: 1.2 });
  b.row(207, 210, G - 4.6);
  b.ground(217, 226, G - 6);
  b.ledge(210, G - 11, 3)
    .pearl(211, G - 12)
    .shells([213, G - 9.6]);
  b.put('clam', 219, G - 6)
    .deco('weed', 222, G - 6)
    .deco('ribs', 224, G - 6);
  /* The tide room. High tide gets her up to the ledge, but it floats the barrels up in front of the way out. Low tide clears the way out, but then she can't get up there. */
  b.ground(227, 230, G - 6)
    .ground(231, 266, 26)
    .rock(262, 266, G - 5, 27)
    .rock(262, 266, 0, 9)
    .rock(228, 230, 0, 4);
  b.put('lever', 229, G - 6)
    .ledge(231, 17, 3)
    .ledge(234, 20, 3)
    .ledge(231, 23, 3);
  b.ledge(249, G - 5, 8)
    .put('lever', 251, G - 5)
    .deco('weed', 240, 26)
    .deco('weed', 256, 26)
    .deco('ribs', 245, 26)
    .put('puffer', 239, 22, { up: 40 })
    .row(236, 239, 25.8)
    .row(250, 252, G - 5.2)
    .put('clam', 264, G - 5);
  // A clam that is only at home under water. And a hole near the ceiling: the only way up there is on top of the barrels, as they rise. The lever inside is the way out again.
  b.put('chest', 243, 26, { gives: 'clamhat', wet: true })
    .rock(258, 259, 0, 10)
    .sky(258, 259, 11, 25)
    .hole(262, 266, 5, 7)
    .put('lever', 263, 8)
    .put('chest', 265, 8, { gives: 'tidal' });
  const tide = { x0: 231 + b.o, x1: 261 + b.o, top: 16, low: 26, bottom: 26, float: { x: 260 + b.o, w: 2, h: 5 } };
  b.say(227, G - 6, 'biscuit', 'Somebody has put the sea on a SWITCH?', { w: 200 }).say(
    254,
    17,
    'biscuit',
    'Barrels! They are bobbing about right in front of the way out.',
    { w: 260, h: 150 },
  );
  b.shift(40);
  /* 8. Everything at once. */
  b.ground(227, 232, G - 3)
    .put('crab', 228, G - 3, { speed: 100 })
    .put('crab', 230, G - 3, { speed: 80 });
  b.ledge(235, G - 4, 2).put('gull', 236, G - 10);
  b.ledge(239, G - 6, 2).put('barnacle', 239.5, G - 6);
  b.ledge(243, G - 4, 3);
  b.arc(232, 235, G - 5, 1).arc(236, 239, G - 7, 1);
  b.ground(248, 262, G - 2);
  b.put('urchin', 251, G - 2, { roll: 100 }).put('urchin', 256, G - 2, { roll: 80 });
  b.sand(259, 260, G - 7, G - 3).put('puffer', 246, G - 7, { up: 60 });
  b.shells([246, G - 4.4], [247, G - 4.4]);
  b.row(252, 255, G - 2.2);
  b.ledge(252, G - 6, 3)
    .ledge(256, G - 9, 3)
    .pearl(257, G - 10);
  /* 9. Claude's garden. */
  b.ground(263, 317, G).put('clam', 266, G).deco('fence', 272.5, G).deco('fence', 275, G);
  b.put('mail', 270, G).put('chest', 273, G, { gives: 'paperhat', when: 'mail' });
  b.row(268, 271, G - 0.2);
  b.say(267, G, 'biscuit', 'Somebody LIVES here. Look, a mailbox.', { w: 200 });
  b.deco('fence', 278, G).deco('fence', 305, G);
  b.ledge(282, G - 3, 3).ledge(299, G - 3, 3);
  b.put('gate', 312.6, G).deco('post', 308, G, { text: 'out' });
  b.rock(316, 317, 0, G);
  return {
    id: '1-1',
    name: 'Low Tide',
    sub: 'Where did the water go?',
    W: b.W,
    H: b.H,
    g: b.g,
    wet: b.wet,
    things: b.things,
    flows: b.flows,
    marks: b.marks,
    decor: b.decor,
    covers: b.covers,
    skies: b.skies,
    pearls: b.pearls,
    start: { x: 4.5 * T, y: G * T },
    tide,
    boss: { x: (299 + b.o) * T, y: G * T, wake: (281 + b.o) * T, wall: [277 + b.o, 306 + b.o] },
    clams: b.things.filter((o) => o.t === 'clam').map((o) => ({ x: o.x, y: o.y })),
  };
}
