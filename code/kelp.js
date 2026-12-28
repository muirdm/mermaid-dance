// Kelp: a small language for learning how programs really work.
// One way to do each thing, and memory you can see and touch.
// No DOM in here, so it runs the same in the game and in the tests.
import { checkTypes } from './types.js';

export const STACK = 100,
  STACK_END = 500,
  REEF = 500,
  REEF_END = 900,
  SHELF = 900;
const KEYWORDS = new Set(['fn', 'shape', 'return', 'if', 'else', 'for', 'in', 'while', 'and', 'or', 'not', 'true', 'false', 'nothing']);
export const BUILTINS = { say: [1, 99], ask: [1, 1], ask_number: [1, 1], random: [2, 2] };
// Spells that belong to a thing, and go after a dot.
export const METHODS = { size: 'list', add: 'list', to_number: 'letter', to_letter: 'number' };

export class KelpError extends Error {
  constructor(msg, line = null, hint = '') {
    super(msg);
    this.line = line;
    this.hint = hint;
  }
}
const bad = (msg, line, hint) => {
  throw new KelpError(msg, line, hint);
};

// Words from other languages (and tired fingers), and what Kelp calls them.
export const ALIASES = {
  struct: 'shape',
  class: 'shape',
  record: 'shape',
  type: 'shape',
  Shape: 'shape',
  print: 'say',
  puts: 'say',
  echo: 'say',
  log: 'say',
  elif: 'else if',
  elsif: 'else if',
  elseif: 'else if',
  loop: 'for',
  times: 'for',
  foreach: 'for',
  until: 'while',
  function: 'fn',
  func: 'fn',
  fun: 'fn',
  True: 'true',
  False: 'false',
  None: 'nothing',
  nil: 'nothing',
  null: 'nothing',
  If: 'if',
  Else: 'else',
  While: 'while',
  For: 'for',
  Fn: 'fn',
  Return: 'return',
  this: 'self',
  input: 'ask',
  then: '',
  do: '',
  let: '',
  mut: '',
  var: '',
  const: '',
  int: '',
};
const EXTRA = { loop: 'Like this: for 0..3 {', times: 'Like this: for 0..3 {', until: 'while keeps going as long as the answer is true.' };
const alias = (n, line) => {
  const a = ALIASES[n];
  bad(a ? `Kelp says ${a}, not ${n}.` : `Kelp doesn't need ${n}.`, line, EXTRA[n] || (a ? '' : 'Just take it out.'));
};

/* ---------- Reading the letters ---------- */
export function lex(src) {
  src = src
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/\r/g, '')
    .replace(/\u00a0/g, ' ');
  const out = [],
    open = [];
  let i = 0,
    line = 1,
    head = false;
  const push = (t, v, at) => out.push({ t, v, line, at, to: i });
  while (i < src.length) {
    const c = src[i],
      at = i,
      last = out[out.length - 1];
    if (c === '\n') {
      i++;
      if (!['(', '[', 'make'].includes(open[open.length - 1]) && last && last.t !== 'nl') push('nl', '\n', at);
      line++;
      continue;
    }
    if (c === ' ' || c === '\t') {
      i++;
      continue;
    }
    if (c === '#') {
      while (i < src.length && src[i] !== '\n') i++;
      continue;
    }
    if (/[0-9]/.test(c)) {
      while (/[0-9]/.test(src[i] || '')) i++;
      if (src[i] === '.' && /[0-9]/.test(src[i + 1] || ''))
        bad('Kelp only counts in whole numbers.', line, 'Leave off the dot and everything after it.');
      if (/[a-zA-Z_]/.test(src[i] || '')) bad("A name can't start with a number.", line, 'Put the number at the end instead, like box2.');
      push('num', Number(src.slice(at, i)), at);
      continue;
    }
    if (/[a-zA-Z_]/.test(c)) {
      while (/[a-zA-Z0-9_]/.test(src[i] || '')) i++;
      const w = src.slice(at, i);
      push(KEYWORDS.has(w) && !(last && last.v === '.' && last.t === 'op') ? 'kw' : 'name', w, at);
      if (w === 'fn' || w === 'shape') head = true;
      continue;
    }
    if (c === '"') {
      i++;
      while (i < src.length && src[i] !== '"' && src[i] !== '\n') i++;
      if (src[i] !== '"') bad('This text never ends.', line, 'Text needs a " at the start and another " at the end.');
      i++;
      push('text', src.slice(at + 1, i - 1), at);
      continue;
    }
    if (c === "'") {
      const j = src.indexOf("'", i + 1),
        nl = src.indexOf('\n', i);
      if (j < 0 || (nl >= 0 && j > nl)) bad("A single letter needs a ' on both sides.", line, "Like this: 'a'");
      if (j !== i + 2)
        bad(
          j === i + 1 ? 'There is no letter inside those quotes.' : 'Single quotes hold just one letter.',
          line,
          'For whole words, use "double quotes".',
        );
      const v = src[i + 1];
      i = j + 1;
      push('letter', v, at);
      continue;
    }
    const two = src.slice(i, i + 2);
    if (two === '..') {
      i += 2;
      if (src[i] === '=' || src[i] === '.')
        bad('A range is just two dots.', line, 'It stops before the last number. To get 1, 2 and 3, write 1..4');
      push('op', two, at);
      continue;
    }
    if (['==', '!=', '<=', '>=', '->'].includes(two)) {
      i += 2;
      push('op', two, at);
      continue;
    }
    if (['+=', '-=', '*=', '/='].includes(two))
      bad(`Kelp doesn't have ${two}`, line, `Write it out in full, like: gold = gold ${two[0]} 1`);
    if (two === '++' || two === '--') bad(`Kelp doesn't have ${two}`, line, `Write it out in full, like: gold = gold ${two[0]} 1`);
    if (two === ':=') bad("Kelp doesn't have :=", line, 'Just use = to give a value a name.');
    if (two === '=>') bad("Kelp doesn't have =>", line, 'An arrow looks like this: ->');
    if (two === '//') bad('Notes in Kelp start with #', line, 'Like this: # remember the snacks');
    if (two === '&&') bad('Kelp uses the word and.', line, 'Write and instead of &&.');
    if (c === '|') bad('Kelp uses the word or.', line, 'Write or instead of ||.');
    if (c === '!') bad('Kelp uses the word not.', line, 'Write not instead of !');
    if (c === ';') bad("Kelp doesn't need the ;", line, 'Put each step on its own line instead.');
    if (c === '{') {
      i++;
      const make = !head && last && last.t === 'name' && /^[A-Z]/.test(last.v);
      head = false;
      open.push(make ? 'make' : '{');
      push('op', '{', at);
      continue;
    }
    if (c === '}') {
      i++;
      open.pop();
      push('op', '}', at);
      continue;
    }
    if (c === '(' || c === '[') {
      i++;
      open.push(c);
      push('op', c, at);
      continue;
    }
    if (c === ')' || c === ']') {
      i++;
      if (open[open.length - 1] === (c === ')' ? '(' : '[')) open.pop();
      push('op', c, at);
      continue;
    }
    if ('+-*/%<>=,&:.'.includes(c)) {
      i++;
      push('op', c, at);
      continue;
    }
    bad(`Kelp doesn't know the symbol ${c}`, line, 'Check for a stray key press.');
  }
  if (out.length && out[out.length - 1].t !== 'nl') push('nl', '\n', i);
  push('eof', '', i);
  return out;
}

