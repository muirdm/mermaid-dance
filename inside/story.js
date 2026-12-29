// Who says what. {me} is her name. Before a day, after a day, and what the organs call out in between.
import { ORGANS, FAR } from './body.js';
export const NAMES = {
  dash: 'Dash',
  skin: 'Skin',
  macro: 'Macrophages',
  neutro: 'Neutrophils',
  plate: 'Platelets',
  bcell: 'B cells',
  mender: 'Nerve menders',
};
export const nameOf = (id, me) => (id === 'me' ? me : NAMES[id] || ORGANS[id]?.name || '');

// at: where it is. [who, what, mood]
export const BEFORE = {
  race: {
    at: 'reef',
    lines: [
      ['dash', 'You signed up for the Great Crossing? You were out of breath from putting on your hat.', 'smirk'],
      ['me', 'That was a heavy hat.', 'worried'],
      ['dash', 'It is ten days from now, and only the fast ones may go. Race me to the buoy today. If you win, you are in.', 'smile'],
      ['me', 'I just have to eat something first.', 'happy'],
    ],
    inside: [
      ['brain', 'Ah, the new captain. Welcome to the inside of {me}. I am the brain. I do the thinking.'],
      ['heart', 'And I do the work! I have been beating since before she was born, and nobody ever said thank you.'],
      ['gut', 'Nobody ever says anything to the gut.'],
      ['brain', 'As you can see, we are a wonderful team. She races in a moment. Please make her fast.'],
    ],
  },
  scrape: {
    at: 'buoy',
    lines: [
      ['dash', 'You beat me. How did you do that?', 'surprised'],
      ['me', 'I have no idea. I had breakfast.', 'happy'],
      ['dash', 'You know that you are leaning on barnacles, right?', 'worried'],
      ['me', 'Ow.', 'surprised'],
    ],
    inside: [
      ['skin', 'There is a hole in me! The sea is coming in, and it is not coming alone.'],
      ['brain', 'I am sure that somebody will take care of it.'],
      ['marrow', 'That is us. Hello, captain. We are the bones. Yes, we are alive in here.'],
    ],
  },
  numb: {
    at: 'vents',
    lines: [
      ['dash', 'These are the hot vents. The Crossing goes right through them.', 'smile'],
      ['me', 'Can I sit down for a moment? I like this round thing.', 'happy'],
      ['dash', 'That round thing is a sea urchin.', 'worried'],
      ['me', 'Funny. I did not feel that. I do not feel my fin at all.', 'worried'],
    ],
    inside: [
      ['brain', 'The tail does not answer. I call and call. It is dark down there.'],
      ['heart', 'It is still there. I am sending blood to it. Something is living in it.'],
      ['brain', 'I hate to say this, captain. I need help.'],
    ],
  },
};
export const AFTER = {
  race: [
    ['tail', 'We did it! I did it!'],
    ['heart', 'You did it? Who brought you all that oxygen?'],
    ['gut', 'It was breakfast. But nobody asks the gut.'],
    ['brain', 'She is asleep now. This is when we repair things. Whatever she used today gets a little better tonight.'],
  ],
  scrape: [
    ['node', 'I am keeping a few of these B cells. If the slippery ones come back, we will know them.'],
    ['skin', 'Good as new. Well, there will be a mark.'],
    ['brain', 'I did not know that the bones could do that. I may have been a little proud.'],
  ],
  numb: [
    ['brain', 'I can feel the fin again! And it moved before I said so. That is very rude.'],
    ['spine', 'It was hot. Did you want a meeting?'],
    ['brain', 'No. Thank you. I mean it.'],
    ['heart', 'Did the brain just say thank you?'],
  ],
};

