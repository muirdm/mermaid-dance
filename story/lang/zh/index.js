// Mandarin. Everything the game needs to know about a language is behind this file, so another one can be put next to it (see ../README.md).
import { WORDS, PLAYS, TA, AUDITION, SAY, WRITE } from './text.js';
import { ALIKE } from './alike.js';
import { PARTS, MEANS, NOTES } from './parts.js';
const flat = (say) => say.normalize('NFD').replace(/\u0308/g, 'v').replace(/uv/g, 'v').replace(/[^a-z]/gi, '').toLowerCase();
const words = new Map(WORDS.trim().split('\n').map((l) => { const [hans, hant, say, en, lv] = l.split('|'); return [hans, { id: hans, hans, hant, say, en, lv: +lv, type: flat(say) }]; }));
// For the writing games. alike: what else is typed the same way. pieces: how a character is built. strokes: where to find how it is written.
for (const w of WRITE) words.get(w).alike = ALIKE[w] || [];
export const writable = (w) => WRITE.includes(w), pieces = PARTS, means = MEANS, notes = NOTES;
const inked = new Set(WRITE.flatMap((w) => [...words.get(w).hans, ...words.get(w).hant]));
export const strokes = (c) => (inked.has(c) ? new URL(`./strokes/${c.codePointAt(0).toString(16)}.json`, import.meta.url).href : null);
const hex = (w) => [...w].map((c) => c.codePointAt(0).toString(16)).join('');
// Words that are not in any story. They come along when she opens the microphone.
const others = new Map(), byLook = new Map(); let coming = null;
export const word = (id) => words.get(id) || others.get(id) || { id, hans: id, hant: id, say: '', en: '', lv: 4, type: '' }, allWords = () => [...words.values()], everything = () => [...words.values(), ...others.values()], isExtra = (id) => !words.has(id);
export const more = () => (coming ||= Promise.all([fetch(new URL('./more.txt', import.meta.url)).then((r) => r.text()).then((t) => { for (const l of t.trim().split('\n')) { const [hans, hant, say, en] = l.split('|'); if (!words.has(hans)) others.set(hans, { id: hans, hans, hant, say, en, lv: 3, type: flat(say) }); } for (const w of [...others.values(), ...words.values()]) { byLook.set(w.hant, w); byLook.set(w.hans, w); } }), (async () => { try { const f = new FontFace('Story Hanzi', `url(${new URL('./more.woff2', import.meta.url).href})`); await f.load(); document.fonts.add(f); } catch { /* the computer's own letters, then */ } })()]).catch((e) => { coming = null; throw e; }));
export const spot = (look) => byLook.get(look);
// A line as a list: words to look up, and marks. pick: what she chose so far.
export function line(play, slot, pick) {
  const P = PLAYS[play], out = [];
  for (const t of P.lines[slot].split(' ')) { const m = /^\{(\w+)(:short)?\}$/.exec(t); if (!m) { out.push(words.has(t) ? { w: t } : { mark: t }); continue; } if (m[1] === 'ta') { out.push({ w: TA[pick.who] }); continue; } const id = pick[m[1]]; if (id === undefined) { out.push({ gap: m[1] }); continue; } (m[2] ? P.short[m[1]][id] : P.opts[m[1]][id]).split(' ').forEach((w) => out.push({ w, from: m[1] })); }
  return out;
}
const list = (t) => t.split(' ').map((x) => (words.has(x) ? { w: x } : { mark: x }));
export const options = (play, slot) => Object.keys(PLAYS[play].opts[slot]);
export const option = (play, slot, id) => list(PLAYS[play].opts[slot][id]), title = (play) => list(PLAYS[play].title), asks = (play, r) => PLAYS[play].asks[r].map(list), say = (k) => ({ who: SAY[k][0], words: list(SAY[k][1]), en: SAY[k][2] });
export const audition = { ears: AUDITION.ears.map(([t, ...pics], i) => ({ clip: `ear-${i}`, words: list(t), pics })), words: AUDITION.words.map(([w, ...pics]) => ({ w, clip: wordClip(w), pics })), eyes: AUDITION.eyes.map((tier) => tier.map(([w, ...pics]) => ({ w, pics }))), type: AUDITION.type };
// Names of the recordings.
export function wordClip(w) { return `w-${hex(w)}`; }
export const slotsIn = (play, slot) => [...new Set([...PLAYS[play].lines[slot].matchAll(/\{(\w+)/g)].map((m) => m[1]).filter((s) => s !== 'ta'))];
export const lineClip = (play, slot, pick) => [play, slot, ...slotsIn(play, slot).map((s) => pick[s])].join('-');
export const askClip = (play, r, i) => `ask-${play}-${r}-${i}`, sayClip = (k) => `say-${k}`, url = (clip) => new URL(`./audio/${clip}.mp3`, import.meta.url).href;
// The two storytellers take turns.
export const reader = (play, i) => ((Object.keys(PLAYS).indexOf(play) + i) % 2 ? 'm' : 'f');
const say1 = (l) => l.map((x) => x.w || (/[“”]/.test(x.mark) ? '' : x.mark)).join('');
// raw: a list of words and marks, for the recorder, instead of one string.
export function clips(raw) {
  const plain = raw ? (l) => l.map((x) => x.w || x.mark) : say1;
  const out = [], seen = new Set(), use = (l) => l.forEach((x) => x.w && seen.add(x.w));
  for (const p in PLAYS) { use(title(p)); Object.keys(PLAYS[p].lines).forEach((slot, i) => { let sets = [{}]; for (const s of slotsIn(p, slot)) sets = sets.flatMap((a) => Object.keys(PLAYS[p].opts[s]).map((id) => ({ ...a, [s]: id }))); for (const a of sets) { const l = line(p, slot, { who: 'king', ...a }); use(l); if (PLAYS[p].lines[slot].includes('{ta}')) Object.values(TA).forEach((t) => seen.add(t)); out.push([lineClip(p, slot, a), reader(p, i), plain(l)]); } }); PLAYS[p].asks.forEach((a, r) => a.forEach((t, i) => { use(list(t)); out.push([askClip(p, r, i), r % 2 ? 'm' : 'f', plain(list(t))]); })); }
  audition.ears.forEach((e, i) => { use(e.words); out.push([e.clip, i % 2 ? 'm' : 'f', plain(e.words)]); }); audition.words.forEach((x) => seen.add(x.w)); audition.eyes.flat().forEach((x) => seen.add(x.w)); seen.add(audition.type);
  for (const k in SAY) { use(say(k).words); out.push([sayClip(k), SAY[k][0], plain(say(k).words)]); }
  for (const w of seen) out.push([wordClip(w), 'f', raw ? [w] : w]); return out;
}
// The voice that can say anything, and which words bring somebody onto the stage.
export * as live from './voice.js';
export const dull = '的 了 着 得 在 是 不 就 从 把 给 跟 像 这 里 上 一 七 三 多 个 一个 只 条 坨 口 架 座 块 碗 道 种 它 他 她 也 最 都 起 出'.split(' '), micTitle = { hans: '大声说', hant: '大聲說' };
const pairs = (t) => Object.fromEntries(t.trim().split(/\s+/).map((x) => x.split('=')));
export const stage = {
  who: pairs('国王=king 王子=king 奶奶=grandma 外婆=grandma 老人=grandma 爷爷=grandma 老师=teacher 公主=princess 女王=princess 海盗=pirate 医生=doctor 妈妈=mom 阿姨=mom 宝宝=baby 弟弟=baby 婴儿=baby 小猪=pig 猪=pig 恐龙=dino 章鱼=octopus 大象=elephant 象=elephant 机器人=robot 美人鱼=mermaid 我=mermaid 鸡=chicken 鸟=chicken 龙=dragon 乌龟=turtle 龟=turtle'),
  what: pairs('袜子=sock 袜=sock 大便=poop 便便=poop 屎=poop 拉屎=poop 鼻屎=booger 鼻涕=snot 尿=pee 尿布=diaper 屁股=butt 内裤=undies 裤子=undies 假牙=dentures 牙=dentures 厕所=toilet 马桶=toilet 蛋糕=cake 鱼=fish 臭豆腐=tofu 豆腐=tofu 包子=bun 饺子=bun 面包=bread 面条=noodles 面=noodles 辣椒=chili 西瓜=melon 茶=tea 飞机=plane 火箭=rocket 汽车=car 车=car 火车=train 火山=volcano 岩浆=lava 彩虹=rainbow 泡泡=bubbles 裙子=skirt 雨衣=raincoat 月亮=moon 学校=school 树=tree 山=hill 海=sea 床=bed 箱子=chest 钱=money 金子=money 花=flower 脚=foot 剪刀=scissors 嘴=lips 书=book 洗澡=bath 卫生纸=paper 纸=paper 水=water 火=fire 心=heart 烟花=fireworks'),
  does: pairs('跳舞=dance 跳=dance 飞=fly 屁=fart 放屁=fart 拉肚子=fart 哭=cry 难过=cry 唱歌=sing 唱=sing 歌=sing 爱=love 喜欢=love 亲=love 可爱=love 生气=angry 气=angry 睡觉=sleep 睡=sleep 打嗝=burp 吃=eat 喝=burp 摔=fall 倒=fall 掉=fall 笑=laugh 好笑=laugh 快乐=laugh 哈=laugh 害怕=angry 怕=angry'),
};
export const info = { id: 'zh', name: 'Mandarin', own: '中文', scripts: [['hans', 'Simplified'], ['hant', 'Traditional']], spell: 'pinyin', tag: { hans: 'zh-Hans', hant: 'zh-Hant' }, font: { name: 'Story Hanzi', file: new URL('./hanzi.woff2', import.meta.url).href } };
