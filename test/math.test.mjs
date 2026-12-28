// Run with: node test/math.test.mjs. Tries every math puzzle with hundreds of different numbers.
const { draw } = await import('../js/kit.js');
const { SHOP, NAMES } = await import('../math/shop.js');
const { KINDS } = await import('../math/kinds.js');
const { WHO } = await import('../js/story.js');
const { CREATURES, itemNames } = await import('../js/creatures.js');
const { FOLK } = await import('../js/rig.js');
const { q, parse, str, eq } = await import('../math/frac.js');
let bad = 0,
  runs = 0;
const seen = new Set(),
  err = (m) => {
    if (seen.has(m)) return;
    seen.add(m);
    bad++;
    console.log('✗', m);
  };
const people = new Set([...CREATURES, ...Object.keys(FOLK)]);
const kinds = {};
let levels = 0,
  bosses = 0;
for (const c of SHOP)
  for (const b of c.beats) {
    if (b.t === 'say' && !(b.who in WHO) && !(b.who in NAMES)) err(`speaker ${b.who}`);
    (b.cast || []).forEach((w) => people.has(w.replace('!', '')) || err(`cast ${w}`));
    if (b.t !== 'level') continue;
    if ('at' in b || 'ch' in b) err(`${b.id} uses a name the game needs for itself, so it would break when replayed`);
    levels++;
    if (b.rounds) bosses++;
    if (b.npc && !people.has(b.npc)) err(`${b.id} npc ${b.npc}`);
    for (const [k, src] of (b.rounds || [b]).entries())
      for (let sd = 0; sd < (src.make ? 300 : 1); sd++) {
        const kind = src.kind || b.kind,
          d = draw(src, sd * 7919 + 3, KINDS[kind]),
          id = b.id + (b.rounds ? '#' + k : ''),
          K = KINDS[kind];
        if (!sd) kinds[kind] = (kinds[kind] || 0) + 1;
        runs++;
        if (!K) {
          err(`${id} kind ${kind}`);
          continue;
        }
        if (!d.hints?.length) err(`${id} no hints`);
        if (!d.task) err(`${id} no task`);
        if (typeof (d.ask ?? b.ask) !== 'string') err(`${id} nothing to say`);
        if (!(d.win || b.win)) err(`${id} no win`);
        let a;
        try {
          a = K.solve(d);
        } catch (e) {
          err(`${id} solve crashed ${e.message}`);
          continue;
        }
        if (a === null || a === undefined || a === -1) {
          err(`${id} seed ${sd} has no answer ${JSON.stringify(d.target)} ${JSON.stringify(d.jugs)}`);
          continue;
        }
        if (kind === 'choose' && d.opts.filter((o) => o.ok).length !== 1) err(`${id} needs one right answer`);
        if (kind === 'choose') d.opts.forEach((o) => o.ok || o.why || err(`${id} wrong answer without a reason`));
        if (kind === 'order') {
          const vals = d.items.map((x) => (typeof x === 'string' ? parse(x) : Array.isArray(x) ? q(x) : q(x)));
          if (new Set(vals.map((v) => v.n / v.d)).size !== vals.length) err(`${id} has two equal items ${JSON.stringify(d.items)}`);
        }
        if (kind === 'scale' && (!Number.isInteger(a) || a < 1 || d.r > 60)) err(`${id} x=${a} r=${d.r}`);
        if (kind === 'machine') a.forEach((v) => (Number.isInteger(v) && v >= 0) || err(`${id} machine ${v}`));
        if (kind === 'line' && !Number.isInteger((d.mark[0] / d.mark[1]) * d.ticks)) err(`${id} mark is not on a tick`);
        if (kind === 'steps') {
          a.forEach((v, i) => {
            if (!v || v.n < 0) err(`${id} a step goes below zero`);
            if (v && i >= d.nums.length && v.d > 100) err(`${id} ugly step ${str(v)}`);
          });
          const g = a[a.length - 1];
          if (!d.money && g.d !== 1 && !d.nums.some((x) => Array.isArray(x.v))) err(`${id} answer ${str(g)}`);
          if (d.money && 100 % g.d) err(`${id} money ${str(g)}`);
          for (let i = 0; i < d.nums.length; i++) if (!d.story.includes(`{${i}}`)) err(`${id} number ${i} not in story`);
          if (a.slice(0, -1).some((v) => eq(v, g)) && d.path.length > 1) err(`${id}: an answer can show up early`);
        }
        if (kind === 'table') a.forEach((v) => eq(parse(str(v)), v) || err(`${id} cannot type ${str(v)}`));
        if (kind === 'ask' && !Number.isInteger(d.answer)) err(`${id} answer ${d.answer}`);
        if (kind === 'coins' && (d.total <= 0 || d.total > 1000)) err(`${id} coins ${d.total}`);
      }
  }
console.log('  ', JSON.stringify(kinds));
console.log(
  `${SHOP.length} chapters, ${levels} math puzzles, ${bosses} bosses, ${runs} sets of numbers tried`,
  bad ? `${bad} PROBLEMS` : 'all good',
);
process.exit(bad ? 1 : 0);
