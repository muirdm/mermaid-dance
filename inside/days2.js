// The second week: keeping warm, bones, sugar and its keys, the kidneys, and what the brain does at night.
// Each of these is put into a World with `begin` and does its part in `step`, like in days.js. No screen in here, so that robots can play it.
import { MEALS } from './cells.js';
const far = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* ---------- keeping warm, and keeping cool ---------- */
// What is around her, and how much heat that takes or gives in a second. k: for the colors of the track.
export const OUTSIDE = {
  sea: { name: 'Open sea', k: 0, takes: 0.023 },
  ice: { name: 'Under the ice', k: -1, takes: 0.055 },
  deep: { name: 'The coldest part', k: -1, takes: 0.098 },
  rock: { name: 'On a rock in the sun', k: 1, takes: 0.008, gives: 0.045, air: true },
  spring: { name: 'Hot spring', k: 1, takes: -0.03 },
};
export const GREEN = 0.6; // this far from what the brain wants is still fine
export const frost = {
  begin(w) {
    w.core = 37;
    w.want = 37;
    w.skin = 1; // the little vessels under the skin: 0 narrow, 1 normal, 2 wide
    w.around = 'sea';
    w.water = w.ups.has('well') ? 85 : 62;
    w.numb = 0;
    const set = (n) => (q) => (q.skin = q.skin === n ? 1 : n);
    w.acts.push(
      {
        id: 'narrow',
        at: 'skin',
        name: 'Narrow vessels',
        off: 'Normal vessels',
        now: 'Her fingers get cold',
        say: 'Keeps the warm blood inside',
        lit: (q) => q.skin === 0,
        go: set(0),
      },
      {
        id: 'wide',
        at: 'skin',
        name: 'Wide vessels',
        off: 'Normal vessels',
        now: 'A lot of warm blood is under the skin',
        say: 'Lets heat in or out',
        lit: (q) => q.skin === 2,
        go: set(2),
      },
      {
        id: 'sweat',
        at: 'skin',
        name: 'Sweat',
        off: 'Stop sweating',
        now: 'It is using up water',
        say: 'Cools, but only in the air',
        lit: (q) => q.sweat,
        no: (q) => (!q.sweat && q.water < 6 ? 'water' : null),
        go: (q) => (q.sweat = !q.sweat),
      },
      {
        id: 'shake',
        at: 'tail',
        name: 'Shiver',
        off: 'Stop shivering',
        now: 'It makes heat, and burns sugar',
        say: 'Heat for sugar. She swims worse',
        lit: (q) => q.shake,
        no: (q) => (!q.shake && q.sugar < 4 ? 'sugar' : null),
        go: (q) => (q.shake = !q.shake),
      },
    );
  },
  // Degrees in a second.
  rate(w) {
    const o = OUTSIDE[w.around],
      open = [0.4, 1, 2.1][w.skin] * (w.ups.has('blub') && o.takes > 0 ? 0.82 : 1);
    return (
      0.016 +
      0.006 * Math.min(1.5, w.pace || 0) +
      (w.shake ? 0.036 : 0) +
      (o.gives || 0) -
      o.takes * open -
      (w.sweat && o.air ? 0.075 * (w.skin === 0 ? 0.6 : 1) : 0)
    );
  },
  off: (w) => Math.abs(w.core - w.want),
  step(w, dt) {
    w.core += frost.rate(w) * dt;
    if (w.sweat) w.water = Math.max(0, w.water - dt * 0.75);
    if (w.sweat && w.water <= 0) {
      w.sweat = false;
      w.say('nosweat');
    }
    if (w.shake) {
      w.sugar = Math.max(0, w.sugar - dt * (w.ups.has('goose') ? 0.3 : 0.55));
      if (w.sugar <= 0) w.shake = false;
    }
    const cold = OUTSIDE[w.around].takes > 0.03;
    w.numb = w.skin === 0 && cold ? Math.min(50, w.numb + dt) : Math.max(0, w.numb - dt * 4);
    if (w.numb > 45) {
      w.numb = 50;
      w.seen.add('numbed');
      w.say('numb1');
    }
    const q = frost.off(w);
    if (q > GREEN) w.count.off = (w.count.off || 0) + dt;
    if (w.core < w.want - 0.8) w.say('chilly');
    if (w.core > w.want + 0.8) w.say('warmish');
    w.drive1 = (q < GREEN ? 1 : Math.max(0.45, 1 - 0.55 * (q - GREEN))) * (w.shake ? 0.65 : 1) * (w.numb > 45 ? 0.8 : 1);
    if (w.core < 34.8) w.end('lost', 'frozen');
    if (w.core > 39.8) w.end('lost', 'cooked');
  },
};

