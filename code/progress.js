// Saved progress for the quest. Her mermaid, name and sound settings are shared with the typing game (js/store.js).
import { QUEST } from './quest.js';
const KEY = 'mermaid-code/v1';
const fresh = () => ({ v: 1, kelp: 2, quest: 2, pos: { ch: 0, i: 0 }, best: { ch: 0, i: 0 }, started: false, done: false, solved: {}, drafts: {}, scales: [], seen: [], speed: 'normal', unlockAll: false, programs: {}, open: null });
let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch { d = null; }
export const prog = d && d.v === 1 ? { ...fresh(), ...d, kelp: d.kelp, quest: d.quest } : fresh();
// Kelp gained types: unfinished code for the later puzzles was written in the old way, so start those fresh.
const TYPED = ['cheer', 'double', 'bigger', 'total', 'evens', 'dolls', 'swap', 'reverse', 'makelist', 'leak', 'chain', 'cure', 'rainbow', 'glump'];
const freshen = () => { if (prog.kelp !== 2) { TYPED.forEach((id) => delete prog.drafts[id]); prog.kelp = 2; } }; freshen();
export function keep() { try { localStorage.setItem(KEY, JSON.stringify(prog)); return true; } catch { return false; } }
// The quest was rearranged (more kinds of puzzle, fewer swims), so an old bookmark points at the wrong page.
// Put her back just after the puzzles she has already solved in a row, in the same chapter.
export function replace() {
  if (prog.quest === 2) return; const beats = QUEST[Math.min(prog.pos.ch, QUEST.length - 1)].beats; let i = 0;
  if (prog.done) i = beats.length - 1; else for (let k = 0; k < beats.length; k++) { if (beats[k].t !== 'level') continue; if (!prog.solved[beats[k].id]) break; i = k + 1; }
  const far = prog.best.ch > prog.pos.ch; prog.pos = { ch: prog.pos.ch, i }; prog.best = far ? { ch: prog.best.ch, i: 0 } : { ...prog.pos }; prog.quest = 2;
}
replace();
export function wipe() { const f = fresh(); for (const k of Object.keys(prog)) delete prog[k]; Object.assign(prog, f); keep(); }
export const exportCode = () => JSON.stringify(prog);
export function importCode(t) { const x = JSON.parse(t); if (!x || x.v !== 1 || !x.solved) throw new Error('not a save'); Object.assign(prog, fresh(), x); prog.kelp = x.kelp; prog.quest = x.quest; freshen(); replace(); keep(); }
