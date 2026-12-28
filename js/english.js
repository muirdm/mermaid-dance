// How English is said: words to sounds, for the voices that cannot read. Most of it is a long list. What is not in the list is guessed from the spelling.
const ONES =
    'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(
      ' ',
    ),
  TENS = '- - twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
export const number = (n) =>
  n < 20
    ? ONES[n]
    : n < 100
      ? TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : '')
      : n < 1000
        ? `${ONES[Math.floor(n / 100)]} hundred${n % 100 ? ` and ${number(n % 100)}` : ''}`
        : n < 1e6
          ? `${number(Math.floor(n / 1000))} thousand${n % 1000 ? `${n % 1000 < 100 ? ' and' : ''} ${number(n % 1000)}` : ''}`
          : String(n)
              .split('')
              .map((d) => ONES[+d] || '')
              .join(' ');
// Signs and figures become words.
export const plain = (t) =>
  String(t)
    .replace(/[’‘]/g, "'")
    .replace(/(\d),(\d{3})\b/g, '$1$2')
    .replace(/(\d+)\s*[×x]\s*(?=\d)/g, '$1 times ')
    .replace(/(\d)\s*\+\s*(?=\d)/g, '$1 plus ')
    .replace(/(\d)\s*[−–-]\s*(?=\d)/g, '$1 minus ')
    .replace(/(\d)\s*=\s*/g, '$1 equals ')
    .replace(/(\d)%/g, '$1 percent')
    .replace(/&/g, ' and ')
    .replace(/\d+/g, (n) => ` ${number(+n)} `)
    .replace(/\s+/g, ' ')
    .replace(/ ([.,!?;:])/g, '$1')
    .trim();
// One sentence at a time, so that the first can be heard while the next is still being made. Very short ones stay together.
export function sentences(t) {
  const out = [];
  for (const s of plain(t).match(/[^.!?…]+[.!?…]*["”)]*\s*/g) || []) {
    const x = s.trim();
    if (!/[a-z]/i.test(x)) continue;
    if (out.length && (out.at(-1).length < 14 || x.length < 8)) out[out.length - 1] += ` ${x}`;
    else out.push(x);
  }
  return out;
}

const LET = {
    tch: 'ʧ',
    sch: 'sk',
    igh: 'I',
    eigh: 'A',
    augh: 'ɔː',
    ough: 'Q',
    ee: 'iː',
    ea: 'iː',
    oo: 'uː',
    ou: 'W',
    ow: 'W',
    oi: 'Y',
    oy: 'Y',
    ai: 'A',
    ay: 'A',
    oa: 'Q',
    au: 'ɔː',
    aw: 'ɔː',
    ew: 'juː',
    ie: 'iː',
    ue: 'uː',
    er: 'ə',
    or: 'ɔː',
    ar: 'ɑː',
    ir: 'ɜː',
    ur: 'ɜː',
    ch: 'ʧ',
    sh: 'ʃ',
    th: 'θ',
    ph: 'f',
    wh: 'w',
    ck: 'k',
    ng: 'ŋ',
    qu: 'kw',
    kn: 'n',
    wr: 'ɹ',
    a: 'a',
    b: 'b',
    c: 'k',
    d: 'd',
    e: 'ɛ',
    f: 'f',
    g: 'ɡ',
    h: 'h',
    i: 'ɪ',
    j: 'ʤ',
    k: 'k',
    l: 'l',
    m: 'm',
    n: 'n',
    o: 'ɒ',
    p: 'p',
    q: 'k',
    r: 'ɹ',
    s: 's',
    t: 't',
    u: 'ʌ',
    v: 'v',
    w: 'w',
    x: 'ks',
    y: 'i',
    z: 'z',
  },
  LONG = { a: 'A', e: 'iː', i: 'I', o: 'Q', u: 'uː' };
export function guess(w) {
  let out = '',
    i = 0;
  const m = /^(.*[^aeiou])?([aeiou])([^aeiouwxy])e$/.exec(w),
    cut = m ? w.length - 1 : w.length;
  while (i < cut) {
    if (w[i] === w[i + 1] && !/[aeiou]/.test(w[i])) {
      i++;
      continue;
    }
    if (m && i === cut - 2 && LONG[w[i]]) {
      out += LONG[w[i]];
      i++;
      continue;
    }
    const n = [4, 3, 2, 1].find((k) => i + k <= cut && LET[w.slice(i, i + k)]);
    if (!n) {
      i++;
      continue;
    }
    out += LET[w.slice(i, i + n)];
    i += n;
  }
  const v = out.search(/[aeiouAIOQWYɛɪɒʌəɔɑɜ]/);
  return v < 0 ? out : `${out.slice(0, v)}ˈ${out.slice(v)}`;
}
// list: "\nword sounds\nword sounds\n…"
export function speller(list) {
  const known = new Map([['a', 'ɐ']]),
    find = (w) => {
      if (known.has(w)) return known.get(w);
      const i = list.indexOf(`\n${w} `);
      const s = i < 0 ? null : list.slice(i + w.length + 2, list.indexOf('\n', i + 1));
      known.set(w, s);
      return s;
    };
  const ends = (s) => (/[ptkfθ]$/.test(s) ? 's' : /[szʃʒʧʤ]$/.test(s) ? 'ɪz' : 'z');
  function word(w) {
    const s = find(w);
    if (s) return s;
    let m;
    if ((m = /^(.+?)'?s$/.exec(w)) && find(m[1])) return find(m[1]) + ends(find(m[1]));
    if ((m = /^(.+?)(?:(.)\2)?ing$/.exec(w))) {
      const b = find(m[1] + (m[2] || '')) || find(`${m[1]}e`);
      if (b) return `${b}ɪŋ`;
    }
    if ((m = /^(.+)y$/.exec(w)) && find(m[1])) return `${find(m[1])}i`;
    if ((m = /^(.+)ed$/.exec(w)) && find(m[1]))
      return find(m[1]) + (/[td]$/.test(find(m[1])) ? 'ɪd' : /[pkfsʃʧθ]$/.test(find(m[1])) ? 't' : 'd');
    for (let i = w.length - 3; i > 2; i--) if (find(w.slice(0, i)) && find(w.slice(i))) return find(w.slice(0, i)) + find(w.slice(i));
    return guess(w);
  }
  return (t) =>
    (
      plain(t)
        .toLowerCase()
        .match(/[a-z']+|[.,!?;:…—“”"()]/g) || []
    )
      .reduce((s, x) => {
        if (/^[a-z']/.test(x)) {
          const w = x.replace(/^'+|'+$/g, '');
          return w ? `${s}${s ? ' ' : ''}${word(w)}` : s;
        }
        return s + x;
      }, '')
      .replace(/^[.,!?;: ]+/, '');
}
