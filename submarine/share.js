// With three or four players, some of them share a half of the puzzle. Then each of them gets only a part of that half, so that nobody is just watching.
// The puzzles themselves know nothing about this. Here is, for each of them, what there is to deal out.
// see: she cannot see what is not hers. gone: she cannot even see that there is something. do: she can see it, but only its owner can reach it. half: a picture that is cut in two.
const see = (sel, more) => ({ sel, how: 'see', ...more }),
  hold = (sel, more) => ({ sel, how: 'do', ...more }),
  half = (sel, way = 'top') => ({ sel, how: 'half', way });
const both = (...l) => ({ a: l, b: l }),
  sides = (m) => (m === 'left' || m === -1 || m === 'right' || m === 1 ? 1 : 0);
export const SPLIT = {
  panel: both(see('.wantp .gd'), hold('.pl1')),
  dress: { a: [half('.frame')], b: [hold('.wrow')] },
  heave: both(see('.tellnote b')),
  pipes: { a: [see('.pp')], b: [see('.steps1 li')] },
  keypad: { a: [see('.dk')], b: [see('.list1')] },
  sandwich: both(see('.qorder li:not(.qgone)'), hold('.qfood')),
  song: { a: [half('.sonar', 'left'), hold('.nt')], b: [see('.songs tr')] },
  leaks: { a: [hold('.gc')], b: [{ ...see('.gc.drip'), how: 'gone' }] },
  dials: { a: [see('.mch')], b: [see('.sett tr:has(td)')] },
  lights: both(hold('.split > .col:first-child .lt'), see('.split > .col:last-child .lt')),
  pump: both(hold('.qbell', { owner: (i, st, role) => st.t?.[role] })),
  maze: { a: [hold('.dr', { owner: (i) => (i === 0 || i === 3 ? 0 : 1) })], b: [half('.mapb', 'left')] },
  fuel: { a: [see('.fl')], b: [see('.rec li')] },
  lineup: both(see('.myclues li')),
  lock: both(see('.try1')),
  tiles: { a: [hold('.qtile')], b: [see('.qtile')] },
  bunks: both(see('.myclues li')),
  tubes: { a: [hold('.qtap')], b: [] },
  knot: both(hold('.qsock')),
  nod: { a: [hold('.qyes, .qno')], b: [see('.qgift')] },
  code: { a: [see('.cc:has(input)')], b: [see('.abc1 > span')] },
  spot: both(see('.qshelf')),
  ping: { a: [hold('.qboard')], b: [] },
  mind: both(see('.qfuse')),
  cargo: { a: [see('.wt')], b: [see('.sc1')] },
  cross: both(see('.qclues p')),
  noises: { a: [see('.qshell')], b: [see('.qhear')] },
  steer: { a: [hold('.qturn')], b: [half('.qsea', 'left')] },
};
// The arrow keys follow the same rule as the arrows on the screen.
export const mayDo = (kind, a, at, of) =>
  of < 2 || !['maze', 'steer'].includes(kind) || a.m === undefined || (kind === 'steer' ? (a.m > 0 ? 1 : 0) : sides(a.m)) === at;
// Marks everything that belongs to somebody else. names: who shares this half, in order. at: which of them she is. Comes back with what to say about it.
export function deal(body, kind, role, st, names, at) {
  const of = names.length;
  body.querySelectorAll('.notmine').forEach((e) => {
    e.classList.remove('notmine', 'unseen', 'held', 'gone');
    delete e.dataset.own;
  });
  body.querySelectorAll('.cutaway').forEach((e) => {
    e.classList.remove('cutaway');
    e.style.clipPath = '';
  });
  if (of < 2) return '';
  const said = new Set(),
    others = names.filter((_, i) => i !== at).join(' and ');
  for (const p of SPLIT[kind]?.[role] || []) {
    const l = [...body.querySelectorAll(p.sel)];
    if (p.how === 'half') {
      l.forEach((e) => {
        e.classList.add('cutaway');
        const a = (at / of) * 100,
          b = 100 - ((at + 1) / of) * 100;
        e.style.clipPath = p.way === 'top' ? `inset(${a}% -20px ${b}% -20px)` : `inset(-20px ${b}% -20px ${a}%)`;
      });
      if (l.length) said.add('see');
      continue;
    }
    l.forEach((e, i) => {
      const own = p.owner ? p.owner(i, st, role) : i % of;
      if (own === undefined || own === at) return;
      e.classList.add('notmine', { see: 'unseen', do: 'held', gone: 'gone' }[p.how]);
      e.dataset.own = names[own];
    });
    if (l.length > 1 || p.owner) said.add(p.how);
    else if (l.length) said.add('see');
    if (said.delete('gone')) said.add('see');
  }
  return said.has('see') && said.has('do')
    ? `${others} can see and reach the rest.`
    : said.has('see')
      ? `${others} can see the rest.`
      : said.has('do')
        ? `${others} can reach the rest.`
        : `${others} ${of > 2 ? 'are' : 'is'} in here with you.`;
}
