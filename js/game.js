// Plays a list of beats from the story, one at a time.
import { STORY, fill } from './story.js';
import { LESSON, LESSONS, PEARLS, buildLesson, bonusRow, pickWords } from './lessons.js';
import { save, persist, weakness } from './store.js';
import { stage } from './stage.js';
import { state, session, typeLine, typeChoice, waitSpace, typeName, clearStrip, kb } from './typing.js';
import * as audio from './audio.js';

let run = 0;
export const stop = () => {
  run++;
  clearStrip();
  audio.stopDance();
  audio.hush();
};
const sleep = (ms) => {
  const r = run;
  return new Promise((res) => setTimeout(() => r === run && res(), ms));
};

// Keys taught before a point in the story.
export function learnedAt(ch, i) {
  const L = new Set();
  STORY.slice(0, ch + 1).forEach((c, ci) =>
    c.beats.forEach((b, bi) => {
      if (b.t === 'lesson' && (ci < ch || bi < i)) LESSON[b.id].keys.forEach((k) => L.add(k));
    }),
  );
  return L;
}
const after = (a, b) => a.ch > b.ch || (a.ch === b.ch && a.i > b.i);
function setLearned(L) {
  state.learned = L;
  kb.setLearned(L);
  stage.lightPearls(L);
}

