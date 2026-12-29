// A price over the past year, drawn as a line. Under it the months, so that the harvest can be seen.
import { GOODS, MONTHS, dateOf } from './world.js';
import { mid } from './market.js';
const NS = 'http://www.w3.org/2000/svg';
export function priceChart(c, g) {
  const W = 340,
    H = 128,
    L = 34,
    B = 22,
    from = Math.max(0, c.day - 365),
    n = 74,
    P = Array.from({ length: n }, (_, i) => {
      const d = c.day - 365 + (365 * i) / (n - 1);
      return [d, mid(c.seed, c.at, g, d)];
    }),
    hi = Math.max(...P.map((p) => p[1])) * 1.08,
    lo = Math.min(...P.map((p) => p[1])) * 0.86,
    X = (d) => L + ((d - c.day + 365) / 365) * (W - L - 12),
    Y = (v) => 8 + (1 - (v - lo) / (hi - lo)) * (H - B - 14),
    line = P.map(([d, v], i) => `${i ? 'L' : 'M'}${X(d).toFixed(1)} ${Y(v).toFixed(1)}`).join(''),
    now = mid(c.seed, c.at, g, c.day),
    s = document.createElementNS(NS, 'svg');
  void from;
  const ticks = [];
  for (let k = 0; k < 12; k++) {
    const d = c.day - 365 + k * 30.4 + 15,
      m = dateOf(d).m;
    const crop = GOODS[g].crop === m;
    ticks.push(
      `${crop ? `<rect x="${X(d) - 13}" y="6" width="26" height="${H - B - 4}" rx="4" fill="#ffd873" opacity=".55"/>` : ''}<text x="${X(d)}" y="${H - 6}" text-anchor="middle" class="${crop ? 'c' : ''}">${MONTHS[m].slice(0, 1)}</text>`,
    );
  }
  s.setAttribute('viewBox', `0 0 ${W} ${H}`);
  s.setAttribute('class', 'tw-chart');
  s.setAttribute('role', 'img');
  s.setAttribute(
    'aria-label',
    `The price was between ${Math.round(lo / 0.86)} and ${Math.round(hi / 1.08)}. Now it is ${Math.round(now)}.`,
  );
  s.innerHTML = `${ticks.join('')}<path d="M${L} ${Y(hi / 1.08)}H${W - 10}M${L} ${Y(lo / 0.86)}H${W - 10}" class="g"/><text x="${L - 5}" y="${Y(hi / 1.08) + 4}" text-anchor="end">${Math.round(hi / 1.08)}</text><text x="${L - 5}" y="${Y(lo / 0.86) + 4}" text-anchor="end">${Math.round(lo / 0.86)}</text><path d="${line}" class="l"/><circle cx="${X(c.day)}" cy="${Y(now)}" r="6" class="d"/>`;
  const box = document.createElement('figure');
  box.className = 'tw-fig';
  box.append(s);
  if (GOODS[g].crop !== undefined) {
    const f = document.createElement('figcaption');
    f.innerHTML = `<i></i>Harvest in ${MONTHS[GOODS[g].crop]}. After that it is cheap, and it gets dearer until the next one.`;
    box.append(f);
  }
  return box;
}
