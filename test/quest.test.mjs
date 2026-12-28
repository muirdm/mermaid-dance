// Run with: node test/quest.test.mjs
import { QUEST, LEVELS, CUP, CAST } from '../code/quest.js';
import { solve, casesOf, locked } from '../code/worlds.js';
import { features, runAll, parse, BUILTINS } from '../code/kelp.js';
import { WHO } from '../js/story.js';
import { CREATURES, itemNames } from '../js/creatures.js';
import { FOLK } from '../js/rig.js';
import { SCENES } from '../js/scenes.js';
let bad = 0;
const err = (m) => {
  bad++;
  console.log('✗', m);
};
const people = new Set([...CREATURES, ...Object.keys(FOLK), ...itemNames]),
  talkers = new Set([...Object.keys(WHO), ...Object.keys(CAST)]);
// The chapter in which each idea is first allowed.
const FROM = {
  set: 2,
  name: 2,
  '%': 2,
  for: 3,
  in: 3,
  each: 7,
  if: 4,
  else: 4,
  'else if': 4,
  compare: 4,
  logic: 4,
  while: 5,
  fn: 6,
  params: 6,
  return: 6,
  'own call': 6,
  '&': 7,
  '*': 7,
  '[]': 7,
  list: 7,
  letter: 7,
  nothing: 8,
  shape: 8,
  method: 8,
  self: 8,
  '.size': 7,
  '.add': 7,
  '.to_number': 7,
  '.to_letter': 7,
};
const ids = new Set(),
  base = (w) => w.replace('!', '');
for (const [ci, c] of QUEST.entries())
  for (const [i, b] of c.beats.entries()) {
    const at = `${c.id}#${i}`;
    if (b.t === 'say' && !talkers.has(b.who)) err(`${at} speaker ${b.who}`);
    if (b.t === 'pick')
      b.opts.forEach((o) =>
        o.re.forEach(([w]) => {
          if (!talkers.has(w)) err(`${at} reply by ${w}`);
        }),
      );
    if (b.cast)
      b.cast.forEach((w) => {
        if (!people.has(base(w))) err(`${at} cast ${w}`);
      });
    if (b.t === 'scene' && !SCENES[b.bg]) err(`${at} scene ${b.bg}`);
    if (b.t === 'gift' && !itemNames.includes(b.id)) err(`${at} item ${b.id}`);
    if (b.t !== 'level') continue;
    if (ids.has(b.id)) err(`dup ${b.id}`);
    ids.add(b.id);
    if (b.npc && !people.has(base(b.npc))) err(`${b.id} npc ${b.npc}`);
    if (b.foe && !people.has(b.foe)) err(`${b.id} foe`);
    if (!b.hints?.length) err(`${b.id} has no hints`);
    for (const m of [b.map, ...(b.cases || []).map((k) => k.map)].filter(Boolean)) {
      if (new Set(m.map((r) => r.length)).size !== 1) err(`${b.id} map rows differ`);
      if (!/[MN]/.test(m.join(''))) err(`${b.id} no start`);
    }
    const gate = (src, what) => {
      for (const f of features(src)) if (FROM[f] > ci) err(`${b.id} ${what} uses ${f} before chapter ${FROM[f]}`);
    };
    if (b.teach?.code) {
      try {
        parse(b.teach.code);
        gate(b.teach.code, 'teach');
      } catch (e) {
        err(`${b.id} teach: ${e.message}`);
      }
    }
    if (b.teach?.code && !/look|read\(|right|down|up\(|grab|hungry|age <|# bag|hop\(|flap|paint|ping|think/.test(b.teach.code)) {
      try {
        const o = runAll(b.teach.code).out;
        [...b.teach.code.matchAll(/# says (.*)/g)].forEach((m) => {
          if (!o.includes(m[1].trim()) && !o.join(', ').includes(m[1].trim())) err(`${b.id} teach promises "${m[1]}" but says ${o}`);
        });
      } catch (e) {
        err(`${b.id} teach run: ${e.message}`);
      }
    }
    if (b.given) gate(b.given, 'locked lines');
    if (b.givens || casesOf(b)[0].givens) {
      const tops = casesOf(b).map((k) => locked({ ...b, ...k }));
      if (!b.givenBy) err(`${b.id} does not say where its variables come from`);
      if (new Set(tops.map((t) => t.split('\n').length)).size > 1) err(`${b.id} locked lines change in number`);
      tops.forEach((t) => {
        gate(t, 'locked lines');
        t.split('\n').forEach((l) => l.length > 44 && err(`${b.id} locked line is too long: ${l}`));
      });
    }
    if (b.predict) {
      gate(b.start, 'code');
      try {
        const o = runAll(b.start).out;
        if (!o.length) err(`${b.id} says nothing`);
        console.log('   predict', b.id, '->', o.join(' / '));
      } catch (e) {
        err(`${b.id} ${e.message}`);
      }
      continue;
    }
    gate(b.solution, 'solution');
    const r = solve(b, b.solution);
    if (r) err(`${b.id} solution fails: ${r.msg} ${r.hint || ''} (case ${r.case}, line ${r.line})`);
    let s;
    try {
      s = solve(b, b.start);
    } catch (e) {
      s = e;
    }
    if (!s) err(`${b.id} is already solved by its starting code`);
  }
for (const b of CUP) {
  const r = solve(b, b.solution);
  if (r) err(`${b.id} solution fails: ${r.msg} ${r.hint}`);
  if (!solve(b, b.start)) err(`${b.id} beaten by the starting code`);
}
const swims = LEVELS.filter((l) => l.map || l.cases?.[0].map);
for (const l of swims) {
  const typed = l.solution.split('\n').filter((x) => /^(right|left|up|down)\(/.test(x.trim())).length;
  if (typed > 5) err(`${l.id} makes her type ${typed} swims`);
}
const kinds = {
  swim: swims.length,
  dance: LEVELS.filter((l) => l.routine || l.partner).length,
  paint: LEVELS.filter((l) => l.picture).length,
  sonar: LEVELS.filter((l) => l.deep).length,
  race: LEVELS.filter((l) => l.race).length,
};
console.log('  ', JSON.stringify(kinds));
console.log(
  `${QUEST.length} chapters, ${LEVELS.length} puzzles, ${LEVELS.filter((l) => l.boss).length} bosses`,
  bad ? `${bad} PROBLEMS` : 'all good',
);
process.exit(bad ? 1 : 0);
