// The cove, and Who Pulled the Plug? Reads the keys, runs the rules, and hands the result to the painter.
import { World, Player, DT, FEEL, T, CLAUDE } from './sim.js';
import { Echo } from './share.js';
import { friends } from './friends.js';
import { build } from './lowtide.js';
import { build2 } from './jelly.js';
import { build3 } from './rush.js';
import { build4 } from './unlit.js';
import { build5 } from './pipes.js';
import { build6 } from './othersea.js';
import { build7 } from './weather.js';
import { build8 } from './night.js';
import { build9 } from './moon.js';
import { cove } from './cove.js';
import { young, setYoung, GAMES, has, tell } from '../js/young.js';
import { pad, on as thumb, thumbs, touching, lift } from './touch.js';
import { Stage } from './draw.js';
import { pictures, mermaid } from './art.js';
import { THINGS, SLOTS } from '../js/wardrobe.js';
import { HAIRSTYLES, PATTERNS, FINS } from '../js/rig.js';
import { play } from './sfx.js';
import { creature } from '../js/creatures.js';
import { save, persist } from '../js/store.js';
import { $, h, btn, panel, first, sounds, maker, playBtn, corners, portrait, chaptersBtn } from '../js/ui.js';
import { fits } from '../js/places.js';
import { face } from '../js/party.js';
import { safe } from '../js/safe.js';
import * as friendsNow from '../js/online.js';
import { TONGUES, tongue, setTongue } from '../js/tongue.js';
import * as audio from '../js/audio.js';
import { fill } from '../js/full.js';
import * as music from '../js/music.js';
import { film, films } from './film.js';

const EASY = 'mermaid-action-young/v1',
  KEY = 'mermaid-action/v1',
  fresh = () => ({ v: 1, shells: 0, pearls: {}, chests: [], own: [], won: {}, best: {} });
let prog;
try {
  prog = { ...fresh(), ...(JSON.parse(localStorage.getItem(KEY)) || {}) };
} catch {
  prog = fresh();
}
// The littlest one has an adventure of her own on the same device. She only shares what there is to wear.
if (young())
  try {
    const mine1 = JSON.parse(localStorage.getItem(EASY));
    prog = { ...fresh(), ...(mine1 || {}), own: [...new Set([...(mine1?.own || []), ...prog.own, ...(prog.hats || [])])] };
  } catch {
    prog = { ...fresh(), own: prog.own };
  }
const keep = () => {
  try {
    localStorage.setItem(young() ? EASY : KEY, JSON.stringify(prog));
  } catch {
    /* she can still play */
  }
};
prog.own = [...new Set([...prog.own, ...(prog.hats || [])])];
delete prog.hats;
delete prog.wear;
const PERK = {
  bucket: { magnet: 150 },
  crabhat: { hearts: FEEL.hearts + 1 },
  cat: { clip: FEEL.bubbles + 1 },
  bunny: { bouncy: 1.17 },
  fox: { reach: FEEL.spinR + 22 },
};
const doors = young() ? has : null;
let asked = null;
const ov = $('#overlay'),
  stats = $('#stats'),
  foe = $('#foe'),
  stage = new Stage($('#world')),
  host = $('#stage'),
  upright = () => innerHeight > innerWidth,
  LEVELS = {
    cove: cove(upright(), doors),
    '1-1': build(),
    '2-1': build2(),
    '3-1': build3(),
    '4-1': build4(),
    '5-1': build5(),
    '6-1': build6(),
    '7-1': build7(),
    '8-1': build8(),
    '9-1': build9(),
  };
let level = LEVELS.cove;
let w = null,
  mode = 'load',
  onEsc = null,
  clock = 0,
  left = 0,
  last = 0,
  clinks = 0,
  drawn = '';

/* ---------- cards ---------- */
function show(node, { cls = '', esc = null } = {}) {
  ov.className = cls;
  ov.replaceChildren(...[].concat(node).filter(Boolean));
  ov.hidden = false;
  onEsc = esc;
  ov.scrollTop = 0;
  (ov.querySelector('[data-first]') || ov.querySelector('button'))?.focus({ focusVisible: false, preventScroll: true });
}
function hide() {
  ov.hidden = true;
  ov.replaceChildren();
  onEsc = null;
}
function toast(t, ms = 4200) {
  const x = $('#toast');
  x.textContent = t;
  x.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (x.hidden = true), ms);
}
const K = (...k) =>
  h(
    'dt',
    {},
    k.map((x) => h('kbd', {}, x)),
  );
const either = (a, b) =>
  h(
    'dt',
    {},
    a.map((x) => h('kbd', {}, x)),
    h('i', {}, 'or'),
    b.map((x) => h('kbd', {}, x)),
  );
const controls = () =>
  h(
    'dl',
    { class: 'keys' },
    ...(touching()
      ? [
          K('Stick'),
          h('dd', {}, 'Move and swim. Pull it down when you are up high, to drop like a stone'),
          K('Jump'),
          h('dd', {}, 'Tap it again in the air to jump twice'),
          K('Spin'),
          h('dd', {}, 'It hits everything around you'),
          K('Bubble'),
          h('dd', {}, 'Catches anybody it touches'),
        ]
      : stage.pad
        ? [
            K('Stick'),
            h('dd', {}, 'Move and swim'),
            K('A'),
            h('dd', {}, 'Jump. Press it again in the air to jump twice'),
            K('X'),
            h('dd', {}, 'Spin. It hits everything around you'),
            K('Y'),
            h('dd', {}, 'Blow a bubble'),
            K('Down'),
            h('dd', {}, 'Up high: drop like a stone'),
            K('Back'),
            h('dd', {}, 'Your mermaid: hats, hair, shells and pearls'),
          ]
        : [
            either(['\u2190', '\u2192'], ['A', 'D']),
            h('dd', {}, 'Move. Use all four to swim'),
            either(['Space'], ['Z']),
            h('dd', {}, 'Jump. Press it again in the air to jump twice'),
            either(['X'], ['J']),
            h('dd', {}, 'Spin. It hits everything around you'),
            either(['C'], ['K']),
            h('dd', {}, 'Blow a bubble'),
            either(['\u2193'], ['S']),
            h('dd', {}, 'Up high: drop like a stone'),
            K('E'),
            h('dd', {}, 'Your mermaid: hats, hair, shells and pearls'),
          ]),
  );
const dress = async () => {
  stage.worn = JSON.stringify(save.look);
  const k = stage.k * 1.05 * (level.big || 1);
  const was = stage.her[0];
  stage.her[0] = await mermaid(save.look, k);
  was?.drop();
  stage.dressed = k;
  mine.redraw();
  stage.her[0].smooth();
  crew();
};
// Her friends, drawn the way they look today.
async function crew() {
  const list = pals?.others() || [],
    k = stage.k * 1.05 * (level.big || 1),
    was = stage.pals || {};
  stage.pals = Object.fromEntries(
    list.map((c) => {
      const q = was[c.seat],
        key = `${JSON.stringify(c.look)}@${Math.round(k * 20)}`;
      if (q && q.key === key) return [c.seat, Object.assign(q, { name: c.name })];
      const n = { key, name: c.name, girl: q?.girl };
      mermaid(c.look, k).then((girl) => {
        n.girl = girl;
        if (!thumbsOnly) girl.smooth();
      });
      return [c.seat, n];
    }),
  );
  if (w && inCove()) stand();
}
const thumbsOnly = matchMedia('(pointer: coarse)').matches;
// At home they stand around the gate.
function stand() {
  const old = w.players.filter((p) => p.far);
  w.players = [me()];
  me().seat = pals.seat;
  const S = level.tall ? [-1.75, 1.75, -2.9] : [-2.7, 2.7, -4.1];
  if (pals.size > 1 && pals.seat && me().x === w.at.x) me().x = me().px = w.at.x + S[pals.seat - 1] * T;
  pals.others().forEach((c, i) => {
    const was = old.find((p) => p.seat === c.seat);
    if (was) return w.players.push(was);
    const p = new Player(w, {}, level.home.x + S[i] * T, level.home.y);
    Object.assign(p, { far: true, seat: c.seat, ground: true, face: S[i] < 0 ? 1 : -1, age1: i });
    w.players.push(p);
  });
}
const player = () => {
  const o = { easy: young(), hearts: FEEL.hearts, magnet: young() ? 120 : 46, clip: FEEL.bubbles, bouncy: 1, reach: FEEL.spinR };
  for (const k of ['hat', 'face', 'ears', 'back', 'waist', 'hands']) Object.assign(o, PERK[save.look?.[k]] || {});
  return o;
};
// She changed something: the perks change with it, and she is drawn again.
const changed = () => {
  const p = me(),
    o = player(),
    full = p.hearts === p.max;
  Object.assign(p, { magnet: o.magnet, max: o.hearts, clip: o.clip, bouncy: o.bouncy, reach: o.reach });
  p.hearts = full ? p.max : Math.min(p.max, p.hearts);
  p.ammo = Math.min(p.ammo, p.clip);
  pals.dressed();
  return dress();
};
// Something new. She puts it on straight away, unless she is already wearing something there.
function find(id, x, y) {
  if (prog.own.includes(id)) return false;
  prog.own.push(id);
  keep();
  const t = THINGS[id];
  stage.word(x, y - 60, `${t.name}!`, '#ffe9a8');
  audio.fanfare();
  if (!{ style: HAIRSTYLES, pattern: PATTERNS, fin: FINS }[t.slot] && !save.look?.[t.slot]) {
    save.look = { ...save.look, [t.slot]: id };
    persist();
    changed();
  }
  toast(
    `${{ hat: 'New hat', face: 'New glasses', ears: 'New ears', back: 'For your back', waist: 'For your waist', hands: 'New gloves', style: 'New hair', pattern: 'New pattern', fin: 'New tail fin' }[t.slot]}: ${t.name}`,
    3600,
  );
  return true;
}
const me = () => w.players[0];
// All the pearls in a level make her a little more of a cat, or bring her a frog. If something else was going on just then, she gets it a moment later.
const CATS = {
  '1-1': 'cat',
  '2-1': 'cattail',
  '3-1': 'catpaws',
  '4-1': 'frogpack',
  '7-1': 'woolears',
  '8-1': 'owlwings',
  '9-1': 'antennae',
};
function cats() {
  for (const [id, k] of Object.entries(CATS))
    if (!prog.own.includes(k) && (prog.pearls[id] || []).length >= LEVELS[id].pearls) {
      if (running()) find(k, me().x, me().y - 110);
      return void setTimeout(cats, running() ? 4200 : 2500);
    }
}
// Things that are earned. Every one counts something she does, for as long as it takes.
function count(k, n = 1, top = false) {
  if (young() || (pals.live && !['chests', 'leapfrog', 'row5', 'jelly10'].includes(k))) return;
  const f = (prog.feats ||= {});
  f[k] = top ? Math.max(f[k] || 0, n) : (f[k] || 0) + n;
  const got = Object.keys(THINGS).filter((id) => THINGS[id].feat?.[0] === k && f[k] >= THINGS[id].feat[1] && !prog.own.includes(id));
  keep();
  got.forEach((id, i) => setTimeout(() => find(id, me().x, me().y - 60), 900 + i * 3800));
}
const here = (id) => LEVELS[id].things.filter((o) => o.t === 'chest' && prog.chests.includes(o.gives)).length,
  recount = () => count('chests', here('1-1'), true);
