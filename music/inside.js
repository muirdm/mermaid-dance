// Two songs for the inside of a mermaid. The drum is her heart: lub, dub, and a rest.
import { Desk } from './synth.js';
import { notes, root, fifth, each } from './chords.js';
const up = (x, n = 1) => x.replace(/\d/, (d) => +d + n);
const heart = (k, b, v = 1) => {
  k.hit('thump', b, { vol: 0.3 * v });
  k.hit('thump', b + 0.5, { vol: 0.19 * v, pan: 0.1 });
};
export const INSIDE = [
  {
    id: 'lubdub',
    name: 'Lub Dub',
    about: 'Somebody has been keeping time since before you were born',
    make() {
      const k = new Desk({ bpm: 92, bars: 32, seed: 83 });
      const A =
          'E5 . G5 . A5 . G5 E5 | D5 . E5 . C5 - . . | E5 . G5 . A5 . C6 A5 | G5 - - - . . . . | F5 . A5 . C6 . A5 F5 | E5 . G5 . C5 - . . | D5 . F5 . E5 . D5 B4 | C5 - - - . . . .',
        B =
          'A4 - C5 - E5 - - D5 | C5 - B4 - A4 - . . | F4 - A4 - C5 - - B4 | A4 - G4 - E4 - . . | A4 - C5 - E5 - G5 - | F5 - E5 - D5 - . . | E5 - D5 - C5 - B4 - | G4 - - - B4 - D5 -';
      k.line('marimba', A, { vol: 0.17, send: 0.25 });
      k.line('marimba', A, { from: 32, vol: 0.16, send: 0.25 });
      k.line('box', A, { from: 32, up: 12, vol: 0.06, send: 0.4, pan: 0.35 });
      k.line('boop', B, { from: 64, vol: 0.13, short: 0.95, send: 0.3, echo: 0.3, gap: 0.75, times: 2 });
      k.line('marimba', A, { from: 96, vol: 0.17, send: 0.25 });
      k.line('boop', A, { from: 96, up: -12, vol: 0.06, short: 0.8, pan: -0.3 });
      each('C Am F G F C G C  C Am F G F C G C  Am Em F C Am Dm Em G  C Am F G F C G C', (c, bar) => {
        const b = bar * 4,
          n = notes(c),
          r = root(c, 2);
        heart(k, b);
        heart(k, b + 2, 0.9);
        k.note('chipbass', r, b, 0.8, { vol: 0.15 });
        k.note('chipbass', fifth[c[0]] + (/[CED]/.test(c[0]) ? 2 : 3), b + 2, 0.6, { vol: 0.12 });
        for (const [t, i] of [
          [1, 0],
          [1.5, 1],
          [3, 2],
          [3.5, 1],
        ])
          k.note('blip', up(n[i]), b + t, 0.25, { vol: 0.05, pan: i ? 0.4 : -0.4, send: 0.3 });
        if (bar >= 8 && bar % 8 < 7) for (let s = 0; s < 4; s++) k.hit('shaker', b + s + 0.5, { vol: 0.05, pan: 0.35 });
        if (bar % 4 === 3) k.bubble(up(n[2]), b + 3, { vol: 0.07 });
      });
      return [k, { bright: 7800, size: 0.75, room: 1 }];
    },
  },
  {
    id: 'fasttail',
    name: 'Everything to the Tail',
    about: 'The same heart, but in a hurry',
    make() {
      const k = new Desk({ bpm: 138, bars: 32, seed: 89 });
      const A =
          'A4 . C5 E5 . C5 A5 . | G5 . E5 G5 - - . . | F5 . A5 F5 . C5 F5 . | G5 . D5 G5 - - . . | A4 . C5 E5 . C5 A5 . | C6 . B5 A5 - - . . | F5 . E5 D5 . F5 A5 . | G5 . B5 D6 - - . .',
        B =
          'C6 - - A5 F5 - A5 - | B5 - - G5 D5 - G5 - | A5 - - E5 C5 - E5 - | G5 - F5 E5 D5 - . . | C6 - - A5 F5 - A5 - | B5 - D6 - B5 - G5 - | A5 - C6 - E6 - C6 - | B5 - - - G5 - B5 -';
      k.line('beep', A, { vol: 0.12, short: 0.8, send: 0.15 });
      k.line('beep', A, { from: 32, vol: 0.12, short: 0.8, send: 0.15 });
      k.line('marimba', A, { from: 32, up: 12, vol: 0.08, pan: 0.35 });
      k.line('boop', B, { from: 64, vol: 0.14, short: 0.95, send: 0.2 });
      k.line('beep', A, { from: 96, vol: 0.12, short: 0.8, send: 0.15, echo: 0.2, gap: 0.5, times: 1 });
      each('Am C F G Am C F G  Am C F G Am Am Dm G  F G Am Dm F G Am G  Am C F G Am Am Dm G', (c, bar) => {
        const b = bar * 4,
          n = notes(c),
          r = root(c, 2);
        heart(k, b);
        heart(k, b + 1, 0.7);
        heart(k, b + 2);
        heart(k, b + 3, 0.7);
        for (let s = 0; s < 8; s++) k.note('chipbass', s % 4 === 3 ? up(r) : r, b + s / 2, 0.4, { vol: s % 2 ? 0.09 : 0.14 });
        for (let s = 0; s < 4; s++) k.hit('hat', b + s + 0.5, { vol: 0.05, pan: 0.25 });
        if (bar >= 8) {
          k.hit('rim', b + 1, { vol: 0.12, pan: -0.2 });
          k.hit('rim', b + 3, { vol: 0.12, pan: -0.2 });
          for (let i = 0; i < 8; i++)
            k.note('blip', up(n[[0, 1, 2, 1][i % 4]]), b + i / 2, 0.25, { vol: 0.04, pan: Math.sin(i * 1.7) * 0.5, send: 0.2 });
        }
      });
      return [k, { bright: 9500, size: 0.6, room: 0.9 }];
    },
  },
];
