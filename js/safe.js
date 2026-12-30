// The part of the settings that is about keeping progress: the silly words, bringing it back, and the file.
import { h, btn, panel, first } from './ui.js';
import * as B from './backup.js';
import { save } from './store.js';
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
export function safe({ show, toast, back, pals }) {
  const p = (t) => h('p', {}, t),
    row = (...k) => h('div', { class: 'row', style: 'margin:8px 0 6px' }, ...k),
    box = h('div'),
    s = B.state();
  // A file with the words in it, to print or to put somewhere safe.
  const wordFile = (s1) =>
    download(
      `Mermaid Dance

The five backup words for ${save.name || 'my mermaid'}:

${s1.words}

To bring the progress back: go to mermaid.dance, open the settings (the gear on the home screen), and choose "I have the words".
Whoever has these words can bring the progress back, so keep them in the family. If they are lost, nobody can find them again.
`,
      'text/plain',
      'mermaid-dance-words.txt',
    );
  // The password manager of the device can keep them, too. A browser offers that when a form with a password in it is sent off.
  // This one is sent to an empty frame of this very page, and its fields have no names, so that the words themselves go nowhere.
  const keepForm = (s1) => {
    const id = `${save.name || 'Mermaid'} (Mermaid Dance)`,
      f = h(
        'form',
        { class: 'keepform', action: '/parents/', method: 'get', target: 'nowhere' },
        h('input', { type: 'text', autocomplete: 'username', value: id, readonly: '', tabindex: '-1', 'aria-hidden': 'true' }),
        h('input', { type: 'password', autocomplete: 'new-password', value: s1.words, tabindex: '-1', 'aria-hidden': 'true' }),
        h('button', { class: 'go soft', type: 'submit' }, 'Save as a password'),
        h('iframe', { name: 'nowhere', title: '', hidden: '', tabindex: '-1' }),
      );
    f.onsubmit = (e) => {
      if (!globalThis.PasswordCredential) return;
      e.preventDefault();
      navigator.credentials
        .store(new globalThis.PasswordCredential({ id, password: s1.words, name: 'Mermaid Dance' }))
        .catch(() => toast('This browser did not want to save it.'));
    };
    return f;
  };
  const words = (s1) =>
    show(
      panel(
        'small',
        h('h1', {}, 'Your five silly words'),
        h('p', { class: 'words5' }, s1.words),
        p(
          'Write them down, or save them. Whoever has them can bring the progress back, so keep them in the family. If they are lost, nobody can find them again.',
        ),
        h(
          'div',
          { class: 'row mid' },
          btn('Save to a file', () => wordFile(s1), 'go soft'),
          keepForm(s1),
        ),
        h('div', { class: 'row mid', style: 'margin-top:14px' }, first(btn('I have them', back))),
      ),
      { esc: back },
    );
  // Bringing it back.
  const offer = (f, k) =>
    show(
      panel(
        'small',
        h('h1', {}, 'Found it!'),
        h('p', {}, h('b', {}, `The copy, from ${when(f.at)}. `), sum(f.data)),
        h('p', {}, h('b', {}, 'On this device now. '), sum(B.all())),
        p('Bringing it back replaces what is on this device.'),
        h(
          'div',
          { class: 'row mid' },
          first(
            btn('Bring it back', async () => {
              try {
                B.putBack(f.data);
                if (k) await B.turnOn(k);
                location.reload();
              } catch {
                toast('Something went wrong. Nothing was changed.');
                back();
              }
            }),
          ),
          btn('Leave it', back, 'go soft'),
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
    const pickWords = h('input', {
      type: 'file',
      accept: '.txt,text/plain',
      hidden: true,
      onchange: async () => {
        const f = pickWords.files[0];
        pickWords.value = '';
        const l = f && (await f.text()).split('\n').find((q) => q.trim() && !B.check(B.tidy(q)));
        if (l) inp.value = l.trim();
        else if (f) toast('There are no five words in that file.');
      },
    });
    const saved = async () => {
      const c = await navigator.credentials.get({ password: true, mediation: 'required' }).catch(() => null);
      if (c?.password) inp.value = c.password;
    };
    const go = async () => {
      const t = B.tidy(inp.value),
        bad = B.check(t);
      if (bad)
        return ask(
          inp.value,
          bad === 'none' || bad === 'count' ? 'It should be five words.' : `"${bad}" is not one of the words. Is it spelled like that?`,
        );
      show(
        panel(
          'small',
          h('h1', {}, 'Looking for it'),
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
          h('h1', {}, 'Not here'),
          p(
            pals.size > 1
              ? 'Nobody in this party has a copy for these words. Try it with another friend, or with your other device.'
              : 'The copy is with the friends you played with. Get together with one of them first (or with your other device), and then come back here.',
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
    inp.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Enter') go();
    };
    show(
      panel(
        'small',
        h('h1', {}, 'The five silly words'),
        h(
          'form',
          { onsubmit: (e) => e.preventDefault() },
          h('input', { class: 'unseen', type: 'text', autocomplete: 'username', tabindex: '-1', 'aria-hidden': 'true' }),
          inp,
        ),
        wrong ? h('p', { class: 'wrong1' }, wrong) : null,
        h('div', { class: 'row mid', style: 'margin-top:16px' }, btn('Look for it', go), btn('Back', back, 'go soft')),
        h(
          'div',
          { class: 'row mid', style: 'margin-top:8px' },
          btn('Open the file with the words', () => pickWords.click(), 'linkish'),
          globalThis.PasswordCredential ? btn('Use the saved password', saved, 'linkish') : null,
        ),
        pickWords,
      ),
      { esc: back },
    );
    inp.focus();
  }
  const pickFile = h('input', {
    type: 'file',
    accept: '.json,application/json',
    hidden: true,
    onchange: async () => {
      const f = pickFile.files[0];
      pickFile.value = '';
      if (!f) return;
      try {
        offer(B.unfile(await f.text()), null);
      } catch {
        toast('That is not a Mermaid Dance file.');
      }
    },
  });
  const saveFile = () => download(B.file(), 'application/json', `mermaid-dance-${new Date().toLocaleDateString('en-CA')}.json`);
  box.append(
    ...[
      h('h2', {}, 'Keep progress safe'),
      p(
        s
          ? s.sent
            ? `Friends keep an encrypted copy. The last one went to ${s.who.join(', ')}, ${when(s.sent)}.`
            : 'On. The next time you play together, each friend gets an encrypted copy.'
          : 'Everything is saved in this browser only, and browsers sometimes clean up. If you like, friends can keep an encrypted copy. Their devices store it whenever you play together, and only your five secret words can open it. Nothing goes to a server.',
      ),
      s
        ? row(
            btn('Show the words', () => words(s), 'pill'),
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
            btn('Back up with friends', async () => words(await B.turnOn()), 'pill'),
            btn('I have the words', () => ask(), 'pill'),
          ),
      s ? row(btn('Bring back a copy', () => ask(), 'pill')) : null,
      p('A file works, too. Keep it wherever you like, or use it to move everything to another device.'),
      row(
        btn('Save to a file', saveFile, 'pill'),
        btn('Load a file', () => pickFile.click(), 'pill'),
        pickFile,
      ),
    ].filter(Boolean),
  );
  return box;
}
