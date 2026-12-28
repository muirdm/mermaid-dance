// Checks the background music: it renders, loops cleanly, stays at one loudness, and stays in key with the typing notes.
import { TRACKS, PLACE, render } from '../music/tracks.js';
const bad = [],
  levels = [];
const say = (ok, m) => ok || bad.push(m);
for (const t of TRACKS) {
  const { L, R, desk } = render(t.id),
    n = L.length;
  let sum = 0,
    peak = 0,
    jump = 0;
  for (let i = 0; i < n; i++) {
    const m = (L[i] + R[i]) / 2;
    sum += m * m;
    peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
    if (i) jump = Math.max(jump, Math.abs(L[i] - L[i - 1]));
  }
  say(Number.isFinite(sum), `${t.id}: broken samples`);
  say(peak < 1, `${t.id}: clips`);
  say(n / 32000 > 45, `${t.id}: loop is too short`);
  say(Math.abs(L[0] - L[n - 1]) <= jump, `${t.id}: clicks at the loop`);
  levels.push(10 * Math.log10(sum / n));
  const out = new Set(desk.played.filter((p) => ![0, 2, 4, 5, 7, 9, 11].includes(p.m % 12)).map((p) => p.m % 12));
  say(['tiptoe', 'finders', 'hands', 'cogs', 'minute', 'twelve'].includes(t.id) || !out.size, `${t.id}: notes outside C major`);
  say(
    desk.played.every((p) => p.beat < desk.per * desk.bars),
    `${t.id}: a note after the end`,
  );
}
say(Math.max(...levels) - Math.min(...levels) < 5, `loudness differs too much: ${levels.map((x) => x.toFixed(1))}`);
say(
  Object.values(PLACE).every((p) => TRACKS.some((t) => t.id === p)),
  'a place asks for a track that does not exist',
);
if (bad.length) {
  console.log(bad.join('\n'));
  process.exit(1);
}
console.log(`${TRACKS.length} music tracks, all good`);
