#!/usr/bin/env python3
"""Records every line of a language for the storytellers, and checks each recording by listening to it.

  python3 tools/record.py zh KOKORO_FOLDER SENSEVOICE_FOLDER

Needs: pip install sherpa-onnx soundfile numpy pypinyin, plus node and ffmpeg.
Kokoro (the voices) and SenseVoice (the listener) come from github.com/k2-fsa/sherpa-onnx/releases. Only lines that changed are recorded again.
"""
import json, os, subprocess, sys, hashlib
import numpy as np, sherpa_onnx, soundfile as sf
lang, kok, ear = sys.argv[1:4]; here = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = f'{here}/story/lang/{lang}/audio'; os.makedirs(out, exist_ok=True)
lines = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import {{ clips }} from '{here}/story/lang/{lang}/index.js'; console.log(JSON.stringify(clips()))"]))
VOICE = {'zh': {'m': 62, 'f': 20}}[lang]; SPEED = {'w': 0.8}
c = sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(kokoro=sherpa_onnx.OfflineTtsKokoroModelConfig(model=f'{kok}/model.onnx', voices=f'{kok}/voices.bin', tokens=f'{kok}/tokens.txt', data_dir=f'{kok}/espeak-ng-data', lexicon=f'{kok}/lexicon-us-en.txt,{kok}/lexicon-zh.txt'), num_threads=2), max_num_sentences=1)
tts = sherpa_onnx.OfflineTts(c); asr = sherpa_onnx.OfflineRecognizer.from_sense_voice(model=f'{ear}/model.int8.onnx', tokens=f'{ear}/tokens.txt', use_itn=False, language=lang, num_threads=2)
def sound(t):
    from pypinyin import lazy_pinyin
    return ''.join(x for x in lazy_pinyin(t.translate(str.maketrans('01234567890', '零一二三四五六七八九零'))) if x.isalpha() and x.isascii())
def tidy(x, r):
    x = np.asarray(x, dtype='float32'); loud = np.where(np.abs(x) > 0.012)[0]; x = x[max(0, loud[0] - int(r * .04)): loud[-1] + int(r * .12)]; body = x[np.abs(x) > 0.02]; g = 0.11 / max(1e-4, np.sqrt(np.mean(body ** 2))); return np.tanh(x * g * 1.1) / 1.1
def hear(x, r):
    s = asr.create_stream(); s.accept_waveform(r, np.concatenate([np.zeros(int(r * .3), 'float32'), x, np.zeros(int(r * .3), 'float32')])); asr.decode_stream(s); return s.result.text
def far(a, b):
    p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1]
# Said on its own, a short word can come out odd. So let it be the end of a longer line, and then cut that line off again.
def after(lead, text, who, sp):
    r = tts.generate(lead + text + '。', sid=VOICE[who], speed=sp); x = np.asarray(r.samples, dtype='float32'); n = int(r.sample_rate * .01); e = np.array([np.sqrt(np.mean(x[i:i + n] ** 2)) for i in range(0, len(x) - n, n)]); q = e < 0.012; best = (0, 0); i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if j - i > best[0] and i > 12 and j < len(q) - 8 and i < len(q) * (.8 if len(text) < 4 else .45): best = (j - i, j)
        i = max(j, i + 1)
    return (x[max(0, best[1] - 5) * n:], r.sample_rate) if best[0] >= 9 else (None, r.sample_rate)
book = f'{here}/tools/recorded-{lang}.json'; done = json.load(open(book)) if os.path.exists(book) else {}; bad = 0; keep = {}
for name, who, text in lines:
    key = f'{who}|{text}'; path = f'{out}/{name}.mp3'
    if done.get(name, {}).get('key') == key and os.path.exists(path) and not ('again' in sys.argv and done[name]['off'] and not done[name].get('best')): keep[name] = done[name]; continue
    best = None; w = name.startswith('w-'); want = sound(text)
    for sp in ([0.8, 0.7, 0.9, 1.0] if w else [0.88, 0.82, 0.95]):
        for tail in (['。', '！', ''] if w else ['']):
            r = tts.generate(text + tail, sid=VOICE[who], speed=sp); x = tidy(r.samples, r.sample_rate); got = hear(x, r.sample_rate); d = far(want, sound(got))
            if best is None or d < best[0]: best = (d, x, r.sample_rate, got)
            if not best[0]: break
        if not best[0]: break
    if best[0]:
        for lead in ('这个字是：', '请你读：', '大家好。', '你听！'):
            for sp in (0.85, 0.78, 0.95):
                x, rr = after(lead, text, who, sp)
                if x is None or len(x) < rr * .12: continue
                x = tidy(x, rr); got = hear(x, rr); d = far(want, sound(got))
                if d < best[0]: best = (d, x, rr, got)
                if not best[0]: break
            if not best[0]: break
    d, x, r, got = best; sf.write('/tmp/clip.wav', x, r); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '/tmp/clip.wav', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', path], check=True)
    keep[name] = {'key': key, 'off': d, 'heard': got, 'len': round(len(x) / r, 2), 'best': 1}
    if d: bad += 1; print('?', name, text, '->', got, d, flush=True)
    json.dump({**done, **keep}, open(book, 'w'), ensure_ascii=False, indent=0)
json.dump(keep, open(book, 'w'), ensure_ascii=False, indent=0)
for f in os.listdir(out):
    if f[:-4] not in keep: os.remove(f'{out}/{f}')
print(len(keep), 'clips,', bad, 'to listen to,', round(sum(os.path.getsize(f'{out}/{n}.mp3') for n in keep) / 1e6, 1), 'MB')
