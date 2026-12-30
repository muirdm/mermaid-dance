// Keeping progress safe: what goes in comes out again, nobody else can open it, and a broken copy never pushes out a good one.
let n = 0,
  bad = 0;
const say = (ok, t) => {
  n++;
  if (!ok) {
    bad++;
    console.log('BAD ', t);
  }
};
const mem = new Map();
globalThis.localStorage = new Proxy(
  { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => void mem.set(k, String(v)), removeItem: (k) => void mem.delete(k) },
  {
    ownKeys: () => [...mem.keys()],
    getOwnPropertyDescriptor: (_, k) => (mem.has(k) ? { enumerable: true, configurable: true, value: mem.get(k) } : undefined),
  },
);
const B = await import('../js/backup.js'),
  { LISTS, invent } = await import('../js/words5.js');
say(LISTS.length === 5 && LISTS.every((l) => l.length > 200 && l.every((w) => /^[a-z]{2,}$/.test(w))), 'plain words');
const at = (i, w) => LISTS.filter((l, k) => k !== i && l.includes(w)).length;
say(
  LISTS.every((l) => new Set(l).size === l.length),
  'no word twice in a list',
);
void at;
for (let i = 0; i < 300; i++) say(B.check(invent()) === null, 'invented words are right');
say(B.check('Sleepy, OTTER juggles crunchy  pancakes!') === null, 'spelling is forgiven');
say(
  B.check('sleepy otter juggles crunchy') === 'count' &&
    B.check('sleepy ottr juggles crunchy pancakes') === 'ottr' &&
    B.check('') === 'none',
  'says what is wrong',
);
mem.set('mermaid-dance/v1', JSON.stringify({ v: 1, name: 'Pearl', days: { a: 1 } }));
mem.set('mermaid-action/v1', JSON.stringify({ own: ['bunny', 'tiara'], won: { '1-1': true } }));
mem.set('other', '{}');
const s = await B.turnOn('sleepy otter juggles crunchy pancakes'),
  k2 = await B.keys('sleepy otter juggles crunchy pickles'),
  same = await B.keys(' Sleepy otter, juggles crunchy PANCAKES');
say(same.id === s.id && same.key === s.key && k2.id !== s.id, 'the words make the number');
const data = B.all();
say(Object.keys(data).join() === 'mermaid-action/v1,mermaid-dance/v1', 'only our own things, and not the words');
const e = await B.copy(['Mia']);
say(e && !e.d.includes('Pearl') && !JSON.stringify(e).includes('otter'), 'encrypted');
say(JSON.stringify(await B.open(s, e)) === JSON.stringify(data), 'opens again');
say((await B.open(k2, e)) === null, 'not with other words');
say(
  (await B.open(s, { ...e, at: e.at + 1 })) === null &&
    (await B.open(s, { ...e, d: e.d.slice(0, 40) + (e.d[40] === 'A' ? 'B' : 'A') + e.d.slice(41) })) === null,
  'nobody can change it',
);
say((await B.copy(['Mia'])) === null && (await B.copy(['Mia', 'Zoe'])) !== null, 'a new copy only if something is new');
say(B.keep(e) && B.kept(e.id).length === 1 && B.keep(e) && B.kept(e.id).length === 1, 'kept once');
say(
  !B.keep({ ...e, id: '__proto__' }) &&
    !B.keep({ ...e, d: '<x>' }) &&
    !B.keep(null) &&
    !B.keep({ ...e, d: 'A'.repeat(700000) }) &&
    B.kept('__proto__').length === 0,
  'rubbish stays out',
);
for (let i = 1; i < 3; i++) B.keep({ ...e, at: e.at + i, d: 'AAAA' + i });
const f = await B.find(s, B.kept(e.id));
say(f && f.data['mermaid-dance/v1'], 'finds the good one behind two broken ones');
const alph = 'abcdefghijklmnopqrstuvwxyz';
for (let i = 0; i < 24; i++) B.keep({ ...e, id: alph[i].repeat(24) });
say(Object.keys(JSON.parse(mem.get('mermaid-kept/v1'))).length === 20, 'twenty at most');
mem.set('mermaid-action/v1', '{}');
mem.set('mermaid-new/v1', '{}');
B.putBack(f.data);
say(JSON.stringify(B.all()) === JSON.stringify(data) && mem.has('other') && mem.has('mermaid-backup/v1'), 'brought back');
let no = false;
try {
  B.putBack({ evil: '{}' });
} catch {
  no = true;
}
say(no, 'only a real save');
const x = B.unfile(B.file());
say(JSON.stringify(x.data) === JSON.stringify(data), 'the file, too');
say(x.words && x.words === B.state().words, 'the five words are in the file');
{
  const f = B.file(),
    t = new TextDecoder('latin1').decode(f),
    old = new TextEncoder().encode(JSON.stringify({ what: 'Mermaid Dance', at: 5, data }));
  say(t.startsWith('MERMAID1') && !/Pearl|mermaid-|what/.test(t), 'the file is not a page of raw text');
  say(JSON.stringify(B.unfile(old).data) === JSON.stringify(data) && B.unfile(old).at === 5, 'an old file still works');
  f[40] ^= 1;
  let bad = false;
  try {
    B.unfile(f);
  } catch {
    bad = true;
  }
  say(bad, 'a damaged file is not used');
}
no = false;
try {
  B.unfile(new TextEncoder().encode('{"what":"x"}'));
} catch {
  no = true;
}
say(no, 'another file');
const a = B.about(data);
say(a.name === 'Pearl' && a.things === 2 && a.trips === 1 && a.days === 1, 'what is in it');
// Friends: two devices come up with the same meeting place, and a third one with another.
{
  globalThis.matchMedia ||= () => ({ matches: false });
  const O = await import('../js/online.js'),
    C = { name: 'ECDH', namedCurve: 'P-256' },
    make = async () => {
      const k = await crypto.subtle.generateKey(C, true, ['deriveBits']);
      return { pub: btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey)))), priv: k.privateKey };
    },
    [p, q, r] = await Promise.all([make(), make(), make()]);
  const pq = await O.place(q.pub, p.priv),
    qp = await O.place(p.pub, q.priv),
    pr = await O.place(r.pub, p.priv);
  say(pq.join() === qp.join() && pq[0] !== pq[1] && pq[0].length === 64, 'the same place from both sides');
  say(pr[0] !== pq[0], 'another place for another friend');
  say(O.looksLikeKey(p.pub) && !O.looksLikeKey('x') && !O.looksLikeKey({}), 'only real keys');
  mem.set('mermaid-pals/v1', '{"v":1,"list":[]}');
  say(!B.unfile(B.file()).data['mermaid-pals/v1'] && B.all()['mermaid-pals/v1'], 'friends are not in the file');
  B.putBack(B.unfile(B.file()).data);
  say(mem.has('mermaid-pals/v1'), 'and stay when one is loaded');
}
console.log(bad ? `${bad} of ${n} failed` : `backup: all ${n} good`);
process.exit(bad ? 1 : 0);
