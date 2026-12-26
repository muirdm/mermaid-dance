// Young mode: for somebody who is about five and does not read yet. One switch for the whole site, kept with the other settings.
// Everything is said out loud. A tap on a choice says what it is, and a second tap takes it. Nothing has a clock, and nothing can be lost.
import { save, persist } from './store.js';
export const young = () => !!save.settings.young;
export const setYoung = (on) => { save.settings.young = !!on; persist(); };
// Which games there are for her, and what they are called out loud. The others are not on the shelf at all.
export const GAMES = { math: 'Counting', story: 'Silly stories' };
export const has = (id) => id === 'plug' || Object.hasOwn(GAMES, id);

/* ---------- the voice ---------- */
let best = null; const LIKE = ['Ava', 'Samantha', 'Allison', 'Zoe', 'Google US English', 'Aria', 'Jenny', 'Karen', 'Moira'];
const pick = () => { const v = globalThis.speechSynthesis?.getVoices?.() || [], en = v.filter((x) => /^en/i.test(x.lang)); best = LIKE.map((n) => en.find((x) => x.name.includes(n) && /US|GB|AU|IE/i.test(x.lang))).find(Boolean) || en.find((x) => /en.US/i.test(x.lang)) || en[0] || null; }; if (globalThis.speechSynthesis) { pick(); speechSynthesis.addEventListener?.('voiceschanged', pick); }
let turn = 0;
export const hush = () => { turn++; globalThis.speechSynthesis?.cancel(); };
// Says something, and comes back when it has been said. Where there is no voice, it takes as long as it would have taken.
export function tell(text, { rate = 0.88, pitch = 1.12, on = false } = {}) {
  if (!on) hush(); const my = turn, guess = 500 + String(text).length * 75; return new Promise((res) => { let over = false; const end = () => { if (!over) { over = true; res(my === turn); } }; if (!globalThis.speechSynthesis || save.settings.hush) return void setTimeout(end, Math.min(guess, 1600));
    const u = new SpeechSynthesisUtterance(String(text)); if (!best) pick(); if (best) u.voice = best; u.lang = best?.lang || 'en-US'; u.rate = rate; u.pitch = pitch; u.onend = u.onerror = end; tell.last = u; speechSynthesis.speak(u); setTimeout(end, guess * 2 + 2500); if (!speechSynthesis.getVoices().length) setTimeout(end, guess); });
}
