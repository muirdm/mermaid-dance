// Counting. She helps out in the shop, and everything can be touched.
import { youngGame, h, tell, img, mix, some, int, sleep, call, calls, audio, tick, dots } from './kit.js';
const THINGS = ['shell', 'fish', 'cupcake', 'star', 'flower', 'sock', 'melon', 'bun', 'racer', 'chili', 'heart', 'jelly'], NUM = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
const heap = (n, x, cls = '') => Array.from({ length: n }, () => { const b = h('button', { type: 'button', class: 'yg-thing ' + cls, 'aria-label': call(x) }); b.append(img(x)); return b; }), top = (lv) => [5, 10, 12][lv - 1], one = (n) => (n === 1 ? 'is' : 'are');
const pile = (kids, cls = '') => h('div', { class: 'yg-pile ' + cls }, kids);

export const KINDS = {
  // "Three shells, please."
  give: { async play(c) {
    const x = some(THINGS), n = int(c.lv > 1 ? 4 : 2, c.lv > 2 ? 12 : c.lv > 1 ? 9 : 5), plate = pile([], 'plate'), box = pile(heap(n + int(2, 4), x), 'box'); c.mat.replaceChildren(plate, box); const say = `${n} ${calls(x, n)}, please!`; c.ask(say);
    return new Promise((res) => { const all = [...box.children]; all.forEach((b) => (b.onclick = () => { audio.wake(); audio.pop(); if (b.parentNode === box) { plate.append(b); tell(String(plate.children.length)); } else { box.append(b); tell(plate.children.length ? String(plate.children.length) : 'none'); } done.classList.toggle('ready', plate.children.length > 0); }));
      const done = tick(async () => { const k = plate.children.length; if (!k) return c.talk(say); if (k === n) { done.remove(); all.forEach((b) => (b.onclick = null)); c.yes(); [...plate.children].forEach((b, i) => { b.style.animationDelay = `${i * 80}ms`; b.classList.add('eat'); }); await c.talk(some(['Thank you!', 'Exactly right!', 'Just what I wanted!'])); return res(); } c.oops(); await sleep(250); c.talk(`That is ${k}. ${k > n ? 'Too many!' : 'I need a few more.'} I want ${n}.`); }); c.row.className = 'yg-row'; c.row.replaceChildren(done); });
  } },
  // Some are there, and more come.
  plus: { async play(c) {
    const x = some(THINGS), t = top(c.lv), a = int(1, t - 2), b = int(1, Math.min(c.lv > 1 ? 5 : 3, t - a)), A = heap(a, x), B = heap(b, x, 'late'); c.mat.replaceChildren(pile(A, 'here'), pile(B, 'here')); c.count([...A, ...B]); await c.ask(`${a} ${calls(x, a)}, and ${b} more.`); if (!c.live()) return false; c.ask(`${a} ${calls(x, a)}, and ${b} more. How many are there now?`, 'How many are there now?');
    await c.number(a + b, { to: t }); [...A, ...B].forEach((q, i) => { q.style.animationDelay = `${i * 60}ms`; q.classList.add('hop'); }); await c.talk(`${a + b}! ${a} and ${b} make ${a + b}.`);
  } },
  // Somebody eats some.
  minus: { host: ['pig', 'dino', 'duncan', 'elephant'], async play(c) {
    const x = some(['cupcake', 'bun', 'melon', 'cake', 'chili', 'fish']), t = top(c.lv), n = int(3, t), k = int(1, Math.min(c.lv > 1 ? 5 : 3, n - 1)), L = heap(n, x); c.mat.replaceChildren(pile(L, 'here')); await c.ask(`${n} ${calls(x, n)}! I am going to eat ${k}.`); if (!c.live()) return false; for (const q of L.slice(-k).reverse()) { q.classList.add('eat'); audio.pop(); await sleep(520); } if (!c.live()) return false; L.slice(-k).forEach((q) => q.classList.replace('eat', 'bite')); c.count(L.slice(0, n - k)); c.ask(`I ate ${k}. How many are left?`);
    await c.number(n - k, { from: 0, to: t, wrong: (q) => `${q.n}. Hmm. Count the ones that are still there.` }); await c.talk(`${n - k} left! ${n} take away ${k} is ${n - k}.`);
  } },
  // Hop along the numbers.
  hop: { host: 'me', async play(c) {
    const N = c.lv > 1 ? 10 : 6, back = c.lv > 1 && Math.random() < 0.45, k = int(1, c.lv > 1 ? 4 : 2), s = back ? int(k + 1, N) : int(1, N - k), goal = back ? s - k : s + k, me = img('me', 'yg-me'), S = Array.from({ length: N }, (_, i) => h('button', { type: 'button', class: 'yg-stone', 'aria-label': String(i + 1) }, h('b', {}, String(i + 1)))); c.mat.replaceChildren(h('div', { class: 'yg-stones' }, S)); S[s - 1].append(me); const say = `You are on ${s}. Hop ${k} ${back ? 'back' : 'more'}. Where do you land?`; c.ask(say);
    await new Promise((res) => S.forEach((b, i) => (b.onclick = async () => { audio.wake(); if (!b.classList.contains('up')) { S.forEach((q) => q.classList.toggle('up', q === b)); return tell(String(i + 1)); } b.classList.remove('up'); if (i + 1 !== goal) { c.oops(); b.classList.add('gone'); return void c.talk(`${i + 1}? Hop ${k} ${back ? 'back' : 'more'} from ${s}.`); } S.forEach((q) => (q.onclick = null)); for (let j = 1; j <= k; j++) { S[s - 1 + (back ? -j : j)].append(me); me.classList.remove('jump'); void me.offsetWidth; me.classList.add('jump'); audio.pop(); await tell(String(j)); } res(); }))); c.yes(); await c.talk(`You are on ${goal}!`);
  } },
  // Two friends, and it has to be fair.
  share: { host: ['otto', 'grandma', 'crane'], async play(c) {
    const x = some(['cupcake', 'bun', 'melon', 'star', 'shell']), each = int(1, c.lv > 1 ? 4 : 3), who = mix(['pig', 'dino', 'baby', 'robot', 'racer', 'norman', 'jelly']).slice(0, c.lv > 2 ? 3 : 2), n = each * who.length, pot = pile(heap(n, x), 'box'), P = who.map((w) => h('button', { type: 'button', class: 'yg-friend', 'aria-label': call(w) }, img(w), pile([], 'plate'))); c.mat.replaceChildren(h('div', { class: 'yg-friends' }, P), pot); c.ask(`Share the ${calls(x)}, so that it is fair. Tap a friend to give one.`);
    await new Promise((res) => P.forEach((b) => { const plate = b.querySelector('.yg-pile'); b.onclick = async (e) => { audio.wake(); const got = e.target.closest('.yg-thing'); if (got && plate.contains(got)) { pot.append(got); audio.pop(); return; } if (!pot.children.length) return; plate.append(pot.lastChild); audio.pop(); tell(String(plate.children.length)); if (pot.children.length) return; const k = P.map((q) => q.querySelector('.yg-pile').children.length); await sleep(500); if (k.every((q) => q === each)) { P.forEach((q) => (q.onclick = null)); return res(); } c.oops(); c.talk(`Oh dear. ${call(who[k.indexOf(Math.max(...k))])} got more. Tap one to take it back.`); }; })); c.yes(); P.forEach((b) => b.classList.add('glad')); await c.talk(`${each} for everybody. That is fair!`);
  } },
  // The scale tells her by itself.
  scale: { async play(c) {
    const x = some(['shell', 'star', 'melon', 'bun', 'cupcake']), n = int(c.lv > 1 ? 4 : 2, c.lv > 1 ? 9 : 5), k0 = c.lv > 1 ? int(1, n - 2) : 0, L = pile(heap(n, x), 'pan'), R0 = pile(heap(k0, x), 'pan'), beam = h('div', { class: 'yg-beam' }, h('div', { class: 'yg-arm' }, L), h('div', { class: 'yg-arm' }, R0)), box = pile(heap(n + 3, x), 'box'); c.mat.replaceChildren(h('div', { class: 'yg-scale' }, beam, h('i')), box); const tilt = () => { const d = R0.children.length - n; beam.style.setProperty('--t', `${Math.max(-13, Math.min(13, d * 5))}deg`); return d; }; tilt(); c.ask('Make both sides the same.');
    await new Promise((res) => { let wait = 0; [...box.children, ...R0.children].forEach((b) => (b.onclick = () => { audio.wake(); audio.pop(); if (b.parentNode === box) R0.append(b); else box.append(b); tell(String(R0.children.length)); clearTimeout(wait); if (tilt() === 0) wait = setTimeout(res, 900); else if (tilt() > 0) wait = setTimeout(() => c.talk('Too heavy! Take one off.'), 1300); })); c.count([...L.children]); }); c.yes(); await c.talk(`${n} and ${n}. They are the same!`);
  } },
  // Some went into the chest.
  hide: { host: ['pirate', 'pudding'], async play(c) {
    const x = some(['racer', 'fish', 'jelly', 'star', 'shell']), t = c.lv > 1 ? 8 : 5, n = int(3, t), k = int(1, Math.min(4, n - 1)), L = heap(n, x), chest = h('div', { class: 'yg-chest' }, img('chest')); c.mat.replaceChildren(pile(L, 'here'), chest); await c.ask(`Here ${one(n)} ${n} ${calls(x, n)}. Watch!`); if (!c.live()) return false; for (const q of L.slice(-k)) { q.classList.add('into'); audio.pop(); await sleep(480); } if (!c.live()) return false; L.slice(-k).forEach((q) => q.remove()); c.count(L.slice(0, n - k)); c.ask(`There were ${n}. How many are in the chest?`);
    await c.number(k, { to: t, wrong: (q) => `${q.n}? You can still see ${n - k}. And there were ${n}.` }); chest.classList.add('open'); chest.append(pile(heap(k, x), 'pops')); await c.talk(`${k}! ${n - k} and ${k} make ${n}.`);
  } },
  // Who has more?
  more: { host: ['queen', 'king'], async play(c) {
    const x = some(THINGS), t = [6, 10, 12][c.lv - 1], a = int(1, t), b = (() => { let q = a; while (q === a) q = Math.max(1, Math.min(t, a + int(c.lv > 1 ? -2 : -4, c.lv > 1 ? 2 : 4))); return q; })(), less = c.lv > 1 && Math.random() < 0.4, W = mix(['pig', 'dino', 'baby', 'robot', 'elephant', 'chicken']).slice(0, 2); c.ask(`Who has ${less ? 'fewer' : 'more'} ${calls(x)}?`);
    const it = await c.cards([a, b].map((n, i) => ({ say: call(W[i]), ok: less ? n === Math.min(a, b) : n === Math.max(a, b), n, w: W[i], cls: 'wide', node: h('span', { class: 'yg-has' }, img(W[i]), pile(Array.from({ length: n }, () => img(x)), 'small')) })), { wrong: (q) => `The ${call(q.w)} has ${q.n}. Count the other one, too.`, cls: 'two' }); await c.talk(`${it.n} is ${less ? 'fewer' : 'more'} than ${it.n === a ? b : a}!`);
  } },
  // Which number is it?
  hear: { host: ['norman', 'clarence', 'gladys'], async play(c) {
    const n = int(1, [6, 10, 12][c.lv - 1]), say = `Find the number ${n}.`; c.ask(`Find the number ${NUM[n]}.`, say); const others = mix(Array.from({ length: [6, 10, 12][c.lv - 1] }, (_, i) => i + 1).filter((q) => q !== n)).slice(0, c.lv > 1 ? 4 : 2); await c.cards(mix([n, ...others]).map((q) => ({ say: String(q), n: q, ok: q === n, cls: 'num', node: h('span', { class: 'yg-num' }, h('b', {}, String(q)), c.lv > 1 ? null : dots(q)) })), { wrong: (q) => `That is ${q.n}. We want ${n}.` }); await c.talk(`${n}!`);
  } },
};
export const start = () => youngGame({ key: 'math', title: ['Counting'], line: "Let's count!", face: ['otto', 'pig', 'queen', 'dino', 'racer', 'bertha'], kinds: KINDS, order: (lv) => (lv === 1 ? ['give', 'plus', 'minus', 'hop', 'share', 'scale', 'more', 'hear'] : ['give', 'plus', 'minus', 'hop', 'share', 'scale', 'hide', 'more']),
  bg: '<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="yb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8e6e2"/><stop offset="1" stop-color="#ffeec9"/></linearGradient></defs><rect width="1600" height="900" fill="url(#yb)"/><circle cx="1010" cy="250" r="90" fill="#fff6d8"/><path d="M0 690 Q240 600 520 680 T1080 660 T1600 670 V900 H0Z" fill="#f3cfa0"/><path d="M0 770 Q300 720 620 775 T1240 760 T1600 780 V900 H0Z" fill="#e8b787"/></svg>' });
start();
