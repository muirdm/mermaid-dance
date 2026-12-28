// What stands around every game: menus, short messages, and saving. There is one game on the page at a time, so there is one of each.
import { maker } from './ui.js';
import { save } from './store.js';
const $ = (s) => document.querySelector(s);

// esc: what the Escape key does while a menu is open. on(open): for a game that has to know when one comes or goes.
export const menu = { esc: null, on: null };
export function show(node, { cls = '', esc = null } = {}) {
  const ov = $('#overlay');
  menu.on?.(true);
  ov.className = cls;
  ov.replaceChildren(...[node].flat().filter(Boolean));
  ov.hidden = false;
  menu.esc = esc;
  ov.scrollTop = 0;
  (ov.querySelector('[data-first]') || ov.querySelector('button'))?.focus({ focusVisible: false, preventScroll: true });
}
export function hide() {
  const ov = $('#overlay');
  menu.on?.(false);
  ov.hidden = true;
  ov.replaceChildren();
  ov.className = '';
  menu.esc = null;
}

// A message at the edge. It stays as long as it takes to read it. pic: something to put in front of it.
let going;
export function toast(t, ms = 0, pic = null) {
  const x = $('#toast');
  x.replaceChildren(...[pic, t].filter(Boolean));
  x.hidden = false;
  clearTimeout(going);
  going = setTimeout(() => (x.hidden = true), ms || Math.max(3200, Math.min(9000, 1800 + String(t).length * 55)));
}

// Says whether it worked. A browser may refuse, and then it is only for today.
export function store(key, data) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export const me = () => ({ name: save.name || 'Pearl', look: save.look });
// First of all, who is she? Only asked once.
export const needMe = (go, back, more = {}) =>
  save.look && save.name ? go() : show(maker({ heading: 'Who is playing?', needName: true, done: go, back, ...more }), { esc: back });
