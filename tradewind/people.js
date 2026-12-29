// Faces for the talking: Tally the gull, Mr. Ledger the loan shark, Captain Halfprice. The great-aunt is a mermaid like everybody else.
import { h } from '../js/ui.js';
import { face } from '../js/party.js';
import { me } from '../js/frame.js';
const K = '#2a1838',
  p = (d, f = 'none', w = 5, s = K) =>
    `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`,
  c = (x, y, r, f, w = 4) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${w ? ` stroke="${K}" stroke-width="${w}"` : ''}/>`;
const ART = {
  tally:
    p('M18 112C10 74 26 52 42 46C40 22 62 12 78 24C92 32 92 50 84 58C98 72 104 92 100 112Z', '#fff') +
    p('M20 112C22 84 40 74 56 82C64 92 62 104 58 112Z', '#a8b4c8') +
    p('M84 38L112 44L86 52Z', '#ffb52e') +
    p('M104 43L112 44L103 47', '#e8364f', 2) +
    c(70, 36, 9, '#fff') +
    c(73, 37, 4.4, K, 0) +
    p('M40 26L48 8H82L86 24C70 14 54 16 40 26Z', '#3a5fb0') +
    p('M36 28C54 14 78 14 92 26', 'none', 7) +
    c(66, 14, 4, '#ffc93d', 3) +
    p('M60 28L80 32', 'none', 4),
  ledger:
    p('M12 114C8 60 34 26 60 26S112 60 108 114Z', '#7f92ae') +
    p('M50 28L60 2L74 30Z', '#7f92ae') +
    p('M30 114C28 88 42 74 60 74S92 88 90 114Z', '#e8eef6') +
    p('M34 78Q60 98 86 78Q60 86 34 78Z', '#5a2036') +
    p('M40 81L44 88L49 83L54 90L60 84L66 90L71 83L76 88L80 81', '#fff', 2.5) +
    c(42, 58, 11, '#fff') +
    c(78, 58, 11, '#fff') +
    c(44, 59, 4.6, K, 0) +
    c(76, 59, 4.6, K, 0) +
    p('M29 46L52 51M91 46L68 51', 'none', 5) +
    p('M60 96L50 106L60 112L70 106Z', '#e8364f', 3.5) +
    c(78, 58, 14.5, 'none', 3) +
    p('M90 66Q98 84 92 100', 'none', 2.5),
  half:
    p('M60 20C96 20 112 52 104 84C96 112 24 112 16 84C8 52 24 20 60 20Z', '#f2a03c') +
    [
      [14, 60],
      [22, 34],
      [98, 34],
      [106, 60],
      [30, 100],
      [90, 100],
    ]
      .map(([x, y]) => p(`M${x} ${y}l${x < 60 ? -10 : 10} ${y < 50 ? -8 : 6}`, 'none', 6))
      .join('') +
    p('M8 40C30 20 90 20 112 40L98 14C80 0 40 0 22 14Z', '#3a2040') +
    p('M52 12h16l-4 8h-8z', '#fff', 3) +
    `<text x="60" y="35" text-anchor="middle" font-family="Andika,sans-serif" font-weight="700" font-size="15" fill="#ffe45e">50%</text>` +
    p('M28 52H56V68Q42 78 28 66Z', K, 3) +
    p('M14 46L30 52M56 52L108 48', 'none', 3.5) +
    c(80, 58, 11, '#fff') +
    c(78, 60, 4.6, K, 0) +
    p('M40 84Q60 98 84 80', '#7a2036', 5) +
    p('M56 86v6h8v-7', '#ffc93d', 2.5),
};
// The pals are drawn in Merpal. They are only fetched if somebody has one.
export const extra = {};
export const AUNT = { skin: 2, hair: 9, tail: 5, style: 3, eyes: 2, glasses: 1 };
export function mug(who, px = 92, mood) {
  const at = { class: 'tw-face', style: `width:${px}px;height:${px}px` };
  if (who === 'me') return h('span', at, face(me().look, mood));
  if (who === 'aunt') return h('span', at, face(AUNT, mood));
  if (who === 'naut') return h('span', at, extra.pal?.portrait('nautilost', px));
  return h('span', { ...at, html: `<svg viewBox="0 0 120 118" aria-hidden="true">${ART[who]}</svg>` });
}
