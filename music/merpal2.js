// Five more songs for Merpal: for the cold, the forge, the park, the castle and the king.
import { Desk } from './synth.js';
import { notes, root, fifth, each } from './chords.js';
const up = (x, n = 1) => x.replace(/\d/, (d) => +d + n),
  low5 = (c) => fifth[c[0]] + (/[CED]/.test(c[0]) ? 2 : 3);
const drums = (k, b, text, v = 1) =>
  [...text.replace(/\s/g, '')].forEach((c, i) => {
    const t = b + i / 4;
    if (c === 'k') k.hit('kick', t, { vol: 0.22 * v });
    if (c === 's') k.hit('snare', t, { vol: 0.14 * v, send: 0.12 });
    if (c === 'h') k.hit('hat', t, { vol: 0.05 * v, pan: 0.2 });
    if (c === 'r') k.hit('rim', t, { vol: 0.13 * v, pan: -0.3, send: 0.25 });
  });
export const MERPAL2 = [
  {
    id: 'coldfeet',
    name: 'Cold Feet',
    about: 'Tiny bells, and somebody who slides past',
    make() {
      const k = new Desk({ bpm: 116, bars: 32, seed: 71 });
      const A =
          'E5 - G5 - C6 - B5 - | G5 - - - E5 - . . | A5 - C6 - F5 - A5 - | G5 - - - D5 - . . | C6 - B5 A5 E5 - A5 - | B5 - - G5 E5 - - . | A5 G5 F5 E5 F5 - A5 - | G5 - - - - - . .',
        B =
          'F5 - A5 C6 - - A5 - | B5 - - D6 - - B5 - | G5 - B5 E6 - - B5 - | C6 - - - A5 - - . | D5 - F5 A5 - - F5 - | G5 - - B5 - - D6 - | C6 - - G5 E5 - G5 - | C5 - - - - - . .';
      k.line('box', A, { up: 12, vol: 0.15, send: 0.45 });
      k.line('box', A, { from: 32, up: 12, vol: 0.13, send: 0.45 });
      k.line('boop', A, { from: 32, vol: 0.09, send: 0.25, short: 0.9 });
      k.line('beep', B, { from: 64, vol: 0.11, send: 0.25, echo: 0.28, gap: 0.75, times: 2, short: 0.92 });
      k.line('bell', B, { from: 64, up: 12, vol: 0.045, send: 0.5, pan: 0.35 });
      k.line('box', A, { from: 96, up: 12, vol: 0.14, send: 0.45 });
      k.line('blip', A, { from: 96, up: 12, vol: 0.05, send: 0.3, pan: -0.4, short: 0.6 });
      each('C Em F G Am Em F G  C Em F G Am Em F G  F G Em Am Dm G C C  C Em F G Am Em F G', (c, bar) => {
        const b = bar * 4,
          n = notes(c),
          r = root(c, 2);
        for (let i = 0; i < 8; i++)
          k.note('blip', up(n[[0, 1, 2, 1, 0, 2, 1, 2][i]]), b + i * 0.5, 0.3, {
            vol: i % 2 ? 0.045 : 0.06,
            pan: Math.sin(i * 1.7) * 0.5,
            send: 0.3,
          });
        k.note('chipbass', r, b, 1.3, { vol: 0.18 });
        k.note('chipbass', low5(c), b + 2, 0.9, { vol: 0.15 });
        k.note('chipbass', up(r), b + 3.5, 0.4, { vol: 0.1 });
        if (bar >= 8) drums(k, b, bar % 4 === 3 ? 'k.h. s.h. k.h. s.ss' : 'k.h. s.h. k.k. s.h.', 0.7);
        else for (let s = 0; s < 4; s++) k.hit('hat', b + s + 0.5, { vol: 0.05, pan: 0.3 });
      });
      return [k, { bright: 9500, size: 0.7, room: 1 }];
    },
  },
  {
    id: 'cogs',
    name: 'Cogs and Kettles',
    about: 'Everything hisses, and all of it in time',
    make() {
      const k = new Desk({ bpm: 126, bars: 32, seed: 73 });
      const A =
          'A4 . A4 C5 . E5 . C5 | A4 . A4 C5 . E5 - - | F5 . E5 C5 . A4 . C5 | D5 . D5 B4 . G4 - - | A4 . A4 C5 . E5 . G5 | A5 . G5 E5 . C5 - - | F5 . E5 D5 . C5 . A4 | B4 . G#4 B4 . E5 - -',
        B =
          'A5 - - F5 C5 - F5 - | B5 - - G5 D5 - G5 - | C6 - B5 A5 E5 - A5 - | C6 - - - - - . . | A5 - F5 - C6 - A5 - | B5 - G5 - D6 - B5 - | G#5 - - B5 - - E6 - | E5 . E5 . G#5 . B5 .';
      k.line('boop', A, { vol: 0.13, short: 0.8 });
      k.line('boop', A, { from: 32, vol: 0.12, short: 0.8 });
      k.line('marimba', A, { from: 32, up: 12, vol: 0.13, pan: 0.35, send: 0.2 });
      k.line('beep', B, { from: 64, vol: 0.13, short: 0.92, send: 0.2, echo: 0.22, gap: 0.75, times: 2 });
      k.line('boop', A, { from: 96, vol: 0.12, short: 0.8 });
      k.line('blip', A, { from: 96, up: 12, vol: 0.06, short: 0.5, pan: -0.4 });
      each('Am Am F G Am Am F E  Am Am F G Am Am F E  F G Am Am F G E E  Am Am F G Am Am F E', (c, bar) => {
        const b = bar * 4,
          r = root(c, 2);
        [0, 0.75, 1.5, 2, 2.75, 3.5].forEach((t, i) =>
          k.note('chipbass', i % 3 === 2 ? up(r) : i === 3 ? low5(c) : r, b + t, 0.42, { vol: i % 3 ? 0.13 : 0.2 }),
        );
        notes(c).forEach((x, i) => k.note('pluck', x, b + 1, 0.3, { vol: 0.05, pan: -0.3 + i * 0.3 }));
        notes(c).forEach((x, i) => k.note('pluck', x, b + 3, 0.3, { vol: 0.05, pan: -0.3 + i * 0.3 }));
        // Hammers and steam.
        drums(k, b, bar % 8 === 7 ? 'k.rr s.rr k.ss s.ss' : bar % 2 ? 'k.r. s.r. kkr. s.rr' : 'k.r. s.r. k.r. s.r.');
        for (let i = 0; i < 4; i++) k.hit('shaker', b + i + 0.5, { vol: 0.075, pan: i % 2 ? 0.45 : -0.45 });
        if (bar % 4 === 3) k.hit('brush', b + 3, { vol: 0.12, pan: 0.2, send: 0.4 });
      });
      return [k, { bright: 8500, size: 0.4, room: 0.8 }];
    },
  },
  {
    id: 'saturday',
    name: 'Always Saturday',
    about: 'The carousel has not stopped for sixty years',
    make() {
      // In three: every bar has three beats, so 64 of them fill 48 ordinary ones.
      const k = new Desk({ bpm: 176, bars: 48, seed: 79 });
      const A =
          'G5 - E5 - C5 - | E5 - - - G5 - | F5 - D5 - B4 - | D5 - - - F5 - | B4 - D5 - G5 - | B5 - - A5 G5 - | E5 - G5 - C6 - | G5 - - - . . | E6 - C6 - G5 - | C6 - - - A5 - | A5 - F5 - A5 - | F5 - - - D5 - | G5 - A5 - B5 - | D6 - - B5 G5 - | C6 - G5 - E5 - | C5 - - - . .',
        B =
          'A5 - - G5 F5 - | C6 - - - A5 - | G5 - - F5 E5 - | C6 - - - G5 - | F5 - - E5 D5 - | B5 - - - F5 - | E5 - F5 - G5 - | E5 - - - . . | A5 - - G5 F5 - | C6 - - - A5 - | G5 - - F5 E5 - | E6 - - - C6 - | D6 - - A5 F5 - | B5 - - G5 D5 - | C6 - E5 - G5 - | C5 - - - . .';
      k.line('reed', A, { vol: 0.085, send: 0.25, short: 0.9 });
      k.line('box', A, { up: 12, vol: 0.1, send: 0.35, pan: 0.3 });
      k.line('flute', B, { from: 48, vol: 0.13, send: 0.3 });
      k.line('reed', A, { from: 96, vol: 0.085, send: 0.25, short: 0.9 });
      k.line('beep', A, { from: 96, up: 12, vol: 0.05, short: 0.7, pan: -0.35 });
      k.line('box', B, { from: 144, up: 12, vol: 0.13, send: 0.35 });
      k.line('reed', B, { from: 144, vol: 0.06, send: 0.25, pan: -0.2 });
      const CA = 'C C G G G G C C C Am F Dm G G C C',
        CB = 'F F C C G G C C F F C Am Dm G C C';
      each(`${CA} ${CB} ${CA} ${CB}`, (c, bar) => {
        const b = bar * 3;
        k.note('bass', bar % 2 ? low5(c) : root(c, 2), b, 0.9, { vol: 0.23 });
        for (const t of [1, 2])
          notes(c).forEach((x, i) => k.note('pizz', x, b + t, 0.3, { vol: 0.075, pan: -0.35 + i * 0.35, send: 0.15 }));
        k.hit('thump', b, { vol: 0.15 });
        for (const t of [1, 2]) k.hit('hat', b + t, { vol: 0.055, pan: 0.25 });
        if (bar % 4 === 3) k.hit('rim', b + 2.5, { vol: 0.09, pan: -0.4, send: 0.2 });
      });
      return [k, { bright: 8800, size: 0.5, room: 0.9 }];
    },
  },
  {
    id: 'minute',
    name: 'One Minute to Midnight',
    about: 'A big old castle, and one very loud clock',
    make() {
      const k = new Desk({ bpm: 88, bars: 24, seed: 83 });
      const A =
          'E5 - - C5 A4 - - . | F5 - - D5 A4 - - . | E5 - D5 - B4 - G#4 - | A4 - - - - - . . | A4 - C5 - F5 - - E5 | D5 - - F5 A5 - - . | G#5 - - E5 B4 - D5 - | E5 - - - - - . .',
        B =
          'A5 - - - G5 - E5 - | F5 - - - C5 - - - | D5 - F5 - A5 - C6 - | B5 - - - G5 - - - | C6 - - B5 A5 - - - | F5 - - A5 D5 - - - | E5 - - - G#5 - B5 - | A5 - - - - - . .';
      k.line('harp', A, { vol: 0.17, send: 0.45 });
      k.line('boop', A, { from: 32, vol: 0.09, send: 0.35 });
      k.line('bell', A, { from: 32, up: 12, vol: 0.05, send: 0.6, pan: 0.35 });
      k.line('boop', B, { from: 64, vol: 0.1, send: 0.4, echo: 0.3, gap: 1, times: 2 });
      each('Am Dm E Am F Dm E E  Am Dm E Am F Dm E E  Am F Dm G Am Dm E Am', (c, bar) => {
        const b = bar * 4,
          n = notes(c),
          r = root(c, 2);
        // Tick, tock.
        for (let i = 0; i < 4; i++) k.hit('rim', b + i, { vol: i % 2 ? 0.1 : 0.15, pan: i % 2 ? 0.4 : -0.4, send: 0.5 });
        for (let i = 0; i < 8; i++)
          k.note('pluck', n[[0, 1, 2, 1, 0, 1, 2, 1][i]], b + i * 0.5, 0.4, { vol: 0.06, pan: Math.sin(i) * 0.4, send: 0.3 });
        k.note('chipbass', r, b, 2.8, { vol: 0.17, send: 0.1 });
        k.note('chipbass', low5(c), b + 3, 0.8, { vol: 0.12 });
        if (bar >= 8) n.forEach((x, i) => k.note('warm', x, b, 3.9, { vol: 0.035, pan: -0.4 + i * 0.4, send: 0.4 }));
        if (bar >= 16) k.hit('thump', b, { vol: 0.17 });
      });
      return [k, { bright: 8000, size: 0.9, room: 1.3, thin: 0.4 }];
    },
  },
  {
    id: 'twelve',
    name: 'Before It Strikes Twelve',
    about: 'For the very last fight',
    make() {
      const k = new Desk({ bpm: 154, bars: 48, seed: 89 });
      const A =
          'A5 . E5 . A5 B5 C6 - | A5 - - F5 C5 - F5 - | G5 . D5 . G5 A5 B5 - | G5 - - E5 B4 - E5 - | A5 . E5 . A5 B5 C6 - | F6 - E6 - C6 - A5 - | D6 - C6 - A5 - F5 - | G#5 - B5 - E6 - - .',
        low =
          'C5 . C5 . C5 D5 E5 - | F5 - - C5 A4 - C5 - | B4 . B4 . B4 C5 D5 - | E5 - - B4 G4 - B4 - | C5 . C5 . C5 D5 E5 - | A5 - A5 - F5 - C5 - | F5 - F5 - D5 - A4 - | B4 - E5 - G#5 - - .',
        B =
          'C6 - A5 F5 C6 - A5 - | D6 - B5 G5 D6 - B5 - | E6 - - C6 A5 - - E5 | A5 - B5 - C6 - E6 - | F6 - - C6 A5 - - F5 | G5 - A5 - B5 - D6 - | E6 - - B5 G#5 - - E5 | E5 F5 G#5 A5 B5 C6 D6 E6';
      // Four bars of ticking, and then it begins.
      for (let i = 0; i < 4; i++) k.note('bell', 'A3', i * 4, 3.5, { vol: 0.24, send: 0.7 });
      for (const f of [16, 48, 112]) {
        k.line('beep', A, { from: f, vol: 0.135, short: 0.86 });
        k.line('boop', low, { from: f, vol: 0.075, short: 0.86, pan: 0.35 });
      }
      k.line('boop', B, { from: 80, vol: 0.13, short: 0.92, send: 0.2, echo: 0.2, gap: 0.75, times: 2 });
      k.line('beep', B, { from: 144, vol: 0.13, short: 0.9, send: 0.15 });
      k.line('blip', B, { from: 144, up: 12, vol: 0.05, short: 0.6, pan: -0.4 });
      // A breath, with the bell over it.
      k.line('harp', 'A4 C5 E5 A5 E5 C5 A4 C5 | F4 A4 C5 F5 C5 A4 F4 A4 | D5 F5 A5 D6 A5 F5 D5 F5 | E5 G#5 B5 E6 B5 G#5 E5 B4', {
        from: 176,
        vol: 0.17,
        send: 0.4,
      });
      each(
        'Am Am Am Am  Am F G Em Am F Dm E  Am F G Em Am F Dm E  F G Am Am F G E E  Am F G Em Am F Dm E  F G Am Am F G E E  Am F Dm E',
        (c, bar) => {
          const b = bar * 4,
            r = root(c, 2),
            f = low5(c),
            calm = bar < 4 || bar >= 44;
          for (let i = 0; i < 4; i++) k.hit('rim', b + i, { vol: calm ? 0.13 : 0.05, pan: i % 2 ? 0.4 : -0.4, send: 0.3 });
          if (calm) {
            k.note('chipbass', r, b, 3.4, { vol: 0.17 });
            if (bar >= 44) k.note('bell', 'A3', b, 3.4, { vol: 0.17, send: 0.7 });
            return;
          }
          [r, r, up(r), r, f, f, up(r), up(r)].forEach((x, i) => k.note('chipbass', x, b + i / 2, 0.38, { vol: i % 2 ? 0.13 : 0.19 }));
          const n = notes(c);
          for (let i = 0; i < 16; i++)
            k.note('blip', up(n[[0, 1, 2, 1][i % 4]]), b + i / 4, 0.2, { vol: i % 4 ? 0.03 : 0.045, pan: Math.sin(i) * 0.5 });
          drums(k, b, bar % 8 === 3 ? 'k.h. s.ss k.s. ssss' : bar % 2 ? 'k.hk s.h. .kk. s.h.' : 'k.h. s.h. k.k. s.hh');
        },
      );
      return [k, { bright: 9500, size: 0.4, room: 0.8 }];
    },
  },
];
