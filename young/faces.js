// Pictures for things to read: somebody, somebody doing something, a color, a size, a place, a number.
import { h } from '../js/ui.js';
import { pic, doing, big, small, dyed } from './signs.js';
export { big, small, dyed };
export const p = (n) => () => pic(n),
  does =
    (k, who = 'cat', thing) =>
    () =>
      doing(k, who, thing),
  blob = (c) => () => h('span', { class: 'yg-pic yg-blob', style: `--c:${c}` });
// The same cat twice. The one that is meant has its colors.
export const sized = (k) => h('span', { class: `yg-pic yg-sized ${k ? 'one' : 'two'}` }, pic('cat'), pic('cat')),
  stacked = (up) => h('span', { class: `yg-pic yg-stack${up ? ' up' : ''}` }, h('span', {}, pic('bird')), h('span', {}, pic('bed'))),
  many = (n) =>
    h(
      'span',
      { class: `yg-pic yg-many1 n${n}` },
      Array.from({ length: n }, () => pic('egg')),
    );
