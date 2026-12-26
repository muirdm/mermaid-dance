// Everything that can be said in the picture stories, in Mandarin. ../ko/ says the same things in Korean.
import * as lang from '../../story/lang/zh/index.js';
/* ---------- what she can say ---------- */
// A phrase is words with spaces between them. A word that is not in the big list brings its own sound: 谁/shéi.
export const phrase = (t) => t.split(' ').map((x) => { const [hans, say] = x.split('/'); return say ? { hans, say } : lang.word(x).say ? { w: x } : { mark: x }; });
export const WHO = { king: '国王', pig: '小猪', dino: '恐龙', grandma: '奶奶', princess: '公主', baby: '宝宝', pirate: '海盗', robot: '机器人', elephant: '大象', octopus: '章鱼', mermaid: '美人鱼', teacher: '老师', doctor: '医生', mom: '妈妈', chicken: '小鸡/xiǎojī', turtle: '乌龟/wūguī', cat: '小猫/xiǎomāo', dog: '小狗/xiǎogǒu', rabbit: '小/xiǎo 兔子/tùzi', monkey: '猴子/hóuzi', panda: '熊猫/xióngmāo', duck: '小鸭子/xiǎoyāzi', frog: '青蛙/qīngwā', cow: '奶牛/nǎiniú', sheep: '绵羊/miányáng', horse: '大马/dàmǎ', shark: '鲨鱼/shāyú', jellyfish: '水母/shuǐmǔ', crab: '螃蟹/pángxiè', dolphin: '海豚/hǎitún', whale: '鲸鱼/jīngyú', starfish: '海星/hǎixīng', seahorse: '海马/hǎimǎ', lobster: '龙虾/lóngxiā' };
export const WHERE = { moon: '月亮 上', toilet: '马桶 里', school: '学校 里', sea: '海 里', tree: '树 上', bed: '床 上', train: '火车 上', hill: '山 上', gramhead: '奶奶 的 头 上', car: '车 上', bath: '浴缸/yùgāng 里', volcano: '火山 上', castle: '城堡/chéngbǎo 里', cloud: '云/yún 上', fridge: '冰箱/bīngxiāng 里', slide: '滑梯/huátī 上', rocket: '火箭 上', cake: '蛋糕 上', grass: '草地/cǎodì 上', bigfoot: '大象 的 背/bèi 上' };
// needs: whether it takes a thing. {x} is where the thing goes in the sentence.
export const DOES = { eat: ['吃 了 {x}', 1], fart: ['放 了 一个 大 屁'], dance: ['跳舞'], head: ['把 {x} 放 在 头 上', 1], sing: ['大声 唱歌'], turn: ['变成 了 {x}', 1], cry: ['哭 了'], kiss: ['亲 了 {x}', 1], fly: ['飞 来 飞 去'], throw: ['扔 了 {x}', 1], sleep: ['睡觉/shuìjiào'], poop: ['拉屎'], laugh: ['哈哈/hāhā 大 笑'], wear: ['穿上 了 {x}', 1], sneeze: ['打/dǎ 喷嚏/pēntì'], burp: ['打/dǎ 了 一个 大 嗝/gé'], jump: ['跳/tiào 来 跳/tiào 去'], spin: ['转/zhuàn 圈圈/quānquan'], fall: ['摔/shuāi 了 一 跤/jiāo'], hug: ['抱/bào 着 {x}', 1], wash: ['洗 {x}', 1], ride: ['骑/qí 着 {x}', 1], chase: ['追/zhuī {x}', 1], swim: ['游泳/yóuyǒng'] };
export const SHORT = { eat: '吃', fart: '放 屁', dance: '跳舞', head: '放 在 头 上', sing: '唱歌', turn: '变成', cry: '哭', kiss: '亲', fly: '飞', throw: '扔', sleep: '睡觉/shuìjiào', poop: '拉屎', laugh: '笑', wear: '穿上', sneeze: '打/dǎ 喷嚏/pēntì', burp: '打/dǎ 嗝/gé', jump: '跳/tiào', spin: '转/zhuàn 圈圈/quānquan', fall: '摔跤/shuāijiāo', hug: '抱/bào', wash: '洗', ride: '骑/qí', chase: '追/zhuī', swim: '游泳/yóuyǒng' };
export const THING = { poop: '一 坨 大便', sock: '一 只 臭 袜子', booger: '一 坨 大 鼻屎', fish: '一 条 鱼', undies: '一 条 大 内裤', cake: '一个 大 蛋糕', melon: '一个 大 西瓜', dentures: '奶奶 的 假牙', toilet: '一个 马桶', chili: '一百 个 辣椒', bun: '一个 包子', tofu: '一 块 臭豆腐', noodles: '一 碗 面条', diaper: '一 块 臭 尿布', butt: '一个 大 屁股', flower: '一 朵/duǒ 花', rainbow: '一 道 彩虹', rocket: '一个 火箭', skirt: '一 条 裙子', money: '很 多 钱', chicken: '一 只 鸡', heart: '一 颗/kē 心/xīn', icecream: '一个 冰淇淋/bīngqílín', banana: '一 根/gēn 香蕉/xiāngjiāo', egg: '一个 鸡蛋/jīdàn', pizza: '一 块 披萨/pīsà', balloon: '一个 气球/qìqiú', hat: '一 顶/dǐng 帽子/màozi', umbrella: '一 把/bǎ 雨伞/yǔsǎn', broccoli: '一 棵/kē 西兰花/xīlánhuā', brush: '一 把/bǎ 牙刷/yáshuā', spider: '一 只 蜘蛛/zhīzhū', ball: '一个 皮球/píqiú', lollipop: '一 根/gēn 棒棒糖/bàngbàngtáng', robe: '国王 的 衣服', star: '一 颗/kē 星星/xīngxing', bread: '一 块 面包', paper: '很 多 卫生纸', snot: '很 多 鼻涕', book: '一 本/běn 书', bed: '一 张/zhāng 床', plane: '一 架 飞机' };
const START = ['今天 ，'], NEXT = ['然后 ，', '突然 ，', '后来/hòulái ，', '可是 ，', '晚上 ，'];
export const ASK = { who: '谁/shéi 来 了 ？', where: '在 哪里/nǎlǐ ？', friend: '跟/gēn 谁/shéi 一起/yìqǐ ？', does: '做 什么/shénme ？', thing: '什么/shénme 东西 ？' };
export const SETS = { who: WHO, friend: { none: '没有 人', ...WHO }, where: WHERE, does: SHORT, thing: THING };
export const openers = (i) => (i ? NEXT[(i - 1) % NEXT.length] : START[0]);
// The whole sentence for a page.
export const sentence = (p, i = 0) => phrase(`${openers(i)} ${WHO[p.who]}${p.friend ? ` 跟/gēn ${WHO[p.friend]} 一起/yìqǐ` : ''}${p.where ? ` 在 ${WHERE[p.where]}` : ''} ${DOES[p.does][0].replace('{x}', THING[p.thing] || '')} ！`);
// Who was that? For a page that she has already seen.
export const about = (p) => phrase(`谁/shéi${p.where ? ` 在 ${WHERE[p.where]}` : ''} ${DOES[p.does][0].replace('{x}', THING[p.thing] || '')} ？`);
export const needs = (does) => !!DOES[does]?.[1];

