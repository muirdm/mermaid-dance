// The first region, place by place. Every letter in a map stands for a square of two by two steps, so there is always room for more than one mermaid.
// # rock  T tall kelp  ~ too deep  o coral  . sand  , wild grass  ; darker grass, with rarer company  = planks  w a channel (only at low tide)  b a raft (only at high tide)  Z somebody's shell. digits: ways out. All other letters are in `has`.
import { FAR, FARFOES, WORLDS } from './far.js';
const go = (to, x, y) => ({ t: 'exit', to, x, y });
export const AREAS = {
  camp: {
    name: 'Camp Limpet',
    song: 'mpcamp',
    fight: 'beach',
    theme: 'sand',
    n: 5,
    map: `
########2#############
#####.....####....####
###......,,,...,,..###
##..o....,,,,..,,,..##
#..........,,....o.W.#
#..T.................3
#..T...ZZZ...........#
#.....LZCZ.A.B.D.,,.##
##..................##
##.,,,..........h~~~~#
#~~.,,,.....s..~~~~~~#
#~~~~~........~~~~~~~#
######################`,
    has: {
      2: go('tangle', 10, 13),
      3: go('flats', 1, 6),
      C: { t: 'camp' },
      L: { t: 'folk', id: 'limpet' },
      A: { t: 'crate', k: 'fizzle' },
      B: { t: 'crate', k: 'swizzle' },
      D: { t: 'crate', k: 'nook' },
      W: { t: 'sign', say: 'East: the Tide Flats. North: the Tangle. Everywhere: pirates.' },
      s: { t: 'chest', id: 'c1', item: 'tea', n: 2 },
      h: { t: 'home' },
    },
    wild: {
      ',': [
        ['blubbin', 3, 2, 3],
        ['pinchip', 3, 2, 3],
        ['wriggle', 2, 2, 3],
        ['shrimpish', 2, 2, 4],
        ['flapjack', 1, 3, 4],
      ],
    },
  },
  tangle: {
    name: 'The Tangle',
    song: 'merpal',
    fight: 'kelp',
    theme: 'kelp',
    n: 8,
    map: `
########################
#TTTTTTTTTTTTTTTTTTTTTT#
#T;;;TT,,,,TT....TT;;;T#
#T;i;..,,,,....M...;;;T#
#TT;TT.TTTT.TT.TTT.T;TT#
#TT...,,..T.TT.,,T....T#
#T..TTT,,.T.....,TTTT.T#
#T,,T..N..TTTTT.,,,TT.T#
#T,,..TTT...,,T..,,T..T#
#T..TTT..,,,,,TTT..T.GT#
#T.TT...T.TT,,....TT..T#
#T..TjTT....TTTT.TT..xT#
#TT.TqTTTT...TT...T..TT#
#TTTTTT.....TTTT....TTT#
#TTTTTTTT..TTTTTTTTTTTT#
##########1#############`,
    has: {
      1: go('camp', 8, 1),
      N: { t: 'folk', id: 'mossy' },
      M: { t: 'pirate', id: 'mopps' },
      G: { t: 'pirate', id: 'gristle' },
      i: { t: 'islet' },
      j: { t: 'gate', id: 'g1', type: 'current' },
      q: { t: 'lost', n: 0 },
      x: { t: 'chest', id: 'c2', item: 'honey', n: 2 },
    },
    wild: {
      ',': [
        ['wriggle', 3, 4, 7],
        ['splodge', 3, 5, 8],
        ['nudgie', 3, 4, 7],
        ['glimmet', 2, 5, 8],
      ],
      ';': [
        ['leafling', 2, 10, 12],
        ['barnabee', 2, 8, 11],
        ['glimmet', 2, 8, 10],
        ['nudgie', 1, 8, 10],
      ],
    },
  },
  flats: {
    name: 'The Tide Flats',
    song: 'merpal',
    fight: 'tide',
    theme: 'pools',
    n: 8,
    map: `
########5#################
####....F....####.....####
###..,,,.,,,..##..,;;..###
##..,,,...,,.....,,;;..###
##..o..www....Q...,,..o.##
##....wwwww......www....##
4.....wwbww..V..wwwww...##
##....wwxww.....wwbww.U.##
##..B..www....,,.www..,.##
##.........,,,,,.....,,,##
###.p.....,,,,,,.....,,.##
####...~~~..,,..~~~.m..6.#
######~~~~~~~~~~~~~~~~####
##########################`,
    has: {
      4: go('camp', 20, 5),
      5: go('bilge', 9, 12),
      6: go('wrecks', 1, 7),
      F: {
        t: 'gate',
        id: 'fort1',
        need: ['mopps', 'gristle', 'barry', 'quill'],
        many: 3,
        say: 'Fort Bilge. Three pirate badges, or nobody gets in.',
      },
      Q: { t: 'pirate', id: 'quill' },
      B: { t: 'pirate', id: 'barry' },
      V: { t: 'tide' },
      U: { t: 'folk', id: 'pete' },
      p: { t: 'conch', n: 0 },
      m: { t: 'conch', n: 2 },
      x: { t: 'conch', n: 1 },
    },
    shut: { 6: { flag: 'ma', say: 'Pirates have piled barrels in front of the wrecks. The order came from Fort Bilge.' } },
    wild: {
      ',': [
        ['zipfin', 3, 9, 13],
        ['urchip', 3, 9, 13],
        ['flapjack', 2, 10, 13],
        ['barnabee', 2, 10, 14],
        ['dubloom', 1, 11, 14],
      ],
      ';': [
        ['ebb', 3, 13, 15, 'moon'],
        ['flo', 3, 13, 15, 'sun'],
        ['dubloom', 1, 12, 14],
        ['zipfin', 1, 12, 14],
      ],
    },
  },
  bilge: {
    name: 'Fort Bilge',
    song: 'mppirates',
    fight: 'deck',
    theme: 'fort',
    n: 0,
    map: `
####################
#######..M..########
######.......#..c###
######.......#.z####
########==####.#####
####..........=..###
####.o......o.##.###
####..........##.###
########==######.###
###....====....#.###
###..k......r......#
###....====....#####
########..##########
#########4##########`,
    has: {
      4: go('flats', 8, 2),
      M: { t: 'pirate', id: 'ma' },
      r: { t: 'folk', id: 'roe2' },
      z: { t: 'gate', id: 'g2', type: 'spark' },
      c: { t: 'chest', id: 'c3', item: 'shrimp', n: 1 },
      k: { t: 'cages', id: 'k1' },
    },
  },
  wrecks: {
    name: 'The Wrecks',
    song: 'mpdeep',
    fight: 'wreck',
    theme: 'wreck',
    n: 9,
    map: `
##########################
####..;;;..#######..x..###
###..;;;;;...###..=====.##
###...;;;...,,....==f==.##
####..y....,,,,...=====.##
###..===......,,......####
##..=====..C.....##.....##
4...=====......,,##..,,.##
##...===..,,..,,,....,,,.7
##..,,...,,,,....P..,,,.##
##.,,,,.....,...........##
##.,,,..Kt.....###.y..y.##
###.....###..g..####...###
##########################`,
    has: {
      4: go('flats', 23, 10),
      7: go('dim', 1, 4),
      C: { t: 'pirate', id: 'cookie' },
      P: { t: 'pirate', id: 'twins' },
      g: { t: 'folk', id: 'ghost' },
      f: { t: 'floor' },
      y: { t: 'mimic' },
      x: { t: 'chest', id: 'c4', item: 'cursed', n: 1 },
      K: { t: 'gate', id: 'g3', type: 'shell' },
      t: { t: 'chest', id: 'c5', item: 'shrimp', n: 1 },
    },
    wild: {
      ',': [
        ['bottleboo', 3, 16, 20],
        ['tinnow', 3, 16, 20],
        ['urchip', 1, 16, 18],
        ['zipfin', 2, 16, 18],
        ['dubloom', 1, 17, 20],
      ],
      ';': [
        ['ohmlet', 3, 18, 21],
        ['tinnow', 1, 17, 20],
        ['bottleboo', 1, 18, 21],
      ],
    },
  },
  dim: {
    name: 'The Dim',
    song: 'mpdeep',
    fight: 'dark',
    theme: 'dim',
    dark: 1,
    n: 8,
    map: `
########################
#####...####,,,..#######
###..,,,..##,,,,...#####
##..,,,,...#..,,.L..####
7...,,...........,,...##
##....###..W...##.,,,.##
##.n..####....####.,,.##
###.v..###..,,####.....#
###q#...#..,,,,###..,..8
####......,,;;,.....,,.#
#####..;;..,;;,,..####.#
######;;;;...,...#######
########################`,
    has: {
      7: go('wrecks', 24, 8),
      8: go('plunder', 1, 9),
      W: { t: 'pirate', id: 'wanda' },
      L: { t: 'folk', id: 'lena' },
      n: { t: 'sign', say: 'Somebody has scratched into the rock: IT IS ONLY DARK.' },
      v: { t: 'gate', id: 'g4', type: 'kelp' },
      q: { t: 'lost', n: 1 },
    },
    wild: {
      ',': [
        ['lanternip', 4, 18, 22],
        ['glimmet', 2, 18, 20],
        ['bottleboo', 2, 19, 22],
        ['splodge', 2, 18, 20],
      ],
      ';': [
        ['ebb', 2, 20, 23, 'moon'],
        ['flo', 2, 20, 23, 'sun'],
        ['lanternip', 1, 21, 23],
        ['ohmlet', 2, 20, 23],
      ],
    },
  },
  plunder: {
    name: 'Fort Plunder',
    song: 'mppirates',
    fight: 'deck',
    theme: 'fort',
    n: 0,
    map: `
########9###############
####........####....c###
####...B....###..n.#####
####........##...#######
######==######.#########
###........##..##..k..##
###..o..o.........=....#
###........##..##.....##
######==######.#########
8....=...=.....R....####
###..=...=....####..####
###.............##...###
########################`,
    has: {
      8: go('dim', 22, 8),
      9: go('ship', 9, 12),
      B: { t: 'pirate', id: 'grubb' },
      R: { t: 'folk', id: 'roe3' },
      n: { t: 'gate', id: 'g5', type: 'ink' },
      c: { t: 'chest', id: 'c6', item: 'shrimp', n: 2 },
      k: { t: 'cages', id: 'k2' },
    },
    shut: { 9: { flag: 'grubb', say: 'First Mate Grubb has the only key to the gangplank.' } },
  },
  ship: {
    name: 'The Unsinkable II',
    song: 'mppirates',
    fight: 'deck',
    theme: 'ship',
    n: 0,
    map: `
~~~~~~~~~~E~~~~~~~~~
~~~~~~~=====~~~~~~~~
~~~~~=========~~~~~~
~~~~===========~~~~~
~~~~=====K=====~~~~~
~~~~===========~~~~~
~~~~====o=o====~~~~~
~~~~===========~~~~~
~~~~===o===o===~~~~~
~~~~=====r=====~~~~~
~~~~===========~~~~~
~~~~~=========~~~~~~
~~~~~~~=====~~~~~~~~
~~~~~~~~~9~~~~~~~~~~`,
    has: { 9: go('plunder', 8, 1), E: go('eye', 8, 11), K: { t: 'pirate', id: 'krill' }, r: { t: 'folk', id: 'roe4' } },
    shut: { E: { flag: 'krill', say: 'Beyond the bow, there is only the storm.' } },
  },
  eye: {
    name: 'The Eye of the Storm',
    song: 'mpdeep',
    fight: 'storm',
    theme: 'storm',
    n: 0,
    map: `
~~~~~~~~N~~~~~~~~
~~~~~.......~~~~~
~~~...........~~~
~~.............~~
~~......X......~~
~~.............~~
~~~...........~~~
~~~~.........~~~~
~~~~~~.....~~~~~~
~~~~~~~...~~~~~~~
~~~~~~~...~~~~~~~
~~~~~~~...~~~~~~~
~~~~~~~~0~~~~~~~~`,
    has: { 0: go('ship', 10, 1), N: { ...go('court', 14, 11), quiet: 1 }, X: { t: 'tempestra' } },
    shut: { N: { flag: 'tempest', say: 'The storm is in the way.' } },
  },
};
for (const a of Object.values(AREAS)) a.world = 1;
Object.assign(AREAS, FAR);
export const HARD = new Set(['#', 'T', '~', 'o', 'Z']);
for (const [id, a] of Object.entries(AREAS)) {
  a.end = WORLDS[a.world - 1].end;
  a.id = id;
  a.rows = a.map.replace(/^\n/, '').split('\n');
  a.h = a.rows.length;
  a.w = Math.max(...a.rows.map((r) => r.length));
  a.things = [];
  const twice = (c) => a.world > 1 && a.map.split(c).length > 2;
  a.rows.forEach((r, y) =>
    [...r].forEach((c, x) => {
      const q = a.has[c];
      if (q)
        a.things.push({ ...q, c, cx: x, cy: y, key: `${id}.${c}${q.t === 'mimic' || q.t === 'cages' ? x : twice(c) ? `${x}_${y}` : ''}` });
    }),
  );
}
// Mirrors: where she comes out is in front of the other one of the same color.
for (const q of AREAS.mirrors.things)
  if (q.mirror) {
    const a = AREAS.mirrors,
      o = a.things.find((p) => p.c === q.c && p !== q),
      [dx, dy] = [
        [0, 1],
        [0, -1],
        [1, 0],
        [-1, 0],
      ].find(([x, y]) => '.,'.includes(a.rows[o.cy + y]?.[o.cx + x] || '#'));
    q.x = o.cx + dx;
    q.y = o.cy + dy;
  }
