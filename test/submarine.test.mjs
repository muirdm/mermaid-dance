// Run with: node test/submarine.test.mjs. Checks the two-player puzzles, then plays the whole voyage with two pretend players.
const { draw } = await import('../js/kit.js'),
  { KINDS } = await import('../submarine/kinds.js'),
  { VOYAGE, NAMES } = await import('../submarine/voyage.js'),
  { begin, play, beatAt, lineAt, puzzle, roleOf, roundOf, AIR } = await import('../submarine/rules.js');
const ROOMS = { cells: 1 };
{
  const m = await import('../submarine/escape.js');
  for (const k of ['cells', 'galley', 'cabin']) ROOMS[k] = { spots: m[k].spots };
}
const { WHO } = await import('../js/story.js'),
  { CREATURES, itemNames } = await import('../js/creatures.js'),
  { FOLK } = await import('../js/rig.js'),
  { SCENES } = await import('../js/scenes.js');
let bad = 0,
  runs = 0,
  levels = 0,
  bosses = 0,
  rounds = 0;
const seen = new Set(),
  err = (m) => {
    if (seen.has(m)) return;
    seen.add(m);
    bad++;
    console.log('✗', m);
  },
  people = new Set([...CREATURES, ...Object.keys(FOLK)]),
  ids = new Set(),
  uses = {};
// Every kind, at every level: always fair, always solvable, and both players are needed.
for (const [k, K] of Object.entries(KINDS)) {
  if (!K.tell?.a || !K.tell?.b || !(K.hint || (K.hints?.a?.length > 1 && K.hints?.b?.length > 1))) err(`${k} is missing words`);
  for (const lv of [1, 2, 3])
    for (let s = 0; s < 150; s++) {
      const d = draw({ make: (r) => K.make(r, lv) }, s * 7919 + lv, K);
      runs++;
      if (K.fair && !K.fair(d)) {
        err(`${k} level ${lv} is not fair (seed ${s})`);
        continue;
      }
      let st = K.init(d),
        won = false;
      for (let i = 0; i < 150 && !won; i++) {
        const [role, a] = K.plan(d, st),
          r = K.act(d, st, a, role, 1000 + i * 600);
        if (r.bad) {
          err(`${k} level ${lv}: the right move was called wrong: ${r.bad[0]}`);
          break;
        }
        if (!K.tap(d, a).length) err(`${k} tap`);
        st = JSON.parse(JSON.stringify(r.st));
        won = r.won;
      }
      if (!won) err(`${k} level ${lv} cannot be finished (seed ${s})`);
    }
}
// Nonsense, or a move from the wrong seat, must never break anything.
for (const k of [
  'sandwich',
  'pump',
  'tiles',
  'sketch',
  'tubes',
  'knot',
  'nod',
  'spot',
  'ping',
  'taboo',
  'cross',
  'mind',
  'noises',
  'jinx',
  'steer',
]) {
  const K = KINDS[k];
  if (!K) {
    err(`no ${k}`);
    continue;
  }
  const d = draw({ make: (r) => K.make(r, 1) }, 77, K);
  let st = K.init(d);
  for (const a of [
    {},
    { i: -1 },
    { i: 99 },
    { i: 'x' },
    { k: 'x' },
    { k: 99 },
    { v: 1e9 },
    { c: -4 },
    { c: 'z', l: 4 },
    { w: 7 },
    { w: '' },
    { ink: [1] },
    { ink: ['a', 2, 3, 4] },
    { ink: Array(999).fill(5) },
    { m: 7 },
    { tick: 50 },
    { y: 2 },
  ])
    for (const role of ['a', 'b']) {
      let r;
      try {
        r = K.act(d, st, a, role, 9000);
      } catch (e) {
        err(`${k} breaks on ${JSON.stringify(a)}: ${e.message}`);
      }
      if (r && !r.st) err(`${k} loses its place on ${JSON.stringify(a)}`);
      if (r?.won) err(`${k} is won by nonsense: ${JSON.stringify(a)}`);
      if (/undefined|NaN/.test(JSON.stringify(r || '')) || (r?.st && /null/.test(JSON.stringify(r.st)) && k !== 'pump'))
        err(`${k} says undefined on ${JSON.stringify(a)}`);
    }
}
// The jail break: poke everything at random, for ages. Nothing may ever break, or get lost, or leave them stuck. Then finish from wherever they are.
for (const k of ['panel', 'cells', 'galley', 'cabin'])
  for (let s = 0; s < 60; s++) {
    const K = KINDS[k],
      d = draw({ make: (r) => K.make(r, 1 + (s % 2)) }, s * 131 + 7, K);
    let st = K.init(d),
      won = false,
      x = s + 1;
    const rnd = (n) => ((x = (x * 48271) % 2147483647), x % n);
    for (let i = 0; i < 260 && !won; i++) {
      const r = rnd(2) ? 'a' : 'b';
      let act;
      if (k === 'panel') act = { i: rnd(3) };
      else {
        const sp = ROOMS[k].spots(d, st, r),
          bag = st.bag[r];
        act =
          bag.length > 1 && !rnd(6)
            ? { m: [bag[rnd(bag.length)], bag[rnd(bag.length)]] }
            : { s: sp[rnd(sp.length)][0], i: bag.length && rnd(2) ? bag[rnd(bag.length)] : null };
        const o = K.try1(d, st, r, act);
        if (o && !(typeof o.say === 'string' && o.say.length > 5) && !o.won) err(`${k}: ${JSON.stringify(act)} says nothing`);
        if (/undefined|null|NaN/.test(o?.say || '') || /undefined|NaN/.test(sp.map((q) => q.join()).join()))
          err(`${k}: a hole in the words or the pictures after ${JSON.stringify(act)}`);
      }
      const o = K.act(d, st, act, r);
      if (o) {
        st = JSON.parse(JSON.stringify(o.st));
        won = o.won;
      }
      const h = K.hint(d, st, r);
      if (!(h.length > 1) || h.some((q) => !q)) err(`${k} hint`);
    }
    for (let i = 0; i < 90 && !won; i++) {
      const [r, a] = K.plan(d, st),
        o = K.act(d, st, a, r);
      if (!o) {
        err(`${k}: stuck after poking about, at ${JSON.stringify(a)}`);
        break;
      }
      st = o.st;
      won = o.won;
      if (i === 89) err(`${k}: never finishes after poking about`);
    }
    runs++;
  }
