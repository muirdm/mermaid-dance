// Small building blocks shared by the crossroads and the adventure games.
import { save, persist } from './store.js';
import { Merfolk, playerLook, SKINS, HAIRS, TAILS, HAIRSTYLES, PATTERNS, EYES, DEFAULT_LOOK } from './rig.js';
import { THINGS, SLOTS, found, thingSVG } from './wardrobe.js';
import * as audio from './audio.js';
import { fill } from './full.js';
import * as music from './music.js';
import { TRACKS } from '../music/tracks.js';
export const $ = (s) => document.querySelector(s);
export const h = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === null || v === undefined || v === false) continue; if (k === 'class') n.className = v; else if (k.startsWith('on')) n[k] = v; else if (k === 'html') n.innerHTML = v; else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat(3).filter((x) => x !== null && x !== undefined && x !== false)); return n; };
export const btn = (text, fn, cls = 'go') => h('button', { class: cls, type: 'button', onclick: () => { audio.wake(); fn(); } }, text);
export const panel = (cls, ...k) => h('div', { class: 'panelwrap' }, h('div', { class: 'panel ' + cls, role: 'dialog' }, ...k));
export const first = (b) => { b.dataset.first = '1'; return b; };
// The same three controls in every game: Play in the middle, home in the top left corner, settings in the bottom left one.
const TRI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.2v15.6c0 1.2 1.3 2 2.4 1.3l12.3-7.8c1-.6 1-2 0-2.6L8.400 2.9C7.300 2.200 6 3 6 4.200Z" fill="currentColor"/></svg>';
const HOUSE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 5 4.500 19.500h5V33c0 1.100.900 2 2 2h6V25h5v10h6c1.100 0 2-.900 2-2V19.500h5Z" fill="currentColor" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"/></svg>';
const GEAR = `<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="currentColor">${[0, 45, 90, 135].map((a) => `<rect x="16.500" y="3" width="7" height="34" rx="2.500" transform="rotate(${a} 20 20)"/>`).join('')}<circle cx="20" cy="20" r="12.500"/></g><circle cx="20" cy="20" r="5.500" fill="#fff6f0"/></svg>`;
const icon = (cls, label, svg, fn) => h('button', { class: cls, type: 'button', 'aria-label': label, title: label, html: svg, onclick: () => { audio.wake(); fn(); } });
export const playBtn = (fn) => first(h('button', { class: 'go play', type: 'button', html: TRI + '<span>Play</span>', onclick: () => { audio.wake(); fill(); fn(); } }));
export const corners = (home, gear, me) => [home ? icon('edgebtn house', 'Home', HOUSE, home) : null, icon('edgebtn gear', 'Settings', GEAR, gear), me ? portrait(me) : null].filter(Boolean);
// A little picture of her, with whatever she is wearing. It opens the page where she can change. redraw: after she has changed.
export function portrait(fn, label = 'My mermaid') { const b = icon('edgebtn mebtn', label, '', fn); b.redraw = () => { const m = new Merfolk(playerLook(save.look), { mood: 'happy' }); m.update(0); m.svg.setAttribute('viewBox', '-88 -398 176 176'); m.svg.removeAttribute('class'); b.replaceChildren(m.svg); }; b.redraw(); return b; }
const BOOK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 10C15 6.500 9 6 4.500 7V31.500C9 30.500 15 31 20 34.500C25 31 31 30.500 35.500 31.500V7C31 6 25 6.500 20 10Z" fill="currentColor"/><path d="M20 11V33M9 14.500C12 14.200 14 14.700 16 15.700M9 21C12 20.700 14 21.200 16 22.200M31 14.500C28 14.200 26 14.700 24 15.700M31 21C28 20.700 26 21.200 24 22.200" stroke="#fff6f0" stroke-width="2.500" fill="none" stroke-linecap="round"/></svg>';
export const chaptersBtn = (fn) => h('button', { class: 'go soft pict', type: 'button', html: BOOK + '<span>Chapters</span>', onclick: () => { audio.wake(); fn(); } });
export const toggle = (label, get, set) => { const b = h('button', { class: 'pill', type: 'button' }, label), d = () => b.setAttribute('aria-pressed', String(!!get())); b.onclick = () => { set(!get()); persist(); d(); }; d(); return b; };
// Everything about sound, for every menu. The list of tracks stays folded up unless asked for.
export const sounds = ({ list = false } = {}) => {
  const s = save.settings, rows = [], on = h('button', { class: 'pill', type: 'button', onclick: () => { music.setMusic(!s.bgm); draw(); } }, 'Music'), vol = h('input', { type: 'range', min: '5', max: '100', step: '1', value: String(Math.round(s.vol * 100)), 'aria-label': 'Music volume', oninput: () => music.setVolume(vol.value / 100) });
  const track = (id, name, about) => { const b = h('button', { class: 'track', type: 'button', onclick: () => { music.setTrack(id); draw(); } }, h('b', {}, name), h('span', {}, about)); rows.push([id, b]); return b; };
  const all = h('div', { class: 'tracks', hidden: !list }, track('auto', 'A different one in each place', 'The music changes when you swim somewhere new'), ...TRACKS.map((t) => track(t.id, t.name, t.about)));
  const pick = h('button', { class: 'linkish', type: 'button', onclick: () => { all.hidden = !all.hidden; draw(); } });
  const draw = () => { on.setAttribute('aria-pressed', String(!!s.bgm)); pick.textContent = all.hidden ? 'Choose the music' : 'Hide the list'; vol.disabled = !s.bgm; rows.forEach(([id, b]) => b.setAttribute('aria-pressed', String(!!s.bgm && s.track === id))); }; draw();
  return h('div', { class: 'soundbox' }, h('h2', {}, 'Music'), h('div', { class: 'row' }, on, h('label', { class: 'vol' }, 'Quiet', vol, 'Loud'), list ? null : pick), all,
    h('h2', {}, 'Sounds'), h('div', { class: 'row' }, toggle('Sound effects', () => s.sound, (v) => { s.sound = v; if (!v) audio.stopDance(); }), toggle('Dance music', () => s.music, (v) => { s.music = v; if (!v) audio.stopDance(); }), toggle('Read the story aloud', () => s.speak, (v) => (s.speak = v))));
};

