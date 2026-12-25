# The Silly Story Theater

She picks the words, the puppets act them out, and the audience asks for things in writing.

- `plays.js` is what happens on the stage, and what each customer wants. It has no words in it.
- `lang/zh/` is everything about Mandarin: words, sentences, characters, recordings.
- `theater.js`, `puppets.js` and `sound.js` are the stage, the cast and the noises.
- `write.js` has the four ways to write a word: type it, build it, catch it, trace it.
- `audition.js` finds out what she knows already.
- `mic.js` is the open microphone, where she can write anything. `voice.js` and `voice-worker.js` say it aloud, in the browser.

## Adding a language

1. Copy `lang/zh/` to `lang/xx/` and rewrite `text.js`: the words, the four stories, the requests, the audition. The names of the choices (`king`, `toilet`, `farts`) stay as they are, because the puppets go by them.
2. Change `index.js` where the language works differently: how a word is typed, which scripts there are, which font.
3. Record it: `python3 tools/record.py xx ...`. It makes every sentence there can be, and checks each one by listening to it.
4. Make the character pieces with `tools/characters.py`, or leave `writable`, `pieces` and `strokes` empty. The games that need them are skipped.
5. Import it in `main.js`, and run `npm test`.

## Credits

- Recorded voices: ZipVoice (Apache 2.0), run ahead of time with sherpa-onnx by `tools/record.py`.
- The live voice at the open microphone: Piper's Xiao Ya, made from the BZNSYP recordings (DataBaker), **for non-commercial use only**. It runs in the browser with ONNX Runtime Web (MIT). `lang/zh/voice.onnx` has its numbers stored in half the space.
- The big word list (`lang/zh/more.txt`, made by `tools/words.py`): meanings from CC-CEDICT (CC BY-SA 4.0), how common a word is from jieba (MIT).
- Characters: LXGW WenKai (SIL Open Font License 1.1), cut down to the ones used here.
- Tracing: Hanzi Writer (MIT). Stroke data: Make Me a Hanzi, from the Arphic PL fonts (Arphic Public License, included in `lang/zh/strokes`).
