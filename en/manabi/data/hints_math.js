/* 数学のヒント（問題ごとに、方針 → 最初の一歩 → 答えの一歩手前）。pre＝行きづまったときに先に見る単元 */
(function () {
var R = String.raw;
STUDY_HINTS({
"m1-expand": {
 p0: [R`Multiply each term in one bracket by every term in the other bracket (distributive law).`, R`Write out the four products $x\cdot x$, $x\cdot(-3)$, $5\cdot x$ and $5\cdot(-3)$.`, R`$x^2-3x+5x-15$. What do you get when you combine the $x$ terms?`],
 p1: [R`Use the formula $(a-b)^2=a^2-2ab+b^2$.`, R`In the formula, put $3a$ for $a$ and $2b$ for $b$.`, R`Work out each part of $(3a)^2-2\cdot3a\cdot2b+(2b)^2$.`],
 p2: [R`Look for two numbers that "multiply to 12 and add to $-7$".`, R`Pairs that make 12: $1\times12$, $2\times6$, $3\times4$. Think about two negatives too.`, R`$(-3)\times(-4)=12$, $(-3)+(-4)=-7$.`],
 p3: [R`The coefficient of $x^2$ is not 1, so use the cross method.`, R`Use $3=3\times1$, and for $8$ try pairs of negatives ($-1\times-8$, $-2\times-4$).`, R`Once you find the pair that gives $3\times(-2)+1\times(-4)=-10$, you have the form $(3x-4)(x-2)$.`],
 p4: [R`This has the form "square − square". Use $a^2-b^2=(a+b)(a-b)$.`, R`Think of it as $4x^2=(2x)^2$ and $25y^2=(5y)^2$.`, R`Put $a=2x$ and $b=5y$ into the formula.`],
 p5: [R`When there are two letters, arrange the expression by one of them.`, R`Arranged by $x$, it is $x^2+(y+2)x-(2y^2-7y+3)$. Factor the constant term first.`, R`$2y^2-7y+3=(2y-1)(y-3)$. Look for a pair that "multiplies to $-(2y-1)(y-3)$ and adds to $y+2$".`],
 p6: [R`Use the difference of cubes formula $a^3-b^3=(a-b)(a^2+ab+b^2)$.`, R`Think of it as $8b^3=(2b)^3$.`, R`Put $2b$ for $b$ in the formula.`],
 pre: []
},
"m1-real": {
 p0: [R`Split the number under the root into "(some number)² × what is left", and take the first part outside.`, R`$18=9\times2$, $8=4\times2$.`, R`$3\sqrt2+2\sqrt2$. Terms with the same $\sqrt2$ can be added.`],
 p1: [R`To get rid of the root in the denominator, multiply top and bottom by the same root.`, R`Multiply top and bottom by $\sqrt3$ and the denominator becomes $3$.`, R`Simplify $\dfrac{6\sqrt3}{3}$.`],
 p2: [R`As with a linear equation, collect $x$ on the left and the numbers on the right.`, R`$5x-2x<8+4$.`, R`$3x<12$. You divide by 3, a positive number, so the inequality sign stays the same.`],
 p3: [R`Use $(a+b)^2=a^2+2ab+b^2$.`, R`$a=\sqrt3$, $b=\sqrt2$. Remember, $(\sqrt3)^2=3$.`, R`Tidy up $3+2\sqrt6+2$.`],
 p4: [R`Solve each of the two inequalities, then find the range that satisfies both (the part they share).`, R`$2x+1>5$ gives $x>2$. $3x-2\le10$ gives $x\le4$.`, R`Draw the two ranges on a number line and read off where they overlap.`],
 p5: [R`$|A|\ge5$ means "$A\le-5$ or $A\ge5$".`, R`Solve $2x+1\le-5$ and $2x+1\ge5$ separately.`, R`$2x\le-6$, $2x\ge4$.`],
 p6: [R`First rationalize the denominator of $x$ to make it neat.`, R`$x=\sqrt3+\sqrt2$, $\dfrac1x=\sqrt3-\sqrt2$. What do they add up to?`, R`Use $x^2+\dfrac1{x^2}=\left(x+\dfrac1x\right)^2-2$.`],
 pre: ["m1-expand"]
},
"m1-set": {
 p0: [R`$A\cap B$ means "in both", and $A\cup B$ means "in at least one".`, R`List the elements of $A$ and $B$ and circle the numbers they share.`, R`Only 6 is in both. For the union, list everything from both sets with no repeats.`],
 p1: [R`Ask yourself, "Does every number with $x>3$ also satisfy $x>1$?"`, R`On a number line, see whether the range $x>3$ fits completely inside the range $x>1$.`, R`If it does, the answer is "true".`],
 p2: [R`Check both "$p\Rightarrow q$" and "$q\Rightarrow p$".`, R`If $x=0$, is $xy=0$? The other way around, if $xy=0$, is $x=0$ always?`, R`When $x=1$ and $y=0$, $xy=0$ but $x\ne0$. This is a counterexample.`],
 p3: [R`The converse reverses the arrow, the inverse negates both sides, and the contrapositive does "reverse + negate both".`, R`Swap $x=1$ and $x^2=1$, or add "not", to write the three statements.`, R`$x=-1$ is a counterexample for the converse and the inverse. The contrapositive is true or false together with the original proposition.`],
 p4: [R`Proof by contradiction: suppose "$1+\sqrt2$ is rational" and look for something that cannot be right (a contradiction).`, R`Let $r$ be a rational number with $1+\sqrt2=r$, and solve for $\sqrt2$.`, R`$\sqrt2=r-1$. A rational number minus 1 is rational. But $\sqrt2$ is irrational...`],
 pre: ["m1-real"]
},
"m1-quad": {
 p0: [R`To find the vertex, complete the square to get the form $y=(x-p)^2+q$.`, R`$x^2+6x=(x+3)^2-9$.`, R`$y=(x+3)^2-9+4$. The vertex is $(-3,\ ?)$.`],
 p1: [R`Complete the square to find the vertex. The coefficient of $x^2$ is negative, so the maximum is at the vertex.`, R`$-x^2+4x=-(x^2-4x)=-\{(x-2)^2-4\}$.`, R`$y=-(x-2)^2+4$. The $y$-coordinate of the vertex is the maximum value.`],
 p2: [R`Moving by $p$ in the $x$ direction and $q$ in the $y$ direction gives $y-q=f(x-p)$.`, R`Put in $p=3$ and $q=-2$.`, R`$y+2=(x-3)^2$.`],
 p3: [R`Complete the square to find the vertex and axis, then draw the graph and the range $-1\le x\le3$.`, R`$y=-2(x-2)^2+5$. The axis $x=2$ is inside the range, so the maximum is at the vertex.`, R`The minimum is at the end farther from the axis. Compare $y$ at $x=-1$ and $x=3$.`],
 p4: [R`You know the vertex, so write $y=a(x-1)^2+3$.`, R`Substitute the $x$ and $y$ of the point it passes through, $(3,11)$.`, R`Solve $11=a\cdot4+3$.`],
 p5: [R`Let the height be $x$, and write the width and the area in terms of $x$.`, R`The perimeter is 20, so height + width = 10. Width = $10-x$.`, R`Complete the square for the area $=x(10-x)$ and you will see the maximum.`],
 pre: ["m1-expand"]
},
"m1-quadeq": {
 p0: [R`See whether you can factor it. "Multiply to 6 and add to $-5$".`, R`They are $-2$ and $-3$.`, R`$(x-2)(x-3)=0$. One of the brackets must be 0.`],
 p1: [R`It cannot be factored, so use the quadratic formula.`, R`Put $a=1$, $b=4$, $c=1$ into $\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}$.`, R`$\dfrac{-4\pm\sqrt{12}}{2}$. Use $\sqrt{12}=2\sqrt3$ and simplify.`],
 p2: [R`First solve "= 0", then read off the part of the parabola above the $x$-axis.`, R`From $(x-4)(x+2)=0$, $x=-2,\ 4$.`, R`A graph that opens upward is on or above the $x$-axis "outside" the two solutions.`],
 p3: [R`To make the coefficient of $x^2$ positive, multiply both sides by $-1$ (the inequality sign flips).`, R`$x^2-3x-4<0$ → $(x-4)(x+1)<0$.`, R`It is "less than 0" "between" the two solutions.`],
 p4: [R`The graph crosses the $x$-axis at two points ⇔ the discriminant $D>0$.`, R`$D/4=(-2)^2-1\cdot k$.`, R`Solve $4-k>0$.`],
 p5: [R`"Always greater than 0" = the graph is always above the $x$-axis = it never meets the $x$-axis.`, R`So the discriminant $D<0$. $D=a^2-4(a+3)$.`, R`$a^2-4a-12<0$ → $(a-6)(a+2)<0$.`],
 p6: [R`$x^2$ is 0 or more for any number.`, R`So $x^2+1$ is always at least what?`, R`It is always 1 or more. Can it ever be less than 0?`],
 pre: ["m1-quad", "m1-expand"]
},
"m1-trig": {
 p0: [R`Remember the two "set squares" (triangle rulers).`, R`The $30^\circ,60^\circ,90^\circ$ triangle has sides in the ratio $1:\sqrt3:2$. For $45^\circ$ it is $1:1:\sqrt2$.`, R`$\sin30^\circ=\dfrac{\text{opposite}}{\text{hypotenuse}}=\dfrac12$. Do the others the same way.`],
 p1: [R`Use $\cos(180^\circ-\theta)=-\cos\theta$.`, R`$150^\circ=180^\circ-30^\circ$.`, R`Put in the value of $-\cos30^\circ$.`],
 p2: [R`You have side $a$ and the opposite angle $A$, so use the law of sines.`, R`$\dfrac{a}{\sin A}=2R$.`, R`$\dfrac{6}{1/2}=2R$.`],
 p3: [R`You know all three sides, so use the law of cosines to find the angle.`, R`$\cos A=\dfrac{b^2+c^2-a^2}{2bc}$.`, R`This works out to $\cos A=\dfrac12$. Which angle gives that?`],
 p4: [R`You know two sides and the angle between them, so $S=\dfrac12bc\sin A$.`, R`$\sin45^\circ=\dfrac{\sqrt2}{2}$.`, R`$\dfrac12\cdot4\cdot6\cdot\dfrac{\sqrt2}{2}$.`],
 p5: [R`Area from three sides: first use the law of cosines to find the $\cos$ of one angle.`, R`For the angle $C$ opposite the longest side, 7: $\cos C=\dfrac{25+36-49}{60}=\dfrac15$.`, R`Find $\sin C=\sqrt{1-\cos^2C}$, then $S=\dfrac12\cdot5\cdot6\cdot\sin C$.`],
 pre: []
},
"m1-data": {
 p0: [R`The median is the middle value when you sort from smallest to largest.`, R`There are 6 values (an even number), so there are two in the middle (the 3rd and 4th).`, R`The mean of 4 and 7.`],
 p1: [R`Variance = the mean of (difference from the mean)².`, R`The mean is 5. The differences are $-4,-2,0,2,4$.`, R`Square them and add to get 40. Divide by 5, the number of values, for the variance. The standard deviation is its square root.`],
 p2: [R`Split the data into the first 4 and the last 4, and find the median of each half.`, R`First half 2,3,5,6 → the middle values are 3 and 5. Second half 8,9,11,12 → 9 and 11.`, R`$Q_1=4$, $Q_3=10$. The interquartile range is $Q_3-Q_1$.`],
 p3: [R`Make a table with the deviations of $x$ and $y$ (differences from the mean) and their products.`, R`Both means are 6. The products of the deviations (the basis of the covariance) add up to 34.`, R`$r=\dfrac{\text{sum of products}}{\sqrt{\sum(x\text{ dev.})^2}\sqrt{\sum(y\text{ dev.})^2}}=\dfrac{34}{\sqrt{40}\sqrt{34}}$ (dev. = deviation).`],
 pre: []
},
"ma-count": {
 p0: [R`P means "arrange", C means "choose".`, R`$\,{}_6\mathrm P_3=6\times5\times4$.`, R`To get $\,{}_6\mathrm C_3$, divide $\,{}_6\mathrm P_3$ by $3!$.`],
 p1: [R`You line up all four digits once each, so count the ways to arrange 4 things.`, R`There are 4 choices for the thousands place, 3 left for the hundreds place, ...`, R`$4\times3\times2\times1$.`],
 p2: [R`For a circle, fix one person in place and arrange the rest.`, R`With one person fixed, 5 people are left.`, R`Calculate $5!$.`],
 p3: [R`To arrange letters when some are the same: $\dfrac{(\text{total})!}{(\text{number of each letter})!\cdots}$.`, R`6 letters in all: 2 a's, 3 b's and 1 c.`, R`$\dfrac{6!}{2!\,3!\,1!}$.`],
 p4: [R`For "at least one", it is quicker to subtract "none" from the total.`, R`The total is 3 people from 7: $\,{}_7\mathrm C_3$.`, R`0 girls = 3 boys only: $\,{}_4\mathrm C_3$. Now subtract.`],
 p5: [R`A shortest route is a way to arrange "right" and "up".`, R`4 moves right and 3 moves up make 7 moves in all.`, R`Which of the 7 moves are "up"? $\,{}_7\mathrm C_3$.`],
 pre: []
},
"ma-prob": {
 p0: [R`Probability = (outcomes you want) ÷ (all outcomes).`, R`A die has 6 outcomes. Which are multiples of 3?`, R`There are 2: 3 and 6.`],
 p1: [R`There are 5 balls in all, and each is equally likely to come out.`, R`2 are white.`, R`$\dfrac{2}{5}$.`],
 p2: [R`Think of "at least once" as the opposite (complement) of "never".`, R`The probability of not getting a 6 in one roll is $\dfrac56$. What about 3 rolls in a row?`, R`$1-\left(\dfrac56\right)^3$.`],
 p3: [R`You take out 2 at the same time, so count with combinations, C.`, R`Total: 2 from 7, $\,{}_7\mathrm C_2$. Two reds: 2 from 4, $\,{}_4\mathrm C_2$.`, R`Simplify $\dfrac{6}{21}$.`],
 p4: [R`Split the "people who test positive" into those who have the disease and those who do not.`, R`Has the disease and tests positive: $0.02\times0.9$. Does not have it but tests positive: $0.98\times0.05$.`, R`The probability we want = (has the disease and tests positive) ÷ (all who test positive).`],
 p5: [R`Expected value = the total of (amount you get × its probability).`, R`Each number has probability $\dfrac16$.`, R`$\dfrac{100+200+\cdots+600}{6}$.`],
 pre: ["ma-count"]
},
"ma-geo": {
 p0: [R`An inscribed angle is half the central angle on the same arc.`, R`The central angle is $100^\circ$.`, R`Half of that.`],
 p1: [R`The centroid divides the median in the ratio $2:1$ (the 2 is on the vertex side).`, R`What do you get if you divide $AM=9$ in the ratio $2:1$?`, R`$9\times\dfrac23$.`],
 p2: [R`In a quadrilateral inscribed in a circle, opposite angles add up to $180^\circ$.`, R`The angle opposite $\angle A$ is $\angle C$.`, R`$180^\circ-70^\circ$.`],
 p3: [R`Three lines meet at one point, so use Ceva's theorem.`, R`$\dfrac{BP}{PC}\cdot\dfrac{CQ}{QA}\cdot\dfrac{AR}{RB}=1$. Put in the ratios you know.`, R`Since $\dfrac{CQ}{QA}=2$ and $\dfrac{AR}{RB}=2$, $\dfrac{BP}{PC}\times4=1$.`],
 pre: []
},
"ma-int": {
 p0: [R`Keep dividing by small primes (2, 3, 5, 7...) for as long as they divide exactly.`, R`$84\div2=42$, $42\div2=21$.`, R`$21=3\times7$.`],
 p1: [R`Factor both numbers into primes.`, R`$24=2^3\cdot3$, $36=2^2\cdot3^2$.`, R`For the greatest common divisor take the smaller exponents, and for the least common multiple take the larger ones.`],
 p2: [R`In binary, the digits are worth 1, 2, 4, 8, 16, starting from the right.`, R`$10110$ has a 1 in the 16, 4 and 2 places.`, R`$16+4+2$.`],
 p3: [R`Euclidean algorithm: divide the larger number by the smaller, then repeat with the remainder.`, R`$1001=455\times2+91$. Next, divide 455 by 91.`, R`When it divides exactly, the number you divided by is the answer.`],
 p4: [R`First, find one pair of integers that fits the equation.`, R`With $x=1$ and $y=-1$, $7-4=3$.`, R`Subtract this from the original equation to get $7(x-1)=-4(y+1)$. 7 and 4 are coprime, so...`],
 p5: [R`Among three consecutive integers, is there always a multiple of 2? A multiple of 3?`, R`Two consecutive numbers always include an even one. Three consecutive numbers always include a multiple of 3.`, R`2 and 3 are coprime, so the product is a multiple of $2\times3$.`],
 pre: []
},
"m2-expr": {
 p0: [R`Expand it like any other expression. At the end, use $i^2=-1$.`, R`$2\cdot1+2\cdot(-i)+3i\cdot1+3i\cdot(-i)$.`, R`$2-2i+3i-3i^2$. Put in $i^2=-1$.`],
 p1: [R`Sum and product of roots: $\alpha+\beta=-\dfrac ba$, $\alpha\beta=\dfrac ca$.`, R`$\alpha+\beta=5$, $\alpha\beta=3$.`, R`$\alpha^2+\beta^2=(\alpha+\beta)^2-2\alpha\beta$.`],
 p2: [R`Remainder theorem: the remainder on dividing by $x-2$ is $P(2)$.`, R`Just put $x=2$ into the expression.`, R`$8+8-2+3$.`],
 p3: [R`General term of the binomial theorem: $\,{}_5\mathrm C_r\,x^{5-r}2^r$.`, R`You get $x^3$ when $5-r=3$, that is, $r=2$.`, R`$\,{}_5\mathrm C_2\cdot2^2$.`],
 p4: [R`It is the sum of $x$ and $\dfrac9x$, so you can use AM-GM (arithmetic mean ≥ geometric mean).`, R`$x+\dfrac9x\ge2\sqrt{x\cdot\dfrac9x}$.`, R`The number under the root is 9. They are equal when $x=\dfrac9x$.`],
 pre: ["m1-quadeq"]
},
"m2-figure": {
 p0: [R`Distance between two points = $\sqrt{(\text{difference in }x)^2+(\text{difference in }y)^2}$.`, R`The difference in $x$ is 3, and the difference in $y$ is 4.`, R`$\sqrt{9+16}$.`],
 p1: [R`The point dividing a segment internally in the ratio $m:n$ is $\dfrac{n\times\text{start}+m\times\text{end}}{m+n}$.`, R`The ratio is $1:2$, so multiply the start point by 2 and the end point by 1.`, R`$x$: $\dfrac{2\cdot(-2)+1\cdot4}{3}$. Do the same for $y$.`],
 p2: [R`Formula for the distance from a point to a line: $\dfrac{|ax_1+by_1+c|}{\sqrt{a^2+b^2}}$.`, R`Put in $a=3$, $b=4$, $c=-1$ and the point $(1,2)$.`, R`$\dfrac{|3+8-1|}{5}$.`],
 p3: [R`A line is tangent to a circle ⇔ the distance from the center to the line = the radius.`, R`Rewrite the line as $2x-y+k=0$ and find its distance from the center $(0,0)$.`, R`$\dfrac{|k|}{\sqrt5}=\sqrt5$.`],
 p4: [R`Let the point be $P(x,y)$ and turn the condition $PA=2PB$ into an equation.`, R`Square both sides: $x^2+y^2=4\{(x-6)^2+y^2\}$.`, R`Expand and tidy up, and it becomes the equation of a circle. Complete the square.`],
 pre: ["m1-real"]
},
"m2-exp": {
 p0: [R`Rewrite 8 as a power of 2.`, R`$8=2^3$. $(2^3)^{\frac23}$.`, R`Multiply the exponents to get $2^2$.`],
 p1: [R`$\log_3 81$ asks, "How many 3s do you multiply to get 81?"`, R`$3\times3=9$, $9\times3=27$, ...`, R`$3^4=81$.`],
 p2: [R`$4^x=(2^x)^2$, so let $2^x=t$.`, R`$t^2-3t-4=0$. Remember that $t>0$.`, R`Only $t=4$ is left. $2^x=4$.`],
 p3: [R`The bases are different, so use the change of base formula to make them both 2.`, R`$\log_38=\dfrac{\log_28}{\log_23}$.`, R`When you multiply, $\log_23$ cancels and leaves $\log_28$.`],
 p4: [R`After $n$ hours there are $2^n$ bacteria. Think about $2^n\ge10^6$.`, R`Take the common logarithm of both sides: $n\log_{10}2\ge6$.`, R`$n\ge\dfrac{6}{0.3010}$. If you get a decimal, round up.`],
 pre: ["m1-real"]
},
"m2-trig": {
 p0: [R`$180^\circ=\pi$ radians.`, R`How many times $180^\circ$ is $120^\circ$?`, R`Simplify $\dfrac{120}{180}\pi$.`],
 p1: [R`Arc length $r\theta$, area $\dfrac12r^2\theta$ ($\theta$ in radians).`, R`$r=6$, $\theta=\dfrac\pi3$.`, R`Arc $6\cdot\dfrac\pi3$, area $\dfrac12\cdot36\cdot\dfrac\pi3$.`],
 p2: [R`Write $15^\circ$ as the difference of two angles you know well.`, R`$15^\circ=45^\circ-30^\circ$. Addition formula: $\cos(\alpha-\beta)=\cos\alpha\cos\beta+\sin\alpha\sin\beta$.`, R`$\dfrac{\sqrt2}{2}\cdot\dfrac{\sqrt3}{2}+\dfrac{\sqrt2}{2}\cdot\dfrac12$.`],
 p3: [R`First, turn it into $\sin\theta=\dfrac12$.`, R`On the unit circle, look for the angles where the vertical position is $\dfrac12$.`, R`There are 2 of them (in the first and second quadrants).`],
 p4: [R`Use the double angle formulas. First find $\cos\alpha$.`, R`$\cos\alpha=\sqrt{1-\sin^2\alpha}=\dfrac45$.`, R`$\sin2\alpha=2\sin\alpha\cos\alpha$, $\cos2\alpha=1-2\sin^2\alpha$.`],
 pre: ["m1-trig"]
},
"m2-calc": {
 p0: [R`Use $(x^n)'=nx^{n-1}$ on one term at a time.`, R`$2x^3\to6x^2$, $-5x^2\to-10x$, $4x\to4$, and the constant becomes 0.`, R`Put them all together.`],
 p1: [R`Slope of the tangent line = the value of the derivative at that point.`, R`Put $x=2$ into $y'=2x$ to get a slope of 4.`, R`Tidy up $y-4=4(x-2)$.`],
 p2: [R`Integrate, then take the value at the top limit − the value at the bottom limit.`, R`$3x^2\to x^3$, $2x\to x^2$.`, R`$[x^3-x^2]_1^2=(8-4)-(1-1)$.`],
 p3: [R`Differentiate, find the $x$ where $f'(x)=0$, and make a sign chart.`, R`$f'(x)=-3x^2+6x=-3x(x-2)$. $x=0,\ 2$.`, R`See how the sign changes on either side to tell a local maximum from a local minimum, then calculate $f(0)$ and $f(2)$.`],
 p4: [R`First, find where the parabola crosses the $x$-axis.`, R`From $x^2-2x=0$, $x=0,\ 2$. Between these, the graph is below the $x$-axis.`, R`The area is $-\displaystyle\int_0^2(x^2-2x)dx$ (put a minus sign in front to make it positive).`],
 pre: ["m1-quad"]
},
"mb-seq": {
 p0: [R`Geometric sequence: $a_n=ar^{n-1}$.`, R`The first term is 2 and the common ratio is $6\div2=3$.`, R`The 6th term is $2\cdot3^5$.`],
 p1: [R`$1+2+\cdots+n=\dfrac{n(n+1)}{2}$.`, R`$n=100$.`, R`$\dfrac{100\times101}{2}$.`],
 p2: [R`Sum of a geometric sequence $\dfrac{a(r^n-1)}{r-1}$.`, R`$a=1$, $r=2$, $n=10$.`, R`$2^{10}=1024$.`],
 p3: [R`Split the $\sum$ into $2\sum k$ and $\sum1$.`, R`$\sum_{k=1}^{10}k=55$, $\sum_{k=1}^{10}1=10$.`, R`$2\times55+10$.`],
 p4: [R`The ¥100,000 you put in in year 1 earns 10 years of interest, and the money you put in in year 10 earns 1 year of interest.`, R`The sum of the geometric sequence $10\times1.01+10\times1.01^2+\cdots+10\times1.01^{10}$ (in units of ¥10,000).`, R`First term $10\times1.01$, common ratio 1.01, 10 terms. Put these into the sum formula.`],
 pre: []
},
"mb-stat": {
 p0: [R`The number of times you roll a 1 follows the binomial distribution $B(n,p)$. The expected value is $np$.`, R`$n=60$, $p=\dfrac16$.`, R`$60\times\dfrac16$.`],
 p1: [R`The variance of a binomial distribution is $np(1-p)$. The standard deviation is its square root.`, R`$60\cdot\dfrac16\cdot\dfrac56=\dfrac{25}{3}$.`, R`$\sqrt{\dfrac{25}{3}}=\dfrac{5}{\sqrt3}$.`],
 p2: [R`95% confidence interval: $\bar X\pm1.96\dfrac{\sigma}{\sqrt n}$.`, R`$\bar X=50.4$, $\sigma=2.0$, $n=100$.`, R`$1.96\times\dfrac{2.0}{10}=0.392$.`],
 pre: ["ma-prob", "m1-data"]
},
"m3-limit": {
 p0: [R`Sum of an infinite geometric series $\dfrac{a}{1-r}$ ($|r|<1$).`, R`First term $\dfrac12$, common ratio $\dfrac12$.`, R`$\dfrac{1/2}{1-1/2}$.`],
 p1: [R`For a fraction with $n\to\infty$, divide top and bottom by the largest term in the denominator ($n^2$).`, R`$\dfrac{3+\frac1n}{1-\frac2{n^2}}$.`, R`$\dfrac1n\to0$.`],
 p2: [R`Add up the repeating part as an infinite geometric series.`, R`$0.36+0.0036+0.000036+\cdots$. First term 0.36, common ratio 0.01.`, R`Simplify $\dfrac{0.36}{0.99}=\dfrac{36}{99}$.`],
 pre: ["mb-seq"]
},
"m3-diff": {
 p0: [R`Product rule $(fg)'=f'g+fg'$.`, R`$f=x^2$, $g=\sin x$.`, R`$2x\cdot\sin x+x^2\cdot\cos x$.`],
 p1: [R`Chain rule: derivative of the outside × derivative of the inside.`, R`Outside $u^5\to5u^4$, inside $2x+1\to2$.`, R`$5(2x+1)^4\times2$.`],
 p2: [R`$(e^u)'=e^u\cdot u'$.`, R`$u=3x$, so $u'=3$.`, R`$e^{3x}\cdot3$.`],
 p3: [R`$(\log u)'=\dfrac{u'}{u}$.`, R`$u=x^2+1$, $u'=2x$.`, R`$\dfrac{2x}{x^2+1}$.`],
 pre: ["m2-calc"]
},
"m3-int": {
 p0: [R`Integrating $\sin x$ gives $-\cos x$.`, R`$[-\cos x]_0^\pi$.`, R`$-\cos\pi-(-\cos0)=1+1$.`],
 p1: [R`For the product $x\times e^x$, use integration by parts.`, R`Differentiate the $x$ and integrate the $e^x$.`, R`$[xe^x]_0^1-\displaystyle\int_0^1e^x\,dx$.`],
 p2: [R`Volume of a solid of revolution $V=\pi\displaystyle\int_a^b y^2\,dx$.`, R`$y=\sqrt x$, so $y^2=x$.`, R`$\pi\displaystyle\int_0^4x\,dx=\pi\left[\dfrac{x^2}{2}\right]_0^4$.`],
 pre: ["m3-diff", "m2-calc"]
},
"mc-vec": {
 p0: [R`Magnitude of a vector $|\vec a|=\sqrt{a_1^2+a_2^2}$.`, R`$\sqrt{3^2+4^2}$.`, R`$\sqrt{25}$.`],
 p1: [R`Use the two formulas for the dot product, $|\vec a||\vec b|\cos\theta=a_1b_1+a_2b_2$.`, R`From the components, the dot product is 5, and the magnitudes are $\sqrt5$ and $\sqrt{10}$.`, R`$\cos\theta=\dfrac{5}{\sqrt5\sqrt{10}}=\dfrac1{\sqrt2}$.`],
 p2: [R`Perpendicular ⇔ the dot product is 0.`, R`$2\cdot x+(-1)\cdot4=0$.`, R`$2x-4=0$.`],
 pre: ["m1-trig"]
},
"mc-complex": {
 p0: [R`Multiplying by $i$ turns the point $90^\circ$ around the origin.`, R`Check it by calculation too: $i(1+i)=i+i^2$.`, R`$i^2=-1$, so you get $-1+i$.`],
 p1: [R`Write $1+i$ in polar form and use De Moivre's theorem.`, R`$1+i=\sqrt2\left(\cos\dfrac\pi4+i\sin\dfrac\pi4\right)$.`, R`Raise it to the 8th power: the size is $(\sqrt2)^8$ and the angle is $8\times\dfrac\pi4=2\pi$.`],
 pre: ["m2-expr", "m2-trig"]
}
});
})();