// What has happened on this trip, and in this fight. The dares look at these.
let trip = {},
  fight = {},
  still = 0,
  shown = '',
  pals = null;

function start(from = null, echo = false) {
  reel?.();
  reel = null; // whatever film was still on, the world has moved on
  trip = { whole: !from, hurt: false, beat: 0, row: 0, heads: 0, boings: 0 };
  fight = {};
  still = 0;
  const got = { pearls: prog.pearls[level.id] || [], chests: prog.chests },
    was = shown;
  shown = level.id;
  w = echo
    ? new Echo(level, { player: player(), seat: pals.seat, got })
    : new World(level, { seed: 1 + Math.floor(Math.random() * 1e9), players: [player()], from, got });
  if (!echo) pals?.started(level.id, inCove() && was === 'cove');
  if (echo) pals.need(level.id, { pearls: got.pearls, magnet: me().magnet, hearts: me().max, reach: me().reach, easy: young() });
  if (inCove() && pals) stand();
  stage.chunks.clear();
  stage.bits = [];
  stage.words = [];
  stage.says = [];
  stage.shake = 0;
  clock = 0;
  clinks = 0;
  drawn = '';
  const p = me();
  stage.pal = { x: p.x - 60, y: p.y - 100, face: 1 };
  stage.cam.ly = p.y;
  stage.home = level.home || null;
  stage.full = !!prog.won['6-1'];
  stage.size();
  stage.follow(w, p, 0, true);
  music.at(+level.id[0] > 1 ? `play${level.id[0]}` : 'play');
  host.dataset.level = level.id;
  host.classList.toggle('home', inCove());
  redress();
}
// The last clam she opened in a place she has not finished yet. That is where she comes back to.
const spot = (id) => {
  const c = !prog.won[id] && LEVELS[id].clams[prog.clam?.[id]];
  return c ? { x: c.x, y: c.y } : null;
};
const inCove = () => level.id === 'cove',
  lastClam = (id) => {
    const c = LEVELS[id].clams.at(-1);
    return { x: c.x, y: c.y };
  };
const TRIPS = [
  { id: '1-1', name: 'Low Tide', pic: 'boat0', boss: 'Claude', face: 'claudehappy', open: () => true },
  { id: '2-1', name: 'The Jellyworks', pic: 'jars', boss: 'Gary', face: 'garyhappy', open: () => !!prog.won['1-1'] },
  { id: '3-1', name: 'Rush Hour', pic: 'cab', boss: 'The 8:15', face: 'eelhappy', open: () => !!prog.won['2-1'] },
  { id: '4-1', name: 'The Unlit Bit', pic: 'lamp1', boss: 'Bernard', face: 'bernhappy', open: () => !!prog.won['3-1'] },
  { id: '5-1', name: 'The Pipes', pic: 'gauge', boss: 'Hairold', face: 'hairhappy', open: () => !!prog.won['4-1'] },
  { id: '6-1', name: 'The Other Sea', pic: 'bell', boss: 'The Undertow', face: 'underhappy', open: () => !!prog.won['5-1'] },
  { id: '7-1', name: 'The Weather', pic: 'sheep1', boss: 'Grumble', face: 'stormhappy', open: () => !!prog.won['6-1'] },
  { id: '8-1', name: 'The Night Shift', pic: 'star', boss: 'Hoot', face: 'owlnap', open: () => !!prog.won['7-1'] },
  { id: '9-1', name: 'The Moon', pic: 'bunny1', boss: 'Wendell', face: 'wormhappy', open: () => !!prog.won['8-1'] },
];
// What the one at the end says: when she walks in, how it is beaten, and what he remembers afterward.
const BOSS = {
  claude: {
    hello: 'WHO is standing on my lawn?',
    stuck: 'He is stuck! Spin, or jump on his head!',
    hard: 'His boat is too hard! Wait until he gets stuck.',
    cracks: ['My window!', 'My ROOF!'],
    name: 'Claude, who lives here',
    bye: ['A teacup! It has a HANDLE.', 'Your sea? I heard the plug go. Somebody was knocking on it first. From underneath.'],
    after: 'Claude waves with both claws until you are out of sight.',
  },
  gary: {
    hello: 'I am SO much jelly. Please help.',
    stuck: 'He went splat! Get him while he is flat!',
    hard: 'He just wobbles! Wait until he goes splat.',
    cracks: ['Oh, that is better!', 'I can see my FEET!'],
    name: 'Gary, nine days of jelly',
    bye: [
      'I am a dessert again! Thank you!',
      'It was the knocking. It came up the pipes and shook the tap loose. It is still going, further down.',
    ],
    after: 'Gary is the right size for one person now. He is very happy about it.',
  },
  eel: {
    hello: 'I am LATE. Off the tracks!',
    stuck: 'He is out of breath! Now!',
    hard: 'You cannot stop a train like that! Wait until he stops by himself.',
    cracks: ['My TIMETABLE!', 'Now I am late for being late!'],
    name: 'The 8:15',
    bye: [
      'I stopped. I have never stopped before. It is lovely.',
      'Something is knocking under the last station. There is nothing under the last station.',
    ],
    after: 'The 8:15 now leaves whenever everybody is ready.',
  },
  angler: {
    hello: 'It is DARK. I need ALL the lights.',
    stuck: 'He has the hiccups! Now!',
    hard: 'He is too scared to notice. He only wants light.',
    cracks: ['That was my favorite one!', 'I am not scared. YOU are scared.'],
    name: 'Bernard, who is afraid of the dark',
    bye: [
      'Oh. It is not so dark when everybody sits close together.',
      'The knocking? I thought that was my tummy. It comes from the Pipes.',
    ],
    after: 'Bernard has a night light now. It is very small, and it is enough.',
  },
  hair: {
    hello: 'I am not a monster. I am mostly hair.',
    stuck: 'He is out! Quick, untangle him!',
    hard: 'You cannot untangle him in there!',
    cracks: ['My good side!', 'Not the CONDITIONER!'],
    name: 'Hairold, who blocks the drain',
    bye: [
      'Nobody has ever brushed me before. It is lovely.',
      'I was only holding the door shut. Something under there knocks and knocks. I suppose it is open now. Sorry.',
    ],
    after: 'Hairold has been brushed. He looks twenty years younger, which is still very old.',
  },
  under: {
    hello: 'OUT! Everything goes OUT!',
    stuck: 'It swallowed the plug! Now!',
    hard: 'It is only water. It needs something to choke on.',
    cracks: ['I only know OUT!', 'Who will turn me AROUND?'],
    name: 'The Undertow',
    bye: ['Out... and in. Out, and IN. Oh! So that is how it goes.', 'Thank you. I had forgotten the other half.'],
    after: '',
  },
  owl: {
    hello: 'WHO is there? I am awake. I am VERY awake.',
    stuck: 'He is nodding off! Tuck him in, quick!',
    hard: 'He is wide awake. What if somebody played him a lullaby?',
    cracks: ['I was NOT asleep!', 'I was only resting my eyes!'],
    name: 'Hoot, who has to stay awake',
    bye: [
      'Is it morning? Is the moon down? No? Then I will sleep anyway.',
      'That line goes all the way up. You can see it from my window. Good night.',
    ],
    after: 'Hoot has been asleep for nine hours. Somebody else is counting the stars tonight.',
  },
  hook: {
    hello: 'Please do not bite me. Everybody ALWAYS bites me.',
    stuck: 'The hook is stuck in the dust! Now!',
    hard: 'That is solid metal! Wait until it gets stuck.',
    cracks: ['One knot is open!', 'I can nearly feel my tail!'],
    name: 'Wendell, who is bait',
    bye: [
      'Free! Thank you! I only wanted to go for a swim.',
      'Who is on the other end? Kevin is. He caught the moon on the very first day, and then he did not dare to say so.',
    ],
    after: '',
  },
  storm: {
    hello: 'I am NOT going to rain. I am FINE.',
    stuck: 'He let it all out! Now!',
    hard: 'He is holding it in. Wait until he lets go.',
    cracks: ['I am not CRYING!', 'It is just a LOT of weather!'],
    name: 'Grumble, who holds it in',
    bye: [
      'Oh. That feels so much better. I had been holding that in for three days.',
      'There is a line going right through my middle. Something up there pulls on it, and it tickles.',
    ],
    after: 'Grumble rains a little every evening now. He says that it helps.',
  },
};
const theBoss = () => BOSS[level.boss?.kind || 'claude'],
  nextTrip = () => TRIPS.find((t) => t.open() && !prog.won[t.id]) || null;
