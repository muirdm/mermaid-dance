// The part of the settings that is about keeping progress: the silly words, bringing it back, and the file.
import { h, btn, panel, first } from './ui.js';
import * as B from './backup.js';
const when = (t) => {
    const d = new Date(t),
      s = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    return d.toDateString() === new Date().toDateString()
      ? `today at ${s}`
      : `${d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })} at ${s}`;
  },
  many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const sum = (d) => {
  const a = B.about(d);
  return `${a.name ? `${a.name}: ` : ''}${many(a.things, 'accessory').replace('accessorys', 'accessories')}, ${many(a.trips, 'adventure level')} and ${many(a.puzzles, 'puzzle')} done`;
};
const download = (text, type, name) => {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
};
// show(node, {esc}), toast, back: to the settings. pals: the party.
export const safe = (o) => parts(o).box;
function parts({ show, toast, back, pals }) {
  const p = (t) => h('p', {}, t),
    row = (...k) => h('div', { class: 'row keep', style: 'margin:8px 0 6px' }, ...k),
    box = h('div'),
    s = B.state();
  const words = (s1) => {
    const copy = btn(
      'Copy',
      async () => {
        try {
          await navigator.clipboard.writeText(s1.words);
          copy.textContent = 'Copied';
        } catch {
          toast('Copying is not possible in this browser.');
        }
      },
      'go soft',
    );
    show(
      panel(
        'small',
        h('h1', {}, 'Your backup words'),
        h('p', { class: 'words5' }, s1.words),
        p('You need these five words to restore a backup. Lost words cannot be recovered. Do not share them outside the family.'),
        h('iframe', { class: 'keepform', src: '/keep/', title: 'Save as a password' }),
        h('div', { class: 'row mid' }, copy, first(btn('Done', back))),
      ),
      { esc: back },
    );
  };
  // Bringing it back.
  const offer = (f, k) =>
    show(
      panel(
        'small',
        h('h1', {}, 'Restore this backup?'),
        h('p', {}, h('b', {}, `Backup, ${when(f.at)}: `), sum(f.data)),
        h('p', {}, h('b', {}, 'This device now: '), sum(B.all())),
        p('This replaces the progress on this device.'),
        h(
          'div',
          { class: 'row mid' },
          first(
            btn('Restore', async () => {
              try {
                B.putBack(f.data);
                if (k) await B.turnOn(k);
                location.reload();
              } catch {
                toast('Restoring failed. Nothing was changed.');
                back();
              }
            }),
          ),
          btn('Cancel', back, 'go soft'),
        ),
      ),
      { esc: back },
    );
  function ask(start = '', wrong = '') {
    const inp = h('input', {
      type: 'text',
      class: 'namebox',
      value: start,
      placeholder: 'sleepy otter juggles crunchy pancakes',
      'aria-label': 'The five words',
      autocomplete: 'current-password',
      autocapitalize: 'off',
      spellcheck: 'false',
    });
    const go = async () => {
      const t = B.tidy(inp.value),
        bad = B.check(t);
      if (bad)
        return ask(
          inp.value,
          bad === 'none' || bad === 'count' ? 'Enter all five words.' : `"${bad}" is not a backup word. Check the spelling.`,
        );
      show(
        panel(
          'small',
          h('h1', {}, 'Looking for the backup'),
          h('div', { class: 'dots1' }, h('i'), h('i'), h('i')),
          h('div', { class: 'row mid' }, btn('Stop', back, 'linkish')),
        ),
        { esc: back },
      );
      const k = await B.keys(t);
      let f = await B.find(k, B.kept(k.id));
      if (pals.size > 1) {
        pals.want(k.id);
        for (let i = 0; i < 16; i++) {
          await new Promise((r) => setTimeout(r, 500));
          const g = await B.find(k, B.kept(k.id));
          if (g && (!f || g.at > f.at)) f = g;
          if (f && i > 4) break;
        }
      }
      if (f) return offer(f, t);
      show(
        panel(
          'small',
          h('h1', {}, 'No backup found'),
          p(
            pals.size > 1
              ? 'Nobody in this party has a backup for these words.'
              : 'Backups are stored on friends’ devices. Play together with one of those friends, then restore.',
          ),
          h(
            'div',
            { class: 'row mid' },
            pals.size > 1 ? null : first(btn('Play together', () => pals.menu(back))),
            btn('Change the words', () => ask(t), 'go soft'),
            btn('Back', back, 'linkish'),
          ),
        ),
        { esc: back },
      );
    };
    // The device only offers a saved password for a field with dots. As soon as the words are in, they can be read again.
    const saved = btn(
      'Use saved password',
      () => {
        inp.type = 'password';
        inp.value = '';
        inp.focus();
      },
      'linkish',
    );
    inp.oninput = () => {
      if (inp.type === 'password' && !B.check(B.tidy(inp.value))) inp.type = 'text';
    };
    inp.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') go();
    };
    show(
      panel(
        'small',
        h('h1', {}, 'Enter the backup words'),
        h('form', { onsubmit: (e) => e.preventDefault() }, inp),
        wrong ? h('p', { class: 'wrong1' }, wrong) : null,
        h('div', { class: 'row mid', style: 'margin-top:16px' }, btn('Restore', go), btn('Back', back, 'go soft')),
        h('div', { class: 'row mid', style: 'margin-top:8px' }, saved),
      ),
      { esc: back },
    );
    inp.focus();
  }
  const pickFile = h('input', {
    type: 'file',
    // no accept: an iPhone would gray out files of a kind that it does not know
    hidden: true,
    onchange: async () => {
      const f = pickFile.files[0];
      pickFile.value = '';
      if (!f) return;
      try {
        {
          const x = B.unfile(new Uint8Array(await f.arrayBuffer()));
          offer(x, x.words);
        }
      } catch {
        toast('This is not a Mermaid Dance file, or it is damaged.');
      }
    },
  });
  const saveFile = () => download(B.file(), 'application/octet-stream', `mermaid-dance-${new Date().toLocaleDateString('en-CA')}.mermaid`);
  box.append(
    ...[
      h('h2', {}, 'Backup'),
      p(
        s
          ? s.sent
            ? `Last backup: ${s.who.join(', ')}, ${when(s.sent)}.`
            : 'On. The first backup is made the next time you play with a friend.'
          : 'Progress is stored only in this browser. Backup puts an encrypted copy on friends’ devices when you play together.',
      ),
      s
        ? row(
            btn('Show words', () => words(s), 'pill'),
            btn('Restore', () => ask(), 'pill'),
            btn(
              'Turn off',
              () => {
                B.turnOff();
                back();
              },
              'pill',
            ),
          )
        : row(
            btn('Turn on backup', async () => words(await B.turnOn()), 'pill'),
            btn('Restore', () => ask(), 'pill'),
          ),
      p(`Save file stores all progress${s ? ' and the backup words' : ''}. Load it on another device to move there.`),
      row(
        btn('Save file', saveFile, 'pill'),
        btn('Load file', () => pickFile.click(), 'pill'),
        pickFile,
      ),
    ].filter(Boolean),
  );
  return { box, words, saveFile };
}

