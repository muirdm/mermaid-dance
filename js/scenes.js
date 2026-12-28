// Cut-paper toy-theatre backdrops. Each scene is a stack of paper layers that slide
// at different speeds when the mermaid swims.
const W = 3200,
  H = 600;

function rng(seed) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const f = (n) => n.toFixed(0);

function hills(r, base, amp, step = 220) {
  let d = `M-20 ${H + 20} L-20 ${f(base)}`,
    x = -20,
    y = base;
  while (x < W + 40) {
    const nx = x + step * (0.6 + r() * 0.8),
      ny = base + (r() - 0.5) * 2 * amp;
    d += ` C${f(x + (nx - x) * 0.45)} ${f(y)} ${f(x + (nx - x) * 0.55)} ${f(ny)} ${f(nx)} ${f(ny)}`;
    x = nx;
    y = ny;
  }
  return d + ` L${f(x)} ${H + 20}Z`;
}
const paper = (d, c) => `<path d="${d}" transform="translate(0 -7)" fill="#0b1033" opacity=".13"/><path d="${d}" fill="${c}"/>`;

const kelp = (x, base, h, c, r) => {
  let d = '',
    leaves = '';
  const n = Math.round(h / 42);
  let px = x,
    py = base;
  for (let i = 1; i <= n; i++) {
    const nx = x + Math.sin(i * 0.8 + x) * 16,
      ny = base - i * 42,
      s = i % 2 ? 1 : -1;
    d += `${i === 1 ? `M${f(px)} ${f(py)}` : ''} L${f(nx)} ${f(ny)}`;
    leaves += `<path d="M${f(nx)} ${f(ny + 16)} q${s * 26} -34 ${s * 50} -26 q${s * -12} 30 ${s * -50} 26Z"/>`;
    px = nx;
    py = ny;
  }
  return `<g fill="${c}"><path d="${d}" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>${leaves}</g>`;
};
const coral = (x, y, s, c, r) => {
  let d = '';
  const br = (x0, y0, a, l, k) => {
    if (k < 0 || l < 9) return;
    const x1 = x0 + Math.cos(a) * l,
      y1 = y0 + Math.sin(a) * l;
    d += `M${f(x0)} ${f(y0)}L${f(x1)} ${f(y1)}`;
    br(x1, y1, a - 0.42 - r() * 0.2, l * 0.74, k - 1);
    br(x1, y1, a + 0.4 + r() * 0.2, l * 0.74, k - 1);
  };
  br(x, y, -Math.PI / 2, 46 * s, 3);
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f(15 * s)}" stroke-linecap="round" stroke-linejoin="round"/>`;
};
const fan = (x, y, s, c, c2) =>
  `<path d="M${x} ${y} C${x - 90 * s} ${y - 30 * s} ${x - 80 * s} ${y - 130 * s} ${x} ${y - 130 * s} C${x + 80 * s} ${y - 130 * s} ${x + 90 * s} ${y - 30 * s} ${x} ${y}Z" fill="${c}"/><path d="M${x} ${y - 8} L${x} ${y - 112 * s} M${x} ${y - 8} L${x - 34 * s} ${y - 104 * s} M${x} ${y - 8} L${x + 34 * s} ${y - 104 * s} M${x} ${y - 8} L${x - 58 * s} ${y - 72 * s} M${x} ${y - 8} L${x + 58 * s} ${y - 72 * s}" stroke="${c2}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
const crystal = (x, y, s, c, c2) =>
  `<path d="M${x} ${y - 190 * s} L${x + 34 * s} ${y - 140 * s} L${x + 24 * s} ${y} L${x - 24 * s} ${y} L${x - 34 * s} ${y - 140 * s}Z" fill="${c}"/><path d="M${x} ${y - 190 * s} L${x} ${y} L${x - 24 * s} ${y} L${x - 34 * s} ${y - 140 * s}Z" fill="${c2}"/>`;
const spikes = (r, c, len, up) => {
  let d = up ? `M-20 -20 L-20 30` : `M-20 ${H + 20} L-20 ${H - 30}`,
    x = -20;
  while (x < W + 40) {
    const w = 50 + r() * 90,
      l = len * (0.35 + r() * 0.9);
    d += up
      ? ` L${f(x + w / 2)} ${f(30 + l)} L${f(x + w)} ${f(26 + r() * 16)}`
      : ` L${f(x + w / 2)} ${f(H - 30 - l)} L${f(x + w)} ${f(H - 26 - r() * 16)}`;
    x += w;
  }
  return d + (up ? ` L${f(x)} -20Z` : ` L${f(x)} ${H + 20}Z`);
};
const jar = (x, y, len, c) =>
  `<path d="M${x} 0 V${y}" stroke="#d9b6ff" stroke-width="3" opacity=".6"/><rect x="${x - 13}" y="${y}" width="26" height="9" rx="3" fill="#e9b949"/><path d="M${x - 20} ${y + 9} H${x + 20} C${x + 27} ${y + 28} ${x + 26} ${y + 46} ${x + 18} ${y + 58} H${x - 18} C${x - 26} ${y + 46} ${x - 27} ${y + 28} ${x - 20} ${y + 9}Z" fill="${c}"/><path d="M${x - 12} ${y + 18} q-5 14 0 26" stroke="#fff" stroke-width="4" fill="none" opacity=".6" stroke-linecap="round"/>`;
const bunting = (y, cols) => {
  let s = '',
    x = -40,
    i = 0;
  while (x < W) {
    s += `<path d="M${x} ${y} Q${x + 130} ${y + 66} ${x + 260} ${y}" stroke="#fff" stroke-width="4" fill="none"/>`;
    for (let k = 0; k < 5; k++) {
      const t = 0.12 + k * 0.19,
        px = x + 260 * t,
        py = y + 2 * (1 - t) * t * 66;
      s += `<path d="M${f(px - 16)} ${f(py)} h34 l-17 34z" fill="${cols[i++ % cols.length]}"/>`;
    }
    x += 260;
  }
  return s;
};
const column = (x, c, c2) =>
  `<rect x="${x - 34}" y="90" width="68" height="520" fill="${c}"/><rect x="${x - 34}" y="90" width="20" height="520" fill="${c2}"/><path d="M${x - 58} 92 C${x - 58} 50 ${x - 10} 50 ${x} 78 C${x + 10} 50 ${x + 58} 50 ${x + 58} 92Z" fill="${c}"/><rect x="${x - 52}" y="88" width="104" height="18" rx="6" fill="${c2}"/><rect x="${x - 50}" y="520" width="100" height="26" rx="6" fill="${c2}"/>`;
const spire = (x, y, h, w, c, c2) =>
  `<path d="M${x - w} ${H} L${x - w * 0.8} ${y - h} Q${x} ${y - h - 110} ${x + w * 0.8} ${y - h} L${x + w} ${H}Z" fill="${c}"/><path d="M${x} ${y - h - 90} V${y - h - 50}" stroke="${c2}" stroke-width="6"/><circle cx="${x}" cy="${y - h - 92}" r="10" fill="${c2}"/><path d="M${x - 14} ${y - h + 60} a14 18 0 0 1 28 0 v22 h-28z" fill="${c2}"/>`;
const lampost = (x, y, c) =>
  `<path d="M${x} 0 V${y}" stroke="#fff" stroke-width="3" opacity=".5"/><circle cx="${x}" cy="${y + 22}" r="46" fill="${c}" opacity=".2"/><path d="M${x - 16} ${y} h32 q18 24 0 46 h-32 q-18 -22 0 -46z" fill="${c}"/>`;

const every = (r, gap, fn, jitter = 0.6) => {
  let s = '';
  for (let x = gap * 0.3; x < W; x += gap * (1 - jitter / 2 + r() * jitter)) s += fn(x);
  return s;
};
const pick = (r, a) => a[Math.floor(r() * a.length)];

// name: { water:[top,bottom], ray, layers: [speed, draw(r)] }
export const SCENES = {
  lagoon: {
    water: ['#ffd9a8', '#5fc9c0'],
    ray: '#fff4d6',
    layers: [
      [0.15, (r) => paper(hills(r, 330, 60, 380), '#7ed0bf')],
      [0.4, (r) => every(r, 330, (x) => fan(x, 500, 0.9 + r() * 0.5, '#ff9d7a', '#ffc2a3')) + paper(hills(r, 450, 34, 300), '#3fb0a6')],
      [
        0.9,
        (r) =>
          every(r, 260, (x) => coral(x, 540, 0.9 + r() * 0.4, pick(r, ['#ff6f59', '#ffb52e', '#e8548f']), r)) +
          paper(hills(r, 530, 16, 260), '#f6cf8f'),
      ],
    ],
  },
  reef: {
    water: ['#8fe3e0', '#1f9fb5'],
    ray: '#eafffb',
    layers: [
      [0.15, (r) => every(r, 300, (x) => coral(x, 440, 1.9, '#5cc4cf', r)) + paper(hills(r, 400, 50, 340), '#4db7c6')],
      [
        0.4,
        (r) =>
          every(r, 240, (x) => (r() > 0.5 ? fan(x, 510, 1 + r() * 0.5, '#8f5bd0', '#b78cf0') : coral(x, 510, 1.5, '#ff8a5c', r))) +
          paper(hills(r, 470, 30, 300), '#2b87a0'),
      ],
      [
        0.9,
        (r) =>
          every(r, 210, (x) => coral(x, 550, 1 + r() * 0.4, pick(r, ['#ff5f8a', '#ffc23d', '#ff7a5c']), r)) +
          paper(hills(r, 535, 14, 240), '#ffe0a3'),
      ],
    ],
  },
  grotto: {
    water: ['#4a2a75', '#8a4f9e'],
    ray: '#d9b6ff',
    layers: [
      [0.15, (r) => paper(spikes(r, 0, 190, true), '#5d3789') + paper(hills(r, 430, 40, 300), '#6d3f96')],
      [0.3, (r) => every(r, 120, (x) => jar(x, 40 + r() * 150, 0, pick(r, ['#ff8fab', '#7fe0c3', '#ffd45e', '#8fd3ff', '#9be04e'])))],
      [0.9, (r) => every(r, 340, (x) => crystal(x, 560, 0.7 + r() * 0.4, '#f0a8d0', '#ffd0e6')) + paper(hills(r, 530, 16, 260), '#3b1f55')],
    ],
  },
  kelp: {
    water: ['#e4ecA0', '#4f9a63'],
    ray: '#fbffd6',
    layers: [
      [0.15, (r) => every(r, 90, (x) => kelp(x, 620, 420 + r() * 200, '#8fc27a', r)) + paper(hills(r, 480, 30, 340), '#74b06a')],
      [0.4, (r) => every(r, 170, (x) => kelp(x, 620, 360 + r() * 260, '#3f8a57', r)) + paper(hills(r, 505, 24, 300), '#3f8a57')],
      [
        0.9,
        (r) =>
          every(r, 420, (x) => kelp(x, 620, 300 + r() * 180, '#1f5f48', r) + fan(x + 90, 560, 0.5, '#ffb52e', '#ffd98a')) +
          paper(hills(r, 540, 14, 240), '#c9a65a'),
      ],
    ],
  },
  shoals: {
    water: ['#1c2a63', '#3a63a8'],
    ray: '#cfe0ff',
    extra: '<circle cx="1000" cy="90" r="64" fill="#fff3c9"/><circle cx="1000" cy="90" r="100" fill="#fff3c9" opacity=".18"/>',
    layers: [
      [0.15, (r) => paper(hills(r, 390, 60, 360), '#2f4f95')],
      [
        0.4,
        (r) =>
          every(r, 210, (x) => lampost(x, 60 + r() * 90, pick(r, ['#ffd45e', '#ff9d7a', '#7fe0c3']))) +
          every(r, 420, (x) => coral(x, 510, 1.4, '#6f7ed6', r)) +
          paper(hills(r, 480, 26, 300), '#263f80'),
      ],
      [0.9, (r) => every(r, 300, (x) => fan(x, 550, 0.6 + r() * 0.3, '#d957ac', '#f3a5d8')) + paper(hills(r, 535, 14, 260), '#e3d3a8')],
    ],
  },
  party: {
    water: ['#7b1f6a', '#d9437f'],
    ray: '#ffd0f0',
    layers: [
      [0.15, (r) => every(r, 260, (x) => coral(x, 470, 2, '#a83080', r)) + paper(hills(r, 420, 40, 340), '#9c2b78')],
      [0.35, () => bunting(70, ['#ffd45e', '#7fe0c3', '#8fd3ff', '#ff9d7a'])],
      [
        0.9,
        (r) =>
          every(r, 260, (x) => coral(x, 550, 1 + r() * 0.3, pick(r, ['#ffd45e', '#7fe0c3', '#8fd3ff']), r)) +
          paper(hills(r, 530, 14, 260), '#4d1550'),
      ],
    ],
  },
  // Inside the submarine: riveted walls, portholes, and far too many pipes.
  sub: {
    water: ['#7fb7b0', '#3f7f80'],
    ray: '#e6fff8',
    layers: [
      [
        0.15,
        (r) =>
          every(
            r,
            250,
            (x) =>
              `<path d="M${f(x)} -10 V${H + 10}" stroke="#35706f" stroke-width="7"/>${[60, 160, 260, 360, 460].map((y) => `<circle cx="${f(x + 14)}" cy="${y}" r="4.5" fill="#a9d6cf"/>`).join('')}`,
            0.1,
          ) +
          every(
            r,
            520,
            (x) =>
              `<circle cx="${f(x)}" cy="215" r="84" fill="#c98a2e"/><circle cx="${f(x)}" cy="215" r="84" fill="none" stroke="#8a5a1e" stroke-width="6"/><circle cx="${f(x)}" cy="215" r="62" fill="#17305f"/><circle cx="${f(x - 18)}" cy="236" r="9" fill="#6fd0e0" opacity=".7"/><circle cx="${f(x + 20)}" cy="196" r="5" fill="#6fd0e0" opacity=".7"/><path d="M${f(x - 40)} 190 a46 46 0 0 1 26 -24" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".55"/>`,
            0.2,
          ),
      ],
      [
        0.4,
        (r) =>
          [
            ['#d98a4a', 34, 60],
            ['#c98a2e', 24, 96],
            ['#b5614a', 28, 440],
          ]
            .map(
              ([c, w, y]) =>
                `<path d="M-20 ${y} H${W}" stroke="#2a1838" stroke-width="${w + 7}" opacity=".25"/><path d="M-20 ${y} H${W}" stroke="${c}" stroke-width="${w}"/>`,
            )
            .join('') +
          every(
            r,
            330,
            (x) =>
              `<rect x="${f(x)}" y="36" width="26" height="82" rx="6" fill="#8a5a1e"/><circle cx="${f(x + 150)}" cy="440" r="34" fill="none" stroke="#e8483f" stroke-width="11"/><path d="M${f(x + 116)} 440 h68 M${f(x + 150)} 406 v68" stroke="#e8483f" stroke-width="8"/>`,
          ),
      ],
      [
        0.9,
        (r) =>
          `<path d="M-20 520 H${W} V${H + 20} H-20Z" fill="#5a3f34"/><path d="M-20 520 H${W}" stroke="#8a6a50" stroke-width="12"/>` +
          every(r, 150, (x) => `<path d="M${f(x)} 528 V${H + 10}" stroke="#46302a" stroke-width="5"/>`),
      ],
    ],
  },
  maze: {
    water: ['#c9e6ff', '#8a8fe0'],
    ray: '#ffffff',
    layers: [
      [0.15, (r) => every(r, 120, (x) => crystal(x, 600, 1.7 + r() * 0.8, '#a9b4f0', '#c2cbfa'))],
      [0.4, (r) => every(r, 230, (x) => crystal(x, 600, 1.2 + r() * 0.9, '#7f7ad9', '#a29df0')) + paper(hills(r, 500, 20, 300), '#6f69c9')],
      [0.9, (r) => every(r, 380, (x) => crystal(x, 580, 0.6 + r() * 0.4, '#ff9ec4', '#ffcade')) + paper(hills(r, 540, 14, 240), '#f0e6ff')],
    ],
  },
  deep: {
    water: ['#101642', '#253a7a'],
    ray: '#6f8be0',
    layers: [
      [
        0.15,
        (r) =>
          every(
            r,
            90,
            (x) =>
              `<circle cx="${f(x)}" cy="${f(60 + r() * 330)}" r="${f(3 + r() * 6)}" fill="#8fe3e0" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`,
          ) + paper(hills(r, 430, 70, 280), '#1d2c66'),
      ],
      [
        0.4,
        (r) => every(r, 380, (x) => spire(x, 520, 130 + r() * 90, 44, '#19245a', '#ffd45e')) + paper(hills(r, 490, 30, 260), '#162050'),
      ],
      [0.9, (r) => every(r, 300, (x) => coral(x, 555, 0.9, pick(r, ['#5a55a8', '#2d9e8f']), r)) + paper(hills(r, 540, 14, 260), '#3a3f85')],
    ],
  },
  cave: {
    water: ['#5a1f3a', '#c2513f'],
    ray: '#ffc98a',
    layers: [
      [0.15, (r) => paper(spikes(r, 0, 210, true), '#7d2c42') + paper(spikes(r, 0, 170, false), '#7d2c42')],
      [
        0.4,
        (r) => paper(spikes(r, 0, 130, true), '#4d1833') + every(r, 330, (x) => crystal(x, 560, 0.8 + r() * 0.4, '#3fd0a0', '#8df5d6')),
      ],
      [0.9, (r) => paper(hills(r, 530, 18, 240), '#2f1028')],
    ],
  },
  palace: {
    water: ['#fff0b8', '#5cc8d8'],
    ray: '#ffffff',
    layers: [
      [
        0.15,
        (r) => every(r, 230, (x) => spire(x, 420, 120 + r() * 170, 52, '#f5b8a0', '#fff1d0')) + paper(hills(r, 450, 20, 340), '#f09a86'),
      ],
      [0.4, (r) => every(r, 420, (x) => column(x, '#fff6ea', '#ffd9b0'), 0)],
      [0.9, (r) => every(r, 330, (x) => fan(x, 560, 0.55 + r() * 0.2, '#e8548f', '#ffb3cf')) + paper(hills(r, 535, 8, 300), '#2d9e9a')],
    ],
  },
};

export function renderScene(name) {
  const S = SCENES[name],
    el = document.createElement('div');
  el.className = `backdrop scene-${name}`;
  el.style.background = `linear-gradient(${S.water[0]}, ${S.water[1]})`;
  const rays = `<svg class="rays" viewBox="0 0 1600 600" preserveAspectRatio="xMidYMin slice"><g fill="${S.ray}"><path d="M260 -10 L430 -10 L250 620 L-60 620Z" opacity=".22"/><path d="M620 -10 L700 -10 L640 620 L430 620Z" opacity=".16"/><path d="M1010 -10 L1200 -10 L1330 620 L980 620Z" opacity=".2"/></g>${S.extra || ''}</svg>`;
  el.innerHTML =
    rays +
    S.layers
      .map(([sp, draw], i) => {
        const r = rng(name.length * 977 + i * 131 + 7);
        return `<svg class="layer" data-speed="${sp}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMinYMax slice">${draw(r)}</svg>`;
      })
      .join('');
  return el;
}
