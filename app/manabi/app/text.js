/* アプリの外わくの言葉（日本語・英語） */
window.HD_TEXT = {
  ja: {
    app: "まなびの森", tab: { home: "ホーム", manabi: "まなび", stars: "星と惑星", elements: "元素", koyomi: "こよみ" },
    about: { manabi: "高校の全教科を、やさしい説明と問題で", stars: "太陽系を立体で。今夜の星空も", elements: "118の元素を、見て、クイズで", koyomi: "日の出・月の形・見える惑星" },
    date: function (d) { return (d.getMonth() + 1) + "月" + d.getDate() + "日（" + "日月火水木金土"[d.getDay()] + "）"; },
    phase: ["新月", "三日月のころ", "上弦の月", "満ちていく月", "満月", "欠けていく月", "下弦の月", "新月に向かう月"], age: "月齢", rise: "日の出", set: "日の入り",
    quiz: "きょうの3問", lead: "いろいろな教科から3問。できなかった問題は、日をあけてもう一度出ます。", fin: "きょうの3問は終わりました。また、あした。", start: "はじめる", cont: "つづける", see: "結果を見る",
    streak: function (n) { return n + "日つづいています"; }, first: "きょうから始めましょう", none: "出せる問題がありません。設定で教科をえらんでください。",
    hint: "ヒントを見る", next: "次のヒント", answer: "答えを見る", ans: "答え：", how: "どうでしたか？", ok: "できた", again: "もう一度",
    all: "全部できました。すばらしい！", some: "「もう一度」の問題は、あした、また出ます。", more: "単元の名前を押すと、くわしい説明が開きます。",
    resume: "つづきから", walk: "森を歩く", settings: "設定", lang: "言葉（Language）", here: "いまいる場所から選ぶ", hereS: "いまいる場所", finding: "場所を調べています…", noloc: "場所が分かりませんでした。携帯の「位置情報」を入れるか、一覧から選んでください。", nogps: "場所を使う許可がありません。一覧から選べます。", nojp: "日本の中の場所として見つかりませんでした。一覧から選んでください。", got: function (c, p) { return "いまいる場所は「" + c + "」のあたりです。地域を「" + p + "」にしました。"; }, maybe: "境の近くです。ちがうときは、こちらを押してください。", hereN: "場所は、この機器の中で町を決めるためだけに使います。外へ送らず、残しません。",
    /* SND-20261227 */ snd: "音", sfx: "効果音", sfxN: "ボタンや、できたときの小さな音", sfxV: "効果音の大きさ", bgm: "くつろぎの曲", bgmV: "曲の大きさ", off: "とめる", tr: { asa: "朝の森", hoshi: "星の夜", hida: "ひだまり", ogawa: "小川と小鳥", ame: "やさしい雨" }, play: "曲を鳴らす", stop: "曲をとめる", on: "鳴っています",
    sndN: "曲は、えらんだときだけ鳴ります。アプリを開いただけでは鳴りません。", sndI: "鳴らないときは、携帯の消音と音量を確かめてください。", sndA: "マナーモードのときは、効果音は鳴りません（曲は鳴ります）。", /* GPS-20261227 */
    place: "地域", placeN: "こよみと星空の計算に使います", big: "字を大きくする",
    notify: "毎日お知らせする", notifyN: "きょうの3問の時間を知らせます", time: "お知らせの時刻", nTitle: "きょうの3問", nText: "3問だけ、やってみませんか。",
    denied: "お知らせが許可されていません。携帯の「設定」→「アプリ」→「まなびの森」→「通知」で、オンにできます。",
    easy: "やさしい問題だけにする", easyN: "★の問題だけを出します", aboutApp: "このアプリについて", credits: "出典とライセンス", privacy: "個人情報の扱い", message: "作者にメッセージを送る", license: "ライセンス",
    offline: "絵も全部入れて、電波なしで使う", offNow: "入れています", offOk: "入りました。電波がなくても使えます", offNg: "入らなかった絵があります。もう一度押してください",
    erase: "学習の記録を消す", eraseQ: "「できた」の印と、きょうの3問の記録を消します。元にもどせません。消しますか？"
  },
  en: {
    app: "Forest of Learning", tab: { home: "Home", manabi: "Learn", stars: "Planets", elements: "Elements", koyomi: "Sky" },
    about: { manabi: "Every high school subject, made simple", stars: "The solar system in 3D, and tonight's stars", elements: "All 118 elements, with a quiz", koyomi: "Sunrise, moon shape, visible planets" },
    date: function (d) { return d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }); },
    phase: ["New moon", "Crescent moon", "First quarter", "Growing moon", "Full moon", "Shrinking moon", "Last quarter", "Toward new moon"], age: "Moon age", rise: "Sunrise", set: "Sunset",
    quiz: "Today's 3 questions", lead: "Three questions from different subjects. Ones you miss come back after a few days.", fin: "You finished today's questions. See you tomorrow.", start: "Start", cont: "Continue", see: "See results",
    streak: function (n) { return n + (n === 1 ? " day" : " days") + " in a row"; }, first: "Start today", none: "No questions to show. Choose subjects in Settings.",
    hint: "Show a hint", next: "Next hint", answer: "Show the answer", ans: "Answer: ", how: "How did it go?", ok: "I got it", again: "Try again later",
    all: "All correct. Wonderful!", some: "The ones you missed will come back tomorrow.", more: "Tap a unit name to open its full explanation.",
    resume: "Pick up where you left off", walk: "Walk in the forest", settings: "Settings", lang: "Language（言葉）", here: "Use my current location", hereS: "My location", finding: "Finding your location…", noloc: "Your location was not found. Turn on location on your phone, or choose from the list.", nogps: "Location is not allowed. You can choose from the list.", nojp: "That does not look like a place in Japan. Please choose from the list.", got: function (c, p) { return "You are around " + c + ". The area is now " + p + "."; }, maybe: "You are near a border. If this is wrong, tap the right one.", hereN: "Your location is used only on this device to find the town. It is not sent or saved.",
    snd: "Sound", sfx: "Sound effects", sfxN: "Small sounds for buttons and correct answers", sfxV: "Effects volume", bgm: "Relaxing music", bgmV: "Music volume", off: "Stop", tr: { asa: "Morning forest", hoshi: "Starry night", hida: "Sunny spot", ogawa: "Stream and birds", ame: "Gentle rain" }, play: "Play music", stop: "Stop music", on: "Playing",
    sndN: "Music plays only when you choose it. It never starts when you open the app.", sndI: "If you hear nothing, check your phone's silent switch and volume.", sndA: "In silent mode, sound effects do not play. Music still plays.",
    place: "Area in Japan", placeN: "Used for the sky and star times", big: "Larger text",
    notify: "Daily reminder", notifyN: "Tells you when it is time for the 3 questions", time: "Reminder time", nTitle: "Today's 3 questions", nText: "Just three. Want to try?",
    denied: "Notifications are off. You can turn them on in your phone's Settings, under Apps, Forest of Learning, Notifications.",
    easy: "Easy questions only", easyN: "Shows only ★ questions", aboutApp: "About this app", credits: "Sources and licenses", privacy: "Privacy", message: "Send the author a message", license: "License",
    offline: "Save all pictures for offline use", offNow: "Saving", offOk: "Saved. It works without a signal", offNg: "Some pictures were not saved. Tap to try again",
    erase: "Erase learning records", eraseQ: "This erases your done marks and question records. It cannot be undone. Erase them?",
    pref: { "北海道": "Hokkaido", "青森県": "Aomori", "岩手県": "Iwate", "宮城県": "Miyagi", "秋田県": "Akita", "山形県": "Yamagata", "福島県": "Fukushima", "茨城県": "Ibaraki", "栃木県": "Tochigi", "群馬県": "Gunma", "埼玉県": "Saitama", "千葉県": "Chiba", "東京都": "Tokyo", "神奈川県": "Kanagawa", "新潟県": "Niigata", "富山県": "Toyama", "石川県": "Ishikawa", "福井県": "Fukui", "山梨県": "Yamanashi", "長野県": "Nagano", "岐阜県": "Gifu", "静岡県": "Shizuoka", "愛知県": "Aichi", "三重県": "Mie", "滋賀県": "Shiga", "京都府": "Kyoto", "大阪府": "Osaka", "兵庫県": "Hyogo", "奈良県": "Nara", "和歌山県": "Wakayama", "鳥取県": "Tottori", "島根県": "Shimane", "岡山県": "Okayama", "広島県": "Hiroshima", "山口県": "Yamaguchi", "徳島県": "Tokushima", "香川県": "Kagawa", "愛媛県": "Ehime", "高知県": "Kochi", "福岡県": "Fukuoka", "佐賀県": "Saga", "長崎県": "Nagasaki", "熊本県": "Kumamoto", "大分県": "Oita", "宮崎県": "Miyazaki", "鹿児島県": "Kagoshima", "沖縄県": "Okinawa" }
  }
};
