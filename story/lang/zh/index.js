// Mandarin. Everything the game needs to know about a language is behind this file, so another one can be put next to it (see ../README.md).
import { WORDS, PLAYS, TA, AUDITION, SAY, WRITE } from './text.js';
import { ALIKE } from './alike.js';
import { PARTS, MEANS, NOTES } from './parts.js';
const words = new Map(WORDS.trim().split('\n').map((l) => { const [hans, hant, say, en, lv] = l.split('|'); return [hans, { id: hans, hans, hant, say, en, lv: +lv, type: say.normalize('NFD').replace(/\u0308/g, 'v').replace(/uv/g, 'v').replace(/[^a-z]/gi, '').toLowerCase() }]; }));
// For the writing games. alike: what else is typed the same way. pieces: how a character is built. strokes: where to find how it is written.
for (const w of WRITE) words.get(w).alike = ALIKE[w] || [];
export const writable = (w) => WRITE.includes(w), pieces = PARTS, means = MEANS, notes = NOTES;
const inked = new Set(WRITE.flatMap((w) => [...words.get(w).hans, ...words.get(w).hant]));
export const strokes = (c) => (inked.has(c) ? new URL(`./strokes/${c.codePointAt(0).toString(16)}.json`, import.meta.url).href : null);
const hex = (w) => [...w].map((c) => c.codePointAt(0).toString(16)).join('');
export const word = (id) => words.get(id), allWords = () => [...words.values()];
// A line as a list: words to look up, and marks. pick: what she chose so far.
export function line(play, slot, pick) {
  const P = PLAYS[play], out = [];
  for (const t of P.lines[slot].split(' ')) { const m = /^\{(\w+)(:short)?\}$/.exec(t); if (!m) { out.push(words.has(t) ? { w: t } : { mark: t }); continue; } if (m[1] === 'ta') { out.push({ w: TA[pick.who] }); continue; } const id = pick[m[1]]; if (id === undefined) { out.push({ gap: m[1] }); continue; } (m[2] ? P.short[m[1]][id] : P.opts[m[1]][id]).split(' ').forEach((w) => out.push({ w, from: m[1] })); }
  return out;
}
const list = (t) => t.split(' ').map((x) => (words.has(x) ? { w: x } : { mark: x }));
export const options = (play, slot) => Object.keys(PLAYS[play].opts[slot]);
export const option = (play, slot, id) => list(PLAYS[play].opts[slot][id]), title = (play) => list(PLAYS[play].title), asks = (play, r) => PLAYS[play].asks[r].map(list), say = (k) => ({ who: SAY[k][0], words: list(SAY[k][1]), en: SAY[k][2] });
export const audition = { ears: AUDITION.ears.map(([t, ...pics], i) => ({ clip: `ear-${i}`, words: list(t), pics })), words: AUDITION.words.map(([w, ...pics]) => ({ w, clip: wordClip(w), pics })), eyes: AUDITION.eyes.map((tier) => tier.map(([w, ...pics]) => ({ w, pics }))), type: AUDITION.type };
// Names of the recordings.
export function wordClip(w) { return `w-${hex(w)}`; }
export const slotsIn = (play, slot) => [...new Set([...PLAYS[play].lines[slot].matchAll(/\{(\w+)/g)].map((m) => m[1]).filter((s) => s !== 'ta'))];
export const lineClip = (play, slot, pick) => [play, slot, ...slotsIn(play, slot).map((s) => pick[s])].join('-');
export const askClip = (play, r, i) => `ask-${play}-${r}-${i}`, sayClip = (k) => `say-${k}`, url = (clip) => new URL(`./audio/${clip}.mp3`, import.meta.url).href;
// The two storytellers take turns.
export const reader = (play, i) => ((Object.keys(PLAYS).indexOf(play) + i) % 2 ? 'm' : 'f');
const say1 = (l) => l.map((x) => x.w || (/[“”]/.test(x.mark) ? '' : x.mark)).join('');
// raw: a list of words and marks, for the recorder, instead of one string.
export function clips(raw) {
  const plain = raw ? (l) => l.map((x) => x.w || x.mark) : say1;
  const out = [], seen = new Set(), use = (l) => l.forEach((x) => x.w && seen.add(x.w));
  for (const p in PLAYS) { use(title(p)); Object.keys(PLAYS[p].lines).forEach((slot, i) => { let sets = [{}]; for (const s of slotsIn(p, slot)) sets = sets.flatMap((a) => Object.keys(PLAYS[p].opts[s]).map((id) => ({ ...a, [s]: id }))); for (const a of sets) { const l = line(p, slot, { who: 'king', ...a }); use(l); if (PLAYS[p].lines[slot].includes('{ta}')) Object.values(TA).forEach((t) => seen.add(t)); out.push([lineClip(p, slot, a), reader(p, i), plain(l)]); } }); PLAYS[p].asks.forEach((a, r) => a.forEach((t, i) => { use(list(t)); out.push([askClip(p, r, i), r % 2 ? 'm' : 'f', plain(list(t))]); })); }
  audition.ears.forEach((e, i) => { use(e.words); out.push([e.clip, i % 2 ? 'm' : 'f', plain(e.words)]); }); audition.words.forEach((x) => seen.add(x.w)); audition.eyes.flat().forEach((x) => seen.add(x.w)); seen.add(audition.type);
  for (const k in SAY) { use(say(k).words); out.push([sayClip(k), SAY[k][0], plain(say(k).words)]); }
  for (const w of seen) out.push([wordClip(w), 'f', raw ? [w] : w]); return out;
}
export const info = { id: 'zh', name: 'Mandarin', own: '中文', scripts: [['hans', 'Simplified'], ['hant', 'Traditional']], spell: 'pinyin', tag: { hans: 'zh-Hans', hant: 'zh-Hant' }, font: { name: 'Story Hanzi', file: new URL('./hanzi.woff2', import.meta.url).href } };
