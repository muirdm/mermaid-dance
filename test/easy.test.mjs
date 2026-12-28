// The adventure for the littlest one: somebody clumsy, who pushes the wrong thing half of the time, still gets to the end of every level, and nothing ever hurts her.
let n = 0,
  bad = 0;
const say = (ok, t) => {
  n++;
  if (!ok) {
    bad++;
    console.log('BAD ', t);
  }
};
globalThis.matchMedia ||= () => ({ matches: false });
globalThis.localStorage ||= { getItem: () => null, setItem() {} };
const S = await import('../action/sim.js'),
  LEVELS = [
    ['../action/lowtide.js', 'build'],
    ['../action/jelly.js', 'build2'],
    ['../action/rush.js', 'build3'],
    ['../action/unlit.js', 'build4'],
    ['../action/pipes.js', 'build5'],
    ['../action/othersea.js', 'build6'],
    ['../action/weather.js', 'build7'],
    ['../action/night.js', 'build8'],
    ['../action/moon.js', 'build9'],
  ],
  took = [];
for (const [f, make] of LEVELS) {
  const lv = (await import(f))[make](),
    w = new S.World(lv, { players: [{ easy: true }] }),
    p = w.players[0];
  let seed = 7,
    t = 0,
    i = {},
    hurt = 0;
  const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  say(w.easy, 'an easy world');
  say(w.lead(p)?.far > 100, `${lv.name}: Biscuit knows the way`);
  while (t < 900 && !w.over) {
    if (!(Math.round(t * 120) % 40)) {
      const q = w.boss ? { x: w.boss.x, y: w.boss.y - 60 } : w.lead(p, 3);
      i = {};
      if (q) {
        if (q.x > p.x + 8) i.r = 1;
        if (q.x < p.x - 8) i.l = 1;
        if (q.y < p.y - 10) i.jump = 1;
      }
      if (rnd() < 0.4) {
        i = { [['l', 'r', 'jump', 'r', 'spin'][Math.floor(rnd() * 5)]]: 1 };
        if (rnd() < 0.5) i.jump = 1;
      }
    }
    w.step([i]);
    t += S.DT;
    for (const e of w.events.splice(0)) if (e.e === 'ouch' || e.e === 'again') hurt++;
  }
  say(w.over && w.beaten, `${lv.name}: she got there`);
  say(!hurt && p.hearts === p.max, `${lv.name}: nothing hurt`);
  took.push(Math.round(t));
}
// A helper changes nothing for her sister.
{
  const { Host } = await import('../action/share.js'),
    lv = (await import('../action/lowtide.js')).build(),
    w = new S.World(lv, { players: [{}] }),
    H = new Host(w);
  H.come(1, { easy: true });
  say(!w.easy && w.party === 1, 'as hard as ever');
  H.come(2, {});
  say(w.party === 2, 'a big one counts');
  H.go(1);
  say(w.party === 2, 'and still does');
}
console.log(bad ? `${bad} of ${n} failed` : `easy: all ${n} good (${took.join(', ')} seconds)`);
process.exit(bad ? 1 : 0);
