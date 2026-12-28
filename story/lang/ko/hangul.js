// How Hangul blocks are put together and taken apart, how they sound in Latin letters, and which ones are easy to mix up.
export const FIRST = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'],
  VOWEL = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'],
  LAST = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
export const isBlock = (c) => c >= '가' && c <= '힣';
export const apart = (c) => {
  const n = c.codePointAt(0) - 0xac00;
  return [FIRST[Math.floor(n / 588)], VOWEL[Math.floor((n % 588) / 28)], LAST[n % 28]];
};
export const together = (a, v, e = '') => String.fromCodePoint(0xac00 + FIRST.indexOf(a) * 588 + VOWEL.indexOf(v) * 28 + LAST.indexOf(e));
// Whether a word ends in a consonant. That decides which form of a particle comes after it.
export const closed = (t) => {
  const c = [...t].filter(isBlock).at(-1);
  return c ? apart(c)[2] : '';
};
export const fit = (before, pair) => {
  const [a, b] = pair.split('/'),
    e = closed(before);
  if (b === undefined) return a;
  return e && !(b === '로' && e === 'ㄹ') ? a : b;
};

/* ---------- in Latin letters ---------- */
const F = 'g kk n d tt r m b pp s ss _ j jj ch k t p h'.split(' '),
  V = 'a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split(' '),
  L = ['', ...'k k k n n n t l k m l l l p l m p p t t ng t t k t p t'.split(' ')];
const SPLIT = { ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅄ: 'ㅂㅅ' },
  H = { ㅎ: '', ㄶ: 'ㄴ', ㅀ: 'ㄹ' };
// The way it is said, not the way it is written: 먹어요 is meogeoyo, and 앞니 is amni.
export function latin(t) {
  const b = [...t].filter(isBlock).map(apart);
  let out = '';
  for (let i = 0; i < b.length - 1; i++) {
    const x = b[i],
      y = b[i + 1];
    if (y[0] !== 'ㅇ') {
      if (x[2] in H && 'ㄱㄷㅈ'.includes(y[0])) {
        y[0] = { ㄱ: 'ㅋ', ㄷ: 'ㅌ', ㅈ: 'ㅊ' }[y[0]];
        x[2] = H[x[2]];
      }
      continue;
    }
    if (x[2] in H) {
      y[0] = H[x[2]] || 'ㅇ';
      x[2] = '';
    } else if (SPLIT[x[2]]) {
      y[0] = SPLIT[x[2]][1];
      x[2] = SPLIT[x[2]][0];
    } else if (x[2] && x[2] !== 'ㅇ') {
      y[0] = x[2] === 'ㅌ' && y[1] === 'ㅣ' ? 'ㅊ' : x[2] === 'ㄷ' && y[1] === 'ㅣ' ? 'ㅈ' : x[2];
      x[2] = '';
    }
  }
  b.forEach(([a, v, e], i) => {
    let f = F[FIRST.indexOf(a)].replace('_', ''),
      end = L[LAST.indexOf(e)];
    const nx = b[i + 1]?.[0],
      pe = i ? L[LAST.indexOf(b[i - 1][2])] : '';
    if (nx === 'ㄴ' || nx === 'ㅁ') end = { k: 'ng', t: 'n', p: 'm' }[end] || end;
    if (end === 'n' && nx === 'ㄹ') end = 'l';
    if (f === 'r' && (pe === 'l' || pe === 'n')) f = 'l';
    if (f === 'r' && (pe === 'm' || pe === 'ng')) f = 'n';
    if (f === 'n' && pe === 'l') f = 'l';
    out += f + V[VOWEL.indexOf(v)] + end;
  });
  return out;
}
// One piece all by itself, for the tiles.
export const soundOf = (j) => (j === 'ㅇ' ? 'ng' : V[VOWEL.indexOf(j)] || F[FIRST.indexOf(j)] || L[LAST.indexOf(j)] || '');

/* ---------- almost the same ---------- */
const A = Object.fromEntries(
    'ㄱㅋ ㄴㄷ ㄷㅌ ㄹㅁ ㅁㅂ ㅂㅍ ㅅㅈ ㅇㅎ ㅈㅊ ㅊㅈ ㅋㄱ ㅌㄷ ㅍㅂ ㅎㅇ ㄲㄸ ㄸㄲ ㅃㄸ ㅆㅉ ㅉㅆ'.split(' ').map((x) => [...x]),
  ),
  B = Object.fromEntries(
    'ㅏㅓ ㅓㅏ ㅗㅜ ㅜㅗ ㅑㅕ ㅕㅑ ㅛㅠ ㅠㅛ ㅡㅣ ㅣㅡ ㅐㅏ ㅔㅓ ㅘㅝ ㅝㅘ ㅟㅚ ㅚㅟ ㅢㅟ ㅒㅑ ㅖㅕ ㅙㅘ ㅞㅝ'
      .split(' ')
      .map((x) => [...x]),
  ),
  C = { '': 'ㅇ', ㅇ: 'ㅁ', ㅁ: 'ㄴ', ㄴ: 'ㄹ', ㄹ: 'ㄴ', ㄱ: 'ㅇ', ㅂ: 'ㅁ' };
export const cousins = (c) => {
  const [a, v, e] = apart(c),
    out = [together(a, B[v], e), together(A[a], v, e), together(a, v, C[e] ?? 'ㄹ'), together(A[a], B[v], e)];
  return [...new Set(out)].filter((x) => x !== c);
};
// Up to four blocks of nonsense that look like this word.
export function alike(t) {
  const cs = [...t],
    n = cs.filter(isBlock).length,
    out = [];
  for (let k = 0; out.length < 4 && k < 12; k++) {
    const i = (k + n - 1) % cs.length;
    if (!isBlock(cs[i])) continue;
    const q = cousins(cs[i]),
      r = q[Math.floor(k / n) % q.length],
      w = cs.map((c, j) => (j === i ? r : c)).join('');
    if (!out.includes(w) && w !== t) out.push(w);
  }
  return out;
}
