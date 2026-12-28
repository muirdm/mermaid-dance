// The little films: every one can be played from beginning to end, with drawings and sounds that exist, and lines short enough to read in time.
import { readFileSync } from 'node:fs';
globalThis.localStorage = { getItem: () => null, setItem() {} };
const { scenes } = await import('../action/film.js'),
  { PICS } = await import('../action/art.js'),
  { CREATURES } = await import('../js/creatures.js');
const sfx = readFileSync('action/sfx.js', 'utf8'),
  src = readFileSync('action/film.js', 'utf8'),
  props = [...src.slice(src.indexOf('const PROP'), src.indexOf('// One frame')).matchAll(/^ {2}(\w+): \[/gm)].map((m) => m[1]);
let bad = 0,
  n = 0;
const say = (ok, what) => {
  n++;
  if (!ok) {
    bad++;
    console.log('BAD ', what);
  }
};
for (const id of ['1-1', '2-1', '3-1', '4-1', '5-1', '6-1', 'end', '7-1', '8-1', '9-1', 'end2']) {
  const S = scenes[id];
  say(S?.length, `a film for ${id}`);
  S.forEach((shot, i) => {
    const heard = new Set(),
      said = {},
      at = new Set(),
      done = new Set();
    let t = 0;
    const num = (...a) => a.every(Number.isFinite),
      f = {
        all: { setAttribute() {} },
        girl: { setMood() {} },
        svg: { style: {} },
        at: (k, x, y, tall, o = {}) => {
          at.add(k);
          const kind = o.kind || k;
          if (!num(x, y, tall, o.r ?? 0, o.sx ?? 1, o.sy ?? 1)) say(false, `${id}/${i} ${k} at ${t}: not a number`);
          if (!(kind === 'her' || CREATURES.includes(kind) || PICS[kind] || props.includes(kind)))
            say(false, `${id}/${i}: no drawing of ${kind}`);
        },
        pool: (y) => num(y) || say(false, 'pool'),
        veil() {},
        draw() {},
        shake() {},
        big: (a, b, text) => {
          if (b > shot.len + 0.5) say(false, `${id}/${i}: ${text} is cut off`);
        },
        once: (a, g) => {
          if (t >= a && !done.has(a)) {
            done.add(a);
            typeof g === 'string' ? heard.add(g) : g();
          }
        },
        say: (a, b, who, text) => {
          said[text] = [a, Math.min(b, shot.len), who];
          if (t >= a && t <= b && !at.has(who)) say(false, `${id}/${i}: ${who} is not there to say "${text}"`);
        },
      };
    for (t = 0; t < shot.len; t += 1 / 30) shot.draw(f, t);
    for (const k of heard) say(new RegExp(`\\b${k}: `).test(sfx), `the sound ${k}`);
    for (const [text, [a, b]] of Object.entries(said)) {
      const w = text.split(' ').length;
      say(b - a >= Math.min(1.1, 0.5 + w * 0.3) && b - a >= 0.6 + w * 0.24, `${id}/${i}: "${text}" stays for ${(b - a).toFixed(1)} s`);
    }
  });
}
console.log(bad ? `film: ${bad} of ${n} failed` : `film: all ${n} good`);
process.exit(bad ? 1 : 0);
