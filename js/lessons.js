// What gets taught, in which order, and which finger does it.
export const LESSONS = [
  { id: 'fj', keys: ['f', 'j'] },
  { id: 'dk', keys: ['d', 'k'] },
  { id: 'sl', keys: ['s', 'l'] },
  { id: 'a', keys: ['a'] },
  { id: 'ei', keys: ['e', 'i'] },
  { id: 'gh', keys: ['g', 'h'] },
  { id: 'ru', keys: ['r', 'u'] },
  { id: 'ty', keys: ['t', 'y'] },
  { id: 'ow', keys: ['o', 'w'] },
  { id: 'nm', keys: ['n', 'm'] },
  { id: 'cp', keys: ['c', 'p'] },
  { id: 'vb', keys: ['v', 'b'] },
  { id: 'xzq', keys: ['x', 'z', 'q'] },
  { id: 'shift', keys: ['Shift'], shift: true },
  { id: 'punct', keys: ['.', ',', '?', "'"], punct: true },
];
export const LESSON = Object.fromEntries(LESSONS.map((l) => [l.id, l]));
export const PEARLS = LESSONS.slice(0, 13).flatMap((l) => l.keys); // 26 letters in the order they wake up

// Fingers 0-7 = left pinky .. right pinky, 8 = thumb.
export const FINGER_NAMES = [
  'left pinky',
  'left ring finger',
  'left middle finger',
  'left pointer finger',
  'right pointer finger',
  'right middle finger',
  'right ring finger',
  'right pinky',
  'thumb',
];
const F = {};
['qaz', 'wsx', 'edc', 'rfvtgb', 'yhnujm', 'ik,', 'ol.', "p;/'"].forEach((s, i) => [...s].forEach((c) => (F[c] = i)));
F[' '] = 8;
F['?'] = 7;
export const fingerOf = (ch) => F[ch.toLowerCase()];
export const isUpper = (ch) => /[A-Z]/.test(ch);
export const needsShift = (ch) => isUpper(ch) || ch === '?';

export function allowed(ch, learned) {
  if (ch === ' ') return true;
  if (isUpper(ch)) return learned.has('Shift') && learned.has(ch.toLowerCase());
  return learned.has(ch);
}

export const WORDS = `
ask all fall sad dad lad lass salad flask add as alas dads falls asks salads flasks lads adds fad
sea seal sail side slide like life leaf idea kiss lake field feel feed safe said sell desk ladle jelly silk disk skies ideas slides seals sails leaf deal lead fed led sled lid kid kids else seek skill fills jade dive aside
fish shell giggle hide high glad flag he she his has had half shelf glass sigh light hill hall egg eggs leg legs shake flash seashell geese glide ledge dish leash jiggle eggshell sledge
rule surf shark sugar sure hug read hear her here ride rise fire red ear free friar rug rude share dear siren rush rise large urge huge jar gull ruffle usual squid girl hurrah shrug ruler
the they treasure turtle yes tail stay try hurry tea tiny year that this there their first starfish jellyfish street tidy tasty eat let yet true sturdy eighty itself sky lighthouse gift trust thirsty
who how follow show go you your glow would water hello flower yellow would wow low slow good look wool fellow road tower throw wish would world oyster hollow window shower wide
mermaid moon friend swim name and noon mom man now sun sunny shimmer morning animal lemon music magic nine moonlight diamond swimming island anemone golden lantern shining humming marmalade tomorrow
pearl dance dolphin princess cave castle cup cake pancake crown palace pirate octopus spark secret splash deep ship coral captain clap picnic popcorn scallop puddle cupcake penguin
bubble brave crab blue very big rainbow bubbles beach above river waves believe bump boat barnacle birthday vanish silver bright number bravely love ribbon
fox fizz quiz quiet quick jazz zigzag puzzle queen six box fix quartz lazy dizzy zebra wax exit extra squeeze squeak mix buzz cozy fuzzy quack prize
`
  .trim()
  .split(/\s+/)
  .filter((w, i, a) => a.indexOf(w) === i);

export const PATTERNS = (keys, r = Math.random) =>
  Array.from({ length: 6 }, (_, i) =>
    Array.from({ length: 3 }, (_, j) => keys[(i + j * (1 + (i % 2)) + Math.floor(r() * 2)) % keys.length]).join(''),
  );

