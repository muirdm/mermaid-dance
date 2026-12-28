// Opaline's Potion Shop.
import { adventure, loadProgress } from '../js/adventure.js';
import { SHOP, NAMES } from './shop.js';
import { KINDS } from './kinds.js';
import { itemSVG } from '../js/creatures.js';
import { h, btn } from '../js/ui.js';
const store = loadProgress('mermaid-math/v1', { stars: 0, served: 0 });
// Skills, for the grown-ups page.
const SKILLS = [
  ['Times tables', ['stones1', 'imps1', 'cut1', 'imps2', 'stonesx', 'cut2', 'imps3', 'stones25', 'imps4', 'stones2']],
  [
    'Fractions',
    ['halffull', 'firstpour', 'bigbottom', 'snip', 'twins', 'mixjugs', 'leftinjar', 'overone', 'goldie', 'mistake1', 'mistake2'],
  ],
  ['Algebra', ['x1', 'x2', 'x3', 'x4', 'grumble1', 'grumble2', 'zaza', 'dawn3']],
  ['Scaling, area and division', ['bigger', 'smaller', 'barrel', 'seaweed', 'jars', 'bathtub', 'bertha', 'dawn1', 'dawn2']],
  ['Money and decimals', ['change', 'dots', 'dial', 'fewest', 'giggle', 'sharebill', 'hagglemath']],
  ['Word problems', ['night1', 'night2', 'night4', 'night6', 'fizzwick', 'cauldron']],
];

adventure({
  chapters: SHOP,
  feats: { row: 'flawless', boss: 'cleanboss', all: 'mathdone' },
  kinds: KINDS,
  names: NAMES,
  hat: 'apprentice',
  store,
  word: 'Chapter',
  name: ["Opaline's", 'Potion Shop'],
  rank: 'Master',
  sub: 'Mix it right, or somebody turns into a teapot.',
  titleBg: 'grotto',
  light: true,
  makerTitle: 'Who is the new apprentice?',
  ending: 'And that is how {name} woke up a whole kingdom, with a big spoon and some very careful math. The shop is open whenever you are.',
  badges: (p) => SHOP.map((_, i) => `<span class="${i < p.stars ? 'got' : ''}">${itemSVG('potion')}</span>`).join(''),
  beats: ({ prog, keep, show1, badges }) => ({
    async star(b, ctx) {
      prog.stars = Math.max(prog.stars, ctx.ch + 1);
      keep();
      await show1(itemSVG('badge'), 'A gold star', b.text);
      badges();
    },
  }),
  // Keep the shop open: an endless line of customers, leaning toward whatever has been tricky.
  extra: ({ prog, one, LEVELS }) => {
    const pool = LEVELS.filter((l) => prog.solved[l.id] && l.make && !l.rounds);
    if (pool.length < 4) return [];
    let last = null;
    const next = () => {
      const w = pool
        .filter((l) => l.id !== last)
        .map((l) => [l, Math.pow(Math.random(), 1 / (1 + Math.min(4, prog.misses[l.id] || 0)))])
        .sort((a, b) => b[1] - a[1])[0][0];
      last = w.id;
      one(w, {
        where: `Open shop. Customers served: ${prog.served}`,
        then: () => {
          prog.served++;
          store.keep();
          next();
        },
      });
    };
    return [btn('Practice', next, 'go soft')];
  },
  grownups: [
    'The potion shop covers the main ideas of fourth grade math: times tables, fractions, early algebra, multiplying and dividing, area and perimeter, decimals and money, and word problems that take several steps.',
    'Most puzzles pick new numbers every time she comes back to them. A wrong answer has a silly result and a clue, never a penalty. After three misses, a "Show me how it works" button walks through it, and then she gets a fresh set of numbers.',
    'Times tables come up in every chapter, but not as a quiz: she crosses stepping stones, matches cards with gremlins, and cuts big sums into easier ones.',
    'In word problems she chooses which numbers to use and what to do with them, and works out each step herself. Scrap paper is a good idea.',
  ],
  report: (p) =>
    h(
      'div',
      {},
      h('h2', {}, 'By topic'),
      h(
        'table',
        {},
        h('tr', {}, h('th', {}, 'Topic'), h('th', {}, 'Solved'), h('th', {}, 'Needed extra tries')),
        ...SKILLS.map(([n, ids]) =>
          h(
            'tr',
            {},
            h('td', {}, n),
            h('td', {}, `${ids.filter((i) => p.solved[i]).length} of ${ids.length}`),
            h('td', {}, String(ids.filter((i) => p.misses[i]).length)),
          ),
        ),
      ),
    ),
});