/* ---------- Making sense of the words ---------- */
export function parse(src) {
  const T = lex(src),
    rows = src.split('\n'),
    push = (n) => /^\s*/.exec(rows[n - 1] || '')[0].length;
  let p = 0;
  const defs = new Map(),
    shapes = new Map();
  const peek = () => T[p],
    is = (v) => T[p].v === v && (T[p].t === 'kw' || T[p].t === 'op'),
    next = () => T[p++],
    over = () => ['nl', 'eof'].includes(peek().t);
  const name = (t) => (t.t === 'eof' ? 'the end of the program' : t.t === 'nl' ? 'the end of the line' : t.t === 'text' ? `"${t.v}"` : t.v),
    here = () => (peek().t === 'eof' && p ? T[p - 1].line : peek().line);
  const want = (v, why) => {
    if (!is(v)) bad(why || `Expected ${v} here, but found ${name(peek())}.`, here(), v === ')' ? 'Every ( needs a ) to go with it.' : '');
    return next();
  };
  const eol = (after) => {
    if (peek().t === 'eof' || is('}')) return;
    if (peek().t === 'nl') {
      next();
      return;
    }
    const t = peek();
    if (t.v === '=' && t.t === 'op') bad('One = gives a value a name. To ask a question, use two: ==', t.line);
    if (t.v === ')' || t.v === ']') bad(`There is one ${t.v} too many.`, t.line);
    if (t.t === 'name' && ALIASES[t.v] === '') alias(t.v, t.line);
    if (t.v === '..') bad('A range only works after for.', t.line, 'Like this: for i in 0..5 {');
    if (t.v === ':' && t.t === 'op') bad("Kelp doesn't need the : here.", t.line, 'Just take it out.');
    bad(`There is something extra after ${after}: ${name(t)}`, t.line, 'Each step goes on its own line.');
  };
  // When a } is missing, the best clue is a line that is pushed in further than the } that closed it.
  const unclosed = (open) => {
    const st = [];
    for (const t of T) {
      if (t.t !== 'op') continue;
      if (t.v === '{') st.push(t);
      if (t.v === '}') {
        const o = st.pop();
        if (o && o.line !== t.line && push(t.line) < push(o.line))
          return bad(`The { on line ${o.line} never closes.`, o.line, 'Add a } after its last step.');
      }
    }
    bad(`The { on line ${open.line} never closes.`, open.line, 'Add a } after its last step.');
  };
  const start = (what, eg) => {
    if (is('{')) return next();
    const t = peek();
    if (t.v === '=' && t.t === 'op') bad('One = gives a value a name. To ask a question, use two: ==', t.line);
    if (t.v === ':' && t.t === 'op') bad(`${what} needs a { here, not a :`, t.line, eg);
    if (t.t === 'name' && ALIASES[t.v] === '') alias(t.v, t.line);
    if (!over()) bad(`There is something extra here: ${name(t)}`, t.line, `${what} needs a { at the end of its line.`);
    return bad(`${what} needs a { at the end of its line.`, here(), eg);
  };
  const block = (open) => {
    const body = [];
    for (;;) {
      while (peek().t === 'nl') next();
      if (peek().t === 'eof') unclosed(open);
      if (is('}')) {
        next();
        return body;
      }
      body.push(statement(false, open));
    }
  };
  // number, text, letter, truth, a shape's name, [type] or &type
  function type(why, example) {
    const t = peek();
    if (is('[')) {
      next();
      const of = type(why, example);
      want(']', 'This [ needs a ] to go with it.');
      return { w: 'list', of, line: t.line };
    }
    if (is('&')) {
      next();
      return { w: 'addr', of: type(why, example), line: t.line };
    }
    if (t.t !== 'name') bad(why, here(), example);
    next();
    return { w: 'name', name: t.v, line: t.line };
  }
  function spell(t, owner) {
    // fn name(a: number) -> number { ... }
    const line = t.line;
    next();
    const n = peek();
    if (n.t !== 'name')
      bad(
        n.t === 'kw' ? `${n.v} is a Kelp word, so it can't be a name.` : 'Give your spell a name after fn.',
        line,
        'Like this: fn twirl() {',
      );
    next();
    if (owner) {
      if (owner.methods.has(n.v) || owner.fields.some((f) => f.name === n.v))
        bad(`${owner.name} has two things called ${n.v}.`, n.line, 'Give each one its own name.');
    } else {
      if (BUILTINS[n.v]) bad(`Kelp already has something called ${n.v}.`, line, 'Pick another name.');
      if (defs.has(n.v) || shapes.has(n.v)) bad(`There are two spells called ${n.v}.`, line, 'Give each one its own name.');
    }
    want('(', `Put () after the name, like this: fn ${n.v}() {`);
    const params = [];
    while (!is(')')) {
      const a = peek();
      if (a.t !== 'name') bad(`${name(a)} can't be the name of something you pass in.`, line, 'Use plain names, with commas between them.');
      if (params.some((x) => x.name === a.v)) bad(`${a.v} is in there twice.`, line);
      next();
      if (!is(':'))
        bad(
          is(',') || is(')') ? `${a.v} needs a type, so Kelp knows what to expect.` : `Put a : between ${a.v} and its type.`,
          line,
          `Like this: fn ${n.v}(${a.v}: ${peek().t === 'name' ? peek().v : 'number'}) {`,
        );
      next();
      params.push({ name: a.v, type: type(`${a.v} needs a type after the :`, `Like this: fn ${n.v}(${a.v}: number) {`) });
      if (is(',')) next();
      else if (!is(')')) bad('Put a comma between the names.', line);
    }
    want(')');
    let gives = null;
    if (is('->')) {
      next();
      gives = type('The arrow needs a type after it.', `Like this: fn ${n.v}() -> number {`);
    } else if (!is('{') && !over() && !is(':'))
      bad('Put an arrow before the type of the answer.', line, `Like this: fn ${n.v}() -> ${name(peek())} {`);
    const d = { s: 'fn', name: n.v, params, gives, body: null, line, owner: owner?.name || null };
    (owner ? owner.methods : defs).set(n.v, d);
    d.body = block(start('fn', `Like this: fn ${n.v}() {`));
    d.endLine = T[p - 1].line;
    eol('}');
    return d;
  }
  function statement(top, open) {
    const t = peek(),
      line = t.line;
    if (t.t === 'kw') {
      if (t.v === 'if') {
        next();
        const arms = [];
        let other = null;
        if (over() || is('{')) bad('if needs a question after it.', line, 'Like this: if gold > 3 {');
        let cond = expr();
        arms.push({ cond, line, body: block(start('if', 'Like this: if gold > 3 {')) });
        for (;;) {
          let q = p;
          while (T[q].t === 'nl') q++;
          if (T[q].v !== 'else' || T[q].t !== 'kw') break;
          p = q;
          const e = next();
          if (other) bad('There is already an else here.', e.line, 'else is the last choice, so there can only be one.');
          if (is('if')) {
            next();
            cond = expr();
            arms.push({ cond, line: e.line, body: block(start('else if', 'Like this: } else if gold > 3 {')) });
          } else other = block(start('else', 'Like this: } else {'));
        }
        eol('}');
        return { s: 'if', arms, other, line };
      }
      if (t.v === 'for') {
        const eg = 'Like this: for i in 0..5 {';
        next();
        if (over() || is('{')) bad('How many times should it go around?', line, 'Like this: for 0..3 {');
        let as = null,
          real = false;
        if (is('&')) {
          next();
          real = true;
          if (peek().t !== 'name' || T[p + 1].v !== 'in')
            bad('for & needs a name, then in, then a list.', line, 'Like this: for &plate in plates {');
        }
        if (peek().t === 'name' && T[p + 1].v === 'in' && T[p + 1].t === 'kw') {
          as = next().v;
          next();
          if (over() || is('{')) bad('What should it go through?', line, eg);
        }
        const from = expr();
        if (is('..')) {
          next();
          if (over() || is('{')) bad('Where does this range stop?', line, eg);
          if (real) bad('The numbers in a range have no address.', line, 'Take out the &');
          const to = expr();
          const body = block(start('for', eg));
          eol('}');
          return { s: 'for', as, from, to, body, line };
        }
        if (!as) {
          if (is('{'))
            bad(
              from.e === 'num' ? 'for needs a range: two numbers with dots between.' : 'Give each one a name.',
              line,
              from.e === 'num' ? `Like this: for 0..${from.v} {` : `Like this: for thing in ${from.name || 'list'} {`,
            );
          start('for', eg);
        }
        const body = block(start('for', eg));
        eol('}');
        return { s: 'for', as, real, list: from, body, line };
      }
      if (t.v === 'while') {
        next();
        if (over() || is('{')) bad('while needs a question after it.', line, 'Like this: while n > 0 {');
        const cond = expr(),
          body = block(start('while', 'Like this: while n > 0 {'));
        eol('}');
        return { s: 'while', cond, body, line };
      }
      if (t.v === 'shape') {
        if (!top) bad("A shape can't go inside something else.", line, 'Move it out to the edge.');
        next();
        const n = peek();
        if (n.t !== 'name') bad('Give your shape a name.', line, 'Like this: shape Lunch {');
        next();
        if (!/^[A-Z]/.test(n.v))
          bad('Shape names start with a big letter.', line, `Like this: shape ${n.v[0].toUpperCase()}${n.v.slice(1)} {`);
        if (shapes.has(n.v) || defs.has(n.v)) bad(`There are two things called ${n.v}.`, line, 'Give each one its own name.');
        const o = start('shape', `Like this: shape ${n.v} {`),
          d = { s: 'shape', name: n.v, fields: [], methods: new Map(), line };
        shapes.set(n.v, d);
        for (;;) {
          while (peek().t === 'nl') next();
          const f = peek();
          if (f.t === 'eof') unclosed(o);
          if (is('}')) break;
          if (is('fn')) {
            spell(f, d);
            continue;
          }
          if (f.t !== 'name') bad('Each part of a shape needs a name and a type.', f.line, 'Like this: snacks: number');
          next();
          if (d.fields.some((x) => x.name === f.v)) bad(`${f.v} is in there twice.`, f.line);
          if (!is(':'))
            bad(
              over() || is('}') ? `${f.v} needs a type.` : `Put a : between ${f.v} and its type.`,
              f.line,
              `Like this: ${f.v}: ${peek().t === 'name' ? peek().v : 'number'}`,
            );
          next();
          d.fields.push({ name: f.v, type: type(`${f.v} needs a type after the :`, `Like this: ${f.v}: number`), line: f.line });
          if (is(',')) bad('There are no commas here.', f.line, 'Put each part on its own line.');
          eol('this part');
        }
        if (!d.fields.length) bad(`${n.v} has no parts in it.`, line, 'Give it at least one, like: snacks: number');
        next();
        eol('}');
        return d;
      }
      if (t.v === 'fn') {
        if (!top) bad("A fn can't go inside something else.", line, 'Move it out to the edge, and use it from in here.');
        return spell(t, null);
      }
      if (t.v === 'return') {
        if (top) bad('return only works inside a fn.', line);
        next();
        const value = over() || is('}') ? null : expr();
        eol('return');
        return { s: 'return', value, line };
      }
      if (t.v === 'else') bad(top ? 'This else has no if.' : 'There should be a } before this else.', line, 'Like this: } else {');
    }
    if (is('}')) bad('There is one } too many.', line, 'Every } needs a { above it.');
    if (t.t === 'name' && ALIASES[t.v] !== undefined && T[p + 1].v !== '=' && !defs.has(t.v)) alias(t.v, line);
    const from = p,
      e = expr();
    if (is('=')) {
      if (!['name', 'index', 'field', 'follow'].includes(e.e))
        bad('Only a name, an item, or a field can go on the left of =', line, 'The name goes first, then =, then what to put in it.');
      if (e.name === 'self' && e.e === 'name') bad("self can't be changed.", line, 'Change one of its parts, like self.light = 5');
      next();
      if (over()) bad('Nothing comes after the =', line, 'What value should have that name?');
      const value = expr();
      eol('the value');
      return { s: 'set', target: e, value, line };
    }
    if (e.e === 'name' && !over()) {
      const w = peek();
      if ((w.t === 'name' && T[p + 1].v === '=') || (w.v === ':' && w.t === 'op'))
        bad(
          `Kelp works out the type of ${w.v === ':' ? e.name : e.name === 'number' || e.name === 'text' ? w.v : e.name} by itself.`,
          line,
          'Just write the name, then =, then what goes in it.',
        );
      if (w.t === 'text' || w.t === 'num' || w.t === 'name')
        bad(`${e.name} needs round brackets.`, line, `Like this: ${e.name}(${name(w)})`);
    }
    eol(p > from + 1 ? 'this step' : name(t));
    if (e.e === 'name')
      bad(`${e.name} is just sitting there.`, line, `To make it happen, write ${e.name}(). To see what's in it, write say(${e.name}).`);
    if (e.e !== 'call' && e.e !== 'method')
      bad(
        e.e === 'bin' && e.op === '=='
          ? '== asks a question, but nobody is listening.'
          : 'This line works something out, then throws it away.',
        line,
        e.e === 'bin' && e.op === '==' ? 'To give a value a name, use one =' : 'Give it a name, or say it.',
      );
    return { s: 'do', call: e, line };
  }
  const bin = (sub, ops) => () => {
    let a = sub();
    while (peek().t !== 'text' && ops.includes(peek().v) && (peek().t === 'op' || peek().t === 'kw')) {
      const o = next();
      a = { e: 'bin', op: o.v, a, b: sub(), line: o.line };
    }
    return a;
  };
  const args = (what, line) => {
    next();
    const l = [];
    while (!is(')')) {
      if (over()) bad(`${what} is missing its )`, line, 'Every ( needs a ) to go with it.');
      l.push(expr());
      if (is(',')) {
        next();
        if (is(')')) bad('There is a comma with nothing after it.', line);
      } else if (!is(')'))
        bad(
          over() || peek().line !== line ? `${what} is missing its )` : 'Put a comma between the things in the brackets.',
          line,
          over() ? 'Every ( needs a ) to go with it.' : '',
        );
    }
    next();
    return l;
  };
  function make(t) {
    // Lunch{owner: "Bo", snacks: 2}
    const line = t.line;
    next();
    const parts = [];
    while (!is('}')) {
      const f = peek();
      if (f.t === 'eof') bad(`This ${t.v} never closes.`, line, 'Every { needs a } to go with it.');
      if (f.t !== 'name' || T[p + 1].v !== ':')
        bad(
          `Say the name of each part of a ${t.v}.`,
          f.t === 'eof' ? line : f.line,
          `Like this: ${t.v}{${shapes.get(t.v)?.fields[0].name || 'name'}: ...}`,
        );
      next();
      next();
      if (parts.some((x) => x.name === f.v)) bad(`${f.v} is in there twice.`, f.line);
      parts.push({ name: f.v, value: expr(), line: f.line });
      if (is(',')) next();
      else if (!is('}')) bad(peek().t === 'eof' ? `This ${t.v} never closes.` : 'Put a comma between the parts.', here());
    }
    next();
    return { e: 'make', name: t.v, parts, line };
  }
  function primary() {
    const t = peek(),
      line = t.line;
    if (t.t === 'num' || t.t === 'text' || t.t === 'letter') {
      next();
      return post({ e: t.t, v: t.v, line });
    }
    if (is('true') || is('false')) {
      next();
      return { e: 'bool', v: t.v === 'true', line };
    }
    if (is('nothing')) {
      next();
      return { e: 'nothing', line };
    }
    if (t.t === 'name') {
      next();
      if (is('(')) return post({ e: 'call', name: t.v, args: args(t.v, line), line });
      if (is('{') && /^[A-Z]/.test(t.v)) return post(make(t));
      return post({ e: 'name', name: t.v, line });
    }
    if (is('(')) {
      next();
      const e = expr();
      want(')');
      return post(e);
    }
    if (is('[')) {
      next();
      const items = [];
      while (!is(']')) {
        if (peek().t === 'eof') bad('This list never ends.', line, 'Every [ needs a ] to go with it.');
        items.push(expr());
        if (is(',')) next();
        else if (!is(']')) bad('Put a comma between the things in the list.', line);
      }
      next();
      return post({ e: 'list', items, line });
    }
    if (is('&')) {
      next();
      const e = primary();
      if (!['name', 'index', 'field', 'make'].includes(e.e))
        bad(e.e === 'follow' ? '& and * undo each other.' : '& asks where a value lives, so it needs a name.', line, 'Like this: &gold');
      return { e: 'at', target: e, line };
    }
    if (is('*')) {
      next();
      return { e: 'follow', a: primary(), line };
    }
    if (t.t === 'kw') bad(`${t.v} can't go here.`, line, `${t.v} is one of Kelp's own words.`);
    if (t.v === '=') bad('One = gives a value a name. To ask a question, use two: ==', line);
    bad(over() ? 'This line stops too soon.' : `${name(t)} can't go here.`, here(), over() ? 'Something is missing at the end.' : '');
  }
  const post = (e) => {
    while (is('[') || is('.')) {
      if (is('.')) {
        const l = next().line,
          f = next();
        if (f.t !== 'name') bad('A dot needs a name straight after it.', l, 'Like this: lunch.snacks');
        e = is('(') ? { e: 'method', base: e, name: f.v, args: args(f.v, l), line: l } : { e: 'field', base: e, name: f.v, line: l };
        continue;
      }
      const l = next().line,
        i = expr();
      want(']', 'This [ needs a ] to go with it.');
      e = { e: 'index', base: e, i, line: l };
    }
    return e;
  };
  const unary = () => {
    if (is('-')) {
      const l = next().line;
      return { e: 'neg', a: unary(), line: l };
    }
    return primary();
  };
  const mul = bin(unary, ['*', '/', '%']),
    add = bin(mul, ['+', '-']),
    cmp = bin(add, ['==', '!=', '<', '>', '<=', '>=']);
  const not = () => {
    if (is('not')) {
      const l = next().line;
      return { e: 'not', a: not(), line: l };
    }
    return cmp();
  };
  const and = bin(not, ['and']),
    expr = bin(and, ['or']);
  const body = [];
  for (;;) {
    while (peek().t === 'nl') next();
    if (peek().t === 'eof') break;
    body.push(statement(true));
  }
  return { body, defs, shapes };
}

