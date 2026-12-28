// What happens between the floors, and who says what. The pictures are in scene.js.
// Each picture: at (where they are), on (who is there: name, place from 0 to 1, and how they feel), and the lines. The lines wait for a tap.
const w = (t, m) => ['wick', t, m];
export const CAST = {
  wick: 'Wick',
  ottilie: 'Ottilie',
  bram: 'Bram',
  button: 'Button',
  rosie: 'Rosie',
  theo: 'Theo',
  dot: 'Dot',
  book: 'The book',
  marisol: 'Marisol',
  hugo: 'Hugo',
  pim: 'Mayor Pim',
  mountain: 'The mountain',
  note: 'A note',
};
export const STORY = {
  light: {
    start: [
      {
        at: 'rock',
        on: [['wick', 0.62]],
        say: [
          w('Oh! Visitors! Nobody has come up these stairs in nine years.'),
          w('I am Wick. I used to be the light in this lighthouse. Now I am more of a night-light.'),
        ],
      },
      {
        at: 'half',
        on: [['wick', 0.8, 'sad']],
        say: [
          w('Two keepers lived here, Ottilie and Bram. One night they had a fight. Each of them took half of my lamp, and left.'),
          w('Ships have been bumping into this rock ever since. It is very embarrassing.'),
          w('Will you help me get back up there? It takes two. Everything in here was built for two.'),
        ],
      },
    ],
    size: [
      {
        at: 'cups',
        on: [['wick', 0.8]],
        say: [
          w('Two cups. Nobody has washed them.'),
          w('Bram made the tea every night. Ottilie said every night that it was terrible. Then she drank all of it.'),
        ],
      },
    ],
    shadow: [
      {
        at: 'note',
        on: [['wick', 0.84, 'sad']],
        say: [['note', 'B. Do not wait up for me. O.'], w('That is the last thing she ever wrote to him.')],
      },
    ],
    time: [
      {
        at: 'storm',
        on: [['wick', 0.84]],
        say: [
          w('Something is odd up here. One of you is here today, and the other one is in the same room nine years ago!'),
          w('So whatever she does back then has already happened for you. If she plants something, you have a tree.'),
          w('And look out of her window! It is that night.'),
          w('That is Ottilie, in the boat. There was a ship in trouble. She was not running away. She went to help!'),
        ],
      },
    ],
    magnet: [
      {
        at: 'storm2',
        on: [['wick', 0.84, 'wow']],
        say: [
          w('And that is Bram! He rowed out to look for her.'),
          w('So she came home, and he was gone. And he came home, and she was gone.'),
          w('Nobody left anybody! They have been angry for nine years, and all that somebody had to do was ask.'),
        ],
      },
    ],
    lamproom: [
      {
        at: 'gulls',
        on: [['wick', 0.8]],
        say: [
          w('I have sent a gull to each of them.'),
          w('You know, both of them kept their half of the lamp. Nobody keeps half a lamp, unless they are hoping for the other half.'),
          w('Quick, before they get here!'),
        ],
      },
    ],
    end: [
      {
        at: 'top',
        on: [
          ['ottilie', 0.3, 'cross'],
          ['bram', 0.7, 'cross'],
        ],
        say: [
          ['ottilie', 'You took your time, Bram.'],
          ['bram', 'Nine years. I was out looking for you.'],
          ['ottilie', 'I know that now. Somebody wrote to me.'],
          ['bram', 'I thought you had left me.'],
          ['ottilie', 'I thought YOU had left ME.'],
        ],
      },
      {
        at: 'topon',
        on: [
          ['ottilie', 0.33, 'happy'],
          ['bram', 0.67, 'happy'],
        ],
        say: [
          w('If the two of you are done, could you each hold your half still for a moment?'),
          ['bram', 'I could make us some tea.'],
          ['ottilie', 'It will be terrible.'],
          ['ottilie', 'I have missed it so much.'],
        ],
      },
      {
        at: 'rock2',
        on: [['wick', 0.62, 'happy']],
        say: [
          w('They take turns with the light now. They do not really need me at night.'),
          w('Can I come with you? All I have ever seen is sea.'),
        ],
      },
    ],
  },
  attic: {
    start: [
      {
        at: 'attic',
        on: [
          ['wick', 0.84],
          ['button', 0.5, 'wow'],
        ],
        say: [w('An attic! Dry, dusty, and full of things that burn. I will be very careful.'), ['button', 'Shh! Are you from the truck?']],
      },
      {
        at: 'boxes',
        on: [
          ['button', 0.36, 'sad'],
          ['wick', 0.84],
        ],
        say: [
          ['button', 'I am Button. We are being given away. Tomorrow! Look, it says so on the boxes.'],
          ['button', 'Nobody has played with us for a long time. We would just like to know what we did wrong.'],
          ['button', 'The way out is all the way at the other end. Everybody up here is a little upset. Some of us are a lot upset.'],
        ],
      },
    ],
    blocks: [
      {
        at: 'drawing',
        on: [
          ['button', 0.8, 'happy'],
          ['wick', 0.93],
        ],
        say: [
          ['button', 'That is me! And that is Rosie. She was five when she drew this.'],
          ['button', 'Now she is... I do not know. Taller.'],
        ],
      },
    ],
    pinball: [
      {
        at: 'label',
        on: [
          ['button', 0.8, 'sad'],
          ['wick', 0.93],
        ],
        say: [
          ['button', 'Wait. That is not Grandma’s writing. That is ROSIE’S writing.'],
          ['button', 'Rosie is the one who is giving us away. I would like to sit down for a moment.'],
        ],
      },
    ],
    claw: [
      {
        at: 'attic',
        on: [
          ['button', 0.42, 'sad'],
          ['wick', 0.62],
        ],
        say: [
          ['button', 'She has not been up here in three years. I counted.'],
          ['button', 'I only have one eye, so I counted twice.'],
          w('For what it is worth, I think that you are a very good bear.'),
        ],
      },
    ],
    dragon: [
      {
        at: 'photo',
        on: [
          ['button', 0.8],
          ['wick', 0.93],
        ],
        say: [
          ['button', 'There is a photo inside the lid. It is a little boy, all by himself in a big empty room.'],
          ['button', 'That is not Rosie. Who is that?'],
        ],
      },
    ],
    end: [
      {
        at: 'door2',
        on: [
          ['rosie', 0.66, 'happy'],
          ['button', 0.34, 'wow'],
        ],
        say: [
          ['rosie', 'THERE you are, Button! I have been looking for you everywhere.'],
          ['rosie', 'This is Theo. He just moved in next door. He does not have any toys yet. And he is scared of the dark.'],
        ],
      },
      {
        at: 'door2',
        on: [
          ['rosie', 0.7],
          ['theo', 0.52],
          ['button', 0.3],
        ],
        say: [
          ['rosie', 'You were always the best at that. I never told you.'],
          ['rosie', 'I stopped being scared when I was six. That was you.'],
          ['theo', 'What is his name?'],
          ['rosie', 'Button.'],
          ['theo', 'Hi, Button.'],
        ],
      },
      {
        at: 'label2',
        on: [['wick', 0.88, 'happy']],
        say: [
          w('The box was only turned the wrong way around.'),
          ['button', 'So we did not do anything wrong.'],
          ['button', 'We did it so well that somebody else needs it.'],
        ],
      },
    ],
  },
  stars: {
    start: [
      {
        at: 'dome',
        on: [
          ['dot', 0.6, 'wow'],
          ['wick', 0.86],
        ],
        say: [
          ['dot', 'It is tonight! It is TONIGHT! It only comes once every seventy-five years!'],
          ['dot', 'I am Dot. I look after the telescope. Nothing works, and I am very nervous.'],
        ],
      },
      {
        at: 'book',
        on: [
          ['dot', 0.8],
          ['wick', 0.93],
        ],
        say: [
          [
            'dot',
            'Last time, a girl stood right here and blinked a light at the comet, to say hello. She was nine. She wrote it all down.',
          ],
          ['book', 'Dear whoever is here next time. Please say hello again. I might be too old.'],
          ['dot', 'I have been keeping everything clean ever since. We have to get up to the top before it is gone!'],
        ],
      },
    ],
    flip: [
      {
        at: 'book',
        on: [
          ['dot', 0.8],
          ['wick', 0.93],
        ],
        say: [
          ['book', 'My name is Marisol. The comet will be back when I am eighty-four. That is older than my grandma!'],
          ['dot', 'She had very neat handwriting.'],
        ],
      },
    ],
    beam: [
      {
        at: 'book',
        on: [
          ['dot', 0.8, 'happy'],
          ['wick', 0.93],
        ],
        say: [
          ['book', 'I hope that you have a friend with you. The big shutters are too heavy for one.'],
          ['book', 'I had to ask my brother Hugo. He is awful.'],
        ],
      },
    ],
    stop: [
      {
        at: 'book2',
        on: [
          ['dot', 0.8],
          ['wick', 0.93],
        ],
        say: [['book', 'I asked the comet if it gets lonely out there. I do not know if it heard me.'], w('I would have liked her.')],
      },
    ],
    tint: [
      {
        at: 'book3',
        on: [
          ['dot', 0.8],
          ['wick', 0.93],
        ],
        say: [
          ['book', 'P.S. I do not know you. But I thought about you all day long. So I made you a cushion.'],
          ['dot', 'It is on the chair, right by the telescope. I dust it on Sundays.'],
        ],
      },
    ],
    end: [
      {
        at: 'comet',
        on: [
          ['dot', 0.62, 'wow'],
          ['wick', 0.4],
        ],
        say: [['dot', 'There it is! In the window! Now! Somebody say hello!'], w('Let me. This is what I am for.')],
      },
      {
        at: 'comet2',
        on: [
          ['dot', 0.62, 'sad'],
          ['wick', 0.4],
        ],
        say: [
          ['dot', 'It did not say anything.'],
          ['dot', 'Well. It is a comet.'],
          w('Then who is THAT? Over there, on the hill. Somebody is blinking back.'),
        ],
      },
      {
        at: 'hill',
        on: [
          ['marisol', 0.42, 'happy'],
          ['hugo', 0.62],
        ],
        say: [
          ['marisol', 'Seventy-five years! I TOLD you that somebody would come, Hugo!'],
          ['hugo', 'You also told everybody that I am awful.'],
          ['marisol', 'You are. Hold the flashlight.'],
        ],
      },
      {
        at: 'book4',
        on: [
          ['dot', 0.8, 'happy'],
          ['wick', 0.94, 'happy'],
        ],
        say: [
          ['dot', 'She is coming over tomorrow. She wants her cushion back.'],
          ['dot', 'I have opened the book to a new page. Dear whoever is here next time...'],
        ],
      },
    ],
  },
  mount: {
    start: [
      {
        at: 'valley',
        on: [
          ['pim', 0.58, 'wow'],
          ['wick', 0.84],
        ],
        say: [
          ['pim', 'Welcome to the valley! I am Mayor Pim. Please do not ask for a glass of water.'],
          ['pim', 'Three weeks ago, the mountain stopped talking. Then the river stopped, too.'],
          ['pim', 'We have tried everything. We told her jokes. We sent her a very firm letter.'],
          ['pim', 'Somebody has to go up there and fix her.'],
        ],
      },
    ],
    ice: [
      {
        at: 'camp',
        on: [
          ['wick', 0.6],
          ['pim', 0.8],
        ],
        say: [w('Blunder says that she is not angry. She is sad.'), ['pim', 'How does he know?'], w('She forgot to snow on him.')],
      },
    ],
    bub: [
      {
        at: 'nest',
        on: [
          ['wick', 0.78, 'sad'],
          ['pim', 0.92],
        ],
        say: [
          w('Look, a nest. A very small one, on top of the biggest thing there is.'),
          ['pim', 'Oh. That is where the thrush lived. She sang to the mountain every single morning, for eleven years.'],
          ['pim', 'She was very old.'],
        ],
      },
    ],
    goo: [
      {
        at: 'nest',
        on: [
          ['pim', 0.78, 'sad'],
          ['wick', 0.92],
        ],
        say: [
          ['pim', 'All right. So how do we fix that?'],
          w('I do not think that we do.'),
          ['pim', 'I told her the one about the pickle. I thought that it would help.'],
        ],
      },
    ],
    notes: [
      {
        at: 'camp',
        on: [
          ['wick', 0.5, 'sad'],
          ['pim', 0.8],
        ],
        say: [
          w('When my lamp was broken, everybody told me that it was not so bad. There was still a moon.'),
          w('I did not want a moon. I wanted somebody to sit with me.'),
          ['pim', 'There is an old organ, all the way at the top. The wind used to play it. I think I remember how the song went.'],
        ],
      },
    ],
    end: [
      {
        at: 'face',
        on: [],
        say: [
          ['mountain', '...'],
          ['mountain', 'That is her song.'],
          ['mountain', 'You are playing the third note wrong. So did she. Every time.'],
        ],
      },
      {
        at: 'cry',
        on: [
          ['pim', 0.2, 'sad'],
          ['wick', 0.1],
        ],
        say: [
          ['mountain', 'I miss her.'],
          ['mountain', 'She was so small. I did not know that something so small could leave such a big hole.'],
          ['pim', 'We miss her, too. Would it help if I told you the one about the pickle?'],
          ['mountain', 'No.'],
          ['mountain', 'But stay a while.'],
        ],
      },
      {
        at: 'river',
        on: [
          ['pim', 0.3, 'happy'],
          ['wick', 0.78, 'happy'],
        ],
        say: [
          w('The river came back that night. She was still sad. She was just not alone with it.'),
          w('And now, every morning, two people from the valley go up there and play it for her.'),
          w('Third note wrong.'),
        ],
      },
    ],
  },
};
// Whoever waits at the end of a floor says something when they come in, and something else afterwards.
export const TALK = {
  gladstone: [
    'Halt! Nobody gets past! I was told to guard these stairs!',
    'Ten years, and nobody told me that I could stop. My knees hurt.',
  ],
  teapot: ['I am BOILING! And nobody has a lid!', 'Ahh. That is better. Would anybody like a cup?'],
  mothilda: ['Zzz... five more minutes...', 'Is it morning? I had the strangest dream. You were both in it.'],
  tock: ['Late late late late LATE!', 'Tick. Tock. Oh, that is so much slower. That is so much nicer.'],
  rusty: ['MMMPH! MMPH MMPH!', 'AIR! Sweet, sweet air! I have been trying to say hello since Tuesday.'],
  fog: ['Nobody can see anything. So nobody can see me. Good.', 'You looked for me? Most people just wait until I go away.'],
  hubert: ['NOM! Dusty! NOM! Is that a sock?', 'Bleh. I am so full. Thank you for making me stop.'],
  jacques: ['SURPRISE! And I cannot get back IN!', 'Oh, it is cozy in here. I will come out again when I want to.'],
  baron: ['Every light that is on is MINE!', 'You play very well. Nobody has played with me for years.'],
  cuddles: ['My head is stuck! Do not look at me!', 'I only wanted to see who was inside. It was me. It was a mirror.'],
  gloom: ['I am what is under the bed.', 'So that is what light is like. Can I keep one?'],
  gulp: ['I swallow EVERYTHING! It is not a hobby, it is a problem!', 'Burp. Pardon me. Here is your ceiling lamp back.'],
  topsy: ['WheeeEEEEeee help eeeEEEEeee!', 'Thank you. Which way is up? No, do not tell me.'],
  nox: ['Who is shining at my face? It is the middle of the day!', 'Oh, it is nighttime! I have overslept for eleven years.'],
  tickington: ['I am early! I am so early that I missed it!', 'On time, for once. I hardly know what to do with my paws.'],
  prism: ['Too many colors! Too many colors!', 'White. Just plain white. Bliss.'],
  blunder: ['WHERE ARE MY BELLS? I hung them up SOMEWHERE!', 'There they are! People always hear me coming now. It is only polite.'],
  cinder: ['I am NOT little! I am CONCENTRATED!', 'Sizzle. Fine. Maybe I was a bit hot-headed.'],
  puff: ['Mmmf! Mmf mmf!', 'PHOOOO! I was holding my breath until somebody noticed.'],
  bizz: ['Bzzz! Thieves! Honey thieves!', 'You painted my whole valley with honey. It is a mess. I love it.'],
};
