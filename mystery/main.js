// The Crusty Detective Agency.
import { adventure, loadProgress } from '../js/adventure.js';
import { CASES, NAMES } from './cases.js';
import { KINDS } from './kinds.js';
import { obj } from './objects.js';
import { h, btn, panel } from '../js/ui.js';
const store = loadProgress('mermaid-mystery/v1', { odd: 0 });
const ODD = CASES.flatMap((c) => c.beats.filter((b) => b.t === 'odd'));
adventure({
  chapters: CASES,
  feats: { boss: 'sleuth', all: 'casesdone' },
  kinds: KINDS,
  names: NAMES,
  hat: 'sleuth',
  store,
  word: 'Case',
  name: ['The Detective', 'Agency'],
  rank: 'Detective',
  sub: 'Look at everything. Believe nothing. Bring snacks.',
  titleBg: 'kelp',
  makerTitle: 'Who is the new detective?',
  ending:
    'And that is how {name} got a detective agency, a gold sign, and enough cake for a year. If something goes missing, you know who to ask.',
  badges: (p) =>
    ODD.map((b, i) => `<span class="${i < p.odd ? 'got' : ''}" title="${i < p.odd ? b.title : ''}">${obj(b.o)}</span>`).join(''),
  beats: ({ prog, keep, show1, badges }) => ({
    async odd(b) {
      const k = ODD.indexOf(b);
      if (prog.odd < k + 1) prog.odd = k + 1;
      keep();
      await show1(obj(b.o), b.title, b.text, 'to pin it to the board');
      badges();
    },
  }),
  extra: ({ prog, show, map, fill }) =>
    prog.odd
      ? [
          btn(
            'Odd clues',
            () =>
              show(
                panel(
                  'wide',
                  h('h1', {}, 'Clues that do not fit'),
                  h(
                    'div',
                    { class: 'oddboard' },
                    ODD.map((b, i) =>
                      h(
                        'div',
                        { class: 'oddcard' + (i < prog.odd ? '' : ' none') },
                        h('span', { html: i < prog.odd ? obj(b.o) : '' }),
                        h('b', {}, i < prog.odd ? b.title : '?'),
                        h('p', {}, i < prog.odd ? fill(b.text) : ''),
                      ),
                    ),
                  ),
                  btn('Back', map),
                ),
                { esc: map },
              ),
            'go soft',
          ),
        ]
      : [],
  grownups: [
    'The detective agency is about careful thinking: looking closely, putting events in order, spotting a statement that cannot be true, running fair tests, reading tables, breaking codes, and backing up an idea with proof.',
    'Some cases sound serious at first (a robbery, a kidnapping, even a "murder"), but nobody is ever hurt. Every one has a gentle, silly explanation.',
    'There is no timer and no way to lose. A wrong answer explains which clue it does not fit. After three misses, a "Show me how it works" button gives a bigger nudge.',
  ],
});