// What the storyteller asks before each choice in the four big stories. Always a whole question. A sentence that stops in the middle comes out with the wrong tune, and the last word gets the wrong tone.
export const QUIZ = {
  cake: { who: '今天 是 谁/shéi 的 生日 ？', adj: '大家 做 了 一个 什么样/shénmeyàng 的 蛋糕 ？', in: '蛋糕 里 有 什么/shénme ？', react: '{who} 吃 了 一 口 ， 然后 怎么/zěnme 了 ？', place: '蛋糕 生气 了 ， 飞 到 了 哪里/nǎlǐ ？', best: '这 是 一个 什么样/shénmeyàng 的 生日 ？' },
  loo: { who: '晚上 ， 谁/shéi 想 上 厕所 ？', what: '马桶 里 有 什么/shénme ？', eat: '{what} 要 吃 什么/shénme ？', act: '{who} 很 害怕 ， 怎么办/zěnmebàn ？', turn: '砰 ！ 马桶 变成 了 什么/shénme ？', place: '{who} 每天 都 在 哪里/nǎlǐ 上 厕所 ？' },
  lava: { who: '谁/shéi 吃 了 很 多 东西 ？', food: '{who} 吃 了 什么/shénme ？', adj: '{who} 的 屁股 怎么/zěnme 了 ？', out: '屁股 里 飞 出 了 什么/shénme ？', place: '大 屁 把 海盗 吹 到 了 哪里/nǎlǐ ？', wear: '医生 说 ， 快 穿上 什么/shénme ？', use: '大家 用 {who} 的 屁股 做 什么/shénme ？' },
  hunt: { who: '谁/shéi 去 找 宝贝 ？', ride: '{who} 坐 着 什么/shénme 去 ？', rain: '下雨 了 ， 下 的 是 什么/shénme ？', smell: '海盗 闻起来 像 什么/shénme ？', task: '海盗 说 ， 要 做 什么/shénme ？', loot: '宝箱 里 有 什么/shénme ？', keep: '{who} 把 它 怎么/zěnme 了 ？' },
};
export const quiz = (play, slot, pick) => phrase(QUIZ[play][slot].replace(/\{(\w+)\}/g, (_, k) => (pick[k] === 'poop' ? '大便' : WHO[pick[k]])));
// The words of the eight tales. title, and then for each page what the storyteller asks and what she says.
export const TALE = {
  egg: { title: '一个 大 鸡蛋/jīdàn',
    who: ['谁/shéi 找到/zhǎodào 了 一个 大 鸡蛋/jīdàn ？', '{who} 找到/zhǎodào 了 一个 很 大 的 鸡蛋/jīdàn ！'],
    where: ['鸡蛋/jīdàn 跑/pǎo 了 ！ 它 在 哪里/nǎlǐ ？', '鸡蛋/jīdàn 跑/pǎo 到 了 {where} ！'],
    in: ['鸡蛋/jīdàn 里 有 什么/shénme ？', '咔嚓/kāchā ！ 鸡蛋/jīdàn 里 有 {in} ！'],
    eat: ['它 要 吃 什么/shénme ？', '它 说 ： “ 我 要 吃 {eat} ！ ”'],
    do: ['最后 ， 它们/tāmen 一起/yìqǐ 做 什么/shénme ？', '最后 ， {who} 跟/gēn 它 一起/yìqǐ {do} ！'],
  },
  smell: { title: '谁/shéi 放 屁 了 ？',
    where: ['哪里/nǎlǐ 很 臭 ？', '{where} 很 臭 很 臭 ！ 谁/shéi 放 屁 了 ？'],
    a: ['是 谁/shéi ？', '{a} 说 ： “ 不是 我 ！ ”'],
    b: ['不是 {a} ， 是 谁/shéi ？', '{b} 说 ： “ 也 不是 我 ！ ”'],
    c: ['到底/dàodǐ 是 谁/shéi ？', '{c} 笑 了 ： “ 是 我 ！ ”'],
    end: ['大家 怎么办/zěnmebàn ？', '最后 ， 大家 一起/yìqǐ {end} ！'],
  },
  gift: { title: '妈妈 的 礼物/lǐwù',
    who: ['谁/shéi 要 送 妈妈 礼物/lǐwù ？', '{who} 要 送 给 妈妈 一个 礼物/lǐwù 。'],
    thing: ['礼物/lǐwù 是 什么/shénme ？', '礼物/lǐwù 是 {thing} ！'],
    does: ['妈妈 做 了 什么/shénme ？', '妈妈 {does} ！'],
    feel: ['然后 ， 妈妈 怎么/zěnme 了 ？', '然后 ， 妈妈 {feel} ！'],
    where: ['她们/tāmen 一起/yìqǐ 去 哪里/nǎlǐ ？', '最后 ， 她们/tāmen 一起/yìqǐ 去 了 {where} ！'],
  },
  race: { title: '赛跑/sàipǎo',
    a: ['谁/shéi 要 赛跑/sàipǎo ？', '{a} 要 赛跑/sàipǎo ！'],
    b: ['{a} 跟/gēn 谁/shéi 赛跑/sàipǎo ？', '{a} 跟/gēn {b} 赛跑/sàipǎo ！'],
    ride: ['{a} 骑/qí 着 什么/shénme ？', '{a} 骑/qí 着 {ride} ！'],
    ride2: ['{b} 骑/qí 着 什么/shénme ？', '{b} 骑/qí 着 {ride2} ！'],
    win: ['谁/shéi 赢/yíng 了 ？', '最后 ， {win} 赢/yíng 了 ！'],
  },
  tummy: { title: '肚子/dùzi 疼/téng',
    who: ['谁/shéi 的 肚子/dùzi 疼/téng ？', '{who} 的 肚子/dùzi 很 疼/téng 。'],
    thing: ['肚子/dùzi 里 有 什么/shénme ？', '医生 说 ： “ 你 的 肚子/dùzi 里 有 {thing} ！ ”'],
    cure: ['怎么办/zěnmebàn ？', '{who} {cure} ！'],
    where: ['它 飞 到 哪里/nǎlǐ 去 了 ？', '砰 ！ 它 飞 到 了 {where} ！'],
    feel: ['医生 怎么/zěnme 了 ？', '医生 {feel} ！'],
  },
  hide: { title: '捉迷藏/zhuōmícáng',
    who: ['谁/shéi 躲/duǒ 起来/qǐlái 了 ？', '{who} 躲/duǒ 起来/qǐlái 了 。'],
    where: ['躲/duǒ 在 哪里/nǎlǐ ？', '{who} 躲/duǒ 在 {where} ！ 嘘/xū ！'],
    b: ['谁/shéi 来 找 {who} ？', '{b} 来 找 {who} 。'],
    thing: ['{b} 找到/zhǎodào 了 什么/shénme ？', '可是 ， {b} 找到/zhǎodào 了 {thing} ！'],
    do: ['最后 ， 他们/tāmen 做 什么/shénme ？', '最后 ， {who} 跟/gēn {b} 一起/yìqǐ {do} ！'],
  },
  rainy: { title: '下雨 了',
    who: ['谁/shéi 在 外面/wàimiàn ？', '{who} 在 外面/wàimiàn 跳舞 。'],
    rain: ['下雨 了 ！ 下 的 是 什么/shénme ？', '下雨 了 ！ 下 的 是 {rain} ！'],
    hat: ['{who} 把 什么/shénme 放 在 头 上 ？', '{who} 把 {hat} 放 在 头 上 。'],
    friend: ['谁/shéi 来 了 ？', '{friend} 也 来 了 ， 它 要 吃 {rain} ！'],
    do: ['然后 ， 他们/tāmen 做 什么/shénme ？', '最后 ， {who} 跟/gēn {friend} 一起/yìqǐ {do} ！'],
  },
  night: { title: '睡不着/shuìbuzháo',
    who: ['谁/shéi 睡不着/shuìbuzháo ？', '晚上 ， {who} 睡不着/shuìbuzháo 。'],
    thing: ['床 上 有 什么/shénme ？', '床 上 有 {thing} ！'],
    where: ['把 它 扔 到 哪里/nǎlǐ ？', '{who} 把 它 扔 到 了 {where} ！'],
    do: ['{who} 做 什么/shénme ？', '可是 ， {who} 还/hái 在 {do} ！'],
    dream: ['最后 ， {who} 梦见/mèngjiàn 了 什么/shénme ？', '最后 ， {who} 睡着/shuìzháo 了 ， 梦见/mèngjiàn 了 {dream} 。'],
  },
};
// How things are said when "it" is already there.
export const IT = { eat: '把 它 吃 了', head: '把 它 放 在 头 上', wear: '把 它 穿 在 身上', kiss: '亲 了 它 一 口', throw: '把 它 扔 了', hug: '抱/bào 着 它', ride: '骑/qí 着 它 走 了' };
export const FEEL = { laugh: '哈哈/hāhā 大 笑', cry: '哭 了', dance: '开始 跳舞', sleep: '睡着/shuìzháo 了', jump: '跳/tiào 来 跳/tiào 去', fall: '摔/shuāi 了 一 跤/jiāo' };
export const CURE = { fart: '放 了 一个 大 屁', burp: '打/dǎ 了 一个 大 嗝/gé', sneeze: '打/dǎ 了 一个 大 喷嚏/pēntì', laugh: '哈哈/hāhā 大 笑', jump: '跳/tiào 来 跳/tiào 去', poop: '拉/lā 了 一 坨 大便' };
export const HATCH = { dino: '一 只 小 恐龙', chicken: '一 只 小鸡/xiǎojī', dragon: '一 条 小 龙', robot: '一个 小 机器人', baby: '一个 宝宝', poop: '一 坨 大便', octopus: '一 只 小 章鱼', frog: '一 只 青蛙/qīngwā' };
export const FALLS = { sock: '臭 袜子', noodles: '面条', fish: '鱼', icecream: '冰淇淋/bīngqílín', booger: '鼻屎', heart: '爱心/àixīn', banana: '香蕉/xiāngjiāo', star: '星星/xīngxing' }, POOP = '一 坨 大便';
/* ---------- what the storyteller says in the listening and reading games, and at the shelf ---------- */
export const LINES = {
  riddle: (t) => `${t} 它 是 什么/shénme ？`, both: (who, does) => `${who} ${does} ， 是 哪个/nǎge ？`, did: (who, does) => `${who} ${does} ！`, where: (at) => `谁/shéi 在 ${at} ？`, there: (who, at) => `${who} 在 ${at} ！`,
  heard: '你 听/tīng 得 真/zhēn 好/hǎo ！', great: '太/tài 棒/bàng 了 ！', mine: '我 的 故事', read: '我们/wǒmen 来 认字/rènzì ！', ear: '听/tīng 一 听/tīng ， 猜/cāi 一 猜/cāi ！', choose: '你 想 玩/wán 什么/shénme ？', letter: '字',
};
export const NAMES = { car: '汽车/qìchē', tree: '大树/dàshù', cloud: '白云/báiyún', moon: '月亮', sun: '太阳/tàiyáng', fridge: '冰箱/bīngxiāng', hill: '山/shān', bird: '小鸟/xiǎoniǎo', diaper: '尿布', fart: '屁/pì', raincoat: '雨衣/yǔyī', fire: '火/huǒ', volcano: '火山/huǒshān' };
