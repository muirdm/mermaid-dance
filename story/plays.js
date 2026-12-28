// The stories as things that happen on the stage. There are no words in here: every language brings its own (see lang/).
// slot: what she chooses there. show: acts it out, knowing everything she has chosen so far.
import { noise, song } from './sound.js';

import { h } from '../js/ui.js';
const TALLNESS = { baby: 168, pig: 158, dino: 238, octopus: 196, elephant: 208, robot: 226, mermaid: 268, chicken: 150, poop: 130 };
const who = (T, n, x, o = {}) => T.put(n, { x, h: TALLNESS[n] || 230, stick: true, ...o });
// Which puppet goes with which choice, when they are not called the same.
const PIC = {
  runs: 'toilet',
  dinofart: 'fart',
  farts: 'fart',
  feet: 'foot',
  ice: 'icepants',
  buns: 'bun',
  goldloo: 'goldloo',
  gramhead: 'grandma',
  good: 'heart',
  funny: 'dentures',
  weird: 'octopus',
  gross: 'snot',
  happy: 'cake',
  stinky: 'fart',
  big: 'elephant',
  small: 'baby',
  yummy: 'flower',
  tall: 'rocket',
  ugly: 'booger',
  cry: 'tear',
  fly: 'plane',
  dance: 'note',
  sing: 'mic',
  flush: 'water',
  hot: 'fire',
  red: 'chili',
  bright: 'fireworks',
  itchy: 'booger',
  kiss: 'lips',
  nails: 'scissors',
  read: 'book',
  head: 'king',
  ate: 'noodles',
  school: 'school',
  wear: 'raincoat',
  bath: 'bath',
};
export const picOf = (id) => PIC[id] || id;

/* ---------- places ---------- */
async function flyTo(T, a, place) {
  noise('whoosh');
  a.stick?.remove();
  if (place === 'moon') {
    await a.to({ y: 420, x: 640, r: 340 }, 520, 'ease-in');
    T.back('space');
    const m = T.put('moon', { x: 620, y: -10, h: 230, z: 3 });
    a.set({ x: 200, y: 380, r: -90, sx: a.sx * 0.8, sy: a.sy * 0.8 });
    await a.to({ x: 620, y: m.h - 40, r: 0 }, 900, 'linear', 60);
    noise('plop');
    await a.hop(2, 90, 520);
    return;
  }
  const P = {
      toilet: ['toilet', 200, 74],
      school: ['school', 270, 150],
      gramhead: ['grandma', 230, 206],
      sea: ['sea', 110, 40],
      bed: ['bed', 170, 84],
      tree: ['tree', 300, 230],
      hill: ['hill', 220, 190],
    }[place],
    s = T.put(P[0], { x: 1150, h: P[1], z: ['sea', 'toilet', 'school'].includes(place) ? 7 : 4, stick: place === 'gramhead' });
  await s.to({ x: 800 }, 420, 'ease-out');
  if (a.h * a.sy > 170) a.to({ sx: a.sx * 0.72, sy: a.sy * 0.72 }, 600);
  await a.to({ x: place === 'bed' ? 830 : 800, y: P[2], r: 720 }, 950, 'linear', 170);
  a.set({ r: 0 });
  noise(place === 'sea' ? 'splash' : place === 'toilet' ? 'plop' : 'boing');
  if (place === 'sea' || place === 'toilet') T.puff(800, 90, 'water', 5, { dir: 90, far: 130, h: 40 });
  if (place === 'gramhead') s.shake(500);
  await T.all(
    a.shake(260, 5),
    s.to({ sy: 0.9 }, 120).then(() => s.to({ sy: 1 }, 160)),
  );
  await a.hop(1, 24, 260);
}

