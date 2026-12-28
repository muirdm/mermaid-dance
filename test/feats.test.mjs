// Things to wear that are earned outside the adventure.
import { readFileSync } from 'node:fs';
let bad = 0,
  n = 0;
const say = (ok, what) => {
  n++;
  if (!ok) {
    bad++;
    console.log('BAD ', what);
  }
};
const disk = {};
globalThis.localStorage = {
  getItem: (k) => disk[k] ?? null,
  setItem: (k, v) => {
    disk[k] = String(v);
  },
};
const waits = [];
globalThis.setTimeout = (f) => {
  waits.push(f);
  return 1;
};
const { THINGS, found, progress, slotOf } = await import('../js/wardrobe.js'),
  src = readFileSync('js/feats.js', 'utf8')
    .replace(/import \* as audio.*\n|import \{ save \}.*\n|import \{ playerLook \}.*\n/g, '')
    .replace("'./wardrobe.js'", JSON.stringify(new URL('../js/wardrobe.js', import.meta.url).href)),
  { count1 } = await import('data:text/javascript,' + encodeURIComponent(src)),
  own = () => JSON.parse(disk['mermaid-action/v1'] || '{}');
count1('allout', 0);
say(!disk['mermaid-action/v1'], 'nothing is nothing');
disk['mermaid-action/v1'] = JSON.stringify({ hats: ['bucket'], pearls: { '1-1': [1] }, won: { '1-1': true } });
count1('firstrun', 3);
say(own().own.join() === 'bucket' && own().pearls['1-1'][0] === 1 && own().won['1-1'], 'what she already had is still there');
say(/ 3 /.test(progress('robothead')), 'she can see how far she is');
count1('firstrun', 1);
say(own().feats.firstrun === 3, 'it never goes down');
count1('firstrun', 12);
say(found().includes('robothead'), 'twelve is enough');
count1('firstrun', 13);
say(own().own.filter((k) => k === 'robothead').length === 1, 'only once');
count1('allout', 103);
say(
  ['helmet', 'clockwings', 'robothands', 'bigkey'].every((k) => found().includes(k)),
  'several at the same time',
);
count1('constructor', 1);
say(found().length === 6, 'and nothing that does not exist');
const { cleanLook, playerLook } = await import('../js/rig.js');
say(
  cleanLook({ face: 'shades', hat: 'sharkhood' }).face === 'shades' && playerLook({ face: 'shades' }).face === 'shades',
  'friends see the glasses',
);
say(!playerLook({ face: 'sharkhood' }).face && slotOf('shades') === 'face', 'a hat is not a pair of glasses');
for (const [k, t] of Object.entries(THINGS))
  if (t.feat) say(Number.isInteger(t.feat[1]) && t.feat[1] > 0 && t.where.length < 130, `${k} says what to do, briefly`);
console.log(bad ? `${bad} of ${n} failed` : `feats: all ${n} good`);
process.exit(bad ? 1 : 0);
