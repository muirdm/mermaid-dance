// Turns words into a line of text for the Korean voice, which reads Hangul by itself.
import { word } from './index.js';
const STOP = { ':': ',', '“': '', '”': '' };
export function text(list) {
  let t = '';
  for (const x of list) {
    if (x.mark) {
      t += STOP[x.mark] ?? x.mark;
      continue;
    }
    t += (x.glue || !t ? '' : ' ') + (x.w ? word(x.w).hans : x.hans);
  }
  return /[.!?]$/.test(t) ? t : `${t}.`;
}
// Auntie Crane and Grandpa Turtle are two of the ten people this voice can be. steps: how carefully it is drawn.
export const ask = ({ words, who }) => ({ text: text(words), who: who === 'm' ? 6 : 0, steps: 5, rate: model.rate });
const at = (f) => new URL(`./voice/${f}`, import.meta.url).href;
export const model = {
  worker: new URL('./voice-worker.js', import.meta.url).href,
  rate: 44100,
  bytes: 144600000,
  files: {
    duration_predictor: at('duration.onnx'),
    text_encoder: at('text.onnx'),
    vector_estimator: at('vector.onnx'),
    vocoder: at('vocoder.onnx'),
    letters: at('letters.bin'),
    people: at('people.bin'),
  },
};
