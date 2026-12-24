// The puzzle worlds, without any drawing. The game animates the events; the tests just run them.
import { Kelp, KelpError, features, countLines } from './kelp.js';

const THING = { '.': 'open', '#': 'rock', X: 'swirl', '*': 'pearl', J: 'jelly', S: 'fish', P: 'puffer', R: 'scale', n: 'sign' };
const DIRS = { right: [1, 0], left: [-1, 0], up: [0, -1], down: [0, 1] };
const fail = (m, k, h) => { throw new KelpError(m, k.line, h); };

export class Grid {
  constructor(spec) {
    this.events = []; this.cells = spec.map.map((r) => [...r]); this.h = this.cells.length; this.w = this.cells[0].length; this.signs = spec.signs || [];
    this.cells.forEach((r, y) => r.forEach((c, x) => { if (c === 'M' || c === 'N') { this.x = x; this.y = y; r[x] = c === 'N' ? 'n' : '.'; } }));
    this.start = this.cells.map((r) => r.slice()); this.x0 = this.x; this.y0 = this.y; this.healed = 0; this.got = 0;
  }
  at(x, y) { return (this.cells[y] && this.cells[y][x]) || '#'; }
  count(ch) { return this.cells.flat().filter((c) => c === ch).length; }
  move(d, n, k) {
    if (typeof n !== 'number') fail(`${d} needs a number, so it knows how far to swim.`, k, `Like this: ${d}(2)`); if (n < 0) fail("You can't swim a negative amount.", k, 'Swim the other way instead.');
    const [dx, dy] = DIRS[d];
    for (let i = 0; i < n; i++) {
      const c = this.at(this.x + dx, this.y + dy);
      if (c === '#') { this.events.push({ t: 'bump', d }); fail(this.x + dx < 0 || this.y + dy < 0 || this.x + dx >= this.w || this.y + dy >= this.h ? 'You swam off the edge of the map!' : 'Bonk! That was a rock.', k, i ? `You got ${i} ${i > 1 ? 'squares' : 'square'} along before you hit it.` : 'Count the squares again.'); }
      if (c === 'J') { this.events.push({ t: 'zap', d }); fail('Bzzzt! You swam into a jellyfish.', k, 'It says sorry. It would also like you to go around.'); }
      this.x += dx; this.y += dy; this.events.push({ t: 'move', d, x: this.x, y: this.y });
    }
  }
  host() {
    const mv = (d) => ({ args: [1, 1], takes: ['number'], run: ([n], k) => { this.move(d, n, k); } });
    return {
      right: mv('right'), left: mv('left'), up: mv('up'), down: mv('down'),
      grab: { args: [0, 0], run: (_, k) => { const c = this.at(this.x, this.y); if (c === 'P') { this.events.push({ t: 'zap' }); fail('Ouch! That was a pufferfish.', k, 'Pufferfish do not like to be grabbed. Who does?'); } if (c !== '*' && c !== 'R') fail('You grabbed a handful of water.', k, 'There is nothing to pick up on this square.'); this.cells[this.y][this.x] = '.'; this.got++; this.events.push({ t: 'grab', x: this.x, y: this.y, c }); } },
      sing: { args: [0, 0], run: (_, k) => { if (this.at(this.x, this.y) !== 'S') fail('You sing beautifully, but nobody here needs it.', k, 'Swim onto the same square as the gray fish first.'); this.cells[this.y][this.x] = '.'; this.healed++; this.events.push({ t: 'sing', x: this.x, y: this.y }); } },
      look: { args: [1, 1], takes: ['text'], gives: 'text', run: ([w], k) => { const d = k.toJS(w); if (d !== 'here' && !DIRS[d]) fail(`You can't look "${k.show(w)}".`, k, 'Try "right", "left", "up", "down" or "here".'); const [dx, dy] = DIRS[d] || [0, 0]; this.events.push({ t: 'look', d }); return THING[this.at(this.x + dx, this.y + dy)]; } },
      read: { args: [0, 0], gives: 'number', run: (_, k) => { if (this.at(this.x, this.y) !== 'n') fail('There is no sign here to read.', k, 'Swim to a square with a sign first.'); this.events.push({ t: 'read' }); let i = 0; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (this.start[y][x] === 'n') { if (x === this.x && y === this.y) return this.signs[i]; i++; } } },
    };
  }
  problem() {
    if (this.count('S')) return ['Someone is still feeling gray.', 'Swim to every gray fish and sing.'];
    if (this.count('*')) { const n = this.count('*'); return [`You left ${n} ${n > 1 ? 'pearls' : 'pearl'} behind.`, 'Every pearl on the map has to be grabbed.']; }
    if (this.count('R')) return ['The color scale is still sitting there.', 'Swim to it and grab it.'];
    if (this.start.flat().includes('X') && this.at(this.x, this.y) !== 'X') return ["You didn't finish on the swirl.", 'The program has to end with you on the swirl.'];
    return null;
  }
}

