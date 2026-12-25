// All the games on one screen. It lies on top of the cove until she starts to move.
import { save } from './store.js';
import { Merfolk, playerLook, FOLK } from './rig.js';
import { creature, itemSVG } from './creatures.js';
import { renderScene } from './scenes.js';
import { h, btn, corners } from './ui.js';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const chapter = (d, n, word = 'Chapter') => (d.done ? 'Finished! Visit any time' : d.started ? `${word} ${Math.min(n, (d.pos?.ch || 0) + 1)} of ${n}` : 'New adventure');
export const PLACES = [
  { id: 'plug', name: 'Who Pulled the Plug?', kind: 'Adventure', bg: 'reef', say: 'The sea has gone out, and it has not come back.', who: () => { const m = new Merfolk(playerLook(save.look), { mood: 'happy' }); m.update(0); return [m.svg]; }, state: () => { const d = read('mermaid-action/v1'), n = Object.values(d.pearls || {}).flat().length; return d.won?.['1-1'] ? `Finished! ${n} of 5 pearls` : n ? `${n} of 5 pearls` : 'New adventure'; } },
  { id: 'typing', name: 'The Quiet Lagoon', kind: 'Typing', bg: 'lagoon', say: 'Wake the pearls, one key at a time.', who: () => [creature('biscuit')], bits: ['f', 'j', 'k'], state: () => { const d = read('mermaid-dance/v1'); return chapter({ ...d, started: d.pos && (d.pos.ch > 0 || d.pos.i > 0) }, 12); } },
  { id: 'code', name: 'The Rainbow Pearl', kind: 'Coding', bg: 'maze', say: 'Save Merlandia with spells you write yourself.', who: () => [creature('norman')], item: 'rainbow', state: () => chapter(read('mermaid-code/v1'), 9) },
  { id: 'mystery', name: 'The Detective Agency', kind: 'Mysteries', bg: 'shoals', say: 'Follow the clues. Trust nobody. Except Biscuit.', who: () => [creature('agatha')], item: 'lens', state: () => chapter(read('mermaid-mystery/v1'), 8, 'Case') },
  { id: 'math', name: "Opaline's Potion Shop", kind: 'Math', bg: 'grotto', say: 'Mix it right, or somebody turns into a teapot.', who: () => [new Merfolk(FOLK.opaline, { flip: true }).svg], item: 'potion', state: () => chapter(read('mermaid-math/v1'), 7) },
  { id: 'escape', name: 'The Leaky Submarine', kind: 'Escape for two', bg: 'sub', say: 'Bring a friend. You each see half.', who: () => [creature('gladys')], state: () => chapter(read('mermaid-submarine/v1'), 7) },
];
// pick(id): go there. move: she would rather swim about. mermaid: change her. gear: settings.
export function chooser({ pick, move, mermaid, gear, touch }) {
  const door = (p) => { const b = h('button', { class: `place p-${p.id}`, type: 'button', onclick: () => pick(p.id) }), pic = h('span', { class: 'port' }); pic.append(renderScene(p.bg)); p.who().forEach((s) => { s.classList.add('host'); pic.append(s); }); if (p.item) pic.insertAdjacentHTML('beforeend', itemSVG(p.item, 'prop')); (p.bits || []).forEach((c, i) => pic.append(h('i', { class: `bub b${i}` }, c))); b.append(pic, h('span', { class: 'sign' }, h('b', {}, p.name), h('em', {}, p.kind), p.state() === 'New adventure' ? null : h('small', {}, p.state()))); return b; };
  return h('div', { id: 'choose', onclick: (e) => { if (!e.target.closest('button')) move(); } }, h('h1', {}, 'Mermaid Dance'), h('div', { class: 'doors' }, PLACES.map(door)), h('div', { class: 'row mid links' }, btn('My mermaid', mermaid, 'linkish'), h('p', { class: 'orswim' }, touch ? 'Or tap out here and explore' : 'Or press an arrow key and explore')), corners(null, gear));
}
