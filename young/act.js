// What every page looks like on the stage: who walks in, where to, and what happens then.
import { noise, song } from '../story/sound.js';
const HIGH = {
    cat: 206,
    dog: 206,
    rabbit: 236,
    monkey: 210,
    panda: 216,
    duck: 176,
    frog: 166,
    cow: 220,
    sheep: 190,
    horse: 226,
    bird: 140,
    shark: 168,
    jellyfish: 178,
    crab: 150,
    dolphin: 158,
    whale: 186,
    starfish: 176,
    seahorse: 206,
    lobster: 178,
    goldfish: 150,
    puffer: 170,
    egg: 170,
    spider: 130,
    baby: 168,
    pig: 158,
    dino: 238,
    octopus: 196,
    elephant: 208,
    robot: 226,
    mermaid: 268,
    chicken: 150,
    turtle: 180,
  },
  THINGY = [
    'cake',
    'poop',
    'sock',
    'fish',
    'booger',
    'melon',
    'bun',
    'ball',
    'balloon',
    'pizza',
    'icecream',
    'banana',
    'toilet',
    'butt',
    'hat',
    'undies',
    'tofu',
    'broccoli',
    'heart',
    'fart',
    'star',
  ];
export const tallOf = (n) => HIGH[n] || (THINGY.includes(n) ? 140 : 230);
// where: the background, what stands there, how tall, how far across, and how high up somebody on it is
export const SPOT = {
    moon: ['space', 'moon', 290, 500, 176],
    toilet: ['night', 'toilet', 230, 500, 92],
    school: ['street', 'school', 230, 500, 196],
    sea: ['beach', 'sea', 150, 500, 18],
    tree: ['street', 'tree', 260, 500, 180],
    bed: ['night', 'bed', 200, 480, 96],
    train: ['street', 'train', 190, 500, 142],
    hill: ['street', 'hill', 200, 500, 174],
    gramhead: ['party', 'grandma', 210, 500, 184],
    car: ['street', 'car', 170, 500, 108],
    bath: ['party', 'bath', 170, 500, 60],
    volcano: ['beach', 'volcano', 210, 500, 182],
    castle: ['street', 'castle', 250, 500, 146],
    cloud: ['street', 'cloud', 150, 500, 96],
    fridge: ['party', 'fridge', 260, 500, 60],
    slide: ['street', 'slide', 230, 440, 182],
    rocket: ['space', 'rocket', 220, 500, 190],
    cake: ['party', 'cake', 200, 500, 150],
    grass: ['street', 'grass', 110, 500, 10],
    bigfoot: ['beach', 'elephant', 210, 500, 176],
  },
  FRONT = ['toilet', 'sea', 'bath', 'bed', 'grass', 'fridge'];
