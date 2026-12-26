// What there is to read, and the riddles, in the language of today.
import { tongue } from '../js/tongue.js';
const Z = await (tongue() === 'ko' ? import('./ko/zi.js') : import('./zh/zi.js'));
export const { ZI, ALL, TRIO, TWO, READS, sound, taught, RIDDLES, WHICH, FONT, parts, join, acts, size, tag } = Z;