// The things she has found, by slot. hints: also show the ones she hasn't found, with a clue.
export function wearing(look, change, { hints = false } = {}) {
  // Only pictures, because there will be a lot of them. The line at the bottom says what one is when she points at it, or taps it.
  const say = h('p', { class: 'tells', 'aria-live': 'polite' }), box = h('div', { class: 'wearing' }), have = found(), about = (t) => ({ title: t, 'aria-label': t, onpointerenter: () => (say.textContent = t), onpointerleave: (e) => e.pointerType === 'mouse' && (say.textContent = ''), onfocus: () => (say.textContent = t) });
  const draw = () => box.replaceChildren(...Object.entries(SLOTS).filter(([slot]) => slot !== 'style').map(([slot, title]) => {
    const all = Object.entries(THINGS).filter(([, x]) => x.slot === slot), mine = all.filter(([k]) => have.includes(k)); if (!mine.length && !hints) return null; const L = playerLook(look), wear = (k) => (e) => { look[slot] = k; draw(); change(); box.querySelector(`[data-k="${slot}-${k}"]`)?.focus({ focusVisible: false }); };
    return h('div', {}, h('h2', {}, title), h('div', { class: 'pics' }, mine.length ? h('button', { class: 'card pic1', type: 'button', 'data-k': `${slot}-null`, 'aria-pressed': String(!look[slot]), ...about('Nothing'), onclick: wear(null), html: '<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" stroke-width="4"/><path d="M11 29L29 11" stroke="currentColor" stroke-width="4"/></svg>' }) : null, ...all.map(([k, x]) => (have.includes(k) ? h('button', { class: 'card pic1', type: 'button', 'data-k': `${slot}-${k}`, 'aria-pressed': String(look[slot] === k), ...about(`${x.name}. ${x.perk}.`), onclick: wear(k), html: thingSVG(k, L) }) : hints ? h('button', { class: 'card pic1 notyet', type: 'button', ...about(`Not found yet. ${x.where}`) }, '?') : null))));
  }).filter(Boolean)); draw(); return h('div', { class: 'wearing1' }, box, say);
}