/* ---------- 1. the birthday cake ---------- */
const cakeLook = {
  big: { sx: 1.75, sy: 1.75 },
  small: { sx: 0.4, sy: 0.4 },
  stinky: {},
  yummy: {},
  tall: { sx: 0.95, sy: 2.1 },
  ugly: { sx: 1.1, sy: 0.85, r: -5 },
};
const theCake = (T, p, x = 620) => {
  const c = T.put('cake', { x, h: 170, ...(cakeLook[p.adj] || {}) });
  if (p.adj === 'ugly') c.tint('hue-rotate(70deg) saturate(.7) brightness(.85)');
  if (p.adj === 'stinky') c.tint('hue-rotate(35deg) saturate(1.1)');
  return c;
};
async function react(T, a, kind) {
  if (kind === 'fart') {
    await a.shake(500, 5);
    await T.fart(a, 1.7);
    await a.shake(400, 12);
    return;
  }
  if (kind === 'runs') {
    a.tint('hue-rotate(60deg) saturate(1.2)');
    noise('burp');
    await a.shake(800, 8);
    const t = T.put('toilet', { x: 1100, h: 190, z: 6 });
    await t.to({ x: 830 }, 300, 'ease-out');
    noise('whoosh');
    await a.to({ x: 800, y: 70, flip: -1 }, 420, 'ease-in', 40);
    noise('plop');
    for (let i = 0; i < 4; i++) {
      noise(i % 2 ? 'plop' : 'fart', 0.7);
      T.puff(810, 60, i % 2 ? 'poop' : 'fart', 2, { dir: i % 2 ? 0 : 160, h: 40, far: 110 });
      await a.to({ y: 92 }, 120);
      await a.to({ y: 70 }, 190);
    }
    a.tint('');
    return;
  }
  if (kind === 'cry') {
    noise('sad');
    const drops = async (d) => {
      for (let i = 0; i < 7; i++) {
        const t = T.put('tear', { x: a.x + d * 24, y: a.y + a.h * 0.6, h: 34, z: 9 });
        t.to({ x: a.x + d * (110 + (i % 3) * 30), y: 0 }, 520, 'linear', 70).then(() => t.gone());
        await T.wait(150);
      }
    };
    await T.all(a.shake(1300, 4), drops(1), drops(-1));
    return;
  }
  if (kind === 'fly') {
    noise('boing');
    await a.to({ sy: 0.8, sx: 1.15 }, 200);
    a.set({ sx: 1, sy: 1 });
    noise('whoosh');
    for (let i = 0; i < 5; i++) await a.to({ y: a.y + 70, x: a.x + (i % 2 ? 60 : -30), r: i % 2 ? 14 : -14 }, 230, 'linear');
    await a.to({ y: 620, r: 40 }, 420, 'ease-in');
    return;
  }
  if (kind === 'poop') {
    await a.shake(900, 11);
    T.poof(a.x, 90);
    const [x, hh] = [a.x, a.h];
    a.gone();
    const p = T.put('poop', { x, h: hh * 0.72, stick: true });
    await T.wait(500);
    await p.hop(2, 36);
    return;
  }
  await T.all(T.dance(a, 2), T.notes(a, 6));
  noise('pop');
}
const cakeScene = (T, p, at = 300) => {
  T.clear('party');
  return { a: who(T, p.who, at), c: p.adj ? theCake(T, p) : null };
};
const cake = {
  bg: 'party',
  events: [
    {
      slot: 'who',
      async show(T, p) {
        T.clear('party');
        const a = who(T, p.who, -140);
        await a.walk(480, 1100);
        noise('pop');
        T.puff(480, 200, 'bubbles', 5, { dir: 90, far: 180 });
        await a.hop(3, 60);
      },
    },
    {
      slot: 'adj',
      async show(T, p) {
        const { a } = cakeScene(T, p, 250);
        T.cast.forEach((x) => x !== a && x.gone());
        const c = theCake(T, p);
        c.set({ y: 420, o: 1 });
        noise('fall');
        await c.to({ y: 0 }, 480, 'cubic-bezier(.5,0,.9,.6)');
        noise(p.adj === 'small' ? 'pop' : 'boom');
        a.hop(p.adj === 'big' ? 2 : 1, 80);
        await c.to({ sy: c.sy * 0.8, sx: c.sx * 1.15 }, 100);
        await c.to({ sy: c.sy / 0.8, sx: c.sx / 1.15 }, 180);
        if (p.adj === 'stinky') {
          noise('fart', 0.6);
          await T.puff(620, 130, 'fart', 5, { dir: 90, far: 160 });
          await a.to({ x: 180, r: -10 }, 300);
        }
        if (p.adj === 'yummy') await T.hearts(620, 150);
        if (p.adj === 'ugly') {
          noise('sad');
          await a.shake(500, 5);
        }
        if (p.adj === 'tall') await c.shake(700, 7);
        if (p.adj === 'small') {
          await a.to({ x: 500, r: 12 }, 500);
          await T.wait(300);
        }
      },
    },
    {
      slot: 'in',
      async show(T, p) {
        const { a, c } = cakeScene(T, p, 250);
        await c.shake(700, 6);
        noise('boing');
        const t = T.put(p.in, { x: c.x, y: 20, h: 110, z: 4 });
        await T.all(
          c.to({ sy: c.sy * 0.85 }, 160).then(() => c.to({ sy: c.sy / 0.85 }, 160)),
          t.to({ y: Math.min(c.top - 26, 330), r: 360 }, 480, 'linear', 40),
        );
        t.set({ r: 0, z: 9 });
        t.el.style.zIndex = 9;
        if (p.in === 'fish') noise('splash');
        else if (p.in === 'dentures') noise('munch');
        else noise('plop');
        a.hop(1, 90);
        await t.hop(3, 26, 220);
        if (['sock', 'poop', 'booger'].includes(p.in)) await T.puff(t.x, t.y + 60, 'fart', 3, { dir: 90 });
      },
    },
    {
      slot: 'react',
      async show(T, p) {
        const { a } = cakeScene(T, p, 330);
        if (p.in) T.put(p.in, { x: 620, y: Math.min(170 * ((cakeLook[p.adj] || {}).sy || 1) - 20, 330), h: 80, z: 6 });
        await T.eat(a, 'cake', 2, 80);
        await T.wait(350);
        await react(T, a, p.react);
      },
    },
    {
      slot: 'place',
      async show(T, p) {
        const { a, c } = cakeScene(T, p, 170);
        a.gone();
        c.set({ x: 330 });
        const b = who(T, p.who, 120);
        c.tint('hue-rotate(-20deg) saturate(2.2)');
        noise('burp');
        await c.shake(900, 13);
        b.to({ x: 90, r: -8 }, 300);
        await flyTo(T, c, p.place);
      },
    },
    {
      slot: 'best',
      async show(T, p) {
        const { a, c } = cakeScene(T, p, 500);
        c?.gone();
        const o = ['pig', 'octopus', 'grandma', 'robot'].filter((n) => n !== p.who).slice(0, 3),
          all = [a, who(T, o[0], 170), who(T, o[1], 330, { z: 4 }), who(T, o[2], 800, { flip: -1 })];
        const k = p.best;
        await T.all(...all.map((x, i) => T.wait(i * 90).then(() => x.hop(2, 50))));
        if (k === 'good') {
          noise('boom');
          await T.all(
            ...[200, 500, 800].map((x, i) =>
              T.wait(i * 260).then(() => {
                noise('pop');
                const f = T.put('fireworks', { x, y: 270, h: 160, z: 8, sx: 0.2, sy: 0.2 });
                return f.to({ sx: 1.3, sy: 1.3, o: 0 }, 800, 'ease-out').then(() => f.gone());
              }),
            ),
          );
        } else if (k === 'stinky') {
          for (const x of all) await T.fart(x, 1);
        } else if (k === 'funny') {
          noise('munch');
          await T.all(...all.map((x) => x.shake(1300, 5)));
          await T.all(...all.map((x, i) => x.to({ r: i % 2 ? 84 : -84, y: -6 }, 420)));
        } else if (k === 'weird') {
          noise('whoosh');
          await T.all(...all.map((x, i) => x.to({ r: 180, y: 30 + i * 20 }, 700)));
          await T.all(...all.map((x) => x.shake(600, 6)));
        } else if (k === 'gross') {
          all.forEach((x) => x.tint('hue-rotate(70deg) saturate(1.6)'));
          noise('burp');
          await T.all(...all.map((x) => x.shake(1100, 7)));
          await T.rain('snot', 9);
        } else await T.all(...all.map((x) => T.hearts(x.x, x.h * 0.8, 3)), ...all.map((x) => x.hop(3, 60)));
      },
    },
  ],
};

