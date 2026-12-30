// The mini reef: a pal from Merpal rides along and helps in its own way. What each family can do, and how much. No screen in here.
// n: 1, 2 or 3, for how far it has grown. Whoever cannot grow counts as 2.
export const POWERS = {
  fast: { name: 'Pulls the ship', say: (n) => `The ship is ${n * 4}% faster.`, on: 'swims in front of the ship and pulls.' },
  calm: {
    name: 'Pushes when there is no wind',
    say: (n) => `Even without wind you make about ${1 + n} knots.`,
    on: 'pushes from behind. Slowly, but it pushes.',
  },
  storm: { name: 'Calms the storm', say: (n) => `Storms do ${n * 20}% less damage.`, on: 'talks to the storm until it feels a bit silly.' },
  cold: { name: 'Keeps the hold cold', say: (n) => `Ice lasts ${n + 1} times as long.` },
  armor: { name: 'Holds the shield', say: (n) => `Cannonballs do ${n * 15}% less damage to you.` },
  hull: { name: 'Eats what grows on the hull', say: (n) => `Between repairs, the hull lasts ${n + 1} times as long. Shipworms stay away.` },
  way: { name: 'Knows the way', say: () => 'You always know where you are, and never get lost.' },
  price: { name: 'Bargains', say: (n) => `You buy and sell ${n}% better. But pirates come more often.` },
  guard: {
    name: 'Guards the cargo',
    say: (n) => `If pirates come aboard, they get ${n * 20}% less.`,
    on: 'has bitten somebody. They leave earlier than planned.',
  },
  food: { name: 'Helps in the kitchen', say: (n) => `The food lasts ${n * 8}% longer.` },
  fresh: { name: 'Grows something fresh', say: (n) => `It takes ${n * 12} days longer until anybody gets scurvy.` },
  heal: { name: 'Takes care of the sick', say: (n) => `Sick sailors get well ${n + 1} times as fast.` },
  guns: { name: 'Loads the cannons', say: (n) => `The cannons are ready ${n * 15}% faster.` },
  cheer: { name: 'Sings and tells jokes', say: (n) => `The sailors are happy with ${n * 8}% less pay.` },
  room: { name: 'Carries a part of the cargo', say: (n) => `There is room for ${n * 3} more crates.` },
  soft: { name: 'Catches what falls', say: () => 'Glass and porcelain never break in a storm.' },
  truth: { name: 'Knows what is true', say: () => 'In the harbor office, it shakes its head at every rumor that is made up.' },
};
// power: the families, in the order in which they grow. A/B: it can become one or the other.
const WHO = {
  fast: 'zipfin zoomarlin, swizzle twirlwhal maelstorn, sugarfin flossodon, carouseahorse, leviathumb leviateen leviatitan',
  calm: 'puffloon zeppuffer, flapjack grandmanta/stingrrr, kettlefish boilossus bouillabossus, ebb neaptune, flo floodlight',
  storm: 'nimbuluga, tempestra, blubbin blubbaron',
  cold: 'snobble walrumble woolrus, squidsicle krakone, penguppy emperorca',
  armor: 'nook chestnook cannook, pinchip bunkrab/haymakrab, rustacean',
  hull: 'barnabee honeycomber, tinnow tintanic',
  way: 'lanternip anglermore anglermost, auroray, clockle grandclockle, nautilost navigautilus',
  price: 'dubloom bullionaire',
  guard: 'mimiclam, bottleboo shipwraith armadoom, urchip urchief, swashduckling quackbeard commodrake',
  food: 'kernelet colonelpop, crabapple',
  fresh: 'islet archipelago, leafling verdragoon jadragoon, wriggle wrigglewood',
  heal: 'nudgie nudgebranch/shovebranch, glimmet chandelly chandeluxe',
  guns: 'shrimpish shrimpressive, fizzle crackeel thundereel, ohmlet ohmega ohmnipotent, matchstickle blazeback, embermone volcanemone, finix',
  cheer: 'jukebass, jestrimp harlequake',
  room: 'yakelp',
  soft: 'splodge splotopus/octopaint magnumoctopus, kaleidoscallop',
  truth: 'methusail',
};
export const HELP = {};
for (const [power, s] of Object.entries(WHO))
  for (const fam of s.split(', ')) {
    const L = fam.split(' ');
    L.forEach((g, i) => g.split('/').forEach((k) => (HELP[k] = [power, L.length === 1 ? 2 : i + 1])));
  }
// Two of the same kind help a bit more than one, but not twice as much.
export function aid(c, power) {
  if (!c.parts?.reef || !c.reef?.length) return 0;
  let n = 0;
  for (const q of c.reef) if (HELP[q.k]?.[0] === power) n = n ? Math.max(n, HELP[q.k][1]) + 0.5 : HELP[q.k][1];
  return n;
}
export const berths = (c) => (c.parts?.reef ? (c.ship > 1 ? 2 : 1) : 0);
export const helper = (c, power) => c.reef?.find((q) => HELP[q.k]?.[0] === power)?.name;
export const cleanReef = (L) =>
  (Array.isArray(L) ? L : [])
    .filter((q) => HELP[q?.k])
    .slice(0, 2)
    .map((q) => ({ k: q.k, name: String(q.name || q.k).slice(0, 24), odd: q.odd ? 1 : 0 }));
// Her pals, as Merpal has written them down. One of each kind is enough.
export function pals(raw) {
  try {
    const p = JSON.parse(raw ?? localStorage.getItem('mermaid-merpal/v1'));
    if (!p?.first) return null;
    const out = new Map();
    for (const q of [...(p.team || []), ...(p.box || [])])
      if (HELP[q?.k] && (!out.has(q.k) || q.odd)) out.set(q.k, { k: q.k, nick: q.nick || '', odd: q.odd ? 1 : 0 });
    return [...out.values()];
  } catch {
    return null;
  }
}