export const place = (T, where) => {
  const s = SPOT[where];
  T.clear(s ? s[0] : 'party');
  return s ? { x: s[3], y: s[4], el: T.put(s[1], { x: s[3], h: s[2], z: FRONT.includes(where) ? 7 : 3 }) } : { x: 500, y: 0 };
};
export async function act(T, p, talking = Promise.resolve()) {
  if (p.who === 'none') p = { ...p, who: 'crane' };
  if (p.friend === 'none' || p.friend === p.who) p = { ...p, friend: null };
  const at = place(T, p.where),
    k = at.y > 120 ? 0.74 : 0.92,
    a = T.put(p.who, { x: -120, y: 0, h: tallOf(p.who) * k * (p.k || 1), z: 5, flip: 1 }),
    give = (o = {}) => T.put(p.thing, { h: 110, z: 9, ...o });
  await a.walk(at.x - 190, 620);
  if (at.y) {
    noise('boing');
    await a.to({ x: at.x, y: at.y, flip: 1 }, 520, 'linear', 90);
    if (p.where === 'sea' || p.where === 'bath') {
      noise('splash');
      T.puff(at.x, at.y + 60, 'water', 4, { dir: 90, far: 120, h: 38 });
    }
    at.el?.shake(300, 4);
  } else await a.to({ x: at.x }, 260);
  // Whoever came along does it, too.
  let f = null;
  if (p.friend) {
    f = T.put(p.friend, { x: 1130, y: 0, h: tallOf(p.friend) * 0.8, z: 6, flip: -1 });
    await f.walk(at.x + 255, 560);
  }
  const both = (g) => T.all(g(a), f ? g(f) : null),
    d = p.does;
  if (d === 'eat') {
    await T.eat(a, p.thing, 4, 100);
    noise('burp');
    await a.shake(300, 5);
  } else if (d === 'fart') {
    await a.shake(500, 5);
    await both((q) => T.fart(q, 2));
    T.puff(a.x - 60, a.y + 60, 'fart', 5, { dir: 180, far: 260, h: 96 });
    at.el?.shake(700, 7);
    await T.wait(500);
  } else if (d === 'dance') {
    song();
    await both((q) => T.dance(q, 3));
  } else if (d === 'sing') {
    song();
    await both((q) => T.all(T.notes(q, 6), q.hop(4, 20, 270)));
  } else if (d === 'cry') {
    noise('sad');
    const drops = async (q) => {
      for (let i = 0; i < 7; i++) {
        const t = T.put('tear', { x: a.x + q * 24, y: a.y + a.h * 0.6, h: 34, z: 9 });
        t.to({ x: a.x + q * (110 + (i % 3) * 30), y: Math.max(0, a.y - 60) }, 520, 'linear', 70).then(() => t.gone());
        await T.wait(140);
      }
    };
    await T.all(a.shake(1300, 4), drops(1), drops(-1));
  } else if (d === 'fly') {
    noise('whoosh');
    const top = Math.min(250, a.y + 170);
    await a.to({ y: top, r: -12, x: at.x + 230 }, 620);
    await a.to({ x: at.x - 260, flip: -1, r: 12 }, 760);
    noise('whoosh');
    await a.to({ x: at.x + 200, flip: 1, r: -12 }, 700);
    await a.to({ x: at.x, y: at.y, r: 0 }, 480);
    noise('step');
  } else if (d === 'sleep') {
    await a.to({ r: 84, y: a.y + 6 }, 480);
    for (let i = 0; i < 3; i++) {
      noise('slurp');
      T.puff(a.x + 70, a.y + 90, 'bubbles', 2, { dir: 60, far: 120, h: 50 });
      await a.to({ sy: 1.08 }, 380);
      await a.to({ sy: 1 }, 380);
    }
    await a.to({ r: 0, y: at.y }, 260);
  } else if (d === 'poop') {
    await a.shake(900, 9);
    noise('plop');
    const [x] = a.seat,
      q = T.put('poop', { x: x - 34, y: a.y + 24, h: 96, z: 9 });
    a.hop(1, 70);
    await q.to({ y: 0, x: x - 90 }, 420, 'linear', 40);
    await q.hop(2, 26);
  } else if (d === 'laugh') {
    noise('toot');
    await both((q) => q.hop(6, 18, 150));
    await a.to({ r: 80 }, 200);
    await a.shake(500, 8);
    await a.to({ r: 0 }, 200);
  } else if (d === 'head') {
    const t = give({ x: 930, y: 40 });
    noise('whoosh');
    await t.to({ x: a.x, y: Math.min(a.top - 14, 420), r: 360 }, 620, 'linear', 120);
    noise('boing');
    t.set({ r: 0 });
    await T.all(a.to({ sy: 0.86 }, 100), t.to({ y: t.y - a.h * 0.13 }, 100));
    await T.all(a.to({ sy: 1 }, 140), t.to({ y: Math.min(a.y + a.h - 14, 420) }, 140));
    await T.all(a.shake(700, 5), t.shake(700, 9));
  } else if (d === 'turn') {
    await a.shake(600, 12);
    await T.poof(a.x, a.y + 60);
    const [x, y] = [a.x, a.y],
      big = Math.min(230, a.h);
    a.gone();
    const t = give({ x, y, h: big, stick: false });
    await T.wait(300);
    await t.hop(2, 40);
  } else if (d === 'kiss') {
    const t = give({ x: Math.min(940, a.x + 330), y: a.y });
    await t.to({ x: a.x + a.w * 0.5 + 40, y: a.y + a.h * 0.32 }, 500, 'linear', 40);
    await a.to({ r: 12, x: a.x + 14 }, 240);
    noise('pop');
    T.hearts(a.x + a.w * 0.4, a.y + a.h * 0.6, 7);
    await t.shake(500, 6);
    await a.to({ r: 0 }, 200);
  } else if (d === 'throw') {
    const t = give({ x: a.x + a.w * 0.4, y: a.y + a.h * 0.4 });
    await a.to({ r: -16 }, 260);
    noise('whoosh');
    a.to({ r: 14 }, 140).then(() => a.to({ r: 0 }, 300));
    await t.to({ x: 930, y: 250, r: 540 }, 620, 'linear', 110);
    noise('plop');
    await t.to({ y: 0, r: 600 }, 420, 'ease-in');
    await t.shake(300, 6);
  } else if (d === 'wear') {
    const t = give({ x: a.x, y: 430, h: 100 });
    noise('fall');
    await t.to({ y: a.y + a.h * 0.16, sx: 1.25, sy: 1.15 }, 520, 'ease-in');
    noise('boing');
    await T.all(a.hop(2, 40), t.hop(2, 40));
    await T.all(a.to({ flip: -1 }, 60), a.shake(600, 5), t.shake(600, 5));
  } else if (d === 'sneeze') {
    await both((q) => q.to({ r: -14, sy: 1.08 }, 520));
    noise('boom');
    T.puff(a.x + 60, a.y + a.h * 0.5, 'snot', 5, { dir: 0, far: 300, h: 44 });
    await both((q) => q.to({ r: 16, sy: 0.9, x: q.x - q.flip * 60 }, 120));
    await T.wait(260);
    await both((q) => q.to({ r: 0, sy: 1 }, 260));
    at.el?.shake(400, 6);
  } else if (d === 'burp') {
    await both((q) => q.to({ sx: 1.12, sy: 0.94 }, 360));
    noise('burp');
    T.puff(a.x + 40, a.y + a.h * 0.6, 'bubbles', 4, { dir: 0, far: 220, h: 70 });
    await both((q) => q.shake(600, 8));
    await both((q) => q.to({ sx: 1, sy: 1 }, 200));
  } else if (d === 'jump') {
    for (let i = 0; i < 4; i++) {
      noise('boing');
      await both((q) => q.to({ x: q.x + (i % 2 ? -70 : 70), r: i % 2 ? -10 : 10 }, 400, 'linear', 110));
    }
    await both((q) => q.to({ r: 0 }, 160));
  } else if (d === 'spin') {
    noise('whoosh');
    await both(async (q) => {
      for (let i = 0; i < 8; i++) await q.to({ sx: i % 2 ? 1 : 0.1, flip: i % 4 < 2 ? -1 : 1 }, 120, 'linear');
      q.set({ sx: 1, flip: q === f ? -1 : 1 });
      await q.to({ r: 16 }, 200);
      await q.to({ r: -12 }, 240);
      await q.to({ r: 0 }, 200);
    });
  } else if (d === 'fall') {
    noise('fall');
    await both((q) => q.to({ r: 90, x: q.x + 40 }, 360, 'ease-in'));
    noise('plop');
    T.puff(a.x + 60, a.y + 40, 'star', 5, { dir: 90, far: 150, h: 40 });
    await T.wait(700);
    await both((q) => q.to({ r: 0 }, 300));
  } else if (d === 'hug') {
    const t = give({ x: Math.min(940, a.x + 330), y: a.y, h: 130 });
    await t.to({ x: a.x + a.w * 0.34, y: a.y + a.h * 0.16 }, 520, 'linear', 50);
    noise('pop');
    T.hearts(a.x, a.y + a.h * 0.7, 8);
    await T.all(a.shake(900, 5), t.shake(900, 5));
  } else if (d === 'wash') {
    const t = give({ x: a.x + a.w * 0.5 + 90, y: a.y, h: 130 });
    for (let i = 0; i < 3; i++) {
      noise('splash');
      T.puff(t.x, a.y + 70, 'bubbles', 4, { dir: 90, far: 130, h: 64 });
      await T.all(a.to({ r: i % 2 ? -8 : 8 }, 260), t.shake(420, 10));
    }
    await a.to({ r: 0 }, 160);
  } else if (d === 'ride') {
    const t = give({ x: a.x, y: a.y, h: 120, z: 6 });
    noise('boing');
    await a.to({ y: a.y + 84 }, 300, 'linear', 50);
    for (const x of [at.x + 270, at.x - 240, at.x]) {
      const fl = x > a.x ? 1 : -1;
      noise('whoosh');
      await T.all(a.to({ x, flip: fl }, 720, 'linear', 26), t.to({ x, flip: fl }, 720, 'linear', 26));
    }
    await a.hop(2, 26);
  } else if (d === 'chase') {
    const t = give({ x: a.x + 190, y: 0, h: 110 });
    if (a.y) await a.to({ y: 0 }, 240);
    for (const x of [900, 120, 700]) {
      const fl = x > a.x ? 1 : -1;
      noise('step');
      await T.all(
        t.to({ x: x + fl * 60, flip: fl }, 760, 'linear', 60),
        T.wait(120).then(() => a.to({ x: x - fl * 130, flip: fl, r: fl * 8 }, 700, 'linear', 34)),
      );
    }
    noise('sad');
    await a.to({ r: 0 }, 160);
    await a.shake(400, 5);
  } else if (d === 'swim') {
    for (let i = 0; i < 4; i++) {
      noise('splash');
      await both((q) => q.to({ x: q.x + (i % 2 ? -110 : 110), r: i % 2 ? -18 : 18, flip: i % 2 ? -1 : 1 }, 520, 'linear', 34));
    }
    await both((q) => q.to({ r: 0, flip: q === f ? -1 : 1 }, 160));
  }
  // Two that only the ready-made stories use: something surprising, and something she is thinking of.
  else if (d === 'show') {
    if (p.thing) {
      const t = give({ x: Math.min(900, a.x + 260), y: -30, h: 30 });
      noise('pop');
      t.set({ y: 0 });
      await t.to({ sx: 4.4, sy: 4.4 }, 420, 'cubic-bezier(.3,1.7,.5,1)');
    }
    await both((q) => q.shake(600, 8));
  } else if (d === 'dream') {
    if (p.where === 'bed') await a.to({ r: 80, y: a.y + 6 }, 420);
    T.bubble(a, p.thing, 1);
    await T.wait(1500);
  } else if (d === 'land') {
    noise('fall');
    a.set({ x: at.x, y: 460 });
    await a.to({ y: at.y, r: 720 }, 700, 'ease-in');
    a.set({ r: 0 });
    noise(['sea', 'bath', 'toilet'].includes(p.where) ? 'splash' : 'plop');
    await a.hop(2, 34);
  } else if (d === 'rained') {
    T.rain(p.thing, 20);
    await a.shake(1900, 6);
    await T.wait(700);
  }
  await talking;
  return a;
}
