window.MANABI = {
 title: "Forest of Learning", v: 3,
 hintFiles: ["data/hints_math.js", "data/hints_eng.js", "data/hints_other.js"],
 lead: "We gathered everything taught in Japanese high schools into one forest. Every problem has a \"💡 Hint,\" so you can move forward one step at a time even if you get stuck. Walk in from any entrance you like: by subject, by theme, or from the timeline. Younger students can tap \"Easy\" for simple explanations and tools to play with.",
 subjects: [
  { id: "math", name: "Math", icon: "📐", color: "#4f8cff", courses: [
    { id: "m1", name: "Math I", grade: "Grade 10", file: "data/m1.js", about: "Numbers and expressions, sets and logic, quadratic functions, trigonometric ratios, data analysis" },
    { id: "ma", name: "Math A", grade: "Grade 10", file: "data/ma.js", about: "Counting and probability, properties of figures, properties of integers" },
    { id: "m2", name: "Math II", grade: "Grade 11", file: "data/m2.js", about: "Polynomials and equations, coordinate geometry, exponentials and logarithms, trigonometric functions, calculus" },
    { id: "mb", name: "Math B", grade: "Grade 11", about: "Sequences, statistical inference" },
    { id: "m3", name: "Math III", grade: "Grade 12", about: "Limits, differentiation, integration" },
    { id: "mc", name: "Math C", grade: "Grades 11–12", about: "Vectors, conic sections and the complex plane" } ] },
  { id: "eng", name: "English", icon: "🔤", color: "#3fbf9f", courses: [
    { id: "eg", name: "Grammar", grade: "Grades 10–12", file: "data/eg.js", about: "Sentence patterns, tenses, perfect tenses, modals, passive, infinitives, gerunds, participles, relatives, comparison, subjunctive, reported speech" },
    { id: "er", name: "Reading", grade: "Grades 10–12", file: "data/en.js", about: "How to read long passages, how to grasp a paragraph" },
    { id: "ew", name: "Writing and speaking", grade: "Grades 10–12", about: "Patterns for writing, how to give an opinion" },
    { id: "ev", name: "Vocabulary", grade: "Grades 10–12", about: "How to remember words, building words from their parts" } ] },
  { id: "jpn", name: "Japanese", icon: "📜", color: "#e0a050", courses: [
    { id: "jg", name: "Modern Japanese and writing", grade: "Grades 10–12", file: "data/jp.js" }, { id: "jk", name: "Classical Japanese", grade: "Grades 10–12" }, { id: "jc", name: "Classical Chinese (kanbun)", grade: "Grades 10–12" } ] },
  { id: "jh", name: "Japanese History", icon: "🏯", color: "#e06a6a", timeline: true, courses: [ { id: "jh1", name: "Japanese history", grade: "Grades 11–12", file: "data/jh1.js" } ] },
  { id: "wh", name: "World History", icon: "🌍", color: "#c58af0", timeline: true, courses: [ { id: "wh1", name: "World history", grade: "Grades 10–12", file: "data/wh1.js" } ] },
  { id: "geo", name: "Geography", icon: "🗺", color: "#5fbf6a", courses: [ { id: "g1", name: "Geography", grade: "Grades 10–12", file: "data/g1.js" } ] },
  { id: "civ", name: "Civics, politics and economics", icon: "⚖️", color: "#d0b04a", courses: [ { id: "c1", name: "Civics, politics, economics and ethics", grade: "Grades 10–12" } ] },
  { id: "phy", name: "Physics", icon: "⚛️", color: "#58b8e8", timeline: true, courses: [ { id: "p1", name: "Physics", grade: "Grades 10–12", file: "data/p1.js" } ] },
  { id: "chem", name: "Chemistry", icon: "🧪", color: "#f08a5d", timeline: true, courses: [ { id: "k1", name: "Chemistry", grade: "Grades 10–12", file: "data/k1.js" } ] },
  { id: "bio", name: "Biology", icon: "🧬", color: "#7ad07a", timeline: true, courses: [ { id: "b1", name: "Biology", grade: "Grades 10–12", file: "data/b1.js" } ] },
  { id: "earth", name: "Earth Science", icon: "🌋", color: "#b0906a", timeline: true, courses: [ { id: "e1", name: "Earth science", grade: "Grades 10–12" } ] },
  { id: "info", name: "Computing", icon: "💻", color: "#8a9bff", courses: [ { id: "i1", name: "Computing I and II", grade: "Grades 10–12" } ] }
 ],
 themes: [
  { id: "number", name: "Numbers and shapes", icon: "🔢", about: "Numbers, expressions, figures. The \"measuring stick\" for other subjects." },
  { id: "lang", name: "Language", icon: "💬", about: "Japanese, English, classical Japanese and Chinese, plus the \"grammar\" of math and logic." },
  { id: "food", name: "Food", icon: "🍙", about: "Growing rice, farming, nutrition, feeding the world." },
  { id: "water", name: "Water", icon: "💧", about: "Water plays a leading role in chemistry, biology, geography and history alike." },
  { id: "energy", name: "Energy", icon: "⚡", about: "Force, heat, electricity, and resources and society." },
  { id: "space", name: "Space and the Earth", icon: "🪐", about: "Stars, planets and how the Earth came to be." },
  { id: "life", name: "Living things", icon: "🌿", about: "Cells, heredity, evolution, ecosystems." },
  { id: "body", name: "Body and health", icon: "🫀", about: "How the body works, illness, medicine." },
  { id: "disaster", name: "Earthquakes and disasters", icon: "🌊", about: "Earthquakes, volcanoes and storms, and how to prepare." },
  { id: "climate", name: "Climate and environment", icon: "🌦", about: "How climate works, and the Earth's environment." },
  { id: "money", name: "Money and daily life", icon: "💴", about: "Economics, tax, statistics, probability." },
  { id: "peace", name: "War and peace", icon: "🕊", about: "Why do conflicts start, and how did they end?" },
  { id: "japan", name: "How Japan came to be", icon: "🗾", about: "Japan's history, geography and culture." },
  { id: "world", name: "Links with the world", icon: "🌐", about: "Trade, cultural exchange, international society." },
  { id: "tech", name: "Technology and AI", icon: "🤖", about: "Tools, machines, computers, information." }
 ],
 foot: "All explanations, worked examples, sample sentences and problems on this page were newly written for this site (nothing is copied from textbooks). The order of units follows Japan's national curriculum for high schools (Ministry of Education, MEXT). If you notice a mistake, please tell us through the <a href=\"https://hirodesk.jp/en/contact/\">contact page</a>.<br>Math display: KaTeX (MIT License, <a href=\"../../manabi_lib/katex/LICENSE.txt\">full text</a>). English is read aloud by your browser's own speech feature.<br>Your \"Done\" marks and view settings are saved only on this device."
};
