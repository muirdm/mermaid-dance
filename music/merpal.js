// Songs for Merpal, in the manner of an old handheld: a tune on top, a second voice under it, quick broken chords, a busy bass, and drums made of noise.
import { Desk } from './synth.js';
import { notes, root, fifth, each } from './chords.js';
const up = (x, n = 1) => x.replace(/\d/, (d) => +d + n),
  low5 = (c) => fifth[c[0]] + (/[CED]/.test(c[0]) ? 2 : 3);
// Drums by the bar: k kick, s snare, h hat, o open hat. One mark for each sixteenth.
const drums = (k, b, text, v = 1) =>
  [...text.replace(/\s/g, '')].forEach((c, i) => {
    const t = b + i / 4;
    if (c === 'k') k.hit('kick', t, { vol: 0.23 * v });
    if (c === 's') k.hit('snare', t, { vol: 0.15 * v, send: 0.12 });
    if (c === 'h') k.hit('hat', t, { vol: 0.055 * v, pan: 0.2 });
    if (c === 'o') k.hit('shaker', t, { vol: 0.075 * v, pan: -0.2 });
    if (c === 'r') k.hit('rim', t, { vol: 0.12 * v, pan: 0.3, send: 0.2 });
  });
// Chords so fast that they sound like one shimmering note.
const arp = (k, c, b, beats, { vol = 0.05, pat = [0, 1, 2, 1], oct = 1, step = 0.25, gate = 0.2, inst = 'blip' } = {}) => {
  const n = notes(c).slice(0, 3);
  for (let i = 0; i < beats / step; i++) {
    const q = pat[i % pat.length];
    k.note(inst, up(n[q % 3], oct + Math.floor(q / 3)), b + i * step, gate, {
      vol: vol * (i % 4 ? 0.8 : 1),
      pan: Math.sin(i * 1.3) * 0.5,
      send: 0.15,
    });
  }
};

