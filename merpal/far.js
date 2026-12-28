// Beyond the storm: the court of the stopped clock, the three worlds around it, and the castle. The letters mean the same as in region.js, and _ is ice: whoever steps on it slides until something is in the way.
const go = (to, x, y, o = {}) => ({ t: 'exit', to, x, y, ...o }),
  // Somebody to fight, somebody to talk to.
  foe = (id, o = {}) => ({ t: 'pirate', id, ...o }),
  folk = (id, o = {}) => ({ t: 'folk', id, ...o }),
  chest = (id, item, n = 1) => ({ t: 'chest', id, item, n }),
  // Who lives there: "kind chance from to", one after the other. moon and sun only live in her region if she has that side.
  wild = (text) =>
    text.split(', ').map((s) => {
      const [k, c, a, b, side] = s.split(' ');
      return [k, +c, +a, +b, ...(side ? [side] : [])];
    });
// The worlds in order. end: the flag that says that its story is over. rest: where she wakes up after a lost fight.
export const WORLDS = [
  { id: 1, name: 'Where the storm was', end: 'tempest', rest: 'camp', at: [6.6, 9.4] },
  { id: 2, name: 'The Shiver', end: 'rime', rest: 'floe', at: [11.5, 7.6] },
  { id: 3, name: 'The Cinder Works', end: 'tock', rest: 'vents', at: [9.5, 7.6] },
  { id: 4, name: 'Saturday Park', end: 'garibaldi', rest: 'park', at: [8.5, 7.6] },
  { id: 5, name: 'Castle Stillwater', end: 'king', rest: 'hall', at: [8.5, 10.6] },
];
// The three things that are missing from the clock, and who has them.
export const PIECES = {
  rime: { name: 'The minute hand', say: 'It is ice cold. It belongs to the stopped clock.' },
  tock: { name: 'The hour hand', say: 'It is still warm from the forge. It belongs to the stopped clock.' },
  garibaldi: { name: 'The winding key', say: 'It smells of cotton candy. It belongs to the stopped clock.' },
};
export const FAR = {
  court: {
    world: 5,
    name: 'The Stopped Clock',
    song: 'mpcastle',
    fight: 'court',
    theme: 'court',
    scene: 'court',
    n: 0,
    map: `
########################
########################
########################
############K###########
#####..............#####
##..o..............o..##
#......................#
1......................2
#......................#
##..o....A..R......o..##
#####......s.......#####
########.......#########
#########3####0#########`,
    has: {
      0: go('eye', 8, 1),
      1: go('floe', 22, 6),
      2: go('vents', 1, 7),
      3: go('park', 11, 1),
      K: {
        t: 'gate',
        id: 'clock',
        look: 'clock',
        h: 84,
        to: ['hall', 11, 12],
        need: ['rime', 'tock', 'garibaldi'],
        many: 3,
        say: 'A clock as tall as a house. It has stopped at one minute to midnight. The minute hand is missing, the hour hand is missing, and so is the key that winds it up.',
      },
      A: { t: 'tent' },
      R: folk('roe0', { from: 'tempest' }),
      s: {
        t: 'sign',
        say: 'West: the Shiver. East: the Cinder Works. South: Saturday Park. North: closed until tomorrow. There is no tomorrow.',
      },
    },
    shut: {
      2: { flag: 'rime', say: 'The road to the east is one big wall of ice. The cold is coming from the west.' },
      3: {
        flag: 'tock',
        say: 'Clockwork guards are marching up and down the road to the south. Somebody in the east keeps winding them up.',
      },
    },
  },

  /* ---------- the cold ---------- */
  floe: {
    world: 2,
    name: 'Chillblain',
    song: 'mpice',
    fight: 'ice',
    theme: 'ice',
    scene: 'floe',
    n: 6,
    map: `
##########4#############
######.........#########
####............##f.####
###..o...i.,,,......S###
##......,,,,,,.....o..##
#...i..............j...#
5.........A............0
#....................,,#
##......B.....i....,,,##
###.l.........,,,,,,.###
####~~~......,,,,..#####
######~~~~......########
########################`,
    has: {
      0: go('court', 1, 7),
      4: go('slide', 10, 14),
      5: go('white', 22, 7),
      A: { t: 'tent' },
      B: folk('bo'),
      S: foe('sleet'),
      f: { t: 'fire', id: 'f1', guard: 'sleet' },
      i: { t: 'frozen' },
      j: { t: 'frozen' },
      l: chest('c20', 'cone'),
    },
    wild: { ',': wild('snobble 3 28 31, penguppy 3 28 31, shrimpressive 2 28 31, chandelly 1 29 31, nudgebranch 1 29 31') },
  },
  slide: {
    world: 2,
    name: 'The Slippery Slope',
    song: 'mpice',
    fight: 'ice',
    theme: 'ice',
    n: 6,
    map: `
######6###############
####......##.c.#######
###..,,,,..#...f.#####
##..,,,,,,..J.....####
##...,,,,......_######
##_____o__________####
##________________o###
###_______o_______####
##________________####
##o_____________o_####
##________________####
###_____o_________####
##..............,,####
###...,,,....,,,,,####
####,,,,,,,.,,,,######
##########4###########`,
    has: {
      4: go('floe', 10, 1),
      6: go('cave', 9, 11),
      J: foe('bjorn'),
      f: { t: 'fire', id: 'f2', guard: 'bjorn' },
      c: chest('c21', 'shrimp'),
    },
    wild: { ',': wild('penguppy 3 30 33, snobble 2 30 33, zoomarlin 2 30 33, yakelp 1 31 34, stingrrr 1 31 33') },
  },
  cave: {
    world: 2,
    name: 'The Blue Cave',
    song: 'mpdeep',
    fight: 'ice',
    theme: 'icecave',
    dark: 1,
    n: 7,
    map: `
######################
#####...#####..,,#####
###..,,..###..,,,,.###
##..,,,,..#..,,,,..###
##...,,......,,..o..##
###........Q.......f##
####..o...........####
##...,,..###..o..#####
##..;;;;..#..,,,..####
###.;;;;.....,,,,..###
#####.;...........c###
######.......#########
#########6############`,
    has: { 6: go('slide', 6, 1), Q: foe('fiddlers'), f: { t: 'fire', id: 'f3', guard: 'fiddlers' }, c: chest('c22', 'honey', 2) },
    wild: {
      ',': wild('squidsicle 4 31 34, urchief 2 31 34, bottleboo 2 31 33, tintanic 1 32 34, anglermore 1 32 34'),
      ';': wild('squidsicle 2 32 35, ohmega 1 33 35, ebb 2 32 35 moon, flo 2 32 35 sun'),
    },
  },
  white: {
    world: 2,
    name: 'The Whiteout',
    song: 'mpice',
    fight: 'snow',
    theme: 'ice',
    fog: 1,
    n: 7,
    map: `
###########7############
###########G############
#####..............#####
###...,,,......;;;...###
##..,,,,,,...o.;;;;...##
##..,,,,.......;;;....##
#.....,....n...........#
#......................5
#..o......F.....,,,....#
##......_____..,,,,,...#
##.....__*___...,,,,..##
###.....____......,..###
####....................
########################`,
    has: {
      5: go('floe', 1, 6),
      7: go('rime', 10, 15),
      G: {
        t: 'gate',
        id: 'wall',
        look: 'ice',
        need: ['f1', 'f2', 'f3'],
        many: 3,
        say: 'A wall of ice, as thick as a house. Three little flames are carved into it. There are three big lanterns in the Shiver, and somebody has blown out all of them.',
      },
      F: foe('flurry'),
      n: folk('snowman'),
      '*': { t: 'still', id: 'auroray', lv: 34, night: 1 },
    },
    wild: {
      ',': wild('yakelp 3 32 35, snobble 2 32 35, grandmanta 2 32 34, squidsicle 1 32 35, splotopus 1 32 34'),
      ';': wild('yakelp 2 33 36, verdragoon 1 33 36, penguppy 1 33 35'),
    },
  },
  rime: {
    world: 2,
    name: 'The Longest Ball',
    song: 'mpwaltz',
    fight: 'ice',
    theme: 'ball',
    n: 0,
    map: `
#####################
#######.......#######
#####.....R.....#####
####..o.......o..####
###...............###
###..i....k....j..###
###...............###
###....j.....i....###
###...............###
###..k.........k..###
###.......r.......###
####..o.......o..####
#####...........#####
########.....###.c.##
#########...####...##
#########...........#
##########7##########`,
    has: {
      7: go('white', 11, 2),
      R: foe('rime'),
      r: folk('roe5', { until: 'rime' }),
      i: { t: 'frozen' },
      j: { t: 'frozen' },
      k: { t: 'frozen' },
      c: chest('c23', 'shrimp', 2),
    },
  },

  /* ---------- the forge ---------- */
  vents: {
    world: 3,
    name: 'Kettletown',
    song: 'mpforge',
    fight: 'forge',
    theme: 'forge',
    scene: 'vents',
    n: 7,
    map: `
###########4############
#####............#######
###....,,,........######
##..,,,,,,....~~~..#####
##..,,,,.....~~~~~....##
##.....o......~~~..E...#
#..............o.......#
0.......A..............5
#...................,,.#
##..~~~......O....,,,,.#
##.~~~~~....,,,.,,,,,.##
###.~~~....,,,,,,,..o###
#####......,,,,...######
########################`,
    has: { 0: go('court', 22, 7), 4: go('pipes', 3, 13), 5: go('glass', 1, 6), A: { t: 'tent' }, E: folk('suds'), O: foe('soot') },
    wild: { ',': wild('kettlefish 3 38 41, embermone 2 38 41, haymakrab 2 38 40, barnabee 2 38 41, blubbaron 1 38 40') },
  },
  pipes: {
    world: 3,
    name: 'The Pipeworks',
    song: 'mpforge',
    fight: 'clock',
    theme: 'forge',
    flip: 'steam',
    n: 7,
    map: `
####################6####
###..,,,.##......##...###
##..,,,,..w......b.....##
##V..,,...w.V....b..,,.##
###......##......##.,,.##
####ww#######bb#####,..##
###......##.......##..###
##..,,.o..b....V..w....##
##..,,,...b..,,...w..c.##
###..,,..##.,,,,.##..####
#####bb######ww##########
##.......##......##....##
##.V.....w...I...b..t..##
##.......w.V.....b.....##
###4######......####.####
#########################`,
    has: {
      4: go('vents', 11, 1),
      6: go('mine', 3, 11),
      V: { t: 'valve' },
      I: foe('rivet'),
      c: chest('c30', 'shrimp'),
      t: chest('c31', 'honey', 3),
    },
    wild: { ',': wild('clockle 3 39 42, matchstickle 3 39 42, tintanic 1 39 42, zoomarlin 1 39 42, dubloom 2 39 42') },
  },
  glass: {
    world: 3,
    name: 'The Glass Flats',
    song: 'mpforge',
    fight: 'lava',
    theme: 'lava',
    n: 8,
    map: `
########################
####~~~~......,,,..~~###
###~~~~...,,,,,,,,..~###
##~~~....,,,,..,,....###
##~~..,,,,,......;;;..##
##...,,,,..~~~..;;;;..##
5....,,...~~~~~..;;...##
##......P.~~~~~......###
##.........~~~....o.####
##..;;;.........~~~~~###
###..;;;;.....~~~~~~~###
###...;;...,,..~~~~~c.##
####.....,,,,,....~~..##
######..,,,,,,........##
########################`,
    has: { 5: go('vents', 22, 7), P: foe('bella'), c: chest('c32', 'tea', 4) },
    wild: {
      ',': wild('matchstickle 3 40 43, embermone 3 40 43, wrigglewood 1 40 42, stingrrr 1 40 43, octopaint 1 40 43'),
      ';': wild('rustacean 4 41 44, matchstickle 1 41 44, embermone 1 41 44'),
    },
  },
  mine: {
    world: 3,
    name: 'The Clinker Mine',
    song: 'mpdeep',
    fight: 'dark',
    theme: 'mine',
    dark: 1,
    n: 8,
    map: `
##################8#####
###..,,..######..N..####
##..,,,,..####.......###
##...,,....##..,,,..####
###.....o......,,,,..###
####..........,,,...####
###..;;..##........#####
##..;;;;.###..U..#######
##...;;..####........###
###........###..,,,...##
####..o.........,,,,.e##
###.......#####..,,..###
###6####################`,
    has: {
      6: go('pipes', 20, 1),
      8: go('forge', 10, 15),
      N: foe('flint'),
      U: { t: 'nest', id: 'finix', lv: 42 },
      e: chest('c33', 'pop', 4),
    },
    shut: { 8: { flag: 'flint', say: 'The lift is locked. Granny Flint has the key around her neck, and she never takes it off.' } },
    wild: {
      ',': wild('clockle 3 41 44, anglermore 2 41 44, bunkrab 1 41 43, ohmega 1 42 44, kettlefish 1 41 44'),
      ';': wild('rustacean 3 42 44, ohmega 1 42 45, clockle 1 42 45'),
    },
  },
  forge: {
    world: 3,
    name: 'The Great Forge',
    song: 'mpforge',
    fight: 'clock',
    theme: 'forge',
    n: 0,
    map: `
#####################
#######.......#######
####......R......####
###..~~~.....~~~..###
###..~~~.....~~~..###
###...............###
####..o...x...o..####
####.............####
###..~~~.....~~~..###
###..~~~.....~~~..###
###...............###
####..o...r...o..####
#####...........##.##
#######.......###...#
########..........c.#
########.....########
##########8##########`,
    has: { 8: go('mine', 18, 1), R: foe('tock'), r: folk('roe6', { until: 'tock' }), x: { t: 'robot' }, c: chest('c34', 'shrimp', 2) },
  },

  /* ---------- the park ---------- */
  park: {
    world: 4,
    name: 'Saturday Park',
    song: 'mppark',
    fight: 'park',
    theme: 'park',
    scene: 'park',
    n: 6,
    map: `
###########0############
########.......#########
#####..............#####
###...o....G....o....###
##..,,...........,,...##
##.,,,,.........,,,,..##
6......A....P.........4#
##.,,,.........,,,,...##
##..,,....,,...,,,...###
###......,,,,......z.###
#####.....,,....#####.##
########.....########.##
##########5##########..#
########################`,
    has: {
      0: go('court', 9, 11),
      4: go('midway', 1, 5),
      5: go('mirrors', 9, 12),
      6: go('coaster', 24, 8),
      A: { t: 'tent' },
      P: folk('pip'),
      G: { t: 'gate', id: 'top', look: 'tent', tickets: 12, to: ['bigtop', 9, 13], say: 'The Big Top. Twelve tickets, please.' },
      z: { t: 'ticket', id: 'tk1' },
    },
    wild: { ',': wild('sugarfin 3 46 49, kernelet 3 46 49, puffloon 2 46 49, octopaint 1 46 48, shovebranch 1 46 48') },
  },
  midway: {
    world: 4,
    name: 'The Midway',
    song: 'mppark',
    fight: 'park',
    theme: 'park',
    n: 6,
    map: `
##########################
###.......###.......######
##...D.....#....E..,,.####
##..o..........o..,,,,.###
#...........,,......,,.###
4..........,,,,........###
#...........,,...........#
##.,,...o........o..M...##
##.,,,,...........,,,..###
###.,,,.....,,..,,,,..####
####.......,,,,..,,..#####
#####.o.........o...##.z##
#######..................#
##########################`,
    has: {
      4: go('park', 21, 6),
      D: foe('duke', { stall: '#e8304a' }),
      E: foe('peggy', { stall: '#3f9fd0' }),
      M: foe('mo'),
      z: { t: 'ticket', id: 'tk2' },
    },
    wild: { ',': wild('kernelet 3 47 50, jestrimp 3 47 50, dubloom 1 47 49, shrimpressive 1 47 50, crabapple 1 48 50') },
  },
  mirrors: {
    world: 4,
    name: 'The Hall of Mirrors',
    song: 'mppark',
    fight: 'park',
    theme: 'mirrors',
    n: 5,
    map: `
########################
###a...##..c...##...e###
##.....##......##.....##
##.Y...##..,,..##..z..##
##.....##.,,,,.##.....##
###..b##########d...####
########################
###d..##..f....##.....##
##....##.......##..X..##
##..,,##..e....##.....##
##.,,,##.......##..f.###
###..c##...b..a###..####
#########.....##########
#########5##############`,
    has: {
      5: go('park', 10, 11),
      a: go('mirrors', 0, 0, { mirror: '#ff8fc8' }),
      b: go('mirrors', 0, 0, { mirror: '#ffd23f' }),
      c: go('mirrors', 0, 0, { mirror: '#6fe0c0' }),
      d: go('mirrors', 0, 0, { mirror: '#8fb8ff' }),
      e: go('mirrors', 0, 0, { mirror: '#ff9f5a' }),
      f: go('mirrors', 0, 0, { mirror: '#c79aff' }),
      Y: foe('mimi'),
      X: foe('maybe'),
      z: { t: 'ticket', id: 'tk3' },
    },
    wild: { ',': wild('jestrimp 4 48 51, chandelly 1 48 50, carouseahorse 1 49 51, neaptune 1 49 51 moon, floodlight 1 49 51 sun') },
  },
  coaster: {
    world: 4,
    name: 'The Broken Coaster',
    song: 'mppark',
    fight: 'park',
    theme: 'park',
    n: 8,
    map: `
##########################
###..;;;..####....####.z##
##..;;;;;..##..=====.#..##
##...;;;.......=~~~=.....#
###......====..=~~~=..,,.#
####..====~~====~~~~==,,,#
###...=~~~~~~~~~~~~~~=...#
##....==~~~~~~~~~~~~~==..#
##.,,..=~~~~~~~~~~~~~~=..6
##.,,,.====~~~~~=====~=..#
##..,,....=~~~~~=...===.##
###.......=======.r...,,##
###..;;;.........,,..,,,##
####.;;;;..o....,,,,..####
##########################`,
    has: { 6: go('park', 1, 6), r: folk('roe7'), z: { t: 'ticket', id: 'tk4' } },
    wild: {
      ',': wild('puffloon 3 48 51, sugarfin 2 48 51, carouseahorse 2 48 51, grandmanta 1 48 50, verdragoon 1 48 51'),
      ';': wild('crabapple 4 49 52, carouseahorse 2 49 52, puffloon 1 49 52'),
    },
  },
  bigtop: {
    world: 4,
    name: 'The Big Top',
    song: 'mppark',
    fight: 'tent',
    theme: 'ring',
    n: 0,
    map: `
####################
######........######
####............####
###..o........o..###
###......R.......###
##................##
##................##
##................##
###..............###
###..o........o..###
####............####
######........######
########....########
########....########
#########5##########`,
    has: { 5: go('park', 11, 4), R: foe('garibaldi') },
  },

  /* ---------- the castle ---------- */
  hall: {
    world: 5,
    name: 'The Long Hall',
    song: 'mpcastle',
    fight: 'court',
    theme: 'castle',
    scene: 'hall',
    n: 0,
    map: `
###########9###########
###########G###########
####...............####
###..o...........o..###
##...................##
1.........D...........2
##...................##
###..o...........o..###
##...................##
3......................
##.....A.............##
###..o...........o..###
#####.............#####
###########X###########`,
    has: {
      X: go('court', 12, 4),
      1: go('garden', 21, 6),
      2: go('library', 1, 6),
      3: go('kitchen', 17, 6),
      9: go('tower', 10, 14),
      D: foe('drowse'),
      A: { t: 'tent' },
      G: {
        t: 'gate',
        id: 'seals',
        look: 'seals',
        need: ['drowse', 'pin', 'scorch', 'missh'],
        many: 4,
        say: 'The way up into the clock. There are four seals on this door, and four people in the castle who look after them.',
      },
    },
  },
  garden: {
    world: 5,
    name: 'The Garden of Now',
    song: 'mpcastle',
    fight: 'kelp',
    theme: 'garden',
    n: 9,
    map: `
#######################
####TTTTTTTTTTTTTTT####
###T,,,,..TTT..,,,,T###
##T.,,,,...T...,,,,.T##
##T..,,..o...o..,,..T##
##T.................T##
##T.TT.TT..N..TT.TT...1
##T.................T##
##T..;;..o...o..;;..T##
##T.;;;;...T...;;;;.T##
###T;;;;..TcT..;;;;T###
####TTTTTTTTTTTTTTT####
#######################`,
    has: { 1: go('hall', 1, 5), N: foe('pin'), c: chest('c40', 'shrimp', 3) },
    wild: {
      ',': wild(
        'walrumble 2 54 57, emperorca 2 54 57, boilossus 2 54 57, blazeback 2 54 57, zeppuffer 2 54 57, wrigglewood 1 54 56, haymakrab 1 54 56',
      ),
      ';': wild(
        'krakone 2 55 58, volcanemone 2 55 58, flossodon 2 55 58, harlequake 2 55 58, colonelpop 2 55 58, grandclockle 2 55 58, shipwraith 1 55 57',
      ),
    },
  },
  kitchen: {
    world: 5,
    name: 'The Royal Kitchen',
    song: 'mpcastle',
    fight: 'forge',
    theme: 'kitchen',
    n: 0,
    map: `
###################
####...........####
###..o.......o..###
##...............##
##.....C.........##
##...............##
##................3
##..o........o...##
###.............###
####....c......####
###################`,
    has: { 3: go('hall', 1, 9), C: foe('scorch'), c: chest('c41', 'tea', 6) },
  },
  library: {
    world: 5,
    name: 'The Library',
    song: 'mpcastle',
    fight: 'court',
    theme: 'library',
    n: 0,
    map: `
###################
####.o..o..o..o####
###..............##
##...............##
##.o..o......o...##
#.........Q......##
2................##
#..o..o......o...##
##...............##
###...........c.###
###################`,
    has: { 2: go('hall', 21, 5), Q: foe('missh'), c: chest('c42', 'pop', 6) },
  },
  tower: {
    world: 5,
    name: 'Inside the Clock',
    song: 'mpcastle',
    fight: 'clock',
    theme: 'gears',
    n: 0,
    map: `
##########0##########
########.....########
######....r....######
#######.......#######
##########G##########
####.............####
###...............###
##..o...........o..##
##.................##
##..M...........B..##
##.................##
##..o...........o..##
###...............###
#####...........#####
########.....########
##########9##########`,
    has: {
      9: go('hall', 11, 2),
      0: go('throne', 9, 13),
      M: foe('glass', { h: 190 }),
      B: foe('grandfather', { h: 210 }),
      G: {
        t: 'gate',
        id: 'wheels',
        look: 'wheels',
        need: ['glass', 'grandfather'],
        many: 2,
        say: 'Two big wheels block the stairs. One is held by the mirror on the left, and the other by the old clock on the right.',
      },
      r: folk('roe8'),
    },
    shut: { 0: { flag: 'roe8', say: 'Roe is standing in front of the stairs. She has something to say to you first.' } },
  },
  throne: {
    world: 5,
    name: 'One Minute to Midnight',
    song: 'mpcastle',
    fight: 'court',
    theme: 'throne',
    n: 0,
    map: `
###################
#######.....#######
#####....M....#####
####...........####
###..o...K...o..###
###.............###
###.............###
###..o.......o..###
###.............###
###.............###
###..o.......o..###
####...........####
######.......######
#######.....#######
#########0#########`,
    has: { 0: go('tower', 10, 1), K: foe('king'), M: { t: 'sleeper', until: 'king' } },
  },
};
export const FARFOES = {
  sleet: { name: 'Sergeant Sleet', look: 'sleet', lv: 31, team: 'penguppy 30, blubbaron 30, snobble 31', trick: 'anchor', wit: 0.7 },
  bjorn: { name: 'Bjorn', look: 'bjorn', lv: 32, team: 'grandmanta 31, snobble 31, urchief 32', trick: 'net', wit: 0.7 },
  fiddlers: {
    name: 'The Fiddler Crabs',
    look: 'fiddlers',
    lv: 33,
    team: 'bunkrab 32, haymakrab 32, shrimpressive 33, haymakrab 33',
    trick: 'crescendo',
    wit: 0.75,
  },
  flurry: { name: 'Flurry', look: 'flurry', lv: 34, team: 'snobble 33, yakelp 33, penguppy 33, zoomarlin 34', trick: 'snack', wit: 0.7 },
  roe5: { name: 'Roe', look: 'roe', lv: 35, team: 'stingrrr 34, verdragoon 34, rival 35', wit: 0.85, again: 0 },
  rime: {
    name: 'Countess Rime',
    look: 'rime',
    lv: 38,
    team: 'walrumble 36, krakone 36, chandelly 36, auroray 37, emperorca 38',
    trick: 'chill',
    wit: 0.9,
    boss: 1,
    frees: 'yakelp',
  },
  soot: { name: 'Soot', look: 'soot', lv: 40, team: 'urchief 39, matchstickle 39, splotopus 40', trick: 'smoke', wit: 0.75 },
  rivet: { name: 'Rivet', look: 'rivet', lv: 41, team: 'clockle 40, tintanic 41, clockle 41, grandclockle 41', trick: 'cage', wit: 0.8 },
  bella: {
    name: 'Bella Bellows',
    look: 'bella',
    lv: 42,
    team: 'kettlefish 41, volcanemone 42, anglermore 42, boilossus 42',
    trick: 'heat',
    wit: 0.8,
  },
  flint: {
    name: 'Granny Flint',
    look: 'flint',
    lv: 43,
    team: 'rustacean 42, haymakrab 42, ohmega 43, volcanemone 43',
    trick: 'bomb',
    wit: 0.8,
  },
  roe6: { name: 'Roe', look: 'roe', lv: 44, team: 'zoomarlin 43, verdragoon 43, krakone 43, rival 44', wit: 0.85, again: 0 },
  tock: {
    name: 'Master Tock',
    look: 'tock',
    lv: 45,
    team: 'blazeback 42, rustacean 42, boilossus 43, grandclockle 44',
    trick: 'wind',
    wit: 0.9,
    boss: 1,
    frees: 'clockle',
  },
  duke: {
    name: 'Ring-Toss Duke',
    look: 'duke',
    lv: 48,
    team: 'puffloon 47, stingrrr 48, carouseahorse 48',
    trick: 'net',
    wit: 0.8,
    tickets: 3,
  },
  peggy: {
    name: 'Popcorn Peggy',
    look: 'peggy',
    lv: 48,
    team: 'kernelet 47, colonelpop 48, sugarfin 47, crabapple 48',
    trick: 'snack',
    wit: 0.8,
    tickets: 3,
  },
  mo: { name: 'Mighty Mo', look: 'mo', lv: 49, team: 'haymakrab 48, shrimpressive 48, walrumble 49', trick: 'rage', wit: 0.85, tickets: 3 },
  mimi: {
    name: 'Mimi and Mimi',
    look: 'mimi',
    lv: 50,
    team: 'jestrimp 49, jestrimp 49, neaptune 50, floodlight 50',
    trick: 'mirror',
    wit: 0.85,
    tickets: 3,
  },
  maybe: {
    name: 'Madame Maybe',
    look: 'maybe',
    lv: 51,
    team: 'shipwraith 50, harlequake 50, auroray 51, krakone 51',
    trick: 'steal',
    wit: 0.9,
    tickets: 3,
  },
  roe7: {
    name: 'Roe',
    look: 'roe',
    lv: 52,
    team: 'stingrrr 51, zeppuffer 51, verdragoon 51, blazeback 51, rival 52',
    wit: 0.9,
    again: 0,
    tickets: 3,
  },
  garibaldi: {
    name: 'The Great Garibaldi',
    look: 'garibaldi',
    lv: 54,
    team: 'zeppuffer 51, harlequake 52, colonelpop 52, crabapple 52, flossodon 53',
    trick: 'wheel',
    wit: 0.9,
    boss: 1,
    frees: 'carouseahorse',
    song: 'mpring',
  },
  drowse: {
    name: 'Lord Drowse',
    look: 'drowse',
    lv: 56,
    team: 'grandmanta 58, verdragoon 58, blazeback 58, zeppuffer 59, archipelago 59',
    trick: 'door',
    wit: 0.9,
    again: 0,
  },
  pin: {
    name: 'Dame Pincushion',
    look: 'pin',
    lv: 57,
    team: 'urchief 56, wrigglewood 56, volcanemone 56, blazeback 57, crabapple 57',
    trick: 'thorns',
    wit: 0.9,
    again: 0,
  },
  scorch: {
    name: 'Chef Scorch',
    look: 'scorch',
    lv: 57,
    team: 'boilossus 56, krakone 56, flossodon 57, blazeback 57, shrimpressive 57',
    trick: 'heat',
    wit: 0.9,
    again: 0,
  },
  missh: {
    name: 'Miss Hush',
    look: 'missh',
    lv: 58,
    team: 'splotopus 57, auroray 57, shipwraith 58, neaptune 58, grandclockle 58',
    trick: 'quiet',
    wit: 0.95,
    again: 0,
  },
  // Whatever stands in front of the mirror.
  glass: { name: 'You, only backward', look: 'glass', lv: 60, team: '', copy: 1, trick: 'mirror', wit: 0.95, boss: 1 },
  grandfather: {
    name: 'The Grandfather',
    look: 'grandfather',
    lv: 60,
    team: 'grandclockle 60 7',
    bigs: [7, 4.7, 4.4, 4.2],
    trick: 'bong',
    wit: 0.95,
    boss: 1,
  },
  roe8: {
    name: 'Roe',
    look: 'roe',
    lv: 62,
    team: 'stingrrr 60, emperorca 60, verdragoon 61, finix 61, rival 62',
    wit: 1,
    again: 0,
    boss: 1,
  },
  king: {
    name: 'King Nautilus',
    look: 'king',
    lv: 62,
    team: 'finix 58, kaleidoscallop 58, archipelago 58, auroray 59, methusail 62 1',
    trick: 'rewind',
    wit: 1,
    boss: 1,
    frees: 'methusail',
    song: 'mpking',
  },
};
for (const p of Object.values(FARFOES))
  p.team = p.team
    ? p.team.split(', ').map((s) => {
        const [k, lv, big] = s.split(' ');
        return [k, +lv, ...(big ? [+big] : [])];
      })
    : [];
// Two mirrors of the same color belong together. Whoever goes into one comes out of the other, one step in front of it.
{
  const a = FAR.mirrors,
    rows = a.map.replace(/^\n/, '').split('\n'),
    at = {};
  rows.forEach((r, y) => [...r].forEach((c, x) => a.has[c]?.mirror && (at[c] ||= []).push([x, y])));
  a.pairs = at;
}