for (const c of VOYAGE)
  for (const b of c.beats) {
    if (b.t === 'say' && !['one', 'two', ...Object.keys(WHO), ...Object.keys(NAMES)].includes(b.who)) err(`speaker ${b.who}`);
    (b.cast || (b.t === 'crowd' ? b.who : [])).forEach((w) => people.has(w) || err(`cast ${w}`));
    if (b.t === 'scene' && !SCENES[b.bg]) err(`scene ${b.bg}`);
    if (b.t === 'gift' && !itemNames.includes(b.id)) err(`gift ${b.id}`);
    if (b.t === 'dance' && (b.a + b.b).toLowerCase() !== b.answer) err(`dance ${b.answer}`);
    if (b.t !== 'level') continue;
    levels++;
    if (b.rounds) bosses++;
    if (ids.has(b.id)) err(`two levels called ${b.id}`);
    ids.add(b.id);
    for (const r of b.rounds || [b]) {
      rounds++;
      const k = r.kind || b.kind;
      uses[k] = (uses[k] || 0) + 1;
      if (!KINDS[k]) err(`${b.id} kind ${k}`);
      if (!(r.win || b.win)) err(`${b.id} has no ending`);
      const p = r.npc || b.npc;
      if (p && !people.has(p)) err(`${b.id} npc ${p}`);
    }
  }
// The whole voyage, twice: once perfectly, and once with plenty of mistakes.
for (const clumsy of [false, true]) {
  let S = begin(),
    n = 0,
    floods = 0;
  while (!S.done && n++ < 4000) {
    let act,
      seat = n % 2;
    const b = beatAt(S);
    if (S.card || lineAt(S) || b.t === 'gift') {
      act = { t: 'next' };
      if (S.ready?.[seat]) seat = 1 - seat;
    } else if (b.t === 'pick') act = { t: 'pick', k: n % b.opts.length };
    else if (b.t === 'dance') act = { t: 'word', w: b.answer.toUpperCase() };
    else if (S.lvl.won) act = { t: 'next' };
    else {
      const { d, K } = puzzle(S),
        [role, a] = K.plan(d, S.lvl.st);
      seat = roleOf(S, 0) === role ? 0 : 1;
      if (roleOf(S, 0) === roleOf(S, 1)) err('both players got the same half');
      act = { t: 'move', a };
      if (clumsy && S.lvl.miss < 5 && (roundOf(S).kind || b.kind) === 'pipes') act.a = { i: (a.i + 1) % d.p.length };
    }
    const X = play(S, { ...act, key: S.key }, seat, 5000 + n * 600);
    if (!X) {
      err(`stuck at chapter ${S.ch + 1}, beat ${S.i} (${b?.t} ${b?.id || ''}) doing ${JSON.stringify(act)}`);
      break;
    }
    if (X.lvl && S.lvl && X.lvl.seed !== S.lvl.seed && X.lvl.round === S.lvl.round && X.i === S.i) floods++;
    if (X.lvl && (X.lvl.air < 1 || X.lvl.air > AIR)) err('air');
    if (JSON.stringify(X).length > 12000) err('too much to send');
    S = JSON.parse(JSON.stringify(X));
  }
  if (!S.done) err('the voyage never ends');
  if (clumsy && !floods) err('mistakes never flood the ship');
}
{
  const S = begin();
  if (play(S, { t: 'next', key: S.key - 1 }, 0)) err('an old click still counts');
}
for (const k in uses)
  if (uses[k] > 1) err(`${k} comes up ${uses[k]} times. Once they know how to talk about something, it is no fun a second time`);
