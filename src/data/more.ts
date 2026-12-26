// More practice items (original to this app), merged with content.ts.
import type { ListenItem, GrammarItem, SpeakItem } from '../lib/types';

type L = [string, string, string[], string, string, string];
const li = (lv: number, rows: L[]): ListenItem[] => rows.map(([s, c, o, k, r, n]) => ({ lv, s, c, o, k, r, n }));

export const MORE_LISTEN: ListenItem[] = [
  ...li(0, [
    ['Good night.', 'Good night', ['Good night', 'Good light', 'Good nice'], 'グッナイ', 'basic', '「おやすみ」。good の d と night の t はほとんど聞こえません。'],
    ['Hello.', 'Hello', ['Hello', 'Yellow', 'Hollow'], 'ヘロウ', 'basic', '「ハロー」ではなく「ヘロウ」。L は舌先を歯ぐきにつけます。'],
    ['Goodbye.', 'Goodbye', ['Goodbye', 'Good day', 'Good boy'], 'グッバイ', 'basic', '「さようなら」。good の d が消えて「グッバイ」。'],
    ['Thanks a lot.', 'Thanks a lot', ['Thanks a lot', 'Thanks a little', 'Thanks to all'], 'センクサラッ', 'link', 'thanks と a がつながり、lot の t は止めるだけです。'],
    ["You're welcome.", "You're welcome", ["You're welcome", 'Welcome back', "You're wrong"], 'ヨーウェルカム', 'basic', '「どういたしまして」。you\'re は「ヨー」くらいに短くなります。'],
    ["I'm sorry.", "I'm sorry", ["I'm sorry", "I'm sure", "I'm hungry"], 'アイムサーリー', 'basic', '「ごめんなさい」。アメリカ英語では「サーリー」に近く聞こえます。'],
    ['No problem.', 'No problem', ['No problem', 'No program', 'No question'], 'ノウプラブレム', 'basic', '「問題ないよ」。problem の o は口を大きく開けた「ア」。'],
    ['Of course.', 'Of course', ['Of course', 'Of cost', 'Because'], 'アフコース', 'weak', '「もちろん」。of は弱く「ア(フ)」程度です。'],
    ['Me too.', 'Me too', ['Me too', 'Meet you', 'Me, please'], 'ミートゥー', 'basic', '「私も」。too ははっきり伸ばします。'],
    ['See you later.', 'See you later', ['See you later', 'See you tomorrow', 'See you there'], 'スィーヤレイラー', 'flap', 'later の t が弾んで「レイラー」。'],
    ['Good afternoon.', 'Good afternoon', ['Good afternoon', 'Good morning', 'Good evening'], 'グッダフタヌーン', 'link', 'good の d と afternoon がつながります。'],
    ['Good evening.', 'Good evening', ['Good evening', 'Good morning', 'Good event'], 'グディーヴニン', 'link', 'good の d と evening がつながり「グディーヴニン」。'],
    ['Help me!', 'Help me', ['Help me', 'Tell me', 'Hit me'], 'ヘウプミ', 'basic', '「助けて」。help の l は「ウ」に近い音です。'],
    ['How much?', 'How much', ['How much', 'How many', 'How far'], 'ハウマッチ', 'basic', '「いくら？」。値段を聞く定番です。'],
    ['What time?', 'What time', ['What time', "What's this", 'What type'], 'ワッタイム', 'drop', 'what の t と time の t が重なって1回になります。'],
    ['Coffee, please.', 'Coffee', ['Coffee', 'Copy', 'Cookie'], 'カーフィー', 'basic', 'coffee は「コーヒー」ではなく「カーフィー」。f は歯と下唇で。'],
    ['Two, please.', 'Two', ['Two', 'Ten', 'Three'], 'トゥー', 'basic', '数を伝えるときの言い方。two ははっきり「トゥー」。'],
    ['This one.', 'This one', ['This one', 'These ones', 'That one'], 'ディスワン', 'basic', '「これ」。指さしながら使う便利なひとことです。'],
    ['Over there.', 'Over there', ['Over there', 'Over here', 'Over the air'], 'オウヴァーデア', 'basic', '「あそこ」。there の th は舌を歯に当てます。'],
    ['Just a moment.', 'Just a moment', ['Just a moment', 'Just a minute', 'Just one more'], 'ジャスタモウメント', 'link', 'just と a がつながって「ジャスタ」。'],
    ['Wait a minute.', 'Wait a minute', ['Wait a minute', 'Wait a moment', 'Write a minute'], 'ウェイラミニッ', 'flap', 'wait の t が弾んで「ウェイラ」。'],
    ["Let's go.", "Let's go", ["Let's go", 'Let go', "Let's grow"], 'レッツゴウ', 'basic', '「行こう」。let\'s の s までしっかり聞こえます。'],
    ['Come here.', 'Come here', ['Come here', 'Come in', 'Come home'], 'カムヒア', 'basic', '「こっちに来て」。'],
    ["I don't know.", "I don't know", ["I don't know", 'I do know', "I don't go"], 'アイドンノウ', 'drop', 'don\'t の t が消えて「ドン」。'],
    ['I like it.', 'I like it', ['I like it', 'I liked it', 'I lick it'], 'アイライキッ', 'link', 'like と it がつながり「ライキッ」。'],
    ['Where is it?', 'Where is it', ['Where is it', 'Where was it', 'Who is it'], 'ウェアリズィッ', 'link', '3語がつながって「ウェアリズィッ」。'],
    ['Is this OK?', 'Is this OK', ['Is this OK', 'Is it OK', 'Is this hot'], 'イズディスオウケイ', 'basic', '「これで大丈夫？」。'],
    ['Can I help you?', 'Can I help you', ['Can I help you', 'Can you help me', 'Can I tell you'], 'キャナイヘウプユー', 'link', 'can と I がつながって「キャナイ」。お店でよく聞きます。'],
    ['Here you are.', 'Here you are', ['Here you are', 'Where you are', 'Here we are'], 'ヒアユアー', 'basic', '物を渡すときの「どうぞ」。'],
    ['Have a nice day.', 'Have a nice day', ['Have a nice day', 'Have a nice stay', 'Have a good day'], 'ハヴァナイスデイ', 'link', 'have と a がつながって「ハヴァ」。']
  ]),
  ...li(1, [
    ["What's your phone number?", "What's your", ["What's your", "What's the", "Where's your"], 'ワッチャ', 'change', 'what\'s と your が混ざって「ワッチャ」。'],
    ['Could you help me?', 'Could you', ['Could you', 'Can you', 'Would you'], 'クッジュ', 'change', 'd と you が混ざって「ジュ」。'],
    ['I got it.', 'got it', ['got it', 'get it', 'got to'], 'ガリッ', 'flap', 'got の t が弾んで「ガリッ」。'],
    ['Not yet.', 'Not yet', ['Not yet', 'Not here', 'Not yes'], 'ナッイェッ', 'drop', 'not の t は止めるだけで、ほぼ聞こえません。'],
    ['Turn it off.', 'Turn it off', ['Turn it off', 'Turn off it', 'Turn it on'], 'ターニトフ', 'link', '3語がつながって「ターニトフ」。'],
    ['Take a look.', 'Take a look', ['Take a look', 'Take look', 'Took a look'], 'テイカルック', 'link', 'take と a がつながって「テイカ」。'],
    ['Pick it up.', 'Pick it up', ['Pick it up', 'Pick up it', 'Picked it up'], 'ピキラップ', 'flap', 'pick it がつながり、it の t が弾みます。'],
    ['I have to go.', 'have to', ['have to', 'had to', 'want to'], 'ハフタ', 'weak', 'have to は「ハフタ」。to はとても弱いです。'],
    ['I need to go.', 'need to', ['need to', 'want to', 'have to'], 'ニートゥ', 'drop', 'need の d と to の t が重なります。'],
    ['Where are you from?', 'Where are you', ['Where are you', 'Where were you', 'What are you'], 'ウェアラユー', 'link', 'where と are がつながって「ウェアラ」。'],
    ["It's an orange.", 'an orange', ['an orange', 'and orange', 'a range'], 'アノーレンジ', 'link', 'an の n と orange がつながります。'],
    ['Sit down, please.', 'Sit down', ['Sit down', 'Set down', 'Sit town'], 'スィッダウン', 'drop', 'sit の t は止めるだけ。'],
    ['Is it hot?', 'Is it', ['Is it', 'Was it', "Isn't"], 'イズィッ', 'link', 'is と it がつながって「イズィッ」。'],
    ['Thank you so much.', 'Thank you', ['Thank you', 'Thanks', 'Think you'], 'センキュ', 'change', 'k と you がつながって「キュ」。'],
    ['Bread and butter.', 'and', ['and', 'in', 'on'], 'ブレッドゥンバラー', 'weak', 'and は弱く「ン」程度。butter の t は弾みます。'],
    ["I'll call you.", 'call you', ['call you', 'tell you', 'follow you'], 'コーリュー', 'link', 'call と you がつながって「コーリュー」。'],
    ["Let's eat out.", 'eat out', ['eat out', 'eat it', 'eat now'], 'イーラウッ', 'flap', 'eat の t が弾んで「イーラウッ」。'],
    ['Is that right?', 'Is that', ['Is that', 'Is it', 'Was that'], 'イズダッ', 'drop', 'that の t は止めるだけ。'],
    ["I'm going home.", "I'm going", ["I'm going", "I'm coming", 'I go'], 'アイムゴウイン', 'drop', 'going の g はほとんど聞こえません。'],
    ['Can you speak English?', 'Can you', ['Can you', "Can't you", 'Do you'], 'キャニュー', 'link', 'can と you がつながって「キャニュー」。']
  ]),
  ...li(2, [
    ["I'm going to call her.", 'call her', ['call her', 'call him', 'call here'], 'コーラー', 'weak', 'her の h が消えて「コーラー」。'],
    ['Tell him I said hi.', 'Tell him', ['Tell him', 'Tell them', 'Tell me'], 'テリム', 'weak', 'him の h が消えて「テリム」。'],
    ['Would you like some tea?', 'Would you', ['Would you', 'Do you', 'Could you'], 'ウッジュ', 'change', 'd と you が混ざって「ウッジュ」。'],
    ['Can I get a coffee?', 'get a', ['get a', 'give a', 'got a'], 'ゲラ', 'flap', 'get の t が弾んで「ゲラ」。'],
    ["It's not a big deal.", 'not a big', ['not a big', 'not big', 'no big'], 'ナラビッグ', 'flap', 'not の t が弾んで「ナラ」。'],
    ['Did you hear about it?', 'about it', ['about it', 'about that', 'a bit'], 'アバウリッ', 'flap', 'about の t が弾んで「アバウリッ」。'],
    ["It's a lot better.", 'a lot better', ['a lot better', 'a little better', 'a lot bigger'], 'アラッベラー', 'flap', 'better の tt が弾んで「ベラー」。'],
    ['I used to live here.', 'used to', ['used to', 'wanted to', 'had to'], 'ユーストゥ', 'weak', 'used to は「ユーストゥ」。d は聞こえません。'],
    ["Let's meet at eight.", 'meet at eight', ['meet at eight', 'meet at nine', 'meet a date'], 'ミーラッテイッ', 'flap', 'meet at の t が弾んでつながります。'],
    ['Give it to me.', 'Give it to me', ['Give it to me', 'Give it to him', 'Give me two'], 'ギヴィットゥミ', 'link', 'give と it がつながって「ギヴィッ」。'],
    ['Have you been there?', 'Have you been', ['Have you been', 'Had you been', 'Have you seen'], 'ハヴュビン', 'link', 'have と you がつながり、been は「ビン」と短く。'],
    ['What are you doing?', 'What are you', ['What are you', 'What do you', 'Where are you'], 'ワラユー', 'flap', 'what の t が弾んで「ワラユー」。'],
    ["I'm out of time.", 'out of', ['out of', 'all of', 'out on'], 'アウロヴ', 'flap', 'out の t が弾んで「アウロヴ」。'],
    ['First of all, thank you.', 'First of all', ['First of all', 'First call', 'Fast of all'], 'ファースタヴォール', 'link', '3語がつながって「ファースタヴォール」。'],
    ['Hold on a second.', 'Hold on a', ['Hold on a', 'Hold on', 'Hold one'], 'ホウルドナ', 'link', 'hold on a がつながって「ホウルドナ」。']
  ]),
  ...li(3, [
    ['Could you give me a hand?', 'give me a', ['give me a', 'give her a', 'give me'], 'ギミア', 'drop', 'give の v がほぼ消えて「ギミア」。'],
    ['I should have known.', 'should have', ['should have', 'should', "shouldn't"], 'シュダヴ', 'weak', 'should have は「シュダヴ」。have は弱いです。'],
    ['Let me get back to you.', 'get back to you', ['get back to you', 'get back with you', 'give back to you'], 'ゲッバックトゥユー', 'drop', 'get の t は止めるだけ。'],
    ["What's going on?", "What's going on", ["What's going on", "What's going", 'What is gone'], 'ワッツゴウイノン', 'link', 'going と on がつながって「ゴウイノン」。'],
    ["I'm not sure about that.", 'about that', ['about that', 'about it', 'a bit of that'], 'アバウッダッ', 'drop', 'about の t は止めるだけ。'],
    ["It doesn't matter.", 'matter', ['matter', 'mother', 'meter'], 'マラー', 'flap', 'matter の tt が弾んで「マラー」。'],
    ['We ought to leave.', 'ought to', ['ought to', 'want to', 'got to'], 'オーラ', 'flap', 'ought to は「オーラ」に近く聞こえます。'],
    ['Did you get a chance to try it?', 'get a chance', ['get a chance', 'get the chance', 'got a chance'], 'ゲラチャンス', 'flap', 'get a がつながり、t が弾みます。'],
    ['Better late than never.', 'Better late', ['Better late', 'Butter late', 'Better lately'], 'ベラーレイッ', 'flap', 'better の tt が弾みます。'],
    ["I'll let you know.", 'let you know', ['let you know', 'tell you know', 'let you go'], 'レッチュノウ', 'change', 't と you が混ざって「レッチュ」。'],
    ["That's what I meant.", 'what I meant', ['what I meant', 'what I mean', 'what a mess'], 'ワライメン', 'flap', 'what I の t が弾んで「ワライ」。'],
    ["Can't you wait?", "Can't you", ["Can't you", 'Can you', "Couldn't you"], 'キャンチュ', 'change', 't と you が混ざって「チュ」。']
  ]),
  ...li(4, [
    ['I would have told you.', 'would have', ['would have', 'would', "wouldn't"], 'ウダヴ', 'weak', 'would have は「ウダヴ」。'],
    ['You must have been tired.', 'must have been', ['must have been', 'must be', "mustn't be"], 'マスタヴビン', 'weak', 'must have は「マスタヴ」。'],
    ['What do you want to do?', 'What do you want to', ['What do you want to', 'What did you want to', 'Why do you want to'], 'ワダヤワナ', 'weak', '「ワダヤワナ」とひとかたまりになります。'],
    ["I'm going to have to leave.", 'going to have to', ['going to have to', 'going to', 'have to'], 'ガナハフタ', 'weak', 'gonna と hafta が続いて「ガナハフタ」。'],
    ["It's not that big of a deal.", 'big of a deal', ['big of a deal', 'big deal', 'big idea'], 'ビガヴァディーウ', 'link', 'big of a がつながって「ビガヴァ」。'],
    ['Did you end up going?', 'end up', ['end up', 'and up', 'ended up'], 'エンダップ', 'link', 'end と up がつながって「エンダップ」。'],
    ['I could have sworn it was here.', 'could have sworn', ['could have sworn', 'could swear', "couldn't swear"], 'クダヴスウォーン', 'weak', 'could have は「クダヴ」。'],
    ["Didn't you get it?", "Didn't you", ["Didn't you", "Don't you", 'Did you'], 'ディドゥンチュ', 'change', 't と you が混ざって「チュ」。'],
    ["It's up to you.", 'up to you', ['up to you', 'up to me', 'up for you'], 'アップトゥユー', 'weak', 'to は弱く短くなります。'],
    ['Hang on a sec.', 'Hang on a', ['Hang on a', 'Hang on', 'Hand on a'], 'ハンゴナ', 'link', 'hang on a がつながって「ハンゴナ」。'],
    ['Whatever you want.', 'Whatever you', ['Whatever you', 'Whenever you', 'Wherever you'], 'ワレヴァユー', 'flap', 'whatever の t が弾んで「ワレヴァ」。'],
    ["I've got to go.", 'got to', ['got to', 'have to', 'want to'], 'ガラ', 'flap', 'got to は「ガラ（gotta）」。'],
    ["I'd have done it differently.", "I'd have", ["I'd have", 'I had', "I'll have"], 'アイダヴ', 'weak', "I'd have は「アイダヴ」。have はとても弱いです。"],
    ["Let's call it a day.", 'call it a day', ['call it a day', 'call it a date', 'call it today'], 'コーリラデイ', 'flap', 'call it a がつながり、it の t が弾んで「コーリラ」。']
  ])
];

