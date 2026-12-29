// Everything she can find and wear. It is found in the action game and can be worn in all of them.
// Drawing: hats and ears are measured from her neck, backs and waists from her hips, and gloves from her wrist (one hand, then it is mirrored).
// front: goes on over her tail instead of behind her. sleeve: a glove that goes up her arm. world: it is waiting in a part of the adventure that is not open yet.
// slot: she can wear one from each. perk: what it does in the action game. where: the hint before she has found it.
const INK = '#2a1838';
const eye = (x, y, r = 7, look = -1) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + look * r * 0.24}" cy="${y + r * 0.08}" r="${r * 0.68}" fill="${INK}"/><circle cx="${x + look * r * 0.24 + r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.25}" fill="#fff"/>`;
const ln = (d, w = 4, c = INK) =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const own = (d, m) => m.replace('SIDE', `<g>${d}</g><g transform="scale(-1 1)">${d}</g>`);
// A tail: a tube along a line, thick at one end and thinner at the other. It has to be a filled shape, so that she gets her white edge around it.
const tube = (P, w0, w1) => {
  const Q = [],
    at = (t) => {
      const n = P.length - 1,
        i = Math.min(n - 1, Math.floor(t * n)),
        u = t * n - i,
        p = (k) => P[Math.max(0, Math.min(n, k))],
        f = (k) =>
          0.5 *
          (2 * p(i)[k] +
            (p(i + 1)[k] - p(i - 1)[k]) * u +
            (2 * p(i - 1)[k] - 5 * p(i)[k] + 4 * p(i + 1)[k] - p(i + 2)[k]) * u * u +
            (3 * p(i)[k] - p(i - 1)[k] - 3 * p(i + 1)[k] + p(i + 2)[k]) * u ** 3);
      return [f(0), f(1)];
    };
  for (let i = 0; i <= 28; i++) Q.push(at(i / 28));
  const side = (d) =>
    Q.map(([x, y], i) => {
      const a = Q[Math.max(0, i - 1)],
        b = Q[Math.min(28, i + 1)],
        l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
        w = w0 + (w1 - w0) * (i / 28);
      return `${(x - (d * w * (b[1] - a[1])) / l).toFixed(1)} ${(y + (d * w * (b[0] - a[0])) / l).toFixed(1)}`;
    });
  const A = side(1),
    B = side(-1);
  return {
    path: `M${A.join(' L')} A${w1} ${w1} 0 0 0 ${B[28]} L${B.reverse().join(' L')}Z`,
    band: (i, j) => `M${A.slice(i, j + 1).join(' L')} L${B.slice(28 - j, 29 - i).join(' L')}Z`,
  };
};
const CAT = tube(
  [
    [4, -9],
    [-34, 6],
    [-72, -4],
    [-90, -40],
    [-78, -78],
    [-98, -108],
    [-122, -100],
  ],
  11,
  9,
);
const AXO = tube(
    [
      [4, -6],
      [-34, 6],
      [-72, -6],
      [-92, -42],
      [-98, -78],
      [-122, -92],
    ],
    17,
    10,
  ),
  AXO2 = tube(
    [
      [4, -6],
      [-34, 6],
      [-72, -6],
      [-92, -42],
      [-98, -78],
      [-114, -88],
    ],
    9,
    4,
  ),
  SHARK = tube(
    [
      [6, -8],
      [-26, 6],
      [-60, 0],
      [-92, -36],
    ],
    19,
    9,
  ),
  REDP = tube(
    [
      [4, -8],
      [-34, 6],
      [-72, -2],
      [-92, -40],
      [-90, -76],
      [-112, -104],
    ],
    13,
    16,
  );
const star = (x, y, r, q) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5,
      l = i % 2 ? q : r;
    return `${(x + Math.cos(a) * l).toFixed(1)} ${(y + Math.sin(a) * l).toFixed(1)}`;
  }).join(' L') + 'Z';
