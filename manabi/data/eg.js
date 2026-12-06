/* 英語：文法（高1〜高3）。例文・問題はすべてこのサイトで作ったもの。🔊はブラウザの読み上げ機能 */
(function () {
STUDY_DATA("eg", [
{
 id: "eg-pattern", no: "文法 1", title: "文の形（5つの文型）", tags: ["lang"], keys: "SV SVC SVO SVOO SVOC 文型 主語 動詞 補語 目的語",
 kids: "英語の文は「だれが・どうする・なにを」の順番がとても大事。ならび方は大きく5つだけです。",
 kidsLong: "日本語は「ぼくは りんごを 食べる」でも「りんごを ぼくは 食べる」でも通じます。でも英語は、<b>ならべる順番で意味が決まる</b>ことばです。<br>Dogs chase cats.（犬がねこを追いかける）と Cats chase dogs.（ねこが犬を追いかける）は、単語は同じでも、意味が反対になります。",
 points: [
  "S＝主語（だれが）、V＝動詞（どうする）、C＝補語（Sや O が「何か・どんなか」）、O＝目的語（何を・だれに）",
  "第1文型 SV／第2文型 SVC（S＝C）／第3文型 SVO／第4文型 SVOO（だれに・何を）／第5文型 SVOC（O＝C）",
  "SVC の C と、SVOC の C は「イコールの関係」になる（She is happy. → she＝happy）",
  "SVOO は SVO＋to／for に言いかえられる（give 系は to、make・buy 系は for）"
 ],
 sentences: [
  ["The baby smiled.", "赤ちゃんがほほえんだ。", "SV（第1文型）"],
  ["This soup tastes salty.", "このスープはしょっぱい味がする。", "SVC：soup＝salty"],
  ["My grandmother gave me an old map.", "祖母が私に古い地図をくれた。", "SVOO：me（だれに）＋an old map（何を）"],
  ["The news made everyone quiet.", "その知らせで、みんな静かになった。", "SVOC：everyone＝quiet"]
 ],
 practice: [
  { lv: 1, q: "次の文の文型を答えなさい。", en: "She became a nurse.", a: "she＝a nurse の関係があるので、C（補語）です。", ans: "第2文型（SVC）" },
  { lv: 1, q: "日本語に合うように並べかえなさい。「父は私に自転車を買ってくれた。」（me / bought / my father / a bike）", a: "「だれに・何を」の順で SVOO。", ans: "My father bought me a bike." },
  { lv: 2, q: "書きかえなさい。I sent my friend a postcard. ＝ I sent a postcard (　) my friend.", a: "send は「相手に届ける」動詞なので to。", ans: "to" },
  { lv: 2, q: "次の2文の意味のちがいを説明しなさい。(a) He made her a cake. (b) He made her happy.", a: "(a) は her＋a cake で「彼女に（ケーキを）作った」SVOO。(b) は her＝happy の関係で「彼女を幸せにした」SVOC。", ans: "(a) 彼女にケーキを作った（SVOO）／(b) 彼女を幸せにした（SVOC）" },
  { lv: 3, q: "誤りを直しなさい。The room kept warmly all night.", a: "keep＋C（形容詞）で「〜のままである」。C には副詞ではなく形容詞が入ります。", ans: "warmly → warm" }
 ],
 mistakes: ["SVC の C に副詞を入れる（look happily ✕ → look happy ○）", "SVOO で「何を」を先に置く（gave a book him ✕）"]
},
{
 id: "eg-tense", no: "文法 2", title: "時制（現在・過去・未来・進行形）", tags: ["lang"], keys: "現在形 過去形 未来 will be going to 進行形",
 kids: "「いつのこと？」を動詞の形で表すのが時制。いつもすること・今していること・前にしたこと・これからすることを使い分けます。",
 points: [
  "現在形＝いつもの習慣・変わらない事実（The sun rises in the east.）",
  "現在進行形 be＋〜ing＝今まさにしている途中のこと",
  "過去形＝過去の1回のこと・過去の習慣。過去進行形＝そのとき〜している途中だった",
  "will＝その場で決めた・予想する未来／be going to＝前から決めていた予定・目に見える兆し",
  "時・条件を表す when / if の中は、未来のことでも現在形（If it rains tomorrow, ...）"
 ],
 sentences: [
  ["Water boils at 100 degrees Celsius.", "水はセ氏100度でふっとうする。", "変わらない事実は現在形"],
  ["I was taking a bath when you called me.", "あなたが電話してきたとき、私はおふろに入っていた。", "過去進行形＋過去形"],
  ["Look at those dark clouds. It's going to rain.", "あの黒い雲を見て。雨が降りそうだ。", "見える兆し → be going to"],
  ["I'll call you when I get home.", "家に着いたら電話するね。", "when の中は現在形（get）"]
 ],
 practice: [
  { lv: 1, q: "（　）内を正しい形に。My brother usually (go) to school by bus.", a: "いつもの習慣で、主語は3人称単数。", ans: "goes" },
  { lv: 1, q: "（　）内を正しい形に。Listen! Someone (sing) in the next room.", a: "Listen! があるので「今まさに」。", ans: "is singing" },
  { lv: 2, q: "（　）内を正しい形に。Please wait here until I (come) back.", a: "until は時を表す接続詞。中は未来でも現在形。", ans: "come" },
  { lv: 2, q: "誤りを直しなさい。I am knowing the answer.", a: "know は「状態」を表す動詞なので、ふつう進行形にしません。", ans: "I know the answer." },
  { lv: 3, q: "2文の意味のちがいを説明しなさい。(a) The bus stops here. (b) The bus is stopping here.", a: "(a) はいつもここに止まる（時刻表のような決まり）。(b) は今まさに止まろうとしている。", ans: "(a) 決まり・習慣／(b) 今の動き" }
 ],
 mistakes: ["状態動詞（know, like, have「持っている」など）を進行形にする", "if / when の中に will を入れる"]
},
{
 id: "eg-perfect", no: "文法 3", title: "完了形（現在完了・過去完了・未来完了）", tags: ["lang"], keys: "have 過去分詞 現在完了 継続 経験 完了 過去完了 大過去",
 kids: "「前からのことが、今とつながっている」と言いたいときの形。日本語にはない考え方なので、いちばん大事な文法の一つです。",
 kidsLong: "I lost my key.（かぎをなくした）は、過去のできごとを言うだけ。<br>I have lost my key.（かぎをなくしてしまった）は、<b>今もかぎがなくて困っている</b>ことまで伝わります。過去と今を「橋わたし」するのが現在完了です。",
 points: [
  "現在完了 have / has＋過去分詞。意味は「完了・結果」「経験」「継続」の3つ",
  "完了（already, just, yet）／経験（ever, never, 〜 times, before）／継続（for, since）",
  "現在完了は、はっきり過去を表すことば（yesterday, ago, when 〜?）といっしょに使えない",
  "過去完了 had＋過去分詞＝過去のある時点より前のこと（大過去）や、その時までの継続",
  "未来完了 will have＋過去分詞＝未来のある時点までに〜し終えている"
 ],
 sentences: [
  ["I have just finished my homework.", "ちょうど宿題が終わったところだ。", "完了"],
  ["Have you ever seen a shooting star?", "流れ星を見たことがある？", "経験"],
  ["We have lived in this town since 2019.", "私たちは2019年からこの町に住んでいる。", "継続"],
  ["When I got to the station, the train had already left.", "駅に着いたとき、電車はもう出てしまっていた。", "過去完了：着いたより前に出発"]
 ],
 practice: [
  { lv: 1, q: "（　）に for か since を入れなさい。I have known her (　) ten years.", a: "期間（10年間）は for、起点（〜から）は since。", ans: "for" },
  { lv: 1, q: "日本語にしなさい。", en: "I have never been to Hokkaido.", a: "have been to は「行ったことがある」（経験）。never で否定。", ans: "私は北海道に行ったことが一度もない。" },
  { lv: 2, q: "誤りを直しなさい。I have visited Kyoto last year.", a: "last year ははっきりした過去なので、過去形にします。", ans: "I visited Kyoto last year." },
  { lv: 2, q: "（　）内を正しい形に。She told me that she (lose) her umbrella.", a: "told（過去）より前になくした → 過去完了。", ans: "had lost" },
  { lv: 3, q: "（　）内を正しい形に。By next March, I (study) English for ten years.", a: "未来の時点までの継続 → 未来完了（進行形も可）。", ans: "will have studied（will have been studying）" }
 ],
 mistakes: ["ago・last week・When 〜? と現在完了をいっしょに使う", "have gone to（行ってしまって今いない）と have been to（行ったことがある）の混同"]
},
{
 id: "eg-modal", no: "文法 4", title: "助動詞", tags: ["lang"], keys: "can may must should will would could might have to 助動詞 過去分詞",
 kids: "動詞の前に置いて「できる」「〜かもしれない」「〜しなきゃ」などの気持ちを足す小さなことば。",
 points: [
  "can（能力・可能）、may（許可・推量）、must（義務・強い確信）、should（〜すべき・〜のはず）",
  "must＝話し手の判断で「〜しなければ」、have to＝まわりの事情で「〜しなければ」",
  "must not＝〜してはいけない（禁止）、don't have to＝〜しなくてよい（不必要）",
  "助動詞＋have＋過去分詞＝過去への推量・後悔：must have done（〜したにちがいない）、should have done（〜すべきだったのに）、can't have done（〜したはずがない）",
  "would / could は、ていねいなお願いにも使う（Could you 〜?）"
 ],
 sentences: [
  ["You must not swim in this river.", "この川で泳いではいけない。", "禁止"],
  ["You don't have to bring lunch tomorrow.", "明日はお弁当を持ってこなくてよい。", "不必要"],
  ["She must have forgotten our meeting.", "彼女は打ち合わせを忘れていたにちがいない。", "過去への強い推量"],
  ["I should have left home earlier.", "もっと早く家を出るべきだった。", "過去への後悔"]
 ],
 practice: [
  { lv: 1, q: "日本語に合うように（　）を埋めなさい。「窓を開けてもいいですか。」(　) I open the window?", a: "許可をたずねる May I（Can I）。", ans: "May（Can）" },
  { lv: 1, q: "must not と don't have to の意味のちがいを答えなさい。", a: "must not は禁止、don't have to は不必要。", ans: "must not＝してはいけない／don't have to＝しなくてよい" },
  { lv: 2, q: "日本語にしなさい。", en: "He can't have said such a thing.", a: "can't have done＝〜したはずがない。", ans: "彼がそんなことを言ったはずがない。" },
  { lv: 2, q: "英語にしなさい。「その試合を見に行けばよかった。」", a: "過去への後悔 should have＋過去分詞。", ans: "I should have gone to see the game." },
  { lv: 3, q: "（　）に入る最も適切なものを選びなさい。The road is wet. It (　) rained last night. ① must ② must have ③ should ④ can", a: "道がぬれているという今の証拠から、昨夜のことを強く推量 → must have＋過去分詞。", ans: "② must have" }
 ],
 mistakes: ["助動詞のあとに to や3単現の s をつける（He can swims ✕）", "must not を「しなくてよい」と訳す"]
},
{
 id: "eg-passive", no: "文法 5", title: "受け身（受動態）", tags: ["lang"], keys: "be 過去分詞 by 受動態 受け身",
 kids: "「〜される」という言い方。する人より、された物の方を主役にしたいときに使います。",
 points: [
  "形：be動詞＋過去分詞（＋by〜）。時制は be動詞で表す（was built, will be held, has been sold）",
  "する人が分からない・言う必要がないときは by〜 を省く",
  "助動詞つき：can be seen、進行形：is being repaired、完了形：has been finished",
  "SVOO の受け身は2通り（I was given a book. ／ A book was given to me.）",
  "by 以外の前置詞：be covered with、be known to、be made of（材料）／from（原料）"
 ],
 sentences: [
  ["This bridge was built about 400 years ago.", "この橋は約400年前に造られた。", ""],
  ["The concert will be held in the park.", "コンサートは公園で開かれる。", "未来の受け身"],
  ["The old station is being repaired now.", "古い駅は今、修理されているところだ。", "進行形の受け身"],
  ["The mountain was covered with snow.", "山は雪でおおわれていた。", "by ではなく with"]
 ],
 practice: [
  { lv: 1, q: "受け身の文にしなさい。Many people love this song.", a: "目的語 this song を主語にして、is loved by。", ans: "This song is loved by many people." },
  { lv: 1, q: "（　）内を正しい形に。English is (speak) in many countries.", a: "be＋過去分詞。", ans: "spoken" },
  { lv: 2, q: "（　）に前置詞を入れなさい。Cheese is made (　) milk.", a: "見た目が変わる原料は from（材料がそのまま見えるなら of）。", ans: "from" },
  { lv: 2, q: "受け身の文にしなさい。They have finished the work.", a: "完了形の受け身 has been＋過去分詞。", ans: "The work has been finished." },
  { lv: 3, q: "受け身の文にしなさい（主語は She）。They call her Hana.", a: "SVOC の受け身。C（Hana）はそのまま後ろに残る。", ans: "She is called Hana." }
 ],
 mistakes: ["be動詞をぬかす（The window broken ✕）", "自動詞を受け身にする（The accident was happened ✕ → happened）"]
},
{
 id: "eg-inf", no: "文法 6", title: "不定詞（to＋動詞の原形）", tags: ["lang"], keys: "to不定詞 名詞的用法 形容詞的用法 副詞的用法 too to enough to It is for to",
 kids: "to＋動詞で「〜すること」「〜するための」「〜するために」の3つの意味になる、べんりな形。",
 points: [
  "名詞的用法「〜すること」：To read books is fun. ／ I want to travel.",
  "形容詞的用法「〜するための・〜すべき」：something to drink、time to go",
  "副詞的用法「〜するために（目的）」「〜して（感情の原因）」「〜するとは（判断の根拠）」",
  "It is 〜 for 人 to do（人が〜するのは…だ）、too 〜 to do（〜すぎて…できない）、〜 enough to do（…するのに十分〜）",
  "使役・知覚：make / let / have＋O＋原形、see / hear＋O＋原形（to をつけない）"
 ],
 sentences: [
  ["My dream is to become a pilot.", "私の夢はパイロットになることだ。", "名詞的用法"],
  ["I need something to write with.", "何か書くもの（ペンなど）が必要だ。", "形容詞的。with を忘れない"],
  ["She went to the library to borrow some books.", "彼女は本を借りるために図書館へ行った。", "目的"],
  ["It is important for us to sleep well.", "よくねむることは、私たちにとって大切だ。", "It is 〜 for 人 to do"]
 ],
 practice: [
  { lv: 1, q: "日本語にしなさい。", en: "I was glad to hear the news.", a: "感情の原因を表す副詞的用法「〜して」。", ans: "私はその知らせを聞いてうれしかった。" },
  { lv: 1, q: "並べかえなさい。「何か温かい飲み物がほしい。」(something / drink / to / hot / I want)", a: "something＋形容詞＋to do の順。", ans: "I want something hot to drink." },
  { lv: 2, q: "too 〜 to を使って書きかえなさい。The box is so heavy that I can't carry it.", a: "too heavy for me to carry。it は文の主語と同じなので消える。", ans: "The box is too heavy for me to carry." },
  { lv: 2, q: "誤りを直しなさい。My mother made me to clean my room.", a: "使役の make のあとは原形不定詞（to なし）。", ans: "made me clean" },
  { lv: 3, q: "日本語にしなさい。", en: "He was careless to leave the door unlocked.", a: "判断の根拠「〜するとは」。", ans: "ドアのかぎをかけずにおくとは、彼は不注意だった。" }
 ],
 mistakes: ["make / let のあとに to をつける", "something to write（書く内容）と something to write with（書く道具）の混同"]
},
{
 id: "eg-gerund", no: "文法 7", title: "動名詞（〜ing＝〜すること）", tags: ["lang"], keys: "動名詞 enjoy finish stop remember forget 不定詞とのちがい",
 kids: "動詞に ing をつけると「〜すること」という名詞になります。前置詞のあとには必ずこの形。",
 points: [
  "主語・目的語・補語・前置詞の目的語になる（Thank you for coming.）",
  "動名詞だけを目的語にとる動詞：enjoy, finish, mind, avoid, give up, stop（〜するのをやめる）",
  "不定詞だけ：want, hope, decide, plan, expect",
  "意味が変わるもの：remember to do（忘れずに〜する）／remember doing（〜したことを覚えている）、stop to do（〜するために立ち止まる）／stop doing（〜するのをやめる）",
  "look forward to 〜ing、be used to 〜ing（〜に慣れている）の to は前置詞"
 ],
 sentences: [
  ["Would you mind opening the window?", "窓を開けていただけますか。", "mind＋〜ing"],
  ["I remember meeting him at the festival.", "お祭りで彼に会ったのを覚えている。", "過去のこと → 〜ing"],
  ["Remember to lock the door.", "忘れずにドアのかぎをかけてね。", "これからのこと → to do"],
  ["I'm looking forward to seeing you.", "あなたに会えるのを楽しみにしています。", "to は前置詞 → seeing"]
 ],
 practice: [
  { lv: 1, q: "（　）内を正しい形に。We enjoyed (swim) in the sea.", a: "enjoy は動名詞をとる。", ans: "swimming" },
  { lv: 1, q: "（　）内を正しい形に。I decided (study) abroad.", a: "decide は不定詞をとる。", ans: "to study" },
  { lv: 2, q: "意味のちがいを答えなさい。(a) He stopped smoking. (b) He stopped to smoke.", a: "(a) たばこを吸うのをやめた。(b) たばこを吸うために立ち止まった（手を止めた）。", ans: "(a) 吸うのをやめた／(b) 吸うために立ち止まった" },
  { lv: 3, q: "誤りを直しなさい。I'm used to get up early.", a: "be used to の to は前置詞なので動名詞。", ans: "getting" }
 ],
 mistakes: ["look forward to のあとを原形にする", "forget to do と forget doing の意味の取りちがえ"]
},
{
 id: "eg-participle", no: "文法 8", title: "分詞と分詞構文", tags: ["lang"], keys: "現在分詞 過去分詞 分詞構文 名詞を修飾 付帯状況 with",
 kids: "〜ing（している）や過去分詞（された）は、形容詞のように名詞を説明することもできます。",
 points: [
  "現在分詞＝「〜している」（a sleeping baby）、過去分詞＝「〜された」（a broken window）",
  "分詞1語なら名詞の前、ほかの語がつくと名詞の後ろ（the boy playing the piano）",
  "感情：exciting（わくわくさせる）／excited（わくわくした）。物が主語→〜ing、人が感じる→過去分詞",
  "分詞構文：接続詞と主語を省いて、分詞で文をつなぐ（時・理由・同時進行など）",
  "with＋O＋分詞（〜しながら・〜したまま）：with his eyes closed（目を閉じて）"
 ],
 sentences: [
  ["Look at the girl dancing on the stage.", "舞台でおどっている女の子を見て。", "後ろから修飾"],
  ["This is a book written in simple English.", "これはやさしい英語で書かれた本だ。", "過去分詞が後ろから"],
  ["The movie was exciting, so we were excited.", "映画がわくわくさせるものだったので、私たちはわくわくした。", ""],
  ["Walking along the river, I found a small turtle.", "川ぞいを歩いていると、小さなカメを見つけた。", "分詞構文（時）"]
 ],
 practice: [
  { lv: 1, q: "（　）内を正しい形に。Who is the man (stand) by the door?", a: "「立っている」→現在分詞。", ans: "standing" },
  { lv: 1, q: "（　）内を正しい形に。I was (surprise) at the news.", a: "人が「おどろかされた」→過去分詞。", ans: "surprised" },
  { lv: 2, q: "分詞構文に書きかえなさい。Because I was tired, I went to bed early.", a: "接続詞と主語を消し、was → being。Being はふつう省略できる。", ans: "(Being) tired, I went to bed early." },
  { lv: 3, q: "日本語にしなさい。", en: "She was listening to music with her eyes closed.", a: "with＋O＋過去分詞「〜したままで」。", ans: "彼女は目を閉じて音楽を聞いていた。" }
 ],
 mistakes: ["interesting と interested の取りちがえ（I'm interesting ✕＝私はおもしろい人だ）", "分詞構文で、分詞の主語と文の主語がずれる"]
},
{
 id: "eg-relative", no: "文法 9", title: "関係詞（who / which / that / what / where / when）", tags: ["lang"], keys: "関係代名詞 関係副詞 who which that whose what where when 非制限用法",
 kids: "名詞のうしろに「どんな人・どんな物か」の説明文をくっつける、のりのようなことば。",
 points: [
  "人→who（目的格 whom/who）、物→which、人・物どちらも→that、所有→whose",
  "目的格の関係代名詞は省略できる（the book (that) I bought）",
  "what＝the thing(s) which「〜すること・もの」。先行詞を含むので、前に名詞を置かない",
  "関係副詞：場所 where、時 when、理由 why、方法 how（the way と how は並べない）",
  "カンマつき（非制限用法）は「そして・それは」とつけ足す感じ。that は使えない"
 ],
 sentences: [
  ["I have a friend who lives in Canada.", "私にはカナダに住んでいる友だちがいる。", ""],
  ["This is the camera (that) my uncle gave me.", "これはおじがくれたカメラだ。", "目的格は省略できる"],
  ["What she said surprised everyone.", "彼女が言ったことは、みんなをおどろかせた。", "what＝〜すること"],
  ["Do you remember the day when we first met?", "私たちが初めて会った日を覚えている？", "関係副詞 when"]
 ],
 practice: [
  { lv: 1, q: "（　）に入る関係詞を答えなさい。I know a girl (　) father is a doctor.", a: "「その女の子の父」＝所有 → whose。", ans: "whose" },
  { lv: 1, q: "1文にしなさい。This is the house. My grandfather built it.", a: "it が目的格の which（that）にかわる。", ans: "This is the house (which / that) my grandfather built." },
  { lv: 2, q: "（　）に which か where を入れなさい。This is the town (　) I was born.", a: "I was born で文が完結しているので、場所を表す関係副詞。", ans: "where" },
  { lv: 2, q: "（　）に which か where を入れなさい。This is the town (　) I visited last year.", a: "visited の目的語がぬけているので関係代名詞。", ans: "which（that）" },
  { lv: 3, q: "誤りを直しなさい。This is the thing what I wanted.", a: "what は先行詞を含むので the thing と並べない。", ans: "This is what I wanted.（または the thing that I wanted）" }
 ],
 mistakes: ["where と which の使い分け（後ろの文が完全か、名詞がぬけているか）", "the way how をならべる"]
},
{
 id: "eg-compare", no: "文法 10", title: "比較（原級・比較級・最上級）", tags: ["lang", "number"], keys: "as as 比較級 than 最上級 the 倍数 the 比較級 the 比較級",
 kids: "「同じくらい」「〜より大きい」「いちばん大きい」を表す形。くらべる2つが、きちんと同じ種類かに注意。",
 points: [
  "原級 as 〜 as …（…と同じくらい〜）、not as 〜 as …（…ほど〜でない）",
  "比較級 -er / more 〜 than …、最上級 the -est / the most 〜 in（範囲）/ of（仲間）",
  "倍数：twice as 〜 as …、three times as 〜 as …",
  "強調は much / far＋比較級（much bigger）。very は比較級につけない",
  "the＋比較級, the＋比較級（〜すればするほど…）／比較級 and 比較級（ますます〜）"
 ],
 sentences: [
  ["My bag is twice as heavy as yours.", "私のかばんはあなたのより2倍重い。", "倍数"],
  ["Tokyo is much larger than my hometown.", "東京は私のふるさとよりずっと大きい。", "much で強調"],
  ["The more you practice, the better you will play.", "練習すればするほど、上手になる。", ""],
  ["This is the most beautiful view I have ever seen.", "これは今まで見た中でいちばん美しいながめだ。", ""]
 ],
 practice: [
  { lv: 1, q: "（　）内を正しい形に。This river is (long) than that one.", a: "than があるので比較級。", ans: "longer" },
  { lv: 1, q: "（　）に in か of を入れなさい。He is the tallest (　) the five boys.", a: "仲間（5人）の中では of、場所・集団では in。", ans: "of" },
  { lv: 2, q: "書きかえなさい。No other mountain in Japan is higher than Mt. Fuji. ＝ Mt. Fuji is (　)(　) mountain in Japan.", a: "最上級で言いかえる。", ans: "the highest" },
  { lv: 3, q: "誤りを直しなさい。The population of Tokyo is larger than Osaka.", a: "くらべるのは「人口」どうし。Osaka の人口＝that of Osaka。", ans: "than that of Osaka" }
 ],
 mistakes: ["比較級を very で強める（very taller ✕ → much taller）", "くらべる物がずれる（東京の人口と大阪の町そのものをくらべてしまう）"]
},
{
 id: "eg-subj", no: "文法 11", title: "仮定法（もし〜なら…なのに）", tags: ["lang"], keys: "仮定法過去 仮定法過去完了 I wish as if If it were not for without",
 kids: "「本当はちがうけれど、もし〜だったら」という空想を話すとき、動詞を1つ昔の形にします。",
 kidsLong: "「もし鳥だったら、空を飛べるのに」。本当は鳥ではありませんね。英語では、こういう<b>現実とちがう想像</b>を言うとき、わざと過去形を使います。If I were a bird, I could fly.<br>過去形を使うことで「今の現実から一歩はなれた話だよ」と相手に伝えているのです。",
 points: [
  "仮定法過去（今の事実と反対）：If＋S＋過去形, S＋would / could / might＋原形。be動詞はふつう were",
  "仮定法過去完了（過去の事実と反対）：If＋S＋had＋過去分詞, S＋would have＋過去分詞",
  "I wish＋仮定法（〜ならいいのに）、as if＋仮定法（まるで〜のように）",
  "If it were not for 〜 ＝ Without 〜（〜がなければ）",
  "If を省くと語順が入れかわる：Had I known 〜 ＝ If I had known 〜"
 ],
 sentences: [
  ["If I had more time, I would learn the guitar.", "もっと時間があれば、ギターを習うのに。", "今の事実と反対"],
  ["If you had left earlier, you would have caught the train.", "もっと早く出ていれば、電車に間に合ったのに。", "過去の事実と反対"],
  ["I wish I could speak French.", "フランス語が話せたらいいのに。", ""],
  ["Without water, no living things could survive.", "水がなければ、どんな生き物も生きられないだろう。", ""]
 ],
 practice: [
  { lv: 1, q: "（　）内を正しい形に。If I (be) you, I would tell him the truth.", a: "仮定法過去の be は were。", ans: "were" },
  { lv: 2, q: "（　）内を正しい形に。If it had not rained, we (go) on a picnic yesterday.", a: "過去の事実と反対 → would have＋過去分詞。", ans: "would have gone" },
  { lv: 2, q: "書きかえなさい。I'm sorry I can't swim. ＝ I wish I (　) swim.", a: "今できないことへの願い → 仮定法過去 could。", ans: "could" },
  { lv: 3, q: "If を使わずに書きかえなさい。If I had known her address, I would have written to her.", a: "If を省いて倒置。", ans: "Had I known her address, I would have written to her." }
 ],
 mistakes: ["If の文と、主文の時制をそろえ忘れる", "ただの条件（If it rains tomorrow, I will 〜）と仮定法の混同"]
},
{
 id: "eg-reported", no: "文法 12", title: "話法と時制の一致", tags: ["lang"], keys: "直接話法 間接話法 時制の一致 said told asked",
 kids: "人の言ったことを、そのまま「 」で伝えるか、自分のことばに直して伝えるか。直すときは時制や代名詞も合わせます。",
 points: [
  "主節が過去なら、that 以下も1つ過去にずらす（is → was、will → would、過去 → 過去完了）",
  "変わらない真理・今も続く習慣は、時制の一致を受けないことがある",
  "say to 人 → tell 人、疑問文は ask 人 if / whether 〜 や ask 人＋疑問詞＋S＋V",
  "命令文は tell 人 to do、依頼は ask 人 to do",
  "this → that、here → there、today → that day、tomorrow → the next day など"
 ],
 sentences: [
  ["She said that she was tired.", "彼女は疲れていると言った。", "is → was"],
  ["He asked me if I liked spicy food.", "彼は私に、からい食べ物が好きかとたずねた。", ""],
  ["My teacher told us to be quiet.", "先生は私たちに静かにするように言った。", "命令 → tell 人 to do"],
  ["We learned that the earth goes around the sun.", "地球は太陽のまわりを回っていると習った。", "変わらない真理は現在形のまま"]
 ],
 practice: [
  { lv: 1, q: "（　）内を正しい形に。I thought that he (will) come.", a: "thought（過去）に合わせて will → would。", ans: "would" },
  { lv: 2, q: "間接話法にしなさい。He said to me, \"I am busy today.\"", a: "said to → told、I → he、am → was、today → that day。", ans: "He told me (that) he was busy that day." },
  { lv: 2, q: "間接話法にしなさい。She said to me, \"Where do you live?\"", a: "疑問詞のあとは S＋V の順（肯定文の語順）。", ans: "She asked me where I lived." },
  { lv: 3, q: "間接話法にしなさい。Mom said to me, \"Don't watch TV too late.\"", a: "否定の命令は tell 人 not to do。", ans: "Mom told me not to watch TV too late." }
 ],
 mistakes: ["間接疑問で語順を疑問文のままにする（asked me where did I live ✕）", "代名詞（I / you）を話し手に合わせて変え忘れる"]
}
]);
})();
