// Runs every test, as many at a time as there are processors. A test that says nothing has failed, too.
// node test/all.mjs         all of them
// node test/all.mjs two reef   only these
import { spawn } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { availableParallelism } from 'node:os';
const want = process.argv.slice(2);
const all = readdirSync('test')
  .filter((f) => f.endsWith('.test.mjs'))
  .map((f) => [f.replace('.test.mjs', '')]);
all.push(['young', 'ko'], ['machine', 'far']);
// the slow ones first, so that nobody has to wait for them at the end
const SLOW = ['machine', 'action', 'share', 'easy', 'inside', 'merpal', 'submarine', 'tradewind', 'two', 'young'],
  rank = ([n]) => (SLOW.includes(n) ? SLOW.indexOf(n) : 99);
const todo = all.filter(([n]) => !want.length || want.includes(n)).sort((a, b) => rank(a) - rank(b)),
  bad = [],
  t0 = Date.now();
for (const n of want) if (!all.some((q) => q[0] === n)) bad.push(n);
const one = () => {
  const t = todo.shift();
  if (!t) return;
  const [n, ...more] = t,
    at = Date.now();
  return new Promise((res) => {
    let out = '';
    const p = spawn('node', [`test/${n}.test.mjs`, ...more]);
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (out += d));
    p.on('close', (code) => {
      const L = out.trim().split('\n'),
        fine = !code && /good/.test(out) && !/^BAD|^PROBLEM|\d+ of \d+ bad/m.test(out),
        name = [n, ...more].join(' ');
      if (!fine) bad.push(name);
      const line = fine
        ? L.filter((l) => /good/.test(l)).at(-1)
        : L.filter((l) => /BAD|PROBLEM|Error|bad/.test(l))
            .slice(0, 8)
            .join('\n    ') || '(it said nothing)';
      console.log(
        `${fine ? 'ok ' : 'NOT'} ${name.padEnd(10)} ${String(Math.round((Date.now() - at) / 1000)).padStart(4)} s  ${line.slice(0, 700)}`,
      );
      res(one());
    });
  });
};
await Promise.all(Array.from({ length: Math.max(1, Math.min(8, availableParallelism())) }, one));
console.log(bad.length ? `NOT GOOD: ${bad.join(', ')}` : `everything is good, after ${Math.round((Date.now() - t0) / 1000)} seconds`);
process.exit(bad.length ? 1 : 0);
