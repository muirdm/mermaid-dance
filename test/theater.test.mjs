// The Silly Story Theater: every sentence can be read, heard and acted out, and every request can be fulfilled.
import { existsSync, readFileSync } from 'node:fs';
let n = 0, bad = 0; const say = (ok, t) => { n++; if (!ok) { bad++; console.log('BAD ', t); } };
globalThis.matchMedia ||= () => ({ matches: false }); globalThis.localStorage ||= { getItem: () => null, setItem() {} };
const { PLAYS, STEPS, ORDER, ASKS, picOf } = await import('../story/plays.js'), L = await import('../story/lang/zh/index.js'), { names } = await import('../story/puppets.js'), T = await import('../story/lang/zh/text.js');
const all = new Set(names()), css = readFileSync('story/story.css', 'utf8'), file = (c) => existsSync(new URL(L.url(c)));
say(ORDER.length === 4 && ORDER.every((p) => PLAYS[p] && T.PLAYS[p]), 'four stories');
for (const p of ORDER) {
  say(PLAYS[p].events.map((e) => e.slot).join() === Object.keys(T.PLAYS[p].lines).join(), `${p}: the scenes and the sentences go together`);
  say(new Set(STEPS[p].map((s) => s.slot)).size === Object.keys(T.PLAYS[p].opts).length, `${p}: every choice gets made`);
  for (const s of STEPS[p]) { say(L.options(p, s.slot).length === 6, `${p} ${s.slot}: six choices`); for (const id of L.options(p, s.slot)) for (const t of L.option(p, s.slot, id)) say(t.w || /^[，。！“”：]$/.test(t.mark), `${p} ${s.slot} ${id}: ${t.mark} is in the dictionary`); }
  for (const id of L.options(p, 'who')) say(all.has(id), `there is a puppet for ${id}`);
  const slots = STEPS[p].map((s) => s.slot); let combos = [{}]; for (const s of slots) combos = combos.flatMap((c) => L.options(p, s).map((o) => ({ ...c, [s]: o })));
  ASKS[p].forEach((a, r) => { say(L.asks(p, r).length === a.want.length, `${p} request ${r + 1}: one test for each line`); a.want.forEach((w, i) => say(file(L.askClip(p, r, i)), `${p} request ${r + 1} line ${i + 1} is recorded`));
    const good = combos.filter((c) => a.want.every((w) => w.ok(c))); say(good.length > 0, `${p} request ${r + 1} can be done`); say(good.length / combos.length < 0.2, `${p} request ${r + 1} takes some reading (${((100 * good.length) / combos.length).toFixed(1)}% by luck)`);
    for (const w of a.want) for (const s of slots) if (!w.need.includes(s)) { const c = good[0]; if (c) say(L.options(p, s).every((o) => w.ok({ ...c, [s]: o })), `${p} request ${r + 1}: ${s} has nothing to do with it`); } });
}
for (const [clip] of L.clips()) say(file(clip), `${clip} is recorded`);
for (const w of L.allWords()) { say(w.say && w.en && w.lv >= 1 && w.lv <= 4 && /^[a-z]+$/.test(w.type), `${w.id} is complete`); if (L.writable(w.id)) { say(w.alike.length >= 1, `${w.id} has others like it`); for (const c of w.hans + w.hant) say(existsSync(new URL(L.strokes(c))), `how to write ${c}`); } }
for (const e of [...L.audition.ears.flatMap((x) => x.pics.map((q) => q.slice(0, 2)).flat()), ...L.audition.words.flatMap((x) => x.pics), ...L.audition.eyes.flat().flatMap((x) => x.pics)]) say(all.has(picOf(e)), `there is a picture of ${e}`);
say(!/(^|[\s,}])\.(?!st-|go|soft|play|row|mid|on|now|panel|wordmark|won|boss|shut|still|l\b|r\b|linkish|pill|starts|sub)[a-z][\w-]*/.test(css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\{[^}]*\}/g, '{}')) , 'the styles keep to themselves');
console.log(bad ? `${bad} of ${n} failed` : `theater: all ${n} good`); process.exit(bad ? 1 : 0);
