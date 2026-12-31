// The Silly Story Theater: every sentence can be read, heard and acted out, and every request can be fulfilled.
import { existsSync, readFileSync } from 'node:fs';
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
globalThis.localStorage ||= { getItem: () => null, setItem() {} };
const { PLAYS, STEPS, ORDER, ASKS, picOf } = await import('../story/plays.js'),
  L = await import('../story/lang/zh/index.js'),
  { names } = await import('../story/puppets.js'),
  T = await import('../story/lang/zh/text.js');
const all = new Set(names()),
  css = readFileSync('story/story.css', 'utf8'),
  spoken = (l) => {
    const a = L.live.ask(l);
    return a.ids.length > 6 && !a.ids.includes(undefined);
  };
say(ORDER.length === 4 && ORDER.every((p) => PLAYS[p] && T.PLAYS[p]), 'four stories');
for (const p of ORDER) {
  say(PLAYS[p].events.map((e) => e.slot).join() === Object.keys(T.PLAYS[p].lines).join(), `${p}: the scenes and the sentences go together`);
  say(new Set(STEPS[p].map((s) => s.slot)).size === Object.keys(T.PLAYS[p].opts).length, `${p}: every choice gets made`);
  for (const s of STEPS[p]) {
    say(L.options(p, s.slot).length === 6, `${p} ${s.slot}: six choices`);
    for (const id of L.options(p, s.slot))
      for (const t of L.option(p, s.slot, id))
        say(t.w || /^[，。！“”：]$/.test(t.mark), `${p} ${s.slot} ${id}: ${t.mark} is in the dictionary`);
  }
  for (const id of L.options(p, 'who')) say(all.has(id), `there is a puppet for ${id}`);
  const slots = STEPS[p].map((s) => s.slot);
  let combos = [{}];
  for (const s of slots) combos = combos.flatMap((c) => L.options(p, s).map((o) => ({ ...c, [s]: o })));
  ASKS[p].forEach((a, r) => {
    say(L.asks(p, r).length === a.want.length, `${p} request ${r + 1}: one test for each line`);
    a.want.forEach((w, i) => say(spoken(L.askClip(p, r, i)), `${p} request ${r + 1} line ${i + 1} can be said`));
    const good = combos.filter((c) => a.want.every((w) => w.ok(c)));
    say(good.length > 0, `${p} request ${r + 1} can be done`);
    say(
      good.length / combos.length < 0.2,
      `${p} request ${r + 1} takes some reading (${((100 * good.length) / combos.length).toFixed(1)}% by luck)`,
    );
    for (const w of a.want)
      for (const s of slots)
        if (!w.need.includes(s)) {
          const c = good[0];
          if (c)
            say(
              L.options(p, s).every((o) => w.ok({ ...c, [s]: o })),
              `${p} request ${r + 1}: ${s} has nothing to do with it`,
            );
        }
  });
}
for (const p of ORDER)
  for (const e of PLAYS[p].events) {
    let sets = [{}];
    for (const s of L.slotsIn(p, e.slot)) sets = sets.flatMap((a) => L.options(p, s).map((o) => ({ ...a, [s]: o })));
    for (const a of sets) say(spoken(L.lineClip(p, e.slot, { who: 'king', ...a })), `${p} ${e.slot} ${Object.values(a)} can be said`);
  }
for (const k in T.SAY) say(spoken(L.sayClip(k)), `${k} can be said`);
for (const e of [...L.audition.ears, ...L.audition.words]) say(spoken(e.clip), 'the audition can be said');
for (const w of L.allWords()) {
  const a = L.live.ask(L.wordClip(w.id));
  say(a.cut[1] - a.cut[0] === [...w.hans].length * 4 && a.ids.length === a.cut[1] + 3, `${w.id} can be cut out`);
}
for (const w of L.allWords()) {
  say(w.say && w.en && w.lv >= 1 && w.lv <= 4 && /^[a-z]+$/.test(w.type), `${w.id} is complete`);
  if (L.writable(w.id)) {
    say(w.alike.length >= 1, `${w.id} has others like it`);
    for (const c of w.hans + w.hant) say(existsSync(new URL(L.strokes(c))), `how to write ${c}`);
  }
}
for (const e of [
  ...L.audition.ears.flatMap((x) => x.pics.map((q) => q.slice(0, 2)).flat()),
  ...L.audition.words.flatMap((x) => x.pics),
  ...L.audition.eyes.flat().flatMap((x) => x.pics),
])
  say(all.has(picOf(e)), `there is a picture of ${e}`);
say(
  !/(^|[\s,}])\.(?!st-|go|soft|play|row|mid|on|now|panel|wordmark|won|boss|shut|still|l\b|r\b|linkish|pill|starts|sub)[a-z][\w-]*/.test(
    css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^}]*\}/g, '{}'),
  ),
  'the styles keep to themselves',
);
// the open microphone
{
  const V = L.live,
    rows = readFileSync('story/lang/zh/more.txt', 'utf8')
      .trim()
      .split('\n')
      .map((l) => l.split('|')),
    miss = rows.filter(([hans, , say]) => !V.syllables(say, [...hans].length));
  say(!miss.length, `every extra word can be said: ${miss.slice(0, 9).map((r) => r[0] + ' ' + r[2])}`);
  say(
    rows.every((r) => r.length === 4 && r.every(Boolean)),
    'every extra word has a meaning',
  );
  for (const w of L.allWords()) say(!V.sounds([w]).includes(undefined), `${w.hans} can be said live`);
  say(!V.sounds(rows.map(([hans, , s]) => ({ hans, say: s }))).includes(undefined), 'no unknown sounds');
  for (const k of ['who', 'what']) for (const [w, p] of Object.entries(L.stage[k])) say(all.has(p), `${w} has a puppet`);
  const t = (l) =>
    V.sounds(l.map((w) => ({ hans: w, say: L.word(w).say })))
      .filter((i) => i >= 64 && i <= 68)
      .map((i) => i - 63)
      .join('');
  say(t(['不', '是']) === '24', 'bu shi: 2 4');
  say(t(['很', '小']) === '23', 'hen xiao: 2 3');
}
// Whatever she types, she hears something about it.
{
  const { SOUNDS, split } = await import('../story/lang/zh/pinyin.js');
  say(
    L.allWords().every((w) => !w.type || !split(w.type).rest),
    'every word is made of sounds that exist',
  );
  for (const w of L.allWords().filter((x) => L.writable(x.id)))
    for (const t of [
      'x',
      'cat',
      'zzz',
      'ma',
      'xioa',
      `${w.type}q`,
      w.type.slice(0, -1),
      `b${w.type}`,
      'qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq',
      ...SOUNDS.keys(),
    ])
      if (t && t !== w.type) say(L.hint(t, w).length > 9, `${t} for ${w.type}`);
  const pig = L.word('小猪');
  say(
    /keep going/i.test(L.hint('xiao', pig)) && /not a Chinese sound/.test(L.hint('xioq', pig)) && /English/.test(L.hint('pig', pig)),
    'the right thing to say',
  );
}
console.log(bad ? `${bad} of ${n} failed` : `theater: all ${n} good`);
process.exit(bad ? 1 : 0);
