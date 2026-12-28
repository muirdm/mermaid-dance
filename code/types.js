// Kelp's type checker. It reads the whole program before anything runs.
// Types are written on spells (fn) and shapes. Everything else is worked out from the first value a name gets.
import { KelpError, ALIASES, BUILTINS, METHODS, close } from './kelp.js';
const bad = (msg, line, hint = '') => {
  throw new KelpError(msg, line, hint);
};

const N = { k: 'number' },
  T = { k: 'text' },
  L = { k: 'letter' },
  B = { k: 'truth' };
const list = (of) => ({ k: 'list', of }),
  at = (of) => ({ k: 'addr', of });
const unknown = (maybe = false) => ({ k: 'var', ref: null, maybe }); // maybe: it has held nothing, so it must be an address
const deref = (t) => {
  while (t && t.k === 'var' && t.ref) t = t.ref;
  return t;
};
const get = (t) => {
  t = deref(t);
  return t && t.k === 'list' && deref(t.of).k === 'letter' ? T : t;
}; // a list of letters is text

export function same(a, b) {
  a = get(a);
  b = get(b);
  if (a === b) return true;
  if (a.k === 'var') {
    if (b.k === 'var') {
      b.maybe ||= a.maybe;
      a.ref = b;
      return true;
    }
    if (a.maybe && b.k !== 'addr') return false;
    a.ref = b;
    return true;
  }
  if (b.k === 'var') return same(b, a);
  if (a.k === 'text' && b.k === 'list') return same(b.of, L);
  if (a.k === 'list' && b.k === 'text') return same(a.of, L);
  if (a.k !== b.k) return false;
  if (a.k === 'shape') return a.name === b.name;
  if (a.k === 'list' || a.k === 'addr') return same(a.of, b.of);
  return true;
}
// How she would write it: number, [number], &number, Lantern
export const written = (t) => {
  t = get(t);
  return t.k === 'var'
    ? '?'
    : t.k === 'list'
      ? `[${written(t.of)}]`
      : t.k === 'addr'
        ? '&' + written(t.of)
        : t.k === 'shape'
          ? t.name
          : t.k;
};
const plural = (t) => {
  t = get(t);
  return t.k === 'number'
    ? 'numbers'
    : t.k === 'text'
      ? 'text'
      : t.k === 'letter'
        ? 'letters'
        : t.k === 'truth'
          ? 'true or false'
          : t.k === 'list'
            ? 'lists'
            : t.k === 'addr'
              ? 'addresses'
              : t.k === 'shape'
                ? t.name + ' shapes'
                : 'things';
};
export const called = (t) => {
  t = get(t);
  return t.k === 'number'
    ? 'a number'
    : t.k === 'text'
      ? 'text'
      : t.k === 'letter'
        ? 'a letter'
        : t.k === 'truth'
          ? 'true or false'
          : t.k === 'list'
            ? get(t.of).k === 'var'
              ? 'an empty list'
              : `a list of ${plural(t.of)}`
            : t.k === 'addr'
              ? `the address of ${called(t.of)}`
              : t.k === 'shape'
                ? `a ${t.name}`
                : t.maybe
                  ? 'nothing'
                  : 'something';
};

const NAMES = { number: N, text: T, letter: L, truth: B };
const OTHER = {
  int: 'number',
  integer: 'number',
  num: 'number',
  float: 'number',
  i32: 'number',
  Number: 'number',
  string: 'text',
  str: 'text',
  String: 'text',
  Text: 'text',
  bool: 'truth',
  boolean: 'truth',
  Boolean: 'truth',
  char: 'letter',
  rune: 'letter',
  Letter: 'letter',
  list: '[number]',
  List: '[number]',
  array: '[number]',
  pointer: '&number',
};
// Things people reach for that Kelp keeps somewhere else.
const COUNTING = ['length', 'len', 'count', 'size'],
  GROWING = ['push', 'append', 'insert', 'put'];
const BOX = ['name', 'index', 'field', 'follow'];