const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const recent = [];

// Adaptive word picker: favours the keys this child finds hardest right now.
export function pickWords(learned, n, { focus = [], weak = () => 0, maxLen = 9 } = {}) {
  const can = WORDS.filter((w) => w.length <= maxLen && [...w].every((c) => learned.has(c)));
  let pool = can.filter((w) => !recent.includes(w));
  if (pool.length < n * 2) pool = can;
  if (!pool.length) return PATTERNS([...learned].filter((k) => k.length === 1)).slice(0, n);
  const scored = pool
    .map((w) => {
      let s = 1;
      for (const c of new Set(w)) {
        s += weak(c) * 6;
        if (focus.includes(c)) s += 7;
      }
      return [w, Math.pow(Math.random(), 1 / s)];
    })
    .sort((a, b) => b[1] - a[1]);
  const out = scored.slice(0, n).map((x) => x[0]);
  while (out.length < n) out.push(out[Math.floor(Math.random() * out.length)] || 'fj');
  recent.push(...out);
  while (recent.length > 40) recent.shift();
  return shuffle(out);
}

const mixRow = (keys, len) => {
  const o = [];
  while (o.length < len) {
    const c = keys[Math.floor(Math.random() * keys.length)];
    const L = o.length;
    if (L > 1 && o[L - 1] === c && o[L - 2] === c && keys.length > 1) continue;
    o.push(c);
  }
  return o.join('');
};

const FRIENDS = ['Biscuit', 'Duncan', 'Otto', 'Norman', 'Evie', 'Puck', 'Zaza', 'Glimmer', 'Granny Moss', 'Mr Pinch'];
const NOTES = ['Hello, sea.', 'Who is there?', "It's me.", "Don't worry.", 'Swim, swim, swim.', 'Where are we?', "We're lost, sort of."];

