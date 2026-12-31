// The days. Each one is a World with a plan: what is there at the start, what happens when, and what it is about.
// icon and song: how it looks and sounds. sees: organs that only this day shows. line: what stands at the top. track: she is on her way somewhere.
// won: over the page at the end, and sum: what it says there.
// It only looks at the World, so that a robot can play it. `on` is told what happens, for the coach.
import { World } from './sim.js';
import { cold, COLD, tunnel, SEATS, dusty, dive } from './days.js';
import { WEEK2 } from './missions2.js';

export const RACE = { strokes: 175, rival: 156, ready: 60, grapes: 0.62 };
// The currents in the dead water: against her, or with her.
export const CURRENTS = [
  { to: 0.2, k: 0 },
  { to: 0.42, k: 1 },
  { to: 0.62, k: -1 },
  { to: 0.82, k: 1 },
  { to: 1, k: 0 },
];
export const TIDE = 330;
const times = (n) => (!n ? 'not once' : n === 1 ? 'once' : `${n} times`),
  clockish = (t) => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;
const pct = (k) => Math.round(k * 100);
export const MISSIONS = [
  {
    id: 'race',
    name: 'The race',
    teaches: 'Blood, breath and food',
    goal: 'Beat Dash to the buoy.',
    icon: 'heart',
    song: 'inrace',
    track: true,
    meals: 2, // how many she may pick before it begins
    line: (w) =>
      w.race.t < 0 ? `The race starts in ${Math.ceil(-w.race.t)}` : `${pct(w.race.mine || 0)}% of the way. Dash: ${pct(w.race.rival)}%`,
    won: 'She won!',
    sum: (w) => [
      `${w.reds.length} red cells carried her oxygen.`,
      w.count.dry > 3
        ? `She was out of sugar for ${Math.round(w.count.dry)} seconds. In that time she burned fat, and swam more slowly.`
        : 'Her sugar lasted all the way.',
    ],
    make: (o) => new World({ reds: 9, sugar: 22, protein: 12, can: ['red'], levels: { gut: 1, marrow: 1, tail: 0 }, ...o }),
    begin(w) {
      w.squad('macro', w.ups.has('guard') ? 5 : 3, 1020, 330);
      w.mild = 1.7;
      w.race = { t: -RACE.ready, rival: 0, held: true };
      w.swims = false;
    },
    step(w, dt) {
      const r = w.race;
      if (r.held) return; // the coach is still talking
      const before = r.t;
      r.t += dt;
      if (before < -30 && r.t >= -30) {
        for (let i = 0; i < 4; i++) w.germ('rod', 380 + i * 26, 440 + (i % 2) * 22, { age: 0 });
        w.say('tailgerms');
      }
      if (before < 0 && r.t >= 0) {
        w.swims = true;
        w.say('go');
      }
      if (r.t < 0) return;
      // Dash starts fast, gets tired, and has something left for the end
      const T = RACE.rival,
        k = Math.min(1, r.t / T);
      r.rival = k + 0.055 * Math.sin(Math.PI * 2 * k) * (1 - k * 0.3);
      r.mine = Math.min(1, w.strokes / RACE.strokes);
      // the grapes float at one place, and she swims past them
      if (w.snack && r.mine > RACE.grapes) w.snack = false;
      for (const [at, id] of [
        [0.3, 'third'],
        [0.42, 'grapes'],
        [0.75, 'last'],
      ])
        if (r.mine > at && !w.seen.has(id)) {
          w.seen.add(id);
          w.say(id);
          if (id === 'grapes') w.snack = true;
          if (id === 'third') for (let i = 0; i < 5; i++) w.germ('rod', 300 + i * 34, 330 + (i % 2) * 60, { age: 0 });
        }
      if (r.mine >= 1) w.end('won');
      else if (k >= 1) w.end('lost', 'race');
    },
    stars: [
      ['She won the race', () => true],
      ['No germs left in her at the end', (w) => !w.germs.length],
      ['Out of sugar for less than 20 seconds', (w) => w.count.dry < 20],
    ],
  },
  {
    id: 'scrape',
    name: 'The scrape',
    teaches: 'Skin, and the cells that defend it',
    goal: 'Close the hole, then get rid of every germ.',
    icon: 'skin',
    line(w) {
      const h = w.wounds.find((q) => q.open > 0);
      return `${h ? `Hole: ${pct(1 - h.open / h.size)}% closed. ` : ''}Germs: ${w.germs.length}`;
    },
    won: 'All closed, all clean',
    sum: (w) => [
      `Your cells ate ${w.count.eaten} germs. ${w.count.lost ? `${w.count.lost} of them did not come back.` : 'All of them came back.'}`,
      `At the worst moment there were ${w.count.peak} germs in her.`,
    ],
    make: (o) =>
      new World({
        reds: 13,
        sugar: 30,
        protein: 30,
        can: ['red', 'plate', 'neutro', 'macro', 'bcell'],
        levels: { gut: 2, marrow: 2, node: 1, fin: 1 },
        food: ['noodle', 'clam'],
        ...o,
      }),
    begin(w) {
      w.squad('macro', w.ups.has('guard') ? 5 : 3, 520, 330);
      w.open(158, 545, 30, { every: 4.6, each: 2, left: 90 });
      for (let i = 0; i < 4; i++) w.germ('rod', 180 + i * 34, 480 - i * 22);
    },
    lunch: [35, 80, 125, 170, 215, 260, 305, 350, 395, 440, 485],
    step(w) {
      const shut = w.wounds.every((q) => q.open <= 0);
      // Everybody scratches it.
      if (shut && !w.itch) {
        w.itch = w.t + 16;
        w.say('itch');
      }
      if (w.itch && w.t > w.itch && w.wounds.length < 2) {
        w.open(196, 238, 15, { every: 5.6, each: 2, left: 90, slicks: 0.1 });
        for (let i = 0; i < 2; i++) w.germ('slick', 300 + i * 40, 330 + i * 26);
        w.say('scratch');
      }
      if (shut && w.wounds.length > 1 && !w.germs.length) w.end('won');
    },
    stars: [
      ['The hole is closed and she is healthy', () => true],
      ['Never more than 25 germs at once', (w) => w.count.peak <= 25],
      ['Done in less than five minutes', (w) => w.t < 300],
    ],
  },
  {
    id: 'numb',
    name: 'The numb fin',
    teaches: 'Nerves, and who is faster than the brain',
    goal: 'Mend the nerve, and find out what is living in the dark.',
    icon: 'brain',
    sees: ['spine'],
    line: (w) =>
      `${w.heat ? 'Hot water! ' : w.nerve < 1 ? `Nerve: ${pct(w.nerve)}% mended. ` : w.due < 1e8 ? `Hot water in ${Math.max(1, Math.ceil(w.due))}. ` : ''}Germs${w.nerve < 1 ? ' in sight' : ''}: ${w.germs.filter((q) => w.lit(q)).length}`,
    won: 'She can feel it again',
    sum: (w) => [
      `Your cells ate ${w.count.eaten} germs, most of them in the dark.`,
      w.count.burns
        ? `Hot water burned her ${w.count.burns === 1 ? 'once' : `${w.count.burns} times`}.`
        : 'The hot water never burned her. That was the reflex.',
    ],
    make: (o) =>
      new World({
        reds: 13,
        sugar: 34,
        protein: 30,
        can: ['red', 'plate', 'neutro', 'macro', 'bcell', 'mender', 'relay'],
        levels: { gut: 2, marrow: 2, node: 0, spine: 1 },
        food: ['clam', 'noodle'],
        known: ['slick'],
        ...o,
      }),
    begin(w) {
      w.nerve = 0;
      w.relay = false;
      w.squad('macro', w.ups.has('guard') ? 5 : 3, 700, 420);
      w.squad('neutro', 5, 690, 320);
      for (const [x, y] of [
        [430, 450],
        [330, 316],
        [130, 545],
        [104, 180],
      ])
        w.germ('nest', x, y);
      for (const [x, y] of [
        [455, 300],
        [470, 440],
        [400, 420],
        [300, 350],
        [110, 200],
        [130, 220],
      ])
        w.germ('rod', x, y);
      // the slippery ones from yesterday: this time somebody remembers them
      for (const [x, y] of [
        [350, 440],
        [220, 350],
        [150, 480],
      ])
        w.germ('slick', x, y);
      w.blasts = 0;
      w.due = 1e9;
    },
    lunch: [35, 80, 125, 170, 215, 260, 305, 350, 395, 440, 485],
    step(w, dt) {
      if (w.nerve >= 1 && w.due > 1e8 && w.blasts < 3) w.due = 7;
      w.due -= dt;
      if (w.due <= 0) {
        w.blasts++;
        w.hot();
        w.due = w.blasts < 3 ? 24 : 1e9;
      }
      if (w.nerve >= 1 && w.blasts >= 3 && !w.heat && !w.germs.length) w.end('won');
    },
    stars: [
      ['She can feel her fin again, and nobody else lives there', () => true],
      ['Hot water burned her no more than once', (w) => w.count.burns <= 1],
      ['Done in less than six minutes', (w) => w.t < 360],
    ],
  },
  {
    id: 'cold',
    name: 'The cold',
    teaches: 'Viruses, and the cells that find them',
    goal: 'Get rid of every sniffler, also of the ones that hide.',
    icon: 'lungs',
    line: (w) =>
      `Healthy cells: ${w.house.filter((h) => h.st === 'ok' || h.st === 'sick').length} of ${w.house.length}. Snifflers in sight: ${w.germs.filter((g) => g.k === 'sniff').length}`,
    won: 'She can breathe through her nose again',
    sum: (w) => [
      `Your killer cells found ${w.count.found || 0} snifflers that were hiding.`,
      w.count.sneezed ? `She sneezed out ${w.count.sneezed} more. Dash says thank you.` : 'She did not sneeze once.',
    ],
    make: (o) =>
      new World({
        reds: 13,
        sugar: 34,
        protein: 32,
        can: ['red', 'neutro', 'macro', 'bcell', 'tcell'],
        levels: { gut: 2, marrow: 1, node: 1 },
        food: ['soup'],
        ...o,
      }),
    begin(w) {
      cold.begin(w);
      w.squad('macro', w.ups.has('guard') ? 5 : 3, 1560, 400);
      w.wave = 0;
      w.fewest = 99;
    },
    lunch: [40, 85, 130, 175, 220, 265, 310, 355, 400, 445, 490, 535],
    step(w, dt) {
      const W = [
        [3, 5],
        [75, 4],
        [140, 4],
      ];
      if (w.wave < W.length && w.t > W[w.wave][0]) {
        cold.come(w, W[w.wave][1]);
        if (w.wave) w.say('dashed');
        w.wave++;
      }
      cold.step(w, dt);
      w.fewest = Math.min(w.fewest, cold.ok(w));
      if (w.house.some((h) => h.st === 'sick' && h.t > COLD.shows)) w.say('sick');
      if (w.wave >= W.length && !w.germs.length && !w.house.some((h) => h.st === 'sick')) w.end('won');
    },
    stars: [
      ['She is healthy again', () => true],
      ['Never fewer than 15 of the cells left', (w) => w.fewest >= 15],
      ['Done in less than five minutes', (w) => w.t < 300],
    ],
  },
  {
    id: 'clam',
    name: 'The old clam',
    teaches: 'The gut, and who lives in it',
    goal: 'Get the cramplings off the seats, and good germs on at least 14 of them.',
    icon: 'stomach',
    chips: ['sugar', 'water', 'reds'],
    menu: ['broth', 'kelp', 'noodle'],
    // This one happens in her belly, so that is what there is to see.
    box: { x0: 676, x1: 1482, y0: 122, y1: 612 },
    line: (w) => `Good germs: ${tunnel.n(w, 'pal')} of ${SEATS}. Cramplings: ${tunnel.n(w, 'cramp')}`,
    won: 'Her tummy is quiet',
    sum: (w) => [
      `She threw up ${times(w.count.ups)}, and there ${w.count.flushes === 1 ? 'was one big flush' : `were ${w.count.flushes || 'no'} big flushes`}. We will not talk about it.`,
      `At the worst moment she had ${Math.round(w.count.driest)} water left.`,
    ],
    make: (o) => new World({ reds: 14, sugar: 30, protein: 26, can: ['red', 'neutro', 'macro'], levels: { gut: 2, marrow: 1 }, ...o }),
    begin(w) {
      tunnel.begin(w);
      w.squad('macro', w.ups.has('guard') ? 5 : 3, 900, 300);
      w.eat('bad', true);
      w.eat('noodle', true);
      // she ate it an hour ago
      for (let i = 0; i < 4; i++) w.tube.push({ m: 'bad', at: 2 + i * 3, left: 1, of: 1.2, fiber: 0, bad: i % 2 === 0 });
      w.more = 95;
    },
    lunch: [22, 50, 80, 112, 144, 176, 208, 240, 272, 304, 336, 368, 400, 432, 464, 496, 528, 560],
    step(w, dt) {
      tunnel.step(w, dt);
      if (tunnel.n(w, 'cramp') > 2) w.say('cramps');
      if (tunnel.n(w, 'pal') < 7) w.say('empty');
      if (w.water < 26) w.say('thirsty');
      if (w.more && w.t > w.more) {
        w.more = 0;
        w.eat('bad');
        w.say('second');
      }
      if (!w.more && !tunnel.foul(w) && tunnel.n(w, 'pal') >= 14 && !w.germs.length) w.end('won');
    },
    stars: [
      ['Nobody lives in there who should not', () => true],
      ['Never less than 25 water', (w) => w.count.driest >= 25],
      ['Never fewer than 6 good germs', (w) => w.count.fewest >= 6],
    ],
  },
  {
    id: 'dust',
    name: 'The flower field',
    teaches: 'Allergies: when the guards are wrong',
    goal: 'Get through the field before her airways swell shut.',
    icon: 'node',
    track: true,
    line: (w) => `${pct(w.way)}% of the way. Airways: ${pct(1 - w.tight)}% open`,
    won: 'Out of the flowers',
    sum: (w) => [
      `Her alarm cells went off ${times(w.count.rang)}, and there was nothing to be afraid of.`,
      w.count.met > 8
        ? 'They met a lot of dust while they were calm. Next time they will make less of a fuss.'
        : 'They still think that dust is dangerous.',
    ],
    make: (o) =>
      new World({
        reds: 15,
        sugar: 40,
        protein: 30,
        can: ['red', 'neutro', 'macro', 'calmer'],
        levels: { gut: 1, marrow: 1, node: 1, tail: 2 },
        food: ['noodle', 'soup'],
        ...o,
      }),
    begin(w) {
      dusty.begin(w);
      w.squad('macro', w.ups.has('guard') ? 5 : 3, 1180, 360);
      w.squad('neutro', 6, 1500, 370);
      w.swims = true;
      w.mild = 1.5;
      w.way = 0;
      w.next1 = 22;
      w.puffs = 0;
    },
    lunch: [60, 120, 180, 240, 300],
    step(w, dt) {
      dusty.step(w, dt);
      if (w.ph !== 'play') return;
      w.way = Math.min(1, w.strokes / 185);
      if ((w.next1 -= dt) <= 0) {
        w.puffs++;
        // three thick clouds, with clearer water in between
        const thick = Math.sin(w.way * Math.PI * 6 - 1.6) > -0.2;
        w.next1 = thick ? 3.6 : 6.5;
        dusty.puff(w, thick ? 3 : 1, w.puffs % 7 === 5 ? 3 : 0);
        w.say('dust');
        if (w.puffs % 7 === 5) w.say('mixed');
      }
      if (w.tight > 0.45) w.say('swollen');
      if (w.way >= 1) w.end('won');
    },
    stars: [
      ['She is through', () => true],
      ['Her airways were always at least a third open', (w) => w.count.tightest <= 0.67],
      ['No real germs left in her', (w) => !w.germs.length],
    ],
  },
  {
    id: 'dive',
    name: 'The dead water',
    teaches: 'Holding your breath',
    goal: 'Get to the other side with the air that she has.',
    icon: 'liver',
    song: 'inrace',
    track: true,
    sees: ['arms', 'fin'],
    chips: ['sugar', 'air', 'reds'],
    zones: CURRENTS,
    line: (w) =>
      w.air === null
        ? `She goes in ${Math.max(0, Math.ceil(45 - w.t))} seconds`
        : `${pct(w.way)}% of the way. ${{ '-1': 'The current is against her', 0: 'No current', 1: 'The current carries her' }[w.current]}`,
    won: 'Air!',
    sum: (w) => [
      `She had ${pct((w.air || 0) / w.room)}% of her air left.`,
      w.count.naps ? `Something fell asleep ${times(w.count.naps)} because it got no oxygen.` : 'Nobody had to fall asleep on the way.',
    ],
    make: (o) =>
      new World({
        reds: 12,
        sugar: 50,
        protein: 26,
        can: ['red'],
        levels: { gut: 1, marrow: 1, tail: 0, fin: 1, arms: 1 },
        food: ['noodle'],
        ...o,
      }),
    begin(w) {
      dive.begin(w);
      w.way = 0;
      w.current = 0;
    },
    step(w, dt) {
      if (w.air === null) {
        if (w.t < 45) return;
        dive.shut(w);
        w.swims = true;
        w.strokes = 0;
      }
      dive.step(w, dt);
      if (w.ph !== 'play') return;
      const z = CURRENTS.find((q) => w.way < q.to)?.k || 0;
      if (z !== w.current) {
        w.current = z;
        w.say(z > 0 ? 'with' : z < 0 ? 'against' : 'still');
      }
      w.drive = w.drive1 * (z < 0 ? 0.72 : 1);
      if (z > 0) w.strokes += dt * 1.1;
      if (w.air < w.room * 0.3) w.say('lowair');
      w.way = Math.min(1, w.strokes / 122);
      if (w.way >= 1) w.end('won');
    },
    stars: [
      ['She is on the other side', () => true],
      ['Nobody fell asleep', (w) => !w.count.naps],
      ['A tenth of her air was left', (w) => w.air >= w.room * 0.1],
    ],
  },
  {
    id: 'cross',
    name: 'The Great Crossing',
    teaches: 'Everybody together',
    goal: 'Get her to the other side before the tide turns.',
    icon: 'tail',
    song: 'inrace',
    track: true,
    sees: ['arms', 'fin', 'spine'],
    meals: 2,
    zones: [
      { to: 0.14, k: 0, name: 'Open sea' },
      { to: 0.32, k: 0, name: 'Coral gate' },
      { to: 0.48, k: 0, name: 'Hot vents' },
      { to: 0.66, k: 0, name: 'Dead water' },
      { to: 0.86, k: 0, name: 'Flowers' },
      { to: 1, k: 0, name: 'Last stretch' },
    ],
    line: (w) =>
      `${w.where}. ${w.air !== null ? `Air: ${pct(w.air / w.room)}%. ` : w.tight > 0.05 ? `Airways: ${pct(1 - w.tight)}% open. ` : ''}Tide in ${clockish(TIDE - w.t)}`,
    won: 'She did it',
    sum: (w) => [
      `She swam all the way in ${clockish(w.t)}, with ${w.reds.length} red cells and one captain.`,
      `Your cells ate ${w.count.eaten} germs on the way. Nobody outside noticed.`,
    ],
    make: (o) =>
      new World({
        reds: 14,
        sugar: 40,
        protein: 34,
        can: ['red', 'plate', 'neutro', 'macro', 'bcell', 'calmer'],
        levels: { gut: 2, marrow: 2, node: 1, tail: 2, fin: 1, arms: 1 },
        known: ['slick'],
        ...o,
      }),
    begin(w) {
      dusty.begin(w);
      dive.begin(w);
      w.room = Math.round(w.room * 0.52);
      w.squad('macro', w.ups.has('guard') ? 5 : 3, 900, 300);
      w.squad('neutro', 5, 700, 330);
      w.swims = true;
      w.way = 0;
      w.where = 'Open sea';
      w.mild = 1.4;
      w.next1 = 0;
      w.puffs = 0;
      w.drive1 = 1;
    },
    lunch: [40, 90, 140, 190, 240, 290, 340],
    step(w, dt) {
      dusty.step(w, dt);
      dive.step(w, dt);
      if (w.ph !== 'play') return;
      w.drive = w.drive1 ?? 1;
      w.way = Math.min(1, w.strokes / 470);
      const z = this.zones.find((q) => w.way < q.to)?.name || 'Last stretch';
      if (z !== w.where) {
        if (w.where === 'Dead water') {
          dive.open(w);
          w.drive1 = 1;
        }
        w.where = z;
        w.blasts = 0;
        if (z === 'Coral gate') w.open(300, 455, w.ups.has('rind') ? 9 : 14, { every: 4.6, each: 2, left: 24, slicks: 4 });
        else if (z === 'Hot vents') w.due = 3;
        else if (z === 'Dead water') dive.shut(w);
        w.say({ 'Coral gate': 'coral', 'Hot vents': 'vents', 'Dead water': 'dead', Flowers: 'flowers', 'Last stretch': 'final' }[z]);
      }
      if (z === 'Hot vents' && w.blasts < 3 && (w.due -= dt) <= 0) {
        w.blasts++;
        w.due = 14;
        w.hot();
      }
      if (z === 'Flowers' && (w.next1 -= dt) <= 0) {
        w.next1 = 4;
        dusty.puff(w, 3, ++w.puffs % 6 === 4 ? 3 : 0);
      }
      if (w.way >= 1) w.end('won');
      else if (w.t >= TIDE) w.end('lost', 'tide');
    },
    stars: [
      ['She made the Great Crossing', () => true],
      ['No germs left in her at the end', (w) => !w.germs.length],
      ['40 seconds before the tide', (w) => w.t < TIDE - 40],
    ],
  },
  ...WEEK2,
];
// One step of a day, with everything that belongs to it.
export function live(m, w, dt) {
  w.step(dt);
  if (w.ph !== 'play') return;
  if (m.lunch && w.t >= (m.lunch[w.fed || 0] ?? 1e9)) {
    w.fed = (w.fed || 0) + 1;
    w.hungry = true;
    w.say('hungry');
  }
  m.step(w, dt);
}
