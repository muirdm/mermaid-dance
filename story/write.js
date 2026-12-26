// Four ways to write a word into the story: type it, build it, catch it, or trace it. Each one draws itself in host and calls done(helped) when it is finished.
import { h, btn } from '../js/ui.js';
import * as audio from '../js/audio.js';
import { noise } from './sound.js';
const mix = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (t) => t.normalize('NFD').replace(/u\u0308/g, 'v').replace(/[^a-zA-Z\u3400-\u9fff]/g, '').toLowerCase();
const wrongs = ['Not that one. That says something else entirely.', 'It sounds right, but it is a different word!', 'Close! That is what a sleepy keyboard would pick.'];

/* ---------- type it the way it sounds, then pick the right one ---------- */
export function type(host, w, c) {
  let helped = false, tries = 0; const inp = h('input', { class: 'st-type', type: 'text', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', 'aria-label': 'Type it the way it sounds', placeholder: c.newAt ? w.type : '' }), offer = h('div', { class: 'st-offer' }), note = h('p', { class: 'st-note' }), show = w[c.script], all = mix([[show, true], ...w.alike.map((x) => [c.script === 'hant' ? x[1] : x[0], false])]);
  const choose = (t, ok, b) => { if (ok) { audio.done(); b.classList.add('st-yes'); return setTimeout(() => c.done(helped || tries > 1), 500); } tries++; noise('boing'); b.disabled = true; note.textContent = wrongs[tries % 3]; };
  const look = () => { const t = clean(inp.value); if (t === show || t === w.hans) return choose(show, true, inp); const ready = t === w.type; inp.classList.toggle('st-good', ready); offer.replaceChildren(...(ready ? all.map(([x, ok], i) => { const b = h('button', { class: 'st-word', type: 'button', lang: 'zh', 'data-ok': ok ? '1' : null, onclick: () => choose(x, ok, b) }, h('small', {}, String(i + 1)), x); return b; }) : [])); if (ready && !offer.dataset.on) { offer.dataset.on = '1'; noise('pop'); if (matchMedia('(pointer: coarse)').matches) inp.blur(); note.textContent = 'All of these are typed the same way! Which one is it?'; } if (!ready) delete offer.dataset.on; };
  inp.oninput = look; inp.onkeydown = (e) => { const n = +e.key; if (n && offer.children[n - 1]) { e.preventDefault(); offer.children[n - 1].click(); } };
  host.append(h('p', { class: 'st-ask' }, 'Type it the way it sounds.'), h('div', { class: 'row mid' }, c.hear(w), inp), offer, note, h('div', { class: 'row mid' }, btn('Show me the letters', () => { helped = true; note.textContent = `${w.say}. Type: ${w.type}`; inp.placeholder = w.type; inp.focus(); }, 'linkish'))); if (matchMedia('(pointer: fine)').matches) inp.focus({ preventScroll: true });
}
type.can = () => true;

/* ---------- build it out of its pieces ---------- */
export function build(host, w, c) {
  const ch = [...w[c.script]].find((x) => c.parts[x]), P = c.parts[ch], word = w[c.script], got = [null, null]; let helped = false, miss = 0;
  const others = mix([...new Set(Object.values(c.parts).filter((q) => q.how === P.how).flatMap((q) => [q.a, q.b]))].filter((x) => x !== P.a && x !== P.b && !(c.means[x] && [c.means[P.a], c.means[P.b]].includes(c.means[x])))).slice(0, 4), tray = h('div', { class: 'st-tray' }), box = h('div', { class: `st-make st-${P.how}`, lang: 'zh' }), note = h('p', { class: 'st-note' });
  const draw = () => box.replaceChildren(h('span', { class: got[0] ? 'st-on' : '' }, got[0] || ''), h('span', { class: got[1] ? 'st-on' : '' }, got[1] || ''));
  const tile = (x) => { const b = h('button', { class: 'st-tile', type: 'button', lang: 'zh', 'data-ok': x === P.a || x === P.b ? '1' : null, onclick: () => { const k = x === P.a && !got[0] ? 0 : x === P.b && !got[1] ? 1 : -1; if (k < 0) { miss++; noise('boing'); b.classList.add('st-no'); setTimeout(() => b.classList.remove('st-no'), 400); note.textContent = miss > 1 ? `Look for "${c.means[P.a] || P.a}"${c.means[P.b] ? ` and "${c.means[P.b]}"` : ''}.` : 'That piece does not go in this one.'; if (miss > 1) helped = true; return; } got[k] = x; b.disabled = true; audio.pluck(); draw(); if (got[0] && got[1]) { audio.done(); setTimeout(() => { box.className = 'st-make st-whole'; box.replaceChildren(h('b', {}, ch)); noise('pop'); note.textContent = c.notes[ch] || 'There it is!'; c.say(w); tray.replaceChildren(btn('Next', () => c.done(helped), 'go')); tray.firstChild.dataset.first = '1'; }, 420); } } }, h('b', {}, x), h('small', {}, c.means[x] || ' ')); return b; };
  tray.append(...mix([P.a, P.b, ...others]).map(tile)); host.append(h('p', { class: 'st-ask' }, 'Build ', h('b', { lang: 'zh', class: 'st-hz' }, [...word].map((x) => (x === ch ? h('i', { class: 'st-hole' }, '?') : x))), ' out of two pieces.'), h('div', { class: 'row mid st-side' }, c.hear(w), box, tray), note); draw();
}
build.can = (w, c) => [...w[c.script]].some((x) => c.parts[x]);

/* ---------- catch it before it floats away ---------- */
export function pop(host, w, c) {
  const show = w[c.script], pond = h('div', { class: 'st-pond' }), left = h('p', { class: 'st-ask' }), decoys = mix([...w.alike.map((x) => (c.script === 'hant' ? x[1] : x[0])), ...c.near(w)].filter((x) => x !== show)); let got = 0, bad = 0, n = 0, timer = null, spots = mix([12, 37, 63, 88]); const need = 3;
  const say = () => left.replaceChildren('Catch it ', h('b', {}, String(need - got)), need - got === 1 ? ' more time!' : ' more times!', c.hear(w));
  const send = () => { if (!host.isConnected) return clearInterval(timer); const yes = n % 3 === 1 || (n > 4 && !pond.querySelector('[data-ok]')); n++; if (!spots.length) spots = mix([12, 37, 63, 88]); const t = yes ? show : decoys[n % decoys.length], b = h('button', { class: 'st-bubbly', type: 'button', lang: 'zh', 'data-ok': yes ? '1' : null, style: `left:${spots.pop()}%;--d:${(6.5 - Math.min(1.8, got * 0.5)) / c.rate}s;--w:${[...t].length}`, onpointerdown: (e) => { e.preventDefault(); hit(b, yes); }, onclick: () => hit(b, yes) }, t); b.onanimationend = (e) => e.target === b && b.remove(); pond.append(b); };
  const hit = (b, yes) => { if (b.dataset.hit) return; b.dataset.hit = '1'; if (!yes) { bad++; noise('fart', 0.6); b.classList.add('st-pff'); return setTimeout(() => b.remove(), 400); } got++; noise('pop'); audio.pluck(); b.classList.add('st-got'); setTimeout(() => b.remove(), 300); say(); if (got >= need) { clearInterval(timer); audio.done(); setTimeout(() => c.done(bad > 1), 500); } };
  say(); host.append(left, pond); send(); setTimeout(send, 300 / c.rate); timer = setInterval(send, 1050 / c.rate); c.say(w);
}
pop.can = () => true;

/* ---------- trace it, one stroke at a time ---------- */
export function trace(host, w, c) {
  const word = [...w[c.script]], ch = word.filter((x) => c.strokes(x)).sort((a, b) => (c.count[a] || 0) - (c.count[b] || 0))[0]; c.count[ch] = (c.count[ch] || 0) + 1; const size = Math.min(250, Math.max(170, innerHeight * 0.275)), box = h('div', { class: 'st-paper', style: `width:${size}px;height:${size}px` }), note = h('p', { class: 'st-note' }, 'Follow the gray lines. If you get stuck, the next line will show itself.'); let bad = 0;
  host.append(h('p', { class: 'st-ask' }, 'Write ', h('b', { lang: 'zh', class: 'st-hz' }, word.map((x) => (x === ch ? h('i', { class: 'st-hole' }, x) : x)))), h('div', { class: 'row mid' }, c.hear(w), box), note);
  Promise.all([import('./hanzi-writer.js'), fetch(c.strokes(ch)).then((r) => r.json())]).then(([{ default: HanziWriter }, data]) => { if (!host.isConnected) return; const pen = HanziWriter.create(box, ch, { width: size, height: size, padding: 14, strokeColor: '#6b2d73', outlineColor: '#e6d5da', drawingColor: '#e8548f', drawingWidth: 22, highlightColor: '#ffc23d', showCharacter: false, showOutline: true, charDataLoader: () => data }); c.pen = { pen, data, box }; pen.quiz({ showHintAfterMisses: 2, leniency: 1.4, onMistake: () => { bad++; noise('step'); }, onCorrectStroke: () => audio.pluck(), onComplete: () => { audio.done(); c.say(w); note.textContent = c.notes[ch] || 'Beautiful.'; setTimeout(() => c.done(bad > 8), 1100); } }); }).catch(() => c.done(true));
}
trace.can = (w, c) => [...w[c.script]].some((x) => c.strokes(x));
export const KINDS = { type, build, pop, trace };
