/* Advanced Numerical Analysis */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;

  /* exact rationals [n, d] */
  const q = (n, d = 1) => { const g = n === 0 ? Math.abs(d) : f.gcd(n, d), s = d < 0 ? -1 : 1; return [(s * n) / g + 0, (s * d) / g]; };
  const qa = (a, b) => q(a[0] * b[1] + b[0] * a[1], a[1] * b[1]), qm = (a, b) => q(a[0] * b[0], a[1] * b[1]);
  const T = (x) => f.frac(x[0], x[1]), A = (x) => f.fr(x[0], x[1]), V = (x) => x[0] / x[1];
  const cl = (a, b, e = 1e-5) => Math.abs(a - b) < e * Math.max(1, Math.abs(a), Math.abs(b));
  const root2 = (g, a, b) => { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (g(m) > 0 === g(b) > 0) b = m; else a = m; } return (a + b) / 2; };
  const sup = (g, a, b, n = 4000) => { let m = -Infinity; for (let i = 0; i <= n; i++) m = Math.max(m, g(a + ((b - a) * i) / n)); return m; };
  /* singular values of a 2x2 matrix, numerically */
  const sv = (M) => { const t = M.flat().reduce((s, x) => s + x * x, 0), d = M[0][0] * M[1][1] - M[0][1] * M[1][0], s = Math.sqrt(Math.max(0, t * t - 4 * d * d)); return [Math.sqrt((t + s) / 2), Math.sqrt((t - s) / 2)]; };
  /* numeric linear solve */
  const lin = (M, b) => { const n = M.length, a = M.map((r, i) => [...r, b[i]]); for (let c = 0; c < n; c++) { let p = c; for (let i = c; i < n; i++) if (Math.abs(a[i][c]) > Math.abs(a[p][c])) p = i; [a[c], a[p]] = [a[p], a[c]]; for (let i = 0; i < n; i++) if (i !== c) { const m = a[i][c] / a[c][c]; for (let j = c; j <= n; j++) a[i][j] -= m * a[c][j]; } } return a.map((r, i) => r[n] / r[i]); };

  /* boundary of {|R(z)| <= 1} seen from a centre on the real axis, R a real polynomial (increasing coefficients) */
  const region = (cs, x0, c, extra = {}) => {
    const md = (x, y) => { let a = 0, b = 0; for (let k = cs.length - 1; k >= 0; k--) { const t = a * x - b * y + cs[k]; b = a * y + b * x; a = t; } return Math.hypot(a, b); };
    const rad = (t) => { let r = 0; while (r < 6 && md(x0 + r * Math.cos(t), r * Math.sin(t)) <= 1) r += 0.01; return r; };
    return { x: (t) => x0 + rad(t) * Math.cos(t), y: (t) => rad(t) * Math.sin(t), t: [0, 2 * Math.PI], close: true, c, ...extra };
  };

  MQ.add("gradnum", {
    condition: {
      guide: {
        ideas: [
          R`**Condition number of a problem** $y=F(x)$: the largest ratio (relative change in $y$)/(relative change in $x$) for small changes. For differentiable scalar $F$ it is $\left|\frac{xF'(x)}{F(x)}\right|$.`,
          R`**Matrix:** $\kappa(A)=\|A\|\,\|A^{-1}\|$. If $(A+E)\hat x=b$ and $\eta=\kappa(A)\frac{\|E\|}{\|A\|}<1$, then $\frac{\|\hat x-x\|}{\|x\|}\le\frac\eta{1-\eta}$. In the $2$-norm $\kappa=\sigma_{\max}/\sigma_{\min}$.`,
          R`An algorithm $\hat F$ is **backward stable** if $\hat F(x)=F(\hat x)$ for some $\hat x$ with relative distance $O(\epsilon_{mach})$ from $x$. Then its relative error is $O(\kappa\,\epsilon_{mach})$.`,
          R`$1/\kappa_2(A)$ is the relative $2$-norm distance from $A$ to the nearest singular matrix.`,
          R`Floating point: $\text{fl}(x\circ y)=(x\circ y)(1+\delta)$ with $|\delta|\le\epsilon_{mach}$, about $10^{-16}$ in double precision.`,
        ],
        approach: [
          R`Separate the **problem** (conditioning) from the **algorithm** (stability).`,
          R`For $2\times2$ matrices write down $A^{-1}$ and use row sums for $\|\cdot\|_\infty$. For symmetric matrices use eigenvalues for $\|\cdot\|_2$.`,
          R`Look for subtraction of nearly equal computed numbers, and rewrite the formula to avoid it.`,
          R`For backward stability, push the rounding factors $(1+\delta)$ onto the data.`,
        ],
        ex: {
          q: R`Is computing $x-y$ from $x,y$ in floating point backward stable? Is it accurate?`,
          s: [R`$\text{fl}(\text{fl}(x)-\text{fl}(y))=\big(x(1+\delta_1)-y(1+\delta_2)\big)(1+\delta_3)$.`, R`This is the exact difference of $x(1+\delta_4)$ and $y(1+\delta_5)$ with $|\delta_4|,|\delta_5|\le2\epsilon+O(\epsilon^2)$.`, R`But the condition number of the problem is about $\frac{\max(|x|,|y|)}{|x-y|}$, large if $x\approx y$.`],
          a: R`Backward stable, yet inaccurate when $x\approx y$: the problem is ill-conditioned`,
        },
        traps: [
          R`A small determinant does not mean ill-conditioned: $\kappa(\epsilon I)=1$.`,
          R`A small residual does not mean a small error: $\frac{\|\hat x-x\|}{\|x\|}\le\kappa(A)\frac{\|b-A\hat x\|}{\|b\|}$, and this bound can be attained.`,
          R`Forming $A^TA$ squares the condition number: $\kappa_2(A^TA)=\kappa_2(A)^2$.`,
        ],
        fig: fig.draw(330, 160, [P.circle(75, 85, 42, { c: 1, w: 2 }), P.text(75, 145, "data x"), P.arrow(128, 85, 178, 85, { c: 0 }), P.text(153, 70, "A"), `<g transform="rotate(-25 250 85)">` + P.ellipse(250, 85, 70, 14, { c: 2, w: 2 }) + P.line(250, 85, 320, 85, { c: 3 }) + P.line(250, 85, 250, 71, { c: 4 }) + `</g>`, P.text(296, 38, "σ_1", { c: 3 }), P.text(232, 62, "σ_2", { c: 4 }), P.text(250, 145, "Ax")], "A circle mapped to a thin ellipse"),
        figcap: R`$\kappa_2(A)$ is the ratio of the longest to the shortest axis of the image of the unit circle.`,
      },
      qs: [
        (r) => {
          let M, d; do { M = [[r.nz(-5, 5), r.nz(-5, 5)], [r.nz(-5, 5), r.nz(-5, 5)]]; d = f.det(M); } while (d === 0);
          const [[a, b], [c, e]] = M, n1 = Math.max(Math.abs(a) + Math.abs(b), Math.abs(c) + Math.abs(e)), n2 = Math.max(Math.abs(e) + Math.abs(b), Math.abs(a) + Math.abs(c));
          const i1 = lin(M, [1, 0]), i2 = lin(M, [0, 1]);
          return {
            q: R`Find $\kappa_\infty(A)$ for $A=${f.mat(M)}$.`, a: f.fr(n1 * n2, Math.abs(d)), v: n1 * Math.max(Math.abs(i1[0]) + Math.abs(i2[0]), Math.abs(i1[1]) + Math.abs(i2[1])),
            hint: R`$\|A\|_\infty$ is the largest absolute row sum.`,
            why: [R`Row sums of $|A|$: $${Math.abs(a) + Math.abs(b)}$ and $${Math.abs(c) + Math.abs(e)}$, so $\|A\|_\infty=${n1}$.`, R`$A^{-1}=${d < 0 ? "-" : ""}\frac1{${Math.abs(d)}}${f.mat([[e, -b], [-c, a]])}$, so $\|A^{-1}\|_\infty=\frac{${n2}}{${Math.abs(d)}}$.`, R`$\kappa_\infty(A)=${n1}\cdot\frac{${n2}}{${Math.abs(d)}}=${f.frac(n1 * n2, Math.abs(d))}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 9), x = r.int(2, 9), c = r.pick([1, 2, 3].filter((t) => t !== x)), t = r.pick([0, 1, 2, 3]);
          const C = [
            [`e^{${k}x}`, x, String(k * x), (u) => Math.exp(k * (u - x)), R`F'=${k}F, so the ratio is $|${k}x|$`],
            [`x-${c}`, x, f.fr(x, Math.abs(x - c)), (u) => u - c, R`F'=1, so the ratio is $\left|\frac{x}{x-${c}}\right|$. It blows up as $x\to${c}$, which is cancellation`],
            [R`\ln x`, `e^{${k}}`, f.fr(1, k), (u) => Math.log(u), R`F'=\frac1x, so the ratio is $\frac1{|\ln x|}$, large only near $x=1$`],
            [R`\frac1{x+${k}}`, x, f.fr(x, x + k), (u) => 1 / (u + k), R`F'=-\frac1{(x+${k})^2}, so the ratio is $\left|\frac{x}{x+${k}}\right|<1$`],
          ][t], x0 = t === 2 ? Math.exp(k) : x, h = x0 * 1e-5;
          return {
            q: R`Find the relative condition number of evaluating $F(x)=${C[0]}$ at $x=${C[1]}$.`, a: C[2], v: Math.abs((x0 * (C[3](x0 + h) - C[3](x0 - h))) / (2 * h) / C[3](x0)), tol: 1e-4,
            why: [R`The relative condition number is $\left|\frac{xF'(x)}{F(x)}\right|$.`, `Here $${C[4].replace(", so", "$, so")}.`, R`At $x=${C[1]}$ this is $${/\//.test(C[2]) ? f.frac(...C[2].split("/").map(Number)) : C[2]}$.`],
          };
        },
        (r) => {
          let l, m; do { l = r.nz(-6, 6); m = r.nz(-3, 3); } while (l + 5 * m === 0 || Math.abs(l + 5 * m) === Math.abs(l));
          const M = [[l + m, 2 * m], [2 * m, l + 4 * m]], L = l + 5 * m, hi = Math.max(Math.abs(l), Math.abs(L)), lo = Math.min(Math.abs(l), Math.abs(L)), s = sv(M);
          return {
            q: R`Find $\kappa_2(A)$ for $A=${f.mat(M)}$.`, a: f.fr(hi, lo), v: s[0] / s[1],
            hint: R`$A$ is symmetric.`,
            why: [R`Trace $${2 * l + 5 * m}$ and determinant $${l * L}$ give the eigenvalues $${l}$ and $${L}$.`, R`For a symmetric matrix the singular values are the absolute values of the eigenvalues.`, R`$\kappa_2=\frac{${hi}}{${lo}}${f.gcd(hi, lo) > 1 || lo === 1 ? "=" + f.frac(hi, lo) : ""}$.`],
          };
        },
        (r) => {
          const [a, b, c] = r.sample([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], 3), j = r.int(0, 2), n = -(a ** j), d = (a - b) * (a - c), p = (x, e) => (x - a) * (x - b) * (x - c) + e * x ** j;
          const near = (e) => { let x = a; for (let i = 0; i < 40; i++) x -= p(x, e) / num.d((u) => p(u, e), x); return x; };
          return {
            lv: 2, q: R`$p(x)=${f.lc([1, -(a + b + c), a * b + a * c + b * c, -a * b * c], ["x^3", "x^2", "x", ""])}$ has the root $${a}$. The ${["constant term", "coefficient of $x$", "coefficient of $x^2$"][j]} changes by a small $\epsilon$. To first order the root moves by $C\epsilon$. Find $C$.`, a: f.fr(n, d), v: (near(1e-4) - near(-1e-4)) / 2e-4,
            hint: R`Differentiate $p(r)+\epsilon${["", "\\,r", "\\,r^2"][j]}=0$ with respect to $\epsilon$.`,
            why: [R`Implicit differentiation at $\epsilon=0$: $p'(r)\,r'(0)${j ? `+r^{${j}}`.replace("^{1}", "") : "+1"}=0$.`, R`The other roots are $${b}$ and $${c}$, so $p'(${a})=(${a}${f.sg(-b)})(${a}${f.sg(-c)})=${d}$.`, R`$C=-\frac{${a ** j}}{${d}}${d < 0 || f.gcd(a ** j, d) > 1 ? "=" + f.frac(n, d) : ""}$. Close roots make $p'(r)$ small and the root sensitive.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`\sqrt{x+1}-\sqrt x`, R`\text{large }x`, R`\frac1{\sqrt{x+1}+\sqrt x}`, [R`\sqrt x\left(\sqrt{1+\frac1x}-1\right)`, R`\frac{(x+1)-x}{\sqrt{x+1}-\sqrt x}`, R`\frac1{2\sqrt x}`], R`Multiply and divide by the conjugate: the numerator becomes exactly $1$.`],
            [R`1-\cos x`, R`\text{small }x`, R`2\sin^2\frac x2`, [R`1-\sqrt{1-\sin^2x}`, R`\sin x\tan x`, R`\frac{\sin^2x}{1-\cos x}`], R`The half-angle formula has no subtraction.`],
            [R`\ln(x+1)-\ln x`, R`\text{large }x`, R`2\,\text{artanh}\frac1{2x+1}`, [R`\ln\frac{x+1}x`, R`\frac1x`, R`\ln x\left(\frac{\ln(x+1)}{\ln x}-1\right)`], R`$\text{artanh}\,u=\frac12\ln\frac{1+u}{1-u}$ with $u=\frac1{2x+1}$. In $\ln\frac{x+1}x$ the rounded quotient near $1$ has already lost the digits of $\frac1x$.`],
            [R`\frac{-b+\sqrt{b^2-4c}}2`, R`b>0,\ 0<c\ll b^2`, R`\frac{-2c}{b+\sqrt{b^2-4c}}`, [R`\frac b2\left(-1+\sqrt{1-\frac{4c}{b^2}}\right)`, R`-\frac cb`, R`-b-\frac{-b-\sqrt{b^2-4c}}2`], R`Multiply by the conjugate. Now the denominator adds two positive numbers. The sum-of-roots formula subtracts again.`],
            [R`\frac1x-\frac1{x+1}`, R`\text{large }x`, R`\frac1{x(x+1)}`, [R`\frac{1-\frac x{x+1}}x`, R`\frac1{x^2}`, R`\frac1x\left(1-\frac1{1+1/x}\right)`], R`The common denominator does the subtraction exactly.`],
          ]);
          return {
            lv: 2, q: R`Which formula equals $${C[0]}$ and is accurate in floating point for $${C[1]}$?`, mc: [C[2], ...C[3]].map((s) => `$${s}$`),
            hint: R`Discard formulas that subtract nearly equal rounded numbers, and those that are only approximations.`,
            why: [C[4], R`The original subtracts nearly equal rounded numbers, so the leading digits cancel and the rounding errors remain.`, R`The value itself is a well-conditioned function of the data here, so a good formula exists.`],
          };
        },
        {
          lv: 2, q: R`$A=10^{-5}I$ is $10\times10$, so $\det A=10^{-50}$. Which statement is right?`,
          mc: [R`$\kappa(A)=1$, so $Ax=b$ is perfectly conditioned`, R`$A$ is numerically singular, because $\det A<\epsilon_{mach}$`, R`$\kappa(A)=10^5$, so five digits are lost`, R`$\kappa(A)=10^{50}$, so all digits are lost`],
          why: [R`$\|A\|=10^{-5}$ and $\|A^{-1}\|=10^5$, so $\kappa(A)=1$.`, R`$\kappa$ does not change when $A$ is scaled, while the determinant is multiplied by $c^n$. So the determinant cannot measure closeness to singularity.`],
        },
        {
          lv: 2, q: R`Which computations are **backward stable** in floating point?`,
          multi: [[R`The inner product $x^Ty$ by summing products`, true], [R`The outer product $xy^T$, entry by entry`, false], [R`$x\mapsto x+1$ by one floating point addition`, false], [R`Solving $Ax=b$ by Householder QR`, true], [R`Solving a triangular system by back substitution`, true]],
          hint: R`Does the computed output equal the exact output for slightly perturbed input?`,
          why: [R`For the inner product, all rounding factors can be moved onto $x$.`, R`A rounded outer product usually has rank greater than $1$, so it is not $\hat x\hat y^T$ for any vectors.`, R`For $x\approx0$, $\text{fl}(x+1)=1+x+\delta$ with $\delta\sim\epsilon$. This needs an absolute change $\delta$ in $x$, which is a huge relative change.`],
        },
        {
          lv: 2, q: R`$Ax=b$, $(A+E)(x+\delta)=b$ and $\eta=\kappa(A)\frac{\|E\|}{\|A\|}<1$. Order the proof that $\frac{\|\delta\|}{\|x\|}\le\frac\eta{1-\eta}$.`,
          order: [R`Subtract the two equations: $A\delta=-E(x+\delta)$`, R`Multiply by $A^{-1}$: $\delta=-A^{-1}E(x+\delta)$`, R`Take norms: $\|\delta\|\le\|A^{-1}\|\|E\|(\|x\|+\|\delta\|)$`, R`Insert $\|A^{-1}\|\|E\|=\eta$ and collect: $(1-\eta)\|\delta\|\le\eta\|x\|$`, R`Divide by $(1-\eta)\|x\|>0$`],
          why: [R`Everything is exact until norms are taken. The assumption $\eta<1$ is used only in the last division.`],
        },
        {
          lv: 3, q: R`Let $A$ be invertible. Prove that in the $2$-norm $\min\left\{\frac{\|E\|}{\|A\|}:A+E\text{ singular}\right\}=\frac1{\kappa(A)}$.`,
          proof: {
            model: [R`**Lower bound.** Let $A+E$ be singular and $(A+E)x=0$ with $x\ne0$. Then $x=-A^{-1}Ex$, so $\|x\|\le\|A^{-1}\|\|E\|\|x\|$ and $\|E\|\ge\frac1{\|A^{-1}\|}$.`, R`Dividing by $\|A\|$: $\frac{\|E\|}{\|A\|}\ge\frac1{\|A\|\|A^{-1}\|}=\frac1{\kappa(A)}$.`, R`**Attained.** By compactness choose a unit vector $u$ with $\|A^{-1}u\|=\|A^{-1}\|$, and let $y=A^{-1}u$. Put $E=-\frac{uy^T}{y^Ty}$.`, R`Then $(A+E)y=u-u\frac{y^Ty}{y^Ty}=0$ with $y\ne0$, so $A+E$ is singular.`, R`For a rank-one matrix $\|uy^T\|=\|u\|\|y\|$. So $\|E\|=\frac{\|u\|\|y\|}{\|y\|^2}=\frac1{\|y\|}=\frac1{\|A^{-1}\|}$, and equality holds.`],
            rubric: [R`Lower bound from a null vector of $A+E$`, R`Builds an explicit rank-one $E$`, R`Checks that $A+E$ is singular and computes $\|E\|$`],
          },
        },
      ],
    },

    factor: {
      guide: {
        ideas: [
          R`**QR:** if $A\in\R^{m\times n}$ has rank $n$, then $A=QR$ with $Q^TQ=I_n$ and $R$ upper triangular with positive diagonal, uniquely. Householder reflections $H=I-2\frac{vv^T}{v^Tv}$ compute it backward stably.`,
          R`**SVD:** every $A=U\Sigma V^T$ with orthogonal $U,V$ and $\sigma_1\ge\sigma_2\ge\dots\ge0$. $\sigma_i^2$ are the eigenvalues of $A^TA$, $\|A\|_2=\sigma_1$, $\|A\|_F^2=\sum\sigma_i^2$.`,
          R`**Eckart-Young:** $A_k=\sum_{i\le k}\sigma_iu_iv_i^T$ is a best rank-$k$ approximation, with $\|A-A_k\|_2=\sigma_{k+1}$ and $\|A-A_k\|_F^2=\sum_{i>k}\sigma_i^2$.`,
          R`**Power iteration** converges linearly with ratio $\left|\frac{\lambda_2}{\lambda_1}\right|$ if $|\lambda_1|>|\lambda_2|\ge\dots$. **Shifted inverse iteration** has ratio $\frac{|\lambda_J-\mu|}{|\lambda_K-\mu|}$, with $\lambda_J,\lambda_K$ closest and second closest to $\mu$.`,
          R`**QR algorithm:** $A_{k}-\mu_kI=Q_kR_k$, $A_{k+1}=R_kQ_k+\mu_kI=Q_k^TA_kQ_k$. First reduce to Hessenberg form (tridiagonal if symmetric).`,
        ],
        approach: [
          R`For least squares use $Rx=Q^Tb$, not the normal equations, if $A$ is ill-conditioned.`,
          R`For small SVDs, find the eigenvalues of $A^TA$: for $2\times2$ use $\sigma_1^2+\sigma_2^2=\|A\|_F^2$ and $\sigma_1\sigma_2=|\det A|$.`,
          R`For convergence rates, compare eigenvalue ratios after applying the shift and inverse.`,
          R`For Householder, choose $v=x+\sgn(x_1)\|x\|e_1$, so that no cancellation occurs.`,
        ],
        ex: {
          q: R`Find the singular values of $A=\begin{pmatrix}3&0\\4&5\end{pmatrix}$ and the $2$-norm error of its best rank-$1$ approximation.`,
          s: [R`$\|A\|_F^2=9+16+25=50$ and $|\det A|=15$.`, R`$\sigma^2$ are the roots of $t^2-50t+225=0$: $t=45$ and $t=5$.`],
          a: R`$\sigma_1=3\sqrt5$, $\sigma_2=\sqrt5$, error $\sqrt5$`,
        },
        traps: [
          R`Eigenvalues cannot be found by a finite formula for $n\ge5$, so every eigenvalue algorithm is iterative.`,
          R`Classical Gram-Schmidt loses orthogonality badly. The modified version is better, Householder is best.`,
          R`Inverse iteration solves nearly singular systems. That is harmless: the error points along the wanted eigenvector.`,
        ],
        fig: fig.draw(300, 170, [P.line(30, 150, 280, 20, { c: 3, dash: true }), P.arrow(150, 88, 230, 128, { c: 1, w: 2.4 }), P.arrow(150, 88, 198.3, 12.8, { c: 2, w: 2.4 }), P.line(230, 128, 198.3, 12.8, { c: 0, dash: true }), P.text(242, 138, "x", { c: 1 }), P.text(212, 10, "Hx", { c: 2 }), P.text(44, 128, "v^⊥", { c: 3 }), P.text(232, 78, "v")], "Householder reflection of x across the plane orthogonal to v"),
        figcap: R`A Householder matrix reflects across $v^\perp$. Taking $v$ along $x-Hx$ sends $x$ where you want.`,
      },
      qs: [
        (r) => {
          const k = r.int(1, 3), w = r.int(1, 6); let t = r.int(-8, 8); while ((((t - 3 * w) % 5) + 5) % 5) t++;
          const M = [[3 * k, (3 * t - 4 * w) / 5], [4 * k, (4 * t + 3 * w) / 5]], S = [[5 * k, t], [0, w]], g = (X) => [X[0][0] ** 2 + X[1][0] ** 2, X[0][0] * X[0][1] + X[1][0] * X[1][1], X[0][1] ** 2 + X[1][1] ** 2];
          return {
            q: R`$A=${f.mat(M)}=QR$ with $Q$ orthogonal and $R$ upper triangular with positive diagonal. Find $R$.`, mat: S, v: g(M).every((x, i) => x === g(S)[i]),
            why: [R`$r_{11}=\|a_1\|=\sqrt{${M[0][0] ** 2}+${M[1][0] ** 2}}=${5 * k}$, so $q_1=\left(\frac35,\frac45\right)$.`, R`$r_{12}=q_1^Ta_2=\frac{3\cdot${f.par(M[0][1])}+4\cdot${f.par(M[1][1])}}5=${t}$.`, R`$r_{22}=\|a_2${f.sg(-t).replace(/1$/, (m) => (Math.abs(t) === 1 ? "" : m))}${t === 0 ? "" : "q_1"}\|=${w}$. Check: $r_{11}r_{22}=${5 * k * w}=|\det A|$.`.replace("a_2 + 0", "a_2")],
          };
        },
        (r) => {
          let M, t, d, s; do { M = [[r.int(-6, 6), r.int(-6, 6)], [r.int(-6, 6), r.int(-6, 6)]]; t = M.flat().reduce((a, x) => a + x * x, 0); d = f.det(M); s = Math.sqrt(t * t - 4 * d * d); } while (d === 0 || !Number.isInteger(s) || s === 0);
          const a = (t + s) / 2, b = (t - s) / 2, B = [0, 1].map((i) => [0, 1].map((j) => M[0][i] * M[0][j] + M[1][i] * M[1][j])); let x = [1, 0.37]; for (let i = 0; i < 3000; i++) { const y = [B[0][0] * x[0] + B[0][1] * x[1], B[1][0] * x[0] + B[1][1] * x[1]], n = Math.hypot(...y); x = [y[0] / n, y[1] / n]; }
          const top = Math.hypot(M[0][0] * x[0] + M[0][1] * x[1], M[1][0] * x[0] + M[1][1] * x[1]);
          return {
            q: R`Find the singular values $\sigma_1\ge\sigma_2$ of $A=${f.mat(M)}$.`, a: [f.rootA(a), f.rootA(b)], labels: [R`\sigma_1`, R`\sigma_2`], v: [top, Math.abs(d) / top],
            hint: R`$\sigma_1^2+\sigma_2^2=\|A\|_F^2$ and $\sigma_1\sigma_2=|\det A|$.`,
            why: [R`$\|A\|_F^2=${t}$ and $|\det A|=${Math.abs(d)}$.`, R`So $\sigma_1^2,\sigma_2^2$ are the roots of $t^2-${t}t+${d * d}=0$, namely $${a}$ and $${b}$.`, R`$\sigma_1=${f.root(a)}$ and $\sigma_2=${f.root(b)}$.`],
          };
        },
        (r) => {
          const n = r.int(4, 5), s = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12], n).sort((a, b) => b - a), k = r.int(1, n - 2), S = s.slice(k).reduce((a, x) => a + x * x, 0);
          return {
            q: R`$A$ has singular values $${s.join(",\\,")}$. How close can a matrix of rank at most $${k}$ come to $A$, in the $2$-norm and in the Frobenius norm?`, a: [s[k], f.rootA(S)], labels: [R`\|\cdot\|_2`, R`\|\cdot\|_F`],
            why: [R`By Eckart-Young keep ${k > 1 ? `the $${k}$ largest singular values` : "only the largest singular value"} and drop $${s.slice(k).join(",\\,")}$.`, R`The $2$-norm of the rest is its largest singular value, $${s[k]}$.`, R`The Frobenius norm is $\sqrt{${s.slice(k).map((x) => x * x).join("+")}}=${f.root(S)}$.`],
          };
        },
        (r) => {
          const b = r.shuffle(r.pick([[1, 2, 2, 3], [2, 3, 6, 7], [1, 4, 8, 9], [4, 4, 7, 9], [2, 6, 9, 11], [6, 6, 7, 11]]).slice(0, 3)), x = b.map((t) => t * r.pick([1, -1])), n = Math.round(Math.hypot(...x)), s = Math.sign(x[0]), v = [x[0] + s * n, x[1], x[2]], c = (2 * v.reduce((a, t, i) => a + t * x[i], 0)) / v.reduce((a, t) => a + t * t, 0);
          return {
            lv: 2, q: R`$x=(${x.join(",")})$ and $H=I-2\frac{vv^T}{v^Tv}$ with $v=x\pm\|x\|e_1$, the sign chosen to avoid cancellation. Find $v_1$ and the first entry of $Hx$.`, a: [v[0], -s * n], labels: ["v_1", "(Hx)_1"], v: [x[0] + s * Math.hypot(...x), x[0] - c * v[0]],
            why: [R`$\|x\|=${n}$. Since $x_1=${x[0]}$ is ${s > 0 ? "positive" : "negative"}, ${s > 0 ? "adding" : "subtracting"} $${n}$ increases the size: $v_1=${v[0]}$.`, R`$v=x-Hx$ up to scale, so $Hx=${s > 0 ? "-" : ""}\|x\|e_1$ and $(Hx)_1=${-s * n}$.`, R`The other sign would give $v_1=${x[0] - s * n}$, a difference of numbers of the same sign.`],
          };
        },
        (r) => {
          let e, mu, o, p; do { e = r.sample([-9, -7, -6, -5, -3, -2, -1, 1, 2, 3, 4, 5, 6, 8, 10], 4); o = e.slice().sort((a, b) => Math.abs(b) - Math.abs(a)); mu = r.int(-8, 8); p = e.slice().sort((a, b) => Math.abs(a - mu) - Math.abs(b - mu)); } while (new Set(e.map(Math.abs)).size < 4 || new Set(e.map((t) => Math.abs(t - mu))).size < 4 || e.includes(mu));
          const sim = (g) => { let x = [1, 1, 1, 1]; let u = 0; for (let i = 0; i < 60; i++) { x = x.map((t, j) => t * g(e[j])); const m = Math.max(...x.map(Math.abs)); x = x.map((t) => t / m); const w = x.map(Math.abs).sort((a, b) => b - a)[1]; if (i === 59) return w / u; u = w; } };
          return {
            lv: 2, q: R`A symmetric matrix has eigenvalues $${e.join(",\\,")}$. By what factor does the eigenvector error shrink per step, asymptotically, for power iteration and for inverse iteration with shift $\mu=${mu}$?`, a: [f.fr(Math.abs(o[1]), Math.abs(o[0])), f.fr(Math.abs(p[0] - mu), Math.abs(p[1] - mu))], labels: [R`\text{power}`, R`\text{inverse}`], v: [sim((t) => t), sim((t) => 1 / (t - mu))],
            hint: R`Inverse iteration is power iteration with $(A-\mu I)^{-1}$.`,
            why: [R`Power iteration: the two largest eigenvalues in size are $${o[0]}$ and $${o[1]}$, ratio $${f.frac(Math.abs(o[1]), Math.abs(o[0]))}$.`, R`The distances from $${mu}$ are smallest for $${p[0]}$ (distance $${Math.abs(p[0] - mu)}$) and then $${p[1]}$ (distance $${Math.abs(p[1] - mu)}$).`, R`$(A-\mu I)^{-1}$ has eigenvalues $\frac1{\lambda-\mu}$, so the ratio is $${f.frac(Math.abs(p[0] - mu), Math.abs(p[1] - mu))}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 3), w = r.int(1, 6); let t = r.int(-8, 8); while ((((t - 3 * w) % 5) + 5) % 5) t++;
          const M = [[3 * k, (3 * t - 4 * w) / 5], [4 * k, (4 * t + 3 * w) / 5]], N = [[15 * k + 4 * t, -20 * k + 3 * t], [4 * w, 3 * w]], Q = [[0.6, -0.8], [0.8, 0.6]], B = f.mmul(f.mmul([[0.6, 0.8], [-0.8, 0.6]], M), Q);
          return {
            lv: 2, q: R`One unshifted QR step for $A=${f.mat(M)}$: $A=QR$ with $Q=\frac15\begin{pmatrix}3&-4\\4&3\end{pmatrix}$ and $R=${f.mat([[5 * k, t], [0, w]])}$. Find the next iterate $A_1$.`, mat: N.map((z) => z.map((x) => f.fr(x, 5))), v: B.every((z, i) => z.every((x, j) => cl(x, N[i][j] / 5))),
            why: [R`$A_1=RQ$, the factors multiplied in the opposite order.`, R`$RQ=\frac15${f.mat(N)}$.`, R`$A_1=Q^TAQ$, so it has the same eigenvalues. Check the trace: $\frac{${N[0][0]}+${N[1][1]}}5=${(N[0][0] + N[1][1]) / 5}=${M[0][0]}${f.sg(M[1][1])}$.`.replace("+-", "-")],
          };
        },
        {
          lv: 2, q: R`Which statements about eigenvalue and least squares algorithms are true?`,
          multi: [[R`A QR step preserves Hessenberg form`, true], [R`For a symmetric tridiagonal matrix one QR step costs $O(n)$ operations`, true], [R`Rayleigh quotient iteration on a symmetric matrix converges cubically for almost every start`, true], [R`Solving least squares by $A^TA$ is as accurate as by Householder QR`, false], [R`Householder reflections applied from both sides reduce any $A$ to triangular form with the same eigenvalues in finitely many steps`, false]],
          why: [R`The first two explain the preliminary reduction: $O(n^2)$ instead of $O(n^3)$ per step, $O(n)$ if tridiagonal.`, R`$\kappa_2(A^TA)=\kappa_2(A)^2$, so the normal equations lose up to twice as many digits.`, R`The last would give the roots of any polynomial by arithmetic and square roots, against Abel-Ruffini. Finitely many reflections reach only Hessenberg form.`],
        },
        {
          lv: 3, q: R`Order the proof that every nonzero $A\in\R^{m\times n}$ has a singular value decomposition.`,
          order: [R`By compactness choose a unit vector $v_1$ with $\|Av_1\|=\sigma_1=\|A\|_2$, and set $u_1=Av_1/\sigma_1$`, R`Extend to orthogonal $U_1=(u_1,\dots)$, $V_1=(v_1,\dots)$. Then $S=U_1^TAV_1=\begin{pmatrix}\sigma_1&w^T\\0&B\end{pmatrix}$`, R`The first entry of $S\begin{pmatrix}\sigma_1\\w\end{pmatrix}$ is $\sigma_1^2+\|w\|^2$, so $\|S\|\ge\sqrt{\sigma_1^2+\|w\|^2}$`, R`But $\|S\|=\|A\|=\sigma_1$, so $w=0$`, R`Apply induction to $B$, whose norm is at most $\sigma_1$, and assemble $U$ and $V$`],
          why: [R`Maximality of $\sigma_1$ forces the first row to vanish off the diagonal. That is the heart of the proof.`],
        },
        {
          lv: 3, q: R`Let $A$ have singular values $\sigma_1\ge\sigma_2\ge\dots$ and SVD $A=\sum\sigma_iu_iv_i^T$. Prove $\min_{\rank B\le k}\|A-B\|_2=\sigma_{k+1}$ for $k<\min(m,n)$.`,
          proof: {
            model: [R`**Upper bound.** $A_k=\sum_{i\le k}\sigma_iu_iv_i^T$ has rank at most $k$, and $A-A_k=\sum_{i>k}\sigma_iu_iv_i^T$ is a singular value decomposition with largest singular value $\sigma_{k+1}$. So $\|A-A_k\|_2=\sigma_{k+1}$.`, R`**Lower bound.** Let $\rank B\le k$. Then $\dim\ker B\ge n-k$. Let $W=\spn(v_1,\dots,v_{k+1})$, of dimension $k+1$.`, R`$\dim\ker B+\dim W\ge n+1>n$, so there is a unit vector $x\in\ker B\cap W$. Write $x=\sum_{i\le k+1}c_iv_i$ with $\sum c_i^2=1$.`, R`$\|(A-B)x\|^2=\|Ax\|^2=\left\|\sum_{i\le k+1}\sigma_ic_iu_i\right\|^2=\sum_{i\le k+1}\sigma_i^2c_i^2\ge\sigma_{k+1}^2$.`, R`So $\|A-B\|_2\ge\sigma_{k+1}$ for every such $B$, and $A_k$ attains the bound.`],
            rubric: [R`Computes $\|A-A_k\|_2$ from the SVD`, R`Finds a unit vector in $\ker B\cap\spn(v_1,\dots,v_{k+1})$ by counting dimensions`, R`Bounds $\|Ax\|$ below using orthonormality`],
          },
        },
      ],
    },

    krylov: {
      guide: {
        ideas: [
          R`**Splitting methods** $x_{k+1}=Gx_k+c$ converge for every start iff the spectral radius $\rho(G)<1$. Jacobi: $G=-D^{-1}(L+U)$. Gauss-Seidel: $G=-(D+L)^{-1}U$.`,
          R`Both converge if $A$ is strictly diagonally dominant by rows. Gauss-Seidel also converges if $A$ is symmetric positive definite (SPD).`,
          R`**Krylov space:** $\mathcal K_k=\spn(r_0,Ar_0,\dots,A^{k-1}r_0)$. **CG** ($A$ SPD) minimizes $\|x-x_*\|_A$ over $x_0+\mathcal K_k$. **GMRES** (any invertible $A$) minimizes $\|b-Ax\|_2$ there.`,
          R`**CG bound:** $\|e_k\|_A\le2\left(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\right)^k\|e_0\|_A$. More precisely $\|e_k\|_A\le\min_{p(0)=1,\deg p\le k}\max_i|p(\lambda_i)|\,\|e_0\|_A$.`,
          R`So CG ends in at most $m$ steps in exact arithmetic if $A$ has $m$ distinct eigenvalues.`,
        ],
        approach: [
          R`For a splitting method, write down $G$ and find $\rho(G)$, or bound it by a norm.`,
          R`For Krylov questions, think in polynomials: how small can $p$ be on the spectrum with $p(0)=1$?`,
          R`Clusters and few distinct eigenvalues mean fast convergence. Preconditioning aims at that.`,
          R`For nonnormal $A$, eigenvalues alone do not determine how GMRES behaves.`,
        ],
        ex: {
          q: R`$A$ is SPD with $\kappa(A)=100$. About how many CG steps guarantee a reduction of the error in the $A$-norm by $10^{-6}$?`,
          s: [R`The factor is $\frac{\sqrt{100}-1}{\sqrt{100}+1}=\frac9{11}$.`, R`$2\left(\frac9{11}\right)^k\le10^{-6}$ iff $k\ge\frac{\ln(2\cdot10^6)}{\ln(11/9)}\approx72.3$.`],
          a: R`$73$ steps. Steepest descent has factor $\frac{99}{101}$ and needs about $690$`,
        },
        traps: [
          R`$\rho(G)<1$ guarantees convergence, but the error may grow at first if $G$ is nonnormal.`,
          R`CG needs $A$ symmetric positive definite. Use MINRES for symmetric indefinite $A$ and GMRES in general.`,
          R`In floating point the residuals lose orthogonality, so the finite termination of CG is not reliable.`,
        ],
        fig: fig.plot({ x: [0, 60], y: [-10, 1], fns: [{ f: (k) => k * Math.log10(0.98), c: 2, label: "steepest descent", at: 41 }, { f: (k) => Math.min(0.3, Math.log10(2) + k * Math.log10(9 / 11)), c: 1, label: "CG", at: 38 }], step: [10, 2], h: 190, alt: "Error bounds for steepest descent and CG" }),
        figcap: R`Bounds on $\log_{10}$ of the relative error against the step number, for $\kappa=100$.`,
      },
      qs: [
        (r) => {
          let a, b, c, d; do { a = r.nz(-9, 9); d = r.nz(-9, 9); b = r.nz(-6, 6); c = r.nz(-6, 6); } while (Math.abs(b * c) >= Math.abs(a * d));
          const n = Math.abs(b * c), m = Math.abs(a * d), g = f.gcd(n, m), sq = [f.sq(n / g), f.sq(m / g)], nice = sq[0][1] === 1 && sq[1][1] === 1;
          let e = [1, 1]; const gs = []; for (let i = 0; i < 3; i++) { e[0] = (-b * e[1]) / a; e[1] = (-c * e[0]) / d; gs.push(e[1]); } const j = (x) => [(-b * x[1]) / a, (-c * x[0]) / d];
          return {
            q: R`Find the spectral radii of the Jacobi and Gauss-Seidel iteration matrices for $A=${f.mat([[a, b], [c, d]])}$.`, a: [`sqrt(${f.fr(n, m)})`, f.fr(n, m)], labels: [R`\rho_J`, R`\rho_{GS}`], v: [Math.sqrt(Math.abs(j(j([1, 1]))[0])), Math.abs(gs[2] / gs[1])], show: R`$\rho_J=${nice ? f.frac(sq[0][0], sq[1][0]) : R`\sqrt{${f.frac(n, m)}}`}$, $\rho_{GS}=${f.frac(n, m)}$`,
            why: [R`Jacobi: $G=\begin{pmatrix}0&${f.frac(-b, a)}\\${f.frac(-c, d)}&0\end{pmatrix}$ has $\lambda^2=${f.frac(b * c, a * d)}$, so $\rho_J=${nice ? f.frac(sq[0][0], sq[1][0]) : R`\sqrt{${f.frac(n, m)}}`}$.`, R`Gauss-Seidel: the second error component is multiplied by $\left(${f.frac(-b, a)}\right)\left(${f.frac(-c, d)}\right)=${f.frac(b * c, a * d)}$ in each sweep, and the other eigenvalue is $0$.`, R`So $\rho_{GS}=\rho_J^2$: one Gauss-Seidel sweep is worth two Jacobi sweeps here.`],
          };
        },
        (r) => {
          const m = r.int(1, 6), M = m + r.int(1, 14), g = (w) => Math.max(Math.abs(1 - w * m), Math.abs(1 - w * M)); let a = 0, b = 2 / m; for (let i = 0; i < 200; i++) { const x = a + (b - a) / 3, y = b - (b - a) / 3; if (g(x) < g(y)) b = y; else a = x; }
          return {
            q: R`$A$ is SPD with smallest eigenvalue $${m}$ and largest $${M}$. Richardson iteration is $x_{k+1}=x_k+\omega(b-Ax_k)$. Find the $\omega$ with the fastest guaranteed convergence, and the spectral radius for it.`, a: [f.fr(2, m + M), f.fr(M - m, M + m)], labels: [R`\omega`, R`\rho`], v: [(a + b) / 2, g((a + b) / 2)],
            hint: R`The iteration matrix is $I-\omega A$. Make its two extreme eigenvalues equal in size.`,
            why: [R`The eigenvalues of $I-\omega A$ lie between $1-${f.co(M)}\omega$ and $1-${f.co(m)}\omega$.`, R`The larger absolute value is smallest when $${f.co(M)}\omega-1=1-${f.co(m)}\omega$, so $\omega=\frac2{${m + M}}${(m + M) % 2 === 0 ? "=" + f.frac(2, m + M) : ""}$.`, R`Then $\rho=1-${m}\cdot${f.frac(2, m + M)}=${f.frac(M - m, M + m)}$, which is $\frac{\kappa-1}{\kappa+1}$.`],
          };
        },
        (r) => {
          const s = r.int(2, 30), k = s * s;
          return {
            q: R`$A$ is SPD with $\kappa(A)=${k}$. What error reduction factor per step do the standard bounds give for steepest descent and for conjugate gradients?`, a: [f.fr(k - 1, k + 1), f.fr(s - 1, s + 1)], labels: [R`\text{SD}`, R`\text{CG}`], v: [1 - 2 / (k + 1), Math.exp(-Math.acosh((k + 1) / (k - 1)))],
            why: [R`Steepest descent: $\frac{\kappa-1}{\kappa+1}=${f.frac(k - 1, k + 1)}$.`, R`CG: $\frac{\sqrt\kappa-1}{\sqrt\kappa+1}$ with $\sqrt\kappa=${s}$, which is $${f.frac(s - 1, s + 1)}$.`, R`The square root comes from Chebyshev polynomials, which are the smallest possible on $[\lambda_{\min},\lambda_{\max}]$ with $p(0)=1$.`],
          };
        },
        (r) => {
          let a, b, d, u; do { a = r.int(1, 6); d = r.int(1, 6); b = r.int(-3, 3); u = [r.int(-4, 4), r.int(-4, 4)]; } while (a * d - b * b <= 0 || !(u[0] || u[1]) || (b === 0 && a === d));
          const n = u[0] ** 2 + u[1] ** 2, m = a * u[0] ** 2 + 2 * b * u[0] * u[1] + d * u[1] ** 2, ph = (t) => 0.5 * t * t * (u[0] * (a * u[0] + b * u[1]) + u[1] * (b * u[0] + d * u[1])) - t * n, t = -(ph(1) - ph(-1)) / 2 / (ph(1) + ph(-1) - 2 * ph(0));
          return {
            q: R`Apply CG with $x_0=0$ to $Ax=b$, $A=${f.mat([[a, b], [b, d]])}$, $b=${f.vec(u)}$. Find the step length $\alpha_0$ and the first entry of $x_1$.`, a: [f.fr(n, m), f.fr(n * u[0], m)], labels: [R`\alpha_0`, "(x_1)_1"], v: [t, t * u[0]],
            why: [R`The first search direction is $p_0=r_0=b$.`, R`$\alpha_0=\frac{r_0^Tr_0}{p_0^TAp_0}=\frac{${n}}{${m}}${f.gcd(n, m) > 1 ? "=" + f.frac(n, m) : ""}$.`, R`$x_1=\alpha_0b$ has first entry $${f.frac(n * u[0], m)}$. At most one more step is needed, because $n=2$.`],
          };
        },
        (r) => {
          const n = r.pick([100, 200, 500, 1000, 2000]), k = r.int(2, 9), t = r.int(0, 2), e = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], k).sort((x, y) => x - y);
          return {
            lv: 2, q: [R`$A$ is SPD of size $${n}$, and its only eigenvalues are $${e.join(",\\,")}$ (with multiplicities). In exact arithmetic, after how many steps is CG certain to have the solution, whatever $b$ is?`, R`$A=3I+BB^T$ has size $${n}$, where $B$ has $${k}$ columns. In exact arithmetic, after how many steps is CG certain to have the solution?`, R`$A=I+N$ has size $${n}$ with $N^{${k}}=0$ and $N^{${k - 1}}\ne0$. In exact arithmetic, after how many steps is GMRES certain to have the solution?`][t],
            a: [k, k + 1, k][t], hint: R`Find the lowest degree polynomial with $p(0)=1$ that makes $p(A)=0$.`,
            why: [R`The error (CG) or residual (GMRES) after $k$ steps is at most that of $p(A)$ applied to the initial one, for any $p$ with $\deg p\le k$, $p(0)=1$.`, [R`$p(t)=\prod_i\left(1-\frac t{\lambda_i}\right)$ over the $${k}$ distinct eigenvalues has $p(A)=0$ and degree $${k}$. For $b$ with a component in every eigenspace, no fewer steps suffice.`, R`$BB^T$ has rank at most $${k}$, so $A$ has the eigenvalue $3$ and at most $${k}$ others. That is at most $${k + 1}$ distinct values.`, R`$p(t)=(1-t)^{${k}}$ has $p(0)=1$ and $p(A)=(-N)^{${k}}=0$. All eigenvalues equal $1$, but the Jordan blocks decide the number of steps.`][t]],
          };
        },
        {
          lv: 3, q: R`$A$ is the $n\times n$ cyclic shift: $Ae_i=e_{i+1}$, $Ae_n=e_1$. GMRES with $x_0=0$ is applied to $Ax=e_1$. What are the residual norms?`,
          mc: [R`$1$ for steps $0$ to $n-1$, then $0$ at step $n$`, R`$2^{-k}$ at step $k$, because $\kappa_2(A)=1$`, R`$0$ after one step, because $A$ is orthogonal`, R`$\sqrt{1-\frac kn}$ at step $k$`],
          hint: R`Which vectors span $A\mathcal K_k$?`,
          why: [R`$\mathcal K_k=\spn(e_1,\dots,e_k)$, so $A\mathcal K_k=\spn(e_2,\dots,e_{k+1})$ for $k<n$.`, R`This is orthogonal to $b=e_1$, so the best approximation from it is $0$ and the residual stays $e_1$.`, R`At step $n$ the space is everything. The condition number is $1$, but the eigenvalues surround the origin, and $p(0)=1$ prevents $p$ from being small on the whole circle.`],
        },
        {
          lv: 2, q: R`CG is applied to $Ax=b$ with $A$ SPD, in exact arithmetic. Which are true at every step before termination?`,
          multi: [[R`The residuals are mutually orthogonal`, true], [R`The search directions satisfy $p_i^TAp_j=0$ for $i\ne j$`, true], [R`$\|x_k-x_*\|_A$ decreases strictly`, true], [R`$\|b-Ax_k\|_2$ decreases strictly`, false], [R`Only a fixed number of vectors must be stored`, true]],
          why: [R`Orthogonal residuals and $A$-conjugate directions are the structure of CG. They give the short recurrences, hence the small storage.`, R`The $A$-norm of the error is what CG minimizes over growing spaces.`, R`The $2$-norm of the residual can go up. MINRES and GMRES minimize that one.`],
        },
        {
          lv: 3, q: R`$A$ is SPD and $e_k=x_*-x_k$ is the CG error. Order the proof of $\|e_k\|_A\le2\left(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\right)^k\|e_0\|_A$.`,
          order: [R`Every $x\in x_0+\mathcal K_k$ is $x_0+s(A)r_0$ with $\deg s\le k-1$`, R`Since $r_0=Ae_0$, its error is $p(A)e_0$ with $p(t)=1-ts(t)$, so $p(0)=1$ and $\deg p\le k$`, R`CG minimizes the $A$-norm over these: $\|e_k\|_A=\min_p\|p(A)e_0\|_A$`, R`Expanding $e_0$ in eigenvectors bounds this minimum by $\min_p\max_i|p(\lambda_i)|\,\|e_0\|_A$`, R`Take for $p$ the Chebyshev polynomial of $[\lambda_{\min},\lambda_{\max}]$, scaled to $p(0)=1$`],
          why: [R`The argument turns linear algebra into polynomial approximation, and only the last step uses $\kappa$.`, R`For that $p$ the maximum is $1/T_k\left(\frac{\kappa+1}{\kappa-1}\right)\le2\left(\frac{\sqrt\kappa-1}{\sqrt\kappa+1}\right)^k$.`],
        },
        {
          lv: 2, q: R`Let $A$ be strictly diagonally dominant by rows: $|a_{ii}|>\sum_{j\ne i}|a_{ij}|$. Prove that Jacobi and Gauss-Seidel converge for every starting vector. (You may use that $\rho(G)<1$ suffices.)`,
          proof: {
            model: [R`Write $A=D+L+U$. First, a strictly diagonally dominant matrix $M$ is invertible: if $Mx=0$, $x\ne0$ and $|x_i|=\max|x_j|$, then $|m_{ii}||x_i|\le\sum_{j\ne i}|m_{ij}||x_j|<|m_{ii}||x_i|$, a contradiction.`, R`**Jacobi.** $G=-D^{-1}(L+U)$ has $\|G\|_\infty=\max_i\sum_{j\ne i}\frac{|a_{ij}|}{|a_{ii}|}<1$, so $\rho(G)\le\|G\|_\infty<1$.`, R`**Gauss-Seidel.** Let $\lambda$ be an eigenvalue of $G=-(D+L)^{-1}U$ with eigenvector $x$. Then $(\lambda D+\lambda L+U)x=0$.`, R`Suppose $|\lambda|\ge1$. In row $i$: $|\lambda a_{ii}|>|\lambda|\sum_{j\ne i}|a_{ij}|\ge\sum_{j<i}|\lambda a_{ij}|+\sum_{j>i}|a_{ij}|$. So $\lambda D+\lambda L+U$ is strictly diagonally dominant, hence invertible.`, R`That contradicts $x\ne0$. So every eigenvalue has $|\lambda|<1$, and $\rho(G)<1$.`],
            rubric: [R`Bounds the Jacobi matrix in the $\infty$-norm`, R`Rewrites the Gauss-Seidel eigenvalue equation without the inverse`, R`Shows the resulting matrix is nonsingular if $|\lambda|\ge1$`],
          },
        },
        {
          lv: 3, q: R`$A$ is SPD, $Ax_*=b$, $x_k\in x_0+\mathcal K_k$ and $r_k=b-Ax_k$. Prove that $x_k$ minimizes $\|x_*-x\|_A$ over $x_0+\mathcal K_k$ iff $r_k\perp\mathcal K_k$. Deduce that the minimizer is exact for $k=n$.`,
          proof: {
            model: [R`Let $e=x_*-x_k$, so $Ae=b-Ax_k=r_k$. Every other point of $x_0+\mathcal K_k$ is $x_k+y$ with $y\in\mathcal K_k$, and $\|e-y\|_A^2=\|e\|_A^2-2y^TAe+\|y\|_A^2=\|e\|_A^2-2y^Tr_k+\|y\|_A^2$.`, R`**If $r_k\perp\mathcal K_k$**, the middle term vanishes, so $\|e-y\|_A^2\ge\|e\|_A^2$ with equality only for $y=0$. So $x_k$ is the unique minimizer.`, R`**Conversely**, let $x_k$ be a minimizer and $y\in\mathcal K_k$. The quadratic $t\mapsto\|e\|_A^2-2t\,y^Tr_k+t^2\|y\|_A^2$ has its minimum at $t=0$, so its derivative there, $-2y^Tr_k$, is $0$.`, R`**Termination.** By Cayley-Hamilton with $\det A\ne0$, $A^{-1}$ is a polynomial in $A$ of degree at most $n-1$. So $x_*-x_0=A^{-1}r_0\in\mathcal K_n$.`, R`Hence $x_*\in x_0+\mathcal K_n$. It has error $0$, so it is the minimizer.`],
            rubric: [R`Expands $\|e-y\|_A^2$ and uses $Ae=r_k$`, R`Proves both directions`, R`Shows $x_*-x_0\in\mathcal K_n$ by Cayley-Hamilton or an equivalent argument`],
          },
        },
      ],
    },

    approx: {
      guide: {
        ideas: [
          R`**Equioscillation (Chebyshev):** $p$ of degree at most $n$ is the best uniform approximation to $g\in C[a,b]$ iff $g-p$ takes the values $\pm\|g-p\|_\infty$ with alternating signs at $n+2$ or more points. It is unique.`,
          R`**Chebyshev polynomials:** $T_n(\cos\theta)=\cos n\theta$. Among monic polynomials of degree $n$ on $[-1,1]$, $2^{1-n}T_n$ has the smallest maximum, $2^{1-n}$.`,
          R`**Orthogonal polynomials** for a weight $w>0$ on $(a,b)$: $\pi_n$ has $n$ simple zeros, all inside $(a,b)$.`,
          R`**Gauss quadrature:** the interpolatory rule at the zeros of $\pi_n$ is exact for degree $2n-1$, not for all of degree $2n$. Its weights are positive, and it converges for every continuous $g$ on a bounded interval.`,
          R`**Interpolation error:** $g(x)-p_n(x)=\frac{g^{(n+1)}(\xi)}{(n+1)!}\prod_{i=0}^n(x-x_i)$ for $g\in C^{n+1}$.`,
        ],
        approach: [
          R`$L^2$ approximation: project with orthogonal polynomials, coefficient $\frac{\langle g,\pi_k\rangle}{\langle\pi_k,\pi_k\rangle}$.`,
          R`Uniform approximation: look for an error curve with enough alternating extremes.`,
          R`Gauss nodes: find $\pi_n$ by orthogonality to lower degrees. With a symmetric weight use even/odd symmetry.`,
          R`Weights: require exactness on $1,x,\dots$, or use $w_i=\int w\,\ell_i$.`,
        ],
        ex: {
          q: R`Find the two-point Gauss rule for $\int_{-1}^1g(x)\,dx$.`,
          s: [R`$\pi_2=x^2-c$ must be orthogonal to $1$: $\frac23-2c=0$, so $c=\frac13$. Orthogonality to $x$ is automatic.`, R`The nodes are $\pm\frac1{\sqrt3}$. By symmetry the weights are equal, and they sum to $\int_{-1}^11\,dx=2$.`],
          a: R`$g\left(-\frac1{\sqrt3}\right)+g\left(\frac1{\sqrt3}\right)$, exact for cubics`,
        },
        traps: [
          R`Interpolation at equally spaced points can diverge even for analytic functions (Runge: $\frac1{1+25x^2}$ on $[-1,1]$).`,
          R`An $n$-point rule can never be exact for degree $2n$: test it on $\prod(x-x_i)^2$.`,
          R`Best approximation in $L^2$ and in the maximum norm are different polynomials.`,
        ],
        fig: fig.plot({ x: [-1.08, 1.08], y: [-1.3, 1.3], fns: [{ f: (x) => (Math.abs(x) > 1 ? NaN : Math.cos(5 * Math.acos(x))), c: 1 }, { f: () => 1, c: 3, dash: true, w: 1.2 }, { f: () => -1, c: 3, dash: true, w: 1.2 }], pts: [0, 1, 2, 3, 4, 5].map((k) => [Math.cos((k * Math.PI) / 5), k % 2 ? -1 : 1, ""]), step: [0.5, 1], h: 180, alt: "Chebyshev polynomial T5 with six alternating extremes" }),
        figcap: R`$T_5$ reaches $\pm1$ at $6$ alternating points, so $2^{-4}T_5$ is the smallest monic quintic on $[-1,1]$.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-9, 9), b = r.int(-6, 6), c = r.int(-6, 6), G = qa(qa(q(2 * a, 9), q(2 * b, 3)), q(2 * c)), g = (x) => a * x ** 4 + b * x * x + c, s = 1 / Math.sqrt(3), n = g(s) + g(-s);
          return {
            q: R`Apply the two-point Gauss-Legendre rule to $\int_{-1}^1(${f.lc([a, b, c], ["x^4", "x^2", ""])})\,dx$. Give its value and the error (exact minus rule).`, a: [A(G), f.fr(8 * a, 45)], labels: [R`\text{rule}`, R`\text{error}`], v: [n, num.int(g, -1, 1) - n],
            hint: R`The nodes are $\pm\frac1{\sqrt3}$ and both weights are $1$.`,
            why: [R`At $x^2=\frac13$ the integrand is $${f.lc([a, b, c], [R`\cdot\frac19`, R`\cdot\frac13`, ""]).replace(/(^|[-+] ?)\\cdot/g, "$11\\cdot")}$, and the rule doubles it: $${T(G)}$.`, R`The $x^2$ and constant terms are integrated exactly, since the rule is exact up to degree $3$.`, R`For $x^4$: $\frac25-\frac29=\frac8{45}$, times $${a}$ gives $${f.frac(8 * a, 45)}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 9), t = r.int(0, 3);
          return {
            q: R`What is the highest degree $d$ such that ${["the Gauss rule with", "the Gauss-Radau rule (one endpoint prescribed as a node) with", "the Gauss-Lobatto rule (both endpoints prescribed as nodes) with", "the closed Newton-Cotes rule with"][t]} $${n}$ nodes integrates **all** polynomials of degree at most $d$ exactly?`, a: [2 * n - 1, 2 * n - 2, 2 * n - 3, n % 2 ? n : n - 1][t],
            hint: t === 3 ? R`Interpolation gives one value. Check if symmetry adds one.` : R`Count free parameters.`,
            why: t === 3 ? [R`Interpolation at $${n}$ points is exact for degree $${n - 1}$.`, n % 2 ? R`The nodes are symmetric and their number is odd. The next power, centered at the midpoint, is odd and integrates to $0$ on both sides. So the degree is $${n}$.` : R`With an even number of nodes symmetry adds nothing beyond degree $${n - 1}$.`] : [R`There are $${2 * n}$ nodes and weights, and ${["none is", "one is", "two are"][t]} prescribed. So $${2 * n - t}$ parameters are free.`, R`That matches the $${2 * n - t}$ conditions for degrees $0$ to $${2 * n - 1 - t}$.`, R`It cannot be higher: ${["the square of the node polynomial is positive but the rule gives $0$", "multiply the prescribed endpoint factor by the square of the other node factors, and the rule gives $0$", R`$(1-x^2)$ times the square of the interior node factors has positive integral but the rule gives $0$`][t]}.`],
          };
        },
        (r) => {
          const k = r.int(0, 8), j = r.int(0, 1), n = k + 1, d = j ? k + 5 : k + 3, w = (x) => x ** k * (j ? 1 - x * x : 1), W = (k === 0 ? "" : k % 2 ? (k === 1 ? "|x|" : `|x|^{${k}}`) : `x^{${k}}`) + (j ? "(1-x^2)" : "") || "1";
          return {
            lv: 2, q: R`A two-point Gauss rule for $\int_{-1}^1g(x)\,w(x)\,dx$ with $w(x)=${W}$. Find its positive node.`, a: `sqrt(${f.fr(n, d)})`, v: Math.sqrt(num.int((x) => x * x * w(x), 0, 1) / num.int(w, 0, 1)),
            hint: R`By symmetry $\pi_2(x)=x^2-c$.`,
            why: [R`$\pi_2=x^2-c$ is automatically orthogonal to $x$. Orthogonality to $1$ gives $c=\frac{\int x^2w}{\int w}$.`, j ? R`$\int_0^1x^m(1-x^2)dx=\frac2{(m+1)(m+3)}$, so $c=\frac{${k + 1}\cdot${k + 3}}{${k + 3}\cdot${k + 5}}=${f.frac(n, d)}$.` : R`$\int_0^1x^mdx=\frac1{m+1}$, so $c=\frac{${k + 1}}{${k + 3}}${f.gcd(k + 1, k + 3) > 1 ? "=" + f.frac(n, d) : ""}$.`, R`The nodes are the zeros $\pm\sqrt{${f.frac(n, d)}}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 7), L = r.pick([1, 2, 4, 8]), a = r.int(-3, 3), E = q(2 * L ** n, 4 ** n), x = Array.from({ length: n }, (_, i) => a + (L / 2) * (1 + Math.cos(((2 * i + 1) * Math.PI) / (2 * n))));
          return {
            lv: 2, q: R`How small can $\max_{[${a},${a + L}]}|p(x)|$ be for a monic polynomial $p$ of degree $${n}$?`, a: A(E), v: sup((t) => Math.abs(x.reduce((s, y) => s * (t - y), 1)), a, a + L, 2000),
            hint: R`Map to $[-1,1]$, where the answer is $2^{1-n}$.`,
            why: [R`With $x=${f.frac(2 * a + L, 2)}${L === 2 ? "+t" : `+${f.frac(L, 2)}t`}$, a monic $p$ of degree $${n}$ becomes $\left(${f.frac(L, 2)}\right)^{${n}}$ times a monic polynomial in $t\in[-1,1]$.`, R`The smallest maximum of those is $2^{1-${n}}=${f.frac(1, 2 ** (n - 1))}$, attained by $2^{${1 - n}}T_{${n}}$.`, R`$\left(${f.frac(L, 2)}\right)^{${n}}\cdot${f.frac(1, 2 ** (n - 1))}=${T(E)}$.`],
          };
        },
        (r) => {
          const t = r.int(0, 2), c = r.int(1, 6), a = r.int(-3, 3), L = r.int(1, 5), m = r.int(2, 6);
          const C = [[R`${f.co(c)}x^2`, a, a + L, f.fr(c * L * L, 8), (x) => c * x * x, c * (2 * a + L), R`\frac{${2 * a + L}}2`, f.frac(c * L * L, 4)], [R`\frac{${c}}x`, 1, m * m, f.fr(c * (m - 1) ** 2, 2 * m * m), (x) => c / x, -c / (m * m), String(m), f.frac(c * (m - 1) ** 2, m * m)], [R`${f.co(c)}\sqrt x`, 0, m * m, f.fr(c * m, 8), (x) => c * Math.sqrt(x), c / m, f.frac(m * m, 4), f.frac(c * m, 4)]][t];
          const g = (x) => C[4](x) - C[5] * x, hi = sup(g, C[1], C[2], 20000), lo = -sup((x) => -g(x), C[1], C[2], 20000);
          return {
            lv: 2, q: R`What is the smallest possible value of $\max_{[${C[1]},${C[2]}]}\left|${C[0]}-(\alpha+\beta x)\right|$ over all lines?`, a: C[3], v: (hi - lo) / 2,
            hint: R`The error must equioscillate at $3$ points: the two endpoints and one interior point.`,
            why: [R`The function is ${t === 2 ? "concave" : "convex"}, so the best line is parallel to the chord, with slope $${f.frac(...(t === 0 ? [C[5], 1] : t === 1 ? [-c, m * m] : [c, m]))}$.`, R`The gap between graph and chord is largest where the derivative equals that slope, at $x=${C[6]}$. The gap there is $${C[7]}$.`, R`Moving the chord half way makes the error equioscillate, so the answer is half the gap.`],
          };
        },
        (r) => {
          const a = r.nz(-5, 5), b = r.nz(-6, 6), c = r.int(-5, 5), g = (x) => a * x ** 3 + b * x * x + c, i = (h) => num.int(h, -1, 1);
          return {
            q: R`Find the polynomial $p$ of degree at most $1$ that minimizes $\int_{-1}^1\big(${f.lc([a, b, c], ["x^3", "x^2", ""])}-p(x)\big)^2dx$.`, a: `${f.fr(3 * a, 5)}*x+${A(qa(q(b, 3), q(c)))}`, v: (x) => i(g) / 2 + 1.5 * i((t) => t * g(t)) * x, show: `$${f.lc([1, 1], ["@", "#"]).replace("@", f.frac(3 * a, 5) + "x").replace(" + #", (() => { const k = qa(q(b, 3), q(c)); return k[0] === 0 ? "" : k[0] < 0 ? "-" + T([-k[0], k[1]]) : "+" + T(k); })()).replace(/^1x/, "x").replace(/^-1x/, "-x")}$`,
            hint: R`$1$ and $x$ are orthogonal on $[-1,1]$, so project onto each.`,
            why: [R`$\langle1,1\rangle=2$ and $\langle x,x\rangle=\frac23$.`, R`Constant part: $x^3$ contributes $0$ and $x^2$ projects to $\frac{2/3}2=\frac13$. This gives $${T(qa(q(b, 3), q(c)))}$.`, R`Linear part: $x^3$ projects to $\frac{2/5}{2/3}x=\frac35x$, the even terms to $0$. This gives the coefficient $${f.frac(3 * a, 5)}$.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true on $[-1,1]$?`,
          multi: [[R`Every continuous function is a uniform limit of polynomials`, true], [R`The interpolants at Chebyshev points converge uniformly for every continuous function`, false], [R`The interpolants at Chebyshev points converge uniformly for every Lipschitz function`, true], [R`The interpolants at equally spaced points converge uniformly for every function analytic on $[-1,1]$`, false], [R`Gauss-Legendre quadrature converges for every continuous function`, true]],
          hint: R`Error of interpolation $\le(1+\Lambda_n)\cdot$ (error of best approximation), and $\Lambda_n\sim\frac2\pi\ln n$ for Chebyshev points.`,
          why: [R`By Faber's theorem, every fixed scheme of nodes fails for some continuous function.`, R`For Lipschitz functions the best error is $O(\frac1n)$ (Jackson), which beats $\ln n$.`, R`Runge's $\frac1{1+25x^2}$ is analytic on $[-1,1]$ but breaks equally spaced points. Gauss rules have positive weights, hence converge.`],
        },
        {
          lv: 2, q: R`Order the proof that the interpolatory rule $\sum w_ig(x_i)$ at the zeros of $\pi_n$ is exact for every $p$ of degree at most $2n-1$.`,
          order: [R`Divide: $p=s\pi_n+\rho$ with $\deg s,\deg\rho\le n-1$`, R`So $\int wp=\int ws\pi_n+\int w\rho$`, R`The first integral is $0$, because $\pi_n$ is orthogonal to degree at most $n-1$`, R`The remaining $\int w\rho$ equals $\sum w_i\rho(x_i)$, because the rule is interpolatory on $n$ nodes`, R`That sum equals $\sum w_ip(x_i)$, because $\pi_n(x_i)=0$`],
          why: [R`Orthogonality removes the quotient in the integral, and the choice of nodes removes it in the sum.`],
        },
        {
          lv: 2, q: R`Let $w>0$ be a continuous integrable weight on $(a,b)$ and $\pi_n$, $n\ge1$, a real polynomial of degree $n$ orthogonal to all polynomials of lower degree. Prove that $\pi_n$ has $n$ distinct zeros in $(a,b)$.`,
          proof: {
            model: [R`Let $z_1,\dots,z_m$ be the points of $(a,b)$ where $\pi_n$ changes sign. They are zeros of odd multiplicity, so $m\le n$.`, R`Suppose $m<n$. Put $s(x)=\prod_{i\le m}(x-z_i)$, with $s=1$ if $m=0$. This has degree $m<n$, so $\int_a^bw\,\pi_n\,s\,dx=0$.`, R`$s$ changes sign at exactly the same points as $\pi_n$, so $\pi_ns$ has constant sign on $(a,b)$.`, R`$w\pi_ns$ is continuous, of constant sign and not identically $0$, so its integral is not $0$. Contradiction.`, R`So $m=n$: there are $n$ distinct zeros in $(a,b)$. Since the degree is $n$, all zeros are simple.`],
            rubric: [R`Considers the sign changes, not merely the zeros`, R`Multiplies by the polynomial with those sign changes and uses orthogonality`, R`Gets a contradiction from the constant sign`],
          },
        },
        {
          lv: 3, q: R`Let $[a,b]$ be bounded, $w>0$ integrable and $G_n(g)=\sum_{i=1}^nw_ig(x_i)$ the $n$-point Gauss rule. Prove that $w_i>0$ and that $G_n(g)\to\int_a^bwg\,dx$ for every $g\in C[a,b]$.`,
          proof: {
            model: [R`**Positivity.** Let $\ell_i$ be the Lagrange polynomial with $\ell_i(x_j)=\delta_{ij}$. Then $\ell_i^2$ has degree $2n-2\le2n-1$, so the rule is exact: $\int w\ell_i^2=\sum_jw_j\ell_i(x_j)^2=w_i$. The left side is positive.`, R`**Total weight.** Exactness on $1$ gives $\sum_iw_i=\int_a^bw=:W$. Hence $|G_n(h)|\le W\|h\|_\infty$ for every continuous $h$. This uses $w_i>0$.`, R`**Approximation.** Let $\epsilon>0$. By Weierstrass there is a polynomial $p$ with $\|g-p\|_\infty\le\epsilon$.`, R`If $2n-1\ge\deg p$, then $G_n(p)=\int wp$, so $\left|\int wg-G_n(g)\right|\le\left|\int w(g-p)\right|+|G_n(p-g)|\le2W\epsilon$.`, R`$\epsilon$ was arbitrary, so $G_n(g)\to\int wg$.`],
            rubric: [R`Tests the rule on $\ell_i^2$`, R`Bounds $|G_n(h)|$ uniformly in $n$ through $\sum|w_i|=\sum w_i$`, R`Uses Weierstrass and exactness for large $n$`],
          },
        },
      ],
    },

    stiff: {
      guide: {
        ideas: [
          R`A **Runge-Kutta** step applied to $y'=\lambda y$ gives $y_1=R(z)y_0$ with $z=h\lambda$ and $R(z)=1+zb^T(I-zA)^{-1}\mathbf1$. Order $p$ means $R(z)=e^z+O(z^{p+1})$ at least. Explicit methods have polynomial $R$.`,
          R`**Order conditions:** order 1: $\sum b_i=1$. Order 2: also $\sum b_ic_i=\frac12$. Order 3: also $\sum b_ic_i^2=\frac13$ and $\sum b_ia_{ij}c_j=\frac16$.`,
          R`**Multistep** $\sum\alpha_jy_{n+j}=h\sum\beta_jf_{n+j}$: **zero-stable** iff every root of $\rho(\zeta)=\sum\alpha_j\zeta^j$ has $|\zeta|\le1$, and those with $|\zeta|=1$ are simple. **Dahlquist:** convergent iff consistent and zero-stable.`,
          R`**A-stable:** the stability region contains $\{\Re z<0\}$. **L-stable:** A-stable and $R(z)\to0$ as $\Re z\to-\infty$.`.replace(/\\Re /g, "\\operatorname{Re}"),
          R`**Barriers:** no explicit Runge-Kutta method is A-stable. An A-stable linear multistep method has order at most $2$. Among those of order $2$, the trapezoidal rule has the smallest error constant.`,
        ],
        approach: [
          R`Apply the method to $y'=\lambda y$, find $R(z)$ or the characteristic polynomial, and ask where it is bounded by $1$.`,
          R`For systems, check $h\lambda$ for **every** eigenvalue, complex ones included.`,
          R`For multistep methods, test order by inserting $y=1,t,t^2,\dots$, then test the root condition.`,
          R`Stiff problem (very negative $\lambda$, slow solution of interest): use an A-stable, preferably L-stable method.`,
        ],
        ex: {
          q: R`Find the stability function of the trapezoidal rule. Is it A-stable? L-stable?`,
          s: [R`$y_1=y_0+\frac z2(y_0+y_1)$ gives $R(z)=\frac{1+z/2}{1-z/2}$.`, R`$|R|\le1$ iff $z$ is at least as close to $-2$ as to $2$, that is in the closed left half plane.`, R`$R(z)\to-1$ as $z\to-\infty$.`],
          a: R`A-stable, not L-stable`,
        },
        traps: [
          R`High order does not imply stability: $\rho(\zeta)=\zeta^2+4\zeta-5$ belongs to the explicit two-step method of order $3$, which is useless.`,
          R`A-stability is not enough for very stiff transients: with the trapezoidal rule they oscillate, $R\approx-1$.`,
          R`Stability limits for explicit methods depend on the fastest mode, even after it has died out in the solution.`,
        ],
        fig: fig.plot({ x: [-4, 1.4], y: [-3.2, 3.2], equal: true, w: 300, par: [region([1, 1, 1 / 2, 1 / 6, 1 / 24], -1.3, 3), region([1, 1, 1 / 2], -1, 2), region([1, 1], -1, 1, { fill: true })], labels: [[-1, 0.35, "Euler", { c: 1 }], [-1, 1.32, "RK2", { c: 2 }], [-2.1, 2.1, "RK4", { c: 3 }]], step: [1, 1], alt: "Stability regions of forward Euler, RK2 and RK4" }),
        figcap: R`Stability regions $|R(z)|\le1$ of explicit methods of orders $1,2,4$. All are bounded.`,
      },
      qs: [
        (r) => {
          const D = r.pick([2, 3, 4]), p = q(r.int(1, D), D), a31 = q(r.int(-1, 2), 2), a32 = q(r.int(1, 3), 2), n = r.pick([4, 6]), w = (() => { const x = r.int(1, n - 2), y = r.int(1, n - x - 1); return [q(x, n), q(y, n), q(n - x - y, n)]; })(), c3 = qa(a31, a32), z2 = qa(qm(w[1], p), qm(w[2], c3)), z3 = qm(qm(w[2], a32), p);
          return {
            lv: 2, q: R`Find the stability function $R(z)$ of $\begin{array}{c|ccc}0&&&\\${T(p)}&${T(p)}&&\\${T(c3)}&${T(a31)}&${T(a32)}&\\\hline&${w.map(T).join("&")}\end{array}$.`, a: `1+z+(${A(z2)})*z^2+(${A(z3)})*z^3`, in: "z", at: [-1.5, -0.6, 0.8], v: (z) => { const k1 = z, k2 = z * (1 + V(p) * k1), k3 = z * (1 + V(a31) * k1 + V(a32) * k2); return 1 + V(w[0]) * k1 + V(w[1]) * k2 + V(w[2]) * k3; },
            hint: R`Apply one step to $y'=\lambda y$, $y_0=1$, with $z=h\lambda$.`,
            why: [R`$R(z)=1+z\sum b_i+z^2\sum b_ic_i+z^3b_3a_{32}c_2$.`, R`$\sum b_i=1$ and $\sum b_ic_i=${T(w[1])}\cdot${T(p)}+${T(w[2])}\cdot${f.par(0) && c3[0] < 0 ? `\\left(${T(c3)}\\right)` : T(c3)}=${T(z2)}$. ${V(z2) === 0.5 ? "This equals $\\frac12$, so the order is at least $2$." : "This is not $\\frac12$, so the method has order $1$ only."}`, R`$b_3a_{32}c_2=${T(w[2])}\cdot${T(a32)}\cdot${T(p)}=${T(z3)}$.`],
          };
        },
        (r) => {
          const d = r.int(2, 6), n = r.int(1, d), th = q(n, d), om = q(d - n, d), solveStep = (z) => { const g = (y) => y - 1 - z * (V(om) + V(th) * y); return -g(0) / (g(1) - g(0)); };
          const lim = -V(om) / V(th);
          return {
            q: R`Find the stability function $R(z)$ of $y_{n+1}=y_n+h\left(${om[0] === 0 ? "" : T(om) + "f_n+"}${T(th) === "1" ? "" : T(th)}f_{n+1}\right)$.`, a: `(1+(${A(om)})*z)/(1-(${A(th)})*z)`, in: "z", at: [-3, -0.7, 0.4], v: solveStep,
            why: [R`With $f=\lambda y$: $y_{n+1}\left(1-${T(th) === "1" ? "" : T(th)}z\right)=${om[0] === 0 ? "" : R`\left(1+${T(om)}z\right)`}y_n$.`, R`As $z\to-\infty$, $R(z)\to${f.frac(-(d - n), n)}$.`, 2 * n > d ? R`Since the weight of $f_{n+1}$ is more than $\frac12$, the method is A-stable.${n === d ? " This is backward Euler, which is also L-stable." : ""}` : 2 * n === d ? R`This is the trapezoidal rule: A-stable but not L-stable.` : R`The limit has size more than $1$, so the method is not A-stable.`],
          };
        },
        (r) => {
          const a = r.int(1, 12), b = r.int(0, 12), m = a * a + b * b;
          return {
            q: b === 0 ? R`Forward Euler is applied to $y'=-${a === 1 ? "" : a}y$. For which $h_0$ do the numerical solutions decay to $0$ exactly when $0<h<h_0$?` : R`Forward Euler is applied to $y'=${f.mat([[-a, b], [-b, -a]])}y$. For which $h_0$ do all numerical solutions decay to $0$ exactly when $0<h<h_0$?`, a: f.fr(2 * a, m), v: root2((h) => Math.hypot(1 - h * a, h * b) - 1, 1e-6, 10),
            hint: R`All $h\lambda$ must lie inside the disk $|1+z|<1$.`,
            why: [b === 0 ? R`$\lambda=-${a}$.` : R`The eigenvalues are $\lambda=-${a}\pm ${f.co(b)}i$.`, R`$|1+h\lambda|^2=(1-${f.co(a)}h)^2${b ? `+${f.co(b * b)}h^2` : ""}=1-${2 * a}h+${f.co(m)}h^2$.`, R`This is less than $1$ iff $h<\frac{${2 * a}}{${m}}${f.gcd(2 * a, m) > 1 ? "=" + f.frac(2 * a, m) : ""}$.${b > a ? " The rotation, not the decay, limits the step." : ""}`],
          };
        },
        (r) => {
          const t = r.int(0, 2), L = 10 * r.int(5, 99), S = r.int(1, 6), per = [2, 1, 2][t];
          const rad = (z) => { if (t === 0) return Math.abs(1 + z); if (t === 2) return Math.abs(1 + z + (z * z) / 2); const p = 1 + 1.5 * z, D = p * p - 2 * z; return D >= 0 ? Math.max(Math.abs((p + Math.sqrt(D)) / 2), Math.abs((p - Math.sqrt(D)) / 2)) : Math.sqrt(Math.abs(z / 2)); };
          const lim = root2((x) => rad(-x) - 1, 0.5, 2.6);
          return {
            lv: 2, q: R`$y'=-${L}(y-\cos t)$ is solved on $[0,${S}]$ with $N$ equal steps of ${["forward Euler", "the two-step Adams-Bashforth method", "Heun's method (RK2)"][t]}. What is the smallest $N$ for which perturbations do not grow?`, a: (L * S) / per, v: Math.round((L * S) / lim),
            hint: R`Find the real stability interval $[-\beta,0]$ of the method.`,
            why: [[R`Forward Euler: $|1+z|\le1$ for real $z\in[-2,0]$.`, R`AB2: $\zeta^2-(1+\frac32z)\zeta+\frac z2=0$ has the root $\zeta=-1$ at $z=-1$. The real interval is $[-1,0]$.`, R`$R(z)=1+z+\frac{z^2}2$ has $|R|\le1$ for real $z$ exactly on $[-2,0]$.`][t], R`So $${L}h\le${per}$ is needed, with $h=\frac{${S}}N$.`, R`$N\ge\frac{${L}\cdot${S}}{${per}}=${(L * S) / per}$, although the solution itself is as smooth as $\cos t$. That is stiffness.`],
          };
        },
        (r) => {
          const [n, d] = r.pick([[0, 1], [1, 2], [-1, 2], [1, 3], [-1, 3], [2, 3], [1, 4], [-1, 1], [2, 1], [-2, 1], [-3, 1], [3, 1]]), b1 = q(3 * d - n, 2 * d), b0 = q(-d - n, 2 * d), c1 = q(-(d + n), d), c0 = q(n, d);
          const al = [V(c0), V(c1), 1], be = [V(b0), V(b1)], ok = [0, 1, 2].every((p) => cl(al.reduce((s, x, j) => s + x * (p ? j ** p : 1), 0), be.reduce((s, x, j) => s + (p ? x * p * (p === 1 ? 1 : j ** (p - 1)) : 0), 0)));
          const tm = (c, v) => (c[0] === 0 ? "" : (c[0] < 0 ? "-" : "+") + (Math.abs(c[0]) === c[1] ? "" : T([Math.abs(c[0]), c[1]])) + v), stab = n / d >= -1 && n / d < 1;
          return {
            lv: 2, q: R`Find $\beta_1,\beta_0$ so that $y_{n+2}${tm(c1, "y_{n+1}")}${tm(c0, "y_n")}=h(\beta_1f_{n+1}+\beta_0f_n)$ has order $2$.`, a: [A(b1), A(b0)], labels: [R`\beta_1`, R`\beta_0`], v: ok,
            hint: R`The formula must be exact for $y=t$ and $y=t^2$. Take $t_n=0$ and $h=1$.`,
            why: [R`$y=t$: $2+(${T(c1)})=\beta_1+\beta_0$. $\ y=t^2$: $4+(${T(c1)})=2\beta_1$.`, R`So $\beta_1=${T(b1)}$ and $\beta_0=${T(b0)}$.`, R`$\rho(\zeta)=(\zeta-1)${n === 0 ? R`\zeta` : R`\left(\zeta${n < 0 ? "+" : "-"}${f.frac(Math.abs(n), d)}\right)`}$, so the method is ${stab ? "zero-stable and convergent" : "**not** zero-stable, and useless despite its order"}.`],
          };
        },
        {
          lv: 2, fig: fig.plot({ x: [-4, 1.4], y: [-3.4, 3.4], equal: true, w: 270, par: [region([1, 1, 1 / 2, 1 / 6, 1 / 24], -1.3, 1, { fill: true })], step: [1, 1], alt: "A bounded stability region reaching about minus 2.8 on the real axis and 2.8 on the imaginary axis" }),
          q: R`The shaded set is the stability region of a method. It reaches about $-2.8$ on the real axis and contains $[-2.8i,2.8i]$. Which method?`,
          mc: [R`The classical fourth-order Runge-Kutta method`, R`Forward Euler`, R`Backward Euler`, R`The trapezoidal rule`, R`Two-step Adams-Bashforth`],
          why: [R`The region is bounded, so the method is not A-stable. That excludes backward Euler and the trapezoidal rule.`, R`Forward Euler has the disk of radius $1$ about $-1$, and AB2 a smaller region reaching $-1$.`, R`For RK4, $R(z)=1+z+\frac{z^2}2+\frac{z^3}6+\frac{z^4}{24}$, with $|R(iy)|\le1$ for $|y|\le2\sqrt2$.`],
        },
        {
          lv: 2, q: R`Which characteristic polynomials $\rho(\zeta)$ belong to zero-stable multistep methods?`,
          multi: [[R`$\zeta^2-1$`, true], [R`$\zeta^2-2\zeta+1$`, false], [R`$\zeta^2+4\zeta-5$`, false], [R`$\zeta^2-\frac43\zeta+\frac13$`, true], [R`$\zeta^3-\zeta^2$`, true]],
          why: [R`$\zeta^2-1$: simple roots $\pm1$. $\zeta^2-\frac43\zeta+\frac13$: roots $1,\frac13$ (BDF2). $\zeta^3-\zeta^2$: simple root $1$, double root $0$, which is allowed inside the disk (Adams).`, R`$(\zeta-1)^2$ has a double root on the unit circle, so errors grow linearly in $n$.`, R`$\zeta^2+4\zeta-5=(\zeta-1)(\zeta+5)$, so errors grow like $5^n$.`],
        },
        {
          lv: 2, q: R`Which methods are A-stable?`,
          multi: [[R`Backward Euler`, true], [R`The trapezoidal rule`, true], [R`BDF2`, true], [R`BDF3`, false], [R`The classical RK4 method`, false], [R`The two-stage Gauss method, with $R(z)=\frac{1+z/2+z^2/12}{1-z/2+z^2/12}$`, true]],
          hint: R`Use the two Dahlquist barriers.`,
          why: [R`BDF3 has order $3$, above the limit $2$ for A-stable multistep methods. It misses a small part of the left half plane.`, R`RK4 is explicit, so $R$ is a polynomial and the region is bounded.`, R`The Gauss method is implicit Runge-Kutta of order $4$: the multistep barrier does not apply. $|R(iy)|=1$ and the poles lie in the right half plane.`],
        },
        {
          lv: 2, q: R`Order the proof that no consistent explicit Runge-Kutta method is A-stable.`,
          order: [R`Apply the method to $y'=\lambda y$. Stage by stage, $hk_i=y_0\cdot(\text{polynomial in }z=h\lambda)$`, R`So $y_1=R(z)y_0$ with a polynomial $R$`, R`Consistency gives $R(z)=1+z+O(z^2)$, so $R$ is not constant`, R`Being a nonconstant polynomial, $R$ has $|R(z)|\to\infty$ as $z\to-\infty$ on the real axis`, R`So $|R(z)|>1$ for some $z$ in the left half plane`],
          why: [R`Explicitness is used in the first step: no equation has to be solved, so no denominators appear.`],
        },
        {
          lv: 2, q: R`For $0\le\theta\le1$ the $\theta$-method is $y_{n+1}=y_n+h\big((1-\theta)f_n+\theta f_{n+1}\big)$. Prove that it is A-stable iff $\theta\ge\frac12$, and L-stable iff $\theta=1$.`,
          proof: {
            model: [R`For $y'=\lambda y$, $z=h\lambda$: $R(z)=\frac{1+(1-\theta)z}{1-\theta z}$. With $x=\text{Re}\,z$: $|1+(1-\theta)z|^2-|1-\theta z|^2=2(1-\theta)x+(1-\theta)^2|z|^2+2\theta x-\theta^2|z|^2=2x+(1-2\theta)|z|^2$.`, R`If $\theta\ge\frac12$ and $x<0$, this is negative. Also $1-\theta z\ne0$, since its real part is $1-\theta x\ge1$. So $|R(z)|<1$ on the left half plane: A-stable.`, R`If $\theta<\frac12$, take $z=x<0$ real: $2x+(1-2\theta)x^2>0$ once $|x|>\frac2{1-2\theta}$. So $|R(z)|>1$ there, and the method is not A-stable.`, R`L-stability requires A-stability, so $\theta\ge\frac12$. Then $R(z)\to-\frac{1-\theta}\theta$ as $|z|\to\infty$.`, R`This limit is $0$ iff $\theta=1$, which is backward Euler.`],
            rubric: [R`Derives $R(z)$`, R`Compares $|{\rm numerator}|^2$ and $|{\rm denominator}|^2$ for complex $z$, not only real $z$`, R`Gives the failure for $\theta<\frac12$`, R`Computes the limit at infinity`],
          },
        },
        {
          lv: 3, q: R`A one-step method $y_{n+1}=y_n+h\Phi(t_n,y_n,h)$ has $|\Phi(t,u,h)-\Phi(t,v,h)|\le L|u-v|$, $L>0$. The exact solution satisfies $y(t_{n+1})=y(t_n)+h\Phi(t_n,y(t_n),h)+h\tau_n$ with $|\tau_n|\le Ch^p$. Prove $|y(t_n)-y_n|\le Ch^p\,\frac{e^{L(t_n-t_0)}-1}L$ if $y_0=y(t_0)$.`,
          proof: {
            model: [R`Let $e_n=y(t_n)-y_n$. Subtract the two recursions: $e_{n+1}=e_n+h\big(\Phi(t_n,y(t_n),h)-\Phi(t_n,y_n,h)\big)+h\tau_n$.`, R`By the Lipschitz condition $|e_{n+1}|\le(1+hL)|e_n|+Ch^{p+1}$.`, R`Induction with $e_0=0$: $|e_n|\le Ch^{p+1}\sum_{k=0}^{n-1}(1+hL)^k=Ch^{p+1}\frac{(1+hL)^n-1}{hL}$.`, R`Since $1+hL\le e^{hL}$, $(1+hL)^n\le e^{nhL}=e^{L(t_n-t_0)}$.`, R`So $|e_n|\le\frac{Ch^p}L\left(e^{L(t_n-t_0)}-1\right)$. For fixed $t_n$ the error is $O(h^p)$: the method converges with order $p$.`],
            rubric: [R`Derives the error recursion`, R`Uses the Lipschitz bound and solves the inequality by a geometric sum`, R`Uses $(1+hL)^n\le e^{nhL}$, so the bound is uniform in $n$ for bounded time`],
          },
        },
      ],
    },

    fdm: {
      guide: {
        ideas: [
          R`**Consistent:** the truncation error tends to $0$ for smooth solutions. **Stable** (Lax-Richtmyer): $\|S_k^n\|\le C_T$ for all $nk\le T$, uniformly in the step sizes. **Convergent:** the error tends to $0$.`,
          R`**Lax equivalence:** for a consistent linear scheme applied to a well-posed linear initial value problem, stability $\iff$ convergence.`,
          R`**Von Neumann:** insert $u_j^n=g^ne^{ij\theta}$. A constant-coefficient scalar one-step scheme on the line is $L^2$ stable iff $|g(\theta)|\le1+Ck$ for all $\theta$.`,
          R`**Heat equation**, $\mu=\frac{Dk}{h^2}$: FTCS (forward in time, centered in space) is stable iff $\mu\le\frac12$. Backward Euler and Crank-Nicolson are $L^2$ stable for every $\mu$.`,
          R`**CFL:** convergence requires that the numerical domain of dependence contains the true one, in the limit. For $u_t+au_x=0$ and a three-point explicit scheme: $\left|\frac{ak}h\right|\le1$. Necessary, not sufficient.`,
        ],
        approach: [
          R`Order: Taylor expand about a well-chosen point and cancel with the equation.`,
          R`Stability: compute $g(\theta)$, then maximize $|g|$. Usually $\theta=\pi$ or $\theta\to0$ is critical.`,
          R`For maximum-norm stability, check that $u_j^{n+1}$ is a combination of old values with nonnegative weights of sum $1$.`,
          R`For systems $u_t+Au_x=0$, diagonalize and treat each eigenvalue as a wave speed.`,
        ],
        ex: {
          q: R`Find the stability condition of $u_j^{n+1}=u_j^n+\mu(u_{j+1}^n-2u_j^n+u_{j-1}^n)$.`,
          s: [R`$g=1+\mu(e^{i\theta}-2+e^{-i\theta})=1-4\mu\sin^2\frac\theta2$.`, R`$g$ is real and at most $1$. The smallest value is $1-4\mu$, at $\theta=\pi$.`, R`$1-4\mu\ge-1$ iff $\mu\le\frac12$.`],
          a: R`$k\le\frac{h^2}{2D}$`,
        },
        traps: [
          R`Unconditional $L^2$ stability of Crank-Nicolson does not give a maximum principle. That needs $\mu\le1$.`,
          R`Upwind must look in the direction the wave comes **from**. The downwind scheme is unstable.`,
          R`The von Neumann condition is only necessary for systems and multistep schemes in general.`,
        ],
        fig: fig.plot({ x: [0, 3.3], y: [-1.6, 1.3], fns: [{ f: (t) => 1 - 1.6 * Math.sin(t / 2) ** 2, c: 1, label: "μ = 0.4", at: 1.2, to: Math.PI }, { f: (t) => 1 - 2.4 * Math.sin(t / 2) ** 2, c: 2, label: "μ = 0.6", at: 2.75, to: Math.PI }, { f: () => -1, c: 3, dash: true }], step: [1, 1], h: 190, alt: "Amplification factor of FTCS for two mesh ratios" }),
        figcap: R`$g(\theta)$ for FTCS. With $\mu=0.6$ it drops below $-1$ near $\theta=\pi$: sawtooth modes grow.`,
      },
      qs: [
        (r) => {
          const d = r.int(1, 3), D = r.int(1, 9), m = r.pick([5, 10, 20, 50]), n = 2 * d * D * m * m, h = 1 / m;
          return {
            q: R`$u_t=${f.co(D)}${d === 1 ? "u_{xx}" : R`\,\Delta u`}$ in $${d}$ space dimension${d > 1 ? "s" : ""}, forward Euler in time and centered differences with $h=\frac1{${m}}$ in space. What is the largest stable time step $k$?`, a: `1/${n}`, v: root2((k) => sup((t) => Math.abs(1 - ((4 * d * D * k) / (h * h)) * Math.sin(t / 2) ** 2), 0, Math.PI, 40) - 1, 1e-9, 1),
            hint: d > 1 ? R`$g=1-4\mu\sum_i\sin^2\frac{\theta_i}2$. Take all $\theta_i=\pi$.` : R`$g=1-4\mu\sin^2\frac\theta2$ with $\mu=\frac{Dk}{h^2}$.`,
            why: [R`$g=1-4\mu${d > 1 ? R`\sum_{i=1}^{${d}}\sin^2\frac{\theta_i}2` : R`\sin^2\frac\theta2`}$ has smallest value $1-${4 * d}\mu$.`, R`$1-${4 * d}\mu\ge-1$ iff $\mu\le${f.frac(1, 2 * d)}$.`, R`$k\le\frac{h^2}{${2 * d}\cdot${D}}=\frac1{${n}}$.`],
          };
        },
        (r) => {
          let p, w; do { [p, w] = r.sample([-3, -2, -1, 1, 2, 3, 4], 2).sort((a, b) => a - b); } while (p === -w && r.bool(0.8)); const c = [q(-(p + w), p * w), q(w, p * (w - p)), q(-p, w * (w - p))], s = lin([[1, 1, 1], [0, p, w], [0, p * p, w * w]], [0, 1, 0]);
          const at = (j) => `u(x${j > 0 ? "+" : "-"}${Math.abs(j) === 1 ? "" : Math.abs(j)}h)`;
          return {
            q: R`Find $c_0,c_1,c_2$ so that $\frac1h\big(c_0u(x)+c_1${at(p)}+c_2${at(w)}\big)=u'(x)+O(h^2)$.`, a: c.map(A), labels: ["c_0", "c_1", "c_2"], v: s,
            hint: R`Taylor expand: match the coefficients of $u$, $u'$ and $u''$.`,
            why: [R`$u$: $c_0+c_1+c_2=0$. $\ u'$: $${f.lc([p, w], ["c_1", "c_2"])}=1$. $\ u''$: $${f.lc([p * p, w * w], ["c_1", "c_2"])}=0$.`, R`The last two give $c_1=${T(c[1])}$ and $c_2=${T(c[2])}$.`, R`Then $c_0=-(c_1+c_2)=${T(c[0])}$.`],
          };
        },
        (r) => {
          const t = r.int(0, 2), n = r.int(1, 9), d = r.pick([2, 3, 4, 5, 8]), m = q(n, d), a = [q(d - 4 * n, d), q(d, d + 4 * n), q(d - 2 * n, d + 2 * n)][t];
          /* one step on a periodic grid of 6 points applied to the sawtooth */
          const M = V(m), N = 6, w = Array.from({ length: N }, (_, j) => (j % 2 ? -1 : 1)), Lp = (u, j) => u[(j + 1) % N] - 2 * u[j] + u[(j + N - 1) % N], ex = [1, 0, 0.5][t], im = 1 - ex, rhs = w.map((x, j) => x + ex * M * Lp(w, j)), mat = w.map((_, i) => w.map((_, j) => (i === j ? 1 + 2 * im * M : 0) - ((i + 1) % N === j || (j + 1) % N === i ? im * M : 0)));
          return {
            q: R`For the heat equation with $\mu=\frac{Dk}{h^2}=${T(m)}$, by what factor does one step of ${["FTCS", "backward Euler", "Crank-Nicolson"][t]} multiply the sawtooth $u_j=(-1)^j$?`, a: A(a), v: lin(mat, rhs)[0],
            hint: R`The second difference of $(-1)^j$ is $-4(-1)^j$.`,
            why: [R`The sawtooth is the mode $\theta=\pi$, and $u_{j+1}-2u_j+u_{j-1}=-4u_j$.`, [R`$g=1-4\mu=${T(a)}$.`, R`$g=1-4\mu g$, so $g=\frac1{1+4\mu}=${T(a)}$.`, R`$g=1-2\mu-2\mu g$, so $g=\frac{1-2\mu}{1+2\mu}=${T(a)}$.`][t], t === 0 ? (2 * n > d ? R`$|g|>1$: unstable.` : R`$|g|\le1$, as $\mu\le\frac12$.`) : t === 1 ? R`Always between $0$ and $1$: damped without oscillation.` : R`Always $|g|<1$, but $g\to-1$ for large $\mu$: high modes oscillate and decay slowly.`],
          };
        },
        (r) => {
          let l1, l2; do { l1 = r.nz(-6, 6); l2 = r.nz(-6, 6); } while (Math.abs(l1) === Math.abs(l2)); const s = r.nz(-2, 2), t = r.nz(-2, 2), S = [[1, s], [t, 1 + s * t]], Si = [[1 + s * t, -s], [-t, 1]], M = f.mmul(f.mmul(S, [[l1, 0], [0, l2]]), Si), m = r.pick([10, 20, 50, 100]), L = Math.max(Math.abs(l1), Math.abs(l2)), tr = M[0][0] + M[1][1], dt = f.det(M), disc = Math.sqrt(tr * tr - 4 * dt);
          return {
            lv: 2, q: R`$u_t+Au_x=0$ with $A=${f.mat(M)}$ is solved by the Lax-Friedrichs scheme with $h=\frac1{${m}}$. What is the largest stable time step?`, a: f.fr(1, L * m), v: 1 / (m * Math.max(Math.abs(tr + disc), Math.abs(tr - disc)) * 0.5),
            hint: R`The eigenvalues of $A$ are the wave speeds.`,
            why: [R`$A$ has trace $${tr}$ and determinant $${dt}$, so its eigenvalues are $${l1}$ and $${l2}$. It is diagonalizable, and the system splits into two advection equations.`, R`Lax-Friedrichs has $g=\cos\theta-i\nu\sin\theta$ with $\nu=\frac{\lambda k}h$, so $|g|\le1$ iff $|\nu|\le1$.`, R`The fastest wave decides: $k\le\frac h{${L}}=${f.frac(1, L * m)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 6), m = r.pick([10, 20, 50]), [n, d] = r.pick([[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [4, 5]]), D = q(a * (d - n), 2 * m * d), nu = n / d, h = 1 / m, k = (nu * h) / a, th = 1e-3, g2 = (1 - nu + nu * Math.cos(th)) ** 2 + (nu * Math.sin(th)) ** 2;
          return {
            lv: 3, q: R`$u_t+${f.co(a)}u_x=0$ is solved by upwind with $h=\frac1{${m}}$ and $\nu=\frac{ak}h=${f.frac(n, d)}$. To leading order the scheme solves $u_t+${f.co(a)}u_x=\epsilon u_{xx}$. Find $\epsilon$.`, a: A(D), v: (-0.5 * Math.log(g2)) / (k * (th / h) ** 2), tol: 1e-4,
            hint: R`Taylor expand the scheme and replace $u_{tt}$ by $a^2u_{xx}$.`,
            why: [R`$\frac{u_j^{n+1}-u_j^n}k=u_t+\frac k2u_{tt}+\dots$ and $a\frac{u_j^n-u_{j-1}^n}h=au_x-\frac{ah}2u_{xx}+\dots$`, R`With $u_{tt}=a^2u_{xx}$: $u_t+au_x=\left(\frac{ah}2-\frac{a^2k}2\right)u_{xx}=\frac{ah}2(1-\nu)u_{xx}$.`, R`$\epsilon=\frac{${a}}{2\cdot${m}}\cdot${f.frac(d - n, d)}=${T(D)}$. This numerical diffusion smears out jumps.`],
          };
        },
        (r) => {
          const n = r.int(2, 7), j = r.int(1, n), g = f.gcd(j, n + 1), an = `2-2*cos(${j / g}*pi/${(n + 1) / g})`, L = 2 - 2 * Math.cos((j * Math.PI) / (n + 1)); let p0 = 1, p1 = 2 - L; for (let i = 2; i <= n; i++) [p0, p1] = [p1, (2 - L) * p1 - p0];
          return {
            lv: 2, q: R`$A$ is the $${n}\times${n}$ matrix with $2$ on the diagonal and $-1$ next to it. Its eigenvalues are $\lambda_1<\lambda_2<\dots$. Find $\lambda_{${j}}$.`, a: an, v: Math.abs(p1) < 1e-8, show: R`$2-2\cos\frac{${f.co(j / g)}\pi}{${(n + 1) / g}}$`,
            hint: R`Try $v_m=\sin(m\theta)$, which must vanish at $m=0$ and $m=${n + 1}$.`,
            why: [R`$-\sin((m-1)\theta)+2\sin(m\theta)-\sin((m+1)\theta)=(2-2\cos\theta)\sin(m\theta)$.`, R`The boundary condition $\sin(${n + 1}\theta)=0$ gives $\theta_j=\frac{j\pi}{${n + 1}}$, $j=1,\dots,${n}$.`, R`$2-2\cos\theta$ increases on $(0,\pi)$, so $\lambda_{${j}}=2-2\cos\frac{${f.co(j)}\pi}{${n + 1}}$.`],
          };
        },
        {
          lv: 2, q: R`$u_t+au_x=0$ with $a>0$ and fixed $\nu=\frac{ak}h\in(0,1)$. Which schemes are $L^2$ stable?`,
          multi: [[R`$u_j^{n+1}=u_j^n-\nu(u_j^n-u_{j-1}^n)$`, true], [R`$u_j^{n+1}=u_j^n-\nu(u_{j+1}^n-u_j^n)$`, false], [R`$u_j^{n+1}=u_j^n-\frac\nu2(u_{j+1}^n-u_{j-1}^n)$`, false], [R`$u_j^{n+1}=u_j^n-\frac\nu2(u_{j+1}^{n+1}-u_{j-1}^{n+1})$`, true], [R`$u_j^{n+1}=u_j^n-\frac\nu2(u_{j+1}^n-u_{j-1}^n)+\frac{\nu^2}2(u_{j+1}^n-2u_j^n+u_{j-1}^n)$`, true]],
          why: [R`Upwind: $g=(1-\nu)+\nu e^{-i\theta}$ is an average of points of the unit disk. Downwind uses information from the wrong side, against CFL.`, R`Centered explicit: $|g|^2=1+\nu^2\sin^2\theta>1$. Centered implicit: $|g|^2=\frac1{1+\nu^2\sin^2\theta}\le1$.`, R`The last is Lax-Wendroff: $|g|^2=1-4\nu^2(1-\nu^2)\sin^4\frac\theta2\le1$.`],
        },
        {
          lv: 3, q: R`The scheme $u_j^{n+1}=u_j^n-\frac{ak}{2h}(u_{j+1}^n-u_{j-1}^n)$ for $u_t+au_x=0$ is unstable if $\frac kh$ is constant. For which refinement is it Lax-Richtmyer stable?`,
          mc: [R`$k=h^2$`, R`$k=h^{3/2}$`, R`$k=\frac h{10|a|}$`, R`None, because $|g|>1$ for every $k>0$`],
          hint: R`Stability allows $|g|\le1+Ck$.`,
          why: [R`$|g|^2=1+\left(\frac{ak}h\right)^2\sin^2\theta$, with maximum $1+\frac{a^2k^2}{h^2}$.`, R`If $k=h^2$ this is $1+a^2k$, so $|g|^n\le e^{a^2nk/2}\le e^{a^2T/2}$: stable.`, R`If $k=h^{3/2}$, then $\frac{k^2}{h^2}=k^{2/3}$, much larger than $k$, and $\left(1+a^2k^{2/3}\right)^{T/(2k)}\to\infty$. The case $k\sim h$ is worse.`],
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`A consistent linear scheme for a well-posed linear initial value problem converges iff it is stable`, true], [R`The CFL condition implies convergence of a consistent scheme`, false], [R`Crank-Nicolson for the heat equation satisfies a maximum principle for every $\mu$`, false], [R`FTCS for the heat equation with $k=h$ converges as $h\to0$`, false], [R`Backward Euler for the heat equation is stable in the maximum norm for every $\mu$`, true]],
          why: [R`The first is the Lax equivalence theorem. The centered explicit advection scheme satisfies CFL and still fails.`, R`Crank-Nicolson has nonnegative weights only for $\mu\le1$. For large $\mu$ a spike at one point becomes negative there.`, R`$k=h$ gives $\mu=\frac Dh\to\infty$. For backward Euler, at the maximum of $u^{n+1}$ the second difference is $\le0$, so $\max u^{n+1}\le\max u^n$.`],
        },
        {
          lv: 2, q: R`A linear scheme is $U^{n+1}=SU^n$, and the exact solution satisfies $u^{n+1}=Su^n+k\tau^n$. Order the proof that stability and consistency imply convergence.`,
          order: [R`Subtract: the error $e^n=u^n-U^n$ satisfies $e^{n+1}=Se^n+k\tau^n$`, R`Unroll the recursion: $e^n=S^ne^0+k\sum_{m<n}S^{n-1-m}\tau^m$`, R`Insert the stability bound: $\|e^n\|\le C\|e^0\|+C\,nk\,\max_m\|\tau^m\|$ for $nk\le T$`, R`For smooth solutions $\|\tau^m\|\to0$ by consistency, so $\|e^n\|\to0$ if $\|e^0\|\to0$`, R`For general data approximate by smooth data. Stability and well-posedness control the difference uniformly`],
          why: [R`Stability keeps all the powers $S^{n-1-m}$ bounded, so the local errors add up to at most $T\max\|\tau\|$.`, R`The last step extends the result from smooth data by density.`],
        },
        {
          lv: 3, q: R`$u_t=u_{xx}$ on $(0,1)\times(0,T]$ with $u=0$ at $x=0,1$, and $u_{tt},u_{xxxx}$ bounded. FTCS is used with $\mu=\frac k{h^2}\le\frac12$ and exact initial and boundary values. Prove $\max_{j,n}|u(x_j,t_n)-U_j^n|\le CT(k+h^2)$.`,
          proof: {
            model: [R`**Truncation error.** By Taylor, $\frac{u(x,t+k)-u(x,t)}k=u_t+O(k)$ with constant $\frac12\max|u_{tt}|$, and $\frac{u(x+h,t)-2u(x,t)+u(x-h,t)}{h^2}=u_{xx}+O(h^2)$ with constant $\frac1{12}\max|u_{xxxx}|$. Since $u_t=u_{xx}$, the residual $\tau_j^n$ has $|\tau_j^n|\le C(k+h^2)$.`, R`**Error equation.** $e_j^n=u(x_j,t_n)-U_j^n$ satisfies $e_j^{n+1}=\mu e_{j-1}^n+(1-2\mu)e_j^n+\mu e_{j+1}^n+k\tau_j^n$ at interior points, and $e=0$ for $n=0$ and on the boundary.`, R`**Maximum norm.** Since $\mu\le\frac12$, the weights $\mu,1-2\mu,\mu$ are nonnegative with sum $1$. With $E^n=\max_j|e_j^n|$: $E^{n+1}\le E^n+k\,C(k+h^2)$.`, R`**Sum up.** $E^0=0$, so $E^n\le nk\,C(k+h^2)\le CT(k+h^2)$ for $nk\le T$.`],
            rubric: [R`Bounds the truncation error with the right derivatives`, R`Derives the error recursion with boundary and initial values $0$`, R`Uses $\mu\le\frac12$ for nonnegative weights`, R`Sums over at most $T/k$ steps`],
          },
        },
      ],
    },

    fem: {
      guide: {
        ideas: [
          R`**Weak form:** find $u\in V$ with $a(u,v)=\ell(v)$ for all $v\in V$. For $-\Delta u=f$, $u=0$ on $\partial\Omega$: $V=H_0^1(\Omega)$, $a(u,v)=\int\nabla u\cdot\nabla v$, $\ell(v)=\int fv$.`,
          R`**Lax-Milgram:** if $V$ is a Hilbert space, $|a(u,v)|\le M\|u\|\|v\|$, $a(v,v)\ge\alpha\|v\|^2$ with $\alpha>0$, and $\ell$ is bounded, then there is a unique solution and $\|u\|\le\frac{\|\ell\|}\alpha$. Symmetry is not needed.`,
          R`**Galerkin:** solve in $V_h\subset V$. Then $a(u-u_h,v)=0$ for $v\in V_h$, and **Céa:** $\|u-u_h\|\le\frac M\alpha\inf_{v\in V_h}\|u-v\|$. If $a$ is symmetric, $\sqrt{M/\alpha}$ suffices.`,
          R`**Rates** for continuous piecewise $P_r$ on shape-regular meshes and $u\in H^{r+1}$: $\|u-u_h\|_{H^1}\le Ch^r|u|_{H^{r+1}}$. With elliptic regularity (Aubin-Nitsche): $\|u-u_h\|_{L^2}\le Ch^{r+1}|u|_{H^{r+1}}$.`,
          R`On a triangle with gradients $g_i=\nabla\phi_i$ the element stiffness entries are $K_{ij}=|T|\,g_i\cdot g_j$.`,
        ],
        approach: [
          R`Multiply by a test function, integrate by parts, and put natural boundary conditions into $\ell$ (and Robin terms into $a$).`,
          R`Check boundedness by Cauchy-Schwarz and coercivity by Poincaré.`,
          R`Assemble element by element. In 1D an element of length $h$ gives $\frac1h\begin{pmatrix}1&-1\\-1&1\end{pmatrix}$.`,
          R`Error: Céa, then interpolation, then duality for $L^2$.`,
        ],
        ex: {
          q: R`Solve $-u''=1$ on $(0,1)$, $u(0)=u(1)=0$, with two equal linear elements.`,
          s: [R`There is one hat function $\phi$, with slopes $\pm2$.`, R`$a(\phi,\phi)=\int_0^14\,dx=4$ and $\ell(\phi)=\int_0^1\phi=\frac12$.`, R`$4U=\frac12$.`],
          a: R`$u_h\left(\frac12\right)=\frac18$, which equals the exact value`,
        },
        traps: [
          R`Dirichlet conditions are built into $V$. Neumann conditions are natural and appear in $\ell$.`,
          R`Coercivity can fail: for the pure Neumann problem constants have $a(v,v)=0$.`,
          R`In nonconvex polygons $u\notin H^2$ in general, so linear elements on uniform meshes lose order.`,
        ],
        fig: fig.plot({ x: [-0.05, 1.05], y: [-0.15, 1.25], fns: [1, 2, 3].map((i) => ({ f: (x) => Math.max(0, 1 - Math.abs(x - i / 4) * 4), c: i, label: "φ_" + i, at: i / 4 })), step: [0.25, 1], h: 160, alt: "Three hat functions on a uniform mesh" }),
        figcap: R`Hat functions: $\phi_i$ is $1$ at node $i$ and $0$ at the others, so only neighbors interact.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 6), b = r.int(1, 6), p = r.int(1, 5), s = r.int(1, 5), c = r.int(1, 8), x0 = r.int(0, 2), K = qa(q(p, a), q(s, b)), F = q(c * (a + b), 2), hat = (x) => (x < x0 + a ? (x - x0) / a : (x0 + a + b - x) / b);
          return {
            q: R`$-(pu')'=${c}$, with $p=${p}$ on $[${x0},${x0 + a}]$ and $p=${s}$ on $[${x0 + a},${x0 + a + b}]$. $\phi$ is the hat function at the node $${x0 + a}$ with neighbors $${x0}$ and $${x0 + a + b}$. Find $a(\phi,\phi)$ and $\ell(\phi)$.`, a: [A(K), A(F)], labels: [R`a(\phi,\phi)`, R`\ell(\phi)`], v: [num.int(() => p / a ** 2, x0, x0 + a) + num.int(() => s / b ** 2, x0 + a, x0 + a + b), c * (num.int(hat, x0, x0 + a) + num.int(hat, x0 + a, x0 + a + b))],
            why: [R`$a(\phi,\phi)=\int p(\phi')^2$. The slopes are $${f.frac(1, a)}$ and $${f.frac(-1, b)}$.`, R`$${p}\cdot${f.frac(1, a * a)}\cdot${a}+${s}\cdot${f.frac(1, b * b)}\cdot${b}=${T(K)}$.`, R`$\ell(\phi)=${c}\int\phi=${c}\cdot\frac{${a + b}}2=${T(F)}$, using the area of the triangle.`],
          };
        },
        (r) => {
          const L = r.int(2, 8), s = r.int(1, L - 1), c = r.int(1, 12), U = q(c * s * (L - s), 2);
          return {
            q: R`Solve $-u''=${c}$ on $(0,${L})$, $u(0)=u(${L})=0$, with linear elements and a single interior node at $x=${s}$. Find $u_h(${s})$.`, a: A(U), v: (c * num.int((x) => (x < s ? x / s : (L - x) / (L - s)), 0, L, 2000)) / (1 / s + 1 / (L - s)),
            why: [R`$a(\phi,\phi)=\frac1{${s}}+\frac1{${L - s}}=${f.frac(L, s * (L - s))}$.`, R`$\ell(\phi)=${c}\cdot\frac{${L}}2=${f.frac(c * L, 2)}$.`, R`$U=\frac{\ell(\phi)}{a(\phi,\phi)}=${T(U)}$. The exact solution $\frac{${c}}2x(${L}-x)$ has the same value there. That always happens for $-u''=f$ in 1D.`],
          };
        },
        (r) => {
          let p, d2; do { p = [[r.int(0, 2), r.int(0, 1)], [r.int(3, 5), r.int(0, 2)], [r.int(0, 4), r.int(3, 5)]]; d2 = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[2][0] - p[0][0]) * (p[1][1] - p[0][1]); } while (d2 <= 2);
          const e = [0, 1, 2].map((i) => { const a = p[(i + 1) % 3], b = p[(i + 2) % 3]; return [b[0] - a[0], b[1] - a[1]]; }), k = (i, j) => q(e[i][0] * e[j][0] + e[i][1] * e[j][1], 2 * d2);
          const gr = [0, 1, 2].map((i) => lin(p.map((z) => [1, z[0], z[1]]), [0, 1, 2].map((j) => (i === j ? 1 : 0)))), kn = (i, j) => (d2 / 2) * (gr[i][1] * gr[j][1] + gr[i][2] * gr[j][2]);
          return {
            lv: 2, fig: fig.plot({ x: [-0.6, 5.8], y: [-0.7, 5.8], equal: true, w: 240, step: [1, 1], polys: [{ pts: p, c: 1 }], pts: p.map((z, i) => [z[0], z[1], String(i + 1)]), alt: "Triangle with vertices " + p.map((z) => `(${z.join(",")})`).join(", ") }),
            q: R`A linear triangle has vertices $P_1=(${p[0]})$, $P_2=(${p[1]})$, $P_3=(${p[2]})$. Find the entries $K_{11}$ and $K_{12}$ of its stiffness matrix $K_{ij}=\int_T\nabla\phi_i\cdot\nabla\phi_j$.`, a: [A(k(0, 0)), A(k(0, 1))], labels: ["K_{11}", "K_{12}"], v: [kn(0, 0), kn(0, 1)],
            hint: R`$\nabla\phi_i$ is the opposite edge vector, rotated by $90^\circ$ and divided by $2|T|$.`,
            why: [R`Edges opposite the vertices: $e_1=P_3-P_2=(${e[0]})$ and $e_2=P_1-P_3=(${e[1]})$. Also $2|T|=${d2}$.`, R`Rotation preserves dot products, so $K_{ij}=|T|\frac{e_i\cdot e_j}{4|T|^2}=\frac{e_i\cdot e_j}{${2 * d2}}$.`, R`$e_1\cdot e_1=${e[0][0] ** 2 + e[0][1] ** 2}$ and $e_1\cdot e_2=${e[0][0] * e[1][0] + e[0][1] * e[1][1]}$ give $K_{11}=${T(k(0, 0))}$, $K_{12}=${T(k(0, 1))}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 4), m = r.int(2, 5);
          return {
            q: R`Continuous piecewise polynomials of degree $${k}$ are used for $-\Delta u=f$ on a convex domain, and $u$ is smooth. The mesh size is divided by $${m}$. By what factors do the $H^1$ and $L^2$ error bounds shrink?`, a: [m ** k, m ** (k + 1)], labels: ["H^1", "L^2"],
            why: [R`$\|u-u_h\|_{H^1}=O(h^{${k}})$, so the factor is $${m}^{${k}}=${m ** k}$.`, R`Duality (Aubin-Nitsche) adds one power of $h$ in $L^2$: $${m}^{${k + 1}}=${m ** (k + 1)}$. It uses $H^2$ regularity, which holds on a convex domain.`],
          };
        },
        (r) => {
          const N = r.int(3, 20), k = r.int(1, 3), M = (N - 1) ** 2, E = N * (N - 1) * 2 + N * N, t = 2 * N * N, n = (k * N - 1) ** 2;
          return {
            lv: 2, q: R`The unit square is cut into $${N}\times${N}$ squares, each split into two triangles. What is the dimension of the space of continuous piecewise $P_{${k}}$ functions vanishing on the boundary?`, a: n, v: M + (k - 1) * E + (k === 3 ? t : 0),
            hint: R`Count interior Lagrange nodes: they form a finer regular grid.`,
            why: [R`The $P_{${k}}$ Lagrange nodes ${k === 1 ? "are the mesh vertices" : R`of all triangles form the grid with spacing $\frac1{${k * N}}$`}.`, R`Interior nodes: $(${k * N}-1)^2=${n}$.`, k === 1 ? R`Each interior vertex carries one hat function.` : R`Check: $${M}$ interior vertices, $${k - 1}$ per interior edge ($${E}$ edges)${k === 3 ? R`, and $1$ per triangle ($${t}$)` : ""}.`],
          };
        },
        (r) => {
          const s = r.int(2, 7), al = r.int(1, 4), M = al * s * s;
          return {
            lv: 2, q: R`A bilinear form has $|a(u,v)|\le${M}\|u\|\|v\|$ and $a(v,v)\ge${al === 1 ? "" : al}\|v\|^2$. The Galerkin error is at most $C$ times the best approximation error. What $C$ do you get in general, and what improved $C$ if $a$ is symmetric?`, a: [s * s, s], labels: [R`\text{general}`, R`\text{symmetric}`],
            why: [R`Céa: $C=\frac M\alpha=\frac{${M}}{${al}}=${s * s}$.`, R`If $a$ is symmetric, $u_h$ is the orthogonal projection in the energy norm $\sqrt{a(v,v)}$.`, R`$\sqrt\alpha\|u-u_h\|\le\|u-u_h\|_a\le\|u-v\|_a\le\sqrt M\|u-v\|$, so $C=\sqrt{\frac M\alpha}=${s}$.`],
          };
        },
        (r) => {
          const c = r.int(1, 9), b = r.int(1, 9), g = r.int(1, 9), k = f.co(c), B = f.co(b), G = f.co(g);
          return {
            lv: 2, q: R`Which is the correct weak form of $-u''+${k}u=f$ on $(0,1)$ with $u(0)=0$ and $u'(1)+${B}u(1)=${g}$?`,
            mc: [R`$\int_0^1(u'v'+${k}uv)+${B}u(1)v(1)=\int_0^1fv+${G}v(1)$ for $v(0)=0$`, R`$\int_0^1(u'v'+${k}uv)-${B}u(1)v(1)=\int_0^1fv-${G}v(1)$ for $v(0)=0$`, R`$\int_0^1(u'v'+${k}uv)=\int_0^1fv$ for $v(0)=v(1)=0$`, R`$\int_0^1(u'v'+${k}uv)=\int_0^1fv+${G}v(1)$ for $v(0)=0$`],
            hint: R`The boundary term of the integration by parts is $-u'(1)v(1)$.`,
            why: [R`Multiply by $v$ with $v(0)=0$: $\int u'v'-u'(1)v(1)+${k}\int uv=\int fv$.`, R`Insert $u'(1)=${g}-${B}u(1)$: the term becomes $-${G}v(1)+${B}u(1)v(1)$.`, R`The part with $u$ stays on the left and the data go to the right. At $x=1$ the value of $v$ must be free, or the Robin condition is lost.`],
          };
        },
        {
          lv: 2, q: R`**Claim:** $-\Delta u=f$ in a bounded connected smooth $\Omega$, $\partial_nu=0$ on $\partial\Omega$, has a unique weak solution in $H^1(\Omega)$ for every $f\in L^2$. Which step fails?`,
          mc: [R`The weak form is $a(u,v)=\int\nabla u\cdot\nabla v=\int fv$ for all $v\in H^1(\Omega)$`, R`By Cauchy-Schwarz $a$ and $\ell(v)=\int fv$ are bounded on $H^1$`, R`By Poincaré, $a(v,v)=\|\nabla v\|^2\ge\alpha\|v\|_{H^1}^2$`, R`A bounded coercive form satisfies the hypotheses of Lax-Milgram`], keep: true, ans: 2,
          why: [R`For $v=1$ the left side is $0$ and the right side is $\alpha|\Omega|>0$. Poincaré needs zero boundary values or zero mean.`, R`Indeed $v=1$ in the weak form gives the necessary condition $\int f=0$, and solutions are unique only up to constants.`, R`On the subspace of mean-zero functions the argument works, if $\int f=0$.`],
        },
        {
          lv: 2, q: R`Which statements are true on a bounded polygon with quasi-uniform triangulations?`,
          multi: [[R`Continuous piecewise linear functions lie in $H^1$`, true], [R`Piecewise constant functions, not constant overall, lie in $H^1$`, false], [R`Continuous piecewise linear elements are conforming for $\Delta^2u=f$, which needs $V_h\subset H^2$`, false], [R`If $a$ is symmetric and coercive, the stiffness matrix is SPD`, true], [R`The condition number of the stiffness matrix of $-\Delta$ grows like $h^{-2}$`, true]],
          why: [R`A piecewise smooth function is in $H^1$ iff it is continuous across edges, and in $H^2$ iff its gradient is continuous too.`, R`$x^TKx=a(v,v)\ge\alpha\|v\|^2>0$ for $v=\sum x_i\phi_i\ne0$.`, R`The largest eigenvalue relative to the mass matrix is of order $h^{-2}$, while the smallest stays bounded below by Poincaré.`],
        },
        {
          lv: 2, q: R`Order the proof of Céa's lemma: $\|u-u_h\|\le\frac M\alpha\|u-v\|$ for all $v\in V_h$.`,
          order: [R`Since $V_h\subset V$, subtracting the two weak forms gives $a(u-u_h,w)=0$ for all $w\in V_h$`, R`Let $v\in V_h$. Then $w=v-u_h\in V_h$, so $a(u-u_h,u-u_h)=a(u-u_h,u-v)$`, R`Bound the left side below by coercivity and the right side above by continuity: $\alpha\|u-u_h\|^2\le M\|u-u_h\|\|u-v\|$`, R`Divide by $\alpha\|u-u_h\|$ (if this is $0$ there is nothing to prove)`],
          why: [R`Galerkin orthogonality lets you replace $u_h$ by any $v\in V_h$ in one slot. Everything else is the two constants.`],
        },
        {
          lv: 2, q: R`$-u''=f$ on $(0,1)$ with $f\in L^2$, $u(0)=u(1)=0$. $u_h$ is the Galerkin solution in continuous piecewise linears on an arbitrary mesh $0=x_0<\dots<x_N=1$. Prove $u_h(x_i)=u(x_i)$ at every node.`,
          proof: {
            model: [R`Fix an interior node $s=x_i$ and let $G(x)=(1-s)x$ for $x\le s$, $G(x)=s(1-x)$ for $x\ge s$. $G$ is continuous, vanishes at $0$ and $1$, and is linear on both sides of the node $s$. So $G\in V_h$.`, R`For any $v\in H_0^1(0,1)$: $a(v,G)=\int_0^sv'(1-s)\,dx-\int_s^1v's\,dx=(1-s)v(s)-s\big(v(1)-v(s)\big)=v(s)$, using $v(0)=v(1)=0$.`, R`$e=u-u_h\in H_0^1$ satisfies Galerkin orthogonality $a(e,w)=0$ for all $w\in V_h$.`, R`Take $w=G$: $0=a(e,G)=e(s)$, so $u_h(x_i)=u(x_i)$. At the endpoints both are $0$.`],
            rubric: [R`Writes down the Green's function of the node`, R`Notices that it belongs to $V_h$ because the node is a mesh point`, R`Shows $a(v,G)=v(x_i)$ and applies Galerkin orthogonality`],
          },
        },
        {
          lv: 3, q: R`$\Omega$ is a convex polygon, $-\Delta u=f\in L^2$, $u=0$ on $\partial\Omega$, and $u_h$ is the continuous piecewise linear Galerkin solution. Assume $|w-I_hw|_{H^1}\le Ch|w|_{H^2}$ for the interpolant, and the regularity bound $|w|_{H^2}\le C\|g\|_{L^2}$ if $-\Delta w=g$, $w=0$ on $\partial\Omega$. Prove $\|u-u_h\|_{L^2}\le C'h^2|u|_{H^2}$.`,
          proof: {
            model: [R`Let $a(v,w)=\int\nabla v\cdot\nabla w$ and $e=u-u_h$. Then $a(e,v)=0$ for $v\in V_h$. So $|e|_{H^1}^2=a(e,u-I_hu)\le|e|_{H^1}|u-I_hu|_{H^1}$, and $|e|_{H^1}\le Ch|u|_{H^2}$.`, R`**Dual problem.** Let $w\in H_0^1$ solve $-\Delta w=e$, that is $a(v,w)=\int ev$ for all $v\in H_0^1$. By regularity $w\in H^2$ with $|w|_{H^2}\le C\|e\|_{L^2}$.`, R`Take $v=e$: $\|e\|_{L^2}^2=a(e,w)=a(e,w-I_hw)$, by Galerkin orthogonality with $I_hw\in V_h$.`, R`So $\|e\|_{L^2}^2\le|e|_{H^1}|w-I_hw|_{H^1}\le|e|_{H^1}\,Ch|w|_{H^2}\le C^2h\,|e|_{H^1}\|e\|_{L^2}$.`, R`Divide by $\|e\|_{L^2}$ and insert the first estimate: $\|e\|_{L^2}\le C^2h\cdot Ch|u|_{H^2}=C'h^2|u|_{H^2}$.`],
            rubric: [R`Proves the $H^1$ estimate by Galerkin orthogonality and interpolation`, R`Sets up the dual problem with right side $e$ and uses its regularity`, R`Subtracts $I_hw$ by orthogonality to gain the extra factor $h$`],
          },
        },
      ],
    },
  });
})();