/* ---------- a bone that heals ---------- */
export const COLS = 20,
  ROWS = 3;
export const LOADS = [0, 0.3, 0.62];
const BROKEN = ['8c 9. 10. 11c', '8. 9c 10. 11c 12.', '9. 10c 11. 12c'];
export const bone = {
  begin(w) {
    w.calc = w.ups.has('bank') ? 32 : 20;
    w.load = 1;
    w.over = Array(COLS).fill(0);
    w.cellsB = [];
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const b = BROKEN[r].split(' ').find((q) => parseInt(q) === c);
        w.cellsB.push({
          c,
          r,
          x: 1092 + c * 17,
          y: 42 + r * 17,
          st: !b ? 'bone' : b.endsWith('c') ? 'chip' : 'gap',
          h: !b ? 0.92 : 0,
          by: 0,
          seed: w.rnd(),
        });
      }
    const put = (n) => (q) => {
      q.load = n;
      q.over.fill(0);
    };
    ['Rest', 'Move a little', 'Carry things'].forEach((name, i) =>
      w.acts.push({
        id: ['rest', 'move', 'carry'][i],
        at: 'arms',
        name,
        off: name,
        now: 'That is what it does now',
        say: ['Good for a fresh break', 'Tells the bone where to get hard', 'Only for a strong bone'][i],
        lit: (q) => q.load === i,
        go: put(i),
      }),
    );
    w.jobs.breaker = (u, dt) => bone.job(w, u, dt, 'breaker');
    w.jobs.builder = (u, dt) => bone.job(w, u, dt, 'builder');
  },
  col: (w, c) => w.cellsB.filter((q) => q.c === c),
  // How much load this part of the bone can take: 0 to 1.
  strong: (w, c) => bone.col(w, c).reduce((n, q) => n + q.h * (q.st === 'soft' ? 0.7 : 1), 0) / ROWS,
  weakest: (w) => Math.min(...Array.from({ length: COLS }, (_, c) => bone.strong(w, c))),
  job(w, u, dt, k) {
    if (u.went && far(u.x, u.y, u.gx, u.gy) < 60) u.went = false;
    if (u.went) return false;
    const near = far(u.gx, u.gy, 1250, 59) < 260;
    if (!near) return false;
    if (u.door && (u.door.by !== u.id || (k === 'breaker' ? u.door.st !== 'chip' : u.door.st !== 'gap'))) u.door = null;
    if (!u.door) {
      let d = 1e9;
      for (const q of w.cellsB) {
        if (q.by && q.by !== u.id && w.units.some((v) => v.id === q.by)) continue;
        if (q.st !== (k === 'breaker' ? 'chip' : 'gap')) continue;
        // Nobody can build on splinters, and nobody can build in the middle of nothing.
        if (k === 'builder' && (bone.col(w, q.c).some((z) => z.st === 'chip') || !bone.beside(w, q))) continue;
        const e = far(q.x, q.y, u.x, u.y);
        if (e < d) [d, u.door] = [e, q];
      }
      if (!u.door) return false;
      u.door.by = u.id;
      u.knock = 0;
    }
    const q = u.door;
    if (!w.walk(u, q.x, q.y, dt) && far(q.x, q.y, u.x, u.y) > 9) return true;
    if (k === 'builder' && w.protein < 0.7) return true;
    u.knock += dt;
    u.bites = 0.2;
    if (u.knock < (k === 'breaker' ? 2.2 : 1.8)) return true;
    q.by = 0;
    u.door = null;
    if (k === 'breaker') {
      q.st = 'gap';
      w.calc = Math.min(60, w.calc + 0.8);
      w.say('cleared', { x: q.x, y: q.y });
    } else {
      q.st = 'soft';
      q.h = 0.1;
      w.protein = Math.max(0, w.protein - 0.7);
      w.say('laid', { x: q.x, y: q.y });
    }
    return true;
  },
  beside: (w, q) => w.cellsB.some((z) => z.r === q.r && Math.abs(z.c - q.c) === 1 && (z.st === 'bone' || z.st === 'soft')),
  step(w, dt) {
    const L = LOADS[w.load];
    w.calc = Math.max(0, w.calc - dt * 0.07); // the heart and the muscles need some of it all the time
    for (let c = 0; c < COLS; c++) {
      const S = bone.strong(w, c),
        C = bone.col(w, c),
        nudge = L && L <= S ? Math.min(1, L / S) : 0;
      for (const q of C) {
        if (q.st !== 'soft' && q.st !== 'bone') continue;
        if (q.st === 'bone' && !L) {
          // a bone that is never needed gets thinner
          if (q.h > 0.55) q.h -= dt * 0.0011;
          continue;
        }
        const d = Math.min(1 - q.h, dt * (0.0032 + 0.0135 * nudge));
        if (d <= 0 || w.calc <= 0) continue;
        q.h += d;
        w.calc = Math.max(0, w.calc - d * 1.7);
        if (q.st === 'soft' && q.h > 0.6) q.st = 'bone';
      }
      // too much
      w.over[c] = L > S + 0.015 ? w.over[c] + dt : Math.max(0, w.over[c] - dt);
      if (w.over[c] > 2.4) {
        w.over[c] = 0;
        let hurt = false;
        for (const q of C)
          if (q.st === 'soft' || (q.st === 'bone' && c > 6 && c < 14)) {
            hurt = true;
            q.h *= 0.45;
            if (q.h < 0.12) q.st = 'gap';
            else q.st = 'soft';
          }
        if (hurt) {
          w.count.cracks = (w.count.cracks || 0) + 1;
          w.say('crack', { x: C[1].x, y: C[1].y });
        } else w.say('ache', { x: C[1].x, y: C[1].y });
      }
    }
    // The skeleton is the bank for calcium. If there is none in the blood, somebody takes it out of a healthy bone.
    if (w.calc < 2) {
      w.lend = (w.lend || 0) + dt;
      if (w.lend > 5) {
        w.lend = 0;
        const L1 = w.cellsB.filter((q) => q.st === 'bone' && q.h > 0.4),
          q = L1[Math.floor(w.rnd() * L1.length)];
        if (q) {
          q.h -= 0.25;
          w.calc += 1.6;
          w.count.lent = (w.count.lent || 0) + 1;
          w.say('lend', { x: q.x, y: q.y });
        }
      }
    }
  },
};

