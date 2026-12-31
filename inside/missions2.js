// The days of the second week. What an entry means is explained in missions.js; what is new here:
// shows(w): the organs that are drawn, in place of the usual ones. board(w): what fills the picture today, if it is not the whole body ('bone', 'tube' or 'brain'). boxes: how much of her there is to see then.
import { World } from './sim.js';
import { frost, OUTSIDE, GREEN, bone, sweet, kidney, mind, night, NIGHTLONG, KEPT, MEMORIES } from './days2.js';
const pct = (k) => Math.round(k * 100);
const clockish = (t) => `${Math.floor(Math.max(0, t) / 60)}:${String(Math.floor(Math.max(0, t) % 60)).padStart(2, '0')}`;
const BODY = ['heart', 'lungs', 'liver', 'stomach', 'brain', 'gut', 'marrow', 'tail'];
// Celsius and Fahrenheit, since both are used at the dinner table.
export const degrees = (c) => `${(c * 1.8 + 32).toFixed(1)}°F (${c.toFixed(1)}°C)`;

const ICE = [
  { to: 0.08, at: 'sea' },
  { to: 0.26, at: 'ice' },
  { to: 0.5, at: 'rock' },
  { to: 0.68, at: 'deep' },
  { to: 0.81, at: 'spring' },
  { to: 1, at: 'ice' },
].map((z) => ({ ...z, ...OUTSIDE[z.at] }));
export const FAIR = { test: 232, force: 0.72 };
export const MARKET = { dance: 66, over: 112, again: 168, done: 204, bed: 238, morning: 336 };
export const LAKE = 246;
const GULPS = [11, 74, 138, 196];
const SHY = [
  [52, 82],
  [150, 186],
];
export const VERSES = [
  [0, 16],
  [2, 14],
  [1, 15],
  [0, 14],
  [2, 16],
];
export const EEL = { from: 0.34, to: 0.72, near: 26 };
export const VERSE = 15; // seconds for each of them

