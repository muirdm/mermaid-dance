// Three songs for a small ship: in the harbor, out at sea, and when somebody wants to have the ship.
import { Desk } from './synth.js';
import { notes, root, fifth, each } from './chords.js';
const up = (x, n = 1) => x.replace(/\d/, (d) => +d + n);
export const TRADEWIND = [
  {
    id: 'saltandpepper',
    name: 'Salt and Pepper',
    about: 'A harbor in the morning. Everybody has something to sell',
    make() {
      const k = new Desk({ bpm: 108, bars: 32, seed: 97 });
      const A =
          'E5 - D5 C5 . G4 A4 C5 | D5 - E5 D5 - . . . | E5 - G5 E5 . D5 C5 A4 | G4 - A4 C5 - . . . | F5 - E5 D5 . C5 D5 F5 | E5 - C5 G4 - . . . | A4 - C5 D5 . E5 D5 B4 | C5 - - - . . . .',
        B =
          'A5 - G5 E5 - . C5 E5 | G5 - F5 D5 - . B4 D5 | F5 - E5 C5 - . A4 C5 | E5 - D5 B4 - . . . | A5 - G5 E5 - . C5 E5 | G5 - A5 G5 - . E5 D5 | F5 - E5 D5 - C5 - B4 | D5 - - - G4 - B4 -';
      k.line('marimba', A, { vol: 0.18, send: 0.2 });
      k.line('marimba', A, { from: 32, vol: 0.17, send: 0.2 });
      k.line('box', A, { from: 32, up: 12, vol: 0.05, send: 0.4, pan: 0.35 });
      k.line('boop', B, { from: 64, vol: 0.13, short: 0.9, send: 0.25, echo: 0.25, gap: 0.75 });
      k.line('marimba', A, { from: 96, vol: 0.17, send: 0.2 });
      k.line('boop', A, { from: 96, up: -12, vol: 0.07, short: 0.8, pan: -0.3 });
      each('C G C F Dm C F G  C G Am F Dm C G C  Am G F G Am C Dm G  C G C F Dm C G C', (c, bar) => {
        const b = bar * 4,
          n = notes(c),
          r = root(c, 2);
        k.note('chipbass', r, b, 0.9, { vol: 0.15 });
        k.note('chipbass', fifth[c[0]] + (/[CED]/.test(c[0]) ? 2 : 3), b + 2, 0.9, { vol: 0.12 });
        for (const [t, i] of [
          [0.5, 0],
          [1.5, 1],
          [2.5, 2],
          [3.5, 1],
        ])
          k.note('blip', up(n[i]), b + t, 0.3, { vol: 0.055, pan: i ? 0.4 : -0.4, send: 0.25 });
        k.hit('thump', b, { vol: 0.24 });
        k.hit('thump', b + 2, { vol: 0.17 });
        for (let s = 0; s < 4; s++) k.hit('shaker', b + s + 0.5, { vol: 0.05, pan: 0.3 });
      });
      return [k, { bright: 8000, size: 0.6, room: 1 }];
    },
  },
  {
    id: 'thelongway',
    name: 'The Long Way Round',
    about: 'Six thousand miles, three hens and a good wind',
    make() {
      const k = new Desk({ bpm: 84, bars: 32, seed: 101 });
      const A =
          'E4 - G4 - C5 - - - | D5 - C5 - G4 - - - | A4 - C5 - F5 - E5 - | D5 - - - - - . . | E5 - D5 - C5 - A4 - | G4 - A4 - C5 - - - | F4 - A4 - D5 - B4 - | C5 - - - - - . .',
        B =
          'G5 - - E5 C5 - D5 - | E5 - - - . . . . | F5 - - D5 A4 - C5 - | D5 - - - . . . . | E5 - - C5 A4 - C5 - | G5 - - F5 E5 - D5 - | C5 - A4 - F4 - A4 - | G4 - - - B4 - D5 -';
      k.line('box', A, { vol: 0.13, send: 0.45 });
      k.line('boop', A, { from: 32, vol: 0.12, short: 0.97, send: 0.4 });
      k.line('box', A, { from: 32, up: 12, vol: 0.05, send: 0.5, pan: 0.4 });
      k.line('boop', B, { from: 64, vol: 0.13, short: 0.97, send: 0.4, echo: 0.35, gap: 1.5 });
      k.line('box', A, { from: 96, vol: 0.12, send: 0.45 });
      k.line('marimba', A, { from: 96, up: -12, vol: 0.1, send: 0.3, pan: -0.3 });
      each('C G F G Am C Dm C  C G F G Am C G C  C Am Dm G Am C F G  C G F G Am C G C', (c, bar) => {
        const b = bar * 4,
          n = notes(c),
          r = root(c, 2);
        k.note('chipbass', r, b, 2.8, { vol: 0.1 });
        // the waves: up and down again
        [0, 1, 2, 1].forEach((i, j) => {
          k.note('blip', n[i], b + j, 0.8, { vol: 0.05, pan: j % 2 ? 0.35 : -0.35, send: 0.4 });
          k.note('blip', up(n[(i + 1) % 3]), b + j + 0.5, 0.6, { vol: 0.03, pan: j % 2 ? -0.35 : 0.35, send: 0.5 });
        });
        if (bar % 2 === 0) k.hit('shaker', b + 3, { vol: 0.05, pan: 0.3 });
        if (bar % 8 === 7) k.bubble(up(n[2]), b + 3, { vol: 0.06 });
      });
      return [k, { bright: 6500, size: 0.85, room: 1 }];
    },
  },
  {
    id: 'closingsale',
    name: 'Closing Sale',
    about: 'Everything must go, especially you',
    make() {
      const k = new Desk({ bpm: 144, bars: 32, seed: 103 });
      const A =
          'A4 . A4 B4 C5 . A4 . | E5 . E5 D5 C5 . B4 . | A4 . C5 E5 A5 . G5 . | E5 - - - . . . . | F5 . F5 E5 D5 . F5 . | E5 . E5 D5 C5 . E5 . | D5 . C5 B4 G4 . B4 . | A4 - - - . . . .',
        B =
          'A5 - - . G5 F5 E5 - | F5 - - . E5 D5 C5 - | D5 - F5 - A5 - F5 - | E5 - - - B4 - E5 - | A5 - - . G5 F5 E5 - | C6 - - . B5 A5 G5 - | F5 - D5 - B4 - G4 - | A4 - - - E5 - G5 -';
      k.line('beep', A, { vol: 0.12, short: 0.75, send: 0.12 });
      k.line('beep', A, { from: 32, vol: 0.12, short: 0.75, send: 0.12 });
      k.line('marimba', A, { from: 32, up: 12, vol: 0.08, pan: 0.35 });
      k.line('boop', B, { from: 64, vol: 0.14, short: 0.95, send: 0.2 });
      k.line('beep', A, { from: 96, vol: 0.12, short: 0.75, send: 0.12 });
      k.line('boop', A, { from: 96, up: -12, vol: 0.08, short: 0.8, pan: -0.3 });
      each('Am C Am Em Dm C G Am  Am C Am Em Dm C G Am  Am F Dm Em Am C G Am  Am C Am Em Dm C G Am', (c, bar) => {
        const b = bar * 4,
          n = notes(c),
          r = root(c, 2);
        for (let s = 0; s < 4; s++) k.note('chipbass', s % 2 ? up(r) : r, b + s, 0.45, { vol: 0.15 });
        for (const t of [0.5, 1.5, 2.5, 3.5]) k.note('blip', n[Math.floor(t) % 3], b + t, 0.2, { vol: 0.05, pan: 0.35 });
        k.hit('thump', b, { vol: 0.3 });
        k.hit('thump', b + 1.5, { vol: 0.18 });
        k.hit('thump', b + 2, { vol: 0.26 });
        for (let s = 0; s < 8; s++) k.hit('shaker', b + s / 2, { vol: s % 2 ? 0.05 : 0.03, pan: 0.3 });
      });
      return [k, { bright: 8200, size: 0.4, room: 1 }];
    },
  },
];
