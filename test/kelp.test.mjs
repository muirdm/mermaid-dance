// Run with: node test/kelp.test.mjs
import { runAll, Kelp, KelpError, features } from '../code/kelp.js';
let bad = 0,
  n = 0;
const out = (src, want, opts, ans) => {
  n++;
  let got;
  try {
    got = runAll(src, opts, ans).out.join('|');
  } catch (e) {
    got = 'ERR ' + e.message + ' (' + e.line + ')' + (e instanceof KelpError ? '' : e.stack);
  }
  if (got !== want) {
    bad++;
    console.log(`✗ ${JSON.stringify(src)}\n   want ${want}\n   got  ${got}`);
  }
};
const err = (src, part, line, opts) => {
  n++;
  let m = 'no error',
    l;
  try {
    runAll(src, opts);
  } catch (e) {
    m = e instanceof KelpError ? `${e.message} ${e.hint}` : 'CRASH ' + e.stack;
    l = e.line;
  }
  if (!m.includes(part) || (line && l !== line)) {
    bad++;
    console.log(`✗ ${JSON.stringify(src)}\n   want error with "${part}" on line ${line}\n   got  ${m} (${l})`);
  }
};
// everything here must be caught before the program says a word
const early = (src, part, line, opts) => {
  n++;
  const said = [];
  let m = 'no error',
    l;
  try {
    runAll(src, { ...opts, onSay: (s) => said.push(s) });
  } catch (e) {
    m = e instanceof KelpError ? `${e.message} ${e.hint}` : 'CRASH ' + e.stack;
    l = e.line;
  }
  if (!m.includes(part) || (line && l !== line) || said.length) {
    bad++;
    console.log(`✗ ${JSON.stringify(src)}\n   want early error with "${part}" on line ${line}\n   got  ${m} (${l}), said ${said}`);
  }
};
const is = (what, a, b) => {
  n++;
  if (a !== b) {
    bad++;
    console.log(`✗ ${what}: want ${b}, got ${a}`);
  }
};

