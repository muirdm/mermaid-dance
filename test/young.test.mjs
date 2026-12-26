// Young mode: everything in the picture stories can be said, and every picture exists.
let n = 0, bad = 0; const say = (ok, t) => { n++; if (!ok) { bad++; console.log('BAD ', t); } };
globalThis.matchMedia ||= () => ({ matches: false }); globalThis.localStorage ||= { getItem: () => null, setItem() {} };
const S = await import('../young/words.js'), L = await import('../story/lang/zh/index.js'), { names } = await import('../story/puppets.js'), { itemNames, CREATURES } = await import('../js/creatures.js'), { picOf, STEPS, ORDER } = await import('../story/plays.js'), { readFileSync } = await import('node:fs');
const all = new Set(names()), spoken = (words) => { const a = L.live.ask({ words, who: 'f' }), unknown = words.filter((w) => w.mark && !/^[，。！？]$/.test(w.mark)); return a.ids.length > 6 && !a.ids.includes(undefined) && !unknown.length; };
for (const [k, set] of Object.entries(S.SETS)) for (const [id, t] of Object.entries(set)) { say(spoken(S.phrase(t)), `${k} ${id}: ${t} can be said`); if (k !== 'does') say(all.has(picOf(id === 'gramhead' ? 'grandma' : id)), `a picture of ${id}`); }
for (const who in S.WHO) for (const where in S.WHERE) for (const does in S.DOES) for (const thing of S.needs(does) ? Object.keys(S.THING) : [null]) for (const i of who === 'king' ? [0, 1, 2, 3, 4, 5] : [0]) say(spoken(S.sentence({ who, where, does, thing }, i)), `${who} ${where} ${does} ${thing} can be said`);
// In the four big stories, too: a picture for every choice, no two of them alike, and the words before the gap can be said.
for (const p of ORDER) for (const s of STEPS[p]) { const l = L.options(p, s.slot).map(picOf); for (const k of l) say(all.has(k), `${p} ${s.slot}: a picture of ${k}`); say(new Set(l).size === l.length, `${p} ${s.slot}: ${l} all look different`); for (const id of L.options(p, s.slot)) say(spoken(L.option(p, s.slot, id)), `${p} ${id} can be said`); }
say(Object.keys(S.SHORT).join() === Object.keys(S.DOES).join(), 'everything that can be done has a short name');
// Every picture that the other young games ask for.
{ const have = new Set([...all, ...itemNames, ...CREATURES, 'me']); for (const f of ['math', 'kit']) { const src = readFileSync(`young/${f}.js`, 'utf8'); for (const m of src.matchAll(/(?:THINGS|POOL|host:|face:|some\(|mix\()\s*=?\s*\[((?:'\w+',? ?)+)\]/g)) for (const w of m[1].matchAll(/'(\w+)'/g)) say(have.has(w[1]), `${f}: a picture of ${w[1]}`); } }
console.log(bad ? `${bad} of ${n} failed` : `young: all ${n} good`); process.exit(bad ? 1 : 0);
