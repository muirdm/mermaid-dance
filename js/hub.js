// The crossroads: five places to swim to.
import { save } from './store.js';
import { Merfolk, playerLook, FOLK } from './rig.js';
import { creature, itemSVG } from './creatures.js';
import { renderScene } from './scenes.js';
import { h, btn, maker, sounds, panel, first } from './ui.js';
const read = (k) => { try { return JSON.parse(localStorage.getItem(k)) || {}; } catch { return {}; } };
const chapter = (d, n, word = 'Chapter') => (d.done ? 'Finished! Visit any time' : d.started ? `${word} ${Math.min(n, (d.pos?.ch || 0) + 1)} of ${n}` : 'New adventure');
const PLACES = [
  { id: 'typing', name: 'The Quiet Lagoon', kind: 'Typing', bg: 'lagoon', say: 'Wake the pearls, one key at a time.', who: () => [creature('biscuit')], bits: ['f', 'j', 'k'], state: () => { const d = read('mermaid-dance/v1'); return chapter({ ...d, started: d.pos && (d.pos.ch > 0 || d.pos.i > 0) }, 12); } },
  { id: 'code', name: 'The Rainbow Pearl', kind: 'Coding', bg: 'maze', say: 'Save Merlandia with spells you write yourself.', who: () => [creature('norman')], item: 'rainbow', state: () => chapter(read('mermaid-code/v1'), 9) },
  { id: 'mystery', name: 'The Detective Agency', kind: 'Mysteries', bg: 'shoals', say: 'Follow the clues. Trust nobody. Except Biscuit.', who: () => [creature('agatha')], item: 'lens', state: () => chapter(read('mermaid-mystery/v1'), 8, 'Case') },
  { id: 'math', name: "Opaline's Potion Shop", kind: 'Math', bg: 'grotto', say: 'Mix it right, or somebody turns into a teapot.', who: () => [new Merfolk(FOLK.opaline, { flip: true }).svg], item: 'potion', state: () => chapter(read('mermaid-math/v1'), 7) },
  { id: 'submarine', name: 'The Leaky Submarine', kind: 'Two players', bg: 'sub', say: 'Bring a friend. You each see half.', who: () => [creature('gladys')], state: () => chapter(read('mermaid-submarine/v1'), 6) },
];
export function start(root, go) {
  const me = new Merfolk(playerLook(save.look, false), { mood: 'happy' }); me.setMode('dance');
  const door = (p) => { const b = h('button', { class: `place p-${p.id}`, type: 'button', onclick: () => leave(p.id) }), pic = h('span', { class: 'port' }); const sc = renderScene(p.bg); pic.append(sc); p.who().forEach((s) => { s.classList.add('host'); pic.append(s); }); if (p.item) pic.insertAdjacentHTML('beforeend', itemSVG(p.item, 'prop')); (p.bits || []).forEach((c, i) => pic.append(h('i', { class: `bub b${i}` }, c))); b.append(pic, h('span', { class: 'sign' }, h('b', {}, p.name), h('em', {}, p.kind), h('span', { class: 'say' }, p.say), h('small', {}, p.state()))); return b; };
  const doors = PLACES.map(door), ov = h('div', { id: 'overlay', hidden: true });
  const show = (n) => { ov.replaceChildren(n); ov.hidden = false; (ov.querySelector('[data-first]') || ov.querySelector('button'))?.focus({ focusVisible: false }); }, hide = () => { ov.hidden = true; ov.replaceChildren(); me.setLook(playerLook(save.look, false)); };
  const page = h('main', { id: 'hub' }, h('div', { class: 'sea' }), h('div', { class: 'doorsL' }, doors[0], doors[1]), h('div', { class: 'mid' }, h('h1', {}, h('span', {}, 'Mermaid'), h('span', {}, 'Dance')), h('p', {}, save.name ? `Where to today, ${save.name}?` : 'Where should we swim today?'), h('div', { class: 'dancer' }, me.svg), doors[4], h('div', { class: 'row mid' }, btn('Change my mermaid', () => show(maker({ heading: 'Change my mermaid', done: hide, back: hide })), 'linkish'), btn('Music and sound', () => show(panel('wide', h('h1', {}, 'Music and sound'), sounds({ list: true }), h('div', { class: 'row mid', style: 'margin-top:18px' }, first(btn('Done', hide))))), 'linkish'))), h('div', { class: 'doorsR' }, doors[2], doors[3]), ov);
  page.querySelector('.sea').append(renderScene('reef')); root.replaceChildren(page); let alive = true; const t0 = performance.now(); (function tick(t) { if (!alive) return; me.update(Math.max(0, t - t0) / 1000); requestAnimationFrame(tick); })(t0);
  const esc = (e) => { if (e.key === 'Escape' && !ov.hidden) hide(); }; addEventListener('keydown', esc);
  function leave(id) { alive = false; removeEventListener('keydown', esc); page.classList.add('off'); page.querySelector(`.p-${id}`).classList.add('chosen'); setTimeout(() => go(id), 420); }
}
