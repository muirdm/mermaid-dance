#!/usr/bin/env python3
"""Makes the big word list and its font, for the open microphone, where she can type anything.

  python3 tools/words.py FONT.ttf

Needs: pip install jieba pycccedict pypinyin fonttools brotli. How common a word is comes from jieba (MIT). What it means comes from CC-CEDICT (CC BY-SA 4.0).
"""
import os, re, subprocess, sys
import jieba
from pycccedict.cccedict import CcCedict
from pypinyin import pinyin, Style
here = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); zh = f'{here}/story/lang/zh'
NO = re.compile(r'\b(sex\w*|penis|vagina\w*|prostitut\w*|rape\w*|fuck\w*|slut|whore|semen|sperm|masturbat\w*|porn\w*|brothel|erotic\w*|orgasm|bitch|breast\w*|nipple|concubine|lewd|lust\w*|incest|obscene|condom|opium|heroin|marijuana|suicide|genital\w*|testicle\w*|seduc\w*|damn|bastard|adulter\w*|massacre|torture|behead\w*|corpse|nazi\w*|intercourse|virgin\w*|naked|nude|gay|lesbian|homosexual\w*|hooker|procuring|dick|cunt|crotch|castrat\w*)\b', re.I)
KEEP = {'中国', '美国', '北京', '上海', '台湾', '英国', '日本', '法国', '中文', '英文', '圣诞节', '春节', '加拿大', '香港', '中秋节', '万圣节', '生日快乐', '旧金山', '纽约', '洛杉矶'}
FUN = '冰淇淋 独角兽 超人 放屁 便便 汉堡 汉堡包 披萨 比萨饼 薯条 妹妹 哥哥 姐姐 爷爷 外婆 外公 游泳 饺子 米饭 糖果 棒棒糖 饼干 猴子 老虎 狮子 兔子 熊猫 长颈鹿 企鹅 鲨鱼 海豚 螃蟹 青蛙 蜘蛛 蝴蝶 毛毛虫 恶龙 女巫 仙女 魔法 城堡 外星人 雪人 小丑 小偷 警察 同学 作业 考试 游戏 电视 手机 电脑 足球 篮球 钢琴 自行车 地铁 打嗝 鼻涕 口水 垃圾 垃圾桶 臭脚 光头 胡子 眼镜 睡觉 起床 刷牙 洗澡 好吃 好玩 漂亮 可爱 可怕 笨蛋 傻瓜 哈哈 救命 谢谢 再见 你好'.split()
MARK = {'a': 'āáǎàa', 'e': 'ēéěèe', 'i': 'īíǐìi', 'o': 'ōóǒòo', 'u': 'ūúǔùu', 'ü': 'ǖǘǚǜü'}
def tone(s):
    s = s.replace('u:', 'ü').lower(); m = re.fullmatch(r'([a-zü]+)([1-5])', s)
    if not m: return None
    b, t = m[1], int(m[2]) - 1; at = b.find('a') if 'a' in b else b.find('e') if 'e' in b else b.find('o') if 'ou' in b else max((i for i, c in enumerate(b) if c in 'iouü'), default=-1)
    return b if at < 0 else b[:at] + MARK[b[at]][t] + b[at + 1:]
def mean(defs):
    good = []
    for d in defs:
        if re.search(r'surname|variant of|abbr\. for|^CL:|see |also pr|used in|\(old\)|\(archaic\)|\(literary\)', d): continue
        d = re.sub(r'\s*\([^)]*\)|\[[^\]]*\]', '', d).strip(' ;,'); d = re.split(r'[;,]', d)[0].strip()
        if d and len(d) < 30 and not re.search('[\u4e00-\u9fff|]', d): good.append(d)
    return ', '.join(good[:2]) if len(', '.join(good[:2])) < 34 else good[0] if good else ''
by = {}
for e in CcCedict().get_entries(): by.setdefault(e['simplified'], []).append(e)
jieba.initialize(); freq = jieba.dt.FREQ; bad = {w for w, l in by.items() if any(NO.search(' '.join(e['definitions'])) for e in l)}
mine = re.findall(r'^([^|\n]+)\|([^|]+)\|([^|]+)\|([^|]+)\|\d$', open(f'{zh}/text.js', encoding='utf8').read(), re.M); have = {m[0] for m in mine}
def entry(w):
    if w in have or w in bad: return None
    want = ' '.join(p[0] for p in pinyin(w, style=Style.TONE3, neutral_tone_with_five=True)); best = None
    for e in by.get(w, []):
        say = e['pinyin']; name = say[:1].isupper()
        if name and w not in KEEP: continue
        t = [tone(x) for x in say.split()]; m = mean(e['definitions'])
        if None in t or 'r' in t or len(t) != len(w) or not m: continue
        s = (say.lower().replace('u:', 'v') == want) * 2 + (e['traditional'] != w) * .1
        if best is None or s > best[0]: best = (s, e['traditional'], ' '.join(t), m)
    return best and (w, *best[1:])
def pick(size, n):
    out = []
    for w in sorted((w for w, f in freq.items() if f and len(w) == size), key=lambda w: -freq[w]):
        e = entry(w)
        if e: out.append(e)
        if len(out) == n: break
    return out
rows = {e[0]: e for e in [*pick(1, 2600), *pick(2, 6500), *pick(3, 700), *pick(4, 250), *filter(None, map(entry, [*KEEP, *FUN]))]}
rows = sorted(rows.values(), key=lambda e: -(freq.get(e[0], 1) + 9000 * (e[0] in FUN)) * (1 if len(e[0]) > 1 else .4))
open(f'{zh}/more.txt', 'w', encoding='utf8').write('\n'.join('|'.join(e) for e in rows) + '\n')
glyphs = {c for e in rows for c in e[0] + e[1]} | {c for m in mine for c in m[0] + m[1]} | set('，。！？：“”、')
open('/tmp/glyphs2.txt', 'w').write(''.join(glyphs)); subprocess.run(['pyftsubset', sys.argv[1], '--text-file=/tmp/glyphs2.txt', '--flavor=woff2', '--layout-features=*', f'--output-file={zh}/more.woff2'], check=True)
print(len(rows), 'more words,', len(glyphs), 'letters,', os.path.getsize(f'{zh}/more.txt') // 1024, 'KB and', os.path.getsize(f'{zh}/more.woff2') // 1024, 'KB')
