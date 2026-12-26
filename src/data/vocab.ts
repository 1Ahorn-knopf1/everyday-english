/** Word courses (examples are original to this app). Each unit holds a handful of words on one theme. */
import { WORDS } from './content';
import type { Word } from '../lib/types';

export interface Unit { n: string; words: Word[] }
export interface Course { id: string; n: string; sub: string; g: string; tag: string; color: string; units: Unit[] }

const unit = (n: string, rows: string): Unit => ({
  n, words: rows.trim().split('\n').map(l => { const [w, m, e] = l.split('|').map(x => x.trim()); return { id: w, w, m, e }; })
});
const chunk = (ws: Word[], names: string[]): Unit[] => {
  const out: Unit[] = [];
  for (let i = 0; i < ws.length; i += 10) out.push({ n: names[i / 10] ?? `その${i / 10 + 1}`, words: ws.slice(i, i + 10) });
  return out;
};

export const COURSES: Course[] = [
  { id: 'start', n: '入門', sub: 'あいさつ・基本の50語', g: 'レベル別', tag: 'Pre-A1', color: '#ffc933', units: chunk(WORDS.slice(0, 50), ['あいさつ', '基本の動作', '時間と身近なもの', '人・場所・ようす', '気分とひとこと']) },
  { id: 'junior', n: '中学生レベル', sub: '日常会話の土台', g: 'レベル別', tag: 'A1', color: '#a8eccb', units: [
    unit('家での毎日', `
wake up|目を覚ます|I wake up at six every day.
breakfast|朝食|I had toast for breakfast.
brush|みがく|Don't forget to brush your teeth.
leave|出発する|I leave home at eight.
clean|そうじする|I clean my room on Sundays.
wash|洗う|Please wash your hands.
kitchen|台所|My mother is in the kitchen.
turn off|消す|Can you turn off the light?`),
    unit('学校と仕事', `
classmate|同級生|Tom is my classmate.
subject|教科|My favorite subject is math.
practice|練習する|We practice soccer after school.
homework|宿題|I have a lot of homework today.
question|質問|Can I ask you a question?
answer|答え|I don't know the answer.
office|事務所・会社|She goes to the office by bus.
together|いっしょに|Let's have lunch together.`),
    unit('人のようす', `
kind|親切な|Our neighbor is very kind.
shy|内気な|He is a little shy.
strong|強い|She is small but strong.
angry|怒っている|Why are you so angry?
sick|具合が悪い|I was sick yesterday.
excited|わくわくした|The kids are excited about the trip.
careful|注意深い|Be careful with that knife.
popular|人気がある|This song is popular in Japan.`),
    unit('町と交通', `
corner|角|Turn left at the corner.
bridge|橋|We walked across the bridge.
hospital|病院|Is there a hospital near here?
near|近くに|I live near the park.
far|遠い|It's not far from here.
cross|渡る|Let's cross the street here.
get on|(電車などに)乗る|We get on the bus here.
get off|(電車などを)降りる|I get off at the next stop.`),
    unit('よく使う動詞', `
bring|持ってくる|Can you bring your camera?
carry|運ぶ|Let me carry your bag.
find|見つける|I can't find my phone.
lose|なくす|I often lose my keys.
teach|教える|She can teach you the piano.
build|建てる|They want to build a new house.
grow|育てる|We grow tomatoes at home.
break|壊す|Be careful not to break it.`)] },
  { id: 'daily', n: '日常会話ベーシック', sub: '毎日よく使う基本単語', g: 'レベル別', tag: 'A2', color: '#7fd6ff', units: chunk(WORDS.slice(50), []) },
  { id: 'upper', n: '中級から上級へ', sub: '意見や考えをしっかり伝える', g: 'レベル別', tag: 'B1–B2', color: '#d7b8ff', units: [
    unit('意見を言う', `
perspective|視点・見方|Try to see it from her perspective.
assume|(証拠なしに)思い込む|Don't assume that he knows.
obvious|明らかな|The answer was obvious to everyone.
convincing|説得力のある|She made a convincing argument.
controversial|賛否が分かれる|It's a controversial topic.
reluctant|気が進まない|He was reluctant to talk about it.
emphasize|強調する|I want to emphasize one point.
overlook|見落とす|It's easy to overlook small mistakes.`),
    unit('変化と原因', `
gradually|だんだん|The pain gradually went away.
consequence|(行動の)結果|Every choice has a consequence.
affect|影響を与える|Sleep can affect your mood.
decline|減る・衰える|Sales continued to decline last year.
significant|重要な・かなりの|There was a significant change in the plan.
temporary|一時的な|This is only a temporary solution.
inevitable|避けられない|Some delays are inevitable.
trigger|引き起こす|Stress can trigger headaches.`),
    unit('人の性格と行動', `
stubborn|頑固な|My father is really stubborn.
considerate|思いやりのある|It was considerate of you to call.
ambitious|野心的な・意欲的な|She is young and ambitious.
hypocritical|言うこととやることが違う|It would be hypocritical of me to complain.
procrastinate|先延ばしにする|I always procrastinate when I'm busy.
cope with|うまく対処する|How do you cope with stress?
compromise|歩み寄る・妥協する|We had to compromise on the price.
persuade|説得する|I tried to persuade him to stay.`),
    unit('社会と暮らし', `
sustainable|持続可能な|We need a more sustainable way of life.
shortage|不足|There is a shortage of nurses.
wealthy|裕福な|He comes from a wealthy family.
privacy|プライバシー|I care about my privacy online.
crisis|危機|The country is facing a crisis.
volunteer|ボランティアをする|I volunteer at a shelter on weekends.
access|利用する権利・手段|Not everyone has access to clean water.
burden|重荷・負担|I don't want to be a burden.`)] },
  { id: 'phrase', n: '日常会話フレーズ', sub: 'ネイティブがよく使う言い回し', g: '場面別', tag: 'A2–B1', color: '#ff9a85', units: [
    unit('友だちと話す', `
hang out|(気軽に)いっしょに過ごす|Do you want to hang out this weekend?
catch up|近況を話し合う|Let's catch up over coffee.
run into|ばったり会う|I run into her all the time.
show up|現れる・来る|He didn't show up last night.
drop by|ちょっと立ち寄る|Feel free to drop by anytime.
count on|頼りにする|You can count on me.
make it|都合がつく・間に合う|Sorry, I can't make it tonight.
be into|〜にはまっている|I used to be into jazz.`),
    unit('毎日のできごと', `
oversleep|寝坊する|I set two alarms so I don't oversleep.
pick up|迎えに行く・取りに行く|I have to pick up my son at five.
throw away|捨てる|Don't throw away that box.
put off|延期する|Let's put off the party until Friday.
sort out|(問題を)片付ける|I need to sort out this mess.
end up|結局〜になる|We always end up at the same bar.
sleep in|(休日に)遅くまで寝る|I love to sleep in on Sundays.
eat out|外食する|We eat out once a week.`),
    unit('気持ちを伝える', `
can't wait|待ちきれない|I can't wait to see you!
freak out|パニックになる|Don't freak out, but I lost the keys.
cheer up|元気を出す|Cheer up! Things will get better.
let down|がっかりさせる|I don't want to let down my team.
fed up|うんざりした|I'm fed up with this rain.
calm down|落ち着く|Take a deep breath and calm down.
burned out|燃え尽きた|I'm totally burned out from work.
relieved|ほっとした|I was relieved to hear the news.`),
    unit('相づちと返事', `
no way|まさか・ありえない|No way! Are you serious?
fair enough|それもそうだね|Fair enough. Let's do it your way.
it depends|場合による|It depends on the price.
sounds good|いいね|Sounds good. See you at six.
never mind|気にしないで|Never mind, I found it.
I'm in|(参加に)乗った|A road trip? I'm in!
got it|了解・わかった|Got it. I'll be there.
my bad|(軽く)ごめん|My bad, I forgot to call you.`)] },
  { id: 'travel', n: '海外旅行', sub: '空港からトラブルまで', g: '場面別', tag: 'A1–B1', color: '#8fe3d6', units: [
    unit('空港・飛行機', `
boarding pass|搭乗券|May I see your boarding pass?
luggage|荷物|How much luggage do you have?
carry-on|機内持ち込みの|Is this carry-on size?
aisle seat|通路側の席|I'd like an aisle seat, please.
window seat|窓側の席|Can I have a window seat?
gate|搭乗口|Which gate is it?
layover|乗り継ぎの待ち時間|I have a three-hour layover in Chicago.
customs|税関|It took an hour to get through customs.`),
    unit('ホテル', `
check in|チェックインする|Can I check in early?
check out|チェックアウトする|What time do I have to check out?
front desk|フロント|Please call the front desk.
towel|タオル|Could I get an extra towel?
vacancy|空室|Do you have any vacancy tonight?
elevator|エレベーター|Where is the elevator?
key card|カードキー|My key card doesn't work.
leave my bags|荷物を預ける|Can I leave my bags here until three?`),
    unit('レストラン', `
menu|メニュー|Could we see the menu, please?
order|注文する|Are you ready to order?
appetizer|前菜|Let's share an appetizer.
allergic|アレルギーがある|I'm allergic to nuts.
spicy|辛い|Is this dish very spicy?
check|会計・伝票|Can we get the check, please?
tip|チップ|How much should I leave for a tip?
leftovers|食べ残し|Can I get a box for the leftovers?`),
    unit('移動・観光', `
round trip|往復|A round trip to Boston, please.
one-way|片道の|I need a one-way ticket.
platform|(駅の)ホーム|Which platform does it leave from?
transfer|乗り換える|Do I have to transfer?
fare|運賃|How much is the bus fare?
admission|入場料|Is admission free on Sundays?
sightseeing|観光|We went sightseeing in Rome.
downtown|中心街へ・中心街で|How do I get downtown?`),
    unit('買い物・トラブル', `
try on|試着する|Can I try on this jacket?
refund|返金|I'd like a refund, please.
on sale|セール中で|Are these shoes on sale?
stolen|盗まれた|My wallet was stolen.
pharmacy|薬局|Is there a pharmacy nearby?
fever|熱|I have a fever and a headache.
emergency|緊急事態|Call me if there's an emergency.
embassy|大使館|I need to contact the Japanese embassy.`)] },
  { id: 'biz', n: 'ビジネス英語', sub: '会議・メール・電話', g: '場面別', tag: 'B1', color: '#b7c4ff', units: [
    unit('会議', `
agenda|議題|Let's look at today's agenda.
minutes|議事録|Who is taking the minutes?
go over|ざっと確認する|Let's go over the numbers again.
wrap up|(会議などを)終える|We should wrap up by noon.
feedback|意見・感想|Thank you for your feedback.
deadline|締め切り|The deadline is next Friday.
priority|優先事項|Quality is our top priority.
follow up|(あとで)確認の連絡をする|I'll follow up by email.`),
    unit('メール', `
attach|添付する|I forgot to attach the file.
regarding|〜に関して|I'm writing regarding your order.
confirm|確認する|Could you confirm the date?
at your convenience|ご都合のよいときに|Please reply at your convenience.
inquiry|問い合わせ|Thank you for your inquiry.
forward|転送する|I'll forward the message to her.
as soon as possible|できるだけ早く|Please call me as soon as possible.
update|最新の情報・報告|Can you send me an update?`),
    unit('電話・日程', `
hold on|(電話を切らずに)待つ|Could you hold on a second?
put you through|(電話を)おつなぎする|I'll put you through to Mr. Lee.
reach|連絡がつく|You can reach me at this number.
reschedule|日程を変更する|Can we reschedule the meeting?
postpone|延期する(ビジネス)|We decided to postpone the launch.
tentative|仮の|This is just a tentative plan.
time slot|時間の枠|Is there another time slot on Monday?
in charge of|〜を担当して|Who is in charge of sales?`),
    unit('取引・お金', `
quote|見積もり|Could you send us a quote?
invoice|請求書|The invoice is due this month.
negotiate|交渉する|We need to negotiate the price.
budget|予算|That's over our budget.
contract|契約書|Please sign the contract.
supplier|仕入れ先|We're looking for a new supplier.
revenue|収益|Our revenue went up by ten percent.
estimate|見積もる・推定する|It's hard to estimate the cost.`),
    unit('チームで働く', `
colleague|同僚|I asked a colleague for help.
take over|引き継ぐ|Emma will take over the project.
delegate|(仕事を)任せる|Good managers delegate well.
workload|仕事量|My workload is heavy this week.
on the same page|認識が一致して|Let's make sure we're on the same page.
hire|雇う|We plan to hire two engineers.
promotion|昇進|Congratulations on your promotion!
overtime|残業|I worked overtime yesterday.`)] },
  { id: 'native', n: 'ネイティブ表現', sub: 'イディオムで一歩先へ', g: '場面別', tag: 'B2', color: '#ffb3cf', units: [
    unit('会話で光るイディオム', `
piece of cake|とても簡単なこと|The test was a piece of cake.
break the ice|場をなごませる|He told a joke to break the ice.
under the weather|体調がすぐれない|I'm feeling a little under the weather.
once in a blue moon|ごくまれに|I eat fast food once in a blue moon.
hit the sack|寝る|I'm exhausted. Time to hit the sack.
cost an arm and a leg|とても高くつく|New phones cost an arm and a leg.
spill the beans|秘密をばらす|Come on, spill the beans!
on the fence|決めかねて|I'm still on the fence about moving.`),
    unit('仕事でも使うイディオム', `
call it a day|(仕事を)切り上げる|I'm tired. Let's call it a day.
get the ball rolling|物事を始める|Let's get the ball rolling.
cut corners|手を抜く|We can't cut corners on safety.
think outside the box|型にはまらずに考える|We need to think outside the box.
back to square one|振り出しに戻って|The plan failed, so we're back to square one.
ballpark figure|おおよその数字|Can you give me a ballpark figure?
in the long run|長い目で見れば|It will save money in the long run.
play it by ear|(状況を見て)その場で決める|Let's just play it by ear.`)] }
];

/** For the level check, easiest course first. */
export const LEVEL_ORDER = ['start', 'junior', 'daily', 'travel', 'biz', 'upper'];
