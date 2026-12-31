/* ODEs and Dynamical Systems */
(function () {
  const { f, fig, num } = MQ, R = String.raw, PI = Math.PI;
  const c1 = (a) => (a === 1 ? "" : a);
  /* Runge-Kutta: points of the orbit of p' = F(p, t) */
  const orbit = (F, p, T, n = 1000) => {
    const h = T / n, add = (a, b, s) => a.map((x, i) => x + s * b[i]), out = [p];
    for (let i = 0; i < n; i++) {
      const t = i * h, k1 = F(p, t), k2 = F(add(p, k1, h / 2), t + h / 2), k3 = F(add(p, k2, h / 2), t + h / 2), k4 = F(add(p, k3, h), t + h);
      p = p.map((x, j) => x + (h * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])) / 6);
      out.push(p);
    }
    return out;
  };
  const flow = (F, p, T, n) => orbit(F, p, T, n).pop();
  const lin = (A) => (p) => A.map((row) => row.reduce((s, a, j) => s + a * p[j], 0));
  const curve = (F, p, T, c, n = 400) => { const o = orbit(F, p, T, n); const at = (s, j) => { const i = Math.min(n - 1, Math.floor(s * n)), u = s * n - i; return o[i][j] * (1 - u) + o[i + 1][j] * u; }; return { x: (s) => at(s, 0), y: (s) => at(s, 1), t: [0, 1], c }; };
  /* sqrt(n/d) as an answer string, exact when it is rational */
  const sq = (n, d = 1) => { const g = f.gcd(n, d), a = Math.sqrt(n / g), b = Math.sqrt(d / g); return Number.isInteger(a) && Number.isInteger(b) ? String(f.fr(a, b)) : `sqrt(${f.fr(n, d)})`; };
  const half = (g) => num.int((t) => g(t / (1 - t)) / (1 - t) ** 2, 0, 1, 2000);
  const root = (g, a, b) => { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (g(a) * g(m) <= 0) b = m; else a = m; } return (a + b) / 2; };

  MQ.add("dynamics", {
    exist: {
      guide: {
        ideas: [
          R`**Picard-Lindelof.** Let $f$ be continuous on $|t-t_0|\le a$, $|x-x_0|\le b$, with $|f|\le M$ and $|f(t,x)-f(t,y)|\le L|x-y|$. Then $x'=f(t,x)$, $x(t_0)=x_0$ has a unique solution on $|t-t_0|\le\min\big(a,\frac bM\big)$.`,
          R`**Peano.** Continuity of $f$ alone gives a local solution, but it may not be unique.`,
          R`**Gronwall.** Let $u,b$ be continuous with $b\ge0$, and let $C$ be constant. If $u(t)\le C+\int_{t_0}^tb(s)u(s)ds$ for $t\ge t_0$, then $u(t)\le C\exp\int_{t_0}^tb(s)ds$.`,
          R`**Maximal solutions.** If $f$ is locally Lipschitz on $\R\times\R^n$ and the maximal forward interval ends at $T<\infty$, then $|x(t)|\to\infty$ as $t\to T$.`,
          R`**Dependence on data.** If $f$ is $L$-Lipschitz in $x$, two solutions satisfy $|x(t)-y(t)|\le|x(t_0)-y(t_0)|e^{L|t-t_0|}$.`,
        ],
        approach: [
          R`Check that $f$ is locally Lipschitz in $x$. $C^1$ in $x$ is enough.`,
          R`For global existence, find a bound on $|x(t)|$ on each bounded time interval: linear growth of $f$, a Lyapunov function, or a trapping region.`,
          R`For blow-up in one dimension, separate variables: the time to reach infinity from $x_0$ is $\int_{x_0}^\infty\frac{dx}{f(x)}$.`,
          R`To compare two solutions, write the integral equation for the difference and apply Gronwall.`,
        ],
        ex: {
          q: R`Find the maximal interval of existence of $x'=1+x^2$, $x(0)=0$.`,
          s: [R`$f=1+x^2$ is $C^1$, so the solution is unique. It is $x=\tan t$.`, R`It blows up as $t\to\pm\frac\pi2$.`, R`This agrees with $\int_0^\infty\frac{dx}{1+x^2}=\frac\pi2$.`],
          a: R`$\big(-\frac\pi2,\frac\pi2\big)$`,
        },
        traps: [
          R`Smooth $f$ does not mean the solution exists for all time.`,
          R`$x'=\sqrt{|x|}$, $x(0)=0$ has infinitely many solutions. $\sqrt{|x|}$ is not Lipschitz at $0$.`,
          R`In Gronwall you need $b\ge0$.`,
        ],
        fig: fig.plot({ x: [-1, 4], y: [-0.3, 3], h: 200, step: [1, 1], segs: [[-1, 0, 4, 0, { c: 1, w: 3 }]], fns: [0, 1, 2].map((c, k) => ({ f: (x) => ((x - c) / 2) ** 2 * 1, c: k + 1, from: c, to: 4 })), alt: "Non-unique solutions leaving zero" }),
        figcap: R`$x'=\sqrt{|x|}$, $x(0)=0$: a solution may stay at $0$ and leave at any time $c\ge0$ along $\frac{(t-c)^2}4$.`,
      },
      qs: [
        (r) => {
          const k = r.int(1, 5), p = r.int(2, 4), a = r.int(1, 4), M = k * (p - 1) * a ** (p - 1);
          return {
            q: R`The solution of $x'=${c1(k)}x^${p}$, $x(0)=${a}$ blows up as $t\to T$. Find $T$.`, a: f.fr(1, M), v: half((y) => 1 / (k * (a + y) ** p)),
            why: [R`The time to go from ${a} to infinity is $T=\int_{${a}}^\infty\frac{dx}{${c1(k)}x^${p}}$.`, R`This is $\frac1{${k * (p - 1)}\cdot${a}${p > 2 ? `^{${p - 1}}` : ""}}=${f.frac(1, M)}$.`, R`The right side is smooth, so the solution is unique, but it does not exist beyond $T$.`],
          };
        },
        (r) => {
          const a = r.nz(-3, 4), b = r.nz(-6, 6), c = r.nz(-3, 4);
          return {
            q: R`For $x'=${f.lc([a, b], ["x", "t"])}$, $x(0)=${c}$, start Picard iteration with $x_0(t)=${c}$. Find $x_2(t)$.`, a: `${c}+(${a * c})*t+(${a * a * c + b})*t^2/2+(${a * b})*t^3/6`, in: "t", v: (t) => c + num.int((s) => a * (c + num.int((w) => a * c + b * w, 0, s, 20)) + b * s, 0, t, 40),
            show: "$" + f.lc([c, a * c], ["", "t"]) + [[a * a * c + b, 2, "t^2"], [a * b, 6, "t^3"]].map(([n, d, m]) => (n === 0 ? "" : (n < 0 ? " - " : " + ") + (Math.abs(n) === d ? "" : f.frac(Math.abs(n), d)) + m)).join("") + "$",
            hint: R`$x_{n+1}(t)=x(0)+\int_0^tf(s,x_n(s))\,ds$.`,
            why: [R`$x_1=${c}+\int_0^t(${f.lc([b, a * c], ["s", ""])})ds=${f.lc([c, a * c], ["", "t"])}${b < 0 ? " - " : " + "}${Math.abs(b) === 2 ? "" : f.frac(Math.abs(b), 2)}t^2$.`, R`$x_2=${c}+\int_0^t\big(${f.co(a)}x_1(s)${b < 0 ? " - " : " + "}${c1(Math.abs(b))}s\big)ds$.`, R`Integrate term by term. The $t$ and $t^2$ coefficients already agree with the exact solution.`],
          };
        },
        (r) => {
          const a = r.int(1, 3), b = r.int(1, 4), c = r.int(1, 4), M = a * a + c * b * b, N = [b, M], small = b < a * M;
          return {
            q: R`Apply Picard-Lindelof to $x'=t^2+${c1(c)}x^2$, $x(0)=0$ on the rectangle $|t|\le${a}$, $|x|\le${b}$. On $|t|\le h$ the theorem guarantees a solution. Find this $h$.`, a: small ? f.fr(...N) : a, v: (() => { let m = 0; for (let i = 0; i <= 50; i++) for (let j = 0; j <= 50; j++) m = Math.max(m, ((a * i) / 50) ** 2 + c * ((b * j) / 50) ** 2); return Math.min(a, b / m); })(),
            hint: R`$h=\min\big(a,\frac bM\big)$, with $M$ the maximum of $|f|$ on the rectangle.`,
            why: [R`$M=${a}^2+${c1(c)}${c === 1 ? "" : R`\cdot`}${b}^2=${M}$.`, R`$h=\min\big(${a},${f.frac(...N)}\big)=${small ? f.frac(...N) : a}$.`, R`Within this time the solution cannot leave $|x|\le${b}$, because its speed is at most ${M}.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), b = r.int(1, 6), n = r.int(0, 3), T = r.int(1, n > 1 ? 2 : 3), N = b * T ** (n + 1), M = n + 1;
          const sn = n === 0 ? "" : n === 1 ? "s" : `s^${n}`;
          return {
            q: R`A continuous $u\ge0$ satisfies $u(t)\le${a}+\displaystyle\int_0^t${n === 0 ? c1(b) : c1(b) + sn}\,u(s)\,ds$ for $t\ge0$. Find the best upper bound for $u(${T})$.`, a: `${a === 1 ? "" : a + "*"}e^(${f.fr(N, M)})`, v: flow((p, t) => [b * t ** n * p[0]], [a], T, 4000)[0],
            why: [R`Gronwall: $u(t)\le${c1(a)}\exp\int_0^t${n === 0 ? b : c1(b) + sn}\,ds$.`, R`The integral from $0$ to ${T} is $${f.frac(N, M)}$.`, R`It is the best bound, because $u'=${n === 0 ? c1(b) : c1(b) + sn.replace("s", "t")}u$, $u(0)=${a}$ satisfies the inequality with equality.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`x'=x^2+1,\ x(0)=5`, 1, R`$C^1$ right side gives uniqueness. $\int_5^\infty\frac{dx}{1+x^2}<\infty$, so it blows up in finite time.`],
            [R`x'=\sin(x^3),\ x(0)=1`, 0, R`The right side is $C^1$ (locally Lipschitz) and bounded by $1$, so $|x(t)|\le1+|t|$ and it cannot blow up.`],
            [R`x'=|x|^{1/2},\ x(0)=0`, 2, R`$x=0$ and $x=\frac{t^2}4$ for $t\ge0$ are both solutions. $|x|^{1/2}$ is not Lipschitz at $0$.`],
            [R`x'=|x|^{1/2},\ x(0)=1`, 0, R`For $t\ge0$, $x\ge1$, where the right side is $C^1$. The solution $\frac{(t+2)^2}4$ exists for all $t\ge0$.`],
            [R`x'=x-x^3,\ x(0)=7`, 0, R`$C^1$ gives uniqueness. The solution decreases and cannot cross the equilibrium $x=1$, so it stays in $[1,7]$.`],
            [R`x'=x^3-x,\ x(0)=2`, 1, R`$C^1$ gives uniqueness. $\int_2^\infty\frac{dx}{x^3-x}<\infty$, so it blows up in finite time.`],
            [R`x'=3x^{2/3},\ x(0)=0`, 2, R`$x=0$ and $x=t^3$ both solve it. The derivative $2x^{-1/3}$ is unbounded near $0$.`],
            [R`x'=x\ln(1+x^2),\ x(0)=3`, 0, R`$C^1$ gives uniqueness. $\int_3^\infty\frac{dx}{x\ln(1+x^2)}=\infty$, so infinity is not reached in finite time.`],
          ]);
          return { lv: 2, q: R`Describe the solutions for $t\ge0$: $${C[0]}$.`, mc: [R`One solution, defined for all $t\ge0$`, R`One solution, which blows up in finite time`, R`More than one solution`], keep: true, ans: C[1], hint: R`Check the Lipschitz condition near the initial value. Then test whether $\int^\infty\frac{dx}{f(x)}$ converges, if the solution grows.`, why: [C[2]] };
        },
        {
          lv: 2, q: R`Let $f:\R^n\to\R^n$ be locally Lipschitz. Which statements about $x'=f(x)$ are true?`,
          multi: [[R`Two different orbits never intersect`, true], [R`If $|f(x)|\le1+2|x|$ for all $x$, all solutions exist for all time`, true], [R`If a solution stays in a compact set for $t\ge0$ while it exists, it exists for all $t\ge0$`, true], [R`A nonconstant solution can reach an equilibrium in finite time`, false], [R`If a solution exists for all $t\ge0$, it is bounded`, false]],
          hint: R`An equilibrium is itself a solution. Use uniqueness.`,
          why: [R`If two orbits share a point, uniqueness makes them the same orbit up to a time shift. Reaching an equilibrium in finite time would break uniqueness.`, R`Linear growth with Gronwall bounds $|x|$ on bounded intervals.`, R`$x'=1$ gives an unbounded solution that exists for all time.`],
        },
        {
          lv: 2, q: R`Order the proof of Picard-Lindelof on $I=[t_0-h,t_0+h]$, with $h\le\min(a,\frac bM)$ and $Lh<1$.`,
          order: [R`A continuous $x$ solves the problem iff $x(t)=x_0+\int_{t_0}^tf(s,x(s))ds$. Call the right side $(\Phi x)(t)$.`, R`Let $X$ be the continuous functions $x:I\to\overline{B(x_0,b)}$ with the sup norm, a complete metric space. This $\Phi$ maps $X$ to itself, because $|\Phi x-x_0|\le Mh\le b$.`, R`On this space, $\|\Phi x-\Phi y\|\le Lh\|x-y\|$ with $Lh<1$.`, R`So the contraction mapping theorem gives exactly one fixed point in $X$.`, R`Any solution on $I$ stays in $\overline{B(x_0,b)}$, so it lies in $X$ and equals this fixed point.`],
          hint: R`Turn the problem into a fixed-point equation.`,
          why: [R`$h\le\frac bM$ makes $\Phi$ a self-map and the Lipschitz condition makes it a contraction.`, R`The last step is needed for uniqueness among all solutions, not only those known to lie in $X$.`],
        },
        {
          lv: 2, q: R`Prove Gronwall's inequality: $u,b$ are continuous on $[0,T]$, $b\ge0$, $C$ is constant and $u(t)\le C+\int_0^tb(s)u(s)ds$. Then $u(t)\le C\exp\int_0^tb$.`,
          proof: {
            model: [R`Let $w(t)=C+\int_0^tb(s)u(s)ds$. It is $C^1$, $w(0)=C$, and $u\le w$ by assumption.`, R`$w'=bu\le bw$, because $b\ge0$.`, R`Let $\beta(t)=\int_0^tb(s)ds$. Then $\frac{d}{dt}\big(e^{-\beta}w\big)=e^{-\beta}(w'-bw)\le0$.`, R`So $e^{-\beta(t)}w(t)\le w(0)=C$, that is, $w(t)\le Ce^{\beta(t)}$.`, R`Finally $u(t)\le w(t)\le C\exp\int_0^tb$.`],
            rubric: [R`Introduced the right side as a differentiable function`, R`Used $b\ge0$ to get $w'\le bw$`, R`Used the integrating factor`, R`Returned from $w$ to $u$`],
          },
        },
        {
          lv: 3, q: R`Let $f:\R\times\R^n\to\R^n$ be continuous, locally Lipschitz in $x$, with $|f(t,x)|\le A+B|x|$ for constants $A,B>0$. Prove every solution of $x'=f(t,x)$ exists for all $t\ge t_0$.`,
          proof: {
            model: [R`Let $[t_0,T)$ be the maximal forward interval of a solution and suppose $T<\infty$.`, R`For $t\in[t_0,T)$: $|x(t)|\le|x_0|+\int_{t_0}^t(A+B|x(s)|)ds\le C+B\int_{t_0}^t|x(s)|ds$, with $C=|x_0|+A(T-t_0)$.`, R`By Gronwall, $|x(t)|\le Ce^{B(T-t_0)}=:K$ on $[t_0,T)$. So $x$ stays in a fixed compact ball.`, R`Then $|x'|\le A+BK$, so $x$ is Lipschitz on $[t_0,T)$ and $x(t)$ has a limit $x^*$ as $t\to T$.`, R`Solving the equation with initial value $x^*$ at time $T$ extends the solution beyond $T$: the glued function satisfies the integral equation. This contradicts maximality, so $T=\infty$.`],
            rubric: [R`Assumed a finite maximal time`, R`Derived an integral inequality for $|x|$`, R`Applied Gronwall to get a bound up to time $T$`, R`Explained why a bounded solution can be continued`],
          },
        },
      ],
    },

    linsysd: {
      guide: {
        ideas: [
          R`**Matrix exponential.** $e^{At}=\sum\frac{(At)^k}{k!}$, and $x'=Ax$ has the solution $x(t)=e^{At}x(0)$. $e^{A+B}=e^Ae^B$ if $AB=BA$.`,
          R`**Jordan form.** Solutions are combinations of $t^ke^{\lambda t}v$, with $k$ less than the size of the largest Jordan block of $\lambda$.`,
          R`**Stability.** All solutions of $x'=Ax$ tend to $0$ iff all eigenvalues have $\operatorname{Re}\lambda<0$. They are all bounded for $t\ge0$ iff $\operatorname{Re}\lambda\le0$ and every eigenvalue with $\operatorname{Re}\lambda=0$ has only $1\times1$ blocks.`,
          R`**Liouville.** If $\Phi'=A(t)\Phi$, then $\det\Phi(t)=\det\Phi(0)\exp\int_0^t\tr A(s)\,ds$. **Variation of constants:** $x'=Ax+g$ has $x(t)=e^{At}x_0+\int_0^te^{A(t-s)}g(s)ds$.`,
          R`**Floquet.** If $A(t+T)=A(t)$ is continuous and $\Phi(0)=I$, then $\Phi(t)=P(t)e^{Bt}$ with $P$ $T$-periodic ($B$ may be complex). The **multipliers** are the eigenvalues of $\Phi(T)$.`,
        ],
        approach: [
          R`Find the eigenvalues. With a basis of eigenvectors, expand $x(0)$ in it.`,
          R`For a double eigenvalue of a $2\times2$ matrix, write $A=\lambda I+N$. Then $N^2=0$ and $e^{At}=e^{\lambda t}(I+tN)$.`,
          R`For complex $\lambda=a\pm ib$: $e^{At}=e^{at}\big(\cos bt\,I+\frac{\sin bt}b(A-aI)\big)$ for $2\times2$ matrices.`,
          R`For periodic systems, all solutions decay iff all multipliers satisfy $|\mu|<1$. Their product is $\exp\int_0^T\tr A$.`,
        ],
        ex: {
          q: R`Compute $e^{At}$ for $A=\begin{pmatrix}3&1\\-1&1\end{pmatrix}$.`,
          s: [R`The characteristic polynomial is $\lambda^2-4\lambda+4$, so $\lambda=2$ twice.`, R`$N=A-2I=\begin{pmatrix}1&1\\-1&-1\end{pmatrix}$ and $N^2=0$.`, R`$e^{At}=e^{2t}(I+tN)$.`],
          a: R`$e^{2t}\begin{pmatrix}1+t&t\\-t&1-t\end{pmatrix}$`,
        },
        traps: [
          R`$e^{A+B}=e^Ae^B$ can fail when $AB\ne BA$. So $\exp\int_0^tA(s)ds$ need not solve $x'=A(t)x$.`,
          R`For non-constant $A(t)$, eigenvalues with negative real part at each $t$ do not imply stability.`,
          R`Solutions can grow a lot before they decay when eigenvectors are nearly parallel.`,
        ],
        fig: fig.field({ x: [-2.2, 2.2], y: [-2, 2], v: (x, y) => [x + 1.5 * y, 1.5 * x + y], par: [[1, 1, 1, 1], [-1, -1, 1, 1], [1, -1, -0.5, 2], [-1, 1, -0.5, 2]].map(([a, b, l, c]) => ({ x: (t) => a * 2.2 * t, y: (t) => b * 2.2 * t, t: [0, 1], c })).concat([[2.15, -1.95], [1.85, -1.99], [-2.15, 1.95], [-1.85, 1.99]].map((p) => curve(lin([[1, 1.5], [1.5, 1]]), p, 1.35, 3))), alt: "Saddle with eigenvector lines" }),
        figcap: R`A saddle. Solutions follow the stable eigenvector line in and the unstable one out.`,
      },
      qs: [
        (r) => {
          const [a, b, c, d] = r.pick([[1, 1, 0, 1], [1, 1, 1, 2], [2, 1, 1, 1], [1, 0, 2, 1], [1, -1, 1, 0], [3, 1, 2, 1], [1, 2, 1, 3]]), l = r.int(-4, 2), m = l + r.int(1, 5), p = r.nz(-4, 4), q = r.nz(-4, 4);
          const A = [[a * d * l - b * c * m, a * b * (m - l)], [c * d * (l - m), a * d * m - b * c * l]], x0 = [a * p + b * q, c * p + d * q];
          return {
            q: R`Solve $x'=${f.mat(A)}x$ with $x(0)=${f.vec(x0)}$. Find $x_1(t)$.`, a: `${a * p}*e^(${l}t)+(${b * q})*e^(${m}t)`, in: "t", at: [0.2, 0.5, 0.9], v: (t) => flow(lin(A), x0, t, 800)[0],
            show: `$${f.lc([a * p, b * q], [l === 0 ? "" : `e^{${f.co(l)}t}`, m === 0 ? "" : `e^{${f.co(m)}t}`])}$`,
            why: [R`$\tr=${l + m}$ and $\det=${l * m}$, so the eigenvalues are ${"$" + l + "$"} and ${"$" + m + "$"}, with eigenvectors $${f.vec([a, c])}$ and $${f.vec([b, d])}$.`, R`$x(0)=${f.lc([p, q], [f.vec([a, c]), f.vec([b, d])])}$.`, R`Multiply each part by its exponential and take the first component.`],
          };
        },
        (r) => {
          const l = r.int(-3, 3), p = r.nz(-2, 3), q = r.nz(-2, 3), N = [[p * q, -p * p], [q * q, -p * q]], A = [[l + N[0][0], N[0][1]], [N[1][0], l + N[1][1]]], x0 = [r.int(-3, 4), r.int(-3, 4)];
          let s = N[0][0] * x0[0] + N[0][1] * x0[1]; if (s === 0) { x0[0] += 1; s += N[0][0]; }
          const E = l === 0 ? "" : `e^{${f.co(l)}t}`;
          return {
            lv: 2, q: R`Solve $x'=${f.mat(A)}x$ with $x(0)=${f.vec(x0)}$. Find $x_1(t)$.`, a: `(${x0[0]}+(${s})*t)*e^(${l}t)`, in: "t", at: [0.2, 0.5, 0.9], v: (t) => flow(lin(A), x0, t, 800)[0], show: `$${E && x0[0] ? "(" : ""}${f.lc([x0[0], s], ["", "t"])}${E && x0[0] ? ")" : ""}${E}$`,
            hint: R`The eigenvalue is double. Write $A=\lambda I+N$ with $N^2=0$.`,
            why: [R`$\tr=${2 * l}$ and $\det=${l * l}$, so $\lambda=${l}$ twice.`, R`$N=A${l === 0 ? "" : f.sg(-l) + "I"}=${f.mat(N)}$ has $N^2=0$, so $e^{At}=${E}(I+tN)$.`.replace("+ 1I", "+ I").replace("- 1I", "- I"), R`$Nx(0)$ has first component ${"$" + s + "$"}. So $x_1=${E}(${f.lc([x0[0], s], ["", "t"])})$.`],
          };
        },
        (r) => {
          const a = r.int(-2, 2), b = r.int(1, 4), p = r.int(-2, 2), q = (p * p) % b ? 1 : r.pick([1, b]), m = (b * b + p * p) / q, x0 = [r.int(-3, 3), r.nz(-3, 3)];
          const A = [[a + p, q], [-m, a - p]], s = p * x0[0] + q * x0[1], E = a === 0 ? "" : `e^{${f.co(a)}t}`;
          const S = s === 0 ? "" : (s < 0 ? (x0[0] ? " - " : "-") : x0[0] ? " + " : "") + (Math.abs(s) === b ? "" : f.frac(Math.abs(s), b)) + R`\sin ${c1(b)}t`;
          return {
            lv: 2, q: R`Solve $x'=${f.mat(A)}x$ with $x(0)=${f.vec(x0)}$. Find $x_1(t)$.`, a: `e^(${a}t)*(${x0[0]}*cos(${b}t)+(${s})*sin(${b}t)/${b})`, in: "t", at: [0.2, 0.5, 0.9], v: (t) => flow(lin(A), x0, t, 800)[0],
            show: s === 0 && x0[0] === 0 ? "$0$" : `$${E}${E ? "(" : ""}${x0[0] ? f.lc([x0[0]], [R`\cos ${c1(b)}t`]) : ""}${S}${E ? ")" : ""}$`,
            hint: R`For $\lambda=a\pm ib$: $e^{At}=e^{at}\big(\cos bt\,I+\frac{\sin bt}b(A-aI)\big)$.`,
            why: [R`$\lambda^2${f.sg(-2 * a)}\lambda${f.sg(a * a + b * b)}=0$ gives $\lambda=${a ? a : ""}\pm${c1(b)} i$.`.replace(/[+-] 0\\lambda/, "").replace(/([+-]) 1\\lambda/, "$1 \\lambda"), R`$M=A${a === 0 ? "" : f.sg(-a) + "I"}$ satisfies $M^2=-${b * b}I$, so $e^{At}=${E}\big(\cos ${c1(b)}t\,I+\frac{\sin ${c1(b)}t}{${b}}M\big)$.`.replace("+ 1I", "+ I").replace("- 1I", "- I").replace("-1I", "-I"), R`$Mx(0)$ has first component ${"$" + s + "$"}, which gives the coefficient of the sine.`],
          };
        },
        (r) => {
          const a = r.nz(-5, 3), b = r.nz(-4, 5), c = r.int(1, 5), k = 2 * a + b;
          return {
            lv: 2, q: R`$x'=A(t)x$ in $\R^2$ has a $2\pi$-periodic continuous $A(t)$ with $\tr A(t)=${a}${f.sg(b)}\cos^2t+${c1(c)}\sin t$. It has a nonzero $2\pi$-periodic solution. Find the other Floquet multiplier.`.replace(/([+-]) 1\\cos/, "$1 \\cos"), a: k === 0 ? "1" : `e^(${k}pi)`, v: k > 4 ? Math.exp(k * PI) : Math.exp(num.int((t) => a + b * Math.cos(t) ** 2 + c * Math.sin(t), 0, 2 * PI, 400)),
            hint: R`The product of the multipliers is $\det\Phi(2\pi)$.`,
            why: [R`A nonzero periodic solution means $\Phi(2\pi)x_0=x_0$, so one multiplier is $1$.`, R`By Liouville the product is $\exp\int_0^{2\pi}\tr A\,dt=\exp\big(2\pi\cdot${f.par(a)}+\pi\cdot${f.par(b)}\big)=e^{${f.co(k)}\pi}$.`.replace("e^{0\\pi}", "1"), k < 0 ? R`So the other is $e^{${f.co(k)}\pi}<1$: every solution approaches a periodic one.` : k > 0 ? R`So the other is $e^{${f.co(k)}\pi}>1$: there are unbounded solutions.` : R`So the other is $1$ too.`],
          };
        },
        (r) => {
          const a = r.nz(-4, 4), b = r.nz(-5, 5), c = r.int(1, 4);
          return {
            q: R`Let $A=${f.mat([[a, b, 0], [0, -a, c], [0, 0, c]])}$. Find $\det e^{2A}$.`, a: `e^(${2 * c})`, v: (() => { const A = [[a, b, 0], [0, -a, c], [0, 0, c]], C = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => flow(lin(A), e, 1, 2000)), [x, y, z] = C; const D = x[0] * (y[1] * z[2] - y[2] * z[1]) - x[1] * (y[0] * z[2] - y[2] * z[0]) + x[2] * (y[0] * z[1] - y[1] * z[0]); return D * D; })(),
            hint: R`$\det e^B=e^{\tr B}$.`,
            why: [R`$\det e^{2A}=e^{2\tr A}$.`, R`$\tr A=${a}${f.sg(-a)}+${c}=${c}$.`, R`So the determinant is $e^{${2 * c}}$. No exponential of a matrix is needed.`],
          };
        },
        (r) => {
          const J = (l, k) => [l, k], C = r.pick([
            [[J("-1", 2), J("-3", 1)], 0, R`All real parts are negative. The factor $t$ from the block of $-1$ is beaten by $e^{-t}$.`],
            [[J("2i", 1), J("-2i", 1), J("-1", 1)], 1, R`$\pm2i$ are simple, so they give bounded oscillations that do not decay.`],
            [[J("i", 2), J("-i", 2)], 2, R`The blocks of size $2$ for $\pm i$ give solutions like $t\cos t$.`],
            [[J("0", 2), J("-5", 1)], 2, R`The block of size $2$ for $0$ gives the solution $t\,v+w$, which is unbounded.`],
            [[J("0", 1), J("0", 1), J("-2", 3)], 1, R`The two blocks of $0$ have size $1$, so they give constants. The other part decays.`],
            [[J("-1+4i", 2), J("-1-4i", 2)], 0, R`The real part is $-1$, so $te^{-t}\to0$ even with blocks of size $2$.`],
            [[J("-6", 1), J("1", 1)], 2, R`The eigenvalue $1$ gives solutions growing like $e^t$.`],
          ]);
          return { lv: 2, q: R`A real matrix $A$ has these Jordan blocks: ${C[0].map(([l, k]) => `size $${k}$ for $\\lambda=${l}$`).join("; ")}. What do the solutions of $x'=Ax$ do for $t\ge0$?`, mc: [R`All tend to $0$`, R`All are bounded, but not all tend to $0$`, R`Some are unbounded`], keep: true, ans: C[1], hint: R`A block of size $k$ produces terms up to $t^{k-1}e^{\lambda t}$.`, why: [C[2]] };
        },
        {
          lv: 2, q: R`Which statements are true for real $n\times n$ matrices?`,
          multi: [[R`If $A^T=-A$ then $e^{At}$ is orthogonal for all $t$`, true], [R`$e^A$ is always invertible`, true], [R`If $A$ is symmetric then $e^A$ is positive definite`, true], [R`If the eigenvalues of $A(t)$ have real part $-1$ for every $t$, all solutions of $x'=A(t)x$ tend to $0$`, false], [R`Every invertible real matrix is $e^A$ for some real $A$`, false]],
          hint: R`$\det e^A=e^{\tr A}>0$.`,
          why: [R`$(e^{At})^Te^{At}=e^{-At}e^{At}=I$. The inverse of $e^A$ is $e^{-A}$. For symmetric $A$, the eigenvalues of $e^A$ are $e^\lambda>0$.`, R`With $Q(t)$ a rotation by angle $t$, $x=Q(t)y$ turns $x'=Q(t)BQ(t)^{-1}x$ into $y'=(B-Q'(0))y$. This can be unstable even if $B$ has eigenvalues $-1$, as for a large off-diagonal entry.`, R`A real matrix with negative determinant is not $e^A$ with $A$ real.`],
        },
        {
          lv: 3, q: R`Let $A(t)$ be continuous with $A(t+T)=A(t)$ and $\Phi'=A\Phi$, $\Phi(0)=I$. Order the proof of Floquet's theorem.`,
          order: [R`Let $\Psi(t)=\Phi(t+T)$. Periodicity of $A$ gives $\Psi'(t)=A(t+T)\Phi(t+T)=A(t)\Psi(t)$.`, R`So $\Psi$ and $\Phi(t)\Phi(T)$ solve the same equation with the same value at $t=0$. Hence $\Phi(t+T)=\Phi(t)\Phi(T)$.`, R`The factor $\Phi(T)$ in this identity is invertible, so there is a (complex) matrix $B$ with $e^{BT}=\Phi(T)$.`, R`With this $B$ define $P(t)=\Phi(t)e^{-Bt}$.`, R`Then $P(t+T)=\Phi(t)\Phi(T)e^{-BT}e^{-Bt}=P(t)$, so $\Phi=Pe^{Bt}$ with $P$ periodic.`],
          hint: R`First compare $\Phi(t+T)$ with $\Phi(t)$.`,
          why: [R`Every invertible complex matrix has a logarithm, by Jordan form. A real one need not have a real logarithm, which is why $B$ may be complex.`],
        },
        {
          lv: 2, q: R`Let $\operatorname{Re}\lambda<-\alpha$ for every eigenvalue $\lambda$ of $A\in\R^{n\times n}$. Prove there is $C$ with $\|e^{At}\|\le Ce^{-\alpha t}$ for all $t\ge0$.`,
          proof: {
            model: [R`Write $A=SJS^{-1}$ with $J$ in complex Jordan form, so $e^{At}=Se^{Jt}S^{-1}$ and $\|e^{At}\|\le\|S\|\|S^{-1}\|\|e^{Jt}\|$.`, R`A block is $\lambda I+N$ with $N^k=0$, where $k$ is its size. $\lambda I$ and $N$ commute, so $e^{(\lambda I+N)t}=e^{\lambda t}\sum_{j<k}\frac{t^jN^j}{j!}$.`, R`So every entry of $e^{Jt}$ is $0$ or $\frac{t^j}{j!}e^{\lambda t}$ with $j<n$.`, R`Let $\delta=\min_\lambda(-\alpha-\operatorname{Re}\lambda)>0$. Then $\big|\frac{t^j}{j!}e^{\lambda t}\big|\le\frac{t^j}{j!}e^{-\delta t}e^{-\alpha t}$.`, R`$\frac{t^j}{j!}e^{-\delta t}$ is bounded on $[0,\infty)$, because it is continuous and tends to $0$. There are finitely many entries, so $\|e^{Jt}\|\le C'e^{-\alpha t}$, and the result follows.`],
            rubric: [R`Reduced to Jordan form`, R`Computed the exponential of a block as a finite sum`, R`Used the strict gap $\delta>0$ to absorb powers of $t$`, R`Combined finitely many entries into one constant`],
          },
        },
      ],
    },

    stability: {
      guide: {
        ideas: [
          R`An equilibrium $x^*$ is **stable** if for every $\varepsilon>0$ there is $\delta>0$ with $|x(0)-x^*|<\delta\Rightarrow|x(t)-x^*|<\varepsilon$ for all $t\ge0$. It is **asymptotically stable** if also $x(t)\to x^*$ for all $x(0)$ near $x^*$.`,
          R`**Linearization.** Let $f\in C^1$, $f(x^*)=0$, $J=Df(x^*)$. If all eigenvalues have $\operatorname{Re}\lambda<0$, then $x^*$ is asymptotically stable. If one has $\operatorname{Re}\lambda>0$, it is unstable.`,
          R`**Hartman-Grobman.** If no eigenvalue of $J$ has real part $0$ (hyperbolic), the flow near $x^*$ is topologically conjugate to the flow of $y'=Jy$.`,
          R`**Stable manifold.** At a hyperbolic equilibrium the points near $x^*$ whose orbits stay near and tend to $x^*$ form a $C^1$ manifold tangent to the stable eigenspace. The same holds backwards in time for the unstable one.`,
          R`**Plane systems.** $\det J<0$: saddle. $\det J>0$, $\tr J<0$: sink. $\det J>0$, $\tr J>0$: source. It is a spiral iff $(\tr J)^2<4\det J$.`,
        ],
        approach: [
          R`Solve $f(x)=0$ for all equilibria.`,
          R`Compute $J$ at each one, then trace and determinant (or eigenvalues).`,
          R`For cubics $\lambda^3+a\lambda^2+b\lambda+c$ use Routh-Hurwitz: all roots have negative real part iff $a>0$, $c>0$ and $ab>c$.`,
          R`If an eigenvalue has real part $0$, linearization decides nothing. Use polar coordinates, a Lyapunov function or a conserved quantity.`,
        ],
        ex: {
          q: R`Classify the equilibria of $x'=y$, $y'=x-x^3-y$.`,
          s: [R`$y=0$ and $x-x^3=0$ give $(0,0)$ and $(\pm1,0)$.`, R`$J=\begin{pmatrix}0&1\\1-3x^2&-1\end{pmatrix}$, so $\tr J=-1$ and $\det J=3x^2-1$.`, R`At $0$: $\det J=-1$. At $\pm1$: $\det J=2$ and $(\tr J)^2=1<8$.`],
          a: R`$(0,0)$ is a saddle and $(\pm1,0)$ are stable spirals`,
        },
        traps: [
          R`A center of the linearization can be a stable spiral, an unstable spiral or a center of the nonlinear system.`,
          R`Attraction does not imply stability: all orbits may return to $x^*$ after a long excursion.`,
          R`For maps the condition is $|\lambda|<1$, not $\operatorname{Re}\lambda<0$.`,
        ],
        fig: fig.plot({ x: [-4, 4], y: [-2, 4.2], h: 240, step: [9, 9], fns: [{ f: (x) => (x * x) / 4, c: 2, dash: true }], labels: [[0, -1.2, "saddles", {}], [-3.1, 0.5, "stable nodes", { size: 12 }], [3.1, 0.5, "unstable nodes", { size: 12 }], [-1.35, 3, "stable spirals", { size: 12 }], [1.55, 3, "unstable spirals", { size: 12 }], [3.7, -0.35, "tr", {}], [0.35, 4, "det", {}]], alt: "Trace determinant plane" }),
        figcap: R`The trace-determinant plane for $2\times2$ systems. The dashed parabola is $(\tr)^2=4\det$.`,
      },
      qs: [
        (r) => {
          const A = [[r.int(-5, 5), r.nz(-5, 5)], [r.nz(-5, 5), r.int(-5, 5)]]; let T = A[0][0] + A[1][1], D = A[0][0] * A[1][1] - A[0][1] * A[1][0];
          while (T === 0 || D === 0 || T * T === 4 * D) { A[0][0]++; T = A[0][0] + A[1][1]; D = A[0][0] * A[1][1] - A[0][1] * A[1][0]; }
          const q = T * T - 4 * D, k = D < 0 ? 0 : (T < 0 ? 1 : 3) + (q < 0 ? 1 : 0);
          return {
            q: R`An equilibrium has Jacobian $${f.mat(A)}$. What type is it?`, mc: ["Saddle", "Stable node", "Stable spiral", "Unstable node", "Unstable spiral"], keep: true, ans: k,
            hint: R`Use the trace, the determinant and $(\tr)^2-4\det$.`,
            why: [R`$\tr=${T}$ and $\det=${D}$.`, D < 0 ? R`A negative determinant means real eigenvalues of opposite signs: a saddle.` : R`$(\tr)^2-4\det=${q}$ is ${q < 0 ? "negative: complex eigenvalues, a spiral" : "positive: real eigenvalues of the same sign, a node"}. The trace is ${T < 0 ? "negative, so it is stable" : "positive, so it is unstable"}.`, R`No eigenvalue has real part $0$, so the nonlinear system behaves the same way nearby.`],
          };
        },
        (r) => {
          const a = r.int(1, 3), b = r.int(1, 3), c = r.int(1, 3); let d = r.int(1, 3); if (a * d === b * c) d++;
          const p = r.int(1, 4), q = r.int(1, 4), al = a * p + b * q, be = c * p + d * q, F = ([x, y]) => [x * (al - a * x - b * y), y * (be - c * x - d * y)], T = -a * p - d * q, D = p * q * (a * d - b * c);
          const J = [0, 1].map((i) => [num.d((x) => F([x, q])[i], p), num.d((y) => F([p, y])[i], q)]);
          return {
            lv: 2, q: R`Two species satisfy $x'=x(${al}-${c1(a)}x-${c1(b)}y)$ and $y'=y(${be}-${c1(c)}x-${c1(d)}y)$. Find the trace and determinant of the Jacobian at the equilibrium with $x,y>0$.`, a: [T, D], labels: [R`\tr J`, R`\det J`], v: [J[0][0] + J[1][1], J[0][0] * J[1][1] - J[0][1] * J[1][0]],
            hint: R`At this equilibrium both brackets vanish, which simplifies the derivatives.`,
            why: [R`Both brackets vanish at $(${p},${q})$.`, R`So $J=${f.mat([[`-${c1(a)}x`, `-${c1(b)}x`], [`-${c1(c)}y`, `-${c1(d)}y`]])}=${f.mat([[-a * p, -b * p], [-c * q, -d * q]])}$.`, D > 0 ? R`$\tr J=${T}<0$ and $\det J=${D}>0$: the species coexist stably.` : R`$\det J=${D}<0$: a saddle. One species wins, depending on the start.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), b = r.int(1, 9);
          return {
            lv: 2, q: R`For which $k$ is $x=0$ asymptotically stable for $x'''+${c1(a)}x''+${c1(b)}x'+kx=0$? Give an interval.`, iv: `(0,${a * b})`,
            hint: R`All roots of $\lambda^3+a\lambda^2+b\lambda+k$ must have negative real part.`,
            why: [R`Routh-Hurwitz for $\lambda^3+${c1(a)}\lambda^2+${c1(b)}\lambda+k$: we need $${a}>0$, $k>0$ and $${a}\cdot${b}>k$.`, R`At $k=0$ there is a root $0$. At $k=${a * b}$ the polynomial is $(\lambda+${a})(\lambda^2+${b})$, with imaginary roots $\pm i${b === 1 ? "" : R`\sqrt{${b}}`}$.`, R`So the interval is $0<k<${a * b}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 5), b = r.int(1, 5), c = r.nz(-6, 6), n = r.int(2, 3), M = n * a + b;
          return {
            lv: 2, q: R`For $x'=${c1(a)}x$, $y'=-${c1(b)}y${f.sg(c)}x^${n}$, the unstable manifold of the origin is $y=kx^${n}$. Find $k$.`.replace(/([+-]) 1x/, "$1 x"), a: f.fr(c, M), v: half((s) => c * Math.exp(-(b + n * a) * s)),
            hint: R`Differentiate $y=kx^${n}$ along solutions and use both equations.`,
            why: [R`Invariance: $y'=${n}kx${n === 2 ? "" : "^2"}x'=${c1(n * a)}kx^${n}$.`, R`The system gives $y'=-${c1(b)}kx^${n}${f.sg(c)}x^${n}$.`.replace(/([+-]) 1x/, "$1 x"), R`So $${n * a}k=-${c1(b)}k${f.sg(c)}$ and $k=${f.frac(c, M)}$. The curve is tangent to the $x$-axis, the unstable eigenspace.`],
          };
        },
        (r) => {
          const k = r.int(1, 30), s = f.root(4 * k);
          return {
            q: R`For the damped pendulum $\theta''+c\,\theta'+${c1(k)}\sin\theta=0$ with $c>0$, for which $c$ is $\theta=0$ a stable spiral? Give an interval.`, iv: `(0,${Number.isInteger(Math.sqrt(k)) ? 2 * Math.sqrt(k) : `2sqrt(${k})`})`,
            hint: R`Linearise: $\sin\theta\approx\theta$.`,
            why: [R`The linearization is $\lambda^2+c\lambda+${k}=0$.`, R`The roots are complex iff $c^2<${4 * k}$, and their real part $-\frac c2$ is negative.`, R`So $0<c<${s}$. For larger $c$ it is a stable node.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`x'=-y-x(x^2+y^2),\ y'=x-y(x^2+y^2)`, 0, R`In polar coordinates $r'=-r^3$, so $r\to0$.`],
            [R`x'=-y+x(x^2+y^2),\ y'=x+y(x^2+y^2)`, 2, R`In polar coordinates $r'=r^3>0$.`],
            [R`x'=y,\ y'=-x-x^3`, 1, R`$E=\frac{y^2}2+\frac{x^2}2+\frac{x^4}4$ is conserved, and its level sets near $0$ are closed curves around $0$.`],
            [R`x'=-x^3,\ y'=-y`, 0, R`Both components tend monotonically to $0$.`],
            [R`x'=x^2,\ y'=-y`, 2, R`Starting at $x(0)>0$, however small, $x$ increases and blows up.`],
            [R`x'=0,\ y'=-y`, 1, R`$x$ stays constant: small stays small, but $x(t)$ does not tend to $0$.`],
            [R`x'=y,\ y'=-x-y^3`, 0, R`$E=x^2+y^2$ has $E'=-2y^4$. It vanishes only on $y=0$, which contains no orbit except the origin. LaSalle gives asymptotic stability.`],
            [R`x'=y,\ y'=x^2`, 2, R`On the orbit with $x,y>0$ both increase without bound, starting as close to $0$ as you like.`],
          ]);
          return { lv: 2, q: R`The linearization at the origin has an eigenvalue with real part $0$. Decide the stability of the origin for $${C[0]}$.`, mc: [R`Asymptotically stable`, R`Stable but not asymptotically stable`, R`Unstable`], keep: true, ans: C[1], hint: R`Try polar coordinates, an energy, or solving the system directly.`, why: [C[2]] };
        },
        {
          lv: 2, q: R`Let $x^*$ be an equilibrium of $x'=f(x)$, $f\in C^1(\R^n)$, $J=Df(x^*)$. Which are true?`,
          multi: [[R`If $x^*$ is stable then no eigenvalue of $J$ has positive real part`, true], [R`If $\det J\ne0$, $x^*$ is an isolated equilibrium`, true], [R`If $J$ has one eigenvalue $-1$ and one $2$ ($n=2$), only the points of a curve near $x^*$ stay near and tend to $x^*$`, true], [R`If $x^*$ is asymptotically stable then all eigenvalues of $J$ have negative real part`, false], [R`If all eigenvalues of $J$ have real part $0$, then $x^*$ is stable`, false]],
          hint: R`Test the converse claims on one-dimensional examples such as $x'=\pm x^3$.`,
          why: [R`Stable $x^*$: contrapositive of the instability theorem. $\det J\ne0$: inverse function theorem. Eigenvalues $-1,2$: stable manifold theorem.`, R`$x'=-x^3$ is asymptotically stable with $J=0$, and $x'=x^3$ is unstable with $J=0$.`],
        },
        {
          lv: 3, q: R`Let $x'=Ax+g(x)$ with $\|e^{At}\|\le Ce^{-\alpha t}$, $C\ge1$, $\alpha>0$, $g\in C^1$, and $|g(x)|\le\eta|x|$ for $|x|\le\rho$, where $C\eta<\alpha$. Order the proof that $0$ is asymptotically stable.`,
          order: [R`Variation of constants: $x(t)=e^{At}x_0+\int_0^te^{A(t-s)}g(x(s))ds$.`, R`As long as $|x|\le\rho$, take norms in this formula: $e^{\alpha t}|x(t)|\le C|x_0|+C\eta\int_0^te^{\alpha s}|x(s)|ds$.`, R`Gronwall applied to $e^{\alpha t}|x(t)|$ gives $|x(t)|\le C|x_0|e^{-(\alpha-C\eta)t}$ while $|x|\le\rho$.`, R`If $|x_0|<\frac\rho{2C}$, this bound is at most $\frac\rho2$. So the solution never reaches $|x|=\rho$ and exists for all $t\ge0$.`, R`Hence the estimate holds for all $t\ge0$, which gives stability and exponential decay.`],
          hint: R`Start from the integral formula. The bound on $g$ is only valid inside a ball.`,
          why: [R`This is the linearization theorem: $g(x)=f(x)-Ax=o(|x|)$, so $\eta$ can be made small by shrinking $\rho$.`, R`The fourth step is a continuity argument that removes the assumption $|x|\le\rho$.`],
        },
        {
          lv: 3, q: R`Let $f$ be locally Lipschitz on $\R^n$ and let $H:\R^n\to\R$ be continuous, constant along every solution of $x'=f(x)$, and not constant on any nonempty open set. Prove no equilibrium is asymptotically stable.`,
          proof: {
            model: [R`Suppose $x^*$ is asymptotically stable. Then there is an open ball $U$ around $x^*$ such that every solution starting in $U$ tends to $x^*$.`, R`Let $y\in U$ and let $x(t)$ be the solution with $x(0)=y$. Then $H(x(t))=H(y)$ for all $t\ge0$.`, R`$x(t)\to x^*$ and $H$ is continuous, so $H(y)=\lim_{t\to\infty}H(x(t))=H(x^*)$.`, R`This holds for every $y\in U$, so $H$ is constant on the open set $U$. That contradicts the assumption.`, R`For example, Hamiltonian systems have no sinks, unless $H$ is constant on an open set.`],
            rubric: [R`Used the definition to get a neighbourhood of attraction`, R`Used that $H$ is constant along solutions`, R`Used continuity of $H$ at $x^*$`, R`Concluded $H$ is constant on an open set`],
          },
        },
      ],
    },

    lyapunov: {
      guide: {
        ideas: [
          R`**Lyapunov's theorem.** Let $V$ be $C^1$ near the equilibrium $0$, $V(0)=0$, $V>0$ otherwise, and $\dot V=\nabla V\cdot f$. If $\dot V\le0$, then $0$ is stable. If $\dot V<0$ for $x\ne0$, then $0$ is asymptotically stable.`,
          R`**Global version.** If this holds on all of $\R^n$ with $\dot V<0$ for $x\ne0$, and $V(x)\to\infty$ as $|x|\to\infty$, every solution tends to $0$.`,
          R`**LaSalle.** Let $K$ be compact and positively invariant with $\dot V\le0$ on $K$. Every solution starting in $K$ approaches the largest invariant subset of $\{x\in K:\dot V=0\}$.`,
          R`**Lyapunov equation.** $A$ has all $\operatorname{Re}\lambda<0$ iff for some (equivalently every) positive definite $Q$, $A^TP+PA=-Q$ has a positive definite solution $P$. Then $P=\int_0^\infty e^{A^Tt}Qe^{At}dt$.`,
          R`**Chetaev.** If $V>0$ and $\dot V>0$ on an open set $G$ near $0$ with $0\in\partial G$, and $V=0$ on the part of $\partial G$ near $0$, then $0$ is unstable.`,
        ],
        approach: [
          R`Try $V=ax^2+by^2$ and choose $a,b$ to cancel mixed terms. For mechanical systems use the energy.`,
          R`Compute $\dot V=V_xf_1+V_yf_2$ and find its sign.`,
          R`If $\dot V$ vanishes on a larger set, use LaSalle: insert $\dot V=0$ into the equations and find which orbits stay there.`,
          R`For the basin of attraction, use a sublevel set $\{V<c\}$ that is bounded and lies inside the region $\dot V<0$.`,
        ],
        ex: {
          q: R`Show that all solutions of $x''+x'+x^3=0$ tend to $(0,0)$.`,
          s: [R`$V=\frac{y^2}2+\frac{x^4}4$ with $y=x'$. $\dot V=y(-y-x^3)+x^3y=-y^2\le0$.`, R`$V\to\infty$ at infinity, so sublevel sets are compact and invariant.`, R`On an orbit in $\{y=0\}$: $y'=0=-x^3$, so $x=0$. LaSalle gives convergence to the origin.`],
          a: R`Globally asymptotically stable`,
        },
        traps: [
          R`$\dot V\le0$ alone does not give convergence to $0$.`,
          R`$\dot V<0$ on a disc does not make the disc invariant. Only sublevel sets of $V$ are.`,
          R`If a candidate $V$ fails, that proves nothing about stability.`,
        ],
        fig: fig.plot({ x: [-2, 2], y: [-1.6, 1.6], equal: true, w: 290, step: [1, 1], par: [0.15, 0.5, 1, 1.7].map((c) => ({ x: (t) => Math.sign(Math.cos(t)) * Math.sqrt(Math.abs(Math.cos(t))) * (4 * c) ** 0.25, y: (t) => Math.sin(t) * Math.sqrt(2 * c), t: [0, 2 * PI], c: 0, dash: true })).concat([curve(([x, y]) => [y, -0.5 * y - x ** 3], [1.5, 0.9], 22, 1, 1200)]), alt: "Orbit crossing level curves of V inward" }),
        figcap: R`An orbit of $x''+\frac12x'+x^3=0$ crosses the level curves of $V=\frac{y^2}2+\frac{x^4}4$ inward.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 4), b = r.nz(-4, 4), c = r.int(1, 4), g = [1, 2 * a], h = [b, 2 * a * (a + c)], k = [a * (a + c) + b * b, 2 * a * c * (a + c)], A = [[-a, b], [0, -c]];
          const O = (t) => [[Math.exp(-a * t), a === c ? b * t * Math.exp(-a * t) : (b * (Math.exp(-a * t) - Math.exp(-c * t))) / (c - a)], [0, Math.exp(-c * t)]];
          return {
            lv: 2, q: R`Solve $A^TP+PA=-I$ for symmetric $P$, where $A=${f.mat(A)}$.`, a: [f.fr(...g), f.fr(...h), f.fr(...k)], labels: ["P_{11}", "P_{12}", "P_{22}"], v: [half((t) => O(t)[0][0] ** 2), half((t) => O(t)[0][0] * O(t)[0][1]), half((t) => O(t)[0][1] ** 2 + O(t)[1][1] ** 2)],
            why: [R`Entry $(1,1)$: $-${2 * a}P_{11}=-1$, so $P_{11}=${f.frac(...g)}$.`, R`Entry $(1,2)$: $${f.co(b)}P_{11}-${a + c}P_{12}=0$, so $P_{12}=${f.frac(...h)}$.`, R`Entry $(2,2)$: $${f.co(2 * b)}P_{12}-${2 * c}P_{22}=-1$, so $P_{22}=${f.frac(...k)}$. $P$ is positive definite, so $V=x^TPx$ has $\dot V=-|x|^2$.`],
          };
        },
        (r) => {
          const p = r.int(1, 9), q = r.int(1, 9), a = r.int(1, 5), b = r.int(1, 5), [X, Y, m, n] = r.pick([["y^3", "xy^2", (x, y) => y ** 3, (x, y) => x * y * y], ["xy^2", "x^2y", (x, y) => x * y * y, (x, y) => x * x * y], ["y", "x", (x, y) => y, (x, y) => x], ["x^2y", "x^3", (x, y) => x * x * y, (x) => x ** 3]]);
          return {
            q: R`For $x'=-${c1(a)}x^3+${c1(p)}${X}$, $y'=-${c1(b)}y^3-${c1(q)}${Y}$, find $k$ so that $V=x^2+ky^2$ has $\dot V=-${2 * a}x^4-${2 * b}ky^4$.`, a: f.fr(p, q), v: (2 * 0.7 * p * m(0.7, 1.3)) / (2 * 1.3 * q * n(0.7, 1.3)),
            hint: R`The mixed terms in $2xx'+2kyy'$ must cancel.`,
            why: [R`$\dot V=2xx'+2kyy'$ has the mixed terms $${2 * p}x\cdot ${X}-${2 * q}k\,y\cdot ${Y}$.`, R`$x\cdot ${X}$ and $y\cdot ${Y}$ are the same monomial, so we need $${c1(p)}${p === 1 ? "1" : ""}=${c1(q)}k$.`, R`$k=${f.frac(p, q)}>0$. Then $V$ is positive definite, $\dot V<0$ away from $0$, and the origin is globally asymptotically stable.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), b = r.int(1, 9), c = r.int(1, 5), k = r.int(1, 4), m = Math.min(a, b), L = (t) => a * Math.cos(t) ** 2 + b * Math.sin(t) ** 2;
          return {
            lv: 2, q: R`For $x'=-${c1(a)}x-${c1(c)}y+${c1(k)}x(x^2+y^2)$, $y'=${c1(c)}x-${c1(b)}y+${c1(k)}y(x^2+y^2)$, use $V=x^2+y^2$. Find the largest $\rho$ such that $\dot V<0$ for $0<|(x,y)|<\rho$.`, a: sq(m, k), v: Math.sqrt(Math.min(...Array.from({ length: 2001 }, (_, i) => L((PI * i) / 2000))) / k),
            why: [R`$\dot V=-${2 * a}x^2-${2 * b}y^2+${2 * k}r^4$. The terms with ${c} cancel.`, R`On the circle of radius $r$ the largest value is $-${2 * m}r^2+${2 * k}r^4$, which is negative iff $r^2<${f.frac(m, k)}$.`, R`$\rho=\sqrt{${f.frac(m, k)}}$. Discs are sublevel sets of $V$, so this disc lies in the basin of attraction.`],
          };
        },
        (r) => {
          const [a, b, c, l] = r.pick([[2, 1, 2, 1], [5, 2, 2, 1], [3, 1, 3, 2], [4, 2, 4, 2], [6, 2, 3, 2], [5, 1, 5, 4], [8, 2, 5, 4], [7, 2, 4, 3], [9, 3, 1, 0], [6, 1, 6, 5]]).map((x) => x), s = r.nz(-5, 5);
          const A = [[-a, b + s], [b - s, -c]];
          return {
            lv: 2, q: R`Let $x'=Ax$ with $A=${f.mat(A)}$. Find the largest $m$ with $|x(t)|\le e^{-mt}|x(0)|$ for all $x(0)$ and all $t\ge0$.`, a: l, v: -Math.max(...Array.from({ length: 20001 }, (_, i) => { const x = Math.cos((PI * i) / 20000), y = Math.sin((PI * i) / 20000); return -a * x * x + 2 * b * x * y - c * y * y; })),
            hint: R`Take $V=|x|^2$. Only the symmetric part of $A$ enters $\dot V$.`,
            why: [R`$\dot V=2x\cdot Ax=2x\cdot Sx$ with $S=\frac{A+A^T}2=${f.mat([[-a, b], [b, -c]])}$.`, R`The eigenvalues of $S$ are $${-l}$ and $${-(a + c - l)}$, so $\dot V\le${-2 * l}V$ and $|x(t)|\le e^{${f.co(-l)}t}|x(0)|$.`.replace("e^{0t}", ""), R`It is the best $m$: starting along the top eigenvector of $S$, $|x|$ initially changes at exactly this rate.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`x^2+y^2`, R`-2x^2-2y^4`, 2, R`$V$ is radially unbounded and $\dot V<0$ except at $0$, on all of $\R^2$.`],
            [R`x^2+y^2`, R`0`, 0, R`$\dot V=0$: orbits stay on circles. So $0$ is stable, and nonzero solutions do not tend to $0$.`],
            [R`x^2+2y^2`, R`-x^2-y^2+(x^2+y^2)^2`, 1, R`$\dot V<0$ only for $0<|x|<1$. That gives asymptotic stability, but says nothing globally.`],
            [R`\frac{x^2}{1+x^2}+y^2`, R`-\frac{x^2}{1+x^2}-y^2`, 1, R`$\dot V<0$ away from $0$, but $V$ does not tend to $\infty$ along the $x$-axis. So the global theorem does not apply.`],
            [R`x^4+3y^2`, R`-x^6-y^2`, 2, R`$V$ is radially unbounded and $\dot V<0$ except at $0$.`],
            [R`x^2-y^2`, R`2x^2+2y^2`, 3, R`In the region $x^2>y^2$, $V>0$ and $\dot V>0$, and $0$ is on its boundary. Chetaev's theorem gives instability.`],
            [R`x^2+y^2`, R`x^2y^2+y^4+x^6`, 3, R`$V>0$ and $\dot V>0$ away from $0$, so orbits move away from $0$.`],
          ]);
          return { lv: 2, q: R`A planar system with equilibrium $0$ has, for $V=${C[0]}$, $\dot V=${C[1]}$ on $\R^2$. What is the strongest conclusion that the standard theorems (Lyapunov, Chetaev) give?`, mc: [R`$0$ is stable (and no convergence is shown)`, R`$0$ is asymptotically stable`, R`$0$ is globally asymptotically stable`, R`$0$ is unstable`], keep: true, ans: C[2], hint: R`Check the sign of $V$, the sign of $\dot V$, where each holds, and whether $V\to\infty$.`, why: [C[3]] };
        },
        {
          lv: 2, q: R`"For $x''+(x')^3+x=0$ the origin is asymptotically stable." Which step of this argument is **not** justified as written?`,
          mc: [R`Let $y=x'$ and $V=x^2+y^2$, which is positive definite`, R`$\dot V=2xy+2y(-y^3-x)=-2y^4\le0$`, R`So $0$ is stable`, R`Since $\dot V\le0$ and $V$ is positive definite, every solution has $V\to0$`], keep: true, ans: 3,
          hint: R`The claim is true. Which step is also claimed for the undamped oscillator by the same words?`,
          why: [R`$\dot V\le0$ only shows that $V$ has a limit. For $x''+x=0$ the same sentence would be false.`, R`The correct argument is LaSalle: an orbit inside $\{y=0\}$ has $y'=-x=0$, so it is the origin. Hence every solution tends to $0$.`],
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`If $V$ is $C^1$ and $\dot V\le0$ everywhere, each set $\{V\le c\}$ is positively invariant`, true], [R`For $x'=-\nabla V(x)$, $V\in C^2$, $\dot V=-|\nabla V|^2$`, true], [R`If $A^TP+PA$ is negative definite for some positive definite $P$, all eigenvalues of $A$ have negative real part`, true], [R`If $\dot V<0$ on the disc $|x|<1$ except at $0$, every solution starting in this disc tends to $0$, for any positive definite $V$`, false], [R`If $V=x^2+y^2$ has $\dot V>0$ at some points near $0$, the origin is unstable`, false]],
          hint: R`Sublevel sets of $V$ need not be discs.`,
          why: [R`$V$ does not increase along orbits, so $\{V\le c\}$ cannot be left. If $A^TP+PA$ is negative definite, $V=x^TPx$ is a strict Lyapunov function.`, R`An orbit may leave the disc while $V$ decreases, if the level curves of $V$ are long ellipses.`, R`A poor choice of $V$ proves nothing: $x'=-x+10y$, $y'=-y$ is stable, though $x^2+y^2$ increases at some points.`],
        },
        {
          lv: 2, q: R`Let $V$ be $C^1$ on a neighbourhood of $0$, positive definite, with $\dot V\le0$. Order the proof that $0$ is stable.`,
          order: [R`Given $\varepsilon>0$, small enough that $\overline{B(0,\varepsilon)}$ lies in the neighbourhood, let $m=\min_{|x|=\varepsilon}V$.`, R`The sphere is compact and $V>0$ on it, so this minimum is attained and $m>0$.`, R`By continuity and $V(0)=0$ there is $\delta\in(0,\varepsilon)$ with $V<m$ on $B(0,\delta)$.`, R`If $|x(0)|<\delta$, then $V(x(t))\le V(x(0))<m$ as long as the solution stays in the neighbourhood.`, R`So $x(t)$ can never reach the sphere $|x|=\varepsilon$, where $V\ge m$. It stays in $B(0,\varepsilon)$ for all $t\ge0$.`],
          hint: R`First find a barrier value on the sphere of radius $\varepsilon$.`,
          why: [R`Compactness of the sphere is where finite dimension is used.`, R`The solution stays in a compact set, so it exists for all $t\ge0$.`],
        },
        {
          lv: 3, q: R`Let $c>0$ and $g\in C^1(\R)$ with $xg(x)>0$ for $x\ne0$ and $G(x)=\int_0^xg\to\infty$ as $|x|\to\infty$. Prove every solution of $x''+cx'+g(x)=0$ satisfies $(x,x')\to(0,0)$.`,
          proof: {
            model: [R`Write $x'=y$, $y'=-cy-g(x)$. Let $V=\frac{y^2}2+G(x)$. Since $xg(x)>0$, $G(x)>0$ for $x\ne0$, so $V$ is positive definite. Also $V\to\infty$ as $|(x,y)|\to\infty$.`, R`$\dot V=y(-cy-g(x))+g(x)y=-cy^2\le0$.`, R`So for any starting point $p$, $K=\{V\le V(p)\}$ is compact and positively invariant. In particular the solution exists for all $t\ge0$.`, R`By LaSalle the solution approaches the largest invariant set $M$ in $\{\dot V=0\}\cap K=\{y=0\}\cap K$.`, R`On an orbit in $M$, $y\equiv0$, so $0=y'=-g(x)$ and $x=0$, since $g$ vanishes only at $0$. (By continuity $g(0)=0$.) So $M=\{(0,0)\}$, and the solution tends to the origin.`],
            rubric: [R`Chose the energy and showed it is positive definite and radially unbounded`, R`Computed $\dot V=-cy^2$`, R`Obtained a compact invariant set`, R`Cited LaSalle`, R`Found the largest invariant subset of $\{y=0\}$`],
          },
        },
      ],
    },

    limitc: {
      guide: {
        ideas: [
          R`**Poincare-Bendixson.** For a $C^1$ system in the plane, if a forward orbit is bounded and its $\omega$-limit set contains no equilibrium, then the $\omega$-limit set is a periodic orbit.`,
          R`**Bendixson-Dulac.** Let $D\subset\R^2$ be simply connected and $B\in C^1(D)$. If $\operatorname{div}(Bf)$ does not change sign and is not identically $0$ on any open subset of $D$, there are no closed orbits inside $D$.`,
          R`**Index.** A closed orbit in the plane encloses at least one equilibrium. If all equilibria inside are hyperbolic, then (nodes and spirals) minus (saddles) $=1$.`,
          R`**Stability of a cycle** $\gamma$ with period $T$: its nontrivial multiplier is $\mu=\exp\int_0^T\operatorname{div}f(\gamma(t))\,dt$. If $\mu<1$ it attracts nearby orbits, and if $\mu>1$ it repels them.`,
        ],
        approach: [
          R`If the system is nearly rotational, use polar coordinates: $rr'=xx'+yy'$ and $r^2\theta'=xy'-yx'$.`,
          R`To prove a cycle exists: find an annulus that orbits enter and do not leave, and check that it contains no equilibria.`,
          R`To rule cycles out: try divergence, then $B=x^ay^b$ or $e^{cx}$. Or look for a Lyapunov function, a gradient structure, or missing equilibria.`,
          R`Linearise the radial equation, or integrate the divergence, for stability.`,
        ],
        ex: {
          q: R`Show that $x'=x-y-x^3$, $y'=x+y-y^3$ has a periodic orbit.`,
          s: [R`$rr'=x^2+y^2-(x^4+y^4)$, and $\frac{r^4}2\le x^4+y^4\le r^4$.`, R`So $r'>0$ for $0<r<1$ and $r'<0$ for $r>\sqrt2$. Orbits are trapped in an annulus $\frac12\le r\le2$.`, R`$r^2\theta'=x^2+y^2+xy(x^2-y^2)\ge r^2-\frac{r^4}4$, which is positive for $r<2$. At equilibria $r'=0$ forces $r\le\sqrt2$, so there are none in the annulus.`],
          a: R`By Poincare-Bendixson the annulus contains a periodic orbit`,
        },
        traps: [
          R`Poincare-Bendixson is a theorem about the plane. In $\R^3$ bounded orbits can be chaotic.`,
          R`Dulac needs a simply connected region. In an annulus a cycle around the hole is still possible.`,
          R`A periodic orbit is a limit cycle only if it is isolated. The orbits of $x''+x=0$ are not limit cycles.`,
        ],
        fig: fig.plot({ x: [-3.2, 3.2], y: [-4, 4], h: 260, step: [1, 2], par: (() => { const F = ([x, y]) => [y, (1 - x * x) * y - x]; return [curve(F, flow(F, [2, 0], 60, 6000), 6.7, 1), curve(F, [0.1, 0.1], 11, 2, 900), curve(F, [3, 3.4], 5, 3)]; })(), alt: "Van der Pol limit cycle" }),
        figcap: R`The van der Pol oscillator $x''-(1-x^2)x'+x=0$. Orbits from inside and outside approach the limit cycle.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 9), k = r.int(1, 4), w = r.int(1, 6), F = ([x, y]) => { const s = a - k * (x * x + y * y); return [x * s - w * y, w * x + y * s]; }, R0 = Math.sqrt(a / k);
          const p = flow(F, [R0, 0], (2 * PI) / w, 3000);
          return {
            q: R`Find the radius and the period of the limit cycle of $x'=-${c1(w)}y+x\big(${a}-${c1(k)}(x^2+y^2)\big)$, $y'=${c1(w)}x+y\big(${a}-${c1(k)}(x^2+y^2)\big)$.`, a: [sq(a, k), w === 1 ? "2pi" : w === 2 ? "pi" : `${f.fr(2, w)}*pi`], labels: ["r", "T"], v: Math.hypot(p[0] - R0, p[1]) < 1e-5 ? [R0, (2 * PI) / w] : [NaN, NaN],
            why: [R`In polar coordinates $r'=r(${a}-${c1(k)}r^2)$ and $\theta'=${w}$.`, R`$r'=0$ with $r>0$ gives $r=\sqrt{${f.frac(a, k)}}$.`, R`The angle grows at the constant rate ${w}, so $T=\frac{2\pi}{${w}}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 3), a = r.int(1, 2), w = r.int(2, 8), E = [-4 * k * a * a, w];
          const ret = (x) => flow(([y]) => [k * y * (a * a - y * y)], [x], (2 * PI) / w, 4000)[0];
          return {
            lv: 2, q: R`For $r'=${c1(k)}r(${a * a}-r^2)$, $\theta'=${w}$ the limit cycle is $r=${a}$. Find the derivative of the Poincare return map (on a ray) at $r=${a}$.`, a: `e^(${f.fr(...E)}*pi)`, v: num.d(ret, a),
            hint: R`Linearise the radial equation at $r=${a}$ and follow it for one period.`,
            why: [R`With $g(r)=${c1(k)}r(${a * a}-r^2)$, $g'(${a})=${k * a * a}-${3 * k * a * a}=${-2 * k * a * a}$.`, R`A small perturbation satisfies $\rho'=${-2 * k * a * a}\rho$ for a time $T=\frac{2\pi}{${w}}$.`, R`So the multiplier is $e^{${-2 * k * a * a}\cdot2\pi/${w}}=e^{${f.frac(...E)}\pi}<1$, and the cycle is stable.`.replace(/=e\^\{-1\\pi/, "=e^{-\\pi")],
          };
        },
        (r) => {
          let R3, e, s, st; do { R3 = r.sample([1, 2, 3, 4, 5, 6, 7], 3).sort((a, b) => a - b); e = [r.int(1, 2), r.int(1, 2), r.int(1, 2)]; s = r.bool() ? 1 : -1; const g = (x) => s * x * R3.reduce((p, q, i) => p * (x - q) ** e[i], 1); st = R3.filter((q) => g(q - 0.01) > 0 && g(q + 0.01) < 0); } while (!st.length);
          const T = R3.map((q, i) => `(r-${q})${e[i] === 2 ? "^2" : ""}`).join(""), g = (x) => Math.sign(s * R3.reduce((p, q, i) => p * (x - q) ** e[i], 1)), sg = (x) => (g(x) > 0 ? "+" : "-");
          return {
            lv: 2, q: R`For $r'=${s < 0 ? "-" : ""}r${T}$, $\theta'=1$, list the radii of the limit cycles that attract nearby orbits from both sides.`, set: st.map(String),
            hint: R`Find the sign of $r'$ between consecutive zeros.`,
            why: [R`The sign of $r'$ on $(0,${R3[0]})$, $(${R3[0]},${R3[1]})$, $(${R3[1]},${R3[2]})$, $(${R3[2]},\infty)$ is $${sg(R3[0] / 2)},${sg((R3[0] + R3[1]) / 2)},${sg((R3[1] + R3[2]) / 2)},${sg(R3[2] + 1)}$.`, R`A cycle attracts from both sides iff $r'>0$ just inside and $r'<0$ just outside.`, R`This happens at $r=${st.join(", ")}$.${e.includes(2) ? " A squared factor does not change the sign, so that cycle attracts from one side only." : ""}`],
          };
        },
        (r) => {
          const a = r.int(1, 9), k = r.int(2, 6), g = Array.from({ length: 2001 }, (_, i) => { const t = (PI * i) / 2000; return a / (Math.cos(t) ** 2 + k * Math.sin(t) ** 2); });
          return {
            lv: 2, q: R`For $x'=${c1(a)}x-y-x(x^2+${k}y^2)$, $y'=x+${c1(a)}y-y(x^2+${k}y^2)$, find the largest $r_1$ and smallest $r_2$ such that $r'\ge0$ for all points with $r\le r_1$ and $r'\le0$ for all points with $r\ge r_2$.`, a: [sq(a, k), sq(a)], labels: ["r_1", "r_2"], v: [Math.sqrt(Math.min(...g)), Math.sqrt(Math.max(...g))],
            hint: R`Compute $rr'=xx'+yy'$.`,
            why: [R`$r'=r\big(${a}-r^2(\cos^2\theta+${k}\sin^2\theta)\big)$, and the last bracket ranges over $[1,${k}]$.`, R`$r'\ge0$ in every direction iff $r^2\le${f.frac(a, k)}$. $r'\le0$ in every direction iff $r^2\ge${a}$.`, R`$\theta'=1$, so there is no equilibrium in the annulus $r_1\le r\le r_2$, and Poincare-Bendixson gives a periodic orbit in it.`],
          };
        },
        (r) => {
          const c = r.nz(-5, 5), k = r.int(1, 5), p = r.pick([3, 5]);
          return {
            lv: 3, q: R`For which real $\mu$ does $x'=y$, $y'=-${c1(k)}x+\mu y${f.sg(c)}y^${p}$ have a nonconstant periodic orbit? Give an interval.`.replace(/([+-]) 1y/, "$1 y"), iv: c > 0 ? "(-inf,0)" : "(0,inf)",
            hint: R`Compute the divergence. When it changes sign, compare with the van der Pol (Rayleigh) oscillator, possibly with time reversed.`,
            why: [R`$\operatorname{div}f=\mu${f.sg(p * c)}y^${p - 1}$.`, c > 0 ? R`If $\mu\ge0$ this is $\ge0$ and is zero at most on a line, so Bendixson excludes periodic orbits.` : R`If $\mu\le0$ this is $\le0$ and is zero at most on a line, so Bendixson excludes periodic orbits.`, c > 0 ? R`If $\mu<0$, reverse time ($t\to-t$, $y\to-y$): small oscillations then gain energy and large ones lose it. This is a Rayleigh oscillator, which has a limit cycle.` : R`If $\mu>0$, small oscillations gain energy and large ones lose it. This is a Rayleigh oscillator, which has a limit cycle.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`x'=2x+y^2,\ y'=2xy+3y`, 1, R`$\frac{\partial}{\partial y}(2x+y^2)=2y=\frac\partial{\partial x}(2xy+3y)$. So $f=\nabla\phi$, and $\phi$ increases strictly along nonconstant orbits.`],
            [R`x'=y^2-2x,\ y'=2xy`, 1, R`$\frac\partial{\partial y}(y^2-2x)=2y=\frac\partial{\partial x}(2xy)$. So $f$ is a gradient, and its potential increases strictly along nonconstant orbits.`],
            [R`x'=1+x^2+y^4,\ y'=xy`, 2, R`$x'\ge1$, so there are no equilibria, and a closed orbit must enclose one.`],
            [R`x'=e^x+y^2,\ y'=x-y`, 2, R`$x'>0$ everywhere, so there are no equilibria.`],
            [R`x'=-x-x^3+y,\ y'=x^2-y^3`, 0, R`$\operatorname{div}f=-1-3x^2-3y^2<0$ on the whole plane.`],
            [R`x'=y,\ y'=-x-y-y^3`, 0, R`$\operatorname{div}f=-1-3y^2<0$ on the whole plane.`],
            [R`x'=x^3+y,\ y'=x^2+y^5`, 0, R`$\operatorname{div}f=3x^2+5y^4\ge0$, with equality only at the origin.`],
          ]);
          return { lv: 2, q: R`Which argument shows at once that $${C[0]}$ has no periodic orbits?`, mc: [R`The divergence has one sign`, R`It is a gradient system`, R`It has no equilibria`], keep: true, ans: C[1], hint: R`Compute $\operatorname{div}f$, compare $\partial_yf_1$ with $\partial_xf_2$, and look for equilibria.`, why: [C[2], R`The other two arguments do not apply: check the divergence, the mixed derivatives and the equilibria.`] };
        },
        {
          lv: 2, q: R`Which statements are true for $C^1$ systems in $\R^2$?`,
          multi: [[R`A bounded forward orbit has a nonempty, compact, connected $\omega$-limit set`, true], [R`If $\operatorname{div}f<0$ on the annulus $1<|x|<2$, at most one periodic orbit lies in it`, true], [R`A closed orbit always has an equilibrium inside it`, true], [R`A bounded $\omega$-limit set is always an equilibrium or a periodic orbit`, false], [R`If the only equilibrium is an unstable spiral, there is a periodic orbit`, false]],
          hint: R`Two nested periodic orbits bound an annular region. Apply Green's theorem to it.`,
          why: [R`If two periodic orbits were both around the hole, the flux of $f$ through both is $0$, but $\iint\operatorname{div}f<0$ between them. An orbit not around the hole is excluded by Bendixson.`, R`An $\omega$-limit set can also be a cycle of equilibria and connecting orbits (a homoclinic loop).`, R`$x'=x-y$, $y'=x+y$ is an unstable spiral with all other orbits unbounded.`],
        },
        {
          lv: 2, q: R`Order the proof of the Bendixson-Dulac criterion, for $\operatorname{div}(Bf)\ge0$ and not identically $0$ on any open subset of the simply connected $D$.`,
          order: [R`Suppose $\gamma$ is a closed orbit in $D$. By the Jordan curve theorem it bounds a region $\Omega$, and $\Omega\subset D$ because $D$ is simply connected.`, R`Green's theorem on this region: $\iint_\Omega\operatorname{div}(Bf)\,dA=\oint_\gamma B\,f\cdot n\,ds$.`, R`Along $\gamma$ the field $f$ is tangent to the curve, so $f\cdot n=0$ and the right side is $0$.`, R`So the left side is $0$ too. But it is positive, because $\operatorname{div}(Bf)$ is continuous, $\ge0$, and not identically $0$ on the open set $\Omega$.`, R`This contradiction shows that no closed orbit exists in $D$.`],
          hint: R`Assume a closed orbit exists and integrate over its inside.`,
          why: [R`Simple connectivity is used to know that $\operatorname{div}(Bf)$ has its sign on all of $\Omega$.`],
        },
        {
          lv: 3, q: R`Prove that $x'=x-y-x(x^2+2y^2)$, $y'=x+y-y(x^2+2y^2)$ has a periodic orbit, and that every nonzero orbit has a periodic orbit as its $\omega$-limit set.`,
          proof: {
            model: [R`In polar coordinates: $rr'=xx'+yy'=r^2-r^2(x^2+2y^2)$, so $r'=r\big(1-r^2(1+\sin^2\theta)\big)$.`, R`$r^2\theta'=xy'-yx'=x^2+y^2$, so $\theta'=1$. Hence the only equilibrium is the origin.`, R`Since $1\le1+\sin^2\theta\le2$: $r'>0$ if $0<r<\frac1{\sqrt2}$, and $r'<0$ if $r>1$.`, R`Take an orbit with $r(0)=r_0>0$. With $m=\min(r_0,\frac12)$ and $M=\max(r_0,2)$, it stays in the compact annulus $m\le r\le M$: $r'>0$ on $r=m$ and $r'<0$ on $r=M$.`, R`So the orbit is bounded, and its $\omega$-limit set lies in this annulus, which contains no equilibrium. By Poincare-Bendixson it is a periodic orbit. In particular, a periodic orbit exists.`],
            rubric: [R`Computed $r'$ correctly`, R`Computed $\theta'$ and located all equilibria`, R`Found where $r'$ has a fixed sign`, R`Built a trapping annulus for every nonzero orbit`, R`Applied Poincare-Bendixson with its hypotheses`],
          },
        },
      ],
    },

    bifurc: {
      guide: {
        ideas: [
          R`Equilibria of $x'=f(x,\mu)$ can appear, vanish or change stability at $\mu_0$ only if $f_x$ (or $D_xf$) has an eigenvalue with real part $0$ there. Otherwise the implicit function theorem continues them.`,
          R`**Saddle-node** at $(0,0)$: $f=f_x=0$, $f_\mu\ne0$, $f_{xx}\ne0$. Normal form $x'=\mu-x^2$: two equilibria for $\mu>0$, none for $\mu<0$.`,
          R`**Transcritical:** $x'=\mu x-x^2$. Two branches cross and exchange stability.`,
          R`**Pitchfork:** $x'=\mu x-x^3$ is supercritical (two new stable branches). $x'=\mu x+x^3$ is subcritical (the new branches are unstable).`,
          R`**Hopf.** Let a smooth planar family have eigenvalues $\alpha(\mu)\pm i\omega(\mu)$ with $\alpha(0)=0$, $\omega(0)\ne0$, $\alpha'(0)\ne0$. If the first Lyapunov coefficient is not $0$, a unique small limit cycle of radius $\sim\sqrt{|\mu|}$ exists on one side of $\mu=0$.`,
        ],
        approach: [
          R`Solve $f=0$ and $f_x=0$ together for $(x,\mu)$.`,
          R`Expand near that point. The lowest-order terms in $x$ and $\mu$ give the normal form.`,
          R`For Hopf in the plane: $\tr J=0$ with $\det J>0$. The frequency is $\sqrt{\det J}$.`,
          R`To draw the diagram, write $\mu$ as a function of $x$ if possible, and mark stability with the sign of $f_x$.`,
        ],
        ex: {
          q: R`Find the bifurcations of $x'=\mu x+x^3-x^5$.`,
          s: [R`$x=0$, or $\mu=x^4-x^2$.`, R`At $\mu=0$ two branches leave $0$ with $\mu\approx-x^2$: a subcritical pitchfork.`, R`$\frac{d\mu}{dx}=4x^3-2x=0$ gives $x^2=\frac12$, $\mu=-\frac14$: two saddle-nodes.`],
          a: R`Pitchfork at $\mu=0$, saddle-nodes at $\mu=-\frac14$`,
        },
        traps: [
          R`$f_x=0$ at an equilibrium is necessary for a one-dimensional bifurcation, not sufficient: $x'=\mu-x^3$ always has one equilibrium.`,
          R`A pitchfork needs symmetry. A small asymmetric term breaks it into a saddle-node and a separate branch.`,
          R`Supercritical refers to stable new branches, not to $\mu>0$.`,
        ],
        fig: fig.plot({ x: [-0.4, 0.6], y: [-1.35, 1.35], h: 230, step: [0.25, 1], par: [[-1.3, -0.7071, 1], [0.7071, 1.3, 1], [-0.7071, 0.7071, 2]].map(([a, b, c]) => ({ x: (t) => t ** 4 - t * t, y: (t) => t, t: [a, b], c, dash: c === 2 })), segs: [[-0.4, 0, 0, 0, { c: 1, w: 3 }], [0, 0, 0.6, 0, { c: 2, dash: true, w: 3 }]], labels: [[0.55, 0.14, "μ", {}], [0.4, 1.02, "stable", { c: 1, size: 12 }], [-0.1, 0.62, "unstable", { c: 2, size: 12 }]], alt: "Bifurcation diagram with hysteresis" }),
        figcap: R`$x'=\mu x+x^3-x^5$. Solid branches are stable and dashed ones unstable. Between $-\frac14$ and $0$ three states are stable: hysteresis.`,
      },
      qs: [
        (r) => {
          const c = r.nz(-5, 5), b = r.nz(-8, 8);
          return {
            q: R`$x'=\mu${f.sg(b)}x${f.sg(c)}x^2$ has a saddle-node bifurcation. Find $\mu$ and $x$ there.`.replace(/([+-]) 1x/g, "$1 x"), a: [f.fr(b * b, 4 * c), f.fr(-b, 2 * c)], labels: [R`\mu`, "x"], v: (() => { const x = root((y) => num.d((s) => b * s + c * s * s, y), -20, 20); return [-(b * x + c * x * x), x]; })(),
            why: [R`$f_x=${b}${f.sg(2 * c)}x=0$ gives $x=${f.frac(-b, 2 * c)}$.`, R`$f=0$ then gives $\mu=${f.frac(b * b, 4 * c)}$.`, R`$f_\mu=1\ne0$ and $f_{xx}=${2 * c}\ne0$, so it is a saddle-node.`],
          };
        },
        (r) => {
          const a = r.int(1, 8), b = r.int(1, 4);
          return {
            lv: 2, q: R`$x'=\mu x+${c1(a)}x^3-${c1(b)}x^5$ has saddle-node bifurcations at $x=\pm x_0$, $x_0>0$. Find $\mu$ and $x_0$.`, a: [f.fr(-a * a, 4 * b), sq(a, 2 * b)], labels: [R`\mu`, "x_0"], v: (() => { const x = root((y) => num.d((s) => b * s ** 4 - a * s * s, y), 0.05, 4); return [b * x ** 4 - a * x * x, x]; })(),
            hint: R`For $x\ne0$ write $\mu$ as a function of $x$ and find its turning point.`,
            why: [R`Nonzero equilibria satisfy $\mu=${c1(b)}x^4-${c1(a)}x^2$.`, R`$\frac{d\mu}{dx}=0$ gives $x^2=${f.frac(a, 2 * b)}$.`, R`Then $\mu=-${f.frac(a * a, 4 * b)}$. For $\mu$ slightly above this value there are four nonzero equilibria, and below it none.`],
          };
        },
        (r) => {
          const a = r.int(1, 12), c = r.int(1, 6), T = r.bool();
          if (T) return {
            lv: 2, q: R`The system $x'=${a}-(b+1)x+x^2y$, $y'=bx-x^2y$ has a Hopf bifurcation as $b$ varies. Find $b$ and the frequency $\omega$ (imaginary part of the eigenvalues) there.`, a: [1 + a * a, a], labels: ["b", R`\omega`], v: (() => { const J = (b) => { const F = (x, y) => [a - (b + 1) * x + x * x * y, b * x - x * x * y], p = a, q = b / a; return [num.d((s) => F(s, q)[0], p), num.d((s) => F(p, s)[0], q), num.d((s) => F(s, q)[1], p), num.d((s) => F(p, s)[1], q)]; }, b = root((s) => J(s)[0] + J(s)[3], 0.1, 400), j = J(b); return [b, Math.sqrt(j[0] * j[3] - j[1] * j[2])]; })(),
            hint: R`Find the equilibrium, then set the trace of the Jacobian to $0$.`,
            why: [R`The equilibrium is $\big(${a},\frac b{${a}}\big)$, where $J=\begin{pmatrix}b-1&${a * a}\\-b&-${a * a}\end{pmatrix}$.`, R`$\tr J=b-1-${a * a}=0$ gives $b=${1 + a * a}$.`, R`$\det J=${a * a}$ for every $b$, so $\omega=${a}$.`],
          };
          return {
            lv: 2, q: R`$x'=\mu x-${a + c}y-x^3$, $y'=${a + c}x-${c1(c)}y-x^2y$ has a Hopf bifurcation at the origin. Find $\mu$ and the frequency $\omega$ there.`, a: [c, sq(a * a + 2 * a * c)], labels: [R`\mu`, R`\omega`], v: (() => { const J = (m) => { const F = (x, y) => [m * x - (a + c) * y - x ** 3, (a + c) * x - c * y - x * x * y]; return [num.d((s) => F(s, 0)[0], 0), num.d((s) => F(0, s)[0], 0), num.d((s) => F(s, 0)[1], 0), num.d((s) => F(0, s)[1], 0)]; }, m = root((s) => J(s)[0] + J(s)[3], -1, 20), j = J(m); return [m, Math.sqrt(j[0] * j[3] - j[1] * j[2])]; })(),
            hint: R`Set the trace of the Jacobian at $0$ to zero and check the determinant.`,
            why: [R`$J=\begin{pmatrix}\mu&-${a + c}\\${a + c}&-${c}\end{pmatrix}$ has trace $\mu-${c}$, so $\mu=${c}$.`, R`There $\det J=${(a + c) ** 2}-${c * c}=${a * a + 2 * a * c}>0$, so the eigenvalues are $\pm i\sqrt{${a * a + 2 * a * c}}$.`, R`Their real part $\frac{\mu-${c}}2$ crosses $0$ with speed $\frac12$, and $\omega=\sqrt{${a * a + 2 * a * c}}$.`],
          };
        },
        (r) => {
          const c = r.int(1, 12), w = r.int(1, 5);
          const G = (A) => num.int((s) => (1 - c * (A * Math.cos(s)) ** 2) * Math.sin(s) ** 2, 0, 2 * PI, 200);
          return {
            lv: 3, q: R`For small $\mu>0$, $x''-\mu(1-${c1(c)}x^2)x'+${c1(w * w)}x=0$ has a limit cycle with $x\approx A\cos ${c1(w)}t$. Find the limit of $A$ as $\mu\to0^+$.`, a: c === 1 ? "2" : c === 4 ? "1" : c === 9 ? "2/3" : `2/sqrt(${c})`, v: root(G, 0.01, 10),
            hint: R`The energy gained over one cycle, $\mu\int(1-${c1(c)}x^2)x'^2dt$, must be $0$.`,
            why: [R`With $x=A\cos s$, the energy balance is $\int_0^{2\pi}(1-${c1(c)}A^2\cos^2s)\sin^2s\,ds=0$.`, R`$\int\sin^2=\pi$ and $\int\sin^2\cos^2=\frac\pi4$, so $1=\frac{${c1(c)}A^2}4$.`, R`$A=${c === 1 ? "2" : R`\frac2{\sqrt{${c}}}`}$, independent of the frequency ${w}.`],
          };
        },
        (r) => {
          const k = r.int(1, 4), c = r.int(1, 3);
          return {
            lv: 2, q: R`For which $h$ does $x'=h+${3 * c * k * k}x-${c1(c)}x^3$ have exactly three equilibria? Give an interval.`, iv: `(${-2 * c * k ** 3},${2 * c * k ** 3})`,
            hint: R`Find the local maximum and minimum of the cubic.`,
            why: [R`Equilibria solve $${c1(c)}x^3-${3 * c * k * k}x=h$.`, R`The left side has critical points $x=\pm${k}$, with values $\mp${2 * c * k ** 3}$.`, R`So there are three solutions iff $-${2 * c * k ** 3}<h<${2 * c * k ** 3}$. At the ends two equilibria merge in a saddle-node.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`x'=\mu-x^2`, R`(0,0)`, 0, R`$f_\mu=1\ne0$ and $f_{xx}=-2\ne0$.`],
            [R`x'=\mu x-\ln(1+x)`, R`(x,\mu)=(0,1)`, 1, R`$f=(\mu-1)x+\frac{x^2}2-\dots$. $x=0$ is always an equilibrium and the next term is quadratic.`],
            [R`x'=\mu x-\sinh x`, R`(x,\mu)=(0,1)`, 2, R`$f=(\mu-1)x-\frac{x^3}6-\dots$, and $f$ is odd in $x$. The cubic term is negative.`],
            [R`x'=\mu x-\sin x`, R`(x,\mu)=(0,1)`, 3, R`$f=(\mu-1)x+\frac{x^3}6-\dots$, and $f$ is odd in $x$. The cubic term is positive.`],
            [R`x'=x-\mu x(1-x)`, R`(x,\mu)=(0,1)`, 1, R`$f=(1-\mu)x+\mu x^2$. $x=0$ is always an equilibrium and the next term is quadratic.`],
            [R`x'=\mu+x-e^x`, R`(x,\mu)=(0,1)`, 0, R`$f=(\mu-1)-\frac{x^2}2-\dots$, so $f_\mu\ne0$ and $f_{xx}\ne0$.`],
            [R`x'=\mu x-x\cosh x`, R`(x,\mu)=(0,1)`, 2, R`$f=(\mu-1)x-\frac{x^3}2-\dots$, odd in $x$ with negative cubic term.`],
            [R`x'=\mu x-\tan^{-1}x`, R`(x,\mu)=(0,1)`, 3, R`$f=(\mu-1)x+\frac{x^3}3-\dots$, odd in $x$ with positive cubic term.`],
          ]);
          return { lv: 2, q: R`What bifurcation does $${C[0]}$ have at $${C[1]}$?`, mc: ["Saddle-node", "Transcritical", "Supercritical pitchfork", "Subcritical pitchfork"], keep: true, ans: C[2], hint: R`Expand in powers of $x$ near the point.`, why: [C[3]] };
        },
        {
          lv: 2, q: R`Which statements are true for smooth families?`,
          multi: [[R`At a Hopf bifurcation in the plane, the equilibrium persists and changes stability`, true], [R`$x'=\mu+x^2$ has no equilibria for $\mu>0$`, true], [R`$x'=\mu x-x^3+\varepsilon$ with small $\varepsilon\ne0$ no longer has a pitchfork`, true], [R`If $f(0,0)=f_x(0,0)=0$, the number of equilibria of $x'=f(x,\mu)$ near $0$ changes at $\mu=0$`, false], [R`In a subcritical Hopf bifurcation the small limit cycle is stable`, false]],
          hint: R`For $f(0,0)=f_x(0,0)=0$, try $x'=\mu-x^3$.`,
          why: [R`At a Hopf point $\det J\ne0$, so the equilibrium continues, and the real part of the eigenvalues changes sign.`, R`$x'=\mu-x^3$ has exactly one equilibrium for every $\mu$.`, R`The subcritical cycle is unstable. It surrounds the stable equilibrium and shrinks to it as $\mu\to0$.`],
        },
        {
          lv: 3, q: R`Let $f$ be smooth with $f(0,0)=f_x(0,0)=0$, $f_\mu(0,0)>0$, $f_{xx}(0,0)<0$. Order the proof that $x'=f(x,\mu)$ has a saddle-node.`,
          order: [R`Since $f_\mu(0,0)\ne0$, the implicit function theorem gives the equilibria near $(0,0)$ as a curve $\mu=m(x)$ with $m(0)=0$.`, R`Differentiate $f(x,m(x))=0$ along this curve: $f_x+f_\mu m'=0$, so $m'(0)=0$.`, R`Differentiate again at $0$, using $m'(0)=0$: $f_{xx}+f_\mu m''=0$, so $m''(0)=-\frac{f_{xx}}{f_\mu}>0$.`, R`So the curve is a parabola to leading order: two equilibria for small $\mu>0$ and none for $\mu<0$.`, R`Along it $f_x=-f_\mu m'(x)$, which has opposite signs for $x>0$ and $x<0$. So one equilibrium is stable and the other unstable.`],
          hint: R`Solve for $\mu$ as a function of $x$, not the other way round.`,
          why: [R`$f_x=0$ prevents solving for $x$ in terms of $\mu$, which is the point of the bifurcation.`, R`The conditions $f_\mu\ne0$ and $f_{xx}\ne0$ are exactly what the two steps use.`],
        },
        {
          lv: 2, q: R`Let $f:\R^n\times\R\to\R^n$ be $C^1$, $f(x_0,\mu_0)=0$, and let all eigenvalues of $D_xf(x_0,\mu_0)$ have negative real part. Prove that for $\mu$ near $\mu_0$ there is exactly one equilibrium near $x_0$, and it is asymptotically stable.`,
          proof: {
            model: [R`$0$ is not an eigenvalue of $A=D_xf(x_0,\mu_0)$, so $A$ is invertible.`, R`By the implicit function theorem there are neighbourhoods $U$ of $x_0$ and $I$ of $\mu_0$ and a $C^1$ map $x:I\to U$ such that for $\mu\in I$, $f(x,\mu)=0$ with $x\in U$ iff $x=x(\mu)$. This is the existence and uniqueness.`, R`Let $A(\mu)=D_xf(x(\mu),\mu)$, which is continuous in $\mu$, with $A(\mu_0)=A$.`, R`The eigenvalues are the roots of the characteristic polynomial, and they depend continuously on its coefficients. So for $\mu$ close to $\mu_0$ all eigenvalues of $A(\mu)$ still have negative real part.`, R`By the linearization theorem $x(\mu)$ is asymptotically stable.`],
            rubric: [R`Showed the Jacobian is invertible`, R`Applied the implicit function theorem, including local uniqueness`, R`Used continuity of $D_xf$ along the branch`, R`Used continuity of eigenvalues`, R`Cited linearized stability`],
          },
        },
      ],
    },

    maps: {
      guide: {
        ideas: [
          R`**Fixed points.** Let $f\in C^1$, $f(p)=p$. If $|f'(p)|<1$, $p$ attracts nearby orbits of $x_{n+1}=f(x_n)$. If $|f'(p)|>1$, it repels them.`,
          R`**Cycles.** A cycle $p_1,\dots,p_k$ has multiplier $(f^k)'(p_1)=f'(p_1)\cdots f'(p_k)$, the same for each of its points. It attracts if this is less than $1$ in absolute value.`,
          R`**Bifurcations of maps.** Multiplier $1$: typically saddle-node (fold). Multiplier $-1$: typically **period doubling**, where a $2$-cycle is born.`,
          R`**Conjugacy.** If $h\circ f=g\circ h$ with $h$ a homeomorphism, $f$ and $g$ have the same dynamics. The tent map is conjugate to $4x(1-x)$ by $h(x)=\sin^2\frac{\pi x}2$.`,
          R`**Period three implies all periods** for continuous maps of an interval (Li-Yorke, Sharkovskii). The **Lyapunov exponent** is $\lim\frac1n\sum_{k<n}\ln|f'(x_k)|$. It is positive for chaotic orbits.`,
        ],
        approach: [
          R`Solve $f(x)=x$. For $2$-cycles, divide $f(f(x))-x$ by $f(x)-x$.`,
          R`For a quadratic $2$-cycle, use the sum and product of its points. You do not need the points themselves.`,
          R`For $x\mapsto kx\bmod1$, write points in base $k$: the map shifts the digits, and periodic points are repeating expansions.`,
          R`If $|f'(p)|=1$, compare $f(x)-x$ (or $f(f(x))-x$) with $0$ near $p$.`,
        ],
        ex: {
          q: R`For which $r$ is the nonzero fixed point of $f(x)=rx(1-x)$ attracting?`,
          s: [R`$rx(1-x)=x$ gives $x=1-\frac1r$.`, R`$f'(x)=r-2rx=2-r$ there.`, R`$|2-r|<1$ iff $1<r<3$.`],
          a: R`$1<r<3$`,
        },
        traps: [
          R`Stability of a map uses $|f'|<1$. Stability of $x'=g(x)$ uses $g'<0$.`,
          R`Solutions of $f^n(x)=x$ include points of every smaller period dividing $n$.`,
          R`Sensitive dependence alone is not chaos: $x\mapsto2x$ on $\R$ has it, but every nonzero orbit escapes to infinity.`,
        ],
        fig: (() => { const g = (x) => 3.3 * x * (1 - x), S = []; let x = 0.12, y = 0; for (let i = 0; i < 16; i++) { const z = g(x); S.push([x, y, x, z, { c: 2, w: 1.3 }], [x, z, z, z, { c: 2, w: 1.3 }]); x = z; y = z; } return fig.plot({ x: [0, 1], y: [0, 1], equal: true, w: 270, step: [0.5, 0.5], fns: [{ f: g, c: 1 }, { f: (t) => t, c: 0 }], segs: S, alt: "Cobweb diagram approaching a 2-cycle" }); })(),
        figcap: R`Cobweb diagram of $f(x)=3.3x(1-x)$. The fixed point repels, and the orbit approaches a $2$-cycle.`,
      },
      qs: [
        (r) => {
          const q = r.int(2, 9), p = r.int(q + 1, 4 * q), t = p / q, m = 2 - t;
          return {
            q: R`For $f(x)=${f.frac(p, q)}\,x(1-x)$, find the nonzero fixed point $p$ and the multiplier $f'(p)$.`, a: [f.fr(p - q, p), f.fr(2 * q - p, q)], labels: ["p", "f'(p)"], v: (() => { const x = root((s) => t * (1 - s) - 1, 0.0001, 1); return [x, num.d((s) => t * s * (1 - s), x)]; })(),
            why: [R`$r(1-p)=1$ gives $p=1-\frac1r=${f.frac(p - q, p)}$.`, R`$f'(p)=r-2rp=2-r=${f.frac(2 * q - p, q)}$.`, Math.abs(Math.abs(m) - 1) < 1e-9 ? R`$|f'(p)|=1$, so the derivative test does not decide.` : Math.abs(m) < 1 ? R`$|f'(p)|<1$, so the fixed point is attracting.` : R`$|f'(p)|>1$, so the fixed point is repelling.`],
          };
        },
        (r) => {
          const q = r.int(2, 9), p = r.int(3 * q + 1, 4 * q), t = p / q, N = 4 * q * q + 2 * p * q - p * p;
          return {
            lv: 2, q: R`For $f(x)=${f.frac(p, q)}\,x(1-x)$, find the sum of the two points of the $2$-cycle, and the multiplier of the cycle.`, a: [f.fr(p + q, p), f.fr(N, q * q)], labels: ["x_1+x_2", R`\text{multiplier}`], v: (() => { const s = Math.sqrt((t - 3) * (t + 1)), a = (t + 1 + s) / (2 * t), g = (x) => t * x * (1 - x), b = g(a); return Math.abs(g(b) - a) < 1e-9 ? [a + b, num.d((x) => g(g(x)), a)] : [NaN, NaN]; })(),
            hint: R`The cycle satisfies $r^2x^2-r(r+1)x+(r+1)=0$.`,
            why: [R`From $x_2=rx_1(1-x_1)$ and $x_1=rx_2(1-x_2)$: $x_1+x_2=\frac{r+1}r$ and $x_1x_2=\frac{r+1}{r^2}$.`, R`$f'(x_1)f'(x_2)=r^2(1-2x_1)(1-2x_2)=r^2-2r(r+1)+4(r+1)=4+2r-r^2$.`, R`With $r=${f.frac(p, q)}$ the sum is $${f.frac(p + q, p)}$ and the multiplier is $${f.frac(N, q * q)}$. The cycle is ${Math.abs(N) < q * q ? "attracting" : Math.abs(N) > q * q ? "repelling" : "neutral"}.`],
          };
        },
        (r) => {
          const a = r.nz(-6, 6), two = r.bool(), L = two ? [-5, -3] : [-3, 1], E = L.map((n) => [n, 4 * a]); if (a < 0) E.reverse();
          return {
            lv: 2, q: R`For which $c$ does $f(x)=${f.co(a)}x^2+c$ have an attracting ${two ? "$2$-cycle (multiplier less than $1$ in absolute value)" : "fixed point (multiplier less than $1$ in absolute value)"}? Give an interval.`, iv: `(${f.fr(...E[0])},${f.fr(...E[1])})`,
            hint: two ? R`For a $2$-cycle, $f(x_1)-f(x_2)=x_2-x_1$ gives $x_1+x_2$. Then find $x_1x_2$.` : R`Write $c$ in terms of the multiplier $m=${2 * a}p$.`,
            why: two ? [R`$x_2-x_1=${f.co(a)}(x_1^2-x_2^2)$ gives $x_1+x_2=${f.frac(-1, a)}$. Adding the two equations gives $x_1x_2=\frac c{${a}}+${f.frac(1, a * a)}$.`, R`The multiplier is $${4 * a * a}x_1x_2=${f.co(4 * a)}c+4$.`, R`$|${f.co(4 * a)}c+4|<1$ iff $c$ is between $${f.frac(...E[0])}$ and $${f.frac(...E[1])}$.`] : [R`At a fixed point $p$ with multiplier $m=${2 * a}p$: $c=p-${a === 1 ? "" : f.par(a)}p^2=\frac{2m-m^2}{${4 * a}}$.`, R`As $m$ goes from $-1$ to $1$, $2m-m^2$ increases from $-3$ to $1$.`, R`So $${f.co(4 * a)}c$ ranges over $(-3,1)$, which gives $c$ between $${f.frac(...E[0])}$ and $${f.frac(...E[1])}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), n = k === 2 ? r.int(2, 8) : k === 3 ? r.int(2, 6) : r.int(2, 4), M = k ** n - 1;
          let cnt = 0; const seen = new Uint8Array(M); for (let j = 0; j < M; j++) if (!seen[j]) { let i = j, l = 0; do { seen[i] = 1; i = (i * k) % M; l++; } while (i !== j); if (l === n) cnt++; }
          const mu = { 1: 1, 2: -1, 3: -1, 4: 0, 5: -1, 6: 1, 7: -1, 8: 0 }, ds = [1, 2, 3, 4, 5, 6, 7, 8].filter((d) => n % d === 0), tot = ds.reduce((s, d) => s + mu[d] * (k ** (n / d) - 1), 0), low = M - tot;
          return {
            lv: 2, q: R`How many cycles of least period ${n} does $f(x)=${k}x\bmod1$ on $[0,1)$ have?`, a: tot / n, v: cnt,
            hint: R`Count the solutions of $f^{${n}}(x)=x$, remove those with smaller period, and divide by ${n}.`,
            why: [R`$f^{${n}}(x)=x$ means $(${k}^{${n}}-1)x\in\Z$, so there are $${M}$ solutions in $[0,1)$.`, R`Those whose least period is a proper divisor of ${n} number ${low}. This leaves ${tot} points.`, R`Each cycle has ${n} points, so there are ${tot / n} cycles.`],
          };
        },
        (r) => {
          const q = r.int(3, 9), p = r.int(1, q - 1), s = p / q;
          if (2 * p === q) return { q: R`For the tent map $f(x)=2x$ on $[0,\frac12]$ and $2-2x$ on $[\frac12,1]$, find the Lyapunov exponent of a typical orbit.`, a: "ln(2)", v: num.int(() => Math.log(2), 0, 1, 10), why: [R`$|f'|=2$ everywhere except at the corner.`, R`So $\frac1n\sum\ln|f'(x_k)|=\ln2$ for every orbit that avoids $\frac12$.`] };
          return {
            lv: 3, q: R`Let $f(x)=\frac{x}{s}$ on $[0,s]$ and $\frac{1-x}{1-s}$ on $[s,1]$ with $s=${f.frac(p, q)}$. Lebesgue measure is invariant and ergodic. Find the Lyapunov exponent of almost every orbit.`, a: `${f.fr(p, q)}*ln(${f.fr(q, p)})+${f.fr(q - p, q)}*ln(${f.fr(q, q - p)})`, v: num.int(() => Math.log(1 / s), 0, s, 10) + num.int(() => Math.log(1 / (1 - s)), s, 1, 10),
            hint: R`By the ergodic theorem, the time average of $\ln|f'|$ is its space average.`,
            why: [R`For a.e. $x_0$, $\frac1n\sum_{k<n}\ln|f'(x_k)|\to\int_0^1\ln|f'|\,dx$.`, R`$|f'|=${f.frac(q, p)}$ on an interval of length $${f.frac(p, q)}$, and $${f.frac(q, q - p)}$ on one of length $${f.frac(q - p, q)}$.`, R`The exponent is $${f.frac(p, q)}\ln ${f.frac(q, p)}+${f.frac(q - p, q)}\ln ${f.frac(q, q - p)}>0$, so nearby orbits separate exponentially.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`f(x)=x-x^3`, 0, R`$f(x)-x=-x^3$ has the opposite sign to $x$, so orbits move toward $0$ from both sides.`],
            [R`f(x)=x+x^3`, 1, R`$f(x)-x=x^3$ has the sign of $x$, so orbits move away.`],
            [R`f(x)=x+x^2`, 2, R`$f(x)-x=x^2>0$: orbits move right. Those starting slightly left of $0$ converge to $0$, and those on the right leave.`],
            [R`f(x)=\sin x`, 0, R`$|\sin x|<|x|$ for $x\ne0$, with the same sign, so $|x_n|$ decreases to the only fixed point $0$.`],
            [R`f(x)=e^x-1`, 2, R`$e^x-1-x>0$ for $x\ne0$: orbits move right. They converge to $0$ from the left and leave on the right.`],
            [R`f(x)=-x+x^2`, 0, R`$f(f(x))=x-2x^3+x^4$, so $|x|$ shrinks over every two steps near $0$.`],
            [R`f(x)=-x-x^3`, 1, R`$|f(x)|=|x|+|x|^3>|x|$, so orbits move away from $0$.`],
            [R`f(x)=\tan x`, 1, R`$|\tan x|>|x|$ for small $x\ne0$, so orbits move away from $0$.`],
          ]);
          return { lv: 2, q: R`The fixed point $0$ of $${C[0]}$ has $|f'(0)|=1$. What do orbits starting near $0$ do?`, mc: [R`All converge to $0$`, R`All except $0$ itself move away from $0$`, R`Those on one side converge to $0$, and those on the other move away`], keep: true, ans: C[1], hint: R`Look at the sign of $f(x)-x$. If $f'(0)=-1$, use $f(f(x))-x$.`, why: [C[2]] };
        },
        {
          lv: 2, q: R`Let $f(x)=2x\bmod1$ on $[0,1)$. Which statements are true?`,
          multi: [[R`Every rational $x$ has a finite orbit`, true], [R`Periodic points are dense`, true], [R`There is an $x$ whose orbit is dense in $[0,1)$`, true], [R`Every irrational $x$ has a dense orbit`, false], [R`$f$ has an attracting periodic orbit`, false]],
          hint: R`Think in binary digits: the map deletes the first digit.`,
          why: [R`$\frac ab$ stays among fractions with denominator $b$. The points $\frac j{2^n-1}$ are periodic and become dense. List all finite binary words one after another for a dense orbit.`, R`$x=0.101001000100001\dots$ in binary is irrational, but its orbit never enters $[\frac34,1)$, since $11$ never occurs.`, R`Every cycle of length $n$ has multiplier $2^n$.`],
        },
        {
          lv: 2, q: R`Let $f:[a,b]\to\R$ be continuous with $[a,b]\subset f([a,b])$. Order the proof that $f$ has a fixed point.`,
          order: [R`Since $a$ and $b$ are in the image, there are $c,d\in[a,b]$ with $f(c)=a$ and $f(d)=b$.`, R`Let $g(x)=f(x)-x$. At these two points $g(c)=a-c\le0$ and $g(d)=b-d\ge0$.`, R`$g$ is continuous on the interval between $c$ and $d$, so by the intermediate value theorem it has a zero $p$ there.`, R`This $p$ lies in $[a,b]$ and satisfies $f(p)=p$.`],
          hint: R`Turn the fixed-point equation into a zero of a function.`,
          why: [R`This lemma is the engine of "period three implies all periods": one finds intervals that $f$ stretches over each other and applies the lemma to $f^n$.`, R`It differs from the usual fixed point theorem, where $f([a,b])\subset[a,b]$.`],
        },
        {
          lv: 2, q: R`Let $f:\R\to\R$ be $C^1$, $f(p)=p$ and $|f'(p)|<1$. Prove there is $\delta>0$ such that $|x_0-p|<\delta$ implies $f^n(x_0)\to p$, with exponential rate.`,
          proof: {
            model: [R`Choose $k$ with $|f'(p)|<k<1$. By continuity of $f'$ there is $\delta>0$ with $|f'(x)|\le k$ for $|x-p|<\delta$.`, R`Let $|x-p|<\delta$. By the mean value theorem $|f(x)-p|=|f(x)-f(p)|=|f'(\xi)||x-p|\le k|x-p|$, where $\xi$ is between $x$ and $p$, so $|\xi-p|<\delta$.`, R`In particular $|f(x)-p|<\delta$, so $f$ maps the interval $(p-\delta,p+\delta)$ into itself.`, R`By induction $|f^n(x_0)-p|\le k^n|x_0-p|$ for all $n$.`, R`Since $k<1$, the right side tends to $0$ exponentially.`],
            rubric: [R`Chose $k$ strictly between $|f'(p)|$ and $1$, and $\delta$ by continuity`, R`Applied the mean value theorem with $\xi$ in the interval`, R`Checked that the interval is mapped into itself`, R`Completed the induction`],
          },
        },
        {
          lv: 3, q: R`Let $f:[0,1]\to[0,1]$ be continuous and suppose it has a point of least period $3$: $a<b<c$ with $f(a)=b$, $f(b)=c$, $f(c)=a$. Prove $f$ has a point of least period $2$.`,
          proof: {
            model: [R`Let $I=[a,b]$ and $J=[b,c]$. By the intermediate value theorem $f(I)\supset[b,c]=J$, and $f(J)\supset[a,c]\supset I$.`, R`There is a closed interval $K\subset J$ with $f(K)=I$. (Take $d\in J$ the last point with $f(d)=b$, $d<c$, and then $e$ the first point after $d$ with $f(e)=a$. Then $f([d,e])=[a,b]$.)`, R`So $f^2(K)=f(I)\supset J\supset K$. A continuous function whose image of a closed interval contains the interval has a fixed point in it, so there is $p\in K$ with $f^2(p)=p$.`, R`$p\in J$ and $f(p)\in I$. If $f(p)=p$, then $p\in I\cap J=\{b\}$. But $f(b)=c\ne b$, a contradiction.`, R`So $f(p)\ne p$ and $f^2(p)=p$: $p$ has least period $2$.`],
            rubric: [R`Found the covering relations $f(I)\supset J$ and $f(J)\supset I$`, R`Found a subinterval $K$ of $J$ with $f(K)=I$`, R`Applied the fixed point lemma to $f^2$ on $K$`, R`Ruled out $f(p)=p$ using $I\cap J=\{b\}$`],
          },
        },
      ],
    },
  });
})();