/* ---------- Running it ---------- */
// An address knows which block it points into, so it stays right even when a list has to move.
// as: 'list' or 'text' for the address of a whole row. sh: the shape it points at, if it is one.
export class Addr {
  constructor(o) {
    this.k = 'addr';
    this.as = null;
    this.sh = null;
    this.blk = null;
    this.fr = null;
    Object.assign(this, o);
  }
  get a() {
    return this.blk ? this.blk.at + this.off : this.off;
  }
}
class Spot extends Addr {} // where something is, on the way to finding out what it is
const isAddr = (v) => v instanceof Addr;
const isLetter = (v) => v !== null && typeof v === 'object' && v.k === 'letter';
const isShape = (v) => v !== null && typeof v === 'object' && v.k === 'shape';
export const kind = (v) =>
  typeof v === 'number'
    ? 'a number'
    : typeof v === 'boolean'
      ? 'true or false'
      : v === null
        ? 'nothing'
        : isLetter(v)
          ? 'a letter'
          : isShape(v)
            ? `a ${v.sh}`
            : v.as === 'text'
              ? 'text'
              : v.as === 'list'
                ? 'a list'
                : 'an address';
export const close = (a, b) => {
  if (a.toLowerCase() === b.toLowerCase()) return 0;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
};
const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

