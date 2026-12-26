// Everything that can be said in the picture stories, in Mandarin. To make the games young in another language, this is the file to rewrite.
import * as lang from '../story/lang/zh/index.js';
/* ---------- what she can say ---------- */
// A phrase is words with spaces between them. A word that is not in the big list brings its own sound: 谁/shéi.
export const phrase = (t) => t.split(' ').map((x) => { const [hans, say] = x.split('/'); return say ? { hans, say } : lang.word(x).say ? { w: x } : { mark: x }; });
export const WHO = { king: '国王', pig: '小猪', dino: '恐龙', grandma: '奶奶', princess: '公主', baby: '宝宝', pirate: '海盗', robot: '机器人', elephant: '大象', octopus: '章鱼', mermaid: '美人鱼', teacher: '老师', doctor: '医生', mom: '妈妈', chicken: '小鸡/xiǎojī', turtle: '乌龟/wūguī' };
export const WHERE = { moon: '月亮 上', toilet: '马桶 里', school: '学校 里', sea: '海 里', tree: '树 上', bed: '床 上', train: '火车 上', hill: '山 上', gramhead: '奶奶 的 头 上', car: '车 上', bath: '浴缸/yùgāng 里', volcano: '火山 上' };
// needs: whether it takes a thing. {x} is where the thing goes in the sentence.
export const DOES = { eat: ['吃 了 {x}', 1], fart: ['放 了 一个 大 屁'], dance: ['跳舞'], head: ['把 {x} 放 在 头 上', 1], sing: ['大声 唱歌'], turn: ['变成 了 {x}', 1], cry: ['哭 了'], kiss: ['亲 了 {x}', 1], fly: ['飞 来 飞 去'], throw: ['扔 了 {x}', 1], sleep: ['睡觉/shuìjiào'], poop: ['拉屎'], laugh: ['哈哈/hāhā 大 笑'], wear: ['穿上 了 {x}', 1] };
export const SHORT = { eat: '吃', fart: '放 屁', dance: '跳舞', head: '放 在 头 上', sing: '唱歌', turn: '变成', cry: '哭', kiss: '亲', fly: '飞', throw: '扔', sleep: '睡觉/shuìjiào', poop: '拉屎', laugh: '笑', wear: '穿上' };
export const THING = { poop: '一 坨 大便', sock: '一 只 臭 袜子', booger: '一 坨 大 鼻屎', fish: '一 条 鱼', undies: '一 条 大 内裤', cake: '一个 大 蛋糕', melon: '一个 大 西瓜', dentures: '奶奶 的 假牙', toilet: '一个 马桶', chili: '一百 个 辣椒', bun: '一个 包子', tofu: '一 块 臭豆腐', noodles: '一 碗 面条', diaper: '一 块 臭 尿布', butt: '一个 大 屁股', flower: '一 朵/duǒ 花', rainbow: '一 道 彩虹', rocket: '一个 火箭', skirt: '一 条 裙子', money: '很 多 钱', chicken: '一 只 鸡', heart: '一 颗/kē 心/xīn' };
const START = ['今天 ，'], NEXT = ['然后 ，', '突然 ，', '后来/hòulái ，', '可是 ，', '晚上 ，'];
export const ASK = { who: '谁/shéi 来 了 ？', where: '在 哪里/nǎlǐ ？', does: '做 什么/shénme ？', thing: '什么/shénme 东西 ？' };
export const SETS = { who: WHO, where: WHERE, does: SHORT, thing: THING };
export const openers = (i) => (i ? NEXT[(i - 1) % NEXT.length] : START[0]);
// The whole sentence for a page.
export const sentence = (p, i = 0) => phrase(`${openers(i)} ${WHO[p.who]}${p.where ? ` 在 ${WHERE[p.where]}` : ''} ${DOES[p.does][0].replace('{x}', THING[p.thing] || '')} ！`);
export const needs = (does) => !!DOES[does]?.[1];
