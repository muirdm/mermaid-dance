// Kelp: a small language for learning how programs really work.
// One way to do each thing, and memory you can see and touch.
// No DOM in here, so it runs the same in the game and in the tests.
import { checkTypes } from './types.js';

export const STACK = 100, STACK_END = 500, REEF = 500, REEF_END = 900, SHELF = 900;
const KEYWORDS = new Set(['def', 'shape', 'return', 'end', 'if', 'else', 'repeat', 'as', 'while', 'and', 'or', 'not', 'true', 'false', 'nothing']);
export const BUILTINS = { say: [1, 99], ask: [1, 1], ask_number: [1, 1], random: [2, 2], code: [1, 1], to_letter: [1, 1], size: [1, 1], new: [2, 2], free: [1, 1] };

export class KelpError extends Error {
  constructor(msg, line = null, hint = '') { super(msg); this.line = line; this.hint = hint; }
}
const bad = (msg, line, hint) => { throw new KelpError(msg, line, hint); };

// Words from other languages (and tired fingers), and what Kelp calls them.
export const ALIASES = {
  struct: 'shape', class: 'shape', record: 'shape', type: 'shape', Shape: 'shape',
  print: 'say', puts: 'say', echo: 'say', log: 'say', elif: 'else if', elsif: 'else if', elseif: 'else if', for: 'repeat', loop: 'repeat', times: 'repeat', until: 'while',
  function: 'def', func: 'def', fun: 'def', fn: 'def', True: 'true', False: 'false', None: 'nothing', nil: 'nothing', null: 'nothing', End: 'end', If: 'if', Else: 'else', While: 'while', Repeat: 'repeat', Def: 'def', Return: 'return',
  len: 'size', length: 'size', malloc: 'new', input: 'ask', fi: 'end', done: 'end', then: '', do: '', let: '', var: '', const: '', int: '',
};

/* ---------- Reading the letters ---------- */
export function lex(src) {
  src = src.replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/\r/g, '').replace(/\u00a0/g, ' ');
  const out = []; let i = 0, line = 1, depth = 0; const push = (t, v, at) => out.push({ t, v, line, at, to: i });
  while (i < src.length) {
    const c = src[i], at = i;
    if (c === '\n') { i++; if (!depth && out.length && out[out.length - 1].t !== 'nl') push('nl', '\n', at); line++; continue; }
    if (c === ' ' || c === '\t') { i++; continue; }
    if (c === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (/[0-9]/.test(c)) {
      while (/[0-9]/.test(src[i] || '')) i++;
      if (src[i] === '.' && /[0-9]/.test(src[i + 1] || '')) bad('Kelp only counts in whole numbers.', line, 'Leave off the dot and everything after it.');
      if (/[a-zA-Z_]/.test(src[i] || '')) bad('A name can\'t start with a number.', line, 'Put the number at the end instead, like box2.');
      push('num', Number(src.slice(at, i)), at); continue;
    }
    if (/[a-zA-Z_]/.test(c)) { while (/[a-zA-Z0-9_]/.test(src[i] || '')) i++; const w = src.slice(at, i); push(KEYWORDS.has(w) ? 'kw' : 'name', w, at); continue; }
    if (c === '"') {
      i++; while (i < src.length && src[i] !== '"' && src[i] !== '\n') i++;
      if (src[i] !== '"') bad('This text never ends.', line, 'Text needs a " at the start and another " at the end.');
      i++; push('text', src.slice(at + 1, i - 1), at); continue;
    }
    if (c === "'") {
      const j = src.indexOf("'", i + 1), nl = src.indexOf('\n', i);
      if (j < 0 || (nl >= 0 && j > nl)) bad("A single letter needs a ' on both sides.", line, "Like this: 'a'");
      if (j !== i + 2) bad(j === i + 1 ? 'There is no letter inside those quotes.' : 'Single quotes hold just one letter.', line, 'For whole words, use "double quotes".');
      const v = src[i + 1]; i = j + 1; push('letter', v, at); continue;
    }
    const two = src.slice(i, i + 2);
    if (['==', '!=', '<=', '>='].includes(two)) { i += 2; push('op', two, at); continue; }
    if (['+=', '-=', '*=', '/='].includes(two)) bad(`Kelp doesn't have ${two}`, line, `Write it out in full, like: gold = gold ${two[0]} 1`);
    if (two === '++' || two === '--') bad(`Kelp doesn't have ${two}`, line, `Write it out in full, like: gold = gold ${two[0]} 1`);
    if (two === '&&') bad('Kelp uses the word and.', line, 'Write and instead of &&.'); if (two === '||') bad('Kelp uses the word or.', line, 'Write or instead of ||.');
    if (c === '!') bad('Kelp uses the word not.', line, 'Write not instead of !'); if (c === '&') bad('Kelp uses @ to ask where a box is.', line, 'Write @ instead of &.');
    if (c === ':') bad("Kelp doesn't need the :", line, 'Just take it out.'); if (c === ';') bad("Kelp doesn't need the ;", line, 'Put each step on its own line instead.');
    if (c === '{' || c === '}') bad("Kelp doesn't use curly brackets.", line, 'Finish a block with the word end.'); if (c === '.') { if (/[a-zA-Z_]/.test(src[i + 1] || '')) { i++; push('op', '.', at); continue; } bad('A dot needs the name of a part straight after it.', line, 'Like this: lunch.snacks'); }
    if ('+-*/%<>=()[],@'.includes(c)) { i++; if (c === '(' || c === '[') depth++; if ((c === ')' || c === ']') && depth) depth--; push('op', c, at); continue; }
    bad(`Kelp doesn't know the symbol ${c}`, line, 'Check for a stray key press.');
  }
  if (out.length && out[out.length - 1].t !== 'nl') push('nl', '\n', i); push('eof', '', i); return out;
}

