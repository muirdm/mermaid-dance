// Everything that can be said in the picture stories, in the language of today. To add another one, write what zh/words.js and zh/zi.js have, and put it here and in zi.js.
import { tongue } from '../js/tongue.js';
const W = await (tongue() === 'ko' ? import('./ko/words.js') : import('./zh/words.js'));
export const {
  phrase,
  WHO,
  WHERE,
  DOES,
  SHORT,
  THING,
  ASK,
  SETS,
  openers,
  sentence,
  about,
  needs,
  QUIZ,
  quiz,
  TALE,
  IT,
  FEEL,
  CURE,
  HATCH,
  FALLS,
  POOP,
  LINES,
  NAMES,
} = W;
