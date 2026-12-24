// Title screen, menus, mermaid maker and the grown-ups page.
import { save, persist, reset, exportSave, importSave, skill } from './store.js';
import { STORY } from './story.js';
import { SCENES } from './scenes.js';
import { Merfolk, playerLook, SKINS, HAIRS, TAILS, HAIRSTYLES, DEFAULT_LOOK } from './rig.js';
import { stage } from './stage.js';
import { Keyboard } from './keyboard.js';
import { session, toast } from './typing.js';
import { playChapter, playPractice, stop } from './game.js';
import * as audio from './audio.js';

const game = document.querySelector('#game'), ov = document.querySelector('#overlay'), app = document.querySelector('#stage');
let onEsc = null, doll = null, resume = null;

const h = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (k === 'class') n.className = v; else if (k.startsWith('on')) n[k] = v; else if (k === 'html') n.innerHTML = v; else if (k === 'style') n.style.cssText = v; else n.setAttribute(k, v); } n.append(...kids.filter((x) => x !== null && x !== undefined)); return n; };
const btn = (text, fn, cls = 'go') => h('button', { class: cls, type: 'button', onclick: () => { audio.wake(); fn(); } }, text);
function show(node, { title = false, esc = null } = {}) { doll = null; ov.className = title ? 'title' : ''; ov.replaceChildren(...[].concat(node)); ov.hidden = false; onEsc = esc; ov.scrollTop = 0; const f = ov.querySelector('[data-first]') || ov.querySelector('button'); f && f.focus({ focusVisible: false }); }
function hide() { ov.hidden = true; ov.replaceChildren(); doll = null; onEsc = null; document.activeElement?.blur(); }
const panel = (cls, ...kids) => h('div', { class: 'panelwrap' }, h('div', { class: 'panel ' + cls, role: 'dialog' }, ...kids));
document.addEventListener('escape', () => (ov.hidden ? pause() : onEsc && onEsc()));
document.querySelector('#menuBtn').onclick = () => pause();
const applySettings = () => document.body.classList.toggle('nohands', save.settings.hands === 'off');

const started = () => save.pos.ch > 0 || save.pos.i > 0;
export function title() {
  stop(); resume = null; stage.uncrowd(); stage.clearModes(); stage.setCast([]); game.classList.add('fullstage'); stage.setScene(save.done ? 'palace' : 'lagoon'); stage.setLook(save.best.ch > 9); stage.resetClock(); stage.player.setMode('dance'); stage.player.setMood('happy');
  const main = started() ? btn(save.done ? 'Read the ending again' : 'Keep swimming', () => go(save.pos.ch, save.pos.i)) : btn('Start the adventure', () => maker(true)); main.dataset.first = '1';
  show([h('h1', { class: 'wordmark' }, h('span', {}, 'Mermaid'), h('span', {}, 'Dance')),
    h('p', { class: 'sub' }, started() && !save.done ? `Chapter ${save.pos.ch + 1}: ${STORY[save.pos.ch].title}` : save.done ? `Welcome back, Princess ${save.name}.` : 'A typing adventure under the sea.'),
    h('div', { class: 'row' }, main, started() ? btn('Practice', practice, 'go soft') : null, started() || save.unlockAll ? btn('Chapters', () => chapters(title), 'go soft') : null),
    h('div', { class: 'row', style: 'margin-top:12px' }, started() ? btn('Change my mermaid', () => maker(false, title), 'linkish') : null, h('a', { class: 'linkish', href: 'code/' }, 'Coding game: The Rainbow Pearl'), btn('For grown-ups', () => grownups(title), 'linkish'))], { title: true });
}

async function go(ch, i = 0, replay = false) {
  hide(); game.classList.remove('fullstage'); resume = () => {}; await playChapter(ch, i, replay); chapterDone(ch, replay);
}
async function practice() { hide(); game.classList.remove('fullstage'); await playPractice(); summary('Lovely typing!', 'Every bit of practice makes your pearls shine brighter.', [['Practice again', practice], ['Back to the start', title]]); }

