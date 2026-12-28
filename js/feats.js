// Hard things that earn something to wear, in every game. The adventure keeps the list of what she owns, so that is where it goes.
// k: which feat. n: how far she is now, in all. It only ever goes up.
import { THINGS, thingSVG } from './wardrobe.js';
import { playerLook } from './rig.js';
import { save } from './store.js';
import * as audio from './audio.js';
const KEY = 'mermaid-action/v1',
  later = [];
export function count1(k, n) {
  if (!(n > 0)) return;
  let a;
  try {
    a = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    a = {};
  }
  if (
    n <= (a.feats?.[k] || 0) &&
    !Object.keys(THINGS).some((id) => THINGS[id].feat?.[0] === k && n >= THINGS[id].feat[1] && !a.own?.includes(id))
  )
    return;
  a.own ||= [...(a.hats || [])];
  (a.feats ||= {})[k] = Math.max(a.feats[k] || 0, n);
  for (const id in THINGS) {
    const f = THINGS[id].feat;
    if (f?.[0] !== k || a.feats[k] < f[1] || a.own.includes(id)) continue;
    a.own.push(id);
    later.push(id);
    if (later.length === 1) setTimeout(present, 900);
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(a));
  } catch {
    /* next time */
  }
}
// It shows what she has got, and leaves by itself. It is never in the way of a tap.
function present() {
  const id = later[0];
  if (!id) return;
  const d = document.createElement('div');
  d.className = 'newthing';
  d.setAttribute('role', 'status');
  d.innerHTML = `${thingSVG(id, playerLook(save.look))}<b></b>`;
  d.querySelector('b').textContent = `${THINGS[id].name}!`;
  document.body.append(d);
  audio.fanfare();
  setTimeout(() => {
    d.remove();
    later.shift();
    present();
  }, 4600);
}