/* ---------- 2. something in the toilet ---------- */
const looSize = { octopus: 180, dino: 230, robot: 210, elephant: 220, princess: 210, poop: 130 };
const loo = (T, x = 650) => T.put('toilet', { x, h: 200, z: 6 }),
  risen = (T, p, x = 670, y = 92) => T.put(p.what, { x, y, h: looSize[p.what], z: 4, flip: -1 });
const looScene = (T, p, at = 250) => {
  T.clear('night');
  return { a: who(T, p.who, at), t: loo(T), m: p.what ? risen(T, p) : null };
};
const toilet = {
  bg: 'night',
  events: [
    {
      slot: 'who',
      async show(T, p) {
        T.clear('night');
        loo(T);
        const a = who(T, p.who, -120);
        for (let i = 0; i < 4; i++) {
          await a.to({ x: a.x + 100, r: 7 }, 190, 'linear', 14);
          noise('step');
          await a.to({ x: a.x + 10, r: -7 }, 170, 'linear', 10);
        }
        await a.to({ r: 0 }, 100);
        await a.shake(900, 7);
        noise('toot');
        await T.wait(300);
      },
    },
    {
      slot: 'what',
      async show(T, p) {
        T.clear('night');
        const a = who(T, p.who, 270),
          t = loo(T);
        await t.shake(900, 8);
        const m = T.put(p.what, { x: 670, y: -150, h: looSize[p.what], z: 4, flip: -1 });
        noise('splash');
        T.puff(670, 120, 'water', 6, { dir: 90, far: 180, h: 44 });
        a.to({ x: 190, r: -12 }, 260, 'ease-out', 60);
        await m.to({ y: 92 }, 520, 'cubic-bezier(.2,1.5,.4,1)');
        if (p.what === 'poop') noise('plop');
        await m.shake(700, 6);
      },
    },
    {
      slot: 'eat',
      async show(T, p) {
        const { a, m } = looScene(T, p, 220);
        await m.to({ sx: 1.15, sy: 1.15 }, 260);
        noise('burp');
        T.bubble(m, p.eat, -1);
        await m.shake(1000, 6);
        if (p.eat === 'butt') {
          noise('boing');
          await a.to({ y: 70, flip: -1 }, 200);
          await a.to({ y: 0, flip: 1 }, 200);
        }
        await a.shake(700, 5);
      },
    },
    {
      slot: 'act',
      async show(T, p) {
        const { a, t, m } = looScene(T, p, 300);
        await a.shake(700, 9);
        const k = p.act;
        if (k === 'fart') {
          await a.to({ flip: -1 }, 60);
          await T.fart(a, 2);
          T.puff(520, 120, 'fart', 5, { dir: 0, far: 220, h: 90 });
          m.tint('hue-rotate(70deg)');
          await m.to({ r: 24, x: 720 }, 400);
          await m.shake(700, 8);
        } else if (k === 'sing') {
          song();
          await T.all(T.notes(a, 8), a.shake(1300, 4), m.shake(1300, 9));
        } else if (k === 'poop') {
          noise('whoosh');
          await a.to({ x: 660, y: 110 }, 420, 'linear', 120);
          noise('boing');
          m.to({ sy: 0.35, y: 60 }, 200);
          for (let i = 0; i < 3; i++) {
            await a.shake(260, 5);
            noise('fart', 0.7);
            noise('plop');
            T.puff(700, 40, 'poop', 1, { dir: 0, h: 46, far: 100 });
            await T.wait(220);
          }
        } else if (k === 'tea') {
          const c = T.put('tea', { x: 390, y: 60, h: 74, z: 9 });
          await c.to({ x: 560, y: 150 }, 700);
          noise('slurp');
          await m.to({ r: -14 }, 200);
          await c.to({ sx: 0.3, sy: 0.3, o: 0 }, 400);
          await m.to({ r: 0 }, 200);
          noise('burp');
          await T.hearts(640, 260, 4);
        } else if (k === 'flush') {
          noise('flush');
          await T.all(m.to({ r: 1080, sx: 0.12, sy: 0.12, y: 70 }, 1500, 'ease-in'), t.shake(1500, 5));
          m.gone();
          noise('plop');
          await a.hop(2, 60);
        } else {
          const f = T.put('tofu', { x: 340, y: 130, h: 80, z: 9 });
          noise('whoosh');
          await f.to({ x: 640, y: 210, r: 500 }, 460, 'linear', 110);
          noise('plop');
          f.to({ y: 0, r: 520 }, 400);
          m.tint('hue-rotate(60deg)');
          T.puff(640, 220, 'fart', 5, { dir: 90 });
          await m.shake(900, 9);
        }
      },
    },
    {
      slot: 'turn',
      async show(T, p) {
        const { a, t, m } = looScene(T, p, 210);
        await T.all(t.shake(900, 13), m.shake(900, 13));
        await T.poof(650, 120);
        t.gone();
        m.set({ x: 400, y: 0 });
        const n = T.put(p.turn, { x: 680, h: { volcano: 250, plane: 150, cake: 230, car: 150, rocket: 280, dragon: 220 }[p.turn], z: 6 });
        await T.wait(500);
        a.hop(1, 90);
        if (p.turn === 'volcano') {
          noise('boom');
          await T.puff(680, 230, 'lava', 5, { dir: 90, far: 190 });
        } else if (['plane', 'rocket'].includes(p.turn)) {
          noise('whoosh');
          await n.to({ y: 420, x: p.turn === 'plane' ? 1100 : 680, r: p.turn === 'plane' ? -14 : 0 }, 900, 'ease-in');
        } else if (p.turn === 'car') {
          noise('toot');
          await n.to({ x: 1150 }, 700, 'ease-in');
        } else if (p.turn === 'dragon') {
          noise('burp');
          await T.puff(760, 170, 'fire', 4, { dir: 0, far: 200 });
          await n.shake(500, 8);
        } else await T.eat(m, 'cake', 2);
      },
    },
    {
      slot: 'place',
      async show(T, p) {
        T.clear(p.place === 'moon' ? 'space' : p.place === 'sea' ? 'beach' : 'street');
        const S = {
            moon: ['moon', 420, 560, 260],
            school: ['school', 300, 260, 0],
            sea: ['sea', 150, 560, 20],
            tree: ['tree', 330, 560, 230],
            train: ['train', 220, 540, 168],
            car: ['car', 200, 540, 130],
          }[p.place],
          s = T.put(S[0], { x: p.place === 'school' ? 300 : 560, h: S[1], z: p.place === 'sea' ? 8 : 3, y: p.place === 'moon' ? -170 : 0 }),
          y = p.place === 'school' ? 0 : p.place === 'moon' ? 238 : S[3],
          small = p.place === 'school' ? 0.9 : 0.72,
          t = T.put('toilet', { x: p.place === 'school' ? 700 : 560, y, h: 190 * small, z: 6 }),
          a = who(T, p.who, t.x + 10, { y: y + 66 * small, z: 5, sx: small, sy: small, stick: false }),
          all = [s, t, a];
        for (let i = 0; i < 4; i++) {
          noise(i % 2 ? 'plop' : 'fart', 0.8);
          T.puff(t.x + 60, y + 60, 'fart', 2, { dir: 20, h: 46 });
          if (['train', 'car'].includes(p.place)) await T.all(...all.map((x) => x.to({ x: x.x + (i % 2 ? -70 : 70) }, 480, 'linear', 8)));
          else if (p.place === 'sea')
            await T.all(t.to({ y: y + 18, r: 5 }, 260), a.to({ y: a.y + 18, r: 5 }, 260)).then(() =>
              T.all(t.to({ y, r: -5 }, 260), a.to({ y: a.y - 18, r: -5 }, 260)),
            );
          else {
            await a.to({ y: a.y + 16 }, 150);
            await a.to({ y: a.y - 16 }, 260);
            await T.wait(150);
          }
        }
      },
    },
  ],
};

