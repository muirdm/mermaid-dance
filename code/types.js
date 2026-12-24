// Kelp's type checker. It reads the whole program before anything runs.
// Types are written on spells (def) and shapes. Everything else is worked out from the first thing put in a box.
import { KelpError, ALIASES, BUILTINS, close } from './kelp.js';
const bad = (msg, line, hint = '') => { throw new KelpError(msg, line, hint); };

const N = { k: 'number' }, T = { k: 'text' }, L = { k: 'letter' }, B = { k: 'truth' };
const list = (of) => ({ k: 'list', of }), at = (of) => ({ k: 'addr', of });
const unknown = (maybe = false) => ({ k: 'var', ref: null, maybe }); // maybe: it has held nothing, so it must be something that can
const deref = (t) => { while (t && t.k === 'var' && t.ref) t = t.ref; return t; };
const get = (t) => { t = deref(t); return t && t.k === 'list' && deref(t.of).k === 'letter' ? T : t; }; // a list of letters is text
const canBeNothing = (t) => ['addr', 'shape', 'var'].includes(t.k);

export function same(a, b) {
  a = get(a); b = get(b); if (a === b) return true;
  if (a.k === 'var') { if (b.k === 'var') { b.maybe ||= a.maybe; a.ref = b; return true; } if (a.maybe && !canBeNothing(b)) return false; a.ref = b; return true; } if (b.k === 'var') return same(b, a);
  if (a.k === 'text' && b.k === 'list') return same(b.of, L); if (a.k === 'list' && b.k === 'text') return same(a.of, L);
  if (a.k !== b.k) return false; if (a.k === 'shape') return a.name === b.name; if (a.k === 'list' || a.k === 'addr') return same(a.of, b.of); return true;
}
// How she would write it: number, [number], @number, Lantern
export const written = (t) => { t = get(t); return t.k === 'var' ? '?' : t.k === 'list' ? `[${written(t.of)}]` : t.k === 'addr' ? '@' + written(t.of) : t.k === 'shape' ? t.name : t.k; };
const plural = (t) => { t = get(t); return t.k === 'number' ? 'numbers' : t.k === 'text' ? 'text' : t.k === 'letter' ? 'letters' : t.k === 'truth' ? 'true or false' : t.k === 'list' ? 'lists' : t.k === 'addr' ? 'addresses' : t.k === 'shape' ? t.name + ' shapes' : 'things'; };
export const called = (t) => { t = get(t); return t.k === 'number' ? 'a number' : t.k === 'text' ? 'text' : t.k === 'letter' ? 'a letter' : t.k === 'truth' ? 'true or false' : t.k === 'list' ? (get(t.of).k === 'var' ? 'an empty list' : `a list of ${plural(t.of)}`) : t.k === 'addr' ? `the address of ${called(t.of)}` : t.k === 'shape' ? `a ${t.name}` : t.maybe ? 'nothing' : 'something'; };

export const typeOfJS = (v) => (typeof v === 'number' ? N : typeof v === 'string' ? T : typeof v === 'boolean' ? B : Array.isArray(v) ? list(v.length ? typeOfJS(v[0]) : unknown()) : unknown(true));
const NAMES = { number: N, text: T, letter: L, truth: B };
const OTHER = { int: 'number', integer: 'number', num: 'number', float: 'number', Number: 'number', string: 'text', str: 'text', String: 'text', Text: 'text', bool: 'truth', boolean: 'truth', Boolean: 'truth', char: 'letter', Letter: 'letter', list: '[number]', List: '[number]', array: '[number]', pointer: '@number' };

