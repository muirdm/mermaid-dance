import { flat } from './source.mjs';
// Young mode: everything in the picture stories can be said, and every picture exists.
let n = 0,
  bad = 0;
const say = (ok, t) => {
  n++;
  if (!ok) {
    bad++;
    console.log('BAD ', t);
  }
};
globalThis.matchMedia ||= () => ({ matches: false });
const TONGUE = process.argv[2] || 'zh',
  ko = TONGUE === 'ko';
globalThis.localStorage = {
  getItem: (k) => (k === 'mermaid-dance/v1' ? JSON.stringify({ v: 1, settings: { tongue: TONGUE } }) : null),
  setItem() {},
};
const S = await import('../young/words.js'),
  L = (await import('../story/lang.js')).lang,
  { names } = await import('../story/puppets.js'),
  { itemNames, CREATURES } = await import('../js/creatures.js'),
  { picOf, STEPS, ORDER } = await import('../story/plays.js'),
  { readFileSync } = await import('node:fs');
const { EXTRA_ART, FROM_SEA } = await import('../young/cast.js'),
  { TALES, choices, fill } = await import('../young/tales.js'),
  all = new Set([...names(), ...Object.keys(EXTRA_ART), ...Object.keys(FROM_SEA)]),
  spoken = (words) => {
    const a = L.live.ask({ words, who: 'f' }),
      unknown = words.filter((w) => w.mark && !/^[，。！？：“”.,!?:]$/.test(w.mark));
    if (ko) return /^[가-힣 .,!?]+[.!?]$/.test(a.text) && !/  | [.,!?]|\+|\//.test(a.text) && words.every((w) => !w.gap) && !unknown.length;
    return a.ids.length > 6 && !a.ids.includes(undefined) && !unknown.length;
  };
for (const [k, set] of Object.entries(S.SETS))
  for (const [id, t] of Object.entries(set)) {
    say(spoken(S.phrase(t)), `${k} ${id}: ${t} can be said`);
    if (k !== 'does') say(all.has(picOf({ gramhead: 'grandma', bigfoot: 'elephant', none: 'king' }[id] || id)), `a picture of ${id}`);
  }
{
  const who = Object.keys(S.WHO),
    where = Object.keys(S.WHERE),
    thing = Object.keys(S.THING);
  let k = 0;
  for (const w of who)
    for (const at of where)
      for (const does in S.DOES) {
        k++;
        const p = {
          who: w,
          where: at,
          does,
          thing: S.needs(does) ? thing[(k * 7) % thing.length] : null,
          friend: k % 3 ? null : who[(k * 5) % who.length],
        };
        say(spoken(S.sentence(p, k % 6)), `${w} ${at} ${does} ${p.thing} can be said`);
        say(spoken(S.about(p)), `who ${does} can be asked`);
      }
  for (const does in S.DOES)
    for (const t of thing) say(spoken(S.sentence({ who: 'king', where: 'moon', does, thing: t }, 0)), `${does} ${t} can be said`);
}
// The ready-made tales, each one twelve times with other choices.
{
  const src = flat('young/act.js'),
    acts = new Set([...src.matchAll(/d === '(\w+)'/g)].map((m) => m[1])),
    spots = new Set([...Object.keys(S.WHERE)]);
  for (const t of TALES) {
    say(spoken(S.phrase(t.title)), `${t.id} has a title that can be said`);
    for (let k = 0; k < 12; k++) {
      const p = {};
      for (const g of t.pages) {
        const set = choices(g, p),
          ids = Object.keys(set);
        say(ids.length >= 2 && ids.length <= 8, `${t.id} ${g.slot}: ${ids.length} to pick from`);
        say(!g.ask.match(/\{(\w+)\}/g)?.some((m) => !(m.slice(1, -1) in p)), `${t.id} ${g.slot}: asks only about what is known`);
        say(spoken(fill(g.ask, t, p)) && fill(g.ask, t, p).at(-1).mark === (ko ? '?' : '？'), `${t.id} ${g.slot}: the question`);
        p[g.slot] = ids[k % ids.length];
        for (const id of ids) say(spoken(S.phrase(set[id])), `${t.id} ${id} can be said`);
        say(spoken(fill(g.say, t, p)), `${t.id} ${g.slot} ${p[g.slot]}: the page`);
        const a = g.act(p);
        say(acts.has(a.does), `${t.id} ${g.slot}: ${a.does} can be shown`);
        say(!a.where || spots.has(a.where), `${t.id}: ${a.where} is a place`);
        for (const n of [a.who, a.friend, a.thing].filter(Boolean)) say(all.has(n), `${t.id}: a picture of ${n}`);
      }
    }
  }
  for (const d in S.DOES) say(acts.has(d), `${d} can be shown`);
}
// In the four big stories, too: a picture for every choice, no two of them alike, and the words before the gap can be said.
for (const p of ORDER)
  for (const s of STEPS[p]) {
    const l = L.options(p, s.slot).map(picOf);
    for (const k of l) say(all.has(k), `${p} ${s.slot}: a picture of ${k}`);
    say(new Set(l).size === l.length, `${p} ${s.slot}: ${l} all look different`);
    for (const who of L.options(p, 'who'))
      for (const what of p === 'loo' ? L.options(p, 'what') : [null]) {
        const q = S.quiz(p, s.slot, { who, what });
        say(spoken(q) && q.at(-1).mark === (ko ? '?' : '？'), `${p} ${s.slot}: the question can be said`);
      }
    for (const id of L.options(p, s.slot)) say(spoken(L.option(p, s.slot, id)), `${p} ${id} can be said`);
  }
