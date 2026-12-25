#!/usr/bin/env python3
"""Records every line of a language for the two storytellers, and checks each recording by listening to it.

  python3 tools/record.py zh ZIPVOICE_FOLDER VOCODER.onnx SENSEVOICE_FOLDER

Needs: pip install sherpa-onnx soundfile numpy pypinyin praat-parselmouth, plus node and ffmpeg.
ZipVoice (the voice), the vocoder (vocos_24khz) and SenseVoice (the listener) come from github.com/k2-fsa/sherpa-onnx/releases.
The storytellers sound like the two short samples in tools/voices. Only lines that changed are recorded again.

Mandarin: the voice never sees a character. It is given every syllable with its tone, taken from the pinyin in text.js. Then the pitch of every word is
measured, to make sure that the tone really is there. A word that comes out wrong is said again.
"""
import json, os, re, subprocess, sys
import numpy as np, parselmouth, sherpa_onnx, soundfile as sf
from pypinyin import lazy_pinyin
lang, zv, voc, ear = sys.argv[1:5]; here = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = f'{here}/story/lang/{lang}/audio'; os.makedirs(out, exist_ok=True)
js = lambda code: json.loads(subprocess.check_output(['node', '--input-type=module', '-e', code])); lib = f"'{here}/story/lang/{lang}/index.js'"
lines = js(f"import {{ clips }} from {lib}; console.log(JSON.stringify(clips(true)))"); words = {w['hans']: w['say'] for w in js(f"import {{ allWords }} from {lib}; console.log(JSON.stringify(allWords()))")}
SAMPLE = [['今', 'jin1'], ['天', 'tian1'], ['天', 'tian1'], ['气', 'qi4'], ['很', 'hen2'], ['好', 'hao3'], '，', ['大', 'da4'], ['家', 'jia1'], ['一', 'yi4'], ['起', 'qi3'], ['去', 'qu4'], ['学', 'xue2'], ['校', 'xiao4'], ['看', 'kan4'], ['书', 'shu1'], '，', ['然', 'ran2'], ['后', 'hou4'], ['回', 'hui2'], ['家', 'jia1'], ['吃', 'chi1'], ['饭', 'fan4'], '。']

# ---------- syllables ----------
TM = dict(zip('āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ', [a + b for a in 'aeiouv' for b in '1234'])) | {'ü': 'v'}
FIN = '(?:zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(?:iang|iong|uang|ang|eng|ing|ong|ian|iao|uai|uan|ai|ei|ui|ao|ou|iu|ie|ue|ve|er|an|en|in|un|ia|ua|uo|a|o|e|i|u|v)'
def syllables(say, n):
    plain, tones, res = '', {}, []
    for ch in say.replace(' ', '').replace("'", '').lower():
        t = TM.get(ch, ch)
        if len(t) == 2: tones[len(plain)] = t[1]
        plain += t[0]
    def go(i, acc):
        if i == len(plain) and len(acc) == n: res.append(acc)
        if len(acc) >= n: return
        for m in range(1, 7):
            s = plain[i:i + m]
            if len(s) == m and re.fullmatch(FIN, s): k = [t for p, t in tones.items() if i <= p < i + m]; len(k) < 2 and go(i + m, acc + [(s, k[0] if k else '5')])
    go(0, []); return [a + b for a, b in min(res, key=lambda r: sum(t == '5' for _, t in r))]
known = {l.rsplit('\t', 1)[0].rsplit(' ', 1)[0] for l in open(f'{zv}/tokens.txt', encoding='utf8')}
def spell(s):
    a, b = re.fullmatch('(zh|ch|sh|[bpmfdtnlgkhjqxrzcsyw])?(.+)', s).groups(); return f'{a}0 {b}' if a else b
# The voice looks characters up in a list. So give it a list of our own, where every character stands for one syllable with one tone.
code, book2 = {}, []
def char(s):
    if s not in code: code[s] = chr(0x5000 + len(code)); book2.append(f'{code[s]} {spell(s)}')
    return code[s]