/* values, sums, choices */
out('say("hello")', 'hello');
out('say("a", 1 + 2, true)', 'a3true');
out('say(2 + 3 * 4, " ", (2 + 3) * 4, " ", 10 - 3 - 2)', '14 20 5');
out('say(17 / 5, " ", 17 % 5, " ", -7 / 2, " ", -7 % 3)', '3 2 -4 2');
out('# hi\n\nx = 3 # three\nx = x + 1\nsay(x)', '4');
out('a = 3\nb = a\na = 10\nsay(b)', '3');
out('if 1 > 2 {\n say("a")\n} else if 2 == 2 {\n say("b")\n} else {\n say("c")\n}', 'b');
out('if 1 > 2 {\n say("a")\n}\nelse {\n say("c")\n}\nsay("d")', 'c|d');
out('if true { say("one line") }', 'one line');
out('say(not true or 1 < 2 and 3 >= 3)', 'true');
out('if false and 1 / 0 == 1 {\n}\nsay("ok")', 'ok');
out('say(“hi”)', 'hi');
out('say(\n 1 + 2\n)', '3');
out('x = "a" == "b"\nsay(x)', 'false');
/* loops */
out('for i in 0..3 {\n say(i)\n}', '0|1|2');
out('for i in 2..5 {\n say(i)\n}', '2|3|4');
out('for 0..2 {\n for 0..2 {\n say("x")\n }\n}', 'x|x|x|x');
out('n = 3\nfor i in 1..n + 1 {\n say(i)\n}', '1|2|3');
out('for i in 5..2 {\n say(i)\n}\nsay("none")', 'none');
out('n = 3\nwhile n > 0 {\n say(n)\n n = n - 1\n}', '3|2|1');
out('for p in ["crab", "eel"] {\n say(p)\n}', 'crab|eel');
out('for c in "abc" {\n say(c)\n}', 'a|b|c');
out('l = [1, 2, 3]\nfor x in l {\n x = 9\n}\nsay(l)', '[1, 2, 3]');
out('l = [1, 2, 3]\nfor &x in l {\n *x = *x * 2\n}\nsay(l)', '[2, 4, 6]');
out('l = [1, 2]\nfor x in l {\n l.add(x)\n}\nsay(l)', '[1, 2, 1, 2]');
out('l = []\nfor x in l {\n say(x)\n}\nl.add(3)\nsay(l)', '[3]');
/* spells */
out('fn add(a: number, b: number) -> number {\n return a + b\n}\nsay(add(2, add(3, 4)))', '9');
out('say(f(5))\nfn f(n: number) -> number {\n if n <= 1 {\n return 1\n }\n return n * f(n - 1)\n}', '120');
out('fn f() -> number {\n for i in 0..5 {\n if i == 3 {\n return i\n }\n }\n return 9\n}\nsay(f())', '3');
out('fn f(n: number) {\n if n > 3 {\n return\n }\n say(n)\n}\nf(9)\nf(2)', '2');
out('x = 5\nfn f(x: number) {\n x = 99\n}\nf(x)\nsay(x)', '5');
/* addresses */
out('a = 1\nb = 2\nfn swap(p: &number, q: &number) {\n t = *p\n *p = *q\n *q = t\n}\nswap(&a, &b)\nsay(a, " ", b)', '2 1');
out('gold = 5\np = &gold\nsay(p, " ", *p)\n*p = 7\nsay(gold)', '&100 5|7');
out('l = [3, 1, 4]\nsay(l, " ", l[0], " ", l.size(), " ", &l[0], " ", &l[2], " ", &l)', '[3, 1, 4] 3 3 &501 &503 &100');
out('g = 3\np = &g\nsay(*p * 2, " ", *p * *p, " ", p == &g)', '6 9 true');
out('x = nothing\nif x == nothing {\n say("none")\n}', 'none');
out('x = nothing\ng = 1\nx = &g\nsay(*x)', '1');
/* lists that grow */
out('l = []\nsay(l.size())\nl.add(4)\nl.add(5)\nsay(l, l.size())', '0|[4, 5]2');
out('l = [1]\nm = l\nfor i in 0..20 {\n l.add(i)\n}\nsay(m.size(), " ", m[20])', '21 19');
out('a = [1, 2]\nb = [7]\np = &a[1]\nfor 0..9 {\n a.add(0)\n}\n*p = 50\nsay(a[1], b[0])', '507');
out('l = [[1, 2], [3]]\nl[1].add(4)\nsay(l, l[0][1])', '[[1, 2], [3, 4]]2');
out('w = ""\nfor c in "kelp" {\n w.add((c.to_number() + 1).to_letter())\n}\nsay(w, " ", w == "lfmq", w.size())', 'lfmq true4');
out("w = []\nw.add('h')\nw.add('i')\nsay(w)\nsay(w == \"hi\")", 'hi|true');
out('t = ["a"]\nt.add("b")\nt[0] = "c"\nsay(t)', '["c", "b"]');
out('w = "kelp"\nsay(w[0], w.size(), w == "kelp", w[1] == \'e\')', 'k4truetrue');
out("say('a'.to_number(), 98.to_letter(), ('d'.to_number() - 3).to_letter())", '97ba');
out('n = ask_number("how many?")\nsay(n + 1)\nm = ask("name?")\nsay("hi ", m)', '6|hi Bo', {}, ['lots', '5', 'Bo']);
out('say(random(3, 3))', '3');
/* shapes are values */
const S = 'shape Lunch {\n owner: text\n snacks: number\n}\n',
  NODE = 'shape Node {\n v: number\n next: &Node\n}\n';
