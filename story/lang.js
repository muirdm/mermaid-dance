// The language that the theater speaks today. See README.md for how to add another.
import { tongue } from '../js/tongue.js';
export const lang = await (tongue() === 'ko' ? import('./lang/ko/index.js') : import('./lang/zh/index.js'));
