// The puzzle worlds, without any drawing. The game animates the events; the tests just run them.
import { Kelp, KelpError, features, countLines } from './kelp.js';

const THING = { '.': 'open', '#': 'rock', X: 'swirl', '*': 'pearl', J: 'jelly', S: 'fish', P: 'puffer', R: 'scale', n: 'sign' };
const DIRS = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const fail = (m, k, h) => {
  throw new KelpError(m, k.line, h);
};

export class Grid {
  constructor(spec) {
    this.events = [];
    this.cells = spec.map.map((r) => [...r]);
    this.h = this.cells.length;
    this.w = this.cells[0].length;
    this.signs = spec.signs || [];
    this.cells.forEach((r, y) =>
      r.forEach((c, x) => {
        if (c === 'M' || c === 'N') {
          this.x = x;
          this.y = y;
          r[x] = c === 'N' ? 'n' : '.';
        }
      }),
    );
    this.start = this.cells.map((r) => r.slice());
    this.x0 = this.x;
    this.y0 = this.y;
    this.healed = 0;
    this.got = 0;
  }
  at(x, y) {
    return (this.cells[y] && this.cells[y][x]) || '#';
  }
  count(ch) {
    return this.cells.flat().filter((c) => c === ch).length;
  }
  move(d, n, k) {
    if (typeof n !== 'number') fail(`${d} needs a number, so it knows how far to swim.`, k, `Like this: ${d}(2)`);
    if (n < 0) fail("You can't swim a negative amount.", k, 'Swim the other way instead.');
    const [dx, dy] = DIRS[d];
    for (let i = 0; i < n; i++) {
      const c = this.at(this.x + dx, this.y + dy);
      if (c === '#') {
        this.events.push({ t: 'bump', d });
        fail(
          this.x + dx < 0 || this.y + dy < 0 || this.x + dx >= this.w || this.y + dy >= this.h
            ? 'You swam off the edge of the map!'
            : 'Bonk! That was a rock.',
          k,
          i ? `You got ${i} ${i > 1 ? 'squares' : 'square'} along before you hit it.` : 'Count the squares again.',
        );
      }
      if (c === 'J') {
        this.events.push({ t: 'zap', d });
        fail('Bzzzt! You swam into a jellyfish.', k, 'It says sorry. It would also like you to go around.');
      }
      this.x += dx;
      this.y += dy;
      this.events.push({ t: 'move', d, x: this.x, y: this.y });
    }
  }
  host() {
    const mv = (d) => ({
      args: [1, 1],
      takes: ['number'],
      run: ([n], k) => {
        this.move(d, n, k);
      },
    });
    return {
      right: mv('right'),
      left: mv('left'),
      up: mv('up'),
      down: mv('down'),
      grab: {
        args: [0, 0],
        run: (_, k) => {
          const c = this.at(this.x, this.y);
          if (c === 'P') {
            this.events.push({ t: 'zap' });
            fail('Ouch! That was a pufferfish.', k, 'Pufferfish do not like to be grabbed. Who does?');
          }
          if (c !== '*' && c !== 'R') fail('You grabbed a handful of water.', k, 'There is nothing to pick up on this square.');
          this.cells[this.y][this.x] = '.';
          this.got++;
          this.events.push({ t: 'grab', x: this.x, y: this.y, c });
        },
      },
      sing: {
        args: [0, 0],
        run: (_, k) => {
          if (this.at(this.x, this.y) !== 'S')
            fail('You sing beautifully, but nobody here needs it.', k, 'Swim onto the same square as the gray fish first.');
          this.cells[this.y][this.x] = '.';
          this.healed++;
          this.events.push({ t: 'sing', x: this.x, y: this.y });
        },
      },
      look: {
        args: [1, 1],
        takes: ['text'],
        gives: 'text',
        run: ([w], k) => {
          const d = k.toJS(w);
          if (d !== 'here' && !DIRS[d]) fail(`You can't look "${k.show(w)}".`, k, 'Try "right", "left", "up", "down" or "here".');
          const [dx, dy] = DIRS[d] || [0, 0];
          this.events.push({ t: 'look', d });
          return THING[this.at(this.x + dx, this.y + dy)];
        },
      },
      read: {
        args: [0, 0],
        gives: 'number',
        run: (_, k) => {
          if (this.at(this.x, this.y) !== 'n') fail('There is no sign here to read.', k, 'Swim to a square with a sign first.');
          this.events.push({ t: 'read' });
          let i = 0;
          for (let y = 0; y < this.h; y++)
            for (let x = 0; x < this.w; x++)
              if (this.start[y][x] === 'n') {
                if (x === this.x && y === this.y) return this.signs[i];
                i++;
              }
        },
      },
    };
  }
  problem() {
    if (this.count('S')) return ['Someone is still feeling gray.', 'Swim to every gray fish and sing.'];
    if (this.count('*')) {
      const n = this.count('*');
      return [`You left ${n} ${n > 1 ? 'pearls' : 'pearl'} behind.`, 'Every pearl on the map has to be grabbed.'];
    }
    if (this.count('R')) return ['The color scale is still sitting there.', 'Swim to it and grab it.'];
    if (this.start.flat().includes('X') && this.at(this.x, this.y) !== 'X')
      return ["You didn't finish on the swirl.", 'The program has to end with you on the swirl.'];
    return null;
  }
}

