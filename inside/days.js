// What only some days have: a cold that hides, a tunnel full of tenants, guards that panic, and no air.
// Each of these is put into a World with `begin` and does its part in `step`. No screen in here, so that robots can play it.
import { ORGANS, keepIn } from './body.js';
import { MEALS } from './cells.js';
const far = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const near = (L, u, r, f) => {
  let best = null,
    d = r;
  for (const q of L) {
    const e = f(q) ? far(q.x, q.y, u.x, u.y) : 1e9;
    if (e < d) [d, best] = [e, q];
  }
  return best;
};
// Everything loose that sits in her nose and throat goes out the way it came in.
const SNEEZE = {
  id: 'sneeze',
  at: 'lungs',
  name: 'Sneeze',
  say: 'Blows out whatever is loose',
  rest: 24,
  go(w) {
    const k = w.ups.has('sneeze') ? 0.95 : 0.7;
    if (k > 0.9) w.rest.sneeze = 16;
    let n = 0;
    for (const g of w.germs)
      if (g.x > 1330 && !g.held && w.rnd() < k) {
        g.dead = true;
        n++;
      }
    for (const g of w.dust || [])
      if (w.rnd() < k) {
        g.dead = true;
        n++;
      }
    w.count.sneezed = (w.count.sneezed || 0) + n;
    w.say('sneeze', { n });
  },
};

/* ---------- a cold ---------- */
// The lining of her nose, throat and chest: cells that live there. A sniffler gets into one of them, and nobody can see it from outside.
const LINING = [
  ...[-2.55, -2.18, -1.81, -1.44, -1.07, -0.7, -0.33, 0, 0.33, 0.7, 1.07, 1.44, 1.81, 2.18, 2.55].map((a) => [
    1800 + Math.cos(a) * 138,
    370 + Math.sin(a) * 138,
  ]),
  [1622, 316],
  [1622, 424],
  [1572, 292],
  [1572, 448],
  [1535, 226],
  [1535, 514],
  [1358, 176],
  [1358, 564],
];
export const COLD = { hatch: 27, shows: 12, left: 5 };
export const cold = {
  begin(w) {
    w.house = LINING.map(([x, y], id) => ({ id, x, y, st: 'ok', t: 0, safe: 0, seen: w.rnd() * -9 }));
    w.acts.push(SNEEZE);
    // A killer cell goes from door to door. Every cell shows on its outside a little of what is going on inside.
    w.jobs.tcell = (u, dt) => {
      if (u.went && far(u.x, u.y, u.gx, u.gy) < 60) u.went = false;
      if (u.went) return false;
      if (!u.door || u.door.st === 'gone' || u.door.by !== u.id) {
        let best = null,
          low = 1e9;
        for (const h of w.house) {
          if (h.st === 'gone' || (h.by && h.by !== u.id) || far(h.x, h.y, u.gx, u.gy) > 215) continue;
          const v = (h.st === 'sick' && h.t > COLD.shows ? -500 : 0) + h.seen * 6 + far(h.x, h.y, u.x, u.y) * 0.5;
          if (v < low) [low, best] = [v, h];
        }
        if (u.door?.by === u.id) u.door.by = 0;
        u.door = best;
        u.knock = 0;
        if (!best) return false;
        best.by = u.id;
      }
      const h = u.door;
      if (!w.walk(u, h.x + 14, h.y, dt) && far(h.x + 14, h.y, u.x, u.y) > 16) return true;
      u.knock += dt;
      if (u.knock > 0.8) {
        h.seen = w.t;
        h.by = 0;
        u.door = null;
        if (h.st === 'sick') {
          h.st = 'gone';
          h.t = 12; // cleared away neatly, so it is replaced sooner
          w.count.found = (w.count.found || 0) + 1;
          w.say('found', { x: h.x, y: h.y });
          for (const q of w.house) if (far(q.x, q.y, h.x, h.y) < 95) q.safe = 26;
        }
      }
      return true;
    };
  },
  come(w, n) {
    for (let i = 0; i < n; i++) w.germ('sniff', 1905 - w.rnd() * 50, 290 + w.rnd() * 160, { free: 0 });
    w.say('sniffs');
  },
  ok: (w) => w.house.filter((h) => h.st !== 'gone').length,
  step(w, dt) {
    const slow = w.fever ? 0.5 : 1;
    for (const h of w.house) {
      h.safe = Math.max(0, h.safe - dt);
      if (h.by && !w.units.some((u) => u.id === h.by)) h.by = 0;
      if (h.st === 'ok') continue;
      h.t += dt * (h.st === 'sick' ? slow : 1);
      if (h.st === 'sick' && h.t > COLD.hatch) {
        h.st = 'gone';
        h.t = 0;
        for (let i = 0; i < 3; i++) w.germ('sniff', h.x + (w.rnd() - 0.5) * 24, h.y + (w.rnd() - 0.5) * 24, { free: 0 });
        w.say('hatch', { x: h.x, y: h.y });
        // where the lining is gone, others get in as well
        if (w.rnd() < 0.3) w.germ('rod', h.x, h.y, { age: 0 });
      } else if (h.st === 'gone' && h.t > 34 && w.protein > 1) {
        w.protein -= 0.5;
        h.st = 'ok';
        h.t = 0;
      }
    }
    for (const g of w.germs) {
      if (g.k !== 'sniff' || g.dead) continue;
      g.free += dt;
      // It is not really alive. Outside of a cell it falls apart after a while.
      if (g.free > 26) {
        g.dead = true;
        continue;
      }
      if (g.held || g.stuck) continue;
      const h = near(w.house, g, 420, (q) => q.st === 'ok' && !q.safe && (q.id * 7 + g.id * 3) % 4 !== 0);
      if (!h) continue;
      [g.gx, g.gy] = [h.x, h.y];
      if (g.free > 1.5 && far(g.x, g.y, h.x, h.y) < 16) {
        g.dead = true;
        h.st = 'sick';
        h.t = 0;
        h.seen = Math.min(h.seen, w.t - 6);
      }
    }
    if (cold.ok(w) < COLD.left) w.end('lost', 'cold');
  },
};

