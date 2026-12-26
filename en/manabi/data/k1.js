/* 化学基礎・化学。説明・問題はすべてこのサイトで作ったもの。原子量 H=1.0, C=12, O=16, Na=23, Cl=35.5 */
(function () {
var R = String.raw;
STUDY_DATA("k1", [
{
 id: "k-atom", no: "Structure of Matter 1", title: "How Atoms Are Built and the Periodic Table", tags: ["number", "life"], keys: "atom proton neutron electron atomic number mass number isotope electron configuration periodic table valence electrons",
 kids: "Everything is made of \"atoms,\" tiny grains too small to see. There are about 120 kinds of atoms. The table that lists them in order is the \"periodic table\" (→ the elements page).",
 points: [
  "Atom = nucleus (protons + neutrons) + electrons. Number of protons = atomic number; protons + neutrons = mass number",
  "Isotopes: atoms with the same number of protons but different numbers of neutrons (such as ¹²C and ¹⁴C)",
  "Electrons fill the shells from the inside out: K (2), L (8), M… The outermost electrons (valence electrons) decide an element's properties",
  "In the periodic table, elements in the same column (group) have similar properties. Group 18 (noble gases) is stable, and group 1 (alkali metals) easily forms positive ions"
 ],
 examples: [
  { q: R`Give the numbers of protons, neutrons and electrons in $^{23}_{11}\mathrm{Na}$.`, a: R`Protons = atomic number, 11. Neutrons = $23-11$. Electrons are the same in number as protons.`, ans: "11 protons, 12 neutrons, 11 electrons" }
 ],
 practice: [
  { lv: 1, q: R`How many neutrons are in $^{16}_{8}\mathrm{O}$?`, a: R`$16-8$`, ans: "8" },
  { lv: 1, q: "In the periodic table, what do we call the group that includes helium, neon and argon, which hardly react with anything else?", a: "They are the elements of group 18.", ans: "Noble gases (rare gases)" },
  { lv: 2, q: "Explain why carbon-14 (¹⁴C) is used to find the age of ancient sites.", a: "¹⁴C changes into another kind of atom at a steady rate, and half of it is gone in about 5,700 years (its half-life). When a living thing dies, it takes in no new ¹⁴C, so the amount left tells us how many years have passed since it died.", ans: "Its half-life is constant, so the amount left tells us the age" }
 ],
 mistakes: ["Mixing up the mass number and the atomic number", "Thinking isotopes are \"different elements\" (they are the same element, with almost the same chemical properties)"]
},
{
 id: "k-mol", no: "Changes in Matter 1", title: "Amount of Substance (mol) and Chemical Equations", tags: ["number"], keys: "amount of substance mole Avogadro constant molar mass chemical equation coefficient concentration mol/L",
 kids: "Atoms are so small that we bundle a fixed number of them (about 6.0×10²³) and count that as \"1 mole.\" It is the same idea as counting 12 pencils as \"1 dozen.\"",
 points: [
  R`Avogadro constant $N_A=6.0\times10^{23}\,/\mathrm{mol}$. Amount of substance $n=\dfrac{\text{number of particles}}{N_A}=\dfrac{\text{mass}}{\text{molar mass}}$`,
  R`Molar mass = atomic or molecular weight with g/mol added ($\mathrm{H_2O}=18\,\mathrm{g/mol}$)`,
  R`1 mol of gas takes up $22.4\,\mathrm L$ at standard conditions (0℃, $1.013\times10^5\,\mathrm{Pa}$)`,
  "Ratio of coefficients in a chemical equation = ratio of amounts of substance (mol)",
  R`Molar concentration $(\mathrm{mol/L})=\dfrac{\text{amount of solute (mol)}}{\text{volume of solution (L)}}$`
 ],
 steps: ["First change mass, volume or number of particles into amount of substance (mol)", "Use the ratio of the coefficients in the equation to find the amount (mol) of the other substance", "Change it back into the quantity you need (such as mass)"],
 examples: [
  { q: R`How many mol is $36\,\mathrm g$ of water? And how many water molecules is that?`, a: R`$\dfrac{36}{18}=2.0\,\mathrm{mol}$, and $2.0\times6.0\times10^{23}=1.2\times10^{24}$ molecules.`, ans: R`$2.0\,\mathrm{mol}$, $1.2\times10^{24}$ molecules` },
  { q: R`When $8.0\,\mathrm g$ of methane $\mathrm{CH_4}$ burns completely, how many g of carbon dioxide form?`, a: R`$\mathrm{CH_4+2O_2\to CO_2+2H_2O}$. Since $\mathrm{CH_4}=16$, there is $0.50\,\mathrm{mol}$. The coefficient ratio is 1:1, so $\mathrm{CO_2}$ is also $0.50\,\mathrm{mol}$, and $44\times0.50$.`, ans: R`$22\,\mathrm g$` }
 ],
 practice: [
  { lv: 1, q: R`Find the molecular weight of carbon dioxide $\mathrm{CO_2}$.`, a: R`$12+16\times2$`, ans: R`$44$` },
  { lv: 1, q: R`How many mol is $5.85\,\mathrm g$ of sodium chloride $\mathrm{NaCl}$?`, a: R`Formula weight: $23+35.5=58.5$. $5.85\div58.5$.`, ans: R`$0.100\,\mathrm{mol}$` },
  { lv: 2, q: R`How many mol is $5.6\,\mathrm L$ of oxygen at standard conditions? And how many g?`, a: R`$5.6\div22.4=0.25\,\mathrm{mol}$, $32\times0.25$.`, ans: R`$0.25\,\mathrm{mol}$, $8.0\,\mathrm g$` },
  { lv: 2, q: R`$4.0\,\mathrm g$ of sodium hydroxide $\mathrm{NaOH}$ was dissolved in water to make $500\,\mathrm{mL}$ of solution. Find the molar concentration.`, a: R`Since $\mathrm{NaOH}=40$, there is $0.10\,\mathrm{mol}$. $0.10\div0.500$.`, ans: R`$0.20\,\mathrm{mol/L}$` },
  { lv: 3, q: R`Complete the chemical equation: $\mathrm{C_3H_8+\square O_2\to\square CO_2+\square H_2O}$`, a: R`Match C, and $\mathrm{CO_2}$ is 3. Match H, and $\mathrm{H_2O}$ is 4. The right side has $6+4=10$ O atoms, so $\mathrm{O_2}$ is 5.`, ans: R`$\mathrm{C_3H_8+5O_2\to3CO_2+4H_2O}$` }
 ],
 mistakes: ["Mixing up the ratio of masses and the ratio of moles (the coefficients give the ratio of moles)", "Forgetting to change mL into L"]
},
{
 id: "k-acid", no: "Changes in Matter 2", title: "Acids, Bases, Neutralization and pH", tags: ["water", "body", "climate"], keys: "acid base alkali hydrogen ion pH neutralization titration salt acid rain",
 kids: "Sour things like lemons and vinegar are \"acidic,\" and slippery things like soapy water are \"alkaline (basic).\" When you mix them, they cancel out each other's properties (neutralization).",
 points: [
  R`Acid: gives off $\mathrm{H^+}$ when dissolved in water. Base: gives off $\mathrm{OH^-}$ (or accepts $\mathrm{H^+}$)`,
  "pH: 7 is neutral, below 7 is acidic, above 7 is basic. When pH drops by 1, the concentration of H⁺ is 10 times as high",
  R`Neutralization: $\mathrm{H^++OH^-\to H_2O}$. Condition for an acid and a base to neutralize exactly: valence of acid × mol of acid = valence of base × mol of base`,
  "Strong acids (hydrochloric acid, sulfuric acid), weak acid (acetic acid), strong base (sodium hydroxide), weak base (ammonia)"
 ],
 examples: [
  { q: R`How many mL of $0.20\,\mathrm{mol/L}$ sodium hydroxide solution are needed to exactly neutralize $20\,\mathrm{mL}$ of $0.10\,\mathrm{mol/L}$ hydrochloric acid?`, a: R`From $1\times0.10\times\dfrac{20}{1000}=1\times0.20\times\dfrac{V}{1000}$, we get $V=10$.`, ans: R`$10\,\mathrm{mL}$` }
 ],
 practice: [
  { lv: 1, q: "Which is more strongly acidic, a solution of pH 3 or a solution of pH 5? And how many times different are their hydrogen ion concentrations?", a: "The lower the pH, the stronger the acidity. They differ by 2, so 10×10 times.", ans: "The pH 3 solution, 100 times" },
  { lv: 2, q: R`How many mL of $0.10\,\mathrm{mol/L}$ sodium hydroxide solution are needed to neutralize $10\,\mathrm{mL}$ of $0.050\,\mathrm{mol/L}$ sulfuric acid $\mathrm{H_2SO_4}$?`, a: R`Sulfuric acid has a valence of 2. From $2\times0.050\times10=1\times0.10\times V$, we get $V=10$.`, ans: R`$10\,\mathrm{mL}$` },
  { lv: 2, q: "Why is rainwater normally a little acidic (about pH 5.6)?", a: "Because carbon dioxide in the air dissolves in the rain and becomes carbonic acid. When sulfur oxides and nitrogen oxides from factory and car exhaust dissolve, it becomes acid rain, which is even more acidic.", ans: "Because carbon dioxide in the air dissolves in it" }
 ],
 mistakes: ["Forgetting to multiply by the valence with acids of valence 2, such as sulfuric acid", "Thinking that a pH difference of 1 means a concentration difference of 1 time (it is 10 times)"]
},
{
 id: "k-redox", no: "Changes in Matter 3", title: "Oxidation, Reduction and Batteries", tags: ["energy", "tech"], keys: "oxidation reduction oxidation number ionization tendency battery Daniell cell electrolysis lithium-ion battery",
 kids: "Iron rusting, things burning and batteries making electricity all happen through \"giving and taking electrons.\" Giving away electrons is oxidation, and receiving them is reduction.",
 points: [
  "Oxidation = losing electrons (combining with oxygen, losing hydrogen) / Reduction = receiving electrons. Oxidation and reduction happen at the same time",
  "Oxidation number goes up → oxidized; goes down → reduced",
  "Ionization tendency: K > Ca > Na > Mg > Al > Zn > Fe > Ni > Sn > Pb > (H₂) > Cu > Hg > Ag > Pt > Au",
  "Battery: the metal with the greater ionization tendency is the negative electrode (it gives off electrons). Chemical energy → electrical energy",
  "Electrolysis: electrical energy causes a chemical change (reduction at the cathode, oxidation at the anode)"
 ],
 examples: [
  { q: "In a Daniell cell with a zinc plate and a copper plate, which is the negative electrode? Also write the reaction that happens there.", a: R`Zinc has the greater ionization tendency, so zinc gives off electrons and dissolves: $\mathrm{Zn\to Zn^{2+}+2e^-}$`, ans: R`Zinc is the negative electrode. $\mathrm{Zn\to Zn^{2+}+2e^-}$` }
 ],
 practice: [
  { lv: 1, q: R`In $\mathrm{CuO+H_2\to Cu+H_2O}$, which substance was oxidized and which was reduced?`, a: R`$\mathrm{H_2}$ combined with oxygen (oxidation). $\mathrm{CuO}$ lost oxygen (reduction).`, ans: R`Oxidized: $\mathrm{H_2}$; reduced: $\mathrm{CuO}$` },
  { lv: 2, q: R`Find the oxidation number of O in $\mathrm{H_2O_2}$.`, a: R`H is $+1$. From $2\times(+1)+2x=0$, we get $x=-1$.`, ans: R`$-1$` },
  { lv: 2, q: "When iron is galvanized (coated with zinc), it does not rust easily even if it is scratched. Why?", a: "Because zinc has a greater ionization tendency, it is oxidized first (taking the iron's place), and the iron is protected.", ans: "Because zinc, with its greater ionization tendency, is oxidized first and protects the iron" }
 ],
 mistakes: ["Judging oxidation and reduction only by \"whether there is oxygen\" (think about giving and taking electrons)", "Remembering the positive and negative electrodes of a battery the wrong way around"]
},
{
 id: "k-organic", no: "Organic Compounds", title: "Organic Compounds and Plastics", tags: ["life", "tech", "climate"], keys: "organic compounds hydrocarbon alkane alkene functional group alcohol ester polymer plastic biodegradable",
 kids: "Organic compounds are the family of substances that contain carbon: our bodies, food, plastics, medicines… Carbon has 4 \"hands\" and can make long chains and rings, so millions of kinds of substances can form.",
 points: [
  "Hydrocarbons: alkanes (single bonds only, CₙH₂ₙ₊₂), alkenes (double bond), benzene ring (aromatic)",
  "Functional groups decide the properties: hydroxy group –OH (alcohols), carboxy group –COOH (carboxylic acids)",
  "Alcohol + carboxylic acid → ester + water (esterification). Esters are part of the smell of fruit",
  "Polymers: many small molecules (monomers) joined together. Addition polymerization (polyethylene), condensation polymerization (nylon, PET)",
  "The problem of plastic waste and microplastics → recycling and biodegradable plastics"
 ],
 practice: [
  { lv: 1, q: "Methane, ethane and propane are made only of carbon and hydrogen and have only single bonds. What is this family of compounds called?", a: R`They are shown by the general formula $\mathrm{C_nH_{2n+2}}$.`, ans: "Alkanes" },
  { lv: 2, q: R`Write the molecular formula of the alkane with 4 carbon atoms.`, a: R`Put $n=4$ into $\mathrm{C_nH_{2n+2}}$.`, ans: R`$\mathrm{C_4H_{10}}$ (butane)` },
  { lv: 2, q: "What kind of polymerization makes PET, the polymer used in plastic bottles?", a: "It is condensation polymerization, in which molecules join while small molecules such as water come off.", ans: "Condensation polymerization" }
 ],
 mistakes: ["Thinking that carbon dioxide and carbon monoxide are organic compounds too (simple substances are treated as inorganic even if they contain carbon)"]
}
]);
})();