export class Kelp {
  // host: { name: { args: [min,max], run(args, kelp) } }
  constructor(src, { host = {}, seed = 7, maxSteps = 6000, onSay = () => {} } = {}) {
    this.ast = parse(src);
    this.host = host;
    this.onSay = onSay;
    this.maxSteps = maxSteps;
    this.steps = 0;
    this.line = null;
    this.out = [];
    this.seed = seed;
    this.mem = new Map();
    this.sp = STACK;
    this.frames = [];
    this.blocks = [];
    this.shelf = new Map();
    this.shelfTop = SHELF;
    this.zero = new Set();
    this.temps = []; // rows nobody has written down yet, and the ones this line is still using
    this.touched = new Set();
    this.gone = [];
    this.moved = new Set(); // for the picture
    for (const n of Object.keys(host))
      if (this.ast.defs.has(n)) bad(`There is already something called ${n}.`, this.ast.defs.get(n).line, 'Pick another name.');
    this.push('main', null);
    checkTypes(this.ast, { host });
  }

  /* shapes: how many spots one takes up, and where each part is */
  parts(sh) {
    const s = this.ast.shapes.get(sh);
    if (s.at) return s;
    s.at = new Map();
    let o = 0;
    for (const f of s.fields) {
      const inner = f.type.w === 'name' && this.ast.shapes.has(f.type.name) ? f.type.name : null,
        n = inner ? this.parts(inner).boxes : 1;
      s.at.set(f.name, { o, sh: inner, n });
      o += n;
    }
    s.boxes = o;
    return s;
  }

