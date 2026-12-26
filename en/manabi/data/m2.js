/* 数学II・数学B・数学III・数学C。例題・問題はすべてこのサイトで作ったもの */
(function () {
var R = String.raw;
STUDY_DATA("m2", [
{
 id: "m2-expr", no: "Expressions & Equations", title: "Complex numbers, quadratic equations, expressions and proofs", tags: ["number"], keys: "binomial theorem complex number imaginary unit i sum and product of roots remainder theorem factor theorem identity arithmetic mean geometric mean",
 kids: "No number gives a negative when multiplied by itself... or so people thought, until mathematicians said, \"Let's call one i.\" By creating a new kind of number, they made it possible to find an answer to any quadratic equation.",
 points: [
  R`Binomial theorem: $(a+b)^n=\sum_{r=0}^{n}{}\,{}_n\mathrm C_r\,a^{n-r}b^r$`,
  R`Imaginary unit $i^2=-1$. Complex numbers $a+bi$. $x^2+bx+c=0$ has solutions even when its discriminant is negative`,
  R`Sum and product of roots: if $ax^2+bx+c=0$ has solutions $\alpha,\beta$, then $\alpha+\beta=-\dfrac ba$ and $\alpha\beta=\dfrac ca$`,
  R`Remainder theorem: the remainder when $P(x)$ is divided by $x-a$ is $P(a)$. Factor theorem: $P(a)=0 \iff x-a$ is a factor`,
  R`Arithmetic mean ≥ geometric mean (AM-GM): when $a,b>0$, $\dfrac{a+b}{2}\ge\sqrt{ab}$ (equal when $a=b$)`
 ],
 examples: [
  { q: R`Solve $x^2-2x+5=0$.`, a: R`$x=1\pm\sqrt{1-5}=1\pm\sqrt{-4}=1\pm2i$`, ans: R`$x=1\pm2i$` },
  { q: R`Factor $P(x)=x^3-4x^2+x+6$.`, a: R`$P(-1)=-1-4-1+6=0$, so $x+1$ is a factor. Dividing gives $(x+1)(x^2-5x+6)=(x+1)(x-2)(x-3)$.`, ans: R`$(x+1)(x-2)(x-3)$` }
 ],
 practice: [
  { lv: 1, q: R`Calculate $(2+3i)(1-i)$.`, a: R`$2-2i+3i-3i^2=2+i+3$`, ans: R`$5+i$` },
  { lv: 1, q: R`Let $\alpha,\beta$ be the two solutions of $x^2-5x+3=0$. Find $\alpha+\beta$, $\alpha\beta$ and $\alpha^2+\beta^2$.`, a: R`$\alpha+\beta=5$, $\alpha\beta=3$, $\alpha^2+\beta^2=(\alpha+\beta)^2-2\alpha\beta=25-6$.`, ans: R`$5$, $3$, $19$` },
  { lv: 2, q: R`Find the remainder when $P(x)=x^3+2x^2-x+3$ is divided by $x-2$.`, a: R`By the remainder theorem, $P(2)=8+8-2+3$.`, ans: R`$17$` },
  { lv: 2, q: R`Find the coefficient of $x^3$ in the expansion of $(x+2)^5$.`, a: R`$\,{}_5\mathrm C_2\cdot2^2=10\times4$`, ans: R`$40$` },
  { lv: 3, q: R`When $x>0$, find the minimum value of $x+\dfrac{9}{x}$.`, a: R`By AM-GM (arithmetic mean ≥ geometric mean), $x+\dfrac9x\ge2\sqrt{9}=6$. They are equal when $x=\dfrac9x$, that is, $x=3$.`, ans: R`$6$ (when $x=3$)` }
 ],
 mistakes: [R`Writing $\sqrt{-2}\sqrt{-3}=\sqrt6$ (the correct answer is $\sqrt2 i\cdot\sqrt3 i=-\sqrt6$)`, "With AM-GM, forgetting to check that equality can really happen"]
},
{
 id: "m2-figure", no: "Coordinate Geometry", title: "Coordinate geometry (lines, circles, regions)", tags: ["number"], keys: "distance between two points internal division equation of a line slope perpendicular parallel equation of a circle distance from a point to a line region locus",
 kids: "Once you write shapes as equations, you can solve geometry problems by calculation. A circle is \"all the points at the same distance from the center\", so it can be written as an equation.",
 points: [
  R`Distance between two points $\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$, point dividing a segment internally in the ratio $m:n$ $\left(\dfrac{nx_1+mx_2}{m+n},\dfrac{ny_1+my_2}{m+n}\right)$`,
  R`Line $y-y_1=m(x-x_1)$. Parallel $m_1=m_2$, perpendicular $m_1m_2=-1$`,
  R`Distance from a point to a line $d=\dfrac{|ax_1+by_1+c|}{\sqrt{a^2+b^2}}$`,
  R`Circle: $(x-a)^2+(y-b)^2=r^2$. To see how a circle and a line are placed, compare the distance $d$ from the center to the line with the radius $r$`,
  R`Regions given by inequalities: $y>f(x)$ is the area above the graph`
 ],
 examples: [
  { q: R`Find the equation of the line that passes through the point $(1,2)$ and is perpendicular to the line $y=3x+1$.`, a: R`Let the slope be $m$. From $3m=-1$, $m=-\dfrac13$. $y-2=-\dfrac13(x-1)$.`, ans: R`$y=-\dfrac13x+\dfrac73$` },
  { q: R`Find the center and radius of $x^2+y^2-4x+6y-3=0$.`, a: R`From $(x-2)^2-4+(y+3)^2-9-3=0$, we get $(x-2)^2+(y+3)^2=16$.`, ans: R`Center $(2,-3)$, radius $4$` }
 ],
 practice: [
  { lv: 1, q: R`Find the distance between the two points $(1,3)$ and $(4,7)$.`, a: R`$\sqrt{3^2+4^2}$`, ans: R`$5$` },
  { lv: 1, q: R`Find the point that divides the segment joining $(-2,1)$ and $(4,7)$ internally in the ratio $1:2$.`, a: R`$\left(\dfrac{2\cdot(-2)+1\cdot4}{3},\dfrac{2\cdot1+1\cdot7}{3}\right)$`, ans: R`$(0,\,3)$` },
  { lv: 2, q: R`Find the distance from the point $(1,2)$ to the line $3x+4y-1=0$.`, a: R`$\dfrac{|3+8-1|}{\sqrt{9+16}}=\dfrac{10}{5}$`, ans: R`$2$` },
  { lv: 2, q: R`A circle has center $(0,0)$ and radius $\sqrt5$. Find $k$ so that the line $y=2x+k$ is tangent to it.`, a: R`The distance from the center to the line $2x-y+k=0$ equals the radius: $\dfrac{|k|}{\sqrt5}=\sqrt5$.`, ans: R`$k=\pm5$` },
  { lv: 3, q: R`Find the locus of the point $P$ whose distances from the two points $A(0,0)$ and $B(6,0)$ are in the ratio $2:1$.`, a: R`From $PA=2PB$, $x^2+y^2=4\{(x-6)^2+y^2\}$. Tidying up gives $3x^2+3y^2-48x+144=0$, $x^2+y^2-16x+48=0$, $(x-8)^2+y^2=16$.`, ans: R`A circle with center $(8,0)$ and radius $4$` }
 ]
},
{
 id: "m2-exp", no: "Exponentials & Logs", title: "Exponential and logarithmic functions", tags: ["number", "money", "tech"], toy: "exponent", keys: "laws of exponents nth root exponential function logarithm log change of base common logarithm number of digits",
 kids: "Each time you fold a sheet of paper in half, it gets twice as thick. By calculation, 42 folds would make it thick enough to reach the Moon. Exponents describe this kind of \"growing by multiplying\", and logarithms (log) tell you how many times you multiplied.",
 points: [
  R`Laws of exponents: $a^ma^n=a^{m+n}$, $(a^m)^n=a^{mn}$, $a^0=1$, $a^{-n}=\dfrac1{a^n}$, $a^{\frac mn}=\sqrt[n]{a^m}$`,
  R`$a^x=M \iff x=\log_aM$ ($a>0,a\ne1,M>0$)`,
  R`$\log_a MN=\log_aM+\log_aN$, $\log_a\dfrac MN=\log_aM-\log_aN$, $\log_aM^r=r\log_aM$`,
  R`Change of base: $\log_ab=\dfrac{\log_cb}{\log_ca}$`,
  R`Number of digits from the common logarithm: if the integer part of $\log_{10}N$ is $k$, then $N$ has $k+1$ digits`
 ],
 examples: [
  { q: R`Calculate $\log_2 24-\log_2 3$.`, a: R`$\log_2\dfrac{24}{3}=\log_28=3$`, ans: R`$3$` },
  { q: R`How many digits does $2^{30}$ have? Use $\log_{10}2=0.3010$.`, a: R`$\log_{10}2^{30}=30\times0.3010=9.03$, so $9<\log_{10}2^{30}<10$.`, ans: R`$10$ digits` }
 ],
 practice: [
  { lv: 1, q: R`Calculate $8^{\frac23}$.`, a: R`$(2^3)^{\frac23}=2^2$`, ans: R`$4$` },
  { lv: 1, q: R`Find the value of $\log_3 81$.`, a: R`$3^4=81$`, ans: R`$4$` },
  { lv: 2, q: R`Solve the equation $4^x-3\cdot2^x-4=0$.`, a: R`Let $2^x=t\ (t>0)$. Then $t^2-3t-4=0$, so $(t-4)(t+1)=0$. Since $t>0$, $t=4$, so $2^x=4$.`, ans: R`$x=2$` },
  { lv: 2, q: R`Calculate $\log_2 3\cdot\log_3 8$.`, a: R`Change everything to base 2: $\log_23\cdot\dfrac{\log_28}{\log_23}=\log_28$`, ans: R`$3$` },
  { lv: 3, q: R`A certain bacterium doubles in number every hour. After how many hours will 1 bacterium become 1 million or more? Use $\log_{10}2=0.3010$.`, a: R`From $2^n\ge10^6$, $n\log_{10}2\ge6$, so $n\ge\dfrac{6}{0.3010}\fallingdotseq19.93$.`, ans: R`After $20$ hours` }
 ],
 mistakes: [R`Writing $\log(M+N)=\log M+\log N$ (it is a product that turns into a sum)`, R`After a substitution, forgetting the condition $2^x>0$ and keeping an extra solution`]
},
{
 id: "m2-trig", no: "Trig Functions", title: "Trigonometric functions (general angles, radians, addition formulas)", tags: ["number", "energy"], toy: "unitcircle", keys: "radian measure radian general angle graphs of trigonometric functions period addition formulas double angle combining sin and cos",
 kids: "As a Ferris wheel turns, the height of your seat goes up and down, over and over. Trigonometric functions describe this repeating wave. Sound waves and light waves can be written this way too.",
 points: [
  R`Radians: $180^\circ=\pi$ radians. For radius $r$ and central angle $\theta$, the arc length is $r\theta$ and the area is $\dfrac12r^2\theta$`,
  R`The period of $y=\sin\theta$ and $y=\cos\theta$ is $2\pi$. For $y=\tan\theta$ it is $\pi$`,
  R`Addition formulas: $\sin(\alpha\pm\beta)=\sin\alpha\cos\beta\pm\cos\alpha\sin\beta$, $\cos(\alpha\pm\beta)=\cos\alpha\cos\beta\mp\sin\alpha\sin\beta$`,
  R`Double angle: $\sin2\alpha=2\sin\alpha\cos\alpha$, $\cos2\alpha=1-2\sin^2\alpha=2\cos^2\alpha-1$`,
  R`Combining sin and cos: $a\sin\theta+b\cos\theta=\sqrt{a^2+b^2}\sin(\theta+\alpha)$`
 ],
 examples: [
  { q: R`Find the value of $\sin75^\circ$.`, a: R`$\sin(45^\circ+30^\circ)=\dfrac{\sqrt2}{2}\cdot\dfrac{\sqrt3}{2}+\dfrac{\sqrt2}{2}\cdot\dfrac12$`, ans: R`$\dfrac{\sqrt6+\sqrt2}{4}$` },
  { q: R`Find the maximum value of $y=\sin\theta+\sqrt3\cos\theta$.`, a: R`Combine them into one sine: $y=2\sin\left(\theta+\dfrac\pi3\right)$.`, ans: R`$2$` }
 ],
 practice: [
  { lv: 1, q: R`Write $120^\circ$ in radians.`, a: R`$120\times\dfrac{\pi}{180}$`, ans: R`$\dfrac{2}{3}\pi$` },
  { lv: 1, q: R`Find the arc length and area of a sector with radius $6$ and central angle $\dfrac\pi3$.`, a: R`Arc $6\cdot\dfrac\pi3$, area $\dfrac12\cdot36\cdot\dfrac\pi3$`, ans: R`Arc length $2\pi$, area $6\pi$` },
  { lv: 2, q: R`Find the value of $\cos15^\circ$.`, a: R`$\cos(45^\circ-30^\circ)=\dfrac{\sqrt2}{2}\cdot\dfrac{\sqrt3}{2}+\dfrac{\sqrt2}{2}\cdot\dfrac12$`, ans: R`$\dfrac{\sqrt6+\sqrt2}{4}$` },
  { lv: 2, q: R`When $0\le\theta<2\pi$, solve $2\sin\theta-1=0$.`, a: R`$\sin\theta=\dfrac12$. Find the angles where $y=\dfrac12$ on the unit circle.`, ans: R`$\theta=\dfrac\pi6,\ \dfrac56\pi$` },
  { lv: 3, q: R`When $\sin\alpha=\dfrac35$ ($0<\alpha<\dfrac\pi2$), find $\sin2\alpha$ and $\cos2\alpha$.`, a: R`$\cos\alpha=\dfrac45$. $\sin2\alpha=2\cdot\dfrac35\cdot\dfrac45$, $\cos2\alpha=1-2\cdot\dfrac9{25}$`, ans: R`$\sin2\alpha=\dfrac{24}{25}$, $\cos2\alpha=\dfrac{7}{25}$` }
 ]
},
{
 id: "m2-calc", no: "Calculus Basics", title: "Differentiation and integration (first steps)", tags: ["number", "energy"], toy: "tangent", keys: "average rate of change differential coefficient derivative tangent line sign chart local extrema indefinite integral definite integral area",
 kids: "A car's speedometer shows \"your speed at this very instant\". Finding this rate of change at an instant is differentiation. Going the other way, adding up the speed bit by bit to get the distance traveled is integration.",
 points: [
  R`$(x^n)'=nx^{n-1}$, $(c)'=0$. Tangent line $y-f(a)=f'(a)(x-a)$`,
  R`The function increases where $f'(x)>0$ and decreases where $f'(x)<0$. If the sign changes on either side of $f'(x)=0$, there is a local maximum or minimum`,
  R`Indefinite integral $\displaystyle\int x^n\,dx=\dfrac{x^{n+1}}{n+1}+C$`,
  R`Definite integral $\displaystyle\int_a^b f(x)\,dx=F(b)-F(a)$. If $f(x)\ge0$, this is the area`
 ],
 steps: ["Differentiate and find the $x$ where $f'(x)=0$", "Make a sign chart", "Read off the local maximum and minimum, the overall maximum and minimum, and the shape of the graph"],
 examples: [
  { q: R`Find the local maximum and minimum of $f(x)=x^3-3x$.`, a: R`$f'(x)=3x^2-3=3(x+1)(x-1)$.<br>Around $x=-1$ the sign goes $+\to-$ (local maximum), and around $x=1$ it goes $-\to+$ (local minimum).<br>$f(-1)=2$, $f(1)=-2$.`, ans: R`Local maximum $2$ ($x=-1$), local minimum $-2$ ($x=1$)` },
  { q: R`Find the area enclosed by the parabola $y=x^2$, the $x$-axis and the line $x=3$.`, a: R`$\displaystyle\int_0^3x^2\,dx=\left[\dfrac{x^3}{3}\right]_0^3=9$`, ans: R`$9$` }
 ],
 practice: [
  { lv: 1, q: R`Differentiate $f(x)=2x^3-5x^2+4x-1$.`, a: R`Differentiate each term: $6x^2-10x+4$`, ans: R`$f'(x)=6x^2-10x+4$` },
  { lv: 1, q: R`Find the equation of the tangent line to $y=x^2$ at the point $(2,4)$.`, a: R`$y'=2x$, so the slope at $x=2$ is 4. $y-4=4(x-2)$.`, ans: R`$y=4x-4$` },
  { lv: 2, q: R`Calculate $\displaystyle\int_1^2(3x^2-2x)\,dx$.`, a: R`$[x^3-x^2]_1^2=(8-4)-(1-1)$`, ans: R`$4$` },
  { lv: 2, q: R`Find the local maximum and minimum of $f(x)=-x^3+3x^2$.`, a: R`$f'(x)=-3x^2+6x=-3x(x-2)$. Local minimum $0$ at $x=0$, local maximum $-8+12=4$ at $x=2$.`, ans: R`Local minimum $0$ ($x=0$), local maximum $4$ ($x=2$)` },
  { lv: 3, q: R`Find the area enclosed by the parabola $y=x^2-2x$ and the $x$-axis.`, a: R`They cross at $x=0,2$. Between these, $y\le0$, so $S=-\displaystyle\int_0^2(x^2-2x)\,dx=-\left[\dfrac{x^3}{3}-x^2\right]_0^2=-\left(\dfrac83-4\right)$`, ans: R`$\dfrac43$` }
 ],
 mistakes: ["Where the graph is below the x-axis, using the definite integral as the area as it is (it comes out negative)", R`Thinking that $f'(a)=0$ always means a local maximum or minimum ($y=x^3$ has neither at $x=0$)`]
}
]);
STUDY_DATA("mb", [
{
 id: "mb-seq", no: "Sequences", title: "Sequences (arithmetic, geometric, Σ, recurrence relations)", tags: ["number", "money"], toy: "sequence", keys: "arithmetic sequence geometric sequence general term sum sigma sequence of differences recurrence relation mathematical induction",
 kids: "A list of numbers that follows a rule, like 1, 3, 5, 7, ... or 1, 2, 4, 8, ... You will find them all around you, in the interest on savings, in dividing cells and more.",
 points: [
  R`Arithmetic sequence: $a_n=a+(n-1)d$, sum $S_n=\dfrac{n(a_1+a_n)}{2}$`,
  R`Geometric sequence: $a_n=ar^{n-1}$, sum $S_n=\dfrac{a(r^n-1)}{r-1}$ ($r\ne1$)`,
  R`$\displaystyle\sum_{k=1}^n k=\dfrac{n(n+1)}{2}$, $\displaystyle\sum_{k=1}^n k^2=\dfrac{n(n+1)(2n+1)}{6}$`,
  R`Recurrence relations: $a_{n+1}=a_n+d$ (arithmetic), $a_{n+1}=ra_n$ (geometric). For $a_{n+1}=pa_n+q$, use $\alpha=p\alpha+q$ to turn it into a geometric sequence`,
  "Mathematical induction: it is true for n = 1 / if it is true for n = k, it is also true for n = k + 1 → it is true for all natural numbers"
 ],
 examples: [
  { q: R`An arithmetic sequence has first term $3$ and common difference $4$. Find the 20th term and the sum of the first 20 terms.`, a: R`$a_{20}=3+19\times4=79$, $S_{20}=\dfrac{20(3+79)}{2}=820$`, ans: R`$a_{20}=79$, $S_{20}=820$` },
  { q: R`Find the general term of the sequence defined by $a_1=1$, $a_{n+1}=2a_n+1$.`, a: R`From $\alpha=2\alpha+1$, $\alpha=-1$. Since $a_{n+1}+1=2(a_n+1)$, $a_n+1$ is a geometric sequence with first term $2$ and common ratio $2$. $a_n+1=2^n$.`, ans: R`$a_n=2^n-1$` }
 ],
 practice: [
  { lv: 1, q: R`Find the 6th term of the geometric sequence $2,6,18,\dots$.`, a: R`$2\cdot3^5$`, ans: R`$486$` },
  { lv: 1, q: R`Find $1+2+3+\cdots+100$.`, a: R`$\dfrac{100\cdot101}{2}$`, ans: R`$5050$` },
  { lv: 2, q: R`Find the sum of the first 10 terms of the geometric sequence $1,2,4,\dots$.`, a: R`$\dfrac{2^{10}-1}{2-1}$`, ans: R`$1023$` },
  { lv: 2, q: R`Find $\displaystyle\sum_{k=1}^{10}(2k+1)$.`, a: R`$2\cdot\dfrac{10\cdot11}{2}+10=110+10$`, ans: R`$120$` },
  { lv: 3, q: R`At the start of every year you save ¥100,000 at 1% annual compound interest. Find the total, with interest, at the end of the 10th year (use $1.01^{10}=1.1046$ and round to the nearest ¥1,000).`, a: R`$10\times1.01+10\times1.01^2+\cdots+10\times1.01^{10}=10\times1.01\times\dfrac{1.01^{10}-1}{0.01}=1010\times0.1046=105.646$, counting in units of ¥10,000.`, ans: "About ¥1,056,000" }
 ],
 mistakes: [R`In the formula for the sum of a geometric sequence, being off by one in the number of terms $n$ or the exponent`, R`Forgetting to multiply a constant inside $\sum$ by $n$`]
},
{
 id: "mb-stat", no: "Statistical Inference", title: "Probability distributions and statistical inference", tags: ["number", "money"], keys: "random variable expected value variance binomial distribution normal distribution sample population estimation hypothesis testing",
 kids: "You don't have to ask everyone. Ask some of the people (a sample) and you can make a good guess about the whole group (the population). TV ratings and early election results use this idea.",
 points: [
  R`For a random variable $X$, expected value $E(X)=\sum x_kp_k$, variance $V(X)=E(X^2)-\{E(X)\}^2$`,
  R`Binomial distribution $B(n,p)$: $E(X)=np$, $V(X)=np(1-p)$`,
  R`Normal distribution $N(m,\sigma^2)$: about 68% lies within $m\pm\sigma$ and about 95% within $m\pm1.96\sigma$`,
  R`95% confidence interval for the population mean: $\bar X\pm1.96\dfrac{\sigma}{\sqrt n}$`,
  "Hypothesis testing: use probability to judge whether something is \"unlikely to happen by chance\""
 ],
 practice: [
  { lv: 1, q: R`You roll one die 60 times. Find the expected value of $X$, the number of times you get a 1.`, a: R`Binomial distribution $B\left(60,\dfrac16\right)$. $E(X)=60\times\dfrac16$.`, ans: R`$10$ times` },
  { lv: 2, q: R`In the question above, find the standard deviation of $X$.`, a: R`$V(X)=60\cdot\dfrac16\cdot\dfrac56=\dfrac{25}{3}$, $\sigma=\dfrac{5}{\sqrt3}$`, ans: R`$\dfrac{5\sqrt3}{3}\fallingdotseq2.89$` },
  { lv: 3, q: R`The mean weight of 100 sweets from a factory was $50.4\,\mathrm g$. Taking the population standard deviation as $2.0\,\mathrm g$, find the 95% confidence interval for the population mean.`, a: R`$50.4\pm1.96\times\dfrac{2.0}{\sqrt{100}}=50.4\pm0.392$`, ans: R`$50.008\le m\le50.792$ (about $50.0\,\mathrm g$ to $50.8\,\mathrm g$)` }
 ]
}
]);
STUDY_DATA("m3", [
{
 id: "m3-limit", no: "Limits", title: "Limits of sequences and functions", tags: ["number"], keys: "limit convergence divergence infinite geometric series lim squeeze theorem continuity",
 kids: "Take 1/2 + 1/4 + 1/8 + ... and keep adding half as much each time. However long you go on, you never pass 1, but you get closer and closer to it. A limit is about this \"place you are heading for\".",
 points: [
  R`$\displaystyle\lim_{n\to\infty}r^n=0$ ($|r|<1$), $=1$ ($r=1$), diverges ($r>1$ or $r\le-1$)`,
  R`Infinite geometric series $a+ar+ar^2+\cdots=\dfrac{a}{1-r}$ (converges when $|r|<1$)`,
  R`$\displaystyle\lim_{x\to0}\dfrac{\sin x}{x}=1$, $\displaystyle\lim_{n\to\infty}\left(1+\dfrac1n\right)^n=e$`,
  "Squeeze theorem: if an expression is trapped between two others that approach the same value, it converges to that value too"
 ],
 practice: [
  { lv: 1, q: R`Find the sum of $\dfrac12+\dfrac14+\dfrac18+\cdots$.`, a: R`An infinite geometric series with first term $\dfrac12$ and common ratio $\dfrac12$: $\dfrac{1/2}{1-1/2}$`, ans: R`$1$` },
  { lv: 2, q: R`Find $\displaystyle\lim_{n\to\infty}\dfrac{3n^2+n}{n^2-2}$.`, a: R`Divide top and bottom by $n^2$: $\dfrac{3+\frac1n}{1-\frac2{n^2}}\to\dfrac31$`, ans: R`$3$` },
  { lv: 3, q: R`Write the repeating decimal $0.\dot{3}\dot{6}$ ($=0.363636\cdots$) as a fraction.`, a: R`$0.36+0.0036+\cdots=\dfrac{0.36}{1-0.01}=\dfrac{36}{99}$`, ans: R`$\dfrac{4}{11}$` }
 ]
},
{
 id: "m3-diff", no: "Differentiation", title: "Differentiating many kinds of functions", tags: ["number", "energy"], keys: "product rule quotient rule chain rule composite function derivatives of trigonometric functions derivatives of exponential functions derivatives of logarithmic functions e",
 kids: "In Math II you only differentiated powers of x. Here you learn to study how all sorts of functions change, such as sin, cos, exponentials and logarithms.",
 points: [
  R`$(fg)'=f'g+fg'$, $\left(\dfrac fg\right)'=\dfrac{f'g-fg'}{g^2}$, composite function (chain rule) $\{f(g(x))\}'=f'(g(x))\,g'(x)$`,
  R`$(\sin x)'=\cos x$, $(\cos x)'=-\sin x$, $(\tan x)'=\dfrac{1}{\cos^2x}$`,
  R`$(e^x)'=e^x$, $(\log x)'=\dfrac1x$ (natural logarithm, $x>0$)`
 ],
 practice: [
  { lv: 1, q: R`Differentiate $y=x^2\sin x$.`, a: R`Product rule: $2x\sin x+x^2\cos x$`, ans: R`$y'=2x\sin x+x^2\cos x$` },
  { lv: 2, q: R`Differentiate $y=(2x+1)^5$.`, a: R`Chain rule: $5(2x+1)^4\cdot2$`, ans: R`$y'=10(2x+1)^4$` },
  { lv: 2, q: R`Differentiate $y=e^{3x}$.`, a: R`$e^{3x}\cdot3$`, ans: R`$y'=3e^{3x}$` },
  { lv: 3, q: R`Differentiate $y=\log(x^2+1)$.`, a: R`$\dfrac{1}{x^2+1}\cdot2x$`, ans: R`$y'=\dfrac{2x}{x^2+1}$` }
 ]
},
{
 id: "m3-int", no: "Integration", title: "Integrating many kinds of functions, and how to use it", tags: ["number", "energy"], keys: "integration by substitution integration by parts volume solid of revolution limit of sums",
 kids: "Cut it into tiny pieces and add them up: that is the idea of integration. Like stacking thin slices of ham, you can even work out the volume of a solid.",
 points: [
  R`$\displaystyle\int\cos x\,dx=\sin x+C$, $\displaystyle\int e^x\,dx=e^x+C$, $\displaystyle\int\dfrac1x\,dx=\log|x|+C$`,
  R`Integration by substitution, integration by parts $\displaystyle\int f g'\,dx=fg-\int f'g\,dx$`,
  R`Volume of a solid of revolution $V=\pi\displaystyle\int_a^b\{f(x)\}^2\,dx$`
 ],
 practice: [
  { lv: 1, q: R`Calculate $\displaystyle\int_0^{\pi}\sin x\,dx$.`, a: R`$[-\cos x]_0^\pi=-(-1)-(-1)$`, ans: R`$2$` },
  { lv: 2, q: R`Calculate $\displaystyle\int_0^1 xe^x\,dx$.`, a: R`Integration by parts: $[xe^x]_0^1-\displaystyle\int_0^1e^x\,dx=e-(e-1)$`, ans: R`$1$` },
  { lv: 3, q: R`Find the volume of the solid made by rotating $y=\sqrt x$ ($0\le x\le4$) once around the $x$-axis.`, a: R`$V=\pi\displaystyle\int_0^4x\,dx=\pi\left[\dfrac{x^2}{2}\right]_0^4$`, ans: R`$8\pi$` }
 ]
}
]);
STUDY_DATA("mc", [
{
 id: "mc-vec", no: "Vectors", title: "Vectors (quantities with a direction and a size)", tags: ["number", "energy", "space"], toy: "vector", keys: "vector components dot product angle between vectors position vector vectors in space",
 kids: "A vector is an arrow that shows direction and size together, like \"3 km north\". Vectors are used to think about the direction of wind and forces (→ Forces in Physics).",
 points: [
  R`Components $\vec a=(a_1,a_2)$, magnitude $|\vec a|=\sqrt{a_1^2+a_2^2}$`,
  R`Dot product $\vec a\cdot\vec b=|\vec a||\vec b|\cos\theta=a_1b_1+a_2b_2$`,
  R`Perpendicular $\iff\vec a\cdot\vec b=0$, parallel $\iff\vec b=k\vec a$`,
  R`Position vector of the point dividing a segment internally in the ratio $m:n$: $\dfrac{n\vec a+m\vec b}{m+n}$`
 ],
 practice: [
  { lv: 1, q: R`Find the magnitude of $\vec a=(3,4)$.`, a: R`$\sqrt{9+16}$`, ans: R`$5$` },
  { lv: 2, q: R`Find the angle $\theta$ between $\vec a=(1,2)$ and $\vec b=(3,1)$.`, a: R`$\vec a\cdot\vec b=3+2=5$, $|\vec a|=\sqrt5$, $|\vec b|=\sqrt{10}$. $\cos\theta=\dfrac{5}{\sqrt{50}}=\dfrac{1}{\sqrt2}$`, ans: R`$\theta=45^\circ$` },
  { lv: 2, q: R`Find $x$ so that $\vec a=(2,-1)$ and $\vec b=(x,4)$ are perpendicular.`, a: R`$2x-4=0$`, ans: R`$x=2$` }
 ]
},
{
 id: "mc-complex", no: "Complex Plane", title: "The complex plane and curves", tags: ["number"], keys: "complex plane polar form De Moivre's theorem rotation parabola ellipse hyperbola parameter polar coordinates",
 kids: "Think of the complex number a + bi as the point (a, b) on a plane, and multiplication turns into \"rotation\". It is a strange and beautiful world where numbers and shapes connect.",
 points: [
  R`Match $z=a+bi$ with the point $(a,b)$. $|z|=\sqrt{a^2+b^2}$`,
  R`Polar form $z=r(\cos\theta+i\sin\theta)$. To multiply, multiply the sizes and add the angles`,
  R`De Moivre's theorem $(\cos\theta+i\sin\theta)^n=\cos n\theta+i\sin n\theta$`,
  R`Conic sections: parabola $y^2=4px$, ellipse $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$, hyperbola $\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$`
 ],
 practice: [
  { lv: 1, q: R`If you multiply $z=1+i$ by $i$, how does it move on the complex plane?`, a: R`$i(1+i)=-1+i$. Multiplying by $i$ means rotating by $90^\circ$ around the origin.`, ans: R`It rotates $90^\circ$ around the origin and moves to $-1+i$` },
  { lv: 2, q: R`Calculate $(1+i)^8$.`, a: R`$1+i=\sqrt2\left(\cos\dfrac\pi4+i\sin\dfrac\pi4\right)$. The 8th power is $(\sqrt2)^8(\cos2\pi+i\sin2\pi)=16$.`, ans: R`$16$` }
 ]
}
]);
})();
