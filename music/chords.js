// Chords by name, and little helpers for writing them down.
export const CH = {
  C: 'C4 E4 G4',
  Am: 'A3 C4 E4',
  F: 'A3 C4 F4',
  G: 'B3 D4 G4',
  Em: 'B3 E4 G4',
  Dm: 'A3 D4 F4',
  E: 'B3 E4 G#4',
  Fmaj9: 'A3 C4 E4 G4',
  Em7: 'G3 B3 D4 E4',
  Dm9: 'A3 C4 E4 F4',
  Cmaj7: 'G3 B3 C4 E4',
  Am9: 'G3 B3 C4 E4',
  G6: 'A3 B3 D4 E4',
  Fmaj7: 'A3 C4 E4 F4',
  Cadd9: 'G3 C4 D4 E4',
  Am7: 'G3 A3 C4 E4',
  Gsus: 'G3 C4 D4 G4',
};
export const ROOT = { C: 'C', A: 'A', F: 'F', G: 'G', E: 'E', D: 'D' };
export const notes = (c) => CH[c].split(' '),
  root = (c, o) => ROOT[c[0]] + o;
export const fifth = { C: 'G', F: 'C', G: 'D', A: 'E', E: 'B', D: 'A' };
export const each = (list, fn) =>
  list
    .trim()
    .split(/\s+/)
    .forEach((c, bar) => fn(c, bar));
