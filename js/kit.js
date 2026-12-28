// Shorthand for writing the adventure stories. No screen needed, so the tests can read them too.
export const s = (who, text) => ({ t: 'say', who, text });
export const n = (text) => ({ t: 'say', who: 'n', text });
export const pick = (...opts) => ({ t: 'pick', opts: opts.map(([line, ...re]) => ({ line, re })) });
export const scene = (bg, ...cast) => ({ t: 'scene', bg, cast });
export const cast = (...who) => ({ t: 'cast', cast: who });
export const fx = (name) => ({ t: 'fx', name });
export const gift = (id, title, text) => ({ t: 'gift', id, title, text });
export const dance = (line, ask, answer) => ({ t: 'dance', line, ask, answer });
export const L = (id, title, kind, o) => ({ t: 'level', id, title, kind, ...o });

// Same numbers every time for the same seed, so a puzzle doesn't change under her when she tries again.
export const rng = (seed) => {
  let q = (seed % 2147483646) + 1;
  const next = () => (q = (q * 48271) % 2147483647) / 2147483647;
  for (let i = 0; i < 3; i++) next();
  return {
    int: (a, b) => a + Math.floor(next() * (b - a + 1)),
    pick: (l) => l[Math.floor(next() * l.length)],
    mix: (l) => {
      l = l.slice();
      for (let i = l.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [l[i], l[j]] = [l[j], l[i]];
      }
      return l;
    },
  };
};

// Pick numbers for a puzzle, and pick again if that kind of puzzle says they are not fair.
export function draw(src, seed, kind) {
  if (!src.make) return { ...src };
  let o;
  for (let t = 0; t < 60; t++) {
    o = { ...src, ...src.make(rng(seed + t * 1009)) };
    if (!kind?.fair || kind.fair(o)) return o;
  }
  return o;
}