// The letters she met last get the most practice, everywhere in the story.
const newest = () => [...state.learned].filter((k) => /^[a-z]$/.test(k)).slice(-4);
const play = {
  async scene(b) {
    stage.uncrowd();
    stage.setScene(b.bg);
    stage.setCast(b.cast);
  },
  async cast(b) {
    stage.setCast(b.cast);
  },
  async solo(b) {
    stage.setSolo(b.on);
    if (!b.on) await sleep(500);
  },
  async crowd() {
    stage.crowd();
  },
  async say(b) {
    const t = fill(b.text, save.name);
    stage.say(b.who, t);
    if (quick) return;
    audio.speak(t, b.who);
    if (await waitSpace('to go on', true)) quick = true;
  },
  async choice(b) {
    const k = await typeChoice(b.opts.map((o) => ({ type: fill(o.type, save.name), line: fill(o.line, save.name) })));
    save.choices[b.id] = k;
    persist();
    const o = b.opts[k];
    await play.say({ who: 'me', text: o.line });
    for (const [who, text] of o.re) await play.say({ who, text });
  },
  async lesson(b) {
    const L = LESSON[b.id],
      before = new Set(state.learned),
      missed = {},
      seen = {};
    kb.setLearned(new Set([...before, ...L.keys]));
    if (L.shift) state.learned = new Set([...before, 'Shift']);
    const steps = buildLesson(L, before, { short: save.pace === 'short', weak: weakness });
    stage.hush();
    stage.mode('working');
    let bonus = 0; // clear the bubble, or it flashes back when the typing ends
    for (let i = 0; i < steps.length; i++) {
      const s = steps[i],
        isB = s.kind === 'bubbles',
        text = isB ? s.text : s.words.join(' ');
      if (!isB) stage.tokens('job', b.icon, s.words.length);
      const title = s.find ? `Find ${s.find.toUpperCase()}` : isB ? 'Pop the bubbles' : 'Now type these';
      const r = await typeLine(text, {
        mode: isB ? 'bubbles' : 'line',
        title,
        note: s.find ? '' : s.tip,
        onChar: isB ? (n, c) => popBubble(c) : wordTick(s.words),
      });
      for (const c of text) seen[c] = (seen[c] || 0) + 1;
      for (const k in r.missed) missed[k] = (missed[k] || 0) + r.missed[k];
      audio.done();
      await sleep(isB ? 380 : 750);
      stage.tokens('', '', 0);
      // The lesson is over when her fingers know the new letters: often enough, and nearly always right. Until then there is a little more of the hardest one.
      if (i === steps.length - 1 && !L.shift && !L.punct && bonus < (save.pace === 'short' ? 2 : 5)) {
        const often = save.pace === 'short' ? 7 : 14,
          slip = (k) => (missed[k] || 0) / Math.max(1, seen[k] || 0),
          hard = L.keys.filter((k) => (seen[k] || 0) < often || slip(k) > 0.15).sort((a, c) => slip(c) - slip(a))[0];
        if (hard) {
          missed[hard] = (missed[hard] || 0) * 0.5;
          steps.push(bonusRow(hard, new Set([...before, ...L.keys]), bonus));
          bonus++;
        }
      }
    }
    stage.mode('working', false);
    setLearned(new Set([...before, ...L.keys]));
    L.keys.forEach((k, i) =>
      setTimeout(() => {
        stage.wakePearl(k);
        audio.shimmer();
      }, i * 350),
    );
    await sleep(500 + L.keys.length * 350);
  },
  async drill(b) {
    const words =
      b.words ||
      pickWords(state.learned, save.pace === 'short' ? Math.max(4, b.count - 2) : b.count + 2, { weak: weakness, focus: newest() });
    stage.hush();
    stage.mode('working');
    const swim = b.skin === 'swim';
    if (swim) {
      stage.mode('swimming');
      stage.player.setMode('swim');
      stage.panTo(0);
    }
    stage.tokens(swim ? 'pips' : b.skin, b.icon, words.length);
    const tick = wordTick(words, (i) => {
      if (swim) stage.panTo((i + 1) / words.length);
      if (b.skin === 'rocks') audio.boom();
    });
    await typeLine(words.join(' '), { title: b.label, onChar: tick });
    audio.done();
    await sleep(900);
    stage.tokens('', '', 0);
    stage.mode('working', false);
    stage.mode('swimming', false);
    stage.player.setMode('float');
    await sleep(250);
  },
  async item(b) {
    if (!save.items.includes(b.id)) save.items.push(b.id);
    const close = stage.present(b.id, b.title, b.text);
    stage.hush();
    audio.fanfare();
    stage.confetti();
    audio.speak(`${b.title}. ${b.text}`, 'n');
    await waitSpace('to keep it');
    close();
  },
  async dance(b) {
    const text = fill(b.text, save.name);
    if (!save.dances.includes(b.text)) save.dances.push(b.text);
    stage.say('biscuit', b.line);
    audio.speak(b.line, 'biscuit');
    stage.mode('dancing');
    stage.resetClock();
    [stage.player, ...Object.values(stage.folk)].forEach((f) => {
      f.setMode('dance');
      f.setMood('happy');
    });
    audio.startDance();
    const t0 = performance.now();
    const r = run;
    const party = setInterval(() => {
      if (r !== run) return clearInterval(party);
      stage.burst(Math.random() * stage.el.clientWidth, stage.el.clientHeight * 0.3, 5);
    }, 900);
    await typeLine(text, { title: 'Type the whole line to finish the mermaid dance' });
    clearInterval(party);
    await sleep(Math.max(300, 2500 - (performance.now() - t0)));
    audio.stopDance();
    audio.fanfare();
    stage.confetti();
    stage.hush();
    [stage.player, ...Object.values(stage.folk)].forEach((f) => f.setMode('bow'));
    await sleep(1500);
    [stage.player, ...Object.values(stage.folk)].forEach((f) => f.setMode('float'));
    stage.player.setMood('smile');
    stage.mode('dancing', false);
    await sleep(500);
  },
  async fx(b) {
    if (b.name === 'shake') {
      stage.shake();
      audio.boom();
      await sleep(500);
    }
    if (b.name === 'boom') {
      stage.flash('#ffb52e');
      stage.shake();
      audio.boom();
      await sleep(900);
    }
    if (b.name === 'blast') {
      stage.hush();
      stage.flash('#8df5d6');
      stage.shake();
      audio.boom();
      document
        .getElementById('witch')
        ?.animate([{ transform: 'none' }, { transform: 'translate(60cqw,-50cqh) rotate(320deg)' }], {
          duration: 900,
          fill: 'forwards',
          easing: 'ease-in',
        });
      await sleep(1000);
    }
    if (b.name === 'glow') {
      stage.hush();
      stage.flash('#fff6c9');
      audio.shimmer();
      PEARLS.forEach((c, i) => setTimeout(() => stage.wakePearl(c), i * 45));
      stage.player.setMode('cheer');
      await sleep(1700);
      stage.player.setMode('float');
    }
    if (b.name === 'crown') {
      save.princess = true;
      persist();
      stage.setLook(true);
      stage.flash('#fff6c9');
      stage.confetti();
      audio.fanfare();
      await sleep(900);
    }
  },
  async name() {
    stage.hush();
    save.name = await typeName();
    persist();
  },
  async end() {
    save.done = true;
    persist();
  },
};
function popBubble(c) {
  const r = document.querySelector('.bubbles .cur, .bubbles .ok:last-of-type');
  stage.burst(
    stage.el.clientWidth * (0.3 + Math.random() * 0.4),
    stage.el.clientHeight * (0.3 + Math.random() * 0.4),
    5,
    ['#fff', '#dff6fb', '#b6e6f0'],
    60,
  );
  if (state.learned.has(c)) stage.wakePearl(c);
}
function wordTick(words, cb) {
  const ends = [];
  let n = -1;
  words.forEach((w) => {
    n += w.length + 1;
    ends.push(n - 1 + 0);
  });
  return (i) => {
    const k = ends.indexOf(i);
    if (k >= 0) {
      stage.gotToken(k);
      audio.pop();
      cb && cb(k);
    }
  };
}

