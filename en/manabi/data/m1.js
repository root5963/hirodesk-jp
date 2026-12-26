/* 数学I（高1）。学習指導要領の項目：数と式／集合と命題／2次関数／図形と計量／データの分析。例題・問題はすべてこのサイトで作ったもの */
(function () {
var R = String.raw;
STUDY_DATA("m1", [
{
 id: "m1-expand", no: "Numbers & Expressions 1", title: "Expanding and factoring", tags: ["number"], keys: "expanding factoring product formulas cross method",
 kids: "Removing the brackets is \"expanding\". Gathering things back into brackets is \"factoring\". It is a bit like running the times tables backwards.",
 kidsLong: R`Let's think about the area of a rectangle. A rectangle with height $(a+b)$ and width $(c+d)$ can be split into 4 smaller rectangles.<br>So $(a+b)(c+d)=ac+ad+bc+bd$. This is "expanding".<br>Going the other way, looking at $ac+ad+bc+bd$ and spotting "this used to be $(a+b)(c+d)$" is "factoring". It feels like putting a jigsaw puzzle back together.`,
 points: [
  R`Product formulas: $(a+b)^2=a^2+2ab+b^2$, $(a-b)^2=a^2-2ab+b^2$, $(a+b)(a-b)=a^2-b^2$`,
  R`$(x+a)(x+b)=x^2+(a+b)x+ab$ / $(ax+b)(cx+d)=acx^2+(ad+bc)x+bd$`,
  R`Cube formulas: $(a+b)^3=a^3+3a^2b+3ab^2+b^3$, $a^3+b^3=(a+b)(a^2-ab+b^2)$`,
  "To factor, think in this order: take out the common factor → look for a formula → try the cross method"
 ],
 steps: [
  "First, check whether all the terms share a common letter or number (a common factor). If they do, take it out",
  R`With 2 terms, think of $a^2-b^2$. With 3 terms, think of the form $(x+a)(x+b)$ or the cross method`,
  "When there are many letters, arrange the expression by the letter with the lowest degree (treat it as a linear expression in that letter)",
  "If the same chunk appears more than once, replace it with a single letter (substitution)",
  "Finally, check whether anything inside the brackets can still be factored"
 ],
 examples: [
  { q: R`Expand $(2x-3)(x+4)$.`, a: R`Multiply each pair of terms and add them up.<br>$2x\cdot x+2x\cdot 4-3\cdot x-3\cdot 4=2x^2+8x-3x-12$`, ans: R`$2x^2+5x-12$` },
  { q: R`Factor $6x^2+x-2$.`, a: R`Cross method: try splits such as $6=2\times3$ and $-2=(-1)\times2$.<br>You will find a combination that gives $2\times2+3\times(-1)=1$, so the answer is $(2x-1)(3x+2)$.<br>Check: $(2x-1)(3x+2)=6x^2+4x-3x-2=6x^2+x-2$ ✓`, ans: R`$(2x-1)(3x+2)$` },
  { q: R`Factor $(x^2+x)^2-8(x^2+x)+12$.`, a: R`Let $x^2+x=A$. Then $A^2-8A+12=(A-2)(A-6)$.<br>Putting it back gives $(x^2+x-2)(x^2+x-6)$. Factor each one further to get $(x+2)(x-1)(x+3)(x-2)$.`, ans: R`$(x-1)(x+2)(x-2)(x+3)$` }
 ],
 practice: [
  { lv: 1, q: R`Expand $(x+5)(x-3)$.`, a: R`$x^2-3x+5x-15$`, ans: R`$x^2+2x-15$` },
  { lv: 1, q: R`Expand $(3a-2b)^2$.`, a: R`$(3a)^2-2\cdot3a\cdot2b+(2b)^2$`, ans: R`$9a^2-12ab+4b^2$` },
  { lv: 1, q: R`Factor $x^2-7x+12$.`, a: R`The two numbers that multiply to 12 and add to $-7$ are $-3$ and $-4$.`, ans: R`$(x-3)(x-4)$` },
  { lv: 2, q: R`Factor $3x^2-10x+8$.`, a: R`Cross method: split them as $3=3\times1$ and $8=(-4)\times(-2)$. Then $3\times(-2)+1\times(-4)=-10$ ✓<br>Check: $(3x-4)(x-2)=3x^2-6x-4x+8$`, ans: R`$(x-2)(3x-4)$` },
  { lv: 2, q: R`Factor $4x^2-25y^2$.`, a: R`This is $(2x)^2-(5y)^2$, so use $a^2-b^2=(a+b)(a-b)$.`, ans: R`$(2x+5y)(2x-5y)$` },
  { lv: 3, q: R`Factor $x^2+xy-2y^2+2x+7y-3$.`, a: R`Arrange by $x$: $x^2+(y+2)x-(2y^2-7y+3)$.<br>Since $2y^2-7y+3=(2y-1)(y-3)$, the constant term is $-(2y-1)(y-3)$.<br>The pair that adds to $y+2$ is $(2y-1)$ and $-(y-3)$: $(2y-1)-(y-3)=y+2$ ✓<br>So the answer is $\{x+(2y-1)\}\{x-(y-3)\}$.`, ans: R`$(x+2y-1)(x-y+3)$` },
  { lv: 3, q: R`Factor $a^3-8b^3$.`, a: R`Put $b\to2b$ into $a^3-b^3=(a-b)(a^2+ab+b^2)$.`, ans: R`$(a-2b)(a^2+2ab+4b^2)$` }
 ],
 mistakes: [
  R`Writing $(a+b)^2=a^2+b^2$ (forgetting the $2ab$)`,
  R`Forgetting to change the sign of the last term when removing the brackets in $-(x-3)$ (the correct result is $-x+3$)`,
  R`Stopping partway through factoring ($(x^2-4)(x+1)$ can still become $(x+2)(x-2)(x+1)$)`
 ],
 more: R`You will use factoring in almost every unit from here on: solving quadratic equations, finding where a graph meets the $x$-axis, simplifying algebraic fractions and more. Get into the habit of expanding to check, and you will make fewer mistakes.`
},
{
 id: "m1-real", no: "Numbers & Expressions 2", title: "Real numbers, square roots, linear inequalities", tags: ["number"], keys: "square root rationalizing absolute value inequality real number rational number irrational number",
 kids: "√ (root) means \"the number that gives this number when multiplied by itself\". An inequality is a statement that shows which way a balance scale tips.",
 kidsLong: R`$\sqrt{9}=3$ because "3 times 3 is 9". $\sqrt{2}$ is $1.41421356\cdots$, a decimal that goes on forever. Numbers like this are called <b>irrational numbers</b>.<br>The inequality $x+3>5$ says "add 3 to $x$ and you get more than 5". Take the same 3 off both sides of the scale and it still tips the same way, so $x>2$. But be careful: <b>multiplying by a negative number makes the scale tip the other way</b> (multiply by $-1$ and larger and smaller swap places).`,
 points: [
  R`Rational numbers = numbers that can be written as fractions. Irrational numbers = numbers that cannot ($\sqrt2$, $\pi$ and so on). Together they make the real numbers`,
  R`$\sqrt{a}\sqrt{b}=\sqrt{ab}$ ($a,b\ge0$), $\sqrt{a^2}=|a|$`,
  R`Rationalizing the denominator: $\dfrac{1}{\sqrt a+\sqrt b}=\dfrac{\sqrt a-\sqrt b}{a-b}$ (multiply top and bottom by $\sqrt a-\sqrt b$)`,
  R`When you multiply or divide both sides of an inequality by a negative number, the inequality sign flips`,
  R`Absolute value: $|x|<a \iff -a<x<a$, $|x|>a \iff x<-a$ or $x>a$ ($a>0$)`
 ],
 steps: [
  R`Make the number under the root as small a whole number as possible ($\sqrt{12}=2\sqrt3$)`,
  "If there is a root in the denominator, rationalize it",
  "Solve a linear inequality by moving terms across, just like a linear equation. Only flip the sign when you divide by a negative number",
  "For absolute values, either split into cases (is the inside 0 or more, or less than 0?) or think of a distance on the number line"
 ],
 examples: [
  { q: R`Rationalize the denominator of $\dfrac{2}{\sqrt5-\sqrt3}$.`, a: R`Multiply top and bottom by $\sqrt5+\sqrt3$.<br>$\dfrac{2(\sqrt5+\sqrt3)}{(\sqrt5)^2-(\sqrt3)^2}=\dfrac{2(\sqrt5+\sqrt3)}{2}$`, ans: R`$\sqrt5+\sqrt3$` },
  { q: R`Solve the inequality $3-2x\ge 7$.`, a: R`$-2x\ge4$. Dividing both sides by $-2$ flips the sign, so $x\le-2$.`, ans: R`$x\le-2$` },
  { q: R`Solve $|x-3|<2$.`, a: R`From $-2<x-3<2$, we get $1<x<5$. On the number line, this is the range where "the distance from 3 is less than 2".`, ans: R`$1<x<5$` }
 ],
 practice: [
  { lv: 1, q: R`Calculate $\sqrt{18}+\sqrt{8}$.`, a: R`$3\sqrt2+2\sqrt2$`, ans: R`$5\sqrt2$` },
  { lv: 1, q: R`Rationalize the denominator of $\dfrac{6}{\sqrt3}$.`, a: R`$\dfrac{6\sqrt3}{3}$`, ans: R`$2\sqrt3$` },
  { lv: 1, q: R`Solve $5x-4<2x+8$.`, a: R`$3x<12$`, ans: R`$x<4$` },
  { lv: 2, q: R`Calculate $(\sqrt3+\sqrt2)^2$.`, a: R`$3+2\sqrt6+2$`, ans: R`$5+2\sqrt6$` },
  { lv: 2, q: R`Solve the system of inequalities $\begin{cases}2x+1>5\\ 3x-2\le10\end{cases}$.`, a: R`The first gives $x>2$ and the second gives $x\le4$. Take the part they share.`, ans: R`$2<x\le4$` },
  { lv: 2, q: R`Solve $|2x+1|\ge5$.`, a: R`$2x+1\le-5$ or $2x+1\ge5$.`, ans: R`$x\le-3$ or $x\ge2$` },
  { lv: 3, q: R`When $x=\dfrac{1}{\sqrt3-\sqrt2}$, find the values of $x+\dfrac1x$ and $x^2+\dfrac{1}{x^2}$.`, a: R`Since $x=\sqrt3+\sqrt2$ and $\dfrac1x=\sqrt3-\sqrt2$, we get $x+\dfrac1x=2\sqrt3$.<br>$x^2+\dfrac1{x^2}=\left(x+\dfrac1x\right)^2-2=12-2$`, ans: R`$x+\frac1x=2\sqrt3$, $x^2+\frac1{x^2}=10$` }
 ],
 mistakes: [
  R`Writing $\sqrt{a}+\sqrt{b}=\sqrt{a+b}$ ($\sqrt9+\sqrt{16}=7$, but $\sqrt{25}=5$)`,
  R`Writing $\sqrt{a^2}=a$ (when $a<0$ it is $-a$; the correct form is $|a|$)`,
  "Dividing by a negative number but forgetting to flip the inequality sign"
 ]
},
{
 id: "m1-set", no: "Sets & Logic", title: "Sets and propositions (if ..., then ...)", tags: ["lang", "number"], keys: "set complement De Morgan necessary condition sufficient condition contrapositive proof by contradiction",
 kids: "Sorting things into groups gives you \"sets\". Deciding whether \"if A, then B\" is right is the study of \"propositions\". It is a subject about using words very, very precisely.",
 kidsLong: R`"If it is a dog, it is an animal" is true. But "if it is an animal, it is a dog" is not (there are cats too).<br>To show that something is not true, one <b>counterexample</b> (one case that does not fit) is enough. For "if it is an animal, it is a dog", a cat is a counterexample.<br>And when "if it is a dog, it is an animal" is true, "if it is not an animal, it is not a dog" is always true too. This is called the <b>contrapositive</b>.`,
 points: [
  R`Intersection $A\cap B$ (in both), union $A\cup B$ (in at least one), complement $\overline{A}$ (not in it)`,
  R`De Morgan's laws: $\overline{A\cup B}=\overline{A}\cap\overline{B}$, $\overline{A\cap B}=\overline{A}\cup\overline{B}$`,
  R`When $p\Rightarrow q$ is true, $p$ is a <b>sufficient condition</b> for $q$, and $q$ is a <b>necessary condition</b> for $p$`,
  R`A proposition and its contrapositive ($\overline{q}\Rightarrow\overline{p}$) are always both true or both false. The converse and the inverse do not always match`,
  "Proof by contradiction: deny the conclusion, reach a contradiction, and so show that the conclusion is right"
 ],
 steps: [
  "Draw sets as a Venn diagram or on a number line",
  R`For necessary and sufficient, check whether both "$p\Rightarrow q$" and "$q\Rightarrow p$" are true. If one is false, give one counterexample`,
  "When a proposition is hard to prove directly, prove its contrapositive",
  R`To prove that something is "not" so (for example, that $\sqrt2$ is irrational), think of proof by contradiction`
 ],
 examples: [
  { q: R`Let $x$ be a real number. What kind of condition is "$x^2=4$" for "$x=2$"?`, a: R`$x=2\Rightarrow x^2=4$ is true.<br>$x^2=4\Rightarrow x=2$ is false (counterexample: $x=-2$).<br>So "$x^2=4$" is a necessary condition for "$x=2$", but not a sufficient one.`, ans: "Necessary but not sufficient" },
  { q: R`For an integer $n$, prove that "if $n^2$ is even, then $n$ is even".`, a: R`Prove the contrapositive, "if $n$ is odd, then $n^2$ is odd".<br>Let $n=2k+1$ ($k$ is an integer). Then $n^2=4k^2+4k+1=2(2k^2+2k)+1$, which is odd.<br>The contrapositive is true, so the original proposition is true too.`, ans: "Proved by showing the contrapositive" }
 ],
 practice: [
  { lv: 1, q: R`Let the universal set be $U=\{1,2,\dots,10\}$, with $A=\{2,4,6,8,10\}$ and $B=\{3,6,9\}$. Find $A\cap B$ and $A\cup B$.`, a: R`Only 6 is in both. List everything that is in at least one of them.`, ans: R`$A\cap B=\{6\}$, $A\cup B=\{2,3,4,6,8,9,10\}$` },
  { lv: 1, q: R`Is the proposition "if $x>3$, then $x>1$" true or false?`, a: R`Any number greater than 3 is also greater than 1.`, ans: "True" },
  { lv: 2, q: R`For real numbers $x,y$, what kind of condition is "$xy=0$" for "$x=0$"?`, a: R`$x=0\Rightarrow xy=0$ is true. $xy=0\Rightarrow x=0$ is false (counterexample: $x=1,y=0$).`, ans: "Necessary but not sufficient" },
  { lv: 2, q: R`Write the converse, inverse and contrapositive of the proposition "if $x=1$, then $x^2=1$", and say whether each is true or false.`, a: R`Converse: $x^2=1\Rightarrow x=1$ (false, counterexample $x=-1$)<br>Inverse: $x\ne1\Rightarrow x^2\ne1$ (false, counterexample $x=-1$)<br>Contrapositive: $x^2\ne1\Rightarrow x\ne1$ (true, because the original proposition is true)`, ans: "Converse: false, inverse: false, contrapositive: true" },
  { lv: 3, q: R`Using the fact that $\sqrt2$ is irrational, show by contradiction that $1+\sqrt2$ is irrational.`, a: R`Suppose $1+\sqrt2$ is a rational number $r$. Then $\sqrt2=r-1$. A rational number minus 1 is still rational, so $\sqrt2$ would be rational, which is a contradiction. So $1+\sqrt2$ is irrational.`, ans: "It leads to a contradiction, so it is irrational" }
 ],
 mistakes: [
  "Mixing up \"necessary\" and \"sufficient\" (the arrow goes sufficient ⇒ necessary: \"from the sufficient side to the necessary side\")",
  "Writing \"false\" without giving a counterexample",
  "Assuming that the converse is true (only the contrapositive is sure to match the original proposition)"
 ]
},
{
 id: "m1-quad", no: "Quadratics 1", title: "Graphs of quadratic functions, maximum and minimum", tags: ["number"], toy: "parabola", keys: "parabola vertex completing the square maximum minimum axis",
 kids: "A quadratic function is a formula for the path of a thrown ball (a parabola). You can find its highest or lowest point by calculation.",
 kidsLong: R`Throw a ball and it goes up, stops at the top, and comes down. This shape is called a <b>parabola</b>.<br>Write the formula as $y=a(x-p)^2+q$ and you can see at once where the top (the <b>vertex</b>) is: $(p,\ q)$. Move the sliders below and check it for yourself.`,
 points: [
  R`The graph of $y=a(x-p)^2+q$ is a parabola with vertex $(p,\,q)$ and axis $x=p$. It opens upward if $a>0$ and downward if $a<0$`,
  R`Completing the square: $y=ax^2+bx+c=a\left(x+\dfrac{b}{2a}\right)^2-\dfrac{b^2-4ac}{4a}$`,
  R`Translation: moving $y=f(x)$ by $p$ in the $x$ direction and $q$ in the $y$ direction gives $y-q=f(x-p)$`,
  "With a limited range, the maximum and minimum depend on whether the axis is inside or outside the range. Drawing the graph is the surest way"
 ],
 steps: [
  "Complete the square to find the vertex and axis",
  "Sketch the graph (a rough shape is fine) and mark the range of $x$",
  "If the axis is inside the range, the vertex is a candidate for the maximum (or minimum). Compare the values at both ends of the range too",
  "If the range contains a letter (such as $0\\le x\\le a$), split into cases by where it sits relative to the axis"
 ],
 examples: [
  { q: R`Find the vertex and axis of $y=2x^2-8x+5$.`, a: R`$y=2(x^2-4x)+5=2\{(x-2)^2-4\}+5=2(x-2)^2-3$`, ans: R`Vertex $(2,\,-3)$, axis $x=2$` },
  { q: R`Find the maximum and minimum values of $y=x^2-4x+1$ ($0\le x\le5$).`, a: R`$y=(x-2)^2-3$. The axis $x=2$ is inside the range, so the minimum is $-3$ at $x=2$.<br>The end farther from the axis gives the maximum: $1$ at $x=0$ and $6$ at $x=5$, so the maximum is $6$ at $x=5$.`, ans: R`Maximum $6$ ($x=5$), minimum $-3$ ($x=2$)` },
  { q: R`Let $a>0$. Find the minimum value of $y=x^2-2x$ ($0\le x\le a$).`, a: R`$y=(x-1)^2-1$, axis $x=1$.<br>・When $0<a<1$: the axis is to the right of the range. Within the range, the right end is lowest, so the minimum is $a^2-2a$ at $x=a$.<br>・When $a\ge1$: the axis is inside the range, so the minimum is $-1$ at $x=1$.`, ans: R`$a^2-2a$ when $0<a<1$, and $-1$ when $a\ge1$` }
 ],
 practice: [
  { lv: 1, q: R`Find the vertex of $y=x^2+6x+4$.`, a: R`$y=(x+3)^2-9+4=(x+3)^2-5$`, ans: R`$(-3,\,-5)$` },
  { lv: 1, q: R`Find the maximum value of $y=-x^2+4x$.`, a: R`$y=-(x-2)^2+4$. It opens downward, so the maximum is at the vertex.`, ans: R`$4$ (at $x=2$)` },
  { lv: 2, q: R`The graph of $y=x^2$ is translated by $3$ in the $x$ direction and $-2$ in the $y$ direction. Find the equation of the new graph.`, a: R`$y-(-2)=(x-3)^2$`, ans: R`$y=(x-3)^2-2$ ($=x^2-6x+7$)` },
  { lv: 2, q: R`Find the maximum and minimum values of $y=-2x^2+8x-3$ ($-1\le x\le3$).`, a: R`$y=-2(x-2)^2+5$. The axis $x=2$ is inside the range, so the maximum is $5$.<br>At $x=-1$, far from the axis, $y=-2-8-3=-13$. At $x=3$, $y=-18+24-3=3$.`, ans: R`Maximum $5$ ($x=2$), minimum $-13$ ($x=-1$)` },
  { lv: 2, q: R`Find the equation of the parabola with vertex $(1,\,3)$ that passes through the point $(3,\,11)$.`, a: R`Put $(3,11)$ into $y=a(x-1)^2+3$: $11=4a+3$, so $a=2$.`, ans: R`$y=2(x-1)^2+3$` },
  { lv: 3, q: R`A rectangle has a perimeter of $20\,\mathrm{cm}$. Find its maximum area.`, a: R`Let the height be $x$. Then the width is $10-x$ ($0<x<10$).<br>The area is $S=x(10-x)=-(x-5)^2+25$. It is largest when $x=5$ (a square).`, ans: R`$25\,\mathrm{cm}^2$ (a square with sides of $5\,\mathrm{cm}$)` }
 ],
 mistakes: [
  R`When completing the square, forgetting to multiply by the number outside the brackets (with $2(x-2)^2$, the number you subtract is doubled too)`,
  "For a maximum or minimum on a limited range, giving only the vertex and forgetting to compare both ends",
  R`Thinking that $y=(x-3)^2$ means "3 to the left" ($x-3$ means 3 to the right)`
 ]
},
{
 id: "m1-quadeq", no: "Quadratics 2", title: "Quadratic equations and inequalities", tags: ["number"], keys: "quadratic formula discriminant quadratic inequality common points",
 kids: "A quadratic equation finds where a parabola crosses a horizontal line (the x-axis). One number, called the discriminant, tells you how many times they meet.",
 kidsLong: R`A parabola may cross the $x$-axis twice, touch it just once, or never meet it at all.<br>The tool that tells you how many times, without drawing the graph, is the <b>discriminant</b> $D=b^2-4ac$. If $D$ is positive, 2 times. If it is 0, once. If it is negative, 0 times.`,
 points: [
  R`Quadratic formula: the solutions of $ax^2+bx+c=0$ are $x=\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}$`,
  R`Discriminant $D=b^2-4ac$: $D>0$ two different real solutions, $D=0$ one repeated solution, $D<0$ no real solutions`,
  R`$D$ also tells you how many points the graph of $y=ax^2+bx+c$ shares with the $x$-axis`,
  R`When $a>0$ and $\alpha<\beta$: $(x-\alpha)(x-\beta)>0 \iff x<\alpha,\ \beta<x$ / $(x-\alpha)(x-\beta)<0 \iff \alpha<x<\beta$`
 ],
 steps: [
  "First see whether you can factor it. If not, use the quadratic formula",
  "For a quadratic inequality, first solve \"= 0\", draw the graph (opening upward), and read whether it is above or below the $x$-axis",
  R`If the coefficient of $x^2$ is negative, multiply both sides by $-1$ to make it positive first (and flip the inequality sign)`,
  "For \"true for all $x$\", use the fact that the graph does not meet the $x$-axis, that is, $D<0$"
 ],
 examples: [
  { q: R`Solve $2x^2-3x-1=0$.`, a: R`By the quadratic formula, $x=\dfrac{3\pm\sqrt{9+8}}{4}$`, ans: R`$x=\dfrac{3\pm\sqrt{17}}{4}$` },
  { q: R`Solve $x^2-x-6<0$.`, a: R`$(x-3)(x+2)<0$. The graph opens upward, so it is below the $x$-axis between the two solutions.`, ans: R`$-2<x<3$` },
  { q: R`Find the values of the constant $m$ for which the quadratic equation $x^2+2mx+m+6=0$ has a repeated solution.`, a: R`$D/4=m^2-(m+6)=m^2-m-6=(m-3)(m+2)=0$`, ans: R`$m=3,\ -2$` }
 ],
 practice: [
  { lv: 1, q: R`Solve $x^2-5x+6=0$.`, a: R`$(x-2)(x-3)=0$`, ans: R`$x=2,\ 3$` },
  { lv: 1, q: R`Solve $x^2+4x+1=0$.`, a: R`$x=\dfrac{-4\pm\sqrt{16-4}}{2}=\dfrac{-4\pm2\sqrt3}{2}$`, ans: R`$x=-2\pm\sqrt3$` },
  { lv: 2, q: R`Solve $x^2-2x-8\ge0$.`, a: R`$(x-4)(x+2)\ge0$. Outside the two solutions.`, ans: R`$x\le-2,\ 4\le x$` },
  { lv: 2, q: R`Solve $-x^2+3x+4>0$.`, a: R`Multiply by $-1$: $x^2-3x-4<0$, so $(x-4)(x+1)<0$.`, ans: R`$-1<x<4$` },
  { lv: 2, q: R`Find the range of $k$ for which the graph of $y=x^2-4x+k$ crosses the $x$-axis at two different points.`, a: R`$D/4=4-k>0$`, ans: R`$k<4$` },
  { lv: 3, q: R`Find the range of $a$ for which $x^2+ax+a+3>0$ holds for all real numbers $x$.`, a: R`The graph opens upward, so it just needs to share no points with the $x$-axis. $D=a^2-4(a+3)=a^2-4a-12=(a-6)(a+2)<0$.`, ans: R`$-2<a<6$` },
  { lv: 3, q: R`Solve $x^2+1<0$.`, a: R`$x^2+1$ is always $1$ or more, so it can never be less than 0.`, ans: "No solution" }
 ],
 mistakes: [
  R`Using $2$ as the denominator in the quadratic formula (it should be $2a$)`,
  "Mixing up \"inside\" and \"outside\" in the answer to an inequality (drawing the graph prevents this)",
  R`Deciding "between" or "outside" while the coefficient of $x^2$ is still negative`
 ]
},
{
 id: "m1-trig", no: "Trigonometry", title: "Trig ratios, law of sines, law of cosines", tags: ["number", "space"], toy: "unitcircle", keys: "sin cos tan trigonometric ratios law of sines law of cosines area",
 kids: "Sin, cos and tan are tools that link the angles of a triangle to the lengths of its sides. They let you work out the height of a tree or the distance to a mountain without climbing anything.",
 kidsLong: R`Stand $10\,\mathrm m$ from a tree. If you look up at the top at an angle of $45^\circ$, the tree is about $10\,\mathrm m$ tall (plus the height of your eyes).<br>Know the angle and you know the length. That is the power of <b>trigonometric ratios</b>, and people long ago used them for making maps and sailing the seas. Try changing the angle in the circle below.`,
 points: [
  R`In a right triangle, $\sin\theta=\dfrac{\text{opposite}}{\text{hypotenuse}}$, $\cos\theta=\dfrac{\text{adjacent}}{\text{hypotenuse}}$, $\tan\theta=\dfrac{\text{opposite}}{\text{adjacent}}$`,
  R`$\sin^2\theta+\cos^2\theta=1$, $\tan\theta=\dfrac{\sin\theta}{\cos\theta}$, $1+\tan^2\theta=\dfrac{1}{\cos^2\theta}$`,
  R`$\sin(180^\circ-\theta)=\sin\theta$, $\cos(180^\circ-\theta)=-\cos\theta$`,
  R`Law of sines: $\dfrac{a}{\sin A}=\dfrac{b}{\sin B}=\dfrac{c}{\sin C}=2R$ ($R$ is the radius of the circumscribed circle)`,
  R`Law of cosines: $a^2=b^2+c^2-2bc\cos A$ / Area $S=\dfrac12bc\sin A$`
 ],
 steps: [
  "First draw a picture and mark the sides and angles you know",
  "If you have a pair \"one side and the angle opposite it\", use the law of sines",
  "If you have \"two sides and the angle between them\" or \"three sides\", use the law of cosines",
  "Find the area from \"two sides and the angle between them\". If you only have three sides, first find an angle with the law of cosines"
 ],
 examples: [
  { q: R`When $\sin\theta=\dfrac35$ ($0^\circ<\theta<90^\circ$), find $\cos\theta$ and $\tan\theta$.`, a: R`$\cos^2\theta=1-\dfrac{9}{25}=\dfrac{16}{25}$. The angle is acute, so $\cos\theta=\dfrac45$. $\tan\theta=\dfrac{3/5}{4/5}=\dfrac34$.`, ans: R`$\cos\theta=\dfrac45$, $\tan\theta=\dfrac34$` },
  { q: R`In $\triangle ABC$, $b=5$, $c=3$ and $A=120^\circ$. Find $a$ and the area $S$.`, a: R`$a^2=25+9-2\cdot5\cdot3\cos120^\circ=34+15=49$, so $a=7$.<br>$S=\dfrac12\cdot5\cdot3\sin120^\circ=\dfrac{15}{2}\cdot\dfrac{\sqrt3}{2}$`, ans: R`$a=7$, $S=\dfrac{15\sqrt3}{4}$` }
 ],
 practice: [
  { lv: 1, q: R`Give the values of $\sin30^\circ$, $\cos60^\circ$ and $\tan45^\circ$.`, a: R`Remember two triangles: half of an equilateral triangle with sides of 2 ($1:2:\sqrt3$), and the right isosceles triangle ($1:1:\sqrt2$).`, ans: R`$\frac12$, $\frac12$, $1$` },
  { lv: 1, q: R`Find the value of $\cos150^\circ$.`, a: R`$\cos(180^\circ-30^\circ)=-\cos30^\circ$`, ans: R`$-\dfrac{\sqrt3}{2}$` },
  { lv: 2, q: R`In $\triangle ABC$, $a=6$ and $A=30^\circ$. Find the radius $R$ of the circumscribed circle.`, a: R`From $\dfrac{6}{\sin30^\circ}=2R$, we get $12=2R$.`, ans: R`$R=6$` },
  { lv: 2, q: R`In $\triangle ABC$, $a=7$, $b=5$ and $c=8$. Find $A$.`, a: R`$\cos A=\dfrac{b^2+c^2-a^2}{2bc}=\dfrac{25+64-49}{80}=\dfrac12$`, ans: R`$A=60^\circ$` },
  { lv: 2, q: R`In $\triangle ABC$, $b=4$, $c=6$ and $A=45^\circ$. Find the area.`, a: R`$S=\dfrac12\cdot4\cdot6\cdot\dfrac{\sqrt2}{2}$`, ans: R`$6\sqrt2$` },
  { lv: 3, q: R`Find the area of a triangle with sides $5,\ 6,\ 7$.`, a: R`Let $C$ be the angle opposite the side of length 7. Then $\cos C=\dfrac{25+36-49}{60}=\dfrac15$ and $\sin C=\sqrt{1-\frac1{25}}=\dfrac{2\sqrt6}{5}$.<br>$S=\dfrac12\cdot5\cdot6\cdot\dfrac{2\sqrt6}{5}$`, ans: R`$6\sqrt6$` }
 ],
 mistakes: [
  R`Making $\cos\theta$ positive when the angle is obtuse (greater than $90^\circ$)`,
  R`Forgetting the "$-$" in $-2bc\cos A$ in the law of cosines`,
  "In the law of sines, pairing a side with an angle that is not opposite it"
 ],
 more: R`In Math II, trigonometric ratios grow into "trigonometric functions", a tool for describing things in science such as waves, sound and alternating current (→ "Waves" in Physics).`
},
{
 id: "m1-data", no: "Data Analysis", title: "Data analysis (mean, variance, correlation)", tags: ["number", "money"], keys: "mean median quartile box plot variance standard deviation correlation coefficient",
 kids: "Ways to sum up lots of numbers in just one or two. You can put a number on the average test score, on how \"spread out\" the scores are, and on how strongly two things are related.",
 kidsLong: R`Two classes may both average 60 points on a test, but a class where "everyone got about 60" is very different from a class "split between 0 and 100".<br>The <b>variance</b> and the <b>standard deviation</b> put a number on this "spread".`,
 points: [
  R`Mean $\bar x=\dfrac{x_1+\cdots+x_n}{n}$, median = the middle value when sorted from smallest, mode = the most common value`,
  "Quartiles ($Q_1,Q_2,Q_3$) and box plots. Interquartile range $=Q_3-Q_1$",
  R`Variance $s^2=\dfrac1n\sum(x_i-\bar x)^2=\overline{x^2}-(\bar x)^2$, standard deviation $s=\sqrt{s^2}$`,
  R`Covariance $s_{xy}=\dfrac1n\sum(x_i-\bar x)(y_i-\bar y)$, correlation coefficient $r=\dfrac{s_{xy}}{s_xs_y}$ ($-1\le r\le1$)`,
  "Even if two things are correlated, one does not necessarily cause the other (causation)"
 ],
 steps: [
  "Sort the data from smallest to largest (for the median and quartiles)",
  "Find the mean, then make a table of the difference between each value and the mean (the deviation)",
  "The mean of the squared deviations is the variance. Its square root is the standard deviation",
  "The correlation coefficient is easier to work out if your table has columns for the deviation of $x$, the deviation of $y$, and their product"
 ],
 examples: [
  { q: R`Find the mean, median and variance of the data $3,\ 5,\ 6,\ 8,\ 8$.`, a: R`Mean $\bar x=\dfrac{30}{5}=6$. The median is the 3rd value, $6$.<br>Deviations $-3,-1,0,2,2$, squares $9,1,0,4,4$, total $18$. Variance $=\dfrac{18}{5}$.`, ans: R`Mean $6$, median $6$, variance $3.6$` }
 ],
 practice: [
  { lv: 1, q: R`Find the median of the data $2,\ 4,\ 4,\ 7,\ 9,\ 10$.`, a: R`There are 6 values, so take the mean of the 3rd and 4th: $\dfrac{4+7}{2}$.`, ans: R`$5.5$` },
  { lv: 1, q: R`Find the variance and standard deviation of the data $1,\ 3,\ 5,\ 7,\ 9$.`, a: R`Mean $5$, deviations $-4,-2,0,2,4$, sum of squares $40$. Variance $40\div5=8$.`, ans: R`Variance $8$, standard deviation $2\sqrt2$` },
  { lv: 2, q: R`Find the first quartile, third quartile and interquartile range of the data $2,\ 3,\ 5,\ 6,\ 8,\ 9,\ 11,\ 12$.`, a: R`The median of the first half $2,3,5,6$ is $Q_1=4$. The median of the second half $8,9,11,12$ is $Q_3=10$.`, ans: R`$Q_1=4$, $Q_3=10$, interquartile range $6$` },
  { lv: 3, q: R`Five students' scores in math $x$ and English $y$ are $(x,y)=(2,3),(4,5),(6,4),(8,8),(10,10)$. Find the correlation coefficient $r$ to 2 decimal places.`, a: R`$\bar x=6$, $\bar y=6$. Deviations of $x$: $-4,-2,0,2,4$ / of $y$: $-3,-1,-2,2,4$.<br>Sum of products $12+2+0+4+16=34$, $\sum(x-\bar x)^2=40$, $\sum(y-\bar y)^2=9+1+4+4+16=34$.<br>$r=\dfrac{34}{\sqrt{40}\sqrt{34}}=\sqrt{\dfrac{34}{40}}\approx0.922$`, ans: R`$r\approx0.92$ (strong positive correlation)` }
 ],
 mistakes: [
  "With an even number of values, using only one of the two middle values as the median",
  "When finding the variance, adding the deviations without squaring them and getting 0",
  "Taking a large correlation coefficient to mean \"cause and effect\" (ice cream sales and water accidents are both caused by \"hot weather\")"
 ],
 more: R`Data analysis leads on to "statistical inference" in Math B, "using data" in Informatics I, and reading statistical graphs in social studies (→ on the Compare Prefectures page you can explore real national statistics).`
}
]);
})();