function score() { const wpm = session.ms > 3000 ? Math.round(session.hits / 5 / (session.ms / 60000)) : null, acc = session.hits ? Math.round((100 * session.hits) / (session.hits + session.miss)) : 100; return h('div', { class: 'score' }, h('div', {}, h('b', {}, acc + '%'), 'first-try keys'), wpm ? h('div', {}, h('b', {}, String(wpm)), 'words a minute') : null, h('div', {}, h('b', {}, String(session.hits)), 'keys typed')); }
function summary(head, text, buttons) { const [a, b] = buttons; const first = btn(a[0], a[1]); first.dataset.first = '1'; show(panel('small', h('h1', {}, head), h('p', {}, text), score(), h('div', { class: 'row mid' }, first, b ? btn(b[0], b[1], 'go soft') : null)), { esc: title }); }
function chapterDone(ch, replay) {
  if (ch === STORY.length - 1) return summary('The end', `And that is the story of Princess ${save.name}, who learned to type and never stopped dancing. The sea is all yours now: practice, or visit any chapter again.`, [['Practice', practice], ['Back to the start', title]]);
  if (replay) return summary('What a good chapter', STORY[ch].title, [['Back to chapters', () => chapters(title)], ['Back to the start', title]]);
  summary('End of the chapter', `Next up: ${STORY[ch + 1].title}. This is a good place to stretch your fingers, or to stop for today. Your place is saved.`, [['Next chapter', () => go(ch + 1)], ['Stop for today', title]]);
}

function pause() {
  if (game.classList.contains('fullstage') || !ov.hidden) return; audio.hush(); const back = () => hide();
  const first = btn('Keep swimming', back); first.dataset.first = '1';
  show(panel('small', h('h1', {}, 'Paused'), h('div', { class: 'menu' }, first, btn('Back to the start', title, 'go soft')), settings()), { esc: back });
}

