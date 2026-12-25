#!/usr/bin/env python3
"""Makes what the storytellers need to know about each character: which ones sound alike, and how to write them.

  python3 tools/characters.py FONT.ttf HANZI_WRITER_DATA_FOLDER

Needs: pip install pypinyin jieba opencc-python-reimplemented fonttools brotli
"""
import json, os, re, subprocess, sys, unicodedata
from collections import defaultdict
import jieba; from pypinyin import lazy_pinyin; from opencc import OpenCC
font, strokes = sys.argv[1:3]; here = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); zh = f'{here}/story/lang/zh'
D = json.loads(subprocess.check_output(['node', '--input-type=module', '-e', f"import * as T from '{zh}/text.js'; console.log(JSON.stringify({{ WORDS: T.WORDS, WRITE: T.WRITE }}))"])); W = {l.split('|')[0]: l.split('|') for l in D['WORDS'].strip().split('\n')}; cc = OpenCC('s2tw'); back = OpenCC('t2s')
plain = lambda s: ''.join(c for c in unicodedata.normalize('NFD', s) if c.isascii() and c.isalpha()).lower()
# Words that sound the same (without the tones), the commonest first. This is what a keyboard would offer.
BAN = set('奸淫婊妓毒枪杀尸死党共产习毛鐨霳掣勶夋紝傚嚐袅脲嬲緰灏雹暴汞恭矽藻稀糟肥瘠碧蔽抽仇俄鄂辟') ; freq = {}; jieba.initialize()
for w, f in jieba.dt.FREQ.items():
    if f and 1 <= len(w) <= 3 and all('\u4e00' <= c <= '\u9fff' for c in w) and not (set(w) & BAN) and back.convert(w) == w: freq[w] = f
by = defaultdict(list)
for w, f in freq.items(): by[''.join(lazy_pinyin(w))].append((f, w))
alike = {}
for w in D['WRITE']:
    p = plain(W[w][2]); o = [x for f, x in sorted(by[p], reverse=True) if x != w and len(x) == len(w)][:4]
    if len(o) < 3 and len(w) > 1:  # not enough: swap one character for another that sounds the same
        for i, c in enumerate(w):
            for f, x in sorted(by[lazy_pinyin(c)[0]], reverse=True)[:3]:
                y = w[:i] + x + w[i + 1:]
                if len(x) == 1 and x != c and y not in o and y != w and len(o) < 4: o.append(y)
    alike[w] = [[x, cc.convert(x)] for x in o]
open(f'{zh}/alike.js', 'w').write('// Made by tools/characters.py. Words that are typed the same way: simplified, traditional.\nexport const ALIKE = ' + json.dumps(alike, ensure_ascii=False) + ';\n')
os.makedirs(f'{zh}/strokes', exist_ok=True); need = {c for w in D['WRITE'] for k in (0, 1) for c in W[w][k]}; have = 0
for c in need:
    p = f'{strokes}/{c}.json'
    if os.path.exists(p): have += 1; d = json.load(open(p)); json.dump({k: d[k] for k in ('strokes', 'medians')}, open(f'{zh}/strokes/{ord(c):x}.json', 'w'), separators=(',', ':'))
    else: print('no strokes for', c)
subprocess.run(['cp', f'{strokes}/ARPHICPL.TXT', f'{zh}/strokes/'])
text = open(f'{zh}/text.js').read() + open(f'{zh}/alike.js').read() + open(f'{zh}/parts.js').read(); glyphs = sorted({c for c in text if ord(c) > 0x2000} | {c for w in W.values() for c in w[1]})
open('/tmp/glyphs.txt', 'w').write(''.join(glyphs)); subprocess.run(['pyftsubset', font, '--text-file=/tmp/glyphs.txt', '--flavor=woff2', '--layout-features=*', f'--output-file={zh}/hanzi.woff2'], check=True)
print(len(alike), 'words to type,', have, 'characters to write,', len(glyphs), 'letters in the font,', os.path.getsize(f'{zh}/hanzi.woff2') // 1024, 'KB')
