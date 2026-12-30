// Privacy and safety, for parents. The text is in parents/index.html, which also has an address of its own to send to somebody. Here the same text comes up inside of the game.
import { h, btn, panel, first } from './ui.js';
export async function parents(show, back) {
  const text = h('div', { class: 'grownup' }, h('p', {}, 'One moment ...'));
  show(panel('', h('h1', {}, 'For parents'), text, h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Back', back)))), back);
  try {
    const d = new DOMParser().parseFromString(await (await fetch('/parents/')).text(), 'text/html').querySelector('#text');
    if (!d) throw new Error('nothing there');
    text.replaceChildren(...d.childNodes);
  } catch {
    text.replaceChildren(h('p', {}, 'This page did not load. You can also find it at mermaid.dance/parents.'));
  }
}