/* ---------- sugar, and the keys that let it in ---------- */
export const STORES = { liver: 'the liver', muscle: 'the muscles', fat: 'the fat' };
export const sweet = {
  begin(w) {
    w.most = 90;
    w.sweets = { liver: 12, muscle: 8, fat: 0 };
    w.caps = { liver: w.ups.has('liver') ? 48 : 40, muscle: w.ups.has('barn') ? 42 : 30, fat: 999 };
    w.keyMax = w.ups.has('keys') ? 6 : 4;
    w.keys = 3;
    w.open1 = { liver: 0, muscle: 0, fat: 0 };
    w.fly = []; // keys on their way
    const key = (to, name, say) => ({
      id: 'key' + to,
      at: 'pancreas',
      name,
      say,
      no: (q) => (q.keys < 1 ? 'keys' : null),
      go(q) {
        q.keys -= 1;
        q.fly.push({ to, t: 0 });
        q.say('key', { to });
      },
    });
    w.acts.push(
      key('muscle', 'Keys: muscles', 'Only they can use it later'),
      key('liver', 'Keys: liver', 'It can give it back later'),
      key('fat', 'Keys: fat', 'Has room, but gives back slowly'),
      {
        id: 'call',
        at: 'pancreas',
        name: 'Call the liver',
        off: 'Stop calling',
        now: 'The liver is giving sugar back',
        say: 'Sugar goes back to the blood',
        lit: (q) => q.call,
        go: (q) => (q.call = !q.call),
      },
    );
  },
  // Sugar goes from the blood into a store, as far as there is room.
  into(w, k, n) {
    const d = Math.min(n, Math.max(0, w.sugar - 5), w.caps[k] - w.sweets[k]);
    if (d <= 0) return 0;
    w.sugar -= d;
    w.sweets[k] += d;
    return d;
  },
  step(w, dt) {
    const s = w.sweets;
    if (w.keys < w.keyMax) w.keys = Math.min(w.keyMax, w.keys + dt / (w.ups.has('keys') ? 4.6 : 6));
    for (const f of w.fly) {
      f.t += dt;
      if (f.t > 2.4) {
        f.over = true;
        w.open1[f.to] = Math.min(18, w.open1[f.to] + 8);
      }
    }
    w.fly = w.fly.filter((f) => !f.over);
    for (const k in w.open1) {
      if (w.open1[k] <= 0) continue;
      w.open1[k] = Math.max(0, w.open1[k] - dt);
      const got = sweet.into(w, k, dt * { liver: 1.7, muscle: 2.2, fat: 2.8 }[k]);
      if (!got && s[k] >= w.caps[k] - 0.1) w.say('stuffed', { to: k });
    }
    // A muscle that is working opens its doors by itself. And it uses what is in its own cupboard first.
    if (w.swims) {
      sweet.into(w, 'muscle', dt * 0.2);
      const more = dt * (w.act1 ? 0.1 : 0.3), // dancing takes more than swimming
        use = (w.burned || 0) + more,
        d = Math.min(s.muscle, use);
      s.muscle -= d;
      w.sugar = Math.max(0, w.sugar + d - more);
      if (s.muscle < 0.5) w.say('hollow');
    }
    if (w.call) {
      const d = Math.min(s.liver, dt * 1.5);
      s.liver -= d;
      w.sugar += d;
      if (s.liver <= 0) {
        w.call = false;
        w.say('bare');
      }
    }
    // The brain cannot store any, and it never stops.
    w.sugar = Math.max(0, w.sugar - dt * (w.ups.has('quick') ? 0.17 : 0.24));
    if (s.fat > 0 && w.sugar < 14) {
      const d = Math.min(s.fat, dt * 0.08);
      s.fat -= d;
      w.sugar += d;
    }
    if (w.sugar > 40) {
      w.count.high = (w.count.high || 0) + dt;
      w.say('high');
    }
    if (w.sugar < 6) {
      w.count.low = (w.count.low || 0) + dt;
      w.say('lowish');
    }
    w.syrup = w.sugar > 56 ? (w.syrup || 0) + dt : 0;
    w.dizzy = w.sugar < 0.8 ? (w.dizzy || 0) + dt : 0;
    if (w.syrup > 14) w.end('lost', 'syrup');
    if (w.dizzy > 7) w.end('lost', 'faint');
  },
};