/* ---------- 3. lava butt ---------- */
// Everybody turns around, and there it is.
const looks = {
  hot: 'sepia(.4) saturate(3.4) hue-rotate(-24deg)',
  red: 'sepia(.3) saturate(3) hue-rotate(-30deg)',
  bright: 'brightness(1.28) saturate(1.7)',
  stinky: 'sepia(.6) hue-rotate(50deg) saturate(1.7)',
  itchy: 'sepia(.2) saturate(1.5)',
  big: '',
};
const rear = (T, a, p, k = 1) => {
  const b = T.put('butt', { x: a.x, y: 26, h: 112 * k * (p.adj === 'big' ? 1.9 : 1), z: 7 });
  b.tint(looks[p.adj]);
  if (p.adj === 'bright') b.el.classList.add('st-glow');
  return b;
};
const lavaScene = (T, p, at = 420) => {
  T.clear('street');
  const a = who(T, p.who, at);
  return { a, b: rear(T, a, p) };
};
const FEED = { chili: 'chili', bun: 'bun', melon: 'melon', tofu: 'tofu', noodles: 'noodles', booger: 'booger' };
const lava = {
  bg: 'street',
  events: [
    {
      slot: 'food',
      also: 'who',
      async show(T, p) {
        T.clear('street');
        const a = who(T, p.who, 260),
          heap = [];
        for (let i = 0; i < 15; i++) {
          const r = i < 6 ? 0 : i < 11 ? 1 : i < 14 ? 2 : 3,
            c = [6, 5, 3, 1][r],
            j = i - [0, 6, 11, 14][r];
          heap.push(T.put(FEED[p.food], { x: 640 + (j - (c - 1) / 2) * 62, y: r * 50, h: 66, z: 6 - r }));
        }
        await a.hop(1, 50);
        for (let i = heap.length - 1; i >= 0; i--) {
          const f = heap[i],
            [mx, my] = a.mouth;
          const go = f.to({ x: mx, y: my, sx: 0.3, sy: 0.3, r: 200 }, 300, 'linear', 60).then(() => {
            f.gone();
            if (i % 2) noise('munch');
          });
          a.set({ sx: 1 + (15 - i) * 0.02 });
          await T.wait(95);
          if (!i) await go;
        }
        noise('burp');
        await a.shake(500, 6);
      },
    },
    {
      slot: 'adj',
      async show(T, p) {
        T.clear('street');
        const a = who(T, p.who, 480);
        await a.shake(500, 6);
        noise('whoosh');
        await a.to({ sx: 0.1 }, 160);
        a.set({ sx: 1 });
        const b = rear(T, a, p);
        const k = b.sx;
        b.set({ sx: 0.3, sy: 0.3 });
        noise('boing');
        await b.to({ sx: k * 1.15, sy: k * 1.15 }, 420, 'cubic-bezier(.3,1.6,.5,1)');
        await b.to({ sx: k, sy: k }, 160);
        if (p.adj === 'hot') {
          noise('whoosh');
          await T.puff(480, 90, 'fire', 6, { dir: 90, far: 170, h: 70 });
        } else if (p.adj === 'stinky') {
          noise('fart', 1.4);
          await T.puff(480, 80, 'fart', 6, { dir: 90, far: 220, h: 90 });
        } else if (p.adj === 'itchy') {
          for (let i = 0; i < 3; i++) {
            noise('munch');
            await b.shake(420, 13);
          }
        } else if (p.adj === 'bright') {
          noise('pop');
          for (let i = 0; i < 3; i++) {
            await b.to({ sx: 1.12, sy: 1.12 }, 200);
            await b.to({ sx: 1, sy: 1 }, 260);
          }
        } else {
          noise('boom');
          await b.shake(900, 7);
        }
      },
    },
    {
      slot: 'out',
      async show(T, p) {
        const { a, b } = lavaScene(T, p, 330);
        await T.all(b.shake(900, 11), a.shake(900, 4));
        noise('fart', 1.9);
        a.to({ x: 260, r: -8 }, 200);
        b.to({ x: 260 }, 200);
        const n = { buns: 9, bubbles: 5, lava: 5 }[p.out] || 1;
        await T.all(
          ...Array.from({ length: n }, async (_, i) => {
            await T.wait(i * 120);
            const o = T.put(picOf(p.out), {
              x: 330,
              y: 70,
              h: { rainbow: 170, plane: 120, chicken: 130, lava: 110, bubbles: 120 }[p.out] || 66,
              z: 8,
              sx: 0.2,
              sy: 0.2,
            });
            if (p.out === 'rainbow') {
              await o.to({ x: 640, y: 170, sx: 1.8, sy: 1.8 }, 900, 'ease-out');
              await T.wait(600);
              return;
            }
            await o.to(
              { x: 640 + ((i * 53) % 260), y: n > 1 ? 20 : 180, sx: 1, sy: 1, r: p.out === 'plane' ? 0 : 360 },
              800,
              'linear',
              170,
            );
            noise(p.out === 'chicken' ? 'toot' : 'plop');
            if (p.out === 'plane') {
              noise('whoosh');
              await o.to({ x: 1150, y: 340, r: -12 }, 700, 'ease-in');
            } else {
              o.set({ r: 0 });
              await o.hop(1, 30, 220);
            }
          }),
        );
      },
    },
    {
      slot: 'place',
      async show(T, p) {
        const { a, b } = lavaScene(T, p, 200),
          v = who(T, 'pirate', 460);
        await v.hop(1, 30);
        await b.shake(500, 9);
        noise('fart', 2.2);
        noise('boom');
        T.puff(280, 90, 'fart', 7, { dir: 0, far: 330, h: 120 });
        a.shake(500, 6);
        await flyTo(T, v, p.place);
      },
    },
    {
      slot: 'wear',
      async show(T, p) {
        const { a, b } = lavaScene(T, p, 420),
          d = who(T, 'doctor', 1120, { flip: -1 });
        await d.walk(760, 800);
        T.bubble(d, picOf(p.wear), -1);
        await d.shake(700, 5);
        const k = p.adj === 'big' ? 1.8 : 1,
          g = T.put(picOf(p.wear), {
            x: 700,
            y: 120,
            h: { diaper: 112, undies: 112, skirt: 130, ice: 140, raincoat: 190, robe: 200 }[p.wear] * k,
            z: 9,
          });
        await g.to({ x: a.x, y: p.wear === 'raincoat' || p.wear === 'robe' ? 22 : 18 }, 560, 'linear', 130);
        noise('boing');
        b.to({ sx: 0.9, sy: 0.9 }, 120);
        if (p.wear === 'undies') {
          for (let i = 1; i < 3; i++) {
            const u = T.put('undies', { x: 700, y: 120, h: 112 * k, z: 9 + i });
            await u.to({ x: a.x, y: 18 + i * 34 }, 380, 'linear', 110);
            noise('boing');
          }
        }
        if (p.wear === 'ice') {
          noise('pop');
          a.tint('hue-rotate(150deg) saturate(.6) brightness(1.1)');
          await T.all(a.shake(1000, 5), g.shake(1000, 5));
        } else await a.hop(1, 24);
        await T.wait(500);
      },
    },
    {
      slot: 'use',
      async show(T, p) {
        const { a, b } = lavaScene(T, p, 480),
          k = p.use,
          top = 26 + b.h,
          l = who(T, p.who === 'grandma' ? 'pig' : 'grandma', 150),
          r = who(T, 'octopus', 850, { flip: -1 });
        if (k === 'bread') {
          for (let i = 0; i < 3; i++) {
            const x = T.put('bread', { x: 300, y: 60, h: 78, z: 9 });
            await x.to({ x: 480 + (i - 1) * 50, y: top }, 320, 'linear', 120);
            noise('whoosh');
            x.tint('sepia(1) saturate(2) brightness(.7)');
            await T.wait(260);
            noise('pop');
            x.to({ x: i % 2 ? 820 : 190, y: 190, r: 360 }, 460, 'linear', 120).then(() => {
              noise('munch');
              x.gone();
            });
          }
          await T.wait(500);
        } else if (k === 'noodles') {
          const x = T.put('noodles', { x: 480, y: 420, h: 130, z: 9 });
          await x.to({ y: top - 6 }, 460, 'ease-in');
          noise('plop');
          T.puff(480, top + 100, 'bubbles', 6, { dir: 90, far: 150, h: 40 });
          await x.shake(1200, 3);
          noise('slurp');
          await T.all(l.shake(500, 5), r.shake(500, 5));
        } else if (k === 'fireworks' || k === 'rocket') {
          await b.shake(500, 9);
          for (let i = 0; i < (k === 'rocket' ? 1 : 4); i++) {
            noise('fart', 1.2);
            const x = T.put(k, { x: 480, y: 60, h: k === 'rocket' ? 200 : 60, z: 8, sx: 0.4, sy: 0.4 });
            if (k === 'rocket') {
              await x.to({ y: 130, sx: 1, sy: 1 }, 400);
              noise('whoosh');
              T.puff(480, 100, 'fire', 5, { dir: 270, far: 90 });
              await x.to({ y: 620 }, 800, 'ease-in');
            } else {
              await x.to({ x: 260 + i * 160, y: 250 }, 420, 'ease-out');
              noise('boom');
              x.to({ sx: 3.4, sy: 3.4, o: 0 }, 700, 'ease-out').then(() => x.gone());
            }
          }
          await T.all(l.hop(2, 50), r.hop(2, 50));
        } else if (k === 'bath') {
          const x = T.put('bath', { x: 480, y: 420, h: 150, z: 9 });
          await x.to({ y: top - 14 }, 460, 'ease-in');
          noise('splash');
          await l.to({ x: 450, y: top + 40, sx: 0.7, sy: 0.7 }, 520, 'linear', 120);
          noise('plop');
          T.puff(480, top + 120, 'bubbles', 6, { dir: 90, far: 150, h: 60 });
          song();
          await l.shake(900, 4);
        } else {
          b.el.classList.add('st-glow');
          T.board.append(h('i', { class: 'st-dark' }));
          noise('pop');
          for (const [q, d] of [
            [l, 1],
            [r, -1],
          ]) {
            const x = T.put('book', { x: q.x + d * 70, y: 70, h: 80, z: 9 });
            x.hop(1, 20);
          }
          await T.all(l.to({ x: 260 }, 700), r.to({ x: 740 }, 700));
          await b.shake(600, 3);
        }
      },
    },
  ],
};

