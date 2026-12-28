// Eight more stories for the little theater. Each one is a row of pages. ask: what the storyteller wants to know. say: the page itself. act: how it looks. The words come from the language.
import { pic, doing } from './signs.js';
import { WHO, WHERE, THING, SHORT, TALE, IT, FEEL, CURE, HATCH, FALLS, POOP, phrase } from './words.js';
const some = (S, ids) => Object.fromEntries(ids.split(' ').map((k) => [k, S[k]])),
  acts = (ids) => some(SHORT, ids);
export const TALES = [
  {
    id: 'egg',
    cover: () => pic('egg'),
    pages: [
      {
        slot: 'who',
        opts: some(WHO, 'cat pig king monkey princess panda dog grandma'),
        act: (p) => ({ who: p.who, does: 'hug', thing: 'egg' }),
      },
      {
        slot: 'where',
        opts: some(WHERE, 'bed cloud slide moon toilet castle sea hill'),
        act: (p) => ({ who: 'egg', where: p.where, does: 'jump' }),
      },
      { slot: 'in', opts: HATCH, act: (p) => ({ who: 'egg', where: p.where, does: 'turn', thing: p.in }) },
      {
        slot: 'eat',
        opts: some(THING, 'icecream sock booger pizza bed banana undies noodles'),
        act: (p) => ({ who: p.in, does: 'eat', thing: p.eat }),
      },
      {
        slot: 'do',
        opts: acts('dance sing sleep fart fly jump swim spin'),
        act: (p) => ({ who: p.who, friend: p.in, where: p.where, does: p.do }),
      },
    ],
  },
  {
    id: 'smell',
    cover: () => pic('fart'),
    pages: [
      {
        slot: 'where',
        opts: some(WHERE, 'school train castle bath fridge moon car bed'),
        act: (p) => ({ who: 'teacher', where: p.where, does: 'show', thing: 'fart' }),
      },
      { slot: 'a', opts: some(WHO, 'king cat elephant pirate rabbit robot sheep crab'), act: (p) => ({ who: p.a, does: 'spin' }) },
      { slot: 'b', opts: some(WHO, 'pig dog baby shark monkey grandma dino duck'), act: (p) => ({ who: p.b, does: 'jump' }) },
      { slot: 'c', opts: some(WHO, 'princess doctor panda octopus cow whale mermaid frog'), act: (p) => ({ who: p.c, does: 'fart' }) },
      { slot: 'end', opts: acts('fart laugh dance cry fly sleep sneeze fall'), act: (p) => ({ who: p.a, friend: p.b, does: p.end }) },
    ],
  },
  {
    id: 'gift',
    cover: () => doing('hug', 'mom', 'chest'),
    pages: [
      {
        slot: 'who',
        opts: some(WHO, 'baby pig dino cat robot panda horse starfish'),
        act: (p) => ({ who: p.who, friend: 'mom', does: 'jump' }),
      },
      {
        slot: 'thing',
        opts: some(THING, 'poop cake toilet spider flower sock balloon broccoli'),
        act: (p) => ({ who: 'mom', does: 'show', thing: p.thing }),
      },
      { slot: 'does', opts: IT, act: (p) => ({ who: 'mom', does: p.does, thing: p.thing }) },
      { slot: 'feel', opts: FEEL, act: (p) => ({ who: 'mom', does: p.feel }) },
      {
        slot: 'where',
        opts: some(WHERE, 'moon sea castle slide cloud bath cake rocket'),
        act: (p) => ({ who: 'mom', friend: p.who, where: p.where, does: 'dance' }),
      },
    ],
  },
  {
    id: 'race',
    cover: () => doing('ride', 'rabbit', 'melon'),
    pages: [
      { slot: 'a', opts: some(WHO, 'rabbit turtle king pig dog grandma lobster'), act: (p) => ({ who: p.a, does: 'jump' }) },
      { slot: 'b', opts: some(WHO, 'cat baby elephant duck pirate crab panda'), act: (p) => ({ who: p.a, friend: p.b, does: 'spin' }) },
      {
        slot: 'ride',
        opts: some(THING, 'toilet melon cake rocket poop ball banana fish'),
        act: (p) => ({ who: p.a, does: 'ride', thing: p.ride }),
      },
      {
        slot: 'ride2',
        opts: some(THING, 'undies pizza chicken bed egg icecream spider bun'),
        act: (p) => ({ who: p.b, does: 'ride', thing: p.ride2 }),
      },
      { slot: 'win', opts: (p) => ({ [p.a]: WHO[p.a], [p.b]: WHO[p.b], poop: POOP }), act: (p) => ({ who: p.win, does: 'jump' }) },
    ],
  },
  {
    id: 'tummy',
    cover: () => doing('cry', 'monkey'),
    pages: [
      { slot: 'who', opts: some(WHO, 'pig king monkey dino baby cow shark princess'), act: (p) => ({ who: p.who, does: 'cry' }) },
      {
        slot: 'thing',
        opts: some(THING, 'rocket sock balloon spider toilet egg brush ball'),
        act: (p) => ({ who: p.who, does: 'dream', thing: p.thing }),
      },
      { slot: 'cure', opts: CURE, act: (p) => ({ who: p.who, does: p.cure }) },
      {
        slot: 'where',
        opts: some(WHERE, 'moon gramhead toilet sea cake school tree cloud'),
        act: (p) => ({ who: p.thing, where: p.where, does: 'land' }),
      },
      { slot: 'feel', opts: FEEL, act: (p) => ({ who: 'doctor', friend: p.who, does: p.feel }) },
    ],
  },
  {
    id: 'hide',
    cover: () => doing('hug', 'cat', 'grass'),
    pages: [
      { slot: 'who', opts: some(WHO, 'cat elephant frog robot rabbit princess whale monkey'), act: (p) => ({ who: p.who, does: 'spin' }) },
      {
        slot: 'where',
        opts: some(WHERE, 'fridge toilet grass castle bath sea bed train'),
        act: (p) => ({ who: p.who, where: p.where, does: 'sleep' }),
      },
      { slot: 'b', opts: some(WHO, 'dog pirate baby teacher dino duck sheep octopus'), act: (p) => ({ who: p.b, does: 'spin' }) },
      {
        slot: 'thing',
        opts: some(THING, 'poop icecream undies chicken spider money butt pizza'),
        act: (p) => ({ who: p.b, where: p.where, does: 'show', thing: p.thing }),
      },
      { slot: 'do', opts: acts('laugh fart dance jump cry fall burp sleep'), act: (p) => ({ who: p.who, friend: p.b, does: p.do }) },
    ],
  },
  {
    id: 'rainy',
    cover: () => pic('rain'),
    pages: [
      {
        slot: 'who',
        opts: some(WHO, 'grandma duck cat king cow mermaid robot starfish'),
        act: (p) => ({ who: p.who, where: 'grass', does: 'dance' }),
      },
      { slot: 'rain', opts: FALLS, act: (p) => ({ who: p.who, does: 'rained', thing: p.rain }) },
      {
        slot: 'hat',
        opts: some(THING, 'umbrella toilet hat melon pizza cake undies butt'),
        act: (p) => ({ who: p.who, does: 'head', thing: p.hat }),
      },
      {
        slot: 'friend',
        opts: some(WHO, 'pig dog frog panda baby pirate jellyfish horse'),
        act: (p) => ({ who: p.friend, does: 'eat', thing: p.rain }),
      },
      {
        slot: 'do',
        opts: acts('swim sing sleep fart sneeze jump dance fly'),
        act: (p) => ({ who: p.who, friend: p.friend, where: 'cloud', does: p.do }),
      },
    ],
  },
  {
    id: 'night',
    cover: () => pic('bed'),
    pages: [
      {
        slot: 'who',
        opts: some(WHO, 'baby dino king sheep panda monkey dolphin dog'),
        act: (p) => ({ who: p.who, where: 'bed', does: 'jump' }),
      },
      {
        slot: 'thing',
        opts: some(THING, 'sock fish spider dentures cake egg poop ball'),
        act: (p) => ({ who: p.who, where: 'bed', does: 'show', thing: p.thing }),
      },
      {
        slot: 'where',
        opts: some(WHERE, 'moon toilet gramhead sea tree volcano school cloud'),
        act: (p) => ({ who: p.thing, where: p.where, does: 'land' }),
      },
      { slot: 'do', opts: acts('sing dance fart burp sneeze spin jump cry'), act: (p) => ({ who: p.who, where: 'bed', does: p.do }) },
      {
        slot: 'dream',
        opts: some(THING, 'icecream butt rainbow balloon undies pizza money star'),
        act: (p) => ({ who: p.who, where: 'bed', does: 'dream', thing: p.dream }),
      },
    ],
  },
];
for (const t of TALES) {
  t.title = TALE[t.id].title;
  for (const g of t.pages) [g.ask, g.say] = TALE[t.id][g.slot];
}
export const choices = (g, p) => (typeof g.opts === 'function' ? g.opts(p) : g.opts);
// The words of a page or a question, with everything filled in that she has picked so far.
export function fill(t, tale, p) {
  return phrase(
    t.replace(/\{(\w+)\}/g, (_, k) => {
      const g = tale.pages.find((q) => q.slot === k),
        v = choices(g, p)[p[k]];
      return v;
    }),
  );
}
