// The music. Every tune is in C major or A minor, because the typing game plays a note from C for each correct key. (The sneaky one and the pirates borrow a note here and there.)
import { Desk } from './synth.js';
import { CH, ROOT, notes, root, fifth, each } from './chords.js';
import { MERPAL } from './merpal.js';
import { MERPAL2 } from './merpal2.js';
import { INSIDE } from './inside.js';
import { TRADEWIND } from './tradewind.js';
void CH;
void ROOT;

export const TRACKS = [
  {
    id: 'arcade',
    name: 'Barnacle Arcade',
    about: 'Beeps and boops from an old game machine',
    make() {
      const k = new Desk({ bpm: 116, bars: 32, seed: 3 });
      const A =
        'E5 - G5 E5 C5 - . G4 | A4 - C5 - E5 - D5 C5 | F5 - A5 F5 C5 - . A4 | D5 - G5 - B4 - D5 - | E5 - G5 E5 C6 - . B5 | A5 - E5 - C5 - D5 E5 | F5 - A5 - G5 - D5 - | C5 - - - . . . .';
      const B =
        'A5 - - F5 C5 - F5 - | B5 - - G5 D5 - G5 - | G5 - - E5 B4 - E5 - | A5 - - - E5 - C5 - | F5 - A5 - C6 - A5 - | G5 - B5 - D6 - B5 - | C6 - - - G5 - E5 - | D5 - - - G4 - B4 -';
      const low =
        'C5 - E5 C5 G4 - . E4 | E4 - A4 - C5 - B4 A4 | A4 - C5 A4 F4 - . F4 | B4 - D5 - G4 - B4 - | C5 - E5 C5 E5 - . G5 | E5 - C5 - A4 - B4 C5 | A4 - C5 - B4 - G4 - | E4 - - - . . . .';
      k.line('beep', A, { vol: 0.15, short: 0.9, send: 0.12 });
      k.line('beep', A, { from: 32, vol: 0.14, short: 0.9, send: 0.12, pan: -0.15 });
      k.line('boop', low, { from: 32, vol: 0.075, short: 0.85, pan: 0.35 });
      k.line('boop', B, { from: 64, vol: 0.12, short: 0.95, send: 0.2 });
      k.line(
        'beep',
        'E5 - - - - - . . | . . C5 - D5 - E5 - | G5 - - - - - . . | . . D5 - B4 - G4 - | E5 - - - - - . . | . . C5 - E5 - A5 - | G5 - - - - - . . | . . . . . . . .',
        { from: 96, vol: 0.1, echo: 0.45, gap: 0.75, send: 0.25 },
      );
      each('C Am F G C Am F C  C Am F G C Am F C  F G Em Am F G C G  Am F C G Am F G G', (c, bar) => {
        const n = notes(c),
          b = bar * 4,
          end = bar % 8 === 7;
        for (let s = 0; s < 8; s++)
          k.note(
            'blip',
            n[[0, 1, 2, 1, 0, 2, 1, 2][s]].replace(/\d/, (d) => +d + 1),
            b + s / 2,
            0.4,
            { vol: bar >= 24 ? 0.075 : 0.05, pan: s % 2 ? 0.45 : -0.45, send: 0.18 },
          );
        const r = root(c, 2),
          f = fifth[c[0]] + (c[0] === 'C' || c[0] === 'E' || c[0] === 'D' ? 2 : 3);
        [
          [0, r, 0.8],
          [1.5, r, 0.4],
          [2, f, 0.8],
          [3, r, 0.4],
          [3.5, f, 0.4],
        ].forEach(([at, x, l]) => (bar >= 24 && at % 2 ? 0 : k.note('chipbass', x, b + at, l, { vol: 0.19, send: 0.02 })));
        if (bar < 24) {
          k.hit('thump', b, { vol: 0.17 });
          k.hit('thump', b + 2, { vol: 0.14 });
          k.bubble('G4', b + 1, { vol: 0.12 });
          k.bubble('C5', b + 3, { vol: 0.12 });
        }
        for (let s = 0.5; s < 4; s++) k.hit('hat', b + s, { vol: bar < 24 ? 0.09 : 0.05, pan: 0.2 });
        if (end) ['C5', 'E5', 'G5', 'C6'].forEach((x, i) => k.bubble(x, b + 2 + i * 0.25, { vol: 0.1, pan: -0.5 + i * 0.33 }));
      });
      return [k, { bright: 9000, size: 0.35, room: 0.8 }];
    },
  },

  {
    id: 'hammock',
    name: 'Homework in a Hammock',
    about: 'Slow, sleepy beats for thinking',
    make() {
      const k = new Desk({ bpm: 74, bars: 24, swing: 0.085, seed: 8 });
      each('Fmaj9 Em7 Dm9 Cmaj7 Fmaj9 Em7 Am9 G6  Fmaj9 Em7 Dm9 Cmaj7 Fmaj9 Em7 Am9 G6  Dm9 Em7 Fmaj9 Am9 Dm9 Em7 Fmaj9 G6', (c, bar) => {
        const b = bar * 4,
          n = notes(c),
          calm = bar >= 16 && bar < 20;
        n.forEach((x, i) => {
          k.note('keys', x, b, 1.4, { vol: 0.1, pan: -0.3 + i * 0.2, late: i * 0.012, send: 0.25 });
          k.note('keys', x, b + (bar % 2 ? 1.5 : 2.5), bar % 2 ? 2.2 : 1.2, {
            vol: 0.075,
            pan: -0.3 + i * 0.2,
            late: i * 0.009,
            send: 0.25,
          });
        });
        const r = root(c, 2);
        k.note('bass', r, b, 1.3, { vol: 0.26, send: 0.02 });
        k.note('bass', r, b + 1.5, 0.45, { vol: 0.17, send: 0.02 });
        k.note('bass', fifth[c[0]] + (c[0] === 'C' || c[0] === 'D' || c[0] === 'E' ? 2 : 3), b + 2.5, 0.9, { vol: 0.2, send: 0.02 });
        if (!calm) {
          k.hit('kick', b, { vol: 0.24 });
          k.hit('kick', b + 2.5, { vol: 0.19 });
          if (bar % 4 === 3) k.hit('kick', b + 1.5, { vol: 0.16 });
          k.hit('brush', b + 1, { vol: 0.17, late: 0.014, send: 0.15 });
          k.hit('brush', b + 3, { vol: 0.17, late: 0.014, send: 0.15 });
        }
        for (let s = 0; s < 4; s += 0.5) k.hit('hat', b + s, { vol: s % 1 ? 0.034 : 0.055, pan: 0.25, late: k.r() * 0.008 });
        for (let i = 0; i < 5; i++)
          k.bubble(84 + Math.floor(k.r() * 16), b + k.r() * 4, { vol: 0.006 + k.r() * 0.008, big: 0.4, pan: k.r() * 1.6 - 0.8, send: 0.1 });
      });
      k.line(
        'vibes',
        '. . . . E5 - G5 - | . . D5 - - - . . | . . . . C5 - E5 - | . . B4 - - - . . | . . . . E5 - G5 A5 | . . G5 - - - D5 - | E5 - - - . . C5 - | D5 - - - . . . .',
        { from: 32, vol: 0.17, send: 0.35, echo: 0.3, gap: 1.5, times: 2 },
      );
      k.line(
        'flute',
        'A4 - - - - - C5 - | B4 - - - - - . . | C5 - - - - - E5 - | D5 - - - E5 - D5 - | A4 - - - C5 - F5 - | E5 - - - D5 - B4 - | C5 - - - A4 - C5 - | D5 - - - - - . .',
        { from: 64, vol: 0.095, send: 0.4 },
      );
      return [k, { bright: 6500, size: 0.55, room: 0.9, wobble: 34 }];
    },
  },

  {
    id: 'whale',
    name: 'A Whale Is Thinking',
    about: 'Very calm. Waves, bells, and one whale',
    make() {
      const k = new Desk({ bpm: 60, bars: 18, seed: 21 });
      each('Fmaj7 Cadd9 Am7 Gsus Fmaj7 Em7 Am7 Dm9 Gsus', (c, i) => {
        const b = i * 8;
        notes(c).forEach((x, j) => k.note('pad', x, b, 7.4, { vol: 0.062, pan: -0.45 + j * 0.3, send: 0.5 }));
        k.note('deep', root(c, 2), b, 7.4, { vol: 0.1, send: 0.15 });
        k.note('bell', root(c, 3), b, 1, { vol: 0.045, send: 0.6 });
      });
      k.line(
        'bell',
        '. . E5 - . . G5 - | . . . . C5 - . . | . . D5 - . . G5 - | E5 - . . . . . . | . . C5 - . . E5 - | . . A5 - . . . . | . . G5 - . . D5 - | C5 - . . . . . . | . . A4 - . . C5 - | . . E5 - . . . . | . . B4 - . . D5 - | G5 - . . . . . . | . . E5 - . . C5 - | . . . . A4 - . . | . . D5 - . . E5 - | A5 - . . . . . . | . . G5 - . . D5 - | . . . . G4 - . .',
        { vol: 0.11, send: 0.75, echo: 0.42, gap: 1.5, times: 3 },
      );
      k.whale('A2', 'E3', 12, 4.2, { vol: 0.09, pan: -0.5 });
      k.whale('E3', 'C3', 17.5, 3.4, { vol: 0.075, pan: -0.35 });
      k.whale('G2', 'D3', 50, 4.6, { vol: 0.09, pan: 0.5 });
      k.whale('D3', 'A2', 56, 4, { vol: 0.07, pan: 0.35 });
      [5, 22, 29, 38, 47, 63, 70].forEach((b) => {
        const p = k.r() * 1.4 - 0.7;
        for (let i = 0; i < 6; i++)
          k.bubble(['C5', 'E5', 'G5', 'A5', 'C6', 'E6'][i], b + i * 0.16 + k.r() * 0.1, { vol: 0.03, pan: p, send: 0.6 });
      });
      k.surf(9, { vol: 0.012, low: 250, high: 1100 });
      return [k, { bright: 8000, size: 0.92, room: 1.5, thin: 0.45 }];
    },
  },

  {
    id: 'crab',
    name: 'Crab on Vacation',
    about: 'Steel drums on a sunny beach',
    make() {
      const k = new Desk({ bpm: 106, bars: 32, seed: 5 });
      const A =
        '. G4 C5 E5 - D5 C5 - | . A4 C5 F5 - E5 C5 - | . B4 D5 G5 - F5 D5 - | E5 - C5 - G4 - . . | . G4 C5 E5 - G5 E5 - | . A5 - F5 A5 G5 F5 - | . G5 F5 D5 - B4 D5 - | C5 - - . . . . .';
      const B =
        'A5 - . F5 - C5 F5 A5 | G5 - . E5 - C5 E5 - | F5 - . D5 - B4 D5 F5 | E5 - - - . . . . | A5 - . F5 - C5 F5 A5 | G5 - . E5 - C5 E5 G5 | F5 - D5 - G5 - B4 - | C5 - - . . . . .';
      k.line('pan', A, { vol: 0.17, send: 0.25 });
      k.line('pan', A, { from: 32, vol: 0.15, send: 0.25, pan: -0.12 });
      k.line(
        'pan',
        A.replace(
          /([A-G])(\d)/g,
          (_, n, o) => ({ C: 'E', D: 'F', E: 'G', F: 'A', G: 'B', A: 'C', B: 'D' })[n] + (+o + (/[AB]/.test(n) ? 1 : 0)),
        ),
        { from: 32, up: -12, vol: 0.075, send: 0.25, pan: 0.4 },
      );
      k.line('pan', B, { from: 64, vol: 0.16, send: 0.25 });
      k.line(
        'marimba',
        'C5 E5 G5 E5 C5 E5 G5 E5 | A4 C5 F5 C5 A4 C5 F5 C5 | B4 D5 G5 D5 B4 D5 G5 D5 | C5 E5 G5 E5 C5 . . . | C5 E5 G5 E5 C5 E5 G5 E5 | A4 C5 F5 C5 A4 C5 F5 C5 | B4 D5 G5 D5 B4 D5 G5 D5 | C5 E5 G5 C6 . . . .',
        { from: 96, vol: 0.17, send: 0.2 },
      );
      k.line(
        'pan',
        '. . . . . . E5 - | . . . . . . C5 - | . . . . . . D5 - | . . . . . . . . | . . . . . . G5 - | . . . . . . F5 - | . . . . . . D5 - | C5 - . . . . . .',
        { from: 96, vol: 0.12, send: 0.35, echo: 0.4 },
      );
      each('C F G C C F G C  C F G C C F G C  F C G C F C G C  C F G C C F G C', (c, bar) => {
        const b = bar * 4,
          n = notes(c),
          soft = bar >= 24;
        if (!soft)
          [0.5, 1.5, 2.5, 3.5].forEach((s) =>
            n.forEach((x, i) => k.note('marimba', x, b + s, 0.3, { vol: 0.075, pan: -0.4 + i * 0.12, send: 0.15 })),
          );
        [
          [0, root(c, 2), 1.2],
          [1.5, root(c, 2), 1.2],
          [3, fifth[c[0]] + (c[0] === 'C' ? 2 : 3), 0.8],
        ].forEach(([s, x, l]) => k.note('bass', x, b + s, l, { vol: 0.19, send: 0.03 }));
        for (let s = 0; s < 4; s += 0.25) k.hit('shaker', b + s, { vol: s % 1 === 0.5 ? 0.075 : s % 0.5 ? 0.022 : 0.04, pan: 0.35 });
        [
          [0.75, 'conga', 0.07],
          [1.5, 'congalow', 0.1],
          [2.75, 'conga', 0.06],
          [3.5, 'congalow', 0.1],
        ].forEach(([s, x, v]) => k.hit(x, b + s, { vol: v, pan: -0.3, send: 0.15 }));
        if (!soft) k.hit('thump', b, { vol: 0.16 });
        if (bar % 4 === 3) ['G4', 'C5', 'E5'].forEach((x, i) => k.bubble(x, b + 3 + i * 0.25, { vol: 0.09, pan: 0.5 - i * 0.4 }));
      });
      return [k, { bright: 11000, size: 0.45, room: 0.9 }];
    },
  },

  {
    id: 'teapot',
    name: 'The Teapot Waltz',
    about: 'A music box with a little magic in it',
    make() {
      const k = new Desk({ bpm: 104, beats: 3, bars: 32, seed: 13 });
      k.line(
        'box',
        'G5 - - - E5 - | B5 - - - G5 - | A5 - G5 - F5 - | D5 - - - - - | E5 - F5 - G5 - | C6 - - - A5 - | F5 - A5 - F5 - | G5 - - - - - | G5 - - - E5 - | B5 - - - G5 - | A5 - B5 - C6 - | D6 - - - B5 - | C6 - - - A5 - | F5 - A5 - F5 - | D5 - - - B4 - | C5 - - - - -',
        { vol: 0.17, send: 0.4 },
      );
      k.line(
        'box',
        'E6 - - - C6 - | B5 - - - - - | C6 - - - A5 - | G5 - - - - - | A5 - B5 - C6 - | B5 - G5 - E5 - | F5 - G5 - A5 - | B5 - - - - - | C6 - A5 - F5 - | D6 - B5 - G5 - | E6 - B5 - G5 - | C6 - - - A5 - | A5 - - - F5 - | G5 - F5 - D5 - | C5 - - - - - | . . . . . .',
        { from: 48, vol: 0.16, send: 0.4, echo: 0.25, gap: 1, times: 2 },
      );
      k.line(
        'flute',
        'C5 - - - - - | B4 - - - - - | A4 - - - C5 - | B4 - - - - - | C5 - - - - - | E5 - - - - - | D5 - - - - - | B4 - - - D5 - | C5 - - - - - | B4 - - - - - | F4 - - - A4 - | B4 - - - - - | E5 - - - - - | D5 - - - - - | B4 - - - G4 - | E4 - - - - -',
        { vol: 0.045, send: 0.5, pan: 0.3 },
      );
      each('C Em F G C Am Dm G  C Em F G Am Dm G C  Am Em F C Am Em F G  F G Em Am Dm G C C', (c, bar) => {
        const b = bar * 3,
          n = notes(c);
        k.note('harp', root(c, 3), b, 1, { vol: 0.17, pan: -0.25, send: 0.25 });
        [1, 2].forEach((s) =>
          n.forEach((x, i) =>
            k.note('harp', x, b + s, 0.7, { vol: s === 1 ? 0.062 : 0.05, pan: 0.1 + i * 0.15, late: i * 0.016, send: 0.3 }),
          ),
        );
        if (bar >= 16) k.note('pad', root(c, 3), b, 2.6, { vol: 0.05, send: 0.4 });
        if (bar % 8 === 7)
          ['C5', 'G4', 'E5', 'C5', 'G5'].forEach((x, i) => k.bubble(x, b + 1 + i * 0.33, { vol: 0.07, big: 1.25, pan: -0.4 + i * 0.2 }));
        if (bar === 31) ['C6', 'E6', 'G6', 'C7'].forEach((x, i) => k.note('box', x, b + 0.5 + i * 0.25, 1, { vol: 0.06, send: 0.6 }));
      });
      return [k, { bright: 11000, size: 0.8, room: 1.2, thin: 0.3 }];
    },
  },

  {
    id: 'tiptoe',
    name: 'Tiptoe (You Have No Toes)',
    about: 'Sneaky music for sneaking',
    make() {
      const k = new Desk({ bpm: 98, bars: 32, swing: 0.1, seed: 17 });
      const A =
        '. . E5 . D#5 . E5 . | C5 . . . A4 . . . | . . D5 . C5 . D5 . | B4 . . . E4 . . . | . . E5 . D#5 . E5 . | A5 . . . E5 . . . | F5 . E5 . D5 . B4 . | A4 . . . . . . .';
      const walk =
        'A2 . C3 . D3 . D#3 . | E3 . D3 . C3 . B2 . | D3 . F3 . A3 . F3 . | E3 . D3 . C3 . B2 . | A2 . C3 . D3 . D#3 . | E3 . D3 . C3 . A2 . | D3 . D3 . E3 . E3 . | A2 . . . E3 . G#2 .';
      const walk2 =
        'F2 . A2 . C3 . A2 . | C3 . E3 . G3 . E3 . | D3 . F3 . A3 . F3 . | A2 . C3 . E3 . C3 . | F2 . A2 . C3 . A2 . | C3 . E3 . G3 . E3 . | E3 . G#2 . B2 . E3 . | A2 . . . E3 . G#2 .';
      k.line('reed', A, { vol: 0.13, short: 0.55, send: 0.2 });
      k.line(
        'vibes',
        'A5 - - . F5 - . . | G5 - - . E5 - . . | F5 - - . D5 - . . | E5 - - - - - . . | A5 - - . F5 - . . | G5 - - . C6 - . . | B5 - . G#5 - . E5 . | A5 . . . . . . .',
        { from: 32, vol: 0.12, send: 0.35 },
      );
      k.line('reed', A, { from: 64, vol: 0.12, short: 0.55, send: 0.2, pan: -0.2 });
      k.line('pizz', A, { from: 64.5, up: 12, vol: 0.06, send: 0.3, pan: 0.45 });
      k.line(
        'pizz',
        '. . . . . . . . | . . C5 . E5 . . . | . . . . . . . . | . . B4 . G#4 . . . | . . . . . . . . | . . E5 . A5 . . . | . . . . . . . . | . . A4 . A4 . . .',
        { from: 96, vol: 0.14, send: 0.35, pan: 0.2 },
      );
      [walk, walk2, walk, walk].forEach((w, i) => k.line('pizz', w, { from: i * 32, vol: 0.27, send: 0.12 }));
      each('Am Am Dm E Am Am Dm Am  F C Dm Am F C E Am  Am Am Dm E Am Am Dm Am  Am Am Dm E Am Am Dm Am', (c, bar) => {
        const b = bar * 4;
        if (bar < 24)
          [1.5, 3.5].forEach((s) =>
            notes(c).forEach((x, i) => k.note('pizz', x, b + s, 0.3, { vol: 0.05, pan: -0.5 + i * 0.12, send: 0.2 })),
          );
        [1, 3].forEach((s) => k.hit('snap', b + s, { vol: 0.12, pan: 0.15, send: 0.35 }));
        for (let s = 0; s < 4; s += 0.5) k.hit('hat', b + s, { vol: s % 1 ? 0.028 : 0.018, pan: -0.25 });
        if (bar % 2) k.bubble(bar % 4 === 1 ? 'A4' : 'E4', b + 2, { vol: 0.09, big: 1.3, pan: 0.5 });
      });
      return [k, { bright: 9000, size: 0.5, room: 0.9 }];
    },
  },

  {
    id: 'disco',
    name: 'Jellyfish Disco',
    about: 'Glowing, bouncy, and slightly wobbly',
    make() {
      const k = new Desk({ bpm: 112, bars: 32, seed: 29 });
      const lead =
        'E5 - . E5 - D5 C5 - | D5 - . D5 - B4 G4 - | B4 - . B4 - D5 E5 - | C5 - - - - - . . | A5 - . A5 - G5 E5 - | G5 - . G5 - D5 B4 - | E5 - D5 - B4 - G4 - | A4 - - - - - . .';
      k.line('flute', lead, { from: 32, vol: 0.15, send: 0.35, echo: 0.3, gap: 0.75, times: 2 });
      k.line('flute', lead, { from: 96, vol: 0.14, send: 0.35 });
      k.line('bell', lead, { from: 96, up: 12, vol: 0.035, send: 0.5, pan: 0.3 });
      each(
        'Fmaj7 G Em7 Am7 Fmaj7 G Em7 Am7  Fmaj7 G Em7 Am7 Fmaj7 G Em7 Am7  Dm9 Am7 Fmaj7 G Dm9 Am7 Fmaj7 Gsus  Fmaj7 G Em7 Am7 Fmaj7 G Em7 Am7',
        (c, bar) => {
          const b = bar * 4,
            n = notes(c),
            quiet = bar >= 16 && bar < 24,
            up = [...n, ...n.map((x) => x.replace(/\d/, (d) => +d + 1))];
          n.forEach((x, i) => k.note('warm', x, b, 3.9, { vol: 0.07, pan: -0.4 + i * 0.25, send: 0.25, to: 'pump' }));
          const pat = [0, 2, 4, 3, 1, 4, 5, 2, 0, 3, 5, 4, 2, 5, 3, 1];
          for (let s = 0; s < 16; s++)
            if (quiet || s % 4 !== 3)
              k.note('pluck', up[pat[s] % up.length], b + s / 4, 0.2, {
                vol: (quiet ? 0.1 : 0.062) * (s % 4 ? 0.75 : 1),
                pan: Math.sin(s * 1.1) * 0.6,
                send: 0.3,
              });
          const lo = root(c, /[FGA]/.test(c[0]) ? 1 : 2),
            hi = lo[0] + (+lo[1] + 1);
          if (!quiet)
            for (let s = 0; s < 4; s++) {
              k.note('bass', lo, b + s, 0.35, { vol: 0.2, send: 0.02, to: 'pump' });
              k.note('bass', hi, b + s + 0.5, 0.35, { vol: 0.17, send: 0.02 });
            }
          else k.note('bass', hi, b, 3.6, { vol: 0.18, send: 0.05 });
          for (let s = 0; s < 4; s++) {
            if (!quiet || bar >= 20) k.hit('kick', b + s, { vol: quiet ? 0.12 : 0.2 });
            k.hit('hat', b + s + 0.5, { vol: quiet ? 0.03 : 0.065, pan: 0.15 });
          }
          if (!quiet) [1, 3].forEach((s) => k.hit('snap', b + s, { vol: 0.09, send: 0.3 }));
          if (bar % 4 === 3)
            ['E5', 'A5', 'C6', 'E6', 'A6'].forEach((x, i) =>
              k.bubble(x, b + 2.75 + i * 0.25, { vol: 0.07, pan: -0.6 + i * 0.3, send: 0.4 }),
            );
        },
      );
      return [k, { bright: 11000, size: 0.6, room: 0.95, pump: 0.6 }];
    },
  },
  ...MERPAL,
  ...MERPAL2,
  ...INSIDE,
  ...TRADEWIND,
];
// What plays where, until she picks a favorite.
export const PLACE = {
  typing: 'hammock',
  code: 'arcade',
  mystery: 'tiptoe',
  math: 'teapot',
  escape: 'whale',
  two: 'hammock',
  story: 'disco',
  play: 'crab',
  play2: 'teapot',
  play3: 'arcade',
  play4: 'tiptoe',
  play5: 'hammock',
  play6: 'whale',
  playboss: 'arcade',
  merpal: 'follow',
  mpcamp: 'kelp',
  mpdeep: 'down',
  mpfight: 'splash',
  mppirates: 'finders',
  mpcaptain: 'hands',
  mpice: 'coldfeet',
  mpwaltz: 'teapot',
  mpforge: 'cogs',
  mppark: 'saturday',
  mpring: 'hands',
  mpcastle: 'minute',
  mpking: 'twelve',
  inside: 'lubdub',
  inrace: 'fasttail',
  tradewind: 'saltandpepper',
  twsea: 'thelongway',
  twfight: 'closingsale',
};
export function render(id) {
  const [k, o] = TRACKS.find((t) => t.id === id).make();
  const [L, R] = k.finish(o);
  return { L, R, desk: k };
}
