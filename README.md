# mermaid.dance

Two games that share one mermaid:

- **Mermaid Dance** at [mermaid.dance](https://mermaid.dance) teaches typing.
- **The Rainbow Pearl** at [mermaid.dance/code](https://mermaid.dance/code/) teaches programming, with a small language called [Kelp](docs/KELP.md).

## Mermaid Dance

A typing adventure under the sea, at [mermaid.dance](https://mermaid.dance). You wake up as a mermaid with no name, make friends with a dolphin called Biscuit, and learn to touch type along the way.

It is a plain static site: no build step, no server, no dependencies, no tracking. GitHub Pages serves the `main` branch as it is.

## Run it

```sh
python3 -m http.server 8000   # then open http://localhost:8000
npm test                      # checks both stories, the language and every puzzle
```

Opening `index.html` directly from disk will not work, because browsers block JavaScript modules on `file://`.

## How it teaches

- New keys arrive in pairs from the home row outwards (F J, D K, S L, A, E I, G H, ...), then Shift, then punctuation.
- Every dialogue choice, practice word and dance line uses only keys that have already been taught. The test enforces this.
- A wrong key never moves on and never costs anything. Accuracy comes before speed.
- The colored keys and hands show which finger to use. Once a key is solid, the hint waits a moment so she can try it from memory.
- Practice words lean towards the keys that are slowest or least accurate.

## Where things are

| File | What it holds |
| --- | --- |
| `js/story.js` | The whole story, as a list of beats. Edit dialogue here. |
| `js/lessons.js` | Key order, word list, lesson builder |
| `js/store.js` | Saved progress. Uses `localStorage` today; swap `read` and `write` here to add a server. |
| `js/game.js` | Plays the beats |
| `js/typing.js`, `js/keyboard.js` | Typing input, on-screen keyboard and hands |
| `js/rig.js` | The merfolk puppet and the mermaid dance |
| `js/creatures.js`, `js/scenes.js` | Drawings |
| `js/audio.js` | Music and sound, made in the browser |

## The Rainbow Pearl

| File | What it holds |
| --- | --- |
| `code/quest.js` | The story and all the puzzles, in order. Edit dialogue and puzzles here. |
| `code/kelp.js` | The Kelp language: reader, step-by-step interpreter, memory, friendly errors |
| `code/types.js` | The type checker, which runs before the program does |
| `code/worlds.js` | Puzzle rules: swimming, dancing, painting, sonar, crab racing, bosses, checking answers |
| `code/views.js` | Drawings for dancing, painting, sonar, racing and duels |
| `code/words.js` | The plain-English meanings in each puzzle's Reminder |
| `code/bench.js`, `code/editor.js` | The puzzle screen and the code editor |
| `code/memview.js`, `code/board.js` | Drawings of the memory boxes and the maps |
| `code/main.js` | Story player, map, Kelp book, tide pool |
| `code/progress.js` | Saved progress, kept apart from the typing game's |

To add a puzzle, add an `L(...)` entry to `code/quest.js` with a `solution`. `npm test` then checks that the solution works, that the starting code does not already pass, and that nothing uses an idea before the chapter that teaches it.

## Fonts

Sansita Swashed and Andika are under the SIL Open Font License. Comic Mono is under the MIT License. See `fonts/`.