  /* memory: every spot holds one value */
  count(v, d) {
    if (isAddr(v) && v.blk && !v.blk.stone) {
      v.blk.count += d;
      if (v.blk.count === 0) this.zero.add(v.blk);
    }
  }
  put(a, v) {
    const old = this.mem.get(a);
    this.count(v, 1);
    this.mem.set(a, v);
    this.count(old, -1);
    this.touched.add(a);
  }
  wipe(a) {
    const old = this.mem.get(a);
    this.mem.delete(a);
    this.count(old, -1);
  }
  write(a, v) {
    if (isShape(v)) v.vs.forEach((x, i) => this.put(a + i, x));
    else this.put(a, v);
  }
  hold(v) {
    if (isAddr(v)) {
      if (v.blk && !v.blk.stone) this.temps.push(v.blk);
    } else if (isShape(v)) v.vs.forEach((x) => this.hold(x));
    return v;
  }
  read(at) {
    const a = at.a;
    if (!this.mem.has(a)) bad(`Nobody owns spot ${a} any more.`, this.line, 'Whatever lived there has gone.');
    if (!at.sh) return this.hold(this.mem.get(a));
    const n = this.parts(at.sh).boxes;
    return this.hold({ k: 'shape', sh: at.sh, vs: Array.from({ length: n }, (_, i) => this.mem.get(a + i)) });
  }
  room(n = 1) {
    if (this.sp + n > STACK_END)
      bad('The stack is full! Spells keep calling spells and never finish.', this.line, 'A spell that calls itself needs a way to stop.');
  }
  push(name, back) {
    this.frames.push({ name, base: this.sp, vars: new Map(), back, dead: false });
    if (back !== null) {
      this.room();
      this.mem.set(this.sp, { k: 'back', line: back });
      this.sp++;
    }
  }
  pop() {
    const f = this.frames.pop();
    f.dead = true;
    for (let a = f.base; a < this.sp; a++) this.wipe(a);
    this.sp = f.base;
  }
  get frame() {
    return this.frames[this.frames.length - 1];
  }
  setVar(n, v) {
    let b = this.frame.vars.get(n);
    if (b && b.sh !== (isShape(v) ? v.sh : null)) {
      for (let i = 0; i < b.n; i++) this.wipe(b.a + i);
      b = null;
    }
    if (!b) {
      const size = isShape(v) ? v.vs.length : 1;
      this.room(size);
      b = { a: this.sp, sh: isShape(v) ? v.sh : null, n: size };
      this.sp += size;
      this.frame.vars.set(n, b);
    }
    this.write(b.a, v);
  }
  text(s) {
    if (!s.length) return this.row(0, 'text');
    let b = this.shelf.get(s);
    if (!b) {
      b = { at: this.shelfTop, n: s.length, stone: true, sh: null, stride: 1 };
      this.mem.set(b.at, s.length);
      [...s].forEach((c, i) => this.mem.set(b.at + 1 + i, { k: 'letter', c }));
      this.shelf.set(s, b);
      this.shelfTop += s.length + 1;
    }
    return new Addr({ blk: b, off: 1, as: 'text' });
  }
  // Finds a gap on the reef.
  gap(n) {
    let at = REEF;
    for (const b of this.blocks) {
      if (b.at - at >= n) break;
      at = b.at + b.boxes;
    }
    if (at + n > REEF_END) return -1;
    return at;
  }
  place1(b, at) {
    b.at = at;
    this.blocks.push(b);
    this.blocks.sort((x, y) => x.at - y.at);
  }
  alloc(b) {
    const at = this.gap(b.boxes);
    if (at < 0) this.full();
    b.count = 0;
    this.place1(b, at);
    this.zero.add(b);
    this.temps.push(b);
    return b;
  }
  full() {
    bad(
      'The reef is full! There is no room left.',
      this.line,
      'Something keeps taking room and holding on to it. Who still has their addresses?',
    );
  }
  row(n, as = 'list', sh = null) {
    const stride = sh ? this.parts(sh).boxes : 1,
      room = n || 4,
      b = this.alloc({ kind: 'list', n, room, stride, sh, boxes: 1 + room * stride, line: this.line });
    this.mem.set(b.at, n);
    this.touched.add(b.at);
    return new Addr({ blk: b, off: 1, as });
  }
  // One more on the end. When there is no room left, the whole row finds a bigger place to live.
  add(v, x) {
    const b = v.blk;
    if (b.stone)
      bad(
        'Words written in your program are carved in stone. You can read them, but not change them.',
        this.line,
        'Start with an empty one, like: word = "", and add letters to that.',
      );
    if (!b.n) {
      b.sh = isShape(x) ? x.sh : null;
      b.stride = b.sh ? x.vs.length : 1;
      b.room = Math.floor((b.boxes - 1) / b.stride);
    }
    if (b.n >= b.room) {
      const from = b.at,
        old = Array.from({ length: 1 + b.n * b.stride }, (_, i) => this.mem.get(from + i));
      this.blocks.splice(this.blocks.indexOf(b), 1);
      for (let i = 0; i < b.boxes; i++) this.mem.delete(from + i);
      let room = Math.max(4, b.n * 2),
        at = this.gap(1 + room * b.stride);
      if (at < 0) {
        room = b.n + 1;
        at = this.gap(1 + room * b.stride);
      }
      if (at < 0) {
        this.place1(b, from);
        old.forEach((y, i) => this.mem.set(from + i, y));
        this.full();
      }
      b.room = room;
      b.boxes = 1 + room * b.stride;
      this.place1(b, at);
      old.forEach((y, i) => this.mem.set(at + i, y));
      if (at !== from && b.n) {
        this.moved.add(b);
        for (let i = 0; i < old.length; i++) this.touched.add(at + i);
      }
    }
    const at = b.at + 1 + b.n * b.stride;
    b.n++;
    this.mem.set(b.at, b.n);
    this.touched.add(b.at);
    this.write(at, x);
  }
  // Rows that nobody holds the address of go back to the sea, and so does anything only they were holding.
  sweep() {
    for (let again = true; again;) {
      again = false;
      for (const b of [...this.zero]) {
        if (b.count > 0) {
          this.zero.delete(b);
          continue;
        }
        if (this.temps.includes(b)) continue;
        this.zero.delete(b);
        this.gone.push({ ...b, was: Array.from({ length: b.boxes }, (_, i) => this.mem.get(b.at + i)) });
        this.blocks.splice(this.blocks.indexOf(b), 1);
        for (let i = 0; i < b.boxes; i++) this.wipe(b.at + i);
        again = true;
      }
    }
    if (this.gone.length > 12) this.gone.splice(0, this.gone.length - 12);
  }
  // What would be left on the reef when the program's own values go? Only things that hold on to each other.
  circles() {
    const n = new Map(this.blocks.map((b) => [b, b.count])),
      todo = [...n].filter(([, c]) => !c).map(([b]) => b),
      less = (v) => {
        if (isAddr(v) && v.blk && !v.blk.stone && n.has(v.blk)) {
          const c = n.get(v.blk) - 1;
          n.set(v.blk, c);
          if (!c) todo.push(v.blk);
        }
      };
    for (let a = this.frames[0].base; a < this.sp; a++) less(this.mem.get(a));
    while (todo.length) {
      const b = todo.pop();
      if (!n.has(b)) continue;
      n.delete(b);
      for (let i = 0; i < b.boxes; i++) less(this.mem.get(b.at + i));
    }
    return [...n.keys()];
  }
  len(v) {
    return v.blk.n;
  }
  live(at, line) {
    if (at.fr?.dead) bad(`Nobody owns spot ${at.a} any more.`, line, 'That spot was given back when its spell finished.');
    return at;
  }
  isText(v) {
    return isAddr(v) && (v.as === 'text' || (v.as === 'list' && v.blk.n > 0 && !v.blk.sh && isLetter(this.mem.get(v.a))));
  }
  str(v) {
    let s = '';
    for (let i = 0; i < v.blk.n; i++) s += this.mem.get(v.a + i).c;
    return s;
  }
  item(v, i) {
    return this.read(new Addr({ blk: v.blk, off: 1 + i * v.blk.stride, sh: v.blk.sh }));
  }
  toJS(v) {
    if (isLetter(v)) return v.c;
    if (isAddr(v))
      return this.isText(v) ? this.str(v) : v.as ? Array.from({ length: v.blk.n }, (_, i) => this.toJS(this.item(v, i))) : `&${v.a}`;
    return v;
  }
  show(v, deep = 0) {
    if (v === null) return 'nothing';
    if (typeof v !== 'object') return String(v);
    if (v.k === 'letter') return v.c;
    if (v.k === 'back') return `back to line ${v.line}`;
    if (v.k === 'shape') {
      const p = this.parts(v.sh);
      return `${v.sh}{${[...p.at].map(([n, f]) => `${n}: ${this.show(f.sh ? { k: 'shape', sh: f.sh, vs: v.vs.slice(f.o, f.o + f.n) } : v.vs[f.o], deep + 1)}`).join(', ')}}`;
    }
    if (!v.as) return `&${v.a}`;
    if (this.isText(v)) return deep ? `"${this.str(v)}"` : this.str(v);
    if (deep > 3) return '...';
    return `[${Array.from({ length: v.blk.n }, (_, i) => this.show(this.item(v, i), deep + 1)).join(', ')}]`;
  }

