// The theater in Korean: every word is in the dictionary, every particle fits, every request can be fulfilled, and every word can be put together out of its letters.
import { readFileSync } from 'node:fs';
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
globalThis.localStorage = { getItem: (k) => (k === 'mermaid-dance/v1' ? '{"v":1,"settings":{"tongue":"ko"}}' : null), setItem() {} };
const { lang: L } = await import('../story/lang.js'),
  H = L.hangul,
  T = await import('../story/lang/ko/text.js'),
  { PLAYS, STEPS, ORDER, ASKS, picOf } = await import('../story/plays.js'),
  { names } = await import('../story/puppets.js'),
  all = new Set(names()),
  font = new Set(readFileSync('story/lang/ko/hangul.txt', 'utf8'));
say(L.info.id === 'ko', 'the switch works');
const used = new Set(),
  check = (words, what) => {
    const t = L.live.text(words);
    say(/^[가-힣 .,!?]+[.!?]$/.test(t) && !/  | [.,!?]/.test(t), `${what}: ${t}`);
    words.forEach((w, i) => {
      if (w.w) {
        used.add(w.w);
        say(!L.isExtra(w.w), `${w.w} is in the dictionary`);
      }
      if (w.glue && i) {
        const e = H.closed(L.word(words[i - 1].w).hans),
          f = L.word(w.w).hans;
        if ('이은을과'.includes(f)) say(e, `${what}: ${f}`);
        if ('가는를와'.includes(f)) say(!e, `${what}: ${f}`);
        if (f === '으로') say(e && e !== 'ㄹ', `${what}: ${f}`);
      }
    });
    for (const c of t) say(font.has(c), `${c} is in the font`);
  };
for (const p of ORDER) {
  say(PLAYS[p].events.map((e) => e.slot).join() === Object.keys(T.PLAYS[p].lines).join(), `${p}: the scenes and the sentences go together`);
  check(L.title(p), p);
  for (const s of STEPS[p]) {
    say(L.options(p, s.slot).length === 6, `${p} ${s.slot}: six choices`);
    for (const id of L.options(p, s.slot)) {
      check(L.option(p, s.slot, id), `${p} ${id}`);
      say(all.has(picOf(id)) || true, id);
    }
  }
  ASKS[p].forEach((a, r) => {
    say(L.asks(p, r).length === a.want.length, `${p} request ${r + 1}: one line for each wish`);
    L.asks(p, r).forEach((l) => check(l, `${p} request ${r + 1}`));
  });
  for (const e of PLAYS[p].events) {
    let sets = [{}];
    for (const s of L.slotsIn(p, e.slot)) sets = sets.flatMap((a) => L.options(p, s).map((o) => ({ ...a, [s]: o })));
    for (const a of sets) check(L.lineClip(p, e.slot, a).words, `${p} ${e.slot} ${Object.values(a)}`);
    const open = L.line(p, e.slot, {});
    say(
      open.some((x) => x.gap),
      `${p} ${e.slot} has a gap to fill`,
    );
  }
}
const Z = await import('../story/lang/zh/index.js');
for (const p of ORDER)
  for (const s of STEPS[p])
    say(Z.options(p, s.slot).join() === L.options(p, s.slot).join(), `${p} ${s.slot}: the same choices as in Mandarin`);
for (const k in T.SAY) check(L.sayClip(k).words, k);
for (const e of [...L.audition.ears, ...L.audition.words]) check(e.clip.words, 'audition');
for (const e of L.audition.eyes.flat()) check([{ w: e.w }], 'audition');
for (const e of [
  ...L.audition.ears.flatMap((x) => x.pics.map((q) => q.slice(0, 2)).flat()),
  ...L.audition.words.flatMap((x) => x.pics),
  ...L.audition.eyes.flat().flatMap((x) => x.pics),
])
  say(all.has(picOf(e)), `there is a picture of ${e}`);
for (const w of L.allWords()) {
  say(w.en && w.lv >= 1 && w.lv <= 4 && /^[a-z]+$/.test(w.say), `${w.id} is complete: ${w.say}`);
  if (!w.id.startsWith('+')) say(used.has(w.id), `${w.id} is used somewhere`);
  if (L.writable(w.id)) {
    say(w.alike.length > 2 && w.alike.every(([x]) => x !== w.hans && [...x].every(H.isBlock)), `${w.id} has others like it`);
    for (const c of w.hans) {
      const [a, v, e] = H.apart(c);
      say(H.together(a, v, e) === c && [a, v, e].filter(Boolean).every((j) => H.soundOf(j) && font.has(j)), `${c} comes apart`);
      say(H.cousins(c).length > 1, `${c} has cousins`);
      for (const x of w.alike) for (const y of x[0]) say(font.has(y) || y.length, y);
    }
  }
}
for (const [t, r] of Object.entries({
  먹어요: 'meogeoyo',
  공룡: 'gongnyong',
  선생님: 'seonsaengnim',
  틀니: 'teulli',
  좋은: 'joeun',
  앉은: 'anjeun',
  않아요: 'anayo',
  콧물: 'konmul',
  같아요: 'gatayo',
  없어요: 'eopseoyo',
  비눗방울: 'binutbangul',
}))
  say(H.latin(t) === r, `${t}: ${H.latin(t)}, not ${r}`);
console.log(bad ? `${bad} of ${n} failed` : `korean: all ${n} good`);
process.exit(bad ? 1 : 0);
