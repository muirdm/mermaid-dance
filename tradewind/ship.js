// Ships, what can be built into them, and who can be hired. Everything that is built in takes up room that cargo could have. That is the whole trick of it.
// hold: how many crates. hands: how many sailors she needs. best: knots in a good wind. hull: how much she can take. berths: cabins for specialists.
export const SHIPS = [
  { name: 'Sloop', hold: 24, hands: 4, best: 7, hull: 60, berths: 2, guns: 4, price: 0 },
  { name: 'Brig', hold: 52, hands: 7, best: 7.4, hull: 100, berths: 3, guns: 8, price: 2400 },
  { name: 'Bark', hold: 100, hands: 11, best: 7.8, hull: 150, berths: 5, guns: 12, price: 8000 },
  { name: 'Full-rigged ship', hold: 180, hands: 16, best: 8.4, hull: 220, berths: 7, guns: 20, price: 24000 },
];
// The old ship of the great-aunt. Everybody finds a different one. They are worth the same.
export const START = {
  swift: { name: 'The quick one', say: 'Fast, but small', best: 1.13, hold: -4 },
  roomy: { name: 'The roomy one', say: 'Holds a lot, takes her time', best: 0.95, hold: 6 },
  tough: { name: 'The tough one', say: 'Thick planks and two cannons', best: 1, hold: 0, hull: 25, guns: 2 },
};
// room: crates of space. by: the price grows with the ship.
export const PARTS = {
  sails: { name: 'Better sails', say: 'Each set makes her a tenth faster.', max: 3, price: [420, 1100, 2600], room: 0 },
  guns: { name: 'Two cannons', say: 'Pirates think twice. Takes one crate of room.', price: 190, room: 1, many: true },
  planks: { name: 'Thicker planks', say: 'She can take a third more.', max: 2, price: [380, 1200], room: 1 },
  copper: {
    name: 'Copper bottom',
    say: 'No barnacles and no worms: faster, and she wears out half as quickly.',
    max: 1,
    price: [900],
    room: 0,
  },
  garden: { name: 'A small garden', say: 'Lemons and cabbage on deck. Nobody gets scurvy any more.', max: 1, price: [650], room: 4 },
  hens: { name: 'A chicken coop', say: 'Eggs every morning. Food lasts a quarter longer.', max: 1, price: [300], room: 2 },
  icebox: { name: 'An ice room', say: 'Sawdust walls. Ice and fruit last three times as long.', max: 1, price: [540], room: 3 },
  chrono: {
    name: 'A sea clock',
    say: 'It knows what time it is at home. So you always know how far east you are, and never get lost.',
    max: 1,
    price: [780],
    room: 0,
  },
  reef: {
    name: 'A mini reef',
    say: 'A tank full of coral, for a pal from Merpal who wants to come along and help. On bigger ships there is room for two.',
    max: 1,
    price: [380],
    room: 2,
  },
  glass: { name: 'A long spyglass', say: 'You see pirates before they see you, and can slip away.', max: 1, price: [460], room: 0 },
};
export const CREW = {
  cook: { name: 'Cook', say: 'Makes the same food last a fifth longer, and tells you how much to buy.', pay: 2 },
  doctor: { name: 'Doctor', say: 'Sick sailors get well three times as fast.', pay: 3 },
  carpenter: { name: 'Carpenter', say: 'Repairs the ship at sea, with timber or without.', pay: 3 },
  navigator: { name: 'Navigator', say: 'Finds the way with the best wind.', pay: 4 },
  gunner: { name: 'Gunner', say: 'The cannons are ready twice as fast.', pay: 3 },
  clerk: { name: 'Clerk', say: 'Bargains. You buy and sell a little better everywhere.', pay: 3 },
};
// What she needs on the way. room: how much of a crate it takes.
export const STORES = {
  food: { name: 'Food and water', one: 'barrel', price: 9, room: 1, say: 'One barrel feeds one sailor for 40 days.' },
  fruit: { name: 'Lemons', one: 'crate', price: 14, room: 1, say: 'One crate keeps four sailors from getting scurvy for 25 days.' },
  shot: { name: 'Cannonballs', one: 'box', price: 12, room: 0.25, say: 'Ten shots in a box.' },
};
export const MEALS = 40, // days of food in a barrel, for one
  LEMONS = 100,
  BALLS = 10;