// answers: which action beats which move. hits: the actions that hurt the boss.
export class Battle {
  constructor(spec) {
    this.events = [];
    this.s = spec;
    this.hp = spec.hp;
    this.max = spec.hp;
    this.hearts = 3;
    this.turn = 0;
    this.power = 0;
  }
  get next() {
    return this.s.plan[this.turn % this.s.plan.length];
  }
  act(name, k) {
    if (this.hp <= 0) return;
    const m = this.next,
      want = this.s.answers[m];
    let ok = want.includes(name),
      why = `The boss was about to ${m}, and you did ${name}().`;
    if (ok && name === 'charge') {
      if (this.power >= 3) {
        ok = false;
        why = 'The pearl was already full, and it overflowed all over you.';
      } else this.power++;
    }
    if (ok && name === 'blast') {
      if (this.power < 3) {
        ok = false;
        why = 'The pearl went pfft. It needs 3 power before it can blast.';
      } else this.power = 0;
    }
    if (ok && this.s.hits.includes(name)) this.hp--;
    if (!ok) this.hearts--;
    this.turn++;
    this.events.push({ t: 'act', name, move: m, ok, hp: this.hp, hearts: this.hearts, power: this.power });
    if (this.hearts <= 0) fail('You ran out of hearts!', k, why);
  }
  host() {
    const h = this.s.blind
      ? {}
      : {
          watch: {
            args: [0, 0],
            gives: 'text',
            run: () => {
              this.events.push({ t: 'watch', move: this.next });
              return this.next;
            },
          },
        };
    if (this.s.health !== false) h.health = { args: [0, 0], gives: 'number', run: () => this.hp };
    if (this.s.power) h.power = { args: [0, 0], gives: 'number', run: () => this.power };
    this.s.acts.forEach(
      (a) =>
        (h[a] = {
          args: [0, 0],
          run: (_, k) => {
            this.act(a, k);
          },
        }),
    );
    return h;
  }
  problem() {
    return this.hp > 0
      ? [`${this.s.foeName} is still going!`, `There ${this.hp > 1 ? `are ${this.hp} hits` : 'is 1 hit'} left to land.`]
      : null;
  }
}

