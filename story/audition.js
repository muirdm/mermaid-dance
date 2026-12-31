// The audition. It feels like trying out for a show. It is really how the game finds out what she can hear, understand and read already.
import { h, btn } from '../js/ui.js';
import * as audio from '../js/audio.js';
import { noise, speak } from './sound.js';
import { puppet } from './puppets.js';
import { picOf } from './plays.js';
import { answers } from './write.js';
const mix = (l) => {
  const a = l.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// Somebody, something, and what goes where, as one little picture.
const scene = ([who, thing, how]) =>
  h('span', { class: `st-mini st-m-${how}` }, h('i', { class: 'st-mw' }, puppet(who)), h('i', { class: 'st-mt' }, puppet(thing)));
export async function audition({ T, desk, lang, live, text, ear }) {
  const A = lang.audition,
    total = A.ears.length + A.words.length + A.eyes.length + (A.type ? 1 : 0);
  let n = 0;
  const dots = () =>
    h(
      'div',
      { class: 'st-dots' },
      Array.from({ length: total }, (_, i) => h('i', { class: i < n ? 'on' : i === n ? 'now' : '' })),
    );
  T.clear('party');
  T.open(true);
  const crane = T.put('crane', { x: 190, h: 250, stick: true }),
    turtle = T.put('turtle', { x: 830, h: 190, stick: true, flip: -1 });
  // Ask one thing. Comes back with whether she got it. The right picture is always the first one in the list.
  const ask = (top, pics, clip) =>
    live(
      new Promise((res) => {
        const mixed = mix(pics.map((p, i) => [p, i === 0])),
          say = () => clip && speak(clip);
        let over = false;
        const tiles = mixed.map(([p, ok], i) => {
          const b = h(
            'button',
            {
              class: 'st-pic',
              type: 'button',
              'data-ok': ok ? '1' : null,
              'aria-label': `Picture ${i + 1}`,
              onclick: () => pick(b, p, ok),
            },
            Array.isArray(p) ? scene(p) : puppet(picOf(p)),
          );
          return b;
        });
        const pick = async (b, p, ok) => {
          if (over) return;
          over = true;
          tiles.forEach((x) => (x.disabled = true));
          b.classList.add(ok ? 'st-yes' : 'st-no');
          const name = Array.isArray(p) ? p[0] : picOf(p),
            a = T.put(name, { x: 510, y: ok ? 420 : 0, h: 170 });
          if (ok) {
            audio.done();
            await a.to({ y: 0 }, 330, 'cubic-bezier(.5,0,.9,.6)');
            await Promise.all([a.hop(2, 60, 230), crane.hop(1, 26), turtle.hop(1, 20)]);
          } else {
            noise('toot');
            tiles[mixed.findIndex((x) => x[1])].classList.add('st-yes');
            await a.shake(300, 6);
            await a.to({ r: 95, y: -10 }, 320, 'ease-in');
            noise('plop');
            await T.wait(500);
          }
          a.gone();
          n++;
          res(ok);
        };
        const maybe = h(
          'button',
          {
            class: 'linkish',
            type: 'button',
            onclick: () => {
              if (over) return;
              over = true;
              n++;
              res(false);
            },
          },
          'I do not know yet',
        );
        desk.replaceChildren(
          dots(),
          h('div', { class: 'st-askline' }, top(say)),
          h('div', { class: 'st-pics', style: `--n:${pics.length}` }, tiles),
          h('div', { class: 'row mid' }, maybe),
        );
        if (clip) say();
      }),
    );
  await live(
    new Promise((res) => {
      desk.replaceChildren(
        h('p', { class: 'st-big' }, 'Auntie Crane and Grandpa Turtle need a storyteller.'),
        h('p', {}, 'Show them what you know already. It is fine not to know something. The stories will fit you better.'),
        h('div', { class: 'row mid' }, Object.assign(btn('Start the audition', res), {})),
      );
      desk.querySelector('.go').dataset.first = '1';
      speak(lang.sayClip('hello'));
      turtle.shake(900, 3);
    }),
  );
  let ears = 0,
    bad = 0;
  for (const e of A.ears) {
    if (bad >= 2) {
      n++;
      continue;
    }
    (await ask((say) => ear(say), e.pics, e.clip)) ? ears++ : bad++;
  }
  let heard = 0;
  for (const e of A.words) if (await ask((say) => ear(say), e.pics, e.clip)) heard++;
  let lv = 0,
    on = true;
  for (const tier of A.eyes) {
    if (!on) {
      n++;
      continue;
    }
    let got = 0,
      miss = 0;
    const at = n;
    for (const e of tier) {
      if (miss >= 2 || got >= 2) break;
      n = at;
      (await ask(() => h('b', { class: 'st-hz st-huge', lang: lang.info.tag.hans }, text(e.w)), e.pics)) ? got++ : miss++;
    }
    n = at + 1;
    if (got >= 2) lv++;
    else on = false;
  }
  const w = lang.word(A.type || '');
  let typed = !A.type;
  if (A.type)
    await live(
      new Promise((res) => {
        const inp = h('input', {
            class: 'st-type',
            type: 'text',
            autocomplete: 'off',
            autocapitalize: 'off',
            autocorrect: 'off',
            spellcheck: 'false',
            enterkeyhint: 'done',
            'aria-label': 'Type how it sounds',
          }),
          note = h('p', { class: 'st-note' }),
          right = () => inp.value.toLowerCase().replace(/[^a-z]/g, '') === w.type || inp.value === text(w.id),
          end = () => {
            n++;
            res();
          };
        answers(inp, note, right, (t) => lang.hint(t, w));
        inp.addEventListener('input', () => {
          if (right()) {
            typed = true;
            audio.done();
            inp.classList.add('st-good');
            inp.disabled = true;
            T.put('chicken', { x: 510, h: 160 }).hop(3, 60, 220).then(end);
          }
        });
        const pic = h('span', { class: 'st-pic still' }, puppet('chicken'));
        desk.replaceChildren(
          dots(),
          h('p', { class: 'st-ask' }, `Can you type this one with ${lang.info.spell}?`),
          h(
            'div',
            { class: 'row mid' },
            pic,
            h('b', { class: 'st-hz st-huge', lang: lang.info.tag.hans }, text(w.id)),
            ear(() => speak(lang.wordClip(w.id))),
            inp,
          ),
          note,
          h('div', { class: 'row mid' }, h('button', { class: 'linkish', type: 'button', onclick: end }, 'I do not know that yet')),
        );
        if (matchMedia('(pointer: fine)').matches) inp.focus();
      }),
    );
  await live(
    new Promise((res) => {
      desk.replaceChildren(
        dots(),
        h('p', { class: 'st-big' }, 'You got the job!'),
        h('p', {}, 'Now, a story. You choose the words, and the puppets have to do whatever they say.'),
        h('div', { class: 'row mid' }, btn('To the theater', res)),
      );
      desk.querySelector('.go').dataset.first = '1';
      audio.fanfare();
      T.all(crane.hop(3, 50), turtle.hop(3, 30));
    }),
  );
  return { lv, ears, heard, typed };
}
