/* 英語：読む・書く・話す・単語。例文・英文はすべてこのサイトで作ったもの */
(function () {
STUDY_DATA("er", [
{
 id: "er-para", no: "読む 1", title: "パラグラフ・リーディング（段落の読み方）", tags: ["lang"], keys: "パラグラフ トピックセンテンス 主題文 支持文 結論文 ディスコースマーカー however therefore for example",
 kids: "英語の段落は「いちばん言いたいこと」が最初の文に来ることが多いです。最初の文をしっかり読めば、段落の中身が予想できます。",
 points: [
  "1段落＝1つの話題。最初の文（トピック・センテンス）が段落の要点であることが多い",
  "そのあとに理由・例（サポート）、最後にまとめ（結論文）",
  "つなぎことば（ディスコース・マーカー）に注目：However（しかし＝大事）、For example（例）、Therefore（だから＝結論）、In addition（さらに）",
  "知らない単語は前後から推測する。全部の単語を訳さなくても、筋はつかめる",
  "設問を先に読み、何を探して読むかを決める"
 ],
 sentences: [
  ["Sleep is more important for students than many people think.", "睡眠は、多くの人が思っているより生徒にとって大切だ。", "トピック・センテンス（段落の要点）"],
  ["For example, our brains organize what we learned during the day while we sleep.", "たとえば、脳はねむっている間に、その日に学んだことを整理する。", "For example → 例"],
  ["However, many high school students sleep less than seven hours.", "しかし、多くの高校生は7時間未満しかねむっていない。", "However → 筆者が問題にしたいこと"],
  ["Therefore, getting enough sleep is a simple way to study better.", "だから、十分にねむることは、よりよく勉強するためのかんたんな方法だ。", "Therefore → 結論"]
 ],
 practice: [
  { lv: 1, q: "上の4文でできた段落の、いちばん言いたいことを日本語で答えなさい。", a: "最初の文と、Therefore の文が要点です。", ans: "睡眠は生徒にとって大切で、十分にねむることがよい勉強法になる" },
  { lv: 2, q: "下線の単語の意味を推測しなさい。「The road was so narrow that two cars could not pass each other.」 narrow", a: "「2台の車がすれちがえない」ほどなので、道は「せまい」。", ans: "せまい" },
  { lv: 2, q: "次のつなぎことばのあとには、どんな内容が来ますか。① In contrast ② As a result ③ In other words", a: "① 前と反対の内容 ② 結果 ③ 言いかえ（説明）", ans: "①対比 ②結果 ③言いかえ" }
 ]
}
]);
STUDY_DATA("ew", [
{
 id: "ew-opinion", no: "書く・話す 1", title: "意見を書く・言う（英作文の型）", tags: ["lang"], keys: "英作文 意見 I think because First Second In conclusion 自由英作文",
 kids: "英語で意見を言うときは、「わたしは〜と思う。なぜなら〜。たとえば〜。」の型に当てはめると、だれでも書けるようになります。",
 points: [
  "型：意見（I think ...）→ 理由1（First, ...）→ 理由2（Second, ...）→ まとめ（For these reasons, ...）",
  "理由には、具体例や数字をそえると説得力が上がる",
  "むずかしい日本語は、やさしい日本語に言いかえてから英語にする（「重要だ」→ important）",
  "知っている単語・文法で書く。短い文をつなげるほうがミスが少ない",
  "書いたら、主語と動詞の一致・時制・冠詞（a / the）・複数の s を見直す"
 ],
 sentences: [
  ["I think students should read books every day.", "生徒は毎日本を読むべきだと思う。", "意見"],
  ["First, reading helps us learn many new words.", "第一に、読書はたくさんの新しい単語を学ぶのに役立つ。", "理由1"],
  ["Second, it lets us understand how other people feel.", "第二に、ほかの人がどう感じるかを理解させてくれる。", "理由2"],
  ["For these reasons, reading every day is a good habit.", "これらの理由から、毎日読書することはよい習慣だ。", "まとめ"]
 ],
 practice: [
  { lv: 1, q: "やさしい日本語に言いかえてから英語にしなさい。「スマートフォンは私たちの生活に欠かせない。」", a: "「欠かせない」→「とても大切だ」「なしでは生きられない」と言いかえる。", ans: "Smartphones are very important in our lives.（We can't live without smartphones.）" },
  { lv: 2, q: "「Should high school students have part-time jobs?」について、意見と理由2つを英語で書きなさい（40語程度）。", a: "例：I think high school students should have part-time jobs. First, they can learn how hard it is to earn money. Second, they can talk with many kinds of people. For these reasons, part-time jobs are good for students.", ans: "（型に当てはめて自分の意見を書こう。反対の意見でもよい）" },
  { lv: 2, q: "誤りを直しなさい。「My brother have two dog.」", a: "主語が3人称単数なので has、2匹なので dogs。", ans: "My brother has two dogs." }
 ]
}
]);
STUDY_DATA("ev", [
{
 id: "ev-root", no: "単語 1", title: "単語は「パーツ」で覚える（語源）", tags: ["lang", "world"], keys: "接頭辞 接尾辞 語根 un re pre dis able tion ful less port spect",
 kids: "長い英単語も、レゴのように小さなパーツの組み合わせ。un（〜でない）＋ happy（幸せ）＝ unhappy（不幸せ）。パーツを知ると、知らない単語の意味も予想できます。",
 points: [
  "接頭辞（前につく）：un- / in- / dis-（〜でない）、re-（再び）、pre-（前に）、inter-（あいだ）、trans-（向こうへ）",
  "接尾辞（後ろにつく）：-able（〜できる）、-less（〜がない）、-ful（〜にみちた）、-tion（名詞）、-ly（副詞）",
  "語根（中心のパーツ）：port（運ぶ）、spect（見る）、dict（言う）、struct（建てる）、vis / vid（見る）",
  "例：transport（向こうへ運ぶ＝輸送する）、inspect（中を見る＝検査する）、predict（前もって言う＝予言する）",
  "単語は、例文ごと声に出して覚えると忘れにくい（🔊ボタンを使おう）"
 ],
 sentences: [
  ["This bag is reusable.", "このかばんは何度も使える。", "re（再び）＋ use（使う）＋ able（できる）"],
  ["Scientists predict that it will be hotter next summer.", "科学者たちは、来年の夏はもっと暑くなると予測している。", "pre（前に）＋ dict（言う）"],
  ["The airport is used by millions of people.", "その空港は何百万人もの人に使われている。", "air（空）＋ port（運ぶ・港）"]
 ],
 practice: [
  { lv: 1, q: "パーツから意味を推測しなさい。① careless ② impossible ③ rewrite", a: "① care（注意）＋ less（ない）② im（でない）＋ possible（可能）③ re（再び）＋ write（書く）", ans: "① 不注意な ② 不可能な ③ 書き直す" },
  { lv: 2, q: "spect（見る）をふくむ単語の意味を答えなさい。① spectator ② respect", a: "① 見る人 ② re（ふり返って）＋ spect（見る）→ 尊敬する", ans: "① 観客 ② 尊敬する" },
  { lv: 3, q: "「invisible」の意味を、パーツに分けて説明しなさい。", a: "in（〜でない）＋ vis（見る）＋ ible（できる）→ 見ることができない。", ans: "目に見えない" }
 ]
}
]);
})();
