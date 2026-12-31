/* Measure-Theoretic Probability */
(function () {
  const { f, fig, num } = MQ, R = String.raw, PI = Math.PI, P = fig.P;
  const c1 = (a) => (a === 1 ? "" : a);
  const half = (g) => num.int((t) => g(t / (1 - t)) / (1 - t) ** 2, 0, 1, 4000);
  /* solve a linear system numerically */
  const solve = (A, b) => {
    const n = b.length, M = A.map((r, i) => r.concat(b[i]));
    for (let i = 0; i < n; i++) {
      let p = i; for (let k = i; k < n; k++) if (Math.abs(M[k][i]) > Math.abs(M[p][i])) p = k;
      [M[i], M[p]] = [M[p], M[i]];
      for (let k = 0; k < n; k++) if (k !== i) { const m = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= m * M[i][j]; }
    }
    return M.map((r, i) => r[n] / r[i]);
  };
  /* walk on 0..b, absorbed at the ends: [P(hit b first), E time] from a */
  const ruin = (a, b, p) => {
    const A = [], u = [], w = [];
    for (let i = 0; i <= b; i++) { const r = Array(b + 1).fill(0); r[i] = 1; if (i > 0 && i < b) { r[i + 1] -= p; r[i - 1] -= 1 - p; } A.push(r); u.push(i === b ? 1 : 0); w.push(i > 0 && i < b ? 1 : 0); }
    return [solve(A, u)[a], solve(A, w)[a]];
  };
  /* average of g(path of ±1 steps) over all 2^n paths */
  const paths = (n, g) => { let s = 0; for (let m = 0; m < 1 << n; m++) s += g(Array.from({ length: n }, (_, i) => ((m >> i) & 1 ? 1 : -1))); return s / (1 << n); };
  const steps = (xs, o) => xs.slice(1).map((x, i) => [i, xs[i], i + 1, x, o]);

  MQ.add("gradprob", {
    indep: {
      guide: {
        ideas: [
          R`A random variable is a measurable map $X:\Omega\to\R$. Its law is $\mu_X(B)=P(X\in B)$, and $E\,g(X)=\int g\,d\mu_X$ for $g\ge0$ or $g(X)\in L^1$.`,
          R`$\sigma$-fields $\mathcal F_1,\dots,\mathcal F_n$ are **independent** if $P(A_1\cap\dots\cap A_n)=\prod P(A_i)$ for all $A_i\in\mathcal F_i$. Random variables are independent if their $\sigma(X_i)$ are.`,
          R`**$\pi$-$\lambda$ criterion.** If $\mathcal A_1,\dots,\mathcal A_n$ are $\pi$-systems containing $\Omega$ and the product rule holds for all $A_i\in\mathcal A_i$, then $\sigma(\mathcal A_1),\dots,\sigma(\mathcal A_n)$ are independent. So it is enough to factor the joint distribution function.`,
          R`If $X,Y\in L^1$ are independent, then $XY\in L^1$ and $E[XY]=EX\,EY$. $X+Y$ has law $\mu_X*\mu_Y$.`,
          R`**Tails.** For $X\ge0$ and $p>0$: $E X^p=\int_0^\infty pt^{p-1}P(X>t)\,dt$.`,
        ],
        approach: [
          R`For maxima use $P(\max\le t)=\prod P(X_i\le t)$. For minima use $P(\min>t)=\prod P(X_i>t)$.`,
          R`To compute $P(X<Y)$ and similar, integrate over the value of one variable: $\int P(X<y)f_Y(y)\,dy$.`,
          R`To disprove independence, find two events with the wrong product. To prove it, check a generating $\pi$-system.`,
          R`For three or more events check every sub-collection, not only pairs.`,
        ],
        ex: {
          q: R`$X,Y$ are independent and exponential with rates $a,b$. Find $P(X<Y)$.`,
          s: [R`Given $X=x$, $P(Y>x)=e^{-bx}$.`, R`$P(X<Y)=\int_0^\infty ae^{-ax}e^{-bx}dx$.`],
          a: R`$\frac a{a+b}$`,
        },
        traps: [
          R`Pairwise independent does not imply independent.`,
          R`Uncorrelated does not imply independent: $X\sim N(0,1)$ and $X^2$.`,
          R`Checking the product rule on generators is enough only if the generators are closed under intersection.`,
        ],
        fig: fig.plot({ x: [0, 3], y: [0, 1.15], h: 190, step: [1, 0.5], fns: [{ f: (x) => (x <= 1 ? 1 : NaN), c: 1 }, { f: (x) => (x <= 1 ? x : x <= 2 ? 2 - x : NaN), c: 2 }, { f: (x) => (x < 1 ? (x * x) / 2 : x < 2 ? (-2 * x * x + 6 * x - 3) / 2 : ((3 - x) * (3 - x)) / 2), c: 3 }], labels: [[0.35, 1.08, "n=1", { c: 1 }], [0.42, 0.6, "n=2", { c: 2 }], [2.2, 0.48, "n=3", { c: 3 }]], alt: "Densities of sums of uniforms" }),
        figcap: R`Densities of $U_1+\dots+U_n$ for independent uniform variables on $[0,1]$. Each convolution makes the density smoother.`,
      },
      qs: [
        (r) => {
          const n = r.int(2, 6), l = r.int(1, 6); let N = 0, D = 1; for (let k = 1; k <= n; k++) { N = N * k + D; D *= k; const g = f.gcd(N, D); N /= g; D /= g; }
          return {
            q: R`$X_1,\dots,X_{${n}}$ are independent, exponential with rate ${l}. Find $E\max X_i$.`, a: f.fr(N, D * l), v: half((t) => 1 - (1 - Math.exp(-l * t)) ** n),
            hint: R`Either integrate $P(\max>t)$, or add up the waiting times between successive order statistics.`,
            why: [R`While $k$ of the variables are still running, the next one ends after an exponential time of rate $${c1(l)}k$, by lack of memory.`, R`So $E\max=${l === 1 ? "" : `\\frac1{${l}}`}\Big(${Array.from({ length: n }, (_, i) => (i ? `\\frac1{${i + 1}}` : "1")).join("+")}\Big)$.`, R`This is $${f.frac(N, D * l)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), c = r.int(1, 6);
          return {
            q: R`$X,Y,Z$ are independent and exponential with rates ${a}, ${b}, ${c}. Find $P(X<Y<Z)$.`, a: f.fr(a * b, (a + b + c) * (b + c)), v: half((y) => b * Math.exp(-b * y) * (1 - Math.exp(-a * y)) * Math.exp(-c * y)),
            hint: R`First $X$ must be the smallest of the three. Then use lack of memory.`,
            why: [R`$P(X\text{ is smallest})=\frac{${a}}{${a}+${b}+${c}}=${f.frac(a, a + b + c)}$.`, R`After that time, the remaining lives of $Y$ and $Z$ are again independent exponentials, so $P(Y<Z)=\frac{${b}}{${b}+${c}}=${f.frac(b, b + c)}$.`, R`The product is $${f.frac(a * b, (a + b + c) * (b + c))}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = a + r.int(0, 4), s = r.int(1, a + b - 1), T = s <= a ? 0 : s <= b ? 1 : 2, N = T === 0 ? s * s : T === 1 ? a * (2 * s - a) : 2 * a * b - (a + b - s) ** 2;
          return {
            q: R`$X$ is uniform on $[0,${a}]$, $Y$ is uniform on $[0,${b}]$, and they are independent. Find $P(X+Y\le${s})$.`, a: f.fr(N, 2 * a * b), v: (() => { const n = 2000 * a; let t = 0; for (let i = 0; i < n; i++) { const x = ((i + 0.5) * a) / n; t += Math.max(0, Math.min(b, s - x)) / b; } return t / n; })(),
            hint: R`It is the area of part of a rectangle, divided by the area of the rectangle.`,
            why: [R`$(X,Y)$ is uniform on a rectangle of area ${a * b}.`, [R`The region $x+y\le${s}$ is a triangle with legs ${s}, of area $${f.frac(s * s, 2)}$.`, R`The region $x+y\le${s}$ is a trapezoid: for each $x$ in $[0,${a}]$, $y$ has length $${s}-x$. Its area is $${f.frac(N, 2)}$.`, R`The complement is a triangle with legs $${a}+${b}-${s}=${a + b - s}$, of area $${f.frac((a + b - s) ** 2, 2)}$.`][T], R`$P=${f.frac(N, 2 * a * b)}$.`],
          };
        },
        (r) => {
          const E = [["the first die is even", (x) => x % 2 === 0], ["the second die is odd", (x, y) => y % 2 === 1], ["the sum is even", (x, y) => (x + y) % 2 === 0], ["the first die is at most $2$", (x) => x <= 2], ["the second die is at least $5$", (x, y) => y >= 5], ["the sum is $7$", (x, y) => x + y === 7], ["the dice are equal", (x, y) => x === y], ["the sum is divisible by $3$", (x, y) => (x + y) % 3 === 0], ["the first die is $4$", (x) => x === 4]];
          const G = r.sample(E, 3), cnt = (...ev) => { let s = 0; for (let x = 1; x <= 6; x++) for (let y = 1; y <= 6; y++) if (ev.every((e) => e[1](x, y))) s++; return s; };
          const n = G.map((g) => cnt(g)), pr = [[0, 1], [0, 2], [1, 2]].map(([i, j]) => [cnt(G[i], G[j]), n[i] * n[j], "ABC"[i], "ABC"[j]]), t = cnt(...G), bad = pr.find(([x, y]) => x * 36 !== y), mut = t * 1296 === n[0] * n[1] * n[2];
          return {
            lv: 2, q: R`Two fair dice are rolled. $A$: ${G[0][0]}. $B$: ${G[1][0]}. $C$: ${G[2][0]}. Are these events independent?`, mc: [R`Independent`, R`Pairwise independent but not independent`, R`Not pairwise independent`], keep: true, ans: bad ? 2 : mut ? 0 : 1,
            hint: R`Count outcomes out of $36$. Check the three pairs, then the triple.`,
            why: [R`$P(A)=${f.frac(n[0], 36)}$, $P(B)=${f.frac(n[1], 36)}$, $P(C)=${f.frac(n[2], 36)}$.`, bad ? R`$P(${bad[2]}\cap ${bad[3]})=${f.frac(bad[0], 36)}$, but $P(${bad[2]})P(${bad[3]})=${f.frac(bad[1], 1296)}$.` : R`All three pairs satisfy the product rule: $${pr.map((p) => R`P(${p[2]}\cap ${p[3]})=${f.frac(p[0], 36)}`).join(",\\ ")}$.`, bad ? R`One wrong pair is enough.` : R`$P(A\cap B\cap C)=${f.frac(t, 36)}$ and the product of the three is $${f.frac(n[0] * n[1] * n[2], 46656)}$, which is ${mut ? "equal" : "different"}.`],
          };
        },
        (r) => {
          const a = r.int(2, 7), b = r.int(1, 6);
          return {
            q: R`$X\ge${b}$ has $P(X>t)=\big(\frac{${b}}t\big)^{${a}}$ for $t\ge${b}$. For which $p>0$ is $E X^p<\infty$?`, iv: `(0,${a})`,
            hint: R`$EX^p=\int_0^\infty pt^{p-1}P(X>t)\,dt$.`,
            why: [R`$E X^p=${b}^p+\int_{${b}}^\infty pt^{p-1}\,\frac{${b ** a}}{t^{${a}}}dt$.`, R`The integrand is a constant times $t^{p-${a + 1}}$, so it converges iff $p-${a}<0$.`, R`So $0<p<${a}$. At $p=${a}$ the integral diverges logarithmically.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true for real random variables on one probability space?`,
          multi: [[R`If $X$ is independent of itself, then $X$ is a.s. constant`, true], [R`If $X,Y$ are independent and $g,h$ are Borel, then $g(X),h(Y)$ are independent`, true], [R`If $P(X\le s,Y\le t)=P(X\le s)P(Y\le t)$ for all $s,t$, then $X,Y$ are independent`, true], [R`If $X$ is independent of $Y$ and of $Z$, then $X$ is independent of $(Y,Z)$`, false], [R`If $E[XY]=EX\,EY$ for $X,Y\in L^2$, then $X,Y$ are independent`, false]],
          hint: R`For $X$ and the pair $(Y,Z)$, take two fair signs $Y,Z$ and $X=YZ$.`,
          why: [R`$X$ independent of itself: $P(X\le t)=P(X\le t)^2$ is $0$ or $1$ for each $t$. Distribution functions: the sets $(-\infty,t]$ form a $\pi$-system that generates the Borel sets.`, R`With fair signs, $X=YZ$ is independent of $Y$ and of $Z$, but it is a function of $(Y,Z)$.`, R`$X\sim N(0,1)$ and $Y=X^2$ are uncorrelated and dependent.`],
        },
        {
          lv: 2, q: R`$\mathcal A,\mathcal B$ are $\pi$-systems with $P(A\cap B)=P(A)P(B)$ for $A\in\mathcal A$, $B\in\mathcal B$. Order the proof that $\sigma(\mathcal A),\sigma(\mathcal B)$ are independent.`,
          order: [R`Fix $B\in\mathcal B$ and let $\mathcal L=\{A\in\mathcal F:P(A\cap B)=P(A)P(B)\}$.`, R`This $\mathcal L$ is a $\lambda$-system: it contains $\Omega$ and is closed under proper differences and increasing unions.`, R`It contains the $\pi$-system $\mathcal A$, so by the $\pi$-$\lambda$ theorem it contains $\sigma(\mathcal A)$.`, R`So the product rule now holds for all $A\in\sigma(\mathcal A)$ and $B\in\mathcal B$. Fix such an $A$ and repeat the argument in $B$.`, R`This second application extends the rule to all $B\in\sigma(\mathcal B)$.`],
          hint: R`Enlarge one family at a time.`,
          why: [R`Closure under increasing unions comes from continuity of $P$. Closure under intersections cannot be shown for $\mathcal L$ directly, which is why $\mathcal A$ must be a $\pi$-system.`],
        },
        {
          lv: 2, q: R`Let $X,Y\in L^1$ be independent. Prove from the definitions that $XY\in L^1$ and $E[XY]=EX\,EY$.`,
          proof: {
            model: [R`**Indicators.** If $X=1_A$, $Y=1_B$ with $A\in\sigma(X)$, $B\in\sigma(Y)$, then $E[XY]=P(A\cap B)=P(A)P(B)$.`, R`**Simple functions.** By linearity the formula holds for nonnegative simple $X$ that are $\sigma(X)$-measurable and $Y$ that are $\sigma(Y)$-measurable.`, R`**Nonnegative.** Let $X_n=\min(2^{-n}\lfloor2^nX\rfloor,n)$ and $Y_n$ similarly. They are simple, measurable for $\sigma(X)$ and $\sigma(Y)$, and increase to $X$ and $Y$. Then $X_nY_n\uparrow XY$, and monotone convergence gives $E[XY]=EX\,EY$.`, R`**Integrability.** $|X|,|Y|$ are independent, so $E|XY|=E|X|\,E|Y|<\infty$.`, R`**General.** Write $X=X^+-X^-$, $Y=Y^+-Y^-$. Each pair $X^\pm,Y^\pm$ is independent and nonnegative. Expand the product; all four terms are finite, so linearity gives the result.`],
            rubric: [R`Used the definition of independence for indicators`, R`Extended to simple functions by linearity`, R`Approximated by simple functions of $X$ and of $Y$ separately, with monotone convergence`, R`Proved integrability before subtracting`, R`Handled signs through $X^\pm,Y^\pm$`],
          },
        },
      ],
    },

    borelc: {
      guide: {
        ideas: [
          R`$\{A_n\text{ i.o.}\}=\limsup A_n=\bigcap_m\bigcup_{n\ge m}A_n$: infinitely many of the $A_n$ happen.`,
          R`**Borel-Cantelli 1.** If $\sum P(A_n)<\infty$, then $P(A_n\text{ i.o.})=0$. No independence is needed.`,
          R`**Borel-Cantelli 2.** If the $A_n$ are independent (pairwise is enough) and $\sum P(A_n)=\infty$, then $P(A_n\text{ i.o.})=1$.`,
          R`**Kolmogorov 0-1.** If $X_1,X_2,\dots$ are independent and $A\in\bigcap_n\sigma(X_n,X_{n+1},\dots)$ (a tail event), then $P(A)\in\{0,1\}$.`,
          R`**Use for a.s. convergence.** If $\sum_nP(|X_n-X|>\varepsilon)<\infty$ for every $\varepsilon>0$, then $X_n\to X$ a.s.`,
        ],
        approach: [
          R`Compute $P(A_n)$ and test the sum $\sum P(A_n)$.`,
          R`If it converges, conclude $0$ at once. If it diverges, check independence before concluding $1$.`,
          R`For $\limsup\frac{X_n}{a_n}=c$: show $P(X_n>(c+\varepsilon)a_n)$ is summable and $P(X_n>(c-\varepsilon)a_n)$ is not.`,
          R`To use the 0-1 law, check that changing finitely many $X_i$ does not change the event.`,
        ],
        ex: {
          q: R`$X_n$ are independent, exponential with rate $1$. Find $\limsup\frac{X_n}{\ln n}$.`,
          s: [R`$P(X_n>c\ln n)=n^{-c}$.`, R`If $c>1$ the sum converges, so $X_n>c\ln n$ only finitely often, a.s.`, R`If $c\le1$ the sum diverges, and by independence it happens infinitely often, a.s.`],
          a: R`$1$ a.s.`,
        },
        traps: [
          R`The second lemma fails without independence: $A_n=\{U<\frac1n\}$ has $\sum P(A_n)=\infty$ but $P(A_n\text{ i.o.})=0$.`,
          R`$\{\sum X_n<5\}$ is not a tail event, but $\{\sum X_n\text{ converges}\}$ is.`,
          R`$X_n\to0$ in probability does not give $X_n\to0$ a.s.`,
        ],
        fig: fig.plot({ x: [0, 60], y: [0, 6.5], h: 190, step: [20, 2], fns: [{ f: (x) => (x > 1 ? Math.log(x) : NaN), c: 2 }], segs: (() => { let s = 7; const o = []; for (let i = 2; i < 60; i++) { s = (s * 16807) % 2147483647; const y = -Math.log(s / 2147483647); o.push([i, 0, i, Math.min(y, 6.3), { c: 1, w: 2 }]); } return o; })(), labels: [[54, 4.6, "ln n", { c: 2 }]], alt: "Exponential variables against ln n" }),
        figcap: R`Independent exponential values $X_n$ against $\ln n$. They exceed $\ln n$ infinitely often, but $1.01\ln n$ only finitely often.`,
      },
      qs: [
        (r) => {
          const C = r.pick([
            [R`$A_n$ are independent with $P(A_n)=\frac1{n\ln n}$, $n\ge2$`, 1, R`$\sum\frac1{n\ln n}=\infty$ and the events are independent.`],
            [R`$P(A_n)=\frac1{n(\ln n)^2}$ for $n\ge3$, and nothing is known about dependence`, 0, R`$\sum\frac1{n\ln^2n}<\infty$. The first lemma needs no independence.`],
            [R`$P(A_n)=\frac1n$, and nothing is known about dependence`, 2, R`If the $A_n$ are independent the probability is $1$. If $A_n=\{U<\frac1n\}$ it is $0$.`],
            [R`$A_n=\{U<\frac1n\}$ with $U$ uniform on $(0,1)$`, 0, R`If $U=u>0$, then $A_n$ happens only for $n<\frac1u$.`],
            [R`$A_n$ are independent with $P(A_n)=2^{-n}$`, 0, R`$\sum2^{-n}<\infty$.`],
            [R`$P(A_n)=\frac12$, and nothing is known about dependence`, 2, R`If all $A_n$ equal one event $A$, the probability is $\frac12$. If they are independent, it is $1$.`],
            [R`$A_n$: fair coin tosses $n,n+1,\dots,n+9$ are all heads`, 1, R`The events $A_{10},A_{20},A_{30},\dots$ are independent, each with probability $2^{-10}$. So infinitely many of them happen a.s.`],
            [R`$A_n$: fair coin tosses $n,n+1,\dots,2n$ are all heads`, 0, R`$P(A_n)=2^{-n-1}$ is summable.`],
          ]);
          return { q: R`Find $P(A_n\text{ i.o.})$. ${C[0]}.`, mc: [R`$0$`, R`$1$`, R`Not determined by this information`], keep: true, ans: C[1], hint: R`Test $\sum P(A_n)$. If it diverges, look for independence.`, why: [C[2]] };
        },
        (r) => {
          const l = r.int(1, 9), p = r.int(1, 3), root = (g) => { let a = 0, b = 20; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (g(m) < 0) a = m; else b = m; } return a; };
          const x = p === 1 ? "t" : `t^${p}`;
          return {
            lv: 2, q: R`$X_n$ are independent with $P(X_n>t)=e^{-${c1(l)}${x}}$ for $t\ge0$. Find the a.s. value of $\limsup\dfrac{X_n}{${p === 1 ? R`\ln n` : R`(\ln n)^{1/${p}}`}}$.`, a: p === 1 ? f.fr(1, l) : l === 1 ? "1" : `${f.fr(1, l)}^(1/${p})`.replace(/^([^^]*)/, "($1)"), v: root((c) => l * c ** p - 1),
            hint: R`For which $c$ does $\sum P\big(X_n>c${p === 1 ? R`\ln n` : R`(\ln n)^{1/${p}}`}\big)$ converge?`,
            why: [R`$P(X_n>c\,${p === 1 ? R`\ln n` : R`(\ln n)^{1/${p}}`})=n^{-${c1(l)}c${p === 1 ? "" : "^" + p}}$.`, R`The sum converges iff $${c1(l)}c${p === 1 ? "" : "^" + p}>1$. By the two Borel-Cantelli lemmas the event happens finitely often above this threshold and infinitely often below it.`, R`The limsup is the threshold, $c=${p === 1 ? f.frac(1, l) : l === 1 ? "1" : R`\big(\frac1{${l}}\big)^{1/${p}}`}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), k = r.int(1, 4);
          return {
            lv: 2, q: R`$X_n$ are independent with $P(X_n>t)=t^{-${f.frac(a, k)}}$ for $t\ge1$. For which $b>0$ is $P(X_n>n^b\text{ i.o.})=1$? Give an interval.`, iv: `(0,${f.fr(k, a)}]`,
            why: [R`$P(X_n>n^b)=n^{-${f.frac(a, k)}b}$.`.replace("{-1b}", "{-b}"), R`The sum diverges iff $${a === k ? "" : f.frac(a, k)}b\le1$, that is, $b\le${f.frac(k, a)}$.`, R`The events are independent, so in that case the probability is $1$, and otherwise it is $0$. The endpoint is included because $\sum\frac1n=\infty$.`],
          };
        },
        (r) => {
          const m = r.int(1, 5), q = m + r.int(1, 5);
          return {
            lv: 2, q: R`A coin shows heads with probability $${f.frac(m, q)}$. Let $L_n$ be the length of the run of heads starting at toss $n$. Find the a.s. value of $\limsup\dfrac{L_n}{\ln n}$.`, a: `1/ln(${f.fr(q, m)})`, v: (() => { let a = 0, b = 50; for (let i = 0; i < 80; i++) { const c = (a + b) / 2; if (c * Math.log(m / q) > -1) a = c; else b = c; } return a; })(),
            hint: R`$P(L_n\ge k)=\big(${f.frac(m, q)}\big)^k$. For the lower bound use disjoint blocks of tosses.`,
            why: [R`$P(L_n\ge c\ln n)\approx\big(${f.frac(m, q)}\big)^{c\ln n}=n^{-c\ln(${f.fr(q, m)})}$, which is summable iff $c\ln(${f.fr(q, m)})>1$. This gives the upper bound.`, R`For smaller $c$, use runs that start at the beginnings of disjoint blocks of length about $c\ln n$. They are independent, and their probabilities still have infinite sum.`, R`So the limsup is $\frac1{\ln(${f.fr(q, m)})}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 3), m = k + r.int(1, 4), F = (a, b) => { let p = 1; for (let i = a; i <= b; i++) p *= i; return p; }, N = F(m - k, m - 1), D = F(m, m + k - 1);
          return {
            lv: 2, q: R`$A_n$ are independent with $P(A_n)=\frac{${k * k}}{n^2}$ for $n\ge${m}$. Find the probability that none of $A_{${m}},A_{${m + 1}},\dots$ happens.`, a: f.fr(N, D), v: (() => { let p = 1; const M = 200000; for (let n = m; n < M; n++) p *= 1 - (k * k) / (n * n); return p * Math.exp((-k * k) / M); })(),
            hint: R`Factor $1-\frac{${k * k}}{n^2}=\frac{(n-${k})(n+${k})}{n^2}$. The product telescopes.`,
            why: [R`By independence it is $\prod_{n\ge${m}}\frac{n-${k}}n\cdot\frac{n+${k}}n$.`, R`Up to $N$, $\prod\frac{n-${k}}n=\frac{${m - k}\cdots(N-${k})}{${m}\cdots N}$ and $\prod\frac{n+${k}}n=\frac{${m + k}\cdots(N+${k})}{${m}\cdots N}$ telescope.`, R`As $N\to\infty$ the product tends to $${f.frac(N, D)}$. It is positive because $\sum P(A_n)<\infty$.`],
          };
        },
        {
          lv: 2, q: R`$X_1,X_2,\dots$ are independent. Which of these events must have probability $0$ or $1$ by Kolmogorov's 0-1 law (they are tail events)?`,
          multi: [[R`$\sum X_n$ converges`, true], [R`$\limsup X_n>3$`, true], [R`$\frac{X_1+\dots+X_n}n\to0$`, true], [R`$\sup_nX_n>3$`, false], [R`$X_1+\dots+X_n=0$ for infinitely many $n$`, false]],
          hint: R`Does changing $X_1$ alone change the event?`,
          why: [R`Convergence of the series, the limsup and the limit of averages do not depend on finitely many terms.`, R`$\sup X_n>3$ can be decided by $X_1$ alone. Changing $X_1$ shifts all partial sums, so their being $0$ infinitely often is not a tail event. (For identically distributed $X_n$ the Hewitt-Savage law applies to it.)`],
        },
        {
          lv: 2, q: R`$U$ is uniform on $(0,1)$ and $A_n=\{U<\frac1n\}$. "So $P(A_n\text{ i.o.})=1$." Which step of this argument fails?`,
          mc: [R`$P(A_n)=\frac1n$, so $\sum P(A_n)=\infty$`, R`$P\big(\bigcap_{n=m}^NA_n^c\big)=\prod_{n=m}^N\big(1-\frac1n\big)$`, R`$\prod_{n=m}^N\big(1-\frac1n\big)\le\exp\big(-\sum_{n=m}^N\frac1n\big)\to0$`, R`So $P\big(\bigcup_{n\ge m}A_n\big)=1$ for every $m$, and then $P(A_n\text{ i.o.})=1$`], keep: true, ans: 1,
          hint: R`What is $\bigcap_{n=m}^NA_n^c$ here?`,
          why: [R`The product formula needs independence. Here the $A_n$ are nested, and $\bigcap_{n=m}^NA_n^c=A_m^c$ has probability $1-\frac1m$.`, R`In fact $\limsup A_n=\bigcap A_n=\{U\le0\}$, which has probability $0$.`],
        },
        {
          lv: 2, q: R`Order the proof of Kolmogorov's 0-1 law for independent $X_1,X_2,\dots$ and $A$ in the tail $\sigma$-field $\mathcal T$.`,
          order: [R`For each $n$, $\sigma(X_1,\dots,X_n)$ and $\sigma(X_{n+1},X_{n+2},\dots)$ are independent.`, R`$A$ belongs to the second of these for every $n$, so $A$ is independent of $\sigma(X_1,\dots,X_n)$ for every $n$.`, R`So $A$ is independent of the union $\bigcup_n\sigma(X_1,\dots,X_n)$, which is a $\pi$-system.`, R`By the $\pi$-$\lambda$ theorem $A$ is independent of the $\sigma$-field this union generates, $\sigma(X_1,X_2,\dots)$.`, R`But $A$ itself belongs to $\sigma(X_1,X_2,\dots)$, so $P(A)=P(A\cap A)=P(A)^2$.`],
          hint: R`Show that $A$ is independent of itself.`,
          why: [R`The union of the $\sigma$-fields is not a $\sigma$-field, but it is closed under intersections. That is exactly what the $\pi$-$\lambda$ theorem needs.`],
        },
        {
          lv: 2, q: R`Prove the second Borel-Cantelli lemma: $A_n$ independent and $\sum P(A_n)=\infty$ imply $P(A_n\text{ i.o.})=1$.`,
          proof: {
            model: [R`The complement of $\{A_n\text{ i.o.}\}$ is $\bigcup_m\bigcap_{n\ge m}A_n^c$. It is enough to show $P\big(\bigcap_{n\ge m}A_n^c\big)=0$ for each $m$, because a countable union of null sets is null.`, R`For $N\ge m$, the complements $A_m^c,\dots,A_N^c$ are also independent. So $P\big(\bigcap_{n=m}^NA_n^c\big)=\prod_{n=m}^N(1-P(A_n))$.`, R`Since $1-x\le e^{-x}$, this is at most $\exp\big(-\sum_{n=m}^NP(A_n)\big)$.`, R`As $N\to\infty$ the sum diverges, so the bound tends to $0$.`, R`By continuity from above, $P\big(\bigcap_{n\ge m}A_n^c\big)=\lim_NP\big(\bigcap_{n=m}^NA_n^c\big)=0$.`],
            rubric: [R`Wrote the complement as a countable union`, R`Used independence of the complements`, R`Used $1-x\le e^{-x}$`, R`Passed to the limit by continuity of measure`],
          },
        },
        {
          lv: 3, q: R`Prove: if $X_n\to X$ in probability, some subsequence converges to $X$ a.s.`,
          proof: {
            model: [R`For each $k\ge1$, $P(|X_n-X|>2^{-k})\to0$ as $n\to\infty$. So choose $n_1<n_2<\dots$ with $P(|X_{n_k}-X|>2^{-k})\le2^{-k}$.`, R`Let $A_k=\{|X_{n_k}-X|>2^{-k}\}$. Then $\sum P(A_k)\le\sum2^{-k}<\infty$.`, R`By the first Borel-Cantelli lemma, with probability $1$ only finitely many $A_k$ happen.`, R`On that event there is a (random) $K$ with $|X_{n_k}-X|\le2^{-k}$ for all $k\ge K$.`, R`So $X_{n_k}\to X$ with probability $1$.`],
            rubric: [R`Chose an increasing subsequence with summable probabilities`, R`Let the tolerance shrink to $0$ along the subsequence`, R`Applied the first Borel-Cantelli lemma (no independence)`, R`Translated back to pointwise convergence`],
          },
        },
      ],
    },

    lln: {
      guide: {
        ideas: [
          R`**Weak law.** If $X_i$ are uncorrelated with common mean $\mu$ and $\operatorname{Var}X_i\le C$, then $\frac{S_n}n\to\mu$ in $L^2$ and in probability.`,
          R`**Strong law (Kolmogorov).** Let $X_i$ be i.i.d. If $E|X_1|<\infty$, then $\frac{S_n}n\to EX_1$ a.s. and in $L^1$. If $E|X_1|=\infty$, then a.s. $\frac{S_n}n$ does not converge to a finite limit.`,
          R`**Kolmogorov's maximal inequality.** For independent mean-zero $X_i\in L^2$: $P\big(\max_{k\le n}|S_k|\ge\lambda\big)\le\frac{\operatorname{Var}S_n}{\lambda^2}$.`,
          R`**Random series.** Independent $X_i$ with mean $0$ and $\sum\operatorname{Var}X_i<\infty$: $\sum X_i$ converges a.s.`,
          R`**Three-series theorem.** For independent $X_n$ let $Y_n=X_n1_{|X_n|\le1}$. $\sum X_n$ converges a.s. iff $\sum P(|X_n|>1)$, $\sum EY_n$ and $\sum\operatorname{Var}Y_n$ all converge.`,
        ],
        approach: [
          R`For averages of $g(X_i)$ apply the strong law to $g(X_i)$ if $E|g(X_1)|<\infty$.`,
          R`For products, take logarithms.`,
          R`For series with random terms, check the variances first. If the terms are not in $L^2$ or not centred, use three series.`,
          R`If the mean does not exist, compare $|X_n|$ with $n$ by Borel-Cantelli.`,
        ],
        ex: {
          q: R`$U_i$ are i.i.d. uniform on $(0,1)$. Find the a.s. limit of $(U_1U_2\cdots U_n)^{1/n}$.`,
          s: [R`The logarithm is $\frac1n\sum\ln U_i$.`, R`$E|\ln U|<\infty$ and $E\ln U=\int_0^1\ln u\,du=-1$.`, R`By the strong law the logarithm tends to $-1$ a.s.`],
          a: R`$\frac1e$`,
        },
        traps: [
          R`The limit of a typical product is $e^{nE\ln X}$, not $(EX)^n$.`,
          R`Averages of Cauchy variables do not settle down: $\frac{S_n}n$ is again Cauchy.`,
          R`The weak law can hold when the strong law fails, for symmetric variables with $E|X|=\infty$ and $tP(|X|>t)\to0$.`,
        ],
        fig: (() => { let s = 4242; const A = []; let S = 0; for (let i = 1; i <= 200; i++) { s = (s * 16807) % 2147483647; S += s / 2147483647; A.push(S / i); } return fig.plot({ x: [0, 200], y: [0, 1], h: 180, step: [50, 0.5], par: [{ x: (t) => 1 + t * 199, y: (t) => A[Math.min(199, Math.round(t * 199))], t: [0, 1], c: 1 }], segs: [[0, 0.5, 200, 0.5, { c: 2, dash: true }]], alt: "Running average of uniform variables" }); })(),
        figcap: R`One sample path of $\frac{S_n}n$ for uniform variables on $(0,1)$. The strong law says that almost every path tends to $\frac12$.`,
      },
      qs: [
        (r) => {
          const p = r.int(1, 6); let q = r.int(1, 6); if (p === q) q++;
          const a = r.int(1, 4), N = (q + 1) * a ** p, D = (p + 1) * a ** q;
          const w = (k) => (k === 1 ? "X_i" : `X_i^{${k}}`);
          return {
            q: R`$X_i$ are i.i.d. uniform on $(0,${a})$. Find the a.s. limit of $\dfrac{\sum_{i\le n}${w(p)}}{\sum_{i\le n}${w(q)}}$.`, a: f.fr(N, D), v: num.int((x) => x ** p, 0, a) / num.int((x) => x ** q, 0, a),
            hint: R`Divide numerator and denominator by $n$.`,
            why: [R`By the strong law $\frac1n\sum ${w(p)}\to E X^{${p}}=\frac{${a ** p}}{${p + 1}}$ a.s.`.replace("X^{1}", "X"), R`Similarly the denominator over $n$ tends to $\frac{${a ** q}}{${q + 1}}$, which is not $0$.`, R`The ratio tends to $${f.frac(N, D)}$.`],
          };
        },
        (r) => {
          const u = r.int(5, 9), d = r.int(1, 4), q = r.pick([4, 5, 6]), N = u * d, g = Math.sqrt(N);
          return {
            lv: 2, q: R`Each day a fortune is multiplied by $${f.frac(u, q)}$ or $${f.frac(d, q)}$, each with probability $\frac12$, independently. It starts at $M_0=1$. Find $(E M_n)^{1/n}$ and the a.s. limit of $M_n^{1/n}$.`, a: [f.fr(u + d, 2 * q), Number.isInteger(g) ? f.fr(g, q) : `sqrt(${N})/${q}`], labels: ["(EM_n)^{1/n}", R`\lim M_n^{1/n}`], v: [(u / q + d / q) / 2, Math.exp(0.5 * Math.log(u / q) + 0.5 * Math.log(d / q))],
            hint: R`The mean multiplies. For typical paths, take logarithms.`,
            why: [R`By independence $EM_n=\big(${f.frac(u + d, 2 * q)}\big)^n$.`, R`$\frac1n\ln M_n\to E\ln X=\frac12\ln\frac{${u}\cdot${d}}{${q * q}}$ a.s., so $M_n^{1/n}\to\frac{\sqrt{${N}}}{${q}}\approx${(g / q).toFixed(3)}$.`, g < q && u + d > 2 * q ? R`The mean grows, yet almost every path tends to $0$. The mean is carried by rare, very large values.` : R`The typical growth rate is smaller than that of the mean, by the inequality between geometric and arithmetic means.`],
          };
        },
        (r) => {
          const k = r.int(1, 6), t = r.int(0, 2), ks = c1(k) + "s";
          const C = [[R`\frac{\varepsilon_n}{n^{${ks}}}`, R`$\varepsilon_n=\pm1$ are independent fair signs`, [1, 2 * k], R`The mean is $0$ and the variance is $n^{-${2 * k}s}$. The variances are summable iff $${2 * k}s>1$.`, R`If they are not summable, the three-series theorem shows divergence, because the terms are bounded.`], [R`\frac{X_n-1}{n^{${ks}}}`, R`$X_n$ are independent exponentials with rate $1$`, [1, 2 * k], R`The mean is $0$ and the variance is $n^{-${2 * k}s}$. The variances are summable iff $${2 * k}s>1$.`, R`If they are not summable, the truncated variances are not summable either, and the series diverges by the three-series theorem.`], [R`\frac{X_n}{n^{${ks}}}`, R`$X_n$ are independent exponentials with rate $1$`, [1, k], R`The terms are positive with mean $n^{-${ks}}$. If $${ks}>1$ the expected sum is finite, so the series converges a.s.`, R`If $${ks}\le1$ the truncated means have infinite sum, so it diverges by the three-series theorem. Here cancellation cannot help.`]][t];
          return { lv: 2, q: R`For which $s>0$ does $\displaystyle\sum_{n\ge1}${C[0]}$ converge a.s., where ${C[1]}? Give an interval.`, iv: `(${f.fr(...C[2])},inf)`, hint: R`Check whether the terms are centred. Then use the variances or the means.`, why: [C[3], C[4]] };
        },
        (r) => {
          const a = r.int(1, 6), n = r.int(2, 12) * 10, V = (a * (a + 1)) / 3, L = Math.ceil(Math.sqrt(n * V) / 10 + 1) * 10 + r.int(0, 2) * 10, N = n * a * (a + 1);
          return {
            q: R`$X_i$ are independent and uniform on $\{-${a},\dots,${a}\}$. What bound does Kolmogorov's maximal inequality give for $P\big(\max_{k\le${n}}|S_k|\ge${L}\big)$?`, a: f.fr(N, 3 * L * L), v: (n * num.sum((i) => i * i / (2 * a + 1), -a, a)) / (L * L),
            why: [R`$\operatorname{Var}X_i=\frac{2(1^2+\dots+${a}^2)}{${2 * a + 1}}=${f.frac(a * (a + 1), 3)}$.`, R`$\operatorname{Var}S_{${n}}=${n}\cdot${f.frac(a * (a + 1), 3)}=${f.frac(N, 3)}$.`, R`The bound is $\frac{\operatorname{Var}S_{${n}}}{${L}^2}=${f.frac(N, 3 * L * L)}$. Chebyshev gives the same number for $|S_{${n}}|$ alone, so the maximum comes for free.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`\frac1{t^2}`, 0, R`$E|X|=\int_0^\infty P(|X|>t)dt<\infty$, and the mean is $0$ by symmetry. This is the strong law.`],
            [R`\frac1{t\ln t}`, 1, R`$\int^\infty\frac{dt}{t\ln t}=\infty$, so $E|X|=\infty$ and the strong law fails. But $tP(|X|>t)=\frac1{\ln t}\to0$, which gives the weak law for symmetric variables.`],
            [R`\frac1{t(\ln t)^2}`, 0, R`$\int^\infty\frac{dt}{t\ln^2t}<\infty$, so $E|X|<\infty$ and the strong law applies.`],
            [R`\frac1t`, 2, R`$tP(|X|>t)$ does not tend to $0$, so even the weak law fails. The Cauchy law behaves like this.`],
            [R`\frac1{\sqrt t}`, 2, R`$tP(|X|>t)=\sqrt t\to\infty$. The largest term alone is of order $n^2$, much larger than $n$.`],
            [R`\frac1{t\ln\ln t}`, 1, R`$E|X|=\infty$, so the strong law fails. $tP(|X|>t)=\frac1{\ln\ln t}\to0$ gives the weak law.`],
            [R`e^{-\sqrt t}`, 0, R`All moments are finite, so the strong law applies, with mean $0$ by symmetry.`],
          ]);
          return { lv: 3, q: R`$X_i$ are i.i.d. and symmetric ($-X$ has the law of $X$) with $P(|X|>t)=${C[0]}$ for large $t$. What does $\frac{S_n}n$ do?`, mc: [R`It tends to $0$ a.s.`, R`It tends to $0$ in probability but not a.s.`, R`It does not tend to $0$ in probability`], keep: true, ans: C[1], hint: R`Check $E|X|=\int P(|X|>t)dt$, then $tP(|X|>t)$.`, why: [C[2]] };
        },
        {
          lv: 2, q: R`Let $X_i$ be i.i.d. Which statements are true?`,
          multi: [[R`If $X_i\ge0$ and $EX_1=\infty$, then $\frac{S_n}n\to\infty$ a.s.`, true], [R`If $E|X_1|<\infty$, then $\frac{X_n}n\to0$ a.s.`, true], [R`The empirical distribution $\frac1n\#\{i\le n:X_i\le t\}$ tends to $P(X_1\le t)$ a.s., for each $t$`, true], [R`The strong law needs $\operatorname{Var}X_1<\infty$`, false], [R`If $EX_1=0$ and $X_1\in L^2$ is not a.s. $0$, then $S_n$ is bounded a.s.`, false]],
          hint: R`If $EX_1=\infty$, truncate at $M$ and let $M\to\infty$.`,
          why: [R`$EX_1=\infty$: $\liminf\frac{S_n}n\ge E\min(X_1,M)$ for every $M$. $E|X_1|<\infty$: $\frac{X_n}n=\frac{S_n}n-\frac{n-1}n\cdot\frac{S_{n-1}}{n-1}$. Empirical distribution: apply the strong law to $1_{X_i\le t}$.`, R`A finite first moment is enough.`, R`$S_n$ is of order $\sqrt n$ by the central limit theorem, so it is not bounded.`],
        },
        {
          lv: 2, q: R`$X_i$ are i.i.d. with $EX_i=0$ and $EX_i^4<\infty$. Order the proof that $\frac{S_n}n\to0$ a.s.`,
          order: [R`Expand $ES_n^4=\sum E[X_iX_jX_kX_l]$. By independence and $EX_i=0$, only the terms $X_i^4$ and $X_i^2X_j^2$ survive.`, R`There are $n$ terms of the first kind and $3n(n-1)$ of the second, so $ES_n^4\le Cn^2$.`, R`By Markov, this bound gives $P(|S_n|>\varepsilon n)\le\frac{Cn^2}{\varepsilon^4n^4}=\frac C{\varepsilon^4n^2}$.`, R`These probabilities are summable, so by Borel-Cantelli $|S_n|>\varepsilon n$ happens only finitely often, a.s.`, R`Take $\varepsilon=\frac1m$ for all $m$, and intersect these countably many events of probability $1$.`],
          hint: R`Moments, then Markov, then Borel-Cantelli.`,
          why: [R`With second moments only, the bound is $\frac C{\varepsilon^2n}$, which is not summable. That is why the fourth moment is used in this short proof.`],
        },
        {
          lv: 3, q: R`Let $X_i$ be i.i.d. with $E|X_1|=\infty$. Prove that a.s. $\frac{S_n}n$ does not converge to a finite limit.`,
          proof: {
            model: [R`$E|X_1|=\int_0^\infty P(|X_1|>t)dt\le\sum_{n\ge0}P(|X_1|>n)$, so $\sum_nP(|X_1|>n)=\infty$.`, R`$X_n$ has the law of $X_1$, so $\sum_nP(|X_n|>n)=\infty$.`, R`The events $\{|X_n|>n\}$ are independent. By the second Borel-Cantelli lemma, $|X_n|>n$ for infinitely many $n$, a.s.`, R`If $\frac{S_n}n$ converged to a finite limit $L$ at some $\omega$, then $\frac{X_n}n=\frac{S_n}n-\frac{n-1}n\cdot\frac{S_{n-1}}{n-1}\to L-L=0$.`, R`That contradicts $\frac{|X_n|}n>1$ infinitely often. So the set where $\frac{S_n}n$ converges to a finite limit has probability $0$.`],
            rubric: [R`Compared $E|X|$ with $\sum P(|X|>n)$`, R`Applied the second Borel-Cantelli lemma, mentioning independence`, R`Expressed $\frac{X_n}n$ through consecutive averages`, R`Derived the contradiction`],
          },
        },
        {
          lv: 3, q: R`Prove Kolmogorov's maximal inequality: $X_i$ independent, $EX_i=0$, $X_i\in L^2$, $\lambda>0$. Then $\lambda^2P\big(\max_{k\le n}|S_k|\ge\lambda\big)\le ES_n^2$.`,
          proof: {
            model: [R`Let $A_k=\{|S_k|\ge\lambda,\ |S_j|<\lambda\text{ for }j<k\}$, $k\le n$. These events are disjoint, and their union is $\{\max_{k\le n}|S_k|\ge\lambda\}$.`, R`$ES_n^2\ge\sum_{k\le n}E[S_n^2;A_k]$, and $S_n^2=S_k^2+2S_k(S_n-S_k)+(S_n-S_k)^2\ge S_k^2+2S_k(S_n-S_k)$.`, R`$S_k1_{A_k}$ depends on $X_1,\dots,X_k$, and $S_n-S_k$ on $X_{k+1},\dots,X_n$. They are independent and in $L^2$, so $E[S_k1_{A_k}(S_n-S_k)]=E[S_k1_{A_k}]\cdot0=0$.`, R`Hence $E[S_n^2;A_k]\ge E[S_k^2;A_k]\ge\lambda^2P(A_k)$.`, R`Sum over $k$: $ES_n^2\ge\lambda^2\sum P(A_k)=\lambda^2P\big(\max_{k\le n}|S_k|\ge\lambda\big)$.`],
            rubric: [R`Split according to the first time $|S_k|\ge\lambda$`, R`Expanded $S_n^2$ around $S_k$ and dropped a nonnegative term`, R`Showed the cross term vanishes by independence`, R`Used $|S_k|\ge\lambda$ on $A_k$ and summed`],
          },
        },
      ],
    },

    weakc: {
      guide: {
        ideas: [
          R`$X_n\Rightarrow X$ means $E\,g(X_n)\to E\,g(X)$ for every bounded continuous $g$. On $\R$ this is equivalent to $F_n(x)\to F(x)$ at every point $x$ where $F$ is continuous.`,
          R`**Portmanteau.** Equivalent: $\limsup P(X_n\in K)\le P(X\in K)$ for closed $K$; $\liminf P(X_n\in G)\ge P(X\in G)$ for open $G$; $P(X_n\in B)\to P(X\in B)$ whenever $P(X\in\partial B)=0$.`,
          R`**Continuous mapping and Slutsky.** If $X_n\Rightarrow X$ and $h$ is continuous off a set $D$ with $P(X\in D)=0$, then $h(X_n)\Rightarrow h(X)$. If also $Y_n\to c$ in probability, then $X_n+Y_n\Rightarrow X+c$ and $X_nY_n\Rightarrow cX$.`,
          R`**Tightness.** $(X_n)$ is tight if $\sup_nP(|X_n|>M)\to0$ as $M\to\infty$. Every tight sequence has a weakly convergent subsequence (Prokhorov, Helly).`,
          R`**Skorokhod.** If $X_n\Rightarrow X$, there are variables $X_n',X'$ with the same laws on one probability space such that $X_n'\to X'$ a.s.`,
        ],
        approach: [
          R`For maxima and minima, compute the distribution function exactly and use $(1+\frac{a_n}n)^n\to e^a$ if $a_n\to a$.`,
          R`For functions of averages use the delta method: $\sqrt n(g(\bar X)-g(\mu))\Rightarrow N(0,g'(\mu)^2\sigma^2)$ if $g$ is differentiable at $\mu$.`,
          R`To prove convergence abstractly, show tightness and that all subsequential limits agree.`,
          R`For moments you need uniform integrability in addition to weak convergence.`,
        ],
        ex: {
          q: R`$U_i$ are i.i.d. uniform on $(0,1)$ and $M_n=\max_{i\le n}U_i$. Find the weak limit of $n(1-M_n)$.`,
          s: [R`$P(n(1-M_n)>t)=P\big(M_n<1-\frac tn\big)=\big(1-\frac tn\big)^n$ for $0\le t\le n$.`, R`This tends to $e^{-t}$.`],
          a: R`Exponential with rate $1$`,
        },
        traps: [
          R`$F_n(x)\to F(x)$ is not required at jumps of $F$: $X_n=\frac1n\Rightarrow0$, but $F_n(0)=0$ and $F(0)=1$.`,
          R`Weak convergence does not give $EX_n\to EX$.`,
          R`$X_n\Rightarrow X$ and $Y_n\Rightarrow Y$ do not give $X_n+Y_n\Rightarrow X+Y$, unless one limit is constant or the pairs are independent.`,
        ],
        fig: fig.plot({ x: [-3, 5], y: [0, 1.1], h: 190, step: [1, 0.5], fns: [[1, 3], [3, 2], [1e6, 1]].map(([n, c]) => ({ f: (x) => (Math.exp(-x) > n ? 0 : (1 - Math.exp(-x) / n) ** n), c })), labels: [[0.95, 0.4, "n=1", { c: 3 }], [-1.35, 0.4, "n=3", { c: 2 }], [-2, 0.12, "limit", { c: 1 }]], alt: "Distribution functions converging to the Gumbel law" }),
        figcap: R`Distribution functions of $\max_{i\le n}E_i-\ln n$ for exponentials $E_i$ converge to the Gumbel law $\exp(-e^{-x})$.`,
      },
      qs: [
        (r) => {
          const c = r.int(1, 6), t = r.int(1, 9), k = r.int(1, 3), N = 1e7;
          const E = [`e^(${f.fr(-t, c)})`, (1 - t / (c * N)) ** N];
          if (k === 3) return {
            q: R`$X_i$ are i.i.d. with $P(X_i>s)=e^{-${c1(c)}s}$ for $s\ge0$. Find $\displaystyle\lim_{n\to\infty}P\Big(\max_{i\le n}X_i\le\tfrac{\ln n+\ln ${t + 1}}{${c}}\Big)$.`.replace(/\\tfrac\{([^}]*)\}\{1\}/, "$1"), a: `e^(${f.fr(-1, t + 1)})`, v: (1 - 1 / (N * (t + 1))) ** N,
            why: [R`$P\big(X_i>\frac{\ln n+\ln ${t + 1}}{${c}}\big)=e^{-\ln n-\ln ${t + 1}}=\frac1{${t + 1}n}$.`, R`By independence the probability is $\big(1-\frac1{${t + 1}n}\big)^n$.`, R`It tends to $e^{-1/${t + 1}}$, a value of the Gumbel distribution function.`],
          };
          return {
            q: k === 1 ? R`$X_i$ are i.i.d. uniform on $(0,${c})$. Find $\displaystyle\lim_{n\to\infty}P\big(n\min_{i\le n}X_i>${t}\big)$.` : R`$T_n$ is geometric: $P(T_n>k)=\big(1-\frac1{${c1(c)}n}\big)^k$. Find $\displaystyle\lim_{n\to\infty}P\big(T_n>${c1(t)}n\big)$.`, a: E[0], v: E[1],
            why: [k === 1 ? R`$P\big(\min X_i>\frac{${t}}n\big)=\big(1-\frac{${t}}{${c1(c)}n}\big)^n$.` : R`$P(T_n>${c1(t)}n)=\big(1-\frac1{${c1(c)}n}\big)^{${c1(t)}n}$.`, R`Since $\big(1+\frac an\big)^n\to e^a$, the limit is $e^{${f.frac(-t, c)}}$.`, R`So the scaled variable converges weakly to an exponential law with mean ${c}.`],
          };
        },
        (r) => {
          const s = r.int(1, 5), m = r.int(1, 5), [g, G, d] = r.pick([["x^2", (x) => x * x, [2 * m, 1]], ["x^3", (x) => x ** 3, [3 * m * m, 1]], [R`\ln x`, Math.log, [1, m]], [R`\frac1x`, (x) => 1 / x, [-1, m * m]]]);
          return {
            lv: 2, q: R`$X_i$ are i.i.d. with mean ${m} and variance ${s}. Let $g(x)=${g}$. Find the variance of the weak limit of $\sqrt n\,\big(g(\bar X_n)-g(${m})\big)$.`, a: f.fr(d[0] * d[0] * s, d[1] * d[1]), v: num.d(G, m) ** 2 * s,
            hint: R`Use the delta method.`,
            why: [R`By the central limit theorem $\sqrt n(\bar X_n-${m})\Rightarrow N(0,${s})$.`, R`$g(\bar X_n)-g(${m})=(g'(${m})+o(1))(\bar X_n-${m})$, so by Slutsky the limit is $g'(${m})N(0,${s})$.`, R`$g'(${m})=${f.frac(d[0], d[1])}$, and the variance is $${f.frac(d[0] * d[0] * s, d[1] * d[1])}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 5), b = r.int(1, 6), c = r.nz(-6, 6), p = r.nz(-4, 4);
          return {
            lv: 2, q: R`$X_n\Rightarrow N(0,${a})$, $Y_n\to${p}$ in probability, and $Z_n\to${c}$ in probability. Find the mean and variance of the weak limit of $X_nY_n+${c1(b)}Z_n$.`, a: [b * c, a * p * p], labels: [R`\text{mean}`, R`\text{variance}`], v: (() => { const g = (z) => Math.exp((-z * z) / (2 * a)) / Math.sqrt(2 * PI * a), m = num.int((z) => (p * z + b * c) * g(z), -40, 40, 4000); return [m, num.int((z) => (p * z + b * c - m) ** 2 * g(z), -40, 40, 4000)]; })(),
            why: [R`Slutsky: $X_nY_n\Rightarrow ${f.co(p)}X$ with $X\sim N(0,${a})$.`, R`$${c1(b)}Z_n\to${b * c}$ in probability, so the sum converges weakly to $${f.co(p)}X${f.sg(b * c)}$.`, R`Its mean is ${"$" + b * c + "$"} and its variance is $${f.par(p)}^2\cdot${a}=${a * p * p}$. No independence is needed, because the limits of $Y_n$ and $Z_n$ are constants.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`X_n\sim N(0,n)`, 1, R`$P(|X_n|\le M)\to0$ for every $M$: the mass spreads out to infinity.`],
            [R`X_n\sim N(0,\tfrac1n)`, 0, R`$X_n\to0$ in probability, so the limit is the constant $0$.`],
            [R`X_n=n`, 1, R`$P(|X_n|\le M)=0$ for $n>M$. The mass escapes to infinity.`],
            [R`X_n=(-1)^n`, 2, R`It is bounded, hence tight, but the even and odd subsequences have different limits.`],
            [R`X_n=(-1)^nX,\ X\sim N(0,1)`, 0, R`By symmetry every $X_n$ has the law $N(0,1)$. Weak convergence only sees the laws.`],
            [R`X_n\text{ uniform on }\{\tfrac1n,\tfrac2n,\dots,1\}`, 0, R`$E\,g(X_n)$ is a Riemann sum for $\int_0^1g$, so the limit is uniform on $(0,1)$.`],
            [R`X_n\sim N\big((-1)^n,1\big)`, 2, R`It is tight, since the means and variances are bounded, but the subsequences have limits $N(1,1)$ and $N(-1,1)$.`],
            [R`X_n=n\text{ with probability }\tfrac12,\ 0\text{ otherwise}`, 1, R`$P(|X_n|>M)=\frac12$ for all $n>M$. Half of the mass escapes.`],
          ]);
          return { q: R`What is true for $${C[0]}$ as $n\to\infty$?`, mc: [R`It converges weakly to a probability law`, R`It is not tight`, R`It is tight but does not converge weakly`], keep: true, ans: C[1], hint: R`Does mass escape to infinity? If not, do all subsequences have the same limit?`, why: [C[2]] };
        },
        (r) => {
          const a = r.int(-4, 6), b = r.int(1, 6), c = r.int(1, 6), p = r.int(1, 2);
          return {
            lv: 2, q: R`$X_n=${a}+${c1(b)}Z_n$, where $Z_n=n${p === 2 ? "^2" : ""}$ with probability $\frac{${c}}{n${p === 2 ? "^2" : ""}}$ and $Z_n=0$ otherwise. $X_n\Rightarrow X$. Find $EX$ and $\lim EX_n$.`.replace("$X_n=0+", "$X_n="), a: [a, a + b * c], labels: ["EX", R`\lim EX_n`], v: (() => { const n = 1e6, q = c / n ** p; return [a + b * 0, (1 - q) * a + q * (a + b * n ** p)]; })(),
            hint: R`Where does most of the probability sit, and where does part of the mean sit?`,
            why: [R`$P(X_n\ne${a})\to0$, so $X_n\Rightarrow${a}$ and $EX=${a}$.`, R`$EX_n=${a}+${c1(b)}\cdot\frac{${c}}{n${p === 2 ? "^2" : ""}}\cdot n${p === 2 ? "^2" : ""}=${a + b * c}$ for every large $n$.`.replace("+\\cdot", "+"), R`Weak convergence does not carry means, because $x$ is not bounded. The sequence is not uniformly integrable.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true for real random variables?`,
          multi: [[R`If $X_n\Rightarrow X$ then $(X_n)$ is tight`, true], [R`If $X_n\Rightarrow X$ and $g$ is bounded and continuous, then $E\,g(X_n)\to E\,g(X)$`, true], [R`If $X_n\Rightarrow c$, a constant, then $X_n\to c$ in probability`, true], [R`If $X_n\Rightarrow X$, then $P(X_n\in B)\to P(X\in B)$ for every Borel set $B$`, false], [R`If $X_n$ have densities $f_n$ and $X_n\Rightarrow X$ with density $f$, then $f_n\to f$ a.e.`, false]],
          hint: R`For densities, try $f_n(x)=1+\sin(2\pi nx)$ on $[0,1]$.`,
          why: [R`Borel sets: $X_n$ uniform on $\{\frac1n,\dots,1\}$ and $B=\Q$ gives $1$ for every $n$ and $0$ in the limit.`, R`Densities: the distribution functions of $1+\sin2\pi nx$ converge to $x$, but the densities oscillate. The converse is true: $f_n\to f$ a.e. with all densities implies weak convergence (Scheffe).`],
        },
        {
          lv: 2, q: R`Let $X_n\Rightarrow X$ and let $g:\R\to\R$ be continuous. Order the proof that $g(X_n)\Rightarrow g(X)$ and that $E|g(X)|\le\liminf E|g(X_n)|$.`,
          order: [R`By Skorokhod's theorem take $X_n',X'$ on one space, with the same laws as $X_n,X$, and $X_n'\to X'$ a.s.`, R`By continuity of $g$, also $g(X_n')\to g(X')$ a.s.`, R`So for every bounded continuous $h$, $h(g(X_n'))\to h(g(X'))$ a.s., and dominated convergence gives $E\,h(g(X_n'))\to E\,h(g(X'))$.`, R`The laws agree, so this says $E\,h(g(X_n))\to E\,h(g(X))$ for all such $h$, which is $g(X_n)\Rightarrow g(X)$.`, R`For the second claim apply Fatou to $|g(X_n')|\to|g(X')|$ and again replace the primed variables by the original ones.`],
          hint: R`Turn weak convergence into almost sure convergence first.`,
          why: [R`Both claims are statements about laws only, so they can be proved on any convenient probability space.`],
        },
        {
          lv: 2, q: R`Prove: if $X_n\Rightarrow c$ for a constant $c$, then $X_n\to c$ in probability.`,
          proof: {
            model: [R`Let $\varepsilon>0$. The limit law is $\delta_c$, with distribution function $F(x)=1_{x\ge c}$. It is continuous at every $x\ne c$.`, R`So $F_n(c+\varepsilon)\to F(c+\varepsilon)=1$ and $F_n(c-\varepsilon)\to F(c-\varepsilon)=0$.`, R`$P(|X_n-c|>\varepsilon)=P(X_n>c+\varepsilon)+P(X_n<c-\varepsilon)\le1-F_n(c+\varepsilon)+F_n(c-\varepsilon)$.`, R`The right side tends to $1-1+0=0$.`, R`Since $\varepsilon$ was arbitrary, $X_n\to c$ in probability.`],
            rubric: [R`Identified the distribution function of the constant`, R`Used convergence only at continuity points`, R`Bounded $P(|X_n-c|>\varepsilon)$ by values of $F_n$`, R`Took the limit for every $\varepsilon$`],
          },
        },
        {
          lv: 3, q: R`Let $X_n\Rightarrow X$ with distribution functions $F_n$ and $F$, and let $F$ be continuous. Prove $\sup_x|F_n(x)-F(x)|\to0$.`,
          proof: {
            model: [R`Let $k\ge1$. $F$ is continuous with limits $0$ and $1$ at $\mp\infty$. So there are $x_1<\dots<x_{k-1}$ with $F(x_j)=\frac jk$. Put $x_0=-\infty$, $x_k=\infty$, with $F_n,F$ equal to $0$ and $1$ there.`, R`Since $F$ is continuous, $F_n(x_j)\to F(x_j)$ for each $j$. There are finitely many $j$, so $\delta_n=\max_j|F_n(x_j)-F(x_j)|\to0$.`, R`Let $x\in[x_{j-1},x_j]$. By monotonicity $F_n(x)\le F_n(x_j)\le F(x_j)+\delta_n\le F(x)+\frac1k+\delta_n$.`, R`Similarly $F_n(x)\ge F_n(x_{j-1})\ge F(x_{j-1})-\delta_n\ge F(x)-\frac1k-\delta_n$.`, R`So $\sup_x|F_n-F|\le\frac1k+\delta_n$ and $\limsup_n\sup_x|F_n-F|\le\frac1k$. Let $k\to\infty$.`],
            rubric: [R`Chose finitely many points that split $F$ into small steps`, R`Used pointwise convergence at those points`, R`Used monotonicity of both $F_n$ and $F$ between the points`, R`Handled the two unbounded intervals`, R`Concluded with $k\to\infty$`],
          },
        },
      ],
    },

    charf: {
      guide: {
        ideas: [
          R`$\varphi_X(t)=E\,e^{itX}$. It is uniformly continuous, $\varphi(0)=1$, $|\varphi|\le1$, $\varphi(-t)=\overline{\varphi(t)}$, $\varphi_{aX+b}(t)=e^{ibt}\varphi_X(at)$, and $\varphi_{X+Y}=\varphi_X\varphi_Y$ for independent $X,Y$.`,
          R`$\varphi$ determines the law. **Levy's continuity theorem:** $X_n\Rightarrow X$ iff $\varphi_{X_n}\to\varphi_X$ pointwise. If $\varphi_{X_n}\to g$ pointwise and $g$ is continuous at $0$, then $g$ is a characteristic function and $X_n$ converges weakly to that law.`,
          R`If $E|X|^k<\infty$, then $\varphi\in C^k$ and $\varphi^{(k)}(0)=i^kE X^k$. For $EX^2<\infty$: $\varphi(t)=1+itEX-\frac{t^2}2EX^2+o(t^2)$.`,
          R`**Central limit theorem.** If $X_i$ are i.i.d. with mean $\mu$ and variance $\sigma^2\in(0,\infty)$, then $\frac{S_n-n\mu}{\sqrt n}\Rightarrow N(0,\sigma^2)$.`,
          R`**Lindeberg-Feller.** Let $X_{n,1},\dots,X_{n,n}$ be independent with mean $0$ and $\sum_kEX_{n,k}^2\to\sigma^2$. If $\sum_kE[X_{n,k}^2;|X_{n,k}|>\varepsilon]\to0$ for all $\varepsilon>0$, then $\sum_kX_{n,k}\Rightarrow N(0,\sigma^2)$.`,
        ],
        approach: [
          R`For symmetric laws $\varphi(t)=E\cos tX$ is real.`,
          R`Build $\varphi$ for sums by multiplying, then recognise a known law: $N(\mu,\sigma^2)$: $e^{i\mu t-\sigma^2t^2/2}$; Poisson: $e^{\lambda(e^{it}-1)}$; Cauchy: $e^{-|t|}$; exponential: $\frac\lambda{\lambda-it}$.`,
          R`For limits, expand $\varphi$ near $0$ and use $(1+\frac{c_n}n)^n\to e^c$ for complex $c_n\to c$.`,
          R`For non-identical variables, compute the total variance and check Lindeberg.`,
        ],
        ex: {
          q: R`$X_i$ are i.i.d. Cauchy with $\varphi(t)=e^{-|t|}$. What is the law of $\frac{S_n}n$?`,
          s: [R`$\varphi_{S_n/n}(t)=\varphi\big(\frac tn\big)^n=\big(e^{-|t|/n}\big)^n$.`, R`This is $e^{-|t|}$ again.`],
          a: R`Cauchy, for every $n$`,
        },
        traps: [
          R`$\varphi_X\varphi_Y=\varphi_{X+Y}$ does not imply that $X,Y$ are independent.`,
          R`A pointwise limit of characteristic functions need not be one: $N(0,n)$ gives $1_{t=0}$.`,
          R`The CLT needs finite variance. With many rare events the limit can be Poisson instead.`,
        ],
        fig: fig.plot({ x: [-6, 6], y: [-0.4, 1.1], h: 190, step: [2, 0.5], fns: [{ f: (t) => Math.exp((-t * t) / 2), c: 1 }, { f: (t) => Math.exp(-Math.abs(t)), c: 2 }, { f: (t) => (t === 0 ? 1 : Math.sin(t) / t), c: 3 }], labels: [[-2.3, 0.6, "N(0,1)", { c: 1 }], [4.1, 0.14, "Cauchy", { c: 2 }], [-4.4, -0.32, "uniform(−1,1)", { c: 3 }]], alt: "Three characteristic functions" }),
        figcap: R`Heavy tails of the Cauchy law show up as a corner of $\varphi$ at $0$. The jumps of the uniform density show up as slow decay at infinity.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), k = r.int(0, 3), q = r.int(3, 7), m = r.int(1, q - 2);
          const C = [
            [R`$X=Y-Z$, with $Y,Z$ independent and exponential with rate ${a}`, `${a * a}/(${a * a}+t^2)`, (t) => half((x) => a * Math.exp(-a * x) * Math.cos(t * x)), [R`$\varphi_Y(t)=\frac{${a}}{${a}-it}$ and $\varphi_{-Z}(t)=\frac{${a}}{${a}+it}$.`, R`By independence multiply: $\frac{${a * a}}{${a * a}+t^2}$.`, R`So $Y-Z$ has the Laplace density $${f.frac(a, 2)}e^{-${c1(a)}|x|}$.`]],
            [R`$X=${c1(a)}Y+${c1(b)}Z$, with $Y,Z$ independent fair signs $\pm1$`, `cos(${a}t)*cos(${b}t)`, (t) => paths(2, ([y, z]) => Math.cos(t * (a * y + b * z))), [R`A fair sign has $\varphi(t)=\frac{e^{it}+e^{-it}}2=\cos t$.`, R`$\varphi_{${c1(a)}Y}(t)=\cos ${c1(a)}t$ and $\varphi_{${c1(b)}Z}(t)=\cos ${c1(b)}t$.`, R`By independence multiply them.`]],
            [R`$X$ is uniform on $(-${a},${a})$, for $t\ne0$`, `sin(${a}t)/(${a}t)`, (t) => num.int((x) => Math.cos(t * x) / (2 * a), -a, a), [R`$\varphi(t)=\frac1{${2 * a}}\int_{-${a}}^{${a}}e^{itx}dx$.`, R`The sine part cancels by symmetry: $\frac1{${a}}\int_0^{${a}}\cos tx\,dx=\frac{\sin ${c1(a)}t}{${c1(a)}t}$.`]],
            [R`$P(X=0)=${f.frac(q - m, q)}$ and $P(X=${a})=P(X=-${a})=${f.frac(m, 2 * q)}$`, `${f.fr(q - m, q)}+${f.fr(m, q)}*cos(${a}t)`, (t) => (q - m) / q + (m / (2 * q)) * (Math.cos(a * t) + Math.cos(-a * t)), [R`$\varphi(t)=${f.frac(q - m, q)}+${f.frac(m, 2 * q)}\big(e^{${c1(a)}it}+e^{-${c1(a)}it}\big)$.`, R`The bracket is $2\cos ${c1(a)}t$.`]],
          ][k];
          return { q: R`Find the characteristic function $\varphi_X(t)$ if ${C[0]}.`, a: C[1], in: "t", at: [0.4, 0.9, 1.7], v: C[2], why: C[3] };
        },
        (r) => {
          const a = r.int(1, 12), b = 1 / Math.sqrt(a);
          return {
            lv: 2, q: R`$X$ has characteristic function $\varphi(t)=\dfrac1{1+${c1(a)}t^2}$. Find $EX^2$ and $EX^4$.`, a: [2 * a, 24 * a * a], labels: ["EX^2", "EX^4"], v: [half((x) => b * x * x * Math.exp(-b * x)), half((x) => b * x ** 4 * Math.exp(-b * x))],
            hint: R`Expand $\varphi$ in powers of $t$ and compare with $\sum\frac{(it)^k}{k!}EX^k$.`,
            why: [R`$\varphi(t)=1-${c1(a)}t^2+${c1(a * a)}t^4-\dots$`, R`The coefficient of $t^2$ is $-\frac{EX^2}2$, so $EX^2=${2 * a}$.`, R`The coefficient of $t^4$ is $\frac{EX^4}{24}$, so $EX^4=${24 * a * a}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), N = 2 * a * (a + 1), s2 = (a * (a + 1)) / 3;
          return {
            lv: 2, q: R`$X_i$ are i.i.d. uniform on $\{-${a},\dots,${a}\}$. Find $\displaystyle\lim_{n\to\infty}\frac{E|S_n|}{\sqrt n}$.`, a: `sqrt(${f.fr(N, 3)}/pi)`, v: 2 * num.int((x) => (x * Math.exp((-x * x) / (2 * s2))) / Math.sqrt(2 * PI * s2), 0, 40 * Math.sqrt(s2), 4000),
            hint: R`Use the CLT and the mean of $|N(0,\sigma^2)|$. Second moments are bounded, so means converge.`,
            why: [R`$\sigma^2=\frac{2(1^2+\dots+${a}^2)}{${2 * a + 1}}=${f.frac(a * (a + 1), 3)}$, so $\frac{S_n}{\sqrt n}\Rightarrow N(0,\sigma^2)$.`, R`$E\big(\frac{S_n}{\sqrt n}\big)^2=\sigma^2$ is bounded, so $\frac{|S_n|}{\sqrt n}$ is uniformly integrable and its mean converges.`, R`$E|N(0,\sigma^2)|=\sigma\sqrt{\frac2\pi}=\sqrt{\frac{${f.frac(N, 3)}}\pi}$.`],
          };
        },
        (r) => {
          const c = r.int(1, 6), p = r.int(0, 2), j = r.int(0, 3), L = [c, p + 1], lam = c / (p + 1), F = f.fact(j);
          const P0 = [c ** j, (p + 1) ** j * F];
          return {
            lv: 2, q: R`For each $n$, $B_{n,1},\dots,B_{n,n}$ are independent indicators with $P(B_{n,k}=1)=${p === 0 ? R`\frac{${c}}n` : R`\frac{${c1(c)}k${p === 2 ? "^2" : ""}}{n^${p + 1}}`}$ ($n>${c}$). Find $\displaystyle\lim_{n\to\infty}P\Big(\sum_kB_{n,k}=${j}\Big)$.`, a: j === 0 ? `e^(${f.fr(-c, p + 1)})` : `${f.fr(...P0)}*e^(${f.fr(-c, p + 1)})`, v: (() => { const l = num.int((x) => c * x ** p, 0, 1); return (Math.exp(-l) * l ** j) / half((x) => Math.exp(-x) * x ** j); })(),
            hint: R`Many rare events: the limit is Poisson. Find the limit of the mean.`,
            why: [R`The largest probability tends to $0$ and the sum of the probabilities tends to $\lambda=${p === 0 ? c : R`\int_0^1${c1(c)}x${p === 2 ? "^2" : ""}dx=${f.frac(...L)}`}$.`, R`$\prod_k\big(1+p_{n,k}(e^{it}-1)\big)\to e^{\lambda(e^{it}-1)}$, so the sum converges weakly to a Poisson law with parameter $\lambda$.`, R`$e^{-\lambda}\frac{\lambda^{${j}}}{${j}!}$ with $\lambda=${f.frac(...L)}$ is ${j === 0 ? "" : R`$${f.frac(...P0)}$ times `}$e^{${f.frac(-c, p + 1)}}$.`.replace(R`$1$ times `, "")],
          };
        },
        (r) => {
          const a = r.int(0, 6), b = r.int(1, 6), V = [b * b, 2 * a + 1];
          return {
            lv: 2, q: R`$X_k$ are independent with $P(X_k=${c1(b)}k^{${a}})=P(X_k=-${c1(b)}k^{${a}})=\frac12$. Find the variance of the weak limit of $\dfrac{X_1+\dots+X_n}{n^{${2 * a + 1}/2}}$.`.replace(/k\^\{0\}/g, b === 1 ? "1" : "").replace(/k\^\{1\}/g, "k"), a: f.fr(...V), v: num.int((x) => b * b * x ** (2 * a), 0, 1),
            hint: R`Compare $\sum k^{${2 * a}}$ with an integral, and check Lindeberg's condition.`,
            why: [R`$\operatorname{Var}S_n=${c1(b * b)}\sum_{k\le n}k^{${2 * a}}\sim${f.frac(...V)}n^{${2 * a + 1}}$.`.replace("\\sim1n", "\\sim n"), R`Each scaled term is at most $\frac{${b}n^{${a}}}{n^{${a}+1/2}}=\frac{${b}}{\sqrt n}$, so for large $n$ no term exceeds $\varepsilon$: Lindeberg's condition holds.`, R`The limit is $N\big(0,${f.frac(...V)}\big)$.`],
          };
        },
        (r) => {
          const a = r.int(1, 5), b = r.int(1, 5), c = r.int(1, 9), s = a + b;
          return {
            lv: 2, q: R`$X,Y$ are independent with density $\frac1{\pi(1+x^2)}$. Find $P(|${c1(a)}X-${c1(b)}Y|\le${c})$.`, a: `2*arctan(${f.fr(c, s)})/pi`, v: (() => { const G = (z) => Math.atan(z) / PI; return num.int((u) => G((c + b * Math.tan(u)) / a) - G((-c + b * Math.tan(u)) / a), -PI / 2 + 1e-12, PI / 2 - 1e-12, 20000) / PI; })(),
            hint: R`The characteristic function of $X$ is $e^{-|t|}$.`,
            why: [R`$\varphi_{${c1(a)}X-${c1(b)}Y}(t)=e^{-${c1(a)}|t|}e^{-${c1(b)}|t|}=e^{-${s}|t|}$, so this is ${s} times a Cauchy variable.`, R`$P(${s}|X|\le${c})=\frac2\pi\arctan ${f.frac(c, s)}$.`, R`For normal variables the scales would add as squares. For Cauchy variables they simply add.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`\cos^2t`, 0, R`It is $\cos t\cdot\cos t$, the characteristic function of the sum of two independent fair signs.`],
            [R`e^{-t^4}`, 2, R`$1-e^{-t^4}=o(t^2)$, which would force $EX^2=0$, so $X=0$ and $\varphi=1$.`],
            [R`\frac1{1+t^4}`, 2, R`$1-\varphi(t)=o(t^2)$ would force $EX^2=0$, so $\varphi=1$.`],
            [R`\sin t`, 1, R`$\varphi(0)=0\ne1$.`],
            [R`e^{-2|t|}`, 0, R`It belongs to $2X$ with $X$ Cauchy.`],
            [R`e^{-|t|-t^2}`, 0, R`It is the product of the Cauchy one and that of $N(0,2)$, so it belongs to a sum of independent variables.`],
            [R`e^{it^2}`, 1, R`$\varphi(-t)=\overline{\varphi(t)}$ fails: $e^{it^2}$ is even but not real.`],
            [R`1+t^2`, 1, R`$|\varphi(t)|\le1$ fails.`],
            [R`\frac{2+\cos t}3`, 0, R`It belongs to $P(X=0)=\frac23$, $P(X=\pm1)=\frac16$ each.`],
          ]);
          return { lv: 2, q: R`Is $${C[0]}$ a characteristic function?`, mc: [R`Yes`, R`No: one of $\varphi(0)=1$, $|\varphi|\le1$, $\varphi(-t)=\overline{\varphi(t)}$ fails`, R`No: $\varphi(t)=1+o(t^2)$ at $0$ would force $\varphi=1$`], keep: true, ans: C[1], hint: R`Check the basic properties, then the behaviour at $0$. If nothing fails, try to build the variable.`, why: [C[2]] };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`$X$ and $-X$ have the same law iff $\varphi_X$ is real`, true], [R`If $\varphi_X\in L^1(\R)$, then $X$ has a bounded continuous density`, true], [R`If $\varphi_{X_n}(t)\to e^{-t^2/2}$ for every $t$, then $X_n\Rightarrow N(0,1)$`, true], [R`If $\varphi_{X_n}$ converges pointwise, then $X_n$ converges weakly`, false], [R`If $\varphi_{X+Y}=\varphi_X\varphi_Y$, then $X$ and $Y$ are independent`, false]],
          hint: R`For $\varphi_{X+Y}=\varphi_X\varphi_Y$, take $X=Y$ Cauchy.`,
          why: [R`$\varphi_{-X}=\overline{\varphi_X}$ and the law is determined by $\varphi$. If $\varphi\in L^1$: $f(x)=\frac1{2\pi}\int e^{-itx}\varphi(t)dt$.`, R`Pointwise convergence is not enough: $N(0,n)$ has $\varphi\to1_{t=0}$, which is not continuous at $0$.`, R`Not independent: with $X=Y$ Cauchy, $\varphi_{2X}(t)=e^{-2|t|}=\varphi_X(t)^2$.`],
        },
        {
          lv: 2, q: R`$X_i$ are i.i.d. with mean $0$ and variance $1$. Order the proof that $\frac{S_n}{\sqrt n}\Rightarrow N(0,1)$.`,
          order: [R`Since $EX^2<\infty$, $\varphi(t)=1-\frac{t^2}2+o(t^2)$ as $t\to0$.`, R`For fixed $t$, independence and this expansion give $\varphi_{S_n/\sqrt n}(t)=\varphi\big(\frac t{\sqrt n}\big)^n=\big(1-\frac{t^2}{2n}+o(\frac1n)\big)^n$.`, R`Since $(1+\frac{c_n}n)^n\to e^c$ when $c_n\to c$ in $\C$, this tends to $e^{-t^2/2}$.`, R`This limit is the characteristic function of $N(0,1)$, so Levy's continuity theorem gives the claim.`],
          hint: R`Expand at $0$, scale, take the power, take the limit.`,
          why: [R`The $o(t^2)$ expansion needs only a second moment, by dominated convergence. A third moment is not needed.`],
        },
        {
          lv: 3, q: R`Let $\varphi$ be the characteristic function of $X$ with $\varphi(t)=1+o(t^2)$ as $t\to0$. Prove $X=0$ a.s. Conclude that $e^{-|t|^p}$ is not a characteristic function for $p>2$.`,
          proof: {
            model: [R`Take real parts: $\frac{2(1-\operatorname{Re}\varphi(t))}{t^2}=E\Big[\frac{2(1-\cos tX)}{t^2}\Big]$, and this tends to $0$ as $t\to0$ by assumption.`, R`For every real $x$, $\frac{2(1-\cos tx)}{t^2}\ge0$ and it tends to $x^2$ as $t\to0$.`, R`By Fatou's lemma along $t_n=\frac1n$: $EX^2\le\liminf_nE\Big[\frac{2(1-\cos t_nX)}{t_n^2}\Big]=0$.`, R`So $X=0$ a.s., and therefore $\varphi\equiv1$.`, R`If $p>2$, $e^{-|t|^p}=1-|t|^p+\dots=1+o(t^2)$. If it were a characteristic function it would be identically $1$, which is false.`],
            rubric: [R`Used the real part to get a nonnegative integrand`, R`Identified the pointwise limit $x^2$`, R`Applied Fatou (no moment assumed)`, R`Concluded $X=0$ a.s.`, R`Applied it to $e^{-|t|^p}$`],
          },
        },
      ],
    },

    condexp: {
      guide: {
        ideas: [
          R`Let $X\in L^1$ and let $\mathcal G\subset\mathcal F$ be a $\sigma$-field. $E[X|\mathcal G]$ is the a.s. unique $\mathcal G$-measurable $Y\in L^1$ with $E[Y;A]=E[X;A]$ for all $A\in\mathcal G$.`,
          R`**Rules.** Tower: $E\big[E[X|\mathcal G]\,\big|\,\mathcal H\big]=E[X|\mathcal H]$ if $\mathcal H\subset\mathcal G$. Taking out what is known: $E[ZX|\mathcal G]=ZE[X|\mathcal G]$ if $Z$ is $\mathcal G$-measurable and $X,ZX\in L^1$. If $X$ is independent of $\mathcal G$, $E[X|\mathcal G]=EX$.`,
          R`**Projection.** If $X\in L^2$, $E[X|\mathcal G]$ is the orthogonal projection of $X$ onto the $\mathcal G$-measurable functions in $L^2$. It minimises $E(X-Y)^2$.`,
          R`**Jensen.** If $\phi$ is convex and $X,\phi(X)\in L^1$, then $\phi(E[X|\mathcal G])\le E[\phi(X)|\mathcal G]$. So $\|E[X|\mathcal G]\|_p\le\|X\|_p$ for $p\ge1$.`,
          R`**Variance.** $\operatorname{Var}X=E\operatorname{Var}(X|\mathcal G)+\operatorname{Var}E[X|\mathcal G]$.`,
        ],
        approach: [
          R`If $\mathcal G$ comes from a partition, average $X$ over each piece.`,
          R`With a joint density: $E[g(Y)|X=x]=\dfrac{\int g(y)f(x,y)\,dy}{\int f(x,y)\,dy}$.`,
          R`For jointly normal variables: $E[Y|X]=\mu_Y+\frac{\operatorname{Cov}(X,Y)}{\operatorname{Var}X}(X-\mu_X)$, and the conditional variance is constant.`,
          R`Use symmetry: if $X_1,\dots,X_n$ are i.i.d., all $E[X_i|S_n]$ are equal and add up to $S_n$.`,
          R`To prove a formula, check measurability and the integrals over sets in $\mathcal G$.`,
        ],
        ex: {
          q: R`$X$ is uniform on $(-1,1)$. Find $E[X^3+X^2|X^2]$.`,
          s: [R`Given $X^2=s$, $X=\pm\sqrt s$, each with probability $\frac12$ by symmetry.`, R`The average of $X^3$ over the two values is $0$.`, R`$X^2$ is $\sigma(X^2)$-measurable.`],
          a: R`$X^2$`,
        },
        traps: [
          R`$E[X|\mathcal G]$ is a random variable, defined up to null sets.`,
          R`$E[X|Y]=EX$ does not imply that $X,Y$ are independent.`,
          R`The tower rule needs nested $\sigma$-fields. In general $E\big[E[X|\mathcal G]\big|\mathcal H\big]\ne E\big[E[X|\mathcal H]\big|\mathcal G\big]$.`,
        ],
        fig: (() => { const g = (x) => 0.4 + 1.6 * x * x - 0.5 * Math.sin(7 * x) * x, n = 4, S = []; for (let i = 0; i < n; i++) { const m = num.int(g, i / n, (i + 1) / n, 50) * n; S.push([i / n, m, (i + 1) / n, m, { c: 2, w: 3 }]); } return fig.plot({ x: [0, 1], y: [0, 2], h: 190, step: [0.25, 1], fns: [{ f: g, c: 1 }], segs: S, labels: [[0.55, 0.85, "X", { c: 1 }], [0.14, 0.72, "E[X|G]", { c: 2 }]], alt: "Conditional expectation as averaging over a partition" }); })(),
        figcap: R`On $[0,1]$ with Lebesgue measure and $\mathcal G$ generated by four intervals, $E[X|\mathcal G]$ replaces $X$ by its average over each interval.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 5), b = r.int(1, 5), k = r.int(1, 2), x1 = b === 1 ? "x" : b + "x";
          return {
            q: R`$(X,Y)$ has density proportional to $${x1}+${c1(a)}y$ on $0<x<1$, $0<y<1$. Find $E[Y${k === 2 ? "^2" : ""}\,|\,X=x]$.`, a: k === 1 ? `(3*${b}*x+2*${a})/(6*${b}*x+3*${a})` : `(4*${b}*x+3*${a})/(12*${b}*x+6*${a})`, in: "x", dom: "pos", at: [0.2, 0.5, 0.8], v: (x) => num.int((y) => y ** k * (b * x + a * y), 0, 1) / num.int((y) => b * x + a * y, 0, 1),
            show: k === 1 ? `$\\dfrac{${3 * b}x+${2 * a}}{${6 * b}x+${3 * a}}$` : `$\\dfrac{${4 * b}x+${3 * a}}{${12 * b}x+${6 * a}}$`,
            why: [R`The normalising constant cancels: $E[Y${k === 2 ? "^2" : ""}|X=x]=\dfrac{\int_0^1y${k === 2 ? "^2" : ""}(${x1}+${c1(a)}y)dy}{\int_0^1(${x1}+${c1(a)}y)dy}$.`, k === 1 ? R`$=\dfrac{\frac{${x1}}2+\frac{${a}}3}{${x1}+\frac{${a}}2}$.` : R`$=\dfrac{\frac{${x1}}3+\frac{${a}}4}{${x1}+\frac{${a}}2}$.`, k === 1 ? R`Multiply by $6$: $\dfrac{${3 * b}x+${2 * a}}{${6 * b}x+${3 * a}}$.` : R`Multiply by $12$: $\dfrac{${4 * b}x+${3 * a}}{${12 * b}x+${6 * a}}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), n = r.int(2, 12), s = a + b, p = a / s, w = (k) => f.binom(n, k) * p ** k * (1 - p) ** (n - k), P = (l, k) => { let x = Math.exp(-l); for (let i = 1; i <= k; i++) x *= l / i; return x; }, W = (k) => P(a, k) * P(b, n - k), Z = num.sum(W, 0, n), m = num.sum((k) => k * W(k), 0, n) / Z;
          return {
            q: R`$M,N$ are independent Poisson variables with parameters ${a} and ${b}. Find $E[M|M+N=${n}]$ and $\operatorname{Var}(M|M+N=${n})$.`, a: [f.fr(n * a, s), f.fr(n * a * b, s * s)], labels: ["E", R`\operatorname{Var}`], v: [m, num.sum((k) => (k - m) ** 2 * W(k), 0, n) / Z],
            hint: R`What is the conditional law of $M$ given the sum?`,
            why: [R`$P(M=k|M+N=${n})$ is proportional to $\frac{${a}^k}{k!}\cdot\frac{${b}^{${n}-k}}{(${n}-k)!}$, which is proportional to $\binom{${n}}k${a}^k${b}^{${n}-k}$.`, R`So it is binomial with ${n} trials and success probability $\frac{${a}}{${s}}$.`, R`The mean is $${n}\cdot${f.frac(a, s)}=${f.frac(n * a, s)}$ and the variance is $${n}\cdot${f.frac(a, s)}\cdot${f.frac(b, s)}=${f.frac(n * a * b, s * s)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), c = r.nz(-4, 4), b = Math.floor((c * c) / a) + r.int(1, 5), m = r.int(-3, 3), n = r.int(-3, 3), x = m + r.nz(-3, 3), N = n * a + c * (x - m);
          return {
            q: R`$(X,Y)$ is normal with $EX=${m}$, $EY=${n}$, $\operatorname{Var}X=${a}$, $\operatorname{Var}Y=${b}$, $\operatorname{Cov}(X,Y)=${c}$. Find $E[Y|X=${x}]$ and $\operatorname{Var}(Y|X)$.`, a: [f.fr(N, a), f.fr(a * b - c * c, a)], labels: [R`E[Y|X=${x}]`, R`\operatorname{Var}(Y|X)`],
            v: (() => { const d = a * b - c * c, g = (y) => Math.exp(-(b * (x - m) ** 2 - 2 * c * (x - m) * (y - n) + a * (y - n) ** 2) / (2 * d)), M = n + (c / a) * (x - m), h = 12 * Math.sqrt(d / a), Z = num.int(g, M - h, M + h), e = num.int((y) => y * g(y), M - h, M + h) / Z; return [e, num.int((y) => (y - e) ** 2 * g(y), M - h, M + h) / Z]; })(),
            hint: R`$Y-\beta X$ is independent of $X$ for the right $\beta$.`,
            why: [R`With $\beta=\frac{\operatorname{Cov}(X,Y)}{\operatorname{Var}X}=${f.frac(c, a)}$, $Y-\beta X$ is uncorrelated with $X$. They are jointly normal, so they are independent.`, R`$E[Y|X=${x}]=${n}${c < 0 ? "-" : "+"}${f.frac(Math.abs(c), a)}\cdot(${x}${f.sg(-m)})=${f.frac(N, a)}$.`.replace(" + 0)", ")"), R`$\operatorname{Var}(Y|X)=\operatorname{Var}(Y-\beta X)=${b}-\frac{${c * c}}{${a}}=${f.frac(a * b - c * c, a)}$, the same for every $x$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9), b = r.nz(-(a - 1), a - 1), k = r.pick([1, 3]), N = f.frac(Math.abs(b), a), T = k === 1 ? "t^2" : "t^4";
          return {
            lv: 2, q: R`$X$ has density $\frac1{${2 * a}}(${f.lc([a, b], ["", "x"])})$ on $(-1,1)$. Find $E[X${k === 3 ? "^3" : ""}\,|\,|X|=t]$ for $0<t<1$.`, a: `${f.fr(b, a)}*${T}`, in: "t", dom: "pos", at: [0.2, 0.5, 0.8], v: (t) => { const g = (x) => (a + b * x) / (2 * a); return (t ** k * g(t) + (-t) ** k * g(-t)) / (g(t) + g(-t)); },
            hint: R`Given $|X|=t$, $X$ is $t$ or $-t$. Find the weights.`,
            why: [R`The weights of $t$ and $-t$ are proportional to the density there: $${a}${f.sg(b)}t$ and $${a}${f.sg(-b)}t$.`.replace(/([+-]) 1t/g, "$1 t"), R`So the conditional mean is $\dfrac{t${k === 3 ? "^3" : ""}\big[(${a}${f.sg(b)}t)-(${a}${f.sg(-b)}t)\big]}{${2 * a}}$.`.replace(/([+-]) 1t/g, "$1 t"), R`This equals $${b < 0 ? "-" : ""}${N}${T}$. It is $0$ only for a symmetric density.`],
          };
        },
        (r) => {
          const l = r.int(1, 9), a = r.int(1, 6), T = r.bool();
          const E2 = T ? [2, a * a] : [a * a, 3], m = T ? [1, a] : [a, 2], L = 60;
          const ex = T ? half((x) => x * a * Math.exp(-a * x)) : num.int((x) => x / a, 0, a), ev = T ? half((x) => (x - 1 / a) ** 2 * a * Math.exp(-a * x)) : num.int((x) => (x - a / 2) ** 2 / a, 0, a);
          const pm = []; let q = Math.exp(-l); for (let k = 0; k <= L; k++) { pm.push(q); q *= l / (k + 1); } const mu = pm.reduce((s, p, k) => s + p * k * ex, 0);
          return {
            lv: 2, q: R`$N$ is Poisson with parameter ${l}, and $X_i$ are i.i.d. ${T ? `exponential with rate ${a}` : R`uniform on $(0,${a})$`}, independent of $N$. Let $S=X_1+\dots+X_N$. Find $ES$ and $\operatorname{Var}S$.`, a: [f.fr(l * m[0], m[1]), f.fr(l * E2[0], E2[1])], labels: ["ES", R`\operatorname{Var}S`], v: [mu, pm.reduce((s, p, k) => s + p * (k * ev + (k * ex - mu) ** 2), 0)],
            hint: R`Condition on $N$.`,
            why: [R`$E[S|N]=N\cdot${f.frac(...m)}$, so $ES=${l}\cdot${f.frac(...m)}=${f.frac(l * m[0], m[1])}$.`, R`$\operatorname{Var}S=E[N]\operatorname{Var}X+\operatorname{Var}(N)(EX)^2$. For a Poisson $N$ both $E N$ and $\operatorname{Var}N$ are ${l}, so this is $${l}\,EX^2$.`, R`$EX^2=${f.frac(...E2)}$, and $\operatorname{Var}S=${f.frac(l * E2[0], E2[1])}$.`],
          };
        },
        {
          lv: 2, q: R`Let $X\in L^2$ and let $\mathcal G,\mathcal H$ be sub-$\sigma$-fields. Which are always true (a.s.)?`,
          multi: [[R`$E\big[(X-E[X|\mathcal G])^2\big]\le E\big[(X-Y)^2\big]$ for every $\mathcal G$-measurable $Y\in L^2$`, true], [R`$\operatorname{Var}E[X|\mathcal G]\le\operatorname{Var}X$`, true], [R`If $\mathcal G\subset\mathcal H$, then $E\big[E[X|\mathcal G]\big|\mathcal H\big]=E[X|\mathcal G]$`, true], [R`$E\big[E[X|\mathcal G]\big|\mathcal H\big]=E\big[X\big|\mathcal G\cap\mathcal H\big]$`, false], [R`If $E[X|\mathcal G]=EX$, then $X$ is independent of $\mathcal G$`, false]],
          hint: R`To find counterexamples, try small finite probability spaces.`,
          why: [R`Minimality is the projection property, and the variance bound follows from the variance formula. If $\mathcal G\subset\mathcal H$, $E[X|\mathcal G]$ is already $\mathcal H$-measurable.`, R`$\mathcal G\cap\mathcal H$: alternating projections only converge to the projection onto the intersection. One step is not enough in general.`, R`Not independent: $X=\varepsilon|Z|$ with $\varepsilon$ a fair sign independent of $Z$ has $E[X|Z]=0$, but $|X|=|Z|$.`],
        },
        {
          lv: 2, q: R`$X,Y$ are i.i.d. and integrable. Which formula for $E[X|X+Y]$ is right, and why?`,
          mc: [R`$\frac{X+Y}2$, since $(X,X+Y)$ and $(Y,X+Y)$ have the same law`, R`$EX$, since $X$ and $Y$ are independent`, R`$X+Y-EY$, since $Y$ can be replaced by its mean`, R`$X$, since $X$ is known once $X+Y$ is known`],
          hint: R`What is $E[X|X+Y]+E[Y|X+Y]$?`,
          why: [R`For $A=\{X+Y\in B\}$, $E[X;A]=E[Y;A]$ by exchanging $X$ and $Y$. So $E[X|X+Y]=E[Y|X+Y]$.`, R`The two add up to $E[X+Y|X+Y]=X+Y$, so each is half of it.`, R`$X$ is independent of $Y$ but not of $X+Y$, so conditioning does change the mean.`],
        },
        {
          lv: 2, q: R`Order the construction of $E[X|\mathcal G]$ for $X\in L^1$, $X\ge0$, from the Radon-Nikodym theorem.`,
          order: [R`For $A\in\mathcal G$ let $\nu(A)=E[X;A]$. By monotone convergence this is a measure on $\mathcal G$, and it is finite.`, R`If $A\in\mathcal G$ has $P(A)=0$, then $\nu(A)=0$. So $\nu\ll P$ on $(\Omega,\mathcal G)$.`, R`The Radon-Nikodym theorem on $(\Omega,\mathcal G)$ then gives a $\mathcal G$-measurable $Y\ge0$ with $\nu(A)=\int_AY\,dP$ for all $A\in\mathcal G$.`, R`This $Y$ has both defining properties, and $EY=\nu(\Omega)=EX<\infty$.`, R`If $Y'$ is another such function, then $A=\{Y>Y'\}\in\mathcal G$ has $E[Y-Y';A]=0$, so $P(A)=0$. By symmetry $Y=Y'$ a.s.`],
          hint: R`Define a measure, check absolute continuity, take its density, then check uniqueness.`,
          why: [R`The density must be taken with respect to $P$ restricted to $\mathcal G$. On $\mathcal F$ the density would just be $X$.`],
        },
        {
          lv: 3, q: R`Let $X\in L^2$, $\mathcal G$ a sub-$\sigma$-field and $Y=E[X|\mathcal G]$. Prove that $EY^2=EX^2$ implies $X=Y$ a.s.`,
          proof: {
            model: [R`By conditional Jensen $Y^2\le E[X^2|\mathcal G]$, so $Y\in L^2$ and $XY\in L^1$.`, R`$Y$ is $\mathcal G$-measurable, so $E[XY|\mathcal G]=Y\,E[X|\mathcal G]=Y^2$.`, R`Taking expectations, $E[XY]=E[Y^2]$.`, R`Then $E(X-Y)^2=EX^2-2E[XY]+EY^2=EX^2-EY^2$.`, R`By assumption this is $0$, so $X=Y$ a.s. In particular $X$ is a.s. equal to a $\mathcal G$-measurable variable.`],
            rubric: [R`Checked $Y\in L^2$, so that $XY$ is integrable`, R`Took out the $\mathcal G$-measurable factor`, R`Obtained $E(X-Y)^2=EX^2-EY^2$`, R`Concluded equality a.s.`],
          },
        },
        {
          lv: 3, q: R`Prove from the definition: if $X\in L^1$, $Z$ is bounded and $\mathcal G$-measurable, then $E[ZX|\mathcal G]=Z\,E[X|\mathcal G]$ a.s.`,
          proof: {
            model: [R`Let $Y=E[X|\mathcal G]$. $ZY$ is $\mathcal G$-measurable and integrable, since $Z$ is bounded. We must show $E[ZY;A]=E[ZX;A]$ for all $A\in\mathcal G$.`, R`**$Z=1_B$, $B\in\mathcal G$:** $E[1_BY;A]=E[Y;A\cap B]=E[X;A\cap B]=E[1_BX;A]$, because $A\cap B\in\mathcal G$.`, R`**$Z$ simple:** by linearity.`, R`**$Z$ bounded:** choose simple $\mathcal G$-measurable $Z_n\to Z$ with $|Z_n|\le\|Z\|_\infty$. Then $|Z_nX|\le\|Z\|_\infty|X|$ and $|Z_nY|\le\|Z\|_\infty|Y|$ are dominated by integrable functions.`, R`By dominated convergence both sides of $E[Z_nY;A]=E[Z_nX;A]$ converge, which gives the identity for $Z$. So $ZY$ satisfies the definition of $E[ZX|\mathcal G]$.`],
            rubric: [R`Stated the two properties to be checked`, R`Did indicators, using $A\cap B\in\mathcal G$`, R`Extended by linearity`, R`Passed to the limit with a dominating function on both sides`],
          },
        },
      ],
    },

    martingale: {
      guide: {
        ideas: [
          R`$(M_n)$ is a **martingale** for the filtration $(\mathcal F_n)$ if $M_n$ is $\mathcal F_n$-measurable, $M_n\in L^1$ and $E[M_{n+1}|\mathcal F_n]=M_n$. With $\ge$ it is a submartingale, with $\le$ a supermartingale.`,
          R`If $M$ is a martingale, $\phi$ is convex and $\phi(M_n)\in L^1$, then $\phi(M_n)$ is a submartingale.`,
          R`**Transform.** If $H_n$ is bounded and predictable ($\mathcal F_{n-1}$-measurable), then $(H\cdot M)_n=\sum_{k\le n}H_k(M_k-M_{k-1})$ is a martingale. No bounded betting strategy beats a fair game in finite time.`,
          R`**Doob decomposition.** Every submartingale is uniquely $X_n=M_n+A_n$, with $M$ a martingale and $A$ predictable, increasing, $A_0=0$. $A_n=\sum_{k\le n}E[X_k-X_{k-1}|\mathcal F_{k-1}]$.`,
          R`**Doob's inequalities.** For a submartingale $X$ and $\lambda>0$: $\lambda P(\max_{k\le n}X_k\ge\lambda)\le E X_n^+$. For a martingale and $p>1$: $\big\|\max_{k\le n}|M_k|\big\|_p\le\frac p{p-1}\|M_n\|_p$.`,
        ],
        approach: [
          R`Write $M_{n+1}$ in terms of $M_n$ and the new randomness, then take out what is $\mathcal F_n$-measurable.`,
          R`For a walk with steps $\xi$: $S_n-nE\xi$; $S_n^2-n\operatorname{Var}\xi$ if $E\xi=0$; and $\dfrac{e^{\theta S_n}}{(E e^{\theta\xi})^n}$ are martingales.`,
          R`To find a martingale of the form $g(S_n,n)$, set the one-step change to $0$ and solve for the coefficients.`,
          R`Increments are orthogonal in $L^2$: $EM_n^2=EM_0^2+\sum E(M_k-M_{k-1})^2$.`,
        ],
        ex: {
          q: R`$\xi_i$ are i.i.d. with mean $0$ and variance $\sigma^2$. Show that $S_n^2-n\sigma^2$ is a martingale.`,
          s: [R`$S_{n+1}^2=S_n^2+2S_n\xi_{n+1}+\xi_{n+1}^2$.`, R`$E[S_{n+1}^2|\mathcal F_n]=S_n^2+2S_n\cdot0+\sigma^2$.`, R`Subtract $(n+1)\sigma^2$ on both sides.`],
          a: R`$E[S_{n+1}^2-(n+1)\sigma^2|\mathcal F_n]=S_n^2-n\sigma^2$`,
        },
        traps: [
          R`$EM_n=EM_0$ for all $n$ does not make $M$ a martingale.`,
          R`A bet $H_n$ may use only the past up to $n-1$, not the outcome at $n$.`,
          R`Doob's $L^p$ inequality fails for $p=1$.`,
        ],
        fig: fig.draw(330, 170, [[40, 85, 160, 45], [40, 85, 160, 125], [160, 45, 290, 20], [160, 45, 290, 68], [160, 125, 290, 102], [160, 125, 290, 150]].map(([x, y, u, v]) => P.line(x + 14, y + (v - y) * 0.1, u - 14, v - (v - y) * 0.1, { c: 1, w: 2 })).concat([[40, 85, "4"], [160, 45, "6"], [160, 125, "2"], [290, 20, "9"], [290, 68, "3"], [290, 102, "4"], [290, 150, "0"]].map(([x, y, s]) => P.text(x, y, s, { size: 16 }))), "Two steps of a martingale"),
        figcap: R`Two steps of a martingale with fair coin moves. Each value is the average of its two successors.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 6), N = a * (a + 1), b = r.int(1, 4);
          return {
            q: R`$\xi_i$ are i.i.d. uniform on $\{-${a},\dots,${a}\}$ and $S_n=\xi_1+\dots+\xi_n$. For which $c$ is $${c1(b)}S_n^2-cn$ a martingale?`, a: f.fr(b * N, 3), v: (b * num.sum((i) => i * i, -a, a)) / (2 * a + 1),
            why: [R`$E[S_{n+1}^2|\mathcal F_n]=S_n^2+2S_nE\xi+E\xi^2=S_n^2+E\xi^2$.`, R`So $c=${c1(b)}E\xi^2$, with $E\xi^2=\frac{2(1^2+\dots+${a}^2)}{${2 * a + 1}}=${f.frac(N, 3)}$.`, R`$c=${f.frac(b * N, 3)}$.`],
          };
        },
        (r) => {
          const q = r.int(3, 9); let p = r.int(1, q - 1); if (2 * p === q) p = p + 1; const k = r.int(1, 2), j = q - p;
          const T = k === 2 && Number.isInteger(Math.sqrt(p)) && Number.isInteger(Math.sqrt(j));
          return {
            lv: 2, q: R`A walk $S_n$ has independent steps $+${k}$ with probability $${f.frac(p, q)}$ and $-${k}$ with probability $${f.frac(j, q)}$. Find the $r>0$, $r\ne1$, for which $r^{S_n}$ is a martingale.`, a: k === 1 ? f.fr(j, p) : T ? f.fr(Math.sqrt(j), Math.sqrt(p)) : `sqrt(${f.fr(j, p)})`, v: (() => { let a = Math.sqrt(j / p), b = j > p ? 1000 : 1e-6; for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (p * m + j / m < q) a = m; else b = m; } return a ** (1 / k); })(),
            hint: R`You need $E\,r^\xi=1$ for one step $\xi$.`,
            why: [R`$E[r^{S_{n+1}}|\mathcal F_n]=r^{S_n}E\,r^\xi$, so we need $${f.frac(p, q)}r${k === 2 ? "^2" : ""}+${f.frac(j, q)}r^{-${k}}=1$.`, R`With $x=r${k === 2 ? "^2" : ""}$: $${c1(p)}x^2-${q}x+${j}=0$, that is, $(x-1)(${c1(p)}x-${j})=0$.`, R`So $${k === 2 ? "r^2" : "r"}=${f.frac(j, p)}$${k === 2 ? ", and we take the positive root" : ""}.`],
          };
        },
        (r) => {
          const k = r.int(1, 7), A = -6 * k * k, B = 3 * k ** 4, C = 2 * k ** 4;
          const ok = [2, 3].every((n) => [0, 1, 5].every((s) => { const m = (S, N) => S ** 4 + A * N * S * S + B * N * N + C * N; return Math.abs((m(s + k, n + 1) + m(s - k, n + 1)) / 2 - m(s, n)) < 1e-6 * k ** 4 * 1000; }));
          return {
            lv: 3, q: R`$S_n$ is a walk with independent steps $\pm${k}$, each with probability $\frac12$. Find $a,b,c$ such that $S_n^4+a\,nS_n^2+b\,n^2+c\,n$ is a martingale.`, a: [A, B, C], labels: ["a", "b", "c"], v: ok ? [A, B, C] : [NaN, NaN, NaN],
            hint: R`Compute $E[S_{n+1}^4|\mathcal F_n]$ and set the one-step change to $0$ for all $S_n$ and $n$.`,
            why: [R`$E[S_{n+1}^4|\mathcal F_n]=S_n^4+${6 * k * k}S_n^2+${k ** 4}$ and $E[S_{n+1}^2|\mathcal F_n]=S_n^2+${k * k}$.`, R`The one-step change is $(${6 * k * k}+a)S_n^2+${k ** 4}+${c1(k * k)}a(n+1)+b(2n+1)+c$.`, R`The coefficient of $S_n^2$ gives $a=${A}$, that of $n$ gives $2b=-${c1(k * k)}a$, so $b=${B}$, and the rest gives $c=-${k ** 4}-${c1(k * k)}a-b=${C}$.`],
          };
        },
        (r) => {
          const n = r.int(3, 11); let N = 0, D = 4 ** Math.floor((n - 1) / 2); for (let k = 0; 2 * k < n; k++) N += (f.binom(2 * k, k) * D) / 4 ** k;
          return {
            lv: 3, q: R`$S_n$ is the simple symmetric random walk from $0$. Let $|S_n|=M_n+A_n$ be the Doob decomposition of $|S_n|$. Find $EA_{${n}}$.`, a: f.fr(N, D), v: num.sum((k) => (Math.abs(2 * k - n) * f.binom(n, k)) / 2 ** n, 0, n),
            hint: R`Compute $E\big[|S_{k+1}|-|S_k|\,\big|\,\mathcal F_k\big]$ when $S_k\ne0$ and when $S_k=0$.`,
            why: [R`If $S_k\ne0$, $|S|$ moves up or down by $1$ with equal probability. If $S_k=0$, it goes up by $1$. So $A_n=\#\{k<n:S_k=0\}$.`, R`$EA_{${n}}=\sum_{2j<${n}}P(S_{2j}=0)=\sum_{2j<${n}}\binom{2j}j4^{-j}$.`, R`This equals $${f.frac(N, D)}$, which is also $E|S_{${n}}|$.`],
          };
        },
        (r) => {
          const n = r.int(3, 9), a = r.int(1, 4), b = r.int(-4, 4), V = (a * a * n * (n - 1)) / 2 + b * b * n;
          return {
            lv: 2, q: R`$S_n$ is the simple symmetric random walk from $0$. At time $k$ a gambler bets $H_k=${f.lc([a, b], ["S_{k-1}", ""])}$ on the step $\xi_k$. Find the variance of the gain $\sum_{k\le${n}}H_k\xi_k$.`, a: V, v: paths(n, (x) => { let s = 0, g = 0; for (const e of x) { g += (a * s + b) * e; s += e; } return g * g; }),
            hint: R`The gain is a martingale, and its increments are orthogonal.`,
            why: [R`The gain has mean $0$, and its variance is $\sum_{k\le${n}}E[H_k^2\xi_k^2]=\sum E H_k^2$.`, R`$EH_k^2=${c1(a * a)}E S_{k-1}^2+${b * b}=${c1(a * a)}(k-1)+${b * b}$, since $ES_{k-1}=0$.`, R`Sum over $k=1,\dots,${n}$: $${c1(a * a)}${a === 1 ? "" : R`\cdot`}${(n * (n - 1)) / 2}+${b * b * n}=${V}$.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`S_n^2`, 1, R`$E[S_{n+1}^2|\mathcal F_n]=S_n^2+1$.`],
            [R`\min(S_n,5)`, 2, R`$\min(x,5)$ is concave, so the conditional mean is at most the current value, and strictly less when $S_n=5$.`],
            [R`S_n^3-3nS_n`, 0, R`$E[S_{n+1}^3|\mathcal F_n]=S_n^3+3S_n$, and $3(n+1)S_n-3nS_n=3S_n$ cancels it.`],
            [R`S_n^3`, 3, R`$E[S_{n+1}^3|\mathcal F_n]=S_n^3+3S_n$, which is above $S_n^3$ if $S_n>0$ and below it if $S_n<0$.`],
            [R`\max_{k\le n}S_k`, 1, R`It never decreases, and it increases with positive probability when $S_n$ is at its maximum.`],
            [R`\dfrac{2^{S_n}4^n}{5^n}`, 0, R`$E\,2^\xi=\frac12\big(2+\frac12\big)=\frac54$, and the factor $\frac45$ cancels it.`],
            [R`(-1)^nS_n`, 3, R`$E[(-1)^{n+1}S_{n+1}|\mathcal F_n]=-(-1)^nS_n$, which is smaller or larger than $(-1)^nS_n$ depending on its sign.`],
            [R`-|S_n|`, 2, R`$|S_n|$ is a submartingale (a convex function of a martingale), and it is not a martingale at $S_n=0$.`],
            [R`(-1)^{S_n}`, 3, R`It changes sign at every step, so from $1$ it goes to $-1$ and from $-1$ to $1$.`],
          ]);
          return { q: R`$S_n$ is the simple symmetric random walk. What is $${C[0]}$?`, mc: [R`A martingale`, R`A submartingale but not a martingale`, R`A supermartingale but not a martingale`, R`None of these`], keep: true, ans: C[1], hint: R`Compute the conditional mean one step ahead and compare.`, why: [C[2]] };
        },
        {
          lv: 2, q: R`Let $(M_n)$ be a martingale. Which statements are always true?`,
          multi: [[R`$E[M_n|\mathcal F_m]=M_m$ for all $m\le n$`, true], [R`$E|M_n|$ is nondecreasing in $n$`, true], [R`If $M_n\in L^2$, then $E[(M_n-M_m)M_m]=0$ for $m\le n$`, true], [R`The increments $M_n-M_{n-1}$ are independent`, false], [R`If $M$ is predictable ($M_n$ is $\mathcal F_{n-1}$-measurable for $n\ge1$), $M$ can still be non-constant in $n$`, false]],
          hint: R`For predictable $M$, compute $E[M_n|\mathcal F_{n-1}]$ in two ways.`,
          why: [R`$E[M_n|\mathcal F_m]=M_m$ is the tower rule, $E|M_n|$ grows by Jensen, and $E[(M_n-M_m)M_m]=0$ by taking out $M_m$.`, R`Increments are orthogonal in $L^2$, not independent: with fair independent signs $\xi_k$, take $M_2-M_1=\xi_21_{\xi_1=1}$ and $M_1=\xi_1$.`, R`If $M_n$ is $\mathcal F_{n-1}$-measurable, $M_n=E[M_n|\mathcal F_{n-1}]=M_{n-1}$.`],
        },
        {
          lv: 2, q: R`Let $X\ge0$ be a submartingale and $\lambda>0$. Order the proof of $\lambda P(\max_{k\le n}X_k\ge\lambda)\le EX_n$.`,
          order: [R`Let $A_k=\{X_k\ge\lambda,\ X_j<\lambda\text{ for }j<k\}$ be the event that $\lambda$ is first reached at time $k$.`, R`These events are disjoint with union $\{\max_{k\le n}X_k\ge\lambda\}$, and $A_k\in\mathcal F_k$.`, R`By the last membership and the submartingale property, $E[X_n;A_k]\ge E[X_k;A_k]$.`, R`Since $X_k\ge\lambda$ on $A_k$, the right side is at least $\lambda P(A_k)$.`, R`Sum these bounds over $k\le n$ and use $X_n\ge0$ outside the union: $EX_n\ge\lambda P(\max_{k\le n}X_k\ge\lambda)$.`],
          hint: R`Split by the first time the level is reached.`,
          why: [R`Kolmogorov's maximal inequality is this result for $X_n=S_n^2$.`],
        },
        {
          lv: 3, q: R`Prove that every submartingale $(X_n)_{n\ge0}$ can be written uniquely (a.s.) as $X_n=M_n+A_n$, with $M$ a martingale and $A$ predictable with $A_0=0$. Show that $A$ is nondecreasing.`,
          proof: {
            model: [R`**Existence.** Let $A_0=0$ and $A_n=\sum_{k=1}^nE[X_k-X_{k-1}|\mathcal F_{k-1}]$. It is in $L^1$ and $\mathcal F_{n-1}$-measurable. Each term is $\ge0$ by the submartingale property, so $A$ is nondecreasing.`, R`Let $M_n=X_n-A_n$. It is adapted and integrable, and $E[M_n-M_{n-1}|\mathcal F_{n-1}]=E[X_n-X_{n-1}|\mathcal F_{n-1}]-(A_n-A_{n-1})=0$. So $M$ is a martingale.`, R`**Uniqueness.** Let $X=M+A=M'+A'$ be two such decompositions. Then $D_n=M_n-M'_n=A'_n-A_n$ is a martingale and is $\mathcal F_{n-1}$-measurable.`, R`So $D_n=E[D_n|\mathcal F_{n-1}]=D_{n-1}$ a.s. for every $n\ge1$.`, R`$D_0=A'_0-A_0=0$, so $D_n=0$ a.s. for all $n$.`],
            rubric: [R`Defined $A$ by the conditional increments`, R`Checked predictability and monotonicity of $A$`, R`Checked that $M$ is a martingale`, R`Showed that a predictable martingale is constant in time`, R`Used $A_0=A'_0=0$`],
          },
        },
      ],
    },

    stopping: {
      guide: {
        ideas: [
          R`$T$ is a **stopping time** if $\{T\le n\}\in\mathcal F_n$ for all $n$. If $M$ is a martingale, so is the stopped process $M_{n\wedge T}$.`,
          R`**Optional stopping.** $EM_T=EM_0$ holds if one of these is true: $T\le N$ for a constant $N$; $T<\infty$ a.s. and $|M_{n\wedge T}|\le K$ for all $n$; $ET<\infty$ and $|M_{n+1}-M_n|\le K$.`,
          R`**Convergence.** If $M$ is a martingale with $\sup_nE|M_n|<\infty$, then $M_n$ converges a.s. to a finite limit. In particular this holds for every $M\ge0$.`,
          R`**$L^1$ convergence.** For a martingale these are equivalent: $(M_n)$ is uniformly integrable; $M_n$ converges in $L^1$; $M_n=E[M_\infty|\mathcal F_n]$ for some $M_\infty\in L^1$. If $\sup\|M_n\|_p<\infty$ with $p>1$, $M_n$ converges a.s. and in $L^p$.`,
          R`**Levy.** If $X\in L^1$ and $\mathcal F_n\uparrow\mathcal F_\infty$, then $E[X|\mathcal F_n]\to E[X|\mathcal F_\infty]$ a.s. and in $L^1$.`,
        ],
        approach: [
          R`Choose the martingale that gives the wanted quantity: $S_n$ or $r^{S_n}$ for hitting probabilities, $S_n^2-n$ or $S_n-n\mu$ for expected times.`,
          R`Check a hypothesis of optional stopping. If it fails directly, stop at $n\wedge T$ and let $n\to\infty$.`,
          R`For the waiting time of a pattern, let a new gambler start at every toss and bet on the pattern. Compare total stakes with total winnings at time $T$.`,
          R`For convergence questions, first look for nonnegativity or an $L^1$ bound, then decide about uniform integrability.`,
        ],
        ex: {
          q: R`A fair coin is tossed until HTH appears. Find the expected number of tosses.`,
          s: [R`Before each toss a new gambler bets $1$ on H, then everything on T, then everything on H, at fair odds.`, R`At time $T$ the gambler who started at $T-2$ has $8$, and the one who started at $T$ has $2$. The others have $0$.`, R`The total stake is $T$. The game is fair with bounded increments and $ET<\infty$, so $ET=8+2$.`],
          a: R`$10$`,
        },
        traps: [
          R`The symmetric walk stopped on first hitting $1$ has $ES_T=1\ne0$. Here $ET=\infty$.`,
          R`Almost sure convergence of a martingale does not give $EM_\infty=EM_0$.`,
          R`The last visit to $0$ before time $10$ is not a stopping time.`,
        ],
        fig: (() => { const A = [0, 1, 0, -1, 0, 1, 2, 1, 2, 3, 2, 3, 4], B = [0, -1, 0, 1, 0, -1, -2, -1, -2, -3]; return fig.plot({ x: [0, 14], y: [-3.6, 4.6], h: 210, step: [2, 1], segs: steps(A, { c: 1, w: 2.4 }).concat(steps(B, { c: 2, w: 2.4 }), [[0, 4, 14, 4, { c: 0, dash: true }], [0, -3, 14, -3, { c: 0, dash: true }]]), pts: [[12, 4, "T", { c: 1, dy: -12, dx: 0 }], [9, -3, "T", { c: 2, dy: 14, dx: 0 }]], alt: "Random walk stopped at two barriers" }); })(),
        figcap: R`Two walks stopped at $4$ or $-3$. $ES_T=0$ gives $P(S_T=4)=\frac37$, and $E[S_T^2-T]=0$ gives $ET=12$.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 9), b = r.int(1, 9), V = ruin(b, a + b, 0.5);
          return {
            q: R`A symmetric simple random walk starts at $0$ and stops at $T$, when it first hits ${a} or $-${b}$. Find $P(S_T=${a})$ and $ET$.`, a: [f.fr(b, a + b), a * b], labels: [R`P(S_T=${a})`, "ET"], v: V,
            hint: R`Use the martingales $S_n$ and $S_n^2-n$.`,
            why: [R`$S_{n\wedge T}$ is bounded and $T<\infty$ a.s., so $0=ES_T=${c1(a)}p-${c1(b)}(1-p)$, and $p=${f.frac(b, a + b)}$.`, R`$E[S_{n\wedge T}^2]=E[n\wedge T]$. Let $n\to\infty$, with bounded convergence on the left and monotone convergence on the right: $ET=ES_T^2$.`, R`$ES_T^2=${a * a}\cdot${f.frac(b, a + b)}+${b * b}\cdot${f.frac(a, a + b)}=${a * b}$.`],
          };
        },
        (r) => {
          const k = r.pick([2, 3]), up = r.bool(), m = r.int(1, 4), b = m + r.int(1, 4), rho = up ? [1, k] : [k, 1], p = up ? k / (k + 1) : 1 / (k + 1);
          /* P = (1-rho^m)/(1-rho^b) */
          let N, D; if (up) { N = k ** (b - m) * (k ** m - 1); D = k ** b - 1; } else { N = k ** m - 1; D = k ** b - 1; }
          const s = up ? 1 : -1, tn = s * (k + 1) * (b * N - m * D), td = (k - 1) * D, V = ruin(m, b, p);
          return {
            lv: 2, q: R`A gambler with ${m} plays until reaching ${b} or $0$. Each round wins $1$ with probability $${up ? f.frac(k, k + 1) : f.frac(1, k + 1)}$ and loses $1$ otherwise. Find the probability of reaching ${b} and the expected number of rounds.`, a: [f.fr(N, D), f.fr(tn, td)], labels: ["P", "ET"], v: V,
            hint: R`Use the martingales $r^{S_n}$ with $r=\frac qp$, and $S_n-n(p-q)$.`,
            why: [R`$r=\frac qp=${f.frac(...rho)}$, and $r^{S_n}$ is a martingale that is bounded up to time $T$.`, R`$r^{${m}}=P\,r^{${b}}+(1-P)$, so $P=\frac{1-r^{${m}}}{1-r^{${b}}}=${f.frac(N, D)}$.`, R`$S_n-n(p-q)$ with $p-q=${f.frac(s * (k - 1), k + 1)}$ gives $ET=\frac{ES_T-${m}}{p-q}=\frac{${b}P-${m}}{p-q}=${f.frac(tn, td)}$.`],
          };
        },
        (r) => {
          const L = r.int(3, 5), w = Array.from({ length: L }, () => (r.bool() ? "H" : "T")).join(""), ov = []; for (let k = 1; k <= L; k++) if (w.slice(0, k) === w.slice(L - k)) ov.push(k);
          const E = ov.reduce((s, k) => s + 2 ** k, 0), nx = (s, c) => { let z = s + c; while (!w.startsWith(z)) z = z.slice(1); return z.length; };
          const A = [], u = []; for (let i = 0; i < L; i++) { const row = Array(L).fill(0); row[i] += 1; for (const c of "HT") { const j = nx(w.slice(0, i), c); if (j < L) row[j] -= 0.5; } A.push(row); u.push(1); }
          return {
            lv: 2, q: R`A fair coin is tossed until the pattern ${w} appears. Find the expected number of tosses.`, a: E, v: solve(A, u)[0],
            hint: R`Find every $k$ for which the first $k$ letters of the pattern equal its last $k$ letters.`,
            why: [R`At each toss a new gambler stakes $1$ and bets on the pattern at fair odds. At time $T$ the total stake is $T$.`, R`A gambler still holds money iff the last $k$ letters of ${w} equal its first $k$ letters. This is so for $k=${ov.join(", ")}$, and that gambler has $2^k$.`, R`Optional stopping gives $ET=${ov.map((k) => `2^{${k}}`).join("+")}=${E}$.`],
          };
        },
        (r) => {
          const q = r.int(3, 9), p = r.int(1, Math.ceil(q / 2) - 1), k = r.int(1, 4), j = q - p;
          return {
            lv: 2, q: R`A walk from $0$ has steps $+1$ with probability $${f.frac(p, q)}$ and $-1$ with probability $${f.frac(j, q)}$. Find $P\big(\sup_nS_n\ge${k}\big)$.`, a: f.fr(p ** k, j ** k), v: (() => { let h = 0; for (let i = 0; i < 5000; i++) h = p / q + (j / q) * h * h; return h ** k; })(), // h = P(ever reach +1)
            hint: R`$r^{S_n}$ with $r=\frac qp$ is a martingale. Let $T$ be the hitting time of ${k}, and use $S_n\to-\infty$.`,
            why: [R`$M_n=r^{S_n}$ with $r=${f.frac(j, p)}>1$ is a martingale. Up to the hitting time $T$ of ${k} it lies in $(0,r^{${k}}]$.`, R`On $\{T=\infty\}$, $S_n\to-\infty$ by the strong law, so $M_{n\wedge T}\to0$.`, R`Bounded convergence: $1=r^{${k}}P(T<\infty)$, so $P=\big(${f.frac(p, j)}\big)^{${k}}=${f.frac(p ** k, j ** k)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), s = a + b, B = (f.fact(a - 1) * f.fact(b - 1)) / f.fact(s - 1);
          return {
            lv: 3, q: R`An urn starts with ${a} red and ${b} blue ball${b > 1 ? "s" : ""}. Repeatedly draw a ball at random and put it back with one more of the same colour. The fraction of red converges a.s. to $M_\infty$. Find $EM_\infty$ and $\operatorname{Var}M_\infty$.`, a: [f.fr(a, s), f.fr(a * b, s * s * (s + 1))], labels: [R`EM_\infty`, R`\operatorname{Var}M_\infty`], v: (() => { const g = (x) => (x ** (a - 1) * (1 - x) ** (b - 1)) / B, m = num.int((x) => x * g(x), 0, 1); return [m, num.int((x) => (x - m) ** 2 * g(x), 0, 1)]; })(),
            hint: R`The fraction is a bounded martingale. $E[R_n(R_n+1)]$, with $R_n$ the number of red balls, also leads to a martingale.`,
            why: [R`If there are $R$ red among $N$, the mean of the next fraction is $\frac RN\cdot\frac{R+1}{N+1}+\frac{N-R}N\cdot\frac R{N+1}=\frac RN$. A bounded martingale converges in $L^2$, so $EM_\infty=${f.frac(a, s)}$.`, R`Similarly $\frac{R(R+1)}{N(N+1)}$ is a bounded martingale, with limit $M_\infty^2$. So $EM_\infty^2=\frac{${a}\cdot${a + 1}}{${s}\cdot${s + 1}}=${f.frac(a * (a + 1), s * (s + 1))}$.`, R`The variance is $${f.frac(a * (a + 1), s * (s + 1))}-${f.frac(a * a, s * s)}=${f.frac(a * b, s * s * (s + 1))}$. (The limit law is Beta$(${a},${b})$.)`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`$M_n=\prod_{k\le n}Y_k$, with $Y_k$ i.i.d., equal to $\frac12$ or $\frac32$ with probability $\frac12$ each`, 1, R`$\frac1n\ln M_n\to E\ln Y<0$, so $M_n\to0$ a.s. But $EM_n=1$, so there is no $L^1$ convergence.`],
            [R`$M_n=E[X|\mathcal F_n]$ with $X\in L^1$`, 0, R`This is Levy's theorem. Such martingales are uniformly integrable.`],
            [R`$M_n=S_n$, the simple symmetric random walk`, 2, R`Each step changes the value by $1$, so $S_n$ cannot converge. Here $E|S_n|\to\infty$.`],
            [R`$M_n=\sum_{k\le n}\frac{\varepsilon_k}k$ with independent fair signs $\varepsilon_k$`, 0, R`$EM_n^2=\sum\frac1{k^2}$ is bounded, so $M_n$ converges a.s. and in $L^2$.`],
            [R`$M_n=S_{n\wedge T}$, the simple symmetric random walk from $0$ stopped on hitting $1$`, 1, R`$T<\infty$ a.s., so $M_n\to1$ a.s. But $EM_n=0$, so there is no $L^1$ convergence.`],
            [R`$M_n=\sum_{k\le n}\frac{\varepsilon_k}{\sqrt k}$ with independent fair signs $\varepsilon_k$`, 2, R`$\sum\frac1k=\infty$, so by the three-series theorem the series diverges a.s.`],
            [R`$M_n=2^n1_{U<2^{-n}}$, with $U$ uniform on $(0,1)$`, 1, R`For $U>0$, $M_n=0$ for all large $n$. But $EM_n=1$.`],
          ]);
          return { lv: 2, q: R`How does this martingale behave? ${C[0]}.`, mc: [R`It converges a.s. and in $L^1$`, R`It converges a.s. but not in $L^1$`, R`It does not converge a.s.`], keep: true, ans: C[1], hint: R`Find the a.s. limit if there is one, and compare its mean with $EM_n$.`, why: [C[2]] };
        },
        {
          lv: 2, q: R`$S_n$ is the simple symmetric random walk from $0$ and $T=\min\{n:S_n=1\}$. "Then $0=ES_T=1$." Which step fails?`,
          mc: [R`$T<\infty$ a.s., because the walk is recurrent`, R`$S_{n\wedge T}$ is a martingale, so $ES_{n\wedge T}=0$ for every $n$`, R`$S_{n\wedge T}\to S_T=1$ a.s. as $n\to\infty$`, R`So $ES_T=\lim ES_{n\wedge T}=0$`], keep: true, ans: 3,
          hint: R`Is there a dominating function for $S_{n\wedge T}$?`,
          why: [R`The limit and the expectation cannot be exchanged. $S_{n\wedge T}\le1$, but it is not bounded below and not uniformly integrable.`, R`It also follows that $ET=\infty$: the increments are bounded, so $ET<\infty$ would give $ES_T=0$.`],
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`A nonnegative martingale converges a.s.`, true], [R`If $M$ is a martingale and $T\le10$ is a stopping time, then $EM_T=EM_0$`, true], [R`If $S,T$ are stopping times, so are $\min(S,T)$, $\max(S,T)$ and $S+T$`, true], [R`If $M_n\to M_\infty$ a.s., then $EM_\infty=EM_0$`, false], [R`If $T$ is a stopping time, so is $T-1$ (for $T\ge1$)`, false]],
          hint: R`For $T-1$, take $T$ to be the first head. Can you stop one toss earlier?`,
          why: [R`A nonnegative martingale has $E|M_n|=EM_0$, so it is bounded in $L^1$. For bounded $T$, optional stopping always holds.`, R`$M_n=2^n1_{U<2^{-n}}$ tends to $0$ a.s. with $EM_n=1$.`, R`$\{T-1\le n\}=\{T\le n+1\}$ belongs to $\mathcal F_{n+1}$, but in general not to $\mathcal F_n$.`],
        },
        {
          lv: 3, q: R`Let $M$ be a martingale with $\sup E|M_n|=K<\infty$. Order the proof that $M_n$ converges a.s. to a finite limit.`,
          order: [R`For rationals $a<b$ let $U_n$ be the number of upcrossings of $[a,b]$ by time $n$. Betting $1$ from each time $M\le a$ until $M\ge b$ is a bounded predictable strategy $H$.`, R`The gain of this strategy satisfies $(H\cdot M)_n\ge(b-a)U_n-(M_n-a)^-$, where the last term bounds an unfinished bet.`, R`Taking expectations, and using $E(H\cdot M)_n=0$, gives $(b-a)EU_n\le E(M_n-a)^-\le K+|a|$.`, R`So the total number of upcrossings $U_\infty=\lim U_n$ has finite mean, by monotone convergence, and is a.s. finite.`, R`If $\liminf M_n<\limsup M_n$, some rational interval $[a,b]$ would be upcrossed infinitely often. By the last step this has probability $0$, so $M_n$ has a limit in $[-\infty,\infty]$.`, R`Fatou gives $E|\lim M_n|\le K$, so this limit is finite a.s.`],
          hint: R`Buy low, sell high: count upcrossings.`,
          why: [R`The fair game cannot be beaten, so the profit from upcrossings must be paid for by the last unfinished bet.`, R`Countably many rational pairs are enough, so the exceptional null sets can be combined.`],
        },
        {
          lv: 3, q: R`Let $M$ be a martingale with $|M_{n+1}-M_n|\le K$ for all $n$, and $T$ a stopping time with $ET<\infty$. Prove $EM_T=EM_0$.`,
          proof: {
            model: [R`$1_{\{k\le T\}}$ is $\mathcal F_{k-1}$-measurable, since its complement is $\{T\le k-1\}$. So $M_{n\wedge T}=M_0+\sum_{k\le n}1_{\{k\le T\}}(M_k-M_{k-1})$ is a martingale transform with bounded $H$, and $EM_{n\wedge T}=EM_0$.`, R`$ET<\infty$ implies $T<\infty$ a.s. So $M_{n\wedge T}\to M_T$ a.s. as $n\to\infty$.`, R`**Domination:** $|M_{n\wedge T}-M_0|\le\sum_{k\le n\wedge T}|M_k-M_{k-1}|\le KT$ for every $n$.`, R`$KT$ is integrable by assumption, and $M_0\in L^1$. So $|M_0|+KT$ is an integrable bound for all $M_{n\wedge T}$.`, R`By dominated convergence $EM_T=\lim_nEM_{n\wedge T}=EM_0$.`],
            rubric: [R`Showed the stopped process is a martingale, using predictability of $1_{\{k\le T\}}$`, R`Noted $T<\infty$ a.s. and the a.s. limit`, R`Found the dominating variable $|M_0|+KT$`, R`Applied dominated convergence`],
          },
        },
      ],
    },
  });
})();
