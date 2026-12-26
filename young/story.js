// Silly stories for somebody who speaks Mandarin and does not read it yet. She picks pictures, the storyteller says them, and the puppets do whatever she said.
// Two ways to play: a book of her own, made of whatever she likes, and the four stories from the big theater with a picture for every choice.
import { $, h, corners, playBtn, panel, sounds, first, btn, maker } from '../js/ui.js';
import { home } from '../js/boot.js';
import { setYoung } from '../js/young.js';
import * as audio from '../js/audio.js';
import { Theater } from '../story/theater.js';
import { noise, song, speak, hush } from '../story/sound.js';
import * as voice from '../story/voice.js';
import { puppet, names } from '../story/puppets.js';
import { PLAYS, STEPS, ORDER, picOf } from '../story/plays.js';
import * as lang from '../story/lang/zh/index.js';
import { phrase, SETS, ASK, sentence, needs, quiz } from './words.js';

const line = (t, who = 'f') => { const words = Array.isArray(t) ? t : phrase(t); return words.length === 1 && words[0].w ? lang.wordClip(words[0].w) : { words, who }; };

/* ---------- how a page looks on the stage ---------- */
const HIGH = { baby: 168, pig: 158, dino: 238, octopus: 196, elephant: 208, robot: 226, mermaid: 268, chicken: 150, turtle: 180 }, tallOf = (n) => HIGH[n] || 230;
// where: the background, what stands there, how tall, how far across, and how high up somebody on it is
const SPOT = { moon: ['space', 'moon', 290, 500, 176], toilet: ['night', 'toilet', 230, 500, 92], school: ['street', 'school', 230, 500, 196], sea: ['beach', 'sea', 150, 500, 18], tree: ['street', 'tree', 260, 500, 180], bed: ['night', 'bed', 200, 480, 96], train: ['street', 'train', 190, 500, 142], hill: ['street', 'hill', 200, 500, 174], gramhead: ['party', 'grandma', 210, 500, 184], car: ['street', 'car', 170, 500, 108], bath: ['party', 'bath', 170, 500, 60], volcano: ['beach', 'volcano', 210, 500, 182] }, FRONT = ['toilet', 'sea', 'bath', 'bed'];
const place = (T, where) => { const s = SPOT[where]; T.clear(s ? s[0] : 'party'); return s ? { x: s[3], y: s[4], el: T.put(s[1], { x: s[3], h: s[2], z: FRONT.includes(where) ? 7 : 3 }) } : { x: 500, y: 0 }; };
export async function act(T, p, talking = Promise.resolve()) {
  const at = place(T, p.where), k = at.y > 120 ? 0.74 : 0.92, a = T.put(p.who, { x: -120, y: 0, h: tallOf(p.who) * k, z: 5, flip: 1 }), give = (o = {}) => T.put(p.thing, { h: 110, z: 9, ...o });
  await a.walk(at.x - 190, 620); if (at.y) { noise('boing'); await a.to({ x: at.x, y: at.y, flip: 1 }, 520, 'linear', 90); if (p.where === 'sea' || p.where === 'bath') { noise('splash'); T.puff(at.x, at.y + 60, 'water', 4, { dir: 90, far: 120, h: 38 }); } at.el?.shake(300, 4); } else await a.to({ x: at.x }, 260);
  const d = p.does;
  if (d === 'eat') { await T.eat(a, p.thing, 4, 100); noise('burp'); await a.shake(300, 5); }
  else if (d === 'fart') { await a.shake(500, 5); await T.fart(a, 2); T.puff(a.x - 60, a.y + 60, 'fart', 5, { dir: 180, far: 260, h: 96 }); at.el?.shake(700, 7); await T.wait(500); }
  else if (d === 'dance') { song(); await T.dance(a, 3); }
  else if (d === 'sing') { song(); await T.all(T.notes(a, 8), a.hop(4, 20, 270)); }
  else if (d === 'cry') { noise('sad'); const drops = async (q) => { for (let i = 0; i < 7; i++) { const t = T.put('tear', { x: a.x + q * 24, y: a.y + a.h * 0.6, h: 34, z: 9 }); t.to({ x: a.x + q * (110 + (i % 3) * 30), y: Math.max(0, a.y - 60) }, 520, 'linear', 70).then(() => t.gone()); await T.wait(140); } }; await T.all(a.shake(1300, 4), drops(1), drops(-1)); }
  else if (d === 'fly') { noise('whoosh'); const top = Math.min(250, a.y + 170); await a.to({ y: top, r: -12, x: at.x + 230 }, 620); await a.to({ x: at.x - 260, flip: -1, r: 12 }, 760); noise('whoosh'); await a.to({ x: at.x + 200, flip: 1, r: -12 }, 700); await a.to({ x: at.x, y: at.y, r: 0 }, 480); noise('step'); }
  else if (d === 'sleep') { await a.to({ r: 84, y: a.y + 6 }, 480); for (let i = 0; i < 3; i++) { noise('slurp'); T.puff(a.x + 70, a.y + 90, 'bubbles', 2, { dir: 60, far: 120, h: 50 }); await a.to({ sy: 1.08 }, 380); await a.to({ sy: 1 }, 380); } await a.to({ r: 0, y: at.y }, 260); }
  else if (d === 'poop') { await a.shake(900, 9); noise('plop'); const [x] = a.seat, q = T.put('poop', { x: x - 34, y: a.y + 24, h: 96, z: 9 }); a.hop(1, 70); await q.to({ y: 0, x: x - 90 }, 420, 'linear', 40); await q.hop(2, 26); }
  else if (d === 'laugh') { noise('toot'); await a.hop(6, 18, 150); await a.to({ r: 80 }, 200); await a.shake(500, 8); await a.to({ r: 0 }, 200); }
  else if (d === 'head') { const t = give({ x: 930, y: 40 }); noise('whoosh'); await t.to({ x: a.x, y: Math.min(a.top - 14, 420), r: 360 }, 620, 'linear', 120); noise('boing'); t.set({ r: 0 }); await T.all(a.to({ sy: 0.86 }, 100), t.to({ y: t.y - a.h * 0.13 }, 100)); await T.all(a.to({ sy: 1 }, 140), t.to({ y: Math.min(a.y + a.h - 14, 420) }, 140)); await T.all(a.shake(700, 5), t.shake(700, 9)); }
  else if (d === 'turn') { await a.shake(600, 12); await T.poof(a.x, a.y + 60); const [x, y] = [a.x, a.y], big = Math.min(230, a.h); a.gone(); const t = give({ x, y, h: big, stick: false }); await T.wait(300); await t.hop(2, 40); }
  else if (d === 'kiss') { const t = give({ x: Math.min(940, a.x + 330), y: a.y }); await t.to({ x: a.x + a.w * 0.5 + 40, y: a.y + a.h * 0.32 }, 500, 'linear', 40); await a.to({ r: 12, x: a.x + 14 }, 240); noise('pop'); T.hearts(a.x + a.w * 0.4, a.y + a.h * 0.6, 7); await t.shake(500, 6); await a.to({ r: 0 }, 200); }
  else if (d === 'throw') { const t = give({ x: a.x + a.w * 0.4, y: a.y + a.h * 0.4 }); await a.to({ r: -16 }, 260); noise('whoosh'); a.to({ r: 14 }, 140).then(() => a.to({ r: 0 }, 300)); await t.to({ x: 930, y: 250, r: 540 }, 620, 'linear', 110); noise('plop'); await t.to({ y: 0, r: 600 }, 420, 'ease-in'); await t.shake(300, 6); }
  else if (d === 'wear') { const t = give({ x: a.x, y: 430, h: 100 }); noise('fall'); await t.to({ y: a.y + a.h * 0.16, sx: 1.25, sy: 1.15 }, 520, 'ease-in'); noise('boing'); await T.all(a.hop(2, 40), t.hop(2, 40)); await T.all(a.to({ flip: -1 }, 60), a.shake(600, 5), t.shake(600, 5)); }
  await talking; return a;
}