/* ---------- Making sense of the words ---------- */
export function parse(src) {
  const T = lex(src); let p = 0; const defs = new Map(), shapes = new Map();
  const peek = () => T[p], is = (v, t) => T[p].v === v && (t ? T[p].t === t : T[p].t === 'kw' || T[p].t === 'op'), next = () => T[p++];
  const name = (t) => (t.t === 'eof' ? 'the end of the program' : t.t === 'nl' ? 'the end of the line' : t.t === 'text' ? `"${t.v}"` : t.v);
  const want = (v, why) => { if (!is(v)) bad(why || `Expected ${v} here, but found ${name(peek())}.`, peek().t === 'eof' && p ? T[p - 1].line : peek().line, v === ')' ? 'Every ( needs a ) to go with it.' : ''); return next(); };
  const eol = (after) => {
    if (peek().t === 'eof') return; if (peek().t === 'nl') { next(); return; } const t = peek();
    if (t.v === '=' && t.t === 'op') bad('One = puts something in a box. To ask a question, use two: ==', t.line);
    if (t.v === ')' || t.v === ']') bad(`There is one ${t.v} too many.`, t.line);
    if (ALIASES[t.v] === '') bad(`Kelp doesn't need the word ${t.v}.`, t.line, 'Just take it out.');
    bad(`There is something extra after ${after}: ${name(t)}`, t.line, 'Each step goes on its own line.');
  };
  const block = (stops, open) => {
    const body = [];
    for (;;) {
      while (peek().t === 'nl') next();
      if (peek().t === 'eof') bad(`The ${open.v} on line ${open.line} never got its end.`, open.line, 'Add the word end after its last step.');
      if (peek().t === 'kw' && stops.includes(peek().v)) return body;
      body.push(statement(false));
    }
  };
  // number, text, letter, truth, a shape's name, [type] or @type
  function type(why, example) {
    const t = peek(); if (is('[')) { next(); const of = type(why, example); want(']', 'This [ needs a ] to go with it.'); return { w: 'list', of, line: t.line }; } if (is('@')) { next(); return { w: 'addr', of: type(why, example), line: t.line }; }
    if (t.t !== 'name') bad(why, t.line, example); next(); return { w: 'name', name: t.v, line: t.line };
  }
  function statement(top) {
    const t = peek(), line = t.line;
    if (t.t === 'kw') {
      if (t.v === 'if') {
        next(); const arms = []; let other = null; let cond = expr(); eol('the if question'); arms.push({ cond, line, body: block(['else', 'end'], t) });
        while (is('else')) {
          const e = next(); if (other) bad('There is already an else here.', e.line, 'else is the last choice, so there can only be one.');
          if (is('if')) { next(); cond = expr(); eol('the else if question'); arms.push({ cond, line: e.line, body: block(['else', 'end'], t) }); } else { eol('else'); other = block(['else', 'end'], t); }
        }
        want('end'); eol('end'); return { s: 'if', arms, other, line };
      }
      if (t.v === 'repeat') {
        next(); if (peek().t === 'nl') bad('How many times should it repeat?', line, 'Like this: repeat 3'); const count = expr(); let as = null;
        if (is('as')) { next(); if (peek().t !== 'name') bad('Give the counter a name after as.', line, 'Like this: repeat 3 as i'); as = next().v; }
        eol('repeat'); const body = block(['end'], t); want('end'); eol('end'); return { s: 'repeat', count, as, body, line };
      }
      if (t.v === 'while') { next(); if (peek().t === 'nl') bad('while needs a question after it.', line, 'Like this: while n > 0'); const cond = expr(); eol('the while question'); const body = block(['end'], t); want('end'); eol('end'); return { s: 'while', cond, body, line }; }
      if (t.v === 'shape') {
        if (!top) bad("A shape can't go inside something else.", line, 'Move it out to the edge.'); next(); const n = peek(); if (n.t !== 'name') bad('Give your shape a name.', line, 'Like this: shape Lunch'); next();
        if (!/^[A-Z]/.test(n.v)) bad('Shape names start with a big letter.', line, `Like this: shape ${n.v[0].toUpperCase()}${n.v.slice(1)}`); if (shapes.has(n.v) || defs.has(n.v)) bad(`There are two things called ${n.v}.`, line, 'Give each one its own name.'); eol('the shape name');
        const fields = []; for (;;) { while (peek().t === 'nl') next(); const f = peek(); if (f.t === 'eof') bad(`The shape on line ${line} never got its end.`, line, 'Add the word end after its last part.'); if (is('end')) break; if (f.t !== 'name') bad('Each part of a shape needs a name and a type.', f.line, 'Like this: snacks number'); next(); if (fields.some((x) => x.name === f.v)) bad(`${f.v} is in there twice.`, f.line); fields.push({ name: f.v, type: type(`${f.v} needs a type.`, `Like this: ${f.v} number`) }); eol('this part'); }
        if (!fields.length) bad(`${n.v} has no parts in it.`, line, 'Give it at least one, like: snacks number'); next(); eol('end'); const d = { s: 'shape', name: n.v, fields, line }; shapes.set(n.v, d); return d;
      }
      if (t.v === 'def') {
        if (!top) bad('A def can\'t go inside something else.', line, 'Move it out to the edge, and use it from in here.');
        next(); const n = peek(); if (n.t !== 'name') bad(n.t === 'kw' ? `${n.v} is a Kelp word, so it can't be a name.` : 'Give your spell a name after def.', line, 'Like this: def twirl()'); next();
        if (BUILTINS[n.v]) bad(`Kelp already has something called ${n.v}.`, line, 'Pick another name.'); if (defs.has(n.v) || shapes.has(n.v)) bad(`There are two spells called ${n.v}.`, line, 'Give each one its own name.');
        want('(', `Put () after the name, like this: def ${n.v}()`); const params = [];
        while (!is(')')) { const a = peek(); if (a.t !== 'name') bad(`${name(a)} can't be the name of something you pass in.`, line, 'Use plain names, with commas between them.'); if (params.some((x) => x.name === a.v)) bad(`${a.v} is in there twice.`, line); next(); params.push({ name: a.v, type: type(`${a.v} needs a type, so Kelp knows what to expect.`, `Like this: def ${n.v}(${a.v} number)`) }); if (is(',')) next(); else if (!is(')')) bad('Put a comma between the names.', line); }
        want(')'); const gives = peek().t === 'nl' || peek().t === 'eof' ? null : type(`There is something extra after the brackets: ${name(peek())}`, 'If the spell gives something back, its type goes here.'); eol('def'); const d = { s: 'def', name: n.v, params, gives, body: null, line }; defs.set(n.v, d); d.body = block(['end'], t); d.endLine = peek().line; want('end'); eol('end'); return d;
      }
      if (t.v === 'return') { if (top) bad('return only works inside a def.', line); next(); const value = peek().t === 'nl' || peek().t === 'eof' ? null : expr(); eol('return'); return { s: 'return', value, line }; }
      if (t.v === 'end') bad('There is an extra end here.', line, 'Every end needs an if, repeat, while or def above it.');
      if (t.v === 'else') bad('This else has no if.', line, 'else goes between an if and its end.');
    }
    if (t.t === 'name' && ALIASES[t.v] !== undefined && T[p + 1].v !== '=' && !defs.has(t.v)) { const a = ALIASES[t.v]; bad(a ? `Kelp says ${a}, not ${t.v}.` : `Kelp doesn't need the word ${t.v}.`, line, t.v === 'for' ? 'To count along, write: repeat 5 as i' : t.v === 'until' ? 'while keeps going as long as the answer is true.' : ''); }
    const start = p, e = expr();
    if (is('=')) {
      if (!['name', 'index', 'field'].includes(e.e)) bad('Only a box can go on the left of =', line, 'The name goes first, then =, then what to put in it.');
      next(); if (peek().t === 'nl' || peek().t === 'eof') bad('Nothing comes after the =', line, 'What should go in the box?'); const value = expr(); eol('the value'); return { s: 'set', target: e, value, line };
    }
    if (e.e === 'name' && peek().t !== 'nl' && peek().t !== 'eof') { const w = peek(); if (w.t === 'name' && T[p + 1].v === '=') bad(`Kelp works out the type of ${e.name === 'number' || e.name === 'text' ? w.v : e.name} by itself.`, line, 'Just write the name, then =, then what goes in it.'); if (w.t === 'text' || w.t === 'num' || w.t === 'name') bad(`${e.name} needs round brackets.`, line, `Like this: ${e.name}(${name(w)})`); }
    eol(p > start + 1 ? 'this step' : name(t));
    if (e.e === 'name') bad(`${e.name} is just sitting there.`, line, `To make it happen, write ${e.name}(). To see what's in it, write say(${e.name}).`);
    if (e.e !== 'call') bad(e.e === 'bin' && e.op === '==' ? '== asks a question, but nobody is listening.' : 'This line works something out, then throws it away.', line, e.e === 'bin' && e.op === '==' ? 'To put something in a box, use one =' : 'Put it in a box, or say it.');
    return { s: 'do', call: e, line };
  }
  const bin = (sub, ops) => () => { let a = sub(); while (peek().t !== 'text' && ops.includes(peek().v) && (peek().t === 'op' || peek().t === 'kw')) { const o = next(); a = { e: 'bin', op: o.v, a, b: sub(), line: o.line }; } return a; };
  function primary() {
    const t = peek(), line = t.line;
    if (t.t === 'num') { next(); return { e: 'num', v: t.v, line }; } if (t.t === 'text') { next(); return post({ e: 'text', v: t.v, line }); } if (t.t === 'letter') { next(); return { e: 'letter', v: t.v, line }; }
    if (is('true') || is('false')) { next(); return { e: 'bool', v: t.v === 'true', line }; } if (is('nothing')) { next(); return { e: 'nothing', line }; }
    if (t.t === 'name') {
      next(); if (is('(')) { next(); const args = []; while (!is(')')) { if (peek().t === 'nl' || peek().t === 'eof') bad(`${t.v} is missing its )`, line, 'Every ( needs a ) to go with it.'); args.push(expr()); if (is(',')) { next(); if (is(')')) bad('There is a comma with nothing after it.', line); } else if (!is(')')) bad(peek().t === 'eof' || peek().t === 'nl' || peek().line !== line ? `${t.v} is missing its )` : 'Put a comma between the things in the brackets.', line, peek().t === 'eof' ? 'Every ( needs a ) to go with it.' : ''); } next(); return post({ e: 'call', name: t.v, args, line }); }
      return post({ e: 'name', name: t.v, line });
    }
    if (is('(')) { next(); const e = expr(); want(')'); return post(e); }
    if (is('[')) { next(); const items = []; while (!is(']')) { if (peek().t === 'eof') bad('This list never ends.', line, 'Every [ needs a ] to go with it.'); items.push(expr()); if (is(',')) next(); else if (!is(']')) bad('Put a comma between the things in the list.', line); } next(); return post({ e: 'list', items, line }); }
    if (is('@')) { next(); const e = primary(); if (!['name', 'index', 'field'].includes(e.e)) bad('@ asks where a box is, so it needs the name of a box.', line, 'Like this: @gold'); return { e: 'at', target: e, line }; }
    if (t.t === 'kw') bad(`${t.v} can't go here.`, line, `${t.v} is one of Kelp's own words.`);
    if (t.v === '=') bad('One = puts something in a box. To ask a question, use two: ==', line);
    bad(t.t === 'nl' || t.t === 'eof' ? 'This line stops too soon.' : `${name(t)} can't go here.`, line, t.t === 'nl' || t.t === 'eof' ? 'Something is missing at the end.' : '');
  }
  const post = (e) => { while (is('[') || is('.')) { if (is('.')) { const l = next().line, f = next(); if (f.t !== 'name' && f.t !== 'kw') bad('A dot needs the name of a part straight after it.', l); if (is('(')) bad(`Kelp puts things inside the brackets, not in front of the dot.`, l, `Like this: ${f.v}(${e.name || 'it'})`); e = { e: 'field', base: e, name: f.v, line: l }; continue; } const l = next().line, i = expr(); want(']', 'This [ needs a ] to go with it.'); e = { e: 'index', base: e, i, line: l }; } return e; };
  const unary = () => { if (is('-')) { const l = next().line; return { e: 'neg', a: unary(), line: l }; } return primary(); };
  const mul = bin(unary, ['*', '/', '%']), add = bin(mul, ['+', '-']), cmp = bin(add, ['==', '!=', '<', '>', '<=', '>=']);
  const not = () => { if (is('not')) { const l = next().line; return { e: 'not', a: not(), line: l }; } return cmp(); };
  const and = bin(not, ['and']), expr = bin(and, ['or']);
  const body = []; for (;;) { while (peek().t === 'nl') next(); if (peek().t === 'eof') break; body.push(statement(true)); }
  return { body, defs, shapes };
}

