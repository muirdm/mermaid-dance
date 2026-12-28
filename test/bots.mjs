// Two robots that play a room of The Two of Us from a list of what to do. One line after the other, and everything in a line at the same time.
// a and b are the players. a>12: go to column 12, jumping where there is a step. a^12: jump that way. a~12: go there without jumping. a!: use the ability once. a!+ a!-: hold it, let go. aU+ aU- aD+ aJ+ aL+ aR+: hold a key. aJ: jump. aY6: wait until she is as high up as row 6. w30: wait. ?k: wait for a flag, ?!k: until it is gone. E: both to the door. a/x,y,x,y: draw. a#c,r: drop a block at column c, turned r times. a=x,y: the claw goes there. D>12 D^12: the dragon. aF20: fly to column 20. aV4: fly up to row 4. P: play pinball until it is won. S: play the song.
import { World, NONE, T } from '../two/sim.js';
export const show = (w) => {
  const L = w.L,
    out = [];
  for (let r = 0; r < L.H; r++) {
    let q = '';
    for (let c = 0; c < L.W; c++) q += '.#=^~%*'[w.tile(c, r)] || '?';
    out.push(q);
  }
  const put = (x, y, c) => {
    const r = Math.floor((y - 5) / T),
      k = Math.floor(x / T);
    if (out[r]?.[k]) out[r] = out[r].slice(0, k) + c + out[r].slice(k + 1);
  };
  w.S.p.forEach((p, i) => put(p.x, p.y, 'ab'[i]));
  if (L.exit) put(L.exit.x, L.exit.y, 'E');
  return out.join('\n');
};
export function play(L, { sol = L.sol, limit = 14, each = null, world = null } = {}) {
  const w = world || new World(L),
    hold = [{}, {}],
    tap = [{}, {}];
  const log = [],
    hop = [0, 0];
  let ticks = 0,
    over = false;
  const press = (i, k, n) => (tap[i][k] = n);
  const tick = (go) => {
    const I = [0, 1].map((i) => {
      const q = { ...NONE };
      for (const k in hold[i]) if (hold[i][k]) q[k] = 1;
      for (const k in tap[i])
        if (tap[i][k] > 0) {
          q[k] = 1;
          tap[i][k]--;
        }
      Object.assign(q, go[i]);
      const p = w.S.p[i];
      if (
        p.gd &&
        !p.firm &&
        w.S.z?.some((z) => z.t === 'wave' && Math.abs(z.x - p.x) < 84 && (p.x - z.x) * z.vx > 0 && Math.abs(z.y - p.y) < 30)
      )
        hop[i] = 20;
      const z0 = w.S.x.dragon;
      if (z0 && p.k === 'head' && z0.gd && w.S.z?.some((z) => z.t === 'wave' && Math.abs(z.x - z0.x) < 118 && (z0.x - z.x) * z.vx > 0))
        hop[i] = 24;
      if (hop[i] > 0) {
        hop[i]--;
        q.jump = 1;
      }
      return q;
    });
    w.step(I);
    w.ev.length = 0;
    ticks++;
    each?.(w, I);
  };
  const KEY = { U: 'u', D: 'd', L: 'l', R: 'r', J: 'jump' };
  const at = () =>
    w.S.p.map((p) => `${(p.x / T - 0.5).toFixed(1)},${(p.y / T).toFixed(1)}${p.gd ? '' : '~'}${p.out > 0 ? '!' : ''}`).join(' ');
  for (const line of sol || []) {
    log.push(`${at()} | ${line} [${Object.keys(w.S.fl).join()}]`);
    if (typeof line === 'function') {
      line(w);
      continue;
    }
    if (over) break;
    const jobs = line
      .trim()
      .split(/\s+/)
      .map((t) => {
        let m;
        if ((m = /^w(\d+)$/.exec(t))) {
          let n = +m[1];
          return () => --n < 0;
        }
        if (t[0] === '?') {
          const k = t.slice(1);
          return () => w.is(k);
        }
        if (t === 'E') {
          const g = [0, 1].map((i) => walk(i, L.exit.x / T - 0.5, 0.35));
          return (go) => {
            g.forEach((f) => f(go));
            if (w.S.done) over = true;
            return !!w.S.done;
          };
        }
        if (t === 'S') {
          const was = [0, 0];
          return (go) => {
            if (w.S.done) {
              over = true;
              return true;
            }
            const x = w.S.x.song,
              V = L.song[x.v];
            if (V)
              [0, 1].forEach((k) => {
                if (was[k] > 0) {
                  was[k]--;
                  return;
                }
                const j = V[k].findIndex(([b], m) => !x.hit[k].includes(m) && Math.abs(b - x.t) < 0.2);
                if (j >= 0) {
                  go[k][['l', 'u', 'r', 'act'][V[k][j][1]]] = 1;
                  was[k] = 3;
                }
              });
            return false;
          };
        }
        if (t === 'P') {
          const p = w.S.p.find((q) => q.k === 'pin'),
            f = w.S.p.find((q) => q.k === 'flip'),
            F = L.things.filter((d) => d.t === 'flipper');
          let c = 0,
            m = 0;
          return (go) => {
            if (w.S.done) {
              over = true;
              return true;
            }
            const q = (go[f.i] ||= {}),
              g = (go[p.i] ||= {});
            for (const d of F) {
              const s = d.side === 'l' ? 1 : -1,
                dx = (p.x - d.x) * s,
                k = d.side;
              if (!(hop[k] > 0) && !(hop[k] < 0) && dx > 40 && dx < 165 && p.vy > -60) {
                const y = d.y - 20 + (dx - 0) * 0.48;
                if (p.y > y - 26 && p.y < y + 40) hop[k] = 12;
              }
              if (hop[k] > 0) {
                q[k] = 1;
                if (--hop[k] === 0) hop[k] = -8;
              } else if (hop[k] < 0) hop[k]++;
            }
            m++;
            const T1 = L.things.filter((d, k) => d.t === 'target' && !w.gone(d) && !(w.S.o[k].on > 0)),
              z = T1[Math.floor(m / 500) % (T1.length || 1)];
            if (z && p.y < 11 * T) g[z.x > p.x ? 'r' : 'l'] = 1;
            return false;
          };
        }
        if (t[0] === 'D' && /^D[>^]/.test(t)) {
          const H = w.S.p.find((q) => q.k === 'head').i,
            G = w.S.p.find((q) => q.k === 'legs').i,
            x = (+t.slice(2) + 0.5) * T;
          let first = t[1] === '^',
            air = 0,
            stuck = 0;
          return (go) => {
            const z = w.S.x.dragon,
              d = x - z.x;
            if (Math.abs(d) < 10 && z.gd && !(z.out > 0)) return !first;
            const g = (go[G] ||= {}),
              h = (go[H] ||= {});
            if (Math.abs(d) >= 8) g[d > 0 ? 'r' : 'l'] = 1;
            if (first && z.gd) {
              first = false;
              air = 26;
            }
            if (air > 0) {
              air--;
              h.jump = 1;
            } else if (z.gd && Math.abs(z.vx) < 20 && t[1] === '>') {
              if (++stuck > 4) {
                air = 26;
                stuck = 0;
              }
            } else stuck = 0;
            return false;
          };
        }
        const i = 'ab'.indexOf(t[0]),
          c = t.slice(1);
        if (i < 0) throw new Error(`${L.id}: ${t}?`);
        if ((m = /^!([+-]?)$/.exec(c))) {
          if (!m[1]) press(i, 'act', 6);
          else hold[i].act = m[1] === '+';
          return () => !(tap[i].act > 0);
        }
        if ((m = /^([UDLRJ])([+-]?)(\d*)$/.exec(c))) {
          const k = KEY[m[1]];
          if (m[2]) hold[i][k] = m[2] === '+';
          else press(i, k, +m[3] || (k === 'jump' ? 22 : 10));
          return () => !(tap[i][k] > 0);
        }
        if ((m = /^\/([-\d.,]+)$/.exec(c))) {
          const q = m[1].split(',').map((v) => +v * T),
            out = [];
          for (let k = 0; k + 3 < q.length; k += 2) {
            const n = Math.ceil(Math.hypot(q[k + 2] - q[k], q[k + 3] - q[k + 1]) / 12);
            for (let j = 0; j <= n; j++) out.push(q[k] + ((q[k + 2] - q[k]) * j) / n, q[k + 1] + ((q[k + 3] - q[k + 1]) * j) / n);
          }
          let done = false;
          return (go) => {
            if (done) return true;
            (go[i] ||= {}).ink = out;
            done = true;
            return false;
          };
        }
        if ((m = /^#(\d+),(\d)$/.exec(c))) {
          let n = null,
            k = 0;
          return (go) => {
            const x = w.S.x.blocks,
              q = (go[i] ||= {});
            n ??= x.n;
            if (x.n > n) return true;
            if (x.f) return false;
            k++;
            if (k % 6) return false;
            if (x.r !== +m[2]) q.act = 1;
            else if (x.c !== +m[1]) q[x.c < +m[1] ? 'r' : 'l'] = 1;
            else q.d = 1;
            return false;
          };
        }
        if ((m = /^=([\d.]+),([\d.]+)$/.exec(c))) {
          const x1 = +m[1] * T,
            y1 = +m[2] * T;
          let k = 0;
          return (go) => {
            const x = w.S.x.claw,
              q = (go[i] ||= {}),
              dx = x1 - x.x,
              dy = y1 - x.y;
            if (Math.abs(dx) < 9 && Math.abs(dy) < 9) return ++k > 8;
            if (Math.abs(dx) >= 6 + Math.abs(x.vx || 0) * 0.04) q[dx > 0 ? 'r' : 'l'] = 1;
            if (Math.abs(dy) >= 6 + Math.abs(x.vy || 0) * 0.04) q[dy > 0 ? 'd' : 'u'] = 1;
            return false;
          };
        }
        if ((m = /^V([\d.]+)$/.exec(c))) {
          let k = 0;
          const x0 = w.S.p[i].x;
          return (go) => {
            const p = w.S.p[i],
              q = (go[i] ||= {});
            if (p.out > 0) return false;
            if (Math.abs(p.x - x0) > 14) q[x0 > p.x ? 'r' : 'l'] = 1;
            else if (p.y <= +m[1] * T) return true;
            if (p.gd ? ++k % 8 < 4 : p.vy > -70 && ++k % 4 < 2) q.jump = 1;
            else if (p.vy < -70 && p.air < 0.4 && (p.flap === undefined) | 0) q.jump = 1;
            return false;
          };
        }
        if ((m = /^F([\d.]+)$/.exec(c))) {
          const x = (+m[1] + 0.5) * T;
          let k = 0,
            up = false;
          return (go) => {
            const p = w.S.p[i],
              q = (go[i] ||= {}),
              d = x - p.x;
            if (p.out > 0) return false;
            if (Math.abs(d) < 14) return ++k > 2 && (!!p.gd || w.S.p[1 - i].held === 2 || k > 90);
            q[d > 0 ? 'r' : 'l'] = 1;
            if (p.gd) {
              q.jump = k++ % 6 < 3 ? 1 : 0;
              up = true;
            } else if (p.vy > 120) {
              q.jump = up ? 0 : 1;
              up = !up;
            } else {
              q.jump = up ? 1 : 0;
              if (p.vy > -120) up = false;
              if (up) q.jump = 1;
              else q.jump = 0;
            }
            return false;
          };
        }
        if ((m = /^Y([\d.]+)$/.exec(c))) return () => w.S.p[i].y / T <= +m[1] + 0.15;
        if ((m = /^o([LR])$/.exec(c))) {
          let k = 0;
          return (go) => {
            const p = w.S.p[i];
            if (!p.gd && p.out <= 0 && ++k > 14) return true;
            (go[i] ||= {})[KEY[m[1]]] = 1;
            return false;
          };
        }
        if ((m = /^&([\d.]+)$/.exec(c))) {
          const x = (+m[1] + 0.5) * T;
          let off = false;
          return (go) => {
            const p = w.S.p[i],
              q = (go[i] ||= {}),
              right = x > w.S.p[1 - i].x;
            if (p.gd && Math.abs(x - p.x) < 1.6 * T) return true;
            if (off) {
              if (p.hang && !p.gd && (right ? p.vx < -40 : p.vx > 40)) off = false;
              q[x > p.x ? 'r' : 'l'] = Math.abs(x - p.x) > 12 ? 1 : 0;
              q.jump = p.vy < 0 ? 1 : 0;
              return !!p.gd;
            }
            q[(Math.abs(p.vx) < 14 ? p.x < w.S.p[1 - i].x + 8 : p.vx > 0) ? 'r' : 'l'] = 1;
            if (Math.abs(x - p.x) < 3.4 * T && (right ? p.vx > -20 : p.vx < 20) && p.vy < 60 && p.vy > -330) {
              q.jump = 1;
              off = true;
            }
            return false;
          };
        }
        if ((m = /^([>^~])(-?[\d.]+)$/.exec(c))) return walk(i, +m[2], 0.2, m[1]);
        throw new Error(`${L.id}: ${t}?`);
      });
    function walk(i, col, near = 0.2, how = '>') {
      let stuck = 0,
        first = how === '^',
        air = 0;
      const x = (col + 0.5) * T;
      return (go) => {
        const p = w.S.p[i],
          d = x - p.x;
        if (p.out > 0) return false;
        if (Math.abs(d) < near * T) return first ? false : !!(p.gd || p.hang || p.fixed || p.gv < 0);
        const q = (go[i] ||= {});
        q[d > 0 ? 'r' : 'l'] = 1;
        if (first && p.gd) {
          q.jump = 1;
          first = false;
          air = 24;
        } else if (air > 0) {
          air--;
          q.jump = 1;
        } else if (how === '>' && p.gd) {
          if (Math.abs(p.vx) < 25 && !p.push) {
            if (++stuck > 3) {
              q.jump = 1;
              air = 24;
              stuck = 0;
            }
          } else stuck = 0;
        }
        return false;
      };
    }
    let left = jobs.slice(),
      t = 0;
    while (left.length) {
      const go = [{}, {}];
      left = left.filter((f) => !f(go));
      if (!left.length) break;
      tick(go);
      if (over) break;
      if (globalThis.TRACE && left.length === 0) 0;
      if (++t > (line === 'P' || line === 'S' ? 150 : limit) * 60)
        return {
          ok: false,
          log,
          w,
          line,
          ticks,
          why: `stuck at "${line}"\n${show(w)}\nflags ${Object.keys(w.S.fl)} a ${(w.S.p[0].x / T - 0.5).toFixed(1)},${(w.S.p[0].y / T).toFixed(1)} b ${(w.S.p[1].x / T - 0.5).toFixed(1)},${(w.S.p[1].y / T).toFixed(1)}`,
        };
    }
  }
  return { ok: !!w.S.done, log, w, ticks, why: w.S.done ? '' : `not finished\n${show(w)}` };
}
// How far can one of them get while the other one just stands there? If both could get to the door like that, nobody would need anybody.
export function alone(L, i, { max = 2600 } = {}) {
  if (L.boss) return false;
  const seen = new Set(),
    key = (w) => {
      const p = w.S.p[i];
      return `${Math.round(p.x / 30)},${Math.round(p.y / 30)},${Object.keys(w.S.fl)}`;
    },
    first = new World(L),
    q = [first];
  first.quiet = true;
  for (let k = 0; k < 20; k++) first.step([NONE, NONE]);
  seen.add(key(first));
  const M = [];
  for (const d of ['l', 'r', '']) for (const j of [0, 8, 24]) if (d || j) M.push([d, j]);
  let n = 0;
  while (q.length && n < max) {
    const w0 = q.shift();
    for (const [d, j] of M) {
      n++;
      const w = new World(L, structuredClone(w0.S));
      w.quiet = true;
      for (let k = 0; k < 34 || (!w.S.p[i].gd && k < 90); k++) {
        const I = [{ ...NONE }, { ...NONE }];
        if (d && k < 60) I[i][d] = 1;
        if (k < j) I[i].jump = 1;
        w.step(I);
        if (w.S.p[i].out > 0) break;
        const p = w.S.p[i];
        if (L.exit && Math.abs(p.x - L.exit.x) < 52 && Math.abs(p.y - L.exit.y) < 60 && w.is(L.open)) return true;
      }
      if (w.S.p[i].out > 0) continue;
      const k = key(w);
      if (seen.has(k)) continue;
      seen.add(k);
      q.push(w);
    }
  }
  return false;
}
