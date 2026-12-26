/* 地理総合・地理探究、公共・政治経済・倫理、情報。説明・問題はすべてこのサイトで作ったもの */
(function () {
var R = String.raw;
STUDY_DATA("g1", [
{
 id: "g-map", no: "Maps and Geographic Information", title: "How to Read Maps, and GIS", tags: ["world", "tech", "number"], keys: "latitude longitude time difference map projections Mercator azimuthal equidistant scale topographic map contour lines GIS hazard map",
 kids: "The Earth is round, so when you make a flat paper map, something is always distorted somewhere. The trick is to choose the type of map that suits your purpose (→ the world map page).",
 points: [
  "Latitude (0 to 90° north or south from the equator) and longitude (0 to 180° east or west from the prime meridian)",
  "Time difference: 1 hour for every 15° of longitude. Japan's standard time is set at 135° east (Akashi, Hyogo Prefecture)",
  "Mercator projection (angles are correct; places look bigger at higher latitudes), azimuthal equidistant projection (distance and direction from the center are correct)",
  "Topographic maps: scale, contour lines (the closer together, the steeper the slope), map symbols",
  "GIS (geographic information system): data is layered on a map and analyzed. Hazard maps help us prepare for disasters"
 ],
 practice: [
  { lv: 1, q: "What is the time difference in hours between Japan at 135° east and London at 0° longitude?", a: "135 ÷ 15 = 9. Japan, to the east, is ahead.", ans: "9 hours (Japan is 9 hours ahead)" },
  { lv: 2, q: "On a topographic map with a scale of 1 to 25,000, a length of 4 cm is how many meters in real life?", a: "4 × 25000 = 100000 cm.", ans: "1000 m (1 km)" },
  { lv: 2, q: "On a Mercator map, why does Greenland look about as big as Africa?", a: "Because the Mercator projection stretches the map east-west and north-south more and more as latitude rises. In real area, Africa is about 14 times the size of Greenland.", ans: "Because this projection stretches places more at higher latitudes" }
 ],
 mistakes: ["Thinking that a straight line between 2 points on a map is always the shortest route (on a Mercator map it is not)"]
},
{
 id: "g-climate", no: "Natural Environment", title: "World Climates and Landforms", tags: ["climate", "water", "world"], keys: "Köppen Koppen climate zones tropical dry temperate cold polar climate graph monsoon westerlies rivers alluvial fan delta",
 kids: "The Earth has places that are hot all year, places where it hardly ever rains, and places with very cold winters. Climate shapes how people live, what they eat and even the shape of their houses.",
 points: [
  "Köppen climate zones: tropical (A), dry (B), temperate (C), cold (D), polar (E)",
  "Read climates from graphs of temperature and rainfall (climate graphs)",
  "Japan is temperate. Because of seasonal winds (monsoons), there is more rain or snow on the Pacific side in summer and on the Sea of Japan side in winter",
  "River landforms: alluvial fans where rivers leave the mountains, deltas at river mouths. Coasts: ria coasts (Sanriku, Shima and others)",
  "Climate and farming: rice (monsoon areas of Asia), wheat (rather dry areas), nomadic herding (dry zones)"
 ],
 practice: [
  { lv: 1, q: "Why does it snow so much on the Sea of Japan side in winter?", a: "Because the northwest seasonal wind of winter picks up water vapor over the Sea of Japan, hits the mountains and drops snow.", ans: "Because the seasonal wind carries water vapor from the Sea of Japan, hits the mountains and turns it into snow" },
  { lv: 2, q: "Why is the middle part of an alluvial fan often used for fruit orchards?", a: "Because it is made of coarse sand and gravel and drains well, so it suits fruit trees better than rice paddies.", ans: "Because it drains well" }
 ]
},
{
 id: "g-world", no: "Challenges for the World and Japan", title: "Population, Resources and the Environment", tags: ["climate", "energy", "money", "world", "food"], keys: "population pyramid low birth rate aging population explosion renewable energy food self-sufficiency global warming SDGs",
 kids: "The world's population has passed 8 billion. How to share food, water and energy and protect the Earth's environment is a challenge for all of us.",
 points: [
  "Population pyramids: Mt. Fuji shape (developing countries) → bell shape → pot shape (countries with few births and many older people, such as Japan)",
  "Japan's food self-sufficiency rate (by calories) is about 40%, and it relies on imports for much of its food",
  "Energy: a mix of fossil fuels, nuclear power and renewable energy (solar, wind, hydro, geothermal)",
  "Global warming, desertification, deforestation, ocean plastic. SDGs (Sustainable Development Goals, adopted in 2015)"
 ],
 practice: [
  { lv: 1, q: "What shape is Japan's population pyramid closest to?", a: "It is a shape with few children and many older people.", ans: "Pot shape" },
  { lv: 2, q: "Give 1 strength and 1 weakness of renewable energy.", a: "Strengths: it does not run out when used, and it gives off almost no carbon dioxide. Weaknesses: the power produced changes with the weather and season, and it sometimes needs a lot of land.", ans: "Example: Strength = does not run out, little CO₂ / Weakness = power output changes with the weather" }
 ]
}
]);
STUDY_DATA("c1", [
{
 id: "c-const", no: "Civics 1", title: "The Constitution of Japan and Human Rights", tags: ["peace", "lang", "japan"], keys: "Constitution of Japan popular sovereignty fundamental human rights pacifism right to freedom right to equality social rights right to vote separation of powers",
 kids: "The constitution is the most basic rule of a country. It says that each and every person must be valued, and that the power of the state must not be used just as those in power please.",
 points: [
  "Three principles: popular sovereignty, respect for fundamental human rights, pacifism",
  "Human rights: right to equality, rights to freedom (thought, expression, choice of job and so on), social rights (right to live, right to education, right to work), right to take part in government, right to make claims",
  "Separation of three powers: the Diet (makes laws), the Cabinet (carries them out) and the courts (judge) keep each other in check",
  "People can vote from age 18 (since 2016). The age of adulthood is also 18 (since 2022)"
 ],
 timeline: [[1947, "The Constitution of Japan takes effect"], [2016, "Voting age becomes 18"], [2022, "Age of adulthood becomes 18"]],
 practice: [
  { lv: 1, q: "What do we call the \"right to maintain the minimum standards of wholesome and cultured living\"?", a: "It is one of the social rights, found in Article 25 of the Constitution of Japan.", ans: "The right to live (seizonken)" },
  { lv: 2, q: "Why is the separation of three powers needed?", a: "If the power of the state is gathered in one body, it may be misused and threaten people's freedom. So the three are made to check each other.", ans: "To prevent power from being concentrated and abused, and to protect people's freedom" }
 ]
},
{
 id: "c-econ", no: "Politics and Economics", title: "The Market Economy and How Money Works", tags: ["money", "number"], keys: "demand supply price market inflation deflation Bank of Japan monetary policy taxes public finance social security consumers",
 kids: "When many people want something but there is little of it, the price goes up. When there is too much of it, the price goes down. An economy where this \"supply and demand\" sets prices is a market economy.",
 points: [
  "The price is set where demand (how much people want to buy) and supply (how much sellers want to sell) are equal (equilibrium price)",
  "Inflation (prices keep rising) and deflation (prices keep falling)",
  "The Bank of Japan's monetary policy (interest rates and so on), the government's public finance (taxes and spending)",
  "Taxes: direct taxes (such as income tax) and indirect taxes (such as consumption tax). Progressive taxation",
  "Social security: pensions, health care, nursing care, public assistance and so on. The challenge: with fewer births and more older people, there are fewer people to support it"
 ],
 practice: [
  { lv: 1, q: "When a product suddenly becomes very popular, what usually happens to its price?", a: "Because demand grows and becomes larger than supply.", ans: "It goes up" },
  { lv: 2, q: "What is \"progressive taxation\" in income tax?", a: "It is a system in which people with higher incomes pay a higher tax rate. It works to make income gaps smaller.", ans: "A system in which the tax rate gets higher as income gets higher" },
  { lv: 3, q: "If you deposit ¥1,000,000 at 2% yearly compound interest, how much will it be after 10 years? (Round to the nearest ¥1,000.)", a: R`$100\times1.02^{10}\fallingdotseq121.9$ (in units of ¥10,000). Compound interest uses the idea of "geometric sequences" from Math B.`, ans: "About ¥1,219,000" }
 ]
},
{
 id: "c-ethics", no: "Ethics", title: "A History of Ideas (Ethics)", tags: ["lang", "peace", "world"], keys: "Socrates knowing that you do not know Confucius ren Buddha Kant utilitarianism Bentham Mill",
 kids: "\"What does it mean to live well?\" \"What is the right thing to do?\" People all over the world have thought about these questions since long ago.",
 points: [
  "Socrates: \"knowing that you do not know\" (thinking starts when you realize what you do not know)",
  "Confucius: \"ren\" (caring about others) and \"li\" (proper conduct). Buddha: the cause of suffering and the path to ending it",
  "Kant: do not treat people merely as a means. Values the right motive (duty) over the result",
  "Utilitarianism (Bentham, Mill): \"the greatest happiness of the greatest number.\" A way of thinking that values results",
  "Every way of thinking has strengths and weak points. Studying ethics means comparing different positions and deepening your own thinking"
 ],
 practice: [
  { lv: 2, q: "\"Is it all right to sacrifice 1 person to save 5?\" Explain how utilitarianism and Kant would each think about this question, and how they differ.", a: "Utilitarianism chooses whatever brings the greater total happiness (more people saved). For Kant, treating a person as a means to an end is itself hard to accept. What matters is not to decide which is right but to compare the reasons.", ans: "Utilitarianism = values the result (number of people) / Kant = values the principle of not using people as a means" }
 ]
}
]);
STUDY_DATA("i1", [
{
 id: "i-digital", no: "Informatics I 1", title: "Turning Information Digital (Binary and Data Size)", tags: ["tech", "number"], keys: "digital analog bit byte binary hexadecimal pixel resolution sampling quantization compression",
 kids: "Inside a computer, words, photos and music are all rows of 0s and 1s. A single 0 or 1 is called a \"bit.\"",
 points: [
  R`1 bit can show 2 patterns, and $n$ bits can show $2^n$ patterns. 8 bits = 1 byte`,
  R`$1\,\mathrm{KB}=1000\,\mathrm B$ (or $1024\,\mathrm B$), MB, GB, TB`,
  "Images: the color of each picture element (pixel) is shown with numbers. The three primary colors of light, RGB (8 bits each gives about 16.77 million colors)",
  "Sound: cut at regular intervals (sampling), then show the loudness in steps (quantization)",
  "Compression: making data smaller. Lossless compression can be turned back into the original. Lossy compression throws away a little information"
 ],
 practice: [
  { lv: 1, q: "How many patterns of information can 3 bits show?", a: R`$2^3$`, ans: "8 patterns" },
  { lv: 2, q: "An image is 1920 pixels wide × 1080 pixels high, and each pixel (1 pixel) uses 24 bits (RGB, 8 bits each). How many bytes of data is it (no compression)?", a: R`$1920\times1080\times24\div8$`, ans: R`$6{,}220{,}800$ bytes (about 6.2 MB)` },
  { lv: 2, q: "Write the decimal number 255 in binary (base 2) and hexadecimal (base 16).", a: R`$255=128+64+32+16+8+4+2+1$. In hexadecimal (base 16), $15\times16+15$.`, ans: R`Binary $11111111$, hexadecimal $\mathrm{FF}$` }
 ],
 mistakes: ["Mixing up bits and bytes (1 byte = 8 bits)"]
},
{
 id: "i-algo", no: "Informatics I 2", title: "Algorithms and Programming", tags: ["tech", "number"], keys: "algorithm sequence branching repetition variable array search linear search binary search sorting flowchart",
 kids: "An algorithm is \"a set of steps for solving a problem.\" It is like a recipe for cooking: follow the steps in order, and anyone gets the same result.",
 points: [
  "The 3 basic forms: sequence (from top to bottom), branching (if … then) and repetition (loops)",
  "Variables (boxes that hold values), arrays (rows of numbered boxes)",
  "Linear search (look from the front in order) and binary search (narrow sorted data down by half each time)",
  R`Binary search can find an item among $n$ pieces of data in about $\log_2 n$ steps (only about 10 even for 1000 items)`,
  "Even with the same result, some algorithms are fast and some are slow"
 ],
 examples: [
  { q: "Explain the idea of a program that adds the whole numbers from 1 to 100.", a: "Set a variable that holds the total to 0 → add the numbers from 1 to 100, 1 at a time (repetition) → show the total.<br>In Python:<br><code>s = 0<br>for i in range(1, 101):<br>&nbsp;&nbsp;s = s + i<br>print(s)</code>", ans: "5050" }
 ],
 practice: [
  { lv: 1, q: "When you use binary search to find 1 item among 1024 sorted pieces of data, about how many comparisons do you need at most?", a: R`$2^{10}=1024$, so halving again and again takes about 10 steps.`, ans: "About 10 (no more than 11)" },
  { lv: 2, q: "In a number guessing game (the number is from 1 to 100, and you are told whether it is higher or lower than your guess), explain the fastest plan for finding it.", a: "Say 50, the middle, and use \"higher\" or \"lower\" to cut the range in half. Repeat this (binary search). You can get it in 7 guesses at most (2⁷ = 128 ≥ 100).", ans: "Say the middle number and keep cutting the range in half (7 guesses at most)" }
 ]
}
]);
})();