// Go somewhere: a level, or a spot in this one. With a quick fade, so that nobody gets dizzy.
let reel = null;
// What happened, in pictures. Everybody sees each of them once, and the first one before anything else. Starting a chapter again shows its own again.
function watch(
  list,
  then = () => {
    hide();
    mode = 'play';
    last = 0;
    stats.hidden = false;
    stage.word(me().x + 120, me().y - 190, level.name, '#ffe9a8');
  },
) {
  mode = 'film';
  keysUp();
  stats.hidden = true;
  onEsc = null;
  reel = film(ov, list, () => {
    reel = null;
    prog.films = [...new Set([...(prog.films || []), ...list])];
    keep();
    then();
  });
}
function enter(id, from = null, echo = false, again = false) {
  best = 1e9;
  lost = 0;
  ahead = null;
  fade(() => {
    level = LEVELS[id];
    start(from, echo);
    hide();
    mode = 'play';
    last = 0;
    foe.hidden = true;
    stats.hidden = inCove();
    pals.button.hidden = !inCove();
    if (stage.worn !== JSON.stringify(save.look)) changed();
    document.activeElement?.blur();
    if (id !== 'cove') {
      const l = ['1-1', id].filter(
        (q, i, a) => a.indexOf(q) === i && films.includes(q) && (!prog.films?.includes(q) || (again && q === id)),
      );
      if (l.length) return watch(l);
    }
    if (id !== 'cove' && !from) stage.word(me().x + 120, me().y - 190, level.name, '#ffe9a8');
  });
}
function fade(then) {
  host.classList.add('dim');
  setTimeout(() => {
    then();
    setTimeout(() => host.classList.remove('dim'), 60);
  }, 260);
}
const doorTo = (id) => {
  const o = LEVELS.cove.things.find((x) => x.t === 'way' && x.to === id);
  return o ? { x: o.x, y: o.y } : null;
};
// With friends along, everybody goes through together. The one who invited them opens the doors, and a game for one mermaid stays shut.
function pass(to) {
  const stay = (t) => {
    w.over = false;
    w.door = null;
    w.shut = false;
    w.inside = me().inside = 0;
    toast(t, 3200);
  };
  if (pals.size > 1 && !fits(to, pals.size)) {
    audio.pluck();
    return stay('That one is for one mermaid at a time.');
  }
  if (pals.guest) {
    pals.askDoor(to);
    return stay(`${pals.hostName} opens the doors for everybody.`);
  }
  if (to === 'plug') {
    const id = (nextTrip() || (young() ? TRIPS[Math.floor(Math.random() * TRIPS.length)] : TRIPS[0])).id;
    return enter(id, spot(id));
  }
  host.classList.add('dim');
  setTimeout(() => pals.travel(to), 240);
}
const toCove = () => {
  if (pals.guest) pals.stop(true);
  enter('cove', doorTo('plug'));
};

/* ---------- home ---------- */
// Her portrait is always there, and at home so are the settings.
const mine = portrait(() => mode === 'play' && things());
host.append(mine, ...corners(null, () => settings(resume)));
host.classList.toggle('little', young());
pals = friends({
  world: () => w,
  level: () => level.id,
  playing: () => mode === 'play',
  open: (to, who) => {
    if (!w.over && fits(to, pals.size)) {
      toast(`${who?.name || 'Your friend'} found the way!`);
      pass(to);
    }
  },
  react,
  show: (n, o) => {
    mode = 'pause';
    keysUp();
    show(n, o);
  },
  resume: () => resume(),
  toast,
  crew,
  dressed: () => changed(),
  home: () => enter('cove', doorTo('plug')),
  follow: (id) => {
    if (!LEVELS[id]) return;
    if (id === 'cove') {
      if (!inCove()) enter('cove', doorTo('plug'));
    } else enter(id, null, true);
  },
  landed: () => {
    stage.chunks.clear();
    stage.cam.ly = me().y;
    stage.follow(w, me(), 0, true);
  },
  alone: () => {
    const at = w.full && !w.at?.fl ? { x: w.at.x, y: w.at.y } : null;
    fade(() => {
      start(at);
      hide();
      mode = 'play';
      last = 0;
      foe.hidden = true;
    });
  },
  waiting: (yes) => host.classList.toggle('waiting', yes),
  beat: () => {
    const now = performance.now(),
      dt = Math.min(0.2, (now - last) / 1000);
    last = now;
    if (dt > 0 && w && pals.live) advance(dt, {});
  },
});
host.append(pals.button, pals.slip, h('div', { class: 'dots1 wait1' }, h('i'), h('i'), h('i')));
// Her page is the same one as in every other game.
const resume = () => {
  if (stage.worn !== JSON.stringify(save.look)) changed();
  hide();
  mode = 'play';
  last = 0;
  document.activeElement?.blur();
};
function things() {
  if (mode !== 'play' && mode !== 'things') return;
  mode = 'things';
  keysUp();
  $('#toast').hidden = true;
  const shut = () => changed().then(resume);
  show(maker({ heading: 'My mermaid', needName: true, done: shut, back: shut }), { esc: shut });
}
function pause() {
  if (mode !== 'play' && mode !== 'pause') return;
  if (inCove()) return settings(resume);
  mode = 'pause';
  keysUp();
  $('#toast').hidden = true;
  if (young())
    return show([panel('small', h('div', { class: 'row mid' }, playBtn(resume))), ...corners(toCove, () => settings(pause))], {
      esc: resume,
    });
  const live = pals.live,
    q =
      live && w.players.filter((o) => o !== me() && !o.down && !o.away).sort((a, b) => Math.abs(a.x - me().x) - Math.abs(b.x - me().x))[0];
  show(
    [
      panel(
        '',
        h('h1', {}, live ? 'Safe in a bubble' : 'Paused'),
        h(
          'div',
          { class: 'row', style: 'margin-bottom:18px' },
          playBtn(resume),
          live
            ? q
              ? btn(
                  `Swim to ${stage.pals?.[q.seat]?.name || 'a friend'}`,
                  () => {
                    resume();
                    me().away = false;
                    me().tube = null;
                    if (!me().down) me().send(q.x, q.y);
                  },
                  'go soft',
                )
              : null
            : btn(
                'Back to the last clam',
                () => {
                  resume();
                  w.back(me());
                },
                'go soft',
              ),
          pals.guest ? null : chaptersBtn(() => chapters(pause)),
          h('button', {
            class: 'go soft pict',
            type: 'button',
            html: `${pals.PALS}<span>${pals.on ? 'Friends' : 'Play together'}</span>`,
            onclick: () => {
              audio.wake();
              pals.menu(pause);
            },
          }),
        ),
        controls(),
      ),
      ...corners(toCove, () => settings(pause)),
    ],
    { esc: resume },
  );
}
// Every level, and whoever lives at the end of it. She can go back to anywhere she has already finished.
// A little portrait of whoever is at the end: a body, a face, and where the face goes (as parts of the body).
const MUGS = {
  garyhappy: ['gary', 0.5, 0.45, 0.62],
  eelhappy: ['eelhead', 0.6, 0.5, 0.5],
  bernhappy: ['bern', 0.4, 0.46, 0.62],
  hairhappy: ['hairold', 0.5, 0.48, 0.66],
  underhappy: [null, 0.5, 0.52, 0.72],
  stormhappy: ['', 0.5, 0.56, 0.74],
};
function mug(face, size) {
  const m = MUGS[face],
    P = stage.pics;
  if (!m) return icon(face, size);
  const c = h('canvas', { width: size * 2, height: size * 2, style: `width:${size}px;height:${size}px`, 'aria-hidden': 'true' }),
    g = c.getContext('2d'),
    S = size * 2,
    [body, fx, fy, fw] = m,
    f = P[face],
    b = body && P[body];
  let x = 0,
    y = 0,
    w1 = S,
    h1 = S;
  if (b) {
    const k = Math.min(S / b.w, S / b.h);
    w1 = b.w * k;
    h1 = b.h * k;
    x = (S - w1) / 2;
    y = (S - h1) / 2;
    g.drawImage(b.c, x, y, w1, h1);
  } else if (body === '') {
    for (const [c, d] of [
      ['#8fa6dc', 0.04],
      ['#fff', 0],
    ]) {
      g.fillStyle = c;
      g.beginPath();
      for (const [a, e, r] of [
        [0.24, 0.6, 0.2],
        [0.42, 0.4, 0.24],
        [0.64, 0.42, 0.22],
        [0.78, 0.62, 0.19],
        [0.5, 0.64, 0.24],
      ]) {
        g.moveTo((a + r) * S, (e + d) * S);
        g.arc(a * S, (e + d) * S, r * S, 0, 7);
      }
      g.fill();
    }
  } else {
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(S / 2, S / 2, S * 0.48, 0, 7);
    g.fill();
    g.fillStyle = '#4a9fdc';
    g.beginPath();
    g.arc(S / 2, S / 2, S * 0.44, 0, 7);
    g.fill();
    g.strokeStyle = '#bfeaf8';
    g.lineWidth = S * 0.045;
    g.lineCap = 'round';
    g.beginPath();
    for (let q = 0; q < 40; q++) {
      const r = S * (0.4 - q * 0.004),
        a = q * 0.14;
      g.lineTo(S / 2 + Math.cos(a) * r, S / 2 + Math.sin(a) * r);
    }
    g.stroke();
  }
  const fw1 = w1 * fw,
    fh = (fw1 * f.h) / f.w;
  g.drawImage(f.c, x + w1 * fx - fw1 / 2, y + h1 * fy - fh / 2, fw1, fh);
  return c;
}
function chapters(back) {
  mode = 'pause';
  const go = (label, pic, fn, off) =>
    h(
      'button',
      {
        class: 'go soft spot1',
        type: 'button',
        disabled: off,
        'aria-label': label,
        title: off ? 'Not yet' : label,
        onclick: () => {
          audio.wake();
          fn();
        },
      },
      MUGS[pic] ? mug(pic, 42) : icon(pic, 42),
      h('span', {}, label),
    );
  show(
    [
      panel(
        'wide',
        h('h1', {}, 'Chapters'),
        h(
          'ul',
          { class: 'trips' },
          TRIPS.map((t) =>
            h(
              'li',
              {},
              h('b', {}, t.name),
              go('Start', t.pic, () => enter(t.id, null, false, true), !t.open()),
              spot(t.id)
                ? go('Keep going', 'clam2', () => enter(t.id, spot(t.id)))
                : go(t.boss, t.face, () => enter(t.id, lastClam(t.id)), !prog.won[t.id]),
              h(
                'span',
                { class: 'seen' },
                icon('pearl', 26),
                `${(prog.pearls[t.id] || []).length} / ${LEVELS[t.id].pearls}`,
                prog.best[t.id]
                  ? h('em', {}, `${Math.floor(prog.best[t.id] / 60)}:${String(prog.best[t.id] % 60).padStart(2, '0')}`)
                  : null,
              ),
            ),
          ),
        ),
        h('div', { class: 'row' }, btn('Back', back, 'linkish')),
      ),
      ...corners(toCove, () => settings(() => chapters(back))),
    ],
    { esc: back },
  );
}
// For trying things out (see debug.js).
const secret = async (done) => {
  mode = 'pause';
  (await import('../js/debug.js')).debug({ show, back: () => settings(done) });
};
// Sound for everybody, and a few things for parents.
function settings(done) {
  mode = 'pause';
  const p = (t) => h('p', {}, t);
  let taps = 0;
  show(
    panel(
      '',
      h('h1', { onclick: () => ++taps === 5 && secret(done) }, 'Settings'),
      h('h2', {}, 'Who is playing?'),
      h(
        'div',
        { class: 'row' },
        ...[
          ['Big kid', false],
          ['Little kid', true],
        ].map(([t, v]) =>
          h(
            'button',
            {
              class: 'pill',
              type: 'button',
              'aria-pressed': String(young() === v),
              onclick: () => {
                if (young() !== v) {
                  setYoung(v);
                  location.reload();
                }
              },
            },
            t,
          ),
        ),
      ),
      p('Little kid is for about five years old. Everything is read aloud, and nothing has to be read. Only this device changes.'),
      h('h2', {}, 'Silly stories'),
      h(
        'div',
        { class: 'row' },
        ...TONGUES.map(([id, t]) =>
          h(
            'button',
            {
              class: 'pill',
              type: 'button',
              'aria-pressed': String(tongue() === id),
              onclick: () => {
                if (tongue() !== id) {
                  setTongue(id);
                  location.reload();
                }
              },
            },
            t,
          ),
        ),
      ),
      sounds(),
      h('h2', {}, 'For parents'),
      p(
        'There are no accounts, no ads, and no chat. Only the adventure and the escape game can connect to anybody, and only to a friend you invite and let in.',
      ),
      p('Each game has its own page like this one, with what it teaches and how she is doing.'),
      ...(/iPhone/.test(navigator.userAgent) && !navigator.standalone
        ? [
            h('h2', {}, 'The whole screen on an iPhone'),
            p(
              'Safari does not let a page hide its bars. It does for an app on the Home Screen: tap the Share button, then "Add to Home Screen". That copy keeps its own progress, so bring it along with a file (see below).',
            ),
          ]
        : []),
      ...(friendsNow.list().length
        ? [
            h('h2', {}, 'Friends'),
            p(
              'After playing together once, they can see each other when both are here, and call without the secret words. Nobody else can.',
            ),
            h(
              'div',
              { class: 'row' },
              h(
                'button',
                {
                  class: 'pill',
                  type: 'button',
                  'aria-pressed': String(!friendsNow.hiding()),
                  onclick: (e) => {
                    friendsNow.hide(!friendsNow.hiding());
                    e.currentTarget.setAttribute('aria-pressed', String(!friendsNow.hiding()));
                  },
                },
                'Show me to friends',
              ),
              ...friendsNow.list().map((f) => {
                const b = h(
                  'button',
                  {
                    class: 'pill',
                    type: 'button',
                    'aria-label': `Forget ${f.name}`,
                    onclick: () => {
                      if (b.dataset.sure) {
                        friendsNow.drop(f.pub);
                        b.remove();
                      } else {
                        b.dataset.sure = '1';
                        b.textContent = `Forget ${f.name}?`;
                      }
                    },
                  },
                  `${f.name} ✕`,
                );
                return b;
              }),
            ),
          ]
        : []),
      safe({ show, toast, back: () => settings(done), pals }),
      h('div', { class: 'row', style: 'margin-top:16px' }, first(btn('Done', done))),
    ),
    { esc: done },
  );
}
// What now? The host decides for everybody.
const after1 = (id) =>
  pals.guest
    ? h(
        'div',
        {},
        h('p', { class: 'ctr' }, `${pals.hostName} is choosing where to go next.`),
        h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
        h('div', { class: 'row mid' }, btn('Leave', toCove, 'linkish')),
      )
    : h(
        'div',
        { class: 'row mid' },
        nextTrip() ? first(btn(nextTrip().name, () => enter(nextTrip().id))) : null,
        nextTrip() ? btn('Home', toCove, 'go soft') : first(btn('Home', toCove)),
        btn('Play again', () => enter(id), 'go soft'),
      );
