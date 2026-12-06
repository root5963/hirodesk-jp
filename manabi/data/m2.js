/* 数学II・数学B・数学III・数学C。例題・問題はすべてこのサイトで作ったもの */
(function () {
var R = String.raw;
STUDY_DATA("m2", [
{
 id: "m2-expr", no: "いろいろな式", title: "複素数・2次方程式・式と証明", tags: ["number"], keys: "二項定理 複素数 虚数単位 i 解と係数の関係 剰余の定理 因数定理 恒等式 相加平均 相乗平均",
 kids: "2回かけてマイナスになる数はない…と思っていたら、数学者は「それを i と名づけよう」と考えました。新しい数をつくることで、どんな2次方程式にも答えが出せるようになりました。",
 points: [
  R`二項定理：$(a+b)^n=\sum_{r=0}^{n}{}\,{}_n\mathrm C_r\,a^{n-r}b^r$`,
  R`虚数単位 $i^2=-1$。複素数 $a+bi$。$x^2+bx+c=0$ の判別式が負でも解がある`,
  R`解と係数の関係：$ax^2+bx+c=0$ の解 $\alpha,\beta$ で $\alpha+\beta=-\dfrac ba$、$\alpha\beta=\dfrac ca$`,
  R`剰余の定理：$P(x)$ を $x-a$ でわった余りは $P(a)$。因数定理：$P(a)=0 \iff x-a$ は因数`,
  R`相加平均≧相乗平均：$a,b>0$ のとき $\dfrac{a+b}{2}\ge\sqrt{ab}$（等号は $a=b$）`
 ],
 examples: [
  { q: R`$x^2-2x+5=0$ を解きなさい。`, a: R`$x=1\pm\sqrt{1-5}=1\pm\sqrt{-4}=1\pm2i$`, ans: R`$x=1\pm2i$` },
  { q: R`$P(x)=x^3-4x^2+x+6$ を因数分解しなさい。`, a: R`$P(-1)=-1-4-1+6=0$ なので $x+1$ が因数。わり算して $(x+1)(x^2-5x+6)=(x+1)(x-2)(x-3)$。`, ans: R`$(x+1)(x-2)(x-3)$` }
 ],
 practice: [
  { lv: 1, q: R`$(2+3i)(1-i)$ を計算しなさい。`, a: R`$2-2i+3i-3i^2=2+i+3$`, ans: R`$5+i$` },
  { lv: 1, q: R`$x^2-5x+3=0$ の2つの解を $\alpha,\beta$ とするとき、$\alpha+\beta$、$\alpha\beta$、$\alpha^2+\beta^2$ を求めなさい。`, a: R`$\alpha+\beta=5$、$\alpha\beta=3$、$\alpha^2+\beta^2=(\alpha+\beta)^2-2\alpha\beta=25-6$。`, ans: R`$5$、$3$、$19$` },
  { lv: 2, q: R`$P(x)=x^3+2x^2-x+3$ を $x-2$ でわった余りを求めなさい。`, a: R`剰余の定理で $P(2)=8+8-2+3$。`, ans: R`$17$` },
  { lv: 2, q: R`$(x+2)^5$ を展開したときの $x^3$ の係数を求めなさい。`, a: R`$\,{}_5\mathrm C_2\cdot2^2=10\times4$`, ans: R`$40$` },
  { lv: 3, q: R`$x>0$ のとき、$x+\dfrac{9}{x}$ の最小値を求めなさい。`, a: R`相加平均≧相乗平均より $x+\dfrac9x\ge2\sqrt{9}=6$。等号は $x=\dfrac9x$、つまり $x=3$。`, ans: R`$6$（$x=3$ のとき）` }
 ],
 mistakes: [R`$\sqrt{-2}\sqrt{-3}=\sqrt6$ としてしまう（正しくは $\sqrt2 i\cdot\sqrt3 i=-\sqrt6$）`, "相加・相乗平均で、等号が成り立つか確かめ忘れる"]
},
{
 id: "m2-figure", no: "図形と方程式", title: "図形と方程式（直線・円・領域）", tags: ["number"], keys: "2点間の距離 内分 直線の方程式 傾き 垂直 平行 円の方程式 点と直線の距離 領域 軌跡",
 kids: "図形を「式」で表すと、計算で図形の問題が解けるようになります。円は「中心からの距離が同じ点の集まり」なので、式にできます。",
 points: [
  R`2点間の距離 $\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}$、$m:n$ に内分する点 $\left(\dfrac{nx_1+mx_2}{m+n},\dfrac{ny_1+my_2}{m+n}\right)$`,
  R`直線 $y-y_1=m(x-x_1)$。平行 $m_1=m_2$、垂直 $m_1m_2=-1$`,
  R`点と直線の距離 $d=\dfrac{|ax_1+by_1+c|}{\sqrt{a^2+b^2}}$`,
  R`円：$(x-a)^2+(y-b)^2=r^2$。円と直線の位置関係は、中心と直線の距離 $d$ と半径 $r$ でくらべる`,
  R`不等式の表す領域：$y>f(x)$ はグラフの上側`
 ],
 examples: [
  { q: R`点 $(1,2)$ を通り、直線 $y=3x+1$ に垂直な直線の方程式を求めなさい。`, a: R`傾きを $m$ とすると $3m=-1$ より $m=-\dfrac13$。$y-2=-\dfrac13(x-1)$。`, ans: R`$y=-\dfrac13x+\dfrac73$` },
  { q: R`$x^2+y^2-4x+6y-3=0$ の中心と半径を求めなさい。`, a: R`$(x-2)^2-4+(y+3)^2-9-3=0$ より $(x-2)^2+(y+3)^2=16$。`, ans: R`中心 $(2,-3)$、半径 $4$` }
 ],
 practice: [
  { lv: 1, q: R`2点 $(1,3)$、$(4,7)$ の間の距離を求めなさい。`, a: R`$\sqrt{3^2+4^2}$`, ans: R`$5$` },
  { lv: 1, q: R`2点 $(-2,1)$、$(4,7)$ を結ぶ線分を $1:2$ に内分する点を求めなさい。`, a: R`$\left(\dfrac{2\cdot(-2)+1\cdot4}{3},\dfrac{2\cdot1+1\cdot7}{3}\right)$`, ans: R`$(0,\,3)$` },
  { lv: 2, q: R`点 $(1,2)$ と直線 $3x+4y-1=0$ の距離を求めなさい。`, a: R`$\dfrac{|3+8-1|}{\sqrt{9+16}}=\dfrac{10}{5}$`, ans: R`$2$` },
  { lv: 2, q: R`中心 $(0,0)$、半径 $\sqrt5$ の円と直線 $y=2x+k$ が接するような $k$ を求めなさい。`, a: R`中心と直線 $2x-y+k=0$ の距離が半径に等しい：$\dfrac{|k|}{\sqrt5}=\sqrt5$。`, ans: R`$k=\pm5$` },
  { lv: 3, q: R`2点 $A(0,0)$、$B(6,0)$ からの距離の比が $2:1$ である点 $P$ の軌跡を求めなさい。`, a: R`$PA=2PB$ より $x^2+y^2=4\{(x-6)^2+y^2\}$。整理して $3x^2+3y^2-48x+144=0$、$x^2+y^2-16x+48=0$、$(x-8)^2+y^2=16$。`, ans: R`中心 $(8,0)$、半径 $4$ の円` }
 ]
},
{
 id: "m2-exp", no: "指数関数・対数関数", title: "指数関数と対数関数", tags: ["number", "money", "tech"], toy: "exponent", keys: "指数法則 累乗根 指数関数 対数 log 底の変換 常用対数 桁数",
 kids: "紙を半分に折るたびに、厚さは2倍。42回折ると月にとどく厚さになる計算です。このような「かけ算でふえる」ようすを表すのが指数、何回かけたかを表すのが対数（log）です。",
 points: [
  R`指数法則：$a^ma^n=a^{m+n}$、$(a^m)^n=a^{mn}$、$a^0=1$、$a^{-n}=\dfrac1{a^n}$、$a^{\frac mn}=\sqrt[n]{a^m}$`,
  R`$a^x=M \iff x=\log_aM$（$a>0,a\ne1,M>0$）`,
  R`$\log_a MN=\log_aM+\log_aN$、$\log_a\dfrac MN=\log_aM-\log_aN$、$\log_aM^r=r\log_aM$`,
  R`底の変換：$\log_ab=\dfrac{\log_cb}{\log_ca}$`,
  R`常用対数で桁数：$\log_{10}N$ の整数部分が $k$ なら $N$ は $k+1$ 桁`
 ],
 examples: [
  { q: R`$\log_2 24-\log_2 3$ を計算しなさい。`, a: R`$\log_2\dfrac{24}{3}=\log_28=3$`, ans: R`$3$` },
  { q: R`$2^{30}$ は何桁の数か。$\log_{10}2=0.3010$ とする。`, a: R`$\log_{10}2^{30}=30\times0.3010=9.03$ なので $9<\log_{10}2^{30}<10$。`, ans: R`$10$ 桁` }
 ],
 practice: [
  { lv: 1, q: R`$8^{\frac23}$ を計算しなさい。`, a: R`$(2^3)^{\frac23}=2^2$`, ans: R`$4$` },
  { lv: 1, q: R`$\log_3 81$ の値を求めなさい。`, a: R`$3^4=81$`, ans: R`$4$` },
  { lv: 2, q: R`方程式 $4^x-3\cdot2^x-4=0$ を解きなさい。`, a: R`$2^x=t\ (t>0)$ とおくと $t^2-3t-4=0$、$(t-4)(t+1)=0$。$t>0$ より $t=4$、$2^x=4$。`, ans: R`$x=2$` },
  { lv: 2, q: R`$\log_2 3\cdot\log_3 8$ を計算しなさい。`, a: R`底を2にそろえる：$\log_23\cdot\dfrac{\log_28}{\log_23}=\log_28$`, ans: R`$3$` },
  { lv: 3, q: R`ある細菌は1時間で2倍にふえる。1個が100万個以上になるのは何時間後からか。$\log_{10}2=0.3010$ とする。`, a: R`$2^n\ge10^6$ より $n\log_{10}2\ge6$、$n\ge\dfrac{6}{0.3010}\fallingdotseq19.93$。`, ans: R`$20$ 時間後` }
 ],
 mistakes: [R`$\log(M+N)=\log M+\log N$ としてしまう（積が和になる）`, R`置きかえたとき、$2^x>0$ の条件を忘れて解を残す`]
},
{
 id: "m2-trig", no: "三角関数", title: "三角関数（一般角・弧度法・加法定理）", tags: ["number", "energy"], toy: "unitcircle", keys: "弧度法 ラジアン 一般角 三角関数のグラフ 周期 加法定理 2倍角 合成",
 kids: "観覧車の席の高さは、回るにつれて上がったり下がったりをくり返します。このくり返しの波を表すのが三角関数です。音や光の波も、この形で表せます。",
 points: [
  R`弧度法：$180^\circ=\pi$ ラジアン。半径 $r$、中心角 $\theta$ の弧の長さ $r\theta$、面積 $\dfrac12r^2\theta$`,
  R`$y=\sin\theta$、$y=\cos\theta$ の周期は $2\pi$、$y=\tan\theta$ は $\pi$`,
  R`加法定理：$\sin(\alpha\pm\beta)=\sin\alpha\cos\beta\pm\cos\alpha\sin\beta$、$\cos(\alpha\pm\beta)=\cos\alpha\cos\beta\mp\sin\alpha\sin\beta$`,
  R`2倍角：$\sin2\alpha=2\sin\alpha\cos\alpha$、$\cos2\alpha=1-2\sin^2\alpha=2\cos^2\alpha-1$`,
  R`合成：$a\sin\theta+b\cos\theta=\sqrt{a^2+b^2}\sin(\theta+\alpha)$`
 ],
 examples: [
  { q: R`$\sin75^\circ$ の値を求めなさい。`, a: R`$\sin(45^\circ+30^\circ)=\dfrac{\sqrt2}{2}\cdot\dfrac{\sqrt3}{2}+\dfrac{\sqrt2}{2}\cdot\dfrac12$`, ans: R`$\dfrac{\sqrt6+\sqrt2}{4}$` },
  { q: R`$y=\sin\theta+\sqrt3\cos\theta$ の最大値を求めなさい。`, a: R`合成して $y=2\sin\left(\theta+\dfrac\pi3\right)$。`, ans: R`$2$` }
 ],
 practice: [
  { lv: 1, q: R`$120^\circ$ を弧度法で表しなさい。`, a: R`$120\times\dfrac{\pi}{180}$`, ans: R`$\dfrac{2}{3}\pi$` },
  { lv: 1, q: R`半径 $6$、中心角 $\dfrac\pi3$ のおうぎ形の弧の長さと面積を求めなさい。`, a: R`弧 $6\cdot\dfrac\pi3$、面積 $\dfrac12\cdot36\cdot\dfrac\pi3$`, ans: R`弧の長さ $2\pi$、面積 $6\pi$` },
  { lv: 2, q: R`$\cos15^\circ$ の値を求めなさい。`, a: R`$\cos(45^\circ-30^\circ)=\dfrac{\sqrt2}{2}\cdot\dfrac{\sqrt3}{2}+\dfrac{\sqrt2}{2}\cdot\dfrac12$`, ans: R`$\dfrac{\sqrt6+\sqrt2}{4}$` },
  { lv: 2, q: R`$0\le\theta<2\pi$ のとき、$2\sin\theta-1=0$ を解きなさい。`, a: R`$\sin\theta=\dfrac12$。単位円で $y=\dfrac12$ となる角。`, ans: R`$\theta=\dfrac\pi6,\ \dfrac56\pi$` },
  { lv: 3, q: R`$\sin\alpha=\dfrac35$（$0<\alpha<\dfrac\pi2$）のとき、$\sin2\alpha$ と $\cos2\alpha$ を求めなさい。`, a: R`$\cos\alpha=\dfrac45$。$\sin2\alpha=2\cdot\dfrac35\cdot\dfrac45$、$\cos2\alpha=1-2\cdot\dfrac9{25}$`, ans: R`$\sin2\alpha=\dfrac{24}{25}$、$\cos2\alpha=\dfrac{7}{25}$` }
 ]
},
{
 id: "m2-calc", no: "微分・積分の考え", title: "微分と積分（はじめの一歩）", tags: ["number", "energy"], toy: "tangent", keys: "平均変化率 微分係数 導関数 接線 増減表 極値 不定積分 定積分 面積",
 kids: "車のスピードメーターは「その一瞬の速さ」を表しています。この一瞬の変化の割合を求めるのが微分。反対に、速さを積み重ねて進んだ距離を出すのが積分です。",
 points: [
  R`$(x^n)'=nx^{n-1}$、$(c)'=0$。接線 $y-f(a)=f'(a)(x-a)$`,
  R`$f'(x)>0$ の区間で増加、$f'(x)<0$ で減少。$f'(x)=0$ の前後で符号が変われば極値`,
  R`不定積分 $\displaystyle\int x^n\,dx=\dfrac{x^{n+1}}{n+1}+C$`,
  R`定積分 $\displaystyle\int_a^b f(x)\,dx=F(b)-F(a)$。$f(x)\ge0$ なら面積`
 ],
 steps: ["微分して $f'(x)=0$ となる $x$ を求める", "増減表をかく", "極値・最大最小・グラフの形を読みとる"],
 examples: [
  { q: R`$f(x)=x^3-3x$ の極値を求めなさい。`, a: R`$f'(x)=3x^2-3=3(x+1)(x-1)$。<br>$x=-1$ の前後で $+\to-$（極大）、$x=1$ の前後で $-\to+$（極小）。<br>$f(-1)=2$、$f(1)=-2$。`, ans: R`極大値 $2$（$x=-1$）、極小値 $-2$（$x=1$）` },
  { q: R`放物線 $y=x^2$ と $x$ 軸、直線 $x=3$ で囲まれた部分の面積を求めなさい。`, a: R`$\displaystyle\int_0^3x^2\,dx=\left[\dfrac{x^3}{3}\right]_0^3=9$`, ans: R`$9$` }
 ],
 practice: [
  { lv: 1, q: R`$f(x)=2x^3-5x^2+4x-1$ を微分しなさい。`, a: R`各項を微分：$6x^2-10x+4$`, ans: R`$f'(x)=6x^2-10x+4$` },
  { lv: 1, q: R`$y=x^2$ 上の点 $(2,4)$ における接線の方程式を求めなさい。`, a: R`$y'=2x$、$x=2$ で傾き4。$y-4=4(x-2)$。`, ans: R`$y=4x-4$` },
  { lv: 2, q: R`$\displaystyle\int_1^2(3x^2-2x)\,dx$ を計算しなさい。`, a: R`$[x^3-x^2]_1^2=(8-4)-(1-1)$`, ans: R`$4$` },
  { lv: 2, q: R`$f(x)=-x^3+3x^2$ の極値を求めなさい。`, a: R`$f'(x)=-3x^2+6x=-3x(x-2)$。$x=0$ で極小 $0$、$x=2$ で極大 $-8+12=4$。`, ans: R`極小値 $0$（$x=0$）、極大値 $4$（$x=2$）` },
  { lv: 3, q: R`放物線 $y=x^2-2x$ と $x$ 軸で囲まれた部分の面積を求めなさい。`, a: R`交点 $x=0,2$。この間で $y\le0$ なので $S=-\displaystyle\int_0^2(x^2-2x)\,dx=-\left[\dfrac{x^3}{3}-x^2\right]_0^2=-\left(\dfrac83-4\right)$`, ans: R`$\dfrac43$` }
 ],
 mistakes: ["グラフが x 軸より下にある部分で、定積分の値をそのまま面積にする（マイナスになる）", R`$f'(a)=0$ なら必ず極値だと思う（$y=x^3$ の $x=0$ は極値ではない）`]
}
]);
STUDY_DATA("mb", [
{
 id: "mb-seq", no: "数列", title: "数列（等差・等比・Σ・漸化式）", tags: ["number", "money"], toy: "sequence", keys: "等差数列 等比数列 一般項 和 シグマ 階差数列 漸化式 数学的帰納法",
 kids: "1, 3, 5, 7, … や 1, 2, 4, 8, … のように、きまりで並んだ数の列。貯金の利息や、細胞の分裂など、身のまわりにたくさんあります。",
 points: [
  R`等差数列：$a_n=a+(n-1)d$、和 $S_n=\dfrac{n(a_1+a_n)}{2}$`,
  R`等比数列：$a_n=ar^{n-1}$、和 $S_n=\dfrac{a(r^n-1)}{r-1}$（$r\ne1$）`,
  R`$\displaystyle\sum_{k=1}^n k=\dfrac{n(n+1)}{2}$、$\displaystyle\sum_{k=1}^n k^2=\dfrac{n(n+1)(2n+1)}{6}$`,
  R`漸化式：$a_{n+1}=a_n+d$（等差）、$a_{n+1}=ra_n$（等比）、$a_{n+1}=pa_n+q$ は $\alpha=p\alpha+q$ を使って等比に直す`,
  "数学的帰納法：n＝1で成り立つ／n＝kで成り立てばn＝k＋1でも成り立つ → すべての自然数で成り立つ"
 ],
 examples: [
  { q: R`初項 $3$、公差 $4$ の等差数列の第20項と、初項から第20項までの和を求めなさい。`, a: R`$a_{20}=3+19\times4=79$、$S_{20}=\dfrac{20(3+79)}{2}=820$`, ans: R`$a_{20}=79$、$S_{20}=820$` },
  { q: R`$a_1=1$、$a_{n+1}=2a_n+1$ で定まる数列の一般項を求めなさい。`, a: R`$\alpha=2\alpha+1$ より $\alpha=-1$。$a_{n+1}+1=2(a_n+1)$ なので、$a_n+1$ は初項 $2$、公比 $2$ の等比数列。$a_n+1=2^n$。`, ans: R`$a_n=2^n-1$` }
 ],
 practice: [
  { lv: 1, q: R`等比数列 $2,6,18,\dots$ の第6項を求めなさい。`, a: R`$2\cdot3^5$`, ans: R`$486$` },
  { lv: 1, q: R`$1+2+3+\cdots+100$ を求めなさい。`, a: R`$\dfrac{100\cdot101}{2}$`, ans: R`$5050$` },
  { lv: 2, q: R`等比数列 $1,2,4,\dots$ の初項から第10項までの和を求めなさい。`, a: R`$\dfrac{2^{10}-1}{2-1}$`, ans: R`$1023$` },
  { lv: 2, q: R`$\displaystyle\sum_{k=1}^{10}(2k+1)$ を求めなさい。`, a: R`$2\cdot\dfrac{10\cdot11}{2}+10=110+10$`, ans: R`$120$` },
  { lv: 3, q: R`毎年はじめに10万円ずつ、年利1％の複利で積み立てる。10年目の終わりの元利合計を求めなさい（$1.01^{10}=1.1046$ として、千円未満四捨五入）。`, a: R`$10\times1.01+10\times1.01^2+\cdots+10\times1.01^{10}=10\times1.01\times\dfrac{1.01^{10}-1}{0.01}=1010\times0.1046=105.646$ 万円。`, ans: "約105万6千円" }
 ],
 mistakes: [R`等比数列の和の公式で、項数 $n$ と指数を1つずらす`, R`$\sum$ の中の定数を、$n$ 倍し忘れる`]
},
{
 id: "mb-stat", no: "統計的な推測", title: "確率分布と統計的な推測", tags: ["number", "money"], keys: "確率変数 期待値 分散 二項分布 正規分布 標本 母集団 推定 仮説検定",
 kids: "全員に聞かなくても、一部の人（標本）に聞けば、全体（母集団）のようすをだいたい当てられます。テレビの視聴率や選挙の速報は、この考え方を使っています。",
 points: [
  R`確率変数 $X$ の期待値 $E(X)=\sum x_kp_k$、分散 $V(X)=E(X^2)-\{E(X)\}^2$`,
  R`二項分布 $B(n,p)$：$E(X)=np$、$V(X)=np(1-p)$`,
  R`正規分布 $N(m,\sigma^2)$：約68％が $m\pm\sigma$、約95％が $m\pm1.96\sigma$ の範囲`,
  R`母平均の信頼度95％の信頼区間：$\bar X\pm1.96\dfrac{\sigma}{\sqrt n}$`,
  "仮説検定：「偶然では起こりにくい」かどうかを確率で判断する"
 ],
 practice: [
  { lv: 1, q: R`1個のサイコロを60回投げて1の目が出る回数 $X$ の期待値を求めなさい。`, a: R`二項分布 $B\left(60,\dfrac16\right)$。$E(X)=60\times\dfrac16$。`, ans: R`$10$ 回` },
  { lv: 2, q: R`上の問題で、$X$ の標準偏差を求めなさい。`, a: R`$V(X)=60\cdot\dfrac16\cdot\dfrac56=\dfrac{25}{3}$、$\sigma=\dfrac{5}{\sqrt3}$`, ans: R`$\dfrac{5\sqrt3}{3}\fallingdotseq2.89$` },
  { lv: 3, q: R`ある工場のお菓子100個の重さの平均は $50.4\,\mathrm g$ だった。母標準偏差を $2.0\,\mathrm g$ として、母平均の信頼度95％の信頼区間を求めなさい。`, a: R`$50.4\pm1.96\times\dfrac{2.0}{\sqrt{100}}=50.4\pm0.392$`, ans: R`$50.008\le m\le50.792$（約 $50.0\,\mathrm g$ から $50.8\,\mathrm g$）` }
 ]
}
]);
STUDY_DATA("m3", [
{
 id: "m3-limit", no: "極限", title: "数列と関数の極限", tags: ["number"], keys: "極限 収束 発散 無限等比級数 lim はさみうち 連続",
 kids: "1/2 + 1/4 + 1/8 + … と、半分ずつ足していくと、いくら続けても1をこえず、どんどん1に近づきます。この「近づく先」を考えるのが極限です。",
 points: [
  R`$\displaystyle\lim_{n\to\infty}r^n=0$（$|r|<1$）、$=1$（$r=1$）、発散（$r>1$ または $r\le-1$）`,
  R`無限等比級数 $a+ar+ar^2+\cdots=\dfrac{a}{1-r}$（$|r|<1$ のとき収束）`,
  R`$\displaystyle\lim_{x\to0}\dfrac{\sin x}{x}=1$、$\displaystyle\lim_{n\to\infty}\left(1+\dfrac1n\right)^n=e$`,
  "はさみうちの原理：両側から同じ値に近づく式ではさめば、その値に収束"
 ],
 practice: [
  { lv: 1, q: R`$\dfrac12+\dfrac14+\dfrac18+\cdots$ の和を求めなさい。`, a: R`初項 $\dfrac12$、公比 $\dfrac12$ の無限等比級数：$\dfrac{1/2}{1-1/2}$`, ans: R`$1$` },
  { lv: 2, q: R`$\displaystyle\lim_{n\to\infty}\dfrac{3n^2+n}{n^2-2}$ を求めなさい。`, a: R`分母・分子を $n^2$ でわる：$\dfrac{3+\frac1n}{1-\frac2{n^2}}\to\dfrac31$`, ans: R`$3$` },
  { lv: 3, q: R`循環小数 $0.\dot{3}\dot{6}$（$=0.363636\cdots$）を分数で表しなさい。`, a: R`$0.36+0.0036+\cdots=\dfrac{0.36}{1-0.01}=\dfrac{36}{99}$`, ans: R`$\dfrac{4}{11}$` }
 ]
},
{
 id: "m3-diff", no: "微分法", title: "いろいろな関数の微分", tags: ["number", "energy"], keys: "積の微分 商の微分 合成関数 三角関数の微分 指数関数の微分 対数関数の微分 e",
 kids: "数学IIでは x の何乗の微分だけでしたが、ここでは sin・cos・指数・対数など、いろいろな関数の変化をしらべられるようになります。",
 points: [
  R`$(fg)'=f'g+fg'$、$\left(\dfrac fg\right)'=\dfrac{f'g-fg'}{g^2}$、合成関数 $\{f(g(x))\}'=f'(g(x))\,g'(x)$`,
  R`$(\sin x)'=\cos x$、$(\cos x)'=-\sin x$、$(\tan x)'=\dfrac{1}{\cos^2x}$`,
  R`$(e^x)'=e^x$、$(\log x)'=\dfrac1x$（自然対数、$x>0$）`
 ],
 practice: [
  { lv: 1, q: R`$y=x^2\sin x$ を微分しなさい。`, a: R`積の微分：$2x\sin x+x^2\cos x$`, ans: R`$y'=2x\sin x+x^2\cos x$` },
  { lv: 2, q: R`$y=(2x+1)^5$ を微分しなさい。`, a: R`合成関数：$5(2x+1)^4\cdot2$`, ans: R`$y'=10(2x+1)^4$` },
  { lv: 2, q: R`$y=e^{3x}$ を微分しなさい。`, a: R`$e^{3x}\cdot3$`, ans: R`$y'=3e^{3x}$` },
  { lv: 3, q: R`$y=\log(x^2+1)$ を微分しなさい。`, a: R`$\dfrac{1}{x^2+1}\cdot2x$`, ans: R`$y'=\dfrac{2x}{x^2+1}$` }
 ]
},
{
 id: "m3-int", no: "積分法", title: "いろいろな関数の積分と応用", tags: ["number", "energy"], keys: "置換積分 部分積分 体積 回転体 区分求積",
 kids: "細かく切って足し合わせる、が積分の考え方。うすく切ったハムを積み重ねるようにして、立体の体積まで計算できます。",
 points: [
  R`$\displaystyle\int\cos x\,dx=\sin x+C$、$\displaystyle\int e^x\,dx=e^x+C$、$\displaystyle\int\dfrac1x\,dx=\log|x|+C$`,
  R`置換積分、部分積分 $\displaystyle\int f g'\,dx=fg-\int f'g\,dx$`,
  R`回転体の体積 $V=\pi\displaystyle\int_a^b\{f(x)\}^2\,dx$`
 ],
 practice: [
  { lv: 1, q: R`$\displaystyle\int_0^{\pi}\sin x\,dx$ を計算しなさい。`, a: R`$[-\cos x]_0^\pi=-(-1)-(-1)$`, ans: R`$2$` },
  { lv: 2, q: R`$\displaystyle\int_0^1 xe^x\,dx$ を計算しなさい。`, a: R`部分積分：$[xe^x]_0^1-\displaystyle\int_0^1e^x\,dx=e-(e-1)$`, ans: R`$1$` },
  { lv: 3, q: R`$y=\sqrt x$（$0\le x\le4$）を $x$ 軸のまわりに1回転させてできる立体の体積を求めなさい。`, a: R`$V=\pi\displaystyle\int_0^4x\,dx=\pi\left[\dfrac{x^2}{2}\right]_0^4$`, ans: R`$8\pi$` }
 ]
}
]);
STUDY_DATA("mc", [
{
 id: "mc-vec", no: "ベクトル", title: "ベクトル（向きと大きさをもつ量）", tags: ["number", "energy", "space"], toy: "vector", keys: "ベクトル 成分 内積 なす角 位置ベクトル 空間ベクトル",
 kids: "「北へ3km」のように、向きと大きさをいっしょに表す矢印がベクトル。風や力の向きを考えるのに使います（→ 物理の力）。",
 points: [
  R`成分 $\vec a=(a_1,a_2)$、大きさ $|\vec a|=\sqrt{a_1^2+a_2^2}$`,
  R`内積 $\vec a\cdot\vec b=|\vec a||\vec b|\cos\theta=a_1b_1+a_2b_2$`,
  R`垂直 $\iff\vec a\cdot\vec b=0$、平行 $\iff\vec b=k\vec a$`,
  R`$m:n$ に内分する点の位置ベクトル $\dfrac{n\vec a+m\vec b}{m+n}$`
 ],
 practice: [
  { lv: 1, q: R`$\vec a=(3,4)$ の大きさを求めなさい。`, a: R`$\sqrt{9+16}$`, ans: R`$5$` },
  { lv: 2, q: R`$\vec a=(1,2)$、$\vec b=(3,1)$ のなす角 $\theta$ を求めなさい。`, a: R`$\vec a\cdot\vec b=3+2=5$、$|\vec a|=\sqrt5$、$|\vec b|=\sqrt{10}$。$\cos\theta=\dfrac{5}{\sqrt{50}}=\dfrac{1}{\sqrt2}$`, ans: R`$\theta=45^\circ$` },
  { lv: 2, q: R`$\vec a=(2,-1)$ と $\vec b=(x,4)$ が垂直になるような $x$ を求めなさい。`, a: R`$2x-4=0$`, ans: R`$x=2$` }
 ]
},
{
 id: "mc-complex", no: "複素数平面", title: "複素数平面と曲線", tags: ["number"], keys: "複素数平面 極形式 ド・モアブルの定理 回転 放物線 楕円 双曲線 媒介変数 極座標",
 kids: "複素数 a + bi を、平面の上の点 (a, b) と考えると、かけ算が「回転」になります。数と図形がつながる、ふしぎで美しい世界です。",
 points: [
  R`$z=a+bi$ を点 $(a,b)$ に対応させる。$|z|=\sqrt{a^2+b^2}$`,
  R`極形式 $z=r(\cos\theta+i\sin\theta)$。かけ算は、大きさをかけて角を足す`,
  R`ド・モアブルの定理 $(\cos\theta+i\sin\theta)^n=\cos n\theta+i\sin n\theta$`,
  R`2次曲線：放物線 $y^2=4px$、楕円 $\dfrac{x^2}{a^2}+\dfrac{y^2}{b^2}=1$、双曲線 $\dfrac{x^2}{a^2}-\dfrac{y^2}{b^2}=1$`
 ],
 practice: [
  { lv: 1, q: R`$z=1+i$ に $i$ をかけると、複素数平面上でどう動きますか。`, a: R`$i(1+i)=-1+i$。$i$ をかけることは、原点のまわりに $90^\circ$ 回転させること。`, ans: R`原点のまわりに $90^\circ$ 回転して $-1+i$ に移る` },
  { lv: 2, q: R`$(1+i)^8$ を計算しなさい。`, a: R`$1+i=\sqrt2\left(\cos\dfrac\pi4+i\sin\dfrac\pi4\right)$。8乗で $(\sqrt2)^8(\cos2\pi+i\sin2\pi)=16$。`, ans: R`$16$` }
 ]
}
]);
})();
