// Eight more stories for the little theater. Each one is a row of pages. ask: what the storyteller wants to know. say: the page itself. act: how it looks.
import { pic, doing } from './signs.js';
import { WHO, WHERE, THING, SHORT, phrase } from './words.js';
const some = (S, ids) => Object.fromEntries(ids.split(' ').map((k) => [k, S[k]])), acts = (ids) => some(SHORT, ids);
// How things are said when "it" is already there.
const IT = { eat: '把 它 吃 了', head: '把 它 放 在 头 上', wear: '把 它 穿 在 身上', kiss: '亲 了 它 一 口', throw: '把 它 扔 了', hug: '抱/bào 着 它', ride: '骑/qí 着 它 走 了' };
const FEEL = { laugh: '哈哈/hāhā 大 笑', cry: '哭 了', dance: '开始 跳舞', sleep: '睡着/shuìzháo 了', jump: '跳/tiào 来 跳/tiào 去', fall: '摔/shuāi 了 一 跤/jiāo' };
const CURE = { fart: '放 了 一个 大 屁', burp: '打/dǎ 了 一个 大 嗝/gé', sneeze: '打/dǎ 了 一个 大 喷嚏/pēntì', laugh: '哈哈/hāhā 大 笑', jump: '跳/tiào 来 跳/tiào 去', poop: '拉/lā 了 一 坨 大便' };
export const TALES = [
  { id: 'egg', title: '一个 大 鸡蛋/jīdàn', cover: () => pic('egg'), pages: [
    { slot: 'who', opts: some(WHO, 'cat pig king monkey princess panda dog grandma'), ask: '谁/shéi 找到/zhǎodào 了 一个 大 鸡蛋/jīdàn ？', say: '{who} 找到/zhǎodào 了 一个 很 大 的 鸡蛋/jīdàn ！', act: (p) => ({ who: p.who, does: 'hug', thing: 'egg' }) },
    { slot: 'where', opts: some(WHERE, 'bed cloud slide moon toilet castle sea hill'), ask: '鸡蛋/jīdàn 跑/pǎo 了 ！ 它 在 哪里/nǎlǐ ？', say: '鸡蛋/jīdàn 跑/pǎo 到 了 {where} ！', act: (p) => ({ who: 'egg', where: p.where, does: 'jump' }) },
    { slot: 'in', opts: { dino: '一 只 小 恐龙', chicken: '一 只 小鸡/xiǎojī', dragon: '一 条 小 龙', robot: '一个 小 机器人', baby: '一个 宝宝', poop: '一 坨 大便', octopus: '一 只 小 章鱼', frog: '一 只 青蛙/qīngwā' }, ask: '鸡蛋/jīdàn 里 有 什么/shénme ？', say: '咔嚓/kāchā ！ 鸡蛋/jīdàn 里 有 {in} ！', act: (p) => ({ who: 'egg', where: p.where, does: 'turn', thing: p.in }) },
    { slot: 'eat', opts: some(THING, 'icecream sock booger pizza bed banana undies noodles'), ask: '它 要 吃 什么/shénme ？', say: '它 说 ： “ 我 要 吃 {eat} ！ ”', act: (p) => ({ who: p.in, does: 'eat', thing: p.eat }) },
    { slot: 'do', opts: acts('dance sing sleep fart fly jump swim spin'), ask: '最后 ， 它们/tāmen 一起/yìqǐ 做 什么/shénme ？', say: '最后 ， {who} 跟/gēn 它 一起/yìqǐ {do} ！', act: (p) => ({ who: p.who, friend: p.in, where: p.where, does: p.do }) }] },
  { id: 'smell', title: '谁/shéi 放 屁 了 ？', cover: () => pic('fart'), pages: [
    { slot: 'where', opts: some(WHERE, 'school train castle bath fridge moon car bed'), ask: '哪里/nǎlǐ 很 臭 ？', say: '{where} 很 臭 很 臭 ！ 谁/shéi 放 屁 了 ？', act: (p) => ({ who: 'teacher', where: p.where, does: 'show', thing: 'fart' }) },
    { slot: 'a', opts: some(WHO, 'king cat elephant pirate rabbit robot sheep crab'), ask: '是 谁/shéi ？', say: '{a} 说 ： “ 不是 我 ！ ”', act: (p) => ({ who: p.a, does: 'spin' }) },
    { slot: 'b', opts: some(WHO, 'pig dog baby shark monkey grandma dino duck'), ask: '不是 {a} ， 是 谁/shéi ？', say: '{b} 说 ： “ 也 不是 我 ！ ”', act: (p) => ({ who: p.b, does: 'jump' }) },
    { slot: 'c', opts: some(WHO, 'princess doctor panda octopus cow whale mermaid frog'), ask: '到底/dàodǐ 是 谁/shéi ？', say: '{c} 笑 了 ： “ 是 我 ！ ”', act: (p) => ({ who: p.c, does: 'fart' }) },
    { slot: 'end', opts: acts('fart laugh dance cry fly sleep sneeze fall'), ask: '大家 怎么办/zěnmebàn ？', say: '最后 ， 大家 一起/yìqǐ {end} ！', act: (p) => ({ who: p.a, friend: p.b, does: p.end }) }] },
  { id: 'gift', title: '妈妈 的 礼物/lǐwù', cover: () => doing('hug', 'mom', 'chest'), pages: [
    { slot: 'who', opts: some(WHO, 'baby pig dino cat robot panda horse starfish'), ask: '谁/shéi 要 送 妈妈 礼物/lǐwù ？', say: '{who} 要 送 给 妈妈 一个 礼物/lǐwù 。', act: (p) => ({ who: p.who, friend: 'mom', does: 'jump' }) },
    { slot: 'thing', opts: some(THING, 'poop cake toilet spider flower sock balloon broccoli'), ask: '礼物/lǐwù 是 什么/shénme ？', say: '礼物/lǐwù 是 {thing} ！', act: (p) => ({ who: 'mom', does: 'show', thing: p.thing }) },
    { slot: 'does', opts: IT, ask: '妈妈 做 了 什么/shénme ？', say: '妈妈 {does} ！', act: (p) => ({ who: 'mom', does: p.does, thing: p.thing }) },
    { slot: 'feel', opts: FEEL, ask: '然后 ， 妈妈 怎么/zěnme 了 ？', say: '然后 ， 妈妈 {feel} ！', act: (p) => ({ who: 'mom', does: p.feel }) },
    { slot: 'where', opts: some(WHERE, 'moon sea castle slide cloud bath cake rocket'), ask: '她们/tāmen 一起/yìqǐ 去 哪里/nǎlǐ ？', say: '最后 ， 她们/tāmen 一起/yìqǐ 去 了 {where} ！', act: (p) => ({ who: 'mom', friend: p.who, where: p.where, does: 'dance' }) }] },
  { id: 'race', title: '赛跑/sàipǎo', cover: () => doing('ride', 'rabbit', 'melon'), pages: [
    { slot: 'a', opts: some(WHO, 'rabbit turtle king pig dog grandma lobster'), ask: '谁/shéi 要 赛跑/sàipǎo ？', say: '{a} 要 赛跑/sàipǎo ！', act: (p) => ({ who: p.a, does: 'jump' }) },
    { slot: 'b', opts: some(WHO, 'cat baby elephant duck pirate crab panda'), ask: '{a} 跟/gēn 谁/shéi 赛跑/sàipǎo ？', say: '{a} 跟/gēn {b} 赛跑/sàipǎo ！', act: (p) => ({ who: p.a, friend: p.b, does: 'spin' }) },
    { slot: 'ride', opts: some(THING, 'toilet melon cake rocket poop ball banana fish'), ask: '{a} 骑/qí 着 什么/shénme ？', say: '{a} 骑/qí 着 {ride} ！', act: (p) => ({ who: p.a, does: 'ride', thing: p.ride }) },
    { slot: 'ride2', opts: some(THING, 'undies pizza chicken bed egg icecream spider bun'), ask: '{b} 骑/qí 着 什么/shénme ？', say: '{b} 骑/qí 着 {ride2} ！', act: (p) => ({ who: p.b, does: 'ride', thing: p.ride2 }) },
    { slot: 'win', opts: (p) => ({ [p.a]: WHO[p.a], [p.b]: WHO[p.b], poop: '一 坨 大便' }), ask: '谁/shéi 赢/yíng 了 ？', say: '最后 ， {win} 赢/yíng 了 ！', act: (p) => ({ who: p.win, does: 'jump' }) }] },
  { id: 'tummy', title: '肚子/dùzi 疼/téng', cover: () => doing('cry', 'monkey'), pages: [
    { slot: 'who', opts: some(WHO, 'pig king monkey dino baby cow shark princess'), ask: '谁/shéi 的 肚子/dùzi 疼/téng ？', say: '{who} 的 肚子/dùzi 很 疼/téng 。', act: (p) => ({ who: p.who, does: 'cry' }) },
    { slot: 'thing', opts: some(THING, 'rocket sock balloon spider toilet egg brush ball'), ask: '肚子/dùzi 里 有 什么/shénme ？', say: '医生 说 ： “ 你 的 肚子/dùzi 里 有 {thing} ！ ”', act: (p) => ({ who: p.who, does: 'dream', thing: p.thing }) },
    { slot: 'cure', opts: CURE, ask: '怎么办/zěnmebàn ？', say: '{who} {cure} ！', act: (p) => ({ who: p.who, does: p.cure }) },
    { slot: 'where', opts: some(WHERE, 'moon gramhead toilet sea cake school tree cloud'), ask: '它 飞 到 哪里/nǎlǐ 去 了 ？', say: '砰 ！ 它 飞 到 了 {where} ！', act: (p) => ({ who: p.thing, where: p.where, does: 'land' }) },
    { slot: 'feel', opts: FEEL, ask: '医生 怎么/zěnme 了 ？', say: '医生 {feel} ！', act: (p) => ({ who: 'doctor', friend: p.who, does: p.feel }) }] },
  { id: 'hide', title: '捉迷藏/zhuōmícáng', cover: () => doing('hug', 'cat', 'grass'), pages: [
    { slot: 'who', opts: some(WHO, 'cat elephant frog robot rabbit princess whale monkey'), ask: '谁/shéi 躲/duǒ 起来/qǐlái 了 ？', say: '{who} 躲/duǒ 起来/qǐlái 了 。', act: (p) => ({ who: p.who, does: 'spin' }) },
    { slot: 'where', opts: some(WHERE, 'fridge toilet grass castle bath sea bed train'), ask: '躲/duǒ 在 哪里/nǎlǐ ？', say: '{who} 躲/duǒ 在 {where} ！ 嘘/xū ！', act: (p) => ({ who: p.who, where: p.where, does: 'sleep' }) },
    { slot: 'b', opts: some(WHO, 'dog pirate baby teacher dino duck sheep octopus'), ask: '谁/shéi 来 找 {who} ？', say: '{b} 来 找 {who} 。', act: (p) => ({ who: p.b, does: 'spin' }) },
    { slot: 'thing', opts: some(THING, 'poop icecream undies chicken spider money butt pizza'), ask: '{b} 找到/zhǎodào 了 什么/shénme ？', say: '可是 ， {b} 找到/zhǎodào 了 {thing} ！', act: (p) => ({ who: p.b, where: p.where, does: 'show', thing: p.thing }) },
    { slot: 'do', opts: acts('laugh fart dance jump cry fall burp sleep'), ask: '最后 ， 他们/tāmen 做 什么/shénme ？', say: '最后 ， {who} 跟/gēn {b} 一起/yìqǐ {do} ！', act: (p) => ({ who: p.who, friend: p.b, does: p.do }) }] },
  { id: 'rainy', title: '下雨 了', cover: () => pic('rain'), pages: [
    { slot: 'who', opts: some(WHO, 'grandma duck cat king cow mermaid robot starfish'), ask: '谁/shéi 在 外面/wàimiàn ？', say: '{who} 在 外面/wàimiàn 跳舞 。', act: (p) => ({ who: p.who, where: 'grass', does: 'dance' }) },
    { slot: 'rain', opts: { sock: '臭 袜子', noodles: '面条', fish: '鱼', icecream: '冰淇淋/bīngqílín', booger: '鼻屎', heart: '爱心/àixīn', banana: '香蕉/xiāngjiāo', star: '星星/xīngxing' }, ask: '下雨 了 ！ 下 的 是 什么/shénme ？', say: '下雨 了 ！ 下 的 是 {rain} ！', act: (p) => ({ who: p.who, does: 'rained', thing: p.rain }) },
    { slot: 'hat', opts: some(THING, 'umbrella toilet hat melon pizza cake undies butt'), ask: '{who} 把 什么/shénme 放 在 头 上 ？', say: '{who} 把 {hat} 放 在 头 上 。', act: (p) => ({ who: p.who, does: 'head', thing: p.hat }) },
    { slot: 'friend', opts: some(WHO, 'pig dog frog panda baby pirate jellyfish horse'), ask: '谁/shéi 来 了 ？', say: '{friend} 也 来 了 ， 它 要 吃 {rain} ！', act: (p) => ({ who: p.friend, does: 'eat', thing: p.rain }) },
    { slot: 'do', opts: acts('swim sing sleep fart sneeze jump dance fly'), ask: '然后 ， 他们/tāmen 做 什么/shénme ？', say: '最后 ， {who} 跟/gēn {friend} 一起/yìqǐ {do} ！', act: (p) => ({ who: p.who, friend: p.friend, where: 'cloud', does: p.do }) }] },
  { id: 'night', title: '睡不着/shuìbuzháo', cover: () => pic('bed'), pages: [
    { slot: 'who', opts: some(WHO, 'baby dino king sheep panda monkey dolphin dog'), ask: '谁/shéi 睡不着/shuìbuzháo ？', say: '晚上 ， {who} 睡不着/shuìbuzháo 。', act: (p) => ({ who: p.who, where: 'bed', does: 'jump' }) },
    { slot: 'thing', opts: some(THING, 'sock fish spider dentures cake egg poop ball'), ask: '床 上 有 什么/shénme ？', say: '床 上 有 {thing} ！', act: (p) => ({ who: p.who, where: 'bed', does: 'show', thing: p.thing }) },
    { slot: 'where', opts: some(WHERE, 'moon toilet gramhead sea tree volcano school cloud'), ask: '把 它 扔 到 哪里/nǎlǐ ？', say: '{who} 把 它 扔 到 了 {where} ！', act: (p) => ({ who: p.thing, where: p.where, does: 'land' }) },
    { slot: 'do', opts: acts('sing dance fart burp sneeze spin jump cry'), ask: '{who} 做 什么/shénme ？', say: '可是 ， {who} 还/hái 在 {do} ！', act: (p) => ({ who: p.who, where: 'bed', does: p.do }) },
    { slot: 'dream', opts: some(THING, 'icecream butt rainbow balloon undies pizza money star'), ask: '最后 ， {who} 梦见/mèngjiàn 了 什么/shénme ？', say: '最后 ， {who} 睡着/shuìzháo 了 ， 梦见/mèngjiàn 了 {dream} 。', act: (p) => ({ who: p.who, where: 'bed', does: 'dream', thing: p.dream }) }] },
];
export const choices = (g, p) => (typeof g.opts === 'function' ? g.opts(p) : g.opts);
// The words of a page or a question, with everything filled in that she has picked so far.
export function fill(t, tale, p) { return phrase(t.replace(/\{(\w+)\}/g, (_, k) => { const g = tale.pages.find((q) => q.slot === k), v = choices(g, p)[p[k]]; return v; })); }