export const cell = (a, x, y) => a.rows[y]?.[x] ?? '#';

/* ---------- pirates ---------- */
// lv is the strongest one's. In a bigger party, they bring more. again: what they have when they come back.
export const PIRATES = {
  roe1: { name: 'Roe', look: 'roe', lv: 3, team: [['rival', 2]], place: 'beach', again: 0, wit: 0.2, lose: false },
  mopps: {
    name: 'Mopps',
    look: 'mopps',
    lv: 7,
    team: [
      ['blubbin', 6],
      ['splodge', 7],
    ],
    wit: 0.35,
  },
  gristle: {
    name: 'Gristle',
    look: 'gristle',
    lv: 9,
    team: [
      ['pinchip', 8],
      ['urchip', 8],
      ['shrimpish', 9],
    ],
    trick: 'anchor',
    wit: 0.45,
  },
  roe2: {
    name: 'Roe',
    look: 'roe',
    lv: 13,
    team: [
      ['zipfin', 12],
      ['rival', 13],
    ],
    place: 'deck',
    wit: 0.6,
    again: 0,
  },
  barry: {
    name: 'Bilge Barry',
    look: 'barry',
    lv: 11,
    team: [
      ['flapjack', 10],
      ['blubbin', 11],
      ['barnabee', 10],
    ],
    trick: 'snack',
    wit: 0.45,
  },
  quill: {
    name: 'Quartermaster Quill',
    look: 'quill',
    lv: 12,
    team: [
      ['glimmet', 11],
      ['dubloom', 12],
      ['splodge', 12],
    ],
    trick: 'steal',
    wit: 0.55,
  },
  ma: {
    name: 'Ma Barnacle',
    look: 'ma',
    lv: 15,
    team: [
      ['nudgie', 13],
      ['urchip', 14],
      ['barnabee', 14],
      ['bunkrab', 15],
    ],
    trick: 'cage',
    wit: 0.7,
    boss: 1,
    frees: 'tinnow',
  },
  cookie: {
    name: 'Cookie',
    look: 'cookie',
    lv: 17,
    team: [
      ['nudgebranch', 16],
      ['blubbaron', 17],
      ['shrimpressive', 17],
    ],
    trick: 'bomb',
    wit: 0.6,
  },
  twins: {
    name: 'Port and Starboard',
    look: 'twins',
    lv: 18,
    team: [
      ['stingrrr', 18],
      ['grandmanta', 18],
      ['zoomarlin', 17],
      ['bunkrab', 17],
    ],
    trick: 'net',
    wit: 0.7,
  },
  wanda: {
    name: 'One-Eyed Wanda',
    look: 'wanda',
    lv: 20,
    team: [
      ['chandelly', 19],
      ['splotopus', 19],
      ['lanternip', 20],
      ['bottleboo', 20],
    ],
    trick: 'smoke',
    wit: 0.7,
  },
  roe3: {
    name: 'Roe',
    look: 'roe',
    lv: 22,
    team: [
      ['zoomarlin', 21],
      ['verdragoon', 21],
      ['rival', 22],
    ],
    place: 'deck',
    wit: 0.8,
    again: 0,
  },
  grubb: {
    name: 'First Mate Grubb',
    look: 'grubb',
    lv: 24,
    team: [
      ['shovebranch', 22],
      ['tintanic', 23],
      ['urchief', 23],
      ['haymakrab', 24],
    ],
    trick: 'rage',
    wit: 0.8,
    boss: 1,
    frees: 'ohmlet',
  },
  krill: {
    name: 'Captain Krill',
    look: 'krill',
    lv: 27,
    team: [
      ['shipwraith', 23],
      ['ohmega', 24],
      ['anglermore', 24],
      ['mimiclam', 25],
      ['verdragoon', 27],
    ],
    trick: 'bomb',
    wit: 0.9,
    boss: 1,
    song: 'mpcaptain',
  },
};
Object.assign(PIRATES, FARFOES);
// Which world somebody belongs to, and whether they are up for another fight: that is, once its story is over.
for (const a of Object.values(AREAS)) for (const q of a.things) if (PIRATES[q.id]) PIRATES[q.id].end = a.end;
PIRATES.roe1.end = 'tempest';
// What Roe grabbed: whatever is strong against the first friend, and it grows up with her.
export const RIVAL = { fizzle: 'nook', swizzle: 'fizzle', nook: 'swizzle' },
  grown = (k, lv) =>
    ({
      fizzle: ['fizzle', 'crackeel', 'thundereel'],
      swizzle: ['swizzle', 'twirlwhal', 'maelstorn'],
      nook: ['nook', 'chestnook', 'cannook'],
    })[k][lv >= 25 ? 2 : lv >= 14 ? 1 : 0];
export const ROCKS = {
  current: ['A strong stream blocks the way.', 'swims against the stream, and turns it aside'],
  spark: ['A gate without any power.', 'gives the old gate a jolt'],
  shell: ['A cracked rock.', 'taps the rock. Politely. It falls apart'],
  kelp: ['A gap that is too wide.', 'grows a bridge, leaf by leaf'],
  ink: ['A guard, wide awake.', 'makes a small dark cloud, and everybody tiptoes past'],
  glow: ['It is too dark.', 'lights the way'],
};