// At home, once there is something to lose: a card that asks to make a backup. Not again for a week, and three times at most.
const ASKED = 'mermaid-asked/v1',
  DAY = 864e5;
const asked = () => {
  try {
    return JSON.parse(localStorage.getItem(ASKED)) || { n: 0, at: 0 };
  } catch {
    return { n: 0, at: 0 };
  }
};
const later = (days, n = asked().n) => {
  try {
    localStorage.setItem(ASKED, JSON.stringify({ n, at: Date.now() + days * DAY }));
  } catch {
    /* then it asks again */
  }
};
export function due() {
  const { n, at } = asked();
  if (B.state() || n >= 3 || Date.now() < at) return false;
  const d = B.all(),
    q = B.about(d);
  return q.trips > 0 || q.puzzles > 2 || q.days > 1 || Object.values(d).join('').length > 6000;
}
export function remind({ show, toast, back, pals, little, friends }) {
  later(7, asked().n + 1);
  const { words, saveFile } = parts({ show, toast, back, pals }),
    on = (cls) => btn('Turn on backup', async () => words(await B.turnOn()), cls),
    file = (cls) =>
      btn(
        'Save file',
        () => {
          saveFile();
          later(30);
          back();
        },
        cls,
      );
  show(
    panel(
      'small',
      h('h1', {}, little ? 'For parents: back up progress' : 'Back up your progress'),
      h('p', {}, 'Progress is stored only in this browser. Clearing the browser data deletes it.'),
      h('p', {}, h('b', {}, 'Turn on backup: '), 'friends’ devices store an encrypted copy when you play together.'),
      h('p', {}, h('b', {}, 'Save file: '), 'a copy of today’s progress, for you to keep.'),
      h('div', { class: 'row mid' }, ...(friends ? [first(on('go')), file('go soft')] : [first(file('go')), on('go soft')])),
      h('div', { class: 'row mid', style: 'margin-top:10px' }, btn('Not now', back, 'linkish')),
    ),
    { esc: back },
  );
}
