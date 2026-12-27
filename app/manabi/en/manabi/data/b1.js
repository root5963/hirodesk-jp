/* 生物基礎・生物。説明・問題はすべてこのサイトで作ったもの */
(function () {
STUDY_DATA("b1", [
{
 id: "b-cell", no: "Features of Life 1", title: "Cells and how life works", tags: ["life", "body"], keys: "cell prokaryotic cell eukaryotic cell nucleus mitochondria chloroplast cell membrane cell wall ATP metabolism enzyme",
 kids: "All living things are made of tiny rooms called \"cells\". The human body is thought to be a collection of about 37 trillion cells.",
 points: [
  "All living things are made of cells. Cells come only from other cells",
  "Prokaryotic cells (no nuclear membrane: bacteria) and eukaryotic cells (with a nucleus: animals, plants, fungi)",
  "Mitochondria (release energy through respiration), chloroplasts (photosynthesis: plants), cell walls (plants)",
  "Metabolism: the chemical reactions inside living things. Enzymes speed them up. Energy is passed around in the form of ATP",
  "Photosynthesis: using light energy to make organic matter (sugar) from carbon dioxide and water. Respiration: breaking down organic matter to make ATP"
 ],
 timeline: [[1665, "Hooke observes \"cells\" in cork through a microscope"], [1838, "Schleiden (plants) and Schwann (1839, animals) propose the cell theory"]],
 practice: [
  { lv: 1, q: "Name two structures that plant cells have and animal cells do not.", a: "The place where photosynthesis happens, and the tough wall around the outside of the cell.", ans: "Chloroplast, cell wall" },
  { lv: 1, q: "Which structure in a cell releases energy through respiration?", a: "It is often compared to \"the cell's power plant\".", ans: "Mitochondria" },
  { lv: 2, q: "Give two features of enzymes.", a: "They work only on a particular partner (the substrate): this is substrate specificity. How well they work changes with temperature and pH, and if heat denatures them they stop working. They themselves are unchanged by the reaction.", ans: "Example: they work only on particular substances / they are affected by temperature and pH" }
 ],
 mistakes: ["Thinking that plants only do photosynthesis and do not respire (plants respire day and night too)"]
},
{
 id: "b-gene", no: "Genes", title: "Genes and DNA", tags: ["life", "body", "tech"], keys: "DNA gene base A T G C double helix replication transcription translation protein genome",
 kids: "DNA is the \"blueprint of the body\". The order of its four letters, A, T, G and C, spells out which proteins to make.",
 points: [
  "DNA has a double helix structure: two strands joined in a spiral (Watson and Crick, 1953)",
  "There are 4 kinds of bases: A, T, G and C. A pairs with T, and G pairs with C (complementarity)",
  "How genetic information flows (the central dogma): DNA → (transcription) → RNA → (translation) → protein",
  "Genome: all the genetic information a living thing has. Humans are thought to have about 20,000 genes",
  "Before a cell divides, its DNA is replicated, so the same genetic information is passed on to the new cells"
 ],
 timeline: [[1865, "Mendel presents the laws of heredity"], [1953, "Watson and Crick publish the double helix structure of DNA"], [2003, "The Human Genome Project is completed"]],
 practice: [
  { lv: 1, q: "If one strand of DNA has the base sequence \"ATGC\", what is the sequence of the strand that pairs with it?", a: "A pairs with T, and G pairs with C.", ans: "TACG" },
  { lv: 2, q: "In a certain DNA, 30% of the bases are A. What percentage are G?", a: "A = T = 30%, which makes 60%. The remaining 40% is split evenly between G and C.", ans: "20%" },
  { lv: 2, q: "What happens in \"transcription\" and in \"translation\"?", a: "Transcription: copying the information in DNA into RNA. Translation: joining amino acids to make a protein, based on the information in RNA.", ans: "Transcription = DNA→RNA, translation = RNA→protein" }
 ],
 mistakes: ["Thinking that genes and DNA are exactly the same thing (genes are the parts of DNA that hold the information for proteins, and so on)"]
},
{
 id: "b-body", no: "Inside the Body", title: "Balance in the body and immunity", tags: ["body", "life"], keys: "homeostasis constant internal state autonomic nerves hormone insulin blood sugar immunity antibody vaccine",
 kids: "On hot days and cold days alike, your body temperature stays at about 36-37°C. The body has a system that keeps its insides steady (homeostasis) and a system that protects it from germs (immunity).",
 points: [
  "Homeostasis: keeping body temperature, blood sugar, water and so on steady",
  "It is controlled by the autonomic nerves (sympathetic and parasympathetic) and by hormones (the endocrine system)",
  "Blood sugar: when it rises, insulin (from the pancreas) is released and lowers it. When this does not work well, the result is diabetes",
  "Immunity: innate immunity (phagocytosis and so on) and adaptive immunity (making antibodies and remembering)",
  "Vaccine: shows the body part of a pathogen (or something similar) in advance, so that adaptive immunity is ready"
 ],
 practice: [
  { lv: 1, q: "Which hormone lowers blood sugar, and where does it come from?", a: "It is released when blood sugar rises after a meal.", ans: "Insulin, from the pancreas (islets of Langerhans)" },
  { lv: 2, q: "After you have had an infectious disease once, you are often less likely to catch it again (or it is milder). Why?", a: "The first time, some of the cells that make antibodies matching that pathogen, among others, stay on as memory cells. The second time, the body can quickly make large amounts of antibodies (the memory of adaptive immunity).", ans: "Because memory cells remain, and the second time the body makes antibodies quickly" }
 ],
 mistakes: ["Thinking that antibiotics also work on viruses (antibiotics work on bacteria, not on viruses)"]
},
{
 id: "b-eco", no: "Ecosystems", title: "Ecosystems and biodiversity", tags: ["life", "climate", "water"], keys: "ecosystem producer consumer decomposer food chain cycle of matter carbon nitrogen invasive species biodiversity evolution",
 kids: "In forests and seas, plants, animals, mushrooms and microbes are linked by eating, being eaten and decomposing. If even one of them is missing, the whole balance is upset.",
 points: [
  "Producers (plants and others that do photosynthesis), consumers (animals), decomposers (fungi and bacteria)",
  "Food chains and food webs. The higher the level, the smaller the number or amount of living things (ecological pyramid)",
  "Carbon and nitrogen cycle within an ecosystem. Energy does not cycle; in the end it leaves as heat",
  "Biodiversity is being lost to invasive species, land development, global warming and more",
  "Evolution: living things have changed over a long time through changes in genes, natural selection and more (Darwin, \"On the Origin of Species\", 1859)"
 ],
 timeline: [[1859, "Darwin publishes \"On the Origin of Species\""]],
 practice: [
  { lv: 1, q: "What do we call the group of living things that break down fallen leaves and dead animals?", a: "They include mushrooms and molds (fungi) and bacteria.", ans: "Decomposers" },
  { lv: 2, q: "Matter cycles within an ecosystem, but energy does not. Why?", a: "Energy is used for respiration and so on at each step of eating and being eaten, and in the end it leaves the ecosystem as heat. New energy comes in from sunlight.", ans: "Because energy that has been used leaves as heat" },
  { lv: 3, q: "A fish-eating invasive fish has entered a lake where it did not live before. Think about what changes could happen in the lake's ecosystem, and write them down.", a: "Small native fish decrease → the plankton they used to eat increase → the water turns cloudy and other living things are affected, and so on. Changes spread one after another through the food web.", ans: "The drop in native species upsets the balance of the whole food web" }
 ]
}
]);
STUDY_DATA("e1", [
{
 id: "e-plate", no: "The Earth", title: "Inside the Earth and its plates (earthquakes and volcanoes)", tags: ["disaster", "space", "japan"], keys: "crust mantle core plate trench earthquake magnitude seismic intensity volcano magma",
 kids: "The Earth's surface is covered by a dozen or so huge slabs called \"plates\", which move a few centimeters a year. Japan sits where 4 plates push against each other, so it has many earthquakes and volcanoes (→ see the pages on earthquakes and the Earth, and on earthquake shaking).",
 points: [
  "Inside the Earth: crust, mantle and core (the outer core is liquid, the inner core is solid)",
  "Plate boundaries: where plates move apart (ridges), where they come together (trenches and great mountain ranges), and where they slide past each other",
  "Around Japan: 4 plates, the Pacific, Philippine Sea, North American and Eurasian",
  "Magnitude = the size of the earthquake itself (1 step up means about 32 times the energy). Seismic intensity (shindo) = how strong the shaking is at a place (Japan's scale has 10 levels, from 0 to 7)",
  "The gap between the arrival of P waves (fast, small shaking) and S waves (slow, large shaking) tells you the distance to the source"
 ],
 timeline: [[1912, "Wegener presents the theory of continental drift"], [1923, "Great Kanto Earthquake"], [1995, "Great Hanshin-Awaji Earthquake"], [2011, "Off the Pacific Coast of Tohoku Earthquake (Great East Japan Earthquake)"]],
 practice: [
  { lv: 1, q: "Explain the difference between seismic intensity and magnitude.", a: "Magnitude is the size of the earthquake itself, so each earthquake has just one. Seismic intensity is how strong the shaking is at each place, so it differs from place to place.", ans: "Magnitude = size of the earthquake / seismic intensity = strength of shaking at a place" },
  { lv: 2, q: "If the magnitude goes up by 2, about how many times greater is the energy of the earthquake?", a: "Going up by 1 means about 32 times, so 32×32.", ans: "About 1,000 times" },
  { lv: 2, q: "The S waves arrived 10 seconds after the P waves. If P waves travel at 6 km/s and S waves at 3.5 km/s, find the distance to the source (as a whole number).", a: "Let the distance be d. Then d/3.5 − d/6 = 10. d(1/3.5 − 1/6) = 10, so d × 5/42 = 10.", ans: "84 km" }
 ],
 mistakes: ["Remembering Japan's intensity scale as \"8 levels from 0 to 7\" (5 and 6 are each split into lower and upper, so there are 10 levels)"]
},
{
 id: "e-atmos", no: "Air & Oceans", title: "The atmosphere, the oceans and weather", tags: ["climate", "water", "disaster"], keys: "atmosphere troposphere air pressure front westerlies typhoon rainy season ocean current greenhouse effect global warming",
 kids: "Air is warmed by the Sun and moves, making clouds, rain and wind. Typhoons and Japan's rainy season (tsuyu) also come from the large-scale movement of air and water (→ see the weather forecast page).",
 points: [
  "The atmosphere: troposphere (clouds and weather), stratosphere (ozone layer), mesosphere, thermosphere",
  "When air rises it cools and clouds form. High pressure tends to bring clear skies, and low pressure clouds and rain",
  "Japan's weather: the westerlies move it from west to east. The rainy season front, and typhoons (which form over tropical seas)",
  "Ocean currents: warm (Kuroshio) and cold (Oyashio). The sea stores heat and carries it around",
  "When greenhouse gases (such as carbon dioxide) increase, the Earth's average temperature rises (global warming)"
 ],
 practice: [
  { lv: 1, q: "Why does the weather around Japan often change from west to east?", a: "Because strong winds (the westerlies) blow from west to east high above Japan.", ans: "Because the westerlies are blowing" },
  { lv: 2, q: "When moist air at the foot of a mountain crosses over it, a hot, dry wind sometimes blows on the other side. What is this called?", a: "On the way up the air makes clouds and drops rain. On the way down it is dry air, and it warms up.", ans: "Foehn effect" },
  { lv: 2, q: "If there were no greenhouse effect at all, what do people think the Earth's average temperature would be like?", a: "The heat given off by the ground would escape into space, and the average temperature is thought to be around −18°C. In moderation, the greenhouse effect is something living things need.", ans: "It would be very cold (about −18°C). The greenhouse effect is something we need" }
 ]
},
{
 id: "e-space", no: "Space", title: "The solar system and the universe", tags: ["space", "energy"], keys: "solar system planet star galaxy light year nuclear fusion age of the universe Big Bang",
 kids: "Eight planets, including the Earth, go around the Sun. The Sun shines by \"nuclear fusion\", in which hydrogen turns into helium (→ see the pages on stars and planets, and on the calendar).",
 points: [
  "Planets of the solar system: Mercury, Venus, Earth and Mars (rocky planets), Jupiter and Saturn (gas planets), Uranus and Neptune (ice planets)",
  "Stars shine by themselves. The Sun makes its energy by nuclear fusion (hydrogen → helium)",
  "Light year = the distance light travels in 1 year (about 9.5 trillion km). Our galaxy (the Milky Way) has hundreds of billions of stars",
  "The universe is thought to have begun about 13.8 billion years ago and to be still expanding"
 ],
 timeline: [[1969, "Apollo 11 lands on the Moon"], [2010, "The asteroid probe Hayabusa returns to Earth"], [2020, "Hayabusa2 brings back samples from the asteroid Ryugu"]],
 practice: [
  { lv: 1, q: "Which planet in the solar system goes around the Sun just outside the Earth?", a: "It is the planet that looks red.", ans: "Mars" },
  { lv: 2, q: "If light travels 300,000 km per second, about how many minutes does sunlight take to reach the Earth? Take the distance to the Sun as 150 million km.", a: "150 million ÷ 300,000 = 500 seconds.", ans: "About 8 minutes 20 seconds (about 500 seconds)" },
  { lv: 2, q: "Why do people say that looking at the stars at night is \"looking at the past\"?", a: "Starlight takes years, or even thousands of years, to arrive. What you see now is how the star looked when the light left it.", ans: "Because light takes a long time to arrive, so we see the stars as they were long ago" }
 ]
}
]);
})();