/* ---------- the tunnel ---------- */
// The gut is a tunnel through her. Whoever is in it is not inside of her yet. There are seats along the wall, and somebody sits on each of them.
export const SEATS = 18;
export const seatAt = (i, k = 1) => {
  const a = -0.35 - (i / (SEATS - 1)) * 4.4;
  return [960 + Math.cos(a) * 134 * k, 502 + Math.sin(a) * 80 * k];
};
export const tunnel = {
  begin(w) {
    w.tunnel = true;
    w.water = 62;
    w.wet = 80;
    w.tube = [];
    w.seats = Array.from({ length: SEATS }, (_, i) => ({
      i,
      who: 'p..pp.cc.cc..p..pp'[i] === 'p' ? 'pal' : 'p..pp.cc.cc..p..pp'[i] === 'c' ? 'cramp' : null,
      t: w.rnd() * 9,
    }));
    w.acts.push(
      {
        id: 'acid',
        at: 'stomach',
        name: 'More acid',
        off: 'Normal acid',
        now: 'There is a lot of it right now',
        say: 'Kills more germs, but food takes longer',
        lit: (q) => q.acid,
        go: (q) => (q.acid = !q.acid),
      },
      {
        id: 'up',
        at: 'stomach',
        name: 'Throw up!',
        say: 'Empties the stomach. Costs 12 water',
        rest: 14,
        no: (q) => (q.stomach.length ? null : 'empty'),
        go(q) {
          q.stomach.length = 0;
          q.water -= 12;
          q.count.ups = (q.count.ups || 0) + 1;
          q.say('up');
        },
      },
      {
        id: 'flush',
        at: 'gut',
        name: 'The big flush',
        say: 'Washes everybody out, good ones too. Costs 18 water',
        rest: 20,
        go(q) {
          q.water -= 18;
          q.tube.length = 0;
          for (const s of q.seats)
            if (s.who && q.rnd() < (s.who === 'cramp' ? 0.85 : 0.4)) {
              s.who = null;
              s.t = 0;
            }
          q.count.flushes = (q.count.flushes || 0) + 1;
          q.say('flush');
        },
      },
    );
  },
  n: (w, who) => w.seats.filter((s) => s.who === who).length,
  // Is anything in there that should not be?
  foul: (w) => tunnel.n(w, 'cramp') + w.tube.filter((b) => b.bad).length + w.stomach.filter((b) => MEALS[b.m].bad).length,
  step(w, dt) {
    const S = w.seats,
      gut = w.organs.gut;
    // the stomach hands it on, a bite at a time
    w.mash = (w.mash || 0) + dt / (w.acid ? 3.8 : 1.9);
    if (w.stomach.length && w.mash > 1) {
      w.mash = 0;
      const b = w.stomach.shift(),
        M = MEALS[b.m];
      w.tube.push({ m: b.m, at: 0, left: M.work, of: M.work, fiber: M.fiber ? 1 : 0, bad: !!M.bad && w.rnd() < (w.acid ? 0.22 : 0.75) });
    }
    if (!w.stomach.length) w.mash = Math.min(w.mash, 0.8);
    const f = (w.ups.has('gut') ? 1.25 : 1) * (w.ups.has('pals') ? 1.2 : 1) * (0.75 + 0.35 * (tunnel.n(w, 'pal') / SEATS));
    for (const b of w.tube) {
      b.at += dt * 0.62;
      const s = S[Math.min(SEATS - 1, Math.floor(b.at))];
      // somebody on a free seat, and that is that
      if (b.bad && !s.who && b.last !== s.i && w.rnd() < 0.5) {
        s.who = 'cramp';
        s.t = 0;
        b.bad = false;
        w.say('sat', { x: seatAt(s.i)[0], y: seatAt(s.i)[1] });
      }
      if (b.fiber && s.who === 'pal' && b.last !== s.i) {
        const q = [1, -1, 2, -2].map((d) => S[s.i + d]).find((z) => z && !z.who);
        if (!q) {
          // no free seat, but now it is well fed, and a well fed one pushes
          s.fed = 26;
          if (w.rnd() < 0.3) b.fiber = 0;
        } else if (w.rnd() < 0.55) {
          q.who = 'pal';
          q.t = 0;
          b.fiber = 0;
          w.say('grew', { x: seatAt(q.i)[0], y: seatAt(q.i)[1] });
        }
      }
      b.last = s.i;
      // and her share of it
      const d = Math.min(b.left, gut.o2, (ORGANS.gut.work * dt) / Math.max(1, w.tube.length / 3));
      if (d > 0) {
        b.left -= d;
        gut.o2 -= d;
        const M = MEALS[b.m],
          k = d / b.of;
        b.sugar = (b.sugar || 0) + M.sugar * f * k;
        b.protein = (b.protein || 0) + M.protein * f * k;
        w.water = Math.min(w.wet, w.water + (M.water || 0) * k);
        if (b.left <= 1e-6) w.shots.push({ k: 'food', s: 0, sugar: b.sugar, protein: b.protein });
      }
      if (b.at >= SEATS) b.over = true;
    }
    w.tube = w.tube.filter((b) => !b.over);
    // neighbors
    for (const s of S) {
      const L = [S[s.i - 1], S[s.i + 1]].filter(Boolean),
        pals = L.filter((q) => q.who === 'pal').length,
        cramps = L.filter((q) => q.who === 'cramp').length,
        strong = L.some((q) => q.who === 'pal' && q.fed > 0);
      s.t += dt;
      s.fed = Math.max(0, (s.fed || 0) - dt);
      s.push = s.who === 'cramp' && strong ? (s.push || 0) + dt : 0;
      if (s.who === 'cramp') {
        // Between two good ones there is nothing left to eat.
        if ((pals === 2 && s.t > 22) || s.push > 9) {
          s.who = s.push > 9 ? 'pal' : null;
          s.t = s.push = 0;
          w.say('starved', { x: seatAt(s.i)[0], y: seatAt(s.i)[1] });
          continue;
        }
        if (s.t > 11) {
          s.t = 0;
          const q = L.find((z) => !z.who);
          if (q) [q.who, q.t] = ['cramp', 0];
          else if (w.rnd() < 0.3) {
            const [x, y] = seatAt(s.i, 1.25);
            w.germ('rod', ...keepIn(x, y), { age: 0 });
            w.say('through', { x, y });
          }
        }
      } else if (s.who === 'pal') {
        if (cramps === 2 && s.t > 20) [s.who, s.t] = [null, 0];
      } else if (pals && s.t > 46) [s.who, s.t] = ['pal', 0];
    }
    // nobody wanders off to where it cannot be seen
    for (const g of w.germs) g.gx = Math.max(740, Math.min(1260, g.gx));
    // the little pocket near the end, where a few good ones are always at home
    w.pocket = (w.pocket || 0) + dt;
    if (w.pocket > 20) {
      const q = S.slice(SEATS - 5).find((z) => !z.who);
      if (q) {
        w.pocket = 0;
        [q.who, q.t] = ['pal', 0];
      }
    }
    w.water = Math.max(0, w.water - dt * (0.07 + 0.045 * tunnel.n(w, 'cramp') + (w.fever ? 0.05 : 0)));
    w.count.driest = Math.min(w.count.driest ?? 99, w.water);
    w.count.fewest = Math.min(w.count.fewest ?? 99, tunnel.n(w, 'pal'));
    if (w.water <= 0) w.end('lost', 'dry');
  },
};