/* ---------- dancing ---------- */
// Routines are written as letters: L and R hop, S sway, F flap, P spin.
export const MOVES = { L: 'hop left', R: 'hop right', S: 'sway', F: 'flap', P: 'spin' };
export const mirror = (r) => [...r].map((m) => (m === 'L' ? 'R' : m === 'R' ? 'L' : m)).join('');
export class Dance {
  // routine: what she has to do. show: what her partner does (the same, unless the puzzle is about changing it).
  constructor(spec) {
    this.events = [];
    this.s = spec;
    this.want = spec.routine;
    this.shown = spec.show || spec.routine;
    this.i = 0;
    this.hp = this.want.length;
    this.max = this.hp;
    this.hearts = 3;
  }
  step(m, k) {
    const w = this.want[this.i];
    if (w === undefined) {
      this.events.push({ t: 'dance', m, ok: false, i: this.i });
      fail('The music has stopped, and you are still dancing!', k, `This routine has ${this.want.length} moves in it.`);
    }
    const ok = m === w;
    this.events.push({ t: 'dance', m, ok, i: this.i });
    if (!ok) fail(`Oops! Move ${this.i + 1} was ${MOVES[m]}, but it should be ${MOVES[w]}.`, k, '');
    this.i++;
    this.hp--;
  }
  host() {
    const mv = (m) => ({
      args: [0, 0],
      run: (_, k) => {
        this.step(m, k);
      },
    });
    const h = {
      hop: {
        args: [1, 1],
        takes: ['text'],
        run: ([w], k) => {
          const d = k.toJS(w);
          if (d !== 'left' && d !== 'right') fail(`You can't hop "${d}".`, k, 'Try hop("left") or hop("right")');
          this.step(d === 'left' ? 'L' : 'R', k);
        },
      },
      sway: mv('S'),
      flap: mv('F'),
      spin: mv('P'),
    };
    if (this.s.partner)
      h.partner = {
        args: [0, 0],
        gives: 'text',
        run: () => {
          this.events.push({ t: 'peekp', i: this.i });
          return MOVES[this.shown[this.i % this.shown.length]].replace('hop ', '');
        },
      };
    return h;
  }
  problem() {
    return this.i < this.want.length
      ? [`The music is still going! That was ${this.i} of ${this.want.length} moves.`, `The next one is ${MOVES[this.want[this.i]]}.`]
      : null;
  }
}

/* ---------- painting ---------- */
export const PAINTS = { r: 'red', o: 'orange', y: 'yellow', g: 'green', b: 'blue', i: 'indigo', v: 'violet', w: 'white', '.': 'gray' };
export class Paint {
  constructor(spec) {
    this.events = [];
    this.want = spec.picture;
    this.h = this.want.length;
    this.w = this.want[0].length;
    this.px = this.want.map((r) => [...r].map(() => '.'));
  }
  host() {
    return {
      paint: {
        args: [3, 3],
        takes: ['number', 'number', 'text'],
        names: ['how far across', 'how far down', 'the color'],
        run: ([x, y, c], k) => {
          const name = k.toJS(c),
            key = Object.keys(PAINTS).find((p) => PAINTS[p] === name);
          if (!key || key === '.')
            fail(`There is no ${name} paint.`, k, 'The paints are red, orange, yellow, green, blue, indigo, violet and white.');
          if (x < 0 || y < 0 || x >= this.w || y >= this.h)
            fail(
              `Splat! ${x} across, ${y} down is not on the wall.`,
              k,
              `Across goes from 0 to ${this.w - 1}, and down goes from 0 to ${this.h - 1}.`,
            );
          this.px[y][x] = key;
          this.events.push({ t: 'paint', x, y, c: key });
        },
      },
    };
  }
  problem() {
    return wrong(this.want, this.px);
  }
}
const wrong = (want, px) => {
  for (let y = 0; y < want.length; y++)
    for (let x = 0; x < want[0].length; x++)
      if (want[y][x] !== px[y][x])
        return [
          `Not quite the same yet. The square ${x} across and ${y} down should be ${PAINTS[want[y][x]]}, but it is ${PAINTS[px[y][x]]}.`,
          'Remember, both numbers start at 0.',
        ];
  return null;
};
// The screen puzzle: the picture is drawn straight from a list in memory.
export class Screen {
  constructor(spec) {
    this.events = [];
    this.want = spec.picture;
    this.h = this.want.length;
    this.w = this.want[0].length;
    this.px = this.want.map((r) => [...r].map(() => '.'));
  }
  host() {
    return {};
  }
  look(k) {
    const b = k.frames[0].vars.get('screen'),
      v = b ? k.mem.get(b.a) : null;
    if (!v || v.k !== 'addr') return;
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) this.px[y][x] = '.roygbivw'[k.mem.get(v.a + y * this.w + x)] || '.';
  }
  problem(k) {
    this.look(k);
    return wrong(this.want, this.px);
  }
}

