/* 国語：現代文の読み方・古文・漢文・書く力。古文・漢文の原文は、著作権の切れた古典（千年以上前の作品など）から短く引いています。説明・問題はこのサイトで作ったもの */
(function () {
STUDY_DATA("jg", [
{
 id: "jg-read", no: "Modern Japanese 1", title: "How to Read an Essay (Finding the Writer's Main Point)", tags: ["lang"], keys: "essay main point concrete and abstract contrast conjunctions pointing words summary paragraph",
 kids: "Even in a difficult text, the writer has only one or two main points. There are signs that help you find them.",
 points: [
  "An essay is made of a claim (what the writer wants to say) + reasons and examples. The claim is the summing-up (abstract) that comes before or after the examples (concrete)",
  "Watch the conjunctions: what follows しかし or だが (but) is important (what the writer really thinks). What follows つまり or 要するに (in short) is a summary",
  "Find a contrast (A and B, past and present, the West and Japan), and you can see where the writer stands",
  "For pointing words such as これ (this) and それ (that), look back to find what they refer to, then put it in and check that it fits",
  "Sum up each paragraph in one sentence. Join the sentences, and you have a summary"
 ],
 steps: ["First read to the end and find the topic (what it is about)", "Underline しかし (but), つまり (in short) and 〜ではないか (isn't it that ...?)", "Take notes on contrasts (A ⇔ B)", "Build your answers from the words in the text"],
 practice: [
  { lv: 1, q: "Which part of this passage is closer to the writer's main point? 「たしかに便利な道具は生活を豊かにする。しかし、道具に頼りすぎると、自分で考える力が失われる。」", a: "たしかに〜。しかし〜 (It is true that ... However, ...) is a pattern where the writer first accepts the other side's idea and then gives their own opinion. The main point comes after しかし.", ans: "「道具に頼りすぎると、自分で考える力が失われる」 (If we rely too much on tools, we lose the power to think for ourselves)" },
  { lv: 2, q: "Explain the relationship between \"concrete\" and \"abstract,\" using an example.", a: "Concrete = actual examples (apples, mandarin oranges, grapes). Abstract = the idea that groups them together (fruit). In an essay, the main point is often the part after the concrete examples, where the writer sums them up in abstract words.", ans: "Concrete = individual examples / abstract = the idea that groups them together" }
 ]
},
{
 id: "jw-essay", no: "Writing Skills", title: "A Pattern for Short Essays and Opinions", tags: ["lang"], keys: "short essay introduction body conclusion PREP counterargument evidence opinion essay",
 kids: "When you write an opinion, use the order \"conclusion → reason → example → conclusion again.\" It makes your point easier for readers to follow.",
 points: [
  "The PREP method: Point (conclusion) → Reason → Example → Point (repeat the conclusion)",
  "Introduction (the question and where you stand), body (reasons and evidence, and your answer to the other side), conclusion",
  "Evidence means facts, data and experience. \"Everyone says so\" is not evidence",
  "Bringing up the opposite opinion and answering it makes you more convincing",
  "Keep each sentence short. Don't keep repeating 〜と思う (I think)"
 ],
 practice: [
  { lv: 2, q: "Should high school students be allowed to bring smartphones to school? Write an opinion of about 200 Japanese characters using the PREP method. (There is no single right answer.)", a: "Example: [Conclusion] I think they should be allowed to bring them. [Reason] In a disaster or an emergency, they can get in touch with their families. [Example] In a big earthquake, there were cases where people could tell others they were safe by message even when phone calls did not go through. [Answer to the other side] Use during class can be prevented by setting rules about when phones may be used. [Conclusion] So I think students should be allowed to bring them, once rules are in place.", ans: "(Write your own opinion. You can also take the opposite side.)" }
 ]
}
]);
STUDY_DATA("jk", [
{
 id: "jk-basic", no: "Classical Japanese 1", title: "How to Read Classical Japanese (Old Spelling and Old Words)", tags: ["lang", "japan"], keys: "historical kana spelling old words Makura no Soshi The Pillow Book haru wa akebono Tsurezuregusa Taketori Monogatari kakari-musubi",
 kids: "You can read even the Japanese of 1,000 years ago once you know a few rules. けふ (kefu) is きょう (today), and をかし (wokashi) means \"interesting\" or \"lovely.\" People long ago felt very much as we do now.",
 points: [
  "Historical kana spelling: は・ひ・ふ・へ・ほ → わ・い・う・え・お, except at the start of a word (いふ → いう), and ゐ・ゑ・を → い・え・お",
  "\"au\" → \"ō\": やうやう → ようよう, \"eu\" → \"yō\": けふ → きょう",
  "Old words whose meanings have changed: をかし (charming), あはれ (deeply moving), うつくし (sweet and lovable), ありがたし (rare)",
  "Kakari-musubi (linked endings): with ぞ, なむ, や or か in the sentence, it ends in the attributive form (rentaikei). With こそ, it ends in the realis form (izenkei)",
  "The subject is often left out, so work out who is acting from the polite language and the words around it"
 ],
 sentences: [
  ["春はあけぼの。やうやう白くなりゆく山ぎは、少し明かりて、紫だちたる雲の細くたなびきたる。", "In spring, it is the dawn (that is best). The sky along the mountain ridges slowly turns white and grows a little brighter, and thin purplish clouds trail across it (how lovely).", "The opening of Makura no Soshi (The Pillow Book) by Sei Shonagon (Heian period)"],
  ["今は昔、竹取の翁といふものありけり。", "It is now a tale of long ago, but there was once a man known as the Old Bamboo Cutter.", "The opening of Taketori Monogatari (The Tale of the Bamboo Cutter). けり shows a past the speaker heard about from others"],
  ["祇園精舎の鐘の声、諸行無常の響きあり。", "The sound of the bells of the Gion monastery carries the message that all things pass and change.", "The opening of Heike Monogatari (The Tale of the Heike)"]
 ],
 practice: [
  { lv: 1, q: "Change these from historical kana spelling to modern spelling. ① いふ ② をかし ③ やうやう", a: "Except at the start of a word, the は row changes to the わ row, and the sound \"au\" becomes \"ō.\"", ans: "① いう ② おかし ③ ようよう" },
  { lv: 1, q: "Which is the correct meaning of the old word うつくし? A. beautiful B. sweet and lovable C. splendid", a: "In the Heian period, うつくし was the feeling of finding small things sweet and lovable.", ans: "B. sweet and lovable (かわいらしい)" },
  { lv: 2, q: "In 花ぞ咲きける, explain why the last word is ける and not けり.", a: "The linking particle ぞ makes the sentence end in the attributive form (kakari-musubi). The attributive form of けり is ける.", ans: "Because the linking particle ぞ calls for the attributive form (kakari-musubi)" }
 ],
 mistakes: ["Reading は as わ even at the start of a word (春 stays はる)", "Reading an old word as if it meant the same as today (をかし does not mean \"funny\")"]
}
]);
STUDY_DATA("jc", [
{
 id: "jc-basic", no: "Kanbun 1", title: "How to Read Kanbun, Classical Chinese (Return Marks and Japanese Readings)", tags: ["lang", "world"], keys: "return marks re mark one-two marks kakikudashi-bun silent characters Analects contradiction old Chinese sayings characters read twice",
 kids: "Kanbun is writing from old China. Japanese readers found a clever way to read it: they added marks (return marks, kaeriten) and changed the order to match Japanese.",
 points: [
  "Re mark (レ): read the character just below first, then go back up one character",
  "One-two marks (一・二): when you go back two or more characters, read the one marked 一 first, then go to 二",
  "Kakikudashi-bun: the text rewritten as Japanese with kanji and kana. The added endings are in hiragana",
  "Silent characters (okiji), such as 而, 於 and 矣, are sometimes not read",
  "Old Chinese sayings: many expressions still used in Japan come from kanbun, such as 矛盾 (contradiction), 漁夫の利 (a third party takes the prize) and 蛇足 (one detail too many)"
 ],
 sentences: [
  ["子曰はく、学びて時に之を習ふ、亦説ばしからずや。", "The Master (Confucius) said: You learn something, and from time to time you go over it again. Isn't that a joy!", "Analects of Confucius, Book 1 (Xue Er). 説ばし = joyful"],
  ["故きを温めて新しきを知る、以て師為るべし。", "Study the past again with care, and learn something new from it. Then you can be a teacher of others.", "Analects of Confucius, Book 2 (Wei Zheng). The source of the four-character saying 温故知新 (onko chishin)"]
 ],
 practice: [
  { lv: 1, q: "Briefly explain the story behind the word 矛盾 (mujun, \"contradiction\").", a: "A man was selling a spear that could pierce any shield and a shield that could stop any spear. When someone asked, \"What happens if you strike that shield with that spear?\" the man could not answer (from the Han Feizi).", ans: "The story of a spear that pierces anything and a shield that stops anything. It means that things do not add up" },
  { lv: 2, q: "Explain the meaning of 温故知新 (onko chishin), and write how you could use it in your own studies.", a: "To go back over old things and gain new ideas. Example: if you review the last unit, the next one is easier to understand.", ans: "To go back over old things and learn something new (example: reviewing helps you understand the next unit)" },
  { lv: 2, q: "With a return mark added, 読書 is read as 書を読む. Which return mark do you use?", a: "You read 書, below 読, first and then go back up one character to 読, so it is the re mark (レ).", ans: "Re mark (読レ書)" }
 ]
}
]);
})();
