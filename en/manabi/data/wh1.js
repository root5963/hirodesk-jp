/* 世界史探究・歴史総合。説明・問題はすべてこのサイトで作ったもの */
(function () {
STUDY_DATA("wh1", [
{
 id: "wh-ancient", no: "Ancient World 1", title: "The Rise of Civilizations (Near East, India, China)", tags: ["world", "water", "lang"], keys: "Mesopotamia Egypt Indus Yellow River Yangtze cuneiform hieroglyphs Code of Hammurabi oracle bone script",
 kids: "The first great civilizations were all born beside big rivers. River water fed the fields, many people gathered, and writing and laws were born.",
 points: [
  "Mesopotamia (Tigris and Euphrates rivers): cuneiform, Code of Hammurabi, base-60 counting",
  "Egypt (Nile River): pyramids, hieroglyphs (picture writing), solar calendar",
  "Indus civilization (Indus River): the planned city of Mohenjo-daro, Indus script (not yet deciphered)",
  "China (Yellow River and Yangtze): oracle bone script of the Shang → the origin of Chinese characters. Zhou, then the Hundred Schools of Thought (Confucius and others) in the Spring and Autumn and Warring States periods"
 ],
 body: "<p>Rivers give us water, rich soil and a way to travel. In return, people needed great building works to stop floods and share out water. It is thought that kings, officials, writing, calendars and laws were born in order to organize people for this work. <b>Finding ways to manage water is what made civilization itself</b> (→ rice farming in Japanese history, rivers in geography).</p>",
 timeline: [[-3000, "Around this time, civilizations rise in Mesopotamia and Egypt"], [-2600, "Around this time, the Indus civilization flourishes"], [-1750, "Around this time, Code of Hammurabi"], [-1600, "Around this time, the Shang rises in China (scholars disagree on the date)"], [-551, "Confucius is born (some say 552 BCE)"]],
 practice: [
  { lv: 1, q: "Why were the four ancient civilizations all born beside big rivers?", a: "River water made farming possible, so plenty of food and people came together. The soil was rich, and rivers were handy for transport too.", ans: "Water and rich soil made farming possible, so people and food came together" },
  { lv: 1, q: "What writing was used in Mesopotamian civilization?", a: "It was pressed into clay tablets with wedge-shaped lines.", ans: "Cuneiform" },
  { lv: 2, q: "Which law code is known for \"an eye for an eye, a tooth for a tooth,\" and what idea was it based on?", a: "It was based on giving a punishment equal to the harm done (retaliation in kind), and it also aimed to hold back revenge that went too far. Punishments differed by social rank.", ans: "The Code of Hammurabi. The idea of an equal punishment, to hold back revenge that goes too far" }
 ]
},
{
 id: "wh-greece", no: "Ancient Japan 2", title: "Greece and Rome", tags: ["world", "lang", "number"], keys: "polis Athens democracy Alexander the Great Hellenistic Rome republic empire Roman law Christianity",
 kids: "In the Greek city of Athens, \"democracy\" was born, in which citizens gathered and decided things by talking them over. Rome built a great empire and spread its laws and roads.",
 points: [
  "Greece: city-states (polis). Democracy in Athens (direct democracy by adult male citizens)",
  "Philosophy (Socrates, Plato, Aristotle), mathematics (Pythagoras, Euclid)",
  "Alexander the Great's eastern campaign → Hellenistic culture, a mix of Greek and Near Eastern cultures",
  "Rome: republic → empire (27 BCE, Octavian). Roman law, roads and aqueducts",
  "Christianity begins. 313: made legal by the Edict of Milan. 392: becomes the state religion. 395: the empire splits into east and west"
 ],
 timeline: [[-490, "Battle of Marathon (Persian Wars)"], [-334, "Alexander the Great's eastern campaign begins"], [-27, "Rome becomes an empire"], [313, "Edict of Milan (Christianity made legal)"], [395, "The Roman Empire splits into east and west"], [476, "The Western Roman Empire falls"]],
 practice: [
  { lv: 1, q: "Name 1 difference between democracy in Athens and democracy in Japan today.", a: "Athens had direct democracy: citizens gathered and decided things themselves. Women, enslaved people and foreigners had no right to take part. Japan has indirect democracy: people elect representatives, and all citizens aged 18 and over can vote.", ans: "Whether people decide directly or choose representatives / who is allowed to take part" },
  { lv: 2, q: "What is Hellenistic culture?", a: "It is the culture born when Alexander the Great's campaigns mixed Greek culture with the cultures of the Near East.", ans: "A culture that mixed Greek and Near Eastern cultures" },
  { lv: 2, q: "How did Euclid influence today's math? Answer by linking to topics in math.", a: "In the \"Elements,\" Euclid showed how to build up proofs step by step from definitions and axioms. This leads to proofs about the properties of figures and to the Euclidean algorithm.", ans: "The method of proof, properties of figures, the Euclidean algorithm and so on" }
 ]
},
{
 id: "wh-islam", no: "Medieval Japan 1", title: "The Islamic World and the Empires of Asia", tags: ["world", "number", "lang"], keys: "Muhammad Islam Quran Abbasid Caliphate Baghdad Arabic numerals Tang Song Mongol Empire Genghis Khan Silk Road",
 kids: "Islam was born on the Arabian Peninsula in the 7th century and spread across a wide world. Arab scholars carried on the learning of Greece and greatly developed math and medicine.",
 points: [
  "About 610: Muhammad founds Islam. Its holy book is the Quran",
  "Baghdad, capital of the Abbasid Caliphate: Greek learning is translated into Arabic. Algebra (al-Khwarizmi), numerals from India (Arabic numerals) and 0",
  "China: Tang (618–907), Song (960–). Woodblock printing, the compass and gunpowder develop",
  "13th century: the Mongol Empire (Genghis Khan) links east and west across Eurasia. Yuan (Kublai Khan), Marco Polo"
 ],
 timeline: [[610, "Around this time, Muhammad founds Islam"], [618, "The Tang dynasty begins"], [750, "The Abbasid Caliphate begins"], [960, "The Song dynasty begins"], [1206, "Genghis Khan founds the Mongol Empire"], [1271, "Kublai Khan names his dynasty Yuan"]],
 practice: [
  { lv: 1, q: "What do we call the numerals we use: 0, 1, 2, …?", a: "They were born in India and reached Europe through the Arab people.", ans: "Arabic numerals (Hindu-Arabic numerals)" },
  { lv: 2, q: "Explain the part the Mongol Empire played in exchange between east and west.", a: "It brought a wide area under one rule and kept up the roads with a relay station system. Merchants, envoys and religious people could travel safely, and culture and technology passed between east and west.", ans: "It united Eurasia and improved transport, so people, goods and culture moved busily between east and west" }
 ]
},
{
 id: "wh-europe", no: "Early Modern World 1", title: "Renaissance, Reformation and Age of Discovery", tags: ["world", "tech", "space"], keys: "Renaissance Leonardo Michelangelo printing press Gutenberg Luther Reformation Columbus Magellan heliocentric theory Copernicus",
 kids: "In Europe, art and learning that valued being human came back to life (the Renaissance), and an age began when people sailed all over the world.",
 points: [
  "Renaissance (14th to 16th centuries, starting in Italy): Leonardo da Vinci, Michelangelo",
  "Mid-15th century: Gutenberg's movable type printing → books spread quickly and cheaply",
  "1517: Luther's Reformation → Protestantism is born",
  "Age of Discovery: 1492: Columbus reaches the Americas. 1498: Vasco da Gama opens the sea route to India. Magellan's crew sails around the world (1522)",
  "Copernicus's heliocentric theory and Galileo's observations by telescope → toward modern science"
 ],
 timeline: [[1450, "Around this time, movable type printing comes into practical use"], [1492, "Columbus reaches the Americas"], [1498, "Vasco da Gama reaches India"], [1517, "Luther's Reformation"], [1522, "Magellan's crew completes a trip around the world"], [1543, "Copernicus publishes the heliocentric theory"], [1609, "Galileo observes the sky with a telescope"]],
 practice: [
  { lv: 1, q: "How did the spread of movable type printing affect the Reformation?", a: "Writings with Luther's ideas and the Bible translated into German were printed in large numbers and reached many people.", ans: "Ideas and Bibles were printed in large numbers and spread quickly" },
  { lv: 2, q: "What did the Age of Discovery bring to the people of the Americas? Think about both the good side and the bad side.", a: "Crops (corn, potatoes and others) spread around the world. But through conquest and diseases from Europe, many Indigenous people lost their lives and civilizations were destroyed.", ans: "Exchange of crops and other things moved forward, but conquest and disease did great harm to Indigenous people" },
  { lv: 2, q: "What happened in Japanese history in 1543? Answer together with an event in world history from the same year.", a: "In Japan, guns arrived on Tanegashima. In Europe, Copernicus published a book on the heliocentric theory.", ans: "Japan: guns arrive / World: Copernicus's heliocentric theory" }
 ]
},
{
 id: "wh-revolution", no: "Modern Japan 1", title: "Revolutions by Citizens and the Industrial Revolution", tags: ["world", "energy", "tech", "money"], keys: "Glorious Revolution Declaration of Independence French Revolution Declaration of the Rights of Man Industrial Revolution steam engine Watt capitalism",
 kids: "Citizens held back the power of kings, and the idea that \"all people are equal\" spread. Around the same time, the \"Industrial Revolution,\" in which steam power ran machines, took place in Britain.",
 points: [
  "Britain: 1688: Glorious Revolution. 1689: Bill of Rights → Parliament limits the power of the king",
  "1776: US Declaration of Independence (people are born equal and have the right to life, liberty and the pursuit of happiness)",
  "1789: French Revolution and Declaration of the Rights of Man. Napoleon appears later",
  "Late 18th century: Industrial Revolution in Britain: Watt improves the steam engine, cotton industry, railway (1825)",
  "The growth of capitalism, and social problems such as long working hours and child labor → labor movements and socialist ideas"
 ],
 timeline: [[1688, "Glorious Revolution in Britain"], [1769, "Watt gets a patent for his improved steam engine"], [1776, "US Declaration of Independence"], [1789, "French Revolution and Declaration of the Rights of Man"], [1804, "Napoleon becomes emperor"], [1825, "A railway opens in Britain"]],
 practice: [
  { lv: 1, q: "What declaration, issued during the French Revolution, proclaimed people's freedom and equality?", a: "It also proclaims popular sovereignty, property rights and more.", ans: "Declaration of the Rights of Man" },
  { lv: 2, q: "Give 2 reasons why the Industrial Revolution happened first in Britain.", a: "Britain had resources such as coal and iron. Through colonies and trade it had capital (money) and markets. Changes in farming brought workers to the cities.", ans: "It had resources (coal and iron), capital and markets, and workers" },
  { lv: 3, q: "The Industrial Revolution was also a \"revolution in energy.\" What replaced human and animal power, and what problem has it left for society today?", a: "The steam engine, which burns coal, and later oil and electricity. Production grew greatly, but using large amounts of fossil fuels has led to the problems of air pollution and global warming (→ energy in physics and chemistry, environmental issues in geography).", ans: "The power of fossil fuels took over and made mass production possible, but left environmental problems (such as global warming)" }
 ]
},
{
 id: "wh-imperial", no: "Modern Japan 2", title: "Imperialism and the Two World Wars", tags: ["world", "peace", "money"], keys: "imperialism colonies Scramble for Africa World War I Russian Revolution League of Nations Great Depression fascism World War II United Nations",
 kids: "Powerful countries turned lands in Asia and Africa into colonies. Twice, their rivalry led to huge wars that pulled in the whole world.",
 points: [
  "Late 19th century: imperialism: Western powers colonize Africa and Asia (Scramble for Africa)",
  "1914–1918: World War I. New weapons such as tanks, airplanes and poison gas make the damage greater",
  "1917: Russian Revolution → 1922: Soviet Union. 1920: League of Nations",
  "1929: Great Depression → rise of fascism (Italy and Germany)",
  "1939–1945: World War II. Huge loss of life, including the Holocaust. 1945: United Nations"
 ],
 timeline: [[1914, "World War I begins"], [1917, "Russian Revolution"], [1920, "The League of Nations is founded"], [1929, "Great Depression"], [1939, "World War II begins"], [1945, "World War II ends / the United Nations is founded"]],
 practice: [
  { lv: 1, q: "What international organization was created after World War I to protect peace?", a: "The United States did not join.", ans: "The League of Nations" },
  { lv: 2, q: "Explain why the League of Nations could not prevent war.", a: "Major powers such as the United States did not join, and others left. Decisions in principle had to be unanimous, and it could not take military action against countries that broke the rules.", ans: "Major powers did not join or left, decisions had to be unanimous, and it could not impose strong sanctions" },
  { lv: 3, q: "How did the United Nations learn from the failures of the League of Nations?", a: "Major powers such as the United States and the Soviet Union took part, and the Security Council was made able to decide by majority vote and to take military action too (though the veto held by the permanent members is still a problem).", ans: "Major powers took part, and the Security Council could make decisions and impose sanctions (the veto is still a problem)" }
 ]
},
{
 id: "wh-cold", no: "Contemporary Japan", title: "The Cold War and Globalization", tags: ["world", "peace", "tech", "money"], keys: "Cold War Berlin Wall Cuban Missile Crisis independence of colonies Year of Africa breakup of the Soviet Union EU globalization internet",
 kids: "After the war, the United States and its allies and the Soviet Union and its allies faced off for a long time without fighting each other directly (the Cold War). When it ended, globalization moved ahead, with people, goods and information crossing borders.",
 points: [
  "Cold War: the capitalist bloc led by the United States against the socialist bloc led by the Soviet Union. Korean War and Vietnam War",
  "1960, the \"Year of Africa\": many countries become independent",
  "1962: Cuban Missile Crisis: one step from nuclear war → toward talks to reduce nuclear weapons",
  "1989: the Berlin Wall falls, and the Malta Summit ends the Cold War. 1991: the Soviet Union breaks up",
  "1993: EU. The spread of the internet (1990s on) and globalization. Global environmental problems and inequality become challenges"
 ],
 timeline: [[1950, "The Korean War begins"], [1960, "Year of Africa (17 countries become independent)"], [1962, "Cuban Missile Crisis"], [1969, "Apollo 11 lands on the Moon"], [1989, "The Berlin Wall falls; the Cold War ends"], [1991, "The Soviet Union breaks up"], [1993, "The EU is founded"]],
 practice: [
  { lv: 1, q: "Why is the Cold War called a \"cold\" war?", a: "Because the United States and the Soviet Union kept competing in arms and influence without a war in which they fought each other directly (though real wars did break out in various places).", ans: "Because the US and the Soviet Union did not fight directly but kept facing off" },
  { lv: 2, q: "In 1989, a symbol of the Cold War between East and West was torn down. What was it?", a: "It divided Berlin, the capital of Germany, into east and west. The next year, 1990, East and West Germany were united.", ans: "The Berlin Wall" },
  { lv: 2, q: "Give 1 good side of globalization and 1 problem.", a: "Good side: goods and information from all over the world are easier to get, and there is more exchange. Problems: inequality between and within countries, the spread of infectious diseases, jobs moving overseas, and so on.", ans: "Example: Good side = goods and information are easier to get / Problem = inequality and the spread of infectious diseases" }
 ]
}
]);
})();