  /* running */
  tick(line) {
    this.line = line;
    if (++this.steps > this.maxSteps)
      bad(
        'This has been going round and round for ages. It may never stop!',
        line,
        'Something in the loop has to change, so that it can finish.',
      );
  }
  *run() {
    yield* this.block(this.ast.body);
    this.letGo();
  }
  letGo() {
    const left = this.circles();
    if (!left.length) return;
    const n = left.length,
      sh = left.every((b) => b.kind === 'shape' && b.sh === left[0].sh) ? left[0].sh : null,
      f = sh && this.ast.shapes.get(sh).fields.find((x) => x.type.w === 'addr');
    bad(
      n === 1
        ? `One ${sh || 'thing'} can never leave the reef. It is holding on to itself.`
        : `${COUNT[n] || n} ${sh ? sh + 's' : 'things'} can never leave the reef. They are holding on to each other in a circle.`,
      null,
      `When the program ends, nobody else will remember ${n === 1 ? 'it' : 'them'}. To let go, put nothing in ${n === 1 ? 'its' : 'one of their'} ${f ? f.name : 'address'}${n === 1 ? '' : f ? ' parts' : 'es'}.`,
    );
  }
  // done: this line has finished with whatever it was using
  *block(body) {
    for (const s of body) {
      const base = this.temps.length,
        r = yield* this.exec(s, base);
      if (r) return r;
      this.done(base);
    }
    return null;
  }
  done(base) {
    this.temps.length = base;
    if (this.zero.size) this.sweep();
  }
  *truth(e, who) {
    const v = yield* this.ev(e);
    if (typeof v !== 'boolean')
      bad(`${who} needs a yes or no question, but this is ${kind(v)}.`, e.line, 'Try comparing it with something, like: gold > 3');
    return v;
  }
  *exec(s, base) {
    if (s.s === 'fn' || s.s === 'shape') return null;
    this.tick(s.line);
    yield { t: 'line', line: s.line };
    switch (s.s) {
      case 'set': {
        if (s.target.e === 'name') this.setVar(s.target.name, yield* this.need(s.value));
        else {
          const at = this.live(yield* this.place(s.target), s.line),
            v = yield* this.need(s.value);
          this.live(at, s.line);
          if (at.blk?.stone)
            bad(
              'Words written in your program are carved in stone. You can read them, but not change them.',
              s.line,
              'Start with an empty one, like: word = "", and add letters to that.',
            );
          this.write(at.a, v);
        }
        this.done(base);
        yield { t: 'set', line: s.line };
        return null;
      }
      case 'do':
        yield* this.ev(s.call);
        return null;
      case 'if':
        for (const arm of s.arms) {
          if (arm !== s.arms[0]) {
            this.tick(arm.line);
            yield { t: 'line', line: arm.line };
          }
          if (yield* this.truth(arm.cond, 'if')) return yield* this.block(arm.body);
          this.done(base);
        }
        return s.other ? yield* this.block(s.other) : null;
      case 'for': {
        let n,
          first = 0,
          list = null;
        if (s.list) {
          list = yield* this.need(s.list);
          n = list.blk.n;
        } else {
          first = yield* this.need(s.from);
          n = (yield* this.need(s.to)) - first;
        }
        for (let i = 0; i < n; i++) {
          if (i) {
            this.tick(s.line);
            yield { t: 'line', line: s.line };
          }
          if (s.as) {
            const m = this.temps.length;
            this.setVar(
              s.as,
              !list ? first + i : s.real ? new Addr({ blk: list.blk, off: 1 + i * list.blk.stride, sh: list.blk.sh }) : this.item(list, i),
            );
            this.done(m);
          }
          const r = yield* this.block(s.body);
          if (r) return r;
        }
        return null;
      }
      case 'while':
        for (;;) {
          const m = this.temps.length,
            go = yield* this.truth(s.cond, 'while');
          this.done(m);
          if (!go) return null;
          const r = yield* this.block(s.body);
          if (r) return r;
          this.tick(s.line);
          yield { t: 'line', line: s.line };
        }
      case 'return':
        return { v: s.value ? yield* this.ev(s.value) : null };
    }
  }
  *need(e) {
    const v = yield* this.ev(e);
    if (v === undefined) bad(`${e.name} doesn't give anything back.`, e.line, 'Use return inside it to hand back an answer.');
    return v;
  }
  // Finds the shape that a dot is about: the thing itself, or whatever an address leads to.
  *shapeAt(e, what) {
    let v;
    if (['name', 'index', 'follow', 'field'].includes(e.e)) {
      const p = e.e === 'field' ? yield* this.part(e) : yield* this.place(e);
      v = e.e === 'field' && !(p instanceof Spot) ? p : this.live(p, e.line).sh ? p : this.read(p);
    } else v = yield* this.need(e);
    if (v === null) bad(`This is nothing, so it has no ${what}.`, e.line, 'Check whether it is nothing first.');
    return isAddr(v) ? this.live(v, e.line) : v;
  }
  // One part of a shape: where it is, or what it is when the shape is only passing through.
  *part(e) {
    const at = yield* this.shapeAt(e.base, e.name),
      f = this.parts(at.sh).at.get(e.name);
    if (isShape(at)) return f.sh ? { k: 'shape', sh: f.sh, vs: at.vs.slice(f.o, f.o + f.n) } : at.vs[f.o];
    return new Spot({ blk: at.blk, fr: at.fr, off: at.off + f.o, sh: f.sh });
  }
  // Works out which spot an expression means.
  *place(e) {
    if (e.e === 'name') {
      const b = this.frame.vars.get(e.name);
      if (!b) bad(`Nothing has been put in ${e.name} yet.`, e.line, 'Put something in it before you use it.');
      return new Addr({ fr: this.frame, off: b.a, sh: b.sh });
    }
    if (e.e === 'follow') {
      const v = yield* this.need(e.a);
      if (v === null) bad('This is nothing, so there is nowhere to go.', e.line, 'Check whether it is nothing first.');
      return this.live(v, e.line);
    }
    if (e.e === 'field') {
      const at = yield* this.part(e);
      return new Addr({ blk: at.blk, fr: at.fr, off: at.off, sh: at.sh });
    }
    const v = yield* this.need(e.base),
      i = yield* this.need(e.i),
      n = v.blk.n;
    if (i < 0 || i >= n)
      bad(
        n ? `There is no item ${i} here. The items are numbered 0 to ${n - 1}.` : `There is no item ${i} here. This one is empty.`,
        e.line,
        i === n && n ? 'Counting starts at 0, so the last item is one less than the size.' : '',
      );
    return new Addr({ blk: v.blk, off: 1 + i * v.blk.stride, sh: v.blk.sh });
  }
  *ev(e) {
    switch (e.e) {
      case 'num':
      case 'bool':
        return e.v;
      case 'nothing':
        return null;
      case 'letter':
        return { k: 'letter', c: e.v };
      case 'text':
        return this.text(e.v);
      case 'name':
      case 'index':
      case 'follow':
        return this.read(this.live(yield* this.place(e), e.line));
      case 'field': {
        const v = yield* this.part(e);
        return v instanceof Spot ? this.read(v) : v;
      }
      case 'make': {
        const p = this.parts(e.name),
          vs = Array(p.boxes);
        for (const x of e.parts) {
          const v = yield* this.need(x.value),
            f = p.at.get(x.name);
          if (isShape(v)) v.vs.forEach((y, i) => (vs[f.o + i] = y));
          else vs[f.o] = v;
        }
        return { k: 'shape', sh: e.name, vs };
      }
      case 'at': {
        if (e.target.e !== 'make') {
          const at = this.live(yield* this.place(e.target), e.line);
          return this.hold(at);
        }
        const v = yield* this.ev(e.target);
        this.line = e.line;
        const b = this.alloc({ kind: 'shape', n: 1, sh: v.sh, stride: v.vs.length, boxes: v.vs.length, line: e.line });
        this.write(b.at, v);
        return new Addr({ blk: b, off: 0, sh: v.sh });
      }
      case 'list': {
        const vs = [];
        for (const x of e.items) vs.push(yield* this.need(x));
        this.line = e.line;
        const l = this.row(vs.length, 'list', isShape(vs[0]) ? vs[0].sh : null);
        vs.forEach((v, i) => this.write(l.a + i * l.blk.stride, v));
        return l;
      }
      case 'neg':
        return -(yield* this.need(e.a));
      case 'not':
        return !(yield* this.truth(e.a, 'not'));
      case 'bin':
        return yield* this.bin(e);
      case 'call':
        return yield* this.call(e);
      case 'method':
        return yield* this.method(e);
    }
  }
  alike(a, b) {
    if (isShape(a) && isShape(b)) return a.vs.every((x, i) => this.alike(x, b.vs[i]));
    if (isAddr(a) && isAddr(b))
      return this.isText(a) && this.isText(b) ? this.str(a) === this.str(b) : a.as && b.as && !a.blk.n && !b.blk.n ? true : a.a === b.a;
    return isLetter(a) && isLetter(b) ? a.c === b.c : a === b;
  }
  *bin(e) {
    const o = e.op;
    if (o === 'and') return (yield* this.truth(e.a, 'and')) && (yield* this.truth(e.b, 'and'));
    if (o === 'or') return (yield* this.truth(e.a, 'or')) || (yield* this.truth(e.b, 'or'));
    const a = yield* this.need(e.a),
      b = yield* this.need(e.b);
    switch (o) {
      case '==':
        return this.alike(a, b);
      case '!=':
        return !this.alike(a, b);
      case '+':
        return a + b;
      case '-':
        return a - b;
      case '*':
        return a * b;
      case '<':
        return a < b;
      case '>':
        return a > b;
      case '<=':
        return a <= b;
      case '>=':
        return a >= b;
      case '/':
      case '%':
        if (b === 0) bad("You can't share things between zero friends.", e.line, 'Dividing by 0 has no answer.');
        return o === '/' ? Math.floor(a / b) : a - b * Math.floor(a / b);
    }
  }
  *use(d, args, line, self) {
    this.push(d.owner ? `${d.owner}.${d.name}` : d.name, line);
    if (self) this.setVar('self', self);
    d.params.forEach((q, i) => this.setVar(q.name, args[i]));
    yield { t: 'call', line: d.line };
    const r = yield* this.block(d.body),
      v = r ? this.hold(r.v ?? null) : undefined;
    this.pop();
    this.line = line;
    this.sweep();
    yield { t: 'back', line };
    return d.gives ? v : undefined;
  }
  *method(e) {
    const m = METHODS[e.name];
    let self = null;
    if (e.own) {
      self = yield* this.shapeAt(e.base, e.name);
    } else {
      const v = yield* this.need(e.base),
        args = [];
      for (const a of e.args) args.push(yield* this.need(a));
      this.line = e.line;
      if (e.name === 'size') return v.blk.n;
      if (e.name === 'add') {
        this.add(v, args[0]);
        yield { t: 'set', line: e.line };
        return undefined;
      }
      if (e.name === 'to_number') return v.c.codePointAt(0);
      if (v < 32 || v > 126) bad(`${v} is not a letter.`, e.line, 'The small letters go from 97, which is a, to 122, which is z.');
      return { k: 'letter', c: String.fromCodePoint(v) };
    }
    const d = this.ast.shapes.get(self.sh).methods.get(e.name),
      args = [];
    for (const a of e.args) args.push(yield* this.need(a));
    return yield* this.use(d, args, e.line, new Addr({ blk: self.blk, fr: self.fr, off: self.off, sh: self.sh }));
  }
  *call(e) {
    const n = e.name,
      d = this.ast.defs.get(n),
      h = this.host[n],
      args = [];
    for (const a of e.args) args.push(yield* this.need(a));
    this.line = e.line;
    if (h) {
      const r = h.run(args, this);
      yield { t: 'cmd', name: n, line: e.line };
      return typeof r === 'string' ? this.text(r) : r;
    }
    if (d) return yield* this.use(d, args, e.line);
    switch (n) {
      case 'say': {
        const s = args.map((v) => this.show(v)).join('');
        this.out.push(s);
        this.onSay(s);
        yield { t: 'say', text: s, line: e.line };
        return undefined;
      }
      case 'ask': {
        const s = yield { t: 'ask', text: this.show(args[0]), line: e.line };
        return this.text(String(s ?? '').trim());
      }
      case 'ask_number': {
        const q = this.show(args[0]);
        let s = yield { t: 'ask', text: q, line: e.line },
          i = 0;
        while (!/^\s*-?\d+\s*$/.test(String(s ?? ''))) {
          if (++i > 50) bad('That was never a number.', e.line);
          s = yield { t: 'ask', text: `That is not a whole number. ${q}`, line: e.line };
        }
        return Number(s);
      }
      case 'random': {
        if (args[0] > args[1]) bad('random needs a small number, then a big number.', e.line, 'Like this: random(1, 6)');
        this.seed = (this.seed * 48271) % 2147483647;
        return args[0] + (this.seed % (args[1] - args[0] + 1));
      }
    }
  }
}

