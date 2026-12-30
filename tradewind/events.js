// What happens on the way. w: how likely, given where she is. go: what comes of it; it returns the text. days: below zero, the ship is held up.
// x: { c: captain, v: voyage, lat, lon, day (of the year), out (days at sea), hands, r (a die) }
import { yearDay, PORTS } from './world.js';
import { miles } from './route.js';
import { shift } from './wind.js';
import { newsItem } from './market.js';
import { aid, helper, POWERS } from './reef.js';
import { shipOf, hullOf, take, add } from './captain.js';
const pick = (x, L) => L[Math.floor(x.r() * L.length)],
  between = (x, a, b) => a + x.r() * (b - a),
  has = (x, k) => x.c.crew.includes(k),
  many = (n, a, b = a + 's') => (n === 1 ? `one ${a}` : `${n} ${b}`);
const hit = (x, n) => {
    // bigger ships take harder knocks
    n = Math.round(n * (hullOf(x.c) / 70));
    x.c.hull = Math.max(1, x.c.hull - n);
    return n;
  },
  ill = (x, n) => (x.c.sick = Math.min(x.hands, x.c.sick + n)),
  late = (x, d) => (x.v.held += d),
  smash = (x, k) => {
    let n = 0;
    if (aid(x.c, 'soft') && (x.c.goods.glass || x.c.goods.porcelain)) return ` ${helper(x.c, 'soft')} has caught every single plate.`;
    for (const g of ['glass', 'porcelain']) if (x.c.goods[g]) n += take(x.c, g, Math.ceil(x.c.goods[g].n * k));
    return n
      ? ` ${n === 1 ? 'One crate' : `${n} crates`} of ${x.c.goods.glass || !x.c.goods.porcelain ? 'fine things' : 'porcelain'} did not survive.`
      : '';
  };
// Who in the mini reef had a hand in it?
const by = (x, power) => (aid(x.c, power) ? ` ${helper(x.c, power)} ${POWERS[power].on}` : ''),
  less = (x) => 1 - 0.2 * Math.min(4, aid(x.c, 'storm'));