/* ---------- 4. the pirate's treasure ---------- */
const mount = { toilet: [170, 74], poop: [140, 92], plane: [130, 66], cake: [170, 142], chicken: [150, 96], rocket: [190, 110] };
const ride = (T, p, x) => {
  const [H, up] = mount[p.ride],
    r = T.put(p.ride, { x, h: H, z: 6 }),
    a = who(T, p.who, x - 4, { y: up, z: 5, sx: 0.8, sy: 0.8, stick: false });
  return {
    r,
    a,
    both: (o, ms, e, v) =>
      T.all(
        r.to({ ...o, x: o.x ?? r.x, y: o.y ?? r.y }, ms, e, v),
        a.to({ x: o.x !== undefined ? o.x - 4 : a.x, y: (o.y ?? r.y) + up }, ms, e, v),
      ),
  };
};
const pirate = (T, x = 760) => who(T, 'pirate', x, { flip: -1 });
const treasure = (T, p, x, y, H = 120) => T.put(picOf(p.loot), { x, y, h: p.loot === 'dino' ? H * 1.5 : H, z: 8 });
const hunt = {
  bg: 'beach',
  events: [
    {
      slot: 'ride',
      also: 'who',
      async show(T, p) {
        T.clear('beach');
        const g = ride(T, p, -140);
        noise(p.ride === 'poop' ? 'fart' : p.ride === 'chicken' ? 'toot' : 'whoosh');
        for (let i = 0; i < 6; i++) {
          await g.both({ x: g.r.x + 160 }, 330, 'linear', p.ride === 'plane' || p.ride === 'rocket' ? 46 : 22);
          noise('step');
          if (p.ride === 'poop') T.puff(g.r.x - 60, 30, 'fart', 1, { dir: 180 });
          if (p.ride === 'rocket') T.puff(g.r.x, 10, 'fire', 1, { dir: 250, h: 50 });
          if (p.ride === 'toilet') noise('plop');
        }
      },
    },
    {
      slot: 'rain',
      async show(T, p) {
        T.clear('beach');
        const g = ride(T, p, 480);
        await T.all(
          T.rain(p.rain, 20),
          T.wait(500).then(() => {
            g.a.tint(['snot', 'pee'].includes(p.rain) ? 'sepia(.5) hue-rotate(20deg)' : '');
            return T.all(g.a.shake(1700, 6), g.r.shake(1700, 4));
          }),
        );
        if (p.rain === 'noodles' || p.rain === 'fish') noise('slurp');
      },
    },
    {
      slot: 'smell',
      async show(T, p) {
        T.clear('beach');
        const g = ride(T, p, 250),
          v = pirate(T, 1120);
        await v.walk(720, 1000);
        const s = T.bubble(v, picOf(p.smell), -1);
        s.classList.add('st-smell');
        if (p.smell === 'flower') {
          await T.hearts(700, 200, 5);
          await g.a.hop(2, 30);
        } else {
          for (let i = 0; i < 2; i++) {
            noise(p.smell === 'dinofart' ? 'fart' : 'toot');
            T.puff(640, 150, 'fart', 4, { dir: 180, far: 280, h: 80 });
            await T.wait(500);
          }
          g.a.tint('hue-rotate(70deg) saturate(1.4)');
          await g.a.to({ r: -24 }, 300);
          await g.a.shake(600, 5);
        }
      },
    },
    {
      slot: 'task',
      async show(T, p) {
        T.clear('beach');
        const a = who(T, p.who, 280),
          v = pirate(T, 720),
          k = p.task;
        T.bubble(v, picOf(k), -1);
        await v.shake(800, 5);
        await a.shake(400, 4);
        if (k === 'booger') {
          await T.eat(a, 'booger', 2);
          a.tint('hue-rotate(70deg)');
          noise('burp');
          await a.shake(500, 6);
        } else if (k === 'kiss') {
          const b = T.put('butt', { x: 700, y: 26, h: 112, z: 7 });
          await a.walk(560, 500);
          const l = T.put('lips', { x: 610, y: 70, h: 54, z: 9 });
          await l.to({ x: 660 }, 200);
          noise('pop');
          T.hearts(660, 100, 3);
          await T.wait(400);
          noise('fart', 1.4);
          T.puff(650, 80, 'fart', 5, { dir: 180, far: 220, h: 80 });
          await a.to({ x: 300, r: -30 }, 260);
          await b.shake(300, 5);
        } else if (k === 'undies') {
          const u = T.put('undies', { x: 500, y: 40, h: 120, z: 8 });
          u.tint('sepia(1) saturate(1.6) brightness(.75)');
          for (let i = 0; i < 3; i++) {
            noise('splash');
            T.puff(500, 90, 'bubbles', 3, { dir: 90, h: 50, far: 110 });
            await u.shake(420, 13);
          }
          u.tint('');
          noise('pop');
          await u.hop(1, 40);
        } else if (k === 'sing') {
          song();
          await T.all(T.notes(a, 8), v.shake(1300, 4));
          await T.hearts(720, 200, 3);
        } else if (k === 'nails') {
          const f = T.put('foot', { x: 560, y: 20, h: 150, z: 7 }),
            s = T.put('scissors', { x: 420, y: 60, h: 90, z: 9 });
          for (let i = 0; i < 3; i++) {
            await s.to({ x: 510, r: 14 }, 150);
            noise('munch');
            const c = T.put('tofu', { x: 530, y: 60, h: 14, z: 9 });
            c.to({ x: 380 - i * 40, y: 0, r: 400 }, 420, 'linear', 120).then(() => c.gone());
            await s.to({ x: 450, r: -8 }, 170);
          }
          await f.shake(400, 6);
        } else {
          song();
          await T.all(T.dance(a, 2), T.dance(v, 2), T.notes(a, 5));
        }
      },
    },
    {
      slot: 'loot',
      async show(T, p) {
        T.clear('beach');
        const a = who(T, p.who, 230),
          c = T.put('chest', { x: 620, h: 160, z: 6 });
        await c.shake(800, 9);
        noise('boing');
        T.board.append(h('i', { class: 'st-shine' }));
        if (p.loot === 'farts') {
          for (let i = 0; i < 6; i++) {
            noise('fart', 0.6 + (i % 3) * 0.3);
            T.puff(620, 120, 'fart', 4, { dir: 90 + ((i * 47) % 90) - 45, far: 260, h: 90 });
            await T.wait(230);
          }
          await a.to({ x: 130, r: -20 }, 300);
          await T.wait(600);
          return;
        }
        const l = treasure(T, p, 620, 40);
        l.set({ sx: 0.3, sy: 0.3 });
        await l.to({ y: 190, sx: 1.2, sy: 1.2 }, 700, 'cubic-bezier(.3,1.5,.5,1)');
        noise(p.loot === 'dino' ? 'burp' : 'pop');
        a.hop(3, 60);
        await T.all(l.shake(700, 5), T.hearts(620, 260, 4));
      },
    },
    {
      slot: 'keep',
      async show(T, p) {
        T.clear('beach');
        const a = who(T, p.who, 420),
          k = p.keep,
          l = treasure(T, p, 600, 10, 110);
        await a.hop(2, 60);
        if (k === 'head') {
          await l.to({ x: 420, y: a.top - 16 }, 520, 'linear', 120);
          noise(p.loot === 'farts' ? 'fart' : 'boing');
          await T.all(a.walk(700, 1300), l.to({ x: 700 }, 1300, 'linear'));
        } else if (k === 'ate') {
          const [x, y] = a.mouth;
          await l.to({ x, y, sx: 0.2, sy: 0.2 }, 480, 'linear', 90);
          l.gone();
          noise('munch');
          await a.to({ sx: 1.35 }, 300);
          await T.wait(300);
          noise('burp');
          await T.puff(x + 40, y, 'fart', 2, { dir: 0 });
        } else if (k === 'mom') {
          const m = who(T, 'mom', 1120, { flip: -1 });
          await m.walk(800, 700);
          await l.to({ x: 730, y: 90 }, 480, 'linear', 90);
          T.hearts(780, 200, 5);
          await m.hop(2, 40);
        } else if (k === 'school') {
          const s = T.put('school', { x: 830, h: 260, z: 3 });
          await s.shake(200, 2);
          await T.all(a.walk(700, 1200), l.to({ x: 770 }, 1200, 'linear', 30));
          noise(p.loot === 'farts' ? 'fart' : 'toot');
          await T.all(s.shake(900, 6), a.hop(2, 40));
        } else if (k === 'bed') {
          const b = T.put('bed', { x: 730, h: 170, z: 4 });
          await l.to({ x: 740, y: 74 }, 520, 'linear', 110);
          noise('boing');
          a.stick?.remove();
          await a.to({ x: 690, y: 78, r: -84, sx: 0.8, sy: 0.8 }, 620, 'linear', 60);
          for (let i = 0; i < 2; i++) {
            noise('burp');
            await a.to({ sy: 0.86 }, 420);
            await a.to({ sy: 0.8 }, 420);
          }
          await b.shake(200, 2);
        } else {
          await l.to({ x: 424, y: a.h * 0.16, sx: 1.25, sy: 1.25 }, 520, 'linear', 110);
          noise('boing');
          await T.all(a.hop(3, 40), l.hop(3, 40));
        }
      },
    },
  ],
};
export const PLAYS = { cake, loo: toilet, lava, hunt };
// Every choice she makes, in order. Now and then one sentence has two holes in it.
export const STEPS = Object.fromEntries(
  Object.entries(PLAYS).map(([k, p]) => [
    k,
    p.events.flatMap((e, i) => [...(e.also ? [{ slot: e.also, line: e.slot, i }] : []), { slot: e.slot, line: e.slot, i }]),
  ]),
);
export const ORDER = ['cake', 'loo', 'lava', 'hunt'];

