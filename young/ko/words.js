// Everything that can be said in the picture stories, in Korean. A + ties a particle to the word before it (see ../../story/lang/ko/).
import * as lang from '../../story/lang/ko/index.js';
export const phrase = (t) => lang.parse(t);
export const WHO = { king: '왕', pig: '돼지', dino: '공룡', grandma: '할머니', princess: '공주', baby: '아기', pirate: '해적', robot: '로봇', elephant: '코끼리', octopus: '문어', mermaid: '인어', teacher: '선생님', doctor: '의사', mom: '엄마', chicken: '닭', turtle: '거북이', cat: '고양이', dog: '강아지', rabbit: '토끼', monkey: '원숭이', panda: '판다', duck: '오리', frog: '개구리', cow: '젖소', sheep: '양', horse: '말', shark: '상어', jellyfish: '해파리', crab: '꽃게', dolphin: '돌고래', whale: '고래', starfish: '불가사리', seahorse: '해마', lobster: '바닷가재' };
export const WHERE = { moon: '달', toilet: '변기 속', school: '학교', sea: '바다', tree: '나무 위', bed: '침대 위', train: '기차 안', hill: '산 위', gramhead: '할머니 머리 위', car: '자동차 안', bath: '욕조 안', volcano: '화산 위', castle: '성', cloud: '구름 위', fridge: '냉장고 안', slide: '미끄럼틀 위', rocket: '로켓 위', cake: '케이크 위', grass: '풀밭', bigfoot: '코끼리 등 위' };
// The number says whether it takes a thing. {x} is where the thing goes in the sentence.
export const DOES = { eat: ['{x}+을/를 먹어요', 1], fart: ['커다란 방귀+을/를 뀌어요'], dance: ['춤+을/를 춰요'], head: ['{x}+을/를 머리 위+에 올려요', 1], sing: ['큰 소리+로 노래해요'], turn: ['{x}+으로/로 변해요', 1], cry: ['엉엉 울어요'], kiss: ['{x}+에 뽀뽀해요', 1], fly: ['훨훨 날아다녀요'], throw: ['{x}+을/를 던져요', 1], sleep: ['쿨쿨 잠+을/를 자요'], poop: ['똥+을/를 싸요'], laugh: ['하하 웃어요'], wear: ['{x}+을/를 몸+에 걸쳐요', 1], sneeze: ['크게 재채기+을/를 해요'], burp: ['꺼억 트림+을/를 해요'], jump: ['폴짝폴짝 뛰어요'], spin: ['빙글빙글 돌아요'], fall: ['꽈당 넘어져요'], hug: ['{x}+을/를 꼭 안아요', 1], wash: ['{x}+을/를 씻어요', 1], ride: ['{x}+을/를 타고 가요', 1], chase: ['{x}+을/를 쫓아가요', 1], swim: ['수영+을/를 해요'] };
export const SHORT = { eat: '먹어요', fart: '방귀+을/를 뀌어요', dance: '춤+을/를 춰요', head: '머리 위+에 올려요', sing: '노래해요', turn: '변해요', cry: '울어요', kiss: '뽀뽀해요', fly: '날아다녀요', throw: '던져요', sleep: '잠+을/를 자요', poop: '똥+을/를 싸요', laugh: '웃어요', wear: '몸+에 걸쳐요', sneeze: '재채기+을/를 해요', burp: '트림+을/를 해요', jump: '뛰어요', spin: '빙글빙글 돌아요', fall: '넘어져요', hug: '안아요', wash: '씻어요', ride: '타고 가요', chase: '쫓아가요', swim: '수영+을/를 해요' };
export const THING = { poop: '똥 한 덩어리', sock: '냄새나는 양말', booger: '커다란 코딱지', fish: '물고기 한 마리', undies: '커다란 팬티', cake: '커다란 케이크', melon: '커다란 수박', dentures: '할머니 틀니', toilet: '변기', chili: '고추 백 개', bun: '만두', tofu: '취두부', noodles: '국수 한 그릇', diaper: '냄새나는 기저귀', butt: '커다란 엉덩이', flower: '꽃 한 송이', rainbow: '무지개', rocket: '로켓', skirt: '치마', money: '많은 돈', chicken: '닭 한 마리', heart: '하트', icecream: '아이스크림', banana: '바나나', egg: '달걀', pizza: '피자 한 조각', balloon: '풍선', hat: '모자', umbrella: '우산', broccoli: '브로콜리', brush: '칫솔', spider: '거미', ball: '공', lollipop: '막대사탕', robe: '왕+의 옷', star: '별', bread: '빵', paper: '휴지', snot: '콧물', book: '책', bed: '침대', plane: '비행기' };
const START = ['오늘'], NEXT = ['그리고', '갑자기', '조금 뒤+에', '그런데', '밤+에'];
export const ASK = { who: '누가 왔어요 ?', where: '어디+에 있어요 ?', friend: '누구+랑 같이 있어요 ?', does: '뭘 해요 ?', thing: '뭐+이에요/예요 ?' };
export const SETS = { who: WHO, friend: { none: '아무도 없어요', ...WHO }, where: WHERE, does: SHORT, thing: THING };
export const openers = (i) => (i ? NEXT[(i - 1) % NEXT.length] : START[0]);
const deed = (p) => DOES[p.does][0].replace('{x}', THING[p.thing] || '');
export const sentence = (p, i = 0) => phrase(`${openers(i)} ${p.friend ? `${WHO[p.who]}+과/와 ${WHO[p.friend]}+이/가 함께` : `${WHO[p.who]}+이/가`}${p.where ? ` ${WHERE[p.where]}+에서` : ''} ${deed(p)} !`);
export const about = (p) => phrase(`누가${p.where ? ` ${WHERE[p.where]}+에서` : ''} ${deed(p)} ?`);
export const needs = (does) => !!DOES[does]?.[1];
export const QUIZ = {
  cake: { who: '오늘+은/는 누구 생일+이에요/예요 ?', adj: '어떤 케이크+을/를 만들었어요 ?', in: '케이크 안+에 뭐+이/가 있어요 ?', react: '{who}+이/가 한 입 먹었어요 . 어떻게 됐어요 ?', place: '케이크+은/는 화+이/가 나서 어디+로 날아갔어요 ?', best: '어떤 생일+이에요/예요 ?' },
  loo: { who: '밤+에 누가 화장실+에 가고 싶었어요 ?', what: '변기 안+에 뭐+이/가 있었어요 ?', eat: '{what}+은/는 뭘 먹고 싶어요 ?', act: '{who}+은/는 너무 무서워서 어떻게 했어요 ?', turn: '펑 ! 변기+이/가 뭐+로 변했어요 ?', place: '{who}+은/는 날마다 어디+에서 볼일+을/를 봐요 ?' },
  lava: { who: '누가 아주 많이 먹었어요 ?', food: '{who}+은/는 뭘 먹었어요 ?', adj: '{who} 엉덩이+이/가 어떻게 됐어요 ?', out: '엉덩이+에서 뭐+이/가 튀어나왔어요 ?', place: '커다란 방귀+이/가 해적+을/를 어디+로 날려 버렸어요 ?', wear: '의사+은/는 뭘 입으래요 ?', use: '{who}+의 엉덩이+으로/로 뭘 해요 ?' },
  hunt: { who: '누가 보물+을/를 찾으러 가요 ?', ride: '{who}+은/는 뭘 타고 가요 ?', rain: '비+이/가 와요 . 그런데 뭐+이/가 내려요 ?', smell: '해적+에게서 무슨 냄새+이/가 나요 ?', task: '해적+은/는 뭘 하래요 ?', loot: '보물 상자 안+에 뭐+이/가 있어요 ?', keep: '{who}+은/는 그것+을/를 어떻게 했어요 ?' },
};
export const quiz = (play, slot, pick) => phrase(QUIZ[play][slot].replace(/\{(\w+)\}/g, (_, k) => (pick[k] === 'poop' ? '똥' : WHO[pick[k]])));
// The words of the eight tales. title, and then for each page what the storyteller asks and what she says.
export const TALE = {
  egg: { title: '커다란 알',
    who: ['누가 커다란 알+을/를 찾았어요 ?', '{who}+이/가 아주 커다란 알+을/를 찾았어요 !'],
    where: ['알+이/가 도망갔어요 ! 어디+로 갔어요 ?', '알+이/가 {where}+으로/로 도망갔어요 !'],
    in: ['알 속+에 뭐+이/가 있어요 ?', '빠직 ! 알 속+에 {in}+이/가 있어요 !'],
    eat: ['뭘 먹고 싶어요 ?', '{in}+이/가 말했어요 : “ {eat}+을/를 먹고 싶어 ! ”'],
    do: ['마지막+에 둘+은/는 같이 뭘 해요 ?', '마지막+에 {who}+과/와 {in}+이/가 같이 {do} !'],
  },
  smell: { title: '누가 방귀+을/를 뀌었어요 ?',
    where: ['어디+에서 냄새+이/가 나요 ?', '{where}+에서 고약한 냄새+이/가 나요 ! 누가 방귀+을/를 뀌었어요 ?'],
    a: ['누구+이에요/예요 ?', '{a}+이/가 말했어요 : “ 난 아니야 ! ”'],
    b: ['{a}+이/가 아니에요 . 그럼 누구+이에요/예요 ?', '{b}+이/가 말했어요 : “ 나+도 아니야 ! ”'],
    c: ['도대체 누구+이에요/예요 ?', '{c}+이/가 웃으면서 말했어요 : “ 바로 나야 ! ”'],
    end: ['모두 어떻게 해요 ?', '마지막+에 모두 같이 {end} !'],
  },
  gift: { title: '엄마 선물',
    who: ['누가 엄마+에게 선물+을/를 줘요 ?', '{who}+이/가 엄마+에게 선물+을/를 줘요 .'],
    thing: ['선물+은/는 뭐+이에요/예요 ?', '선물+은/는 {thing}+이에요/예요 !'],
    does: ['엄마+은/는 선물+을/를 어떻게 했어요 ?', '엄마+은/는 {does} !'],
    feel: ['그다음+에 엄마+은/는 어떻게 했어요 ?', '그리고 엄마+은/는 {feel} !'],
    where: ['둘+은/는 같이 어디+로 가요 ?', '마지막+에 둘+은/는 같이 {where}+으로/로 가요 !'],
  },
  race: { title: '달리기 시합',
    a: ['누가 달리기 시합+을/를 해요 ?', '{a}+이/가 달리기 시합+을/를 해요 !'],
    b: ['{a}+은/는 누구+랑 시합해요 ?', '{a}+과/와 {b}+이/가 시합해요 !'],
    ride: ['{a}+은/는 뭘 타요 ?', '{a}+은/는 {ride}+을/를 타요 !'],
    ride2: ['{b}+은/는 뭘 타요 ?', '{b}+은/는 {ride2}+을/를 타요 !'],
    win: ['누가 이겼어요 ?', '마지막+에 {win}+이/가 이겼어요 !'],
  },
  tummy: { title: '배+이/가 아파요',
    who: ['누가 배+이/가 아파요 ?', '{who}+은/는 배+이/가 아파요 .'],
    thing: ['배 속+에 뭐+이/가 있어요 ?', '의사+이/가 말했어요 : “ 배 속+에 {thing}+이/가 있어요 ! ”'],
    cure: ['어떻게 하면 좋을까요 ?', '{who}+은/는 {cure} !'],
    where: ['어디+로 날아갔어요 ?', '펑 ! {thing}+이/가 {where}+으로/로 날아갔어요 !'],
    feel: ['의사+은/는 어떻게 했어요 ?', '의사+은/는 {feel} !'],
  },
  hide: { title: '숨바꼭질',
    who: ['누가 숨었어요 ?', '{who}+이/가 숨었어요 .'],
    where: ['어디+에 숨었어요 ?', '{who}+은/는 {where}+에 숨었어요 ! 쉿 !'],
    b: ['누가 {who}+을/를 찾으러 와요 ?', '{b}+이/가 {who}+을/를 찾으러 와요 .'],
    thing: ['{b}+은/는 뭘 찾았어요 ?', '그런데 {b}+은/는 {thing}+을/를 찾았어요 !'],
    do: ['마지막+에 둘+은/는 뭘 해요 ?', '마지막+에 {who}+과/와 {b}+은/는 같이 {do} !'],
  },
  rainy: { title: '비+이/가 와요',
    who: ['누가 밖+에 있어요 ?', '{who}+이/가 밖+에서 춤+을/를 춰요 .'],
    rain: ['비+이/가 와요 ! 그런데 뭐+이/가 내려요 ?', '비+이/가 와요 ! 그런데 하늘+에서 {rain}+이/가 내려요 !'],
    hat: ['{who}+은/는 머리 위+에 뭘 올려요 ?', '{who}+은/는 머리 위+에 {hat}+을/를 올려요 .'],
    friend: ['누가 왔어요 ?', '{friend}+도 왔어요 . 그리고 {rain}+을/를 먹어요 !'],
    do: ['이제 둘+은/는 뭘 해요 ?', '마지막+에 {who}+과/와 {friend}+은/는 같이 {do} !'],
  },
  night: { title: '잠+이/가 안 와요',
    who: ['누가 잠+이/가 안 와요 ?', '밤+에 {who}+은/는 잠+이/가 안 와요 .'],
    thing: ['침대 위+에 뭐+이/가 있어요 ?', '침대 위+에 {thing}+이/가 있어요 !'],
    where: ['그것+을/를 어디+로 던졌어요 ?', '{who}+은/는 그것+을/를 {where}+으로/로 던졌어요 !'],
    do: ['{who}+은/는 뭘 해요 ?', '그런데 {who}+은/는 아직+도 {do} !'],
    dream: ['마지막+에 {who}+은/는 무슨 꿈+을/를 꿔요 ?', '마지막+에 {who}+은/는 잠+이/가 들어서 {dream} 꿈+을/를 꿔요 .'],
  },
};
export const IT = { eat: '선물+을/를 먹어 버렸어요', head: '선물+을/를 머리 위+에 올렸어요', wear: '선물+을/를 몸+에 걸쳤어요', kiss: '선물+에 뽀뽀했어요', throw: '선물+을/를 던져 버렸어요', hug: '선물+을/를 꼭 안았어요', ride: '선물+을/를 타고 갔어요' };
export const FEEL = { laugh: '하하 웃었어요', cry: '엉엉 울었어요', dance: '춤+을/를 췄어요', sleep: '잠+이/가 들었어요', jump: '폴짝폴짝 뛰었어요', fall: '꽈당 넘어졌어요' };
export const CURE = { fart: '커다란 방귀+을/를 뀌었어요', burp: '꺼억 트림+을/를 했어요', sneeze: '크게 재채기+을/를 했어요', laugh: '하하 웃었어요', jump: '폴짝폴짝 뛰었어요', poop: '똥+을/를 쌌어요' };
export const HATCH = { dino: '아기 공룡', chicken: '병아리', dragon: '아기 용', robot: '꼬마 로봇', baby: '아기', poop: '똥', octopus: '아기 문어', frog: '개구리' };
export const FALLS = { sock: '냄새나는 양말', noodles: '국수', fish: '물고기', icecream: '아이스크림', booger: '코딱지', heart: '하트', banana: '바나나', star: '별' }, POOP = '똥';
/* ---------- what the storyteller says in the listening and reading games, and at the shelf ---------- */
export const LINES = {
  riddle: (t) => `${t} 뭘까요 ?`, both: (who, does) => `${who}+이/가 ${does} . 어느 그림+이에요/예요 ?`, did: (who, does) => `${who}+이/가 ${does} !`, where: (at) => `누가 ${at}+에 있어요 ?`, there: (who, at) => `${who}+은/는 ${at}+에 있어요 !`,
  heard: '정말 잘 들었어요 !', great: '정말 최고+이에요/예요 !', mine: '내 이야기', read: '글자+을/를 읽어 봐요 !', ear: '잘 듣고 맞혀 봐요 !', choose: '뭐 하고 놀까요 ?', letter: '글',
};
export const NAMES = { car: '자동차', tree: '나무', cloud: '구름', moon: '달', sun: '해', fridge: '냉장고', hill: '산', bird: '새', diaper: '기저귀', fart: '방귀', raincoat: '비옷', fire: '불', volcano: '화산' };