/* ---------- Running it ---------- */
const addr = (a, as, shape) => ({ k: 'addr', a, as, shape });
const isAddr = (v) => v !== null && typeof v === 'object' && v.k === 'addr';
const isLetter = (v) => v !== null && typeof v === 'object' && v.k === 'letter';
const ordinary = (l) => l.length > 0 && l.every(isLetter); // a row of letters is text, wherever it lives
export const kind = (v) => (typeof v === 'number' ? 'a number' : typeof v === 'boolean' ? 'true or false' : v === null ? 'nothing' : isLetter(v) ? 'a letter' : v.as === 'text' ? 'text' : v.as === 'list' ? 'a list' : v.as === 'shape' ? `a ${v.shape}` : 'an address');
export const close = (a, b) => { if (a.toLowerCase() === b.toLowerCase()) return 0; const d = Array.from({ length: a.length + 1 }, (_, i) => [i]); for (let j = 0; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; };

export class Kelp {
  // host: { name: { args: [min,max], run(args, kelp) } }   givens: { name: value }
  constructor(src, { host = {}, givens = {}, seed = 7, maxSteps = 6000, onSay = () => {} } = {}) {
    this.ast = parse(src); this.host = host; this.onSay = onSay; this.maxSteps = maxSteps; this.steps = 0; this.line = null; this.out = [];
    this.mem = new Map(); this.sp = STACK; this.frames = []; this.blocks = []; this.shelf = new Map(); this.shelfTop = SHELF; this.seed = seed; this.touched = new Set();
    for (const n of Object.keys(host)) if (this.ast.defs.has(n)) bad(`There is already something called ${n}.`, this.ast.defs.get(n).line, 'Pick another name.');
    this.push('main', null); checkTypes(this.ast, { host, givens }); for (const [n, v] of Object.entries(givens)) this.setVar(n, this.fromJS(v), 0);
  }
  // Values from the outside world become Kelp values.
  fromJS(v) { if (typeof v === 'string') return this.text(v); if (Array.isArray(v)) { const a = this.alloc(v.length, 'list'); v.forEach((x, i) => this.mem.set(a + i, this.fromJS(x))); return addr(a, 'list'); } return v; }

  /* memory */
  push(name, back) { this.frames.push({ name, base: this.sp, vars: new Map(), back }); if (back !== null) { this.room(); this.mem.set(this.sp, { k: 'back', line: back }); this.sp++; } }
  pop() { const f = this.frames.pop(); for (let a = f.base; a < this.sp; a++) this.mem.delete(a); this.sp = f.base; }
  room() { if (this.sp >= STACK_END) bad('The stack is full! Spells keep calling spells and never finish.', this.line, 'A spell that calls itself needs a way to stop.'); }
  get frame() { return this.frames[this.frames.length - 1]; }
  setVar(n, v) { let a = this.frame.vars.get(n); if (a === undefined) { this.room(); a = this.sp++; this.frame.vars.set(n, a); } this.mem.set(a, v); this.touched.add(a); }
  text(s) { let a = this.shelf.get(s); if (a === undefined) { a = this.shelfTop + 1; this.mem.set(a - 1, s.length); [...s].forEach((c, i) => this.mem.set(a + i, { k: 'letter', c })); this.shelf.set(s, a); this.shelfTop = a + s.length; } return addr(a, 'text'); }
  alloc(n, k, shape) {
    let at = REEF; for (const b of this.blocks) { if (b.at - at >= n + 1) break; at = b.at + b.n + 1; }
    if (at + n + 1 > REEF_END) bad('The reef is full! There are no boxes left.', this.line, 'Give boxes back with free() when you are done with them.');
    this.blocks.push({ at, n, k, shape, line: this.line }); this.blocks.sort((x, y) => x.at - y.at); this.mem.set(at, n); for (let i = 1; i <= n; i++) this.mem.set(at + i, 0); return at + 1;
  }
  check(a, write) {
    if (a === 0) bad('This points at nothing.', this.line, 'nothing has no boxes inside it. Check for it first.');
    if (!this.mem.has(a)) bad(`Nobody owns box ${a}.`, this.line, a >= STACK && a < STACK_END ? 'That box was given back when its spell finished.' : 'Either it was given back with free(), or the address is off by a bit.');
    if (write && a >= SHELF) bad('Words written in your program are carved in stone. You can read them, but not change them.', this.line, 'Make some new boxes with new() and copy the letters over.');
    const v = this.mem.get(a); if (v !== null && typeof v === 'object' && v.k === 'back') bad(`Box ${a} remembers where to go back to. Best not to touch it.`, this.line);
  }
  len(v) { return this.mem.get(v.a - 1); }
  isText(v) { return isAddr(v) && (v.as === 'text' || (v.as === 'list' && this.mem.has(v.a - 1) && ordinary(Array.from({ length: this.len(v) }, (_, i) => this.mem.get(v.a + i))))); }
  str(v) { let s = ''; const n = this.len(v); for (let i = 0; i < n; i++) { const c = this.mem.get(v.a + i); s += isLetter(c) ? c.c : this.show(c); } return s; }
  toJS(v) { if (isLetter(v)) return v.c; if (isAddr(v)) return this.isText(v) ? this.str(v) : v.as === 'list' ? Array.from({ length: this.len(v) }, (_, i) => this.toJS(this.mem.get(v.a + i))) : `@${v.a}`; return v; }
  show(v, deep = 0) {
    if (v === null) return 'nothing'; if (typeof v !== 'object') return String(v); if (v.k === 'letter') return v.c; if (v.k === 'back') return `back to line ${v.line}`;
    if (!v.as) return '@' + v.a; if (!this.mem.has(v.a - 1)) return '@' + v.a;
    if (v.as === 'shape') return deep > 2 ? '...' : `${v.shape}(${Array.from({ length: this.len(v) }, (_, i) => this.show(this.mem.get(v.a + i), deep + 1)).join(', ')})`;
    if (this.isText(v)) return deep ? `"${this.str(v)}"` : this.str(v); if (deep > 2) return '...';
    return '[' + Array.from({ length: this.len(v) }, (_, i) => this.show(this.mem.get(v.a + i), deep + 1)).join(', ') + ']';
  }

  /* running */
  tick(line) { this.line = line; if (++this.steps > this.maxSteps) bad('This has been going round and round for ages. It may never stop!', line, 'Something in the loop has to change, so that it can finish.'); }
  *run() { yield* this.block(this.ast.body); }
  *block(body) { for (const s of body) { const r = yield* this.exec(s); if (r) return r; } return null; }
  *truth(e, who) { const v = yield* this.ev(e); if (typeof v !== 'boolean') bad(`${who} needs a yes or no question, but this is ${kind(v)}.`, e.line, 'Try comparing it with something, like: gold > 3'); return v; }
  *exec(s) {
    if (s.s === 'def' || s.s === 'shape') return null; this.tick(s.line); yield { t: 'line', line: s.line };
    switch (s.s) {
      case 'set': {
        if (s.target.e === 'name') { const n = s.target.name; if (this.ast.defs.has(n) || this.host[n] || BUILTINS[n]) bad(`${n} is the name of a spell, so it can't be a box too.`, s.line, 'Pick another name for the box.'); this.setVar(n, yield* this.need(s.value)); }
        else { const a = yield* this.place(s.target), v = yield* this.need(s.value); this.check(a, true); this.mem.set(a, v); this.touched.add(a); }
        yield { t: 'set', line: s.line }; return null;
      }
      case 'do': yield* this.ev(s.call); return null;
      case 'if': for (const arm of s.arms) { if (arm !== s.arms[0]) { this.tick(arm.line); yield { t: 'line', line: arm.line }; } if (yield* this.truth(arm.cond, 'if')) return yield* this.block(arm.body); } return s.other ? yield* this.block(s.other) : null;
      case 'repeat': {
        const n = yield* this.ev(s.count); if (typeof n !== 'number') bad(`repeat needs a number, but this is ${kind(n)}.`, s.line);
        for (let i = 0; i < n; i++) { if (i) { this.tick(s.line); yield { t: 'line', line: s.line }; } if (s.as) this.setVar(s.as, i); const r = yield* this.block(s.body); if (r) return r; } return null;
      }
      case 'while': for (;;) { if (!(yield* this.truth(s.cond, 'while'))) return null; const r = yield* this.block(s.body); if (r) return r; this.tick(s.line); yield { t: 'line', line: s.line }; }
      case 'return': return { v: s.value ? yield* this.ev(s.value) : null };
    }
  }
  *need(e) { const v = yield* this.ev(e); if (v === undefined) bad(`${e.name} doesn't give anything back.`, e.line, this.ast.defs.has(e.name) ? 'Use return inside it to hand back an answer.' : 'So there is nothing to put here.'); return v; }
  *num(e, op) { const v = yield* this.need(e); if (typeof v !== 'number') { if (isAddr(v) && v.as === 'text' && op === '+') bad("Kelp can't add text together.", e.line, 'To say things side by side, use commas: say("Hi ", name)'); bad(`${op} works on numbers, but this is ${kind(v)}.`, e.line); } return v; }
  lookup(n, line) {
    const a = this.frame.vars.get(n); if (a !== undefined) return a;
    if (this.ast.defs.has(n) || this.host[n] || BUILTINS[n]) bad(`${n} is a spell, so it needs round brackets.`, line, `Like this: ${n}()`);
    if (this.frames.length > 1 && this.frames[0].vars.has(n)) bad(`${this.frame.name} can't see the box called ${n}.`, line, 'A spell only sees its own boxes. Pass it in through the brackets.');
    const near = [...this.frame.vars.keys()].find((k) => close(k, n) <= 1); if (ALIASES[n]) bad(`Kelp says ${ALIASES[n]}, not ${n}.`, line);
    bad(`There is no box called ${n}.`, line, near ? `Did you mean ${near}?` : `Put something in it first, or if it's text, wrap it in quotes: "${n}"`);
  }
  // Works out which box an expression means.
  *place(e) {
    if (e.e === 'name') return this.lookup(e.name, e.line);
    if (e.e === 'field') { const b = yield* this.need(e.base); this.line = e.line; if (b === null) bad(`This is nothing, so it has no ${e.name}.`, e.line, 'Check whether it is nothing first.'); this.check(b.a - 1); return b.a + this.ast.shapes.get(b.shape).fields.findIndex((f) => f.name === e.name); }
    const b = yield* this.need(e.base), i = yield* this.need(e.i); if (typeof i !== 'number') bad(`The number in [ ] has to be a number, but this is ${kind(i)}.`, e.line);
    if (b === null) bad('This is nothing, so there are no boxes in it.', e.line, 'Check whether it is nothing first.');
    if (!isAddr(b)) bad(`[ ] looks inside boxes, but this is ${kind(b)}.`, e.line, 'It works on a list, text, or an address from @');
    if (b.as) { this.line = e.line; if (!this.mem.has(b.a - 1)) this.check(b.a - 1); const n = this.len(b); if (i < 0 || i >= n) bad(n ? `There is no box ${i} here. The boxes are numbered 0 to ${n - 1}.` : `There is no box ${i} here. This one is empty.`, e.line, i === n && n ? 'Counting starts at 0, so the last box is one less than the size.' : ''); }
    return b.a + i;
  }
  *ev(e) {
    switch (e.e) {
      case 'num': case 'bool': return e.v; case 'nothing': return null; case 'letter': return { k: 'letter', c: e.v }; case 'text': return this.text(e.v);
      case 'name': return this.mem.get(this.lookup(e.name, e.line));
      case 'at': { const a = yield* this.place(e.target); this.line = e.line; this.check(a); return addr(a); }
      case 'index': case 'field': { const a = yield* this.place(e); this.line = e.line; this.check(a); return this.mem.get(a); }
      case 'list': { const vs = []; for (const x of e.items) vs.push(yield* this.need(x)); this.line = e.line; const a = this.alloc(vs.length, 'list'); vs.forEach((v, i) => { this.mem.set(a + i, v); this.touched.add(a + i); }); return addr(a, 'list'); }
      case 'neg': return -(yield* this.num(e.a, '-'));
      case 'not': return !(yield* this.truth(e.a, 'not'));
      case 'bin': return yield* this.bin(e);
      case 'call': return yield* this.call(e);
    }
  }
  *bin(e) {
    const o = e.op; if (o === 'and') return (yield* this.truth(e.a, 'and')) && (yield* this.truth(e.b, 'and')); if (o === 'or') return (yield* this.truth(e.a, 'or')) || (yield* this.truth(e.b, 'or'));
    if (o === '==' || o === '!=') {
      const a = yield* this.need(e.a), b = yield* this.need(e.b);
      if ((isLetter(a) && isAddr(b) && b.as === 'text') || (isLetter(b) && isAddr(a) && a.as === 'text')) bad('One of these is a letter and the other is text.', e.line, 'A single letter goes in single quotes, like \'a\'');
      const same = isAddr(a) && isAddr(b) ? (this.isText(a) && this.isText(b) ? this.str(a) === this.str(b) : a.a === b.a) : isLetter(a) && isLetter(b) ? a.c === b.c : a === b; return o === '==' ? same : !same;
    }
    if (o === '+' || o === '-') { const a = yield* this.need(e.a); if (isAddr(a) && !a.as) { const b = yield* this.num(e.b, o); return addr(a.a + (o === '+' ? b : -b)); } if (typeof a !== 'number') yield* this.num(e.a, o); const b = yield* this.num(e.b, o); return o === '+' ? a + b : a - b; }
    const a = yield* this.num(e.a, o), b = yield* this.num(e.b, o);
    switch (o) {
      case '*': return a * b; case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b;
      case '/': case '%': if (b === 0) bad("You can't share things between zero friends.", e.line, 'Dividing by 0 has no answer.'); return o === '/' ? Math.floor(a / b) : a - b * Math.floor(a / b);
    }
  }
  *call(e) {
    const n = e.name, d = this.ast.defs.get(n), h = this.host[n], b = BUILTINS[n], sh = this.ast.shapes.get(n);
    if (!d && !h && !b && !sh) { const all = [...this.ast.defs.keys(), ...Object.keys(this.host), ...Object.keys(BUILTINS)]; if (ALIASES[n]) bad(`Kelp says ${ALIASES[n]}, not ${n}.`, e.line); const near = all.find((k) => close(k, n) <= (n.length > 3 ? 2 : 1)); bad(`Nobody here knows how to ${n}.`, e.line, near ? `Did you mean ${near}?` : 'Check the spelling, or teach it with def.'); }
    const args = []; for (const a of e.args) args.push(yield* this.need(a)); this.line = e.line;
    if (sh) { const a = this.alloc(args.length, 'shape', sh); args.forEach((v, i) => { this.mem.set(a + i, v); this.touched.add(a + i); }); yield { t: 'set', line: e.line }; return addr(a, 'shape', n); }
    const [lo, hi] = d ? [d.params.length, d.params.length] : b || h.args; if (args.length < lo || args.length > hi) bad(`${n} needs ${lo === hi ? lo : `at least ${lo}`} ${lo === 1 && hi === 1 ? 'thing' : 'things'} in its brackets, but got ${args.length}.`, e.line, d && d.params.length ? `It wants: ${n}(${d.params.map((q) => q.name).join(', ')})` : hi === 0 ? `Like this: ${n}()` : '');
    if (h) { const r = h.run(args, this); yield { t: 'cmd', name: n, line: e.line }; return typeof r === 'string' ? this.text(r) : r; }
    if (d) { this.push(n, e.line); d.params.forEach((q, i) => this.setVar(q.name, args[i])); yield { t: 'call', line: d.line }; const r = yield* this.block(d.body); this.pop(); this.line = e.line; yield { t: 'back', line: e.line }; return r ? r.v ?? null : undefined; }
    switch (n) {
      case 'say': { const s = args.map((v) => this.show(v)).join(''); this.out.push(s); this.onSay(s); yield { t: 'say', text: s, line: e.line }; return undefined; }
      case 'ask': { const s = yield { t: 'ask', text: this.show(args[0]), line: e.line }; return this.text(String(s ?? '').trim()); }
      case 'ask_number': { const q = this.show(args[0]); let s = yield { t: 'ask', text: q, line: e.line }, i = 0; while (!/^\s*-?\d+\s*$/.test(String(s ?? ''))) { if (++i > 50) bad('That was never a number.', e.line); s = yield { t: 'ask', text: `That is not a whole number. ${q}`, line: e.line }; } return Number(s); }
      case 'random': { if (args.some((v) => typeof v !== 'number') || args[0] > args[1]) bad('random needs a small number, then a big number.', e.line, 'Like this: random(1, 6)'); this.seed = (this.seed * 48271) % 2147483647; return args[0] + (this.seed % (args[1] - args[0] + 1)); }
      case 'code': return args[0].c.codePointAt(0);
      case 'to_letter': if (args[0] < 32 || args[0] > 126) bad(`${args[0]} is not a letter.`, e.line, 'The small letters go from 97, which is a, to 122, which is z.'); return { k: 'letter', c: String.fromCodePoint(args[0]) };
      case 'size': if (!isAddr(args[0]) || !args[0].as) bad(`size works on lists and text, but this is ${kind(args[0])}.`, e.line); if (!this.mem.has(args[0].a - 1)) this.check(args[0].a - 1); return this.len(args[0]);
      case 'new': { if (typeof args[0] !== 'number' || args[0] < 0) bad('new needs to know how many boxes to make.', e.line, 'Like this: new(5, 0)'); const a = this.alloc(args[0], 'list'); for (let i = 0; i < args[0]; i++) { this.mem.set(a + i, args[1]); this.touched.add(a + i); } yield { t: 'set', line: e.line }; return addr(a, 'list'); }
      case 'free': {
        const v = args[0]; if (!isAddr(v)) bad(`free gives back boxes, but this is ${kind(v)}.`, e.line); if (v.a >= SHELF) bad("Those boxes belong to your program. They can't be given back.", e.line);
        const i = this.blocks.findIndex((k) => k.at + 1 === v.a); if (i < 0) bad('Those boxes were already given back, or never came from new().', e.line, 'Only free something once.');
        const k = this.blocks[i]; for (let a = k.at; a <= k.at + k.n; a++) this.mem.delete(a); this.blocks.splice(i, 1); yield { t: 'set', line: e.line }; return undefined;
      }
    }
  }
}

// Run to the end with no animation. answers feeds ask().
export function runAll(src, opts = {}, answers = []) { const k = new Kelp(src, opts), g = k.run(); let r = g.next(); while (!r.done) r = g.next(r.value.t === 'ask' ? answers.shift() : undefined); return k; }

// Which ideas a program uses (for "use a loop" goals and for the tests).
export function features(src) {
  const { body, defs } = parse(src), f = new Set(); const E = (e) => { if (!e) return; if (e.e === 'bin') { f.add(['==', '!=', '<', '>', '<=', '>='].includes(e.op) ? 'compare' : ['and', 'or'].includes(e.op) ? 'logic' : 'math'); if (e.op === '%') f.add('%'); E(e.a); E(e.b); } if (e.e === 'neg') E(e.a); if (e.e === 'not') { f.add('logic'); E(e.a); } if (e.e === 'at') { f.add('@'); E(e.target); } if (e.e === 'field') { f.add('shape'); E(e.base); } if (e.e === 'index') { f.add('[]'); E(e.base); E(e.i); } if (e.e === 'list') { f.add('list'); e.items.forEach(E); } if (e.e === 'letter') f.add('letter'); if (e.e === 'nothing') f.add('nothing'); if (e.e === 'name') f.add('name'); if (e.e === 'call') { f.add('call:' + e.name); if (defs.has(e.name)) f.add('own call'); e.args.forEach(E); } };
  const S = (l) => l.forEach((s) => { if (s.s === 'shape') f.add('shape'); if (s.s === 'set') { f.add('set'); E(s.target); E(s.value); } if (s.s === 'do') E(s.call); if (s.s === 'if') { f.add('if'); if (s.other) f.add('else'); if (s.arms.length > 1) f.add('else if'); s.arms.forEach((a) => { E(a.cond); S(a.body); }); if (s.other) S(s.other); } if (s.s === 'repeat') { f.add('repeat'); if (s.as) f.add('as'); E(s.count); S(s.body); } if (s.s === 'while') { f.add('while'); E(s.cond); S(s.body); } if (s.s === 'def') { f.add('def'); if (s.params.length) f.add('params'); S(s.body); } if (s.s === 'return') { f.add('return'); E(s.value); } });
  S(body); return f;
}
export const countLines = (src) => src.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#')).length;