// Something silly to type as soon as the letters for it are there. Each one uses the new letters a lot.
export const LINES = {
  a: ['ask a sad lad', 'all dads fall', 'a salad falls', 'dad adds salsa', 'a lass asks a lad'],
  ei: ['a seal likes a leaf', 'all seals like kale', 'i said feed a seal', 'jake sells eels', 'life is a slide', 'a silk eel is ideal'],
  gh: ['he had half a fish', 'fish legs jiggle', 'she has a high shelf', 'he hides all his eggs', 'she is glad his flag fell'],
  ru: ['her red rug is huge', 'sharks hug her here', 'he uses real sugar', 'a rude shark shares fries', 'her fur is full'],
  ty: [
    'the turtle ate that hat',
    'yes the fat fish is thirsty',
    'they hurry at eight',
    'let the shy turtle eat jelly',
    'try that tasty tart',
  ],
  ow: ['who would throw a shoe', 'our owl lost two toes', 'show us the yellow toilet', 'we owe you two eggs', 'how slow would you go'],
  nm: ['my mom met nine tiny men', 'norman snores all night long', 'the moon wants more lemon', 'no ninja minds my melon'],
  cp: [
    'pick up the purple cup',
    'a polite carp can clap',
    'please pet the cupcake',
    'pirates nap in the palace',
    'a couple of cats copy a crop',
  ],
  vb: ['bring back my bubble bath', 'seven brave crabs live above', 'never bribe a very big bear', 'a beaver has a big vest'],
  xzq: ['a fuzzy fox is dizzy', 'the queen fixed a quiet squeak', 'six lazy zebras quiz a fox', 'quick squids mix pizza'],
};
// Little pieces of words, the new letters next to ones she knows: "fa jas lak".
export const pieces = (keys, old, n) => {
  const vow = [...old, ...keys].filter((c) => 'aeiou'.includes(c)),
    any = [...new Set([...old, ...keys])],
    one = (l) => l[Math.floor(Math.random() * l.length)];
  return Array.from({ length: n }, (_, i) => {
    const k = keys[i % keys.length],
      v = vow.length ? one(vow) : one(any),
      o = one(any);
    return 'aeiou'.includes(k) ? one([o + k, k + o, o + k + one(any)]) : one([k + v, v + k, k + v + o, o + v + k]);
  });
};
// One lesson = find the key, mix the pair, blend with old keys, then little pieces, real words, a silly line, and more words.
export function buildLesson(lesson, learnedBefore, { short = false, weak } = {}) {
  const k = lesson.keys;
  if (lesson.shift)
    return [
      { kind: 'bubbles', text: short ? 'FJ' : 'FJDK', tip: 'Hold Shift with one hand. Press the letter with the other.' },
      { kind: 'bubbles', text: short ? 'aAlL' : 'aAlLsSkK', tip: 'Big, then small. Let go of Shift for the small ones.' },
      { kind: 'words', words: shuffle(FRIENDS).slice(0, short ? 3 : 5), tip: 'Names of friends always start big.' },
    ];
  if (lesson.punct)
    return [
      {
        kind: 'bubbles',
        text: short ? '.,.,' : '..,,.,',
        tip: 'Comma is your middle finger. Period is your ring finger. Both reach down.',
      },
      {
        kind: 'bubbles',
        text: short ? "''??" : "''?''?",
        tip: 'The question mark needs Shift. The apostrophe is next door to your right pinky.',
      },
      { kind: 'words', words: shuffle(NOTES).slice(0, short ? 3 : 4), tip: 'Now whole little notes.' },
    ];
  const learned = new Set([...learnedBefore, ...k]);
  const old = [...learnedBefore].filter((c) => c.length === 1);
  const steps = [];
  k.forEach((c) => steps.push({ kind: 'bubbles', find: c, text: c.repeat(short ? 3 : 5) }));
  if (k.length > 1) steps.push({ kind: 'bubbles', text: mixRow(k, short ? 6 : 10), tip: 'Now mix them up.' });
  if (old.length)
    steps.push({
      kind: 'bubbles',
      text: mixRow([...k, ...k, ...shuffle(old).slice(0, 3)], short ? 8 : 12),
      tip: 'And some old friends too.',
    });
  const words = WORDS.filter((w) => w.length < 8 && [...w].every((c) => learned.has(c)) && k.some((c) => w.includes(c)));
  if (old.length) steps.push({ kind: 'words', words: pieces(k, old, short ? 4 : 7), tip: 'Little pieces of words.' });
  if (words.length >= 4) {
    steps.push({ kind: 'words', words: pickWords(new Set(learned), short ? 4 : 7, { focus: k, weak, maxLen: 7 }), tip: 'Real words now!' });
    const L = LINES[lesson.id];
    if (L) {
      const two = shuffle(L);
      steps.push({ kind: 'words', words: two[0].split(' '), tip: 'A silly one!' });
      if (!short) {
        steps.push({ kind: 'words', words: pickWords(new Set(learned), 6, { focus: k, weak }), tip: 'More words.' });
        steps.push({ kind: 'words', words: two[1].split(' '), tip: 'And one more silly one.' });
      }
    }
  } else
    steps.push({
      kind: 'words',
      words: PATTERNS([...learned].filter((c) => c.length === 1)).slice(0, short ? 3 : 4),
      tip: 'Little songs for your fingers.',
    });
  // Chance gives one letter less than the other now and then. Nobody learns a key from ten times.
  const row = steps.filter((q) => q.kind === 'bubbles').at(-1);
  if (!short)
    for (const c of k) {
      let n = steps.reduce((a, q) => a + (q.words ? q.words.join('') : q.text).split(c).length - 1, 0);
      for (; n < 12; n++) {
        const i = Math.floor(Math.random() * (row.text.length + 1));
        row.text = row.text.slice(0, i) + c + row.text.slice(i);
      }
    }
  return steps;
}
// Not quite there with a letter yet? A little more of just that one, and never the same way twice in a row.
export function bonusRow(key, learned, i) {
  const words = WORDS.filter((w) => w.length < 7 && w.includes(key) && [...w].every((c) => learned.has(c))),
    old = [...learned].filter((c) => c.length === 1 && c !== key),
    way = i % 3;
  if (way === 1 && words.length >= 4) return { kind: 'words', words: shuffle(words).slice(0, 4), tip: `Words with ${key.toUpperCase()}.` };
  if (way === 2 && old.length) return { kind: 'words', words: pieces([key], old, 5), tip: 'Little pieces, nice and slow.' };
  return {
    kind: 'bubbles',
    text: mixRow([key, key, ...shuffle(old).slice(0, 2)], 8),
    tip: `A bit more ${key.toUpperCase()}, nice and slow.`,
  };
}
