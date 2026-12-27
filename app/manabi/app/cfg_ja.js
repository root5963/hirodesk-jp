window.MANABI = {
 title: "まなびの森", v: 3,
 hintFiles: ["data/hints_math.js", "data/hints_eng.js", "data/hints_other.js"],
 lead: "高校で習うことを、全教科まとめて1つの森にしました。どの問題にも「💡ヒント」があるので、つまずいても一歩ずつ進めます。教科から、テーマから、年表から、好きな入口で歩いてみてください。小学生・中学生は「やさしく」を押すと、やさしい説明とさわって遊べる道具が中心になります。",
 subjects: [
  { id: "math", name: "数学", icon: "📐", color: "#4f8cff", courses: [
    { id: "m1", name: "数学I", grade: "高1", file: "data/m1.js", about: "数と式・集合と命題・2次関数・図形と計量・データの分析" },
    { id: "ma", name: "数学A", grade: "高1", file: "data/ma.js", about: "場合の数と確率・図形の性質・整数の性質" },
    { id: "m2", name: "数学II", grade: "高2", file: "data/m2.js", about: "いろいろな式・図形と方程式・指数関数と対数関数・三角関数・微分と積分" },
    { id: "mb", name: "数学B", grade: "高2", about: "数列・統計的な推測" },
    { id: "m3", name: "数学III", grade: "高3", about: "極限・微分法・積分法" },
    { id: "mc", name: "数学C", grade: "高2〜3", about: "ベクトル・平面上の曲線と複素数平面" } ] },
  { id: "eng", name: "英語", icon: "🔤", color: "#3fbf9f", courses: [
    { id: "eg", name: "文法", grade: "高1〜3", file: "data/eg.js", about: "文の形・時制・完了形・助動詞・受け身・不定詞・動名詞・分詞・関係詞・比較・仮定法・話法" },
    { id: "er", name: "読む", grade: "高1〜3", file: "data/en.js", about: "長い英文の読み方・段落のつかみ方" },
    { id: "ew", name: "書く・話す", grade: "高1〜3", about: "英作文の型・意見の言い方" },
    { id: "ev", name: "単語", grade: "高1〜3", about: "覚え方・語源（パーツ）で広げる" } ] },
  { id: "jpn", name: "国語", icon: "📜", color: "#e0a050", courses: [
    { id: "jg", name: "現代文・書く力", grade: "高1〜3", file: "data/jp.js" }, { id: "jk", name: "古文", grade: "高1〜3" }, { id: "jc", name: "漢文", grade: "高1〜3" } ] },
  { id: "jh", name: "日本史", icon: "🏯", color: "#e06a6a", timeline: true, courses: [ { id: "jh1", name: "日本史探究", grade: "高2〜3", file: "data/jh1.js" } ] },
  { id: "wh", name: "世界史", icon: "🌍", color: "#c58af0", timeline: true, courses: [ { id: "wh1", name: "世界史探究・歴史総合", grade: "高1〜3", file: "data/wh1.js" } ] },
  { id: "geo", name: "地理", icon: "🗺", color: "#5fbf6a", courses: [ { id: "g1", name: "地理総合・地理探究", grade: "高1〜3", file: "data/g1.js" } ] },
  { id: "civ", name: "公共・政治経済", icon: "⚖️", color: "#d0b04a", courses: [ { id: "c1", name: "公共・政治経済・倫理", grade: "高1〜3" } ] },
  { id: "phy", name: "物理", icon: "⚛️", color: "#58b8e8", timeline: true, courses: [ { id: "p1", name: "物理基礎・物理", grade: "高1〜3", file: "data/p1.js" } ] },
  { id: "chem", name: "化学", icon: "🧪", color: "#f08a5d", timeline: true, courses: [ { id: "k1", name: "化学基礎・化学", grade: "高1〜3", file: "data/k1.js" } ] },
  { id: "bio", name: "生物", icon: "🧬", color: "#7ad07a", timeline: true, courses: [ { id: "b1", name: "生物基礎・生物", grade: "高1〜3", file: "data/b1.js" } ] },
  { id: "earth", name: "地学", icon: "🌋", color: "#b0906a", timeline: true, courses: [ { id: "e1", name: "地学基礎・地学", grade: "高1〜3" } ] },
  { id: "info", name: "情報", icon: "💻", color: "#8a9bff", courses: [ { id: "i1", name: "情報I・II", grade: "高1〜3" } ] }
 ],
 themes: [
  { id: "number", name: "数とかたち", icon: "🔢", about: "数・式・図形。ほかの教科の「ものさし」になる考え方。" },
  { id: "lang", name: "ことば", icon: "💬", about: "日本語・英語・古文・漢文、そして数学や論理の「ことばのきまり」。" },
  { id: "food", name: "食べもの", icon: "🍙", about: "米づくり・農業・栄養・食料問題。" },
  { id: "water", name: "水", icon: "💧", about: "水は化学でも、生物でも、地理でも、歴史でも主役になります。" },
  { id: "energy", name: "エネルギー", icon: "⚡", about: "力・熱・電気、そして資源と社会。" },
  { id: "space", name: "宇宙と地球", icon: "🪐", about: "星・惑星・地球のなりたち。" },
  { id: "life", name: "生きもの", icon: "🌿", about: "細胞・遺伝・進化・生態系。" },
  { id: "body", name: "体と健康", icon: "🫀", about: "体のしくみ、病気、薬。" },
  { id: "disaster", name: "地震と災害", icon: "🌊", about: "地震・火山・気象災害と、そなえ。" },
  { id: "climate", name: "気候と環境", icon: "🌦", about: "気候のしくみと、地球の環境。" },
  { id: "money", name: "お金とくらし", icon: "💴", about: "経済・税・統計・確率。" },
  { id: "peace", name: "戦争と平和", icon: "🕊", about: "争いはなぜ起き、どう終わったのか。" },
  { id: "japan", name: "日本のなりたち", icon: "🗾", about: "日本の歴史・地理・文化。" },
  { id: "world", name: "世界とのつながり", icon: "🌐", about: "交易・文化の交流・国際社会。" },
  { id: "tech", name: "技術とAI", icon: "🤖", about: "道具・機械・コンピューター・情報。" }
 ],
 foot: "このページの説明・例題・例文・問題は、すべてこのサイトで新しく作ったものです（教科書の文章や問題は写していません）。単元の並びは、文部科学省の高等学校学習指導要領の項目にそろえています。まちがいに気づいたら <a href=\"https://hirodesk.jp/contact/\">お問い合わせ</a> からお知らせください。<br>数式の表示：KaTeX（MIT ライセンス、<a href=\"../manabi_lib/katex/LICENSE.txt\">全文</a>）。英文の読み上げは、お使いのブラウザの読み上げ機能を使います。<br>「できた」の印と見かたの設定は、この端末の中だけに保存します。"
};
