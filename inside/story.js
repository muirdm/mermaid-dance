// Who says what. {me} is her name. Before a day, after a day, and what the organs call out in between.
import { ORGANS, FAR } from './body.js';
import { BEFORE2, AFTER2, END2, STEPS2, CALLS2, LOST2 } from './story2.js';
export const NAMES = {
  dash: 'Dash',
  skin: 'Skin',
  macro: 'Macrophages',
  neutro: 'Neutrophils',
  plate: 'Platelets',
  bcell: 'B cells',
  mender: 'Nerve menders',
  tcell: 'Killer cells',
  calmer: 'Calmers',
  breaker: 'Bone breakers',
  builder: 'Bone builders',
};
export const nameOf = (id, me) => (id === 'me' ? me : NAMES[id] || ORGANS[id]?.name || '');

// at: where it is. [who, what, mood]
export const BEFORE = {
  race: {
    at: 'reef',
    lines: [
      ['dash', 'You signed up for the Great Crossing? You were out of breath from putting on your hat.', 'smirk'],
      ['me', 'That was a heavy hat.', 'worried'],
      ['dash', 'It is a week from today, and only the fast ones may go. Race me to the buoy today. If you win, you are in.', 'smile'],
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
  cold: {
    at: 'reef',
    lines: [
      ['dash', 'Four days until the Crossing. How is your fin? Aaah. Aaaah.', 'smile'],
      ['me', 'Dash, not in my dire', 'worried'],
      ['dash', 'CHOO! Sorry. Was that your face?', 'surprised'],
      ['me', 'It still is.', 'worried'],
    ],
    inside: [
      ['lungs', 'Something came in with the last breath. It is very small, and there is a lot of it.'],
      ['macro', 'We looked. There is nobody here. Only the cells that always live here.'],
      ['node', 'Then I know who it is. Snifflers do not stand around. They ring at a door, get in, and close it behind them.'],
    ],
  },
  clam: {
    at: 'market',
    lines: [
      ['dash', 'You need protein before the Crossing. Look, clams! Half price!', 'happy'],
      ['me', 'Why are they half price?', 'worried'],
      ['dash', 'Because we are lucky. Do not think so much.', 'smile'],
      ['me', 'It tastes like a wet sock. But I have eaten worse at your place.', 'worried'],
    ],
    inside: [
      ['gut', 'Oh no. Oh no, no, no. I know that smell.'],
      ['brain', 'What is it?'],
      ['gut', 'So now you ask. I have eighteen seats, captain, and good germs who pay their rent. Somebody is taking their seats away.'],
      ['stomach', 'There is more of that clam in here. Tell me if you want it back out. I can do that.'],
    ],
  },
  dust: {
    at: 'meadow',
    lines: [
      ['me', 'What a lot of flowers! Are we really going through there?', 'happy'],
      ['dash', 'It is the shortest way, and we have to train. Why is your nose red?', 'worried'],
      ['me', 'Id is nod red.', 'surprised'],
      ['dash', 'Oh dear.', 'worried'],
    ],
    inside: [
      ['macro', 'Alarm! Alarm! Something yellow is coming in! Everybody to the lungs!'],
      ['node', 'Wait. That is only dust from flowers. It does nothing. It cannot even double.'],
      ['macro', 'ALARM!'],
      ['node', 'Captain, this time the germs are not the problem. We are.'],
    ],
  },
  dive: {
    at: 'deep',
    lines: [
      [
        'dash',
        'This is the dead water. There is no oxygen in there, so nobody lives in it. The Crossing goes through it tomorrow.',
        'worried',
      ],
      ['me', 'And how do people get to the other side?', 'worried'],
      ['dash', 'They hold their breath. All of it, all the way.', 'smile'],
      ['me', 'I can hold my breath until I am hungry. That is usually ten minutes.', 'happy'],
    ],
    inside: [
      ['lungs', 'She wants to go in there. After that I cannot help you. What is in me now is all there is.'],
      ['heart', 'Then nobody wastes any! Fin, arms, you can sleep for a while. You do not mind, do you?'],
      ['brain', 'I would mind. I would mind a lot.'],
      ['heart', 'Not you. You always get some. We know.'],
    ],
  },
  cross: {
    at: 'start',
    lines: [
      ['dash', 'So this is it. Coral, vents, dead water, flowers. And we have to be there before the tide turns.', 'worried'],
      ['me', 'Are you scared?', 'smile'],
      ['dash', 'Me? No. I only have to go to the bathroom for the fourth time.', 'smirk'],
      ['me', 'I am a bit scared, too. My heart is beating like crazy.', 'happy'],
    ],
    inside: [
      ['heart', 'I am warming up!'],
      ['brain', 'Everybody, listen. A week ago I thought that I do all the work in here. I was wrong about nearly all of you.'],
      ['gut', 'Nearly?'],
      ['brain', 'All of you. Captain, take us across.'],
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
  ...BEFORE2,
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
  cold: [
    ['lungs', 'Clear! Both sides! Listen to this. Hhhhhhh.'],
    ['tcell', 'We are sorry about the cells that we had to close down. They were very brave about it.'],
    ['node', 'I am writing this one down. The same sniffler does not come in twice. But it has two hundred cousins.'],
  ],
  clam: [
    ['gut', 'All seats taken by nice people. Do you hear that? That is a happy gurgle.'],
    ['brain', 'Gut, I had no idea that somebody lives in there. How many are they?'],
    ['gut', 'About as many as all of us together. You could say good morning to them sometimes.'],
    ['brain', 'Good morning.'],
  ],
  dust: [
    ['macro', 'So the yellow things were harmless?'],
    ['node', 'All of them. Well, except for the green ones that hid in between.'],
    ['macro', 'We are a little embarrassed.'],
    ['heart', 'You wanted to protect her. Next time look twice, and then shout.'],
  ],
  dive: [
    ['lungs', 'Aaaaaaah. That is the best breath that I ever took.'],
    ['fin', 'Did I miss anything?'],
    ['brain', 'I counted every single one of those red cells. There was always one for me. Who did that?'],
    ['heart', 'All the others did. They went without.'],
  ],
  cross: [
    ['heart', 'We did it! WE DID IT!'],
    ['tail', 'I will never move again. Not until tomorrow.'],
    ['skin', 'I have three new scratches, and I am proud of every one of them.'],
    [
      'brain',
      'I would like to say something. Thank you, heart. Thank you, lungs. Thank you, bones, and tail, and skin, and node. And thank you, gut.',
    ],
    ['gut', 'Somebody said something to the gut!'],
    ['brain', 'And thank you, captain. She does not know that you exist. But she feels great.'],
  ],
  ...AFTER2,
};
// What happens outside when it is all over.
export const END = {
  cross: {
    at: 'finish',
    lines: [
      ['dash', 'You got here before me! You were out of breath from putting on a hat last week!', 'surprised'],
      ['me', 'I do not know how I do it. It just works in there.', 'happy'],
      ['dash', 'You must be hungry.', 'smile'],
      ['me', 'Very. But no clams.', 'smile'],
    ],
  },
  ...END2,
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
  cold: [
    {
      who: 'macro',
      text: 'We can catch the ones that are outside of a cell. Tap us, and send us to the head.',
      point: () => ({ squad: 'macro', at: [1800, 300] }),
      when: (w) => w.germs.length,
      until: (w) => w.squads.some((s) => s.k === 'macro' && s.x > 1640) || w.study || w.known.size,
      time: 25,
    },
    {
      who: 'lungs',
      text: 'I can sneeze! That blows out everything that is loose. Tap me when there are a lot of them.',
      point: () => ({ organ: 'lungs' }),
      when: (w) => w.germs.filter((g) => g.k === 'sniff').length > 2 && w.t > 14,
      until: (w) => w.count.sneezed !== undefined,
      time: 14,
    },
  ],
  clam: [
    {
      who: 'stomach',
      text: 'The rest of the clam is still in me. Tap me, quickly! We can throw it up, or drown it in acid.',
      point: () => ({ organ: 'stomach' }),
      until: (w) => w.count.ups || w.acid || !w.stomach.some((b) => b.m === 'bad'),
    },
    {
      who: 'gut',
      text: 'The purple ones are cramplings. Between two good germs they starve. If there are too many, tap me for the big flush.',
      time: 13,
      when: (w) => w.t > 5,
    },
    {
      who: 'gut',
      text: 'My good germs love raw kelp. After a good meal they take empty seats, and push the cramplings out.',
      time: 12,
      when: (w) => w.t > 24,
    },
  ],
  dust: [
    {
      who: 'node',
      text: 'I can make calmers. They tell the alarm cells to relax. Tap me and make some, before the dust gets here.',
      point: () => ({ organ: 'node' }),
      until: (w) => w.organs.node.queue.length || w.squads.some((s) => s.k === 'calmer'),
      time: 30,
    },
    {
      who: 'calmer',
      text: 'Breathe in, breathe out. Tap us, and then a place between the lungs and the nose.',
      when: (w) => w.squads.some((s) => s.k === 'calmer'),
      point: () => ({ squad: 'calmer', at: [1560, 370] }),
      until: (w) => w.squads.some((s) => s.k === 'calmer' && s.x > 1300),
      time: 25,
    },
  ],
  dive: [
    {
      who: 'marrow',
      text: 'She goes in soon. Every red cell can take some oxygen along, so make a few more.',
      point: () => ({ organ: 'marrow' }),
      until: (w) => w.organs.marrow.queue.length || w.count.made || w.air !== null,
    },
    {
      who: 'heart',
      text: 'Arms and fin do not need blood right now. Tap them, and give them none. But not forever, or they fall asleep.',
      point: (w) => ({ organ: w.organs.fin.lvl ? 'fin' : 'arms' }),
      when: (w) => w.t > 12,
      until: (w) => !w.organs.fin.lvl && !w.organs.arms.lvl,
      time: 30,
    },
  ],
  cross: [{ who: 'brain', text: 'She is swimming, and everybody is here. Make what you will need: first comes sharp coral.', time: 9 }],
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
  ...STEPS2,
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
    text: 'We have a piece of one! Send us to the lymph node with it.',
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
    text: 'I have it! Tap me. What I make now fits this one, and nobody else.',
    point: () => ({ organ: 'node' }),
    until: (w) => w.organs.node.queue.length || w.squads.some((s) => s.k === 'bcell' || s.k === 'tcell'),
  },
  bcell: { who: 'bcell', text: 'What we throw sticks to the ones that we know. Then everybody can grab them.', time: 8 },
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
  /* the cold */
  sick: { who: 'node', text: 'See the green cell over there? Somebody is in it, making copies of itself. It bursts soon.', time: 8 },
  hatch: { who: 'lungs', text: 'It burst, and three new ones came out!', time: 6 },
  found: {
    who: 'tcell',
    text: 'Knock, knock. Got one! We close the cell down, and the sniffler with it. The neighbors lock their doors.',
    time: 9,
  },
  dashed: { who: 'lungs', text: 'Dash sneezed again. Of course.', time: 6 },
  tcell: {
    who: 'tcell',
    text: 'We knock at every door and look at who is really home. Send us to the head, or between the lungs.',
    point: () => ({ squad: 'tcell', at: [1800, 260] }),
    until: (w) => w.squads.some((s) => s.k === 'tcell' && s.x > 1450),
    time: 16,
  },
  /* the clam */
  cramps: { who: 'gut', text: 'Cramplings on my seats! They let the water out of her.', time: 6 },
  empty: {
    who: 'gut',
    text: 'I have hardly any good germs left. A few always hide in the little pocket at the end. Give them time, and kelp.',
    time: 9,
  },
  thirsty: { who: 'brain', text: 'She is drying out! Salty broth brings water back.', time: 7 },
  second: { who: 'stomach', text: 'She ate the other clam. She did not want to waste it.', time: 7 },
  up: { who: 'stomach', text: 'Blaaaargh. Excuse me. Everything is out.', time: 5 },
  flush: { who: 'gut', text: 'Whoooosh! Nobody outside heard that. I hope.', time: 5 },
  through: { who: 'gut', text: 'One of them is through my wall, and now it really is inside of her. Send the macrophages!', time: 8 },
  /* the flowers */
  ring: { who: 'macro', text: 'The alarm went off! When that happens, everything around it swells up, and she gets less air.', time: 8 },
  hush: { who: 'calmer', text: 'Shhh. It is only a flower. See? Every time that they stay calm, they learn a little.', time: 8 },
  mixed: { who: 'node', text: 'Careful, there were real germs in that dust. Calm alarm cells sleep right through them.', time: 9 },
  swollen: {
    who: 'lungs',
    text: 'It is getting tight in here! The brain can call for adrenaline. That opens me up at once.',
    point: () => ({ organ: 'brain' }),
    until: (w) => w.rest.adren > 0 || w.tight < 0.3,
    time: 12,
  },
  adren: { who: 'heart', text: 'Whoa! Adrenaline! I could lift a whale!', time: 5 },
  /* the dead water */
  noair: { who: 'lungs', text: 'She is holding her breath. From now on nothing new comes in.', time: 7 },
  with: {
    who: 'tail',
    text: 'The current carries us! I can rest. Tap the heart, and let it beat slowly.',
    point: () => ({ organ: 'heart' }),
    until: (w) => w.calm,
    time: 9,
  },
  against: {
    who: 'tail',
    text: 'The current is against us! Now I need everything. A sprint takes no oxygen at all.',
    point: () => ({ organ: 'tail' }),
    until: (w) => w.burst > 0,
    time: 9,
  },
  still: { who: 'tail', text: 'No more current. The rest of the way is up to me.', time: 6 },
  nap: { who: 'spine', text: 'Somebody fell asleep down there. She swims worse until they get some blood.', time: 8 },
  lowair: { who: 'brain', text: 'There is not much air left. I am trying to stay calm. I am not very good at it.', time: 7 },
  squeezed: { who: 'liver', text: 'The spleen was saving those red cells for a day like this.', time: 6 },
  air: { who: 'lungs', text: 'AIR! Come in, come in, there is room for everybody!', time: 6 },
  /* the crossing */
  coral: {
    who: 'skin',
    text: 'Ow! The coral gate is narrow. There is a hole in the tail. Platelets, please!',
    point: () => ({ organ: 'marrow' }),
    until: (w) => w.squads.some((s) => s.k === 'plate') || w.organs.marrow.queue.some((q) => q.k === 'plate'),
    time: 12,
  },
  vents: { who: 'spine', text: 'Hot vents! Leave those to me. I do not have to ask anybody.', time: 7 },
  dead: { who: 'lungs', text: 'Dead water! Whoever does not swim gets no blood now. You know how it goes.', time: 8 },
  flowers: {
    who: 'node',
    text: 'I can smell flowers. Calmers to the lungs, please, before somebody shouts.',
    point: () => ({ organ: 'node' }),
    until: (w) => w.squads.some((s) => s.k === 'calmer'),
    time: 9,
  },
  final: { who: 'heart', text: 'I can see the other side! Everything to the tail!', point: () => ({ organ: 'tail' }), time: 7 },
  ...CALLS2,
};
export const LOST = {
  race: ['Dash was faster', 'It is not over. More red cells before the start carry more oxygen, all the way through the race.'],
  cold: [
    'She is in bed with a cold',
    'Most of the cells in her nose are gone. They grow back. Next time bring a piece of a sniffler to the lymph node early, and let the killer cells knock at the doors.',
  ],
  dry: [
    'She is too dry',
    'She lost too much water and has to lie down with a big cup of broth. Next time keep the seats full of good germs, and give her something to drink.',
  ],
  tight: [
    'She has to turn back',
    'Her nose and throat are swollen, so somebody carries her out of the flowers, and soon she is fine. Next time let the calmers get there before the dust does.',
  ],
  air: [
    'She has to turn around',
    'Her brain got too little oxygen, so Dash pulls her out, and she takes a very deep breath. Next time let only those have blood who really need it.',
  ],
  tide: ['The tide turned', 'The way across is closed now. But tomorrow there is a tide again, and you know the way.'],
  germs: ['She has to stay in bed', 'There were too many germs. She gets well again, but it takes a week. Try the day once more.'],
  ...LOST2,
};
export { FAR };