type G = [string, string, string];
const gr = (lv: number, rows: G[]): GrammarItem[] => rows.map(([ja, en, pt]) => ({ lv, ja, en, pt }));

export const MORE_GRAMMAR: GrammarItem[] = [
  ...gr(0, [
    ['これはペンです。', 'This is a pen.', 'This is ＋ もの で「これは〜です」。'],
    ['私は学生です。', 'I am a student.', 'I am ＋ 名詞。1つのものには a をつけます。'],
    ['私は犬を飼っています。', 'I have a dog.', '「主語 → 動詞 → もの」の順。'],
    ['彼女は私の姉です。', 'She is my sister.', 'She is ＋ だれ で「彼女は〜です」。'],
    ['とても暑いです。', 'It is very hot.', '天気や気温は It is で始めます。'],
    ['音楽が好きです。', 'I like music.', 'I like ＋ 好きなもの。'],
    ['東京出身です。', 'I am from Tokyo.', 'from ＋ 場所 で「〜出身」。'],
    ['これは私の車です。', 'This is my car.', 'my は名詞の前に置きます。'],
    ['彼は背が高いです。', 'He is tall.', 'He is ＋ ようす。'],
    ['パンを食べます。', 'I eat bread.', '「主語 → 動詞 → もの」の順。'],
    ['私たちは友だちです。', 'We are friends.', 'we のときは are。'],
    ['うれしいです。', 'I am happy.', 'I am ＋ 気持ち。'],
    ['これはあなたのかばんですか？', 'Is this your bag?', '質問は Is を先頭に出します。'],
    ['今日は寒いです。', 'It is cold today.', 'いつ（today）は最後に置きます。'],
    ['水を飲みます。', 'I drink water.', '「主語 → 動詞 → もの」の順。'],
    ['あなたは親切です。', 'You are kind.', 'you のときは are。'],
    ['私の名前はケンです。', 'My name is Ken.', 'My name is ＋ 名前。'],
    ['猫が見えます。', 'I see a cat.', 'see は「見える」。'],
    ['大丈夫ですか？', 'Are you OK?', '質問は Are を先頭に出します。'],
    ['助けが必要です。', 'I need help.', 'I need ＋ 必要なもの。'],
    ['バスが遅れています。', 'The bus is late.', '決まったものには the をつけます。'],
    ['これはとても大きいです。', 'This is very big.', 'very は形容詞の前に置きます。']
  ]),
  ...gr(1, [
    ['7時に起きます。', 'I get up at seven.', '時刻は at ＋ 時間。'],
    ['彼女は肉を食べません。', "She doesn't eat meat.", 'she の否定は doesn\'t ＋ 動詞。'],
    ['コーヒーは好きですか？', 'Do you like coffee?', '一般動詞の質問は Do を先頭に。'],
    ['どこに住んでいますか？', 'Where do you live?', '疑問詞 ＋ do you ＋ 動詞。'],
    ['昨日公園に行きました。', 'I went to the park yesterday.', 'go の過去形は went。'],
    ['彼は日曜日にサッカーをします。', 'He plays soccer on Sundays.', '曜日は on。he なので plays。'],
    ['泳げますか？', 'Can you swim?', 'Can を先頭にして質問。'],
    ['フランス語は話せません。', "I can't speak French.", 'can\'t ＋ 動詞 で「〜できない」。'],
    ['何がほしいですか？', 'What do you want?', 'What ＋ do you ＋ 動詞。'],
    ['ベッドの上に猫がいます。', 'There is a cat on the bed.', 'There is ＋ もの ＋ 場所。'],
    ['先週は忙しかったです。', 'I was busy last week.', 'am の過去形は was。'],
    ['窓を開けてください。', 'Please open the window.', 'Please ＋ 動詞 でていねいなお願い。'],
    ['何歳ですか？', 'How old are you?', 'How old ＋ are you。'],
    ['一緒に昼ごはんを食べました。', 'We had lunch together.', 'have の過去形は had。'],
    ['母は看護師です。', 'My mother is a nurse.', '職業には a をつけます。'],
    ['それに触らないで。', "Don't touch it.", 'Don\'t ＋ 動詞 で「〜しないで」。'],
    ['本を読んでいるところです。', 'I am reading a book.', 'am ＋ -ing で「〜しているところ」。']
  ]),
  ...gr(2, [
    ['ここに5年住んでいます。', 'I have lived here for five years.', 'have ＋ 過去分詞 ＋ for 期間。'],
    ['彼女は料理が得意です。', 'She is good at cooking.', 'be good at ＋ -ing。'],
    ['作るのは簡単です。', 'It is easy to make.', 'It is ＋ 形容詞 ＋ to ～。'],
    ['鍵を探しています。', "I'm looking for my key.", 'look for で「探す」。'],
    ['今まで見た中でいちばんの映画です。', 'This is the best movie I have ever seen.', 'the best ＋ 名詞 ＋ I have ever ～。'],
    ['家に着いたら電話します。', 'I will call you when I get home.', 'when のあとは未来でも現在形。'],
    ['銀行がどこにあるか知っていますか？', 'Do you know where the bank is?', '文の中の疑問文は「where ＋ 主語 ＋ 動詞」。'],
    ['彼はここで待つように言いました。', 'He told me to wait here.', 'tell ＋ 人 ＋ to ～。'],
    ['日本の歴史に興味があります。', "I'm interested in Japanese history.", 'be interested in ＋ もの。'],
    ['家にいることにしました。', 'We decided to stay home.', 'decide to ＋ 動詞。'],
    ['映画は本よりおもしろかった。', 'The movie was more exciting than the book.', '長い形容詞は more ～ than。'],
    ['そこまでどのくらいかかりますか？', 'How long does it take to get there?', 'How long does it take to ～?']
  ]),
  ...gr(3, [
    ['もし私があなたなら、受け入れるでしょう。', 'If I were you, I would accept it.', '今とちがう仮定は If ＋ were, would ～。'],
    ['こんなに美しい景色は見たことがありません。', 'I have never seen such a beautiful view.', 'such a ＋ 形容詞 ＋ 名詞。'],
    ['昨日買った本はおもしろいです。', 'The book that I bought yesterday is interesting.', 'that ～ が book を説明します。'],
    ['彼女は一人暮らしに慣れています。', 'She is used to living alone.', 'be used to ＋ -ing。'],
    ['彼が来るかどうかわかりません。', "I'm not sure whether he will come.", 'whether ＋ 主語 ＋ 動詞 で「〜かどうか」。'],
    ['彼は天才だと言われています。', 'It is said that he is a genius.', 'It is said that ～。'],
    ['昨日髪を切ってもらいました。', 'I had my hair cut yesterday.', 'have ＋ もの ＋ 過去分詞 で「〜してもらう」。'],
    ['何も持ってくる必要はありません。', "You don't have to bring anything.", 'don\'t have to で「〜しなくていい」。'],
    ['練習すればするほど上手になります。', 'The more you practice, the better you get.', 'The 比較級 ～, the 比較級 ～。'],
    ['彼女は今何をしているのかな。', 'I wonder what she is doing now.', 'I wonder ＋ 疑問詞 ＋ 主語 ＋ 動詞。']
  ]),
  ...gr(4, [
    ['知っていたら、もっと早く来たのに。', 'Had I known, I would have come earlier.', 'If を省くと Had I known と倒置します。'],
    ['昨日になって初めてその知らせを聞いた。', 'It was not until yesterday that I heard the news.', 'It was not until ～ that … で「〜になって初めて…」。'],
    ['彼が出るとすぐに雨が降り出した。', 'No sooner had he left than it began to rain.', 'No sooner had ＋ 主語 ＋ 過去分詞 ～ than …。'],
    ['いちばん大切なのはあなたの努力です。', 'What matters most is your effort.', 'What ～ が主語になります。'],
    ['彼女はパリに住んでいたと言われている。', 'She is said to have lived in Paris.', 'be said to have ＋ 過去分詞。'],
    ['すぐに返事をいただけるとありがたいです。', "I'd appreciate it if you could reply soon.", "I'd appreciate it if ～ はていねいなお願い。"],
    ['彼が謝って初めて彼女は許した。', 'Not until he apologized did she forgive him.', 'Not until が文頭だと did she と倒置します。'],
    ['その問題は詳しく話し合う価値がある。', 'The issue is worth discussing in detail.', 'be worth ＋ -ing。']
  ])
];

