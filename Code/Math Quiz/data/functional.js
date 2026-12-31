/* Functional Analysis */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P;
  const half = (g) => num.int((t) => g(t / (1 - t)) / (1 - t) ** 2, 0, 1, 4000); // integral over (0, inf)
  const c1 = (a) => (a === 1 ? "" : a);

  MQ.add("functional", {
    banach: {
      guide: {
        ideas: [
          R`A **Banach space** is a complete normed space. $X$ is complete iff every absolutely convergent series ($\sum\|x_n\|<\infty$) converges in $X$.`,
          R`A linear $T:X\to Y$ is continuous iff it is **bounded**, with $\|T\|=\sup_{\|x\|\le1}\|Tx\|<\infty$. If $Y$ is complete, so is $B(X,Y)$.`,
          R`**Finite dimensions.** All norms are equivalent, every linear map is bounded and every subspace is closed.`,
          R`**Riesz lemma.** If $M\subsetneq X$ is a closed subspace and $0<\theta<1$, there is a unit vector $x$ with $d(x,M)\ge\theta$. So the closed unit ball is compact iff $\dim X<\infty$.`,
          R`If $M$ is a closed subspace, $X/M$ is normed by $\|x+M\|=d(x,M)$, and it is complete if $X$ is.`,
        ],
        approach: [
          R`To find $\|T\|$, prove an upper bound for every $x$, then find one $x$ (or a sequence) that reaches it.`,
          R`Functionals on $C[a,b]$: the norm of $f\mapsto\int fg\,dx$ is $\int|g|$. Test with continuous functions close to $\sgn g$.`,
          R`To test completeness, take a Cauchy sequence and find its only possible limit. Then check that it lies in the space and that convergence is in the given norm.`,
          R`To show a map is unbounded, look for $\|x_n\|=1$ with $\|Tx_n\|\to\infty$: powers $x^n$, oscillations $\sin nx$, or basis vectors $e_n$.`,
        ],
        ex: {
          q: R`Find the norm of $Tf(x)=\int_0^xf(t)\,dt$ on $C[0,1]$ with the sup norm.`,
          s: [R`$|Tf(x)|\le\int_0^x|f|\le x\|f\|_\infty\le\|f\|_\infty$, so $\|T\|\le1$.`, R`For $f=1$ we get $Tf(x)=x$, with norm $1$.`, R`The upper bound is attained.`],
          a: R`$\|T\|=1$`,
        },
        traps: [
          R`The same space can be complete in one norm and not in another: $C[0,1]$ is complete in the sup norm and incomplete in the $L^1$ norm.`,
          R`The sup defining $\|T\|$ need not be attained.`,
          R`In infinite dimensions, closed and bounded does not give compact, and subspaces need not be closed.`,
        ],
        fig: fig.plot({ x: [0, 1], y: [-0.1, 1.2], step: [0.25, 0.5], h: 200, fns: [3, 8, 40].map((n, k) => ({ f: (x) => Math.min(1, Math.max(0, n * (x - 0.5) + 0.5)), c: k + 1 })), labels: [[0.71, 1.1, "n=3", { c: 1, size: 12 }], [0.585, 1.1, "n=8", { c: 2, size: 12 }], [0.45, 1.1, "n=40", { c: 3, size: 12 }]], alt: "Continuous functions approaching a step in L^1" }),
        figcap: R`A Cauchy sequence in $(C[0,1],\|\cdot\|_1)$. The only possible limit is a step function, which is not continuous.`,
      },
      qs: [
        (r) => {
          const n = r.int(3, 12), k = r.int(1, n - 1);
          return {
            q: R`Find the norm of the functional $\Lambda f=\displaystyle\int_0^1\Big(x-${f.frac(k, n)}\Big)f(x)\,dx$ on $C[0,1]$ with the sup norm.`, a: f.fr(k * k + (n - k) ** 2, 2 * n * n), v: num.int((x) => k / n - x, 0, k / n) + num.int((x) => x - k / n, k / n, 1),
            why: [R`$|\Lambda f|\le\|f\|_\infty\int_0^1|x-${f.frac(k, n)}|dx$, and continuous $f$ close to $\sgn(x-${f.frac(k, n)})$ come arbitrarily close to equality.`, R`$\int_0^1|x-${f.frac(k, n)}|dx=\frac12\Big(${f.frac(k, n)}\Big)^2+\frac12\Big(${f.frac(n - k, n)}\Big)^2=${f.frac(k * k + (n - k) ** 2, 2 * n * n)}$.`, R`No continuous $f$ attains this norm, because $\sgn$ is discontinuous.`],
          };
        },
        (r) => {
          const m = [[r.nz(-6, 6), r.nz(-6, 6)], [r.nz(-6, 6), r.nz(-6, 6)]], ab = Math.abs, c = [0, 1].map((j) => ab(m[0][j]) + ab(m[1][j])), w = m.map((x) => ab(x[0]) + ab(x[1])), sg = [[1, 1], [1, -1]];
          return {
            q: R`Let $A=${f.mat(m)}$ act on $\R^2$. Find its operator norm on $(\R^2,\|\cdot\|_1)$ and on $(\R^2,\|\cdot\|_\infty)$.`, a: [Math.max(...c), Math.max(...w)], labels: [R`\|A\|_{1\to1}`, R`\|A\|_{\infty\to\infty}`],
            v: [Math.max(...Array.from({ length: 401 }, (_, i) => { const t = -1 + i / 200, u = 1 - ab(t); return ab(m[0][0] * t + m[0][1] * u) + ab(m[1][0] * t + m[1][1] * u); })), Math.max(...sg.map((s) => Math.max(...m.map((x) => ab(x[0] * s[0] + x[1] * s[1])))))],
            hint: R`A convex function on a polygon is largest at a corner. What are the corners of each unit ball?`,
            why: [R`The $\ell^1$ ball has corners $\pm e_1,\pm e_2$, so the norm is the largest absolute column sum: $\max(${c[0]},${c[1]})=${Math.max(...c)}$.`, R`The $\ell^\infty$ ball has corners $(\pm1,\pm1)$. Matching the signs to a row gives the largest absolute row sum: $\max(${w[0]},${w[1]})=${Math.max(...w)}$.`],
          };
        },
        (r) => {
          const p = r.int(2, 9), q = r.int(1, 5);
          return {
            q: R`On $c_0$ (sequences tending to $0$, sup norm) let $\Lambda x=\displaystyle\sum_{n\ge1}(-1)^n\frac{${q}\,x_n}{${p}^n}$. Find $\|\Lambda\|$.`, a: f.fr(q, p - 1), v: num.sum((n) => q / p ** n, 1, 80),
            hint: R`The dual of $c_0$ is $\ell^1$.`,
            why: [R`$|\Lambda x|\le\|x\|_\infty\sum\frac{${q}}{${p}^n}$, and taking $x_n=(-1)^n$ for $n\le N$, then $0$, gets as close as we like.`, R`$\sum_{n\ge1}\frac{${q}}{${p}^n}=${f.frac(q, p - 1)}$.`, R`Equality would need $|x_n|=1$ for all $n$, which is impossible in $c_0$. So the norm is not attained.`],
          };
        },
        (r) => {
          const b = r.int(2, 6), a = r.int(1, b - 1) * 2, g = (x) => x * x - a * x, top = Math.max(0, g(b)), bot = -(a * a) / 4;
          if (a / 2 > b) return null;
          return {
            lv: 2, q: R`In $C[0,${b}]$ with the sup norm let $M$ be the constant functions. Find the quotient norm $\|f+M\|$ of $f(x)=x^2-${a}x$.`, a: f.fr((top - bot) * 4, 8), v: (() => { const s = Array.from({ length: 4001 }, (_, i) => g((b * i) / 4000)); return (Math.max(...s) - Math.min(...s)) / 2; })(),
            hint: R`The best constant is halfway between the maximum and the minimum of $f$.`,
            why: [R`The quotient norm is $\inf_c\|f-c\|_\infty=\frac12(\max f-\min f)$.`, R`The minimum is at $x=${a / 2}$: $f=${bot}$. The maximum over the endpoints is $\max(0,${g(b)})=${top}$.`, R`So the norm is $\frac12(${top}+${-bot})=${f.frac(top - bot, 2)}$.`],
          };
        },
        {
          lv: 2, q: R`Which normed spaces are complete?`,
          multi: [[R`$C^1[0,1]$ with $\|f\|_\infty+\|f'\|_\infty$`, true], [R`$c_0$ with the sup norm`, true], [R`$C^1[0,1]$ with $\|f\|_\infty$`, false], [R`$C[0,1]$ with $\int_0^1|f|$`, false], [R`The polynomials on $[0,1]$ with the sup norm`, false]],
          hint: R`For each failure, look for a Cauchy sequence whose limit leaves the space.`,
          why: [R`If $f_n\to f$ and $f_n'\to g$ uniformly, then $f'=g$, so $\|f\|_\infty+\|f'\|_\infty$ is complete. $c_0$ is a closed subspace of $\ell^\infty$.`, R`$\sqrt{(x-\frac12)^2+\frac1n}\to|x-\frac12|$ uniformly, which is not $C^1$.`, R`In the $L^1$ norm, continuous ramps converge to a step function. And by Weierstrass, polynomials converge uniformly to $e^x$.`],
        },
        {
          lv: 2, q: R`Order the proof that if the closed unit ball $B$ of a normed space $X$ is compact, then $\dim X<\infty$.`,
          order: [R`By compactness cover $B$ by balls $B(x_1,\frac12),\dots,B(x_n,\frac12)$.`, R`Let $M=\spn(x_1,\dots,x_n)$ for these centres. It is finite dimensional, so closed.`, R`If this $M\ne X$, the Riesz lemma gives a unit vector $x$ with $d(x,M)\ge\frac34$.`, R`But such an $x$ lies in some $B(x_i,\frac12)$, so $d(x,M)<\frac12$. This contradiction gives $X=M$.`],
          hint: R`Compactness produces finitely many points. What should they span?`,
          why: [R`The closedness of $M$ is needed for the Riesz lemma, and it is automatic in finite dimensions.`, R`In infinite dimensions, repeating the Riesz lemma gives unit vectors with mutual distance at least $\frac34$ and no convergent subsequence.`],
        },
        {
          lv: 2, q: R`"$C[0,1]$ is complete in the norm $\|f\|_1=\int_0^1|f|$." Which step of this proof fails, for a Cauchy sequence $(f_n)$?`,
          mc: [R`$L^1[0,1]$ is complete, so $f_n\to f$ in $L^1$ for some $f\in L^1$`, R`A subsequence of $(f_n)$ converges to $f$ almost everywhere`, R`An a.e. limit of continuous functions is a.e. equal to a continuous function`, R`So $f$ may be taken continuous and $\|f_n-f\|_1\to0$`], keep: true, ans: 2,
          hint: R`Run it on continuous ramps that steepen at $x=\frac12$.`,
          why: [R`The first two steps are true: $L^1$ is complete, and $L^1$ convergence gives an a.e. convergent subsequence.`, R`Ramps of slope $n$ at $\frac12$ converge a.e. to $1_{(1/2,1]}$. No continuous function equals this a.e.`, R`In fact $L^1[0,1]$ is the completion of $(C[0,1],\|\cdot\|_1)$.`],
        },
        {
          lv: 3, q: R`Prove: a normed space $X$ in which every absolutely convergent series converges is complete.`,
          proof: {
            model: [R`Let $(x_n)$ be Cauchy. Choose $n_1<n_2<\cdots$ with $\|x_m-x_{n_k}\|<2^{-k}$ for all $m\ge n_k$.`, R`Put $y_k=x_{n_{k+1}}-x_{n_k}$. Then $\sum\|y_k\|<\sum2^{-k}=1$, so $\sum y_k$ converges in $X$ by hypothesis.`, R`The partial sums telescope: $\sum_{k<K}y_k=x_{n_K}-x_{n_1}$. So $x_{n_K}$ converges, to $x$ say.`, R`Given $\varepsilon>0$, take $N$ with $\|x_m-x_n\|<\frac\varepsilon2$ for $m,n\ge N$, and $K$ with $n_K\ge N$ and $\|x_{n_K}-x\|<\frac\varepsilon2$.`, R`For $m\ge N$, $\|x_m-x\|\le\|x_m-x_{n_K}\|+\|x_{n_K}-x\|<\varepsilon$. So $x_m\to x$.`],
            rubric: [R`Extracted a subsequence with summable gaps`, R`Applied the hypothesis to the telescoping series`, R`Deduced that the subsequence converges`, R`Showed that the whole Cauchy sequence converges to the same limit`],
          },
        },
      ],
    },

    hilbert: {
      guide: {
        ideas: [
          R`A norm comes from an inner product iff $\|x+y\|^2+\|x-y\|^2=2\|x\|^2+2\|y\|^2$.`,
          R`**Projection theorem.** If $C\subset H$ is nonempty, closed and convex, each $x$ has a unique nearest point in $C$. If $M$ is a closed subspace, $H=M\oplus M^\perp$, and $Px$ is the point of $M$ with $x-Px\perp M$.`,
          R`**Riesz representation.** Every $\Lambda\in H^*$ is $\Lambda x=\langle x,y\rangle$ for a unique $y$, and $\|\Lambda\|=\|y\|$.`,
          R`**Bessel.** $\sum|\langle x,e_n\rangle|^2\le\|x\|^2$ for orthonormal $(e_n)$. **Parseval.** Equality for all $x$ iff $(e_n)$ is a basis, iff only $0$ is orthogonal to every $e_n$.`,
          R`The **adjoint** $T^*$ satisfies $\langle Tx,y\rangle=\langle x,T^*y\rangle$, $\|T^*\|=\|T\|$ and $\|T^*T\|=\|T\|^2$. Also $\ker T^*=(\operatorname{ran}T)^\perp$.`,
        ],
        approach: [
          R`For "minimise $\|x-y\|$ over a subspace", solve the normal equations: $x-y\perp$ each spanning vector. Then $d^2=\|x\|^2-\|y\|^2$.`,
          R`To evaluate a sum, find a function with those Fourier coefficients and use Parseval.`,
          R`To show $\spn(S)$ is dense, show that $x\perp S$ implies $x=0$.`,
          R`To find an adjoint, write out $\langle Tx,y\rangle$ and move everything off $x$. For a kernel $k(x,y)$ the adjoint has kernel $\overline{k(y,x)}$.`,
        ],
        ex: {
          q: R`In $L^2[0,1]$, find the best approximation to $x^2$ by a constant, and the error.`,
          s: [R`We need $x^2-c\perp1$, so $c=\int_0^1x^2dx=\frac13$.`, R`$d^2=\|x^2\|^2-\|\frac13\|^2=\frac15-\frac19=\frac4{45}$.`],
          a: R`$c=\frac13$ with error $\frac2{3\sqrt5}$`,
        },
        traps: [
          R`$H=M\oplus M^\perp$ needs $M$ **closed**. In general $(M^\perp)^\perp=\overline M$.`,
          R`An orthonormal basis is not a Hamel basis: it gives infinite sums.`,
          R`$S^*S=I$ does not make $S$ unitary in infinite dimensions. The right shift is an isometry that is not onto.`,
        ],
        fig: fig.draw(320, 190, [P.poly([[30, 150], [230, 150], [290, 95], [90, 95]], { c: 1, fill: true }), P.text(252, 112, "M", { c: 1 }), P.arrow(110, 132, 200, 36, { c: 2, label: "x", w: 2.4 }), P.arrow(110, 132, 200, 120, { c: 3, w: 2.4 }), P.text(152, 140, "Px", { c: 3 }), P.line(200, 120, 200, 38, { dash: true }), P.poly([[200, 110], [190, 111.3], [190, 121.3]], { open: true, w: 1.2 }), P.text(238, 72, "x−Px ⊥ M", {})], "Orthogonal projection onto a subspace"),
        figcap: R`The nearest point of a closed subspace is the foot of the perpendicular.`,
      },
      qs: [
        (r) => {
          const n = r.int(2, 7), a = (n * (n - 1)) ** 2, b = (2 * n + 1) * ((n + 1) * (n + 2)) ** 2;
          const s = 1 / (n + 1), t = 1 / (n + 2), B = (t - s / 2) * 12, A = s - B / 2;
          return {
            q: R`Find $\displaystyle\min_{a,b\in\R}\int_0^1\big(x^{${n}}-a-bx\big)^2dx$.`, a: f.fr(a, b), v: num.int((x) => (x ** n - A - B * x) ** 2, 0, 1),
            hint: R`Make $x^{${n}}-a-bx$ orthogonal to $1$ and to $x$ in $L^2[0,1]$.`,
            why: [R`The orthogonality conditions are $a+\frac b2=\frac1{${n + 1}}$ and $\frac a2+\frac b3=\frac1{${n + 2}}$.`, R`They give $b=${f.frac(6 * n, (n + 1) * (n + 2))}$ and $a=${f.frac(2 - 2 * n, (n + 1) * (n + 2))}$.`, R`The minimum is $\|x^{${n}}\|^2-\langle x^{${n}},a+bx\rangle=\frac1{${2 * n + 1}}-\frac a{${n + 1}}-\frac b{${n + 2}}=${f.frac(a, b)}$.`],
          };
        },
        (r) => {
          const p = r.int(1, 8), q = r.int(p + 1, 9), c0 = [4 * q - 6 * p, q], c1_ = [12 * p - 6 * q, q], A = c0[0] / q, B = c1_[0] / q;
          return {
            q: R`On polynomials of degree $\le1$ with $\langle u,w\rangle=\int_0^1uw\,dx$, find the $g$ with $\langle u,g\rangle=u\big(${f.frac(p, q)}\big)$ for every $u$.`, a: `${f.fr(...c0)}+(${f.fr(...c1_)})*x`, v: Math.abs(num.int((x) => A + B * x, 0, 1) - 1) < 1e-9 && Math.abs(num.int((x) => x * (A + B * x), 0, 1) - p / q) < 1e-9,
            hint: R`Write $g=\alpha+\beta x$ and test $u=1$ and $u=x$.`,
            why: [R`Riesz guarantees that $g$ exists and is unique. With $g=\alpha+\beta x$: $\alpha+\frac\beta2=1$ and $\frac\alpha2+\frac\beta3=${f.frac(p, q)}$.`, R`Solving, $\beta=12\cdot${f.frac(p, q)}-6=${f.frac(...c1_)}$ and $\alpha=1-\frac\beta2=${f.frac(...c0)}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 8);
          return {
            lv: 2, q: R`On $(-\pi,\pi)$, $f(x)=e^{${c1(a)}x}$ has Fourier coefficients $c_n=\frac{(-1)^n\sinh(${c1(a)}\pi)}{\pi(${a}-in)}$. Use Parseval, $\sum|c_n|^2=\frac1{2\pi}\int|f|^2$, to find $\displaystyle\sum_{n\in\Z}\frac1{n^2+${a * a}}$.`,
            a: `pi*cosh(${a}pi)/(${a}*sinh(${a}pi))`.replace(/1pi/g, "pi").replace("(1*", "("), v: num.sum((n) => 2 / (n * n + a * a), 1, 4000) + 1 / (a * a) + 2 / 4000.5, form: "any",
            why: [R`$|c_n|^2=\frac{\sinh^2(${c1(a)}\pi)}{\pi^2(n^2+${a * a})}$.`, R`$\frac1{2\pi}\int_{-\pi}^\pi e^{${2 * a}x}dx=\frac{\sinh(${2 * a}\pi)}{${2 * a}\pi}=\frac{\sinh(${c1(a)}\pi)\cosh(${c1(a)}\pi)}{${c1(a)}\pi}$.`, R`Divide by $\frac{\sinh^2(${c1(a)}\pi)}{\pi^2}$: the sum is ${a === 1 ? R`$\pi\coth\pi$` : R`$\frac{\pi}{${a}}\coth(${a}\pi)$`}.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`$Vf(x)=\int_0^xf(t)\,dt$ on $L^2[0,1]$`, R`$V^*g(x)=\int_x^1g(t)\,dt$`, [R`$V^*g(x)=\int_0^xg(t)\,dt$`, R`$V^*g(x)=-\int_0^xg(t)\,dt$`, R`$V^*g(x)=g'(x)$`], R`The kernel is $k(x,t)=1_{t<x}$. Swapping the variables gives $1_{x<t}$, so the integral runs from $x$ to $1$.`],
            [R`$S(x_1,x_2,\dots)=(0,x_1,x_2,\dots)$ on $\ell^2$`, R`$S^*(y_1,y_2,\dots)=(y_2,y_3,\dots)$`, [R`$S^*=S$`, R`$S^*(y_1,y_2,\dots)=(0,y_2,y_3,\dots)$`, R`$S^*=S^{-1}$, defined on all of $\ell^2$`], R`$\langle Sx,y\rangle=\sum_nx_n\overline{y_{n+1}}$, so $(S^*y)_n=y_{n+1}$.`],
            [R`$Tf(x)=f(x+1)$ on $L^2(\R)$`, R`$T^*g(x)=g(x-1)$`, [R`$T^*g(x)=g(x+1)$`, R`$T^*g(x)=g(1-x)$`, R`$T^*g(x)=-g(x-1)$`], R`$\int f(x+1)\overline{g(x)}dx=\int f(u)\overline{g(u-1)}du$. Here $T$ is unitary and $T^*=T^{-1}$.`],
            [R`$Tf(x)=f(2x)$ on $L^2(\R)$`, R`$T^*g(x)=\frac12g(\frac x2)$`, [R`$T^*g(x)=g(\frac x2)$`, R`$T^*g(x)=2g(2x)$`, R`$T^*g(x)=f(2x)g(x)$`], R`Substitute $u=2x$: $\int f(2x)\overline{g(x)}dx=\int f(u)\,\overline{g(u/2)}\,\frac{du}2$.`],
            [R`$Tf(x)=ix\,f(x)$ on $L^2[0,1]$`, R`$T^*g(x)=-ix\,g(x)$`, [R`$T^*g(x)=ix\,g(x)$`, R`$T^*g(x)=\frac{g(x)}{ix}$`, R`$T^*g(x)=x\,g(x)$`], R`Moving the factor to the second slot conjugates it: $\overline{ix}=-ix$.`],
            [R`$Tx=\langle x,u\rangle w$ on a complex $H$, with $u,w$ fixed`, R`$T^*y=\langle y,w\rangle u$`, [R`$T^*y=\langle y,u\rangle w$`, R`$T^*y=\langle w,y\rangle u$`, R`$T^*y=\langle y,u\rangle u$`], R`$\langle Tx,y\rangle=\langle x,u\rangle\langle w,y\rangle=\langle x,\overline{\langle w,y\rangle}u\rangle=\langle x,\langle y,w\rangle u\rangle$.`],
          ]);
          return { lv: 2, q: R`Let ${C[0]}. What is the adjoint?`, mc: [C[1], ...C[2]], hint: R`Write out $\langle Tx,y\rangle$ and collect everything that multiplies $x$.`, why: [C[3]] };
        },
        {
          lv: 2, q: R`Let $H$ be an infinite-dimensional separable Hilbert space. Which statements are true?`,
          multi: [[R`If $(e_n)$ is orthonormal, then $\langle x,e_n\rangle\to0$ for every $x$`, true], [R`If $M$ is a subspace with $M^\perp=\{0\}$, then $M$ is dense`, true], [R`Every isometry $S:H\to H$ is onto`, false], [R`An orthonormal set $(e_n)$ with $\sum|\langle x,e_n\rangle|^2=\|x\|^2$ for one $x\ne0$ is a basis`, false], [R`An orthonormal basis is a Hamel basis`, false]],
          hint: R`Bessel's inequality handles $\langle x,e_n\rangle\to0$. Try $x=e_1$ in the equality for one $x$.`,
          why: [R`Bessel: $\sum|\langle x,e_n\rangle|^2$ converges, so its terms tend to $0$.`, R`$\overline M=(M^\perp)^\perp=\{0\}^\perp=H$.`, R`The right shift is an isometry missing $e_1$. And $x=e_1$ gives equality in Bessel for any orthonormal set containing $e_1$.`, R`$\sum\frac1ne_n$ is not a finite combination of the $e_n$.`],
        },
        {
          lv: 2, q: R`"For every subspace $M$ of $H$, $H=M\oplus M^\perp$." Which step of this argument fails?`,
          mc: [R`Let $d=\inf_{m\in M}\|x-m\|$ and choose $m_n\in M$ with $\|x-m_n\|\to d$`, R`The parallelogram law shows $(m_n)$ is Cauchy`, R`$H$ is complete, so $m_n\to m$ for some $m\in M$`, R`$x-m\perp M$, because $m$ minimises the distance`, R`$M\cap M^\perp=\{0\}$, so the sum is direct`], keep: true, ans: 2,
          hint: R`Take $M$ to be the finitely supported sequences in $\ell^2$.`,
          why: [R`Completeness of $H$ gives a limit $m\in H$. Nothing puts $m$ in $M$ unless $M$ is closed.`, R`For finitely supported sequences in $\ell^2$, $M^\perp=\{0\}$, so $M\oplus M^\perp=M\ne\ell^2$.`],
        },
        {
          lv: 2, q: R`Order the proof that a nonempty closed convex $C\subset H$ has a point nearest to $x$.`,
          order: [R`Let $d=\inf_{c\in C}\|x-c\|$ and take $c_n\in C$ with $\|x-c_n\|\to d$.`, R`Apply the parallelogram law to $x-c_n$ and $x-c_m$: $\|c_n-c_m\|^2=2\|x-c_n\|^2+2\|x-c_m\|^2-4\|x-\frac{c_n+c_m}2\|^2$.`, R`By convexity the midpoint is in $C$, so the last term is at most $-4d^2$ and $\|c_n-c_m\|\to0$.`, R`So this minimising sequence is Cauchy, and converges to some $c\in H$ with $\|x-c\|=d$.`, R`$C$ is closed, so this limit $c$ lies in $C$.`],
          hint: R`Start with a minimising sequence.`,
          why: [R`Convexity, completeness and closedness are each used exactly once.`, R`Uniqueness follows from the same identity with two minimisers in place of $c_n$ and $c_m$.`],
        },
        {
          lv: 3, q: R`Use the projection theorem to prove the Riesz representation theorem: every bounded $\Lambda:H\to\C$ is $\Lambda x=\langle x,y\rangle$ for a unique $y$, and $\|\Lambda\|=\|y\|$. (The inner product is linear in the first slot.)`,
          proof: {
            model: [R`If $\Lambda=0$ take $y=0$. Otherwise $M=\ker\Lambda$ is closed, since $\Lambda$ is continuous, and $M\ne H$.`, R`By the projection theorem $M^\perp\ne\{0\}$. Pick $z\in M^\perp$ with $\|z\|=1$.`, R`For any $x$, the vector $(\Lambda x)z-(\Lambda z)x$ is in $M$, so it is orthogonal to $z$: $\Lambda x\,\langle z,z\rangle=\Lambda z\,\langle x,z\rangle$.`, R`So $\Lambda x=\langle x,\overline{\Lambda z}\,z\rangle$. Put $y=\overline{\Lambda z}\,z$.`, R`**Unique:** if $\langle x,y-y'\rangle=0$ for all $x$, take $x=y-y'$ to get $y=y'$.`, R`**Norm:** $|\Lambda x|\le\|x\|\|y\|$ by Cauchy-Schwarz, and $\Lambda y=\|y\|^2$ shows $\|\Lambda\|\ge\|y\|$.`],
            rubric: [R`Noted that $\ker\Lambda$ is a closed proper subspace`, R`Found a unit vector orthogonal to the kernel`, R`Derived $\Lambda x=\langle x,y\rangle$ with the conjugate in the right place`, R`Proved uniqueness`, R`Proved $\|\Lambda\|=\|y\|$ with both inequalities`],
          },
        },
      ],
    },

    hahn: {
      guide: {
        ideas: [
          R`**Hahn-Banach.** If $p$ is sublinear on a real space $X$ and $f\le p$ on a subspace $M$ is linear, then $f$ extends linearly to $X$ with $f\le p$. In a normed space, $f\in M^*$ extends to $F\in X^*$ with $\|F\|=\|f\|$.`,
          R`**Consequences.** $\|x\|=\max\{|f(x)|:\|f\|\le1\}$. If $M$ is a closed subspace and $x\notin M$, some $f\in X^*$ has $f|_M=0$, $\|f\|=1$ and $f(x)=d(x,M)$.`,
          R`**Separation.** Disjoint convex $A,B$ with $A$ open are separated by a closed hyperplane. If $A$ is compact and $B$ is closed, the separation is strict.`,
          R`**Duals.** $c_0^*=\ell^1$, $(\ell^1)^*=\ell^\infty$, $(\ell^p)^*=\ell^q$ for $1<p<\infty$, and $C(K)^*$ is the finite regular signed (or complex) measures on compact $K$.`,
          R`$X$ is **reflexive** if the isometry $J:X\to X^{**}$, $J(x)(f)=f(x)$, is onto. $L^p$ is reflexive for $1<p<\infty$. $\ell^1,\ell^\infty,c_0,C[0,1]$ are not.`,
        ],
        approach: [
          R`To show a subspace $M$ is dense, show that $f\in X^*$ with $f|_M=0$ must be $0$.`,
          R`To show $x=0$, or that two vectors are equal, test against every functional.`,
          R`For norm-preserving extensions, write down all linear extensions and impose the norm condition.`,
          R`Distance from $x$ to $\ker f$ is $|f(x)|/\|f\|$. Use the dual norm: $\ell^1$ for $\ell^\infty$, and the reverse.`,
        ],
        ex: {
          q: R`In $(\R^2,\|\cdot\|_1)$ let $f(t,0)=t$ on the first axis. Find all norm-preserving extensions.`,
          s: [R`$\|f\|=1$ on the axis. Extensions are $F(x,y)=x+by$.`, R`The dual norm of $\|\cdot\|_1$ is the max norm, so $\|F\|=\max(1,|b|)$.`, R`$\|F\|=1$ iff $|b|\le1$.`],
          a: R`$F(x,y)=x+by$ with $-1\le b\le1$, so the extension is not unique`,
        },
        traps: [
          R`The extension is usually not unique. It is unique when $X^*$ is strictly convex, for example in a Hilbert space.`,
          R`$(\ell^\infty)^*$ is strictly larger than $\ell^1$.`,
          R`If $X^*$ is separable then $X$ is separable, but not conversely: look at $\ell^1$.`,
        ],
        fig: fig.plot({ x: [-3, 3], y: [-1.8, 2], equal: true, w: 270, noaxes: true, par: [{ x: (t) => -1.3 + 1.1 * Math.cos(t), y: (t) => 0.2 + 1.2 * Math.sin(t), t: [0, 6.2832], c: 1, fill: true }], polys: [{ pts: [[0.9, -1], [2.6, -0.4], [2.3, 1.3], [1, 0.7]], c: 2 }], segs: [[0.15, -1.8, 0.65, 2, { c: 3, w: 2.4 }]], labels: [[-1.3, 0.2, "A", { c: 1 }], [1.8, 0.1, "B", { c: 2 }], [1.15, 1.65, "f = α", { c: 3 }]], alt: "A hyperplane separating two convex sets" }),
        figcap: R`The geometric form: a closed hyperplane $\{f=\alpha\}$ separates disjoint convex sets.`,
      },
      qs: [
        (r) => {
          const c = r.int(1, 9), A = r.bool();
          return A
            ? { q: R`In $(\R^2,\|\cdot\|_1)$ let $g(t,0)=${c1(c)}t$ on the first axis. For which $b$ is $F(x,y)=${c1(c)}x+by$ a norm-preserving extension of $g$?`, iv: `[-${c},${c}]`, hint: R`The dual norm of $\|\cdot\|_1$ is the max norm.`, why: [R`On the axis $\|g\|=${c}$.`, R`$\|F\|=\max(${c},|b|)$, since the dual of $\|\cdot\|_1$ is $\|\cdot\|_\infty$.`, R`It equals ${c} exactly when $|b|\le${c}$. Every such $b$ works, so the extension is far from unique.`] }
            : { q: R`In $(\R^2,\|\cdot\|_\infty)$ let $g(t,t)=${c1(c)}t$ on the diagonal. For which $a$ is $F(x,y)=ax+(${c}-a)y$ a norm-preserving extension of $g$?`, iv: `[0,${c}]`, hint: R`The dual norm of $\|\cdot\|_\infty$ is $\|\cdot\|_1$.`, why: [R`$\|(t,t)\|_\infty=|t|$, so $\|g\|=${c}$.`, R`$\|F\|=|a|+|${c}-a|$, since the dual of $\|\cdot\|_\infty$ is $\|\cdot\|_1$.`, R`This equals ${c} exactly when $0\le a\le${c}$. Every such $a$ works, so the extension is not unique.`] };
        },
        (r) => {
          const p = r.int(2, 9);
          return {
            q: R`Let $\Lambda x=\displaystyle\sum_{n\ge0}\frac{(-1)^n}{${p}^n}x_n$. Find $\|\Lambda\|$ when $\Lambda$ acts on $\ell^1$, on $\ell^2$ and on $c_0$.`, a: [1, `${p}/sqrt(${p * p - 1})`, f.fr(p, p - 1)], labels: [R`\|\Lambda\|\text{ on }\ell^1`, R`\text{on }\ell^2`, R`\text{on }c_0`],
            v: [1, Math.sqrt(num.sum((n) => p ** (-2 * n), 0, 60)), num.sum((n) => p ** -n, 0, 60)],
            hint: R`Use the dual norms $\ell^\infty$, $\ell^2$ and $\ell^1$ of the coefficient sequence.`,
            why: [R`On $\ell^1$ the norm is $\sup_n${p}^{-n}=1$.`, R`On $\ell^2$ it is $\Big(\sum${p}^{-2n}\Big)^{1/2}=\Big(\frac{${p * p}}{${p * p - 1}}\Big)^{1/2}=\frac{${p}}{\sqrt{${p * p - 1}}}$.`, R`On $c_0$ it is $\sum${p}^{-n}=${f.frac(p, p - 1)}$. A larger space norm allows fewer unit vectors, so the functional norm is smaller.`],
          };
        },
        (r) => {
          const a = [r.nz(-5, 5), r.nz(-5, 5), r.nz(-5, 5)], x = [r.int(-4, 4), r.int(-4, 4), r.int(-4, 4)];
          let d = a.reduce((s, c, i) => s + c * x[i], 0);
          if (d === 0) { x[0] += 1; d = a[0]; }
          const n = a.reduce((s, c) => s + Math.abs(c), 0), y = x.map((t, i) => t - (d / n) * Math.sign(a[i]));
          return {
            q: R`In $(\R^3,\|\cdot\|_\infty)$ find the distance from $(${x.join(",")})$ to the plane $${f.lc(a, ["x", "y", "z"])}=0$.`, a: f.fr(Math.abs(d), n), v: Math.abs(a.reduce((s, c, i) => s + c * y[i], 0)) < 1e-9 ? Math.max(...y.map((t, i) => Math.abs(t - x[i]))) : NaN,
            hint: R`$d(x,\ker g)=|g(x)|/\|g\|$, with $\|g\|$ the dual norm of $\|\cdot\|_\infty$.`,
            why: [R`Let $g=${f.lc(a, ["x", "y", "z"])}$. At the point, $g=${d}$.`, R`The dual of $\|\cdot\|_\infty$ is $\|\cdot\|_1$, so $\|g\|=${a.map(Math.abs).join("+")}=${n}$.`, R`The distance is $\frac{${Math.abs(d)}}{${n}}${f.gcd(d, n) > 1 ? "=" + f.frac(Math.abs(d), n) : ""}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 5), s = Array.from({ length: k }, () => r.int(-4, 6)), t = s.reduce((a, b) => a + b, 0);
          return {
            lv: 2, q: R`A **Banach limit** is $L\in(\ell^\infty)^*$ with $\|L\|=1$, $L(x)=\lim x_n$ for convergent $x$, and $L(x_1,x_2,\dots)=L(x_2,x_3,\dots)$. Find $L(x)$ for the sequence of period ${k} that repeats $${s.join(",\\ ")}$.`, a: f.fr(t, k), v: t / k,
            hint: R`Add up the ${k} shifts of $x$.`,
            why: [R`The ${k} shifts of $x$ all have the same value under $L$.`, R`Their sum is the constant sequence ${"$" + s.join("+").replace(/\+-/g, "-") + "=" + t + "$"}, and $L$ of a constant sequence is that constant.`, R`So $${k}L(x)=${t}$ and $L(x)=${f.frac(t, k)}$.`],
          };
        },
        (r) => {
          const C = r.pick([
            ["c_0", R`$\ell^1$`, [R`$\ell^\infty$`, R`$c_0$`, R`$\ell^1\oplus c_0$`], R`$\Lambda$ is determined by $a_n=\Lambda e_n$, because finite sequences are dense in $c_0$. Testing on sign vectors gives $\sum|a_n|=\|\Lambda\|$.`],
            [R`\ell^1`, R`$\ell^\infty$`, [R`$c_0$`, R`$\ell^1$`, R`The sequences of bounded variation`], R`$|\Lambda e_n|\le\|\Lambda\|$ gives a bounded sequence, and every bounded sequence defines a functional.`],
            [R`\ell^3`, R`$\ell^{3/2}$`, [R`$\ell^3$`, R`$\ell^{2/3}$`, R`$\ell^{4/3}$`], R`$\frac13+\frac1q=1$ gives $q=\frac32$.`],
            [R`\ell^{4/3}`, R`$\ell^4$`, [R`$\ell^{3/4}$`, R`$\ell^3$`, R`$\ell^{4/3}$`], R`$\frac34+\frac1q=1$ gives $q=4$.`],
            [R`C([0,1])`, R`Finite signed Borel measures on $[0,1]$`, [R`$L^1([0,1])$`, R`Continuous functions on $[0,1]$`, R`Bounded Borel functions on $[0,1]$`], R`This is the Riesz-Markov theorem. Point evaluations are functionals with no $L^1$ density.`],
            [R`L^1([0,1])`, R`$L^\infty([0,1])$`, [R`$C([0,1])$`, R`$L^1([0,1])$`, R`Finite signed Borel measures on $[0,1]$`], R`Lebesgue measure is $\sigma$-finite, so every functional is $f\mapsto\int fg$ with $g\in L^\infty$.`],
            ["c", R`$\ell^1$ (with one extra coordinate for the limit)`, [R`$\ell^\infty$`, R`$c_0$`, R`$c$`], R`$c$ is the convergent sequences. $\Lambda x=b\lim x_n+\sum a_nx_n$ with $|b|+\sum|a_n|=\|\Lambda\|$.`],
          ]);
          return { q: R`Which space is isometrically the (real) dual of $${C[0]}$?`, mc: [C[1], ...C[2]], hint: R`Find the natural pairing and see which sequences or functions give bounded functionals.`, why: [C[3]] };
        },
        {
          lv: 2, q: R`Which statements are true for Banach spaces?`,
          multi: [[R`If $X^*$ is separable then $X$ is separable`, true], [R`A closed subspace of a reflexive space is reflexive`, true], [R`If $f(x)=f(y)$ for all $f\in X^*$ then $x=y$`, true], [R`If $X$ is separable then $X^*$ is separable`, false], [R`$c_0$ is reflexive`, false]],
          hint: R`The chain $c_0,\ \ell^1,\ \ell^\infty$ of successive duals settles several of these.`,
          why: [R`$\ell^1$ is separable, but $(\ell^1)^*=\ell^\infty$ is not.`, R`$c_0^{**}=\ell^\infty\ne c_0$, so $c_0$ is not reflexive.`, R`That $X^*$ separates points is Hahn-Banach applied to $x-y$: if $x\ne y$, some $f$ has $f(x-y)=\|x-y\|\ne0$.`],
        },
        {
          lv: 3, q: R`Order the proof of Hahn-Banach for real $X$ with $f\le p$ on $M$.`,
          order: [R`For $u,w\in M$ and $z\notin M$: $f(u)+f(w)\le p(u+w)\le p(u-z)+p(w+z)$.`, R`So $\sup_u[f(u)-p(u-z)]\le\inf_w[p(w+z)-f(w)]$. Choose $\alpha$ between them.`, R`With this $\alpha$, define $g(m+tz)=f(m)+t\alpha$. Scaling by $|t|$ shows $g\le p$ on $M\oplus\R z$.`, R`This shows that any extension with proper domain extends further. Order all dominated extensions by inclusion; unions bound chains, so Zorn gives a maximal one.`, R`The domain of the maximal extension is $X$, since otherwise it would extend by one more dimension.`],
          hint: R`First extend by one dimension. The value at $z$ must be squeezed between two bounds.`,
          why: [R`The sublinearity inequality is exactly what makes the admissible interval for $\alpha$ nonempty.`, R`Zorn's lemma is needed only to pass from "one more dimension" to the whole space.`],
        },
        {
          lv: 3, q: R`Let $M$ be a closed subspace of a normed space $X$ and $x_0\notin M$, with $d=d(x_0,M)$. Prove there is $F\in X^*$ with $F|_M=0$, $\|F\|=1$ and $F(x_0)=d$.`,
          proof: {
            model: [R`Since $M$ is closed and $x_0\notin M$, $d>0$. On $N=M\oplus\operatorname{span}(x_0)$ define $g(m+tx_0)=td$. It is well defined, linear, zero on $M$, and $g(x_0)=d$.`, R`**$\|g\|\le1$:** for $t\ne0$, $\|m+tx_0\|=|t|\,\|x_0-(-m/t)\|\ge|t|d=|g(m+tx_0)|$.`, R`**$\|g\|\ge1$:** choose $m_n\in M$ with $\|x_0-m_n\|\to d$. Then $\frac{g(x_0-m_n)}{\|x_0-m_n\|}=\frac d{\|x_0-m_n\|}\to1$.`, R`By Hahn-Banach $g$ extends to $F\in X^*$ with $\|F\|=\|g\|=1$. It still vanishes on $M$ and has $F(x_0)=d$.`],
            rubric: [R`Noted $d>0$ because $M$ is closed`, R`Defined $g$ on $M\oplus\operatorname{span}(x_0)$ correctly`, R`Proved $\|g\|\le1$ from the definition of $d$`, R`Proved $\|g\|\ge1$ with a minimising sequence`, R`Extended by Hahn-Banach without increasing the norm`],
          },
        },
      ],
    },

    baire: {
      guide: {
        ideas: [
          R`**Baire.** In a complete metric space, a countable intersection of dense open sets is dense. So a nonempty complete space is not a countable union of nowhere dense sets.`,
          R`**Uniform boundedness.** Let $X$ be Banach, $Y$ normed and $T_\alpha\in B(X,Y)$. If $\sup_\alpha\|T_\alpha x\|<\infty$ for each $x$, then $\sup_\alpha\|T_\alpha\|<\infty$.`,
          R`**Open mapping.** If $X,Y$ are Banach and $T\in B(X,Y)$ is onto, then $T$ is open. If $T$ is also injective, $T^{-1}$ is bounded.`,
          R`**Closed graph.** If $X,Y$ are Banach, $T:X\to Y$ is linear, and $x_n\to x,\ Tx_n\to y$ always imply $y=Tx$, then $T$ is bounded.`,
        ],
        approach: [
          R`To show a "bad" object exists, show that the good ones form a meagre set. Or find functionals with $\|\Lambda_n\|\to\infty$ and use uniform boundedness.`,
          R`To show $T$ is bounded, use the closed graph theorem: you may assume that $Tx_n$ converges, and only have to identify the limit.`,
          R`To show two complete norms are equivalent, bound one by the other and apply the open mapping theorem to the identity.`,
          R`Check completeness of the right space: the domain for uniform boundedness, and both spaces for open mapping and closed graph.`,
        ],
        ex: {
          q: R`Suppose $\sum a_nb_n$ converges for every $b\in c_0$. Show $a\in\ell^1$.`,
          s: [R`Let $\Lambda_Nb=\sum_{n\le N}a_nb_n$ on $c_0$. Then $\|\Lambda_N\|=\sum_{n\le N}|a_n|$.`, R`For each $b$ the partial sums converge, so $\sup_N|\Lambda_Nb|<\infty$.`, R`$c_0$ is Banach, so uniform boundedness gives $\sup_N\sum_{n\le N}|a_n|<\infty$.`],
          a: R`$\sum|a_n|<\infty$`,
        },
        traps: [
          R`Meagre does not mean null. There are meagre sets of full measure, and null sets with meagre complement.`,
          R`Uniform boundedness fails on incomplete domains. On finitely supported sequences, $T_nx=nx_n$ is pointwise bounded but $\|T_n\|=n$.`,
          R`"Closed graph" is weaker than continuity. You are *given* that $Tx_n$ converges.`,
        ],
        fig: fig.draw(330, 120, [P.ellipse(80, 60, 62, 42, { c: 1, fill: true }), P.circle(80, 60, 18, { c: 1 }), P.text(80, 60, "0", {}), P.text(80, 112, "unit ball of X", { size: 12 }), P.arrow(152, 60, 196, 60, { label: "T", c: 2 }), P.poly([[215, 40], [250, 14], [305, 34], [310, 78], [262, 104], [222, 84]], { c: 3, fill: true }), P.circle(262, 58, 20, { c: 2, dash: true }), P.text(262, 58, "δB", { size: 12 }), P.text(262, 114, "T(ball) ⊃ δB", { size: 12 })], "Open mapping theorem"),
        figcap: R`Open mapping: if $T$ is onto, the image of the unit ball contains a ball around $0$.`,
      },
      qs: [
        (r) => {
          const C = r.pick([
            [R`$\Q$ in $\R$`, 0, R`It is a countable union of points, and points are nowhere dense.`],
            [R`$\R\setminus\Q$ in $\R$`, 1, R`Its complement $\Q$ is a countable union of nowhere dense points.`],
            [R`a fat Cantor set (measure $\frac12$) in $\R$`, 0, R`It is closed with empty interior, so it is nowhere dense, whatever its measure.`],
            [R`$[0,1]$ in $\R$`, 2, R`It contains an interval, so it is not meagre. Its complement also contains an interval, so it is not residual.`],
            [R`$\bigcap_k\bigcup_n(q_n-2^{-n-k},\,q_n+2^{-n-k})$ in $\R$, with $(q_n)$ listing $\Q$`, 1, R`It is a countable intersection of dense open sets. It is also a null set, so residual and full measure are unrelated.`],
            [R`$\{f\in C[0,1]:f\text{ is differentiable at some point of }(0,1)\}$ in $C[0,1]$`, 0, R`Such $f$ lie in the sets $\{f:\exists x\ \forall y,\ |f(x)-f(y)|\le n|x-y|\}$, which are closed with empty interior. So most continuous functions are nowhere differentiable.`],
            [R`$\ell^1$ as a subset of $\ell^2$`, 0, R`$\ell^1=\bigcup_n\{x:\|x\|_1\le n\}$, and each of these is closed in $\ell^2$ with empty interior.`],
            [R`the polynomials in $C[0,1]$`, 0, R`Polynomials of degree at most $n$ form a proper finite-dimensional subspace, which is closed with empty interior. Take the union over $n$.`],
          ]);
          return { q: R`What kind of set is ${C[0]}?`, mc: [R`Meagre (first category)`, R`Residual (its complement is meagre)`, R`Neither`], keep: true, ans: C[1], hint: R`Try to write the set, or its complement, as a countable union of closed sets with empty interior.`, why: [C[2]] };
        },
        (r) => {
          const a = r.nz(-7, 7), b = r.nz(-7, 7), c = r.nz(-7, 7), t = r.pick([2, 3, 4]);
          return {
            q: R`Find the norm of $\Lambda f=${f.lc([a, b], [R`f(0)`, R`f(\frac1{${t}})`])}${c < 0 ? "-" : "+"}${c1(Math.abs(c))}\displaystyle\int_0^1f(x)\,dx$ on $C[0,1]$.`, a: Math.abs(a) + Math.abs(b) + Math.abs(c),
            v: Math.max(...[-1, 1].flatMap((i) => [-1, 1].flatMap((j) => [-1, 1].map((k) => a * i + b * j + c * k)))),
            hint: R`Which measure represents $\Lambda$? The norm is its total variation.`,
            why: [R`$\Lambda$ is integration against $${f.lc([a, b], [R`\delta_0`, R`\delta_{1/${t}}`])}${c < 0 ? "-" : "+"}${c1(Math.abs(c))}\,dx$.`, R`These pieces live on disjoint sets, so the total variation adds: $${Math.abs(a)}+${Math.abs(b)}+${Math.abs(c)}=${Math.abs(a) + Math.abs(b) + Math.abs(c)}$.`, R`A continuous $f$ with $|f|\le1$ can match each sign except on short intervals near the two points, so the sup is this value.`],
          };
        },
        {
          lv: 2, q: R`Partial sums of the Fourier series at $0$ are functionals $\Lambda_nf=S_nf(0)$ on periodic $C(\mathbb T)$, with $\|\Lambda_n\|=\frac1{2\pi}\int|D_n|\ge c\ln n$. What follows from uniform boundedness?`,
          mc: [R`There is a continuous $f$ with $\sup_n|S_nf(0)|=\infty$`, R`$S_nf(0)$ diverges for every nonconstant continuous $f$`, R`$S_nf(0)\to f(0)$ for every continuous $f$`, R`There is a continuous $f$ whose Fourier series diverges at every point`],
          hint: R`State the contrapositive: if the norms are unbounded, then...`,
          why: [R`$C(\mathbb T)$ is complete. If $\sup_n|\Lambda_nf|<\infty$ held for each $f$, the norms would be bounded, and they grow like $\ln n$. So some $f$ has unbounded partial sums at $0$.`, R`It is not all $f$: for $C^1$ functions the series converges. And divergence at every point is false for continuous functions, by Carleson's theorem.`],
        },
        {
          lv: 2, q: R`Let $X$ be the finitely supported sequences with the sup norm and $T_nx=nx_n$. "So $\sup_n\|T_n\|<\infty$." Which step fails?`,
          mc: [R`Each $T_n$ is a bounded functional`, R`For each $x\in X$, $T_nx=0$ once $n$ is past the support of $x$`, R`So $\sup_n|T_nx|<\infty$ for each $x$`, R`By the uniform boundedness principle $\sup_n\|T_n\|<\infty$`], keep: true, ans: 3,
          hint: R`Compute $\|T_n\|$ directly, then check the hypotheses of the theorem.`,
          why: [R`$T_ne_n=n$, so $\|T_n\|=n$ and the conclusion is false.`, R`The pointwise bounds are correct. The theorem requires a complete domain, and $X$ is not complete: it is dense in $c_0$ and not equal to it.`],
        },
        {
          lv: 2, q: R`The identity map $(C[0,1],\|\cdot\|_\infty)\to(C[0,1],\|\cdot\|_1)$ is a continuous linear bijection. Why does the open mapping theorem not give a bounded inverse?`,
          mc: [R`The target space is not complete`, R`The domain is not complete`, R`The map is not onto`, R`The graph of the map is not closed`],
          hint: R`One of the two norms makes $C[0,1]$ incomplete.`,
          why: [R`$C[0,1]$ is not complete in the $L^1$ norm, so the theorem does not apply.`, R`The inverse really is unbounded: $\|x^n\|_\infty=1$ while $\|x^n\|_1=\frac1{n+1}$.`],
        },
        {
          lv: 2, q: R`Let $X,Y$ be Banach spaces. Which statements are true?`,
          multi: [[R`If $T_n\in B(X,Y)$ and $T_nx\to Tx$ for every $x$, then $T\in B(X,Y)$`, true], [R`If $T\in B(X,Y)$ is injective with closed range, then $\|Tx\|\ge c\|x\|$ for some $c>0$`, true], [R`If two complete norms on $X$ satisfy $\|x\|_a\le C\|x\|_b$, they are equivalent`, true], [R`If $T_nx\to Tx$ for every $x$, then $\|T_n-T\|\to0$`, false], [R`Every injective $T\in B(X,Y)$ has closed range`, false]],
          hint: R`Use projections onto the first $n$ coordinates of $\ell^2$, and a diagonal operator with entries $\frac1n$.`,
          why: [R`Pointwise limits: uniform boundedness gives $\|Tx\|\le\sup\|T_n\|\,\|x\|$.`, R`Closed range: $T:X\to\operatorname{ran}T$ is a bijection of Banach spaces, so its inverse is bounded. Two norms: the same for the identity map.`, R`The projections onto the first $n$ coordinates of $\ell^2$ tend to $I$ pointwise, but $\|P_n-I\|=1$.`, R`$e_n\mapsto\frac1ne_n$ is injective with dense, proper range.`],
        },
        {
          lv: 2, q: R`Order the proof of the uniform boundedness principle.`,
          order: [R`Let $E_n=\{x\in X:\|T_\alpha x\|\le n\text{ for all }\alpha\}$. Each is closed, and $X=\bigcup E_n$ by pointwise boundedness.`, R`By Baire, one of these closed sets $E_N$ contains a closed ball $\overline B(x_0,r)$ with $r>0$.`, R`For $\|x\|\le r$ both $x_0+x$ and $x_0$ are in that ball, so $\|T_\alpha x\|\le\|T_\alpha(x_0+x)\|+\|T_\alpha x_0\|\le2N$.`, R`Rescaling this bound, $\|T_\alpha\|\le\frac{2N}r$ for every $\alpha$.`],
          hint: R`Baire needs a countable family of closed sets that fills $X$.`,
          why: [R`Continuity of each $T_\alpha$ makes $E_n$ closed, and completeness of $X$ allows Baire.`, R`The third step moves a bound near $x_0$ to a bound near $0$ by linearity.`],
        },
        {
          lv: 3, q: R`(Hellinger-Toeplitz) Let $A:H\to H$ be linear, defined on the whole Hilbert space, with $\langle Ax,y\rangle=\langle x,Ay\rangle$ for all $x,y$. Prove $A$ is bounded.`,
          proof: {
            model: [R`We check that the graph of $A$ is closed. Suppose $x_n\to x$ and $Ax_n\to z$.`, R`For every $y\in H$, $\langle z,y\rangle=\lim\langle Ax_n,y\rangle=\lim\langle x_n,Ay\rangle$, by symmetry.`, R`By continuity of the inner product this limit is $\langle x,Ay\rangle=\langle Ax,y\rangle$.`, R`So $\langle z-Ax,y\rangle=0$ for all $y$, and $z=Ax$.`, R`$H$ is complete and $A$ is everywhere defined with closed graph, so the closed graph theorem says $A$ is bounded.`],
            rubric: [R`Set up the closed graph condition, assuming both $x_n$ and $Ax_n$ converge`, R`Moved $A$ to the other side by symmetry`, R`Identified $z=Ax$`, R`Cited the closed graph theorem with its hypotheses`],
          },
        },
        {
          lv: 3, q: R`Prove that an infinite-dimensional Banach space has no countable Hamel (algebraic) basis.`,
          proof: {
            model: [R`Suppose $(v_n)_{n\ge1}$ is a Hamel basis of the Banach space $X$, and let $M_n=\operatorname{span}(v_1,\dots,v_n)$.`, R`Every vector is a finite combination, so $X=\bigcup_nM_n$.`, R`Each $M_n$ is finite dimensional, so it is closed in $X$.`, R`Each $M_n$ has empty interior: if it contained a ball $B(x,r)$, it would contain $B(0,r)$ by subtracting $x\in M_n$, and then all of $X$ by scaling. But $\dim X=\infty$.`, R`So $X$ is a countable union of nowhere dense sets, which contradicts Baire's theorem because $X$ is complete.`],
            rubric: [R`Wrote $X$ as a countable union of finite-dimensional subspaces`, R`Stated that finite-dimensional subspaces are closed`, R`Proved that a proper subspace has empty interior`, R`Applied Baire using completeness`],
          },
        },
      ],
    },

    weak: {
      guide: {
        ideas: [
          R`$x_n\rightharpoonup x$ **weakly** in $X$ if $f(x_n)\to f(x)$ for all $f\in X^*$. $f_n\to f$ **weak-star** in $X^*$ if $f_n(x)\to f(x)$ for all $x\in X$.`,
          R`Weakly convergent sequences are bounded, and $\|x\|\le\liminf\|x_n\|$. The same holds for weak-star convergence when $X$ is Banach.`,
          R`**Banach-Alaoglu.** The closed unit ball of $X^*$ is weak-star compact. If $X$ is separable, every bounded sequence in $X^*$ has a weak-star convergent subsequence.`,
          R`In a reflexive space, every bounded sequence has a weakly convergent subsequence. Conversely, if the closed unit ball is weakly compact then $X$ is reflexive.`,
          R`**Mazur.** A convex set has the same norm closure and weak closure. So if $x_n\rightharpoonup x$, some convex combinations of the $x_n$ converge to $x$ in norm.`,
        ],
        approach: [
          R`For a bounded sequence, test weak convergence only on a dense set of functionals: basis vectors, indicators of intervals, or $C_c^\infty$.`,
          R`Oscillation: if $g$ is bounded with period $1$, then $g(nx)\rightharpoonup\int_0^1g$ in $L^p$ for $p<\infty$. To find the limit of a nonlinear expression, average that expression.`,
          R`Name the mechanism that blocks strong convergence: oscillation ($\sin nx$), concentration ($\sqrt n1_{(0,1/n)}$) or escape ($e_n$).`,
          R`To upgrade weak to strong in a Hilbert space, check $\|x_n\|\to\|x\|$.`,
        ],
        ex: {
          q: R`In $L^2[0,1]$ find the weak limit of $\sin(2\pi nx)$ and of its square.`,
          s: [R`By Riemann-Lebesgue, $\int_a^b\sin(2\pi nx)dx\to0$, so $\sin(2\pi nx)\rightharpoonup0$.`, R`$\sin^2(2\pi nx)=\frac12-\frac12\cos(4\pi nx)\rightharpoonup\frac12$.`, R`So the weak limit of the squares is not the square of the weak limit.`],
          a: R`$0$ and $\frac12$`,
        },
        traps: [
          R`Weak limits do not pass through nonlinear functions, or through the product of two weakly convergent sequences.`,
          R`Weak-star compactness of the ball lives in a dual space. The ball of $c_0$ or of $L^1[0,1]$ is not weakly compact.`,
          R`In infinite dimensions the weak topology is not metrizable on the whole space, so sequences do not describe it completely.`,
        ],
        fig: fig.plot({ x: [0, 1], y: [-0.2, 2.2], step: [0.25, 1], h: 190, fns: [{ f: (x) => 1 + Math.sin(2 * Math.PI * 3 * x), c: 1 }, { f: (x) => 1 + Math.sin(2 * Math.PI * 14 * x), c: 3 }, { f: () => 1, c: 2, dash: true }], alt: "Oscillations converge weakly to their mean" }),
        figcap: R`$1+\sin(2\pi nx)\rightharpoonup1$. The graphs never settle, but every local average does.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-6, 6), b = r.int(1, 8);
          return {
            q: R`In $L^2[0,1]$ let $f_n(x)=${a}+${c1(b)}\sin(2\pi nx)$. Find its weak limit (a constant) and $\lim\|f_n\|_2^2$.`, a: [a, f.fr(2 * a * a + b * b, 2)], labels: [R`\text{weak limit}`, R`\lim\|f_n\|^2`],
            v: [num.int((x) => a + b * Math.sin(2 * Math.PI * 50 * x), 0, 1), num.int((x) => (a + b * Math.sin(2 * Math.PI * 50 * x)) ** 2, 0, 1)],
            hint: R`$\sin(2\pi nx)\rightharpoonup0$ while $\sin^2(2\pi nx)$ has average $\frac12$.`,
            why: [R`$\sin(2\pi nx)\rightharpoonup0$, so the weak limit is ${"$" + a + "$"}.`, R`$\int_0^1f_n^2=${a * a}+${b * b}\cdot\frac12=${f.frac(2 * a * a + b * b, 2)}$, because the cross term integrates to $0$.`, R`The norm of the limit squared is ${a * a}, which is strictly smaller. So the convergence is not strong.`],
          };
        },
        (r) => {
          const k = r.int(1, 8), [nm, av, g] = r.pick([[R`|\sin(n\pi x)|`, "2/pi", (u) => Math.abs(Math.sin(u))], [R`\sin^2(n\pi x)`, "1/2", (u) => Math.sin(u) ** 2], [R`\sin^4(n\pi x)`, "3/8", (u) => Math.sin(u) ** 4]]), an = av === "2/pi" ? `2/(${k + 1}pi)` : av === "1/2" ? f.fr(1, 2 * k + 2) : f.fr(3, 8 * k + 8);
          return {
            q: R`Evaluate $\displaystyle\lim_{n\to\infty}\int_0^1x^{${k}}${nm}\,dx$.`.replace("x^{1}", "x"), a: an, v: num.int((x) => x ** k * g(1000 * Math.PI * x), 0, 1, 8000),
            hint: R`The oscillating factor converges weakly to its average over one period.`,
            why: [R`$${nm}$ is $g(nx)$ with $g$ periodic, so it converges weakly in $L^2$ to the mean of $g$, which is $${MQ.tex(av)}$.`, R`$x^{${k}}\in L^2[0,1]$ is a fixed test function, so the limit is $${MQ.tex(av)}\int_0^1x^{${k}}dx$.`, R`This equals $${MQ.tex(av)}\cdot\frac1{${k + 1}}=${MQ.tex(an)}$.`],
          };
        },
        (r) => {
          const p = r.int(2, 4), k = r.int(2, p === 2 ? 12 : p === 3 ? 6 : 4), N = k ** p;
          return {
            q: R`In $\ell^{${p}}$, $e_n\rightharpoonup0$ although $\|e_n\|=1$. Find the norm of the convex combination $\frac1{${N}}(e_1+\dots+e_{${N}})$.`, a: f.fr(1, k ** (p - 1)), v: (N * (1 / N) ** p) ** (1 / p),
            why: [R`There are ${N} coordinates equal to $\frac1{${N}}$, so $\|\cdot\|_{${p}}^{${p}}=${N}\cdot${N}^{-${p}}$.`, R`The norm is $${N}^{\frac1{${p}}-1}=\frac{${k}}{${N}}=\frac1{${k ** (p - 1)}}$.`, R`These averages tend to $0$ in norm as Mazur's theorem predicts. In $\ell^1$ they would keep norm $1$.`],
          };
        },
        {
          lv: 2, q: R`In which senses does the sequence of unit vectors $e_n$ converge to $0$?`,
          multi: [[R`Weakly in $\ell^2$`, true], [R`Weakly in $c_0$`, true], [R`Weak-star in $\ell^1=c_0^*$`, true], [R`Weakly in $\ell^1$`, false], [R`In norm in $\ell^4$`, false]],
          hint: R`Pair $e_n$ with an element $y$ of the relevant dual or predual. You get $y_n$.`,
          why: [R`$\langle e_n,y\rangle=y_n$. This tends to $0$ for $y\in\ell^2$, for $y\in\ell^1=c_0^*$, and for $y\in c_0$.`, R`For weak convergence in $\ell^1$ we may take $y=(1,1,1,\dots)\in\ell^\infty$, and then $y_n=1$ for all $n$.`, R`The norms are always $1$, so there is no norm convergence.`],
        },
        {
          lv: 2, q: R`"Every bounded sequence in $c_0$ has a weakly convergent subsequence." Which step fails, for $\|x_n\|_\infty\le1$?`,
          mc: [R`$c_0^*=\ell^1$, which is separable`, R`View $x_n$ in $(\ell^1)^*=\ell^\infty$. By Banach-Alaoglu a subsequence converges weak-star to some $x\in\ell^\infty$`, R`So $\langle x_{n_k},y\rangle\to\langle x,y\rangle$ for every $y\in\ell^1$`, R`$x\in c_0$, since $x$ is a limit of elements of $c_0$`], keep: true, ans: 3,
          hint: R`Try $x_n=e_1+\dots+e_n$.`,
          why: [R`The first three steps are right: the sequence converges in the weak-star topology of $\ell^\infty$.`, R`$c_0$ is norm closed in $\ell^\infty$ but not weak-star closed. With $x_n=e_1+\dots+e_n$ the limit is $(1,1,1,\dots)\notin c_0$.`, R`This is the failure of reflexivity of $c_0$.`],
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`If $x_n\rightharpoonup x$ in a Banach space, then $\sup\|x_n\|<\infty$`, true], [R`In a Hilbert space, if $x_n\to x$ in norm and $y_n\rightharpoonup y$, then $\langle x_n,y_n\rangle\to\langle x,y\rangle$`, true], [R`$\delta_{1/n}\to\delta_0$ weak-star in $C[0,1]^*$, though $\|\delta_{1/n}-\delta_0\|=2$`, true], [R`If $x_n\rightharpoonup x$ and $y_n\rightharpoonup y$ in a Hilbert space, then $\langle x_n,y_n\rangle\to\langle x,y\rangle$`, false], [R`If $x_n\rightharpoonup x$, then $\|x_n\|\to\|x\|$`, false]],
          hint: R`Try $x_n=y_n=e_n$ for two weakly convergent sequences.`,
          why: [R`Boundedness: apply uniform boundedness to the $x_n$ as functionals on $X^*$.`, R`If $x_n\to x$ in norm: $|\langle x_n-x,y_n\rangle|\le\|x_n-x\|\sup\|y_n\|\to0$.`, R`For $\delta_{1/n}$: $f(\frac1n)\to f(0)$ for continuous $f$, and an $f$ with $f(\frac1n)=1,\ f(0)=-1$ gives distance $2$.`, R`$x_n=y_n=e_n\rightharpoonup0$, but $\langle e_n,e_n\rangle=1$ and $\|e_n\|=1$.`],
        },
        {
          lv: 3, q: R`Let $X$ be separable and $\|f_n\|\le1$ in $X^*$. Order the proof that a subsequence converges weak-star.`,
          order: [R`Let $(x_k)$ be dense in $X$. For each $k$ the scalars $(f_n(x_k))_n$ are bounded by $\|x_k\|$.`, R`So a diagonal argument gives one subsequence $g_j=f_{n_j}$ along which $g_j(x_k)$ converges for every $k$.`, R`For any $x$, choose $x_k$ near $x$: $|g_i(x)-g_j(x)|\le2\|x-x_k\|+|g_i(x_k)-g_j(x_k)|$, so $(g_j(x))$ is Cauchy.`, R`Define $f(x)=\lim_jg_j(x)$, which exists by the previous step. It is linear.`, R`This $f$ satisfies $|f(x)|\le\|x\|$, so $f\in X^*$ and $g_j\to f$ weak-star.`],
          hint: R`Get convergence on a countable dense set first.`,
          why: [R`The uniform bound $\|f_n\|\le1$ is what carries convergence from the dense set to all of $X$.`, R`Without separability, the ball is still weak-star compact, but a subsequence may not exist: take coordinate functionals on $\ell^\infty$.`],
        },
        {
          lv: 3, q: R`Let $x_n\rightharpoonup x$ in a Hilbert space. Prove (a) $\|x\|\le\liminf\|x_n\|$, and (b) if also $\|x_n\|\to\|x\|$, then $\|x_n-x\|\to0$.`,
          proof: {
            model: [R`(a) If $x=0$ there is nothing to prove. Otherwise $\langle x_n,x\rangle\to\langle x,x\rangle=\|x\|^2$ by weak convergence.`, R`By Cauchy-Schwarz $|\langle x_n,x\rangle|\le\|x_n\|\|x\|$. Taking $\liminf$, $\|x\|^2\le\|x\|\liminf\|x_n\|$. Divide by $\|x\|$.`, R`(b) Expand: $\|x_n-x\|^2=\|x_n\|^2-2\operatorname{Re}\langle x_n,x\rangle+\|x\|^2$.`, R`The first term tends to $\|x\|^2$ by assumption, and the middle one to $-2\|x\|^2$ by weak convergence.`, R`So $\|x_n-x\|^2\to\|x\|^2-2\|x\|^2+\|x\|^2=0$.`],
            rubric: [R`Tested weak convergence against $x$ itself`, R`Used Cauchy-Schwarz and $\liminf$ correctly in (a)`, R`Expanded $\|x_n-x\|^2$ with the real part of the cross term`, R`Used both hypotheses in (b)`],
          },
        },
      ],
    },

    compactop: {
      guide: {
        ideas: [
          R`$K\in B(X,Y)$ is **compact** if bounded sequences $(x_n)$ give $(Kx_n)$ a convergent subsequence. Compact operators form a norm-closed two-sided ideal, and $K$ is compact iff $K^*$ is (for Banach $X,Y$).`,
          R`Finite-rank operators are compact. On a Hilbert space every compact operator is a norm limit of finite-rank ones. If $k\in L^2(X\times X)$, the integral operator with kernel $k$ is **Hilbert-Schmidt**: compact, with $\|K\|\le\|k\|_{L^2}$.`,
          R`**Riesz-Schauder.** If $K$ is compact on a Banach space, every nonzero $\lambda\in\sigma(K)$ is an eigenvalue with finite-dimensional eigenspace, and only $0$ can be a limit of eigenvalues.`,
          R`**Fredholm alternative.** For compact $K$ and $\lambda\ne0$: either $(\lambda-K)x=y$ has a unique solution for every $y$, or $(\lambda-K)x=0$ has a nonzero solution. In the second case solvability needs $y\perp\ker(\overline\lambda-K^*)$ (Hilbert space form).`,
        ],
        approach: [
          R`To prove compactness: approximate by finite rank, use Arzela-Ascoli, or show an $L^2$ kernel.`,
          R`To disprove it: find a bounded sequence (orthonormal, moving bumps) whose images stay a fixed distance apart.`,
          R`For a separable kernel $k(x,y)=\sum a_i(x)b_i(y)$, every eigenfunction with $\lambda\ne0$ lies in $\spn(a_i)$. Reduce to a matrix.`,
          R`For $f=\lambda Kf+g$: find the exceptional $\lambda$ first, then at those values test $g$ against the null space of the adjoint equation.`,
        ],
        ex: {
          q: R`Find the nonzero eigenvalue of $Kf(x)=\int_0^1xy\,f(y)\,dy$ on $L^2[0,1]$.`,
          s: [R`$Kf=x\int_0^1yf(y)dy$ is a multiple of $x$, so an eigenfunction with $\lambda\ne0$ is $x$.`, R`$Kx=x\int_0^1y^2dy=\frac13x$.`],
          a: R`$\lambda=\frac13$. Everything orthogonal to $x$ is sent to $0$.`,
        },
        traps: [
          R`In infinite dimensions $0\in\sigma(K)$ for every compact $K$, even when $0$ is not an eigenvalue.`,
          R`The Fredholm alternative is about $\lambda-K$ with $\lambda\ne0$. It says nothing about $Kx=y$.`,
          R`The identity on an infinite-dimensional space is not compact, so a compact $K$ never has a bounded inverse there.`,
        ],
        fig: fig.plot({ x: [-0.3, 1.2], y: [-0.5, 0.5], h: 120, step: [0.5, 1], pts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20].map((n) => [1 / n, 0, "", { c: 2, r: 4 }]).concat([[0, 0, "0", { c: 1, dx: -9, dy: -12 }]]), alt: "Spectrum of a compact operator" }),
        figcap: R`The spectrum of $\diag(1,\frac12,\frac13,\dots)$: isolated eigenvalues accumulating only at $0$.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-5, 5), b = r.nz(-5, 5);
          return {
            q: R`Let $K$ be the integral operator on $L^2[0,1]$ with kernel $k(x,y)=${f.lc([a, b], ["x", "y"])}$. Find the square of its Hilbert-Schmidt norm, $\iint|k|^2$.`, a: f.fr(2 * (a * a + b * b) + 3 * a * b, 6), v: num.int((x) => num.int((y) => (a * x + b * y) ** 2, 0, 1, 10), 0, 1, 10),
            why: [R`$k^2=${c1(a * a)}x^2${f.sg(2 * a * b)}xy+${c1(b * b)}y^2$.`, R`$\iint x^2=\iint y^2=\frac13$ and $\iint xy=\frac14$.`, R`The total is $\frac{${a * a + b * b}}3${a * b < 0 ? "-" : "+"}\frac{${Math.abs(a * b)}}2=${f.frac(2 * (a * a + b * b) + 3 * a * b, 6)}$. Its square root bounds $\|K\|$.`],
          };
        },
        (r) => {
          const k = r.int(0, 6);
          return {
            q: R`Consider $f(x)=\lambda\displaystyle\int_0^1x\,y^{${k}}f(y)\,dy+(x-c)$. Find the one $\lambda$ for which the equation is not uniquely solvable, and the $c$ for which it is still solvable at that $\lambda$.`.replace("y^{0}", "").replace("y^{1}", "y"),
            a: [k + 2, f.fr(k + 1, k + 2)], labels: [R`\lambda`, "c"], v: [1 / num.int((y) => y ** (k + 1), 0, 1), num.int((y) => y ** (k + 1), 0, 1) / num.int((y) => y ** k, 0, 1)],
            hint: R`Put $m=\int_0^1y^{${k}}f(y)\,dy$. Multiply the equation by $x^{${k}}$ and integrate.`,
            why: [R`$f=\lambda mx+x-c$ with $m=\int_0^1y^{${k}}f$. Multiply by $x^{${k}}$ and integrate: $m=\frac{\lambda m}{${k + 2}}+\frac1{${k + 2}}-\frac c{${k + 1}}$.`, R`This determines $m$ unless $\lambda=${k + 2}$.`, R`At $\lambda=${k + 2}$ we need $\frac1{${k + 2}}=\frac c{${k + 1}}$, so $c=${f.frac(k + 1, k + 2)}$. That is the condition that $x-c$ is orthogonal to the adjoint null function $x^{${k}}$.`],
          };
        },
        (r) => {
          const c = r.nz(-9, 12), D = 9 + 3 * c + c * c, L = [1, -1].map((s) => (3 + c + s * Math.sqrt(D)) / 6);
          const [o, i] = f.sq(D), A = i === 1 ? [f.fr(3 + c + o, 6), f.fr(3 + c - o, 6)] : [`(${3 + c}+sqrt(${D}))/6`, `(${3 + c}-sqrt(${D}))/6`];
          return {
            lv: 2, q: R`Find the nonzero eigenvalues of $Kf(x)=\displaystyle\int_0^1(1${f.sg(c).replace(/ 1$/, " ")}xy)f(y)\,dy$ on $L^2[0,1]$.`, set: A,
            v: L.every((l) => { const b = 2 * (l - 1), g = (x) => 1 + b * x; return [0.2, 0.9].every((x) => Math.abs(num.int((y) => (1 + c * x * y) * g(y), 0, 1, 20) - l * g(x)) < 1e-8 * (1 + Math.abs(l * b))); }),
            hint: R`The range of $K$ is $\spn(1,x)$. Write the matrix of $K$ there.`,
            why: [R`$K1=1${f.sg(c)}\cdot\frac x2$ and $Kx=\frac12${f.sg(c)}\cdot\frac x3$.`, R`In the basis $1,x$ the matrix is $${f.mat([["1", R`\frac12`], [f.frac(c, 2), f.frac(c, 3)]])}$, with trace $${f.frac(3 + c, 3)}$ and determinant $${f.frac(c, 12)}$.`, R`$\lambda^2-\Big(${f.frac(3 + c, 3)}\Big)\lambda${c < 0 ? "-" : "+"}${f.frac(Math.abs(c), 12)}=0$ gives $\lambda=\frac{${3 + c}\pm\sqrt{${D}}}6$.`],
          };
        },
        (r) => {
          const L = r.int(1, 12);
          return {
            lv: 3, q: R`Find the operator norm of the Volterra operator $Vf(x)=\displaystyle\int_0^xf(t)\,dt$ on $L^2[0,${L}]$.`, a: `${2 * L}/pi`, v: (() => { const w = Math.PI / (2 * L); return Math.sqrt(num.int((x) => (Math.sin(w * x) / w) ** 2, 0, L) / num.int((x) => Math.cos(w * x) ** 2, 0, L)); })(),
            hint: R`$\|V\|^2$ is the largest eigenvalue of $V^*V$. Turn $V^*Vf=\mu f$ into a differential equation.`,
            why: [R`$V^*g(x)=\int_x^{${L}}g$. If $\mu f=V^*Vf$, then $\mu f'=-Vf$ and $\mu f''=-f$, with $f(${L})=0$ and $f'(0)=0$.`, R`So $f=\cos(\omega x)$ with $\mu=\omega^{-2}$ and $${c1(L)}\omega=\frac\pi2+k\pi$.`, R`The largest $\mu$ has $\omega=\frac\pi{${2 * L}}$, so $\|V\|=\frac1\omega=\frac{${2 * L}}\pi$. The spectrum of $V$ itself is only $\{0\}$.`],
          };
        },
        {
          lv: 2, q: R`Which operators are compact?`,
          multi: [[R`$e_n\mapsto\frac1{\ln(n+1)}e_n$ on $\ell^2$`, true], [R`The inclusion $C^1[0,1]\to C[0,1]$ (with $\|f\|_\infty+\|f'\|_\infty$ on the domain)`, true], [R`$Vf(x)=\int_0^xf$ on $L^2[0,1]$`, true], [R`$f(x)\mapsto xf(x)$ on $L^2[0,1]$`, false], [R`The right shift on $\ell^2$`, false]],
          hint: R`For the multiplication operator, take normalised bumps concentrating near $x=1$.`,
          why: [R`A diagonal operator is compact iff its entries tend to $0$, at any rate.`, R`The inclusion is compact by Arzela-Ascoli, since a bound on $f'$ gives equicontinuity. $V$ has the $L^2$ kernel $1_{y<x}$.`, R`Multiplication by $x$ is bounded below on functions supported in $[\frac12,1]$, an infinite-dimensional subspace, so it is not compact.`, R`The shift is an isometry: $\|Se_n-Se_m\|=\sqrt2$.`],
        },
        {
          lv: 2, q: R`Let $K$ be compact and injective on an infinite-dimensional Hilbert space $H$. "So $K$ is invertible." Which step fails?`,
          mc: [R`$\ker K=\{0\}$, so $0$ is not an eigenvalue of $K$`, R`Every point of $\sigma(K)$ is an eigenvalue, by Riesz-Schauder`, R`Hence $0\notin\sigma(K)$`, R`$0\notin\sigma(K)$ means $K$ has a bounded inverse`], keep: true, ans: 1,
          hint: R`Read the theorem again: which spectral points must be eigenvalues?`,
          why: [R`Riesz-Schauder covers only the **nonzero** points of the spectrum.`, R`If $K$ had a bounded inverse, $I=K^{-1}K$ would be compact, which is impossible in infinite dimensions. So $0\in\sigma(K)$ always.`, R`Example: $e_n\mapsto\frac1ne_n$ is injective, and its inverse is unbounded.`],
        },
        {
          lv: 2, q: R`Let $K_n$ be compact with $\|K_n-K\|\to0$ and $Y$ complete. Order the proof that $K:X\to Y$ is compact. $B$ is the unit ball of $X$.`,
          order: [R`Given $\varepsilon>0$, fix $n$ with $\|K_n-K\|<\frac\varepsilon3$.`, R`For this $n$, $K_n(B)$ is totally bounded, so choose $x_1,\dots,x_m\in B$ such that every $K_nx$ with $x\in B$ is within $\frac\varepsilon3$ of some $K_nx_i$.`, R`With these points, $\|Kx-Kx_i\|\le\|Kx-K_nx\|+\|K_nx-K_nx_i\|+\|K_nx_i-Kx_i\|<\varepsilon$.`, R`So $K(B)$ has a finite $\varepsilon$-net for every $\varepsilon$: it is totally bounded.`, R`$Y$ is complete, so this totally bounded set has compact closure and $K$ is compact.`],
          hint: R`Fix the approximation before choosing the net.`,
          why: [R`It is the usual $\varepsilon/3$ argument. Norm convergence is essential.`, R`Pointwise limits are not enough: projections onto the first $n$ coordinates converge pointwise to $I$, which is not compact.`],
        },
        {
          lv: 3, q: R`Let $K$ be a compact operator on a Hilbert space and $x_n\rightharpoonup x$. Prove $\|Kx_n-Kx\|\to0$.`,
          proof: {
            model: [R`For every $y$, $\langle Kx_n,y\rangle=\langle x_n,K^*y\rangle\to\langle x,K^*y\rangle=\langle Kx,y\rangle$. So $Kx_n\rightharpoonup Kx$.`, R`Suppose $\|Kx_n-Kx\|\not\to0$. Then there are $\varepsilon>0$ and a subsequence with $\|Kx_{n_k}-Kx\|\ge\varepsilon$ for all $k$.`, R`Weakly convergent sequences are bounded, so $(x_{n_k})$ is bounded. By compactness a further subsequence of $(Kx_{n_k})$ converges in norm to some $z$.`, R`Norm convergence implies weak convergence, and weak limits are unique, so $z=Kx$.`, R`Then $\|Kx_{n_k}-Kx\|\to0$ along that further subsequence, contradicting $\ge\varepsilon$.`],
            rubric: [R`Showed $Kx_n\rightharpoonup Kx$ using the adjoint (or that bounded maps are weakly continuous)`, R`Used that weakly convergent sequences are bounded`, R`Extracted a norm convergent subsequence by compactness`, R`Identified its limit as $Kx$ by uniqueness of weak limits`, R`Passed from subsequences to the full sequence`],
          },
        },
      ],
    },

    spectral: {
      guide: {
        ideas: [
          R`$\sigma(T)=\{\lambda:T-\lambda\text{ has no bounded inverse}\}$. On a nonzero complex Banach space it is nonempty and compact, and $r(T)=\max_{\sigma(T)}|\lambda|=\lim\|T^n\|^{1/n}\le\|T\|$.`,
          R`**Parts.** Point: $T-\lambda$ is not injective. Continuous: it is injective with dense range but not onto. Residual: it is injective with non-dense range.`,
          R`If $A=A^*$ is bounded, then $\sigma(A)\subset\R$, $\|A\|=r(A)=\sup_{\|x\|=1}|\langle Ax,x\rangle|$, and eigenvectors for different eigenvalues are orthogonal.`,
          R`**Compact self-adjoint.** There is an orthonormal basis of eigenvectors, with real eigenvalues. The nonzero ones have finite multiplicity and tend to $0$ if there are infinitely many.`,
          R`**Bounded self-adjoint.** $A$ is unitarily equivalent to multiplication by a real bounded function on some $L^2(\mu)$. So $g(A)$ makes sense for $g\in C(\sigma(A))$, $\sigma(g(A))=g(\sigma(A))$ and $\|g(A)\|=\max_{\sigma(A)}|g|$.`,
        ],
        approach: [
          R`Diagonalise: for multiplication by $g$, the spectrum is the essential range of $g$. Translation-invariant operators become multiplication after a Fourier transform.`,
          R`To classify $\lambda$: solve $(T-\lambda)x=0$ first. If there is only $0$, use $\overline{\operatorname{ran}(T-\lambda)}=\ker(T^*-\overline\lambda)^\perp$.`,
          R`For self-adjoint integral operators with Green's-function kernels, differentiate the eigenvalue equation twice to get an ODE with boundary conditions.`,
          R`For norms of polynomials in a self-adjoint $A$, maximise $|p|$ over $\sigma(A)$.`,
        ],
        ex: {
          q: R`Find the spectrum of $(Ax)_n=x_{n-1}+x_{n+1}$ on $\ell^2(\Z)$.`,
          s: [R`Under the Fourier series map $x\mapsto\sum x_ne^{in\theta}$, the shifts become multiplication by $e^{\pm i\theta}$.`, R`So $A$ becomes multiplication by $2\cos\theta$ on $L^2(0,2\pi)$.`, R`The range of $2\cos\theta$ is $[-2,2]$.`],
          a: R`$\sigma(A)=[-2,2]$, with no eigenvalues`,
        },
        traps: [
          R`Spectrum is larger than eigenvalues. Multiplication by $x$ on $L^2[0,1]$ has spectrum $[0,1]$ and no eigenvalue.`,
          R`$r(T)=\|T\|$ holds for normal operators, not in general. A nilpotent $T\ne0$ has $r(T)=0$.`,
          R`A self-adjoint operator has no residual spectrum, but a shift does.`,
        ],
        fig: fig.plot({ x: [-1.5, 1.7], y: [-1.4, 1.4], equal: true, w: 240, step: [1, 1], par: [{ x: Math.cos, y: Math.sin, t: [0, 2 * Math.PI], c: 1, fill: true }], labels: [[0.05, 0.45, "residual", { size: 13 }], [1.02, 1.12, "continuous", { c: 1, size: 12 }]], alt: "Spectrum of the right shift" }),
        figcap: R`The right shift on $\ell^2$: open disc residual, circle continuous. For the left shift the open disc is point spectrum.`,
      },
      qs: [
        (r) => {
          const b = r.int(1, 5), a = r.int(0, 2 * b), g = (x) => x * x - a * x, lo4 = -a * a, hi = Math.max(0, g(b));
          if (a / 2 > b) return null;
          return {
            q: R`Find the spectrum of multiplication by $x^2${a ? "-" + c1(a) + "x" : ""}$ on $L^2[0,${b}]$.`, iv: `[${f.fr(lo4, 4)},${hi}]`,
            why: [R`The spectrum of a multiplication operator is the essential range of the multiplier. For a continuous function on an interval that is its range.`, R`The minimum is at $x=${f.frac(a, 2)}$ with value $${f.frac(lo4, 4)}$. The maximum is at an end: $\max(0,${g(b)})=${hi}$.`, R`No value is taken on a set of positive measure, so there are no eigenvalues.`],
          };
        },
        (r) => {
          const a = r.int(-5, 5), b = r.nz(-4, 4), m = 2 * Math.abs(b);
          return {
            q: R`Find the spectrum of $(Ax)_n=${a ? f.co(a) + "x_n" + (b < 0 ? "-" : "+") : b < 0 ? "-" : ""}${c1(Math.abs(b))}(x_{n-1}+x_{n+1})$ on $\ell^2(\Z)$.`, iv: `[${a - m},${a + m}]`,
            hint: R`Pass to $L^2(0,2\pi)$ by $x\mapsto\sum x_ne^{in\theta}$.`,
            why: [R`The shifts become multiplication by $e^{\pm i\theta}$, so $A$ becomes multiplication by $${a ? a + (2 * b < 0 ? "-" : "+") + m : 2 * b}\cos\theta$.`, R`As $\theta$ varies this fills $[${a}-${m},${a}+${m}]=[${a - m},${a + m}]$.`.replace("[0-", "[-").replace(",0+", ",")],
          };
        },
        (r) => {
          const a = r.int(1, 6), b = a + r.int(1, 6);
          return {
            lv: 2, q: R`On $\ell^2$ let $Te_n=w_ne_{n+1}$ with weights alternating $${a},${b},${a},${b},\dots$. Find $\|T\|$ and the spectral radius $r(T)$.`, a: [b, f.rootA(a * b)], labels: [R`\|T\|`, "r(T)"], v: [b, Array.from({ length: 400 }, (_, i) => (i % 2 ? a : b)).reduce((s, w) => s + Math.log(w), 0) / 400].map((t, i) => (i ? Math.exp(t) : t)),
            hint: R`$\|T^n\|$ is the largest product of $n$ consecutive weights.`,
            why: [R`$T$ sends an orthogonal basis to an orthogonal set, so $\|T\|=\max w_n=${b}$.`, R`$\|T^{2k}\|$ is the largest product of $2k$ consecutive weights, which is $(${a}\cdot${b})^k$.`, R`$r(T)=\lim\|T^{2k}\|^{1/(2k)}=\sqrt{${a * b}}${f.root(a * b) === R`\sqrt{${a * b}}` ? "" : "=" + f.root(a * b)}$, strictly less than the norm. So $T$ is not normal.`],
          };
        },
        (r) => {
          const b = r.int(2, 6), c = r.int(1, 2 * b), g = (t) => t * t - c * t, m = Math.max(Math.abs(g(b)), c / 2 <= b ? (c * c) / 4 : 0);
          return {
            lv: 2, q: R`$A$ is self-adjoint with $\sigma(A)=[0,${b}]$. Find $\|A^2-${c1(c)}A\|$.`, a: f.fr(m * 4, 4), v: Math.max(...Array.from({ length: 4001 }, (_, i) => Math.abs(g((b * i) / 4000)))),
            hint: R`For self-adjoint $A$, $\|p(A)\|=\max_{\sigma(A)}|p|$.`,
            why: [R`The norm is $\max_{0\le t\le${b}}|t^2-${c1(c)}t|$.`, R`Candidates: the vertex $t=${f.frac(c, 2)}$ gives $${f.frac(c * c, 4)}$, the end $t=${b}$ gives $${Math.abs(g(b))}$, and $t=0$ gives $0$.`, R`The largest is $${f.frac(m * 4, 4)}$.`],
          };
        },
        (r) => {
          const n = r.int(1, 9), w = (n - 0.5) * Math.PI;
          return {
            lv: 2, q: R`$Kf(x)=\displaystyle\int_0^1\min(x,y)f(y)\,dy$ is compact and self-adjoint on $L^2[0,1]$. With eigenvalues in decreasing order $\lambda_1>\lambda_2>\cdots$, find $\lambda_{${n}}$.`, a: `4/(${n === 1 ? "" : (2 * n - 1) ** 2 + "*"}pi^2)`, v: num.int((y) => Math.min(0.5, y) * Math.sin(w * y), 0, 1, 4000) / Math.sin(w * 0.5),
            hint: R`Differentiate $\lambda f=Kf$ twice, and read boundary conditions at $x=0$ and $x=1$.`,
            why: [R`$\lambda f(x)=\int_0^xyf+x\int_x^1f$. So $\lambda f'=\int_x^1f$ and $\lambda f''=-f$, with $f(0)=0$ and $f'(1)=0$.`, R`The solutions are $f=\sin(\omega x)$ with $\cos\omega=0$, so $\omega=(k-\frac12)\pi$ and $\lambda_k=\omega^{-2}$.`, R`For $k=${n}$: $\lambda=\frac4{${2 * n - 1 === 1 ? "" : (2 * n - 1) + "^2"}\pi^2}$.`],
          };
        },
        (r) => {
          const L = r.bool(), z = r.pick([["0", 0], [R`\frac12`, 0], [R`-\frac13`, 0], [R`\frac i4`, 0], ["1", 1], ["-1", 1], ["i", 1], [R`\frac{1+i}2`, 0], ["2", 2], ["1+i", 2], [R`\frac{3+4i}5`, 1]]);
          const ans = z[1] === 2 ? 3 : z[1] === 1 ? 1 : L ? 0 : 2;
          return {
            lv: 2, q: R`Let ${L ? R`$T(x_1,x_2,\dots)=(x_2,x_3,\dots)$ (left shift)` : R`$T(x_1,x_2,\dots)=(0,x_1,x_2,\dots)$ (right shift)`} on $\ell^2$. Where does $\lambda=${z[0]}$ lie?`, mc: [R`Point spectrum`, R`Continuous spectrum`, R`Residual spectrum`, R`Resolvent set`], keep: true, ans,
            hint: R`Compare $|\lambda|$ with $1$, then look for eigenvectors of $T$ and of $T^*$.`,
            why: z[1] === 2 ? [R`$\|T\|=1$ and $|\lambda|>1$, so $T-\lambda$ is invertible by the Neumann series.`] : z[1] === 1 ? [R`$|\lambda|=1$. An eigenvector of the left shift would be $(1,\lambda,\lambda^2,\dots)\notin\ell^2$, and the right shift has no eigenvectors at all.`, R`The same holds for $T^*-\overline\lambda$, so the range of $T-\lambda$ is dense.`, R`But the spectrum is closed and contains the open disc, so $\lambda\in\sigma(T)$. It is continuous spectrum.`] : L ? [R`$|\lambda|<1$, so $(1,\lambda,\lambda^2,\dots)\in\ell^2$, and the left shift multiplies it by $\lambda$.`, R`It is an eigenvector, so $\lambda$ is in the point spectrum.`] : [R`The right shift has no eigenvectors: comparing coordinates in $(0,x_1,\dots)=\lambda(x_1,x_2,\dots)$ forces $x=0$.`, R`$T^*$ is the left shift, and $|\overline\lambda|<1$ is an eigenvalue of it. So the range of $T-\lambda$ is orthogonal to a nonzero vector.`, R`Injective with non-dense range means residual spectrum.`],
          };
        },
        {
          lv: 2, q: R`Let $A$ be a bounded self-adjoint operator on an infinite-dimensional Hilbert space. Which statements are true?`,
          multi: [[R`$\langle Ax,x\rangle\ge0$ for all $x$ iff $\sigma(A)\subset[0,\infty)$`, true], [R`If $\sigma(A)\subset\{0,1\}$ then $A$ is an orthogonal projection`, true], [R`If $A^3=0$ then $A=0$`, true], [R`$A$ has at least one eigenvector`, false], [R`If $\sigma(A)$ is countable then $A$ is compact`, false]],
          hint: R`Use the functional calculus, and for the failures test multiplication by $x$ and the identity.`,
          why: [R`$\langle Ax,x\rangle\ge0$ iff the multiplier representing $A$ is $\ge0$ a.e.`, R`If $\sigma(A)\subset\{0,1\}$, then $t^2-t=0$ on $\sigma(A)$, so $A^2=A$. If $A^3=0$, then $\|A\|=r(A)=0$.`, R`Multiplication by $x$ on $L^2[0,1]$ has no eigenvector. The identity has spectrum $\{1\}$ and is not compact.`],
        },
        {
          lv: 3, q: R`Let $A\ne0$ be compact and self-adjoint. Order the proof that $\|A\|$ or $-\|A\|$ is an eigenvalue.`,
          order: [R`Since $\|A\|=\sup_{\|x\|=1}|\langle Ax,x\rangle|$, pick unit $x_n$ with $\langle Ax_n,x_n\rangle\to\lambda$ and $|\lambda|=\|A\|$.`, R`For this sequence $\|Ax_n-\lambda x_n\|^2\le2\lambda^2-2\lambda\langle Ax_n,x_n\rangle\to0$.`, R`By compactness, pass to a subsequence with $Ax_n\to y$. Combined with the last limit, $\lambda x_n\to y$.`, R`So $x_n\to x=y/\lambda$ along it, and $\|x\|=1$.`, R`Continuity of $A$ now gives $Ax=\lim Ax_n=\lambda x$ with $x\ne0$.`],
          hint: R`Start with a maximising sequence for the quadratic form.`,
          why: [R`The estimate uses $\|Ax_n\|^2\le\|A\|^2=\lambda^2$ and the fact that $\lambda$ is real.`, R`Compactness turns an approximate eigenvector into a real one. For multiplication by $x$ the approximate ones never converge.`],
        },
        {
          lv: 3, q: R`Let $A=A^*\in B(H)$ and $\lambda=a+ib$ with $b\ne0$. Prove that $A-\lambda$ has a bounded inverse, so $\sigma(A)\subset\R$.`,
          proof: {
            model: [R`For $x\in H$, $\|(A-\lambda)x\|^2=\|(A-a)x\|^2+b^2\|x\|^2-2\operatorname{Re}\langle(A-a)x,ibx\rangle$.`, R`Since $A-a$ is self-adjoint, $\langle(A-a)x,x\rangle$ is real, so $\langle(A-a)x,ibx\rangle=-ib\langle(A-a)x,x\rangle$ is imaginary. The last term vanishes and $\|(A-\lambda)x\|\ge|b|\|x\|$.`, R`So $A-\lambda$ is injective. Its range is closed: if $(A-\lambda)x_n$ converges, then $(x_n)$ is Cauchy by the inequality, $x_n\to x$, and the limit is $(A-\lambda)x$.`, R`The range is dense: $\operatorname{ran}(A-\lambda)^\perp=\ker(A-\overline\lambda)$, which is $\{0\}$ by the same inequality applied to $\overline\lambda$.`, R`Hence $A-\lambda$ is a bijection, and $\|(A-\lambda)^{-1}\|\le\frac1{|b|}$.`],
            rubric: [R`Proved $\|(A-\lambda)x\|\ge|b|\|x\|$`, R`Deduced injectivity and closed range`, R`Proved dense range using $\ker(A-\overline\lambda)=\{0\}$`, R`Concluded with a bounded inverse`],
          },
        },
      ],
    },

    fourierd: {
      guide: {
        ideas: [
          R`Convention: $\hat f(\xi)=\int_\R f(x)e^{-2\pi ix\xi}dx$. Then $\widehat{f'}=2\pi i\xi\hat f$, $\widehat{f*g}=\hat f\hat g$ and $\widehat{e^{-\pi x^2}}=e^{-\pi\xi^2}$.`,
          R`**Riemann-Lebesgue.** If $f\in L^1$ then $\hat f$ is continuous and tends to $0$ at infinity. **Inversion.** If also $\hat f\in L^1$, then $f(x)=\int\hat f(\xi)e^{2\pi ix\xi}d\xi$ a.e.`,
          R`**Plancherel.** The transform extends from $L^1\cap L^2$ to a unitary map of $L^2(\R)$: $\int f\overline g=\int\hat f\,\overline{\hat g}$.`,
          R`A **distribution** is a continuous linear functional on $C_c^\infty$, with $\langle T',\varphi\rangle=-\langle T,\varphi'\rangle$. It is **tempered** if it extends continuously to the Schwartz space. Then $\langle\hat T,\varphi\rangle=\langle T,\hat\varphi\rangle$.`,
          R`$H'=\delta$, $\hat\delta=1$, $\hat1=\delta$. $E$ is a **fundamental solution** of $L$ (constant coefficients) if $LE=\delta$, and then $L(E*g)=g$ for $g\in C_c^\infty$.`,
        ],
        approach: [
          R`To differentiate a piecewise smooth function: take the ordinary derivative off the break points and add (jump)$\,\cdot\,\delta_a$ at each break.`,
          R`To evaluate an integral of a product, recognise each factor as a transform and use Plancherel.`,
          R`To find a distributional limit of $f_n$, pair with $\varphi$, substitute to undo the scaling, and let $n\to\infty$.`,
          R`For constant-coefficient equations, transform and divide. Or solve the homogeneous equation on each side of $0$ and match the jump.`,
        ],
        ex: {
          q: R`Compute $f''$ as a distribution for $f(x)=|x|$.`,
          s: [R`$f$ is continuous with slope $-1$ then $1$, so $f'=\sgn(x)$ with no delta.`, R`$\sgn$ is constant off $0$ and jumps by $2$ at $0$.`, R`So $f''=2\delta$. Check: $\int|x|\varphi''dx=2\varphi(0)$ after integrating by parts twice.`],
          a: R`$f''=2\delta$`,
        },
        traps: [
          R`The almost-everywhere derivative misses jumps. $H'=0$ a.e., but $H'=\delta$ as a distribution.`,
          R`$e^x$ is a distribution but not a tempered one, so it has no Fourier transform.`,
          R`The constants depend on the convention. With $e^{-ix\xi}$, Plancherel gains a factor $2\pi$.`,
        ],
        fig: fig.plot({ x: [-1.5, 1.5], y: [-0.2, 4.4], h: 200, step: [1, 1], fns: [1, 2, 4].map((n, k) => ({ f: (x) => n * Math.exp(-Math.PI * n * n * x * x), c: k + 1 })), labels: [[-1, 0.55, "n=1", { c: 1 }], [0.4, 1.6, "n=2", { c: 2 }], [0.3, 3.6, "n=4", { c: 3 }]], alt: "Approximate identity converging to delta" }),
        figcap: R`$n\,e^{-\pi n^2x^2}\to\delta$: total mass $1$, concentrating at $0$.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 8);
          return {
            q: R`Find $\hat f(s)=\displaystyle\int_\R f(x)e^{-2\pi ixs}dx$ for $f(x)=e^{-${c1(a)}|x|}$. Answer in terms of $s$.`, a: `${2 * a}/(${a * a}+4*pi^2*s^2)`, in: "s", v: (s) => 2 * num.int((x) => Math.exp(-a * x) * Math.cos(2 * Math.PI * s * x), 0, 40, 4000),
            why: [R`$f$ is even, so $\hat f(s)=2\operatorname{Re}\int_0^\infty e^{-(${a}+2\pi is)x}dx$.`, R`$=2\operatorname{Re}\frac1{${a}+2\pi is}=\frac{${2 * a}}{${a * a}+4\pi^2s^2}$.`],
          };
        },
        (r) => {
          const a = r.int(-3, 3), p = r.int(1, 4), q = r.int(-5, 5), s = r.int(-4, 4), u = r.int(-5, 5);
          const L = p * a * a + q, Rr = s * a + u, j = Rr - L;
          if (j === 0) return { q: R`Let $g=1_{(0,${p + 1})}$. In the distributional derivative $g'$, what is the coefficient of $\delta_{${p + 1}}$?`, a: -1, v: 0 - 1, why: [R`At $x=${p + 1}$ the function drops from $1$ to $0$.`, R`A jump of $-1$ contributes $-\delta_{${p + 1}}$.`] };
          return {
            q: R`Let $g(x)=\begin{cases}${f.poly([p, 0, q])}&x<${a}\\ ${f.poly([s, u])}&x>${a}\end{cases}$. In the distributional derivative $g'$, what is the coefficient of $\delta_{${a}}$?`, a: j, v: s * (a + 1e-9) + u - (p * (a - 1e-9) ** 2 + q),
            hint: R`It is the jump $g(${a}^+)-g(${a}^-)$.`,
            why: [R`$-\int g\varphi'$ integrated by parts on each side leaves the boundary term $(g(${a}^+)-g(${a}^-))\varphi(${a})$.`, R`$g(${a}^+)=${Rr}$ and $g(${a}^-)=${L}$.`, R`The coefficient is $${Rr}-${f.par(L)}=${j}$.`],
          };
        },
        (r) => {
          const a = r.int(1, 9); let b = r.int(1, 9); if (a === b) b = a + 2;
          return {
            lv: 2, q: R`Use Plancherel to evaluate $\displaystyle\int_{-\infty}^\infty\frac{\sin(${c1(a)}\pi x)\sin(${c1(b)}\pi x)}{\pi^2x^2}\,dx$.`, a: Math.min(a, b),
            hint: R`The transform of $1_{[-a/2,\,a/2]}$ is $\frac{\sin(\pi a\xi)}{\pi\xi}$.`,
            why: [R`Each factor is a transform: $\frac{\sin(\pi a\xi)}{\pi\xi}$ comes from the indicator of an interval of length $a$ centred at $0$.`, R`By Plancherel the integral is $\int1_{[-${a}/2,\,${a}/2]}1_{[-${b}/2,\,${b}/2]}dx$, the length of the overlap.`, R`The shorter interval is inside the longer one, so the answer is ${Math.min(a, b)}.`],
          };
        },
        (r) => {
          const k = r.int(2, 6), m = r.int(1, k), c = ((m % 2 ? -1 : 1) * f.fact(k)) / f.fact(k - m), D = k - m === 0 ? R`\delta` : k - m === 1 ? R`\delta'` : R`\delta^{(${k - m})}`;
          return {
            lv: 2, q: R`As distributions on $\R$, $x^{${m}}\,\delta^{(${k})}=c\,${D}$. Find $c$.`.replace("x^{1}", "x"), a: c, v: ((k % 2 ? -1 : 1) * f.fact(k)) / (((k - m) % 2 ? -1 : 1) * f.fact(k - m)),
            hint: R`Pair with $\varphi$: $\langle x^{${m}}\delta^{(${k})},\varphi\rangle=(-1)^{${k}}(x^{${m}}\varphi)^{(${k})}(0)$.`,
            why: [R`By Leibniz, only the term where all ${m} derivatives hit $x^{${m}}$ survives at $0$: $(x^{${m}}\varphi)^{(${k})}(0)=\binom{${k}}{${m}}${m}!\,\varphi^{(${k - m})}(0)$.`, R`$\binom{${k}}{${m}}${m}!=\frac{${k}!}{${k - m}!}=${Math.abs(c)}$.`, R`$\varphi^{(${k - m})}(0)=(-1)^{${k - m}}\langle${D},\varphi\rangle$, so the sign is $(-1)^{${k}+${k - m}}=${m % 2 ? -1 : 1}$ and $c=${c}$.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`n\,1_{(0,1/n)}(x)`, 1, R`$n\int_0^{1/n}\varphi\to\varphi(0)$, an average over shrinking intervals.`],
            [R`\sin(nx)`, 0, R`$\int\sin(nx)\varphi\,dx\to0$ by Riemann-Lebesgue.`],
            [R`n^5\sin(nx)`, 0, R`Integrate by parts six times: $\big|\int n^5\sin(nx)\varphi\big|\le\frac1n\int|\varphi^{(6)}|\to0$.`],
            [R`\sin^2(nx)`, 2, R`$\sin^2(nx)=\frac12-\frac12\cos(2nx)$, and the second term tends to $0$.`],
            [R`\frac{\sin(nx)}{\pi x}`, 1, R`This is the Dirichlet kernel. $\int\frac{\sin nx}{\pi x}\varphi\,dx\to\varphi(0)$.`],
            [R`n^2\big(1_{(0,1/n)}-1_{(-1/n,0)}\big)(x)`, 3, R`With $\varphi(x)=\varphi(0)+x\varphi'(0)+O(x^2)$, the pairing is $n^2\cdot2\cdot\frac1{2n^2}\varphi'(0)+O(\frac1n)\to\varphi'(0)=\langle-\delta',\varphi\rangle$.`],
            [R`\frac{n}{\pi(1+n^2x^2)}`, 1, R`It is $n\,g(nx)$ with $g=\frac1{\pi(1+x^2)}$ of integral $1$.`],
            [R`1_{[n,n+1]}(x)`, 0, R`A test function has bounded support, so the pairing is $0$ for large $n$.`],
          ]);
          return { lv: 2, q: R`What is the limit of $${C[0]}$ in the sense of distributions as $n\to\infty$?`, mc: [R`$0$`, R`$\delta$`, R`$\frac12$`, R`$-\delta'$`], keep: true, ans: C[1], hint: R`Pair with a test function $\varphi$ and compute the limit of the integral.`, why: [C[2]] };
        },
        (r) => {
          const a = r.int(1, 9);
          return {
            lv: 2, q: R`$E$ is the tempered fundamental solution of $-u''+${c1(a * a)}u=\delta$ on $\R$. Find $E(x)$ for $x>0$.`, a: `e^(-${c1(a)}x)/${2 * a}`, dom: "pos", v: Math.abs(-2 * num.d((x) => Math.exp(-a * x) / (2 * a), 0) - 1) < 1e-6 && Math.abs(num.d((y) => num.d((x) => Math.exp(-a * x) / (2 * a), y), 1) - a * a * (Math.exp(-a) / (2 * a))) < 1e-6,
            hint: R`Away from $0$ the equation is homogeneous. At $0$, $E$ is continuous and $E'$ jumps by $-1$.`,
            why: [R`For $x\ne0$, $E''=${c1(a * a)}E$. Being tempered excludes growth, so $E=ce^{-${c1(a)}|x|}$.`, R`$-E''$ must contain exactly $\delta$, so $E'(0^+)-E'(0^-)=-1$, that is $-${2 * a}c=-1$.`, R`$c=\frac1{${2 * a}}$. The transform $\frac1{${a * a}+4\pi^2\xi^2}$ agrees with this.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true on $\R$?`,
          multi: [[R`If $f\in L^1$, then $\hat f$ is continuous and $\hat f(\xi)\to0$ as $|\xi|\to\infty$`, true], [R`$e^x\cos(e^x)$ defines a tempered distribution (in the sense of $\frac d{dx}\sin(e^x)$)`, true], [R`If $f\in L^1$ then $\hat f\in L^1$`, false], [R`$e^{x}$ defines a tempered distribution`, false], [R`If $T'=0$ as a distribution then $T=0$`, false]],
          hint: R`Derivatives of bounded functions are tempered, even if they are large pointwise.`,
          why: [R`$\hat f(\xi)\to0$ is Riemann-Lebesgue. The transform of $1_{[-1/2,1/2]}$ is $\frac{\sin\pi\xi}{\pi\xi}\notin L^1$.`, R`$\sin(e^x)$ is bounded, hence tempered, and derivatives of tempered distributions are tempered.`, R`$e^x$ fails: pair it with Schwartz functions that decay like $e^{-\sqrt{1+x^2}/2}$. And $T'=0$ gives only that $T$ is constant.`],
        },
        {
          lv: 3, q: R`Order the proof of Plancherel, given inversion on the Schwartz space $\mathcal S$.`,
          order: [R`For $f,g\in\mathcal S$, Fubini gives $\int\hat fg=\int f\hat g$.`, R`In this identity take $g=\overline{\hat f}$. By inversion $\hat g=\overline f$.`, R`That choice gives $\|\hat f\|_2=\|f\|_2$ for every $f\in\mathcal S$.`, R`$\mathcal S$ is dense in $L^2$, so this isometry extends uniquely to an isometry $\mathcal F$ of $L^2$.`, R`The range of $\mathcal F$ is closed and contains $\mathcal S$, so $\mathcal F$ is onto, hence unitary.`],
          hint: R`Start with the symmetric formula $\int\hat fg=\int f\hat g$.`,
          why: [R`Isometries have closed range, because $L^2$ is complete. Inversion puts $\mathcal S$ inside the range.`, R`For $f\in L^1\cap L^2$ the extension agrees with the integral formula.`],
        },
        {
          lv: 3, q: R`(Riemann-Lebesgue) Let $f\in L^1(\R)$. Prove $\hat f(\xi)\to0$ as $|\xi|\to\infty$.`,
          proof: {
            model: [R`First let $g=1_{[a,b]}$. For $\xi\ne0$, $\hat g(\xi)=\frac{e^{-2\pi ia\xi}-e^{-2\pi ib\xi}}{2\pi i\xi}$, so $|\hat g(\xi)|\le\frac1{\pi|\xi|}\to0$.`, R`By linearity the claim holds for every step function, that is, for finite combinations of such indicators.`, R`Step functions are dense in $L^1(\R)$. Given $\varepsilon>0$, choose a step function $g$ with $\|f-g\|_1<\varepsilon$.`, R`For every $\xi$, $|\hat f(\xi)-\hat g(\xi)|\le\int|f-g|<\varepsilon$.`, R`So $\limsup_{|\xi|\to\infty}|\hat f(\xi)|\le\varepsilon+\lim|\hat g(\xi)|=\varepsilon$. Since $\varepsilon$ is arbitrary, the limit is $0$.`],
            rubric: [R`Proved the result for a dense class (step functions or $C_c^1$)`, R`Stated the density in $L^1$`, R`Used $|\hat f-\hat g|\le\|f-g\|_1$ uniformly in $\xi$`, R`Finished with limsup and arbitrary $\varepsilon$`],
          },
        },
      ],
    },
  });
})();