# How tones lean on each other: two low ones in a row, and the words for "not" and "one".
def lean(ws):
    flat = [[s, i, j] for i, (_, syl) in enumerate(ws) for j, s in enumerate(syl)]; txt = [w for w, _ in ws]
    for k in range(len(flat) - 1):
        a, b = flat[k], flat[k + 1]; one = txt[a[1]]
        if one == '不' and b[0][-1] == '4': a[0] = 'bu2'
        if one == '一' and k and txt[flat[k - 1][1]] in ('七', '第'): continue
        if one == '一': a[0] = 'yi2' if b[0][-1] in '4' or txt[b[1]] in ('个',) else 'yi4'
    for k in range(len(flat) - 2, -1, -1):
        a, b = flat[k], flat[k + 1]
        if a[0][-1] == '3' and b[0][-1] == '3' and (a[1] == b[1] or len(txt[a[1]]) == 1): a[0] = a[0][:-1] + '2'
    return [s for s, _, _ in flat]
def plan(parts):  # parts: words and marks
    text, syl, run = '', [], []
    def flush():
        nonlocal text
        if run: q = lean(run); syl.extend(q); text += ''.join(char(s) for s in q); run.clear()
    for p in parts:
        if p in words: run.append((p, syllables(words[p], len(p))))
        elif p in '“”': continue
        else: flush(); text += {'！': '!', '，': ',', '。': '.', '：': ',', '？': '?'}[p]
    flush(); return (text if text[-1] in '.!?' else text + '.'), syl

# ---------- voice and ears ----------
sample = ''.join(char(x[1]) if isinstance(x, list) else {'，': ',', '。': '.'}[x] for x in SAMPLE); jobs = [(n, who, *plan(parts), ''.join(p for p in parts if p not in '“”')) for n, who, parts in sorted(lines, key=lambda l: l[0][:2] != 'w-')]
for s in ('qing3', 'ting1'): char(s)
own = f'/tmp/lexicon-{lang}.txt'; open(own, 'w', encoding='utf8').write('\n'.join(book2) + '\n')
for l in book2: assert all(t in known for t in l.split()[1:]), l
tts = sherpa_onnx.OfflineTts(sherpa_onnx.OfflineTtsConfig(model=sherpa_onnx.OfflineTtsModelConfig(zipvoice=sherpa_onnx.OfflineTtsZipvoiceModelConfig(tokens=f'{zv}/tokens.txt', encoder=f'{zv}/encoder.int8.onnx', decoder=f'{zv}/decoder.int8.onnx', vocoder=voc, lexicon=own), num_threads=2)))
asr = sherpa_onnx.OfflineRecognizer.from_sense_voice(model=f'{ear}/model.int8.onnx', tokens=f'{ear}/tokens.txt', use_itn=False, language=lang, num_threads=2)
VOICE = {w: sf.read(f'{here}/tools/voices/ref_{w}.wav', dtype='float32') for w in 'fm'}
def talk(text, who, speed, steps=8):
    g = sherpa_onnx.GenerationConfig(); g.reference_audio, g.reference_sample_rate = VOICE[who]; g.reference_text = sample; g.num_steps = steps; g.speed = speed; r = tts.generate(text, g); return np.asarray(r.samples, dtype='float32'), r.sample_rate
# A word all by itself comes out strange. So she says "Listen:" first, and that part is cut off at the pause.
LEAD = ''.join(char(x) for x in ('qing3', 'ting1')) + ', '
def alone(text, who, speed):
    x, r = talk(LEAD + text, who, speed); h = int(r * .01); e = np.array([np.sqrt(np.mean(x[i:i + h] ** 2)) for i in range(0, len(x) - h, h)]); q = e < max(.006, e.max() * .045); best = (0, 0); i = 0
    while i < len(q):
        j = i
        while j < len(q) and q[j]: j += 1
        if j > i and i > 12 and j < len(q) - 8 and j - i > best[0]: best = (j - i, j)
        i = max(j, i + 1)
    return (x[max(0, best[1] - 3) * h:], r) if best[0] >= 7 else (None, r)
def tidy(x, r):
    loud = np.where(np.abs(x) > 0.015)[0]; x = x[max(0, loud[0] - int(r * .05)): loud[-1] + int(r * .1)]; body = x[np.abs(x) > 0.02]; g = 0.11 / max(1e-4, np.sqrt(np.mean(body ** 2))); x = np.tanh(x * g * 1.1) / 1.1; k = int(r * .012); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k); return x
def hear(x, r):
    pad = np.zeros(int(r * .4), 'float32'); s = asr.create_stream(); s.accept_waveform(r, np.concatenate([pad, x, pad])); asr.decode_stream(s); return s.result.text
toneless = lambda t: [x for x in lazy_pinyin(t) if x.isascii() and x.isalpha()]
def far(a, b):
    p = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        q = [i]
        for j, y in enumerate(b, 1): q.append(min(p[j] + 1, q[-1] + 1, p[j - 1] + (x != y)))
        p = q
    return p[-1]