// Who pulled the plug?
function finale(p, n) {
  audio.fanfare();
  const who = (k, text, cls = '') => h('figure', { class: cls }, creature(k), h('figcaption', {}, text));
  show(
    panel(
      'finale',
      h('h1', {}, 'The tide is coming in!'),
      h(
        'p',
        {},
        'Nobody pulled the plug. The door was stuck, and the Low Queen only wanted somebody to open it. Now the two seas take turns again.',
      ),
      h(
        'div',
        { class: 'folk' },
        who('queen', 'Your turn! I am going to have a nap.', 'over'),
        who('kevin', 'So it was NOT me? It was not me!'),
        who('norman', 'Up.', 'up1'),
        who('otto', 'I may stop waving now.'),
      ),
      h(
        'p',
        { class: 'tally1' },
        `Pearls: ${n} of ${level.pearls}. Time: ${Math.floor(clock / 60)}:${String(Math.floor(clock % 60)).padStart(2, '0')}`,
      ),
      after1('6-1'),
    ),
    { esc: pals.guest ? null : toCove },
  );
}
// Who caught the moon?
function finale2(p, n) {
  audio.fanfare();
  const who = (k, text, cls = '') => h('figure', { class: cls }, creature(k), h('figcaption', {}, text));
  show(
    panel(
      'finale',
      h('h1', {}, 'The moon is on its way!'),
      h(
        'p',
        {},
        'Kevin had it on his line the whole time, and it felt terrible. Then he said so, and everybody helped him to let go. The tide has been in, and out, and in again ever since.',
      ),
      h(
        'div',
        { class: 'folk' },
        who('kevin', 'It was me. I feel so much better.'),
        who('norman', 'Down.', 'up1'),
        who('otto', 'Next time, only small fish.'),
      ),
      h(
        'p',
        { class: 'tally1' },
        `Pearls: ${n} of ${level.pearls}. Time: ${Math.floor(clock / 60)}:${String(Math.floor(clock % 60)).padStart(2, '0')}`,
      ),
      after1('9-1'),
    ),
    { esc: pals.guest ? null : toCove },
  );
}
// The same for somebody who does not read: her own face, and one big button.
function hooray() {
  audio.fanfare();
  tell('You did it! Hooray!');
  const go1 = first(
    h('button', {
      type: 'button',
      class: 'go play bigplay',
      'aria-label': 'Next',
      html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4.2v15.6c0 1.2 1.3 2 2.4 1.3l12.3-7.8c1-.6 1-2 0-2.6L8.400 2.9C7.300 2.200 6 3 6 4.200Z" fill="currentColor"/></svg>',
      onclick: () => {
        audio.wake();
        enter((nextTrip() || TRIPS[Math.floor(Math.random() * TRIPS.length)]).id);
      },
    }),
  );
  return show(
    [
      panel(
        'small ctr',
        h('div', { class: 'seats' }, h('figure', { class: 'done1' }, h('span', {}, face(save.look)))),
        h('div', { class: 'row mid' }, go1),
      ),
      corners(toCove, () => {})[0],
    ],
    { esc: toCove },
  );
}
function finish() {
  const p = me(),
    id = level.id,
    n = (prog.pearls[id] || []).length;
  prog.shells += p.shells;
  prog.won[id] = true;
  if (prog.clam) delete prog.clam[id];
  if (trip.whole && id === '1-1') {
    if (clock < 240) count('fast');
    if (!trip.hurt) count('unhurt');
    if (!trip.beat) count('gentle');
    if (p.shells >= 150) count('rich');
    if (p.shells < 20) count('poor');
  }
  if (trip.whole && !pals.live && (!prog.best[id] || clock < prog.best[id])) prog.best[id] = Math.round(clock);
  keep();
  mode = 'end';
  stats.hidden = true;
  if (trip.whole && id === '8-1' && !trip.woke && !pals.live && !w.things.some((o) => o.t === 'dozer' && o.dead)) count('letsleep');
  if (id === '6-1')
    return watch(['end'], () => {
      mode = 'end';
      young() && !pals.guest ? hooray() : finale(p, n);
    });
  if (id === '9-1') {
    count('moon');
    return watch(['end2'], () => {
      mode = 'end';
      young() && !pals.guest ? hooray() : finale2(p, n);
    });
  }
  if (young() && !pals.guest) return hooray();
  show(
    panel(
      'small',
      h('h1', {}, `You got past ${level.name.replace('The', 'the')}!`),
      h('p', {}, theBoss().after),
      h(
        'ul',
        { class: 'tally' },
        h('li', {}, `Pearls: ${n} of ${level.pearls}`),
        h('li', {}, `Shells: ${p.shells}`),
        h('li', {}, `Time: ${Math.floor(clock / 60)}:${String(Math.floor(clock % 60)).padStart(2, '0')}`),
      ),
      after1(id),
    ),
    { esc: pals.guest ? null : toCove },
  );
}

