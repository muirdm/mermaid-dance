// Not for players: tap the word "Settings" on the home screen five times, or go to mermaid.dance/#debug.
import { h, btn, panel, first } from './ui.js';
import * as V from './voices.js';
import * as audio from './audio.js';
import { save, persist } from './store.js';
import { hush, tell } from './young.js';
const inDevice = () => (globalThis.speechSynthesis?.getVoices?.() || []).filter((v) => /^en/i.test(v.lang));
const LINES = [
  'Three little pigs got on the bus. Two got off. How many are on the bus now?',
  'Five!',
  'Uh oh. Somebody ate my underpants!',
  'I am Biscuit. I found this cave, so technically I am the boss of it.',
];
export function debug({ show, back }) {
  const box = h('textarea', { rows: '3', 'aria-label': 'What to say', style: 'width:100%;font-size:18px' }),
    note = h('p', { style: 'min-height:3.2em;white-space:pre-line' }),
    G = {
      'Supertonic (A is the usual one)': [...'abcdefghij'],
      'Kokoro, British (slow)': ['k3', 'isabella', 'lily', 'alice', 'george', 'fable'],
      'Kokoro, American (slow)': ['k1', 'k2'],
      'What the device has': ['device'],
    },
    pills = [];
  box.value = LINES[0];
  let shown = true;
  const r = (x) => (x / 1000).toFixed(1),
    draw = (extra = '') => {
      if (!shown) return;
      pills.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.id === V.chosen())));
      const s = V.state;
      note.textContent = [
        !V.on()
          ? 'The device speaks for itself.'
          : s.failed
            ? `It did not work: ${s.failed}`
            : s.ready
              ? `Ready. It took ${r(s.took)} seconds to load.`
              : `Loading: ${Math.round(s.part * 100)}%`,
        extra,
      ]
        .filter(Boolean)
        .join('\n');
    };
  const pick = async (id) => {
    hush();
    V.choose(id);
    draw();
    try {
      await V.load(() => draw());
    } catch {
      /* it says so */
    }
    draw();
  };
  for (const l of Object.values(G))
    for (const id of l)
      pills.push(
        h(
          'button',
          {
            type: 'button',
            class: 'pill',
            'data-id': id,
            onclick: () => {
              audio.wake();
              pick(id);
            },
          },
          V.VOICES[id].name,
        ),
      );
  const say = async (fresh) => {
    audio.wake();
    hush();
    if (!V.on()) return tell(box.value);
    const t = performance.now(),
      was = V.state.last;
    V.state.last = null;
    draw('Thinking…');
    const watch = setInterval(() => {
      const l = V.state.last;
      if (audio.busy.voice) {
        clearInterval(watch);
        draw(
          l
            ? `Started after ${r(performance.now() - t)} seconds. A sentence of ${l.sec.toFixed(1)} seconds took ${r(l.ms)} seconds to make.`
            : `Started after ${r(performance.now() - t)} seconds. It had been said before.`,
        );
      }
    }, 30);
    const ok = await V.say(box.value, { fresh });
    clearInterval(watch);
    if (ok === null) {
      V.state.last = was;
      draw('It is not ready yet.');
    }
  };
  const read = h(
    'button',
    {
      type: 'button',
      class: 'pill',
      onclick: () => {
        save.settings.speak = !save.settings.speak;
        persist();
        read.setAttribute('aria-pressed', String(!!save.settings.speak));
      },
    },
    'Read the story aloud',
  );
  read.setAttribute('aria-pressed', String(!!save.settings.speak));
  const leave = () => {
    shown = false;
    hush();
    back();
  };
  show(
    panel(
      '',
      h('h1', {}, 'Voices'),
      h(
        'p',
        {},
        'The one you pick here reads aloud everywhere on this device, until you pick another. The first time, it comes down (about 130 to 160 MB).',
      ),
      ...Object.entries(G).flatMap(([t, l]) => [
        h('h2', {}, t),
        h('div', { class: 'row' }, ...l.map((id) => pills.find((b) => b.dataset.id === id))),
      ]),
      h(
        'p',
        {},
        h('b', {}, 'What this device offers to websites: '),
        inDevice()
          .map((v) => `${v.name} (${v.lang})`)
          .join(', ') || 'no English voice at all',
      ),
      h('h2', {}, 'Try it'),
      note,
      box,
      h(
        'div',
        { class: 'row', style: 'margin:8px 0' },
        first(btn('Say it', () => say(true))),
        btn('Say it again', () => say(false), 'go soft'),
        btn(
          'Another line',
          () => {
            box.value = LINES[(LINES.indexOf(box.value) + 1) % LINES.length];
          },
          'linkish',
        ),
      ),
      h(
        'div',
        { class: 'row' },
        read,
        h(
          'button',
          {
            type: 'button',
            class: 'pill',
            onclick: async () => {
              await V.forget();
              V.choose('device');
              draw('All voice files are gone from this device.');
            },
          },
          'Throw the files away',
        ),
      ),
      h('div', { class: 'row', style: 'margin-top:16px' }, btn('Done', leave)),
    ),
    { esc: leave },
  );
  draw();
  if (V.on()) pick(V.chosen());
}
