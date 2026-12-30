// Who works in there, who does not belong there, and what everything costs. Numbers only; what is true about them is in book.js.
// speed: crawling. The blood is a lot faster. sight: how far it looks for trouble. bite: how much it does to a germ in a second.
export const CELLS = {
  macro: { name: 'Macrophages', one: 'Macrophage', speed: 40, r: 25, hp: 90, sight: 150, bite: 9, sample: true },
  neutro: { name: 'Neutrophils', one: 'Neutrophil', speed: 74, r: 14, hp: 20, sight: 190, bite: 11, life: 85, meals: 4 },
  plate: { name: 'Platelets', one: 'Platelet', speed: 60, r: 9, hp: 10, plug: true },
  bcell: { name: 'B cells', one: 'B cell', speed: 40, r: 17, hp: 40, sight: 300, shoots: 0.95 },
  tcell: { name: 'Killer cells', one: 'Killer cell', speed: 58, r: 16, hp: 60 },
  calmer: { name: 'Calmers', one: 'Calmer', speed: 60, r: 15, hp: 50 },
  mender: { name: 'Nerve menders', one: 'Nerve mender', speed: 52, r: 16, hp: 60, mends: 1 },
};
// What an organ can make. for: what it is good for, in very few words. work: how much oxygen it takes.
export const MAKES = {
  red: { at: 'marrow', name: 'Red cells', for: 'More oxygen for all', n: 3, sugar: 4, protein: 5, work: 7 },
  mender: { at: 'marrow', name: 'Nerve menders', for: 'Mend a torn nerve', n: 2, sugar: 8, protein: 8, work: 8, key: 'mender' },
  plate: { at: 'marrow', name: 'Platelets', for: 'Close a hole', n: 6, sugar: 4, protein: 4, work: 6, key: 'plate' },
  neutro: { at: 'marrow', name: 'Neutrophils', for: 'Fight: fast, short', n: 5, sugar: 6, protein: 5, work: 9, key: 'neutro' },
  macro: { at: 'marrow', name: 'Macrophages', for: 'Fight: slow, tough', n: 2, sugar: 10, protein: 9, work: 14, key: 'macro' },
  bcell: { at: 'node', name: 'B cells', for: 'Mark known germs', n: 3, sugar: 8, protein: 8, work: 9, needs: 'known' },
  tcell: { at: 'node', name: 'Killer cells', for: 'Find sick cells', n: 3, sugar: 8, protein: 7, work: 9, needs: 'known', key: 'tcell' },
  calmer: { at: 'node', name: 'Calmers', for: 'Calm the alarm cells', n: 3, sugar: 6, protein: 5, work: 7, key: 'calmer' },
  relay: { at: 'spine', name: 'The reflex', for: 'Act before the brain', n: 1, sugar: 10, protein: 10, work: 9, once: true, key: 'relay' },
};
// split: seconds until there are two of it. slip: how much of a bite slides off, as long as nothing sticks to it.
export const GERMS = {
  rod: { name: 'Sticklings', one: 'Stickling', r: 11, hp: 12, speed: 20, split: 25, hurt: 1.3 },
  slick: { name: 'Slicks', one: 'Slick', r: 14, hp: 16, speed: 17, split: 44, hurt: 0.9, slip: 0.99, study: true },
  sniff: { name: 'Snifflers', one: 'Sniffler', r: 7, hp: 5, speed: 34, hurt: 0, study: true },
  nest: { name: 'Slime nest', one: 'Slime nest', r: 34, hp: 190, speed: 0, brood: 19, hurt: 2.4 },
};
// One bite at a time. work: how long the gut needs for it. sugar and protein: what is in it.
export const MEALS = {
  fruit: { name: 'Sea grapes', bites: 12, work: 1, sugar: 3, protein: 0, say: 'Quick sugar, and soon gone' },
  noodle: { name: 'Kelp noodles', bites: 18, work: 1.7, sugar: 3.4, protein: 0.2, say: 'Slow sugar, but a lot of it' },
  clam: { name: 'Clams', bites: 12, work: 1.4, sugar: 0.9, protein: 3, say: 'Protein, for building cells' },
  bad: { name: 'The old clam', bites: 14, work: 1.2, sugar: 0.6, protein: 0.8, bad: true, say: 'Half price' },
  broth: { name: 'Salty broth', bites: 9, work: 0.7, sugar: 0.9, protein: 0.3, water: 3.4, say: 'Mostly water, with some salt and sugar' },
  kelp: { name: 'Raw kelp', bites: 10, work: 1.2, sugar: 0.7, protein: 0.3, fiber: true, say: 'Good germs love it' },
  soup: { name: 'Fish soup', bites: 13, work: 1.3, sugar: 2.2, protein: 1.3, say: 'A bit of both' },
};
// What gets better overnight. She only gets better at what she used.
export const NIGHT = {
  heart: { pic: ['organ', 'heart', 74], name: 'Stronger heart', say: 'Everything in the blood travels faster.', of: 1 },
  reds: { pic: ['cell', 'red', 70], name: 'More red cells', say: 'You start every day with four more of them.', of: 1 },
  mito: { pic: ['organ', 'tail', 92], name: 'Better tail engines', say: 'Every stroke needs less sugar.', of: 1 },
  marrow: { pic: ['organ', 'marrow', 80], name: 'Busier bone marrow', say: 'Everything that it makes is done sooner.', of: 2 },
  guard: { pic: ['cell', 'macro', 74], name: 'More guards', say: 'You start every day with two more macrophages.', of: 2 },
  skin: { pic: ['cell', 'plate', 66], name: 'Quicker clots', say: 'Every platelet closes more of a hole.', of: 2 },
  coat: { pic: ['organ', 'brain', 74], name: 'Better wrapped nerves', say: 'Messages travel twice as fast.', of: 3 },
  gut: { pic: ['organ', 'gut', 78], name: 'More folds in the gut', say: 'It gets more out of every bite.', of: 3 },
  liver: { pic: ['organ', 'liver', 78], name: 'Roomier liver', say: 'It can store half again as much sugar.', of: 3 },
  sharp: {
    pic: ['organ', 'node', 74],
    name: 'Sharper lymph node',
    say: 'It thinks faster, and everything that it makes is done sooner.',
    of: 4,
  },
  sneeze: {
    pic: ['organ', 'lungs', 74],
    name: 'Stronger sneezes',
    say: 'They blow out nearly everything, and she can sneeze more often.',
    of: 4,
  },
  deep: { pic: ['thing', 'air', 62], name: 'Deeper breaths', say: 'There is room for more air in her lungs.', of: 4 },
  pals: { pic: ['cell', 'pal', 66], name: 'Happy good germs', say: 'They help the gut to get more out of every bite.', of: 5 },
  rind: { pic: ['organ', 'skin', 74], name: 'Tougher skin', say: 'Holes in it start out smaller.', of: 5 },
  pack: { pic: ['thing', 'sugar', 58], name: 'Fuller cupboards', say: 'She starts every day with more sugar and protein.', of: 5 },
  used: { pic: ['cell', 'alarm', 74], name: 'Guards that remember', say: 'Alarm cells know the dust, and make less of a fuss.', of: 6 },
  wide: { pic: ['organ', 'lungs', 74], name: 'Wider airways', say: 'Swelling does not shut them so quickly.', of: 6 },
  long: { pic: ['organ', 'tail', 92], name: 'Longer strokes', say: 'Every stroke takes her farther.', of: 6 },
  spleen: { pic: ['cell', 'red', 70], name: 'Bigger spleen', say: 'There are four more red cells in it when she needs them.', of: 7 },
  sour: { pic: ['organ', 'tail', 92], name: 'Tougher tail', say: 'It is ready for the next sprint much sooner.', of: 7 },
  slow: { pic: ['organ', 'heart', 74], name: 'Thriftier heart', say: 'Holding her breath uses up less air.', of: 7 },
};