function toggle(label, get, set) { const b = h('button', { class: 'pill', type: 'button' }, label); const d = () => b.setAttribute('aria-pressed', String(!!get())); b.onclick = () => { set(!get()); persist(); d(); }; d(); return b; }
function radio(opts, get, set) { const bs = opts.map(([v, l]) => h('button', { class: 'pill', type: 'button', onclick: () => { set(v); persist(); d(); } }, l)); const d = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', String(get() === opts[i][0]))); d(); return h('div', { class: 'row' }, ...bs); }
function settings() {
  const s = save.settings; return h('div', { style: 'text-align:left' }, h('h2', {}, 'Sound'), h('div', { class: 'row' }, toggle('Sounds', () => s.sound, (v) => { s.sound = v; if (!v) audio.stopDance(); }), toggle('Dance music', () => s.music, (v) => { s.music = v; if (!v) audio.stopDance(); }), toggle('Read the story aloud', () => s.speak, (v) => (s.speak = v))),
    h('h2', {}, 'Show the helping hands'), radio([['auto', 'When I need them'], ['always', 'Always'], ['off', 'Never']], () => s.hands, (v) => { s.hands = v; applySettings(); }));
}

function maker(first, back = title) {
  const look = { ...DEFAULT_LOOK, ...save.look }; const d = new Merfolk(playerLook(look, save.best.ch > 9), { mood: 'happy' }); d.setMode('dance');
  const upd = () => { d.setLook(playerLook(look, save.best.ch > 9)); save.look = { ...look }; persist(); stage.setLook(save.best.ch > 9); };
  const sw = (key, cols, name) => { const bs = cols.map((c, i) => h('button', { class: 'sw', type: 'button', style: `--c:${Array.isArray(c) ? `linear-gradient(135deg, ${c[0]} 55%, ${c[1]} 55%)` : c}`, 'aria-label': `${name} ${i + 1}`, onclick: () => { look[key] = i; m(); upd(); } })); const m = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', String(look[key] === i))); m(); return h('div', { class: 'row' }, ...bs); };
  const done = btn(first ? 'Start the story' : 'Done', () => { upd(); first ? go(0, 0) : back(); }); done.dataset.first = '1';
  const names = { waves: 'Long waves', curls: 'Big curls', braid: 'Side braid' };
  show(panel('', h('h1', {}, first ? 'Which mermaid are you?' : 'Change my mermaid'), h('div', { class: 'maker' }, h('div', { class: 'doll' }, d.svg), h('div', {}, h('h2', {}, 'Tail'), sw('tail', TAILS, 'Tail'), h('h2', {}, 'Hair'), sw('hair', HAIRS, 'Hair color'), h('div', { style: 'height:8px' }), radio(HAIRSTYLES.map((s, i) => [i, names[s]]), () => look.style, (v) => { look.style = v; upd(); }), h('h2', {}, 'Skin'), sw('skin', SKINS, 'Skin'),
    first ? h('h2', {}, 'How much typing have you done?') : null, first ? radio([['full', "I'm new to it"], ['short', 'I know some already']], () => save.pace, (v) => (save.pace = v)) : null,
    first ? h('div', { class: 'row', style: 'margin-top:10px' }, toggle('Read the story aloud to me', () => save.settings.speak, (v) => (save.settings.speak = v))) : null)), h('div', { class: 'row', style: 'margin-top:22px' }, done, btn('Back', back, 'linkish'))), { esc: back });
  doll = d; const t0 = performance.now(); (function tick(n) { if (doll !== d) return; d.update(Math.max(0, n - t0) / 1000); requestAnimationFrame(tick); })(t0);
}

const bgOf = (c) => { const b = c.beats.filter((x) => x.t === 'scene').map((x) => x.bg), i = b.find((x) => x !== 'grotto') || b[0]; return SCENES[i]; };
function chapters(back) {
  show(panel('', h('h1', {}, 'Chapters'), h('ul', { class: 'chapters' }, ...STORY.map((c, i) => { const open = save.unlockAll || i <= save.best.ch, S = bgOf(c); const b = h('button', { type: 'button', onclick: () => go(i, 0, !(i === save.pos.ch && !save.unlockAll)) }, h('i', { class: 'pic', style: `background:linear-gradient(${S.water[0]}, ${S.water[1]})` }), h('span', {}, open ? c.title : 'Not found yet')); b.disabled = !open; return h('li', {}, b); })), btn('Back', back, 'go soft')), { esc: back });
}

function grownups(back) {
  const again = () => grownups(back); const heat = h('div', { class: 'heat' }); const kb = new Keyboard(heat, () => {});
  kb.heat((c) => { const s = skill(c === '/' ? '?' : c); if (!s || s.n < 5) return null; return s.acc > 0.95 ? '#8fdcae' : s.acc > 0.85 ? '#ffe08a' : '#ffb0a0'; });
  const days = Object.entries(save.days).sort().reverse().slice(0, 10), box = h('textarea', { 'aria-label': 'Save code', spellcheck: 'false' });
  const wipe = h('div', { class: 'row' }, btn('Start over from the beginning', () => wipe.replaceChildren(h('b', {}, 'This erases all progress in this browser.'), btn('Yes, erase it', () => { reset(); applySettings(); title(); }), btn('Keep it', again, 'go soft')), 'linkish'));
  show(panel('', h('h1', {}, 'For grown-ups'),
    h('p', {}, 'Mermaid Dance teaches touch typing two keys at a time, starting from the home row. Every line she types uses only keys she has already learned, and practice words lean towards the keys she finds hardest. Accuracy comes first: a wrong key never moves on and never costs anything. Ten to fifteen minutes a day works better than one long session.'),
    h('h2', {}, 'How each key is going'), heat, h('p', {}, 'Green keys are solid, yellow ones are getting there, and pink ones need more practice.'),
    h('h2', {}, 'Recent days'), days.length ? h('table', {}, h('tr', {}, ...['Day', 'Keys typed', 'Right first time', 'Words a minute'].map((t) => h('th', {}, t))), ...days.map(([d, v]) => h('tr', {}, ...[d, v.hits, Math.round((100 * v.hits) / Math.max(1, v.hits + v.miss)) + '%', v.ms > 5000 ? Math.round(v.hits / 5 / (v.ms / 60000)) : ''].map((t) => h('td', {}, String(t)))))) : h('p', {}, 'Nothing yet. Numbers show up here after the first lesson.'),
    settings(), h('h2', {}, 'Lesson length'), radio([['full', 'Full'], ['short', 'Short']], () => save.pace, (v) => (save.pace = v)),
    h('h2', {}, 'Chapters'), h('div', { class: 'row' }, toggle('Unlock every chapter', () => save.unlockAll, (v) => (save.unlockAll = v))),
    h('h2', {}, 'Move progress to another computer'), h('p', {}, 'Progress is saved only in this browser. Copy the save code here, then paste it into the same box on the other computer.'), box,
    h('div', { class: 'row', style: 'margin:8px 0 18px' }, btn('Show save code', () => { box.value = exportSave(); box.select(); }, 'pill'), btn('Load save code', () => { try { importSave(box.value); applySettings(); toast('Progress loaded.'); again(); } catch { toast('That is not a save code. Copy the whole thing and try again.'); } }, 'pill')),
    wipe, h('div', { class: 'row', style: 'margin-top:16px' }, btn('Done', back))), { esc: back });
}

applySettings();
if (!persist()) toast('This browser is blocking saved data, so progress will be lost when the page closes.', 8000);
addEventListener('resize', () => stage.panTo(stage.pan));
title();