/* ---------- hands ---------- */
const MAP = {
  ArrowLeft: 'l',
  KeyA: 'l',
  ArrowRight: 'r',
  KeyD: 'r',
  ArrowUp: 'u',
  KeyW: 'u',
  ArrowDown: 'd',
  KeyS: 'd',
  Space: 'jump',
  KeyZ: 'jump',
  KeyX: 'spin',
  KeyJ: 'spin',
  KeyC: 'shot',
  KeyK: 'shot',
};
const held = new Set(),
  tapped = new Set();
const keysUp = () => {
  held.clear();
  tapped.clear();
  lift();
};
addEventListener('keydown', (e) => {
  if (host.classList.contains('dim')) return;
  if (e.code === 'Escape' || (e.code === 'KeyP' && mode === 'play')) {
    if (mode === 'play') {
      e.preventDefault();
      pause();
    } else if (onEsc) onEsc();
    return;
  }
  if (e.code === 'KeyE' && !e.repeat && (mode === 'play' || mode === 'things')) {
    e.preventDefault();
    return mode !== 'play' ? resume() : things();
  }
  if (mode !== 'play') {
    const row = [...ov.querySelectorAll('button')];
    if (/^Arrow/.test(e.code) && row.length && !e.target.matches?.('input')) {
      const i = row.indexOf(document.activeElement);
      row[(i + (/Right|Down/.test(e.code) ? 1 : row.length - 1)) % row.length].focus();
      e.preventDefault();
    }
    return;
  }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.target.closest?.('button') && ['Enter', 'Space'].includes(e.code)) return;
  if (e.code === 'Enter' && inCove()) {
    const o = me().doorway();
    if (o) {
      audio.wake();
      w.goIn(o);
    }
    return;
  }
  const k = MAP[e.code];
  if (!k) return;
  e.preventDefault();
  if (!e.repeat) {
    held.add(e.code);
    tapped.add(k);
    stage.pad = false;
    thumbs(false);
    audio.wake();
  }
});
addEventListener('keyup', (e) => held.delete(e.code));
addEventListener('blur', () => {
  keysUp();
  if (mode === 'play' && !inCove()) pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && mode === 'play' && !inCove()) pause();
});
$('#menuBtn').onclick = () => (mode === 'play' ? pause() : null);
let padWas = {};
// A finger anywhere brings the thumb controls. Touching a door goes in, and so does clicking one.
addEventListener(
  'pointerdown',
  (e) => {
    if (e.pointerType === 'touch') {
      fill();
      thumbs(true);
      stage.pad = false;
    }
  },
  true,
);
// Is there a passage under this spot? Close by she swims in, and from further off she is simply there.
function knock(cx, cy) {
  if (mode !== 'play' || w.over || !inCove()) return;
  const [x, y] = stage.under(cx, cy),
    hit = (q) => q.t === 'way' && Math.abs(q.x - x) < (q.gate ? 120 : 92) && y < q.y + 14 && y > q.y - (q.gate ? 292 : 182),
    o = w.things.filter((q) => !q.gate && hit(q)).sort((a, c) => Math.abs(a.x - x) - Math.abs(c.x - x))[0] || w.things.find(hit);
  if (!o) return;
  audio.wake();
  if (young() && asked !== o) {
    asked = o;
    w.asked = o;
    audio.pluck();
    tell(GAMES[o.to] || 'The big adventure');
    return;
  }
  const p = me();
  if (p.ground && Math.abs(p.y - o.y) < 8 && Math.abs(p.x - o.x) < 260) w.goIn(o);
  else pass(o.to);
}
$('#world').addEventListener('click', (e) => knock(e.clientX, e.clientY));
pad(
  host,
  (k) => {
    audio.wake();
    if (mode === 'play') {
      tapped.add(k);
    }
  },
  knock,
);
function pads() {
  const o = {};
  for (const g of navigator.getGamepads?.() || []) {
    if (!g || !g.connected) continue;
    const b = (i) => !!g.buttons[i]?.pressed,
      x = g.axes[0] || 0,
      y = g.axes[1] || 0;
    o.l ||= x < -0.35 || b(14);
    o.r ||= x > 0.35 || b(15);
    o.u ||= y < -0.5 || b(12);
    o.d ||= (y > 0.5 && y > Math.abs(x) * 0.8) || b(13);
    o.jump ||= b(0);
    o.spin ||= b(2) || b(1);
    o.shot ||= b(3) || b(5) || b(7);
    o.menu ||= b(9);
    o.bag ||= b(8);
  }
  const hit = (k) => o[k] && !padWas[k];
  if (Object.values(o).some(Boolean)) {
    if (!stage.pad) {
      stage.pad = true;
      thumbs(false);
    }
  }
  if (mode === 'play') {
    if (hit('menu')) pause();
    else if (hit('bag')) things();
  } else if (!ov.hidden) {
    const row = [...ov.querySelectorAll('button')],
      i = row.indexOf(document.activeElement);
    if (row.length) {
      if (hit('r') || hit('d')) row[(i + 1) % row.length].focus();
      if (hit('l') || hit('u')) row[(i + row.length - 1) % row.length].focus();
      if (hit('jump')) (row[i] || row[0]).click();
      if ((hit('menu') || (hit('bag') && mode === 'things')) && onEsc) onEsc();
    }
    padWas = o;
    return {};
  }
  padWas = o;
  return o;
}
// A tap shorter than one frame still counts.
const hands = (pad) => {
  const o = {};
  for (const c of held) o[MAP[c]] = 1;
  for (const k of tapped) o[k] = 1;
  for (const k of ['l', 'r', 'u', 'd', 'jump', 'spin', 'shot']) o[k] = o[k] || pad[k] || thumb[k] ? 1 : 0;
  return o;
};

/* ---------- what just happened ---------- */
const WET = ['#e9fdff', '#8fe0e6', '#bff0f5'],
  GOLD = ['#ffd45e', '#fff6f0', '#ff8fb8'],
  SANDY = ['#ecc07e', '#fbe0ac', '#b9834a'];
