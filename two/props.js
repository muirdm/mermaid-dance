// What each of them holds. The same pictures are on the button for thumbs, and on the cards that say what she can do.
import { INK, PI, TAU, rr, dot, oval, shape, poly, seg, glow, at, star } from './look.js';
const S = Math.sin,
  C = Math.cos;
const magnet = (c) => (g) => {
  shape(g, 'M-13-12V2A13 13 0 0 0 13 2V-12', null, INK, 13);
  shape(g, 'M-13-12V2A13 13 0 0 0 13 2V-12', null, c, 7);
  for (const x of [-13, 13]) seg(g, x, -12, x, -8, '#fff', 7);
};
const watch = (d) => (g, t) => {
  rr(g, -4, -19, 8, 7, 2, '#ffd873', INK, 2.5);
  dot(g, 0, 0, 14, '#fffbe8', INK, 3);
  if (d) {
    shape(g, 'M7-3A7.500 7.500 0 1 0 6 5M7-9V-2.500H1', null, '#4c7fd6', 3);
  } else {
    rr(g, -6, -6, 4.5, 12, 1.5, '#d6457a');
    rr(g, 1.5, -6, 4.5, 12, 1.5, '#d6457a');
  }
  void t;
};
const lantern = (c) => (g) => {
  shape(g, 'M-7-12C-7-22 7-22 7-12', null, INK, 3);
  rr(g, -10, -12, 20, 24, 6, c, INK, 3);
  dot(g, 0, 0, 5.5, '#fff');
  rr(g, -12, 10, 24, 6, 2, '#5a4a6a', INK, 2.5);
};
const jar = (c, f) => (g) => {
  rr(g, -12, -10, 24, 24, 7, '#eefaff', INK, 3);
  rr(g, -10, -2, 20, 14, 5, c);
  rr(g, -13, -16, 26, 8, 3, f, INK, 3);
};
export const PROP = {
  rope: (g) => {
    for (const [r, c] of [
      [13, INK],
      [13, '#e0a860'],
    ])
      dot(g, 0, 0, r, null, c, c === INK ? 10 : 6);
    shape(g, 'M10 8L18 17', null, INK, 8);
    shape(g, 'M10 8L18 17', null, '#e0a860', 4.5);
  },
  big: (g) => {
    shape(g, 'M0-17L13-3H6V15H-6V-3H-13Z', '#ffd21f', INK, 3);
  },
  small: (g) => {
    shape(g, 'M0 17L13 3H6V-15H-6V3H-13Z', '#7fe0c3', INK, 3);
  },
  lamp: (g, t, on = 0) => {
    if (on) glow(g, 0, 0, 40, '#ffe9a8', 0.8);
    lantern('#ffd873')(g);
  },
  plain: (g) => {
    shape(g, 'M-12 9C-3 14 9 9 10-3L15 1C12 16-6 22-12 9Z', '#5cc4c0', INK, 2.5);
    shape(g, 'M9-2C6-10 8-16 15-19C17-13 16-8 14-4C18-6 22-6 25-3C22 3 17 5 11 2Z', '#7fe0c3', INK, 2.5);
  },
  then: (g, t) => {
    shape(g, 'M-11-15H11C11-5 3-3 3 0C3 3 11 5 11 15H-11C-11 5-3 3-3 0C-3-3-11-5-11-15Z', '#fff6dc', INK, 3);
    poly(g, [-7, -11, 7, -11, 0, -2], '#e0a860');
    void t;
  },
  now: (g) => {
    watch(0)(g);
  },
  pull: magnet('#e8483f'),
  push: magnet('#3f7fe0'),
  draw: (g) => {
    at(
      g,
      0,
      0,
      () => {
        poly(g, [-6, -16, 6, -16, 6, 8, 0, 18, -6, 8], '#ff7ab0', INK, 3);
        poly(g, [-3, 13, 3, 13, 0, 18], INK);
        rr(g, -6, -19, 12, 6, 2, '#fff', INK, 2.5);
      },
      0.6,
    );
  },
  crane: (g) => {
    seg(g, 0, -20, 0, -6, INK, 4);
    shape(g, 'M0-6C10-4 12 10 0 12C-6 12-9 7-8 3', null, INK, 8);
    shape(g, 'M0-6C10-4 12 10 0 12C-6 12-9 7-8 3', null, '#ffd21f', 4);
  },
  pin: (g) => {
    dot(g, 0, 0, 14, '#bff0f5', INK, 3);
    dot(g, -5, -5, 4, '#fff');
  },
  flip: (g) => {
    shape(g, 'M-15 5L15-9', null, INK, 13);
    shape(g, 'M-15 5L15-9', null, '#f0544e', 7);
    dot(g, -14, 5, 4, '#fff');
  },
  claw: (g) => {
    seg(g, 0, -20, 0, -8, INK, 4);
    rr(g, -8, -11, 16, 9, 3, '#d6457a', INK, 2.5);
    shape(g, 'M-6-2C-17 4-15 14-6 16M6-2C17 4 15 14 6 16', null, INK, 5.5);
  },
  rider: (g) => PROP.plain(g),
  head: (g, t) => {
    shape(g, 'M0-18C10-8 13-2 12 6C11 14 5 18 0 18C-5 18-11 14-12 6C-12 0-7-4-6-10C-2-8 0-12 0-18Z', '#ff8a3c', INK, 3);
    shape(g, 'M0-3C5 3 6 7 5 11C4 15-4 15-5 11C-6 7-2 3 0-3Z', '#ffe45e');
    void t;
  },
  legs: (g) => {
    shape(g, 'M-16 12C-4 14 6 8 8-4L4-6L12-17L18-5L14-4C13 12 0 21-16 19Z', '#5cc455', INK, 3);
  },
  hole: (g, t, on, c = '#ff9330') => {
    oval(g, 0, 0, 10, 16, '#1b1038', INK, 8);
    oval(g, 0, 0, 10, 16, null, c, 4.5);
    star(g, 13, -13, 5, '#fff');
  },
  floor: (g) => {
    shape(g, 'M-8 14V-12M-8-15L-15-6M-8-15L-1-6', null, INK, 5);
    shape(g, 'M9-14V12M9 15L2 6M9 15L16 6', null, INK, 5);
    shape(g, 'M-8 14V-12M-8-15L-15-6M-8-15L-1-6', null, '#ffd21f', 2);
  },
  ceil: (g) => PROP.floor(g),
  beam: (g, t, on) => {
    at(g, 0, 0, () => {
      if (on) glow(g, 14, 0, 26, '#fffbd0');
      rr(g, -17, -6, 20, 12, 4, '#6f7f94', INK, 3);
      poly(g, [2, -7, 13, -12, 13, 12, 2, 7], '#ffd21f', INK, 3);
    });
  },
  mirror: (g, t, on, c, tilt = 0) => {
    at(
      g,
      0,
      0,
      () => {
        rr(g, -5, -23, 10, 46, 5, '#d9b45a', INK, 3);
        rr(g, -2, -19, 4, 38, 2, '#dff6ff');
      },
      tilt ? -PI / 4 : PI / 4,
    );
  },
  stop: watch(0),
  back: watch(1),
  red: lantern('#f0544e'),
  blue: lantern('#4c8fe8'),
  dig: (g) => {
    at(
      g,
      0,
      0,
      () => {
        seg(g, 0, -20, 0, 4, INK, 7);
        seg(g, 0, -20, 0, 4, '#b98a5c', 3.5);
        rr(g, -7, -23, 14, 6, 3, '#b98a5c', INK, 2.5);
        shape(g, 'M-9 2H9V10C9 16 4 19 0 21C-4 19-9 16-9 10Z', '#9aa9bb', INK, 3);
      },
      0.5,
    );
  },
  fly: (g) => {
    for (const d of [-1, 1]) {
      g.save();
      g.scale(d, 1);
      shape(g, 'M2 6C4-10 14-18 22-17C22-11 19-8 20-4C17-3 15 0 14 4C10 4 6 8 2 6Z', '#fff', INK, 2.8);
      g.restore();
    }
  },
  water: (g) => {
    shape(g, 'M0-18C8-7 13-1 13 6A13 13 0 0 1-13 6C-13-1-8-7 0-18Z', '#5fbdf0', INK, 3);
    shape(g, 'M-6 6C-6 10-3 12 0 12', null, '#fff', 3);
  },
  cold: (g) => {
    for (let i = 0; i < 3; i++)
      at(
        g,
        0,
        0,
        () => {
          seg(g, 0, -16, 0, 16, INK, 7);
        },
        (i * PI) / 3,
      );
    for (let i = 0; i < 3; i++)
      at(
        g,
        0,
        0,
        () => {
          seg(g, 0, -16, 0, 16, '#cdeeff', 3.5);
          for (const d of [-1, 1]) {
            seg(g, 0, d * 11, 4, d * 15, '#cdeeff', 2.5);
            seg(g, 0, d * 11, -4, d * 15, '#cdeeff', 2.5);
          }
        },
        (i * PI) / 3,
      );
  },
  bubbles: (g) => {
    seg(g, 0, 4, 0, 20, INK, 6);
    seg(g, 0, 4, 0, 20, '#ff7ab0', 3);
    dot(g, 0, -6, 11, 'rgba(200,245,255,.7)', INK, 7);
    dot(g, 0, -6, 11, null, '#ff7ab0', 3.5);
  },
  wind: (g) => {
    for (const [c, w] of [
      [INK, 6.5],
      ['#e8f8ff', 3.2],
    ])
      shape(g, 'M-17-5H6C14-5 14-15 7-15C4-15 2-13 2-11M-17 3H12C20 3 20 13 13 13C10 13 8 11 8 9M-13 11H0', null, c, w);
  },
  honey: jar('#ffb21f', '#e0a860'),
  jelly: jar('#f0447a', '#7fe0c3'),
  organ: (g) => {
    for (const [x, h] of [
      [-14, 22],
      [-5, 30],
      [4, 25],
      [13, 18],
    ])
      rr(g, x - 4, 14 - h, 8, h, 3, '#d9b45a', INK, 2.5);
    rr(g, -19, 12, 38, 7, 2, '#fff', INK, 2.5);
  },
  voice: (g) => {
    shape(g, 'M-6 10V-14L12-18V6', null, INK, 5);
    oval(g, -11, 11, 7, 5, INK);
    oval(g, 7, 7, 7, 5, INK);
  },
};
// How it works. key: what to press, in words with {act}, {up}, {down}, {side}, {jump} for the buttons.
export const HOW = {
  rope: ['Rope', 'Hold {act} to stand firm. Then {up} pulls her in, and {down} lets her down.'],
  big: ['Big', 'You are heavy. {act} throws your little friend.'],
  small: ['Small', 'You fit everywhere. Stand close to her, and she can throw you.'],
  lamp: ['Lantern', 'Hold {act} to lift it. Walk around, and the shadows move.'],
  plain: ['Light on her feet', 'You run and jump. Your friend makes the way.'],
  shade: ['Light on her feet', 'Shadows will carry you, and nobody else.'],
  then: [
    'Nine years ago',
    'You are here nine years ago! Whatever you plant, push or put away is still there for her today. {act} picks things up.',
  ],
  now: [
    'Today',
    'You are here today, and she is here nine years ago. Tell her what you need, and see what becomes of it! {act} picks things up.',
  ],
  pull: ['Magnet', 'Hold {act}: metal comes to you.'],
  push: ['Magnet', 'Hold {act}: metal goes away from you.'],
  draw: ['Crayon', 'Draw a line, and it is something to stand on. {act} wipes them away.'],
  crane: ['Crane', '{side} moves the block, {act} turns it, {down} drops it.'],
  pin: ['Pinball', 'You are the ball! {side} steers a little.'],
  flip: ['Flippers', '{side}: one flipper each. {act}: both.'],
  claw: ['Claw', 'All four directions. {act} grabs, and lets go.'],
  rider: ['Passenger', 'Let the claw carry you. {jump} jumps off.'],
  head: ['The head', '{jump} jumps for both of you. {act} breathes fire, and {up} aims it up.'],
  legs: ['The legs', '{side} runs for both of you. {act} swings the tail.'],
  hole: ['Half a door', '{act} puts your end of the door on a white wall. In here, out there!'],
  floor: ['Up and down', '{act} turns the world over, for both of you.'],
  ceil: ['Up and down', '{act} turns the world over, for both of you.'],
  beam: ['Light', 'Hold {act} to shine. {up} shines up.'],
  mirror: ['Mirror', 'Stand in the light. {act} tilts the mirror.'],
  stop: ['Stop', 'Hold {act}: the nearest clock stands still.'],
  back: ['Rewind', 'Hold {act}: the nearest clock runs backwards.'],
  red: ['Red', 'Red things are only there for you. Hold {act} to lend them.'],
  blue: ['Blue', 'Blue things are only there for you. Hold {act} to lend them.'],
  dig: ['Shovel', 'Hold {act} to dig. {down} and {up} work, too.'],
  fly: ['Wings', '{jump} again and again to flap. {act} grabs your friend, and lets go.'],
  water: ['Water', 'Hold {act} to pour. Hold {up}, too, and it goes higher.'],
  cold: ['Cold', '{act} freezes the water in the air. Then it is a bridge, for a while.'],
  bubbles: ['Bubbles', '{act} blows a bubble that can carry somebody.'],
  wind: ['Wind', 'Hold {act} to blow. {up} and {down} work, too.'],
  honey: ['Honey', '{act} throws honey. On a wall, hold {up} to climb it.'],
  jelly: ['Jelly', '{act} throws jelly. {down} and {act}: onto the floor. It bounces!'],
  organ: ['Organ', '{side}, {up} and {act}: four notes, and each one lifts something.'],
  voice: ['Four notes', '{side}, {up} and {act}. Play a note when it gets to the line.'],
};