// Run to the end with no animation. answers feeds ask().
export function runAll(src, opts = {}, answers = []) {
  const k = new Kelp(src, opts),
    g = k.run();
  let r = g.next();
  while (!r.done) r = g.next(r.value.t === 'ask' ? answers.shift() : undefined);
  return k;
}

// Which ideas a program uses (for "use a loop" goals and for the tests).
export function features(src) {
  const { body, defs, shapes } = parse(src),
    f = new Set();
  const E = (e) => {
    if (!e) return;
    if (e.e === 'bin') {
      f.add(['==', '!=', '<', '>', '<=', '>='].includes(e.op) ? 'compare' : ['and', 'or'].includes(e.op) ? 'logic' : 'math');
      if (e.op === '%') f.add('%');
      E(e.a);
      E(e.b);
    }
    if (e.e === 'neg') E(e.a);
    if (e.e === 'not') {
      f.add('logic');
      E(e.a);
    }
    if (e.e === 'at') {
      f.add('&');
      E(e.target);
    }
    if (e.e === 'follow') {
      f.add('*');
      E(e.a);
    }
    if (e.e === 'make') {
      f.add('shape');
      e.parts.forEach((x) => E(x.value));
    }
    if (e.e === 'field') {
      f.add('shape');
      if (e.base.name === 'self') f.add('self');
      E(e.base);
    }
    if (e.e === 'method') {
      f.add('.' + e.name);
      if (!METHODS[e.name]) f.add('method');
      E(e.base);
      e.args.forEach(E);
    }
    if (e.e === 'index') {
      f.add('[]');
      E(e.base);
      E(e.i);
    }
    if (e.e === 'list') {
      f.add('list');
      e.items.forEach(E);
    }
    if (e.e === 'letter') f.add('letter');
    if (e.e === 'nothing') f.add('nothing');
    if (e.e === 'name') f.add('name');
    if (e.e === 'call') {
      f.add('call:' + e.name);
      if (defs.has(e.name)) f.add('own call');
      e.args.forEach(E);
    }
  };
  const D = (d) => {
      f.add('fn');
      if (d.params.length) f.add('params');
      S(d.body);
    },
    S = (l) =>
      l.forEach((s) => {
        if (s.s === 'shape') {
          f.add('shape');
          for (const d of s.methods.values()) {
            f.add('method');
            D(d);
          }
        }
        if (s.s === 'set') {
          f.add('set');
          E(s.target);
          E(s.value);
        }
        if (s.s === 'do') E(s.call);
        if (s.s === 'if') {
          f.add('if');
          if (s.other) f.add('else');
          if (s.arms.length > 1) f.add('else if');
          s.arms.forEach((a) => {
            E(a.cond);
            S(a.body);
          });
          if (s.other) S(s.other);
        }
        if (s.s === 'for') {
          f.add('for');
          if (s.as) f.add('in');
          if (s.list) f.add('each');
          if (s.real) f.add('&');
          E(s.from);
          E(s.to);
          E(s.list);
          S(s.body);
        }
        if (s.s === 'while') {
          f.add('while');
          E(s.cond);
          S(s.body);
        }
        if (s.s === 'fn') D(s);
        if (s.s === 'return') {
          f.add('return');
          E(s.value);
        }
      });
  S(body);
  return f;
}
export const countLines = (src) => src.split('\n').filter((l) => l.trim() && !l.trim().startsWith('#')).length;
