/* Real Analysis */
(function () {
  const { f, fig, num } = MQ, R = String.raw;
  /* select-all built from a pool of [statement, reason] pairs */
  const pool = (r, T, F, nT, nF) => {
    const a = r.sample(T, nT), b = r.sample(F, nF);
    return { multi: [...a.map((x) => [x[0], true]), ...b.map((x) => [x[0], false])], why: [...a, ...b].map((x) => x[1]) };
  };
  const bisect = (g, a, b) => { const s = Math.sign(g(a)); for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (Math.sign(g(m)) === s) a = m; else b = m; } return (a + b) / 2; };
  /* maximum of a function on [a,b]: grid, then refine */
  const maxOn = (g, a, b) => { let x = a, N = 4000; for (let k = 0; k < 4; k++) { let best = -Infinity, bx = a; for (let i = 0; i <= N; i++) { const t = a + ((b - a) * i) / N, v = g(t); if (v > best) { best = v; bx = t; } } x = bx; const h = (b - a) / N; a = Math.max(a, x - 2 * h); b = Math.min(b, x + 2 * h); } return g(x); };

  MQ.add("analysis", {
    /* ------------------------------------------------------------------ */
    reals: {
      guide: {
        ideas: [
          R`$s=\sup A$ means two things: $a\le s$ for all $a\in A$, and no smaller number is an upper bound.`,
          R`**Working form:** an upper bound $s$ of $A$ is $\sup A$ exactly when for every $\varepsilon>0$ some $a\in A$ has $a>s-\varepsilon$.`,
          R`**Completeness:** every nonempty subset of $\R$ that is bounded above has a supremum in $\R$. This fails in $\Q$, and it is what makes limits, the IVT and compactness work.`,
          R`**Consequences:** the Archimedean property ($\forall x\ \exists n\in\N,\ n>x$), density of $\Q$, and nested closed intervals $[a_1,b_1]\supseteq[a_2,b_2]\supseteq\cdots$ share a point.`,
        ],
        approach: [
          R`To find a sup, guess it from the shape of the set: monotone pieces, limits, separate even and odd terms.`,
          R`Prove it in two halves: show it is an upper bound, then fix $\varepsilon>0$ and exhibit an element above $s-\varepsilon$.`,
          R`To prove $\sup A\le M$, you only need $a\le M$ for every $a\in A$. No $\varepsilon$ required.`,
          R`To show a number with a special property exists, take the sup of the set of points where the property "hasn't happened yet".`,
        ],
        ex: {
          q: R`Find $\sup A$ for $A=\left\{\frac{n}{n+1}:n\in\N\right\}$ and prove it. Is it a maximum?`,
          s: [R`Upper bound: $\frac n{n+1}<1$ for all $n$.`, R`Let $\varepsilon>0$. Then $1-\frac{n}{n+1}=\frac1{n+1}<\varepsilon$ as soon as $n+1>\frac1\varepsilon$, and such $n$ exists by the Archimedean property.`, R`So some element exceeds $1-\varepsilon$, giving $\sup A=1$. Every element is below $1$, so there is no maximum.`],
          a: R`$\sup A=1$, not attained`,
        },
        traps: [
          R`The supremum need not belong to the set. "Let $a=\sup A\in A$" is wrong in general.`,
          R`Strict inequalities weaken in the limit: $a<M$ for all $a\in A$ gives only $\sup A\le M$.`,
          R`$\sup(AB)=\sup A\cdot\sup B$ needs nonnegative sets. Signs break it.`,
        ],
        fig: fig.numline(0, 1, [[0.5, 1, false, false]], [[0.72, "s − ε", { c: 3 }], [0.87, "a"], [1, "s"]], { step: 0.5 }),
        figcap: R`However small $\varepsilon$ is, some $a\in A$ lies between $s-\varepsilon$ and $s=\sup A$.`,
      },
      qs: [
        (r) => {
          const p = r.int(2, 9), q = r.int(1, 8), g = (n) => (p * n) / (n + q);
          return {
            q: R`Let $A=\left\{\dfrac{${p}n}{n+${q}}: n=1,2,3,\dots\right\}$. Find $\sup A$ and $\inf A$.`,
            a: [String(p), f.fr(p, 1 + q)], labels: ["\\sup A", "\\inf A"], v: [g(1e9), Math.min(...Array.from({ length: 500 }, (_, i) => g(i + 1)))],
            hint: R`Write the term as $${p}-\frac{${p * q}}{n+${q}}$ and decide whether it goes up or down with $n$.`,
            why: [R`$\frac{${p}n}{n+${q}}=${p}-\frac{${p * q}}{n+${q}}$ increases with $n$.`, R`So the least element is the one with $n=1$: $${f.frac(p, 1 + q)}$. It is a minimum.`, R`Every element is below $${p}$, and the gap $\frac{${p * q}}{n+${q}}$ drops below any $\varepsilon>0$, so $\sup A=${p}$. It is never attained.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 7), L = Array.from({ length: 400 }, (_, i) => (i % 2 ? 1 : -1) * (a + b / (i + 1)));
          return {
            q: R`Find the supremum and infimum of $\left\{(-1)^n\left(${a}+\dfrac{${b}}{n}\right):n=1,2,3,\dots\right\}$.`,
            a: [f.fr(2 * a + b, 2), String(-(a + b))], labels: ["\\sup", "\\inf"], v: [Math.max(...L), Math.min(...L)],
            hint: R`Treat even $n$ and odd $n$ as two separate sequences.`,
            why: [R`Even $n$ gives $${a}+\frac{${b}}n$, which decreases, so its largest value is at $n=2$: $${f.frac(2 * a + b, 2)}$.`, R`Odd $n$ gives $-${a}-\frac{${b}}n$, which increases, so its smallest value is at $n=1$: $-${a + b}$.`, R`The even terms are positive and the odd ones negative, so these are the sup and inf of the whole set. The limit values $\pm${a}$ are not extreme.`],
          };
        },
        (r) => {
          const q = r.int(2, 9), k = r.int(5, 30), p = r.int(1, 9);
          let n = 1; while (!(q * k < n)) n++;
          return {
            q: R`$s=${p}$ is the supremum of $\left\{${p}-\frac{${q}}{n}:n\in\N\right\}$. What is the smallest $n$ whose element lies above $s-\varepsilon$ when $\varepsilon=\frac1{${k}}$?`,
            a: q * k + 1, v: n, hint: R`You need $${p}-\frac{${q}}n>${p}-\frac1{${k}}$, with a strict inequality.`,
            why: [R`The condition is $\frac{${q}}n<\frac1{${k}}$, that is $n>${q}\cdot${k}=${q * k}$.`, R`At $n=${q * k}$ there is equality, which is not enough, so the first $n$ that works is $${q * k + 1}$.`],
          };
        },
        {
          lv: 2, q: R`Which of these ordered-field properties holds in $\R$ but **fails** in $\Q$?`, hint: R`Think of intervals with rational endpoints closing in on $\sqrt2$.`,
          mc: [R`Nested closed intervals whose lengths tend to $0$ have a common point`, R`For every $x$ there is an integer $n>x$`, R`Between any two distinct elements there is another element`, R`Every nonempty set bounded above has an upper bound that is an integer`],
          why: [R`Take rational endpoints $a_n<\sqrt2<b_n$ with $b_n-a_n\to0$. The only real number in every interval is $\sqrt2$, so inside $\Q$ the intersection is empty.`, R`The Archimedean property and density hold in $\Q$: use $n=|p|+1$ for $x=p/q$, and the midpoint $\frac{x+y}2$.`, R`An integer upper bound exists in both fields by the Archimedean property. The issue in $\Q$ is the *least* upper bound, not bounds as such.`],
        },
        {
          lv: 2, q: R`$A,B\subset\R$ are nonempty and bounded. Select every statement that must be true.`, hint: R`Test each with $A=(0,1)$, $B=(1,2)$, then with sets of negative numbers.`,
          multi: [[R`$\sup\{a+b:a\in A,b\in B\}=\sup A+\sup B$`, true], [R`Some sequence of elements of $A$ converges to $\sup A$`, true], [R`If $a<b$ for all $a\in A$, $b\in B$, then $\sup A<\inf B$`, false], [R`$\sup\{ab:a\in A,b\in B\}=\sup A\cdot\sup B$`, false], [R`If $A\subseteq B$ then $\inf A\ge\inf B$`, true]],
          why: [R`Sum: $\sup A+\sup B$ is an upper bound, and picking $a,b$ within $\frac\varepsilon2$ of their sups gets within $\varepsilon$.`, R`For each $n$ choose $a_n\in A$ with $a_n>\sup A-\frac1n$. Then $a_n\to\sup A$ (repeats are allowed).`, R`$A=(0,1)$ and $B=(1,2)$ satisfy $a<b$, yet $\sup A=1=\inf B$. Only $\le$ is guaranteed.`, R`$A=B=[-2,0]$ has $\sup(AB)=4$ but $\sup A\sup B=0$.`, R`If $A\subseteq B$, then $\inf B$ is a lower bound of $A$, so $\inf A\ge\inf B$.`],
        },
        {
          lv: 2, q: R`"Every nonempty bounded set $A\subset\Q$ has a rational supremum." Which step of the argument fails?`, keep: true, ans: 3, hint: R`Try $A=\{x\in\Q:x^2<2\}$ and follow each line.`,
          mc: [R`$A$ is nonempty and bounded above, so $s=\sup A$ exists in $\R$`, R`For each $n$ there is $a_n\in A$ with $a_n>s-\frac1n$`, R`Since $s-\frac1n<a_n\le s$, we have $a_n\to s$`, R`Each $a_n$ is rational, so the limit $s$ is rational`],
          why: [R`Existence of $s$ in $\R$ is completeness, the choice of $a_n$ is the $\varepsilon$-form of sup, and the squeeze gives $a_n\to s$. All fine.`, R`Rationality does not survive limits: $1,\ 1.4,\ 1.41,\ 1.414,\dots$ are rational with limit $\sqrt2$. The last step fails.`],
        },
        {
          lv: 2, q: R`Put the proof of the Archimedean property in order: for every $x\in\R$ some $n\in\N$ has $n>x$.`, hint: R`It is a contradiction argument, and completeness is applied to the set $\N$.`,
          order: [R`Suppose no natural number exceeds $x$. Then $x$ is an upper bound of $\N$`, R`$\N$ is nonempty and bounded above, so $s=\sup\N$ exists`, R`$s-1<s$ is not an upper bound, so some $m\in\N$ has $m>s-1$`, R`Then $m+1>s$, and $m+1\in\N$`, R`This contradicts $s$ being an upper bound of $\N$`],
          why: [R`The assumption is what makes $\N$ bounded, so it must come before using completeness.`, R`The number $s-1$ only makes sense once $s$ exists, and $m+1$ only once $m$ is chosen.`, R`The final contradiction compares $m+1\in\N$ with the upper bound $s$.`],
        },
        {
          lv: 2, q: R`Let $A,B\subset\R$ be nonempty and bounded above, and $A+B=\{a+b:a\in A,b\in B\}$. Prove $\sup(A+B)=\sup A+\sup B$.`, hint: R`One inequality is immediate from upper bounds. For the other use $\varepsilon/2$.`,
          proof: {
            model: [R`Let $\alpha=\sup A$, $\beta=\sup B$, which exist by completeness. For $a\in A,\ b\in B$ we have $a+b\le\alpha+\beta$, so $\alpha+\beta$ is an upper bound of $A+B$.`, R`Let $\varepsilon>0$. Since $\alpha-\frac\varepsilon2$ is not an upper bound of $A$, there is $a\in A$ with $a>\alpha-\frac\varepsilon2$. Similarly there is $b\in B$ with $b>\beta-\frac\varepsilon2$.`, R`Then $a+b\in A+B$ and $a+b>\alpha+\beta-\varepsilon$. So no number less than $\alpha+\beta$ is an upper bound of $A+B$.`, R`Hence $\alpha+\beta$ is the least upper bound of $A+B$.`],
            rubric: [R`Shows $\alpha+\beta$ is an upper bound`, R`Picks $a$ and $b$ *after* fixing $\varepsilon$, each within $\varepsilon/2$`, R`Does not assume the suprema are attained`, R`Concludes using the definition of least upper bound`],
          },
        },
        {
          lv: 3, q: R`Let $g:[0,1]\to[0,1]$ be nondecreasing, not necessarily continuous. Prove that $g(c)=c$ for some $c\in[0,1]$.`, hint: R`Consider $A=\{x\in[0,1]:x\le g(x)\}$ and its supremum.`,
          proof: {
            model: [R`Let $A=\{x\in[0,1]:x\le g(x)\}$. Since $g(0)\ge0$, $0\in A$. $A$ is bounded above by $1$, so $c=\sup A$ exists and $c\in[0,1]$.`, R`Claim $c\le g(c)$. If $x\in A$ then $x\le c$, so $x\le g(x)\le g(c)$ by monotonicity. Thus $g(c)$ is an upper bound of $A$, and $c\le g(c)$.`, R`Claim $g(c)\le c$. Apply $g$ to $c\le g(c)$: $g(c)\le g(g(c))$. So $g(c)\in A$, and therefore $g(c)\le\sup A=c$.`, R`The two inequalities give $g(c)=c$.`],
            rubric: [R`Defines a suitable set and checks it is nonempty and bounded`, R`Proves $g(c)$ is an upper bound using monotonicity`, R`Shows $g(c)\in A$ to get the reverse inequality`, R`Never uses continuity or the IVT`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    seqs: {
      guide: {
        ideas: [
          R`$a_n\to L$: for every $\varepsilon>0$ there is $N$ with $|a_n-L|<\varepsilon$ for **all** $n\ge N$.`,
          R`**Monotone convergence:** a bounded monotone sequence converges, to its sup or inf.`,
          R`**Bolzano-Weierstrass:** every bounded sequence in $\R^k$ has a convergent subsequence.`,
          R`**Cauchy:** $|a_m-a_n|<\varepsilon$ for all $m,n\ge N$. In $\R$, Cauchy and convergent are the same thing.`,
          R`$\limsup a_n=\displaystyle\lim_{N\to\infty}\sup_{n\ge N}a_n$. For a bounded sequence it is the largest subsequential limit. $a_n\to L$ iff $\limsup a_n=\liminf a_n=L$.`,
        ],
        approach: [
          R`For $\varepsilon$-$N$: simplify $|a_n-L|$, bound it above by something like $C/n$, then solve for $n$.`,
          R`For a recursion $x_{n+1}=g(x_n)$: show it is bounded and monotone (or a contraction), then solve $L=g(L)$.`,
          R`No candidate limit? Prove the sequence is Cauchy, usually by summing $|a_{k+1}-a_k|$.`,
          R`To disprove convergence, find two subsequences with different limits, or an unbounded one.`,
        ],
        ex: {
          q: R`Let $x_1=1$, $x_{n+1}=\sqrt{2+x_n}$. Show $x_n$ converges and find the limit.`,
          s: [R`Bounded: if $x_n\le2$ then $x_{n+1}\le\sqrt4=2$.`, R`Increasing: $x_2=\sqrt3>x_1$, and $x_n>x_{n-1}$ gives $\sqrt{2+x_n}>\sqrt{2+x_{n-1}}$.`, R`So $x_n\to L$ by monotone convergence, and $L=\sqrt{2+L}$ gives $L^2-L-2=0$, $L=2$ or $-1$. Terms are positive, so $L=2$.`],
          a: R`$x_n\to2$`,
        },
        traps: [
          R`$a_{n+1}-a_n\to0$ does **not** give Cauchy: look at $\sqrt n$ or $\ln n$.`,
          R`Solving $L=g(L)$ only finds candidates. It proves nothing until you know the limit exists.`,
          R`$\limsup(a_n+b_n)\le\limsup a_n+\limsup b_n$, and the inequality can be strict.`,
        ],
        fig: fig.plot({ x: [0, 21], y: [0, 2], area: [{ f: () => 1.2, g: () => 0.8, a: 0, b: 21, c: 1 }], fns: [{ f: () => 1, c: 1, dash: true }], segs: [[6, 0, 6, 2, { c: 3, dash: true }]], pts: Array.from({ length: 20 }, (_, i) => [i + 1, 1 + (i % 2 ? 1 : -1) / (i + 1) ** 1.02, "", { r: 3 }]), labels: [[7.3, 1.85, "N"]], alt: "Terms of a sequence entering a band around the limit" }),
        figcap: R`From $N$ on, every term stays in the band $L-\varepsilon<a_n<L+\varepsilon$.`,
      },
      qs: [
        (r) => {
          let p, q, d; do { p = r.int(1, 6); q = r.int(1, 9); d = r.int(1, 5); } while (Math.abs(q - p * d) < 1);
          const k = r.pick([10, 20, 50, 100]), m = Math.abs(q - p * d), N = k * m - d + 1;
          let n = 1; while (!(m * k < n + d)) n++;
          return {
            q: R`$a_n=\dfrac{${f.co(p)}n+${q}}{n+${d}}\to ${p}$. Find the smallest $N\ge1$ such that $|a_n-${p}|<\frac1{${k}}$ for all $n\ge N$.`, a: N, v: n,
            why: [R`$a_n-${p}=\frac{${f.co(p)}n+${q}-${p}(n+${d})}{n+${d}}=\frac{${q - p * d}}{n+${d}}$, so $|a_n-${p}|=\frac{${m}}{n+${d}}$.`, R`This decreases in $n$, and $\frac{${m}}{n+${d}}<\frac1{${k}}$ means $n+${d}>${m * k}$.`, R`So $n>${m * k - d}$, and the first integer is $N=${N}$.`],
          };
        },
        (r) => {
          if (r.bool()) {
            const L = r.int(2, 9), c = L * L - L;
            let x = r.int(1, L - 1); const x0 = x; for (let i = 0; i < 200; i++) x = Math.sqrt(c + x);
            return {
              q: R`Let $x_1=${x0}$ and $x_{n+1}=\sqrt{${c}+x_n}$. The sequence is increasing and bounded above. Find its limit.`, a: L, v: x,
              hint: R`Let $n\to\infty$ on both sides of the recursion.`,
              why: [R`The limit $L$ exists by monotone convergence, and the square root is continuous, so $L=\sqrt{${c}+L}$.`, R`$L^2-L-${c}=0$ factors as $(L-${L})(L+${L - 1})=0$.`, R`All terms are positive, so $L=-${L - 1}$ is impossible and $L=${L}$.`],
            };
          }
          const c = r.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13]);
          let x = c; for (let i = 0; i < 60; i++) x = (x + c / x) / 2;
          return {
            q: R`Let $x_1=${c}$ and $x_{n+1}=\frac12\left(x_n+\frac{${c}}{x_n}\right)$. The sequence is decreasing and bounded below. Find its limit.`, a: f.rootA(c), v: x,
            hint: R`Let $n\to\infty$ on both sides of the recursion. Is the limit nonzero?`,
            why: [R`By AM-GM, $x_{n+1}\ge\sqrt{${c}}$, so the terms stay away from $0$ and the limit $L$ satisfies $L=\frac12(L+\frac{${c}}L)$.`, R`That gives $L^2=${c}$.`, R`Since the terms are positive, $L=${f.root(c)}$.`],
          };
        },
        (r) => {
          const p = r.int(1, 6), q = r.nz(-5, 5), c = r.nz(-9, 9), vals = [p + q, -q, q - p];
          const g = (n) => [p, 0, -p, 0][n % 4] + (n % 2 ? -q : q) + c / n, T = [0, 1, 2, 3].map((j) => g(40000000 + j));
          return {
            lv: 2, q: R`Let $a_n=${f.co(p)}\cos\frac{n\pi}2${q < 0 ? " - " : " + "}${f.co(Math.abs(q))}(-1)^n${c < 0 ? " - " : " + "}\dfrac{${Math.abs(c)}}n$. Find $\limsup a_n$ and $\liminf a_n$.`,
            a: [Math.max(...vals), Math.min(...vals)], labels: ["\\limsup a_n", "\\liminf a_n"], v: [Math.max(...T), Math.min(...T)],
            hint: R`Split $n$ by its remainder mod $4$. The $\frac1n$ term dies.`,
            why: [R`$n\equiv0\pmod4$: $\cos\frac{n\pi}2=1$ and $(-1)^n=1$, so $a_n\to${vals[0]}$.`, R`$n$ odd: the cosine is $0$ and $(-1)^n=-1$, so $a_n\to${vals[1]}$.`, R`$n\equiv2\pmod4$: the cosine is $-1$, so $a_n\to${vals[2]}$.`, R`Every term belongs to one of these classes, so the subsequential limits are exactly these. The largest is $${Math.max(...vals)}$ and the smallest is $${Math.min(...vals)}$.`],
          };
        },
        {
          lv: 2, q: R`Which condition guarantees that a real sequence $(a_n)$ is Cauchy?`, hint: R`$|a_m-a_n|\le\sum_{k=n}^{m-1}|a_{k+1}-a_k|$. When are these sums small for every $m$?`,
          mc: [R`$|a_{n+1}-a_n|\le 2^{-n}$ for all $n$`, R`$|a_{n+1}-a_n|\to0$`, R`$|a_{n+1}-a_n|\le\frac1n$ for all $n$`, R`$(a_n)$ is bounded and $|a_{n+1}-a_n|\to0$`],
          why: [R`With $2^{-n}$: $|a_m-a_n|\le\sum_{k\ge n}2^{-k}=2^{1-n}\to0$, whatever $m>n$ is.`, R`$a_n=\sqrt n$ has steps tending to $0$ but is unbounded.`, R`$a_n=\sum_{k<n}\frac1k$ has steps exactly $\frac1n$ and diverges.`, R`Boundedness doesn't help: $a_n=\sin(\sqrt n)$ is bounded with steps $\to0$, but keeps sweeping over $[-1,1]$.`],
        },
        {
          lv: 2, q: R`Select every statement that is true for all real sequences.`, hint: R`For the subsequence statements, try $0,1,0,2,0,3,\dots$`,
          multi: [[R`If $(a_n)$ is bounded and every convergent subsequence has limit $L$, then $a_n\to L$`, true], [R`If every convergent subsequence of $(a_n)$ has limit $L$, and at least one exists, then $a_n\to L$`, false], [R`If $(a_{2n})$, $(a_{2n+1})$ and $(a_{3n})$ all converge, then $(a_n)$ converges`, true], [R`$\limsup(a_n+b_n)=\limsup a_n+\limsup b_n$ for bounded sequences`, false], [R`Every sequence has a monotone subsequence`, true]],
          why: [R`Bounded case: if $a_n\not\to L$, some subsequence stays $\varepsilon$ away from $L$, and Bolzano-Weierstrass gives it a convergent subsequence with another limit.`, R`Without boundedness, $0,1,0,2,0,3,\dots$ has only the subsequential limit $0$ but diverges.`, R`$(a_{6n})$ lies in both $(a_{2n})$ and $(a_{3n})$, and $(a_{6n+3})$ in both $(a_{2n+1})$ and $(a_{3n})$. So the even and odd limits agree.`, R`$a_n=(-1)^n$, $b_n=-(-1)^n$: the left side is $0$, the right side is $2$.`, R`Monotone subsequences always exist: use "peaks" $a_n\ge a_m$ for all $m>n$. Either infinitely many, or eventually none.`],
        },
        {
          lv: 2, q: R`"If $a_{n+1}-a_n\to0$ then $(a_n)$ is Cauchy." Which step of the proof fails?`, keep: true, ans: 2, hint: R`Run the argument on $a_n=\ln n$ with $m=n^2$.`,
          mc: [R`Let $\varepsilon>0$ and choose $N$ with $|a_{k+1}-a_k|<\varepsilon$ for $k\ge N$`, R`For $m>n\ge N$, the triangle inequality gives $|a_m-a_n|\le(m-n)\varepsilon$`, R`Since $\varepsilon$ is arbitrary, $(m-n)\varepsilon$ can be made as small as we like, so $|a_m-a_n|$ is small for all $m,n\ge N$`, R`A sequence with $|a_m-a_n|$ small for all $m,n\ge N$ is Cauchy`],
          why: [R`The first two lines are correct applications of the hypothesis and the triangle inequality.`, R`$N$ was chosen from $\varepsilon$, and then $m-n$ can be any size. To make $(m-n)\varepsilon$ small you would need $\varepsilon$ to depend on $m-n$, which changes $N$.`, R`For $a_n=\ln n$, $a_{n^2}-a_n=\ln n\to\infty$, so the bound really is useless. The failure is the "arbitrary $\varepsilon$" step.`],
        },
        {
          lv: 2, q: R`Order the proof that every Cauchy sequence in $\R$ converges.`, hint: R`You need a candidate limit. Bolzano-Weierstrass supplies one, but it needs boundedness.`,
          order: [R`Apply the Cauchy condition with $\varepsilon=1$ to get $|a_n|\le|a_N|+1$ for $n\ge N$, so $(a_n)$ is bounded`, R`By Bolzano-Weierstrass some subsequence $a_{n_k}$ converges, say to $L$`, R`Given $\varepsilon>0$, choose $M$ with $|a_m-a_n|<\frac\varepsilon2$ for $m,n\ge M$, then $k$ with $n_k\ge M$ and $|a_{n_k}-L|<\frac\varepsilon2$`, R`For $n\ge M$: $|a_n-L|\le|a_n-a_{n_k}|+|a_{n_k}-L|<\varepsilon$, so $a_n\to L$`],
          why: [R`Boundedness comes first because Bolzano-Weierstrass requires it.`, R`$L$ has to exist before you can choose $n_k$ close to it.`, R`The triangle inequality then transfers the limit from the subsequence to the whole sequence.`],
        },
        {
          lv: 2, q: R`Suppose $a_n\to L$ in $\R$. Prove that the averages $\sigma_n=\frac{a_1+\dots+a_n}n$ also converge to $L$. Give an example showing the converse fails.`, hint: R`Replace $a_n$ by $a_n-L$, then split the sum at an index after which the terms are small.`,
          proof: {
            model: [R`$\sigma_n-L=\frac1n\sum_{k=1}^n(a_k-L)$. Let $\varepsilon>0$ and choose $N$ with $|a_k-L|<\frac\varepsilon2$ for $k>N$.`, R`Let $C=\sum_{k=1}^N|a_k-L|$, a fixed number. For $n>N$: $|\sigma_n-L|\le\frac Cn+\frac1n\sum_{k=N+1}^n|a_k-L|\le\frac Cn+\frac\varepsilon2$.`, R`Choose $N'\ge N$ with $\frac C{N'}<\frac\varepsilon2$. For $n>N'$ we get $|\sigma_n-L|<\varepsilon$. So $\sigma_n\to L$.`, R`Converse fails: $a_n=(-1)^n$ has $|\sigma_n|\le\frac1n\to0$ but does not converge.`],
            rubric: [R`Splits the sum at a fixed $N$ depending on $\varepsilon$`, R`Fixes $N$ first, then lets $n\to\infty$ to kill the initial part`, R`Bounds the tail average by $\varepsilon/2$`, R`Gives a correct counterexample to the converse`],
          },
        },
        {
          lv: 3, q: R`Let $a_n\ge0$ satisfy $a_{m+n}\le a_m+a_n$ for all $m,n\ge1$. Prove that $\displaystyle\lim_{n\to\infty}\frac{a_n}n$ exists and equals $\inf_n\frac{a_n}n$.`, hint: R`Fix $m$ with $\frac{a_m}m$ near the infimum and write $n=qm+r$.`,
          proof: {
            model: [R`Let $L=\inf_n\frac{a_n}n\ge0$. Then $\frac{a_n}n\ge L$ for all $n$, so $\liminf\frac{a_n}n\ge L$. We show $\limsup\frac{a_n}n\le L$.`, R`Let $\varepsilon>0$ and fix $m$ with $\frac{a_m}m<L+\varepsilon$. Write $n=qm+r$ with $0\le r<m$. By repeated subadditivity (with $a_0:=0$), $a_n\le q\,a_m+r\,a_1\le q\,a_m+m\,a_1$.`, R`Since $qm\le n$, $\frac{a_n}n\le\frac{qm}n\cdot\frac{a_m}m+\frac{m a_1}n\le(L+\varepsilon)+\frac{m a_1}n$.`, R`With $m$ fixed, let $n\to\infty$: $\limsup\frac{a_n}n\le L+\varepsilon$. As $\varepsilon$ was arbitrary, $\limsup\le L\le\liminf$, so the limit exists and is $L$.`],
            rubric: [R`Uses division with remainder by a fixed $m$`, R`Applies subadditivity correctly, including the remainder term`, R`Takes $\limsup$ in $n$ with $m$ fixed, then $\varepsilon\to0$`, R`Combines with the trivial bound $\frac{a_n}n\ge L$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    series: {
      guide: {
        ideas: [
          R`$\sum a_n$ converges when its partial sums do. **Cauchy criterion:** for every $\varepsilon$ there is $N$ with $|a_{m+1}+\dots+a_n|<\varepsilon$ for $n>m\ge N$. In particular $a_n\to0$.`,
          R`If $a_n\ge0$, convergence means bounded partial sums. So compare: $\sum\frac1{n^p}$ converges iff $p>1$.`,
          R`**Ratio and root:** if $\limsup|a_n|^{1/n}<1$ the series converges absolutely, if $>1$ it diverges. Power series: $\frac1R=\limsup|c_n|^{1/n}$.`,
          R`**Absolute convergence** implies convergence and lets you rearrange freely. A conditionally convergent real series can be rearranged to any sum (Riemann).`,
          R`**Alternating test:** if $b_n\downarrow0$ then $\sum(-1)^nb_n$ converges, with error at most the first omitted term.`,
        ],
        approach: [
          R`Does $a_n\to0$? If not, stop: it diverges.`,
          R`Find the size of $|a_n|$ by Taylor expansion or leading powers, and compare with $\frac1{n^p}$ or a geometric series.`,
          R`If absolute convergence fails, look for an alternating structure with **monotone** size, or split off the bad part with an expansion.`,
          R`For abstract series, use partial sums, the Cauchy criterion, or $2ab\le a^2+b^2$.`,
        ],
        ex: {
          q: R`Does $\displaystyle\sum_{n\ge2}\left(\frac{(-1)^n}{\sqrt n}+\frac1n\right)$ converge?`,
          s: [R`The terms tend to $0$ and (from $n=2$) alternate in sign, but their sizes are not monotone, so the alternating test does not apply.`, R`$\sum\frac{(-1)^n}{\sqrt n}$ converges by the alternating test.`, R`If the whole series converged, subtracting would make $\sum\frac1n$ converge, which is false.`],
          a: R`Diverges`,
        },
        traps: [
          R`The limit comparison test needs positive terms. $\frac{(-1)^n}{\sqrt n}$ and $\frac{(-1)^n}{\sqrt n}+\frac1n$ are asymptotic, yet one converges and one doesn't.`,
          R`The alternating test needs $b_n$ decreasing, not merely $b_n\to0$.`,
          R`A ratio limit of $1$ says nothing.`,
        ],
      },
      qs: [
        (r) => {
          const k = r.int(2, 6);
          let nn = 0, dd = 1; for (let j = 1; j <= k; j++) { nn = nn * j + dd; dd *= j; const g = f.gcd(nn, dd); nn /= g; dd /= g; }
          const c = r.int(1, 5), N = 20000;
          return {
            q: R`Find the exact sum $\displaystyle\sum_{n=1}^\infty\frac{${c}}{n(n+${k})}$.`, a: f.fr(c * nn, dd * k), v: c * (num.sum((n) => 1 / (n * (n + k)), 1, N) + 1 / (N + (k + 1) / 2)),
            why: [R`Partial fractions: $\frac1{n(n+${k})}=\frac1{${k}}\left(\frac1n-\frac1{n+${k}}\right)$.`, R`The sum telescopes with a gap of $${k}$, leaving the first $${k}$ terms: $\frac1{${k}}\left(1+\frac12+\dots+\frac1{${k}}\right)$${k === 2 ? R` (just $1+\frac12$)` : ""}. The leftover negative terms tend to $0$.`, R`The bracket is $${f.frac(nn, dd)}$, so the total is $\frac{${c}}{${k}}\cdot${f.frac(nn, dd)}=${f.frac(c * nn, dd * k)}$.`],
          };
        },
        (r) => {
          const a = r.int(0, 4), b = r.int(2, 6);
          return {
            q: R`For which real $p$ does $\displaystyle\sum_{n=1}^\infty\frac{${a === 0 ? "1" : a === 1 ? "n" : "n^{" + a + "}"}}{(n^{${b}}+1)^p}$ converge? Give the set of $p$.`, iv: "(" + f.fr(a + 1, b) + ",inf)",
            hint: R`For large $n$ the denominator behaves like $n^{${b}p}$.`,
            why: [R`The terms are positive and asymptotic to $n^{${a}-${b}p}$, so limit comparison with $\sum n^{-(${b}p-${a})}$ decides it.`, R`That $p$-series converges exactly when $${b}p-${a}>1$.`, R`So $p>${f.frac(a + 1, b)}$. At equality the comparison is with $\sum\frac1n$, which diverges, so the endpoint is out.`],
          };
        },
        (r) => {
          const a = r.int(2, 7), b = r.int(1, 6), c = r.int(1, 5), n = 2e6;
          const K = r.pick([
            () => ({ s: R`\frac{(n!)^2}{(2n)!}\,${a}^n x^n`, a: f.fr(4, a), v: ((2 * n + 1) * (2 * n + 2)) / ((n + 1) ** 2 * a), w: [R`Ratio test: $\frac{c_{n+1}}{c_n}=\frac{${a}(n+1)^2}{(2n+1)(2n+2)}\to\frac{${a}}4$.`, R`$R$ is the reciprocal of this limit.`] }),
            () => ({ s: R`\frac{n^n}{n!}\,${a}^n x^n`, a: "1/(" + a + "e)", v: Math.exp(-n * Math.log1p(1 / n)) / a, w: [R`Ratio: $\frac{c_{n+1}}{c_n}=${a}\cdot\frac{(n+1)^{n+1}}{(n+1)\,n^n}=${a}\left(1+\frac1n\right)^n\to${a}e$.`, R`So $R=\frac1{${a}e}$. Dropping the $e$ is the usual slip.`] }),
            () => ({ s: R`\left(${a}+(-1)^n\right)^n x^n`, a: f.fr(1, a + 1), v: 1 / (a + 1 + 0), w: [R`The ratios $c_{n+1}/c_n$ have no limit, so use the root test: $|c_n|^{1/n}=${a}+(-1)^n$.`, R`Its $\limsup$ is $${a + 1}$ (even $n$), so $R=\frac1{${a + 1}}$. The $\limsup$ is what counts, not an average.`] }),
            () => ({ s: R`${a * a}^n x^{2n}`, a: f.fr(1, a), v: bisect((x) => a * a * x * x - 1, 0, 5), w: [R`This is geometric with ratio $${a * a}x^2$, convergent iff $${a * a}x^2<1$.`, R`So $|x|<\frac1{${a}}$. The gaps in the powers mean you can't just read off $\frac1{${a * a}}$.`] }),
            () => ({ s: R`n^{${c}}\left(\frac{n+${a}}{n+${b}}\right)^{n^2}x^n`, a: "e^(" + (b - a) + ")", v: Math.exp(-n * Math.log1p((a - b) / (n + b))), bad: a === b, w: [R`Root test: $|c_n|^{1/n}=n^{${c}/n}\left(1+\frac{${a - b}}{n+${b}}\right)^n$.`, R`Since $n^{1/n}\to1$ and $(1+\frac tn)^n\to e^t$, the limit is $e^{${a - b}}$, so $R=e^{${b - a}}$.`] }),
          ])();
          if (K.bad) return { q: R`Find the radius of convergence of $\displaystyle\sum_{n\ge1}\frac{n^{${c}}}{${a}^n}x^n$.`, a: String(a), v: a * Math.pow(n / (n + 1), c), tol: 1e-4, why: [R`Ratio: $\frac{c_{n+1}}{c_n}=\left(\frac{n+1}n\right)^{${c}}\frac1{${a}}\to\frac1{${a}}$.`, R`So $R=${a}$. Polynomial factors never change the radius.`] };
          return { lv: 2, q: R`Find the radius of convergence of $\displaystyle\sum_{n\ge1}${K.s}$.`, a: K.a, v: K.v, hint: R`$\frac1R=\limsup|c_n|^{1/n}$. If $|c_{n+1}/c_n|$ has a limit, that is the same number.`, why: K.w };
        },
        (r) => {
          const A = "Converges absolutely", Cc = "Converges conditionally", D = "Diverges";
          const c = r.pick([
            [R`\frac{(-1)^n}{\sqrt n}`, 1, [R`$\frac1{\sqrt n}$ decreases to $0$, so the alternating test gives convergence.`, R`$\sum n^{-1/2}$ diverges, so the convergence is only conditional.`]],
            [R`(-1)^n\frac n{n+1}`, 2, [R`$\left|(-1)^n\frac n{n+1}\right|\to1$, not $0$.`, R`Terms that don't tend to $0$ force divergence. Alternating signs can't rescue it.`]],
            [R`\frac{(-1)^n}{\sqrt n+(-1)^n}`, 2, [R`The sizes are not monotone, so the alternating test is unavailable. Expand: $\frac{(-1)^n}{\sqrt n+(-1)^n}=\frac{(-1)^n\sqrt n-1}{n-1}$.`, R`$\sum\frac{(-1)^n\sqrt n}{n-1}$ converges by the alternating test, but $\sum\frac1{n-1}$ diverges, so the difference diverges.`]],
            [R`\frac{\sin n}{n^2}`, 0, [R`$\left|\frac{\sin n}{n^2}\right|\le\frac1{n^2}$.`, R`Comparison with a convergent $p$-series gives absolute convergence. No sign pattern is needed.`]],
            [R`(-1)^n\left(\sqrt{n+1}-\sqrt n\right)`, 1, [R`$\sqrt{n+1}-\sqrt n=\frac1{\sqrt{n+1}+\sqrt n}$ decreases to $0$, so the alternating test applies.`, R`It is about $\frac1{2\sqrt n}$ (and the sum of absolute values telescopes to $\infty$), so not absolutely.`]],
            [R`\frac{(-1)^n}{n(\ln n)^2}`, 0, [R`By the integral test, $\int_2^\infty\frac{dx}{x(\ln x)^2}=\frac1{\ln2}<\infty$.`, R`So $\sum\frac1{n(\ln n)^2}$ converges, and the series converges absolutely.`]],
            [R`\ln\left(1+\frac{(-1)^n}{\sqrt n}\right)`, 2, [R`Expand: $\ln(1+x)=x-\frac{x^2}2+O(x^3)$ with $x=\frac{(-1)^n}{\sqrt n}$ gives $\frac{(-1)^n}{\sqrt n}-\frac1{2n}+O(n^{-3/2})$.`, R`The first and last parts give convergent series, but $\sum\frac1{2n}$ diverges, so the total diverges.`]],
            [R`1-\cos\frac1n`, 0, [R`$1-\cos x\le\frac{x^2}2$, so $0\le1-\cos\frac1n\le\frac1{2n^2}$.`, R`Comparison with $\sum\frac1{n^2}$ gives (absolute) convergence.`]],
            [R`(-1)^n\left(n^{1/n}-1\right)`, 1, [R`$n^{1/n}-1$ decreases to $0$ for $n\ge3$, so the alternating test gives convergence.`, R`$n^{1/n}-1=e^{(\ln n)/n}-1\ge\frac{\ln n}n$, whose sum diverges. So it is conditional.`]],
          ]);
          return { lv: 2, q: R`Classify $\displaystyle\sum_{n\ge2}${c[0]}$.`, mc: [A, Cc, D], keep: true, ans: c[1], hint: R`First estimate the size of the terms, then ask whether cancellation is needed and available.`, why: c[2] };
        },
        (r) => {
          const k = r.pick([100, 250, 400, 500, 1000, 2000]), p = r.pick([1, 2, 3]);
          let N = 0; while (Math.pow(N + 1, p) < k) N++;
          return {
            q: R`$S=\displaystyle\sum_{n=1}^\infty\frac{(-1)^{n+1}}{${p === 1 ? "n" : "n^{" + p + "}"}}$. Using only the alternating series error bound, what is the least number $N$ of terms that guarantees an error of **at most** $\frac1{${k}}$?`, a: Math.ceil(Math.round(Math.pow(k, 1 / p) * 1e9) / 1e9) - 1, v: N,
            hint: R`The error is at most the first omitted term, number $N+1$.`,
            why: [R`$|S-S_N|\le\frac1{(N+1)^{${p}}}$, so ask for $(N+1)^{${p}}\ge${k}$.`, R`$${N}^{${p}}=${N ** p}$ is below $${k}$, while $${N + 1}^{${p}}=${(N + 1) ** p}$ is not.`, R`So $N+1=${N + 1}$ and $N=${N}$.`],
          };
        },
        {
          lv: 3, q: R`Suppose $\sum a_n$ converges, with $a_n$ real. Select every statement that must be true.`, hint: R`Test with $\frac{(-1)^n}{\sqrt n}$, and with a series that is $\frac1n$ only when $n$ is a perfect square.`,
          multi: [[R`If $a_n\ge0$, then $\sum a_n^2$ converges`, true], [R`$\sum a_n^2$ converges`, false], [R`If $a_n\ge0$, then $\sum\frac{\sqrt{a_n}}n$ converges`, true], [R`If $a_n\ge0$, then $na_n\to0$`, false], [R`If $a_n\ge0$ and $(a_n)$ is decreasing, then $na_n\to0$`, true], [R`$\sum a_{n}b_n$ converges whenever $b_n\to1$`, false]],
          why: [R`If $a_n\ge0$ then eventually $a_n\le1$, so $a_n^2\le a_n$. For signed terms, $a_n=\frac{(-1)^n}{\sqrt n}$ has $\sum a_n^2=\sum\frac1n=\infty$.`, R`$\frac{\sqrt{a_n}}n\le\frac12\left(a_n+\frac1{n^2}\right)$, so that series converges.`, R`Let $a_n=\frac1n$ for perfect squares and $0$ otherwise: $\sum a_n=\sum\frac1{k^2}<\infty$ but $na_n=1$ infinitely often. Monotonicity rules this out.`, R`$a_n=\frac{(-1)^n}{\sqrt n}$, $b_n=1+\frac{(-1)^n}{\sqrt n}$: $\sum a_nb_n=\sum\frac{(-1)^n}{\sqrt n}+\sum\frac1n$ diverges.`],
        },
        {
          lv: 2, q: R`$(a_n)$ is decreasing, $a_n\ge0$ and $\sum a_n$ converges. Order the proof that $na_n\to0$.`, hint: R`Use the block of terms from about $\frac n2$ to $n$.`,
          order: [R`Let $\varepsilon>0$. By the Cauchy criterion choose $N$ with $a_{m+1}+\dots+a_n<\varepsilon$ whenever $n>m\ge N$`, R`Let $n\ge2N$ with $n\ge 2$, and put $m=\lfloor n/2\rfloor\ge N$`, R`The block $a_{m+1},\dots,a_n$ has $n-m\ge\frac n2$ terms, each at least $a_n$`, R`Hence $\frac n2a_n\le a_{m+1}+\dots+a_n<\varepsilon$`, R`So $0\le na_n<2\varepsilon$ for all large $n$, and $na_n\to0$`],
          why: [R`$N$ depends on $\varepsilon$, and $m$ depends on $n$ and $N$, which fixes the first two steps.`, R`Monotonicity is used exactly once, to say each term of the block is at least its last term $a_n$.`, R`Using a block that starts at a fixed $N$ would also work, but starting at $1$ would not: that sum isn't small.`],
        },
        {
          lv: 2, q: R`"$\sum_{n\ge1}\frac{(-1)^{n+1}}n=S$, so $S=0$." Which step fails?`, keep: true, ans: 2, hint: R`$S=\ln2\ne0$. Absolute convergence is the licence for one particular operation.`,
          mc: [R`$S=1-\frac12+\frac13-\frac14+\cdots$ converges by the alternating series test`, R`$2S$ is obtained by doubling each term: $2S=2-1+\frac23-\frac12+\frac25-\frac13+\cdots$`, R`Collect terms with the same denominator: $2S=(2-1)-\frac12+\left(\frac23-\frac13\right)-\frac14+\cdots=S$`, R`If $2S=S$ for a finite number $S$, then $S=0$`],
          why: [R`Convergence and multiplying by a constant are fine, and $2S=S$ would indeed force $S=0$.`, R`Collecting equal denominators moves terms past arbitrarily many others, which is a rearrangement.`, R`The series converges only conditionally, so a rearrangement may change the sum. Here the rearranged series sums to $S=\ln 2$, not $2S$.`],
        },
        {
          lv: 3, q: R`Let $a_n>0$ with $\sum a_n=\infty$ and $s_n=a_1+\dots+a_n$. Prove (i) $\displaystyle\sum\frac{a_n}{s_n}$ diverges, (ii) $\displaystyle\sum\frac{a_n}{s_n^2}$ converges.`, hint: R`For (i) bound a block from below using the largest denominator. For (ii) compare with $\frac1{s_{n-1}}-\frac1{s_n}$.`,
          proof: {
            model: [R`(i) For $n>m$, $s_k\le s_n$ when $k\le n$, so $\sum_{k=m+1}^n\frac{a_k}{s_k}\ge\frac1{s_n}\sum_{k=m+1}^na_k=\frac{s_n-s_m}{s_n}=1-\frac{s_m}{s_n}$.`, R`Fix any $m$. Since $s_n\to\infty$, there is $n>m$ with $\frac{s_m}{s_n}<\frac12$, so that block exceeds $\frac12$. This happens for every $m$, so the Cauchy criterion fails and $\sum\frac{a_n}{s_n}$ diverges.`, R`(ii) For $n\ge2$, $s_{n-1}<s_n$, so $\frac{a_n}{s_n^2}\le\frac{a_n}{s_ns_{n-1}}=\frac{s_n-s_{n-1}}{s_ns_{n-1}}=\frac1{s_{n-1}}-\frac1{s_n}$.`, R`Summing, $\sum_{n=2}^M\frac{a_n}{s_n^2}\le\frac1{s_1}-\frac1{s_M}\le\frac1{a_1}$. The terms are positive with bounded partial sums, so the series converges.`],
            rubric: [R`(i) Lower-bounds a block by $1-s_m/s_n$`, R`(i) Uses $s_n\to\infty$ with $m$ fixed to violate the Cauchy criterion`, R`(ii) Telescoping comparison with $\frac1{s_{n-1}}-\frac1{s_n}$`, R`(ii) Concludes from positivity and bounded partial sums`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    metric: {
      guide: {
        ideas: [
          R`A metric $d$ satisfies positivity, symmetry and the triangle inequality. $U$ is **open** if each $x\in U$ has a ball $B(x,r)\subseteq U$. **Closed** means complement open, equivalently it contains all limits of its convergent sequences.`,
          R`$K$ is **compact** if every open cover has a finite subcover. In metric spaces: compact $\Leftrightarrow$ every sequence has a subsequence converging in $K$ $\Leftrightarrow$ complete and totally bounded.`,
          R`**Heine-Borel:** in $\R^n$, compact $\Leftrightarrow$ closed and bounded. In general metric spaces only $\Rightarrow$ holds.`,
          R`**Contraction principle:** if $X$ is complete, nonempty, and $d(Tx,Ty)\le c\,d(x,y)$ with $c<1$, then $T$ has exactly one fixed point and $T^nx_0$ converges to it.`,
        ],
        approach: [
          R`To prove closed, take a sequence in the set converging in the ambient space and show the limit is in the set.`,
          R`To prove compactness in $\R^n$, check closed and bounded. Elsewhere, extract a convergent subsequence.`,
          R`To use compactness in a proof: cover by balls whose radius depends on the centre, pass to finitely many, take the minimum radius.`,
          R`To disprove compactness, find a sequence with no convergent subsequence, or a cover with no finite subcover.`,
        ],
        ex: {
          q: R`Show the closed unit ball of $C[0,1]$ with $\|g\|=\sup|g|$ is closed and bounded but not compact.`,
          s: [R`Closed and bounded: it is $\{g:\|g\|\le1\}$.`, R`Let $g_n(x)=x^n$. If $g_{n_k}\to g$ in sup norm then $g$ is continuous and is the pointwise limit.`, R`But $x^n\to0$ for $x<1$ and $\to1$ at $x=1$, which is not continuous. So no subsequence converges.`],
          a: R`Closed and bounded, not compact`,
        },
        traps: [
          R`"Not open" does not mean "closed". $[0,1)$ is neither, and $\R$ is both.`,
          R`Open and closed are relative: $(0,1]$ is closed in $(0,\infty)$ but not in $\R$.`,
          R`Nested closed nonempty sets can have empty intersection: $[n,\infty)$. You need compactness, or completeness and diameters $\to0$.`,
        ],
        fig: fig.draw(320, 190, [fig.P.ellipse(160, 98, 140, 76, { c: 1, fill: true }), fig.P.circle(120, 92, 34, { c: 2, dash: true }), fig.P.dot(120, 92, "x", { c: 2, dx: -10, dy: 8 }), fig.P.line(120, 92, 148, 73, { c: 2, label: "r", off: -11 }), fig.P.text(220, 120, "U", { size: 17, c: 1 }), fig.P.dot(300, 98, "boundary point", { c: 3, dx: -44, dy: -14 })], "Open set with a ball around an interior point"),
        figcap: R`In an open set every point has room around it. A boundary point has none.`,
      },
      qs: [
        (r) => {
          const c = r.pick([
            [R`$\{0\}\cup\{\frac1n:n\in\N\}\subset\R$`, 0, 1, 1, R`Its only limit point is $0$, which is included, so it is closed. It lies in $[0,1]$, so it is compact by Heine-Borel. No ball around $1$ stays inside.`],
            [R`$\{\frac1n:n\in\N\}\subset\R$`, 0, 0, 1, R`$0$ is a limit point that is missing, so not closed, hence not compact. No interval fits inside, so not open. It is bounded by $1$.`],
            [R`$\Z\subset\R$`, 0, 1, 0, R`Convergent integer sequences are eventually constant, so $\Z$ is closed. It is unbounded, so not compact, and contains no interval, so not open.`],
            [R`$\Q\cap[0,1]\subset\R$`, 0, 0, 1, R`Rationals converge to irrationals in $[0,1]$, so not closed. Every interval contains irrationals, so not open. It is bounded, but that alone doesn't give compactness.`],
            [R`$\{(x,y):xy=1\}\subset\R^2$`, 0, 1, 0, R`It is the preimage of the closed set $\{1\}$ under the continuous map $xy$, so closed. Points $(n,\frac1n)$ run off to infinity, so not bounded and not compact.`],
            [R`$\{(x,y):x^2+y^2<1,\ x>0\}\subset\R^2$`, 1, 0, 1, R`Strict inequalities between continuous functions give an open set. $(0,0)$ is a limit point left out, so not closed. It is inside the unit disc, so bounded.`],
            [R`$\{(x,\sin\frac1x):0<x\le1\}\subset\R^2$`, 0, 0, 1, R`The points $(\frac1{n\pi},0)$ converge to $(0,0)$, which is not in the set. So not closed and not compact, though it fits in $[0,1]\times[-1,1]$.`],
            [R`$\{(x,y):x^4+y^4\le16\}\subset\R^2$`, 0, 1, 1, R`It is the preimage of $(-\infty,16]$ under a continuous map, so closed, and $|x|,|y|\le2$. Heine-Borel gives compact. It isn't open: no ball around $(2,0)$ fits.`],
            [R`$\{A:\det A\ne0\}$ in the space $\R^{4}$ of $2\times2$ matrices`, 1, 0, 0, R`$\det$ is continuous and $\R\setminus\{0\}$ is open, so the set is open. $\frac1nI\to0$ leaves the set, so not closed. $nI$ shows it is unbounded.`],
            [R`$\{A:A^TA=I\}$ in the space $\R^{4}$ of $2\times2$ matrices`, 0, 1, 1, R`$A\mapsto A^TA$ is continuous, so the set is closed. Columns are unit vectors, so it is bounded, hence compact. Scaling by $1+\varepsilon$ leaves the set, so it is not open.`],
          ]);
          return { q: R`Let $E$ be ${c[0]}. Select everything that is true of $E$.`, hint: R`Look for limits of sequences in $E$ that escape $E$.`, multi: [["$E$ is open", !!c[1]], ["$E$ is closed", !!c[2]], ["$E$ is bounded", !!c[3]], ["$E$ is compact", !!(c[2] && c[3])]], why: [c[4], R`In $\R^n$, compact is the same as closed and bounded, so that box follows from the other two.`] };
        },
        (r) => {
          const b = r.int(2, 7), a = r.int(b, 2 * b - 1), g = (x) => Math.abs(a * x - b * x * x);
          return {
            q: R`Let $g(x)=${a}x$ and $h(x)=${b}x^2$ on $[0,1]$. Find their distances $d_\infty=\sup|g-h|$ and $d_1=\int_0^1|g-h|\,dx$.`,
            a: [f.fr(a * a, 4 * b), f.fr(3 * a - 2 * b, 6)], labels: ["d_\\infty", "d_1"], v: [maxOn(g, 0, 1), num.int(g, 0, 1)],
            hint: R`$g-h=x(${a}-${b}x)$ is nonnegative on $[0,1]$. Find its peak.`,
            why: [R`$g-h=${a}x-${b}x^2\ge0$ on $[0,1]$ because $${a}\ge${b}$.`, R`Its derivative vanishes at $x=${f.frac(a, 2 * b)}\in[0,1]$, where the value is $\frac{${a}^2}{4\cdot${b}}=${f.frac(a * a, 4 * b)}$. The endpoint values $0$ and $${a - b}$ are no larger.`, R`$\int_0^1(${a}x-${b}x^2)dx=\frac{${a}}2-\frac{${b}}3=${f.frac(3 * a - 2 * b, 6)}$.`],
          };
        },
        {
          q: R`Which open cover shows directly that $(0,1)$ is **not** compact?`, hint: R`You need a cover where any finite subcollection misses something.`,
          mc: [R`$\left\{\left(\frac1n,1\right):n\ge2\right\}$`, R`$\left\{\left(-\frac1n,1+\frac1n\right):n\ge1\right\}$`, R`$\{(0,1)\}$`, R`$\left\{\left(x-\frac14,x+\frac14\right):x\in(0,1)\right\}$`],
          why: [R`Any $x\in(0,1)$ lies in $(\frac1n,1)$ once $\frac1n<x$, so this covers. Finitely many of them have union $(\frac1M,1)$, which misses $\frac1{2M}$.`, R`A single set covers $(0,1)$ in the covers $\{(0,1)\}$ and $\{(-\frac1n,1+\frac1n)\}$.`, R`The intervals of radius $\frac14$ centred at $\frac15,\frac25,\frac35,\frac45$ already cover. Non-compactness needs just one bad cover, but these are not bad.`],
        },
        (r) => {
          const q = r.int(3, 9), L = r.int(2, 5), A = r.int(2, q * L - 1), B = r.int(1, A - 1);
          let best = 1e9; for (let x = 0; x <= q * L; x++) for (let y = x; y <= q * L; y++) if (!(x < A && y < A) && !(x > B && y > B)) best = Math.min(best, (y - x) / q);
          return {
            lv: 2, q: R`$[0,${L}]$ is covered by $U=\left(-1,${f.frac(A, q)}\right)$ and $V=\left(${f.frac(B, q)},${L + 1}\right)$. What is the largest $\delta$ such that every subset of $[0,${L}]$ of diameter **less than** $\delta$ lies inside $U$ or inside $V$?`, a: f.fr(A - B, q), v: best,
            fig: fig.draw(320, 84, [fig.P.line(10, 58, 310, 58, { c: 0, w: 1.4 }), fig.P.line(12, 42, 14 + (292 * A) / (q * L), 42, { c: 1, w: 4 }), fig.P.line(14 + (292 * B) / (q * L), 26, 308, 26, { c: 2, w: 4 }), fig.P.text(24, 28, "U", { c: 1 }), fig.P.text(298, 12, "V", { c: 2 }), fig.P.text(14, 72, "0", { size: 12 }), fig.P.text(306, 72, L, { size: 12 })], "Two overlapping intervals covering a segment"),
            hint: R`A set fails to fit when it has a point outside $V$ and a point outside $U$.`,
            why: [R`A subset not inside $U$ has a point $\ge${f.frac(A, q)}$. One not inside $V$ has a point $\le${f.frac(B, q)}$.`, R`So a bad set has diameter at least $${f.frac(A, q)}-${f.frac(B, q)}=${f.frac(A - B, q)}$, and the pair of endpoints achieves this.`, R`This $\delta$ is a Lebesgue number of the cover: the overlap length $${f.frac(A - B, q)}$.`],
          };
        },
        (r) => {
          const m = r.int(2, 6), D = r.int(1, 9), n = r.int(2, 5);
          return {
            lv: 2, q: R`$T$ is a contraction of a complete metric space with constant $c=\frac1{${m}}$, $x_{k+1}=Tx_k$, and $d(x_0,x_1)=${D}$. What upper bound on $d(x_{${n}},x^*)$, the distance to the fixed point, follows from summing the steps?`, a: f.fr(D, Math.pow(m, n - 1) * (m - 1)), v: num.sum((k) => D * Math.pow(m, -k), n, n + 60),
            hint: R`$d(x_k,x_{k+1})\le c^k\,d(x_0,x_1)$. Add these from $k=${n}$ on.`,
            why: [R`$d(x_k,x_{k+1})\le c^kd(x_0,x_1)=\frac{${D}}{${m}^k}$ by induction.`, R`Triangle inequality and $x_j\to x^*$: $d(x_{${n}},x^*)\le\sum_{k\ge${n}}\frac{${D}}{${m}^k}=\frac{c^{${n}}}{1-c}\cdot${D}$.`, R`That is $\frac{${D}}{${m}^{${n}}}\cdot\frac{${m}}{${m - 1}}=${f.frac(D, Math.pow(m, n - 1) * (m - 1))}$. Using only the first step, without the factor $\frac1{1-c}$, would underestimate.`],
          };
        },
        {
          lv: 2, q: R`$X$ is an arbitrary metric space. Select every true statement.`, hint: R`Keep two test spaces in mind: an infinite set with the discrete metric, and $\Q$.`,
          multi: [[R`If $K\subseteq X$ is compact, then $K$ is closed and bounded`, true], [R`If $K\subseteq X$ is closed and bounded, then $K$ is compact`, false], [R`A closed subset of a compact set is compact`, true], [R`If $X$ is complete and totally bounded, then $X$ is compact`, true], [R`If $X$ is complete, then nested nonempty closed sets $F_1\supseteq F_2\supseteq\cdots$ have a common point`, false], [R`Any union of closed sets is closed`, false]],
          why: [R`Compact sets are closed and bounded in every metric space, and closed subsets of compact sets are compact.`, R`An infinite set with $d(x,y)=1$ for $x\ne y$ is closed and bounded, but the cover by single points has no finite subcover.`, R`Complete and totally bounded is the general replacement for "closed and bounded".`, R`$F_n=[n,\infty)$ in $\R$ has empty intersection. Cantor's theorem also asks for diameters tending to $0$.`, R`$\bigcup_n[\frac1n,1]=(0,1]$ is not closed. Only finite unions are safe.`],
        },
        {
          lv: 3, q: R`"The closed unit ball $B$ of $C[0,1]$ (sup norm) is compact." Which step fails?`, keep: true, ans: 3, hint: R`Test the argument on $g_n(x)=x^n$.`,
          mc: [R`Let $(g_n)$ be a sequence in $B$, so $|g_n(x)|\le1$ for all $x$ and $n$`, R`For each rational $x\in[0,1]$ the numbers $g_n(x)$ have a convergent subsequence`, R`A diagonal argument gives one subsequence that converges at every rational $x\in[0,1]$`, R`The rationals are dense, so this subsequence converges uniformly on $[0,1]$`],
          why: [R`The first three steps are the standard start of the Arzela-Ascoli proof and are correct: the rationals are countable and values are bounded.`, R`Convergence on a dense set controls the functions nearby only if they share a common modulus of continuity.`, R`$x^n$ converges at every rational (even at every point), but not uniformly on $[0,1]$. Equicontinuity is the missing hypothesis.`],
        },
        {
          lv: 2, q: R`Order the proof that a compact subset $K$ of a metric space $X$ is closed.`, hint: R`Show the complement is open: start from a point outside $K$.`,
          order: [R`Fix $x\notin K$, and for each $y\in K$ set $r_y=\frac12d(x,y)>0$`, R`The balls $B(y,r_y)$, $y\in K$, cover $K$, so finitely many $B(y_1,r_{y_1}),\dots,B(y_n,r_{y_n})$ do`, R`Let $r=\min(r_{y_1},\dots,r_{y_n})>0$`, R`If $z\in B(x,r)\cap B(y_i,r_{y_i})$ then $d(x,y_i)<r+r_{y_i}\le2r_{y_i}=d(x,y_i)$, a contradiction`, R`So $B(x,r)$ misses $K$. As $x\notin K$ was arbitrary, $X\setminus K$ is open`],
          why: [R`The radii depend on $x$, so $x$ is fixed first.`, R`Compactness is used once, to make the minimum in the third step a minimum of finitely many positive numbers. An infinite infimum could be $0$.`, R`The triangle inequality then separates $B(x,r)$ from each chosen ball, and those balls contain $K$.`],
        },
        {
          lv: 2, q: R`In a metric space let $K$ be compact, $F$ closed, both nonempty, $K\cap F=\varnothing$. Prove $\inf\{d(x,y):x\in K,y\in F\}>0$. Show that "closed" instead of compact for $K$ is not enough.`, hint: R`If the infimum is $0$, pick $x_n\in K,\ y_n\in F$ with $d(x_n,y_n)\to0$.`,
          proof: {
            model: [R`Suppose the infimum is $0$. Then there are $x_n\in K$, $y_n\in F$ with $d(x_n,y_n)<\frac1n$.`, R`$K$ is compact, so a subsequence $x_{n_k}\to x\in K$. Then $d(y_{n_k},x)\le d(y_{n_k},x_{n_k})+d(x_{n_k},x)\to0$, so $y_{n_k}\to x$.`, R`$F$ is closed, so $x\in F$. Thus $x\in K\cap F$, a contradiction. The infimum is positive.`, R`For closed sets only: in $\R^2$ take $K=\{xy=1,\ x>0\}$ and $F=\{y=0\}$. Both are closed and disjoint, but $(n,\frac1n)$ and $(n,0)$ are at distance $\frac1n$.`],
            rubric: [R`Extracts a convergent subsequence from the compact set`, R`Shows the other sequence has the same limit via the triangle inequality`, R`Uses closedness of $F$ to reach a contradiction`, R`Valid counterexample with both sets closed and disjoint`],
          },
        },
        {
          lv: 3, q: R`Let $K$ be a compact metric space and $\phi:K\to K$ satisfy $d(\phi(x),\phi(y))=d(x,y)$ for all $x,y$. Prove $\phi$ is onto.`, hint: R`Suppose $y\notin\phi(K)$ and look at the orbit $y,\phi(y),\phi(\phi(y)),\dots$`,
          proof: {
            model: [R`$\phi$ is continuous, so $\phi(K)$ is compact, hence closed. Suppose $y\notin\phi(K)$. Then $\delta=\inf_{z\in\phi(K)}d(y,z)>0$.`, R`Let $y_0=y$ and $y_{n}=\phi(y_{n-1})$. For $n>m\ge0$, applying the isometry property $m$ times gives $d(y_n,y_m)=d(y_{n-m},y_0)$.`, R`Since $n-m\ge1$, $y_{n-m}\in\phi(K)$, so $d(y_n,y_m)\ge\delta$.`, R`So all terms of $(y_n)$ are at least $\delta$ apart and no subsequence is Cauchy. This contradicts compactness. Hence $\phi(K)=K$.`],
            rubric: [R`Justifies $\delta>0$ through compactness (closedness) of $\phi(K)$`, R`Considers the orbit of the missed point`, R`Uses the isometry to reduce $d(y_n,y_m)$ to $d(y_{n-m},y)$`, R`Contradiction with sequential compactness`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    contin: {
      guide: {
        ideas: [
          R`$g$ is continuous at $a$: $\forall\varepsilon\ \exists\delta$ with $|x-a|<\delta\Rightarrow|g(x)-g(a)|<\varepsilon$. Equivalently $x_n\to a\Rightarrow g(x_n)\to g(a)$. Globally: preimages of open sets are open.`,
          R`**Uniformly continuous:** one $\delta$ works for every point of the domain at once. Lipschitz $\Rightarrow$ uniformly continuous $\Rightarrow$ continuous.`,
          R`On a compact set $K$, a continuous function is bounded, attains its max and min, and is uniformly continuous (Heine-Cantor).`,
          R`**IVT:** a continuous image of an interval is an interval. More generally, continuous images of connected sets are connected and of compact sets are compact.`,
          R`A continuous function on $(a,b)$ is uniformly continuous iff it extends continuously to $[a,b]$.`,
        ],
        approach: [
          R`$\varepsilon$-$\delta$: factor $|g(x)-g(a)|\le C|x-a|$ on a small neighbourhood, then take $\delta$ as the smaller of the neighbourhood and $\varepsilon/C$.`,
          R`Uniformly continuous? Look for a bounded derivative, a compact domain, or a continuous extension.`,
          R`Not uniformly continuous? Find $x_n,y_n$ with $|x_n-y_n|\to0$ but $|g(x_n)-g(y_n)|\ge\varepsilon_0$.`,
          R`For existence of a point, build a helper function (such as $g(x)-x$) and apply the IVT or the extreme value theorem.`,
        ],
        ex: {
          q: R`Show $g(x)=x^2$ is not uniformly continuous on $\R$.`,
          s: [R`Take $x_n=n$ and $y_n=n+\frac1n$. Then $|x_n-y_n|=\frac1n\to0$.`, R`$|g(y_n)-g(x_n)|=2+\frac1{n^2}\ge2$.`, R`So for $\varepsilon=2$ no $\delta$ works for all points simultaneously.`],
          a: R`Not uniformly continuous`,
        },
        traps: [
          R`An unbounded derivative does not rule out uniform continuity: $\sqrt x$ on $[0,1]$.`,
          R`Bounded and continuous is not enough: $\sin(x^2)$ on $\R$, $\sin\frac1x$ on $(0,1)$.`,
          R`Continuous maps need not send open sets to open sets, or closed sets to closed sets.`,
        ],
        fig: fig.plot({ x: [0, 3], y: [0, 9], fns: [{ f: (x) => x * x, label: "x²", at: 2.55 }], area: [{ f: () => 2.25, g: () => 0.25, a: 0, b: 1.5, c: 2 }, { f: () => 7.25, g: () => 5.25, a: 0, b: 2.69, c: 2 }], segs: [[0.5, 0, 0.5, 0.25, { c: 3 }], [1.5, 0, 1.5, 2.25, { c: 3 }], [2.29, 0, 2.29, 5.25, { c: 3 }], [2.69, 0, 2.69, 7.25, { c: 3 }]], step: [1, 2] }),
        figcap: R`Bands of the same height $2\varepsilon$ need narrower $\delta$ where $x^2$ is steeper, so no single $\delta$ works on $\R$.`,
      },
      qs: [
        (r) => {
          const a = r.int(2, 7), e = r.int(1, a * a - 1), n = a * a + e, [o, s] = f.sq(n);
          return {
            q: R`Let $g(x)=x^2$, $a=${a}$, $\varepsilon=${e}$. Find the **largest** $\delta$ such that $|x-${a}|<\delta$ implies $|x^2-${a * a}|<${e}$.`, a: s === 1 ? String(o - a) : f.rootA(n) + "-" + a, v: Math.min(bisect((d) => (a + d) ** 2 - n, 0, 20), bisect((d) => a * a - e - (a - d) ** 2, 0, a)),
            hint: R`The condition is $${a * a - e}<x^2<${n}$. Which edge is closer to $${a}$?`,
            why: [R`Near $${a}$ the condition is $${f.root(a * a - e)}<x<${f.root(n)}$.`, R`Distances from $${a}$: right $${f.root(n)}-${a}\approx${f.num(Math.sqrt(n) - a, 3)}$, left $${a}-${f.root(a * a - e)}\approx${f.num(a - Math.sqrt(a * a - e), 3)}$.`, R`$x^2$ is steeper on the right, so that side is tighter: $\delta=${s === 1 ? o - a : f.root(n) + "-" + a}$.`],
          };
        },
        (r) => ({
          q: R`Select every function that is uniformly continuous on the given set.`, hint: R`Check for a bounded derivative, or a continuous extension to a compact interval. Otherwise hunt for close points with far-apart values.`,
          ...pool(r, [
            [R`$\sqrt x$ on $[0,\infty)$`, R`$\sqrt x$: $|\sqrt x-\sqrt y|\le\sqrt{|x-y|}$, so $\delta=\varepsilon^2$ works everywhere, despite the infinite slope at $0$.`],
            [R`$x\sin\frac1x$ on $(0,1)$`, R`$x\sin\frac1x$ extends continuously to $[0,1]$ with value $0$ at $0$, so it is uniformly continuous.`],
            [R`$\ln x$ on $[1,\infty)$`, R`$\ln x$ on $[1,\infty)$ has derivative $\frac1x\le1$, so it is Lipschitz.`],
            [R`$\frac1{1+x^2}$ on $\R$`, R`$\frac1{1+x^2}$ has bounded derivative, so it is Lipschitz on $\R$.`],
            [R`$x^2$ on $(-5,5)$`, R`$x^2$ on $(-5,5)$ has $|g'|\le10$. The trouble on $\R$ comes only from large $x$.`],
          ], [
            [R`$\sin(x^2)$ on $\R$`, R`$\sin(x^2)$: the points $\sqrt{2\pi n}$ and $\sqrt{2\pi n+\pi/2}$ get arbitrarily close, but the values are $0$ and $1$.`],
            [R`$\frac1x$ on $(0,1)$`, R`$\frac1x$ on $(0,1)$ is unbounded, and a uniformly continuous function on a bounded interval is bounded.`],
            [R`$\sin\frac1x$ on $(0,1)$`, R`$\sin\frac1x$ has no limit at $0$, so no continuous extension to $[0,1]$ exists. Boundedness doesn't help.`],
            [R`$x\sin x$ on $\R$`, R`$x\sin x$: at $x=2\pi n$ and $2\pi n+\frac1n$ the values are $0$ and about $2\pi$.`],
            [R`$e^x$ on $[0,\infty)$`, R`$e^x$: $e^{x+\delta}-e^x=e^x(e^\delta-1)\to\infty$ as $x\to\infty$ for any fixed $\delta>0$.`],
          ], 2, 2),
        }),
        (r) => {
          const a = r.int(1, 4), p = r.int(1, 30), ans = Math.max(p, 3 * a * a - p), g = (x) => x ** 3 - p * x;
          let m = 0; for (let i = 0; i < 400; i++) { const x = -a + (2 * a * i) / 400; m = Math.max(m, Math.abs(g(x + 1e-6) - g(x)) / 1e-6); }
          return {
            q: R`Find the smallest $M$ with $|g(x)-g(y)|\le M|x-y|$ for all $x,y\in[-${a},${a}]$, where $g(x)=x^3-${f.co(p)}x$.`, a: ans, v: Math.abs(m - ans) < 1e-4 * ans,
            hint: R`The mean value theorem turns this into the maximum of $|g'|$.`,
            why: [R`By the MVT every slope $\frac{g(x)-g(y)}{x-y}$ is a value of $g'$, and slopes approach $|g'|$ at each point. So $M=\max|g'|$.`, R`$g'(x)=3x^2-${p}$ runs from $-${p}$ at $x=0$ to $${3 * a * a - p}$ at $x=\pm${a}$.`, R`The larger absolute value is $M=${ans}$.`],
          };
        },
        {
          lv: 2, q: R`Which set can be **exactly** the set of discontinuities of some nondecreasing $g:\R\to\R$?`, hint: R`A monotone function has only jumps. How many disjoint open jump intervals fit on the line?`,
          mc: [R`$\Q$`, R`$\R\setminus\Q$`, R`The Cantor set`, R`$[0,1]$`],
          why: [R`Each discontinuity is a jump $\left(g(x^-),g(x^+)\right)$, and these intervals are disjoint. Each contains a rational, so there are at most countably many.`, R`The irrationals, the Cantor set and $[0,1]$ are all uncountable, so they are impossible.`, R`$\Q$ works: enumerate $\Q=\{q_1,q_2,\dots\}$ and let $g(x)=\sum_{q_n\le x}2^{-n}$, which jumps by $2^{-n}$ at $q_n$ and is continuous elsewhere.`],
        },
        (r) => {
          const n = r.int(2, 9), L = r.int(1, 6), W = [], l = L === 1 ? "" : L;
          while (W.length < 3) { const b = r.int(3, 11), a = r.int(2, b - 1); if (f.gcd(a, b) === 1 && !W.some((w) => w[0] === a && w[1] === b)) W.push([a, b]); }
          return {
            lv: 3, q: R`For which $d$ is it true that **every** continuous $g:[0,${L}]\to\R$ with $g(0)=g(${L})$ has a point $x$ with $g(x)=g(x+d)$?`, mc: [R`$d=${f.frac(L, n)}$`, ...W.map(([a, b]) => R`$d=${f.frac(L * a, b)}$`)],
            hint: R`Let $h(x)=g(x+d)-g(x)$ and add up $h(0)+h(d)+h(2d)+\cdots$. When does that telescope to $g(${L})-g(0)$?`,
            why: [R`For $d=${f.frac(L, n)}$, $${n}$ steps of length $d$ fill the interval. Let $h(x)=g(x+d)-g(x)$ on $[0,${L}-d]$. Then $h(0)+h(d)+\dots+h(${L}-d)=g(${L})-g(0)=0$.`, R`So the values of $h$ at these points can't all be positive or all negative, and the IVT gives a zero of $h$.`, R`For the other options $\frac{${L}}d$ is not an integer. Take $g(x)=\sin^2\!\left(\frac{\pi x}d\right)-${L === 1 ? "x" : `\\frac x{${L}}`}\sin^2\!\left(\frac{${l}\pi}d\right)$. Then $g(0)=g(${L})=0$ but $g(x+d)-g(x)=-${L === 1 ? "d" : `\\frac d{${L}}`}\sin^2\frac{${l}\pi}d\ne0$ for all $x$.`],
          };
        },
        {
          lv: 2, q: R`"If $g:(0,1)\to\R$ is continuous and bounded, it is uniformly continuous." Which step fails?`, keep: true, ans: 3, hint: R`Where can the limit $c$ be?`,
          mc: [R`If not, some $\varepsilon>0$ and $x_n,y_n\in(0,1)$ have $|x_n-y_n|<\frac1n$ but $|g(x_n)-g(y_n)|\ge\varepsilon$`, R`By Bolzano-Weierstrass, a subsequence $x_{n_k}$ converges to some $c$`, R`Since $|x_{n_k}-y_{n_k}|\to0$, also $y_{n_k}\to c$`, R`By continuity $g(x_{n_k})\to g(c)$ and $g(y_{n_k})\to g(c)$, contradicting the gap of $\varepsilon$`],
          why: [R`The negation of uniform continuity and the two limits are right: $(x_n)$ is bounded, so $c$ exists in $[0,1]$.`, R`But $c$ may be $0$ or $1$, where $g$ is not defined, so continuity at $c$ is meaningless.`, R`$g(x)=\sin\frac1x$ is a genuine counterexample. On a compact domain $c$ stays inside, and the same argument is the proof of Heine-Cantor.`],
        },
        {
          lv: 2, q: R`Order the proof: a continuous $g:K\to\R$ on a nonempty compact $K$ attains its maximum.`, hint: R`Start with values approaching the supremum, which may not be known to be finite yet.`,
          order: [R`Let $M=\sup g(K)\in(-\infty,\infty]$ and choose $x_n\in K$ with $g(x_n)\to M$`, R`By compactness some subsequence satisfies $x_{n_k}\to c\in K$`, R`By continuity at $c$, $g(x_{n_k})\to g(c)$`, R`By uniqueness of limits $M=g(c)$, so $M$ is finite and is attained`],
          why: [R`The sequence must exist before a subsequence can be taken.`, R`Continuity can be used only once the limit point $c\in K$ is known.`, R`Finiteness of $M$ comes out at the end for free, so you don't need to prove boundedness separately.`],
        },
        {
          lv: 2, q: R`$g:\R\to\R$ is continuous. Select every statement that must be true.`, hint: R`Try $e^x$, $\arctan x$ and $x^2$.`,
          multi: [[R`If $K$ is compact, $g(K)$ is compact`, true], [R`If $K$ is compact, $g^{-1}(K)$ is compact`, false], [R`If $F$ is closed, $g(F)$ is closed`, false], [R`If $g$ is injective, it is strictly monotone`, true], [R`If $g(x)=0$ for all rational $x$, then $g=0$`, true], [R`If $U$ is open, $g(U)$ is open`, false]],
          why: [R`Images of compact sets are compact. Preimages needn't be: for $\arctan$, $g^{-1}([-2,2])=\R$.`, R`$e^x$ maps the closed set $\R$ onto $(0,\infty)$, which isn't closed. $x^2$ maps the open $(-1,1)$ onto $[0,1)$, which isn't open.`, R`An injective continuous function that went up then down would repeat a value by the IVT, so it is strictly monotone.`, R`Every real $x$ is a limit of rationals $q_n$, so $g(x)=\lim g(q_n)=0$.`],
        },
        {
          lv: 2, q: R`Let $g:\R\to\R$ be uniformly continuous. Prove there are constants $A,B$ with $|g(x)|\le A|x|+B$ for all $x$.`, hint: R`Take $\delta$ for $\varepsilon=1$ and walk from $0$ to $x$ in steps shorter than $\delta$.`,
          proof: {
            model: [R`Choose $\delta>0$ with $|g(x)-g(y)|<1$ whenever $|x-y|<\delta$.`, R`Let $x\in\R$ and let $n=\lfloor 2|x|/\delta\rfloor+1$, so $\frac{|x|}n<\frac\delta2<\delta$. Put $x_j=\frac{jx}n$ for $j=0,\dots,n$.`, R`Consecutive points are closer than $\delta$, so $|g(x)-g(0)|\le\sum_{j=1}^n|g(x_j)-g(x_{j-1})|<n\le\frac{2|x|}\delta+1$.`, R`Hence $|g(x)|\le\frac2\delta|x|+1+|g(0)|$. Take $A=\frac2\delta$ and $B=1+|g(0)|$.`],
            rubric: [R`Fixes a single $\delta$ for $\varepsilon=1$ that works on all of $\R$`, R`Uses about $|x|/\delta$ steps from $0$ to $x$`, R`Adds up the increments by the triangle inequality`, R`$A$ and $B$ do not depend on $x$`],
          },
        },
        {
          lv: 3, q: R`Let $K$ be a nonempty compact metric space and $T:K\to K$ satisfy $d(Tx,Ty)<d(x,y)$ for all $x\ne y$. Prove $T$ has exactly one fixed point. Show compactness can't be replaced by completeness.`, hint: R`Minimize $\phi(x)=d(x,Tx)$.`,
          proof: {
            model: [R`$T$ is continuous, since $d(Tx,Ty)\le d(x,y)$. So $\phi(x)=d(x,Tx)$ is continuous: $|\phi(x)-\phi(y)|\le d(x,y)+d(Tx,Ty)\le2d(x,y)$.`, R`$K$ is compact, so $\phi$ attains its minimum at some $p$. If $Tp\ne p$, then $\phi(Tp)=d(Tp,T(Tp))<d(p,Tp)=\phi(p)$, contradicting minimality. So $Tp=p$.`, R`Uniqueness: if $Tp=p$, $Tq=q$ and $p\ne q$, then $d(p,q)=d(Tp,Tq)<d(p,q)$, impossible.`, R`Completeness is not enough: on $[1,\infty)$ let $Tx=x+\frac1x$. For $x\neq y$, $|Tx-Ty|=|x-y|\left(1-\frac1{xy}\right)<|x-y|$, but $Tx>x$ always.`],
            rubric: [R`Shows $\phi(x)=d(x,Tx)$ is continuous and attains a minimum`, R`Uses the strict inequality at $p$ and $Tp$ to force $Tp=p$`, R`Proves uniqueness`, R`Gives a valid complete, noncompact counterexample`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    diff: {
      guide: {
        ideas: [
          R`$g'(a)=\displaystyle\lim_{h\to0}\frac{g(a+h)-g(a)}h$. Differentiable implies continuous. At an interior max or min where $g$ is differentiable, $g'=0$ (Fermat).`,
          R`**MVT:** if $g$ is continuous on $[a,b]$ and differentiable on $(a,b)$, then $g(b)-g(a)=g'(c)(b-a)$ for some $c\in(a,b)$.`,
          R`**Taylor:** $g(x)=\sum_{k<n}\frac{g^{(k)}(a)}{k!}(x-a)^k+\frac{g^{(n)}(c)}{n!}(x-a)^n$ for some $c$ between $a$ and $x$.`,
          R`**Darboux:** a derivative need not be continuous, but it always has the intermediate value property. So $g'$ has no jump discontinuities.`,
        ],
        approach: [
          R`At a glued or special point, go back to the limit definition. Don't differentiate the formula and plug in.`,
          R`To bound $g(b)-g(a)$, or compare a function with its derivative, use the MVT.`,
          R`If second derivatives appear, write a Taylor expansion with remainder at a well-chosen centre, then optimize the step $h$.`,
          R`To find a point with $g'(c)=\dots$, build a helper function with equal endpoint values and use Rolle.`,
        ],
        ex: {
          q: R`Let $g(x)=x^2\sin\frac1x$ for $x\ne0$, $g(0)=0$. Is $g$ differentiable at $0$? Is $g'$ continuous there?`,
          s: [R`$\frac{g(h)-g(0)}h=h\sin\frac1h\to0$, so $g'(0)=0$.`, R`For $x\ne0$, $g'(x)=2x\sin\frac1x-\cos\frac1x$.`, R`The first term tends to $0$ but $\cos\frac1x$ oscillates, so $\lim_{x\to0}g'(x)$ doesn't exist.`],
          a: R`Differentiable with $g'(0)=0$, but $g'$ is not continuous at $0$`,
          fig: fig.plot({ x: [-0.35, 0.35], y: [-0.1, 0.1], fns: [{ f: (x) => (x ? x * x * Math.sin(1 / x) : 0), w: 1.6 }, { f: (x) => x * x, c: 2, dash: true }, { f: (x) => -x * x, c: 2, dash: true }], h: 200, alt: "x squared sin(1/x) squeezed between parabolas" }),
        },
        traps: [
          R`$g'(a)>0$ does not make $g$ increasing near $a$ unless $g'$ is continuous there (or positive nearby).`,
          R`The MVT fails for vector-valued functions: $(\cos t,\sin t)$ on $[0,2\pi]$. Only the inequality $|g(b)-g(a)|\le\sup|g'|\,(b-a)$ survives.`,
          R`If $\lim g'/h'$ doesn't exist, L'Hopital says nothing about $\lim g/h$.`,
        ],
        fig: fig.plot({ x: [0, 4], y: [0, 4], fns: [{ f: (x) => 0.2 * x ** 3 - 1.1 * x * x + 2.1 * x + 0.6 }], segs: [[0.5, 1.4, 3.5, 3.05, { c: 2 }], [1.7, 1.638, 3.7, 2.738, { c: 3, dash: true }]], pts: [[0.5, 1.4, "a", { dx: -10, dy: -8 }], [3.5, 3.05, "b", { dx: 8, dy: 12 }], [2.715, 2.196, "c", { c: 3, dx: 2, dy: 16 }]], nonum: true, alt: "Secant line and a parallel tangent line" }),
        figcap: R`Mean value theorem: some tangent is parallel to the chord.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 8), b = a + r.int(1, 9), t = r.int(0, 2);
          const K = [
            { n: R`\frac1x`, a: f.rootA(a * b), d: (x) => -1 / (x * x), g: (x) => 1 / x, w: [R`The chord slope is $\frac{1/${b}-1/${a}}{${b - a}}=-\frac1{${a * b}}$.`, R`$-\frac1{c^2}=-\frac1{${a * b}}$ gives $c=${f.root(a * b)}$, the geometric mean, which lies in $(${a},${b})$.`] },
            { n: R`x^2`, a: f.fr(a + b, 2), d: (x) => 2 * x, g: (x) => x * x, w: [R`The chord slope is $\frac{${b * b}-${a * a}}{${b - a}}=${a + b}$.`, R`$2c=${a + b}$ gives the midpoint $c=${f.frac(a + b, 2)}$.`] },
            { n: R`\ln x`, a: a === 1 ? (b - a) + "/ln(" + b + ")" : (b - a) + "/ln(" + f.fr(b, a) + ")", d: (x) => 1 / x, g: Math.log, w: [R`The chord slope is $\frac{\ln ${b}-\ln ${a}}{${b - a}}=\frac{1}{${b - a}}\ln${f.frac(b, a)}$.`, R`$\frac1c$ equals that slope, so $c=\frac{${b - a}}{\ln(${f.frac(b, a)})}$.`] },
          ][t];
          return { q: R`Find the point $c\in(${a},${b})$ given by the mean value theorem for $g(x)=${K.n}$ on $[${a},${b}]$.`, a: K.a, v: bisect((x) => K.d(x) - (K.g(b) - K.g(a)) / (b - a), a, b), why: K.w };
        },
        (r) => {
          const b = r.int(1, 8), t = r.int(0, 2), n = b === 1 ? "|x|" : "|x|^{" + b + "}";
          const Q = [["$g$ is differentiable at $0$", "(1,inf)"], ["$g'$ exists everywhere and is continuous at $0$", "(" + (b + 1) + ",inf)"], ["$g'$ exists everywhere and is bounded on $[-1,1]$", "[" + (b + 1) + ",inf)"]][t];
          return {
            lv: 2, q: R`Let $g(x)=|x|^{s}\sin\dfrac1{${n}}$ for $x\ne0$ and $g(0)=0$. For which real $s$ is it true that ${Q[0]}?`, iv: Q[1],
            hint: R`The difference quotient at $0$ has size $|h|^{s-1}$. For $x\neq0$ the worst term of $g'$ has size $|x|^{s-${b + 1}}$.`,
            why: [R`At $0$: $\left|\frac{g(h)}h\right|=|h|^{s-1}\left|\sin|h|^{-${b}}\right|$, which tends to $0$ iff $s>1$. For $s\le1$ it oscillates with no limit.`, R`For $x>0$: $g'(x)=s\,x^{s-1}\sin x^{-${b}}-${f.co(b)}x^{s-${b + 1}}\cos x^{-${b}}$ (and $g$ is even).`, [R`Only the first line matters here, so the answer is $s>1$. The size of $g'$ elsewhere is irrelevant.`, R`The cosine term tends to $0$ iff $s>${b + 1}$, so $g'(x)\to0=g'(0)$ exactly for $s>${b + 1}$.`, R`The cosine term is bounded near $0$ iff $s-${b + 1}\ge0$. At $s=${b + 1}$ it oscillates but stays bounded, so the endpoint is included.`][t]],
          };
        },
        (r) => {
          const p = r.int(-5, 9), q = r.nz(-4, 6), M = r.int(1, 8), k = r.int(2, 5), n = 4000, h = k / n;
          let y = p, s = q; for (let i = 0; i < n; i++) { y += s * h + (M * h * h) / 2; s += M * h; }
          return {
            q: R`$g$ is twice differentiable on $\R$ with $g(0)=${p}$, $g'(0)=${q}$ and $g''(x)\le${M}$ for all $x$. What is the largest possible value of $g(${k})$?`, a: f.fr(2 * p + 2 * q * k + M * k * k, 2), v: y,
            hint: R`Taylor's theorem about $0$ with a second-order remainder.`,
            why: [R`$g(${k})=g(0)+${k}g'(0)+\frac{g''(c)}2\cdot${k}^2$ for some $c\in(0,${k})$.`, R`So $g(${k})\le${p}+${f.par(q)}\cdot${k}+\frac{${M}\cdot${k * k}}2=${f.frac(2 * p + 2 * q * k + M * k * k, 2)}$.`, R`The quadratic with $g''\equiv${M}$ reaches this, so the bound is the maximum.`],
          };
        },
        {
          lv: 2, q: R`Which function is differentiable with $g'(0)>0$ but is **not** increasing on any interval around $0$?`, hint: R`If $g'$ is continuous at $0$ and positive there, $g$ is increasing nearby.`,
          mc: [R`$g(x)=x+2x^2\sin\frac1x$`, R`$g(x)=x+x^3\sin\frac1x$`, R`$g(x)=x-5x^2$`, R`$g(x)=2x+|x|$`],
          why: [R`$x+2x^2\sin\frac1x$: $g'(0)=1$, and $g'(x)=1+4x\sin\frac1x-2\cos\frac1x$. At $x=\frac1{2\pi n}$ this is $-1$, so $g$ decreases arbitrarily close to $0$.`, R`$x+x^3\sin\frac1x$ has $g'=1+3x^2\sin\frac1x-x\cos\frac1x\to1$, so it is increasing near $0$.`, R`$x-5x^2$ has $g'=1-10x>0$ for $x<\frac1{10}$, so it increases near $0$.`, R`$2x+|x|$ has one-sided slopes $1$ and $3$, so it is not differentiable at $0$ (and it is increasing anyway).`],
        },
        {
          lv: 3, q: R`Select every $g:\R\to\R$ that is the derivative of some differentiable function on $\R$.`, hint: R`Darboux's theorem rules some out, but the intermediate value property alone is not sufficient.`,
          multi: [[R`$g(x)=|x|$`, true], [R`$g(x)=\lfloor x\rfloor$`, false], [R`$g(x)=2x\sin\frac1x-\cos\frac1x$ for $x\ne0$, $g(0)=0$`, true], [R`$g(x)=\sin\frac1x$ for $x\ne0$, $g(0)=0$`, true], [R`$g(x)=\sin\frac1x$ for $x\ne0$, $g(0)=1$`, false]],
          why: [R`$|x|$ is continuous, so $\int_0^x|t|dt$ works. $\lfloor x\rfloor$ has jumps, which Darboux forbids.`, R`The third is the derivative of $x^2\sin\frac1x$ (value $0$ at $0$).`, R`$\left(x^2\cos\frac1x\right)'=2x\cos\frac1x+\sin\frac1x$. So $\sin\frac1x$ with $g(0)=0$ is a derivative minus a continuous function, hence a derivative.`, R`If both $g(0)=0$ and $g(0)=1$ versions were derivatives, their difference, $1$ at $0$ and $0$ elsewhere, would be a derivative, contradicting Darboux.`],
        },
        {
          lv: 2, q: R`"If $g$ is differentiable on $\R$, then $g'$ is continuous at every $a$." Which step fails?`, keep: true, ans: 3, hint: R`Does $c_x$ take every value near $a$?`,
          mc: [R`For $x\ne a$ the MVT gives $c_x$ strictly between $a$ and $x$ with $\frac{g(x)-g(a)}{x-a}=g'(c_x)$`, R`As $x\to a$ the left side tends to $g'(a)$, so $g'(c_x)\to g'(a)$`, R`Also $c_x\to a$ as $x\to a$, since $c_x$ is squeezed between $a$ and $x$`, R`Therefore $\displaystyle\lim_{t\to a}g'(t)=g'(a)$`],
          why: [R`The MVT, the definition of $g'(a)$ and the squeeze are all used correctly.`, R`This only shows $g'(t)\to g'(a)$ along the special points $t=c_x$. Other $t$ near $a$ may never be a $c_x$.`, R`$x^2\sin\frac1x$ shows the conclusion is false at $a=0$. The argument does prove: *if* $\lim_{t\to a}g'(t)$ exists, it equals $g'(a)$.`],
        },
        {
          lv: 2, q: R`Let $g$ be differentiable on $[a,b]$ with $g'(a)<\lambda<g'(b)$. Order the proof that $g'(c)=\lambda$ for some $c\in(a,b)$.`, hint: R`Subtract a line so the target slope becomes $0$.`,
          order: [R`Let $h(x)=g(x)-\lambda x$, so $h'(a)<0<h'(b)$`, R`$h$ is continuous on $[a,b]$, so it attains its minimum at some $c\in[a,b]$`, R`$h'(a)<0$ makes $h$ smaller than $h(a)$ just to the right of $a$, and $h'(b)>0$ makes $h$ smaller than $h(b)$ just to the left of $b$, so $c\ne a,b$`, R`At the interior minimum, $h'(c)=0$ by Fermat's theorem`, R`Hence $g'(c)=\lambda$`],
          why: [R`Everything concerns $h$, so it is defined first.`, R`The minimum point $c$ must exist before you can rule out that it is an endpoint.`, R`Fermat's theorem needs $c$ interior. Note the proof never uses continuity of $g'$, which is the whole point of Darboux's theorem.`],
        },
        {
          lv: 2, q: R`$g$ is differentiable on $\R$, $g(0)=0$, and $|g'(x)|\le|g(x)|$ for all $x$. Prove $g\equiv0$.`, hint: R`On $[0,\frac12]$ let $M=\max|g|$ and use the MVT.`,
          proof: {
            model: [R`Suppose $g(a)=0$. Let $I=[a-\frac12,a+\frac12]$ and $M=\max_I|g|$, which exists since $g$ is continuous on a compact interval.`, R`For $x\in I$, the MVT gives $|g(x)|=|g(x)-g(a)|=|g'(c)||x-a|\le|g(c)|\cdot\frac12\le\frac M2$, because $c\in I$.`, R`Taking the maximum over $x\in I$: $M\le\frac M2$, so $M=0$ and $g=0$ on $I$.`, R`Start at $a=0$. Then $g$ vanishes on $[-\frac12,\frac12]$, so we may repeat with $a=\pm\frac12$, then $\pm1$, and so on. By induction $g=0$ on $[-\frac n2,\frac n2]$ for every $n$, so $g\equiv0$.`],
            rubric: [R`Works on an interval of length less than needed to get a factor below $1$`, R`Applies the MVT and bounds $|g'(c)|$ by $\max|g|$`, R`Concludes $M\le\frac12M$ so $M=0$`, R`Extends from the small interval to all of $\R$`],
          },
        },
        {
          lv: 3, q: R`$g:\R\to\R$ is twice differentiable with $|g(x)|\le A$ and $|g''(x)|\le B$ for all $x$, where $A,B>0$. Prove $|g'(x)|\le2\sqrt{AB}$ for all $x$.`, hint: R`Expand $g(x+h)$ about $x$ to second order, solve for $g'(x)$ and choose the best $h$.`,
          proof: {
            model: [R`Fix $x$ and $h>0$. Taylor's theorem gives $c$ with $g(x+h)=g(x)+g'(x)h+\frac{g''(c)}2h^2$.`, R`So $g'(x)=\frac{g(x+h)-g(x)}h-\frac h2g''(c)$ and $|g'(x)|\le\frac{2A}h+\frac{Bh}2$.`, R`This holds for every $h>0$. Choose $h=2\sqrt{A/B}$, which minimizes the right side.`, R`Then $\frac{2A}h=\sqrt{AB}$ and $\frac{Bh}2=\sqrt{AB}$, so $|g'(x)|\le2\sqrt{AB}$.`],
            rubric: [R`Correct second-order Taylor formula with remainder`, R`Solves for $g'(x)$ and bounds with $A$ and $B$`, R`Chooses $h$ depending on $A,B$ only`, R`Arithmetic gives exactly $2\sqrt{AB}$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    riemann: {
      guide: {
        ideas: [
          R`For bounded $g$ on $[a,b]$ and a partition $P$: $L(g,P)=\sum m_i\Delta x_i$, $U(g,P)=\sum M_i\Delta x_i$. $g$ is integrable iff for every $\varepsilon>0$ some $P$ has $U-L<\varepsilon$.`,
          R`Continuous functions, monotone functions, and bounded functions with finitely many discontinuities are integrable.`,
          R`**Lebesgue's criterion:** a bounded $g$ is Riemann integrable iff its discontinuities form a set of measure zero.`,
          R`**FTC:** if $g$ is integrable, $G(x)=\int_a^xg$ is Lipschitz, and $G'(c)=g(c)$ wherever $g$ is continuous at $c$. If $G'=g$ everywhere **and $g$ is integrable**, then $\int_a^bg=G(b)-G(a)$.`,
        ],
        approach: [
          R`To prove integrability: isolate the bad points in intervals of small total length, and control the oscillation $M_i-m_i$ elsewhere.`,
          R`To evaluate $\lim\sum$, pull out $\frac1n$ and read $\frac kn$ as $x$: it is $\int_0^1$.`,
          R`For $\frac d{dx}\int_{u(x)}^{v(x)}g$, use $g(v)v'-g(u)u'$.`,
          R`For limits of integrals involving a continuous $g$, split the domain: a small piece where the kernel concentrates, and the rest where it is tiny.`,
        ],
        ex: {
          q: R`Show a nondecreasing $g$ on $[a,b]$ is integrable.`,
          s: [R`Use $n$ equal pieces. On each piece $M_i=g(x_i)$ and $m_i=g(x_{i-1})$.`, R`$U-L=\frac{b-a}n\sum(g(x_i)-g(x_{i-1}))=\frac{(b-a)(g(b)-g(a))}n$, since the sum telescopes.`, R`This is below $\varepsilon$ for large $n$. No continuity was needed.`],
          a: R`Integrable by the Riemann criterion`,
        },
        traps: [
          R`$|g|$ integrable does not give $g$ integrable: take $+1$ on rationals and $-1$ on irrationals.`,
          R`A derivative need not be Riemann integrable, so the FTC needs that hypothesis.`,
          R`Pointwise limits of integrable functions can fail to be integrable: list the rationals and switch them on one at a time.`,
        ],
        fig: fig.plot({ x: [0, 4.2], y: [0, 4.6], polys: [0, 1, 2, 3].flatMap((i) => [{ pts: [[i, 0], [i, (i + 1) ** 2 / 4], [i + 1, (i + 1) ** 2 / 4], [i + 1, 0]], c: 2 }, { pts: [[i, 0], [i, i * i / 4], [i + 1, i * i / 4], [i + 1, 0]], c: 1 }]), fns: [{ f: (x) => (x * x) / 4, c: 3 }], step: [1, 1], alt: "Upper and lower sums for an increasing function" }),
        figcap: R`$U-L$ is the total area of the gap boxes. For a monotone function they stack into one thin column.`,
      },
      qs: [
        (r) => {
          const p = r.int(1, 3), k = r.int(1, 4), n = r.int(3, 12), h = k / n;
          let U = 0, L = 0; for (let i = 1; i <= n; i++) { U += (i * h) ** p * h; L += ((i - 1) * h) ** p * h; }
          return {
            q: R`Split $[0,${k}]$ into $${n}$ equal pieces. For $g(x)=${p === 1 ? "x" : "x^{" + p + "}"}$, find $U(g,P)-L(g,P)$.`, a: f.fr(k ** (p + 1), n), v: U - L,
            hint: R`$g$ is increasing, so the difference of sums telescopes.`,
            why: [R`On each piece the sup is at the right end and the inf at the left end.`, R`$U-L=\frac{${k}}{${n}}\sum_{i=1}^{${n}}\left(g(x_i)-g(x_{i-1})\right)=\frac{${k}}{${n}}\left(g(${k})-g(0)\right)$.`, R`That is $\frac{${k}}{${n}}\cdot${k ** p}=${f.frac(k ** (p + 1), n)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 5), p = r.int(2, 6), b = r.int(2, 4);
          const K = r.pick([
            { s: R`\sum_{k=1}^{${b === 1 ? "" : b}n}\frac1{n+k}`, S: (n) => num.sum((k) => 1 / (n + k), 1, b * n), a: "ln(" + (b + 1) + ")", w: [R`Pull out $\frac1n$: $\frac1{n+k}=\frac1n\cdot\frac1{1+k/n}$. With $x=\frac kn$ running over $(0,${b}]$, this is a Riemann sum for $\int_0^{${b}}\frac{dx}{1+x}$.`, R`The integral is $\ln(1+${b})=\ln${b + 1}$. Each term tends to $0$, but the number of terms grows, so the limit is not $0$.`] },
            { s: R`\sum_{k=1}^n\frac n{${a === 1 ? "" : a * a}n^2+k^2}`, S: (n) => num.sum((k) => n / (a * a * n * n + k * k), 1, n), a: a === 1 ? "pi/4" : "arctan(1/" + a + ")/" + a, w: [R`Divide by $n^2$: the term is $\frac1n\cdot\frac1{${a * a}+(k/n)^2}$, a Riemann sum for $\int_0^1\frac{dx}{${a * a}+x^2}$.`, R`The integral is ${a === 1 ? R`$\arctan1=\frac\pi4$` : R`$\frac1{${a}}\arctan\frac1{${a}}$`}.`] },
            { s: R`\frac1{n^{${p + 1}}}\sum_{k=1}^nk^{${p}}`, S: (n) => num.sum((k) => (k / n) ** p / n, 1, n), a: "1/" + (p + 1), w: [R`This is $\frac1n\sum\left(\frac kn\right)^{${p}}$, a Riemann sum for $\int_0^1x^{${p}}dx$.`, R`The integral is $\frac1{${p + 1}}$.`] },
            { s: R`\frac1n\sum_{k=1}^n\sin\frac{k\pi}{${b}n}`, S: (n) => num.sum((k) => Math.sin((k * Math.PI) / (b * n)) / n, 1, n), a: { 2: "2/pi", 3: "3/(2pi)", 4: "4/pi*(1-sqrt(2)/2)" }[b], w: [R`This is a Riemann sum for $\int_0^1\sin\frac{\pi x}{${b}}dx$.`, R`The integral is $\frac{${b}}\pi\left(1-\cos\frac\pi{${b}}\right)=${{ 2: R`\frac2\pi`, 3: R`\frac3{2\pi}`, 4: R`\frac4\pi\left(1-\frac{\sqrt2}2\right)` }[b]}$.`] },
          ]);
          return { lv: 2, q: R`Evaluate $\displaystyle\lim_{n\to\infty}${K.s}$.`, a: K.a, v: 2 * K.S(20000) - K.S(10000), hint: R`Pull out a factor $\frac1n$ and write the rest in terms of $\frac kn$.`, why: K.w };
        },
        (r) => {
          const a = r.int(1, 5), p = r.int(2, 4), c = r.int(1, 6), g = (t) => Math.sqrt(c + Math.pow(t, p));
          return {
            q: R`For $x>0$ let $G(x)=\displaystyle\int_{${f.co(a)}x}^{x^2}\sqrt{${c}+t^{${p}}}\,dt$. Find $G'(x)$.`, a: `2x*sqrt(${c}+x^${2 * p})-${a}*sqrt(${c}+${a ** p}*x^${p})`, dom: "pos", v: (x) => num.d((y) => num.int(g, a * y, y * y, 200), x),
            why: [R`With $H(u)=\int_0^u\sqrt{${c}+t^{${p}}}dt$ we have $G(x)=H(x^2)-H(${f.co(a)}x)$ and $H'(u)=\sqrt{${c}+u^{${p}}}$, since the integrand is continuous.`, R`Chain rule: $G'(x)=2x\,H'(x^2)-${a === 1 ? "" : a}H'(${f.co(a)}x)$.`, R`So $G'(x)=2x\sqrt{${c}+x^{${2 * p}}}-${f.co(a)}\sqrt{${c}+${a === 1 ? "" : a ** p}x^{${p}}}$. Forgetting the inner derivatives $2x$ and $${a}$ is the usual error.`],
          };
        },
        (r) => ({
          lv: 2, q: R`Select every function that is Riemann integrable on $[0,1]$.`, hint: R`Is it bounded? Then find the set of discontinuities and ask whether it has measure zero.`,
          ...pool(r, [
            [R`$g(\frac pq)=\frac1q$ in lowest terms, $g=0$ at irrationals`, R`Thomae's function ($\frac1q$ at $\frac pq$) is discontinuous only at rationals, a countable set, so it is integrable (integral $0$).`],
            [R`$g(x)=\sin\frac1x$ for $x>0$, $g(0)=7$`, R`$\sin\frac1x$ is bounded with one discontinuity, at $0$. The value $7$ there is irrelevant.`],
            [R`The indicator function of the Cantor set`, R`The Cantor set's indicator is discontinuous only on the Cantor set, which has measure zero.`],
            [R`A nondecreasing function with a jump at every rational`, R`Monotone functions on $[0,1]$ are always integrable, however many jumps they have.`],
            [R`$g(x)=\left\lfloor\frac1x\right\rfloor x$ for $x>0$, $g(0)=0$`, R`$x\lfloor\frac1x\rfloor$ lies in $(0,1]$ for $0<x\le1$ and jumps only at points $\frac1n$ (plus $0$), so it is integrable.`],
          ], [
            [R`$g=1$ on rationals, $g=0$ on irrationals`, R`The indicator of $\Q$ has $U=1$ and $L=0$ for every partition.`],
            [R`$g(x)=\frac1{\sqrt x}$ for $x>0$, $g(0)=0$`, R`$\frac1{\sqrt x}$ is unbounded, so upper sums are infinite. Its *improper* integral exists, which is a different notion.`],
            [R`The indicator of a closed nowhere dense set of measure $\frac12$`, R`A closed nowhere dense set is its own boundary, so the indicator is discontinuous on all of it, and that has measure $\frac12>0$.`],
            [R`$g(x)=x$ on rationals, $g(x)=-x$ on irrationals`, R`$\pm x$ is discontinuous at every $x>0$, although $|g(x)|=x$ is perfectly integrable.`],
          ], 2, 2),
        }),
        (r) => {
          const n = r.int(3, 9), m = r.int(1, 4), T = num.sum((k) => k * (2 * k + 1), 0, n - 1);
          return {
            q: R`Evaluate $\displaystyle\int_0^{${n}}${f.co(m)}x\lfloor x\rfloor\,dx$.`, a: f.fr(m * T, 2), v: num.sum((k) => num.int((x) => m * x * Math.floor(x), k, k + 1, 20), 0, n - 1),
            hint: R`On $[k,k+1)$ the floor is the constant $k$.`,
            why: [R`The integrand has finitely many jumps, so it is integrable. Split at the integers.`, R`$\int_k^{k+1}kx\,dx=\frac{k\left((k+1)^2-k^2\right)}2=\frac{k(2k+1)}2$.`, R`$\sum_{k=0}^{${n - 1}}\frac{k(2k+1)}2=${f.frac(T, 2)}$${m === 1 ? "." : R`, and multiplying by $${m}$ gives $${f.frac(m * T, 2)}$.`}`],
          };
        },
        {
          lv: 3, q: R`"If $G$ is differentiable on $[0,1]$, then $G'$ is Riemann integrable and $\int_0^1G'=G(1)-G(0)$." Which step fails?`, keep: true, ans: 3, hint: R`The MVT chooses the sample points. Are you allowed to choose them?`,
          mc: [R`Take any partition $0=x_0<\dots<x_n=1$`, R`By the MVT, $G(x_i)-G(x_{i-1})=G'(c_i)(x_i-x_{i-1})$ for some $c_i$`, R`Adding, $G(1)-G(0)=\sum G'(c_i)(x_i-x_{i-1})$`, R`So Riemann sums of $G'$ converge to $G(1)-G(0)$ as the mesh tends to $0$, and $G'$ is integrable`],
          why: [R`The partition, the MVT and the telescoping sum are correct, and they give the FTC once integrability is *assumed*.`, R`Integrability requires **all** choices of sample points to give nearby sums. Here only one special choice per partition is controlled.`, R`$G(x)=x^2\sin\frac1{x^2}$, $G(0)=0$ is differentiable on $[0,1]$ but $G'$ is unbounded near $0$, so it is not Riemann integrable.`],
        },
        {
          lv: 2, q: R`Order the proof that a continuous $g$ on $[a,b]$ ($a<b$) is Riemann integrable.`, hint: R`Uniform continuity gives one mesh size that works for all pieces.`,
          order: [R`Let $\varepsilon>0$. $g$ is uniformly continuous on the compact $[a,b]$, so some $\delta$ gives $|g(x)-g(y)|<\frac\varepsilon{2(b-a)}$ when $|x-y|<\delta$`, R`Choose a partition $P$ all of whose pieces are shorter than $\delta$`, R`On each piece $M_i-m_i\le\frac\varepsilon{2(b-a)}$`, R`So $U(g,P)-L(g,P)=\sum(M_i-m_i)\Delta x_i\le\frac\varepsilon2<\varepsilon$`, R`By the Riemann criterion $g$ is integrable`],
          why: [R`$\delta$ comes from $\varepsilon$, and the partition from $\delta$.`, R`The oscillation bound uses both the mesh and the choice of $\delta$. Plain (pointwise) continuity would give different $\delta$s on different pieces.`, R`Summing lengths gives the factor $b-a$, which cancels.`],
        },
        {
          lv: 2, q: R`Let $g$ be continuous on $[a,b]$, $g\ge0$, and $\int_a^bg=0$. Prove $g\equiv0$. Why is continuity needed?`, hint: R`If $g(c)>0$, it stays above $\frac{g(c)}2$ on an interval.`,
          proof: {
            model: [R`Suppose $g(c)=\eta>0$ for some $c\in[a,b]$. By continuity there is $\delta>0$ with $g(x)>\frac\eta2$ for $x\in[a,b]$, $|x-c|<\delta$.`, R`This set contains a closed interval $J\subseteq[a,b]$ of some length $\ell>0$ (one-sided if $c$ is an endpoint).`, R`Since $g\ge0$ elsewhere, $\int_a^bg\ge\int_Jg\ge\frac\eta2\,\ell>0$, a contradiction. So $g\equiv0$.`, R`Without continuity it fails: $g(a)=1$ and $g=0$ on $(a,b]$ is integrable, nonnegative, has integral $0$, but is not identically $0$.`],
            rubric: [R`Uses continuity to get a positive lower bound on an interval of positive length`, R`Uses $g\ge0$ off that interval`, R`Handles the endpoint case or remarks on it`, R`Gives a discontinuous counterexample`],
          },
        },
        {
          lv: 3, q: R`Let $g:[0,1]\to[0,\infty)$ be continuous with maximum $M$. Prove $\displaystyle\lim_{n\to\infty}\left(\int_0^1g(x)^n\,dx\right)^{1/n}=M$.`, hint: R`Upper bound: $g\le M$. Lower bound: $g>M-\varepsilon$ on some interval.`,
          proof: {
            model: [R`If $M=0$ then $g\equiv0$ and the claim is trivial. Let $M>0$ and $I_n=\left(\int_0^1g^n\right)^{1/n}$. Since $g^n\le M^n$, $I_n\le M$ for all $n$.`, R`Let $0<\varepsilon<M$. $g$ attains $M$ at some $c$, and by continuity $g>M-\varepsilon$ on an interval $J\subseteq[0,1]$ of length $\ell>0$.`, R`So $\int_0^1g^n\ge\int_Jg^n\ge(M-\varepsilon)^n\ell$, and $I_n\ge(M-\varepsilon)\,\ell^{1/n}$.`, R`$\ell$ is fixed, so $\ell^{1/n}\to1$ and $\liminf I_n\ge M-\varepsilon$. As $\varepsilon$ is arbitrary, $M\le\liminf I_n\le\limsup I_n\le M$.`],
            rubric: [R`Upper bound $I_n\le M$`, R`Interval on which $g>M-\varepsilon$, from continuity at a maximum point`, R`Uses $\ell^{1/n}\to1$ with $\ell$ independent of $n$`, R`Combines $\liminf$ and $\limsup$ and lets $\varepsilon\to0$`],
          },
        },
      ],
    },

    /* ------------------------------------------------------------------ */
    uniform: {
      guide: {
        ideas: [
          R`$g_n\to g$ **uniformly** on $E$ means $\displaystyle\sup_{x\in E}|g_n(x)-g(x)|\to0$. Pointwise lets $N$ depend on $x$. Uniform does not.`,
          R`Uniform limits preserve continuity, and $\int_a^bg_n\to\int_a^bg$. For derivatives you need $g_n'$ to converge uniformly and $g_n(x_0)$ to converge at one point.`,
          R`**M-test:** if $|g_n|\le M_n$ on $E$ and $\sum M_n<\infty$, then $\sum g_n$ converges uniformly. A power series converges uniformly on $|x|\le\rho<R$.`,
          R`**Arzela-Ascoli:** a bounded, equicontinuous sequence in $C(K)$, $K$ compact, has a uniformly convergent subsequence.`,
          R`**Stone-Weierstrass:** polynomials are dense in $C[a,b]$. And $C(K)$ is complete, so the contraction principle applies, as for solving $y'=F(t,y)$.`,
        ],
        approach: [
          R`Find the pointwise limit $g$ first.`,
          R`Compute or bound $\sup|g_n-g|$ with calculus. If a point $x_n$ keeps $|g_n(x_n)-g(x_n)|$ away from $0$, convergence is not uniform.`,
          R`Quick disproof: continuous $g_n$ with a discontinuous limit is never uniform.`,
          R`To find a solution of an integral or differential equation, write it as $y=Ty$ on $C[a,b]$ and show $T$ is a contraction.`,
        ],
        ex: {
          q: R`Does $g_n(x)=\frac{nx}{1+n^2x^2}$ converge uniformly on $[0,1]$?`,
          s: [R`Pointwise: $g_n(0)=0$, and for $x>0$, $g_n(x)\approx\frac1{nx}\to0$. So $g=0$.`, R`But $g_n(\frac1n)=\frac12$ for every $n$, so $\sup|g_n-0|\ge\frac12$.`, R`The bump slides toward $0$ without shrinking.`],
          a: R`No: pointwise to $0$, not uniformly`,
          fig: fig.plot({ x: [0, 1], y: [0, 0.6], fns: [2, 6, 20].map((n) => ({ f: (x) => (n * x) / (1 + n * n * x * x) })), labels: [[0.62, 0.5, "n = 2", { c: 1 }], [0.28, 0.4, "n = 6", { c: 2 }], [0.14, 0.2, "n = 20", { c: 3 }]], h: 190, alt: "Bumps of constant height moving to zero" }),
        },
        traps: [
          R`Uniform convergence of $g_n$ says nothing about $g_n'$: $\frac{\sin(n^2x)}n\to0$ uniformly, but the derivatives $n\cos(n^2x)$ blow up.`,
          R`Uniform on every $[a,b]\subset(0,1)$ is weaker than uniform on $(0,1)$.`,
          R`Dini's theorem needs all of: compact domain, continuous $g_n$, **continuous limit**, monotone in $n$.`,
        ],
        fig: fig.plot({ x: [0, 6.3], y: [-1, 3], area: [{ f: (x) => 1 + Math.sin(x) + 0.45, g: (x) => 1 + Math.sin(x) - 0.45, a: 0, b: 6.3, c: 1 }], fns: [{ f: (x) => 1 + Math.sin(x), c: 1 }, { f: (x) => 1 + Math.sin(x) + 0.3 * Math.sin(7 * x), c: 2 }], nonum: true, h: 190, alt: "Graph staying inside a band around the limit" }),
        figcap: R`Uniform: for $n\ge N$ the whole graph of $g_n$ lies in the $\varepsilon$-band around $g$.`,
      },
      qs: [
        (r) => {
          const p = r.int(1, 7), q = r.int(1, 5), q2 = q * q, cq = (n) => (n === 1 ? "" : n);
          const K = r.pick([
            { s: R`\dfrac{${cq(p)}nx}{1+${cq(q2)}n^2x^2}`, g: (n) => (x) => (p * n * x) / (1 + q2 * n * n * x * x), a: f.fr(p, 2 * q), w: [R`With $u=${cq(q)}nx$ this is ${R`$${f.frac(p, q)}\cdot\frac u{1+u^2}$`}, and $\frac u{1+u^2}\le\frac12$ with equality at $u=1$.`, R`So $M_n=${f.frac(p, 2 * q)}$, constant in $n$. The sequence tends to $0$ pointwise but not uniformly.`] },
            { s: R`\dfrac{${cq(p)}x}{1+${cq(q2)}nx^2}`, g: (n) => (x) => (p * x) / (1 + q2 * n * x * x), a: `${p}/(${2 * q}*sqrt(n))`, w: [R`With $u=${cq(q)}\sqrt n\,x$ this is $\frac{${p}}{${cq(q)}\sqrt n}\cdot\frac u{1+u^2}$, and $\frac u{1+u^2}\le\frac12$ with equality at $u=1$.`, R`So $M_n=\frac{${p}}{${2 * q}\sqrt n}\to0$, and the convergence is uniform.`] },
            { s: R`${cq(p)}x\,e^{-${cq(q)}nx}`, g: (n) => (x) => p * x * Math.exp(-q * n * x), a: `${p}/(${q}*e*n)`, w: [R`The derivative $${cq(p)}e^{-${cq(q)}nx}(1-${cq(q)}nx)$ vanishes at $x=\frac1{${cq(q)}n}$.`, R`The value there is $M_n=\frac{${p}}{${cq(q)}en}\to0$, so the convergence is uniform.`] },
          ]);
          return { q: R`On $[0,\infty)$ let $g_n(x)=${K.s}$. Find $M_n=\displaystyle\sup_{x\ge0}|g_n(x)|$ as a function of $n$.`, a: K.a, dom: "pos", in: "n", at: [1, 2, 5], v: (n) => maxOn(K.g(n), 0, 3), hint: R`Maximize over $x$ with $n$ fixed.`, why: K.w };
        },
        (r) => {
          const c = r.pick([
            [R`g_n(x)=x^n`, R`[0,1)`, 1, R`For each $x<1$, $x^n\to0$. But $\sup_{[0,1)}x^n=1$ for every $n$, reached as $x\to1$.`],
            [R`g_n(x)=x^n`, R`[0,\tfrac12]`, 0, R`$\sup_{[0,1/2]}x^n=2^{-n}\to0$. Staying away from $1$ is what makes it uniform.`],
            [R`g_n(x)=\tfrac xn`, R`\R`, 1, R`$\frac xn\to0$ for each $x$, but $\sup_\R\frac{|x|}n=\infty$ for every $n$.`],
            [R`g_n(x)=\tfrac{\sin(nx)}{\sqrt n}`, R`\R`, 0, R`$|g_n|\le\frac1{\sqrt n}\to0$ for all $x$ at once. (The derivatives $\sqrt n\cos nx$ are another story.)`],
            [R`g_n(x)=nx\,e^{-nx}`, R`[0,\infty)`, 1, R`$g_n(x)\to0$ for each $x$, but $g_n(\frac1n)=e^{-1}$ for every $n$.`],
            [R`g_n(x)=nx\,e^{-nx}`, R`[1,\infty)`, 0, R`$ue^{-u}$ decreases for $u\ge1$, so $\sup_{x\ge1}g_n=ne^{-n}\to0$. The bump at $\frac1n$ is outside the domain.`],
            [R`g_n(x)=x^n(1-x)`, R`[0,1]`, 0, R`The maximum is at $x=\frac n{n+1}$ and is at most $1-x=\frac1{n+1}\to0$.`],
            [R`g_n(x)=(-x)^n`, R`[0,1]`, 2, R`At $x=1$ the values are $(-1)^n$, which don't converge, so there is no pointwise limit on $[0,1]$.`],
            [R`g_n(x)=\sqrt{x^2+\tfrac1n}`, R`\R`, 0, R`$0\le\sqrt{x^2+\frac1n}-|x|\le\frac1{\sqrt n}$ for all $x$. The limit $|x|$ isn't differentiable, though every $g_n$ is.`],
            [R`g_n(x)=\cos(nx)`, R`[0,1]`, 2, R`At $x=1$, $\cos n$ has no limit, so convergence already fails pointwise.`],
          ]);
          return { q: R`Let $${c[0]}$ on $${c[1]}$. How does $(g_n)$ converge?`, mc: ["Uniformly", "Pointwise, but not uniformly", "Not even pointwise"], keep: true, ans: c[2], hint: R`Find the pointwise limit, then the largest gap $\sup|g_n-g|$.`, why: [c[3], ["So $\\sup|g_n-g|\\to0$: uniform convergence.", "So $\\sup|g_n-g|$ does not tend to $0$: pointwise only.", "Uniform convergence would imply pointwise convergence, so both fail."][c[2]]] };
        },
        (r) => {
          const k = r.int(2, 5), c = r.int(1, 9), I = (n) => num.int((x) => c * n * Math.pow(x, k - 1) * Math.pow(1 - Math.pow(x, k), n), 0, 1, 20000);
          return {
            lv: 2, q: R`Let $g_n(x)=${f.co(c)}n\,x${k === 2 ? "" : "^{" + (k - 1) + "}"}(1-x^{${k}})^n$ on $[0,1]$. Find $A=\displaystyle\lim_{n\to\infty}\int_0^1g_n$ and $B=\displaystyle\int_0^1\lim_{n\to\infty}g_n$.`, a: [f.fr(c, k), "0"], labels: ["A", "B"], v: [2 * I(8000) - I(4000), 0],
            hint: R`Substitute $u=1-x^{${k}}$ for the integral. For the pointwise limit, exponential decay beats $n$.`,
            why: [R`With $u=1-x^{${k}}$: $\int_0^1g_n=\frac{${c === 1 ? "" : c}n}{${k}}\int_0^1u^n\,du=\frac{${c === 1 ? "" : c}n}{${k}(n+1)}\to${f.frac(c, k)}$.`, R`For $0<x\le1$, $n(1-x^{${k}})^n\to0$, and $g_n(0)=0$. So the pointwise limit is $0$ and $B=0$.`, R`$A\ne B$, so the convergence can't be uniform: a tall thin bump carries the area into $x=0$.`],
          };
        },
        (r) => {
          const b = r.int(1, 9);
          return {
            lv: 3, q: R`For which real $s$ does $\displaystyle\sum_{n=1}^\infty\frac x{n^{s}\left(1+n${b === 1 ? "" : "^{" + b + "}"}x^2\right)}$ converge uniformly on $\R$?`, iv: "(" + f.fr(2 - b, 2) + ",inf)",
            hint: R`Maximize one term over $x$, then use the M-test. For the converse look at $x=N^{-${b}/2}$ and the terms $N\le n\le2N$.`,
            why: [R`By AM-GM, $1+n^{${b}}x^2\ge2n^{${b}/2}|x|$, so the $n$th term is at most $\frac1{2n^{s+${b}/2}}$, with equality at $x=n^{-${b}/2}$.`, R`The M-test gives uniform convergence when $s+${f.frac(b, 2)}>1$, i.e. $s>${f.frac(2 - b, 2)}$.`, R`Otherwise take $x=N^{-${b}/2}$. For $N\le n\le2N$ each term is at least a constant times $N^{-s-${b}/2}$, so this block is at least a constant times $N^{1-s-${b}/2}\ge1$. Blocks don't become uniformly small, so convergence isn't uniform.`],
          };
        },
        {
          lv: 2, q: R`$g_n\to g$ uniformly on $[0,1]$ (real functions). Select everything that must be true.`, hint: R`For products on a compact interval, ask where boundedness comes from.`,
          multi: [[R`If every $g_n$ is continuous, then $g$ is continuous and $g_n^2\to g^2$ uniformly`, true], [R`If every $g_n$ is differentiable, then $g$ is differentiable`, false], [R`If every $g_n$ is a polynomial of degree at most $5$, so is $g$`, true], [R`If every $g_n$ is a polynomial, so is $g$`, false], [R`If every $g_n$ is Riemann integrable, so is $g$`, true], [R`If $g_n(x_n)=0$ for some $x_n$ and the $g_n$ are continuous, then $g$ has a zero`, true]],
          why: [R`Continuous limits are bounded on $[0,1]$, so $|g_n^2-g^2|=|g_n-g||g_n+g|\to0$ uniformly.`, R`$\sqrt{(x-\frac12)^2+\frac1n}\to|x-\frac12|$ uniformly, and the limit has a corner.`, R`Polynomials of degree $\le5$ form a finite-dimensional, hence closed, subspace of $C[0,1]$. With no degree bound, Weierstrass gives every continuous function as a limit.`, R`Integrability survives uniform limits: discontinuities of $g$ lie in the union of those of the $g_n$.`, R`Pass to $x_{n_k}\to c$. Then $|g(c)|\le|g(c)-g(x_{n_k})|+|g(x_{n_k})-g_{n_k}(x_{n_k})|\to0$.`],
        },
        {
          lv: 2, q: R`Dini's theorem: on a compact set, continuous functions decreasing pointwise to a **continuous** limit converge uniformly. Which example shows "compact" can't be dropped?`, hint: R`You need continuous functions, decreasing in $n$ at every point, continuous limit, and failure of uniformity.`,
          mc: [R`$x^n$ on $(0,1)$`, R`$x^n$ on $[0,1]$`, R`$nxe^{-nx}$ on $[0,1]$`, R`$\frac1n\sin x$ on $(0,\pi)$`],
          why: [R`On $(0,1)$, $x^n$ decreases to the continuous function $0$, but $\sup x^n=1$. Only compactness is missing.`, R`On $[0,1]$ the limit of $x^n$ is discontinuous at $1$. That shows the *continuous limit* hypothesis matters, not compactness.`, R`$nxe^{-nx}$ on the compact $[0,1]$ is not monotone in $n$, so it tests the monotone hypothesis.`, R`$\frac1n\sin x$ is bounded by $\frac1n$, so it does converge uniformly and is no counterexample.`],
        },
        {
          lv: 3, q: R`Select every family $\mathcal F$ such that each sequence in $\mathcal F$ has a subsequence converging uniformly on $[0,1]$.`, hint: R`Arzela-Ascoli: check a uniform bound and a common modulus of continuity.`,
          multi: [[R`$\{g:|g|\le1\text{ and }|g'|\le1\text{ on }[0,1]\}$, $g$ differentiable`, true], [R`$\{\sin(nx):n\ge1\}$`, false], [R`$\left\{\int_0^xh(t)\,dt:h\text{ continuous},\ |h|\le1\right\}$`, true], [R`$\{x+c:c\in\R\}$`, false], [R`$\left\{g\in C^1[0,1]:g(0)=0,\ \int_0^1|g'|^2\le1\right\}$`, true]],
          why: [R`Bounded derivative gives $|g(x)-g(y)|\le|x-y|$, so the first family is bounded and equicontinuous. The same estimate covers $\int_0^xh$.`, R`$\sin(nx)$ swings by $1$ over an interval of length $\frac\pi{2n}$, so it isn't equicontinuous. For fixed $n$, $\int_0^1(\sin nx-\sin mx)^2dx$ has limit at least $\frac12$ as $m\to\infty$, so no subsequence is Cauchy.`, R`$x+c$ is equicontinuous but unbounded: $x+n$ has no convergent subsequence.`, R`Cauchy-Schwarz: $|g(x)-g(y)|=\left|\int_y^xg'\right|\le\sqrt{|x-y|}$. That is equicontinuity, and with $g(0)=0$ also $|g|\le1$.`],
        },
        {
          lv: 2, q: R`$g_n$ continuous on $E$, $g_n\to g$ uniformly. Order the proof that $g$ is continuous at $a\in E$.`, hint: R`An $\frac\varepsilon3$ argument. Which index is frozen before $\delta$ is chosen?`,
          order: [R`Let $\varepsilon>0$ and choose $N$ with $|g_N(x)-g(x)|<\frac\varepsilon3$ for **all** $x\in E$`, R`$g_N$ is continuous at $a$, so choose $\delta$ with $|g_N(x)-g_N(a)|<\frac\varepsilon3$ when $|x-a|<\delta$`, R`For $|x-a|<\delta$ write $|g(x)-g(a)|\le|g(x)-g_N(x)|+|g_N(x)-g_N(a)|+|g_N(a)-g(a)|$`, R`Each term is below $\frac\varepsilon3$, so $|g(x)-g(a)|<\varepsilon$`],
          why: [R`$\delta$ belongs to the single function $g_N$, so $N$ must be fixed first.`, R`Uniformity is used in the first term of the split: $x$ varies, but $N$ does not depend on it. With pointwise convergence that term is uncontrolled.`, R`The last line just adds the three bounds.`],
        },
        {
          lv: 2, q: R`Let $g:[0,1]\to\R$ be continuous with $\displaystyle\int_0^1x^ng(x)\,dx=0$ for all $n=0,1,2,\dots$. Prove $g\equiv0$.`, hint: R`Show $\int_0^1g^2=0$ using polynomial approximation.`,
          proof: {
            model: [R`By linearity $\int_0^1p(x)g(x)\,dx=0$ for every polynomial $p$.`, R`By the Weierstrass approximation theorem there are polynomials $p_k\to g$ uniformly on $[0,1]$.`, R`$g$ is bounded, say $|g|\le M$, so $\left|\int_0^1g^2-\int_0^1p_kg\right|\le\int_0^1|g-p_k||g|\le M\sup|g-p_k|\to0$.`, R`Since $\int p_kg=0$ for all $k$, $\int_0^1g^2=0$. As $g^2$ is continuous and nonnegative, $g^2\equiv0$, so $g\equiv0$.`],
            rubric: [R`Extends the hypothesis to all polynomials`, R`Applies Weierstrass to get uniform approximation`, R`Justifies passing to the limit under the integral`, R`Finishes with continuity and $g^2\ge0$`],
          },
        },
        {
          lv: 3, q: R`Let $h:[0,1]\to\R$ be continuous. Prove there is exactly one continuous $y:[0,1]\to\R$ with $y(x)=h(x)+\dfrac12\displaystyle\int_0^x\cos(t\,y(t))\,dt$ for all $x\in[0,1]$.`, hint: R`Define $T$ on $C[0,1]$ by the right side and estimate $\|Tu-Tv\|_\infty$.`,
          proof: {
            model: [R`$X=C[0,1]$ with $\|u\|=\max|u|$ is complete, because uniform limits of continuous functions are continuous. Define $(Tu)(x)=h(x)+\frac12\int_0^x\cos(tu(t))dt$. The integrand is continuous, so $Tu$ is continuous and $T:X\to X$.`, R`By the MVT $|\cos a-\cos b|\le|a-b|$. So $|\cos(tu(t))-\cos(tv(t))|\le t|u(t)-v(t)|\le\|u-v\|$ for $t\in[0,1]$.`, R`Hence $|(Tu)(x)-(Tv)(x)|\le\frac12\int_0^x\|u-v\|dt\le\frac12\|u-v\|$ for every $x$, so $\|Tu-Tv\|\le\frac12\|u-v\|$.`, R`$T$ is a contraction of a nonempty complete metric space, so it has exactly one fixed point. Fixed points of $T$ are exactly the continuous solutions of the equation.`],
            rubric: [R`States that $C[0,1]$ with the sup norm is complete`, R`Checks that $T$ maps $C[0,1]$ to itself`, R`Proves the contraction estimate with a constant below $1$`, R`Deduces both existence and uniqueness`],
          },
        },
      ],
    },
  });
})();