// Put the stage back how it was at beat i, so a saved game can resume anywhere.
function restore(beats, i, princess) {
  stage.uncrowd();
  stage.clearModes();
  let sc = null,
    cs = [],
    solo = false,
    crowd = false,
    p = princess;
  beats.slice(0, i).forEach((b) => {
    if (b.t === 'scene') {
      sc = b.bg;
      cs = b.cast;
      crowd = false;
    }
    if (b.t === 'cast') cs = b.cast;
    if (b.t === 'solo') solo = b.on;
    if (b.t === 'crowd') crowd = true;
    if (b.t === 'fx' && b.name === 'crown') p = true;
  });
  if (sc) stage.setScene(sc);
  stage.setCast(cs);
  stage.setSolo(solo);
  stage.setLook(p);
  if (crowd) stage.crowd();
}

// Skip leaves out everything up to the next thing that she does herself.
const TALK = ['say', 'scene', 'cast', 'crowd', 'fx', 'solo'];
let quick = false;
async function playBeats(beats, from, onBeat) {
  const r = run;
  quick = false;
  for (let i = from; i < beats.length; i++) {
    onBeat && onBeat(i);
    audio.ahead(
      beats
        .slice(i + 1, i + 4)
        .filter((b) => b.t === 'say')
        .map((b) => fill(b.text, save.name)),
    );
    if (!TALK.includes(beats[i].t)) quick = false;
    await play[beats[i].t](beats[i]);
    if (r !== run) return new Promise(() => {});
  }
}

const CROWN = STORY.findIndex((c) => c.id === 'pearl');
// Play one chapter. replay = visiting an old chapter, which never moves the bookmark.
export async function playChapter(ch, from = 0, replay = false) {
  stop();
  Object.assign(session, { hits: 0, miss: 0, ms: 0 });
  const beats = STORY[ch].beats;
  const L = learnedAt(ch, from);
  if (replay) learnedAt(save.best.ch, save.best.i).forEach((k) => L.add(k));
  // On a replay the lesson must feel like the first time, so old chapters stay lowercase.
  if (ch < STORY.findIndex((c) => c.id === 'cloth')) L.delete('Shift');
  save.princess = ch > CROWN;
  restore(beats, from, ch > CROWN);
  setLearned(L);
  await playBeats(beats, from, (i) => {
    if (!replay) {
      save.pos = { ch, i };
      if (after(save.pos, save.best)) save.best = { ch, i };
    }
    persist();
  });
  if (!replay) {
    save.pos = ch + 1 < STORY.length ? { ch: ch + 1, i: 0 } : { ch, i: beats.length - 1 };
    if (after(save.pos, save.best)) save.best = { ...save.pos };
  }
  persist();
  clearStrip();
}

// Free practice: adaptive words, then a dance.
export async function playPractice() {
  stop();
  Object.assign(session, { hits: 0, miss: 0, ms: 0 });
  const L = learnedAt(save.best.ch, save.best.i);
  if (!L.size) LESSONS.slice(0, 4).forEach((l) => l.keys.forEach((k) => L.add(k)));
  save.princess = save.best.ch > CROWN;
  const pool = save.dances.length ? save.dances : [STORY[0].beats.find((b) => b.t === 'dance').text];
  const bg = ['lagoon', 'reef', 'kelp', 'shoals', 'palace'][Math.floor(Math.random() * 5)];
  restore([{ t: 'scene', bg, cast: [] }], 1, save.princess);
  setLearned(L);
  await playBeats(
    [
      { t: 'drill', skin: 'swim', label: 'Warm up those fingers', count: 7 },
      { t: 'drill', skin: 'job', icon: 'shell', label: 'Shell hunt', count: 7 },
      { t: 'drill', skin: 'job', icon: 'cupcake', label: 'Cupcake catch', count: 7 },
      { t: 'dance', text: pool[Math.floor(Math.random() * pool.length)], line: "That's how it's done! Dance party!" },
    ],
    0,
  );
  persist();
  clearStrip();
}