def pitch(x, r): return parselmouth.Sound(np.asarray(x, dtype='float64'), r).to_pitch_ac(time_step=0.01, pitch_floor=75, pitch_ceiling=480, silence_threshold=0.05).selected_array['frequency']
MID = {w: np.median([v for v in pitch(*VOICE[w]) if v]) for w in 'fm'}
# How far a stretch of pitch is from a tone. 1: high and flat. 2: going up. 3: low. 4: falling. 5: anything short.
def off(seg, tone, last):
    if len(seg) < 4: return 6
    n = len(seg); a, b, m = np.mean(seg[: max(1, n // 4)]), np.mean(seg[-max(1, n // 4):]), np.mean(seg); up = b - a
    if tone == '1': return max(0, abs(up) - 2.5) + max(0, -1.5 - m)
    if tone == '2': return max(0, 1.5 - (b - np.min(seg))) * 2 + max(0, 0 - up)
    if tone == '3': return max(0, np.min(seg) + 1.5) + max(0, m - 1) + max(0, a - 3)
    if tone == '4': return max(0, 3 + up) + max(0, 0 - np.max(seg))
    return max(0, m - 5) * .5
def tones(x, r, who, syl):
    v = pitch(x, r); at = np.where(v > 0)[0]
    if len(at) < 5 * len(syl): return 9.0
    c = 12 * np.log2(v[at] / MID[who]); N, K = len(c), len(syl); best = {(0, 0): 0}
    gap = [0] + [at[i] - at[i - 1] for i in range(1, N)] + [9]
    for k in range(K):
        for j in range(4 * (k + 1), N + 1):
            if k == K - 1 and j != N: continue
            z = [(best[(k, i)] + off(c[i:j], syl[k][-1], k == K - 1) + (.4 if i and gap[i] < 3 else 0) + abs((j - i) - N / K) * .02, i) for i in range(4 * k, j - 3) if (k, i) in best]
            if z: best[(k + 1, j)] = min(z)[0]
    return round(float(best.get((K, N), 9 * K)) / K, 2)

# ---------- everything ----------
book = f'{here}/tools/recorded-{lang}.json'; done = json.load(open(book)) if os.path.exists(book) else {}; keep = {}; bad = 0
for name, who, text, syl, hanzi in jobs:
    key = f'{who}|{"".join(syl)}|{hanzi}'; path = f'{out}/{name}.mp3'
    if done.get(name, {}).get('key') == key and (len(syl) > 4 or done[name].get('v') == 2) and os.path.exists(path): keep[name] = done[name]; continue
    w = len(syl) <= 4; want = [s[:-1] for s in syl]; best = None
    for k in range(12 if w else 5):
        x, r = alone(text, who, [.8, .72, .88][k // 2 % 3]) if w and k % 2 == 0 else talk(text, who, [.78, .7, .85][k % 3] if w else [.92, .88, .97][k % 3])
        if x is None: continue
        x = tidy(x, r); got = hear(x, r); d = far(want, toneless(got)); t = tones(x, r, who, syl) if w else 0; long = max(0, len(x) / r - .55 - .3 * len(syl)) * 3 if w else 0; score = t + long + d * (1 if len(syl) < 2 else 2)
        if best is None or score < best[0]: best = (score, x, r, got, d, t)
        if score < (.6 if w else .5): break
    _, x, r, got, d, t = best; sf.write('/tmp/clip.wav', x, r); subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', '/tmp/clip.wav', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', path], check=True)
    keep[name] = {'key': key, 'off': d, 'tone': t, 'heard': got, 'len': round(len(x) / r, 2), 'v': 2}
    if t > 1 or d or (w and len(x) / r > .8 + .35 * len(syl)): bad += 1; print('?', name, hanzi, ' '.join(syl), '->', got, 'words off', d, 'tones off', t, flush=True)
    json.dump({**done, **keep}, open(book, 'w'), ensure_ascii=False, indent=0)
json.dump(keep, open(book, 'w'), ensure_ascii=False, indent=0)
for f in os.listdir(out):
    if f[:-4] not in keep: os.remove(f'{out}/{f}')
print(len(keep), 'clips,', bad, 'to listen to,', round(sum(os.path.getsize(f'{out}/{n}.mp3') for n in keep) / 1e6, 1), 'MB')