export const WEEK2 = [
  {
    id: 'ice',
    name: 'Ice and steam',
    teaches: 'Keeping warm, and keeping cool',
    goal: 'Get her through, and keep her as warm as the brain wants it.',
    icon: 'skin',
    track: true,
    chips: ['sugar', 'water', 'reds'],
    shows: () => [...BODY, 'skin'],
    zones: ICE,
    gauge: (w) => ({ v: w.core, want: w.want, green: GREEN, lo: 34.8, hi: 39.8 }),
    line: (w) => `${OUTSIDE[w.around].name}. ${degrees(w.core)}${w.want > 37.2 ? '. The brain wants her hotter' : ''}`,
    won: 'Warm and dry, more or less',
    sum: (w) => [
      `She was too hot or too cold for ${Math.round(w.count.off || 0)} seconds.`,
      'Under the ice, in the sun and in the hot spring, the inside of her hardly changed. That is a lot of work.',
    ],
    make: (o) =>
      new World({
        reds: 14,
        sugar: 44,
        protein: 26,
        can: ['red', 'neutro', 'macro'],
        levels: { gut: 1, marrow: 1, tail: 2 },
        food: ['noodle'],
        ...o,
      }),
    begin(w) {
      frost.begin(w);
      w.squad('macro', w.ups.has('guard') ? 5 : 3, 900, 300);
      w.swims = true;
      w.way = 0;
    },
    lunch: [45, 95, 145, 195, 245, 295, 345],
    step(w, dt) {
      w.way = Math.min(1, w.strokes / 245);
      const z = ICE.find((q) => w.way < q.to)?.at || 'ice';
      if (z !== w.around) {
        w.around = z;
        w.say({ ice: 'ice1', deep: 'deepice', rock: 'rock', spring: 'spring' }[z]);
      }
      // Germs in the middle of it. So the brain turns the thermostat up for a while.
      if (w.way > 0.31 && !w.seen.has('hotter')) {
        w.seen.add('hotter');
        w.want = 38.3;
        w.mild = 1;
        for (let i = 0; i < 7; i++) w.germ('rod', 820 + i * 40, 300 + (i % 3) * 60, { age: 0 });
        w.say('hotter');
      }
      if (w.want > 37 && w.way > 0.41) {
        w.want = 37;
        w.say('cooler');
      }
      if (w.want > 37) w.mild = w.core > 37.9 ? 2.2 : 0.9;
      frost.step(w, dt);
      if (w.ph !== 'play') return;
      w.drive = w.drive1;
      if (w.way >= 1) w.end('won');
    },
    stars: [
      ['She is through the ice', () => true],
      ['Too hot or too cold for less than 45 seconds', (w) => (w.count.off || 0) < 45],
      ['Her fingers never went numb', (w) => !w.seen.has('numbed')],
    ],
  },
  {
    id: 'crack',
    name: 'The crack',
    teaches: 'Bones, and how they heal',
    goal: 'Mend the bone, and make it strong before Dash needs her arm.',
    icon: 'marrow',
    chips: ['calc', 'protein', 'sugar'],
    menu: ['sard', 'greens', 'noodle'],
    shows: () => ['marrow', 'liver', 'heart', 'arms'],
    board: () => 'bone',
    boxes: { bone: { x0: 690, x1: 1496, y0: 4, y1: 424 } },
    line: (w) =>
      w.test ? 'Dash is hanging on her arm!' : `Weakest spot: ${pct(bone.weakest(w))}%. Dash is on top in ${clockish(FAIR.test - w.t)}`,
    won: 'It holds',
    sum: (w) => [
      `The weakest spot of her bone is at ${pct(bone.weakest(w))}%, and Dash is quite heavy.`,
      w.count.cracks
        ? `It cracked again ${w.count.cracks === 1 ? 'once' : `${w.count.cracks} times`} on the way.`
        : 'It never cracked again on the way.',
    ],
    make: (o) =>
      new World({
        reds: 14,
        sugar: 34,
        protein: 30,
        can: ['red', 'breaker', 'builder'],
        levels: { gut: 2, marrow: 2, arms: 1 },
        food: ['sard'],
        ...o,
      }),
    begin(w) {
      bone.begin(w);
      if (w.ups.has('crew')) {
        w.squad('breaker', 1, 860, 300);
        w.squad('builder', 2, 900, 300);
      }
    },
    lunch: [28, 58, 88, 118, 148, 178, 208, 236],
    step(w, dt) {
      bone.step(w, dt);
      const need = FAIR.force - (w.ups.has('grip') ? 0.07 : 0);
      if (w.t > FAIR.test - 45) w.say('soon');
      if (w.t > FAIR.test && !w.test) {
        w.test = w.t;
        w.say('pullme');
      }
      if (w.test && w.t > w.test + 4) w.end(...(bone.weakest(w) >= need ? ['won'] : ['lost', 'snap']));
    },
    stars: [
      ['Her arm held Dash', () => true],
      ['The bone never cracked again', (w) => !w.count.cracks],
      ['No spot is weaker than 88%', (w) => bone.weakest(w) >= 0.88],
    ],
  },
  {
    id: 'candy',
    name: 'The candy market',
    teaches: 'Sugar, and the keys that let it in',
    goal: 'Put the sugar where she needs it later: for dancing, for racing, and for the night.',
    icon: 'pancreas',
    chips: ['sugar', 'keys', 'reds'],
    shows: () => [...BODY, 'pancreas'],
    stores: true,
    dark: (w) => w.t > MARKET.bed,
    line: (w) =>
      w.t < MARKET.dance
        ? `The dance starts in ${Math.ceil(MARKET.dance - w.t)}`
        : w.t < MARKET.over
          ? 'She is dancing!'
          : w.t < MARKET.again
            ? `The race home starts in ${Math.ceil(MARKET.again - w.t)}`
            : w.t < MARKET.done
              ? 'She is racing Dash!'
              : w.t < MARKET.bed
                ? `Bedtime in ${Math.ceil(MARKET.bed - w.t)}. No food after that`
                : `Asleep. Morning in ${clockish(MARKET.morning - w.t)}`,
    won: 'Good morning',
    sum: (w) => [
      `She had too much sugar in her blood for ${Math.round(w.count.high || 0)} seconds, and too little for ${Math.round(w.count.low || 0)}.`,
      `In the morning there was ${Math.floor(w.sweets.liver)} sugar left in the liver${w.sweets.fat > 1 ? `, and ${Math.floor(w.sweets.fat)} turned into fat` : ''}.`,
    ],
    make: (o) => new World({ reds: 14, protein: 24, can: ['red'], levels: { gut: 2, marrow: 1, tail: 2 }, food: [], ...o, sugar: 20 }),
    begin(w) {
      sweet.begin(w);
      w.sugar = 20;
      w.ate = 0;
      w.fun = 0;
    },
    step(w, dt) {
      const t = w.t,
        M = MARKET;
      for (const [at, k, id] of [
        [4, 'candy', 'candy1'],
        [34, 'candy', 'candy2'],
        [118, 'noodle', 'noodle1'],
        [140, 'candy', 'candy3'],
        [208, 'clam', 'supper'],
        [214, 'noodle', ''],
      ])
        if (t > at && !w.seen.has(id || k + at)) {
          w.seen.add(id || k + at);
          w.eat(k, true);
          if (id) w.say(id);
        }
      const on = (t > M.dance && t < M.over) || (t > M.again && t < M.done);
      if (on !== !!w.swims) {
        w.swims = on;
        w.say(on ? (t < M.over ? 'dance1' : 'race2') : 'puff');
        w.mark = w.strokes;
      }
      if (t > M.bed) {
        w.calm = true;
        w.say('bed');
      }
      sweet.step(w, dt);
      if (w.ph === 'play' && t > M.morning) w.end('won');
    },
    stars: [
      ['She slept through until morning', () => true],
      ['Too much sugar in the blood for less than 30 seconds', (w) => (w.count.high || 0) < 30],
      ['Never too little sugar in the blood', (w) => (w.count.low || 0) < 4],
    ],
  },
  {
    id: 'salt',
    name: 'The salt lake',
    teaches: 'Kidneys: what to keep, and what to let go',
    goal: 'Put pumps into the tube, so that she keeps what she needs and loses the rest.',
    icon: 'kidney',
    chips: ['water', 'salt', 'waste', 'sugar'],
    menu: ['spring', 'ray', 'brine'],
    track: true,
    shows: () => ['kidney', 'bladder', 'heart'],
    board: () => 'tube',
    boxes: { tube: { x0: 672, x1: 1420, y0: 318, y1: 612 } },
    line: (w) => `${w.shy ? 'Everybody is looking. ' : ''}Bladder: ${pct(w.bag / w.full)}% full`,
    won: 'On the other side',
    sum: (w) => [
      `She swallowed the lake ${GULPS.length} times. At the driest moment she had ${Math.round(w.count.driest)} water left.`,
      w.count.oops
        ? 'There was a small accident. Luckily it was in a lake.'
        : `She went ${w.count.went || 0} times, always at a good moment.`,
    ],
    make: (o) => new World({ reds: 12, protein: 20, can: [], levels: { gut: 3 }, ...o, sugar: 34 }),
    begin(w) {
      kidney.begin(w);
      w.way = 0;
      w.gulps = 0;
    },
    lunch: [26, 58, 90, 122, 154, 186, 218],
    step(w, dt) {
      w.way = Math.min(1, w.t / LAKE);
      if (w.t > (GULPS[w.gulps] ?? 1e9)) {
        w.gulps++;
        kidney.gulp(w);
      }
      const shy = SHY.some(([a, b]) => w.t > a && w.t < b);
      if (shy && !w.shy) w.say(w.t < 100 ? 'shy' : 'shy2');
      w.shy = shy;
      kidney.step(w, dt);
      if (w.ph === 'play' && w.way >= 1) w.end('won');
    },
    stars: [
      ['She is on the other side', () => true],
      ['Never less than 30 water', (w) => w.count.driest >= 30],
      ['No accident, and hardly any sugar lost', (w) => !w.count.oops && (w.count.spilled || 0) <= 7],
    ],
  },
  {
    id: 'night',
    name: 'The long night',
    teaches: 'What the brain does while she sleeps',
    goal: 'Make the paths of what she learned today thick enough to last. At least two of the three.',
    icon: 'brain',
    chips: [],
    shows: () => [],
    board: () => 'brain',
    boxes: { brain: { x0: 1642, x1: 1970, y0: 214, y1: 526 } },
    line: (w) => `${w.stage === 'deep' ? 'Deep sleep' : 'Dreaming'}. Morning in ${clockish(NIGHTLONG - w.t)}`,
    won: 'She remembers',
    sum: (w) => {
      const L = w.mem.filter((m) => mind.best(w, m) >= KEPT).map((m) => m.name.toLowerCase());
      return [
        `In the morning she still knows ${L.slice(0, -1).join(', ')}${L.length > 1 ? ' and ' : ''}${L.at(-1)}.`,
        `Thoughts ran through her brain ${w.count.runs} times tonight.`,
      ];
    },
    make: (o) => new World({ reds: 10, sugar: 40, can: [], ...o }),
    begin(w) {
      night.begin(w);
      w.calm = true;
    },
    step(w, dt) {
      night.step(w, dt);
      if (w.ph !== 'play' || w.t < NIGHTLONG) return;
      w.end(...(night.kept(w) >= 2 ? ['won'] : ['lost', 'forgot']));
    },
    stars: [
      ['She remembers at least two things', () => true],
      ['She remembers all three', (w) => night.kept(w) === MEMORIES.length],
      ['She never nearly woke up', (w) => (w.count.woken || 0) < 0.6],
    ],
  },
  {
    id: 'home',
    name: 'The way home',
    teaches: 'Cold, fear, and a song',
    goal: 'Get her home, and up on the stage.',
    icon: 'heart',
    song: 'inrace',
    track: true,
    chips: ['sugar', 'keys', 'water', 'reds'],
    shows: (w) => (w.act1 === 3 ? [] : [...BODY.filter((k) => k !== 'marrow'), 'skin', 'glands']),
    stores: true,
    board: (w) => (w.act1 === 3 ? 'brain' : null),
    boxes: { brain: { x0: 1642, x1: 1970, y0: 214, y1: 526 } },
    gauge: (w) => (w.act1 === 3 ? null : { v: w.core, want: w.want, green: GREEN, lo: 34.8, hi: 39.8 }),
    zones: [
      { to: EEL.from, k: -1 },
      { to: EEL.to, k: 1 },
      { to: 1, k: 0 },
    ],
    menu: ['noodle', 'soup', 'fruit'],
    lunch: [24, 60, 96, 132],
    line: (w) =>
      w.act1 === 3
        ? `Verse ${Math.min(VERSES.length, w.verse + 1)} of ${VERSES.length}. ${w.sung} sung`
        : w.act1 === 2
          ? `The eel is ${Math.max(0, Math.round(w.gap))} feet behind her!`
          : `${OUTSIDE[w.around].name}. ${degrees(w.core)}`,
    won: 'What a show!',
    sum: (w) => [
      `She sang ${w.sung} of ${VERSES.length} verses${w.sung === VERSES.length ? ' without a mistake' : ', and hummed the rest'}.`,
      'The cold, the eel, the song: every time somebody else in there knew what to do. And you knew whom to ask.',
    ],
    make: (o) =>
      new World({ reds: 15, protein: 26, can: ['red'], levels: { gut: 2, tail: 2, marrow: 1 }, food: ['noodle', 'soup'], ...o, sugar: 32 }),
    begin(w) {
      frost.begin(w);
      sweet.begin(w);
      w.sugar = 32;
      if (w.ups.has('spare')) {
        w.sweets.liver += 12;
        w.sweets.muscle += 10;
      }
      // One place for both of them. They are neighbors in real life, too.
      for (const a of w.acts) if (a.at === 'pancreas') a.at = 'glands';
      w.acts.push({
        id: 'adren2',
        at: 'glands',
        name: 'Adrenaline',
        say: 'Ten seconds of strength',
        rest: w.ups.has('cool') ? 24 : 36,
        no: (q) => (q.act1 === 2 ? null : 'calmnow'),
        go(q) {
          q.adre = 10;
          const d = Math.min(12, q.sweets.liver);
          q.sweets.liver -= d;
          q.sugar += d;
          q.say('adren2');
        },
      });
      w.act1 = 1;
      w.swims = true;
      w.way = 0;
      w.around = 'ice';
      w.gap = EEL.near;
      w.sung = 0;
      w.verse = 0;
      w.adre = 0;
    },
    step(w, dt) {
      if (w.act1 < 3) {
        const cold = w.way < EEL.from;
        w.around = cold ? (w.way > 0.16 ? 'deep' : 'ice') : 'sea';
        frost.step(w, dt);
        if (w.ph === 'play') sweet.step(w, dt);
        if (w.ph !== 'play') return;
        w.adre = Math.max(0, w.adre - dt);
        w.drive = w.drive1 * (w.adre ? 1.5 : 1);
        w.way = Math.min(1, w.strokes / 235);
        if (w.act1 === 1 && !cold) {
          w.act1 = 2;
          w.say('eel');
        }
        if (w.act1 === 2) {
          w.gap = Math.min(40, w.gap + (w.strokes - (w.stroke0 ?? w.strokes)) * 1.5 - dt * 2.38);
          w.stroke0 = w.strokes;
          if (w.gap < 12) w.say('close');
          if (w.gap < 8) w.seen.add('tooclose');
          if (w.gap <= 0) return w.end('lost', 'eel');
          if (w.way >= EEL.to) {
            w.act1 = 3;
            w.swims = false;
            w.calm = true;
            mind.begin(w, { memories: [] });
            w.dusty = w.dusty.map(() => 0);
            for (const k in w.link) w.link[k] = 0.12;
            w.left = 0;
            w.verse = -1;
            w.say('show');
          }
        }
        return;
      }
      mind.step(w, dt);
      w.left -= dt;
      if (w.left > 0 && w.count.runs === w.ranAt) return;
      if (w.verse >= 0) {
        if (w.count.runs > (w.ranAt || 0)) w.sung++;
        else w.say('missed');
      }
      w.verse++;
      w.runs.length = 0;
      w.trace = null;
      w.ranAt = w.count.runs || 0;
      w.count.runs = w.ranAt;
      w.way = EEL.to + (1 - EEL.to) * (w.verse / VERSES.length);
      if (w.verse >= VERSES.length) return w.end(...(w.sung >= 3 ? ['won'] : ['lost', 'stage']));
      const [from, to] = VERSES[w.verse];
      w.left = VERSE;
      w.mem = [
        {
          id: 'verse' + w.verse,
          name: `Verse ${w.verse + 1}`,
          from,
          to,
          kind: 'skill',
          c: ['#ff8fb0', '#7fd0ff', '#ffd24a', '#9be78f', '#c9a2ff'][w.verse],
        },
      ];
      if (w.verse) w.say('verse');
    },
    stars: [
      ['She is home, and she sang', () => true],
      ['The eel never came closer than 8 feet', (w) => !w.seen.has('tooclose')],
      ['She knew every verse', (w) => w.sung === VERSES.length],
    ],
  },
];
