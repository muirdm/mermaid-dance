// What everybody says. {me} is the player's name, {pal} her first friend, {rival} what Roe has. Every scene is a list of [who, what they say, how they look].
import { CHAT2, FOLK2, SCENES2, TAUNT2 } from './story2.js';
export const FOLK = {
  limpet: 'Grandma Limpet',
  roe: 'Roe',
  mossy: 'Mossy',
  pete: 'Old Pete',
  lena: 'Lena',
  ghost: 'A polite ghost',
  krill: 'Captain Krill',
  mopps: 'Mopps',
  gristle: 'Gristle',
  barry: 'Bilge Barry',
  quill: 'Quill',
  ma: 'Ma Barnacle',
  cookie: 'Cookie',
  twins: 'Port and Starboard',
  wanda: 'One-Eyed Wanda',
  grubb: 'First Mate Grubb',
  tempestra: 'Tempestra',
  voice: 'A huge voice',
};
export const SCENES = {
  start: [
    ['limpet', 'You are awake! Good. I am Grandma Limpet, and you are lying on my foot.'],
    ['limpet', 'There was a storm. The biggest one that I have ever seen, and I am four hundred years old.'],
    ['limpet', 'It washed everybody to the wrong part of the ocean. All the pals are lost, and scared. Scared pals bite.'],
    ['limpet', 'It washed something else in, too. Pirates. They are putting pals in cages, and making them fight.'],
    ['limpet', 'I would go after them myself, but I move nine feet a day. You look faster than that.'],
    ['limpet', 'Three crates came in with the tide. There is somebody in each of them. Go on, pick one. You will need a friend out here.'],
  ],
  roe1: [
    ['roe', 'HEY! Those crates are ours! They fell off MY ship!'],
    ['roe', 'Well, my uncle’s ship. Captain Krill, terror of the seven seas. Maybe you have heard of him.'],
    ['roe', 'No? Whatever. I am taking this one. And then I am taking yours!'],
  ],
  roe1won: [
    ['roe', 'That did not count! The sun was in my eyes!'],
    ['roe', 'We are underwater, but STILL!'],
    ['roe', '{rival} and I are going to be the best on the whole ship. You will see.'],
    ['limpet', 'What a loud little girl.'],
    [
      'limpet',
      'Their captain has a ship behind the second fort. Four of his crew are hiding out nearby. Each of them has a badge. Three badges will get you into Fort Bilge.',
    ],
    [
      'limpet',
      'And make friends along the way! Wear a wild pal down a little, and then hold out your hand. When you are tired, come home. I have a kettle on my back.',
    ],
  ],
  ma: [
    ['ma', 'Who let CHILDREN in here? Wipe your fins!'],
    ['ma', 'My boys said that somebody was taking their badges. My boys are crying. Do you know what I do to people who make my boys cry?'],
  ],
  mawon: [
    ['ma', 'Hmpf. You fight like my grandmother. She was very good.'],
    ['ma', 'Take the pals. And tell the captain that I quit. I only ever joined for the dental plan.'],
    ['roe2', 'You beat MA? Nobody beats Ma!'],
  ],
  roe2: [
    ['roe', 'You again! I have been training. {rival} and I have not slept in two days!'],
    ['roe', 'Uncle says that whoever has the most pals is the biggest. He says that nobody will ever laugh at him again.'],
    ['roe', '...Forget that I said that. FIGHT ME!'],
  ],
  roe2won: [
    ['roe', 'How do you DO that?'],
    ['roe', 'Your pals look happy. Ours never look like that.'],
    ['roe', 'I am not saying anything. I am only saying that I noticed.'],
  ],
  roe3: [
    ['roe', 'Stop. Listen. Something is wrong with Uncle.'],
    ['roe', 'He has a pearl, as big as his hat. It hums. The storm started on the night that he took it.'],
    ['roe', 'He says that whoever has it is the king of the sea. I think that somebody wants it back.'],
    ['roe', 'I cannot just let you walk in there. He is my family. But if you beat me, I will not stop you.'],
  ],
  roe3won: [
    ['roe', 'Good. I mean, oh no. I have lost. How terrible.'],
    ['roe', 'Grubb has the key. He is big, but he gets angry when he is losing. Watch out for that.'],
  ],
  grubb: [
    ['grubb', 'NOBODY GOES ON THE SHIP.'],
    ['grubb', 'CAPTAIN’S ORDERS. ALSO, IT WAS JUST MOPPED.'],
  ],
  grubbwon: [
    ['grubb', '...I have never lost before.'],
    ['grubb', 'It is not as bad as I thought.'],
    ['grubb', 'Here is the key. The captain never says thank you, anyway.'],
  ],
  roe4: [
    ['roe', 'He is up at the wheel. He will not listen to me. He has not slept since the storm.'],
    ['roe', 'Please win. I know that I am a pirate. Please win anyway.'],
  ],
  krill: [
    ['krill', 'WHO DARES TO COME ABOARD THE SHIP OF CAPTAIN KRILL?'],
    ['krill', 'Down here. No, further down. Under the hat.'],
    [
      'krill',
      'Everybody laughs. The smallest krill in the ocean, and he wants to be a captain! Well! Nobody laughs at whoever holds the CALM!',
    ],
    ['krill', 'With this pearl, the sea itself has to do what I say. And it says: GET OFF MY SHIP!'],
  ],
  krillwon: [
    ['krill', 'No. No! I had the biggest ship! The biggest hat!'],
    ['roe', 'Uncle. Nobody here was laughing at you.'],
    ['krill', '...Nobody?'],
    ['roe', 'I thought that you were the bravest person in the world. You were this big, and you went to sea.'],
    ['krill', '...It never stopped humming, you know. All night long. I think that it is crying.'],
    ['krill', 'Take it. She is at the Eye of the Storm. She will be angry, and she is right.'],
  ],
  tempestra: [
    ['voice', 'WHERE IS IT.'],
    ['voice', 'WHERE IS MY CALM.'],
    ['roe', 'She cannot hear us! She is too upset! You have to get close to her!'],
  ],
  tempestrawon: [
    ['tempestra', '...'],
    ['tempestra', 'It is warm. Somebody has kept it warm.'],
    ['tempestra', 'I did not want to wash anybody away. I could not find it. I could not find it, and I could not stop.'],
    ['limpet', 'Look up, everybody. No clouds.'],
    ['limpet', 'I got here as fast as I could, dear. I left on Monday.'],
    ['tempestra', 'You came straight through all of that, to give something back. I would like to see what else you do.'],
  ],
  after: [
    ['limpet', 'So that is that. The captain is washing my dishes. He is very good at the small cups.'],
    ['limpet', 'And Roe wants to know if you would like a rematch. They all do. They have been practicing.'],
    ['limpet', 'There are still a lot of pals out there who have not found their way home. Take your time.'],
  ],
};
// Short things. say: always. hint: a clue about something rare. after: once a flag is there.
export const CHAT = {
  limpet: [
    { if: 'tempest', say: ['The sea is so quiet now. I can hear my knees.', 'If you are bored, the pirates would love another fight.'] },
    { if: 'krill', say: ['She is waiting for her pearl, dear. Go to the bow of the ship.'] },
    { if: 'grubb', say: ['The gangplank is open. Be brave. And eat something first.'] },
    {
      if: 'ma',
      say: [
        'The way to the wrecks is free. It is spooky down there, but the ghosts are very polite.',
        'I left my other glasses in the Dim. If you find them, leave them. They are cursed.',
      ],
    },
    {
      if: 'roe1',
      say: [
        'North is the Tangle, and east are the Tide Flats. You need three badges for Fort Bilge.',
        'Two moves of different kinds, one after the other on the same enemy. Try it. You will like it.',
        'Water and light cannot stand sparks and plants. Rock and ink cannot stand water and light. Sparks and plants cannot stand rock and ink. Around and around it goes.',
      ],
    },
    { say: ['Go on, pick a crate! They do not bite. Well. One of them might.'] },
  ],
  mossy: [
    {
      say: [
        'I am looking for a rock. It was right over there yesterday, in the northwest. Today it is a bit further left.',
        'Rocks do not move. Do they? Maybe they only move while somebody is moving. I should stand still next to it for a while.',
        'There is a stream in the south that nobody can swim against. Something in a crate got stuck behind it.',
      ],
    },
  ],
  pete: [
    { if: 'nimbus', say: ['So she came! I told everybody that she was real.', 'She rained on me once. Best day of my life.'] },
    {
      say: [
        'Do you see that cloud? That is no cloud. That is a whale. I have been waiting for her for forty years.',
        'My grandfather used to blow the three big shells for her. First the small one, then the middle one, and then the big one.',
        'I only have one lung left, and it is busy. You do it.',
        'The middle one is out in the pool. You need low tide for that.',
      ],
    },
  ],
  ghost: [
    { if: 'juke', say: ['You danced! Oh, it was like the old days. Nobody even stepped on my feet. I do not have any.'] },
    {
      say: [
        'Good evening. Mind the holes. I went down with this ship, but I am not upset about it anymore.',
        'We had such a lovely ballroom, up in the north. On quiet nights, the music still wants somebody to dance.',
        'Do not trust every treasure chest. One of them is breathing.',
      ],
    },
  ],
  lena: [
    {
      say: [
        'Shh. I am counting lights. In here, every light is somebody.',
        'I raised a little one with a lantern on its head. It only grew up once I took it down here. I think that it had to see the dark for itself.',
        'There were two fish, a dark one and a bright one. They were ordinary, until they fought side by side.',
      ],
    },
  ],
  roe2: [{ if: 'roe2', say: ['I am not sulking. This is just how I sit.'] }],
  roe3: [{ if: 'roe3', say: ['Go on. Before I change my mind.'] }],
  roe4: [
    { if: 'krill', say: ['She is out past the bow. Take the pearl to her. I will be right behind you.'] },
    { say: ['Please win anyway.'] },
  ],
};
// Before and after an ordinary fight.
export const TAUNT = {
  mopps: ['Do not step there! I JUST mopped that!', 'I mop the ocean floor. All of it. Nobody ever says thank you.'],
  gristle: ['I ate a boot once. ON PURPOSE.', 'Take the badge. It tastes bad, anyway.'],
  barry: ['Whatever it is, I did not do it! ...What did I do?', 'I always lose. It is sort of my thing.'],
  quill: ['Name? Age? Reason for being beaten by me today?', 'I will have to write this down. In very small letters.'],
  cookie: ['You are just in time for soup! YOU are the soup!', 'My grandmother’s recipe says to be nice to guests. I skipped that page.'],
  twins: [
    'I am Port! / And I am Starboard! / We always fight together! / We always fight, really.',
    'That was YOUR fault! / No, it was YOUR fault!',
  ],
  wanda: [
    'I have one eye on you. The other one is on you, too. The patch is just for looks.',
    'I saw that coming. I did not do anything about it, but I saw it.',
  ],
  grubb: ['ROUND TWO. I BROUGHT A SANDWICH.', 'I like this. We should do it every week.'],
  krill: ['Back again? This time I have a bigger hat!', 'The dishes were easier.'],
  ma: ['I am only here for the exercise, dear.', 'Eat more vegetables. Both of you.'],
  roe: ['This time! This time for SURE!', 'Next time, then. I had fun. Do not tell anybody.'],
};
Object.assign(FOLK, FOLK2);
Object.assign(SCENES, SCENES2);
Object.assign(TAUNT, TAUNT2);
for (const [k, l] of Object.entries(CHAT2)) CHAT[k] = [...l, ...(CHAT[k] || []).filter((c) => c.if !== 'tempest')];
export const fill = (t, o) => t.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