for (const k in KINDS) if (!uses[k]) err(`${k} is never used`);
console.log('  ', JSON.stringify(uses)); // Three and four players: both halves are always there, everybody gets the other half sooner or later, and nothing goes on until all of them are ready.
{
  const { crewOf, matesOf, withTeam, voiceOf } = await import('../submarine/rules.js'),
    { SPLIT, mayDo } = await import('../submarine/share.js');
  for (const k in SPLIT) if (!KINDS[k]) err(`${k} is not a puzzle`);
  for (const n of [2, 3, 4]) {
    const team = Array.from({ length: n }, (_, i) => i),
      had = team.map(() => new Set()),
      pairs = new Set(),
      talk = new Set();
    for (const [ch, c] of VOYAGE.entries())
      c.beats.forEach((b, i) => {
        if (b.t !== 'level') return;
        const S = begin(ch, i, team),
          R = team.map((p) => roleOf(S, p));
        if (!R.includes('a') || !R.includes('b')) err(`${n} players: a half is missing in ${b.id}`);
        R.forEach((r, p) => had[p].add(r));
        team.forEach((p) => pairs.add(matesOf(S, p).join()));
        talk.add(voiceOf(S, 'one')).add(voiceOf(S, 'two'));
      });
    if (had.some((h) => h.size < 2)) err(`${n} players: somebody is always in the same room`);
    if (talk.size !== n) err(`${n} players: somebody never says anything`);
    if (n > 2 && pairs.size < 5) err(`${n} players: always the same room mates`);
    let S = begin(0, 0, team);
    while (S.i < 20 && !beatAt(S)?.opts && !S.lvl) {
      const key = S.key;
      for (const p of team) {
        const X = play(S, { t: 'next', key }, p);
        if (!X) err(`${n} players: ${p} could not go on`);
        else S = X;
        if (p < n - 1 && S.key !== key) err(`${n} players: went on without everybody`);
      }
      if (S.key === key) {
        err(`${n} players: stuck`);
        break;
      }
    }
    if (crewOf(withTeam(S, [0, 2])) !== 2) err('somebody left');
  }
  // Everybody has to pull, take turns or agree.
  const at = (kind, team) => {
    for (const [ch, c] of VOYAGE.entries())
      for (const [i, b] of c.beats.entries()) {
        const r = (b.rounds || []).findIndex((x) => (x.kind || b.kind) === kind);
        if (b.t !== 'level' || (r < 0 && (b.kind !== kind || b.rounds))) continue;
        const S = begin(ch, i, team);
        if (r > 0) {
          S.lvl.round = r;
          S.lvl.st = puzzle(S).K.init(puzzle(S).d);
        }
        return S;
      }
  };
  for (const n of [3, 4]) {
    const team = Array.from({ length: n }, (_, i) => i);
    let S = at('heave', team),
      now = 1e6;
    for (let g = 0; g < 40 && !S.lvl.won; g++) {
      const w = puzzle(S).d.seq[S.lvl.st.n];
      for (const p of team) {
        const was = S.lvl.st.n;
        S = play(S, { t: 'move', key: S.key, a: { c: w[roleOf(S, p)] } }, p, (now += 50)) || S;
        if (p < n - 1 && S.lvl.st.n !== was) err('the anchor came up without everybody');
      }
    }
    if (!S.lvl.won) err(`${n} cannot heave`);
    S = at('jinx', team);
    for (let g = 0; g < 20 && !S.lvl.won; g++)
      for (const p of team) S = play(S, { t: 'move', key: S.key, a: { i: p === 0 ? 1 : 0 } }, p, now) || S;
    if (!S.lvl.won) err(`${n} cannot agree`);
    S = at('pump', team);
    for (let g = 0; g < 200 && !S.lvl.won; g++) {
      const role = S.lvl.st.who === 'a' ? 'b' : 'a',
        l = team.filter((p) => roleOf(S, p) === role),
        t = S.lvl.st.t?.[role];
      S = play(S, { t: 'move', key: S.key, a: {} }, l[t ?? 0], (now += 300)) || S;
    }
    if (!S.lvl.won) err(`${n} cannot ring the bells`);
  }
  if (mayDo('maze', { m: 'left' }, 0, 2) === mayDo('maze', { m: 'left' }, 1, 2) || !mayDo('maze', { m: 'left' }, 0, 1))
    err('who may steer the robot');
}
console.log(
  `${VOYAGE.length} chapters, ${levels} two-player puzzles, ${bosses} bosses (${rounds} rounds), ${runs} versions tried`,
  bad ? `${bad} PROBLEMS` : 'all good',
);
process.exit(bad ? 1 : 0);