/* ---------- the audience, and what they want ---------- */
const has =
    (...l) =>
    (v) =>
      l.includes(v),
  not =
    (...l) =>
    (v) =>
      !l.includes(v);
const ANIMALS = ['pig', 'dino', 'octopus', 'elephant'];
// from: who asks. Then one test for each thing they ask for, in the same order as the lines in the language file. need: which choices it looks at.
export const ASKS = {
  cake: [
    {
      from: 'pudding',
      want: [
        { need: ['who'], ok: (p) => p.who === 'pig' },
        { need: ['adj'], ok: (p) => p.adj === 'stinky' },
      ],
    },
    {
      from: 'gill',
      want: [
        { need: ['who'], ok: (p) => has(...ANIMALS)(p.who) },
        { need: ['in'], ok: (p) => has('sock', 'undies')(p.in) },
        { need: ['place'], ok: (p) => has('sea', 'toilet')(p.place) },
      ],
    },
    {
      from: 'queen',
      boss: true,
      want: [
        { need: ['who', 'react'], ok: (p) => p.who === 'grandma' && p.react === 'dance' },
        { need: ['in', 'react'], ok: (p) => p.in !== 'poop' && p.react !== 'poop' },
        { need: ['place'], ok: (p) => p.place !== 'gramhead' },
        { need: ['best'], ok: (p) => p.best === 'funny' },
      ],
    },
  ],
  loo: [
    {
      from: 'norman',
      want: [
        { need: ['who'], ok: (p) => p.who === 'baby' },
        { need: ['what'], ok: (p) => p.what === 'octopus' },
      ],
    },
    {
      from: 'evie',
      want: [
        { need: ['what'], ok: (p) => has('dino', 'elephant')(p.what) },
        { need: ['eat'], ok: (p) => p.eat === 'cake' },
        { need: ['act'], ok: (p) => p.act !== 'fart' },
      ],
    },
    {
      from: 'snip',
      boss: true,
      want: [
        { need: ['who'], ok: (p) => p.who !== 'king' },
        { need: ['what'], ok: (p) => p.what === 'princess' },
        { need: ['eat'], ok: (p) => p.eat === 'paper' },
        { need: ['turn'], ok: (p) => has('plane', 'rocket', 'dragon')(p.turn) },
        { need: ['place'], ok: (p) => p.place === 'school' },
      ],
    },
  ],
  lava: [
    {
      from: 'grace',
      want: [
        { need: ['who'], ok: (p) => p.who === 'teacher' },
        { need: ['food'], ok: (p) => p.food === 'melon' },
        { need: ['place'], ok: (p) => p.place === 'moon' },
      ],
    },
    {
      from: 'otto',
      want: [
        { need: ['out'], ok: (p) => has('buns', 'chicken')(p.out) },
        { need: ['place'], ok: (p) => has('sea', 'toilet')(p.place) },
        { need: ['wear'], ok: (p) => not('undies', 'ice')(p.wear) },
      ],
    },
    {
      from: 'agatha',
      boss: true,
      want: [
        { need: ['who'], ok: (p) => p.who === 'robot' },
        { need: ['adj'], ok: (p) => p.adj === 'bright' },
        { need: ['out'], ok: (p) => p.out === 'rainbow' },
        { need: ['wear'], ok: (p) => p.wear === 'ice' },
        { need: ['use'], ok: (p) => p.use === 'bread' },
      ],
    },
  ],
  hunt: [
    {
      from: 'bertha',
      want: [
        { need: ['who'], ok: (p) => p.who === 'elephant' },
        { need: ['rain'], ok: (p) => has('noodles', 'fish')(p.rain) },
      ],
    },
    {
      from: 'haggle',
      want: [
        { need: ['smell'], ok: (p) => p.smell === 'flower' },
        { need: ['task'], ok: (p) => has('sing', 'dance')(p.task) },
        { need: ['loot'], ok: (p) => p.loot === 'goldloo' },
      ],
    },
    {
      from: 'queen',
      boss: true,
      want: [
        { need: ['who'], ok: (p) => has('baby', 'grandma')(p.who) },
        { need: ['ride'], ok: (p) => has('plane', 'rocket')(p.ride) },
        { need: ['loot'], ok: (p) => p.loot === 'farts' },
        { need: ['keep'], ok: (p) => p.keep === 'mom' },
      ],
    },
  ],
};
