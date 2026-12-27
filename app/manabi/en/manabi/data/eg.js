/* 英語：文法（高1〜高3）。例文・問題はすべてこのサイトで作ったもの。🔊はブラウザの読み上げ機能 */
(function () {
STUDY_DATA("eg", [
{
 id: "eg-pattern", no: "Grammar 1", title: "Sentence Shapes (the Five Patterns)", tags: ["lang"], keys: "SV SVC SVO SVOO SVOC sentence patterns subject verb complement object",
 kids: "In English, the order \"who, does what, to what\" really matters. There are just five main ways to line words up.",
 kidsLong: "In Japanese, both ぼくは りんごを 食べる and りんごを ぼくは 食べる make sense. But in English, <b>the order of the words decides the meaning</b>.<br>Dogs chase cats. (犬がねこを追いかける) and Cats chase dogs. (ねこが犬を追いかける) use the same words, but the meanings are opposite.",
 points: [
  "S = subject (who), V = verb (does what), C = complement (what or how the S or O is), O = object (what, or to whom)",
  "Pattern 1: SV / Pattern 2: SVC (S = C) / Pattern 3: SVO / Pattern 4: SVOO (to whom, what) / Pattern 5: SVOC (O = C)",
  "The C in SVC and the C in SVOC are an \"equals\" relationship (She is happy. → she = happy)",
  "SVOO can be reworded as SVO + to / for (to with give-type verbs, for with make and buy-type verbs)"
 ],
 sentences: [
  ["The baby smiled.", "赤ちゃんがほほえんだ。", "SV (Pattern 1)"],
  ["This soup tastes salty.", "このスープはしょっぱい味がする。", "SVC: soup = salty"],
  ["My grandmother gave me an old map.", "祖母が私に古い地図をくれた。", "SVOO: me (to whom) + an old map (what)"],
  ["The news made everyone quiet.", "その知らせで、みんな静かになった。", "SVOC: everyone = quiet"]
 ],
 practice: [
  { lv: 1, q: "Which sentence pattern is this?", en: "She became a nurse.", a: "Because she = a nurse, \"a nurse\" is a C (complement).", ans: "Pattern 2 (SVC)" },
  { lv: 1, q: "Put the words in order to match the Japanese. 「父は私に自転車を買ってくれた。」 (me / bought / my father / a bike)", a: "SVOO, in the order \"to whom, what.\"", ans: "My father bought me a bike." },
  { lv: 2, q: "Reword this. I sent my friend a postcard. = I sent a postcard ( ) my friend.", a: "Use to, because send is a verb about getting something to a person.", ans: "to" },
  { lv: 2, q: "Explain the difference in meaning between these 2 sentences. (a) He made her a cake. (b) He made her happy.", a: "(a) is her + a cake, \"made (a cake) for her\": SVOO. (b) has the relationship her = happy, \"caused her to be happy\": SVOC.", ans: "(a) He made a cake for her (SVOO) / (b) He caused her to be happy (SVOC)" },
  { lv: 3, q: "Correct the mistake. The room kept warmly all night.", a: "keep + C (adjective) means \"to stay that way.\" C takes an adjective, not an adverb.", ans: "warmly → warm" }
 ],
 mistakes: ["Using an adverb as the C in SVC (look happily ✕ → look happy ✓)", "Putting the \"what\" first in SVOO (gave a book him ✕)"]
},
{
 id: "eg-tense", no: "Grammar 2", title: "Tenses (Present, Past, Future, Progressive)", tags: ["lang"], keys: "present tense past tense future will be going to progressive",
 kids: "Tense uses the form of the verb to show when something happens. You choose between things you always do, things you are doing now, things you did before and things you will do.",
 points: [
  "Present = usual habits and facts that do not change (The sun rises in the east.)",
  "Present progressive, be + -ing = something you are in the middle of right now",
  "Past = something that happened once in the past, or a past habit. Past progressive = was in the middle of doing something at that time",
  "will = a future you decide on the spot or predict / be going to = a plan made earlier, or signs you can see",
  "Inside when / if clauses of time or condition, use the present tense even for the future (If it rains tomorrow, ...)"
 ],
 sentences: [
  ["Water boils at 100 degrees Celsius.", "水はセ氏100度でふっとうする。", "A fact that does not change takes the present tense"],
  ["I was taking a bath when you called me.", "あなたが電話してきたとき、私はおふろに入っていた。", "Past progressive + past"],
  ["Look at those dark clouds. It's going to rain.", "あの黒い雲を見て。雨が降りそうだ。", "A sign you can see → be going to"],
  ["I'll call you when I get home.", "家に着いたら電話するね。", "The present tense inside the when clause (get)"]
 ],
 practice: [
  { lv: 1, q: "Put the word in ( ) into the correct form. My brother usually (go) to school by bus.", a: "It is a usual habit, and the subject is third-person singular.", ans: "goes" },
  { lv: 1, q: "Put the word in ( ) into the correct form. Listen! Someone (sing) in the next room.", a: "Listen! tells you it is happening right now.", ans: "is singing" },
  { lv: 2, q: "Put the word in ( ) into the correct form. Please wait here until I (come) back.", a: "until is a conjunction of time. Use the present tense inside it, even for the future.", ans: "come" },
  { lv: 2, q: "Correct the mistake. I am knowing the answer.", a: "know is a verb that shows a state, so it is not normally used in the progressive.", ans: "I know the answer." },
  { lv: 3, q: "Explain the difference in meaning between these 2 sentences. (a) The bus stops here. (b) The bus is stopping here.", a: "(a) It always stops here (a set rule, like a timetable). (b) It is just coming to a stop right now.", ans: "(a) A rule or habit / (b) A movement happening now" }
 ],
 mistakes: ["Using state verbs (know, like, have when it means \"own,\" and so on) in the progressive", "Putting will inside an if / when clause"]
},
{
 id: "eg-perfect", no: "Grammar 3", title: "Perfect Tenses (Present, Past and Future Perfect)", tags: ["lang"], keys: "have past participle present perfect continuation experience completion past perfect earlier past",
 kids: "Use this form when you want to say that something from before is connected to now. Japanese does not have this idea, so it is one of the most important points of grammar.",
 kidsLong: "I lost my key. (かぎをなくした) only tells you what happened in the past.<br>I have lost my key. (かぎをなくしてしまった) also tells you that <b>I still don't have it and I'm in trouble now</b>. The present perfect builds a \"bridge\" between the past and now.",
 points: [
  "Present perfect: have / has + past participle. It has 3 meanings: completion or result, experience, and continuation",
  "Completion (already, just, yet) / experience (ever, never, ... times, before) / continuation (for, since)",
  "The present perfect cannot be used with words that clearly point to the past (yesterday, ago, when ...?)",
  "Past perfect: had + past participle = something before a certain point in the past, or something that continued up to then",
  "Future perfect: will have + past participle = will have finished doing something by a certain point in the future"
 ],
 sentences: [
  ["I have just finished my homework.", "ちょうど宿題が終わったところだ。", "Completion"],
  ["Have you ever seen a shooting star?", "流れ星を見たことがある？", "Experience"],
  ["We have lived in this town since 2019.", "私たちは2019年からこの町に住んでいる。", "Continuation"],
  ["When I got to the station, the train had already left.", "駅に着いたとき、電車はもう出てしまっていた。", "Past perfect: the train left before I arrived"]
 ],
 practice: [
  { lv: 1, q: "Fill in the blank ( ) with for or since. I have known her ( ) ten years.", a: "Use for with a length of time (ten years) and since with a starting point (from ...).", ans: "for" },
  { lv: 1, q: "Put this into Japanese.", en: "I have never been to Hokkaido.", a: "have been to means \"have visited at some time\" (experience): 行ったことがある. never makes it negative.", ans: "私は北海道に行ったことが一度もない。" },
  { lv: 2, q: "Correct the mistake. I have visited Kyoto last year.", a: "last year clearly points to the past, so use the past tense.", ans: "I visited Kyoto last year." },
  { lv: 2, q: "Put the word in ( ) into the correct form. She told me that she (lose) her umbrella.", a: "She lost it before told (past) → past perfect.", ans: "had lost" },
  { lv: 3, q: "Put the word in ( ) into the correct form. By next March, I (study) English for ten years.", a: "It continues up to a point in the future → future perfect (the progressive form is also fine).", ans: "will have studied (will have been studying)" }
 ],
 mistakes: ["Using the present perfect with ago, last week or When ...?", "Mixing up have gone to (went and is not here now) and have been to (has visited before)"]
},
{
 id: "eg-modal", no: "Grammar 4", title: "Modal Verbs", tags: ["lang"], keys: "can may must should will would could might have to modal verbs past participle",
 kids: "Small words that go before a verb to add a feeling such as \"be able to,\" \"maybe\" or \"need to.\"",
 points: [
  "can (ability, possibility), may (permission, guess), must (duty, strong certainty), should (ought to, is expected to)",
  "must = \"need to\" because the speaker thinks so, have to = \"need to\" because of the situation",
  "must not = you are not allowed to (prohibition), don't have to = you don't need to (not necessary)",
  "Modal + have + past participle = a guess or regret about the past: must have done (surely did), should have done (it would have been right to, but didn't), can't have done (surely did not)",
  "would / could are also used for polite requests (Could you ...?)"
 ],
 sentences: [
  ["You must not swim in this river.", "この川で泳いではいけない。", "Prohibition"],
  ["You don't have to bring lunch tomorrow.", "明日はお弁当を持ってこなくてよい。", "Not necessary"],
  ["She must have forgotten our meeting.", "彼女は打ち合わせを忘れていたにちがいない。", "A strong guess about the past"],
  ["I should have left home earlier.", "もっと早く家を出るべきだった。", "Regret about the past"]
 ],
 practice: [
  { lv: 1, q: "Fill in the blank ( ) to match the Japanese. 「窓を開けてもいいですか。」 ( ) I open the window?", a: "May I (Can I) asks for permission.", ans: "May (Can)" },
  { lv: 1, q: "Explain the difference in meaning between must not and don't have to.", a: "must not is a prohibition, and don't have to means it is not necessary.", ans: "must not = you are not allowed to / don't have to = you don't need to" },
  { lv: 2, q: "Put this into Japanese.", en: "He can't have said such a thing.", a: "can't have done = \"surely did not do\": 〜したはずがない.", ans: "彼がそんなことを言ったはずがない。" },
  { lv: 2, q: "Put this into English. 「その試合を見に行けばよかった。」", a: "Regret about the past: should have + past participle.", ans: "I should have gone to see the game." },
  { lv: 3, q: "Choose the best answer for the blank ( ). The road is wet. It ( ) rained last night. ① must ② must have ③ should ④ can", a: "The wet road is evidence now for a strong guess about last night → must have + past participle.", ans: "② must have" }
 ],
 mistakes: ["Adding to or the third-person singular -s after a modal verb (He can swims ✕)", "Taking must not to mean \"don't need to\""]
},
{
 id: "eg-passive", no: "Grammar 5", title: "The Passive (Passive Voice)", tags: ["lang"], keys: "be past participle by passive voice passive",
 kids: "This is how you say something \"is done.\" Use it when you want the thing acted on, not the person who acts, to be the star of the sentence.",
 points: [
  "Form: be + past participle (+ by ...). The be verb shows the tense (was built, will be held, has been sold)",
  "Leave out by ... when you don't know who did it or don't need to say",
  "With a modal: can be seen; progressive: is being repaired; perfect: has been finished",
  "SVOO has 2 passive forms (I was given a book. / A book was given to me.)",
  "Prepositions other than by: be covered with, be known to, be made of (a material you can still see) / from (a material that has changed)"
 ],
 sentences: [
  ["This bridge was built about 400 years ago.", "この橋は約400年前に造られた。", ""],
  ["The concert will be held in the park.", "コンサートは公園で開かれる。", "Future passive"],
  ["The old station is being repaired now.", "古い駅は今、修理されているところだ。", "Progressive passive"],
  ["The mountain was covered with snow.", "山は雪でおおわれていた。", "with, not by"]
 ],
 practice: [
  { lv: 1, q: "Make this sentence passive. Many people love this song.", a: "Make the object, this song, the subject, and use is loved by.", ans: "This song is loved by many people." },
  { lv: 1, q: "Put the word in ( ) into the correct form. English is (speak) in many countries.", a: "be + past participle.", ans: "spoken" },
  { lv: 2, q: "Fill in the blank ( ) with a preposition. Cheese is made ( ) milk.", a: "Use from when the material changes its look (use of if you can still see the material as it was).", ans: "from" },
  { lv: 2, q: "Make this sentence passive. They have finished the work.", a: "Perfect passive: has been + past participle.", ans: "The work has been finished." },
  { lv: 3, q: "Make this sentence passive (start with She). They call her Hana.", a: "The passive of SVOC. The C (Hana) stays right where it is, at the end.", ans: "She is called Hana." }
 ],
 mistakes: ["Leaving out the be verb (The window broken ✕)", "Making an intransitive verb passive (The accident was happened ✕ → happened)"]
},
{
 id: "eg-inf", no: "Grammar 6", title: "Infinitives (to + Base Verb)", tags: ["lang"], keys: "to-infinitive as a noun as an adjective as an adverb too to enough to It is for to",
 kids: "to + verb is a handy form with 3 meanings: \"doing something,\" \"for doing something\" and \"in order to do something.\"",
 points: [
  "Used as a noun, \"doing\": To read books is fun. / I want to travel.",
  "Used as an adjective, \"for doing\" or \"that should be done\": something to drink, time to go",
  "Used as an adverb: \"in order to\" (purpose), \"because of doing\" (the cause of a feeling), \"to do such a thing\" (the reason for a judgment)",
  "It is ... for someone to do (it is ... that someone does it), too ... to do (so ... that you can't), ... enough to do (as ... as you need to do it)",
  "Causing and sensing: make / let / have + O + base verb, see / hear + O + base verb (no to)"
 ],
 sentences: [
  ["My dream is to become a pilot.", "私の夢はパイロットになることだ。", "Used as a noun"],
  ["I need something to write with.", "何か書くもの（ペンなど）が必要だ。", "Used as an adjective. Don't forget with"],
  ["She went to the library to borrow some books.", "彼女は本を借りるために図書館へ行った。", "Purpose"],
  ["It is important for us to sleep well.", "よくねむることは、私たちにとって大切だ。", "It is ... for someone to do"]
 ],
 practice: [
  { lv: 1, q: "Put this into Japanese.", en: "I was glad to hear the news.", a: "Used as an adverb to show the cause of a feeling: 〜して.", ans: "私はその知らせを聞いてうれしかった。" },
  { lv: 1, q: "Put the words in order. 「何か温かい飲み物がほしい。」 (something / drink / to / hot / I want)", a: "The order is something + adjective + to do.", ans: "I want something hot to drink." },
  { lv: 2, q: "Reword this using too ... to. The box is so heavy that I can't carry it.", a: "too heavy for me to carry. The it disappears because it is the same as the subject of the sentence.", ans: "The box is too heavy for me to carry." },
  { lv: 2, q: "Correct the mistake. My mother made me to clean my room.", a: "After make (causing someone to do something), use the base verb (no to).", ans: "made me clean" },
  { lv: 3, q: "Put this into Japanese.", en: "He was careless to leave the door unlocked.", a: "The reason for a judgment: 〜するとは.", ans: "ドアのかぎをかけずにおくとは、彼は不注意だった。" }
 ],
 mistakes: ["Adding to after make / let", "Mixing up something to write (what you will write) and something to write with (the tool you write with)"]
},
{
 id: "eg-gerund", no: "Grammar 7", title: "Gerunds (-ing = Doing Something)", tags: ["lang"], keys: "gerund enjoy finish stop remember forget difference from infinitives",
 kids: "Add -ing to a verb and it becomes a noun that means \"doing something.\" After a preposition, always use this form.",
 points: [
  "It can be a subject, an object, a complement or the object of a preposition (Thank you for coming.)",
  "Verbs that take only a gerund as their object: enjoy, finish, mind, avoid, give up, stop (to quit doing)",
  "Infinitive only: want, hope, decide, plan, expect",
  "The meaning changes with these: remember to do (not forget to do) / remember doing (have a memory of doing), stop to do (pause in order to do) / stop doing (quit doing)",
  "The to in look forward to -ing and be used to -ing (be accustomed to doing) is a preposition"
 ],
 sentences: [
  ["Would you mind opening the window?", "窓を開けていただけますか。", "mind + -ing"],
  ["I remember meeting him at the festival.", "お祭りで彼に会ったのを覚えている。", "Something in the past → -ing"],
  ["Remember to lock the door.", "忘れずにドアのかぎをかけてね。", "Something still to come → to do"],
  ["I'm looking forward to seeing you.", "あなたに会えるのを楽しみにしています。", "to is a preposition → seeing"]
 ],
 practice: [
  { lv: 1, q: "Put the word in ( ) into the correct form. We enjoyed (swim) in the sea.", a: "enjoy takes a gerund.", ans: "swimming" },
  { lv: 1, q: "Put the word in ( ) into the correct form. I decided (study) abroad.", a: "decide takes an infinitive.", ans: "to study" },
  { lv: 2, q: "Explain the difference in meaning. (a) He stopped smoking. (b) He stopped to smoke.", a: "(a) He quit smoking. (b) He stopped walking (or stopped what he was doing) in order to smoke.", ans: "(a) Quit smoking / (b) Paused in order to smoke" },
  { lv: 3, q: "Correct the mistake. I'm used to get up early.", a: "The to in be used to is a preposition, so use a gerund.", ans: "getting" }
 ],
 mistakes: ["Using the base verb after look forward to", "Confusing the meanings of forget to do and forget doing"]
},
{
 id: "eg-participle", no: "Grammar 8", title: "Participles and Participle Clauses", tags: ["lang"], keys: "present participle past participle participle clause modifying nouns accompanying circumstances with",
 kids: "-ing words (\"doing\") and past participles (\"done\") can also describe nouns, just like adjectives.",
 points: [
  "Present participle = \"doing\" (a sleeping baby), past participle = \"done\" (a broken window)",
  "A participle by itself goes before the noun. With other words attached, it goes after the noun (the boy playing the piano)",
  "Feelings: exciting (it makes people excited) / excited (a person feels it). For the thing → -ing, for the person who feels → past participle",
  "Participle clauses: drop the conjunction and subject, and link the sentences with a participle (time, reason, happening at once and so on)",
  "with + O + participle (while doing, or in that state): with his eyes closed"
 ],
 sentences: [
  ["Look at the girl dancing on the stage.", "舞台でおどっている女の子を見て。", "Describes the noun from behind"],
  ["This is a book written in simple English.", "これはやさしい英語で書かれた本だ。", "The past participle comes after the noun"],
  ["The movie was exciting, so we were excited.", "映画がわくわくさせるものだったので、私たちはわくわくした。", ""],
  ["Walking along the river, I found a small turtle.", "川ぞいを歩いていると、小さなカメを見つけた。", "Participle clause (time)"]
 ],
 practice: [
  { lv: 1, q: "Put the word in ( ) into the correct form. Who is the man (stand) by the door?", a: "The man \"is standing\" → present participle.", ans: "standing" },
  { lv: 1, q: "Put the word in ( ) into the correct form. I was (surprise) at the news.", a: "The person \"was surprised\" by something → past participle.", ans: "surprised" },
  { lv: 2, q: "Reword this with a participle clause. Because I was tired, I went to bed early.", a: "Drop the conjunction and subject, and was → being. Being can usually be left out.", ans: "(Being) tired, I went to bed early." },
  { lv: 3, q: "Put this into Japanese.", en: "She was listening to music with her eyes closed.", a: "with + O + past participle, \"with something in that state\": 〜したままで.", ans: "彼女は目を閉じて音楽を聞いていた。" }
 ],
 mistakes: ["Mixing up interesting and interested (I'm interesting ✕ = I am a person others find interesting)", "Using a participle clause whose subject is different from the subject of the sentence"]
},
{
 id: "eg-relative", no: "Grammar 9", title: "Relative Words (who / which / that / what / where / when)", tags: ["lang"], keys: "relative pronoun relative adverb who which that whose what where when non-restrictive use",
 kids: "These words work like glue. They stick a description after a noun to tell you what kind of person or thing it is.",
 points: [
  "Person → who (object form whom/who), thing → which, person or thing → that, belonging → whose",
  "A relative pronoun that is an object can be left out (the book (that) I bought)",
  "what = the thing(s) which. It already includes the noun it refers to, so don't put a noun before it",
  "Relative adverbs: place where, time when, reason why, way how (don't use the way and how together)",
  "With a comma (non-restrictive use), it feels like adding \"and\" or \"and it.\" You cannot use that here"
 ],
 sentences: [
  ["I have a friend who lives in Canada.", "私にはカナダに住んでいる友だちがいる。", ""],
  ["This is the camera (that) my uncle gave me.", "これはおじがくれたカメラだ。", "The object form can be left out"],
  ["What she said surprised everyone.", "彼女が言ったことは、みんなをおどろかせた。", "what = the thing that"],
  ["Do you remember the day when we first met?", "私たちが初めて会った日を覚えている？", "Relative adverb when"]
 ],
 practice: [
  { lv: 1, q: "Fill in the blank ( ) with a relative word. I know a girl ( ) father is a doctor.", a: "\"That girl's father\" shows belonging → whose.", ans: "whose" },
  { lv: 1, q: "Make these into one sentence. This is the house. My grandfather built it.", a: "it changes to the object form which (that).", ans: "This is the house (which / that) my grandfather built." },
  { lv: 2, q: "Fill in the blank ( ) with which or where. This is the town ( ) I was born.", a: "I was born is a complete sentence, so use the relative adverb of place.", ans: "where" },
  { lv: 2, q: "Fill in the blank ( ) with which or where. This is the town ( ) I visited last year.", a: "The object of visited is missing, so use a relative pronoun.", ans: "which (that)" },
  { lv: 3, q: "Correct the mistake. This is the thing what I wanted.", a: "what already includes \"the thing,\" so don't put it next to the thing.", ans: "This is what I wanted. (or the thing that I wanted)" }
 ],
 mistakes: ["Choosing between where and which (is the part after it complete, or is a noun missing?)", "Putting the way and how together"]
},
{
 id: "eg-compare", no: "Grammar 10", title: "Comparisons (as ... as, -er, -est)", tags: ["lang", "number"], keys: "as as comparative than superlative the multiples the comparative the comparative",
 kids: "These forms mean \"about the same,\" \"bigger than\" and \"the biggest.\" Make sure the 2 things you compare are really the same kind of thing.",
 points: [
  "Same level: as ... as (equally ...), not as ... as (less ... than)",
  "Comparative: -er / more ... than, superlative: the -est / the most ... in (a place or group) / of (a set of members)",
  "Multiples: twice as ... as, three times as ... as",
  "To make it stronger, use much / far + comparative (much bigger). Don't use very with a comparative",
  "the + comparative, the + comparative (the more you do, the more ...) / comparative and comparative (more and more ...)"
 ],
 sentences: [
  ["My bag is twice as heavy as yours.", "私のかばんはあなたのより2倍重い。", "Multiples"],
  ["Tokyo is much larger than my hometown.", "東京は私のふるさとよりずっと大きい。", "much makes it stronger"],
  ["The more you practice, the better you will play.", "練習すればするほど、上手になる。", ""],
  ["This is the most beautiful view I have ever seen.", "これは今まで見た中でいちばん美しいながめだ。", ""]
 ],
 practice: [
  { lv: 1, q: "Put the word in ( ) into the correct form. This river is (long) than that one.", a: "There is a than, so use the comparative.", ans: "longer" },
  { lv: 1, q: "Fill in the blank ( ) with in or of. He is the tallest ( ) the five boys.", a: "Use of for a set of members (five boys), and in for a place or group.", ans: "of" },
  { lv: 2, q: "Reword this. No other mountain in Japan is higher than Mt. Fuji. = Mt. Fuji is ( )( ) mountain in Japan.", a: "Say it with the superlative.", ans: "the highest" },
  { lv: 3, q: "Correct the mistake. The population of Tokyo is larger than Osaka.", a: "Compare population with population. Osaka's population = that of Osaka.", ans: "than that of Osaka" }
 ],
 mistakes: ["Using very to strengthen a comparative (very taller ✕ → much taller)", "Comparing things that don't match (the population of Tokyo with the city of Osaka itself)"]
},
{
 id: "eg-subj", no: "Grammar 11", title: "The Subjunctive (If ... Were True)", tags: ["lang"], keys: "subjunctive past subjunctive past perfect I wish as if If it were not for without",
 kids: "When you talk about something imaginary (\"it isn't true, but if it were ...\"), you move the verb one step back into the past.",
 kidsLong: "Take 「もし鳥だったら、空を飛べるのに」. Of course, you are not really a bird. When English speakers talk about <b>something imagined that is different from reality</b>, they use the past tense on purpose. If I were a bird, I could fly.<br>The past tense tells the listener, \"This is one step away from what is real now.\"",
 points: [
  "Subjunctive past (the opposite of a fact now): If + S + past tense, S + would / could / might + base verb. The be verb is normally were",
  "Subjunctive past perfect (the opposite of a fact in the past): If + S + had + past participle, S + would have + past participle",
  "I wish + subjunctive (it would be nice if ...), as if + subjunctive (just like ...)",
  "If it were not for ... = Without ... (if there were no ...)",
  "If you leave out If, the word order changes: Had I known ... = If I had known ..."
 ],
 sentences: [
  ["If I had more time, I would learn the guitar.", "もっと時間があれば、ギターを習うのに。", "The opposite of a fact now"],
  ["If you had left earlier, you would have caught the train.", "もっと早く出ていれば、電車に間に合ったのに。", "The opposite of a past fact"],
  ["I wish I could speak French.", "フランス語が話せたらいいのに。", ""],
  ["Without water, no living things could survive.", "水がなければ、どんな生き物も生きられないだろう。", ""]
 ],
 practice: [
  { lv: 1, q: "Put the word in ( ) into the correct form. If I (be) you, I would tell him the truth.", a: "In the subjunctive past, be becomes were.", ans: "were" },
  { lv: 2, q: "Put the words in ( ) into the correct form. If it had not rained, we (go) on a picnic yesterday.", a: "The opposite of a past fact → would have + past participle.", ans: "would have gone" },
  { lv: 2, q: "Reword this. I'm sorry I can't swim. = I wish I ( ) swim.", a: "A wish about something you can't do now → subjunctive past could.", ans: "could" },
  { lv: 3, q: "Reword this without If. If I had known her address, I would have written to her.", a: "Leave out If and swap the word order.", ans: "Had I known her address, I would have written to her." }
 ],
 mistakes: ["Forgetting to match the tenses of the If clause and the main clause", "Mixing up a simple condition (If it rains tomorrow, I will ...) and the subjunctive"]
},
{
 id: "eg-reported", no: "Grammar 12", title: "Reported Speech and Matching Tenses", tags: ["lang"], keys: "direct speech indirect speech sequence of tenses said told asked",
 kids: "You can pass on what someone said exactly, inside \" \", or turn it into your own words. When you turn it into your own words, you also adjust the tense and the pronouns.",
 points: [
  "If the main clause is in the past, shift the that clause one step back too (is → was, will → would, past → past perfect)",
  "Truths that don't change and habits that still go on sometimes keep their tense",
  "say to someone → tell someone; for questions, ask someone if / whether ..., or ask someone + question word + S + V",
  "For commands, tell someone to do; for requests, ask someone to do",
  "this → that, here → there, today → that day, tomorrow → the next day, and so on"
 ],
 sentences: [
  ["She said that she was tired.", "彼女は疲れていると言った。", "is → was"],
  ["He asked me if I liked spicy food.", "彼は私に、からい食べ物が好きかとたずねた。", ""],
  ["My teacher told us to be quiet.", "先生は私たちに静かにするように言った。", "Command → tell someone to do"],
  ["We learned that the earth goes around the sun.", "地球は太陽のまわりを回っていると習った。", "A truth that doesn't change stays in the present tense"]
 ],
 practice: [
  { lv: 1, q: "Put the word in ( ) into the correct form. I thought that he (will) come.", a: "Match thought (past): will → would.", ans: "would" },
  { lv: 2, q: "Change this into indirect speech. He said to me, \"I am busy today.\"", a: "said to → told, I → he, am → was, today → that day.", ans: "He told me (that) he was busy that day." },
  { lv: 2, q: "Change this into indirect speech. She said to me, \"Where do you live?\"", a: "After the question word, the order is S + V (the same as in a statement).", ans: "She asked me where I lived." },
  { lv: 3, q: "Change this into indirect speech. Mom said to me, \"Don't watch TV too late.\"", a: "A negative command is tell someone not to do.", ans: "Mom told me not to watch TV too late." }
 ],
 mistakes: ["Keeping question word order in an indirect question (asked me where did I live ✕)", "Forgetting to change the pronouns (I / you) to match the speaker"]
}
]);
})();