export const MERPAL = [
  {
    id: 'follow',
    name: 'Follow That Fish',
    about: 'A walking song for big adventures',
    make() {
      const k = new Desk({ bpm: 132, bars: 40, seed: 41 });
      const A =
        'G4 . C5 . E5 - D5 C5 | D5 - - B4 G4 - . . | A4 . C5 . E5 - D5 C5 | A5 - - G5 F5 - . . | G5 . E5 . C5 - D5 E5 | F5 - E5 D5 - - B4 - | C5 . A4 . B4 - D5 - | C5 - - - . G4 A4 B4';
      const A2 =
        'G4 . C5 . E5 - D5 C5 | D5 - - B4 G4 - . . | A4 . C5 . E5 - D5 C5 | A5 - - G5 F5 - . . | G5 . E5 . C5 - E5 G5 | A5 - G5 F5 - - D5 - | E5 . C5 . D5 - B4 - | C5 - - C5 C5 - . .';
      const under =
        'E4 . G4 . C5 - B4 G4 | B4 - - G4 D4 - . . | E4 . A4 . C5 - B4 A4 | C5 - - C5 A4 - . . | E5 . C5 . G4 - B4 C5 | D5 - C5 B4 - - G4 - | A4 . F4 . G4 - B4 - | G4 - - - . . . .';
      const B =
        'A5 - A5 G5 F5 - C5 - | B5 - B5 A5 G5 - D5 - | G5 - G5 F5 E5 - B4 - | C6 - - - A5 - - . | A5 - F5 - A5 C6 - - | B5 - G5 - B5 D6 - - | C6 - G5 - E5 - D5 - | G5 - - - . . . .';
      k.line('beep', A, { vol: 0.15, short: 0.88 });
      k.line('beep', A2, { from: 32, vol: 0.15, short: 0.88 });
      k.line('boop', under, { from: 32, vol: 0.07, short: 0.85, pan: 0.35 });
      k.line('boop', B, { from: 64, vol: 0.13, short: 0.92, send: 0.2, echo: 0.22, gap: 0.75, times: 2 });
      k.line('beep', A, { from: 96, vol: 0.14, short: 0.88, pan: -0.15 });
      k.line('beep', A, { from: 96, up: 12, vol: 0.04, short: 0.6, pan: 0.45 });
      k.line('boop', under, { from: 96, vol: 0.075, short: 0.85, pan: 0.35 });
      // Four bars to catch her breath, and four to run up to the beginning again.
      k.line(
        'beep',
        'C6 - G5 - E5 - G5 - | A5 - E5 - C5 - E5 - | F5 - C5 - A4 - C5 - | D5 - - - B4 - G4 - | G4 . A4 . B4 . C5 . | D5 . E5 . F5 . G5 . | A5 . B5 . C6 . D6 . | G5 G5 . G5 . G4 A4 B4',
        { from: 128, vol: 0.115, short: 0.8, echo: 0.35, gap: 0.75, times: 2 },
      );
      each('C G Am F C G F C  C G Am F C G F C  F G Em Am F G C G  C G Am F C G F C  C Am F G F G F G', (c, bar) => {
        const b = bar * 4,
          calm = bar >= 32 && bar < 36;
        arp(k, c, b, 4, { vol: calm ? 0.062 : 0.044 });
        const r = root(c, 2),
          f = low5(c);
        if (calm) k.note('chipbass', r, b, 3.4, { vol: 0.16 });
        else
          [
            [0, r],
            [0.5, up(r)],
            [1, r],
            [1.5, up(r)],
            [2, f],
            [2.5, up(f)],
            [3, r],
            [3.5, up(r)],
          ].forEach(([t, x]) => k.note('chipbass', x, b + t, 0.36, { vol: t % 1 ? 0.12 : 0.19, send: 0.02 }));
        if (!calm)
          drums(
            k,
            b,
            bar >= 36
              ? ['k.h. s.h. k.h. s.h.', 'k.h. s.h. k.h. s.h.', 'khsh khsh khsh khsh', 'k.s. ssk. s.s. ssss'][bar - 36]
              : bar % 8 === 7
                ? 'k.h. s.hh k.s. s.ss'
                : bar % 2
                  ? 'k.h. s.hk .hk. s.h.'
                  : 'k.h. s.h. k.k. s.hh',
          );
        else drums(k, b, 'k.h. ..h. ..h. ..h.', 0.7);
      });
      return [k, { bright: 9500, size: 0.35, room: 0.75 }];
    },
  },

  {
    id: 'splash',
    name: 'Splash Attack',
    about: 'Fast and fizzy, for a fight',
    make() {
      const k = new Desk({ bpm: 158, bars: 48, seed: 43 });
      const A =
        'A5 . A5 . E5 - G5 A5 | C6 - - B5 - A5 - G5 | A5 . A5 . F5 - G5 A5 | B5 - - A5 - G5 - D5 | E5 . E5 . A5 - B5 C6 | C6 - D6 C6 - A5 - F5 | D5 - F5 - A5 - D6 - | B5 - - G5 E5 - . .';
      const A2 = A.replace('D5 - F5 - A5 - D6 - | B5 - - G5 E5 - . .', 'D6 - C6 - B5 - G5 - | A5 - A5 A5 - - . .');
      const low =
        'C5 . C5 . C5 - E5 E5 | A5 - - G5 - E5 - E5 | F5 . F5 . C5 - E5 F5 | G5 - - F5 - D5 - B4 | C5 . C5 . E5 - G5 A5 | A5 - A5 A5 - F5 - C5 | A4 - D5 - F5 - A5 - | G5 - - E5 B4 - . .';
      const B =
        'C6 - - - A5 - F5 - | D6 - - - B5 - G5 - | E6 - - D6 - C6 - B5 | A5 - - - - - E5 - | F5 - A5 - C6 - F6 - | E6 - D6 - B5 - G5 - | A5 - - B5 - C6 - B5 | A5 - - - - - . .';
      k.line('beep', A, { from: 16, vol: 0.14, short: 0.85 });
      k.line('beep', A2, { from: 48, vol: 0.14, short: 0.85 });
      k.line('boop', low, { from: 48, vol: 0.065, short: 0.8, pan: 0.4 });
      k.line('boop', B, { from: 80, vol: 0.13, send: 0.25, echo: 0.25, gap: 0.75, times: 2 });
      k.line('beep', B, { from: 112, vol: 0.13, send: 0.2 });
      k.line('boop', B, { from: 112, up: -12, vol: 0.075, pan: 0.35 });
      // The riff that starts it, and comes back in the middle.
      const riff = 'A2 . A3 A2 . G2 A2 . | C3 . C4 C3 . B2 G2 . | A2 . A3 A2 . G2 A2 . | D3 . C3 . B2 . G2 .';
      k.line('chipbass', riff, { vol: 0.24, short: 0.85 });
      k.line('beep', riff, { up: 24, vol: 0.075, short: 0.6, pan: 0.3 });
      k.line('chipbass', `${riff} | ${riff}`, { from: 144, vol: 0.24, short: 0.85 });
      k.line(
        'beep',
        '. . . . E5 . G5 . | A5 - - - - - . . | . . . . E5 . G5 . | A5 - C6 - B5 - G5 - | . . . . A5 . B5 . | C6 - - - - - . . | . . . . C6 . D6 . | E6 - D6 - B5 - G5 -',
        { from: 144, vol: 0.12, echo: 0.4, gap: 0.5, times: 3 },
      );
      each(
        'Am C Am G  Am Am F G Am F Dm Em  Am Am F G Am F G Am  F G C Am F G Am Am  F G C Am F G Am Am  Am C Am G Am C Am G  Am Am F G',
        (c, bar) => {
          const b = bar * 4,
            riffy = bar < 4 || (bar >= 36 && bar < 44),
            r = root(c, 2);
          arp(k, c, b, 4, { vol: riffy ? 0.035 : 0.046, pat: [0, 1, 2, 3, 2, 1] });
          if (!riffy)
            for (let s = 0; s < 8; s++)
              k.note('chipbass', s === 3 || s === 6 ? up(r) : s === 7 ? low5(c) : r, b + s / 2, 0.38, {
                vol: s % 2 ? 0.14 : 0.2,
                send: 0.02,
              });
          drums(
            k,
            b,
            bar === 3 || bar % 8 === 3 ? 'k.h. s.h. k.s. ssss' : bar % 2 ? 'k.hk s.h. .kh. s.hh' : 'k.hh s.h. k.kh s.h.',
            riffy && bar > 3 ? 0.8 : 1,
          );
        },
      );
      k.line('boop', 'E5 . E5 . E5 . F5 G5 | A5 - - - G5 - E5 - | F5 . F5 . F5 . G5 A5 | B5 - G5 - B5 - D6 -', {
        from: 176,
        vol: 0.11,
        short: 0.8,
      });
      return [k, { bright: 10000, size: 0.25, room: 0.6 }];
    },
  },

  {
    id: 'finders',
    name: 'Finders Keepers',
    about: 'The pirates are coming, and they are very pleased with themselves',
    make() {
      const k = new Desk({ bpm: 228, beats: 6, bars: 40, seed: 47 });
      const A =
        'A4 - B4 C5 - B4 | A4 - E4 A4 - . | D5 - E5 F5 - E5 | D5 - A4 D5 - . | E5 - D#5 E5 - G#5 | B5 - A5 G#5 - E5 | A5 - E5 C5 - B4 | A4 - - . . .';
      const B =
        'F5 - F5 F5 - E5 | D5 - - A4 - - | E5 - E5 E5 - D5 | C5 - - A4 - - | D5 - E5 F5 - A5 | G#5 - - B5 - - | A5 - - - - - | . . . E4 F4 G#4';
      // They laugh at their own jokes.
      const ha =
        'A5 . A5 G#5 . G5 | F#5 . F5 E5 . . | . . . . . . | D#5 . D#5 E5 - - | A5 . A5 G#5 . G5 | F#5 . F5 E5 . . | D5 - C5 B4 - G#4 | A4 - - . . .';
      const o = { step: 1, short: 0.85 };
      k.line('reed', A, { ...o, vol: 0.14, send: 0.12 });
      k.line('beep', A, { ...o, from: 48, vol: 0.12 });
      k.line('reed', A, { ...o, from: 48, up: -12, vol: 0.09, pan: 0.3 });
      k.line('beep', B, { ...o, from: 96, vol: 0.13, send: 0.15 });
      k.line('reed', B, { ...o, from: 96, up: -12, vol: 0.085, pan: -0.35 });
      k.line('boop', ha, { ...o, from: 144, vol: 0.12, short: 0.6, pan: 0.2 });
      k.line('beep', A, { ...o, from: 192, vol: 0.13 });
      k.line('reed', A, { ...o, from: 192, vol: 0.07, pan: -0.3 });
      k.line(
        'beep',
        'C5 - D5 E5 - D5 | C5 - A4 C5 - . | F5 - G5 A5 - G5 | F5 - D5 F5 - . | G#5 - F#5 G#5 - B5 | D6 - C6 B5 - G#5 | C6 - A5 E5 - D5 | C5 - - . . .',
        { ...o, from: 192, vol: 0.06, pan: 0.45 },
      );
      each('Am Am Dm Dm E E Am Am  Am Am Dm Dm E E Am Am  Dm Dm Am Am Dm E Am E  Am Am E E Am Am E Am  Am Am Dm Dm E E Am Am', (c, bar) => {
        const b = bar * 6,
          n = notes(c),
          laugh = bar >= 24 && bar < 32,
          r = root(c, 2);
        k.note('chipbass', r, b, 1.6, { vol: 0.24, send: 0.03 });
        k.note('chipbass', low5(c), b + 3, 1.6, { vol: 0.19, send: 0.03 });
        if (!laugh) [2, 5].forEach((s) => n.forEach((x, i) => k.note('boop', x, b + s, 0.5, { vol: 0.036, pan: -0.4 + i * 0.3 })));
        else k.note('pizz', up(r), b + 5, 0.6, { vol: 0.12 });
        k.hit('kick', b, { vol: 0.24 });
        k.hit('kick', b + 3, { vol: 0.15 });
        k.hit('snare', b + 3, { vol: 0.1, send: 0.2 });
        [2, 5].forEach((s) => k.hit('hat', b + s, { vol: 0.05, pan: 0.25 }));
        if (bar % 8 === 7) [3, 3.5, 4, 4.5, 5, 5.5].forEach((s, i) => k.hit('snare', b + s, { vol: 0.06 + i * 0.012, send: 0.1 }));
        if (laugh && bar % 4 === 2)
          ['A3', 'G#3', 'G3', 'F#3'].forEach((x, i) => k.note('reed', x, b + i, 0.6, { vol: 0.15, pan: -0.2, send: 0.3 }));
      });
      return [k, { bright: 8000, size: 0.4, room: 0.8 }];
    },
  },

  {
    id: 'hands',
    name: 'All Hands on Deck',
    about: 'The pirate song again, but this time they mean it',
    make() {
      const k = new Desk({ bpm: 168, bars: 48, seed: 53 });
      const A =
        'A4 - B4 C5 . C5 B4 - | A4 . E4 . A4 - - . | D5 - E5 F5 . F5 E5 - | D5 . A4 . D5 - - . | E5 . D#5 . E5 . G#5 . | B5 - A5 G#5 - E5 - . | C5 . D5 . E5 - A5 - | G#5 - E5 - B4 - G#4 -';
      const A2 = A.replace('C5 . D5 . E5 - A5 - | G#5 - E5 - B4 - G#4 -', 'A5 - E5 - C5 - B4 - | A4 . A4 A4 A4 - . .');
      const B =
        'F5 - - - A5 - C6 - | B5 - - - G5 - - - | E5 - - - G5 - B5 - | A5 - - - E5 - - - | F5 - A5 - D6 - C6 - | B5 - G#5 - E5 - G#5 - | A5 - - - C6 - - - | B5 - - - G#5 - - -';
      k.line('beep', A, { from: 32, vol: 0.14, short: 0.86 });
      k.line('beep', A2, { from: 64, vol: 0.13, short: 0.86 });
      k.line('beep', A2, { from: 64, up: 12, vol: 0.05, short: 0.6, pan: 0.4 });
      k.line('boop', B, { from: 96, vol: 0.14, send: 0.25, echo: 0.2, gap: 0.5, times: 2 });
      k.line('beep', A2, { from: 128, vol: 0.13, short: 0.86, up: 12 });
      k.line('reed', A2, { from: 128, vol: 0.12, short: 0.86 });
      const run = 'A2 A3 G#2 A2 . A3 C3 B2 | A2 A3 G#2 A2 . E3 F3 E3 | D3 D4 C#3 D3 . D3 F3 E3 | E3 E3 . E3 G#3 . B3 .';
      for (const f of [0, 16, 160, 176]) k.line('chipbass', run, { from: f, vol: 0.25, short: 0.8 });
      for (const f of [16, 160]) k.line('beep', run, { from: f, up: 24, vol: 0.08, short: 0.55, pan: -0.3 });
      k.line('boop', 'E5 - - - D#5 - - - | E5 - - - - - . . | F5 - - - E5 - - - | G#5 - - - B5 - - -', { from: 176, vol: 0.12, send: 0.3 });
      each(
        'Am Am Dm E Am Am Dm E  Am Am Dm Dm E E Am E  Am Am Dm Dm E E Am Am  F G Em Am Dm E Am E  Am Am Dm Dm E E Am Am  Am Am Dm E Am Am Dm E',
        (c, bar) => {
          const b = bar * 4,
            riffy = bar < 8 || bar >= 40,
            r = root(c, 2),
            wide1 = bar >= 24 && bar < 32;
          arp(k, c, b, 4, { vol: riffy ? 0.03 : 0.045, pat: [0, 1, 2, 3], oct: wide1 ? 1 : 0 });
          if (!riffy)
            for (let s = 0; s < 8; s++)
              k.note('chipbass', s % 4 === 3 ? up(r) : s === 6 ? low5(c) : r, b + s / 2, 0.36, { vol: s % 2 ? 0.15 : 0.21, send: 0.02 });
          drums(
            k,
            b,
            bar % 8 === 7 ? 'k.s. k.s. ssss ssss' : wide1 ? 'k.h. h.h. s.h. h.h.' : bar % 2 ? 'k.hk s.hk .kh. s.sh' : 'k.hk s.h. k.kh s.h.',
          );
        },
      );
      return [k, { bright: 10000, size: 0.3, room: 0.65 }];
    },
  },

  {
    id: 'kelp',
    name: 'Who Burned the Kelp',
    about: 'Dinner at camp, and nobody is in a hurry',
    make() {
      const k = new Desk({ bpm: 98, bars: 32, swing: 0.09, seed: 59 });
      const A =
          '. . E5 G5 - E5 - D5 | C5 - - A4 - - . . | . . A4 C5 - F5 - E5 | D5 - - - - - . . | . . E5 G5 - C6 - B5 | A5 - - E5 - - . . | . . F5 E5 - D5 - C5 | B4 - D5 - G5 - - .',
        B =
          'A5 - - G5 F5 - - . | G5 - - F5 E5 - - . | F5 - E5 - D5 - A4 - | C5 - - B4 G4 - - . | A5 - - G5 F5 - - . | G5 - - E5 C6 - - . | A5 - F5 - D5 - B4 - | C5 - - - - - . .';
      k.line('boop', A, { vol: 0.12, send: 0.2 });
      k.line('boop', A, { from: 32, vol: 0.11, send: 0.2 });
      k.line('vibes', A, { from: 32, up: 12, vol: 0.05, send: 0.4, pan: 0.35 });
      k.line('beep', B, { from: 64, vol: 0.1, send: 0.25, echo: 0.25, gap: 1, times: 2 });
      k.line('vibes', A, { from: 96, vol: 0.15, send: 0.35 });
      k.line(
        'boop',
        '. . . . . . . . | . . . . . . E5 G5 | . . . . . . . . | . . . . . . G5 B5 | . . . . . . . . | . . . . . . C6 E5 | . . . . . . . . | . . . . . . E5 .',
        { from: 96, vol: 0.075, pan: -0.4, echo: 0.4 },
      );
      each('C Am F G C Am F G  C Am F G C Am F G  F C Dm G F C G C  C Am F G C Am F G', (c, bar) => {
        const b = bar * 4,
          n = notes(c),
          r = root(c, 2);
        [0.5, 1.5, 2.5, 3.5].forEach((s) =>
          n.forEach((x, i) => k.note('pluck', x, b + s, 0.3, { vol: 0.052, pan: -0.35 + i * 0.3, send: 0.2 })),
        );
        k.note('chipbass', r, b, 0.9, { vol: 0.2 });
        k.note('chipbass', up(r), b + 1.5, 0.4, { vol: 0.12 });
        k.note('chipbass', low5(c), b + 2, 0.9, { vol: 0.17 });
        k.note('chipbass', r, b + 3.5, 0.4, { vol: 0.11 });
        k.hit('thump', b, { vol: 0.17 });
        k.hit('thump', b + 2, { vol: 0.13 });
        [1, 3].forEach((s) => k.hit('rim', b + s, { vol: 0.11, pan: 0.2, send: 0.2 }));
        for (let s = 0; s < 4; s += 0.5) k.hit('hat', b + s, { vol: s % 1 ? 0.05 : 0.03, pan: -0.2 });
        if (bar % 4 === 3) ['G4', 'C5', 'E5'].forEach((x, i) => k.bubble(x, b + 3 + i / 3, { vol: 0.07, pan: 0.4 - i * 0.4 }));
      });
      return [k, { bright: 8000, size: 0.45, room: 0.85 }];
    },
  },

  {
    id: 'down',
    name: 'Something Down There',
    about: 'For dark places, and whatever lives in them',
    make() {
      const k = new Desk({ bpm: 92, bars: 24, seed: 61 });
      const O = 'A4 E5 C5 E5 A4 E5 B4 E5 | A4 F5 C5 F5 A4 F5 B4 E5 | G4 E5 C5 E5 G4 E5 B4 D5 | F4 D5 A4 D5 E4 D5 B4 D5';
      for (let i = 0; i < 6; i++)
        k.line('blip', O, { from: i * 16, vol: i === 3 ? 0.13 : 0.1, send: 0.35, echo: 0.42, gap: 0.75, times: 3, pan: 0.3 });
      k.line(
        'boop',
        '. . E5 - - - D5 - | C5 - - - A4 - - - | . . C5 - - - B4 - | A4 - - - G4 - - - | . . E5 - - - G5 - | A5 - - - F5 - - - | E5 - - - D5 - C5 - | B4 - - - - - . .',
        { from: 32, vol: 0.1, send: 0.4 },
      );
      k.line(
        'boop',
        'A5 - - - - - G5 - | F5 - - - C5 - - - | E5 - - - - - D5 - | D5 - - - B4 - - - | A5 - - - - - B5 - | C6 - - - A5 - - - | G5 - - - E5 - - - | F5 - D5 - B4 - - -',
        { from: 64, vol: 0.1, send: 0.45, echo: 0.3, gap: 1.5, times: 2 },
      );
      each('Am F C Dm Am F C Dm Am F C Dm Am F C Dm Am F C Dm Am F C Dm', (c, bar) => {
        const b = bar * 4,
          r = root(c, 2);
        k.note('chipbass', r, b, 2.6, { vol: 0.2, send: 0.1 });
        k.note('chipbass', r, b + 3, 0.8, { vol: 0.13, send: 0.1 });
        if (bar >= 8) notes(c).forEach((x, i) => k.note('warm', x, b, 3.9, { vol: 0.036, pan: -0.4 + i * 0.4, send: 0.4 }));
        if (bar >= 4) {
          k.hit('thump', b, { vol: 0.17 });
          k.hit('rim', b + 2, { vol: 0.09, send: 0.6, pan: -0.3 });
          if (bar % 2) k.hit('thump', b + 2.75, { vol: 0.1 });
        }
        if (bar % 4 === 1)
          for (let i = 0; i < 4; i++)
            k.bubble(['E4', 'A4', 'C5', 'E5'][i], b + 2 + i * 0.3, { vol: 0.05, big: 1.2, send: 0.6, pan: -0.5 + i * 0.3 });
      });
      return [k, { bright: 7500, size: 0.85, room: 1.2, thin: 0.45 }];
    },
  },
];
