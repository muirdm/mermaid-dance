// Exact fractions, so 1/3 + 1/6 is always 1/2 and never 0.4999.
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const Q = (n, d = 1) => {
  if (d < 0) {
    n = -n;
    d = -d;
  }
  const g = gcd(n, d) || 1;
  return { n: n / g, d: d / g };
};
export const q = (x) =>
  typeof x === 'number' ? (Number.isInteger(x) ? Q(x) : Q(Math.round(x * 1000), 1000)) : Array.isArray(x) ? Q(x[0], x[1]) : x;
export const add = (a, b) => Q(a.n * b.d + b.n * a.d, a.d * b.d),
  sub = (a, b) => Q(a.n * b.d - b.n * a.d, a.d * b.d),
  mul = (a, b) => Q(a.n * b.n, a.d * b.d),
  div = (a, b) => (b.n ? Q(a.n * b.d, a.d * b.n) : null);
export const cmp = (a, b) => a.n * b.d - b.n * a.d,
  eq = (a, b) => cmp(a, b) === 0,
  val = (a) => a.n / a.d;
export const lcm = (a, b) => (a * b) / gcd(a, b);
// Reads what she types: 7, 3/4, 1 1/2, 2.50, $2.50, 1,200
export function parse(s) {
  s = String(s).trim().replace(/[$,]/g, '').replace(/\s+/g, ' ');
  let m;
  if ((m = /^(\d+) (\d+)\/(\d+)$/.exec(s))) return +m[3] ? add(Q(+m[1]), Q(+m[2], +m[3])) : null;
  if ((m = /^(\d+)\/(\d+)$/.exec(s))) return +m[2] ? Q(+m[1], +m[2]) : null;
  if ((m = /^(\d*)\.(\d+)$/.exec(s))) return Q(+(m[1] || 0) * 10 ** m[2].length + +m[2], 10 ** m[2].length);
  if (/^\d+$/.test(s)) return Q(+s);
  return null;
}
export const str = (a) => {
  a = q(a);
  if (a.d === 1) return String(a.n);
  const w = Math.floor(a.n / a.d),
    r = a.n - w * a.d;
  return w ? `${w} ${r}/${a.d}` : `${a.n}/${a.d}`;
};
export const money = (a) => '$' + (a.n / a.d).toFixed(2);
// A stacked fraction for the page. raw keeps 4/6 as 4/6.
export const pile = (n, d) => `<span class="fr" role="img" aria-label="${n} over ${d}"><i>${n}</i><i>${d}</i></span>`;
export const html = (x) => {
  if (typeof x === 'string') {
    const m = /^(\d+)\/(\d+)$/.exec(x);
    return m ? pile(+m[1], +m[2]) : x;
  }
  if (Array.isArray(x)) return x[1] === 1 ? String(x[0]) : pile(x[0], x[1]);
  const a = q(x);
  if (a.d === 1) return String(a.n);
  const w = Math.floor(a.n / a.d),
    r = a.n - w * a.d;
  return (w ? `${w} ` : '') + pile(w ? r : a.n, a.d);
};

// Turns 3/4 inside a sentence into a proper stacked fraction.
export const rich = (text) =>
  String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/(?:\b(\d+) )?\b(\d+)\/(\d+)\b/g, (_, w, n, d) => (w ? w + ' ' : '') + pile(+n, +d));