/* ---------- pictures for the cards ---------- */
const svg = (d) => `<svg viewBox="0 0 40 40" aria-hidden="true">${d}</svg>`, ICON = {
  tick: svg('<path d="M8 21L17 30L33 11" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'), again: svg('<path d="M32 20A12 12 0 1 1 27 10.300" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M20 4L31 9L23 18Z" fill="currentColor"/>'),
  more: svg('<path d="M9 4H25L32 11V36H9Z" fill="#fff" stroke="currentColor" stroke-width="3.500" stroke-linejoin="round"/><path d="M20.500 15V29M13.500 22H27.500" stroke="currentColor" stroke-width="4.500" stroke-linecap="round"/>'), book: svg('<path d="M20 10C15 6.500 9 6 4.500 7V31.500C9 30.500 15 31 20 34.500C25 31 31 30.500 35.500 31.500V7C31 6 25 6.500 20 10Z" fill="currentColor"/><path d="M20 11V33" stroke="#fff6f0" stroke-width="2.500"/>'),
  dice: svg('<rect x="6" y="6" width="28" height="28" rx="7" fill="currentColor"/><g fill="#fff"><circle cx="14" cy="14" r="3"/><circle cx="26" cy="14" r="3"/><circle cx="20" cy="20" r="3"/><circle cx="14" cy="26" r="3"/><circle cx="26" cy="26" r="3"/></g>'), back: svg('<path d="M24 8L12 20L24 32" stroke="currentColor" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>') };
