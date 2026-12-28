// Opaline's Potion Shop: the story and every customer, in order. Fourth grade math, from fractions to four-step problems.
import { s, n, pick, scene, cast, fx, gift, dance, L } from '../js/kit.js';
import { barPic } from './kinds.js';
import { pile, rich } from './frac.js';
import { pool, gremlins } from './tables.js';
const star = (text) => ({ t: 'star', text });
const opt = (nn, d, ok, why, effect) => ({ html: `${barPic(nn, d)}<b>${pile(nn, d)}</b>`, ok, why, effect });
export const NAMES = {
  opaline: 'Opaline',
  fizzwick: 'Fizzwick',
  bertha: 'Big Bertha',
  goldie: 'Goldie',
  snip: 'Officer Snip',
  haggle: 'Haggle',
  kevin: 'Kevin',
  grace: 'Admiral Grace',
  lettuce: 'Lettuce',
  clank: 'Captain Clank',
  bookworm: 'The Bookworm',
  boing: 'Boing',
  queen: 'Queen Wobble',
  zaza: 'Zaza',
};

export const SHOP = [
  /* 1 */ {
    id: 'opening',
    title: 'The grand opening',
    bg: 'grotto',
    icon: 'potion',
    idea: 'Fractions, and the first times tables',
    beats: [
      scene('grotto', 'opaline'),
      n(
        "There is a new shop at the bottom of Coral Street. The sign says OPALINE'S POTIONS. Underneath, in smaller letters, it says MOSTLY HARMLESS NOW.",
      ),
      s('opaline', "You must be my new apprentice! I'm Opaline. I used to be a wicked witch. I'm over it. Don't touch the green jar."),
      s('biscuit', 'Is it pickles?'),
      s('opaline', 'It is always pickles.'),
      s(
        'opaline',
        'Now, I have one small problem. When I was wicked, I never measured anything. I threw it all in and cackled. But nice people want potions that actually WORK.',
      ),
      s('opaline', 'And potions are all about parts. Half a cauldron of this. A quarter of that. Get it wrong, and somebody is a teapot.'),
      pick(
        ['I can measure things.', ['opaline', 'Oh, thank goodness.']],
        ['Has anybody been a teapot?', ['opaline', 'Mr. Pinch. Only for a weekend. He said it was restful.']],
        ['Do I get a hat?', ['opaline', 'You are wearing it, dear.']],
      ),
      cast('fizzwick'),
      n('Across the street, lights flash and a horn honks. A shrimp in a very tall hat bursts out of a very shiny shop.'),
      s('fizzwick', "FIZZWICK'S FAST POTIONS! Any potion, ONE MINUTE! Why measure, when you can GUESS?"),
      s('fizzwick', 'Fractions? HA! Nobody has time for fractions! I give you a week, madam. TOODLE-PIP!'),
      cast('opaline'),
      s('opaline', "Ignore him. Let's see what you know."),
      L('halffull', 'Half full', 'choose', {
        npc: 'opaline',
        ask: 'Fetch me the bottle that is exactly half full.',
        task: 'Which one is exactly one half?',
        hints: [
          'Half means the full part and the empty part are the same size.',
          'Count the boxes, then count the pink ones. Is it half of them?',
        ],
        win: 'Opaline holds it up to the light. "Half," she says. "Precisely half. I could weep."',
        make: (r) => {
          const k = r.pick([2, 3, 4, 5]);
          const o = [
            opt(k, 2 * k, true),
            opt(k - 1, 2 * k - 1, false, 'That one is less than half. There is more empty than full.', 'shrink'),
            opt(k + 1, 2 * k, false, 'That one is more than half. Look how little is empty.', 'grow'),
            opt(k, 2 * k + 1, false, 'So close! But count the empty boxes too.', 'spin'),
          ];
          return { opts: r.mix(o) };
        },
      }),
      cast('duncan'),
      s('duncan', "Hello. I'd like something to help me sleep. I keep lying awake, worrying that I might be scary."),
      L('firstpour', 'The first potion', 'pour', {
        npc: 'duncan',
        ask: 'Three quarters of a cauldron, please. Take your time.',
        task: 'Fill the cauldron to exactly the right amount, then serve it.',
        make: (r) => {
          const d = r.pick([4, 5, 6]);
          return {
            target: [d - 1, d],
            jugs: [[1, d]],
            marks: d,
            ask: `${d - 1} parts out of ${d}, please. Take your time.`,
            task: `Fill the cauldron to ${d - 1}/${d}, then serve it.`,
          };
        },
        win: 'Duncan falls asleep standing up. He looks very peaceful, for something with that many teeth.',
        teach: {
          title: 'Fractions',
          html: `<p>The bottom number says how many equal parts to cut the whole thing into. The top number says how many of them you want.</p><p>${pile(3, 4)} means: cut it into 4, and take 3.</p>`,
        },
        hints: ['The bottom number tells you the size of each jug.', 'The top number tells you how many jugs to pour.'],
      }),
      s('opaline', 'Now, deliveries. Our customers live across the pool, and the stepping stones are a bit... fussy.'),
      L('stones1', 'Fussy stones', 'stones', {
        npc: 'otto',
        ask: 'Mind how you go! Some of them only PRETEND to be stones.',
        make: (r) => {
          const k = r.pick([3, 4]);
          return pool(r, k, 0, { task: `Get to the other side.\nOnly step on numbers from the ${k} times table. The others sink!` });
        },
        win: 'You arrive dry. The potion arrives dry. Otto claps with all eight arms.',
        teach: {
          title: 'Crossing the pool',
          html: '<p>Start on the left side, and tap a stone next to you to step onto it. If you get stuck, step back the way you came.</p>',
        },
        hints: [
          'Count up in your head: what comes in that times table?',
          'Look two stones ahead before you step. Some ways do not go anywhere.',
        ],
      }),
      L('bigbottom', 'The biggest number', 'order', {
        npc: 'pinch',
        ask: 'Eighths are the strongest. Eight is the biggest number. Obviously.',
        task: 'Put the bottles in order, from the weakest to the strongest.\nMr. Pinch is wrong.',
        make: (r) => ({
          items: r.mix(
            r.pick([
              [
                [1, 2],
                [1, 3],
                [1, 4],
                [1, 8],
              ],
              [
                [1, 2],
                [1, 4],
                [1, 5],
                [1, 10],
              ],
              [
                [1, 3],
                [1, 5],
                [1, 6],
                [1, 12],
              ],
            ]),
          ),
        }),
        tip: 'Would you rather share a pancake with one friend, or with seven?',
        win: '"Hmph," says Mr. Pinch. He goes away to be wrong about something else.',
        hints: [
          'The more parts you cut something into, the smaller each part gets.',
          'With 1 on top, the biggest bottom number is the smallest fraction.',
        ],
      }),
      s('opaline', 'Oh, pickles. Somebody has let the jar gremlins out. They are not dangerous. They are only very, very annoying.'),
      L('imps1', 'Jar gremlins', 'pairs', {
        npc: 'opaline',
        ask: 'They will go back in, but only for exactly the right two cards.',
        make: (r) => gremlins(r, 3, 2, 6),
        task: 'Every gremlin wants two cards that multiply to make its number.\nThere have to be enough cards for everybody!',
        win: 'Three jars. Three lids. Three very small, very rude noises.',
        teach: {
          title: 'Two cards each',
          html: '<p>Tap two cards, and then the gremlin you want to give them to. If you change your mind, tap a gremlin in its jar and it will hop out again.</p>',
        },
        hints: [
          'Most numbers can be made in more than one way. Which gremlin has only one?',
          'If somebody is left with cards that do not work, let one of the others out and give it a different pair.',
        ],
      }),
      cast('snip'),
      s('snip', "Officer Snip. Potion Inspection. We've had reports of a teapot. Three tests. No tears."),
      L('snip', 'Boss: The inspection', 'pour', {
        npc: 'snip',
        foeName: "Snip's inspection",
        ask: 'Three tests. I shall be watching. With both eyes. Separately.',
        win: 'Officer Snip stamps your certificate so hard that the table breaks.',
        rounds: [
          {
            kind: 'pour',
            task: 'Fill the cauldron to 7/8, in exactly 3 pours.',
            target: [7, 8],
            jugs: [
              [1, 2],
              [1, 4],
              [1, 8],
            ],
            pours: 3,
            win: 'He sniffs it. He nods. He is asleep. He is awake again. He writes something down.',
            hints: ['Start with the biggest jug that fits.'],
          },
          {
            kind: 'stones',
            make: (r) => {
              const k = r.pick([6, 7]);
              return pool(r, k, 0, { task: `Cross the pool with a full tray.\nOnly step on numbers from the ${k} times table.` });
            },
            win: '"Not a drop spilled," he says, sadly. He likes it better when there is a mess.',
            hints: ['Not sure about one? Count on from a number that you do know.'],
          },
          {
            kind: 'order',
            task: 'Put them in order, from the weakest to the strongest.',
            make: (r) => ({
              items: r.mix([
                [1, 6],
                [1, 2],
                [2, 3],
                [5, 6],
                [1, 3],
              ]),
            }),
            win: 'All three passed. Something on his face moves. It might be a smile.',
            hints: ['Think of them all as sixths.'],
          },
        ],
      }),
      star('Open for business!'),
      dance('We are a real shop! With a real certificate! And a slightly broken table!', 'What is 6 × 7?', '42'),
    ],
  },
  /* 2 */ {
    id: 'sleepy',
    title: 'Half as sleepy',
    bg: 'kelp',
    icon: 'yarn',
    idea: 'Matching fractions, and taking big numbers apart',
    beats: [
      scene('grotto', 'opaline'),
      s('opaline', "We've had complaints. Three quarters of a sleep potion is TOO sleepy for small fish, and too little for sofas."),
      s('biscuit', 'Do sofas need to sleep?'),
      s('opaline', 'This one did. Now, the shelf is a mess, and half these labels mean the very same thing.'),
      L('twins', 'Same but different', 'choose', {
        npc: 'opaline',
        ask: 'One of these is the same amount, wearing a different hat.',
        make: (r) => {
          const [a, b] = r.pick([
              [2, 3],
              [3, 4],
              [1, 3],
              [2, 5],
              [1, 4],
            ]),
            k = r.pick([2, 3]);
          const o = [
            opt(a * k, b * k, true),
            opt(a, b * k, false, `Only the bottom number was changed. That one is much smaller than ${a}/${b}.`, 'shrink'),
            opt(a + k, b + k, false, `Adding the same to the top and bottom does not work. Compare the pictures!`, 'spin'),
            opt(Math.min(a * k + 1, b * k), b * k, false, 'One part too many. Line it up with the picture.', 'grow'),
          ];
          return {
            task: `Which one is the same as ${a}/${b}?`,
            opts: r.mix(o),
            teach: {
              title: 'The same amount',
              html: `<p>Cut every part in 2, and you get twice as many parts, but the same amount of potion. ${pile(1, 2)} is the same as ${pile(2, 4)}.</p><p>${barPic(a, b)}</p>`,
            },
          };
        },
        win: 'The labels sigh with relief.',
        hints: [
          'Multiply the top and the bottom by the same number.',
          'Look at the pink. Which bar has pink that is just as long as the one in the picture?',
        ],
      }),
      L('cut1', 'How many jars?', 'split', {
        npc: 'biscuit',
        ask: 'I started counting them. Then I sneezed.',
        make: (r) => {
          const rows = r.int(6, 8),
            across = r.int(7, 9);
          return {
            rows,
            across,
            task: `There are ${rows} rows, with ${across} jars in each. Nobody knows that one by heart, so cut the shelf in two!\nWork out both pieces, and then all of it.`,
          };
        },
        win: 'Biscuit says that is what he was GOING to say.',
        teach: {
          title: 'Cut it in two',
          html: "<p>Don't know 7 × 8? You might know 7 × 5, and 7 × 3. Put them together, and there it is: 35 and 21 make 56.</p>",
        },
        hints: ['Cutting after 5 is often nice, because fives are easy.', 'Then add the two pieces.'],
      }),
      L('mixjugs', 'Jugs that do not match', 'pour', {
        npc: 'queen',
        ask: 'Something for my nerves, darling. I have nine hundred of them.',
        make: (r) => {
          const o = r.pick([
            {
              target: [5, 6],
              jugs: [
                [1, 2],
                [1, 3],
                [1, 6],
              ],
            },
            {
              target: [2, 3],
              jugs: [
                [1, 2],
                [1, 4],
                [1, 6],
              ],
            },
            {
              target: [3, 4],
              jugs: [
                [1, 2],
                [1, 3],
                [1, 4],
              ],
            },
            {
              target: [7, 12],
              jugs: [
                [1, 2],
                [1, 3],
                [1, 4],
              ],
            },
          ]);
          return { ...o, pours: 2, task: `Fill it to ${o.target[0]}/${o.target[1]}, in exactly 2 pours.` };
        },
        win: 'All nine hundred of her nerves lie down at once.',
        hints: [
          'Cut everything into the same size of part, so that you can count them.',
          'If the jugs are halves and thirds, think in sixths. A half is 3 sixths.',
        ],
        teach: {
          title: 'Adding different fractions',
          html: `<p>You can only add parts of the same size. ${pile(1, 2)} and ${pile(1, 3)} do not match, but ${pile(3, 6)} and ${pile(2, 6)} do. That makes ${pile(5, 6)}.</p>`,
        },
      }),
      L('imps2', 'More gremlins', 'pairs', {
        npc: 'opaline',
        ask: 'I only opened the lid to say good morning!',
        make: (r) => gremlins(r, 4, 3, 8),
        task: 'Four gremlins, eight cards. Nobody may be left out.',
        win: 'The last one blows a raspberry from inside the jar. It fogs up the glass.',
        hints: [
          'Before you give anybody anything, find the gremlin with the fewest ways to be made.',
          'Look out for cards that several of them could use.',
        ],
      }),
      L('leftinjar', 'What is left in the jar', 'steps', {
        npc: 'opaline',
        ask: 'I have to know if I can go to lunch.',
        make: (r) => {
          const d = r.pick([8, 10, 12]),
            a = d - 1,
            x = r.int(2, 3),
            y = r.int(2, a - x - 2);
          return {
            story:
              'The giggle jar was {0} full this morning. Otto took {1} of a jar. Evie took {2} of a jar, and giggled all the way home. How full is it now?',
            nums: [{ v: [a, d] }, { v: [x, d] }, { v: [y, d] }],
            path: [
              [0, '-', 1],
              [3, '-', 2],
            ],
            plan: 'They both took some out. Take away one, then the other.',
          };
        },
        task: 'Click a number in the story, then what to do with it, then another number. Work out the answer to each step yourself.',
        win: 'There is enough for one more customer. She goes to lunch, giggling.',
        hints: [
          'The parts are all the same size, so just look at the top numbers.',
          'You can take them away one at a time, or add them together first.',
        ],
      }),
      L('overone', 'More than a whole one', 'line', {
        npc: 'boing',
        ask: 'BOING?',
        make: (r) => {
          const d = r.pick([3, 4]),
            k = r.pick(d === 4 ? [5, 6, 7] : [4, 5]);
          return { mark: [k, d], ticks: d, from: 0, to: 2, show: `Set the strength to ${pile(k, d)} of a dose` };
        },
        task: 'One dose is not enough for Boing. The top number is bigger than the bottom, and that is fine!',
        win: 'BOING. BOING. BOING. He is now on the roof.',
        hints: ['How many parts make one whole?', 'Go past 1, and keep counting the same size of spaces.'],
      }),
      cast('goldie'),
      s('goldie', "Good afternoon. I'm Goldie. I like things just right. Yesterday I sent back a bowl of water because it was too wet."),
      L('goldie', 'Boss: Goldie', 'choose', {
        npc: 'goldie',
        ask: 'Not too strong. Not too weak. I will KNOW.',
        win: '"That," says Goldie, "was just right." She faints from the shock.',
        rounds: [
          {
            kind: 'choose',
            make: (r) => {
              const o = [
                opt(5, 8, true),
                opt(3, 8, false, '"Too weak!" It has to be more than a half.', 'shrink'),
                opt(7, 8, false, '"Too STRONG!" It has to be less than three quarters.', 'grow'),
                opt(6, 8, false, '"That IS three quarters. I said LESS than three quarters."', 'spin'),
              ];
              return { opts: r.mix(o) };
            },
            task: 'Find the one that is more than 1/2, but less than 3/4.',
            win: '"Hm," she says. She sounds almost disappointed.',
            hints: ['Turn a half and three quarters into eighths.'],
          },
          {
            kind: 'pairs',
            make: (r) => gremlins(r, 4, 4, 9),
            task: 'Her four nephews all want a treat, and they are just as fussy as she is.\nTwo cards for each, and no swapping.',
            win: 'All four say thank you. One of them even means it.',
            hints: ['Start with the one that can only be made in one way.'],
          },
          {
            kind: 'order',
            make: (r) => ({
              items: r.mix([
                [3, 4],
                [2, 3],
                [5, 6],
                [1, 2],
                [7, 12],
              ]),
            }),
            task: 'Put all five in order, from the weakest to the strongest.\nShe is tapping her fin.',
            win: 'Just. Right.',
            hints: ['Turn them all into twelfths.'],
          },
        ],
      }),
      star('Just right, every time.'),
      dance("She said JUST RIGHT! She's never said that to ANYBODY!", 'What is half of 50?', '25'),
    ],
  },
  /* 3 */ {
    id: 'mysteryx',
    title: 'The mystery ingredient',
    bg: 'lagoon',
    icon: 'finder',
    idea: 'Algebra: finding a number you do not know',
    beats: [
      scene('grotto', 'opaline'),
      fx('shake'),
      n("A cloud of purple steam rolls across the street from Fizzwick's shop. When it clears, every label in the place has peeled off."),
      s('opaline', "My jars! I don't know how much anything WEIGHS! Everything's a mystery box!"),
      s('biscuit', 'Could we just call the mystery number something? Like Kevin?'),
      s('opaline', 'We call it x. It is a name for a number that we have not met yet. And to meet it, all we need is a balance.'),
      L('x1', 'Meet x', 'scale', {
        npc: 'opaline',
        ask: 'It balances. So both sides weigh the same. That is all you need to know!',
        make: (r) => {
          const x = r.int(4, 14),
            l = r.int(3, 9);
          return { a: 1, l, r: x + l };
        },
        task: 'Find out what one mystery box weighs. Whatever you take off one side, take off the other side too, so that it stays balanced.',
        win: '"Pleased to meet you, x," says Biscuit.',
        teach: {
          title: 'x is a number in a box',
          html: '<p>x + 3 = 10 means: a mystery box and 3 pebbles weigh the same as 10 pebbles. Take 3 off both sides, and the box is all alone. So x = 7.</p>',
        },
        hints: [
          'You want the box to be all alone on its side.',
          'How many pebbles are sitting with the box? Take that many off both sides.',
        ],
      }),
      L('x2', 'Lots of the same box', 'scale', {
        npc: 'opaline',
        ask: 'These all came out of the same crate, so they all weigh the same.',
        make: (r) => {
          const a = r.int(3, 5),
            x = r.int(4, 9);
          return { a, l: 0, r: a * x };
        },
        task: 'What does just one of these boxes weigh?\nThey are all alike.',
        win: 'Dried sea slug. That explains the smell.',
        teach: {
          title: '3x',
          html: '<p>3x is a short way to write 3 times x, or three mystery boxes. If 3x = 12, then share 12 out between the 3 boxes. Each one gets 4.</p>',
        },
        hints: ['Share the pebbles out fairly between the boxes.', 'It is a division.'],
      }),
      L('stonesx', 'Mystery stones', 'stones', {
        npc: 'gill',
        ask: 'The sign fell off. It only says 3x, and the rest is moss.',
        make: (r) => {
          const x = r.pick([6, 7, 8, 9]),
            a = r.int(3, 6);
          return pool(r, x, 0, { task: `The sign says: ${a}x = ${a * x}. Step only on numbers from the x times table.\nSo, what is x?` });
        },
        win: 'You are across, and you did not even need a sign. Gill puts it in his notebook.',
        hints: ['How many times does that go into the total? That is x.', 'Now count up in x, and look for those numbers.'],
      }),
      L('grumble1', 'The grumble machine', 'machine', {
        npc: 'opaline',
        ask: 'I found it in the attic. It eats numbers and spits out different ones.',
        make: (r) => {
          const add = r.pick([true, false]);
          return add
            ? { m: 1, c: r.int(6, 15), quiz: [{ x: r.int(20, 40) }, { back: r.int(50, 80) }] }
            : ((m) => ({ m, c: 0, quiz: [{ x: r.int(12, 15) }, { back: m * r.int(16, 25) }] }))(r.int(3, 9));
        },
        task: 'Feed it some numbers and work out what it does to them. It does the same thing every time.',
        win: 'It grumbles, but in a friendly way.',
        hints: ['Try 0, then 1, then 2. How much does the answer change each time?', 'To go backwards, do the opposite.'],
      }),
      L('x3', 'Boxes and pebbles', 'scale', {
        npc: 'fizzwick',
        ask: "I say it's nine! Or forty! One of those! NEXT!",
        make: (r) => {
          const a = r.int(2, 4),
            x = r.int(3, 9),
            l = r.int(2, 9);
          return { a, l, r: a * x + l };
        },
        task: 'Find out what one box weighs.\nThere are two things to do now. Which one should you do first?',
        win: 'Fizzwick has already left. He forgot his change.',
        hints: ['Get rid of the loose pebbles first.', 'Then share out what is left between the boxes.'],
      }),
      L('grumble2', 'The machine is in a mood', 'machine', {
        npc: 'opaline',
        ask: 'It has got crankier. I think it does two things now.',
        make: (r) => {
          const m = r.int(2, 6),
            c = r.int(1, 9),
            b = r.int(11, 15);
          return { m, c, quiz: [{ x: r.pick([20, 30, 50]) }, { back: b * m + c }] };
        },
        task: 'Work out the TWO things it does to every number.\nFeed it some numbers to find out.',
        win: 'It plays a little tune. You did not know that it could do that. Nor did it.',
        hints: [
          'What comes out when 0 goes in? That tells you one half of the rule.',
          'How much does the answer go up each time the number goes up by 1? That is the other half.',
        ],
      }),
      L('x4', 'Boxes on both sides', 'scale', {
        npc: 'opaline',
        ask: 'Oh, I never liked this sort. Good luck, dear.',
        make: (r) => {
          const b = r.int(1, 2),
            a = b + r.int(2, 3),
            x = r.int(2, 8),
            l = r.int(1, 7);
          return { a, l, b, r: (a - b) * x + l };
        },
        task: 'Find out what one box weighs.\nThere are boxes on both sides! You can take the same thing off both sides, even if you do not know what it weighs.',
        win: 'That is real algebra. Grown-ups have cried over less.',
        hints: ['Take one box off both sides. It is still balanced!', 'Keep going until the boxes are only on one side.'],
      }),
      cast('zaza'),
      s('zaza', "WELCOME BACK to the QUIZ ZONE! Tonight's round: THINK OF A NUMBER! I've thought of one! I've thought of LOADS!"),
      L('zaza', 'Boss: Think of a number', 'ask', {
        npc: 'zaza',
        ask: "I'm thinking of a number! It's a GOOD one!",
        win: '"THE CROWD GOES WILD!" shouts Zaza. The crowd is Biscuit. He goes wild.',
        rounds: [
          {
            kind: 'ask',
            make: (r) => {
              const x = r.int(6, 19),
                c = r.int(3, 12);
              return {
                answer: x,
                task: `I'm thinking of a number. I double it, then I add ${c}, and I get ${2 * x + c}. What is my number?`,
                traps: [[2 * x, 'That is what you had after taking away. But it was doubled, too.', 'There is one more step.']],
                how: `Go backwards. ${2 * x + c} take away ${c} is ${2 * x}. Then half of that is ${x}.`,
              };
            },
            win: '"She READ MY MIND, folks!"',
            hints: [
              'Go backwards! What was the last thing done to the number?',
              'The opposite of adding is taking away. The opposite of doubling is halving.',
            ],
          },
          {
            kind: 'scale',
            make: (r) => {
              const b = 2,
                a = r.int(5, 6),
                x = r.int(3, 7),
                l = r.int(3, 9);
              return { a, l, b, r: (a - b) * x + l };
            },
            task: 'Find x!',
            win: '"She DID it! And the box contained... a smaller box!"',
            hints: ['Boxes off both sides first.', 'Then the loose pebbles. Then share.'],
          },
          {
            kind: 'machine',
            make: (r) => {
              const m = r.int(4, 8),
                c = r.int(5, 14),
                b = r.int(12, 20);
              return { m, c, tries: 3, quiz: [{ x: 100 }, { back: b * m + c }] };
            },
            task: 'Work out what it does, in only THREE goes.\nChoose them wisely.',
            win: '"ONE HUNDRED went in, and she KNEW!"',
            hints: ['Which three numbers would tell you the most? One of them is 0.', 'Going backwards: take away first, then divide.'],
          },
        ],
      }),
      star('She knows x. Personally.'),
      dance("You're on first-name terms with x!", 'If x + 8 = 20, what is x?', '12'),
    ],
  },
  /* 4 */ {
    id: 'whale',
    title: 'A potion for a whale',
    bg: 'shoals',
    icon: 'plate',
    idea: 'Making it bigger and smaller',
    beats: [
      scene('shoals', 'bertha'),
      n('The shop goes dark. There is a very large eye at the window.'),
      s('bertha', "Hello! I'm Big Bertha! I'd come in, but last time I went in somewhere, I had to wear it home."),
      s('bertha', "I've had the hiccups since March. Every time I hiccup, a boat falls over. Have you got anything in my size?"),
      s('opaline', 'All my recipes are for ONE customer. A whale is... more than one customer.'),
      L('bigger', 'Whale size', 'table', {
        npc: 'bertha',
        ask: 'I count as quite a few people. Ask anybody.',
        make: (r) => {
          const from = r.pick([2, 3, 4]),
            k = r.int(3, 6),
            to = from * k;
          return {
            from,
            to,
            name: 'Hiccup cure',
            rows: [
              { name: 'Sea lemons', v: r.int(3, 9) },
              { name: 'Salt', v: r.int(12, 25), unit: 'pinches' },
              { name: 'Moonlight', v: [1, 2], unit: 'cups' },
            ],
            task: `Make this recipe big enough for ${to} people.\nRight now it feeds ${from}.`,
          };
        },
        win: 'Bertha drinks it in one go. She waits. She hiccups. Two boats fall over.',
        teach: {
          title: 'Scaling',
          html: '<p>If you need 3 times as many people, you need 3 times as much of <b>everything</b>. If you only change one thing, it tastes like a boot.</p>',
        },
        hints: [
          'How many times does the small number of people go into the big one?',
          'Multiply every line by that number. A half times 4 is 2.',
        ],
      }),
      L('smaller', 'A potion for a shrimp', 'table', {
        npc: 'fizzwick',
        ask: "I'm not here! I'm just looking! ...What IS that? Can I have a small one?",
        make: (r) => {
          const to = r.pick([2, 3]),
            k = r.pick([2, 4]),
            from = to * k;
          return {
            from,
            to,
            name: 'Calm down cordial',
            rows: [
              { name: 'Kelp', v: k * r.int(2, 5), unit: 'strips' },
              { name: 'Honey', v: k === 2 ? r.pick([3, 5, 7]) : r.pick([6, 10, 2]), unit: 'spoons' },
              { name: 'Bubbles', v: k * r.int(6, 12) },
            ],
            task: `Make this recipe smaller, for just ${to}.\nRight now it feeds ${from}. Some of the answers might be fractions.`,
          };
        },
        win: 'Fizzwick drinks it. For nearly a whole minute, he does not shout at all.',
        hints: ['Going smaller means dividing every line by the same number.', 'Half of 5 is 2 1/2. You can type it just like that.'],
      }),
      L('cut2', 'Shelves for a whale', 'split', {
        npc: 'bertha',
        ask: 'I bought some pickles. I may have bought ALL of the pickles.',
        make: (r) => {
          const rows = r.int(6, 9),
            across = r.int(12, 15);
          return { rows, across, task: `${rows} rows, and ${across} jars in every one. Cut the shelf so that it gets easy.` };
        },
        win: 'She eats them in the time it takes you to write the number down.',
        hints: ['Ten is the friendliest number there is. Where would you cut to get tens?'],
      }),
      L('barrel', 'Some of a barrel', 'steps', {
        npc: 'bertha',
        ask: 'Hic! Sorry about the lighthouse.',
        make: (r) => {
          const d = r.pick([3, 4, 5, 8]),
            nn = d - 1,
            u = r.int(4, 9),
            t = d * u,
            h = r.int(3, 8);
          return {
            story:
              'A full barrel holds {0} pickled shrimps. Bertha needs {1} of a barrel. We already have {2} shrimps in the cupboard. How many more do we have to buy?',
            nums: [{ v: t }, { v: [nn, d] }, { v: h }],
            path: [
              [0, 'x', 1],
              [3, '-', 2],
            ],
            plan: 'First find out how many shrimps she needs. Then take away the ones we have.',
          };
        },
        task: 'Two steps. To find a fraction of a number, multiply them.',
        win: 'The hiccups are getting smaller. Only one boat this time.',
        hints: ['To find 3/4 of 24, split 24 into 4 parts, then take 3 of them.', 'Now, do we need to buy all of those?'],
      }),
      L('seaweed', 'The seaweed bed', 'garden', {
        npc: 'opaline',
        ask: 'We need to grow our own. And I only have so much fence.',
        make: (r) => {
          const [w, t] = r.pick([
            [8, 3],
            [6, 4],
            [12, 2],
            [9, 4],
            [6, 6],
            [12, 3],
            [10, 4],
            [8, 5],
            [8, 6],
            [12, 4],
          ]);
          return {
            area: w * t,
            fence: 2 * (w + t),
            task: `Plan a garden with room for exactly ${w * t} plants. The fence has to go all the way around, and we have exactly ${2 * (w + t)} pieces of it.`,
          };
        },
        win: 'The seaweed grows overnight. By morning, it has opinions.',
        teach: {
          title: 'Area and perimeter',
          html: '<p>The <b>area</b> is how many squares are inside. Multiply how wide it is by how tall it is.</p><p>The <b>perimeter</b> is how far it is to walk all the way around the edge.</p>',
        },
        hints: [
          'Which two numbers multiply to make that many plants? There is more than one pair.',
          'Try each pair. How long would the fence be?',
        ],
      }),
      L('jars', 'Rolling beans', 'ask', {
        npc: 'opaline',
        ask: 'They get everywhere. I found one in my hair. It had moved in.',
        make: (r) => {
          const k = r.int(6, 9),
            f = r.int(5, 9),
            left = r.int(1, k - 1),
            t = k * f + left;
          return {
            answer: f + 1,
            traps: [
              [
                f,
                `${f} jars would hold ${k * f} beans. The other ${left} are rolling under the cupboard.`,
                'They need a jar too, even if it is not full.',
              ],
            ],
            task: `There are ${t} jumping beans, and each jar holds ${k}. How many jars do we need, so that every single bean is in a jar?`,
            unit: 'jars',
            how: `${t} ÷ ${k} is ${f}, with ${left} left over. The left over ones need a jar as well.`,
          };
        },
        win: 'Every bean is in a jar. The jars are now jumping.',
        hints: ['How many full jars can you make?', 'Is anything left over? Where does it go?'],
      }),
      L('imps3', 'Gremlins at sea', 'pairs', {
        npc: 'bertha',
        ask: 'Hic! Something just waved at me from inside my own ear.',
        make: (r) => gremlins(r, 4, 3, 12, 1),
        task: 'Four gremlins and nine cards, so one card is a trick.\nWhich one does nobody need?',
        win: "Bertha's ear is empty. She says it is echoey in there now.",
        hints: [
          'The big cards do not fit many gremlins. Place those first.',
          'One card is left over at the end. That is how it should be.',
        ],
      }),
      L('bathtub', 'Bertha has a bath', 'steps', {
        npc: 'bertha',
        ask: "I haven't had a proper bath since I was four tons.",
        make: (r) => {
          const a = r.int(12, 19),
            b = r.int(21, 34),
            c = r.int(35, 90);
          return {
            story:
              'The bath salts come in tubs. Each tub holds {0} cups, and Bertha needs {1} tubs. We spilled {2} cups on the way here. How many cups went into the bath?',
            nums: [{ v: b }, { v: a }, { v: c }],
            path: [
              [0, 'x', 1],
              [3, '-', 2],
            ],
            plan: 'Work out how many cups there were at the start, then take away what was spilled.',
          };
        },
        task: 'Big numbers! Scrap paper is allowed. All the best potion makers use it.',
        win: 'She sings in the bath. Windows break for miles around. It is lovely, though.',
        hints: ['Split the smaller number up. To do 24 × 13, do 24 × 10 and 24 × 3, and add them.', 'Then take away the spilled ones.'],
      }),
      L('bertha', 'Boss: The last hiccup', 'table', {
        npc: 'bertha',
        foeName: "Bertha's hiccups",
        ask: "I can feel one coming. It's a BIG one. Hurry!",
        win: 'She takes a breath. Everybody hides. Nothing happens. "Oh!" says Bertha. "It is GONE!" The boats have a parade.',
        rounds: [
          {
            kind: 'table',
            make: (r) => {
              const from = 4,
                k = r.pick([5, 6]);
              return {
                from,
                to: from * k,
                name: 'Extra strong cure',
                rows: [
                  { name: 'Sea lemons', v: r.int(6, 9) },
                  { name: 'Pepper', v: [3, 4], unit: 'spoons' },
                  { name: 'Thunder', v: [1, 2], unit: 'jars' },
                  { name: 'Ice', v: r.int(13, 18), unit: 'cubes' },
                ],
              };
            },
            task: 'Make this cure whale size.\nIt is the strongest one in the book.',
            win: 'It smokes. That is a good sign.',
            hints: ['How many times bigger is it?', 'For 3/4 times 5: that is 15 quarters. How many wholes is that?'],
          },
          {
            kind: 'ask',
            make: (r) => {
              const k = r.int(7, 9),
                f = r.int(11, 14),
                left = r.int(2, k - 1),
                t = k * f + left;
              return {
                answer: f,
                traps: [[f + 1, 'That last bottle would not be full.', 'She only wants full ones.']],
                task: `We have ${t} cups of cure. Each bottle takes ${k} cups. How many bottles can we fill right up to the top?`,
                unit: 'bottles',
                how: `${t} ÷ ${k} is ${f}, with ${left} left over. That is not enough for another full bottle.`,
              };
            },
            win: 'Corks in. Stand back.',
            hints: ['This time, the left over cups do not count. Why not?'],
          },
          {
            kind: 'steps',
            make: (r) => {
              const a = r.int(3, 5),
                b = r.int(12, 16),
                d = r.pick([2, 4]),
                tot = a * b * d;
              return {
                story: 'She has to take {0} big gulps every hour, for {1} hours. Every gulp is {2} cups. How many cups is that altogether?',
                nums: [{ v: a }, { v: b }, { v: d }],
                path: [
                  [0, 'x', 1],
                  [3, 'x', 2],
                ],
                plan: `How many gulps in all? Then how many cups?`,
                tot,
              };
            },
            task: 'How much will she drink?',
            win: 'Gulp. Gulp. Gulp...',
            hints: ['First find out how many gulps there are altogether.'],
          },
        ],
      }),
      star('No boats were harmed. Recently.'),
      dance('WE CURED A WHALE! That is the biggest customer there IS!', 'What is 12 × 12?', '144'),
    ],
  },
  /* 5 */ {
    id: 'till',
    title: 'The cash register',
    bg: 'party',
    icon: 'star',
    idea: 'Money and decimals',
    beats: [
      scene('grotto', 'opaline'),
      s(
        'opaline',
        "We're famous! There's a line all the way to the kelp! There's just one thing. When I was wicked, nobody ever PAID me. What do I do with all these little round things?",
      ),
      s('biscuit', 'Those are coins.'),
      s('opaline', 'I have been putting them in the potions.'),
      L('change', 'The right change', 'coins', {
        npc: 'otto',
        ask: "I'll have a bottle of Quick Feet. Here you go!",
        make: (r) => {
          const pay = r.pick([500, 1000]),
            price = pay - 5 * r.int(9, 58);
          return {
            total: pay - price,
            task: `It costs $${(price / 100).toFixed(2)}, and Otto gives you $${(pay / 100).toFixed(2)}. Give him his change.\n`,
          };
        },
        win: 'Otto counts it with four arms and shakes your hand with the others.',
        hints: ['Count up from the price. How much to get to the next whole dollar?', 'Then how many more dollars to get to what he paid?'],
      }),
      L('dots', 'The dot matters', 'order', {
        npc: 'pinch',
        ask: 'Point four five is more than point five. Forty-five! Five! I rest my case.',
        task: 'Put the prices in order, from the smallest to the biggest.\nMr. Pinch is wrong again.',
        decimal: true,
        ends: ['Smallest', 'Biggest'],
        make: (r) => ({
          items: r.mix(
            r.pick([
              ['0.5', '0.45', '0.06', '0.39'],
              ['0.7', '0.65', '0.07', '0.8'],
              ['1.2', '1.09', '0.98', '1.15'],
              ['0.3', '0.29', '0.4', '0.04'],
            ]),
          ),
        }),
        tip: '0.5 is the same as 0.50. Give them all two places, and look again.',
        win: '"I was testing you," says Mr. Pinch. He was not.',
        teach: {
          title: 'Decimals',
          html: `<p>After the dot, the first place is tenths and the second is hundredths. 0.5 is ${pile(5, 10)}, which is the same as ${pile(50, 100)}. So 0.5 is bigger than 0.45.</p>`,
        },
        hints: [
          'Look at the first number after the dot before you look at the second.',
          'You can put a 0 on the end of a decimal without changing it.',
        ],
      }),
      L('dial', 'Point something', 'line', {
        npc: 'norman',
        ask: 'I can point at this. It is my whole thing.',
        decimal: true,
        make: (r) => {
          const t = r.pick([10, 20]),
            k = t === 10 ? r.pick([3, 4, 6, 7, 9]) : r.pick([3, 7, 9, 13, 15, 17]);
          return {
            mark: [k, t],
            ticks: t,
            show: `Set it to ${t === 10 ? (k / 10).toFixed(1) : (k / 20).toFixed(2)}`,
            labels: { [t / 2]: '0.5' },
          };
        },
        task: 'Set the strength. It is written as a decimal this time.',
        win: 'Norman points at it. He approves.',
        hints: ['How much is each space worth? Count how many there are between 0 and 1.', 'Start from 0.5 and count on, or count back.'],
      }),
      L('stones25', 'The quarter stones', 'stones', {
        npc: 'haggle',
        ask: 'Exact change only! That is what the troll says. I am the troll.',
        make: (r) =>
          pool(r, 25, 0, { task: 'You only have quarters, which are 25 cents each.\nStep only on prices that you could pay exactly.' }),
        win: 'Haggle counts the quarters. Then he counts them again, more hopefully.',
        hints: ['Four quarters make a dollar. So 25, 50, 75, 100, and then it starts again.'],
      }),
      L('fewest', 'Heavy pockets', 'coins', {
        npc: 'haggle',
        ask: 'Not too many coins, if you please. I am carrying a LOT of lamps.',
        fewest: true,
        make: (r) => {
          const t = r.int(1, 3) * 100 + r.pick([41, 67, 83, 92, 74, 38]);
          return { total: t, task: `Give him $${(t / 100).toFixed(2)}, using as few coins as you possibly can.` };
        },
        win: 'He tries to pay you with a lamp. You already have nine.',
        hints: ['Always take the biggest coin that still fits.', 'Dollars first. Then 25s, 10s, 5s, and 1s.'],
      }),
      L('giggle', 'Giggle Juice', 'steps', {
        npc: 'evie',
        ask: 'Giggle Juice! LOTS of Giggle Juice! I am ALREADY giggling!',
        money: true,
        make: (r) => {
          const k = r.int(3, 6),
            p = r.pick([1.25, 1.5, 2.25, 0.75, 1.75]),
            pay = Math.ceil((k * p + 0.5) / 5) * 5;
          return {
            story: 'Evie buys {0} bottles of Giggle Juice. Each bottle costs {1}. She pays with {2}. How much change does she get?',
            nums: [{ v: k }, { v: p, money: true }, { v: pay, money: true }],
            path: [
              [0, 'x', 1],
              [2, '-', 3],
            ],
            plan: 'Find out what they cost altogether. Then take that away from what she paid.',
          };
        },
        task: 'Work out her change. You can type money like 4.50',
        win: 'She spends the change on more Giggle Juice.',
        hints: ['What do all the bottles cost together?', 'Change is what she paid, take away what it cost.'],
      }),
      L('sharebill', 'Splitting the bill', 'steps', {
        npc: 'gill',
        ask: 'My class would like to pay together. They have been arguing about it since Tuesday.',
        money: true,
        make: (r) => {
          const f = r.pick([4, 5, 6]),
            each = r.pick([1.5, 2.25, 2.5, 3.25]),
            b = r.int(2, 3),
            pb = r.pick([1.5, 2, 2.5]),
            tot = f * each,
            c = tot - b * pb;
          return {
            story:
              'The class buys one big bottle for {0} and {1} small bottles for {2} each. The bill is shared equally between {3} little fish. How much does each fish pay?',
            nums: [{ v: c, money: true }, { v: b }, { v: pb, money: true }, { v: f }],
            path: [
              [1, 'x', 2],
              [0, '+', 4],
              [5, '/', 3],
            ],
            plan: 'Find the cost of the small bottles, add the big one, then share it out.',
          };
        },
        task: 'Three steps this time.',
        win: 'They all pay at once. It rains coins for some time.',
        hints: ['What do the small bottles cost altogether?', 'Then what is the whole bill? Then share it.'],
      }),
      cast('haggle'),
      s(
        'haggle',
        "Haggle's the name! I'd like to buy the shop. No? Then I'll have a DISCOUNT. I'm very hard to say no to. I just don't listen.",
      ),
      L('hagglemath', 'Boss: Haggle', 'steps', {
        npc: 'haggle',
        ask: 'Quick as you like! While I am still talking! I am ALWAYS still talking!',
        win: '"Cleaned out," moans Haggle. "By a CHILD. With CORRECT CHANGE." He leaves you a lamp.',
        rounds: [
          {
            kind: 'choose',
            make: (r) => {
              const [a, pa, b, pb] = r.pick([
                  [3, 2.4, 5, 3.5],
                  [4, 3.6, 6, 4.8],
                  [2, 1.9, 5, 4.25],
                  [3, 2.7, 4, 3.4],
                ]),
                ea = pa / a,
                eb = pb / b,
                better = ea < eb ? 0 : 1,
                m = (x) => '$' + x.toFixed(2);
              return {
                opts: [
                  {
                    html: `<b>${a} bottles for ${m(pa)}</b>`,
                    ok: better === 0,
                    why: `That is ${m(ea)} for each bottle. The other one is ${m(eb)} each.`,
                  },
                  {
                    html: `<b>${b} bottles for ${m(pb)}</b>`,
                    ok: better === 1,
                    why: `That is ${m(eb)} for each bottle. The other one is ${m(ea)} each.`,
                  },
                ],
              };
            },
            task: 'Which deal is cheaper for each bottle?\nHe says they are "exactly the same". They are not.',
            win: '"Lucky guess!" says Haggle. It was not a guess.',
            hints: ['Work out what just one bottle costs in each deal.'],
          },
          {
            kind: 'coins',
            fewest: true,
            make: (r) => {
              const p = r.int(2, 6) * 100 + r.pick([13, 26, 49, 58]);
              return {
                total: 1000 - p,
                task: `It costs $${(p / 100).toFixed(2)}, and he pays with $10.00. Give him his change.\nUse as few coins as you can.`,
              };
            },
            win: 'He bites every coin to check it. One of them bites him back.',
            hints: ['First work out how much change. Count up to the next dollar.', 'Then biggest coins first.'],
          },
          {
            kind: 'steps',
            money: true,
            make: (r) => {
              const k = r.int(4, 6),
                p = r.pick([3.5, 4.5, 2.5]),
                off = r.pick([1.5, 2, 2.5]),
                pay = Math.ceil((k * p - off + 1) / 10) * 10;
              return {
                story:
                  '"I want {0} lamp polishes at {1} each, and {2} off the whole lot because I am handsome. Here is {3}. Keep up!" How much change does he get?',
                nums: [{ v: k }, { v: p, money: true }, { v: off, money: true }, { v: pay, money: true }],
                path: [
                  [0, 'x', 1],
                  [4, '-', 2],
                  [3, '-', 5],
                ],
                plan: 'The cost of them all, take away the discount, then the change.',
              };
            },
            task: 'Opaline says to let him have it. He IS quite handsome, for a hagfish.',
            win: '"And that," you tell him, "is the correct change."',
            hints: ['What would it cost with no discount?', 'Take off the discount. Then work out his change.'],
          },
        ],
      }),
      star('Not one coin in the potions.'),
      dance('We made MONEY! And hardly any of it got DRUNK!', 'How many cents are in $2.50?', '250'),
    ],
  },
  /* 6 */ {
    id: 'rush',
    title: 'The night of the yawns',
    bg: 'reef',
    icon: 'lantern',
    idea: 'Word problems, and trickier tables',
    beats: [
      scene('reef', 'snip'),
      n('It starts with Officer Snip. He yawns. Then Biscuit yawns. Then the whole street yawns.'),
      s('snip', 'There is something in the... aaaah... water. Whole kingdom is... aaaah... dropping off.'),
      cast('opaline'),
      s(
        'opaline',
        "It's a sleep potion! A dreadful one! Somebody poured a WHOLE BATCH of it into the sea! Nobody could make it THAT badly unless they...",
      ),
      s('biscuit', 'Unless they were guessing?'),
      s(
        'opaline',
        "Fizzwick. We'll deal with him later. We need Wake-Up Tonic for everybody, and we need it TONIGHT. The orders are pouring in. Read them carefully! They're written by people who are half asleep.",
      ),
      L('night1', "Evie's party", 'steps', {
        npc: 'evie',
        ask: 'Party... still going... zzz... no it is NOT...',
        make: (r) => {
          const [t, g, d, b] = r.pick([
            [6, 8, 3, 12],
            [5, 8, 3, 10],
            [7, 6, 2, 12],
            [8, 9, 2, 12],
            [6, 10, 4, 8],
            [9, 8, 3, 6],
          ]);
          return {
            story:
              'There are {0} tables at the party, and {1} guests at every table. Each guest needs {2} drops of tonic. There are {3} drops in a bottle. How many bottles does Evie need?',
            nums: [{ v: t }, { v: g }, { v: d }, { v: b }],
            path: [
              [0, 'x', 1],
              [4, 'x', 2],
              [5, '/', 3],
            ],
            plan: 'How many guests? How many drops? How many bottles?',
          };
        },
        task: 'Three steps. What do you need to know first?',
        win: 'The party wakes up all at once and starts a conga line.',
        hints: [
          'Start with: how many guests are there altogether?',
          'Then how many drops do they all need?',
          'Then how many bottles is that?',
        ],
      }),
      L('night2', 'Kevin on the road', 'steps', {
        npc: 'kevin',
        ask: "I'm sleep-swimming, I'm afraid. I'm terribly sorry about your fence.",
        make: (r) => {
          const a = r.int(8, 14),
            h = r.int(3, 5),
            b = r.int(5, 7),
            h2 = 2,
            left = r.int(9, 30),
            tot = a * h + b * h2 + left;
          return {
            story:
              'It is {0} miles to the palace. Kevin swam {1} miles every hour for {2} hours. Then he got sleepy, and swam {3} miles every hour for {4} hours. He is wearing {5} hats. How far does he still have to go?',
            nums: [{ v: tot }, { v: a }, { v: h }, { v: b }, { v: h2 }, { v: r.int(3, 9) }],
            path: [
              [1, 'x', 2],
              [3, 'x', 4],
              [6, '+', 7],
              [0, '-', 8],
            ],
            plan: 'Two bits of swimming. Add them together, then see what is left of the trip.',
          };
        },
        task: 'Careful. Not every number in the story matters!',
        win: 'He arrives, still asleep, and delivers a speech about filing.',
        hints: [
          'How far did he go before he got sleepy?',
          'How far after that? How far is that altogether?',
          'Do the hats matter? They do not. They are very nice hats, though.',
        ],
      }),
      L('imps4', 'Sleepy gremlins', 'pairs', {
        npc: 'grace',
        ask: 'All hands on deck! ...Whose hands are THOSE? Why are they so small?',
        make: (r) => gremlins(r, 5, 3, 9),
        task: "Five of them have got onto the Admiral's ship. There are ten cards, and every one is needed.",
        win: 'The ship stops giggling. The Admiral starts snoring.',
        hints: [
          'Which numbers can only be made in one way? Do those first.',
          'If you get stuck at the end, let the last two out and swap.',
        ],
      }),
      L('night4', "Norman's new bed", 'steps', {
        npc: 'norman',
        ask: 'I am not sick. This is just how I am.',
        money: true,
        make: (r) => {
          const w = r.pick([4.5, 3.25, 5.5, 2.75]),
            k = r.int(6, 8),
            gift = r.pick([5, 8, 10]),
            more = r.pick([3.5, 6, 7.25, 9.5]);
          return {
            story:
              'Norman has saved {0} every week for {1} weeks. His grandmother gave him {2}. The bed he wants costs {3}. How much more does he need?',
            nums: [{ v: w, money: true }, { v: k }, { v: gift, money: true }, { v: w * k + gift + more, money: true }],
            path: [
              [0, 'x', 1],
              [4, '+', 2],
              [3, '-', 5],
            ],
            plan: 'What has he saved? Add the present. Then compare it with the price.',
          };
        },
        task: 'It is not really an emergency. But he did wait in line.',
        win: 'He falls asleep on the counter. He may have been asleep the whole time.',
        hints: ['How much has he saved all by himself?', 'Add what his grandmother gave him. Is it enough?'],
      }),
      L('stones2', 'Slippery stones', 'stones', {
        npc: 'clank',
        ask: 'I AM A MACHINE. I DO NOT SLIP. I AM MERELY LYING DOWN QUICKLY.',
        make: (r) => {
          const [k, n] = r.pick([
            [6, 4],
            [4, 3],
            [8, 3],
            [6, 9],
            [9, 2],
          ]);
          return pool(r, k, n, {
            task: `Step on numbers from the ${k} times table.\nBut NOT if they are in the ${n} times table as well! Those ones are slippery.`,
          });
        },
        win: 'Captain Clank follows your exact footsteps, one by one, beeping.',
        hints: ['Check two things for every stone: is it in the first table, and is it NOT in the second?'],
      }),
      L('night6', 'The library floor', 'steps', {
        npc: 'bookworm',
        ask: 'I dropped off on a cookbook. I am covered in gravy.',
        money: true,
        make: (r) => {
          const w = r.int(8, 12),
            t = r.int(6, 9),
            have = r.int(8, 20),
            p = r.pick([0.5, 1.5, 2]);
          return {
            story:
              'The library floor is {0} squares long and {1} squares wide. {2} squares are already covered in pillows. A pillow covers one square and costs {3}. How much will it cost to cover the rest?',
            nums: [{ v: w }, { v: t }, { v: have }, { v: p, money: true }],
            path: [
              [0, 'x', 1],
              [4, '-', 2],
              [5, 'x', 3],
            ],
            plan: 'How many squares are there? How many still need a pillow? What does that cost?',
          };
        },
        task: 'The whole floor is a soft landing by morning. Or it will be, if you get this right.',
        win: 'Forty readers fall over at once. It goes "pomf".',
        hints: ['The number of squares on the floor is the area.', 'Take away the ones that already have a pillow.'],
      }),
      scene('party', 'fizzwick'),
      n("You march across the street. Fizzwick's shop is full of smoke and buckets."),
      s('fizzwick', "It wasn't ME! It was a BIT me. I said it needed SOME sleepy moss, and SOME is a perfectly good number!"),
      s('fizzwick', "Oh, you think you're so CLEVER, with your measuring? Then I challenge you! Three orders! First one to get it RIGHT!"),
      L('fizzwick', 'Boss: Fizzwick', 'steps', {
        npc: 'fizzwick',
        ask: "Ready? I've already finished! The answer's a MILLION!",
        win: 'Fizzwick looks at your answers. He looks at his. All of his say "a lot". He sits down on a bucket, very quietly.',
        rounds: [
          {
            kind: 'steps',
            make: (r) => {
              const b = r.pick([6, 8, 9]),
                k = r.int(12, 15),
                g = r.pick([3, 4]),
                tot = b * k,
                used = g * r.int(5, 9),
                rest = tot - used;
              return {
                story:
                  '"I have {0} boxes, with {1} bottles in every box. I broke {2} of them, dancing. Then {3} shops each took {4}. How many have I got left?"',
                nums: [{ v: b }, { v: k }, { v: r.int(5, 9) }, { v: g }, { v: used / g }],
                path: [
                  [0, 'x', 1],
                  [5, '-', 2],
                  [3, 'x', 4],
                  [6, '-', 7],
                ],
                plan: 'All the bottles, less the broken ones, less what the shops took.',
                rest,
              };
            },
            task: 'Fizzwick says "ELEVEN HUNDRED!" He is wrong. What is it really?',
            win: '"I was CLOSE," says Fizzwick. He was not close.',
            hints: ['How many bottles were there at the start?', 'How many did the shops take altogether?'],
          },
          {
            kind: 'steps',
            make: (r) => {
              const [t, a, d] = r.pick([
                  [60, 3, 4],
                  [80, 3, 5],
                  [72, 5, 8],
                  [54, 2, 3],
                ]),
                p = r.int(2, 5);
              return {
                story:
                  '"{0} customers came in today. {1} of them asked for their money back. I charge {2} dollars each. How many dollars did I keep?"',
                nums: [{ v: t }, { v: [a, d] }, { v: p }],
                path: [
                  [0, 'x', 1],
                  [0, '-', 3],
                  [4, 'x', 2],
                ],
                plan: 'How many wanted their money back? How many did not? What did those ones pay?',
              };
            },
            task: 'He says "ALL OF THEM!" That is not a number of dollars.',
            win: '"That many wanted it back?" he says. "That... that is a lot of people."',
            hints: ['Find the ones who asked for their money back.', 'So how many did NOT ask?'],
          },
          {
            kind: 'ask',
            make: (r) => {
              const x = r.int(7, 15),
                a = r.int(3, 5),
                c = r.int(4, 11);
              return {
                answer: x,
                task: `"I put the same amount of moss in ${a} pots, and then ${c} more spoons in the sink. I used ${a * x + c} spoons. I haven't the FOGGIEST how much went in each pot." Work it out for him.`,
                unit: 'spoons',
                traps: [[a * x, 'That is how much went in all the pots together.', 'He used more than one pot.']],
                how: `Take the ${c} in the sink away, which leaves ${a * x}. Share that between ${a} pots.`,
              };
            },
            win: '"You can find that out?" whispers Fizzwick. "Just from... numbers?"',
            hints: ['Take away what went in the sink.', 'Share the rest between the pots.'],
          },
        ],
      }),
      star('Read it twice, solve it once.'),
      dance('You beat FIZZWICK! But... he looks really sad. Can we dance QUIETLY?', 'What is 100 − 37?', '63'),
    ],
  },
  /* 7 */ {
    id: 'batch',
    title: 'The big batch',
    bg: 'cave',
    icon: 'rainbow',
    idea: 'Everything at once',
    beats: [
      scene('party', 'fizzwick'),
      s('fizzwick', 'All right. All RIGHT. I have a confession.'),
      s(
        'fizzwick',
        "I can't do fractions. I never could. When we did them at school, everybody else got it, and I was too embarrassed to ask. So I just started talking very fast.",
      ),
      s('fizzwick', "Every number I've ever said was a guess. Every. Single. One."),
      pick(
        ['I could show you.', ['fizzwick', '...You would do that? After the bucket business?']],
        ['Lots of people find them hard.', ['fizzwick', 'They DO? Why did nobody SAY?']],
        ['You could have just asked.', ['fizzwick', 'That sounds so easy when YOU say it.']],
      ),
      L('mistake1', "Fizzwick's first try", 'choose', {
        npc: 'fizzwick',
        ask: 'A half and a third. One and one is two. Two and three is five. Two fifths! ...Why are you making that face?',
        task: 'He says 1/2 + 1/3 = 2/5. What would you tell him?\n',
        make: (r) => ({
          opts: r.mix([
            { html: 'Two fifths is less than the half you started with. You added some, so it has to get bigger!', ok: true },
            {
              html: 'You should have multiplied the bottoms and added the tops. It is 2/6.',
              ok: false,
              why: '2/6 is just a third. That is even smaller than what he said!',
            },
            { html: 'It is right, but you should write it as 0.25.', ok: false, why: '2/5 is 0.4, and it is not right anyway.' },
          ]),
        }),
        tip: 'Draw it. Is the answer bigger or smaller than a half?',
        win: '"It got SMALLER?" gasps Fizzwick. "But I put MORE in! OH. OH! So THAT is why the soup exploded!"',
        hints: ['Is 2/5 more than a half, or less?'],
      }),
      L('mistake2', 'His second try', 'pour', {
        npc: 'fizzwick',
        ask: "Let me pour. You check. A half, and a third, and... wait. Don't tell me. SIXTHS!",
        task: 'Pour a half and a third, using only the 1/6 jug.\nShow him how it is done.',
        target: [5, 6],
        show: rich('1/2 + 1/3'),
        jugs: [[1, 6]],
        marks: 6,
        win: '"Five sixths," says Fizzwick slowly. "Five. Sixths. I did a FRACTION." He takes off his hat. There is a much smaller hat underneath.',
        hints: ['How many sixths are in a half?', 'How many sixths are in a third?'],
      }),
      n('Then the lights go out, all the way down the street. From one end of Merlandia to the other, there is no sound but snoring.'),
      scene('grotto', 'opaline!'),
      s('biscuit', 'Opaline? Opaline! Oh no. Even Opaline!'),
      s(
        'fizzwick',
        'There is one thing that could wake everybody at once. The Great Dawn Potion. But the recipe was torn in half, a hundred years ago, by two bakers who fell out.',
      ),
      n('He reaches into his smallest hat. He takes out half of a very old piece of paper.'),
      s('fizzwick', "I've got this half. It was my grandpa's. I never told anybody. I couldn't read it."),
      s('biscuit', "The other half's on OPALINE'S wall! In the frame! With the pickles on it!"),
      scene('cave', 'fizzwick'),
      n('The Great Cauldron sits in the mountain under the city. It is as big as a ballroom. Nobody has lit it for a hundred years.'),
      L('dawn1', 'For the whole kingdom', 'table', {
        npc: 'fizzwick',
        ask: 'The recipe serves eight. How many are there of US?',
        make: (r) => {
          const k = r.pick([100, 150, 200]);
          return {
            from: 8,
            to: 8 * k,
            name: 'Great Dawn Potion',
            rows: [
              { name: 'Sunrise', v: [1, 2], unit: 'cups' },
              { name: 'Cold toes', v: r.int(3, 6) },
              { name: 'Alarm bells', v: r.int(11, 15) },
              { name: 'Coffee', v: [1, 4], unit: 'cups' },
            ],
            task: `Make enough for all ${8 * k} people in Merlandia.\nThe recipe is for 8.`,
          };
        },
        win: '"I did the bells!" says Fizzwick. "I MULTIPLIED them! By MYSELF!"',
        hints: ['How many eights are there in the number of people?', 'Half of 100 is 50. A quarter of 100 is 25.'],
      }),
      L('dawn2', 'The fire', 'garden', {
        npc: 'fizzwick',
        ask: 'It has to be the right shape, or it goes out. It says so here. I think. Is that a 9 or a duck?',
        make: (r) => {
          const [w, t] = r.pick([
            [12, 6],
            [9, 8],
            [12, 5],
            [10, 6],
          ]);
          return {
            area: w * t,
            fence: 2 * (w + t),
            task: `Lay out a fire with exactly ${w * t} coals, and ${2 * (w + t)} stones around the edge.\nOne coal goes in each square.`,
          };
        },
        win: 'WHOOMPH. The mountain is suddenly very cozy.',
        hints: ['Find pairs of numbers that multiply to make the coals.', 'Which pair has the right distance around it?'],
      }),
      L('dawn3', 'How long to stir?', 'scale', {
        npc: 'fizzwick',
        ask: "It just says '5x + 12 = 2x + 45'. That's not even WORDS.",
        a: 5,
        l: 12,
        b: 2,
        r: 45,
        task: 'Find x.\nx is how many times to stir.',
        win: '"Eleven!" shouts Fizzwick. "It was never a secret code! It was just a NUMBER in a BOX!"',
        hints: ['Take the same number of boxes off both sides.', 'Then the pebbles. Then share.'],
      }),
      L('cauldron', 'Boss: The Great Cauldron', 'steps', {
        npc: 'fizzwick',
        foeName: 'The Great Cauldron',
        ask: "It's boiling! It's WOBBLING! Four more things! I believe in you! I believe in BOTH of us!",
        win: 'The Great Cauldron takes a deep breath. And then it sings.',
        rounds: [
          {
            kind: 'pour',
            make: (r) => ({
              ...r.pick([
                {
                  target: [11, 12],
                  jugs: [
                    [1, 2],
                    [1, 3],
                    [1, 4],
                    [1, 12],
                  ],
                  pours: 3,
                },
                {
                  target: [5, 6],
                  jugs: [
                    [1, 2],
                    [1, 4],
                    [1, 12],
                    [1, 6],
                  ],
                  pours: 3,
                },
              ]),
              once: true,
            }),
            task: 'Hit the mark, in exactly 3 pours.\nYou can only use each jug once.',
            win: 'It turns gold.',
            hints: ['Turn all of the jugs into twelfths.', 'Which three of them add up to it?'],
          },
          {
            kind: 'pairs',
            make: (r) => gremlins(r, 5, 4, 12, 1),
            task: 'The gremlins want to help. That is the most worrying thing of all.\nFive gremlins, eleven cards, one trick.',
            win: 'They stir. They are actually very good at it.',
            hints: ['Biggest cards first. They fit the fewest gremlins.'],
          },
          {
            kind: 'order',
            make: (r) => ({ items: r.mix(['0.5', '2/3', '0.25', '3/4', '0.3']), decimal: false, mixed: true }),
            task: 'Put them in order, from the smallest to the biggest.\nFractions AND decimals! Get it wrong, and it curdles.',
            win: 'No lumps. Not one.',
            hints: ['0.5 is a half, and 0.25 is a quarter.', '0.3 is 3 tenths. Is that more or less than a quarter?'],
            ends: ['Smallest', 'Biggest'],
          },
          {
            kind: 'machine',
            make: (r) => {
              const m = r.int(5, 9),
                c = r.int(7, 15),
                b = r.int(12, 20);
              return { m, c, tries: 3, quiz: [{ x: r.pick([40, 60, 100]) }, { back: b * m + c }] };
            },
            task: 'Work out what the bellows do, in three tries.\nThey do the same thing every time.',
            win: 'Puff. Puff. PUFF.',
            hints: ['Try 0 first, then 1.', 'Backwards means take away, then divide.'],
          },
          {
            kind: 'steps',
            make: (r) => {
              const [a, d] = r.pick([
                  [3, 4],
                  [2, 3],
                  [5, 6],
                ]),
                st = r.pick([12, 24]),
                h = r.pick([10, 20]),
                c = r.pick([2, 5]);
              const homes = st * h;
              return {
                story:
                  'There are {0} streets in the city, and {1} houses on every street. {2} of the houses have the window open already. Every house with a CLOSED window needs {3} puffs of steam to wake it up. How many puffs is that?',
                nums: [{ v: st }, { v: h }, { v: [a, d] }, { v: c }],
                path: [
                  [0, 'x', 1],
                  [4, 'x', 2],
                  [4, '-', 5],
                  [6, 'x', 3],
                ],
                plan: 'All the houses. The open ones. The closed ones. Then the puffs.',
                homes,
              };
            },
            task: 'The very last thing. Four steps. Take a deep breath.',
            win: 'And... BLOW!',
            hints: [
              'How many houses are there altogether?',
              'How many of them have an open window?',
              'So how many are closed? Now the puffs.',
            ],
          },
        ],
      }),
      fx('light'),
      scene('reef', 'opaline', 'fizzwick'),
      n('A warm golden cloud rolls out over Merlandia, and it smells of toast. One by one, all over the city, people sit up and stretch.'),
      s('opaline', 'Is it morning? I had the strangest dream. Fizzwick was MEASURING something.'),
      s('fizzwick', 'Eleven stirs. Five sixths. Four hundred bells.'),
      s('opaline', '...I beg your pardon?'),
      s(
        'fizzwick',
        "I'm sorry about the sea. And the horn. And the steam. I'd like to give everybody their money back. I've worked out exactly how much it is. It took me all morning, and it was LOVELY.",
      ),
      s(
        'opaline',
        "You know, the two bakers who tore that recipe in half were your grandpa and my grandma. I think it's about time somebody stuck it back together.",
      ),
      n(
        'By lunchtime there is one shop at the bottom of Coral Street, instead of two. The sign says OPALINE AND FIZZWICK. Underneath, in smaller letters, it says WE MEASURE.',
      ),
      gift('badge', 'Master of Mixtures', 'Officer Snip made it himself. He measured every point. Twice.'),
      s('opaline', "You're not an apprentice any more, {name}. The shop's as much yours as ours. Come and open up whenever you like."),
      { t: 'crowd', who: ['bertha', 'goldie', 'snip', 'evie', 'kevin', 'norman', 'queen', 'clank', 'otto', 'pinch', 'haggle', 'lettuce'] },
      dance('EVERYBODY dance! And exactly HALF of you go left!', 'What is 1/2 + 1/2?', '1'),
      { t: 'end' },
    ],
  },
];
