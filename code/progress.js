// Saved progress for the quest. Her mermaid, name and sound settings are shared with the typing game (js/store.js).
const KEY = 'mermaid-code/v1';
const fresh = () => ({ v: 1, pos: { ch: 0, i: 0 }, best: { ch: 0, i: 0 }, started: false, done: false, solved: {}, drafts: {}, scales: [], seen: [], speed: 'normal', unlockAll: false, programs: {}, open: null });
let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch { d = null; }
export const prog = d && d.v === 1 ? { ...fresh(), ...d } : fresh();
export function keep() { try { localStorage.setItem(KEY, JSON.stringify(prog)); return true; } catch { return false; } }
export function wipe() { const f = fresh(); for (const k of Object.keys(prog)) delete prog[k]; Object.assign(prog, f); keep(); }
export const exportCode = () => JSON.stringify(prog);
export function importCode(t) { const x = JSON.parse(t); if (!x || x.v !== 1 || !x.solved) throw new Error('not a save'); Object.assign(prog, fresh(), x); keep(); }