const line = (who, text, at, wait = 0) => {
  stage.says.push({ who, text, at, t: -wait, len: 1.8 + text.length * 0.055 });
};
const stuck = () => {
  if (!w.told) {
    w.told = true;
    line('biscuit', theBoss().stuck);
  }
};
// With friends about, a lot goes on at once. What is out of sight is out of hearing too, except for what matters to everybody.
const LOUD = new Set([
  'chest',
  'boss',
  'won',
  'open',
  'opened',
  'again',
  'calm',
  'crack',
  'flip',
  'shut',
  'finish',
  'say',
  'grumble',
  'wake',
]);
function others(e) {
  const s = stage,
    p = me();
  if (e.e === 'smash') s.smashed(e.x);
  if (e.e === 'got') {
    if (e.t === 'pearl') {
      if (w.far) w.got.pearls.add(e.n);
      return true;
    }
    if (e.seat !== p.seat) return (s.burst(e.x, e.y - 12, 3, { c: '#ff8fb8', s: 110, z: 4, len: 0.25 }), false);
    if (w.far) {
      if (e.t === 'heart') p.hearts = Math.min(p.max, p.hearts + 1);
      else p.shells++;
    }
    return true;
  }
  if (
    !LOUD.has(e.e) &&
    e.x !== undefined &&
    (e.x < s.cam.x - 80 || e.x > s.cam.x + s.vw + 80 || e.y < s.cam.y - 200 || e.y > s.cam.y + s.vh + 200)
  )
    return false;
  if (e.far && (e.e === 'ouch' || e.e === 'sunk')) {
    play(e);
    s.burst(e.x, e.y, 10, { c: ['#ff5d7e', '#fff'], s: 280, z: 7 });
    return false;
  }
  return true;
}
function react(e) {
  if (pals.live && !others(e)) return;
  const p = me(),
    s = stage;
  play(e);
  switch (e.e) {
    case 'boing':
      if (e.far) break;
      if (e.t === 'friend') {
        trip.frog = (trip.frog || 0) + 1;
        if (trip.frog === 3) count('leapfrog');
        break;
      }
      if (++trip.row === 3) count('row3');
      if (trip.row === 5) count('row5');
      if (e.t === 'urchin') count('urchin');
      if (e.t === 'gull' && e.st === 'swoop') count('gull');
      break;
    case 'sponge':
      trip.boings = trip.sponge === e.x ? trip.boings + 1 : 1;
      trip.sponge = e.x;
      if (trip.boings === 6) count('sponge6');
      break;
    case 'dive':
      trip.from = e.y;
      break;
    case 'stomp':
      if (++trip.heads === 3 && fight.claude) count('head3');
      break;
    case 'spin':
      fight.spun = true;
      break;
    case 'flat':
      if (e.n > 1) count('flat2');
      break;
    case 'clang':
      if (w.boss?.t === 'hook') fight.clang = true;
      s.clang(e.x, e.y, e.dir || 1);
      s.shake = Math.max(s.shake, 4);
      s.burst(e.x, e.y, 6, { c: ['#fff', '#cfd6e4'], s: 260, z: 5, len: 0.3 });
      break;
    case 'shield':
    case 'unshield':
      s.burst(e.x, e.y, 12, { c: ['#ffd6ea', '#e9fdff'], s: 220, g: -60, z: 6, ring: true });
      break;
    case 'sunk':
      s.flash = 0.5;
      s.word(e.x, e.y - 70, 'Help!', '#ffd6ea');
      break;
    case 'freed':
      s.burst(e.x, e.y, 18, { c: ['#e9fdff', '#ffd6ea'], s: 320, g: 0, z: 7, ring: true });
      s.word(e.x, e.y - 50, 'Pop!', '#ffe9a8');
      break;
    case 'jump':
      s.burst(e.x, e.y, 6, { c: WET, s: 150, a: -1.57, w: 2.6, z: 5, len: 0.35 });
      break;
    case 'double':
      s.burst(e.x, e.y, 14, { c: WET, s: 260, a: 1.57, w: 2.4, z: 7, len: 0.45 });
      s.burst(e.x, e.y, 1, { c: '#e9fdff', s: 0, g: 0, z: 30, len: 0.25, ring: true });
      break;
    case 'land':
      trip.frog = trip.hops = trip.row = trip.heads = trip.boings = 0;
      if (e.v > 420) s.burst(e.x, e.y, 6, { c: WET, s: 160, a: -1.57, w: 2.8, z: 5, len: 0.3 });
      break;
    case 'thud':
      trip.frog = trip.hops = trip.row = trip.heads = trip.boings = 0;
      if (e.y - trip.from >= 460) count('deep');
      s.shake = 9;
      s.burst(e.x, e.y, 18, { c: WET, s: 330, a: -1.57, w: 3, z: 8 });
      break;
    case 'splash':
      trip.row = 0;
      s.burst(e.x, e.y, e.big ? 20 : 9, { c: WET, s: e.big ? 380 : 220, a: -1.57, w: 1.7, z: 8, len: 0.6 });
      break;
    case 'kick':
      s.burst(e.x, e.y - 10, 5, { c: '#e9fdff', s: 80, g: -200, z: 6, len: 0.6, ring: true });
      break;
    case 'smash':
      s.smashed(e.x);
      s.shake = Math.max(s.shake, 5);
      s.burst(e.x, e.y, 9, { c: SANDY, s: 280, z: 10, len: 0.7, r: 30 });
      break;
    case 'beat':
      if (!w.boss) trip.beat++;
      s.shake = Math.max(s.shake, 4);
      s.burst(e.x, e.y, 12, { c: GOLD, s: 330, z: 8, len: 0.45 });
      break;
    case 'caught':
      if (e.n > 2) count('catch3');
      if (fight.claude && w.things.filter((o) => o.called && o.bub).length > 1) count('helpers');
      if (e.t === 'gull' && e.st === 'swoop') count('swoop');
      s.burst(e.x, e.y, 6, { c: '#e9fdff', s: 120, g: -60, z: 6, ring: true });
      break;
    case 'pop':
      s.burst(e.x, e.y, 5, { c: '#e9fdff', s: 130, g: 0, z: 4, len: 0.25 });
      break;
    case 'knock':
      s.shake = Math.max(s.shake, 5);
      s.burst(e.x, e.y, 10, { c: GOLD, s: 300, z: 6, len: 0.35 });
      s.word(e.x, e.y - 30, 'Return to sender!', '#ffe9a8');
      break;
    case 'boop':
      s.burst(e.x, e.y, 10, { c: ['#ffd45e', '#fff', '#ff8fb8'], s: 240, z: 7 });
      s.word(e.x, e.y - 40, ['Boop!', 'Whoops!', 'Boing!'][Math.floor(clock * 7) % 3], '#ffe9a8');
      break;
    case 'ouch':
      trip.hurt = fight.hurt = true;
      s.shake = 10;
      s.flash = 0.7;
      s.burst(e.x, e.y, 10, { c: ['#ff5d7e', '#fff'], s: 280, z: 7 });
      break;
    case 'got':
      if (e.t === 'pearl') {
        prog.pearls[level.id] = [...w.got.pearls];
        keep();
        s.word(e.x, e.y - 40, `Pearl ${w.got.pearls.size} of ${level.pearls}`, '#cfe4ff');
        if (w.got.pearls.size === level.pearls) setTimeout(cats, 900);
        s.burst(e.x, e.y - 20, 16, { c: ['#cfe4ff', '#ffc6e4', '#fff'], s: 260, z: 7, len: 0.6 });
      } else s.burst(e.x, e.y - 12, 4, { c: e.t === 'heart' ? '#ff5d7e' : '#ff8fb8', s: 130, z: 4, len: 0.25 });
      break;
    case 'saved':
      if (!w.upside && !inCove()) {
        const i = level.clams.findIndex((c) => Math.hypot(c.x - e.x, c.y - 40 - e.y) < 8);
        if (i >= 0 && !prog.won[level.id]) {
          (prog.clam ||= {})[level.id] = i;
          keep();
        }
      }
      s.word(e.x, e.y - 60, 'Safe here', '#ffd6ea');
      s.burst(e.x, e.y, 14, { c: ['#ffd6ea', '#fff', '#b48ad6'], s: 240, z: 7, len: 0.6 });
      break;
    case 'chest':
      s.burst(e.x, e.y, 26, { c: GOLD, s: 380, z: 8, len: 0.9 });
      {
        const o = w.things.find((q) => q.t === 'chest' && q.gives === e.gives);
        if (!o) break;
        o.open = true;
        w.got.chests.add(e.gives);
        prog.chests = [...new Set([...prog.chests, e.gives])];
        keep();
        const p1 = me(),
          near = Math.hypot(p1.x - e.x, p1.y - e.y) < 700;
        find(e.gives, near ? e.x : p1.x, near ? e.y : p1.y - 60);
        recount();
      }
      break;
    case 'squawk':
      s.word(e.x, e.y - 50, 'SQUAWK!', '#fff');
      break;
    case 'say':
      line(e.who, e.text, e.at);
      if (e.who === 'knock') play({ e: 'door' });
      else audio.speak(e.text, e.who);
      break;
    case 'tell':
      if (e.st === 'throw') fight.thrown = 0;
      break;
    case 'boss':
      fight = { t: clock, claude: w.boss.t === 'claude' };
      s.shake = 16;
      music.at('playboss');
      foe.hidden = false;
      line(level.boss.kind || 'claude', theBoss().hello, [w.L.boss.x / T - 0.5, w.L.boss.y / T - 4], 0.5);
      break;
    case 'slam':
      stuck();
      s.shake = 15;
      s.burst(e.x, e.y, 22, { c: SANDY, s: 420, a: -1.57, w: 2.8, z: 11, len: 0.6 });
      s.word(e.x, e.y - 120, w.boss?.t === 'gary' || w.boss?.t === 'storm' ? 'Splat!' : 'Stuck!', '#ffe9a8');
      break;
    case 'bonk':
      if (w.boss?.soft) stuck();
      s.shake = 12;
      s.word(e.x, e.y - 90, 'Bonk!', '#fff');
      s.burst(e.x, e.y, 12, { c: SANDY, s: 300, z: 9 });
      break;
    case 'bosshit':
      if (!e.nut) fight.other = true;
      else if (++fight.thrown === 2 && fight.claude) count('twonuts');
      s.shake = 9;
      s.burst(e.x, e.y, 16, { c: GOLD, s: 380, z: 9 });
      clinks = -9;
      break;
    case 'crack':
      s.shake = 22;
      s.flash = 0.6;
      s.burst(e.x, e.y, 34, { c: ['#b5562f', '#8a3a1f', '#f2d2a2'], s: 520, z: 14, len: 1 });
      s.word(e.x, e.y - 80, theBoss().cracks[e.part - 1], '#ffe9a8');
      break;
    case 'clink':
      s.burst(e.x, e.y, 5, { c: '#fff', s: 220, z: 4, len: 0.25 });
      if (w.boss && ++clinks === 3) line('biscuit', theBoss().hard);
      break;
    case 'won':
      s.shake = 24;
      s.flash = 1;
      s.burst(e.x, e.y, 60, { c: ['#b5562f', '#f2d2a2', '#ffd45e', '#ff8fb8'], s: 640, z: 14, len: 1.3 });
      foe.hidden = true;
      music.at('play');
      if (w.boss.t === 'storm' && !fight.hurt) count('dry');
      if (w.boss.t === 'hook' && !fight.clang) count('soft');
      if (w.boss.t !== 'claude') break;
      if (!fight.hurt) count('noscratch');
      if (!fight.other) count('nuts');
      if (!fight.spun) count('nospin');
      if (clock - fight.t < 50) count('quick');
      if (p.hearts === 1) count('last');
      break;
    case 'open': {
      const g = w.guest,
        at = [g.x / T - 0.5, g.y / T - 3.8];
      const k = level.boss.kind || 'claude';
      line(k, theBoss().bye[0], at);
      line(k, theBoss().bye[1], at, 3.6);
      break;
    }
    case 'wake':
      if (e.n === 4 && !w.miss) count('wise');
      s.burst(e.x, e.y, 14, { c: GOLD, s: 280, z: 7 });
      s.word(e.x, e.y - 40, ['', 'Awake!', 'And another!', 'One more!', 'Everybody up!'][e.n], '#ffe9a8');
      break;
    case 'grumble':
      s.shake = 5;
      s.word(e.x, e.y - 40, 'Zzzz...', '#e9fdff');
      if (!w.hint1 && e.miss >= 2) {
        w.hint1 = true;
        line('biscuit', 'They all nodded off again! Maybe they have to wake up in the right ORDER.');
      } else if (!w.hint2 && e.miss >= 4) {
        w.hint2 = true;
        line('biscuit', 'There is something up there. I cannot quite see it from down here.');
      } else if (!w.hint3 && e.miss >= 7) {
        w.hint3 = true;
        line('biscuit', 'In the painting, who got to the sea first?');
      }
      break;
    case 'wobble':
      stage.wob = { x: e.x, y: e.y, t: 0, k: e.big ? 26 : 12 };
      trip.row = trip.heads = 0;
      if (!e.far && (trip.hops = (trip.hops || 0) + 1) === 10) count('jelly10');
      s.burst(e.x, e.y, e.big ? 18 : 7, { c: ['#ff7ab0', '#ffd6e6'], s: e.big ? 360 : 200, a: -1.57, w: 2.6, z: 7 });
      if (e.big) s.shake = 6;
      break;
    case 'stamp':
      if (Math.abs(e.x - p.x) < 560) s.shake = Math.max(s.shake, 4);
      s.burst(e.x, e.y, 8, { c: ['#fff', '#ffd6e6'], s: 240, a: -1.57, w: 3, z: 6 });
      break;
    case 'valve':
      s.shake = 4;
      s.burst(e.x, e.y, 10, { c: '#fff', s: 220, z: 7 });
      break;
    case 'light':
      s.burst(e.x, e.y, 9, { c: e.stop ? '#ff6b6b' : '#7dea92', s: 190, z: 6 });
      break;
    case 'honk':
      s.word(e.x, e.y - 40, 'HONK!', '#ffe9a8');
      break;
    case 'whistle':
      s.word(e.x, e.y - 120, 'Toot toot!', '#ffe9a8');
      break;
    case 'dash':
      s.shake = 5;
      break;
    case 'puff':
      s.word(e.x, e.y - 120, 'Phew!', '#ffe9a8');
      stuck();
      break;
    case 'lamp':
      if (e.on) s.burst(e.x, e.y, 9, { c: ['#ffe27a', '#fff6d0'], s: 200, z: 6 });
      break;
    case 'spark':
      s.burst(e.x, e.y, 16, { c: ['#ffe27a', '#fff'], s: 300, z: 7 });
      break;
    case 'mirror':
      s.burst(e.x, e.y, 6, { c: '#bfeef5', s: 160, z: 5 });
      break;
    case 'bloom':
      s.burst(e.x, e.y, 30, { c: ['#ff9fd0', '#ffd45e', '#fff'], s: 420, z: 8 });
      s.word(e.x, e.y - 60, 'Good morning!', '#ffe9a8');
      break;
    case 'flop':
      s.shake = 9;
      s.burst(e.x, e.y, 14, { c: ['#9fd8d2', '#6276d6'], s: 320, a: -1.57, w: 2.8, z: 8 });
      break;
    case 'gasp':
      s.word(e.x, e.y - 90, '!', '#ffe9a8');
      break;
    case 'chomp':
      s.shake = 7;
      s.burst(e.x, e.y, 16, { c: ['#ffe27a', '#fff6d0'], s: 380, z: 7 });
      s.word(e.x, e.y - 80, e.full < e.need ? 'One more...' : 'GULP!', '#ffe9a8');
      break;
    case 'hic':
      s.word(e.x, e.y - 40, 'hic!', '#ffe9a8');
      stuck();
      break;
    case 'flip':
      s.shake = Math.max(s.shake, 4);
      s.burst(e.x, e.y, 14, { c: ['#ffe27a', '#ff9fd0', '#a9e6ff'], s: 300, g: 0, z: 7 });
      break;
    case 'ding':
      s.burst(e.x, e.y, 8, { c: GOLD, s: 200, z: 6 });
      break;
    case 'tock':
      s.word(e.x, e.y - 50, 'tock', '#cfd6e4');
      break;
    case 'plugged':
      s.shake = 14;
      s.burst(e.x, e.y, 26, { c: ['#4a9fdc', '#d6f1fb'], s: 480, z: 9 });
      s.word(e.x, e.y - 130, 'GLUG!', '#ffe9a8');
      stuck();
      break;
    case 'slurp':
      s.burst(e.x, e.y - 60, 8, { c: '#fff', s: 160, z: 6 });
      break;
    case 'spat':
      s.shake = Math.max(s.shake, 7);
      s.burst(e.x, e.y, 18, { c: ['#fff', '#cdeee6'], s: 420, z: 9 });
      break;
    case 'duck':
      stage.quack = { x: e.x, y: e.y, up: e.up, t: 0 };
      s.word(e.x, e.y + (e.up ? 170 : -150), 'Quack!', '#ffe9a8');
      break;
    case 'stuckin':
      s.word(e.x, e.y + (w.boss?.up ? 240 : -230), 'Stuck!', '#ffe9a8');
      stuck();
      break;
    case 'plunk':
      s.shake = 5;
      s.burst(e.x, e.y, 14, { c: ['#ff7ab0', '#ffd6e6'], s: 300, a: -1.57, w: 2, z: 8 });
      s.word(e.x, e.y - 60, e.n < e.want ? `${e.want - e.n} more?` : e.n === e.want ? 'Heavy!' : 'HEAVIER!', '#ffe9a8');
      break;
    case 'plop':
      s.burst(e.x, e.y, 5, { c: '#ff7ab0', s: 120, z: 6 });
      break;
    case 'burst':
      s.shake = 12;
      s.burst(e.x, e.y, 26, { c: w.boss?.t === 'hair' ? ['#a06a42', '#cdeee6'] : ['#ff7ab0', '#ffd6e6'], s: 480, a: -1.57, w: 2, z: 10 });
      break;
    case 'wish':
      s.burst(e.x, e.y, 16, { c: ['#ffe08a', '#fff'], s: 280, g: 0, z: 7 });
      break;
    case 'dim':
      s.burst(e.x, e.y - 24, 6, { c: '#a9b1ec', s: 110, z: 5 });
      break;
    case 'sky':
      s.flash = 0.3;
      s.word(p.x, p.y - 150, 'A new picture in the sky!', '#ffe9a8');
      s.burst(e.x, e.y - 24, 40, { c: ['#ffe08a', '#fff', '#a9e6ff'], s: 520, g: 0, z: 8, len: 0.9 });
      break;
    case 'lullaby':
      s.word(e.x, e.y - 50, 'Yaaawn...', '#cfe4ff');
      break;
    case 'snore':
      stuck();
      s.word(e.x, e.y - 40, 'Zzzzz', '#cfe4ff');
      break;
    case 'huh':
      trip.woke = true;
      s.word(e.x, e.y - 20, 'WHAT?', '#ffe9a8');
      break;
    case 'hoot':
      s.word(e.x, e.y - 60, 'HOO!', '#fff');
      break;
    case 'flap':
      s.shake = 6;
      break;
    case 'zip':
      s.burst(e.x, e.y, 8, { c: ['#fff', '#ffd45e'], s: 220, z: 5 });
      break;
    case 'rumble':
      s.shake = Math.max(s.shake, 9);
      if (!w.rum || clock - w.rum > 12) s.word(p.x, p.y - 150, 'Rrrrrumble', '#fff');
      w.rum = clock;
      break;
    case 'slam2':
      s.shake = 13;
      s.burst(e.x, e.y, 18, { c: ['#fff6d8', '#cabf9f'], s: 380, a: -1.57, w: 2.8, z: 9 });
      if (!w.hintD) {
        w.hintD = true;
        line('biscuit', 'The ground is too hard there. It would get stuck in soft dust!');
      }
      break;
    case 'baa':
      s.burst(e.x, e.y - 30, 7, { c: '#fff', s: 180, z: 8, len: 0.4 });
      s.word(e.x, e.y - 60, ['Baa!', 'Baaa!', 'Beh!'][Math.floor(clock * 7) % 3], '#fff');
      break;
    case 'poof':
    case 'fluff':
      s.burst(e.x, e.y + 10, 9, { c: ['#fff', '#dbe6fb'], s: 160, g: 60, z: 11, len: 0.5, r: 60 });
      break;
    case 'zap':
      if (Math.abs(e.x - p.x) < 700) {
        s.shake = Math.max(s.shake, 6);
        s.burst(e.x, e.y, 12, { c: ['#fffbe6', '#ffd45e'], s: 380, a: -1.57, w: 3, z: 6 });
      }
      break;
    case 'sneeze':
      s.shake = 12;
      s.word(e.x, e.y - 60, 'A-A-ATCHOO!', '#fff');
      break;
    case 'yawn':
      s.word(e.x, e.y - 40, 'Yaaawn', '#cfe4ff');
      break;
    case 'rap':
      s.shake = 3;
      s.burst(e.x, e.y, 6, { c: GOLD, s: 180, z: 5 });
      break;
    case 'appear':
      s.burst(e.x, e.y - 30, 24, { c: GOLD, s: 340, z: 8, len: 0.8 });
      break;
    case 'opened':
      s.smashed(e.x);
      s.shake = 12;
      s.burst(e.x, e.y, 5, { c: ['#9a90ad', '#b8afc8'], s: 240, z: 9, r: 30, len: 0.8 });
      break;
    case 'lever':
      s.shake = 6;
      s.burst(e.x, e.y, 10, { c: WET, s: 260, z: 7 });
      s.word(e.x, e.y - 50, e.high ? 'In it comes!' : 'Out it goes!', '#bff0f5');
      break;
    case 'again':
      s.chunks.clear();
      break;
    case 'calm':
      foe.hidden = true;
      clinks = 0;
      music.at('play');
      s.says = [];
      break;
    case 'shut':
      if (w.door?.to) {
        pass(w.door.to);
        break;
      }
      s.shake = 5;
      setTimeout(() => {
        if (mode === 'play' || (pals.live && mode !== 'end')) finish();
      }, 650);
      break;
    case 'empty':
      s.burst(e.x, e.y, 3, { c: '#e9fdff', s: 60, g: -40, z: 3, len: 0.3 });
      break;
  }
}

