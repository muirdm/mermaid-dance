// What to say about pinyin that is not right (yet).
const FINALS = {
  '': 'a o e ai ei ao ou an en ang er',
  b: 'a o ai ei ao an en ang eng i iao ie ian in ing u',
  p: 'a o ai ei ao ou an en ang eng i iao ie ian in ing u',
  m: 'a o e ai ei ao ou an en ang eng i iao ie iu ian in ing u',
  f: 'a o ei ou an en ang eng u',
  d: 'a e ai ei ao ou an en ang eng i ia iao ie iu ian ing u uo ui uan un ong',
  t: 'a e ai ao ou an ang eng i iao ie ian ing u uo ui uan un ong',
  n: 'a e ai ei ao ou an en ang eng i iao ie iu ian in iang ing u uo uan ong v ve',
  l: 'a e ai ei ao ou an ang eng i ia iao ie iu ian in iang ing u uo uan un ong v ve',
  g: 'a e ai ei ao ou an en ang eng u ua uo uai ui uan un uang ong',
  k: 'a e ai ao ou an en ang eng u ua uo uai ui uan un uang ong',
  h: 'a e ai ei ao ou an en ang eng u ua uo uai ui uan un uang ong',
  j: 'i ia iao ie iu ian in iang ing u ue uan un iong',
  q: 'i ia iao ie iu ian in iang ing u ue uan un iong',
  x: 'i ia iao ie iu ian in iang ing u ue uan un iong',
  zh: 'a e i ai ei ao ou an en ang eng u ua uo uai ui uan un uang ong',
  ch: 'a e i ai ao ou an en ang eng u ua uo uai ui uan un uang ong',
  sh: 'a e i ai ei ao ou an en ang eng u ua uo uai ui uan un uang',
  r: 'e i ao ou an en ang eng u ua uo ui uan un ong',
  z: 'a e i ai ei ao ou an en ang eng u uo ui uan un ong',
  c: 'a e i ai ao ou an en ang eng u uo ui uan un ong',
  s: 'a e i ai ao ou an en ang eng u uo ui uan un ong',
  y: 'a o e ao ou an ang i in ing u ue uan un ong',
  w: 'a o ai ei an en ang eng u',
};
export const SOUNDS = new Map(Object.entries(FINALS).flatMap(([a, l]) => l.split(' ').map((b) => [a + b, [a, b]])));
const starts = new Set([...SOUNDS.keys()].flatMap((s) => [...s].map((_, i) => s.slice(0, i + 1))));
// Into syllables, as few as possible. rest: what is left over and is no syllable.
export function split(t) {
  let best = { list: [], rest: t };
  const go = (list, rest) => {
    if (rest.length < best.rest.length || (rest.length === best.rest.length && list.length < best.list.length)) best = { list, rest };
    for (let n = Math.min(6, rest.length); n > 0; n--) if (SOUNDS.has(rest.slice(0, n))) go([...list, rest.slice(0, n)], rest.slice(n));
  };
  if (t.length < 25) go([], t);
  return best;
}
// t: what she typed, only letters. w: the word it should be. all: every word there is.
export function tell(t, w, all, script = 'hans') {
  if (!t) return '';
  if (w.type.startsWith(t)) return 'Right so far. Keep going.';
  if (t.replace(/v/g, 'u') === w.type.replace(/v/g, 'u')) return 'Nearly! Type v for ü, and u for u.';
  if (t.startsWith(w.type)) return 'You had it. There is something extra at the end.';
  if (w.en.split(/[ ,;]+/).includes(t)) return 'That is English. Type the sounds of the Chinese word.';
  const other = all.find((x) => x.type === t);
  if (other) return `That is ${other[script]}${other.en.startsWith('(') ? '' : `, ${other.en}`}. Listen again.`;
  const { list, rest } = split(t),
    want = split(w.type).list;
  let i = 0;
  while (i < list.length && list[i] === want[i]) i++;
  if (rest && !starts.has(rest)) return `There is no sound “${rest}” in Chinese. Listen again.`;
  if (i) return `“${list.slice(0, i).join('')}” is right. Listen to what comes after it.`;
  if (rest) return `“${t}” is not a Chinese sound. Listen again.`;
  const [a, b] = SOUNDS.get(list[0]),
    [c, d] = SOUNDS.get(want[0]);
  if (b === d) return `Close! Listen to how it begins. It is not “${a || b}”.`;
  if (a === c) return `Close! “${a || b}” is right. Listen to what comes after it.`;
  return `“${t}” is not it. Listen again.`;
}
