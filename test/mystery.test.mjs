// Run with: node test/mystery.test.mjs. Checks that every puzzle in every case has exactly one answer.
const { draw } = await import('../js/kit.js');
const { CASES, NAMES } = await import('../mystery/cases.js');
const { KINDS } = await import('../mystery/kinds.js');
const { OBJ } = await import('../mystery/objects.js');
const { WHO } = await import('../js/story.js');
const { CREATURES, itemNames } = await import('../js/creatures.js');
const { FOLK } = await import('../js/rig.js');
let bad = 0,
  runs = 0,
  levels = 0,
  bosses = 0;
const seen = new Set(),
  kinds = {},
  err = (m) => {
    if (seen.has(m)) return;
    seen.add(m);
    bad++;
    console.log('✗', m);
  },
  people = new Set([...CREATURES, ...Object.keys(FOLK)]),
  ids = new Set();
for (const c of CASES)
  for (const b of c.beats) {
    if (b.t === 'say' && !(b.who in WHO) && !(b.who in NAMES)) err(`speaker ${b.who}`);
    (b.cast || (b.t === 'crowd' ? b.who : []) || []).forEach((w) => people.has(w.replace('!', '')) || err(`cast ${w}`));
    if (b.t === 'odd' && !OBJ[b.o]) err(`odd ${b.o}`);
    if (b.t !== 'level') continue;
    if ('at' in b || 'ch' in b) err(`${b.id} uses a name the game needs for itself, so it would break when replayed`);
    levels++;
    if (ids.has(b.id)) err(`two levels called ${b.id}`);
    ids.add(b.id);
    if (b.rounds) bosses++;
    for (const [k, src] of (b.rounds || [b]).entries())
      for (let sd = 0; sd < (src.make ? 120 : 1); sd++) {
        const kind = src.kind || b.kind,
          K = KINDS[kind],
          id = b.id + (b.rounds ? '#' + k : '');
        if (!K) {
          err(`${id} kind ${kind}`);
          continue;
        }
        const d = draw(src, sd * 7919 + 3, K);
        if (!sd) kinds[kind] = (kinds[kind] || 0) + 1;
        runs++;
        if (!d.hints?.length) err(`${id} no hints`);
        if (!d.task) err(`${id} no task`);
        if (!(d.win || b.win)) err(`${id} no win`);
        let a;
        try {
          a = K.solve(d);
        } catch (e) {
          err(`${id} crashed ${e.message}`);
          continue;
        }
        if (a === null || (Array.isArray(a) && a.includes(null))) {
          err(`${id} does not have exactly one answer ${kind === 'grid' ? K.ways(d).length : ''} ${d.tries || ''}`);
          continue;
        }
        (d.says || []).forEach((s) => people.has(s.who) || err(`${id} face ${s.who}`));
        (kind === 'truth' || kind === 'match' ? d.who : kind === 'grid' && d.people !== false ? d.rows : []).forEach(
          (w) => people.has(w) || err(`${id} person ${w}`),
        );
        if (kind === 'search')
          d.things.forEach((t) => {
            if (!OBJ[t.o]) err(`${id} object ${t.o}`);
            if (t.x < 0 || t.x + t.s > 860 || t.y < 0 || t.y + t.s > 430) err(`${id} ${t.o} is off the edge`);
            d.things.forEach((u) => {
              if (
                u !== t &&
                Math.abs(u.x + u.s / 2 - t.x - t.s / 2) < (u.s + t.s) * 0.36 &&
                Math.abs(u.y + u.s / 2 - t.y - t.s / 2) < (u.s + t.s) * 0.36
              )
                err(`${id} ${t.o} overlaps ${u.o}`);
            });
          });
        if (kind === 'lab' && (a.length > 1 !== !!d.many || (d.tries || 6) < a.length + 2)) err(`${id} lab ${a}`);
        if (kind === 'grid')
          d.rules.forEach((_, i) => {
            if (K.ways({ ...d, rules: d.rules.filter((_, j) => j !== i) }).length === 1)
              console.log(`   (${id}: clue ${i + 1} is not needed)`);
          });
        if (kind === 'safe' && !K.fair(d)) err(`${id} safe is not fair (seed ${sd}, ${d.tries.length} tries)`);
      }
  }
console.log('  ', JSON.stringify(kinds));
console.log(
  `${CASES.length} cases, ${levels} mystery puzzles, ${bosses} bosses, ${runs} versions tried`,
  bad ? `${bad} PROBLEMS` : 'all good',
);
process.exit(bad ? 1 : 0);