const belt = (x) => x.lat - shift(x.day) * 0.8;
// Where the storms are, and when.
export const stormy = (x) => {
  const m = (x.day + 15) / 30.4,
    summer = m > 6 && m < 11,
    south = m < 4 || m > 11.5;
  let k = Math.abs(x.lat) > 36 ? 1 : 0.15;
  if (summer && x.lat > 9 && x.lat < 34 && ((x.lon > -92 && x.lon < -45) || (x.lon > 112 && x.lon < 160))) k = 2.6; // hurricanes and typhoons
  if (south && x.lat < -9 && x.lat > -28 && ((x.lon > 45 && x.lon < 95) || (x.lon > 145 && x.lon < 200))) k = 1.8;
  if (x.lat < -45) k = 2;
  return k;
};
// Somebody wants to stay. When she lands, a gull takes it over to Merpal.
export const gift = (c, pal) => (c.gifts = [...(c.gifts || []), pal]);
// Far away from here, and nowhere that she has been, if there is such a place.
const lostHarbor = (x) => {
  const L = Object.keys(PORTS)
      .filter((p) => !PORTS[p].hidden && p !== x.v.to && p !== x.c.at)
      .map((p) => [p, miles(x.lon, x.lat, ...PORTS[p].at)])
      .filter(([, d]) => d > 1800 && d < 7000),
    fresh = L.filter(([p]) => !x.c.been[p]);
  return pick(x, fresh.length ? fresh : L)[0];
};
export const degrees = (p) => {
  const [x, y] = PORTS[p].at;
  return `${Math.round(Math.abs(y))}° ${y < 0 ? 'south' : 'north'}, ${Math.round(Math.abs(x))}° ${x < 0 ? 'west' : 'east'}`;
};
export const EVENTS = {
  storm: {
    title: 'A storm',
    pic: 'storm',
    w: (x) => 2.2 * stormy(x),
    text: (x) =>
      pick(x, [
        'The sky has the color of an old bruise. The waves are taller than the ship.',
        'The wind has stopped singing and started to scream.',
        'A wall of rain is coming. Behind it is another wall.',
      ]) + (Math.abs(x.lat) < 34 ? ' At this time of the year they are the worst here.' : ''),
    options: [
      {
        label: 'Take in the sails and wait',
        go: (x) => {
          const d = between(x, 1.5, 3.5),
            n = hit(x, between(x, 4, 9) * less(x));
          late(x, d);
          return `Everybody below, hatches shut. It takes ${Math.round(d)} days, and ${n} points off the hull. Nobody slept, but everybody is here.${by(x, 'storm')}`;
        },
      },
      {
        label: 'Run before the wind',
        go: (x) => {
          const n = hit(x, between(x, 9, 24) * less(x));
          x.v.d += between(x, 180, 420);
          return `She flies! In one night you get as far as in two days. Then something cracks: ${n} points off the hull.${by(x, 'storm')}${smash(x, 0.25)}`;
        },
      },
    ],
  },
  calm: {
    title: 'No wind at all',
    pic: 'calm',
    w: (x) => (Math.abs(belt(x) - 0) < 5 ? 3.2 : Math.abs(Math.abs(belt(x)) - 30) < 3 ? 1.4 : 0),
    text: (x) =>
      Math.abs(belt(x)) < 6
        ? 'The sea is a mirror. These are the doldrums: near the equator the hot air goes straight up, and nobody down here gets any wind.'
        : 'The sails hang like laundry. Between the trade winds and the westerlies there is often nothing.',
    options: [
      {
        label: 'Wait for wind',
        go: (x) => {
          const d = between(x, 3, 8) / (1 + aid(x.c, 'calm'));
          late(x, d);
          return `You learn to play the spoons. After ${many(Math.max(1, Math.round(d)), 'day')}, a little breeze.${by(x, 'calm')}`;
        },
      },
      {
        label: 'Get into the boats and pull',
        go: (x) => {
          const d = between(x, 1, 2.5);
          late(x, d);
          x.c.stores.food = Math.max(0, x.c.stores.food - x.hands / 14);
          ill(x, x.r() < 0.4 ? 1 : 0);
          return 'Everybody rows, and the ship follows like a very big dog. It works! They are hungry now, and they eat double.';
        },
      },
    ],
  },
  rats: {
    title: 'Something is eating the biscuits',
    pic: 'rat',
    w: (x) => (x.c.cat || x.c.stores.food < 2 ? 0 : 1.1),
    text: () => 'Little teeth marks. Little footprints. Little burps, at night.',
    options: [
      {
        label: 'Hunt them with a net',
        go: (x) => {
          const n = Math.min(x.c.stores.food, 0.5 + x.r() * x.c.stores.food * 0.16);
          x.c.stores.food -= n;
          late(x, 0.4);
          return `You catch two boots and a sailor. The rats had about ${n < 1 ? 'half a barrel' : many(Math.round(n), 'barrel')}. A ship’s cat would help.`;
        },
      },
      {
        label: 'Hang the food from the ceiling',
        go: (x) => {
          const n = x.c.stores.food * 0.07;
          x.c.stores.food -= n;
          return x.r() < 0.6
            ? 'They look up, and give up. Hardly anything is gone.'
            : 'It turns out that rats can climb. Still, it slows them down.';
        },
      },
    ],
  },
  cat: {
    title: 'A stowaway',
    pic: 'cat',
    w: (x) => (x.c.cat ? 0 : 0.7),
    text: () => 'Somebody is asleep in the coil of rope: a cat, orange, one ear and a half. She was not on the crew list.',
    options: [
      {
        label: 'Put her on the crew list',
        go: (x) => {
          x.c.cat = 1;
          return 'Position: rats. Pay: fish. From now on, nobody eats your biscuits but you.';
        },
      },
      {
        label: 'Tell her she has to get off at the next harbor',
        go: (x) => {
          x.c.cat = 1;
          return 'She listens. She yawns. She has decided to stay. From now on, there are no more rats.';
        },
      },
    ],
  },
  barrel: {
    title: 'Something floats out there',
    pic: 'barrel',
    w: () => 1,
    text: () => 'A barrel, all alone. It bobs. It could be anything.',
    options: [
      {
        label: 'Fish it out',
        go: (x) => {
          late(x, 0.3);
          const k = x.r();
          if (k < 0.3) {
            x.c.stores.food += 1;
            return 'Biscuits! Dry ones. One barrel of food more.';
          }
          if (k < 0.5) {
            x.c.stores.fruit += 1;
            return 'Lemons, still good. One crate more.';
          }
          if (k < 0.72) {
            const g = pick(x, ['cinnamon', 'tea', 'coffee', 'sugar', 'pepper']);
            add(x.c, g, 1);
            return `It is full of ${g}. One crate, for nothing!`;
          }
          return 'An octopus lives in it. She is very angry, and then she is very friendly, and then she wants to go home.';
        },
      },
      { label: 'Sail on', go: () => 'It gets smaller and smaller. You will always wonder.' },
    ],
  },
  bottle: {
    title: 'A message in a bottle',
    pic: 'bottle',
    w: () => 0.9,
    text: (x) => {
      const k = Math.floor(x.c.day / 34) + 1 + Math.floor(x.r() * 2);
      let n = newsItem(x.c.seed, k);
      if (n.lie) n = newsItem(x.c.seed, k + 1);
      x.v.tip = n;
      x.c.tips = [...(x.c.tips || []).filter((q) => q !== n.k), n.k].slice(-4);
      return n.lie ? '“Help, I am stuck in a bottle factory.”' : `Somebody writes: “Remember my words. ${n.text}”`;
    },
    options: [
      {
        label: 'Remember it',
        go: (x) => (x.v.tip.lie ? 'Not very useful, but nice handwriting.' : 'It is in your notebook now, in the harbor office.'),
      },
    ],
  },
  // Far south, somebody very small and very hungry. It has to be planned: the fish comes from the other end of the world.
  leviathumb: {
    title: 'The terror of the deep',
    pic: 'levi',
    once: true,
    w: (x) => (x.lat < -30 && x.c.trips > 1 ? 2.2 : 0),
    text: (x) =>
      `Three humps rise out of the waves, and a terrible head! The terrible head comes up to your knee. “ROAR,” it says, and looks at your cargo${x.c.goods.cod ? ', and its eyes get very big: dried cod!' : '. It sniffs. “No dried cod?” it says, and sighs. Its stomach roars better than it does.'}`,
    options: [
      {
        label: 'Give it three crates of dried cod',
        need: (x) => ((x.c.goods.cod?.n || 0) < 3 ? 'You do not have that much dried cod' : null),
        go: (x) => {
          take(x.c, 'cod', 3);
          gift(x.c, 'leviathumb');
          return 'It eats the fish, the crates and one of the lids. Then it follows you, singing. This is Leviathumb, and it thinks that you are its captain now.';
        },
      },
      {
        label: 'Act very scared',
        go: (x) => {
          x.c.told = x.c.told.filter((k) => k !== 'leviathumb');
          return 'It is so happy! It swims off to tell somebody. You will probably see it again around here.';
        },
      },
    ],
  },
  // Somebody small who needs a captain. Where it wants to go, it says in degrees, so she has to look at the lines on the chart.
  nautilost: {
    title: 'Bonk',
    pic: 'nautilus',
    once: true,
    w: (x) => (x.c.trips > 1 && !x.c.naut ? 2.4 : 0),
    text: (x) => {
      x.v.naut = lostHarbor(x);
      return `Something bumps into the ship, says sorry, and bumps into it again. It is a nautilus with a map, upside down. “I am Nautilost. I have to be at ${degrees(x.v.naut)}. Is this it?” It is not.`;
    },
    options: [
      {
        label: 'Come aboard, I have a chart',
        go: (x) => {
          x.c.naut = { to: x.v.naut };
          return `It sits down on your compass. The numbers are written in your log. On the chart, look for the lines: so far north or south, and so far east or west.`;
        },
      },
      {
        label: 'Turn the map around for it',
        go: (x) => {
          x.c.told = x.c.told.filter((k) => k !== 'nautilost');
          return 'It thanks you, and swims off in exactly the wrong direction. You will probably see it again.';
        },
      },
    ],
  },
  lost: {
    title: 'Where are we?',
    pic: 'stars',
    w: (x) => (x.c.parts.chrono || aid(x.c, 'way') || x.out < 12 ? 0 : 1.8),
    text: () =>
      'How far north you are, the stars tell you. How far east, nobody knows for sure. For that you would need a clock that still shows the time at home.',
    options: [
      {
        label: 'Trust my guess',
        go: (x) => {
          if (x.r() < 0.5)
            return 'You guess, you hope, and there it is, the right seabird on the right rock. Nobody needs to know that it was a guess.';
          const d = between(x, 4, 9);
          late(x, d);
          return `You were off by hundreds of miles. It takes ${Math.round(d)} days to find out and to come back.`;
        },
      },
      {
        label: 'Go to the right latitude first, then straight along it',
        go: (x) => {
          late(x, 2.6);
          return 'It is longer, but you cannot miss it. That is how it was done for hundreds of years. About three days more.';
        },
      },
    ],
  },
  ice: {
    title: 'Ice in the fog',
    pic: 'ice',
    w: (x) => (x.lat < -46 || (x.lat > 42 && x.lon < -35 && x.lon > -62 && x.day > 60 && x.day < 210) ? 2 : 0),
    text: () => 'White fog, and in it something whiter. Most of an iceberg is under the water, where you cannot see it.',
    options: [
      {
        label: 'Slow down, somebody at the front with a lantern',
        go: (x) => {
          late(x, between(x, 1.2, 2.6));
          return '“Left. Left! LEFT!” Two days like this, and then the sun comes out.';
        },
      },
      {
        label: 'Straight on, we are late',
        go: (x) => {
          if (x.r() < 0.55) return 'A white wall slides by, close enough to lick. Tally did lick it.';
          return `It sounds like a giant biting into a carrot. ${hit(x, between(x, 18, 34))} points off the hull.`;
        },
      },
    ],
  },
  fever: {
    title: 'Fever',
    pic: 'sick',
    w: (x) => (x.out > 6 ? 0.9 : 0.2),
    text: (x) => {
      x.v.n = 1 + Math.floor(x.r() * (1 + x.hands / 5));
      return `${x.v.n === 1 ? 'A sailor is' : `${x.v.n} sailors are`} hot and see talking fish. ${has(x, 'doctor') ? 'The doctor rolls up her sleeves.' : 'There is no doctor on board.'} Whoever is sick cannot work, and the ship gets slower.`;
    },
    options: [
      {
        label: 'Rest for two days, with soup for everybody',
        go: (x) => {
          late(x, 2);
          x.c.stores.food = Math.max(0, x.c.stores.food - 0.3);
          ill(x, has(x, 'doctor') ? 0 : x.r() < 0.35 ? 1 : 0);
          return 'Sleep, soup, and clean blankets. That is most of what a doctor does, too.';
        },
      },
      {
        label: 'Sail on',
        go: (x) => {
          ill(x, has(x, 'doctor') ? Math.ceil(x.v.n / 2) : x.v.n);
          return has(x, 'doctor')
            ? 'The doctor keeps them apart from the others, so nobody else gets it.'
            : 'They lie in their hammocks and give orders to the talking fish.';
        },
      },
    ],
  },
  worms: {
    title: 'Shipworms',
    pic: 'worm',
    w: (x) => (x.c.parts.copper || aid(x.c, 'hull') || Math.abs(x.lat) > 28 ? 0 : 1),
    text: () => 'They are not worms, they are clams, and they eat ships. In warm water they love it. The bottom has holes like a cheese.',
    options: [
      {
        label: 'Mend it with a crate of timber',
        need: (x) => (x.c.goods.timber?.n >= 1 ? null : 'You have no timber'),
        go: (x) => {
          take(x.c, 'timber', 1);
          late(x, 0.6);
          return 'New planks, a lot of tar. As good as new.';
        },
      },
      {
        label: 'Pump, day and night',
        go: (x) => {
          if (has(x, 'carpenter')) return 'The carpenter shakes her head at you, goes down, and mends it with a chair.';
          late(x, 1.6);
          return `Everybody pumps, and sings to it. ${hit(x, between(x, 7, 13))} points off the hull. A copper bottom would stop them.`;
        },
      },
    ],
  },
  fish: {
    title: 'The water is boiling with fish',
    pic: 'fish',
    w: () => 0.9,
    text: () => 'Thousands of them, silver, all going the same way. They look delicious. As a mermaid you know a few of them by name.',
    options: [
      {
        label: 'Ask politely, and fish for a day',
        go: (x) => {
          const n = Math.round(between(x, 1, 2.6 + x.c.ship));
          late(x, 1);
          x.c.stores.food += n;
          return `You take the ones that nobody likes. ${n === 1 ? 'One barrel' : `${n} barrels`} of food more.`;
        },
      },
      { label: 'Say hello and sail on', go: () => 'They say hello back. It takes a while.' },
    ],
  },
  dolphins: {
    title: 'Dolphins!',
    pic: 'dolphin',
    w: () => 0.7,
    text: () => 'They ride on the wave in front of the ship and laugh at how slow you are.',
    options: [
      {
        label: 'Race them',
        go: (x) => {
          x.v.d += between(x, 60, 180);
          return 'You lose. But you lose so fast that you gain a day.';
        },
      },
      {
        label: 'Ask them for the way',
        go: (x) => {
          x.v.d += between(x, 30, 90);
          return 'They know a current that is on no map. It saves you a few hours.';
        },
      },
    ],
  },
  glow: {
    title: 'The sea is glowing',
    pic: 'glow',
    w: (x) => (Math.abs(x.lat) < 40 ? 0.5 : 0),
    once: true,
    text: () =>
      'Every wave has a blue edge of light, and behind the ship is a glowing road. They are tiny living things. They light up when somebody bumps into them.',
    options: [
      { label: 'Write your name in the water', go: () => 'It stays for three seconds. Best thing you ever wrote.' },
      {
        label: 'Wake everybody up',
        go: (x) => ((x.c.sick = Math.max(0, x.c.sick - 1)), 'The whole crew hangs over the side. Even the sick ones feel better.'),
      },
    ],
  },
  line: {
    title: 'The equator',
    pic: 'party',
    w: (x) => (Math.abs(x.lat) < 2.2 ? 60 : 0),
    once: true,
    text: () =>
      'You cross the line for the first time. Old custom: the oldest sailor puts on a beard of rope and plays the King of the Sea. Everybody who is new gets a bucket of water.',
    options: [
      {
        label: 'Take the bucket',
        go: (x) => (
          (x.c.sick = 0),
          'You are a mermaid. It is the least wet you have been all week. Everybody cheers, and nobody feels sick any more.'
        ),
      },
      { label: 'Throw the bucket', go: () => 'Rank has its privileges. The King of the Sea is soaking wet.' },
    ],
  },
  dateline: {
    title: 'Today is yesterday',
    pic: 'stars',
    w: (x) => (Math.abs(Math.abs(x.lon) - 180) < 4 ? 60 : 0),
    once: true,
    text: () => 'Here is the date line. Whoever crosses it going east gets the same day twice. Going west, a day is gone.',
    options: [
      { label: 'I want two birthdays', go: () => 'Tally notes: “The captain has asked for two birthdays. Under review.”' },
      {
        label: 'Where does the day go?',
        go: () => 'Nowhere. It was only that the sun started its day somewhere else. Think about it until your head hurts.',
      },
    ],
  },
  horn: {
    title: 'Cape Horn',
    pic: 'storm',
    w: (x) => (x.lat < -53 && x.lon > -82 && x.lon < -58 && !x.v.horn ? 90 : 0),
    text: () =>
      'The bottom of South America. Nothing stops the wind here, all the way around the world. Sailors who made it were allowed to wear a gold ring in one ear.',
    options: [
      {
        label: 'Hide behind an island until it gets better',
        go: (x) => {
          x.v.horn = 1;
          x.c.horn = 1;
          late(x, between(x, 4, 8));
          return `A week of penguins. Then a gray, quiet morning, and you slip around. ${hit(x, between(x, 4, 8))} points off the hull.`;
        },
      },
      {
        label: 'Go for it',
        go: (x) => {
          x.v.horn = 1;
          x.c.horn = 1;
          return `Waves like houses. Like churches! ${hit(x, between(x, 16, 32))} points off the hull.${smash(x, 0.35)} And then you are around.`;
        },
      },
    ],
  },
  meet: {
    title: 'A ship on the horizon',
    pic: 'ship',
    w: () => 0.8,
    text: (x) => {
      x.v.cost = 26 + 4 * x.c.ship;
      return `“Ahoy! Do you need anything?” She has food to spare, for ${x.v.cost} coins a barrel. That is steep, but there is no other shop out here.`;
    },
    options: [
      {
        label: 'Buy two barrels',
        need: (x) => (x.c.coins < x.v.cost * 2 ? 'Not enough coins' : null),
        go: (x) => {
          x.c.coins -= x.v.cost * 2;
          x.c.trip.stores += x.v.cost * 2;
          x.c.stores.food += 2;
          return 'They throw them over. One almost hits Tally.';
        },
      },
      { label: 'Only wave', go: () => 'You both wave for quite a long time. It is a slow kind of goodbye.' },
    ],
  },
  guest: {
    title: 'The guest has a wish',
    pic: 'guest',
    w: (x) => (x.c.jobs.some((j) => j.kind === 'guest') ? 1.3 : 0),
    text: (x) => {
      const j = x.c.jobs.find((q) => q.kind === 'guest');
      x.v.guest = j.id;
      return `You have ${j.what} on board. “Could the sea please be a little less wavy?”`;
    },
    options: [
      {
        label: '“I will see what I can do.”',
        go: (x) => {
          const j = x.c.jobs.find((q) => q.id === x.v.guest);
          if (j) j.pay += 15;
          return 'You go out, look strict, and come back. By luck, the waves are smaller. That is worth 15 coins extra.';
        },
      },
      {
        label: '“That is extra.”',
        go: (x) => (x.r() < 0.5 ? ((x.c.coins += 10), 'You get 10 coins. The waves stay the same.') : 'You get a look.'),
      },
    ],
  },
  // These come when it is time for them, not by chance.
  scurvy: {
    title: 'Scurvy',
    pic: 'sick',
    w: () => 0,
    text: () =>
      'Sore gums, wobbly teeth, old wounds that open again. It is not catching. It comes when nobody has had anything fresh for too long: no lemons, no cabbage, nothing.',
    options: [
      {
        label: 'Look for an island with fruit',
        go: (x) => {
          late(x, between(x, 3, 6));
          x.c.bare = 12;
          x.c.sick = Math.max(0, x.c.sick - 2);
          return 'Coconuts, limes, and something purple. Within a few days everybody can bite again.';
        },
      },
      { label: 'Go on, we are nearly there', go: (x) => (ill(x, 1), 'One more hammock is full. Next time: lemons. Or a garden.') },
    ],
  },
  hungry: {
    title: 'The food is gone',
    pic: 'empty',
    w: () => 0,
    text: () => 'The last biscuit has been counted, twice, and then eaten. The crew looks at Tally in a way that Tally does not like.',
    options: [
      {
        label: 'Stop, and fish',
        go: (x) => {
          late(x, 3);
          x.c.stores.food += x.hands / 5;
          return 'Three days, and there is something in the pot. Not much, but it moves. Moved.';
        },
      },
      {
        label: 'Go on, hungry',
        go: (x) => (
          ill(x, Math.ceil(x.hands / 4)),
          'Belts are cooked. Belts are tasted. Belts are put back on. Some are too weak to work.'
        ),
      },
    ],
  },
};
export const yday = yearDay;
export { shipOf };
