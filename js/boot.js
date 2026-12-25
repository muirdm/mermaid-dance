// One address for everything. The main page is the crossroads; picking a place loads that game right here.
import { TYPING, CODE, ADVENTURE, ACTION } from './shells.js';
import * as music from './music.js';
const KEY = 'mermaid-place';
const PLACES = {
  typing: { html: TYPING, css: [], load: () => import('./main.js'), title: 'Mermaid Dance: typing' },
  code: { html: CODE, css: ['code/code.css'], quest: true, load: () => import('../code/main.js'), title: 'The Rainbow Pearl: coding' },
  math: { html: ADVENTURE, css: ['css/adventure.css', 'math/math.css'], quest: true, load: () => import('../math/main.js'), title: "Opaline's Potion Shop: math" },
  mystery: { html: ADVENTURE, css: ['css/adventure.css', 'mystery/mystery.css'], quest: true, load: () => import('../mystery/main.js'), title: 'The Crusty Detective Agency: mysteries' },
  submarine: { html: ADVENTURE, css: ['css/adventure.css', 'submarine/submarine.css'], quest: true, load: () => import('../submarine/main.js'), title: 'The Leaky Submarine: a game for two' },
  play: { html: ACTION, css: ['css/adventure.css', 'action/action.css'], quest: true, load: () => import('../action/main.js'), title: 'Who Pulled the Plug?' },
};
const remember = (p) => { try { if (p) sessionStorage.setItem(KEY, p); else sessionStorage.removeItem(KEY); } catch { /* fine without it */ } };
const where = () => { try { return sessionStorage.getItem(KEY); } catch { return null; } };
const css = (href) => new Promise((res) => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = href; l.onload = l.onerror = res; document.head.append(l); });

async function open(place) {
  const p = PLACES[place]; if (!p) return hub(); document.title = p.title; if (p.quest) document.body.dataset.quest = '1'; document.body.dataset.place = place; await Promise.all(p.css.map(css)); document.querySelector('#root').innerHTML = p.html; music.button(document.querySelector('#stage')); music.at(place); await p.load();
}
async function hub() { document.title = 'Mermaid Dance'; document.body.dataset.place = 'hub'; music.at('hub'); await css('css/hub.css'); (await import('./hub.js')).start(document.querySelector('#root'), go); }

export function go(place) { remember(place); history.pushState({ place }, ''); open(place); }
// Each game keeps its own clocks and drawings running, so coming back starts with a clean page. Same address, though.
export function home() { remember(null); history.pushState({ place: null }, ''); location.reload(); }
window.addEventListener('popstate', (e) => { remember(e.state && e.state.place); location.reload(); });
if (window.history.state === null) history.replaceState({ place: where() }, '');
music.begin(); open(where());