/* ---------- sonar ---------- */
export class Sonar {
  constructor(spec) {
    this.events = [];
    this.deep = spec.deep;
    this.at = spec.chest;
    this.left = spec.pings;
    this.pings = spec.pings;
    this.found = false;
  }
  host() {
    return {
      ping: {
        args: [1, 1],
        takes: ['number'],
        gives: 'text',
        names: ['the depth'],
        run: ([n], k) => {
          if (n < 1 || n > this.deep) fail(`${n} is not a depth you can ping.`, k, `It goes from 1 down to ${this.deep}.`);
          if (this.left <= 0) {
            this.events.push({ t: 'flat' });
            fail(`The sonar is out of battery! It only does ${this.pings} pings.`, k, 'Can each ping rule out more of the sea?');
          }
          this.left--;
          const a = n === this.at ? 'found' : n < this.at ? 'deeper' : 'shallower';
          if (a === 'found') this.found = true;
          this.events.push({ t: 'ping', n, a, left: this.left });
          return a;
        },
      },
    };
  }
  problem() {
    return this.found ? null : ['The chest is still down there somewhere.', 'Keep pinging until the answer is "found".'];
  }
}

/* ---------- crab racing ---------- */
// Each turn both crabs pick a move. Sprinting is fast but tiring, resting gets energy back, and a bump stops a crab next to you.
export const RIVALS = {
  pudding: { name: 'Pudding', about: 'Pudding sprints until she falls over.', think: () => 'sprint' },
  gerald: { name: 'Gerald', about: 'Gerald is sensible. He rests before he gets too tired.', think: (e) => (e < 4 ? 'rest' : 'sprint') },
  duchess: {
    name: 'The Duchess',
    about: 'The Duchess bumps if you are level or ahead, but only when she has plenty of energy.',
    think: (e, gap) => (gap >= -3 && gap <= 0 && e >= 6 ? 'bump' : e < 4 ? 'rest' : 'sprint'),
  },
  scuttle: {
    name: 'Scuttle',
    about: 'Scuttle bumps anybody who gets close, winning or losing.',
    think: (e, gap) => (Math.abs(gap) <= 3 && e >= 4 ? 'bump' : e < 4 ? 'rest' : 'sprint'),
  },
  comet: {
    name: 'Comet',
    about: 'Comet has never lost. If you are level or ahead he will bump you, even when he is tired.',
    think: (e, gap) => (gap >= -3 && gap <= 0 && e >= 2 ? 'bump' : e < 4 ? 'rest' : 'sprint'),
  },
};
export const TRACK = 70;
export class Race {
  constructor(spec) {
    this.events = [];
    this.rival = RIVALS[spec.race];
    this.me = { x: 0, e: 10, stun: 0 };
    this.it = { x: 0, e: 10, stun: 0 };
    this.turn = 0;
    this.over = false;
  }
  move(c, m) {
    if (c.stun) {
      c.stun--;
      return 'dizzy';
    }
    if (m === 'sprint' && c.e >= 4) {
      c.e -= 4;
      c.x += 7;
      return m;
    }
    if (m === 'run' && c.e >= 1) {
      c.e -= 1;
      c.x += 3;
      return m;
    }
    if (m === 'bump' && c.e >= 2) {
      c.e -= 2;
      c.x += 1;
      return m;
    }
    if (m === 'rest') {
      c.e = Math.min(10, c.e + 5);
      return m;
    }
    c.e = Math.min(10, c.e + 2);
    return 'flop';
  }
  host() {
    return {
      racing: { args: [0, 0], gives: 'truth', run: () => !this.over },
      energy: { args: [0, 0], gives: 'number', run: () => this.me.e },
      gap: { args: [0, 0], gives: 'number', run: () => this.me.x - this.it.x },
      go: {
        args: [1, 1],
        takes: ['text'],
        run: ([w], k) => {
          const m = k.toJS(w);
          if (!['run', 'sprint', 'rest', 'bump'].includes(m))
            fail(`Crabs don't know how to "${m}".`, k, 'They can "run", "sprint", "rest" or "bump".');
          if (this.over) return;
          this.turn++;
          const near = Math.abs(this.me.x - this.it.x) <= 3,
            im = this.rival.think(this.it.e, this.it.x - this.me.x, TRACK - this.it.x),
            a = this.move(this.me, m),
            b = this.move(this.it, im);
          if (a === 'bump' && near) this.it.stun = 2;
          if (b === 'bump' && near) this.me.stun = 2;
          if (this.me.x >= TRACK || this.it.x >= TRACK || this.turn > 80) this.over = true;
          this.events.push({ t: 'race', a, b, me: { ...this.me }, it: { ...this.it }, near });
        },
      },
    };
  }
  problem() {
    if (!this.over) return ['The race never finished.', ''];
    if (this.me.x >= TRACK && this.me.x >= this.it.x)
      return this.me.x === this.it.x ? ['A dead heat! The judges want a clear winner.', 'You were so close.'] : null;
    if (this.it.x < TRACK)
      return [
        'Nobody finished! The crowd has gone home for tea.',
        'Both crabs kept bumping and resting. Try saving more energy before you bump.',
      ];
    const by = this.it.x - this.me.x;
    return [`${this.rival.name} won, by ${by} ${by === 1 ? 'step' : 'steps'}.`, `${this.rival.about} What could beat that?`];
  }
}
const RACE_CHECK = 'while racing() {\n  go(think(energy(), gap()))\n}';

