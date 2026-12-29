// A style name that means two things has broken a puzzle three times now. The names used for the buttons in the corners of every screen may not be used by any game.
import { readdirSync, readFileSync, statSync } from 'node:fs';
const mine = ['edgebtn', 'mebtn', 'pict', 'pic1', 'tells', 'starts', 'ways'],
  home = [
    'js/ui.js',
    'js/party.js',
    'action/action.css',
    'action/main.js',
    'action/friends.js',
    'js/adventure.js',
    'js/main.js',
    'code/main.js',
    'submarine/main.js',
    'story/main.js',
    'machine/main.js',
    'machine/editor.js',
    'reef/main.js',
    'two/main.js',
    'merpal/main.js',
    'inside/main.js',
    'tradewind/main.js',
    'tradewind/table.js',
    'merpal/menus.js',
    'merpal/fight.js',
    'young/kit.js',
    'young/story.js',
    'css/style.css',
  ];
let bad = 0;
const walk = (d) =>
  readdirSync(d).flatMap((f) =>
    /^(\.|node_modules|test)/.test(f)
      ? []
      : statSync(`${d}/${f}`).isDirectory()
        ? walk(`${d}/${f}`)
        : /\.(js|css)$/.test(f)
          ? [`${d}/${f}`]
          : [],
  );
for (const f of walk('.'))
  for (const n of mine)
    if (
      !home.includes(f.slice(2)) &&
      new RegExp(`class(Name)?:? ?=?[^,}]*['" ]${n}['" ]|\\.${n}\\b *[{,:]`).test(readFileSync(f, 'utf8'))
    ) {
      bad++;
      console.log(`${f} uses the name ${n}`);
    }
console.log(bad ? `${bad} style names clash` : 'style names all good');
if (bad) process.exit(1);
