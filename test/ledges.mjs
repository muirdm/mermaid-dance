import { World, NONE, T } from '../two/sim.js';
import { contest } from '../two/games.js';
// which stretches of ground can she get to, from where the round begins? With the real jump, in the real room.
export function lost(id) {
  const L = contest(id),
    w0 = new World(L),
    runs = [];
  for (let r = 1; r < L.H; r++)
    for (let c = 0; c < L.W; c++) {
      const t = w0.tile(c, r);
      if (t && w0.tile(c, r - 1) === 0 && ![3, 4].includes(t)) {
        const last = runs.at(-1);
        if (last && last.r === r && last.b === c - 1) last.b = c;
        else runs.push({ r, a: c, b: c, t });
      }
    }
  const run = (x, y) => runs.findIndex((q) => Math.abs(y - q.r * T) < 4 && x > q.a * T - 18 && x < (q.b + 1) * T + 18);
  const got = new Set(),
    todo = [];
  for (const s of L.start) {
    const k = run(s.x, s.y);
    if (k >= 0 && !got.has(k)) {
      got.add(k);
      todo.push(k);
    }
  }
  while (todo.length) {
    const q = runs[todo.pop()];
    for (let c = q.a; c <= q.b; c++)
      for (const d of [-1, 0, 1])
        for (const hold of [12, 30, 60]) {
          const w = new World(L);
          w.sys = null;
          const x = w.S.x[L.sys];
          if (x) x.go = 0;
          const p = w.S.p[0];
          Object.assign(p, { x: (c + 0.5) * T, y: q.r * T, vx: 0, vy: 0, gd: 1, out: 0 });
          Object.assign(w.S.p[1], { x: T * 1.5, y: T * 2 });
          const I = { ...NONE, l: d < 0 ? 1 : 0, r: d > 0 ? 1 : 0 };
          for (let k = 0; k < 6; k++) w.step([{ ...I }, NONE]);
          for (let k = 0; k < 110; k++) {
            w.step([{ ...I, jump: k < hold ? 1 : 0, ...(k > 40 && hold === 60 ? { l: 0, r: 0 } : {}) }, NONE]);
            if (p.out > 0) break;
            if (k > 4 && p.gd) {
              const n = run(p.x, p.y);
              if (n >= 0 && !got.has(n)) {
                got.add(n);
                todo.push(n);
              }
              break;
            }
          }
        }
  }
  return runs.filter((_, i) => !got.has(i)).map((q) => `row ${q.r}: ${q.a}-${q.b}`);
}
