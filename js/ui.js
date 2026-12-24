// Small building blocks shared by the crossroads and the adventure games.
import { save, persist } from './store.js';
import { Merfolk, playerLook, SKINS, HAIRS, TAILS, HAIRSTYLES, DEFAULT_LOOK } from './rig.js';
import * as audio from './audio.js';
export const $ = (s) => document.querySelector(s);
export const h = (tag, props = {}, ...kids) => { const n = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === null || v === undefined || v === false) continue; if (k === 'class') n.className = v; else if (k.startsWith('on')) n[k] = v; else if (k === 'html') n.innerHTML = v; else n.setAttribute(k, v === true ? '' : v); } n.append(...kids.flat(3).filter((x) => x !== null && x !== undefined && x !== false)); return n; };
export const btn = (text, fn, cls = 'go') => h('button', { class: cls, type: 'button', onclick: () => { audio.wake(); fn(); } }, text);
export const panel = (cls, ...k) => h('div', { class: 'panelwrap' }, h('div', { class: 'panel ' + cls, role: 'dialog' }, ...k));
export const first = (b) => { b.dataset.first = '1'; return b; };
export const toggle = (label, get, set) => { const b = h('button', { class: 'pill', type: 'button' }, label), d = () => b.setAttribute('aria-pressed', String(!!get())); b.onclick = () => { set(!get()); persist(); d(); }; d(); return b; };
export const sounds = () => { const s = save.settings; return h('div', { style: 'text-align:left' }, h('h2', {}, 'Sound'), h('div', { class: 'row' }, toggle('Sounds', () => s.sound, (v) => { s.sound = v; if (!v) audio.stopDance(); }), toggle('Dance music', () => s.music, (v) => { s.music = v; if (!v) audio.stopDance(); }), toggle('Read the story aloud', () => s.speak, (v) => (s.speak = v)))); };

// Who is she? Shared by every game. hat: what she wears in this one.
export function maker({ heading, hat, needName, done, back }) {
  const look = { ...DEFAULT_LOOK, ...save.look }, dress = () => ({ ...playerLook(look, false), crown: hat || null }), d = new Merfolk(dress(), { mood: 'happy' }); d.setMode('dance'); const upd = () => { d.setLook(dress()); save.look = { ...look }; persist(); };
  const pick = (n, key, make) => { const bs = make((i) => () => { look[key] = i; m(); upd(); }), m = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', String(look[key] === i))); m(); return h('div', { class: 'row' }, ...bs); };
  const sw = (key, cols, n) => pick(n, key, (on) => cols.map((c, i) => h('button', { class: 'sw', type: 'button', style: `--c:${Array.isArray(c) ? `linear-gradient(135deg, ${c[0]} 55%, ${c[1]} 55%)` : c}`, 'aria-label': `${n} ${i + 1}`, onclick: on(i) }))), names = { waves: 'Long waves', curls: 'Big curls', braid: 'Side braid' };
  const nm = h('input', { class: 'namebox', type: 'text', maxlength: '14', value: save.name || '', 'aria-label': 'Your name', autocomplete: 'off' });
  const fin = () => { if (needName) { const v = nm.value.replace(/[^a-zA-Z '\-]/g, '').trim(); if (!v) { nm.focus(); nm.placeholder = 'Type your name'; return; } save.name = v; } upd(); done(); }; nm.onkeydown = (e) => { if (e.key === 'Enter') fin(); };
  const node = panel('', h('h1', {}, heading), h('div', { class: 'maker' }, h('div', { class: 'doll' }, d.svg), h('div', {}, needName ? [h('h2', {}, 'Name'), nm] : null, h('h2', {}, 'Tail'), sw('tail', TAILS, 'Tail'), h('h2', {}, 'Hair'), sw('hair', HAIRS, 'Hair color'), h('div', { style: 'height:8px' }), pick('style', 'style', (on) => HAIRSTYLES.map((s, i) => h('button', { class: 'pill', type: 'button', onclick: on(i) }, names[s]))), h('h2', {}, 'Skin'), sw('skin', SKINS, 'Skin'))), h('div', { class: 'row', style: 'margin-top:20px' }, first(btn(needName && !save.name ? 'Start' : 'Done', fin)), btn('Back', back, 'linkish')));
  const t0 = performance.now(); (function tick(t) { if (!node.isConnected && t > t0 + 500) return; d.update(Math.max(0, t - t0) / 1000); requestAnimationFrame(tick); })(t0); return node;
}