/* ---------- duels: a boss asks, her program answers ---------- */
// rounds: [{ show, want }]. In a haggle she calls listen() and answer(). In a duel the game calls her function.
export class Duel {
  constructor(spec) {
    this.events = [];
    this.s = spec;
    this.r = spec.rounds;
    this.i = 0;
    this.hp = this.r.length;
    this.max = this.hp;
    this.hearts = 3;
    this.why = '';
  }
  hit(v, k) {
    const r = this.r[this.i];
    if (!r) fail(`${this.s.foeName} has nothing left to say.`, k, `There are only ${this.max} answers to give.`);
    const ok = v === r.want;
    if (ok) this.hp--;
    else {
      this.hearts--;
      this.why = r.why ? r.why(v) : `The right answer was ${r.want}, not ${v}.`;
    }
    this.events.push({ t: 'duel', ok, show: r.show, said: r.told && ok ? r.told : String(v), hp: this.hp, hearts: this.hearts });
    this.i++;
    if (!this.hearts) fail('You ran out of hearts!', k, this.why);
  }
  host() {
    const js = (v, k) => k.toJS(v),
      t = typeof this.r[0].want === 'number' ? 'number' : 'text',
      h = {
        answer: {
          args: [1, 1],
          takes: [t],
          run: ([v], k) => {
            this.hit(js(v, k), k);
          },
        },
      };
    if (this.s.listen)
      h.listen = {
        args: [0, 0],
        gives: 'number',
        run: (_, k) => {
          const r = this.r[this.i];
          if (!r) fail(`${this.s.foeName} has nothing left to say.`, k, '');
          this.events.push({ t: 'listen', show: r.show });
          return r.n;
        },
      };
    return h;
  }
  problem() {
    return this.hp > 0
      ? [
          this.why
            ? `${this.s.foeName} is not beaten yet. ${this.why}`
            : `${this.s.foeName} is still waiting for ${this.hp === 1 ? 'one more answer' : `${this.hp} more answers`}.`,
          '',
        ]
      : null;
  }
}
export const makeSim = (s) =>
  s.map
    ? new Grid(s)
    : s.rounds
      ? new Duel(s)
      : s.routine
        ? new Dance(s)
        : s.race
          ? new Race(s)
          : s.deep
            ? new Sonar(s)
            : s.screen
              ? new Screen(s)
              : s.picture
                ? new Paint(s)
                : s.foe
                  ? new Battle(s)
                  : null;

const tidy = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
export const casesOf = (level) => level.cases || [{}];

// Variables a puzzle comes with are ordinary lines at the top of the program. She can read them and run them, but not change them.
const spell = (v) => (Array.isArray(v) ? `[${v.map(spell).join(', ')}]` : typeof v === 'string' ? `"${v}"` : String(v));
export const locked = (spec) =>
  spec.given || (spec.givens ? [`# ${spec.givenBy}`, ...Object.entries(spec.givens).map(([n, v]) => `${n} = ${spell(v)}`)].join('\n') : '');