export function checkTypes({ body, defs, shapes }, { host = {} } = {}) {
  const real = (w) => {
    // a written type becomes a real one
    if (w.w === 'list') return list(real(w.of));
    if (w.w === 'addr') return at(real(w.of));
    if (NAMES[w.name]) return NAMES[w.name];
    if (shapes.has(w.name)) return { k: 'shape', name: w.name };
    if (OTHER[w.name]) bad(`Kelp says ${OTHER[w.name]}, not ${w.name}.`, w.line);
    const near = [...Object.keys(NAMES), ...shapes.keys()].find((k) => close(k, w.name) <= 2);
    bad(
      `Kelp doesn't know the type ${w.name}.`,
      w.line,
      near ? `Did you mean ${near}?` : 'The types are number, text, letter and truth. A list is [number], and an address is &number.',
    );
  };
  const sig = (d) => ({ d, params: d.params.map((p) => ({ name: p.name, t: real(p.type) })), gives: d.gives ? real(d.gives) : null });
  const fields = new Map(),
    sigs = new Map(),
    methods = new Map();
  for (const s of shapes.values())
    fields.set(
      s.name,
      s.fields.map((f) => ({ name: f.name, t: real(f.type) })),
    );
  // A shape can't have a whole one of itself inside: it would never stop getting bigger.
  const inside = (name, want, seen = new Set()) => {
    if (seen.has(name)) return false;
    seen.add(name);
    return fields.get(name).some((f) => f.t.k === 'shape' && (f.t.name === want || inside(f.t.name, want, seen)));
  };
  for (const s of shapes.values()) {
    if (inside(s.name, s.name)) {
      const f = s.fields.find((x) => x.type.w === 'name' && shapes.has(x.type.name));
      bad(
        `A ${s.name} can't have a whole ${f.type.name} inside it.`,
        f.line,
        `There would be no end to it! Hold its address instead: ${f.name}: &${f.type.name}`,
      );
    }
    methods.set(s.name, new Map([...s.methods.values()].map((d) => [d.name, sig(d)])));
  }
  for (const d of defs.values()) sigs.set(d.name, sig(d));

  function scope(stmts, start, fn) {
    const vars = new Map(start),
      later = new Set(),
      loops = new Set();
    (function find(l) {
      for (const s of l) {
        if (s.s === 'set' && s.target.e === 'name') later.add(s.target.name);
        if (s.as) later.add(s.as);
        if (s.s === 'if') {
          s.arms.forEach((a) => find(a.body));
          if (s.other) find(s.other);
        } else if (s.body && s.s !== 'fn') find(s.body);
      }
    })(stmts);
    const isSpell = (n) => defs.has(n) || host[n] || BUILTINS[n] || shapes.has(n);

    const need = (e) => {
      const t = ev(e);
      if (t === null)
        bad(
          `${e.name} doesn't give anything back.`,
          e.line,
          defs.has(e.name) || e.own
            ? 'To hand back an answer, use return, and put an arrow and its type after the brackets in its fn.'
            : 'So there is nothing to put here.',
        );
      return t;
    };
    const want = (e, t, msg, hint = '') => {
      const g = need(e);
      if (!same(t, g)) bad(msg(called(g)), e.line, hint);
      return g;
    };
    const num = (e, o) => {
      const g = need(e);
      if (!same(N, g)) {
        if (e.e === 'text' && /^\d+$/.test(e.v))
          bad(`"${e.v}" is text, because of the quotes.`, e.line, "Numbers don't need quotes. Take them off.");
        const k = get(g).k;
        if (k === 'text' && o === '+')
          bad("Kelp can't add text together.", e.line, 'To say things side by side, use commas: say("Hi ", name)');
        if (k === 'letter') bad(`${o} works on numbers, but this is a letter.`, e.line, 'Turn it into a number first, with .to_number()');
        if (k === 'addr')
          bad(
            `${o} works on numbers, but this is an address.`,
            e.line,
            `To use the value it points at, follow it with a star${e.e === 'name' ? `: *${e.name}` : ''}`,
          );
        bad(`${o} works on numbers, but this is ${called(g)}.`, e.line, k === 'text' ? "Numbers don't need quotes around them." : '');
      }
      return N;
    };
    const truth = (e, who) =>
      want(e, B, (g) => `${who} needs a yes or no question, but this is ${g}.`, 'Try comparing it with something, like: gold > 3');

    function name(n, line) {
      if (vars.has(n)) return vars.get(n);
      if (fn?.d.owner && fields.get(fn.d.owner).some((f) => f.name === n)) bad(`Nothing is called ${n}.`, line, `Did you mean self.${n}?`);
      if (later.has(n)) {
        const v = unknown();
        vars.set(n, v);
        return v;
      }
      if (n === 'self') bad('self only works in a spell that lives inside a shape.', line);
      if (isSpell(n))
        bad(
          shapes.has(n) ? `${n} is a shape, so it needs curly brackets.` : `${n} is a spell, so it needs round brackets.`,
          line,
          shapes.has(n) ? `Like this: ${n}{${fields.get(n)[0].name}: ...}` : `Like this: ${n}()`,
        );
      if (fn && mainNames.has(n))
        bad(`${fn.name} can't see ${n}.`, line, 'A spell only sees its own names. Pass it in through the brackets.');
      if (ALIASES[n]) bad(`Kelp says ${ALIASES[n]}, not ${n}.`, line);
      const near = [...vars.keys()].find((k) => close(k, n) <= 1);
      bad(
        `Nothing is called ${n}.`,
        line,
        near ? `Did you mean ${near}?` : `Give it a value first, or if it's text, wrap it in quotes: "${n}"`,
      );
    }
    // A dot works on a shape, or on the address of one.
    const shapeOf = (t) => {
      t = get(t);
      if (t.k === 'addr') t = get(t.of);
      return t.k === 'shape' ? t : null;
    };
    function field(e) {
      const b = get(need(e.base));
      if (b.k === 'var') {
        if (b.maybe) bad(`This is nothing, so it has no ${e.name}.`, e.line);
        return unknown();
      }
      const s = shapeOf(b);
      if (COUNTING.includes(e.name) && (b.k === 'list' || b.k === 'text'))
        bad(
          e.name === 'size' ? 'size needs round brackets.' : `Kelp says size, not ${e.name}.`,
          e.line,
          `Like this: ${e.base.name || 'it'}.size()`,
        );
      if (!s) bad(`Only shapes have named parts, but this is ${called(b)}.`, e.line);
      const fs = fields.get(s.name),
        f = fs.find((x) => x.name === e.name);
      if (f) return f.t;
      if (methods.get(s.name).has(e.name))
        bad(`${e.name} is a spell, so it needs round brackets.`, e.line, `Like this: ${e.base.name || 'it'}.${e.name}()`);
      const near = fs.find((x) => close(x.name, e.name) <= 2);
      bad(
        `A ${s.name} has no part called ${e.name}.`,
        e.line,
        near ? `Did you mean ${near.name}?` : `It has: ${fs.map((x) => x.name).join(', ')}`,
      );
    }
    function index(e) {
      const b = get(need(e.base));
      want(e.i, N, (g) => `The number in [ ] has to be a number, but this is ${g}.`);
      if (b.k === 'list') return b.of;
      if (b.k === 'text') return L;
      if (b.k === 'var' && !b.maybe) {
        const of = unknown();
        b.ref = list(of);
        return of;
      }
      if (b.k === 'addr')
        bad(
          'This is one address, not a list.',
          e.line,
          `To go where it points, use a star${e.base.e === 'name' ? `: *${e.base.name}` : ''}`,
        );
      if (b.k === 'shape')
        bad(
          `A ${b.name} has named parts, so use a dot.`,
          e.line,
          `Like this: ${e.base.e === 'name' ? e.base.name : 'it'}.${fields.get(b.name)[0].name}`,
        );
      bad(`[ ] looks inside a list, but this is ${called(b)}.`, e.line);
    }
    function follow(e) {
      const b = get(need(e.a));
      if (b.k === 'addr') return b.of;
      if (b.k === 'var') {
        const of = unknown();
        if (b.maybe && e.a.e === 'nothing') bad('nothing is not the address of anything.', e.line);
        b.ref = at(of);
        return of;
      }
      bad(
        `* follows an address, but this is ${called(b)}.`,
        e.line,
        e.a.e === 'name' ? `${e.a.name} is right here already. Just write ${e.a.name}` : '',
      );
    }
    function args(e, params, noun = e.name) {
      if (e.args.length !== params.length)
        bad(
          `${noun} needs ${params.length} ${params.length === 1 ? 'thing' : 'things'} in its brackets, but got ${e.args.length}.`,
          e.line,
          params.length ? `It wants: ${noun}(${params.map((p) => `${p.name}: ${written(p.t)}`).join(', ')})` : `Like this: ${noun}()`,
        );
      params.forEach((p, i) =>
        want(
          e.args[i],
          p.t,
          (g) => `${noun} wants ${called(p.t)} for ${p.name}, but this is ${g}.`,
          get(p.t).k === 'addr' && BOX.includes(e.args[i].e)
            ? `To pass its address, put & in front${e.args[i].e === 'name' ? `: &${e.args[i].name}` : ''}`
            : e.args[i].e === 'name' && get(vars.get(e.args[i].name) || N).k === 'addr'
              ? `To pass the value it points at, put a star in front: *${e.args[i].name}`
              : '',
        ),
      );
    }
    function make(e) {
      const fs = fields.get(e.name);
      if (!fs) {
        const near = [...shapes.keys()].find((k) => close(k, e.name) <= 2);
        bad(`There is no shape called ${e.name}.`, e.line, near ? `Did you mean ${near}?` : `Say what goes in it first: shape ${e.name} {`);
      }
      for (const x of e.parts) {
        const f = fs.find((y) => y.name === x.name);
        if (!f) {
          const near = fs.find((y) => close(y.name, x.name) <= 2);
          bad(
            `A ${e.name} has no part called ${x.name}.`,
            x.line,
            near ? `Did you mean ${near.name}?` : `It has: ${fs.map((y) => y.name).join(', ')}`,
          );
        }
        want(
          x.value,
          f.t,
          (g) => `${x.name} should be ${called(f.t)}, but this is ${g}.`,
          get(f.t).k === 'addr' && BOX.includes(x.value.e)
            ? `To hold its address, put & in front${x.value.e === 'name' ? `: &${x.value.name}` : ''}`
            : '',
        );
      }
      const miss = fs.find((f) => !e.parts.some((x) => x.name === f.name));
      if (miss) {
        const k = get(miss.t).k;
        bad(
          `This ${e.name} has no ${miss.name}.`,
          e.line,
          k === 'truth'
            ? 'Is it true or false?'
            : k === 'addr'
              ? `If there isn't one, write ${miss.name}: nothing`
              : `Every part needs something in it. ${miss.name} is ${called(miss.t)}.`,
        );
      }
      return { k: 'shape', name: e.name };
    }
    function method(e) {
      const t = need(e.base),
        b = get(t),
        n = e.name,
        s = shapeOf(b),
        own = s && methods.get(s.name).get(n),
        who = e.base.e === 'name' ? e.base.name : 'it';
      if (own) {
        if (b.k === 'shape' && !BOX.includes(e.base.e))
          bad(`${n} needs a ${s.name} that has a name.`, e.line, 'Give it a name first, then call it.');
        e.own = true;
        args(e, own.params);
        return own.gives;
      }
      const none = (k) => {
          if (e.args.length !== k)
            bad(
              `${n} needs ${k ? 'one thing' : 'nothing'} in its brackets, but got ${e.args.length}.`,
              e.line,
              k ? `Like this: ${who}.add(5)` : `Like this: ${who}.${n}()`,
            );
        },
        row = b.k === 'list' || b.k === 'text' || (b.k === 'var' && !b.maybe);
      if (row && n === 'size') {
        none(0);
        if (b.k === 'var') b.ref = list(unknown());
        return N;
      }
      if (row && n === 'add') {
        none(1);
        if (b.k === 'var') b.ref = list(unknown());
        const of = b.k === 'text' ? L : get(t).k === 'text' ? L : get(t).of;
        want(
          e.args[0],
          of,
          (g) => `${e.base.e === 'name' ? who : 'This list'} holds ${plural(of)}, so you can't add ${g}.`,
          get(of).k === 'letter' ? 'Add one letter at a time, in single quotes.' : '',
        );
        return null;
      }
      if (b.k === 'letter' && n === 'to_number') {
        none(0);
        return N;
      }
      if (b.k === 'number' && n === 'to_letter') {
        none(0);
        return L;
      }
      if (n === 'to_number' && b.k === 'text')
        bad('to_number works on one letter, but this is text.', e.line, "One letter goes in single quotes, like 'a'");
      if (METHODS[n])
        bad(
          `${n} works on ${METHODS[n] === 'list' ? 'lists and text' : `a ${METHODS[n]}`}, but this is ${called(b)}.`,
          e.line,
          b.k === 'addr' ? 'Follow the address first, with a star.' : '',
        );
      if (row && COUNTING.includes(n)) bad(`Kelp says size, not ${n}.`, e.line, `Like this: ${who}.size()`);
      if (row && GROWING.includes(n)) bad(`Kelp says add, not ${n}.`, e.line, `Like this: ${who}.add(5)`);
      if (s) {
        const near = [...methods.get(s.name).keys()].find((k) => close(k, n) <= 2);
        bad(
          `A ${s.name} doesn't know how to ${n}.`,
          e.line,
          near
            ? `Did you mean ${near}?`
            : defs.has(n)
              ? `${n} is not inside the shape, so write ${n}(${b.k === 'shape' ? '&' : ''}${who})`
              : `Teach it, with a fn inside shape ${s.name}.`,
        );
      }
      bad(
        `You can't ask ${called(b)} to ${n}.`,
        e.line,
        row ? 'A list knows how to size() and add().' : defs.has(n) ? `Like this: ${n}(${who})` : '',
      );
    }
    function call(e) {
      const n = e.name,
        d = sigs.get(n);
      if (d) {
        args(e, d.params);
        return d.gives;
      }
      if (shapes.has(n))
        bad(
          `To make a ${n}, use curly brackets, and name each part.`,
          e.line,
          `Like this: ${n}{${fields
            .get(n)
            .map((f) => `${f.name}: ...`)
            .join(', ')}}`,
        );
      const h = host[n];
      if (h) {
        const ps = (h.takes || []).map((t, i) => ({ name: h.names?.[i] || ['the first thing', 'the second thing'][i], t: NAMES[t] }));
        if (e.args.length !== ps.length)
          bad(
            `${n} needs ${ps.length} ${ps.length === 1 ? 'thing' : 'things'} in its brackets, but got ${e.args.length}.`,
            e.line,
            ps.length ? '' : `Like this: ${n}()`,
          );
        ps.forEach((p, i) =>
          want(
            e.args[i],
            p.t,
            (g) => `${n} needs ${called(p.t)}, but this is ${g}.`,
            p.t === N ? `Like this: ${n}(2)` : `Like this: ${n}("right")`,
          ),
        );
        return h.gives ? NAMES[h.gives] : null;
      }
      if (!BUILTINS[n]) {
        const who = e.args[0]?.e === 'name' ? e.args[0].name : 'list';
        if (COUNTING.includes(n)) bad('size goes after a dot.', e.line, `Like this: ${who}.size()`);
        if (n === 'add' || GROWING.includes(n)) bad('add goes after a dot.', e.line, `Like this: ${who}.add(5)`);
        if (n === 'to_number' || n === 'to_letter')
          bad(`${n} goes after a dot.`, e.line, n === 'to_number' ? "Like this: 'a'.to_number()" : 'Like this: 97.to_letter()');
        if (ALIASES[n]) bad(`Kelp says ${ALIASES[n]}, not ${n}.`, e.line);
        for (const [s, m] of methods)
          if (m.has(n)) bad(`${n} lives inside ${s}, so it goes after a dot.`, e.line, `Like this: ${who}.${n}()`);
        const near = [...defs.keys(), ...Object.keys(host), ...Object.keys(BUILTINS)].find((k) => close(k, n) <= (n.length > 3 ? 2 : 1));
        bad(`Nobody here knows how to ${n}.`, e.line, near ? `Did you mean ${near}?` : 'Check the spelling, or teach it with fn.');
      }
      const [lo, hi] = BUILTINS[n];
      if (e.args.length < lo || e.args.length > hi)
        bad(
          `${n} needs ${lo === hi ? lo : `at least ${lo}`} ${lo === 1 ? 'thing' : 'things'} in its brackets, but got ${e.args.length}.`,
          e.line,
          n === 'random' ? 'Like this: random(1, 6)' : '',
        );
      if (n === 'say') {
        e.args.forEach(need);
        return null;
      }
      if (n === 'random') {
        e.args.forEach((a) => want(a, N, (g) => `random works on numbers, but this is ${g}.`));
        return N;
      }
      want(e.args[0], T, (g) => `${n} needs a question in quotes, but this is ${g}.`);
      return n === 'ask' ? T : N;
    }
    function ev(e) {
      switch (e.e) {
        case 'num':
          return N;
        case 'bool':
          return B;
        case 'nothing':
          return unknown(true);
        case 'letter':
          return L;
        case 'text':
          return T;
        case 'name':
          return name(e.name, e.line);
        case 'index':
          return index(e);
        case 'field':
          return field(e);
        case 'follow':
          return follow(e);
        case 'make':
          return make(e);
        case 'method':
          return method(e);
        case 'call':
          return call(e);
        case 'at': {
          if (e.target.e === 'field' && shapeOf(ev(e.target.base)) && !lives(e.target.base))
            bad('Only something with a name has an address.', e.line, 'Give it a name first.');
          return at(ev(e.target));
        }
        case 'list': {
          const of = unknown();
          for (const x of e.items) {
            const g = need(x);
            if (!same(of, g))
              bad(
                `Everything in a list has to be the same type. This one has ${called(of)} and also ${called(g)}.`,
                x.line,
                'To keep different things together, make a shape.',
              );
          }
          return list(of);
        }
        case 'neg':
          return num(e.a, '-');
        case 'not':
          truth(e.a, 'not');
          return B;
        case 'bin': {
          const o = e.op;
          if (o === 'and' || o === 'or') {
            truth(e.a, o);
            truth(e.b, o);
            return B;
          }
          if (o === '==' || o === '!=') {
            const a = need(e.a),
              b = need(e.b);
            if (!same(a, b)) {
              const ks = [get(a).k, get(b).k];
              if (ks.includes('letter') && ks.includes('text'))
                bad('One of these is a letter and the other is text.', e.line, "A single letter goes in single quotes, like 'a'");
              if (e.a.e === 'nothing' || e.b.e === 'nothing')
                bad(
                  `${called(e.a.e === 'nothing' ? b : a).replace(/^./, (c) => c.toUpperCase())} is never nothing.`,
                  e.line,
                  'Only an address can be nothing.',
                );
              bad(
                `These can never be the same. One is ${called(a)} and the other is ${called(b)}.`,
                e.line,
                ks.includes('addr') ? 'To look at what an address points to, put a star in front.' : '',
              );
            }
            return B;
          }
          num(e.a, o);
          num(e.b, o);
          return ['+', '-', '*', '/', '%'].includes(o) ? N : B;
        }
      }
    }
    // Is this somewhere you could point at, and not just an answer passing through?
    function lives(e) {
      if (e.e === 'name' || e.e === 'index' || e.e === 'follow') return true;
      if (get(ev(e)).k === 'addr') return true;
      return e.e === 'field' && lives(e.base);
    }
    function run(l) {
      for (const s of l) stmt(s);
    }
    function stmt(s) {
      switch (s.s) {
        case 'fn':
        case 'shape':
          return;
        case 'set': {
          if (s.target.e === 'name') {
            const n = s.target.name;
            if (n === 'self') bad("self can't be changed.", s.line, 'Change one of its parts, like self.light = 5');
            if (isSpell(n))
              bad(
                `${n} is the name of a ${shapes.has(n) ? 'shape' : 'spell'}, so it can't be used for a value too.`,
                s.line,
                'Pick another name for the value.',
              );
            const t = need(s.value);
            if (!vars.has(n)) {
              vars.set(n, t);
              return;
            }
            const was = vars.get(n),
              points = get(was).k === 'addr' && !same(was, t) && same(get(was).of, t);
            if (points)
              bad(
                `${n} holds an address, so it can't hold ${called(t)}.`,
                s.line,
                `To change what it points at, put a star in front: *${n} = ...`,
              );
            if (!same(was, t))
              bad(
                `${n} holds ${plural(was)}, so it can't hold ${called(t)}.`,
                s.line,
                s.value.e === 'text' && /^\d+$/.test(s.value.v)
                  ? 'Take the quotes off, and it will be a number.'
                  : get(t).k === 'addr' && same(get(t).of, was) && s.value.e === 'name'
                    ? `To get the value it points at, put a star in front: *${s.value.name}`
                    : 'A name keeps the type it started with. Use a new name for this.',
              );
            return;
          }
          if (s.target.e === 'field' && !lives(s.target.base))
            bad('There is nothing here to change.', s.line, 'Give the shape a name first.');
          const t = s.target.e === 'field' ? field(s.target) : s.target.e === 'follow' ? follow(s.target) : index(s.target),
            v = need(s.value);
          if (!same(t, v))
            bad(
              `This holds ${plural(t)}, so it can't hold ${called(v)}.`,
              s.line,
              get(t).k === 'addr' && BOX.includes(s.value.e) ? 'To hold its address, put & in front.' : '',
            );
          return;
        }
        case 'do':
          ev(s.call);
          return;
        case 'if':
          s.arms.forEach((a) => {
            truth(a.cond, 'if');
            run(a.body);
          });
          if (s.other) run(s.other);
          return;
        case 'for': {
          let t = N;
          if (s.list) {
            const g = need(s.list),
              l = get(g);
            if (l.k === 'number')
              bad(
                'for needs a range or a list, but this is a number.',
                s.line,
                `Like this: for ${s.as || 'i'} in 0..${s.list.e === 'num' ? s.list.v : s.list.name || 'n'} {`,
              );
            if (l.k === 'var' && !l.maybe) l.ref = list(unknown());
            else if (l.k !== 'list' && l.k !== 'text')
              bad(
                `for goes through a list, but this is ${called(l)}.`,
                s.line,
                l.k === 'addr' ? 'A list is an address already, so just use its name.' : '',
              );
            const x = deref(g);
            t = l.k === 'text' ? L : x.of;
            if (s.real) t = at(t);
          } else for (const x of [s.from, s.to]) want(x, N, (g) => `A range goes from one number to another, but this is ${g}.`);
          if (s.as) {
            if (isSpell(s.as)) bad(`${s.as} is the name of a spell, so it can't be used for a value too.`, s.line, 'Pick another name.');
            if (!vars.has(s.as) || loops.has(s.as)) {
              vars.set(s.as, t);
              loops.add(s.as);
            } else if (!same(vars.get(s.as), t))
              bad(`${s.as} holds ${plural(vars.get(s.as))} already.`, s.line, 'Pick another name after for.');
          }
          run(s.body);
          return;
        }
        case 'while':
          truth(s.cond, 'while');
          run(s.body);
          return;
        case 'return': {
          if (!s.value) {
            if (fn.gives) bad(`${fn.d.name} promises to give back ${called(fn.gives)}, but this return is empty.`, s.line);
            return;
          }
          const g = need(s.value);
          if (!fn.gives)
            bad(
              `${fn.d.name} hands back ${called(g)}, but its first line doesn't say so.`,
              s.line,
              `Put an arrow and the type after the brackets, like this: fn ${fn.d.name}(${fn.d.params.length ? '...' : ''}) -> ${written(g).includes('?') ? 'number' : written(g)} {`,
            );
          if (!same(fn.gives, g))
            bad(
              `${fn.d.name} promises to give back ${called(fn.gives)}, but this is ${called(g)}.`,
              s.line,
              get(g).k === 'addr' && same(get(g).of, fn.gives) ? 'Follow the address with a star to get the value.' : '',
            );
        }
      }
    }
    run(stmts);
    return vars;
  }
  const always = (l) =>
    l.some(
      (s) =>
        s.s === 'return' ||
        (s.s === 'if' && s.other && s.arms.every((a) => always(a.body)) && always(s.other)) ||
        (s.s === 'while' && s.cond.e === 'bool' && s.cond.v),
    );
  const mainNames = new Set();
  (function f(l) {
    for (const s of l) {
      if (s.s === 'set' && s.target.e === 'name') mainNames.add(s.target.name);
      if (s.as) mainNames.add(s.as);
      if (s.s === 'if') {
        s.arms.forEach((a) => f(a.body));
        if (s.other) f(s.other);
      } else if (s.body && s.s !== 'fn') f(s.body);
    }
  })(body);
  // Report whichever problem comes first in the program.
  const jobs = [() => scope(body, [], null)],
    spell = (g) =>
      jobs.push(() => {
        const d = g.d;
        scope(d.body, [...(d.owner ? [['self', at({ k: 'shape', name: d.owner })]] : []), ...g.params.map((p) => [p.name, p.t])], {
          name: d.name,
          d,
          gives: g.gives,
        });
        if (g.gives && !always(d.body))
          bad(
            `${d.name} promises to give back ${called(g.gives)}, but it can finish without doing it.`,
            d.line,
            'Make sure it always gets to a return.',
          );
      });
  for (const g of sigs.values()) spell(g);
  for (const m of methods.values()) for (const g of m.values()) spell(g);
  let first = null;
  for (const j of jobs) {
    try {
      j();
    } catch (e) {
      if (!(e instanceof KelpError)) throw e;
      if (!first || e.line < first.line) first = e;
    }
  }
  if (first) throw first;
}