/* ---------- the kidneys ---------- */
// Everything small in the blood goes into the tube. What she wants to keep has to be pumped back out of it. The rest ends up in the bladder.
export const SPOTS = 10;
const TUBE = [
  [1236, 428],
  [1160, 428],
  [1070, 428],
  [980, 428],
  [890, 428],
  [818, 440],
  [796, 474],
  [824, 502],
  [900, 508],
  [990, 508],
  [1080, 508],
  [1150, 512],
  [1174, 542],
  [1140, 570],
  [1060, 572],
  [960, 572],
  [880, 568],
  [806, 560],
];
const LEN = [0];
for (let i = 1; i < TUBE.length; i++) LEN.push(LEN[i - 1] + far(...TUBE[i], ...TUBE[i - 1]));
// at: 0 is the kidney, SPOTS + 1 is the bladder.
export function tubeAt(at) {
  const s = clamp(at / (SPOTS + 1)) * LEN.at(-1);
  let i = 1;
  while (i < LEN.length - 1 && LEN[i] < s) i++;
  const k = (s - LEN[i - 1]) / (LEN[i] - LEN[i - 1]);
  return [TUBE[i - 1][0] + (TUBE[i][0] - TUBE[i - 1][0]) * k, TUBE[i - 1][1] + (TUBE[i][1] - TUBE[i - 1][1]) * k];
}
export const TUBEPTS = TUBE;
const SIZE = { water: 1.6, salt: 1.6, sugar: 0.8, waste: 2 };
export const kidney = {
  begin(w) {
    w.water = w.ups.has('well') ? 75 : 62;
    w.salt = 48;
    w.waste = 16;
    w.bag = 6;
    w.full = w.ups.has('bag') ? 78 : 56;
    w.tub = [];
    w.pumps = Array.from({ length: SPOTS }, () => ({ k: null, cool: 0 }));
    w.pumps[3].k = 'water';
    w.pumps[4].k = 'salt';
    w.drop = 0;
    w.acts.push({
      id: 'go',
      at: 'board',
      name: 'Go!',
      say: 'Empties the bladder',
      no: (q) => (q.shy ? 'shy' : q.bag < 8 ? 'bag' : null),
      go(q) {
        q.bag = 0;
        q.count.went = (q.count.went || 0) + 1;
        q.say('went');
      },
    });
  },
  // A tap on a place in the tube: this kind of pump goes there. The same one again: it goes away.
  pump(w, i, k) {
    const p = w.pumps[i];
    if (!p) return false;
    p.k = p.k === k ? null : k;
    p.cool = 0.4;
    return true;
  },
  // Water follows salt. So a water door works a lot better next to a salt pump.
  chance(w, i) {
    const p = w.pumps[i],
      by = [w.pumps[i - 1], w.pumps[i + 1]].filter((q) => q?.k === 'salt').length;
    return Math.min(0.97, { salt: 0.78, sugar: 0.92, water: 0.42 + 0.24 * by }[p.k] + (w.ups.has('pump') ? 0.08 : 0));
  },
  gulp(w) {
    w.salt = Math.min(100, w.salt + 17);
    w.water = Math.min(100, w.water + 5);
    w.say('gulp');
  },
  step(w, dt) {
    w.waste = Math.min(100, w.waste + dt * 0.32);
    w.water = Math.max(0, w.water - dt * 0.03);
    for (const p of w.pumps) p.cool = Math.max(0, p.cool - dt);
    w.drop -= dt;
    if (w.drop <= 0) {
      w.drop = 0.38;
      const W = {
        water: 5.2 * (w.water / 60),
        salt: 2.5 * (w.salt / 50),
        sugar: w.sugar > 4 ? 1.3 : 0,
        waste: (w.ups.has('sieve') ? 3.2 : 2.2) * (w.waste / 30),
      };
      let x = w.rnd() * Object.values(W).reduce((a, b) => a + b, 0),
        k = 'water';
      for (const q in W)
        if ((x -= W[q]) <= 0 && W[q]) {
          k = q;
          break;
        }
      w[k] = Math.max(0, w[k] - SIZE[k]);
      w.tub.push({ id: ++w.ids, k, at: 0, was: -1, seed: w.rnd() });
    }
    for (const q of w.tub) {
      q.at += dt * 1.05;
      const i = Math.floor(q.at) - 1;
      if (i >= 0 && i < SPOTS && i !== q.was) {
        q.was = i;
        const p = w.pumps[i];
        if (p.k === q.k && !p.cool && w.rnd() < kidney.chance(w, i)) {
          p.cool = 0.75;
          p.lit = w.t;
          q.over = true;
          w[q.k] = Math.min(q.k === 'sugar' ? w.most : 100, w[q.k] + SIZE[q.k]);
          w.say('kept', { x: tubeAt(i + 1)[0], y: tubeAt(i + 1)[1], what: q.k });
        }
      }
      if (q.at >= SPOTS + 1) {
        q.over = true;
        w.bag += { water: 1.1, salt: 0.5, waste: 0.6, sugar: 0.5 }[q.k];
        if (q.k === 'salt') w.water = Math.max(0, w.water - 0.9); // it never leaves without some water
        if (q.k === 'sugar') {
          w.count.spilled = (w.count.spilled || 0) + 1;
          w.say('spilled');
        }
      }
    }
    if (w.tub.some((q) => q.over)) w.tub = w.tub.filter((q) => !q.over);
    if (w.bag > w.full * 0.75) w.say('pressing');
    if (w.bag >= w.full) {
      w.bag = 0;
      w.count.oops = (w.count.oops || 0) + 1;
      w.say('oops');
    }
    w.count.driest = Math.min(w.count.driest ?? 99, w.water);
    if (w.water < 28) w.say('parched');
    if (w.salt > 68) w.say('briny');
    if (w.salt < 26) w.say('bland');
    if (w.waste > 55) w.say('mucky');
    if (w.water < 7) w.end('lost', 'thirst');
    else if (w.salt > 94) w.end('lost', 'salty');
    else if (w.salt < 7) w.end('lost', 'nosalt');
    else if (w.waste > 94) w.end('lost', 'poison');
  },
};