export function checkTypes({ body, defs, shapes }, { host = {}, givens = {} } = {}) {
  const real = (w) => { // a written type becomes a real one
    if (w.w === 'list') return list(real(w.of)); if (w.w === 'addr') return at(real(w.of)); if (NAMES[w.name]) return NAMES[w.name]; if (shapes.has(w.name)) return { k: 'shape', name: w.name };
    if (OTHER[w.name]) bad(`Kelp says ${OTHER[w.name]}, not ${w.name}.`, w.line); const near = [...Object.keys(NAMES), ...shapes.keys()].find((k) => close(k, w.name) <= 2);
    bad(`Kelp doesn't know the type ${w.name}.`, w.line, near ? `Did you mean ${near}?` : 'The types are number, text, letter and truth. A list is [number], and an address is @number.');
  };
  const fields = new Map(), sigs = new Map();
  for (const s of shapes.values()) fields.set(s.name, s.fields.map((f) => ({ name: f.name, t: real(f.type) })));
  for (const d of defs.values()) sigs.set(d.name, { params: d.params.map((p) => ({ name: p.name, t: real(p.type) })), gives: d.gives ? real(d.gives) : null });

  function scope(stmts, start, fn) {
    const vars = new Map(start), later = new Set(); (function find(l) { for (const s of l) { if (s.s === 'set' && s.target.e === 'name') later.add(s.target.name); if (s.as) later.add(s.as); if (s.s === 'if') { s.arms.forEach((a) => find(a.body)); if (s.other) find(s.other); } else if (s.body && s.s !== 'def') find(s.body); } })(stmts);
    const isSpell = (n) => defs.has(n) || host[n] || BUILTINS[n] || shapes.has(n);

    const need = (e) => { const t = ev(e); if (t === null) bad(`${e.name} doesn't give anything back.`, e.line, defs.has(e.name) ? 'To hand back an answer, use return, and say what type it is after the brackets in its def.' : 'So there is nothing to put here.'); return t; };
    const want = (e, t, msg, hint = '') => { const g = need(e); if (!same(t, g)) bad(msg(called(g)), e.line, hint); return g; };
    const num = (e, o) => { const g = need(e); if (!same(N, g)) { if (e.e === 'text' && /^\d+$/.test(e.v)) bad(`"${e.v}" is text, because of the quotes.`, e.line, "Numbers don't need quotes. Take them off."); if (get(g).k === 'text' && o === '+') bad("Kelp can't add text together.", e.line, 'To say things side by side, use commas: say("Hi ", name)'); bad(`${o} works on numbers, but this is ${called(g)}.`, e.line, get(g).k === 'text' ? 'Numbers don\'t need quotes around them.' : ''); } return N; };
    const truth = (e, who) => want(e, B, (g) => `${who} needs a yes or no question, but this is ${g}.`, 'Try comparing it with something, like: gold > 3');

    function name(n, line) {
      if (vars.has(n)) return vars.get(n); if (later.has(n)) { const v = unknown(); vars.set(n, v); return v; }
      if (isSpell(n)) bad(`${n} is ${shapes.has(n) ? 'a shape' : 'a spell'}, so it needs round brackets.`, line, `Like this: ${n}()`); if (fn && mainNames.has(n)) bad(`${fn.name} can't see the box called ${n}.`, line, 'A spell only sees its own boxes. Pass it in through the brackets.');
      if (ALIASES[n]) bad(`Kelp says ${ALIASES[n]}, not ${n}.`, line); const near = [...vars.keys()].find((k) => close(k, n) <= 1); bad(`There is no box called ${n}.`, line, near ? `Did you mean ${near}?` : `Put something in it first, or if it's text, wrap it in quotes: "${n}"`);
    }
    function field(e) {
      const b = get(need(e.base)); if (b.k === 'var') { if (b.maybe) bad('This is nothing, so it has no parts.', e.line); return unknown(); }
      if (b.k !== 'shape') bad(`Only shapes have named parts, but this is ${called(b)}.`, e.line, ['length', 'size', 'len', 'count'].includes(e.name) ? 'To count, use size(...)' : b.k === 'addr' && get(b.of).k === 'shape' ? `Look in the box first: [0].${e.name}` : '');
      const fs = fields.get(b.name), f = fs.find((x) => x.name === e.name); if (!f) { const near = fs.find((x) => close(x.name, e.name) <= 2); bad(`A ${b.name} has no part called ${e.name}.`, e.line, near ? `Did you mean ${near.name}?` : `It has: ${fs.map((x) => x.name).join(', ')}`); } return f.t;
    }
    function index(e) {
      const b = get(need(e.base)); want(e.i, N, (g) => `The number in [ ] has to be a number, but this is ${g}.`); if (b.k === 'list' || b.k === 'addr') return b.of; if (b.k === 'text') return L;
      if (b.k === 'var') { const of = unknown(); if (b.maybe) b.ref = at(of); return of; } if (b.k === 'shape') bad(`A ${b.name} has named parts, so use a dot.`, e.line, `Like this: ${e.base.e === 'name' ? e.base.name : 'it'}.${fields.get(b.name)[0]?.name || 'part'}`);
      bad(`[ ] looks inside boxes, but this is ${called(b)}.`, e.line, 'It works on a list, text, or an address from @');
    }
    function args(e, params, noun) {
      if (e.args.length !== params.length) bad(`${e.name} needs ${params.length} ${params.length === 1 ? 'thing' : 'things'} in its brackets, but got ${e.args.length}.`, e.line, params.length ? `It wants: ${e.name}(${params.map((p) => `${p.name} ${written(p.t)}`).join(', ')})` : `Like this: ${e.name}()`);
      params.forEach((p, i) => want(e.args[i], p.t, (g) => `${e.name} wants ${called(p.t)} for ${p.name}, but this is ${g}.`, get(p.t).k === 'addr' && e.args[i].e === 'name' ? `To pass its address, write @${e.args[i].name}` : ''));
    }
    function call(e) {
      const n = e.name, d = sigs.get(n); if (d) { args(e, d.params); return d.gives; } if (shapes.has(n)) { args(e, fields.get(n)); return { k: 'shape', name: n }; }
      const h = host[n]; if (h) { const ps = (h.takes || []).map((t, i) => ({ name: h.names?.[i] || ['the first thing', 'the second thing'][i], t: NAMES[t] })); if (e.args.length !== ps.length) bad(`${n} needs ${ps.length} ${ps.length === 1 ? 'thing' : 'things'} in its brackets, but got ${e.args.length}.`, e.line, ps.length ? '' : `Like this: ${n}()`); ps.forEach((p, i) => want(e.args[i], p.t, (g) => `${n} needs ${called(p.t)}, but this is ${g}.`, p.t === N ? `Like this: ${n}(2)` : `Like this: ${n}("right")`)); return h.gives ? NAMES[h.gives] : null; }
      if (!BUILTINS[n]) { if (ALIASES[n]) bad(`Kelp says ${ALIASES[n]}, not ${n}.`, e.line); const near = [...defs.keys(), ...shapes.keys(), ...Object.keys(host), ...Object.keys(BUILTINS)].find((k) => close(k, n) <= (n.length > 3 ? 2 : 1)); bad(`Nobody here knows how to ${n}.`, e.line, near ? `Did you mean ${near}?` : 'Check the spelling, or teach it with def.'); }
      const [lo, hi] = BUILTINS[n]; if (e.args.length < lo || e.args.length > hi) bad(`${n} needs ${lo === hi ? lo : `at least ${lo}`} ${lo === 1 ? 'thing' : 'things'} in its brackets, but got ${e.args.length}.`, e.line, n === 'new' ? 'How many boxes, and what to put in them to start with, like: new(5, 0)' : '');
      switch (n) {
        case 'say': e.args.forEach(need); return null; case 'ask': case 'ask_number': want(e.args[0], T, (g) => `${n} needs a question in quotes, but this is ${g}.`); return n === 'ask' ? T : N;
        case 'random': e.args.forEach((a) => want(a, N, (g) => `random works on numbers, but this is ${g}.`)); return N;
        case 'code': want(e.args[0], L, (g) => `code needs one letter, but this is ${g}.`, "Like this: code('a')"); return N; case 'to_letter': want(e.args[0], N, (g) => `to_letter needs a number, but this is ${g}.`, 'Like this: to_letter(97)'); return L;
        case 'size': { const t = get(need(e.args[0])); if (!['list', 'text', 'var'].includes(t.k)) bad(`size works on lists and text, but this is ${called(t)}.`, e.line); return N; }
        case 'new': want(e.args[0], N, (g) => `new needs to know how many boxes to make, but this is ${g}.`, 'Like this: new(5, 0)'); return list(need(e.args[1]));
        case 'free': { const t = get(need(e.args[0])); if (!['list', 'text', 'shape', 'addr', 'var'].includes(t.k)) bad(`free gives back boxes, but this is ${called(t)}.`, e.line); return null; }
      }
    }
    function ev(e) {
      switch (e.e) {
        case 'num': return N; case 'bool': return B; case 'nothing': return unknown(true); case 'letter': return L; case 'text': return T; case 'name': return name(e.name, e.line); case 'index': return index(e); case 'field': return field(e); case 'call': return call(e);
        case 'at': return at(e.target.e === 'name' ? name(e.target.name, e.line) : e.target.e === 'field' ? field(e.target) : index(e.target));
        case 'list': { const of = unknown(); for (const x of e.items) { const g = need(x); if (!same(of, g)) bad(`Everything in a list has to be the same type. This one has ${called(of)} and also ${called(g)}.`, x.line, 'To keep different things together, make a shape.'); } return list(of); }
        case 'neg': return num(e.a, '-'); case 'not': truth(e.a, 'not'); return B;
        case 'bin': {
          const o = e.op; if (o === 'and' || o === 'or') { truth(e.a, o); truth(e.b, o); return B; }
          if (o === '==' || o === '!=') { const a = need(e.a), b = need(e.b); if (!same(a, b)) { const ks = [get(a).k, get(b).k]; if (ks.includes('letter') && ks.includes('text')) bad('One of these is a letter and the other is text.', e.line, "A single letter goes in single quotes, like 'a'"); if (e.a.e === 'nothing' || e.b.e === 'nothing') bad(`${called(e.a.e === 'nothing' ? b : a).replace(/^./, (c) => c.toUpperCase())} is never nothing.`, e.line, 'Only shapes and addresses can be nothing.'); bad(`These can never be the same. One is ${called(a)} and the other is ${called(b)}.`, e.line); } return B; }
          if (o === '+' || o === '-') { const a = get(need(e.a)); if (a.k === 'addr') { num(e.b, o); return a; } num(e.a, o); num(e.b, o); return N; } num(e.a, o); num(e.b, o); return ['*', '/', '%'].includes(o) ? N : B;
        }
      }
    }
    function run(l) { for (const s of l) stmt(s); }
    function stmt(s) {
      switch (s.s) {
        case 'def': case 'shape': return;
        case 'set': {
          if (s.target.e === 'name') {
            const n = s.target.name; if (isSpell(n)) bad(`${n} is the name of a ${shapes.has(n) ? 'shape' : 'spell'}, so it can't be a box too.`, s.line, 'Pick another name for the box.');
            const t = need(s.value); if (!vars.has(n)) { vars.set(n, t); return; } if (!same(vars.get(n), t)) bad(`${n} holds ${plural(vars.get(n))}, so it can't hold ${called(t)}.`, s.line, s.value.e === 'text' && /^\d+$/.test(s.value.v) ? 'Take the quotes off, and it will be a number.' : 'A box keeps the type it started with. Use a new box for this.'); return;
          }
          const t = s.target.e === 'field' ? field(s.target) : index(s.target), v = need(s.value); if (!same(t, v)) bad(`This box holds ${plural(t)}, so it can't hold ${called(v)}.`, s.line); return;
        }
        case 'do': ev(s.call); return;
        case 'if': s.arms.forEach((a) => { truth(a.cond, 'if'); run(a.body); }); if (s.other) run(s.other); return;
        case 'repeat': want(s.count, N, (g) => `repeat needs a number, but this is ${g}.`); if (s.as) { if (!vars.has(s.as)) vars.set(s.as, N); else if (!same(vars.get(s.as), N)) bad(`${s.as} holds ${plural(vars.get(s.as))}, so it can't count.`, s.line, 'Pick another name after as.'); } run(s.body); return;
        case 'while': truth(s.cond, 'while'); run(s.body); return;
        case 'return': {
          if (!s.value) { if (fn.gives) bad(`${fn.d.name} promises to give back ${called(fn.gives)}, but this return is empty.`, s.line); return; }
          const g = need(s.value); if (!fn.gives) bad(`${fn.d.name} hands back ${called(g)}, but its first line doesn't say so.`, s.line, `Put the type after the brackets, like this: def ${fn.d.name}(${fn.d.params.length ? '...' : ''}) ${written(g) === '?' ? 'number' : written(g)}`);
          if (!same(fn.gives, g)) bad(`${fn.d.name} promises to give back ${called(fn.gives)}, but this is ${called(g)}.`, s.line);
        }
      }
    }
    run(stmts); return vars;
  }
  const always = (l) => l.some((s) => s.s === 'return' || (s.s === 'if' && s.other && s.arms.every((a) => always(a.body)) && always(s.other)) || (s.s === 'while' && s.cond.e === 'bool' && s.cond.v));
  const mainNames = new Set(Object.keys(givens)); (function f(l) { for (const s of l) { if (s.s === 'set' && s.target.e === 'name') mainNames.add(s.target.name); if (s.as) mainNames.add(s.as); if (s.s === 'if') { s.arms.forEach((a) => f(a.body)); if (s.other) f(s.other); } else if (s.body && s.s !== 'def') f(s.body); } })(body);
  // Report whichever problem comes first in the program.
  const jobs = [() => scope(body, Object.entries(givens).map(([k, v]) => [k, typeOfJS(v)]), null)];
  for (const d of defs.values()) jobs.push(() => { const g = sigs.get(d.name); scope(d.body, g.params.map((p) => [p.name, p.t]), { name: d.name, d, gives: g.gives }); if (g.gives && !always(d.body)) bad(`${d.name} promises to give back ${called(g.gives)}, but it can finish without doing it.`, d.line, 'Make sure it always gets to a return.'); });
  let first = null; for (const j of jobs) { try { j(); } catch (e) { if (!(e instanceof KelpError)) throw e; if (!first || e.line < first.line) first = e; } } if (first) throw first;
}
