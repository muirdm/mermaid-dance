// Run with: node test/story.test.mjs
import { STORY, WHO, fill } from '../js/story.js';
import { LESSON, LESSONS, allowed, WORDS, buildLesson, bonusRow, pickWords, LINES } from '../js/lessons.js';
import { CREATURES, itemNames } from '../js/creatures.js';
import { FOLK } from '../js/rig.js';
import { SCENES } from '../js/scenes.js';
let bad = 0;
const err = (m) => {
  bad++;
  console.log('✗', m);
};
const learned = new Set();
const people = new Set([...CREATURES, ...Object.keys(FOLK)]);
let typed = 0,
  dances = 0,
  choices = 0;
const ids = new Set();
const check = (txt, where) => {
  for (const ch of fill(txt, 'Pearl'))
    if (!allowed(ch, learned)) {
      err(`${where}: "${txt}" needs "${ch}"`);
      break;
    }
  typed += txt.length;
};
for (const ch of STORY)
  for (const [i, b] of ch.beats.entries()) {
    const at = `${ch.id}#${i}`;
    if (b.t === 'say' && !(b.who in WHO)) err(`${at} unknown speaker ${b.who}`);
    if (b.t === 'choice') {
      choices++;
      if (ids.has(b.id)) err(`${at} dup choice id ${b.id}`);
      ids.add(b.id);
      if (b.opts.length !== 3) err(`${at} wants 3 options`);
      if (new Set(b.opts.map((o) => o.type[0].toLowerCase())).size !== b.opts.length)
        err(`${at} options share a first letter: ${b.opts.map((o) => o.type)}`);
      b.opts.forEach((o) => {
        check(o.type, at);
        if (!o.re.length) err(`${at} no reply`);
        o.re.forEach(([w]) => {
          if (!(w in WHO)) err(`${at} reply by ${w}`);
        });
      });
    }
    if (b.t === 'lesson') {
      const L = LESSON[b.id];
      if (!L) {
        err(`${at} lesson ${b.id}`);
        continue;
      }
      const before = new Set(learned);
      L.keys.forEach((k) => learned.add(k));
      for (let r = 0; r < 40; r++)
        for (const short of [false, true])
          for (const st of buildLesson(L, before, { short, weak: () => 0.3 }))
            for (const t of st.words || [st.text]) for (const x of t) if (!allowed(x, learned)) err(`${at} lesson text ${t} needs ${x}`);
      if (!itemNames.includes(b.icon)) err(`${at} icon ${b.icon}`);
    }
    if (b.t === 'drill') {
      (b.words || pickWords(learned, b.count)).forEach((w) => check(w, at));
      if (b.icon && !itemNames.includes(b.icon)) err(`${at} icon`);
    }
    if (b.t === 'dance') {
      dances++;
      check(b.text, at);
    }
    if (b.t === 'item' && !itemNames.includes(b.id)) err(`${at} item ${b.id}`);
    if (b.t === 'scene' && !SCENES[b.bg]) err(`${at} scene ${b.bg}`);
    if (b.cast)
      b.cast.forEach((w) => {
        if (!people.has(w) && !itemNames.includes(w)) err(`${at} cast ${w}`);
      });
  }
// Every new letter comes up often enough in its own lesson.
{
  const had = new Set();
  for (const l of LESSONS.slice(0, 13)) {
    for (let r = 0; r < 20; r++) {
      const n = {};
      for (const st of buildLesson(l, had, {})) for (const t of st.words || [st.text]) for (const c of t) n[c] = (n[c] || 0) + 1;
      for (const k of l.keys) if (n[k] < 12) err(`${l.id}: only ${n[k]} times ${k}`);
    }
    l.keys.forEach((k) => had.add(k));
    for (let i = 0; i < 6; i++)
      for (const k of l.keys) {
        const b = bonusRow(k, had, i);
        for (const c of (b.words || [b.text]).join('')) if (!had.has(c)) err(`extra ${k} needs ${c}`);
      }
    for (const t of LINES[l.id] || []) for (const c of t.replace(/ /g, '')) if (!had.has(c)) err(`${l.id}: "${t}" needs ${c}`);
  }
}
if (learned.size !== 31) err('not every key taught: ' + learned.size);
const L2 = new Set();
for (const l of LESSONS.slice(0, 13)) {
  l.keys.forEach((k) => L2.add(k));
  console.log(l.id.padEnd(4), WORDS.filter((w) => [...w].every((x) => L2.has(x))).length, 'words');
}
const pan = 'six jazzy dolphins whiz over my big quick turtle friend';
if (new Set(pan.replace(/ /g, '')).size !== 26) err('pangram');
console.log(`${STORY.length} chapters, ${choices} choices, ${dances} dances`, bad ? `${bad} PROBLEMS` : 'all good');
process.exit(bad ? 1 : 0);
