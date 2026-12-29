// How many sea miles it is from every harbor of Tradewind to every other one, without the canals. Run it after changing PORTS or the coastlines.
import { writeFileSync } from 'node:fs';
import { PORTS } from '../tradewind/world.js';
import { route, track } from '../tradewind/route.js';
const K = Object.keys(PORTS),
  out = [];
for (let i = 0; i < K.length; i++)
  for (let j = 0; j < i; j++) {
    const P = route([PORTS[K[i]].at, PORTS[K[j]].at]);
    if (!P) throw Error(`no way from ${K[i]} to ${K[j]}`);
    out.push(Math.round(track(P).at(-1).d / 10));
  }
writeFileSync(
  new URL('../tradewind/far.js', import.meta.url),
  `// Made by tools/distances.mjs: sea miles between the harbors, in tens. The order is the one in world.js.
import { PORTS } from './world.js';
const D =
  '${out.map((n) => n.toString(36)).join(' ')}'
    .split(' ')
    .map((s) => parseInt(s, 36) * 10);
const K = Object.keys(PORTS);
export const far = (a, b) => {
  const i = K.indexOf(a),
    j = K.indexOf(b);
  if (i === j) return 0;
  return i > j ? D[(i * (i - 1)) / 2 + j] : D[(j * (j - 1)) / 2 + i];
};
`,
);
console.log(`${out.length} distances`);
