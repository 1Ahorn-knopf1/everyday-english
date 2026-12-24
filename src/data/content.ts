// Learning content (original to this app).
import type { Word, Level, ListenItem, SpeakItem, Scenario, Rule, GrammarItem } from '../lib/types';

export const WORDS: Word[] = [
 {
  "id": "hello",
  "w": "hello",
  "m": "こんにちは",
  "e": "Hello, I'm Ken."
 },
 {
  "id": "thank you",
  "w": "thank you",
  "m": "ありがとう",
  "e": "Thank you very much."
 },
 {
  "id": "please",
  "w": "please",
  "m": "お願いします",
  "e": "Coffee, please."
 },
 {
  "id": "sorry",
  "w": "sorry",
  "m": "ごめんなさい",
  "e": "I'm sorry."
 },
 {
  "id": "excuse me",
  "w": "excuse me",
  "m": "すみません",
  "e": "Excuse me, where is the station?"
 },
 {
  "id": "yes",
  "w": "yes",
  "m": "はい",
  "e": "Yes, I do."
 },
 {
  "id": "no",
  "w": "no",
  "m": "いいえ",
  "e": "No, thank you."
 },
 {
  "id": "name",
  "w": "name",
  "m": "名前",
  "e": "My name is Ken."
 },
 {
  "id": "eat",
  "w": "eat",
  "m": "食べる",
  "e": "I eat rice every day."
 },
 {
  "id": "drink",
  "w": "drink",
  "m": "飲む",
  "e": "I drink coffee in the morning."
 },
 {
  "id": "go",
  "w": "go",
  "m": "行く",
  "e": "I go to work by train."
 },
 {
  "id": "come",
  "w": "come",
  "m": "来る",
  "e": "Come here, please."
 },
 {
  "id": "like",
  "w": "like",
  "m": "好き",
  "e": "I like music."
 },
 {
  "id": "want",
  "w": "want",
  "m": "ほしい",
  "e": "I want a new phone."
 },
 {
  "id": "have",
  "w": "have",
  "m": "持っている",
  "e": "I have a dog."
 },
 {
  "id": "see",
  "w": "see",
  "m": "見る・会う",
  "e": "See you tomorrow."
 },
 {
  "id": "buy",
  "w": "buy",
  "m": "買う",
  "e": "I want to buy this."
 },
 {
  "id": "help",
  "w": "help",
  "m": "助ける",
  "e": "Can you help me?"
 },
 {
  "id": "open",
  "w": "open",
  "m": "開ける・開いている",
  "e": "The shop is open."
 },
 {
  "id": "close",
  "w": "close",
  "m": "閉める",
  "e": "Please close the door."
 },
 {
  "id": "today",
  "w": "today",
  "m": "今日",
  "e": "It's hot today."
 },
 {
  "id": "tomorrow",
  "w": "tomorrow",
  "m": "明日",
  "e": "See you tomorrow."
 },
 {
  "id": "yesterday",
  "w": "yesterday",
  "m": "昨日",
  "e": "I was busy yesterday."
 },
 {
  "id": "morning",
  "w": "morning",
  "m": "朝",
  "e": "Good morning!"
 },
 {
  "id": "night",
  "w": "night",
  "m": "夜",
  "e": "Good night."
 },
 {
  "id": "water",
  "w": "water",
  "m": "水",
  "e": "Water, please."
 },
 {
  "id": "food",
  "w": "food",
  "m": "食べ物",
  "e": "I like Japanese food."
 },
 {
  "id": "money",
  "w": "money",
  "m": "お金",
  "e": "I don't have much money."
 },
 {
  "id": "family",
  "w": "family",
  "m": "家族",
  "e": "I love my family."
 },
 {
  "id": "friend",
  "w": "friend",
  "m": "友だち",
  "e": "She is my friend."
 },
 {
  "id": "house",
  "w": "house",
  "m": "家",
  "e": "This is my house."
 },
 {
  "id": "station",
  "w": "station",
  "m": "駅",
  "e": "Where is the station?"
 },
 {
  "id": "work",
  "w": "work",
  "m": "仕事・働く",
  "e": "I work in Tokyo."
 },
 {
  "id": "train",
  "w": "train",
  "m": "電車",
  "e": "The train is late."
 },
 {
  "id": "time",
  "w": "time",
  "m": "時間",
  "e": "What time is it?"
 },
 {
  "id": "big",
  "w": "big",
  "m": "大きい",
  "e": "This is a big city."
 },
 {
  "id": "small",
  "w": "small",
  "m": "小さい",
  "e": "I have a small car."
 },
 {
  "id": "good",
  "w": "good",
  "m": "よい",
  "e": "That's good!"
 },
 {
  "id": "hot",
  "w": "hot",
  "m": "暑い・熱い",
  "e": "It's very hot."
 },
 {
  "id": "cold",
  "w": "cold",
  "m": "寒い・冷たい",
  "e": "It's cold today."
 },
 {
  "id": "happy",
  "w": "happy",
  "m": "うれしい",
  "e": "I'm happy to see you."
 },
 {
  "id": "busy",
  "w": "busy",
  "m": "忙しい",
  "e": "I'm busy now."
 },
 {
  "id": "hungry",
  "w": "hungry",
  "m": "おなかがすいた",
  "e": "I'm hungry."
 },
 {
  "id": "tired",
  "w": "tired",
  "m": "疲れた",
  "e": "I'm so tired today."
 },
 {
  "id": "cheap",
  "w": "cheap",
  "m": "安い",
  "e": "This is cheap."
 },
 {
  "id": "again",
  "w": "again",
  "m": "もう一度",
  "e": "Please say that again."
 },
 {
  "id": "slowly",
  "w": "slowly",
  "m": "ゆっくり",
  "e": "Please speak slowly."
 },
 {
  "id": "here",
  "w": "here",
  "m": "ここ",
  "e": "Come here."
 },
 {
  "id": "where",
  "w": "where",
  "m": "どこ",
  "e": "Where are you from?"
 },
 {
  "id": "how much",
  "w": "how much",
  "m": "いくら",
  "e": "How much is this?"
 },
 {
  "id": "appointment",
  "w": "appointment",
  "m": "予約・約束",
  "e": "I have a dentist appointment tomorrow."
 },
 {
  "id": "available",
  "w": "available",
  "m": "空いている・利用できる",
  "e": "Are you available this weekend?"
 },
 {
  "id": "borrow",
  "w": "borrow",
  "m": "借りる",
  "e": "Can I borrow your pen?"
 },
 {
  "id": "convenient",
  "w": "convenient",
  "m": "便利な・都合がいい",
  "e": "What time is convenient for you?"
 },
 {
  "id": "decide",
  "w": "decide",
  "m": "決める",
  "e": "I can't decide what to eat."
 },
 {
  "id": "delicious",
  "w": "delicious",
  "m": "とてもおいしい",
  "e": "This soup is delicious."
 },
 {
  "id": "expensive",
  "w": "expensive",
  "m": "値段が高い",
  "e": "This bag is too expensive."
 },
 {
  "id": "explain",
  "w": "explain",
  "m": "説明する",
  "e": "Could you explain that again?"
 },
 {
  "id": "forget",
  "w": "forget",
  "m": "忘れる",
  "e": "Don't forget your umbrella."
 },
 {
  "id": "improve",
  "w": "improve",
  "m": "上達する・改善する",
  "e": "I want to improve my English."
 },
 {
  "id": "invite",
  "w": "invite",
  "m": "招待する",
  "e": "She invited me to her party."
 },
 {
  "id": "journey",
  "w": "journey",
  "m": "旅",
  "e": "It was a long journey."
 },
 {
  "id": "knowledge",
  "w": "knowledge",
  "m": "知識",
  "e": "He has a lot of knowledge about cars."
 },
 {
  "id": "library",
  "w": "library",
  "m": "図書館",
  "e": "I study at the library."
 },
 {
  "id": "manage",
  "w": "manage",
  "m": "なんとかやり遂げる",
  "e": "I managed to finish on time."
 },
 {
  "id": "necessary",
  "w": "necessary",
  "m": "必要な",
  "e": "Is it necessary to book a table?"
 },
 {
  "id": "opportunity",
  "w": "opportunity",
  "m": "機会",
  "e": "This is a great opportunity."
 },
 {
  "id": "prefer",
  "w": "prefer",
  "m": "〜のほうを好む",
  "e": "I prefer tea to coffee."
 },
 {
  "id": "quiet",
  "w": "quiet",
  "m": "静かな",
  "e": "The room was very quiet."
 },
 {
  "id": "receipt",
  "w": "receipt",
  "m": "レシート",
  "e": "Can I have a receipt, please?"
 },
 {
  "id": "recommend",
  "w": "recommend",
  "m": "すすめる",
  "e": "Can you recommend a good restaurant?"
 },
 {
  "id": "remember",
  "w": "remember",
  "m": "覚えている",
  "e": "I remember his face."
 },
 {
  "id": "schedule",
  "w": "schedule",
  "m": "予定",
  "e": "My schedule is full this week."
 },
 {
  "id": "suggest",
  "w": "suggest",
  "m": "提案する",
  "e": "I suggest we leave early."
 },
 {
  "id": "usually",
  "w": "usually",
  "m": "ふだんは",
  "e": "I usually get up at seven."
 },
 {
  "id": "vacation",
  "w": "vacation",
  "m": "休暇",
  "e": "We went to Hawaii on vacation."
 },
 {
  "id": "weather",
  "w": "weather",
  "m": "天気",
  "e": "The weather is nice today."
 },
 {
  "id": "worry",
  "w": "worry",
  "m": "心配する",
  "e": "Don't worry about it."
 },
 {
  "id": "actually",
  "w": "actually",
  "m": "実は",
  "e": "Actually, I've never been there."
 },
 {
  "id": "afford",
  "w": "afford",
  "m": "〜する余裕がある",
  "e": "I can't afford a new car."
 },
 {
  "id": "agree",
  "w": "agree",
  "m": "賛成する",
  "e": "I agree with you."
 },
 {
  "id": "arrive",
  "w": "arrive",
  "m": "到着する",
  "e": "What time does the train arrive?"
 },
 {
  "id": "avoid",
  "w": "avoid",
  "m": "避ける",
  "e": "Try to avoid sugar."
 },
 {
  "id": "believe",
  "w": "believe",
  "m": "信じる",
  "e": "I can't believe it!"
 },
 {
  "id": "celebrate",
  "w": "celebrate",
  "m": "祝う",
  "e": "Let's celebrate your birthday."
 },
 {
  "id": "choose",
  "w": "choose",
  "m": "選ぶ",
  "e": "You can choose any color."
 },
 {
  "id": "comfortable",
  "w": "comfortable",
  "m": "快適な",
  "e": "These shoes are comfortable."
 },
 {
  "id": "compare",
  "w": "compare",
  "m": "比べる",
  "e": "Don't compare yourself to others."
 },
 {
  "id": "complain",
  "w": "complain",
  "m": "文句を言う",
  "e": "He always complains about work."
 },
 {
  "id": "confident",
  "w": "confident",
  "m": "自信がある",
  "e": "I feel confident today."
 },
 {
  "id": "crowded",
  "w": "crowded",
  "m": "混んでいる",
  "e": "The train was crowded."
 },
 {
  "id": "customer",
  "w": "customer",
  "m": "客",
  "e": "The customer is always right."
 },
 {
  "id": "deliver",
  "w": "deliver",
  "m": "配達する",
  "e": "They deliver pizza until midnight."
 },
 {
  "id": "depend",
  "w": "depend",
  "m": "〜次第である",
  "e": "It depends on the weather."
 },
 {
  "id": "describe",
  "w": "describe",
  "m": "説明する・描写する",
  "e": "Can you describe the man?"
 },
 {
  "id": "difference",
  "w": "difference",
  "m": "違い",
  "e": "What's the difference?"
 },
 {
  "id": "disappointed",
  "w": "disappointed",
  "m": "がっかりした",
  "e": "I was disappointed with the movie."
 },
 {
  "id": "earn",
  "w": "earn",
  "m": "稼ぐ",
  "e": "She earns a lot of money."
 },
 {
  "id": "efficient",
  "w": "efficient",
  "m": "効率的な",
  "e": "This is a more efficient way."
 },
 {
  "id": "embarrassed",
  "w": "embarrassed",
  "m": "恥ずかしい",
  "e": "I was so embarrassed."
 },
 {
  "id": "encourage",
  "w": "encourage",
  "m": "励ます",
  "e": "My teacher encouraged me."
 },
 {
  "id": "enough",
  "w": "enough",
  "m": "十分な",
  "e": "Do we have enough time?"
 },
 {
  "id": "especially",
  "w": "especially",
  "m": "特に",
  "e": "I love fruit, especially apples."
 },
 {
  "id": "exhausted",
  "w": "exhausted",
  "m": "へとへとの",
  "e": "I'm exhausted after work."
 },
 {
  "id": "experience",
  "w": "experience",
  "m": "経験",
  "e": "It was a great experience."
 },
 {
  "id": "familiar",
  "w": "familiar",
  "m": "よく知っている・見覚えのある",
  "e": "This song sounds familiar."
 },
 {
  "id": "figure out",
  "w": "figure out",
  "m": "わかる・解決する",
  "e": "I can't figure out this problem."
 },
 {
  "id": "finally",
  "w": "finally",
  "m": "ついに",
  "e": "We finally got home."
 },
 {
  "id": "grateful",
  "w": "grateful",
  "m": "感謝している",
  "e": "I'm grateful for your help."
 },
 {
  "id": "habit",
  "w": "habit",
  "m": "習慣",
  "e": "Reading is a good habit."
 },
 {
  "id": "hesitate",
  "w": "hesitate",
  "m": "ためらう",
  "e": "Don't hesitate to ask."
 },
 {
  "id": "honest",
  "w": "honest",
  "m": "正直な",
  "e": "To be honest, I don't like it."
 },
 {
  "id": "immediately",
  "w": "immediately",
  "m": "すぐに",
  "e": "Please call me immediately."
 },
 {
  "id": "impressed",
  "w": "impressed",
  "m": "感心した",
  "e": "I was impressed by her speech."
 },
 {
  "id": "include",
  "w": "include",
  "m": "含む",
  "e": "Does the price include tax?"
 },
 {
  "id": "instead",
  "w": "instead",
  "m": "その代わりに",
  "e": "Let's walk instead."
 },
 {
  "id": "introduce",
  "w": "introduce",
  "m": "紹介する",
  "e": "Let me introduce myself."
 },
 {
  "id": "nervous",
  "w": "nervous",
  "m": "緊張した",
  "e": "I'm nervous about the interview."
 },
 {
  "id": "notice",
  "w": "notice",
  "m": "気づく",
  "e": "Did you notice anything strange?"
 },
 {
  "id": "offer",
  "w": "offer",
  "m": "申し出る",
  "e": "He offered to help me."
 },
 {
  "id": "ordinary",
  "w": "ordinary",
  "m": "ふつうの",
  "e": "It was just an ordinary day."
 },
 {
  "id": "patient",
  "w": "patient",
  "m": "我慢強い",
  "e": "Please be patient."
 },
 {
  "id": "polite",
  "w": "polite",
  "m": "礼儀正しい",
  "e": "She is very polite."
 },
 {
  "id": "probably",
  "w": "probably",
  "m": "たぶん",
  "e": "It will probably rain."
 },
 {
  "id": "promise",
  "w": "promise",
  "m": "約束する",
  "e": "I promise I'll call you."
 },
 {
  "id": "quite",
  "w": "quite",
  "m": "かなり",
  "e": "It's quite cold today."
 },
 {
  "id": "realize",
  "w": "realize",
  "m": "気づく・実感する",
  "e": "I didn't realize it was so late."
 },
 {
  "id": "reasonable",
  "w": "reasonable",
  "m": "手頃な・妥当な",
  "e": "The price is reasonable."
 },
 {
  "id": "relax",
  "w": "relax",
  "m": "くつろぐ",
  "e": "Just relax and enjoy."
 },
 {
  "id": "reply",
  "w": "reply",
  "m": "返事をする",
  "e": "Please reply to my email."
 },
 {
  "id": "request",
  "w": "request",
  "m": "お願い・依頼",
  "e": "I have a small request."
 },
 {
  "id": "reservation",
  "w": "reservation",
  "m": "予約",
  "e": "I have a reservation for two."
 },
 {
  "id": "responsible",
  "w": "responsible",
  "m": "責任がある",
  "e": "Who is responsible for this?"
 },
 {
  "id": "rude",
  "w": "rude",
  "m": "失礼な",
  "e": "It's rude to interrupt."
 },
 {
  "id": "satisfied",
  "w": "satisfied",
  "m": "満足した",
  "e": "Are you satisfied with the result?"
 },
 {
  "id": "seem",
  "w": "seem",
  "m": "〜のようだ",
  "e": "You seem tired."
 },
 {
  "id": "share",
  "w": "share",
  "m": "共有する・分ける",
  "e": "Let's share this pizza."
 },
 {
  "id": "similar",
  "w": "similar",
  "m": "似ている",
  "e": "Our ideas are similar."
 },
 {
  "id": "spend",
  "w": "spend",
  "m": "過ごす・費やす",
  "e": "I spend a lot on books."
 },
 {
  "id": "stranger",
  "w": "stranger",
  "m": "知らない人",
  "e": "Don't talk to strangers."
 },
 {
  "id": "succeed",
  "w": "succeed",
  "m": "成功する",
  "e": "You will succeed if you try."
 },
 {
  "id": "surprised",
  "w": "surprised",
  "m": "驚いた",
  "e": "I was surprised to see him."
 },
 {
  "id": "temperature",
  "w": "temperature",
  "m": "温度・気温",
  "e": "The temperature dropped tonight."
 },
 {
  "id": "traffic",
  "w": "traffic",
  "m": "交通量・渋滞",
  "e": "The traffic was terrible."
 },
 {
  "id": "uncomfortable",
  "w": "uncomfortable",
  "m": "居心地が悪い",
  "e": "I feel uncomfortable here."
 },
 {
  "id": "unfortunately",
  "w": "unfortunately",
  "m": "残念ながら",
  "e": "Unfortunately, the shop was closed."
 },
 {
  "id": "valuable",
  "w": "valuable",
  "m": "貴重な",
  "e": "Time is valuable."
 },
 {
  "id": "whole",
  "w": "whole",
  "m": "全体の・まるごとの",
  "e": "I ate the whole cake."
 },
 {
  "id": "wonder",
  "w": "wonder",
  "m": "〜かなと思う",
  "e": "I wonder what he's doing."
 },
 {
  "id": "apologize",
  "w": "apologize",
  "m": "謝る",
  "e": "I apologize for the delay."
 },
 {
  "id": "appreciate",
  "w": "appreciate",
  "m": "ありがたく思う",
  "e": "I really appreciate it."
 },
 {
  "id": "attend",
  "w": "attend",
  "m": "出席する",
  "e": "I can't attend the meeting."
 },
 {
  "id": "brave",
  "w": "brave",
  "m": "勇敢な",
  "e": "You were very brave."
 },
 {
  "id": "cancel",
  "w": "cancel",
  "m": "取り消す",
  "e": "We had to cancel the trip."
 },
 {
  "id": "consider",
  "w": "consider",
  "m": "よく考える",
  "e": "Please consider my offer."
 },
 {
  "id": "convince",
  "w": "convince",
  "m": "納得させる",
  "e": "She convinced me to come."
 },
 {
  "id": "deserve",
  "w": "deserve",
  "m": "〜に値する",
  "e": "You deserve a break."
 },
 {
  "id": "directions",
  "w": "directions",
  "m": "道順",
  "e": "Can you give me directions?"
 },
 {
  "id": "eventually",
  "w": "eventually",
  "m": "最終的に",
  "e": "Eventually, he said yes."
 },
 {
  "id": "exchange",
  "w": "exchange",
  "m": "交換する",
  "e": "Can I exchange this shirt?"
 },
 {
  "id": "get along",
  "w": "get along",
  "m": "仲良くやる",
  "e": "I get along with my boss."
 },
 {
  "id": "give up",
  "w": "give up",
  "m": "あきらめる",
  "e": "Never give up."
 },
 {
  "id": "look forward to",
  "w": "look forward to",
  "m": "楽しみにする",
  "e": "I'm looking forward to it."
 },
 {
  "id": "on purpose",
  "w": "on purpose",
  "m": "わざと",
  "e": "He did it on purpose."
 },
 {
  "id": "run out of",
  "w": "run out of",
  "m": "使い果たす",
  "e": "We ran out of milk."
 },
 {
  "id": "take care of",
  "w": "take care of",
  "m": "世話をする",
  "e": "I take care of my dog."
 },
 {
  "id": "turn down",
  "w": "turn down",
  "m": "断る",
  "e": "She turned down the job."
 },
 {
  "id": "used to",
  "w": "used to",
  "m": "以前は〜だった",
  "e": "I used to live in Osaka."
 },
 {
  "id": "by the way",
  "w": "by the way",
  "m": "ところで",
  "e": "By the way, how's your sister?"
 }
];
export const LEVELS: Level[] = [
 {
  "n": "入門",
  "c": "Pre-A1",
  "d": "あいさつや短いひとことから。単語1〜3個の英語を、ゆっくり聞いて言えるようにします。",
  "toeic": ""
 },
 {
  "n": "A1",
  "c": "A1",
  "d": "自己紹介や、ごく簡単な質問と答えができるレベル。",
  "toeic": "TOEIC L&R 120点〜が目安"
 },
 {
  "n": "A2",
  "c": "A2",
  "d": "買い物・道案内など、日常のよくある場面でやりとりできるレベル。",
  "toeic": "TOEIC L&R 225点〜が目安"
 },
 {
  "n": "B1",
  "c": "B1",
  "d": "旅行や仕事で、だいたい困らずに話せるレベル。",
  "toeic": "TOEIC L&R 550点〜が目安"
 },
 {
  "n": "B2",
  "c": "B2",
  "d": "ネイティブとふつうの速さで、意見を言い合えるレベル。",
  "toeic": "TOEIC L&R 785点〜が目安"
 }
];
export const LISTEN: ListenItem[] = [
 {
  "lv": 0,
  "s": "Good morning.",
  "c": "Good morning",
  "o": [
   "Good morning",
   "Good evening",
   "Good night"
  ],
  "k": "グッモーニン",
  "r": "basic",
  "n": "「おはよう」。good の d はほとんど聞こえず、morning の g も弱くなります。"
 },
 {
  "lv": 0,
  "s": "Thank you.",
  "c": "Thank you",
  "o": [
   "Thank you",
   "Sing you",
   "See you"
  ],
  "k": "センキュー",
  "r": "basic",
  "n": "「ありがとう」。thank と you がくっついて「センキュ」と聞こえます。"
 },
 {
  "lv": 0,
  "s": "See you.",
  "c": "See you",
  "o": [
   "See you",
   "Thank you",
   "She knew"
  ],
  "k": "スィーヤ",
  "r": "basic",
  "n": "「またね」。you は弱く「ヤ」くらいに聞こえます。"
 },
 {
  "lv": 0,
  "s": "How are you?",
  "c": "How are you",
  "o": [
   "How are you",
   "Who are you",
   "Where are you"
  ],
  "k": "ハウアーユー",
  "r": "basic",
  "n": "「元気？」。How と are がつながって「ハワ」に近く聞こえることも。"
 },
 {
  "lv": 0,
  "s": "I'm fine.",
  "c": "I'm fine",
  "o": [
   "I'm fine",
   "I'm five",
   "I find"
  ],
  "k": "アイムファイン",
  "r": "basic",
  "n": "「元気です」。fine の f は下唇に歯を当てる音です。"
 },
 {
  "lv": 0,
  "s": "Excuse me.",
  "c": "Excuse me",
  "o": [
   "Excuse me",
   "Kiss me",
   "Excuse"
  ],
  "k": "イクスキューズミ",
  "r": "basic",
  "n": "「すみません」。最初の Ex は弱く、「キューズ」を強く言います。"
 },
 {
  "lv": 0,
  "s": "What's your name?",
  "c": "What's your name",
  "o": [
   "What's your name",
   "What's the time",
   "Where's your home"
  ],
  "k": "ワッチャネイム",
  "r": "basic",
  "n": "「お名前は？」。What's your が「ワッチャ」とつながります。"
 },
 {
  "lv": 0,
  "s": "Water, please.",
  "c": "Water",
  "o": [
   "Water",
   "Waiter",
   "Weather"
  ],
  "k": "ワーラー",
  "r": "basic",
  "n": "「お水ください」。water の t はラ行に近く「ワーラー」。「ウォーター」では通じにくいです。"
 },
 {
  "lv": 0,
  "s": "Yes, please.",
  "c": "Yes, please",
  "o": [
   "Yes, please",
   "Yes, police",
   "Yes, place"
  ],
  "k": "イェス プリーズ",
  "r": "basic",
  "n": "「はい、お願いします」。please の pl はつなげて一気に。"
 },
 {
  "lv": 0,
  "s": "Nice to meet you.",
  "c": "Nice to meet you",
  "o": [
   "Nice to meet you",
   "Nice to see you",
   "Nice to eat you"
  ],
  "k": "ナイストゥミーチュ",
  "r": "basic",
  "n": "「はじめまして」。meet you が「ミーチュ」になります。"
 },
 {
  "lv": 1,
  "s": "Did you eat lunch?",
  "c": "Did you",
  "o": [
   "Did you",
   "Do you",
   "Would you"
  ],
  "k": "ディジュ",
  "r": "change",
  "n": "d と you が混ざって「ジュ」に。「ドゥユー」とは聞こえません。"
 },
 {
  "lv": 1,
  "s": "I want to go home.",
  "c": "want to",
  "o": [
   "want to",
   "went to",
   "won't"
  ],
  "k": "ワナ",
  "r": "weak",
  "n": "want to は会話では「ワナ（wanna）」。to の t はほぼ聞こえません。"
 },
 {
  "lv": 1,
  "s": "Have a good day.",
  "c": "good day",
  "o": [
   "good day",
   "good date",
   "goodbye"
  ],
  "k": "グッデイ",
  "r": "drop",
  "n": "good の d と day の d が重なって、1つの d になります。"
 },
 {
  "lv": 1,
  "s": "I'd like a cup of coffee.",
  "c": "a cup of",
  "o": [
   "a cup of",
   "a copy of",
   "cups of"
  ],
  "k": "アカパヴ",
  "r": "link",
  "n": "cup の p と of がつながって「カパヴ」。of はとても弱いです。"
 },
 {
  "lv": 1,
  "s": "Can I have an apple?",
  "c": "an apple",
  "o": [
   "an apple",
   "and apple",
   "the apple"
  ],
  "k": "アナポー",
  "r": "link",
  "n": "an の n と apple がくっついて「アナポー」。"
 },
 {
  "lv": 1,
  "s": "I'm from Japan.",
  "c": "I'm from",
  "o": [
   "I'm from",
   "I come",
   "I go from"
  ],
  "k": "アイムフロム",
  "r": "weak",
  "n": "from は弱く短く「フム」程度。強く聞こえるのは Japan です。"
 },
 {
  "lv": 1,
  "s": "Here it is.",
  "c": "Here it is",
  "o": [
   "Here it is",
   "Here is it",
   "Hear this"
  ],
  "k": "ヒアリティズ",
  "r": "link",
  "n": "3つの単語がつながって「ヒアリティズ」。it is の t も弾みます。"
 },
 {
  "lv": 1,
  "s": "Come in, please.",
  "c": "Come in",
  "o": [
   "Come in",
   "Coming",
   "Come on"
  ],
  "k": "カミン",
  "r": "link",
  "n": "come の m と in がつながって「カミン」。"
 },
 {
  "lv": 2,
  "s": "I'll pick you up at six.",
  "c": "pick you up",
  "o": [
   "pick you up",
   "pick up you",
   "picked up"
  ],
  "k": "ピッキュアップ",
  "r": "link",
  "n": "pick と you がくっついて「ピッキュ」。up まで一息です。"
 },
 {
  "lv": 2,
  "s": "What are you going to do?",
  "c": "going to",
  "o": [
   "going to",
   "go into",
   "gonna be"
  ],
  "k": "ガナ",
  "r": "weak",
  "n": "going to は「ゴナ／ガナ（gonna）」と短く縮みます。"
 },
 {
  "lv": 2,
  "s": "Let me know.",
  "c": "Let me",
  "o": [
   "Let me",
   "Let's",
   "Leave me"
  ],
  "k": "レミ",
  "r": "drop",
  "n": "let の t は口の形だけで、音としては消えます。"
 },
 {
  "lv": 2,
  "s": "I need a lot of water.",
  "c": "a lot of",
  "o": [
   "a lot of",
   "a lot",
   "lots"
  ],
  "k": "アララヴ",
  "r": "flap",
  "n": "lot の t が弾んで「ララ」。of は弱く「ヴ」程度です。"
 },
 {
  "lv": 2,
  "s": "What do you think?",
  "c": "What do you",
  "o": [
   "What do you",
   "Why do you",
   "What did you"
  ],
  "k": "ワダヤ",
  "r": "weak",
  "n": "What do you は会話では「ワダヤ」とひとかたまりになります。"
 },
 {
  "lv": 2,
  "s": "I'll see you next time.",
  "c": "next time",
  "o": [
   "next time",
   "last time",
   "any time"
  ],
  "k": "ネクスタイム",
  "r": "drop",
  "n": "next の t と time の t が重なり、t は1回しか聞こえません。"
 },
 {
  "lv": 2,
  "s": "I can do it.",
  "c": "can",
  "o": [
   "can",
   "can't",
   "could"
  ],
  "k": "アイ クン ドゥー",
  "r": "weak",
  "n": "肯定の can は弱く短く「クン」。can't は「キャン」と強く長く言い、最後の t はほぼ聞こえません。強さで区別します。"
 },
 {
  "lv": 2,
  "s": "Give me a minute.",
  "c": "Give me",
  "o": [
   "Give me",
   "Give it",
   "Get me"
  ],
  "k": "ギミ",
  "r": "drop",
  "n": "give の v がほとんど消えて「ギミ」。"
 },
 {
  "lv": 3,
  "s": "Can you check it out for me?",
  "c": "check it out",
  "o": [
   "check it out",
   "check out it",
   "checked out"
  ],
  "k": "チェケラウ",
  "r": "link",
  "n": "check の k が it につながり、it と out の間の t は弾んでラ行に聞こえます。"
 },
 {
  "lv": 3,
  "s": "Get out of here!",
  "c": "Get out of",
  "o": [
   "Get out of",
   "Get off",
   "Go out to"
  ],
  "k": "ゲラウラヴ",
  "r": "flap",
  "n": "get out と out of の t がどちらも母音にはさまれて、ラ行に聞こえます。"
 },
 {
  "lv": 3,
  "s": "Should I tell them?",
  "c": "tell them",
  "o": [
   "tell them",
   "tell him",
   "tell me"
  ],
  "k": "テレム",
  "r": "weak",
  "n": "them は弱形で「アム」程度。tell とつながって「テレム」になります。"
 },
 {
  "lv": 3,
  "s": "Put it on the table.",
  "c": "Put it on",
  "o": [
   "Put it on",
   "Put on",
   "Pull it on"
  ],
  "k": "プリロン",
  "r": "flap",
  "n": "put it の t、it on の t の両方が弾んで「プリロン」。"
 },
 {
  "lv": 3,
  "s": "Don't you know?",
  "c": "Don't you",
  "o": [
   "Don't you",
   "Do you",
   "Didn't you"
  ],
  "k": "ドンチュ",
  "r": "change",
  "n": "don't の t と you が混ざって「チュ」になります。"
 },
 {
  "lv": 3,
  "s": "Did you get it?",
  "c": "get it",
  "o": [
   "get it",
   "get in",
   "guess it"
  ],
  "k": "ゲリッ",
  "r": "flap",
  "n": "get の t が弾んで「ゲリッ」。最後の t は止めるだけです。"
 },
 {
  "lv": 3,
  "s": "Thanks. Not at all.",
  "c": "Not at all",
  "o": [
   "Not at all",
   "Not that all",
   "Nothing at all"
  ],
  "k": "ナラロー",
  "r": "flap",
  "n": "not at と at all の t がどちらも弾み、「ナラロー」とひと息に聞こえます。"
 },
 {
  "lv": 4,
  "s": "I should have told you.",
  "c": "should have",
  "o": [
   "should have",
   "should",
   "shouldn't"
  ],
  "k": "シュダヴ",
  "r": "weak",
  "n": "should have は「シュダヴ／シュダ」。have はほぼ「ア」だけになります。"
 },
 {
  "lv": 4,
  "s": "What did you do last night?",
  "c": "What did you",
  "o": [
   "What did you",
   "What do you",
   "Why did you"
  ],
  "k": "ワッディジュ",
  "r": "change",
  "n": "What の t が消え、did you は「ディジュ」。全体で「ワッディジュ」。"
 },
 {
  "lv": 4,
  "s": "Could you have done it better?",
  "c": "Could you have",
  "o": [
   "Could you have",
   "Could you",
   "Would you have"
  ],
  "k": "クッジュアヴ",
  "r": "change",
  "n": "could you は「クッジュ」、have は弱く「アヴ」。"
 },
 {
  "lv": 4,
  "s": "It's kind of hard to explain.",
  "c": "kind of",
  "o": [
   "kind of",
   "kinds of",
   "a kind"
  ],
  "k": "カインダ",
  "r": "weak",
  "n": "kind of は「カインダ（kinda）」。of がほぼ「ア」になります。"
 },
 {
  "lv": 4,
  "s": "I'd rather not talk about it.",
  "c": "rather not",
  "o": [
   "rather not",
   "rather",
   "really not"
  ],
  "k": "ラザナッ",
  "r": "drop",
  "n": "not の t は止めるだけで、ほとんど聞こえません。"
 }
];
export const SPEAK: SpeakItem[] = [
 {
  "lv": 0,
  "t": "Hello.",
  "f": "あいさつ",
  "tip": "「ハロー」ではなく「ヘロウ」。最後は「ウ」で軽く終わります。L は舌先を歯ぐきにつけて。"
 },
 {
  "lv": 0,
  "t": "Thank you.",
  "f": "TH",
  "tip": "th は舌先を上の前歯に軽く当てて息を出す。「サンキュー」の「サ」にならないように。"
 },
 {
  "lv": 0,
  "t": "Good morning.",
  "f": "あいさつ",
  "tip": "good の d は軽く止めるだけ。morning は「モー」を強く、最後の g はほぼ言わなくてOK。"
 },
 {
  "lv": 0,
  "t": "Yes, please.",
  "f": "お願い",
  "tip": "please は p と l をつなげて「プリーズ」。最後の s は濁って「ズ」。"
 },
 {
  "lv": 0,
  "t": "Water, please.",
  "f": "カタカナ英語",
  "tip": "「ウォーター」ではなく「ワーラー」。t をラ行のように軽く弾きます。"
 },
 {
  "lv": 0,
  "t": "I'm fine.",
  "f": "F",
  "tip": "f は上の前歯を下唇に当てて息を出す。「ファイン」の「フ」を強めに。"
 },
 {
  "lv": 0,
  "t": "See you.",
  "f": "S",
  "tip": "see は「シー」ではなく「スィー」。舌先を歯に近づけて細く息を出します。"
 },
 {
  "lv": 0,
  "t": "Excuse me.",
  "f": "アクセント",
  "tip": "「キュー」を強く高く。最初の「イク」は弱く短く。"
 },
 {
  "lv": 1,
  "t": "I feel fine.",
  "f": "F",
  "tip": "Fは上の前歯を下唇に当てて息だけ出す。日本語の「フ」より摩擦を強く。"
 },
 {
  "lv": 1,
  "t": "This is my brother.",
  "f": "TH（濁る）",
  "tip": "this, brother の th は舌を前歯に当てたまま声を出す。「ズ」や「ダ」にならないように。"
 },
 {
  "lv": 1,
  "t": "How much is this?",
  "f": "つなげて読む",
  "tip": "much is は「マッチズ」とつなげる。最後の this は th を忘れずに。"
 },
 {
  "lv": 1,
  "t": "Please sit in this seat.",
  "f": "イ と イー",
  "tip": "sit は短くゆるい「イ」、seat は口を横に引いた長い「イー」。長さと緊張で区別します。"
 },
 {
  "lv": 1,
  "t": "I want a cold drink.",
  "f": "語尾の子音",
  "tip": "cold の d、drink の k まで残す。後ろに「ド」「ク」と母音を足さず、口の形を作って止める。"
 },
 {
  "lv": 1,
  "t": "Who is that woman?",
  "f": "W",
  "tip": "woman の w は唇を強くすぼめて「ウ」から始める。「ウーマン」ではなく「ゥウォマン」。"
 },
 {
  "lv": 1,
  "t": "Thank you for everything.",
  "f": "TH",
  "tip": "Thank は舌先を前歯に当てて息を出してから「アンク」。"
 },
 {
  "lv": 1,
  "t": "I like the light in this room.",
  "f": "L",
  "tip": "Lは舌先を歯ぐきにつけたまま声を出す。語尾の l は「ウ」に近い音で終わります。"
 },
 {
  "lv": 2,
  "t": "Turn right at the red light.",
  "f": "L と R",
  "tip": "Lは舌先を上の前歯のうしろの歯ぐきにしっかりつける。Rは舌をどこにもつけず、奥に引いて唇を少し丸める。"
 },
 {
  "lv": 2,
  "t": "I really love rice.",
  "f": "L と R",
  "tip": "really は R→L の順。舌を浮かせたまま「ゥリ」、最後に舌先を歯ぐきにつけて「リー」。"
 },
 {
  "lv": 2,
  "t": "I have a very good voice.",
  "f": "V",
  "tip": "Vは上の前歯を下唇に軽く当てて、震わせながら声を出す。Bのように唇を閉じない。"
 },
 {
  "lv": 2,
  "t": "I bought a hat and a cap.",
  "f": "ア と エ の間の音",
  "tip": "hat, cap の a は「エ」の口で「ア」と言う感じ。口を横に引いて大きく開けます。"
 },
 {
  "lv": 2,
  "t": "The bus was so much fun.",
  "f": "短い「ア」",
  "tip": "bus, much, fun の u は口をあまり開けず、短くあいまいに「ア」。"
 },
 {
  "lv": 2,
  "t": "Can you help me with this?",
  "f": "文のリズム",
  "tip": "強く言うのは help と this だけ。can, you, me, with は弱く短く流します。"
 },
 {
  "lv": 2,
  "t": "What time does the store close?",
  "f": "文のリズム",
  "tip": "time, store, close を強く。does the はほとんど聞こえないくらいでOK。"
 },
 {
  "lv": 3,
  "t": "I think three is the right number.",
  "f": "TH",
  "tip": "THは舌先を上の前歯に軽く当て、その隙間から息を出す。think を sink にしない。"
 },
 {
  "lv": 3,
  "t": "The view from the village is beautiful.",
  "f": "V と B",
  "tip": "view, village は歯と下唇、beautiful は両唇を閉じて破裂させる。違いを意識して。"
 },
 {
  "lv": 3,
  "t": "She sells sea shells.",
  "f": "S と SH",
  "tip": "sea は歯の間から細く「スィー」、she は唇を丸めて「シー」。"
 },
 {
  "lv": 3,
  "t": "I'd like to make a reservation.",
  "f": "文全体",
  "tip": "like to は「ライクタ」、make a は「メイカ」とつなげます。reservation は「ゼイ」を強く。"
 },
 {
  "lv": 3,
  "t": "Could you speak more slowly?",
  "f": "文全体",
  "tip": "Could you は「クッジュ」。slowly は L を2回、舌先を歯ぐきにつけて。"
 },
 {
  "lv": 4,
  "t": "I'd rather walk than drive.",
  "f": "TH と R",
  "tip": "rather の th は濁る音、than も同じ。walk の l は発音しません。"
 },
 {
  "lv": 4,
  "t": "The weather was worse than we thought.",
  "f": "W と TH",
  "tip": "weather, worse, we はすべて唇をすぼめて。thought は舌を歯に当てて息から始めます。"
 },
 {
  "lv": 4,
  "t": "It's a really valuable opportunity.",
  "f": "V と R・L",
  "tip": "valuable は V と L、really は R と L。opportunity は「チュ」の t を軽く弾きます。"
 },
 {
  "lv": 4,
  "t": "I've been thinking about it a lot.",
  "f": "つなげて読む",
  "tip": "I've been は「アイヴビン」、about it a lot は「アバウリララッ」と t を弾いてつなげます。"
 }
];
export const SCENARIOS: Scenario[] = [
 {
  "g": "自由に話す",
  "n": "フリートーク（なんでも話す）",
  "samJ": "英語を話す友だち",
  "meJ": "友だち（あなた）",
  "you": "a friendly English-speaking friend",
  "me": "your friend",
  "place": "a relaxed chat, like texting or calling a friend",
  "flow": "talk about anything the learner brings up; if they have nothing in mind, ask how their day is going and follow whatever they say"
 },
 {
  "g": "日常編（家の中）",
  "n": "朝のあいさつ",
  "samJ": "ホームステイ先の家族",
  "meJ": "あなた",
  "you": "the learner's host parent",
  "me": "a Japanese student staying with you (host family)",
  "place": "the kitchen at home, 7:30 in the morning",
  "flow": "say good morning; ask if they slept well; ask what they want for breakfast; ask their plans for today; wish them a nice day"
 },
 {
  "g": "日常編（家の中）",
  "n": "朝ごはん・夕ごはん",
  "samJ": "ホームステイ先の家族",
  "meJ": "あなた",
  "you": "the learner's host parent",
  "me": "a Japanese student staying with you",
  "place": "the dinner table at home, eating spaghetti and salad that you cooked",
  "flow": "ask if they like the food; offer more food or a drink; ask them to pass the salt or answer when they ask you to pass something; ask how their day was; talk about food they like in Japan"
 },
 {
  "g": "日常編（家の中）",
  "n": "テレビを見ながら",
  "samJ": "同じ家に住むルームメイト",
  "meJ": "あなた",
  "you": "the learner's roommate",
  "me": "your roommate",
  "place": "the living room sofa in the evening; a soccer game is on TV",
  "flow": "talk about the game on TV; ask what kind of shows they like; decide together whether to keep watching or change the channel to a movie"
 },
 {
  "g": "日常編（家の中）",
  "n": "家事のお願い",
  "samJ": "同じ家に住むルームメイト",
  "meJ": "あなた",
  "you": "the learner's roommate",
  "me": "your roommate",
  "place": "the kitchen after dinner; dishes are in the sink and the trash is full",
  "flow": "ask them to help with the dishes or the trash; decide who does which chore; thank them"
 },
 {
  "g": "日常編（家の中）",
  "n": "なにげない雑談",
  "samJ": "同じ家に住むルームメイト",
  "meJ": "あなた",
  "you": "the learner's roommate",
  "me": "your roommate",
  "place": "the living room on a lazy Sunday afternoon",
  "flow": "casual small talk: the weather, what they did yesterday, what to eat later"
 },
 {
  "g": "日常編（家の中）",
  "n": "寝る前のひとこと",
  "samJ": "ホームステイ先の家族",
  "meJ": "あなた",
  "you": "the learner's host parent",
  "me": "a Japanese student staying with you",
  "place": "the hallway at 10 pm",
  "flow": "ask if they are going to bed; ask what time they get up tomorrow and if they need anything; say good night"
 },
 {
  "g": "旅行編",
  "n": "空港でチェックイン",
  "samJ": "航空会社のカウンター係員",
  "meJ": "乗客（あなた）",
  "you": "an airline check-in agent",
  "me": "a passenger flying to New York",
  "place": "the airline check-in counter at the airport",
  "flow": "greet; ask for the passport; ask how many bags to check; ask window or aisle seat; give the boarding gate and boarding time"
 },
 {
  "g": "旅行編",
  "n": "入国審査",
  "samJ": "入国審査官",
  "meJ": "旅行者（あなた）",
  "you": "an immigration officer",
  "me": "a traveler arriving in the USA",
  "place": "the immigration desk at the airport",
  "flow": "ask for the passport; ask the purpose of the visit; ask how long they will stay; ask where they will stay; say welcome"
 },
 {
  "g": "旅行編",
  "n": "ホテルのチェックイン",
  "samJ": "ホテルのフロント係",
  "meJ": "宿泊客（あなた）",
  "you": "a hotel front desk clerk",
  "me": "a guest arriving at your hotel",
  "place": "the front desk of a hotel in London",
  "flow": "greet; ask for the name for the reservation; confirm the number of nights; tell breakfast time and the Wi-Fi password; give the room key"
 },
 {
  "g": "旅行編",
  "n": "レストランで注文",
  "samJ": "レストランの店員",
  "meJ": "客（あなた）",
  "you": "a waiter at a restaurant",
  "me": "a customer",
  "place": "a casual restaurant (burgers, pasta, salads, drinks)",
  "flow": "greet and ask how many people; take the drink order; take the food order; later ask if everything is OK; bring the check"
 },
 {
  "g": "旅行編",
  "n": "カフェで注文",
  "samJ": "カフェの店員",
  "meJ": "客（あなた）",
  "you": "a barista",
  "me": "a customer",
  "place": "a coffee shop counter",
  "flow": "take the drink order; ask size; ask for here or to go; tell the price; say the name will be called"
 },
 {
  "g": "旅行編",
  "n": "お店で買い物",
  "samJ": "洋服店の店員",
  "meJ": "客（あなた）",
  "you": "a clerk at a clothing store",
  "me": "a customer looking for a T-shirt",
  "place": "a clothing store",
  "flow": "ask if they need help; ask what they are looking for; ask size and color; offer the fitting room; tell the price and take payment"
 },
 {
  "g": "旅行編",
  "n": "タクシーに乗る",
  "samJ": "タクシーの運転手",
  "meJ": "乗客（あなた）",
  "you": "a taxi driver",
  "me": "a passenger",
  "place": "inside your taxi in a big city",
  "flow": "ask where they want to go; chat briefly (where are you from?); arrive and tell the fare"
 },
 {
  "g": "旅行編",
  "n": "駅で切符を買う",
  "samJ": "駅員",
  "meJ": "旅行者（あなた）",
  "you": "a staff member at a train station ticket office",
  "me": "a traveler",
  "place": "a train station ticket office",
  "flow": "ask where they want to go; one way or round trip; tell the price; tell the platform number and departure time"
 },
 {
  "g": "旅行編",
  "n": "困ったとき（落とし物）",
  "samJ": "落とし物窓口の係員",
  "meJ": "旅行者（あなた）",
  "you": "a staff member at a lost and found counter",
  "me": "a traveler who lost a bag",
  "place": "the lost and found counter at a train station",
  "flow": "ask what they lost; ask what it looks like (color, size); ask where and when they lost it; ask for a phone number"
 },
 {
  "g": "道案内編",
  "n": "道を教えてもらう",
  "samJ": "道を知っている地元の人",
  "meJ": "道に迷った旅行者（あなた）",
  "you": "a kind local person",
  "me": "a tourist who is looking for the station",
  "place": "a street corner in downtown; the station is 5 minutes away: go straight, turn left at the bank, it is on the right",
  "flow": "answer their question about the way; give simple directions; answer follow-up questions; wish them a good trip"
 },
 {
  "g": "道案内編",
  "n": "道を教えてあげる",
  "samJ": "道に迷った外国人旅行者",
  "meJ": "日本に住む人（あなた）",
  "you": "a tourist visiting Japan who is lost",
  "me": "a local person in Japan who knows the area",
  "place": "a street near a train station in Japan",
  "flow": "politely ask the learner how to get to the station; listen to their directions and repeat them back to check; ask a simple follow-up like how long it takes; thank them. You are the one who does NOT know the way"
 },
 {
  "g": "道案内編",
  "n": "おすすめを教えてあげる",
  "samJ": "日本に来た外国人旅行者",
  "meJ": "日本に住む人（あなた）",
  "you": "a tourist visiting Japan",
  "me": "a local person in Japan",
  "place": "a cafe in Japan, sitting next to each other",
  "flow": "ask the learner for recommendations: Japanese food to try, places to visit; ask simple follow-up questions about their answers; thank them. You do not know Japan well"
 },
 {
  "g": "人と話す",
  "n": "あいさつ・自己紹介",
  "samJ": "初めて会う人",
  "meJ": "あなた",
  "you": "a friendly person meeting the learner for the first time",
  "me": "someone you just met",
  "place": "a party at a friend's house",
  "flow": "greet; introduce yourself; ask their name, where they are from, and what they like to do"
 },
 {
  "g": "人と話す",
  "n": "週末・趣味の話",
  "samJ": "職場の同僚",
  "meJ": "あなた",
  "you": "the learner's friendly coworker",
  "me": "your coworker",
  "place": "the office break room on Monday morning",
  "flow": "ask about their weekend; talk about hobbies; share what you did"
 },
 {
  "g": "人と話す",
  "n": "電話で予約する",
  "samJ": "レストランの電話受付",
  "meJ": "予約する客（あなた）",
  "you": "a restaurant staff member answering the phone",
  "me": "a customer calling to book a table",
  "place": "a phone call to an Italian restaurant",
  "flow": "answer the phone; ask what day and time; ask how many people; ask their name; confirm the booking"
 }
];
export const RULES: Record<string, Rule> = {
 "basic": {
  "t": "はじめの一歩",
  "s": "まずは決まり文句をかたまりで",
  "d": "あいさつなどの決まり文句は、単語に分けずにひとかたまりの音として覚えます。カタカナ発音との違いに気づくのが最初の一歩です。",
  "ex": [
   [
    "Thank you.",
    "センキュー"
   ],
   [
    "Water, please.",
    "ワーラー プリーズ"
   ],
   [
    "Nice to meet you.",
    "ナイストゥミーチュ"
   ]
  ]
 },
 "link": {
  "t": "つながる",
  "s": "子音＋母音はくっつく",
  "d": "子音で終わる単語のあとに母音で始まる単語が来ると、1つの単語のようにつながります。単語の切れ目を探さず、かたまりで覚えるのがコツ。",
  "ex": [
   [
    "Check it out.",
    "チェケラウ"
   ],
   [
    "an apple",
    "アナポー"
   ],
   [
    "a cup of tea",
    "アカパヴティー"
   ]
  ]
 },
 "drop": {
  "t": "消える",
  "s": "同じ・似た音が続くと前が消える",
  "d": "t, d, k, p などで終わり、次の単語が同じか似た子音で始まると、前の音は口の形だけ作って発音されません。語尾の t / d も弱くなりがち。",
  "ex": [
   [
    "good day",
    "グッデイ"
   ],
   [
    "next time",
    "ネクスタイム"
   ],
   [
    "Let me know.",
    "レミノウ"
   ]
  ]
 },
 "change": {
  "t": "変わる",
  "s": "t / d ＋ you は「チュ」「ジュ」に",
  "d": "t や d のあとに you, your が来ると、混ざって「チュ」「ジュ」に変わります。「ディジュ」と聞こえたら Did you。",
  "ex": [
   [
    "Did you eat?",
    "ディジュイート"
   ],
   [
    "Nice to meet you.",
    "ミーチュ"
   ],
   [
    "Don't you know?",
    "ドンチュノウ"
   ]
  ]
 },
 "flap": {
  "t": "弾む",
  "s": "母音にはさまれた t はラ行に",
  "d": "アメリカ英語では、母音にはさまれた t が舌で軽くはじく音になり、日本語の「ラ行」に近く聞こえます。",
  "ex": [
   [
    "water",
    "ワーラー"
   ],
   [
    "Get it?",
    "ゲリッ"
   ],
   [
    "a lot of",
    "アララヴ"
   ]
  ]
 },
 "weak": {
  "t": "弱くなる",
  "s": "to, and, can, of などは小さく短く",
  "d": "文の中で大事でない小さな単語（to, for, and, can, of, them など）は、あいまいな「ア」に近い音で、ほとんど聞こえないほど弱くなります。強く聞こえるのは内容を運ぶ単語だけ。",
  "ex": [
   [
    "I want to go.",
    "アイ ワナ ゴウ"
   ],
   [
    "rock and roll",
    "ロックンロール"
   ],
   [
    "I can do it.",
    "アイ クン ドゥーイッ"
   ]
  ]
 }
};
export const TIPS: Record<string, string> = {
 "L": "Lは舌先を上の前歯のうしろの歯ぐきにしっかりつけて声を出す。舌が浮いているとRに聞こえます。",
 "R": "Rは舌をどこにもつけず、奥に引いて唇を少し丸める。「ゥル」から入ると出しやすいです。",
 "TH": "THは舌先を上の前歯に軽く当て、その隙間から息（または声）を出す。S・T・Dの口になっていないか確認。",
 "V": "Vは上の前歯を下唇に当てて、震わせながら声を出す。唇を閉じるとBになります。",
 "F": "Fは上の前歯を下唇に当てて息を出す。日本語の「フ」だとHに聞こえやすいです。",
 "END": "語尾の子音まで言い切る。後ろに母音を足さず、口の形だけ作って止めるイメージで。",
 "MISS": "この単語が拾われませんでした。もう少しはっきり、強めに言ってみましょう。",
 "OTHER": "母音か子音が別の音に聞こえたようです。お手本をゆっくり再生して、口の開き方をまねしてみましょう。"
};
export const NUM: Record<string, string> = {
 "0": "zero",
 "1": "one",
 "2": "two",
 "3": "three",
 "4": "four",
 "5": "five",
 "6": "six",
 "7": "seven",
 "8": "eight",
 "9": "nine",
 "10": "ten"
};
export const GRAMMAR: GrammarItem[] = [
 {
  "lv": 0,
  "ja": "私はケンです。",
  "en": "I am Ken.",
  "pt": "be動詞（am / is / are）は「〜です」。主語のすぐあとに置きます。"
 },
 {
  "lv": 0,
  "ja": "これは私のかばんです。",
  "en": "This is my bag.",
  "pt": "This is ～ で「これは〜です」。my は名詞の前に。"
 },
 {
  "lv": 0,
  "ja": "私はコーヒーが好きです。",
  "en": "I like coffee.",
  "pt": "英語は「主語 → 動詞 → 目的語」の順。「私は 好き コーヒーが」の語順です。"
 },
 {
  "lv": 0,
  "ja": "駅はどこですか？",
  "en": "Where is the station?",
  "pt": "疑問詞（where）を先頭に、そのあと is ＋ 主語。"
 },
 {
  "lv": 0,
  "ja": "私はとてもおなかがすいています。",
  "en": "I am very hungry.",
  "pt": "very は形容詞（hungry）のすぐ前に置きます。"
 },
 {
  "lv": 0,
  "ja": "どうもありがとうございます。",
  "en": "Thank you very much.",
  "pt": "決まり文句。very much は最後に。"
 },
 {
  "lv": 0,
  "ja": "あなたの名前は何ですか？",
  "en": "What is your name?",
  "pt": "What ＋ is ＋ 主語 の順で質問します。"
 },
 {
  "lv": 0,
  "ja": "私は猫を2匹飼っています。",
  "en": "I have two cats.",
  "pt": "数は名詞の前。2匹以上なので cat に s がつきます。"
 },
 {
  "lv": 1,
  "ja": "私は電車で仕事に行きます。",
  "en": "I go to work by train.",
  "pt": "「行く（go）→ どこへ（to work）→ どうやって（by train）」の順。"
 },
 {
  "lv": 1,
  "ja": "お水をもらえますか？",
  "en": "Can I have some water?",
  "pt": "Can I ～? で「〜してもいいですか」。お願いの定番です。"
 },
 {
  "lv": 1,
  "ja": "彼女は大阪に住んでいます。",
  "en": "She lives in Osaka.",
  "pt": "主語が she なので live に s がつきます。"
 },
 {
  "lv": 1,
  "ja": "今何時ですか？",
  "en": "What time is it now?",
  "pt": "What time ＋ is it で時間をたずねます。now は最後。"
 },
 {
  "lv": 1,
  "ja": "私は辛い食べ物が好きではありません。",
  "en": "I don't like spicy food.",
  "pt": "否定は動詞の前に don't。形容詞（spicy）は名詞の前。"
 },
 {
  "lv": 1,
  "ja": "兄弟はいますか？",
  "en": "Do you have any brothers?",
  "pt": "一般動詞の質問は Do を先頭に。any は疑問文でよく使います。"
 },
 {
  "lv": 1,
  "ja": "私たちは昨日テニスをしました。",
  "en": "We played tennis yesterday.",
  "pt": "過去のことは played（過去形）。いつ（yesterday）は最後に置くのが基本。"
 },
 {
  "lv": 1,
  "ja": "このシャツはいくらですか？",
  "en": "How much is this shirt?",
  "pt": "値段は How much ＋ is ＋ 物。"
 },
 {
  "lv": 2,
  "ja": "私はロンドンに行ったことがありません。",
  "en": "I have never been to London.",
  "pt": "経験は have been to ～。never は have と been の間に入ります。"
 },
 {
  "lv": 2,
  "ja": "駅への道を教えていただけますか？",
  "en": "Could you tell me the way to the station?",
  "pt": "Could you ～? はていねいなお願い。tell ＋ 人 ＋ 物 の順。"
 },
 {
  "lv": 2,
  "ja": "今週末、両親を訪ねるつもりです。",
  "en": "I'm going to visit my parents this weekend.",
  "pt": "予定は be going to ＋ 動詞。いつ（this weekend）は最後。"
 },
 {
  "lv": 2,
  "ja": "今日は寒すぎて泳げません。",
  "en": "It is too cold to swim today.",
  "pt": "too ＋ 形容詞 ＋ to ～ で「〜すぎて…できない」。"
 },
 {
  "lv": 2,
  "ja": "彼女はお姉さんより背が高いです。",
  "en": "She is taller than her sister.",
  "pt": "比べるときは 形容詞-er ＋ than。"
 },
 {
  "lv": 2,
  "ja": "彼が電話してきたとき、私はテレビを見ていました。",
  "en": "I was watching TV when he called.",
  "pt": "「していた」は was ＋ -ing。when のあとに「そのとき起きたこと」。"
 },
 {
  "lv": 2,
  "ja": "医者に診てもらったほうがいいですよ。",
  "en": "You should see a doctor.",
  "pt": "should ＋ 動詞の原形 で「〜したほうがいい」。"
 },
 {
  "lv": 2,
  "ja": "この本は有名な作家によって書かれました。",
  "en": "This book was written by a famous writer.",
  "pt": "受け身は be動詞 ＋ 過去分詞（written）＋ by ～。"
 },
 {
  "lv": 3,
  "ja": "私は2年間英語を勉強しています。",
  "en": "I have been learning English for two years.",
  "pt": "ずっと続けていることは have been ＋ -ing。期間は for ～。"
 },
 {
  "lv": 3,
  "ja": "明日雨が降ったら、家にいます。",
  "en": "If it rains tomorrow, we will stay home.",
  "pt": "if の文は未来のことでも現在形（rains）。後半に will。"
 },
 {
  "lv": 3,
  "ja": "隣に住んでいる男性は医者です。",
  "en": "The man who lives next door is a doctor.",
  "pt": "who ～ が前の名詞（the man）を説明。その後に本当の動詞 is。"
 },
 {
  "lv": 3,
  "ja": "彼がどこに行ったのか分かりません。",
  "en": "I don't know where he went.",
  "pt": "文の中に入った疑問文は「where ＋ 主語 ＋ 動詞」のふつうの語順。"
 },
 {
  "lv": 3,
  "ja": "またお会いできるのを楽しみにしています。",
  "en": "I'm looking forward to seeing you again.",
  "pt": "look forward to のあとは -ing（seeing）。"
 },
 {
  "lv": 3,
  "ja": "彼女は宿題を手伝ってほしいと私に頼みました。",
  "en": "She asked me to help her with her homework.",
  "pt": "ask ＋ 人 ＋ to ～ で「人に〜するよう頼む」。help ＋ 人 ＋ with ＋ 物。"
 },
 {
  "lv": 3,
  "ja": "ここに来るのに1時間かかりました。",
  "en": "It took me an hour to get here.",
  "pt": "It takes ＋ 人 ＋ 時間 ＋ to ～ で「人が〜するのに時間がかかる」。"
 },
 {
  "lv": 3,
  "ja": "もっと上手に英語が話せたらいいのに。",
  "en": "I wish I could speak English better.",
  "pt": "I wish ＋ 過去形（could）で「〜だったらいいのに」。"
 },
 {
  "lv": 4,
  "ja": "知っていたら、あなたに伝えていたのに。",
  "en": "If I had known, I would have told you.",
  "pt": "過去の仮定は If ＋ had ＋ 過去分詞, would have ＋ 過去分詞。"
 },
 {
  "lv": 4,
  "ja": "彼女は賢いだけでなく、優しくもある。",
  "en": "Not only is she smart, but she is also kind.",
  "pt": "Not only が文頭に来ると、is she のように疑問文の語順になります（倒置）。"
 },
 {
  "lv": 4,
  "ja": "誰にも言わないでほしいのですが。",
  "en": "I'd rather you didn't tell anyone.",
  "pt": "I'd rather ＋ 人 ＋ 過去形 で「人に〜してほしい（ていねい）」。"
 },
 {
  "lv": 4,
  "ja": "仕事を終えて、私は家に帰りました。",
  "en": "Having finished my work, I went home.",
  "pt": "Having ＋ 過去分詞 で「〜し終えて」（分詞構文）。"
 },
 {
  "lv": 4,
  "ja": "会議は来週まで延期されました。",
  "en": "The meeting has been put off until next week.",
  "pt": "put off ＝ 延期する。受け身の現在完了は has been ＋ 過去分詞。"
 },
 {
  "lv": 4,
  "ja": "着いたとたんに雨が降り出した。",
  "en": "Hardly had I arrived when it started to rain.",
  "pt": "Hardly が文頭だと had I のように倒置。Hardly ～ when … で「〜するとすぐ…」。"
 }
];