/* ---------- numbers on top ---------- */
const icon = (n, H) => {
  const s = stage.pics[n],
    c = document.createElement('canvas'),
    q = H / s.h;
  c.width = s.c.width;
  c.height = s.c.height;
  c.style.height = `${H}px`;
  c.style.width = `${s.w * q}px`;
  c.getContext('2d').drawImage(s.c, 0, 0);
  return c;
};
function numbers() {
  const p = me(),
    b = w.boss,
    key = [p.hearts, p.max, p.shells, w.got.pearls.size, p.ammo, p.clip, b?.hp, b?.full].join();
  if (key === drawn) return;
  const old = drawn.split(',');
  drawn = key;
  const some = (n, k, on, off, H) =>
    Array.from({ length: k }, (_, i) => {
      const c = icon(i < n ? on : off, H);
      if (i >= n && on === off) c.className = 'out';
      return c;
    });
  stats.replaceChildren(
    ...(p.easy
      ? []
      : [
          h(
            'span',
            { class: +old[0] > p.hearts ? 'hurt' : '', role: 'img', 'aria-label': `${p.hearts} hearts` },
            ...some(p.hearts, p.max, 'heart', 'noheart', 34),
          ),
        ]),
    h('span', {}, icon('shell', 32), h('b', {}, String(p.shells))),
    h('span', { role: 'img', 'aria-label': `${w.got.pearls.size} pearls` }, ...some(w.got.pearls.size, level.pearls, 'pearl', 'pearl', 28)),
    ...(p.easy ? [] : [h('span', { role: 'img', 'aria-label': `${p.ammo} bubbles` }, ...some(p.ammo, p.clip, 'bubble', 'bubble', 28))]),
  );
  if (b) {
    const all = b.full || CLAUDE.hp,
      n = all / 3;
    foe.replaceChildren(
      theBoss().name,
      h(
        'div',
        { role: 'img', 'aria-label': `${b.name}: ${b.hp} of ${all}` },
        ...[2, 1, 0].map((i) => h('i', { style: `--v:${Math.max(0, Math.min(1, (b.hp - i * n) / n))}` })),
      ),
    );
  }
}

