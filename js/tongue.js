// Which language the silly stories are in, for both kinds of theater.
import { save, persist } from './store.js';
export const TONGUES = [
  ['zh', 'Mandarin'],
  ['ko', 'Korean'],
];
export const tongue = () => (save.settings.tongue === 'ko' ? 'ko' : 'zh'),
  tongueName = () => TONGUES.find((t) => t[0] === tongue())[1];
export const setTongue = (t) => {
  save.settings.tongue = t;
  persist();
};