// First characters, riddles and the other listening games.
{
  const Z = await import('../young/zi.js'),
    src = flat(`young/${TONGUE}/zi.js`),
    rd = flat('young/read.js'),
    can = (t, what) => say(spoken(S.phrase(t)), `${what}: ${t} can be said`),
    names2 = S.NAMES;
  for (const c of Z.ALL) {
    const z = Z.ZI[c];
    can(Z.taught(c), c);
    can(Z.READS.which(c), c);
    can(Z.sound(c), c);
    if (z.who) say(all.has(z.who), `${c}: a picture`);
    if (z.does) say(z.does in S.DOES && !S.needs(z.does), `${c} can be done`);
  }
  for (const w of Object.keys(Z.TWO)) {
    say(Z.parts(w).every((c) => Z.ZI[c]) && Z.parts(w).length === 2 && Z.parts(w).join('') === w.replace(' ', ''), `${w}: she knows both`);
    can(Z.READS.whole(w), w);
    can(Z.READS.two(w), w);
  }
  for (const t of [Z.READS.what(), Z.READS.pairs(), Z.READS.make(0), Z.READS.make(1), Z.READS.make(2), Z.READS.show()]) can(t, 'reading');
  for (const m of src.matchAll(/(?:\bp|big|small|dyed)\('(\w+)'/g)) say(all.has(m[1]), `reading: a picture of ${m[1]}`);
  for (const m of src.matchAll(/does\('(\w+)'(?:, '(\w+)')?/g)) say(m[1] in S.DOES && all.has(m[2] || 'cat'), `reading: ${m[1]} ${m[2]}`);
  const named = (id) => {
    const t = S.WHO[id] || S.THING[id] || names2[id];
    say(!!t && spoken(S.phrase(t)), `${id} has a name`);
    say(all.has(id), `a picture of ${id}`);
  };
  for (const id in Z.RIDDLES) {
    can(S.LINES.riddle(Z.RIDDLES[id]), id);
    named(id);
  }
  for (const w of Z.WHICH) {
    can(w.q, 'which');
    say(w.no.split(' ').length > 2, w.q);
    for (const id of [...w.yes.split(' '), ...w.no.split(' ')]) named(id);
    say(!w.yes.split(' ').some((x) => w.no.split(' ').includes(x)), `${w.q} has one answer`);
  }
  for (const k of ['heard', 'great', 'mine', 'read', 'ear', 'choose']) can(S.LINES[k], k);
  for (const a of Object.keys(S.WHO))
    for (const w of Object.values(S.WHERE)) {
      can(S.LINES.there(S.WHO[a], w), a);
      can(S.LINES.where(w), w);
    }
  for (const d in S.DOES) {
    const x = S.DOES[d][0].replace('{x}', S.THING.fish);
    can(S.LINES.both(S.WHO.king, x), d);
    can(S.LINES.did(S.WHO.cat, x), d);
  }
  for (const w of Z.ALL.filter((c) => Z.ZI[c].who))
    for (const d of Z.ALL.filter((c) => Z.ZI[c].does))
      for (const is of [undefined, ...Object.keys(Z.size)]) can(Z.acts(w, d, is), 'she writes it');
  for (const m of rd.matchAll(/say\('([^']+)'\)/g)) can(m[1], 'reading');
  for (const m of readFileSync('young/story.js', 'utf8').matchAll(/'([^'\n]*[\u4e00-\u9fff][^'\n]*)'/g))
    if (m[1] !== '字') can(m[1], 'shelf');
  // The small font has every character that can come up.
  const have = new Set(ko ? readFileSync('story/lang/ko/hangul.txt', 'utf8') : readFileSync('young/zh/first.txt', 'utf8'));
  let t = S.LINES.letter;
  for (const f of ['words', 'zi']) t += readFileSync(`young/${TONGUE}/${f}.js`, 'utf8').split('/* ---------- what the storyteller says')[0];
  const { PLAYS } = await import('../story/plays.js');
  for (const p of ORDER) {
    const pick = {};
    for (const s of STEPS[p]) pick[s.slot] = L.options(p, s.slot)[0];
    for (const e of PLAYS[p].events)
      for (const s of STEPS[p])
        for (const id of L.options(p, s.slot))
          t += L.lineClip(p, e.slot, { ...pick, [s.slot]: id })
            .words.map((w) => w.mark || w.hans || L.word(w.w).hans)
            .join('');
  }
  for (const c of new Set(t.match(ko ? /[가-힣]/gu : /[\u4e00-\u9fff，。！？：]/gu))) say(have.has(c), `${c} is in the small font`);
}
say(Object.keys(S.SHORT).join() === Object.keys(S.DOES).join(), 'everything that can be done has a short name');
// Every picture that the other young games ask for.
{
  const have = new Set([...all, ...itemNames, ...CREATURES, 'me']);
  for (const f of ['math', 'kit', 'cases', 'robot', 'letters']) {
    const src = flat(`young/${f}.js`);
    for (const m of src.matchAll(/(?:THINGS|POOL|host:|face:|some\(|mix\()\s*=?\s*\[((?:'\w+',? ?)+)\]/g))
      for (const w of m[1].matchAll(/'(\w+)'/g)) if (!/^[rlud]{2}$/.test(w[1])) say(have.has(w[1]), `${f}: a picture of ${w[1]}`);
  }
}
// Letters, mysteries and robots: what they ask for exists, and every board has a way.
{
  globalThis.document ||= { querySelector: () => null, createElement: () => ({}) };
  const src = (f) => readFileSync(`young/${f}.js`, 'utf8'),
    part = async (f, names) => {
      const t = src(f)
        .replace(/^import .*$/gm, '')
        .replace(/^start\(\);$/m, '')
        .replace(/export const KINDS = \{[\s\S]*$/, '');
      return import(
        'data:text/javascript,' +
          encodeURIComponent(
            `const mix = (l) => l.slice().sort(() => Math.random() - 0.5), some = (l) => l[Math.floor(Math.random() * l.length)], int = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), h = () => ({}), img = h, audio = {}, call = (x) => x; ${t.replace(/export const /g, 'const ').replace(/export function /g, 'function ')}; export { ${names} };`,
          )
      );
    };
  const have = new Set([...all, ...itemNames, ...CREATURES, 'me']),
    A = await part('letters', 'START, RHYME, WORDS, SWAP, CLAPS, LINES, PIC'),
    of = (w) => A.PIC[w] || w;
  for (const [l, ws] of Object.entries(A.START))
    for (const w of ws) {
      say(w[0] === l, `${w} starts with ${l}`);
      say(have.has(of(w)), `a picture of ${w}`);
    }
  for (const w of [...A.RHYME.flat(), ...A.WORDS.flat(), ...Object.keys(A.CLAPS)]) say(have.has(of(w)), `a picture of ${w}`);
  for (const [x, y, i] of A.SWAP) {
    say(have.has(of(x)) && have.has(of(y)), `${x} and ${y} have pictures`);
    say(
      y.length > x.length ? y.slice(0, i) + y.slice(i + 1) === x : [...x].every((c, k) => (c === y[k]) === (k !== i)),
      `${x} becomes ${y} with one letter`,
    );
  }
  say(
    'abcdefghijklmnopqrstuvwxyz'.split('').every((l) => A.LINES[l]?.length),
    'every letter can be traced',
  );
  const C = await part('cases', 'GROUPS, ORDERS');
  for (const g of Object.values(C.GROUPS)) for (const x of g.of) say(have.has(x), `a picture of ${x}`);
  for (const o of C.ORDERS) {
    say(o.L.length === 3, 'three pictures');
    for (const [x] of o.L) say(have.has(x), `a picture of ${x}`);
  }
  const R = await part('robot', 'board, way, DIRS');
  for (const lv of [1, 2, 3, 4])
    for (let i = 0; i < 60; i++)
      for (const via of [false, true]) {
        const b = R.board(lv, {
          steps: via
            ? [
                [3, 5],
                [4, 6],
                [5, 8],
                [7, 11],
              ][lv - 1]
            : [
                [2, 3],
                [3, 5],
                [4, 7],
                [6, 10],
              ][lv - 1],
          corners: lv > 3 ? 2 : lv > 1 ? 1 : 0,
          via,
        });
        let at = b.at,
          took = !via;
        for (const d of b.way) {
          at = [at[0] + R.DIRS[d][0], at[1] + R.DIRS[d][1]];
          say(at[0] >= 0 && at[1] >= 0 && at[0] < b.W && at[1] < b.H && !b.rocks.has(at[1] * 10 + at[0]), 'the way is free');
          if (via && at.join() === b.via.join()) took = true;
        }
        say(took && at.join() === b.to.join(), 'the way gets there');
        say(b.at.join() !== b.to.join(), 'there is somewhere to go');
      }
}
console.log(bad ? `${bad} of ${n} failed` : `young: all ${n} good`);
process.exit(bad ? 1 : 0);