/* ---------- the clock ---------- */
// The rules run 120 times a second. The picture shows the moment in between, so it is smooth on any screen.
const movers = () => [...w.players, ...w.things, ...w.shots, ...(w.boss ? [w.boss] : [])];
const running = () => mode === 'play' || (pals.live && !inCove());
function advance(dt, joy) {
  const play1 = mode === 'play',
    p = me();
  p.away = pals.live && !play1 && mode !== 'end' && !w.over;
  left += dt;
  while (left >= DT && running()) {
    left -= DT;
    if (left < DT)
      for (const o of movers()) {
        o.px = o.x;
        o.py = o.y;
      }
    if (w.froze <= 0 && !w.over) clock += DT;
    w.step([w.over || !play1 ? {} : hands(joy)]);
    if (level.home) {
      const q = me(),
        a = stage.cam.x + 34,
        z = stage.cam.x + stage.vw - 34;
      if (q.x < a || q.x > z) {
        q.x = Math.max(a, Math.min(z, q.x));
        q.vx = 0;
      }
    }
    tapped.clear();
  }
  const ev = w.events.splice(0);
  pals.note(ev);
  for (const e of ev) react(e);
  pals.tick(dt);
}
// How many pictures a second are worth drawing? A game on hold needs almost none, a film hides it completely, and home needs fewer when nobody has touched anything for a while.
let touched = 0;
for (const e of ['pointerdown', 'pointermove', 'keydown', 'wheel'])
  addEventListener(e, () => (touched = performance.now()), { capture: true, passive: true });
const pictures1 = (now) => {
  if (pals.live) return mode === 'film' ? 20 : 60;
  if (mode === 'film') return 2;
  if (mode === 'pause' || mode === 'things') return 4;
  if (stage.pad || held.size) touched = now;
  return inCove() && now - touched > 8000 ? 30 : 60;
};
function frame(now) {
  requestAnimationFrame(frame);
  if (!w || !stage.pics || now - last < 1000 / pictures1(now) - 4) return;
  let dt = last ? (now - last) / 1000 : 0;
  last = now;
  if (dt > 0.1) dt = 0.1;
  if (dt <= 0) return;
  const joy = pads();
  stage.thumbs = touching();
  stage.wide = !!w.locked;
  if (inCove() && mode === 'play' && level.tall !== upright()) {
    level = LEVELS.cove = cove(upright(), doors);
    start();
  }
  if (stage.size()) redress();
  if (mode === 'play' && pictures1(now) === 60) pace(dt);
  if (running()) {
    const m = mode;
    advance(dt, joy);
    if (m === 'play' && mode !== 'play' && !pals.live) return;
  }
  const k = running() ? left / DT : 1,
    all = movers(),
    real = all.map((o) => [o.x, o.y]);
  for (const o of all)
    if (o.px !== undefined && Math.hypot(o.x - o.px, o.y - o.py) < 60) {
      o.x = o.px + (o.x - o.px) * k;
      o.y = o.py + (o.y - o.py) * k;
    }
  const p = me(),
    b = stage.pal;
  const still = (mode === 'pause' || mode === 'things') && !running();
  stage.many = pals.size;
  stage.voices = pals.on && ((stage.t * 60) | 0) % 6 === 0 ? pals.talking : stage.voices;
  if (!still) {
    const big = level.big || 1,
      lead = p.easy && !pals.live && mode === 'play' ? way(p, dt) : null,
      up = p.carried && !w.upside,
      tx = lead ? lead.x : up ? p.x - p.face * 6 : p.x - p.face * 66 * big,
      ty = lead
        ? lead.y - 40 + Math.sin(stage.t * 5) * 12
        : up
          ? p.y + 16
          : (w.upside ? w.H * 48 - p.y + 208 * big : p.y) - (p.wet ? 74 : 104) * big + Math.sin(stage.t * 2.4) * 8;
    const q = up && !lead ? 16 : 5;
    b.x += (tx - b.x) * (1 - Math.exp(-dt * q));
    b.y += (ty - b.y) * (1 - Math.exp(-dt * q));
    if (up && !lead) b.face = p.face;
    else if (lead) b.face = lead.x > p.x ? 1 : -1;
    else if (Math.abs(p.x - b.x) > 20) b.face = p.x > b.x ? 1 : -1;
    stage.follow(w, p, dt);
  }
  stage.draw(w, p, still ? 0 : dt);
  all.forEach((o, i) => {
    [o.x, o.y] = real[i];
  });
  if (running() && mode !== 'end') numbers();
  rest(p, mode === 'play' ? dt : 0);
}
// The littlest one does not know where to go? Biscuit swims ahead, and shows her.
let lost = 0,
  best = 1e9,
  ahead = null,
  called = 0;
function way(p, dt) {
  if (w.boss || w.over || inCove() || w.upside) {
    lost = 0;
    best = 1e9;
    return (ahead = null);
  }
  if (((stage.t * 60) | 0) % 12 === 0 || !ahead) {
    const q = w.lead(p, 5);
    if (!q) return (ahead = null);
    if (q.far < best - 1) {
      best = q.far;
      if (lost < 90) lost = 0;
      else lost = 1.8;
    }
    if (q.far > best + 40) best = q.far;
    ahead = q;
  }
  lost += dt;
  if (lost < 3) return null;
  if (stage.t - called > 14) {
    called = stage.t;
    tell('This way!');
  }
  return ahead;
}
// When she has been standing still for half a minute, her tail starts to dance. Somebody may be watching.
function rest(p, dt) {
  still = dt && p.state === 'idle' && p.ground && !w.over && !w.boss && Math.abs(p.vx) < 5 ? still + dt : dt ? 0 : still;
  stage.party = still > 30 && (still - 30) % 45 < 12;
  if (still < 33 || inCove() || trip.seen) return;
  if (w.guest && Math.abs(w.guest.x - p.x) < 420) {
    trip.seen = true;
    count('ballet');
  } else if (w.things.some((o) => o.who === 'kevin' && Math.hypot(o.x - p.x, o.y - p.y) < 170)) {
    trip.seen = true;
    count('kevin');
  }
}
// If this computer cannot keep up, draw a little less sharply. Speed matters more than sharpness here.
let slowly = 0,
  counted = 0;
function pace(dt) {
  counted++;
  if (dt > 0.021) slowly++;
  if (counted < 150) return;
  const sharp = Math.min(stage.sharp || 2, window.devicePixelRatio || 1);
  if (slowly > 75 && sharp > 1) {
    prog.fine = stage.sharp = Math.max(1, sharp - 0.5);
    keep();
  }
  slowly = counted = 0;
}
let redraw = null;
function redress() {
  clearTimeout(redraw);
  redraw = setTimeout(
    async () => {
      if (Math.abs((stage.drawnAt || 0) - stage.k) / stage.k < 0.08) return;
      stage.drawnAt = stage.k;
      [stage.pics] = await Promise.all([pictures(stage.k * 1.05), dress()]);
      drawn = '';
    },
    stage.pics ? 250 : 0,
  );
}

// Home takes a moment to paint.
if (matchMedia('(pointer: coarse)').matches) thumbs(true);
stage.thumbs = touching();
stage.sharp = prog.fine;
stage.size();
stage.drawnAt = stage.k;
const came = (() => {
  try {
    const f = sessionStorage.getItem('mermaid-from');
    sessionStorage.removeItem('mermaid-from');
    return f;
  } catch {
    return null;
  }
})();
start(came ? doorTo(came) : null);
mode = 'play';
stats.hidden = true;
recount();
host.classList.add('dim');
await Promise.all([document.fonts.load('700 19px Andika'), document.fonts.load("800 27px 'Sansita Swashed'")]).catch(() => {});
[stage.pics] = await Promise.all([pictures(stage.k * 1.05), dress()]);
requestAnimationFrame(frame);
requestAnimationFrame(() => host.classList.remove('dim'));
export const peek = {
  get w() {
    return w;
  },
  get pals() {
    return pals;
  },
  stage,
  get mode() {
    return mode;
  },
  enter,
};
{
  let code = null;
  try {
    code = sessionStorage.getItem('mermaid-play-join');
    sessionStorage.removeItem('mermaid-play-join');
  } catch {
    /* she can type the words */
  }
  pals.begin(code);
  setTimeout(cats, 1600);
}
globalThis.__pass = pass;
globalThis.__w = () => w;
if (location.hash === '#debug') {
  history.replaceState(history.state, '', location.pathname + location.search);
  setTimeout(() => secret(resume), 900);
}