export const SLOTS = {
  hat: 'Head',
  face: 'Glasses',
  ears: 'Ears',
  back: 'Back',
  waist: 'Waist',
  hands: 'Hands',
  style: 'Hair',
  pattern: 'Pattern',
  fin: 'Tail fin',
};
export const THINGS = {
  bucket: {
    slot: 'hat',
    name: 'The bucket',
    perk: 'Shells fly to you from far away',
    where: 'Norman is pointing at it.',
    box: '-64 -126 128 152',
    art: () =>
      `<g transform="rotate(-9)"><path d="M-34 -64 L-27 -114 H27 L34 -64 Q0 -52 -34 -64Z" fill="#ff6f59"/><path d="M-36 -64 Q0 -50 36 -64 L38 -73 Q0 -60 -38 -73Z" fill="#ffd45e"/><path d="M0 -104 l4 9 l10 1 l-8 7 l3 10 l-9 -6 l-9 6 l3 -10 l-8 -7 l10 -1z" fill="#ffd45e"/></g>${ln('M-37 -58 C-60 -20 -34 13 0 14 C36 13 58 -26 32 -69', 4.5, '#7a3a2a')}<rect x="-12" y="8" width="24" height="11" rx="5" fill="#e0a92e"/><circle cx="-37" cy="-59" r="5" fill="#ffd45e"/><circle cx="32" cy="-69" r="5" fill="#ffd45e"/>`,
  },
  crabhat: {
    slot: 'hat',
    name: 'A small crab',
    perk: 'One more heart',
    where: 'Beat Claude without getting hurt.',
    feat: ['noscratch', 1],
    box: '-52 -142 104 80',
    art: () =>
      `<g transform="translate(0 -84)">${ln('M-20 2 L-32 12 M20 2 L32 12', 6, '#d6432f')}<path d="M-28 -6 C-28 -26 -14 -32 0 -32 C14 -32 28 -26 28 -6 C28 6 14 10 0 10 C-14 10 -28 6 -28 -6Z" fill="#ff7a5c"/>${ln('M-10 -30 L-11 -42 M10 -30 L11 -42', 4, '#ff7a5c')}${eye(-11, -42, 8, 0)}${eye(11, -42, 8, 0)}${ln('M-8 -8 Q0 -2 8 -8', 3.4)}<path d="M-28 -12 C-46 -14 -46 -34 -32 -40 C-30 -32 -26 -30 -22 -30 C-18 -22 -20 -14 -28 -12Z M28 -12 C46 -14 46 -34 32 -40 C30 -32 26 -30 22 -30 C18 -22 20 -14 28 -12Z" fill="#ff7a5c"/></g>`,
  },
  cat: {
    slot: 'ears',
    name: 'Cat ears',
    perk: 'One more bubble',
    where: 'Find all 5 pearls in Low Tide.',
    box: '-54 -120 108 76',
    art: (L) =>
      own(
        `<path d="M-14 -72 C-20 -86 -34 -106 -46 -112 C-52 -98 -52 -72 -44 -46Z" fill="${L.hair}"/><path d="M-22 -72 C-27 -83 -36 -96 -43 -101 C-46 -90 -46 -74 -42 -60Z" fill="#ff9fb8"/>`,
        'SIDE',
      ),
  },
  cattail: {
    slot: 'waist',
    name: 'Cat tail',
    perk: 'It has opinions of its own',
    where: 'Find all 5 pearls in the Jellyworks.',
    box: '-140 -126 146 146',
    art: (L) =>
      `<path d="${CAT.path}" fill="${L.hair}"/><g fill="#2a1838" fill-opacity=".2"><path d="${CAT.band(8, 10)}"/><path d="${CAT.band(13, 15)}"/><path d="${CAT.band(18, 20)}"/></g><path d="${CAT.band(24, 28)}" fill="#fff6f0"/><circle cx="-122" cy="-100" r="9" fill="#fff6f0"/>`,
  },
  catpaws: {
    slot: 'hands',
    name: 'Cat paws',
    perk: 'Excellent for pushing things off tables',
    where: 'Find all 5 pearls in Rush Hour.',
    sleeve: null,
    glove: (L) =>
      `<path d="M-9 -6 C-17 5 -18 27 -9 30 C-6 33 -3 33 0 31 C3 33 6 33 9 30 C18 27 17 5 9 -6Z" fill="${L.hair}"/><path d="M-13 17 C-15 27 -12 32 -7 31 C-4 33 -2 33 0 31 C2 33 4 33 7 31 C12 32 15 27 13 17 C8 12 -8 12 -13 17Z" fill="#fff6f0"/><path d="M0 16 C5 16 7 20 6 23 C4 25 2 24 0 24 C-2 24 -4 25 -6 23 C-7 20 -5 16 0 16Z M-10 20 a2.400 2.800 0 1 0 .1 0Z M10 20 a2.400 2.800 0 1 0 .1 0Z" fill="#ff9fb8"/>${ln('M-4 27 v4 M4 27 v4', 2.2, '#c9a9b8')}`,
  },
  woolears: {
    slot: 'ears',
    name: 'Woolly ears',
    perk: 'She can hear grass grow',
    where: 'Find all 5 pearls in the Weather.',
    box: '-84 -118 168 80',
    art: () =>
      own(
        `<path d="M-34 -78 C-50 -92 -74 -84 -78 -66 C-66 -56 -46 -58 -36 -66Z" fill="#4a4066"/><path d="M-42 -76 C-52 -82 -64 -78 -68 -68 C-60 -63 -48 -64 -42 -70Z" fill="#ff9fb8"/><circle cx="-26" cy="-88" r="13" fill="#fff"/><circle cx="-10" cy="-96" r="14" fill="#fff"/>`,
        'SIDE',
      ),
  },
  cloudhat: {
    slot: 'hat',
    name: 'A cloud of her own',
    perk: 'It only rains on other people',
    where: 'In the Weather, somebody dropped something through the first clouds.',
    box: '-70 -168 140 112',
    art: () =>
      `<g fill="#b9caf0"><circle cx="-40" cy="-112" r="22"/><circle cx="-14" cy="-122" r="28"/><circle cx="18" cy="-124" r="26"/><circle cx="42" cy="-110" r="21"/><path d="M-42 -106 H42 V-90 H-42Z"/></g><g fill="#fff"><circle cx="-40" cy="-118" r="20"/><circle cx="-14" cy="-130" r="26"/><circle cx="18" cy="-131" r="24"/><circle cx="42" cy="-116" r="19"/><circle cx="0" cy="-112" r="22"/></g>${ln('M-30 -80 l-4 12 M-6 -78 l-4 12 M18 -80 l-4 12 M38 -82 l-4 12', 5, '#6fc3f0')}`,
  },
  starcrown: {
    slot: 'hat',
    name: 'A constellation',
    perk: 'Astronomers wave at her',
    where: 'On the Night Shift, the second picture leads up. Do not stop where everybody else does.',
    box: '-66 -150 132 96',
    art: () =>
      `<path d="M-50 -70 L-34 -104 L-8 -84 L14 -122 L34 -88 L52 -108 L50 -66" stroke="#fff6d0" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>${[
        [-50, -70, 9],
        [-34, -104, 12],
        [-8, -84, 8],
        [14, -122, 15],
        [34, -88, 8],
        [52, -108, 11],
        [50, -66, 8],
      ]
        .map(
          ([x, y, r]) =>
            `<path d="M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3}Z" fill="#ffd45e" stroke="#ffd45e" stroke-width="4" stroke-linejoin="round"/>`,
        )
        .join('')}`,
  },
  lanternbelt: {
    slot: 'waist',
    front: true,
    name: 'A belt of lanterns',
    perk: 'Good for reading in bed',
    where: 'On the Night Shift, from the top of the big wheel, go back a little.',
    box: '-52 -26 104 76',
    art: () =>
      `<path d="M-32 -12 Q0 2 32 -12 L33 0 Q0 14 -33 0Z" fill="#4a529e"/>${[
        [-26, 10],
        [-9, 15],
        [9, 15],
        [26, 10],
      ]
        .map(
          ([x, y], i) =>
            `<path d="M${x} ${y - 6} V${y}" stroke="#4a529e" stroke-width="3"/><rect x="${x - 7}" y="${y}" width="14" height="17" rx="5" fill="${['#ffd45e', '#ff8fb8', '#8fd3ff', '#b7e08a'][i]}"/><path d="M${x - 5} ${y} h10 M${x - 5} ${y + 17} h10" stroke="#4a529e" stroke-width="4" stroke-linecap="round"/>`,
        )
        .join('')}`,
  },
  owlwings: {
    slot: 'back',
    name: 'Owl wings',
    perk: 'Nobody hears her coming',
    where: 'Find all 5 pearls on the Night Shift.',
    box: '-140 -132 280 190',
    art: () =>
      own(
        '<path d="M8 -52 C30 -100 82 -124 128 -118 C134 -84 122 -56 104 -44 C104 -22 88 -4 70 0 C62 16 42 22 26 12 C16 2 8 -20 8 -40Z" fill="#8a6bb8"/><path d="M34 -56 C56 -84 90 -96 114 -96 M34 -36 C56 -54 80 -58 98 -54 M32 -16 C46 -26 60 -26 72 -20" stroke="#c9b3ea" stroke-width="8" fill="none" stroke-linecap="round"/>',
        'SIDE',
      ),
  },
  spacehelmet: {
    slot: 'hat',
    name: 'A space helmet',
    perk: 'She does not need it. It is just very shiny',
    where: 'On the Moon, let go of the first line too early.',
    box: '-78 -146 156 156',
    art: () =>
      `<circle cx="0" cy="-58" r="68" fill="#cfeaff" fill-opacity=".28" stroke="#fff" stroke-width="8"/><path d="M-46 -84 C-40 -104 -24 -116 -4 -118" stroke="#fff" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M-44 0 Q0 18 44 0 L48 -12 Q0 6 -48 -12Z" fill="#ff6f59"/><circle cx="60" cy="-58" r="12" fill="#ff6f59" stroke="#fff" stroke-width="4"/>`,
  },
  moonballoon: {
    slot: 'back',
    name: 'A very small moon',
    perk: 'This one is allowed to be on a string',
    where: 'On the Moon, one of the lines goes the wrong way.',
    box: '-130 -176 140 190',
    art: () =>
      `${ln('M-8 -26 C-26 -50 -34 -70 -66 -86', 3, '#fff6f0')}<circle cx="-78" cy="-122" r="38" fill="#fff3c4"/><circle cx="-94" cy="-138" r="7" fill="#ecdca0"/><circle cx="-60" cy="-106" r="9" fill="#ecdca0"/><circle cx="-58" cy="-142" r="5" fill="#ecdca0"/>${eye(-90, -122, 7)}${eye(-70, -122, 7)}${ln('M-88 -106 Q-80 -99 -72 -106')}`,
  },
  antennae: {
    slot: 'ears',
    name: 'Moon antennae',
    perk: 'They pick up two radio stations',
    where: 'Find all 5 pearls on the Moon.',
    box: '-66 -156 132 100',
    art: () =>
      own(
        '<path d="M-16 -76 C-20 -104 -30 -120 -44 -130" fill="none" stroke="#c9c2d6" stroke-width="7" stroke-linecap="round"/><circle cx="-46" cy="-134" r="12" fill="#b7f06a"/><circle cx="-50" cy="-138" r="4" fill="#fff"/>',
        'SIDE',
      ),
  },
  rod: {
    slot: 'back',
    name: "Kevin's fishing rod",
    perk: 'He does not want it anymore',
    where: 'Find out who is on the other end of the line.',
    feat: ['moon', 1],
    box: '-126 -172 140 200',
    art: () =>
      `<path d="M10 14 L-96 -146" stroke="#8a5a3a" stroke-width="9" stroke-linecap="round"/><path d="M-60 -92 L-96 -146" stroke="#c9935a" stroke-width="6" stroke-linecap="round"/><circle cx="-22" cy="-42" r="13" fill="#9aa6bf" stroke="#fff" stroke-width="4"/>${ln('M-96 -146 C-112 -120 -112 -96 -108 -78', 3, '#fff')}<path d="M-108 -78 v12 a8 8 0 1 1 -14 -4" fill="none" stroke="#9aa6bf" stroke-width="5" stroke-linecap="round"/>`,
  },
  kite: {
    slot: 'back',
    name: 'A kite',
    perk: 'It wants to go home, which is up',
    where: 'In the Weather, let the warm air carry you, and then go the wrong way.',
    box: '-128 -170 140 180',
    art: () =>
      `${ln('M-10 -30 C-30 -60 -40 -70 -62 -96', 3, '#fff6f0')}<path d="M-62 -166 L-28 -116 L-62 -62 L-96 -116Z" fill="#ff6f59"/><path d="M-62 -166 L-28 -116 H-62Z" fill="#ffc93d"/><path d="M-62 -62 L-96 -116 H-62Z" fill="#4aa3e0"/><path d="M-62 -166 V-62 M-96 -116 H-28" stroke="#fff6f0" stroke-width="4"/>${ln('M-62 -62 C-80 -48 -60 -34 -80 -20 C-96 -8 -84 4 -100 8', 4, '#ffc93d')}<path d="M-80 -36 l-12 -6 l2 12z M-70 -46 l12 -4 l-4 12z M-94 -4 l-12 -6 l2 12z" fill="#ff8fb8"/>`,
  },
  /* Frogs. For somebody who is fond of them. */
  froghat: {
    slot: 'hat',
    name: 'A frog hat',
    perk: 'Ribbit',
    where: "Play leapfrog: three times off a friend's head without landing.",
    feat: ['leapfrog', 1],
    box: '-62 -146 124 108',
    art: () =>
      `<path d="M-49 -42 C-54 -78 -34 -98 0 -98 C34 -98 54 -78 49 -42 C40 -58 22 -64 0 -64 C-22 -64 -40 -58 -49 -42Z" fill="#6cc24a"/><circle cx="-27" cy="-102" r="19" fill="#6cc24a"/><circle cx="27" cy="-102" r="19" fill="#6cc24a"/>${eye(-27, -104, 13, 0)}${eye(27, -104, 13, 0)}<ellipse cx="-34" cy="-74" rx="7" ry="4.500" fill="#ff9fb8"/><ellipse cx="34" cy="-74" rx="7" ry="4.500" fill="#ff9fb8"/>${ln('M-22 -80 Q0 -66 22 -80', 3.8, '#2f6a2c')}`,
  },
  flippers: {
    slot: 'hands',
    name: 'Frog flippers',
    perk: 'Sticks to windows',
    where: 'Bounce on five creatures in a row without landing in between.',
    feat: ['row5', 1],
    sleeve: null,
    glove: () =>
      `<g transform="scale(.86 .9)"><path d="M-5 -5 C-7 4 -12 12 -22 24 C-24 32 -16 34 -12 30 C-9 40 -3 42 0 34 C3 42 9 40 12 30 C16 34 24 32 22 24 C12 12 7 4 5 -5Z" fill="#6cc24a"/>${ln('M-3 9 L-13 23 M0 10 V28 M3 9 L13 23', 2.6, '#3f8f34')}<circle cx="-19" cy="28" r="4.600" fill="#a6e07f"/><circle cx="0" cy="36" r="4.600" fill="#a6e07f"/><circle cx="19" cy="28" r="4.600" fill="#a6e07f"/></g>`,
  },
  lilypad: {
    slot: 'waist',
    front: true,
    name: 'A lily pad skirt',
    perk: 'Comes with its own flower',
    where: 'Bounce on the jelly ten times in a row without touching the ground.',
    feat: ['jelly10', 1],
    box: '-76 -34 152 72',
    art: () =>
      `<path d="M-28 -13 C-58 -12 -76 4 -72 16 C-66 32 -30 34 0 33 C30 34 66 32 72 16 C76 4 58 -12 28 -13 Q0 -2 -28 -13Z" fill="#4fa83f"/><path d="M-28 -13 C-52 -10 -66 2 -62 12 C-54 24 -28 25 0 24 C28 25 54 24 62 12 C66 2 52 -10 28 -13 Q0 -2 -28 -13Z" fill="#7dcf5a"/>${ln('M-14 -7 L-26 22 M0 -5 V23 M14 -7 L26 22 M-24 -10 L-54 12 M24 -10 L54 12', 2.6, '#4fa83f')}<g transform="translate(38 2)"><path d="M0 8 C-20 8 -22 -6 -16 -10 C-12 -8 -10 -6 -9 -4 C-10 -14 -4 -19 0 -22 C4 -19 10 -14 9 -4 C10 -6 12 -8 16 -10 C22 -6 20 8 0 8Z" fill="#ffb3d1"/><path d="M0 8 C-9 6 -9 -8 0 -15 C9 -8 9 6 0 8Z" fill="#ffe0ec"/><circle cx="0" cy="3" r="4" fill="#ffd45e"/></g>`,
  },
  frogpack: {
    slot: 'back',
    name: 'A frog who wants a ride',
    perk: 'He says left. No, the other left',
    where: 'Find all 5 pearls in the Unlit Bit.',
    box: '-104 -112 108 96',
    art: () =>
      `<path d="M-14 -34 C-20 -66 -34 -78 -58 -76 C-84 -76 -96 -58 -92 -40 C-90 -24 -68 -18 -46 -20 C-30 -20 -16 -24 -14 -34Z" fill="#6cc24a"/><path d="M-82 -30 C-74 -22 -44 -20 -30 -28 C-34 -40 -76 -42 -82 -30Z" fill="#d3f2a8"/><circle cx="-78" cy="-80" r="15" fill="#6cc24a"/><circle cx="-46" cy="-82" r="15" fill="#6cc24a"/>${eye(-78, -82, 10, -1)}${eye(-46, -84, 10, -1)}${ln('M-82 -56 Q-64 -44 -44 -57', 3.6, '#2f6a2c')}<ellipse cx="-88" cy="-54" rx="5" ry="3.500" fill="#ff9fb8"/><ellipse cx="-36" cy="-56" rx="5" ry="3.500" fill="#ff9fb8"/><path d="M-34 -40 C-24 -46 -12 -46 -8 -38 C-8 -30 -22 -28 -32 -30Z" fill="#58ab3a"/>`,
  },
  bunny: {
    slot: 'waist',
    name: 'Bunny tail',
    perk: 'Bounce higher off crabs',
    where: 'Swim somewhere small, near the beach.',
    box: '-66 -24 64 64',
    /* A tail alone looks like a cloud, so the picture is a bunny from behind. */ icon: `<svg viewBox="0 0 120 124" aria-hidden="true"><path d="M44 44 C28 26 26 2 38 2 C50 4 54 26 54 42Z M76 44 C92 26 94 2 82 2 C70 4 66 26 66 42Z" fill="#a97b52"/><circle cx="60" cy="52" r="27" fill="#c99a6e"/><path d="M60 58 C94 58 104 88 98 108 C94 120 26 120 22 108 C16 88 26 58 60 58Z" fill="#c99a6e"/><ellipse cx="32" cy="114" rx="20" ry="9" fill="#a97b52"/><ellipse cx="88" cy="114" rx="20" ry="9" fill="#a97b52"/><path d="M76.7 87.9Q86.0 92.0 76.7 96.1Q83.0 104.1 72.8 103.4Q74.7 113.4 66.1 108.0Q63.1 117.8 57.9 109.0Q50.8 116.3 50.3 106.1Q40.6 109.2 44.8 100.0Q34.8 98.2 42.8 92.0Q34.8 85.8 44.8 84.0Q40.6 74.8 50.3 77.9Q50.8 67.7 57.9 75.0Q63.1 66.2 66.1 76.0Q74.7 70.6 72.8 80.6Q83.0 79.9 76.7 87.9Z" fill="#fff"/><path d="M50.1 89.8 q4.4 -7.7 11.0 -6.6 M57.8 99.7 q6.6 3.3 11.0 -3.3 M62.6 92.0 q4.4 -2.2 5.5 -6.6" fill="none" stroke="#d9c3dc" stroke-width="3" stroke-linecap="round"/></svg>`,
    art: () =>
      '<g transform="translate(6 11)"><path d="M-8 -20 C-22 -22 -30 -16 -32 -4 C-30 10 -22 12 -8 10Z" fill="#fff"/><path d="M-21.3 -8.1Q-12.0 -4.0 -21.3 0.1Q-15.0 8.1 -25.2 7.4Q-23.3 17.4 -31.9 12.0Q-34.9 21.8 -40.1 13.0Q-47.2 20.3 -47.7 10.1Q-57.4 13.2 -53.2 4.0Q-63.2 2.2 -55.2 -4.0Q-63.2 -10.2 -53.2 -12.0Q-57.4 -21.2 -47.7 -18.1Q-47.2 -28.3 -40.1 -21.0Q-34.9 -29.8 -31.9 -20.0Q-23.3 -25.4 -25.2 -15.4Q-15.0 -16.1 -21.3 -8.1Z" fill="#fff"/><path d="M-47.9 -6.2 q4.4 -7.7 11.0 -6.6 M-40.2 3.7 q6.6 3.3 11.0 -3.3 M-35.4 -4.0 q4.4 -2.2 5.5 -6.6" fill="none" stroke="#d9c3dc" stroke-width="3" stroke-linecap="round"/></g>',
  },
  fox: {
    slot: 'waist',
    name: 'Fox tail',
    perk: 'Your spin reaches further',
    where: 'Behind a very strong current.',
    box: '-112 -112 118 130',
    art: () =>
      '<path d="M0 6 C-34 18 -80 8 -96 -28 C-108 -58 -96 -90 -74 -106 C-74 -82 -62 -68 -46 -56 C-28 -44 -14 -32 0 -26Z" fill="#f08a3c"/><path d="M-74 -106 C-96 -90 -108 -58 -98 -32 C-92 -44 -84 -48 -76 -42 C-74 -50 -68 -54 -58 -64 C-68 -74 -74 -88 -74 -106Z" fill="#fff6f0"/>',
  },
  octohat: {
    slot: 'hat',
    name: 'A clingy octopus',
    perk: 'She will not let go',
    where: 'Some walls are only sand.',
    box: '-56 -150 112 92',
    art: () =>
      `<g transform="translate(0 -84)"><path d="M-30 -8 C-46 2 -50 22 -38 26 M-14 0 C-20 12 -30 18 -24 28 M30 -8 C46 2 50 22 38 26 M14 0 C20 12 30 18 24 28" fill="none" stroke="#a855c7" stroke-width="10" stroke-linecap="round"/><path d="M-32 -4 C-40 -40 -26 -62 0 -62 C26 -62 40 -40 32 -4 C20 8 -20 8 -32 -4Z" fill="#c27be0"/><path d="M-20 -44 C-16 -52 -8 -56 0 -56" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/>${eye(-12, -22, 9, 0)}${eye(12, -22, 9, 0)}${ln('M-7 -7 Q0 0 7 -7', 3.4)}</g>`,
  },
  wings: {
    slot: 'back',
    name: 'Fairy wings',
    perk: 'Extremely fancy',
    where: 'Higher than the wreck. No, higher than that.',
    box: '-120 -150 240 190',
    art: () =>
      own(
        '<path d="M8 -50 C30 -120 84 -146 106 -120 C122 -98 96 -56 12 -42Z" fill="#bfeefb" fill-opacity=".92" stroke="#fff6f0" stroke-width="5"/><path d="M12 -40 C60 -44 96 -20 84 8 C72 30 32 16 8 -26Z" fill="#f6c3e6" fill-opacity=".92" stroke="#fff6f0" stroke-width="5"/><path d="M22 -58 C44 -92 66 -110 90 -112 M26 -34 C46 -26 60 -14 70 2" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="76" cy="-88" r="8" fill="#ffd45e"/><circle cx="60" cy="-12" r="6" fill="#ffd45e"/>',
        'SIDE',
      ),
  },
  swirl: {
    slot: 'style',
    name: 'The Swirl',
    perk: 'It does look like that. Everybody has noticed',
    where: 'On a rock that hangs in the air for no reason.',
    box: '-60 -160 120 110',
    art: (L) =>
      `<path d="M-46 -62 C-56 -84 -30 -92 -36 -98 C-42 -114 -16 -116 -20 -124 C-22 -138 -4 -140 4 -154 C10 -142 24 -138 20 -124 C16 -116 42 -114 36 -98 C30 -92 56 -84 46 -62Z" fill="${L.hair}"/><path d="M-34 -88 Q0 -74 36 -92 M-20 -116 Q2 -106 20 -118" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="6" stroke-linecap="round"/>`,
  },
  tidal: {
    slot: 'style',
    name: 'The Tidal Wave',
    perk: 'It is about to break',
    where: 'High up, where only something that floats can take you.',
  },
  clamhat: {
    slot: 'hat',
    name: 'A clam',
    perk: 'It has a good grip',
    where: 'Some things only open up when they feel at home.',
    box: '-62 -142 124 92',
    art: () =>
      `<g transform="translate(0 -62) rotate(-7)"><path d="M-46 -4 C-52 -40 -30 -72 0 -74 C30 -72 52 -40 46 -4 C40 -14 34 -14 28 -4 C22 -16 14 -16 9 -4 C4 -16 -4 -16 -9 -4 C-14 -16 -22 -16 -28 -4 C-34 -14 -40 -14 -46 -4Z" fill="#b48ad6"/>${ln('M0 -70 V-18 M-12 -68 L-19 -18 M12 -68 L19 -18 M-24 -60 L-36 -16 M24 -60 L36 -16', 4, '#8d5fb5')}${eye(-15, -38, 9, 0)}${eye(15, -38, 9, 0)}</g>`,
  },
  nightcap: {
    slot: 'hat',
    name: 'The nightcap',
    perk: 'Makes everybody nearby yawn',
    where: 'Say good night to the four statues. The last one up goes to bed first.',
    box: '-62 -152 134 100',
    art: () =>
      `<path d="M-36 -66 C-34 -112 -8 -142 22 -136 C46 -130 58 -108 60 -88 C48 -102 34 -104 28 -100 C36 -90 38 -78 36 -66 Q0 -54 -36 -66Z" fill="#5a78d6"/>${ln('M-28 -90 Q2 -78 34 -88 M-12 -114 Q10 -104 28 -108', 7, '#fff6f0')}<path d="M-40 -66 Q0 -46 40 -66 L38 -78 Q0 -60 -38 -78Z" fill="#fff6f0"/><circle cx="60" cy="-84" r="11" fill="#fff6f0"/>`,
  },
  snail: {
    slot: 'hat',
    name: 'A snail in no hurry',
    perk: 'It thinks she is a rock',
    where: 'Do not look before you leap. Look under where you leapt from.',
    box: '-62 -146 124 94',
    art: () =>
      `<g transform="translate(0 -66)"><path d="M-46 0 C-46 -12 -36 -14 -28 -12 L26 -12 C40 -12 38 -34 44 -40 C54 -44 58 -34 54 -22 C50 -4 44 2 30 2 H-38Z" fill="#8fce8a"/>${ln('M46 -40 L42 -56 M52 -38 L56 -54', 4, '#8fce8a')}${eye(42, -58, 6, 1)}${eye(57, -56, 6, 1)}<circle cx="-6" cy="-34" r="30" fill="#ff9f5a"/>${ln('M-6 -34 m-19 6 a20 20 0 1 1 20 14 a13 13 0 1 1 9 -20 a7 7 0 0 1 -8 8', 5, '#c9602a')}${ln('M42 -18 q5 4 9 0', 3)}</g>`,
  },
  paperhat: {
    slot: 'hat',
    name: 'A folded letter',
    perk: 'It says "To Claude" on the side',
    where: 'Claude has mail. Knock like you mean it.',
    box: '-62 -142 124 88',
    art: () =>
      `<path d="M-52 -58 L0 -132 L52 -58 Q0 -44 -52 -58Z" fill="#fff6f0"/><path d="M-52 -58 Q0 -44 52 -58 L46 -74 Q0 -58 -46 -74Z" fill="#e6d5da"/>${ln('M0 -132 L6 -66', 3, '#d9b6c4')}<path d="M-20 -88 q10 -6 18 0 M-24 -80 q12 -6 22 0" stroke="#6b7690" stroke-width="3" fill="none" stroke-linecap="round"/><rect x="14" y="-94" width="13" height="15" rx="2" fill="#ff6f59" transform="rotate(8 20 -86)"/>`,
  },
  /* Dares. Nobody gets one of these by just playing along: read what it says, and then go and look for a chance to do it. feat: what is counted, and how many it takes. */
  helmet: {
    slot: 'hat',
    name: 'A lamp helmet',
    perk: 'Lights up whatever she is worried about',
    where: 'In the Machine Below, get every last crab out of twelve rooms.',
    feat: ['allout', 12],
    box: '-62 -140 124 90',
    art: () =>
      `<path d="M-46 -62 C-48 -102 -24 -122 0 -122 C24 -122 48 -102 46 -62Z" fill="#ffc23d"/><path d="M-8 -121 C-12 -100 -12 -80 -10 -62 H10 C12 -80 12 -100 8 -121Z" fill="#f0a322"/><path d="M-56 -66 Q0 -84 56 -66 L52 -54 Q0 -70 -52 -54Z" fill="#e0901c"/><circle cx="0" cy="-88" r="17" fill="#6b7690"/><circle cx="0" cy="-88" r="11" fill="#e8fffb"/><path d="M-5 -92 q3 -5 8 -4" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  },
  wheelcrown: {
    slot: 'hat',
    name: 'A crown of little wheels',
    perk: 'It ticks when she thinks',
    where: 'In the Machine Below, wake up the whole machine.',
    feat: ['awake', 1],
    box: '-66 -156 132 112',
    art: () =>
      `<path d="M-46 -66 Q0 -84 46 -66 L44 -52 Q0 -70 -44 -52Z" fill="#8a95b0"/>${[
        [-30, -88, 17, 8, '#e8ad4f'],
        [30, -88, 17, 8, '#e8ad4f'],
        [0, -108, 24, 10, '#7fd0c4'],
      ]
        .map(
          ([x, y, r, n, c]) =>
            `<g transform="translate(${x} ${y})" fill="${c}">${Array.from({ length: n }, (_, i) => `<rect x="-4" y="${-r - 6}" width="8" height="12" rx="2" transform="rotate(${(i * 360) / n})"/>`).join('')}<circle r="${r}"/><circle r="${r * 0.45}" fill="#fff6d8"/></g>`,
        )
        .join('')}`,
  },
  clockwings: {
    slot: 'back',
    name: 'Clockwork wings',
    perk: 'Older than the sea. Still work',
    where: 'In the Machine Below, get every last crab out of thirty-one rooms.',
    feat: ['allout', 31],
    box: '-150 -150 300 200',
    art: () =>
      [-1, 1]
        .map(
          (d) =>
            `<g transform="scale(${d} 1)">${[
              [-28, 1],
              [-4, 0.92],
              [20, 0.76],
            ]
              .map(
                ([a, k], i) =>
                  `<g transform="translate(16 -46) rotate(${a}) scale(${k})"><path d="M0 0 C40 -40 96 -46 124 -26 C108 -4 60 16 0 14Z" fill="${['#e8ad4f', '#d3963a', '#b9792a'][i]}"/><path d="M8 4 C44 -20 84 -28 112 -24" stroke="#fbe0a0" stroke-width="5" fill="none" stroke-linecap="round"/></g>`,
              )
              .join(
                '',
              )}<g transform="translate(26 -42)" fill="#8a95b0">${Array.from({ length: 9 }, (_, i) => `<rect x="-4" y="-25" width="8" height="12" rx="2" transform="rotate(${i * 40})"/>`).join('')}<circle r="19"/><circle r="8" fill="#e8fffb"/></g></g>`,
        )
        .join(''),
  },
  ninelights: {
    slot: 'hat',
    name: 'Nine lights',
    perk: 'One for every town. None of them is ever out',
    where: 'In the Machine Below, light up all nine towns.',
    feat: ['towns', 9],
    box: '-72 -160 144 112',
    art: () =>
      `<path d="M-48 -66 Q0 -92 48 -66" fill="none" stroke="#8a95b0" stroke-width="8" stroke-linecap="round"/>${[
        -48, -37, -25, -12, 0, 12, 25, 37, 48,
      ]
        .map((x, i) => {
          const y = -68 - Math.cos((x / 48) * 1.4) * 13,
            l = i % 2 ? 24 : 40;
          return `<path d="M${x} ${y} l${x / 6} ${-l}" stroke="#8a95b0" stroke-width="4"/><circle cx="${x + x / 6}" cy="${y - l}" r="7.500" fill="#ffd45e" stroke="#fff6f0" stroke-width="3"/>`;
        })
        .join('')}`,
  },
  bigkey: {
    slot: 'back',
    name: 'A big brass key',
    perk: 'Somebody has to wind her up in the morning',
    where: 'In the Machine Below, get every last crab out of a hundred rooms.',
    feat: ['allout', 100],
    box: '-122 -100 132 110',
    art: () =>
      `<g transform="rotate(-18 0 -30)"><path d="M0 -36 H-52" stroke="#a87420" stroke-width="16" stroke-linecap="round"/><path d="M0 -37 H-52" stroke="#e8ad4f" stroke-width="10" stroke-linecap="round"/><circle cx="-70" cy="-54" r="19" fill="#fff0" stroke="#a87420" stroke-width="16"/><circle cx="-70" cy="-54" r="19" fill="#fff0" stroke="#e8ad4f" stroke-width="10"/><circle cx="-70" cy="-18" r="19" fill="#fff0" stroke="#a87420" stroke-width="16"/><circle cx="-70" cy="-18" r="19" fill="#fff0" stroke="#e8ad4f" stroke-width="10"/></g>`,
  },
  crabpack: {
    slot: 'back',
    name: 'A small crab who will not leave',
    perk: 'Says "left" at every corner',
    where: 'In the Machine Below, save all twelve crabs when there is no time.',
    feat: ['notime', 1],
    box: '-112 -92 124 104',
    art: () =>
      `<g transform="translate(-52 -30)"><path d="M-34 10 C-46 -30 -18 -58 14 -52 C44 -46 50 -14 34 12Z" fill="#7fd0c4"/>${ln('M22 2 C30 -24 14 -38 -4 -34 C-20 -30 -20 -8 -6 -8 C6 -8 8 -20 -2 -22', 6, '#3d8f84')}<path d="M-34 12 C-26 -2 4 -2 8 12 C6 28 -26 30 -34 12Z" fill="#ff7a5c"/>${ln('M-24 0 V-14 M-10 -1 V-16', 6, '#ff7a5c')}${eye(-25, -17, 8)}${eye(-10, -19, 8)}<path d="M-32 16 q-16 4 -18 -10 q8 2 12 -4 q8 4 6 14Z" fill="#ff7a5c"/></g>`,
  },
  duck: {
    slot: 'hat',
    name: 'A rubber duck',
    perk: 'It is in charge now',
    where: 'Carry 150 shells to the end of Low Tide, all in one trip.',
    feat: ['rich', 1],
    box: '-58 -150 116 100',
    art: () =>
      `<g transform="translate(-4 -66)"><path d="M-40 -14 C-44 8 -22 12 2 12 C30 12 42 0 38 -20 C28 -12 14 -14 8 -20 C-6 -28 -30 -26 -40 -14Z" fill="#ffd45e"/><circle cx="-10" cy="-42" r="24" fill="#ffd45e"/><path d="M-32 -42 C-46 -44 -50 -34 -46 -30 C-40 -26 -32 -30 -28 -34Z" fill="#ff8a3c"/>${eye(-16, -48, 6)}<path d="M2 -10 Q18 -2 30 -12" fill="none" stroke="#e0a92e" stroke-width="5" stroke-linecap="round"/></g>`,
  },
  horns: {
    slot: 'ears',
    name: 'Little horns',
    perk: 'She was provoked',
    where: 'Bounce on an urchin. No, not like THAT. Think first.',
    feat: ['urchin', 1],
    box: '-58 -126 116 76',
    art: () =>
      own(
        `<path d="M-37 -58 C-50 -78 -48 -100 -30 -114 C-32 -98 -24 -86 -11 -77Z" fill="#fff1d6"/>${ln('M-42 -78 q9 2 13 -5 M-40 -92 q6 1 9 -4', 3.4, '#d9b98a')}`,
        'SIDE',
      ),
  },
  batwings: {
    slot: 'back',
    name: 'Bat wings',
    perk: 'Best worn while hanging upside down',
    where: 'Bounce on a gull in the middle of its swoop.',
    feat: ['gull', 1],
    box: '-124 -146 248 160',
    art: () =>
      own(
        '<path d="M8 -56 C26 -96 50 -128 98 -134 C92 -118 104 -104 118 -96 C100 -90 98 -72 104 -56 C88 -64 74 -56 70 -38 C58 -50 42 -48 34 -32 C26 -40 16 -42 8 -36Z" fill="#6a4a9c"/><path d="M12 -52 C40 -84 66 -114 96 -130 M14 -48 C50 -66 80 -86 114 -96 M14 -44 C40 -52 74 -58 100 -58" fill="none" stroke="#4a2f75" stroke-width="5" stroke-linecap="round"/>',
        'SIDE',
      ),
  },
  cape: {
    slot: 'back',
    name: 'The cape',
    perk: 'Swooshes by itself, for effect',
    where: 'Beat Claude in under 50 seconds.',
    feat: ['quick', 1],
    box: '-74 -92 148 190',
    art: () =>
      '<path d="M-26 -74 C-40 -40 -62 20 -64 78 C-46 70 -38 84 -24 76 C-10 70 -6 86 8 78 C22 70 32 84 44 76 C52 72 58 76 64 78 C62 20 40 -40 26 -74 Q0 -64 -26 -74Z" fill="#d8405e"/><path d="M-22 -60 C-32 -20 -42 20 -42 60 M22 -60 C32 -20 42 20 42 60 M0 -58 V64" fill="none" stroke="#a92847" stroke-width="5" stroke-linecap="round"/>',
  },
  tutu: {
    slot: 'waist',
    front: true,
    name: 'The tutu',
    perk: 'Somebody in the front row cried',
    where: 'Claude has never seen a ballet. Once you are friends, stay still until your tail starts to dance.',
    feat: ['ballet', 1],
    box: '-72 -34 144 76',
    art: () =>
      `<path d="M-28 -12 C-58 -10 -72 14 -64 28 q10 -10 18 0 q8 -12 17 0 q8 -12 17 0 q8 -12 17 0 q8 -12 17 0 q8 -12 17 0 q8 -10 18 0 C72 14 58 -10 28 -12 Q0 0 -28 -12Z" fill="#ffb3cf"/><path d="M-28 -14 C-50 -8 -58 4 -54 14 q9 -9 16 0 q8 -10 15 0 q8 -10 15 0 q8 -10 16 0 q8 -10 15 0 q8 -10 15 0 q8 -9 16 0 C58 4 50 -8 28 -14 Q0 -2 -28 -14Z" fill="#ffd6e6"/>${ln('M-28 -14 Q0 -2 28 -14', 6, '#e8548f')}`,
  },
  belt: {
    slot: 'waist',
    front: true,
    name: 'A belt with a very empty purse',
    perk: 'It rattles once, sadly',
    where: 'Get all the way through Low Tide with fewer than 20 shells.',
    feat: ['poor', 1],
    box: '-46 -30 100 66',
    art: () =>
      `<path d="M-30 -14 Q0 -2 30 -14 L32 2 Q0 14 -32 2Z" fill="#8a4b22"/><rect x="-11" y="-11" width="22" height="19" rx="4" fill="#ffd45e"/><rect x="-5" y="-6" width="10" height="9" rx="2" fill="#8a4b22"/><path d="M20 2 C14 10 12 28 26 30 C42 32 44 14 36 2Z" fill="#c9793a"/>${ln('M20 6 Q28 11 37 5', 4, '#7a4a22')}`,
  },
  mittens: {
    slot: 'hands',
    name: 'Mittens',
    perk: 'Kevin knitted them. One is a bit longer',
    where: 'Everybody is blaming Kevin. He could use some company. Stay a while.',
    feat: ['kevin', 1],
    glove: () =>
      `<path d="M-7 0 C-12 10 -11 26 0 27 C11 26 12 10 7 0Z" fill="#ff6f59"/><path d="M-6 6 C-14 6 -17 14 -13 18 C-9 20 -6 16 -4 12Z" fill="#ff6f59"/><path d="M-9 -5 H9 V4 H-9Z" fill="#fff6f0"/>${ln('M-7 15 h14 M-6 21 h12', 3, '#ffd45e')}`,
  },
  claws: {
    slot: 'hands',
    name: 'Lobster claws',
    perk: 'Terrible for homework',
    where: 'Beat Claude without spinning. Not even once.',
    feat: ['nospin', 1],
    glove: () =>
      `<path d="M-6 -4 H6 V6 H-6Z" fill="#c23a2e"/><path d="M-5 4 C-20 10 -19 32 -5 40 C-5 32 -4 27 0 23 C3 29 6 33 11 36 C20 24 17 9 5 4Z" fill="#e8503c"/>${ln('M-11 16 q-3 7 0 13', 3, '#ff9b86')}`,
  },
  boxing: {
    slot: 'hands',
    name: 'Boxing gloves',
    perk: 'Ding ding',
    where: 'Send two nuts back at Claude from the same throw.',
    feat: ['twonuts', 1],
    glove: () =>
      `<path d="M-8 -6 H8 V7 H-8Z" fill="#fff6f0"/><path d="M-8 4 C-18 10 -18 32 0 34 C17 33 19 12 8 4Z" fill="#d8304e"/><path d="M-9 8 C-19 8 -20 20 -13 22 C-8 22 -7 16 -6 12Z" fill="#b01f3b"/>${ln('M-2 27 q8 1 11 -6', 3.4, '#ff8ba0')}`,
  },
  stripes: {
    slot: 'pattern',
    name: 'Stripes',
    perk: 'A classic, for a reason',
    where: 'Catch a gull in a bubble while it is swooping.',
    feat: ['swoop', 1],
  },
  spots: {
    slot: 'pattern',
    name: 'Spots',
    perk: 'All of them on purpose',
    where: "Bounce on Claude's head three times without landing.",
    feat: ['head3', 1],
  },
  stars: {
    slot: 'pattern',
    name: 'Stars',
    perk: 'Best seen in the dark',
    where: 'Wake the four statues without one single mistake.',
    feat: ['wise', 1],
  },
  pointy: {
    slot: 'fin',
    name: 'Pointy fin',
    perk: 'Very good at pointing down',
    where: 'Drop like a stone from as high as ten of you, stacked up.',
    feat: ['deep', 1],
  },
  curls: {
    slot: 'style',
    name: 'Big curls',
    perk: 'Boing',
    where: 'Bounce on a sponge six times in a row without missing it.',
    feat: ['sponge6', 1],
  },
  buns: {
    slot: 'style',
    name: 'Two buns',
    perk: 'One for each crab',
    where: "Catch both of Claude's helpers in bubbles at the same time.",
    feat: ['helpers', 1],
  },
  mohawk: {
    slot: 'style',
    name: 'The Spiky One',
    perk: 'Extremely sharp',
    where: 'Bounce on three creatures in a row without landing in between.',
    feat: ['row3', 1],
  },
  zigzag: {
    slot: 'pattern',
    name: 'Zigzags',
    perk: 'Impossible to iron',
    where: 'Have three creatures in bubbles at the same time.',
    feat: ['catch3', 1],
  },
  flame: {
    slot: 'fin',
    name: 'Flame fin',
    perk: 'Not actually hot',
    where: 'Flatten two creatures with one big drop.',
    feat: ['flat2', 1],
  },
  rainbow: {
    slot: 'pattern',
    name: 'Rainbow',
    perk: 'All of the colors, at once',
    where: 'Find every hidden chest in Low Tide.',
    feat: ['chests', 11],
  },
  cloud: {
    slot: 'style',
    name: 'The Cloud',
    perk: 'It may rain later',
    where: 'Beat Claude with nothing but his own nuts.',
    feat: ['nuts', 1],
  },
  hearts: {
    slot: 'pattern',
    name: 'Hearts',
    perk: 'You had one left',
    where: 'Beat Claude when you are down to your very last heart.',
    feat: ['last', 1],
  },
  moon: {
    slot: 'fin',
    name: 'Moon fin',
    perk: 'Two half moons. That makes one',
    where: 'Get all the way through Low Tide without beating anybody but Claude.',
    feat: ['gentle', 1],
  },
  veil: {
    slot: 'fin',
    name: 'Veil fin',
    perk: 'Terribly elegant',
    where: 'Get through all of Low Tide in under 4 minutes.',
    feat: ['fast', 1],
  },
  butterfly: {
    slot: 'fin',
    name: 'Butterfly fin',
    perk: 'Flutters by itself',
    where: 'Get all the way through Low Tide without getting hurt. Not even once.',
    feat: ['unhurt', 1],
  },
  /* Waiting further on. Each one is hidden somewhere in a world that is not open yet. */
  pigtails: {
    slot: 'style',
    name: 'Pigtails',
    perk: 'They argue about which way is left',
    where: 'One stamp in the Jellyworks goes up a lot further than the others.',
  },
  braid: {
    slot: 'style',
    name: 'A long side braid',
    perk: 'Can be used as a rope, but please do not',
    where: 'Under Rush Hour there is a current that nobody can swim against. Something can, though.',
  },
  halo: {
    slot: 'style',
    name: 'A crown braid',
    perk: 'Took somebody four hours',
    where: 'In the Pipes, the wrong way can be the right way.',
  },
  flowers: {
    slot: 'hat',
    name: 'A flower crown',
    perk: 'Two of them are asleep',
    where: 'High over the way into the Jellyworks. Learn to bounce, and then go back.',
    box: '-58 -112 116 66',
    art: () =>
      [
        [-38, -60, '#ff8fb8'],
        [-24, -74, '#ffd45e'],
        [-4, -80, '#fff6f0'],
        [17, -77, '#ff8fb8'],
        [35, -64, '#c9a6ff'],
      ]
        .map(
          ([x, y, c]) =>
            `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<circle cx="0" cy="-8" r="7.500" fill="${c}" transform="rotate(${a})"/>`).join('')}<circle r="5" fill="${c === '#ffd45e' ? '#ff8a3c' : '#ffc23d'}"/></g>`,
        )
        .join(''),
  },
  witch: {
    slot: 'hat',
    name: 'A crooked hat',
    perk: 'It mutters',
    where: 'In the Unlit Bit, some stones only come out in the dark.',
    box: '-74 -160 148 112',
    art: () =>
      `<path d="M-64 -62 C-40 -82 40 -82 64 -62 C40 -50 -40 -50 -64 -62Z" fill="#3b2a5c"/><path d="M-34 -70 C-26 -104 -18 -126 -2 -134 C14 -142 30 -152 44 -144 C32 -140 26 -132 28 -118 C30 -102 32 -86 34 -70 Q0 -78 -34 -70Z" fill="#4d3878"/><path d="M-34 -70 Q0 -80 34 -70 L32 -84 Q0 -94 -31 -84Z" fill="#7bd64a"/><rect x="-8" y="-92" width="16" height="15" rx="3" fill="none" stroke="#ffd45e" stroke-width="5"/>`,
  },
  captain: {
    slot: 'hat',
    name: "A captain's hat",
    perk: 'Nobody knows of what',
    where: 'Most people get out of the taxi. The driver knows a place.',
    box: '-68 -132 136 84',
    art: () =>
      `<path d="M-62 -84 C-56 -118 -24 -126 0 -126 C24 -126 56 -118 62 -84 C40 -92 -40 -92 -62 -84Z" fill="#fff"/><path d="M-46 -88 Q0 -102 46 -88 L43 -66 Q0 -78 -43 -66Z" fill="#23264f"/><path d="M-40 -66 Q0 -84 40 -66 Q22 -52 0 -52 Q-22 -52 -40 -66Z" fill="#12142e"/><circle cx="0" cy="-88" r="9" fill="#ffd45e"/>${ln('M-26 -84 q13 -6 16 -5 M26 -84 q-13 -6 -16 -5', 4, '#ffd45e')}`,
  },
  bunnyears: {
    slot: 'ears',
    name: 'Bunny ears',
    perk: 'One is listening. One is not',
    where: 'Give the big bucket more than it asked for.',
    box: '-52 -160 104 112',
    art: () =>
      `<path d="M-10 -72 C-30 -90 -36 -146 -24 -152 C-10 -154 -4 -108 -2 -76Z" fill="#fff"/><path d="M-13 -82 C-24 -98 -28 -132 -22 -140 C-15 -138 -11 -106 -9 -84Z" fill="#ffb3cf"/><path d="M10 -72 C26 -96 20 -116 34 -130 C44 -134 52 -120 44 -112 C34 -106 32 -88 24 -70Z" fill="#fff"/><path d="M34 -130 C44 -134 52 -120 44 -112 C38 -112 32 -120 34 -130Z" fill="#ffb3cf"/>`,
  },
  antlers: {
    slot: 'ears',
    name: 'Coral antlers',
    perk: 'They grew overnight',
    where: 'One of the deep gaps in the Pipes is not as deep as it looks.',
    box: '-76 -142 152 94',
    art: () =>
      own(
        '<path d="M-14 -72 C-22 -86 -24 -96 -40 -100 M-26 -92 C-28 -106 -24 -114 -28 -126 M-38 -100 C-52 -98 -56 -106 -64 -104 M-36 -101 C-42 -112 -50 -114 -50 -126" fill="none" stroke="#ff6f8f" stroke-width="11" stroke-linecap="round"/><path d="M-28 -126 h0 M-64 -104 h0 M-50 -126 h0" stroke="#ffc6d4" stroke-width="8" stroke-linecap="round"/>',
        'SIDE',
      ),
  },
  turtleshell: {
    slot: 'back',
    name: 'A turtle shell',
    perk: 'Borrowed. Do give it back',
    where: 'Every knob in the Pipes sends the water somewhere else. Try them all.',
    box: '-62 -92 124 120',
    art: () =>
      '<path d="M0 -84 C-40 -84 -54 -50 -52 -22 C-50 4 -28 18 0 18 C28 18 50 4 52 -22 C54 -50 40 -84 0 -84Z" fill="#4f9a58"/><path d="M0 -60 L-22 -46 L-22 -20 L0 -6 L22 -20 L22 -46Z M0 -84 V-60 M-22 -46 L-46 -58 M22 -46 L46 -58 M-22 -20 L-48 -8 M22 -20 L48 -8 M0 -6 V18" fill="none" stroke="#2f6a3c" stroke-width="5" stroke-linejoin="round"/>',
  },
  jetpack: {
    slot: 'back',
    name: 'Two bottles of fizz',
    perk: 'Shake well before flying',
    where: 'You can see it from the bus stop, but the buses all seem to go the other way.',
    box: '-66 -104 132 140',
    art: () =>
      own(
        '<path d="M18 -62 C18 -78 26 -80 27 -90 H41 C42 -80 52 -78 52 -62 V-4 C52 4 48 8 42 8 H28 C22 8 18 4 18 -4Z" fill="#7fd0f0"/><path d="M18 -46 H52 V-18 H18Z" fill="#ff6f59"/><path d="M26 -98 H42 V-88 H26Z" fill="#ffd45e"/><path d="M27 8 C24 20 30 24 35 32 C40 24 46 20 43 8Z" fill="#ffc23d"/><path d="M26 -34 h18" stroke="#fff" stroke-width="5" stroke-linecap="round"/>',
        'SIDE',
      ),
  },
  dragontail: {
    slot: 'waist',
    name: 'A dragon tail',
    perk: 'Smokes a little',
    where: 'In the Other Sea, the tower goes down as well as up.',
    box: '-128 -100 134 124',
    art: () =>
      '<path d="M0 8 C-40 20 -84 14 -98 -18 C-106 -40 -100 -62 -88 -76 L-104 -84 L-78 -96 L-68 -70 L-80 -74 C-86 -58 -84 -42 -74 -30 C-56 -14 -30 -18 0 -24Z" fill="#3fae6a"/><path d="M-22 -20 L-28 -34 L-38 -19 M-46 -20 L-56 -33 L-62 -22 M-72 -32 L-86 -38 L-82 -48" fill="#ffd45e"/>',
  },
  octoskirt: {
    slot: 'waist',
    front: true,
    name: 'An octopus skirt',
    perk: 'The octopus agreed to it',
    where: 'A beam of light goes wherever the mirrors send it. It does not have to go to the flower.',
    box: '-62 -30 124 110',
    art: () =>
      `<path d="M-30 -14 C-44 0 -40 30 -52 48 C-56 60 -38 64 -36 50 C-34 38 -28 30 -26 20 C-26 40 -30 56 -20 66 C-10 72 -6 58 -10 48 C-12 36 -8 28 -6 20 C0 44 -2 60 8 66 C20 70 20 54 14 44 C10 34 14 26 18 18 C24 34 26 44 34 54 C44 62 54 52 46 42 C38 30 42 0 30 -14 Q0 0 -30 -14Z" fill="#a855c7"/>${ln('M-30 -14 Q0 0 30 -14', 6, '#7d3a9c')}<g fill="#e3b4f2"><circle cx="-34" cy="26" r="3.500"/><circle cx="-18" cy="42" r="3.500"/><circle cx="6" cy="42" r="3.500"/><circle cx="32" cy="32" r="3.500"/></g>`,
  },
  longgloves: {
    slot: 'hands',
    name: 'Long gloves',
    perk: 'For waving at people from balconies',
    where: 'One of the steam pipes in the Jellyworks is wide enough for a mermaid.',
    sleeve: '#f6f0ff',
    glove: () =>
      `<path d="M-6 -4 C-9 8 -8 21 0 24 C8 21 9 8 6 -4Z" fill="#f6f0ff"/><path d="M-5 4 q-9 3 -7 10" fill="none" stroke="#f6f0ff" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="2" r="2.600" fill="#e8548f"/>`,
  },
  paws: {
    slot: 'hands',
    name: 'Bear paws',
    perk: 'Good for honey, bad for buttons',
    where: 'There is a room in the house with two floors that you only get to by going back.',
    sleeve: null,
    glove: () =>
      `<path d="M-9 -6 C-18 6 -17 28 0 30 C17 28 18 6 9 -6Z" fill="#8a5a3a"/><ellipse cx="0" cy="15" rx="7" ry="6" fill="#e6a9a0"/><g fill="#e6a9a0"><circle cx="-9" cy="23" r="3"/><circle cx="0" cy="26" r="3"/><circle cx="9" cy="23" r="3"/></g>${ln('M-11 28 v6 M0 31 v6 M11 28 v6', 3.4, '#fff6f0')}`,
  },
  // Face: these go over her eyes, and under a hat.
  shades: {
    slot: 'face',
    name: 'Sunglasses',
    perk: 'Nobody can tell where she is looking',
    where: 'Get all the way through the Night Shift and let every single sun sleep.',
    feat: ['letsleep', 1],
    box: '-52 -66 104 58',
    art: () =>
      `<path d="M-44 -46 H44" stroke="#1c1626" stroke-width="7" stroke-linecap="round"/><path d="M-41 -47 H-4 C-3 -32 -10 -17 -22 -17 C-35 -17 -42 -32 -41 -47Z M41 -47 H4 C3 -32 10 -17 22 -17 C35 -17 42 -32 41 -47Z" fill="#1c1626"/><path d="M-34 -42 L-26 -42 L-34 -28Z M12 -42 L20 -42 L12 -28Z" fill="#fff" fill-opacity=".75"/>`,
  },
  starshades: {
    slot: 'face',
    name: 'Star glasses',
    perk: 'Everything looks like a concert',
    where: 'In the typing game, finish a chapter or a practice at 25 words a minute.',
    feat: ['wpm', 25],
    box: '-58 -70 116 72',
    art: () => {
      const st = (x) =>
        `<path d="M${star(x, -34, 23, 12)}" fill="#ff5fa2" fill-opacity=".72" stroke="#ffd45e" stroke-width="5" stroke-linejoin="round"/><path d="M${x - 8} -40 l6 -6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
      return `<path d="M-4 -40 Q0 -44 4 -40" stroke="#ffd45e" stroke-width="5" fill="none"/>${st(-21)}${st(21)}`;
    },
  },
  snorkel: {
    slot: 'face',
    name: 'A mask and snorkel',
    perk: 'For mermaids who like to be polite',
    where: 'In the escape, get to the end of three different chapters without asking Biscuit for a hint.',
    feat: ['nohint', 3],
    box: '-52 -112 124 112',
    art: () =>
      `<path d="M8 -8 C30 0 56 -4 56 -30 V-98" stroke="#ff7a5c" stroke-width="9" fill="none" stroke-linecap="round"/><path d="M56 -84 V-100" stroke="#ffd45e" stroke-width="10" stroke-linecap="round"/><path d="M-30 -55 H30 C42 -55 44 -44 42 -32 C40 -18 30 -14 18 -15 C10 -16 8 -25 0 -25 C-8 -25 -10 -16 -18 -15 C-30 -14 -40 -18 -42 -32 C-44 -44 -42 -55 -30 -55Z" fill="#bfeaff" fill-opacity=".42" stroke="#ff7a5c" stroke-width="6" stroke-linejoin="round"/><path d="M-32 -38 L-22 -48" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  },
  monocle: {
    slot: 'face',
    name: 'A monocle',
    perk: 'Hmm. Very interesting. Hmm',
    where: 'In the detective agency, crack three of the last questions of a case without one wrong answer or a hint.',
    feat: ['sleuth', 3],
    box: '-10 -62 68 84',
    art: () =>
      `<path d="M31 -26 C46 -14 32 0 40 14" stroke="#e0a92e" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="1 5"/><circle cx="17" cy="-33" r="16" fill="#dff6ff" fill-opacity=".35" stroke="#e0a92e" stroke-width="5"/><path d="M9 -38 L15 -44" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`,
  },
  // The shark.
  sharkhood: {
    slot: 'hat',
    name: 'A shark',
    perk: 'It only looks like it is eating her',
    where: 'In the Reef Games, beat somebody at every one of the ten games.',
    feat: ['reefwin', 10],
    box: '-76 -172 152 192',
    art: () =>
      `<path d="M-8 -116 C-4 -140 12 -160 36 -164 C26 -148 26 -130 30 -112Z" fill="#54779a"/><path fill-rule="evenodd" d="M0 -126 C42 -126 66 -96 66 -58 C66 -28 54 -4 38 10 C22 18 -22 18 -38 10 C-54 -4 -66 -28 -66 -58 C-66 -96 -42 -126 0 -126Z M0 -72 C-26 -72 -42 -54 -42 -33 C-42 -10 -26 5 0 6 C26 5 42 -10 42 -33 C42 -54 26 -72 0 -72Z" fill="#6f93b5"/><path d="M-42 -33 C-42 -10 -26 5 0 6 C26 5 42 -10 42 -33 L52 -36 C54 -8 32 15 0 15 C-32 15 -54 -8 -52 -36Z" fill="#eaf3fa"/><path d="${Array.from(
        { length: 7 },
        (_, i) => {
          const x = -33 + i * 11,
            y = (v) => (-33 - 39 * Math.sqrt(Math.max(0, 1 - (v / 42) ** 2))).toFixed(1);
          return `M${x - 5.5} ${y(x - 5.5)} L${x + 5.5} ${y(x + 5.5)} L${x} ${(+y(x) + 13).toFixed(1)}Z`;
        },
      ).join(' ')}" fill="#fff"/>${eye(-38, -92, 9, 0)}${eye(38, -92, 9, 0)}${ln('M-10 -106 h.1 M10 -106 h.1', 5, '#3f5f7e')}`,
  },
  sharkfin: {
    slot: 'back',
    name: 'A shark fin',
    perk: 'People get out of the water very politely',
    where: 'Win the crown in the Reef Games five times.',
    feat: ['crowns', 5],
    box: '-12 -122 136 136',
    art: () =>
      `<g transform="scale(-1 1)"><path d="M2 -4 C-12 -52 -52 -100 -112 -112 C-94 -84 -94 -44 -78 -8 C-54 8 -22 10 2 -4Z" fill="#6f93b5"/><path d="M-20 -14 C-34 -52 -58 -78 -92 -94 C-60 -88 -30 -62 -8 -22Z" fill="#8fb0ce"/>${ln('M-66 -16 C-70 -32 -74 -42 -76 -52 M-50 -10 C-54 -26 -58 -36 -62 -46', 5, '#54779a')}</g>`,
  },
  sharktail: {
    slot: 'waist',
    name: 'A shark tail',
    perk: 'It is always swimming somewhere',
    where: 'Get the submarine all the way home.',
    feat: ['voyage', 1],
    box: '-150 -122 158 146',
    art: () =>
      `<path d="${SHARK.path}" fill="#6f93b5"/><path d="${SHARK.band(4, 24)}" fill="#8fb0ce" fill-opacity=".6"/><path d="M-88 -30 C-104 -44 -118 -76 -110 -112 C-98 -84 -92 -72 -82 -62 C-104 -58 -126 -40 -140 -12 C-120 -26 -104 -28 -88 -30Z" fill="#54779a"/><path d="M-44 6 C-50 -14 -62 -24 -76 -26 C-68 -12 -70 -4 -66 4Z" fill="#54779a"/>`,
  },
  // The axolotl.
  axogills: {
    slot: 'ears',
    name: 'Axolotl frills',
    perk: 'She can breathe in the bath now',
    where: "At Opaline's, get eight different potions right in a row, without a mistake or a hint.",
    feat: ['flawless', 8],
    box: '-104 -114 208 116',
    art: () =>
      own(
        `<path d="M30 -62 Q50 -84 68 -102 M36 -44 Q64 -58 92 -64 M34 -26 Q62 -26 86 -18" stroke="#ff9fc0" stroke-width="12" fill="none" stroke-linecap="round"/><path d="${[
          [44, -78, -9, -9],
          [54, -88, -9, -8],
          [54, -78, 10, 2],
          [64, -90, 10, 2],
          [58, -56, -3, -12],
          [72, -60, -2, -12],
          [62, -50, 5, 11],
          [78, -54, 6, 11],
          [54, -26, 3, -11],
          [68, -24, 4, -11],
          [54, -22, 1, 11],
          [70, -18, 0, 11],
        ]
          .map(([x, y, a, b]) => `M${x} ${y} l${a} ${b}`)
          .join(' ')}" stroke="#f0558a" stroke-width="6" fill="none" stroke-linecap="round"/>`,
        'SIDE',
      ),
  },
  axotail: {
    slot: 'waist',
    name: 'An axolotl tail',
    perk: 'If she loses it, it grows back',
    where: "Solve every single puzzle in Opaline's shop.",
    feat: ['mathdone', 1],
    box: '-136 -112 144 140',
    art: () =>
      `<path d="${AXO.path}" fill="#ffc6d9"/><path d="${AXO2.path}" fill="#ff8fb3"/>${ln('M-38 -6 l-3 -10 M-60 -12 l-8 -9 M-78 -28 l-12 -4 M-88 -48 l-13 -3', 4, '#f0558a')}`,
  },
  axohands: {
    slot: 'hands',
    name: 'Axolotl hands',
    perk: 'Four fingers each. That is plenty',
    where: "At Opaline's, win three of the big fights without one mistake or a hint.",
    feat: ['cleanboss', 3],
    sleeve: null,
    glove: () =>
      `<path d="M-8 -6 C-12 4 -12 14 -9 20 H9 C12 14 12 4 8 -6Z" fill="#ff9fc0"/><path d="M-9 16 L-17 27 M-4 19 L-6 34 M4 19 L6 34 M9 16 L17 27" stroke="#ff9fc0" stroke-width="8" stroke-linecap="round"/><path d="M-17 27 h.1 M-6 34 h.1 M6 34 h.1 M17 27 h.1" stroke="#f0558a" stroke-width="8" stroke-linecap="round"/>`,
  },
  // The robot.
  robothead: {
    slot: 'hat',
    name: 'A robot head',
    perk: 'Beep. She means hello',
    where: 'In the coding game, solve twelve puzzles with the very first thing you run.',
    feat: ['firstrun', 12],
    box: '-78 -172 156 134',
    art: () =>
      `<g transform="translate(0 10) scale(1.04)"><path d="M0 -122 V-146" stroke="#8b97ab" stroke-width="6" stroke-linecap="round"/><circle cx="0" cy="-154" r="10" fill="#ff5d5d"/><circle cx="-3" cy="-157" r="3" fill="#fff"/><path d="M-58 -92 h-10 v24 h10Z M58 -92 h10 v24 h-10Z" fill="#8b97ab"/><path d="M-58 -58 V-100 Q-58 -124 -34 -124 H34 Q58 -124 58 -100 V-58 Q30 -72 0 -72 Q-30 -72 -58 -58Z" fill="#c3cddb"/><path d="M-58 -58 V-68 Q-30 -82 0 -82 Q30 -82 58 -68 V-58 Q30 -72 0 -72 Q-30 -72 -58 -58Z" fill="#8b97ab"/><rect x="-36" y="-112" width="72" height="20" rx="8" fill="#22304a"/>${['#6ff2c0', '#ffd45e', '#ff8fb8', '#6fc3f0'].map((c, i) => `<circle cx="${-24 + i * 16}" cy="-102" r="5.500" fill="${c}"/>`).join('')}<path d="M-50 -108 h.1 M50 -108 h.1" stroke="#66738a" stroke-width="7" stroke-linecap="round"/></g>`,
  },
  robothands: {
    slot: 'hands',
    name: 'Robot grabbers',
    perk: 'Very good at picking up exactly one thing',
    where: 'In the Machine Below, get every last crab out of fifty rooms.',
    feat: ['allout', 50],
    sleeve: '#c3cddb',
    glove: () =>
      `<path d="M-10 -6 H10 V8 H-10Z" fill="#66738a"/><path d="M-4 6 H4 V14 H-4Z" fill="#8b97ab"/><path d="M-3 12 C-20 14 -20 32 -8 40 L-5 32 C-11 27 -9 21 0 20 C9 21 11 27 5 32 L8 40 C20 32 20 14 3 12Z" fill="#c3cddb"/><circle cx="0" cy="16" r="3.500" fill="#ff5d5d"/>`,
  },
  robotpack: {
    slot: 'back',
    name: 'Two more arms',
    perk: 'Finally, enough hands',
    where: 'Bring home the Rainbow Pearl in the coding game.',
    feat: ['kelpdone', 1],
    box: '-124 -132 248 150',
    art: () =>
      `<rect x="-30" y="-74" width="60" height="58" rx="12" fill="#8b97ab"/>${own('<path d="M22 -52 L66 -84 L98 -52" stroke="#c3cddb" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="66" cy="-84" r="10" fill="#66738a"/><circle cx="24" cy="-52" r="9" fill="#66738a"/><path d="M98 -54 C80 -48 80 -26 92 -18 L95 -28 C90 -34 92 -40 98 -41 C104 -40 106 -34 101 -28 L104 -18 C116 -26 116 -48 98 -54Z" fill="#8b97ab"/>', 'SIDE')}`,
  },
  // One for each of the others.
  quill: {
    slot: 'ears',
    name: 'A pen behind her ear',
    perk: 'For when the keyboard is busy',
    where: 'In the typing game, finish a chapter with 97 of every 100 keys right the first time.',
    feat: ['steady', 97],
    box: '14 -138 92 128',
    art: () =>
      `<path d="M36 -20 L50 -52" stroke="#e0a92e" stroke-width="6" stroke-linecap="round"/><path d="M46 -46 C42 -84 62 -118 96 -130 C100 -96 88 -62 52 -44Z" fill="#7fc7f2"/><path d="M50 -50 C58 -80 72 -104 92 -124" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>${ln('M58 -72 L48 -78 M66 -88 L56 -96 M64 -70 L78 -74 M72 -86 L86 -92', 4, '#4f9fd6')}`,
  },
  deerstalker: {
    slot: 'hat',
    name: "A detective's hat",
    perk: 'Elementary',
    where: 'Solve every single puzzle in the detective agency.',
    feat: ['casesdone', 1],
    box: '-76 -140 152 100',
    art: () =>
      `<path d="M-48 -62 C-54 -112 -22 -122 0 -122 C22 -122 54 -112 48 -62 C28 -74 -28 -74 -48 -62Z" fill="#b08a55"/><path d="M0 -122 C-14 -106 -16 -88 -14 -71 M0 -122 C14 -106 16 -88 14 -71 M-46 -86 C-20 -98 20 -98 46 -86" stroke="#8a6535" stroke-width="4" fill="none"/><path d="M-50 -58 C-66 -56 -72 -48 -66 -44 C-40 -58 40 -58 66 -44 C72 -48 66 -56 50 -58 C28 -74 -28 -74 -50 -58Z" fill="#8a6535"/><path d="M0 -122 C-14 -136 -26 -134 -24 -126 C-22 -118 -10 -118 0 -122 C14 -136 26 -134 24 -126 C22 -118 10 -118 0 -122Z" fill="#c23a50"/>`,
  },
  pandaears: {
    slot: 'ears',
    name: 'Panda ears',
    perk: 'She has started to like bamboo',
    where: 'In the silly stories, learn forty new words by heart.',
    feat: ['words', 40],
    box: '-66 -122 132 74',
    art: () => own('<circle cx="38" cy="-86" r="22" fill="#2b2733"/><circle cx="37" cy="-83" r="11" fill="#6a6278"/>', 'SIDE'),
  },
  redpanda: {
    slot: 'waist',
    name: 'A red panda tail',
    perk: 'Also a very good scarf',
    where: 'Put on all of the silly stories, right to the last page.',
    feat: ['stories', 4],
    box: '-134 -128 142 150',
    art: () =>
      `<path d="${REDP.path}" fill="#c8552e"/><g fill="#f4c493">${[
        [5, 7],
        [10, 12],
        [15, 17],
        [20, 22],
      ]
        .map(([a, b]) => `<path d="${REDP.band(a, b)}"/>`)
        .join('')}</g><path d="${REDP.band(25, 28)}" fill="#4a2a26"/>`,
  },
  ladybug: {
    slot: 'back',
    name: 'Ladybug wings',
    perk: 'Every spot is a wish',
    where: "Collect ten stickers in one of the little kids' games.",
    feat: ['stickers', 10],
    box: '-104 -114 208 130',
    art: () =>
      own(
        '<path d="M10 -40 C36 -54 80 -40 94 -4 C70 10 30 2 10 -18Z" fill="#fff" fill-opacity=".7"/><path d="M6 -60 C20 -108 74 -114 96 -74 C104 -46 76 -22 44 -24 C22 -26 8 -40 6 -60Z" fill="#e8402f"/><circle cx="42" cy="-86" r="9" fill="#2a1838"/><circle cx="74" cy="-72" r="9" fill="#2a1838"/><circle cx="44" cy="-50" r="9" fill="#2a1838"/>',
        'SIDE',
      ),
  },
  // Dares in the second story.
  umbrella: {
    slot: 'hat',
    name: 'An umbrella hat',
    perk: 'Both hands free, no wet hair',
    where: 'In the Weather, beat the storm without getting hurt.',
    feat: ['dry', 1],
    box: '-100 -178 200 134',
    art: () =>
      `<path d="M-40 -66 Q0 -84 40 -66 L42 -56 Q0 -74 -42 -56Z" fill="#22304a"/><path d="M0 -74 V-110" stroke="#22304a" stroke-width="7"/>${[
        '#ff6f59',
        '#ffd45e',
        '#4fc3a1',
        '#6fa8f0',
      ]
        .map((c, i) => {
          const x = [-88, -40, 0, 40, 88];
          return `<path d="M0 -164 C${x[i] * 0.9} -160 ${x[i]} -130 ${x[i]} -106 Q${(x[i] + x[i + 1]) / 2} -120 ${x[i + 1]} -106 C${x[i + 1]} -130 ${x[i + 1] * 0.9} -160 0 -164Z" fill="${c}"/>`;
        })
        .join('')}<circle cx="0" cy="-166" r="6" fill="#22304a"/>`,
  },
  bobber: {
    slot: 'hat',
    name: 'A fishing float',
    perk: 'If it goes under, look out',
    where: 'On the Moon, finish the last fight without the hook ever hitting hard ground.',
    feat: ['soft', 1],
    box: '-50 -168 100 112',
    art: () =>
      `<g transform="translate(0 12)"><path d="M0 -142 V-160" stroke="#2a1838" stroke-width="6" stroke-linecap="round"/><path d="M-34 -104 A34 34 0 0 1 34 -104Z" fill="#f0443e"/><path d="M-34 -104 A34 34 0 0 0 34 -104Z" fill="#fff"/><path d="M-34 -104 H34" stroke="#2a1838" stroke-width="5"/><path d="M-18 -124 Q-10 -132 0 -133" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>`,
  },
  wickhat: {
    slot: 'hat',
    name: 'A small flame',
    perk: 'Warm ears, all year',
    where: 'In The Two of Us, bring back the light in the lighthouse.',
    feat: ['twoworlds', 1],
    box: '-62 -196 124 142',
    art: () =>
      `<ellipse cx="0" cy="-76" rx="34" ry="9" fill="#d9b45a"/><path d="M0 -190 C32 -152 46 -128 42 -104 C38 -82 20 -76 0 -76 C-20 -76 -38 -82 -42 -104 C-44 -126 -22 -136 -20 -158 C-10 -152 -4 -168 0 -190Z" fill="#ff9330"/><path d="M4 -140 C22 -124 28 -110 26 -98 C22 -82 -22 -82 -26 -98 C-28 -114 -8 -120 4 -140Z" fill="#ffe45e"/><circle cx="-12" cy="-104" r="8" fill="#fff"/><circle cx="12" cy="-104" r="8" fill="#fff"/><circle cx="-10" cy="-103" r="4.5" fill="#2a1838"/><circle cx="14" cy="-103" r="4.5" fill="#2a1838"/>${ln('M-7 -90 Q0 -84 7 -90', 4)}`,
  },
  bearears: {
    slot: 'ears',
    name: "Button's ears",
    perk: 'Very good at listening',
    where: 'Finish two worlds in The Two of Us.',
    feat: ['twoworlds', 2],
    box: '-72 -124 144 80',
    art: () =>
      own('<circle cx="40" cy="-86" r="25" fill="#d9a066"/><circle cx="40" cy="-84" r="13" fill="#f7dcb0"/>', 'SIDE') +
      '<circle cx="50" cy="-66" r="9" fill="#4c8fe8" stroke="#2a1838" stroke-width="3"/><path d="M47 -69 L53 -63 M53 -69 L47 -63" stroke="#2a1838" stroke-width="2.500"/>',
  },
  comet: {
    slot: 'back',
    name: 'A comet',
    perk: 'Comes by every seventy-five years',
    where: 'Finish three worlds in The Two of Us.',
    feat: ['twoworlds', 3],
    box: '-150 -150 250 190',
    art: () =>
      `<path d="M58 -96 C0 -92 -70 -60 -140 10 C-96 -24 -40 -50 60 -58Z" fill="#8fd3ff" fill-opacity=".85"/><path d="M58 -90 C10 -84 -40 -62 -92 -20 C-50 -42 0 -58 60 -66Z" fill="#dff6ff"/><circle cx="66" cy="-78" r="27" fill="#fff"/><circle cx="66" cy="-78" r="27" fill="#bfeaff" fill-opacity=".6"/><circle cx="58" cy="-86" r="9" fill="#fff"/>`,
  },
  nesthat: {
    slot: 'hat',
    name: 'A nest',
    perk: 'Somebody might move in',
    where: 'Finish all four worlds in The Two of Us.',
    feat: ['twoworlds', 4],
    box: '-78 -158 156 104',
    art: () =>
      `<ellipse cx="0" cy="-78" rx="66" ry="20" fill="#8f6a48"/><ellipse cx="0" cy="-86" rx="50" ry="12" fill="#5d3f2a"/><ellipse cx="-20" cy="-94" rx="14" ry="17" fill="#bfeaf0"/><ellipse cx="14" cy="-93" rx="14" ry="17" fill="#bfeaf0"/><circle cx="-24" cy="-98" r="2.500" fill="#5a8f9a"/><circle cx="17" cy="-88" r="2.500" fill="#5a8f9a"/><path d="M-62 -84 Q0 -58 62 -84 L58 -70 Q0 -46 -58 -70Z" fill="#a87d55"/>${ln('M-64 -82 L-40 -68 M-30 -76 L-4 -62 M10 -64 L38 -74 M46 -70 L68 -84 M-74 -92 L-54 -80 M56 -78 L76 -94', 5, '#6d4a30')}<path d="M34 -92 C44 -118 62 -134 74 -138 C74 -120 62 -100 44 -90Z" fill="#e8a06a"/>`,
  },
  magnetmitts: {
    slot: 'hands',
    name: 'Magnet mittens',
    perk: 'Never loses a spoon',
    where: 'Find four golden tickets in The Two of Us.',
    feat: ['tickets', 4],
    glove: () =>
      `<path d="M-11 -2 V12 A11 11 0 0 0 11 12 V-2" fill="none" stroke="#2a1838" stroke-width="13"/><path d="M-11 0 V12 A11 11 0 0 0 11 12 V0" fill="none" stroke="#e8483f" stroke-width="8"/><path d="M-11 20 V28 M11 20 V28" stroke="#e8483f" stroke-width="8"/><path d="M-11 26 V33 M11 26 V33" stroke="#fff" stroke-width="8"/>`,
  },
  goldticket: {
    slot: 'ears',
    name: 'A golden ticket',
    perk: 'Admit one. Or two',
    where: 'Find all eight golden tickets in The Two of Us.',
    feat: ['tickets', 8],
    box: '16 -140 110 96',
    art: () =>
      `<g transform="translate(66 -90) rotate(-28)"><path d="M-38 -22 H38 V-9 A9 9 0 0 0 38 9 V22 H-38 V9 A9 9 0 0 0 -38 -9Z" fill="#ffd21f" stroke="#2a1838" stroke-width="4" stroke-linejoin="round"/><path d="M0 -14 L4 -4 L15 -3 L7 3 L9 14 L0 8 L-9 14 L-7 3 L-15 -3 L-4 -4Z" fill="#fff"/></g>`,
  },
  cookiehat: {
    slot: 'hat',
    name: 'An enormous cookie',
    perk: 'Somebody already had a bite',
    where: 'Win four different contests in The Two of Us.',
    feat: ['duels', 4],
    box: '-80 -176 160 120',
    art: () =>
      `<path d="M-64 -108 C-64 -146 -34 -170 2 -170 C22 -170 30 -164 34 -158 C28 -144 40 -134 50 -138 C52 -126 60 -122 66 -122 C70 -82 40 -60 0 -60 C-38 -60 -64 -76 -64 -108Z" fill="#d99a5a"/><path d="M-64 -104 C-62 -76 -38 -60 0 -60 C36 -60 64 -78 66 -112 C52 -84 28 -76 0 -76 C-32 -76 -54 -86 -64 -104Z" fill="#b87a40"/>${[
        [-34, -128],
        [-4, -148],
        [8, -114],
        [-26, -98],
        [36, -106],
        [-48, -108],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7.500" fill="#5a3020"/>`)
        .join('')}`,
  },
  heartshades: {
    slot: 'face',
    name: 'Heart glasses',
    perk: 'Everybody looks friendlier',
    where: 'In The Two of Us, finish six fights without anybody popping.',
    feat: ['unpopped', 6],
    box: '-58 -70 116 72',
    art: () => {
      const ht = (x) =>
        `<path d="M${x} -14 C${x - 30} -32 ${x - 24} -56 ${x - 9} -54 C${x - 3} -53 ${x} -48 ${x} -45 C${x} -48 ${x + 3} -53 ${x + 9} -54 C${x + 24} -56 ${x + 30} -32 ${x} -14Z" fill="#ff4d6d" fill-opacity=".78" stroke="#8f1f3f" stroke-width="4.500" stroke-linejoin="round"/><path d="M${x - 10} -44 l5 -4" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`;
      return `<path d="M-4 -42 Q0 -46 4 -42" stroke="#8f1f3f" stroke-width="5" fill="none"/>${ht(-21)}${ht(21)}`;
    },
  },
  // From The Inside Story.
  thinkingcap: {
    slot: 'hat',
    name: 'A thinking cap',
    perk: 'It has opinions of its own',
    where: 'In The Inside Story, earn eight stars.',
    feat: ['insides', 8],
    box: '-76 -136 152 92',
    art: () =>
      `<g transform="translate(0 8) scale(.88)"><path d="M-60 -74 C-78 -88 -72 -114 -54 -118 C-54 -140 -26 -152 -8 -140 C8 -156 40 -148 46 -130 C66 -128 78 -100 62 -78 C40 -92 -40 -92 -60 -74Z" fill="#f6a9c9"/><path d="M-54 -118 C-44 -114 -38 -106 -40 -98 M-8 -140 C-14 -130 -10 -120 0 -118 M46 -130 C36 -128 30 -120 34 -110 M-26 -112 C-18 -106 -16 -100 -20 -94 M12 -106 C20 -110 26 -102 22 -94 M56 -100 C48 -102 44 -96 46 -90" stroke="#c9608f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M-62 -74 C-40 -94 40 -94 64 -76" stroke="#8f3f68" stroke-width="7" fill="none" stroke-linecap="round"/></g>`,
  },
  // From Tradewind.
  bicorne: {
    slot: 'hat',
    name: "An admiral's hat",
    perk: 'Only the wind may argue with her',
    where: 'In Tradewind, reach six goals in the log.',
    feat: ['tradewinds', 6],
    box: '-96 -150 192 100',
    art: () =>
      `<path d="M-88 -66 C-70 -74 -56 -92 -42 -116 C-20 -146 20 -146 42 -116 C56 -92 70 -74 88 -66 C50 -84 -50 -84 -88 -66Z" fill="#26407a"/><path d="M-88 -66 C-70 -74 -56 -92 -42 -116 C-20 -146 20 -146 42 -116 C56 -92 70 -74 88 -66" fill="none" stroke="#ffd23f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-106" r="15" fill="#fff"/><circle cy="-106" r="10" fill="#e8364f"/><circle cy="-106" r="4.500" fill="#ffd23f"/>`,
  },
  shouldergull: {
    slot: 'back',
    name: 'A gull on her shoulder',
    perk: 'It gives directions. All of them lead to fries',
    where: 'In Tradewind, find your great-aunt.',
    feat: ['twaunt', 1],
    box: '-124 -118 100 92',
    art: () =>
      `<g transform="translate(-72 -46)"><path d="M-36 6 C-40 -22 -18 -38 2 -40 C4 -56 26 -58 32 -44 C38 -30 28 -22 26 -14 C24 4 0 14 -36 6Z" fill="#fff"/><path d="M-46 8 C-34 -20 -12 -28 6 -22 C4 -4 -16 10 -46 8Z" fill="#9fb0c8"/><path d="M-46 8 L-34 4" stroke="#3a3450" stroke-width="6" stroke-linecap="round"/><path d="M33 -46 L50 -41 L34 -36Z" fill="#ffb52e"/><circle cx="22" cy="-45" r="3.600" fill="#2a1838"/><path d="M-6 10 V20 M6 8 V18" stroke="#ffb52e" stroke-width="4.500" stroke-linecap="round"/></g>`,
  },
  halfpatch: {
    slot: 'face',
    name: 'A discount eyepatch',
    perk: 'Sees everything at half price',
    where: 'In Tradewind, beat Captain Halfprice.',
    feat: ['twhalf', 1],
    box: '-52 -76 104 66',
    art: () =>
      `<path d="M-46 -62 L46 -38" stroke="#2a1838" stroke-width="5" stroke-linecap="round"/><path d="M-36 -54 L-2 -45 C0 -26 -8 -16 -20 -16 C-34 -18 -40 -34 -36 -54Z" fill="#2a1838"/><text x="-19" y="-29" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="14" fill="#ffd23f">50%</text>`,
  },
  hornring: {
    slot: 'ears',
    name: 'A gold earring',
    perk: 'For whoever has been around the Horn',
    where: 'In Tradewind, sail around Cape Horn.',
    feat: ['twhorn', 1],
    box: '-66 -46 132 52',
    art: () =>
      own(
        '<circle cx="-46" cy="-12" r="10" fill="none" stroke="#b8822c" stroke-width="8"/><circle cx="-46" cy="-12" r="10" fill="none" stroke="#ffd23f" stroke-width="5"/>',
        'SIDE',
      ),
  },
  // From Merpal.
  teahat: {
    slot: 'hat',
    name: 'A teacup',
    perk: 'One lump, or two?',
    where: 'In Merpal, make ten different friends.',
    feat: ['merpals', 10],
    box: '-84 -176 172 122',
    art: () =>
      `<ellipse cx="0" cy="-66" rx="54" ry="11" fill="#e9dcc4"/><path d="M52 -132 C86 -134 84 -90 46 -92" fill="none" stroke="#2a1838" stroke-width="17"/><path d="M52 -132 C86 -134 84 -90 46 -92" fill="none" stroke="#f7f3ea" stroke-width="9"/><path d="M-54 -148 H56 C56 -98 34 -68 2 -68 C-32 -68 -54 -98 -54 -148Z" fill="#f7f3ea"/><path d="M-52 -126 C-30 -116 34 -116 54 -126 L50 -110 C30 -100 -28 -100 -48 -110Z" fill="#5fa8d6"/><ellipse cx="1" cy="-148" rx="55" ry="12" fill="#c98f5a"/><path d="M-12 -166 q-8 -8 0 -16 M10 -166 q-8 -8 0 -16" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" stroke-opacity=".8"/>`,
  },
  leafears: {
    slot: 'ears',
    name: 'Leafling leaves',
    perk: 'They turn towards the sun',
    where: 'In Merpal, make twenty-five different friends.',
    feat: ['merpals', 25],
    box: '-84 -152 168 104',
    art: () =>
      own(
        '<path d="M34 -72 C16 -100 34 -138 70 -146 C82 -114 72 -80 34 -72Z" fill="#8fc850"/><path d="M38 -76 C48 -98 56 -116 66 -138 M46 -94 L36 -106 M53 -108 L66 -108" stroke="#4f8a2a" stroke-width="5" fill="none" stroke-linecap="round"/>',
        'SIDE',
      ),
  },
  piratescarf: {
    slot: 'hat',
    name: 'A pirate scarf',
    perk: 'Also good for sneezing',
    where: 'In Merpal, win against four pirates.',
    feat: ['merpirates', 4],
    box: '-108 -132 194 84',
    art: () =>
      `<g transform="translate(0 13)"><path d="M-58 -72 L-92 -58 L-84 -84 L-104 -98 L-64 -94Z" fill="#b8243f"/><path d="M-64 -66 C-66 -134 66 -134 64 -66 C30 -86 -30 -86 -64 -66Z" fill="#d9304f"/>${[
        [-34, -96],
        [-6, -108],
        [22, -102],
        [42, -84],
        [4, -88],
        [-46, -80],
      ]
        .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#fff"/>`)
        .join('')}</g>`,
  },
  krillhat: {
    slot: 'hat',
    name: "The captain's hat",
    perk: 'Slightly too big for everybody',
    where: 'In Merpal, win against Captain Krill.',
    feat: ['merkrill', 1],
    box: '-116 -190 250 142',
    art: () =>
      `<path d="M-100 -62 C-124 -108 -88 -160 -54 -164 C-30 -194 34 -194 58 -164 C94 -158 124 -108 100 -62 C60 -90 -60 -90 -100 -62Z" fill="#2f2a50"/><path d="M-98 -64 C-60 -92 60 -92 98 -64" fill="none" stroke="#ffd23f" stroke-width="8"/><circle cx="0" cy="-134" r="19" fill="#fff"/><path d="M-11 -122 H11 V-106 H-11Z" fill="#fff"/><circle cx="-7" cy="-135" r="5" fill="#2a1838"/><circle cx="7" cy="-135" r="5" fill="#2a1838"/><path d="M62 -158 C84 -186 112 -186 128 -168 C108 -168 98 -148 76 -132Z" fill="#ff7fb0"/>`,
  },
  stormhorns: {
    slot: 'ears',
    name: 'Storm horns',
    perk: 'It only rains on weekdays now',
    where: 'In Merpal, reach the eye of the storm, and calm somebody down.',
    feat: ['mertempest', 1],
    box: '-96 -172 192 126',
    art: () =>
      own(
        '<path d="M24 -72 C26 -104 42 -120 62 -124 C80 -128 88 -144 84 -166 C108 -140 102 -106 76 -98 C60 -92 52 -84 48 -68Z" fill="#ffe08a"/><path d="M32 -94 L46 -84 M42 -110 L56 -94 M60 -120 L72 -100 M78 -130 L92 -116" stroke="#e0a83a" stroke-width="5" fill="none" stroke-linecap="round"/>',
        'SIDE',
      ),
  },
  iciclecrown: {
    slot: 'hat',
    name: 'A crown of icicles',
    perk: 'Please do not wear it near the oven',
    where: 'In Merpal, dance with the Countess, and win.',
    feat: ['merrime', 1],
    box: '-78 -186 156 132',
    art: () =>
      `<path d="M-60 -70 L-66 -112 L-46 -96 L-38 -148 L-20 -104 L0 -178 L20 -104 L38 -148 L46 -96 L66 -112 L60 -70 C30 -86 -30 -86 -60 -70Z" fill="#cfeeff"/><path d="M-36 -128 L-28 -98 M4 -156 L10 -104 M42 -128 L38 -100" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="0" cy="-88" r="8" fill="#7f9fe0"/><circle cx="-34" cy="-84" r="6" fill="#ff9fd0"/><circle cx="34" cy="-84" r="6" fill="#ff9fd0"/>`,
  },
  forgegoggles: {
    slot: 'hat',
    name: 'Goggles from the forge',
    perk: 'For looking at very small wheels',
    where: 'In Merpal, stop all of the clockwork.',
    feat: ['mertock', 1],
    box: '-74 -128 148 74',
    art: () =>
      `<path d="M-64 -78 C-30 -108 30 -108 64 -78 L62 -64 C30 -90 -30 -90 -62 -64Z" fill="#8a5a34"/><circle cx="-24" cy="-94" r="24" fill="#d9a83f"/><circle cx="24" cy="-94" r="24" fill="#d9a83f"/><circle cx="-24" cy="-94" r="15" fill="#8fe0ff"/><circle cx="24" cy="-94" r="15" fill="#8fe0ff"/><path d="M-32 -92 L-24 -104 M16 -92 L24 -104" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M-3 -94 H3" stroke="#d9a83f" stroke-width="7"/>`,
  },
  grandmoustache: {
    slot: 'face',
    name: 'A magnificent moustache',
    perk: 'Ladies! Gentlemen! Fish of all sizes!',
    where: 'In Merpal, give the biggest show of all an ending.',
    feat: ['mergaribaldi', 1],
    box: '-62 -44 124 50',
    art: () =>
      '<path d="M0 -15 C-10 -26 -30 -22 -36 -14 C-42 -8 -50 -12 -50 -26 C-62 -10 -50 6 -32 4 C-18 3 -8 -2 0 -7 C8 -2 18 3 32 4 C50 6 62 -10 50 -26 C50 -12 42 -8 36 -14 C30 -22 10 -26 0 -15Z" fill="#2a1838"/>',
  },
  windingkey: {
    slot: 'back',
    name: 'A winding key',
    perk: 'It turns when nobody is looking',
    where: 'In Merpal, let the big clock strike twelve.',
    feat: ['merking', 1],
    box: '-138 -116 130 116',
    art: () =>
      '<path d="M-14 -50 H-66" stroke="#e8b42c" stroke-width="13" stroke-linecap="round"/><ellipse cx="-90" cy="-76" rx="30" ry="25" fill="#ffd23f"/><ellipse cx="-90" cy="-24" rx="30" ry="25" fill="#ffd23f"/><ellipse cx="-90" cy="-76" rx="12" ry="10" fill="#b8822c"/><ellipse cx="-90" cy="-24" rx="12" ry="10" fill="#b8822c"/>',
  },
  raincloud: {
    slot: 'back',
    name: 'A small rain cloud',
    perk: 'It follows her everywhere. Everywhere',
    where: 'In Merpal, make friends with four of the rare ones.',
    feat: ['merrare', 4],
    box: '-150 -170 160 172',
    art: () =>
      `<g transform="translate(-86 -112)"><path d="M-28 30 l-6 18 M-4 34 l-6 20 M20 30 l-6 18" stroke="#5fbdf0" stroke-width="7" stroke-linecap="round"/><path d="M-46 26 C-68 22 -64 -10 -40 -8 C-40 -38 2 -44 12 -18 C36 -28 58 6 32 24 C16 32 -32 32 -46 26Z" fill="#eef4fb"/><path d="M-40 22 C-20 28 20 28 32 20" stroke="#b8cde4" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="-14" cy="2" r="4.500" fill="#2a1838"/><circle cx="8" cy="2" r="4.500" fill="#2a1838"/><path d="M-8 10 q5 5 10 0" stroke="#2a1838" stroke-width="3.500" fill="none" stroke-linecap="round"/></g>`,
  },
  eelstail: {
    slot: 'waist',
    name: 'A lightning tail',
    perk: 'Please do not touch the light switch',
    where: 'In Merpal, help ten friends to become something else.',
    feat: ['merevo', 10],
    box: '-150 -130 160 150',
    art: () =>
      `<path d="M0 -6 C-40 10 -84 -4 -78 -46 C-74 -72 -104 -72 -108 -92" fill="none" stroke="#2a1838" stroke-width="28" stroke-linecap="round"/><path d="M0 -6 C-40 10 -84 -4 -78 -46 C-74 -72 -104 -72 -108 -92" fill="none" stroke="#ffc21f" stroke-width="18" stroke-linecap="round"/><path d="M-104 -126 L-134 -84 H-114 L-124 -56 L-88 -98 H-108Z" fill="#4fc3f7" stroke="#2a1838" stroke-width="5" stroke-linejoin="round"/>`,
  },
  sparkmitts: {
    slot: 'hands',
    name: 'Sparkling gloves',
    perk: 'Every handshake is a surprise',
    where: 'In Merpal, find all nine combinations of moves.',
    feat: ['mercombos', 9],
    glove: () =>
      `<path d="M-8 -6 H8 V6 H-8Z" fill="#4fc3f7"/><path d="M-8 4 C-16 12 -15 30 0 32 C15 30 16 12 8 4Z" fill="#ffe45e"/><path d="M3 8 L-6 20 H0 L-3 30 L8 17 H2Z" fill="#ff9330"/>`,
  },
};
for (const t of Object.values(THINGS)) if (t.world) t.where = `Hidden in ${t.world}. Nobody can get there yet.`;
// Which ones has she found? The action game keeps the list.
export const found = () => {
  try {
    const p = JSON.parse(localStorage.getItem('mermaid-action/v1')) || {};
    return (p.own || p.hats || []).filter((k) => Object.hasOwn(THINGS, k));
  } catch {
    return [];
  }
};
const one = (k) => (typeof k === 'string' && Object.hasOwn(THINGS, k) ? THINGS[k] : null);
// Does it stick up so far that her picture has to be taller?
export const tall = (k) => +(one(k)?.box || '').split(' ')[1] <= -140;
export const drawThing = (k, L) => (one(k)?.art ? THINGS[k].art(L) : '');
// One glove. side: -1 for her left hand on the page, 1 for the other one.
export const drawGlove = (k, L, side) => (one(k)?.glove ? `<g transform="scale(${side} 1)">${THINGS[k].glove(L)}</g>` : '');
export const inFront = (k) => !!one(k)?.front,
  sleeve = (k) => one(k)?.sleeve || null,
  slotOf = (k) => one(k)?.slot;
export const thingSVG = (k, L) =>
  THINGS[k].icon ||
  (THINGS[k].glove
    ? `<svg viewBox="-46 -14 92 64" aria-hidden="true"><g transform="translate(-22 0) rotate(10)">${drawGlove(k, L, -1)}</g><g transform="translate(22 0) rotate(-10)">${drawGlove(k, L, 1)}</g></svg>`
    : `<svg viewBox="${THINGS[k].box}" aria-hidden="true">${drawThing(k, L)}</svg>`);
// How far she has got with one that is earned.
export const progress = (k) => {
  const f = THINGS[k]?.feat;
  if (!f || f[1] < 2) return '';
  try {
    const p = JSON.parse(localStorage.getItem('mermaid-action/v1')) || {};
    return ` ${Math.min(f[1], p.feats?.[f[0]] || 0)} so far.`;
  } catch {
    return '';
  }
};