out(
  S + 'a = Lunch{owner: "Bo", snacks: 2}\nb = a\nb.snacks = 9\nsay(a.snacks, b.snacks)\nsay(a)\nsay(a == b)',
  '29|Lunch{owner: "Bo", snacks: 2}|false',
);
out(S + 'a = Lunch{snacks: 2, owner: "Bo"}\nsay(&a.snacks, " ", &a)', '&101 &100');
out(
  S +
    'fn more(l: &Lunch) {\n l.snacks = l.snacks + 1\n}\nfn try_it(l: Lunch) {\n l.snacks = 50\n}\na = Lunch{owner: "Bo", snacks: 2}\nmore(&a)\ntry_it(a)\nsay(a.snacks)\np = &a.snacks\n*p = 9\nsay(a.snacks)',
  '3|9',
);
out(
  S +
    'l = [Lunch{owner: "A", snacks: 1}, Lunch{owner: "B", snacks: 2}]\nfor x in l {\n x.snacks = 100\n}\nfor &x in l {\n x.snacks = x.snacks + 1\n}\nl[0].owner = "Z"\nl.add(Lunch{\n owner: "C",\n snacks: 7\n})\nsay(l[0].owner, l[1].snacks, l[2].snacks, l.size(), &l[1])',
  'Z373&503',
);
out(
  'shape In {\n a: number\n b: number\n}\nshape Out {\n x: number\n i: In\n y: number\n}\no = Out{x: 1, i: In{a: 2, b: 3}, y: 4}\no.i.b = 30\nq = o.i\nq.a = 0\nsay(o, q.b)\nfn mk() -> Out {\n return Out{x: 0, i: In{a: 5, b: 6}, y: 0}\n}\nsay(mk().i.b)',
  'Out{x: 1, i: In{a: 2, b: 30}, y: 4}30|6',
);
out(
  NODE +
    'c = &Node{v: 2, next: nothing}\na = &Node{v: 1, next: c}\nsum = 0\nx = a\nwhile x != nothing {\n sum = sum + x.v\n x = x.next\n}\nsay(sum, a.next.v, a.next == c, c)',
  '32true&500',
);
out(NODE + 'a = Node{v: 1, next: nothing}\nb = Node{v: 2, next: &a}\nb.next.v = 5\nsay(a.v)', '5');
/* spells inside shapes */
out(
  'shape Lamp {\n light: number\n\n fn up(by: number) {\n self.light = self.light + by\n }\n\n fn twice() -> number {\n self.up(1)\n return self.light * 2\n }\n}\na = Lamp{light: 1}\na.up(4)\nb = &Lamp{light: 10}\nb.up(1)\nl = [a]\nl[0].up(100)\nsay(a.light, " ", b.light, " ", l[0].twice(), " ", l[0].light)',
  '5 11 212 106',
);
/* things come and go by themselves */
const reef = (src, want, opts) => {
  const k = runAll(src, opts);
  is(JSON.stringify(src), k.blocks.length, want);
};
reef('l = [1, 2]\nl = [3]', 1);
reef('l = [1]\nm = l\nl = [2]', 2);
reef('say([1, 2, 3].size())', 0);
reef('fn f() -> [number] {\n x = [1]\n y = [2]\n return x\n}\nz = f()\nf()', 1);
reef('l = [[1], [2]]\nl[0] = [3]\nl = []', 1);
reef(NODE + 'a = &Node{v: 1, next: &Node{v: 2, next: nothing}}\na = nothing', 0);
reef('fn f(l: [number]) -> number {\n return l.size()\n}\nx = f([1, 2]) + f([3])', 0);
reef('fn g() {\n t = [9, 9]\n}\nfn f(l: [number]) -> number {\n g()\n return l[0]\n}\nsay(f([5]))', 0);
reef('p = &[1, 2, 3][1]\nsay(*p)'.replace('&[1, 2, 3][1]', 'nothing\nl = [1, 2, 3]\np = &l[1]\nl = [0]'), 2);
reef('for w in ["a", "b"] {\n for 0..3 {\n x = [1]\n }\n}', 1);
out('for 0..500 {\n l = [1, 2, 3]\n}\nsay("fine")', 'fine');
is('counts', runAll('a = [1]\nb = a\nc = [a, a]').blocks[0].count, 4);
err(NODE + 'a = &Node{v: 1, next: nothing}\na.next = a', 'One Node can never leave the reef');
err(NODE + 'a = &Node{v: 1, next: nothing}\nb = &Node{v: 2, next: a}\na.next = b\nsay("bye")', 'Two Nodes can never leave the reef');
out(NODE + 'a = &Node{v: 1, next: nothing}\nb = &Node{v: 2, next: a}\na.next = b\nb.next = nothing\nsay("ok")', 'ok');
out(NODE + 'a = Node{v: 1, next: nothing}\na.next = &a\nsay(a.next.next.v)', '1');
err(NODE + 'for 0..200 {\n a = &Node{v: 1, next: nothing}\n b = &Node{v: 2, next: a}\n a.next = b\n}', 'reef is full', 6);
/* mistakes with words and marks */
err('say("hi)', 'never ends', 1);
err('sya("hi")', 'Did you mean say', 1);
err('say "hi"', 'say needs round brackets', 1);
err('print("x")', 'Kelp says say', 1);
err('x = 1\nif x = 1 {\n}', 'two: ==', 2);
err('say(1)\n}', 'one } too many', 2);
err('while true {\n x = 1\n}', 'round and round');
err('x += 1', 'Write it out in full', 1);
err('say(1', 'missing its )', 1);
err('say(1))', 'one ) too many', 1);
err('grab', 'just sitting there', 1);
err('3 + 4', 'throws it away', 1);
err('x == 3', 'nobody is listening', 1);
err('say(gold)', 'Nothing is called gold', 1);
err('gold = 1\nsay(Gold)', 'Did you mean gold', 2);
err('if true {\nsay(1)', 'The { on line 1 never closes', 1);
err('fn f() {\n  if true {\n    say(1)\n}\nf()', 'The { on line 2 never closes', 2);
err('for 0..3 {\n  for 0..2 {\n    say(1)\n  }\n', 'The { on line 1 never closes', 1);
err('if true\n say(1)\n}', 'if needs a { at the end of its line', 1);
err('if true:\n say(1)', 'needs a { here, not a :', 1);
err('x = 1\nwhile x > 3\n}', 'while needs a {', 2);
err('for i in 0..3\n}', 'for needs a {', 1);
err('else {\n}', 'no if', 1);
err('if true {\n say(1)\nelse {\n say(2)\n}', 'a } before this else', 3);
err('for 3 {\n}', 'for 0..3 {', 1);
err('for i in 3 {\n}', 'for i in 0..3 {', 1);
err('l = [1]\nfor l {\n}', 'for thing in l {', 2);
err('for {\n}', 'How many times', 1);
err('for i in 1..=5 {\n}', 'just two dots', 1);
err('for i in 0... {', 'just two dots', 1);
err('x = 0..3', 'only works after for', 1);
err('let x = 5', "doesn't need let", 1);
err('x := 5', 'Just use =', 1);
err('struct Foo {\n}', 'Kelp says shape', 1);
err('if true && true {\n}', 'the word and', 1);
err('x = 5;', "doesn't need the ;", 1);
err('// hi', 'start with #', 1);
err('elif x {', 'else if');
err('x = 1.5', 'whole numbers');
err('x = 1.\n', 'dot', 1);
err("say('ab')", 'just one letter');
err('x =', 'Nothing comes after', 1);
err('say(1 2)', 'comma between');
err('fn if() {\n}', "can't be a name");
err('return 1', 'inside a fn');
err('break', 'just sitting');
err('fn f(a: number) {\n}\nf()', 'f(a: number)', 3);
err('fn f(a number) {\n}', 'Put a : between a and its type', 1);
err('fn f(a) {\n}', 'a needs a type', 1);
err('fn f() number {\n}', 'f() -> number {', 1);
err('fn f(a: number)\n}', 'fn needs a {', 1);
err('shape Lunch {\n owner text\n}', 'owner: text', 2);
err('shape Lunch\n}', 'shape needs a {', 1);
err('shape lunch {\n a: number\n}', 'big letter', 1);
err('shape Lunch {\n a\n}', 'a needs a type', 2);
err('shape Lunch {\n a: number', 'never closes', 1);
/* mistakes while it runs */
err('l = [1, 2, 3]\nsay(l[3])', 'numbered 0 to 2', 2);
err('say(1 / 0)', 'zero friends');
err('fn f(n: number) -> number {\n return f(n)\n}\nx = f(1)', 'stack is full');
err('fn f() -> &number {\n x = 1\n return &x\n}\np = f()\nsay(*p)', 'Nobody owns spot', 6);
err('w = "hi"\nw[0] = \'b\'', 'carved in stone', 2);
err('w = "hi"\nw.add(\'b\')', 'carved in stone', 2);
err('x = nothing\nsay(*x)', 'nothing', 2);
err(NODE + 'a = Node{v: 1, next: nothing}\nsay(a.next.v)', 'nothing, so it has no v', 6);
err('say(5.to_letter())', 'not a letter', 1);
err('l = [1]\nfor 0..1000 {\n l.add(1)\n}', 'reef is full', 3);
/* types */
err('gold = 1\nfn f() {\n say(gold)\n}\nf()', 'only sees its own names', 3);
early('say("go")\ngold = 5\ngold = "lots"', "gold holds numbers, so it can't hold text", 3);
early('say("go")\nn = 5 + "3"', "don't need quotes", 2);
early('n = 5\nn = "3"', 'Take the quotes off', 2);
early('say("a" + "b")', 'commas');
early('if 5 {\n}', 'yes or no question');
early('x = say(1)', "doesn't give anything back");
early(
  'fn d(n: number) {\n return n * 2\n}',
  "first line doesn't say so. Put an arrow and the type after the brackets, like this: fn d(...) -> number {",
  2,
);
early('fn d(n: number) -> text {\n return n\n}', 'promises to give back text, but this is a number', 2);
early('fn d(n: number) -> number {\n if n > 1 {\n return 1\n }\n}', 'can finish without', 1);
early('fn d(n: number) -> number {\n return n\n}\nsay(d("x"))', 'd wants a number for n, but this is text', 4);
early('fn s(a: &number) {\n}\ng = 1\ns(g)', 'in front: &g', 4);
early('fn s(a: number) {\n}\ng = 1\np = &g\ns(p)', '*p', 5);
early('l = [1, "a"]', 'same type', 1);
early('l = [1, 2]\nl[0] = "a"', "holds numbers, so it can't hold text", 2);
early('l = []\nl.add(1)\nl.add("a")', "l holds numbers, so you can't add text", 3);
early('say(1 == "a")', 'can never be the same', 1);
early('x = 1\nif x == nothing {\n}', 'A number is never nothing', 2);
early('x = nothing\nx = 5', "can't hold a number", 2);
early('fn f(n: int) {\n}', 'Kelp says number, not int', 1);
early('fn f(n: nubmer) {\n}', 'Did you mean number', 1);
early('fn f(n: number) -> number {\n return n\n}\nf = 2', 'name of a spell', 4);
early('number x = 5', 'works out the type of x by itself', 1);
early('x: number = 5', 'works out the type of x by itself', 1);
early('for i in "a".."b" {\n}', 'A range goes from one number', 1);
early('n = ask("?")\nsay(n + 1)', "can't add text", 2);
early('fn f() {\n say(1)\n}\nx = f()', "doesn't give anything back", 4);
early('say("a" == \'a\')', 'single quotes');
early('x = 1\nsay(x[0])', 'looks inside a list', 2);
early('x = 1\nsay(*x)', 'follows an address', 2);
early('g = 1\np = &g\nsay(p + 1)', 'follow it with a star: *p', 3);
early('g = 1\np = &g\nsay(p[0])', 'one address, not a list', 3);
early('g = 1\np = &g\np = 5', '*p = ...', 3);
early('g = 1\np = &g\ng = p', '*p', 3);
early('p = &5', 'so it needs a name');
early(S + 'a = Lunch{owner: "Bo", snacks: 2}\nsay(a.snack)', 'Did you mean snacks', 6);
early(S + 'a = Lunch{owner: 2, snacks: 2}', 'owner should be text, but this is a number', 5);
early(S + 'a = Lunch{owner: "Bo"}', 'This Lunch has no snacks', 5);
early(S + 'a = Lunch("Bo", 2)', 'Lunch{owner: ..., snacks: ...}', 5);
early(S + 'a = Lunch{"Bo", 2}', 'Say the name of each part', 5);
early(S + 'a = Lunch{owner: "Bo", snacks: 2}\nsay(a[0])', 'use a dot', 6);
early(S + 'a = Lunch{owner: "Bo", snacks: 2}\na.snacks = "x"', "can't hold text", 6);
early(S + 'a = Lunch{owner: "Bo", snacks: 2}\nif a == nothing {\n}', 'A Lunch is never nothing', 6);
early(NODE + 'a = Node{v: 1}', "If there isn't one, write next: nothing", 5);
early('shape Node {\n v: number\n next: Node\n}', 'next: &Node', 3);
early(NODE + 'a = Node{v: 1, next: nothing}\nb = Node{v: 1, next: a}', 'put & in front: &a', 6);
early('a = Lunhc{x: 1}\n' + S, 'Did you mean Lunch', 1);
early('shape P {\n t: truth\n}\np = P{}', 'Is it true or false', 4);
early('l = [1]\nsay(l.length)', '.size()', 2);
early('l = [1]\nsay(size(l))', 'l.size()', 2);
early('l = [1]\nl.push(3)', 'Kelp says add', 2);
early('l = [1]\nl.jump()', "can't ask a list of numbers to jump", 2);
early('say("a".to_number())', 'one letter', 1);
early('w = "hi"\nw[0] = 3', "can't hold a number", 2);
early('w = "hi"\nw.add("b")', 'one letter at a time', 2);
early('shape L {\n v: number\n fn up() {\n v = v + 1\n }\n}', 'self.v', 4);
early('shape L {\n v: number\n fn up() {\n self.v = 1\n }\n}\na = L{v: 1}\nup(a)', 'goes after a dot', 8);
early('self.x = 1', 'inside a shape', 1);
early(S + 'fn f(l: &Lunch) {\n}\na = Lunch{owner: "B", snacks: 1}\na.f()', 'f(&a)', 8);
out(
  'while true {\n x = 2\n if x == 2 {\n say(later(x))\n p = 1 / (x - 2)\n }\n}\nfn later(n: number) -> truth {\n return n > 1\n}',
  "ERR You can't share things between zero friends. (5)",
);
is('features', [...features('for i in 0..2 {\n l = [1]\n l.add(2)\n}')].sort().join(), '.add,for,in,list,name,set');
console.log(`${n} checks,`, bad ? `${bad} PROBLEMS` : 'all good');
process.exit(bad ? 1 : 0);
