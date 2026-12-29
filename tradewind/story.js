// The story: a leaking ship, a loan shark, and a great-aunt who left letters around the world. {me} is the captain, {boat} is her ship.
export const NAMES = { naut: 'Nautilost', tally: 'Tally', ledger: 'Mr. Ledger', aunt: 'Great-aunt Marina', half: 'Captain Halfprice' };
export const START_LINES = [
  ['ledger', 'You are {me}? Ledger is my name. I am a loan shark. It says so on my card, and also I am a shark.'],
  ['ledger', 'Your great-aunt Marina owed me 800 coins. She has been missing for three years. The debt is yours now. So is her ship.'],
  ['me', 'She left me a ship?', 'surprised'],
  ['tally', 'She left you THAT. I am Tally, first mate. I count things. I have counted eleven holes.'],
  ['ledger', 'Three percent more every month. That does not sound like much. That is what everybody says.'],
  ['tally', 'And there was this, in the cabin. It has your name on it.'],
];
export const LETTER0 = [
  'My dear {me},',
  'If you read this, I have been gone for longer than planned. Do not worry. I am never lost, I am only somewhere else.',
  'The ship leaks, but she has never let me down. Buy where things are cheap, sell where they are rare, and always count the food twice.',
  'I left letters for you along the way I took. Follow them, and you will find me.',
];
export const SIGNED = 'Your great-aunt Marina';
// Which way the letters go from each home. They touch every ocean, and end in the same place.
export const TRAIL = {
  lisbon: ['venice', 'zanzibar', 'guangzhou', 'papeete', 'valparaiso'],
  boston: ['london', 'capetown', 'colombo', 'nagasaki', 'honolulu'],
  mumbai: ['zanzibar', 'banda', 'sydney', 'sanfran', 'bergen'],
  nagasaki: ['banda', 'colombo', 'capetown', 'boston', 'callao'],
  valparaiso: ['sanfran', 'papeete', 'sydney', 'zanzibar', 'venice'],
  capetown: ['rio', 'bergen', 'istanbul', 'kochi', 'honolulu'],
};
export const RIDDLE = {
  venice:
    'The next letter is in a city that forgot to build streets. The buses there are boats, and everybody is a little bit proud of their glass.',
  zanzibar: 'The next letter is on an island close to the east coast of Africa. Follow your nose: the whole place smells of cloves.',
  guangzhou: 'The next letter waits up a brown river in the south of China, where they paint blue dragons on white cups.',
  papeete:
    'The next letter is almost in the middle of the biggest ocean, on an island with a ring of reef around it. It smells like vanilla ice cream there. Nobody has told them about the ice.',
  valparaiso:
    'The next letter is in South America, on the long thin side, in a city that is all hills. The houses are painted in every color, so that sailors can find their own from the sea.',
  london: 'The next letter is up a gray river, in the city where the world starts counting its longitude. Bring an umbrella.',
  capetown: 'The next letter lies under a mountain that is as flat as a table. When it is windy, a cloud puts a tablecloth on it.',
  colombo:
    'The next letter is on an island that hangs from the tip of India like a drop. What they peel off the trees there, you put on your porridge.',
  nagasaki: 'The next letter is in Japan, but not in the biggest city. Look for a harbor with a little island that is shaped like a fan.',
  honolulu:
    'The next letter is on an island with a sleeping volcano right behind the beach. The next continent is more than 2,000 miles away, whichever way you swim.',
  banda:
    'The next letter is on an island so small that you may need glasses to find it. Once, it was the only place on Earth with nutmeg. A volcano watches over it, east of all the big islands of Indonesia.',
  sydney: 'The next letter is on the bottom half of the world, in a big blue harbor. The animals there carry their children in a pocket.',
  sanfran: 'The next letter is on the west coast of North America. Every afternoon, the fog walks in through a golden gate.',
  bergen:
    'The next letter is far in the north, between seven mountains, in a row of crooked wooden houses. It is raining. I have not looked, but it is raining.',
  boston: 'The next letter is in a cold harbor in North America, where a man got rich by selling frozen pond.',
  callao:
    'The next letter is in South America, under the longest mountains in the world. They have 4,000 kinds of potatoes, and an opinion about each.',
  rio: 'The next letter is in Brazil, in a bay with a mountain like a loaf of sugar standing in the water. It is named after a month. The wrong one, I think.',
  istanbul: 'The next letter is in a city with one foot in Europe and one foot in Asia. Mind the water in between.',
  kochi:
    'The next letter is in the southwest of India, where pepper grows up the palm trees. The fishing nets there look like giant spiders.',
};
// What is in each letter, besides the riddle.
export const LETTERS = [
  {
    lines: [
      'You found me! Well, my handwriting.',
      'A thing I learned here: it is not what you earn that counts. It is what is left when everybody has been paid. Look at your ledger after every trip.',
      'Here are 200 coins. Do not spend them on a hat.',
    ],
    gift: 'coins',
    n: 200,
  },
  {
    lines: [
      'By now you know that the straight line is a trap. The wind goes in big circles around the oceans, and clever ships go with it, even if it is a longer way.',
      'I left you my hens. Their names are Monday, Tuesday and Soup. Nobody has ever dared.',
    ],
    gift: 'hens',
  },
  {
    lines: [
      'Did you buy the spice in the right month? Right after the harvest everybody has it, and nobody wants it. Half a year later it is the other way around.',
      'Whoever has room and patience does not even have to sail. Here is my spyglass. It has seen things.',
    ],
    gift: 'glass',
  },
  {
    lines: [
      'Are you still paying Ledger his three percent? He is not a bad shark. He was the only one who ever wrote back.',
      'Take my sea clock. I set it at home, on the day I left. When it is noon where you are, look at it, and you know how far around the world you have come.',
    ],
    gift: 'chrono',
  },
  {
    lines: [
      'This is the last letter. I am on my way to the loneliest island in the world where people live. It is in the South Atlantic, somewhere between the tip of Africa and South America.',
      'They say that nobody goes there without a reason. I want to know theirs.',
      'If I do not come back, then my mast is broken. It has been making that noise again. So if you come: bring 10 crates of timber. There is not one tree on that island that is good for a mast.',
    ],
    gift: 'coins',
    n: 300,
  },
];
export const NEED = { g: 'timber', n: 10 };
export const FOUND_EARLY = [
  ['aunt', '{me}! You found me! Did you bring the timber?'],
  ['me', 'What timber?', 'surprised'],
  ['aunt', 'Ten crates, for the mast. It was in the letter, dear. The last third of a letter is always the important part.'],
  ['tally', 'I counted no timber. I counted it twice.'],
];
export const FOUND = [
  ['aunt', '{me}! And you brought the timber! Three years, and nobody else read the letter to the end.'],
  ['me', 'We thought that you were lost.', 'worried'],
  [
    'aunt',
    'I was only somewhere else. There are not even 300 people here, one road, and a football team that has nobody to play against. I have been the other team.',
  ],
  ['me', 'I sailed around the whole world to find you.', 'happy'],
  ['aunt', 'I know. That was the present. Anybody can give you a ship. I wanted you to have the sea.'],
  ['ledger', 'Ahem. I happened to be in the neighborhood. For three years, once a month.'],
  ['tally', 'I am not crying. I am a seabird. This is how we get rid of salt.'],
  ['aunt', 'Now go on. The ship is yours, and there are harbors on that map without a single coffee stain. I will write to you.'],
];
// It has found the place, and it was not the place.
export const NAUT = [
  ['naut', 'This is it! These are the numbers! This is where I left my house!'],
  ['tally', 'You are wearing your house.'],
  ['naut', 'Oh. So THAT is why it was never where I left it.'],
  ['me', 'Do you want to stay with us?', 'happy'],
  ['naut', 'I would only get lost again. But with somebody who can read a map... A gull told me about Merpal. I will wait for you there!'],
];
export const PAID = [
  ['ledger', 'Every single coin. Let me count again. Yes.'],
  ['tally', 'I counted, too. We are free!'],
  ['ledger', 'Do you know how rare that is? Most people only ever pay the interest. If you need me again, I am where the water gets dark.'],
];
export const HALF_BEFORE = [
  [
    'half',
    'So YOU are the one who keeps sinking my sales team! Captain Halfprice, founder of the Discount Pirates. Everything must go. Mostly yours.',
  ],
  ['tally', 'He has ten cannons on each side. I counted, and then I hid.'],
  ['half', 'Beat me, and I close for good. Final offer!'],
];
export const HALF_AFTER = [
  ['half', 'Closing sale. How sad. How very, very reasonable.'],
  ['me', 'You could sell things that are really yours.', 'happy'],
  ['half', 'Things that are... mine? For the full price? I have to sit down.'],
];
// What Tally says once, when it first makes sense.
export const TIPS = {
  market: ['tally', 'What they make here is cheap. Tap on something to see what it cost all year, and where they pay more.'],
  chart: ['tally', 'Tap on a harbor on the map to see how far it is. Unknown ones are fine, too. Nobody there bites. I asked.'],
  bend: [
    'tally',
    'The little arrows are the wind. Against it, a ship crawls. You can pull the line to another place, and see if it gets faster.',
  ],
  first: ['tally', 'If you ask me: {good} is cheap here, and {port} is not far. They like it there.'],
  food: ['tally', 'We have food for {a} days. This trip takes {b} to {c}. I can fly. You cannot.'],
  lemons: ['tally', 'After about five weeks without anything fresh, everybody gets scurvy. Lemons help. They take up room, though.'],
  store: [
    'tally',
    'You do not have to sell today. There is a warehouse. Things get cheap after the harvest, and dear before the next one.',
  ],
  interest: ['tally', 'We owe {n} coins now. It grows every month, and the month after, it grows on what has grown.'],
  reef: ['tally', 'You have pals in Merpal? They build a mini reef here, a tank for one of them. Every pal is good at something.'],
  spare: ['tally', 'If you sell a lot at once, the price drops with every crate. Two kinds of cargo are better than one.'],
};
// Things to be proud of. ok: is it done?
export const GOALS = {
  ten: { name: 'Ten harbors', say: 'Visit ten different harbors', of: (c) => [Object.keys(c.been).length, 10] },
  all: { name: 'Every harbor', say: 'Visit all 32 of them', of: (c) => [Object.keys(c.been).length, 32] },
  free: { name: 'Free as a fish', say: 'Pay back Mr. Ledger', of: (c) => [c.told.includes('paid') ? 1 : 0, 1] },
  trip: { name: 'A good trip', say: 'Earn 2,000 coins with a single trip', of: (c) => [Math.max(0, Math.round(c.best)), 2000] },
  wait: {
    name: 'Patience',
    say: 'Sell something out of a warehouse for twice what you paid',
    of: (c) => [c.told.includes('patient') ? 1 : 0, 1],
  },
  rich: { name: 'A full chest', say: 'Have 20,000 coins', of: (c) => [Math.max(c.most || 0, Math.round(c.coins)), 20000] },
  ship: { name: 'Three masts', say: 'Own a full-rigged ship', of: (c) => [c.ship, 3] },
  horn: { name: 'A gold earring', say: 'Sail around Cape Horn', of: (c) => [c.horn ? 1 : 0, 1] },
  round: {
    name: 'Once around',
    say: 'Sail all the way around the world',
    of: (c) => [Math.min(360, Math.round(Math.max(c.turnE || 0, -(c.turnW || 0)))), 360],
  },
  half: { name: 'Closing sale', say: 'Beat Captain Halfprice', of: (c) => [c.told.includes('half') ? 1 : 0, 1] },
  rare: { name: 'A full cabinet', say: 'Collect all eight rare things. Friends help', of: (c) => [c.rare.length, 8] },
  aunt: { name: 'Great-aunt Marina', say: 'Find her', of: (c) => [c.told.includes('aunt') ? 1 : 0, 1] },
};
export const done = (c, k) => {
  const [a, b] = GOALS[k].of(c);
  return a >= b;
};
