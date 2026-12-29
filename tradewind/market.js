// What things cost, in every harbor, on every day. It follows from the captain's own number (seed), so every captain has a world of her own, and yesterday stays what it was.
// Four things move a price: how far it is from where the stuff grows, the time since the harvest, what people talk about, and the captain herself, if she buys or sells a lot at once.
import { PORTS, GOODS, RARE, itemOf, yearDay, midMonth } from './world.js';
import { far } from './far.js';

export const hash = (...a) => {
  let h = 2166136261;
  for (const c of a.join('|')) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
export const MAKERS = {};
for (const p in PORTS) for (const g of PORTS[p].makes) (MAKERS[g] ||= []).push(p);
// 0.5 where it is made, almost 2 on the other side of the world.
const placed = {};
export function place(p, g) {
  const k = `${p}/${g}`;
  if (placed[k]) return placed[k];
  const d = Math.min(...MAKERS[g].map((q) => far(p, q))),
    wants = PORTS[p].wants.includes(g);
  return (placed[k] = d === 0 ? 0.5 : (0.7 + 1.4 * (1 - Math.exp(-d / 5200))) * (wants ? 1.28 : 0.92));
}
// Cheap right after the harvest, and then a little dearer every month, until the next one.
export function season(g, day) {
  const c = GOODS[g].crop;
  if (c === undefined) return 1;
  const m = ((yearDay(day) - midMonth(c) + 365) % 365) / 365;
  return m > 0.92 ? 1.5 - ((m - 0.92) / 0.08) * 0.82 : 0.68 + 0.82 * Math.pow(m / 0.92, 1.15);
}
const smooth = (seed, k, day, period) => {
  const x = day / period,
    i = Math.floor(x),
    f = x - i,
    e = f * f * (3 - 2 * f),
    a = hash(seed, k, i),
    b = hash(seed, k, i + 1);
  return (a + (b - a) * e) * 2 - 1;
};

/* ---------- what people talk about ---------- */
const EVERY = 34;
const FAIL = {
  oil: 'Beetles are eating the olive trees',
  cork: 'The cork oaks need a year of rest',
  cod: 'The cod went somewhere else this year',
  grain: 'It has not rained on the wheat for months',
  cotton: 'Little worms are in the cotton',
  dates: 'A sandstorm shook the dates off the palms',
  peanuts: 'Somebody dug up the peanuts. It was monkeys',
  cocoa: 'The cocoa trees caught a mold',
  rooibos: 'A fire went through the rooibos mountains',
  cloves: 'A storm knocked down the clove trees',
  coffee: 'Frost got the coffee',
  rice: 'The rice fields are flooded, and not in the good way',
  pepper: 'The pepper vines have a disease',
  cinnamon: 'The cinnamon peelers want better pay, and they are right',
  tea: 'Hail fell on the tea gardens',
  nutmeg: 'Pigeons ate the nutmeg harvest',
  silk: 'The silkworms are not hungry, and nobody knows why',
  wool: 'The sheep shearers have gone surfing',
  honey: 'The bees have moved out',
  vanilla: 'The vanilla flowers opened on a holiday, and nobody was there',
  sugar: 'A hurricane flattened the sugarcane',
  potatoes: 'The potatoes turned black in the ground',
  alpaca: 'The alpacas refuse haircuts',
  ice: 'It is a warm winter, and the ponds do not freeze',
  syrup: 'The maple trees are giving nothing but water',
};
const TALK = Object.keys(GOODS),
  CITY = Object.keys(PORTS).filter((p) => !PORTS[p].hidden);
const made = {};
export function newsItem(seed, k) {
  const id = `${seed}/${k}`;
  if (made[id]) return made[id];
  const r = (n) => hash(seed, 'news', k, n),
    start = Math.round(k * EVERY + r('t') * 20),
    g = TALK[Math.floor(r('g') * TALK.length)],
    p = CITY[Math.floor(r('p') * CITY.length)],
    x = r('kind'),
    name = GOODS[g].name.toLowerCase(),
    n = { k, start, g, lie: r('lie') < 0.22, by: 1, long: 130 };
  if (x < 0.42 && FAIL[g])
    Object.assign(n, { kind: 'fail', by: 1.65 + r('by') * 0.35, long: 200, text: `${FAIL[g]}. ${GOODS[g].name} will get expensive.` });
  else if (x < 0.62) Object.assign(n, { kind: 'glut', by: 0.6, text: `Everybody is selling ${name}. The price is about to fall.` });
  else if (x < 0.86 && !PORTS[p].makes.includes(g))
    Object.assign(n, {
      kind: 'mad',
      at: p,
      by: 1.85 + r('by') * 0.4,
      long: 110,
      text: `People in ${PORTS[p].name} have gone mad for ${name}. They pay almost anything.`,
    });
  else
    Object.assign(n, {
      kind: 'build',
      at: p,
      g: 'timber',
      by: 2.1,
      long: 120,
      text: `${PORTS[p].name} is building a hundred new boats. They need timber.`,
    });
  return (made[id] = n);
}
// How strongly it moves the price today, 0 to 1.
const force = (n, day) => {
  if (n.lie) return 0;
  const t = day - n.start;
  return t < 0 || t > n.long ? 0 : Math.min(1, t / 9, (n.long - t) / 45);
};
export function talked(seed, p, g, day) {
  let f = 1;
  for (let k = Math.max(0, Math.floor((day - 240) / EVERY)); k <= Math.floor(day / EVERY); k++) {
    const n = newsItem(seed, k);
    if (n.g !== g || (n.at && n.at !== p)) continue;
    f *= 1 + (n.by - 1) * force(n, day);
  }
  return f;
}
// What is heard in this harbor today. sure: it has happened. Before that, it is only talk, and about one in five is not true.
export function newsAt(seed, p, day) {
  const out = [];
  for (let k = Math.max(0, Math.floor((day - 100) / EVERY)); k <= Math.floor((day + 45) / EVERY); k++) {
    const n = newsItem(seed, k),
      t = day - n.start;
    if (t < -40 || t > 70 || hash(seed, 'hears', p, k) > 0.72) continue;
    if (n.lie && t >= 0) {
      if (t < 25) out.push({ ...n, sure: true, text: `It was not true: “${n.text.split('. ')[0]}.” Somebody made it up.` });
    } else out.push({ ...n, sure: t >= 0 });
  }
  return out.sort((a, b) => b.start - a.start).slice(0, 4);
}

/* ---------- the price ---------- */
// The price in the middle, before anybody bargains. push: what the captain has done to it herself.
export function mid(seed, p, g, day) {
  if (RARE[g])
    return (
      RARE[g].base * (p === RARE[g].at ? 0.8 : 1.25 + 0.4 * hash(seed, 'rare', p, g)) * (1 + 0.12 * smooth(seed, `${p}/${g}`, day, 90))
    );
  const G = GOODS[g],
    w = place(p, g),
    crop = G.crop !== undefined,
    // far away, a harvest is felt less
    s = 1 + (season(g, day) - 1) * (w < 0.6 ? 1 : 0.55),
    m =
      1 +
      (crop ? 0.09 : 0.2) * smooth(seed, g, day, crop ? 80 : 140) +
      0.09 * smooth(seed, `${p}/${g}`, day, 60) +
      0.1 * (hash(seed, 'taste', p, g) - 0.5);
  let v = G.base * w * s * m * talked(seed, p, g, day);
  // Nobody needs ice where it is cold.
  if (g === 'ice' && w > 0.6) v *= Math.max(0.35, 1.9 - Math.abs(PORTS[p].at[1]) / 26);
  return v;
}
export const deep = (g) => 0.0045 + Math.min(0.01, itemOf(g).base * 0.000035); // one crate more, and the price moves by this much
export const goodsAt = (p) => [...PORTS[p].makes, ...PORTS[p].wants];
