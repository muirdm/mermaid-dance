// The first words she learns to read in Korean, three at a time. Most of them are a single block.
import { p, does, blob, sized, stacked, many, big, small } from '../faces.js';
// of: what comes before the word to tell it apart. who: somebody on the stage. does: something they can do, and then one: the whole sentence that goes with it.
export const ZI = {
  큰: { of: '고양이', pic: () => sized(1), is: 1 }, 작은: { of: '고양이', pic: () => sized(0), is: 1 }, 소: { of: '음매 우는', pic: p('cow'), who: 'cow' },
  물: { of: '꿀꺽꿀꺽 마시는', pic: p('water') }, 불: { of: '뜨거운', pic: p('fire') }, 자요: { one: '강아지+이/가 쿨쿨 자요', pic: does('sleep', 'dog'), does: 'sleep' },
  양: { of: '털+이/가 많은', pic: p('sheep'), who: 'sheep' }, 산: { of: '높은', pic: p('hill') }, 달: { of: '밤+에 뜨는', pic: p('moon') },
  똥: { of: '냄새나는', pic: p('poop') }, 웃어요: { one: '아기+이/가 하하 웃어요', pic: does('laugh', 'baby'), does: 'laugh' }, 말: { of: '빨리 달리는', pic: p('horse'), who: 'horse' },
  왕: { of: '왕관+을/를 쓴', pic: p('king'), who: 'king' }, 꽃: { of: '예쁜', pic: p('flower') }, 새: { of: '하늘+을/를 나는', pic: p('bird'), who: 'bird' },
  손: { of: '짝짝 박수 치는', pic: p('hand') }, 발: { of: '양말 신는', pic: p('foot') }, 울어요: { one: '아기+이/가 엉엉 울어요', pic: does('cry', 'baby'), does: 'cry' },
  눈: { of: '깜빡깜빡하는', pic: p('eye1') }, 귀: { of: '소리+을/를 듣는', pic: p('ear') }, 입: { of: '밥+을/를 먹는', pic: p('mouth') },
  개: { of: '멍멍 짖는', pic: p('dog'), who: 'dog' }, 뛰어요: { one: '개구리+이/가 폴짝폴짝 뛰어요', pic: does('jump', 'frog'), does: 'jump' }, 해: { of: '낮+에 뜨는', pic: p('sun') },
  별: { of: '반짝반짝 빛나는', pic: p('star') }, 비: { of: '하늘+에서 내리는', pic: p('rain') }, 닭: { of: '꼬끼오 우는', pic: p('chicken'), who: 'chicken' },
  알: { of: '닭+이/가 낳은', pic: p('egg') }, 빵: { of: '맛있는', pic: p('bread') }, 날아요: { one: '새+이/가 훨훨 날아요', pic: does('fly', 'bird'), does: 'fly' },
  용: { of: '불+을/를 뿜는', pic: p('dragon'), who: 'dragon' }, 게: { of: '옆+으로 걷는', pic: p('crab'), who: 'crab' }, 책: { of: '재미있는', pic: p('book') },
  공: { of: '통통 튀는', pic: p('ball') }, 문: { of: '똑똑 두드리는', pic: p('gate1') }, 춤춰요: { one: '원숭이+이/가 신나게 춤춰요', pic: does('dance', 'monkey'), does: 'dance' },
  아기: { of: '기저귀+을/를 찬', pic: p('baby'), who: 'baby' }, 엄마: { of: '사랑하는', pic: p('mom'), who: 'mom' }, 차: { of: '빵빵 달리는', pic: p('car') },
  돼지: { of: '꿀꿀 우는', pic: p('pig'), who: 'pig' }, 토끼: { of: '깡충깡충 뛰는', pic: p('rabbit'), who: 'rabbit' }, 노래해요: { one: '공주+이/가 랄랄라 노래해요', pic: does('sing', 'princess'), does: 'sing' },
  오리: { of: '꽥꽥 우는', pic: p('duck'), who: 'duck' }, 나무: { of: '잎+이/가 많은', pic: p('tree') }, 구름: { of: '하얀', pic: p('cloud') },
  하나: { of: '알+이/가', pic: () => many(1) }, 둘: { of: '알+이/가', pic: () => many(2) }, 셋: { of: '알+이/가', pic: () => many(3) },
  위: { of: '침대', pic: () => stacked(1) }, 밑: { of: '침대', pic: () => stacked(0) }, 돈: { of: '반짝거리는', pic: p('money') },
  빨강: { of: '딸기 같은', pic: blob('#e8372f') }, 노랑: { of: '바나나 같은', pic: blob('#ffd21f') }, 파랑: { of: '바다 같은', pic: blob('#2f6fe0') },
  양말: { of: '발+에 신는', pic: p('sock') }, 방귀: { of: '뿡뿡 뀌는', pic: does('fart', 'king') }, 만두: { of: '냠냠 먹는', pic: p('bun') },
  고래: { of: '바다+에 사는', pic: p('whale'), who: 'whale' }, 우산: { of: '비 올 때 쓰는', pic: p('umbrella') }, 모자: { of: '머리+에 쓰는', pic: p('hat') },
};
export const ALL = Object.keys(ZI), TRIO = 3;
// Two that make something new. The first thing is how it is written, and what it is made of is in parts.
const T2 = (list) => Object.fromEntries(list.map(([a, b, pic, open]) => [open ? `${a} ${b}` : a + b, [[a, b], pic]]));
export const TWO = T2([['소', '똥', does('poop', 'cow')], ['개', '똥', does('poop', 'dog')], ['말', '똥', does('poop', 'horse')], ['새', '똥', does('poop', 'bird')], ['별', '똥', p('star')], ['눈', '물', does('cry', 'cat')], ['불', '꽃', p('fireworks')], ['꽃', '게', p('crab')], ['큰', '소', () => big('cow'), 1], ['작은', '양', () => small('sheep'), 1], ['큰', '손', () => big('hand'), 1], ['작은', '꽃', () => small('flower'), 1], ['큰', '입', () => big('mouth'), 1], ['작은', '새', () => small('bird'), 1], ['큰', '발', () => big('foot'), 1], ['작은', '개', () => small('dog'), 1], ['큰', '빵', () => big('bread'), 1], ['작은', '말', () => small('horse'), 1], ['큰', '똥', () => big('poop'), 1], ['작은', '문', () => small('gate1'), 1], ['큰', '돼지', () => big('pig'), 1], ['작은', '토끼', () => small('rabbit'), 1], ['큰', '공', () => big('ball'), 1], ['작은', '오리', () => small('duck'), 1]]);
export const parts = (w) => TWO[w][0], join = (...l) => l.join(' '), size = { 큰: 1.35, 작은: 0.5 }, tag = 'ko', FONT = new URL('../../story/lang/ko/hangul.woff2', import.meta.url).href;
export const acts = (w, d, is) => `${is ? `${is} ` : ''}${w}+이/가 ${d} !`;
const whole = (c) => { const z = ZI[c]; return z.one || (z.is ? `${c} ${z.of}` : `${z.of} ${c}`); };
export const sound = (c) => c, taught = (c) => `${c} ! ${whole(c)} !`;
export const READS = { which: (c) => `${whole(c)} ! ${c} ! 어느 글자+이에요/예요 ?`, what: () => '이 글자+은/는 무슨 뜻+이에요/예요 ?', pairs: () => '똑같은 것+을/를 두 개 찾아 봐요 !', two: (w) => `${w} ! 어떻게 써요 ?`, whole: (w) => `${w} !`, make: (at) => ['큰 게 좋아요 , 작은 게 좋아요 ?', '누구+을/를 볼까요 ?', '뭘 하면 좋을까요 ?'][at], show: () => '잘 보세요 . 뭐+이라고/라고 쓰여 있어요 ?' };
/* ---------- listening ---------- */
export const RIDDLES = {
  elephant: '아주 크고 , 코+이/가 길어요 .', rabbit: '귀+이/가 길고 , 꼬리+이/가 짧고 , 깡충깡충 뛰어요 .', cow: '풀+을/를 먹고 , 음매 하고 울어요 .', turtle: '아주 느리게 걷고 , 등+에 딱딱한 껍데기+이/가 있어요 .', frog: '초록색+이고 , 개굴개굴 울어요 .', duck: '헤엄+을/를 잘 치고 , 꽥꽥 울어요 .', octopus: '바다+에 살고 , 다리+이/가 여덟 개 있어요 .', spider: '아주 작고 , 다리+이/가 여덟 개 있고 , 거미줄+에 살아요 .', umbrella: '비+이/가 올 때 써요 .', brush: '자기 전+에 이+을/를 닦을 때 써요 .', toilet: '날마다 그 위+에 앉아요 .', poop: '냄새+이/가 나고 , 엉덩이+에서 나와요 .', moon: '밤+에 하늘+에 떠요 . 어떤 때+은/는 둥글고 , 어떤 때+은/는 가늘어요 .', sun: '낮+에 하늘+에 떠요 . 아주 밝고 뜨거워요 .', rocket: '아주 높이 날아서 , 달+까지 갈 수 있어요 .', icecream: '아주 차갑고 , 달콤하고 , 맛있어요 .', panda: '까맣고 하얗고 , 대나무+을/를 좋아해요 .', monkey: '바나나+을/를 좋아하고 , 나무+을/를 잘 타요 .', banana: '노랗고 , 길고 , 원숭이+이/가 좋아해요 .', egg: '동그랗고 , 안+에 병아리+이/가 있어요 .', rainbow: '비+이/가 그치면 하늘+에 떠요 . 색깔+이/가 아주 많아요 .', balloon: '손+을/를 놓으면 , 하늘+로 날아가요 .', sock: '발+에 신어요 . 가끔 냄새+이/가 나요 .', baby: '아주 작고 , 우유+을/를 먹고 , 기저귀+을/를 차요 .', pirate: '배+을/를 타고 , 보물+을/를 찾아요 .', fridge: '안+이/가 아주 차갑고 , 먹을 것+이/가 많아요 .', dentures: '할머니+이/가 밤+에 물속+에 넣어요 .', melon: '겉+은/는 초록색+이고 , 속+은/는 빨간색+이에요/예요 .', sheep: '이 동물+의 털+로 스웨터+을/를 만들어요 .',
};
export const WHICH = [
  { q: '어느 것+을/를 먹을 수 있어요 ?', yes: 'pizza banana icecream melon noodles bread', no: 'sock toilet bed umbrella hat brush ball book' }, { q: '어느 것+이/가 하늘+을/를 날아요 ?', yes: 'bird plane rocket', no: 'pig cow bed turtle elephant fridge car' }, { q: '어느 것+에서 고약한 냄새+이/가 나요 ?', yes: 'poop sock diaper fart', no: 'flower star icecream moon balloon book' }, { q: '누가 바다+에 살아요 ?', yes: 'shark octopus whale jellyfish crab', no: 'cat horse rabbit monkey cow sheep' }, { q: '어느 것+을/를 입을 수 있어요 ?', yes: 'undies skirt raincoat robe', no: 'cake tree car egg spider broccoli' }, { q: '어느 것+이/가 뜨거워요 ?', yes: 'fire volcano sun', no: 'icecream fridge fish cloud' }, { q: '어느 것+을/를 먹으면 안 돼요 ?', yes: 'sock butt toilet rocket brush', no: 'pizza banana cake noodles bun melon' }, { q: '누가 웃고 , 울고 , 말+도 해요 ?', yes: 'baby grandma princess', no: 'bed cake tree car ball hat' }, { q: '비+이/가 와요 . 뭐+이/가 필요해요 ?', yes: 'umbrella raincoat', no: 'icecream bed noodles cake book' }, { q: '어느 것+이/가 집+보다 커요 ?', yes: 'volcano whale moon', no: 'spider egg sock chicken banana' },
];