const drawn = new Set(names()), pic = (n) => { const s = h('span', { class: 'yg-pic' }), k = picOf(n); s.append(puppet(drawn.has(k) ? k : 'heart')); return s; };
// What somebody does is shown by whoever she picked, doing it.
const EXTRA = { eat: ['noodles', 'mouth'], fart: ['fart', 'seat'], dance: ['note', 'up'], head: ['melon', 'head'], sing: ['mic', 'side'], turn: ['bubbles', 'all'], cry: ['tear', 'eyes'], kiss: ['lips', 'side'], fly: ['bubbles', 'under'], throw: ['fish', 'far'], sleep: ['moon', 'up'], poop: ['poop', 'seat'], laugh: ['dentures', 'side'], wear: ['undies', 'low'] };
const doing = (k, who) => { const s = h('span', { class: `yg-pic yg-do yg-do-${k}` }, h('span', { class: 'yg-doer' }), h('span', { class: `yg-extra yg-x-${EXTRA[k][1]}` })); s.firstChild.append(puppet(who)); s.lastChild.append(puppet(EXTRA[k][0])); return s; };
const round = (kind, fn, label, cls = '') => h('button', { type: 'button', class: `yg-round ${cls}`, 'aria-label': label, html: ICON[kind], onclick: () => { audio.wake(); fn(); } });