// answers: which action beats which move. hits: the actions that hurt the boss.
export class Battle {
  constructor(spec) { this.events = []; this.s = spec; this.hp = spec.hp; this.max = spec.hp; this.hearts = 3; this.turn = 0; this.power = 0; }
  get next() { return this.s.plan[this.turn % this.s.plan.length]; }
  act(name, k) {
    if (this.hp <= 0) return; const m = this.next, want = this.s.answers[m]; let ok = want.includes(name), why = `The boss was about to ${m}, and you did ${name}().`;
    if (ok && name === 'charge') { if (this.power >= 3) { ok = false; why = 'The pearl was already full, and it overflowed all over you.'; } else this.power++; }
    if (ok && name === 'blast') { if (this.power < 3) { ok = false; why = 'The pearl went pfft. It needs 3 power before it can blast.'; } else this.power = 0; }
    if (ok && this.s.hits.includes(name)) this.hp--; if (!ok) this.hearts--;
    this.turn++; this.events.push({ t: 'act', name, move: m, ok, hp: this.hp, hearts: this.hearts, power: this.power });
    if (this.hearts <= 0) fail('You ran out of hearts!', k, why);
  }
  host() {
    const h = { watch: { args: [0, 0], gives: 'text', run: () => { this.events.push({ t: 'watch', move: this.next }); return this.next; } } };
    if (this.s.health !== false) h.health = { args: [0, 0], gives: 'number', run: () => this.hp }; if (this.s.power) h.power = { args: [0, 0], gives: 'number', run: () => this.power };
    this.s.acts.forEach((a) => (h[a] = { args: [0, 0], run: (_, k) => { this.act(a, k); } })); return h;
  }
  problem() { return this.hp > 0 ? [`${this.s.foeName} is still going!`, `There ${this.hp > 1 ? `are ${this.hp} hits` : 'is 1 hit'} left to land.`] : null; }
}

const tidy = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim();
export const casesOf = (level) => level.cases || [{}];

// One run of one program against one version of a puzzle.
export class Session {
  constructor(level, i, src) {
    this.level = level; this.spec = { ...level, ...casesOf(level)[i] }; const s = this.spec; this.src = src; this.lines = src.split('\n').length;
    this.sim = s.map ? new Grid(s) : s.foe ? new Battle(s) : null; const host = this.sim ? this.sim.host() : {}; if (s.check) new Kelp(src, { host, givens: s.givens }); // so mistakes are reported against her lines, not the test's
    this.kelp = new Kelp(src + (s.check ? '\n' + s.check : ''), { host, givens: s.givens, seed: s.seed }); this.gen = this.kelp.run(); this.from = s.check ? null : 0;
  }
  // Moves one event on. Returns { done, ev, events } where events are what happened in the world.
  step(answer) {
    const r = this.gen.next(answer), ev = r.value; if (this.from === null && ev && ev.t === 'line' && this.kelp.frames.length === 1 && ev.line > this.lines) this.from = this.kelp.out.length;
    const events = this.sim ? this.sim.events.splice(0) : []; return { done: r.done, ev, events };
  }
  explain(e) { if (!(e instanceof KelpError)) return { msg: 'Something went wrong inside the game. Try again?', hint: String(e.message), line: null }; const over = e.line > this.lines; return { msg: e.message, hint: over ? `${e.hint} (I tried: ${this.spec.check.split('\n')[e.line - this.lines - 1]?.trim()})`.trim() : e.hint, line: over ? null : e.line }; }
  // null when the puzzle is solved, otherwise what is still wrong.
  verdict() {
    const s = this.spec, p = this.sim && this.sim.problem(); if (p) return { msg: p[0], hint: p[1] };
    if (s.expect) {
      const got = this.kelp.out.slice(this.from ?? this.kelp.out.length), want = s.expect.map(String);
      for (let i = 0; i < Math.max(got.length, want.length); i++) { if (got[i] === undefined) return { msg: i ? `It stopped too soon. Next it should say: ${want[i]}` : `It should say: ${want[i]}`, hint: i ? '' : 'Nothing was said at all.' }; if (want[i] === undefined) return { msg: `It said one thing too many: ${got[i]}`, hint: '' }; if (tidy(got[i]) !== tidy(want[i])) return { msg: `It said ${got[i] === '' ? 'nothing at all' : got[i]}, but it should say ${want[i]}`, hint: want.length > 1 ? `That was thing number ${i + 1}.` : '' }; }
    }
    if (s.boxes) for (const [n, v] of Object.entries(s.boxes)) { const a = this.kelp.frames[0].vars.get(n), g = a === undefined ? undefined : this.kelp.toJS(this.kelp.mem.get(a)); if (g !== v) return { msg: `The box ${n} should have ${v} in it, but it has ${g === undefined ? 'gone missing' : g}.`, hint: '' }; }
    return null;
  }
}

const NEED = { repeat: 'a repeat loop', while: 'a while loop', name: 'the box by its name', set: 'a box', '@': '@', '[]': 'square brackets [ ]', def: 'your own spell, made with def', 'own call': 'your own spell by calling it', return: 'return', if: 'an if', math: 'some math', compare: 'a question', shape: 'a shape', 'call:size': 'size()', 'call:free': 'free()', 'call:new': 'new()' };
// Goals about how it is written, checked once it works.
export function styleProblem(level, src) {
  const f = features(src); for (const n of level.need || []) if (!f.has(n)) return { msg: `That works! But this one wants you to use ${NEED[n] || n}.`, hint: 'Same answer, new trick.' };
  const c = countLines(src); if (level.max && c > level.max) return { msg: `That works! But it takes ${c} lines, and this one fits in ${level.max}.`, hint: 'Look for something you wrote more than once.' }; return null;
}
// Everything at once, for the tests.
export function solve(level, src) {
  for (let i = 0; i < casesOf(level).length; i++) { let ses; try { ses = new Session(level, i, src); let r = ses.step(); while (!r.done) r = ses.step(); } catch (e) { if (!(e instanceof KelpError)) throw e; return { msg: e.message, hint: e.hint, line: e.line, case: i }; } const v = ses.verdict(); if (v) return { ...v, case: i }; }
  return styleProblem(level, src);
}