// One run of one program against one version of a puzzle.
export class Session {
  constructor(level, i, src) {
    this.level = level;
    this.spec = { ...level, ...casesOf(level)[i] };
    const s = this.spec;
    if (s.race) s.check = RACE_CHECK;
    if (s.rounds && !s.listen) s.check = s.rounds.map((r) => `answer(${r.call})`).join('\n');
    const top = locked(s);
    if (top) src = `${top}\n${src}`;
    this.top = top ? top.split('\n').length : 0;
    this.src = src;
    this.lines = src.split('\n').length;
    this.sim = makeSim(s);
    const host = this.sim ? this.sim.host() : {};
    if (s.check) new Kelp(src, { host }); // so mistakes are reported against her lines, not the test's
    this.kelp = new Kelp(src + (s.check ? '\n' + s.check : ''), { host, seed: s.seed, maxSteps: s.steps });
    this.gen = this.kelp.run();
    this.from = s.check ? null : 0;
  }
  // Moves one event on. Returns { done, ev, events } where events are what happened in the world.
  step(answer) {
    const r = this.gen.next(answer),
      ev = r.value;
    if (this.from === null && ev && ev.t === 'line' && this.kelp.frames.length === 1 && ev.line > this.lines) {
      this.from = this.kelp.out.length;
      this.kelp.letGo();
    }
    const events = this.sim ? this.sim.events.splice(0) : [];
    return { done: r.done, ev, events };
  }
  explain(e) {
    if (!(e instanceof KelpError)) return { msg: 'Something went wrong inside the game. Try again?', hint: String(e.message), line: null };
    const over = e.line > this.lines;
    return {
      msg: e.message,
      hint: over ? `${e.hint} (I tried: ${this.spec.check.split('\n')[e.line - this.lines - 1]?.trim()})`.trim() : e.hint,
      line: over ? null : e.line,
    };
  }
  // null when the puzzle is solved, otherwise what is still wrong.
  verdict() {
    const s = this.spec,
      p = this.sim && this.sim.problem(this.kelp);
    if (p) return { msg: p[0], hint: p[1] };
    if (s.expect) {
      const got = this.kelp.out.slice(this.from ?? this.kelp.out.length),
        want = s.expect.map(String);
      for (let i = 0; i < Math.max(got.length, want.length); i++) {
        if (got[i] === undefined)
          return {
            msg: i ? `It stopped too soon. Next it should say: ${want[i]}` : `It should say: ${want[i]}`,
            hint: i ? '' : 'Nothing was said at all.',
          };
        if (want[i] === undefined) return { msg: `It said one thing too many: ${got[i]}`, hint: '' };
        if (tidy(got[i]) !== tidy(want[i]))
          return {
            msg: `It said ${got[i] === '' ? 'nothing at all' : got[i]}, but it should say ${want[i]}`,
            hint: want.length > 1 ? `That was thing number ${i + 1}.` : '',
          };
      }
    }
    if (s.boxes)
      for (const [n, v] of Object.entries(s.boxes)) {
        const b = this.kelp.frames[0].vars.get(n),
          g = b ? this.kelp.toJS(this.kelp.mem.get(b.a)) : undefined;
        if (g !== v)
          return {
            msg: g === undefined ? `${n} should be ${v}, but it has gone missing.` : `${n} should be ${v}, but it is ${g}.`,
            hint: '',
          };
      }
    return null;
  }
}

const NEED = {
  for: 'a for loop',
  while: 'a while loop',
  name: 'the value by its name',
  set: 'a name, with =',
  '&': '&',
  '*': 'a star, to follow the address',
  '[]': 'square brackets [ ]',
  fn: 'your own spell, made with fn',
  method: 'a spell inside the shape',
  'own call': 'your own spell by calling it',
  return: 'return',
  if: 'an if',
  math: 'some math',
  compare: 'a question',
  shape: 'a shape',
  '.add': 'add',
  '.to_number': 'to_number',
  '.to_letter': 'to_letter',
  nothing: 'nothing',
};
// Goals about how it is written, checked once it works.
export function styleProblem(level, src) {
  const f = features(src);
  for (const n of level.need || [])
    if (!f.has(n)) return { msg: `That works! But this one wants you to use ${NEED[n] || n}.`, hint: 'Same answer, new trick.' };
  const c = countLines(src);
  if (level.max && c > level.max)
    return {
      msg: `That works! But it takes ${c} lines, and this one fits in ${level.max}.`,
      hint: 'Look for something you wrote more than once.',
    };
  return null;
}
// Everything at once, for the tests.
export function solve(level, src) {
  for (let i = 0; i < casesOf(level).length; i++) {
    let ses;
    try {
      ses = new Session(level, i, src);
      let r = ses.step();
      while (!r.done) r = ses.step();
    } catch (e) {
      if (!(e instanceof KelpError)) throw e;
      return { msg: e.message, hint: e.hint, line: e.line, case: i };
    }
    const v = ses.verdict();
    if (v) return { ...v, case: i };
  }
  return styleProblem(level, src);
}