/* ---------- during the day ---------- */
// They come one after another. point: what lights up. until: when it is done. hold: the clock waits for it.
export const STEPS = {
  race: [
    {
      who: 'gut',
      text: 'Breakfast is here! Tap me and give me more blood. Without oxygen I cannot unpack it.',
      point: () => ({ organ: 'gut' }),
      until: (w) => w.organs.gut.lvl >= 2,
      hold: true,
    },
    {
      who: 'marrow',
      text: 'Red cells carry the oxygen that every organ works with. Tap me and make more of them.',
      point: () => ({ organ: 'marrow' }),
      until: (w) => w.organs.marrow.queue.length || w.count.made,
      hold: true,
    },
    { who: 'brain', text: 'The race starts in one minute. What you build now, you have for the whole race.', time: 9 },
  ],
  scrape: [
    {
      who: 'marrow',
      text: 'Platelets can close that hole. Tap me and make some.',
      point: () => ({ organ: 'marrow' }),
      until: (w) => w.organs.marrow.queue.some((q) => q.k === 'plate') || w.squads.some((s) => s.k === 'plate'),
    },
    {
      who: 'plate',
      text: 'Here we are! Tap us, and then the hole. It takes five squads like us.',
      when: (w) => w.squads.some((s) => s.k === 'plate'),
      point: (w) => ({ squad: 'plate', at: [w.wounds[0].x, w.wounds[0].y] }),
      until: (w) => w.wounds[0].open < w.wounds[0].size || w.squads.some((s) => s.k === 'plate' && s.x < 330),
    },
    {
      who: 'marrow',
      text: 'Neutrophils are good against a crowd. They are fast, but they do not last long.',
      when: (w) => w.t > 38 && w.germs.length > 3,
      until: (w) => w.squads.some((s) => s.k === 'neutro') || w.organs.marrow.queue.some((q) => q.k === 'neutro'),
      point: () => ({ organ: 'marrow' }),
      time: 14,
    },
  ],
  numb: [
    {
      who: 'marrow',
      text: 'That nerve is torn, but it can grow back. Tap me and make nerve menders.',
      point: () => ({ organ: 'marrow' }),
      until: (w) => w.organs.marrow.queue.some((q) => q.k === 'mender') || w.squads.some((s) => s.k === 'mender'),
    },
    {
      who: 'mender',
      text: 'Tap us, and then the glowing end of the nerve. Somebody has to look after us in there.',
      when: (w) => w.squads.some((s) => s.k === 'mender'),
      point: (w) => ({ squad: 'mender', at: [Math.max(170, w.edge()) + 6, 312] }),
      until: (w) => w.nerve > 0.02,
    },
    {
      who: 'spine',
      text: 'My wires are torn, too. Tap me and mend them. Then I can answer without asking the brain.',
      when: (w) => w.nerve > 0.4,
      point: () => ({ organ: 'spine' }),
      until: (w) => w.relay || w.organs.spine.queue.length,
    },
  ],
};
// When something happens for the first time in a day.
export const CALLS = {
  tailgerms: {
    who: 'macro',
    text: 'Germs in the tail! Tap us, and then the tail.',
    point: () => ({ squad: 'macro', at: [440, 450] }),
    until: (w) => !w.germs.length || w.squads.some((s) => s.k === 'macro' && s.x < 700),
  },
  go: {
    who: 'tail',
    text: 'The race is on! Now I need the blood.',
    point: () => ({ organ: 'tail' }),
    until: (w) => w.organs.tail.lvl >= 2,
  },
  third: {
    who: 'tail',
    text: 'I can sprint for a few seconds without any oxygen. It costs a lot of sugar.',
    point: () => ({ organ: 'tail' }),
    until: (w) => w.burst > 0,
    time: 9,
  },
  grapes: {
    who: 'stomach',
    text: 'Sea grapes ahead! Quick sugar, but then the gut needs some of the blood.',
    until: (w) => !w.snack,
    urgent: true,
  },
  digest: {
    who: 'gut',
    text: 'Grapes! Give me some blood, or they just sit here.',
    point: () => ({ organ: 'gut' }),
    until: (w) => w.organs.gut.lvl >= 2,
    time: 9,
  },
  more: { who: 'heart', text: 'Three more red cells! Now every organ gets oxygen more often, and works faster.', time: 8 },
  full: { who: 'liver', text: 'I am full! Whatever comes now turns into fat.', time: 6 },
  last: { who: 'heart', text: 'Almost there! Everything that we have left, now!', time: 5 },
  low: { who: 'liver', text: 'My sugar is almost gone. After that she burns fat, and that is slow.', time: 7 },
  bled: { who: 'heart', text: 'We are losing red cells through that hole!', time: 6 },
  hungry: { who: 'stomach', text: 'She is hungry. You can choose what she eats, up there.', time: 7 },
  itch: { who: 'skin', text: 'All closed. It itches a little. Nobody scratch it.', time: 7 },
  scratch: { who: 'brain', text: 'She scratched it. I told her not to.', time: 7 },
  slip: { who: 'neutro', text: 'These ones are slippery! We cannot hold on to them.', time: 7 },
  sample: {
    who: 'macro',
    text: 'We have a piece of a slippery one! Send us to the lymph node with it.',
    point: () => ({ squad: 'macro', organ: 'node' }),
    until: (w) => w.study || w.known.size,
  },
  study: {
    who: 'node',
    text: 'Let me see. The more blood I get, the faster I find something that sticks to it.',
    point: () => ({ organ: 'node' }),
    until: (w) => w.organs.node.lvl >= 3 || w.known.size,
    time: 12,
  },
  known: {
    who: 'node',
    text: 'I have it! Tap me and make B cells. They fit this one, and nobody else.',
    point: () => ({ organ: 'node' }),
    until: (w) => w.organs.node.queue.length || w.squads.some((s) => s.k === 'bcell'),
  },
  bcell: { who: 'bcell', text: 'What we throw sticks to the slippery ones. Then everybody can grab them.', time: 8 },
  many: {
    who: 'brain',
    text: 'That is a lot of germs. I could start a fever. Tap me.',
    point: () => ({ organ: 'brain' }),
    until: (w) => w.fever || w.germs.length < 18,
    time: 12,
  },
  again: {
    who: 'node',
    text: 'The slippery ones again? I still know them. Tap me, and I make B cells right away.',
    point: () => ({ organ: 'node' }),
    until: (w) => w.organs.node.queue.length || w.squads.some((s) => s.k === 'bcell'),
    time: 14,
  },
  chill: { who: 'brain', text: 'No more sugar, no more fever.', time: 5 },
  nests: { who: 'macro', text: 'A slime nest! New germs come out of it until it is gone.', time: 7 },
  nerve: { who: 'brain', text: 'I can feel the fin again! It feels warm. Very warm.', time: 7 },
  told: { who: 'brain', text: 'It is hot! Should I pull the fin back?', urgent: true, until: (w) => !w.heat || !w.heat.told, time: 9 },
  burn: { who: 'skin', text: 'Too late! That burned.', time: 6 },
  reflex: { who: 'spine', text: 'Hot? Then away from there. No need to ask anybody.', time: 7 },
  late: { who: 'brain', text: 'Ouch, that is hot! Wait. Who moved the fin?', time: 7 },
};
export const LOST = {
  race: ['Dash was faster', 'It is not over. More red cells before the start carry more oxygen, all the way through the race.'],
  germs: ['She has to stay in bed', 'There were too many germs. She gets well again, but it takes a week. Try the day once more.'],
};
export { FAR };
