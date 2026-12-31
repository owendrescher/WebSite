/* Graduate Complex Analysis */
(function () {
  const { f, fig, num } = MQ, R = String.raw, P = fig.P, PI = Math.PI;
  const c1 = (a) => (a === 1 ? "" : a);
  const cx = (s) => { const n = MQ.parse(s); return (z) => MQ.evalAst(n, { z }); };
  /* real part of (1/2 pi i) times the integral of s around |z-c|=q, c real */
  const oint = (s, c, q, n = 720) => { const g = cx(s); let t = 0; for (let k = 0; k < n; k++) { const a = (2 * PI * (k + 0.5)) / n, u = q * Math.cos(a), w = q * Math.sin(a), y = g([c + u, w]); t += y[0] * u - y[1] * w; } return t / n; };
  const half = (g) => num.int((t) => g(t / (1 - t)) / (1 - t) ** 2, 0, 1, 4000);
  const disc = (c = 1, o = {}) => ({ x: Math.cos, y: Math.sin, t: [0, 2 * PI], c, ...o });

  MQ.add("gradcomplex", {
    cauchyg: {
      guide: {
        ideas: [
          R`**Cauchy.** If $f$ is analytic in $\Omega$ and the closed curve $\gamma$ winds $0$ times around every point outside $\Omega$, then $\oint_\gamma f\,dz=0$. This covers every closed curve when $\Omega$ is simply connected.`,
          R`**Integral formula.** $f^{(n)}(a)=\dfrac{n!}{2\pi i}\displaystyle\oint_{|z-a|=r}\frac{f(z)}{(z-a)^{n+1}}dz$ if $f$ is analytic on the closed disc. So $|f^{(n)}(a)|\le\frac{n!}{r^n}\max_{|z-a|=r}|f|$.`,
          R`**Liouville.** A bounded entire function is constant. If $|f(z)|\le C(1+|z|)^k$, then $f$ is a polynomial of degree at most $k$.`,
          R`**Morera.** If $f$ is continuous and $\oint_{\partial T}f=0$ for every triangle $T\subset\Omega$, then $f$ is analytic. So locally uniform limits of analytic functions are analytic.`,
          R`**Identity theorem.** If $f=g$ on a set with a limit point inside the connected open set $\Omega$, then $f=g$ on $\Omega$.`,
        ],
        approach: [
          R`For $\oint\frac{g(z)}{(z-a)^{n+1}}dz$ with $g$ analytic inside, read off $\frac{2\pi i}{n!}g^{(n)}(a)$.`,
          R`Radius of convergence at $a$ is the distance from $a$ to the nearest singularity that cannot be removed.`,
          R`To show an entire $f$ is constant, build a bounded entire function from it: $e^f$, $\frac1{f-w_0}$, or $\frac{f(z)-f(0)}z$.`,
          R`To decide whether prescribed values are possible, guess a formula that fits them, then let the identity theorem confirm or contradict it.`,
        ],
        ex: {
          q: R`Let $f$ be entire with $\operatorname{Re}f\le M$ everywhere. Show $f$ is constant.`,
          s: [R`$g=e^f$ is entire and $|g|=e^{\operatorname{Re}f}\le e^M$, so $g$ is constant by Liouville.`, R`$0=g'=f'e^f$ and $e^f$ never vanishes, so $f'=0$.`],
          a: R`$f$ is constant`,
        },
        traps: [
          R`The limit point in the identity theorem must be **inside** the domain. $\sin\frac\pi z$ vanishes at $\frac1n$ but is not zero on $\C\setminus\{0\}$.`,
          R`$\oint f=0$ around one curve does not make $f$ analytic inside: $\oint_{|z|=1}z^{-2}dz=0$.`,
          R`In the derivative formula the power is $n+1$ and there is a factor $n!$.`,
        ],
        fig: fig.plot({ x: [-2.2, 2.4], y: [-1.7, 1.8], equal: true, w: 280, step: [1, 1], nonum: true, par: [{ x: (t) => 1.7 * Math.cos(t) + 0.2 * Math.cos(2 * t), y: (t) => 1.35 * Math.sin(t), t: [0, 2 * PI], c: 1 }, { x: (t) => 0.4 + 0.5 * Math.cos(t), y: (t) => 0.3 + 0.5 * Math.sin(t), t: [0, 2 * PI], c: 2, dash: true }], segs: [[0.02, 1.35, -0.08, 1.35, { c: 1, arrow: true }]], pts: [[0.4, 0.3, "a", { c: 2, dx: 11, dy: 2 }]], labels: [[-1.25, 1.35, "γ", { c: 1 }]], alt: "Deforming a contour to a small circle" }),
        figcap: R`If $g$ is analytic inside $\gamma$, then $\oint_\gamma\frac{g(z)}{z-a}dz$ equals the integral over a small circle around $a$.`,
      },
      qs: [
        (r) => {
          const k = r.nz(-3, 4), n = r.int(2, 5), a = r.pick([0, 1, -1, 2]), N = k ** (n - 1), D = f.fact(n - 1), g = `${f.fr(N, D)}`;
          const den = a === 0 ? `z^{${n}}` : `(z${a < 0 ? "+" + -a : "-" + a})^{${n}}`;
          return {
            q: R`Evaluate $\dfrac1{2\pi i}\displaystyle\oint_{|z|=3}\frac{e^{${f.co(k)}z}}{${den}}\,dz$.`, a: a === 0 ? g : `${g.includes("/") || g[0] === "-" ? "(" + g + ")" : g}*e^(${k * a})`, v: oint(`e^(${k}*z)/(z-(${a}))^${n}`, 0, 3),
            hint: R`The integral formula with $n-1=${n - 1}$ derivatives.`,
            why: [R`$|${a}|<3$, so this is $\frac1{${n - 1}!}g^{(${n - 1})}(${a})$ with $g(z)=e^{${f.co(k)}z}$.`, R`$g^{(${n - 1})}(z)=${f.par(k)}^{${n - 1}}e^{${f.co(k)}z}$.`, R`At $z=${a}$ this gives $\frac{${N}}{${D}}${a === 0 ? "" : `e^{${k * a}}`}${f.gcd(N, D) > 1 ? "=" + f.frac(N, D) + (a === 0 ? "" : `e^{${k * a}}`) : ""}$.`],
          };
        },
        (r) => {
          const a = r.int(-4, 4), b = r.int(1, 6), c = r.int(-5, 5), D = (a - c) ** 2 + b * b;
          return {
            q: R`Find the radius of convergence of the Taylor series of $\dfrac1{${f.poly([1, -2 * a, a * a + b * b], "z")}}$ centred at $z=${c}$.`, a: f.rootA(D), v: Math.hypot(a - c, b),
            hint: R`Where are the poles?`,
            why: [R`The poles solve $(z${a === 0 ? "" : a < 0 ? "+" + -a : "-" + a})^2=-${b * b}$, so they are $${a || ""}\pm ${c1(b)}i$.`, R`The radius is the distance from ${"$" + c + "$"} to either pole: $\sqrt{(${a - c})^2+${b}^2}=${f.root(D)}$.`, R`Nothing on the real line shows this limit. The obstruction is off the axis.`],
          };
        },
        (r) => {
          const n = r.int(2, 5), q = r.int(2, 4), M = r.int(1, 9) * (r.bool() ? q : 1);
          return {
            q: R`$f$ is analytic on $|z|<${q + 1}$ and $|f|\le${M}$ on $|z|=${q}$. What is the largest possible value of $|f^{(${n})}(0)|$?`, a: f.fr(M * f.fact(n), q ** n), v: f.fact(n) * oint(`${M}*(z/${q})^${n}/z^${n + 1}`, 0, 1),
            why: [R`Cauchy's estimate gives $|f^{(${n})}(0)|\le\frac{${n}!}{${q}^{${n}}}\cdot${M}=${f.frac(M * f.fact(n), q ** n)}$.`, R`It is attained by $f(z)=${c1(M)}\big(\frac z{${q}}\big)^{${n}}$.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`f(\tfrac1n)=\tfrac1{n+1}`, 0, R`$f(z)=\frac z{1+z}$ works: $\frac{1/n}{1+1/n}=\frac1{n+1}$.`],
            [R`f(\tfrac1n)=\tfrac{(-1)^n}n`, 1, R`On even $n$, $f(z)=z$ along points tending to $0$, so $f=z$ by the identity theorem. The odd $n$ contradict this.`],
            [R`f(\tfrac1n)=2^{-n}`, 1, R`By continuity $f(0)=0$. If $f\not\equiv0$ has a zero of order $m$ at $0$, then $|f(\frac1n)|\ge cn^{-m}$ for large $n$, which beats $2^{-n}$. And $f\equiv0$ is impossible too.`],
            [R`f(\tfrac1n)=f(-\tfrac1n)=\tfrac1{n^3}`, 1, R`The values at $\frac1n$ force $f(z)=z^3$. Then $f(-\frac1n)=-\frac1{n^3}$, a contradiction.`],
            [R`f(\tfrac1n)=f(-\tfrac1n)=\tfrac1{n^2}`, 0, R`$f(z)=z^2$ works.`],
            [R`f(\tfrac1n)=\tfrac{n^2}{n^2+1}`, 0, R`Divide by $n^2$: the value is $\frac1{1+1/n^2}$, so $f(z)=\frac1{1+z^2}$ works on $|z|<1$. Any disc around $0$ will do, and the question asks only for a neighbourhood.`],
            [R`f(\tfrac1{2n})=f(\tfrac1{2n-1})=\tfrac1n`, 1, R`The first set forces $f(z)=2z$. Then $f(\frac1{2n-1})=\frac2{2n-1}\ne\frac1n$.`],
          ]);
          return { lv: 2, q: R`Is there an $f$, analytic in a neighbourhood of $0$, with $${C[0]}$ for all large integers $n$?`, mc: [R`Yes`, R`No`], keep: true, ans: C[1], hint: R`Find a formula in $z=\frac1n$ that fits one infinite family of the values. The identity theorem then fixes $f$.`, why: [C[2]] };
        },
        {
          lv: 2, q: R`Let $f$ be entire. Which conditions force $f$ to be constant?`,
          multi: [[R`$f(\C)$ misses some disc`, true], [R`$f(z+1)=f(z)=f(z+i)$ for all $z$`, true], [R`$|f(z)|\le1+\sqrt{|z|}$ for all $z$`, true], [R`$f$ is real on the real axis`, false], [R`$f(n)=0$ for every integer $n$`, false]],
          hint: R`If $f(\C)$ misses a disc, look at $\frac1{f-w_0}$, with $w_0$ the centre of the disc.`,
          why: [R`If $|f-w_0|\ge\delta$ then $\frac1{f-w_0}$ is bounded and entire. If $f$ is doubly periodic, it is bounded by its maximum on one closed cell.`, R`Growth like $\sqrt{|z|}$: Cauchy's estimate on $|z|=R$ gives $|f'(a)|\le C\frac{\sqrt R}R\to0$.`, R`$\sin(\pi z)$ is real on $\R$ and vanishes at every integer.`],
        },
        {
          lv: 2, q: R`Let $f_n$ be analytic on $\Omega$ with $f_n\to f$ locally uniformly. Order the proof that $f$ is analytic and $f_n'\to f'$ locally uniformly.`,
          order: [R`$f$ is continuous, as a locally uniform limit of continuous functions.`, R`For a triangle $T$ inside $\Omega$, uniform convergence on $\partial T$ gives $\oint_{\partial T}f=\lim\oint_{\partial T}f_n=0$.`, R`By Morera's theorem $f$ is therefore analytic.`, R`So Cauchy's estimate applies to the analytic function $f_n-f$: $|f_n'(a)-f'(a)|\le\frac1r\max_{|z-a|=r}|f_n-f|$.`, R`On a compact $K$ use one $r$ smaller than the distance from $K$ to $\partial\Omega$. The right side tends to $0$ uniformly.`],
          hint: R`Morera needs continuity first. Cauchy's estimate needs analyticity first.`,
          why: [R`Both theorems turn information about integrals into information about the function, which is why uniform convergence is enough.`, R`For real functions this fails: $\frac{\sin nx}n\to0$ uniformly, but the derivatives do not converge.`],
        },
        {
          lv: 2, q: R`"$\frac1z$ has an antiderivative on $\C\setminus\{0\}$." Which step of this argument fails?`,
          mc: [R`$\frac1z$ is analytic on $\C\setminus\{0\}$`, R`Fix $z_0=1$ and define $F(z)=\int_1^z\frac{dw}w$ along any path in $\C\setminus\{0\}$`, R`This is independent of the path by Cauchy's theorem, since $\frac1w$ is analytic on the region`, R`A path-independent integral $F$ satisfies $F'(z)=\frac1z$`], keep: true, ans: 2,
          hint: R`Compare the upper and lower unit semicircles from $1$ to $-1$.`,
          why: [R`Cauchy's theorem for all closed curves needs a region with no holes. The unit circle winds once around $0\notin\C\setminus\{0\}$.`, R`$\oint_{|w|=1}\frac{dw}w=2\pi i\ne0$, so the two semicircles give $\pm\pi i$.`, R`On a simply connected region such as $\C\setminus(-\infty,0]$ every step is correct and $F$ is a branch of the logarithm.`],
        },
        {
          lv: 3, q: R`Let $f$ be entire with $|f(z)|\ge1$ whenever $|z|\ge R$, for some $R$. Prove $f$ is a polynomial.`,
          proof: {
            model: [R`All zeros of $f$ lie in $|z|<R$. $f\not\equiv0$, so there are finitely many: $a_1,\dots,a_m$, repeated by multiplicity. Let $p(z)=\prod(z-a_j)$.`, R`$g=p/f$ extends to an entire function, because the zeros cancel.`, R`For $|z|\ge R$, $|g(z)|\le|p(z)|\le C(1+|z|)^m$. On $|z|\le R$, $g$ is bounded by continuity. So the bound holds everywhere with a larger $C$.`, R`By Cauchy's estimates $g^{(m+1)}(a)=0$ for all $a$: it is at most $\frac{(m+1)!}{r^{m+1}}C(1+|a|+r)^m\to0$ as $r\to\infty$. So $g$ is a polynomial.`, R`$g$ has no zeros, since $\frac1g=\frac fp$ is analytic off the $a_j$, and at $a_j$ the orders of $p$ and $f$ match. A polynomial with no zeros is constant, so $f=p/c$ is a polynomial.`],
            rubric: [R`Noted that $f$ has finitely many zeros`, R`Divided them out to get an entire $p/f$`, R`Bounded $p/f$ by a power of $|z|$`, R`Used Cauchy's estimates to show it is a polynomial`, R`Concluded it is a nonzero constant because it has no zeros`],
          },
        },
      ],
    },

    maxmod: {
      guide: {
        ideas: [
          R`**Maximum modulus.** If $f$ is analytic and nonconstant on a connected open $\Omega$, $|f|$ has no local maximum in $\Omega$. If $\Omega$ is bounded and $f$ is continuous on $\overline\Omega$, then $\max_{\overline\Omega}|f|=\max_{\partial\Omega}|f|$.`,
          R`**Schwarz lemma.** If $f:\mathbb D\to\mathbb D$ is analytic with $f(0)=0$, then $|f(z)|\le|z|$ and $|f'(0)|\le1$. Equality at one $z\ne0$, or $|f'(0)|=1$, forces $f(z)=e^{i\theta}z$.`,
          R`**Automorphisms of $\mathbb D$** are $e^{i\theta}\varphi_a$, where $\varphi_a(z)=\dfrac{a-z}{1-\overline az}$. It swaps $0$ and $a$, and $\varphi_a\circ\varphi_a=\id$.`,
          R`**Schwarz-Pick.** If $f:\mathbb D\to\mathbb D$, then $\left|\dfrac{f(z)-f(w)}{1-\overline{f(w)}f(z)}\right|\le\left|\dfrac{z-w}{1-\overline wz}\right|$ and $|f'(z)|\le\dfrac{1-|f(z)|^2}{1-|z|^2}$.`,
        ],
        approach: [
          R`To maximise $|f|$ over a closed region, work only on the boundary.`,
          R`For extremal problems about maps into $\mathbb D$: compose with automorphisms (before and after) so that $0\mapsto0$, then use Schwarz.`,
          R`If the target or source is a half-plane or a strip, first map it to $\mathbb D$.`,
          R`If $f$ has known zeros $a_j$, divide by the Blaschke factors $\frac{z-a_j}{1-\overline{a_j}z}$. The quotient still maps into $\overline{\mathbb D}$.`,
        ],
        ex: {
          q: R`$f:\mathbb D\to\mathbb D$ is analytic with $f(0)=\frac12$. How large can $|f'(0)|$ be?`,
          s: [R`Let $g=\varphi_{1/2}\circ f$, so $g(0)=0$ and $|g'(0)|\le1$.`, R`$|\varphi_{1/2}'(\frac12)|=\frac1{1-1/4}=\frac43$, so $\frac43|f'(0)|\le1$.`, R`Equality holds for $f=\varphi_{1/2}$.`],
          a: R`$\frac34$`,
        },
        traps: [
          R`On unbounded regions $|f|\le1$ on the boundary does not give $|f|\le1$ inside: $e^z$ on $\operatorname{Re}z>0$. A growth condition is needed (Phragmen-Lindelof).`,
          R`The minimum of $|f|$ can be inside, at a zero. The minimum principle needs $f$ to have no zeros.`,
          R`Schwarz needs $f(0)=0$. In general use Schwarz-Pick.`,
        ],
        fig: fig.plot({ x: [-1.15, 1.15], y: [-1.15, 1.15], equal: true, w: 230, noaxes: true, step: [5, 5], par: [disc(0)].concat([0.25, 0.5, 0.75].map((s) => { const a = 0.5, q = (t) => { const x = s * Math.cos(t), y = s * Math.sin(t), nr = a - x, ni = -y, dr = 1 - a * x, di = -a * y, d = dr * dr + di * di; return [(nr * dr + ni * di) / d, (ni * dr - nr * di) / d]; }; return { x: (t) => q(t)[0], y: (t) => q(t)[1], t: [0, 2 * PI], c: 1 }; })), pts: [[0.5, 0, "a", { c: 2, dx: 10, dy: 0 }]], alt: "Pseudo-hyperbolic discs" }),
        figcap: R`Images of $|z|=\frac14,\frac12,\frac34$ under $\varphi_{1/2}$. If $f(0)=a$, then $f$ maps $|z|\le r$ into the matching disc around $a$.`,
      },
      qs: [
        (r) => {
          const m = r.int(1, 4), p = r.int(1, 4), [o, i] = f.sq((4 * m + p * p) * m), N = (1 + m) * o, D = 2 * m;
          const g = f.fr(N, D);
          return {
            q: R`Find $\displaystyle\max_{|z|\le1}|z^2+${c1(p)}z-${m}|$.`, a: i === 1 ? g : `${g === "1" ? "" : g.includes("/") ? "(" + g + ")*" : g + "*"}sqrt(${i})`,
            v: Math.max(...Array.from({ length: 20001 }, (_, k) => { const t = (PI * k) / 20000; return Math.hypot(Math.cos(2 * t) + p * Math.cos(t) - m, Math.sin(2 * t) + p * Math.sin(t)); })),
            hint: R`The maximum is on $|z|=1$. There, factor out $z$ and write $|z+${p}-${c1(m)}\bar z|^2$ in terms of $\cos\theta$.`,
            why: [R`On $|z|=1$, $|z^2+${c1(p)}z-${m}|=|z+${p}-${c1(m)}\bar z|$, with real part $${p}${m === 1 ? "" : `-${c1(m - 1)}` + R`\cos\theta`}$ and imaginary part $${m + 1}\sin\theta$.`, R`With $c=\cos\theta$ the square is $${p * p + (1 + m) ** 2}-${m === 1 ? "" : 2 * p * (m - 1) + "c-"}${4 * m}c^2$, largest at $c=${f.frac(-p * (m - 1), 4 * m)}$.`, R`The maximum squared is $\frac{(${m + 1})^2(${4 * m + p * p})}{${4 * m}}$. Take the square root.`],
          };
        },
        (r) => {
          const q = r.int(2, 6), p = r.int(1, q - 1), t = r.int(2, 6), s = r.int(1, t - 1), N = p * t + s * q, D = q * t + p * s;
          return {
            q: R`$f:\mathbb D\to\mathbb D$ is analytic with $f(0)=${f.frac(p, q)}$. What is the largest possible $\big|f\big(${f.frac(s, t)}\big)\big|$?`, a: f.fr(N, D), v: Math.tanh(Math.atanh(p / q) + Math.atanh(s / t)),
            hint: R`By Schwarz-Pick $f(z)$ lies in a disc around $f(0)$. Find its farthest point from $0$.`,
            why: [R`Let $a=${f.frac(p, q)}$ and $s=${f.frac(s, t)}$. Schwarz applied to $\varphi_a\circ f$ gives $f(s)=\varphi_a(w)$ with $|w|\le s$.`, R`$|\varphi_a(w)|\le\frac{a+|w|}{1+a|w|}$, which is largest when $|w|=s$: $\frac{a+s}{1+as}$.`, R`This is $\frac{${N}}{${D}}${f.gcd(N, D) > 1 ? "=" + f.frac(N, D) : ""}$, attained by $f(z)=\frac{z+a}{1+az}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 5), [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]]), n = r.int(1, 3), A = [1, a];
          if (p * a === q) return { lv: 2, q: R`$f:\mathbb D\to\mathbb D$ is analytic with a zero of order ${n + 1} at $0$. What is the largest possible $\big|f\big(${f.frac(p, q)}\big)\big|$?`, a: f.fr(p ** (n + 1), q ** (n + 1)), v: (p / q) ** (n + 1), why: [R`$g(z)=f(z)/z^{${n + 1}}$ is analytic, and $|g|\le1$ by the maximum principle on $|z|=r\to1$.`, R`So $|f(z)|\le|z|^{${n + 1}}$, which gives $${f.frac(p ** (n + 1), q ** (n + 1))}$. Equality holds for $f=z^{${n + 1}}$.`] };
          const N = p ** n * Math.abs(p * a - q), D = q ** n * (q * a - p), x = p / q, b = 1 / a;
          return {
            lv: 2, q: R`$f:\mathbb D\to\mathbb D$ is analytic with a zero of order ${n} at $0$ and $f\big(\frac1{${a}}\big)=0$. What is the largest possible $\big|f\big(${f.frac(p, q)}\big)\big|$?`, a: f.fr(N, D), v: x ** n * Math.abs((x - b) / (1 - b * x)),
            hint: R`Divide $f$ by $${n === 1 ? "z" : `z^${n}`}$ and by the Blaschke factor of $\frac1{${a}}$.`,
            why: [R`Let $B(z)=${n === 1 ? "z" : `z^${n}`}\,\frac{z-1/${a}}{1-z/${a}}$. $B$ has the required zeros and $|B|=1$ on $|z|=1$.`, R`$f/B$ is analytic, and the maximum principle on circles $|z|=r\to1$ gives $|f/B|\le1$.`, R`So the maximum is $|B(${f.frac(p, q)})|=${f.frac(p ** n, q ** n)}\cdot${f.frac(Math.abs(p * a - q), q * a - p)}=${f.frac(N, D)}$, attained by $f=B$.`],
          };
        },
        (r) => {
          const a = r.int(1, 9), b = r.int(1, 9);
          return {
            lv: 2, q: R`$f$ maps the half-plane $\operatorname{Re}z>0$ analytically into itself, with $f(${a})=${b}$. What is the largest possible $|f'(${a})|$?`, a: f.fr(b, a), v: ((z) => { const h = 1e-5, C = (w, c) => (w - c) / (w + c), I = (w, c) => (c * (1 + w)) / (1 - w); return (I(C(z + h, a), b) - I(C(z - h, a), b)) / (2 * h); })(a),
            hint: R`Map both half-planes to the disc with $z\mapsto\frac{z-c}{z+c}$, sending the marked points to $0$.`,
            why: [R`$\psi_c(z)=\frac{z-c}{z+c}$ maps the half-plane to $\mathbb D$ with $\psi_c(c)=0$ and $\psi_c'(c)=\frac1{2c}$.`, R`Schwarz for $g=\psi_{${b}}\circ f\circ\psi_{${a}}^{-1}$: $|g'(0)|=\frac1{${2 * b}}|f'(${a})|\cdot${2 * a}\le1$.`, R`So $|f'(${a})|\le${f.frac(b, a)}$, attained by $f(z)=${b === a ? "z" : f.frac(b, a) + "z"}$.`],
          };
        },
        {
          lv: 2, q: R`"$f$ is analytic for $\operatorname{Re}z>0$, continuous up to the boundary, and $|f|\le1$ on the imaginary axis. So $|f|\le1$." Which step fails?`,
          mc: [R`Let $\Omega_R$ be the half-disc $|z|<R,\ \operatorname{Re}z>0$. It is bounded`, R`By the maximum principle $|f|$ on $\Omega_R$ is at most its maximum on $\partial\Omega_R$`, R`On $\partial\Omega_R$ we have $|f|\le1$`, R`Every $z$ with $\operatorname{Re}z>0$ lies in some $\Omega_R$`], keep: true, ans: 2,
          hint: R`The boundary of a half-disc has two parts. Test $f(z)=e^z$.`,
          why: [R`$\partial\Omega_R$ also contains the arc $|z|=R$, where nothing is known about $f$.`, R`$e^z$ has modulus $1$ on the imaginary axis and is unbounded to the right.`, R`The statement becomes true with a growth condition such as $|f(z)|\le Ce^{|z|^{\beta}}$ with $\beta<1$ (Phragmen-Lindelof).`],
        },
        {
          lv: 2, q: R`Let $f$ be analytic and nonconstant on $\mathbb D$. Which statements are true?`,
          multi: [[R`$f$ maps open sets to open sets`, true], [R`If $f$ has no zeros, $|f|$ has no local minimum in $\mathbb D$`, true], [R`$M(r)=\max_{|z|=r}|f|$ is strictly increasing on $(0,1)$`, true], [R`If $|f|\to1$ as $|z|\to1$, then $f(z)=e^{i\theta}z^n$ for some $n\ge0$`, false], [R`$\operatorname{Re}f$ can have a local maximum in $\mathbb D$`, false]],
          hint: R`For $|f|\to1$ at the boundary, recall the finite Blaschke products.`,
          why: [R`$f$ is open by the open mapping theorem. This also rules out local maxima of $|f|$ and of $\operatorname{Re}f$, and local minima of $|f|$ away from zeros.`, R`If $M(r_1)\ge M(r_2)$ with $r_1<r_2$, then $|f|$ would attain its maximum over $|z|\le r_2$ at an interior point.`, R`$\varphi_{1/2}$ has $|\varphi_{1/2}|\to1$ at the boundary. Every finite Blaschke product has this property.`],
        },
        {
          lv: 2, q: R`Order the proof of the Schwarz lemma for $f:\mathbb D\to\mathbb D$ with $f(0)=0$.`,
          order: [R`Define $g(z)=f(z)/z$ for $z\ne0$. The singularity at $0$ is removable because $f(0)=0$, and $g(0)=f'(0)$.`, R`For this analytic $g$, on $|z|=r<1$ we have $|g(z)|\le\frac1r$, so $|g|\le\frac1r$ on $|z|\le r$ by the maximum principle.`, R`Let $r\to1$ in that bound to get $|g|\le1$ on $\mathbb D$, that is, $|f(z)|\le|z|$ and $|f'(0)|\le1$.`, R`If equality holds somewhere in this last bound, $|g|$ attains its maximum inside, so $g$ is a constant $e^{i\theta}$.`],
          hint: R`Divide out the zero at the origin.`,
          why: [R`The maximum principle is applied on $|z|\le r$ rather than on $\mathbb D$, because $f$ need not extend to $|z|=1$.`],
        },
        {
          lv: 3, q: R`Prove: an analytic $f:\mathbb D\to\mathbb D$ with two different fixed points is the identity.`,
          proof: {
            model: [R`Let $f(a)=a$ and $f(b)=b$ with $a\ne b$, and let $\varphi(z)=\frac{a-z}{1-\overline az}$. This is an automorphism of $\mathbb D$ with $\varphi(a)=0$, $\varphi(0)=a$ and $\varphi\circ\varphi=\id$.`, R`Put $g=\varphi\circ f\circ\varphi$. It maps $\mathbb D$ to $\mathbb D$, and $g(0)=\varphi(f(a))=\varphi(a)=0$.`, R`Let $c=\varphi(b)$. Since $\varphi$ is injective and $b\ne a$, $c\ne0$. Also $g(c)=\varphi(f(b))=\varphi(b)=c$.`, R`So $|g(c)|=|c|$ with $c\ne0$, and the equality case of the Schwarz lemma gives $g(z)=e^{i\theta}z$. From $g(c)=c$ we get $e^{i\theta}=1$.`, R`Thus $g=\id$ and $f=\varphi\circ g\circ\varphi=\varphi\circ\varphi=\id$.`],
            rubric: [R`Moved one fixed point to $0$ with a disc automorphism`, R`Checked that the conjugated map fixes $0$ and a second point $c\ne0$`, R`Used the equality case of Schwarz`, R`Identified the rotation as trivial and undid the conjugation`],
          },
        },
      ],
    },

    residueg: {
      guide: {
        ideas: [
          R`**Residue theorem.** $\displaystyle\oint_\gamma f\,dz=2\pi i\sum_kn(\gamma,a_k)\Res_{a_k}f$, where $n$ is the winding number.`,
          R`Pole of order $m$: $\Res_af=\frac1{(m-1)!}\lim_{z\to a}\frac{d^{m-1}}{dz^{m-1}}\big[(z-a)^mf(z)\big]$. Simple zero of $h$: $\Res_a\frac gh=\frac{g(a)}{h'(a)}$. At an essential singularity use the Laurent series.`,
          R`**Jordan's lemma.** If $|g|\le M_R\to0$ on the upper semicircle $|z|=R$ and $k>0$, then $\int_{C_R}g(z)e^{ikz}dz\to0$.`,
          R`**Small arcs.** If $a$ is a simple pole, an arc of angle $\alpha$ and radius $\varepsilon\to0$ around $a$, taken counterclockwise, contributes $i\alpha\Res_af$.`,
        ],
        approach: [
          R`$\int_{-\infty}^\infty$ of a rational function with degree drop at least $2$: close with a large semicircle.`,
          R`With $\cos kx$ or $\sin kx$: use $e^{ikz}$, $k>0$, in the upper half-plane, and take real or imaginary parts at the end.`,
          R`$\int_0^{2\pi}$ of $\cos\theta,\sin\theta$: put $z=e^{i\theta}$, $d\theta=\frac{dz}{iz}$, $\cos\theta=\frac{z+z^{-1}}2$.`,
          R`$x^{\alpha}$ or $\ln x$ on $(0,\infty)$: use a keyhole, or a sector whose second side returns a multiple of the original integral.`,
          R`Show that the extra arcs vanish, and check the sign and size of your answer against the integrand.`,
        ],
        ex: {
          q: R`Evaluate $\displaystyle\int_{-\infty}^\infty\frac{\cos x}{x^2+1}dx$.`,
          s: [R`Integrate $\frac{e^{iz}}{z^2+1}$ over $[-R,R]$ and the upper semicircle. On the arc $|e^{iz}|\le1$, so its contribution is at most $\frac{\pi R}{R^2-1}\to0$.`, R`The only pole inside is $i$, with residue $\frac{e^{-1}}{2i}$.`, R`$2\pi i\cdot\frac{e^{-1}}{2i}=\frac\pi e$, which is real.`],
          a: R`$\dfrac\pi e$`,
        },
        traps: [
          R`$\cos z$ is not bounded in the upper half-plane. Replace it by $e^{iz}$ before closing the contour.`,
          R`A pole on the path of integration contributes half a residue, and the result is a principal value.`,
          R`In a keyhole contour the two sides carry different branches, so they do not cancel.`,
        ],
        fig: fig.plot({ x: [-3.4, 3.4], y: [-1.6, 3.4], equal: true, w: 290, step: [1, 1], nonum: true, par: [{ x: (t) => 3 * Math.cos(t), y: (t) => 3 * Math.sin(t), t: [0, PI], c: 1 }], segs: [[-3, 0, 3, 0, { c: 1, w: 3 }], [0.2, 3, -0.05, 3, { c: 1, arrow: true }], [0.9, 0, 1.4, 0, { c: 1, arrow: true }]], pts: [[0, 1, "ia", { c: 2, dx: 14 }], [0, 2, "ib", { c: 2, dx: 14 }], [0, -1, "−ia", { c: 0, dx: 18 }]], labels: [[2.75, 2.1, "C_R", { c: 1 }]], alt: "Semicircular contour with two enclosed poles" }),
        figcap: R`Closing in the upper half-plane picks up only the poles above the real axis.`,
      },
      qs: [
        (r) => {
          const a = r.int(1, 5); let b = r.int(1, 6); if (a === b) b++;
          return {
            q: R`Evaluate $\displaystyle\int_{-\infty}^\infty\frac{dx}{(x^2+${a * a})(x^2+${b * b})}$.`, a: `pi/${a * b * (a + b)}`, v: 2 * half((x) => 1 / ((x * x + a * a) * (x * x + b * b))),
            hint: R`Close in the upper half-plane. The poles are $${c1(a)}i$ and $${c1(b)}i$.`,
            why: [R`The degree drop is $4$, so the semicircle contributes nothing in the limit.`, R`$\Res_{${c1(a)}i}=\frac1{${2 * a}i(${b * b}-${a * a})}$ and $\Res_{${c1(b)}i}=\frac1{${2 * b}i(${a * a}-${b * b})}$.`, R`$2\pi i$ times the sum is $\frac{\pi}{${b * b - a * a}}\Big(\frac1{${a}}-\frac1{${b}}\Big)=\frac\pi{${a * b * (a + b)}}$.`.replace(/\\frac\{\\pi\}\{-(\d+)\}/, R`-\frac{\pi}{$1}`)],
          };
        },
        (r) => {
          const [a, b, s] = r.pick([[5, 4, 3], [5, 3, 4], [13, 5, 12], [13, 12, 5], [17, 8, 15], [17, 15, 8], [10, 8, 6], [10, 6, 8], [25, 7, 24]]), sn = r.bool(), g = f.gcd(2, s), A = `${2 / g === 1 ? "" : 2 / g + "*"}pi${s === g ? "" : "/" + s / g}`;
          return {
            q: R`Evaluate $\displaystyle\int_0^{2\pi}\frac{d\theta}{${a}+${b}${sn ? R`\sin` : R`\cos`}\theta}$.`, a: A, v: num.int((t) => 1 / (a + b * (sn ? Math.sin(t) : Math.cos(t))), 0, 2 * PI),
            hint: R`Substitute $z=e^{i\theta}$ and find the pole inside the unit circle.`,
            why: [sn ? R`Shifting $\theta$ by $\frac\pi2$ replaces $\sin$ by $\cos$ without changing the integral over a full period.` : R`With $z=e^{i\theta}$ the integral is $\oint\frac{2\,dz}{i(${b}z^2+${2 * a}z+${b})}$.`, R`The poles are $z=\frac{-${a}\pm${s}}{${b}}$, with product $1$. Only $z_+=\frac{${s - a}}{${b}}$ is inside.`, R`$\Res=\frac2{i(2\cdot${b}z_++${2 * a})}=\frac2{i\cdot${2 * s}}$, so the integral is $\frac{2\pi}{${s}}${g > 1 ? "=" + MQ.tex(A) : ""}$.`],
          };
        },
        (r) => {
          const k = r.int(1, 5), a = r.int(1, 4);
          return {
            lv: 2, q: R`Evaluate $\displaystyle\int_{-\infty}^\infty\frac{\cos(${c1(k)}x)}{x^2+${a * a}}dx$.`, a: `pi*e^(-${k * a})${a === 1 ? "" : "/" + a}`, v: 2 * num.int((x) => Math.cos(k * x) / (x * x + a * a), 0, 100 * PI, 12000),
            hint: R`Use $e^{${c1(k)}iz}$ and close in the upper half-plane.`,
            why: [R`$\frac{e^{${c1(k)}iz}}{z^2+${a * a}}$ has one pole above the axis, at $${c1(a)}i$, and $|e^{${c1(k)}iz}|\le1$ there. The arc vanishes.`, R`The residue is $\frac{e^{-${k * a}}}{${2 * a}i}$.`, R`$2\pi i\cdot\frac{e^{-${k * a}}}{${2 * a}i}=\frac{\pi e^{-${k * a}}}{${a}}$. It is real, so it equals the cosine integral.`],
          };
        },
        (r) => {
          const n = r.int(3, 8), m = r.int(0, n - 2);
          if (2 * (m + 1) === n && n === 2) return null;
          const s = f.gcd(m + 1, n), p = (m + 1) / s, q = n / s, nice = p * 2 === q;
          return {
            lv: 2, q: R`Evaluate $\displaystyle\int_0^\infty\frac{${m === 0 ? "dx" : (m === 1 ? "x" : `x^{${m}}`) + R`\,dx`}}{1+x^{${n}}}$.`, a: nice ? `pi/${n}` : `pi/(${n}*sin(${p === 1 ? "" : p + "*"}pi/${q}))`, v: half((x) => (x > 1e30 ? 0 : x ** m / (1 + x ** n))),
            hint: R`Use the sector $0\le\arg z\le\frac{2\pi}{${n}}$. It contains exactly one pole.`,
            why: [R`On the ray $z=xe^{2\pi i/${n}}$ the denominator is again $1+x^{${n}}$, so the sector gives $(1-e^{2\pi i\cdot${m + 1}/${n}})I$.`, R`The pole is $z_0=e^{i\pi/${n}}$, with residue $\frac{z_0^{${m}}}{${n}z_0^{${n - 1}}}=-\frac{z_0^{${m + 1}}}{${n}}$.`, R`So $I=\frac{-2\pi i\,z_0^{${m + 1}}}{${n}(1-z_0^{${2 * m + 2}})}=\frac{\pi}{${n}\sin(${c1(m + 1)}\pi/${n})}${nice ? R`=\frac\pi{${n}}` : ""}$.`],
          };
        },
        (r) => {
          const n = r.int(0, 5), a = r.nz(-4, 4), N = a ** (n + 1);
          return {
            q: R`Find the residue at $0$ of $${n === 0 ? "" : n === 1 ? "z" : `z^{${n}}`}e^{${a}/z}$.`, a: f.fr(N, f.fact(n + 1)), v: oint(`z^${n}*e^(${a}/z)`, 0, 1.5),
            hint: R`The singularity is essential. Write out the Laurent series.`,
            why: [R`$e^{${a}/z}=\sum_k\frac{${f.par(a)}^k}{k!}z^{-k}$.`, R`Multiplied by $z^{${n}}$, the $z^{-1}$ term comes from $k=${n + 1}$.`, R`The residue is $\frac{${f.par(a)}^{${n + 1}}}{${n + 1}!}=${f.frac(N, f.fact(n + 1))}$.`],
          };
        },
        (r) => {
          const a = r.int(2, 9);
          return {
            lv: 3, q: R`Evaluate $\displaystyle\int_0^\infty\frac{\ln x}{x^2+${a * a}}dx$.`, a: `pi*ln(${a})/${2 * a}`, v: num.int((u) => (u * Math.exp(u)) / (Math.exp(2 * u) + a * a), -45, 45, 4000),
            hint: R`Use an indented upper half-disc. On the negative axis $\log z=\ln|x|+i\pi$.`,
            why: [R`Integrate $\frac{\log z}{z^2+${a * a}}$ with $0\le\arg z\le\pi$. Both arcs vanish.`, R`The two halves of the real axis give $2I+i\pi\int_0^\infty\frac{dx}{x^2+${a * a}}$. The residue at $${a}i$ is $\frac{\ln${a}+i\pi/2}{${2 * a}i}$.`, R`So $2I+i\pi\cdot\frac\pi{${2 * a}}=\frac\pi{${a}}\big(\ln${a}+\frac{i\pi}2\big)$. The imaginary parts agree, and the real part gives $I=\frac{\pi\ln${a}}{${2 * a}}$.`],
          };
        },
        {
          lv: 2, q: R`To find $\int_{-\infty}^\infty\frac{\cos x}{x^2+1}dx$ a student integrates $g(z)=\frac{\cos z}{z^2+1}$ over the half-disc and gets $\pi\cosh1$. Which step fails?`,
          mc: [R`On the real segment $g$ equals the given integrand`, R`The only pole inside is $z=i$`, R`$\Res_ig=\frac{\cos i}{2i}=\frac{\cosh1}{2i}$`, R`On the arc $|g|\le\frac C{R^2-1}$, so the arc contributes nothing as $R\to\infty$`, R`The integral is $2\pi i\,\Res_ig=\pi\cosh1$`], keep: true, ans: 3,
          hint: R`Compute $|\cos(iR)|$.`,
          why: [R`$\cos(iR)=\cosh R$ grows exponentially, so $g$ is not small on the arc and the arc does not vanish.`, R`The last line uses the failed step. The correct value is $\frac\pi e\approx1.16$, while $\pi\cosh1\approx4.85$ exceeds $\int\frac{dx}{x^2+1}=\pi$, which is impossible.`],
        },
        {
          lv: 2, q: R`Order the computation of $\displaystyle\int_0^\infty\frac{\sin x}xdx=\frac\pi2$.`,
          order: [R`Integrate $e^{iz}/z$ over $[\varepsilon,R]$, the upper arc $C_R$, $[-R,-\varepsilon]$ and the clockwise small arc $c_\varepsilon$. There are no poles inside, so the total is $0$.`, R`In this identity, $\int_{C_R}\to0$ as $R\to\infty$ by Jordan's lemma, and $\int_{c_\varepsilon}\to-i\pi\Res_0=-i\pi$ as $\varepsilon\to0$.`, R`So what is left is $\lim\Big(\int_{-\infty}^{-\varepsilon}+\int_\varepsilon^\infty\Big)\frac{e^{ix}}xdx=i\pi$.`, R`Take imaginary parts and use that $\frac{\sin x}x$ is even.`],
          hint: R`The contour has to avoid the pole at $0$.`,
          why: [R`Jordan's lemma is needed because $\frac1z$ only decays like $\frac1R$, and the arc has length $\pi R$.`, R`The minus sign on the small arc comes from its clockwise direction.`],
        },
        {
          lv: 3, q: R`Prove Jordan's lemma: if $|g(z)|\le M_R$ on $C_R=\{Re^{i\theta}:0\le\theta\le\pi\}$ with $M_R\to0$, and $k>0$, then $\int_{C_R}g(z)e^{ikz}dz\to0$.`,
          proof: {
            model: [R`On $C_R$, $|e^{ikz}|=e^{-k\operatorname{Im}z}=e^{-kR\sin\theta}$ and $|dz|=R\,d\theta$. So the integral is at most $M_RR\int_0^\pi e^{-kR\sin\theta}d\theta$ in modulus.`, R`By symmetry about $\frac\pi2$ this is $2M_RR\int_0^{\pi/2}e^{-kR\sin\theta}d\theta$.`, R`$\sin$ is concave on $[0,\frac\pi2]$, so it lies above its chord: $\sin\theta\ge\frac{2\theta}\pi$.`, R`Therefore $\int_0^{\pi/2}e^{-kR\sin\theta}d\theta\le\int_0^\infty e^{-2kR\theta/\pi}d\theta=\frac\pi{2kR}$.`, R`The integral is at most $2M_RR\cdot\frac\pi{2kR}=\frac{\pi M_R}k\to0$.`],
            rubric: [R`Computed $|e^{ikz}|=e^{-kR\sin\theta}$`, R`Used symmetry to reduce to $[0,\pi/2]$`, R`Proved or cited $\sin\theta\ge2\theta/\pi$ there`, R`Got a bound $\pi M_R/k$, independent of the length of the arc`],
          },
        },
      ],
    },

    argument: {
      guide: {
        ideas: [
          R`**Argument principle.** If $f$ is meromorphic inside $\gamma$ (simple, counterclockwise) with no zeros or poles on it, then $\displaystyle\frac1{2\pi i}\oint_\gamma\frac{f'}fdz=Z-P$, counted with multiplicity. This is the winding number of $f\circ\gamma$ about $0$.`,
          R`**Weighted form.** $\displaystyle\frac1{2\pi i}\oint_\gamma h\frac{f'}fdz=\sum_{\text{zeros}}h(a)-\sum_{\text{poles}}h(b)$ for $h$ analytic inside and on $\gamma$.`,
          R`**Rouche.** If $f,g$ are analytic inside and on $\gamma$ and $|f-g|<|f|$ at every point of $\gamma$, then $f$ and $g$ have the same number of zeros inside.`,
          R`**Hurwitz.** If $f_n\to f$ locally uniformly on a connected $\Omega$ and each $f_n$ is zero-free, then $f$ is zero-free or identically $0$. So limits of injective functions are injective or constant.`,
        ],
        approach: [
          R`To count zeros of $p$ in $|z|<R$, compare the sizes of its terms on $|z|=R$. If one term beats the sum of the others, use it in Rouche.`,
          R`For an annulus, count in both discs and subtract. Check that no zero lies on the inner circle.`,
          R`For half-planes and quadrants, follow the argument of $f$ along the boundary and a large arc.`,
          R`If no single term dominates, compare with a sum of two terms whose zeros you know.`,
        ],
        ex: {
          q: R`How many zeros does $p(z)=z^5+3z+1$ have in $1<|z|<2$?`,
          s: [R`On $|z|=2$: $|z^5|=32>6+1\ge|3z+1|$. So all $5$ zeros are in $|z|<2$.`, R`On $|z|=1$: $|3z|=3>1+1\ge|z^5+1|$. So $1$ zero is in $|z|<1$, and there are none on $|z|=1$.`, R`$5-1=4$.`],
          a: R`$4$`,
        },
        traps: [
          R`Rouche's inequality must be strict at every point of the curve.`,
          R`$Z-P$ is not $Z$. For a meromorphic function, count the poles as well.`,
          R`Rouche is used on the boundary curve only. The inequality need not hold inside.`,
        ],
        fig: fig.plot({ x: [-5, 6], y: [-5, 5], equal: true, w: 250, step: [2, 2], par: [{ x: (t) => Math.cos(5 * t) + 3 * Math.cos(t) + 1, y: (t) => Math.sin(5 * t) + 3 * Math.sin(t), t: [0, 2 * PI], c: 1 }], pts: [[0, 0, "0", { c: 2, dx: -10, dy: 12 }]], alt: "Image of the unit circle under z^5+3z+1" }),
        figcap: R`The image of $|z|=1$ under $z^5+3z+1$ winds once around $0$, so there is one zero inside.`,
      },
      qs: [
        (r) => {
          const n = r.int(4, 8), k = r.int(1, n - 1), b = r.nz(-4, 4), a = (Math.abs(b) + 2 + r.int(0, 3)) * (r.bool() ? 1 : -1), cs = Array(n + 1).fill(0);
          cs[0] = 1; cs[n - k] = a; cs[n] = b;
          return {
            q: R`How many zeros (with multiplicity) does $p(z)=${f.poly(cs, "z")}$ have in $|z|<1$?`, a: k, v: oint(`(${n}*z^${n - 1}+(${a * k})*z^${k - 1})/(z^${n}+(${a})*z^${k}+(${b}))`, 0, 1, 4000),
            hint: R`Compare the sizes of the three terms on $|z|=1$.`,
            why: [R`On $|z|=1$ the middle term has size ${Math.abs(a)}, and the other two add up to at most $1+${Math.abs(b)}=${1 + Math.abs(b)}$.`, R`${Math.abs(a)} is larger, so by Rouche $p$ has as many zeros inside as $${f.co(a)}z${k === 1 ? "" : `^{${k}}`}$.`, R`That monomial has ${k === 1 ? "one zero" : `a zero of order ${k}`} at $0$, so the count is ${k}.`],
          };
        },
        (r) => {
          const n = r.int(5, 8), k = r.int(1, 2), b = r.nz(-2, 2), a = (Math.abs(b) + 2 + r.int(0, 1)) * (r.bool() ? 1 : -1), cs = Array(n + 1).fill(0), big = 2 ** n, rest = Math.abs(a) * 2 ** k + Math.abs(b);
          cs[0] = 1; cs[n - k] = a; cs[n] = b;
          const p = `(${n}*z^${n - 1}+(${a * k})*z^${k - 1})/(z^${n}+(${a})*z^${k}+(${b}))`;
          return {
            q: R`How many zeros does $p(z)=${f.poly(cs, "z")}$ have in $1<|z|<2$?`, a: n - k, v: oint(p, 0, 2) - oint(p, 0, 1, 4000),
            hint: R`Use Rouche on $|z|=2$ and again on $|z|=1$. A different term dominates each time.`,
            why: [R`On $|z|=2$: $|z^{${n}}|=${big}>${rest}$, which bounds the other terms. So all ${n} zeros are in $|z|<2$.`, R`On $|z|=1$: the middle term has size ${Math.abs(a)}$>1+${Math.abs(b)}$. So ${k} zero${k > 1 ? "s are" : " is"} in $|z|<1$ and none on the circle.`, R`The annulus contains $${n}-${k}=${n - k}$.`],
          };
        },
        (r) => {
          const p = r.int(-4, 4), q = r.int(-5, 5), s = r.nz(-6, 6), B = 1 + Math.max(Math.abs(p), Math.abs(q), Math.abs(s));
          return {
            lv: 2, q: R`Let $p(z)=${f.poly([1, p, q, s], "z")}$. Find $\dfrac1{2\pi i}\displaystyle\oint_{|z|=R}z^2\frac{p'(z)}{p(z)}dz$ for large $R$.`, a: p * p - 2 * q, v: oint(`z^2*(3z^2+(${2 * p})*z+(${q}))/(z^3+(${p})*z^2+(${q})*z+(${s}))`, 0, 3 * B),
            hint: R`The integral is the sum of the squares of the zeros.`,
            why: [R`By the weighted argument principle the value is $\sum a_j^2$ over the three zeros.`, R`Vieta: $\sum a_j=${-p}$ and $\sum_{i<j}a_ia_j=${q}$.`, R`$\sum a_j^2=(${-p})^2-2(${q})=${p * p - 2 * q}$.`],
          };
        },
        (r) => {
          const R0 = r.int(3, 5), all = r.sample([-6, -4, -2, -1, 1, 2, 4, 6, 7].filter((x) => Math.abs(x) !== R0), 4), m = [r.int(1, 4), r.int(1, 3), r.int(1, 3), r.int(1, 4)];
          const fac = (a, k) => `(z${a < 0 ? "+" + -a : "-" + a})${k === 1 ? "" : `^{${k}}`}`, inn = (i) => Math.abs(all[i]) < R0, Z = (inn(0) ? m[0] : 0) + (inn(1) ? m[1] : 0), Q = (inn(2) ? m[2] : 0) + (inn(3) ? m[3] : 0);
          return {
            q: R`Let $f(z)=\dfrac{${fac(all[0], m[0])}${fac(all[1], m[1])}}{${fac(all[2], m[2])}${fac(all[3], m[3])}}$. How many times does $f(z)$ wind counterclockwise around $0$ as $z$ goes once counterclockwise around $|z|=${R0}$?`, a: Z - Q, v: oint(all.map((a, i) => `${i < 2 ? "" : "0-"}${m[i]}/(z-(${a}))`).map((t) => "(" + t + ")").join("+"), 0, R0, 2000),
            why: [R`The winding number is $Z-P$ inside $|z|<${R0}$, with multiplicity. Factors with their root outside do not count.`, R`Zeros inside: ${Z}. Poles inside: ${Q}.`, R`$${Z}-${Q}=${Z - Q}$.`],
          };
        },
        {
          lv: 2, q: R`Let $f_n\to f$ locally uniformly on a connected open $\Omega$, with each $f_n$ analytic. Which statements are true?`,
          multi: [[R`If every $f_n$ is injective, then $f$ is injective or constant`, true], [R`If $f(a)=0$ and $f\not\equiv0$, then every neighbourhood of $a$ contains a zero of $f_n$ for all large $n$`, true], [R`If every $f_n$ is zero-free and $f(a)=1$ for some $a$, then $f$ is zero-free`, true], [R`If every $f_n$ is zero-free, then $f$ is zero-free`, false], [R`If $f$ is zero-free on $\Omega$, then $f_n$ is zero-free on $\Omega$ for large $n$`, false]],
          hint: R`Try the constants $\frac1n$, and try zeros of $f_n$ that escape to the boundary.`,
          why: [R`Hurwitz: $\frac1{2\pi i}\oint\frac{f_n'}{f_n}\to\frac1{2\pi i}\oint\frac{f'}f$ on small circles where $f\ne0$, so the counts eventually agree.`, R`The constants $\frac1n$ are zero-free with limit $0$.`, R`On $\mathbb D$, $f_n(z)=1-\frac{n+1}nz$ has a zero at $\frac n{n+1}$ for every $n$, while the limit $1-z$ has none in $\mathbb D$.`],
        },
        {
          lv: 2, q: R`Suppose $|f-g|<|f|$ on a simple closed curve $\gamma$, with $f,g$ analytic inside and on it. Order the proof of Rouche's theorem.`,
          order: [R`The strict inequality shows that $f$ and $g$ have no zeros on $\gamma$, so $F=g/f$ is meromorphic near the closed inside, with no zeros or poles on $\gamma$.`, R`On $\gamma$ this $F$ satisfies $|F-1|<1$, so $F\circ\gamma$ stays in the disc $|w-1|<1$.`, R`That disc does not contain $0$, so the winding number of $F\circ\gamma$ about $0$ is $0$.`, R`By the argument principle, $0=\frac1{2\pi i}\oint\frac{F'}F$.`, R`Since $\frac{F'}F=\frac{g'}g-\frac{f'}f$, the zero counts of $g$ and $f$ are equal.`],
          hint: R`Consider the quotient $g/f$.`,
          why: [R`If $f(z)=0$ on $\gamma$ the inequality would read $|g|<0$. If $g(z)=0$ it would read $|f|<|f|$.`, R`The whole theorem is that a closed curve in a disc missing $0$ cannot wind around $0$.`],
        },
        {
          lv: 2, q: R`"$f=z^2-1$ and $g=-1$ satisfy $|f-g|=|z|^2=1$ on $|z|=1$ and $|g|=1$, so $|f-g|\le|g|$ and $f$ has no zeros in $|z|\le1$." What is wrong?`,
          mc: [R`Rouche requires strict inequality on the curve`, R`$g$ is constant, and Rouche excludes constants`, R`Rouche requires the inequality inside the disc too`, R`$|f-g|$ was computed incorrectly`],
          hint: R`Where are the zeros of $z^2-1$?`,
          why: [R`The zeros of $f$ are $\pm1$, on the curve itself. Equality in the estimate is exactly what allows this.`, R`Constants are allowed: $|f-c|<|c|$ on $\gamma$ correctly shows that $f$ has no zeros inside. And $f-g=z^2$ has modulus $1$, as stated.`],
        },
        {
          lv: 3, q: R`Let $\lambda>1$. Prove that $\lambda-z-e^{-z}=0$ has exactly one solution in $\operatorname{Re}z>0$, and that it is real.`,
          proof: {
            model: [R`Let $f(z)=\lambda-z$ and $g(z)=\lambda-z-e^{-z}$, so $|f-g|=|e^{-z}|=e^{-\operatorname{Re}z}$. For $R>\lambda+1$ let $\gamma_R$ bound the half-disc $|z|<R$, $\operatorname{Re}z>0$.`, R`On the segment $z=iy$: $|f|=\sqrt{\lambda^2+y^2}\ge\lambda>1=|e^{-iy}|$.`, R`On the arc $|z|=R$, $\operatorname{Re}z\ge0$: $|f|\ge R-\lambda>1\ge|e^{-z}|$.`, R`By Rouche $g$ has as many zeros in the half-disc as $\lambda-z$, namely one, because $0<\lambda<R$. This holds for all large $R$, so there is exactly one zero in $\operatorname{Re}z>0$.`, R`On the real axis $g(0)=\lambda-1>0$ and $g(x)\to-\infty$ as $x\to\infty$. By the intermediate value theorem there is a real positive zero, so the unique zero is real.`],
            rubric: [R`Chose a large half-disc and a comparison function`, R`Checked strict inequality on the imaginary segment using $\lambda>1$`, R`Checked it on the arc for large $R$`, R`Let $R\to\infty$ to cover the half-plane`, R`Showed the root is real by the intermediate value theorem`],
          },
        },
      ],
    },

    normal: {
      guide: {
        ideas: [
          R`A family $\mathcal F$ of analytic functions on $\Omega$ is **normal** if every sequence in it has a subsequence converging locally uniformly on $\Omega$ (here, to a finite analytic limit).`,
          R`**Montel.** $\mathcal F$ is normal iff it is locally bounded: for each compact $K$ there is $M_K$ with $|f|\le M_K$ on $K$ for all $f\in\mathcal F$.`,
          R`**Riemann mapping.** If $\Omega\subsetneq\C$ is simply connected, open and nonempty, and $p\in\Omega$, there is a unique conformal bijection $F:\Omega\to\mathbb D$ with $F(p)=0$ and $F'(p)>0$.`,
          R`The Riemann map maximises $|f'(p)|$ among injective analytic $f:\Omega\to\mathbb D$ with $f(p)=0$.`,
          R`**Strong Montel.** Let $\mathcal F$ omit two fixed values. Then every sequence has a subsequence converging locally uniformly to an analytic function or to $\infty$.`,
        ],
        approach: [
          R`To prove normality, bound the family on compact sets. Mean values, Cauchy's formula or a map into a disc can supply the bound.`,
          R`To disprove it, find a sequence whose only possible limit is discontinuous or infinite somewhere.`,
          R`To build conformal maps, compose: powers open sectors to half-planes, $e^{\pi z/h}$ opens strips of width $h$, and $\frac{z-p}{z-\overline p}$ sends the upper half-plane to $\mathbb D$.`,
          R`For extremal problems: normality gives a limit, Hurwitz keeps it injective, and continuity of $f\mapsto f'(p)$ makes it extremal.`,
        ],
        ex: {
          q: R`Find the conformal map of $\{0<\arg z<\frac\pi3\}$ onto $\mathbb D$ taking $e^{i\pi/6}$ to $0$.`,
          s: [R`$w=z^3$ maps the sector onto the upper half-plane, and $e^{i\pi/6}\mapsto i$.`, R`$w\mapsto\frac{w-i}{w+i}$ maps the upper half-plane to $\mathbb D$ with $i\mapsto0$.`],
          a: R`$F(z)=\dfrac{z^3-i}{z^3+i}$, up to rotation`,
        },
        traps: [
          R`$\C$ itself is simply connected but is not conformal to $\mathbb D$, by Liouville.`,
          R`Pointwise boundedness is not local boundedness. Montel needs one bound on each compact set.`,
          R`Simply connected regions other than $\C$ are conformally alike. Annuli are not: the ratio of the radii is an invariant.`,
        ],
        fig: fig.draw(340, 130, [P.poly([[18, 105], [100, 105], [64, 30]], { c: 1, fill: true, w: 0.6 }), P.line(18, 105, 102, 105, { c: 1, w: 2.4 }), P.line(18, 105, 66, 28, { c: 1, w: 2.4 }), P.text(62, 88, "sector", { size: 12 }), P.arrow(108, 70, 136, 70, { c: 2 }), P.text(122, 56, "z^3", { c: 2 }), P.rect(142, 35, 84, 70, { c: 1, fill: true, w: 0.6 }), P.line(142, 105, 226, 105, { c: 1, w: 2.4 }), P.text(184, 72, "half-plane", { size: 12 }), P.arrow(232, 70, 260, 70, { c: 2 }), P.text(246, 56, "φ", { c: 2 }), P.circle(298, 70, 34, { c: 1, fill: true }), P.text(298, 70, "disc", { size: 12 })], "Sector to half-plane to disc"),
        figcap: R`Conformal maps are built by composing standard pieces.`,
      },
      qs: [
        (r) => {
          const t = r.int(0, 4), a = r.int(1, 6), n = r.int(2, 6), b = r.int(1, 8), L = 2 * r.int(1, 6), R0 = a + r.int(1, 5);
          const C = [
            [R`the half-plane $\operatorname{Im}z>0$`, `${c1(b)}i`, `1/${2 * b}`, "z", [0, b], R`$F(z)=\frac{z-${c1(b)}i}{z+${c1(b)}i}$, so $F'(${c1(b)}i)=\frac1{${2 * b}i}$.`],
            [R`the sector $0<\arg z<\frac\pi{${n}}$`, R`${c1(a)}e^{i\pi/${2 * n}}`, f.fr(n, 2 * a), `z^${n}`, [a * Math.cos(PI / (2 * n)), a * Math.sin(PI / (2 * n))], R`$w=z^{${n}}$ maps to the half-plane with $w(p)=${a}^{${n}}i$ and $|w'(p)|=${n}\cdot${a}^{${n - 1}}$. From the half-plane to the disc we multiply by $\frac1{2\operatorname{Im}w}$.`],
            [R`the strip $0<\operatorname{Im}z<${L}$`, `${c1(L / 2)}i`, `pi/${2 * L}`, `e^(pi*z/${L})`, [0, L / 2], R`$w=e^{\pi z/${L}}$ maps to the half-plane with $w(p)=i$ and $|w'(p)|=\frac\pi{${L}}$. From the half-plane to the disc we multiply by $\frac1{2\operatorname{Im}w}=\frac12$.`],
            [R`the slit plane $\C\setminus(-\infty,0]$`, `${b}`, `1/${4 * b}`, "i*sqrt(z)", [b, 0], R`$w=\sqrt z$ maps to the right half-plane with $w(p)=\sqrt{${b}}$ and $w'(p)=\frac1{2\sqrt{${b}}}$. From there to the disc we multiply by $\frac1{2\operatorname{Re}w}$.`],
            [R`the disc $|z|<${R0}$`, `${a}`, f.fr(R0, R0 * R0 - a * a), `i*(${R0}+z)/(${R0}-z)`, [a, 0], R`$F(z)=\frac{${R0}(z-${a})}{${R0 * R0}-${c1(a)}z}$, so $F'(${a})=\frac{${R0}}{${R0 * R0}-${a * a}}$.`],
          ][t];
          const g = cx(C[3]), h = 1e-5, p = C[4], u = g([p[0] + h, p[1]]), w = g([p[0] - h, p[1]]);
          return {
            lv: 2, q: R`Let $F$ map ${C[0]} conformally onto $\mathbb D$ with $F(p)=0$, $p=${C[1]}$. Find $|F'(p)|$.`, a: C[2], v: Math.hypot(u[0] - w[0], u[1] - w[1]) / (2 * h) / (2 * g(p)[1]),
            hint: R`Map to a half-plane first. Then $\left|\frac{d}{dw}\frac{w-w_0}{w-\overline{w_0}}\right|$ at $w_0$ is $\frac1{2\operatorname{Im}w_0}$.`,
            why: [C[5], R`So $|F'(p)|=${MQ.tex(C[2])}$. Any other choice of $F$ differs by a rotation, which does not change the modulus.`],
          };
        },
        (r) => {
          const C = r.pick([
            [R`\{z^n:n\ge1\}\text{ on }|z|<1`, 0, R`All members satisfy $|z^n|\le1$.`],
            [R`\{z^n:n\ge1\}\text{ on }|z|<2`, 1, R`On $|z|=\frac32$ the functions are unbounded. No subsequence converges at $z=\frac32$.`],
            [R`\{nz:n\ge1\}\text{ on }|z|<1`, 1, R`At $z=\frac12$ the values tend to $\infty$, while at $0$ they are all $0$.`],
            [R`\{f:\operatorname{Re}f>0,\ f(0)=1\}\text{ on }|z|<1`, 0, R`$\frac{f-1}{f+1}$ maps $\mathbb D$ to $\mathbb D$ and fixes $0$, so $|f(z)|\le\frac{1+|z|}{1-|z|}$ by Schwarz.`],
            [R`\{f:\iint|f|^2dA\le1\}\text{ on }|z|<1`, 0, R`The mean value property gives $|f(a)|^2\le\frac1{\pi r^2}\iint_{|z-a|<r}|f|^2\le\frac1{\pi r^2}$ with $r=1-|a|$.`],
            [R`\{f:|f'|\le1\}\text{ on }|z|<1`, 1, R`It contains all constants $n$. Adding a bound on $f(0)$ would make it normal.`],
            [R`\{e^{nz}:n\ge1\}\text{ on }\operatorname{Re}z<0`, 0, R`$|e^{nz}|=e^{n\operatorname{Re}z}\le1$ on the half-plane.`],
            [R`\{\sum a_nz^n:|a_n|\le n\}\text{ on }|z|<1`, 0, R`$|f(z)|\le\sum n r^n=\frac r{(1-r)^2}$ on $|z|\le r$.`],
            [R`\{\sin(nz):n\ge1\}\text{ on }|z|<1`, 1, R`At $z=\frac i2$ the values $i\sinh\frac n2$ are unbounded. Being bounded on the real segment is not enough.`],
          ]);
          return { q: R`Does every sequence in $${C[0]}$ have a subsequence converging locally uniformly to an analytic function?`, mc: [R`Yes`, R`No`], keep: true, ans: C[1], hint: R`By Montel this is the question of whether the family is bounded on each compact set.`, why: [C[2]] };
        },
        {
          lv: 1, q: R`Which regions are conformally equivalent to $\mathbb D$?`,
          multi: [[R`$\C\setminus(-\infty,0]$`, true], [R`$\{0<\operatorname{Im}z<1\}$`, true], [R`$\mathbb D\setminus[0,1)$`, true], [R`$\C$`, false], [R`$\mathbb D\setminus\{0\}$`, false]],
          hint: R`Check that the region is simply connected, and that it is not all of $\C$.`,
          why: [R`The slit plane, the strip and the slit disc are simply connected proper subsets of $\C$. Removing a slit that reaches the boundary leaves no hole.`, R`A conformal map $\C\to\mathbb D$ would be bounded and entire, hence constant.`, R`$\mathbb D\setminus\{0\}$ is not simply connected, and conformal maps are homeomorphisms.`],
        },
        (r) => {
          const a = r.int(2, 9), b = r.int(2, 9), c = r.int(1, 5);
          return {
            q: R`The annuli $\{${c}<|z|<${a * c}\}$ and $\{${b}<|z|<\rho\}$ are conformally equivalent. Find $\rho$.`, a: a * b, v: (a * c / c) * b,
            why: [R`Two round annuli are conformally equivalent iff the ratios of outer to inner radius agree.`, R`$\frac\rho{${b}}=\frac{${a * c}}{${c}}=${a}$, so $\rho=${a * b}$. The map is $z\mapsto${f.frac(b, c)}z$.`.replace("to1z", "to z")],
          };
        },
        {
          lv: 2, q: R`"The proof of the Riemann mapping theorem shows that $\C$ is conformally equivalent to $\mathbb D$." Which step breaks for $\Omega=\C$?`,
          mc: [R`$\C$ is simply connected, so nonvanishing analytic functions on it have square roots`, R`The family of injective $f:\C\to\mathbb D$ with $f(0)=0$ is nonempty`, R`Any family of maps into $\mathbb D$ is locally bounded, hence normal`, R`A locally uniform limit of injective functions is injective or constant`], keep: true, ans: 1,
          hint: R`Where does the usual proof use a point outside $\Omega$?`,
          why: [R`For $\Omega\ne\C$, take $a\notin\Omega$ and use $\sqrt{z-a}$ to build an injective map into a disc. With $\Omega=\C$ there is no such $a$.`, R`By Liouville every analytic map $\C\to\mathbb D$ is constant, so the family is empty. The other steps are true but have nothing to act on.`],
        },
        {
          lv: 3, q: R`Let $\Omega\subsetneq\C$ be simply connected and $p\in\Omega$. Order the proof of the Riemann mapping theorem.`,
          order: [R`Pick $a\notin\Omega$ and use a branch of $\sqrt{z-a}$ to build an injective analytic $f:\Omega\to\mathbb D$ with $f(p)=0$.`, R`So the family $\mathcal F$ of all such $f$ is nonempty. Let $s=\sup_{\mathcal F}|f'(p)|$, which is positive, and finite by Cauchy's estimate.`, R`Take $f_n\in\mathcal F$ with $|f_n'(p)|\to s$. By Montel a subsequence converges locally uniformly to some $F$ with $|F'(p)|=s$.`, R`$F$ is not constant since $s>0$, so by Hurwitz it is injective, and it maps into $\mathbb D$ by the maximum principle. So $F\in\mathcal F$.`, R`If this $F$ missed a point of $\mathbb D$, composing with disc automorphisms and a square root would give a member of $\mathcal F$ with larger derivative. So $F$ is onto.`],
          hint: R`The map is found as the solution of an extremal problem. Existence of competitors comes first.`,
          why: [R`Simple connectivity is used twice, each time to take a square root of a nonvanishing function.`, R`The last step is the Schwarz lemma in disguise: $F$ equals a non-injective self-map of $\mathbb D$ composed with the new map.`],
        },
        {
          lv: 3, q: R`(Vitali) Let $(f_n)$ be locally bounded analytic functions on a connected open $\Omega$, and suppose $\lim f_n(z)$ exists for all $z$ in a set $A$ with a limit point in $\Omega$. Prove $(f_n)$ converges locally uniformly on $\Omega$.`,
          proof: {
            model: [R`By Montel every subsequence of $(f_n)$ has a further subsequence converging locally uniformly to an analytic function on $\Omega$.`, R`Let $g,h$ be two such limits. On $A$ both equal $\lim f_n$, so $g=h$ on $A$. By the identity theorem $g=h$ on $\Omega$. Call the common limit $f$.`, R`Suppose $(f_n)$ does not converge to $f$ uniformly on some compact $K\subset\Omega$. Then there are $\varepsilon>0$ and a subsequence with $\sup_K|f_{n_k}-f|\ge\varepsilon$ for all $k$.`, R`By the first step this subsequence has a further subsequence converging locally uniformly, and by the second its limit is $f$.`, R`So $\sup_K|f_{n_k}-f|\to0$ along it, a contradiction.`],
            rubric: [R`Used Montel to extract convergent subsequences`, R`Showed all subsequential limits agree, by the identity theorem`, R`Argued by contradiction on a compact set`, R`Applied compactness again to the bad subsequence`],
          },
        },
      ],
    },

    harmonic: {
      guide: {
        ideas: [
          R`$u$ is **harmonic** if $u_{xx}+u_{yy}=0$. On a simply connected region a real harmonic $u$ is $\operatorname{Re}f$ with $f$ analytic, unique up to an imaginary constant.`,
          R`**Mean value.** $u(a)=\frac1{2\pi}\int_0^{2\pi}u(a+re^{i\theta})d\theta$. Continuous functions with this property for all small $r$ are harmonic. So there are strong maximum and minimum principles.`,
          R`**Poisson.** If $g$ is continuous on $|z|=1$, then $u(re^{i\theta})=\displaystyle\frac1{2\pi}\int_0^{2\pi}\frac{1-r^2}{1-2r\cos(\theta-t)+r^2}g(e^{it})dt$ is harmonic in $\mathbb D$ with boundary values $g$.`,
          R`**Harnack.** If $u>0$ is harmonic in $|z|<R$, then for $|z|=r$: $\dfrac{R-r}{R+r}u(0)\le u(z)\le\dfrac{R+r}{R-r}u(0)$.`,
        ],
        approach: [
          R`To find a conjugate $v$: integrate $v_y=u_x$ in $y$, then fix the function of $x$ from $v_x=-u_y$. Or guess $f(z)$.`,
          R`Dirichlet on a disc: expand the boundary data in $\cos n\theta,\sin n\theta$ and multiply each term by $r^n$.`,
          R`On other simply connected regions, map conformally to a disc or half-plane. Harmonicity is preserved.`,
          R`On an annulus with constant data, use $a+b\ln|z|$.`,
          R`For uniqueness, apply the maximum principle to the difference of two solutions.`,
        ],
        ex: {
          q: R`Solve $\Delta u=0$ in $\mathbb D$ with $u=\sin^2\theta$ on $|z|=1$, and find $u$ at $z=\frac12$.`,
          s: [R`$\sin^2\theta=\frac12-\frac12\cos2\theta$, so $u=\frac12-\frac12r^2\cos2\theta$.`, R`At $r=\frac12,\ \theta=0$: $\frac12-\frac18=\frac38$.`],
          a: R`$\frac38$`,
        },
        traps: [
          R`On a region with a hole a harmonic function may have no conjugate: $\ln|z|$ on $\C\setminus\{0\}$.`,
          R`The maximum principle needs a bounded region or control at infinity: $u=y$ on the upper half-plane is $0$ on the boundary but not inside.`,
          R`Harnack's inequality needs $u>0$ on the whole larger disc.`,
        ],
        fig: fig.plot({ x: [-3.2, 3.2], y: [0, 7.2], h: 200, step: [1, 2], fns: [0.3, 0.5, 0.75].map((q, k) => ({ f: (t) => (1 - q * q) / (1 - 2 * q * Math.cos(t) + q * q), c: k + 1 })), labels: [[-1.9, 1.35, "r=0.3", { c: 1 }], [1, 2.6, "r=0.5", { c: 2 }], [0.7, 6, "r=0.75", { c: 3 }]], alt: "Poisson kernel" }),
        figcap: R`The Poisson kernel $P_r(\theta)$ has mean $1$ and concentrates at $\theta=0$ as $r\to1$.`,
      },
      qs: [
        (r) => {
          const a = r.nz(-5, 5), b = r.int(-3, 3) * 2, c = r.int(-6, 6), d = r.int(-6, 6), A = `${2 * a}x*y+(${-b / 2})*x^2+(${b / 2})*y^2+(${c})*y+(${-d})*x`;
          const V = MQ.parse(A), vf = (x, y) => MQ.evalAst(V, { x, y })[0], uf = (x, y) => a * (x * x - y * y) + b * x * y + c * x + d * y, h = 1e-4, ok = [[0.3, 0.7], [1.2, -0.8]].every(([x, y]) => Math.abs((uf(x + h, y) - uf(x - h, y)) - (vf(x, y + h) - vf(x, y - h))) < 1e-8 && Math.abs((uf(x, y + h) - uf(x, y - h)) + (vf(x + h, y) - vf(x - h, y))) < 1e-8);
          return {
            q: R`Find the harmonic conjugate $v(x,y)$ of $u=${f.lc([a, -a, b, c, d], ["x^2", "y^2", "xy", "x", "y"])}$ with $v(0,0)=0$.`, a: A, v: ok, show: "$" + f.lc([2 * a, -b / 2, b / 2, c, -d], ["xy", "x^2", "y^2", "y", "x"]) + "$",
            hint: R`Cauchy-Riemann: $v_y=u_x$ and $v_x=-u_y$.`,
            why: [R`$v_y=u_x=${f.lc([2 * a, b, c], ["x", "y", ""])}$, so $v=${f.lc([2 * a, b / 2, c], ["xy", "y^2", "y"])}+h(x)$.`, R`$v_x=${f.co(2 * a)}y+h'(x)$ must equal $-u_y=${f.lc([2 * a, -b, -d], ["y", "x", ""])}$.`, R`So $h'(x)=${f.lc([-b, -d], ["x", ""])}$ and $h(x)=${f.lc([-b / 2, -d], ["x^2", "x"])}$.`],
          };
        },
        (r) => {
          const n = r.int(2, 4), a = r.int(-5, 5), b = r.nz(-6, 6), [p, q] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4]]), x = p / q, rad = x;
          const [nm, sg] = r.pick([["0", 1], [R`\tfrac{\pi}{${n}}`, -1]]), th = sg === 1 ? 0 : PI / n;
          return {
            q: R`$u$ is harmonic in $\mathbb D$ with boundary values ${a ? a : ""}$${a ? (b < 0 ? "-" : "+") : b < 0 ? "-" : ""}${c1(Math.abs(b))}\cos(${n}\theta)$. Find $u$ at $r=${f.frac(p, q)}$, $\theta=${nm}$.`.replace(/values (-?\d+)\$/, "values $$$1"), a: f.fr(a * q ** n + sg * b * p ** n, q ** n),
            v: num.int((t) => ((1 - rad * rad) / (1 - 2 * rad * Math.cos(th - t) + rad * rad)) * (a + b * Math.cos(n * t)), 0, 2 * PI) / (2 * PI),
            why: [R`$r^{${n}}\cos(${n}\theta)=\operatorname{Re}z^{${n}}$ is harmonic with boundary values $\cos(${n}\theta)$. So $u=${a ? a : ""}${a ? (b < 0 ? "-" : "+") : b < 0 ? "-" : ""}${c1(Math.abs(b))}r^{${n}}\cos(${n}\theta)$.`, R`Here $r^{${n}}=${f.frac(p ** n, q ** n)}$ and $\cos(${n}\theta)=${sg}$.`, R`$u=${f.frac(a * q ** n + sg * b * p ** n, q ** n)}$.`],
          };
        },
        (r) => {
          const q = r.int(2, 7), p = r.int(1, q - 1), A = r.int(1, 9), mk = (c) => { let m = c; for (let i = 0; i < 4000; i++) { const t = (2 * PI * i) / 4000, v = (A * (1 - (p / q) ** 2)) / (1 - 2 * (p / q) * Math.cos(t) + (p / q) ** 2); m = c === 0 ? Math.max(m, v) : Math.min(m, v); } return m; };
          return {
            q: R`$u$ is positive and harmonic in $|z|<${q}$, with $u(0)=${A}$. Find the best lower and upper bounds for $u(z)$ when $|z|=${p}$.`, a: [f.fr(A * (q - p), q + p), f.fr(A * (q + p), q - p)], labels: [R`\min`, R`\max`], v: [mk(1e9), mk(0)],
            why: [R`Harnack: $\frac{R-r}{R+r}u(0)\le u(z)\le\frac{R+r}{R-r}u(0)$ with $R=${q}$ and $r=${p}$.`, R`$\frac{${q - p}}{${q + p}}\cdot${A}=${f.frac(A * (q - p), q + p)}$ and $\frac{${q + p}}{${q - p}}\cdot${A}=${f.frac(A * (q + p), q - p)}$.`, R`The Poisson kernel itself attains both, so they cannot be improved.`],
          };
        },
        (r) => {
          const b = r.int(2, 5), m = r.int(2, 5), k = r.int(1, m - 1), A = r.int(-9, 9); let B = r.int(-9, 9); if (A === B) B++;
          return {
            lv: 2, q: R`$u$ is harmonic in $1<|z|<${b ** m}$ with $u=${A}$ on $|z|=1$ and $u=${B}$ on $|z|=${b ** m}$. Find $u$ on $|z|=${b ** k}$.`, a: f.fr(A * m + (B - A) * k, m), v: A + ((B - A) * Math.log(b ** k)) / Math.log(b ** m),
            hint: R`Radial harmonic functions in the plane are $\alpha+\beta\ln|z|$.`,
            why: [R`$u=${A}+\beta\ln|z|$ with $\beta\ln${b ** m}=${B - A}$. The maximum principle makes this the only solution.`, R`$\frac{\ln${b ** k}}{\ln${b ** m}}=${f.frac(k, m)}$.`, R`$u=${A}+${f.par(B - A)}\cdot${f.frac(k, m)}=${f.frac(A * m + (B - A) * k, m)}$.`],
          };
        },
        (r) => {
          const y = r.int(1, 5), x = r.int(-3, 3), p = x - y * r.pick([0, 1, 2]), q = x + y * r.pick([1, 3]), s = (q - x) / y, t = (p - x) / y;
          const A = `(arctan(${s})-arctan(${t}))/pi`;
          return {
            lv: 2, q: R`$u$ is bounded and harmonic in the upper half-plane, with boundary values $1$ on $(${p},${q})$ and $0$ elsewhere on $\R$. Find $u(${x},${y})$.`, a: A, form: "any", v: num.int((w) => y / (PI * ((x - w) ** 2 + y * y)), p, q), show: t === 0 && s === 1 ? R`$\frac14$` : t === -1 && s === 1 ? R`$\frac12$` : `$${MQ.tex(`(arctan(${s})${t ? `+arctan(${-t})` : ""})/pi`)}$`,
            hint: R`$u$ is $\frac1\pi$ times the angle at which the interval is seen from the point.`,
            why: [R`The Poisson kernel of the half-plane gives $u(x,y)=\frac1\pi\int_{${p}}^{${q}}\frac{y\,dw}{(x-w)^2+y^2}=\frac1\pi\Big[\arctan\frac{w-x}y\Big]_{${p}}^{${q}}$.`, R`At the point: $\frac1\pi\big(\arctan(${s})-\arctan(${t})\big)\approx${((Math.atan(s) - Math.atan(t)) / PI).toFixed(4)}$.`],
          };
        },
        {
          lv: 2, q: R`Which statements about real harmonic functions are true?`,
          multi: [[R`A bounded harmonic function on $\R^2$ is constant`, true], [R`If $u$ is harmonic and $f$ is analytic, then $u\circ f$ is harmonic where defined`, true], [R`A bounded harmonic function on $0<|z|<1$ extends harmonically to $0$`, true], [R`If $u$ and $w$ are harmonic then $uw$ is harmonic`, false], [R`Every harmonic function on $\C\setminus\{0\}$ has a harmonic conjugate there`, false]],
          hint: R`Test products with $x\cdot x$, and conjugates with $\ln|z|$.`,
          why: [R`Liouville: write $u=\operatorname{Re}f$. Then $e^f$ is bounded and entire.`, R`$u$ is locally $\operatorname{Re}g$, so $u\circ f=\operatorname{Re}(g\circ f)$ locally. The removable singularity is proved by comparing with $\varepsilon\ln|z|$.`, R`$\Delta(x^2)=2\ne0$. The conjugate of $\ln|z|$ would be $\arg z$, which is not single valued.`],
        },
        {
          lv: 2, q: R`Let $u$ be continuous on $\Omega$ with the mean value property on all small circles. Order the proof that $u$ is harmonic.`,
          order: [R`Take a closed disc $\overline D\subset\Omega$ and let $h$ be the Poisson integral of $u|_{\partial D}$. It is harmonic in $D$ and continuous on $\overline D$.`, R`The difference $w=u-h$ with this $h$ has the mean value property in $D$ and is continuous on $\overline D$.`, R`So $w$ satisfies the maximum and minimum principles: their proof uses only continuity and mean values.`, R`$w=0$ on $\partial D$, so these principles give $w=0$ in $D$.`, R`Thus $u=h$ is harmonic in $D$, and $D$ was arbitrary.`],
          hint: R`Compare $u$ with a function you know is harmonic and has the same boundary values.`,
          why: [R`No derivatives of $u$ are assumed. Smoothness comes from the Poisson formula for $h$.`],
        },
        {
          lv: 3, q: R`Prove that a positive harmonic function on all of $\R^2$ is constant, using Harnack's inequality.`,
          proof: {
            model: [R`Let $u>0$ be harmonic on $\R^2$ and fix a point $z$ with $|z|=r$.`, R`For every $R>r$, $u$ is positive and harmonic in $|w|<R$, so Harnack gives $\frac{R-r}{R+r}u(0)\le u(z)\le\frac{R+r}{R-r}u(0)$.`, R`Keep $z$ fixed and let $R\to\infty$. Both fractions tend to $1$.`, R`So $u(z)=u(0)$. Since $z$ was arbitrary, $u$ is constant.`],
            rubric: [R`Applied Harnack on discs of every radius $R>|z|$`, R`Used both the upper and the lower bound`, R`Let $R\to\infty$ with $z$ fixed`],
          },
        },
      ],
    },

    entire: {
      guide: {
        ideas: [
          R`If $\sum|a_n|<\infty$ then $\prod(1+a_n)$ converges, and it is $0$ only if some factor is. For analytic $u_n$ with $\sum|u_n|$ locally uniformly convergent, $\prod(1+u_n)$ is analytic.`,
          R`**Elementary factors.** $E_0(z)=1-z$ and $E_p(z)=(1-z)\exp\big(z+\frac{z^2}2+\dots+\frac{z^p}p\big)$. If $\sum|a_n|^{-p-1}<\infty$, the canonical product $\prod E_p(z/a_n)$ converges and has exactly the zeros $a_n\ne0$.`,
          R`**Order.** $\rho=\inf\{s:|f(z)|\le Ce^{|z|^s}\text{ for large }|z|\}$. **Hadamard.** If $f$ has finite order $\rho$ then $f=z^me^{q(z)}\prod E_p(z/a_n)$ with $p\le\rho$ and $\deg q\le\rho$.`,
          R`**Jensen.** If $f(0)\ne0$, then $\ln|f(0)|+\displaystyle\sum_{|a_k|<R}\ln\frac R{|a_k|}=\frac1{2\pi}\int_0^{2\pi}\ln|f(Re^{i\theta})|d\theta$.`,
          R`$\sin\pi z=\pi z\displaystyle\prod_{n\ge1}\Big(1-\frac{z^2}{n^2}\Big)$ and $\dfrac{\pi^2}{\sin^2\pi z}=\displaystyle\sum_{n\in\Z}\frac1{(z-n)^2}$.`,
        ],
        approach: [
          R`To evaluate a product or sum over the integers, match it with the product for $\sin\pi z$ or the series for $\frac{\pi^2}{\sin^2\pi z}$ or $\pi\cot\pi z$.`,
          R`To find the genus needed, take the least integer $p\ge0$ with $\sum|a_n|^{-p-1}<\infty$.`,
          R`Order from Taylor coefficients: $\rho=\displaystyle\limsup\frac{n\ln n}{-\ln|c_n|}$.`,
          R`To use Hadamard, find the order and all the zeros, write the product, then fix the polynomial $q$ by symmetry and values at $0$.`,
        ],
        ex: {
          q: R`Use Hadamard to factor $\cos\sqrt z$.`,
          s: [R`It is entire, because $\cos$ is even, and its order is $\frac12$ since $|\cos\sqrt z|\le e^{|z|^{1/2}}$ with that growth attained at negative $z$.`, R`The zeros are $(n-\frac12)^2\pi^2$, $n\ge1$. Order less than $1$ forces $q$ constant and $p=0$.`, R`The value at $0$ is $1$, so the constant is $1$.`],
          a: R`$\cos\sqrt z=\displaystyle\prod_{n\ge1}\Big(1-\frac{z}{(n-\frac12)^2\pi^2}\Big)$`,
        },
        traps: [
          R`$\prod_{n\ge1}(1-\frac zn)$ diverges. The zeros $1,2,3,\dots$ need the factors $(1-\frac zn)e^{z/n}$.`,
          R`$e^{g}$ with $g$ entire has no zeros, so zeros alone do not determine $f$.`,
          R`A function with no zeros can have any integer order, but a finite non-integer order forces infinitely many zeros.`,
        ],
        fig: fig.plot({ x: [-0.2, 3.5], y: [-1.6, 1.5], h: 200, step: [1, 1], fns: [{ f: (x) => Math.sin(PI * x), c: 0, w: 3 }].concat([1, 3, 12].map((N, k) => ({ f: (x) => { let p = PI * x; for (let n = 1; n <= N; n++) p *= 1 - (x * x) / (n * n); return p; }, c: k + 1, label: "N=" + N, at: [1.15, 2.5, 3.2][k] }))), alt: "Partial products for sine" }),
        figcap: R`Partial products $\pi x\prod_{n\le N}(1-\frac{x^2}{n^2})$ approach $\sin\pi x$, shown in grey.`,
      },
      qs: [
        (r) => {
          const k = r.int(2, 9), nice = { 2: "2/pi", 6: "3/pi", 3: "3*sqrt(3)/(2pi)", 4: "2*sqrt(2)/pi" }[k];
          return {
            q: R`Evaluate $\displaystyle\prod_{n=1}^\infty\Big(1-\frac1{${k * k}n^2}\Big)$.`, a: nice || `${k}*sin(pi/${k})/pi`, form: "any", v: (() => { let p = 1; for (let n = 1; n <= 20000; n++) p *= 1 - 1 / (k * k * n * n); return p * (1 - 1 / (k * k * 20000.5)); })(),
            hint: R`Put $z=\frac1{${k}}$ in the product for $\sin\pi z$.`,
            why: [R`$\prod_{n\ge1}\Big(1-\frac{z^2}{n^2}\Big)=\frac{\sin\pi z}{\pi z}$.`, R`At $z=\frac1{${k}}$ this is $\frac{${k}}\pi\sin\frac\pi{${k}}${nice ? "=" + MQ.tex(nice) : ""}$.`],
          };
        },
        (r) => {
          const [p, q, s] = r.pick([[1, 2, "pi^2"], [1, 3, "4*pi^2/3"], [2, 3, "4*pi^2/3"], [1, 4, "2*pi^2"], [3, 4, "2*pi^2"], [1, 6, "4*pi^2"], [5, 6, "4*pi^2"]]);
          return {
            q: R`Evaluate $\displaystyle\sum_{n\in\Z}\frac1{\big(n+${f.frac(p, q)}\big)^2}$.`, a: s, v: num.sum((n) => 1 / (n + p / q) ** 2 + 1 / (n + 1 - p / q) ** 2, 0, 20000) + 2 / 20001,
            why: [R`$\sum_{n\in\Z}\frac1{(z+n)^2}=\frac{\pi^2}{\sin^2\pi z}$: the two sides have the same poles, and their difference is a bounded entire function that tends to $0$ as $|\operatorname{Im}z|\to\infty$.`, R`$\sin^2\big(${f.frac(p, q)}\pi\big)=${{ 2: "1", 3: R`\frac34`, 4: R`\frac12`, 6: R`\frac14` }[q]}$.`, R`The sum is $${MQ.tex(s)}$.`],
          };
        },
        (r) => {
          const R0 = r.int(3, 6), z = r.sample([1, 2, 3, 4, 5, 6, 7, 8].filter((x) => x !== R0), 3).sort((a, b) => a - b), s = z.map(() => (r.bool() ? 1 : -1)), N = z.reduce((t, a) => t * Math.max(a, R0), 1);
          return {
            lv: 2, q: R`Let $p(z)=${z.map((a, i) => `(z${s[i] > 0 ? "-" : "+"}${a})`).join("")}$. Find $\displaystyle\frac1{2\pi}\int_0^{2\pi}\ln|p(${R0}e^{i\theta})|\,d\theta$.`, a: `ln(${N})`, v: num.int((t) => z.reduce((u, a, i) => u + 0.5 * Math.log(R0 * R0 + a * a - 2 * s[i] * a * R0 * Math.cos(t)), 0), 0, 2 * PI) / (2 * PI),
            hint: R`Jensen's formula, or the mean of $\ln|Re^{i\theta}-a|$, which is $\ln\max(R,|a|)$.`,
            why: [R`Jensen: the mean is $\ln|p(0)|+\sum_{|a|<${R0}}\ln\frac{${R0}}{|a|}$ with $|p(0)|=${z.join(R`\cdot`)}$.`, R`Each zero inside the circle has its modulus replaced by ${R0}, and each zero outside keeps its modulus.`, R`The result is $\ln(${z.map((a) => Math.max(a, R0)).join(R`\cdot`)})=\ln${N}$.`],
          };
        },
        (r) => {
          const [a, b] = r.pick([[1, 2], [1, 3], [2, 3], [1, 4], [2, 5], [1, 1], [2, 1], [3, 4], [1, 5], [3, 2]]);
          const s = a / b; let p = 0; while (!(s * (p + 1) > 1 + 1e-12)) p++;
          return {
            q: R`An entire function must have simple zeros exactly at $a_n=n^{${b === 1 ? a : a + "/" + b}}$, $n\ge1$. What is the smallest integer $p\ge0$ for which $\prod E_p(z/a_n)$ converges locally uniformly?`.replace("n^{1}", "n"), a: p, v: (() => { const t = (k, N) => num.sum((n) => n ** (-s * (k + 1)), N, 2 * N - 1); for (let k = 0; ; k++) if (t(k, 2e4) / t(k, 1e4) < 0.999) return k; })(),
            hint: R`You need $\sum|a_n|^{-(p+1)}<\infty$.`,
            why: [R`$\sum n^{-${b === 1 ? c1(a) : R`\frac{${a}}{${b}}`}(p+1)}<\infty$ iff $${f.frac(a, b)}(p+1)>1$.`.replace("$1(p", "$(p"), R`That is $p+1>${f.frac(b, a)}$, and the least such integer is $p=${p}$.`],
          };
        },
        (r) => {
          const k = r.int(2, 7), C = r.pick([
            [R`e^{z^{${k}}}\sin z`, k, R`$e^{z^{${k}}}$ has order ${k} and $\sin z$ has order $1$. The larger one wins.`],
            [R`\displaystyle\sum_n\frac{z^n}{(n!)^{${k}}}`, f.fr(1, k), R`$-\ln|c_n|=${k}\ln n!\sim${k}\,n\ln n$, so $\rho=\lim\frac{n\ln n}{${k}\,n\ln n}=\frac1{${k}}$.`],
            [R`\displaystyle\sum_n\frac{z^{${k}n}}{n!}`, k, R`The sum is $e^{z^{${k}}}$, which has order ${k}.`],
            [R`\cos\sqrt{${k}z}`, "1/2", R`$|\cos\sqrt{${k}z}|\le e^{\sqrt{${k}}|z|^{1/2}}$, and at negative $z=-x$ it equals $\cosh\sqrt{${k}x}$. So the order is $\frac12$.`],
            [R`z^{${k}}+1`, 0, R`A polynomial is below $e^{|z|^s}$ for every $s>0$, so its order is $0$.`],
            [R`e^{${k}z}+z^{${k}}`, 1, R`$|e^{${k}z}|\le e^{${k}|z|}$. The factor ${k} changes the type, not the order.`],
          ]);
          return { lv: 2, q: R`Find the order of the entire function $${C[0]}$.`, a: C[1], hint: R`Compare $\ln|f|$ with powers of $|z|$, or use $\rho=\limsup\frac{n\ln n}{-\ln|c_n|}$.`, why: [C[2], R`So $\rho=${MQ.tex(String(C[1]))}$.`] };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`An entire function with no zeros is $e^g$ with $g$ entire`, true], [R`Every closed discrete set in $\C$ is the zero set of an entire function`, true], [R`A nonconstant entire $f$ of order $\frac12$ has infinitely many zeros`, true], [R`Every entire function is a constant times $z^m\prod E_0(z/a_n)$ over its nonzero zeros`, false], [R`If $\prod(1+a_n)$ converges to a nonzero limit then $\sum|a_n|<\infty$`, false]],
          hint: R`For $\sum|a_n|<\infty$, try $a_n=\frac{(-1)^n}n$ and take logarithms.`,
          why: [R`$\frac{f'}f$ has an antiderivative on $\C$, which gives $g$. Prescribed zeros are Weierstrass's theorem.`, R`With finitely many zeros, Hadamard gives $f=p(z)e^{q}$ with $\deg q\le\frac12$. So $q$ is constant, $f$ is a polynomial and its order is $0$, not $\frac12$.`, R`$e^z$ is not a constant times such a product. For $a_n=\frac{(-1)^n}n$, $\sum_{n\ge2}\ln(1+\frac{(-1)^n}n)$ converges although $\sum\frac1n$ diverges.`],
        },
        {
          lv: 2, q: R`Order the proof of $\sin\pi z=\pi z\prod_{n\ge1}(1-\frac{z^2}{n^2})$ using Hadamard.`,
          order: [R`$\sin\pi z$ has order $1$ and simple zeros exactly at the integers, so $\sin\pi z=ze^{a+bz}\prod_{n\ne0}(1-\frac zn)e^{z/n}$.`, R`In this product pair the factors for $n$ and $-n$. The exponentials cancel: $\sin\pi z=ze^{a+bz}\prod_{n\ge1}(1-\frac{z^2}{n^2})$.`, R`The left side and the factor $z$ are odd and the paired product is even, so $e^{bz}$ is even and $b=0$.`, R`With $b=0$, divide by $z$ and let $z\to0$: $\pi=e^a$.`],
          hint: R`Write Hadamard's form with unknown $a$ and $b$ first.`,
          why: [R`Hadamard restricts the exponential factor to degree at most $1$. Symmetry and one value then determine it.`],
        },
        {
          lv: 3, q: R`Let $f$ be entire with $f(0)=1$, $M(r)=\max_{|z|=r}|f|$, and $n(r)$ the number of zeros in $|z|\le r$. Use Jensen's formula to prove $n(r)\le\dfrac{\ln M(2r)}{\ln2}$.`,
          proof: {
            model: [R`Let $a_1,\dots,a_N$ be the zeros with $|a_k|<2r$, repeated by multiplicity. They are nonzero since $f(0)=1$.`, R`Jensen's formula with $R=2r$ and $\ln|f(0)|=0$: $\sum_{k=1}^N\ln\frac{2r}{|a_k|}=\frac1{2\pi}\int_0^{2\pi}\ln|f(2re^{i\theta})|d\theta\le\ln M(2r)$.`, R`Every term on the left is positive, so we may drop those with $|a_k|>r$ and keep a lower bound.`, R`For the $n(r)$ zeros with $|a_k|\le r$, $\ln\frac{2r}{|a_k|}\ge\ln2$. So $n(r)\ln2\le\ln M(2r)$.`, R`Divide by $\ln2$. In particular, if $f$ has order $\rho$ then $n(r)=O(r^{\rho+\varepsilon})$ for every $\varepsilon>0$.`],
            rubric: [R`Applied Jensen on the circle of radius $2r$`, R`Bounded the mean of $\ln|f|$ by $\ln M(2r)$`, R`Discarded nonnegative terms correctly`, R`Used $\ln(2r/|a_k|)\ge\ln2$ for zeros in $|z|\le r$`],
          },
        },
      ],
    },

    special: {
      guide: {
        ideas: [
          R`**Gamma.** $\Gamma(z)=\int_0^\infty t^{z-1}e^{-t}dt$ for $\operatorname{Re}z>0$, and $\Gamma(z+1)=z\Gamma(z)$. It has simple poles at $-n$, $n\ge0$, with residue $\frac{(-1)^n}{n!}$, and no zeros. $\Gamma(z)\Gamma(1-z)=\frac\pi{\sin\pi z}$.`,
          R`**Zeta.** $\zeta(s)=\sum n^{-s}=\prod_p(1-p^{-s})^{-1}$ for $\operatorname{Re}s>1$. It continues to $\C\setminus\{1\}$ with a simple pole of residue $1$ at $s=1$, and $\zeta(s)=2^s\pi^{s-1}\sin(\frac{\pi s}2)\Gamma(1-s)\zeta(1-s)$.`,
          R`**Elliptic functions** have two periods independent over $\R$. In a period parallelogram: no poles implies constant, the residues sum to $0$, and a nonconstant $f$ takes every value in $\C\cup\{\infty\}$ the same number of times, its order.`,
          R`$\wp$ has a double pole at each lattice point and $(\wp')^2=4\wp^3-g_2\wp-g_3$.`,
          R`**Little Picard.** A nonconstant entire function omits at most one value. **Great Picard.** Near an essential singularity $f$ takes every value, with at most one exception, infinitely often.`,
        ],
        approach: [
          R`Reduce $\Gamma$ values with $\Gamma(z+1)=z\Gamma(z)$, then use $\Gamma(\frac12)=\sqrt\pi$ or the reflection formula.`,
          R`For a sum over $n$ coprime to $N$, remove the Euler factors at primes dividing $N$.`,
          R`For elliptic functions, count poles first. Then use the residue sum and "zeros = poles".`,
          R`For Picard, show that some entire function omits two values. If $f$ omits $c$, then $\frac1{f-c}$ is entire.`,
        ],
        ex: {
          q: R`Show that $f(z)=ze^z$ takes every value, and every nonzero value infinitely often.`,
          s: [R`$f$ is entire and transcendental, so $\infty$ is an essential singularity. By great Picard at most one value is taken only finitely often.`, R`$f(z)=0$ only at $z=0$, so $0$ is that exceptional value.`, R`Hence every $w\ne0$ is taken infinitely often.`],
          a: R`$0$ is taken once, and everything else infinitely often`,
        },
        traps: [
          R`$\Gamma$ has no zeros. $\frac1\Gamma$ is entire.`,
          R`There is no elliptic function with a single simple pole per cell, because its residues would not sum to $0$.`,
          R`Little Picard concerns entire functions. A meromorphic function can omit two values: $\tan z$ omits $\pm i$.`,
        ],
        fig: fig.plot({ x: [-0.6, 5.2], y: [-0.5, 3.6], equal: true, w: 280, noaxes: true, step: [9, 9], polys: [{ pts: [[0, 0], [2, 0], [2.7, 1.5], [0.7, 1.5]], c: 1 }], pts: [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [2 * i + 0.7 * j, 1.5 * j, "", { c: 0, r: 3 }])), segs: [[0, 0, 2, 0, { c: 1, arrow: true }], [0, 0, 0.7, 1.5, { c: 2, arrow: true }]], labels: [[1, -0.28, "ω_1", { c: 1 }], [0.05, 0.95, "ω_2", { c: 2 }]], alt: "Period lattice" }),
        figcap: R`The period lattice. Contributions of opposite sides of a cell to $\oint f$ cancel, so the residues in a cell sum to $0$.`,
      },
      qs: [
        (r) => {
          const n = r.int(1, 5), p = r.bool(); let N = 1, D = 1;
          if (p) for (let k = 0; k < n; k++) { N *= 2 * k + 1; D *= 2; } else for (let k = 1; k <= n; k++) { N *= -2; D *= 2 * k - 1; }
          const s = f.fr(N, D);
          return {
            q: R`Find $\Gamma\big(${p ? f.frac(2 * n + 1, 2) : f.frac(1 - 2 * n, 2)}\big)$.`, a: `${s.includes("/") ? "(" + s + ")" : s}*sqrt(pi)`, v: p ? 2 * num.int((u) => u ** (2 * n) * Math.exp(-u * u), 0, 12) : (() => { let g = 2 * num.int((u) => Math.exp(-u * u), 0, 12); for (let x = -0.5; x > 0.5 - n - 0.1; x--) g /= x; return g; })(),
            hint: R`$\Gamma(\frac12)=\sqrt\pi$ and $\Gamma(z+1)=z\Gamma(z)$.`,
            why: p ? [R`Apply $\Gamma(z+1)=z\Gamma(z)$ ${n === 1 ? "once" : n + " times"} starting from $\Gamma(\frac12)=\sqrt\pi$.`, R`The factors are $${Array.from({ length: n }, (_, k) => f.frac(2 * k + 1, 2)).join(R`\cdot`)}=${f.frac(N, D)}$.`] : [R`Go down with $\Gamma(z)=\frac{\Gamma(z+1)}z$, ${n === 1 ? "once" : n + " times"}, from $\Gamma(\frac12)=\sqrt\pi$.`, R`Divide by $${Array.from({ length: n }, (_, k) => `\\big(${f.frac(-2 * k - 1, 2)}\\big)`).join("")}$ to get the factor $${f.frac(N, D)}$.`],
          };
        },
        (r) => {
          const k = r.int(0, 5), a = r.int(2, 5), odd = k % 2 ? -1 : 1;
          return {
            q: R`Find the residue of $\Gamma(z)\,${a}^{-z}$ at $z=${-k}$.`.replace("-0", "0"), a: f.fr(odd * a ** k, f.fact(k)), v: (() => { const h = 1e-6, g = (z) => { let t = MQ.val(`gamma(${(z + k + 1).toFixed(9)})`); for (let j = 0; j <= k; j++) t /= z + j; return t * a ** -z; }; return (h * g(-k + h) - h * g(-k - h)) / 2; })(),
            hint: R`$\Gamma$ has a simple pole there, so multiply its residue by the value of the other factor.`,
            why: [R`$\Gamma(z)=\frac{\Gamma(z+${k + 1})}{z(z+1)\cdots(z+${k})}$ shows $\Res_{-${k}}\Gamma=\frac{(-1)^{${k}}}{${k}!}$.`, R`The other factor is ${a}${k === 0 ? "$^0=1$" : `$^{${k}}=${a ** k}$`} at the pole.`, R`The product is $${f.frac(odd * a ** k, f.fact(k))}$.`],
          };
        },
        (r) => {
          const [p, q, s] = r.pick([[1, 3, "2*pi/sqrt(3)"], [2, 3, "2*pi/sqrt(3)"], [1, 4, "pi*sqrt(2)"], [3, 4, "pi*sqrt(2)"], [1, 6, "2*pi"], [5, 6, "2*pi"], [1, 2, "pi"]]), m = r.int(0, 1);
          const num1 = p + m * q, A = m ? `${f.fr(p, q)}*(${s})` : s;
          return {
            q: R`Evaluate $\Gamma\big(${f.frac(num1, q)}\big)\,\Gamma\big(${f.frac(q - p, q)}\big)$.`, a: A, v: MQ.val(`gamma(${num1 / q})*gamma(${(q - p) / q})`), form: "any", show: m ? `$${f.frac(p, q)}\\cdot ${MQ.tex(s)}$` : undefined,
            hint: R`Use $\Gamma(z)\Gamma(1-z)=\frac\pi{\sin\pi z}$${m ? " after one step of the recursion" : ""}.`,
            why: [...(m ? [R`$\Gamma\big(${f.frac(num1, q)}\big)=${f.frac(p, q)}\,\Gamma\big(${f.frac(p, q)}\big)$.`] : []), R`$\Gamma\big(${f.frac(p, q)}\big)\Gamma\big(${f.frac(q - p, q)}\big)=\frac\pi{\sin(${f.frac(p, q)}\pi)}=${MQ.tex(s)}$.`, ...(m ? [R`Multiply by $${f.frac(p, q)}$.`] : [])],
          };
        },
        (r) => {
          const N = r.pick([2, 3, 5, 6, 10, 15, 30, 7, 14]), ps = f.factor(N).map((x) => x[0]), n = ps.reduce((s, p) => s * (p * p - 1), 1), d = ps.reduce((s, p) => s * p * p, 6), [A, B] = f.fr(n, d).split("/"), ph = ps.reduce((s, p) => s * (1 - 1 / p), 1), M = 210 * 100;
          return {
            lv: 2, q: R`Find $\displaystyle\sum_{\gcd(n,${N})=1}\frac1{n^2}$ over positive integers $n$ coprime to ${N}.`, a: `${A === "1" ? "" : A + "*"}pi^2/${B}`, v: num.sum((k) => (f.gcd(k, N) === 1 ? 1 / (k * k) : 0), 1, M) + ph / (M + 0.5),
            hint: R`Take the Euler product for $\zeta(2)=\frac{\pi^2}6$ and drop the primes dividing ${N}.`,
            why: [R`The sum is $\prod_{p\,\nmid\,${N}}(1-p^{-2})^{-1}=\zeta(2)\prod_{p\mid${N}}(1-p^{-2})$.`.replace(/mid(\d)/, "mid $1"), R`The removed factors: $${ps.map((p) => f.frac(p * p - 1, p * p)).join(R`\cdot`)}$.`, R`$\frac{\pi^2}6\cdot${f.frac(n, d / 6)}=${MQ.tex(`${A === "1" ? "" : A + "*"}pi^2/${B}`)}$.`],
          };
        },
        (r) => {
          const a = r.nz(-5, 5), b = r.nz(-5, 5), m = r.int(2, 4);
          const c = -(a + b);
          return {
            lv: 2, q: R`An elliptic function $f$ has, in each cell, simple poles with residues ${"$" + a + "$"} and ${"$" + b + "$"}, and one more pole of order ${m}. Find the residue $\rho$ at the third pole, and the number $N$ of solutions of $f(z)=7$ per cell (with multiplicity).`, a: [c, m + 2], labels: [R`\rho`, "N"],
            why: [R`The residues in a cell add to $0$, because opposite sides of the parallelogram cancel: $\rho=-(${a}${f.sg(b)})=${c}$.`, R`$f-7$ has the same poles as $f$, and the number of zeros equals the number of poles counted with multiplicity: $1+1+${m}=${m + 2}$.`],
          };
        },
        {
          lv: 2, q: R`Which statements are true?`,
          multi: [[R`$e^z=z$ has infinitely many solutions`, true], [R`If $f$ is entire and omits both $1$ and $2$, then $f$ is constant`, true], [R`There is no elliptic function with exactly one simple pole per cell`, true], [R`$\zeta(s)\ne0$ for all $s$ with $\operatorname{Re}s<0$`, false], [R`$\Gamma(z)=0$ for some $z$`, false]],
          hint: R`For $g(z)=e^z-z$, compare $g(z+2\pi i)$ with $g(z)$ and use great Picard.`,
          why: [R`$g(z)=e^z-z$ satisfies $g(z+2\pi i)=g(z)-2\pi i$. By great Picard, $g$ takes $0$ or $2\pi i$ infinitely often. If $g(w)=2\pi i$ then $g(w+2\pi i)=0$, so either way there are infinitely many zeros.`, R`Omitting two values is little Picard. Elliptic functions: a single simple pole has nonzero residue, but residues sum to $0$.`, R`$\zeta(-2n)=0$ for $n\ge1$, because of the factor $\sin\frac{\pi s}2$. And $\frac1\Gamma$ is entire, so $\Gamma$ never vanishes.`],
        },
        {
          lv: 2, q: R`Let $f$ be a nonconstant elliptic function. Order the proof that it takes every value $c\in\C$ equally often in a cell.`,
          order: [R`Fix $c$ and let $g=f-c$. It is elliptic, with the same periods and poles as $f$.`, R`Translate the cell so that no zeros or poles of this $g$ lie on its boundary $\partial C$.`, R`$\frac{g'}g$ is also elliptic, so its integrals over opposite sides of $\partial C$ cancel and $\oint_{\partial C}\frac{g'}g=0$.`, R`By the argument principle this integral is $2\pi i(Z-P)$, so $g$ has as many zeros as poles in the cell.`, R`So $f=c$ has as many solutions as $f$ has poles, a number independent of $c$.`],
          hint: R`Reduce to counting zeros of $f-c$.`,
          why: [R`Opposite sides are traversed in opposite directions, and periodicity makes the integrands equal.`, R`Translating is possible because the zeros and poles in a bounded region are finite in number.`],
        },
        {
          lv: 3, q: R`Let $f,g$ be entire with $e^{f}+e^{g}=1$. Prove that $f$ and $g$ are constant.`,
          proof: {
            model: [R`Let $h=e^f$, which is entire. An exponential is never zero, so $h$ omits the value $0$.`, R`Also $h=1-e^g$ and $e^g\ne0$, so $h$ omits the value $1$.`, R`By the little Picard theorem an entire function omitting two values is constant, so $h=e^f$ is constant.`, R`Differentiating, $f'e^f=0$, and $e^f\ne0$, so $f'=0$ and $f$ is constant.`, R`Then $e^g=1-e^f$ is constant, and the same argument shows $g$ is constant.`],
            rubric: [R`Showed that $e^f$ omits $0$ and $1$`, R`Cited little Picard for an entire function`, R`Passed from $e^f$ constant to $f$ constant`, R`Treated $g$ as well`],
          },
        },
      ],
    },
  });
})();