/* ---------- harmless dust ---------- */
// Alarm cells sit where things come in. They do not know that this dust is harmless.
const ALARMS = [
  [1753, 236],
  [1753, 504],
  [1684, 300],
  [1684, 440],
  [1618, 326],
  [1618, 414],
  [1552, 270],
  [1552, 470],
  [1500, 296],
  [1500, 444],
  [1392, 150],
  [1392, 590],
  [1340, 230],
  [1340, 510],
];
export const dusty = {
  begin(w) {
    w.dust = [];
    w.learned = w.ups.has('used') ? 3 : 0;
    w.alarms = ALARMS.map(([x, y], id) => ({ id, x, y, calm: 0, off: 0, wait: 0, due: 0 }));
    if (!w.acts.includes(SNEEZE)) w.acts.push(SNEEZE);
    w.acts.push({
      id: 'adren',
      at: 'brain',
      name: 'Adrenaline',
      say: 'Opens the airways at once. She can do it every 70 seconds',
      rest: 70,
      go(q) {
        q.tight = Math.max(0, q.tight - 0.45);
        q.busy = 1.7;
        q.say('adren');
      },
    });
    w.jobs.calmer = (u, dt) => {
      if (u.went && far(u.x, u.y, u.gx, u.gy) < 40) u.went = false;
      if (u.went) return false;
      if (!u.door || u.door.calm > 14) {
        u.door = near(
          w.alarms,
          u,
          260,
          (a) => a.calm < 9 && far(a.x, a.y, u.gx, u.gy) < 200 && !w.units.some((v) => v !== u && v.door === a),
        );
        u.knock = 0;
      }
      const a = u.door;
      if (!a) return false;
      if (!w.walk(u, a.x + 16, a.y, dt) && far(a.x + 16, a.y, u.x, u.y) > 18) return true;
      if ((u.knock += dt) > 0.7) {
        a.calm = 34;
        a.off = a.due = 0;
        u.door = null;
        w.say('hush', { x: a.x, y: a.y });
      }
      return true;
    };
    // An alarm cell that is awake notices what is around it. One that is fast asleep does not.
    w.hides = (g) => g.x > 1290 && !w.alarms.some((a) => a.calm <= 0 && far(a.x, a.y, g.x, g.y) < 105);
  },
  // n: how many specks. bugs: how many of them are not dust.
  puff(w, n, bugs = 0) {
    for (let i = 0; i < n; i++) {
      const s = i % 2 ? 1 : -1,
        d = { x: 1900 - w.rnd() * 60, y: 370 + s * (60 + w.rnd() * 60), s, t: 0, on: 0, seed: w.rnd(), lazy: 0.7 + w.rnd() * 0.6 };
      w.dust.push(d);
    }
    for (let i = 0; i < bugs; i++) w.germ('rod', 1890, 300 + w.rnd() * 140, { age: 0 });
  },
  ring(w, a) {
    a.off = 5;
    a.due = 0;
    a.wait = 9;
    w.tight = Math.min(1, w.tight + (w.ups.has('wide') ? 0.042 : 0.06));
    w.count.rang = (w.count.rang || 0) + 1;
    w.say('ring', { x: a.x, y: a.y });
    // one of them wakes the others up
    for (const b of w.alarms)
      if (b !== a && !b.calm && !b.off && !b.wait && !b.due && far(a.x, a.y, b.x, b.y) < 130 && w.rnd() < 0.5) b.due = 0.9;
    // and whoever fights comes running
    for (const u of w.units)
      if ((u.k === 'neutro' || u.k === 'macro') && !u.road && !u.via && !u.foe && far(u.x, u.y, a.x, a.y) < 300)
        [u.gx, u.gy] = [a.x, a.y + 30];
  },
  step(w, dt) {
    for (const d of w.dust) {
      d.t += dt;
      const P = [
          [1684, 370 + d.s * 40],
          [1560, 370 + d.s * 62],
          [1450, 370 + d.s * 165],
        ],
        [x, y] = P[Math.min(2, d.on)],
        q = far(d.x, d.y, x, y);
      d.px = d.x;
      d.py = d.y;
      if (q < 16 && d.on < 3) d.on++;
      if (d.on < 3) {
        const v = (40 * d.lazy * dt) / Math.max(1, q);
        d.x += (x - d.x) * v + Math.sin(w.t * 2 + d.seed * 9) * 0.5;
        d.y += (y - d.y) * v + Math.cos(w.t * 1.7 + d.seed * 9) * 0.5;
      } else d.gone = (d.gone || 0) + dt;
      if (d.gone > 5) d.dead = true;
      if (d.told && w.t - d.told < 6) continue;
      const a = w.alarms.find((z) => far(z.x, z.y, d.x, d.y) < 44);
      if (!a) continue;
      d.told = w.t;
      if (a.calm) {
        // It got to know the dust, and nothing bad happened.
        w.learned = Math.min(10, w.learned + 0.25);
        w.count.met = (w.count.met || 0) + 1;
      } else if (!a.off && !a.wait && w.rnd() > w.learned * 0.075) dusty.ring(w, a);
    }
    w.dust = w.dust.filter((d) => !d.dead);
    for (const a of w.alarms) {
      a.calm = Math.max(0, a.calm - dt);
      a.off = Math.max(0, a.off - dt);
      a.wait = Math.max(0, a.wait - dt);
      if (a.due && (a.due -= dt) <= 0) {
        a.due = 0;
        if (!a.calm) dusty.ring(w, a);
      }
    }
    // fighters who find nobody to fight are not a help
    const idle = w.units.filter((u) => (u.k === 'neutro' || u.k === 'macro') && !u.road && !u.foe && u.x > 1290).length;
    w.tight = Math.max(0, w.tight - dt * 0.011 + (w.tight > 0.05 ? dt * idle * 0.0011 : 0));
    w.count.tightest = Math.max(w.count.tightest || 0, w.tight);
    if (w.tight >= 0.99) w.end('lost', 'tight');
  },
};

