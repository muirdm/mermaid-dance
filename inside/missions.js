// The three days. Each one is a World with a plan: what is there at the start, what happens when, and what it is about.
// It only looks at the World, so that a robot can play it. `on` is told what happens, for the coach.
import { World } from './sim.js';

export const RACE = { strokes: 175, rival: 156, ready: 60, grapes: 0.62 };
export const MISSIONS = [
  {
    id: 'race',
    name: 'The race',
    teaches: 'Blood, breath and food',
    goal: 'Beat Dash to the buoy.',
    meals: 2, // how many she may pick before it begins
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
