// Turns words into the sounds that the live voice understands: every syllable is a beginning, an end and a tone.
import { word } from './index.js';
const IDS = Object.fromEntries('_ ^ $ Ø b p m f d t n l g k h j q x zh ch sh r z c s y w a o e ai ei ao ou an en ang eng ong i ia ie iao iu ian in iang ing iong u ua uo uai ui uan un uang ueng v ve van vn er ue 1 2 3 4 5 。 ？ ！ ，'.split(' ').map((s, i) => [s, i])), STOP = { '。': '。', '！': '！', '？': '？', '，': '，', '：': '，', '、': '，' };
const TONE = { '\u0304': '1', '\u0301': '2', '\u030c': '3', '\u0300': '4' }, START = ['zh', 'ch', 'sh', ...'bpmfdtnlgkhjqxrzcsyw'], ENDS = new Set('a o e ai ei ao ou an en ang eng ong i ia ie iao iu ian in iang ing iong u ua uo uai ui uan un uang ueng v ve van vn er ue'.split(' '));
// "guówáng" for two characters -> ['guo2', 'wang2']
export function syllables(say, n) {
  const s = []; for (const c of say.toLowerCase().normalize('NFD').replace(/u\u0308/g, 'v').replace(/u([\u0304\u0301\u030c\u0300])\u0308/g, 'v$1')) { if (TONE[c]) s[s.length - 1].t = TONE[c]; else s.push({ c, t: '' }); }
  const text = s.map((x) => x.c).join(''); let best = null;
  const go = (i, acc, cost) => { while (/[\s'’]/.test(text[i] || '')) i++; if (acc.length === n) { if (i >= text.length && (!best || cost < best.cost)) best = { acc, cost }; return; } for (let m = 1; m < 7 && i + m <= text.length; m++) { const p = text.slice(i, i + m), ini = START.find((q) => p.startsWith(q)) || '', fin = p.slice(ini.length); if (!ENDS.has(fin)) continue; const t = s.slice(i, i + m).map((x) => x.t).join(''); if (t.length < 2) go(i + m, [...acc, p + (t || '5')], cost + (t ? 0 : 1)); } };
  go(0, [], 0); return best?.acc || null;
}
// Tones lean on each other: two low ones in a row, and the words for "not" and "one".
function lean(flat, last) {
  flat.forEach((a, k) => { const b = flat[k + 1]; if (!b) return; if (a.c === '不' && b.s.endsWith('4')) a.s = 'bu2'; if (a.c === '一' && !['七', '第', '十'].includes(flat[k - 1]?.c) && a.s === 'yi1') a.s = b.s.endsWith('4') || b.c === '个' ? 'yi2' : 'yi4'; });
  for (let k = flat.length - 2; k >= 0; k--) { const a = flat[k], b = flat[k + 1]; if (a.s.endsWith('3') && b.s.endsWith('3') && (a.w === b.w || a.one)) a.s = a.s.slice(0, -1) + '2'; } void last; return flat;
}
// list: words ({ hans, say }) and marks, in order.
export function sounds(list) {
  const out = [IDS['^']]; let run = [], w = 0; const flush = () => { for (const { s } of lean(run)) { const p = s.slice(0, -1), ini = START.find((q) => p.startsWith(q)) || ''; out.push(IDS[ini || 'Ø'], IDS[p.slice(ini.length)], IDS[s.at(-1)], IDS._); } run = []; };
  for (const x of list) { if (x.mark) { flush(); if (STOP[x.mark]) out.push(IDS[STOP[x.mark]], IDS._); continue; } const cs = [...x.hans], sy = syllables(x.say, cs.length); w++; sy?.forEach((s, i) => run.push({ s, c: cs[i], w, one: cs.length === 1 })); }
  flush(); if (!list.at(-1)?.mark) out.push(IDS['。'], IDS._); out.push(IDS.$); return out;
}
export const from = (ids) => ids.map((i) => (i.w ? word(i.w) : i));
export const model = { file: new URL('./voice.onnx', import.meta.url).href, bytes: 31996187, rate: 22050, scales: [0.6, 1.2, 0.75] };
