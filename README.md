# Mermaid Dance

A typing adventure under the sea, at [mermaid.dance](https://mermaid.dance). You wake up as a mermaid with no name, make friends with a dolphin called Biscuit, and learn to touch type along the way.

It is a plain static site: no build step, no server, no dependencies, no tracking. GitHub Pages serves the `main` branch as it is.

## Run it

```sh
python3 -m http.server 8000   # then open http://localhost:8000
node test/story.test.mjs      # checks the story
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

Fonts: Sansita Swashed and Andika, both under the SIL Open Font License (see `fonts/`).