type P = [string, string, string];
const sp = (lv: number, rows: P[]): SpeakItem[] => rows.map(([t, f, tip]) => ({ lv, t, f, tip }));

export const MORE_SPEAK: SpeakItem[] = [
  ...sp(0, [
    ['Good night.', 'あいさつ', 'night の t は止めるだけ。「グッナイッ」。'],
    ['Nice to meet you.', 'つなげて読む', 'meet you は「ミーチュ」とつなげます。'],
    ['Thank you very much.', 'TH と V', 'thank は舌を歯に、very は歯を下唇に当てます。'],
    ["I'm sorry.", 'R', 'sorry の r は舌をどこにもつけずに。'],
    ['Coffee, please.', 'F', 'coffee の f は歯を下唇に当てて息を出します。'],
    ['How are you?', 'あいさつ', 'how と are をつなげて「ハワユー」。'],
    ['Me too.', 'あいさつ', 'too ははっきり伸ばして「トゥー」。'],
    ['See you later.', 'T の弾み', 'later の t を軽く弾いて「レイラー」。'],
    ['No, thank you.', 'TH', 'thank の th は舌を歯に当てて息を出します。'],
    ['Have a nice day.', 'つなげて読む', 'have a を「ハヴァ」とつなげます。']
  ]),
  ...sp(1, [
    ['My name is Ken.', '自己紹介', 'name の n で終わる音をしっかり。is と Ken は短く。'],
    ['I live in Tokyo.', 'L と V', 'live の l は舌先を歯ぐきに、v は歯を下唇に。'],
    ["I'm from Japan.", 'F', 'from の f は歯と下唇。「フロム」の「フ」を強めに。'],
    ['I like reading books.', 'L と R', 'like は L、reading は R。舌の位置を変えます。'],
    ["It's very cold today.", 'V', 'very の v は歯を下唇に当てて震わせます。'],
    ['Where is the station?', 'W と TH', 'where は唇をすぼめて、the は舌を歯に。'],
    ["I'll have a coffee.", 'つなげて読む', 'have a を「ハヴァ」とつなげます。'],
    ['Can I have the menu?', 'つなげて読む', 'can I を「キャナイ」とつなげます。'],
    ['What time is it now?', 'T の弾み', 'what time は t を1回だけ。is it を「イズィッ」とつなげます。'],
    ['I usually walk to work.', 'W', 'walk と work は唇を丸めて。walk の l は発音しません。']
  ]),
  ...sp(2, [
    ["I'd like to check in, please.", '旅行のひとこと', 'check in を「チェッキン」とつなげます。'],
    ['Could you say that again?', 'TH', 'that の th は舌を歯に当てたまま声を出します。'],
    ["I've been to London twice.", 'V と L', 'I\'ve の v、London の l をはっきり。'],
    ['The weather is really nice.', 'TH と R', 'weather の th、really の r と l を意識して。'],
    ["I'm looking forward to it.", 'F と R', 'forward の f と r。to it は「トゥイッ」。'],
    ['Let me think about it.', 'TH', 'think の th は息を出す音。about it は「アバウリッ」。'],
    ['I have a reservation for two.', 'R と V', 'reservation の r と v をはっきり。'],
    ['Where can I buy a ticket?', 'つなげて読む', 'can I を「キャナイ」、buy a を「バイア」。'],
    ["It's a little expensive.", 'T の弾み', 'little の t を弾いて「リルウ」。']
  ]),
  ...sp(3, [
    ["I'd rather stay home tonight.", 'TH と R', 'rather の th は声を出す音。'],
    ['Three free throws.', 'TH・F・R', 'three と throws は舌を歯に、free は歯を下唇に。'],
    ['Would you mind opening the window?', 'W', 'would と window は唇をすぼめて。would you は「ウッジュ」。'],
    ['I really appreciate your help.', 'R と L', 'really は R→L。appreciate は「アプリーシエイ」。'],
    ["Let's work it out together.", 'W・R・TH', 'work it out を「ワーキラウ」とつなげます。'],
    ['The world is full of wonderful things.', 'W・R・L', 'world は難しい音。「ワーゥド」と舌を奥に引いてから歯ぐきへ。']
  ]),
  ...sp(4, [
    ['Thoroughly thought through.', 'TH と R', '3つの th はすべて舌を歯に当てて息を出します。'],
    ['The vast majority of voters were very worried.', 'V と W', 'v は歯と下唇、w は唇をすぼめる。交互に出てきます。'],
    ["I'd have preferred a later flight.", 'R・L・F', 'preferred の r、later の l、flight の f と l。'],
    ['Rarely have I seen such a wonderful view.', 'R・L・V・W', 'rarely は R→L、view は v、wonderful は w。']
  ])
];
