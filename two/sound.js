// What it sounds like. Most of it is borrowed from the big adventure.
import { play } from '../action/sfx.js';
import * as audio from '../js/audio.js';
const AS = {
  jump: 'jump',
  land: 'land',
  pop: 'pop',
  back: 'float',
  click: 'plunk',
  clack: 'clonk',
  open: 'lever',
  on: null,
  pull: 'bell',
  thud: 'thud',
  toss: 'throw',
  puff: 'puff',
  put: 'plunk',
  take: 'boop',
  fits: 'saved',
  shove: 'land',
  draw: 'streak',
  wipe: 'streak',
  roll: 'roll',
  turn: 'tick',
  sweep: 'streak',
  tock: 'clink',
  bump: 'boing',
  flip: 'flip',
  drop: 'clonk',
  grab: 'pull',
  snap: 'clink',
  tail: 'spin',
  fire: 'spit',
  lit: 'lamp',
  melt: 'splat',
  smash: 'smash',
  boing: 'boing',
  zap: 'zap',
  fizz: 'dim',
  hole: 'bloom',
  whoop: 'enter',
  flip2: 'whistle',
  ding: 'chest',
  halt: 'tick',
  rewind: 'tick',
  dig: 'land',
  clink: 'clink',
  flap: 'flap',
  freeze: 'spark2',
  full: 'splash',
  blow: 'blow',
  pop1: 'pop',
  throw: 'throw',
  splot: 'splat',
  hum: null,
  bosshit: 'bosshit',
  bosswon: 'won',
  round: 'boss',
  tell: 'tell',
  ticket: 'chest',
  done: 'finish',
  wish: 'wish',
  swipe: 'bonk',
  snapcrab: 'chomp',
  stir: 'huh',
  look: 'grumble',
  caught1: 'ouch',
  crunch: 'chomp',
  sock: 'boo',
  crumb: 'crack',
  splash1: 'splash',
  dab: 'drip',
  throw1: 'throw',
  snowhit: 'splat',
  bonk: 'bonk',
  dash1: 'dash',
  point: null,
  over1: 'won',
};
const LOW = [60, 62, 64, 67],
  HIGH = [69, 72, 74, 76];
export function sound(e, seatNotes = 0) {
  if (e.e === 'note') return audio.note((seatNotes && e.by ? HIGH : LOW)[e.n] ?? 60, 0, 0.55);
  if (e.e === 'sung' || e.e === 'tile') return;
  if (e.e === 'count') return audio.note(67, 0, 0.12);
  if (e.e === 'start1') return audio.note(79, 0, 0.4);
  if (e.e === 'verse') return audio.fanfare();
  if (e.e === 'again') return audio.oops();
  if (e.e === 'land' && (e.v || 0) < 420) return;
  const n = AS[e.e];
  try {
    if (n) play({ n: 1, ...e, e: n, big: e.e === 'splash1' });
  } catch {
    /* it stays quiet */
  }
}
