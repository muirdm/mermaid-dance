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
// The page around a game (index.html, js/full.js) has pieces of its own, and its styles are in every game. One of them was called foot, and that hid the Run button of the coding game.
for (const f of [...walk('.'), 'code/index.html'])
  if (!['css/style.css', 'js/full.js', 'js/boot.js'].includes(f.replace('./', '')))
    for (const n of ['rimside', 'rimfoot', 'edge', 'in'])
      if (new RegExp(`#${n}(?![\\w-])|\\bid(=|: ?)['"]${n}['"]`).test(readFileSync(f, 'utf8'))) {
        bad++;
        console.log(`${f} uses the id ${n}, which the page around it has`);
      }
for (const n of ['foot', 'side', 'bench', 'brief', 'edhost', 'deskfoot'])
  if (new RegExp(`#${n}(?![\\w-])`).test(readFileSync('css/style.css', 'utf8')))
    (bad++, console.log(`css/style.css has a style for #${n}, which belongs to a game`));
// Some shared styles make things wag, flap or bob. In the machine, a part is drawn where its transform says, and such a style wins over that: the part jumps to the upper left corner. It happened to the flap.
const moves = new Set();
for (const f of home.filter((f) => f.endsWith('.css')))
  for (const [, who, what] of readFileSync(f, 'utf8').matchAll(/([^{}]+)\{([^{}]*)\}/g))
    if (/(animation|transform|translate|rotate|scale)\s*:/.test(what))
      for (const w of who.split(',')) {
        const m = w.trim().match(/^\.([\w-]+)$/);
        if (m) moves.add(m[1]);
      }
if (!moves.has('flap')) (bad++, console.log('the check for moving styles finds nothing'));
for (const f of ['art', 'main', 'editor'].map((f) => `machine/${f}.js`)) {
  const s = readFileSync(f, 'utf8');
  for (const [, c] of s.matchAll(/class(?:Name)?\s*[:=]\s*['"`]([^'"`]*)['"`]/g))
    for (const w of c.split(/\s+/))
      if (moves.has(w)) {
        bad++;
        console.log(`${f} uses ${w}, which a shared style moves`);
      }
  if (/['"`]pt ['"`] *\+/.test(s)) (bad++, console.log(`${f} uses the bare name of a part as a style`));
}
console.log(bad ? `${bad} names are wrong` : 'names all good');
if (bad) process.exit(1);