/* ---------- the page ---------- */
function start() {
  const KEY = 'mermaid-young-story/v1'; let prog = { v: 1, books: [] }; try { prog = { ...prog, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { /* the first one */ } const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch { /* only for today */ } };
  const T = new Theater(), game = $('#game'), ov = $('#overlay'), desk = $('#st-desk'); $('#st-top').append(T.el); game.classList.add('yg-story'); T.clear('party'); let run = 0, onEsc = null;
  const live = (p) => { const r = run; return new Promise((res) => Promise.resolve(p).then((v) => r === run && res(v), () => r === run && res(null))); }, mix = (l) => { const a = l.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const show = (nodes, { cls = '', esc = null } = {}) => { ov.className = cls; ov.replaceChildren(...[nodes].flat().filter(Boolean)); ov.hidden = false; onEsc = esc; }, hide = () => { ov.hidden = true; ov.replaceChildren(); onEsc = null; }, tell = (t, who) => speak(Array.isArray(t) || typeof t === 'string' ? line(t, who) : t), soon = (t) => voice.make(line(t), true).catch(() => {});
  const halt = () => { run++; hush(); T.clear('party'); T.open(false); desk.replaceChildren(); };

  function title() { halt(); T.open(true); game.classList.add('st-front'); [['pig', 150, 160], ['king', 330, 210], ['toilet', 520, 180], ['dino', 720, 220], ['poop', 880, 130]].forEach(([n, x, H], i) => { const a = T.put(n, { x, h: H, stick: n !== 'toilet', flip: x > 520 ? -1 : 1 }); if (n !== 'toilet') setTimeout(() => a.hop(400, 26 + i * 5, 460), i * 160); });
    show([h('h1', { class: 'wordmark quest' }, h('span', {}, 'Silly'), h('span', {}, 'Stories')), h('div', { class: 'row starts' }, playBtn(() => { hide(); game.classList.remove('st-front'); shelf(); })), ...corners(home, () => settings(title), () => show(maker({ heading: '', needName: false, done: title, back: title }), { esc: title }))], { cls: 'title st-title', esc: home }); }
  function settings(back) { show(panel('', h('h1', {}, 'Settings'), h('h2', {}, 'For parents'), h('p', {}, 'Everything is in Mandarin, and nothing has to be read. A tap on a picture says it. A moment later the story goes on with that one, unless she taps another. The storyteller is a computer voice that runs on this device. It is about 47 MB, and comes down only once.'), h('h2', {}, 'Young mode'), h('p', {}, 'For a child who does not read yet. Turn it off to see the other games.'), h('div', { class: 'row' }, h('button', { type: 'button', class: 'pill', 'aria-pressed': 'true', onclick: () => { setYoung(false); home(); } }, 'Young mode')), sounds(), h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', back)))), { esc: back }); }
  const pause = () => { if (!ov.hidden) return; hush(); T.live.forEach((x) => x.pause()); const on = () => { T.live.forEach((x) => x.play()); hide(); }; show([panel('small', h('div', { class: 'row mid' }, playBtn(on), round('back', () => { hide(); shelf(); }, 'Choose a story', 'soft'))), ...corners(home, () => settings(() => { hide(); pause(); }))], { esc: on }); };
  $('#menuBtn').onclick = pause; addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (ov.hidden) pause(); else onEsc?.(); } });
  // The voice may still be on its way. Somebody is looking for it, and the bar shows how it is going.
  async function voiced() { if (voice.state.ready) return; const bar = h('i'), up = voice.load(lang, (k) => (bar.style.width = `${k * 100}%`)); bar.style.width = `${voice.state.part * 100}%`; T.clear('party'); T.open(true); const c = T.put('crane', { x: 500, h: 260 }); c.shake(60000, 4); desk.replaceChildren(h('div', { class: 'st-bar yg-bar' }, bar)); await live(up.catch(() => new Promise((res) => { desk.replaceChildren(h('p', { class: 'yg-small' }, 'The voice could not be loaded. It needs the internet the first time.'), round('again', () => voiced().then(res), 'Try again')); }))); T.clear('party'); }

  // Pictures to pick from. One tap says it and tries it on, and then it goes on by itself. Until then she can still tap another one. Comes back with its name.
  function cards(list, { draw, say, look, one, more, side } = {}) {
    return live(new Promise((res) => { let up = null, turn = 0; const bs = list.map((id) => h('button', { type: 'button', class: 'yg-card', 'data-id': id, 'aria-label': id, onclick: () => { audio.wake(); if (up === id) return res(id); up = id; bs.forEach((b) => b.classList.toggle('up', b.dataset.id === id)); audio.pluck(); look?.(id); const mine = ++turn, r = run; bs.forEach((b) => b.classList.remove('soon')); Promise.resolve(say(id)).then(() => { if (mine !== turn || r !== run) return; bs[list.indexOf(id)].classList.add('soon'); setTimeout(() => mine === turn && r === run && res(id), 1000); }); } }, draw(id), h('span', { class: 'yg-ok', html: ICON.tick, 'aria-hidden': 'true' })));
      desk.replaceChildren(...[side, h('div', { class: `yg-row yg-many${one ? ' ' + one : ''}` }, bs, more ? h('button', { type: 'button', class: 'yg-card yg-dice', 'aria-label': 'Other pictures', html: ICON.dice, onclick: () => { audio.wake(); audio.pluck(); res({ more: true }); } }) : null)].filter(Boolean)); desk.scrollTop = 0; window.__yg = { at: 'cards', list }; }));
  }
  /* ---------- the shelf ---------- */
  async function shelf() {
    halt(); T.open(true); const mine = prog.books.slice(-3).reverse(); T.put('turtle', { x: 260, h: 190 }); T.put('crane', { x: 740, h: 260, flip: -1 }); await voiced(); T.clear('party'); T.put('turtle', { x: 260, h: 190 }); const c = T.put('crane', { x: 740, h: 260, flip: -1 }); c.hop(2, 26);
    const list = ['new', ...ORDER, ...mine.map((_, i) => `b${i}`)], face = { new: 'book', cake: 'cake', loo: 'toilet', lava: 'butt', hunt: 'chest' }, words = (id) => (id === 'new' ? '我 的 故事' : id[0] === 'b' && !PLAYS[id] ? sentence(mine[+id.slice(1)][0], 0) : lang.title(id)); speak(line('你 想 听/tīng 什么/shénme 故事 ？'));
    const got = await cards(list, { one: 'big', draw: (id) => { if (face[id]) return h('span', { class: `yg-pic${id === 'new' ? ' yg-new' : ''}` }, puppet(face[id]), id === 'new' ? h('span', { class: 'yg-star' }, puppet('mermaid')) : null); const p = mine[+id.slice(1)][0]; return h('span', { class: 'yg-cover' }, pic(p.who), pic(p.thing || p.where)); }, say: (id) => tell(words(id)) });
    if (got === 'new') return book([]); if (PLAYS[got]) return story(got); return watch(mine[+got.slice(1)], true);
  }
  /* ---------- a book of her own ---------- */
  const strip = (p, at) => h('div', { class: 'yg-strip', 'aria-hidden': 'true' }, ['who', 'where', 'does', 'thing'].filter((s) => s !== 'thing' || !p.does || needs(p.does)).map((s) => h('span', { class: `yg-slot${s === at ? ' now' : ''}` }, p[s] ? (s === 'does' ? doing(p[s], p.who) : pic(p[s])) : null)));
  // Tries it on, right there on the stage.
  function preview(p) { const at = place(T, p.where); if (p.who) { const a = T.put(p.who, { x: at.x, y: at.y, h: tallOf(p.who) * (at.y > 120 ? 0.74 : 0.92), z: 5 }); a.hop(1, 30, 260); if (p.thing) T.put(p.thing, { x: Math.min(900, at.x + 250), h: 120, z: 6 }).hop(1, 40, 260); } }
  async function book(pages) {
    halt(); await voiced(); T.open(true); const p = {}, i = pages.length, deals = {};
    for (const slot of ['who', 'where', 'does', 'thing']) {
      if (slot === 'thing' && !needs(p.does)) continue; const all = Object.keys(SETS[slot]), n = innerWidth < 600 ? 7 : innerHeight < 500 ? 7 : 9; tell(ASK[slot]);
      while (true) { const rest = (deals[slot] ||= mix(all)); let some = rest.splice(0, n); if (some.length < 5) { deals[slot] = mix(all); some = deals[slot].splice(0, n); } if (slot === 'who' && i && !some.includes(pages.at(-1).who)) some[0] = pages.at(-1).who;
        const got = await cards(some, { side: strip(p, slot), more: true, draw: (id) => (slot === 'does' ? doing(id, p.who) : pic(id)), say: (id) => tell(SETS[slot][id]), look: (id) => { if (slot !== 'does') preview({ ...p, [slot]: id }); else preview(p); } }); if (typeof got === 'string') { p[slot] = got; break; } }
    }
    pages.push(p); const at = prog.books.indexOf(pages); if (at < 0) prog.books.push(pages); while (prog.books.length > 12) prog.books.shift(); keep(); await page(p, i, pages); await after(pages, p, i);
  }
  async function page(p, i, pages) { const words = sentence(p, i), clip = { words, who: i % 2 ? 'm' : 'f' }; voice.make(clip, true).catch(() => {}); desk.replaceChildren(strip(p), dotsOf(pages, i)); T.open(false); noise('whoosh'); await live(T.wait(420)); T.clear(SPOT[p.where]?.[0]); T.open(true); window.__yg = { at: 'page', words }; await live(act(T, p, speak(clip))); await live(T.wait(450)); }
  const dotsOf = (pages, i) => h('div', { class: 'yg-leaves', 'aria-hidden': 'true' }, pages.map((_, k) => h('i', { class: k === i ? 'on' : '' })));
  // Once more, one more page, or the whole book from the beginning.
  async function after(pages, p, i) { await live(new Promise((res) => { desk.replaceChildren(strip(p), h('div', { class: 'yg-row' }, round('again', async () => { await page(p, i, pages); after(pages, p, i); res(); }, 'Watch it again', 'soft'), pages.length < 6 ? round('more', () => { res(); book(pages); }, 'One more page', 'big') : null, round('book', () => { res(); watch(pages); }, 'The whole book', pages.length < 6 ? 'soft' : 'big'))); window.__yg = { at: 'after', pages }; })); }
  async function watch(pages, old) { halt(); await voiced(); for (let i = 0; i < pages.length; i++) await page(pages[i], i, pages); T.open(false); await live(T.wait(300)); T.clear('party'); T.open(true); const cast = [...new Set(pages.map((p) => p.who))].slice(0, 5); audio.fanfare(); cast.forEach((n, i) => { const a = T.put(n, { x: 500 + (i - (cast.length - 1) / 2) * 180, h: tallOf(n) }); a.hop(5, 40, 330); }); desk.replaceChildren(); await live(speak(lang.sayClip('end'))); done(() => watch(pages, old), old && pages.length < 6 ? () => book(pages) : null); }
  const done = (again, more) => { desk.replaceChildren(h('div', { class: 'yg-row' }, round('again', again, 'Watch it again', 'soft'), more ? round('more', more, 'One more page', 'soft') : null, round('tick', shelf, 'Choose a story', 'big'))); window.__yg = { at: 'done' }; };
  /* ---------- the four stories ---------- */
  async function story(play) {
    halt(); await voiced(); T.open(true); T.clear(PLAYS[play].bg); await live(tell(lang.title(play))); const pick = {}, S = STEPS[play];
    for (const s of S) { const ids = mix(lang.options(play, s.slot)); speak({ words: quiz(play, s.slot, pick), who: 'f' }); pick[s.slot] = await cards(ids, { draw: pic, say: (id) => tell(lang.option(play, s.slot, id)), look: (id) => { if (s.slot === 'who') { T.clear(PLAYS[play].bg); T.put(id, { x: 500, h: tallOf(id) }).hop(1, 40); } }, side: leaves(S, S.indexOf(s)) }); if (S[S.indexOf(s) + 1]?.i === s.i) continue; await scene(play, s.i, pick); }
    const all = async () => { for (let i = 0; i < PLAYS[play].events.length; i++) await scene(play, i, pick); audio.fanfare(); done(all); }; await live(speak(lang.sayClip('end'))); audio.fanfare(); done(async () => { run++; await all(); });
  }
  const leaves = (S, i) => h('div', { class: 'yg-leaves', 'aria-hidden': 'true' }, S.map((_, k) => h('i', { class: k === i ? 'on' : k < i ? 'was' : '' })));
  async function scene(play, i, pick) { const ev = PLAYS[play].events[i], clip = lang.lineClip(play, ev.slot, pick); voice.make(clip, true).catch(() => {}); desk.replaceChildren(); T.open(false); noise('whoosh'); await live(T.wait(420)); T.clear(PLAYS[play].bg); T.open(true); window.__yg = { at: 'scene' }; await live(Promise.all([ev.show(T, pick), speak(clip)])); await live(T.wait(500)); }

  T.fit(); title(); voice.load(lang).then(() => { [...Object.values(ASK)].forEach(soon); }).catch(() => {}); window.__young = { T, book, watch, story, shelf, title, get prog() { return prog; }, sentence };
}
start();
