// Korean. Everything the game needs to know about a language is behind this file (see ../../README.md).
import { WORDS, PARTICLES, PLAYS, AUDITION, SAY, WRITE } from './text.js';
import { latin, alike, fit } from './hangul.js';
const words = new Map(),
  add = (id, hans, en, lv) => words.set(id, { id, hans, hant: hans, say: latin(hans), en, lv, type: latin(hans), alike: [] });
for (const l of WORDS.trim().split('\n')) {
  const [w, en, lv] = l.split('|');
  add(w, w, en, +lv);
}
for (const [p, en] of Object.entries(PARTICLES)) for (const f of p.split('/')) if (f) add(`+${f}`, f, en, 1);
for (const w of WRITE) words.get(w).alike = alike(w).map((x) => [x, x]);
export const writable = (w) => WRITE.includes(w),
  pieces = {},
  means = {},
  notes = {},
  strokes = () => null;
const other = (id) => {
  const t = id.replace('+', '');
  return { id, hans: t, hant: t, say: latin(t), en: '', lv: 4, type: latin(t) };
};
export const word = (id) => words.get(id) || other(id),
  allWords = () => [...words.values()],
  isExtra = (id) => !words.has(id);
const MARK = /^[.,!?:“”]$/;
// Text to a list of words and marks. glue: it belongs to the word before it, with no space in between. A word that is not in the big list is said and shown just the same.
export function parse(t, fill = () => null) {
  const out = [];
  let gap = false;
  const put = (x) => {
    if (MARK.test(x)) out.push({ mark: x });
    else out.push({ w: x });
    gap = false;
  };
  for (const tok of t.split(' ')) {
    const [head, ...parts] = tok.split('+'),
      m = /^\{(\w+)(:short)?\}$/.exec(head);
    if (m) {
      const got = fill(m[1], m[2]);
      if (got === null) {
        out.push({ gap: m[1] });
        gap = true;
      } else {
        parse(got).forEach((x) => out.push({ ...x, from: m[1] }));
        gap = false;
      }
    } else put(head);
    for (const p of parts) {
      if (gap) {
        out.push({ mark: p, glue: true });
        continue;
      }
      const f = fit(word(out.at(-1).w).hans, p);
      if (f) out.push({ w: `+${f}`, glue: true });
    }
  }
  return out;
}
export const line = (play, slot, pick) =>
  parse(PLAYS[play].lines[slot], (k, short) =>
    pick[k] === undefined ? null : short ? PLAYS[play].short[k][pick[k]] : PLAYS[play].opts[k][pick[k]],
  );
export const options = (play, slot) => Object.keys(PLAYS[play].opts[slot]);
export const option = (play, slot, id) => parse(PLAYS[play].opts[slot][id]),
  title = (play) => parse(PLAYS[play].title),
  asks = (play, r) => PLAYS[play].asks[r].map((t) => parse(t)),
  say = (k) => ({ who: SAY[k][0], words: parse(SAY[k][1]), en: SAY[k][2] });
export const audition = {
  ears: AUDITION.ears.map(([t, ...pics], i) => ({ clip: { words: parse(t), who: i % 2 ? 'm' : 'f' }, pics })),
  words: AUDITION.words.map(([w, ...pics]) => ({ w, clip: wordClip(w), pics })),
  eyes: AUDITION.eyes.map((tier) => tier.map(([w, ...pics]) => ({ w, pics }))),
  type: null,
};
export function wordClip(w) {
  return { words: [{ w }], who: 'f', alone: true };
}
export const slotsIn = (play, slot) => [...new Set([...PLAYS[play].lines[slot].matchAll(/\{(\w+)/g)].map((m) => m[1]))];
export const lineClip = (play, slot, pick) => ({
  words: line(play, slot, pick),
  who: reader(play, Object.keys(PLAYS[play].lines).indexOf(slot)),
});
export const askClip = (play, r, i) => ({ words: asks(play, r)[i], who: r % 2 ? 'm' : 'f' }),
  sayClip = (k) => say(k);
export const reader = (play, i) => ((Object.keys(PLAYS).indexOf(play) + i) % 2 ? 'm' : 'f');
export * as live from './voice.js';
export * as hangul from './hangul.js';
export const info = {
  id: 'ko',
  name: 'Korean',
  own: '한국어',
  scripts: [['hans', 'Hangul']],
  spell: 'Latin letters',
  tag: { hans: 'ko', hant: 'ko' },
  spaced: true,
  slow: true,
  kinds: ['spell', 'pop', 'fix'],
  font: { name: 'Story Hanzi', file: new URL('./hangul.woff2', import.meta.url).href },
};