// Who is she? The one page for changing her, shared by every game.
// hat: what this game gives her to wear. Something she found herself goes on instead. extra: anything else a game wants to ask.
export function maker({ heading, hat, princess = false, needName, done, back, change, extra, start }) {
  const look = { ...DEFAULT_LOOK, ...save.look }, dress = () => { const L = playerLook(look, princess); return hat ? { ...L, crown: hat } : L; }, d = new Merfolk(dress(), { mood: 'happy' }); d.setMode('dance'); let heads = [];
  const upd = () => { d.setLook(dress()); save.look = { ...look }; persist(); heads.forEach((f) => f()); change?.(); };
  const pick = (key, make, cls = 'row') => { const bs = make((i) => () => { look[key] = i; m(); upd(); }), m = () => bs.forEach((b, i) => b.classList.contains('notyet') || b.setAttribute('aria-pressed', String((look[key] || 0) === i))); m(); return h('div', { class: cls }, ...bs); };
  const sw = (key, cols, n) => pick(key, (on) => cols.map((c, i) => h('button', { class: 'sw', type: 'button', style: `--c:${Array.isArray(c) ? `linear-gradient(135deg, ${c[0]} 55%, ${c[1]} 55%)` : c}`, 'aria-label': `${n} ${i + 1}`, onclick: on(i) })));
  const styles = { waves: 'Long waves', curls: 'Big curls', braid: 'Side braid', ponytail: 'Ponytail', buns: 'Two buns', bob: 'Short bob', pigtails: 'Pigtails', swirl: 'The Swirl' }, patterns = { scales: 'Scales', stripes: 'Stripes', spots: 'Spots', stars: 'Stars', plain: 'Plain' };
  const head = (i) => { const f = new Merfolk({ skin: '#fff' }), box = h('i', {}, f.svg); f.phase = 0; f.svg.setAttribute('viewBox', '-104 -366 208 176'); const g = () => { f.setLook({ ...playerLook({ ...look, style: i, hat: null, back: null }), necklace: false }); f.update(0); }; g(); heads.push(g); return box; };
  const flip = (label, key) => { const b = h('button', { class: 'pill', type: 'button', onclick: () => { look[key] = !look[key]; m(); upd(); } }, label), m = () => b.setAttribute('aria-pressed', String(!!look[key])); m(); return b; };
  const pages = [
    ['Tail', () => [h('h2', {}, 'Color'), sw('tail', TAILS, 'Tail color'), h('h2', {}, 'Pattern'), pick('pattern', (on) => PATTERNS.map((s, i) => h('button', { class: 'pill', type: 'button', onclick: on(i) }, patterns[s])))]],
    ['Hair', () => [h('h2', {}, 'Style'), pick('style', (on) => HAIRSTYLES.filter((s) => !THINGS[s] || found().includes(s)).map((s, i) => h('button', { class: 'card headcard', type: 'button', 'aria-label': styles[s], title: styles[s], onclick: on(i) }, head(i))).concat(Object.values(THINGS).filter((x) => x.slot === 'style' && !found().includes(HAIRSTYLES.find((k) => THINGS[k] === x))).map((x) => h('button', { class: 'card headcard pic1 notyet', type: 'button', title: `Not found yet. ${x.where}`, 'aria-label': `Not found yet. ${x.where}`, onclick: (e) => (e.currentTarget.textContent = e.currentTarget.textContent === '?' ? x.where : '?') }, '?'))), 'heads'), h('h2', {}, 'Color'), sw('hair', HAIRS, 'Hair color')]],
    ['Face', () => [h('h2', {}, 'Skin'), sw('skin', SKINS, 'Skin'), h('h2', {}, 'Eyes'), sw('eyes', EYES, 'Eye color'), h('h2', {}, 'And'), h('div', { class: 'row' }, flip('Freckles', 'freckles'), flip('Long lashes', 'lashes'), flip('Glasses', 'glasses'))]],
    ['Accessories', () => [wearing(look, upd, { hints: true })]]];
  const body = h('div', { class: 'looks' }), tabs = pages.map(([n, make], i) => h('button', { class: 'tab', type: 'button', onclick: () => turn(i) }, n)), turn = (i) => { heads = []; body.replaceChildren(...pages[i][1]()); tabs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); }; turn(0);
  const nm = h('input', { class: 'namebox', type: 'text', maxlength: '14', value: save.name || '', placeholder: 'Your name', 'aria-label': 'Your name', autocomplete: 'off' });
  const fin = () => { if (needName) { const v = nm.value.replace(/[^a-zA-Z '\-]/g, '').trim(); if (!v) { nm.focus(); nm.placeholder = 'Type your name'; return; } save.name = v; } upd(); done(); }; nm.onkeydown = (e) => { if (e.key === 'Enter') fin(); };
  const node = panel(extra ? 'change more' : 'change', h('div', { class: 'who' }, h('h1', {}, heading), needName ? nm : null), h('div', { class: 'maker' }, h('div', { class: 'doll' }, d.svg), h('div', {}, h('div', { class: 'tabs' }, ...tabs), body)), extra || null, h('div', { class: 'row', style: 'margin-top:20px' }, start || (needName && !save.name) ? playBtn(fin) : first(btn('Done', fin)), btn('Back', back, 'linkish')));
  const t0 = performance.now(); (function tick(t) { if (!node.isConnected && t > t0 + 500) return; d.update(Math.max(0, t - t0) / 1000); requestAnimationFrame(tick); })(t0); return node;
}
