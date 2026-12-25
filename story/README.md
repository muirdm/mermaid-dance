# The Silly Story Theater

She picks the words, the puppets act them out, and the audience asks for things in writing.

- `plays.js` is what happens on the stage, and what each customer wants. It has no words in it.
- `lang/zh/` is everything about Mandarin: words, sentences, characters, recordings.
- `theater.js`, `puppets.js` and `sound.js` are the stage, the cast and the noises.
- `write.js` has the four ways to write a word: type it, build it, catch it, trace it.
- `audition.js` finds out what she knows already.

## Adding a language

1. Copy `lang/zh/` to `lang/xx/` and rewrite `text.js`: the words, the four stories, the requests, the audition. The names of the choices (`king`, `toilet`, `farts`) stay as they are, because the puppets go by them.
2. Change `index.js` where the language works differently: how a word is typed, which scripts there are, which font.
3. Record it: `python3 tools/record.py xx ...`. It makes every sentence there can be, and checks each one by listening to it.
4. Make the character pieces with `tools/characters.py`, or leave `writable`, `pieces` and `strokes` empty. The games that need them are skipped.
5. Import it in `main.js`, and run `npm test`.

## Credits

- Voices: Kokoro 82M v1.1-zh (Apache 2.0), recorded ahead of time with sherpa-onnx.
- Characters: LXGW WenKai (SIL Open Font License 1.1), cut down to the ones used here.
- Tracing: Hanzi Writer (MIT). Stroke data: Make Me a Hanzi, from the Arphic PL fonts (Arphic Public License, included in `lang/zh/strokes`).