/* ---------- no air ---------- */
// Everything that she has is what she took along. Whoever gets none goes to sleep for a while, and only the brain cannot.
export const HOLDS = { arms: 40, fin: 32 };
export const dive = {
  begin(w) {
    w.nap = {};
    w.sip = 0;
    w.room = w.ups.has('deep') ? 390 : 340;
    w.acts.push(
      {
        id: 'calm',
        at: 'heart',
        name: 'Beat slowly',
        off: 'Beat normally',
        now: 'It is beating slowly right now',
        say: 'The heart itself uses less air. But everything is slower',
        lit: (q) => q.calm,
        go: (q) => (q.calm = !q.calm),
      },
      {
        id: 'spleen',
        at: 'liver',
        name: 'Squeeze the spleen',
        say: 'Five more red cells, full of oxygen. Works once',
        no: (q) => (q.squeezed ? 'once' : null),
        go(q) {
          q.squeezed = true;
          const n = q.ups.has('spleen') ? 9 : 5;
          for (let i = 0; i < n; i++) q.red(i / n);
          q.say('squeezed');
        },
      },
    );
  },
  // From now on she holds her breath.
  shut(w) {
    w.air = w.room;
    w.nap = {};
    w.say('noair');
  },
  open(w) {
    w.air = null;
    w.nap = {};
    w.say('air');
  },
  step(w, dt) {
    if (w.air === null) return;
    // the heart is a muscle, too
    w.air = Math.max(0, w.air - dt * 0.9 * w.busy * w.busy * (w.ups.has('slow') ? 0.6 : 1));
    for (const id in HOLDS) {
      const o = w.organs[id],
        n = (w.nap[id] ||= { t: 0, got: o.got, out: false });
      if (o.got > n.got) {
        n.got = o.got;
        n.t = Math.max(0, n.t - 14);
        if (n.out && n.t < HOLDS[id] - 20) n.out = false;
      } else n.t = Math.min(HOLDS[id], n.t + dt);
      if (n.t >= HOLDS[id] && !n.out) {
        n.out = true;
        w.count.naps = (w.count.naps || 0) + 1;
        w.say('nap', { organ: id });
      }
    }
    w.drive1 = 1 - 0.2 * Object.values(w.nap).filter((n) => n.out).length;
    const b = w.organs.brain;
    w.faint = b.o2 > 0.02 ? Math.max(0, (w.faint || 0) - dt * 2) : (w.faint || 0) + dt;
    if (w.faint > 7) w.end('lost', 'air');
  },
};
