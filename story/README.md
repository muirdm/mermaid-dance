# The Silly Story Theater

She picks the words, the puppets act them out, and the audience asks for things in writing.

- `plays.js` is what happens on the stage, and what each customer wants. It has no words in it.
- `lang/zh/` is everything about Mandarin, and `lang/ko/` everything about Korean: words, sentences, letters, and the voice.
- `theater.js`, `puppets.js` and `sound.js` are the stage, the cast and the noises.
- `write.js` has the four ways to write a word: type it, build it, catch it, trace it.
- `audition.js` finds out what she knows already.
- `mic.js` is the open microphone, where she can write anything. `voice.js` and `voice-worker.js` say everything aloud, in the browser. There are no recordings.

## Languages

There are two: Mandarin (`lang/zh/`) and Korean (`lang/ko/`). A switch in the settings picks one (`js/tongue.js`), and `lang.js` loads only that one. Each has its own progress. What the little one's stories say is in `young/zh/` and `young/ko/`.

In the Korean texts a `+` ties a particle to the word before it. `{who}+이/가` picks 이 or 가 by itself, depending on how the word ends (`lang/ko/hangul.js`). That file also takes blocks apart, puts them together, and writes them in Latin letters the way they sound.

To add another:

1. Copy `lang/zh/` or `lang/ko/` to `lang/xx/` and rewrite `text.js`: the words, the four stories, the requests, the audition. The names of the choices (`king`, `toilet`, `farts`) stay as they are, because the puppets go by them.
2. Change `index.js` where the language works differently: how words are put next to each other, which scripts there are, which font, which writing games (`info.kinds`).
3. Give it a voice: a `voice.js` that turns words into what the voice reads, and its own `voice-worker.js` if it is not a Piper model.
4. Do the same for `young/xx/`. Then add it to `lang.js`, `young/words.js`, `young/zi.js` and `TONGUES`, and run `npm test`.

## Credits

- The voice: Piper's Xiao Ya, made from the BZNSYP recordings (DataBaker), **for non-commercial use only**. It runs in the browser with ONNX Runtime Web (MIT). `lang/zh/voice.onnx` has its numbers stored in half the space.
- The Korean voice: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3) by Supertone Inc. The code is MIT, the model is OpenRAIL-M, which has rules about harmful use. These are the smaller int8 files from sherpa-onnx.
- Hangul: Gowun Dodum (SIL Open Font License 1.1), cut down to the 2,350 common blocks.
- The big word list (`lang/zh/more.txt`, made by `tools/words.py`): meanings from CC-CEDICT (CC BY-SA 4.0), how common a word is from jieba (MIT).
- Characters: LXGW WenKai (SIL Open Font License 1.1), cut down to the ones used here.
- Tracing: Hanzi Writer (MIT). Stroke data: Make Me a Hanzi, from the Arphic PL fonts (Arphic Public License, included in `lang/zh/strokes`).
