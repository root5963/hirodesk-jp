/* 数学A（高1）。学習指導要領の項目：場合の数と確率／図形の性質／数学と人間の活動（整数など）。例題・問題はすべてこのサイトで作ったもの */
(function () {
var R = String.raw;
STUDY_DATA("ma", [
{
 id: "ma-count", no: "Counting & Probability 1", title: "Counting (permutations and combinations)", tags: ["number"], keys: "permutation combination P C factorial circular permutation permutation with repetition addition rule multiplication rule",
 kids: "Ways to count \"how many possibilities are there?\" without missing any or counting any twice. Use them to count outfits or the orders in which lots can be drawn.",
 kidsLong: R`With 3 shirts and 2 pairs of pants, there are $3\times2=6$ outfits. Draw a diagram that splits like the branches of a tree (a <b>tree diagram</b>) and you won't count anything twice.<br>With more people the tree gets too big, so we use multiplication rules (permutations and combinations).`,
 points: [
  R`Multiplication rule: if A can happen in $m$ ways, and for each of them B can happen in $n$ ways → $m\times n$ ways`,
  R`Permutations (ways to arrange) $\,{}_n\mathrm P_r=n(n-1)\cdots(n-r+1)=\dfrac{n!}{(n-r)!}$`,
  R`Combinations (ways to choose) $\,{}_n\mathrm C_r=\dfrac{{}_n\mathrm P_r}{r!}=\dfrac{n!}{r!(n-r)!}$, $\,{}_n\mathrm C_r={}_n\mathrm C_{n-r}$`,
  R`Circular permutations $(n-1)!$, permutations with repetition $n^r$, permutations with identical items $\dfrac{n!}{p!q!r!}$`,
  "Decide between permutation and combination by asking \"does the order matter?\""
 ],
 steps: [
  "Draw a tree diagram for a small case and be clear about what you are counting",
  "If the order matters, use P (permutation). If not, use C (combination)",
  "For \"next to each other\", count the group as one item, then multiply by the ways to arrange the members inside it",
  "For \"at least one\", subtract \"none\" from the total (the idea of the complement)"
 ],
 examples: [
  { q: R`From 5 people A, B, C, D and E, choose one chair and one vice chair. In how many ways can this be done?`, a: R`The roles are different, so it is a permutation: $\,{}_5\mathrm P_2=5\times4$`, ans: R`$20$ ways` },
  { q: R`In how many ways can you choose 2 people out of 5 for a duty?`, a: R`The two people have the same role, so it is a combination: $\,{}_5\mathrm C_2=\dfrac{5\times4}{2\times1}$`, ans: R`$10$ ways` },
  { q: R`3 boys and 2 girls stand in a line. In how many ways can they line up with the 2 girls next to each other?`, a: R`Treat the 2 girls as one person, so 4 people line up: $4!=24$. The 2 girls can be arranged in $2!=2$ ways.`, ans: R`$48$ ways` }
 ],
 practice: [
  { lv: 1, q: R`Calculate $\,{}_6\mathrm P_3$ and $\,{}_6\mathrm C_3$.`, a: R`$\,{}_6\mathrm P_3=6\cdot5\cdot4$, $\,{}_6\mathrm C_3=\dfrac{120}{3!}$`, ans: R`$120$, $20$` },
  { lv: 1, q: R`How many 4-digit whole numbers can you make using each of the four digits 1, 2, 3, 4 once?`, a: R`$4!=4\cdot3\cdot2\cdot1$`, ans: R`$24$ numbers` },
  { lv: 2, q: R`In how many ways can 6 people sit at a round table?`, a: R`Arrangements that become the same when turned count as one, so $(6-1)!$.`, ans: R`$120$ ways` },
  { lv: 2, q: R`In how many ways can the 6 letters a, a, b, b, b, c be arranged in a line?`, a: R`$\dfrac{6!}{2!\,3!\,1!}=\dfrac{720}{12}$`, ans: R`$60$ ways` },
  { lv: 2, q: R`You choose 3 people from 4 boys and 3 girls. In how many ways can you choose them so that at least 1 girl is included?`, a: R`From the total $\,{}_7\mathrm C_3=35$, subtract the boys-only choices $\,{}_4\mathrm C_3=4$.`, ans: R`$31$ ways` },
  { lv: 3, q: R`Streets form a grid 4 blocks to the right and 3 blocks up. How many shortest routes are there from the bottom left to the top right?`, a: R`It is the number of ways to arrange 4 "rights" and 3 "ups", so $\,{}_7\mathrm C_3=\dfrac{7\cdot6\cdot5}{3\cdot2\cdot1}$.`, ans: R`$35$ ways` }
 ],
 mistakes: ["Using permutations when you are only choosing, so the answer comes out too big", "In circular permutations, counting arrangements that match after turning as different", "Splitting \"at least\" into separate cases and missing some"]
},
{
 id: "ma-prob", no: "Counting & Probability 2", title: "Probability", tags: ["number", "money"], toy: "dice", keys: "probability complement independent repeated trials conditional probability expected value",
 kids: "A number from 0 to 1 that shows \"how likely something is to happen\". The probability of rolling a 6 on a die is 1/6.",
 kidsLong: R`Roll a die once and the probability of a 6 is $\dfrac16$. But that doesn't mean you will always get one 6 in 6 rolls.<br>Roll thousands or tens of thousands of times, and the share of 6s gets closer and closer to $\dfrac16$. Use the die below to see whether it really does.`,
 points: [
  R`Probability $P(A)=\dfrac{\text{number of outcomes where A happens}}{\text{number of all possible outcomes}}$ (when all outcomes are equally likely)`,
  R`Complement: $P(\overline A)=1-P(A)$. Use the complement for "at least once"`,
  R`If the events are mutually exclusive, $P(A\cup B)=P(A)+P(B)$. In general, $P(A\cup B)=P(A)+P(B)-P(A\cap B)$`,
  R`Repeated trials: if something with probability $p$ is tried $n$ times, the probability that it happens $r$ times is $\,{}_n\mathrm C_r\,p^r(1-p)^{n-r}$`,
  R`Conditional probability $P_A(B)=\dfrac{P(A\cap B)}{P(A)}$, expected value = the total of (value × probability)`
 ],
 steps: [
  "Treat even identical things as different (for 2 dice, a large one and a small one), so that all outcomes are equally likely",
  "If it is hard to count directly, think of the complement",
  "For repeated tries, use the repeated trials formula",
  "\"The probability of ... given that ...\" is a conditional probability"
 ],
 examples: [
  { q: R`You roll 2 dice. Find the probability that the numbers add up to 7.`, a: R`There are $6\times6=36$ outcomes in all. The sum is 7 in 6 of them: $(1,6),(2,5),(3,4),(4,3),(5,2),(6,1)$.`, ans: R`$\dfrac{6}{36}=\dfrac16$` },
  { q: R`You toss a coin 4 times. Find the probability of getting heads exactly 3 times.`, a: R`$\,{}_4\mathrm C_3\left(\dfrac12\right)^3\left(\dfrac12\right)^1=4\times\dfrac1{16}$`, ans: R`$\dfrac14$` }
 ],
 practice: [
  { lv: 1, q: R`You roll one die. Find the probability of getting a multiple of 3.`, a: R`There are 2 multiples of 3: 3 and 6.`, ans: R`$\dfrac13$` },
  { lv: 1, q: R`A bag holds 3 red balls and 2 white balls. You take out 1 ball. What is the probability that it is white?`, a: R`2 of the 5 balls are white.`, ans: R`$\dfrac25$` },
  { lv: 2, q: R`You roll one die 3 times. Find the probability of getting a 6 at least once.`, a: R`The complement, "no 6 at all", is $\left(\dfrac56\right)^3=\dfrac{125}{216}$.`, ans: R`$1-\dfrac{125}{216}=\dfrac{91}{216}$` },
  { lv: 2, q: R`You take out 2 balls at the same time from 4 red balls and 3 white balls. Find the probability that both are red.`, a: R`$\dfrac{{}_4\mathrm C_2}{{}_7\mathrm C_2}=\dfrac{6}{21}$`, ans: R`$\dfrac27$` },
  { lv: 3, q: R`A test gives a positive result for 90% of people who have a disease, and also for 5% of people who do not. In a group where 2% of people have the disease, one person tests positive. Find the probability that this person really has the disease (round to 2 decimal places).`, a: R`Probability of a positive result $=0.02\times0.9+0.98\times0.05=0.018+0.049=0.067$.<br>Having the disease and testing positive is $0.018$. The probability we want $=\dfrac{0.018}{0.067}\approx0.269$.`, ans: R`About $0.27$ (about 27%. Even among people who test positive, more do not have the disease)` },
  { lv: 3, q: R`In a game, you roll one die once and get ¥100 times the number you roll. Find the expected value.`, a: R`$\dfrac{100+200+300+400+500+600}{6}=\dfrac{2100}{6}$`, ans: R`¥$350$` }
 ],
 mistakes: ["Counting balls of the same color as if they were identical, so the outcomes are no longer equally likely", "For \"at least once\", adding up once, twice and so on and missing a case (the complement is quicker)", "In conditional probability, using the whole group as the denominator"],
 more: R`As in Question 5, a "positive" result does not always mean that someone is really ill. This way of thinking is very important in medicine, statistics and decisions made by AI (→ "The Body and Health" in Biology, "Using Data" in Informatics).`
},
{
 id: "ma-geo", no: "Geometry", title: "Properties of shapes (triangles and circles)", tags: ["number"], keys: "centroid circumcenter incenter orthocenter angle bisector Ceva Menelaus inscribed angle power of a point tangent",
 kids: "Triangles and circles are full of curious rules that always hold. You can check them by folding paper or drawing lines.",
 kidsLong: "Cut a triangle out of paper and draw a line from each of the 3 corners to the middle of the opposite side. The 3 lines always meet at one point. Put your finger under that point and the triangle balances. This is the <b>centroid</b>.",
 points: [
  R`Centroid: where the medians meet. It divides each median in the ratio $2:1$`,
  "Circumcenter: where the perpendicular bisectors of the sides meet (the center of the circumscribed circle). Incenter: where the angle bisectors meet (the center of the inscribed circle)",
  R`Angle bisector: if the bisector of $\angle A$ meets $BC$ at the point $D$, then $BD:DC=AB:AC$`,
  R`Ceva's theorem $\dfrac{BP}{PC}\cdot\dfrac{CQ}{QA}\cdot\dfrac{AR}{RB}=1$. In Menelaus's theorem, a product of the same form is also 1`,
  R`An inscribed angle is half the central angle. Power of a point theorem $PA\cdot PB=PC\cdot PD$. The two tangents from a point are equal in length`
 ],
 steps: ["Draw the figure large and accurately", "Look for the \"shape\" of a theorem you can use (three lines that meet, a circle and two lines, and so on)", "For ratios, write the lengths you know on the figure before making an equation"],
 examples: [
  { q: R`In $\triangle ABC$, $AB=6$, $AC=4$ and $BC=5$. Let $D$ be the point where the bisector of $\angle A$ meets $BC$. Find $BD$.`, a: R`$BD:DC=6:4=3:2$, so $BD=5\times\dfrac35$.`, ans: R`$BD=3$` },
  { q: R`From a point $P$ outside a circle, one line meets the circle at $A,B$ ($PA=3$, $AB=5$) and another line meets it at $C,D$ ($PC=4$). Find $CD$.`, a: R`Power of a point theorem: $PA\cdot PB=PC\cdot PD$. From $3\times8=4\times PD$, $PD=6$, so $CD=6-4$.`, ans: R`$CD=2$` }
 ],
 practice: [
  { lv: 1, q: R`An arc has a central angle of $100^\circ$. How many degrees is the inscribed angle on the same arc?`, a: "An inscribed angle is half the central angle.", ans: R`$50^\circ$` },
  { lv: 1, q: R`Let $G$ be the centroid of $\triangle ABC$ and $M$ the midpoint of side $BC$. When $AM=9$, find $AG$.`, a: R`$AG:GM=2:1$, so $AG=9\times\dfrac23$.`, ans: R`$AG=6$` },
  { lv: 2, q: R`Quadrilateral $ABCD$ is inscribed in a circle and $\angle A=70^\circ$. How many degrees is $\angle C$?`, a: R`In a quadrilateral inscribed in a circle, opposite angles add up to $180^\circ$.`, ans: R`$110^\circ$` },
  { lv: 3, q: R`In $\triangle ABC$, the point $R$ divides side $AB$ in the ratio $2:1$ and the point $Q$ divides side $AC$ in the ratio $1:2$. The line $AP$ through the intersection of $BQ$ and $CR$ meets $BC$ at $P$. Find $BP:PC$.`, a: R`Ceva's theorem: $\dfrac{BP}{PC}\cdot\dfrac{CQ}{QA}\cdot\dfrac{AR}{RB}=1$. Since $\dfrac{CQ}{QA}=\dfrac21$ and $\dfrac{AR}{RB}=\dfrac21$, $\dfrac{BP}{PC}\cdot4=1$.`, ans: R`$BP:PC=1:4$` }
 ],
 mistakes: ["Mixing up the circumcenter and the incenter (circumcenter = perpendicular bisectors, incenter = angle bisectors)", "In Ceva's theorem, following the ratios in the wrong order (go around in one unbroken line: vertex → dividing point → vertex)"]
},
{
 id: "ma-int", no: "Integers", title: "Integers (divisors, multiples, Euclidean algorithm, base n)", tags: ["number", "tech"], keys: "prime factorization greatest common divisor least common multiple Euclidean algorithm Diophantine equation base n binary",
 kids: "Whole numbers like 1, 2, 3, ... have beautiful rules for multiplying and dividing. Computers count in \"binary\", using only 0 and 1.",
 kidsLong: "We count with 10 digits, 0 to 9 (base 10). In a computer, electricity is either \"on\" or \"off\", just 2 states, so it counts with only 0 and 1.<br>In binary you count 1, 10, 11, 100, 101, ... The base-10 number 5 is 101 in binary.",
 points: [
  R`There is only one way to factor a number into primes. If $a=2^3\cdot3$ and $b=2^2\cdot3^2$, the greatest common divisor is $2^2\cdot3=12$ and the least common multiple is $2^3\cdot3^2=72$`,
  R`$ab=GL$ ($G$: greatest common divisor, $L$: least common multiple)`,
  R`Euclidean algorithm: if $a=bq+r$, then $\gcd(a,b)=\gcd(b,r)$`,
  R`Linear Diophantine equation $ax+by=c$: find one solution, subtract, and use the fact that $a,b$ are coprime`,
  R`Base $n$: $abc_{(n)}=a\cdot n^2+b\cdot n+c$. To convert from base 10, keep dividing by $n$ and read the remainders from the bottom up`
 ],
 steps: ["First, factor into primes", "For the greatest common divisor of large numbers, use the Euclidean algorithm", "For a Diophantine equation, find one particular solution, then move on to the general solution", "For base n, write out the place values (1, n, n², ...)"],
 examples: [
  { q: R`Use the Euclidean algorithm to find the greatest common divisor of 391 and 299.`, a: R`$391=299\times1+92$, $299=92\times3+23$, $92=23\times4+0$.`, ans: R`$23$` },
  { q: R`Find all integers $x,y$ that satisfy $5x+3y=1$.`, a: R`$x=2,y=-3$ is one solution ($10-9=1$).<br>From $5(x-2)+3(y+3)=0$, $5(x-2)=-3(y+3)$. 5 and 3 are coprime, so $x-2=3k$ and $y+3=-5k$.`, ans: R`$x=3k+2,\ y=-5k-3$ ($k$ is an integer)` },
  { q: R`Write the base-10 number 13 in binary.`, a: R`$13=8+4+1=1\cdot2^3+1\cdot2^2+0\cdot2+1$.`, ans: R`$1101_{(2)}$` }
 ],
 practice: [
  { lv: 1, q: R`Factor 84 into primes.`, a: R`$84=2\times42=2\times2\times21=2^2\times3\times7$`, ans: R`$2^2\cdot3\cdot7$` },
  { lv: 1, q: R`Find the greatest common divisor and least common multiple of 24 and 36.`, a: R`$24=2^3\cdot3$, $36=2^2\cdot3^2$.`, ans: R`Greatest common divisor $12$, least common multiple $72$` },
  { lv: 1, q: R`Write the binary number $10110_{(2)}$ in base 10.`, a: R`$16+0+4+2+0$`, ans: R`$22$` },
  { lv: 2, q: R`Use the Euclidean algorithm to find the greatest common divisor of 1001 and 455.`, a: R`$1001=455\times2+91$, $455=91\times5$.`, ans: R`$91$` },
  { lv: 3, q: R`Find all integers $x,y$ that satisfy $7x+4y=3$.`, a: R`$x=1,y=-1$ is a solution ($7-4=3$). From $7(x-1)=-4(y+1)$, $x-1=4k$ and $y+1=-7k$.`, ans: R`$x=4k+1,\ y=-7k-1$ ($k$ is an integer)` },
  { lv: 3, q: R`Let $n$ be an integer. Explain why $n(n+1)(n+2)$ is a multiple of 6.`, a: R`Three consecutive integers include at least one multiple of 2 and exactly one multiple of 3. Since 2 and 3 are coprime, the product is a multiple of $2\times3=6$.`, ans: "The product of 3 consecutive integers is a multiple of 6" }
 ],
 mistakes: ["Building the least common multiple from the smaller exponents (use the larger ones)", "When converting to base n, reading the remainders from the top down"],
 more: "Binary leads on to \"How Computers Work\" in Informatics I. Text, pictures and sound all end up as strings of 0s and 1s."
}
]);
})();