/* ---------- the brain at night ---------- */
// The cells that a thought runs along. A path gets thicker when it is used, and thinner when it is not.
export const NODES = [
  ...[308, 370, 432].map((y) => [1690, y]),
  ...[272, 336, 404, 468].map((y) => [1748, y]),
  ...[302, 370, 438].map((y) => [1806, y]),
  ...[272, 336, 404, 468].map((y) => [1864, y]),
  ...[308, 370, 432].map((y) => [1922, y]),
].map(([x, y], id) => ({ id, x, y }));
export const LINKS = [];
for (const a of NODES) for (const b of NODES) if (b.x - a.x === 58 && Math.abs(a.y - b.y) < 72) LINKS.push([a.id, b.id]);
for (const [a, b] of [
  [7, 8],
  [8, 9],
])
  LINKS.push([a, b]);
const linkId = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const nextTo = new Map(NODES.map((n) => [n.id, LINKS.flatMap(([a, b]) => (a === n.id ? [b] : b === n.id ? [a] : []))]));
export const MEMORIES = [
  { id: 'song', name: 'The song', from: 0, to: 15, kind: 'skill', c: '#ff8fb0' },
  { id: 'way', name: 'The way through the ice', from: 1, to: 16, kind: 'fact', c: '#7fd0ff' },
  { id: 'shake', name: 'The secret handshake', from: 2, to: 14, kind: 'skill', c: '#ffd24a' },
];
export const SLEEP = [
  ['deep', 48],
  ['dream', 26],
  ['deep', 42],
  ['dream', 32],
  ['deep', 24],
  ['dream', 38],
];
export const NIGHTLONG = SLEEP.reduce((n, [, t]) => n + t, 0);
export const KEPT = 0.7;
export const mind = {
  begin(w, { memories = MEMORIES } = {}) {
    w.mem = memories;
    w.link = Object.fromEntries(LINKS.map(([a, b]) => [linkId(a, b), 0]));
    w.dusty = NODES.map(() => 0.1 + w.rnd() * 0.25);
    w.runs = [];
    w.trace = null;
    w.washing = 0;
    w.fade = w.ups.has('paths') ? 0.0045 : 0.0065;
  },
  blocked: (w, id) => w.dusty[id] >= 1,
  // A finger goes along the cells. start: null lets go of it.
  touch(w, id) {
    if (w.washing) return false;
    if (!w.mem.some((m) => m.from === id) || mind.blocked(w, id)) return false;
    w.trace = [id];
    return true;
  },
  over(w, id) {
    const P = w.trace;
    if (!P) return false;
    if (P.at(-2) === id) return (P.pop(), true); // back again
    if (P.includes(id) || !nextTo.get(P.at(-1)).includes(id) || mind.blocked(w, id)) return false;
    P.push(id);
    return true;
  },
  drop(w) {
    const P = w.trace;
    w.trace = null;
    const m = P && w.mem.find((q) => q.from === P[0] && q.to === P.at(-1));
    if (!m) return false;
    return mind.send(w, m, P);
  },
  send(w, m, P) {
    if (w.washing || w.runs.length > 5) return false;
    w.runs.push({ id: ++w.ids, m: m.id, c: m.c, P, i: 0, p: 0 });
    w.say('sent');
    return true;
  },
  // The weakest link of the best path.
  best(w, m) {
    const v = { [m.from]: 1 },
      done = new Set();
    for (;;) {
      let a = null;
      for (const k in v) if (!done.has(+k) && (a === null || v[k] > v[a])) a = +k;
      if (a === null) return 0;
      if (a === m.to) return v[a];
      done.add(a);
      for (const b of nextTo.get(a)) {
        const s = Math.min(v[a], w.link[linkId(a, b)]);
        if (s > (v[b] ?? -1)) v[b] = s;
      }
    }
  },
  // from: where, to: where. For robots, and for showing one.
  path(w, from, to) {
    const Q = [[from]],
      seen = new Set([from]);
    while (Q.length) {
      const P = Q.shift();
      if (P.at(-1) === to) return P;
      const L = nextTo
        .get(P.at(-1))
        .filter((b) => !seen.has(b) && !mind.blocked(w, b))
        .sort((x, y) => w.link[linkId(P.at(-1), y)] - w.link[linkId(P.at(-1), x)]);
      for (const b of L) {
        seen.add(b);
        Q.push([...P, b]);
      }
    }
    return null;
  },
  step(w, dt) {
    for (const k in w.link) w.link[k] = Math.max(0, w.link[k] - dt * w.fade);
    if (w.washing) {
      w.washing = Math.max(0, w.washing - dt);
      for (let i = 0; i < NODES.length; i++) w.dusty[i] = Math.max(0, w.dusty[i] - dt * (w.ups.has('wash') ? 0.5 : 0.3));
      if (!w.washing) w.say('washed');
    } else for (let i = 0; i < NODES.length; i++) w.dusty[i] = Math.min(1, w.dusty[i] + dt * 0.0022);
    for (const r of w.runs) {
      const a = r.P[r.i],
        b = r.P[r.i + 1],
        k = linkId(a, b),
        s = w.link[k];
      r.p += dt * (1.3 + 3.2 * s);
      if (r.p < 1) continue;
      r.p = 0;
      r.i++;
      const m = w.mem.find((q) => q.id === r.m),
        good = w.stage && (w.stage === 'deep') === (m?.kind === 'fact');
      w.link[k] = Math.min(1, s + (good ? 0.27 : 0.15) * (w.ups.has('duet') ? 1.25 : 1));
      w.dusty[b] = Math.min(1, w.dusty[b] + 0.11);
      if (mind.blocked(w, b)) w.say('clogged');
      if (r.i >= r.P.length - 1) {
        r.over = true;
        w.count.runs = (w.count.runs || 0) + 1;
        w.say('ran', { x: NODES[b].x, y: NODES[b].y, m: r.m });
      }
    }
    if (w.runs.some((r) => r.over)) w.runs = w.runs.filter((r) => !r.over);
  },
};
// A whole night: deep sleep and dreams take turns, and something always makes a noise.
const NOISES = ['snore', 'drip', 'snore', 'crack', 'snore', 'drip', 'crack', 'snore', 'crack', 'drip', 'snore', 'crack', 'snore'];
export const night = {
  begin(w) {
    mind.begin(w);
    w.stage = 'deep';
    w.awake = 0;
    w.ears = 0;
    w.noises = 0;
    w.noise = null;
    w.next1 = 16;
    w.acts.push(
      {
        id: 'wash',
        at: 'board',
        name: 'Wash the brain',
        say: 'Clears the dust, in deep sleep',
        rest: 16,
        no: (q) => (q.stage !== 'deep' ? 'deep' : null),
        go(q) {
          q.washing = q.ups.has('wash') ? 2.6 : 4;
          q.runs.length = 0;
          q.trace = null;
          q.say('wash1');
        },
      },
      { id: 'ears', at: 'board', name: 'Close the ears', say: 'No noise for 6 seconds', rest: 9, go: (q) => (q.ears = 6) },
    );
  },
  stageAt(t) {
    for (const [k, n] of SLEEP) {
      if (t < n) return [k, n - t];
      t -= n;
    }
    return ['dream', 0];
  },
  step(w, dt) {
    mind.step(w, dt);
    const [k] = night.stageAt(w.t);
    if (k !== w.stage) {
      w.stage = k;
      w.say(k === 'dream' ? 'dream1' : 'deep1');
    }
    w.ears = Math.max(0, w.ears - dt);
    w.awake = Math.max(0, w.awake - dt * 0.009);
    if (w.noise) {
      w.noise.t += dt;
      if (w.noise.t > 5) {
        const n = w.noise.k,
          shut = w.ears > 0;
        w.noise = null;
        if (n === 'crack') {
          // The one noise that she should hear.
          if (shut) {
            w.awake += 0.36;
            w.say('splash');
          } else {
            w.awake += 0.04;
            w.say('rolled');
          }
        } else if (!shut) {
          w.awake += (w.stage === 'deep' ? 0.24 : 0.36) * (w.ups.has('deaf') ? 0.7 : 1);
          w.say('stirred');
        } else w.say('hushed');
      }
    } else if ((w.next1 -= dt) <= 0) {
      w.noise = { k: NOISES[w.noises++ % NOISES.length], t: 0 };
      w.next1 = 9 + w.rnd() * 4;
      w.say(w.noise.k === 'crack' ? 'crack2' : w.noise.k);
    }
    w.count.woken = Math.max(w.count.woken || 0, w.awake);
    if (w.awake >= 1) w.end('lost', 'awake');
  },
  kept: (w) => w.mem.filter((m) => mind.best(w, m) >= KEPT).length,
};
export { linkId, nextTo, MEALS };
